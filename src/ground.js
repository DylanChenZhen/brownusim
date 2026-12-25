// The ground, streets, paths and lawns of the map, in square chunks.
const chunkSize=160, chunks=new Map();
// Each chunk collects triangles per surface. finishChunks() makes one mesh of each surface that draws the chunks in
// view with a single call, so even the whole city takes few.
function chunkAt(x,z){
  const i=floor((x-mapWest)/chunkSize),j=floor((z-mapNorth)/chunkSize),k=i+j*64;
  if(!chunks.has(k))chunks.set(k,{x:mapWest+(i+.5)*chunkSize,z:mapNorth+(j+.5)*chunkSize,sets:new Map()});
  return chunks.get(k);
}
function surface(chunk,name){
  if(!chunk.sets.has(name)){
    const set={pos:[],nor:[],uv:[],col:[],index:[]};chunk.sets.set(name,set);
    // Rails, brackets and steps are too small to see from afar: they have a surface of their own. So do bands, corner
    // stones and the porches of nameless houses, which show as far as the doors do.
    if(name==='roof'||name==='door'||name==='trim')set.fine=surface(chunk,'fine');
    if(name==='roof')set.trim=surface(chunk,'trim');
  }
  return chunk.sets.get(name);
}
const turfTint=new T.Color(), paveTint=new T.Color('#cfc3b1');
const landMat=persistent('#ffffff',{map:turf,vertexColors:true});
// Streets and plain paths share one material and take their colours from the vertices.
const streetMat=persistent('#ffffff',{vertexColors:true,flatShading:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
const walkMat=persistent('#ffffff',{map:pavers,flatShading:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3});
// Bricks laid in a herringbone, askew to the streets: 16 by 16 half bricks to a sheet, of the size of the other pavers.
const herringbone=texture(512,512,(c,w)=>{
  const r=penRandom(1901),n=16,u=w/n;c.fillStyle='#b5684d';c.fillRect(0,0,w,w);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=(i-j+n)%4;if(k!==0&&k!==3)continue;
    // One brick lies along the row, the other stands across it. Those at the edge go on at the far side.
    const [l,h]=k?[1,2]:[2,1],t=r(),tone=t<.24?'rgba(60,20,24,'+(.1+r()*.16)+')':t>.8?'rgba(255,214,170,'+(.1+r()*.12)+')':null;
    for(const X of [i,i-n])for(const Y of [j,j-n]){
      if(tone){c.fillStyle=tone;c.fillRect(X*u,Y*u,l*u,h*u)}
      c.lineWidth=2.4;c.strokeStyle='#874a3b';c.strokeRect(X*u,Y*u,l*u,h*u);
    }
  }
},true);
herringbone.rotation=PI/4;
const courtMat=persistent('#ffffff',{map:herringbone,flatShading:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4});
// How paved the ground is at each of its corners, in the order of the finished mesh.
let landMix;
// Downtown and the riverbank are paved between the buildings; the hill is green.
const paved=(x,z)=>smooth(clamp((-425-x+z*.16)/40,0,1));
const smooth=t=>t*t*(3-2*t);
const landCorner=(set,x,z)=>{
  groundNormal(x,z,groundCell,slopeV);
  set.pos.push(x,elevation(x,z),z);set.nor.push(slopeV.x,slopeV.y,slopeV.z);set.uv.push(x/9,-z/9);set.col.push(paved(x,z),0,0);
};
function buildLand(){
  const n=chunkSize/groundCell;
  for(let cz=0;cz*n<groundZ-1;cz++)for(let cx=0;cx*n<groundX-1;cx++){
    const w=min(n,groundX-1-cx*n),h=min(n,groundZ-1-cz*n),x=mapWest+cx*chunkSize,z=mapNorth+cz*chunkSize;
    const set=surface(chunkAt(x+1,z+1),'land');
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)landCorner(set,x+i*groundCell,z+j*groundCell);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      if(wetCells[(cz*n+j)*groundX+cx*n+i])continue;
      const a=j*(w+1)+i,b=a+1,c=a+w+1,d=c+1;set.index.push(a,c,b,b,c,d);
    }
  }
}
// What is left of the squares at the river's edge once the water is cut out.
const dryParts=[];
function buildShore(){
  const l=mapWest-1700,r=mapEast+1700,n=mapNorth-1700,s=mapSouth+1700,parts=dryParts;
  triangles([l,n,r,n,r,s,l,s],[riverOutline],t=>{const p=t.flat();parts.push({p,l:min(p[0],p[2],p[4]),r:max(p[0],p[2],p[4]),n:min(p[1],p[3],p[5]),s:max(p[1],p[3],p[5])})});
  for(let j=0;j<groundZ-1;j++)for(let i=0;i<groundX-1;i++){
    if(wetCells[j*groundX+i]!==2)continue;
    const x=mapWest+i*groundCell,z=mapNorth+j*groundCell,set=surface(chunkAt(x+1,z+1),'land');
    for(const t of parts)if(t.l<x+groundCell&&t.r>x&&t.n<z+groundCell&&t.s>z)
      inCell(t.p,x,z,q=>fan(q,(x,z)=>{set.index.push(set.pos.length/3);landCorner(set,x,z)}));
  }
}
// An upright strip of stone between two points, from the ground's edge down to `low(t)`.
function stoneFace(ax,az,bx,bz,top,low){
  const set=surface(chunkAt((ax+bx)/2,(az+bz)/2),'quay'),d=hypot(bx-ax,bz-az),u=(ax*(bx-ax)+az*(bz-az))/d;
  const y1=beyond(ax,az)+top,y2=beyond(bx,bz)+top,q=[[ax,y1,az,u],[ax,low(0),az,u],[bx,low(1),bz,u+d],[bx,y2,bz,u+d]];
  for(const i of [0,1,2,0,2,3]){set.pos.push(q[i][0],q[i][1],q[i][2]);set.uv.push(q[i][3]/4,q[i][1]/3)}
}
function layQuays(){
  const p=riverOutline,n=p.length,bed=riverLevel-.7,edge=[...p,p[0],p[1]];
  // These faces look out over the water.
  for(let i=0;i<n;i+=2){
    const x=p[i],z=p[i+1],X=p[(i+2)%n],Z=p[(i+3)%n],k=max(x,X)<mapWest||min(z,Z)>mapSouth?1:Math.ceil(hypot(X-x,Z-z)/2.5);
    // Far outside the map one tall piece will do.
    for(let j=0;j<k;j++)stoneFace(lerp(x,X,j/k),lerp(z,Z,j/k),lerp(x,X,(j+1)/k),lerp(z,Z,(j+1)/k),.04,()=>bed);
  }
  ribbon(edge,1.5,'street','#c4b9a6',.035,-.7);
  for(const d of decks){
    const at=(a,b)=>[d.x+d.ux*a-d.uz*b,d.z+d.uz*a+d.ux*b];
    drape([...at(0,d.left),...at(d.l,d.left),...at(d.l,d.right),...at(0,d.right)],'street','#bfb4a2',.028);
    // Stone arches carry it.
    const spans=max(1,round((d.l-3)/15)),steps=spans*14;
    const arch=t=>{const u=(clamp((t*d.l-1.6)/(d.l-3.2),0,.99999)*spans%1-.5)/.44;return abs(u)>=1?bed:sqrt(1-u*u)};
    for(let i=0;i<steps;i++){
      const s=i/steps,t=(i+1)/steps,low=(side,s,t)=>k=>{
        const f=lerp(s,t,k),v=arch(f),[x,z]=at(f*d.l,side);
        return v===bed?bed:lerp(riverLevel+.5,elevation(x,z)-.75,v);
      };
      stoneFace(...at(s*d.l,d.right),...at(t*d.l,d.right),.05,low(d.right,s,t));
      stoneFace(...at(t*d.l,d.left),...at(s*d.l,d.left),.05,low(d.left,t,s));
    }
  }
}
function tintLand(color){
  turfTint.set(color);
  const c=cityParts.get('land').mesh.geometry.attributes.color;
  landMix.forEach((k,i)=>c.setXYZ(i,lerp(turfTint.r,paveTint.r,k),lerp(turfTint.g,paveTint.g,k),lerp(turfTint.b,paveTint.b,k)));
  c.needsUpdate=true;
}
// Keep the part of a convex polygon where a*x+b*z<=c.
function clipBy(p,a,b,c){
  const out=[];
  for(let i=0,n=p.length;i<n;i+=2){
    const x=p[i],z=p[i+1],X=p[(i+2)%n],Z=p[(i+3)%n],d=a*x+b*z-c,D=a*X+b*Z-c;
    if(d<=0)out.push(x,z);
    if(d<0&&D>0||d>0&&D<0){const t=d/(d-D);out.push(x+(X-x)*t,z+(Z-z)*t)}
  }
  return out;
}
// The parts of a convex polygon on the two triangles of one ground square.
function inCell(p,x,z,emit){
  const c=groundCell;let q=clipBy(clipBy(clipBy(clipBy(p,-1,0,-x),1,0,x+c),0,-1,-z),0,1,z+c);
  if(q.length<6)return;
  emit(clipBy(q,1,1,x+z+c));emit(clipBy(q,-1,-1,-(x+z+c)));
}
// Cut a convex polygon into triangles that face up.
function fan(p,put){
  const k=p.length;if(k<6)return;
  let area=0;for(let i=0;i<k;i+=2)area+=p[i]*p[(i+3)%k]-p[(i+2)%k]*p[i+1];
  if(abs(area)<.004)return;
  for(let i=2;i<k-2;i+=2)for(const q of area>0?[0,i+2,i]:[0,i,i+2])put(p[q],p[q+1]);
}
// Lay a convex polygon on the ground, cut along the ground's own triangles so that it neither floats nor sinks.
const drapeTint=new T.Color();
function drape(poly,name,color,lift,unit=2.7){
  let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
  for(let i=0;i<poly.length;i+=2){l=min(l,poly[i]);r=max(r,poly[i]);n=min(n,poly[i+1]);s=max(s,poly[i+1])}
  l=max(l,mapWest);r=min(r,mapEast);n=max(n,mapNorth);s=min(s,mapSouth);if(l>=r||n>=s)return;
  const set=surface(chunkAt((l+r)/2,(n+s)/2),name),c=groundCell;
  if(color)drapeTint.set(color);
  const put=(x,z)=>{
    set.pos.push(x,elevation(x,z)+lift,z);
    if(color)set.col.push(drapeTint.r,drapeTint.g,drapeTint.b);else set.uv.push(x/unit,-z/unit);
  },emit=p=>fan(p,put);
  for(let i=floor((l-mapWest)/c);i<=floor((r-mapWest-1e-4)/c);i++){
    const x=mapWest+i*c;let col=poly;
    if(l<=x)col=clipBy(col,-1,0,-x);if(r>=x+c)col=clipBy(col,1,0,x+c);
    if(col.length<6)continue;
    for(let j=floor((n-mapNorth)/c);j<=floor((s-mapNorth-1e-4)/c);j++){
      const z=mapNorth+j*c;let q=col;
      if(n<=z)q=clipBy(q,0,-1,-z);if(s>=z+c)q=clipBy(q,0,1,z+c);
      if(q.length<6)continue;
      emit(clipBy(q,1,1,x+z+c));emit(clipBy(q,-1,-1,-(x+z+c)));
    }
  }
}
// A strip along a line, with mitred corners.
function ribbon(p,w,name,color,lift,side=0){
  const n=p.length/2,L=[],R=[];
  for(let i=0;i<n;i++){
    const a=max(0,i-1),b=min(n-1,i+1);
    let dx=p[i*2]-p[a*2],dz=p[i*2+1]-p[a*2+1],ex=p[b*2]-p[i*2],ez=p[b*2+1]-p[i*2+1];
    const d=hypot(dx,dz),e=hypot(ex,ez);
    if(d<1e-4){dx=ex;dz=ez}else{dx/=d;dz/=d}
    if(e<1e-4){ex=dx;ez=dz}else{ex/=e;ez/=e}
    if(d<1e-4){dx=ex;dz=ez}
    let mx=-(dz+ez),mz=dx+ex;const m=hypot(mx,mz)||1;mx/=m;mz/=m;
    const k=min(2,1/max(.35,abs(mx*-dz+mz*dx)));
    L.push(p[i*2]+mx*(side+w/2)*k,p[i*2+1]+mz*(side+w/2)*k);R.push(p[i*2]+mx*(side-w/2)*k,p[i*2+1]+mz*(side-w/2)*k);
  }
  for(let i=0;i<n-1;i++)drape([L[i*2],L[i*2+1],L[i*2+2],L[i*2+3],R[i*2+2],R[i*2+3],R[i*2],R[i*2+1]],name,color,lift);
}
function triangles(p,holes,each){
  const ring=q=>{const o=[];for(let i=0;i<q.length;i+=2)o.push(new T.Vector2(q[i],q[i+1]));return o};
  const rings=[ring(p),...holes.map(ring)],all=rings.flat();
  for(const f of T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)))each(f.map(i=>[all[i].x,all[i].y]));
}
// The part of a line between two distances from its start.
function slice(p,from,to){
  const out=[];let at=0;
  for(let i=0;i<p.length-2;i+=2){
    const l=hypot(p[i+2]-p[i],p[i+3]-p[i+1]),a=(from-at)/l,b=(to-at)/l;at+=l;
    if(b<=0||a>=1)continue;
    const put=t=>out.push(lerp(p[i],p[i+2],t),lerp(p[i+1],p[i+3],t));
    if(!out.length)put(max(0,a));put(min(1,b));
  }
  return out;
}
const pathLength=p=>{let l=0;for(let i=0;i<p.length-2;i+=2)l+=hypot(p[i+2]-p[i],p[i+3]-p[i+1]);return l};
const roads=[], walks=[], covers=[], waters=[];
const onCampus=(x,z)=>x>-118&&x<292&&z>-360&&z<262;
function readMap(){
  for(const [k,w,p,name,one,bridge,joints] of campusData.roads)roads.push({k,w:w/10,p:unpack(p),name:name||'',one,bridge,joints});
  for(const [k,w,packed,brick,through] of campusData.paths){const p=unpack(packed);if(libraryWalk(p))walks.push({k,w:w/10,p,brick,through})} // `through`: see passages.js.
  for(const [k,p,holes,name] of campusData.areas)(k==='w'?waters:covers).push({k,p:unpack(p),holes:(holes||[]).map(unpack),name:name||''});
}
function layStreets(){
  gridWays();
  const colors={g:'#a3b162',p:'#8fac62',t:'#b8604b',k:'#96908c',f:'#94a65a',b:'#94a65a',z:'#d6c4a6'};
  for(const a of covers){
    // On the green hill, lawns are the ground itself.
    const own=ownTurf(a.p);if(!own&&'gfb'.includes(a.k)&&paved(a.p[0],a.p[1])<.02)continue;
    triangles(a.p,a.holes,t=>drape(t.flat(),a.skin||(a.k==='z'?'walk':'street'),a.k==='z'?null:own||colors[a.k],a.lift??(a.k==='p'?.03:.02)));
  }
  pavePassages();
  for(const w of walks){
    if(w.k==='x')continue;
    const brick=w.k==='f'&&onCampus(w.p[0],w.p[1]);
    if(brick)ribbon(w.p,w.w+.3,'street','#cdaf91',.034);
    ribbon(w.p,w.w,brick?'walk':'street',brick?null:w.k==='w'?'#d4c5ac':w.k==='s'?'#c9bda8':'#cdbb9c',brick?.05:.045);
  }
  for(const r of roads)if(r.k==='v')ribbon(r.p,r.w,'street','#7c7a7b',.05);
  for(const r of roads){
    if(r.k==='v')continue;
    ribbon(r.p,r.w,'street','#6b6664',.062);
    if(!'pst'.includes(r.k))continue;
    // Centre dashes, clear of the junctions.
    const l=pathLength(r.p),stops=[];let at=0;
    for(let i=0;i<r.p.length/2;i++){if(i)at+=hypot(r.p[i*2]-r.p[i*2-2],r.p[i*2+1]-r.p[i*2-1]);if(r.joints.includes(i))stops.push(at)}
    for(let d=3;d<l-3;d+=7)if(stops.every(s=>abs(s-d-1.5)>11))ribbon(slice(r.p,d,d+3),.13,'street','#eed49a',.078);
  }
  // A crossing is painted on the roadway alone. From there to the walk, across the verge, it is paved like the walk.
  const onStreet=(x,z,least)=>(wayGrid.get(floor(x/16)*4096+floor(z/16))??noWalls).some(s=>typeof s[5]==='object'&&segmentGap(x,z,s)<least);
  for(const w of walks)if(w.k==='x'){
    const l=pathLength(w.p),at=d=>slice(w.p,d,d+.05);let from=null;
    for(let d=.2;d<l;d+=.3){
      const [x,z]=at(d),off=!onStreet(x,z,.1),last=d+.3>=l;
      if(off&&from===null)from=max(0,d-.3);
      if(from!==null&&(!off||last)){const to=off?l:d;if(to-from>.35)ribbon(slice(w.p,from,to),2.4,'street','#c9bda8',.05);from=null}
    }
    for(let d=.4;d<l-.3;d+=1.15){const [x,z]=at(d+.27);if(onStreet(x,z,-.3))ribbon(slice(w.p,d,min(l,d+.55)),3,'street','#efe5d2',.08)}
  }
}
const quayMat=persistent('#d9cbb4',{flatShading:true,map:brickwork('#a89a86','#7f7466',4,7,.2)});
const waterMat=persistent('#8fb0bf',{emissive:'#16262e'});
function layWater(){
  for(const w of waters){
    const pos=[],y=w.name==='Providence River'?riverLevel:elevation(w.p[0],w.p[1])+.06;
    triangles(w.p,w.holes,t=>{
      const [a,b,c]=t,up=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0;
      for(const [x,z] of up?[a,b,c]:[a,c,b])pos.push(x,y,z);
    });
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
    scene.add(new T.Mesh(geo,w.name==='Providence River'?riverWater:waterMat));
  }
}
const cityParts=new Map(), cityShadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
function finishChunks(){
  const mats={land:landMat,street:streetMat,walk:walkMat,court:courtMat,quay:quayMat,brick:brickWall,clap:clapWall,office:officeWall,roof:roofMat,door:doorMat,trim:roofMat,fine:doorMat,fence:fenceMat,iron:ironMat,hall:hallMat},parts=new Map();
  for(const c of chunks.values()){
    for(const [name,set] of c.sets){if(!(name==='land'?set.index:set.pos).length)continue;if(!parts.has(name))parts.set(name,[]);parts.get(name).push([c,set])}
    c.sets.clear();
  }
  landMix=parts.get('land').flatMap(([,set])=>set.col.filter((v,i)=>i%3===0));
  for(const [name,list] of parts)cityPart(name,mats[name],list);
}
function cityPart(name,mat,list){
  const total=k=>list.reduce((n,[,set])=>n+set[k].length,0),m=new T.BatchedMesh(list.length,total('pos')/3,total('index'),mat);
  m.sortObjects=m.frustumCulled=m.matrixAutoUpdate=false;
  // three.js r170 looks for this name to tell whether the colours changed. Undefined would mean yes, every frame.
  m.colorTexture=null;
  // The ground goes last: what stands on it hides much of it, and hidden points are not painted.
  if(name==='land'||name==='street'||name==='walk'||name==='court')m.renderOrder=.5;
  m.receiveShadow=name!=='grove';m.castShadow=!['land','street','walk','court','door','fine','fence','iron','grove'].includes(name);m.customDepthMaterial=cityShadow;
  const spots=list.map(([chunk,{pos,nor,uv,col,index,...more}])=>{
    const geo=new T.BufferGeometry();
    for(const [key,data,size] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3],...hallParts.map(([k,n])=>[k,more[k]??[],n])])if(data.length)geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
    if(index.length)geo.setIndex(index);
    // Its sphere from its box: quicker than three.js's exact one.
    let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,n=Infinity,f=-Infinity;
    for(let i=0;i<pos.length;i+=3){const x=pos[i],y=pos[i+1],z=pos[i+2];if(x<l)l=x;if(x>r)r=x;if(y<b)b=y;if(y>t)t=y;if(z<n)n=z;if(z>f)f=z}
    geo.boundingSphere=new T.Sphere(V((l+r)/2,(b+t)/2,(n+f)/2),hypot(r-l,t-b,f-n)/2);
    return {chunk,id:m.addInstance(m.addGeometry(geo))};
  });
  scene.add(m);cityParts.set(name,{mesh:m,spots});
}
// Show the chunks up to `end`, where the haze hides them; streets and small things only for a share of `range`, where they
// are too small to miss. Beyond `near` the trees are simple shapes (see plantGroves).
function showChunks(x,z,near,range,end,y){
  // Streets and walks show farthest from above. three.js skips the chunks outside the view.
  const high=clamp(y/45,0,1),share={street:lerp(.6,.9,high),walk:lerp(.3,.5,high),court:lerp(.3,.5,high),quay:.7,door:.3,trim:.3,fine:.055,fence:.25,iron:.4};
  for(const c of chunks.values())c.far=hypot(max(0,abs(c.x-x)-chunkSize/2),max(0,abs(c.z-z)-chunkSize/2));
  for(const [name,{mesh,spots}] of cityParts){
    const reach=min(end,range*(share[name]??1));
    for(const {chunk,id} of spots)mesh.setVisibleAt(id,chunk.far<reach&&(name!=='grove'||chunk.far>=near));
  }
}
