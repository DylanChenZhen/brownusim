"""Where the leaderboards are kept: a Redis database for the website, or a shelf in this program's memory for a local game.

Both are called with a list of Redis commands and answer with a list of replies, all or nothing. leaderboard.py uses them and
knows nothing of the difference. No external dependencies.
"""
import json
import os
from pathlib import Path
import socket
import ssl
import tempfile
from threading import Lock
from time import monotonic, time
from urllib.parse import unquote, urlsplit

NAMES = ("REDIS_URL", "KV_URL", "UPSTASH_REDIS_URL")  # The first of these in the environment is the database's address.


class Unreachable(Exception):
    """The database is away, slow or doesn't take the command."""


def address(environ=os.environ):
    return next((environ[k] for k in NAMES if environ.get(k)), None)


class Redis:
    """A small client. It keeps one connection, and opens a new one after a pause or a mistake."""
    PATIENCE = 4  # Seconds for each step.
    REST = 20     # Seconds after which the other end may have hung up.

    def __init__(self, url):
        url = urlsplit(url.strip().strip('"'))
        if url.scheme not in ("redis", "rediss") or not url.hostname:
            raise Unreachable("The database's address should start with redis:// or rediss://.")
        # Upstash takes encrypted connections only.
        self.tls = url.scheme == "rediss" or url.hostname.endswith(".upstash.io")
        self.host, self.port = url.hostname, url.port or 6379
        self.login = [unquote(p) for p in (url.username or "", url.password or "") if p]
        self.number = url.path.strip("/")
        self.lock, self.wire, self.used = Lock(), None, 0

    def __call__(self, commands):
        with self.lock:
            try:
                if self.wire is None or monotonic() - self.used > self.REST:
                    self.open()
                # Everything between MULTI and EXEC happens at once, with nobody else's commands in between.
                self.send([["MULTI"], *commands, ["EXEC"]])
                queued = [self.reply() for _ in range(len(commands) + 1)]
                replies = self.reply()
                self.used = monotonic()
            except (OSError, ValueError, IndexError) as e:
                self.close()
                raise Unreachable(type(e).__name__) from None
            answers = replies if isinstance(replies, list) else [replies]
            wrong = next((r for r in queued + answers if isinstance(r, Unreachable)), None)
            if wrong or len(answers) != len(commands):
                self.close()
                raise wrong or Unreachable("The database gave up on a transaction.")
            return answers

    def open(self):
        self.close()
        wire = socket.create_connection((self.host, self.port), self.PATIENCE)
        try:
            if self.tls:
                wire = ssl.create_default_context().wrap_socket(wire, server_hostname=self.host)
            self.wire, self.file = wire, wire.makefile("rb")
            hello = ([["AUTH", *self.login]] if self.login else []) + ([["SELECT", self.number]] if self.number else [])
            self.send(hello)
            for _ in hello:
                answer = self.reply()
                if isinstance(answer, Unreachable):
                    raise answer
        except BaseException:
            wire.close()
            self.wire = None
            raise

    def close(self):
        if self.wire is not None:
            wire, self.wire = self.wire, None
            try:
                self.file.close()
                wire.close()
            except OSError:
                pass

    def send(self, commands):
        out = []
        for command in commands:
            out.append(b"*%d\r\n" % len(command))
            for part in command:
                part = str(part).encode()
                out.append(b"$%d\r\n%s\r\n" % (len(part), part))
        self.wire.sendall(b"".join(out))

    def reply(self):
        line = self.file.readline(65536)
        if not line.endswith(b"\r\n"):
            raise OSError("The connection ended.")
        kind, rest = line[:1], line[1:-2]
        if kind == b"-":
            return Unreachable(rest.decode(errors="replace")[:120])
        if kind == b":":
            return int(rest)
        if kind == b"+":
            return rest.decode()
        n = int(rest)
        if kind == b"$":
            if n < 0:
                return None
            data = self.file.read(n + 2)
            if len(data) != n + 2:
                raise OSError("The connection ended.")
            return data[:-2].decode()
        if kind == b"*":
            return None if n < 0 else [self.reply() for _ in range(n)]
        raise ValueError("Not a Redis reply.")


class Shelf:
    """The same commands for a game at home, in memory, and in one small file as well if it is given one. It has exactly
    the commands that leaderboard.py needs and answers them as Redis does."""

    def __init__(self, path=None, clock=time):
        self.data, self.ends = {}, {}  # key -> value, key -> when it expires
        self.lock, self.clock, self.path = Lock(), clock, Path(path) if path else None
        if self.path and self.path.exists():
            kept = json.loads(self.path.read_text(encoding="utf-8"))
            self.data = {k: v for k, v in kept["data"].items() if isinstance(v, dict)}
            self.ends = {k: float(v) for k, v in kept["ends"].items()}

    def __call__(self, commands):
        with self.lock:
            now = self.clock()
            for key in [k for k, end in self.ends.items() if end <= now]:
                self.drop(key)
            before = self.kept() if self.path else None
            replies = [getattr(self, "do_" + c[0].lower())(*map(str, c[1:])) for c in commands]
            for key in [k for k, v in self.data.items() if v == {}]:
                self.drop(key)  # An empty set or hash is no key at all.
            if self.path and self.kept() != before:
                self.write()
            return replies

    def drop(self, key):
        self.data.pop(key, None)
        self.ends.pop(key, None)

    def kept(self):
        # Counters and used tickets are for the moment only.
        data = {k: v for k, v in self.data.items() if isinstance(v, dict)}
        return json.dumps(dict(data=data, ends={k: v for k, v in self.ends.items() if k in data}))

    def write(self):
        fd, temp = tempfile.mkstemp(dir=str(self.path.parent), prefix=".scores-")
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(self.kept())
        os.replace(temp, self.path)

    def ranked(self, key):
        # Highest first. Among equals Redis goes by the member, in reverse too.
        return sorted(self.data.get(key, {}).items(), key=lambda kv: (kv[1], kv[0]), reverse=True)

    def do_zadd(self, key, how, score, member):
        assert how == "GT"
        table, new = self.data.setdefault(key, {}), member not in self.data[key]
        table[member] = max(int(score), table.get(member, int(score)))
        return int(new)

    def do_zcard(self, key):
        return len(self.data.get(key, {}))

    def do_zrevrange(self, key, first, last, scores=None):
        first, last, rows = int(first), int(last), self.ranked(key)
        first, last = (max(0, len(rows) + i) if i < 0 else i for i in (first, last))
        rows = rows[first:last + 1]
        return [x for member, score in rows for x in ((member, str(score)) if scores else (member,))]

    def do_zrevrank(self, key, member):
        return next((i for i, (m, _) in enumerate(self.ranked(key)) if m == member), None)

    def do_zrem(self, key, *members):
        return sum(self.data.get(key, {}).pop(m, None) is not None for m in members)

    do_hdel = do_zrem

    def do_hset(self, key, field, value):
        table = self.data.setdefault(key, {})
        new = field not in table
        table[field] = value
        return int(new)

    def do_hmget(self, key, *fields):
        return [self.data.get(key, {}).get(f) for f in fields]

    def do_hexists(self, key, field):
        return int(field in self.data.get(key, {}))

    def do_expire(self, key, seconds):
        if key not in self.data:
            return 0
        self.ends[key] = self.clock() + int(seconds)
        return 1

    def do_incr(self, key):
        self.data[key] = int(self.data.get(key, 0)) + 1
        return self.data[key]

    def do_set(self, key, value, nx, ex, seconds):
        assert (nx, ex) == ("NX", "EX")
        if key in self.data:
            return None
        self.data[key], self.ends[key] = value, self.clock() + int(seconds)
        return "OK"

    def do_del(self, key):
        there = key in self.data
        self.drop(key)
        return int(there)

    def do_ping(self):
        return "PONG"
