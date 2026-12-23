"""Exercise the room relay and browser protocol without a network listener."""
import sys
from pathlib import Path
import json
import math
from preview import GREEN, browser, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from serve import Campus, FIELDS, MARGIN, LOOKS, MODES, ROOM_LIMIT, shared_page

def state(c, i=0, **kwargs):
    return dict(dict(id="%024x" % i,room=c.key,x=1,y=0,z=0,a=0,speed=0,mode=0), **kwargs)

def check(c):
    def reject(data):
        try:
            c.update(data, now=1)
        except ValueError:
            return
        raise AssertionError("Accepted malformed peer state")
    for data in [None, {}, state(c,x=float("nan")), state(c,x=-731), state(c,mode=MODES),
                 state(c,id="invalid"),state(c,look=LOOKS),state(c,look=True),state(c,room="bad"),state(c,mode=2.7)]:
        reject(data)
    for i in range(8):
        result=c.update(state(c,i),now=1)
        assert result["slot"]==i and len(result["peers"])==i
    reject(state(c,9))
    c.update(state(c,1,leave=True),now=1)
    assert c.update(state(c,9),now=2)["slot"]==1
    assert c.update(state(c,9),now=8)["peers"]==[]
    print("Position validation, room limit, leave and expiry passed")

def run(b):
    c=Campus()
    doc=shared_page(c)
    context=b.new_context(viewport=dict(width=760,height=560))
    errors=[]
    crowd=dict(on=False,turned=0)
    def handler(route):
        if route.request.url.endswith('/campus'):
            data=route.request.post_data_json
            if crowd['on'] and data.get('id') not in c.peers and not data.get('leave'):
                # As serve.py answers a fourth new bear from one device.
                crowd['turned']+=1
                route.fulfill(status=409,content_type='application/json',body='{"error":"Each device can bring three bears."}')
                return
            result=c.update(data)
            route.fulfill(status=200,content_type='application/json',body=json.dumps(result))
        elif route.request.url=='http://127.0.0.1:8176/':
            route.fulfill(status=200,content_type='text/html',body=doc)
        else:
            route.abort()
    context.route('**/*',handler)
    def new():
        page=context.new_page()
        page.set_default_timeout(12000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:m.type=='error' and m.text.startswith('Frame error') and errors.append(m.text))
        page.goto('http://127.0.0.1:8176/'+GREEN)
        page.wait_for_selector('#loading',state='hidden')
        page.keyboard.press('t')
        page.click('#join')
        page.wait_for_function("()=>document.getElementById('identity').textContent.includes('Bear')")
        return page
    a=new()
    d=new()
    print('Joined',a.inner_text('#identity'),d.inner_text('#identity'))
    a.wait_for_selector('[data-peer]')
    assert a.inner_text('#friendCount')=='2'
    a.click('#wave')
    a.keyboard.press('3')
    a.keyboard.down('w')
    a.wait_for_timeout(900)
    a.keyboard.up('w')
    d.keyboard.press('Escape')
    d.keyboard.press('m')
    legend=d.evaluate("[...document.querySelectorAll('.mapLegend li')].map(l=>l.textContent)")
    assert legend[-2:]==['Friends','You'],legend
    d.keyboard.press('Escape')
    d.keyboard.press('t')
    d.click('[data-peer]')
    # Until both bears' positions, the cart's included, have reached the host (up to about three seconds).
    for _ in range(60):
        positions=list(c.peers.values())
        if len(positions)==2 and any(peer['mode']==2 for _,peer,_ in positions):break
        d.wait_for_timeout(50)
    print('Shared',len(positions),'positions')
    assert len(positions)==2
    assert any(peer['mode']==2 for _,peer,_ in positions),positions
    assert not errors, errors
    # Progress saved in one tab reaches the other open tab.
    a.evaluate("localStorage.setItem('brunos-brown-v1',JSON.stringify({...JSON.parse(localStorage.getItem('brunos-brown-v1')||'{}'),bears:['bear0','bear1']}))")
    for _ in range(20):  # The event is queued behind the other tab's frames.
        d.wait_for_timeout(250)
        d.keyboard.press('j')
        stats=d.inner_text('.stats')
        d.keyboard.press('Escape')
        if '2 / 4' in stats:break
    assert '2 / 4' in stats,stats
    print('Progress shared between tabs')
    d.keyboard.press('t')
    d.click('#leave')
    a.wait_for_function("()=>document.getElementById('friendCount').textContent==='1'")
    assert len(c.peers)==1
    assert not errors, errors
    print('Two-page join, meet up, movement and leave passed')
    # Turned away by the host: the game says why, leaves the group and doesn't keep trying.
    crowd['on']=True
    e=context.new_page()
    e.set_default_timeout(12000)
    e.on('pageerror',lambda x:errors.append(str(x)))
    e.goto('http://127.0.0.1:8176/'+GREEN)
    e.wait_for_selector('#loading',state='hidden')
    e.keyboard.press('t')
    e.click('#join')
    e.wait_for_function("()=>document.getElementById('notice').textContent.startsWith('Each device can bring three bears')")
    e.wait_for_timeout(1500)
    assert crowd['turned']==1 and e.locator('#join').is_visible() and len(c.peers)==1,(crowd,len(c.peers))
    assert not errors, errors
    print('A fourth bear from one device is told why and stops trying')

def limits(b):
    """serve.py accepts exactly what the game can send: FIELDS, MODES and ROOM_LIMIT against the running game."""
    from sim import test_page
    page,errors=test_page(b)
    js=page.evaluate
    w,cap,modes=js("[sim.world,sim.speedCap,sim.rides.length]")
    assert FIELDS=={"x":(w["minX"]-MARGIN,w["maxX"]+MARGIN),"y":(0,w["glideMax"]+MARGIN),"z":(w["minZ"]-MARGIN,w["maxZ"]+MARGIN),
                    "a":(-math.pi-MARGIN,math.pi+MARGIN),"speed":(0,cap+MARGIN)},(FIELDS,w,cap)
    # Another bear shows in the first-person view, and in its own clothes rather than Bruno's.
    js("()=>{sim.prefs.eyes=true;sim.prefs.look='boater,,scarf,';sim.render()}")
    mine=js("sim.myState()")
    seen="""p=>{sim.party.joined=true;sim.syncPeers({slot:0,peers:[{slot:1,x:3,y:0,z:4,a:0,speed:0,mode:0,...p}]});sim.peerMotion(.1);
        const {body,cap}=sim.party.others.get(1),on=[];body.traverse(o=>{if(/^wear/.test(o.name)&&o.visible)on.push(o.userData.is)});
        return [body.visible,cap.visible,on.sort().join()]}"""
    assert mine["look"]==2+16 and mine["look"]<LOOKS,mine
    assert js(seen,dict(look=0))==[True,False,""] and js(seen,dict(look=1+4+128))==[True,False,"beanie,cape,shades"],js(seen,dict(look=133))
    assert js(seen,dict(look=133,cap=True))==[True,True,"cape,shades"] and js(seen,dict(look="x"))==[True,False,""]
    js("()=>{sim.syncPeers({slot:0,peers:[]});sim.party.joined=false;sim.prefs.eyes=false;sim.prefs.look=',,,';sim.render()}")
    assert modes==MODES and js("[7,8].map(s=>sim.cleanPeers({slot:s,peers:[]}).slot)")==[ROOM_LIMIT-1,None]
    # Nothing passes the edges, and a glider climbs no higher than the relay accepts.
    assert js("w=>[[w.maxX+.05,0],[w.minX-.05,0],[0,w.maxZ+.05],[0,w.minZ-.05]].every(([x,z])=>sim.isBlocked(x,z))",w)
    top=js("""()=>{
        sim.teleport(0,40,0,3);sim.player.y=sim.world.glideMax-1;sim.state.liftTo=0;
        sim.keys.add('Space');sim.step(1);sim.keys.clear();return sim.player.y}""")
    assert top==w["glideMax"],top
    # Bruno's own position, before myState() fits it to the limits.
    sent=("({x:sim.player.x,y:sim.player.y,z:sim.player.z,a:Math.atan2(Math.sin(sim.player.facing),Math.cos(sim.player.facing)),"
          "mode:sim.state.mode,speed:Math.min(sim.speedCap,sim.player.speed)})")
    c=Campus()
    c.update(state(c,**js(sent)),now=1)
    # Meet up with friends reported far past the edges: the game lands inside, in a state the relay accepts.
    for peer,spot in ((dict(mode=3,x=1e9,y=1e9,z=1e9,a=-math.pi/4,speed=1e9),(w["maxX"],w["glideMax"],w["maxZ"],3)),
                      (dict(mode=0,x=-1e9,y=0,z=-1e9,a=3*math.pi/4,speed=0),None)):
        js("p=>{sim.party.joined=true;sim.syncPeers({slot:0,peers:[{slot:1,...p}]})}",peer)
        page.keyboard.press('t')
        page.click('[data-peer]',timeout=5000)
        at=js(sent)
        assert spot is None or (at["x"],at["y"],at["z"],at["mode"])==spot,at
        assert w["minX"]<=at["x"]<=w["maxX"] and w["minZ"]<=at["z"]<=w["maxZ"] and at["mode"]==peer["mode"],at
        c.update(state(c,**at),now=1)
        js("sim.step(1)")
        c.update(state(c,**js(sent)),now=1)
    # A fall into the river takes Bruno below the ground. The host accepts every position he shares on the way,
    # because three refusals in a row would put him out of the group.
    low,shared=js("""()=>{
        const {player,state}=sim,shared=[];let low=0,x=-480;while(!sim.inRiver(x,-55))x-=.5;
        sim.crowd.off=false;sim.teleport(x+8,-55,Math.PI/2);sim.setMode(3,true);Object.assign(player,{x:x-5,z:-55,y:6});state.liftTo=0;sim.setMode(0);
        for(let i=0;i<900;i++){sim.step(1/60);low=Math.min(low,player.y);if(i%8===0)shared.push(sim.myState())}
        sim.crowd.off=true;return [low,shared]}""")
    assert low<-1 and shared[-1]["mode"]==0,(low,shared[-1])
    for i,s in enumerate(shared):c.update(state(c,**s),now=2+i*.135)
    print('Accepted every position from a fall into the river, down to %.1f m'%low)
    # The list of friends is drawn again when one joins or gets busy. The focus stays on the same friend, or goes to Wave.
    peers=lambda *list:js("l=>sim.syncPeers({slot:0,peers:l.map(([slot,busy])=>({slot,busy,x:5,y:0,z:5,a:0,mode:0,speed:0}))})",list)
    focus=lambda:js("document.activeElement.dataset.peer||document.activeElement.id")
    peers([1,False],[2,False]);page.keyboard.press('t');page.focus('[data-peer="2"]')
    peers([1,False],[2,False],[3,False]);assert page.locator('[data-peer]').count()==3 and focus()=='2',focus()
    peers([1,False],[2,True],[3,False]);assert page.is_disabled('[data-peer="2"]') and focus()=='wave',focus()
    page.keyboard.press('Escape')
    js("sim.syncPeers({slot:null,peers:[]});sim.party.joined=false")
    assert not errors,errors
    print('Relay limits match the game: bounds, glide ceiling, modes, seats and meet-up')

if __name__=='__main__':
    check(Campus())
    with sync_playwright() as p:
        b=browser(p)
        run(b)
        b.close()
        b=browser(p)
        limits(b)
        b.close()
