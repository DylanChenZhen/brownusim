const bark=['#583628','#623b2a','#593327','#71412a'];
const leafColors={
  Fall:['#d9541f','#e58a2a','#f2b941','#b8321c','#dd6a2a','#c3bd52','#98a04a'],
  Winter:['#b3a49b','#a99a90','#bdb0a6','#ada19a','#b8aba0','#a3958d','#9d938d'], // Bare twigs, from afar
  Spring:['#f0aeb4','#b4c765','#c9d47c','#e79ba6','#f8d3cc','#8fb060','#6f9a5c'],
  Summer:['#74a04a','#94b352','#aec163','#5c8a4a','#87a749','#a8b65c','#6b9150']
};
// Crown colours by tree colour and shade. applyWeather() sets each season's colours before the first frame.
const treeMats=leafColors.Fall.map((color,i)=>[.74,.92,1,1.17].map(f=>paletteMat(new T.Color(color).multiplyScalar(f))));
// Trees share a few shapes: a full elm, a rounder one and a slender street tree, each with a simple version for the
// distance. Up to a few thousand are placed, and packForest() draws those in view.
const forest=[], treeKinds=[];
const woodMat=persistent('#ffffff',{vertexColors:true}),crownMat=persistent('#ffffff',{vertexColors:true});
// Leaves, branches and trunks between the camera and Bruno dissolve, so the camera need not dodge every tree and a
// flight among them never hides him.
// updateCamera() sets how far that reaches; other cameras leave it at 0.
const leafGap={value:0},leafSide={value:2.6}; // Off to the sides only the nearest leaves go, and more of them on a web.
woodMat.defines={LOOSE:''};crownMat.defines={LOOSE:''};
woodMat.onBeforeCompile=crownMat.onBeforeCompile=s=>{
  s.uniforms.snowCover=snowCover;
  s.uniforms.leafGap=leafGap;s.uniforms.leafSide=leafSide;
  s.fragmentShader='uniform float leafGap,leafSide,snowCover;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+snowLook).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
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
const treeNear=()=>({Low:48,Medium:60})[detailLevel()]??75, treeReach=()=>({Low:120,Medium:210,High:330})[detailLevel()]??250;
const nearTrees=160;
function growForest(){
  // See crowns.js. The draws of the shapes that were made here before keep the rest of the layout where it is.
  for(const [n,draws] of [270,270,25].entries()){
    skipRandom(draws);const near=treeShape(n,true),far=treeShape(n,false),kind=[];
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
  treeKinds.forEach((kind,i)=>kind.forEach((m,j)=>{m.count=counts[i][j>>1];m.visible=m.count>0&&!(j&1&&state.season==='Winter');if(!m.count)return;upload(m.instanceMatrix,m.count*16);if(j&1)upload(m.instanceColor,m.count*3)}));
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
// Lamps and benches are furniture: see furniture.js for their shapes and sizes.
function lamp(x,z,banner=0,angle=PI/2,parent=campus){
  lamps.push({x,z,parent});furnish('lamp',x,z,angle,{parent});
  if(!banner)return;
  const g=group(parent,x,0,z,angle);
  for(const y of [1.8,3.66]){box(g,iron,.6*banner,y,0,1.32,.045,.045);ball(g,'#cda760',1.29*banner,y,0,.07)}
  for(const s of [0,PI])plane(g,flagArt,.7*banner,2.73,s?-.014:.014,1.08,1.84).rotation.y=s;
}
function bench(x,z,a){furnish('bench',x,z,a)}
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
