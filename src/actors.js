const fur='#864426',lightFur='#bd7242',nose='#301f20',cream='#fff2d1',maroon='#ac1824';
const jerseyMat=persistent(maroon);
const initial=art(256,256,(c,w,h)=>{
  c.textAlign='center';c.fillStyle='#fff3dc';c.font='bold 236px Georgia,serif';
  c.fillText('B',130,211);
});
batchCopies.set(initial,initial.clone());
function brunoModel(parent){
  // The local +Z axis faces the camera from behind the bear.
  const pivot=group(parent), body=group(pivot), head=group(body,0,1.635,0);
  const legs=[],arms=[];
  ball(head,fur,0,0,0,.616,.552,.55,2);
  for(let s of [-1,1]){
    ball(head,fur,s*.471,.374,0,.224,.229,.15,1);
    ball(head,'#693722',s*.477,.39,-.078,.158,.155,.101);
    ball(head,'#a35a31',s*.46,.38,.063,.143,.145,.09);
    ball(head,nose,s*.225,.065,-.492,.052,.07,.046);
    ball(head,white,s*.222,.085,-.538,.014);
    ball(head,fur,s*.42,-.124,-.22,.183,.18,.158);
  }
  ball(head,'#ecb977',0,-.115,-.485,.271,.199,.16,2);
  ball(head,nose,0,-.055,-.629,.107,.072,.05);
  rod(head,nose,[0,-.1,-.64],[0,-.166,-.634],.012);
  for(let s of [-1,1])rod(head,nose,[0,-.166,-.634],[s*.08,-.188,-.618],.013);
  ball(body,fur,0,.58,0,.404,.3,.354);
  cyl(body,jerseyMat,0,.906,0,.467,.784,.392,20).scale.z*=.91;
  ball(body,jerseyMat,0,1.196,0,.431,.218,.367,2);
  for(let [y,r,h,col] of [[1.28,.421,.079,cream],[1.318,.412,.044,jerseyMat],[.57,.466,.117,jerseyMat],[.63,.47,.048,cream],[.7,.465,.022,cream]]){
    cyl(body,col,0,y,0,r,h,r,24).scale.z*=.916;
  }
  plane(body,initial,0,.97,.425,.48,.5).rotation.x=.092;
  box(body,cream,0,.949,-.402,.026,.514,.015).rotation.x=-.09;
  for(let i=0;i<3;i++)ball(body,'#ffcf76',-.043,.805+.15*i,-.411+.012*i,.016);
  plane(body,initial,-.186,1.048,-.365,.18,.2).rotation.y=PI+.42;
  ball(body,lightFur,0,.431,.347,.105,.106,.107);
  for(let s of [-1,1]){
    const arm=group(body,s*.413,1.187,0);
    arm.rotation.z=.163*s;
    ball(arm,jerseyMat,0,-.212,0,.165,.338,.198,2);
    for(let [y,col] of [[-.436,cream],[-.475,jerseyMat],[-.508,cream]])cyl(arm,col,0,y,0,.14,.037);
    ball(arm,fur,0,-.578,0,.142,.156,.164);
    const leg=group(pivot,s*.215,.486,0);
    ball(leg,fur,0,-.158,0,.17,.26,.184,2);
    ball(leg,'#65341f',0,-.357,-.054,.186,.132,.254,2);
    arms.push(arm);legs.push(leg);
  }
  [head,body,...arms,...legs].forEach(fuse);
  return {pivot,body,head,arms,legs};
}
const avatar=group(dynamic), bruno=brunoModel(avatar);
// Wear the mortarboard through Commencement, then keep it in the wardrobe.
const graduationCap=group(bruno.head,0,.62,0,.16);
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
bruno.arms.forEach((arm,i)=>arm.name='arm'+i);
bruno.legs.forEach((leg,i)=>leg.name='leg'+i);
bruno.head.name='head';
const blob=shade(dynamic,0,0,2.3,1.74,.052);
// A small puff of dust where Bruno lands a jump.
const dustMat=new T.MeshBasicMaterial({color:'#efe2c8',transparent:true,depthWrite:false}), dust=group(dynamic);
for(let i=0;i<7;i++)ball(dust,dustMat,0,0,0,.2);
dust.visible=false;
function animatePlayer(){
  const {time:t}=state,{x,y,z,facing,speed,phase,lift}=player;
  const ground=streetHeight(x,z);
  avatar.position.set(x,y+lift+ground,z);
  blob.position.set(x,ground+(state.mode?floorAt(x,z):groundHeight(x,z,.51,y))+.052,z);
  const age=(t-state.landAt)/.45;
  dust.visible=prefs.motion&&age>=0&&age<1&&(!state.mode||state.mode===SWING);
  if(dust.visible){
    dustMat.opacity=.55*(1-age);
    dust.children.forEach((d,i)=>{const a=i*TAU/7+.4;d.position.set(sin(a)*(.45+age),.12+age*.3,cos(a)*(.45+age));d.scale.setScalar(.16+age*.22)});
  }
  blob.scale.set(2.56,2.43,1);
  bruno.body.position.y=(prefs.motion?.012*sin(t*2.64):0)+.05*abs(sin(phase));
  bruno.head.rotation.y=prefs.motion?.045*sin(t*1.5):0;
  for(let i=0;i<2;i++){
    const swing=(i?1:-1)*sin(phase)*min(1,speed*.4);
    bruno.arms[i].rotation.x=swing*.67;
    bruno.legs[i].rotation.x=-swing*.78;
  }
}
const rides=[null], wheels=[];
function buildRides(){
  const bike=group(avatar);rides.push(bike);
  for(let s of [-1,1]){
    const wheel=group(bike,0,.445,s*.78);wheels.push(wheel);
    ring(wheel,iron,0,0,0,.398,.05).rotation.y=PI/2;
    ring(wheel,stone,0,0,0,.358,.018).rotation.y=PI/2;
    for(let i=0;i<8;i++)box(wheel,'#c4bebb',0,0,0,.01,.016,.74).rotation.x=i*PI/8;
    for(let y of [.44,1.04])rod(bike,maroon,[s*.068,.46,.78],[s*.068,y,.2],.029);
    rod(bike,iron,[s*.08,.46,-.78],[s*.08,1.34,-.55],.034);
    box(bike,iron,s*.39,1.34,-.55,.26,.065,.085);
    box(bike,iron,s*.22,.39,.01,.16,.075,.17);
  }
  box(bike,stone,0,1.34,-.55,.85,.04,.04);
  rod(bike,red,[0,.45,.06],[0,1.07,-.62],.061);
  rod(bike,red,[0,1,.23],[0,1.07,-.62],.061);
  rod(bike,iron,[0,.43,.04],[0,1.12,.24],.052);
  ball(bike,iron,0,1.12,.22,.22,.085,.31);
  const cart=group(avatar);rides.push(cart);
  for(let s of [-1,1])for(let k of [-1,1]){
    const wheel=group(cart,s*.85,.37,k*1.02);wheels.push(wheel);
    cyl(wheel,iron,0,0,0,.352,.26,.352,18).rotation.z=PI/2;
    cyl(wheel,stone,s*.139,0,0,.206,.08,.206,16).rotation.z=PI/2;
    box(wheel,iron,s*.182,0,0,.025,.31,.046);
    box(cart,iron,s*.8,1.65,k*1,.062,2.16,.06);
    box(cart,k===1?'#ff5733':'#ffedbd',s*.61,.799,k*1.518,.32,.16,.05);
  }
  box(cart,iron,0,.44,0,1.79,.22,3.08);
  box(cart,maroon,0,.76,1.21,1.84,.51,.63);
  box(cart,maroon,0,.84,-1.19,1.84,.66,.62);
  box(cart,cream,0,.93,.32,1.56,.32,.82);
  box(cart,cream,0,1.31,.72,1.57,.59,.2);
  box(cart,white,0,2.81,0,2.04,.15,2.78);
  box(cart,maroon,0,2.71,0,2.09,.08,2.85);
  plane(cart,label('BROWN'),0,.775,1.544,1.12,.31);
  ring(cart,iron,0,1.36,-.64,.34,.039).rotation.x=1;
  const glider=group(avatar);rides.push(glider);
  for(let s of [-1,1]){
    const wing=group(glider,0,2.93,0);
    wing.rotation.z=-s*.144;
    const section=new T.Shape();
    section.moveTo(0,-2.88);section.lineTo(s*3.5,1.96);section.lineTo(0,.77);section.closePath();
    mesh(wing,new T.ExtrudeGeometry(section,{depth:.053,bevelEnabled:false}),cream,0,0,0).rotation.x=PI/2;
    rod(wing,maroon,[0,.042,-2.88],[s*3.5,.042,1.96],.074);
    rod(wing,maroon,[0,.02,.77],[s*3.5,.02,1.96],.074);
    rod(wing,maroon,[0,.025,.71],[s*3.33,.025,1.75],.026);
    rod(glider,iron,[0,2.94,0],[s*.94,1.49,-.3],.041);
    plane(wing,label('B',maroon,'',115,128),s*1.47,.07,.24,1.1,1.1,true);
  }
  rod(glider,iron,[-1.1,1.48,-.31],[1.1,1.48,-.31],.034);
  rides.slice(1).forEach(r=>r.visible=false);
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
  bruno.pivot.rotation.x=m===1?-.13:m===3?-.22:0;
  roadPose(avatar,blob,player.x,player.z,player.facing,m,state.bank||0);
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    bruno.arms[i].rotation.y=0;bruno.arms[i].rotation.z=s*.163;
    if(m===3){
      bruno.arms[i].rotation.z=s*2.17;
      bruno.arms[i].rotation.x=.71;
      bruno.legs[i].rotation.x=-.48+.12*sin(t*3+s);
    }else if(m&&m!==SWING){
      bruno.arms[i].rotation.x=m===1?1:1.33;
      bruno.legs[i].rotation.x=m===2?1.31:.59+sin(player.phase)*.64*s;
    }else if(!player.ground){
      bruno.arms[i].rotation.z=s*1.18;bruno.legs[i].rotation.x=s*.34;
    }
    // The wave arm also lets go of the handlebars or wheel.
    if(state.wave>t&&i===1&&m!==3&&((m===1||m===2)||player.ground)){
      bruno.arms[i].rotation.z=2.32+sin(t*17)*.38;
      if(m===1||m===2)bruno.arms[i].rotation.x=.25;
    }
  }
  if(m===SWING)poseWeb();
  wheels.forEach(w=>w.rotation.x=-player.phase*1.55);
  if(m===2)blob.scale.set(4,5,1);
  else if(m===3)blob.scale.set(6,4,1);
}
const students=[];
// Clothes, hair and height. The campus is built from one sequence of random numbers, so keep their order here.
function studentLook(style=0,random=rnd){
  const any=list=>list[floor(random(0,list.length))];
  const jacket=any(['#a7252c','#f5c043','#335d6b','#354678','#508264','#db7741','#f3e7ce','#8f2822']);
  const skin=any(['#ffbd88','#b67047','#7f4a33','#ffcd9a','#e19871']);
  const hair=any(['#452521','#251d1a','#9e5b32','#e6ac59','#211c20']);
  const pants=any(['#334560','#443f46','#506e87','#484231']);
  const hat=!style&&random()<.3;
  return {jacket,skin,hair,pants,hat,scale:random(.94,1.1)};
}
function student(parent,x,z,a,style=0,sitting=false){
  const g=group(parent,x,0,z,a);
  const {jacket,skin,hair,pants,hat,scale}=studentLook(style);
  const body=group(g,0,sitting?-.29:0,0);
  const coat=style?'#272638':jacket;
  ball(body,skin,0,1.56,0,.224,.255,.223);
  ball(body,hair,0,1.72,-.036,.248,.164,.247);
  ball(body,hair,0,1.58,-.102,.239,.195,.15);
  if(style){
    // A class photo provides separate, animated mortarboards.
    if(style===1){
      box(body,iron,0,1.91,0,.59,.06,.59);
      cyl(body,iron,0,1.83,0,.23,.13);
    }
    box(body,maroon,0,.87,.22,.12,.83,.025);
  }else if(hat){
    ball(body,maroon,0,1.78,0,.256,.181,.251);
    box(body,maroon,0,1.78,.21,.38,.036,.39);
  }
  box(body,coat,0,1.046,0,.509,.65,.355);
  if(!style){
    box(body,pants,0,1.106,-.219,.39,.52,.19);
    box(body,hair,0,.989,-.328,.283,.181,.068);
  }
  const feet=[],hands=[];
  for(let s of [-1,1]){
    box(body,nose,s*.09,1.56,.2,.038,.042,.021);
    const arm=group(body,s*.311,1.317,0);
    box(arm,coat,0,-.24,0,.136,.51,.215);ball(arm,skin,0,-.525,0,.086,.12,.093,0);
    const leg=group(body,s*.135,.77,0);
    if(sitting){box(leg,pants,0,0,.23,.18,.18,.53);leg.position.z=.39}
    box(leg,pants,0,sitting?-.23:-.343,0,.186,sitting?.42:.69,.23);
    box(leg,white,0,sitting?-.4:-.69,.062,.205,.147,.32);
    feet.push(leg);hands.push(arm);
  }
  g.scale.setScalar(scale);
  shade(g,0,0,1.72,1.13);
  // Walking students animate as a few parts. Static ones are batched into shared instances instead.
  if(parent===dynamic)[body,...feet,...hands].forEach(fuse);
  return {g,feet,hands,body};
}
// The eight classmates each walk up and down one straight walk: from x, z to X, Z.
const strolls=[[-26.6,-46,-31.2,62],[27.9,-40,29.6,66],[-25,30.4,28,69.6],[-26,64,25.6,29.8],[-67,-22,-78,74],[92,-15.2,154,-15],[96,20.5,154,19.5],[157.3,-36,158.2,13]];
function populate(){
  const extras=group(campus);extras.userData.base=0;
  // People standing about, in twos and threes: x, z and the way they face.
  for(let [x,z,a] of [[-23,7,2.4],[-22,6.3,-.66],[-15,-7,2.3],[-14.5,-8,-.5],[-25,-15,1],[-24,-14,-2],[-6,19,1.8],[-19,14,.74],[14,-36,1],[15.4,-35.2,-2],[5,30,1.4],[1.6,-57.4,-.25],[.4,-56.7,2.8],[-5,-58.4,1.1],[23,-17.4,-.7],
    [-79,9,PI],[-78.4,7.4,0],[137,-2,.4],[139,-1,-1.8],[150,8,-.92],[164,3,1.1],[165.2,3.6,-2],[116,-5,.6],[239.8,-228,0],[227.4,-262,PI],[240.4,-330,2.6],[239.8,-328.6,-.5],[98,136,0],[99.6,137,-2.2],[128,143,1.1],[108,133,.8],
    [98,-385,1.2],[99.4,-384.4,-1.9],[104,-396,.4],[86,-352,2],[281,337.4,.5],[275.8,329,-1.4],[272,322,.9],[462,-470,.8],[463.2,-469,-2.3],[478,-452,2.9],[-15.4,133.9,.4]])
    if(!isBlocked(x,z,.4,.6))addPerson(x,z,a,studentLook());
  hireWalkers();
  // Some of the benches are taken.
  seats.filter(([x,z])=>onCampus(x,z)&&!inRiver(x,z)).forEach(([x,z,a],i)=>{
    if(i%4>1)return;const k=i%4?.55:-.5,s=student(extras,x+cos(a)*k,z-sin(a)*k,a,0,true);s.g.position.y=elevation(x,z);
  });
  for(const p of strolls){
    let [x,z,X,Z]=p, actor=student(dynamic,x,z,atan2(X-x,Z-z));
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
    studentPose(s,prefs.motion?sin(s.progress*s.len*4.9)*.46:0,false);
  }
}
