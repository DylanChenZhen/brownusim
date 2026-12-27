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
      if(wetCells[(cz*n+j)*groundX+cx*n+i]||dugCells.has((cz*n+j)*groundX+cx*n+i))continue;
      const a=j*(w+1)+i,b=a+1,c=a+w+1,d=c+1;set.index.push(a,c,b,b,c,d);
    }
  }
}
// What is left of the squares at the river's edge once the water is cut out.
const dryParts=[];
function buildShore(){
  const l=mapWest-1700,r=mapEast+1700,n=mapNorth-1700,s=mapSouth+1700,parts=dryParts;
  triangles([l,n,r,n,r,s,l,s],[riverOutline,...pitHoles],t=>{const p=t.flat();parts.push({p,l:min(p[0],p[2],p[4]),r:max(p[0],p[2],p[4]),n:min(p[1],p[3],p[5]),s:max(p[1],p[3],p[5])})});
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
    drape([...at(0,d.left),...at(d.l,d.left),...at(d.l,d.right),...at(0,d.right)],d.brick?'walk':'street',d.brick?null:'#bfb4a2',.028);
    // Stone arches carry it.
    const spans=max(1,round((d.l-3)/15)),steps=spans*14;
    const arch=t=>{const u=(clamp((t*d.l-1.6)/(d.l-3.2),0,.99999)*spans%1-.5)/.44;return abs(u)>=1?bed:sqrt(1-u*u)};
    for(let i=0;i<steps;i++){
      const s=i/steps,t=(i+1)/steps,low=(side,s,t)=>k=>{
        const f=lerp(s,t,k),v=arch(f),[x,z]=at(f*d.l,side);
        return v===bed?bed:lerp(riverLevel+.5,elevation(x,z)-.75,v);
      };
      if(d.brick){brickArch(at,d,s,t,low);continue}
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
  const b=cityParts.get('bank').mesh.geometry.attributes.color;for(let i=0;i<b.count;i++)b.setXYZ(i,turfTint.r,turfTint.g,turfTint.b);b.needsUpdate=true;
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
// What the map has and nobody sees there. The garages below 100 Westminster Street, 121 and 155 South Main Street, the Textron
// building, the railway station, Avalon at Center Place and Station Row are underground: their outlines are no open lots.
const buriedLots=[[-640,104],[-325,225],[-317,271],[-494,96],[-767,-389],[-732,-312],[-677,-552]];
// West of the Nelson Fitness Center the green runs on to Hope Street: Lot 2, its drive and the walks to its bays are left out.
// (The lot is real. An empty `lot`, `ways` and `lawn` here bring it back; the trees of plantNelsonLawn() and its openLawns box make way for it.)
const nelsonLawn={lot:[[417,-460]],ways:['v382.9,-489.8','v409.5,-478','f436.4,-484.7','f435.6,-467.3','f415.3,-492.2'],
  lawn:[396.8,-480.6,407.8,-488.8,433.2,-483.4,433,-467,435.6,-449.5,432,-447.8,433.1,-445,413.8,-437]};
// The plaza east of 85 Waterman Street, round Maya Lin's water table: one floor of grey concrete in place of the map's walks round
// the table, and the walks and the hedge from the street to the terrace at the north door (see terraceList in stairs.js and watermanEast()).
const watermanPlaza={ways:['s137.7,-72.3','f137.7,-72.3','f137.1,-72.3','f135.2,-60.6','f135.1,-65.1','f130.8,-58.2','f131.8,-58.7','f97.1,-91.3','s124.1,-88.1','f120.1,-86.8','f127,-91.9','h99.6,-87.3','s157.3,-110.1','f202.8,-57','f189,-55.1'],
  walks:[[97.1,-91.3,97,-89.5,97.6,-87.2,99.9,-86.6],[127,-91.9,124.1,-88.1,120.9,-86.6],[157.4,-106.4,157.4,-103.9]],
  floor:[130.9,-52.1,132.2,-52.1,132.3,-57.3,137.6,-57.6,137.6,-74,130.2,-73.7]};
// Before Robinson Hall the map has a dozen short pieces round the raised terrace; the steps at its ends come down to the street
// (see robinsonTerrace()). And a walk from Prospect Street to the door of the Corliss–Brackett House. [width, points]
// `brick`: sidewalks of brick on Prospect and Benefit Streets and the walk before the Athenaeum, as seen from the air in 2026.
const prospectWalks={brick:['f472.1,-328.5','w-309.6,-17.2','w-435.3,-123.2','w-120.9,84.8','w-122,-8.7','w-249.4,83.4','f-283,12.5','f-281.4,11.8','f-280.6,11.6','f-278,10.7','f-276.1,14.2','f-275,17','f-271.6,24.8','f-270.2,28.6','f-281.4,2.9'],
  gone:['w-248.9,83.4','f-312.8,-80.9','s-314,-80.6','s-83.9,-106.8','f-83.9,-102.8','f-78.4,-100.1','f-78.4,-101.9','f-79.6,-101.9','f-81,-101.9','f-78.4,-101','f-83.9,-104','f-83.9,-101.8','f-87.4,-101.8','f-88.9,-101.8','f-90.2,-100.7','f-90.1,-100.2','f-90.2,-101.7','f-271.8,-500.6'],
  // On Prospect Terrace the walks keep to the parapet and to the kerb of the cobbles, with a landing above the steps between them.
  own:[[2.8,[-271.8,-500.6,-300.5,-500,-300.5,-446.7,-300.5,-445.5]],[2.4,[-300.5,-446.7,-297.2,-446.7,-294,-446.7,-292.6,-446.2,-292.7,-425.9,-300.7,-425.7,-300.7,-387.1,-269.3,-387.6]],[2,[-249.4,83.4,-255.6,72.3,-269.7,42.2,-285.6,7.3,-286.5,5.2,-286.4,3.4],'w'],[2,[-249,83.4,-226.3,83.1,-195,84.4,-171,85,-161.4,84.6,-123.7,85.9,-122.3,85.7,-120.9,84.8],'w'],[2.4,[-107.3,-167.2,-101,-167.2]],[2.4,[-90.3,-99.6,-90.3,-103.6]],[2.4,[-78.1,-99.6,-78.1,-103.6]],[1.5,[-90.3,-99.7,-78.1,-99.7]],[1.8,[-78.1,-103.4,-77.6,-106.6,-73.9,-110.3,-72.3,-112.1,-69.4,-117,-68.7,-120.6,-68.8,-125,-72.3,-128.6]]]};
const wayKey=(k,p)=>k+round(p[0]*10)/10+','+round(p[1]*10)/10;
const onCampus=(x,z)=>x>-118&&x<292&&z>-360&&z<262;
function readMap(){
  for(const [k,w,p,name,one,bridge,joints] of campusData.roads)roads.push({k,w:w/10,p:unpack(p),name:name||'',one,bridge,joints});
  // Below Benefit Street, Waterman Street runs 2 m farther north than on the map (aerial photograph of March 2024): its sidewalk passes Carr House.
  for(const {p} of roads)for(let i=0;i<p.length;i+=2)if(p[i]>-354.2&&p[i]<-349&&p[i+1]<-146.8&&p[i+1]>-147.1)p[i+1]-=2.1;
  for(let i=roads.length;i--;)if(nelsonLawn.ways.includes(wayKey(roads[i].k,roads[i].p)))roads.splice(i,1);
  for(const [k,w,packed,brick,through] of campusData.paths){const q=unpack(packed),moved=movedWalks[wayKey(k,q)],p=moved?new Float32Array(moved[1]):q;if(!moved?.[0]&&moved)continue;if(libraryWalk(p)&&!nelsonLawn.ways.includes(wayKey(k,p))&&!watermanPlaza.ways.includes(wayKey(k,p))&&!prospectWalks.gone.includes(wayKey(k,p)))walks.push({k:mapSteps(k,p),w:moved?.[0]??wideWalks[wayKey(k,p)]??w/10,p,brick,through})} // `through`: see passages.js.
  // The sidewalk of Brook Street runs beside the kerb, clear of the balconies of 116 Waterman Street.
  for(const w of walks)if(w.k==='w'&&abs(w.p[0]-329.4)<.1&&abs(w.p[w.p.length-1]+144)<.1)w.p=new Float32Array([329.4,-110.5,330.5,-113,330.25,-141,328.6,-144]);
  for(const [k,p,holes,name] of campusData.areas)(k==='w'?waters:covers).push({k,p:unpack(p),holes:(holes||[]).map(unpack),name:name||''});
  Object.assign(covers.find(({k,p})=>k==='z'&&wayKey(k,p)==='z134.5,325.1')??{},{skin:'street',tint:slabTone}); // The west terrace of the Graduate Center is of concrete.
  // The drive beside Barbour Hall ends behind it: along its south side there is only planting (aerial photographs of 2024 and 2026).
  const barbourDrive=roads.find(r=>r.k==='v'&&wayKey(r.k,r.p)==='v381.6,317.6'),barbourLot=covers.find(({k,p})=>k==='k'&&wayKey(k,p)==='k433.1,279.2');
  if(barbourDrive){barbourDrive.p=barbourDrive.p.slice(4);barbourDrive.joints=barbourDrive.joints.map(i=>i-2).filter(i=>i>=0)}if(barbourLot)barbourLot.p=new Float32Array([433.1,279.2,432.7,321,426.8,321,426.5,279.1]);
  // One parks on the roof of the garage on Power Street: pale concrete, with a ramp from the street (see powerGarage()).
  Object.assign(covers.find(({k,p})=>k==='k'&&wayKey(k,p)==='k242.5,389')??{},{p:new Float32Array(powerLot),skin:'street',tint:'#c6c4bc'});covers.push({k:'z',p:new Float32Array(powerRamp),holes:[],name:'',skin:'street',tint:'#c6c4bc'});
  walks.push({k:'s',w:1.5,p:new Float32Array([338.85,433.3,329.4,433.3]),brick:0},{k:'f',w:2,p:new Float32Array([329.4,433.3,298,428.5,292,427.5,284,416.5,268,406.5,257,396,256,388.5,256,386]),brick:0}); // Across that roof and down its stair to Brook Street (see campusStairs).
  for(const p of watermanPlaza.walks)walks.push({k:'f',w:2,p:new Float32Array(p),brick:1});
  for(const [w,p,k='f'] of prospectWalks.own)walks.push({k,w,p:new Float32Array(p),brick:0});
  covers.push({k:'z',p:new Float32Array(watermanPlaza.floor),holes:[],name:'',skin:'street',tint:'#bdb5a8',lift:.03});
  // The courtyard of Metcalf: a broad pale walk to the glass doors in its corner, and a sitting place beside it (see metcalfCourt()).
  covers.push({k:'z',p:new Float32Array([200.4,-37.6,205.3,-37.6,205.1,-57.9,201,-57.9,200.9,-51.6,186.4,-51.6,186.4,-46.8,200.6,-46.8]),holes:[],name:'',skin:'street',tint:'#cfccc5',lift:.03});
  // The two courts of the RISD quad (see risdQuad()).
  for(const p of [[-230.6,-152.2,-202.9,-152.2,-202.9,-136.5,-207.5,-135,-206.8,-122,-212.6,-121.6,-212.6,-135.8,-230.6,-135.8],[-250.2,-152.4,-245,-152.4,-245,-140,-249.6,-139.6,-250.2,-147.3,-255,-146.8,-262,-146.8,-268,-148.4,-278.6,-148.4,-278.6,-152,-270,-152,-262,-150,-255,-150.4,-250.2,-150.8]])covers.push({k:'z',p:new Float32Array(p),holes:[],name:'',skin:'street',tint:'#cdbb9c',lift:.03});
  // Frazier Terrace is of pale slabs along Benefit Street; behind them are shrubs round a fountain (see frazierTerrace()).
  Object.assign(covers.find(c=>c.name==='Frazier Terrace')??{},{p:new Float32Array([-319.3,-93.7,-307.3,-96.9,-305.7,-92,-306,-90,-304.8,-86.5,-303,-82,-301.5,-76.4,-299,-78.3,-293.2,-79.6,-291.2,-69.6,-311,-63.6]),skin:'street',tint:'#cdbb9c'});
  // The small lawns between the walks of Lot 2 become one.
  const middle=p=>[p.reduce((t,v,i)=>i&1?t:t+v,0)*2/p.length,p.reduce((t,v,i)=>i&1?t+v:t,0)*2/p.length];
  for(let i=covers.length;i--;){const {k,p}=covers[i];if(k==='k'?[...buriedLots,...nelsonLawn.lot].some(([x,z])=>insidePolygon(p,x,z)):k==='g'&&insidePolygon(nelsonLawn.lawn,...middle(p)))covers.splice(i,1)}
  if(nelsonLawn.lawn.length)covers.push({k:'g',p:new Float32Array(nelsonLawn.lawn),holes:[],name:''});
  for(const w of walks)w.w=greenWidths[wayKey(w.k,w.p)]??w.w;
  for(const [p,holes=[],tint=slabTone] of greenPlazas)covers.push({k:'z',p:new Float32Array(p),holes:holes.map(h=>new Float32Array(h)),name:'',skin:'street',lift:.036,tint});
  downtownGround();
}
// On the two Greens, Simmons Quad, the Pembroke Campus, Wriston and Keeney Quads, round the Graduate Center and the lawn between Lyman Hall and Waterman Street the walks are of concrete
// slabs, as photographs from the air show: [west, east, north, south] of each. The brick begins outside the gates.
const slabZones=[[84,207,-24,31],[-101,88,-87,91],[126,161,-93.5,-50],[96,126,-93.5,-86],[155,160,-107,-103.8],[185,207,-57.8,-37],[50,232,-458,-312],[400,519,-551,-413.5],[43,231,98,268],[-92,43,168,270],[125,232,268,380],[-110,-104.4,-179.5,-99],[-104.4,-96,-169,-165],[-104.4,-66,-126,-99.4],[192,216,-470,-458],[-446,-284,195,650]],slabTone='#cfcbc1';
// Walks of the map beside Miller and Metcalf Halls, moved to the foot of the terraces: [width, points]. Those of width 0 are terrace.
// The walk behind the seats of the amphitheater, and the narrow one from Hughes Court round the bed by Buxton House, outside its hedge.
const movedWalks={
  // Between Chen Family Hall and the low walls along its ramp.
  'w338.8,442.4':[2,[338.8,442.4,338.9,424.2,337.2,394,335.8,385.9]], // Past the garage on Power Street.
  'f334.8,283.8':[2.6,[334.8,283.8,332.2,290.4,330.5,297,330.4,310.6,328.9,311.5]],  'f446.8,-348':[1.5,[446.8,-348,450.1,-347.5,454,-346.4,456.8,-344.4,458.6,-341.6,460.4,-338.9,462.3,-337.2,464.8,-336.2,468.2,-335.8,471.5,-335.7,474.5,-335.8,482,-336.6,484,-337.8,484.9,-340,484.4,-343,484.8,-345.6,487.2,-348.5,486.3,-358.2,492.3,-356.7]],'f129.4,-3':[1.2,[129.6,-3.1,128.3,0,127.6,2,127.25,4.5,127.2,6.5,127.35,8.3,127.75,10,128.6,12,129.8,14,131.2,15.8,132.5,17.6]],'f77.9,132.6':[1.3,[78.4,132.6,78.3,123.6,78.9,121.4,79.9,120.4,81.4,119.9,89.8,119.8]],'f94,-411.6':[2,[94,-411.6,94.82,-415,94.82,-437.4]],'f112.6,-408':[2.5,[112.6,-408,114.9,-411.4,115.5,-414.1,115.5,-437.4]],'f115.8,-437.4':[1.5,[115.5,-437.4,116.05,-439.5]],'f90.9,-458.2':[0,[]]};
const wideWalks={'f29.6,248.4':4.2,'f100.4,-315.7':5}; // From Meeting Street to the stair by Alumnae Hall.
// The broad walks of the Main Green, by where they begin, and what is paved between them: [outline, holes, colour].
const greenWidths={'f157.8,-15':1.5,'f-26.2,-88.5':3.5,'f-100.3,-2.8':3.2,'f26.3,19.1':3.8,'f30,90':3.4,'f-29.3,27.8':2.9,'f27.5,-15.3':3.6,'f-26.5,-50.5':3.4,'f408,-490.7':5.5};
// Wriston Quad: everything between the lawns and beds of its courts is one floor of concrete, broad at both ends of Hughes Court.
const wristonPaving=[[70.9,188.1,77.2,188.9,77.8,189.7,77.8,192.7,77.4,193.6,76.7,194,70.6,194.5,63.9,194,64,192.2,59.4,191.8,59.5,190.3,55.3,190.1,54.5,201.9,55.1,201.9,55.4,204,56.6,204,56.3,201.7,59.9,201.9,59.8,200.5,60.5,199.5,63.5,199.4,63.8,195.2,70.7,195.7,76.7,195.5,78.4,197.2,78.5,203.3,76.3,203.6,76.4,204,79,204,79.4,221,80.6,221.7,80.1,215.2,82.8,215.2,82.7,203.3,79.7,203.4,79.6,196.3,80.3,196.3,80.2,187.2,82.5,187.6,82.5,184.9,80.2,185.3,79.9,156.5,88,156.4,88,155.2,79.9,155.3,79.8,147,80.8,146.4,84,148.3,87.1,149.1,94.6,149.2,95.2,149.7,95.2,151.6,96.4,151.6,96.5,149.7,97,149.1,102,149.1,103.3,149.5,103.2,149.8,106.4,152.7,107.6,155.5,108.2,155.3,108.1,168.6,106.8,171.6,103.1,176.8,100.8,182.2,100,186.5,100,195.2,98.8,196.6,92.3,196.7,92.3,199.5,94.4,199.5,94.4,198.9,94.9,198.2,98.6,198.1,99.5,198.6,100,199.4,100.4,213.5,101.4,216.7,104,221.6,103.3,224.8,101.4,227.4,97.7,229.6,96.2,230,97.7,230.8,99.2,230.3,104.5,227.2,109.2,226.1,111.8,226.2,113.8,227.4,113.9,232.5,117.8,232.5,117.8,229.9,118.8,227.7,121.3,226.6,134.9,226.5,136.2,227.9,136.3,232.8,138.5,232.7,138.5,227.7,139.2,226.6,145.4,225.8,149.1,224.5,152.4,222.5,157.5,218.3,159.7,217.8,165.8,217.6,166.4,218.2,166.6,220.7,167.5,220.7,167.3,219.5,170.4,219.4,170.5,229.2,171.4,229.2,171.2,218.5,167.3,218.6,167.8,217.7,175.7,217.6,177.3,218.4,177.8,219.9,177.8,228.8,176.2,229.5,176.2,230.3,177.7,230.9,177.9,243.6,177.3,244.9,176.2,245.6,154.9,245.9,154,246.8,141.6,246.9,141.7,251.9,143.8,251.9,143.9,250.3,145,248.9,146.4,248.4,154,248.3,154.5,249.9,155.6,251,159.8,251.3,159.8,253.4,171.4,253.4,171.3,249.8,163.6,250,163.6,249,164.6,248.3,185.7,248.1,187.6,249.5,188.2,252.4,187.4,252.4,187.4,253.4,189.9,253.4,189.9,252.4,189.2,252.4,189.3,250.2,190,248.9,191.2,248.1,197.9,248,200.5,251.8,202.3,252.6,204.9,252.7,205.6,253.4,206.4,253.4,206.4,251.9,205.7,251.9,205.7,251.5,201.7,251.1,200.4,250,199.9,248.9,200.8,248,209,247.8,209,245.4,206.3,245.4,203.5,244.7,201.6,243.3,200.2,241.3,199.7,239.5,199.9,236,201.4,235.6,201.4,234.8,199.7,233.8,199.2,212.4,199.7,211.2,200.8,210.3,203.7,210.1,203.7,211.9,206.5,211.9,206.6,210.1,207.3,210.1,207.3,210.8,209,210.8,209,208.2,207.3,208.2,207.3,208.9,201.2,209,200,208.5,199.3,207.5,198.8,185.3,199.6,184.5,200.7,184.5,200.7,183.4,199.4,183.2,198.8,182.5,198.8,178.2,199.6,176.8,201.1,176.2,205.9,176,207,175.1,207,168,198.9,168,199,172.3,191.8,172.3,191.7,170.2,190.4,169.4,188.8,169.1,186.9,169.4,185.7,170.4,185.5,172.4,178.8,172.4,178.4,168,170.1,168,170.1,171.9,169,173.2,163.9,173.1,159.8,171.1,157.8,168.6,156.7,165.9,156.4,155.8,158.2,155.7,158.2,147.5,155.9,147.4,155.3,146.8,153.9,142.1,153.9,140.3,159.5,140,159.5,134.2,153.8,134.1,153.8,132.3,155.1,127.8,156.3,126.8,161.9,126.7,161.9,126,158.2,126,158.2,117.6,161.9,117.6,161.9,116.9,159.5,116.9,159.5,109.8,158.6,109.8,158.6,103.5,148.8,103.4,148.9,105.8,148.3,105.8,148.3,108.4,150.6,108.4,150.6,107.8,152.2,107.8,152.3,118.7,151.1,122.4,149.2,124.5,146.9,125.8,145,126,141.7,125.4,141.5,124.1,140.4,124.1,140.4,125.4,135.2,126,129.6,125.2,130.8,123.3,133.1,123.2,133.1,119.1,131.5,119.1,128.3,125.5,124.5,126.1,118.5,126.2,116.7,125.2,116.1,124.2,116,123,118.1,123,118,120.1,116,120.2,116,119.8,116.7,119.8,116.7,118,114.1,118,114.1,119.8,114.8,119.8,114.9,123.5,114.1,125.3,113,126.1,90.7,126.4,90.3,124.6,89.3,124.6,89.3,125.7,88,126.5,84.5,127.1,80.6,129.4,79.1,129.3,78.2,128.1,78.3,123,79.2,121.5,80.8,120.7,86.9,120.5,86.9,119.3,80.8,119.4,78.5,120.6,77,123.1,76.9,128.2,75.5,129.4,74.1,127.5,71.2,127.5,71.2,128.8,71.8,128.8,71.1,131.7,69,133.8,68.8,128.3,56.1,128.6,56.5,147.4,59.1,147.4,59.1,146.6,69.2,146.3,69.1,141.1,71.1,143,72.2,145.6,71.6,145.7,72.1,163.9,76.3,163.8,76.1,148.2,74.9,148.2,74.7,149.4,74.6,147.9,75.3,146.7,76.5,146.6,77.3,148,77.6,172.3,77.1,173.5,76.1,174.4,74.9,174.7,66.1,174.3,56.2,170.6,53.6,168.6,51.9,165.8,51.3,163.3,51.2,158.3,49.1,158.4,49.3,163.6,50.1,166.8,52.3,170.2,54.8,172.2,59.6,174.7,64.7,176.6,75.2,177.2,76.7,177.8,77.7,179.7,77.7,184.1,74.5,184.3,74.4,186.2,71,186.1],
    [[184.2,217.5,187.5,220.4,190,223.6,197.2,237.3,196.9,241.8,195.6,243.9,193,245.1,185.1,245.4,182.9,244,180.2,240.8,180.1,218.8,181.4,217.2],[185.3,207.3,196,213,196.9,214.2,197,223.8,196,225.1,194.3,225,191.9,222.9,185.6,214.6,184.3,211,184.1,207.8],[196.5,189.6,196.8,210,195.3,210.5,185.4,205.3,184.3,204.3,186,199.3,193,188.3,194.2,187.7,195.4,187.9],[180.2,200,180.1,181.9,181.2,179,183.5,177.3,186.5,177.2,190.8,179,192.9,180.5,193.3,182.7,191.1,187.5,186.6,194.8,183.3,199.7,181.7,200.3],[124,156.4,134.5,156.2,134.5,157.5,144.1,157.4,144,150.7,136.3,150.8,137.1,148.9,147.7,148.6,149.5,149.5,151.4,155.4,153.9,156.4,154,162.2,148.1,162.2,148.1,163.7,154,163.7,154.4,166.9,156.1,170.5,158.3,172.9,161,174.6,164.9,175.7,174.4,175.8,176.3,176.6,177.6,179.1,177.7,188.3,176.1,189.5,176.1,190.1,177.7,191.2,177.8,196.8,176.3,199.8,173.8,201.7,166.8,202.1,166.2,201.6,166.2,201.2,171.1,201.1,171,192.8,168.9,192.8,168.9,197.2,166.9,197.2,166.9,199.1,164.7,199.1,164.6,201.8,161.8,202.1,158.7,201.5,156.7,200.6,152.7,197,149.3,194.9,139.2,191.4,135.8,188.6,133.1,184,133.2,183.2,133.8,182.9,138.6,183.2,138.5,181,136.7,181,136.7,181.3,132.8,181.3,131.3,180.4,129.7,176.6,125.4,171.1,124.4,168.8,123.8,165.4],[175.6,204.4,177,205,177.7,206.6,177.6,213.5,176,215.1,162.7,215,160.3,213.6,159,211.2,159,209,159.8,206.9,161.1,205.6,163.1,204.7],[161.4,248.3,162.4,249,162.5,250,156.7,250.1,155.4,248.9,156,248.3],[109,211.1,109,211.6,110.8,211.6,110.7,209.4,109,209.4,109,209.9,104.1,210,102.5,208.2,102.5,185.4,103.9,180.4,105,178.1,108.2,174,110.7,171.9,113.1,170.7,115.8,170.2,118.6,170.5,121.4,171.7,122.7,173,122.8,176.2,122.2,176.8,121.6,176.9,121.8,193.4,127.6,193.3,128.4,190,128.5,185.6,130.9,185.9,133.9,190.1,130.5,194.6,127.3,197.3,122.4,197.4,122.4,197,120.3,197,120.3,200.9,126.3,200.8,126.3,198.7,128.3,198.1,135.4,192,139.5,194.3,148.5,197.2,152,199.8,154.3,203,156,206.9,156.4,209.1,156.3,212.1,155,215.6,151.1,220.1,148.1,222.1,144.8,223.5,143.3,222.9,143,221.2,141.2,221.2,141.2,222.8,140.2,223.8,132.8,224,132.5,218.9,133.9,218.5,133.9,215.9,131.3,215.9,131.3,224,115.8,224.3,112,223.5,108.9,222.1,106.9,220.6,104.8,218.1,103.4,215.1,103,212.3,104.2,211.2],[148.2,141.4,146.3,143.8,143.7,145.5,140,146.3,86.6,146.6,83.7,145.4,81,142.8,79.6,139.4,79.7,135.8,80.6,133.5,82.5,131.1,84.5,129.8,87.4,128.9,141.8,128.5,144.7,129.6,147.4,132.1,148.8,134.7,149.2,138.1],[127.8,149.1,133.5,148.8,135.1,149.8,135.2,150.9,132.5,150.9,132.5,155,123.7,154.5,125,151],[128.2,183.7,127.5,181,124.1,181.1,124.5,174,127.9,178.4,129.9,183.2,129.8,183.7],[117.1,149.4,119.1,150.2,121.1,153.1,121.3,158.2,120.4,158.6,111.7,152.3,111.8,151.2,113.5,149.8,114.9,149.3],[110.6,154.9,110.9,153.8,111.5,153.7,121.1,160.8,121.3,162.7,121,164.4,120,165.9,118.6,167.1,116.4,167.8,114.4,167.5,112.6,166.6,111.3,164.9,110.7,162.8]]];
const greenPlazas=[wristonPaving,
  // The corners of Thayer Street by the mouth of the bus tunnel, bare concrete from wall to kerb (aerial photograph of March 2026).
  [[210.4,-155,229,-155,229,-145,210.4,-145]],[[210.4,-140,229,-140,229,-131,210.4,-131]],[[238.8,-152,248,-152,248,-143.5,238.8,-143.5]],
  // Before Faunce House and its arch, round the bed beside the steps, and on to Sayles Hall.
  [[-11.4,-63,-11.4,-49.4,-9.8,-47.9,-5.4,-49.6,-.8,-49.8,5.8,-49.5,8.9,-48,12.6,-49,13.5,-50,19,-50,24,-49,25.4,-47,25.8,-31,23.2,-29,20.8,-29.8,20.5,-27,22.8,-22,22.2,-20,20,-19.4,
    21.2,-14.2,23.2,-12,24.1,-9.2,22.7,-6.5,20.3,-3.6,20.4,7.5,22.7,10.4,24.1,13.3,23.5,16.2,20,18.7,20,22.4,22.8,22.1,24.8,23.5,25,29,29.2,29,29.2,26.5,30.4,21.6,30.2,16.3,30.2,6.5,31.9,6.5,31.9,-6.6,30,-6.8,30,-11,31.9,-12.4,40,-12.5,40,-16.8,34.6,-17.4,33.1,-18.4,31.3,-24,
    31.5,-30,33.8,-40.2,37,-43.7,42.2,-44.4,42.2,-60.4,30.9,-60.4,30.9,-63.9,24.3,-63.9,24.3,-59,11.2,-59,11.2,-63],[[12.7,-57.8,12.7,-52.6,18,-52.1,22.3,-51.9,24.1,-53,25,-55.4,25,-57.8]]],
  // Between Sayles Hall and Friedman Hall, and the court of cobbles and concrete at the north door of Friedman Hall.
  [[30.2,16.3,84,16.4,84,19.8,30.2,20.6]],[[55.2,19.8,65.6,19.8,65.6,22.2,55.2,22.2],[],'#aaa59c'],[[65.6,19.8,68.9,19.8,68.9,22.2,70.2,22.2,70.2,27,57.4,27,57.4,22.2,65.6,22.2]],[[68.9,19.8,70.2,19.8,70.2,22.2,68.9,22.2],[],'#aaa59c'],
  // Simmons Quad as laid out in 2025: broad walks north and south of the oval lawn and across it, round its east end to the Soldiers
  // Arch and past the War Memorial to Metcalf Hall, seen from the air in March 2026. The holes are the lawn, the island of the
  // memorial and a bed.
  [[134.2,-18.1,143,-17.6,143,-17.2,155.6,-17,178.9,-16.7,181.7,-16.7,184.6,-17.2,187.5,-18.7,191,-20.8,196.5,-22.2,199.7,-20.3,202,-20,202,-12,202.6,-6.8,204.4,-3.8,206.4,-2.4,206.4,2,205,3.2,203.8,5.5,203.8,14,
    203.6,24,201.8,24,201.8,14.9,195.6,15.3,190,16.9,187.2,17.4,160.6,18.7,134,19.4,134,17.1,156.6,16.1,157.9,15,157.9,-11.8,156.2,-13.3,134.2,-13.9],
   [[161.1,-13,179,-12.9,184.5,-12.6,189,-11.2,193,-8.6,196.5,-5,198.8,-1.5,199.3,1.5,198.5,5,196.5,7.6,193,10.3,189,12.7,184,14.6,179,15.1,162,15.3,160.9,14.6,160.9,-12.6],
    [190.2,-16.6,192.2,-18.8,196.5,-19.9,199.6,-19,199.6,-14,198.4,-9.8,196.4,-9.8,191.4,-14],[195.7,13,198.9,12.4,200.9,11,201.7,9,201.4,7.3,200.2,7.2,198.5,9.6]]],
  // Where bicycles stand, before the two halls.
  [[40.2,19.6,45,19.6,45,21.5,40.2,21.5],[],'#aaa59c'],[[61.8,14.9,77.2,14.9,77.2,16.4,61.8,16.4],[],'#aaa59c'],
  // Setts along the south ends of Miller and Metcalf Halls and before the gymnasium of Smith-Buonanno Hall, where bicycles stand.
  [[116.6,-425.9,118.9,-425.9,118.9,-416.4,116.6,-416.4],[],'#aaa59c'],[[90.2,-424.7,93.7,-424.7,93.7,-416.9,90.2,-416.9],[],'#aaa59c'],[[74.8,-366.6,88,-366.6,88,-364.4,74.8,-364.4],[],'#aaa59c'],
  // The court of New Pembroke is paved from wall to wall, and so is the corner before its south end.
  [[194.3,-462.2,194.3,-465.2,199.8,-467.2,207.7,-467.2,207.7,-468.5,214.3,-468.5,214.1,-429.8,216,-429.6,215.5,-421.1,207,-421.1,207,-426.1,199.7,-426.1,198.6,-427.6,201.2,-431.6,201.6,-449.5,200.5,-453.3,197,-454.4,194.3,-454.4],[[204.6,-437.6,207.6,-438.6,210.1,-436,210.1,-431.8,205.2,-431.8]]],
  [[211.1,-421.1,215.5,-421.1,215.5,-418.7,226.5,-418.7,226.5,-411.2,211.1,-411.2]],
  // The bicycle court and the walk to the east door of Lyman Hall.
  [[138.2,-22.3,142.8,-22.3,142.8,-17.5,138.2,-17.6],[],'#aaa59c'],[[135.4,-28.7,137.3,-28.7,138.2,-26.6,138.2,-17.6,137,-17.6,137,-26.2,135.4,-27.2]],
  // From Brook Street to the door of Sternlicht Commons and round the lawn to its link and pavilion, and the patio behind the link.
  [[320.75,-384.7,320.75,-381.9,321.1,-381.8,324.7,-376.4,324.7,-384.7]],[[320.75,-383.1,313.4,-381.8,314.4,-378.8,314.4,-376.6,321.6,-376.6,321.6,-375,311.9,-375,311.9,-382.6,320.75,-382.6]],
  [[296.6,-383.6,305.4,-383.6,305.4,-376,300.4,-376]],
  // From the brick walk of the Swearer Center to the foot of its ramp.
  [[472.4,-338,474.9,-338,475,-336.4,472.5,-336.2]],
  // The yard for deliveries behind the Ratty and the walk to its northeast wing.
  [[218,120.6,226.6,120.6,226.6,157.2,220,157.2,220,150.4,218,150.4]],[[216,113.2,226.6,113.2,226.6,114.5,216,114.5]],
  // The court between the wings of Andrews House, and the walk to its cellar steps.
  [[46.9,236.4,58.1,237.2,58,243.8,46.6,242.9]],[[47,261.9,48.3,262,48.4,267.6,47.1,267.5]],
  // Before the steps of the Annmary Brown Memorial, and the cobbles and the walk along its south wall.
  [[32.6,209.4,41.4,209.4,41.4,221.2,41.2,224,32.6,223]],[[41.2,221,51.4,221.8,51.3,223.1,41.1,222.3],[],'#aaa59c'],[[51.4,221.8,59.2,222.4,59.1,224.4,51.2,223.8,41,223.6,41.1,222.3,51.3,223.1]],
  // The two terraces of brick behind the Faculty Club.
  [[-45,131.8,-39,131.8,-39,142,-45,142],[],'#a8654f'],[[-53.9,152,-39.7,152,-39.7,158.2,-53.9,158.2],[],'#a8654f'],
  // The cobbles round Roger Williams on Prospect Terrace, and the pavement along it: see rogerWilliams() in skyline.js.
  [[-301.8,-444.3,-294.1,-444.3,-294.1,-426.8,-301.8,-426.8],[],'#aaa59c'],[[-272.7,-496,-268.45,-496,-265.2,-390,-270.4,-390],[],'#d4c5ac'],
  // Before the Meehan Auditorium and before the Pizzitola Center.
  [[404,-489.6,404,-499,411.5,-499.6,414.2,-499.4,419,-500.4,425.5,-502.9,430,-505.5,435.3,-511,437.7,-517.4,441.5,-523,446,-523,445.6,-508,449.5,-506,453,-503.8,444,-498.6,430.6,-493.6,415,-490.6]],
  [[487.2,-542.4,490.2,-549.4,505.7,-554.8,505.4,-545,504.6,-540.5,493.8,-532.8,490,-535]],
  // Before Penner Field House and under its canopy.
  [[586,-492.6,601,-489.4,606,-485.4,596.8,-483.9,598.5,-468.2,590.4,-467.4,587.2,-484]]];
// The stretches of a walk that Wriston's floor does not cover already.
function offWriston(p){
  const long=pathLength(p),[q,beds]=wristonPaving,out=[];let from=null;
  if(!onSlabs(p[0],p[1])&&!onSlabs(p.at(-2),p.at(-1)))return [p];
  for(let d=0;;d=min(d+.5,long)){
    const [x,z]=alongLine(p,d),on=insidePolygon(q,x,z)&&!beds.some(b=>insidePolygon(b,x,z));
    if(on||d===long){if(from!==null&&d-from>1.2)out.push(slice(p,from,d));from=null}else from??=d;
    if(d===long)return out;
  }
}
const onSlabs=(x,z)=>slabZones.some(([l,r,n,s])=>x>l&&x<r&&z>n&&z<s);
// A walk in the pieces that lie on slabs and beside them, each [points, on slabs].
function slabPieces(p){
  const pts=[p[0],p[1]],out=[];
  for(let i=0;i<p.length-2;i+=2){
    const x=p[i],z=p[i+1],X=p[i+2],Z=p[i+3],cut=[1];
    for(const [l,r,n,s] of slabZones)for(const [a,A,c] of [[x,X,l],[x,X,r],[z,Z,n],[z,Z,s]])if((a-c)*(A-c)<0)cut.push((c-a)/(A-a));
    for(const t of cut.sort((a,b)=>a-b)){
      const q=[lerp(x,X,t),lerp(z,Z,t)],k=pts.length,mx=(pts[k-2]+q[0])/2,mz=(pts[k-1]+q[1])/2,on=onSlabs(mx,mz);
      if(out.at(-1)?.[1]===on)out.at(-1)[0].push(...q);else out.push([[pts[k-2],pts[k-1],...q],on]);
      pts.push(...q);
    }
  }
  return out;
}
// Whether another walk crosses one at a point: the joints of the slabs stop there.
const crossesWalk=(x,z,ux,uz)=>(wayGrid.get(floor(x/16)*4096+floor(z/16))??noWalls).some(s=>s[5]==='f'&&abs((s[2]-s[0])*uz-(s[3]-s[1])*ux)>.35*hypot(s[2]-s[0],s[3]-s[1])&&segmentGap(x,z,s)<.3);
function concreteWalk(p,w){
  ribbon(p,w,'street',slabTone,.046);const l=pathLength(p),open=(x,z)=>!greenPlazas.some(([q])=>insidePolygon(q,x,z));
  for(let d=1.5;d<l-.5;d+=1.9){const [x,z,ux,uz]=alongLine(p,d),h=w/2-.04;if(!open(x,z)||crossesWalk(x,z,ux,uz))continue;groundLine([x-uz*h,z+ux*h],[x+uz*h,z-ux*h],.045,'#aaa69d',.058)}
}
// The stretches of a footpath to pave: across a parking lot there is only the asphalt, but a walk along its edge is paved.
function offLots(p){
  let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;for(let i=0;i<p.length;i+=2){l=min(l,p[i]);r=max(r,p[i]);n=min(n,p[i+1]);s=max(s,p[i+1])}
  const near=lotBoxes.filter(b=>b.l<r&&b.r>l&&b.n<s&&b.s>n);if(!near.length)return [p];
  const deep=(x,z)=>near.some(({p:q})=>{if(!insidePolygon(q,x,z))return false;for(let i=0;i<q.length;i+=2){const j=(i+2)%q.length;if(segmentGap(x,z,[q[i],q[i+1],q[j],q[j+1]])<2.2)return false}return true});
  const long=pathLength(p),out=[];let from=0;
  for(let d=0;d<=long;d+=.4){const [x,z]=alongLine(p,d);if(deep(x,z)){if(from!==null&&d-from>.5)out.push(slice(p,from,d));from=null}else from??=d}
  if(from===0)return [p];if(from!==null&&long-from>.5)out.push(slice(p,from,long));return out;
}
let lotBoxes=[];
function layStreets(){
  gridWays();
  const colors={g:'#a3b162',p:'#8fac62',t:'#b8604b',k:'#96908c',f:'#94a65a',b:'#94a65a',z:'#d6c4a6'};
  for(const a of covers){
    // On the green hill, lawns are the ground itself.
    const own=ownTurf(a.p);if(!own&&a.lift===undefined&&'gfb'.includes(a.k)&&paved(a.p[0],a.p[1])<.02)continue;
    triangles(a.p,a.holes,t=>drape(t.flat(),a.skin||(a.k==='z'?'walk':'street'),a.tint||(a.k==='z'?null:own||colors[a.k]),a.lift??(a.k==='p'?.03:.02)));
  }
  pavePassages();
  // Kerbs of granite round the lawn of Hughes Court and the bed of Patriots Court.
  for(const b of wristonPaving[1])if(insidePolygon(b,110,137)||insidePolygon(b,167,206))for(let i=0;i<b.length;i+=2)groundLine([b[i],b[i+1]],[b[(i+2)%b.length],b[(i+3)%b.length]],.16,'#aaa59b',.05);
  lotBoxes=covers.filter(a=>a.k==='k'&&!a.holes.length).map(({p})=>{const x=p.filter((v,i)=>!(i&1)),z=p.filter((v,i)=>i&1);return {p,l:min(...x),r:max(...x),n:min(...z),s:max(...z)}});
  for(const w of walks){
    if(w.k==='x'||madeStairs.includes(wayKey(w.k,w.p))||wayKey(w.k,w.p)==='f-288.7,631.1')continue; // leestenBridge() draws the last of these.
    const brick=w.k==='f'&&onCampus(w.p[0],w.p[1])||prospectWalks.brick.includes(wayKey(w.k,w.p))||townBrick.includes(wayKey(w.k,w.p));if(onBrickFloor(w))continue;
    for(const q of w.k==='f'?offLots(w.p).flatMap(offWriston):[w.p])for(const [p,slabs] of w.k==='f'?slabPieces(q):[[q,false]]){
      if(slabs){concreteWalk(p,w.w);continue}
      if(brick&&!townBrick.includes(wayKey(w.k,w.p)))ribbon(p,w.w+.3,'street','#cdaf91',.034);
      ribbon(p,w.w,brick?'walk':'street',brick?null:w.k==='w'?'#d4c5ac':w.k==='s'?'#c9bda8':'#cdbb9c',brick?.05:.045);
    }
  }
  for(const [p,w,side] of busLanes)ribbon(p,w,'street',busRed,.066,side);
  for(const r of roads)if(r.k==='v')ribbon(r.p,r.w,'street','#7c7a7b',.05);
  for(const r of roads){
    if(r.k==='v')continue;
    if(r.k==='b'&&r.p[0]<100)ribbon(r.p,r.w,'street',busRed,.066);else ribbon(r.p,r.w,'street','#6b6664',.062);
    if(!'pst'.includes(r.k))continue;
    // Centre dashes, clear of the junctions.
    const l=pathLength(r.p),stops=[];let at=0;
    for(let i=0;i<r.p.length/2;i++){if(i)at+=hypot(r.p[i*2]-r.p[i*2-2],r.p[i*2+1]-r.p[i*2-1]);if(r.joints.includes(i))stops.push(at)}
    // Thayer Street runs one way, between solid lines beside the parked cars, with marks for bicycles (photographs of 2026).
    if(r.name==='Thayer Street'&&r.p[1]<-100&&r.p[r.p.length-1]<-99){
      const cuts=[0,...stops,l].sort((a,b)=>a-b);for(let i=1;i<cuts.length;i++){const a=cuts[i-1]+(i>1||r.joints.includes(0)?7:0),b=cuts[i]-(i<cuts.length-1||r.joints.includes(r.p.length/2-1)?7:0);if(b-a<4)continue;const q=slice(r.p,a,b);for(const s of [-1,1])ribbon(q,.13,'street','#efe9dc',.078,s*2.35);
        if(b-a>12){const [x,z]=slice(r.p,a+5,a+5.1);for(const o of [0,.75])for(const s of [-1,1])drape([x,z+o,x+s*.55,z+o-.55,x+s*.55,z+o-.33,x,z+o+.22],'street','#efe9dc',.078);for(const o of [-1.5,-2.45])drape(ringOf(x,z+o,.33,9).flat(),'street','#efe9dc',.078)}}
      continue;
    }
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
  const mats={land:landMat,bank:landMat,street:streetMat,walk:walkMat,court:courtMat,quay:quayMat,brick:brickWall,clap:clapWall,office:officeWall,roof:roofMat,door:doorMat,trim:roofMat,fine:doorMat,fence:fenceMat,iron:ironMat,hall:hallMat},parts=new Map();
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
  m.receiveShadow=name!=='grove';m.castShadow=!['land','bank','street','walk','court','door','fine','fence','iron','grove'].includes(name);m.customDepthMaterial=cityShadow;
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
