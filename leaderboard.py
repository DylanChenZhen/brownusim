"""The leaderboards: which games have one, what a result can be, and who stands where.

api/scores.py puts them on the web and serve.py on a local network. build.py copies the table below into the game, so
the two can't disagree. No external dependencies, so tests can run everything here.

A score comes from the player's own browser, which can be made to say anything. What is checked here keeps out results
that nobody could have, results that come sooner than they can be played, and floods of them. It can't tell a careful
forgery from a good player. tools/scores.py takes a row away.
"""
import hashlib
import hmac
import ipaddress
import json
import re
import secrets
import time

RUNS, YEAR, MORE = "Campus runs", "Traditions", "More games"
# What puts equal results in order: its name, the most it can be and whether more is better. After that, whoever came
# first stays ahead.
FINE = ("hundredths of a second", 10, False)
QUICK = ("time taken", 4095, False)  # From the start of the game to its result, in tenths of a second.


def game(group, title, icon, kind, low, high, wait, tie=None, each=0, rules=1, room=False):
    """One board. `low` and `high` are the least and the most a result can be, in seconds or whole points; in a "time"
    game less is better. It takes at least `wait` seconds, and `each` more for every point, to play. Raise `rules` when
    a game's rules change: that starts an empty board, and results from pages with the old rules are turned away.
    A `room` board is only for a local group."""
    scale = 10 if kind == "time" else 1
    return dict(group=group, title=title, icon=icon, kind=kind, scale=scale, low=round(low * scale),
                high=round(high * scale), tie=tie or (FINE if kind == "time" else None), wait=wait, each=each, rules=rules, room=room)


# The limits follow from the rules of each game, and tests/boards.py works them out again from the running game.
# Runs: the tightest line through the rings at the game's top speed, uphill and with tired legs, without a single corner,
# less five stars (1.5 s each, 2 s in the air). At most, the clock at bronze pace with a collision every two seconds.
# Processions and the dance: the same, less half a second for the middle of every ring; at most, their time limit.
# The id is the name of the record in the save (challenge.js). To add a board, add a line, and have the game call
# boardStart(id) as it begins and put ${boardLine(id,result,tie)} on its result (boards.js).
GAMES = {
    "run2-lecture": game(RUNS, "Nine O’Clock Lecture", "bell", "time", 40, 194, 47),
    "run2-spicy": game(RUNS, "Spicy With Run", "cup", "time", 89, 516, 97),
    "run2-climb": game(RUNS, "College Hill Climb", "bike", "time", 12, 130, 20),
    "run2-overdue": game(RUNS, "Overdue Books", "book", "time", 22, 218, 30),
    "run2-mail": game(RUNS, "Campus Mail", "cart", "time", 24, 304, 31),
    "run3-stacks": game(RUNS, "Up the SciLi", "web", "time", 3, 72, 13),
    "run2-stars": game(RUNS, "Flight to Ladd", "scope", "time", 25, 64, 35),
    "convocation2": game(YEAR, "Opening Convocation", "hall", "time", 14, 55, 20),
    # Applause to the point: 505 points make 100%.
    "organ2": game(YEAR, "Midnight Organ Recital", "music", "percent", 0, 100, 16, ("points behind the applause", 505, True)),
    # 59 snowballs is all there is to throw: five in hand and one packed every 0.82 s. Each is worth 2 × 3 points at
    # most, and the skier, who passes six times at most, three more.
    "snow2": game(YEAR, "Wriston Snow Day", "Winter", "points", 15, 372, 45, ("fewer throws", 59, False)),
    "concert2": game(YEAR, "Spring Weekend", "star", "percent", 0, 100, 39, ("longest streak", 68, True)),
    "dance2": game(YEAR, "Campus Dance", "sun", "time", 8.5, 75, 14),
    "commencement2": game(YEAR, "Commencement", "flag", "time", 15, 60, 21),
    "waterfire": game(YEAR, "WaterFire", "flame", "percent", 58, 100, 19, ("logs left over", 14, True)),
    # Past the 22nd catch the ring is further than Bruno can run in the time there is.
    "catch": game(MORE, "Disc catch", "paw", "catches", 4, 60, 0, each=3.8),
    "magic": game(MORE, "Read Bruno’s mind", "star", "cards", 6, 20, 0, QUICK, each=3.8),
    "study2-jos": game(MORE, "The late shift at Jo’s", "cup", "percent", 50, 100, 20, QUICK),
    "study-carrie": game(MORE, "Read the tower clock", "hall", "percent", 50, 100, 5, QUICK),
    "study-amphi": game(MORE, "Sight-reading", "music", "percent", 50, 100, 32),
    # Four sketches, each about 350 units of line or more. The game sets no least time, so two seconds each is a hand's.
    "sketch": game(MORE, "Sketch from the collection", "pencil", "percent", 50, 100, 8, QUICK),
    # The host times this one itself. The four waves can come at once if the team stands ready.
    "relay": game(MORE, "Bear Relay", "paw", "time", 0, 800, 0, room=True),
}

TOP, AROUND = 20, 2          # Rows at the head of a board, and on either side of a player further down.
KEEP = 1000                  # Rows a board holds. The rest have no rank.
BODY = 512                   # The longest request, in bytes.
TICKET_LIFE = 12 * 3600      # Seconds that a start ticket is good for.
WINDOW = 600                 # Seconds in which requests are counted.
PER_ADDRESS, PER_PLAYER = 300, 40  # Requests from one address (a dormitory may share one) and results from one player.
WEEK = 7 * 86400
MONDAY = 4 * 86400 + 5 * 3600  # Weeks begin on Monday at 5:00 UTC, which is midnight in Providence in winter.
EPOCH = 1767225600           # 2026, from which the time of a result is counted, in steps of ten seconds.
TIES, STEPS = 1 << 12, 1 << 28
BEARS = 8                    # Colours of the bear beside a row.
# Three letters can still offend. Not on the boards, whatever the browser says.
BLOCKED = frozenset("""
ANL ANU ARS ASS AZZ BCH BJS BTH CLT CNT COC COK COX CUK CUM CUN CUX DCK DIC DIE DIK DIX DMN DYK FAG FAP FAT FCK FCT
FGT FKN FKU FOK FQU FUC FUK FUQ FUX FVK FXK GAY GEI GEY GOK GOY GUK GYP HIV HOE HOR JAP JEW JIZ JIS JZZ KIK KIL KKK
KLN KMS KNT KOC KOK KOX KUM KUN KYK KYS LEZ LSD MLF NAZ NEG NGA NGR NIG NIP NKR NUT PAK PDO PED PEE PIS PKI PMS PNS
POO POX PRN PSY PUS RCP RTD SEX SHT SLT SLU SMD SOB SPK SPZ STD STF SUC SUK SUX SXX TIT TNY TWT VAG VGN WAP WHR WOG
WOP WTF XXX
""".split())


class Refused(Exception):
    """A request that gets a plain no: a status, a word for the game to act on, and maybe more to know."""

    def __init__(self, status, error, **more):
        super().__init__(error)
        self.status, self.answer = status, dict(more, error=error)


def table():
    """What the game itself needs to know of the boards."""
    keep = ("group", "title", "icon", "kind", "scale", "low", "high", "tie", "rules", "room")
    return {k: {f: g[f] for f in keep} for k, g in GAMES.items()}


def read(body):
    """A request's JSON, taken strictly: one flat object without repeated names or odd numbers."""
    def once(pairs):
        if len({k for k, _ in pairs}) != len(pairs):
            raise ValueError("Repeated name.")
        return dict(pairs)

    def odd(_):
        raise ValueError("Not a plain number.")
    if len(body) > BODY:
        raise Refused(413, "long")
    try:
        data = json.loads(body.decode("utf-8"), object_pairs_hook=once, parse_constant=odd, parse_float=odd)
    except (ValueError, RecursionError):
        raise Refused(400, "json") from None
    if not isinstance(data, dict):
        raise Refused(400, "json")
    return data


def week_of(now):
    return int(now - MONDAY) // WEEK


def pack(g, value, tie, now):
    """A result as one number, the higher the better: the result first, then the tie, then who came first. It stays
    below 2**53, so Redis keeps every digit."""
    points = g["high"] - value if g["kind"] == "time" else value - g["low"]
    if g["tie"]:
        tie = tie if g["tie"][2] else g["tie"][1] - tie
    step = min(STEPS - 1, max(0, int(now - EPOCH) // 10))
    return (points * TIES + tie) * STEPS + STEPS - 1 - step


def unpack(g, score):
    """The result, and the minute it came in, counted from 1970."""
    points = score // STEPS // TIES
    return g["high"] - points if g["kind"] == "time" else points + g["low"], (EPOCH + (STEPS - 1 - score % STEPS) * 10) // 60


class Boards:
    def __init__(self, store, secret, room=False, prefix="brown:board:", judge=None, clock=time.time):
        """`store` takes lists of Redis commands (store.py). `room` opens the boards of a local group. `judge` may
        refuse a result the server knows better about."""
        self.store, self.prefix, self.judge, self.clock = store, prefix, judge, clock
        self.secret = hashlib.sha256(b"brown tickets " + secret.encode()).digest()
        self.games = {k: g for k, g in GAMES.items() if room or not g["room"]}

    # ---- Requests

    FIELDS = dict(ticket=(), board=("game", "rules", "key"), post=("game", "rules", "value", "tie", "name", "bear", "key", "ticket"),
                  name=("name", "bear", "key"), remove=("key",))

    def answer(self, data, client=""):
        """The reply to one request from the address `client`. Raises Refused, or what the store raises."""
        act = data.get("act")
        fields = self.FIELDS.get(act) if isinstance(act, str) else None
        if fields is None or set(data) != {"act", *fields}:
            raise Refused(400, "request")
        if "game" in fields:
            g = self.games.get(data["game"]) if isinstance(data["game"], str) else None
            if not g:
                raise Refused(404, "game")
            if type(data["rules"]) is not int or data["rules"] != g["rules"]:
                raise Refused(409, "rules")
        player = self.player(data["key"], act == "board") if "key" in fields else None
        if "name" in fields:
            name, bear = data["name"], data["bear"]
            if not isinstance(name, str) or not re.fullmatch("[A-Z]{3}", name) or type(bear) is not int or not 0 <= bear < BEARS:
                raise Refused(400, "request")
            if name in BLOCKED:
                raise Refused(422, "name")
        now = self.clock()
        if act == "ticket":
            self.count(client, None, now)
            return dict(ticket=self.ticket(now))
        if act == "board":
            self.count(client, None, now)
            return self.view(data["game"], player, now)
        if act == "post":
            return self.post(data, player, client, now)
        self.count(client, player, now)
        keys = [k for board in self.games for k in self.keys(board, now, 1)]
        if act == "remove":
            self.store([c for k in keys for c in (["ZREM", k, player], ["HDEL", k + ":who", player])])
            return dict(removed=True)
        there = self.store([["HEXISTS", k + ":who", player] for k in keys])
        if any(there):
            self.store([["HSET", k + ":who", player, name + str(bear)] for k, yes in zip(keys, there) if yes])
        return dict(name=name)

    def post(self, data, player, client, now):
        board, value, tie = data["game"], data["value"], data["tie"]
        g = self.games[board]
        if type(value) is not int or type(tie) is not int:
            raise Refused(400, "request")
        most = g["tie"][1] if g["tie"] else 0
        # Nobody could have this result.
        if not g["low"] <= value <= g["high"] or not 0 <= tie <= most:
            raise Refused(422, "value")
        least = g["wait"] + (g["each"] * value if g["each"] else 0)
        if g["tie"] is QUICK and tie < least * 10 or self.judge and not self.judge(board, value):
            raise Refused(422, "value")
        started, mark = self.open_ticket(data["ticket"], now)
        if now - started < least:
            raise Refused(425, "early", wait=max(1, int(least - (now - started)) + 1))
        self.count(client, player, now)
        # A ticket is good for one result.
        if self.store([["SET", self.prefix + "ticket:" + mark, 1, "NX", "EX", TICKET_LIFE]]) != ["OK"]:
            raise Refused(410, "ticket")
        score, who = pack(g, value, tie, now), data["name"] + str(data["bear"])
        forever, week = keys = self.keys(board, now)
        until = (week_of(now) + 1) * WEEK + MONDAY - int(now) + 86400
        # GT keeps the better of the old and the new result: one row for each player.
        replies = self.store([c for k in keys for c in (["ZADD", k, "GT", score, player], ["HSET", k + ":who", player, who], ["ZREVRANGE", k, KEEP, -1])]
                             + [["EXPIRE", week, until], ["EXPIRE", week + ":who", until]])
        # Rows past the end go, with their names.
        gone = [c for k, extra in zip(keys, (replies[2], replies[5])) if extra
                for c in (["ZREM", k, *extra], ["HDEL", k + ":who", *extra])]
        if gone:
            self.store(gone)
        return dict(self.view(board, player, now), ticket=self.ticket(now))

    # ---- Boards

    def keys(self, board, now, past=0):
        base, week = "%s%s.%d" % (self.prefix, board, self.games[board]["rules"]), week_of(now)
        return [base] + ["%s:w%d" % (base, week - i) for i in range(past + 1)]

    def view(self, board, player, now):
        """The head of a board for all time and for this week, with the player's own rank and neighbours."""
        g, keys = self.games[board], self.keys(board, now)
        asked = self.store([c for k in keys for c in (["ZCARD", k], ["ZREVRANGE", k, 0, TOP - 1, "WITHSCORES"], ["ZREVRANK", k, player or "-"])])
        parts, near = [], []
        for i, k in enumerate(keys):
            size, top, rank = asked[3 * i:3 * i + 3]
            parts.append(dict(size=size, rank=rank, rows=[(0, top)]))
            if rank is not None and rank >= TOP:
                near.append((parts[-1], max(TOP, rank - AROUND), k))
        if near:
            for (part, first, _), rows in zip(near, self.store([["ZREVRANGE", k, first, part["rank"] + AROUND, "WITHSCORES"] for part, first, k in near])):
                part["rows"].append((first, rows))
        named = [(k, [m for _, rows in part["rows"] for m in rows[::2]]) for k, part in zip(keys, parts)]
        names = iter(self.store([["HMGET", k + ":who", *members] for k, members in named if members]) if any(m for _, m in named) else [])
        out = dict(left=(week_of(now) + 1) * WEEK + MONDAY - int(now))  # Seconds until next week.
        for key, part, (_, members) in zip(("all", "week"), parts, named):
            who = dict(zip(members, next(names))) if members else {}
            rows = []
            for first, flat in part["rows"]:
                for i, (member, score) in enumerate(zip(flat[::2], flat[1::2])):
                    value, minute = unpack(g, int(float(score)))
                    name = who.get(member) or "---0"
                    # A name blocked since it was chosen.
                    rows.append([first + i + 1, "---" if name[:3] in BLOCKED else name[:3], int(name[3:]), value, minute])
            out[key] = dict(size=part["size"], rank=None if part["rank"] is None else part["rank"] + 1, rows=rows)
        return out

    # ---- Players, tickets and counting

    @staticmethod
    def player(key, optional=False):
        """A player is the hash of a secret that only their browser has. The secret itself is never kept."""
        if optional and key == "":
            return None
        if not isinstance(key, str) or not re.fullmatch("[0-9a-f]{32}", key):
            raise Refused(400, "request")
        return hashlib.sha256(b"brown player " + key.encode()).hexdigest()[:24]

    def sign(self, text):
        return hmac.new(self.secret, text.encode(), hashlib.sha256).hexdigest()[:32]

    def ticket(self, now):
        text = "%d.%s" % (now, secrets.token_hex(8))
        return text + "." + self.sign(text)

    def open_ticket(self, ticket, now):
        """When a ticket was given out, and its mark. A forged or old one is refused."""
        found = re.fullmatch(r"(([0-9]{10})\.([0-9a-f]{16}))\.([0-9a-f]{32})", ticket) if isinstance(ticket, str) and ticket.isascii() else None
        if not found or not hmac.compare_digest(found[4], self.sign(found[1])) or not 0 <= now - int(found[2]) < TICKET_LIFE:
            raise Refused(410, "ticket")
        return int(found[2]), found[3]

    def count(self, client, player, now):
        """Count this request. An address is kept as a keyed hash, for ten minutes at most."""
        window = int(now) // WINDOW
        keys = [("%scount:%s:%d" % (self.prefix, self.sign("address " + self.network(client) + str(window))[:16], window), PER_ADDRESS)]
        if player:
            keys.append(("%scount:%s:%d" % (self.prefix, player, window), PER_PLAYER))
        replies = self.store([c for k, _ in keys for c in (["INCR", k], ["EXPIRE", k, WINDOW])])
        if any(n > most for n, (_, most) in zip(replies[::2], keys)):
            raise Refused(429, "slow")

    @staticmethod
    def network(client):
        # One household has a whole block of IPv6 addresses.
        try:
            ip = ipaddress.ip_address(client.split("%")[0])
        except ValueError:
            return client
        ip = getattr(ip, "ipv4_mapped", None) or ip
        return str(ip) if ip.version == 4 else str(ipaddress.ip_network((ip, 64), False))

    # ---- For tools/scores.py

    def listing(self, board, week=False, limit=50):
        """Rows as (rank, player, name, result, minute)."""
        g, key = self.games[board], self.keys(board, self.clock())[week]
        flat = self.store([["ZREVRANGE", key, 0, limit - 1, "WITHSCORES"]])[0]
        names = self.store([["HMGET", key + ":who", *flat[::2]]])[0] if flat else []
        return [(i + 1, m, (n or "---")[:3], *unpack(g, int(float(s)))) for i, (m, s, n) in enumerate(zip(flat[::2], flat[1::2], names))]

    def strike(self, player, board=None):
        """Take a player's row off one board, or off all of them. Returns how many rows went."""
        keys = [k for b in ([board] if board else self.games) for k in self.keys(b, self.clock(), 1)]
        return sum(self.store([c for k in keys for c in (["ZREM", k, player], ["HDEL", k + ":who", player])])[::2])
