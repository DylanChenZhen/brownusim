"""The page's Content-Security-Policy: hashed from the exact inline script and style on every build, kept as is by
serve.py, and never broken by the game itself."""
import base64
import hashlib
import re
import sys
from pathlib import Path

tests = Path(__file__).resolve().parent
sys.path.insert(0, str(tests.parent))
import build
from serve import Campus, shared_page

POLICY = re.compile(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">')
# What the policy blocks in markup: inline style attributes and on* handlers. Set el.style.* and el.onclick instead.
INLINE = re.compile(r'<[a-zA-Z][^<>]*?\s(style|on[a-z]+)\s*=|setAttribute\(\s*[\'"](style|on[a-z]+)[\'"]')
# Collects every violation from the page's first line. Init scripts are themselves exempt from the policy.
RECORD = """window.cspViolations=[];
document.addEventListener('securitypolicyviolation',e=>cspViolations.push(
  [e.effectiveDirective,e.blockedURI||'inline',JSON.stringify(e.sample),e.sourceFile+':'+e.lineNumber].join(' ')));"""


def sha(text):
    return "'sha256-%s'" % base64.b64encode(hashlib.sha256(text.encode('utf-8')).digest()).decode()


def parts(html):
    """The policy, and the inline script and style as the browser hashes them."""
    found = [re.findall(p, html, re.S) for p in (POLICY.pattern, r'<script>(.*?)</script>', r'<style>(.*?)</style>')]
    assert [len(f) for f in found] == [1, 1, 1], [len(f) for f in found]
    return tuple(f[0] for f in found)


def check(html=None):
    html = build.bundle() if html is None else html
    policy, script, style = parts(html)
    assert '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy"' in html[:1024], 'policy after the charset'
    assert html.index('Content-Security-Policy') < html.index('<style>') < html.index('<script>')
    directives = dict(d.strip().split(' ', 1) for d in policy.split(';'))
    assert directives == {"default-src": "'none'", "script-src": sha(script), "style-src": sha(style),
                          "img-src": "data: blob:", "font-src": "data:", "connect-src": "'self'", "base-uri": "'none'",
                          "form-action": "'none'"}, directives
    assert '<!--' not in script
    # The page around them has no other script, style or inline handler.
    rest = html.replace(script, '').replace(style, '')
    assert rest.count('<script') == rest.count('<style') == 1 and not INLINE.search(rest)
    # serve.py adds the room key to <head> and nothing else.
    served = shared_page(Campus(), html).decode()
    assert '<meta name="campus-room"' in served[:1024] and parts(served) == (policy, script, style)
    found = []
    for path in sorted((tests.parent / 'src').glob('*.js')):
        text = path.read_text(encoding='utf-8')
        found += ['src/%s:%d' % (path.name, text.count('\n', 0, m.start()) + 1) for m in INLINE.finditer(text)]
    assert not found, 'Inline styles or handlers that the policy blocks: ' + ', '.join(found)
    print('Policy hashes match the built script and style, serve.py keeps them, no inline styles in src')


def collect(page, where, violations):
    violations.extend(where + ': ' + v for v in page.evaluate('cspViolations.splice(0)'))


def run(b):
    """The page exactly as built: its hash lets the game start, the recorder hears what the policy blocks, and the
    panels and photo mode cause no violations."""
    from preview import load
    violations = []
    page = load(b, 1024, 690, init=RECORD)
    page.set_default_timeout(10000)
    js, key, click = page.evaluate, page.keyboard.press, lambda s: page.locator(s).first.click()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    collect(page, 'startup', violations)
    js("""document.body.insertAdjacentHTML('beforeend','<i id="cspProbe" style="color:red"></i>')""")
    page.wait_for_function('()=>cspViolations.length')
    probe = js('cspViolations.splice(0)')
    assert len(probe) == 1 and probe[0].startswith('style-src-attr inline'), probe
    js("document.getElementById('cspProbe').remove()")

    def panel(open_with, check=None):
        open_with()
        page.wait_for_selector('#panelTitle')
        title = page.inner_text('#panelTitle')
        if check:
            check()
        key('Escape')
        page.wait_for_selector('#overlay', state='hidden')
        collect(page, title, violations)

    def legend():  # Swatches are painted through the CSSOM, rings by their color.
        swatches = js("[...document.querySelectorAll('.mapLegend i')].map(i=>i.style.color||i.style.background)")
        assert len(swatches) > 3 and all(swatches), swatches
    panel(lambda: key('m'), legend)
    for k in 'jhte':
        panel(lambda: key(k))
    panel(lambda: click('#weather'))
    click('#events')
    click('[data-event="0"]')
    click('#beginEvent')
    page.wait_for_selector('#endEvent')
    click('#endEvent')
    collect(page, 'event', violations)
    click('#photo')
    with page.expect_download() as dl:
        click('#capture')
    data = Path(dl.value.path()).read_bytes()
    name = dl.value.suggested_filename
    assert re.fullmatch(r'Brown-[\w-]+\.png', name) and data[:4] == b'\x89PNG', (name, data[:8])
    key('Escape')
    collect(page, 'postcard', violations)
    assert not errors, errors
    assert not violations, '\n'.join(violations)
    print('Built page starts under its policy, which blocks an inline style; no violations in panels or', name)


def scenes(b):
    """The instrumented game, signed with the same policy, in the scenes it is quickest to reach through sim."""
    from challenge import STUDY
    from sim import test_page
    violations = []
    page, errors = test_page(b, csp=True, init=RECORD)
    js, key = page.evaluate, page.keyboard.press
    click = lambda s: page.locator(s).first.click(timeout=6000)
    collect(page, 'startup (instrumented)', violations)
    # The last tradition, its result and the yearbook it unlocks.
    js("""()=>{
        sim.prefs.stamps=[0,1,2,3,4];sim.save();
        sim.beginEvent(5);const a=sim.state.activity;
        a.safe=1e9;for(const p of a.points){Object.assign(sim.player,{x:p.x,z:p.z});sim.step(.15)}
        sim.step(1.2);sim.render()
    }""")
    page.wait_for_selector('#medal')
    collect(page, 'event result', violations)
    js("sim.endActivity();sim.journalPanel()")
    page.wait_for_timeout(600)
    click('#yearbook')
    page.wait_for_selector('#yearPrint')
    with page.expect_download(timeout=9000) as dl:
        click('#saveYear')
    assert dl.value.suggested_filename == 'Brunos-Brown-Yearbook.png', dl.value.suggested_filename
    click('#bookBack')
    collect(page, 'yearbook', violations)
    # A field study from the journal.
    click('#study')
    click('[data-study="jos"]')
    click('#fieldwork')
    click('#startShift')
    click('#fill0')
    js('id=>(' + STUDY + ")(id,'perfect',1,true,true)", 'jos')
    page.wait_for_timeout(600)
    click('#doneCourse')
    page.wait_for_selector('#overlay', state='hidden')
    collect(page, 'field study', violations)
    # Students playing catch, and an interior with its own panel.
    js("sim.teleport(-14,15,0);sim.render()")
    key('r')
    js("()=>{for(let i=0;i<30;i++){sim.state.time+=.12;sim.catchGame.tick()}sim.render()}")
    collect(page, 'students', violations)
    key('m')
    page.fill('#search', 'Sayles')
    click('#visitHere')
    js("sim.render()")
    key('f')
    page.wait_for_selector('.manual button')
    for char in 'asdf':
        key(char)
    key('Escape')
    click('#endEvent')
    collect(page, 'interior', violations)
    # Friends: their jersey colors in the roster and on the map legend.
    js("""()=>{sim.party.joined=true;sim.syncPeers({slot:0,peers:[
        {slot:1,mode:0,x:5,y:0,z:5,a:0,speed:0},{slot:2,mode:3,x:-5,y:30,z:5,a:1,speed:3,wave:true}]})}""")
    key('t')
    page.wait_for_selector('[data-peer]')
    colors = js("[...document.querySelectorAll('[data-peer] i')].map(i=>getComputedStyle(i).color)")
    assert len(set(colors)) == 2, colors
    key('Escape')
    key('m')
    page.wait_for_selector('.mapLegend')
    gradient = js("getComputedStyle([...document.querySelectorAll('.mapLegend i')].at(-2)).backgroundImage")
    assert gradient.startswith('conic-gradient'), gradient
    key('Escape')
    js("sim.syncPeers({slot:null,peers:[]});sim.party.joined=false")
    collect(page, 'friends', violations)
    assert not errors, errors
    assert not violations, '\n'.join(violations)
    print('No policy violations: map, journal, settings, friends, weather, events, photos, yearbook, study, students, interior')


if __name__ == '__main__':
    check()
    from preview import browser, sync_playwright
    with sync_playwright() as p:
        for test in (run, scenes):  # Chromium runs single-process here: a browser for each.
            b = browser(p)
            try:
                test(b)
            finally:
                b.close()
