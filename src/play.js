const keys=new Set();
let lastViewport=0;
let joystick={x:0,y:0},drag=null,stickId=null, previous=0, mapTime=-1, hintTimer;
let padLook={x:0,y:0},padHeld=[],padKeys={},padMoved=false,padDir=0,padRepeat=0,pinch=null,lostTimer;
const touches=new Map();
// Space is a game key, but it also presses a button the player reached with Tab. A click leaves its button focused
// too, so remember how the focus got there. (:focus-visible can't tell: Chrome turns it on for a clicked button at
// the next key press.)
const tabbed=new WeakSet();
let tabbing=false;
const pressed=(...codes)=>codes.some(k=>keys.has(k));
const pitchTo=p=>state.pitch=clamp(p,-1.18,.48), zoomTo=z=>{const from=state.zoom;state.zoom=clamp(z,.54,1.83);zoomEyes(z,from)};
function clearInput(){
  keys.clear();web.mouse=null;web.tap=false;drag=null;stickId=null;joystick={x:0,y:0};pinch=null;touches.clear();padLook={x:0,y:0};
  if($('thumb'))$('thumb').style.transform='';
}
function moving(){
  if(!state.moved){state.moved=true;clearTimeout(hintTimer);hintTimer=setTimeout(()=>$('hints').classList.add('fade'),2800)}
  state.first=false;
}
const markMode=i=>document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===i));
function setMode(i,quiet=false){
  if(state.activity&&!quiet)return;
  if(state.mode===i&&!quiet)return;
  if(state.run&&!quiet){toast('This run is '+runMode(state.run.r).toLowerCase()+'. Leave it to change.','flag');return}
  if(i===3&&headroom(player.x,player.z)<world.glideMin){
    if(!quiet){toast('No room for the glider under this roof','glider',2200);return}
    leavePassage();
  }
  if(state.bus)leaveBus();
  if(state.sit)standUp();
  if(player.fall){if(!quiet)return;endFall()}
  // Letting go of the glider up high is a long way down.
  if(!quiet&&i!==SWING&&state.mode===3&&(player.y>5||inRiver(player.x,player.z))&&prefs.motion&&!crowd.off){
    if(!inRiver(player.x,player.z))resolveLanding();throwBruno(-sin(player.facing)*player.speed*.3,1,-cos(player.facing)*player.speed*.3,3.4,i);return;
  }
  // So is changing over in the middle of a web run. The glider opens in the air.
  if(!quiet&&i<3&&state.mode===SWING&&!player.ground&&player.y>5&&prefs.motion&&!crowd.off){throwBruno(player.vx*.5,min(player.vY,3),player.vz*.5,3.4,i);return}
  if(player.ground&&!quiet)state.wave=0;
  // Show the control hints again only for a new mode, not after a teleport or event in the same one.
  const changed=state.mode!==i,fromGlide=state.mode===3,airSpeed=player.speed;
  if(state.mode===SWING||i===SWING)resetWeb();
  state.mode=i;player.forward=player.speed=player.vY=player.vx=player.vz=0;state.bank=0;
  player.course=null;player.steer=player.rush=player.climb=0;
  avatar.rotation.z=0;player.phase=0;
  for(let n=1;n<rides.length;n++)if(rides[n])rides[n].visible=n===i;
  if(i>0)player.facing=state.yaw;
  if(i===3){
    player.ground=false;state.pitch=-.39;
    state.liftTo=max(player.y,25);
  }else if(i===SWING){
    state.pitch=-.075;state.liftTo=0;player.lift=0;
    if(fromGlide&&!quiet){
      player.vx=-sin(player.facing)*airSpeed;player.vz=-cos(player.facing)*airSpeed;
      player.speed=airSpeed;player.ground=false;
    }
    const here=player.y+elevation(player.x,player.z);
    const wall=webObstruction(player.x,player.z,here);
    if(wall?.roof)player.y=webTop(wall,player.x,player.z)-elevation(player.x,player.z);
  }else{
    if(player.y>0){player.y=0;player.ground=true}
    if(blockedFor(i,player.x,player.z,player.y,true,.02))resolveLanding()
    state.pitch=-.075;state.liftTo=0;
  }
  state.zoom=1;
  markMode(i);
  document.body.classList.toggle('flying',i===3||i===SWING);
  document.body.classList.toggle('swinging',i===SWING);
  document.body.classList.toggle('riding',i===1||i===2);
  $('jump').innerHTML=icon(i===SWING?'web':i===1||i===2?'arrow':'jump');
  $('descend').setAttribute('aria-label',i===SWING?'Dive':'Descend');
  $('jump').setAttribute('aria-label',['Jump','Sprint','Boost','Climb','Hold to swing'][i]);
  if(i!==3){const t=['Wave','Ring bell','Sound horn',,'Trick in the air'][i];$('emote').innerHTML=icon(['paw','bell','sound',,'star'][i]);$('emote').setAttribute('aria-label',t);$('emote').title=t}
  if(changed){clearTimeout(hintTimer);state.moved=false;$('hints').classList.remove('fade')}
  hintMode();
  if(!quiet){fx('switch');moving()}
}
function jump(){
  if(state.bus){askOff();return}
  if(state.sit){standUp();return}
  if(state.mode===SWING&&!state.panel&&!player.fall)web.tap=true;
  if(state.mode===0&&player.ground&&!state.panel&&!player.fall){
    player.vY=7.1+(streetHeight(player.x+player.vx*.1,player.z+player.vz*.1)-streetHeight(player.x,player.z))*8;player.ground=false;fx('jump');moving();
  }
}
// Wave (R) in any mode; the bell or horn (B) on a bike or cart. The touch button and L3 pick by mode, and wave
// when a Bear Relay teammate is waiting for it.
function emote(wave=state.mode!==1&&state.mode!==2||waveReady()){
  if(state.mode===SWING&&!player.ground){webTrick();return}
  if(wave)state.wave=state.time+2;
  else if(state.mode===1){note(1188,.68);note(1332,.58,.105)}
  else if(state.mode===2){note(332,.38,0,'triangle');note(439,.42,0,'triangle')}
}
// The top of a barrier relative to local ground under the player. Steps
// and roofs have the same height in collision and on landing.
const barrierHeight=(b,x,z)=>b.h+((b.base??elevation(b.x,b.z))-elevation(x,z));
// Barriers lower than y (plus a small step) let you pass over them. On foot, only those below `top` do.
function isBlocked(x,z,r=.57,y=0,top=Infinity){
  if(state.activity?.room)return roomBlocked(state.activity.room,x,z,r);
  if(x<world.minX||x>world.maxX||z<world.minZ||z>world.maxZ)return true;
  // The railing along the river.
  if(y<1.05&&atQuay(x,z,r))return true;
  if(!state.openGate&&abs(x-gateX)<.42+r&&abs(z-gateZ)<4.1+r&&y<6.7)return true;
  for(const b of wallsAt(x,z)){
    if(!touching(b,x,z,r)||b.underside&&y+2.27+elevation(x,z)<b.base+b.underside)continue;
    const height=barrierHeight(b,x,z);
    if(height<=y+.12&&b.h<top)continue;
    return true;
  }
  return false;
}
// Collision radius for each travel mode. On foot Bruno stands on barriers below `standCap` (benches, steps, the
// amphitheater tiers) and, while grounded, steps up ones within `stepUp` of his feet. Vehicles keep to the ground.
const radii=[.51,.62,1.09,.94,webRadius],standCap=1.7,stepUp=.38;
function blockedFor(m,x,z,y=player.y,ground=player.ground,pad=0){
  const r=radii[m]+pad;
  if(m===SWING)return !!webObstruction(x,z,y+elevation(x,z),.13,r);
  return m===3?isBlocked(x,z,r,y):m?isBlocked(x,z,r,ground?0:y):isBlocked(x,z,r,y+(ground?stepUp:0),standCap);
}
// The surface under Bruno: the top of a low barrier (bench, step) he is above, else the ground.
function groundHeight(x,z,r=.51,y=Infinity){
  if(state.activity?.room)return state.activity.room.floorAt?.(x,z)??0;
  let top=0;
  for(const b of wallsAt(x,z)){
    if(b.h>=standCap||!touching(b,x,z,r))continue;
    const height=barrierHeight(b,x,z);
    if(height>top&&height<=y+.12)top=height;
  }
  return top;
}
function landed(){
  state.landAt=state.time;dust.position.set(player.x,player.y+streetHeight(player.x,player.z),player.z);
  note(86,.15,0,'sine',.11);note(58,.2,.01,'triangle',.07);
}
function resolveLanding(){
  if(!isBlocked(player.x,player.z,1.12))return;
  if(!state.activity?.room&&inRiver(player.x,player.z)){Object.assign(player,openGround(player.x,player.z,1.12));return}
  for(let j=1;j<=52;j++){
    for(let i=0;i<32;i++){
      let a=state.yaw+i*PI/16,x=player.x+j*sin(a),z=player.z+j*cos(a);
      if(!isBlocked(x,z,1.12)){player.x=x;player.z=z;return}
    }
  }
}
// Held camera keys and the gamepad's right stick.
function aim(dt){
  const s=prefs.lookSpeed,tilt=pressed('PageUp')-pressed('PageDown'),zoom=pressed('Minus','NumpadSubtract')-pressed('Equal','NumpadAdd');
  if(state.photo){
    const pan=+pressed('ArrowLeft')-pressed('ArrowRight'),up=+pressed('ArrowUp')-pressed('ArrowDown');
    state.yaw+=pan*dt*1.58*s;
    if(up)pitchTo(state.pitch+up*dt*1.07*s);
    if(pressed('rise','lower'))zoomTo(state.zoom+dt*.88*(+pressed('lower')-pressed('rise')));
  }
  if(tilt)pitchTo(state.pitch+tilt*dt*1.3*s);
  if(zoom)zoomTo(state.zoom+zoom*dt*.9);
  if(padLook.x||padLook.y){
    state.yaw-=padLook.x*dt*2.6*s;pitchTo(state.pitch-padLook.y*dt*1.7*s*(prefs.invertY?-1:1));if(!state.photo)moving();
  }
}
function walk(dt){
  aim(dt);
  if(player.fall){tumble(dt);return}
  if(state.bus){state.yaw+=(pressed('ArrowLeft','KeyA')-pressed('ArrowRight','KeyD')-joystick.x)*dt*1.8;return}
  if(state.sit&&sitting(dt))return;
  let f=+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')-joystick.y;
  let side=+pressed('KeyD')-pressed('KeyA')+joystick.x;
  let spin=+pressed('ArrowLeft')-pressed('ArrowRight');
  const high=pressed('ShiftLeft','ShiftRight','boost','zip')&&!state.run?.winded, m=state.mode;
  let magnitude=max(1,hypot(f,side));f/=magnitude;side/=magnitude;
  if(f||side||spin)moving();
  if(m===SWING){swingWalk(dt,f,side,spin,high);return}
  let dx=0,dz=0, speed;
  // Hills, drifts and hops belong to free roaming: events keep their even pace.
  const free=!state.activity;
  if(m===1||m===2){
    let heading=spin-side;
    const v=abs(player.forward),way=Math.sign(player.forward||f||1);
    // The faster, the wider and smoother the turn.
    if(free&&v>7)heading=player.steer=lerp(player.steer||0,heading,1-Math.exp(-dt*lerp(16,7,clamp((v-7)/18,0,1))));else player.steer=heading;
    if(abs(heading)<.004)heading=0;
    let turnSpeed=(m===1?2.32:1.9)*(player.forward<-.15&&f<0?-1:1)/(free?1+(max(0,v-11)/17)**2:1);
    state.yaw+=dt*heading*turnSpeed;
    player.facing=turn(player.facing,state.yaw,1-Math.exp(-dt*9));
    if(heading)player.facing=state.yaw;
    // The slope along the way: positive uphill.
    const s=sin(player.facing)*way,c=cos(player.facing)*way,grade=free&&player.ground?(elevation(player.x-s,player.z-c)-elevation(player.x+s,player.z+c))/2:0;
    // Boosting straight on builds up more speed, over a few seconds.
    player.rush=clamp((player.rush||0)+dt*(free&&high&&f>.5&&abs(heading)<.45&&v>(m===1?17:23)?.22:-.6),0,1);
    let throttle=f*(m===1?(high?22:12):(high?30:17))*(1+.26*player.rush)*(1-clamp(grade,-.25,.25)*1.5);
    // Rolling: a quick stop at town speeds, a long glide at high ones, and downhill hardly any friction at all.
    // What a hill gave lasts over the next flat stretch.
    if(!f&&grade<-.02&&v>1.2)player.rolled=state.time;
    const rolls=!f&&grade<.05&&v>.8&&state.time-(player.rolled??-9)<2.6,rate=f?3.35:rolls?.09:free?lerp(5.1,1.2,clamp((v-9)/11,0,1)):5.1;
    if(player.ground||!free)player.forward=lerp(player.forward,throttle,1-Math.exp(-dt*(f&&f*player.forward>0&&abs(throttle)<v?min(rate,1.1):rate)));
    if(player.ground&&v>.6)player.forward-=way*9.8*clamp(grade,-.35,.35)*dt*(rolls?1.15:f?.55:.3);
    player.forward=clamp(player.forward,-12,m===1?32:41);
    if(abs(player.forward)<.035)player.forward=0;
    // At speed the tyres let go a little: the ride slides on while its nose already points into the bend.
    if(free&&prefs.motion&&player.course!=null&&abs(sin(player.facing-player.course))<.95&&v>9){
      player.course=turn(player.course,player.facing,1-Math.exp(-dt*(m===1?lerp(15,5.4,clamp((v-9)/18,0,1)):lerp(13,3.4,clamp((v-9)/24,0,1)))));
    }else player.course=player.facing;
    player.slip=sin(player.facing-player.course);
    if(player.slip)player.forward*=1-abs(player.slip)*dt*.9;
    dx=-sin(player.course)*player.forward;dz=-cos(player.course)*player.forward;
    const lean=heading*min(1,v*.24);
    state.bank=lerp(state.bank,m===1?lean*(.16+(free?.26*clamp((v-8)/18,0,1):0)):free&&prefs.motion?-lean*.075*clamp(v/16,0,1):0,1-Math.exp(-dt*7));
    if(free&&player.ground&&abs(player.slip)*v>(m===1?2.7:3.4))skid(m,v,dt);
  }else{
    state.yaw+=dt*spin*2;
    let a=state.yaw;
    // A sprint gets into its stride after a second.
    player.rush=clamp((player.rush||0)+dt*(free&&!m&&high&&f>.5&&player.ground?.55:player.ground?-3:0),0,1);
    speed=m===3?(state.activity?state.activity.i===4&&(high||pressed('Space','rise'))?17:10:high?39:22):(high?10+3.2*max(0,player.rush-.35)/.65:5.9);
    dx=(side*cos(a)-f*sin(a))*speed;dz=(-side*sin(a)-f*cos(a))*speed;
    if(m===3){
      let altitude=+pressed('Space','rise')-pressed('KeyQ','KeyC','lower');
      if(state.activity)altitude=0;
      if(altitude)state.liftTo=0;
      const target=clamp(player.y+altitude*dt*15,world.glideMin,world.glideMax);
      let newY=state.liftTo>player.y?min(state.liftTo,player.y+dt*19):target;
      if(newY>player.y)newY=min(newY,max(player.y,headroom(player.x,player.z,1)));
      if(newY>player.y||!isBlocked(player.x,player.z,1,newY))player.y=newY;
      player.ground=false;
      player.facing=turn(player.facing,a-side*.57,1-Math.exp(-dt*6));
      state.bank=lerp(state.bank,(spin-side)*.31,1-Math.exp(-dt*5));
    }else{
      if(dx||dz)player.facing=turn(player.facing,atan2(-dx,-dz),1-Math.exp(-dt*16));
      // Ease into and out of a run rather than starting and stopping dead.
      const k=1-Math.exp(-dt*12);
      player.vx=lerp(player.vx,dx,k);player.vz=lerp(player.vz,dz,k);
      if(!dx&&!dz&&hypot(player.vx,player.vz)<.05)player.vx=player.vz=0;
      dx=player.vx;dz=player.vz;
    }
  }
  if(loose.length){const k=shove(dx,dz,dt,m);if(k<1){dx*=k;dz*=k;if(m)player.forward*=k}}
  const prevX=player.x,prevZ=player.z,prevLevel=streetHeight(player.x,player.z);
  let steps=max(1,Math.ceil(hypot(dx,dz)*dt/.39));
  for(let i=0;i<steps;i++){
    let x=player.x+dx*dt/steps,z=player.z+dz*dt/steps;
    // Hold world altitude on level flight and during a jump. A change
    // in the street below changes only the local clearance.
    let nextHeight=player.y;
    if(!player.ground&&!state.activity?.room){
      nextHeight+=elevation(player.x,player.z)-elevation(x,z);
      if(m===3)nextHeight=clamp(nextHeight,world.glideMin,world.glideMax);
    }
    if(!blockedFor(m,x,player.z,nextHeight)){
      player.x=x;player.y=nextHeight;
    }
    if(!blockedFor(m,player.x,z))player.z=z;
  }
  if(m&&m<3&&free&&dt>0)hop(dt,prevLevel,dx,dz);
  // Legs can't keep up with a full sprint down the steepest streets.
  if(!m&&free&&dt>0&&prefs.motion&&!crowd.off&&!player.fall){
    const v=hypot(dx,dz),steep=v>11&&player.ground?(elevation(player.x+dx/v,player.z+dz/v)-elevation(player.x-dx/v,player.z-dz/v))/2:0;
    player.over=steep<-.26?(player.over||0)+dt:0;
    if(player.over>.3){player.over=0;throwBruno(dx*.75,2.8,dz*.75,6);return}
  }
  if(free&&m<3&&!player.fall&&player.y<1.05&&inRiver(player.x,player.z)){plunge(dx,dz);return}
  const went=hypot(player.x-prevX,player.z-prevZ)/max(1e-6,hypot(dx,dz)*dt);
  // The first step after a pause has no length, so it can't have hit anything.
  if(dt>0){hitWall(dx,dz,went);meetPeople(dx,dz)}
  if(player.fall)return;
  player.lift*=Math.exp(-dt*14);
  if(!m){
    // Walking steps up and down low ledges; jumps land on benches; walking off a high one drops back down.
    const floor=groundHeight(player.x,player.z,radii[0],player.y+(player.ground?stepUp:0));
    if(player.ground&&floor!==player.y&&player.y-floor<=stepUp){player.lift+=player.y-floor;player.y=floor}
    if(player.ground&&player.y>floor+.01){player.ground=false;player.vY=0}
    if(!player.ground){
      player.vY-=19*dt;
      player.y=max(floor,player.y+player.vY*dt);
      if(player.vY>0&&player.y>.4&&player.y>headroom(player.x,player.z)){player.y=max(floor,headroom(player.x,player.z));player.vY=0}
      if(player.y<=floor&&player.vY<=0){
        const car=free&&prefs.motion&&floor>.5&&player.vY<-3&&carBelow(player.x,player.z);
        // Car roofs make fine trampolines.
        if(car){rockCar(car,-player.vY*1.6,.6,.8);note(196,.2,0,'sine',.06);note(294,.2,.05,'sine',.04);player.vY=clamp(-player.vY*.8,5.4,8);return}
        if(player.vY<-1.5)landed();player.ground=true;player.vY=0;
      }
    }
  }
  const traveled=hypot(player.x-prevX,player.z-prevZ);
  player.speed=traveled/max(dt,.001);
  if(!m&&traveled<.002)player.phase=turn(player.phase,0,1-Math.exp(-dt*17));
  else player.phase+=traveled*(m?1.6:2.03)*(m&&player.forward<0?-1:1);
  if(dt>0&&m!==3&&m&&player.speed<.01)player.forward=0;
}
const carBelow=(x,z)=>wallsAt(x,z).find(w=>w.car&&w.h>0&&touching(w,x,z,.51))?.car;
// Wheels leave the ground where it falls away faster than they do, over a crest or the lip of a steep street.
// `climb` is how fast the ground rose or fell under them, and the height above it is player.y.
function hop(dt,was,dx,dz){
  const now=elevation(player.x,player.z);
  if(!player.ground){
    player.air=(player.air||0)+dt;player.vY-=15*dt;player.y+=player.vY*dt;
    if(player.vY>0&&player.y>.4&&player.y>headroom(player.x,player.z)){player.y=max(0,headroom(player.x,player.z));player.vY=0}
    if(player.y>0)return;
    const fall=player.vY-(now-was)/dt;
    player.y=0;player.vY=0;player.ground=true;player.climb=(now-was)/dt;
    if(player.air>.3){landed();puff(player.x,.05,player.z,6,'dust',1.1,dx,dz);shake(clamp(-fall*.02,.03,.22));if(player.air>.85)reward('air',player.air)}
    player.air=0;return;
  }
  const climb=(now-was)/dt,drop=(player.climb||0)-15*dt-climb;
  if(prefs.motion&&!crowd.off&&drop>1.3&&hypot(dx,dz)>9&&player.climb!=null){
    // A little more than the real thing.
    player.ground=false;player.vY=player.climb+min(3.4,drop*.55);player.y=.02;player.air=0;
  }
  player.climb=climb;
}
let skidAt=0;
function skid(m,v,dt){
  if(!prefs.motion||state.time<skidAt)return;
  skidAt=state.time+.05;
  const s=sin(player.facing),c=cos(player.facing),side=chance()<.5?-.7:.7;
  puff(player.x+s*(m===2?1.1:.75)+c*side*(m-1),.05,player.z+c*(m===2?1.1:.75)-s*side*(m-1),1,'dust',.9);
  if(chance()<.35)note(chance(540,760),.11,0,'sawtooth',.008+v*.0003);
}
function look(e){
  if(state.locked||!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag.x=e.clientX;drag.y=e.clientY;
  drag.dist+=abs(dx)+abs(dy);
  state.yaw-=dx*(touch?.006:.005)*prefs.lookSpeed;
  pitchTo(state.pitch-dy*.004*prefs.lookSpeed*(prefs.invertY?-1:1));if(!state.photo)moving();
}
// Two-finger pinch zooms and pauses drag-to-look until the next touch.
function pinchMove(e){
  if(!touches.has(e.pointerId))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size!==2)return;
  const [a,b]=[...touches.values()],d=hypot(a.x-b.x,a.y-b.y);
  if(pinch&&!state.locked&&(!state.panel||state.photo))zoomTo(state.zoom+(pinch-d)*.0042);
  pinch=d;
}
function release(e){
  if(web.mouse===e.pointerId)web.mouse=null;
  touches.delete(e.pointerId);if(touches.size<2)pinch=null;
}
function stick(e){
  const r=$('pad').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const len=max(r.width*.34,hypot(x,y));
  joystick={x:x/len,y:y/len};
  $('thumb').style.transform='translate('+x/len*r.width*.34+'px,'+y/len*r.width*.34+'px)';
}
function listeners(){
  let canvas=$('scene');
  canvas.addEventListener('pointerdown',e=>{
    if(state.panel&&!state.photo||e.button>0)return;
    // A drum beat counts from the press, with any number of fingers.
    if(state.activity?.i===3){beat(state.activity,+(e.clientX>innerWidth/2));return}
    canvas.setPointerCapture(e.pointerId);
    if(state.mode===SWING&&!state.panel&&e.pointerType==='mouse'&&!player.fall){web.mouse=e.pointerId;web.tap=true}
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size>1){drag=null;pinch=null;pinchMove(e);return}
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,dist:0};
  });
  canvas.addEventListener('pointermove',e=>{pinchMove(e);look(e)});
  canvas.addEventListener('pointerup',e=>{
    release(e);
    if(drag&&drag.id===e.pointerId){
      if(drag.dist<6&&state.activity)activityTap(e);
      drag=null;
    }
  });
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('lostpointercapture',e=>{release(e);if(drag&&drag.id===e.pointerId)drag=null});
  canvas.addEventListener('wheel',e=>{
    if(!state.locked&&(!state.panel||state.photo))zoomTo(state.zoom+e.deltaY*.00095);
  },{passive:true});
  $('pad').onpointerdown=e=>{stickId=e.pointerId;e.currentTarget.setPointerCapture(stickId);stick(e)};
  $('pad').onpointermove=e=>{if(stickId===e.pointerId)stick(e)};
  $('pad').onlostpointercapture=()=>{stickId=null;joystick={x:0,y:0};$('thumb').style.transform=''};
  for(let id of ['jump','descend']){
    $(id).onpointerdown=e=>{
      e.currentTarget.setPointerCapture(e.pointerId);
      const action=id==='descend'?'lower':state.mode===SWING?'sling':state.mode===3?'rise':'boost';
      keys.add(action);if(!state.mode||action==='sling')jump();
    };
    $(id).onlostpointercapture=()=>{for(let k of (id==='descend'?['lower']:['boost','rise','sling']))keys.delete(k)};
  }
  $('zip').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.add('zip')};
  $('zip').onlostpointercapture=()=>keys.delete('zip');
  $('emote').onclick=()=>emote();
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(+b.dataset.mode));
  addEventListener('pointerdown',e=>{
    tabbing=false;tabbed.delete(e.target.closest('button'));
    inputKind(e.pointerType==='touch'?'touch':'keyboard');
  },true);
  addEventListener('keydown',e=>{tabbing=e.key==='Tab'},true);
  addEventListener('focusin',e=>{if(tabbing)tabbed.add(e.target)});
  addEventListener('keydown',e=>{
    const k=e.code;
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    inputKind('keyboard');
    // Holding Enter would press a focused button again and again: skip tour stops, or draw and erase the same dot.
    if(e.repeat&&/Enter$/.test(k)&&/^(BUTTON|A)$/.test(e.target.tagName)){e.preventDefault();return}
    if(k==='Escape'){dismiss();return}
    if(state.photo){
      if(k.startsWith('Arrow')||k.startsWith('Page')||['Minus','NumpadSubtract','Equal','NumpadAdd'].includes(k)){
        e.preventDefault();keys.add(k);
      }else if(!e.repeat)photoKey(e);
      return;
    }
    if(state.panel){labKey(e);return}
    if(state.title&&titleKey(e))return;
    if(inLab()&&lab.keys.includes(k)){labKey(e);return}
    if(!gameKey(k))return;
    if(k==='Space'||k.startsWith('Arrow')||k.startsWith('Page'))e.preventDefault();
    keys.add(k);
    if(e.repeat)return;
    if(state.activity&&activityKey(k))return;
    if(k==='Space')jump();
    if(k==='KeyV')toggleSound();
    if(k==='KeyB')emote(false);
    if(k==='KeyR')emote(true);
    if(k==='KeyX')toggleEyes();
    if(k==='KeyF')interact();
    if(k==='KeyG'&&!state.activity)followGoal();
    if(k==='KeyP')photoMode();
    if(state.activity)return;
    if(k==='KeyM')openMap();
    if(k==='Slash'&&!e.shiftKey){e.preventDefault();openMap(null,true);return}
    if(k==='KeyT')friendsPanel();
    if(k==='KeyE')eventsPanel();
    if(k==='KeyJ')journalPanel();
    if(k==='KeyH'||k==='Slash')settingsPanel();
    if(/^Digit[1-5]$/.test(k))setMode(+k.at(-1)-1);
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',clearInput);
  addEventListener('resize',resize);
  // Input, or a new window size, ends an idle stretch (see paced).
  for(const type of ['pointerdown','pointermove','pointerup','wheel','keydown','keyup','resize'])addEventListener(type,()=>pacing.input=performance.now(),{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{clearInput();previous=0});
}
// Whether a key pressed outside the menus is for the game. Playing on takes the focus off a button that was only
// clicked, or that the player walks away from. The drum needs its beat at the press, not when Space comes up, and
// Space has nothing to do on the travel mode in use.
function gameKey(k){
  const el=document.activeElement,scene=$('scene');
  if(el===scene||!/^(Space|Arrow|Key|Digit|Page|Minus|Equal|Slash)/.test(k))return true;
  const reached=tabbed.has(el);
  if(k==='Space'&&reached&&!el.matches('#drum,[data-mode][aria-pressed=true]'))return false;
  if(!reached||!state.locked&&/^(Arrow|Key[WASD]$)/.test(k))scene.focus({preventScroll:true});
  return true;
}
// Standard-mapping gamepads, polled each frame. Buttons act once per press.
function pollPad(){
  let g;
  try{g=[...navigator.getGamepads?.()||[]].find(p=>p&&p.connected)}catch{}
  if(!g){
    if(padMoved){joystick={x:0,y:0};padMoved=false}
    for(const k in padKeys)if(padKeys[k])keys.delete(k);
    padLook={x:0,y:0};padHeld=[];padKeys={};return;
  }
  const axis=i=>{const v=g.axes[i]||0;return abs(v)<.18?0:(v-Math.sign(v)*.18)/.82};
  const was=padHeld,held=padHeld=g.buttons.map(b=>!!b&&(b.pressed||b.value>.5)),hit=i=>held[i]&&!was[i];
  const x=axis(0),y=axis(1);
  if(held.some((h,i)=>h&&!was[i])||x||y||axis(2)||axis(3))inputKind('gamepad');
  if(held.includes(true)||x||y||axis(2)||axis(3))pacing.input=performance.now();
  if(stickId===null&&(x||y||padMoved)){joystick={x,y};padMoved=!!(x||y)}
  padLook=state.locked?{x:0,y:0}:{x:axis(2),y:axis(3)};
  for(const [key,on] of [['boost',held[0]&&state.mode!==SWING||held[6]||held[7]],['padSling',state.mode===SWING&&held[0]],['rise',held[5]],['lower',held[4]]]){
    if(on!==!!padKeys[key]){if(on)keys.add(key);else keys.delete(key);padKeys[key]=on}
  }
  if(state.title&&!state.panel){titlePad(held,hit,x,y);return}
  const busy=state.panel&&!state.photo;
  if(hit(1)&&(state.panel||state.activity||state.target))dismiss();
  else if(hit(9))state.panel==='settings'?closePanel():!state.panel&&!state.activity&&settingsPanel();
  else if(hit(3)&&state.activity?.i===TOUR)state.panel==='tourMenu'?closePanel():tourMenu(state.activity);
  else if(hit(3))state.panel==='map'?closePanel():!state.panel&&!state.activity&&openMap();
  else if(hit(8))state.panel==='journal'?closePanel():!state.panel&&(state.activity?toggleSound():journalPanel());
  // A direction already held when a menu opens waits for a release, so it can't move the focus.
  if(!busy){padDir=padDirection(held,x,y);padRepeat=Infinity}
  // In photo mode the right stick and bumpers control the camera. B closes it.
  if(state.photo){
    if(hit(12))$('lineUp')?.click();
    if(hit(15))$('sceneLight')?.click();
    if(hit(2))$('photoPose')?.click();
    if(hit(3))$('selfie').click();
    if(hit(0))$('capture').click();
    return;
  }
  if(busy){padMenu(held,hit,x,y);return}
  if(labPad(hit))return;
  if(state.activity?.i===CLASS_PHOTO){
    if(hit(0))$('tossCaps').click();
    else if(hit(2))$('saveClassPhoto').click();
    return;
  }
  if(state.activity?.i===TOUR){
    if(hit(0))tourKey('Space');
    else if(hit(2))tourKey('KeyF');
    else if(hit(14)||hit(4))tourKey('ArrowLeft');
    else if(hit(15)||hit(5))tourKey('ArrowRight');
    return;
  }
  if(hit(0)){if(!state.activity||!activityKey('Space'))jump()}
  if(hit(2)){if([3,WATERFIRE].includes(state.activity?.i))activityKey('KeyF');else interact()}
  if(hit(10)||hit(5)&&state.mode===SWING)emote();
  if(hit(4)&&!state.activity&&state.mode<3)toggleEyes();
  if(hit(11))state.activity?activityKey('KeyG'):followGoal();
  // The D-pad plays the organ, takes a photo in a room and steers the other activities.
  const act=state.activity?.i;
  [12,15,13,14].forEach((b,i)=>{
    if(!hit(b))return;
    if(act===undefined)setMode(i===3&&state.mode===3?SWING:i);
    else if(act===-1){if(b===12)photoMode()}
    else activityKey(act===1?['KeyS','KeyF','KeyD','KeyA'][i]:['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][i]);
  });
}
const padDirection=(held,x,y)=>held[12]||held[14]||y<-.5||x<-.5?-1:held[13]||held[15]||y>.5||x>.5?1:0;
function padMenu(held,hit,x,y){
  const dir=padDirection(held,x,y),now=performance.now();
  if(state.panel==='bandDraw'&&state.activity?.padBoard?.(held,hit,x,y)){padDir=dir;padRepeat=Infinity;return}
  if(labPad(hit)){padDir=dir;padRepeat=Infinity;return}
  if(dir&&(dir!==padDir||now>=padRepeat)){
    padRepeat=now+(dir===padDir?140:420);
    const items=focusables(),n=items.length,i=items.indexOf(document.activeElement);
    if(n)items[i<0?(dir>0?0:n-1):(i+dir+n)%n].focus({focusVisible:true});
  }
  padDir=dir;
  const el=document.activeElement;
  if(!el||!$('overlay').contains(el))return;
  if(hit(0)&&/^(BUTTON|A)$/.test(el.tagName)&&!guarded())el.click();
  const step=(hit(5)?1:0)-(hit(4)?1:0);
  if(!step)return;
  if(state.panel==='wardrobe'&&el.type!=='range'){state.wardrobeStep(step,el.getAttribute('role')==='tab');return}
  if(el.type==='range'){step>0?el.stepUp():el.stepDown();el.dispatchEvent(new Event('input'))}
  else if(el.tagName==='SELECT'){el.selectedIndex=clamp(el.selectedIndex+step,0,el.options.length-1);el.dispatchEvent(new Event('change'))}
  else if(state.panel==='board')scrollBoard(step);
}
// A lost GPU context blanks the canvas. Three.js restores itself; the shadow map,
// sun and detail caches must be refreshed by hand. Saved progress survives a reload.
function watchContext(){
  const canvas=$('scene'),box=$('glLost');
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();clearTimeout(lostTimer);
    box.innerHTML='<b>Graphics paused</b><span>Restoring…</span>';box.hidden=false;
    lostTimer=setTimeout(()=>{
      box.insertAdjacentHTML('beforeend','<button class="primary" id="reloadGame">Reload</button><span class="small">Your progress is saved.</span>');
      $('reloadGame').onclick=()=>{save();location.reload()};
    },5000);
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    clearTimeout(lostTimer);box.hidden=true;box.innerHTML='';
    renderer.shadowMap.needsUpdate=true;sunHour=-1;visibilityCache.x=Infinity;
    previous=0;mapTime=-1;lastViewport=0;
  });
}
function start(){
  layout();known={bears:bears.map(b=>b.id),visited:locations.map(p=>p.id),courses:courses.map(c=>c.id),best:[...records,...oldRecords].map(r=>r[0]).concat(Object.keys(feats),runs.flatMap(runKeys)),pots:birbs.map(p=>p.id),honors:honors.map(h=>h.id),look:cleanLook,bear:cleanBear,closet:cleanCloset,outfits:clothColors.length};Object.assign(prefs,sanitize(prefs,known));checkStorage();
  placeBirbs();updateOrders=prepareOrders();updateJos=prepareJos();colorJersey();dynamic.traverse(o=>o.castShadow=false);makeClouds();atmosphere();refreshSun();resize();setupHUD();listeners();bindUI();if(wantsTitle())openTitle();
  // Queue every outdoor shader before the first frame, so the driver compiles them side by side rather than one
  // by one as that frame meets them: the campus shows about 30 ms sooner.
  watchContext();drawMini();renderer.compile(scene,camera);requestAnimationFrame(frame);
}
// Frame pacing. Auto and Low draw about 60 frames a second and High every frame the display shows. A still scene
// (no input and an unmoving camera for three seconds, no event or game of catch) draws about 30, and any input
// draws on the next refresh. Frames fall on every k-th display refresh, so they stay evenly spaced; the refresh
// interval is a low percentile of recent callback gaps, which slow frames don't stretch. While Auto has lowered
// the resolution it draws every refresh too: only quick frames tell it there is room to raise it again.
const pacing={off:false,gaps:new Float64Array(24).fill(1000/60),sorted:new Float64Array(24),n:0,refresh:1000/60,prev:0,last:0,
  step:1,input:0,still:0,idle:false,eye:new T.Vector3(),turn:new T.Quaternion(),fov:0};
// Refreshes per drawn frame: the rate nearest the target, rounding towards faster (120 Hz → 60 fps, 144 → 72,
// 165 → 55, idle 144 → 28.8). Events and mini-games never drop below 60.
const frameStep=(hz,fps,event)=>{const k=max(1,floor(hz/fps+.25));return event?min(k,max(1,floor(hz/59.5))):k};
function paced(time){
  const p=pacing,gap=time-p.prev;p.prev=time;
  if(gap>2&&gap<200){p.gaps[p.n++%24]=gap;if(p.n%8===0){p.sorted.set(p.gaps);p.refresh=p.sorted.sort()[6]}}
  if(p.off){p.idle=false;return true}
  if(camera.position.distanceToSquared(p.eye)>1e-6||1-abs(camera.quaternion.dot(p.turn))>1e-7||abs(camera.fov-p.fov)>.01){
    p.eye.copy(camera.position);p.turn.copy(camera.quaternion);p.fov=camera.fov;p.still=time;
  }
  const held=keys.size||touches.size||stickId!==null;
  const idle=!state.activity&&!held&&time-p.input>3000&&time-p.still>3000&&!catchGame.pass.includes(2);
  const wake=p.idle&&!idle;p.idle=idle;
  const full=prefs.quality==='High'||prefs.quality==='Auto'&&adaptive.scale<1;
  p.step=frameStep(1000/p.refresh,idle?30:full?Infinity:60,!!state.activity);
  if(!wake&&time>=p.last&&time-p.last<(p.step-.5)*p.refresh)return false;
  p.last=time;return true;
}
// Shader warm-up. The frame that first needs a shader program waits for it to compile: on a fast laptop about
// 130 ms for a room's first visit and 100 ms for switching shadows off, far longer on slow machines. So after the
// first frame compile them ahead, one step at a time while nothing moves (an idle view, or a menu over the paused
// scene): each room, built once and let go (three.js keeps compiled programs for later materials), then the
// outdoor scene with shadows switched, and lastly the stadium. Compiling only queues the work, which the driver finishes in the
// background; nothing is drawn with these programs until they're needed.
const warmup={off:false,queue:null};
function warmShaders(){
  if(warmup.off||warmup.queue)return;
  warmup.queue=[...Object.keys(interiors),'outdoors','halftime'];
  const later=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:4000}):setTimeout(f,300);
  const next=()=>{
    const still=pacing.idle||state.title||state.panel&&!state.photo&&state.panel!=='weather';
    if(!still||state.activity||renderer.getContext().isContextLost()){setTimeout(()=>later(next),1000);return}
    const step=warmup.queue.shift();
    try{
      if(step==='outdoors')warmOutdoors();
      else if(step==='halftime'){
        const r=stadiumScene();
        try{renderer.compile(r.scene,camera)}finally{discard(r.geometry);discard(r.effect)}
      }else warmRoom(step);
    }catch(e){console.warn('Shader warm-up',step,e)}
    if(warmup.queue.length)later(next);
  };
  later(next);
}
function warmOutdoors(){
  // Compile with shadows switched, then again as they are, so every material draws with its current program.
  const map=renderer.shadowMap,on=map.enabled;
  map.enabled=!on;
  try{renderer.compile(scene,camera)}finally{map.enabled=on}
  renderer.compile(scene,camera);
}
function warmRoom(id){
  // Building a room draws random numbers: keep the sequence the game would see without the warm-up.
  const kept=seed;let r;
  try{r=roomScene(id,false)}finally{seed=kept}
  r.scene.add(avatar,blob,dust);
  try{renderer.compile(r.scene,camera)}finally{dynamic.add(avatar,blob,dust);discard(r.geometry);discard(r.effect)}
}
// One bad frame must not stop the loop. Repeated failures offer a reload; a run of good frames clears the count.
let frameErrors=0,goodFrames=0;
function frame(time){
  let fatal=false;
  try{
    // Gamepads are read on every refresh, so a press ends an idle stretch at once.
    pollPad();
    if(paced(time)){tick(time);if(++goodFrames>90)frameErrors=0}
  }catch(e){
    console.error('Frame error',e);
    // Before the first frame shows, let the loader offer its reset instead.
    if(!$('loading').hidden){fatal=true;throw e}
    goodFrames=0;
    if(++frameErrors>3&&$('glLost').hidden){
      $('glLost').innerHTML='<b>Something went wrong</b><span>The campus keeps hitting a problem.</span><button class="primary" id="reloadGame">Reload</button><span class="small">Your progress is saved.</span><button class="sub" id="keepPlaying">Keep playing</button>';
      $('glLost').hidden=false;$('reloadGame').onclick=()=>{save();location.reload()};
      $('keepPlaying').onclick=()=>{$('glLost').hidden=true;frameErrors=goodFrames=0};
    }
  }finally{
    if(!fatal){requestAnimationFrame(frame);}
  }
}
function tick(time){
  if(party.joined)partyTick(time,previous?min(.1,(time-previous)/1000):0);
  updateAmbience();
  if(state.panel&&!state.photo&&state.panel!=='weather'&&previous&&lastViewport===innerWidth*32768+innerHeight)return;
  lastViewport=innerWidth*32768+innerHeight;
  let dt=previous?min(.17,(time-previous)/1000):0;previous=time;
  adaptQuality(dt);
  if(!state.panel&&!document.hidden){
    tickClock(dt);
    state.time+=dt;
    if(!state.locked) {
      const n=max(1,Math.ceil(dt*45));
      for(let j=0;j<n;j++)walk(dt/n);
    }
    walkStudents(prefs.motion?dt:0);moveTraffic(prefs.motion?dt:0);moveCrowd(prefs.motion?dt:0);
    tendChairs(dt);tickBus(dt);runTick(dt);tickBirbs();if(!state.title)tickOrder(dt);tickHonors(dt);
    if(state.activity)updateActivity(dt);else freeSounds(dt);
  }else if(state.photo)aim(dt);
  speedKick(dt);
  // Re-render the shadow map only when the view moves on or the clock has run a while.
  if(distance(sun.target.position,sunCenter())>16||abs(state.hour-sunHour)>(prefs.clock?.25:.1))refreshSun();
  animatePlayer();pose();poseFall();updateCamera();if(state.title)titleTick(dt);if(state.mode===SWING)indicateHook();updateOrders();updateJos();
  if(!state.activity?.room){airMotion();updateDetail()}
  if(state.photo)framePhoto();
  if(!state.panel&&!state.title&&(state.time-mapTime>.09||mapTime<0))showSpeed();
  if(!state.panel&&!state.title&&!state.activity&&(state.time-mapTime>.09||mapTime<0)){updateLocation();worldLabel();updateGoal();if(state.run)runBar();drawMini();mapTime=state.time}
  drawScene(playScene(),camera);
  if(!$('loading').hidden){$('loading').hidden=true;warmShaders();if(onlinePath&&location.hash==='#online'){history.replaceState(null,'',location.pathname);goOnline()}}
}
start();
