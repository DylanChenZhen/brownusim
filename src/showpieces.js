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
// A wing lower than the rest, from the ground up to `h` above the floor. `cone` gives it a pointed roof that high.
function lowWing(hall,{q,h,c,wall,win='curtain',bay=2.4,t,rc,lid,cone,base,n=1}){
  const {set,trimSet,floor,wall:body,name,look}=hall,high=floor+h,trim=t||hall.trim,mat=wall?wallKinds[wall]:hall.kind;
  eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),y=min(elevation(...a),elevation(...b))-.6;hallWall(set,a,b,y,floor,base||look.baseColor||c||hall.color,mat);hallWall(set,a,b,floor,high,c||hall.color,mat,win&&l>1?{...paneOf(win,h/n,bay,trim,look,look.pane?.[win]),count:max(1,round(l/bay))}:null,floor)});
  moulding(trimSet,q,high-.16,high+.16,.16,lid||trim);
  if(cone){const x=q.reduce((s,a)=>s+a[0],0)/q.length,z=q.reduce((s,a)=>s+a[1],0)/q.length;eachEdge(widen(q,.3)||q,(a,b)=>slopeFace(set,[[a[0],high+.1,a[1]],[b[0],high+.1,b[1]],[x,high+cone,z]],rc||look.rc))}
  else capRoof(set,q,high+.05,rc||'#a7a39b');
  partWall(q,body.base,high,name);
}
const roundTower=(hall,o)=>cornerTower(hall,o),squareTower=(hall,o)=>cornerTower(hall,{n:4,...o});
const fluePipes=(hall,list,h)=>{for(const [x,z] of list)lathe(hall.trimSet,x,z,[[.55,hall.reach-.4],[.55,hall.reach+h],[.42,hall.reach+h+.1]],7,['#bfc4c1'])};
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
// One dormer of its own size on the front slope: `u` metres along, `up` above the eaves.
function frontDormer(hall,{u=0,up=.5,back=1.1,...o}){
  const {set,trimSet,spot,look,trim,top}=hall,[x,z]=hall.front(u-spot.mid,-back);
  dormer(set,trimSet,x,z,spot.nx,spot.nz,top+up,{back:2.4,kind:'ped',wall:trim,roof:look.rc,trim,...o});
}
// A small storey of windows along the ridge of a low roof.
function roofMonitor(hall,{w,d,c}){
  const g=hall.wings[0];if(!g)return;const [x,z]=g.at((g.u0+g.u1)/2,g.mid);
  roofBox(hall,{at:[x,z],w,d,h:1.5+d/2*g.pitch,y:g.y+g.rise-d/2*g.pitch,c,wall:'clap',win:'attic',bay:1.4,cap:.9});
}
// A small tiled roof along the front, over the shop windows.
function skirtRoof({trimSet,spot,levels,front},i,d,color){
  const l=spot.l/2,y=levels[i],P=(u,v,k)=>{const [x,z]=front(u,v);return [x,k,z]};skyTint.set(color);
  roofFace(trimSet,[P(-l-.3,d,y-.35),P(l+.3,d,y-.35),P(l,.02,y+.55),P(-l,.02,y+.55)],skyTint);roofFace(trimSet,[P(-l-.3,d,y-.35),P(l+.3,d,y-.35),P(l+.3,0,y-.35),P(-l-.3,0,y-.35)],skyTint);
  for(const s of [-1,1])roofFace(trimSet,[P(s*(l+.3),d,y-.35),P(s*(l+.3),0,y-.35),P(s*l,.02,y+.55)],skyTint);
}
// An arcade before the front with a balustrade on top. It hides the middle of the ground floor in shade.
function arcade(hall,{w,n,h,c,t,d=1.5}){
  const {set,trimSet,front,floor,spot,wall}=hall,u0=-spot.mid-w/2,s=w/n,y=spot.y-.6,box=(a,b,v0,v1,lo,hi,col)=>prism(trimSet,oblong(front,a,b,v0,v1),lo,hi,col);
  box(u0,u0+w,0,.06,floor,floor+h,'#3a302e');
  for(let i=0;i<=n;i++){const u=u0+i*s,k=.34;if(i&&i<n||true)box(max(u0,u-k),min(u0+w,u+k),d-.5,d,y,floor+h*.6,c);box(max(u0-.05,u-k-.06),min(u0+w+.05,u+k+.06),d-.56,d+.06,floor+h*.56,floor+h*.62,t)}
  for(let i=0;i<n;i++){
    const m=u0+(i+.5)*s,r=s/2-.34,Y=floor+h*.6,P=(u,k,v)=>{const [x,z]=front(u,v);return [x,k,z]};skyTint.set(c);
    for(let j=0;j<8;j++){const a=j*PI/8,b=(j+1)*PI/8,p=t=>m-r*cos(t),q=t=>Y+min(r,h*.36)*sin(t);
      roofFace(trimSet,[P(p(a),q(a),d),P(p(b),q(b),d),P(p(b),floor+h,d),P(p(a),floor+h,d)],skyTint);roofFace(trimSet,[P(p(a),q(a),d),P(p(b),q(b),d),P(p(b),q(b),0),P(p(a),q(a),0)],skyTint)}
    skyTint.set(c);for(const e of [m-r,m+r])roofFace(trimSet,[P(e,Y,d),P(e+(e<m?-.34:.34),Y,d),P(e+(e<m?-.34:.34),floor+h,d),P(e,floor+h,d)],skyTint);
    if(abs(m+spot.mid)>1)railings(trimSet,[front(m-r,d-.25),front(m+r,d-.25)],floor,.8,t,.3,9);
  }
  box(u0-.12,u0+w+.12,-.05,d+.12,floor+h,floor+h+.36,t);railings(trimSet,[front(u0+.1,.1),front(u0+.1,d-.1),front(u0+w-.1,d-.1),front(u0+w-.1,.1)],floor+h+.36,.85,t);
  // Its floor, with piers to walk between.
  tread(trimSet,oblong(front,u0,u0+w,-.1,d+.1),y,floor-.02,t);
  // Steps up to it before the middle arch.
  const m=-spot.mid,low=min(...[d+.8,d+1.8].map(v=>elevation(...front(m,v)))),k=Math.ceil((floor-low)/.2);for(let i=1;i<k;i++)tread(trimSet,oblong(front,m-s/2+.3,m+s/2-.3,d,d+.1+i*.3),y,floor-i*(floor-low)/k,t);
  for(let i=0;i<=n;i++){const u=u0+i*s;solidPart(oblong(front,u-.34,u+.34,d-.5,d),wall.base,floor+h-wall.base)}
}
// Upright bands of another material on the long walls, every `gap` metres; `step` shifts them from storey to storey.
function stripes({q,trimSet,levels,holes},{gap,w,c,from=0,step=0,least=9}){
  eachEdge(q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<least)return;const at=u=>[lerp(a[0],b[0],u/l),lerp(a[1],b[1],u/l)],n=round(l/gap);
    for(let i=from;i<levels.length-1;i++)for(let k=0;k<n;k++){const u=(k+.5)*l/n+(i-from)*step%gap-step/2;if(u-w/2<.3||u+w/2>l-.3)continue;wallPanel(trimSet,at(u-w/2),at(u+w/2),levels[i]+(step?.16:0),levels[i+1]-(step?.16:0),c,.1)}
  });
}
// Sloping awnings over the shop windows of the front and the walls beside it.
function awnings({q,trimSet,levels},gap,color,d=1.1){
  eachEdge(q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,nz=(a[0]-b[0])/l;if(l<8||nz<-.7||nx<-.7)return;const n=round(l/gap),y=levels[1]-.7,at=(u,v)=>[lerp(a[0],b[0],u/l)+nx*v,lerp(a[1],b[1],u/l)+nz*v];
    for(let k=0;k<n;k++){const u=(k+.5)*l/n,h=gap*.42,P=(s,v,k)=>{const [x,z]=at(u+s,v);return [x,k,z]};skyTint.set(color);
      roofFace(trimSet,[P(-h,.05,y),P(h,.05,y),P(h,d,y-.85),P(-h,d,y-.85)],skyTint);roofFace(trimSet,[P(-h,d,y-.85),P(h,d,y-.85),P(h,d,y-1.1),P(-h,d,y-1.1)],skyTint);for(const s of [-h,h])roofFace(trimSet,[P(s,.05,y),P(s,d,y-.85),P(s,.05,y-.85)],skyTint)}
  });
}
// A coloured strip up the front, over the door.
function accent(hall,color){
  const {trimSet,front,levels,top,spot,set,floor}=hall,u=-spot.mid,b=front(u+1.5,.1),a=front(u-1.5,.1);wallPanel(trimSet,front(u-1.5,0),front(u+1.5,0),floor+2.9,top-.4,color,.1);
  hallWall(set,a,b,top-3,top-.6,color,0,{kind:'one',trim:hall.trim,bay:3,count:1,w:2.4,h:1.9,sill:.3,floor:2.4,tone:0});
}
// Two storeys of glass let into a brick front round the door, with a band of coloured panels.
function glassBay(hall,{w,c}){
  const {set,trimSet,front,spot,floor,top}=hall,u=-spot.mid,o=.14,P=[front(u-w/2,0),front(u-w/2,o),front(u+w/2,o),front(u+w/2,0)];
  hallWall(set,P[1],P[2],floor+2.95,top+.1,'#5d666a',0,{kind:'curtain',trim:'#d8d3c6',bay:1.4,count:round(w/1.4),w:1.4,h:3.9,sill:0,floor:3.9,tone:0},floor);
  for(const e of [0,2])hallWall(set,P[e],P[e+1],floor+2.95,top+.1,'#d8d3c6',0,null);wallPanel(trimSet,front(u-w/2,o),front(u+w/2,o),floor+3.5,floor+4.4,c,.04);
}
// Three tall glass bays, the name of the place, and a storey of glass under thin roofs.
function nelsonCenter(hall){
  const {set,trimSet,levels,top,reach,wall}=hall,x=240.8,z0=-246.6,z1=-221.8,o=(v,u)=>[x-v,z0+u],L=z1-z0,low=levels[1]+.5,high=levels[3]-1.5;
  for(const u of [2.1,9.9,17.7]){
    const a=o(.28,u),b=o(.28,u+5);hallWall(set,b,a,low,high,'#40565c',0,{kind:'curtain',trim:'#3d4446',bay:1.7,count:3,w:1.7,h:3.5,sill:0,floor:3.5,tone:4},low);prism(trimSet,[o(.42,u-.2),o(.42,u+5.2),o(-.1,u+5.2),o(-.1,u-.2)],low-.16,low,'#3d4446');
    prism(trimSet,[o(.42,u+3.9),o(.42,u+5.2),o(-.1,u+5.2),o(-.1,u+3.9)],low,high,'#59616a');prism(trimSet,[o(.42,u-.2),o(.42,u+5.2),o(-.1,u+5.2),o(-.1,u-.2)],high,high+.16,'#3d4446');
    const q=[o(-.6,u-.9),o(-.6,u+5.9),o(-9,u+5.9),o(-9,u-.9)];eachEdge(q,(m,n)=>hallWall(set,m,n,reach-.2,reach+3.2,'#4f7078',0,{kind:'curtain',trim:'#8f989a',bay:1.7,count:max(1,round(hypot(n[0]-m[0],n[1]-m[1])/1.7)),w:1.7,h:3.2,sill:0,floor:3.2,tone:4},reach));
    prism(trimSet,[o(.3,u-1.5),o(.3,u+6.5),o(-9.6,u+6.5),o(-9.6,u-1.5)],reach+3.2,reach+3.55,'#c9cbc6');
  }
  skyWall([o(-.6,1),o(-.6,L-1),o(-9,L-1),o(-9,1)],wall.base,reach+3.5,hall.name);
  // The side on Angell Street: a tall bay beside a dark panel, a slot of glass, and narrow windows in the stair tower.
  const n=faceOf([240.7,-246.6],[249.4,-246.7]).at,dark={c:'#59616a',wall:'plain'},glass={win:'curtain',c:'#40565c',wall:'plain',t:'#3d4446',tone:4};
  wallPatch(hall,n,1.4,4.7,low,high,{...glass,n:2,rows:2,v:.1});wallPatch(hall,n,4.7,6.1,low,high,{...dark,v:.1});wallPatch(hall,faceOf([249.4,-245.8],[250.7,-245.8]).at,.05,1.25,levels[0],top-.3,{...glass,n:1,rows:4});
  const stair=faceOf([250.7,-246.7],[254.2,-246.8]).at;for(let i=0;i<3;i++)wallPatch(hall,stair,1.5,2.05,levels[i]+.9,levels[i+1]-.5,{...glass,win:'one',n:1});
  const g=group(campus,...[x-.12],0,(z0+z1)/2,-PI/2);g.userData.base=0;sheetPlane(g,sheetFace(900,56,letter('NELSON CENTER FOR ENTREPRENEURSHIP','#2f3335','#cbbfa6','Georgia,serif',40)),0,levels[3]-.7,.02,14,.9);
}
// Steep brick gables along every street front of a building, one in every other bay or so.
function gableRow(hall,{gap=9,w=6.4,pitch=1.05,win='pair',least=9,not}={}){
  eachEdge(hall.q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<least||not?.((b[1]-a[1])/l))return;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,n=max(1,round(l/gap));
    for(let k=0;k<n;k++){const m=(k+.5)*l/n,x=a[0]+ux*m,z=a[1]+uz*m;frontGable(hall,(u,v)=>[x+ux*u+uz*v,z+uz*u-ux*v],{w,pitch,deep:3,win,ww:1.8,wh:1.7,sill:.5})}
  });
}
// Stephen Hopkins's house: the ridge runs along the front, and the older ell stands behind it.
function hopkinsRoof(hall){
  const {set,trimSet,front,top,wall,spot}=hall,back=(u,v)=>front(u,-v),o={kind:'gable',color:'#6d675f',slate:wallKinds.shingle,gable:hall.color,gableKind:2,over:.3,foot:wall.base,keep:true,gableWin:{kind:'sash',trim:'#8a4a3e',w:1,h:1.5,sill:.7,tone:0}};
  capRoof(set,hall.q,top,'#6d675f');wingRoof(set,back,[-4.85,4.85,-.05,6.8],top,.85,o);wingRoof(set,(u,v)=>front(-1.3+v,-u),[4,12,-3.55,3.55],top,.8,o);
  for(const [u,w] of [[-.4,1.9],[3.9,1.1]]){const [x,z]=back(u,3.4);chimney(set,trimSet,x,z,spot.ux,spot.uz,top,top+4.1,w,.9,'#8d4f41')}
}
// The east half of the Graduate Center's terrace stands a storey above Thayer Street, with a round stair up to it and a
// bridge to the doors of the tower on either hand. (The west half is level with the lawn: see tools/passages.py.)
function gradTerrace(hall){
  const {set,trimSet,color}=hall,y=elevation(152,330)+.05,stone='#bdb4a5',at=axes(0,0),L=194.2,R=215.7,N=324.7,S=336.2,q=oblong(at,L,R,N,S),foot=min(...q.map(p=>elevation(...p)))-.5;
  eachEdge(q,(a,b)=>hallWall(set,a,b,foot,y-.35,color,1,abs(a[0]-b[0])>5?{kind:'slit',trim:'#54504b',bay:2.6,floor:y-.35-foot,w:.6,h:1.7,sill:1.3,tone:0}:null));
  tread(trimSet,q,y-.35,y,stone);
  // In layers: Bruno can stand above walls of less than `standCap`.
  for(let i=0;i<3;i++)solidPart(q,foot+(y-1-foot)*i/3,(y-1-foot)/3);
  // The bridges, high enough to walk under.
  const slab=(l,r,n,s)=>{const o=oblong(at,l,r,n,s);capStone(trimSet,o,y-.35,y,stone);const w=solidPart(o,y-1,1);w.underside=.65};
  slab(207.8,210.6,308,N);slab(207.8,210.6,S,349.8);
  const rail=(x,z,X,Z)=>{railings(trimSet,[[x,z],[X,Z]],y,.95,'#54504b',.5,3);const k=.09;solidPart(oblong(at,min(x,X)-k,max(x,X)+k,min(z,Z)-k,max(z,Z)+k),y,.95).underside=.01};
  for(const [n,s] of [[308.6,N],[S,349.2]])for(const x of [207.95,210.45])rail(x,n,x,s);
  const E=R-.15,T=N+.15,B=S-.15;
  rail(L+.5,T,200.75,T);rail(203.65,T,207.95,T);rail(210.45,T,E,T);rail(E,T,E,B);rail(L+.5,B,207.95,B);rail(210.45,B,E,B);
  // A round stair stands before the north side: 21 steps about a post, from the lawn on its west side up to a landing.
  const cx=202.2,cz=321.9,low=max(elevation(200,322),elevation(202,320)),n=21,rise=(y-low)/n,R1=.42,R2=1.95,turn=PI/15,on=(r,t)=>[cx+r*cos(t),cz-r*sin(t)],tall=k=>y-k*rise;
  for(let k=1;k<n;k++){const t=-PI/4+k*turn;tread(trimSet,[on(R2,t),on(R2,t-turn),on(R1,t-turn),on(R1,t)],tall(k)-.34,tall(k),k%2?'#b3aa9b':stone)}
  const pad=[[cx,cz],[cx+1.38,cz+1.38],[cx+1.38,N+.05],[cx-1.38,N+.05],[cx-1.38,cz+1.38]],post=ringOf(cx,cz,R1+.04,10);
  capStone(trimSet,pad,y-.35,y,stone);solidPart(pad,y-1,1).underside=.65;prism(trimSet,post,low-.4,y+.02,'#a89f90');partWall(post,low-.4,y);
  for(let k=0;k<n-1;k+=2){const [p,q]=[k,k+2].map(i=>on(R2-.05,-PI/4+i*turn)),l=hypot(q[0]-p[0],q[1]-p[1]),f=axes(...p,-(q[1]-p[1])/l,(q[0]-p[0])/l);handrail(trimSet,f,0,0,tall(k+.5),l,tall(k+2.5));for(let i=1;i<6;i++){const h=tall(k+.5+i/3);prism(trimSet.fine??trimSet,oblong(f,-.012,.012,l*i/6-.012,l*i/6+.012),h-.1,h+.84,'#2b2a2e',false)}}
  rail(cx+1.38,cz+1.45,cx+1.38,N);rail(cx-1.38,cz+1.38,cx-1.38,N);railings(trimSet,[[cx-.35,cz+.35],[cx-1.38,cz+1.38]],y,.95,'#54504b',.5,3);
  drape([199.3,318.2,201.4,318.2,204.4,320.6,204.4,324.6,199.3,324.6],'street',slabTone,.034);kept.push([cx,cz,2.6],[199.6,322.4,1.4],[199.6,319.8,1.4]);
  // Three square skylights of the rooms below.
  for(const z of [327.4,329.3,331.2]){const o=oblong(at,196,197.1,z-.55,z+.55);prism(trimSet,o,y,y+.75,'#c9c8c2',false);prism(trimSet,oblong(at,196.06,197.04,z-.49,z+.49),y+.7,y+.86,'#eceeea');solidPart(o,y,.86)}
  // Three round tables and four armchairs, where they stood in March 2026.
  const up=(k,x,z,yaw,dye)=>{furnish(k,x,z,yaw,{dye,y:y-elevation(x,z)}).wall.base=y};
  up('ringtable',200.1,330.6,.3);up('ringtable',214.1,327.1,.5);up('ringtable',212.3,329.6,.1);
  up('deckchair',214.4,333.1,-1.7,'#a9c832');up('deckchair',214.4,334.5,-1.4,'#d8456e');
  // On the west terrace, three dark picnic tables and three square boxes of dry grass.
  for(const [x,z] of [[150,326.6],[152.6,326.6],[152.7,334.4]])furnish('steeltable',x,z);
  for(const [x,z] of [[145.8,326.4],[164,326.4],[140.4,334.9]]){const o=oblong(at,x-.65,x+.65,z-.6,z+.6),g=elevation(x,z),r=penRandom(x);prism(trimSet,o,g-.2,g+.62,'#7a6452');solidPart(o,g-.2,.82);for(const u of [-.3,0,.3])tussock(surface(chunkAt(x,z),'door'),x+u,z+(r()-.5)*.5,1.4,'#a89a63',r)}
  gradYard(hall,stone);gradCourt(set,trimSet);
}
// The sunken court behind the hub: a floor and a ledge of concrete, a planted tier above them, low walls round each, and
// steps in the middle of the south side. Its heights are in `pits`.
function gradCourt(set,trimSet){
  const {hole:[L,N,R,S],floors}=pits[0],stone='#bdb4a5',at=axes(0,0),r=penRandom(348),bed=surface(chunkAt(182,352),'door'),l=180.2,e=185;
  hallWall(set,[R,N+.02],[L,N+.02],floors[2][4]-.3,max(elevation(L-.1,N),elevation(R+.1,N))+.1,southBrick,1);
  // The floors in slabs, each a ring round the next.
  floors.forEach(([w,n,E,s,y],i)=>{
    const inner=floors[i+1],put=(a,b,c,d,color)=>{for(let x=a;x<c-.01;){const X=min(c,x+2.35);for(let z=b;z<d-.01;){const Z=min(d,z+2);skyTint.set(color??['#b9b1a3','#b2aa9c'][round(x+z)&1]);roofFace(trimSet,[[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],skyTint);z=Z}x=X}},c=i?undefined:'#6d7048';
    if(!inner)return put(w,n,E,s);put(w,n,inner[0],s,c);put(inner[2],n,E,s,c);put(inner[0],inner[3],inner[2],s,c);
  });
  const wall=(p,top)=>seatWall(p,top,{w:.3,color:stone,skin:wallKinds.concrete,cap:'#d2cabb',step:2.4}),round_=([w,n,E,s],top)=>{wall([w,n+.1,w,s,l-.25,s],top);wall([e+.25,s,E,s,E,n+.1],top)};
  round_(floors[0],g=>g+.3);round_(floors[1],floors[0][4]+.02);round_(floors[2],floors[1][4]+.02);
  raiseStair([(l+e)/2,S-4.2,(l+e)/2,S+.25],(l-e)/2+.02,(e-l)/2-.02,{rails:false,most:20,broad:.2});
  // Low green on the planted tier, as far as the steps.
  for(let i=0;i<34;i++){const t=r(),side=i%3,x=side===0?L+.6+r()*1.6:side===1?R-.6-r()*1.6:L+1+t*(R-L-2),z=side===2?S-.6-r()*1.5:N+1+t*(S-N-2);if(side===2&&x>l-.9&&x<e+.9)continue;bush(bed,x,z,.34+r()*.2,.3+r()*.25,['#5d7a3c','#6f8a45','#4e6a38'][i%3],r,3)}
  kept.push([182.6,357.6,2]);
}
// What stands about the terraces of the Graduate Center, after photographs from the air of 2024 to 2026 and one from the west
// terrace of August 2026: low concrete walls, the brick house of the cooling tower, and the gravel court by Thayer Street.
function gradYard({set,trimSet},stone){
  const at=axes(0,0),wall=(a,b)=>{gardenWall(a,b,.95,.17,trimSet,wallStuff.pale);const q=oblong(at,a[0],b[0],a[1]-.17,a[1]+.17),low=min(elevation(...a),elevation(...b));solidPart(q,low-.3,1.25+max(elevation(...a),elevation(...b))-low)};
  for(const [z,list] of [[325.25,[[138,142],[142,147.5],[147.5,152.9],[156.6,161],[161,165.5],[165.5,169.8]]],[336.3,[[138,142],[142,145.8],[151.8,152.9],[156.4,161],[161,165.5],[165.5,169.8]]]])for(const [l,r] of list)wall([l,z],[r,z]);
  for(let x=140.5;x<169;x+=4)groundLine([x,325.5],[x,336.1],.03,'#aaa69d',.055);groundLine([136,330.8],[170,330.8],.03,'#aaa69d',.055);
  // Glass between piers of brick, a beam of concrete, and a screen of hollow tiles before the fan.
  const q=oblong(at,146.1,151.6,333.3,339.1),g=min(...q.map(p=>elevation(...p))),low=max(...q.map(p=>elevation(...p))),mid=low+2.75,high=low+5.4;
  eachEdge(q,(a,b)=>{
    const f=edgeFrame(a,b);hallWall(set,a,b,g-.5,low+.02,southBrick,1,null);
    hallWall(set,f.at(.6,-.12),f.at(f.l-.6,-.12),low,mid,'#3a3836',0,{kind:'curtain',trim:'#2f2d2e',bay:(f.l-1.2)/3,count:3,w:99,h:2.75,sill:0,floor:2.75,tone:0});
    hallWall(set,f.at(.6,-.06),f.at(f.l-.6,-.06),mid,mid+.65,'#aba497',8,null);
    hallWall(set,f.at(.6,-.12),f.at(f.l-.6,-.12),mid+.65,high-.15,'#a5503a',0,{kind:'factory',trim:'#b2573f',bay:(f.l-1.2)/3,count:3,w:99,h:high-mid-.8,sill:0,floor:high-mid-.8,tone:3});
    for(const [u,U] of [[0,.6],[f.l-.6,f.l]]){hallWall(set,f.at(u,0),f.at(U,0),low,high,southBrick,1,null);for(const w of [u,U])if(w>.1&&w<f.l-.1)hallWall(set,...(w===U?[f.at(w,0),f.at(w,-.3)]:[f.at(w,-.3),f.at(w,0)]),low,high,southBrick,1,null)}
    prism(trimSet,oblong(f.at,0,f.l,-.5,.04).reverse(),high-.15,high+.05,'#c4bdaf');
  });
  prism(trimSet,oblong(at,146.6,151.1,333.8,338.6),mid+.5,high-1,'#77736c');prism(trimSet,ringOf(148.8,336.7,1.35,12),high-1,high-.5,'#d3d2cc');prism(trimSet,ringOf(148.8,336.7,1.15,12),high-.52,high-.48,'#3b3d40');
  for(let i=0;i<6;i++){const t=i*PI/3,P=(r,a)=>{const [x,z]=[148.8+r*cos(a),336.7+r*sin(a)];return [x,high-.44,z]};skyTint.set('#dfe0dc');roofFace(trimSet,[P(.15,t+.4),P(1.1,t+.34),P(1.1,t),P(.15,t)],skyTint)}
  partWall(q,g-.3,high,'Graduate Center E');kept.push([148.8,336.2,4.4]);
  // Gravel instead of a lawn between the walls, and three light wells along the street.
  drape([216,323.3,224.4,323.1,224.4,337.4,216,337.6],'street','#aca595',.034);
  for(const z of [325.8,329.5,333.2]){const o=oblong(at,223,224.4,z-.7,z+.7),y=max(...o.map(p=>elevation(...p)));prism(trimSet,o,y-.4,y+.45,'#c3bbac');prism(trimSet,oblong(at,223.2,224.2,z-.5,z+.5),y+.44,y+.47,'#2f3134');solidPart(o,y-.4,.85)}
  kept.push([220,330.4,5]);
}
// Wayland's way through to Wriston Quad, with its gable, clock and white cupola.
function clockGate(hall){
  const {set,trimSet,top,trim}=hall,z=passages.find(p=>p.name===hall.name).z,edges=[];eachEdge(hall.q,(a,b)=>{if(abs(b[0]-a[0])<2&&min(a[1],b[1])<z-4&&max(a[1],b[1])>z+4)edges.push([a,b])});
  for(const [a,b] of edges){
    const l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,t=(z-a[1])/uz,f=(u,v)=>[a[0]+ux*(t+u)+uz*v,a[1]+uz*(t+u)-ux*v],y=elevation(...f(0,1));
    archPanel(trimSet,f,0,.1,2.5,y-.5,passages.find(p=>p.name===hall.name).top+.5,trim); // The opening is cut out of it: see passages.js.
    wingRoof(set,(u,v)=>f(v,-u),[-.25,5.5,-5,5],top,.6,{kind:'gable',keep:true,color:hall.look.rc,gable:creamPaint,gableKind:0,over:.4,foot:hall.wall.base,gableWin:null});
    skyTint.set('#f7f3e6');roofFace(trimSet,Array.from({length:12},(_,i)=>{const [x,Z]=f(sin(i*TAU/12)*.85,.32);return [x,top+1.35+cos(i*TAU/12)*.85,Z]}),skyTint);
    for(const [s,c] of [[.5,.12],[.02,.68]]){skyTint.set('#2b2b2b');const p=f(0,.35),k=f(s,.35);roofFace(trimSet,[[p[0],top+1.3,p[1]],[k[0],top+1.3+c,k[1]],[k[0],top+1.4+c,k[1]],[p[0],top+1.4,p[1]]],skyTint)}
  }
  if(!edges.length)return;const x=edges.reduce((s,[a,b])=>s+(a[0]+b[0])/2,0)/edges.length;
  cupola(set,trimSet,x,z,top+3.6,{r:1.7,h:2.8,base:1.8,n:8,cap:'bell',roof:greenCopper,win:'arch',spike:2});skyWall(ringOf(x,z,1.8,6),hall.wall.base,top+8.6,hall.name);
}
// Granoff Center, by Diller Scofidio + Renfro: folded zinc round a wall of glass that faces the Lindemann across The
// Walk. The building is split down the middle and one half has slipped half a storey, floors, roof and all. After a
// photograph from Olive Street.
function granoffCenter(hall){
  const {set,trimSet,floor:F,wall,name}=hall,zinc=hall.color,pale='#7b8086',dark='#33363b',white='#dfe2df',mullion='#2c3338';
  const run=(x,z,X,Z,out)=>{const l=hypot(X-x,Z-z),ux=(X-x)/l,uz=(Z-z)/l;return {l,P:(t,o=0)=>[x+ux*t+out*-uz*o,z+uz*t+out*ux*o],on:out<0}};
  // t runs along each side from the corner by The Walk (from Olive Street on the glass side), o outwards.
  const W=run(155.1,-232,156.2,-198.8,1),N=run(155.1,-232,180,-232.9,-1),S=run(156.2,-198.8,180.8,-199.6,1);
  const ends=(k,t,T_,o)=>k.on?[k.P(t,o),k.P(T_,o)]:[k.P(T_,o),k.P(t,o)];
  const slab=(k,t,T_,from,to,low,high,c)=>{const [a,b]=ends(k,t,T_,to),[d,e]=ends(k,t,T_,from);prism(trimSet,[a,b,e,d],F+low,F+high,c);skyTint.set(c).multiplyScalar(.8);roofFace(trimSet,[a,b,e,d].map(([x,z])=>[x,F+low,z]),skyTint)};
  const panel=(k,t,T_,low,high,c,o=.05)=>{const [a,b]=ends(k,t,T_,0);wallPanel(trimSet,a,b,F+low,F+high,c,o)};
  // Tall panes between fine mullions; the upper ones mirror clouds and sky.
  const glass=(t,T_,o,low,high,n,tones,turn=0)=>{
    const [a,b]=ends(W,t,T_,o);hallWall(set,a,b,F+low,F+high,mullion,0,null);
    for(let i=0;i<n;i++){const v=(sin(i*.9+turn)+sin(i*2.3+turn*3))*.25+.5,w=(T_-t)/n,h=high-low,cut=low+h*clamp(.35+v*.5,.2,.85),at=t+i*w;
      panel(W,at+.05,at+w-.05,low+.08,cut,tones[0],o+.03);panel(W,at+.05,at+w-.05,cut,high-.08,tones[1+(i+turn)%2],o+.03)}
  };
  const cool=['#5f8794','#94bccb','#a9cedb'],deep=['#49707c','#7199a6','#83abb6'],warm=['#c9a56c','#8fa9a4','#a5b8ae'];
  const mid=16.9,L=W.l;
  // ---------- The two halves above the common storeys
  const M=W.P(mid),q=hall.q,[NE,NE2,E1,E2,SE2,SE,SW,NW]=q,seam=lerp(E1[1],E2[1],.66),E=[lerp(E1[0],E2[0],.66),seam],north=[NE,NE2,E1,E,M,NW],south=[E,E2,SE2,SE,SW,M];
  for(const [o,high] of [[north,16.9],[south,14.5]]){
    eachEdge(o,(a,b)=>hallWall(set,a,b,F+12.28,F+high,zinc,3));capRoof(set,o,F+high-.1,'#77736f');moulding(trimSet,o,F+high-.12,F+high+.1,.1,pale);skyWall(o,wall.base,F+high,name);
  }
  // Sedum on both roofs, a strip of windows between them, and a taller plain box of zinc over the lift.
  for(const o of [[[157.6,-216.6],[157.2,-230.2],[178.2,-230.9],[178.3,-217.2]],[[158.3,-201.1],[157.9,-213.2],[178.2,-213.9],[178.6,-201.8]]]){const y=F+(o[0][1]<-210?16.95:14.55);skyTint.set('#8d9a45');roofFace(trimSet,o.map(([x,z])=>[x,y,z]).reverse(),skyTint)}
  const step=faceOf(E[0]>M[0]?E:M,E[0]>M[0]?M:E);wallPatch(hall,step.at,step.l-23.5,step.l-.4,F+14.6,F+16.8,{c:'#cfd3d2',wall:'plain',v:.05});wallPatch(hall,step.at,step.l-23,step.l-1,F+15,F+16.3,{win:'ribbon',n:9,c:'#cfd3d2',wall:'plain',t:'#9fa8aa',v:.08});
  const lift=[[180.2,-224.1],[189,-224.4],[189.4,-211],[180.4,-210.6]];eachEdge(lift,(a,b)=>hallWall(set,a,b,F+12.3,F+17.9,'#666b72',6,null));capRoof(set,lift,F+17.9,'#c4c6c4');moulding(trimSet,lift,F+17.8,F+18,.08,pale);skyWall(lift,wall.base,F+17.9,name);
  wallPatch(hall,faceOf([189.4,-211],[180.4,-210.6]).at,1.4,7.6,F+15.1,F+17.2,{win:'louvre',n:5,c:'#5c6168',wall:'plain',t:'#666b72'});
  // ---------- The half by Olive Street
  glass(.3,mid,.06,-.4,4.1,11,deep,1);
  for(const [i,low] of [[2,1.6],[5,.2],[6,2]])panel(W,.35+i*1.509,.25+(i+1)*1.509,low,3.9,'#c4b184',.1); // Lit rooms behind.
  panel(W,5.0,6.2,.2,2.9,'#e8e4d6',.11);panel(W,5.15,6.05,1.4,2.7,'#3f8f8a',.12); // A poster on the glass.
  glass(.05,mid,1.1,4.5,8.05,13,cool,2);
  slab(W,-.55,mid+.1,0,1.18,4.1,4.55,zinc);slab(W,-.55,mid+.25,0,1.55,8.05,8.3,pale);slab(W,-.55,mid+.25,0,1.3,8.3,8.55,zinc);
  slab(W,-.55,.05,0,1.18,4.1,8.3,zinc);slab(W,mid-.1,mid+.12,0,1.12,4.1,8.3,zinc);
  glass(.3,mid,.1,8.55,12.1,13,cool,3);slab(W,0,mid,0,.24,12.05,12.5,white);glass(.3,mid,.1,12.5,16,13,cool,5);
  slab(W,-.1,mid+.1,0,.5,15.95,16.25,pale);slab(W,-.2,mid+.35,-.3,.95,16.25,17.05,zinc);
  for(const [a,b] of [[-.1,.32]])slab(W,a,b,0,.35,8.5,16.2,zinc);
  slab(W,-.05,.3,0,.2,-1,4.1,zinc);
  // ---------- The half that has slipped down
  glass(mid+.2,28.4,.06,2.7,6.15,9,deep,4);glass(mid+.2,L-.4,.1,6.6,10,12,cool,6);slab(W,mid+.1,L,0,.24,9.95,10.35,white);glass(mid+.2,L-.4,.1,10.35,13.7,12,cool,8);
  slab(W,mid+.1,L+.1,0,.5,13.6,13.9,pale);slab(W,mid-.35,L+.2,-.3,.95,13.9,14.65,zinc);
  slab(W,mid,L+.1,0,.95,6.1,6.32,pale);slab(W,mid,L+.1,0,.75,6.32,6.65,zinc);slab(W,L-.4,L,0,.35,-2,13.9,zinc);
  // Under it one looks down into the auditorium, below a thin canopy.
  glass(mid+.2,28,.06,-1.9,2.25,8,warm,2);slab(W,mid+.1,28.6,0,1.5,2.25,2.5,white);
  // A leaning pier of zinc closes that side.
  const lean=(o)=>[[26.6,-2.2],[L,-2.2],[L,6.1],[28.4,6.1]].map(([t,y])=>{const [x,z]=W.P(t,o);return [x,F+y,z]}),f=lean(.7),b=lean(0);
  skyTint.set('#6a6f75');roofFace(trimSet,[f[1],f[0],f[3],f[2]],skyTint);skyTint.set(dark);roofFace(trimSet,[f[0],b[0],b[3],f[3]],skyTint);
  for(let i=1;i<6;i++){const y=-2.2+i*1.4,t=26.6+(y+2.2)*.217;panel(W,t+.05,L-.05,y,y+.05,dark,.72)}
  // The seam between them.
  slab(W,mid-.02,mid+.2,0,.3,-1.4,16.2,white);
  // ---------- Folded zinc on the street sides: thin blades above, plain sheets with joints between, blades again below
  for(const [k,T_,crown,split] of [[N,N.l,16.9,0],[S,S.l,14.5,-2.1]]){
    slab(k,-.05,T_,-.05,.55,4.1+split,8.45+split,'#5b5f65');for(const y of [5.2,6.3,7.4])panel(k,0,T_,y+split,y+split+.05,dark,.57);for(let t=3.1;t<T_;t+=3.1)panel(k,t,t+.05,4.15+split,8.4+split,dark,.57);
    for(let y=9+split;y<crown-1.1;y+=.62)slab(k,k===S?7.5:1.6,T_+.05,0,.13+.17*abs(sin(y*2.7)),y,y+.2,k===S?'#a3a8ac':'#6a6e74');
    for(let y=.5+split;y<4+split;y+=.55)if(F+y>-1.7)slab(k,.6,T_,0,.12+.12*abs(sin(y*3.3)),y,y+.18,'#62666c');
    slab(k,-.4,T_+.1,-.2,.5,crown-.75,crown+.12,zinc);
  }
  // ---------- The doors: a white one by the corner, and the wooden pair in its white frame
  const doors=(t,w,leaf,pane)=>{slab(W,t-w/2-.24,t+w/2+.24,0,.42,-.6,2.75,white);panel(W,t-w/2,t+w/2,-.05,2.5,leaf,.44);const n=w>1.5?2:1;for(let i=0;i<n;i++){const c=t-w/2+(i+.5)*w/n;panel(W,c-w/n*.33,c+w/n*.33,.25,2.25,pane,.46);panel(W,c+(i?-1:1)*w/n*.4-.03,c+(i?-1:1)*w/n*.4+.03,.85,1.45,'#d8dad6',.47)}};
  doors(13.2,2.1,'#9a5a34','#c98f56');doors(1.9,.95,'#e9ebe7','#6f98a4');
  const [x,z]=W.P(13.2,.42),nx=-W.P(0,-1)[0]+W.P(0,0)[0],nz=W.P(0,0)[1]-W.P(0,-1)[1];
  hall.porch={x,z,nx,nz,ux:-nz,uz:nx}; // Level with the walk: no steps to mark.
  for(const t of [13.2,1.9])kept.push([...W.P(t,3),2.6]);
  // Up high it can be landed on, and it lets walkers pass below.
  const lip=(t,T_,o,low,high)=>{const [a,b]=ends(W,t,T_,o),[d,e]=ends(W,t,T_,0);solidPart([a,b,e,d],F-2,high+2).underside=low+2};
  lip(-.5,mid,1.2,4.1,8.5);
}

// The Barus Building: one wide gable of rough granite with a row of five brownstone arches in it, over green doors.
function barusFront(hall){
  const {set,trimSet,front,top,floor,look}=hall,stone=hall.trim,half=hall.spot.l/2,pitch=look.pitch,panel=(l,r,y,Y,c,v)=>wallPanel(trimSet,front(l,0),front(r,0),y,Y,c,v);
  panel(-3.05,3.05,top-.12,top+.16,stone,.12);
  for(let i=-2;i<3;i++){archPanel(trimSet,front,i*1.12,.1,.62,top+.1,top+2.3,stone);archPanel(trimSet,front,i*1.12,.16,.37,top+.16,top+1.98,'#2a3036')}
  for(const u of [-.46,0,.46])panel(u-.13,u+.13,top+3.3,top+(u?3.95:4.15),stone,.1);
  // Boards along the gable.
  for(const s of [-1,1]){const P=(u,y)=>{const [x,z]=front(u*s,.36);return [x,y,z]},w=half+.45,y=top-.45*pitch;skyTint.set(stone);roofFace(trimSet,[P(w,y-.5),P(w,y+.12),P(0,top+half*pitch+.12),P(0,top+half*pitch-.5)],skyTint)}
  panel(-1.8,1.8,floor+2.95,floor+3.5,stone,.14);for(const s of [-1,1])for(let k=0;k<6;k++)panel(s*1.55-(k%2?.2:.34),s*1.55+(k%2?.2:.34),floor+k*.49,floor+k*.49+.46,stone,.06);
  for(const u of [-4.2,4.2]){
    for(let k=0;k<5;k++)panel(u-(k%2?.72:.95),u+(k%2?.72:.95),floor+.55+k*.5,floor+1.02+k*.5,stone,.05);
    hallWall(set,front(u-.7,.09),front(u+.7,.09),floor+.5,floor+3.1,stone,0,{kind:'one',trim:stone,bay:1.4,count:1,w:1,h:2.2,sill:.25,floor:2.6,tone:0});
  }
  // The bay on Brook Street has a round slate roof with a copper point.
  roundTower(hall,{at:[323.7,22.9],r:2.9,n:12,up:-.5,capH:2.7,win:'one',rc:look.rc,corbel:.2});
}
// Page-Robinson Hall: white piers beside strips of dark glass along Brown Street, and at the corner of Waterman Street two
// brick towers with a glass stair between them over a glass lobby.
function pageRobinson(hall){
  const {set,trimSet,levels,top,reach,floor,wall,name,color}=hall,white='#e9e2d3',steel='#3b4650',tall=reach+3;
  eachEdge(hall.q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<14)return;const n=round(l/4.15),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),bay=l/n;
    for(let k=0;k<=n;k++){
      const u=clamp(k*bay,.2,l-.2);prism(trimSet,oblong(at,u-.2,u+.2,-.34,.05),levels[1]-.4,reach,white);
      if(k<n)hallWall(set,at(u+.22,-.05),at(u+1.12,-.05),levels[1]-.4,top,steel,0,{...paneOf('curtain',levels[2]-levels[1],.9,steel,{},{}),count:1},levels[1]);
    }
    for(let i=1;i<levels.length;i++)wallPanel(trimSet,at(0,0),at(l,0),levels[i]-(i===levels.length-1?.1:.07),i===levels.length-1?reach-.1:levels[i]+.07,white,.07);
  });
  // `big` faces have a window two storeys high at the top, `strips` faces a band of windows on three floors.
  const tower=(q,strips,big)=>{
    eachEdge(q,(a,b,i)=>{
      const l=hypot(b[0]-a[0],b[1]-a[1]),y=min(elevation(...a),elevation(...b))-.6,at=(u,v)=>axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l)(u,-v),pane=(y,Y,m,kind,n)=>hallWall(set,at(m,.06),at(l-m,.06),y,Y,steel,0,{...paneOf(kind,(Y-y)/n,1.6,steel,{},{}),count:max(1,round((l-2*m)/1.5)),w:1.6},y);
      hallWall(set,a,b,y,tall,color,1);
      if(strips.includes(i))for(const k of [1,2,3])pane(levels[k]+1,levels[k]+2.75,.45,'curtain',1);
      if(big.includes(i))pane(levels[4]+.9,levels[6]-.4,.5,'curtain',3);
    });
    moulding(trimSet,q,tall-.05,tall+.12,.08,'#cfc8ba');capRoof(set,q,tall,'#908a80');skyWall(q,wall.base,tall,name);
  };
  tower([[37.6,-112.1],[37.5,-118.5],[43.3,-118.6],[43.4,-112.2]],[0,3],[3]);
  tower([[46.9,-102.3],[46.8,-109.5],[57,-109.7],[57.1,-102.6]],[3],[0]);
  // The stair between them, with a white box on top.
  const stair=[[43.4,-110.6],[43.3,-113.5],[46.9,-113.5],[46.9,-110.6]];
  eachEdge(stair,(a,b)=>{hallWall(set,a,b,floor-.5,top-.4,'#c9d2d1',0,{...paneOf('curtain',levels[2]-levels[1],1.8,'#d5dcdb',{},{}),count:2},levels[1]);hallWall(set,a,b,top-.4,reach+1.2,'#e6eaea',6)});capRoof(set,stair,reach+1.2,'#dfe3e2');skyWall(stair,wall.base,reach+1.2,name);
  // Glass at the ground: a long bay on Brown Street and the lobby, both under thin white roofs.
  const glass={h:3.5,win:'curtain',c:'#8fa3a5',wall:'plain',t:'#c4cac8',lid:'#dfe2df',rc:'#c9cbc6',bay:1.7,base:'#55575a'};
  lowWing(hall,{...glass,q:[[36.9,-118.5],[36.8,-132.4],[39.4,-132.4],[39.3,-118.5]]});
  lowWing(hall,{...glass,q:[[41,-108.8],[41,-112.2],[46.9,-112.2],[46.9,-108.9]]});
  prism(trimSet,[[39.4,-105.8],[39.3,-112],[46.9,-112],[46.9,-105.9]],floor+3.4,floor+3.75,'#dfe2df');
  // The way in from the corner, to the lobby and Mail Services.
  hall.porch={x:43.9,z:-108.8,ux:-1,uz:0,nx:0,nz:1,l:5.9,mid:0,y:elevation(43.9,-107.6),floor};raisePorch(set,trimSet,hall.porch,{kind:'glass',w:3.2,canopy:0});
  const sign=group(campus,43.1,0,-105.72);sign.userData.base=0;sheetPlane(sign,sheetFace(640,64,letter('PAGE-ROBINSON HALL','#3a3f42','#dfe2df','Arial,sans-serif',44)),0,floor+3.58,.02,5.6,.33);
}

// A house of its own on or beside the hall: `a` to `b` runs one long wall, clockwise, and the ridge goes with it.
function gabledBlock(hall,{a,b,deep,low=0,h,n=1,c,wall='clap',win='sash',bay=2.9,t,pitch=.8,rc,rw='slate',kind='gable',gc,gw,gwin='sash',over=.45}){
  const {set,trimSet,floor,name,look,wall:body}=hall,l=hypot(b[0]-a[0],b[1]-a[1]),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),q=[at(0,0),at(l,0),at(l,deep),at(0,deep)],y=floor+low,trim=t||hall.trim;
  eachEdge(q,(m,k)=>{const w=hypot(k[0]-m[0],k[1]-m[1]);hallWall(set,m,k,low?y:min(elevation(...m),elevation(...k))-.6,y+h,c,wallKinds[wall],win?{...paneOf(win,h/n,bay,trim,{},look.pane?.[win]),count:max(1,round(w/bay))}:null,y)});
  moulding(trimSet,q,y+h-.3,y+h,.14,trim);
  const roof=wingRoof(set,at,[0,l,0,deep],y+h,pitch,{kind,keep:true,color:rc||look.rc,slate:wallKinds[rw],gable:gc||c,gableKind:wallKinds[gw||wall],over,foot:body.base,gableWin:gwin?{kind:gwin,trim,w:1.3,h:1.9,sill:.9,tone:0}:null});
  skyWall(q,body.base,y+h,name);return {at,q,l,y,top:y+h,roof};
}
// Brown Hillel: Froebel Hall of 1878 on Brown Street, a brick storey under a clapboard one with white sticks in its
// gables and an arched porch between them, two houses of the 1790s on Angell Street and the brick corner that joins them.
function hillelHouses(hall){
  const {trimSet,floor,reach,look}=hall,white='#ece8dc',sage='#8f9789',brown='#6a615c';
  railings(trimSet,[[13.4,-206],[13.4,-199.2],[10.6,-196.6],[-1,-196.6]],reach,.9,'#33383b');
  gabledBlock(hall,{a:[1,-211.9],b:[1,-230.1],deep:11.6,low:3.4,h:2.7,c:sage,win:'two',t:white,pitch:.72,rc:brown,rw:'shingle',gwin:0});
  for(const z of [-211.5,-224.4]){
    const g=gabledBlock(hall,{a:[8,z-6.1],b:[16,z-6.1],deep:6.1,low:3.4,h:2.7,c:sage,win:'triple',bay:4,t:white,pitch:1.15,rc:brown,rw:'shingle',gwin:0,over:.7}),X=16.35,mid=z-3.05,rise=3.05*1.15;
    // The sticks in the gable and the finial on it.
    const bar=(u,v,y,Y)=>wallPanel(trimSet,[X,mid-u],[X,mid-v],g.top+y,g.top+Y,white,.06);
    for(const k of [.35,.95,1.55,2.15]){const w=(rise-k)/1.15-.05;bar(w,-w,k,k+.16)}
    for(const u of [-1.5,-.75,0,.75,1.5])bar(u+.08,u-.08,.35,rise-abs(u)*1.15-.1);
    prism(trimSet,ringOf(X-.1,mid,.07,4),g.top+rise,g.top+rise+1.5,white);
  }
  hillelGallery(hall,floor+3.4,floor+6.3);
  // Samuel Eddy's house, of brick on a high basement, and William Holroyd's with clapboard in front.
  gabledBlock(hall,{a:[-18.7,-191.6],b:[-34,-191.4],deep:12.3,h:8.4,n:3,c:'#a25a45',wall:'brick',pitch:.55,rc:look.rc,kind:'hip',gwin:0});
  gabledBlock(hall,{a:[-1.1,-191.5],b:[-15.4,-191.3],deep:10.3,h:8.4,n:3,c:'#d9c3a6',pitch:.8,rc:look.rc,gc:'#b0705a',gw:'brick'});
  for(const [x,z] of [[-22,-200.6],[-31,-200.6],[-2.6,-196.6],[-13.8,-196.6]])chimney(hall.set,trimSet,x,z,1,0,floor+8,floor+14.6,1.3,.8,'#94503f');
}
// Partridge Hall, 68 Brown Street: Henry Beckwith's house of 1882, since 1986 the home of the Brown Center for Students of
// Color. Brick on brownstone below, red slates above and buff boards between olive posts under the eaves; three gables, four
// tall ribbed chimneys, the porch with the center's banner on Brown Street and a lower wing to the west. From photographs
// of the south and east sides (2003 to 2022) and from the air; the north and west walls and the side door are guesses.
function partridgeHall(hall){
  const {set,trimSet,floor,levels,top,wall,name}=hall,olive='#75765a',buff='#bdb490',red='#a5402f',slate='#6c6f76',tile='#b5625b',brick='#ad4f3a',stone='#8a5748',soil='#5d4a38',eave=top+.16,over=.6,r=penRandom(68);
  // A wall seen from the street: u runs to the right, v outwards.
  const face=(x,z,nx,nz)=>(u,v=0)=>[x+nz*u+nx*v,z-nx*u+nz*v],P=(f,u,v,y)=>{const [x,z]=f(u,v);return [x,y,z]};
  const east=face(12.9,-112.6,1,0),wing=face(15.6,-118.15,1,0),south=face(7,-106.35,0,1),north=face(7,-124.9,0,-1),west=face(1.2,-114.1,-1,0);
  const pane=(f,u,y,w,h,kind='two',v=.05)=>hallWall(set,f(u+w/2,v),f(u-w/2,v),y,y+h,olive,0,{kind,trim:red,bay:w,count:1,w:w*.85,h:h*.9,sill:h*.05,floor:h,tone:0});
  const bar=(f,u,y,U,Y,w,v,c=olive)=>{const l=hypot(U-u,Y-y),a=(y-Y)/l*w/2,b=(U-u)/l*w/2;skyTint.set(c);roofFace(trimSet,[P(f,u-a,v,y-b),P(f,U-a,v,Y-b),P(f,U+a,v,Y+b),P(f,u+a,v,y+b)],skyTint)};
  const disc=(f,u,y,v,k,c)=>{skyTint.set(c);roofFace(trimSet,Array.from({length:8},(_,i)=>P(f,u+cos(i*TAU/8)*k,v,y+sin(i*TAU/8)*k)),skyTint)};
  const solid=(q,low,high)=>{const w=solidPart(q,low,high-low);w.name=name;return w},step=(q,low,y,c)=>{prism(trimSet,q,low,y,c);solid(q,y-1,y).step=true};
  // Olive posts on the buff band under the eaves, and the board along the foot of the roof.
  const posts=(f,a,b)=>{const n=max(1,round((b-a)/1.25));for(let i=0;i<=n;i++){const u=lerp(a+.1,b-.1,i/n);bar(f,u,levels[2],u,top,.16,.06)}};
  const gutter=(f,a,b,y=eave-over,v=over)=>bar(f,a,y+.02,b,y+.02,.2,v+.02,'#5f5f45');
  // A gable with raking boards and red rosettes, sticks fanned out in its peak and a window under them.
  const gable=(f,w,out,deep,pitch,kind,glass)=>{
    const half=w/2,rise=half*pitch,v=out+over*.7+.02,y=eave,cut=rise*.62,at=k=>(rise-k)/pitch;
    wingRoof(set,(u,q)=>f(q,-u),[-out,deep,-half,half],y,pitch,{kind:'gable',keep:true,color:slate,gable:buff,gableKind:wallKinds.clap,over,foot:wall.base,gableWin:null});
    for(const s of [-1,1]){
      bar(f,s*(half+over),y-over*pitch-.12,0,y+rise-.12,.3,v);disc(f,s*(half+over-.12),y-over*pitch+.02,v+.03,.15,red);
      bar(f,s*half*.62,y,s*half*.62,y+rise*.38,.15,out+.05);gutter((u,q)=>f(s*(half+q),u),-deep,out+over*.7,y-over*pitch);
      for(const k of [.3,.72])bar(f,0,y+cut,s*at(cut)*k*1.25,y+cut+(rise-cut)*(1-k)*.86,.11,out+.06);
    }
    disc(f,0,y+rise-.2,v+.03,.15,red);bar(f,-at(cut),y+cut,at(cut),y+cut,.18,out+.06);bar(f,0,y+cut,0,y+rise-.1,.11,out+.06);bar(f,-half,y+.02,half,y+.02,.2,out+.06);
    pane(f,0,y+.22,glass,cut-.36,kind,out+.05);
  };
  // ---------- The house: a steep hipped roof with a gable to each street and one to the yard
  const at=(u,v)=>[u,v];wingRoof(set,at,[1.2,12.9,-124.9,-106.35],eave,1,{kind:'hip',color:slate,over,foot:wall.base,gableWin:null});
  for(const [f,a,b] of [[east,-6.85,-2.1],[east,-6.85,-6],[south,-6.4,6.5],[north,-6.5,6.4],[west,-11.4,8.35]])gutter(f,a,b);
  for(const [f,a,b] of [[east,-6.25,2.6],[east,8.5,12.3],[wing,-2.95,2.95],[south,-5.8,5.9],[north,-5.9,5.8],[west,-10.8,2.8]])posts(f,a,b);
  gable(wing,5.9,0,6,1.12,'pair',2);
  // The bay on Waterman Street and the gable over the wing step forward.
  const jut=(f,w,d,low)=>{const q=[f(-w/2),f(-w/2,d),f(w/2,d),f(w/2)];for(const [i,c,k] of [[1,tile,'shingle'],[2,buff,'seam']])for(let e=0;e<3;e++)hallWall(set,q[e+1],q[e],max(low,levels[i]),levels[i+1],c,wallKinds[k],null);
    for(const y of [levels[1],levels[2]])if(y>=low)prism(trimSet,[f(-w/2-.09,-.05),f(-w/2-.09,d+.09),f(w/2+.09,d+.09),f(w/2+.09,-.05)],y-.14,y+.14,olive);posts((u,v)=>f(u,v+d),-w/2,w/2)};
  const bay=face(2.95,-106.35,0,1),yard=face(1.2,-114.1,-1,0);
  jut(bay,3.7,.8,0);gable(bay,3.7,.8,6,1.3,'two',1.1);jut(yard,5.5,.6,levels[2]);gable(yard,5.5,.6,6,1.1,'triple',2.6);
  bayWindow(hall,{side:()=>bay,w:3.7,d:1.5,kind:'cant',win:'two',wall:'brick',c:brick,t:stone,roof:'flat'});
  // ---------- Windows, as the photographs have them
  const up=levels[1]+.62,low=floor+.75;
  for(const u of [-2.9,1.5])pane(east,u,up,1.25,1.95);pane(east,-3.6,low,1.4,2.3);for(const u of [2.1,9.9])pane(east,u,low,.9,2.2);pane(east,9.9,up,1.1,1.9);
  pane(wing,0,up,2.1,1.95,'pair');for(const u of [-1.15,0,1.15])pane(wing,u,low,1.05,2.3);
  pane(face(14.3,-115.2,0,1),0,up,.95,1.95);pane(bay,0,up,1.9,1.95,'pair',.85);
  for(const u of [1.1,4])for(const y of [low,up])pane(south,u,y,1.15,y===low?2.3:1.95);
  for(const u of [-4.2,-1.9,2.6,4.6])for(const y of [low,up])if(y>low||abs(u)>2)pane(north,u,y,1.05,1.95);
  for(const u of [-9,-6])for(const y of [low,up])pane(west,u,y,1.1,1.95);
  for(const [f,u] of [[wing,-1.5],[wing,1.5],[south,1.1],[south,4]])hallWall(set,f(u+.5,.06),f(u-.5,.06),floor-.95,floor-.4,stone,0,{kind:'attic',trim:'#4b3a34',bay:1,count:1,w:.85,h:.5,sill:.02,floor:.55,tone:0});
  // ---------- Dormers and chimneys
  const loft=(f,u,v,o)=>{const [x,z]=f(u,v),[X,Z]=f(u,v+1);dormer(set,trimSet,x,z,X-x,Z-z,eave-v-.25,{h:1.75,back:2.6,wall:olive,roof:slate,trim:red,...o})};
  loft(east,-.4,-.75,{kind:'hip',w:2.5,win:'pair'});loft(south,2.2,-.5,{w:1.35,win:'sash'});loft(yard,4.6,-1.2,{w:1.35,win:'sash'});
  for(const [x,z] of [[4,-120.9],[8.9,-118],[5,-112.3],[9.2,-112.2]]){
    const c=axes(x,z),y0=eave+min(x-1.2,12.9-x)-1,y1=eave+8.1,q=oblong(c,-.62,.62,-.62,.62);eachEdge(q,(a,b)=>{hallWall(set,a,b,y0,y1-.9,brick,1);for(const t of [.2,.5,.8]){const m=k=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];wallPanel(trimSet,m(t-.055),m(t+.055),y0+1.6,y1-1.1,'#6f2c23',.03)}});
    for(const [k,y,Y] of [[.68,y1-1.05,y1-.7],[.76,y1-.7,y1-.36],[.84,y1-.36,y1-.06]])prism(trimSet,oblong(c,-k,k,-k,k),y,Y,k===.76?'#8f3d30':brick);prism(trimSet,oblong(c,-.88,.88,-.88,.88),y1-.06,y1+.08,'#5b4d47');
  }
  // ---------- The wing on the west side: brick, a skirt of red slates and buff boards under a low roof
  const annex=[[-4.55,-116.9],[1.2,-116.9],[1.2,-106.35],[-4.55,-106.35]],mid=levels[1]-.25,lid=floor+6.1;
  eachEdge(annex,(a,b)=>{hallWall(set,a,b,min(elevation(...a),elevation(...b))-.6,floor,stone,wallKinds.ashlar);hallWall(set,a,b,floor,mid,brick,1);hallWall(set,a,b,mid,lid,buff,wallKinds.seam)});
  moulding(trimSet,annex,mid-.2,mid,.3,olive);for(const y of [mid+.42,lid-.5])moulding(trimSet,annex,y,y+.14,.06,olive);moulding(trimSet,annex,lid-.12,lid+.1,.42,olive);
  const hem=widen(annex,.3);eachEdge(annex,(a,b,i)=>{const c=hem[i],d=hem[(i+1)%4];slopeFace(set,[[c[0],mid,c[1]],[d[0],mid,d[1]],[b[0],mid+.5,b[1]],[a[0],mid+.5,a[1]]],tile)});
  wingRoof(set,at,[-4.55,1.2,-116.9,-106.35],lid+.16,.2,{kind:'hip',color:slate,over:.42,foot:wall.base,gableWin:null});skyWall(annex,wall.base,lid,name);
  const den=face(-1.7,-106.35,0,1),back=face(-4.55,-111.6,-1,0),yardEnd=face(-1.7,-116.9,0,-1);
  pane(den,-1.1,low,2.5,2.2,'triple');for(const u of [-1.5,-.5,.5,1.5])pane(den,u-.3,mid+.62,.95,1.45);for(const u of [-3.4,0,3.4]){pane(back,u,low,1.1,2.1);pane(back,u,mid+.62,1.1,1.45)}for(const u of [-1.4,1.4]){pane(yardEnd,u,low,1.1,2.1);pane(yardEnd,u,mid+.62,1.1,1.45)}
  // ---------- The porch
  const deck=floor,beam=floor+3.1,lip=floor+3.6,crest=levels[1]+.5,ground=q=>min(...q.map(a=>elevation(...a)))-.3,area=(u0,u1,v0,v1)=>[east(u0,v0),east(u1,v0),east(u1,v1),east(u0,v1)];
  for(const q of [area(-6.2,2.55,-.05,2.6),area(-1.6,1.6,2.55,4.1)]){prism(trimSet,q,ground(q),deck-.2,'#5b5640');step(q,deck-.2,deck,'#8d8763')}
  const post=(u,v,s=.13)=>{const q=k=>area(u-k,u+k,v-k,v+k);prism(trimSet,q(s),deck,lip,olive,false);prism(trimSet,q(s+.05),deck,deck+.85,olive);prism(trimSet,q(s+.05),beam-.3,beam-.2,olive);bar(east,u,deck+.9,u,beam-.32,.045,v+s+.012,red);if(v>1)solid(q(s+.04),deck-.4,lip)};
  for(const [u,v] of [[-6.05,.12],[-6.05,2.42],[-3.75,2.42],[-1.45,2.42],[1.45,2.42],[2.4,2.42],[-1.45,3.92],[-1.04,3.92],[1.04,3.92],[1.45,3.92]])post(u,v);
  // Rails with few balusters, and a row of short sticks between two beams at the top.
  const sides=[[[-6.05,.12],[-6.05,2.42]],[[-6.05,2.42],[-1.45,2.42]],[[-1.45,2.42],[-1.45,3.92]],[[1.45,3.92],[1.45,2.42]],[[1.45,2.42],[2.4,2.42]]];
  for(const l of sides){const p=l.map(([u,v])=>east(u,v));railings(trimSet,p,deck+.12,.72,olive,.62,99);railings(trimSet,p,beam,lip-beam-.02,olive,.34,99);solidPart(((a,b)=>{const d=.06*(a[0]===b[0]?1:0),e=.06*(a[1]===b[1]?1:0);return [[a[0]-d,a[1]-e],[b[0]+d,b[1]-e],[b[0]+d,b[1]+e],[a[0]-d,a[1]+e]]})(...p),deck-.2,1.05).name=name}
  railings(trimSet,[east(-1.04,3.92),east(1.04,3.92)],beam,lip-beam-.02,olive,.3,99);
  // Its roof of red slates, with a hip at the corner and a gable over the steps.
  const S=(...p)=>slopeFace(set,p.map(([u,v,y])=>P(east,u,v,y)),tile);
  S([-6.6,3.05,lip-.06],[2.6,3.05,lip-.06],[2.6,0,crest],[-5.2,0,crest]);S([-6.6,0,lip-.06],[-6.6,3.05,lip-.06],[-5.2,0,crest]);
  const peak=lip+1.32;for(const s of [-1,1]){S([s*2.05,4.5,lip-.06],[s*2.05,1.4,lip-.06],[0,.1,peak],[0,4.5,peak]);bar(east,s*2.05,lip-.1,0,peak-.08,.26,4.52);disc(east,s*1.95,lip,4.55,.12,red);for(const k of [.3,.62,.94])bar(east,0,lip+.1,s*k*1.35,lip+.1+(1-k)*.98,.09,4.0)}
  skyTint.set(buff);roofFace(trimSet,[P(east,-1.75,3.96,lip),P(east,1.75,3.96,lip),P(east,0,3.96,peak-.06)],skyTint);bar(east,-1.75,lip+.02,1.75,lip+.02,.16,4.01);disc(east,0,peak-.22,4.55,.12,red);
  bar(east,-6.6,lip-.08,-2.05,lip-.08,.16,3.06);bar(east,2.05,lip-.08,2.6,lip-.08,.16,3.06);bar((u,v)=>east(-6.6-v,u),0,lip-.08,3.05,lip-.08,.16,.01);
  skyTint.set('#8b8560');roofFace(trimSet,area(-6.5,2.55,0,2.95).map(([x,z])=>[x,lip-.1,z]),skyTint);roofFace(trimSet,area(-1.9,1.9,2.9,4.4).map(([x,z])=>[x,lip-.1,z]),skyTint);
  // The banner of the center hangs between the posts: photographs of about 2016 and 2020.
  const [bx,bz]=east(0,4.1),banner=group(campus,bx,0,bz,PI/2);banner.userData.base=0;
  sheetPlane(banner,sheetFace(560,224,(c,w,h)=>{
    c.fillStyle='#a3262a';c.fillRect(0,0,w,h);c.fillStyle='#432420';c.fillRect(8,8,w-16,h-16);
    brownShield(c,86,120,54);c.fillStyle='#fbf4e4';c.textAlign='center';c.font='bold 52px Georgia,serif';c.fillText('Brown Center',342,76);c.font='italic 34px Georgia,serif';c.fillText('for',342,116);c.font='bold 48px Georgia,serif';c.fillText('Students of Color',342,172,376);
  }),0,floor+2.8,0,2.66,1.06);
  // ---------- Doors: the front one under the banner, one on Waterman Street and one at the end of the walk to the north
  const doors=[[12.9,-112.6,1,0,{pair:true,tall:2.5}],[.45,-106.35,0,1,{kind:'stoop',w:1.9,step:'#9a6a58'}],[7,-124.9,0,-1,{kind:'hood',w:2.4,h:2.85,step:'#a79e90'}]].map(([x,z,nx,nz,o])=>{
    const spot={x,z,ux:-nz,uz:nx,nx,nz,l:9,mid:0,y:elevation(x+nx,z+nz),floor};
    raisePorch(set,trimSet,spot,{color:'#6d3329',leaf:'#6b2f26',roof:tile,...o});for(const s of [-1,1]){const u=s*(o.pair?1.45:.95);wallLantern({trimSet,spot,floor},u,2);const g=group(campus,x-nz*u+nx*.21,0,z+nx*u+nz*.21);g.userData.base=0;box(g,lampGlow,0,floor+2.17,0,.24,.3,.24)}kept.push([x+nx*2,z+nz*2,1.8]);return spot;
  });
  hall.porch=doors[0];kept.push([20.6,-111.5,2.4]); // The gate stays in view.
  // Brownstone steps from the gate, between low walls with iron rails.
  const foot=elevation(...east(0,6.3)),n=7,fall=(deck-foot)/(n+1);
  for(let i=0;i<n;i++)step(area(-1.05,1.05,4.1+i*.3,4.4+i*.3),foot-.4,deck-(i+1)*fall,i%2?'#93604f':'#9c6856');
  for(const s of [-1,1]){
    const u=s*1.2,top0=deck+.1,top1=foot+fall+.12,v1=4.1+n*.3;skyTint.set(stone);
    for(const k of [-.15,.15])roofFace(trimSet,[P(east,u+k,4.1,foot-.4),P(east,u+k,v1,foot-.4),P(east,u+k,v1,top1),P(east,u+k,4.1,top0)],skyTint);
    skyTint.multiplyScalar(1.16);roofFace(trimSet,[P(east,u-.18,4.1,top0),P(east,u+.18,4.1,top0),P(east,u+.18,v1,top1),P(east,u-.18,v1,top1)],skyTint);
    handrail(trimSet,(a,b)=>east(a,b),s*1.0,4.2,deck,v1-.1,foot+fall);
  }
  partridgeGarden(stone,r);
}
// Its garden: a low brownstone wall with an iron fence along both streets, piers at the two gates, yews and rhododendrons
// before the porch, and two tables under red umbrellas on the terrace behind.
function partridgeGarden(stone,r){
  const pier=(x,z)=>{const at=axes(x,z),g=elevation(x,z),q=k=>squareAt(at,0,0,k),set=surface(chunkAt(x,z),'roof');prism(set,q(.27),g-.4,g+1.3,stone);prism(set,q(.33),g+1.3,g+1.42,'#9c6856');taper(set,q(.31),g+1.42,g+1.62,.15,'#9c6856');solidPart(q(.3),g-.3,1.8).name='fence'};
  const run=(...line)=>{for(let k=0;k<line.length-1;k++){
    const [a,b]=[line[k],line[k+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/3.2)),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);
    for(let i=0;i<n;i++){
      const u=l*i/n,U=l*(i+1)/n,p=at(u,0),q=at(U,0),y=max(elevation(...p),elevation(...q))+.32,w=oblong(at,u,U,-.17,.17),set=surface(chunkAt(...p),'roof');
      prism(set,w,min(elevation(...p),elevation(...q))-.3,y,stone);ironPane('rail',p,q,y-.02,y-.02,.86,[0,min(1,(U-u)/2.9)]);solidPart(oblong(at,u,U,-.06,.06),y-.6,1.42).name='fence';
    }
  }};
  const path=z=>20.1+(z+101.95)*.0417,gate=1.62,z=-112.6;
  run([path(-123.2),-123.2],[path(z-gate),z-gate]);run([path(z+gate),z+gate],[path(-101.95),-101.95],[2.5,-101.95]);run([-1,-101.95],[-8,-101.95]);
  for(const [x,y] of [[path(-123.2),-123.2],[path(z-gate),z-gate],[path(z+gate),z+gate],[2.4,-101.95],[-.9,-101.95],[-8.1,-101.95]])pier(x,y);
  const set=surface(chunkAt(16,-110),'door');
  drape([15.8,-110.8,18.9,-110.8,19.3,-102.5,3.4,-102.5,3.4,-104.4,15.8,-105.6],'street','#5b7440',.032);drape([15.9,-121.4,18.6,-121.4,18.9,-114.6,15.9,-114.6],'street','#5b7440',.032);
  for(let i=0;i<9;i++){const k=i/8;bush(set,16.5+r()*.25,lerp(-110.3,-105,k)+r()*.2,.85,1.25+r()*.25,'#3f5f38',r);if(i<7)bush(set,17.9+r()*.3,lerp(-110,-104.6,k*1.1)+r()*.3,.75,.85+r()*.3,'#4c6c3a',r)}
  for(let i=0;i<5;i++)bush(set,14.9-i*2.1,-104.5+r()*.3,.9,1+r()*.35,'#466738',r);
  for(const [x,Z] of [[16.4,-114.9],[16.6,-116.4],[16.4,-120.4]])bush(set,x,Z,.7,1,'#5d8240',r);
  flowers(set,17.5,-110.4,.6,'#f4f0e2',r);flowers(set,17.6,-115,.6,'#f4f0e2',r);
  drape([-4.6,-123.4,.9,-123.4,.9,-117.1,-4.6,-117.1],'street','#c2a184',.034);
  for(const [x,Z] of [[-2.9,-121.8],[-1.4,-119.1]]){furnish('parasol',x,Z,r()*TAU,{dye:'#c23a30'});for(let i=0;i<3;i++){const a=i*TAU/3+r();furnish('ironchair',x+sin(a)*1.15,Z+cos(a)*1.15,a+PI)}}
}
// The street trees about it are young: the photographs show the house over and between them.
const youngTree=(x,z)=>x>-8&&x<24&&z>-122&&z<-100?.63:x>342&&x<422&&z>-12&&z<46?.66:x>131&&x<137&&z>-87&&z<-70?.63:x>142&&x<153&&z>-50&&z<-49?.62:x>136&&x<145&&z>-34&&z<-23?.63:x>236&&x<286&&z>266&&z<271||x>304&&x<332&&z>355&&z<375||x>333&&x<352&&z>282&&z<362?.65:inDistrictPark(x,z)||plazaTree(x,z)?.63:1; // And those round the Engineering Research Center, 85 Waterman Street, the Watson Institute and Chen Family and Danoff Halls.
// The arms of Brown on a sheet: the sun over a shield with a red cross and four open books.
function brownShield(c,x,y,s){
  c.fillStyle='#fbf4e4';c.beginPath();c.arc(x,y-s*.95,s*.5,PI,TAU);c.fill();c.fillRect(x-s*.62,y-s*.92,s*1.24,s*.12);
  c.beginPath();c.moveTo(x-s*.75,y-s*.7);c.lineTo(x+s*.75,y-s*.7);c.lineTo(x+s*.75,y+s*.35);c.quadraticCurveTo(x+s*.6,y+s,x,y+s*1.3);c.quadraticCurveTo(x-s*.6,y+s,x-s*.75,y+s*.35);c.fill();
  c.fillStyle='#b3262a';c.fillRect(x-s*.12,y-s*.62,s*.24,s*1.75);c.fillRect(x-s*.67,y+s*.02,s*1.34,s*.24);
  c.fillStyle='#432420';for(const u of [-1,1])for(const v of [-.42,.42])c.fillRect(x+u*s*.4-s*.18,y+s*.12+v*s-s*.11,s*.36,s*.2);
}
// The Watson CIT: Cambridge Seven's building of 1988. Two brick wings with tan blocks step down to a glass cube at the corner
// by the Sciences Park, its lower corner cut away over the doors, and glass climbs back from it between them. From photographs
// of that corner (2006 to 2020) and of the corner on Brook Street; the other two sides follow them, which is a guess.
function watsonCenter(hall){
  const {set,trimSet,floor:F,wall,name}=hall,U=37.8,V=46.5,cube=8.6,cutAway=4.2,brick=hall.color,tan='#cfa77e',white='#e9e8e1',dark='#23292d',frame='#3c2f2a',S=(u,v)=>[291.8+.9995*u-.03*v,-40.1-.0316*u-.9995*v];
  // The four sides: t runs along each from the corner of the cube, or from its nearer end, and o outwards.
  const sides={w:[(t,o=0)=>S(-o,t),V,true],s:[(t,o=0)=>S(t,-o),U,false],n:[(t,o=0)=>S(t,V+o),U,true],e:[(t,o=0)=>S(U+o,t),V,false]};
  const ends=(k,t,T_,o)=>{const [P,,on]=sides[k];return on?[P(t,o),P(T_,o)]:[P(T_,o),P(t,o)]};
  const panel=(k,t,T_,low,high,c,o=.07)=>{const [a,b]=ends(k,t,T_,0);wallPanel(trimSet,a,b,F+low,F+high,c,o)};
  const row=(k,t,T_,y,n,w,h,o=0)=>{const [a,b]=ends(k,t,T_,o+.045),l=T_-t;hallWall(set,a,b,F+y-.15,F+y+h+.15,brick,1,{kind:'punched',trim:frame,bay:l/n,count:n,w,h,sill:.15,floor:h+.3,tone:4})};
  // Mirrored panes in a dark grid: `n` times three across and `m` high.
  const glass=(a,b,low,high,n,m,tone=4)=>{const f=(high-low)/m;hallWall(set,a,b,low,high,dark,0,{kind:'ribbon',trim:dark,bay:3,count:n,w:99,h:f*1.24,sill:-f*.12,floor:f,tone})};
  // The upper panes mirror the sky, in slanting bands.
  const sky=(a,b,low,high,n,m,turn=0)=>{const f=(high-low)/m,at=k=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const v=(i+j*1.4+turn)%7;if(v>4.6)continue;wallPanel(trimSet,at((i+.08)/n),at((i+.92)/n),low+f*(j+.09),low+f*(j+.91),v<1.5?'#a9cfe6':v<3?'#7fb2d4':'#5f95bd',.03)}};
  const beam=(q,low,high,c=white)=>prism(trimSet,q,low,high,c),stud=(u,v,k,low,high)=>beam([S(u-k,v-k),S(u-k,v+k),S(u+k,v+k),S(u+k,v-k)].reverse(),low,high);
  // ---------- The wings, in three steps to each side of the glass
  const ell=(k,u,v)=>[S(0,k),S(0,v),S(u,v),S(u,0),S(k,0),S(k,k)],tiers=[[cube,U,V,11.2,13.3],[12.4,U,V,13.3,16.5],[16.4,U-5,V-5,16.5,19.7]];
  for(const [k,u,v,low,high] of tiers){
    const q=ell(k,u,v);eachEdge(q,(a,b)=>hallWall(set,a,b,F+low-.02,F+high,brick,1));capRoof(set,q,F+high-.12,'#9d958a');moulding(trimSet,q,F+high-.1,F+high+.12,.1,'#6d4436');
  }
  skyWall(ell(tiers[1][0],U,V),wall.base,F+16.5,name);skyWall(ell(tiers[2][0],U-5,V-5),wall.base,F+19.7,name);
  const loft=[S(20,20),S(20,33),S(30,33),S(30,20)];eachEdge(loft,(a,b)=>hallWall(set,a,b,F+19.5,F+22.2,tan,1));capRoof(set,loft,F+22.1,'#9d958a');moulding(trimSet,loft,F+22,F+22.3,.1,'#6d4436');
  for(const k of 'wsne'){
    const [P,long]=sides[k],street='ne'.includes(k),from=street?0:cube,far=long-5,back=street?-5:0; // The top storey stands back from the streets.
    // Belts of tan brick over the first, second and third rows, and the pale top storey with its brick squares.
    for(const [y,h] of [[3.6,.26],[7.7,.3],[10.75,.36]])panel(k,from,long,y,y+h,tan);
    panel(k,street?0:12.4,long,14.35,14.75,tan);panel(k,street?0:16.4,far,17.15,19.6,tan,back+.06);
    for(let t=(street?0:16.4)+2.6;t<far-1.5;t+=5.2)panel(k,t,t+1.1,18,19,brick,back+.09);
    for(const t of street?[0,far-1.5]:[16.4,far-1.5])panel(k,t,t+1.5,18.1,19.6,brick,back+.09);
    // Tan corners on the lower steps.
    if(!street){panel(k,cube,cube+1.4,11.1,13.2,tan,.08);panel(k,12.4,13.8,14.7,16.4,tan,.08)}
    panel(k,long-1.5,long,14.7,16.4,tan,.08);
    // Rows of windows: large squares below, narrow ones in strips above.
    const a=street?1.6:cube+2,m=street?10:7,step=(long-1.2-a)/m;
    for(let i=0;i<m;i++){
      const t=a+(i+.5)*step,ground=elevation(...P(t,.6))-F;
      if(!street&&ground<.7)row(k,t-1.1,t+1.1,1.05,1,1.85,2.2);
      if(ground<4.6)row(k,t-1.1,t+1.1,5,1,1.85,2.2);
      panel(k,t+step/2-.35,t+step/2+.35,8.05,8.75,tan);
    }
    for(let i=0,n=round((long-a)/5);i<n;i++){const t=lerp(a,long-.8,i/n),w=(long-.8-a)/n;row(k,t+.2,t+w-.4,8.85,2,1.05,1.5);panel(k,t+w-.62,t+w-.02,11.15,12,tan)}
    {const t=street?1.4:14.2,n=round((long-1.6-t)/2.6);row(k,t,long-1.6,12.25,n,1.2,1.6);for(let i=1;i<n;i+=2){const c=t+i*(long-1.6-t)/n;panel(k,c-.4,c+.4,12.6,13.4,tan)}}
    {const t=street?1.4:18.2;row(k,t,far-1.6,15.2,round((far-1.6-t)/2.6),1.2,1.6)}
    // Shallow piers with tan caps on the lower storeys.
    if(!street)for(let i=0;i<4;i++){const t=i?a+2*i*step-.55:cube+.05,[A,B]=ends(k,t,t+1.1,.3),q=[A,B,...ends(k,t,t+1.1,0).reverse()];for(let e=0;e<4;e++)if(e!==2)hallWall(set,q[(e+4)%4],q[(e+1)%4],min(elevation(...A),F)-.6,F+7.75,brick,1);beam(q,F+7.7,F+7.95,tan)}
  }
  // ---------- The cube
  const o=-.35,eave=F+5.2,crown=F+11.2;
  for(const k of 'ws'){
    const n=2,at=(t,T_)=>ends(k,t,T_,.35);
    {const [a,b]=at(o,cube);glass(a,b,eave,crown,3,4,4);sky(a,b,eave,crown,9,4,k==='w'?0:3)}{const [a,b]=at(cutAway,cube);glass(a,b,F-.1,eave,2,4,0);sky(a,b,F+2.6,eave,6,2,k==='w'?2:5)}
    for(const [t,low] of [[cutAway,F-.1],[cube,F-.1]]){const [a,b]=ends(k,t-.15,t+.15,0),q=[...ends(k,t-.15,t+.15,.44),b,a];beam(q,low,crown)}
    for(const [y,h] of [[eave-.05,.34],[crown-.2,.4]]){const [a,b]=ends(k,o,cube+.15,0);beam([...ends(k,o-.09,cube+.15,.44),b,a],y,y+h)}
  }
  stud(o+.08,o+.08,.17,eave-.05,crown+.2);capRoof(set,[S(o,o),S(o,cube),S(cube,cube),S(cube,o)],crown+.12,'#b9bcb8');
  skyTint.set('#d9ccb2');roofFace(trimSet,[S(o,cutAway),S(cutAway,o),S(o,o)].map(([x,z])=>[x,eave-.04,z]),skyTint);
  solidPart([S(o,cutAway),S(cutAway,o),S(o,o)],F-1,12.2).underside=6.1;
  // Glass steps up behind it, each a little further back.
  for(let i=1;i<6;i++){
    const u=1.95*i,k=u+5.6+i*.35,q=[S(u,u),S(u,k),S(k,k),S(k,u)],low=crown+(i-1)*1.35,high=crown+i*1.35;
    eachEdge(q,(a,b)=>{glass(a,b,low,high,2,1,4);sky(a,b,low,high,6,1,i*2)});moulding(trimSet,q,high-.2,high+.12,.1,white);capRoof(set,q,high+.08,'#c9ccc8');for(const [a,b] of [[u,u],[u,k],[k,u]])stud(a,b,.12,low,high);
  }
  // ---------- The doors under it: three white leaves between tall panes, and the name above them
  const nx=-.685,nz=.7286,[dx,dz]=S(cutAway/2,cutAway/2),f=(u,v=0)=>[dx+nz*u+nx*v,dz-nx*u+nz*v],flat=(u,U_,low,high,c,v)=>wallPanel(trimSet,f(U_,v),f(u,v),F+low,F+high,c,0),post=(u,U_,low,high,v=.1,c=white)=>beam([f(U_,-.05),f(u,-.05),f(u,v),f(U_,v)],F+low,F+high,c);
  flat(-2.97,2.97,-.1,5.25,'#1f3038',.02);flat(-2.97,2.97,3.45,5.2,'#3e5c68',.03);
  for(const u of [-2.9,-1.85,1.85,2.9])post(u-.07,u+.07,-.1,3.4);for(const u of [-1.85,0,1.85])post(u-.05,u+.05,3.4,5.2,.08);post(-2.97,2.97,3.36,3.5);
  post(-1.85,1.85,2.62,3.36,.14);post(-1.85,1.85,2.24,2.32,.12);
  for(let i=-1;i<2;i++){const c=i*1.18;flat(c-.56,c+.56,.02,2.24,white,.09);flat(c-.4,c+.4,.98,2.08,'#20343d',.11);flat(c-.4,c+.4,.16,.82,'#20343d',.11);flat(c+.42,c+.47,.95,1.25,dark,.12);for(const s of [-1,1])post(c+s*.59-.05,c+s*.59+.05,0,2.62,.13)}
  const [sx,sz]=f(0,.15),sign=group(campus,sx,0,sz,atan2(nx,nz));sign.userData.base=0;
  sheetPlane(sign,sheetFace(640,126,(c,w,h)=>{c.fillStyle='#dfe0d9';c.fillRect(0,0,w,h);c.fillStyle='#565c5e';c.textAlign='center';c.font='bold 43px Georgia,serif';c.fillText('Thomas J. Watson, Sr.',w/2,52);c.fillText('Center for Information Technology',w/2,103,w-30)}),0,F+2.99,0,3.5,.69);
  hall.porch={x:dx,z:dz,nx,nz,ux:-nz,uz:nx};markDoor(sign,3.2,2.2);kept.push([...f(0,3.4),3.4]);
  // ---------- The terrace: broad steps round its corner towards the park, and a rail where the ground falls away
  const L=-3.2,W=-5.8,R=14.4,deck=(l,w,r,n)=>[S(l,w),S(l,n),S(r,n),S(r,w)].reverse(),stone='#cbbfa9',rail='#7d978c',low=-10.2;
  for(let i=5;i--;)tread(trimSet,deck(L-i*.38,W-i*.38,i?4:R,i?0:.1),low,F-.02-i*.16,i%2?'#bdb09a':stone);
  tread(trimSet,[S(L,.1),S(L,cube),S(.1,cube),S(.1,.1)],low,F-.02,stone);
  // Paving between the terrace and the walks along it and to the park, where only slivers of lawn would be left.
  for(const q of [[[-5.6,-6.9],[2.6,-6.9],[2.6,-10.6],[-5.6,-10.6]],[[-4.6,.3],[-3,.3],[-3,cube],[-5.3,cube]]])drape(q.flatMap(([u,v])=>S(u,v)),'street','#c9bda6',.03);
  // The same paving under the cube, right up to the doors.
  tread(trimSet,[S(.1,cutAway+.2),S(cutAway+.2,.1),S(.1,.1)],low,F-.02,stone);
  skyTint.set('#b4715a');for(const [a,b,c,d] of [[L+.5,W+.5,R-.5,W+.75],[L+.5,W+.5,L+.75,cube]])roofFace(trimSet,deck(a,b,c,d).map(([x,z])=>[x,F-.005,z]),skyTint);
  const fence=line=>{for(let i=0;i<line.length-1;i++){
    const [a,b]=[S(...line[i]),S(...line[i+1])],l=hypot(b[0]-a[0],b[1]-a[1]),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),n=round(l/1.9);
    for(let k=0;k<=n;k++)beam(oblong(at,k*l/n-.04,k*l/n+.04,-.04,.04),F-.1,F+1.02,rail);for(let y=.22;y<1.1;y+=.26)beam(oblong(at,0,l,-.028,.028),F+y-.03,F+y+.03,rail);solidPart(oblong(at,0,l,-.07,.07),low,F+1-low);
  }};
  fence([[4.15,W+.12],[R-.12,W+.12],[R-.12,-.1]]);
  for(const [u,v] of [[4.1,W],[L,.12]]){const a=S(u,v),out=u>0?[S(u,v-1.7),S(u,v-1.7)]:[S(u-1.7,v),S(u-1.7,v)];const [b]=out,m=[F+.95,F+.2];skyTint.set(rail);roofFace(trimSet,[[a[0],m[0],a[1]],[b[0],m[1],b[1]],[b[0],m[1]-.08,b[1]],[a[0],m[0]-.08,a[1]]],skyTint);for(const [p,y] of [[a,m[0]],[b,m[1]]])beam(oblong(axes(...p),-.035,.035,-.035,.035),F-1,y,rail)}
}
// The Corliss-Carrington House: brown columns on two storeys, one row on the other, with railings above both.
function carringtonPorch(hall){
  const {trimSet,front,levels,floor,wall}=hall,c='#6f4c42',slab=(w,d,y,Y)=>prism(trimSet,[front(-w,-.05),front(-w,d),front(w,d),front(w,-.05)],y,Y,c);
  for(const [i,d] of [[1,2.7],[2,2.8]]){slab(4.4,d,levels[i]-.28,levels[i]+.06);railings(trimSet,[front(-4.3,.1),front(-4.3,2.6),front(4.3,2.6),front(4.3,.1)],levels[i]+.06,.8,c)}
  const low=min(...[-4.4,4.4].map(u=>elevation(...front(u,2.8))))-.3;slab(4.4,2.7,low,floor-.02);
  for(const u of [-4.2,-1.5,1.5,4.2]){const [x,z]=front(u,2.45);prism(trimSet,ringOf(x,z,.16,8),floor-.1,levels[1]-.2,c);prism(trimSet,ringOf(x,z,.13,8),levels[1],levels[2]-.2,c)}
}
// 257 Thayer Street: brick with steep gables all round, white boards to the courtyard and a turret over the corner.
function thayerCorner(hall){
  const {set,trimSet,q,top,color,look}=hall;
  eachEdge(q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,nz=(a[0]-b[0])/l,yard=(a[1]+b[1])/2;if(l<7||yard>-287&&yard<-273&&a[0]>258)return;
    const n=max(1,round(l/10.4)),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);
    for(let k=0;k<n;k++){const m=(k+.5)*l/n;for(const s of n===1&&l<16?[0]:[-2.35,2.35])wingRoof(set,(u,v)=>at(m+s+v,u),[-.25,3.4,-2.1,2.1],top,1.5,{kind:'gable',keep:true,color:look.rc,gable:color,over:.12,foot:hall.wall.base,plan:q,gableWin:{kind:'one',trim:'#4a4845',w:1.1,h:1.7,sill:.35,tone:0}})}
  });
  roundTower(hall,{at:[244.6,-261.4],r:2.5,n:8,up:3.4,cap:'cone',capH:1.5,win:'one',rc:look.rc,belt:false});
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
// The Old State House's tower, over the stair hall that stands out to the west: brick a little above the eaves, then two stages
// of wood, cream boards with the clock and an open belfry. Broad brown steps go up to its door.
function stateHouseTower(hall){
  const {set,trimSet,wall,name,floor,top,levels,color,spot}=hall,f=northFace(...hall.front(-spot.mid,0),spot.nx,spot.nz),k=northKit(hall),brown='#6b4a42',cream='#e8dcc0',box=r=>k.area(f,-r,r,-2.5-r,-2.5+r);
  const stage=(r,y,Y,c,kind)=>{const q=box(r);eachEdge(q,(a,b)=>hallWall(set,a,b,y,Y,c,kind));return q},cap=(q,y,Y,o,c=brown)=>{moulding(trimSet,q,y,Y,o,c);flatFace(trimSet,q,Y-.02,c)},body=top+2.2,clock=body+3.1,bell=clock+4.9;
  const b=stage(2.52,top-1,body,color,1);quoins(trimSet,b,floor+.2,body-.5,'#7c5146');cap(b,body-.35,body+.25,.65);brackets(trimSet,b,body-.35,.6,.18,.25,.45,brown);
  k.pane(f,0,levels[1]+.75,1.55,3.6,'arch',{t:'#e6dcc2',v:.08,c:color});
  const c=stage(1.98,body,clock,cream,2);quoins(trimSet,c,body+.3,clock-.3,brown,.36);cap(c,clock-.25,clock+.25,.3);
  const d=stage(1.86,clock,bell,cream,2);cap(d,bell-.5,bell+.15,.55);eachEdge(widen(d,.5)||d,(a,b)=>slopeFace(set,[[a[0],bell+.13,a[1]],[b[0],bell+.13,b[1]],[...f(0,-2.5)].toSpliced(1,0,bell+.7)],'#7fa392'));
  eachEdge(c,(a,b)=>{const e=wallAxis(a,b),m=e.l/2,y=body+1.65;for(let i=0;i<12;i++){const t=i*PI/6,r=i%2?.98:.84,p=(R,A)=>{const [x,z]=e(m+R*cos(A),.09);return [x,y+R*sin(A),z]};skyTint.set(brown);roofFace(trimSet,[p(.5,t-.24),p(r,t-.2),p(r,t+.2),p(.5,t+.24)],skyTint)}
    skyTint.set('#8ba7b4');roofFace(trimSet,Array.from({length:12},(_,i)=>{const [x,z]=e(m+.58*cos(i*PI/6),.12);return [x,y+.58*sin(i*PI/6),z]}),skyTint)});
  eachEdge(d,(a,b)=>{const e=wallAxis(a,b),m=e.l/2;for(const [u,w] of [[.2,.2],[.72,.16],[e.l-.72,.16],[e.l-.2,.2]])plate(trimSet,e,u-w,u+w,clock+.25,bell-.4,brown,.08);archPanel(trimSet,e,m,.1,1,clock+.5,bell-.75,brown);archPanel(trimSet,e,m,.13,.76,clock+.5,bell-1,'#3a2c26')});
  for(const [r,h] of [[2.52,body+.25],[1.98,bell]])skyWall(box(r),wall.base,h,name);
  // The doorway between two brown columns under a cornice, then the steps.
  for(const s of [-1,1]){k.box(f,s*1.45-.24,s*1.45+.24,0,.5,floor,floor+3.7,brown)}k.box(f,-1.95,1.95,0,.75,floor+3.7,floor+4.25,brown);k.poly(f,[[-1.2,.05,floor],[1.2,.05,floor],[1.2,.05,floor+3.7],[-1.2,.05,floor+3.7]],brown);
  k.step(k.area(f,-2.05,2.05,-.05,.95),wall.base-1,floor,'#7a4c40');k.flight(f,-2.05,2.05,.95,floor,{c:'#7a4c40',rise:.21});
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
