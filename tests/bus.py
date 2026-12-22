"""Bus rides: hail one, travel on its roof, head for the waypoint, get off on firm ground."""
from sim import test_page, browser, sync_playwright
from traffic import SETUP

RIDE="""()=>{
    const {state,player,traffic}=sim,key=k=>dispatchEvent(new KeyboardEvent('keydown',{code:k,key:k}));
    // The rest of a frame: the bus and, now and then, the prompts.
    window.go=(seconds,each)=>step(seconds,i=>{sim.tickBus(1/60);if(i%6===0)sim.updateLocation();return each?.(i)});
    window.press=k=>{key(k);dispatchEvent(new KeyboardEvent('keyup',{code:k,key:k}))};
    window.meetBus=()=>{
        for(const [x,z] of [[210,60],[330,-100],[-110,120],[330,60],[160,-420],[-300,-100]]){
            beside(x,z);sim.setMode(0,true);let c;
            go(60,()=>c=traffic.cars.find(c=>c.kind===3&&c.v>3&&c.s>4&&c.segs[c.i].lane&&c.segs[c.i].len-c.s>45));
            if(!c)continue;
            // On the pavement a little ahead of it.
            const a=c.len/2+16,w=c.w/2+3;Object.assign(player,{x:c.x+c.dx*a-c.dz*w,z:c.z+c.dz*a+c.dx*w,y:0,vY:0,ground:true});
            state.classmate=state.near=null;return c;
        }
    };
}"""

def run(page,errors):
    js=page.evaluate
    js(SETUP);js(RIDE)
    # Step up to the kerb: the prompt names the key, and F flags the bus down.
    hailed=js("""()=>{const c=meetBus();if(!c)return 'no bus';window.bus=c;
        for(const l of sim.locations)l.radius=Math.min(l.radius,2);go(.1);const text=document.getElementById('action').innerText;press('KeyF');
        const t=go(12,()=>!!sim.state.bus);return {text,on:!!sim.state.bus,t,rides:sim.prefs.stats.buses}}""")
    print('Hailed',hailed)
    assert 'Catch the' in hailed['text'] and hailed['on'] and hailed['rides']==1,hailed
    ride=js("""()=>{const {state,player}=sim;let off=0,far=0,x=player.x,z=player.z,low=9;
        go(1.2);go(25,()=>{const c=state.bus?.c;if(!c)return true;off=Math.max(off,Math.hypot(player.x-c.x,player.z-c.z));low=Math.min(low,player.y);far+=Math.hypot(player.x-x,player.z-z);x=player.x;z=player.z});
        return {off,far,low,on:!!state.bus,falls:!!player.fall,mode:state.mode,text:document.getElementById('action').innerText}}""")
    print('Ride',ride)
    assert ride['on'] and ride['off']<2.5 and ride['low']>2.4 and ride['far']>40 and not ride['falls'] and 'Get off' in ride['text'],ride
    down=js("""()=>{const {state,player}=sim;press('Space');const t=go(30,()=>!state.bus);go(2);
        return {t,off:!state.bus,ground:player.ground,y:player.y,stuck:sim.isBlocked(player.x,player.z,.6),road:toRoad(player.x,player.z).d,text:document.getElementById('action').innerText}}""")
    print('Down',down)
    assert down['off'] and down['road']>0 and down['ground'] and down['y']<.3 and not down['stuck'] and not down['text'],down
    # With a waypoint the driver heads that way: over several rides Bruno ends up closer than he began.
    trips=js("""()=>{const {state,player}=sim,out=[];
        for(let k=0;k<4;k++){const c=meetBus();if(!c)continue;sim.boardBus(c);
            const a=Math.atan2(c.dx,c.dz)+[.5,-.5,.9,-.9][k],at=sim.groundFor(player.x+330*Math.sin(a),player.z+330*Math.cos(a));state.target={id:'far'+k,name:'Far',x:at.x,z:at.z,yaw:0,radius:9,spot:true};
            const d=()=>Math.hypot(player.x-at.x,player.z-at.z),from=d();let best=from;go(75,()=>{best=Math.min(best,d());return !state.bus});out.push([from,best].map(Math.round));state.target=null;if(state.bus)sim.leaveBus();go(1.5)}
        return out}""")
    print('Trips',trips)
    assert len(trips)>=3 and sum(a-b for a,b in trips)/len(trips)>90,trips
    # Changing the way he travels, a jump across the map and an event all end the ride.
    ends=js("""()=>{const {state}=sim,on=()=>{const c=meetBus();sim.boardBus(c);go(1)},out=[];
        on();press('Digit2');out.push(!state.bus&&state.mode===1);on();sim.teleport(0,0,0);out.push(!state.bus&&sim.player.y===0);
        on();sim.beginEvent(0);out.push(!state.bus);sim.endActivity();on();press('Escape');go(30,()=>!state.bus);out.push(!state.bus&&!state.panel);
        // Without motion there is no traffic and nothing to catch.
        sim.prefs.motion=false;for(let i=0;i<3;i++)go(.2);out.push(!sim.busNear());sim.prefs.motion=true;return out}""")
    print('Endings',ends)
    assert all(ends),ends
    assert not errors,errors
    print('Bus rides passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p);run(*test_page(b,csp=True));b.close()
