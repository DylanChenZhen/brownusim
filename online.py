"""The online campus: who is where, in groups of eight. No network code and no dependencies, so tests can run it.

api/campus.py puts it on the web. Several copies of that server may run at once; each looks after the bears connected
to it and shares their positions with the others through Redis. Nothing is written down: a bear is a random number, a
seat and a position, and all three are gone seconds after the player leaves.
"""
import re
from serve import ROOM_LIMIT, avatar

ROOMS = 32         # Campuses. The first one with a free seat takes the next bear, so players meet.
QUIET = 6.0        # Seconds after its last message that a bear is still shown.
HOLD = 20.0        # Seconds a lost connection keeps its seat, so coming back lands on the same campus.
FOREIGN = 1.6      # Seconds that positions from another server count.
MESSAGE = 512      # The longest message a client may send, in bytes.
RATE, BURST = 20, 60  # Messages a second a client may send, and how many at once after a pause.


class Full(ValueError):
    """Every campus is taken."""


class World:
    def __init__(self):
        self.bears = {}    # id -> {room, slot, fields, seen}
        self.foreign = {}  # (server, room) -> (time, [fields])

    @staticmethod
    def identity(data):
        uid = data.get("id") if isinstance(data, dict) else None
        if not isinstance(uid, str) or not re.fullmatch(r"[0-9a-f]{24}", uid):
            raise ValueError("Invalid player.")
        return uid

    def free_seat(self, now):
        """The first free seat as far as this server knows. Redis decides instead when there is one."""
        self.expire(now)
        taken = {(b["room"], b["slot"]) for b in self.bears.values()}
        taken |= {(room, p["slot"]) for (_, room), (_, bears) in self.foreign.items() for p in bears}
        for room in range(ROOMS):
            for slot in range(ROOM_LIMIT):
                if (room, slot) not in taken:
                    return room, slot
        raise Full("Every campus is full.")

    def join(self, uid, now, seat=None):
        old = self.bears.get(uid)
        if old and (seat is None or seat == (old["room"], old["slot"])):
            old["seen"] = now
            return old["room"], old["slot"]
        room, slot = seat or self.free_seat(now)
        self.bears[uid] = dict(room=room, slot=slot, fields=None, seen=now)
        return room, slot

    def update(self, uid, data, now):
        """Take a bear's own position. A malformed one raises ValueError."""
        if not isinstance(data, dict):
            raise ValueError("Expected an object.")
        fields = avatar(data)
        bear = self.bears[uid]
        fields["slot"] = bear["slot"]
        bear.update(fields=fields, seen=now)

    def leave(self, uid):
        return self.bears.pop(uid, None)

    def expire(self, now):
        self.bears = {k: b for k, b in self.bears.items() if now - b["seen"] < HOLD}
        self.foreign = {k: v for k, v in self.foreign.items() if now - v[0] < FOREIGN}

    def view(self, uid, now):
        """What one bear sees: its own seat and the others on its campus, without anybody's id."""
        me = self.bears[uid]
        peers = {b["slot"]: b["fields"] for k, b in self.bears.items()
                 if k != uid and b["room"] == me["room"] and b["fields"] and now - b["seen"] < QUIET}
        for (_, room), (when, bears) in self.foreign.items():
            if room == me["room"] and now - when < FOREIGN:
                for p in bears:
                    if p["slot"] != me["slot"]:
                        peers.setdefault(p["slot"], p)
        return {"slot": me["slot"], "campus": me["room"] + 1, "peers": [peers[k] for k in sorted(peers)]}

    def share(self, now):
        """This server's bears by campus, for the other servers."""
        rooms = {}
        for b in self.bears.values():
            if b["fields"] and now - b["seen"] < QUIET:
                rooms.setdefault(str(b["room"]), []).append(b["fields"])
        return rooms

    def hear(self, server, rooms, now):
        """Positions from another server. They come through our own Redis, but are checked like any others."""
        if not isinstance(server, str) or not isinstance(rooms, dict):
            return
        for key, bears in rooms.items():
            if not str(key).isdecimal() or int(key) >= ROOMS or not isinstance(bears, list):
                continue
            good = []
            for p in bears[:ROOM_LIMIT]:
                try:
                    good.append(dict(avatar(p), slot=range(ROOM_LIMIT)[p["slot"]]))
                except (ValueError, TypeError, KeyError, IndexError, AttributeError):
                    continue
            self.foreign[server, int(key)] = (now, good)


class Pace:
    """A bucket of messages that refills at RATE a second."""

    def __init__(self, now):
        self.left, self.last = BURST, now

    def spend(self, now):
        self.left = min(BURST, self.left + (now - self.last) * RATE) - 1
        self.last = now
        return self.left >= 0
