"""Check serve.py through HTTP, using in-memory streams if loopback is unavailable."""
from contextlib import redirect_stderr
import gzip
import http.client
from io import BytesIO, StringIO
import json
import math
import socket
import sys
from pathlib import Path
from threading import Thread
from time import monotonic, sleep
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from serve import Campus, CampusServer, Crowded, FIELDS, Handler, MAX_PER_CLIENT, ROOM_LIMIT, SECURITY_HEADERS, open_campus

class LocalRequest:
    """Both ends of one HTTP exchange, with the real HTTP client and request handler."""
    def __init__(self, server, client='127.0.0.1'):
        self.server = server
        self.client = client
        self.request = BytesIO()
        self.reply = BytesIO()
        self.sendall = self.request.write

    def makefile(self, mode, *args):
        self.request.seek(0)
        reader = SimpleNamespace(makefile=lambda *_: self.request, sendall=self.reply.write,
                                 settimeout=lambda _: None, setsockopt=lambda *_: None)
        Handler(reader, (self.client, 12345), self.server)
        self.reply.seek(0)
        return self.reply

    def close(self):
        pass

def limits():
    """Position bounds, bears per device and which addresses may connect, without HTTP."""
    def state(c, i=0, **extra):
        return dict(dict(id='%024x' % i, room=c.key, x=1, y=0, z=2, a=0, speed=0, mode=0), **extra)
    def rejected(c, data, client=None):
        try:
            c.update(data, now=1, client=client)
        except ValueError:
            return True
        return False
    c = Campus()
    game = dict(x=(-730, 900), y=(0, 76), z=(-1440, 610), a=(-math.pi, math.pi), speed=(0, 45))
    for k, ends in list(game.items()) + list(FIELDS.items()):
        for val in ends:
            assert not rejected(c, state(c, **{k: val})), (k, val)
    for k, val in [('x', 900.02), ('x', -730.02), ('z', -1440.02), ('z', 610.02), ('y', -.001), ('y', 76.02),
                   ('speed', -.001), ('speed', 45.02), ('a', math.pi + .02), ('a', -math.pi - .02)]:
        assert rejected(c, state(c, **{k: val})), (k, val)
    for val in [float('nan'), float('inf'), float('-inf'), True, False, None, '1', [1], 10 ** 400]:
        assert rejected(c, state(c, x=val)) and rejected(c, state(c, speed=val)), val
    for room in [None, 7, c.key.upper(), c.key[:-1], 'é' * 16]:
        assert rejected(c, state(c, room=room)), room
    print('Position bounds and room key passed')
    c = Campus()
    for i in range(3):
        assert not rejected(c, state(c, i), '192.168.1.5')
    assert rejected(c, state(c, 3), '192.168.1.5') and rejected(c, state(c, 3), '::ffff:192.168.1.5')
    try:
        c.update(state(c, 3), now=1, client='192.168.1.5')
        raise AssertionError('a fourth bear joined')
    except Crowded:
        pass  # Its own error, so the game can explain it.
    assert not rejected(c, state(c, 0, x=2), '192.168.1.5')  # Its bears still move.
    assert not rejected(c, state(c, 3), '192.168.1.6')
    c.update(state(c, 0, leave=True), now=1, client='192.168.1.5')
    assert not rejected(c, state(c, 4), '192.168.1.5')
    for client in ['127.0.0.1', '::1', '::ffff:127.0.0.1', None]:
        c = Campus()
        for i in range(ROOM_LIMIT):
            assert not rejected(c, state(c, i), client), (client, i)
        assert rejected(c, state(c, ROOM_LIMIT), client)
    verify = lambda ip: CampusServer.verify_request(None, None, (ip, 0))
    for ip in ['192.168.1.5', '10.0.0.2', '172.16.0.1', '127.0.0.1', '169.254.1.1', '100.100.1.1',
               '::ffff:192.168.1.5', '::1', 'fd7a:115c:a1e0::1', 'fe80::1']:
        assert verify(ip), ip
    for ip in ['8.8.8.8', '::ffff:8.8.8.8', '100.128.0.1', '172.32.0.1', '192.0.2.1', '2001::1', '2606:4700::1']:
        assert not verify(ip), ip
    print('Bears per device and nearby addresses passed')

def run():
    limits()
    try:
        server = CampusServer(('127.0.0.1', 0))
    except PermissionError:
        print('Loopback unavailable. Testing the HTTP handler in memory.')
        server = SimpleNamespace(server_port=8176, host='127.0.0.1')
    listening = isinstance(server, CampusServer)
    open_campus(server)
    if listening:
        Thread(target=server.serve_forever, daemon=True).start()
    port = server.server_port
    host = '127.0.0.1:%d' % port
    def connect(fake=None, client='127.0.0.1'):
        conn = http.client.HTTPConnection('127.0.0.1', port, timeout=5)
        if fake or not listening:
            conn.sock = LocalRequest(fake or server, client)
        return conn
    def send(method, path, body=None, fake=None, client='127.0.0.1', **headers):
        conn = connect(fake, client)
        headers.setdefault('Host', host)
        conn.request(method, path, body, {k.replace('_', '-'): v for k, v in headers.items()})
        res = conn.getresponse()
        data = res.read()
        conn.close()
        return res.status, data, res.headers
    def raw(method, path, headers, body=None):
        """A request with repeated headers, which http.client's dict of headers can't hold."""
        conn = connect()
        conn.putrequest(method, path, skip_host=True, skip_accept_encoding=True)
        for k, v in headers:
            conn.putheader(k, v)
        conn.endheaders(body)
        res = conn.getresponse()
        res.read()
        conn.close()
        return res.status, res.headers
    def fake(**settings):
        """The in-memory handler with another server's settings."""
        return SimpleNamespace(**dict(dict(server_port=port, host='127.0.0.1', campus=server.campus,
                                           page=server.page, zipped=server.zipped), **settings))
    def join(**extra):
        return json.dumps(dict(dict(id='%024x' % 7, room=server.campus.key, x=1, y=0, z=2, a=0, speed=0, mode=0), **extra)).encode()
    try:
        status, page, _ = send('GET', '/')
        assert status == 200 and server.campus.key.encode() in page, status
        assert send('GET', '/index.html', Host='localhost:%d' % port)[0] == 200
        assert send('GET', '/', Host='evil.example:%d' % port)[0] == 404
        assert send('GET', '/', Host='127.0.0.1:1')[0] == 404
        assert send('GET', '/serve.py')[0] == 404
        assert send('GET', '/', Host='100.100.1.1:%d' % port)[0] == 200
        assert send('GET', '/', Host='8.8.8.8:%d' % port)[0] == 404
        assert send('GET', '/', Host='evil.example@127.0.0.1:%d' % port)[0] == 404
        assert raw('GET', '/', [('Host', host), ('Host', 'evil.example:%d' % port)])[0] == 404
        # Browsers leave out :80, and --host may name this computer.
        assert send('GET', '/', fake=fake(server_port=80), Host='192.168.1.5')[0] == 200
        assert send('GET', '/', fake=fake(server_port=80), Host='192.168.1.5:80')[0] == 200
        assert send('GET', '/', fake=fake(server_port=80), Host='192.168.1.5:8080')[0] == 404
        assert send('GET', '/', fake=fake(host='Campus.local'), Host='campus.local:%d' % port)[0] == 200
        assert send('GET', '/', fake=fake(host='campus.local'), Host='other.local:%d' % port)[0] == 404
        print('GET routes and Host checks passed')
        for method, path in [('GET', '/nope'), ('OPTIONS', '/campus'), ('HEAD', '/'), ('GET', '/')]:
            status, _, headers = send(method, path)
            for name, value in SECURITY_HEADERS:
                assert headers.get_all(name) == [value], (method, path, name, headers.get_all(name))
            assert headers['Server'] == 'Campus' and 'Content-Length' in headers, (method, path)
            assert (status == 200) == (headers['Connection'] is None), (method, path, status)
        assert headers['Cross-Origin-Resource-Policy'] == 'same-origin' and headers['Cache-Control'] == 'no-store'
        status, packed, headers = send('GET', '/', Accept_Encoding='gzip, deflate, br')
        assert status == 200 and headers['Content-Encoding'] == 'gzip' and headers['Vary'] == 'Accept-Encoding'
        assert gzip.decompress(packed) == page and int(headers['Content-Length']) == len(packed) < len(page) / 2
        status, plain, headers = send('GET', '/', Accept_Encoding='br, gzip;q=0')
        assert plain == page and 'Content-Encoding' not in headers and headers['Vary'] == 'Accept-Encoding'
        print('Security headers and gzip passed')
        ok = dict(Origin='http://' + host, Content_Type='application/json')
        assert send('POST', '/campus', join(), Content_Type='application/json')[0] == 403
        assert send('POST', '/campus', join(), Origin='http://evil.example', Content_Type='application/json')[0] == 403
        assert send('POST', '/elsewhere', join(), **ok)[0] == 404
        assert send('POST', '/campus', b'{"pad":"' + b'x' * 2000 + b'"}', **ok)[0] == 400
        assert send('POST', '/campus', join(), Origin='http://' + host, Content_Type='text/plain')[0] == 400
        assert send('POST', '/campus', join(room='nope'), **ok)[0] == 400
        status, _, headers = send('POST', '/campus', b'{bad json', **ok)
        assert status == 400 and headers['Connection'] == 'close'
        assert send('POST', '/campus', join(), Transfer_Encoding='chunked', Content_Length=str(len(join())), **ok)[0] == 400
        twice = [('Host', host), ('Origin', 'http://' + host), ('Content-Type', 'application/json')]
        assert raw('POST', '/campus', twice + [('Content-Length', str(len(join())))] * 2, join())[0] == 400
        status, data, headers = send('POST', '/campus', join(), **ok)
        result = json.loads(data)
        assert status == 200 and result == {'slot': 0, 'peers': []}, (status, result)
        assert server.campus.peers['%024x' % 7][2] == '127.0.0.1' and headers['Connection'] is None
        other = Campus()  # Origin and Host agree without :80 too.
        body = json.dumps(dict(id='%024x' % 1, room=other.key, x=1, y=0, z=2, a=0, speed=0, mode=0))
        assert send('POST', '/campus', body, fake=fake(server_port=80, campus=other), Host='192.168.1.5',
                    Origin='http://192.168.1.5', Content_Type='application/json')[0] == 200
        # A fourth bear from one device gets its own status and message; the host's loopback tabs are exempt.
        crowd = Campus()
        for i in range(4):
            body = json.dumps(dict(id='%024x' % i, room=crowd.key, x=1, y=0, z=2, a=0, speed=0, mode=0))
            status, data, headers = send('POST', '/campus', body, fake=fake(campus=crowd), client='192.168.1.5', **ok)
            assert status == (409 if i == 3 else 200), (i, status, data)
        assert json.loads(data) == {'error': 'Each device can bring three bears.'} and headers['Connection'] == 'close'
        print('POST origin, size, validation and join passed')
        if not listening:
            return
        conn = http.client.HTTPConnection('127.0.0.1', port, timeout=5)
        used = []
        for _ in range(2):
            conn.request('POST', '/campus', join(), {k.replace('_', '-'): v for k, v in dict(ok, Host=host).items()})
            res = conn.getresponse()
            assert res.status == 200 and json.loads(res.read())['slot'] == 0
            used.append(conn.sock)
        assert used[0] is used[1] is not None
        conn.close()
        # The unread body of a refused request must not be taken for a second request.
        s = socket.create_connection(('127.0.0.1', port), timeout=5)
        pad, h = b'{"pad":"' + b'x' * 2000 + b'"}', host.encode()
        s.sendall(b'POST /campus HTTP/1.1\r\nHost: %s\r\nOrigin: http://%s\r\nContent-Type: application/json\r\n'
                  b'Content-Length: %d\r\n\r\n%s' % (h, h, len(pad), pad) + b'GET / HTTP/1.1\r\nHost: %s\r\n\r\n' % h)
        data = b''
        for chunk in iter(lambda: s.recv(65536), b''):
            data += chunk
        s.close()
        assert data.startswith(b'HTTP/1.1 400 ') and data.count(b'HTTP/1.1 ') == 1, data[:300]
        print('Keep-alive and refused bodies passed')
        def settled(srv):
            end = monotonic() + 3
            while (srv.active or srv.clients) and monotonic() < end:
                sleep(.02)
            return srv.active == 0 and not srv.clients
        assert settled(server), (server.active, server.clients)
        socks = [socket.create_connection(('127.0.0.1', port), timeout=2) for _ in range(MAX_PER_CLIENT + 2)]
        try:
            start = monotonic()
            assert [s.recv(1) for s in socks[MAX_PER_CLIENT:]] == [b'', b''] and monotonic() - start < 1
            assert server.active == MAX_PER_CLIENT and server.clients == {'127.0.0.1': MAX_PER_CLIENT}
        finally:
            for s in socks:
                s.close()
        assert settled(server), (server.active, server.clients)
        errors = StringIO()
        with redirect_stderr(errors):
            for error in [BrokenPipeError(), ConnectionResetError(), socket.timeout(), TimeoutError(), KeyError('kept')]:
                try:
                    raise error
                except Exception:
                    server.handle_error(None, ('127.0.0.1', 0))
        assert errors.getvalue().count('Traceback') == 1 and 'kept' in errors.getvalue(), errors.getvalue()
        print('Connection limits and quiet disconnects passed')
        assert 0 < Handler.timeout <= 15, Handler.timeout
        class Quick(Handler):
            timeout = 1
        quick = open_campus(CampusServer(('127.0.0.1', 0), Quick))
        Thread(target=quick.serve_forever, daemon=True).start()
        try:
            address, q = ('127.0.0.1', quick.server_port), b'127.0.0.1:%d' % quick.server_port
            head = socket.create_connection(address, timeout=3)
            head.sendall(b'GET / HTTP/1.1\r\nHost: ')
            short = socket.create_connection(address, timeout=3)
            short.sendall(b'POST /campus HTTP/1.1\r\nHost: %s\r\nOrigin: http://%s\r\nContent-Type: application/json\r\n'
                          b'Content-Length: 100\r\n\r\n{"id":' % (q, q))
            start = monotonic()
            assert head.recv(1) == b'' and short.recv(1) == b'' and monotonic() - start < 3
            head.close()
            short.close()
            conn = http.client.HTTPConnection(*address, timeout=5)
            conn.request('GET', '/', headers={'Host': q.decode()})
            res = conn.getresponse()
            assert res.status == 200 and res.read() == quick.page
            conn.close()
        finally:
            quick.shutdown()
            quick.server_close()
        print('Stalled requests time out')
    finally:
        if listening:
            server.shutdown()
            server.server_close()

if __name__ == '__main__':
    run()
