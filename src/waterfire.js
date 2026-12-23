// A side trip, separate from the six on-campus tradition stamps.
const WATERFIRE=-3;
const riverRide={name:'WaterFire',loc:'riverwalk',season:'Fall',hour:21,icon:'flame'};
function riverBrief(){
  panel('riverBrief','WaterFire','Family Weekend · Providence',`
    <p>Brown has sponsored evenings of WaterFire for Family Weekend. Volunteers tend the bonfires from boats as music drifts across the river.</p>
    <div class="instructions"><h2>Take the helm</h2>
      <p id="howTo"></p>
      <p>From the third fire on the boat waits for nobody, and gets faster. Some rings change sides at the last moment. A souvenir photo waits at the last bridge.</p>
      ${prefs.best.waterfire===undefined?'':'<p class="small" id="best">Personal best · '+percent(prefs.best.waterfire)+'</p>'}
    </div>
    <button class="sub" id="musicSound" data-sound="label">${soundFace(1)}</button>
    <div class="row eventActions"><button class="sub" id="allEvents">All events</button>
    <button class="primary" id="takeHelm">Board the boat ${icon('arrow',17)}</button></div>`);
  $('musicSound').onclick=toggleSound;
  $('allEvents').onclick=eventsPanel;
  $('takeHelm').onclick=()=>beginEvent(WATERFIRE);
  briefing('takeHelm',()=>'Tend eleven fires. '+{gamepad:'Use the D-pad or left stick',keyboard:'Use A and D or the arrow keys',touch:'Tap Left or Right'}[state.input]+' to pass through the light ring beside each one. As you draw level with the fire, '+{gamepad:'press A',keyboard:'press Space',touch:'tap Toss a log'}[state.input]+' to feed it: the gold circle closes on the fire at the right moment. You have fourteen logs.');
}
// A curved double-ended hull with a cedar deck, ribs, gunwales and a light
// on either side. All rigid pieces get batched before the boat starts moving.
function buildBoat(parent){
  const g=group(parent);
  const navy='#18192c',deck='#844f32',rub='#e0aa59';
  const sections=[[-3.1,.15],[-2.3,.91],[-1.36,1.29],[.36,1.38],[1.92,1.19],[2.72,.92]];
  const skin=form('launchHull',()=>{
    const xyz=[];
    for(let i=1;i<sections.length;i++){
      const [z,w]=sections[i-1],[Z,W]=sections[i];
      for(const s of [-1,1]){
        const a=[s*w,.92,z],b=[s*W,.92,Z],c=[s*W*.62,-.27,Z],d=[s*w*.62,-.27,z];
        xyz.push(...[a,b,c,c,d,a].flat());
      }
    }
    const mesh=new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));mesh.computeVertexNormals();return mesh;
  });
  mesh(g,skin,form('launchPaint',()=>persistent(navy,{side:T.DoubleSide})),0,0,0);
  for(let i=1;i<sections.length;i++){
    const [z,w]=sections[i-1],[Z,W]=sections[i];
    for(let s of [-1,1]){
      rod(g,rub,[s*w,.92,z],[s*W,.92,Z],.075);
      rod(g,navy,[s*w*.81,.36,z],[s*w,.91,z],.057);
    }
    const n=Math.ceil((Z-z)/.28);
    for(let j=0;j<n;j++)box(g,j%2?deck:'#a8683e',0,.41,z+(Z-z)*(j+.5)/n,lerp(w,W,(j+.5)/n)*1.53,.17,(Z-z)/n+.01);
  }
  for(let s of [-1,1]){
    box(g,'#b2794d',0,.81,s*1.94,1.81,.2,.39);
    cyl(g,navy,s*.76,1.013,1.94,.198,.34,.21,8);
    cyl(g,riverLamp,s*.76,1.31,1.94,.18,.34,.18,8);
    cyl(g,navy,s*.76,1.53,1.94,.25,.16,.041,8);
    for(let j=0;j<4;j++)cyl(g,j%2?'#5c382b':'#7e442c',s*(.33+j*.13),.7+(j%2)*.21,-1.37,.138,1.29,.151,7).rotation.x=PI/2;
  }
  box(g,navy,0,.43,2.68,1.8,.98,.18);
  box(g,rub,0,.92,2.72,1.9,.13,.12);
  plane(g,label('B R O W N','#ffda7d',navy,72),0,.56,2.8,1.69,.387);
  rod(g,iron,[0,.71,-2.62],[0,1.8,-2.62],.047);
  plane(g,label('B',white,maroon,99,128),0,1.48,-2.6,.54,.59);
  batch(g);return g;
}
function bridgeMarquee(g){
  // Family Weekend photo installations have included large BROWN letters.
  const sign=group(g,riverX,4.29,-123.55);
  const letters=[
    [30,17,17,30,17,17,30],[30,17,17,30,20,18,17],[14,17,17,17,17,17,14],
    [17,17,17,21,21,21,10],[17,25,25,21,19,19,17]
  ];
  for(let i=0;i<5;i++){
    for(let row=0;row<7;row++)for(let col=0;col<5;col++){
      if(!(letters[i][row]&(16>>col)))continue;
      const x=(i-2)*5.22+(col-2)*.836,y=.21+(6-row)*.91;
      box(sign,maroon,x,y,0,.861,.935,.68);
      ball(sign,riverLamp,x,y,.41,.266);
    }
  }
  for(let k=0;k<22;k++)student(g,riverX-20+k*1.9, -125.9,0,0).g.position.y=3.81;
}
function startWaterFire(a){
  // The shared multiplayer position stays at the landing while the ride
  // follows its own path in the water. Other players see a busy indicator.
  // The river itself is a stage set (see providence.js).
  teleport(-424,67.5,west);
  buildRiverStage();
  // The first two fires teach both sides. After them the course is new each time, with at most three on one side in a row.
  const course=[1,-1];
  while(course.length<11){const d=luck()<.5?-1:1;if(course.slice(-3).every(o=>o===d))course.push(-d);else course.push(d)}
  const w=a.water={x:-6.5,z:100.6,side:-1,course,clean:0,boat:buildBoat(a.temp),speed:0,logs:14,fed:course.map(()=>0),late:0,early:0,tossAt:-9,
    switches:new Set(shuffle([4,5,6,7,8,9,10]).slice(0,4))};
  w.light=launchLight;
  bridgeMarquee(a.group);
  a.group.position.y=riverLevel;
  const hoop=w.hoop=group(a.temp);
  ring(hoop,goldMat,0,0,0,2.29,.107,56);
  ring(hoop,lightPaper,0,0,0,2.49,.023,56);
  for(let s of [-1,1])box(hoop,riverLamp,s*.29,.08,0,.87,.156,.153).rotation.z=-s*.69;
  batch(hoop);
  // The ring after this one, and the circle that closes on the fire when it is time for a log.
  const pale=form('paleRing',()=>new T.MeshBasicMaterial({color:'#ffe9b0',transparent:true,opacity:.42,depthWrite:false}));
  w.after=group(a.temp);ring(w.after,pale,0,0,0,2.1,.06,40);
  w.halo=group(a.temp);ring(w.halo,goldMat,0,0,0,1.9,.06,40);w.halo.rotation.x=PI/2;
  w.wake=group(a.temp);
  for(let i=0;i<15;i++)for(let s of [-1,1]){
    const x=s*(1.14+.097*i);
    box(w.wake,i%3?'#dcf7ff':'#80b1d0',x,.025,1.71+i*.42,.081,.035,.38).rotation.y=s*.21;
  }
  batch(w.wake);
  $('mechanic').innerHTML=`<div class="helm"><button class="circle" id="turnLeft" aria-label="Steer left">${icon('left',29)}</button>
    <div id="nextBuoy" role="status"></div>
    <button class="circle" id="turnRight" aria-label="Steer right">${icon('right',29)}</button>
    <button id="stoke"></button></div>`;
  inputText('stoke',e=>{e.innerHTML=icon('flame',17)+'Toss a log<span id="logs"></span>'+keyChip('Space','A');logCount(a)});
  keyLabel('turnLeft','Steer left','A','D-pad left','');keyLabel('turnRight','Steer right','D','D-pad right','');
  $('turnLeft').onclick=()=>steer(a,-1);$('turnRight').onclick=()=>steer(a,1);
  $('stoke').onpointerdown=e=>{e.preventDefault();stoke(a)};$('stoke').onclick=e=>{if(e.detail===0)stoke(a)};
  steer(a,-1);setWaterGoal(a);
}
// A ring passed is worth half a fire, a log at the right moment the other half.
const waterScore=a=>round(a.water.fed.reduce((s,n)=>s+n,0)/a.water.course.length*50+a.water.clean/a.water.course.length*50);
// Throw at the nearest fire that has had none. The closer the boat is to level with it, the better it burns.
function stoke(a){
  const w=a.water;if(a.done||w.finishing&&a.t>w.finishing+.2||a.t-w.tossAt<.45)return;
  if(!w.logs){cue('No logs left','bad',700);fx('miss');return}
  w.tossAt=a.t;w.logs--;logCount(a);
  const i=round((85-w.z)/17),fire=85-i*17,off=(fire-w.z)/max(6,w.speed);
  if(i<0||i>=w.fed.length||w.fed[i]||abs(off)>.15){cue(w.fed[i]?'Already burning · Log wasted':'Splash! '+(off<0?'Too early':'Too late'),'bad',800);note(120,.3,0,'triangle',.08);fx('miss');if(off<0)w.early++;else w.late++;return}
  w.fed[i]=abs(off)<=.055?1:.5;w.glowAt=fire;
  if(w.fed[i]===1){cue('Roaring!','great',700);chime(a.score)}else{cue(off<0?'Lit · a little early':'Lit · a little late','good',700);if(off<0)w.early++;else w.late++}
  note(196,.4,0,'triangle',.08);waterLine(a);
}
function logCount(a){if($('logs'))$('logs').textContent=' · '+a.water.logs}
function waterLine(a){say('score',a.score+' / '+a.water.course.length+' lights · '+waterScore(a)+'%')}
function steer(a,side){
  if(a.done||a.water.finishing)return;
  a.water.side=side;
  $('turnLeft').setAttribute('aria-pressed',side===-1);
  $('turnRight').setAttribute('aria-pressed',side===1);
}
function setWaterGoal(a){
  const w=a.water;
  waterLine(a);logCount(a);
  if(a.score>=w.course.length){
    w.finishing=a.t;w.hoop.visible=w.after.visible=w.halo.visible=false;
    state.wave=state.time+2.2;
    return;
  }
  w.goal=85-a.score*17;
  w.dir=w.course[a.score];w.waited=false;
  // A ring that is going to change sides shows itself on the wrong one first.
  const next=w.course[a.score+1],sly=w.switches.has(a.score+1);
  w.hoop.position.set(riverX+w.dir*6.5,riverLevel+.12,w.goal);
  w.after.visible=!!next;if(next)w.after.position.set(riverX+(sly?-next:next)*6.5,riverLevel+.12,w.goal-17);
  w.halo.position.set(riverX,riverLevel+.4,w.goal);
  if(w.switches.has(a.score)){cue('Switch! '+(w.dir===1?'Right':'Left'),'info',900);note(740,.12);note(988,.16,.1)}
  say('nextBuoy',(w.switches.has(a.score)?'Switch · ':'Pass on the ')+(w.dir===1?'right':'left'));
}
function waterTick(a,dt){
  const w=a.water;
  if(abs(joystick.x)>.41)steer(a,Math.sign(joystick.x));
  const dist=w.z-w.goal,fire=round(w.z/17)*17,near=abs(w.z-fire),teaching=a.score<2;
  const beat=floor(a.t/.92);
  if(w.beat!==beat){
    w.beat=beat;
    const n=[164.81,246.94,293.66,329.63,196,293.66,246.94,185][beat%8];
    note(n,1.35,0,'sine',.058);note(n/2,1.58,.09,'sine',.046);
  }
  // A boat can only cross in open water, and can't advance through a brazier.
  // Sharp reversals and slow frames obey the same crossing clearance.
  const turning=abs(w.side*6.5-w.x)>.03;
  const clear=near>3.71;
  if(turning&&clear){const v=dt*(15+max(0,w.speed-8)*2.2);w.x+=clamp(w.side*6.5-w.x,-v,v)}
  const wrong=w.dir*w.x<4.6;
  if(teaching&&wrong&&dist<6.4&&!w.waited){
    w.waited=true;say('nextBuoy','Steer '+(w.dir>0?'right':'left')+' to continue');
  }
  // Cast off after a moment, or with the first turn: there is time to read which side comes first.
  const moored=a.t<2.6&&w.side!==w.course[0]&&!a.score;
  const hold=moored||teaching&&wrong&&dist<6.4||abs(w.x)<4.72&&near<5.92&&w.z>fire;
  if(!hold&&w.waited)say('nextBuoy','On course');
  w.speed=hold?0:lerp(w.speed,w.finishing?5.8:8+a.score*.75,1-Math.exp(-dt*4.8));
  w.z-=dt*w.speed;
  if(!w.finishing&&w.z<=w.goal){
    if(w.waited)cue('Through · Turn sooner','info',700);
    else if(wrong){cue('Missed the ring','bad',700);note(216,.2)}
    else{w.clean++;note(329.63*Math.pow(2,a.score/11),1.21);note(659.25,1.21,.11,'sine',.048)}
    w.glowAt=w.goal;
    a.score++;setWaterGoal(a);
  }
  // The last fire may still get its log just after the boat has passed.
  if(w.finishing&&a.t>w.finishing+.2&&!$('mechanic').hidden)stow('mechanic');
  const lead=max(0,w.z-w.goal);w.halo.visible=!w.finishing&&!w.fed[a.score]&&lead<16&&w.logs>0;w.halo.scale.setScalar(1+lead*.16);
  if(w.finishing&&a.t>w.finishing+2.65)riverResult(a);
}
function boatCamera(a){
  const w=a.water,t=prefs.motion?a.t:0;
  const fov=55+clamp((1.31-camera.aspect)*33,0,34);
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  const lean=clamp((w.side*6.5-w.x)/12,-.42,.42);
  const x=riverX+w.x,z=w.z;
  w.boat.position.set(x,riverLevel-1.48+.057*sin(t*2.6),z);
  w.boat.rotation.set(.017*sin(t*2.7),-lean,.026*sin(t*2.18)-lean*.17);
  w.wake.position.set(x,riverLevel-1.433,z+.35*sin(t*7));w.wake.visible=w.speed>1;
  avatar.position.copy(w.boat.position);avatar.position.y+=.51;
  avatar.rotation.set(0,-lean,-lean*.17);
  avatar.visible=true;blob.visible=dust.visible=false;
  const narrow=clamp(1-camera.aspect,0,.62);
  w.light.position.set(x-1.37,riverLevel+1.88,z+2.88);
  camera.position.set(riverX+w.x*(.73+.31*narrow),riverLevel+4.75+7.72*narrow,z+10.1+9.5*narrow);
  camera.lookAt(riverX+w.x*(.67-.83*narrow),riverLevel-1.03,z-5.08-2*narrow);
  sky.position.copy(camera.position);clouds.position.copy(camera.position);
  if(!w.finishing)w.hoop.position.y=riverLevel+.12+.1*sin(t*2.46);
  state.yaw=0;
}

function riverResult(a){
  a.done=true;clearInput();fx('stamp');
  const w=a.water,n=w.course.length,v=waterScore(a),rec=feats.waterfire,m=rank(rec,v),fed=w.fed.filter(Boolean).length;
  const record=m>=0&&keepBest(rec,v);save();
  panel('won',summa(rec,v)?'A river of light':m<0?'The fires burned low':'Under the bridge','WaterFire · Family Weekend',`
    <div class="stamp">${icon('flame',44)}</div>
    <p>${v}% alight: ${w.clean} of ${n} rings and ${fed} of ${n} fires fed.</p>${medalLine(rec,v)}${boardLine('waterfire',v,w.logs)}
    <p class="small tip" id="tip">${n-w.clean>2?'Steer as soon as one fire is behind you: the pale ring shows the side after this one.':fed<n-1?'Save the logs for when you are level with a fire. The gold circle closes at that moment.':w.early>w.late?'Your logs flew a little early. Wait for the circle to close.':w.late?'Your logs flew a little late. Start the throw just before the circle closes.':'Every fire roaring. The volunteers would take you on.'}</p>
    ${record?'<p class="small" id="best">New record!</p>':''}
    <p class="small">The glowing BROWN letters are a nod to a photo spot from Family Weekend in 2022.</p>
    <button class="primary" id="riverPhoto">${icon('camera',19)} Save WaterFire photo</button>
    <div class="row resultActions"><button class="sub" id="retry">${icon('retry',17)} Ride again</button>
    <button class="sub" id="finish">Back to campus</button></div>`);
  $('riverPhoto').onclick=()=>riverPhoto(w);resultFocus('riverPhoto');
  $('retry').onclick=()=>{endActivity();beginEvent(WATERFIRE,a.initial)};
  $('finish').onclick=endActivity;
}
// A second view of the live scene puts Bruno, the bridge and the light
// installation together in one keepsake, regardless of the screen shape.
function riverPhoto(w){
  let card;
  const rec=new T.PerspectiveCamera(48,1380/888,.18,440);
  const old=avatar.rotation.clone(),arm=bruno.arms[1],oldArm=arm.rotation.clone(),oldBend=bruno.fores[1].rotation.x,oldWake=w.wake.visible;
  try{
    w.wake.visible=false;avatar.rotation.y=PI;
    arm.rotation.set(.04,0,2.2);bruno.fores[1].rotation.x=0;bruno.setMood('glad');
    rec.position.set(riverX+6.7,riverLevel+1.02,w.z+6.1);
    rec.lookAt(riverX+4.15,riverLevel+1.58,w.z-4.41);
    card=makePostcard(scene,rec,1380,888,'WaterFire','Family Weekend','Providence, Rhode Island','Brown University');
  }finally{
    avatar.rotation.copy(old);arm.rotation.copy(oldArm);bruno.fores[1].rotation.x=oldBend;w.wake.visible=oldWake;
    drawScene(scene,camera);
  }
  downloadCanvas(card,'Brown-WaterFire');fx('stamp');toast('WaterFire photo captured','camera');
}
