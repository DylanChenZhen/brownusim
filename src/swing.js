// Web swing. The rope has one fixed end on a real cornice, ridge or branch.
// Coordinates on the line and velocities are world metres. Only player.y is
// relative to the ground, which changes rapidly on College Hill.
const SWING=4;
const web={line:null,last:null,target:null,next:0,cast:0,cool:0,held:false,wall:null,clings:0,
  lean:0,tilt:0,look:0,roll:0,chain:0,length:0,record:0,age:0,land:-5,hand:1,mouse:null};
const slingHeight=1.23,webRadius=.48;
function registerRoof(g,w,d,y,rise,ridge){
  // Keep the same axes and hip lengths as the roof mesh, relative to the
  // main walls. Small porch pediments have no effect on the main roof.
  let root=g;
  while(root&&!root.userData.hall)root=root.parent;
  const b=root?.userData.hall;
  if(!b||w*d<b.w*b.d*.68||b.roof&&w*d<4*b.roof.span*b.roof.half)return;
  g.updateWorldMatrix(true,false);
  const e=g.matrixWorld.elements;
  b.roof={x:e[12]-b.x,z:e[14]-b.z,ux:e[0],uz:e[2],half:d/2,span:w/2,hipped:(1-ridge)*w/2,h:y+e[13],rise};
}
function webTop(b,x,z){
  const q=b.roof,base=b.base??elevation(b.x,b.z);
  if(!q)return base+b.h;
  const dx=x-b.x-q.x,dz=z-b.z-q.z;
  const across=abs(dz*q.ux-dx*q.uz)/q.half;
  const end=q.hipped?(abs(dx*q.ux+dz*q.uz)-q.span)/q.hipped+1:0;
  return base+q.h+q.rise*max(0,1-max(across,end));
}
// Highest walkable surface at this height. One radius is used for both
// ascent and landing so that a wall cannot catch a toe at its own parapet.
function webFloor(x,z,y,pad=.13){
  let floor=elevation(x,z);
  for(const b of wallsAt(x,z))if(!b.trunk&&touching(b,x,z,webRadius)){
    const h=webTop(b,x,z);
    if(h>floor&&h<=y+pad)floor=h;
  }
  return floor;
}
function webObstruction(x,z,y,step=.09,r=webRadius){
  if(x<world.minX||x>world.maxX||z<world.minZ||z>world.maxZ)return webBoundary;
  let hit=null,top=y+step;
  for(const b of wallsAt(x,z)){
    if(b.trunk||!touching(b,x,z,r)||b.underside&&y+2.24<b.base+b.underside)continue;
    const height=webTop(b,x,z);
    if(height>top){hit=b;top=height}
  }
  if(!state.openGate&&abs(x-gateX)<.42+r&&abs(z-gateZ)<4.1+r&&y<elevation(x,z)+6.7)return webGate;
  return hit;
}
const webBoundary={h:Infinity},webGate={h:6.7};
function resetWeb(){
  Object.assign(web,{line:null,last:null,target:null,next:0,cast:0,cool:0,held:false,wall:null,clings:0,lean:0,
    tilt:0,look:0,roll:0,chain:0,length:0,age:0,land:-5,hand:1,mouse:null});
  webDisplay.visible=false;
  if($('hook'))$('hook').hidden=true;
}
function sightLine(h,x,y,z,walls){
  const dx=h.x-x,dz=h.z-z;
  for(const b of walls){
    if(b.trunk||b.h<3||b===h.b&&h.branch)continue;
    const t=entersWall(b,x,z,dx,dz,0);
    if(t>=.993)continue;
    // The near edge of the same sloping roof may sit below this line.
    if(webTop(b,x+dx*t,z+dz*t)>lerp(y,h.y,t)+.18)return false;
    if(b.roof){
      for(let u=t+.08;u<.99;u+=.09){
        const X=x+dx*u,Z=z+dz*u;
        if(!touching(b,X,Z,.001))break;
        if(webTop(b,X,Z)>lerp(y,h.y,u)+.18)return false;
      }
    }
  }
  return true;
}
function findHook(){
  const {x,z}=player,y=elevation(x,z)+player.y+slingHeight;
  const fx=-sin(state.yaw),fz=-cos(state.yaw),span=68;
  const area=wallsIn(x-span,x+span,z-span,z+span),choices=[];
  const ahead=clamp(26+player.speed*.24,26,36);
  function offer(b,X,Z,branch=false){
    const dx=X-x,dz=Z-z,forward=fx*dx+fz*dz;
    if(forward<3||forward>span)return;
    const off=abs(fx*dz-fz*dx);
    if(off>forward*1.48||off>36)return;
    const Y=webTop(b,X,Z)+(branch?b.h*.45:.12),lift=Y-y;
    if(lift<1.55||lift>57)return;
    // Favor a high line to one side, rather than running straight into a
    // wall. A tower ahead can pull Bruno up from the pavement, too.
    const score=abs(forward-ahead)*.72+abs(off-11)*.76+max(0,off-forward*.51)*1.8
      +abs(lift-(16+max(0,state.pitch)*43))*.83+(branch?6:0)+(b===web.last?14:0);
    choices.push({x:X,y:Y,z:Z,b,score,branch});
  }
  for(const b of area){
    if(b.trunk){offer(b,b.x,b.z,true);continue}
    if(b.h<5||b.car||b.w<2||b.d<2)continue;
    const p=b.poly||boxOutline(b);
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const dx=p[i]-p[j],dz=p[i+1]-p[j+1],n=max(1,Math.ceil(hypot(dx,dz)/10));
      for(let k=0;k<n;k++)offer(b,p[j]+dx*k/n,p[j+1]+dz*k/n);
    }
    if(b.roof){
      const q=b.roof;
      for(const s of [-1,0,1])offer(b,b.x+q.x+s*q.ux*(q.span-q.hipped),b.z+q.z+s*q.uz*(q.span-q.hipped));
    }
  }
  choices.sort((a,b)=>a.score-b.score);
  return choices.slice(0,32).find(h=>sightLine(h,x,y,z,area))||null;
}

function hookWeb(h,fx,fz){
  const dx=h.x-player.x,dz=h.z-player.z,dy=h.y-elevation(player.x,player.z)-player.y-slingHeight;
  web.hand=fx*dz-fz*dx>0?1:0;
  web.line={...h,length:hypot(dx,dy,dz),age:0,taut:0};
  web.last=h.b;web.target=null;web.chain++;
  // A pluck at the paw, then one at the hook.
  note(710,.094,0,'triangle',.045);note(1370,.08,.036,'sine',.026);
  note(326+min(web.chain,7)*23,.19,.103,'triangle',.042);
}
function unhook(flick=0){
  if(!web.line)return;
  web.line=null;web.cool=.15;web.next=0;
  if(flick){
    player.vY=min(20,max(player.vY,0)+flick);
    note(410,.12,0,'sine',.033);note(645,.16,.055,'sine',.031);
  }
}
function finishChain(){
  const m=round(web.length);
  if(web.chain>=2&&m>prefs.webRun&&m>=50){
    prefs.webRun=m;save();toast('Best web run · '+m+' m in '+web.chain+' swings','web',2500);
  }
  web.length=web.chain=0;web.last=null;
}
function spring(fx,fz,high){
  const pace=player.vx*fx+player.vz*fz;
  const gain=max(0,(high?19:14)-pace);
  player.vx+=fx*gain;player.vz+=fz*gain;
  player.vY=(high?17.6:14)+(player.y>3?2:0);
  player.ground=false;web.age=0;
  note(217,.18,0,'triangle',.045);note(367,.2,.052,'sine',.047);
}
function drawIn(dt,fx,fz,high){
  const a=web.line;
  a.age+=dt;
  const dx=a.x-player.x,dz=a.z-player.z,dy=a.y-elevation(player.x,player.z)-player.y-slingHeight;
  const d=max(.01,hypot(dx,dy,dz)),nx=dx/d,ny=dy/d,nz=dz/d;
  const forward=dx*fx+dz*fz;
  if(forward< -5||dy<-.8||d<2.6||a.age>2.35){
    unhook(a.age>.22&&dy>=-.8?6.5:0);return;
  }
  // The paw reels in slack on approach. Once the line is taut its
  // constraint acts radially, leaving the tangential velocity alone.
  const approach=player.vx*nx+player.vY*ny+player.vz*nz;
  const reel=clamp(forward/d*18+(high?7:0),0,24);
  a.length=max(2.6,min(d,a.length)-reel*dt);
  const pull=clamp((d-a.length)/max(.001,dt)-approach,0,(high?85:61)*dt);
  a.taut=pull;
  player.vx+=pull*nx;player.vz+=pull*nz;player.vY+=pull*ny;
  // A short pull helps clear an edge when swinging toward a tall facade.
  if(forward>0&&dy>2)player.vY+=min(14,ny*18)*dt;
}
// Subdivide fast landings so even a narrow parapet can catch the bear.
function webStep(dt,fx,fz,climbing,high){
  const x0=player.x,z0=player.z,up=player.vY*dt;
  let y=elevation(x0,z0)+player.y;
  const n=max(1,Math.ceil(max(hypot(player.vx,player.vz)*dt,abs(up))/.28));
  const step=dt/n;
  let face=null;
  for(let i=0;i<n;i++){
    const x=player.x,z=player.z,X=x+player.vx*step,Z=z+player.vz*step;
    const safety=player.ground?.65:.12;
    const hit=webObstruction(X,Z,y,safety);
    if(!hit){player.x=X;player.z=Z}
    else{
      // Slide along a wall when brushing it. When aimed into a wall while
      // running or swinging, turn the forward momentum into a climb.
      let blockedX=false,blockedZ=false;
      if(!webObstruction(X,z,y,safety))player.x=X;else blockedX=true;
      if(!webObstruction(player.x,Z,y,safety))player.z=Z;else blockedZ=true;
      const closing=(blockedX?fx*player.vx:0)+(blockedZ?fz*player.vz:0);
      if(hit!==webBoundary&&climbing&&closing>.002&&hit.h>1.1&&!hit.car&&hit!==webGate)face=hit;
      if(blockedX)player.vx=0;
      if(blockedZ)player.vz=0;
    }
    const floor=webFloor(player.x,player.z,y,safety);
    if(player.ground&&y-floor>.63){player.ground=false;player.vY=0}
    if(face){
      if(!web.wall){
        unhook();player.vY=clamp(max(player.vY,player.speed*.69,10),10,19);
        note(164,.12,0,'triangle',.036);
      }
      web.wall=face;player.ground=false;
      player.vY=lerp(player.vY,high?18:11.8,1-Math.exp(-step*9));
    }
    let next=player.ground?floor:y+player.vY*step;
    if(player.vY>0)for(const b of wallsAt(player.x,player.z)){
      if(!b.underside||!touching(b,player.x,player.z,webRadius))continue;
      const cap=b.base+b.underside-2.25;
      if(y<=cap+.01&&next>cap){player.vY=0;next=cap;unhook();web.wall=null}
    }
    if(!player.ground&&next<=floor&&player.vY<=0){
      player.ground=true;web.wall=null;
      if(player.vY< -3.6){
        web.land=state.time;
        state.landAt=state.time;dust.position.set(player.x,floor,player.z);
        note(100,.19,0,'sine',.09);note(68,.2,.018,'triangle',.052);
      }
      unhook();finishChain();
    }
    if(player.ground){next=floor;player.vY=0}
    const ceiling=world.glideMax+elevation(player.x,player.z);
    if(next>ceiling){next=ceiling;player.vY=min(player.vY,0);unhook()}
    y=max(next,floor);
  }
  player.y=max(0,y-elevation(player.x,player.z));
  const traveled=hypot(player.x-x0,player.z-z0);
  if(!player.ground&&web.chain)web.length+=traveled;
  if(web.wall&&!face){
    // Clearing the lip of the roof gives a small vault onto it.
    if(climbing&&player.vY>0){
      player.vx+=fx*6;player.vz+=fz*6;player.vY=max(5,player.vY*.66);
    }
    web.wall=null;
  }
  player.speed=hypot(player.vx,player.vz);
  const gait=face?abs(player.vY)*dt:traveled;
  if(gait<.001)player.phase=turn(player.phase,0,1-Math.exp(-dt*13));
  else player.phase+=gait*1.32;
  if(player.y<.04&&inRiver(player.x,player.z)){
    resetWeb();plunge(player.vx,player.vz);
  }
}
function swingWalk(dt,f,side,spin,high){
  if(!dt)return;
  const fire=pressed('Space','sling','padSling')||web.mouse!==null||web.tap,down=pressed('KeyQ','KeyC','lower');
  web.tap=false;
  if(fire||down||high)moving();
  const steering=clamp(spin-side,-1,1);
  state.yaw+=steering*dt*(player.ground?2.68:2.15);
  const fx=-sin(state.yaw),fz=-cos(state.yaw);
  web.cool=max(0,web.cool-dt);web.age+=dt;
  // Space can be held for an entire run. Let go on the upswing to
  // carry the velocity out of the arc or drop a line early to descend.
  if(!fire||down){
    unhook();
    if(web.wall&&(!f&&web.held||down)){
      if(!down){player.vx=-fx*7;player.vz=-fz*7;player.vY=11}
      web.wall=null;
    }
  }
  if(fire&&!down&&player.ground){
    spring(fx,fz,high);web.next=0;
  }
  if(fire&&!down&&!web.line&&!web.wall&&!web.cool&&(!web.held||web.next<=state.time)){
    const hook=findHook();
    if(hook)hookWeb(hook,fx,fz);
    web.next=state.time+.09;
  }
  web.held=fire;
  const climbing=(fire||f>.12)&&!down&&f>-.25;
  if(player.ground){
    const pace=(high?15:8.2)*f,k=1-Math.exp(-dt*(f?9:13));
    player.vx=lerp(player.vx,fx*pace,k);player.vz=lerp(player.vz,fz*pace,k);
    if(!f&&player.speed<.04)player.vx=player.vz=0;
  }else{
    // The bear can bank and pump without instantly rotating the velocity
    // with the camera. A dive trades altitude for speed.
    const along=player.vx*fx+player.vz*fz,sideways=player.vz*fx-player.vx*fz;
    const steer=1-Math.exp(-dt*(web.wall?11:fire||f?4.1:1.2));
    const pace=down?30:f<-.08?f*10:web.wall?climbing?7:0:(fire?1:f)*(high?33:25);
    let thrust=clamp(pace-along,-28*dt,18*dt);
    if(!f&&!fire&&!down)thrust=-along*dt*.16;
    if(!web.wall&&pace>=0&&along>pace&&f>=0)thrust=-along*dt*.15;
    player.vx+=fx*thrust+fz*sideways*steer;
    player.vz+=fz*thrust-fx*sideways*steer;
    player.vY-=dt*(down?46:20);
    if(web.line)drawIn(dt,fx,fz,high);
    const speed=hypot(player.vx,player.vz);
    if(speed>40){player.vx*=40/speed;player.vz*=40/speed}
    player.vY=clamp(player.vY,-37,22);
  }
  webStep(dt,fx,fz,climbing,high);
  const facing=web.wall||player.speed<.5?state.yaw:atan2(-player.vx,-player.vz);
  player.facing=turn(player.facing,facing,1-Math.exp(-dt*12));
  const attached=!!web.line;
  const bank=clamp(steering*.35+(attached?(web.hand?.18:-.18):0),-.55,.55);
  state.bank=lerp(state.bank,web.wall||player.ground?0:bank,1-Math.exp(-dt*7));
  const lift=player.ground?0:web.wall?.16:clamp(-.28+player.vY*.025,-1,.13);
  web.tilt=lerp(web.tilt,lift,1-Math.exp(-dt*8));
  web.look=lerp(web.look,prefs.motion&&!player.ground?clamp(player.vY*.012,-.28,.17):0,1-Math.exp(-dt*3.8));
  player.lift=0;
}

// Three tapered strands share a draw call. Each strand winds around the
// line between the raised paw and the hook as it shoots out, then tightens.
const webDisplay=group(dynamic),threadMesh=makeSilk();
webDisplay.add(threadMesh);webDisplay.visible=false;
const hookTip=group(webDisplay),tipGold=new T.MeshBasicMaterial({color:'#ffcf65'}),tipWhite=new T.MeshBasicMaterial({color:'#fffdf0'});
ball(hookTip,tipGold,0,0,0,.126);
for(let i=0;i<6;i++){
  const a=TAU*i/6;
  rod(hookTip,tipWhite,[0,0,0],[cos(a)*.28,sin(a)*.28,-.07],.018);
}
fuse(hookTip);
const fallingPaw=V(0,-1,0),webStart=V(),webEnd=V(),webAxis=V(),radialA=V(),radialB=V();
const silkCount=28;
function makeSilk(){
  const index=[],colors=[],v=new T.Color(),geo=new T.BufferGeometry();
  for(let s=0;s<3;s++)for(let j=0;j<=28;j++)for(let k=0;k<5;k++){
    const a=colors.length/3,b=k===4?a-4:a+1;
    if(j<28)index.push(a,b,a+5,b,b+5,a+5);
    v.set(['#fffbea','#e8f3ff','#ebbd64'][s]).multiplyScalar([1,.94,.74,.53,.75][k]);
    colors.push(v.r,v.g,v.b);
  }
  geo.setIndex(index);
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const strand=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  strand.frustumCulled=false;
  return strand;
}
function silk(mesh,start,end,cast,time,motion){
  const p=mesh.geometry.attributes.position;
  webAxis.subVectors(end,start).normalize();
  radialA.crossVectors(webAxis,abs(webAxis.y)>.99?faceOut:upright).normalize();
  radialB.crossVectors(webAxis,radialA);
  const reach=start.distanceTo(end);
  let idx=0;
  for(let i=0;i<3;i++)for(let j=0;j<=silkCount;j++){
    const t=j/silkCount,twist=TAU*(i/3+t*2.6-(motion?time:0)*.35);
    const curve=sin(t*PI)*min(1,reach/8),far=t*clamp(reach/28,0,2);
    const r=curve*((1-cast)*.63+.026+far*.013),thick=(i?.014:.032)+far*.018;
    const X=lerp(start.x,end.x,t),Z=lerp(start.z,end.z,t),Y=lerp(start.y,end.y,t)-curve*(.1+(1-cast)*.84);
    for(let k=0;k<5;k++){
      const a=r*cos(twist)+thick*cos(TAU*k/5),b=r*sin(twist)+thick*sin(TAU*k/5);
      p.setXYZ(idx++,X+a*radialA.x+b*radialB.x,Y+a*radialA.y+b*radialB.y,Z+a*radialA.z+b*radialB.z);
    }
  }
  p.needsUpdate=true;
}
function poseWeb(){
  const air=!player.ground&&!player.fall;
  const a=web.line;
  bruno.pivot.rotation.x=web.tilt;
  bruno.pivot.position.z=-sin(web.tilt)*.85;
  for(let i=0;i<2;i++){
    const arm=bruno.arms[i],leg=bruno.legs[i],s=i?1:-1;
    if(!air)continue;
    if(web.wall){
      arm.rotation.set(1.72+s*sin(player.phase)*.66,0,s*.37);
      leg.rotation.x=.28-s*sin(player.phase)*.91;
    }else if(a){
      if(i===web.hand){
        // Point the arm at the real attachment even while the body banks.
        webStart.set(a.x,a.y,a.z);
        bruno.body.worldToLocal(webStart).sub(arm.position).normalize();
        arm.quaternion.setFromUnitVectors(fallingPaw,webStart);
      }else arm.rotation.set(-.58,0,s*1.08);
      leg.rotation.x=i===web.hand?.78:-.69;
    }else{
      arm.rotation.set(-.26+s*.24,0,s*(1.17+.24*clamp(player.vY/12,-1,1)));
      leg.rotation.x=-.33+s*.54;
    }
  }
  const ground=elevation(player.x,player.z);
  const floor=webFloor(player.x,player.z,ground+player.y);
  if(floor>ground+.07){
    blob.position.y=floor+.064;blob.rotation.set(-PI/2,0,0);
  }
  webDisplay.visible=!!a&&!player.fall&&!state.hideBear;
  if(!webDisplay.visible)return;
  const cast=prefs.motion?clamp(a.age/.104,0,1):1;
  bruno.arms[web.hand].localToWorld(webStart.set(0,-.64,0));
  webEnd.set(a.x,a.y,a.z).lerp(webStart,1-cast);
  silk(threadMesh,webStart,webEnd,cast,state.time,prefs.motion);
  hookTip.position.copy(webEnd);hookTip.lookAt(webStart);hookTip.scale.setScalar(.9+min(1.6,webStart.distanceTo(webEnd)/30));
}
function indicateHook(){
  const mark=$('hook');
  if(state.panel||state.activity||player.fall||web.wall||web.line){mark.hidden=true;return}
  if(state.time>=web.next){web.target=findHook();web.next=state.time+.11}
  if(!web.target){mark.hidden=true;return}
  camera.updateMatrixWorld();
  const p=webStart.copy(web.target).project(camera);
  if(abs(p.z)>1||abs(p.x)>.93||abs(p.y)>.88){mark.hidden=true;return}
  mark.hidden=false;
  mark.style.transform='translate('+round((1+p.x)*innerWidth/2)+'px,'+round((1-p.y)*innerHeight/2)+'px)';
}
function swingStatus(){
  if(player.fall)return '';
  if(web.wall)return 'Wall climb';
  if(player.ground)return state.input==='gamepad'?'Hold A':state.input==='touch'?'Hold web':'Hold Space';
  if(pressed('KeyQ','KeyC','lower'))return 'Diving';
  if(web.chain)return (web.line?'Swing ':'Free · ')+(web.line?'×'+web.chain:round(web.length)+' m');
  return 'Airborne';
}
