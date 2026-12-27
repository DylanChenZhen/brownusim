// Cars, delivery vans, buses and cyclists on the real streets around Bruno, and parked cars along the kerbs.
//
// buildStreets() turns `roads` into lanes that end at junctions and curves that join them. A vehicle follows a chain
// of these, sweeps the road ahead for anything in its way, and claims its curve before it enters a junction. A step
// that would make two vehicles overlap is never taken. Each kind of vehicle is one instanced mesh.
const traffic={off:false,lanes:null,nodes:[],cars:[],near:[],parked:[],shaken:new Set(),folk:[],x:Infinity,z:0,packX:Infinity,packZ:0,spawn:0,missed:-99,hits:0};
let trafficSeed=771;
const odds=(a=0,b=1)=>{trafficSeed=trafficSeed*48271%2147483647;return a+(b-a)*(trafficSeed/2147483647)};
const anyOf=list=>list[floor(odds(0,list.length))];

// ---------- Models: boxes with slanted sides, front towards +z. Pure white takes the paint of each vehicle.
const PAINT='#ffffff',GLASS='#2a3a47',DARK='#2b292d';
function shell(parts,wheelsAt,r,axle){
  const pos=[],col=[],c=new T.Color();
  const quad=(a,b,d,e)=>{for(const p of [a,b,d,a,d,e]){pos.push(...p);col.push(c.r,c.g,c.b)}};
  // Each part: colour, then half width, back, front and height of its bottom and of its top, and an offset across.
  for(const [color,[w,b,f,y],[W,B,F,Y],x=0] of parts){
    c.set(color);
    const p=[[x+w,y,b],[x+w,y,f],[x-w,y,f],[x-w,y,b]],q=[[x+W,Y,B],[x+W,Y,F],[x-W,Y,F],[x-W,Y,B]];
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(p[j],p[i],q[i],q[j])}
    quad(q[0],q[3],q[2],q[1]);
  }
  // Wheels: a tread, a dark disc and a hub cap just in front of it. Hundreds are parked in a view, so no more than that.
  for(const z of wheelsAt)for(const s of [-1,1]){
    const X=s*(axle+.17),at=(i,n,k,x)=>[x,r+sin((i+.5)*TAU/n)*k,z+cos((i+.5)*TAU/n)*k];
    const disc=(color,n,k,x)=>{c.set(color);for(let i=1;i<n-1;i++)for(const j of s>0?[0,i+1,i]:[0,i,i+1]){pos.push(...at(j,n,k,x));col.push(c.r,c.g,c.b)}};
    c.set(DARK);for(let i=0;i<8;i++){const a=s>0?i+1:i,b=s>0?i:i+1;quad(at(a,8,r,s*axle),at(b,8,r,s*axle),at(b,8,r,X),at(a,8,r,X))}
    disc(DARK,8,r,X);disc('#c5c3bd',6,r*.6,X+s*.012);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.computeVertexNormals();return geo;
}
const lampsOf=(x,y,front,back,w=.2)=>[-1,1].flatMap(s=>[['#fff0c4',[w,front-.05,front+.03,y],[w,front-.05,front+.02,y+.15],s*x],['#a5181c',[w,back-.03,back+.05,y+.04],[w,back-.02,back+.05,y+.2],s*x]]);
// w, len and h are the walls of a vehicle; fo and wb its front overhang and wheelbase; lamp the place of its lights.
const fleet=[
  {name:'car',w:1.82,len:4.5,fo:.88,wb:2.72,h:1.34,room:210,lamp:[.64,.62],
    build:()=>shell([[PAINT,[.86,-2.18,2.18,.3],[.91,-2.25,2.25,.6]],[PAINT,[.91,-2.25,2.25,.6],[.83,-2.1,2.02,.92]],[GLASS,[.79,-1.62,1.08,.91],[.63,-1.02,.22,1.36]],[PAINT,[.665,-1.1,.3,1.35],[.6,-.95,.16,1.44]],
      ...[-1,1].map(s=>[PAINT,[.05,-.32,-.16,.9],[.05,-.36,-.2,1.37],s*.745]),['#38363a',[.88,-2.3,2.31,.3],[.88,-2.3,2.31,.43]],...lampsOf(.64,.62,2.2,-2.22)],[-1.35,1.37],.33,.74)},
  {name:'wagon',w:1.88,len:4.6,fo:.88,wb:2.78,h:1.5,room:150,lamp:[.7,.78],
    build:()=>shell([[PAINT,[.89,-2.24,2.2,.36],[.94,-2.3,2.28,.74]],[PAINT,[.94,-2.3,2.28,.74],[.87,-2.24,2.1,1.06]],[GLASS,[.83,-2.16,1.12,1.05],[.7,-1.9,.42,1.56]],[PAINT,[.74,-1.98,.5,1.55],[.68,-1.86,.36,1.66]],
      ...[-1,1].flatMap(s=>[-.18,-1.24].map(z=>[PAINT,[.05,z,z+.15,1.04],[.05,z,z+.13,1.57],s*.8])),['#38363a',[.91,-2.34,2.34,.36],[.91,-2.34,2.34,.52]],...lampsOf(.7,.78,2.22,-2.27)],[-1.4,1.38],.37,.77)},
  {name:'van',w:2.02,len:5.8,fo:1,wb:3.5,h:2.42,room:46,lamp:[.76,.72],
    build:()=>shell([[PAINT,[.98,-2.85,2.8,.42],[1,-2.88,2.88,.95]],[PAINT,[1,-2.88,2.88,.95],[.97,-2.86,2.3,1.35]],[PAINT,[1,-2.88,.95,1.3],[.93,-2.85,.8,2.5]],[GLASS,[.93,.9,2.25,1.34],[.82,.86,1.28,2.18]],[PAINT,[.86,.7,1.36,2.16],[.8,.7,1.16,2.36]],
      ['#d9d5cb',[1.012,-2.5,.4,1.42],[.985,-2.5,.4,1.52]],['#38363a',[.98,-2.93,2.9,.42],[.98,-2.93,2.92,.62]],['#38363a',[.02,-2.9,-2.86,.7],[.02,-2.88,-2.84,2.4]],...lampsOf(.76,.72,2.8,-2.85)],[-1.65,1.85],.37,.83)},
  {name:'bus',w:2.3,len:10.8,fo:2.3,wb:5.7,h:3,room:10,lamp:[.94,.7],
    build:()=>shell([['#f1eee6',[1.1,-5.4,5.4,.34],[1.14,-5.4,5.4,1.35]],[PAINT,[1.143,-5.41,5.41,.62],[1.148,-5.41,5.41,.98]],[GLASS,[1.125,-5.36,5.37,1.34],[1.09,-5.33,5.24,2.34]],['#f1eee6',[1.13,-5.4,5.3,2.32],[1.04,-5.3,5.1,2.96]],
      ...[-4.2,-2.6,-1,.6,2.2,3.8].flatMap(z=>[-1,1].map(s=>['#f1eee6',[.03,z,z+.16,1.33],[.03,z,z+.16,2.34],s*1.1])),[PAINT,[.8,-4.6,-1.6,2.94],[.72,-4.5,-1.7,3.2]],
      ['#ffb53d',[.72,5.2,5.33,2.46],[.72,5.1,5.27,2.7]],['#38363a',[1.16,-5.46,5.46,.34],[1.16,-5.46,5.46,.52]],...lampsOf(.94,.7,5.38,-5.38)],[-2.6,3.1],.48,.98)},
  {name:'bike',w:.62,len:1.75,fo:.36,wb:1.04,h:1,room:12,
    build:()=>{
      const g=new T.Group(),tube=(c,a,b,r)=>rod(g,c,a,b,r,r,5);
      for(const z of [-.52,.52]){ring(g,DARK,0,.345,z,.32,.035,14).rotation.y=PI/2;for(let i=0;i<3;i++)box(g,'#c4bebb',0,.345,z,.012,.6,.012).rotation.x=i*PI/3}
      tube(PAINT,[0,.345,-.52],[0,.33,-.04],.022);tube(PAINT,[0,.33,-.04],[0,.8,.36],.028);tube(PAINT,[0,.33,-.04],[0,.86,-.2],.026);tube(PAINT,[0,.8,-.18],[0,.82,.36],.026);
      tube(PAINT,[0,.345,-.52],[0,.8,-.18],.018);tube(DARK,[0,.345,.52],[0,.95,.32],.026);tube(DARK,[-.27,.97,.31],[.27,.97,.31],.02);box(g,DARK,0,.9,-.22,.15,.06,.27);
      g.updateMatrixWorld(true);const sets=new Map();
      g.traverse(o=>{if(o.isMesh){if(!sets.has(o.geometry))sets.set(o.geometry,[]);sets.get(o.geometry).push([o.matrixWorld.clone(),o.material.color])}});
      return mergeShapes([...sets],tinted).geometry;
    }}
];
const [CAR,WAGON,VAN,BUS,BIKE]=[0,1,2,3,4];
const coats=['#f3f1ea','#c9ccd0','#8d9298','#3b3e44','#26292e','#9c2f2b','#27466b','#5d7f98','#3d5b48','#c8b48f','#b9552f','#7a2430'];
const vanCoats=['#f5f3ec','#f5f3ec','#e9dfc8','#8b5a33','#cfd6dc'],bikeCoats=['#b3242b','#1f6f78','#e0a52e','#37435e','#e9e4d8'];
// City buses and the shorter campus shuttle share a model in two liveries.
const liveries=[{paint:'#1d6aa5',stretch:1},{paint:'#7d2a1f',stretch:.7}];
const carMat=persistent('#ffffff',{vertexColors:true});carMat.defines={MOVES:''};
carMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(min(color.r,min(color.g,color.b))>.995)vColor=instanceColor.xyz;\n#endif')};
function buildFleet(){
  const make=(geo,mat,n,tinted=true)=>{
    const m=new T.InstancedMesh(geo,mat,n);m.count=0;m.visible=m.frustumCulled=m.castShadow=m.receiveShadow=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);if(tinted){m.setColorAt(0,tint.set('#fff'));m.instanceColor.setUsage(T.DynamicDrawUsage)}
    dynamic.add(m);return m;
  };
  for(const k of fleet){k.mesh=make(k.build(),carMat,k.room);k.used=k.still=0}
  traffic.shades=make(planeGeo,shadeMat.clone(),fleet.reduce((n,k)=>n+k.room,0),false);
  traffic.lamps=make(cubeGeo,new T.MeshBasicMaterial(),260);
  traffic.beams=make(planeGeo,new T.MeshBasicMaterial({transparent:true,depthWrite:false,...addLight,map:texture(64,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffe9b098');g.addColorStop(.3,'#ffdf9a50');g.addColorStop(1,'#ffd58000');c.fillStyle=g;
    c.filter='blur(5px)';c.beginPath();c.moveTo(w*.3,4);c.lineTo(w*.7,4);c.lineTo(w*.94,h);c.lineTo(w*.06,h);c.fill();
  })}),48,false);
}

// ---------- The street network
const laneStep=1.5,streetSpeed={p:12.4,s:11.8,t:10.4,r:8.6,u:8.4},streetRank={p:4,s:4,t:3,r:1,u:1},plans=new Map();
// How far the lanes keep to the right of the centre line (forward and back), and which sides are parked on.
function lanePlan(r){
  if(plans.has(r))return plans.get(r);
  // Streets are often in pieces: the name decides, so that the parked side doesn't jump.
  const side=(r.name?[...r.name].reduce((n,c)=>n+c.charCodeAt(0),0)%2:floor(abs(r.p[0]))%2)*2-1,marked='pst'.includes(r.k),keep=r.w>9.5?1.6:1.3;
  const plan=marked?r.one?r.w>=10.9?{f:[1.7,-1.7],park:/Main|Water|Memorial|Canal|Charles/.test(r.name)?[]:[-1,1]}:{f:[r.w>8?1.3:1.5],park:r.k==='t'?[-1,1]:[]}:
    {f:[keep],b:[keep],park:r.w>8.9&&r.w<12?[-1,1]:[]}:r.one?{f:[0],park:[-1,1]}:{f:[1.325-side*1.05],b:[1.325+side*1.05],park:[side]};
  if(r.bridge)plan.park=[];
  plan.kerb=r.w/2-.99;plans.set(r,plan);return plan;
}
// A line beside another, to the right of its direction, with mitred corners.
function offsetLine(p,off){
  const n=p.length/2,out=new Float32Array(n*2);
  for(let i=0;i<n;i++){
    const a=max(0,i-1),b=min(n-1,i+1);let dx=p[i*2]-p[a*2],dz=p[i*2+1]-p[a*2+1],ex=p[b*2]-p[i*2],ez=p[b*2+1]-p[i*2+1];
    const d=hypot(dx,dz),e=hypot(ex,ez);if(d>1e-4){dx/=d;dz/=d}else{dx=ex/e;dz=ez/e}if(e>1e-4){ex/=e;ez/=e}else{ex=dx;ez=dz}
    let mx=-(dz+ez),mz=dx+ex;const m=hypot(mx,mz)||1;mx/=m;mz/=m;const k=min(1.6,1/max(.4,abs(mx*-dz+mz*dx)));
    out[i*2]=p[i*2]+mx*off*k;out[i*2+1]=p[i*2+1]+mz*off*k;
  }
  return out;
}
const flip=p=>{const o=new Float32Array(p.length);for(let i=0;i<p.length;i+=2){o[i]=p[p.length-2-i];o[i+1]=p[p.length-1-i]}return o};
function alongLine(p,d){
  let i=0,l=hypot(p[2]-p[0],p[3]-p[1]);
  while(d>l&&i<p.length-4){d-=l;i+=2;l=hypot(p[i+2]-p[i],p[i+3]-p[i+1])}
  const q=l?d/l:0,x=p[i+2]-p[i],z=p[i+3]-p[i+1];return [p[i]+x*q,p[i+1]+z*q,x/(l||1),z/(l||1)];
}
// Even samples along a line, softened a little, with the speed that each allows.
function strand(line,step,limit){
  const len=pathLength(line),n=max(1,round(len/step)),pts=new Float32Array(n*2+2),h=len/n;
  for(let i=0,k=0,at=0,l=hypot(line[2]-line[0],line[3]-line[1]);i<=n;i++){
    const d=i*h;while(d>at+l&&k<line.length-4){at+=l;k+=2;l=hypot(line[k+2]-line[k],line[k+3]-line[k+1])}
    const t=l?min(1,(d-at)/l):0;pts[i*2]=lerp(line[k],line[k+2],t);pts[i*2+1]=lerp(line[k+1],line[k+3],t);
  }
  for(let q=0;q<2;q++)for(let i=1;i<n;i++)for(const j of [0,1])pts[i*2+j]=pts[i*2+j]*.5+(pts[i*2-2+j]+pts[i*2+2+j])*.25;
  const v=new Float32Array(n+1).fill(limit);
  for(let i=1;i<n;i++){
    const a=atan2(pts[i*2+1]-pts[i*2-1],pts[i*2]-pts[i*2-2]),b=atan2(pts[i*2+3]-pts[i*2+1],pts[i*2+2]-pts[i*2]);
    v[i]=min(limit,max(2,sqrt(2.7*h/max(abs(atan2(sin(b-a),cos(b-a))),1e-4))));
  }
  return {pts,n,h,len,v,stops:[]};
}
// Two grids of 16 m squares: the lanes' own samples, and lines with a width that parked cars keep clear of (paths,
// crossings and driveways).
const laneGrid=new Map(),clearLines=new Map(),cellKey=(x,z)=>floor(x/16)*4096+floor(z/16);
const cellPut=(grid,x,z,o)=>{const k=cellKey(x,z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o)};
function markLine(p,r,cross=null){
  for(let i=0;i<p.length-2;i+=2){
    const s={x:p[i],z:p[i+1],X:p[i+2],Z:p[i+3],r,cross},n=max(1,Math.ceil(hypot(s.X-s.x,s.Z-s.z)/9)),seen=new Set();
    for(let k=0;k<=n;k++)for(const u of [-5,5])for(const v of [-5,5]){
      const a=lerp(s.x,s.X,k/n)+u,b=lerp(s.z,s.Z,k/n)+v,c=cellKey(a,b);if(!seen.has(c)){seen.add(c);cellPut(clearLines,a,b,s)}
    }
  }
}
const fromLine=(s,x,z)=>{const dx=s.X-s.x,dz=s.Z-s.z,t=clamp(((x-s.x)*dx+(z-s.z)*dz)/(dx*dx+dz*dz||1),0,1);return hypot(s.x+dx*t-x,s.z+dz*t-z)};
function buildStreets(){
  const t=traffic,key=(x,z)=>round(x*10)*1e5+round(z*10),count=new Map(),nodes=new Map(),edges=[],use=roads.filter(r=>'pstru'.includes(r.k));
  for(const r of use)for(let i=0;i<r.p.length;i+=2){const k=key(r.p[i],r.p[i+1]);count.set(k,(count.get(k)??0)+1)}
  const node=(x,z)=>{const k=key(x,z);if(!nodes.has(k))nodes.set(k,{x,z,edges:[],in:[],out:[],claims:[],waiting:null,rank:0});return nodes.get(k)};
  for(const r of use)for(let i=2,from=0;i<r.p.length;i+=2){
    if(count.get(key(r.p[i],r.p[i+1]))<2&&i<r.p.length-2)continue;
    const p=r.p.slice(from,i+2),e={r,p,len:pathLength(p),a:node(p[0],p[1]),b:node(p.at(-2),p.at(-1)),rank:streetRank[r.k],alive:true};
    from=i;if(e.len<.5)continue;
    e.a.edges.push(e);e.b.edges.push(e);edges.push(e);
  }
  t.edges=edges;
  // Traffic only uses streets it can leave again: no dead ends, and nothing that runs off the map.
  const outside=n=>n.x<mapWest+4||n.x>mapEast-4||n.z<mapNorth+4||n.z>mapSouth-4;
  for(const e of edges)if(outside(e.a)||outside(e.b))e.alive=false;
  const leads=(e,n)=>n.edges.some(f=>f!==e&&f.alive&&(!f.r.one||f.a===n)),fed=(e,n)=>n.edges.some(f=>f!==e&&f.alive&&(!f.r.one||f.b===n));
  for(let again=true;again;){
    again=false;
    for(const e of edges)if(e.alive&&(!leads(e,e.b)||!fed(e,e.a)||!e.r.one&&(!leads(e,e.a)||!fed(e,e.b)))){e.alive=false;again=true}
  }
  const heading=(e,n)=>{const p=e.p,i=e.a===n?0:p.length-2,j=e.a===n?2:p.length-4,l=hypot(p[j]-p[i],p[j+1]-p[i+1])||1;return [(p[j]-p[i])/l,(p[j+1]-p[i+1])/l]};
  // How far from the middle of a junction its lanes begin: past the kerb of the streets they cross.
  const setback=(e,n)=>{
    const [x,z]=heading(e,n);let d=1.5;
    for(const f of n.edges)if(f!==e){const [X,Z]=heading(f,n),s=abs(x*Z-z*X);d=max(d,n.edges.length>2?s>.3?min(13,(f.r.w/2+1.3)/s):2:x*X+z*Z>-.94?4:1.5)}
    return min(d,e.len*.46);
  };
  t.lanes=[];
  for(const e of edges){
    const plan=e.plan=lanePlan(e.r);e.A=setback(e,e.a);e.B=setback(e,e.b);
    if(!e.alive)continue;
    e.a.rank=max(e.a.rank,e.rank);e.b.rank=max(e.b.rank,e.rank);
    for(const [offs,back] of [[plan.f,false],[plan.b??[],true]])offs.forEach((off,i)=>{
      const line=offsetLine(back?flip(e.p):e.p,off),l=pathLength(line),s=l/e.len,cut=slice(line,(back?e.B:e.A)*s,l-(back?e.A:e.B)*s);if(cut.length<4)return;
      const lane=Object.assign(strand(cut,laneStep,streetSpeed[e.r.k]),{lane:true,e,index:i,lanes:offs.length,from:back?e.b:e.a,to:back?e.a:e.b,rank:e.rank,next:[],wide:'pst'.includes(e.r.k)});
      lane.from.out.push(lane);lane.to.in.push(lane);t.lanes.push(lane);
    });
  }
  t.nodes=[...nodes.values()].filter(n=>n.in.length);
  for(const n of t.nodes)for(const a of n.in){
    const all=n.out.filter(b=>b.e!==a.e).map(b=>joinLanes(a,b,n)),right=c=>c.turn>.6,left=c=>c.turn<-.6;
    // Two lanes on a one-way street: the right one goes straight or right, the left one straight or left.
    const ok=all.filter(c=>(a.lanes<2||(a.index?!right(c):!left(c)))&&(c.to.lanes<2||(right(c)?!c.to.index:left(c)?c.to.index:a.lanes<2?!c.to.index:c.to.index===a.index)));
    a.next=ok.length?ok:all.filter(c=>!c.to.index);
  }
  // A lane whose only way on was cut away takes those that lead to it with it.
  for(let n=-1;n!==t.lanes.length;){n=t.lanes.length;t.lanes=t.lanes.filter(l=>l.next.length);for(const l of t.lanes)l.next=l.next.filter(c=>c.to.next.length)}
  // ---------- Crossings, and what parked cars keep clear of
  t.crossings=[];
  for(const w of walks){
    if(w.k==='x'){const c=w.cross={want:-9,busy:-9,hold:-9,eta:9};t.crossings.push(c);markLine(w.p,4.4,c)}
    else markLine(w.p,w.k==='w'?1.95:2.7);
  }
  for(const r of roads)if(r.k==='v')markLine(r.p,3.1);
  for(const s of [...t.lanes,...t.lanes.flatMap(l=>l.next)])for(let i=0;i<s.n;i++){
    const x=s.pts[i*2],z=s.pts[i*2+1],dx=s.pts[i*2+2]-x,dz=s.pts[i*2+3]-z;
    for(const o of clearLines.get(cellKey(x,z))??noWalls){
      if(!o.cross||s.stops.some(q=>q.c===o.cross))continue;
      const ex=o.X-o.x,ez=o.Z-o.z,k=dx*ez-dz*ex;if(abs(k)<1e-6)continue;
      const q=((o.x-x)*ez-(o.z-z)*ex)/k,u=((o.x-x)*dz-(o.z-z)*dx)/k;
      if(q>=0&&q<=1&&u>=0&&u<=1)s.stops.push({s:(i+q)*s.h,c:o.cross});
    }
    if(i%2===0)cellPut(laneGrid,x,z,s.pts.subarray(i*2,i*2+2));
  }
  t.parkGrid=new Map();
  for(const e of edges)for(let d=0,n=max(1,floor(e.len/12));d<=n;d++){const [x,z]=alongLine(e.p,e.len*d/n);cellPut(t.parkGrid,x,z,e)}
  for(const a of covers)if(a.k==='k'){let x=0,z=0;for(let i=0;i<a.p.length;i+=2){x+=a.p[i]*2/a.p.length;z+=a.p[i+1]*2/a.p.length}cellPut(t.parkGrid,x,z,a)}
}
// The curve from the end of one lane to the start of another.
function joinLanes(a,b,n){
  const p=a.pts,q=b.pts,m=p.length,x=p[m-2],z=p[m-1],X=q[0],Z=q[1];
  let ux=x-p[m-4],uz=z-p[m-3],vx=q[2]-X,vz=q[3]-Z;const u=hypot(ux,uz)||1,v=hypot(vx,vz)||1,k=hypot(X-x,Z-z)*.38,line=[];
  ux/=u;uz/=u;vx/=v;vz/=v;
  for(let i=0;i<=12;i++){
    const t=i/12,s=1-t,c0=s*s*s,c1=3*s*s*t,c2=3*s*t*t,c3=t*t*t;
    line.push(c0*x+c1*(x+ux*k)+c2*(X-vx*k)+c3*X,c0*z+c1*(z+uz*k)+c2*(Z-vz*k)+c3*Z);
  }
  return Object.assign(strand(line,1.1,min(a.v[0],b.v[0])),{node:n,from:a,to:b,turn:atan2(ux*vz-uz*vx,ux*vx+uz*vz),clash:new Map()});
}
// Whether two curves of a junction may not be driven at once. The tail of a long vehicle sweeps wide in a bend.
function clash(a,b,long=false){
  if(a===b||a.from===b.from)return false;
  if(a.to===b.to)return true;
  if(!a.clash.has(b)){
    let gap=Infinity;
    for(let i=0;i<=a.n;i++)for(let j=0;j<=b.n;j++)gap=min(gap,(a.pts[i*2]-b.pts[j*2])**2+(a.pts[i*2+1]-b.pts[j*2+1])**2);
    a.clash.set(b,gap);b.clash.set(a,gap);
  }
  return a.clash.get(b)<(long&&max(abs(a.turn),abs(b.turn))>.5?15:6.4);
}

// ---------- Parked cars, put out street by street as Bruno comes near
const GONE=-50;
function boxWall(w,x,z,dx,dz,len,wide){
  const a=dx*len/2,b=dz*len/2,c=-dz*wide/2,d=dx*wide/2,p=w.poly??=new Float32Array(8);
  p[0]=x+a+c;p[1]=z+b+d;p[2]=x-a+c;p[3]=z-b+d;p[4]=x-a-c;p[5]=z-b-d;p[6]=x+a-c;p[7]=z+b-d;
  w.x=x;w.z=z;w.l=min(p[0],p[2],p[4],p[6]);w.r=max(p[0],p[2],p[4],p[6]);w.n=min(p[1],p[3],p[5],p[7]);w.s=max(p[1],p[3],p[5],p[7]);w.w=w.r-w.l;w.d=w.s-w.n;
  return w;
}
// The camera looks over cars, but stays on Bruno's side of vans and buses.
const tall=k=>k.h>2?3.1:0;
function parkCar(kind,x,z,dx,dz,gap=.95){
  const k=fleet[kind];
  for(const f of [-.42,0,.42]){
    const a=x+dx*k.len*f,b=z+dz*k.len*f;
    if(a<mapWest+3||a>mapEast-3||b<mapNorth+3||b>mapSouth-3||wetCell(a,b)||hypot(a-player.x,b-player.z)<3.2)return false;
    for(const o of clearLines.get(cellKey(a,b))??noWalls)if(fromLine(o,a,b)<o.r)return false;
    for(const w of wallsAt(a,b))if(touching(w,a,b,gap))return false;
  }
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const q of laneGrid.get(cellKey(x+u*16,z+v*16))??noWalls){
    const ax=q[0]-x,az=q[1]-z;if(abs(ax*dx+az*dz)<k.len/2+1.3&&abs(ax*-dz+az*dx)<k.w/2+1.2)return false;
  }
  for(const p of locations)if(hypot(p.x-x,p.z-z)<4.5)return false;
  const c={kind,k,x,z,dx,dz,paint:anyOf(kind===VAN?vanCoats:coats),parked:true,slot:-1,m:new T.Matrix4()};
  c.wall=boxWall({h:traffic.solid?k.h:GONE,base:elevation(x,z),cameraTop:tall(k),car:c},x,z,dx,dz,k.len,k.w);
  addWall(c.wall);setCar(c);traffic.parked.push(c);return true;
}
// Each street always gets the same cars.
const reseed=(p,n)=>trafficSeed=round(abs(p[0]*13+p[1]*7)*10)%2147480000+n;
function parkAlong(e){
  const {plan,r}=e;if(!plan.park.length||e.len<26)return;
  reseed(e.p,7);
  const busy=r.k==='t'?.72:hypot(e.p[0]-220,e.p[1]+150)<420?.68:.5,ends=r.joints.map(i=>[r.p[i*2],r.p[i*2+1]]);
  for(const side of plan.park){
    // On the left of a one-way street cars point the same way as on the right.
    const line=offsetLine(side>0?e.p:flip(e.p),plan.kerb),len=pathLength(line),[a,b]=side>0?[e.A,e.B]:[e.B,e.A],way=side<0&&r.one?-1:1;
    for(let d=a+6.5,block=odds(-.18,.18);d<len-b-6.5;d+=odds(0,.5)){
      const [x,z,dx,dz]=alongLine(line,d),roll=odds(),kind=roll<.56?CAR:roll<.95?WAGON:VAN,off=odds(-.02,.06);
      if(odds()<.12)block=odds(-.25,.2);
      const fits=odds()<busy+block&&ends.every(h=>hypot(h[0]-x,h[1]-z)>6.8);
      d+=fits&&parkCar(kind,x-dz*off,z+dx*off,dx*way,dz*way)&&kind===VAN?7.2:5.9;
    }
  }
}
function parkLot(a){
  const f=a.holes.length?null:fitBox(a.p);if(!f||f.size<90)return;
  reseed(a.p,3);
  let {a:l,b:r,c:n,d:s,cx,cz}=f;if(r-l<s-n){[l,r,n,s]=[n,s,-r,-l];[cx,cz]=[-cz,cx]}
  const busy=odds(.35,.8);
  // Rows back to back with an aisle after every second one.
  for(let v=n+2.7,row=0;v<s-2.3;v+=row++%2?5.1:11.3)for(let u=l+1.9;u<r-1.7;u+=2.75){
    if(odds()>busy)continue;
    const x=u*cx-v*cz,z=u*cz+v*cx;if(wayGap(x,z,k=>k==='f'||k==='w'||k==='s')<.9)continue;const way=odds()<.8?1:-1,dx=-cz*way,dz=cx*way;
    if([[0,0],[2.3,1],[2.3,-1],[-2.3,1],[-2.3,-1]].every(([i,j])=>insidePolygon(a.p,x+dx*i-dz*j,z+dz*i+dx*j)))parkCar(odds()<.55?CAR:WAGON,x,z,dx,dz,.8);
  }
}
// How far ahead they show. Behind the camera a few are enough: they are packed again whenever the view turns.
const parkReach=()=>({Low:150,High:420})[detailLevel()]??330, parkBehind=60;
function putOutParked(all){
  const reach=parkReach()+30,t=traffic,kept=trafficSeed;let left=all?Infinity:2;
  for(let i=floor((player.x-reach)/16);i<=floor((player.x+reach)/16)&&left;i++)for(let j=floor((player.z-reach)/16);j<=floor((player.z+reach)/16)&&left;j++){
    const list=t.parkGrid.get(i*4096+j);if(!list)continue;
    for(const e of list)if(!e.full){if(e.r)parkAlong(e);else parkLot(e);e.full=true;t.packX=Infinity;left--}
    t.parkGrid.delete(i*4096+j);
  }
  trafficSeed=kept;
}
// Put the parked cars near Bruno first in each mesh. Moving ones follow them every frame.
function packParked(){
  const t=traffic,reach=parkReach();t.packX=player.x;t.packZ=player.z;t.packYaw=state.yaw;let n=0;
  for(const k of fleet)k.still=0;
  for(const c of t.parked){
    const d=hypot(c.x-player.x,c.z-player.z);c.slot=-1;if(d>reach||d>parkBehind&&!inView(c.x,c.z)||c.k.still>=c.k.room-24)continue;
    c.slot=c.k.still++;c.m.toArray(c.k.mesh.instanceMatrix.array,c.slot*16);tint.set(c.paint).toArray(c.k.mesh.instanceColor.array,c.slot*3);
    setShade(c,n++);
  }
  t.stillShades=n;t.fresh=true;
}
// Solid and in view, or neither: events, rooms and the tour have the streets to themselves.
function setSolid(on){
  const t=traffic;if(t.solid===on)return;
  t.solid=on;t.packX=Infinity;
  for(const c of t.parked)c.wall.h=on?c.k.h:GONE;
  if(!on){for(const c of [...t.cars])dismissCar(c);for(const m of [...fleet.map(k=>k.mesh),t.shades,t.lamps,t.beams])m.visible=false}
}

// ---------- Placing a vehicle on its two axles
const spotAt=[0,0];
// A point on the chain, `d` metres ahead of the front axle.
function ahead(c,d){
  let j=c.i,s=c.s+d;const g=c.segs;
  while(s<0&&j>0)s+=g[--j].len;
  while(s>g[j].len&&j<g.length-1)s-=g[j++].len;
  const q=g[j],i=clamp(floor(s/q.h),0,q.n-1),t=s/q.h-i,p=q.pts,x=p[i*2],z=p[i*2+1];
  spotAt[0]=x+(p[i*2+2]-x)*t;spotAt[1]=z+(p[i*2+3]-z)*t;spotAt.v=q.v[t>.5?i+1:i];
}
function seat(c){
  ahead(c,0);let x=spotAt[0],z=spotAt[1];ahead(c,-c.k.wb*c.stretch);
  let dx=x-spotAt[0],dz=z-spotAt[1];const d=hypot(dx,dz)||1,m=c.fo-c.len/2;c.dx=dx/=d;c.dz=dz/=d;
  if(c.side){x-=dz*c.side;z+=dx*c.side}
  c.x=x+dx*m;c.z=z+dz*m;
}
// A vehicle's matrix from its place, heading and the ground under its wheels, plus any rocking.
function setCar(c){
  const {k,x,z,dx,dz}=c,a=k.wb/2,b=k.w*.4,f=elevation(x+dx*a,z+dz*a),r=elevation(x-dx*a,z-dz*a);
  let pitch=(f-r)/(2*a),roll=(elevation(x-dz*b,z+dx*b)-elevation(x+dz*b,z-dx*b))/(2*b);
  if(c.rock){const q=c.rock,w=q.a*Math.exp(-q.t*3.2)*sin(q.t*17);pitch+=w*q.f;roll+=w*q.s}
  if(c.lean)roll+=c.lean;
  // The axes: z forward, x to the left of it, y up.
  const zl=hypot(1,pitch),zx=dx/zl,zy=pitch/zl,zz=dz/zl,s=c.stretch??1,e=c.m.elements;
  let xx=dz,xy=-roll,xz=-dx;const dot=xx*zx+xy*zy+xz*zz;xx-=zx*dot;xy-=zy*dot;xz-=zz*dot;
  const xl=hypot(xx,xy,xz);xx/=xl;xy/=xl;xz/=xl;
  e[0]=xx;e[1]=xy;e[2]=xz;e[3]=0;e[4]=zy*xz-zz*xy;e[5]=zz*xx-zx*xz;e[6]=zx*xy-zy*xx;e[7]=0;e[8]=zx*s;e[9]=zy*s;e[10]=zz*s;e[11]=0;
  e[12]=x;e[13]=(f+r)/2+.065;e[14]=z;e[15]=1;
}
// A flat piece in the axes of a vehicle: size across, size along and place.
const flat4=new T.Matrix4(),flatAt=new T.Vector3();
function flatOn(c,w,l,h,x,y,z,stand=false){
  const e=c.m.elements,o=flat4.elements;flatAt.set(x,y,z).applyMatrix4(c.m);
  for(let i=0;i<3;i++){o[i]=e[i]*w;if(stand){o[4+i]=e[4+i]*h;o[8+i]=e[8+i]*l}else{o[4+i]=-e[8+i]*l;o[8+i]=e[4+i]}}
  o[3]=o[7]=o[11]=0;o[12]=flatAt.x;o[13]=flatAt.y;o[14]=flatAt.z;o[15]=1;return flat4;
}
const setShade=(c,n)=>flatOn(c,c.k.w*1.5,c.k.len*1.3,1,0,.02,0).toArray(traffic.shades.instanceMatrix.array,n*16);

// ---------- Coming and going
// Is this spot in front of the camera, within the picture and a margin beside it? Looking down from high up shows
// more to the sides. It goes by Bruno, 16 m ahead of it at most: after a jump the camera itself follows a frame later.
function inView(x,z){
  const dx=x-player.x-sin(state.yaw)*16,dz=z-player.z-cos(state.yaw)*16,front=-dx*sin(state.yaw)-dz*cos(state.yaw),side=abs(dx*cos(state.yaw)-dz*sin(state.yaw)),high=max(0,player.y);
  return front>=-8-high&&side<=(front+high)*max(.75,camera.aspect*.72)+9;
}
// Could the player see this spot? Buildings in between hide it, unless Bruno is up in the air.
function inSight(x,z){
  if(!inView(x,z))return false;
  const X=camera.position.x,Z=camera.position.z,dx=x-X,dz=z-Z,d=hypot(dx,dz);
  if(player.y>6)return true;
  for(let s=5;s<d-4;s+=5){
    const a=X+dx*s/d,b=Z+dz*s/d;for(const w of wallsAt(a,b))if(w.map&&w.h>5&&touching(w,a,b,.1))return false;
  }
  return true;
}
const streetReach=265;
function trafficGoal(){
  const h=state.hour,busy=h>7&&h<19?1:h<6||h>23?.32:.65;
  return round(({Low:20,High:40}[detailLevel()]??32)*busy);
}
function nearLanes(){
  const t=traffic;t.x=player.x;t.z=player.z;t.near=[];t.weight=0;
  for(const l of t.lanes){
    const m=l.n&~1;if(l.len<9||hypot(l.pts[m]-player.x,l.pts[m+1]-player.z)-l.len/2>streetReach)continue;
    t.near.push(l);t.weight+=l.share=l.len*(l.rank>3?1.5:l.rank>2?1.7:.55)/l.lanes;
  }
}
function newCar(kind,lane,s){
  const k=fleet[kind],livery=kind===BUS?anyOf(liveries):null,stretch=livery?.stretch??1;
  const c={kind,k,paint:livery?.paint??anyOf(kind===VAN?vanCoats:kind===BIKE?bikeCoats:coats),stretch,segs:[lane],i:0,s,v:0,x:0,z:0,dx:1,dz:0,w:k.w,len:k.len*stretch,fo:k.fo*stretch,
    side:kind===BIKE?.45:0,pace:kind===BIKE?odds(.42,.54):odds(.84,1.05),claims:[],waitsAt:null,wait:0,stuck:0,calm:0,shock:0,horn:0,rider:null,cells:null,m:new T.Matrix4()};
  c.wall={h:k.h,base:0,cameraTop:tall(k),car:c};route(c);seat(c);return c;
}
function placeCar(kind,first){
  const t=traffic;if(!t.near.length)return null;
  let q=odds(0,t.weight),lane=t.near[0];for(const l of t.near)if((q-=l.share)<0){lane=l;break}
  if(kind===BUS&&!lane.wide||kind===BIKE&&lane.rank>3)return null;
  const s=odds(4,lane.len-1),i=floor(s/lane.h),x=lane.pts[i*2],z=lane.pts[i*2+1],d=hypot(x-player.x,z-player.z);
  if(d>streetReach-8||d<(first?22:53)||!first&&d<streetReach-25&&inSight(x,z))return null;
  if(t.cars.some(o=>abs(o.x-x)<20&&abs(o.z-z)<20))return null;
  const c=newCar(kind,lane,s);c.v=speedHere(c)*.8;t.cars.push(c);
  if(kind===BIKE)mountRider(c);
  return c;
}
function dismissCar(c){
  if(state.bus?.c===c)leaveBus();
  const t=traffic;t.cars.splice(t.cars.indexOf(c),1);
  for(const n of c.claims)n.node.claims=n.node.claims.filter(q=>q.car!==c);
  stopWaiting(c);liftWall(c);if(c.rider)releaseRider(c);
}
const stopWaiting=c=>{if(c.waitsAt){if(c.waitsAt.waiting===c)c.waitsAt.waiting=null;c.waitsAt=null}};
// The box of a moving vehicle joins the grid of walls while Bruno or somebody else could run into it.
function liftWall(c){
  if(!c.cells)return;
  for(const k of c.cells){const l=wallGrid.get(k),i=l?l.indexOf(c.wall):-1;if(i>=0)l.splice(i,1)}
  c.cells=null;
}
function setWall(c){
  const w=boxWall(c.wall,c.x,c.z,c.dx,c.dz,c.len,c.w),n=v=>floor(v/wallCell);w.base=elevation(c.x,c.z);
  const l=n(w.l-1.5),r=n(w.r+1.5),t=n(w.n-1.5),s=n(w.s+1.5),q=c.cells;
  if(q&&q.l===l&&q.r===r&&q.t===t&&q.s===s)return;
  liftWall(c);c.cells=Object.assign([],{l,r,t,s});for(let i=l;i<=r;i++)for(let j=t;j<=s;j++)c.cells.push(i*4096+j);
  addWall(w);
}

// ---------- Driving
const speedHere=c=>{ahead(c,0);return spotAt.v*c.pace};
// Whether a long vehicle gets round a bend without touching whoever waits at the other stop lines.
function fits(kind,q){
  if(abs(q.turn)<.35)return true;
  const known=q.fits??={};if(known[kind]!==undefined)return known[kind];
  const k=fleet[kind],a={k,stretch:1,len:k.len,w:k.w,fo:k.fo,side:0,segs:[q.from,q,q.to],i:0,s:q.from.len,x:0,z:0,dx:1,dz:0},b=fleet[VAN];let ok=true;
  const waits=traffic.lanes.filter(l=>l.to===q.node&&l!==q.from&&l.len>4).map(l=>{
    const m=l.n*2,dx=l.pts[m]-l.pts[m-2],dz=l.pts[m+1]-l.pts[m-1],d=hypot(dx,dz)||1;
    return {x:l.pts[m]-dx/d*(b.len/2+.4),z:l.pts[m+1]-dz/d*(b.len/2+.4),dx:dx/d,dz:dz/d,len:b.len,w:b.w};
  });
  for(let s=0;ok&&s<q.len+k.len;s+=.9){
    a.i=0;a.s=q.from.len+s;while(a.i<2&&a.s>a.segs[a.i].len)a.s-=a.segs[a.i++].len;
    seat(a);if(waits.some(o=>boxesTouch(a,o,.15)))ok=false;
  }
  return known[kind]=ok;
}
// Keep the chain of lanes and curves long enough to look along, and drop what is behind.
function route(c){
  let left=c.segs[c.i].len-c.s;for(let j=c.i+1;j<c.segs.length;j++)left+=c.segs[j].len;
  while(left<62){
    const last=c.segs.at(-1),wide=c.kind===BUS||c.kind===VAN?last.next.filter(q=>(q.to.wide||c.kind===VAN)&&fits(c.kind,q)):last.next;let sum=0,to;
    for(const q of wide.length?wide:last.next){
      const m=q.to.n*2,w=(abs(q.turn)<.6?3:1)*(q.to.rank+1)*(hypot(q.to.pts[m]-player.x,q.to.pts[m+1]-player.z)<150?2:1)*(q.to.len<8?.3:1)*(state.bus?.c===c?busPull(q):1);
      sum+=w;if(odds(0,sum)<=w)to=q;
    }
    c.segs.push(to,to.to);left+=to.len+to.to.len;
  }
  let back=c.s;for(let j=c.i-1;j>=0;j--)back+=c.segs[j].len;
  while(c.i>0&&back-c.segs[0].len>c.len+3){back-=c.segs.shift().len;c.i--}
}
// Whether two vehicles overlap, with `gap` between them (separating axes).
function boxesTouch(a,b,gap=0){
  const x=b.x-a.x,z=b.z-a.z,A=a.len/2+gap,B=a.w/2+gap,C=b.len/2,D=b.w/2;
  if(x*x+z*z>(A+C+B+D)**2)return false;
  const c=abs(a.dx*b.dx+a.dz*b.dz),s=abs(a.dx*b.dz-a.dz*b.dx);
  return abs(x*a.dx+z*a.dz)<A+C*c+D*s&&abs(x*-a.dz+z*a.dx)<B+C*s+D*c&&abs(x*b.dx+z*b.dz)<C+A*c+B*s&&abs(x*-b.dz+z*b.dx)<D+A*s+B*c;
}
// May this vehicle drive the next curves, up to the first lane that is long enough to stop on?
function claim(c,j){
  const g=c.segs,wanted=[],rush=c.stuck>9;let room;
  for(let k=j;;k+=2){
    if(k>=g.length-1)return false;
    wanted.push(g[k]);room=g[k+1];if(room.len>c.len+2.5||wanted.length>3)break;
  }
  // Nobody waits in the middle of a junction for people on the crossing behind it.
  let clear=true;
  for(const q of [...wanted,room])for(const {s,c:x} of q.stops)if(q!==room||s<4){if(max(c.wait,c.stuck)>4)x.hold=state.time;if(x.busy>state.time-.12)clear=false}
  if(!clear)return false;
  for(const q of wanted){
    for(const o of q.node.claims)if(o.car!==c&&clash(q,o.curve,c.len>5.5||o.car.len>5.5))return false;
    // Somebody who has waited long goes first.
    const w=q.node.waiting;if(w&&w!==c&&w.stuck>6&&c.wait<w.wait&&w.next&&clash(q,w.next))return false;
  }
  for(const o of traffic.cars){
    if(o===c)continue;
    const last=o.segs[o.i];
    // Whoever is in front on the same lane goes first, or the two would wait for each other.
    if(last===g[j-1]&&(j-1>c.i||o.s>c.s)&&!o.claims.some(n=>n.node===wanted[0].node))return false;
    // Room to leave the junction again.
    if((last===room||o.segs[o.i-1]===room)&&o.v<2.5&&(last===room?o.s:room.len)-o.len+o.fo<c.len+1.6)return false;
    // Side streets let the main road go first.
    if(!rush&&last.lane&&last.to===wanted[0].node&&last.rank>g[c.i].rank&&o.v>1.5&&o.next&&!o.claims.some(n=>n.curve===o.next)
      &&(last.len-o.s)/o.v<3.4&&clash(wanted[0],o.next))return false;
  }
  for(const q of wanted){const n={node:q.node,curve:q,car:c};q.node.claims.push(n);c.claims.push(n)}
  return true;
}
const braking=3,sweep={gap:0,v:0,what:null},brunoSpot={x:0,z:0,r:.9,person:null},nearCars=[],nearFolk=[];
// The first thing in the way within `reach` metres of the front bumper.
function lookAhead(c,reach){
  const span=reach+c.len+8,half=c.w/2;sweep.gap=reach;sweep.v=0;sweep.what=null;nearCars.length=nearFolk.length=0;
  for(const o of traffic.cars){
    if(o===c)continue;const x=o.x-c.x,z=o.z-c.z;
    if(abs(x)<span&&abs(z)<span&&x*c.dx+z*c.dz>-3)nearCars.push(o);
  }
  for(const p of traffic.folk){const x=p.x-c.x,z=p.z-c.z;if(abs(x)<span&&abs(z)<span&&x*c.dx+z*c.dz>-1&&p.person!==(c.rider??0))nearFolk.push(p)}
  if(!nearCars.length&&!nearFolk.length)return;
  for(let d=.1;d<reach;d+=1.1){
    ahead(c,c.fo+d);let x=spotAt[0],z=spotAt[1];if(c.side){x-=c.dz*c.side;z+=c.dx*c.side}
    for(const o of nearCars){
      const u=x-o.x,v=z-o.z;
      if(abs(u*o.dx+v*o.dz)<o.len/2+.25&&abs(u*-o.dz+v*o.dx)<o.w/2+half+.2){sweep.gap=d;sweep.v=max(0,o.v*(o.dx*c.dx+o.dz*c.dz));sweep.what=o;return}
    }
    for(const p of nearFolk)if((x-p.x)**2+(z-p.z)**2<(half+p.r)**2){
      sweep.gap=d;sweep.what=p;if(p===brunoSpot)sweep.v=max(0,player.velX*c.dx+player.velZ*c.dz);return;
    }
  }
}
function drive(c,dt){
  const now=state.time,g=c.segs;
  c.next=null;c.brake=false;
  if(c.rider&&(c.rider.fall||c.rider.back)){c.v=c.wait=c.stuck=0;return}
  const reach=min(46,c.v*c.v/(2*braking)+c.v*.4+5);
  // Bends and speed limits ahead.
  let goal=speedHere(c),hard=false;
  for(let d=2.5;d<reach;d+=2.5){ahead(c,d);goal=min(goal,sqrt((spotAt.v*c.pace)**2+4.6*d))}
  const stopIn=d=>{goal=min(goal,sqrt(2*braking*max(0,d)))};
  // Junctions and crossings ahead. `at` is the way from the front bumper to the start of each piece.
  for(let j=c.i,at=-c.s-c.fo,held=false;j<g.length&&at<reach;at+=g[j++].len){
    const q=g[j];
    if(!q.lane&&j>c.i){
      c.next??=q;
      if(!held&&!c.claims.some(n=>n.curve===q)){
        const minor=q.node.edges.length>2&&(q.from.rank<q.node.rank||q.node.rank<2);
        if(minor)goal=min(goal,sqrt(6.8+4.4*max(0,at-1)));
        if(at>(minor?2.6:c.v*c.v/4.8+4)||!claim(c,j)){
          stopIn(at-.4);held=true;
          if(at<3&&!q.node.waiting){stopWaiting(c);q.node.waiting=c;c.waitsAt=q.node}
        }else stopWaiting(c);
      }
    }
    for(const {s,c:x} of q.stops){
      const d=at+s;if(d<-1.2||d>reach)continue;
      // People go first, but a car that has waited a while gets its turn, and so does the queue behind it.
      if(max(c.wait,c.stuck)>4)x.hold=now;
      if(d-1.7>c.v*c.v/11&&max(x.busy,x.hold>now-.4?-9:x.want)>now-.12)stopIn(d-1.9);
      else if(c.v>.8||d<1)x.eta=min(x.eta,max(0,d)/max(c.v,.6));
    }
  }
  lookAhead(c,reach);
  const o=sweep.what;
  if(o){
    goal=min(goal,sqrt(sweep.v**2+2*braking*max(0,sweep.gap-1.3)));
    if(o.person!==undefined){
      const eta=sweep.gap/max(c.v,.1);hard=true;
      if(o.person&&eta<1.2&&c.v>2)jumpAside(o.person,c);
      if(o===brunoSpot){
        // A driver takes a moment to notice, then sounds the horn. One who has long been waiting does so too.
        c.shock||=now;
        if(now-c.shock<.3)goal=max(goal,c.v);
        else if(now>c.horn&&(c.v>3.5?eta<2:c.wait>2.6)){c.horn=now+(c.v>3.5?1.6:odds(4,8));horn(c)}
      }
    }else if(c.wait>9&&now>c.horn&&odds()<.01){c.horn=now+odds(9,20);horn(c,.4)}
  }
  if(o!==brunoSpot&&now-c.shock>1)c.shock=0;
  if(c.calm>now){goal=0;hard=true}
  const was=c.v;
  c.v=goal>c.v?min(goal,c.v+dt*(c.kind===BUS?1.5:c.kind===BIKE?1.6:2.5)):max(goal,c.v-dt*(hard?8:4.6),0);
  if(c.v<.03&&goal<.05)c.v=0;
  c.brake=c.v<was-.01||c.v<.4;
  c.wait=c.v<.25?c.wait+dt:0;c.stuck=c.v<.25&&!(o&&o.person!==undefined)&&c.calm<now?c.stuck+dt:max(0,c.stuck-dt*3);
  if(!c.v)return;
  // Take the step, unless it would bring two vehicles together.
  const {i,s,x,z,dx,dz}=c;
  c.s+=c.v*dt;while(c.s>g[c.i].len&&c.i<g.length-1)c.s-=g[c.i++].len;
  seat(c);
  for(const b of traffic.cars)if(b!==c&&abs(b.x-c.x)<13&&abs(b.z-c.z)<13&&boxesTouch(c,b,.05)){
    // Two that already touch may still part.
    const kept={x:c.x,z:c.z,dx:c.dx,dz:c.dz},far=distance(c,b),hit=boxesTouch(c,b);Object.assign(c,{x,z,dx,dz});
    if(!boxesTouch(c,b,.05)||hit&&(!boxesTouch(c,b)||far<distance(c,b))){c.i=i;c.s=s;c.v=0;return}
    Object.assign(c,kept);
  }
  // Leave the junctions whose curves the rear bumper has passed.
  if(c.claims.length)c.claims=c.claims.filter(n=>{
    const j=g.indexOf(n.curve);let past=c.s+c.fo-c.len-.6;for(let q=c.i-1;q>j;q--)past+=g[q].len;
    if(j>=c.i||j>=0&&past<0)return true;
    n.node.claims.splice(n.node.claims.indexOf(n),1);return false;
  });
  route(c);
}
function horn(c,k=1){
  const d=distance(c,player),g=.07*k*clamp(1.25-d/70,.15,1);if(d>70)return;
  if(c.kind===BIKE){note(1320,.4,0,'sine',g);return}
  const f=c.kind===BUS?233:c.kind===VAN?311:370+c.pace*60;note(f,.34,0,'square',g*.6);note(f*1.26,.34,.01,'square',g*.5);
}
// Rock a car on its springs. A parked one sets off its alarm, for a few chirps.
function rockCar(c,power,nx=1,nz=0){
  c.rock={t:0,a:clamp(power*.011,.03,.2),f:nx*c.dx+nz*c.dz,s:nx*c.dz-nz*c.dx};traffic.shaken.add(c);
  if(power<5||c.kind===BIKE||c.alarm>state.time)return;
  c.alarm=state.time+(c.parked?2.6:1.1);
  if(c.parked)for(let i=0;i<4;i++){note(1245,.1,.12+i*.5,'square',.028);note(932,.1,.3+i*.5,'square',.028)}
}
// The vehicle that Bruno meets when he moves by (vx,vz).
function carInWay(x,z,vx,vz,r){
  const l=hypot(vx,vz)||1;
  for(let d=.1;d<1.2;d+=.35)for(const w of wallsAt(x+vx/l*d,z+vz/l*d))if(w.car&&w.h>0&&touching(w,x+vx/l*d,z+vz/l*d,r))return w.car;
  return null;
}

// ---------- Bruno and moving vehicles
function meetTraffic(){
  const t=traffic,r=radii[state.mode];
  if(player.fall&&player.fall.phase!==1||state.bus)return;
  for(const c of t.cars){
    const x=player.x-c.x,z=player.z-c.z,far=c.len/2+3;if(abs(x)>far||abs(z)>far||c.kind===BIKE)continue;
    // Bruno in the axes of the vehicle, and the nearest side of its box.
    const a=x*c.dx+z*c.dz,b=x*-c.dz+z*c.dx,over=player.y>c.k.h-.15;
    let u=a-clamp(a,-c.len/2,c.len/2),v=b-clamp(b,-c.w/2,c.w/2),d=hypot(u,v);
    if(d){u/=d;v/=d}else{const e=c.len/2-abs(a),f=c.w/2-abs(b);if(e<f)u=Math.sign(a)||1;else v=Math.sign(b)||1;d=-min(e,f)}
    const nx=u*c.dx-v*c.dz,nz=u*c.dz+v*c.dx,push=c.v*u,closing=push-player.velX*nx-player.velZ*nz;
    if(d>0&&d<1.35+r&&!over&&!player.fall&&c.v>5&&hypot(c.v*c.dx-player.velX,c.v*c.dz-player.velZ)>9)t.brush??={c,at:state.time};
    if(d>=r||over)continue;
    if(player.fall){
      // Already down: a car that can't stop in time bumps him along.
      if(push>1.5){Object.assign(player.fall,{phase:0,t:0,vx:c.dx*c.v*.8,vz:c.dz*c.v*.8,vy:3.4,spin:5});c.calm=state.time+2.5;c.v*=.2}
      continue;
    }
    if(push>2.4&&closing>2.4){
      const e=clamp(closing,3,24);t.brush=null;t.hits++;
      throwBruno(c.dx*c.v*.95+nx*3.2,4.4+e*.36,c.dz*c.v*.95+nz*3.2,4+e*.32);
      thud(13);shake(.32);scatter(player.x,1.2,player.z,c.dx*c.v,c.dz*c.v,9);rockCar(c,e,-nx,-nz);
      c.calm=state.time+3.2;c.v*=.3;c.alarm=state.time+3.4;speak(c,'driver',1);return;
    }
    // Too slow to knock him over: Bruno is nudged aside.
    const X=player.x+nx*(r-d+.02),Z=player.z+nz*(r-d+.02);
    if(!isBlocked(X,Z,r*.8,player.y+.4)){player.x=X;player.z=Z}
  }
  // A car that brushed past him at speed without touching him.
  if(t.brush&&state.time-t.brush.at>.55){
    const {c}=t.brush;t.brush=null;
    if(!player.fall&&state.time-t.missed>25){t.missed=state.time;reward('miss');horn(c,.6)}
  }
}

// ---------- Every frame
const tailLight=new T.Color('#ff2a1c'),tailDim=new T.Color('#8f1512'),headLight=new T.Color('#fff4d2'),amber=new T.Color('#ffa51f');
function moveTraffic(dt){
  const t=traffic,on=!t.off&&!crowd.off&&!state.activity;
  if(!t.lanes){if(!on)return;buildStreets()}
  setSolid(on);if(!on){t.empty=true;return}
  const jumped=hypot(player.x-t.x,player.z-t.z),fresh=jumped>90||t.empty&&prefs.motion;t.empty=!prefs.motion;
  if(jumped>24)nearLanes();
  // After an event or a jump across the map the streets around Bruno fill at once.
  if(fresh)for(const c of [...t.cars])if(distance(c,player)>streetReach)dismissCar(c);
  putOutParked(fresh);
  if(hypot(player.x-t.packX,player.z-t.packZ)>14||abs(sin((state.yaw-t.packYaw)/2))>.05)packParked();
  const moved=dt&&!(hypot(player.x-t.px,player.z-t.pz)>8);
  player.velX=moved?(player.x-t.px)/dt:0;player.velZ=moved?(player.z-t.pz)/dt:0;
  // With motion off the streets hold parked cars only.
  if(!prefs.motion)for(const c of [...t.cars])dismissCar(c);
  else if(dt||fresh){
    if(fresh||(t.spawn-=dt)<0){t.spawn=.12;manageCars(fresh)}
    // Who is on the streets: people on foot and Bruno, unless he is in the air.
    t.folk.length=0;
    for(const p of people)if(p.shown&&(!p.cycle||p.fall||p.back)){const s=p.spot??={person:p,r:.5,x:0,z:0};s.x=p.x;s.z=p.z;t.folk.push(s)}
    if(player.fall?player.fall.h<2.6:player.y<2.4&&state.mode!==3){brunoSpot.x=player.x;brunoSpot.z=player.z;brunoSpot.r=radii[state.mode]+.32;t.folk.push(brunoSpot)}
    // Bruno asks to cross like anybody else: at the kerb or on the stripes of a crossing.
    for(const c of t.crossings)c.eta=9;
    if(t.folk.at(-1)===brunoSpot)for(const s of clearLines.get(cellKey(player.x,player.z))??noWalls)if(s.cross&&fromLine(s,player.x,player.z)<2.3)s.cross.want=state.time;
    for(let k=0,n=Math.ceil(dt*32);k<n;k++)for(const c of t.cars)drive(c,dt/n);
    if(dt)meetTraffic();
  }
  t.px=player.x;t.pz=player.z;
  drawTraffic(dt);
}
function manageCars(fresh){
  const t=traffic,goal=trafficGoal(),count=k=>t.cars.filter(c=>c.kind===k).length;
  for(const c of [...t.cars]){
    const d=distance(c,player),spare=t.cars.length>goal;
    if(d>streetReach+25||(d>streetReach-30||spare&&d>60||c.stuck>14&&d>25)&&!inSight(c.x,c.z)||c.stuck>45&&d>70||c.stuck>25&&d>25&&!c.segs[c.i].lane)dismissCar(c);
  }
  for(let n=fresh?goal*14:3;n>0&&t.cars.length<goal;n--){
    const q=odds();
    placeCar(q<.4&&count(BIKE)<round(goal*.14)?BIKE:q<.52&&count(BUS)<max(2,goal*.1)?BUS:q<.62?VAN:q<.85?CAR:WAGON,fresh);
  }
}
function drawTraffic(dt){
  const t=traffic,now=state.time,night=state.hour<6.4||state.hour>=18.6,blink=floor(now*4)%2;
  let shades=t.stillShades,lamps=0,beams=0;
  const light=(c,color,end)=>{
    const [x,y]=c.k.lamp,z=end>0?c.k.len/2-.02:-c.k.len/2+.05;
    for(const s of [-1,1])if(lamps<t.lamps.instanceMatrix.count){
      flatOn(c,.36,.09,.15,s*x,y+.1,z,true).toArray(t.lamps.instanceMatrix.array,lamps*16);color.toArray(t.lamps.instanceColor.array,lamps++*3);
    }
  };
  for(const k of fleet)k.used=k.still;
  for(const c of t.shaken){
    if(c.rock&&(c.rock.t+=dt)>2)c.rock=null;
    if(c.parked){
      setCar(c);
      if(c.slot>=0){c.m.toArray(c.k.mesh.instanceMatrix.array,c.slot*16);t.fresh=true}
      if(c.alarm>now&&blink){light(c,amber,1);light(c,amber,-1)}
    }
    if(!c.rock&&!(c.alarm>now))t.shaken.delete(c);
  }
  for(const c of t.cars){
    if(c.rider){const down=c.rider.fall||c.rider.back;c.lean=lerp(c.lean??0,down?1.45:0,1-Math.exp(-dt*(down?9:5)))}
    setCar(c);if(distance(c,player)<46)setWall(c);else liftWall(c);
    const k=c.k;if(k.used>=k.room)continue;
    c.m.toArray(k.mesh.instanceMatrix.array,k.used*16);tint.set(c.paint).toArray(k.mesh.instanceColor.array,k.used++*3);
    setShade(c,shades++);
    if(c.kind===BIKE)continue;
    if(c.alarm>now){if(blink){light(c,amber,1);light(c,amber,-1)}}
    else{if(night)light(c,headLight,1);if(c.brake||night)light(c,c.brake?tailLight:tailDim,-1)}
    if(night&&beams<48)flatOn(c,4.4,9,1,0,.06,k.len/2+4.4/c.stretch).toArray(t.beams.instanceMatrix.array,beams++*16);
  }
  // Upload the moving vehicles, and the parked ones when they have changed.
  const send=(a,size,from,n)=>{a.clearUpdateRanges();a.addUpdateRange(from*size,(n-from)*size);a.needsUpdate=true};
  for(const k of fleet){
    const m=k.mesh,from=t.fresh?0:k.still;m.count=k.used;m.visible=k.used>0;
    if(k.used>from){send(m.instanceMatrix,16,from,k.used);send(m.instanceColor,3,from,k.used)}
  }
  const show=(m,n,from=0)=>{m.count=n;m.visible=n>0;if(n>from){send(m.instanceMatrix,16,from,n);if(m.instanceColor)send(m.instanceColor,3,from,n)}};
  show(t.shades,shades,t.fresh?0:t.stillShades);show(t.lamps,lamps);show(t.beams,beams);t.fresh=false;
}
buildFleet();
