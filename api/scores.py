"""The leaderboards on the web. leaderboard.py holds the rules and store.py the way to Redis; this file only connects them.

GET says whether the boards are ready, for whoever sets them up. The game itself sends POST requests only.
"""
from http.server import BaseHTTPRequestHandler
import json
import os
from pathlib import Path
import sys
from threading import Lock
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from leaderboard import BODY, Boards, Refused, read
from store import Redis, Unreachable, address

MISSING = "No leaderboard store is configured. Connect a Redis database to this project so that REDIS_URL is set, then redeploy."
HEADERS = (("Content-Type", "application/json; charset=utf-8"), ("Cache-Control", "no-store"), ("X-Content-Type-Options", "nosniff"),
           ("Cross-Origin-Resource-Policy", "same-origin"), ("Referrer-Policy", "no-referrer"))


def connect(environ=os.environ):
    """The boards, or None without a store. Trial deployments keep boards of their own in the same database."""
    url = address(environ)
    if not url:
        return None
    live = environ.get("VERCEL_ENV", "production") == "production"
    # The database's address holds its password, so it can also sign the tickets: one thing less to set up.
    return Boards(Redis(url), url, prefix="brown:board:" if live else "brown:trial:")


class handler(BaseHTTPRequestHandler):
    boards, asked, lock = None, False, Lock()

    def log_message(self, fmt, *args):
        pass  # No addresses in the logs.

    def ready(self):
        cls = type(self)
        with cls.lock:
            if not cls.asked:
                cls.boards, cls.asked = connect(), True
        if cls.boards is None:
            raise Refused(503, "no-store", help=MISSING)
        return cls.boards

    def answer(self, work):
        try:
            status, data = 200, work()
        except Refused as e:
            status, data = e.status, e.answer
        except Unreachable as e:
            print("Leaderboard store:", str(e)[:120])
            status, data = 502, dict(error="store", help="The leaderboard store doesn't answer.")
        body = json.dumps(data, separators=(",", ":")).encode()
        self.send_response(status)
        for header in HEADERS:
            self.send_header(*header)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_GET(self):
        self.answer(lambda: self.ready().store([["PING"]]) and dict(boards="ready"))

    do_HEAD = do_GET

    def refuse(self):
        self.answer(lambda: self.no(405, "method"))

    do_PUT = do_PATCH = do_DELETE = do_OPTIONS = refuse

    @staticmethod
    def no(status, error):
        raise Refused(status, error)

    def do_POST(self):
        self.answer(self.take)

    def take(self):
        host, origin = self.headers.get("Host", ""), self.headers.get("Origin", "")
        # Only pages from this site may write, not other sites a player happens to visit.
        if not host or urlsplit(origin).netloc != host or self.headers.get("Sec-Fetch-Site", "same-origin") != "same-origin":
            self.no(403, "origin")
        if self.headers.get_content_type() != "application/json":
            self.no(415, "type")
        length = self.headers.get("Content-Length", "")
        if not length.isdecimal() or not 0 < int(length) <= BODY:
            self.no(413, "long")
        data = read(self.rfile.read(int(length)))
        # Vercel sets the address itself, so a client can't make one up.
        return self.ready().answer(data, self.headers.get("X-Real-Ip") or self.client_address[0])
