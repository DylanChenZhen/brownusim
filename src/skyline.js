// Landmarks that the map's outlines can't tell: heights and walls by name, then domes, spires, towers and two monuments.
// Everything goes into the city's shared surfaces, so none of it costs a draw call. Metres; `h` is above the ground at
// the middle of the outline. Published heights: County Court House 216 ft from South Main Street, First Unitarian spire
// 189 ft 11 in, St. Stephen's tower 93 ft, World War I Monument 150 ft, Roger Williams 15 ft in a 27 ft 4 in arch.
// The other heights are counted from storeys or judged from photographs.
const skylineLooks=new Map(Object.entries({
  'List Art Building':{h:19.2,wall:'office',tint:'#ddd3bf',skin:'concrete',flat:true,only:([x,z],[X,Z])=>x<-184&&X<-184&&abs(Z-z)>30},
  'Meehan Auditorium':{h:8.6,wall:'office',tint:'#e9e5dc',skin:'panel',flat:true,only:()=>false,noPlant:true},
  'Olney-Margolies Athletic Center':{h:9.2,wall:'office',tint:'#cdbb9c',skin:'ashlar',flat:true,only:()=>false,noPlant:true},
  'First Church of Christ, Scientist':{h:12.4,wall:'office',tint:'#efe4cb',skin:'ashlar',flat:true,only:()=>false,noPlant:true},
  'Saint Stephens Church':{h:8.4,wall:'office',tint:'#97928b',skin:'rubble',win:{kind:'lancet',trim:'#7b5b50',bay:4.6,w:1.5,h:4.8,sill:1.7,floor:8.4},flat:true,only:()=>false,noPlant:true},
  'First Unitarian Church of Providence':{h:12.2,wall:'office',tint:'#c9c5bb',skin:'ashlar',flat:true,only:()=>false,noPlant:true},
  'Old Stone Bank Building':{h:10.6,wall:'office',tint:'#a7a7a4',skin:'ashlar',flat:true,only:()=>false,noPlant:true},
  'Providence County Court House':{h:22.8,wall:'brick',tint:'#f2dccb',flat:true,noPlant:true}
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

function christianScienceDome(){
  const w=blocksByName.get('First Church of Christ, Scientist');if(!w)return;
  const x=-93.4,z=-338.1,top=w.base+w.h,set=surface(chunkAt(x,z),'roof'),cream='#efe4cb',trim='#f7efdc',slate='#8d9a90';
  // Four pedimented arms round the crossing.
  const we=axes(x,z),ns=axes(x,z,0,1);
  gable(set,we,-15.2,14.1,-8.2,8.2,top-.6,top+.5,top+4.6,cream,slate);gable(set,ns,-13.6,13.6,-8.2,8.2,top-.6,top+.5,top+4.6,cream,slate);
  // Tall arched windows on each front, and four columns to Prospect Street.
  for(const [at,out] of [[axes(x,z,0,1),14.95],[axes(x,z,0,-1),16.15],[axes(x,z,1,0),14.75],[axes(x,z,-1,0),14.75]]){
    const wallAt=(u,v)=>at(u,-out-v);
    for(const u of [-5,0,5]){archPanel(set,wallAt,u,.1,1.75,w.base+3.6,top-1.9,trim);archPanel(set,wallAt,u,.16,1.4,w.base+3.9,top-2.25,glassDark)}
  }
  const step=elevation(-110.5,z);
  for(const u of [-4.65,0,4.65])for(const [r,h,c,v] of [[1.25,3.15,trim,.12],[.95,2.85,doorWood,.18]]){const at=axes(x,z,0,-1);wallPanel(set,at(u-r,-16.15-v),at(u+r,-16.15-v),step-.2,step+h,c,0)}
  columns(set,[-6.9,-2.4,2.4,6.9].map(v=>[x-17,z+v]),elevation(x-17,z),top-.7,.62,trim,true);
  prism(set,oblong(we,-17.9,-15,-8.2,8.2),top-.7,top+.5,trim);
  // Drum with its colonnade, ribbed copper dome and lantern.
  lathe(set,x,z,[[6.9,top+1.5],[6.9,top+4],[5.3,top+4],[5.3,top+9]],24,[cream]);
  columns(set,ringOf(x,z,6.3,16),top+4,top+9,.3,trim);
  for(let i=0;i<16;i++){const a=(i+.5)*TAU/16,at=axes(x+sin(a)*5.34,z-cos(a)*5.34,cos(a),sin(a));skyTint.set(glassDark);roofFace(set,[[-.4,5],[.4,5],[.4,8],[-.4,8]].map(([u,y])=>{const [X,Z]=at(u,-.05);return [X,top+y,Z]}),skyTint)}
  lathe(set,x,z,[[6.95,top+9],[6.95,top+9.7],[6.1,top+9.7]],24,[trim]);
  lathe(set,x,z,domeOf(6.1,top+9.7,7.4),24,[copperGreen,'#c3d6c6']);
  lathe(set,x,z,[[1.5,top+17],[1.5,top+17.6],[.8,top+17.6],[.8,top+19.6],[1.2,top+19.7]],10,[copperGreen]);columns(set,ringOf(x,z,1.15,8),top+17.6,top+19.7,.12,trim);
  lathe(set,x,z,[...domeOf(1.2,top+19.7,1.5,3),[.12,top+21.4],[.1,top+22.2]],10,[copperGreen]);
  skyWall(ringOf(x,z,6.9,12),w.base,top+9.7,w.name);skyWall(ringOf(x,z,4.9,10),w.base,top+14,w.name);skyWall(ringOf(x,z,2.2,8),w.base,top+17.4,w.name);
}
function listArtRoof(){
  const w=blocksByName.get('List Art Building');if(!w)return;
  const set=surface(chunkAt(w.x,w.z),'roof'),top=w.base+w.h,concrete='#ddd3bf',shade='#bfb5a2';
  // Studio skylights face north, one tooth after another.
  for(let i=0;i<8;i++){
    const s=-21.6-i*4.25,n=s-4,l=-184.6,r=-168.4;
    skyTint.set(shade);roofFace(set,[[l,top,s],[r,top,s],[r,top+3.1,n],[l,top+3.1,n]],skyTint);
    skyTint.set('#7f9fae');roofFace(set,[[l,top,n],[r,top,n],[r,top+3.1,n],[l,top+3.1,n]],skyTint);
    skyTint.set(concrete);for(const x of [l,r])roofFace(set,[[x,top,s],[x,top,n],[x,top+3.1,n]],skyTint);
  }
  skyWall([[-184.6,-55.2],[-168.4,-55.2],[-168.4,-21.6],[-184.6,-21.6]],w.base,top+2.2,w.name);
  // The tall piers of the long west front carry the top floor.
  for(let i=0;i<8;i++){const z=-21.4-i*4.8;prism(set,[[-188.4,z-.35],[-185.8,z-.35],[-185.8,z+.35],[-188.4,z+.35]],elevation(-187,z)-.4,top-3.6,concrete,false)}
  prism(set,[[-188.4,-55.7],[-185.5,-55.7],[-185.5,-20.5],[-188.4,-20.5]],top-3.6,top+.02,concrete);
  skyTint.set(shade);roofFace(set,[[-188.4,top-3.6,-55.7],[-185.5,top-3.6,-55.7],[-185.5,top-3.6,-20.5],[-188.4,top-3.6,-20.5]],skyTint);
}
function meehanDome(){
  const w=blocksByName.get('Meehan Auditorium');if(!w)return;
  const x=408.2,z=-538.2,top=w.base+w.h,set=surface(chunkAt(x,z),'roof'),white='#f1efe9';
  lathe(set,x,z,[[36.2,top-.7],[36.2,top+.5],[35.4,top+.5]],40,['#ddd8cd']);
  lathe(set,x,z,[...domeOf(35.4,top+.5,9.4,7,.94),[2.6,top+9.9]],40,[white,'#eae7df']);
  lathe(set,x,z,[[2.6,top+9.2],[2.6,top+11.2],[0,top+11.4]],12,['#d9d5ca']);
  // A dome to walk up: steps of its height, close enough for a bear.
  for(const [r,y] of [[34.4,2],[30.8,4.4],[25.4,6.4],[18.2,8.1],[10,9.2]])skyWall(ringOf(x,z,r,20),w.base,top+y,w.name);
  // Dark glass under the canopy of the entrance block.
  const door=axes(422.4,-501.7,-.944,.33);
  prism(set,oblong(door,-9.5,9.5,-2.4,1.6),w.base+3.1,w.base+3.7,white);
  const edge=[[425.5,-502.7],[419,-500.2],[414.2,-499.2]];
  for(let i=0;i<2;i++)for(let k=0,n=i?3:4;k<n;k++){const p=t=>[lerp(edge[i][0],edge[i+1][0],t),lerp(edge[i][1],edge[i+1][1],t)];wallPanel(set,p((k+.06)/n),p((k+.94)/n),w.base+4,w.base+5.6,glassDark);wallPanel(set,p((k+.06)/n),p((k+.94)/n),elevation(...edge[i])-.3,w.base+3,'#7d332c')}
  const name=group(campus,422.35,0,-501.2,.369);name.userData.base=0;sheetPlane(name,sheetFace(760,110,letter('GEORGE V. MEEHAN AUDITORIUM','#4a4b4c','#e9e5dc','Arial,sans-serif',44)),0,w.base+7,0,6.6,.9);
}
function omacRoof(){
  const w=blocksByName.get('Olney-Margolies Athletic Center');if(!w)return;
  const [nw,ne,se,sw]=[[505.3,-550.8],[562.6,-558],[577.7,-438.7],[520.4,-431.5]],top=w.base+w.h,set=surface(chunkAt(w.x,w.z),'roof');
  const inner=[nw,ne,se,sw].map(([x,z])=>[w.x+(x-w.x)*.93,w.z+(z-w.z)*.965]),flatQuad=(q,y,c)=>{skyTint.set(c);roofFace(set,q.map(([x,z])=>[x,y,z]),skyTint)};
  // Playing field on the roof, inside a tall fence with floodlights.
  flatQuad(inner,top-.1,'#5d8f4a');
  const spot=(u,v)=>[0,1].map(k=>lerp(lerp(inner[0][k],inner[1][k],u),lerp(inner[3][k],inner[2][k],u),v));
  for(const v of [.02,.25,.5,.75,.98]){const a=spot(.05,v),b=spot(.95,v);flatQuad([a,b,[b[0]+.05,b[1]+.35],[a[0]+.05,a[1]+.35]],top-.06,'#e9efe2')}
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
  const x=-155.4,z=185,top=w.base+w.h,set=surface(chunkAt(x,z),'roof'),at=axes(x,z,.9986,-.0526),white='#f6f2e8',stone='#c9c5bb';
  gable(set,at,-13.4,13,-13,13,top-.5,top+.3,top+6.6,stone,'#5c5a5c');
  // Arched windows of both sides, and the porch to Benefit Street with its columns.
  for(const s of [-1,1]){const side=axes(...at(0,s*13.12),s*-.9986,s*.0526);for(const u of [-9,-3,3,9]){archPanel(set,side,u,-.12,1.75,w.base+3,top-1.6,white);archPanel(set,side,u,-.18,1.42,w.base+3.3,top-1.95,glassDark)}}
  gable(set,at,-20.8,-13.4,-8,8,top-1.4,top-.6,top+3.4,white,'#5c5a5c');
  columns(set,[-6.6,-2.3,2.3,6.6].map(v=>at(-21.4,v)),elevation(...at(-21.4,0)),top-1.4,.55,white,true);prism(set,oblong(at,-22.2,-20.6,-8,8),top-1.4,top-.4,white);
  const west=axes(...at(-20.45,0),-.0526,-.9986),step=elevation(...at(-21,0));
  for(const u of [-4.45,0,4.45]){archPanel(set,west,u,-.1,1.35,step-.2,step+4.4,white);archPanel(set,west,u,-.16,1.05,step-.2,step+4,doorWood)}
  // The steeple: clock stage, two open stages and the spire, 57.9 m above Benefit Street.
  const [X,Z]=at(-11.6,0),y=elevation(...at(-24,0)),sq=(r)=>oblong(axes(X,Z,.9986,-.0526),-r,r,-r,r);
  masonry(sq(4),top,y+24.5,stone,'ashlar');prism(set,sq(4.4),y+24.5,y+25.2,white);
  for(let i=0;i<4;i++){const f=axes(X,Z,cos(i*PI/2),sin(i*PI/2));skyTint.set(white);roofFace(set,ringOf(0,0,1.45,16).map(([a,b])=>{const [p,q]=f(a,-4.06);return [p,y+21.6+b,q]}),skyTint);archPanel(set,f,0,-4.05,.9,y+15.6,y+19.2,glassDark)}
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
function courtHouse(){
  const w=blocksByName.get('Providence County Court House');if(!w)return;
  // Heights count from South Main Street, which lies well below the middle of the building.
  const l=hypot(45.7,19),at=axes(-339.2,54.5,45.7/l,-19/l),y=elevation(-352,58),set=surface(chunkAt(...at(8,0)),'roof'),top=w.base+w.h,stone='#d5ccba',brick='#f2dccb',dark='#5a5458';
  // The middle block with its gable, then the tower behind it in four stages.
  const mid=oblong(at,-1.2,20,-7.2,7.2);
  windowed('brick',mid,top-2,y+33.4,4,1,brick);gable(set,at,-1.2,20,-7.2,7.2,y+32.6,y+33.4,y+38.6,'#84503f',dark);
  for(const [u0,u1,v0,v1] of [[-17,.2,-27.8,-13.4],[-17,.2,13.4,27.8]])gable(set,at,u0,u1,v0,v1,top-.5,top+.2,top+5.4,'#84503f',dark);
  const t=(r,u=9.6)=>oblong(at,u-r,u+r,-r,r),[X,Z]=at(9.6,0);
  prism(set,t(5.2),y+33,y+41.6,'#84503f');prism(set,t(5.45),y+41.2,y+42,stone);
  windowed('brick',t(4.1),y+42,y+48.4,1,1,brick);prism(set,t(4.4),y+48.2,y+49,stone);
  prism(set,t(2.9),y+49,y+55,stone);prism(set,t(3.2),y+54.6,y+55.2,stone);
  for(let i=0;i<4;i++){
    const a=atan2(-19,45.7)+i*PI/2,f=axes(X,Z,cos(a),sin(a));
    for(const [r,v,c] of [[1.75,-2.95,stoneWhite],[1.5,-3,'#fbfaf4']]){skyTint.set(c);roofFace(set,ringOf(0,0,r,18).map(([p,q])=>{const [m,n]=f(p,v);return [m,y+52+q,n]}),skyTint)}
    for(const [p,q,P,Q] of [[-.1,0,.1,1.15],[0,-.1,.85,.1]]){skyTint.set('#2b2b30');roofFace(set,[[p,q],[P,q],[P,Q],[p,Q]].map(([u,h])=>{const [m,n]=f(u,-3.04);return [m,y+52+h,n]}),skyTint)}
    const c=at(9.6+[-1,1,1,-1][i]*4.9,[-1,-1,1,1][i]*4.9);taper(set,ringOf(c[0],c[1],.6,4,PI/4),y+42,y+45.4,.1,stone);
  }
  lathe(set,X,Z,[[1.9,y+55.2],[1.7,y+55.6],[1.5,y+58.6],[1.9,y+58.8]],8,[stone]);lathe(set,X,Z,domeOf(1.6,y+58.8,1.5,3),8,['#d8b24a']);lathe(set,X,Z,[[.12,y+60.2],[.07,y+65.4],[0,y+65.8]],5,['#d8b24a']);
  // Limestone colonnade across the forecourt.
  const row=Array.from({length:12},(_,i)=>at(-16.4,-18+i*36/11));
  columns(set,row,y-.4,y+6.2,.42,stone,true);columns(set,row.map(([a,b])=>[a+45.7/l*3,b-19/l*3]),y-.4,y+6.2,.42,stone,true);prism(set,oblong(at,-17.3,-12.5,-18.6,18.6),y+6.2,y+7.3,stone);
  skyWall(t(5.2),w.base,y+42,w.name);skyWall(t(4.1),w.base,y+49,w.name);skyWall(t(2.9),w.base,y+55.2,w.name);skyWall(ringOf(X,Z,1.6,8),w.base,y+60,w.name);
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
function rogerWilliams(){
  // Prospect Terrace: Roger Williams between two pylons, looking out over the city he founded.
  const x=-301.5,z=-435,y=elevation(x+3,z),set=surface(chunkAt(x,z),'roof'),at=axes(x,z),pale='#cfd0cf',shade='#b4b6b7';
  prism(set,oblong(at,-3.6,3.4,-5.6,5.6),elevation(x-4,z)-1,y+.3,shade);
  for(const s of [-1,1]){prism(set,oblong(at,-1.5,1.5,s*3.15-1.05,s*3.15+1.05),y,y+7.2,pale);prism(set,oblong(at,-1.2,1.2,s*4.7-.5,s*4.7+.5),y,y+5.4,shade)}
  prism(set,oblong(at,-1.5,1.5,-4.2,4.2),y+7.2,y+8.33,pale);prism(set,oblong(at,-1.1,1.1,-1.3,1.3),y,y+1.7,shade);
  // He stands 15 ft tall in a long coat, one hand held out.
  taper(set,oblong(at,-.62,.62,-.85,.85),y+1.7,y+4.5,.74,pale);taper(set,oblong(at,-.5,.5,-.8,.8),y+4.5,y+5.45,.62,pale);
  lathe(set,x,z,[[.2,y+5.4],[.33,y+5.75],[.3,y+6.1],[0,y+6.27]],8,[pale]);prism(set,oblong(axes(x-.75,z+.45),-.75,.45,-.16,.16),y+4.55,y+4.85,pale);
  for(const s of [-1,1])skyWall(oblong(at,-1.5,1.5,s*3.7-1.5,s*3.7+1.5),y,y+8.33,'Roger Williams');
  skyWall(oblong(at,-1.1,1.1,-1.3,1.3),y,y+6.2,'Roger Williams');
}
function raiseSkyline(){christianScienceDome();listArtRoof();meehanDome();omacRoof();unitarianSpire();saintStephen();oldStoneBank();courtHouse();warMonument();rogerWilliams()}
