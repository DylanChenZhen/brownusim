// Take a still at print resolution. Keep the scene's proportions, even
// when Auto has lowered the pixel ratio for smooth movement on a phone.
function makePostcard(world,lens,w,h,title,place,line,caption){
  const card=document.createElement('canvas'),c=card.getContext('2d');
  const pad=round(w/46),bar=round(w*27/230),W=w+2*pad,H=h+pad+bar;
  card.width=W;card.height=H;
  c.fillStyle=paperColor;c.fillRect(0,0,W,H);
  drawCamera(c,world,lens,w,h,pad);
  // Set the type and the little letter seal in the same coordinate system
  // for river, stadium and campus cards.
  inkFrame(c,pad,pad,w,h,'#2a1a14',max(3,w/420),7);
  c.translate(pad,pad+h);c.scale(w/1380,bar/162);
  const ink='#2a1a14',red='#c00404',gold='#ffc72c',paper=paperColor;
  const text=(s,x,y,font,color,align,limit)=>{
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=font;
    c.fillText(s,x,y,limit);
  };
  c.fillStyle=red;c.beginPath();c.arc(54,81,51,0,TAU);c.fill();
  c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.arc(54,81,43,0,TAU);c.stroke();
  text('B',53,85,'bold 61px Georgia,serif',paper,'center',74);
  text(title,132,65,'850 61px '+lettering,ink,'left',560);
  text(line,135,116,'600 27px '+lettering,red,'left',555);
  text(place,1370,68,'750 48px '+lettering,red,'right',649);
  text(caption,1370,116,'600 27px '+lettering,ink,'right',649);
  return card;
}
function drawCamera(c,world,lens,w,h,pad=0){
  const size=renderer.getSize(new T.Vector2()),pixel=renderer.getPixelRatio();
  try{
    renderer.setSize((w+.01)/pixel,(h+.01)/pixel,false);
    drawScene(world,lens);
    c.drawImage(renderer.domElement,pad,pad,w,h);
  }finally{
    renderer.setSize(size.x,size.y,false);
  }
}
let photoStart;
function photoMode(){
  if(state.panel||state.activity&&state.activity.i!==-1)return;
  focusBefore=document.activeElement;
  const {yaw,pitch,zoom}=state;
  photoStart={yaw,pitch,zoom};
  clearTimeout(toastTimeout);$('notice').classList.remove('show');
  clearInput();state.panel='photo';state.photo=true;state.photoPose=false;trail.visible=false;
  for(const s of students)showGuide(s,false);
  document.body.classList.add('photo');$('overlay').hidden=false;$('overlay').className='photoUI';
  $('overlay').innerHTML=`<div class="viewfinder"></div>
    <div id="photoTip"></div>
    <div class="photoTools panel" role="group" aria-label="Postcard camera">
      ${btn('back','close','Leave photo mode (Esc)','exit')}
      <button id="selfie" aria-pressed="true" title="Show Bruno (B)">${icon('paw',18)} Bruno</button>
      ${state.mode?'':'<button id="photoPose" aria-pressed="false" title="Face the camera and wave (R)">'+icon('wave',19)+' Pose</button>'}
      <button id="capture" class="primary" aria-label="Save postcard">${icon('download',18)} Save<span> postcard</span></button>
    </div>`;
  photoHint();
  $('back').onclick=closePanel;
  $('selfie').onclick=()=>{
    state.hideBear=!state.hideBear;$('selfie').setAttribute('aria-pressed',!state.hideBear);
    if($('photoPose'))$('photoPose').disabled=state.hideBear;
  };
  if($('photoPose'))$('photoPose').onclick=()=>{
    state.photoPose=!state.photoPose;$('photoPose').setAttribute('aria-pressed',state.photoPose);
  };
  $('capture').onclick=savePostcard;
  $('scene').focus({preventScroll:true});
}
function photoHint(){
  if(albumShot){albumHint();return}
  say('photoTip',state.input==='gamepad'?'Right stick to look · LB / RB to zoom · A to save'+(state.mode?'':' · X to pose'):
    state.input==='touch'?'Drag to look · Pinch to zoom':'Drag or use arrows to look · Scroll or ± to zoom');
}
function framePhoto(){
  // The pose is visual only. Keep the player's heading and the other
  // players' view unchanged, including during a café delivery or a jump.
  blob.visible=avatar.visible;
  dust.visible=false;
  if(state.photoPose){
    avatar.rotation.y=state.yaw+PI+.17;
    bruno.head.rotation.y=-.17;
    bruno.arms[0].rotation.set(.18,0,-.32);
    bruno.arms[1].rotation.set(.32,0,2.37);
    bruno.legs[0].rotation.x=.11;bruno.legs[1].rotation.x=-.16;straighten(bruno);bruno.fores[0].rotation.x=.4;bruno.setMood('glad');bruno.face(state.time,true);
  }
}
function leavePhoto(){
  releaseAlbumCamera();
  Object.assign(state,photoStart);photoStart=null;state.photoPose=false;
  blob.visible=true;mapTime=-1;
}
function savePostcard(){
  const spot=state.activity?.room?.name||state.near?.name||state.loc;
  const longest=clamp(max(renderer.domElement.width,renderer.domElement.height),1800,2560);
  const w=round(longest*min(1,camera.aspect)),h=round(longest*min(1,1/camera.aspect));
  animatePlayer();pose();updateCamera();updateOrders();framePhoto();
  if(!state.activity)updateDetail();
  try{
    const card=makePostcard(playScene(),camera,w,h,'Brown University',spot,'Providence, Rhode Island',state.season+'  ·  '+timeText());
    downloadCanvas(card,'Brown-'+spot);fx('stamp');toast('Postcard captured','camera');prefs.stats.cards++;save();
  }finally{
    drawScene(playScene(),camera);
  }
}
function photoKey(e){
  const k=e.code;
  if(k==='KeyC')$('lineUp')?.click();
  if(k==='KeyT')$('sceneLight')?.click();
  if((k==='Enter'||k==='NumpadEnter')&&document.activeElement===$('scene')){
    // Keeping a photo gives focus to Next stop or Make my campus poster.
    // Let the player see the picture before a new press activates that button.
    e.preventDefault();
    $('capture').click();
  }
  if(k==='KeyB')$('selfie').click();
  if(k==='KeyR')$('photoPose')?.click();
}

