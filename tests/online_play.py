"""The online campus: seats, positions and limits of online.py, then the game going online and back through it."""
import json
import sys
from pathlib import Path
from time import monotonic
from preview import GREEN, browser, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build
from online import BURST, FOREIGN, HOLD, QUIET, ROOMS, Full, Pace, World
from package_site import site_page
from serve import ROOM_LIMIT

ID = '%024x'

def at(**k):
    return dict(dict(x=1, y=0, z=0, a=0, speed=0, mode=0), **k)

def refuses(f, kind=ValueError):
    try:
        f()
    except kind:
        return
    raise AssertionError('Accepted ' + repr(f))

def check():
    w = World()
    for data in (None, {}, dict(id='x'), dict(id=5)):
        refuses(lambda: w.identity(data))
    # One campus fills before the next opens.
    seats = [w.join(ID % i, 0) for i in range(ROOM_LIMIT + 2)]
    assert seats == [(0, s) for s in range(ROOM_LIMIT)] + [(1, 0), (1, 1)], seats
    for i in range(ROOM_LIMIT + 2):
        w.update(ID % i, at(x=i), 0)
    view = w.view(ID % 3, 0)
    assert view['slot'] == 3 and view['campus'] == 1 and [p['x'] for p in view['peers']] == [0, 1, 2, 4, 5, 6, 7], view
    assert ID % 1 not in json.dumps(view) and [p['x'] for p in w.view(ID % 8, 0)['peers']] == [9], 'ids stay private'
    for bad in (at(x=99999), at(x=float('nan')), at(mode=9), at(mode=True), {}, [], dict(at(), y='0')):
        refuses(lambda: w.update(ID % 3, bad, 0))
    # Someone who falls silent disappears, keeps the seat for a while and then gives it up.
    w.update(ID % 3, at(), QUIET + 1)
    assert not w.view(ID % 3, QUIET + 1)['peers'] and w.join(ID % 5, HOLD - 1) == (0, 5)
    assert w.join(ID % 90, HOLD + 1) == (0, 0)
    w.leave(ID % 90)
    # Bears on another server: checked, in their own campus, and gone when it goes quiet.
    v = World();v.join(ID % 1, 0);v.update(ID % 1, at(), 0)
    v.hear('other', {'0': [at(slot=1, x=7), at(slot=0), at(slot=2, x=1e9), at(slot=99), at(slot=-9), 5], '1': [at(slot=3)], 'x': [], '999': []}, 0)
    assert [(p['slot'], p['x']) for p in v.view(ID % 1, 0)['peers']] == [(1, 7)], v.view(ID % 1, 0)
    assert v.free_seat(0) == (0, 2) and not v.view(ID % 1, FOREIGN)['peers']
    full = World()
    for i in range(ROOMS * ROOM_LIMIT):
        full.join(ID % i, 0)
    refuses(lambda: full.join(ID % 9999, 0), Full)
    pace = Pace(0)
    assert all(pace.spend(0) for _ in range(BURST)) and not pace.spend(0) and pace.spend(1)
    print('Online seats, positions, privacy and limits passed')

def run(b):
    # The page as it is on the web, its connection answered by online.py.
    w, doc, errors, live = World(), site_page(build.bundle()), [], {}
    other = ID % 77
    page = b.new_page(viewport=dict(width=760, height=560))
    page.set_default_timeout(12000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.route('**/*', lambda r: r.fulfill(status=200, content_type='text/html', body=doc))
    def answer(ws):
        me = dict(id=None)
        live.update(ws=ws, joins=live.get('joins', 0) + 1)
        def got(text):
            now, data = monotonic(), json.loads(text)
            if me['id'] is None:
                me['id'] = w.identity(data);w.join(me['id'], now)
            elif data.get('leave'):
                w.leave(me['id']);return
            w.update(me['id'], data, now)
            live['at'] = data
            if other in w.bears:
                w.update(other, at(x=8, z=2, wave=True), now)
            ws.send(json.dumps(w.view(me['id'], now)))
        ws.on_message(got)
    page.route_web_socket('**/api/campus', answer)
    page.goto('https://campus.example/'+GREEN)
    page.wait_for_selector('#loading', state='hidden')
    text = lambda s: ' '.join(page.inner_text(s).split())
    assert text('#groupStatus') == 'Play online' and not live, 'nothing connects before the player asks'
    page.click('#groupStatus');page.click('#goOnline')
    page.wait_for_function("()=>document.getElementById('notice')?.textContent.includes('first one here')")
    assert page.locator('#overlay').is_hidden() and text('#groupStatus') == '1 / 8', text('#groupStatus')
    w.join(other, monotonic());w.update(other, at(x=8, z=2), monotonic())
    page.keyboard.down('w')
    page.wait_for_function("()=>document.getElementById('notice')?.textContent==='Blue Bear is here'")
    page.keyboard.up('w')
    assert text('#friendCount') == '2'
    # The server ends connections now and then. The game comes back to the same seat by itself.
    live['ws'].close(code=1001)
    for _ in range(100):
        if live['joins'] == 2 and len(w.bears) == 2:break
        page.wait_for_timeout(50)
    assert live['joins'] == 2 and len(w.bears) == 2 and text('#friendCount') == '2', live
    page.keyboard.press('t')
    page.wait_for_selector('[data-peer]')
    assert page.locator('#joinRelay').count() == 0 and 'Cardinal' in text('#identity')
    page.click('[data-peer]');page.wait_for_timeout(500)
    assert abs(live['at']['x'] - 8) < 4, live['at']
    page.keyboard.press('t');page.click('#leave');page.wait_for_timeout(300)
    assert list(w.bears) == [other] and page.locator('#goOnline').is_visible()
    # A link from a downloaded copy goes online at once.
    page.goto('about:blank');page.goto('https://campus.example/#online')
    page.wait_for_function("()=>document.getElementById('friendCount')?.textContent==='2'")
    assert page.url == 'https://campus.example/' and live['joins'] == 3
    # Turned away: say so and stop.
    live['ws'].close(code=4003)
    page.wait_for_function("()=>document.getElementById('notice')?.textContent.startsWith('Every campus is full')")
    page.wait_for_timeout(700)
    assert live['joins'] == 3 and text('#groupStatus') == 'Play online'
    assert not errors, errors
    print('Going online, meeting, reconnecting, leaving, the link and a full campus passed')

if __name__ == '__main__':
    check()
    with sync_playwright() as p:
        b = browser(p)
        try:run(b)
        finally:b.close()
