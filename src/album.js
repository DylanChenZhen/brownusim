// Six fixed lookout points, with a movable camera at each. The dates
// identify specific moments in the life of each building. `bear` is where
// Bruno stands. Heights are above the ground at each point.
const photoWalk=[
  {id:'university',date:1770,when:'Construction began',detail:'The cupola',
   story:'University Hall was once the whole college. By 1772, all 22 students could eat, sleep, study and attend chapel under this roof.',
   note:'Records name Pero Paget among the enslaved people who helped build the hall. The Slavery Memorial stands across the Quiet Green.',
   bear:[-35.2,-.25,west],eye:[-14.2,3.5,1.45],look:[-46.2,10.8,-.25],subject:[-50.2,22.2,-.25],fov:54,light:0},
  {id:'manning',date:1835,when:'Dedicated',detail:'Four Doric columns',
   story:'Behind this temple front, the ground floor once held Brown’s library. Students climbed upstairs to attend chapel.',
   bear:[-69.6,-36.4,east],eye:[-77.2,2.6,-39.7],look:[-60,6,-35.5],fov:65,light:1},
  {id:'slater',date:1879,when:'Completed',detail:'The arched porches',
   story:'Workers had already dug a cellar on George Street when neighbors objected to losing their view. Brown moved the new dorm here.',
   bear:[-72.4,47.2,east],eye:[-79.5,3.1,56],look:[-63,7.9,41.4],subject:[-65,3.44,41.6],fov:59,light:2},
  {id:'ladd',date:1891,when:'Opened',detail:'The observatory dome',
   story:'Astronomers used star crossings to set their clocks. Beginning in 1893, the observatory sent the time to Providence by telegraph.',
   bear:[471,-1381.4,0],eye:[471,2.85,-1371.95],look:[471,6.71,-1394.5],subject:[471,12.07,-1399.5],fov:55,light:3},
  {id:'gates',date:1901,when:'Dedicated',detail:'The center gates',
   story:'At Convocation, these gates open inward to welcome students. At Commencement they swing outward as graduates head down College Hill.',
   bear:[-109,-3.8,east],eye:[-119.8,2.4,-3.8],look:[-101.9,3.9,-3.8],fov:47,light:4},
  {id:'lindemann',date:2023,when:'Opened',detail:'The silver façade',
   story:'The whole room can change around the performers. The main hall has five layouts, from a 530-seat concert hall to an immersive media cube.',
   bear:[100.6,-191.6,0],eye:[111.5,2.66,-170.5],look:[100.6,9.2,-199.1],subject:[100.6,13,-197.6],fov:64,light:5}
];
const albumLights=[
  ['Fall',14],['Winter',13.4],['Spring',15.3],['Winter',19.6],['Summer',15.2],['Fall',17.45]
];
let albumShot=null,albumIndex=0;
// Only JPEGs taken inside the game go into the album. Store them apart
// from the small progress record so a movement save never copies images.
const albumKey=stop=>'brunos-brown-photo-v1-'+stop.id;
const albumMemory=new Map();
function readPrint(stop){
  const key=albumKey(stop);
  if(albumMemory.has(key))return albumMemory.get(key);
  let url;
  try{url=localStorage.getItem(key)}catch{}
  if(!url||url.length>350000||!url.startsWith('data:image/jpeg;base64,/9j/'))return '';
  return url;
}
function storePrint(stop,canvas){
  let url;
  for(const quality of [.89,.78,.64,.5]){
    url=canvas.toDataURL('image/jpeg',quality);
    if(url.length<=350000)break;
  }
  const key=albumKey(stop);
  try{
    if(!url.startsWith('data:image/jpeg;base64,/9j/')||url.length>350000)throw Error('Picture too large');
    localStorage.setItem(key,url);albumMemory.delete(key);
  }catch{albumMemory.set(key,url)}
}
function resetAlbum(){
  albumMemory.clear();
  for(const stop of photoWalk)try{localStorage.removeItem(albumKey(stop))}catch{}
}
function albumCount(){
  return photoWalk.filter(readPrint).length;
}
function albumPanel(index=photoWalk.findIndex(stop=>!readPrint(stop)),taken=false){
  if(index<0)index=0;
  albumIndex=index;
  const current=photoWalk[index],site=placeById(current.id),photos=photoWalk.map(readPrint);
  const count=photos.filter(Boolean).length,complete=count===photos.length;
  const next=photos.findIndex(p=>!p);
  const retake=`<button class="${photos[index]?'sub':'primary'}" id="framePlate">${icon('camera',17)} ${photos[index]?'Retake':'Take photo'}</button>`;
  panel('album','A walk through time','Photo album · '+count+' of '+photos.length,`
    <div class="albumStrip" role="group" aria-label="Six moments at Brown">
      ${photoWalk.map((stop,i)=>`<button data-plate="${i}" aria-pressed="${index===i}"
        aria-label="${stop.date} · ${placeById(stop.id).name}${photos[i]?', photographed':''}">
        <span>${photos[i]?'<img alt="">':icon('camera',20)}</span><b>${stop.date}</b>
      </button>`).join('')}
    </div>
    <section aria-live="polite" class="albumStory">
      <div class="albumYear">${current.when} · ${current.date}</div>
      <h2>${site.name}</h2>
      ${photos[index]?'<img id="albumPrint" alt="">':''}
      <p>${current.story}</p>
      ${current.note?'<p class="small">'+current.note+'</p>':''}
    </section>
    <p class="small albumNote">${albumMemory.size?'Some photos are only available until you close this page. Save your poster before leaving.':'Keep one photo at each stop to make a poster. The pictures stay in this browser.'}</p>
    <div class="albumActions">
      <button class="sub" id="albumBack">${icon('book',16)} My journal</button>
      <button class="sub" id="walkToPlate">${icon('flag',16)} Walk there</button>
      ${photos[index]?retake:''}
    </div>
    <div class="albumActions">
      ${complete?'<button class="primary" id="albumPoster">'+icon('star',18)+' Make my campus poster</button>':
        photos[index]?'<button class="primary" id="nextPlate">Next stop · '+placeById(photoWalk[next].id).name+' '+icon('right',17)+'</button>':retake}
    </div>`,'albumPanel');
  for(const b of $('overlay').querySelectorAll('[data-plate]')){
    const i=+b.dataset.plate;
    if(photos[i])b.querySelector('img').src=photos[i];
    b.onclick=()=>{albumPanel(i);$('overlay').querySelector('[data-plate="'+i+'"]').focus({preventScroll:true})};
  }
  if($('albumPrint')){
    const img=$('albumPrint');img.alt=site.name+' · Your photograph';
    img.onerror=()=>{img.hidden=true;say('framePlate','Retake photo')};
    img.src=photos[index];
  }
  $('walkToPlate').onclick=()=>{
    closePanel();state.target=site;state.first=false;updateLocation();
    if(state.near===site)toast('Open '+site.name+' for the photo walk','camera');
  };
  $('framePlate').onclick=()=>startAlbumCamera(index);
  $('albumBack').onclick=journalPanel;
  if($('nextPlate'))$('nextPlate').onclick=()=>albumPanel(next);
  if($('albumPoster'))$('albumPoster').onclick=posterPanel;
  if(taken)($('albumPoster')||$('nextPlate')).focus({preventScroll:true});
}

function startAlbumCamera(index){
  const stop=photoWalk[index],p=placeById(stop.id),onGround=([x,y,z])=>V(x,y+elevation(x,z),z);
  travel(p);teleport(...stop.bear);
  const {season,hour}=state;
  photoMode();
  albumShot={index,stop,season,hour,light:stop.light,eye:onGround(stop.eye),look:onGround(stop.look),target:onGround(stop.subject||stop.look),projected:V(),aimed:false};
  $('overlay').classList.add('walkCamera');
  $('photoTip').hidden=true;
  $('overlay').insertAdjacentHTML('beforeend',`
    <div id="viewHeader">
      <div><small>${stop.date} · Photo walk</small><h2>${p.name}</h2></div>
      <button id="sceneLight" title="Change light (T)"></button>
    </div>
    <button id="lineUp" title="Center the camera (C)"></button>
    <div id="walkHint"></div>
  `);
  $('capture').innerHTML=icon('camera',18)+' Keep';
  $('capture').setAttribute('aria-label','Keep this photo in the album');
  $('capture').onclick=keepAlbumPhoto;
  $('back').setAttribute('aria-label','Back to the album');
  $('back').title='Back to the album';
  $('back').onclick=()=>{closePanel();albumPanel(index)};
  $('lineUp').onclick=centerAlbumCamera;
  $('sceneLight').onclick=()=>{
    albumShot.light=(albumShot.light+1)%(albumLights.length+1);
    setAlbumLight();
  };
  albumHint();centerAlbumCamera();
  $('photoPose').click();
  setAlbumLight();
}
function albumHint(){
  say('walkHint',state.input==='gamepad'?'D-pad ↑ to center · → to change light · A to keep':
    state.input==='touch'?'Drag to look · Pinch to zoom · Tap label to center':
      'Drag to frame · C to center · T for light · Enter to keep');
}
function setAlbumLight(){
  const a=albumShot;
  [state.season,state.hour]=albumLights[a.light]||[a.season,a.hour];
  const label=a.light===albumLights.length?'My time':state.season;
  $('sceneLight').innerHTML=icon(state.hour>=19.25?'moon':state.season,17)+'<span>'+label+'<small>'+timeText()+'</small></span>';
  applyWeather();
}
function centerAlbumCamera(){
  const {eye,look}=albumShot;
  state.yaw=atan2(eye.x-look.x,eye.z-look.z);
  state.pitch=atan2(look.y-eye.y,distance(eye,look));
  state.zoom=1;
}
// Expand the projection around a 4:3 print. The same rays pass through
// its corners on a portrait phone, a desktop and the exported JPEG.
function aimAlbumCamera(){
  const a=albumShot,s=a.stop;
  if(a.w!==innerWidth||a.h!==innerHeight){
    a.w=innerWidth;a.h=innerHeight;
    const height=max(100,a.h-(a.h<480?155:216));
    a.frameH=min(height,a.w*.69);a.frameW=a.frameH*4/3;
    const box=$('overlay').querySelector('.viewfinder');
    box.style.height=a.frameH+'px';box.style.width=a.frameW+'px';
    $('lineUp').style.top=(a.h-a.frameH)/2+'px';
    $('walkHint').style.top=(a.h+a.frameH)/2+5+'px';
    visibilityCache.x=Infinity;
  }
  camera.position.copy(a.eye);
  camera.rotation.order='YXZ';camera.rotation.set(state.pitch,state.yaw,0);
  sky.position.copy(camera.position);clouds.position.copy(camera.position);
  const half=clamp(s.fov*state.zoom/2,11,42)*PI/180;
  const spread=min(3.25,Math.tan(half)*a.h/a.frameH);
  const fov=2*Math.atan(spread)*180/PI;
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld();
  const projected=a.projected.copy(a.target).project(camera);
  const x=projected.x*a.w/a.frameW,y=projected.y*a.h/a.frameH;
  const canSee=projected.z<1&&abs(x)<.84&&abs(y)<.78;
  const cue=canSee?'In frame':projected.z>=1?'Turn around':abs(x)>abs(y)?x>0?'Look right':'Look left':y>0?'Look up':'Look down';
  if(cue!==a.cue){
    a.cue=cue;a.aimed=canSee;
    $('lineUp').classList.toggle('aligned',canSee);
    $('lineUp').innerHTML=icon(canSee?'check':'retry',16)+'<span>'+s.detail+' · '+(canSee?cue:'Center')+'</span>';
    $('lineUp').setAttribute('aria-label',s.detail+'. '+cue+'. Center the camera.');
    $('capture').disabled=!canSee;
  }
  avatar.visible=!state.hideBear;
}
function releaseAlbumCamera(){
  if(!albumShot)return;
  const {season,hour}=albumShot;
  albumShot=null;Object.assign(state,{season,hour});
  applyWeather();
}
function keepAlbumPhoto(){
  if(!albumShot)return;
  const {index,stop}=albumShot;
  animatePlayer();pose();updateCamera();updateDetail();framePhoto();
  if(!albumShot.aimed)return;
  const lens=camera.clone();
  lens.aspect=4/3;
  lens.fov=2*Math.atan(Math.tan(camera.fov*PI/360)*albumShot.frameH/albumShot.h)*180/PI;
  lens.updateProjectionMatrix();
  const frame=document.createElement('canvas');frame.width=1024;frame.height=768;
  try{
    drawCamera(frame.getContext('2d'),scene,lens,1024,768);
    storePrint(stop,frame);
  }finally{renderer.render(scene,camera)}
  closePanel();albumPanel(index,true);fx('stamp');
}

// A print uses the six pictures players kept, in chronological order.
// Decode each picture before drawing anything. Keep external URLs, HTML
// and user-entered text out of the print and the canvas readback.
async function posterPanel(){
  panel('albumPoster','College Hill','Your six photographs',`
    <canvas id="albumCanvas" width="1840" height="2640" aria-label="A poster of six campus photographs in date order" hidden></canvas>
    <p class="small" id="printMessage" role="status">Preparing the pictures…</p>
    <div class="albumActions"><button id="posterBack" class="sub">${icon('left',17)} Album</button>
      <button id="savePoster" class="primary" disabled>${icon('download',17)} Save poster</button></div>`,'albumPoster');
  const canvas=$('albumCanvas');
  $('posterBack').onclick=()=>albumPanel(albumIndex);
  const photos=photoWalk.map(stop=>{
    const img=new Image();img.src=readPrint(stop);
    return img;
  });
  const result=await Promise.allSettled(photos.map(img=>img.decode()));
  if(!canvas.isConnected)return;
  const bad=result.findIndex((r,i)=>r.status!=='fulfilled'||photos[i].naturalWidth!==1024||photos[i].naturalHeight!==768);
  if(bad>=0){
    say('printMessage','Please retake the photo of '+placeById(photoWalk[bad].id).name+' to finish this poster.');
    $('posterBack').onclick=()=>albumPanel(bad);
    return;
  }
  composePoster(canvas,photos);
  canvas.hidden=false;$('printMessage').hidden=true;$('savePoster').disabled=false;
  $('savePoster').onclick=()=>{downloadCanvas(canvas,'Brown-College-Hill-Photo-Walk');fx('stamp')};
}
function composePoster(canvas,photos){
  const c=canvas.getContext('2d'),ink='#3b231d',wine='#961f28',sand='#dfbc73',paper='#fffaea';
  const serif='Georgia,serif',sans='Arial,sans-serif';
  const bar=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const text=(s,x,y,size,color=ink,font=serif,align='left',maxWidth=1640,bold=true)=>{
    c.font=(bold?'bold ':'')+size+'px '+font;c.textAlign=align;c.fillStyle=color;
    c.fillText(s,x,y,maxWidth);
  };
  const line=(s,y)=>text(s,920,y,25,wine,sans,'center');
  const width=812,height=609;
  bar(0,0,1840,2640,paper);
  for(const [inset,color,w] of [[27,wine,3],[36,sand,2]]){
    c.strokeStyle=color;c.lineWidth=w;c.strokeRect(inset,inset,1840-2*inset,2640-2*inset);
  }
  text('B R O W N    U N I V E R S I T Y',84,100,28,wine,sans);
  text('A walk through time',80,204,101,ink);
  text('P R O V I D E N C E,   R I',1530,100,23,wine,sans,'right');
  text('1770 – 2023',1530,193,52,ink,serif,'right');
  for(const [r,fill] of [[83,wine],[73,sand],[70,wine]]){
    c.beginPath();c.arc(1667,145,r,0,TAU);c.fillStyle=fill;c.fill();
  }
  text('B',1667,181,102,paper,serif,'center');
  bar(84,243,1672,4,wine);
  const descriptions=[
    'Construction began on the college’s first building.',
    'A library below and a chapel upstairs.',
    'A new dormitory between the two Greens.',
    'Public observing began on Hope Street.',
    'The gates that welcome and send off each class.',
    'One room for five kinds of performance.'
  ];
  photos.forEach((img,i)=>{
    const x=84+(i%2)*860,y=280+floor(i/2)*743;
    const s=photoWalk[i],name=placeById(s.id).name;
    c.drawImage(img,x,y,width,height);
    bar(x,y+height,width,4,wine);
    bar(x,y+637,125,52,wine);
    text(String(s.date),x+62.5,y+675,36,paper,serif,'center');
    text(name,x+149,y+678,43,ink,serif,'left',width-152);
    text(descriptions[i],x+1,y+722,28,ink,sans,'left',width-4,false);
  });
  bar(84,2530,1672,3,sand);
  line('B R U N O ’ S   B R O W N      •      C O L L E G E   H I L L',2588);
}
