// The halls where first-years live: Keeney Quadrangle, the halls of Pembroke, New Pembroke, and Perkins Hall next to them.
// After photographs. Like showpieces.js, everything here stands on a hall that halls.js has just raised.
const paleBrick='#b9a79a',dormIron='#2b2a2e',dormStone='#e4d9bb';
// The frame of a wall from a to b, clockwise from above: u along it, v out of it.
const edgeFrame=([x,z],[X,Z])=>{const l=hypot(X-x,Z-z),ux=(X-x)/l,uz=(Z-z)/l;return {l,ux,uz,nx:uz,nz:-ux,at:(u,v)=>[x+ux*u+uz*v,z+uz*u-ux*v]}};
// A doorway on the wall from a to b, at the point nearest to x, z.
function dormDoor(a,b,x,z){
  const {l,ux,uz,nx,nz}=edgeFrame(a,b),mid={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux,uz,nx,nz,l,mid:0};
  return slide(mid,(x-mid.x)*ux+(z-mid.z)*uz);
}
const sunwise=q=>ringArea(q)>0?q:[...q].reverse();

// ---------- Keeney Quadrangle, Thomas Mott Shaw, 1957
const keeneyBrick='#8a493a';
const keeney=(own={})=>({f:3,H:3.05,base:.55,c:keeneyBrick,t:'#e6dcc3',win:['barred','sash','sash'],pane:{sash:{w:1.3,h:1.95,sill:.75},barred:{w:1.45,h:2.05,sill:.7}},bay:2.75,cor:'plain',corDeep:.45,
  roof:'gable',pitch:.62,rc:'#7f8086',gc:paleBrick,baseColor:paleBrick,baseWall:'brick',lowStorey:'barred',chim:[[-.4,0,3.3],[.4,0,3.3]],chimW:1.7,door:{kind:'surround',top:'arch',w:2.5,h:2.85,leaf:'#26282b'},...own});
// The raking cornice of a gable w wide whose foot is at y: `at` runs along the wall and out of it.
function rakeTrim(set,at,w,y,rise,out,color){
  const P=(u,h,v)=>{const [x,z]=at(u,v);return [x,h,z]};skyTint.set(color);
  for(const s of [-1,1])roofFace(set,[P(s*w/2,y,out),P(s*w/2,y+.34,out),P(0,y+rise+.34,out),P(0,y+rise,out)],skyTint);
}
// An outline with corners where the middle block of a hall begins and ends, so that no window is cut by it.
const aroundBlock=(plan,x,z,w=12.6)=>plan.reduce((q,v,i)=>(i%2?q.at(-1).push(v):q.push([v]),q),[]).flatMap((a,i,q)=>{
  const {l,ux,uz,at}=edgeFrame(a,q[(i+1)%q.length]),u=(x-a[0])*ux+(z-a[1])*uz;return l>40?[...a,...at(u-w/2,0),...at(u+w/2,0)]:a;
});
// The middle of a long hall: a storey higher, a little proud of it on both sides, with a gable of pale brick on each.
function crossBlock(hall,{x,z,w=12.6,d=.5,pitch=.56}){
  const {set,trimSet,look,floor,top,color,trim,wall,name,spot}=hall,g=hall.wings[0],H=look.H,[ox,oz]=g.at(0,0),[ax,az]=g.at(1,0),u=(x-ox)*(ax-ox)+(z-oz)*(az-oz),high=top+H,half=g.half+d;
  const at=(a,b)=>g.at(u-b,g.mid+a),q=sunwise(oblong(at,-half,half,-w/2,w/2)),n=look.f+1;
  eachEdge(q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),low=min(elevation(...a),elevation(...b)),face=abs(l-w)<.1,y0=floor-(face&&low<floor-2.6?H:0);
    hallWall(set,a,b,low-.6,y0,paleBrick,1);if(y0<floor)hallWall(set,a,b,y0,floor,paleBrick,1,{...paneOf('barred',H,l/5,trim,look,look.pane.barred),count:5},y0);
    const pane=k=>face?{...paneOf(k,H,l/5,trim,look,look.pane[k]),count:5}:null;
    hallWall(set,a,b,floor,floor+H,color,1,pane('barred'),floor);hallWall(set,a,b,floor+H,high,color,1,pane('sash'),floor+H);
  });
  moulding(trimSet,q,high-.72,high-.34,.07,trim);moulding(trimSet,q,high-.34,high+.02,look.corDeep,trim);
  wingRoof(set,at,[-half,half,-w/2,w/2],high,pitch,{kind:'gable',keep:true,color:look.rc,gable:paleBrick,over:.45,foot:wall.base,gableWin:{kind:'round',trim,w:1.3,h:1.3,sill:.9,tone:0}});
  for(const s of [-1,1])rakeTrim(trimSet,(a,v)=>at(s*(half+v),a),w,high,w/2*pitch,.16,trim);
  skyWall(q,wall.base,high,name);
  // The front door is in it.
  spot.x+=spot.nx*d;spot.z+=spot.nz*d;
}
// A lower wing from one hall to the next, h storeys over its floor, with a canted dormer over every third window.
function linkWing(hall,[x,z],[X,Z],half,floor,{n=2,stack}={}){
  const {set,trimSet,look,color,trim,wall,name}=hall,l=hypot(X-x,Z-z),at=axes(x,z,(X-x)/l,(Z-z)/l),q=oblong(at,0,l,-half,half),H=look.H,high=floor+n*H,pitch=.6,bays=round(l/look.bay);
  for(const s of [-1,1]){
    const [a,b]=s<0?[q[0],q[1]]:[q[2],q[3]],low=min(elevation(...a),elevation(...b)),y0=floor-(low<floor-2.6?H:0),pane=k=>({...paneOf(k,H,l/bays,trim,look,look.pane[k]),count:bays});
    hallWall(set,a,b,low-.6,y0,paleBrick,1);if(y0<floor)hallWall(set,a,b,y0,floor,paleBrick,1,pane('barred'),y0);
    hallWall(set,a,b,floor,floor+H,color,1,pane('barred'),floor);hallWall(set,a,b,floor+H,high,color,1,pane('sash'),floor+H);
  }
  moulding(trimSet,q,high-.72,high-.34,.07,trim);moulding(trimSet,q,high-.34,high+.02,look.corDeep,trim);
  wingRoof(set,at,[0,l,-half,half],high,pitch,{kind:'gable',keep:true,color:look.rc,gable:paleBrick,over:.45,foot:wall.base,gableWin:null});
  for(const s of [-1,1])for(let u=l*.2;u<l*.9;u+=l*.3){
    const v=s*(half-1.6),[dx,dz]=at(u,v),[ex,ez]=at(u,v+s);dormer(set,trimSet,dx,dz,ex-dx,ez-dz,high+1.6*pitch-.3,{kind:'cant',w:2.7,h:1.35,back:1.7,wall:trim,trim,roof:look.rc});
  }
  if(stack){const [cx,cz]=at(l*stack,0);chimney(set,trimSet,cx,cz,-(Z-z)/l,(X-x)/l,high,high+half*pitch+3,2.2,1.1,color)}
  skyWall(q,wall.base,high,name);
}
// Two painted steel blades on either side of a door, their heads bent over, each with the name of a house.
function houseBanners(hall,color,names){
  const {trimSet,spot:p,floor}=hall,f=(u,v)=>[p.x+p.ux*u+p.nx*v,p.z+p.uz*u+p.nz*v],h=6.9,P=(u,y,v)=>{const [x,z]=f(u,v);return [x,floor+y,z]};
  names.forEach((name,i)=>{
    // Seen from the court, the first name is on the left.
    const s=i?-1:1,u=s*1.56,w=.24,low=elevation(...f(u,.5))-floor-.2;prism(trimSet,oblong(f,u-w,u+w,.3,.42),floor+low,floor+h,color);
    skyTint.set(color);roofFace(trimSet,[P(u-w,h,.42),P(u+w,h,.42),P(u+w-s*.18,h+.62,1),P(u-w-s*.18,h+.62,1)],skyTint);roofFace(trimSet,[P(u-w,h,.3),P(u+w,h,.3),P(u+w-s*.18,h+.62,.88),P(u-w-s*.18,h+.62,.88)],skyTint);
    const g=group(campus,...[f(u,.435)[0]],0,f(u,.435)[1],atan2(p.nx,p.nz));g.userData.base=0;
    sheetPlane(g,sheetFace(42,330,(c,W,H)=>{c.fillStyle=color;c.fillRect(0,0,W,H);c.fillStyle='#f3efe4';c.translate(W/2,H/2);c.rotate(-PI/2);c.font='bold 31px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(name,0,1,H-8)}),0,floor+4.5,0,.46,3.9);
  });
}
// A second door, in the wall from a to b.
function sideDoor(hall,a,b,x,z,o={}){
  const s=dormDoor(a,b,x,z);if(o.out){s.x+=s.nx*o.out;s.z+=s.nz*o.out}
  s.y=max(elevation(s.x+s.nx*.1,s.z+s.nz*.1),elevation(s.x+s.nx,s.z+s.nz));s.floor=hall.floor;
  raisePorch(hall.set,hall.trimSet,s,{kind:'surround',w:1.9,h:2.7,color:hall.trim,leaf:'#26282b',roof:hall.trim,...o});kept.push([s.x+s.nx*2.4,s.z+s.nz*2.4,2]);
}
// A plain iron fence along a line, following the ground: rails, pickets and a post every few steps.
function lowFence(line,h=1.05){
  for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/3.2)),P=k=>[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)];
    for(let k=0;k<n;k++)ironRail(P(k),P(k+1),elevation(...P(k)),elevation(...P(k+1)),h);
  }
}
// One stretch of iron railing from a to b, its foot at ya and yb. It is solid from `foot` up.
function ironRail(a,b,ya,yb,h=1,foot=min(ya,yb)-.3){
  const l=hypot(b[0]-a[0],b[1]-a[1]),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),set=surface(chunkAt(a[0],a[1]),'roof'),Y=u=>lerp(ya,yb,u/l),P=(u,v,y)=>{const [x,z]=at(u,v);return [x,y,z]},n=round(l/.24);
  skyTint.set(dormIron);
  for(const y of [.12,h]){roofFace(set,[P(0,.025,ya+y),P(l,.025,yb+y),P(l,.025,yb+y-.05),P(0,.025,ya+y-.05)],skyTint);roofFace(set,[P(0,-.025,ya+y),P(l,-.025,yb+y),P(l,.025,yb+y),P(0,.025,ya+y)],skyTint)}
  for(let k=1;k<n;k++){const u=k*l/n;roofFace(set,[P(u-.016,0,Y(u)+.1),P(u+.016,0,Y(u)+.1),P(u+.016,0,Y(u)+h),P(u-.016,0,Y(u)+h)],skyTint)}
  prism(set,oblong(at,-.035,.035,-.035,.035),ya-.3,ya+h+.08,dormIron);
  return solidPart(oblong(at,0,l,-.08,.08),foot,max(ya,yb)+h-foot);
}

// ---------- Pembroke: Miller Hall, 1910, Metcalf Hall, 1919, and Andrews Hall, 1947
// The two halls on either side of the green: arches with a blind head at the ground, a narrow pavilion with stone corners.
const pembrokeWing=(own={})=>({f:3,H:[3.9,3.3,3.1],base:.45,c:'#8b4838',t:dormStone,win:['blindarch','sash','sash'],pane:{blindarch:{w:1.9,h:3.35,sill:.12},sash:{w:1.25,h:2,sill:.7}},bay:3.1,cor:'mod',corDeep:.6,roof:'hip',pitch:.72,rc:'#6d7078',
  belt:[1,2],beltColor:'#793b2d',dorm:{gap:3.1,kind:'ped',w:1.5,back:1.3},chim:[[-.2,0,3.4],[.22,0,3.4]],chimW:1.9,...own});
// The dormer with a round head over the pediment, and stone up both edges of the pavilion.
function pembrokeFront(hall){
  const {trimSet,front,floor,top}=hall;frontDormer(hall,{up:1.9,back:2.6,kind:'arch',w:1.9,h:1.7});
  for(const s of [-1,1])wallPanel(trimSet,front(s>0?2.5:-3.2,.5),front(s>0?3.2:-2.5,.5),floor,top-.72,dormStone,.03);
}
// The walks along both halls are terraces: a brick wall with a railing on the side of the green, open where the steps are.
function terraceEdge(line,side){
  for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/3)),P=k=>[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)];
    for(let k=0;k<n;k++){
      const p=P(k),q=P(k+1),f=axes(p[0],p[1],(q[0]-p[0])*n/l,(q[1]-p[1])*n/l),L=l/n,Y=([x,z])=>elevation(x+side*1.2,z)+.12,ya=Y(p),yb=Y(q),low=min(elevation(...p),elevation(...q))-.5,set=hallSurface(p[0],p[1]),trim=surface(chunkAt(p[0],p[1]),'roof');
      for(const s of [-1,1]){
        const [A,B]=s<0?[f(0,-.16),f(L,-.16)]:[f(L,.16),f(0,.16)],[y,Y1]=s<0?[ya,yb]:[yb,ya];
        hallFace(set,[[B[0],low,B[1],L,0],[A[0],low,A[1],0,0],[A[0],y,A[1],0,y-low],[B[0],Y1,B[1],L,Y1-low]],'#8b4838',1);
      }
      const C=(u,v,y)=>{const [x,z]=f(u,v);return [x,y,z]};skyTint.set('#cbc0ab');
      roofFace(trim,[C(0,-.22,ya+.12),C(L,-.22,yb+.12),C(L,.22,yb+.12),C(0,.22,ya+.12)],skyTint);
      for(const s of [-.22,.22])roofFace(trim,[C(0,s,ya),C(L,s,yb),C(L,s,yb+.12),C(0,s,ya+.12)],skyTint);
      if(!k&&!i||k===n-1&&i===line.length-2)for(const [u,y] of [...(!k&&!i?[[0,ya]]:[]),...(k===n-1&&i===line.length-2?[[L,yb]]:[])])prism(trim,oblong(f,u-.26,u+.26,-.26,.26),low,y+.2,'#cbc0ab');
      ironRail(p,q,ya+.1,yb+.1,.95);
    }
  }
}
// Andrews Hall: the storey over the terrace of the dining hall is of stone, and so is the middle, up to a clock in its gable.
function andrewsCentre(hall){
  const {set,trimSet,look,top,wall,levels,trim}=hall,x=104.8,z=-473.6,at=(u,v)=>[x-u,z+v],y=top-.34,stone='#d6cbb1',low=levels[1],H=levels[2]-low;
  for(const [a,b] of [[[120,-458.2],[120,z]],[[120,z],[89.6,z]],[[89.6,z],[89.6,-458.2]]]){
    const {l,at:f}=edgeFrame(a,b),A=f(0,.05),B=f(l,.05),n=max(1,round(l/look.bay));
    hallWall(set,A,B,low,low+H,stone,4,{...paneOf('sash',H,l/n,trim,look),count:n},low);wallPanel(trimSet,A,B,low+H-.16,low+H+.14,trim,.1);
  }
  pavilion(hall,at,{w:10.8,d:.5,c:stone,wall:'ashlar',count:3,t:'#efe8d6',win:['none','sash','sash','sash','sash']},{y:elevation(x,z+1)-.6,eaveAt:y,cornice:true});
  wingRoof(set,(u,v)=>at(-v,-u),[-.5,6,-5.4,5.4],top,.5,{kind:'gable',keep:true,color:look.rc,gable:'#e3dac3',gableKind:0,over:.4,foot:wall.base,plan:hall.q,gableWin:null});rakeTrim(trimSet,at,10.8,top,2.7,.62,trim);
  const face=(r,v,color)=>{skyTint.set(color);roofFace(trimSet,ringOf(0,0,r,12).map(([u,h])=>{const [X,Z]=at(u,v);return [X,top+1.15-h,Z]}),skyTint)};face(.62,.56,'#8d877b');face(.52,.6,'#f7f3e8');
  for(const [u,h] of [[.2,.24],[-.06,.42]]){const n=hypot(u,h),k=.045,P=(a,b)=>{const [X,Z]=at(a,.64);return [X,top+1.15+b,Z]};skyTint.set('#23242a');roofFace(trimSet,[P(-h/n*k,u/n*k),P(h/n*k,-u/n*k),P(u+h/n*k,h-u/n*k),P(u-h/n*k,h+u/n*k)],skyTint)}
  // A white bay on the terrace at both ends of the court.
  for(const s of [-1,1])bayWindow(hall,{side:()=>(u,v)=>[x+s*15.2-s*v,-463.5+s*u],u:0,w:3.6,d:.9,from:1,n:1,win:'many',c:'#ece5d2',wall:'plain',roof:'flat'});
}
// The dining hall under the terrace. Lanterns hang beside the door.
function andrewsCommons(hall){
  andrewsTerrace(hall);hallSign(hall,['ANDREWS COMMONS',3.5,3.86,6.4,'#4c3b30','#e2d6b8',.36]);for(const s of [-1,1])wallLantern(hall,s*1.72,2.1);
  terraceEdge([[115.1,-414.5],[115.1,-435.4]],1);terraceEdge([[114.3,-439.4],[114.3,-446.6]],1);terraceEdge([[95.9,-414.5],[95.9,-435.4]],-1);terraceEdge([[95.6,-439.4],[95.6,-448.6]],-1);
}

// ---------- The Pembroke Quadrangle, 1960 and 1963: brick between bands of concrete, windows in pairs over grey panels
const pembrokeQuad=(number,house,own={})=>({f:5,H:[3.2,3,3,3,3],base:.1,c:'#8c4a3b',t:'#ded6c6',ts:['#6d2f29'],win:['pair','stacked','stacked'],pane:{stacked:{w:2.3,h:2.74,sill:.13},pair:{w:2.7,h:2.8,sill:.12}},bay:4.7,roof:'flat',par:.7,parColor:'#cbc1b0',cor:'none',baseBand:0,
  belt:[1,2,3,4,5],beltColor:'#d6cdbd',extra:h=>{quadPosts(h);pembrokeSlab(h,house);pembrokeCanopy(h,number);doorsBy(h,h.look.doors||[],quadDoor)},door:{kind:'glass',w:3.4,color:'#7d2c28',canopy:false},...own});
function pembrokeSlab(hall,house){
  const {q,trimSet,floor,top}=hall;
  // Posts of concrete at the corners.
  q.forEach((b,i)=>{const a=q[(i+q.length-1)%q.length],c=q[(i+1)%q.length];if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])<4)return;const f=edgeFrame(a,b).at,l=edgeFrame(a,b).l;prism(trimSet,oblong(f,l-.4,l+.12,-.4,.12),floor-.3,top+.5,'#d6cdbd',false)});
  // The white house on the roof, under a slab that reaches far out.
  const {q:r,high}=roofBox(hall,{at:house,w:9.5,d:6,h:2.8,c:'#e9e6dc',wall:'seam',win:'attic',t:'#8b9395',n:1,bay:1.9});prism(trimSet,widen(r,1.1),high,high+.3,'#d9d4c8');skyTint.set('#b9b4a8');roofFace(trimSet,widen(r,1.1).map(([x,z])=>[x,high,z]),skyTint);
}
function pembrokeCanopy(hall,number){
  const {trimSet,front,spot}=hall,u=-spot.mid,y=spot.y;
  kept.push([spot.x+spot.nx*2,spot.z+spot.nz*2,2.4]);
  // halls.js leaves out the door of a hall with shops nearby, and those of Thayer Street are near Woolley Hall.
  if(shopsBy(hall.wall))raisePorch(hall.set,trimSet,spot,{color:hall.trim,...hall.look.door});
  // A flat canopy with the number of the house, between screens of red slats, and hedges in concrete boxes.
  prism(trimSet,oblong(front,u-3.9,u+3.9,-.05,2.5),y+2.95,y+3.32,'#e6e0d2');skyTint.set('#c6bfb0');roofFace(trimSet,oblong(front,u-3.9,u+3.9,0,2.5).map(([x,z])=>[x,y+2.95,z]),skyTint);
  for(const s of [-1,1]){
    // Those at Emery Hall leave the walk along its wall open.
    const free=(a,b)=>!onWay(...front(u+s*a,b),.75),n=[0,1,2,3].filter(k=>free(2.75,.57+k*.42)).length;
    for(let k=0;k<n;k++)prism(trimSet,oblong(front,u+s*2.75-.05,u+s*2.75+.05,.5+k*.42,.64+k*.42),y-.3,y+2.95,'#7d2c28',false);
    if(n)solidPart(oblong(front,u+s*2.75-.1,u+s*2.75+.1,.45,.69+(n-1)*.42),y-.3,3);
    if(abs(u+s*6.6)>spot.l/2||![3.2,4.9,6.6].every(a=>free(a,1.4)))continue;
    const a=front(u+s*3.3,.9),b=front(u+s*6.5,.9),box=oblong(front,u+s*4.9-1.75,u+s*4.9+1.75,.35,1.45);prism(trimSet,box,y-.5,y+.6,'#c3bbac');solidPart(box,y-.5,1.6);clippedHedge(surface(chunkAt(...a),'door'),a,b,1.15,.42);
  }
  const g=group(campus,front(u,2.52)[0],0,front(u,2.52)[1],atan2(spot.nx,spot.nz));g.userData.base=0;sheetPlane(g,sheetFace(96,40,letter(number,'#3a2b27','#e6e0d2','Arial,sans-serif',32)),0,y+3.135,0,.86,.34);
}

// ---------- New Pembroke, Donlyn Lyndon, 1974: brick with panels of glazed red and blue brick round a small court
const glazedRed='#a12745',glazedBlue='#33426f',creamBrick='#dccba6';
const newPembroke=(own={})=>({f:3,H:3,base:.2,c:'#8b4738',t:'#c9c2b4',wt:'#3d3836',win:'two',pane:{two:{w:2,h:1.7,sill:.8}},bay:4,roof:'flat',par:1,parColor:'#8b4738',cor:'none',baseBand:0,cope:'#c4bcae',side:({l})=>l<6.4?{win:'slit',bay:2.6}:null,door:{kind:'glass',w:2.6,color:'#4b4a4c',canopy:false},...own});
// The top storey of the wall from a to b in glazed brick, from u0 to u1 along it.
function glazedStorey(hall,a,b,color,u0=0,u1=edgeFrame(a,b).l){
  const {set,trimSet,look,levels,reach}=hall,{at}=edgeFrame(a,b),l=u1-u0,A=at(u0,.06),B=at(u1,.06),i=levels.length-2,H=levels[i+1]-levels[i],n=max(1,round(l/look.bay));
  hallWall(set,A,B,levels[i],levels[i+1],color,1,{...paneOf('two',H,l/n,look.wt,look,look.pane.two),count:n},levels[i]);hallWall(set,A,B,levels[i+1],reach-.05,color,1);
  // An iron rail along the balcony over it.
  prism(trimSet,oblong(at,u0+.2,u1-.2,-.12,-.06),reach+.42,reach+.48,'#4c5a66');for(let u=u0+.2;u<=u1-.1;u+=(l-.4)/4)prism(trimSet,oblong(at,u-.03,u+.03,-.12,-.06),reach,reach+.42,'#4c5a66',false);
}
// The deep porch under a pavilion: shade behind it, a concrete lintel and one white column.
function deepPorch(hall,a,b){
  const {trimSet,floor,spot}=hall,{l,at}=edgeFrame(a,b),y=spot.y,m=(spot.x-a[0])*(b[0]-a[0])/l+(spot.z-a[1])*(b[1]-a[1])/l;
  wallPanel(trimSet,at(.6,0),at(l-.6,0),floor-.15,floor+2.62,'#4a2a22',.04);prism(trimSet,oblong(at,.45,l-.45,-.05,.16),floor+2.62,floor+2.92,'#c9c2b4');
  const u=m>l/2?l*.24:l*.76,[x,z]=at(u,.34);prism(trimSet,ringOf(x,z,.17,8),y-.3,floor+2.62,'#efebe0',false);prism(trimSet,oblong(at,u-.3,u+.3,0,.6),floor+2.62,floor+2.92,'#c9c2b4');solidPart(ringOf(x,z,.2,4,PI/4),y-.3,3);
  prism(trimSet,oblong(at,m>l/2?.6:l-2,m>l/2?2:l-.6,.05,.5),y-.2,y+.45,'#c9c2b4');
}
// A bay of glass that leans on the wall under a sloped roof of metal; those over the street stand on a white post.
function leanBay(hall,a,b,u,low,w=2.9,d=1.35,post){
  const {set,trimSet,name}=hall,{at}=edgeFrame(a,b),q=oblong(at,u-w/2,u+w/2,0,d),h=1.95,rise=1.15,P=(p,v,y)=>{const [x,z]=at(p,v);return [x,y,z]},L=u-w/2,R=u+w/2;
  prism(trimSet,q,low-(post?.25:.9),low,post?'#8f887b':'#8b4738');
  wallPanel(trimSet,at(L,d),at(R,d),low,low+h,'#2e3a4d',.01);for(const [f,t] of [[at(R,d),at(R,0)],[at(L,0),at(L,d)]])wallPanel(trimSet,f,t,low,low+h,'#2e3a4d',.01);
  for(const k of [0,1]){const m=L+w*(.28+k*.44);wallPanel(trimSet,at(m-w*.19,d),at(m+w*.19,d),low+.18,low+h-.16,k?'#e2b84c':'#7d98a6',.03)}
  skyTint.set('#2e3a4d');for(const [p,s] of [[L,-1],[R,1]])roofFace(trimSet,[P(p,0,low+h),P(p,d,low+h),P(p,0,low+h+rise)],skyTint);
  skyTint.set('#a3adb1');roofFace(trimSet,[P(L-.1,d+.15,low+h-.1),P(R+.1,d+.15,low+h-.1),P(R+.1,0,low+h+rise),P(L-.1,0,low+h+rise)],skyTint);
  skyTint.set('#7f8a8f');for(let p=L+.3;p<R;p+=.46)roofFace(trimSet,[P(p,d+.15,low+h-.07),P(p+.06,d+.15,low+h-.07),P(p+.06,0,low+h+rise+.03),P(p,0,low+h+rise+.03)],skyTint);
  if(post){const [x,z]=at(u,d-.35);prism(trimSet,ringOf(x,z,.13,8),elevation(x,z)-.3,low-.25,'#efebe0',false);solidPart(ringOf(x,z,.16,4,PI/4),elevation(x,z)-.3,low-elevation(x,z))}
  if(post)solidPart(q,low-.25,h+.25).underside=.01;else partWall(q,hall.wall.base,low+h,name);
}
// A tower a storey over the roof with two tall windows, or a lookout with an opening.
function roofTower(hall,at,w,d,h,c,look){
  const {set,trimSet,trim}=hall,{q,high}=roofBox(hall,{at,w,d,h,c,lid:'#c9c2b4'});
  const e=q.map((a,i)=>edgeFrame(a,q[(i+1)%q.length])).reduce((m,f)=>f.nx*look[0]+f.nz*look[1]>m.nx*look[0]+m.nz*look[1]?f:m);
  if(c===creamBrick)for(const s of [-1,1])wallPanel(trimSet,e.at(e.l/2+s*.75-.4,0),e.at(e.l/2+s*.75+.4,0),high-2.7,high-.5,'#262b31',.05);
  else{wallPanel(trimSet,e.at(e.l/2-1.1,0),e.at(e.l/2+1.1,0),high-1.6,high-.5,'#bfd6e2',.05);wallPanel(trimSet,e.at(e.l/2-1.1,0),e.at(e.l/2+1.1,0),high-1.28,high-1.2,'#4c5a66',.09)}
}
// The gate in the middle of the court: brick piers, a concrete beam and Alice Wingwall's white steel frames on top.
function wingwallGate(x,z){
  const y=elevation(x,z),at=axes(x,z),set=surface(chunkAt(x,z),'roof'),hall=hallSurface(x,z),white='#eceee8',bar=(a,b,c,d,w=.07)=>{
    // From a, b to c, d in the plane of the gate.
    const l=hypot(c-a,d-b),nu=-(d-b)/l*w,ny=(c-a)/l*w,P=(u,h,v)=>{const [X,Z]=at(u,v);return [X,y+h,Z]};skyTint.set(white);
    for(const v of [-w,w])roofFace(set,[P(a-nu,b-ny,v),P(c-nu,d-ny,v),P(c+nu,d+ny,v),P(a+nu,b+ny,v)],skyTint);for(const s of [-1,1])roofFace(set,[P(a+nu*s,b+ny*s,-w),P(c+nu*s,d+ny*s,-w),P(c+nu*s,d+ny*s,w),P(a+nu*s,b+ny*s,w)],skyTint);
  };
  for(const s of [-1,1]){
    const q=oblong(at,s*2.75-.65,s*2.75+.65,-.65,.65);eachEdge(q,(a,b)=>hallWall(hall,a,b,y-.5,y+3.9,'#8b4738',1));prism(set,widen(q,.08),y+3.9,y+4.15,'#c9c2b4');solidPart(q,y-.5,4.6);
    for(const u of [2.1,2.75,3.4])bar(s*u,4.15,s*u,8.2);bar(s*2.1,5.4,s*3.4,5.4);bar(s*2.1,6.8,s*3.4,6.8);bar(s*3.4,8.2,s*2.1,6.8);bar(s*2.1,5.4,s*1.15,5.4);bar(s*1.15,5.4,s*1.15,8.2);
  }
  prism(set,oblong(at,-2.2,2.2,-.42,.42),y+3.1,y+3.6,'#c9c2b4');skyTint.set('#a8a294');roofFace(set,oblong(at,-2.2,2.2,-.42,.42).map(([X,Z])=>[X,y+3.1,Z]),skyTint);
  bar(-3.4,8.2,3.4,8.2);bar(-1.15,6.8,0,8.2);bar(1.15,6.8,0,8.2);bar(-1.15,6.8,1.15,6.8);
  kept.push([x,z-3,2.4],[x,z+3,2.4]);
}
// A round bed inside a low ring of concrete.
function ringPlanter(x,z,r){
  const y=min(...ringOf(x,z,r,8).map(p=>elevation(...p))),top=elevation(x,z)+.5,set=surface(chunkAt(x,z),'roof'),green=surface(chunkAt(x,z),'door'),q=ringOf(x,z,r,16),i=ringOf(x,z,r-.35,16);
  prism(set,q,y-.3,top,'#c3bdb0',false);skyTint.set('#d3cdbf');eachEdge(q,(a,b,k)=>roofFace(set,[[a[0],top,a[1]],[b[0],top,b[1]],[i[(k+1)%16][0],top,i[(k+1)%16][1]],[i[k][0],top,i[k][1]]],skyTint));
  skyTint.set(barkTone);roofFace(set,i.map(([X,Z])=>[X,top-.08,Z]),skyTint);solidPart(ringOf(x,z,r,8),y-.3,top-y+.3);
  for(let k=0;k<9;k++){const a=k*2.4,d=r*(.25+.07*k);bush(green,x+sin(a)*d*.9,z+cos(a)*d*.9,1.1,1.5,k%2?'#4d7038':'#5d8240')}
}

// ---------- Perkins Hall, 1960, built as a dormitory of Bryant College
function perkinsFront(hall){
  const {trimSet,front,floor,spot}=hall,u=-spot.mid,at=(a,v)=>front(u+a,v);
  // A relief of a sower near the corner, and the name under it.
  wallPanel(trimSet,at(6.7,0),at(8.7,0),floor+.85,floor+3.45,'#a9a69a',.07);wallPanel(trimSet,at(6.78,0),at(8.62,0),floor+.93,floor+3.37,'#cfccc0',.09);
  const f=([a,b])=>{const [x,z]=at(7.7+a,.12);return [x,floor+2.05+b,z]},shape=(color,...parts)=>{skyTint.set(color);for(const p of parts)roofFace(trimSet,p.map(f),skyTint)};
  shape('#96938a',[[-.2,-.05],[.24,-.05],[.3,.62],[.12,.74],[-.14,.7],[-.24,.5]],[[-.2,-.02],[.02,-.02],[-.3,-.95],[-.5,-.95]],[[0,-.02],[.24,-.02],[.36,-.5],[.14,-.5]],[[.14,-.5],[.36,-.5],[.56,-.95],[.36,-.95]],[[-.1,.78],[.1,.78],[.14,1],[.02,1.1],[-.1,1.02]],[[.3,.6],[.62,.2],[.52,.08],[.2,.42]]);
  shape('#bab7ab',[[-.24,.48],[-.12,.6],[.24,.12],[.1,0]],[[-.52,.1],[.02,.02],[-.06,-.2],[-.4,-.18]]);
  hallSign(hall,['PERKINS HALL',u+7.7,.5,1.5,'#e8e4d8','#3f3a36',.36]);
}
