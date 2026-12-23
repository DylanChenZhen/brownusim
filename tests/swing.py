"""Web swinging: a ride across campus without a stop, webs that hold on to real things, nothing passed through, a camera
that stays outdoors, more speed for better timing, and every move on keys, touch and gamepad."""
from sim import test_page, browser, sync_playwright

# Everything that must hold in every step, whatever the player does.
WATCH="""()=>{
  const {state,player,web}=sim,out={steps:0,inside:0,under:0,indoors:0,top:0,high:0,odd:[],webs:0,loose:[]};let last=null;
  // Is there a real cornice, ridge, branch or lamp at the end of this web? A gable may reach out over a doorway.
  const gable=(b,x,z)=>{const q=b.roof;if(!q)return false;const dx=x-b.x-q.x,dz=z-b.z-q.z;return Math.abs(dx*q.ux+dz*q.uz)<=q.span+.1&&Math.abs(dz*q.ux-dx*q.uz)<=q.half+.1};
  const real=h=>{
    if(h.lamp)return sim.lamps.some(l=>Math.hypot(l.x-h.x,l.z-h.z)<.1&&h.y-sim.elevation(l.x,l.z)<6);
    if(h.branch)return h.b.trunk&&Math.hypot(h.b.x-h.x,h.b.z-h.z)<.1&&h.y<sim.elevation(h.x,h.z)+h.b.h*2.4;
    return [...sim.wallsIn(h.x-1,h.x+1,h.z-1,h.z+1)].some(b=>!b.trunk&&!b.car&&b.h>=5&&(sim.touching(b,h.x,h.z,.6)||gable(b,h.x,h.z))&&Math.abs(sim.webTop(b,h.x,h.z)-h.y)<.3);
  };
  const grab=h=>{out.webs++;if(!real(h)&&out.loose.length<5)out.loose.push([h.x,h.y,h.z,h.b.h,sim.webTop(h.b,h.x,h.z)].map(v=>+v.toFixed(1)))};
  return Object.assign(out,{look(){
    const y=player.y+sim.elevation(player.x,player.z),c=sim.camera.position,v=Math.hypot(player.vx,player.vz,player.vY);out.steps++;
    if(![player.x,player.y,player.z,player.vx,player.vY,player.vz,c.x,c.y,c.z].every(Number.isFinite)&&out.odd.length<3)out.odd.push([player.x,player.y,player.z]);
    if(!player.fall){
      if(sim.webObstruction(player.x,player.z,y,.7,.3))out.inside++;
      if(player.y<-.01)out.under++;
      if(!player.fall)out.top=Math.max(out.top,player.speed);out.high=Math.max(out.high,player.y);
    }
    if(c.y<sim.elevation(c.x,c.z)+.1||[...sim.wallsAt(c.x,c.z)].some(b=>!b.trunk&&!b.car&&b.h>=3&&sim.touching(b,c.x,c.z,.01)&&c.y<sim.webTop(b,c.x,c.z)-.05&&!(b.underside&&c.y<b.base+b.underside))){out.indoors++;out.where=[c.x,c.y-sim.elevation(c.x,c.z),c.z,player.x,player.y,player.z].map(v=>+v.toFixed(1))}
    const now=web.line||web.zip;if(now&&now!==last){if(web.zip)(web.zip.point?[]:web.zip.at).forEach(grab);else grab(now)}last=now;
  }});
}"""
KEYS="""const held={},key=(k,on)=>{if(!!held[k]===!!on)return;held[k]=on;dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:k,key:k,bubbles:true}))},letGoAll=()=>{for(const k in held)key(k,false)};"""
# A player on a route. `skill` 0 only holds the keys. Above that they let go in the upswing, late by up to .25 s.
RIDE="""([route,skill,lag,seed])=>{
  const {state,player,web}=sim,watch=(%s)(),dt=1/60;%s
  const rand=()=>(seed=(seed*48271+7)%%2147483647)/2147483647;Math.random=rand;
  sim.teleport(...route[0],Math.atan2(route[0][0]-route[1][0],route[0][1]-route[1][1]),4);
  let i=1,t=0,see=0,want=state.yaw,go=null,off=-9,slow=0,stop=0,flow=0,crow=0;
  while(i<route.length&&t<90){
    const g=route[i];if(Math.hypot(g[0]-player.x,g[1]-player.z)<16){crow+=Math.hypot(g[0]-route[i-1][0],g[1]-route[i-1][1]);i++;continue}
    if(t>=see){see=t+lag;want=Math.atan2(player.x-g[0],player.z-g[1])+(rand()-.5)*.16}
    const e=Math.atan2(Math.sin(want-state.yaw),Math.cos(want-state.yaw));state.yaw+=Math.max(-2.6*dt,Math.min(2.6*dt,e));
    key('KeyW',true);
    if(skill&&web.line&&!web.line.slack&&web.line.path>.42){go??=t+(1-skill)*.25*rand();if(t>=go){off=t;go=null}}
    key('Space',!(t-off<.3||skill&&!player.ground&&!web.line&&!web.wall&&player.vY>2&&t-off<1.2));
    sim.step(dt);t+=dt;watch.look();
    const v=Math.hypot(player.speed,player.vY);stop=v<6?stop+dt:0;slow=Math.max(slow,stop);flow=Math.max(flow,web.flow);
  }
  letGoAll();const {look,...w}=watch;return {...w,done:i===route.length,time:t,pace:crow/t,stop:slow,flow};
}"""%(WATCH,KEYS)
# From the SciLi over the Main Green to the Quiet Green, back, and down Thayer.
CROSSING=[[236,20],[60,-4],[-70,0],[60,14],[207,0],[236,-60],[240,-203],[246,-400]]
WILD="""([x,z,yaw,seed,frames])=>{
  const {state,player,web}=sim,watch=(%s)();%s
  const rand=()=>(seed=(seed*48271+7)%%2147483647)/2147483647;Math.random=rand;sim.teleport(x,z,yaw,4);if(sim.webObstruction(x,z,sim.elevation(x,z),.7,.4))return {start:[x,z]};let turn=0,falls=0;
  for(let i=0;i<frames;i++){
    if(i%%9===0){for(const [k,p] of [['Space',.62],['KeyW',.8],['ShiftLeft',.3],['KeyQ',.13],['KeyS',.06],['KeyR',.1]])key(k,rand()<p);if(rand()<.2)turn=(rand()-.5)*5}
    state.yaw+=turn/60;state.pitch=.25*Math.sin(i/70);sim.step(i%%50?1/60:.05);if(player.fall){falls++;continue}if(state.mode!==4)break;watch.look();
  }
  letGoAll();state.pitch=0;const {look,...w}=watch;return {...w,falls};
}"""%(WATCH,KEYS)

def fair(r):
    assert not r['inside'] and not r['under'] and not r['indoors'] and not r['odd'],r
    assert r['webs'] and not r['loose'],r
    assert r['top']<=44.6 and r['high']<=76.01,r

def run(page,errors):
    js=page.evaluate
    # An average player crosses campus without once coming to a halt, and so does a newcomer who only holds the keys.
    pace={}
    for name,skill,lag in (('newcomer',0,.3),('average',.3,.2),('skilled',1,.08)):
        rides=[js(RIDE,[CROSSING,skill,lag,s]) for s in (3,11,29)]
        pace[name]=sum(r['pace'] for r in rides)/3
        print('%-8s %s m/s, longest stop %.2f s, top %.1f, flow %.2f'%(name,' '.join('%.1f'%r['pace'] for r in rides),max(r['stop'] for r in rides),max(r['top'] for r in rides),max(r['flow'] for r in rides)))
        for r in rides:fair(r);assert r['done'] and r['stop']<.5,r
    # Letting go at the right moment pays, and holding on is no crawl either.
    assert pace['newcomer']>20 and pace['average']>pace['newcomer']*1.04 and pace['skilled']>pace['newcomer']*1.15,pace
    # Any keys at any time, all over town: never inside a wall or under the ground, webs only on real things.
    total=0
    for i,(x,z) in enumerate([(236,-90),(-70,0),(60,60),(100,-370),(262,-20),(120,80),(-420,-20),(120,60),(240,-430),(-250,-10)]):
        r=js(WILD,[x,z,i*1.7,i*37+5,1500]);fair(r);total+=r['webs']
    print('Wild play: 15000 steps,',total,'webs, all on real things')
    moves(page);still(page);kept(page)
    assert not errors,errors
    print('Web swinging passed')

def moves(page):
    js=page.evaluate
    # A zip pulls forward, twice, then waits for a swing. Held, it lands on the marked perch, and Space launches from it.
    zips=js("""()=>{const {state,player,web}=sim;%s sim.teleport(236,-90,0,4);const out={};
        const air=()=>{Object.assign(player,{y:12,ground:false,vx:0,vz:-14,vY:2});web.zips=2;web.zip=null;web.dash=false};air();
        const tap=()=>{const v=player.speed;key('ShiftLeft',true);sim.step(1/60);sim.step(1/60);key('ShiftLeft',false);const got=player.speed-v;for(let i=0;i<20;i++)sim.step(1/60);return got};
        out.first=tap();out.second=tap();player.y=12;out.third=tap();
        sim.teleport(236,-90,0,4);air();state.pitch=-.05;sim.step(1/60);sim.render();sim.indicateHook();out.aim=!!web.aim&&!document.querySelector('#hook,#perch');
        const aim=web.aim;key('ShiftLeft',true);let n=0;while(!web.perch&&n++<200)sim.step(1/60);out.perch=!!web.perch&&Math.hypot(player.x-aim.x,player.z-aim.z)<.1&&player.speed===0;
        out.on=Math.abs(player.y+sim.elevation(player.x,player.z)-aim.y);key('ShiftLeft',false);for(let i=0;i<60;i++)sim.step(1/60);out.stays=!!web.perch;
        key('Space',true);sim.step(1/60);out.plain=player.speed;key('Space',false);
        // Pressed as he arrives, the leap is longer.
        sim.teleport(236,-90,0,4);air();sim.step(1/60);sim.render();sim.indicateHook();key('ShiftLeft',true);n=0;while(!web.perch&&n++<200)sim.step(1/60);key('ShiftLeft',false);key('Space',true);sim.step(1/60);out.sharp=player.speed;
        letGoAll();state.pitch=0;return out}"""%KEYS)
    print('Zip and perch',{k:round(v,1) if isinstance(v,float) else v for k,v in zips.items()})
    assert zips['first']>5 and zips['second']>2 and zips['third']<=.5,zips
    assert zips['aim'] and zips['perch'] and zips['on']<.2 and zips['stays'] and 20<zips['plain']<zips['sharp']-8,zips
    # Up a wall, over the edge without losing the pace, and a roll on landing that keeps it. A trick in the air counts.
    wall=js("""()=>{const {state,player,web}=sim;%s const out={};sim.teleport(60,-14,0,4);state.yaw=0;
        const b=[...sim.wallsIn(40,80,-80,-20)].filter(b=>!b.trunk&&b.h>8&&b.h<25&&b.l<60&&b.r>60).sort((a,b)=>b.s-a.s)[0];
        sim.teleport(60,b.s+9,0,4);key('KeyW',true);key('Space',true);let n=0;while(!web.wall&&n++<120)sim.step(1/60);out.wall=!!web.wall;
        let up=0;while(web.wall&&n++<400){sim.step(1/60);up=Math.max(up,player.vY)}out.up=up;out.over=player.speed;out.above=player.y+sim.elevation(player.x,player.z)>=sim.webTop(b,player.x,player.z)-.7;
        key('Space',false);Object.assign(player,{x:0,z:0,y:9,vx:0,vz:-26,vY:-6,ground:false});state.yaw=0;web.line=null;web.wall=null;web.chain=2;web.style=0;web.tricks=0;
        key('KeyR',true);key('KeyR',false);out.trick=!!web.trick;out.style=web.style;n=0;while(!player.ground&&n++<120)sim.step(1/60);
        out.landed=player.speed;for(let i=0;i<12;i++)sim.step(1/60);out.after=player.speed;out.rolled=state.time-web.rolled<.4;out.chain=web.chain;letGoAll();return out}"""%KEYS)
    print('Wall and roll',{k:round(v,1) if isinstance(v,float) else v for k,v in wall.items()})
    assert wall['wall'] and wall['up']>12 and wall['over']>10 and wall['above'],wall
    assert wall['trick'] and wall['style']>=20 and wall['rolled'] and wall['landed']>22 and wall['after']>18 and wall['chain']==0,wall
    # Turning right round on a web is quick and costs little speed.
    turn=js("""()=>{const {state,player,web}=sim;%s sim.teleport(240,-203,0,4);Object.assign(player,{y:12,ground:false,vx:0,vz:-28,vY:-2});state.yaw=0;key('Space',true);let n=0;while(!(web.line&&!web.line.slack)&&n++<200)sim.step(1/60);
        const v=Math.hypot(player.speed,player.vY);state.yaw+=Math.PI*.95;n=0;while(player.vz<8&&n++<200)sim.step(1/60);const out=[n/60,Math.hypot(player.speed,player.vY)/v];letGoAll();return out}"""%KEYS)
    print('Quick turn %.2f s, speed kept %.0f%%'%(turn[0],turn[1]*100));assert turn[0]<1.3 and turn[1]>.6,turn
    # Changing to another way of getting around high in the air is a fall, not a jump to the ground.
    drop=js("()=>{const {state,player}=sim;sim.crowd.off=false;sim.teleport(0,0,0,4);Object.assign(player,{y:20,ground:false});sim.setMode(0);const a=!!player.fall,y=player.y;for(let i=0;i<600&&player.fall;i++)sim.step(1/60);const b=[a,y>18,state.mode===0,player.y<1];sim.crowd.off=true;return b}")
    assert drop==[True]*4,drop

def still(page):
    # With motion off the picture stays level: no tilt, no lead, no sway, no wider view and no somersault.
    js=page.evaluate
    calm=js("""()=>{const {state,player,web}=sim;%s const was=sim.prefs.motion,most=on=>{sim.prefs.motion=on;sim.teleport(236,-60,0,4);key('KeyW',true);key('Space',true);const m={roll:0,look:0,lag:0,lead:0,kick:0,tilt:0};
        for(let i=0;i<420;i++){state.yaw+=.012*Math.sin(i/40);sim.step(1/60);sim.speedKick(1/60);sim.updateCamera();for(const k of ['roll','look','lag','lead'])m[k]=Math.max(m[k],Math.abs(web[k]||0));m.kick=Math.max(m.kick,state.kick);m.tilt=Math.max(m.tilt,Math.abs(sim.camera.rotation.z))}letGoAll();return m};
        const on=most(true);for(let i=0;i<200;i++){sim.prefs.motion=false;sim.step(1/60);sim.speedKick(1/60);sim.updateCamera()}const off=most(false);sim.prefs.motion=was;return {on,off}}"""%KEYS)
    print('Camera with motion',{k:round(v,2) for k,v in calm['on'].items()},'and without',{k:round(v,2) for k,v in calm['off'].items()})
    assert calm['on']['look']>.05 and calm['on']['kick']>5 and 0<calm['on']['tilt']<=.13 and max(calm['off'].values())<.02,calm

def kept(page):
    # Times from before the faster webs still count: finished, with the medal they had, and for the cape and the honors.
    js=page.evaluate
    old=js("""()=>{const i=sim.runs.findIndex(r=>r.id==='stacks'),r=sim.runs[i],b=sim.prefs.best,was={...b};delete b[sim.runKey(r)];b['run2-stacks']=35;
        const saved=sim.sanitize({best:{'run2-stacks':35,'run3-stacks':21,'run-stacks':50}}).best;sim.runBrief(i);const text=document.getElementById('earlier')?.textContent;sim.closePanel();
        const out=[sim.runDone(r),sim.runBest(r)===undefined,text,saved['run2-stacks'],saved['run3-stacks'],saved['run-stacks']];for(const k in b)delete b[k];Object.assign(b,was);return out}""")
    print('Earlier time',old);assert old[:2]==[True,True] and 'Gold' in old[2] and old[3:]==[35,21,50],old

def controls(b):
    """Touch buttons and a gamepad do the same as the keys."""
    page,errors=test_page(b,390,844)
    js=page.evaluate
    js("sim.inputKind('touch')");js("sim.setMode(4)");js("sim.teleport(236,-90,0,4)")
    hold=lambda id,on:js("([id,on])=>document.getElementById(id).dispatchEvent(new PointerEvent(on?'pointerdown':'lostpointercapture',{pointerId:1,bubbles:true}))",[id,on])
    js("Element.prototype.setPointerCapture=()=>{}")
    hold('jump',True);js("()=>{for(let i=0;i<90;i++)sim.step(1/60)}")
    assert js("sim.player.y>1||!!sim.web.line"),'the web button swings'
    hold('jump',False);js("Object.assign(sim.player,{y:14,ground:false,vz:-14,vx:0,vY:2});sim.web.line=null;sim.web.zips=2;sim.step(1/60)")
    hold('zip',True);js("sim.step(1/60)");assert js("!!sim.web.zip"),'the zip button zips'
    hold('zip',False);js("()=>{for(let i=0;i<30;i++)sim.step(1/60)}")
    js("Object.assign(sim.player,{y:14,ground:false,vY:2});document.getElementById('emote').onclick()");assert js("!!sim.web.trick"),'the star does a trick'
    # The hints name what is on the screen.
    js("sim.inputKind('gamepad')");js("sim.hintMode()");assert 'RB Trick' in page.text_content('#hints') and 'Shift' not in page.text_content('#hints')
    js("sim.teleport(236,-90,0,4)")
    js("""()=>{window.pad={connected:true,axes:[0,0,0,0],mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
        window.hit=(i,on)=>{pad.buttons[i]={pressed:on,value:+on};sim.pollPad(1/60);sim.step(1/60)}}""")
    js("Object.assign(sim.player,{y:14,ground:false,vz:-14,vx:0,vY:2});sim.web.zips=2;hit(3,false);hit(7,true)")
    assert js("!!sim.web.zip"),'the trigger zips'
    js("()=>{hit(7,false);for(let i=0;i<30;i++)sim.step(1/60);Object.assign(sim.player,{y:14,ground:false,vY:2});sim.web.trick=null;hit(5,true)}")
    assert js("!!sim.web.trick"),'the right shoulder does a trick'
    js("()=>{hit(5,false);sim.web.trick=null;hit(0,true);for(let i=0;i<40;i++){sim.pollPad(1/60);sim.step(1/60)}}")
    assert js("!!sim.web.line||sim.player.speed>15"),'A swings'
    assert not errors,errors
    print('Swing, zip and trick by touch and gamepad passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p);run(*test_page(b));b.close();b=browser(p);controls(b);b.close()
