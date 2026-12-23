// Senior Sing, the alumni banners and the class photograph share one year.
function classYear(today=new Date()){
  return today.getFullYear()+(today.getMonth()>=7?1:0);
}
function reunionBanner(year){
  return form('reunion'+year,()=>{
    const banner=art(256,448,(c,w,h)=>{
      c.fillStyle='#9e1521';c.fillRect(0,0,w,h);
      c.fillStyle='#ffd592';c.fillRect(0,16,w,6);c.fillRect(0,415,w,6);
      c.textAlign='center';c.fillStyle='#fff4d7';
      c.font='bold 41px Georgia,serif';c.fillText('BROWN',128,86);
      c.font='bold 27px Arial';c.fillText('CLASS OF',128,167);
      c.font='bold 101px Georgia,serif';c.fillText(String(year),128,265,234);
      c.font='bold 37px Georgia,serif';c.fillText('Reunion',128,369);
    });
    banner.side=T.FrontSide;
    return banner;
  });
}

// An optional group portrait after Commencement. This is an imagined pose
// outside the Meeting House. Both the viewfinder and the PNG use the live
// campus geometry, classmates and jersey.
const CLASS_PHOTO=-5;
const classPhoto={name:'Class photo',icon:'camera',loc:'meeting',hour:11,season:'Spring'};
// Bruno's spot on the lawn that falls away from the porch towards North Main Street, and the way to
// the steeple. From this corner even the largest crowns on the lawn leave the spire clear.
const classSpot={x:-430.9,z:-190.3,yaw:-2.129};
function classPhotoButton(){
  return '<button class="sub" id="takeClassPhoto">'+icon('camera',18)+' Take a class photo</button>';
}
function openClassPhoto(){
  if(!prefs.stamps.includes(5))return;
  if(state.activity)endActivity();
  beginEvent(CLASS_PHOTO);
}
function startClassPhoto(a){
  teleport(classSpot.x,classSpot.z,classSpot.yaw);
  a.year=classYear();
  a.tossed=false;a.startToss=0;
  const people=a.graduates=[];
  // Positions in the group are seen from the camera: x to the right, z towards it.
  const level=elevation(classSpot.x,classSpot.z),lawn=a.lawn=group(a.temp,classSpot.x,level,classSpot.z,classSpot.yaw),c=cos(classSpot.yaw),s=sin(classSpot.yaw);
  // Bruno's hat and the four classmates' hats have separate pivots so
  // everyone can throw a cap, at slightly different angles and speeds.
  const seedBefore=seed;
  try{
    seed=1875;
    for(let i=-2;i<=2;i++){
      const x=i*1.24,z=-.39*abs(i),foot=elevation(classSpot.x+x*c+z*s,classSpot.z-x*s+z*c)-level;
      const person=i?student(lawn,x,z,-.14*i,2):null;
      const cap=graduationCap.clone(true);
      cap.visible=true;lawn.add(cap);
      let top=2.25;
      if(person){
        const {g}=person;
        g.position.y=foot;
        top=1.896*g.scale.y;
        // A pair of braided cords on each gown.
        for(const side of [-1,1]){
          const cord=group(person.body,side*.112,1.28,.21);
          const thread=abs(i)===1?goldMat:cream;
          rod(cord,thread,[0,0,0],[side*.015,-.58,0],.013);
          cyl(cord,thread,side*.016,-.633,0,.021,.126,.033,7);
        }
        cap.scale.setScalar(.47*g.scale.y);
      }
      people.push({i,x,z,foot,top:top+foot,cap,person});
    }
    a.streamers=Array.from({length:45},(_,i)=>{
      const side=i%2?1:-1;
      const piece=box(lawn,pick([goldMat,maroon,white,'#de5444']),0,0,0,.074,rnd(.1,.217),.022);
      return {piece,side,x:rnd(.44,4.3)*side,z:rnd(-5.1,-1.46),y:rnd(2.97,9.9),spin:rnd(-6,6)};
    });
  }finally{seed=seedBefore}
  $('activityHUD').classList.add('classPicture');
  $('activityHUD').insertAdjacentHTML('afterbegin','<div id="classFrame" aria-hidden="true"></div>');
  document.querySelector('.classPicture .eventTitle strong').textContent='Class of '+a.year;
  say('score','First Baptist Meeting House');
  $('mechanic').innerHTML='<div class="panel classTools"><button id="tossCaps" class="sub"></button><button id="saveClassPhoto" class="primary"></button></div>';
  const pose=$('tossCaps');
  pose.onclick=()=>{
    a.tossed=!a.tossed;a.startToss=a.t;
    classButtons(a);
    if(a.tossed){note(523,.56);note(659,.58,.09);note(784,.75,.19);note(1046,.82,.32)}
  };
  $('saveClassPhoto').onclick=()=>saveClassPhoto(a);
  classButtons(a);
  visibilityCache.x=Infinity;
}
function classButtons(a){
  $('tossCaps').innerHTML=icon(a.tossed?'retry':'jump',17)+(a.tossed?'Caps on':'Toss caps')+keyChip('Space','A');
  $('saveClassPhoto').innerHTML=icon('download',17)+' Save photo'+keyChip('P','X');
}
function classPose(a,forPrint=false){
  // A short wind-up, a ballistic arc and a hold at the top. Nobody has
  // to time a shutter press. Reduced motion jumps to the final pose.
  const elapsed=!a.tossed?0:forPrint||!prefs.motion?2:max(0,a.t-a.startToss);
  graduationCap.visible=false;
  avatar.visible=true;avatar.rotation.set(0,classSpot.yaw+PI,0);
  avatar.position.copy(a.lawn.position);
  blob.visible=true;dust.visible=false;
  bruno.body.position.y=0;
  bruno.head.rotation.set(-.024,0,0);bruno.body.rotation.set(0,0,0);straighten(bruno);
  for(const {i,x,z,top,cap,person} of a.graduates){
    const u=max(0,elapsed-(i+2)*.027),up=min(1,u/.23);
    const h=[2.92,4.15,4.55,2.53,3.9][i+2],speed=sqrt(2*9.81*h);
    const t=clamp(u-.16,0,speed/9.81);
    const q=t*9.81/speed,side=i<0?-1:1;
    const dy=.11*up+speed*t-4.905*t*t;
    cap.position.set(x+(i?.37*side+.11*i:1.68)*q,top+dy,z-.26*q);
    cap.rotation.set((i%2?.56:-.41)*q,.16+q*(i*.73+.52),side*(.084+q*(abs(i)===2?.94:.64)));
    const arms=person?person.hands:bruno.arms;
    for(let k=0;k<2;k++){
      const s=k===0?-1:1;
      const active=person?s===side:s===-1;
      arms[k].rotation.set(active?.12+.46*up:-.12,0,s*(active?.22+2.11*up:.21+.63*up));
      if(person)arms[k].userData.bend=active?.1:.25;
    }
  }
  for(const {piece,x,y,z,spin,side} of a.streamers){
    const u=clamp((elapsed-.23)/.82,0,1);
    piece.visible=u>0;
    piece.position.set(lerp(4.53*side,x,u),1.12+u*(y-1.12)+2.75*u*(1-u),z);
    piece.rotation.set(spin*u,.32,spin*u*1.55);
  }
}
const portraitFov=76;
function classCamera(a){
  classPose(a);
  const w=innerWidth,h=innerHeight;
  if(w!==a.w||h!==a.h){
    a.w=w;a.h=h;
    // Leave room for the top controls on narrow phones, and let the
    // portrait extend up between them where they fit beside it.
    const bottom=h<520?67:98,title=document.querySelector('.classPicture .eventTitle').getBoundingClientRect().right;
    const margin=w/2-(h-7-bottom)*.4>title?7:h<580?61:87;
    const height=min(h-margin-bottom,w*1.17);
    const top=margin+(h-margin-bottom-height)/2;
    const frame=$('classFrame');
    frame.style.width=(height*.8)+'px';frame.style.height=height+'px';frame.style.top=top+'px';
    a.printHeight=height;a.center=top+height/2;
    visibilityCache.x=Infinity;
  }
  // Low on the slope and tilted up, to fit both the shoes and the tip of the steeple.
  const x=classSpot.x+6.04*sin(classSpot.yaw),z=classSpot.z+6.04*cos(classSpot.yaw);
  camera.position.set(x,elevation(x,z)+1.41,z);
  camera.rotation.order='YXZ';camera.rotation.set(.49,classSpot.yaw,0);
  // The frame is a true 4:5 crop with the same vertical rays on any
  // screen. A shifted frustum lets the controls use the space below it.
  const fov=2*Math.atan(Math.tan(portraitFov*PI/360)*h/a.printHeight)*180/PI;
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  camera.projectionMatrix.elements[9]=2*a.center/h-1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  sky.position.copy(camera.position);clouds.position.copy(camera.position);
}
function saveClassPhoto(a){
  if(a!==state.activity)return;
  animatePlayer();pose();classCamera(a);updateDetail();
  const lens=camera.clone();lens.aspect=.8;lens.fov=portraitFov;lens.updateProjectionMatrix();
  try{
    classPose(a,true);
    const card=makePostcard(scene,lens,1440,1800,'Class of '+a.year,'First Baptist Meeting House',
      'Brown University   ·   Commencement','Providence, Rhode Island');
    downloadCanvas(card,'Brown-Class-of-'+a.year);fx('stamp');toast('Class photo captured','camera');
  }finally{classPose(a);drawScene(scene,camera)}
}
