"""Grant Recital Hall: its names, both doors and ramps, the way in, and a recital with keys, a gamepad and on a phone."""
from controls import gamepad
from layout import MAIN, PHONES, REACH, SMALL_TEXT, Touch, size
from lecture import WALK
from sim import browser, sync_playwright, test_page

# Plays the open piece with steady hands. `off` moves every note by up to that share of its length, and `hand` presses
# only one kind of key.
STEADY = """({off=0,hand,until=1e9})=>{
  const L=sim.lab,s=L.score,q=sim.recitalPieces[Object.keys(sim.recitalPieces).find(k=>sim.recitalPieces[k].title===panelTitle.textContent)].quarter;
  L.manual=true;for(let n=0;n<900&&L.now().i<Math.min(until,s.length);n++){
    const e=s[L.now().i];L.act(hand??(e.hands===3?2:e.hands===1?1:0));
    for(let t=e.gap*q*(1+(n%2?off:-off));t>1e-6;t-=1/60)sim.labStep(Math.min(t,1/60));
  }return L.now()}"""


def inside(js):
    js("sim.teleport(535.2,201,0);sim.updateLocation()")


def hall(page, errors):
    js = page.evaluate
    signs = js("""()=>[sim.calledShort('Grant-Fulton'),sim.calledShort('Morrison-Gerard Chamber Music Studios'),sim.locations.find(p=>p.id==='recital').name,
      sim.allFinds().filter(f=>/Fulton Rehearsal|Department of Music/.test(f.name)).length]""")
    assert signs == ['Grant Recital Hall', 'Morrison-Gerard Studios', 'Grant Recital Hall', 2], signs
    floor = {n: js("n=>sim.hallPlans.get(n).floor", n) for n in ('Grant-Fulton', 'Morrison-Gerard Chamber Music Studios')}
    grant, gerard = floor.values()
    # From the walk up the steps and up the ramp of each door, and over the landing.
    ways = {'steps to Grant': ([535, 203], [[535.8, 199.6], [535.8, 197.9]], grant), 'ramp to Grant': ([524.4, 198.6], [[525, 196.8], [529, 197.1], [532, 197.2], [535.6, 197.9]], grant),
            'steps to Fulton': ([518.2, 200.6], [[518.4, 198.4], [518.4, 196.4]], grant),
            'steps to Morrison-Gerard': ([500.3, 188.6], [[500.1, 186.2], [500.1, 184.4]], gerard), 'ramp to Morrison-Gerard': ([509.5, 188], [[510.3, 185.2], [507, 184.9], [503, 184.6], [500.2, 184.4]], gerard)}
    for name, (start, path, top) in ways.items():
        js("([x,z])=>sim.teleport(x,z,0)", start)
        got = js(WALK, [path, 200])
        js("sim.keys.delete('KeyW');sim.step(.3)")
        up = js("sim.player.y+sim.elevation(sim.player.x,sim.player.z)")
        assert got[0] and abs(up - top) < .03, (name, got, up, top)
    # Walls, the poster case and the bench are solid.
    solid = js("[[530,190],[540,190],[495,180],[505,180],[537.3,199.4],[530.7,198.5]].map(([x,z])=>sim.isBlocked(x,z,.3))")
    assert all(solid), solid
    # Into the hall from its door, down the aisle to the stage. The seats and the piano stop a bear.
    inside(js)
    assert 'Enter Grant Recital Hall' in page.inner_text('#inspect')
    page.keyboard.press('f')
    assert js("sim.state.activity.room.loc") == 'recital' and 'program' in page.inner_text('#roomAction')
    high = js("sim.player.y")
    got = js(WALK, [[[7.4, 8], [7.4, -3.6], [-3, -4.4], [-3.2, -6.4]], 300])
    js("sim.keys.delete('KeyW');sim.step(.1)")
    assert high > 1.9 and got[0] and got[3] < .02, (high, got)
    assert 'Play the piano' in page.inner_text('#roomAction')
    assert js("[[0,2],[-5,5],[.5,-6.6],[0,-11.2],[-9,0]].every(([x,z])=>sim.isBlocked(x,z,.4))")
    page.keyboard.press('Escape')
    assert js("!sim.state.activity&&Math.hypot(sim.player.x-535.2,sim.player.z-201)<.1")
    # And straight from the map.
    page.keyboard.press('m')
    page.fill('#search', 'grant recital')
    page.keyboard.press('Enter')
    page.locator('#visitHere').click(timeout=7000)
    assert js("sim.state.activity.room.loc") == 'recital'
    assert not errors, errors
    print('Grant Recital Hall: names, steps, ramps, the door and the way to the stage')


def play(page, errors):
    js = page.evaluate
    key = page.keyboard.press
    # The three pieces add up: both hands last as long, and every note is a real one.
    for name in js("Object.keys(sim.recitalPieces)"):
        r = js("""n=>{const p=sim.recitalPieces[n],s=sim.readPiece(p),sum=t=>t.split(' ').reduce((a,w)=>a+ +w.split(':')[1],0);
          return [sum(p.left)-sum(p.right),s.length,s.every((e,i)=>e.gap>0&&e.notes.length&&e.notes.every(q=>q.n>35&&q.n<90)&&(!i||e.t>s[i-1].t)),s.filter(e=>e.breath).length]}""", name)
        assert r[0] == 0 and 30 < r[1] < 100 and r[2] and r[3] >= 1, (name, r)
    inside(js)
    key('f')
    key('f')
    assert page.inner_text('#panelTitle') == 'Tonight’s program' and page.locator('[data-play]').count() == 3
    page.click('[data-play=satie]')
    js("sim.lab.manual=true")
    now = lambda: js("sim.lab.now()")
    # The score waits: nothing moves on by itself.
    js("for(let i=0;i<600;i++)sim.labStep(1/60)")
    assert now()['i'] == 0
    key('j')
    assert now()['i'] == 0 and 'left hand' in page.inner_text('#labRound')
    key('f')
    assert now()['i'] == 1
    # Two keys at once make one chord of both hands; one alone does not.
    js(STEADY, dict(until=5))
    assert js("sim.lab.score[5].hands") == 3
    key('f')
    assert now()['i'] == 5
    key('j')
    assert now()['i'] == 6
    # Space is both hands, once, wherever the focus is.
    at = js("sim.lab.score.findIndex((e,i)=>i>6&&e.hands===3)")
    js(STEADY, dict(until=at))
    key('Space')
    assert now()['i'] == at + 1 and page.inner_text('#labRound') != 'Both hands together'
    # Steady hands win gold, a sway through every note costs the medal's colour, and one key alone gets nothing.
    js("sim.closePanel();sim.step(.1)")
    assert not js("sim.state.sit||sim.lab?.el.isConnected") and not js("sim.isBlocked(sim.player.x,sim.player.z,.4)")
    score = {}
    for name in js("Object.keys(sim.recitalPieces)"):
        for kind, how in (('steady', {}), ('swaying', dict(off=.26)), ('mashing', dict(hand=2))):
            key('f')
            page.click('[data-play=%s]' % name)
            score[name, kind] = js(STEADY, how)['score']
            if kind == 'steady':
                js("for(let i=0;i<240&&sim.lab?.el.isConnected;i++)sim.labStep(1/60)")
                assert page.inner_text('#panelTitle') == 'Encore!' and 'Gold medal' in page.inner_text('#medal'), name
                assert js("n=>sim.prefs.best['recital-'+n]", name) >= 97
                page.wait_for_timeout(550)
                page.click('#leavePiano')
            else:
                key('Escape')
            js("sim.step(.1)")
    print('Recital scores', {' '.join(k): round(v) for k, v in score.items()})
    assert all(v > 97 if k[1] == 'steady' else v < 80 if k[1] == 'swaying' else v < 40 for k, v in score.items()), score
    # Listening plays the whole piece alone and leaves no record.
    before = js("JSON.stringify(sim.prefs.best)")
    key('f')
    page.click('[data-hear=minuet]')
    js("sim.lab.manual=true;for(let i=0;i<60*60&&sim.lab.el.isConnected;i++)sim.labStep(1/60)")
    assert page.inner_text('#panelTitle') == 'Tonight’s program' and js("JSON.stringify(sim.prefs.best)") == before
    # With a gamepad, and with motion off.
    press = gamepad(js)
    js("sim.prefs.motion=false")
    page.click('[data-play=satie]')
    js("sim.lab.manual=true")
    press(14)
    js("sim.labStep(.8)")
    press(14)
    assert now()['i'] == 2 and '↑' in page.inner_text('#handB')
    press(1)
    js("sim.step(.1);window.pad=null;sim.prefs.motion=true")
    assert not js("sim.state.panel") and js("sim.state.activity.room.loc") == 'recital'
    assert not errors, errors
    print('A recital with keys, a gamepad and motion off')


def phone(b):
    page, errors = test_page(Touch(b), 390, 844, csp=True)
    js = page.evaluate
    inside(js)
    page.tap('#inspect')
    page.tap('#roomAction')
    for w, h in PHONES:
        size(page, w, h)
        assert not page.evaluate(REACH, 43) and not page.evaluate(SMALL_TEXT), (w, h, page.evaluate(REACH, 43), page.evaluate(SMALL_TEXT))
    for w, h in PHONES:
        size(page, w, h)
        page.tap('[data-play=satie]')
        js("sim.lab.manual=true")
        page.tap('#handL')
        assert js("sim.lab.now().i") == 1 and not page.evaluate(REACH, 43) and not page.evaluate(SMALL_TEXT), (w, h, page.evaluate(REACH, 43))
        for hand in ('handL', 'handB', 'handR'):
            assert not page.evaluate(MAIN, hand), (w, h, hand, page.evaluate(MAIN, hand))
        # Something of the stage stays in view above the score.
        assert js("document.querySelector('.dialog').getBoundingClientRect().top/innerHeight") > .2, (w, h)
        page.tap('#dismiss')
        js("sim.step(.1)")
        page.tap('#roomAction')
    assert not errors, errors
    print('The recital fits', len(PHONES), 'touch sizes')


if __name__ == '__main__':
    with sync_playwright() as p:
        for test in (lambda b: hall(*test_page(b, csp=True)), lambda b: play(*test_page(b, csp=True)), phone):
            b = browser(p)
            try:
                test(b)
            finally:
                b.close()
