// Parts that only one building, or a few, have: stepped gables, towers, domes, glass corners, belfries. They stand on a
// hall that halls.js has just raised and go into the same surfaces. Metres and map places.
// Places measured from the middle of a building: u mostly east, v mostly south, along its own walls.
function plotOf({box:b}){
  const u=(b.a+b.b)/2,v=(b.c+b.d)/2,x=u*b.cx-v*b.cz,z=u*b.cz+v*b.cx,[ex,ez]=[[b.cx,b.cz],[-b.cx,-b.cz],[-b.cz,b.cx],[b.cz,-b.cx]].reduce((m,e)=>e[0]>m[0]?e:m);
  return {at:axes(x,z,ex,ez),x,z,ex,ez};
}
// A box on the roof: plant, a set-back storey or a little tower. `at` is its middle on the map, or u and v from the building's.
function roofBox(hall,{at,u=0,v=0,w,d,h,c,wall='brick',win,t,y,cap,rc,n=1,bay=2.4,lid}){
  const {set,trimSet,wall:body,name}=hall,p=plotOf(hall),f=at?axes(at[0],at[1],p.ex,p.ez):p.at,o=at?[0,0]:[u,v],q=oblong(f,o[0]-w/2,o[0]+w/2,o[1]-d/2,o[1]+d/2),low=(y??hall.reach)-.25,high=low+h+.25,trim=t||hall.trim;
  eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,low,high,c,wallKinds[wall],win?{...paneOf(win,h/n,bay,trim,hall.look),count:max(1,round(l/bay))}:null,low+.25)});
  moulding(trimSet,q,high-.12,high+.14,.12,lid||c);
  if(cap){const [x,z]=f(o[0],o[1]),r=widen(q,.35)||q;eachEdge(r,(a,b)=>slopeFace(set,[[a[0],high+.1,a[1]],[b[0],high+.1,b[1]],[x,high+cap,z]],rc||hall.look.rc))}
  else capRoof(set,q,high,rc||'#a7a39b');
  skyWall(q,body.base,high+(cap?cap*.35:0),name);return {q,high,at:f};
}
// A glass volume let into a corner of the building, a little proud of its walls.
function glassCube(hall,{at,w,d,from=0,up=0}){
  const {set,trimSet,levels,wall,name}=hall,p=plotOf(hall),q=oblong(axes(at[0],at[1],p.ex,p.ez),-w/2,w/2,-d/2,d/2),low=from?levels[from]-.1:min(...q.map(a=>elevation(...a)))-.3,high=hall.reach+up,h=hall.tall.at(-1),n=max(1,round((high-low)/h));
  eachEdge(q,(a,b)=>hallWall(set,a,b,low,high,'#7f9aa1',0,{...paneOf('curtain',(high-low)/n,1.7,'#d5dcdb',{},{}),count:max(1,round(hypot(b[0]-a[0],b[1]-a[1])/1.7))},low));
  moulding(trimSet,q,high-.1,high+.2,.12,'#d5dcdb');capRoof(set,q,high+.05,'#b4b8b5');skyWall(q,wall.base,high,name);
}
const roundTower=(hall,o)=>cornerTower(hall,o),squareTower=(hall,o)=>cornerTower(hall,{n:4,...o});
const fluePipes=(hall,list,h)=>{for(const [x,z] of list)lathe(hall.trimSet,x,z,[[.55,hall.reach-.4],[.55,hall.reach+h],[.42,hall.reach+h+.1]],7,['#bfc4c1'])};
function smokestack(hall,[x,z],r,high){
  const y=elevation(x,z);eachEdge(ringOf(x,z,r,10),(a,b)=>hallWall(hall.set,a,b,y,y+high*.5,'#94503b',1));taper(hall.trimSet,ringOf(x,z,r,10),y+high*.5,y+high,.78,'#8c4a37');
  lathe(hall.trimSet,x,z,[[r*.9,y+high-1.4],[r*.95,y+high],[r*.6,y+high]],10,['#b9ab95']);skyWall(ringOf(x,z,r,8),hall.wall.base,y+high,hall.name);
}
// A gable that climbs in steps, with stone on every step, and the roof behind it.
function steppedGable(hall,u,w,rise,color,stone,n=5){
  const {set,trimSet,front,top}=hall,o=(a,b)=>front(u+b,-a),box=(l,r,a,b,y,Y,c,kind)=>{const q=[front(u+l,-a),front(u+l,-b),front(u+r,-b),front(u+r,-a)].reverse();if(kind===undefined)prism(trimSet,q,y,Y,c);else eachEdge(q,(m,k)=>hallWall(set,m,k,y,Y,c,kind))};
  for(let i=0;i<n;i++){const k=w/2*(1-i/n),y=top-.5+i*(rise+.5)/n,Y=top-.5+(i+1)*(rise+.5)/n;box(-k,k,.45,-.16,y,Y,color,1);box(-k-.1,k+.1,.55,-.26,Y,Y+.16,stone)}
  hallFace(set,[[-1.3,0],[1.3,0],[1.3,1],[-1.3,1]].map(([a,b])=>{const [x,z]=front(u+a,.2);return [x,top+.5+b*2.6,z,a+1.3,b*2.6]}),color,1,{kind:'tudor',trim:hall.look.wt||stone,bay:2.6,w:.86,floor:2.6,sill:.06,h:.86,seed:5});
  wingRoof(set,o,[.4,6.4,-w/2+.3,w/2-.3],top,(rise-.5)/(w/2),{kind:'gable',keep:true,color:hall.look.rc,gable:color,over:.02,foot:hall.wall.base,gableWin:null});
}
// Dark beams over the upper storey: posts between the windows and rails above and below.
function halfTimber(hall,color){
  const {q,trimSet,levels,top,look,wall}=hall,low=levels[levels.length-2],P=.05;
  eachEdge(q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<1.6)return;const at=(u)=>[lerp(a[0],b[0],u/l),lerp(a[1],b[1],u/l)],n=max(1,round(l/(look.bay||3.1))),post=(u,w)=>wallPanel(trimSet,at(max(0,u-w/2)),at(min(l,u+w/2)),low+.1,top-.1,color,P);
    for(let k=0;k<=n;k++)post(k*l/n,.24);for(const y of [low,top-.3])wallPanel(trimSet,at(0),at(l),y,y+.26,color,P+.01);
  });
}
// One better window over the door.
function frontWindow(hall,kind,i=1){
  const {set,front,levels,color,trim}=hall,s=paneSizes[kind],h=levels[i+1]-levels[i],w=s[0]+.5,u=-hall.spot.mid;
  hallWall(set,front(u-w/2,.07),front(u+w/2,.07),levels[i],levels[i+1]-.4,color,hall.kind,{...paneOf(kind,h,w,trim,{},{}),count:1},levels[i]);
}
// A small storey of windows along the ridge of a low roof.
function roofMonitor(hall,{w,d,c}){
  const g=hall.wings[0];if(!g)return;const [x,z]=g.at((g.u0+g.u1)/2,g.mid);
  roofBox(hall,{at:[x,z],w,d,h:1.5+d/2*g.pitch,y:g.y+g.rise-d/2*g.pitch,c,wall:'clap',win:'attic',bay:1.4,cap:.9});
}
function stairTower(hall){roofBox(hall,{w:6.4,d:6.4,h:4.4,c:'#8f4d3b'});roofBox(hall,{u:4.2,v:-4.2,w:3.4,d:3.4,h:6.8,c:'#87473a'})}
// Wayland's way through to Wriston Quad, with its gable, clock and white cupola.
function clockGate(hall){
  const {set,trimSet,top,trim}=hall,z=138.6,edges=[];eachEdge(hall.q,(a,b)=>{if(abs(b[0]-a[0])<2&&min(a[1],b[1])<z-4&&max(a[1],b[1])>z+4)edges.push([a,b])});
  for(const [a,b] of edges){
    const l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,t=(z-a[1])/uz,f=(u,v)=>[a[0]+ux*(t+u)+uz*v,a[1]+uz*(t+u)-ux*v],y=elevation(...f(0,1));
    archPanel(trimSet,f,0,.1,2.5,y-.3,y+5.6,trim);archPanel(trimSet,f,0,.16,2,y-.3,y+5.1,'#2a2628');
    wingRoof(set,(u,v)=>f(v,-u),[-.25,5.5,-5,5],top,.6,{kind:'gable',keep:true,color:hall.look.rc,gable:creamPaint,gableKind:0,over:.4,foot:hall.wall.base,gableWin:null});
    skyTint.set('#f7f3e6');roofFace(trimSet,Array.from({length:12},(_,i)=>{const [x,Z]=f(sin(i*TAU/12)*.85,.32);return [x,top+1.35+cos(i*TAU/12)*.85,Z]}),skyTint);
    for(const [s,c] of [[.5,.12],[.02,.68]]){skyTint.set('#2b2b2b');const p=f(0,.35),k=f(s,.35);roofFace(trimSet,[[p[0],top+1.3,p[1]],[k[0],top+1.3+c,k[1]],[k[0],top+1.4+c,k[1]],[p[0],top+1.4,p[1]]],skyTint)}
  }
  if(!edges.length)return;const x=edges.reduce((s,[a,b])=>s+(a[0]+b[0])/2,0)/edges.length;
  cupola(set,trimSet,x,z,top+3.6,{r:1.7,h:2.8,base:1.8,n:8,cap:'bell',roof:greenCopper,win:'arch',spike:2});skyWall(ringOf(x,z,1.8,6),hall.wall.base,top+8.6,hall.name);
}
// Philip Johnson's pavilion: thin columns that branch under an overhanging roof.
function branchColumns(hall){
  const {q,trimSet,reach}=hall,o=widen(q,1.5);if(!o)return;const dark='#4a4540',y=reach-.95;prism(trimSet,o,y,reach+.02,'#e3dccd');
  eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),n=round(l/5.7),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;for(let i=0;i<n;i++){
    const at=u=>[a[0]+ux*u+uz*.75,a[1]+uz*u-ux*.75],m=(i+.5)*l/n,[x,z]=at(m),g=elevation(x,z)-.3,f=hall.floor+2.1;prism(trimSet,ringOf(x,z,.11,5),g,f,dark,false);
    for(const s of [-2.2,-.8,.8,2.2]){const p=at(m+s);skyTint.set(dark);for(const [dx,dz] of [[ux*.09,uz*.09],[uz*.09,-ux*.09]])roofFace(trimSet,[[x-dx,f,z-dz],[x+dx,f,z+dz],[p[0]+dx*.8,y,p[1]+dz*.8],[p[0]-dx*.8,y,p[1]-dz*.8]],skyTint)}
  }});
}
// Granoff Center: two halves slipped past each other by half a storey, with a seam of glass between.
function granoffHalves(hall){
  const {trimSet,set,front,levels,reach,wall}=hall,xs=hall.q.map(a=>a[0]),x=lerp(min(...xs),min(...xs)+26,.5);
  roofBox(hall,{at:[162.3,-215.2],w:12.6,d:32.6,h:1.9,c:'#5a5654',wall:'seam',rc:'#77736f'});
  eachEdge(hall.q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<20||abs(b[0]-a[0])<20)return;const s=(168.8-a[0])/(b[0]-a[0])*l,at=u=>[lerp(a[0],b[0],u/l),lerp(a[1],b[1],u/l)],left=b[0]>a[0]?[0,s]:[s,l],right=b[0]>a[0]?[s,l]:[0,s],y=wall.base;
    // The slabs of the higher half are half a storey up, so its windows run across the other's floors.
    for(let i=0;i<4;i++){const h=levels[i]+2.05;wallPanel(trimSet,at(left[0]+.1),at(left[1]-.1),h+1.55,h+2.35,'#e6e3dc',.07);wallPanel(trimSet,at(left[0]+.1),at(left[1]-.1),h-.4,h+1.5,'#86a2aa',.05);if(i)wallPanel(trimSet,at(right[0]+.1),at(right[1]-.1),levels[i]-.4,levels[i]+.4,'#e6e3dc',.07)}
    wallPanel(trimSet,at(max(0,s-.45)),at(min(l,s+.45)),y,reach+2.1,'#c9dde0',.1);
  });
}
// Robinson Hall: the old library's eight sides, slate roofs and lantern.
function robinsonDome(hall){
  const {set,trimSet,top,name,wall,trim,look}=hall,x=-84.1,z=-121.6,slate='#75706d',brick=hall.color;capRoof(set,hall.q,top,slate);
  for(const f of [axes(x,z),axes(x,z,0,1)])wingRoof(set,f,[-14.4,14.2,-6,6],top,.72,{kind:'hip',color:slate,over:.3,foot:wall.base,plan:hall.q});
  const ring=r=>ringOf(x,z,r,8,PI/8),wallAt=(r,y,h,c,win)=>eachEdge(ring(r),(a,b)=>hallWall(set,a,b,y,y+h,c,c===brick?1:0,win&&{...win,count:1,bay:9,floor:h})),cone=(r,R,y,Y)=>{const a=ring(r),b=ring(R);a.forEach((p,i)=>{const j=(i+1)%8;slopeFace(set,[[p[0],y,p[1]],[a[j][0],y,a[j][1]],[b[j][0],Y,b[j][1]],[b[i][0],Y,b[i][1]]],slate)})};
  wallAt(8,top+1.2,4.4,brick,{kind:'pair',trim,w:2.4,h:1.9,sill:2,tone:0});moulding(trimSet,ring(8),top+5.3,top+5.9,.35,trim);cone(8.3,3.3,top+5.8,top+9.4);
  wallAt(3.1,top+9.2,2.5,trim,{kind:'arch',trim,w:1.5,h:2,sill:.2,tone:1});moulding(trimSet,ring(3.1),top+11.6,top+11.9,.25,trim);cone(3.5,.1,top+11.8,top+14.4);
  lathe(trimSet,x,z,[[.12,top+14.2],[.07,top+16.6],[0,top+16.8]],5,['#c9a24a']);
  // A stone gable with a pointed window at the end of every arm.
  for(const [ux,uz,r] of [[1,0,14.6],[0,1,14.4],[-1,0,14.6]]){const f=(u,v)=>[x+uz*r+ux*u+uz*v,z-ux*r+uz*u-ux*v];if(r)wingRoof(set,(a,b)=>f(b,-a),[-.1,4,-2.6,2.6],top-.1,1.25,{kind:'gable',keep:true,color:slate,gable:brick,over:.15,foot:wall.base,gableWin:{kind:'lancet',trim,w:1,h:2,sill:.5,tone:0}})}
  skyWall(ring(8),wall.base,top+5.8,name);skyWall(ring(5.4),wall.base,top+7.6,name);skyWall(ring(3.1),wall.base,top+12,name);
}
// Low white vaults side by side.
function barrelRoof(hall){
  const {trimSet,reach,name,wall}=hall,q=hall.q,a=q[0],b=q[1],l=hypot(b[0]-a[0],b[1]-a[1]),at=(u,v)=>[a[0]+(b[0]-a[0])/l*u-(b[1]-a[1])/l*v,a[1]+(b[1]-a[1])/l*u+(b[0]-a[0])/l*v],n=7,w=(l-2)/n,deep=40;
  for(let i=0;i<n;i++){const u=1+i*w,arc=k=>[u+w*k/6,reach-.1+sin(k*PI/6)*1.9];for(let k=0;k<6;k++){const [p,y]=arc(k),[P,Y]=arc(k+1);skyTint.set(k%2?'#f4f2ec':'#e9e7e0');const c=(m,v,h)=>{const [x,z]=at(m,v);return [x,h,z]};roofFace(trimSet,[c(p,1.2,y),c(P,1.2,Y),c(P,deep,Y),c(p,deep,y)],skyTint);for(const v of [1.2,deep])roofFace(trimSet,[c(p,v,reach-.2),c(P,v,reach-.2),c(P,v,Y),c(p,v,y)],skyTint)}}
  skyWall(oblong(at,1,l-1,1.2,deep),wall.base,reach+1.1,name);
}

// ---------- Towers of churches and public buildings
const battlements=(set,q,y,color,gap=.9)=>eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),n=max(2,round(l/gap)),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);for(let i=0;i<n;i++)if(!(i%2)||n<4&&i===n-1)prism(set,oblong(at,i*l/n,(i+1)*l/n,-.05,.3),y,y+.8,color)});
// A square tower whose face is flush with the front, `off` metres along it. It starts at the eaves unless `out` puts it forward.
function churchTower(hall,{off=0,out=0,r,up,c,wall='brick',belfry='lancet',clock,cap='hip',capH,x,z}){
  const {set,trimSet,top,name,trim,look}=hall,s=hall.spot,[X,Z]=x!==undefined?[x,z]:hall.front(off,out-r-.03),f=axes(X,Z,s.ux,s.uz),q=oblong(f,-r,r,-r,r),y0=out||x!==undefined?elevation(X,Z)-.8:top-1.2,mid=top+up*.42,high=top+up,kind=wallKinds[wall];
  const pane=(k,h,w=r*.95)=>({kind:k,trim,bay:9,count:1,w,h:h*.68,sill:h*.14,floor:h,tone:0});
  eachEdge(q,(a,b)=>{hallWall(set,a,b,y0,mid,c,kind,y0<top-2?{...pane(belfry,mid-y0),h:(mid-y0)*.3,sill:(mid-y0)*.5}:null);hallWall(set,a,b,mid,high,c,kind,pane(belfry,high-mid,r*1.05))});
  moulding(trimSet,q,mid-.14,mid+.14,.14,trim);moulding(trimSet,q,high-.12,high+.3,.32,trim);
  if(clock)eachEdge(q,(a,b)=>{const l=2*r,nx=(b[1]-a[1])/l,nz=(a[0]-b[0])/l,mx=(a[0]+b[0])/2+nx*.1,mz=(a[1]+b[1])/2+nz*.1;skyTint.set('#efe8d6');roofFace(trimSet,Array.from({length:10},(_,i)=>[mx-nz*sin(i*TAU/10)*r*.42,mid-r*.62+cos(i*TAU/10)*r*.42,mz+nx*sin(i*TAU/10)*r*.42]),skyTint)});
  const slate=look.rc||slateGrey,o=widen(q,.35)||q,t=high+.3,peak=capH||(cap==='spire'?r*5:r*.8);
  if(cap==='hip'||cap==='spire'){eachEdge(o,(a,b)=>slopeFace(set,[[a[0],t,a[1]],[b[0],t,b[1]],[X,t+peak,Z]],slate));lathe(trimSet,X,Z,[[.08,t+peak-.2],[.05,t+peak+1.4],[0,t+peak+1.5]],5,['#c9a24a'])}
  else{capRoof(set,q,t,slate);battlements(trimSet,q,t,c,r*.42);if(cap==='pinnacles')for(const [px,pz] of oblong(f,-r+.3,r-.3,-r+.3,r-.3)){prism(trimSet,ringOf(px,pz,.36,4,PI/4),t,t+1.5,c);taper(trimSet,ringOf(px,pz,.42,4,PI/4),t+1.5,t+3.6,.04,trim)}}
  skyWall(q,hall.wall.base,t+(cap==='spire'?peak*.3:.6),name);return {x:X,z:Z,top:t};
}
// The Old State House's tower, over the stair hall that stands out to the west.
function stateHouseTower(hall){
  const p=hall.q.slice(7,11),x=p.reduce((s,a)=>s+a[0],0)/4,z=p.reduce((s,a)=>s+a[1],0)/4,{set,trimSet,wall,name}=hall,c='#d8c4a4';
  const t=churchTower(hall,{x,z,r:2.45,up:5,c:hall.color,belfry:'arch',cap:'flat'});
  cupola(set,trimSet,x,z,t.top,{r:1.75,h:3.6,base:.7,n:4,cap:'hip',color:c,roof:'#77757a',win:'arch',spike:3.4,ux:hall.spot.ux,uz:hall.spot.uz});skyWall(ringOf(x,z,1.9,4,PI/4),wall.base,t.top+4.6,name);
}
// Two eight-sided towers with battlements, and the great pointed door between them.
function arsenalTowers(hall){
  const {q,set,trimSet,wall,name,color,trim,top,spot}=hall,mean=(i,j)=>{const p=q.slice(i,j);return [0,1].map(k=>p.reduce((s,a)=>s+a[k],0)/p.length)};
  for(const [x,z] of [mean(1,5),mean(5,9)]){
    const r=2.3,ring=ringOf(x,z,r,8,PI/8),y=elevation(x,z)-1,high=top+4.6;eachEdge(ring,(a,b)=>hallWall(set,a,b,y,high,color,0,{kind:'slit',trim,bay:9,count:1,w:.4,h:2.4,sill:3.4,floor:7,tone:0},y));
    const o=ringOf(x,z,r+.35,8,PI/8);prism(trimSet,o,high-.3,high+.2,trim);battlements(trimSet,o,high+.2,color,.95);skyWall(ring,wall.base,high+.6,name);
  }
  const f=(u,v)=>hall.front(u,v),y=spot.y-.2,arch=(w,h,v,c)=>{skyTint.set(c);roofFace(trimSet,[[-w,0],[w,0],[w,h*.62],[w*.62,h*.84],[0,h],[-w*.62,h*.84],[-w,h*.62]].map(([a,b])=>{const [x,z]=f(a,v);return [x,y+b,z]}),skyTint)};
  arch(2.5,7.8,.1,trim);arch(2.1,7.2,.16,'#2c2b2d');arch(1.7,5,.2,'#3a3734');
}
// Two square bell towers on the front and a copper dome over the crossing.
function congregationalCrown(hall){
  const {set,trimSet,top,trim,color,wall,name,spot}=hall,x=624.6,z=-249.4,brick=(r,y,h,c,win)=>{const q=ringOf(x,z,r,16);eachEdge(q,(a,b)=>hallWall(set,a,b,y,y+h,c,wallKinds.roman,win&&{kind:win,trim,bay:9,count:1,w:1.2,h:h*.7,sill:h*.15,floor:h,tone:0}))};
  for(const s of [-1,1])churchTower(hall,{off:s*(spot.l/2-2.7),r:2.6,up:9.4,c:color,wall:'roman',belfry:'arch',cap:'hip',capH:1.4});
  brick(8.2,top-.4,5.4+3,color,'arch');lathe(trimSet,x,z,[[8.6,top+7.8],[8.6,top+8.5],[7.8,top+8.5]],16,[trim]);
  lathe(trimSet,x,z,domeOf(7.8,top+8.5,4.9,5,.94),16,['#74b09c','#69a592']);lathe(trimSet,x,z,[[1.4,top+13],[1.4,top+15.2],[1.7,top+15.2],[.9,top+16.6],[.1,top+17.2],[.06,top+18.6]],8,['#83b8a5']);
  skyWall(ringOf(x,z,8.2,12),wall.base,top+8.5,name);skyWall(ringOf(x,z,5.8,10),wall.base,top+11,name);skyWall(ringOf(x,z,2.6,8),wall.base,top+13.2,name);
}
// Two Doric columns between the walls of a deep porch.
function athenaeumPorch(hall){
  const {trimSet,front,floor,spot,trim}=hall,u=-spot.mid,panel=(l,r,y,Y,v,c)=>wallPanel(trimSet,front(u+l,0),front(u+r,0),y,Y,c,v);
  panel(-3.6,3.6,floor-.1,floor+6.2,.05,'#3b3836');panel(-1.05,1.05,floor,floor+3.7,.08,trim);
  const f=(a,b)=>front(u+a,b);columns(trimSet,[f(-1.75,.62),f(1.75,.62)],floor,floor+6.2,.42,trim);for(const [x,z] of [f(-1.75,.62),f(1.75,.62)])solidPart(ringOf(x,z,.5,4,PI/4),floor-.8,7);
  prism(trimSet,oblong(f,-3.9,3.9,-.05,1.15).reverse(),floor+6.2,floor+7,trim);
}
// Six granite columns before a deep porch and a pediment on each street; the south front hides its gable behind steps.
function arcadeFronts(hall){
  const {trimSet,q,top}=hall,stone='#b8b1a4',faces=[];eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),nz=(a[0]-b[0])/l;if(l>20&&abs(nz)>.7)faces.push({a,b,l,nz})});
  for(const s of [-1,1]){
    const e=faces.filter(f=>f.nz*s>0).sort((m,n)=>n.l-m.l)[0];if(!e)continue;
    const ux=(e.b[0]-e.a[0])/e.l,uz=(e.b[1]-e.a[1])/e.l,m=e.l/2,half=min(m-.8,10.8),at=(u,v)=>[e.a[0]+ux*(m+u)+uz*v,e.a[1]+uz*(m+u)-ux*v],y=min(elevation(...at(-half,.5)),elevation(...at(half,.5)))-.3,row=Array.from({length:6},(_,i)=>at(lerp(-half+.7,half-.7,i/5),.35));
    wallPanel(trimSet,at(-half+.2,0),at(half-.2,0),y,top-1.2,'#3d3733',.04);for(let i=0;i<5;i++)for(const k of [0,1])wallPanel(trimSet,at(lerp(-half+.7,half-.7,i/5)+1,0),at(lerp(-half+.7,half-.7,(i+1)/5)-1,0),y+1.1+k*4.6,y+4.6+k*4.1,'#e0a552',.08);
    columns(trimSet,row,y,top-1.2,.58,stone);for(const [x,z] of row)solidPart(ringOf(x,z,.6,4,PI/4),y,top-y);
    const slab=(k,d,low,high)=>prism(trimSet,[at(-half*k,-.1),at(half*k,-.1),at(half*k,d),at(-half*k,d)],low,high,stone);slab(1,1.1,top-1.2,top+.1);
    const P=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]};
    if(s<0){skyTint.set(stone);roofFace(trimSet,[P(-half-.2,1.1,top+.1),P(half+.2,1.1,top+.1),P(0,1.1,top+3.6)],skyTint);skyTint.set('#8f9a9c');for(const k of [-1,1])roofFace(trimSet,[P(k*(half+.2),1.25,top+.1),P(k*(half+.2),-1,top+.1),P(0,-1,top+3.7),P(0,1.25,top+3.7)],skyTint)}
    else for(let i=0;i<4;i++)slab(1-i*.22,1,top+.1+i,top+1.1+i);
  }
}
// The Industrial National Bank Building steps back to a square tower with a lantern, 428 feet up.
function supermanTower(hall){
  const lime='#d6c7a8',o={c:lime,wall:'ashlar',win:'sash',bay:2.9,lid:'#e2d5b8'},steps=[[34,50,26,6],[27,38,20,5],[20.5,24,24,6],[17,18.5,9,2],[13,14,6,1],[9.4,10,5,1]];let y;
  for(const [w,d,h,n] of steps)y=roofBox(hall,{...o,w,d,h,n,y}).high;
  const p=plotOf(hall),{trimSet,set,wall,name}=hall,x=p.x,z=p.z;eachEdge(ringOf(x,z,3.3,8,PI/8),(a,b)=>hallWall(set,a,b,y,y+6.4,lime,0,{kind:'arch',trim:'#e8dcc0',bay:9,count:1,w:1.5,h:5,sill:.6,floor:6.4,tone:1}));
  lathe(trimSet,x,z,[[3.8,y+6.3],[3.8,y+6.9],[3,y+7],[2.6,y+9],[1.4,y+10.6],[1.2,y+12.4],[.35,y+13],[.2,y+16.5],[0,y+16.6]],8,['#cdbd9c','#bfae8b']);skyWall(ringOf(x,z,3.3,8),wall.base,y+9,name);
}
function hopeTower(hall){
  const {set,trimSet,front,reach,wall,name}=hall,[x,z]=front(-hall.spot.mid,-9);roofBox(hall,{at:[x,z],w:9,d:9,h:7,c:'#96452f',win:'arch',bay:3,lid:creamPaint});
  cupola(set,trimSet,x,z,reach+7,{r:3.2,h:5.4,base:1.6,n:8,cap:'dome',color:creamPaint,roof:'#7f9a8e',spike:4});skyWall(ringOf(x,z,3.3,8),wall.base,reach+15,name);
}
