"""Jo's in the Gregorian Quad: the way in, the room by day and at night, something to carry out, and the late shift."""
from sim import test_page, browser, sync_playwright

ENTER = "()=>{sim.state.hour=%s;sim.applyWeather();sim.teleport(281.6,342.9,-Math.PI/2);sim.step(.1);sim.interact()}"

def outside(page, js):
    # Bruno walks up from the terrace to the glass, and no further. The doors stand open to F from there.
    js("sim.setMode(0,true);sim.teleport(280,342.9,-Math.PI/2);sim.keys.add('KeyW')")
    for _ in range(40): js("sim.step(.05)")
    js("sim.keys.clear();sim.step(.1)")
    at = js("[sim.player.x,sim.player.z]")
    assert 283.5 < at[0] < 285.4 and abs(at[1] - 342.9) < .5, at
    assert 'Josiah’s' in page.inner_text('#action'), page.inner_text('#action')
    # The arch is as deep as it looks, and every side of both halls stops a walker.
    js("sim.teleport(281,306.7,-Math.PI/2);sim.keys.add('KeyW')")
    for _ in range(40): js("sim.step(.05)")
    js("sim.keys.clear()")
    assert 284.6 < js("sim.player.x") < 286.1, js("sim.player.x")
    for x, z in [(290, 330), (290, 360), (270, 295), (250, 340), (270, 362)]:
        assert js("([x,z])=>sim.isBlocked(x,z,.4,.6)", [x, z]), (x, z)
    # The gate on Thayer Street, the walks and the passage to Power Street stay open.
    js("sim.teleport(238.5,306.8,-Math.PI/2);sim.keys.add('KeyW')")
    for _ in range(60): js("sim.step(.05)")
    js("sim.keys.clear()")
    assert js("sim.player.x") > 252, js("sim.player.x")
    for x, z in [(262.2, 325), (277.4, 325), (281.4, 350), (281.4, 366), (281.4, 374)]:
        assert not js("([x,z])=>sim.isBlocked(x,z,.4,.6)", [x, z]), (x, z)
    # After dark people sit outside, and by day they don't.
    seen = "()=>{sim.step(.05);sim.render();return sim.crowd.guests.filter(o=>o.g.visible&&o.g.position.x>279&&o.g.position.x<284&&o.g.position.z>317&&o.g.position.z<347).length}"
    js("sim.teleport(276,336,0);sim.state.hour=22;sim.applyWeather()"); night = js(seen)
    js("sim.state.hour=13;sim.applyWeather()"); day = js(seen)
    assert night >= 6 and night > day, (night, day)
    print('The doors, the arch and the gate are where they look', at)

def room(page, js):
    js(ENTER % 13); assert js("sim.state.activity?.room?.loc") == 'jos' and not js("sim.state.activity.room.open")
    quiet = js("sim.state.activity.room.queue.children.length")
    page.keyboard.press('f'); assert js("sim.state.panel") == 'counter' and 'cold' in page.inner_text('.dialog h1')
    assert not page.locator('[data-food]').count()
    page.click('#waitDinner'); assert js("sim.state.activity.room.open") and js("sim.state.hour") == 21
    assert js("sim.state.activity.room.queue.children.length") > quiet == 0
    # From the door to the counter and back, without walking through furniture.
    r = js("""()=>{const r=sim.state.activity.room,at=(x,z)=>r.objects.some(b=>sim.touching(b,x,z,.36));
      const open=[];for(let z=7.4;z>-4.6;z-=.2)if(at(0,z))open.push(z);
      return {open,counter:at(0,-6.5),booth:at(-8,2),table:at(5.7,2)}}""")
    assert r == {'open': [], 'counter': True, 'booth': True, 'table': True}, r
    js("sim.teleport(0,-3,0);sim.keys.add('KeyW')")
    for _ in range(30): js("sim.step(.05)")
    js("sim.keys.clear()"); assert -5.4 < js("sim.player.z") < -4.2, js("sim.player.z")
    page.keyboard.press('f'); assert page.locator('[data-food]').count() == 4
    page.click('[data-food="0"]')
    assert not js("sim.state.activity") and js("sim.josMeal.i") == 0 and js("sim.state.hour") == 21
    # The sandwich is in the paw, gets smaller and is gone within a minute and a half.
    held = "()=>sim.avatar.children.filter(g=>g.name.startsWith('food')&&g.visible).map(g=>g.children.findIndex(c=>c.visible))"
    js("sim.step(.1);sim.render()"); first = js(held); js("sim.step(30);sim.render()"); later = js(held); js("sim.step(50);sim.render()")
    assert first == [0] and later == [1] and js(held) == [] and not js("sim.josMeal"), (first, later)
    print('By day the grill is cold, at night Bruno carries a Spicy With out')

def shift(page, js):
    js("sim.state.hour=13;sim.applyWeather();sim.fieldwork(sim.courseFor('jos'))")
    assert js("sim.state.panel") == 'fieldwork' and js("sim.state.activity.room.open") and js("sim.state.activity.initial.hour") == 13
    page.click('#startShift'); js("sim.lab.manual=true")
    run = lambda t: js("t=>{for(let i=0;i<t*60;i++)sim.labStep(1/60)}", t)
    run(1); info = js("(()=>{const {came,done,slots}=sim.lab.info();return [came,done,slots.filter(Boolean).length]})()"); assert info == [1, 0, 1], info
    assert page.locator('.ticket.on .stack i').all_inner_texts() == ['Pickles', 'Chicken', 'Slaw', 'Cheese', 'Top bun']
    # F and Space do nothing here, and an open panel stops the clock.
    page.keyboard.press('f'); assert not js("sim.state.panel")
    page.keyboard.press('h') ; left = "sim.lab.info().slots.find(Boolean).left"
    if js("sim.state.panel"):
        before = js(left); run(2); assert js(left) == before; page.keyboard.press('Escape'); assert not js("sim.state.panel") and page.locator('#shift').count()
    # Chicken is raw, then ready, then burnt, and burnt ones have to come off first.
    js("sim.lab.act(5)"); run(3.6); assert page.locator('#grill .ok').count() == 2
    run(9.5); assert page.locator('#grill .bad').count() == 2 and 'burning' in page.inner_text('#ticket')
    js("sim.lab.act(0);sim.lab.act(1)"); assert js("sim.lab.level") == 1 and 'No chicken' in page.inner_text('#ticket')
    # Three slips send the order back.
    for _ in range(3): js("sim.lab.act(0)")
    assert js("sim.lab.info().done") == 1 and 'Sent back' in page.inner_text('#cue')
    # A dish that came up before keeps its recipe to itself until a slip.
    js("()=>{const L=sim.lab;while(!L.info().slots.some(s=>s&&!s.shown))sim.labStep(1/60)}")
    i = js("sim.lab.info().slots.findIndex(s=>s&&!s.shown)")
    assert '?' in page.inner_text('#ticket%d .stack' % i); page.click('#ticket%d' % i); js("sim.lab.act(4)")
    assert '?' not in page.inner_text('#ticket%d .stack' % i)
    page.keyboard.press('Escape'); js("sim.step(.1)")
    assert not js("sim.state.activity||sim.state.locked||sim.player.lift") and js("sim.state.hour") == 13 and not page.locator('#shift').count()
    print('Orders, griddle, slips and memory keep the rules of the shift')

def earlier(page, js):
    """A result from the panel game stays, under its own name, and doesn't count for the new one."""
    js("""()=>{Object.assign(sim.prefs,sim.sanitize({courses:['jos'],best:{'study-jos':97}},sim.known))}""")
    assert js("sim.prefs.best['study-jos']") == 97 and js("sim.prefs.best['study2-jos']") is None and js("sim.prefs.courses.join()") == 'jos'
    js("sim.fieldwork(sim.courseFor('jos'))"); assert 'Under the earlier rules · Gold · 97%' in page.inner_text('.dialog'); js("sim.closePanel();sim.endActivity()")

def fits(b):
    """On phones and small windows nothing of the shift is cut off or covers something else."""
    page, errors = test_page(b); js = page.evaluate
    for w, h in [(320, 568), (390, 844), (667, 375), (844, 390), (768, 1024), (1280, 720)]:
        page.set_viewport_size({'width': w, 'height': h}); page.wait_for_timeout(100)
        js("sim.inputKind('touch');sim.fieldwork(sim.courseFor('jos'))"); page.click('#startShift')
        js("""()=>{const L=sim.lab;L.manual=true;for(let i=0;i<60*20&&L.info().slots.filter(Boolean).length<2;i++)sim.labStep(1/60);
          const s=L.info().slots,e=s.findIndex(x=>!x);s[e]={...s.find(Boolean)};document.getElementById('ticket'+e).disabled=false;document.getElementById('ticket'+e).innerHTML=document.querySelector('.ticket.on').innerHTML;
          document.getElementById('score').textContent='10 of 10 · 1140 points · ×1.30';sim.render()}""")
        box = js("""()=>{const all=[...document.querySelectorAll('.ticket,.line button,#shift #ticket,.eventTitle,#eventTools')].map(e=>{const r=e.getBoundingClientRect();return [e.id||e.className,r.left,r.top,r.right,r.bottom]});
          const bad=all.filter(a=>a[1]<-.5||a[2]<-.5||a[3]>innerWidth+.5||a[4]>innerHeight+.5).map(a=>a[0]);
          for(const [i,a] of all.entries())for(const b of all.slice(i+1))if(Math.min(a[3],b[3])-Math.max(a[1],b[1])>1&&Math.min(a[4],b[4])-Math.max(a[2],b[2])>1)bad.push(a[0]+' over '+b[0]);
          for(const e of document.querySelectorAll('.line button'))if(e.scrollWidth>e.clientWidth+1||e.offsetHeight<44)bad.push('tight '+e.id);return bad}""")
        assert not box, (w, h, box)
        js('sim.endActivity()')
    assert not errors, errors
    print('The shift fits every screen')

def run(page, errors):
    js = page.evaluate
    outside(page, js); room(page, js); shift(page, js); earlier(page, js)
    assert not errors, errors
    print("Jo's passed")

if __name__ == '__main__':
    with sync_playwright() as p:
        b = browser(p); run(*test_page(b)); b.close()
        b = browser(p); fits(b); b.close()
