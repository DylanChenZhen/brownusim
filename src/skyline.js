// Landmarks that the map's outlines can't tell: heights and walls by name, then domes, spires, towers and two monuments.
// Everything goes into the city's shared surfaces, so none of it costs a draw call. Metres; `h` is above the ground at
// the middle of the outline. Published heights: County Court House 216 ft from South Main Street, First Unitarian spire
// 189 ft 11 in, St. Stephen's tower 93 ft, World War I Monument 150 ft, Roger Williams 15 ft in a 27 ft 4 in arch.
// The other heights are counted from storeys or judged from photographs.
const skylineLooks=new Map(Object.entries({
  'Meehan Auditorium':{h:8.6,wall:'office',tint:'#e9e5dc',skin:'panel',flat:true,only:()=>false,noPlant:true},
  'Olney-Margolies Athletic Center':{h:9.2,wall:'office',tint:'#d9c8a3',skin:'panel',flat:true,only:()=>false,noPlant:true},
  'First Church of Christ, Scientist':{h:8.9,wall:'office',tint:'#efe4cb',skin:'ashlar',flat:true,only:()=>false,noPlant:true},
  'Saint Stephens Church':{h:8.4,wall:'office',tint:'#97928b',skin:'rubble',win:{kind:'lancet',trim:'#7b5b50',bay:4.6,w:1.5,h:4.8,sill:1.7,floor:8.4},flat:true,only:()=>false,noPlant:true},
  'First Unitarian Church of Providence':{h:12.2,wall:'office',tint:'#cdc8b9',skin:'ashlar',flat:true,only:()=>false,noPlant:true},
  'Old Stone Bank Building':{h:10.6,wall:'office',tint:'#a7a7a4',skin:'ashlar',flat:true,only:()=>false,noPlant:true},
  'Providence County Court House':{h:14.3,wall:'brick',tint:'#f2dccb',bare:true}
}));
const skyTint=new T.Color(),skyWalls=[];
// Places along (u) and across (v) an axis through x, z. It keeps outlines clockwise from above, as walls need them.
const axes=(x,z,ux=1,uz=0)=>(u,v)=>[x+ux*u-uz*v,z+uz*u+ux*v];
const oblong=(at,u0,u1,v0,v1)=>[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)];
const ringOf=(x,z,r,n,turn=0)=>Array.from({length:n},(_,i)=>[x+sin(turn+i*TAU/n)*r,z-cos(turn+i*TAU/n)*r]);
// A wall to bump into, land on and swing from: `q` is its outline, from `low` up to `top`.
function skyWall(q,low,top,name=''){
  const p=new Float32Array(q.flat()),xs=q.map(a=>a[0]),zs=q.map(a=>a[1]),l=min(...xs),r=max(...xs),n=min(...zs),s=max(...zs);
  const wall={x:(l+r)/2,z:(n+s)/2,l,r,n,s,w:r-l,d:s-n,h:top-low,base:low,poly:p,map:true,name};
  barriers.push(wall);addWall(wall);skyWalls.push(wall);return wall;
}
function prism(set,q,low,top,color,lid=true){
  skyTint.set(color);
  q.forEach((a,i)=>{const b=q[(i+1)%q.length];roofFace(set,[[a[0],low,a[1]],[b[0],low,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]],skyTint)});
  if(lid)roofFace(set,q.map(a=>[a[0],top,a[1]]),skyTint);
}
// The same outline narrowing towards the top.
function taper(set,q,low,top,k,color){
  const x=q.reduce((s,a)=>s+a[0],0)/q.length,z=q.reduce((s,a)=>s+a[1],0)/q.length,up=q.map(a=>[x+(a[0]-x)*k,z+(a[1]-z)*k]);skyTint.set(color);
  q.forEach((a,i)=>{const j=(i+1)%q.length,b=q[j];roofFace(set,[[a[0],low,a[1]],[b[0],low,b[1]],[up[j][0],top,up[j][1]],[up[i][0],top,up[i][1]]],skyTint)});
  if(k>.02)roofFace(set,up.map(a=>[a[0],top,a[1]]),skyTint);
}
// A round body from [radius, height] pairs. With two colours its sides alternate, like the ribs of a dome.
function lathe(set,x,z,profile,n,colors){
  for(let k=0;k<profile.length-1;k++){
    const [r,y]=profile[k],[R,Y]=profile[k+1],a=ringOf(x,z,r,n),b=ringOf(x,z,R,n);
    for(let i=0;i<n;i++){const j=(i+1)%n;skyTint.set(colors[i%colors.length]);roofFace(set,[[a[i][0],y,a[i][1]],[a[j][0],y,a[j][1]],[b[j][0],Y,b[j][1]],[b[i][0],Y,b[i][1]]],skyTint)}
  }
}
const domeOf=(r,y,rise,steps=6,to=.96)=>Array.from({length:steps+1},(_,i)=>{const a=i/steps*PI/2*to;return [r*cos(a),y+rise*sin(a)]});
// Columns that reach the ground stop a bear; those of a drum don't need to.
function columns(set,points,low,top,r,color,ground=false){for(const [x,z] of points){
  if(ground){const e=r*1.2,post={x,z,w:e*2,d:e*2,l:x-e,r:x+e,n:z-e,s:z+e,h:top-low,base:low,poly:[x-e,z-e,x+e,z-e,x+e,z+e,x-e,z+e],map:true,name:''};barriers.push(post);addWall(post)}
  lathe(set,x,z,[[r*1.35,low],[r*1.35,low+.3],[r,low+.32],[r*.86,top-.35],[r*1.4,top-.3],[r*1.4,top]],7,[color])}}
// Walls of coursed or rough stone round an outline.
function masonry(q,low,top,color,skin){const [x,z]=q[0];eachEdge(q,(a,b)=>hallWall(hallSurface(x,z),a,b,low,top,color,wallKinds[skin],null))}
// A pitched roof with its two gable ends, along the frame's u axis, and a wall under it that knows its slope.
function gable(set,at,u0,u1,v0,v1,low,eave,ridge,wall,roof,over=.35,skin){
  const mid=(v0+v1)/2,half=(v1-v0)/2,rise=ridge-eave,p=(u,v,y)=>{const [x,z]=at(u,v);return [x,y,z]};
  if(skin)masonry(oblong(at,u0,u1,v0,v1),low,eave,wall,skin);else prism(set,oblong(at,u0,u1,v0,v1),low,eave,wall,false);
  skyTint.set(wall);for(const u of [u0,u1])roofFace(set,[p(u,v0,eave),p(u,v1,eave),p(u,mid,ridge)],skyTint);
  skyTint.set(roof);const e=eave-rise*over/half;
  roofFace(set,[p(u0-over,v0-over,e),p(u1+over,v0-over,e),p(u1+over,mid,ridge+.04),p(u0-over,mid,ridge+.04)],skyTint);
  roofFace(set,[p(u1+over,v1+over,e),p(u0-over,v1+over,e),p(u0-over,mid,ridge+.04),p(u1+over,mid,ridge+.04)],skyTint);
  // The wall reaches down to the ground, so it is tall enough to swing from.
  const foot=min(low,elevation(...at((u0+u1)/2,mid))),b=skyWall(oblong(at,u0,u1,v0,v1),foot,eave+rise*.5),[ax,az]=at(0,0),[bx,bz]=at(1,0);
  b.roof={x:0,z:0,ux:bx-ax,uz:bz-az,half,span:(u1-u0)/2,hipped:0,h:eave-foot,rise};
  return b;
}
// Windows of the shared brick or concrete texture round a tower: `bays` a side, `floors` high.
function windowed(name,q,low,top,bays,floors,color){
  const [x,z]=q[0],set=surface(chunkAt(x,z),name);wallTint.set(color);
  q.forEach((a,i)=>wallQuad(set,a,q[(i+1)%q.length],low,top,0,bays/4,0,floors/4,wallTint));
}
// Arched windows and doors: a flat panel just proud of a wall. `at` runs along the wall (u) and out of it (v).
function archPanel(set,at,u,v,half,low,top,color){
  const pts=[[-half,low],[half,low],[half,top-half]];for(let i=1;i<6;i++)pts.push([half*cos(i*PI/6),top-half+half*sin(i*PI/6)]);pts.push([-half,top-half]);
  skyTint.set(color);roofFace(set,pts.map(([s,y])=>{const [x,z]=at(u+s,v);return [x,y,z]}),skyTint);
}
// A flat panel on the wall from a to b (clockwise from above), a little in front of it.
function wallPanel(set,a,b,low,top,color,out=.08){
  const l=hypot(b[0]-a[0],b[1]-a[1]),x=(b[1]-a[1])/l*out,z=(a[0]-b[0])/l*out;
  skyTint.set(color);roofFace(set,[[a[0]+x,low,a[1]+z],[b[0]+x,low,b[1]+z],[b[0]+x,top,b[1]+z],[a[0]+x,top,a[1]+z]],skyTint);
}
const glassDark='#31475a',stoneWhite='#f2ecdf',graniteGrey='#b9b7b1',copperGreen='#a9c4b0',doorWood='#4c3329';

// After a photograph of March 2023 and the state's aerial photographs of 2026: two arms with pediments cross under the dome,
// and lower blocks stand in the four corners between them.
function christianScienceDome(){
  const w=blocksByName.get('First Church of Christ, Scientist');if(!w)return;
  const x=-93.4,z=-338.1,base=w.base,low=base+w.h,top=base+12.4,set=surface(chunkAt(x,z),'roof'),cream='#efe4cb',trim='#f7efdc',tar='#4b4d52',copper=['#86bda4','#94c8b0'],flat=axes(0,0);
  // The arms: walls above the corner blocks, a cornice all round, low roofs and a pediment with an oval window at each end.
  const arms=[[[-102.4,-352.9],[-83.4,-352.4],[-84.2,-323.3],[-103.2,-323.8]],[[-78.4,-347.3],[-79,-328.1],[-109.6,-328.9],[-109.1,-348]]],mid=(a,b,t=.5)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
  for(const q of arms){
    masonry(q,low-.05,top-.5,cream,'ashlar');prism(set,widen(q,.14),top-1.75,top-1.5,trim);prism(set,widen(q,.3),top-.75,top-.4,trim);prism(set,widen(q,.62),top-.4,top,trim);skyWall(q,base,top+1.6,w.name);
    const o=widen(q,.55),rise=3.7,A=mid(o[0],o[1]),B=mid(o[2],o[3]),ridge=[[...A],[...B]];
    skyTint.set(tar);for(const [p,r] of [[o[1],o[2]],[o[3],o[0]]]){const [m,n]=p===o[1]?ridge:[ridge[1],ridge[0]];roofFace(set,[[p[0],top,p[1]],[r[0],top,r[1]],[n[0],top+rise,n[1]],[m[0],top+rise,m[1]]],skyTint)}
    for(const [a,b] of [[q[0],q[1]],[q[2],q[3]]]){
      const l=hypot(b[0]-a[0],b[1]-a[1]),at=axes(...mid(a,b),(b[0]-a[0])/l,(b[1]-a[1])/l),f=(u,v,y)=>{const [X,Z]=at(u,-v);return [X,y,Z]},h=l/2;
      skyTint.set(cream);roofFace(set,[f(-h,.05,top),f(h,.05,top),f(0,.05,top+rise-.25)],skyTint);
      for(const s of [-1,1]){const E=s*(h+.6),q0=[f(E,.65,top),f(0,.65,top+rise-.05),f(0,.65,top+rise+.45),f(E,.65,top+.5)],q1=[f(E,0,top),f(0,0,top+rise-.05),f(0,.65,top+rise-.05),f(E,.65,top)],q2=[f(E,.65,top+.5),f(0,.65,top+rise+.45),f(0,-.3,top+rise+.45),f(E,-.3,top+.5)];skyTint.set(trim);for(const p of [q0,q1,q2])roofFace(set,s<0?p:p.reverse(),skyTint)}
      for(const [r,v,c] of [[.85,.09,trim],[.6,.13,glassDark]]){skyTint.set(c);roofFace(set,Array.from({length:12},(_,i)=>f(cos(i*TAU/12)*r*.8,v,top+1.5+sin(i*TAU/12)*r)),skyTint)}
    }
  }
  // The corner blocks with a cornice and a parapet of their own.
  for(const [l,r,n,s] of [[-107.35,-100,-332,-324.87],[-88,-80.15,-332,-324.15],[-106.75,-100,-351.95,-345],[-88,-79.95,-351.35,-345]]){const q=oblong(flat,l,r,n,s);prism(set,widen(q,.12),low-1.3,low-1.1,trim);prism(set,widen(q,.36),low-.35,low,trim);prism(set,widen(q,-.15),low,low+.75,cream);prism(set,widen(q,-.6),low+.7,low+.77,tar)}
  for(const [a,b] of [[-101.9,-346.9],[-84.9,-346.9],[-101.9,-329.3],[-84.9,-329.3]]){prism(set,oblong(axes(a,b),-.8,.8,-.8,.8),top,top+3,cream);lathe(set,a,b,[[.75,top+3],[.3,top+3.3],[.85,top+4],[.8,top+4.3],[.2,top+4.8],[.1,top+5.2]],8,[trim])}
  // Tall arched windows on each front, with pale bars.
  for(const [at,out] of [[axes(x,z,0,1),14.95],[axes(x,z,0,-1),16.15],[axes(x,z,1,0),14.75],[axes(x,z,-1,0),14.75]]){
    const wallAt=(u,v)=>at(u,-out-v);
    for(const u of [-5,0,5]){archPanel(set,wallAt,u,.1,1.75,base+3.9,top-1.95,trim);archPanel(set,wallAt,u,.16,1.4,base+4.2,top-2.3,glassDark);
      for(const s of [-.62,.62])wallPanel(set,wallAt(u+s+.06,.19),wallAt(u+s-.06,.19),base+4.2,top-2.6,trim,0);for(const y of [5.6,7,8.4])wallPanel(set,wallAt(u+1.4,.19),wallAt(u-1.4,.19),base+y,base+y+.11,trim,0)}
  }
  // To Meeting Street: pilasters on tall feet, pairs of basement windows between them, and a red door under a pediment in
  // each of the corner blocks, with a window above it.
  const south=axes(-93.7,-323.55,.9997,.0263),face=(u,v)=>south(u,v),slab=(u,U,v,V,y,Y,c)=>prism(set,[face(u,v),face(U,v),face(U,V),face(u,V)],y,Y,c);
  slab(-9.5,9.5,-.1,.16,base+2.75,base+3,trim);
  for(const u of [-7.6,-2.5,2.5,7.6]){slab(u-.6,u+.6,-.1,.42,base-1.2,base+2.9,cream);slab(u-.68,u+.68,-.1,.5,base+2.75,base+3.05,trim);slab(u-.44,u+.44,-.1,.3,base+3.05,top-1.75,cream);slab(u-.55,u+.55,-.1,.42,top-2.1,top-1.75,trim)}
  for(const u of [-5.05,0,5.05])for(const s of [-.72,.72]){wallPanel(set,face(u+s-.58,0),face(u+s+.58,0),base+.7,base+2.5,trim,-.06);wallPanel(set,face(u+s-.45,0),face(u+s+.45,0),base+.82,base+2.38,glassDark,-.1)}
  for(const [u,v] of [[-105.3,-324.88],[-82.2,-324.15]]){
    const at=axes(u,v),g=elevation(u,v+.6),P=(a,b,y,Y,c,o)=>wallPanel(set,at(a,0),at(b,0),y,Y,c,-o);
    P(-.95,.95,g-.2,g+2.75,trim,.06);P(-.65,.65,g,g+1.95,'#9c2f33',.1);P(-.65,.65,g+2.03,g+2.55,glassDark,.1);prism(set,oblong(at,-1.15,1.15,-.1,.5),g+2.75,g+2.92,trim);
    skyTint.set(trim);roofFace(set,[[-1.25,g+2.92],[1.25,g+2.92],[0,g+3.65]].map(([a,y])=>{const [X,Z]=at(a,.5);return [X,y,Z]}),skyTint);for(const s of [-1,1]){const q=[[s*1.25,.5,g+2.92],[0,.5,g+3.65],[0,-.1,g+3.65],[s*1.25,-.1,g+2.92]].map(([a,b,y])=>{const [X,Z]=at(a,b);return [X,y,Z]});roofFace(set,s>0?q.reverse():q,skyTint)}
    P(-.75,.75,base+4.5,base+7,trim,.06);P(-.5,.5,base+4.75,base+6.75,glassDark,.1);
  }
  const step=elevation(-110.5,z);
  for(const u of [-4.65,0,4.65])for(const [r,h,c,v] of [[1.25,3.15,trim,.12],[.95,2.85,doorWood,.18]]){const at=axes(x,z,0,-1);wallPanel(set,at(u-r,-16.15-v),at(u+r,-16.15-v),step-.2,step+h,c,0)}
  columns(set,[-6.9,-2.4,2.4,6.9].map(v=>[x-17,z+v]),elevation(x-17,z),top-1.6,.62,trim,true);
  for(const v of [-6.9,-2.4,2.4,6.9]){const q=oblong(axes(x-17,z+v),-.85,.85,-.85,.85);prism(set,q,elevation(x-17,z+v)-.6,step+1.5,cream);prism(set,widen(q,.08),step+1.5,step+1.68,trim)}
  prism(set,oblong(axes(x,z),-17.9,-15,-8.2,8.2),top-1.6,top-.4,trim);prism(set,oblong(axes(x,z),-18.3,-15,-9.4,9.4),top-.4,top,trim);
  // Drum with its colonnade, ribbed copper dome with a ring of round-headed openings, and lantern.
  lathe(set,x,z,[[6.9,top+1.5],[6.9,top+4],[5.3,top+4],[5.3,top+9]],24,[cream]);
  columns(set,ringOf(x,z,6.3,16),top+4,top+9,.3,trim);
  for(let i=0;i<16;i++){const a=(i+.5)*TAU/16,at=axes(x+sin(a)*5.34,z-cos(a)*5.34,cos(a),sin(a));skyTint.set(glassDark);roofFace(set,[[-.4,5],[.4,5],[.4,8],[-.4,8]].map(([u,y])=>{const [X,Z]=at(u,-.05);return [X,top+y,Z]}),skyTint)}
  lathe(set,x,z,[[6.95,top+9],[6.95,top+9.7],[6.1,top+9.7]],24,[trim]);
  lathe(set,x,z,domeOf(6.1,top+9.7,7.4),24,copper);
  for(let i=0;i<12;i++){const a=(i+.5)*TAU/12,at=axes(x+sin(a)*6.05,z-cos(a)*6.05,cos(a),sin(a)),f=(u,v)=>at(u,-v);prism(set,oblong(at,-.72,.72,-.02,.8),top+9.7,top+11.35,copper[1]);archPanel(set,f,0,.05,.72,top+9.7,top+11.75,copper[1]);archPanel(set,f,0,.09,.5,top+10,top+11.45,'#2f4a48')}
  lathe(set,x,z,[[1.5,top+17],[1.5,top+17.6],[.8,top+17.6],[.8,top+19.6],[1.2,top+19.7]],10,[copper[0]]);columns(set,ringOf(x,z,1.15,8),top+17.6,top+19.7,.12,copper[1]);
  lathe(set,x,z,[...domeOf(1.2,top+19.7,1.5,3),[.12,top+21.4],[.1,top+22.2]],10,[copper[0]]);
  skyWall(ringOf(x,z,6.9,12),base,top+9.7,w.name);skyWall(ringOf(x,z,4.9,10),base,top+14,w.name);skyWall(ringOf(x,z,2.2,8),base,top+17.4,w.name);
  // Clipped hedges before the south front, an evergreen at the corner.
  const r=penRandom(1906),hedge=(a,b,v,h,t)=>clippedHedge(set,[a,v],[b,v],h,t,r);
  hedge(-101.4,-98.6,-321.9,1.7,.7);hedge(-96.2,-92.4,-321.9,1.8,.7);hedge(-89.8,-86.2,-321.9,1.7,.7);hedge(-98.4,-96.4,-321.7,1,.55);hedge(-92.2,-90,-321.7,1,.55);
  for(const [a,b,k] of [[-103.6,-322.3,1.1],[-107.6,-322.5,1],[-84.6,-321.8,1]])bush(set,a,b,k,1.5,'#5d6f3a',r);
  evergreen(-109.3,-326.4,6.6,r,'#36573f');
}
function meehanDome(){
  const w=blocksByName.get('Meehan Auditorium');if(!w)return;
  const x=408.2,z=-538.2,top=w.base+w.h,set=surface(chunkAt(x,z),'roof'),white='#f1efe9';
  lathe(set,x,z,[[36.2,top-.7],[36.2,top+.5],[35.4,top+.5]],40,['#ddd8cd']);
  lathe(set,x,z,[...domeOf(35.4,top+.5,9.4,7,.94),[2.6,top+9.9]],40,[white,'#eae7df']);
  lathe(set,x,z,[[2.6,top+9.2],[2.6,top+11.2],[0,top+11.4]],12,['#d9d5ca']);
  // A dome to walk up: steps of its height, close enough for a bear.
  for(const [r,y] of [[34.4,2],[30.8,4.4],[25.4,6.4],[18.2,8.1],[10,9.2]])skyWall(ringOf(x,z,r,20),w.base,top+y,w.name);
  meehanFront(w);
}
function omacRoof(){
  const w=blocksByName.get('Olney-Margolies Athletic Center');if(!w)return;
  const [nw,ne,se,sw]=[[505.3,-550.8],[562.6,-558],[577.7,-438.7],[520.4,-431.5]],top=w.base+w.h,set=surface(chunkAt(w.x,w.z),'roof');
  const inner=[nw,ne,se,sw].map(([x,z])=>[w.x+(x-w.x)*.93,w.z+(z-w.z)*.965]),flatQuad=(q,y,c)=>{skyTint.set(c);roofFace(set,q.map(([x,z])=>[x,y,z]),skyTint)};
  // A field of teal turf without lines on the roof, inside a tall fence with floodlights.
  flatQuad(inner,top-.1,'#3f8783');
  const spot=(u,v)=>[0,1].map(k=>lerp(lerp(inner[0][k],inner[1][k],u),lerp(inner[3][k],inner[2][k],u),v));
  inner.forEach((a,i)=>{
    const b=inner[(i+1)%4],l=hypot(b[0]-a[0],b[1]-a[1]),n=round(l/4),mesh=surface(chunkAt(w.x,w.z),'fence');
    for(let j=0;j<n;j++){
      const p=[lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n)],q=[lerp(a[0],b[0],(j+1)/n),lerp(a[1],b[1],(j+1)/n)];
      for(const [s,u,t] of [[p,0,0],[q,2,0],[q,2,1],[p,0,0],[q,2,1],[p,0,1]]){mesh.pos.push(s[0],top-.1+t*2.4,s[1]);mesh.nor.push(0,.4,1);mesh.uv.push(u,t)}
    }
  });
  for(const [u,v] of [[0,.12],[0,.5],[0,.88],[1,.12],[1,.5],[1,.88]]){const [x,z]=spot(u,v);lathe(set,x,z,[[.16,top],[.1,top+11]],5,['#6b6f70']);prism(set,ringOf(x,z,.75,4,PI/4),top+11,top+11.5,'#e8e6dc')}
  // Metal panels between the concrete, on the side towards the green.
  const at=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);return axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l)};
  for(const [a,b,list] of [[sw,nw,[[14,38],[70,92]]],[ne,se,[[20,46],[74,100]]]]){const f=at(a,b);for(const [u,U] of list)prism(set,oblong(f,u,U,-.18,.1),elevation(...f((u+U)/2,0))+3.4,top-.7,'#7a7371',false)}
}
function unitarianSpire(){
  const w=blocksByName.get('First Unitarian Church of Providence');if(!w)return;
  const x=-155.4,z=185,top=w.base+w.h,set=surface(chunkAt(x,z),'roof'),at=axes(x,z,.9986,-.0526),white='#e9e4d2',stone='#cdc8b9';
  gable(set,at,-13.4,13,-13,13,top-.5,top+.3,top+6.6,stone,'#5c5a5c');
  // Tall arched windows with crossing bars along both sides and beside the porch.
  const k=northKit({set,trimSet:set,name:w.name,trim:white}),olive='#8d8860',lead='#46505c';
  const tracery=(f,u,half,y0,y1,v,ribs=4)=>{
    archPanel(set,f,u,v,half+.35,y0-.3,y1+.35,white);archPanel(set,f,u,v+.05,half,y0,y1,lead);
    for(let i=1;i<ribs;i++){const x=u-half+i*2*half/ribs;k.poly(f,[[x-.06,v+.09,y0],[x+.06,v+.09,y0],[x+.06,v+.09,y1-half],[x-.06,v+.09,y1-half]],white);for(const s of [-1,1])k.bar(f,x,y1-half,clamp(x+s*half*.72,u-half*.86,u+half*.86),y1-half+sqrt(max(0,half*half-(clamp(x+s*half*.72,u-half*.86,u+half*.86)-u)**2))*.94,.09,v+.09,white)}
    for(let y=y0+1.2;y<y1-half;y+=1.2)k.poly(f,[[u-half,v+.08,y-.04],[u+half,v+.08,y-.04],[u+half,v+.08,y+.04],[u-half,v+.08,y+.04]],white);
  };
  for(const s of [-1,1]){const side=northFace(...at(0,s*13.12),s*-.0526*-1,s*.9986);for(const u of [-9,-3,3,9])tracery(side,u,1.45,w.base+3.3,top-1.6,.1);const front=northFace(...at(-13.55,s*10.6),-.9986,.0526);tracery(front,0,1.25,w.base+3.3,top-1.6,.1)}
  // The porch to Benefit Street: four columns on tall blocks, a pediment that a great window breaks into, and three doors.
  gable(set,at,-20.8,-13.4,-8,8,top-1.4,top-.6,top+3.4,stone,'#5c5a5c');
  const f=northFace(...at(-20.85,0),-.9986,.0526),step=elevation(...at(-21,0)),floor=step+.55;
  for(const v of [-7,-3.25,3.25,7]){const q=k.area(f,v-.75,v+.75,.1,1.7);prism(set,q,step-.5,floor+2.1,'#c9bfa8');prism(set,k.area(f,v-.85,v+.85,.05,1.8),floor+2,floor+2.2,white)}
  columns(set,[-7,-3.25,3.25,7].map(v=>f(v,.9)),floor+2.2,top-1.4,.55,white);for(const v of [-7,-3.25,3.25,7])k.solid(k.area(f,v-.75,v+.75,.1,1.7),step-.5,top-1.4);
  for(const s of [-1,1]){prism(set,k.area(f,min(s*2.45,s*8),max(s*2.45,s*8),0,1.7),top-1.4,top-.35,white);prism(set,k.area(f,min(s*2.45,s*8.4),max(s*2.45,s*8.4),0,2.1),top-.35,top-.1,white);k.poly(f,[[s*2.45,1.65,top-.12],[s*8,1.65,top-.12],[s*2.45,1.65,top+2.7]],stone);k.poly(f,s<0?[[-8.5,2.1,top-.15],[0,2.1,top+3.6],[0,-.4,top+3.6],[-8.5,-.4,top-.15]]:[[0,2.1,top+3.6],[8.5,2.1,top-.15],[8.5,-.4,top-.15],[0,-.4,top+3.6]],'#5c5a5c');k.bar(f,s*8.45,top-.25,0,top+3.5,.45,2.1,white)}
  k.poly(f,[[-2.45,1.62,top+1.6],[2.45,1.62,top+1.6],[0,1.62,top+3.2]],stone);tracery(f,0,1.95,floor+5.1,top+1.7,.12,6);
  for(const u of [-5.1,0,5.1]){const c=u===0,h=c?3.3:2.6,W=c?1:.62;k.box(f,u-W-.3,u+W+.3,0,.14,floor,floor+h+.35,white);k.poly(f,[[u-W,.17,floor],[u+W,.17,floor],[u+W,.17,floor+h],[u-W,.17,floor+h]],olive);k.poly(f,[[u-.03,.19,floor],[u+.03,.19,floor],[u+.03,.19,floor+h],[u-.03,.19,floor+h]],'#6f6b48');
    k.box(f,u-W-.5,u+W+.5,0,.4,floor+h+.35,floor+h+.6,white);if(!c){k.poly(f,[[u-1.15,.41,floor+h+.6],[u+1.15,.41,floor+h+.6],[u,.41,floor+h+1.15]],white);tracery(f,u,.55,floor+5.6,floor+8.2,.08,2)}}
  // Three granite steps the whole width of the porch, and urns on its corners and on those of the church.
  for(let i=0;i<3;i++)k.step(k.area(f,-8.6-i*.36,8.6+i*.36,-.05,2.2+i*.36),step-.6,floor-i*.18,'#c4bba8');
  for(const p of [at(-20.6,-7.8),at(-20.6,7.8),at(-13,-12.7),at(-13,12.7),at(12.6,-12.7),at(12.6,12.7)])lathe(set,...p,[[.45,top-.2],[.4,top+.5],[.2,top+.6],[.42,top+1.1],[.12,top+1.5],[0,top+1.9]],6,[white]);
  // The steeple: clock stage, two open stages and the spire, 57.9 m above Benefit Street.
  const [X,Z]=at(-11.6,0),y=elevation(...at(-24,0)),sq=(r)=>oblong(axes(X,Z,.9986,-.0526),-r,r,-r,r);
  masonry(sq(4),top,y+24.5,stone,'ashlar');prism(set,sq(4.4),y+24.5,y+25.2,white);
  for(let i=0;i<4;i++){const f=axes(X,Z,cos(i*PI/2),sin(i*PI/2));skyTint.set(white);for(const [r,v,c] of [[1.75,-4.06,white],[1.45,-4.11,'#27344c'],[.95,-4.14,'#3a4a66']]){skyTint.set(c);roofFace(set,ringOf(0,0,r,16).map(([a,b])=>{const [p,q]=f(a,v);return [p,y+22.5+b,q]}),skyTint)}
    for(const [a,b,A,B] of [[-.07,-.1,.07,1.2],[-.1,-.07,.8,.07],...[0,1,2,3,4,5,6,7].map(j=>{const t=j*PI/4,a=1.2*cos(t),b=1.2*sin(t);return [a-.1,b-.1,a+.1,b+.1]})]){skyTint.set('#d9b45a');roofFace(set,[[a,b],[A,b],[A,B],[a,B]].map(([u,h])=>{const [p,q]=f(u,-4.18);return [p,y+22.5+h,q]}),skyTint)}}
  for(const [r,low,high,n] of [[2.5,25.2,32.4,12],[1.8,33.4,39.2,8]]){
    lathe(set,X,Z,[[r*.62,y+low],[r*.62,y+high]],8,[glassDark]);columns(set,ringOf(X,Z,r,n),y+low,y+high,.24,white);
    lathe(set,X,Z,[[r+.7,y+high],[r+.7,y+high+.6],[r*.8,y+high+1]],12,[white]);
  }
  lathe(set,X,Z,[[1.75,y+40],[1.55,y+42],[.12,y+56],[.1,y+57.9]],8,[white,'#e5e0d3']);
  skyWall(sq(4),w.base,y+25.2,w.name);skyWall(ringOf(X,Z,2.6,8),w.base,y+33.2,w.name);skyWall(ringOf(X,Z,1.9,8),w.base,y+42,w.name);skyWall(ringOf(X,Z,1.25,6),w.base,y+50,w.name);
}
function saintStephen(){
  const w=blocksByName.get('Saint Stephens Church');if(!w)return;
  const x=147,z=64.2,set=surface(chunkAt(x,z),'roof'),low=w.base,stone='#97928b',trim='#7b5b50',slate='#55525a',at=axes(x,z,.9997,.012);
  // Nave to the ridge at 68 ft, and the lower chapel beside it.
  gable(set,at,-25.6,25.4,-7,7,low,low+13,low+20.7,stone,slate,.35,'rubble');gable(set,axes(x+7,77),-13,13,-6.3,6.3,low,low+9.4,low+14.6,stone,slate,.35,'rubble');
  for(const s of [-1,1]){const side=axes(...at(0,s*7.1),-s,0);for(let i=0;i<7;i++)archPanel(set,side,-21+i*7,-.06,.95,low+9.2,low+12.4,glassDark)}
  const west=axes(...at(-25.75,0),0,-1);archPanel(set,west,0,-.05,2.7,low+6.5,low+16.4,trim);archPanel(set,west,0,-.1,2.3,low+7,low+15.9,glassDark);
  // A steep gable stands over every window of the aisle.
  eachEdge(pairsOf(w.poly),(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),n=round(l/4.6),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;if(l<8||-ux<.8)return;
    for(let k=0;k<n;k++){
      const f=axes(a[0]+ux*(k+.5)*l/n,a[1]+uz*(k+.5)*l/n,ux,uz),p=(u,v,y)=>{const [X,Z]=f(u,v);return [X,y,Z]},y=low+7.4,t=y+3.4;
      skyTint.set(stone);roofFace(set,[p(-1.7,-.06,y),p(1.7,-.06,y),p(0,-.06,t)],skyTint);
      skyTint.set(trim);for(const s of [-1,1])roofFace(set,[p(s*1.8,-.14,y),p(0,-.14,t+.1),p(0,-.14,t-.34),p(s*1.5,-.14,y)],skyTint);
      skyTint.set(slate);for(const s of [-1,1])roofFace(set,[p(s*1.8,-.2,y),p(0,-.2,t+.1),p(0,2.6,t+.1),p(s*1.8,2.6,y)],skyTint);
      for(const s of [-1,1])prism(set,oblong(f,s*l/n/2-.3,s*l/n/2+.3,-.7,.1),low-1,low+6.2,stone);
    }
  });
  // The corner tower of 1900: 93 ft with its pinnacles and a copper spire.
  const X=171.2,Z=82.2,y=elevation(X,89),q=r=>oblong(axes(X,Z),-r,r,-r,r);
  masonry(q(3.4),y-1,y+12.6,stone,'rubble');prism(set,q(3.4),y+12.6,y+21.4,trim);prism(set,q(3.65),y+20.5,y+21.6,trim);prism(set,q(3.6),y+12.4,y+12.9,trim);
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){prism(set,oblong(axes(X+u*3.45,Z+v*3.45),-.65,.65,-.65,.65),y-1,y+22.4,stone);taper(set,oblong(axes(X+u*3.45,Z+v*3.45),-.6,.6,-.6,.6),y+22.4,y+25.6,.05,trim)}
  for(let i=0;i<4;i++){const f=axes(X,Z,cos(i*PI/2),sin(i*PI/2));for(const u of [-1.25,1.25])archPanel(set,f,u,-3.46,.7,y+14.2,y+19.6,'#2c3138')}
  lathe(set,X,Z,[[2.7,y+21.6],[.08,y+28.35]],8,[copperGreen,'#8fb09b']);
  skyWall(q(3.7),low,y+21.6,w.name);skyWall(q(1.4),low,y+25,w.name);
}
function oldStoneBank(){
  const w=blocksByName.get('Old Stone Bank Building');if(!w)return;
  // The pediment looks down to South Main Street.
  const l=hypot(9.4,25.5),at=axes(-304.8,150.4,25.5/l,-9.4/l),y=elevation(...at(-14,0)),top=w.base+w.h,[x,z]=at(0,0),set=surface(chunkAt(x,z),'roof'),granite='#a7a7a4',light='#c2c1bc',gold='#e2b643';
  masonry(ringOf(x,z,9.6,8,PI/8),top-.3,top+3.4,granite,'ashlar');prism(set,ringOf(x,z,10,8,PI/8),top+3.1,top+3.7,light);
  lathe(set,x,z,[[8,top+3.7],[8,top+4.5],[7.4,top+4.5],...domeOf(7.4,top+4.5,4.4,6,.86)],24,[gold,'#d4a636']);
  lathe(set,x,z,[[2.1,top+8.6],[2.1,top+9.2],[1.3,top+9.2],[1.3,top+10.8],[1.9,top+10.9],[1.2,top+11.8],[.2,top+12.4],[.12,top+15]],12,[gold]);
  skyWall(ringOf(x,z,9.6,8,PI/8),w.base,top+3.7,w.name);skyWall(ringOf(x,z,6.6,12),w.base,top+6.2,w.name);skyWall(ringOf(x,z,3.6,8),w.base,top+8.6,w.name);
  for(const [wall,list] of [[axes(-312.6,164.9,-.346,-.938),[2.8,18.6,23.6]],[axes(-322,139.4,.938,-.347),[4,11,18]]])for(const u of list){archPanel(set,wall,u,-.06,1.45,w.base+2.4,top-1.6,light);archPanel(set,wall,u,-.12,1.15,w.base+2.7,top-1.95,glassDark)}
  const front=-12.3;gable(set,at,front-2.8,front+1,-5.4,5.4,top-1.2,top-.4,top+2.4,light,granite);
  columns(set,[-4.2,-1.8,1.8,4.2].map(v=>at(front-2.2,v)),y-.2,top-1.2,.5,light,true);
}
function warMonument(){
  // Rhode Island's World War I monument by Paul Cret, in Memorial Park since 1996.
  const x=-388.3,z=76,y=elevation(x,z),set=surface(chunkAt(x,z),'roof'),light='#c6c4be';
  for(const [r,low,high] of [[6.2,-.6,.35],[5.6,.35,.75],[5,.75,1.15]])prism(set,ringOf(x,z,r,8,PI/8),y+low,y+high,graniteGrey);
  prism(set,ringOf(x,z,4.3,8,PI/8),y+1.15,y+5.1,light);prism(set,ringOf(x,z,4.5,8,PI/8),y+4.9,y+5.3,graniteGrey);
  lathe(set,x,z,[[2.95,y+5.3],[2.8,y+6.1],[2.75,y+12],[2.9,y+12.2],[2.9,y+12.7]],20,['#bebbb3',light]);
  lathe(set,x,z,[[2.6,y+12.7],[1.95,y+36.8]],24,[light,graniteGrey]);lathe(set,x,z,[[2.2,y+36.8],[2.2,y+38],[1.3,y+39.1],[1.1,y+39.8]],16,[light]);
  // Peace, holding up a staff.
  taper(set,ringOf(x,z,1,8),y+39.8,y+43.6,.72,light);lathe(set,x,z,[[.3,y+43.6],[.36,y+44.1],[.3,y+44.6],[0,y+44.9]],8,[light]);
  prism(set,oblong(axes(x-.8,z),-.18,.18,-.18,.18),y+42,y+45.72,light);
  skyWall(ringOf(x,z,4.5,8,PI/8),y,y+5.3,'World War I Monument');skyWall(ringOf(x,z,2.7,10),y,y+38,'World War I Monument');
}
// Prospect Terrace, after photographs of 2025 by the city's Parks Department and the state's aerial photographs of 2025 and
// 2026: the lawn runs out almost level to a high retaining wall, with a parapet along the walk at its edge.
// North of the monument the lawn stands higher than its cobbles, which lie level: four steps of concrete lead down to them, and the
// walk beside them slopes (the city's photographs of 2025, aerials of 2024 to 2026).
const prospectSteps={n:-445.47,s:-444.45,run:.34};
const prospectPark={l:-302.5,r:-290,n:-502.3,s:-385,at:(x,z)=>{
  // The breaks lie on the lines of the land's grid at -450, -440, -430, -300 and -290, so that walks laid over it follow it.
  const lawn=v=>elevation(-290,v)-.07*(-290-x),h=lawn(z);if(z>-430||z<-450||x<-301.92)return h;
  const {n,s,run}=prospectSteps,low=lawn(-430),slope=v=>lawn(v)-(lawn(v)-low)*clamp((v+450)/10,0,1)*(x>-293?(-290-x)/3:clamp((x+297.2)/3.2,0,1));
  return x>-294?slope(z):z>s?low:z>n?lerp(low,slope(n),Math.ceil((s-z)/run+.001)/4):slope(z);
}};
// The iron fence along the pavement of Congdon Street, open where the two walks come in: in decimetres, like the map's lines.
const prospectFence=[['f',[-2727,-4960,11,467],12],['f',[-2715,-4448,4,174],12],['f',[-2710,-4229,7,329],12]];
// The pavement reaches from that fence to the kerb, with a strip of setts along it.
const congdonSetts=[-269.8,-492,-268.35,-492,-265.25,-392,-266.65,-392];
function rogerWilliams(){
  const z=-435.5,y=elevation(-298,z),X=-302.1,set=surface(chunkAt(-299,z),'roof'),at=axes(0,0),pale=['#ded8c9','#d6cfbf'],dark='#c3bcac',stone=wallStuff.stone,wallN=z-5.6,wallS=z+5.7;
  // The lawn, square by square like the ground below it.
  const turf=surface(chunkAt(-297,z),'bank'),{l,r,n:N,s:Z}=prospectPark;
  const lay=(p,a,q,b)=>{const k=turf.pos.length/3;for(const [x,v] of [[p,a],[p,b],[q,b],[q,a]]){landCorner(turf,x,v);turf.pos[turf.pos.length-2]=(x<r?prospectPark.at(x,v):elevation(x,v))-.004}turf.index.push(k,k+1,k+2,k,k+2,k+3)};
  for(let v=floor(N/10)*10;v<Z;v+=10)if(v<-460||v>-440)lay(l+.1,max(v,N+.2),r,min(v+10,Z-.2));
  const {n:top,s:down,run:deep}=prospectSteps,rows=[-460,-450,-447.7,top-.001,down-.001,down+.001,-442,-440,-430],across=[-301.91,-300,-297.2,-294.001,-293.999,-293,r];
  lay(l+.1,-460,-301.93,-430);for(let i=0;i<rows.length-1;i++)for(let k=0;k<across.length-1;k++)if(i!==3||across[k]>-294)lay(across[k],rows[i],across[k+1],rows[i+1]);
  for(let i=1;i<=4;i++){
    // Each step falls away to nothing at its east end, where the walk comes down beside it.
    const b=down-(i-1)*deep,a=i<4?b-deep:b-.3,h=x=>lerp(prospectPark.at(x,-430),prospectPark.at(x,top-.002),i/4)+.02,W=-301.9,E=-294.05,f=prospectPark.at(W,-430)-.1;
    skyTint.set('#d3ccbd');roofFace(set,[[W,h(W),b],[-297.2,h(-297.2),b],[-297.2,h(-297.2),a],[W,h(W),a]],skyTint);roofFace(set,[[-297.2,h(-297.2),b],[E,h(E),b],[E,h(E),a],[-297.2,h(-297.2),a]],skyTint);skyTint.set('#a79f90');roofFace(set,[[W,f,b],[E,f,b],[E,h(E),b],[-297.2,h(-297.2),b],[W,h(W),b]],skyTint);
  }
  // The kerb between the cobbles and the walk that slopes down beside them.
  {const P=(x,v,k)=>[x,prospectPark.at(-293.99,v)+k,v];skyTint.set('#d9d2c4');for(const [a,b] of [[top,-440],[-440,-430]]){roofFace(set,[P(-294.12,b,.05),P(-293.8,b,.05),P(-293.8,a,.05),P(-294.12,a,.05)],skyTint);roofFace(set,[P(-294.12,a,-.7),P(-294.12,b,-.7),P(-294.12,b,.05),P(-294.12,a,.05)],skyTint)}}
  // The retaining wall and its parapet, open where the monument stands on it.
  const run=(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.ceil(l/10)),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,out=(p,v)=>[p[0]+uz*v,p[1]-ux*v];
    for(let i=0;i<n;i++){
      const [p,q]=[i/n,(i+1)/n].map(t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]),[P,Q]=[p,q].map(e=>elevation(...e)),[f,g]=[p,q].map(e=>elevation(...out(e,.9))-.4),[A,B]=[p,q].map(e=>out(e,.36)),w=l/n;
      gardenWall(p,q,.62,.34,set,stone);
      if(max(P-f,Q-g)>.7)hallFace(hallSurface(...p),[[B[0],g,B[1],0,g],[A[0],f,A[1],w,f],[A[0],P+.1,A[1],w,P],[B[0],Q+.1,B[1],0,Q]],stone[0],wallKinds[stone[1]]);
      const low=min(f,g);solidPart([out(p,.36),out(q,.36),out(q,-.36),out(p,-.36)],low,max(P,Q)+.62-low).name='Prospect Terrace Park';
    }
  };
  const W=prospectPark.n+.4,S=prospectPark.s-.4;run([X,wallN],[X,W]);run([X,W],[-272.8,W]);run([-280.6,S],[X,S]);run([X,S],[X,wallS]);
  // A block of stone from one outline to another above it.
  const block=(a,l,b,h,c,lid=true)=>{skyTint.set(c);a.forEach((p,i)=>{const j=(i+1)%4,q=a[j];roofFace(set,[[p[0],l,p[1]],[q[0],l,q[1]],[b[j][0],h,b[j][1]],[b[i][0],h,b[i][1]]],skyTint)});if(lid)roofFace(set,b.map(p=>[p[0],h,p[1]]),skyTint)};
  // The base on the edge of the terrace, and on it the portal, narrower towards its top and laid in courses.
  const c=-299.8,foot=y+1.7,low=elevation(-303.2,z)-.8,base=oblong(at,-302.45,-296.5,wallN,wallS-.1);
  prism(set,base,low,foot-.16,dark,false);prism(set,widen(base,.07),foot-.16,foot,pale[0]);solidPart(base,low,foot-low).name='Roger Williams';
  const half=t=>2-.3*t,end=t=>4.25-.2*t,open=1.55,H=8.33,rise=6.5;
  for(const s of [-1,1]){
    const pier=t=>oblong(at,c-half(t),c+half(t),...(s<0?[z-end(t),z-open]:[z+open,z+end(t)]));
    for(let i=0;i<5;i++)block(pier(i/5*rise/H),foot+i*rise/5,pier((i+1)/5*rise/H),foot+(i+1)*rise/5,pale[i%2],false);
    skyWall(pier(0),foot,foot+H,'Roger Williams');
  }
  const head=t=>oblong(at,c-half(t),c+half(t),z-end(t),z+end(t));block(head(rise/H),foot+rise,head(1),foot+H-.25,pale[1]);flatFace(set,head(rise/H).reverse(),foot+rise,dark);
  prism(set,widen(head(1),.1),foot+H-.25,foot+H,pale[0]);solidPart(oblong(at,c-1.7,c+1.7,z-open,z+open),foot+rise,H-rise);
  // The pedestal before the wall, where he looks out over the city he founded. statues.js carves him.
  const stand=oblong(at,-304.5,-302.4,z-1,z+1);prism(set,stand,elevation(-304.5,z)-.8,foot-.2,pale[1],false);prism(set,widen(stand,.08),foot-.2,foot,pale[0]);solidPart(stand,low-1,foot+4.4-low+1).name='Roger Williams';
  // Cobbles round it inside a kerb, and the iron fence with a fan of spikes at each end.
  const n=z-7.3,s=z+6.7,e=-295.3;for(const [a,b] of [[[-294.1,-444.3],[-294.1,-426.8]],[[-301.7,-426.8],[-294.1,-426.8]],[[-301.7,-444.3],[-294.1,-444.3]]])groundLine(a,b,.24,'#d9d2c4',.062);
  const line=[[-301.85,n],[e,n],[e,s],[-301.85,s]];
  // The fence stands on a sill of stone.
  for(let i=0;i<3;i++){const a=line[i],m=i===1?6:3;for(let k=0;k<m;k++){const o=i===1?oblong(at,e-.18,e+.18,lerp(n,s,k/m),lerp(n,s,(k+1)/m)):oblong(at,lerp(-301.85,e+.18,k/m),lerp(-301.85,e+.18,(k+1)/m),a[1]-.18,a[1]+.18),H=max(...o.map(p=>elevation(...p)));prism(set,o,H-.5,H+.2,'#c9c0ab')}}
  for(let i=0;i<3;i++){const [a,b]=[line[i],line[i+1]];for(let k=0,m=round(hypot(b[0]-a[0],b[1]-a[1])/3.4);k<m;k++)libraryRail(set,[k/m,(k+1)/m].map(t=>{const p=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];return [...p,elevation(...p)+.2]}),{h:1.2,gap:.24,post:3.4})}
  skyTint.set('#26292d');for(const v of [n,s])for(let i=0;i<9;i++){const a=i*PI/10-.2,g=elevation(-302.2,v)+.75,[C,S]=[cos(a),sin(a)],P=(r,w)=>[-302.3-C*r+S*w,g+S*r+C*w,v];roofFace(set,[P(.1,-.02),P(.95,-.012),P(.95,.012),P(.1,.02)],skyTint)}
  drape(congdonSetts,'street','#aaa59c',.052);
  for(let v=-468;v<-392;v+=3.2)furnish('flexpost',-263.8+(v+464)*.0308-3.35,v);
  for(const v of [-2.75,2.75]){const p=[-288.9,z-.2+v];prism(set,oblong(axes(...p),-.42,.42,-.42,.42),elevation(...p)-.4,elevation(...p)+.12,'#cfc9bd');furnish('lamp',...p,0,{y:.1});lamps.push({x:p[0],z:p[1],y:lampLight+.1,parent:campus,size:3})}
  kept.push([-299,-435.5,8.5],[-288.9,-435.7,4]);
}
function raiseSkyline(){christianScienceDome();meehanDome();omacRoof();unitarianSpire();saintStephen();oldStoneBank();courtHouse();warMonument();rogerWilliams();raiseDowntown()}
