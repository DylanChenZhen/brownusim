"""Outdoor furniture: real sizes, free places, people and Bruno on the seats, and a green that clears for events."""
from sim import browser, sync_playwright, test_page
from controls import gamepad

# Real height in metres, with where it comes from. In the game a thing is between 1 and 1.25 times that: beside Bruno,
# who is 2.3 m tall, furniture of its true size looks small.
REAL = dict(
    adirondack=.85,   # Loll Designs, four-slat Adirondack: 33.25 in
    netchair=.80,     # Nardi, Net: 80 cm
    ironchair=.88,    # café armchair, 34 to 35 in
    bench=.88,        # cast-iron park bench, 33 to 36 in
    irontable=.74, pedestal=.735,  # dining height, 29 in
    picnic=.76,       # 30 in
    parasol=2.6,      # market umbrella, 8 to 9 ft
    lamp=4.5,         # measured against the bench beside it in a photograph of the Main Green, March 2025
    phone=2.9,        # tower phone, 9 to 9.5 ft
    bins=1.3,         # Bigbelly HC5, 49.8 in and its hopper's lid
    basket=.95, hydrant=.78, mailbox=1.27, bollard=.97, flexpost=.914, stop=2.95, busstop=2.72, meter=1.47, signal=3.6, newsbox=1.2, notices=2.1, stand0=.88)

def run(page, errors):
    js = page.evaluate
    size = js("""names=>Object.fromEntries(names.map(n=>{
      const k=sim.furniture.kinds.get(n),box=fine=>{const g=sim.shapeOf(k,fine),p=g.attributes.position,s=g.attributes.part;let t=0;for(let i=0;i<p.count;i++)if(s.getX(i)!==4)t=Math.max(t,p.getY(i));return t};
      return [n,[box(true),k.near?box(false):box(true),k.wall[2]*k.scale,k.scale]]}))""", list(REAL))
    for name, (fine, plain, wall, scale) in size.items():
        assert 1 <= fine / REAL[name] < 1.25, ('the size of a', name, fine, REAL[name])
        assert abs(fine - plain) < .06 * fine + .03, ('it grows or shrinks with distance', name, fine, plain)
        assert wall < fine * 1.1, ('its wall is higher than it is', name, wall, fine)
    # One mesh holds everything, and all of it has the ground under it.
    r = js("""()=>{
      const {furniture:f,loose,locations,forest,bears}=sim,d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),count={};
      for(const i of f.items)count[i.k.name]=(count[i.k.name]??0)+1;
      const rings=[[39.5,-51.1,4.2],[-1.2,-37.4,3.4],[-24.9,22.1,2.4],[56.9,-50.8,3.6],[-70.7,-51,2.6],[-121.2,-24.6,2.2],[103.5,2,3.4],[139.4,136.4,2.6],
        [128.6,-119,5.4],[-72.9,145.4,3.2],[-15.6,136.6,3],[195.6,-14,3],[134.9,-67.6,2.9],[268.5,-17.5,2.8],[303.5,-38,2.6],[351.4,1,3.4],[91.6,-329.2,2],[443.8,-427.9,5]];
      const own=i=>{const h=i.wall?.h;if(i.wall)i.wall.h=-99;const b=sim.isBlocked(i.x,i.z,.3);if(i.wall)i.wall.h=h;return b};
      return {count,loose:loose.length,
        green:loose.filter(i=>Math.abs(i.x)<32&&i.z>-52&&i.z<68).map(i=>i.k.name),
        onWay:loose.filter(i=>sim.onWay(i.x,i.z,.45)).map(i=>[i.k.name,i.x,i.z]),
        blocked:loose.filter(own).map(i=>[i.k.name,i.x,i.z]),
        // Poles and boxes at the kerb of a street belong on its pavement.
        ways:f.items.filter(i=>i.k.wall&&!['lamp','bench','bollard','parasol','irontable','ironchair','busstop','stop','signal','meter','newsbox','planter','mailbox','flexpost'].includes(i.k.name)&&sim.onWay(i.x,i.z,-.05)).map(i=>[i.k.name,i.x,i.z]),
        trunks:loose.filter(i=>forest.some(t=>d(t,i)<1.1)).length,
        ring:f.items.filter(i=>i.k.wall&&rings.some(([x,z,r])=>Math.hypot(i.x-x,i.z-z)<r)).map(i=>[i.k.name,i.x,i.z]),
        doors:f.items.filter(i=>!['lamp','bench','manhole'].includes(i.k.name)&&sim.doors.some(e=>d(e,i)<1)).map(i=>[i.k.name,i.x,i.z]),
        start:loose.filter(i=>Math.abs(i.z)<3.4&&i.x>-19&&i.x<18).length,
        draws:f.mesh.isBatchedMesh}}""")
    print('Furniture', r['count'])
    assert r['loose'] >= 38 and r['green'].count('adirondack') >= 14 and r['green'].count('netchair') >= 10, r
    assert not (r['onWay'] or r['blocked'] or r['ways'] or r['trunks'] or r['ring'] or r['doors'] or r['start']), r
    for name, least in dict(bench=140, lamp=350, bins=18, phone=40, hydrant=18, stand=20, picnic=15, signal=40, meter=10, mailbox=1).items():
        assert r['count'].get(name, 0) >= least, (name, r['count'])
    # Nothing stands in the way: the routes between the places of the Main Green are what they were.
    js("()=>{sim.crowd.off=false;sim.teleport(4.6,0,Math.PI/2,0);for(let i=0;i<30;i++)sim.update()}")
    people = js("""()=>sim.people.filter(p=>p.shown&&p.seat).map(p=>{
      const s=p.look.scale,hip=p.y+sim.HIP*s*Math.cos(p.tilt)-p.seat.h,back=-Math.sin(p.tilt)*sim.HIP*s,at=Math.hypot(p.x-Math.sin(p.yaw)*back-p.seat.x,p.z-Math.cos(p.yaw)*back-p.seat.z);
      // The sole of the first foot: thigh .375 and shin .485 of a person of scale 1.
      const a=p.leg[0]+p.tilt,b=a+p.knee[0],foot=p.y+s*(sim.HIP*Math.cos(p.tilt)-.375*Math.cos(a)-.485*Math.cos(b));
      return {kind:p.seat.item?.k.name,hip,at,foot,lean:p.tilt,twice:sim.people.filter(o=>o.seat===p.seat).length}})""")
    kinds = {p['kind'] for p in people}
    assert {'adirondack', 'netchair', 'bench'} <= kinds, kinds
    for p in people:
        assert .02 < p['hip'] < .13 and p['at'] < .12 and -.12 < p['foot'] < .2 and p['twice'] == 1, p
        assert (p['lean'] < -.2) == (p['kind'] == 'adirondack'), p
    # Winter: snow on the seats, and fewer people who sit out in it.
    out = js("()=>sim.people.filter(p=>p.shown&&p.seat?.item?.loose).length")
    cold = js("()=>{sim.state.season='Winter';sim.applyWeather();for(let i=0;i<5;i++)sim.update();return sim.people.filter(p=>p.shown&&p.seat?.item?.loose).length}")
    assert cold < out, (cold, out)
    js("()=>{sim.state.season='Fall';sim.applyWeather();sim.update()}")
    # Events and runs have the green to themselves.
    before = js("()=>sim.loose.map(i=>[i.x,i.z])")
    state = """()=>({away:sim.loose.filter(i=>i.away).length,all:sim.loose.length,drawn:sim.loose.filter(i=>sim.furniture.mesh.getVisibleAt(i.id)).length,walls:sim.loose.filter(i=>i.wall&&i.wall.h>0).length,
      sitting:sim.people.filter(p=>p.shown&&p.seat?.item?.loose).length})"""
    for event in (3, 4, 5, 0, 2):
        js("i=>{sim.beginEvent(i);for(let k=0;k<3;k++)sim.update()}", event)
        s = js(state)
        assert s['away'] == s['all'] and not s['drawn'] and not s['walls'] and not s['sitting'], (event, s)
        js("()=>{sim.closePanel?.();sim.endActivity();for(let k=0;k<3;k++)sim.update()}")
        s = js(state)
        assert s['away'] <= 1 and s['walls'] >= s['all'] - 1, (event, s)
    js("()=>{sim.teleport(4.6,0,Math.PI/2,0);for(let k=0;k<3;k++)sim.update()}")
    assert js(state)['away'] == 0 and before == js("()=>sim.loose.map(i=>[i.x,i.z])"), 'the chairs come back where they were'
    # Bruno pushes an empty chair over the grass, a bicycle knocks it away, and neither gets it onto a walk.
    js("()=>{sim.crowd.off=true}")
    for mode, least, most in ((0, .6, 9), (1, 1.5, 16)):
        moved = js("""([mode])=>{
          const i=sim.loose.find(i=>i.k.name==='adirondack'&&sim.seatFree(i.seats[0])&&Math.hypot(i.x+1.2,i.z-9.4)<14&&!i.pushed);i.pushed=true;
          const x=i.x,z=i.z,a=Math.atan2(x-4,z-0),far=mode?9:2.2;sim.teleport(x-Math.sin(a)*far,z-Math.cos(a)*far,a+Math.PI,mode);
          Object.assign(sim.player,{x:x-Math.sin(a)*far,z:z-Math.cos(a)*far,facing:a+Math.PI});sim.state.yaw=a+Math.PI;
          sim.keys.add('KeyW');if(mode)sim.keys.add('ShiftLeft');for(let k=0;k<(mode?110:70);k++){sim.walk(1/60);sim.state.time+=1/60;sim.tendChairs(1/60)}sim.keys.clear();
          for(let k=0;k<90;k++){sim.state.time+=1/60;sim.tendChairs(1/60)}
          const w=i.wall,q={d:Math.hypot(i.x-x,i.z-z),way:sim.onWay(i.x,i.z,.3),wall:Math.hypot(w.x-i.x,w.z-i.z),seat:Math.hypot(i.seats[0].x-i.x,i.seats[0].z-i.z),still:!i.vx&&!i.vz,hit:sim.wallsAt(i.x,i.z).includes(w)};
          sim.setMode(0,true);return q}""", [mode])
        assert least < moved['d'] < most and not moved['way'] and moved['wall'] < .01 and moved['seat'] < .2 and moved['still'] and moved['hit'], (mode, moved)
    assert not errors, errors
    print('Furniture sizes, places, people, winter, events and pushed chairs passed')

# Beside a free seat of a kind, on foot, with the prompt up to date.
NEAR = """([kind,n=0])=>{
  const spot=s=>[0,1.2,-1.2,1.6,-1.6].map(a=>[s.x+Math.sin(s.yaw+a)*1.2,s.z+Math.cos(s.yaw+a)*1.2]).find(([x,z])=>!sim.isBlocked(x,z,.53));
  const s=sim.crowd.seats.filter(s=>s.item.k.name===kind&&sim.seatFree(s)&&spot(s)&&!sim.locations.some(p=>Math.hypot(p.x-s.x,p.z-s.z)<p.radius+2))[n],[x,z]=spot(s);
  window.seat=s;sim.teleport(s.x,s.z,s.yaw,0);Object.assign(sim.player,{x,z,facing:Math.atan2(x-s.x,z-s.z)});sim.state.first=false;sim.update();sim.step(.05);return document.getElementById('action').textContent.trim()}"""
AT = "()=>({sit:!!sim.state.sit,d:Math.hypot(sim.player.x-seat.x,sim.player.z-seat.z),blocked:sim.isBlocked(sim.player.x,sim.player.z,.5,0),text:document.getElementById('action').textContent.trim(),yaw:sim.state.yaw,free:sim.seatFree(seat),hip:sim.bruno.body.position.y})"

def sitting(page, errors):
    js = page.evaluate
    js("()=>{sim.update()}")
    # The keyboard, on every kind of seat. Moving gets him up in a free place, and turning the view doesn't.
    for kind in ('adirondack', 'netchair', 'ironchair', 'bench', 'picnic'):
        assert js(NEAR, [kind]) == 'Sit F', (kind, js(AT))
        page.keyboard.press('f')
        js("()=>{sim.step(.6);sim.update()}")
        a = js(AT)
        assert a['sit'] and a['d'] < .1 and a['text'] == 'Stand up F' and not a['free'], (kind, a)
        page.keyboard.down('ArrowLeft')
        js("()=>sim.step(.4)")
        page.keyboard.up('ArrowLeft')
        b = js(AT)
        assert b['sit'] and abs(b['yaw'] - a['yaw']) > .3, ('the view turns while he sits', kind, a, b)
        page.keyboard.down('w')
        js("()=>sim.step(.1)")
        page.keyboard.up('w')
        c = js(AT)
        assert not c['sit'] and c['d'] > .6 and not c['blocked'] and c['free'], ('he gets up', kind, c)
    # The key again, a jump, another way of travelling, a trip and an event all end it.
    for end in ("sim.interact()", "sim.hopUp()", "sim.setMode(1)", "sim.travel?sim.teleport(150,-2,0,0):0", "sim.beginEvent(3)"):
        js(NEAR, ['adirondack'])
        js("()=>{sim.interact();sim.step(.6)}")
        assert js(AT)['sit'], end
        js("()=>{%s;sim.step(.1);sim.update()}" % end)
        a = js("()=>({sit:sim.state.sit,free:sim.crowd.seats.every(s=>s.by!==sim.state.sit||!s.by)})")
        assert not a['sit'] and a['free'], (end, a)
        js("()=>{if(sim.state.activity)sim.endActivity();sim.setMode(0,true);sim.teleport(4.6,0,Math.PI/2,0);for(let k=0;k<3;k++)sim.update()}")
    # The gamepad: X sits, the stick gets up.
    press = gamepad(js)
    js("()=>sim.inputKind('gamepad')")
    text = js(NEAR, ['adirondack'])
    assert text == 'Sit X', (text, js("()=>[sim.state.near?.name,sim.state.classmate?.name,sim.state.hail,sim.state.input,sim.state.mode,sim.state.panel,sim.player.y,sim.player.x,sim.player.z,seat.x,seat.z,seat.gone]"))
    press(2)
    js("()=>{sim.step(.6);sim.update()}")
    a = js(AT)
    assert a['sit'] and a['text'] == 'Stand up X', a
    js("()=>{pad.axes[1]=-1;sim.pollPad();sim.step(.1);pad.axes[1]=0;sim.pollPad()}")
    assert not js(AT)['sit'], 'the stick gets him up'
    # He leans back in the low chair and sits up on a bench, and with motion off he is there at once.
    js("()=>{sim.prefs.motion=false}")
    lean = {}
    for kind in ('adirondack', 'bench'):
        js(NEAR, [kind])
        js("()=>{sim.interact();sim.step(.05);sim.update()}")
        lean[kind] = js("()=>[sim.bruno.body.rotation.x,sim.bruno.body.position.y,sim.bruno.legs[0].rotation.x]")
        js("()=>{sim.standUp();sim.update()}")
    assert lean['adirondack'][0] > .25 > .15 > lean['bench'][0] and lean['adirondack'][1] < lean['bench'][1] and min(v[2] for v in lean.values()) > 1, lean
    assert js("()=>Math.abs(sim.bruno.body.position.y)<.05"), 'he stands again'
    assert not errors, errors
    print('Sitting down and getting up by keyboard and gamepad passed')

def touch(b):
    page, errors = test_page(b, 390, 844)
    js = page.evaluate
    cdp = page.context.new_cdp_session(page)
    cdp.send('Emulation.setTouchEmulationEnabled', {'enabled': True, 'maxTouchPoints': 5})
    def tap():
        box = page.locator('#sitDown').bounding_box()
        at = {'x': box['x'] + box['width'] / 2, 'y': box['y'] + box['height'] / 2, 'id': 0}
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [at]})
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        page.wait_for_timeout(120)
    js("()=>{sim.inputKind('touch');sim.update()}")
    assert js(NEAR, ['adirondack']) == 'Sit'
    box = page.locator('#sitDown').bounding_box()
    assert box['height'] >= 36 and box['x'] >= 0 and box['x'] + box['width'] <= 390, box
    tap()
    js("()=>{sim.step(.6);sim.update()}")
    a = js(AT)
    assert a['sit'] and a['text'] == 'Stand up', a
    tap()
    js("()=>{sim.step(.1);sim.update()}")
    assert not js(AT)['sit'] and not errors, errors
    print('Sitting down by touch passed')

if __name__ == '__main__':
    with sync_playwright() as p:
        for check in (lambda b: run(*test_page(b)), lambda b: sitting(*test_page(b)), touch):
            b = browser(p)  # A single-process browser holds one context.
            check(b)
            b.close()
