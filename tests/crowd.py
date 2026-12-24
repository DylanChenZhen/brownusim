"""Passers-by, knockdowns and Bruno's own tumbles."""
from sim import test_page, browser, sync_playwright

SETUP="""()=>{
    const {state,player,crowd,people,walkers}=sim;
    // The streets have their own suite.
    crowd.off=false;sim.traffic.off=true;
    window.run=(seconds,until)=>{
        for(let i=0;i<seconds*60;i++){
            state.time+=1/60;sim.walk(1/60);sim.walkStudents(1/60);sim.moveTraffic(1/60);sim.moveCrowd(1/60);sim.speedKick(1/60);
            if(until?.())return i/60;
        }
        return seconds;
    };
    // Bruno on the wide walk to University Hall, facing it, with nobody else on the path.
    window.scene=(mode=0,gap=9)=>{
        sim.keys.clear();sim.teleport(4.6,0,Math.PI/2,0);
        if(mode)sim.setMode(mode,true);
        state.yaw=player.facing=Math.PI/2;sim.moveCrowd(1/60);
        for(const p of people)if(p.walks&&p.role!=='cycle'){sim.leaveRole(p);p.shown=true;p.fall=null;p.dodge=p.push=0;Object.assign(p,{x:p.x+300,z:60});p.to={x:p.x,z:p.z}}
        const p=walkers[0];Object.assign(p,{x:4.6-gap,z:0,y:0,pace:0,dodge:1e9,brave:true,check:1e9});p.to={x:20,z:0};
        crowd.knocked=0;return p;
    };
}"""

def run(page, errors):
    js=page.evaluate
    js(SETUP)
    # Walkers fill the paths near Bruno, who looks west, and farther ahead of him than behind, clear of walls, and are drawn in a few shared calls.
    js("sim.teleport(4.6,0,Math.PI/2);run(20)")
    busy=js("""()=>{const out=sim.walkers.filter(p=>p.shown);
        return [out.length,out.filter(p=>!p.seat&&sim.isBlocked(p.x,p.z,.12,.38)).length,out.every(p=>Math.hypot(p.x-sim.player.x,p.z-sim.player.z)<(p.x<sim.player.x+20?140:80)),
            [sim.crowd.cast.near,sim.crowd.cast.far,sim.crowd.shades].every(m=>m.isInstancedMesh&&m.visible&&m.count>0)]}""")
    assert busy[0]>=18 and busy[1]<=1 and busy[2:]==[True,True],busy
    night=js("()=>{sim.state.hour=2;const a=sim.walkers.length;sim.teleport(4.6,0,1.57);run(1);sim.teleport(0,-184,0);run(3);const n=sim.walkers.filter(p=>p.shown).length;sim.state.hour=15.5;return [n,a]}")
    assert night[0]<=night[1]*.3,night
    # Walking into someone only makes them stumble. Bruno stays on his feet.
    soft=js("()=>{const p=scene();sim.keys.add('KeyW');run(3,()=>p.push);return [p.push>0,!!p.fall,!!sim.player.fall,sim.crowd.knocked]}")
    assert soft==[True,False,False,0],soft
    # A sprint, a bike and a cart knock them over, harder each time, and they get up where they landed.
    far=[]
    for mode in range(3):
        hit=js("""mode=>{const p=scene(mode,mode?16:9),x=p.x;sim.keys.add('KeyW');sim.keys.add('ShiftLeft');
            run(4,()=>p.fall);const fell=!!p.fall;sim.keys.clear();let top=0;
            const t=run(9,()=>{if(p.fall)top=Math.max(top,p.fall.h);return !p.fall});
            return {fell,far:x-p.x,top,t,up:!p.fall&&p.y===0,knocked:sim.crowd.knocked,clear:!sim.isBlocked(p.x,p.z,.2,.38)}}""",mode)
        assert hit['fell'] and hit['up'] and hit['clear'] and hit['knocked']==1 and 1<hit['t']<7,(mode,hit)
        assert hit['top']>1.05,(mode,hit)
        far.append(hit['far'])
    assert 1<far[0]<min(far[1:]) and max(far)<30,far
    # A bubble right in front of the camera stays small.
    near=js("""()=>{const p=scene(),c=sim.camera;sim.state.time+=5;sim.crowd.said=-9;p.fall=null;sim.keys.add('KeyW');run(3,()=>p.push);sim.keys.clear();run(.4);
        const b=sim.bubbles.find(b=>b.p===p);sim.updateCamera();p.x=c.position.x-1.2;p.z=c.position.z;p.pace=0;p.push=0;sim.moveCrowd(1/60);
        return [b.s.visible,b.s.scale.x/b.s.position.distanceTo(c.position)]}""")
    assert near[0] and near[1]<.9,near
    # A named classmate falls, stands up and returns to the same path without a jump.
    mate=js("""()=>{scene();const s=sim.students[2],at=s.g.position;run(.1);
        sim.teleport(at.x+5,at.z,Math.PI/2);sim.state.yaw=Math.PI/2;s.g.visible=true;sim.keys.add('KeyW');sim.keys.add('ShiftLeft');
        // They walk on meanwhile: keep facing them.
        let fell=run(2,()=>{sim.state.yaw=Math.atan2(sim.player.x-at.x,sim.player.z-at.z);return s.fall});sim.keys.clear();let last={x:at.x,z:at.z},jump=0;
        if(!s.fall)return 'missed';
        // Out of the way, or the two would keep shouldering past each other.
        sim.teleport(at.x,at.z+25,0);
        run(24,()=>{if(!s.fall)jump=Math.max(jump,Math.hypot(at.x-last.x,at.z-last.z));last={x:at.x,z:at.z};return false});
        return [!s.fall,jump<.75,Math.hypot(s.ox,s.oz)<.01,s.g.rotation.x===0&&s.g.rotation.z===0]}""")
    assert mate==[True,True,True,True],mate
    # Riding hard into a wall throws Bruno off. The bike stays where it fell, then he is back on it.
    crash=js("""()=>{scene();const {player,state}=sim;player.x=4;state.yaw=player.facing=-Math.PI/2;sim.setMode(1,true);
        sim.walkers[0].x=300;sim.keys.add('KeyW');sim.keys.add('ShiftLeft');run(4,()=>player.fall);sim.keys.clear();
        const thrown=!!player.fall,loose=sim.rides[1].parent!==sim.avatar,shaken=state.shake>0;
        const t=run(6,()=>!player.fall);sim.render();
        // He stands as steep as the ground, with nothing left of the tumble.
        const h=(x,z)=>sim.elevation(player.x+x,player.z+z),gx=(h(.8,0)-h(-.8,0))/1.6,gz=(h(0,.8)-h(0,-.8))/1.6;
        const up=sim.avatar.position.clone().set(0,1,0).applyQuaternion(sim.avatar.quaternion),tilt=Math.acos(Math.min(1,(up.y-up.x*gx-up.z*gz)/Math.hypot(1,gx,gz)));
        return [thrown,loose,shaken,t<4,state.mode,sim.rides[1].parent===sim.avatar,sim.rides[1].position.length(),
            !sim.blockedFor(1,player.x,player.z),tilt<.06]}""")
    assert crash==[True,True,True,True,1,True,0,True,True],crash
    # Holding on against a wall at walking pace, or brushing along it, is not a crash.
    calm=js("""()=>{scene();const {player,state}=sim;player.x=17;state.yaw=-Math.PI/2;sim.walkers[0].x=300;sim.keys.add('KeyW');
        const a=run(3,()=>player.fall);sim.keys.clear();sim.walk(0);sim.render();return [a,!!player.fall]}""")
    assert calm==[3,False],calm
    # Letting go of the glider up high ends in a tumble, over grass and over a roof, and always on open ground.
    for x,z in ((-20,20),(-42,4),(42,3),(-75,-73)):
        drop=js("""([x,z])=>{const {player,state}=sim;sim.keys.clear();sim.teleport(x,z,0,3);player.y=30;sim.setMode(0);
            const falling=!!player.fall;const t=run(12,()=>!player.fall);run(.5);
            return [falling,t,state.mode,player.y,player.ground,sim.isBlocked(player.x,player.z,.4,.4)]}""",[x,z])
        assert drop[0] and drop[1]<8 and drop[2]==0 and drop[3]<1.71 and drop[4:]==[True,False],((x,z),drop)
    # The river gives way: a splash, a short swim and back on the bank, whatever the angle he goes in at.
    for i in range(6):
        swim=js("""i=>{const {player,state}=sim,phases=[];sim.keys.clear();let x=-480;while(!sim.inRiver(x,-55))x-=.5;
            sim.teleport(x+8,-55,Math.PI/2);sim.setMode(3,true);Object.assign(player,{x:x-5-i,z:-55,y:4+i*1.7});state.liftTo=0;sim.setMode(0);let low=0;
            const t=run(15,()=>{const f=player.fall;if(f&&phases.at(-1)!==f.phase)phases.push(f.phase);if(f)low=Math.min(low,f.h);return !f});
            return [phases,low<sim.riverLevel-sim.elevation(player.x,player.z)+.5,t<9,player.y,sim.inRiver(player.x,player.z),sim.isBlocked(player.x,player.z,.5,.4)]}""",i)
        assert swim==[[0,3,4],True,True,0,False,False],(i,swim)
    # Falls among the roofs by the river, where one building is hemmed in by taller ones, end on the ground too.
    for x,z in ((-466,-63),(-471,-51)):
        roof=js("""([x,z])=>{const {player}=sim;sim.keys.clear();sim.teleport(x,z,0,3);Object.assign(player,{x,z,y:34});sim.setMode(0);
            const t=run(24,()=>!player.fall);return [t<16,player.y<1.71,sim.isBlocked(player.x,player.z,.45,player.y+.4)]}""",[x,z])
        assert roof==[True,True,False],((x,z),roof)
    # On a steep street the tumble goes on downhill, further than on the flat.
    rolls=js("""()=>{const out=[],clear=(x,z)=>{for(let d=0;d<14;d+=.5)if(sim.isBlocked(x-d,z,.7,0))return false;return Math.abs(sim.elevation(x,z)-sim.elevation(x-14,z))<.2};
        let flat=[20,-40];while(!clear(...flat))flat[1]+=1;
        for(const [x,z] of [[-250,-7],flat]){sim.setMode(0,true);sim.teleport(x,z,Math.PI/2);Object.assign(sim.player,{x,z,y:0});
        for(const p of sim.people)if(p.shown)p.shown=false;const X=sim.player.x;sim.throwBruno(-9,4,0,5);const t=run(14,()=>!sim.player.fall);out.push(X-sim.player.x,t)}return out}""")
    assert rolls[0]>rolls[2]+1.5 and rolls[2]>2 and max(rolls[1],rolls[3])<10,rolls
    # A bike rolls down College Street by itself, takes off over a crest at full speed, and lands on its wheels.
    ride=js("""()=>{const {player,state,keys}=sim,out=[];
        for(const boost of [0,1]){keys.clear();const x=boost?-172:-230;sim.teleport(x,-7,Math.PI/2);Object.assign(player,{x,z:-7,y:0});sim.setMode(1,true);state.yaw=player.facing=Math.PI/2;player.forward=5;
            if(boost){keys.add('KeyW');keys.add('ShiftLeft')}let top=0,air=0,down=true;
            for(let i=0;i<540&&!player.fall&&player.x>-330;i++){for(const p of sim.people)if(p.shown&&Math.hypot(p.x-player.x,p.z-player.z)<30)p.shown=false;run(1/60);top=Math.max(top,player.forward);if(!player.ground)air++;else if(player.y!==0)down=false}
            out.push([top,air,down])}
        keys.clear();run(12,()=>!player.fall);return out}""")
    assert ride[0][0]>8 and 24<ride[1][0]<=32 and ride[1][1]>5 and ride[0][2] and ride[1][2],ride
    # Bystanders look, laugh, film or lend a hand, then go their way. A near miss or a long flight earns a word, once.
    crowdy=js("""()=>{const {player,people,walkers}=sim;scene();let n=0;for(const p of walkers.slice(1,9)){Object.assign(p,{x:player.x-4-n%3*2,z:-4+n*1.1,pace:0,shown:true});p.to={x:p.x,z:p.z};n++}
        sim.throwBruno(-4,5,0,5);run(1);sim.crowd.said=-9;const near=walkers.slice(1,9),kinds=new Set();run(8,()=>{for(const p of near)if(p.react)kinds.add(p.react.kind)});
        return [kinds.size>0,[...kinds].every(k=>['help','film','laugh','gasp'].includes(k)),near.every(p=>!p.react)]}""")
    assert crowdy==[True]*3,crowdy
    best=js("""()=>{const {prefs,sanitize}=sim;prefs.flight=0;sim.reward('flight',9);const a=prefs.flight;sim.reward('flight',31.4);const b=prefs.flight;sim.reward('flight',20);
        const out=[a,b,prefs.flight,sanitize({flight:55}).flight,sanitize({flight:1e9}).flight,sanitize({flight:'far'}).flight,sanitize({}).flight];prefs.flight=0;return out}""")
    assert best==[0,31,31,55,999,0,0],best
    # Travel, events and rooms end a tumble at once.
    cut=js("""()=>{const {player}=sim;const out=[];
        for(const go of [()=>sim.teleport(0,60,0),()=>sim.beginEvent(3),()=>sim.beginEvent(-1,undefined,'hay')]){
            scene(1);sim.throwBruno(5,4,0,5);run(.2);const before=!!player.fall;go();
            out.push(before&&!player.fall&&sim.rides[1].parent===sim.avatar);
            if(sim.state.activity)sim.endActivity();
        }
        return out}""")
    assert cut==[True]*3,cut
    # With motion off nobody falls: people step aside instead.
    still=js("""()=>{sim.prefs.motion=false;const p=scene(2,12);sim.keys.add('KeyW');sim.keys.add('ShiftLeft');run(3);sim.keys.clear();
        const r=[!!p.fall,sim.crowd.knocked,!!sim.player.fall,sim.state.shake];sim.prefs.motion=true;return r}""")
    assert still==[False,0,False,0],still
    # A long, careless joyride: positions stay finite, inside the world and out of walls.
    ride=js("""()=>{const {player,state,people,world,keys}=sim;let falls=0,bad=0,was=false;
        const walls=people.filter(p=>p.walks);scene();
        for(let leg=0;leg<60||!sim.crowd.knocked&&leg<240;leg++){ // Whom he meets is chance: ride on until he has met someone.
            sim.setMode(1+leg%2,true);keys.clear();keys.add('KeyW');keys.add('ShiftLeft');if(leg%3)keys.add(leg%2?'KeyA':'KeyD');
            if(leg%6===0)sim.teleport(...[[4.6,0],[-68,0],[0,-184],[100,60],[1,131],[-150,5]][leg/6%6],leg,1+leg%2);
            run(1.5);
            if(player.fall&&!was)falls++;was=!!player.fall;
            for(const o of [player,...people])if(o.shown!==false&&![o.x,o.z,o.y||0].every(Number.isFinite))bad++;
            if(player.x<world.minX||player.x>world.maxX||player.z<world.minZ||player.z>world.maxZ)bad++;
        }
        keys.clear();run(8);
        return [bad,falls>2,!player.fall,sim.blockedFor(state.mode,player.x,player.z),sim.crowd.knocked>0]}""")
    assert ride==[0,True,True,False,True],ride
    assert not errors,errors
    print('Crowd, knockdowns, crashes, glider falls and a careless joyride passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p);run(*test_page(b,csp=True));b.close()
