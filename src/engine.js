const T = THREE, $ = id => document.getElementById(id);
const PI = Math.PI, TAU = PI*2, {sin, cos, min, max, abs, hypot, floor, round, sqrt, atan2} = Math;
const clamp = (x,l,h) => max(l,min(h,x)), lerp = (a,b,t) => a+(b-a)*t;
const turn = (a,b,t) => a+atan2(sin(b-a),cos(b-a))*t;
const distance = (a,b) => hypot(a.x-b.x,a.z-b.z);
let seed = 1764;
function rnd(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*(seed/4294967296)}
const pick = a=>a[floor(rnd(0,a.length))];
// Write text only when it changes, so live regions announce real updates.
const say = (id,text)=>{const e=$(id);if(e&&e.textContent!==text)e.textContent=text};
// Canvas roundRect with an arcTo fallback for older browsers.
function roundRect(c,x,y,w,h,r){
  if(c.roundRect){c.roundRect(x,y,w,h,r);return}
  r=min(r,w/2,h/2);c.moveTo(x+r,y);
  c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
}
const V = (x,y,z)=>new T.Vector3(x,y,z);
// Everything is lit like a drawing: a side in the light, a turned side and a dark side, each one flat tone. Changing
// three.js's shader chunks here, before the first material, gives every material the same light, on Low too.
{
  const C=T.ShaderChunk,swap=(name,from,to)=>{if(!C[name].includes(from))throw Error('Shader chunk '+name);C[name]=C[name].replace(from,to)};
  swap('lights_lambert_pars_fragment','float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
    `float dotNL = dot( geometryNormal, directLight.direction );
	dotNL = .56 * smoothstep( .03, .09, dotNL ) + .3 * smoothstep( .36, .42, dotNL ) + .12 * smoothstep( .74, .8, dotNL );`);
  // The picture's alpha tells inkPass() (ink.js) how much of a surface is in the shade, to be hatched, and which
  // surfaces are loose shapes (leaves), whose facets get no lines, or move, and so carry no print that lies in the world. Portraits, taken flat, keep a real alpha.
  C.lights_fragment_end+=`
#if NUM_DIR_LIGHTS > 0
	inkShade = 1. - saturate( dot( reflectedLight.directDiffuse, vec3( 1. ) ) / max( 1e-4, .6 * dot( BRDF_Lambert( diffuseColor.rgb ) * directionalLights[ 0 ].color, vec3( 1. ) ) ) );
	inkShade *= 1. - smoothstep( .05, .2, max( totalEmissiveRadiance.r, totalEmissiveRadiance.g ) );
#endif`;
  // What faces away from the sun is dark without a look at the shadow map.
  swap('lights_fragment_begin','( directLight.visible && receiveShadow ) ? getShadow( directional','( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > .03 ) ? getShadow( directional');
  // The edge of a shadow is a line, not a blur.
  swap('lights_fragment_begin','? getShadow( directionalShadowMap[ i ]','? smoothstep( .3, .7, getShadow( directionalShadowMap[ i ]');
  swap('lights_fragment_begin','vDirectionalShadowCoord[ i ] ) : 1.0','vDirectionalShadowCoord[ i ] ) ) : 1.0');
  // The haze lies low, so towers and spires stand out of it and show from farther away than the streets do.
  C.fog_vertex=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z * ( 1. - .38 * smoothstep( 14., 70., cameraPosition.y + dot( viewMatrix[ 1 ].xyz, mvPosition.xyz ) ) );
#endif`;
  C.fog_pars_fragment+='\nfloat inkShade = 0.;';
  C.fog_fragment+=`
#ifdef OPAQUE
	#ifdef LOOSE
		if ( ! isOrthographic ) gl_FragColor.a = .4 - .4 * inkShade;
	#elif defined( MOVES )
		if ( ! isOrthographic ) gl_FragColor.a = .56 - .12 * inkShade;
	#else
		if ( ! isOrthographic ) gl_FragColor.a = 1. - .4 * inkShade;
	#endif
#endif`;
}
const scene = new T.Scene(), camera = new T.PerspectiveCamera(54,1,.32,2400);
let renderer;
try {
  renderer = new T.WebGLRenderer({canvas:$('scene'),antialias:true,alpha:false,powerPreference:'high-performance'});
} catch (error) {
  $('loading').innerHTML='<b>WebGL 2 is needed</b><span>Turn on hardware acceleration or try a newer browser, then reload.</span>';
  throw error;
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
const touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints>0;
const defaults = {sound:false, volume:.8, motion:!matchMedia('(prefers-reduced-motion: reduce)').matches, labels:true, goals:true, clock:true, quality:'Auto', style:'Comic', lookSpeed:1, invertY:false, stamps:[], bears:[], visited:[], best:{}, outfit:0, drops:[], order:-1, cap:false, courses:[], courseBadge:false, flight:0, webRun:0, eyes:false, pots:[], honors:[], look:',,,', bear:'', closet:'', posting:'', initials:'', boardKey:'', tops:{}, epoch:0};
const rideModes=[0,1,2,3,4];
const saveKey = 'brunos-brown-v1';
// Rebuild saved progress from known fields only. With ids, also drop unknown places, bears, courses and records.
function sanitize(raw,ids){
  const o=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}, p={...defaults};
  const list=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];
  const real=v=>typeof v==='number'&&Number.isFinite(v);
  for(const k of ['sound','motion','labels','goals','clock','invertY','eyes','courseBadge'])if(typeof o[k]==='boolean')p[k]=o[k];
  if(['Auto','High','Medium','Low'].includes(o.quality))p.quality=o.quality;
  if(['Comic','Inked'].includes(o.style))p.style=o.style;
  if(real(o.lookSpeed))p.lookSpeed=clamp(o.lookSpeed,.4,2.5);
  if(real(o.volume))p.volume=clamp(o.volume,0,1);
  if(real(o.webRun))p.webRun=round(clamp(o.webRun,0,999999));
  if(real(o.flight))p.flight=round(clamp(o.flight,0,999));
  p.stamps=list(o.stamps,x=>Number.isInteger(x)&&x>=0&&x<=5);
  for(const k of ['bears','visited','courses','pots','honors'])p[k]=list(o[k],x=>typeof x==='string'&&(!ids||ids[k].includes(x)));
  p.best=o.best&&typeof o.best==='object'&&!Array.isArray(o.best)?Object.fromEntries(Object.entries(o.best).filter(([k,v])=>real(v)&&v>=0&&(!ids?.best||ids.best.includes(k)))):{};
  p.drops=list(o.drops,i=>Number.isInteger(i)&&i>=0&&i<3);
  p.order=[0,1,2].includes(o.order)?o.order:-1;
  if(Number.isInteger(o.outfit)&&o.outfit>=0&&(o.outfit!==2||p.bears.length===4)&&(o.outfit!==3||p.drops.length===3)&&o.outfit<(ids?.outfits??99))p.outfit=o.outfit;
  p.cap=p.stamps.includes(5)&&o.cap===true;
  if(typeof o.look==='string')p.look=ids?ids.look(o.look,p):o.look;
  // The rest of Bruno's look, and the looks put aside (clothes.js and wardrobe.js).
  for(const k of ['bear','closet'])if(typeof o[k]==='string'&&o[k].length<400)p[k]=ids?ids[k](o[k]):o[k];
  // The leaderboards (boards.js): whether to post, three letters, the secret that owns this player's rows, and the best
  // five results of each game as [result, tie, second it came in].
  if(/^[0-9a-f]{32}$/.test(o.boardKey)&&/^[A-Z]{3}$/.test(o.initials)){p.boardKey=o.boardKey;p.initials=o.initials}
  if(o.posting==='off'||o.posting==='on'&&p.boardKey)p.posting=o.posting;
  const tops=o.tops&&typeof o.tops==='object'?o.tops:{},whole=v=>Number.isSafeInteger(v)&&v>=0;p.tops={};
  for(const [id,g] of Object.entries(boardTable)){
    const key=id+'.'+g.rules,rows=Array.isArray(tops[key])?tops[key].filter(r=>Array.isArray(r)&&r.length===3&&r.every(whole)&&r[0]>=g.low&&r[0]<=g.high&&r[1]<=(g.tie?.[1]??0)&&r[2]<8e9):[];
    if(rows.length)p.tops[key]=rows.slice(0,5);
  }
  // The record book: metres and top speeds (m/s) by travel mode, seconds played and a few counts.
  const s=o.stats&&typeof o.stats==='object'?o.stats:{},count=(v,most)=>real(v)?clamp(v,0,most):0;
  p.stats={m:rideModes.map(i=>count(s.m?.[i],1e9)),top:rideModes.map(i=>count(s.top?.[i],60))};
  for(const k of ['time','falls','dips','buses','cards'])p.stats[k]=count(s[k],1e9);
  // A reset stamps Date.now(). Allow a day of clock skew between tabs, but nothing absurd.
  if(Number.isSafeInteger(o.epoch)&&o.epoch>=0&&o.epoch<=Date.now()+864e5)p.epoch=o.epoch;
  return p;
}
let prefs, known;
try {prefs = sanitize(JSON.parse(localStorage.getItem(saveKey)))} catch {prefs=sanitize()}
// Another tab may have saved since. Progress merges: lists unite, the better record and an earned badge stay.
// Resetting raises the epoch, so older progress is not revived.
function absorb(o){
  if(o.epoch>prefs.epoch){for(const k of ['stamps','bears','visited','courses','drops','order','best','courseBadge','flight','webRun','outfit','cap','pots','honors','look','bear','closet','stats','tops','epoch'])prefs[k]=o[k];return}
  if(o.epoch<prefs.epoch)return;
  for(const k of ['stamps','bears','visited','courses','drops','pots','honors'])prefs[k]=[...new Set([...prefs[k],...o[k]])];
  for(const [k,v] of Object.entries(o.best)){
    const high=(feats[k]||[...records,...oldRecords].find(r=>r[0]===k))?.[1],old=prefs.best[k];
    if(old===undefined||(high?v>old:v<old))prefs.best[k]=v;
  }
  for(const [k,v] of Object.entries(o.tops))prefs.tops[k]=mergeTops(k,prefs.tops[k]||[],v);
  prefs.courseBadge||=o.courseBadge;prefs.flight=max(prefs.flight,o.flight);prefs.webRun=max(prefs.webRun,o.webRun);
  for(const [k,v] of Object.entries(o.stats))prefs.stats[k]=Array.isArray(v)?v.map((n,i)=>max(n,prefs.stats[k][i])):max(v,prefs.stats[k]);
}
function stored(){try{const raw=localStorage.getItem(saveKey);return raw?sanitize(JSON.parse(raw),known):null}catch{return null}}
// Settings and the outfit follow the tab that changed them last. A save writes the ones changed in this tab
// since it last saved or synced (the dirty ones) and keeps the stored values of the rest, which this tab adopts.
const settingKeys=['sound','volume','motion','labels','goals','clock','quality','style','lookSpeed','invertY','eyes','outfit','cap','look','bear','closet','order','posting','initials','boardKey'], synced={};
const settle=()=>settingKeys.forEach(k=>synced[k]=prefs[k]);
const dirty=()=>new Set(settingKeys.filter(k=>prefs[k]!==synced[k]));
settle();
// Merge a stored save into this tab. Returns the settings that changed here; a save from before a reset brings none.
function sync(o){
  const mine=dirty(),stale=o.epoch<prefs.epoch,was=settingKeys.map(k=>prefs[k]);
  if(o.epoch>prefs.epoch){mine.delete('outfit');mine.delete('cap');mine.delete('look');mine.delete('bear');mine.delete('closet');mine.delete('order')}
  absorb(o);
  if(!stale)for(const k of settingKeys)if(!mine.has(k))prefs[k]=synced[k]=o[k];
  return settingKeys.filter((k,i)=>prefs[k]!==was[i]);
}
function save(){
  const o=stored(),changed=o?sync(o):[];
  try{localStorage.setItem(saveKey,JSON.stringify(prefs))}catch{storageFailed()}
  settle();
  if(changed.length)settingsChanged(changed);
}
// Blocked site data, some private windows and full storage can't keep progress. Say so once, after any
// toast the same action shows (and after every script has run, when this happens at startup).
let storageWarned=false;
function storageFailed(){
  if(storageWarned)return;
  storageWarned=true;setTimeout(()=>toast('Progress can’t be saved in this browser window','help',6000),400);
}
function checkStorage(){
  try{localStorage.setItem(saveKey+'-probe','1');localStorage.removeItem(saveKey+'-probe')}catch{storageFailed()}
}
const state = {
  season:'Fall', hour:15.5, mode:0, time:0, panel:'', activity:null, target:null, photo:false, first:true,
  yaw:-1.66, pitch:.2, zoom:1, loc:'Main Green', moved:false, near:null, panelOpened:0, kick:0, landAt:-9, input:touch?'touch':'keyboard'
};
const player = {x:4.6,y:0,z:0,facing:-1.66,forward:0,vY:0,vx:0,vz:0,speed:0,ground:true,phase:0,lift:0};
// The world's edges and the glide altitude range: collisions and gliding (play.js) and meet-ups with friends
// (friends.js) use them, and serve.py's FIELDS mirror them.
const world={minX:campusData.bounds[0]+30,maxX:campusData.bounds[2]-30,minZ:campusData.bounds[1]+30,maxZ:campusData.bounds[3]-30,glideMin:2.6,glideMax:76};
const campus = new T.Group(), scenery = new T.Group(), dynamic = new T.Group();
scene.add(campus, scenery, dynamic);
const footprints=[], barriers=[], paths=[], lamps=[], trees=[], locations=[], bears=[];
function block(x,z,w,d,h=10,building=false){
  const item = {x,z,w,d,h,l:x-w/2,r:x+w/2,n:z-d/2,s:z+d/2};
  barriers.push(item);if(world.ready)addWall(item);
  if(building) footprints.push(item);
  return item;
}
// Block what a mesh or group covers in the world, up to its top. Buildings turn in quarter turns, so the box is exact.
const worldBox=new T.Box3();
function blockMesh(o,h){
  o.updateWorldMatrix(true,false);worldBox.setFromObject(o);
  const {min:a,max:b}=worldBox;
  return block((a.x+b.x)/2,(a.z+b.z)/2,b.x-a.x,b.z-a.z,h??b.y);
}
function group(parent,x=0,y=0,z=0,rot=0){
  let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=rot;return g;
}
const mats=new Map(), geometries=new Map();
// Light added to the picture. It leaves alone what alpha says about the surface behind it (see the shader chunks above).
const addLight={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
function paint(color){
  if(color.isMaterial)return color;
  if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));
  return mats.get(color);
}
function form(key,make){
  if(!geometries.has(key))geometries.set(key,make());
  return geometries.get(key);
}
const cubeGeo=new T.BoxGeometry(), planeGeo=new T.PlaneGeometry();
function mesh(parent,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,paint(c));
  m.position.set(x,y,z);m.scale.set(w,h,d);
  m.castShadow=parent!==dynamic;m.receiveShadow=true;
  parent.add(m);return m;
}
function box(parent,c,x,y,z,w,h,d){return mesh(parent,cubeGeo,c,x,y,z,w,h,d)}
function ball(parent,c,x,y,z,w,h=w,d=w,k=1){
  return mesh(parent,form('ball'+k,()=>new T.IcosahedronGeometry(1,k)),c,x,y,z,w,h,d);
}
function cyl(parent,c,x,y,z,r,h,rt=r,n=12){
  const ratio=round(rt/r*100)/100;
  const geo=form('c'+n+'r'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n));
  return mesh(parent,geo,c,x,y,z,r,h,r);
}
function rod(parent,c,a,b,r,rt=r,n=8){
  const v=V(...b).sub(V(...a)), p=V(...a).addScaledVector(v,.5);
  const part=cyl(parent,c,p.x,p.y,p.z,r,v.length(),rt,n);
  part.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());
  return part;
}
function plane(parent,c,x,y,z,w,h,flat=false){
  const m=mesh(parent,planeGeo,c,x,y,z,w,h);
  if(flat)m.rotation.x=-PI/2;
  m.castShadow=false;return m;
}
function ring(parent,c,x,y,z,r,t,n=32){
  const b=round(t/r*1000)/1000;
  return mesh(parent,form('ring'+b+'n'+n,()=>new T.TorusGeometry(1,b,6,n)),c,x,y,z,r,r,r);
}
function texture(w,h,draw,repeat=false){
  let canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');draw(ctx,w,h);
  let tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());
  if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
  return tex;
}
// Art goes on flat planes, which can't hide their own back, so one double-sided pass looks the same as
// three.js's back-then-front pair and saves a draw and a shader-parameter recalculation per plane.
function art(w,h,draw,unlit=false){
  return new T[unlit?'MeshBasicMaterial':'MeshLambertMaterial']({map:texture(w,h,draw),transparent:true,alphaTest:.18,side:T.DoubleSide,forceSinglePass:true});
}
function label(str,color='#fff1ce',bg='',size=80,width=512){
  return form('type'+str+color+bg+size+width,()=>art(width,128,(c,w,h)=>{
    if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+size+'px Georgia,serif';c.fillText(str,w/2,h/2+3,w*.94);
  }));
}
// Bake object hierarchies into few draw calls: GPU instances for shapes used many times, one merged mesh for the
// rest (roofs, gables, paving of every size). They are grouped by surface and region. In the campus the small
// detail shares one group, because updateDetail() picks what is near and in view piece by piece.
const solid = new T.MeshLambertMaterial(), tinted=new T.MeshLambertMaterial({vertexColors:true}), carried=new T.MeshLambertMaterial({vertexColors:true});
carried.defines={MOVES:''}; // For the parts of what moves: see fuse().
// Batches draw with instanced shaders. A material that single, moving meshes share (the blob under a walker, the B
// on a jersey) gets a copy for its batches, or three.js would work out shader parameters again every frame.
const batchCopies=new Map(), mergeLimit=1600;
// For the same reason merged meshes and instances without colours cast shadows with materials of their own:
// three.js's shared one stays set up for coloured instances.
const [mergedShadow,plainShadow]=[0,1].map(()=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}));
function batch(root,tile=220){
  root.updateWorldMatrix(true,true);
  const fixed=root===campus||root===scenery, local = root.matrixWorld.clone().invert(), sets=new Map(), tmp=new T.Matrix4(), busy=new Set();
  const folk=gatherFolk(root,local,fixed);
  root.traverse(o=>{
    if(!o.isMesh || o.isInstancedMesh || o.userData.merged)return;
    const material=o.material,slot=material.userData.palette??-1,geo=o.geometry;
    const plain=!material.map && material.isMeshLambertMaterial && (!material.userData.keep||slot>=0);
    const mat = plain ? solid : batchCopies.get(material) ?? material;
    tmp.multiplyMatrices(local,o.matrixWorld);
    const pos=tmp.elements,near=fixed&&detailSize(geo,pos).range<400;
    // Flat shapes cost next to nothing to draw: one group each, wherever they are.
    const region=near?'near':geo.type==='PlaneGeometry'?'flat':floor((pos[12]+tile*.5)/tile)+'-'+floor((pos[14]+tile*.5)/tile);
    const key=[mat.id,!!o.castShadow,region].join();
    if(!sets.has(key))sets.set(key,{mat,cast:o.castShadow,near,shapes:new Map()});
    const shapes=sets.get(key).shapes;
    if(!shapes.has(geo))shapes.set(geo,[]);
    const list=shapes.get(geo);
    list.push([tmp.clone(),plain?material.color:null,slot]);
    // A textured material is drawn either merged or instanced throughout: switching costs shader parameters too.
    if(!plain&&list.length*geo.attributes.position.count>mergeLimit)busy.add(mat);
  });
  for(const c of root.children)c.parent=null;
  root.children.length=0;
  for(const m of folk)root.add(m);
  const paved=new Set([...sets.values()].filter(s=>s.shapes.size>1&&s.mat.map&&!busy.has(s.mat)).map(s=>s.mat));
  sets.forEach(({mat,cast,near,shapes})=>{
    const rare=[...shapes].filter(([geo,list])=>mat===solid?list.length*geo.attributes.position.count<=mergeLimit&&list.every(o=>o[2]<0):paved.has(mat));
    if(rare.length>1||paved.has(mat)){
      const m=mergeShapes(rare,mat===solid?tinted:mat);
      m.castShadow=cast;if(!mat.depthWrite&&!mat.transparent)m.renderOrder=1;
      if(near)registerDetail(m,rare.flatMap(([geo,list])=>list.map(o=>[geo,...o])));
      root.add(m);
      for(const [geo] of rare)shapes.delete(geo);
    }
    shapes.forEach((objects,geo)=>{
      const m=new T.InstancedMesh(geo,mat,objects.length);
      m.castShadow=cast;m.receiveShadow=true;if(!mat.depthWrite&&!mat.transparent)m.renderOrder=1;
      objects.forEach(([mtx,c],i)=>{m.setMatrixAt(i,mtx);if(c)m.setColorAt(i,c)});
      if(!m.instanceColor)m.customDepthMaterial=plainShadow;
      if(near)registerDetail(m,objects.map(o=>[geo,...o]));
      root.add(m);
    });
  });
}
// One mesh from [geometry, [[matrix, colour],…]] pairs. Normals turn just as three.js turns those of an instance.
function mergeShapes(shapes,mat){
  let n=0,k=0;
  for(const [geo,list] of shapes){const v=geo.attributes.position.count;n+=v*list.length;k+=(geo.index?.count??v)*list.length}
  const pos=new Float32Array(n*3),dir=new Float32Array(n*3),paint=mat===tinted?new Float32Array(n*3):null,uv=paint?null:new Float32Array(n*2);
  const index=new (n>65535?Uint32Array:Uint16Array)(k),spans=[],v=new T.Vector3(),e=new T.Matrix3();
  n=k=0;
  for(const [geo,list] of shapes){
    const {position:p,normal:q,uv:t,color:tone}=geo.attributes,ix=geo.index;
    for(const [mtx,c] of list){
      e.setFromMatrix4(mtx);
      const [a,b,c0,d,f,g,h,i,j]=e.elements,X=a*a+b*b+c0*c0,Y=d*d+f*f+g*g,Z=h*h+i*i+j*j,start=k;
      for(let o=0;o<(ix?.count??p.count);o++)index[k++]=n+(ix?ix.getX(o):o);
      spans.push(start,k-start);
      for(let o=0;o<p.count;o++,n++){
        v.fromBufferAttribute(p,o).applyMatrix4(mtx).toArray(pos,n*3);
        v.set(q.getX(o)/X,q.getY(o)/Y,q.getZ(o)/Z).applyMatrix3(e).normalize().toArray(dir,n*3);
        if(paint){c.toArray(paint,n*3);if(tone){paint[n*3]*=tone.getX(o);paint[n*3+1]*=tone.getY(o);paint[n*3+2]*=tone.getZ(o)}}else{uv[n*2]=t.getX(o);uv[n*2+1]=t.getY(o)}
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(dir,3));
  if(paint)geo.setAttribute('color',new T.BufferAttribute(paint,3));else geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setIndex(new T.BufferAttribute(index,1));
  const m=new T.Mesh(geo,mat);m.receiveShadow=true;m.customDepthMaterial=mergedShadow;m.userData.merged=spans;return m;
}
// Merge the meshes of one rigid, animated part (a head, an arm) into one draw call: plain colours become
// vertex colours, meshes sharing another untextured material (the jersey) merge per material. Textured parts stay.
function fuse(g){
  const sets=new Map(),normal=new T.Matrix3(),v=new T.Vector3();
  for(const o of g.children){
    if(!o.isMesh||o.isInstancedMesh||o.material.map)continue;
    const mat=o.material.isMeshLambertMaterial&&!o.material.userData.keep?carried:o.material;
    if(!sets.has(mat))sets.set(mat,[]);
    sets.get(mat).push(o);
  }
  sets.forEach((list,mat)=>{
    const pos=[],dir=[],col=[];
    for(const o of list){
      o.updateMatrix();normal.getNormalMatrix(o.matrix);
      const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=geo.attributes.position,n=geo.attributes.normal,c=o.material.color;
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(o.matrix);pos.push(v.x,v.y,v.z);
        v.fromBufferAttribute(n,i).applyMatrix3(normal).normalize();dir.push(v.x,v.y,v.z);
        col.push(c.r,c.g,c.b);
      }
      o.removeFromParent();
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(dir,3));
    if(mat===carried)geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
    const m=new T.Mesh(geo,mat);m.castShadow=list[0].castShadow;m.receiveShadow=m.userData.merged=true;g.add(m);
  });
}
function discard(g){
  g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.userData.merged)o.geometry.dispose()});
  g.removeFromParent();
}
// What stands on the ground has a flat pool of shade, hatched along its near edge.
const shadeMat=new T.MeshBasicMaterial({map:texture(256,256,c=>{
  const p=[];for(let i=0;i<14;i++){const a=i*TAU/14,r=86+(i*37%11)-5;p.push([128+cos(a)*r,122+sin(a)*r*.98])}
  fillShape(c,curve(p,true,4),'#2a1a1a6b');
  const r=penRandom(5);for(let i=0;i<30;i++){const a=PI*(.02+.96*i/30),l=22+r()*30;flick(c,128+cos(a)*92-6,122+sin(a)*88+l*.36,l*.62,-l*.8,2.6,'#2a1a1a8c')}
}),transparent:true,depthWrite:false});
batchCopies.set(shadeMat,shadeMat.clone());
function shade(g,x,z,w,d,y=.042){return plane(g,shadeMat,x,y,z,w,d,true)}
function persistent(c,overrides={}){
  const m=new T.MeshLambertMaterial({color:c,...overrides});m.userData.keep=true;return m;
}
// A palette colour that changes with the season (tree crowns). Static batches draw it with the shared solid
// material and a per-instance colour that repaintPalette() refreshes, so all crowns share a few draw calls.
const paletteMats=[];
function paletteMat(c){const m=persistent(c);m.userData.palette=paletteMats.push(m)-1;return m}
// Textures are drawn with the pen of ink.js, which has random numbers of its own. The campus's layout goes on from the
// place in its sequence that it has always had here.
function skipRandom(n){while(n-->0)seed=(Math.imul(seed,1664525)+1013904223)>>>0}
// The marks of a dry brush on a flat colour: a few long level pulls, a little darker or lighter.
function grain(c,w,h,n,alpha=.08){
  const r=penRandom(w+h+n);skipRandom(n*6);
  for(let i=0,k=n/330;i<k;i++)flick(c,r()*w*.9,r()*h,w*(.05+r()*.24),(r()-.5)*4,.8+r()*2.4,(i%5<3?'rgba(48,24,22,':'rgba(255,250,226,')+min(.4,alpha*(1.3+r()*1.6)).toFixed(3)+')');
}
// Flat bricks with broken joints. A few are darker or lighter, and here and there the pen has gone round one.
function brickwork(base,grout,cols=8,rows=16,depth=.12){
  return texture(512,512,(c,w,h)=>{
    const r=penRandom(cols*rows+base.charCodeAt(2)*7),dx=w/cols,dy=h/rows,at=(i,j)=>[(i+j%2*.5)*dx,j*dy];
    skipRandom(rows*(cols+1)*2+14000*6);
    c.fillStyle=base;c.fillRect(0,0,w,h);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=r();if(k>.27)continue;
      for(const X of [0,-w]){const [x,y]=at(i,j);c.fillStyle=k<.18?'rgba(52,20,24,'+depth*(1+r()*.7)+')':'rgba(255,224,180,'+depth*1.5+')';c.fillRect(x+X,y,dx,dy)}
    }
    c.lineWidth=2;c.strokeStyle=grout;c.beginPath();
    for(let j=0;j<rows;j++){
      for(let x=0;x<w;){const l=w*(.12+r()*.4);c.moveTo(x,j*dy+1);c.lineTo(min(w,x+l),j*dy+1);x+=l+3+r()*9}
      for(let i=0;i<=cols;i++)if(r()<.93){const [x]=at(i,j);c.moveTo(x%w+1,j*dy+2+r()*3);c.lineTo(x%w+1,(j+1)*dy-r()*4)}
    }
    c.stroke();
    for(let n=0;n<cols*rows/26;n++){
      const [x,y]=at(floor(r()*(cols-1)),floor(r()*(rows-1)));
      dryLine(c,sides([[x+dx,y+1],[x+1,y+1],[x+1,y+dy]]),'rgba(40,18,20,.5)',{w:2.2,seed:n,unit:1.6});
      if(r()<.5)hatch(c,x+dx*.15,y+dy*.85,4,dy*.62,'rgba(40,18,20,.34)',5,1.2);
    }
  },true);
}
// How big a placed shape is and how far away it is still worth drawing. Roofs and the skyline show at any distance.
function detailSize(geo,m){
  if(!geo.boundingSphere)geo.computeBoundingSphere();
  const w=hypot(m[0],m[1],m[2]),r=max(w,hypot(m[4],m[5],m[6]),hypot(m[8],m[9],m[10]))*geo.boundingSphere.radius,type=geo.type;
  let range=420;
  if(type==='ConeGeometry')range=21;
  else if(type==='ShapeGeometry')range=28;
  else if(type==='CylinderGeometry')range=w<.09?54:w<.18?69:w<.34?86:128;
  else if(type==='IcosahedronGeometry')range=w<.55?49:w<1?61:w<2?91:168;
  else if(type==='BoxGeometry')range=r<.45?38:r<1.32?68:r<2.5?112:r<6?146:425;
  else if(type==='PlaneGeometry'&&r<4)range=92;
  return {r,range};
}
// The batches of fine detail, each with its pieces' positions, sizes and ranges. updateDetail() packs the pieces
// near the player and in view to the front: matrices and colours of instances, or the indices of a merged mesh.
const detailLevel=()=>prefs.quality==='Auto'&&adaptive.lean?'Low':prefs.quality;
const detail=[], visibilityCache = {x:Infinity,z:0,quality:'',yaw:0,near:null};
const viewCheck = new T.Frustum(), viewProjection=new T.Matrix4(), visibleSphere=new T.Sphere();
const wideCamera = camera.clone();
function registerDetail(o,pieces){
  const spots=new Float32Array(pieces.length*5),spans=o.userData.merged;
  pieces.forEach(([geo,mtx],i)=>{
    const e=mtx.elements,{r,range}=detailSize(geo,e);
    spots.set([e[12],e[13],e[14],r,range],i*5);
  });
  const slots=pieces.some(p=>p[3]>=0)?Int16Array.from(pieces,p=>p[3]):null;
  o.userData.visibility={spots,spans,slots,source:(spans?o.geometry.index:o.instanceMatrix).array.slice(),colors:o.instanceColor?.array.slice()};
  // The pieces are checked one by one, and together they surround the player.
  o.frustumCulled=false;
  (spans?o.geometry.index:o.instanceMatrix).setUsage(T.DynamicDrawUsage);o.instanceColor?.setUsage(T.DynamicDrawUsage);
  detail.push(o);
}
// Copy palette colours into the static batches; the next updateDetail() uploads them.
function repaintPalette(){
  for(const o of detail){
    const {colors,slots}=o.userData.visibility;
    if(slots)slots.forEach((id,i)=>{if(id>=0)paletteMats[id].color.toArray(colors,i*3)});
  }
  visibilityCache.x=Infinity;
}
function updateDetail(){
  faceHalos();
  const v=visibilityCache, quality=detailLevel();
  if(quality===v.quality&&distance(player,v)<2.1&&abs(state.yaw-v.yaw)<.149&&abs(player.y-v.y)<3
      &&abs(state.pitch-v.pitch)<.12&&abs(state.zoom-v.zoom)<.1&&v.aspect===camera.aspect&&v.mode===state.mode)return;
  // Turning on the spot changes what is in view, but not what is near enough.
  const moved=quality!==v.quality||v.x===Infinity||distance(player,v.near)>1||abs(player.y-v.near.y)>1;
  if(moved)v.near={x:player.x,y:player.y,z:player.z};
  Object.assign(v,{x:player.x,z:player.z,y:player.y,yaw:state.yaw,pitch:state.pitch,zoom:state.zoom,mode:state.mode,aspect:camera.aspect,quality});
  // In three.js r170 a shadow pass stores each caster in WebGLObjects'
  // upload cache under the frame number the next main pass will see.
  // Give repacked instances a fresh upload key. Otherwise a new count can
  // draw the previous buffer for one frame, dropping nearby geometry.
  if(renderer.shadowMap.enabled)renderer.info.render.frame++;
  wideCamera.copy(camera);
  wideCamera.fov=camera.fov+24;wideCamera.aspect=max(.83,camera.aspect);wideCamera.updateProjectionMatrix();
  wideCamera.updateMatrixWorld();
  viewProjection.multiplyMatrices(wideCamera.projectionMatrix,wideCamera.matrixWorldInverse);
  viewCheck.setFromProjectionMatrix(viewProjection);
  // Only what is in view is drawn, so the ranges can reach far ahead: nothing pops up close by, and the
  // smallest things have `more` metres on top.
  const factor={Low:1,Medium:1.4,High:3.2}[quality]??2.1, more=quality==='Low'?0:10;
  const fx=-sin(v.yaw),fz=-cos(v.yaw),worldY=v.y+elevation(v.x,v.z);
  if(moved){clearAir();showChunks(v.x,v.z,treeReach(),{Low:650,Medium:1000,High:1700}[quality]??1600,hazeEnd(),v.y);tendFurniture()}
  packForest();
  for(const o of detail){
    const {spots,spans,source,colors}=o.userData.visibility;
    const out=(spans?o.geometry.index:o.instanceMatrix).array,tint=o.instanceColor?.array;
    let count=0;
    for(let i=0,k=0;k<spots.length;i++,k+=5){
      const x=spots[k],y=spots[k+1],z=spots[k+2],rad=spots[k+3],range=spots[k+4];
      const dx=x-v.x,dz=z-v.z,dy=y-worldY,far=dx*dx+dz*dz;
      const depth=dx*fx+dz*fz;
      if(far+dy*dy>(range*factor+more+rad)**2 || (depth<-30-rad&&v.y<24))continue;
      // Retain nearby shadow casters even when behind the camera.
      if(depth<-12 || far>34*34 || !o.castShadow || quality==='Low'){
        visibleSphere.center.set(x,y,z);
        visibleSphere.radius=rad+3.75;
        if(!viewCheck.intersectsSphere(visibleSphere))continue;
      }
      if(spans){
        for(let j=spans[i*2],end=j+spans[i*2+1];j<end;j++)out[count++]=source[j];
        continue;
      }
      const target=count*16,index=i*16;
      for(let j=0;j<16;j++)out[target+j]=source[index+j];
      if(colors){
        for(let j=0;j<3;j++)tint[count*3+j]=colors[i*3+j];
      }
      count++;
    }
    o.visible=count>0;
    if(!count)continue;
    // Upload only the pieces that will be drawn.
    if(spans){upload(o.geometry.index,count);o.geometry.setDrawRange(0,count);continue}
    o.count=count;upload(o.instanceMatrix,count*16);
    if(colors)upload(o.instanceColor,count*3);
  }
}
function upload(attribute,n){attribute.clearUpdateRanges();attribute.addUpdateRange(0,n);attribute.needsUpdate=true}
