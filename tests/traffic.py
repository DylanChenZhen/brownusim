"""Cars, vans, buses and cyclists on the real streets: long drives, meetings with Bruno, and where there is no traffic."""
from sim import test_page, browser, sync_playwright

SETUP="""()=>{
    const {state,player,crowd,traffic}=sim;
    crowd.off=false;
    window.step=(seconds,each)=>{
        for(let i=0;i<seconds*60;i++){
            state.time+=1/60;sim.walk(1/60);sim.walkStudents(1/60);sim.moveTraffic(1/60);sim.moveCrowd(1/60);
            if(each?.(i))return i/60;
        }
        return seconds;
    };
    const streets=sim.roads.filter(r=>'pstru'.includes(r.k));
    // How far a point is from the edge of the nearest road (negative on it), and which piece of road that is.
    window.toRoad=(x,z)=>{
        let best={d:Infinity};
        for(const r of streets){const p=r.p;for(let i=0;i<p.length-2;i+=2){
            const X=p[i],Z=p[i+1],u=p[i+2]-X,v=p[i+3]-Z,q=Math.max(0,Math.min(1,((x-X)*u+(z-Z)*v)/(u*u+v*v||1))),d=Math.hypot(X+u*q-x,Z+v*q-z)-r.w/2;
            if(d<best.d)best={d,r,u:u/Math.hypot(u,v),v:v/Math.hypot(u,v),x:X+u*q,z:Z+v*q};
        }}
        return best;
    };
    // Bruno beside a street, not on it.
    window.beside=(x,z)=>{
        for(let r=0;r<60;r+=2)for(let k=0;k<24;k++){
            const X=x+r*Math.sin(k*Math.PI/12),Z=z+r*Math.cos(k*Math.PI/12);
            if(toRoad(X,Z).d>2.5&&!sim.isBlocked(X,Z,1,0)){sim.teleport(X,Z,0);player.x=X;player.z=Z;return true}
        }
    };
    // A car on its way along a street, with room ahead of it.
    window.coming=speed=>{let found;step(90,()=>found=traffic.cars.find(c=>c.kind<2&&c.v>speed&&c.s>8&&c.segs[c.i].lane&&c.segs[c.i].len-c.s>45&&Math.hypot(c.x-player.x,c.z-player.z)<170
        &&!traffic.cars.some(o=>o!==c&&(o.x-c.x)*c.dx+(o.z-c.z)*c.dz>0&&Math.hypot(o.x-c.x,o.z-c.z)<40)));return found};
    // Bruno appears on foot `gap` metres in front of its bumper.
    window.stepOut=(c,gap)=>{sim.setMode(0,true);const d=c.len/2+gap;Object.assign(player,{x:c.x+c.dx*d,z:c.z+c.dz*d,y:0,vY:0,ground:true})};
}"""

DRIVE="""([x,z,hour,seconds])=>{
    const t=sim.traffic,{state,people}=sim,out={overlaps:0,offRoad:0,broken:0,parked:0,people:0,wrongWay:0,left:0,wheels:0,near:0,longest:0,speed:0,seen:0};
    state.hour=hour;beside(x,z);step(2);let known=new Set(t.cars);
    step(seconds,i=>{
        for(const c of t.cars)if(!known.has(c)){known.add(c);if(Math.hypot(c.x-sim.player.x,c.z-sim.player.z)<50)out.near++}
        if(i%10)return;
        t.cars.forEach((c,a)=>{
            if(![c.x,c.z,c.v,c.dx,c.dz,...c.m.elements].every(Number.isFinite))out.broken++;
            for(const o of t.cars.slice(a+1))if(sim.boxesTouch(c,o))out.overlaps++;
            for(const p of t.parked)if(Math.abs(p.x-c.x)<9&&Math.abs(p.z-c.z)<9&&sim.boxesTouch(c,{x:p.x,z:p.z,dx:p.dx,dz:p.dz,len:p.k.len-.3,w:p.k.w-.3}))out.parked++;
            out.speed+=c.v;out.seen++;out.longest=Math.max(out.longest,c.stuck);
            if(i%60||c.v<1)return;
            if(c.kind!==4)for(const p of people)if(p.shown&&!p.cycle&&!p.fall){const u=p.x-c.x,v=p.z-c.z;if(Math.abs(u*c.dx+v*c.dz)<c.len/2-.15&&Math.abs(v*c.dx-u*c.dz)<c.w/2-.15)out.people++}
            const q=toRoad(c.x,c.z),e=c.m.elements;
            if(q.d>.2)out.offRoad++;
            // Front and rear axle rest on the street.
            for(const s of [-1,1]){const a=s*c.k.wb/2,X=e[12]+e[8]*a,Z=e[14]+e[10]*a;if(Math.abs(e[13]+e[9]*a-.065-sim.elevation(X,Z))>.3)out.wheels++}
            // On one lane of a straight piece: with the arrows, and right of the middle where both ways are open.
            const lane=c.segs[c.i];if(!lane.lane||c.s<9||lane.len-c.s<9||q.d>-1)return;
            const along=q.u*c.dx+q.v*c.dz;if(Math.abs(along)<.97)return;
            if(q.r.one&&along*Math.sign(q.r.one)<0)out.wrongWay++;
            if(!q.r.one&&(c.x-q.x)*-c.dz+(c.z-q.z)*c.dx<.2)out.left++;
        });
    });
    out.speed/=out.seen;out.cars=t.cars.length;return out}"""

def run(page, errors):
    js=page.evaluate
    js(SETUP)
    # Two minutes in each of four neighbourhoods. Vehicles never overlap, leave the road, clip parked cars or people, or
    # lose touch with the slope; they keep right, follow one-way streets, appear at a distance, and traffic keeps moving.
    for spot in ((235,-150,15.5,120),(340,400,9,120),(-250,-120,12,120),(20,-560,17,120)):
        d=js(DRIVE,spot)
        assert 20<=d['cars']<=40,(spot,d)
        assert d['overlaps']==d['broken']==d['offRoad']==d['wrongWay']==d['near']==0,(spot,d)
        assert d['parked']<=4 and d['people']<=2 and d['wheels']<=d['seen']*.001 and d['left']<=d['seen']*.001,(spot,d)
        assert d['longest']<60 and d['speed']>3,(spot,d)
    # At night there is less of it, with lights on, in a few instanced draws.
    night=js("()=>{sim.state.hour=2;beside(235,-150);step(60);const t=sim.traffic,on=[...sim.fleet.map(k=>k.mesh),t.shades,t.lamps,t.beams].filter(m=>m.visible);return [t.cars.length,t.lamps.visible,t.beams.visible,on.length,on.every(m=>m.isInstancedMesh)]}")
    assert night[0]<=14 and night[1:3]==[True,True] and night[3]<=8 and night[4],night
    js("()=>{sim.state.hour=12}")
    # Parked cars are solid, and stand clear of walls, crossings and each other.
    parked=js("""()=>{beside(330,60);step(1);const p=sim.traffic.parked;let bad=0,touch=0;
        for(const c of p){if(!sim.isBlocked(c.x,c.z,.3,0))bad++;for(const w of sim.wallsAt(c.x,c.z))if(!w.car&&w.h>.5&&!w.poly&&c.x>w.l&&c.x<w.r&&c.z>w.n&&c.z<w.s)bad++}
        for(const w of sim.walks)if(w.k==='x')for(let i=0;i<w.p.length;i+=2)for(const c of p)if(Math.hypot(c.x-w.p[i],c.z-w.p[i+1])<2)bad++;
        p.forEach((c,i)=>{for(const o of p.slice(i+1))if(sim.boxesTouch({...c,len:c.k.len,w:c.k.w},{...o,len:o.k.len,w:o.k.w}))touch++});
        return [p.length,bad,touch]}""")
    assert parked[0]>60 and parked[1:]==[0,0],parked
    # A driver who sees Bruno in time stops for him, and drives on once he has gone and nobody else is crossing.
    stops=js("""()=>{beside(235,-190);const c=coming(7);if(!c)return 'no car';stepOut(c,24);let hit=false;
        step(9,()=>{hit||=!!sim.player.fall});const v=c.v,gap=Math.hypot(sim.player.x-c.x,sim.player.z-c.z)-c.len/2;
        beside(sim.player.x,sim.player.z);const x=c.x,z=c.z;step(20,()=>Math.hypot(c.x-x,c.z-z)>8);return [hit,v<.3,gap>.5&&gap<9,Math.hypot(c.x-x,c.z-z)>8]}""")
    assert stops==[False,True,True,True],stops
    # One who can't sends him flying. He gets up on open ground, the car waits, and no one is hurt.
    hit=js("""()=>{beside(235,-190);const c=coming(8);if(!c)return 'no car';stepOut(c,3.5);const {player}=sim,x=player.x,z=player.z;
        const t=step(3,()=>player.fall),shocked=c.calm>sim.state.time;let top=0;const up=step(10,()=>{if(player.fall)top=Math.max(top,player.fall.h);return !player.fall});
        return [t<1.5,shocked,top>1.8,Math.hypot(player.x-x,player.z-z)>5,up<7,sim.isBlocked(player.x,player.z,.45,player.y+.4),player.y<=1.7]}""")
    assert hit==[True,True,True,True,True,False,True],hit
    # Bruno's bike against a parked car: he is thrown, the car rocks and its alarm goes off. A walk into it is no crash.
    bump=js("""()=>{const {player,state,traffic}=sim,out=[];sim.keys.clear();beside(330,60);step(1);
        const free=(c,d)=>{for(let q=c.len/2||2.4;q<d;q+=.5)if(sim.isBlocked(c.x-c.dx*(q+1.2),c.z-c.dz*(q+1.2),.7,0))return false;return true};
        for(const [mode,run] of [[1,18],[0,3]]){
            const c=traffic.parked.filter(c=>c.kind<2).find(c=>free(c,16));if(!c)return 'no free car';
            sim.setMode(mode,true);Object.assign(player,{x:c.x-c.dx*(mode?14:5),z:c.z-c.dz*(mode?14:5),y:0,ground:true});state.yaw=player.facing=Math.atan2(-c.dx,-c.dz);player.forward=run;
            for(const w of sim.people)if(w.shown&&Math.hypot(w.x-player.x,w.z-player.z)<20)w.shown=false;
            sim.keys.add('KeyW');if(mode)sim.keys.add('ShiftLeft');step(3,()=>player.fall);sim.keys.clear();
            out.push([!!player.fall,!!c.rock,c.alarm>state.time]);step(8,()=>!player.fall);out.push(!player.fall&&!sim.blockedFor(mode,player.x,player.z,player.y,true));
        }
        return out}""")
    assert bump==[[True,True,True],True,[False,False,False],True],bump
    # A cyclist can be knocked off, walks back and rides on.
    cyclist=js("""()=>{beside(235,-190);let c;step(180,()=>c=sim.traffic.cars.find(c=>c.rider&&c.v>1&&Math.hypot(c.x-sim.player.x,c.z-sim.player.z)<60));if(!c)return 'no cyclist';
        const p=c.rider;sim.startFall(p,3,3,2,4);step(.2);const off=!!p.fall,stands=c.v===0;const t=step(20,()=>!p.fall&&!p.back);step(4);
        return [off,stands,t<14,c.rider===p,Math.hypot(p.x-c.x,p.z-c.z)<.5]}""")
    assert cyclist==[True]*5,cyclist
    # The streets are empty and open in events, rooms and on the tour. With motion off only parked cars remain.
    empty=js("""()=>{const t=sim.traffic,{prefs,player}=sim,out=[],solid=()=>t.parked.some(c=>c.wall.h>0),drawn=()=>[...sim.fleet.map(k=>k.mesh),t.shades,t.lamps,t.beams].some(m=>m.visible);
        beside(235,-190);step(2);out.push([t.cars.length>9,solid(),drawn()]);
        for(const go of [()=>sim.beginEvent(3),()=>sim.beginEvent(-1,undefined,'hay'),()=>sim.beginEvent(-2)]){go();step(.2);out.push([t.cars.length>0,solid(),drawn()]);sim.endActivity();beside(235,-190);step(1);out.push([t.cars.length>9,solid(),drawn()])}
        prefs.motion=false;step(1);out.push([t.cars.length>0,solid(),drawn()]);prefs.motion=true;step(1);out.push([t.cars.length>9,solid(),drawn()]);
        return out}""")
    assert empty==[[True]*3]+[[False]*3,[True]*3]*3+[[False,True,True],[True]*3],empty
    assert not errors,errors
    print('Long drives, parked cars, meetings with Bruno and empty streets passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p);run(*test_page(b,csp=True));b.close()
