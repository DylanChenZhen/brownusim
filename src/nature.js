const bark=['#583628','#623b2a','#593327','#71412a'];
const leafColors={
  Fall:['#d9541f','#e58a2a','#f2b941','#b8321c','#dd6a2a','#c3bd52','#98a04a'],
  Winter:['#ebeeee','#f6f3ea','#dfe6e8','#cdd9df','#e8ebea','#f1f0ea','#7d9084'],
  Spring:['#f0aeb4','#b4c765','#c9d47c','#e79ba6','#f8d3cc','#8fb060','#6f9a5c'],
  Summer:['#74a04a','#94b352','#aec163','#5c8a4a','#87a749','#a8b65c','#6b9150']
};
// Crown colours by tree colour and shade. applyWeather() sets each season's colours before the first frame.
const treeMats=leafColors.Fall.map((color,i)=>[.74,.92,1,1.17].map(f=>paletteMat(new T.Color(color).multiplyScalar(f))));
// Trees share a few shapes: a full elm, a rounder one and a slender street tree, each with a simple version for the
// distance. Up to a few thousand are placed, and packForest() draws those in view.
const forest=[], treeKinds=[], leafShades=[.86,.96,1.03,1.12].map(k=>new T.MeshLambertMaterial({color:new T.Color(k,k,k)}));
const woodMat=persistent('#ffffff',{vertexColors:true}),crownMat=persistent('#ffffff',{vertexColors:true});
// Leaves, branches and trunks between the camera and Bruno dissolve, so the camera need not dodge every tree and a
// flight among them never hides him.
// updateCamera() sets how far that reaches; other cameras leave it at 0.
const leafGap={value:0},leafSide={value:2.6}; // Off to the sides only the nearest leaves go, and more of them on a web.
woodMat.defines={LOOSE:''};crownMat.defines={LOOSE:''};
woodMat.onBeforeCompile=crownMat.onBeforeCompile=s=>{
  s.uniforms.leafGap=leafGap;s.uniforms.leafSide=leafSide;
  s.fragmentShader='uniform float leafGap,leafSide;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
if(leafGap>0.){
  float away=length(vViewPosition),aside=length(vViewPosition.xy/away-vec2(0.,.08)),grain=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  if(away<mix(leafGap,min(leafGap,leafSide),smoothstep(.1,.32,aside))*(.88+.12*grain))discard;
}`);
};
function tree(x,z,size=1,color=floor(rnd(0,7)),sparse=false){
  trees.push({x,z,r:size*4.5});
  block(x,z,size*.82,size*.82,6*size).trunk=true; // The camera may stand behind it: see leafGap.
  forest.push({x,z,size,color,kind:sparse?2:floor(rnd(0,2)),turn:rnd(0,TAU),tint:rnd(.88,1.1)});
}
function sculptTree(g,sparse,crown=leafShades,brown='#5d3929'){
  cyl(g,brown,0,3.32,0,.61,6.64,.305,8);
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    rod(g,brown,[sin(a)*1.1,0,cos(a)*1.1],[0,1.3,0],.21,.29);
  }
  let height=rnd(8.8,10.4);
  for(let i=0;i<(sparse?4:7);i++){
    const a=i*TAU/(sparse?4:7), r=rnd(2.3,4.2), dx=sin(a)*r,dz=cos(a)*r,y=height+rnd(-1.9,.4);
    const base=rnd(2.9,5.45);
    const b=[dx*.55,base+1.84,dz*.55];
    rod(g,brown,[0,base,0],b,.28,.19);
    rod(g,brown,b,[dx,y,dz],.2,.084);
    if(!sparse)rod(g,brown,b,[dx*.5+cos(a),y,dz*.5+sin(a)],.15,.054);
    const s=rnd(1.96,3.1);
    ball(g,crown[i%3],dx,y,dz,s,s*rnd(.82,1.22),s,0).rotation.y=a;
    if(!sparse){
      for(let k=0;k<8;k++){
        let j=rnd(.66,1.68),offset=rnd(-1.45,1.45);
        ball(g,crown[k%4],dx+sin(a+offset)*s*.78,y+rnd(-1.84,1.8),dz+cos(a+offset)*s*.78,j,j*.88,j,0).rotation.y=rnd(0,TAU);
      }
    }
  }
  for(let i=0;i<(sparse?2:5);i++){
    let a=i*TAU/(sparse?2:5);
    ball(g,crown[i%3+1],sin(a)*1.94,height+rnd(.98,2.6),cos(a)*1.94,3.5,rnd(2.7,3.9),3.2,sparse?0:1).rotation.y=a;
  }
  ball(g,crown[2],0,height+3.42,0,3.26,2.69,3.15,0);
}
function plainTree(g,sparse){
  cyl(g,'#5d3929',0,3.4,0,.55,6.8,.3,5);
  const n=sparse?3:5;
  for(let i=0;i<n;i++){const a=i*TAU/n+.4;ball(g,leafShades[i%4],sin(a)*(sparse?1.7:3.2),9.2+(i%2)*1.2,cos(a)*(sparse?1.7:3.2),3.1,2.9,3.1,0)}
  ball(g,leafShades[2],0,sparse?11.6:12.6,0,sparse?3:4.1,3.2,sparse?3:4.1,0);
}
// One geometry of the wood and one of the crown, with the shades as vertex colours.
function treeParts(sculpt,sparse){
  const g=new T.Group(),sets=[new Map(),new Map()];sculpt(g,sparse);g.updateMatrixWorld(true);
  g.traverse(o=>{
    if(!o.isMesh)return;
    const set=sets[+leafShades.includes(o.material)];
    if(!set.has(o.geometry))set.set(o.geometry,[]);
    set.get(o.geometry).push([o.matrixWorld.clone(),o.material.color]);
  });
  const parts=sets.map(set=>mergeShapes([...set],tinted).geometry);
  // Light the crown as one round mass with lobes, not facet by facet: a lit side and a shaded side.
  const at=parts[1].attributes.position,nor=parts[1].attributes.normal,hub=V(0,sparse?9.6:10.4,0),v=V(0,0,0),w=V(0,0,0),lobe=V(0,0,0);let i=0;
  for(const [geo,list] of sets[1])for(const [m] of list)for(let k=0;k<geo.attributes.position.count;k++,i++){
    v.fromBufferAttribute(at,i);w.copy(v).sub(hub).normalize();lobe.setFromMatrixPosition(m);v.sub(lobe).normalize().addScaledVector(w,.9).normalize().toArray(nor.array,i*3);
  }
  return parts;
}
const treeNear=()=>detailLevel()==='Low'?48:75, treeReach=()=>({Low:120,High:420})[detailLevel()]??320;
const nearTrees=160;
function growForest(){
  for(const sparse of [false,false,true]){
    const near=treeParts(sculptTree,sparse),far=treeParts(plainTree,sparse),kind=[];
    for(const [parts,count,close] of [[near,nearTrees,true],[far,1500,false]])for(const [i,geo] of parts.entries()){
      const m=new T.InstancedMesh(geo,i?crownMat:woodMat,count);
      m.count=0;m.frustumCulled=false;m.castShadow=close;m.receiveShadow=close;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.setColorAt(0,new T.Color('#fff'));m.instanceColor.array.fill(1);m.instanceColor.setUsage(T.DynamicDrawUsage);
      scene.add(m);kind.push(m);
    }
    treeKinds.push(kind);
  }
  for(const t of forest){t.y=elevation(t.x,t.z)-.05;t.chunk=chunkAt(t.x,t.z)}
  plantGroves();
}
// In the distance a tree is a trunk and one faceted crown, in the mesh of its chunk.
const groveShape=[],groveMat=persistent('#ffffff',{vertexColors:true});groveMat.defines={LOOSE:''};
function plantGroves(){
  const crown=new T.IcosahedronGeometry(1,0).attributes.position,sets=new Map();
  for(const t of forest){
    if(!sets.has(t.chunk))sets.set(t.chunk,{pos:[],nor:[],uv:[],col:[],index:[],trees:[]});
    const {pos,nor,col,trees}=sets.get(t.chunk),k=t.size,wide=t.kind===2?3.6:5.4,turn=t.turn;trees.push(t);
    for(let i=0;i<crown.count;i++){
      const x=crown.getX(i)*wide*k,z=crown.getZ(i)*wide*k,y=crown.getY(i);
      pos.push(t.x+x*cos(turn)-z*sin(turn),t.y+(10.4+y*4.9)*k,t.z+x*sin(turn)+z*cos(turn));slopeV.set(x*cos(turn)-z*sin(turn),y*wide*k,x*sin(turn)+z*cos(turn)).normalize();nor.push(slopeV.x,slopeV.y,slopeV.z);col.push(1,1,1);
    }
    for(let i=0;i<3;i++){
      const a=turn+i*TAU/3,b=a+TAU/3,w=.5*k,p=(q,y)=>pos.push(t.x+sin(q)*w,t.y+y*k,t.z+cos(q)*w);
      p(a,0);p(b,0);p(b,7);p(a,0);p(b,7);p(a,7);for(let j=0;j<6;j++){col.push(.11,.04,.022);nor.push(sin(a+TAU/6),0,cos(a+TAU/6))}
    }
  }
  cityPart('grove',groveMat,[...sets]);
  groveShape.push(crown.count,crown.count+18,[...sets.values()].flatMap(s=>s.trees));
}
function tintGroves(){
  const [crown,size,trees]=groveShape,c=cityParts.get('grove').mesh.geometry.attributes.color;
  trees.forEach((t,n)=>{treeTint.copy(seasonLeaves[t.color]).multiplyScalar(t.tint*1.02);for(let i=0;i<crown;i++)treeTint.toArray(c.array,(n*size+i)*3)});
  c.needsUpdate=true;
}
const treeSpot=new T.Matrix4(),treeTint=new T.Color();let seasonLeaves=leafColors.Fall.map(c=>new T.Color(c));
function packForest(){
  if(!treeKinds.length)return;
  const counts=treeKinds.map(()=>[0,0]),X=player.x,Z=player.z,near=treeReach(),full=treeNear();
  for(const t of forest){
    if(t.chunk.far>=near)continue;
    const d=hypot(t.x-X,t.z-Z);
    visibleSphere.center.set(t.x,t.y+7*t.size,t.z);visibleSphere.radius=8*t.size+(d<full?9:0);
    if(!viewCheck.intersectsSphere(visibleSphere))continue;
    const far=d<full&&counts[t.kind][0]<nearTrees?0:1,n=counts[t.kind][far],[wood,crown]=treeKinds[t.kind].slice(far*2,far*2+2);
    if(n>=wood.instanceMatrix.count)continue;
    counts[t.kind][far]++;
    treeSpot.makeRotationY(t.turn).scale(slopeV.setScalar(t.size)).setPosition(t.x,t.y,t.z);
    treeSpot.toArray(wood.instanceMatrix.array,n*16);treeSpot.toArray(crown.instanceMatrix.array,n*16);
    treeTint.copy(seasonLeaves[t.color]).multiplyScalar(t.tint).toArray(crown.instanceColor.array,n*3);
  }
  treeKinds.forEach((kind,i)=>kind.forEach((m,j)=>{m.count=counts[i][j>>1];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(j&1)m.instanceColor.needsUpdate=true}));
}
function dressForest(){seasonLeaves=leafColors[state.season].map(c=>new T.Color(c));tintGroves();visibilityCache.x=Infinity}
const lampGlow=persistent('#ffe9ae',{emissive:'#ffecbc',emissiveIntensity:.38});
const flagArt=art(256,432,(c,w,h)=>{
  c.fillStyle='#ab1520';c.fillRect(0,0,w,h);c.fillStyle='#fff4d9';
  c.fillRect(0,16,w,5);c.fillRect(0,h-40,w,7);c.fillRect(0,h-23,w,4);
  c.font='bold 206px Georgia,serif';c.textAlign='center';c.fillText('B',127,249);
  c.font='bold 40px Georgia,serif';c.fillText('BROWN',128,320);
});
let mobileFlags;
flagArt.side=T.FrontSide;
function lamp(x,z,banner=0,angle=PI/2,parent=campus){
  const g=group(parent,x,0,z,angle);lamps.push({x,z,parent});
  if(parent===campus)block(x,z,.4,.4,4.7);shade(g,0,0,1.74,1.74);
  for(let [y,r,h,t] of [[.12,.3,.24,.3],[.56,.225,.75,.16],[1,.21,.13,.21],[2.75,.11,3.6,.075],[4.45,.15,.37,.15],[4.74,.15,.26,.39],[5.58,.52,.36,.14]])
    cyl(g,iron,0,y,0,r,h,t,8);
  cyl(g,'#bc924d',0,1.16,0,.15,.11);
  cyl(g,lampGlow,0,5.14,0,.3,.68,.41,6);
  for(let j=0;j<6;j++){
    let a=TAU*j/6;
    rod(g,iron,[sin(a)*.31,4.79,cos(a)*.31],[sin(a)*.44,5.5,cos(a)*.44],.035);
  }
  ball(g,iron,0,5.85,0,.116);
  if(banner){
    for(let y of [2.06,4.29]){
      box(g,iron,.79*banner,y,0,1.78,.056,.056);
      ball(g,'#cda760',1.71*banner,y,0,.09);
    }
    plane(g,flagArt,.884*banner,3.18,.014,1.32,2.25);
    plane(g,flagArt,.884*banner,3.18,-.014,1.32,2.25).rotation.y=PI;
  }
}
function bench(x,z,a){
  const g=group(campus,x,0,z,a);
  block(x,z,abs(cos(a))*2.4+.7,abs(sin(a))*2.4+.7,1.1).bench=a;
  shade(g,0,0,4,1.95);
  for(let s of [-1,1]){
    for(let t of [-1,1])box(g,iron,1.18*s,.34,t*.32,.085,.65,.085);
    box(g,iron,1.18*s,.76,0,.105,.073,.78);
    box(g,iron,1.18*s,.85,-.36,.09,.94,.08).rotation.x=-.17;
  }
  for(let i=0;i<5;i++)box(g,'#874930',0,.5,-.29+i*.15,3,.09,.13);
  for(let i=0;i<4;i++)box(g,'#884627',0,.72+i*.16,-.35-i*.038,3,.135,.08).rotation.x=-.17;
}
const litterMats=leafColors.Fall.slice(0,5).map(c=>persistent(c,{side:T.DoubleSide,depthWrite:false}));
function leafGeo(){
  return form('maple',()=>{
    const s=new T.Shape();
    const p=[[0,1],[.22,.56],[.45,.72],[.4,.16],[.8,.47],[.72,.14],[1,.02],[.44,-.48],[.55,-.72],[.06,-.61],[.05,-1]];
    for(let [x,y] of p)s.lineTo(x,y);
    for(let [x,y] of p.slice().reverse())s.lineTo(-x,y);
    return new T.ShapeGeometry(s);
  });
}
function litter(x,z,y,s,p=scene){
  const shape=p===scenery?form('groundLeaf',()=>{
    let s=new T.Shape();
    s.moveTo(-.85,.24);s.lineTo(-.38,.2);s.lineTo(0,1);s.lineTo(.37,.22);s.lineTo(.91,.46);s.lineTo(.14,-.63);s.closePath();
    return new T.ShapeGeometry(s);
  }):leafGeo();
  const m=mesh(p,shape,pick(litterMats),x,y,z,s,s,s);m.rotation.set(-PI/2,0,rnd(0,TAU));
  m.castShadow=false;return m;
}
const hedge=persistent('#58823a'),sage=persistent('#87a83a');
// Blades of grass are strokes themselves. Without depth of their own they get no contour.
const grassMats=['#58823a','#87a83a'].map(c=>persistent(c,{depthWrite:false}));
function shrub(x,z,r=1){
  const g=group(scenery,x,0,z);
  shade(g,0,0,r*3.19,r*2.5);
  for(let i=0;i<5;i++){
    const s=r*rnd(.49,.85);
    ball(g,i%3?sage:hedge,rnd(-.72,.72)*r,.41*r,rnd(-.54,.54)*r,s,s*rnd(.68,1.22),s,0);
  }
}
// Hedges by the halls, and grass, flowers and fallen leaves on the lawns of the two Greens.
function dressGreens(){
  mobileFlags=group(scene);
  for(let s of [-1,1])lamp(-10,s*6.52,s,PI/2,mobileFlags);
  mobileFlags.position.y=elevation(-10,0);batch(mobileFlags);
  const row=(x,z,X,Z,gap=1.9)=>{
    const n=max(1,round(hypot(X-x,Z-z)/gap));
    for(let i=0;i<=n;i++){const a=lerp(x,X,i/n),b=lerp(z,Z,i/n),r=rnd(.75,1.2);if(!onWay(a,b,.9)&&!isBlocked(a,b,.55)&&!doors.some(d=>hypot(d.x+d.dx*2-a,d.z+d.dz*2-b)<3.6))shrub(a,b,r)}
  };
  for(const x of [-38,-62.6])row(x,-21,x,21);
  row(34.2,-7.6,34.2,-4);row(34.2,9.4,34.2,13);row(-22.5,-62.4,-13,-62.4);row(12,-62.4,18,-62.4);row(37.2,61,37.2,65.4);row(37.2,79.6,37.2,84);
  row(-55.4,-82,-55.4,-49);row(-36.6,-82,-36.6,-49);row(-64.4,30,-64.4,52);row(-44.4,30,-44.4,52);row(-71.6,62.6,-71.6,66.6);row(-71.6,78,-71.6,82.4);
  row(-124,-53,-124,-42.5);row(-124,-28,-124,-18);row(159,115,159,126);row(159,148,159,159);row(-20,141.4,-11,141.4);row(-20,131.2,-11,131.2);
  const spot=(l,r,n,s)=>{for(let k=0;k<9;k++){const x=rnd(l,r),z=rnd(n,s);if(!onWay(x,z,.12)&&!isBlocked(x,z,.2))return [x,z]}return null};
  // Work through small squares, so that the list of walks nearby stays short.
  const lawn=(l,r,n,s,blades,leaves)=>{
    for(let x=l;x<r;x+=20)for(let z=n;z<s;z+=20){
      const X=min(r,x+20),Z=min(s,z+20),k=(X-x)*(Z-z)/400;
      for(let i=0;i<blades*k;i++){
        const q=spot(x,X,z,Z);if(!q)continue;
        const h=rnd(.055,.169),y=elevation(...q)-elevation(q[0],q[1]);
        for(let k=-1;k<=1;k+=2){
          const o=mesh(scenery,form('blade',()=>new T.ConeGeometry(1,1,3)),grassMats[+(i%3>0)],q[0]+k*.046,h*.39+y,q[1],.043,h,.025);
          o.rotation.z=-k*.41;o.castShadow=false;
        }
        if(i%19===0)ball(scenery,pick([white,'#ffd050',white]),q[0],h,q[1],.074,.038,.072,0).castShadow=false;
      }
      for(let i=0;i<leaves*k;i++){const q=spot(x,X,z,Z);if(q)litter(q[0],q[1],rnd(.033,.047),rnd(.042,.14),scenery)}
    }
  };
  lawn(-32,28,-50,84,130,46);lawn(-102,-62,-78,82,60,26);lawn(100,200,-12,14,34,16);
}
