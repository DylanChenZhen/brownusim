"""Optional shared campus for a trusted local network. No external dependencies."""
import argparse
import gzip
import ipaddress
import json
import math
from pathlib import Path
import re
import secrets
import socket
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Lock
from time import monotonic
from urllib.parse import urlsplit

from leaderboard import Boards, Refused, read
from store import Shelf

INDEX = Path(__file__).with_name("index.html")
ROOM_LIMIT = 8
DEVICE_LIMIT = 3  # Bears per device. The host's own (loopback) tabs are exempt.
EXPIRY = 5.0
MAX_CONNECTIONS = 64
MAX_PER_CLIENT = 8
CHUNK = 65536
# Accepted avatar values: the game's own limits, widened by a tiny margin except where the game stops at zero.
# They mirror `world` in src/engine.js (-730 <= x <= 900, -1440 <= z <= 610, gliding at y 2.6..76 over the ground),
# exchange() in src/friends.js (a = atan2(...) within ±π, speed = min(speedCap, ...) >= 0) and the game's
# five travel modes. tests/friends.py limits() checks them against the running game.
MARGIN = .01
FIELDS = {"x": (-730 - MARGIN, 900 + MARGIN), "y": (0, 76 + MARGIN), "z": (-1440 - MARGIN, 610 + MARGIN),
          "a": (-math.pi - MARGIN, math.pi + MARGIN), "speed": (0, 45 + MARGIN)}
MODES = 5  # On foot, bike, cart, glider and web swing.
LOOKS = 256  # What a bear wears, as one number. See lookNumber() in wardrobe.js.
# The rest of a bear's look: how many choices the game has for each part, in the order of lookFields in clothes.js.
BEAR = (14, 9, 6, 8, 5, 4, 11, 12, 6, 101, 12, 7, 7, 7, 7, 13, 6, 13, 8)
# Loopback, private (RFC 1918, IPv6 unique local), link-local and carrier-grade NAT, which Tailscale uses.
NEARBY = [ipaddress.ip_network(n) for n in ("127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16",
                                             "169.254.0.0/16", "100.64.0.0/10", "::1/128", "fc00::/7", "fe80::/10")]
SECURITY_HEADERS = (("X-Content-Type-Options", "nosniff"), ("X-Frame-Options", "DENY"),
                    ("Content-Security-Policy", "frame-ancestors 'none'"), ("Referrer-Policy", "no-referrer"),
                    ("Cross-Origin-Opener-Policy", "same-origin"))


def address(host):
    """An IP address, with IPv4-mapped IPv6 unwrapped, or None for a name."""
    try:
        ip = ipaddress.ip_address(host)
    except ValueError:
        return None
    return getattr(ip, "ipv4_mapped", None) or ip


def nearby(host):
    ip = address(host)
    return ip is not None and any(ip in net for net in NEARBY)


def accepts_gzip(header):
    """Whether an Accept-Encoding header lists gzip without refusing it with q=0."""
    for coding in "".join(header.lower().split()).split(","):
        name, _, params = coding.partition(";")
        if name == "gzip":
            return not re.fullmatch(r"q=0(\.0*)?", params)
    return False


def bear_look(look):
    """A list of choices, one for each part. One from a newer or older game is left out, and that bear looks plain."""
    if type(look) is not list or not 1 <= len(look) <= 32 or any(type(n) is not int or not 0 <= n < 256 for n in look):
        raise ValueError("Invalid look.")
    return look if len(look) == len(BEAR) and all(n < size for n, size in zip(look, BEAR)) else None


def avatar(data):
    """What others see of a bear, checked field by field. online.py uses it too."""
    fields = {}
    for k, (low, high) in FIELDS.items():
        val = data.get(k)
        # The range test comes first: it rejects NaN, and huge ints never reach isfinite's float conversion.
        if type(val) not in (int, float) or not low <= val <= high or not math.isfinite(val):
            raise ValueError("Invalid position.")
        fields[k] = round(val, 3)
    mode = data.get("mode")
    if type(mode) is not int or not 0 <= mode < MODES:
        raise ValueError("Invalid travel mode.")
    look = data.get("look", 0)
    if type(look) is not int or not 0 <= look < LOOKS:
        raise ValueError("Invalid look.")
    fields.update(mode=mode, look=look, wave=bool(data.get("wave")), busy=bool(data.get("busy")),
                  cap=data.get("cap") is True, patch=data.get("patch") is True)
    bear = bear_look(data["bear"]) if data.get("bear") is not None else None
    if bear:
        fields["bear"] = bear
    return fields


class Crowded(ValueError):
    """The device already has DEVICE_LIMIT bears in the group. The game tells the player rather than retrying."""


class BearRelay:
    """A round exists only while someone has opted in on this local server."""
    # Positions correspond to the four bear sculptures in src/places.js.
    STOPS = ((39.5, -51.1), (-72.9, 145.4), (-15.6, 136.6), (443.8, -427.9))
    RADIUS = 5.5

    def __init__(self):
        self.members = set()
        self.done = None  # The last team time, which the leaderboard goes by.
        self.reset()

    def reset(self):
        self.last = None
        self.tags = []
        self.start = None
        self.finish = None

    def sync(self, peers, uid, data, now):
        # Called while Campus.lock is held. Missing or expired users always
        # leave the roster. Progress is decided from the validated positions.
        self.members.intersection_update(peers)
        if not self.members:
            self.reset()
        if uid not in peers or data.get("relay") is not True:
            self.members.discard(uid)
            if not self.members:
                self.reset()
            return None
        self.members.add(uid)
        if self.finish is not None and data.get("again") is True:
            self.reset()
        if len(self.members) >= 2 and self.finish is None:
            if self.start is None:
                self.start = now
            p = peers[uid][1]
            x, z = self.STOPS[len(self.tags)]
            if (self.last != uid and not p["busy"] and p["mode"] != 3 and p["y"] < 4
                    and data.get("wave") is True and math.hypot(p["x"] - x, p["z"] - z) <= self.RADIUS):
                self.tags.append(p["slot"])
                self.last = uid
                if len(self.tags) == len(self.STOPS):
                    self.finish = self.done = round(max(0, now - self.start), 1)
        # Keep internal player IDs out of the response. A copied list avoids
        # races with the next request while this response is being serialized.
        return {"members": sorted(peers[k][1]["slot"] for k in self.members),
                "tags": self.tags.copy(), "rest": self.last == uid, "time": self.finish}


class Campus:
    """Relay avatar positions in a single, temporary group of up to eight players."""

    def __init__(self):
        self.key = secrets.token_hex(8)
        self.peers = {}
        self.relay = BearRelay()
        self.lock = Lock()

    def update(self, data, now=None, client=None):
        # `client` is the sender's IP address. Direct callers (None) and loopback aren't held to DEVICE_LIMIT.
        room = data.get("room") if isinstance(data, dict) else None
        if not isinstance(room, str) or not room.isascii() or not secrets.compare_digest(room, self.key):
            raise ValueError("That campus is no longer open.")
        uid = data.get("id")
        if not isinstance(uid, str) or not re.fullmatch(r"[0-9a-f]{24}", uid):
            raise ValueError("Invalid player.")
        now = monotonic() if now is None else now
        ip = address(client)
        device = str(ip) if ip is not None else client
        capped = client is not None and not (ip is not None and ip.is_loopback)
        with self.lock:
            self.peers = {k: v for k, v in self.peers.items() if now - v[0] < EXPIRY}
            self.relay.members.intersection_update(self.peers)
            if data.get("leave") is True:
                self.peers.pop(uid, None)
                self.relay.sync(self.peers, uid, data, now)
                return {}
            if uid not in self.peers and len(self.peers) >= ROOM_LIMIT:
                raise ValueError("All eight spots are taken.")
            if uid not in self.peers and capped and sum(v[2] == device for v in self.peers.values()) >= DEVICE_LIMIT:
                raise Crowded("This device already has three bears.")
            fields = avatar(data)
            used = {f["slot"] for _, f, _ in self.peers.values()}
            slot = self.peers[uid][1]["slot"] if uid in self.peers else next(i for i in range(ROOM_LIMIT) if i not in used)
            fields["slot"] = slot
            self.peers[uid] = (now, fields, device)
            result = {"slot": slot, "peers": [f for k, (_, f, _) in self.peers.items() if k != uid]}
            relay = self.relay.sync(self.peers, uid, data, now)
            if relay is not None:
                result["relay"] = relay
            return result


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 15  # Seconds per socket read or write, so a stalled client can't hold its thread for long.
    disable_nagle_algorithm = True  # Keep-alive replies go out at once, not after the client's delayed ACK.

    def log_message(self, fmt, *args):
        # Avoid printing or retaining players' coordinates or client addresses.
        pass

    def version_string(self):
        return "Campus"

    def end_headers(self):
        # Every response, send_error() ones included.
        for header in SECURITY_HEADERS:
            self.send_header(*header)
        super().end_headers()

    def reply(self, content, mime, status=200, headers=()):
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        for header in headers:
            self.send_header(*header)
        if status >= 400 or self.close_connection:
            # A refused request's body may be unread: close rather than parse it as the next request.
            self.send_header("Connection", "close")
        self.end_headers()
        # Write in pieces so the socket timeout applies to each one, not to the whole page.
        view = memoryview(content)
        for start in range(0, len(view), CHUNK):
            self.wfile.write(view[start:start + CHUNK])

    def allowed_host(self):
        # Against DNS rebinding, the Host must name this port (browsers omit :80) and localhost, a nearby
        # device's IP address or the address the server was asked to listen on.
        hosts = self.headers.get_all("Host", [])
        if len(hosts) != 1 or not re.fullmatch(r"[A-Za-z0-9.:\[\]-]+", hosts[0]):
            return False
        try:
            target = urlsplit("http://" + hosts[0])
            if (target.port or 80) != self.server.server_port:
                return False
        except ValueError:
            return False
        return target.hostname in ("localhost", self.server.host.lower()) or nearby(target.hostname)

    def do_GET(self):
        if not self.allowed_host() or urlsplit(self.path).path not in ("/", "/index.html"):
            self.send_error(404)
            return
        if "Transfer-Encoding" in self.headers or self.headers.get_all("Content-Length", ["0"]) != ["0"]:
            self.close_connection = True  # A GET body is never read, so it mustn't be taken for a request.
        headers = [("Vary", "Accept-Encoding")]
        page = self.server.page
        if accepts_gzip(self.headers.get("Accept-Encoding", "")):
            page = self.server.zipped
            headers.append(("Content-Encoding", "gzip"))
        self.reply(page, "text/html", headers=headers)

    def scores(self, data):
        """The leaderboards of this group (boards.py). They need the room's key, like the campus."""
        room = data.pop("room", None)
        if not isinstance(room, str) or not room.isascii() or not secrets.compare_digest(room, self.server.campus.key):
            raise Refused(403, "room")
        return self.server.boards.answer(data, self.client_address[0])

    def do_POST(self):
        if not self.allowed_host() or self.path not in ("/campus", "/scores"):
            self.send_error(404)
            return
        if self.headers.get("Origin") != "http://" + self.headers.get("Host", ""):
            self.send_error(403)
            return
        try:
            # One plain length and no Transfer-Encoding, so the body ends exactly where the next request starts.
            lengths = self.headers.get_all("Content-Length", [])
            length = int(lengths[0]) if len(lengths) == 1 and lengths[0].isdecimal() else 0
            if (not 1 <= length <= 1024 or "Transfer-Encoding" in self.headers
                    or self.headers.get_content_type() != "application/json"):
                raise ValueError("Expected a short JSON request.")
            if self.path == "/scores":
                self.reply(json.dumps(self.scores(read(self.rfile.read(length)))).encode(), "application/json")
                return
            result = self.server.campus.update(json.loads(self.rfile.read(length)), client=self.client_address[0])
            self.reply(json.dumps(result).encode(), "application/json")
        except Refused as e:
            self.reply(json.dumps(e.answer).encode(), "application/json", e.status)
        except Crowded:
            self.reply(b'{"error":"Each device can bring three bears."}', "application/json", 409)
        except (ValueError, TypeError, OverflowError, RecursionError):
            self.reply(b'{"error":"Unable to join. The group may be full. Refresh to try again."}', "application/json", 400)


class CampusServer(ThreadingHTTPServer):
    """Serve nearby devices only, with a bounded number of connections in all and per device."""

    def __init__(self, server_address, handler=Handler):
        self.host = server_address[0]
        self.address_family = socket.AF_INET6 if ":" in self.host else socket.AF_INET
        self.active, self.clients, self.counter = 0, {}, Lock()
        super().__init__(server_address, handler)

    def verify_request(self, request, client_address):
        return nearby(client_address[0])

    def process_request(self, request, client_address):
        ip = client_address[0]
        with self.counter:
            full = self.active >= MAX_CONNECTIONS or self.clients.get(ip, 0) >= MAX_PER_CLIENT
            if not full:
                self.active += 1
                self.clients[ip] = self.clients.get(ip, 0) + 1
        if full:
            self.shutdown_request(request)
            return
        try:
            super().process_request(request, client_address)
        except Exception:
            self.release(ip)  # The thread didn't start, so it won't release its own place.
            raise

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self.release(client_address[0])

    def release(self, ip):
        with self.counter:
            self.active -= 1
            self.clients[ip] -= 1
            if not self.clients[ip]:
                del self.clients[ip]

    def handle_error(self, request, client_address):
        # A device leaving mid-reply or going quiet is routine. Anything else still prints a traceback.
        if not isinstance(sys.exc_info()[1], (ConnectionError, socket.timeout, TimeoutError)):
            super().handle_error(request, client_address)


def shared_page(campus, raw=None):
    # Only <head> gains the room key: the inline script, and so its CSP hash, stays as built.
    raw = INDEX.read_text(encoding="utf-8") if raw is None else raw
    return raw.replace("<head>", '<head><meta name="campus-room" content="' + campus.key + '">', 1).encode()


def open_campus(server, scores=None):
    """Give a server a new room, its leaderboards and its keyed page, gzipped once up front."""
    server.campus = campus = Campus()
    # The host has timed the relay itself, so only that time counts.
    server.boards = Boards(Shelf(scores), secrets.token_hex(16), room=True,
                           judge=lambda game, value: game != "relay" or campus.relay.done is not None and value == round(campus.relay.done * 10))
    server.page = shared_page(server.campus)
    server.zipped = gzip.compress(server.page, mtime=0)
    return server


def main():
    parser = argparse.ArgumentParser(description="Run Brown on a trusted private network.")
    parser.add_argument("--lan", action="store_true", help="Also listen for players on the local network.")
    parser.add_argument("--host", metavar="ADDRESS", help="Listen on this address only, such as one network interface.")
    parser.add_argument("--port", type=int, default=8176)
    parser.add_argument("--scores", metavar="FILE", help="Keep the group's leaderboards in this file. Without it they last until the server stops.")
    args = parser.parse_args()
    host = args.host or ("0.0.0.0" if args.lan else "127.0.0.1")
    with CampusServer((host, args.port)) as server:
        try:
            open_campus(server, args.scores)
        except (ValueError, KeyError, TypeError, AttributeError):
            parser.error(args.scores + " is not a file of leaderboards.")
        port = server.server_port
        if host in ("0.0.0.0", "::", "127.0.0.1"):
            print(f"On this computer, open http://127.0.0.1:{port}")
        else:
            print(f"Open http://{'[%s]' % host if ':' in host else host}:{port}")
        if host in ("0.0.0.0", "::"):
            print("On the same trusted Wi-Fi, use this computer’s local IP and port", port)
            try:
                for ip in set(socket.gethostbyname_ex(socket.gethostname())[2]):
                    if nearby(ip) and not address(ip).is_loopback:
                        print(f"Nearby devices can open http://{ip}:{port}")
            except OSError:
                pass
        print("In the game, open Settings and choose Explore together. Press Ctrl+C here to stop.")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
