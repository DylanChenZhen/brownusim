const sun=new T.DirectionalLight('#ffe2bb',2.14);
const skyLight=new T.HemisphereLight('#fff6f5','#dbb5ad',1.83);
scene.add(sun,sun.target,skyLight);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-46,right:46,bottom:-46,top:46,near:.5,far:235});
sun.shadow.bias=-.00022;sun.shadow.normalBias=.046;
const sky=new T.Mesh(new T.SphereGeometry(405,40,20),new T.ShaderMaterial({
  depthWrite:false,depthTest:false,side:T.BackSide,
  uniforms:{top:{value:new T.Color('#439fdd')},horizon:{value:new T.Color('#f9f4dc')}},
  vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform vec3 top,horizon; varying vec3 direction;
    void main(){float h=normalize(direction).y;gl_FragColor=vec4(mix(horizon,top,smoothstep(-.1,.7,pow(max(h,0.),.63))),1.);
    #include <colorspace_fragment>
    }`
}));
scene.add(sky);
const clouds=group(scene);
const cloudMat=new T.MeshBasicMaterial({color:'#fffcf4',depthWrite:false,depthTest:false});
function makeClouds(){
  for(let i=0;i<28;i++){
    let a=.27+i*TAU/28, h=rnd(27,81);
    for(let j=0;j<9;j++){
      let v=rnd(-31,31),s=rnd(5.5,14);
      let p=ball(clouds,cloudMat,cos(a)*215-sin(a)*v,h+rnd(-2,2)+s*.27,sin(a)*215+cos(a)*v,1.42*s,s*.59,s*1.44,1);
      p.castShadow=p.receiveShadow=false;
    }
  }
  // In regions of the sky, so only the clouds in view are drawn.
  batch(clouds,180);clouds.children.forEach(o=>{o.renderOrder=-2});
}
// The sky draws first and everything else over it, however far away.
sky.renderOrder=-3;
scene.fog=new T.FogExp2('#ffe4c5',.004);
// Fast devices see as far as downtown; from high up the air is clearer still.
let haze=.0039;
const clearAir=()=>{scene.fog.density=haze*(detailLevel()==='Low'?.8:lerp(.4,.3,clamp(player.y/70,0,1)))};
// Sun offsets through the day: the three art-directed morning, midday and evening
// angles, low light at dawn and dusk, and a dim moon from the other side at night.
const moon=[-52,64,-38],sunPath=[[0,moon],[2.5,moon],[6,[60,18,-50]],[8,[68,42,-43]],[10.5,[68,42,-43]],[12,[75,72,31]],[16,[75,72,31]],[17.75,[83,34,13]],[19.5,[84,17,17]],[22.5,moon],[24,moon]];
let sunHour=-1;
// Centre the shadow box a little ahead of the camera, where shadows are seen.
const sunCenter=()=>({x:player.x-6-sin(state.yaw)*15,z:player.z-cos(state.yaw)*15});
function refreshSun(){
  const c=sunCenter();
  const h=state.hour,i=sunPath.findIndex(p=>p[0]>h),[ha,a]=sunPath[i-1],[hb,b]=sunPath[i];
  const t=(h-ha)/(hb-ha),k=t*t*(3-2*t),offset=V(...a.map((v,j)=>lerp(v,b[j],k)));
  // Snap the box centre to whole shadow texels across the light's view, so shadow edges hold still when it re-centres.
  const level=elevation(c.x,c.z);
  const texel=(sun.shadow.camera.right-sun.shadow.camera.left)/sun.shadow.mapSize.x,p=V(c.x,level,c.z);
  const side=V(0,1,0).cross(offset).normalize(),up=offset.clone().normalize().cross(side);
  for(const axis of [side,up]){const d=p.dot(axis);p.addScaledVector(axis,round(d/texel)*texel-d)}
  p.addScaledVector(offset,(level-p.y)/offset.y);
  sun.target.position.copy(p);sun.position.copy(p).add(offset);
  renderer.shadowMap.needsUpdate=true;sunHour=h;
}
// Auto quality follows the device. Over each two seconds of play, an average frame over 24 ms lowers the
// resolution by 15%, to a pixel ratio of .6 at least, with two seconds between changes. Frames still over 30 ms at
// the lowest resolution turn shadows off for the session. A device that crawls, with nearly every frame over 40 ms,
// takes these steps after .8 s each, straight to the resolution its frames ask for, and then loses distant detail
// too, like Low. Four seconds under 14 ms raise the resolution again. So do eight at the display's full rate, which
// may be no faster than that; if the frames then slow down, the next try waits twice as long.
const adaptive={scale:1,floor:.6,time:0,span:0,frames:0,slow:0,fast:0,wait:8,last:-9,raised:-9,noShadows:false,lean:false,off:false,skip:true};
function adaptQuality(dt){
  const a=adaptive;
  if(a.off||prefs.quality!=='Auto')return;
  // A pause (a panel, a hidden tab, a reset frame clock) restarts the sample, and the frame after it spans the pause.
  // So does an idle view, which draws only about 30 frames a second by choice (see paced).
  if(state.panel||document.hidden||!dt||pacing.idle){a.span=a.frames=a.slow=0;a.skip=true;return}
  if(a.skip){a.skip=false;return}
  a.time+=dt;a.span+=dt;a.frames++;if(dt>.04)a.slow++;
  // One long hitch isn't a crawl: it takes six slow frames and hardly a quick one between them.
  const crawl=a.span>=.8&&a.slow>5&&a.slow>a.frames*.8;
  if(a.span<2&&!crawl)return;
  const ms=a.span/a.frames*1000,span=a.span,base=baseRatio(),ratio=base*a.scale;
  a.span=a.frames=a.slow=0;
  a.fast=ms<max(14,pacing.refresh*1.1)?a.fast+span:0;
  if(a.time-a.last<2&&!crawl)return;
  if(ms>24&&ratio>a.floor+.001){
    a.scale=max(a.floor/base,a.scale*(crawl?clamp(sqrt(20/ms),.4,.85):.85));
    if(a.time-a.raised<6)a.wait*=2;
  }else if(ms>30&&!a.noShadows)a.noShadows=true;
  else if(crawl&&!a.lean)a.lean=true;
  else if(a.fast>=(ms<14?4:a.wait)&&a.scale<1){a.scale=min(1,a.scale/.85);a.fast=0;a.raised=a.time}
  else return;
  a.last=a.time;a.skip=true;resize();
}
// A new quality choice starts Auto again from full resolution; shadows turned off by it stay off.
function qualityChanged(){Object.assign(adaptive,{scale:1,span:0,frames:0,slow:0,fast:0,wait:8,skip:true});resize()}
const baseRatio=(w=innerWidth)=>prefs.quality==='High'?min(devicePixelRatio,2):prefs.quality==='Low'?min(.86,900/w):min(devicePixelRatio,1.55,2000/w);
function resize(){
  $('plan')?.redraw?.();
  const w=innerWidth,h=innerHeight,base=baseRatio(w),auto=prefs.quality==='Auto';
  renderer.setPixelRatio(auto?max(min(base,adaptive.floor),base*adaptive.scale):base);
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  state.baseFov=clamp(55/max(.79,min(1,w/h)),55,76);
  camera.fov=state.baseFov;
  camera.updateProjectionMatrix();
  if(mobileFlags)mobileFlags.visible=w/h<.83;
  // The shadow map depends on neither the resolution nor the window's shape: redraw it only when shadows are
  // switched or resized. three.js doesn't notice a switch by itself, so materials pick their shader again.
  const shadows=prefs.quality==='High'||auto&&!adaptive.noShadows,size=prefs.quality==='Auto'&&touch?1024:2048;
  if(renderer.shadowMap.enabled!==shadows){
    renderer.shadowMap.enabled=shadows;renderer.shadowMap.needsUpdate=true;
    for(const s of new Set([scene,playScene()]))s.traverse(o=>{if(o.material)o.material.needsUpdate=true});
  }
  if(sun.shadow.mapSize.x!==size){sun.shadow.mapSize.set(size,size);sun.shadow.map?.dispose();sun.shadow.map=null;renderer.shadowMap.needsUpdate=true}
}
// Widen the view a little at boost, sprint and fast-glide speeds.
function speedKick(dt){
  state.shake=state.shake>.004&&prefs.motion?state.shake*Math.exp(-dt*6):0;
  const m=state.mode,cruise=[5.9,12,17,22,14][m],fast=[10,22,30,39,33][m];
  const goal=prefs.motion&&!state.panel&&!state.activity?clamp((player.speed-cruise*1.05)/(fast-cruise*1.05),0,1)*8:0;
  state.kick=lerp(state.kick,goal,1-Math.exp(-dt*(goal>state.kick?2.5:4)));
  if(state.kick<.01||!prefs.motion)state.kick=0;
}
function updateCamera(){
  leafGap.value=0;bruno.pivot.visible=true;
  if(albumShot){aimAlbumCamera();return}
  if(state.activity?.i===CLASS_PHOTO){classCamera(state.activity);return}
  if(state.activity?.water){boatCamera(state.activity);return}
  if(state.activity?.i===TOUR){tourCamera(state.activity);return}
  if(state.activity?.room){roomCamera(state.activity.room);return}
  let {yaw:a,pitch:b,zoom}=state;
  const fov=clamp(state.baseFov+(zoom-1)*23,47,85)+state.kick;
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  let dist=[9.72,10.39,11.8,14.1,10.6][state.mode]*zoom;
  if(innerHeight<750)dist*=1.08;
  // Fall back a little at speed.
  dist*=1+state.kick*.026;
  let dy=state.mode===3?2.4:state.mode===2?1.36:state.mode===1?1.48:1.22;
  let lift=innerWidth<600?1.81:innerHeight<790?1.35:1.62;
  if(state.mode===3)lift=.73;
  if(state.mode===SWING&&!state.photo){
    lift=1.14;
    b+=web.look-clamp(player.y/16,0,1)*.175;
  }
  if(throughEyes()){eyesCamera(a,b);return}
  const level=elevation(player.x,player.z);
  const anchor=V(player.x,level+player.y+player.lift+dy,player.z);
  // Average the grade over the viewing distance to ease the camera over
  // both breaks of slope. A glider looks along its flight path.
  if(state.mode<3){
    const dx=sin(a)*dist,dz=cos(a)*dist;
    b+=atan2(elevation(player.x-dx,player.z-dz)-elevation(player.x+dx,player.z+dz),2*dist);
  }
  let reach=dist*cos(b)+lift*sin(b), height=lift*cos(b)-dist*sin(b);
  const arm=V(sin(a)*reach,height,cos(a)*reach);
  clearStreet(anchor,arm);
  let limit=1;
  const end=[anchor.x+arm.x,anchor.z+arm.z];
  for(const wall of wallsIn(min(anchor.x,end[0])-1,max(anchor.x,end[0])+1,min(anchor.z,end[1])-1,max(anchor.z,end[1])+1)){
    // Even when Bruno can jump over a low wall, a trailing camera should
    // stay on his side of the iron railing above it.
    const top=wall.cameraTop??wall.h;
    if(top<3||wall.trunk||!wall.poly&&(wall.w<1||wall.d<1))continue;
    const start=entersWall(wall,anchor.x,anchor.z,arm.x,arm.z,.24);
    if(start>=1)continue;
    const atY=anchor.y+arm.y*start;
    if(wall.underside&&max(anchor.y+arm.y,atY)<wall.base+wall.underside-.26)continue;
    if(state.mode===SWING&&wall.roof){
      for(let u=start;u<=1;u+=.04){
        const x=anchor.x+arm.x*u,z=anchor.z+arm.z*u;
        if(!touching(wall,x,z,.24))break;
        if(anchor.y+arm.y*u<webTop(wall,x,z)+.28){limit=min(limit,max(.025,u-.035));break}
      }
    }else if(atY<top+(wall.base??0)+.48)limit=min(limit,max(.025,start-.025));
  }
  avatar.visible=limit*dist>2.18&&!state.hideBear;
  leafGap.value=max(0,limit*dist+(state.mode>=3?2:-1.2)); // He flies through crowns, and walks up to trunks.
  camera.position.copy(anchor).addScaledVector(arm,limit);
  if(limit<1){b=atan2(dy-(camera.position.y-player.y-level)-dy*.28,max(.07,reach*limit))}
  camera.rotation.order='YXZ';camera.rotation.set(b,a,0);
  if(state.shake){const k=state.shake,t=state.time;camera.position.x+=sin(t*71)*k*.5;camera.position.y+=sin(t*83+1)*k*.4;camera.rotation.z=sin(t*59)*k*.07}
  sky.position.copy(camera.position);clouds.position.copy(camera.position);
}
// ---------- Through Bruno's eyes
// The same look controls, seen from between his ears. Postcards, falls, events and rooms keep their own cameras.
const throughEyes=()=>prefs.eyes&&!state.activity&&!state.photo&&!player.fall&&!web.wall;
function eyesCamera(a,b){
  const m=state.mode,x=player.x,z=player.z,ground=elevation(x,z),look=m===SWING?state.pitch+.1:b;
  // Look along the hill, as far as his feet are on it.
  const slope=m<3&&!state.bus?atan2(elevation(x-sin(a)*3,z-cos(a)*3)-elevation(x+sin(a)*3,z+cos(a)*3),6):0;
  const bob=prefs.motion&&!m&&player.ground&&!state.bus?.035*abs(sin(player.phase))*min(1,player.speed*.3):0;
  camera.position.set(x,ground+player.y+player.lift+[1.72,2.12,2.02,1.45,1.6][m]+bob,z);
  camera.rotation.order='YXZ';camera.rotation.set(clamp(look+slope,-1.3,1.3),a,prefs.motion?(m===1||m===3?state.bank*.35:0):0);
  bruno.pivot.visible=false;avatar.visible=!state.hideBear;
  if(state.shake){const k=state.shake,t=state.time;camera.position.y+=sin(t*83+1)*k*.25;camera.rotation.z+=sin(t*59)*k*.05}
  sky.position.copy(camera.position);clouds.position.copy(camera.position);
}
function toggleEyes(on=!prefs.eyes){
  if(state.activity||state.photo||prefs.eyes===on)return;
  prefs.eyes=on;save();visibilityCache.x=Infinity;pinchPast=0;
  if(on)state.zoom=1;
  const back={keyboard:' · X to switch back',gamepad:' · LB to switch back',touch:' · Zoom out to switch back'}[state.input];
  toast(on?'Through Bruno’s eyes'+back:'Behind Bruno','camera',2300);
}
// At the closest view, zooming in once more goes on into his eyes. Zooming out leaves them. It takes a second gesture,
// so that one long pinch or turn of the wheel stops at the closest view.
let pinchPast=0,zoomedAt=0,zoomNear=false;
function zoomEyes(z,from){
  const now=performance.now();if(now-zoomedAt>250)zoomNear=from<.541;
  zoomedAt=now;
  if(state.photo||state.activity||state.panel){pinchPast=0;return}
  if(prefs.eyes){pinchPast=max(0,pinchPast+z-1);state.zoom=1;if(pinchPast>.22)toggleEyes(false)}
  else{pinchPast=z<.54&&zoomNear?pinchPast+.54-z:0;if(pinchPast>.4)toggleEyes(true)}
}
const daycycle=[
  [0,'#10204a','#413b66','#bea5ed','#495489','#674c68',.43,.94],
  [5,'#273562','#fda077','#e0977a','#aa86ac','#71434d',.71,1.29],
  [7,'#69b7e8','#ffe2af','#fff4db','#ffdfcf','#efa784',1.76,1.89],
  [11,'#439fdd','#f9f4dc','#fffcf4','#fff6f5','#dbb5ad',2.14,1.83],
  [16,'#439fdd','#f9f4dc','#fffcf4','#fff6f5','#dbb5ad',2.14,1.83],
  [18,'#7078c8','#ff9e59','#ffd1b2','#ffd5c4','#c89186',2.19,1.38],
  [19.5,'#353572','#e77e81','#c68495','#aa86b8','#ae6560',1.16,1.06],
  [21,'#131d45','#503c68','#8786b2','#6277ad','#6e4f69',.45,1.08],
  [24,'#10204a','#413b66','#bea5ed','#495489','#674c68',.43,.94]
];
const starField=group(scene), air=group(scene), flakes=[], fallers=[], flakeSpot=new T.Object3D();
let flakeScale=1,halos;
// Soft lights that always face the camera, as sprites would, but in one draw call. Each spot is {x,y,z,size}.
const glowTurn=new T.Quaternion();
function glowSet(parent,spots,look){
  const m=new T.InstancedMesh(planeGeo,new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,...look}),spots.length);
  // They add light to the banners and signs behind them, so they draw after those.
  m.frustumCulled=false;m.renderOrder=1;parent.add(m);
  m.userData.face=()=>{
    flakeSpot.quaternion.copy(camera.quaternion);
    spots.forEach(({x,y,z,size},i)=>{flakeSpot.position.set(x,y,z);flakeSpot.scale.setScalar(size);flakeSpot.updateMatrix();m.setMatrixAt(i,flakeSpot.matrix)});
    m.instanceMatrix.needsUpdate=true;
  };
  return m;
}
function faceHalos(){
  if(!halos.visible||glowTurn.equals(camera.quaternion))return;
  glowTurn.copy(camera.quaternion);halos.userData.face();
}
function atmosphere(){
  const stars=[];
  for(let i=0;i<1150;i++){
    const a=rnd(0,TAU),h=rnd(.02,PI/2);
    stars.push(236*cos(h)*sin(a),236*sin(h),236*cos(a)*cos(h));
  }
  const pointGeo=new T.BufferGeometry();
  pointGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  starField.add(new T.Points(pointGeo,new T.PointsMaterial({size:.61,color:'#ffeecc',fog:false,depthTest:false,depthWrite:false})));
  starField.children[0].renderOrder=-2;
  halos=glowSet(scene,lamps.filter(l=>l.parent!==mobileFlags).map(l=>({x:l.x,y:5.14+elevation(l.x,l.z),z:l.z,size:4})),{map:texture(128,128,(c,w,h)=>{
    const b=c.createRadialGradient(64,64,0,64,64,64);
    b.addColorStop(0,'#ffdb87');b.addColorStop(.19,'#ffc75392');b.addColorStop(1,'#ff993300');c.fillStyle=b;c.fillRect(0,0,w,h);
  })});
  // Falling leaves and snow: one instanced mesh per leaf colour, placed by airMotion(). Each takes the same random
  // draws as a ground leaf (size, colour, turn), so the rest of the layout's random sequence doesn't shift.
  for(let i=0;i<108;i++){
    const size=rnd(.046,.117),mat=pick(litterMats);rnd(0,TAU);
    flakes.push({mat,x:rnd(-18,18),y:rnd(0,12),z:rnd(-21,21),rate:rnd(.56,1.37),size});
  }
  for(const mat of litterMats){
    const list=flakes.filter(f=>f.mat===mat),mesh=new T.InstancedMesh(leafGeo(),mat,list.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.count=0;mesh.visible=false;
    air.add(mesh);fallers.push({mesh,list});
  }
  applyWeather();
}
function applyWeather(lightOnly=false){
  const season=state.season, winter=season==='Winter',hour=state.hour;
  const night=hour<6||hour>=19.25;
  let index=daycycle.findIndex(p=>p[0]>hour);
  const a=daycycle[index-1],b=daycycle[index],t=(hour-a[0])/(b[0]-a[0]);
  const blend=i=>new T.Color(a[i]).lerp(new T.Color(b[i]),t);
  sky.material.uniforms.top.value.copy(blend(1));
  sky.material.uniforms.horizon.value.copy(blend(2));
  skyLight.color.copy(blend(4));skyLight.groundColor.copy(blend(5));
  if(night){skyLight.color.lerp(new T.Color('#e8eaff'),.39);skyLight.groundColor.lerp(new T.Color('#a98075'),.45)}
  skyLight.intensity=lerp(a[7],b[7],t)+(night?.44:0);sun.intensity=lerp(a[6],b[6],t);
  sun.color.set(night?'#b2bfee':hour>16.5?'#ffa358':'#ffe2bb');
  cloudMat.color.copy(blend(3));
  scene.fog.color.copy(blend(2));haze=winter?.006:night?.005:.0039;clearAir();
  starField.visible=night;clouds.visible=!night;halos.visible=night;
  for(const m of wallNight)m.emissiveIntensity=night?.95:0;
  glassMat.emissive.set(night?'#f9a84e':'#0c101a');
  lampGlow.emissiveIntensity=night?1.8:.32;
  if(lightOnly){updateWeather();return}
  tintLand(({Fall:'#9dc15c',Summer:'#83ba52',Spring:'#92c757',Winter:'#f3ffff'})[season]);dressForest();
  hedge.color.set(winter?'#c9dde7':'#558339');sage.color.set(winter?'#fffaff':'#87a83a');
  treeMats.forEach((set,i)=>set.forEach((mat,k)=>mat.color.set(leafColors[season][i]).multiplyScalar([.78,.97,1.12,1.21][k])));
  repaintPalette();
  litterMats.forEach((mat,i)=>{
    mat.visible=season!=='Summer';
    mat.color.set(winter?'#f8ffff':season==='Spring'?(i%2?'#f695af':'#fff6e7'):leafColors[season][i]);
  });
  flakeScale=winter?.58:season==='Spring'?.65:1.16;
  for(const {mesh} of fallers)mesh.geometry=winter?form('snow',()=>new T.CircleGeometry(1,6)):leafGeo();
  air.visible=prefs.motion&&season!=='Summer';
  refreshSun();if($('weather'))updateWeather();
}
function airMotion(){
  riverTick();
  let t=state.time;
  catchGame.tick();
  starField.position.copy(camera.position);
  if(!prefs.motion)return;
  clouds.rotation.y=t*.0024;
  for(const {mesh,list} of fallers){
    let n=0;
    for(const {x,y,z,rate,size} of list){
      const h=((y-t*rate)%12+12)%12;
      const px=(x-player.x+3600+t*.42)%36-18;
      const pz=(z-player.z+4200)%42-21;
      if(!(h>.09&&abs(px)+abs(pz)>4))continue;
      const fx=player.x+px+.68*sin(t*rate+x);
      const fz=player.z+pz+.58*cos(t+z);
      flakeSpot.position.set(fx,elevation(fx,fz)+h+player.y*.79,fz);
      flakeSpot.rotation.set(t*.82+x,h*.65,z+t*.74*rate);
      flakeSpot.scale.setScalar(size*flakeScale);flakeSpot.updateMatrix();
      mesh.setMatrixAt(n++,flakeSpot.matrix);
    }
    mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=true;
  }
}
let lastClockMinute=-1,stepTimer=0,chirpTimer=3;
function tickClock(dt){
  if(!state.clock||state.activity)return;
  const prev=floor(state.hour);
  state.hour=(state.hour+dt*.1)%24;
  const minute=floor(state.hour*60);
  if(minute!==lastClockMinute){
    if(minute%3===0)applyWeather(true);else updateWeather();
    lastClockMinute=minute;
  }
  if(floor(state.hour)!==prev&&state.hour>=8&&state.hour<21){
    note(329.63,1.54,0,'sine',.056);
    note(659.26,1.17,.07,'sine',.02);
  }
}
function freeSounds(dt){
  if(!prefs.sound)return;
  stepTimer-=dt;chirpTimer-=dt;
  if(player.speed>.6&&player.ground&&!state.mode&&stepTimer<0){
    note(104+rnd(-9,12),.086,0,'triangle',.021);stepTimer=1.65/player.speed;
  }
  if(chirpTimer<=0&&state.hour>5.5&&state.hour<18.8){
    const pitch=rnd(1660,2280);
    for(let i=0;i<3;i++)note(pitch*(i===1?1.24:1),.142,i*.126,'sine',.008);
    chirpTimer=rnd(7,17);
  }
}
