const initial=art(256,256,(c,w,h)=>{
  c.textAlign='center';c.fillStyle='#fff3dc';c.font='bold 236px Georgia,serif';
  c.fillText('B',130,211);
});
batchCopies.set(initial,initial.clone());
const avatar=group(dynamic), bruno=new Rig(avatar);
// Wear the mortarboard through Commencement, then keep it in the wardrobe.
const graduationCap=group(bruno.head,0,.615,0,.16);
graduationCap.name='mortarboard';
graduationCap.visible=false;
box(graduationCap,'#292636',0,0,0,1.17,.077,1.17).rotation.y=.63;
cyl(graduationCap,'#292636',0,-.112,0,.431,.21,.495,20);
const tassel='#ffd467';
ball(graduationCap,tassel,0,.054,0,.056);
rod(graduationCap,tassel,[0,.053,0],[-.816,.047,-.11],.021);
rod(graduationCap,tassel,[-.816,.047,-.11],[-.82,-.36,-.12],.02);
ball(graduationCap,tassel,-.82,-.36,-.12,.054);
cyl(graduationCap,tassel,-.82,-.47,-.12,.074,.195,.026);
fuse(graduationCap);
const blob=shade(dynamic,0,0,2.3,1.74,.052);
// A small puff of dust where Bruno lands a jump.
const dustMat=new T.MeshBasicMaterial({color:'#efe2c8',transparent:true,depthWrite:false}), dust=group(dynamic);
for(let i=0;i<7;i++)ball(dust,dustMat,0,0,0,.2);
dust.visible=false;
// What his body remembers from one frame to the next: how fast he turns and speeds up, how long he has stood still, and
// how much he has found, so that he can be glad about something new.
const act={t:0,facing:0,speed:0,go:0,lean:0,push:0,still:0,cheer:-9,found:NaN};
const treasures=()=>prefs.stamps.length+prefs.bears.length+prefs.pots.length+prefs.drops.length+prefs.courses.length+prefs.honors.length+Object.keys(prefs.best).length;
const wearsWarm=l=>['hoodie','varsity','coat'].includes(tops[l.top].id)||l.neck===1;
function animatePlayer(){
  const {time:t}=state,{x,y,z,facing}=player,dt=clamp(t-act.t,0,.1),m=state.mode;act.t=t;
  const ground=streetHeight(x,z);
  avatar.position.set(x,y+player.lift+ground,z);
  blob.position.set(x,ground+(m?floorAt(x,z):groundHeight(x,z,.51,y))+.052,z);
  const age=(t-state.landAt)/.45;
  dust.visible=prefs.motion&&age>=0&&age<1&&(!m||m===SWING);
  if(dust.visible){
    dustMat.opacity=.55*(1-age);
    dust.children.forEach((d,i)=>{const a=i*TAU/7+.4;d.position.set(sin(a)*(.45+age),.12+age*.3,cos(a)*(.45+age));d.scale.setScalar(.16+age*.22)});
  }
  blob.scale.set(2.56,2.43,1);
  // Lean into turns and into changes of speed.
  const speed=player.speed;
  if(dt){
    act.go=speed>act.go+4||!prefs.motion?speed:lerp(act.go,speed,1-Math.exp(-dt*15));
    const spin=clamp(atan2(sin(facing-act.facing),cos(facing-act.facing))/dt,-5,5)*min(1,speed*.12),rise=clamp((speed-act.speed)/dt,-22,22);
    act.lean=lerp(act.lean,prefs.motion?spin*.13:0,1-Math.exp(-dt*7));act.push=lerp(act.push,prefs.motion?rise*.007:0,1-Math.exp(-dt*6));
    act.still=speed>.15||!player.ground||m||state.wave>t||state.activity?0:act.still+dt;
  }
  act.facing=facing;act.speed=speed;
  const n=treasures();if(n>act.found)act.cheer=t+1.5;act.found=n;
}
const playerPose=()=>({mode:state.mode,phase:player.phase,speed:act.go,air:!player.ground&&!state.mode,vY:player.vY,t:state.time,sit:sitPose(),still:!prefs.motion,lean:act.lean,push:act.push,
  wave:state.wave>state.time&&(state.mode===1||state.mode===2||state.mode===0&&player.ground||state.mode===SWING&&player.ground),
  cheer:prefs.motion&&act.cheer>state.time&&player.ground&&!state.activity&&player.speed<1,
  idle:prefs.motion&&act.still>0&&!state.photo?(rig,t)=>idleHabit(rig,t,act.still,state.season==='Winter'&&!wearsWarm(rig.look)&&!state.activity?.room):null});
// His face goes by what is happening to him.
function moodNow(){
  const f=player.fall,t=state.time;
  if(f)return f.phase===1&&f.t>.12?'dizzy':'gasp';
  if(state.panel==='won')return 'glad';if(state.panel==='lost')return 'grim';
  if(state.photoPose||act.cheer>t||state.wave>t)return 'glad';
  if(state.activity?.i===CLASS_PHOTO)return 'grin';
  if(!player.ground&&!state.mode&&player.vY<-9)return 'gasp';
  if(state.mode===3||!player.ground&&!state.mode||player.speed>9)return 'grin';
  if(state.season==='Winter'&&!state.activity?.room&&!wearsWarm(bruno.look??plainLook()))return 'cold';
  return act.still>4&&floor(act.still/6.5)*5%6===2&&act.still%6.5>1&&act.still%6.5<4.6?'glad':'calm';
}
const rides=[null], wheels=[];
// The rides share one coat of paint, which can be chosen in the dressing room.
const rideMat=persistent(maroon);rideMat.defines={MOVES:''};
function makeRide(build){
  // Collect the pieces of each turning part by colour: the paint, and everything else.
  const ride=group(avatar),lists=new Map(),turns=[];
  const add=(p,c,at=ride)=>{if(!lists.has(at))lists.set(at,{paint:new Figure(0),rest:new BearShape()});const l=lists.get(at);c===rideMat?l.paint.add(p,[]):l.rest.skin(p,c)};
  const wheel=(x,y,z)=>{const g=group(ride,x,y,z);turns.push(g);return g};
  build(add,wheel,ride);
  for(const [at,l] of lists){
    if(l.paint.pos.length)mesh(at,l.paint.geometry(),rideMat,0,0,0).castShadow=false;
    if(l.rest.pos.length){mesh(at,l.rest.painted(),carried,0,0,0).castShadow=false}
  }
  rides.push(ride);wheels.push(...turns);ride.visible=false;return ride;
}
function buildRides(){
  makeRide((add,wheel)=>{
    for(let s of [-1,1]){
      const w=wheel(0,.445,s*.78);
      add(put(hoop(.4,.045,30,8),0,0,0,0,PI/2),iron,w);add(put(hoop(.352,.016,28,5),0,0,0,0,PI/2),stone,w);add(put(tube([[-.06,.045],[.06,.045]],10),0,0,0,0,0,PI/2),stone,w);
      for(let i=0;i<9;i++)add(put(crate(.01,.012,.7),0,0,0,i*PI/9),'#c4bebb',w);
      // Mudguards.
      add(cord(Array.from({length:9},(_,i)=>{const a=(s>0?.1:-.5)+i/8*2.1-(s>0?0:.0);return [0,.445+.475*sin(a+(s>0?.2:1.2)),s*.78+.475*cos(a+(s>0?.2:1.2))]}),.05,6,.35),rideMat);
    }
    // Frame, fork, stays.
    add(bar([0,.42,.08],[0,1.0,-.56],.05,.05,10),rideMat);add(bar([0,.98,.24],[0,1.05,-.55],.05,.05,10),rideMat);add(bar([0,.42,.08],[0,1.06,.25],.046,.046,10),rideMat);
    for(const s of [-1,1]){add(bar([s*.075,.445,.78],[s*.03,.42,.1],.025,.025,7),rideMat);add(bar([s*.075,.445,.78],[s*.03,.96,.24],.022,.022,7),rideMat);add(cord([[s*.075,.445,-.78],[s*.07,.8,-.66],[s*.02,1.03,-.56]],.032,8),rideMat);
      add(cord([[0,1.32,-.56],[s*.2,1.36,-.6],[s*.35,1.33,-.52],[s*.4,1.31,-.42]],.024,8),'#5c5a5e');add(put(tube([[-.075,.036],[.075,.036]],9),s*.4,1.31,-.41,PI/2),'#5a3626')}
    add(bar([0,1.0,-.55],[0,1.33,-.57],.032,.032,9),'#5c5a5e');add(bar([0,1.04,.25],[0,1.11,.26],.03,.03,8),'#5c5a5e');
    add(put(orb(.16,.07,.27,14,8,(x,y,z)=>[x*(z<0?.45+.55*(1+z):1),y,z]),0,1.13,.24),'#5a3626');
    // A basket with a bell, and a lamp.
    add(put(tube([[0,.16,.12],[.2,.21,.16]],14,3),0,1.12,-.84),'#c89a5c');for(const y of [1.16,1.23])add(put(tube([[0,.185-.0,.143],[.02,.19,.146]],14,3),0,y,-.84),'#8a5f34');
    add(put(orb(.045,.05,.045,9,6),.2,1.4,-.58),'#e8b23a');add(put(tube([[0,.045],[.09,.07]],10),0,1.0,-.66,-PI/2),'#5c5a5e');add(put(orb(.06,.06,.02,10,5),0,1.0,-.755),'#fff0b0');
    const crank=wheel(0,.42,.08);add(put(hoop(.12,.018,16,5),.055,0,0,0,PI/2),'#5c5a5e',crank);
    for(const s of [-1,1]){add(bar([s*.07,0,0],[s*.09,0,s*.15],.018,.018,6),'#5c5a5e',crank);add(put(crate(.13,.03,.09),s*.16,0,s*.15),iron,crank)}
    crank.name='crank';
  });
  makeRide((add,wheel,cart)=>{
    for(let s of [-1,1])for(let k of [-1,1]){
      const w=wheel(s*.85,.37,k*1.02);
      add(put(tube([[-.13,.26],[-.12,.34],[.08,.36],[.13,.3]],20),0,0,0,0,0,s*-PI/2),iron,w);add(put(tube([[.1,.2],[.145,.18]],16),0,0,0,0,0,s*-PI/2),stone,w);
      for(let i=0;i<5;i++)add(put(orb(.03,.03,.016,6,4),s*.147,.11*sin(i*TAU/5),.11*cos(i*TAU/5),0,PI/2),iron,w);
      add(bar([s*.82,.9,k*1.12],[s*.86,2.72,k*.96],.034,.034,8),iron);
      add(put(orb(.13,.085,.045,12,7),s*.6,.83,k*1.5),k===1?'#ff5733':'#fff0c4');
    }
    add(put(crate(1.7,.2,3.02),0,.45,0),iron);
    // The body: a rounded nose with a dashboard, and a deck behind the seat.
    add(put(tube([[-.92,.2,.22],[-.88,.31,.3],[.88,.31,.3],[.92,.2,.22]],16,3.2),0,.77,-1.2,0,0,PI/2),rideMat);add(put(tube([[-.92,.18,.24],[-.88,.27,.32],[.88,.27,.32],[.92,.18,.24]],16,3.4),0,.75,1.2,0,0,PI/2),rideMat);
    add(put(crate(1.66,.05,.34),0,1.1,-.98,.25),iron);for(const s of [-1,1])add(put(crate(.07,.09,1.9),s*.86,.6,0),rideMat);
    add(put(tube([[-.79,.13,.38],[-.75,.17,.42],[.75,.17,.42],[.79,.13,.38]],14,3.5),0,.93,.32,0,0,PI/2),cream);add(put(tube([[-.79,.26,.07],[-.75,.31,.1],[.75,.31,.1],[.79,.26,.07]],14,3.5),0,1.33,.73,-.1,0,PI/2),cream);
    add(put(tube([[-.02,1.0,1.36],[.05,1.05,1.42],[.1,1.02,1.38],[.17,.8,1.12]],28,6),0,2.72,0),cream);add(put(tube([[-.05,1.03,1.4],[.03,1.055,1.425]],28,6),0,2.7,0),rideMat);
    add(bar([0,.98,-.98],[0,1.32,-.7],.03,.03,8),iron);
    const w=group(cart,0,1.33,-.68);w.rotation.x=-.62+PI/2;w.name='steer';
    add(hoop(.3,.032,22,7),iron,w);for(let i=0;i<3;i++)add(bar([0,0,0],[.29*sin(i*TAU/3),.29*cos(i*TAU/3),0],.018,.018,5),iron,w);add(orb(.06,.06,.04,9,6),rideMat,w);
    plane(cart,label('BROWN'),0,.775,1.527,1.12,.31);
  });
  makeRide((add,wheel,glider)=>{
    for(let s of [-1,1]){
      const wing=group(glider,0,2.93,0);
      wing.rotation.z=-s*.144;
      // Sailcloth in panels between battens, a little fuller at the nose.
      const edge=q=>[s*3.5*q,lerp(-2.88,1.96,q)],tail=q=>[s*3.5*q,lerp(.77,1.96,q)+.24*sin(q*PI*4)**2*(1-q)];
      for(let i=0;i<5;i++){
        const at=[],tri=[],a=i/5,b=(i+1)/5,c=i%5===1||i%5===3?rideMat:i===4?'#ffc72c':cream;
        for(let j=0;j<=4;j++)for(const q of [a,lerp(a,b,.5),b]){const [x,z]=edge(q),[X,Z]=tail(q),k=j/4;at.push([lerp(x,X,k),.16*sin(PI*k)*(1-q*.8),lerp(z,Z,k)])}
        for(let j=0;j<4;j++)for(let k=0;k<2;k++){const o=j*3+k;tri.push([o,o+3,o+1],[o+1,o+3,o+4],[o,o+1,o+3],[o+1,o+4,o+3])}
        const p=makePiece(at,tri),up=tri.filter((_,k)=>k%4<2),down=tri.filter((_,k)=>k%4>1);
        add(makePiece(p.at,s>0?up:down),c,wing);add(makePiece(p.at.map(([x,y,z])=>[x,y-.03,z]),s>0?down:up),c,wing);
      }
      add(bar([0,.02,-2.9],[s*3.52,.02,1.98],.075,.04,9),rideMat,wing);add(bar([0,.02,.77],[s*3.5,.02,1.96],.026,.02,6),iron,wing);
      add(bar([0,0,-.55],[s*2.35,-.02,.42],.03,.03,7),iron,wing);
      add(bar([0,2.94,-.1],[s*.94,1.49,-.3],.036,.036,8),iron,glider);add(bar([s*.94,1.49,-.3],[s*2.2,2.6,.3],.009,.009,4),iron,glider);
      add(put(tube([[-.1,.052],[.1,.052]],9),s*.56,1.48,-.31,0,0,PI/2),'#5a3626',glider);
      plane(wing,label('B',cream,'',115,128),s*1.35,.21,.3,.95,.95,true);
    }
    add(bar([0,2.95,-2.92],[0,2.95,.86],.045,.045,9),iron,glider);
    add(bar([-1.02,1.48,-.31],[1.02,1.48,-.31],.032,.032,9),iron,glider);
  });
}
buildRides();
rides.push(null); // Swing uses Bruno’s paws, with no vehicle to detach.
function pose(){
  const m=state.mode, t=state.time;
  graduationCap.visible=state.activity?.i===5||prefs.cap;wearLook();
  bruno.pivot.position.set(0,[0,.62,.425,0,0][m],m===1?.15:m===2?.19:0);
  // A quick squash on landing, then back to shape over 120 ms.
  const squash=prefs.motion&&(!m||m===SWING)?.15*max(0,1-(t-state.landAt)/.12):0;
  bruno.pivot.scale.set(1+squash*.5,1-squash,1+squash*.5);
  bruno.pivot.rotation.x=m===1?-.16:m===3?-.22:0;
  roadPose(avatar,blob,player.x,player.z,player.facing,m,state.bank||0);
  poseBear(bruno,playerPose());
  bruno.setMood(moodNow());bruno.face(t,!prefs.motion);
  // Things held in the paw are put away when it is busy.
  if(player.fall||state.activity?.water||activeOrder())bruno.grip.visible=false;
  if(m===SWING)poseWeb();
  turnWheels(rides[m],player.phase,act.lean);
  if(m===2)blob.scale.set(4,5,1);
  else if(m===3)blob.scale.set(6,4,1);
}
// Wheels roll with the road, pedals turn slower and the cart's wheel follows the bend.
function turnWheels(ride,phase,lean=0){
  if(!ride)return;
  for(const o of ride.children)if(o.name==='steer')o.rotation.z=lean*1.6;else if(o.isGroup&&o.position.y<.5)o.rotation.x=-phase*(o.name==='crank'?1:1.55);
}
const students=[];
// One person with joints of its own: `style` 1 is a graduate, 2 one whose cap comes separately. The figure is in folk.js.
function student(parent,x,z,a,style=0,sitting=false){
  const g=group(parent,x,0,z,a),look=studentLook(style),body=group(g,0,sitting?-.29:0,0);
  const person=new Person(look);body.add(person);
  const feet=[],hands=[],face=group(body,0,1.42,0);face.name='face';
  for(let i=0;i<2;i++){
    const s=i?1:-1,arm=group(body,s*(.05+.152*look.wide),1.3,0),leg=group(body,s*.09*look.wide,.8,0);
    arm.name='hand'+i;leg.name='foot'+i;feet.push(leg);hands.push(arm);
    if(sitting){leg.rotation.x=-1.42;leg.userData.bend=1.38;arm.rotation.x=-.5;arm.userData.bend=.62}
  }
  if(sitting&&look.kit[CHAIR])giveFolk(look,CHAIR,0);
  g.scale.setScalar(look.scale);
  const pool=shade(g,0,0,1.72,1.13),actor={g,feet,hands,body,face,look,person,pool};
  // Those who walk the campus are drawn along with the crowd (drawGuests in crowd.js).
  if(parent===dynamic){crowd.guests.push(actor);person.visible=pool.visible=false}
  return actor;
}
// The eight classmates each walk up and down one straight walk: from x, z to X, Z.
const strolls=[[-26.6,-46,-31.2,62],[27.9,-40,29.6,66],[-25,30.4,28,69.6],[-26,64,25.6,29.8],[-67,-22,-78,74],[92,-15.2,154,-15],[96,20.5,154,19.5],[157.3,-36,158.2,13]];
function populate(){
  // People standing about, in twos and threes: x, z and the way they face.
  for(let [x,z,a] of [[-23,7,2.4],[-22,6.3,-.66],[-15,-7,2.3],[-14.5,-8,-.5],[-25,-15,1],[-24,-14,-2],[-6,19,1.8],[-19,14,.74],[14,-36,1],[15.4,-35.2,-2],[5,30,1.4],[1.6,-57.4,-.25],[.4,-56.7,2.8],[-5,-58.4,1.1],[23,-17.4,-.7],
    [-79,9,PI],[-78.4,7.4,0],[137,-2,.4],[139,-1,-1.8],[150,8,-.92],[164,3,1.1],[165.2,3.6,-2],[116,-5,.6],[239.8,-228,0],[227.4,-262,PI],[240.4,-330,2.6],[239.8,-328.6,-.5],[98,136,0],[99.6,137,-2.2],[128,143,1.1],[108,133,.8],
    [98,-385,1.2],[99.4,-384.4,-1.9],[104,-396,.4],[86,-352,2],[281,337.4,.5],[275.8,329,-1.4],[272,322,.9],[462,-470,.8],[463.2,-469,-2.3],[478,-452,2.9],[-15.4,133.9,.4]])
    if(!isBlocked(x,z,.4,.6))addPerson(x,z,a,studentLook());
  hireWalkers();
  // Some of the benches are taken.
  seats.filter(([x,z])=>onCampus(x,z)&&!inRiver(x,z)).forEach(([x,z,a],i)=>{
    if(i%4>1)return;const k=i%4?.55:-.5;sitDown(x+cos(a)*k,z-sin(a)*k,a,studentLook());
  });
  for(const p of strolls){
    let [x,z,X,Z]=p, actor=student(dynamic,x,z,atan2(X-x,Z-z));dressMate(actor.look,students.length);
    students.push({...actor,voice:classmates[students.length],x,z,X,Z,ox:0,oz:0,progress:rnd(.09,.92),len:hypot(X-x,Z-z),pace:rnd(.88,1.51)});
  }
}
const classmateReach=130;
function walkStudents(dt){
  noticeWave();
  for(let s of students){
    if(tumbleClassmate(s,dt)||walkWithBruno(s,dt))continue;
    s.progress=(s.progress+dt*s.pace/s.len)%2;
    const pct=1-abs(s.progress-1);
    const at=s.g.position;at.set(lerp(s.x,s.X,pct)+s.ox,0,lerp(s.z,s.Z,pct)+s.oz);at.y=elevation(at.x,at.z);
    s.g.visible=distance(s.g.position,player)<classmateReach;
    if(!s.g.visible)continue;
    s.g.rotation.y=atan2(s.X-s.x,s.Z-s.z)+(s.progress>=1?PI:0);
    studentPose(s,s.progress*s.len*4.5,prefs.motion?1:0,false);
  }
}
