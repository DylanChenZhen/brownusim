"""The leaderboards: their rules and the Redis client against a small Redis of our own, the web function, the local
server, the tool that removes rows, and then the game itself posting, showing and removing scores.

There is no real Redis here. RedisServer speaks its protocol on a loopback socket, so store.Redis sends the bytes it
would send, and answers from store.Shelf, whose replies are checked against Redis's documentation below.
"""
from contextlib import redirect_stdout
from io import BytesIO, StringIO
import importlib.util
import json
from pathlib import Path
import re
import socketserver
import sys
import tempfile
from threading import Thread
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from sim import browser, sync_playwright, test_page
import leaderboard
from leaderboard import AROUND, BLOCKED, BODY, EPOCH, GAMES, KEEP, MONDAY, PER_ADDRESS, PER_PLAYER, QUICK, TICKET_LIFE, TOP, WEEK, Boards, Refused
from store import Redis, Shelf, Unreachable, address

KEY = '%032x'
SITE = 'http://campus.test'

def load(path):
    """One of the two scores.py, by its place."""
    spec = importlib.util.spec_from_file_location(path[:-3].replace('/', '_'), Path(__file__).resolve().parents[1] / path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

class RedisServer(socketserver.ThreadingTCPServer):
    """Redis's protocol over a Shelf: AUTH, SELECT, MULTI and EXEC, and an error for a command it doesn't know."""
    daemon_threads = allow_reuse_address = True

    def __init__(self, shelf, password='pass word'):
        super().__init__(('127.0.0.1', 0), Session)
        self.shelf, self.password, self.seen, self.hang_up = shelf, password, [], False
        self.url = 'redis://default:%s@127.0.0.1:%d' % (password.replace(' ', '%20'), self.server_address[1])
        Thread(target=self.serve_forever, daemon=True).start()

class Session(socketserver.StreamRequestHandler):
    def command(self):
        line = self.rfile.readline()
        if not line:
            return None
        assert line[:1] == b'*' and line.endswith(b'\r\n'), line
        out = []
        for _ in range(int(line[1:])):
            size = self.rfile.readline()
            assert size[:1] == b'$', size
            data = self.rfile.read(int(size[1:]) + 2)
            assert data.endswith(b'\r\n')
            out.append(data[:-2].decode())
        return out

    def encode(self, v):
        if v is None:
            return b'$-1\r\n'
        if isinstance(v, int):
            return b':%d\r\n' % v
        if isinstance(v, list):
            return b'*%d\r\n' % len(v) + b''.join(map(self.encode, v))
        if v in ('OK', 'QUEUED', 'PONG'):
            return b'+%s\r\n' % v.encode()
        return b'$%d\r\n%s\r\n' % (len(v.encode()), v.encode())

    def handle(self):
        queue, known = None, False
        while True:
            c = self.command()
            if c is None or self.server.hang_up:
                return
            name = c[0].upper()
            self.server.seen.append(name)
            if name == 'AUTH':
                known = c[-1] == self.server.password
                out = b'+OK\r\n' if known else b'-WRONGPASS invalid username-password pair\r\n'
            elif not known:
                out = b'-NOAUTH Authentication required.\r\n'
            elif name == 'SELECT':
                out = b'+OK\r\n'
            elif name == 'MULTI':
                queue, out = [], b'+OK\r\n'
            elif name == 'EXEC':
                out = b'-EXECABORT Transaction discarded because of previous errors.\r\n' if queue is None else self.encode(self.server.shelf(queue))
                queue = None
            elif not hasattr(self.server.shelf, 'do_' + name.lower()):
                queue, out = None, b"-ERR unknown command '%s'\r\n" % name.encode()
            else:
                queue.append(c)
                out = b'+QUEUED\r\n'
            self.wfile.write(out)

def refused(status, f, *args):
    try:
        f(*args)
    except Refused as e:
        assert e.status == status, (e.status, status, e.answer)
        return e.answer
    raise AssertionError('Accepted ' + repr(args))

class Player:
    """Someone at the boards, with a clock that the test turns."""
    def __init__(self, b, now, n=0, name='BRU', bear=0, client='10.0.0.1'):
        self.b, self.now, self.client = b, now, client
        self.base = dict(name=name, bear=bear, key=KEY % n)

    def ask(self, act, **data):
        return self.b.answer(dict(data, act=act), self.client)

    def form(self, game, value, tie=0, **extra):
        return dict(dict(self.base, act='post', game=game, rules=GAMES[game]['rules'], value=value, tie=tie), **extra)

    def play(self, game, value, tie=0, wait=None, **extra):
        ticket = self.ask('ticket')['ticket']
        g = GAMES[game]
        self.now[0] += g['wait'] + g['each'] * value + 1 if wait is None else wait
        return self.b.answer(self.form(game, value, tie, ticket=ticket, **extra), self.client)

def shelf_replies():
    """What Redis's documentation says these commands answer."""
    now = [1000.0]
    s = Shelf(clock=lambda: now[0])
    ask = lambda *c: s([c])[0]
    assert ask('ZADD', 'z', 'GT', 5, 'a') == 1 and ask('ZADD', 'z', 'GT', 3, 'a') == 0 and ask('ZADD', 'z', 'GT', 9, 'b') == 1
    assert ask('ZADD', 'z', 'GT', 5, 'c') == 1 and ask('ZCARD', 'z') == 3 and ask('ZCARD', 'none') == 0
    # Highest first; among equals the later name first. WITHSCORES interleaves.
    assert ask('ZREVRANGE', 'z', 0, -1) == ['b', 'c', 'a'] and ask('ZREVRANGE', 'z', 0, 1, 'WITHSCORES') == ['b', '9', 'c', '5']
    assert ask('ZREVRANGE', 'z', 3, -1) == [] and ask('ZREVRANGE', 'none', 0, 5) == []
    assert ask('ZREVRANK', 'z', 'a') == 2 and ask('ZREVRANK', 'z', 'x') is None and ask('ZREVRANK', 'none', 'x') is None
    assert ask('ZREM', 'z', 'a', 'x') == 1 and ask('ZREM', 'none', 'x') == 0
    assert ask('HSET', 'h', 'f', 'v') == 1 and ask('HSET', 'h', 'f', 'w') == 0 and ask('HMGET', 'h', 'f', 'g') == ['w', None] and ask('HMGET', 'none', 'f') == [None]
    assert ask('HEXISTS', 'h', 'f') == 1 and ask('HEXISTS', 'none', 'f') == 0 and ask('HDEL', 'h', 'f') == 1 and ask('EXPIRE', 'h', 9) == 0, 'an emptied hash is gone'
    assert ask('SET', 't', 1, 'NX', 'EX', 60) == 'OK' and ask('SET', 't', 1, 'NX', 'EX', 60) is None
    assert ask('INCR', 'n') == 1 and ask('INCR', 'n') == 2 and ask('EXPIRE', 'n', 60) == 1 and ask('EXPIRE', 'none', 60) == 0
    now[0] += 61
    assert ask('INCR', 'n') == 1 and ask('SET', 't', 1, 'NX', 'EX', 60) == 'OK' and ask('DEL', 'z') == 1 and ask('DEL', 'z') == 0

def rules(b, now):
    """One set of rules, on whichever store."""
    me = Player(b, now)
    first = me.play('run2-lecture', 480, 4)
    assert first['all'] == first['week'] == dict(size=1, rank=1, rows=[[1, 'BRU', 0, 480, int(now[0]) // 60]]) and first['ticket'], first
    # One row for each player, and only a better result moves it.
    assert me.play('run2-lecture', 500)['all']['rows'][0][3] == 480
    assert me.play('run2-lecture', 470)['all'] == me.ask('board', game='run2-lecture', rules=1, key=KEY % 0)['all']
    # The tie, then who came first.
    for n, (value, tie) in enumerate([(470, 9), (470, 2), (470, 2), (999, 0)], 1):
        Player(b, now, n, 'AB' + 'CDEF'[n - 1], n).play('run2-lecture', value, tie)
    view = me.ask('board', game='run2-lecture', rules=1, key='')
    assert [r[1] for r in view['all']['rows']] == ['BRU', 'ABD', 'ABE', 'ABC', 'ABF'] and view['all']['rank'] is None, view
    # More is better, and fewer throws.
    for n, (value, tie) in enumerate([(100, 30), (110, 50), (110, 40)]):
        Player(b, now, n, 'SN' + 'OWY'[n]).play('snow2', value, tie)
    assert [r[1] for r in me.ask('board', game='snow2', rules=1, key='')['week']['rows']] == ['SNY', 'SNW', 'SNO']
    # Further down: the head of the board and the neighbours.
    for n in range(10, 45):
        Player(b, now, n, 'QQQ', n % 8, '10.0.1.%d' % n).play('dance2', 200 + n)
    far = me.b.answer(dict(act='board', game='dance2', rules=1, key=KEY % 35), 'x')['all']
    assert [r[0] for r in far['rows']] == [*range(1, TOP + 1), *range(26 - AROUND, 26 + AROUND + 1)] and far['rank'] == 26 and far['size'] == 35, far
    near = me.b.answer(dict(act='board', game='dance2', rules=1, key=KEY % 30), 'x')['all']
    assert [r[0] for r in near['rows']] == [*range(1, TOP + 1), 21, 22, 23], near
    # A new name and a new bear reach every row. Another key can't touch them.
    assert me.ask('name', name='ZED', bear=5, key=KEY % 0) == dict(name='ZED')
    assert [r[1:3] for r in me.ask('board', game='snow2', rules=1, key='')['all']['rows']][2] == ['ZED', 5]
    me.ask('remove', key=KEY % 77)
    assert me.ask('board', game='run2-lecture', rules=1, key=KEY % 0)['all']['rank'] == 1
    me.ask('remove', key=KEY % 0)
    assert all(me.ask('board', game=g, rules=1, key=KEY % 0)[part]['rank'] is None for g in ('run2-lecture', 'snow2') for part in ('all', 'week'))
    # A week ends on Monday at 5:00 UTC. The board for all time stays.
    now[0] = (leaderboard.week_of(now[0]) + 1) * WEEK + MONDAY - 1
    assert me.ask('board', game='dance2', rules=1, key='')['week']['size'] == 35 and me.ask('board', game='dance2', rules=1, key='')['left'] == 1
    now[0] += 1
    view = me.ask('board', game='dance2', rules=1, key='')
    assert view['week']['size'] == 0 and view['all']['size'] == 35 and view['left'] == WEEK, view

def refusals():
    now = [EPOCH + 3e7]
    shelf = Shelf(clock=lambda: now[0])
    b = Boards(shelf, 'secret', clock=lambda: now[0])
    me = Player(b, now)
    ticket = me.ask('ticket')['ticket']
    now[0] += 3600
    good = me.form('run2-lecture', 480, ticket=ticket)
    for bad in (dict(good, extra=1), {k: v for k, v in good.items() if k != 'tie'}, dict(good, value=480.0), dict(good, value='480'), dict(good, value=True),
                dict(good, name='bru'), dict(good, name='BRUN'), dict(good, name='ÀBC'), dict(good, name='AB\n'), dict(good, name=['A', 'B', 'C']), dict(good, bear=8), dict(good, bear=False),
                dict(good, key='x'), dict(good, key=KEY.upper() % 0xabc), dict(good, key=5), dict(good, act='drop'), dict(good, act=['post']), {}):
        refused(400, b.answer, bad, 'c')
    refused(404, b.answer, dict(good, game='nothing'), 'c')
    refused(404, b.answer, dict(good, game=['x']), 'c')
    refused(404, b.answer, dict(good, game='relay'), 'c')
    assert refused(409, b.answer, dict(good, rules=2), 'c') == dict(error='rules')
    for value, tie in ((GAMES['run2-lecture']['low'] - 1, 0), (GAMES['run2-lecture']['high'] + 1, 0), (-1, 0), (480, 11), (480, -1), (10 ** 30, 0)):
        assert refused(422, b.answer, dict(good, value=value, tie=tie), 'c') == dict(error='value')
    for name in ('FUK', 'KKK', 'NIG', 'ASS', 'SEX'):
        assert name in BLOCKED and refused(422, b.answer, dict(good, name=name), 'c') == dict(error='name')
    assert all(re.fullmatch('[A-Z]{3}', w) for w in BLOCKED) and not BLOCKED & {'BRU', 'AAA', 'ABC', 'BRN', 'RIS'}
    for t in ('', None, 5, ticket + '0', '%d' % (int(ticket[:10]) - 900) + ticket[10:], ticket[:-1] + ('0' if ticket[-1] != '0' else '1'), 'é' + ticket[1:], Boards(shelf, 'other', clock=lambda: now[0]).ticket(now[0] - 900)):
        assert refused(410, b.answer, dict(good, ticket=t), 'c') == dict(error='ticket'), t
    # A result can't come sooner than it takes to play, and a ticket serves once and for half a day.
    fresh = me.ask('ticket')['ticket']
    early = refused(425, b.answer, dict(good, ticket=fresh), 'c')
    now[0] += early['wait']
    b.answer(dict(good, ticket=fresh), 'c')
    refused(410, b.answer, dict(good, ticket=fresh), 'c')
    old = me.ask('ticket')['ticket']
    now[0] += TICKET_LIFE
    refused(410, b.answer, dict(good, ticket=old), 'c')
    refused(425, lambda: me.play('catch', 30, wait=60))
    refused(422, lambda: me.play('magic', 20, 300))
    # Floods, from one address or one player.
    for _ in range(PER_ADDRESS):
        b.answer(dict(act='ticket'), '2001:db8:1:2::%x' % (_ + 1))
    refused(429, b.answer, dict(act='ticket'), '2001:db8:1:2:ffff::1')
    b.answer(dict(act='ticket'), '2001:db8:1:3::1')
    for i in range(PER_PLAYER):
        b.answer(dict(act='name', name='BRU', bear=0, key=KEY % 9), 'a%d' % i)
    refused(429, b.answer, dict(act='name', name='BRU', bear=0, key=KEY % 9), 'z')
    now[0] += 601
    b.answer(dict(act='name', name='BRU', bear=0, key=KEY % 9), 'z')
    # Nothing in the store names an address or a key, and what isn't a board expires.
    kept = json.dumps(shelf.data)
    assert KEY % 0 not in kept and '2001' not in kept and '10.0.0.1' not in kept
    assert all(k in shelf.ends for k in shelf.data if 'count' in k or 'ticket' in k or re.search(r':w\d', k)), shelf.data.keys()
    # The number a result is stored as keeps every digit in Redis, at both ends.
    for id, g in GAMES.items():
        most = g['tie'][1] if g['tie'] else 0
        for v in (g['low'], g['high']):
            for t in (0, most):
                for at in (EPOCH, EPOCH + 80 * 365 * 86400):
                    n = leaderboard.pack(g, v, t, at)
                    assert 0 <= n < 2 ** 53 and int(float('%.17g' % n)) == n and leaderboard.unpack(g, n) == (v, at // 60), (id, v, t)
    # A board holds so many and no more, with their names.
    for n in range(KEEP + 3):
        k = 'brown:board:dance2.1'
        shelf([['ZADD', k, 'GT', leaderboard.pack(GAMES['dance2'], 400, 5, now[0]) + n, 'p%d' % n], ['HSET', k + ':who', 'p%d' % n, 'AAA0']])
    seen = me.play('dance2', 749)['all']
    assert seen['size'] <= KEEP + 4 and len(shelf.data['brown:board:dance2.1']) == len(shelf.data['brown:board:dance2.1:who']) == KEEP, seen['size']
    # JSON is taken strictly.
    for raw in (b'[]', b'{"a":1,"a":2}', b'{"a":NaN}', b'{"a":1.5}', b'{"a":1e3}', b'\xff', b'', b'[' * 400):
        refused(400, leaderboard.read, raw)
    refused(413, leaderboard.read, b' ' * (BODY + 1))
    longest = max(len(json.dumps(dict(me.form(i, g['high'], g['tie'][1] if g['tie'] else 0, ticket=ticket), room='x' * 43), separators=(',', ':'))) for i, g in GAMES.items())
    assert longest < BODY * .8, longest

def web():
    """api/scores.py as Vercel runs it, over the real client and the loopback server."""
    scores = load('api/scores.py')
    headers = {'Host': 'brown.test', 'Origin': 'https://brown.test', 'Content-Type': 'application/json', 'X-Real-Ip': '203.0.113.9'}
    # Without a store it says so.
    assert address({}) is None and address({'KV_URL': 'b', 'REDIS_URL': 'a'}) == 'a' and scores.connect({}) is None
    bare = type('bare', (scores.handler,), dict(boards=None, asked=True))
    status, head, body = send(bare, 'GET')
    assert status == 503 and body['error'] == 'no-store' and 'REDIS_URL' in body['help'] and head['cache-control'] == 'no-store', body
    assert send(bare, 'POST', dict(act='ticket'), headers)[0] == 503
    now = [EPOCH + 3e7]
    try:
        server = RedisServer(Shelf(clock=lambda: now[0]))
    except OSError:
        print('No loopback port here: the Redis client and the web function were not checked')
        return
    try:
        live = scores.connect(dict(REDIS_URL=server.url))
        assert live.prefix == 'brown:board:' and scores.connect(dict(KV_URL=server.url, VERCEL_ENV='preview')).prefix == 'brown:trial:'
        live.clock = lambda: now[0]
        rules(live, now)
        assert {'AUTH', 'MULTI', 'EXEC', 'ZADD', 'ZREVRANGE', 'EXPIRE'} <= set(server.seen)
        site = type('site', (scores.handler,), dict(boards=live, asked=True))
        assert send(site, 'GET')[::2] == (200, dict(boards='ready'))
        assert send(site, 'POST', dict(act='ticket'), headers)[0] == 200
        for change, status in (({'Origin': 'https://evil.test'}, 403), ({'Origin': ''}, 403), ({'Origin': 'null'}, 403), ({'Sec-Fetch-Site': 'cross-site'}, 403),
                               ({'Content-Type': 'text/plain'}, 415), ({'Content-Length': '99999'}, 413), ({'Content-Length': '-5'}, 413), ({'Content-Length': 'x'}, 413)):
            got = send(site, 'POST', dict(act='ticket'), dict(headers, **change))
            assert got[0] == status, (change, got)
        assert send(site, 'DELETE', None, headers)[0] == 405 and send(site, 'POST', [1], headers)[0] == 400
        head = send(site, 'POST', dict(act='ticket'), headers)[1]
        assert head['cache-control'] == 'no-store' and 'access-control-allow-origin' not in head, 'no other site reads it'
        # A dropped connection is reported, and the next request opens a new one.
        server.hang_up = True
        assert send(site, 'POST', dict(act='ticket'), headers)[::2] == (502, dict(error='store', help="The leaderboard store doesn't answer."))
        server.hang_up = False
        assert send(site, 'POST', dict(act='ticket'), headers)[0] == 200
        for url in (server.url.replace('pass', 'wrong'), 'redis://127.0.0.1:1', 'https://x.test'):
            try:
                Redis(url)([['PING']])
            except Unreachable as e:
                assert 'wrong' not in str(e), e
            else:
                raise AssertionError(url)
        try:
            live.store([['FLUSHALL']])
        except Unreachable:
            pass
        else:
            raise AssertionError('Took an error for an answer')
        assert Redis('redis://default:x@name.upstash.io:6379').tls and not Redis(server.url).tls
        tool(server, now, live)
    finally:
        server.shutdown()
        server.server_close()

def tool(server, now, live):
    """tools/scores.py lists a board and takes a row off it."""
    module = load('tools/scores.py')
    module.Boards = lambda store, secret, prefix: Boards(store, secret, prefix=prefix, clock=lambda: now[0])
    def run(*args):
        out = StringIO()
        with redirect_stdout(out):
            code = module.main(list(args), Redis(server.url))
        return code, out.getvalue()
    who = Player(live, now, 500, 'BAD')
    who.play('waterfire', 99, 5)
    who.play('snow2', 300, 5)
    player = Boards.player(KEY % 500)
    assert player in run('waterfire')[1] and 'BAD' in run('waterfire', '--week')[1] and 'WaterFire' in run()[1]
    assert run('remove', player, 'waterfire')[1].strip() == 'Rows removed: 2' and player not in run('waterfire')[1] and player in run('snow2')[1]
    assert run('remove', player)[1].strip() == 'Rows removed: 2' and player not in run('snow2')[1]
    assert run('remove', 'everyone')[0] == module.__doc__ and run('clear', 'nothing')[0] == module.__doc__
    assert run('clear', 'dance2')[0] is None and not live.listing('dance2')

def send(handler, method, data=None, headers=None):
    body = b'' if data is None else json.dumps(data).encode()
    headers = dict({'Content-Length': str(len(body))} if body else {}, **{'Host': 'brown.test'}, **(headers or {})) if not headers or 'Host' not in headers else dict({'Content-Length': str(len(body))}, **headers)
    raw = '%s /api/scores HTTP/1.1\r\n' % method + ''.join('%s: %s\r\n' % h for h in headers.items()) + 'Connection: close\r\n\r\n'
    out = BytesIO()
    pipe = SimpleNamespace(makefile=lambda *_: BytesIO(raw.encode() + body), sendall=out.write, settimeout=lambda _: None, setsockopt=lambda *_: None)
    handler(pipe, ('127.0.0.1', 5), None)
    head, _, body = out.getvalue().partition(b'\r\n\r\n')
    lines = head.decode().split('\r\n')
    return int(lines[0].split()[1]), {k.lower(): v for k, v in (l.split(': ', 1) for l in lines[1:])}, json.loads(body) if body else None

def local():
    """A group's own boards, on the host: with the room's key, with the relay, and in a file if the host wants."""
    import http.client
    import serve
    from server import LocalRequest
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / 'scores.json'
        now = [EPOCH + 3e7]
        rules(Boards(Shelf(path, lambda: now[0]), 'a', room=True, clock=lambda: now[0]), now)
        again = Boards(Shelf(path, lambda: now[0]), 'b', room=True, clock=lambda: now[0])
        assert len(again.listing('dance2')) == 35 and 'count' not in path.read_text() and [p.name for p in Path(folder).iterdir()] == ['scores.json']
    host = SimpleNamespace(server_port=8176, host='127.0.0.1', campus=None, page=b'', zipped=b'')
    serve.open_campus(host)
    room = host.campus.key
    def ask(data, **extra):
        conn = http.client.HTTPConnection('127.0.0.1', 8176)
        conn.sock = LocalRequest(host)
        conn.request('POST', '/scores', json.dumps(data), dict({'Host': '127.0.0.1:8176', 'Origin': 'http://127.0.0.1:8176', 'Content-Type': 'application/json'}, **extra))
        res = conn.getresponse()
        return res.status, json.loads(res.read()) if 'json' in res.getheader('Content-Type', '') else None
    ticket = ask(dict(act='ticket', room=room))[1]['ticket']
    assert ask(dict(act='ticket'))[0] == 403 and ask(dict(act='ticket', room='x'))[0] == 403 and ask(dict(act='ticket', room=5))[0] == 403
    assert ask(dict(act='ticket', room=room), Origin='http://evil.test')[0] in (400, 403) and ask(dict(act='ticket', room=room, x='y' * 900))[0] == 413
    # Only the relay's own time counts, and only here.
    post = dict(act='post', room=room, game='relay', rules=1, tie=0, value=734, name='BRU', bear=0, key=KEY % 1, ticket=ticket)
    assert ask(post) == (422, dict(error='value'))
    host.campus.relay.done = 73.4
    status, view = ask(post)
    assert status == 200 and view['all']['rows'][0][:4] == [1, 'BRU', 0, 734], view
    assert ask(dict(post, ticket=view['ticket'], value=580))[0] == 422

def check():
    shelf_replies()
    now = [EPOCH + 3e7]
    rules(Boards(Shelf(clock=lambda: now[0]), 'secret', clock=lambda: now[0]), now)
    refusals()
    web()
    local()
    print('Leaderboard rules, store, web function and tool passed')

# The least time a course can take, from its own rings and the game's own top speeds: the shortest line through every
# disc, pulled tight like a string. On wheels it follows the game's law of motion up and down the hill, with legs that
# rest whenever that is best.
LIMITS = r"""()=>{
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),out={},speed=[13.2,32,41,39,sim.webTopSpeed],reach=sim.runReach;
 const tight=(p0,list)=>{const p=list.map(d=>[d[0],d[1]]);
  for(let k=0;k<400;k++)for(let i=0;i<p.length;i++){const a=i?p[i-1]:p0,b=p[i+1],d=list[i];let t=a;
   if(b){const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=clamp(((d[0]-a[0])*(b[0]-a[0])+(d[1]-a[1])*(b[1]-a[1]))/L/L,0,1);t=[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]}
   const dx=t[0]-d[0],dz=t[1]-d[1],m=Math.hypot(dx,dz),q=m>d[2]?d[2]/m:1;p[i]=[d[0]+dx*q,d[1]+dz*q]}
  return p};
 const length=(p0,p)=>{let l=0,a=p0;for(const q of p){l+=Math.hypot(q[0]-a[0],q[1]-a[1]);a=q}return l};
 const ride=(m,p0,way,legged,rest,slow)=>{let v=0,rush=0,legs=1,winded=false,t=0,pt=p0,i=0,resting=false;const h=1/60;
  while(i<way.length&&t<300){const q=way[i],d=Math.hypot(q[0]-pt[0],q[1]-pt[1]),dx=d?(q[0]-pt[0])/d:0,dz=d?(q[1]-pt[1])/d:0,grade=(sim.elevation(pt[0]+dx,pt[1]+dz)-sim.elevation(pt[0]-dx,pt[1]-dz))/2;
   if(legged&&(resting?legs>=rest[1]:legs<=rest[0]))resting=!resting;const high=!resting&&!winded;
   if(legged){legs=clamp(legs+h*(high&&v>2?-.17:.13),0,1);if(!legs)winded=true;if(legs>.4)winded=false}
   rush=clamp(rush+h*(high&&v>(m===1?17:23)?.22:-.6),0,1);
   const throttle=(m===1?high?22:12:high?30:17)*(1+.26*rush)*(1-clamp(grade,-.25,.25)*1.5);
   v+=(throttle-v)*(1-Math.exp(-h*(throttle<v?1.1:3.35)));if(v>.6)v-=9.8*clamp(grade,-.35,.35)*h*.3;v=clamp(v,-12,m===1?32:41);
   let s=v*h;t+=h;
   while(i<way.length){const q=way[i],d=Math.hypot(q[0]-pt[0],q[1]-pt[1]);if(s<d){pt=[pt[0]+(q[0]-pt[0])*s/d,pt[1]+(q[1]-pt[1])*s/d];break}s-=d;pt=q;if(slow[i]&&v>2.4)v=2.4;i++}}
  return t};
 for(const r of sim.runs){
  const g=sim.runGates(r),p=sim.locations.find(l=>l.id===r.from),p0=[p.x,p.z],way=tight(p0,g.map(o=>[o.x,o.z,(o.land?26:reach[r.mode])+(r.sway||0)]));
  let t=length(p0,way)/speed[r.mode];
  if(r.mode===1||r.mode===2){t=300;for(const a of r.legs?[.01,.05,.1,.2,.4]:[0])for(const b of r.legs?[.2,.3,.45,.6,1]:[1])if(b>a)t=Math.min(t,ride(r.mode,p0,way,r.legs,[a,b],g.map(o=>r.stop&&o.stop)))}
  // At most: the clock, which every ring adds to at bronze pace, and a collision every two seconds of it.
  const most=12+r.cuts[2];
  out[sim.runKey(r)]=[t-5*(r.air?2:1.5),t,most*(r.air||r.mode===4?1:1+(r.id==='spicy'?4:2)/2)];
 }
 for(const i of [0,5]){const m=sim.marches[i],t=length(m.from,tight(m.from,m.rings.map(r=>[r[0],r[1],.42+(r[2]||0)])))/10;out[sim.records[i][0]]=[t-m.rings.length/2,t,i?60:55]}
 // The dance goes elsewhere every time.
 let least=1e9;for(let k=0;k<20;k++){sim.beginEvent(4);let l=0,p={x:sim.player.x,z:sim.player.z,sway:0};
  for(const q of sim.state.activity.points){l+=Math.max(0,Math.hypot(q.x0-p.x,q.z0-p.z)-1.6-(q.sway||0)-(p.sway||0));p={x:q.x0,z:q.z0,sway:q.sway}}least=Math.min(least,l);sim.endActivity()}
 out.dance2=[least/21.3-6,least/21.3,75];
 return out}"""

def bounds(js):
    """The table's limits against the running game, and its games against the game's own records."""
    assert js('sim.boardTable') == json.loads(json.dumps(leaderboard.table())), 'one table for both'
    recs = js("Object.fromEntries([...sim.records,...Object.values(sim.feats),...sim.runs.map(sim.runRec),sim.relayRec].map(r=>[r[0],[r[1],r[3],r[4]]]))")
    absent = [id for id in GAMES if id not in recs]
    assert not absent, absent
    for id, g in GAMES.items():
        high, cuts, top = recs[id]
        assert high == (g['kind'] != 'time'), id
        # Whatever earns a medal fits the board (the organ's, catch's and cards' lowest tries don't matter).
        for v in [*cuts, top]:
            assert g['low'] <= v * g['scale'] <= g['high'], (id, v)
        assert g['icon'] and js("id=>!!sim.playFor(id)", id), id
    for id, (least, wait, most) in js(LIMITS).items():
        g = GAMES[id]
        low = g['low'] / g['scale']
        # Never above what is possible, or an honest record would be refused; and not far below it.
        assert low <= least + .05 and least - low <= max(1.3, least * .12), (id, 'least', low, least)
        assert g['wait'] <= wait + .05 and wait - g['wait'] <= max(1.3, wait * .12), (id, 'wait', g['wait'], wait)
        assert most <= g['high'] / g['scale'] + .05 and g['high'] / g['scale'] <= most * 1.05 + 1, (id, 'most', g['high'], most)
    print('Leaderboard limits match the games')

class Site:
    """The page's own requests, answered by the web function in this process. `down` answers in place of it."""
    def __init__(self, page, shelf=None, boards=True):
        self.now, self.asked, self.sent, self.down = [EPOCH + 3e7], [], [], None
        self.boards = Boards(shelf or Shelf(clock=lambda: self.now[0]), 'secret', clock=lambda: self.now[0]) if boards else None
        self.handler = type('site', (load('api/scores.py').handler,), dict(boards=self.boards, asked=True))
        page.route('**/api/scores', self.route)

    def route(self, r):
        data = json.loads(r.request.post_data)
        self.asked.append(data['act'])
        self.sent.append(data)
        if self.down:
            return r.abort() if self.down == 'away' else r.fulfill(status=200, content_type='application/json', body=self.down)
        status, headers, body = send(self.handler, 'POST', data, {'Host': 'campus.test', 'Origin': 'http://campus.test', 'Content-Type': 'application/json', 'X-Real-Ip': '10.0.0.7'})
        r.fulfill(status=status, headers=headers, body=json.dumps(body))

FINISH = "([i,t])=>{sim.beginRun(i);sim.state.run.t=t;sim.finishRun();sim.state.panelOpened=0}"

def alone(page, errors):
    """The game from a file: boards of this device only, and never a request."""
    js = page.evaluate
    asked = []
    page.on('request', lambda r: asked.append(r.url))
    bounds(js)
    js('sim.closePanel()')
    page.keyboard.press('j')
    page.click('#toBoards')
    assert page.locator('[data-board]').count() == js('Object.keys(sim.boardTable).filter(sim.boardOpen).length') >= 19 and 'this device' in page.inner_text('.eyebrow').lower()
    page.click('[data-board=run2-lecture]')
    assert page.locator('[data-tab]').count() == 0 and page.locator('#postAs').count() == 0 and 'No results yet' in page.inner_text('#boardRows')
    page.click('#playBoard')
    assert js('sim.state.panel') == 'runBrief'
    for t in (60.004, 55.52, 58.3, 55.48, 70, 65, 80):
        js(FINISH, [0, t])
    # The fifth best and up are kept, with the hundredths deciding between two of 55.5 s.
    tops = js("sim.prefs.tops['run2-lecture.1']")
    assert [r[0] for r in tops] == [555, 555, 583, 600, 650] and tops[0][1] < tops[1][1], tops
    assert page.inner_text('#boardSays') == 'See the best results'
    js(FINISH, [0, 57])
    assert page.inner_text('#boardSays') == 'Your 3rd best on this device'
    page.click('#boardLine')
    assert page.locator('.scores tbody tr').count() == 5 and page.inner_text('.scores tbody tr:first-child td:nth-child(3)') == '55.5 s'
    # Escape goes back to the result, which waited with its buttons alive.
    page.keyboard.press('Escape')
    assert js("[sim.state.panel,document.activeElement.id]") == ['runWon', 'boardLine']
    page.click('#finish')
    assert not js('sim.state.panel')
    # An event under way is left properly through the board, not abandoned beneath it.
    js("()=>{sim.beginEvent(3);const a=sim.state.activity;a.result=80;a.best=40;sim.won('Done');sim.state.panelOpened=0}")
    assert js("sim.prefs.tops['concert2.1'][0].slice(0,2)") == [80, 40]
    page.click('#boardLine')
    page.click('#backResult')
    page.click('#finish')
    assert js('!sim.state.activity&&!sim.state.panel')
    # An older best has no date and stays in its place.
    js("()=>{sim.prefs.best['organ2']=91;sim.boardPanel('organ2')}")
    assert 'Earlier' in page.inner_text('.scores') and '91%' in page.inner_text('.scores')
    # Saves: odd ones are cleaned, two tabs unite, and a reset clears results but not the choice about posting.
    clean = js("o=>{const p=sim.sanitize(o);return [p.posting,p.initials,p.boardKey,p.tops]}", dict(posting='on', initials='ab', boardKey='x', tops={'run2-lecture.1': [[1, 0, 5], [500, 3, 5], 'x', [500, 99, 5]], 'run2-lecture.9': [[500, 1, 1]], 'x': 5}))
    assert clean == ['', '', '', {'run2-lecture.1': [[500, 3, 5]]}], clean
    assert js("sim.sanitize({}).tops") == {} and js("sim.sanitize({}).posting") == ''
    assert js("sim.mergeTops('snow2.1',[[90,30,1],[80,1,1]],[[90,30,1],[90,20,2],[100,50,3]])") == [[100, 50, 3], [90, 20, 2], [90, 30, 1], [80, 1, 1]]
    js("()=>{Object.assign(sim.prefs,{posting:'on',initials:'BRU',boardKey:'%s'});sim.save();sim.resetProgress()}" % (KEY % 5))
    assert js("[sim.prefs.posting,sim.prefs.initials,Object.keys(sim.prefs.tops).length]") == ['on', 'BRU', 0]
    assert not asked and not errors, (asked, errors)
    print('Boards on this device passed, without a request')

def online(b):
    """The game on its site: agree once, post, see the rank, change the letters, and take everything back."""
    page, errors = test_page(b, csp=True, site=SITE)
    js = page.evaluate
    site = Site(page)
    # Others are there already.
    for n, v in enumerate([470, 480, 490, *range(560, 590)], 50):
        Player(site.boards, site.now, n, 'QRS', n % 8, 'c%d' % n).play('run2-lecture', v)
    before = site.now[0]
    js(FINISH, [0, 54.32])
    page.wait_for_function("()=>document.getElementById('boardSays').textContent.startsWith('Post this')")
    assert site.asked == ['ticket'] and set(site.sent[0]) == {'act'}, 'nothing about the player before agreeing'
    page.click('#boardLine')
    page.keyboard.press('Escape')
    assert js('sim.state.panel') == 'runWon' and js('sim.prefs.posting') == ''
    page.click('#boardLine')
    page.click('#notNow')
    page.click('#boardLine')
    page.select_option('#initial0', 'F')
    page.select_option('#initial1', 'U')
    page.select_option('#initial2', 'K')
    assert page.inner_text('#postScores') == 'Post my scores as FUK'
    page.click('#postScores')
    page.wait_for_function("()=>document.getElementById('initialsSay').textContent.includes('other letters')")
    assert js('sim.prefs.posting') == ''
    page.select_option('#initial2', 'N')
    site.now[0] += 100
    page.click('#postScores')
    page.wait_for_function("()=>document.getElementById('boardSays')?.textContent==='You are 4th this week'")
    assert js('sim.state.panel') == 'runWon' and js('sim.prefs.posting') == 'on'
    key = js('sim.prefs.boardKey')
    assert re.fullmatch('[0-9a-f]{32}', key)
    page.click('#boardLine')
    page.wait_for_selector('.scores .me')
    assert page.inner_text('.scores .me td:nth-child(2)').split() == ['FUN', 'You'] and page.inner_text('#boardYou') == 'You are 4th of 34'
    assert site.asked.count('board') == 0, 'the reply to a post is the board'
    page.click('[data-tab=all]')
    assert page.locator('.scores tbody tr').count() == TOP and 'who came first' in page.inner_text('#boardNote')
    page.click('[data-tab=mine]')
    assert page.inner_text('.scores tbody td:nth-child(3)') == '54.3 s'
    page.click('#backResult')
    # A worse result is not sent, but the rank is told. A better one is, and the server's word to wait is kept.
    n = len(site.asked)
    js(FINISH, [0, 60])
    page.wait_for_function("()=>document.getElementById('boardSays').textContent==='You are 4th this week'")
    assert 'post' not in site.asked[n:], site.asked[n:]
    site.now[0] = float(int(site.now[0]))
    js("()=>{sim.scoreboard.ticket=null;const later=setTimeout;window.setTimeout=(f,ms)=>later(f,ms>20000?ms/50:ms)}") # Long waits pass quickly here.
    js(FINISH, [0, 46.8])
    page.wait_for_function("()=>document.getElementById('boardSays').textContent.startsWith('Posting as FUN')")
    page.wait_for_function("()=>sim.scoreboard.busy")
    page.wait_for_timeout(300)
    assert site.asked[n:].count('post') == 1 and site.boards.listing('run2-lecture')[0][3] == 470, site.asked[n:]
    # An even better one that comes meanwhile takes its place.
    js(FINISH, [0, 46.5])
    site.now[0] += 60
    page.wait_for_function("()=>document.getElementById('boardSays').textContent==='You are 1st this week'", timeout=9000)
    assert site.boards.listing('run2-lecture')[0][2:4] == ('FUN', 465)
    # Trouble never reaches the game: no answer, a wrong answer, and one full of nonsense.
    js('sim.closePanel()')
    site.now[0] += 1000
    for down, words in (('away', 'out of reach'), ('[]', 'out of reach'), ('{"ticket":"x","all":{"rows":[["<img>"]],"rank":"x"},"week":{"rows":7}}', 'outside')):
        site.down = down
        js("sim.scoreboard.sent={}")
        js(FINISH, [0, 46.7])
        page.wait_for_function("w=>document.getElementById('boardSays').textContent.includes(w)", arg=words)
        assert page.locator('#overlay img').count() == 0
        js('sim.closePanel()')
    site.down = None
    # Settings: other letters reach the rows, off means off, and removing leaves nothing behind.
    js("()=>{sim.scoreboard.ticket=null;sim.scoreboard.queue.clear();sim.settingsPanel()}")
    page.click('#changeInitials')
    page.select_option('#initial0', 'B')
    page.click('#postScores')
    page.wait_for_selector('#changeInitials')
    assert 'BUN' in page.inner_text('#changeInitials')
    assert site.boards.listing('run2-lecture')[0][2] == 'BUN'
    page.click('#postToggle')
    n = len(site.asked)
    js('sim.closePanel()')
    js(FINISH, [0, 45])
    page.wait_for_timeout(150)
    assert len(site.asked) == n and js('sim.prefs.posting') == 'off'
    js('sim.closePanel();sim.settingsPanel()')
    page.click('#removeScores')
    assert 'again' in page.inner_text('#removeScores')
    page.click('#removeScores')
    page.wait_for_function("()=>!sim.prefs.boardKey")
    assert all(r[2] == 'QRS' for r in site.boards.listing('run2-lecture')) and js('sim.prefs.posting') == 'off'
    assert key not in json.dumps(site.boards.store.data)
    assert all(set(r) <= {'act', 'game', 'rules', 'value', 'tie', 'name', 'bear', 'key', 'ticket'} for r in site.sent)
    assert not errors, errors
    print('Posting, ranks, trouble, settings and removal passed')

def unset(b):
    """The site before anybody has connected a store: one request, then boards of this device."""
    page, errors = test_page(b, csp=True, site=SITE)
    js = page.evaluate
    site = Site(page, boards=False)
    js(FINISH, [0, 54.3])
    page.wait_for_function('()=>sim.scoreboard.off')
    js('sim.closePanel()')
    js(FINISH, [0, 53.3])
    assert page.inner_text('#boardSays') == 'Your best on this device'
    js('sim.closePanel();sim.settingsPanel()')
    assert page.locator('#postToggle').count() == 0
    js("sim.boardPanel('run2-lecture')")
    assert page.locator('[data-tab]').count() == 0 and page.locator('.scores tr').count() == 3
    assert site.asked == ['ticket'] and not errors, (site.asked, errors)
    print('A site without a store passed')

def reach(b):
    """On a phone, with a gamepad and with the keyboard."""
    from controls import gamepad
    page, errors = test_page(b, 390, 844, site=SITE)
    js = page.evaluate
    site = Site(page)
    for n in range(60):
        Player(site.boards, site.now, n, 'QRS', n % 8, 'c%d' % n).play('snow2', 40 + n)
    js("()=>{Object.assign(sim.prefs,{posting:'on',initials:'QRS',boardKey:'%s'});sim.save();sim.boardPanel('snow2')}" % (KEY % 20))
    page.wait_for_selector('.scores .me')
    assert page.inner_text('#boardYou') == 'You are 40th of 60' and page.locator('.scores .gap').count() == 1
    fits = "()=>[...document.querySelectorAll('.dialog,.content,.scores,.initials,.boardList')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth)"
    assert js(fits)
    small = "()=>[...document.querySelectorAll('#overlay button,#overlay select')].filter(e=>e.offsetWidth&&e.offsetHeight<32).map(e=>e.id||e.textContent)"
    assert not js(small), js(small)
    press = gamepad(js)
    top = lambda: js("document.querySelector('.content').scrollTop")
    press(5)
    down = top()
    press(4)
    assert down > 100 and top() == 0
    page.keyboard.press('PageDown')
    assert top() > 100
    js("window.pad=null;sim.settingsPanel()")
    page.click('#changeInitials')
    gamepad(js)
    page.focus('#initial0')
    press(4)
    assert page.inner_text('#postScores') == 'Use PRS', page.inner_text('#postScores')
    assert js(fits) and not js(small)
    js('sim.boardsPanel()')
    assert js(fits) and not js(small)
    for w, h in ((320, 568), (740, 360)):
        page.set_viewport_size(dict(width=w, height=h))
        js("sim.boardPanel('snow2')")
        page.wait_for_selector('.scores .me')
        assert js(fits), (w, h)
    assert not errors, errors
    print('Leaderboards on a phone, with a gamepad and with keys passed')

def played(page, errors):
    """Every game that has a board, played nearly perfectly: its result gets there, inside the limits and not too soon."""
    import challenge
    import runs
    js = page.evaluate
    seen = lambda id: js("id=>sim.prefs.tops[id+'.'+sim.boardTable[id].rules]?.[0]", id)
    def fair(id, seconds):
        g, r = GAMES[id], seen(id)
        assert r, id + ' brought no result to its board'
        least = g['wait'] + g['each'] * r[0]
        assert seconds >= least, (id, r, 'took', seconds, 'and the server wants', least)
        print('%-16s %6d  tie %4d  %6.1f s, at least %5.1f' % (id, r[0], r[1], seconds, least))
    for i, id in [(0, 'convocation2'), (1, 'organ2'), (2, 'snow2'), (3, 'concert2'), (4, 'dance2'), (5, 'commencement2'), (-3, 'waterfire')]:
        for seed in range(1, 4):
            r = js('a=>(' + challenge.EVENT + ')(...a)', [i, 'perfect', seed])
            if seen(id):
                break
        fair(id, r['t'])
    for id in ('jos', 'carrie', 'amphi', 'magic'):
        # These are timed by the clock on the wall, and the test plays them faster than that.
        r = js('a=>(' + challenge.STUDY + ')(...a)', [id, 'perfect', 1])
        name = id if id == 'magic' else js('id=>sim.studyId(id)', id)
        g = GAMES[name]
        value = r['v']
        least = g['wait'] + g['each'] * value
        assert g['low'] <= value <= g['high'] and r['t'] >= least and seen(name), (name, r, least)
        print('%-16s %6d            %6.1f s, at least %5.1f' % (name, value, r['t'], least))
    for seed in range(1, 6):
        r = js('a=>(' + challenge.CATCH + ')(...a)', ['perfect', seed])
        if seen('catch'):
            break
    fair('catch', r['t'])
    for i in range(7):
        r = js('i=>(' + runs.BOT + ')(i,{seed:3})', i)
        fair(js('i=>sim.runKey(sim.runs[i])', i), r['time'] + 5 * 2)
    for id in ('study-rock', 'study-ladd', 'study-jos', 'drop-0'):
        assert id not in js('sim.boardTable')
    assert not errors, errors
    print('Every game reaches its leaderboard')

if __name__ == '__main__':
    check()
    def each(test, *how, **more):
        b = browser(p)
        try:
            test(*(test_page(b, **more) if how else (b,)))
        finally:
            b.close()
    with sync_playwright() as p:
        each(alone, 1, csp=True)
        for test in (online, unset, reach):
            each(test)
        each(played, 1)
