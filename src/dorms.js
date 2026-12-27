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
// ---------- Wriston Quad: the bays of one storey at the ends of its houses, after photographs of June 2023 and August 2026
// An outline without those bays, and the four corners of each, the outer two in the middle.
function lowBays(p){
  const q=pairsOf(p),n=q.length,turn=ringArea(q)>0?1:-1,out=new Set(),list=[],to=(i,j)=>[q[j%n][0]-q[i%n][0],q[j%n][1]-q[i%n][1]];
  for(let i=0;i<n;i++){
    const a=to(i,i+1),b=to(i+1,i+2),c=to(i+2,i+3),l=hypot(...a),m=hypot(...b),k=hypot(...c);
    if(l<1.2||l>2.3||k<1.2||k>2.3||m<5||m>8.9||a[0]*c[0]+a[1]*c[1]>-.9*l*k||(a[0]*b[1]-a[1]*b[0])*turn<0)continue;
    const e=[0,1,2,3].map(j=>q[(i+j)%n]);out.add((i+1)%n).add((i+2)%n);list.push({q:e,mid:[(e[0][0]+e[3][0])/2,(e[0][1]+e[3][1])/2]});
  }
  return {plan:q.filter((_,i)=>!out.has(i)).flat(),list};
}
function lowBay(hall,q){
  if(ringArea(q)<0)q=[...q].reverse();
  const {set,trimSet,floor,color}=hall,cream='#ddd6bb',metal='#c3c7c8',fine=trimSet.fine??trimSet,low=min(...q.map(a=>elevation(...a)))-.5,sill=floor+.35,eave=floor+2.85;
  for(let i=0;i<3;i++){
    const [a,b]=[q[i],q[i+1]],f=edgeFrame(a,b),n=i===1?max(4,2*round(f.l/2.8)):1,bay=f.l/n;
    hallWall(set,a,b,low,sill,color,1,null);hallWall(set,a,b,sill,eave,cream,0,{kind:'many',trim:'#efe9d6',bay,count:n,w:i===1?1.12:1.2,h:1.95,sill:.3,floor:2.5,tone:0});
    for(let k=0;k<n;k+=2){const u=(k+(n>1?1:.5))*bay,h=n>1?bay*.94:.78,m=round(h*2/.26),bar=(x,X,y,Y)=>wallPanel(fine,f.at(u+x,0),f.at(u+X,0),sill+y,sill+Y,'#2a2b2d',.12);
      for(const y of [.2,.36,.98,1.1])bar(-h,h,y,y+.045);for(let j=0;j<=m;j++){const x=-h+j*h*2/m;bar(x-.018,x+.018,.2,1.14)}}
  }
  moulding(trimSet,q,sill-.12,sill+.02,.08,cream);moulding(trimSet,q,eave-.28,eave,.24,cream);
  // Its roof of pale metal rises to the wall behind, hipped at both ends.
  const f=edgeFrame(q[1],q[2]),d=hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),P=(u,v,y)=>{const [x,z]=f.at(u,v);return [x,y,z]},o=.26,A=P(-o,o,eave),B=P(f.l+o,o,eave),C=P(f.l+o,-d,eave),D=P(-o,-d,eave),E=P(.7,-d+.02,eave+.95),F=P(f.l-.7,-d+.02,eave+.95);
  for(const t of [[B,A,E,F],[C,B,F],[A,D,E]])slopeFace(set,t,metal,wallKinds.seam);
  solidPart(q,low,eave+.3-low);
}
// Patriots Court: a square hut of brick with its corners cut off, holes in the brickwork under the eaves and a roof like a bell.
function patriotsKiosk(){
  const x=167.3,z=209.3,brick='#7d4b3f',set=hallSurface(x,z),trimSet=surface(chunkAt(x,z),'roof'),g=elevation(x,z),r=1.12,c=.36,top=g+3.05,ring=k=>[[-r+c,-r],[r-c,-r],[r,-r+c],[r,r-c],[r-c,r],[-r+c,r],[-r,r-c],[-r,-r+c]].map(([a,b])=>[x+a*k,z+b*k]),q=ring(1);
  prism(trimSet,ring(1.05),g-.4,g+.1,'#a59c8f');
  eachEdge(q,(a,b)=>{
    hallWall(set,a,b,g-.3,top,brick,1,null);const f=edgeFrame(a,b);if(f.l<1)return;
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){const u=f.l/2+(i-2)*.25;wallPanel(trimSet,f.at(u-.07,0),f.at(u+.07,0),g+2.12+j*.2,g+2.25+j*.2,'#241c1b',.015)}
    if(f.nx>.9)wallPanel(trimSet,f.at(f.l/2-.34,0),f.at(f.l/2+.34,0),g+1,g+1.95,'#6f7a72',.03);
  });
  moulding(trimSet,q,g+2,g+2.07,.03,'#6a3f35');moulding(trimSet,q,top-.02,top+.2,.2,'#d3cba6');
  for(const [k,K,y,Y] of [[1.2,.72,.2,.62],[.72,.42,.62,1.15],[.42,.14,1.15,1.95]]){const a=ring(k),b=ring(K);skyTint.set('#aeb1b2');a.forEach((s,i)=>{const j=(i+1)%8;roofFace(trimSet,[[s[0],top+y,s[1]],[a[j][0],top+y,a[j][1]],[b[j][0],top+Y,b[j][1]],[b[i][0],top+Y,b[i][1]]],skyTint)})}
  prism(trimSet,ring(.12),top+1.9,top+2.2,'#6d7073');solidPart(q,g-.4,top+1-g);kept.push([x,z,2.4]);
}
const sunwise=q=>ringArea(q)>0?q:[...q].reverse();

// ---------- Keeney Quadrangle, Thomas Mott Shaw, 1957
const keeneyBrick='#8a493a';
const keeney=(own={})=>({f:3,H:3.05,base:.55,c:keeneyBrick,t:'#e6dcc3',win:['barred','sash','sash'],pane:{sash:{w:1.3,h:1.95,sill:.75},barred:{w:1.45,h:2.05,sill:.7}},bay:2.75,cor:'plain',corDeep:.45,
  roof:'gable',pitch:.62,rc:'#918d85',gc:paleBrick,baseColor:paleBrick,baseWall:'brick',lowStorey:'barred',chim:[[-.4,0,3.3],[.4,0,3.3]],chimW:1.7,door:{kind:'surround',top:'arch',w:2.5,h:2.85,leaf:'#26282b'},...own});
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
// A lower wing from one hall to the next, h storeys over its floor, with canted dormers to the south.
function linkWing(hall,[x,z],[X,Z],half,floor,{n=2,stack}={}){
  const {set,trimSet,look,color,trim,wall,name}=hall,l=hypot(X-x,Z-z),at=axes(x,z,(X-x)/l,(Z-z)/l),q=oblong(at,0,l,-half,half),H=look.H,high=floor+n*H,pitch=.6,bays=round(l/look.bay);
  for(const s of [-1,1]){
    const [a,b]=s<0?[q[0],q[1]]:[q[2],q[3]],low=min(elevation(...a),elevation(...b)),y0=floor-(low<floor-2.6?H:0),pane=k=>({...paneOf(k,H,l/bays,trim,look,look.pane[k]),count:bays});
    hallWall(set,a,b,low-.6,y0,paleBrick,1);if(y0<floor)hallWall(set,a,b,y0,floor,paleBrick,1,pane('barred'),y0);
    hallWall(set,a,b,floor,floor+H,color,1,pane('barred'),floor);hallWall(set,a,b,floor+H,high,color,1,pane('sash'),floor+H);
  }
  moulding(trimSet,q,high-.72,high-.34,.07,trim);moulding(trimSet,q,high-.34,high+.02,look.corDeep,trim);
  wingRoof(set,at,[0,l,-half,half],high,pitch,{kind:'gable',keep:true,color:look.rc,gable:paleBrick,over:.45,foot:wall.base,gableWin:null});
  // Photographs from the air of March 2026: only the northern wings have dormers, five each, over the courts.
  if(z<215)for(let k=0;k<5;k++){
    const u=l*(.1+k*.2),s=X>x?1:-1,v=s*(half-1.6),[dx,dz]=at(u,v),[ex,ez]=at(u,v+s);dormer(set,trimSet,dx,dz,ex-dx,ez-dz,high+1.6*pitch-.3,{kind:'cant',w:2.7,h:1.35,back:1.7,wall:trim,trim,roof:look.rc});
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
const pembrokeWing=(own={})=>({f:3,H:[3.9,3.3,3.1],base:.45,c:'#8b4838',t:dormStone,win:['blindarch','sash','sash'],pane:{blindarch:{w:1.45,h:3.4,sill:.1},sash:{w:1.25,h:2,sill:.7}},bay:3.1,cor:'mod',corDeep:.6,roof:'hip',pitch:.72,rc:'#6d7078',
  belt:[1,2],beltColor:'#793b2d',dorm:{gap:2.95,kind:'hip',w:1.75,h:1.6,back:.4,roof:'#66757a'},chim:[[-.2,0,3.4],[.22,0,3.4]],chimW:1.9,...own});
// The dormer with a round head over the pediment, and stone up both edges of the pavilion.
function pembrokeFront(hall){
  const {trimSet,front,floor,top}=hall;frontDormer(hall,{up:1.9,back:2.6,kind:hall.name==='Metcalf Hall'?'arch':'hip',w:1.9,h:1.7});
  for(const s of [-1,1])wallPanel(trimSet,front(s>0?2.5:-3.2,.5),front(s>0?3.2:-2.5,.5),floor,top-.72,dormStone,.03);
}
// The walks along both halls are terraces: a brick wall with a railing on the side of the green, open where the steps are.
function terraceEdge(line,side,top){
  for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/3)),P=k=>[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)];
    for(let k=0;k<n;k++){
      const p=P(k),q=P(k+1),f=axes(p[0],p[1],(q[0]-p[0])*n/l,(q[1]-p[1])*n/l),L=l/n,Y=([x,z])=>top??elevation(x+side,z)-.08,ya=Y(p),yb=Y(q),low=min(elevation(...p),elevation(...q))-.5,set=hallSurface(p[0],p[1]),trim=surface(chunkAt(p[0],p[1]),'roof');
      for(const s of [-1,1]){
        const [A,B]=s<0?[f(0,-.16),f(L,-.16)]:[f(L,.16),f(0,.16)],[y,Y1]=s<0?[ya,yb]:[yb,ya];
        hallFace(set,[[B[0],low,B[1],L,0],[A[0],low,A[1],0,0],[A[0],y,A[1],0,y-low],[B[0],Y1,B[1],L,Y1-low]],'#8b4838',1);
      }
      const C=(u,v,y)=>{const [x,z]=f(u,v);return [x,y,z]};skyTint.set('#cbc0ab');
      roofFace(trim,[C(0,-.22,ya+.12),C(L,-.22,yb+.12),C(L,.22,yb+.12),C(0,.22,ya+.12)],skyTint);
      for(const s of [-.22,.22])roofFace(trim,[C(0,s,ya),C(L,s,yb),C(L,s,yb+.12),C(0,s,ya+.12)],skyTint);
      if(!k&&!i||k===n-1&&i===line.length-2)for(const [u,y] of [...(!k&&!i?[[0,ya]]:[]),...(k===n-1&&i===line.length-2?[[L,yb]]:[])]){prism(trim,oblong(f,u-.2,u+.2,-.2,.2),low,y,'#8b4838',false);prism(trim,oblong(f,u-.26,u+.26,-.26,.26),y,y+.2,'#cbc0ab')}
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
  andrewsTerrace(hall);for(const s of [-1,1])wallLantern(hall,s*1.72,2.1);
  pembrokeTerraces();
}
// The terraces along Miller and Metcalf Halls, photographed in 2023 and from the air in 2025 and 2026: brick walls with a stone cap and
// an iron railing, also along the ramps. At Miller Hall tables and red chairs stand on it.
function pembrokeTerraces(){
  const miller=7.12,metcalf=7.43;
  terraceEdge([[116.85,-448.3],[116.85,-439.7]],0,miller);terraceEdge([[116.85,-435.1],[116.85,-426.25]],0,miller);terraceEdge([[116.85,-426.25],[118.8,-426.25]],0,miller);
  terraceEdge([[115.15,-450.45],[116.9,-450.45]],0,miller);terraceEdge([[115.15,-439.5],[115.15,-450.35]],.5);
  terraceEdge([[92.2,-450.4],[92.2,-439.6]],0,metcalf);terraceEdge([[92.2,-435.6],[92.2,-426.7]],0,metcalf);terraceEdge([[90.3,-424.85],[93.67,-424.85]],0,metcalf);terraceEdge([[93.67,-434.3],[93.67,-424.95]],-.5);
  for(const [k,x,z] of [['stand',117.7,-423.6],['stand2',117.7,-420.4]])furnish(k,x,z,PI/2);
  for(const x of [80.3,83.8,86.6])furnish('hoopline',x,-365.9,0);
  for(const [x,z,red] of [[118.3,-428.6,1],[118.3,-432.4,1],[89.9,-443.5,0]]){furnish('irontable',x,z,.3);for(const a of [.2,PI+.2])furnish('ironchair',x+sin(a)*1.1,z+cos(a)*1.1,a+PI,red?{dye:'#b3262c'}:{})}
}

// ---------- The Pembroke Quadrangle, 1960 and 1963: brick between bands of concrete, windows in pairs over grey panels
const brownRoof={hut:'#8a7762',rc:'#8f7c66'},morrissHuts=[[162.1,169.9,-410.6,-403.1,3.2],[156.8,161.4,-410,-403.2,2],[173.3,175.5,-410.5,-408.6,.9],[170.6,171.4,-407.9,-405.4,.7],[179,179.8,-407.9,-405.4,.7]];
const pembrokeQuad=(number,house,own={})=>({hut:'#a19e96',rc:'#b3b1a9',f:5,H:[3.2,3,3,3,3],base:.1,c:'#8c4a3b',t:'#ded6c6',ts:['#6d2f29'],win:['pair','stacked','stacked'],pane:{stacked:{w:2.3,h:2.74,sill:.13},pair:{w:2.7,h:2.8,sill:.12}},bay:4.7,roof:'flat',par:.7,parColor:'#cbc1b0',cor:'none',baseBand:0,
  belt:[1,2,3,4,5],beltColor:'#d6cdbd',extra:h=>{quadPosts(h);pembrokeSlab(h,house);pembrokeCanopy(h,number);doorsBy(h,h.look.doors||[],quadDoor)},door:{kind:'glass',w:3.4,color:'#7d2c28',canopy:false},...own});
function pembrokeSlab(hall,house){
  const {q,trimSet,floor,top}=hall;
  // Posts of concrete at the corners.
  q.forEach((b,i)=>{const a=q[(i+q.length-1)%q.length],c=q[(i+1)%q.length];if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])<4)return;const f=edgeFrame(a,b).at,l=edgeFrame(a,b).l;prism(trimSet,oblong(f,l-.4,l+.12,-.4,.12),floor-.3,top+.5,'#d6cdbd',false)});
  // The huts on the roof, [x, X, z, Z, height]; one that is `open` is only a screen round machines (aerials of April 2025 and March 2026).
  const c=hall.look.hut;for(const [x,X,z,Z,h,open] of house){
    const at=[(x+X)/2,(z+Z)/2],w=X-x,d=Z-z,y=hall.reach;if(!open){if(h>1)roofBox(hall,{at,w,d,h,c,wall:'seam',rc:hall.look.rc,lid:'#b5ab9b'});else prism(trimSet,oblong(axes(...at,1,0),-w/2,w/2,-d/2,d/2),y-.2,y+h,c);continue}
    const f=axes(...at,1,0),box=(a,b,k,l,t,tint)=>prism(trimSet,oblong(f,a,b,k,l),y-.2,y+t,tint);for(const s of [-1,1]){box(s>0?w/2-.18:-w/2,s>0?w/2:.18-w/2,-d/2,d/2,h,c);box(-w/2,w/2,s>0?d/2-.18:-d/2,s>0?d/2:.18-d/2,h,c)}
    box(-1.4,.9,-1.6,.6,h*.7,'#8d8a83');box(-.9,1.5,1.3,2.5,h*.55,'#e3e3de');partWall(oblong(f,-w/2,w/2,-d/2,d/2),hall.wall.base,y+h*.7,hall.name);
  }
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
// The gate in the middle of the court: brick piers, a concrete beam and Alice Wingwall's white steel frames on top. A second pair of
// piers stands 3.7 m behind, with beams between, and the way goes on between brick walls (aerials of 2024, 2025 and 2026).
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
  const back=3.7,end=9.3,cap='#c9c2b4';
  for(const s of [-1,1]){
    const q=oblong(at,s*2.55-.85,s*2.55+.85,back-.25,back+.25);eachEdge(q,(a,b)=>hallWall(hall,a,b,y-.5,y+3.9,'#8b4738',1));prism(set,widen(q,.06),y+3.9,y+4.15,cap);solidPart(q,y-.5,4.6);
    const w=oblong(at,s*3.18-.22,s*3.18+.22,.6,end);eachEdge(w,(a,b)=>hallWall(hall,a,b,y-.6,y+2.9,'#8b4738',1));prism(set,widen(w,.06),y+2.9,y+3.08,cap);solidPart(w,y-.6,3.68);
    prism(set,oblong(at,s*1.55-.08,s*1.55+.08,-.1,back+.12),y+8.05,y+8.25,white);prism(set,oblong(at,s*1.78-.08,s*1.78+.08,back-.08,back+.08),y+4.15,y+8.05,white);
    // A bench of slats along either wall.
    const k=s<0?[-2.94,-2.42]:[2.42,2.94];prism(set,oblong(at,...k,s<0?6.1:4.5,s<0?9:8.4),y-.1,y+.36,cap);prism(set,oblong(at,k[0]+.04,k[1]-.04,s<0?6.2:4.6,s<0?8.9:8.3),y+.36,y+.45,'#8b979c');solidPart(oblong(at,...k,s<0?6.1:4.5,s<0?9:8.4),y-.1,.55);
  }
  prism(set,oblong(at,-1.7,1.7,back-.22,back+.22),y+3.1,y+3.6,cap);prism(set,oblong(at,-2.1,2.1,back-.1,back+.1),y+8.05,y+8.25,white);
  const bed=oblong(at,-2.94,-1.75,4.05,5.8);prism(set,bed,y-.1,y+.4,cap);solidPart(bed,y-.1,.5);bush(surface(chunkAt(x,z),'door'),...at(-2.35,4.9),1,1.1,'#5a713e',penRandom(77));
  kept.push([x,z-3,2.4],[x,z+3,2.4],[x,z+8,2.6]);
}
// The floor of brick at the gate, the bed with a big clipped shrub south of it, and the tables at the corner of Thayer Street,
// after the state's aerial photographs of 2025 and 2026.
function newPembrokeCourt(){
  drape([200.6,-449.2,207.3,-449.2,207.3,-439.3,200.6,-439.3],'walk',null,.058);for(const z of [-444.9,-443.1])drape([200.9,z-.14,207,z-.14,207,z+.14,200.9,z+.14],'street','#c9c2b4',.066);drape([204.6,-437.6,207.6,-438.6,210.1,-436,210.1,-431.8,205.2,-431.8],'street',barkTone,.04);
  const r=penRandom(302),set=surface(chunkAt(207,-435),'door');bush(set,206.6,-434.9,1.8,1.7,'#476a37',r);for(const [x,z,k] of [[208.9,-433.4,1],[208.6,-435.8,.9],[206.4,-432.6,.8]])bush(set,x,z,k,1.1,'#5d6f3a',r);
  kept.push([207.4,-435,2.6]);for(const x of [216.9,219.8,222.7]){furnish('steeltable',x,-416.6);kept.push([x,-416.6,1.4])}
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
// Hegeman Hall: slate roofs cut off by a white deck between balustrades, small dormers in rows, and tall chimneys in pairs that a
// parapet of brick joins at each gable. The wings on the court and on George Street are a storey higher than the parts that link them
// (aerials of April 2025 and March 2026, photographs of August 2026).
function hegemanHall(hall){
  const {set,trimSet,look,top,color,trim,wall,q}=hall,fine=trimSet.fine??trimSet,up=3.1,pitch=1.15,slate=look.rc,band='#6f3a2e',pane=(kind,o)=>({kind,trim,tone:0,...o}),high=top+up;
  const at=(a,b)=>{const f=edgeFrame(a,b);return {...f,P:(u,v,y)=>{const [x,z]=f.at(u,-v);return [x,y,z]}}};
  // A roof over the strip w deep behind the eave from a to b. Dormers and boxes stand at so many metres along it.
  const cover=(a,b,w,y,{ends=[],near=[],far=[],boxes=[]})=>{
    const f=at(a,b),{l,P}=f,flat=w/2-1.95,rise=flat*pitch,o=.38,deck=y+rise,U0=ends[0]?-.22:0,U1=l+(ends[1]?.22:0),put=(u,v)=>f.at(u,-v);
    slopeFace(set,[P(U1,-o,y-o*pitch),P(U0,-o,y-o*pitch),P(U0,flat,deck),P(U1,flat,deck)],slate,wallKinds.slate);
    slopeFace(set,[P(U0,w+o,y-o*pitch),P(U1,w+o,y-o*pitch),P(U1,w-flat,deck),P(U0,w-flat,deck)],slate,wallKinds.slate);
    capRoof(set,[put(0,flat),put(l,flat),put(l,w-flat),put(0,w-flat)],deck+.02,'#e6e4dc');
    for(const v of [flat,w-flat]){prism(trimSet,oblong(put,ends[0]?.5:0,ends[1]?l-.5:l,v-.14,v+.14),deck-.25,deck+.16,trim);railings(trimSet,[put(ends[0]?.6:0,v),put(ends[1]?l-.6:l,v)],deck+.16,.72,trim,.6,3.2)}
    for(const v of [0,w])prism(trimSet,oblong(put,0,l,...(v?[w,w+.3]:[-.3,0])),y-.42,y-.1,trim);
    for(const [k,u,s] of [[0,0,-1],[1,l,1]])if(ends[k]){
      // The gable, its raked boards, and the two chimneys with the parapet between.
      const g=[P(u,s<0?0:w,y),P(u,s<0?w:0,y),P(u,s<0?w-flat:flat,deck),P(u,s<0?flat:w-flat,deck)],A=g[0],B=g[1],L=hypot(B[0]-A[0],B[2]-A[2]);
      hallFace(set,g.map(([x,h,z])=>[x,h,z,((x-A[0])*(B[0]-A[0])+(z-A[2])*(B[2]-A[2]))/L,h-y]),color,wallKinds.brick,pane('sash',{bay:L/2,w:1.15/(L/2),floor:rise+2,sill:.7/(rise+2),h:1.75/(rise+2),seed:5}));
      skyTint.set(trim);for(const [e,i] of [[-o,flat],[w+o,w-flat]]){const p=[P(u+s*.2,e,y-o*pitch-.34),P(u+s*.2,i,deck-.34),P(u+s*.2,i,deck),P(u+s*.2,e,y-o*pitch)];roofFace(trimSet,(s<0)===(e<0)?p:p.reverse(),skyTint)}
      const c=u-s*.42,edge=[put(c-.38,flat+.2),put(c+.38,flat+.2),put(c+.38,w-flat-.2),put(c-.38,w-flat-.2)];
      eachEdge(edge,(a,b)=>hallWall(set,a,b,deck-1,deck+1.05,color,1));prism(trimSet,edge,deck+1.05,deck+1.2,'#a89c8a');
      for(const v of [flat,w-flat]){const [x,z]=put(c,v);chimney(set,trimSet,x,z,f.nx,f.nz,deck-1.4,deck+2.3,1.35,.86,color)}
    }
    const row=(list,s)=>{for(const u of list){const [x,z]=put(u,s?w-1:1);dormer(set,trimSet,x,z,s?-f.nx:f.nx,s?-f.nz:f.nz,y+pitch-.2,{w:1.25,h:1.35,back:1.4,kind:'hip',wall:trim,roof:slate,win:'sash',trim})}};row(near,0);row(far,1);
    for(const [u,k,h,c] of boxes)prism(trimSet,oblong(put,u-k,u+k,w/2-k,w/2+k),deck,deck+h,c);
    const foot=withinPlan(oblong(put,0,l,0,w),q),low=wall.base,body=partWall(foot,low,y+rise*.6,''),[cx,cz]=put(l/2,w/2);
    body.roof={x:cx-body.x,z:cz-body.z,ux:f.ux,uz:f.uz,half:w/2,span:l/2,hipped:0,h:y-low,rise:w/2*pitch,lid:rise+.02};body.placed=true;body.map=false;
    return {put,deck,w};
  };
  // The second storey, over a band of brick, with straight-headed windows; `plain` where a lower roof meets it.
  const storey=(a,b,plain)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,top,high,color,1,plain?null:pane('sash',{bay:3.2,count:max(1,round(l/3.2)),w:1.2,h:1.9,sill:.62,floor:up}));if(!plain)prism(trimSet,oblong((u,v)=>edgeFrame(a,b).at(u,v),0,l,0,.07),top-.12,top+.12,band)};
  const [,,,,,,,ne,se,s0,s1,s2,s3,s4,sw]=q,nw=q[0],steps=(from,gap,n)=>Array.from({length:n},(_,k)=>from+gap*k);
  storey(ne,se);storey(sw,nw);storey(nw,ne,true);storey(se,sw,true);
  storey(s0,s1);storey(s1,s2);storey(s2,s3);storey(s3,s4);storey(s4,s0,true);
  const skylight='#d9dde0',grey='#8d8c86';
  cover(ne,se,11.4,high,{ends:[1,1],near:steps(4.6,2.32,8),far:steps(4.6,2.32,8),boxes:[[7,1.35,.45,'#efede6'],[7,.7,.62,skylight],[16.4,.42,.7,grey],[19.6,1.35,.45,'#efede6'],[19.6,.7,.62,skylight]]});
  cover(s4,s1,12.5,high,{ends:[1,1],near:[1.9,...steps(12.8,2.36,8)],far:steps(4.6,2.42,11),boxes:[[7.3,1.3,.45,'#efede6'],[7.3,.7,.62,skylight],[10.6,.42,.7,grey],[26,1.3,.45,'#efede6'],[26,.7,.62,skylight]]});
  const n=cover(q[3],q[4],11.5,top,{ends:[1,1],near:steps(4.7,2.75,5),far:[4.2],boxes:[[6.6,.42,.7,grey],[9.9,.45,.9,'#dcdad2']]});
  cover([199.62,35.6],ne,11.4,top,{});cover(se,[200.12,75],11.4,top,{near:[3.6],far:[3.6]});
  // A pyramid of glass over the stairs of the north wing.
  const g=n.w/2,o=[[11.5,g-1.7],[14.9,g-1.7],[14.9,g+1.7],[11.5,g+1.7]],peak=n.put(13.2,g);prism(trimSet,o.map(c=>n.put(...c)),n.deck,n.deck+.4,'#e2e4e0');
  o.forEach((c,i)=>{const [x,z]=n.put(...c),[X,Z]=n.put(...o[(i+1)%4]);skyTint.set(i%2?'#6f8f94':'#86a5a6');roofFace(trimSet,[[x,n.deck+.4,z],[X,n.deck+.4,Z],[peak[0],n.deck+1.5,peak[1]]],skyTint)});
  // Iron before the lower sashes of the ground floor, and white doorways at the level of the court.
  const doors=[[ne,se,[200,53.2],'D'],[ne,se,[200.1,62.7],'C'],[s0,s1,[215.48,73.3],'A']];
  eachEdge(q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<2.4)return;const f=edgeFrame(a,b),m=max(1,round(l/3.2));
    for(let k=0;k<m;k++){const u=(k+.5)*l/m,[x,z]=f.at(u,0);if(doors.some(([,,d])=>hypot(d[0]-x,d[1]-z)<1.8))continue;for(const y of [.72,1.62])wallPanel(fine,f.at(u-.68,0),f.at(u+.68,0),hall.floor+y,hall.floor+y+.05,'#25272b',.16);for(let i=-3;i<=3;i++)wallPanel(fine,f.at(u+i*.2-.017,0),f.at(u+i*.2+.017,0),hall.floor+.66,hall.floor+1.76,'#25272b',.17)}
  });
  for(const [a,b,p,name] of doors){
    const f=edgeFrame(a,b),u=(p[0]-a[0])*f.ux+(p[1]-a[1])*f.uz,[x,z]=f.at(u,.6),y=elevation(x,z)+.32,spot=doorOn(hall,[a,b],u,{kind:'fan',w:2.3,leaf:'#26302e',floor:y,color:'#f0ead9',step:'#a39f97'});
    hallWall(set,f.at(u-.85,.04),f.at(u+.85,.04),hall.floor+.4,hall.floor+3.35,color,1); // no window over the door
    archPanel(trimSet,(k,v)=>f.at(u+k,v),0,.11,.98,y+2.34,y+3.18,'#f0ead9');wallLetters(f.at,u,y+2.36,'HEGEMAN - '+name,1.3,.17,'#3a3a38','#f0ead9',.14);if(name==='D')hall.porch=spot;
  }
}
