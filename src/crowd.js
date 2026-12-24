// People on the paths, and what happens when somebody runs into something. Everyone here shares three draw calls: the
// figures close by, the simpler ones in the distance (both in folk.js) and the soft shadows. The dogs have a fourth.
//
// A tumble ("fall") is the same small simulation for a student and for Bruno: the hips fly, spin, bounce off the
// ground, walls and roofs, slide to rest, and after a moment the body gets up again. Heights are above the street.
const people=[], crowd={off:false,cast:null,shades:null,pups:null,guests:[],season:'',x:Infinity,z:0,ways:[],riders:[],dogs:[],seats:[],said:-9,knocked:0,streak:0,last:-9,cheered:-99};
const HIP=.86, LYING=.25, FALLING=15;
// The crowd draws its own random numbers, so it never changes how the campus is built.
let crowdSeed=20261221;
const chance=(a=0,b=1)=>{crowdSeed=crowdSeed*48271%2147483647;return a+(b-a)*(crowdSeed/2147483647)};
const choose=list=>list[floor(chance(0,list.length))];
const quips={
  bump:['Oh! Hi, Bruno.','Excuse me!','Sorry, sorry!','Careful!','Late for class?','Hey, Bruno!'],
  knock:['My iced coffee!','My thesis!','Not my laptop!','My Spicy With!','There goes my problem set.','Was that a bear?!','I’m telling the Herald!','My blueprints!','I just did my hair!','I had one page left!','Ow. Go Bruno, I guess.'],
  dodge:['Whoa!','Bear! BEAR!','Look out!','Slow down!'],
  seen:['Did you see that?','Ten out of ten.','Is everyone okay?','I got that on video.','Shake it off!'],
  bruno:['Is Bruno okay?','Shake it off, Bruno!','That’s going in the Herald.','Nice landing!'],
  sorry:['No worries, Bruno!','All good!','I’m fine. I’m fine!','You owe me a coffee.'],
  phone:['Hey! I was texting!','I didn’t see you there.','And… sent. Ow.','I was on a call!'],
  cycle:['My good bike!','I had the right of way!','I’m wearing a helmet. Mostly.','On your left! Too late.'],
  driver:['Bruno! Are you all right?','Sorry, Bruno!','That bear came out of nowhere!','Look both ways, Bruno!'],
  help:['Need a paw?','Up you get.','Easy does it.','Here, let me help.'],
  laugh:['Ha! Nine and a half.','I can’t breathe!','Do it again!','Only at Brown.'],
  film:['This is going online.','Hold still, I’m filming.','Wait, was that recording?'],
  wet:['Brr! That’s cold.','You smell like the river.','Did you just swim the Providence?']
};

// ---------- Figures
// `look` is what studentLook() in folk.js returns. A pose is arms, legs, the head, elbows and knees, as Folk.put() takes them.
function addPerson(x,z,yaw,look,walks=false){
  const p={x,z,y:0,yaw,look,walks,home:walks?null:{x,z,yaw},shown:false,arm:[0,0],armZ:[0,0],leg:[0,0],bend:[0,0],knee:[0,0],face:[0,0],bob:0,pose:new Float32Array(12),lean:0,tilt:0,born:-9,
    step:chance(0,9),pace:chance(1.05,1.75),nerve:chance(),fall:null,push:0,px:0,pz:0,dodge:0,hx:0,hz:1,wave:0,check:chance(0,.4),to:null,
    role:'walk',phone:false,lead:null,seat:null,dog:null,cycle:null,back:0,kerb:0,react:null};
  people.push(p);return p;
}
// Someone who sits on a bench from the start. They take no random numbers from the crowd's sequence.
function sitDown(x,z,yaw,look){
  const kept=crowdSeed;
  try{const p=addPerson(x,z,yaw,look);if(look.chair){look.chair=false;look.season='';dressPerson(look)}p.role='sit';p.bench=true;p.seat={x,z,yaw,by:p};p.phone=look.r[9]<.4;p.nerve=look.r[8]}finally{crowdSeed=kept}
}
const dogCount=5,dogCoats=[['#8a5a34','#e9d3ab',0],['#2f2a29','#a5673f',3],['#d9c3a0','#f6ecd6',2],['#f1ece2','#5b4334',1],['#6d6a68','#cfcac2',2]];
function buildCrowd(){
  const n=people.length+crowd.guests.length;
  crowd.cast=new Cast(dynamic,n);
  crowd.shades=new T.InstancedMesh(planeGeo,shadeMat.clone(),n+dogCount+loose.length);
  crowd.shades.instanceMatrix.setUsage(T.DynamicDrawUsage);crowd.shades.frustumCulled=false;crowd.shades.instanceMatrix.array.fill(0);dynamic.add(crowd.shades);
  crowd.pups=new Folk(dogCount,2);crowd.pups.frustumCulled=false;dynamic.add(crowd.pups);
  for(let i=0;i<dogCount;i++){
    const [coat,mark,breed]=dogCoats[i],look={dye:new Float32Array(8),has:new Float32Array([breed<<4*HAIR,0]),wide:1,phase:i*.19};
    look.dye.fill(packHue(coat));look.dye[TRIM]=packHue(mark);look.dye[HATS]=packHue(accents[i]);
    crowd.dogs.push({x:0,z:0,yaw:0,step:0,owner:null,look,size:[1,1.12,.86,.7,1.05][i]});
  }
  countSeats();shadeLoose();
}
const tint=new T.Color();

// ---------- Drawing
const root4=new T.Matrix4(),spot4=new T.Matrix4();
const turnQ=new T.Quaternion(),tipQ=new T.Quaternion(),axisV=V(),atV=V(),sizeV=V(),UP=V(0,1,0),limb=new T.Euler();
// Where a falling body's feet are, and how it is turned. `scale` is the figure's size.
function fallPose(f,x,z,yaw,scale,at,turned){
  tipQ.setFromAxisAngle(axisV.set(f.ax,0,f.az),f.angle);
  at.set(0,-HIP*scale,0).applyQuaternion(tipQ);
  at.x+=x;at.z+=z;at.y+=streetHeight(x,z)+f.h;
  turned.copy(tipQ).multiply(turnQ.setFromAxisAngle(UP,yaw));
}
function drawPerson(p,i){
  const shades=crowd.shades.instanceMatrix.array;
  if(!p.shown){
    if(p.drawn!==false){shades.fill(0,i*16,i*16+16);p.drawn=false}
    return;
  }
  p.drawn=true;
  // Someone who turns up in the distance grows into view rather than popping up.
  const s=p.look.scale*clamp((state.time-p.born)*2.4,.05,1),street=elevation(p.x,p.z);
  if(p.fall)fallPose(p.fall,p.x,p.z,p.yaw,s,atV,tipQ);
  else{
    atV.set(p.x,street+p.y+p.bob,p.z);tipQ.setFromAxisAngle(UP,p.yaw);
    if(p.tilt)tipQ.multiply(turnQ.setFromAxisAngle(axisV.set(1,0,0),p.tilt));
    if(p.lean)tipQ.premultiply(turnQ.setFromAxisAngle(axisV.set(p.pz,0,-p.px),p.lean));
  }
  root4.compose(atV,tipQ,sizeV.setScalar(s));
  const o=p.pose;
  for(let j=0;j<2;j++){o[j*2]=p.arm[j];o[j*2+1]=p.armZ[j];o[4+j]=p.leg[j];o[6+j]=p.face[j];o[8+j]=p.bend[j];o[10+j]=p.knee[j]}
  giveFolk(p.look,RIGHT,p.phone?1:p.prop??0);
  crowd.cast.add(root4,o,p.look,p.look.chair?SEAT:0);
  const flat=p.fall?.7+.3*abs(cos(p.fall.angle)):1;
  spot4.makeRotationX(-PI/2).scale(sizeV.set(1.5*s*(2-flat),1.05*s*(2-flat),1)).setPosition(p.x,street+.05,p.z);
  spot4.toArray(shades,i*16);
}
// The named classmates and others with joints of their own.
function drawGuests(){
  const shades=crowd.shades.instanceMatrix.array;
  crowd.guests.forEach(({g,body,person,look},i)=>{
    const at=(people.length+i)*16;
    if(!g.visible){shades.fill(0,at,at+16);return}
    g.updateWorldMatrix(true,true);if(look.season!==state.season)dressPerson(look);
    crowd.cast.add(body.matrixWorld,person.angles(),look);
    spot4.makeRotationX(-PI/2).scale(sizeV.set(1.72*look.scale,1.13*look.scale,1)).setPosition(g.position.x,g.position.y+.05,g.position.z).toArray(shades,at);
  });
}
const dogPose=new Float32Array(12);
function drawDogs(dt){
  const n=people.length+crowd.guests.length,shades=crowd.shades.instanceMatrix.array;let k=0;
  crowd.dogs.forEach((d,i)=>{
    const o=d.owner;
    if(o&&(!o.shown||o.dog!==d)){d.owner=null;o.dog=null}
    if(!d.owner){if(d.drawn!==false){shades.fill(0,(n+i)*16,(n+i+1)*16);d.drawn=false}return}
    d.drawn=true;
    // On the lead: a little ahead and to one side, and back to its person after a fright.
    const near=o.fall?.7:1.25,x=o.x+sin(o.yaw+.55)*near,z=o.z+cos(o.yaw+.55)*near,gap=hypot(x-d.x,z-d.z),go=gap>4?gap:min(gap,dt*(gap>.8?4.2:2)*clamp(gap*2,0,1));
    if(gap>.05){d.x+=(x-d.x)/gap*go;d.z+=(z-d.z)/gap*go;d.yaw=turn(d.yaw,gap>.3?atan2(x-d.x,z-d.z):o.yaw,1-Math.exp(-dt*8))}
    d.step+=go*9;const pace=min(1,go/max(dt,.001)*.8),y=elevation(d.x,d.z),t=state.time;
    root4.makeRotationY(d.yaw).scale(sizeV.setScalar(d.size)).setPosition(d.x,y+.02*pace*abs(sin(d.step)),d.z);
    // A trot moves the legs in crossed pairs. Standing, it looks about and sniffs.
    const swing=sin(d.step)*.62*pace,sniff=pace<.2?max(0,sin(t*.7+i*2)):0;
    dogPose[0]=swing;dogPose[2]=-swing;dogPose[4]=-swing;dogPose[5]=swing;dogPose[8]=sin(t*(o.fall?26:13)+i)*.6;
    dogPose[6]=pace<.2?.6*sin(t*.5+i):0;dogPose[7]=sniff*.55-.05;
    crowd.pups.put(k++,root4,dogPose,d.look);
    spot4.makeRotationX(-PI/2).scale(sizeV.set(.8*d.size,1.05*d.size,1)).setPosition(d.x,y+.05,d.z).toArray(shades,(n+i)*16);
  });
  crowd.pups.show(k);
}

// ---------- Speech bubbles, a few at a time
const bubbles=[];
function speak(p,kind,wait=0){
  if(!prefs.labels&&/seen|laugh|film|help/.test(kind))return;
  if(state.time-crowd.said<(kind==='knock'?.25:1.1)&&!wait)return;
  if(!wait)crowd.said=state.time;
  let b=bubbles.find(b=>b.until<state.time);
  if(!b){
    if(bubbles.length>3)b=bubbles.reduce((a,c)=>a.until<c.until?a:c);
    else{
      const map=texture(512,128,()=>{}),s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
      s.scale.set(4.3,1.075,1);s.renderOrder=6;s.visible=false;dynamic.add(s);b={s,map};bubbles.push(b);
    }
  }
  b.p=p;b.from=state.time+wait;b.until=b.from+2.1;b.s.visible=false;
  const c=b.map.image.getContext('2d'),text=choose(quips[kind]);
  c.clearRect(0,0,512,128);c.font='750 41px '+lettering;
  const w=min(500,c.measureText(text).width+52);
  c.fillStyle=paperColor;c.strokeStyle=inkColor;c.lineWidth=4;
  c.beginPath();roundRect(c,256-w/2,6,w,84,5);c.fill();c.stroke();
  c.beginPath();c.moveTo(238,87);c.lineTo(256,120);c.lineTo(276,87);c.fill();
  c.fillStyle='#3c211d';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,49,470);
  b.map.needsUpdate=true;
}
const fallenHeight=p=>{const f=p.g?p.fall?.fall:p.fall;return f?max(0,f.h-HIP):0};
function tickBubbles(){
  for(const b of bubbles){
    const t=state.time,on=t>=b.from&&t<b.until&&!state.photo&&(b.p===player||b.p.shown||b.p.g?.visible);
    b.s.visible=on;
    if(!on)continue;
    const at=b.p.g?b.p.g.position:b.p,q=min(1,(t-b.from)*7);
    b.s.position.set(at.x,elevation(at.x,at.z)+2.75+fallenHeight(b.p),at.z);
    // Shrink a bubble near the camera, so it never covers the view, and fade it out right in front of it.
    const far=b.s.position.distanceTo(camera.position),size=q*clamp(far/11,.2,1.35);
    b.s.scale.set(4.3*size,1.075*size,1);
    b.s.material.opacity=min(1,(b.until-t)*4,max(0,far-2.5)*.6);
  }
}

// ---------- Loose papers and coffee cups
const scraps=[];let scrapMesh,scrapNext=0;
function scatter(x,y,z,vx,vz,n){
  if(!prefs.motion)return;
  if(!scrapMesh){
    scrapMesh=new T.InstancedMesh(cubeGeo,persistent('#ffffff'),56);
    scrapMesh.instanceMatrix.array.fill(0);scrapMesh.frustumCulled=false;dynamic.add(scrapMesh);
    for(let i=0;i<56;i++){scraps.push({t:9});scrapMesh.setColorAt(i,tint.set(['#fffdf4','#fff3d9','#f4f7ff','#c9d9ec','#fffdf4','#a5673f','#d8433b'][i%7]))}
  }
  for(let i=0;i<n;i++){
    const a=chance(0,TAU),v=chance(.6,3.2);
    scraps[scrapNext++%56]={t:0,x,y:y+chance(0,.5),z,vx:vx*chance(.2,.8)+cos(a)*v,vz:vz*chance(.2,.8)+sin(a)*v,vy:chance(2.5,6),a:chance(0,6),spin:chance(-9,9),cup:scrapNext%7===5};
  }
}
function tickScraps(dt){
  tickPuffs(dt);
  if(!scrapMesh)return;
  scrapMesh.visible=scraps.some(s=>s.t<=4.5);if(!scrapMesh.visible)return;
  scraps.forEach((s,i)=>{
    if(s.t>4.5)return;
    s.t+=dt;
    const drag=Math.exp(-dt*(s.cup?.4:2.1));
    s.vx*=drag;s.vz*=drag;s.vy=max(s.cup?-16:-1.5,s.vy-dt*(s.cup?15:9));
    s.y+=s.vy*dt;
    if(s.y<.03){s.y=.03;s.vx*=.8;s.vz*=.8;s.spin*=.8}else s.a+=s.spin*dt;
    s.x+=s.vx*dt;s.z+=s.vz*dt;
    const k=s.t>4.5?0:min(1,(4.5-s.t)*3),down=s.y<=.03;
    limb.set(down?0:s.a,s.a,down?0:s.a*.7);
    spot4.makeRotationFromEuler(limb).scale(s.cup?sizeV.set(.13*k,.2*k,.13*k):sizeV.set(.29*k,.01*k,.38*k)).setPosition(s.x,elevation(s.x,s.z)+s.y+(s.cup?.08:0),s.z);
    spot4.toArray(scrapMesh.instanceMatrix.array,i*16);
  });
  scrapMesh.instanceMatrix.needsUpdate=true;
}

// ---------- Puffs of dust, and drops of water
const puffs=[];let puffMesh,puffNext=0;
function puff(x,y,z,n,kind='dust',power=1,vx=0,vz=0){
  if(!prefs.motion||state.activity?.room)return;
  if(!puffMesh){
    puffMesh=new T.InstancedMesh(form('ball0',()=>new T.IcosahedronGeometry(1,0)),new T.MeshBasicMaterial({transparent:true,opacity:.62,depthWrite:false}),72);
    puffMesh.instanceMatrix.array.fill(0);puffMesh.frustumCulled=false;puffMesh.setColorAt(0,tint.set('#fff'));dynamic.add(puffMesh);
    for(let i=0;i<72;i++)puffs.push({t:9,life:1});
  }
  const wet=kind==='drop',base=elevation(x,z)+y;
  for(let i=0;i<n;i++){
    const a=chance(0,TAU),v=chance(.4,1)*power*(wet?3.4:1.5),j=puffNext++%72;
    puffs[j]={t:0,life:wet?chance(.8,1.4):chance(.35,.8),wet,x:x+cos(a)*.3,y:base+.1,z:z+sin(a)*.3,vx:cos(a)*v+vx*.25,vz:sin(a)*v+vz*.25,vy:wet?chance(3,8)*power:chance(.3,1.2),size:wet?chance(.09,.27):chance(.16,.36)*sqrt(power),low:base-.3};
    puffMesh.setColorAt(j,tint.set(wet?anyDrop[j%3]:'#e7dac3'));
  }
  puffMesh.instanceColor.needsUpdate=true;
}
const anyDrop=['#d9f0fb','#a9d5ea','#f4fbff'];
function tickPuffs(dt){
  if(!puffMesh)return;
  puffMesh.visible=puffs.some(p=>p.t<p.life);if(!puffMesh.visible)return;
  puffs.forEach((p,i)=>{
    p.t+=dt;const q=p.t/p.life;
    if(q>=1||p.wet&&p.y<p.low){puffMesh.instanceMatrix.array.fill(0,i*16,i*16+16);p.t=p.life;return}
    if(p.wet)p.vy-=16*dt;else{const k=Math.exp(-dt*2.6);p.vx*=k;p.vz*=k}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
    spot4.makeScale(1,1,1).scale(sizeV.setScalar(p.size*(p.wet?1:(.6+q*1.5)*(1-q*q)))).setPosition(p.x,p.y,p.z).toArray(puffMesh.instanceMatrix.array,i*16);
  });
  puffMesh.instanceMatrix.needsUpdate=true;
}

// ---------- Falling
// The surface of open water, below its banks; 0 on land.
const floorAt=(x,z)=>!state.activity?.room&&inRiver(x,z)?riverLevel-elevation(x,z):0;
// The highest thing below a falling body: a bench, a wall, a roof, the ground or the river.
function support(x,z,h,r=.3){
  if(state.activity?.room)return {top:0};
  let top=floorAt(x,z),on=null;
  for(const b of wallsAt(x,z)){
    if(!touching(b,x,z,r))continue;
    const t=barrierHeight(b,x,z);
    if(t>top&&t<=h+.1){top=t;on=b}
  }
  return {top,on};
}
// The nearest open ground with a way on from it, for whoever ended up in the river or inside something.
const wayOut=(x,z,r)=>{let n=0;for(let i=0;i<12&&n<3;i++){const u=sin(i*PI/6),v=cos(i*PI/6);if([.6,1.2,1.8,2.6].every(d=>!isBlocked(x+u*d,z+v*d,r,.2)))n++}return n>2};
function openGround(x,z,r=.75,reach=170){
  for(let j=1;j<=reach;j+=j<30?1:2.5)for(let i=0;i<36;i++){
    const X=x+j*sin(i*PI/18),Z=z+j*cos(i*PI/18);if(!isBlocked(X,Z,r,.2)&&wayOut(X,Z,r))return {x:X,z:Z};
  }
  return {x:gateX+4,z:0};
}
// The shortest way off a roof `h` high, as a unit vector: over an edge with open air behind it, if there is one.
function overEdge(b,x,z,h){
  let best=Infinity,ux=1,uz=0;const p=b.poly??[b.l,b.n,b.r,b.n,b.r,b.s,b.l,b.s];
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1],t=clamp(((x-p[j])*dx+(z-p[j+1])*dz)/(dx*dx+dz*dz||1),0,1),u=p[j]+dx*t-x,v=p[j+1]+dz*t-z,d=hypot(u,v),far=d+(d>.05&&isBlocked(x+u+u/d*1.3,z+v+v/d*1.3,.4,h-.4)?500:0);
    if(far<best){best=far;if(d>.05){ux=u/d;uz=v/d}}
  }
  return [ux,uz];
}
// `spin` is radians a second, positive when the head goes the way the body flies.
function startFall(p,vx,vy,vz,spin,rest=1){
  const run=hypot(vx,vz)||1;
  p.fall={phase:0,t:0,h:(p.y||0)+HIP,vx,vy,vz,ax:vz/run,az:-vx/run,angle:0,spin,rest,bounces:0,boings:0,seed:chance(0,9),x0:p.x,z0:p.z};
  return p.fall;
}
const clearance=angle=>LYING+(HIP-LYING)*abs(cos(angle))*.88;
// Advance one body: 0 flying, 1 on the ground, 2 getting up, 3 in the river, 4 climbing out of it. Returns what just
// happened: 'land', 'splash', 'done' or nothing.
function stepFall(p,dt,r=.32){
  const f=p.fall,indoors=!!state.activity?.room;let event='';
  f.t+=dt;
  if(f.phase<2&&(f.vx||f.vz)){
    // Off a wall with a third of the speed. A body that starts against something may move, but not further into it;
    // one below the quays stays between them.
    const feet=max(0,f.h-HIP),wet=!indoors&&f.h<.5&&inRiver(p.x,p.z),was=streetHeight(p.x,p.z);
    const pad=!isBlocked(p.x,p.z,r,feet)?r:isBlocked(p.x,p.z,.06,feet)?-1:.06,open=(x,z)=>wet?inRiver(x,z):pad<0||!isBlocked(x,z,pad,feet);
    const x=clamp(p.x+f.vx*dt,world.minX+.5,world.maxX-.5),z=clamp(p.z+f.vz*dt,world.minZ+.5,world.maxZ-.5);
    if(open(x,p.z))p.x=x;else f.vx*=-.35;
    if(open(p.x,z))p.z=z;else f.vz*=-.35;
    // In the air the height above a falling street grows.
    if(f.phase===0)f.h+=was-streetHeight(p.x,p.z);
  }
  // Wedged between roofs for good: down to the street.
  if(f.phase===0&&f.t>11&&!indoors){const o=openGround(p.x,p.z);Object.assign(p,o);Object.assign(f,{t:0,h:2.4,vx:0,vy:0,vz:0})}
  if(f.phase===0){
    f.vy-=FALLING*dt;f.h+=f.vy*dt;f.angle+=f.spin*dt;
    const {top,on}=support(p.x,p.z,f.h-.1),floor=top+clearance(f.angle);
    if(!indoors&&!on&&f.vy<=0&&f.h<=floor&&inRiver(p.x,p.z)){
      Object.assign(f,{phase:3,t:0,bank:openGround(p.x,p.z,p===player?max(.75,radii[state.mode]+.05):.75)});
      const e=clamp(-f.vy*.12,.6,1.7);puff(p.x,top,p.z,34,'drop',e);note(150,.3,0,'triangle',.07);note(620,.25,.03,'sine',.03);note(410,.35,.09,'sine',.03);
      return 'splash';
    }
    if(f.h<=floor&&f.vy<=0){
      f.h=floor;
      if(-f.vy>1.5)event='land';
      if(on?.car&&f.boings++<2){
        // The roof of a car gives like a trampoline.
        const c=on.car;rockCar(c,-f.vy*1.7,.6,.8);f.vy=clamp(-f.vy*.62,3.6,8);f.vx=f.vx*.7+(c.v??0)*c.dx*.4;f.vz=f.vz*.7+(c.v??0)*c.dz*.4;note(196,.22,0,'sine',.06);note(294,.2,.05,'sine',.04);
      }else if(top>1.7){
        // Roll off a roof by the nearest edge.
        const [x,z]=overEdge(on,p.x,p.z,top);if(top>3)f.roof=true;
        Object.assign(f,{vx:x*7,vz:z*7,ax:z,az:-x,spin:7,vy:1.8});
      }else if(-f.vy>3.4&&f.bounces<2){f.bounces++;f.vy=min(4.6,-f.vy*.36);f.vx*=.62;f.vz*=.62;f.spin*=.6}
      else{f.phase=1;f.t=0;f.vy=0;f.lie=(round((f.angle+f.spin*.1)/PI-.5)+.5)*PI}
    }
  }else if(f.phase===1){
    // On a steep street the tumble goes on downhill, head over heels while it is fast.
    const {top}=support(p.x,p.z,f.h),gx=indoors||top?0:(elevation(p.x+1,p.z)-elevation(p.x-1,p.z))/2,gz=indoors||top?0:(elevation(p.x,p.z+1)-elevation(p.x,p.z-1))/2;
    const steep=hypot(gx,gz),rolls=steep>.08&&f.t<5;
    if(rolls){f.vx-=gx*30*dt;f.vz-=gz*30*dt}
    const drag=Math.exp(-dt*(rolls?lerp(3.6,1.15,clamp((steep-.08)*8,0,1)):4.4));f.vx*=drag;f.vz*=drag;
    const v=hypot(f.vx,f.vz),along=f.vz*f.ax-f.vx*f.az;
    if(rolls&&v>2.2&&abs(along)>v*.6){f.angle+=along/.6*dt;f.lie=(round(f.angle/PI-.5)+.5)*PI}
    else f.angle=lerp(f.angle,f.lie,1-Math.exp(-dt*13));
    f.h=top+clearance(f.angle);
    if(f.t>f.rest&&v<.5){f.phase=2;f.t=0;f.from=f.angle;f.up=round(f.angle/TAU)*TAU}
  }else if(f.phase===2){
    const q=min(1,f.t/.62),k=q*q*(3-2*q);
    f.vx=f.vz=0;f.angle=lerp(f.from,f.up,k);
    const {top}=support(p.x,p.z,f.h);
    f.h=top+lerp(LYING,HIP,k);
    if(q>=1){p.fall=null;p.y=top>0&&top<=standCap?top:0;return 'done'}
  }else if(f.phase===3){
    // Under, up again, and a paddle to the bank.
    const level=floorAt(p.x,p.z)||f.level||-3,x=f.bank.x-p.x,z=f.bank.z-p.z,d=hypot(x,z),s=f.t>.6?min(d,dt*4.5):0;f.level=level;
    f.angle=lerp(f.angle,round(f.angle/TAU)*TAU,1-Math.exp(-dt*6));
    f.h=level+(f.t<.6?-1.2*sin(f.t/.6*PI):.16+.09*sin(f.t*6));
    if(d&&inRiver(p.x+x/d*(s+.8),p.z+z/d*(s+.8))){p.x+=x/d*s;p.z+=z/d*s}
    if(f.t>2.1)Object.assign(f,{phase:4,t:0,x:p.x,z:p.z,y:elevation(p.x,p.z)+f.h,span:clamp(d/11,.85,2.4),from:f.angle});
  }else{
    const q=min(1,f.t/f.span),end=elevation(f.bank.x,f.bank.z)+HIP;
    p.x=lerp(f.x,f.bank.x,q);p.z=lerp(f.z,f.bank.z,q);f.angle=f.from+TAU*q;
    f.h=lerp(f.y,end,q)+4*q*(1-q)*(1.6+f.span)-elevation(p.x,p.z);
    if(q>=1){puff(p.x,.9,p.z,12,'drop',.6);p.fall=null;p.y=0;return 'done'}
  }
  return event;
}
// Arms and legs of a falling body: flailing in the air, spread on the ground, then pushing up.
function flail(f,arm,armZ,leg,bend,knee){
  const t=state.time*13+f.seed,loose=f.phase===1?max(0,1-f.t*2.4,min(1,hypot(f.vx,f.vz)*.25)):f.phase===2?0:1,up=f.phase===2?1-min(1,f.t/.62):f.phase===1?1:0;
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    arm[i]=sin(t+i*2.1)*1.5*loose-(f.phase===2?.8*up:0);
    armZ[i]=s*(1.25+.5*sin(t*.8+i))*(up||loose);
    leg[i]=sin(t*.9+i*PI)*.95*loose+s*.16*up*(1-loose)-(f.phase===2?.5*up*(i+.4):0);
    if(bend){bend[i]=(.5+.5*sin(t*1.1+i*1.9))*loose+.35*up;knee[i]=(.7+.6*sin(t*.9+i*PI+1))*loose+(f.phase===2?1.3*up:.15*up)}
  }
}

// ---------- Collisions
const thud=(e=8)=>{note(92,.16,0,'triangle',.05+e*.005);note(54,.22,.015,'sine',.09+e*.006);if(e>9)note(173,.09,.03,'square',.03)};
const closing=[7.4,5.5,4.5];
// Bruno, at velocity vx,vz, meets anyone within reach. A walk makes them stumble; a sprint or a ride bowls them over.
function meetPeople(vx,vz){
  if(crowd.off||state.activity||player.fall||state.photo||player.y>1.7||state.mode===3)return;
  const reach=[.66,.84,1.36][state.mode],speed=hypot(vx,vz);
  for(const p of people)if(p.shown&&!p.fall&&abs(p.x-player.x)<2&&abs(p.z-player.z)<2)meet(p,p,reach,vx,vz,speed);
  for(const s of students)if(s.g.visible&&!s.fall)meet(s,s.g.position,reach,vx,vz,speed);
}
function meet(p,at,reach,vx,vz,speed){
  const dx=at.x-player.x,dz=at.z-player.z;
  if(abs(dx)>reach||abs(dz)>reach)return;
  const d=hypot(dx,dz);
  if(d>reach)return;
  const nx=d?dx/d:1,nz=d?dz/d:0,hit=vx*nx+vz*nz,m=state.mode;
  // Nobody knocks a wheelchair over: it rolls out of the way.
  if(!prefs.motion||hit<closing[m]||p.trip||p.look?.chair){
    // Shoulder past each other.
    const x=at.x+nx*(reach-d),z=at.z+nz*(reach-d);
    if(!p.trip&&!p.cycle&&!p.seat&&!isBlocked(x,z,.3,.38)){at.x=x;at.z=z;if(p.g){p.ox+=nx*(reach-d);p.oz+=nz*(reach-d)}}
    if(hit>2.2&&!(p.push>state.time)){p.push=state.time+.55;p.px=nx;p.pz=nz;speak(p,'bump');note(210,.05,0,'triangle',.05)}
    return;
  }
  const e=min(hit,26),carry=[.5,.56,.66][m],side=.22*e;
  const body=p.g?{x:at.x,z:at.z,y:0,yaw:p.g.rotation.y}:p;
  // Feet go out from under someone hit by a ride; a shoulder from a running bear pushes the head first.
  startFall(body,vx/speed*e*carry+nx*side,[2.1,2.5,2.9][m]+e*[.12,.13,.17][m],vz/speed*e*carry+nz*side,(m?-1:1)*(2.6+e*.3),chance(.7,1.5));
  if(p.g)p.fall=body;
  if(p.cycle){p.tilt=0;rockCar(p.cycle,3);note(1320,.5,.05,'sine',.05)}
  if(p.seat){p.seat.by=null;p.seat=null;p.role='walk';p.tilt=p.prop=0}
  p.push=0;p.dodge=0;p.react=null;p.kerb=0;
  scatter(at.x,1.1,at.z,vx,vz,5+floor(e*.35));
  speak(p,p.cycle?'cycle':p.phone?'phone':'knock');thud(e);puff(at.x,.1,at.z,4,'dust',1,vx,vz);
  crowd.knocked++;crowd.streak=state.time-crowd.last<4?crowd.streak+1:1;crowd.last=state.time;
  if(crowd.streak===4)toast('Strike! Four at once. Wave to say sorry.','paw',2600);
  shake(e*.016);
  watch(body,p);
  if(m===0){player.vx*=.4;player.vz*=.4}
  else if(m===1&&hit>16)throwBruno(vx*.55,3.4,vz*.55,4.6);
  else player.forward*=m===1?.55:.78;
}
const shake=a=>state.shake=min(.5,(state.shake||0)+a);
// People nearby stop and look: one helps, some film it, the others laugh or gasp.
function watch(who,self){
  let help=true,films=0,said=false;
  for(const p of people){
    if(p===self||!p.shown||p.fall||p.cycle||p.seat||p.dodge||p.react)continue;
    const d=distance(p,who);if(d>15||d<.6||chance()<.25)continue;
    const kind=help&&d<9&&p.role!=='jog'?'help':films<2&&chance()<.45?'film':chance()<.6?'laugh':'gasp';
    if(kind==='help')help=false;if(kind==='film')films++;
    p.react={kind,who,from:state.time+chance(.25,.8),until:state.time+chance(3.6,5.4)};
    if(!said&&kind!=='gasp'&&chance()<.65){said=true;speak(p,kind,who===player?1.4:1.1)}
  }
  return said;
}
// Small rewards, said once in a while. The longest flight is kept.
const cheers={miss:'Near miss! The driver waves a fist.',roof:'Rooftop landing!',air:'Big air!'};
function reward(kind,metres=0){
  if(state.activity)return;
  if(kind==='flight'){
    const n=round(metres);if(n<12||n<=prefs.flight)return;
    prefs.flight=n;save();toast('Longest flight yet: '+n+' m','plane',2800);crowd.cheered=state.time;
  }else if(state.time-crowd.cheered>12&&!$('notice').classList.contains('show')){
    crowd.cheered=state.time;toast(cheers[kind]+(metres?' '+metres.toFixed(1)+' seconds.':''),kind==='miss'?'sound':'paw',2200);
  }
}
// Bruno comes off whatever he is riding, and gets back on when he is up again. From the glider he lands on foot.
function throwBruno(vx,vy,vz,spin,then=state.mode===3?0:state.mode){
  if(player.fall||crowd.off&&state.mode!==3)return;
  const m=state.mode,ride=rides[m];
  if(m===SWING)resetWeb();
  state.wave=0;
  if(ride){
    avatar.updateWorldMatrix(true,true);
    dynamic.attach(ride);
    player.ride={ride,m,vx:vx*.75,vz:vz*.75,tip:0,y:player.y};
  }
  startFall(player,vx,vy,vz,spin,.55);
  markMode(then); // The bar shows what he will be once he is up again.
  player.fall.then=then;player.ground=false;player.forward=player.vx=player.vz=0;
  if(!watch(player)){const other=people.find(o=>o.shown&&!o.fall&&distance(o,player)<13);if(other)speak(other,'bruno',1.2)}
}
function endFall(){
  const r=player.ride;
  if(r){avatar.add(r.ride);r.ride.position.set(0,0,0);r.ride.rotation.set(0,0,0);r.ride.scale.setScalar(1);player.ride=null}
  player.fall=null;dizzy.visible=false;
  avatar.rotation.set(0,player.facing,0);
}
function tumble(dt){
  const f=player.fall,x=player.x,z=player.z,was=f.phase,event=stepFall(player,dt,.46);
  if(was===0&&f.phase){reward('flight',hypot(player.x-f.x0,player.z-f.z0));if(f.roof)reward('roof')}
  if(event==='splash'){shake(.2);const p=people.find(o=>o.shown&&!o.fall&&distance(o,player)<40);if(p)speak(p,'wet',3.2)}
  player.speed=hypot(player.x-x,player.z-z)/max(dt,.001);
  if(event==='land'){const e=min(14,abs(f.vy)*2);thud(e);shake(e*.018);puff(player.x,max(0,f.h-.5),player.z,7,'dust',1.2,f.vx,f.vz)}
  const r=player.ride;
  if(r){
    const {ride}=r,drag=Math.exp(-dt*(r.m===2?1.5:2.6)),nx=ride.position.x+r.vx*dt,nz=ride.position.z+r.vz*dt;
    r.vx*=drag;r.vz*=drag;
    if(!isBlocked(nx,nz,.7,max(0,r.y))||isBlocked(ride.position.x,ride.position.z,.7,max(0,r.y))&&!isBlocked(nx,nz,.1,max(0,r.y))){ride.position.x=nx;ride.position.z=nz}else{r.vx*=-.3;r.vz*=-.3}
    // It rolls on down a hill, and sinks to its wheels in the river.
    const {x,z}=ride.position,low=floorAt(x,z);if(!low&&!r.y){r.vx-=(elevation(x+1,z)-elevation(x-1,z))*4*dt;r.vz-=(elevation(x,z+1)-elevation(x,z-1))*4*dt}
    r.y=max(low?low-.7:0,r.y-dt*(r.m===3?7:14));
    ride.position.y=streetHeight(x,z)+r.y+(r.m===1?.12*r.tip:0);
    if(r.m!==2){r.tip=min(1,r.tip+dt*2.6);ride.rotation.order='YXZ';ride.rotation.z=r.tip*(r.m===1?1.42:.3)}
  }
  if(event==='done'){
    const then=f.then;
    player.fall=null;
    endFall();
    player.ground=true;player.vY=0;player.lift=0;
    if(state.mode!==then)setMode(then,true);
    else if(blockedFor(then,player.x,player.z,player.y,true,.02))resolveLanding();
  }else player.y=max(f.phase>2?-9:floorAt(player.x,player.z),f.h-HIP); // The camera goes down to the water with him.
}
// Over a railing or off the end of a jump: into the river, or straight back to the bank with motion off.
function plunge(vx,vz){
  if(prefs.motion&&!crowd.off){const vy=min(player.vY,1);throwBruno(vx,max(vy,0),vz,2.4);player.fall.vy=vy;return}
  const {x,z}=openGround(player.x,player.z,1.1);Object.assign(player,{x,z,y:0,vY:0,vx:0,vz:0,forward:0,ground:true});
}
// Running or riding head-on into something solid. `went` is the share of the intended distance covered.
function hitWall(vx,vz,went){
  if(crowd.off||state.activity||!prefs.motion||player.fall||went>.3)return;
  const speed=hypot(vx,vz),m=state.mode;
  if(speed<[9,8,9,16][m])return;
  // The edge of the world is not a wall.
  if(player.x<world.minX+2||player.x>world.maxX-2||player.z<world.minZ+2||player.z>world.maxZ-2)return;
  thud(speed);shake(speed*.02);
  const car=carInWay(player.x,player.z,vx,vz,radii[m]);
  if(car){rockCar(car,speed,vx/speed,vz/speed);if(m)puff(player.x,.3,player.z,5,'dust',1.2)}
  if(m===0)throwBruno(-vx*.24,2.6,-vz*.24,-4.2);
  else if(m===3)throwBruno(-vx*.16,1.5,-vz*.16,-5);
  else if(speed>(m===1?14:21)){
    // Over the handlebars, when the thing is low enough to clear: a railing, a hedge or a car.
    const x=player.x+vx/speed*1.8,z=player.z+vz/speed*1.8;
    if(!isBlocked(x,z,.4,1.5)){player.y=max(player.y,.8);throwBruno(vx*.42,6.2+speed*.07,vz*.42,6.4)}
    else throwBruno(-vx*.2,3.6+speed*.08,-vz*.2,-6.4);
  }
  else player.forward*=-.34;
}
// Bruno's body while he tumbles, over the pose the travel mode gave him.
const spins=[[0,0],[0,0],[0,0],[0,0],[0,0]];
const dizzy=group(dynamic);dizzy.visible=false;
for(let i=0;i<5;i++)ball(dizzy,'#ffd45c',.52*cos(i*TAU/5),0,.52*sin(i*TAU/5),.085);
function poseFall(){
  const f=player.fall;
  if(!f)return;
  fallPose(f,player.x,player.z,player.facing,1,avatar.position,avatar.quaternion);
  bruno.pivot.position.set(0,0,0);bruno.pivot.rotation.x=0;bruno.pivot.scale.set(1,1,1);
  flail(f,...spins);
  bruno.body.rotation.set(0,0,0);bruno.body.position.set(0,0,0);bruno.body.scale.set(1,1,1);bruno.trunk.rotation.set(0,0,0);
  bruno.head.rotation.set(f.phase?-.12:.2,0,f.phase?0:.12*sin(state.time*15));
  for(let i=0;i<2;i++){
    bruno.arms[i].rotation.set(spins[0][i],0,spins[1][i]);bruno.legs[i].rotation.set(spins[2][i],0,0);
    bruno.fores[i].rotation.set(spins[3][i]*.8,0,0);bruno.shins[i].rotation.set(-spins[4][i]*.7,0,0);
  }
  blob.position.set(player.x,streetHeight(player.x,player.z)+floorAt(player.x,player.z)+.052,player.z);blob.scale.set(2.56,2.43,1);
  dizzy.visible=f.phase===1&&f.t>.12;
  if(dizzy.visible){
    bruno.head.getWorldPosition(dizzy.position);dizzy.position.y+=.72;dizzy.rotation.y=state.time*5;
  }
}

// ---------- Walking about
// The crowd reaches far ahead of the camera and only a little way behind it, where nobody would see it.
const crowdAhead=130, crowdBehind=60, crowdEdge=(x,z)=>inView(x,z)?crowdAhead:crowdBehind;
// Where it is busy: the centre and half the size of a box, how far the crowd reaches beyond it, and how thick it is.
const hotspots=[[235,-190,12,210,55,1],[0,0,60,70,50,.95],[165,0,55,45,45,.85],[100,140,60,60,45,.8],[100,-400,55,50,45,.75],[150,-150,90,60,50,.75],[430,-490,90,90,60,.6],[-70,-10,30,60,40,.75],[-440,20,40,120,60,.6]];
const bustle=(x,z)=>hotspots.reduce((n,[a,b,w,d,r,k])=>max(n,k*clamp(1-hypot(max(0,abs(x-a)-w),max(0,abs(z-b)-d))/r,0,1)),0);
function findWays(){
  crowd.x=player.x;crowd.z=player.z;crowd.ways=[];crowd.bustle=bustle(player.x,player.z);
  const add=(w,x,z,X,Z)=>{
    // The nearest point of the path decides.
    const l=hypot(X-x,Z-z);if(l<(w.cross?2.5:5))return;
    const q=clamp(((player.x-x)*(X-x)+(player.z-z)*(Z-z))/(l*l),0,1);
    if(hypot(lerp(x,X,q)-player.x,lerp(z,Z,q)-player.z)<crowdAhead)crowd.ways.push({x,z,X,Z,w:w.w,l,cross:w.cross,quiet:w.k==='s'||w.k==='x'});
  };
  for(const w of walks){
    const p=w.p,n=p.length;
    // A crossing is taken in one go.
    if(w.cross)add(w,p[0],p[1],p[n-2],p[n-1]);
    else for(let i=0;i<n-2;i+=2)add(w,p[i],p[i+1],p[i+2],p[i+3]);
  }
}
// Aim for one end of a path, keeping to the right.
function headFor(p,way,end){
  const [x,z]=end?[way.X,way.Z]:[way.x,way.z],s=(end?1:-1)*min(way.w*.25,1)*(.4+p.nerve);
  p.way=way;p.end=end;p.to={x:x-(way.Z-way.z)/way.l*s,z:z+(way.X-way.x)/way.l*s};p.turns=0;
}
function nextWay(p,dry=false){
  const near=crowd.ways.filter(w=>{
    if(w===p.way||dry&&w.cross||p.look.chair&&w.quiet)return false;
    const q=clamp(((p.x-w.x)*(w.X-w.x)+(p.z-w.z)*(w.Z-w.z))/(w.l*w.l),0,1);
    return hypot(lerp(w.x,w.X,q)-p.x,lerp(w.z,w.Z,q)-p.z)<w.w/2+2;
  });
  if(near.length){const w=choose(near),toEnd=distance(p,{x:w.X,z:w.Z})>distance(p,w);headFor(p,w,w.cross||chance()<.7?toEnd:!toEnd)}
  else headFor(p,p.way,!p.end);
  // Look before crossing the street.
  p.kerb=p.way.cross&&traffic.lanes?state.time:0;
}
// Give somebody who turns up something to do. A pair or a group takes others along who aren't out yet.
function castRole(p,w,spare){
  leaveRole(p);p.pace=chance(1.05,1.75);
  if(p.look.chair)return;
  const h=state.hour,q=chance(),beside=(o,x,z,yaw)=>{leaveRole(o);Object.assign(o,{x,z,y:0,yaw,shown:true,fall:null,react:null,dodge:0,push:0,kerb:0,born:p.born})};
  if(q<.1&&h>5.5&&h<21&&!w.quiet){p.role='jog';p.pace=chance(2.9,3.7)}
  else if(q<.34){
    const o=spare();if(!o)return;
    beside(o,p.x,p.z,p.yaw);o.role='pair';o.lead=p;o.way=w;o.to={...p.to};o.pace=p.pace=chance(1,1.35);
  }else if(q<.49){p.phone=true;p.pace=chance(.75,1.05)}
  else if(q<.57+(1-crowd.bustle)*.12){const d=crowd.dogs.find(d=>!d.owner);if(d&&distance(p,player)>20){d.owner=p;p.dog=d;d.x=p.x;d.z=p.z;d.yaw=p.yaw;p.pace=chance(.9,1.25)}}
  else if(q<.72){
    const s=crowd.seats.filter(s=>!s.by&&!s.gone&&distance(s,player)<70&&(distance(s,player)>26||p.born<0)&&elevation(s.x,s.z)>-60);
    if(!s.length)return;
    const at=choose(s);p.phone=chance()<.5;sitOn(p,at);
  }else if(q<.86&&!w.quiet){
    // A chat beside the path.
    const side=chance()<.5?-1:1,off=w.w/2+.9,x=p.x-(w.Z-w.z)/w.l*off*side,z=p.z+(w.X-w.x)/w.l*off*side,n=chance()<.6?1:2;
    if(isBlocked(x,z,1.4,.38)||roads.some(r=>nearRoad(r,x,z)))return;
    const a=chance(0,TAU);p.role='chat';p.x=x+sin(a)*.62;p.z=z+cos(a)*.62;p.yaw=a+PI;
    for(let i=1;i<=n;i++){const o=spare();if(!o)break;const b=a+i*TAU/(n+1),X=x+sin(b)*.62,Z=z+cos(b)*.62;beside(o,X,Z,b+PI);o.role='chat';o.way=w;o.to={x:X,z:Z}}
  }
}
const nearRoad=(r,x,z)=>{for(let i=0;i<r.p.length-2;i+=2)if(abs(r.p[i]-x)<200&&fromLine({x:r.p[i],z:r.p[i+1],X:r.p[i+2],Z:r.p[i+3]},x,z)<r.w/2+.4)return true;return false};
function leaveRole(p){
  if(p.seat)p.seat.by=null;if(p.dog)p.dog.owner=null;
  Object.assign(p,{role:'walk',seat:null,dog:null,lead:null,phone:false,prop:0,tilt:0,y:0,kerb:0,react:null});
}
// Put a walker back on a path near Bruno, but not where it would pop up in view.
function placeWalker(p,fresh,spare=()=>null){
  for(let i=0;i<8;i++){
    if(!crowd.ways.length)return false;
    const w=choose(crowd.ways);if(w.cross||chance()>w.l/45||chance()>.3+bustle((w.x+w.X)/2,(w.z+w.Z)/2))continue;
    const q=chance(),x=lerp(w.x,w.X,q),z=lerp(w.z,w.Z,q),d=hypot(x-player.x,z-player.z);
    if(d>crowdEdge(x,z)-8||d<(fresh?7:24)||isBlocked(x,z,.5,.38)||!fresh&&d<crowdAhead-28&&inSight(x,z))continue;
    Object.assign(p,{x,z,y:0,fall:null,shown:true,push:0,dodge:0,born:fresh?-9:state.time});headFor(p,w,chance()<.5);
    p.yaw=atan2(p.to.x-x,p.to.z-z);castRole(p,w,spare);return true;
  }
  return false;
}
function walkerCount(){
  const h=state.hour,busy=h>7.5&&h<19.5?1:h>=19.5&&h<23.5?.62:.24;
  return round(walkers.length*busy*({Low:.45,High:1}[detailLevel()]??.85)*(state.season==='Winter'?.8:state.season==='Summer'?.75:1)*lerp(.32,1,crowd.bustle??1));
}
const walkers=[];
function hireWalkers(n=84){
  for(let i=0;i<n;i++)walkers.push(addPerson(0,0,0,studentLook(0,chance),true));
  for(let i=0;i<6;i++){const p=addPerson(0,0,0,studentLook(0,chance),true);p.role='cycle';if(p.look.chair)p.look.chair=false;p.look.wear={[HAT]:3,[LEFT]:0,[HAIR]:p.look.kit[HAIR]>8||[5,6].includes(p.look.kit[HAIR])?1:p.look.kit[HAIR]};p.look.season='';dressPerson(p.look);crowd.riders.push(p)}
}
// Cyclists sit on the bikes that traffic.js steers.
function mountRider(c){const p=crowd.riders.find(p=>!p.cycle);if(!p)return;Object.assign(p,{cycle:c,shown:true,fall:null,back:0,push:0,dodge:0,react:null,born:-9});c.rider=p;ridePose(p,0)}
function releaseRider(c){const p=c.rider;c.rider=null;Object.assign(p,{cycle:null,shown:false,fall:null,back:0})}
function ridePose(p,dt){
  const c=p.cycle;p.x=c.x-c.dx*.13;p.z=c.z-c.dz*.13;p.y=.21;p.yaw=atan2(c.dx,c.dz);p.tilt=.3;p.lean=0;p.step+=c.v*dt*1.5;
  const stop=c.v<.4;p.bob=0;p.face[0]=0;p.face[1]=-.22;
  for(let i=0;i<2;i++){const a=p.step+i*PI;p.leg[i]=stop&&i?-.1:-1.18+sin(a)*.4;p.knee[i]=stop&&i?.1:1.2-cos(a+.5)*.42;p.arm[i]=-1.12;p.armZ[i]=0;p.bend[i]=.32}
  if(p.wave>state.time){p.armZ[1]=2.3;p.arm[1]=0}
}
// How far a sitting person's hips are below a standing one's.
const SEAT=.27;
// A step: the weight comes down on one straight leg while the other swings through with a bent knee, and the arms go the
// other way. Everybody walks a little differently.
function stride(p,amount){
  const jog=p.role==='jog',own=p.look.wide*3.1%1,f=onTwos(p.step),swing=sin(f)*(.4+.12*own)*amount*(jog?1.5:1);
  p.leg[0]=swing;p.leg[1]=-swing;p.arm[0]=-swing*(.6+.5*own);p.arm[1]=swing*(.6+.5*own);p.armZ[0]=-.05;p.armZ[1]=.05;
  p.knee[0]=(.06+max(0,-cos(f))*(jog?1.35:.72))*amount;p.knee[1]=(.06+max(0,cos(f))*(jog?1.35:.72))*amount;
  p.bend[0]=.14+amount*(.16+.2*max(0,sin(f)));p.bend[1]=.14+amount*(.16+.2*max(0,-sin(f)));
  p.bob=amount*(.022*abs(cos(f))-.014);p.face[0]=0;p.face[1]=.02;
  if(jog){p.arm[0]=-.15-swing*.8;p.arm[1]=-.15+swing*.8;p.bend[0]=p.bend[1]=1.5}
  const holds=p.look.kit[LEFT];
  if(holds===1){p.arm[0]=-.3-.08*swing;p.bend[0]=1.25}else if(holds>1){p.arm[0]=-.1;p.bend[0]=.35;p.armZ[0]=-.02}
  if(p.phone){p.arm[1]=-.5;p.bend[1]=1.35;p.face[1]=.42;p.armZ[1]=-.12}
  if(p.wave>state.time){p.arm[1]=0;p.armZ[1]=2.5+.12*sin(state.time*13);p.bend[1]=.25+.3*sin(state.time*13)}
  if(p.look.chair){
    // Hands on the rims: push and glide.
    p.y=-SEAT*p.look.scale;p.bob=0;p.leg[0]=p.leg[1]=-1.38;p.knee[0]=p.knee[1]=1.12;
    if(!(p.wave>state.time)){const k=sin(f*.7);for(let i=0;i<2;i++){p.arm[i]=.25-.55*(k*.5+.5)*amount;p.bend[i]=.75+.2*k*amount;p.armZ[i]=(i?1:-1)*.12}}
  }
}
function moveCrowd(dt){
  if(!crowd.cast)buildCrowd();
  if(crowd.season!==state.season){crowd.season=state.season;for(const p of people)dressPerson(p.look)}
  folkTime.value=prefs.motion?state.time:0;
  const away=crowd.away=!!(state.activity?.room||state.activity?.water||state.activity?.i===-4);
  for(const m of [crowd.cast.near,crowd.cast.far,crowd.shades,crowd.pups])m.visible=!away;
  if(away)return;
  const jumped=hypot(player.x-crowd.x,player.z-crowd.z);
  if(jumped>14)findWays();
  // Walkers keep clear of events, which bring their own crowds. A tour walks among them.
  const out=crowd.off||state.activity&&state.activity.i>=0?0:walkerCount(),fast=player.speed>6.5&&(state.mode===1||state.mode===2)&&!player.fall&&!state.activity;
  const heading=state.mode?[-sin(player.facing)*Math.sign(player.forward||1),-cos(player.facing)*Math.sign(player.forward||1)]:[0,0];
  if(state.wave>state.time&&state.wave!==crowd.waved){
    crowd.waved=state.wave;
    const near=people.filter(p=>p.shown&&!p.fall&&distance(p,player)<10);
    for(const p of near)if(chance()<.7)p.wave=state.time+chance(1.2,2.2);
    if(near.length&&state.time-crowd.last<14)speak(near.reduce((a,b)=>distance(a,player)<distance(b,player)?a:b),'sorry',.35);
  }
  const fresh=jumped>60,spare=()=>walkers.find((p,i)=>i<out&&!p.shown);
  if(fresh)for(const p of walkers)if(distance(p,player)>crowdEdge(p.x,p.z)){p.shown=false;p.fall=null;leaveRole(p)}
  crowd.cast.begin();
  people.forEach((p,i)=>{
    if(p.role==='cycle'){if(p.cycle&&!p.shown)p.shown=true}
    else if(p.walks){
      const wanted=i-walkerFrom()<out,d=distance(p,player);
      if(!wanted&&p.shown&&(d>52&&!inSight(p.x,p.z)||d>crowdAhead||state.activity||crowd.off)){p.shown=false;p.fall=null;leaveRole(p)}
      else if(wanted&&(!p.shown||d>crowdEdge(p.x,p.z)+6)){if(p.shown)leaveRole(p);p.shown=placeWalker(p,fresh,spare)}
    }else p.shown=!staysIn(p)&&distance(p,player)<(inView(p.x,p.z)?170:crowdBehind);
    if(p.shown)movePerson(p,dt,fast,heading);
    drawPerson(p,i);
  });
  drawDogs(dt);
  drawGuests();crowd.cast.end();crowd.shades.instanceMatrix.needsUpdate=true;
  tickScraps(dt);tickBubbles();
}
const walkerFrom=()=>crowd.from??=people.indexOf(walkers[0]);
// Out of the way of a car, in a hurry.
function jumpAside(p,c){
  if(p.dodge||p.fall||p.seat||p.cycle)return;
  p.hx=c.dx;p.hz=c.dz;p.side=(p.x-c.x)*c.dz-(p.z-c.z)*c.dx<0?-1:1;p.brave=false;p.dodge=state.time+.55;p.scare=c;p.kerb=0;speak(p,'dodge');
}
function movePerson(p,dt,fast,[hx,hz]){
  const t=state.time;
  if(p.fall){
    const event=stepFall(p,dt);
    if(event==='land'&&distance(p,player)<30){note(70,.1,0,'sine',.05);puff(p.x,.05,p.z,3)}
    if(p.fall){flail(p.fall,p.arm,p.armZ,p.leg,p.bend,p.knee);p.face[0]=0;p.face[1]=-.1}
    else{
      p.push=0;
      if(isBlocked(p.x,p.z,.2,.38)){const o=openGround(p.x,p.z,.4,40);p.x=o.x;p.z=o.z}
      if(p.cycle)p.back=t+7;
    }
    return;
  }
  p.lean=0;
  if(p.cycle){
    // A cyclist who came off walks back to the bike.
    const c=p.cycle,gap=distance(p,c);
    if(p.back&&gap>.9&&t<p.back&&dt){p.y=0;p.yaw=turn(p.yaw,atan2(c.x-p.x,c.z-p.z),1-Math.exp(-dt*7));p.x+=(c.x-p.x)/gap*dt*2.2;p.z+=(c.z-p.z)/gap*dt*2.2;p.step+=dt*8;stride(p,1);return}
    p.back=0;ridePose(p,dt);return;
  }
  if(p.push>t){
    const q=(p.push-t)/.55;stride(p,0);p.lean=(p.look.chair?.08:.34)*sin(q*PI);if(!p.look.chair){p.leg[0]=.4*sin(q*9);p.leg[1]=-p.leg[0]}p.armZ[0]=-1.1*q;p.armZ[1]=1.1*q;return;
  }
  const dx=p.x-player.x,dz=p.z-player.z,d=hypot(dx,dz);
  // Somebody who sees a ride coming jumps aside, or freezes. With eyes on a phone they see nothing.
  if(fast&&d<22&&!p.dodge&&!p.phone&&!p.seat){
    const ahead=dx*hx+dz*hz,side=dx*hz-dz*hx;
    if(ahead>0&&ahead<player.speed*.78&&abs(side)<1.7){
      p.dodge=t+(p.nerve<.55?.5:.95);p.side=side<0?-1:1;p.nerve=chance();p.brave=p.nerve>.55;p.hx=hx;p.hz=hz;
      if(chance()<.5)speak(p,'dodge');
    }
  }
  if(p.dodge){
    if(t<p.dodge){
      if(!p.brave){
        const x=p.x+p.hz*p.side*dt*5.2,z=p.z-p.hx*p.side*dt*5.2;
        if(!isBlocked(x,z,.3,.38)){p.x=x;p.z=z}
        if(p.look.chair){stride(p,1);return}
        p.y=.55*sin(clamp((p.dodge-t)/.5,0,1)*PI);p.leg[0]=.8;p.leg[1]=-.5;p.knee[0]=.5;p.knee[1]=1;
      }else if(p.look.chair)stride(p,0);
      p.bob=0;p.armZ[0]=-2.2;p.armZ[1]=2.2;p.arm[0]=p.arm[1]=0;p.bend[0]=p.bend[1]=.5;
      return;
    }
    p.y=0;
    // Let the car that gave them a fright go by first.
    const c=p.scare;if(c){if(c.v>.5&&distance(p,c)<c.len/2+5&&t<p.dodge+5){stride(p,0);return}p.scare=null}
    if(t>p.dodge+1.5)p.dodge=0;
  }
  // Back to the chair he or she fell out of.
  if(!p.seat&&p.stool&&!p.stool.by&&!p.stool.gone&&distance(p,p.home)<1.5&&!p.react)sitOn(p,p.stool);
  if(p.seat){
    p.seat.by??=p;
    const s=sin(t*.9+p.pace*7)*(prefs.motion?1:0),{h=.55,lean=0,mates}=p.seat,mate=!p.phone&&!p.prop&&mates?.find(o=>o.by?.shown||o.by&&o.by===state.sit);
    stride(p,0);p.tilt=lean;p.y=h+.075-HIP*p.look.scale*cos(lean);p.leg[0]=-1.45;p.leg[1]=-1.4;p.knee[0]=1.4+.06*s-lean*.8;p.knee[1]=(p.nerve>.6?1.75:1.32)-lean*.8;
    p.arm[0]=-.42-.08*s;p.bend[0]=.75;p.arm[1]=p.phone?-.55:-.4+.2*max(0,s);p.bend[1]=p.phone?1.3:.7;p.armZ[0]=.1;p.armZ[1]=-.1;
    if(p.look.kit[LEFT]===1){p.arm[0]=-.5;p.bend[0]=1.2+.45*max(0,sin(t*.5+p.pace*9)-.6)}
    p.face[0]=p.phone?0:.5*sin(t*.31+p.pace*8);p.face[1]=(p.phone?.45:0)-lean*.7;
    if(lean){p.arm[0]=-.2;p.bend[0]=.95;p.armZ[0]=-.3;if(!p.phone){p.arm[1]=-.2;p.bend[1]=.95+.1*s;p.armZ[1]=.3}}
    if(p.prop){for(const i of [0,1]){p.arm[i]=p.prop===3?-.5:-.62;p.bend[i]=(p.prop===3?.72:1.05)+(p.prop===3?.05*sin(t*7+i*2+p.pace*9)*(prefs.motion?1:0):0);p.armZ[i]=(i?-1:1)*.2}p.face[0]=.12*sin(t*.31+p.pace*8);p.face[1]=.34-lean*.6}
    else if(mate){
      // Two who sit together talk, one after the other, with their hands.
      const a=atan2(mate.x-p.x,mate.z-p.z)-p.yaw,g=sin(t*.6+(p.x>mate.x?0:PI)),say=sin(t*3.3+p.pace*5)*(prefs.motion?1:0);
      p.face[0]=clamp(atan2(sin(a),cos(a)),-1.05,1.05);p.face[1]=.04*say*max(0,g)-lean*.5;if(g>.1&&!p.look.kit[LEFT]){p.arm[0]=-.55;p.bend[0]=1.2+.35*say*g}
    }
    if(p.wave>t){p.arm[1]=0;p.armZ[1]=2.5+.12*sin(t*13);p.bend[1]=.25+.3*sin(t*13)}
    return;
  }
  const r=p.react;
  if(r&&t>r.from){
    const x=r.who.x-p.x,z=r.who.z-p.z,gap=hypot(x,z),shakes=sin(t*11+p.pace*9);
    if(t>r.until||gap>20){p.react=null;p.y=0}
    else{
      p.yaw=turn(p.yaw,atan2(x,z),1-Math.exp(-dt*9));p.y=0;p.phone=r.kind==='film';
      if(r.kind==='help'&&gap>1.35&&r.who.fall){
        const X=p.x+x/gap*dt*2.9,Z=p.z+z/gap*dt*2.9;if(!isBlocked(X,Z,.3,.38)){p.x=X;p.z=Z;p.step+=dt*12}
        stride(p,1);return;
      }
      stride(p,0);p.step=0;
      if(r.kind==='help'){p.arm[0]=p.arm[1]=-.95;p.bend[0]=p.bend[1]=.3;p.face[1]=.3;if(gap<3)p.lean=-.12}
      else if(r.kind==='film'){p.arm[1]=-1.05;p.bend[1]=.75;p.armZ[1]=-.3;p.arm[0]=-.95;p.bend[0]=.95;p.armZ[0]=.35;p.face[1]=.1}
      else if(r.kind==='laugh'){p.arm[0]=p.arm[1]=-.45;p.bend[0]=p.bend[1]=1.45;p.armZ[0]=.4;p.armZ[1]=-.4;p.face[1]=-.2;if(!p.look.chair)p.y=.035*abs(shakes);p.px=x/gap;p.pz=z/gap;p.lean=.13*shakes}
      else{p.arm[0]=p.arm[1]=-.7;p.bend[0]=p.bend[1]=2.1;p.armZ[0]=-.2;p.armZ[1]=.2}
      return;
    }
  }
  let to=p.walks?p.to:distance(p,p.home)>.25?p.home:null;
  if(p.role==='chat')to=null;
  if(!to){
    // Chatting: small shifts of weight and the odd gesture.
    const yaw=p.home?p.home.yaw:p.yaw;
    p.yaw=turn(p.yaw,yaw,1-Math.exp(-dt*5));p.step=turn(p.step,0,1-Math.exp(-dt*9));stride(p,0);
    if(prefs.motion){const g=sin(t*.7+p.pace*9);const say=sin(t*3.1+p.pace*5);if(p.look.chair)p.arm[0]=-.2-.3*max(0,g);
      else{
        // The weight rests on one leg, then the other; whoever talks uses their hands.
        const rest=clamp(sin(t*.23+p.pace*6)*3,-1,1);p.knee[0]=.22*max(0,rest);p.knee[1]=.22*max(0,-rest);p.leg[0]=-.1*max(0,rest);p.leg[1]=-.1*max(0,-rest);
        if(p.look.kit[LEFT]!==1){p.arm[0]=-.08-.3*max(0,g);p.bend[0]=.2+max(0,g)*(.9+.25*say)}else p.bend[0]=1.25+.5*max(0,g-.6);
        if(!p.phone&&!(p.wave>t)){p.arm[1]=-.08-.26*max(0,-g);p.bend[1]=.2+max(0,-g)*(1+.25*say)}
      }
      p.face[0]=.28*sin(t*.41+p.pace*4);p.face[1]=p.phone?.42:.05*max(0,g)*say}
    if(p.home&&d<3.4&&!state.mode)p.yaw=turn(p.yaw,atan2(-dx,-dz),.3);
    return;
  }
  // Wait at the kerb until the street is clear or the cars have stopped.
  if(p.kerb){
    const c=p.way.cross;c.want=t;stride(p,0);p.yaw=turn(p.yaw,atan2(to.x-p.x,to.z-p.z),1-Math.exp(-dt*7));
    if(t-p.kerb>14){nextWay(p,true);p.kerb=0}
    else if(t-p.kerb>.5&&c.eta>2.4&&c.hold<t-.4)p.kerb=0;
    if(p.kerb)return;
  }
  if(p.way?.cross&&distance(p,to)>1.1)p.way.cross.busy=t;
  // Give a slow or standing Bruno a little room.
  if(d<1.5&&d>.01&&player.speed<4&&!state.activity){
    const x=p.x+dx/d*dt*1.4,z=p.z+dz/d*dt*1.4;
    if(!isBlocked(x,z,.3,.38)){p.x=x;p.z=z}
  }
  // Two friends side by side: one follows the other's shoulder and talks with a free hand.
  const o=p.lead;
  if(o){
    if(!o.shown||o.fall||o.lead||o.role!=='walk'){p.lead=null;p.role='walk';if(o.way&&o.shown){headFor(p,o.way,o.end)}}
    else{
      const x=o.x+cos(o.yaw)*.78,z=o.z-sin(o.yaw)*.78,gap=hypot(x-p.x,z-p.z),step=min(gap,dt*p.pace*(gap>.6?1.9:1.15));
      if(gap>9){p.lead=null;p.role='walk';return}
      if(gap>.01){const X=p.x+(x-p.x)/gap*step,Z=p.z+(z-p.z)/gap*step;if(!isBlocked(X,Z,.26,.38)){p.x=X;p.z=Z}}
      p.yaw=turn(p.yaw,o.yaw-.25,1-Math.exp(-dt*7));p.step+=step*4.3;stride(p,step>dt*.2?1:0);
      if(prefs.motion&&sin(t*.8+p.pace*9)>0&&!p.phone){p.arm[1]=-.45-.1*sin(t*6);p.bend[1]=1.1+.3*sin(t*6)}p.face[0]=-.35;
      p.way=o.way;p.end=o.end;p.to=o.to;return;
    }
  }
  const gap=distance(p,to),step=min(gap,p.pace*dt*(p.way?.cross?1.35:1));
  p.yaw=turn(p.yaw,atan2(to.x-p.x,to.z-p.z),1-Math.exp(-dt*7));
  if((p.check-=dt)<0){
    p.check=.35;
    const a=atan2(to.x-p.x,to.z-p.z);
    if(isBlocked(p.x+sin(a)*.9,p.z+cos(a)*.9,.28,.38)){
      if(p.walks){if(++p.turns>2){leaveRole(p);p.shown=placeWalker(p,false)}else{const n=p.turns;headFor(p,p.way,!p.end);p.turns=n}}
      else p.home={...p.home,x:p.x,z:p.z};
      return;
    }
  }
  if(gap>.001){p.x+=(to.x-p.x)/gap*step;p.z+=(to.z-p.z)/gap*step}
  p.step+=step*(p.role==='jog'?2.7:4.3);stride(p,prefs.motion?1:0);
  if(p.role==='jog')p.y=.05*abs(cos(p.step));
  // With Bruno in the way, nearly there is near enough.
  if(p.walks&&gap<(d<2?1.2:.4))nextWay(p);
}
// The eight named classmates are full models. They fall like everyone else, then walk back to their path.
function tumbleClassmate(s,dt){
  if(s.ox||s.oz){
    const l=hypot(s.ox,s.oz),k=max(0,l-dt*1.5)/l;s.ox*=k;s.oz*=k;
  }
  if(!s.fall)return false;
  const b=s.fall,event=stepFall(b,dt);
  if(event==='done'){
    const pct=1-abs(s.progress-1);
    s.fall=null;s.g.rotation.set(0,b.yaw,0);
    s.ox=b.x-lerp(s.x,s.X,pct);s.oz=b.z-lerp(s.z,s.Z,pct);return false;
  }
  const arm=[0,0],armZ=[0,0],leg=[0,0],bend=[0,0],knee=[0,0];
  flail(b.fall,arm,armZ,leg,bend,knee);
  for(let i=0;i<2;i++){s.hands[i].rotation.set(arm[i],0,armZ[i]);s.feet[i].rotation.x=leg[i];s.hands[i].userData.bend=bend[i];s.feet[i].userData.bend=knee[i]}
  fallPose(b.fall,b.x,b.z,b.yaw,s.g.scale.x,s.g.position,s.g.quaternion);
  return true;
}
