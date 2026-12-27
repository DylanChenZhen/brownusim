// College Hill at true scale. tools/make_map.py turns OpenStreetMap and USGS elevation data into campus.json:
// lengths in decimetres, each point relative to the one before. x runs east along College Street, z south.
const [mapWest,mapNorth,mapEast,mapSouth]=campusData.bounds, {cell:groundCell,nx:groundX,nz:groundZ}=campusData;
const riverLevel=campusData.water/10;
const heights=new Float32Array(groundX*groundZ);
campusData.ground.reduce((h,d,i)=>{h+=d;heights[i]=h/10;return h},0);
// The survey is smoothed over 10 m. Between the halls of Pembroke the walk to Andrews Commons lies in a hollow: [x, z, height].
for(const [x,z,y] of [[100,-450,4.9],[110,-450,4.9],[120,-450,5.9],[90,-440,7],[100,-440,5.1],[110,-440,5.1],[120,-440,6.8],[90,-430,7.1],[100,-430,5.5],[110,-430,5.4],[120,-430,6.7],[100,-420,5.7],[110,-420,5.4],[120,-420,6.1],[120,-410,5],
  // By Alumnae Hall a wall of slate parts the lawns by Meeting Street from the higher ones behind (see pembrokeLawn).
  [100,-340,4.9],[110,-340,4.55],[120,-340,3.7],[90,-350,5.95],[100,-350,5.9],[110,-350,5.85],
  // Before the Engineering Research Center the lawn climbs from the court on Brook Street to the plaza of the Commons.
  [360,-10,-8.6],[370,-10,-8],[380,-10,-7.2],[390,-10,-6.2],[400,-10,-6.2],[410,-10,-6.2],[400,-20,-6.2],[410,-20,-6.2],[390,-20,-6.4],[370,0,-8.4],[380,0,-7.6],[390,0,-6.2],[400,0,-6.2],[410,0,-6.2],
  [370,10,-8.7],[380,10,-8.2],[390,10,-6.2],[400,10,-6.2],[410,10,-6.2],[360,20,-9],[370,20,-9],[380,20,-9],[390,20,-6.2],[400,20,-6.2],[410,20,-6.2],[360,30,-9],[370,30,-9],[380,30,-9],
  // The slope behind the seats of the amphitheater on Simmons Quad.
  [120,0,-4.4],[120,10,-4.4],[130,0,-5.1],[130,10,-5.1],[140,0,-6.45],[140,10,-6.45],
  // Starr Plaza stands above the court of Stephen Robert Hall.
  [290,230,-11.75],[290,240,-11.8],[300,220,-12.2],[300,230,-13.2],[300,240,-13.25],[310,220,-12.6],[310,230,-13.25],[310,240,-13.3],[300,250,-13.15],[310,250,-13.35],[320,250,-13.5]])
  heights[(z-mapNorth)/groundCell*groundX+(x-mapWest)/groundCell]=y;
// Points as a flat [x,z,x,z,…] array in metres.
function unpack(list){
  const out=new Float32Array(list.length);let x=0,z=0;
  for(let i=0;i<list.length;i+=2){x+=list[i];z+=list[i+1];out[i]=x/10;out[i+1]=z/10}
  return out;
}
// The ground is made of triangles: each cell is split from its north-east to its south-west corner. The mesh in
// ground.js uses the same ones, so feet, wheels and paths meet it exactly.
// Squares with outdoor stairs: there the ground is their ramp (see stairs.js).
const stairCells=new Uint8Array(groundX*groundZ);
function elevation(x,z){
  const u=clamp((x-mapWest)/groundCell,0,groundX-1.0001),v=clamp((z-mapNorth)/groundCell,0,groundZ-1.0001);
  const i=u|0,j=v|0,a=u-i,b=v-j,k=j*groundX+i;
  const p=heights[k],q=heights[k+1],r=heights[k+groundX],s=heights[k+groundX+1],h=a+b<1?p+(q-p)*a+(r-p)*b:s+(r-s)*(1-a)+(q-s)*(1-b);
  return stairCells[k]?stairLevel(k,x,z,h):h;
}
// The ground in view beyond the edge of the map falls away slowly.
const outland=1500;
const beyond=(x,z)=>lerp(elevation(x,z),-26,clamp(max(mapWest-x,x-mapEast,mapNorth-z,z-mapSouth,0)/outland,0,1));
// Heights in movement, networking and saved activity positions are heights above the local street. Interior scenes
// have their own level floors.
const streetHeight=(x,z)=>state.activity?.room?0:elevation(x,z);
const groundNormal=(x,z,r=1,out=V())=>out.set(elevation(x-r,z)-elevation(x+r,z),2*r,elevation(x,z-r)-elevation(x,z+r)).normalize();
const upright=V(0,1,0),faceOut=V(0,0,1),slopeV=V(),slopeQ=new T.Quaternion(),slopeR=new T.Quaternion();
// Stand both axles on the ground and lay the soft shadow on it. A walking figure stays upright.
function roadPose(model,shadow,x,z,heading,mode,bank=0){
  if(state.activity?.room)slopeV.copy(upright);else groundNormal(x,z,mode===2?1.24:.83,slopeV);
  shadow.quaternion.setFromUnitVectors(faceOut,slopeV);
  model.quaternion.setFromAxisAngle(upright,heading);
  if(mode===1||mode===2)model.quaternion.premultiply(slopeQ.setFromUnitVectors(upright,slopeV));
  if(bank)model.quaternion.multiply(slopeR.setFromAxisAngle(faceOut,bank));
}
// Keep the camera above the ground all along its arm.
function clearStreet(anchor,arm){
  for(let t=.25;t<=1;t+=.25)arm.y=max(arm.y,(.42+elevation(anchor.x+arm.x*t,anchor.z+arm.z*t)-anchor.y)/t);
}

// ---------- The river. The ground carries on across it at the height of its banks and bridges; ground.js cuts the open
// water out of it.
const riverOutline=unpack(campusData.areas.find(a=>a[3]==='Providence River')[1]);
// Straight decks from (x,z) to (X,Z). `left` and `right` are how far they reach to each side.
const decks=campusData.decks.map(([left,right,p])=>{const [x,z,X,Z]=unpack(p),l=hypot(X-x,Z-z);return {x,z,X,Z,l,ux:(X-x)/l,uz:(Z-z)/l,left:left/10,right:right/10}});
// Beside the bridge of College Street lie two footbridges of brick, with open water between them and the roadway (aerial photograph
// of March 2026). The map has the northern one as part of the road's deck.
decks[0].left=-7.1;decks.push({...decks[0],left:-16.6,right:-11});Object.assign(decks[10],{left:-2.6});
{const d=decks[12];d.l=8.7;d.X=d.x+d.ux*8.7;d.Z=d.z+d.uz*8.7}
for(const i of [10,12,15])decks[i].brick=true;
decks.splice(13,1); // It lay across the southern one.
// Each square of the ground: 0 land, 1 open water, 2 the river's edge.
const wetCells=new Uint8Array(groundX*groundZ);
{
  const p=riverOutline;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const n=Math.ceil(hypot(p[i]-p[j],p[i+1]-p[j+1])*4);
    for(let k=0;k<=n;k++){
      const u=floor((lerp(p[j],p[i],k/n)-mapWest)/groundCell),v=floor((lerp(p[j+1],p[i+1],k/n)-mapNorth)/groundCell);
      if(u>=0&&v>=0&&u<groundX-1&&v<groundZ-1)wetCells[v*groundX+u]=2;
    }
  }
  for(let v=0;v<groundZ-1;v++)for(let u=0,was=2;u<groundX-1;u++){
    const k=v*groundX+u;
    if(wetCells[k]!==2)wetCells[k]=was!==2?was:+insidePolygon(p,mapWest+(u+.5)*groundCell,mapNorth+(v+.5)*groundCell);
    was=wetCells[k];
  }
}
// Courts dug into the ground: [west, north, east, south] of the hole, and its floors from the outside in, each [west, north, east, south,
// height]. ground.js cuts the hole out of the land like the river. Behind the hub of the Graduate Center three steps of concrete
// go down round a floor, seen from the air in 2024, 2025 and 2026 (see gradCourt).
const pits=[{hole:[173.1,348.7,191.9,356.4],floors:[[173.1,348.7,191.9,356.4,-13.9],[175.7,348.7,189.4,353.8,-14.6],[176.9,348.7,188.1,352.6,-15]]}];
for(const {hole:[l,n,r,s]} of pits)for(let i=floor((l-mapWest)/groundCell);i<=floor((r-mapWest)/groundCell);i++)for(let j=floor((n-mapNorth)/groundCell);j<=floor((s-mapNorth)/groundCell);j++){wetCells[j*groundX+i]=2;stairCells[j*groundX+i]=1}
const pitHoles=pits.map(({hole:[l,n,r,s]})=>[l,n,r,n,r,s,l,s]);
function wetCell(x,z){
  const u=floor((x-mapWest)/groundCell),v=floor((z-mapNorth)/groundCell);
  return u<0||v<0||u>=groundX-1||v>=groundZ-1?0:wetCells[v*groundX+u];
}
function onDeck(x,z){
  for(const d of decks){
    const a=(x-d.x)*d.ux+(z-d.z)*d.uz,b=(z-d.z)*d.ux-(x-d.x)*d.uz;
    if(a>=0&&a<=d.l&&b>=d.left&&b<=d.right)return true;
  }
  return false;
}
// Open water: false on land and on the bridges.
function inRiver(x,z){
  const k=wetCell(x,z);
  return !!k&&(k===1||insidePolygon(riverOutline,x,z))&&!onDeck(x,z);
}
// Whether a circle reaches past the edge of a quay or bridge.
const atQuay=(x,z,r)=>(wetCell(x-r,z)||wetCell(x+r,z)||wetCell(x,z-r)||wetCell(x,z+r))&&(inRiver(x-r,z)||inRiver(x+r,z)||inRiver(x,z-r)||inRiver(x,z+r));

// ---------- Walls, in a grid of 16 m squares so that a step only checks those nearby
const wallCell=16, wallGrid=new Map(), noWalls=[];
const wallKey=(x,z)=>floor(x/wallCell)*4096+floor(z/wallCell);
// Buildings with a passage through them stand in the grid in pieces: see passages.js.
function addWall(b){for(const w of openedWall(b))standWall(w)}
function standWall(b){
  for(let i=floor((b.l-1.5)/wallCell);i<=floor((b.r+1.5)/wallCell);i++)for(let j=floor((b.n-1.5)/wallCell);j<=floor((b.s+1.5)/wallCell);j++){
    const k=i*4096+j;if(!wallGrid.has(k))wallGrid.set(k,[]);wallGrid.get(k).push(b);
  }
}
const wallsAt=(x,z)=>wallGrid.get(wallKey(x,z))??noWalls;
// Every wall whose square touches a box.
function wallsIn(l,r,n,s){
  const out=new Set();
  for(let i=floor(l/wallCell);i<=floor(r/wallCell);i++)for(let j=floor(n/wallCell);j<=floor(s/wallCell);j++)
    for(const b of wallGrid.get(i*4096+j)??noWalls)out.add(b);
  return out;
}
function insidePolygon(p,x,z){
  let odd=false;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)
    if(p[i+1]>z!==p[j+1]>z&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])odd=!odd;
  return odd;
}
// A circle against a box or, for buildings from the map, the outline of their walls.
function touching(b,x,z,r){
  if(x<b.l-r||x>b.r+r||z<b.n-r||z>b.s+r)return false;
  if(!b.poly)return (x-clamp(x,b.l,b.r))**2+(z-clamp(z,b.n,b.s))**2<r*r;
  const p=b.poly;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1],t=clamp(((x-p[j])*dx+(z-p[j+1])*dz)/(dx*dx+dz*dz||1),0,1);
    if((p[j]+dx*t-x)**2+(p[j+1]+dz*t-z)**2<r*r)return true;
  }
  return insidePolygon(p,x,z);
}
// How far along a line from (x,z) by (dx,dz) it enters a wall grown by `pad`: 0 to 1, or Infinity.
function entersWall(b,x,z,dx,dz,pad){
  dx||=1e-7;dz||=1e-7;
  const x1=(b.l-pad-x)/dx,x2=(b.r+pad-x)/dx,z1=(b.n-pad-z)/dz,z2=(b.s+pad-z)/dz;
  const start=max(0,min(x1,x2),min(z1,z2)),end=min(1,max(x1,x2),max(z1,z2));
  if(start>end)return Infinity;
  if(!b.poly)return start;
  if(insidePolygon(b.poly,x,z))return 0;
  // Each side is a strip as wide as `pad` on both hands, with a round end at every corner.
  let best=Infinity;const p=b.poly,dd=dx*dx+dz*dz;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const ox=p[j]-x,oz=p[j+1]-z,near=ox*ox+oz*oz-pad*pad;if(near<0)return 0;
    const toward=ox*dx+oz*dz,root=toward*toward-dd*near;if(root>=0&&toward>0){const t=(toward-sqrt(root))/dd;if(t<=1)best=min(best,t)}
    const ex=p[i]-p[j],ez=p[i+1]-p[j+1],cross=dx*ez-dz*ex;if(abs(cross)<1e-9)continue;
    const l=hypot(ex,ez),wide=pad*l/abs(cross),mid=(ox*ez-oz*ex)/cross,t=max(0,mid-wide),u=((dx*t-ox)*ex+(dz*t-oz)*ez)/(l*l);
    if(u>=0&&u<=1&&t<=1&&mid+wide>=0)best=min(best,t);
  }
  return best;
}
