"""Touch reach, main actions in landscape, the time slider's names, the controls list and notices, by layout."""
from preview import browser, load, sync_playwright
from sim import test_page

PHONES = [(390, 844), (320, 568), (844, 390), (568, 320), (667, 375), (768, 1024)]

# How far each control answers around its centre, unseen ::after reach included, measured by asking the page what a
# touch would hit. Returns controls that answer over less than `want` px, or are covered.
REACH = """want=>{
  const open=!overlay.hidden,root=open?overlay:hud,box=root.querySelector('.content'),bad=[];
  const top=box?.scrollTop;
  for(const e of root.querySelectorAll('button:not(:disabled),input,select')){
    if(!e.offsetWidth||getComputedStyle(e).visibility==='hidden')continue;
    // The minimap opens the same map as the button on its rim.
    if(e.id==='minimap')continue;
    if(e.closest('.content'))e.scrollIntoView({block:'center',inline:'nearest'});
    const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    const mine=(a,b)=>{const t=document.elementFromPoint(a,b);return !!t&&(t===e||e.contains(t))};
    const reach=(dx,dy)=>{let n=0;while(n<30&&mine(x+dx*n,y+dy*n))n+=.5;return n};
    const w=reach(-1,0)+reach(1,0),h=reach(0,-1)+reach(0,1);
    if(Math.min(w,h)<want)bad.push([e.id||e.getAttribute('aria-label')||e.textContent.trim(),w,h]);
  }
  if(box)box.scrollTop=top;
  return bad;
}"""
SMALL_TEXT = """()=>{
  const root=overlay.hidden?hud:overlay;
  return [...root.querySelectorAll('*')].filter(e=>e.offsetWidth&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&
    parseFloat(getComputedStyle(e).fontSize)<11).map(e=>e.textContent.trim().slice(0,30));
}"""
# The main action is whole, inside the dialog and on top, without scrolling. More text below is announced by the cue.
MAIN = """id=>{
  const b=document.getElementById(id),r=b.getBoundingClientRect(),d=b.closest('.dialog').getBoundingClientRect(),c=overlay.querySelector('.content');
  const bad=[],more=c.scrollHeight-c.clientHeight-c.scrollTop>8;
  if(r.top<d.top||r.bottom>d.bottom+.1||d.bottom>innerHeight+.1||d.top<0)bad.push('cut off');
  for(const y of [r.top+3,r.top+r.height/2,r.bottom-3])if(!b.contains(document.elementFromPoint(r.left+r.width/2,y)))bad.push('covered');
  if(more!==!!overlay.querySelector('.more')?.checkVisibility())bad.push('cue');
  return bad;
}"""


def size(page, w, h):
    page.set_viewport_size(dict(width=w, height=h))
    page.wait_for_function('([w,h])=>innerWidth===w&&innerHeight===h', arg=[w, h])
    page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done))))")


def reach(b):
    page = load(b, 390, 844, True)
    page.set_default_timeout(8000)
    tap = page.tap
    panels = [('HUD', []), ('map', ['#brand']), ('map studies', ['#brand', '[data-filter="studies"]']), ('events', ['#events']),
              ('briefing', ['#events', '[data-event="1"]']), ('journal', ['#journal']), ('field studies', ['#journal', '#study']),
              ('album', ['#journal', '#photoWalk']), ('settings', ['#options']), ('time and season', ['#weather']),
              ('friends', ['#options', '#friends']), ('photo mode', ['#photo'])]
    for name, path in panels:
        for w, h in PHONES:
            size(page, w, h)
            for s in path:
                tap(s)
            page.wait_for_timeout(60)
            # Six album years share the width of the narrowest phone. 43 allows for rounding at the edges.
            bad = page.evaluate(REACH, 41 if name == 'album' and w == 320 else 43)
            assert not bad, (name, w, h, bad)
            assert not page.evaluate(SMALL_TEXT), (name, w, h, page.evaluate(SMALL_TEXT))
            if path:
                tap('#back' if name == 'photo mode' else '#dismiss')
    print('Every control on', len(panels), 'screens answers over 43 px or more at', len(PHONES), 'touch sizes (album years 41 at 320 wide), no text under 11 px')


class Touch:
    """sim's page as a phone."""
    def __init__(self, b):
        self.b = b

    def new_page(self, **options):
        return self.b.new_page(**options, has_touch=True, is_mobile=True)


def landscape(b):
    page, errors = test_page(Touch(b), 844, 390)
    js = page.evaluate
    click = "document.querySelector('%s').click();"
    panels = [('beginEvent', click % '#events' + click % ('[data-event="%d"]' % i)) for i in range(6)]
    panels += [('takeHelm', click % '#events' + click % '#waterFire'), ('callBand', click % '#events' + click % '#bandShow'),
               ('enjoy', click % '#weather'), ('framePlate', 'sim.journalPanel();' + click % '#photoWalk'),
               ('goOnline', click % '#options' + click % '#friends'),
               ('viewJournal', 'sim.state.near=sim.bears[1];sim.interact();')]
    panels += [('placeDone', "sim.travel(sim.locations.find(p=>p.id==='%s'));sim.state.near=sim.locations.find(p=>p.id==='%s');sim.interact();" % (i, i))
               for i in ('memorial', 'ladd', 'gates', 'meeting')]
    # A result, with the longest text and one more button.
    panels += [('nextEvent', """sim.beginEvent(5);const a=sim.state.activity;a.safe=1e9;for(const p of a.points){Object.assign(sim.player,{x:p.x,z:p.z});sim.step(.15)}sim.step(1.2);""")]
    for w, h in [(844, 390), (740, 360), (667, 375), (568, 320)]:
        size(page, w, h)
        for main, open_it in panels:
            js("()=>{%s}" % open_it)
            js("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
            bad = js(MAIN, main)
            assert not bad, (main, w, h, bad)
            # At the end of the text the cue is gone, and the action is still there.
            js("()=>{const c=overlay.querySelector('.content');c.scrollTop=c.scrollHeight}")
            js("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
            bad = js(MAIN, main)
            assert not bad and not js("document.querySelector('.content').classList.contains('cut')"), (main, w, h, 'at the end', bad)
            js("()=>{sim.closePanel();if(sim.state.activity)sim.endActivity()}")
    assert not errors, errors
    print(len(panels), 'panels keep their main action in view at four landscape sizes and show when there is more')


def times(page, act, touch):
    """A press on the slider right above each name picks that name's hour, so the names can't be misread."""
    page.click('#weather') if not touch else page.tap('#weather')
    spots = page.evaluate("""()=>{const s=hours.getBoundingClientRect();return [...document.querySelectorAll('[data-hour]')].map(b=>{
      const r=document.createRange();r.selectNodeContents(b);const t=r.getBoundingClientRect();
      return [+b.dataset.hour,t.left+t.width/2,s.top+s.height/2,t.left,t.right,s.left,s.right]})}""")
    assert [s[0] for s in spots] == [6, 12, 18, 22]
    for a, z in zip(spots, spots[1:]):
        assert z[3] - a[4] >= 3, ('names touch', a, z)
    assert spots[0][3] >= spots[0][5] and spots[-1][4] <= spots[-1][6] + 1, 'names stay under the slider'
    for hour, x, y, *_ in spots:
        act(x, y)
        got = float(page.input_value('#hours'))
        assert abs(got - hour) <= .5, ('the slider above', hour, 'gives', got)
    # At 3:30 PM the thumb is short of Sunset. Only a name's own hour lights it up.
    page.evaluate("hours.value=15.5;hours.dispatchEvent(new Event('input'))")
    assert not page.locator('[data-hour][aria-pressed="true"]').count()
    for hour, label in ((6, '6:00 AM'), (12, '12:00 PM'), (18, '6:00 PM'), (22, '10:00 PM')):
        page.locator('[data-hour="%d"]' % hour).click()
        assert page.inner_text('#clock') == label
        assert page.locator('[data-hour][aria-pressed="true"]').get_attribute('data-hour') == str(hour)
    page.click('#enjoy')


def phone(b):
    page = load(b, 390, 844, True)
    page.set_default_timeout(8000)
    for w, h in [(320, 568), (390, 844), (844, 390), (568, 320)]:
        size(page, w, h)
        times(page, page.touchscreen.tap, True)
    print('Dawn, Noon, Sunset and Night sit under their hours on phones')
    # A touch player sees touch controls first; the others are one tap away.
    size(page, 390, 844)
    page.tap('#options')
    shown = lambda: page.evaluate("[...document.querySelectorAll('.controlList')].filter(e=>e.offsetHeight).map(e=>e.id)")
    assert shown() == ['touchControls'] and 'Pinch' in page.inner_text('#touchControls')
    assert page.locator('[data-controls]').first.inner_text() == 'Touch'
    for kind, word in (('keyboard', 'W A S D'), ('gamepad', 'Sticks'), ('touch', 'Stick')):
        page.tap('[data-controls="%s"]' % kind)
        assert shown() == [kind + 'Controls'] and word in page.inner_text('#%sControls' % kind)
        assert page.locator('[data-controls][aria-pressed="true"]').count() == 1
    page.tap('#dismiss')
    # News of a discovery leaves the buttons alone, and never covers a panel opened after it.
    for w, h in PHONES:
        page.reload()
        page.wait_for_selector('#loading', state='hidden')
        page.evaluate("localStorage.clear()")
        page.reload()
        page.wait_for_selector('#loading', state='hidden')
        size(page, w, h)
        page.tap('#minimap')
        page.fill('#search', 'First Baptist')
        page.tap('#travel')
        page.wait_for_function("document.querySelector('#notice.show')?.textContent.includes('First Baptist')")
        page.wait_for_selector('#inspect')
        page.wait_for_timeout(250)
        hit = page.evaluate("""()=>{const n=notice.getBoundingClientRect(),out=[];
          if(n.left<0||n.right>innerWidth)out.push('edge');
          for(const b of document.querySelectorAll('#hud button,#pad')){const r=b.getBoundingClientRect();
            if(r.width&&Math.min(n.right,r.right)-Math.max(n.left,r.left)>1&&Math.min(n.bottom,r.bottom)-Math.max(n.top,r.top)>1)out.push(b.id||b.title)}
          return out}""")
        assert not hit, (w, h, 'the notice covers', hit)
        page.tap('#inspect')
        assert not page.locator('#notice.show').count(), 'a stale notice over a panel'
        page.tap('#placeDone')
    print('Controls for the input in use, and notices clear of buttons and panels, passed')


def desktop(b):
    page = load(b, 1440, 900)
    page.set_default_timeout(8000)
    times(page, page.mouse.click, False)
    page.keyboard.press('h')
    assert page.locator('#keyboardControls').is_visible() and page.locator('[data-controls]').first.inner_text() == 'Keyboard'
    assert not page.locator('#touchControls').is_visible() and not page.locator('#gamepadControls').is_visible()
    # Everything is still in reach of the keyboard: Tab from Close to the end and round again.
    page.keyboard.press('Shift+Tab')
    assert page.evaluate("document.activeElement.id") == 'resetProgress'
    page.keyboard.press('Tab')
    assert page.evaluate("document.activeElement.id") == 'dismiss'
    print('Desktop slider names and keyboard controls passed')


if __name__ == '__main__':
    with sync_playwright() as p:
        for test in (reach, landscape, phone, desktop):
            b = browser(p)
            try:
                test(b)
            finally:
                b.close()
