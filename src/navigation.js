// Ways across the city: the real walks and streets of the map, joined into one network. Built the first time a route
// is needed. Ends that lie close together are joined, and lines that cross meet at the crossing.
const nav={route:[],goal:null,x:Infinity,z:0,radius:0};
const net={cell:24,segs:null,walk:new Map()};
// How much longer a metre of each kind feels: [on foot, on wheels]. Walkers keep to the walks and cart drivers to the
// streets. `k` is the kind in `walks` and `roads`; motorways and bus lanes are left out.
const wayCost={f:[1,1.1],w:[1,1.25],x:[1.1,1.1],S:[1.1,8],link:[1.1,1.1],v:[1.35,1.05],r:[1.7,1],u:[1.7,1],l:[1.7,1],t:[2.1,1],s:[2.5,1],p:[2.8,1]};
const segKey=(i,j)=>i*2048+j;
// Every square of the grid that a line passes, once each.
function cellsAlong(x,z,X,Z,each){
  const c=net.cell,n=Math.ceil(hypot(X-x,Z-z)/c*2.5)+1;let was=-1;
  for(let k=0;k<=n;k++){
    const key=segKey(floor((lerp(x,X,k/n)-mapWest)/c),floor((lerp(z,Z,k/n)-mapNorth)/c));
    if(key!==was)each(was=key);
  }
}
function buildNet(){
  const ax=[],az=[],bx=[],bz=[],line=[],cost=[],grid=new Map(),cuts=[],margin=1.4;
  const inside=(x,z)=>x>world.minX+margin&&x<world.maxX-margin&&z>world.minZ+margin&&z<world.maxZ-margin;
  const ends=[];let lines=0;
  const add=(p,kind)=>{
    const n=p.length;lines++;
    for(let i=0;i<n-2;i+=2){
      if(!inside(p[i],p[i+1])||!inside(p[i+2],p[i+3])||hypot(p[i+2]-p[i],p[i+3]-p[i+1])<.05)continue;
      const s=ax.length;ax.push(p[i]);az.push(p[i+1]);bx.push(p[i+2]);bz.push(p[i+3]);line.push(lines);cost.push(wayCost[kind]);cuts.push([0,1]);
      if(i===0)ends.push([s,0]);if(i===n-4)ends.push([s,1]);
      cellsAlong(p[i],p[i+1],p[i+2],p[i+3],k=>{const l=grid.get(k);if(l)l.push(s);else grid.set(k,[s])});
    }
  };
  for(const w of walks)add(w.p,w.k==='s'?'S':w.k);
  for(const r of roads)if(wayCost[r.k]&&r.k!=='b')add(r.p,r.k);
  // On ordinary days the way through the Van Wickle Gates is one of the arches at the sides.
  for(const [z,a,b] of [[gateZ-7.8,2.8,1.3],[gateZ+7.8,-3,1.6]])add([gateX-6.5,z+a,gateX-3.2,z,gateX+3.4,z,gateX+6.9,z+b],'f');
  // Where two lines cross, both get a node.
  for(const list of grid.values())for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const a=list[i],b=list[j];if(line[a]===line[b]&&b-a<2)continue;
    const dx=bx[a]-ax[a],dz=bz[a]-az[a],ex=bx[b]-ax[b],ez=bz[b]-az[b],q=dx*ez-dz*ex;if(abs(q)<1e-6)continue;
    const ox=ax[b]-ax[a],oz=az[b]-az[a],t=(ox*ez-oz*ex)/q,u=(ox*dz-oz*dx)/q;
    if(t>=0&&t<=1&&u>=0&&u<=1){cuts[a].push(t);cuts[b].push(u)}
  }
  // An end that stops just short of another line is joined to it.
  const links=[];
  for(const [s,end] of ends){
    const x=end?bx[s]:ax[s],z=end?bz[s]:az[s];let best=3.6,at=-1,where=0;
    const i=floor((x-mapWest)/net.cell),j=floor((z-mapNorth)/net.cell);
    for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const o of grid.get(segKey(i+u,j+v))??noWalls){
      if(line[o]===line[s])continue;
      const dx=bx[o]-ax[o],dz=bz[o]-az[o],t=clamp(((x-ax[o])*dx+(z-az[o])*dz)/(dx*dx+dz*dz),0,1),d=hypot(ax[o]+dx*t-x,az[o]+dz*t-z);
      if(d<best){best=d;at=o;where=t}
    }
    if(at<0||best<.05)continue;
    cuts[at].push(where);
    if(best>.5)links.push([x,z,lerp(ax[at],bx[at],where),lerp(az[at],bz[at],where)]);
  }
  // Points within half a metre are one node.
  const xs=[],zs=[],spots=new Map(),spot=(i,j)=>i*65536+j;
  const node=(x,z)=>{
    const i=round(x-mapWest),j=round(z-mapNorth);
    for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const n=spots.get(spot(i+u,j+v));if(n!==undefined&&hypot(xs[n]-x,zs[n]-z)<.55)return n}
    spots.set(spot(i,j),xs.length);xs.push(x);zs.push(z);return xs.length-1;
  };
  const A=[],B=[],len=[],costs=[],squares=new Map();
  const edge=(a,b,c)=>{
    if(a===b)return;
    const e=A.length;A.push(a);B.push(b);len.push(hypot(xs[a]-xs[b],zs[a]-zs[b]));costs.push(c);
    cellsAlong(xs[a],zs[a],xs[b],zs[b],k=>{const l=squares.get(k);if(l)l.push(e);else squares.set(k,[e])});
  };
  for(let s=0;s<ax.length;s++){
    const list=cuts[s];if(list.length>2)list.sort((a,b)=>a-b);
    let last=-1;
    for(const t of list){const n=node(lerp(ax[s],bx[s],t),lerp(az[s],bz[s],t));if(last>=0)edge(last,n,cost[s]);last=n}
  }
  for(const [x,z,X,Z] of links)edge(node(x,z),node(X,Z),wayCost.link);
  // The edges at each node, packed one node after the other.
  const n=xs.length,first=new Int32Array(n+1),at=new Int32Array(A.length*2);
  for(let e=0;e<A.length;e++){first[A[e]+1]++;first[B[e]+1]++}
  for(let i=0;i<n;i++)first[i+1]+=first[i];
  const fill=first.slice();
  for(let e=0;e<A.length;e++){at[fill[A[e]]++]=e;at[fill[B[e]]++]=e}
  // Separate little networks (a roof terrace, a path cut off by the edge of the map) are no use for a route.
  const part=new Int32Array(n).fill(-1),sizes=[];
  for(let i=0;i<n;i++)if(part[i]<0){
    const id=sizes.length,todo=[i];part[i]=id;let size=0;
    while(todo.length){const v=todo.pop();size++;for(let k=first[v];k<first[v+1];k++){const e=at[k],o=A[e]===v?B[e]:A[e];if(part[o]<0){part[o]=id;todo.push(o)}}}
    sizes.push(size);
  }
  Object.assign(net,{n,x:Float32Array.from(xs),z:Float32Array.from(zs),a:Int32Array.from(A),b:Int32Array.from(B),len:Float32Array.from(len),costs,first,at,squares,part,main:sizes.indexOf(max(...sizes)),
    cost:new Float64Array(n),prev:new Int32Array(n),seen:new Int32Array(n),done:new Int32Array(n),run:0});
}
// The closed central gates count as a wall. Their own check is in isBlocked().
const closedGate={l:gateX-.42,r:gateX+.42,n:gateZ-4.1,s:gateZ+4.1,h:9,x:gateX,z:gateZ};
let wallRun=0;
const riverEast=riverOutline.reduce((m,v,i)=>i%2?m:max(m,v),-Infinity);
const pointGap=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);return (a+u*t-x)**2+(b+v*t-z)**2};
// Whether a line comes within `pad` of an outline. Exact, also for a line that grazes a corner or runs along a wall.
function nearOutline(p,x,z,X,Z,pad){
  const l=min(x,X)-pad,r=max(x,X)+pad,n=min(z,Z)-pad,s=max(z,Z)+pad,far=pad*pad,dx=X-x,dz=Z-z;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const a=p[j],b=p[j+1],c=p[i],d=p[i+1];
    if(a<l&&c<l||a>r&&c>r||b<n&&d<n||b>s&&d>s)continue;
    const ex=c-a,ez=d-b,q=dx*ez-dz*ex;
    if(abs(q)>1e-9){const t=((a-x)*ez-(b-z)*ex)/q,u=((a-x)*dz-(b-z)*dx)/q;if(t>=0&&t<=1&&u>=0&&u<=1)return true}
    if(pointGap(x,z,a,b,c,d)<far||pointGap(X,Z,a,b,c,d)<far||pointGap(a,b,x,z,X,Z)<far||pointGap(c,d,x,z,X,Z)<far)return true;
  }
  return insidePolygon(p,x,z);
}
// Whether a box touches a square of the ground that has water in it.
function wetNear(l,n,r,s){
  for(let x=l;;x=min(r,x+groundCell)){
    for(let z=n;;z=min(s,z+groundCell)){if(wetCell(x,z))return true;if(z>=s)break}
    if(x>=r)return false;
  }
}
// Whether a traveller this wide can go straight from a to b: no wall, quay or closed gate in the way.
function clearWay(x,z,X,Z,pad){
  const hit=b=>{
    if(b.r<min(x,X)-pad||b.l>max(x,X)+pad||b.s<min(z,Z)-pad||b.n>max(z,Z)+pad)return false;
    // A low wall may stand in a hollow between two higher ends.
    const low=min(elevation(x,z),elevation(X,Z),elevation(b.x,b.z));if(b.h+(b.base??0)-low<=.12&&b!==closedGate)return false;
    if(b.underside&&b.base+b.underside-max(elevation(x,z),elevation(X,Z))>2.35)return false; // Under an arch.
    return b.poly?nearOutline(b.poly,x,z,X,Z,pad):entersWall(b,x,z,X-x,Z-z,pad)<=1;
  };
  if(hit(closedGate))return false;
  wallRun++;
  const c=wallCell,l=floor((min(x,X)-pad)/c),r=floor((max(x,X)+pad)/c),n=floor((min(z,Z)-pad)/c),s=floor((max(z,Z)+pad)/c),dx=X-x,dz=Z-z,d=hypot(dx,dz)||1,wide=c*.71+pad;
  for(let i=l;i<=r;i++)for(let j=n;j<=s;j++){
    // Skip the squares of the box that the line itself stays clear of.
    if(abs(((i+.5)*c-x)*dz-((j+.5)*c-z)*dx)/d>wide)continue;
    for(const b of wallGrid.get(i*4096+j)??noWalls){if(b.run===wallRun)continue;b.run=wallRun;if(hit(b))return false}
  }
  // Two bridges side by side can leave a gap narrower than the traveller, so look inside the circle too.
  if(min(x,X)<riverEast+pad&&wetNear(min(x,X)-pad,min(z,Z)-pad,max(x,X)+pad,max(z,Z)+pad))for(let k=0,steps=Math.ceil(d/.4);k<=steps;k++){
    const a=lerp(x,X,k/steps),b=lerp(z,Z,k/steps);
    if(atQuay(a,b,pad)||atQuay(a,b,pad*.55)||inRiver(a,b))return false;
  }
  return true;
}
const clearSpot=(x,z,pad)=>x>world.minX+pad&&x<world.maxX-pad&&z>world.minZ+pad&&z<world.maxZ-pad&&clearWay(x,z,x,z,pad);
// The nearest spot with room for the traveller, looking outwards in rings.
// With `tight`, only where someone of that width can walk straight to.
function roomNear(x,z,pad,reach=16,tight=0){
  if(clearSpot(x,z,pad))return {x,z};
  for(let r=.5;r<=reach;r+=r<3?.5:1)for(let k=0,n=max(8,round(r*6));k<n;k++){
    const X=x+sin(k/n*TAU)*r,Z=z+cos(k/n*TAU)*r;
    if(clearSpot(X,Z,pad)&&(!tight||clearWay(x,z,X,Z,tight)))return {x:X,z:Z};
  }
  return null;
}
// Whether only steps lie between two places, whatever stands over the first of them.
function overSteps(x,z,X,Z){
  const here=[...wallsAt(x,z)].filter(b=>touching(b,x,z,.3)),n=Math.ceil(hypot(X-x,Z-z)/.4);
  for(let k=1;k<=n;k++){const a=lerp(x,X,k/n),c=lerp(z,Z,k/n);for(const b of wallsAt(a,c))if(!b.step&&!here.includes(b)&&touching(b,a,c,.3))return false}
  return true;
}
// From the head of some steps the nearest open ground may lie behind the traveller, on the far side of them. These are the
// spots nearly as near, one on each side, that only steps lead down to.
function waysDown(p,near,pad){
  const r=distance(p,near),sides=Array(12).fill(null);
  if(r<.01||![...wallsAt(p.x,p.z)].some(b=>b.step&&touching(b,p.x,p.z,.3))||!overSteps(p.x,p.z,near.x,near.z))return [near];
  for(let d=r;d<=r+3;d+=.5)for(let k=0;k<48;k++){
    const i=k>>2,q={x:p.x+sin(k/48*TAU)*d,z:p.z+cos(k/48*TAU)*d};
    if(!sides[i]&&clearSpot(q.x,q.z,pad)&&overSteps(p.x,p.z,q.x,q.z))sides[i]=q;
  }
  return [near,...sides.filter(Boolean)];
}
// What each width of traveller finds: nodes moved clear of a lamp or a railing, and which edges are open. Checked when
// a route first looks at them and remembered.
function netFor(pad){
  if(!net.n)buildNet();
  if(!net.walk.has(pad))net.walk.set(pad,{pad,wheels:pad>.8?1:0,x:net.x.slice(),z:net.z.slice(),spot:new Uint8Array(net.n),edge:new Uint8Array(net.a.length),bend:new Map()});
  return net.walk.get(pad);
}
function openNode(w,n){
  if(!w.spot[n]){
    const p=roomNear(net.x[n],net.z[n],w.pad,2.6);
    if(p){w.x[n]=p.x;w.z[n]=p.z}
    w.spot[n]=p?1:2;
  }
  return w.spot[n]===1;
}
// Whether an edge is open: 1 straight, 3 with a step to the side around a lamp, bench or trunk; 2 is closed.
function openEdge(w,e){
  if(w.edge[e])return w.edge[e]!==2;
  const a=net.a[e],b=net.b[e];w.edge[e]=2;
  if(!openNode(w,a)||!openNode(w,b))return false;
  const x=w.x[a],z=w.z[a],X=w.x[b],Z=w.z[b],l=hypot(X-x,Z-z)||1;
  if(clearWay(x,z,X,Z,w.pad)){w.edge[e]=1;return true}
  for(const side of [1,-1,1.8,-1.8,2.7,-2.7])for(const t of [.5,.25,.75]){
    const mx=lerp(x,X,t)-(Z-z)/l*side,mz=lerp(z,Z,t)+(X-x)/l*side;
    if(clearWay(x,z,mx,mz,w.pad)&&clearWay(mx,mz,X,Z,w.pad)){w.edge[e]=3;w.bend.set(e,[mx,mz]);return true}
  }
  return false;
}
// Whether a straight line runs over a driving street.
function crossesStreet(x,z,X,Z){
  let hit=false;
  cellsAlong(x,z,X,Z,k=>{
    if(!hit)for(const e of net.squares.get(k)??noWalls){
      if(net.costs[e][0]<1.5)continue;
      const a=net.a[e],b=net.b[e],dx=X-x,dz=Z-z,ex=net.x[b]-net.x[a],ez=net.z[b]-net.z[a],q=dx*ez-dz*ex;if(abs(q)<1e-6)continue;
      const ox=net.x[a]-x,oz=net.z[a]-z,t=(ox*ez-oz*ex)/q,u=(ox*dz-oz*dx)/q;
      if(t>=0&&t<=1&&u>=0&&u<=1){hit=true;return}
    }
  });
  return hit;
}
// The edges around a point, nearest first.
function edgesNear(w,p,reach){
  const c=net.cell,i=floor((p.x-mapWest)/c),j=floor((p.z-mapNorth)/c),R=Math.ceil(reach/c),seen=new Set(),out=[];
  for(let u=-R;u<=R;u++)for(let v=-R;v<=R;v++)for(const e of net.squares.get(segKey(i+u,j+v))??noWalls){
    if(seen.has(e))continue;seen.add(e);
    const a=net.a[e],b=net.b[e];if(net.part[a]!==net.main)continue;
    const x=net.x[a],z=net.z[a],dx=net.x[b]-x,dz=net.z[b]-z,t=clamp(((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1),0,1),d=hypot(x+dx*t-p.x,z+dz*t-p.z);
    if(d<reach)out.push({e,t,d,rank:d*(w.wheels?1:net.costs[e][0])});
  }
  return out.sort((a,b)=>a.rank-b.rank);
}
function joinAt(w,f){
  if(!openEdge(w,f.e))return null;
  const a=net.a[f.e],b=net.b[f.e],t=w.edge[f.e]===3?round(f.t):f.t;
  return {e:f.e,t,x:lerp(w.x[a],w.x[b],t),z:lerp(w.z[a],w.z[b],t),via:[]};
}
// Where a traveller can get onto the network: short straight legs over open ground, or, from a courtyard or behind a
// terrace, a way found square by square.
function joinNet(w,p){
  const near=edgesNear(w,p,75),out=[];
  for(let i=0;i<near.length&&i<60&&out.length<5;i++){
    const q=joinAt(w,near[i]);
    if(!q||!clearWay(p.x,p.z,q.x,q.z,w.pad))continue;
    const d=distance(p,q);q.cost=d*1.25+(d>3&&crossesStreet(p.x,p.z,q.x,q.z)?45:0);out.push(q);
  }
  if(out.length)return out;
  const R=50,n=R*2+1,from=new Int32Array(n*n).fill(-1),goals=new Map(),queue=[R*n+R];from[queue[0]]=queue[0];
  for(const f of near)for(let i=0,k=Math.ceil(net.len[f.e]/2);i<=k;i++){
    const a=net.a[f.e],b=net.b[f.e],t=i/k,x=round(lerp(net.x[a],net.x[b],t)-p.x)+R,z=round(lerp(net.z[a],net.z[b],t)-p.z)+R;
    if(x>=0&&z>=0&&x<n&&z<n&&!goals.has(z*n+x))goals.set(z*n+x,{e:f.e,t});
  }
  const at=i=>({x:p.x+i%n-R,z:p.z+floor(i/n)-R});
  for(let head=0;head<queue.length&&out.length<2;head++){
    const i=queue[head],c=at(i),g=goals.get(i),q=g&&joinAt(w,g);
    if(q&&clearWay(c.x,c.z,q.x,q.z,w.pad)&&out.every(o=>distance(o,q)>8)){
      const via=[];for(let k=i;k!==from[k];k=from[k])via.push(at(k));
      q.via=tidy([p,...via.reverse()],w.pad,99).slice(1);q.cost=via.length*1.35;out.push(q);
    }
    for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const x=i%n+u,z=floor(i/n)+v,k=z*n+x;if(x<0||z<0||x>=n||z>=n||from[k]>=0)continue;
      const d=at(k);if(!clearWay(c.x,c.z,d.x,d.z,w.pad))continue;
      from[k]=i;queue.push(k);
    }
  }
  return out;
}
// Cut the corners of a route where nothing is in the way. In between it keeps to the walks; the first and last legs may
// cross open ground.
function tidy(p,pad,slack=1.3){
  const out=[p[0]];
  for(let i=0;i<p.length-1;){
    let j=i+1;
    for(let k=min(p.length-1,i+16);k>i+1;k--){
      const a=p[i],b=p[k],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,open=(i===0||k===p.length-1)&&l<2000;let off=0;
      for(let m=i+1;m<k&&off<99;m++){const t=clamp(((p[m].x-a.x)*dx+(p[m].z-a.z)*dz)/l,0,1);off=max(off,hypot(a.x+dx*t-p[m].x,a.z+dz*t-p[m].z))}
      if(off>(open?max(slack,14):slack)||off>slack&&crossesStreet(a.x,a.z,b.x,b.z)||!clearWay(a.x,a.z,b.x,b.z,pad))continue;
      j=k;break;
    }
    out.push(p[j]);i=j;
  }
  return out;
}
// Points from one place to another along the walks and streets, clear of walls, water and the closed gates for a
// traveller this wide (metres from the middle). If walls close the goal in, the route ends as near to it as they allow.
// Barely more room than Bruno, his bike and the cart need.
const tighter={1.28:1.11,.87:.64,.78:.53};
function findWay(from,to,radius){
  const direct=[{x:from.x,z:from.z},{x:to.x,z:to.z}],w=netFor(radius),tight=tighter[radius];
  // Room for this margin at both ends. In a pocket with no way to such room, make do with a tighter margin.
  let A=roomNear(from.x,from.z,radius,16,tight),B=roomNear(to.x,to.z,radius,16,tight);
  if(tight&&(!A&&clearSpot(from.x,from.z,tight)||!B&&clearSpot(to.x,to.z,tight)))return findWay(from,to,tight);
  A??=roomNear(from.x,from.z,radius)??direct[0];B??=roomNear(to.x,to.z,radius)??direct[1];const d=distance(A,B);
  // The way out of a tight spot, then the route, then the way into one.
  const whole=mid=>[...(distance(A,from)>.01?[direct[0]]:[]),...mid,...(distance(B,to)>.01?[direct[1]]:[])];
  if(d<70&&clearWay(A.x,A.z,B.x,B.z,radius)&&(d<14||!crossesStreet(A.x,A.z,B.x,B.z)))return whole([A,B]);
  // Every way down from some steps is tried, at either end, and the shortest route decides.
  const joins=(p,near)=>waysDown(p,near,radius).flatMap(spot=>joinNet(w,spot).map(q=>({...q,spot,cost:q.cost+(distance(p,spot)-distance(p,near))*1.25})));
  const starts=joins(from,A),goals=joins(to,B);
  if(!starts.length)return tight?findWay(from,to,tight):radius===1.11?findWay(from,to,.78):direct;
  const {cost,prev,seen,done,len,costs,first,at,a:EA,b:EB}=net,run=++net.run,W=w.wheels,ids=[],keys=[],ends=new Map();
  let best=Infinity,last=-1,start=null,goal=null,near=Infinity,nearest=-1;
  const push=(i,key)=>{
    let j=ids.length;
    while(j){const p=(j-1)>>1;if(keys[p]<=key)break;ids[j]=ids[p];keys[j]=keys[p];j=p}
    ids[j]=i;keys[j]=key;
  };
  const pop=()=>{
    const id=ids[0],i=ids.pop(),key=keys.pop(),n=ids.length;
    if(n){let j=0;for(;;){let k=j*2+1;if(k>=n)break;if(k+1<n&&keys[k+1]<keys[k])k++;if(keys[k]>=key)break;ids[j]=ids[k];keys[j]=keys[k];j=k}ids[j]=i;keys[j]=key}
    return id;
  };
  const reach=(n,c,by)=>{
    if(seen[n]===run&&cost[n]<=c)return;
    seen[n]=run;cost[n]=c;prev[n]=by;push(n,c+hypot(w.x[n]-B.x,w.z[n]-B.z));
  };
  // From a point on an edge to its two ends. An edge with a step to the side is only joined at an end.
  const sides=(q,each)=>{const c=len[q.e]*costs[q.e][W],bent=w.edge[q.e]===3;if(!bent||q.t<.5)each(EA[q.e],q.cost+c*q.t);if(!bent||q.t>.5)each(EB[q.e],q.cost+c*(1-q.t))};
  for(const g of goals){
    sides(g,(n,c)=>{if(!(ends.get(n)?.c<=c))ends.set(n,{c,g})});
    for(const s of starts)if(s.e===g.e&&(s.t===g.t||w.edge[g.e]!==3)){
      const c=s.cost+g.cost+len[g.e]*costs[g.e][W]*abs(s.t-g.t);if(c<best){best=c;start=s;goal=g}
    }
  }
  starts.forEach((s,i)=>sides(s,(n,c)=>reach(n,c,-1-i)));
  while(ids.length&&keys[0]<best){
    const n=pop();if(done[n]===run)continue;done[n]=run;
    const end=ends.get(n);if(end&&cost[n]+end.c<best){best=cost[n]+end.c;last=n;goal=end.g}
    const h=(w.x[n]-B.x)**2+(w.z[n]-B.z)**2;if(h<near){near=h;nearest=n}
    for(let k=first[n];k<first[n+1];k++){
      const e=at[k],o=EA[e]===n?EB[e]:EA[e],c=cost[n]+len[e]*costs[e][W];
      if(done[o]===run||seen[o]===run&&cost[o]<=c||!openEdge(w,e))continue;
      reach(o,c,e+1);
    }
  }
  if(!goal){
    if(nearest<0)return direct;
    last=nearest;
  }
  const middle=[];
  for(let n=last;n>=0;){
    middle.push({x:w.x[n],z:w.z[n]});
    const by=prev[n];if(by<0){start=starts[-1-by];break}
    const e=by-1,bend=w.bend.get(e);if(bend)middle.push({x:bend[0],z:bend[1]});
    n=EA[e]===n?EB[e]:EA[e];
  }
  const point=p=>({x:p.x,z:p.z});
  A=start?.spot??A;B=goal?.spot??B;
  const route=tidy([A,...start.via,point(start),...middle.reverse(),...(goal?[point(goal),...goal.via.slice().reverse(),B]:[])].filter((p,i,l)=>!i||distance(p,l[i-1])>.02),radius);
  if(goal)return whole(route);
  // No way through at this margin. Perhaps there is a tighter one, or a way on foot into a courtyard too narrow for the
  // cart. If not, go as near as possible.
  for(const pad of [tight,radius===1.28&&.78])if(pad){const close=findWay(from,to,pad);if(distance(close.at(-1),to)<.01)return close}
  return whole(route).filter(p=>p!==direct[1]);
}
const wayLength=route=>{let l=0;for(let i=1;i<route.length;i++)l+=distance(route[i-1],route[i]);return l};
// Look the network over while the page is idle, a little at a time, so the first long route is as quick as the next.
setTimeout(()=>{
  if(!window.requestIdleCallback||warmup.off||!world.ready)return;
  const todo=[.78,.87,1.28];let e=0;
  const look=idle=>{
    const w=netFor(todo[0]);
    while(e<net.a.length&&idle.timeRemaining()>2)openEdge(w,e++);
    if(e===net.a.length){todo.shift();e=0}
    if(todo.length)requestIdleCallback(look);
  };
  requestIdleCallback(look);
},5000);
const trail=group(dynamic);
const trailArrows=[];
function trailPoint(i){
  const g=group(trail);
  for(let s of [-1,1]){
    const part=box(g,goldMat,s*.204,0,0,.61,.053,.134);
    part.rotation.y=-s*.63;part.castShadow=false;
  }
  trailArrows[i]=g;return g;
}
function updateRouteGuide(){
  const goal=state.target;
  trail.visible=!!goal&&!state.activity&&!state.photo&&state.mode!==3;
  if(!goal){nav.goal=null;nav.route=[];return null}
  const radius=[.78,.87,1.28,0][state.mode];
  let offCourse=false;
  // Move on past every corner already rounded: a bike may pass several between two looks at the route.
  while(nav.goal===goal&&radius===nav.radius&&nav.route.length>1){
    const [,b,c]=nav.route,dx=b.x-nav.x,dz=b.z-nav.z;
    const t=((player.x-nav.x)*dx+(player.z-nav.z)*dz)/max(.001,dx*dx+dz*dz);
    const miss=hypot(nav.x+dx*clamp(t,0,1)-player.x,nav.z+dz*clamp(t,0,1)-player.z);
    // A nearby corner may still shield a gatepost. Don't turn away from
    // it until the actual line to the following waypoint is clear.
    if(c&&(distance(player,b)<.69||t>=1&&miss<2.5)&&(!radius||clearWay(player.x,player.z,c.x,c.z,tighter[radius]))){
      nav.x=b.x;nav.z=b.z;nav.route.splice(1,1);continue;
    }
    offCourse=miss>2.2||t>1&&miss>.69;break;
  }
  if(nav.goal!==goal||radius!==nav.radius||offCourse){
    nav.x=player.x;nav.z=player.z;nav.goal=goal;nav.radius=radius;
    nav.route=radius?findWay(player,goal,radius):[player,goal];
  }
  nav.route[0]={x:player.x,z:player.z};
  let length=0,count=0;
  for(let i=1;i<nav.route.length;i++){
    const a=nav.route[i-1],b=nav.route[i],d=distance(a,b);
    if(trail.visible)for(let u=0;u<d&&count<12;u+=3.6){
      if(length+u<2.5)continue;
      const arrow=trailArrows[count]||trailPoint(count);
      arrow.visible=true;
      arrow.position.set(lerp(a.x,b.x,u/d),.103,lerp(a.z,b.z,u/d));
      arrow.position.y+=elevation(arrow.position.x,arrow.position.z);
      arrow.quaternion.setFromUnitVectors(upright,groundNormal(arrow.position.x,arrow.position.z,.5,slopeV)).multiply(slopeR.setFromAxisAngle(upright,atan2(a.x-b.x,a.z-b.z)));count++;
    }
    length+=d;
  }
  for(let i=count;i<trailArrows.length;i++)trailArrows[i].visible=false;
  return {distance:length,next:nav.route[1]||goal};
}
