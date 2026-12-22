"""The online campus as a WebSocket on Vercel. online.py holds the rules; this file only connects it.

Without a Redis address in the environment it still works, but bears on two copies of the server can't see each other.
"""
import asyncio
import json
import os
from pathlib import Path
import secrets
import sys
from time import monotonic
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import fastapi
from online import HOLD, MESSAGE, ROOMS, Full, Pace, World
from serve import ROOM_LIMIT

TICK = .14          # Seconds between positions sent to a player.
SHARE = .2          # Seconds between positions sent to other servers, while there are any.
RENEW = 6           # Seconds between renewals of this server's seats in Redis.
SEATS, CHANNEL = "brown:seats", "brown:bears"
MAX_SOCKETS, MAX_PER_ADDRESS = 200, 24
ADDRESS = next((os.environ[k] for k in ("REDIS_URL", "KV_URL", "UPSTASH_REDIS_URL") if os.environ.get(k)), None)

# Seats live in one hash: "campus:seat" -> "expiry player server". Scripts run one at a time, so no seat goes twice.
LIVE = """
local t=redis.call('TIME');local now=t[1]*1000+math.floor(t[2]/1000)
local all=redis.call('HGETALL',KEYS[1]);local seats={}
for i=1,#all,2 do
  local e,u,s=string.match(all[i+1],'^(%d+) (%S+) (%S+)$')
  if e and tonumber(e)>now then seats[all[i]]={u,s} else redis.call('HDEL',KEYS[1],all[i]) end
end
local function take(k,u) redis.call('HSET',KEYS[1],k,string.format('%d %s %s',now+ARGV[1],u,ARGV[2]));redis.call('PEXPIRE',KEYS[1],ARGV[1]*2) end
"""
CLAIM = LIVE + """
for k,v in pairs(seats) do if v[1]==ARGV[3] then take(k,ARGV[3]);return k end end
for r=0,ARGV[4]-1 do for s=0,ARGV[5]-1 do local k=r..':'..s;if not seats[k] then take(k,ARGV[3]);return k end end end
return ''"""
# Renew every seat given as a "campus:seat", player pair. Returns the players who lost theirs, then the other servers' number.
RENEWAL = LIVE + """
local lost={}
for i=3,#ARGV,2 do local v=seats[ARGV[i]]
  if v and v[1]~=ARGV[i+1] then lost[#lost+1]=ARGV[i+1] else take(ARGV[i],ARGV[i+1]) end end
local others=0;for _,v in pairs(seats) do if v[2]~=ARGV[2] then others=others+1 end end
return {others,lost}"""
RELEASE = LIVE + "if seats[ARGV[3]] and seats[ARGV[3]][1]==ARGV[4] then redis.call('HDEL',KEYS[1],ARGV[3]) end return 1"

app = fastapi.FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


class Hub:
    """The bears of this copy of the server, and its line to the others."""

    def __init__(self, connect=None):
        self.world, self.name = World(), secrets.token_hex(4)
        self.sockets, self.addresses = {}, {}
        self.connect, self.redis, self.tasks = connect, None, []
        self.company = 0  # Until when other servers are known to have bears.

    def start(self):
        if self.connect and not self.tasks:
            self.redis = self.connect()
            self.tasks = [asyncio.create_task(self.keep(job)) for job in (self.renew, self.publish, self.listen)]

    async def stop(self):
        tasks, self.tasks, redis, self.redis = self.tasks, [], self.redis, None
        for t in tasks:
            t.cancel()
        if redis:
            try:
                await redis.aclose()
            except Exception:
                pass

    async def keep(self, job):
        # Redis may be slow, away or over its limit. This server's own bears still see each other then.
        while True:
            try:
                await job()
            except asyncio.CancelledError:
                raise
            except Exception as e:
                print("Redis:", type(e).__name__, str(e)[:120])
            await asyncio.sleep(3)

    async def script(self, text, *args):
        return await asyncio.wait_for(self.redis.eval(text, 1, SEATS, int(HOLD * 1000), self.name, *args), 2.5)

    async def seat(self, uid):
        if not self.redis:
            return None
        try:
            found = await self.script(CLAIM, uid, ROOMS, ROOM_LIMIT)
        except Exception as e:
            print("Redis:", type(e).__name__, str(e)[:120])
            return None
        found = found.decode() if isinstance(found, bytes) else found
        if not found:
            raise Full("Every campus is full.")
        self.company = max(self.company, monotonic() + 3)  # Say hello, in case somebody is on another server.
        return tuple(map(int, found.split(":")))

    async def renew(self):
        while True:
            self.world.expire(monotonic())
            pairs = [x for uid, b in self.world.bears.items() if uid in self.sockets
                     for x in ("%d:%d" % (b["room"], b["slot"]), uid)]
            if pairs:
                others, lost = await self.script(RENEWAL, *pairs)
                if others:
                    self.company = monotonic() + RENEW * 2
                for uid in lost:
                    uid = uid.decode() if isinstance(uid, bytes) else uid
                    self.world.leave(uid)
                    if uid in self.sockets:
                        await self.sockets[uid].close(4001)
            await asyncio.sleep(RENEW)

    async def publish(self):
        while True:
            now = monotonic()
            rooms = self.world.share(now) if now < self.company else None
            if rooms:
                await asyncio.wait_for(self.redis.publish(CHANNEL, json.dumps([self.name, rooms], separators=(",", ":"))), 2.5)
            await asyncio.sleep(SHARE)

    async def listen(self):
        line = self.redis.pubsub(ignore_subscribe_messages=True)
        try:
            await line.subscribe(CHANNEL)
            while True:
                m = await line.get_message(timeout=5)
                if not m:
                    continue
                server, rooms = json.loads(m["data"])
                if server != self.name:
                    now = monotonic()
                    self.world.hear(server, rooms, now)
                    self.company = max(self.company, now + 4)
        finally:
            await line.aclose()

    async def pump(self, ws, uid):
        """Send one player the others' positions when they change, and every two seconds anyway."""
        sent, when = None, 0
        while True:
            now = monotonic()
            text = json.dumps(self.world.view(uid, now), separators=(",", ":"))
            if text != sent or now - when > 2:
                await ws.send_text(text)
                sent, when = text, now
            await asyncio.sleep(TICK)

    async def play(self, ws, address):
        """One connection: a first message with the player's id, then positions until it leaves or goes away."""
        uid = pump = None
        left = False
        pace = Pace(monotonic())
        try:
            while True:
                text = await asyncio.wait_for(ws.receive_text(), 60 if uid else 8)
                if len(text) > MESSAGE or not pace.spend(monotonic()):
                    raise ValueError("Too much.")
                data = json.loads(text)
                if uid is None:
                    uid = self.world.identity(data)
                    old = self.sockets.get(uid)
                    self.sockets[uid] = ws
                    if old:
                        await old.close(4002)
                    self.start()
                    self.world.join(uid, monotonic(), await self.seat(uid))
                    self.world.update(uid, data, monotonic())
                    pump = asyncio.create_task(self.pump(ws, uid))
                elif data.get("leave") is True:
                    left = True
                    return
                elif pump.done():
                    return
                else:
                    self.world.update(uid, data, monotonic())
        except Full:
            await ws.close(4003)
        except (asyncio.TimeoutError, KeyError):
            await ws.close(4000)
        except (ValueError, TypeError, AttributeError, OverflowError, RecursionError):
            await ws.close(1008)
        finally:
            if pump:
                pump.cancel()
            if uid and self.sockets.get(uid) is ws:
                del self.sockets[uid]
                if left:
                    bear = self.world.leave(uid)
                    if bear and self.redis:
                        try:
                            await self.script(RELEASE, "%d:%d" % (bear["room"], bear["slot"]), uid)
                        except Exception:
                            pass  # It runs out by itself.
                if not self.sockets:
                    await self.stop()


def dial():
    import redis.asyncio as redis
    # Upstash takes encrypted connections only.
    url = ADDRESS.replace("redis://", "rediss://", 1) if "upstash.io" in ADDRESS else ADDRESS
    return redis.from_url(url, socket_connect_timeout=3, health_check_interval=20)


hub = Hub(dial if ADDRESS else None)


@app.websocket("/{path:path}")
async def campus(ws: fastapi.WebSocket):
    host, origin = ws.headers.get("host", ""), ws.headers.get("origin", "")
    # Vercel sets the address itself, so a client can't make one up.
    address = ws.headers.get("x-real-ip") or (ws.client.host if ws.client else "")
    crowded = len(hub.sockets) >= MAX_SOCKETS or hub.addresses.get(address, 0) >= MAX_PER_ADDRESS
    # Only pages from this site may join, not other sites a player happens to visit.
    if not host or urlsplit(origin).netloc != host:
        await ws.close(1008)
        return
    hub.addresses[address] = hub.addresses.get(address, 0) + 1
    try:
        await ws.accept()
        if crowded:
            await ws.close(4003)
        else:
            await hub.play(ws, address)
    except (fastapi.WebSocketDisconnect, RuntimeError):
        pass  # Closing a tab is routine.
    finally:
        hub.addresses[address] -= 1
        if not hub.addresses[address]:
            del hub.addresses[address]
