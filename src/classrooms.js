// Parts of the halls that hold classes, drawn after photographs of each. They go into the building's own surfaces, like
// those in showpieces.js. Metres and map places.
// The frame of a wall that runs from a to b: u metres along it from a, v out of it.
const faceOf=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),f=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);return {l,at:(u,v=0)=>f(u,-v)}};
// The walls of a building that pass a test, each with its frame.
const wallsLike=(hall,test)=>{const o=[];eachEdge(hall.q,(a,b)=>{const f=faceOf(a,b),nx=(b[1]-a[1])/f.l,nz=(a[0]-b[0])/f.l;if(test(f.l,nx,nz,a,b))o.push({...f,a,b,nx,nz})});return o};
// A stretch of wall from u0 to u1 with windows of its own.
// `n` in a row, `rows` of them; without a size they fill it.
function wallPatch(hall,at,u0,u1,low,high,{win,n=1,rows=1,w,h,sill=.3,c,wall,t,v=.05,tone=0}){
  const floor=(high-low)/rows;hallWall(hall.set,at(u0,v),at(u1,v),low,high,c||hall.color,wall?wallKinds[wall]:hall.kind,win?{kind:win,trim:t||hall.look.wt||hall.trim,bay:(u1-u0)/n,count:n,w:w??(u1-u0)/n,h:h??floor,sill:h?sill:0,floor,tone}:null,low);
}
// Raised or cut letters on a wall, `h` high, on its own colour.
function wallLetters(at,u,y,text,w,h,ink,paper,v=.08,font='Georgia,serif'){
  const [x,z]=at(u,v),[X,Z]=at(u,v+1),g=group(campus,x,0,z,atan2(X-x,Z-z));g.userData.base=0;
  sheetPlane(g,sheetFace(min(900,round(w/h*56)),56,letter(text,ink,paper,font,40)),0,y,0,w,h);
}
// A doorway u metres along the wall from a to b, of the kinds in `porchParts`.
function doorOn(hall,[a,b],u,o){
  const {l,at}=faceOf(a,b),[x,z]=at(u),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,nx=uz,nz=-ux,y=max(elevation(x+nx*.1,z+nz*.1),elevation(x+nx,z+nz));
  const spot={x,z,ux,uz,nx,nz,l,mid:l/2-u,y,floor:o.floor??hall.floor};raisePorch(hall.set,hall.trimSet,spot,{color:hall.trim,roof:hall.look.rc,...o});kept.push([x+nx*2,z+nz*2,2]);return spot;
}
// A gable that stands above the roof behind it under a stone coping, with a round shaft at either corner if asked.
function copedGable(hall,at,{w,rise,y=hall.top,out=0,deep=6,c,t,win,ww,wh,sill=.8,shaft,low=y-2}){
  const {set,trimSet,look,wall}=hall,k=w/2,face=c||hall.color,stone=t||hall.trim,P=(u,h,v)=>{const [x,z]=at(u,v);return [x,h,z]};
  hallFace(set,[P(k,y,out),P(-k,y,out),P(0,y+rise,out)].map((p,i)=>[...p,[w,0,k][i],i>1?rise:0]),face,hall.kind,win?{kind:win,trim:look.wt||hall.trim,bay:w,w:ww/w,floor:rise,sill:sill/rise,h:wh/rise,seed:5}:null);
  const a=out+.12,b=out-.42;skyTint.set(stone);
  for(const s of [-1,1]){
    const E=s*(k+.12),H=.42;
    roofFace(trimSet,[P(E,y-.06,a),P(0,y+rise,a),P(0,y+rise+H,a),P(E,y+H,a)],skyTint);roofFace(trimSet,[P(E,y+H,a),P(0,y+rise+H,a),P(0,y+rise+H,b),P(E,y+H,b)],skyTint);
    roofFace(trimSet,[P(E,y-.06,b),P(0,y,b),P(0,y+rise+H,b),P(E,y+H,b)],skyTint);
    if(shaft){const [x,z]=at(s*k,out-.1);lathe(trimSet,x,z,[[.42,low],[.42,y+.1],[.56,y+.25],[.56,y+.95],[.42,y+1.05],[0,y+1.75]],8,[stone])}
    else prism(trimSet,oblong(at,E-.3,E+.3,b,a+.1),y-.45,y+.62,stone);
  }
  prism(trimSet,oblong(at,-.26,.26,b,a+.04),y+rise,y+rise+.95,stone);
  wingRoof(set,(u,v)=>at(v,-u),[-out+.3,deep,-k+.05,k-.05],y,(rise-.25)/k,{kind:'gable',keep:true,color:look.rc,slate:wallKinds[look.rw||'slate'],gable:face,gableKind:hall.kind,over:.02,foot:wall.base,plan:hall.q,gableWin:null});
}
// Dormers along the eaves of a wall.
function dormerRow({set,trimSet,top,look,trim},{l,at},n,o){
  for(let i=0;i<n;i++){const u=(i+.5)*l/n,[x,z]=at(u,-(o.in||.5)),[X,Z]=at(u,1-(o.in||.5));dormer(set,trimSet,x,z,X-x,Z-z,top+(o.up||0),{roof:look.rc,trim,...o})}
}
// A roof that leans against a taller part: from x0 to x1, low along z0 and `rise` higher along z1.
function leanTo(hall,[x0,x1,z0,z1],y,rise,color,kind='seam'){
  const {set,wall,name}=hall,pts=[[x0,y,z0],[x1,y,z0],[x1,y+rise,z1],[x0,y+rise,z1]];
  slopeFace(set,z1>z0?pts:[pts[1],pts[0],pts[3],pts[2]],color,wallKinds[kind]);skyTint.set(color).multiplyScalar(.8);
  for(const x of [x0,x1])roofFace(hall.trimSet,[[x,y-.2,z0],[x,y-.2,z1],[x,y+rise,z1],[x,y,z0]],skyTint);
  // In steps, for landing on.
  const n=Math.ceil(rise/1.3),at=axes(0,0);for(let i=0;i<n;i++){const a=lerp(z0,z1,i/n),b=lerp(z0,z1,(i+1)/n);skyWall(oblong(at,x0,x1,min(a,b),max(a,b)),wall.base,y+rise*(i+.5)/n,name)}
}

// Friedman Hall (Wilson Hall until 2023): two gables between round shafts, a deep arch, and a clock on a red roof.
function friedmanHall(hall){
  const {set,trimSet,front,levels,top,floor,spot,look}=hall,stone='#b98d54',P=(u,y,v)=>{const [x,z]=front(u,v);return [x,y,z]};
  const bay=(at,o={})=>{
    pavilion(hall,at,{w:7.2,d:.8,count:2,win:['many','two'],pane:{many:{w:1.7,h:3.1,sill:.6},two:{w:1.5,h:2.6,sill:.45}},...o},{y:spot.y-3,eaveAt:top,cornice:false});
    copedGable(hall,at,{w:7.2,rise:4.1,out:.8,deep:5.5,t:stone,shaft:true,low:levels[1]+.9,win:'slit',ww:.7,wh:1.5,sill:.7});
  };
  for(const u of [-8.9,8.9])bay((a,v)=>front(u+a,v));
  for(const f of wallsLike(hall,(l,nx,nz)=>l>13&&l<14&&abs(nz)>.7))bay((a,v)=>f.at(f.l/2+a,v));
  // Between them a pale band for the name, and three narrow windows.
  wallPanel(trimSet,front(-3,0),front(3,0),levels[1]+.08,levels[1]+.62,'#dccfb4',.06);
  wallPatch(hall,front,-2.5,2.5,levels[1]+.75,top-.5,{win:'one',n:3,w:1,h:2.3,sill:.12});
  const ring=(r,turn=0)=>Array.from({length:6},(_,i)=>{const a=PI/6+i*PI/3;return front(sin(a)*r,-2.2+cos(a)*r)}),y=top+1.4,green='#86a48f';
  prism(trimSet,ring(1.35),y,y+2.5,green);taper(trimSet,ring(1.9),y+2.5,y+4,.02,look.rc);
  skyTint.set('#f3ead2');roofFace(trimSet,Array.from({length:12},(_,i)=>P(sin(i*TAU/12)*.78,y+1.4+cos(i*TAU/12)*.78,-.97)),skyTint);
  skyTint.set('#2c2a2a');for(const [s,c] of [[.4,.3],[-.1,.62]]){const d=.05;roofFace(trimSet,[P(-c*d*2,y+1.4+s*d*2,-.94),P(c*d*2,y+1.4-s*d*2,-.94),P(s+c*d,y+1.4+c-s*d,-.94),P(s-c*d,y+1.4+c+s*d,-.94)],skyTint)}
  // Smaller gables along the wing behind.
  for(const f of wallsLike(hall,(l,nx,nz,a,b)=>l>17&&abs(nz)>.7))dormerRow(hall,f,4,{w:2.2,h:2.3,back:2.6,up:-.35,in:.35,kind:'gable',wall:stone,win:'two',trim:look.wt});
}
// Barus & Holley: seven storeys behind a deep concrete grid, brick ends, a stair tower, and low parts to either side.
function barusHolley(hall){
  const {trimSet,levels,top,reach,floor}=hall,concrete='#a59f90',brick='#7d4d3b';
  for(const {l,at,nz} of wallsLike(hall,(l,nx,nz)=>l>20&&abs(nz)>.7)){
    const n=11,bay=l/n,low=nz>0?1:2;
    for(let k=0;k<=n;k++){
      prism(trimSet,oblong(at,k*bay-.2,k*bay+.2,-.05,.9),levels[low]-.35,top+.55,concrete);
      if(low===1&&k%2<1){const y=elevation(...at(k*bay,.6))-.4;prism(trimSet,oblong(at,k*bay-.3,k*bay+.3,.1,.8),y,levels[1]-.3,concrete);solidPart(oblong(at,k*bay-.3,k*bay+.3,0,.8),y,levels[1]-y)}
      if(k<n)for(let i=low;i<levels.length-1;i++)wallPanel(trimSet,at((k+.33)*bay,0),at((k+1)*bay-.18,0),levels[i]+.2,levels[i+1]-.2,'#efebe0',.12);
    }
    for(let i=low;i<levels.length;i++)prism(trimSet,oblong(at,-.2,l+.2,-.05,.85),levels[i]-.2,levels[i]+.2,concrete);
  }
  // The stair tower at the west end, the labs behind and the lecture hall in front.
  const tower=[[422.6,10],[427.2,9.8],[427.9,29.3],[424,29.5]];
  lowWing(hall,{q:tower,h:reach-floor+3.4,c:brick,wall:'brick',win:null,lid:'#b7b0a2'});
  lowWing(hall,{q:[[411.9,-18.7],[436.6,-19.6],[436.3,-26.6],[439.8,-26.7],[439.6,-35.4],[472.1,-36.5],[473.3,1.5],[426.7,3.3],[426.8,6.2],[412.9,6.7]],h:8,n:2,c:brick,wall:'brick',win:'ribbon',bay:4.2,t:'#d9d3c6',lid:'#b7b0a2',rc:'#a29d92'});
  const hallQ=[[442.4,36],[474.7,34.7],[475,42.1],[442.6,43.4]],face=faceOf(hallQ[2],hallQ[3]);
  lowWing(hall,{q:hallQ,h:3.7,c:brick,wall:'brick',win:null,lid:'#3c3a3a',rc:'#a29d92'});
  for(const u of [4,7.4,10.8])wallPanel(trimSet,face.at(u,0),face.at(u+.5,0),floor+.3,floor+3.3,'#26303a',.05);
  wallLetters(face.at,face.l-7.4,floor+2.5,'BARUS AND HOLLEY BUILDING',9.4,.5,'#d8c096','#87594a',.07,'Arial,sans-serif');
  fluePipes(hall,[[446,20],[448.2,21],[447,23]],3.4);roofBox(hall,{at:[452,14],w:30,d:14,h:3.4,c:'#c9c5ba',wall:'seam'});
  hall.porch=doorOn(hall,[[442.3,36.1],[428.1,36.6]],7,{kind:'glass',w:8,h:3.1,canopy:false,color:'#3d3f42'});
}
// MacMillan Hall: a wide gable with a stack in it, an oriel of glass, and a metal porch on the corner by The Walk.
function macmillanHall(hall){
  const {set,trimSet,front,top,floor,look,wall,levels,name}=hall,metal='#99a096',pale='#d5dad5',brick=hall.color,at=axes(0,0),pipe='#838b84';
  const glass=(q,low,high,n,bay=1.5)=>{eachEdge(q,(a,b)=>hallWall(set,a,b,low,high,metal,0,{...paneOf('curtain',(high-low)/n,bay,pale,{tone:1},{}),count:max(1,round(hypot(b[0]-a[0],b[1]-a[1])/bay))},low))};
  // The gabled block along Thayer Street, with a small shield under its stack.
  wingRoof(set,(u,v)=>at(-v,u),[9.6,59,-261,-242.7],top,.72,{kind:'gable',keep:true,color:'#7f8a86',gable:brick,gableKind:1,over:.1,foot:wall.base,plan:hall.q,gableWin:null});
  const n=faceOf([242.8,9.5],[261,9.5]).at,rise=9.15*.72;
  chimney(set,trimSet,250.6,9.75,1,0,top+rise-3.2,top+rise+3.6,3,1.5,'#8f4a3a','#6d6660');
  wallPanel(trimSet,n(12,0),n(13.2,0),top+1,top+2.3,'#d8cfbd',.07);
  for(const y of [levels[1],top])wallPanel(trimSet,n(0,0),n(18.2,0),y-.12,y+.12,'#cfc6b4',.05);
  // The oriel hangs over the way in.
  const o=oblong(at,255.2,260,7.7,9.6);glass(o,floor+4.6,top-.2,5,1.2);prism(trimSet,oblong(at,255,260.2,7.5,9.6),top-.2,top+.15,metal);prism(trimSet,oblong(at,255,260.2,7.5,9.6),floor+4,floor+4.6,metal);
  skyTint.set('#7d847c');roofFace(trimSet,oblong(at,255,260.2,7.5,9.6).map(([x,z])=>[x,floor+4,z]),skyTint);
  glass(oblong(at,261,262.3,10.8,12.1),floor,top-.6,4,1.3);
  const e=faceOf([262.3,12],[269,12]).at;for(const i of [1,2])wallPatch(hall,e,1.6,5.4,levels[i]+.9,levels[i]+2.9,{win:'ribbon',c:metal,wall:'plain',t:pale});
  // The lobby, its metal porch on round columns, and the low rooms in glass that curve away to the south.
  lowWing(hall,{q:oblong(at,261,268.6,9.7,12.1),h:3.5,c:metal,wall:'plain',win:'curtain',bay:1.5,t:pipe,rc:'#8d938c',lid:metal});
  prism(trimSet,oblong(at,260.6,269,7.7,12.1),floor+3.4,floor+5.1,metal);prism(trimSet,oblong(at,260.4,269.2,7.5,12.1),floor+5.1,floor+5.3,'#b3b9b1');
  skyTint.set('#7d847c');roofFace(trimSet,oblong(at,260.6,269,7.7,12.1).map(([x,z])=>[x,floor+3.4,z]),skyTint);
  for(const x of [261,263.6,266,268.6]){const q=ringOf(x,8.15,.2,8),y=elevation(x,8.15)-.3;prism(trimSet,q,y,floor+3.4,metal);solidPart(q,y,floor+3.4-y)}
  wallLetters(faceOf([260.6,7.7],[269,7.7]).at,4.2,floor+4.3,'W. DUNCAN MACMILLAN HALL',6.4,.5,'#3c423e',metal,.04);
  const low=[[268.6,9.7],[270.9,9.7],[270.5,13.5],[271.4,13.3],[271.5,15],[274.9,25],[275,37.1],[274.9,37.8],[276.5,37.8],[276.5,40.8],[274.9,40.8],[275,46.5],[269.2,46.5],[269,12],[268.6,12]];
  lowWing(hall,{q:low,h:4.1,c:metal,wall:'plain',win:'curtain',bay:1.7,t:pale,rc:'#8d938c',lid:'#b3b9b1'});prism(trimSet,oblong(at,268.7,270.95,9.6,13.4),floor-.6,floor+3.8,brick);
  // The lecture hall at the south end has a round metal roof.
  const c=ringOf(250.2,71.4,7.4,16),y=hall.reach;eachEdge(c,(a,b)=>hallWall(set,a,b,y-.3,y+1.2,metal,7,null));lathe(trimSet,250.2,71.4,domeOf(7.6,y+1.2,2.3,4,.97),16,['#a4afb0','#96a2a4']);skyWall(c,wall.base,y+2.2,name);
  roofBox(hall,{at:[265,28],w:5.6,d:20,h:3,c:'#7f8785',wall:'seam'});
  hall.porch=doorOn(hall,[[261,9.7],[268.6,9.7]],3.8,{kind:'glass',w:3.8,h:3,canopy:false,color:pipe});
  doorOn(hall,[[242.5,60],[242.7,56]],2,{kind:'glass',w:3.6,h:2.9,d:1.4,color:pipe});doorOn(hall,[[276.5,37.8],[276.5,40.8]],1.5,{kind:'glass',w:2.4,h:2.9,canopy:false,color:pipe});
}
// GeoChem: a tall window on the stairs in a frame of brick, over teal doors, and wide teal roofs that lean on the plant.
function geoChem(hall){
  const {trimSet,front,top,floor,reach,levels}=hall,teal='#2f8284',sheet='#86bdb8',dark='#4b2a22';
  prism(trimSet,oblong(front,-2.35,2.35,-.05,.35),floor+4.5,floor+4.8,'#9a5140');wallPanel(trimSet,front(-2.1,0),front(2.1,0),floor+4.8,top-.3,dark,.04);
  wallPatch(hall,front,-1.75,1.75,floor+4.9,top-.9,{win:'curtain',n:3,rows:5,c:teal,wall:'plain',t:teal,v:.09,tone:4});
  // Thin courses that stand out from the bottom storey.
  for(const {a,b} of wallsLike(hall,l=>l>14))for(const y of [.2,.52,.84,3.2,3.52])wallPanel(trimSet,a,b,floor+y,floor+y+.14,'#8a4434',.09);
  leanTo(hall,[278.4,327.2,81.9,60.6],reach+.1,4.7,sheet);leanTo(hall,[281.2,323.8,42.3,47.2],reach+.1,2.6,'#6fa39f');
  roofBox(hall,{at:[302,53.8],w:42.4,d:13.4,h:5,c:'#e3e4df',wall:'panel'});fluePipes(hall,[[286,51],[296,55],[306,51],[316,55]],7);
}

// Smith-Buonanno Hall, the gymnasium of 1907: tall windows under brick arches with dark panels between their storeys,
// gables with red copings, and a porch with a shaped gable in the corner behind.
function smithBuonanno(hall){
  const {set,trimSet,look,top,floor,levels,color,wall}=hall,dark='#3b3b38',red='#a9543f',at=axes(0,0);
  for(const f of wallsLike(hall,l=>l>10)){
    const n=round(f.l/5.1),side=f.nx>.7?2.2:.9,bay=(f.l-side*2)/n;
    for(let k=0;k<n;k++){
      const u=side+(k+.5)*bay,frame=(a,v)=>f.at(u+a,v);
      wallPatch(hall,frame,-bay*.42,bay*.42,levels[1]+.2,top-.45,{win:'segment',w:bay*.8,h:4.7,sill:.35,c:'#7d4334',v:.03});wallPanel(trimSet,frame(-bay*.29,0),frame(bay*.29,0),levels[1]+2.1,levels[1]+3.05,dark,.06);
      if(f.nx<.7||k!==2)wallPatch(hall,frame,-1.8,1.8,floor+.5,levels[1]-.4,{win:'segment',n:3,w:.82,h:1.5,sill:.35,v:.03});
    }
    for(let k=0;k<=n;k++)prism(trimSet,oblong(f.at,side+k*bay-.4,side+k*bay+.4,-.05,.24),levels[1]+.1,top-.5,'#8b4c3c');
  }
  // Roofs, with a gable at every end and a skylight.
  const roof={kind:'gable',keep:true,color:look.rc,gable:color,over:.55,foot:wall.base,plan:hall.q,gableWin:null},ends={deep:3,t:red,win:'round',ww:1.3,wh:1.3,sill:1.3};
  capRoof(set,hall.q,top,look.rc);wingRoof(set,(u,v)=>at(-v,u),[-396.1,-368,-87.4,-72.9],top,.68,roof);wingRoof(set,at,[61.4,80,-379.9,-367.9],top,.68,roof);
  for(const [a,b] of [[[72.8,-396.6],[87.6,-396.4]],[[87.4,-367.7],[72.7,-367.8]],[[61,-367.9],[61.1,-380]]]){const f=faceOf(a,b);copedGable(hall,(u,v)=>f.at(f.l/2+u,v),{...ends,w:f.l-.3,rise:(f.l/2)*.7})}
  prism(trimSet,oblong(at,82.4,84.6,-386,-381.6),top+1,top+3.7,'#c9d2cf');
  // The porch, with its shaped gable, faces the drive in the corner of the two wings.
  const q=oblong(at,68.9,72.6,-382.1,-379.9),y=min(...q.map(p=>elevation(...p)))-.6,high=y+5.6,f=faceOf(q[0],q[1]).at;
  eachEdge(q,(a,b)=>hallWall(set,a,b,y,high,color,1,null));capRoof(set,q,high-.1,red);partWall(q,y,high,hall.name);
  const shape=[[-1.95,0],[1.95,0],[1.95,.35],[1.3,.6],[.95,1.25],[.6,1.35],[.5,1.8],[0,2.05],[-.5,1.8],[-.6,1.35],[-.95,1.25],[-1.3,.6],[-1.95,.35]],line=(k,v,up)=>shape.map(([a,b])=>{const [x,z]=f(1.85+a*k,v);return [x,high+b*k+up,z]});
  skyTint.set(red);roofFace(trimSet,line(1.05,.1,0),skyTint);roofFace(trimSet,line(1.05,-.35,0),skyTint);hallFace(set,line(.88,.13,0).map((p,i)=>[...p,shape[i][0],shape[i][1]]),color,1,null);
  doorOn(hall,[q[0],q[1]],1.85,{kind:'fan',w:2.2,pair:true,leaf:dark,color:red,floor:y+1.5});
  doorsBy(hall,[[67.7,-367.9]],{kind:'surround',w:2.2,h:2.6,color:hall.trim,leaf:'#3b3b38'});
}
// Alumnae Hall: seven tall round-headed windows over a terrace, with a gable and a round window in the middle.
function alumnaeHall(hall){
  const {trimSet,front,floor,top,look,trim}=hall,pale=trim,w=3.5,lie=(u,v)=>elevation(...front(u,v));
  for(let i=-3;i<=3;i++){
    const at=(a,v)=>front(i*w+a,v);
    if(i)wallPatch(hall,at,-1.35,1.35,floor+.1,top-1.5,{win:'arch',w:2,h:5.6,sill:.3});
    else wallPatch(hall,at,-1.35,1.35,floor+3.5,top-1.5,{win:'arch',w:1.7,h:2.5,sill:.15});
    wallPanel(trimSet,at(-.95,0),at(.95,0),top-1.35,top-.85,pale,.05);
  }
  frontGable(hall,front,{w:6.6,pitch:.56,deep:5,win:'round',ww:1.5,wh:1.5,sill:.25,out:.12});
  // The terrace is level with the walk; stone balusters close it off on either side of the steps.
  for(const s of [-1,1]){
    const a=s*3.2,b=s*12.2,y=(lie(a,3.6)+lie(b,3.6))/2+.02;railings(trimSet,[front(a,3.6),front(b,3.6)],y,.85,pale,.34,3);
    solidPart(oblong(front,min(a,b),max(a,b),3.48,3.72),y-.5,1.4);
  }
  // Its doors: in the middle, on the south wing and at the north end.
  hall.porch=doorOn(hall,[[121.2,-365],[121.2,-390.2]],12.6,{kind:'surround',w:2.3,h:2.5,pair:true,leaf:'#26403c'});
  const south=wallsLike(hall,(l,nx,nz,a)=>nx<-.7&&l>20&&a[1]>-345)[0],north=wallsLike(hall,(l,nx,nz)=>nz<-.7&&l>25)[0];
  doorOn(hall,[south.a,south.b],12,{kind:'hood',w:2.2,leaf:'#26403c'});doorOn(hall,[north.a,north.b],14.6,{kind:'surround',w:2.4,pair:true,leaf:'#26403c'});
  doorsBy(hall,[[119.4,-365],[120.2,-340.1]],{kind:'hood',w:2.2,leaf:'#26403c'});
  dormerRow(hall,south,3,{w:2,h:1.8,back:2.2,up:.5,in:1.2,kind:'hip',wall:'#8c8f88'});
}
// Biomedical Center: brick floors between pale bands, dark metal bays, a concrete stair tower, and a terrace up a broad
// flight from Meeting Street, between two low wings under a beam with the name.
function biomedCenter(hall){
  const {set,trimSet,front,levels,top,floor,reach,wall,name}=hall,concrete='#b7b1a4',steel='#4a484b',brick='#8a4a3a',at=axes(0,0),Y=floor-.02;
  for(const s of [-1,1])for(let i=1;i<levels.length;i++){
    const u=s*11,q=[front(u-1.9,0),front(u-1,1.1),front(u+1,1.1),front(u+1.9,0)],end=i===levels.length-1,y=levels[i],h=end?2:levels[i+1];if(end){eachEdge(q.slice(0,4),(a,b,e)=>e<3&&hallWall(set,a,b,y,y+h,steel,wallKinds.seam,null));prism(trimSet,[...q,front(u+1.9,-.6),front(u-1.9,-.6)],y+h-.1,y+h,steel);continue}
    for(let e=0;e<3;e++)hallWall(set,q[e],q[e+1],y,h,steel,wallKinds.seam,e===1?null:{kind:'one',trim:'#8fb0b8',bay:1.42,count:1,w:1,h:1.9,sill:.9,floor:h-y});
  }
  for(const x of [39.5,60.5])for(const z of [-280.5,-270.5])roofBox(hall,{at:[x,z],w:3.4,d:5.4,h:3,c:'#c5bfb2',wall:'concrete'});
  // The tower at the corner of Brown Street, with a ribbed box hung from its top.
  const tower=[[28.1,-272],[34,-272.3],[34,-262.6],[28.6,-262.4]],high=reach+5.4;
  lowWing(hall,{q:tower,h:high-floor,c:concrete,wall:'concrete',win:null,lid:concrete});const f=faceOf(tower[2],tower[3]).at;
  prism(trimSet,oblong(f,.9,4.6,-.05,1.3),high-5.2,high-1.4,steel);for(const u of [1.4,2,2.6,3.2,3.8,4.4])wallPanel(trimSet,f(u-.08,1.3),f(u+.08,1.3),high-5.1,high-1.5,'#6a676b',.04);
  for(const i of [1,2,3])wallPanel(trimSet,f(1.6,0),f(3.3,0),levels[i]+.6,levels[i]+(i>2?3:2.4),'#39505c',.05);
  // The terrace: solid in layers, as Bruno can stand on low walls only.
  const pave='#b9aa97',slab=(q,y=Y)=>{
    const low=min(...q.map(p=>elevation(...p)))-.5;eachEdge(q,(a,b)=>hallWall(set,a,b,low,y-.2,brick,1,null));tread(trimSet,q,y-.2,y,pave);
    const n=Math.ceil((y-1-low)/1.4);for(let i=0;i<n;i++)solidPart(q,low+(y-1-low)*i/n,(y-1-low)/n);
  };
  const N=-264.1,S=-245.8,L=44.2,R=56.2,T=-249.6;
  slab(oblong(at,30.2,L,N,S));slab(oblong(at,R,70.6,N,S));slab(oblong(at,L,R,N,T));
  const foot=elevation((L+R)/2,S),n=Math.ceil((Y-foot)/.29);
  for(let i=1;i<n;i++)tread(trimSet,oblong(at,L,R,T+(i-1)*(S-T)/(n-1),T+i*(S-T)/(n-1)),min(elevation(L,S),elevation(R,S))-.4,Y-i*(Y-foot)/n,'#c8bca9');
  handrail(trimSet,at,(L+R)/2,T-.1,Y,S-.2,foot+.25);
  // For the map and its routes the way in is at the head of the stairs.
  hall.porch={...hall.spot,x:(L+R)/2,z:T,mid:0,y:foot,floor:Y};
  // Low wings with teal roofs, brick parapets and the beam between them.
  for(const [a,b] of [[30.4,39.6],[60.8,70.4]])lowWing(hall,{q:oblong(at,a,b,-256.4,S+.1),h:3.3,c:concrete,wall:'concrete',win:'slit',bay:3.2,t:'#4b4644',rc:'#7f9f9c',lid:'#c5bfb2'});
  const wallTop=(l,r,n,s)=>{prism(trimSet,oblong(at,l,r,n,s),Y,Y+.95,'#7f4738');prism(trimSet,oblong(at,l-.06,r+.06,n-.06,s+.06),Y+.95,Y+1.07,'#cfc6b6');solidPart(oblong(at,l,r,n,s),Y,1.05)};
  wallTop(39.6,L,S-.4,S);wallTop(R,60.8,S-.4,S);wallTop(L-.4,L,T,S-.4);wallTop(R,R+.4,T,S-.4);
  const beam=oblong(at,39.6,60.8,-252.6,-251.3);prism(trimSet,beam,Y+3,Y+4,concrete);skyTint.set('#8b867b');roofFace(trimSet,beam.map(([x,z])=>[x,Y+3,z]),skyTint);solidPart(beam,Y+3,1).underside=.01;
  for(const x of [43.4,57]){const q=oblong(at,x-.3,x+.3,-252.3,-251.6);prism(trimSet,q,Y,Y+3,concrete);solidPart(q,Y,3)}
  wallLetters((u,v)=>at(50.2-u,-251.3+v),0,Y+3.5,'BIO MEDICAL CENTER',5.6,.5,'#2e2c2b',concrete,.05,'Arial,sans-serif');
}
// Arnold Laboratory: arched windows, then two storeys of tall pairs between brick piers, and an attic set back.
function arnoldLab(hall){
  const {trimSet,levels,top,look,floor}=hall,white='#e6e2d4',brick='#8f4c3d',stone='#c9bfa8',at=axes(0,0);
  for(const f of wallsLike(hall,l=>l>12)){
    const n=round(f.l/look.bay),bay=f.l/n;
    for(let k=0;k<n;k++)for(const [a,b] of [[levels[1]+.2,levels[1]+.78],[levels[2]-.88,levels[2]+.58]])wallPanel(trimSet,f.at((k+.5)*bay-1.1,0),f.at((k+.5)*bay+1.1,0),a,b,white,.05);
    for(let k=0;k<=n;k++){const u=clamp(k*bay,.45,f.l-.45);prism(trimSet,oblong(f.at,u-.45,u+.45,-.05,.2),levels[1]+.15,top-.75,brick);prism(trimSet,oblong(f.at,u-.52,u+.52,-.05,.27),top-1.05,top-.75,stone)}
  }
  roofBox(hall,{w:31,d:11.5,h:2.5,c:'#c6c8b8',wall:'plain',win:'attic',bay:4.4,t:'#6d746c',lid:'#8b9187'});
  // The planter in the plaza on Waterman Street, and its lamps with round globes.
  const y=elevation(180.3,-89),bed=[[176.6,-91.4],[184,-91.6],[182.4,-88],[178.2,-87.9]];prism(trimSet,bed,y-.6,y+.45,stone);solidPart(bed,y-.6,1.05);
  for(const [x,z,s] of [[178.6,-90.4,1.5],[180.4,-89.6,1.9],[182.2,-90.5,1.5]])bush(hall.trimSet,x,z,s,s*.8,'#3f6a3c');
  for(const [x,z] of [[172.2,-86.6],[176,-81.6],[184.4,-81.8],[188.4,-86.4]]){const g=elevation(x,z);lathe(trimSet,x,z,[[.28,g-.2],[.28,g+.35],[.08,g+.45],[.07,g+3],[.16,g+3.05]],6,['#3d4148']);lathe(trimSet,x,z,[[0,g+3],[.24,g+3.12],[.34,g+3.36],[.24,g+3.6],[0,g+3.7]],8,['#f0a552']);solidPart(ringOf(x,z,.3,6),g-.2,3.8)}
}

// ---------- Trim
// A round arch of cut stones, r to R from its middle at height y, standing v out of the wall.
function archRing(set,at,u,y,r,R,v,color,{n=11,shade=.88,flat=1}={}){
  const p=(k,t,o)=>{const [x,z]=at(u+k*cos(t),o);return [x,y+k*sin(t)*flat,z]};
  for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n;skyTint.set(color).multiplyScalar(i%2?1:shade);roofFace(set,[p(r,a,v),p(R,a,v),p(R,b,v),p(r,b,v)],skyTint);roofFace(set,[p(R,a,v),p(R,a,0),p(R,b,0),p(R,b,v)],skyTint);roofFace(set,[p(r,a,v),p(r,a,0),p(r,b,0),p(r,b,v)],skyTint)}
}
// A flat lintel of splayed stones over a window w wide, with its keystone.
function splayedLintel(set,at,u,y,w,color,h=.42){
  const P=(a,k,v)=>{const [x,z]=at(u+a,v);return [x,y+k,z]};skyTint.set(color);
  roofFace(set,[P(-w/2,0,.06),P(w/2,0,.06),P(w/2+h*.45,h,.06),P(-w/2-h*.45,h,.06)],skyTint);roofFace(set,[P(-.13,-.06,.1),P(.13,-.06,.1),P(.24,h+.16,.1),P(-.24,h+.16,.1)],skyTint);
}
// A porch of two brick piers either side under a deep entablature.
porchParts.piers=(o,{w,d,h,color,brick})=>{
  o.steps(w/2,d);
  for(const s of [-1,1])for(const [u,k] of [[w/2-.42,.42],[w/2-1.45,.3]]){
    const q=oblong(o.f,s*u-k,s*u+k,k>.4?-.05:d-.75,d-.12),front=[o.f(s*u-k,d-.12),o.f(s*u+k,d-.12)],y=o.floor;
    prism(o.trimSet,q,y,y+h,brick,false);hallWall(o.set,front[0],front[1],y,y+h,brick,1,null);
    prism(o.trimSet,oblong(o.f,s*u-k-.06,s*u+k+.06,k>.4?-.05:d-.81,d-.06),y+h-.3,y+h,color);prism(o.trimSet,oblong(o.f,s*u-k-.06,s*u+k+.06,k>.4?-.05:d-.81,d-.06),y,y+.18,'#c9c2b2');solidPart(q,y-.5,h+.5);
  }
  prism(o.trimSet,oblong(o.f,-w/2-.05,w/2+.05,-.05,d),o.floor+h,o.floor+h+.85,color);prism(o.trimSet,oblong(o.f,-w/2-.32,w/2+.32,-.05,d+.27),o.floor+h+.85,o.floor+h+1.08,color);
};
// A porch that is cut into the wall behind two columns, under an arch.
porchParts.loggia=(o,{w,d,h,color,arch})=>{
  o.steps(w/2+.5,d,0,w/2);const {trimSet,f,floor:y}=o,shade='#a39f94',deep='#7f7b72',r=arch;
  wallPanel(trimSet,f(-w/2,0),f(w/2,0),y,y+h,shade,.02);wallPanel(trimSet,f(-w/2,0),f(-w/2+.7,0),y,y+h,deep,.03);archPanel(trimSet,f,0,.04,r,y+h-.2,y+h+.35+r,deep);
  for(const s of [-1,1]){
    prism(trimSet,oblong(f,min(s*r,s*(w/2+.3)),max(s*r,s*(w/2+.3)),0,.5),y+h,y+h+.4,color);
    const [x,z]=f(s*(r+.24),d-.55);columns(trimSet,[[x,z]],y,y+h,.32,color);solidPart(ringOf(x,z,.42,4,PI/4),y-.5,h+.5);
    prism(trimSet,oblong(f,s*(r+.24)-.42,s*(r+.24)+.42,0,d-.1),y+h,y+h+.4,color);
  }
  archRing(trimSet,f,0,y+h+.4,r,r+.34,.16,color,{shade:.97});prism(trimSet,oblong(f,-.25,.25,0,.36),y+h+r+.25,y+h+r+1.15,color);
  prism(trimSet,oblong(f,-1.35,1.35,0,.09),y,y+2.95,color);
};

// Lincoln Field Building: keystones over the arches, splayed lintels above them and three belts.
function lincolnField(hall){
  const {trimSet,levels,look,floor,front,trim}=hall;
  for(const f of wallsLike(hall,l=>l>12)){
    const n=round(f.l/look.bay),bay=f.l/n;prism(trimSet,oblong(f.at,0,f.l,-.05,.08),floor+2.02,floor+2.2,trim);
    for(let k=0;k<n;k++){
      const u=(k+.5)*bay,step=f.nz<-.7&&k===(n-1)/2?look.pav.d:0,at=(a,v)=>f.at(a,v+step);if(!step)prism(trimSet,oblong(at,u-.16,u+.16,0,.18),floor+3.35,floor+4.1,trim);
      splayedLintel(trimSet,at,u,levels[1]+look.pane.many.sill+look.pane.many.h-.04,look.pane.many.w,trim);
    }
  }
  prism(trimSet,oblong(front,-.24-hall.spot.mid,.24-hall.spot.mid,.4,.95),floor+3.2,floor+4,trim);
}
// Lyman Hall, the gymnasium of 1891: a great carved arch at the foot of a round tower, on pale rough stone.
function lymanHall(hall){
  const {set,trimSet,front,floor,levels,spot,look}=hall,u=-spot.mid,stone='#d2c19d',rough='#c2ad95',brown='#87594b',r=2;
  // Rough stone up to the sills, banded with brownstone.
  for(const {a,b} of wallsLike(hall,(l,nx,nz)=>l>1)){hallWall(set,...[a,b].map((p,i)=>faceOf(a,b).at(i?faceOf(a,b).l:0,.04)),floor-.02,floor+.75,rough,wallKinds.rubble,null);wallPanel(trimSet,a,b,floor-.32,floor-.02,brown,.07);wallPanel(trimSet,a,b,floor+.62,floor+.86,brown,.07)}
  archRing(trimSet,front,u,floor+2.05,r,r+.42,.34,stone,{n:15});archRing(trimSet,front,u,floor+2.05,r+.42,r+1.2,.26,stone,{n:15,shade:.94});archRing(trimSet,front,u,floor+2.05,r+1.2,r+1.36,.36,stone,{shade:1});
  for(const s of [-1,1])prism(trimSet,oblong(front,u+s*(r+.55)-.55,u+s*(r+.55)+.55,0,.36),floor-2.8,floor+2.05,stone);
  // Green doors, side lights and a fan of glass within it.
  archPanel(trimSet,front,u,.09,r,floor,floor+2.05+r,'#24443d');archPanel(trimSet,front,u,.12,r-.3,floor+2.4,floor+1.75+r,'#41565c');
  for(const s of [-1,1])wallPanel(trimSet,front(u+s*1.45-.28,0),front(u+s*1.45+.28,0),floor+.95,floor+2.3,'#41565c',.12);
  for(const a of [-.9,-.3,.3,.9])wallPanel(trimSet,front(u+a-.04,0),front(u+a+.04,0),floor+2.3,floor+3.5,'#24443d',.14);
  // The carved panel with the name.
  const k=u+r+3.1;wallPanel(trimSet,front(k-1.7,0),front(k+1.7,0),floor+.95,levels[1]-.2,stone,.1);wallPanel(trimSet,front(k-1.25,0),front(k+1.25,0),floor+1.2,floor+3.3,'#b7a582',.13);
  archPanel(trimSet,front,k,.16,.8,floor+1.4,floor+3.1,stone);wallPanel(trimSet,front(k-.09,0),front(k+.09,0),floor+1.5,floor+2.9,'#a8946f',.19);wallPanel(trimSet,front(k-.6,0),front(k+.6,0),floor+2.1,floor+2.26,'#a8946f',.19);
  wallLetters(front,k,floor+3.85,'LYMAN HALL',3.1,.52,'#8d7a58',stone,.13);
  const f=wallsLike(hall,(l,nx,nz)=>nz>.7&&l>25)[0];dormerRow(hall,{l:f.l-7,at:(u,v)=>f.at(u+5.5,v)},4,{w:3.4,h:1.5,back:2.6,in:1.6,up:.95,kind:'hip',win:'louvre',wall:'#8d4438',trim:'#6f3a30'});
  // The tower: stone below, brick with tall arches above.
  const at=[129,-21.4];cornerTower(hall,{at,r:3.1,up:2.6,capH:5.2,win:'arch',rc:look.rc,t:stone});
  const ring=ringOf(...at,3.2,10,PI/10),low=elevation(...at)-.8;eachEdge(ring,(a,b)=>hallWall(set,a,b,low,levels[1]-1.1,rough,wallKinds.rubble,null));
  moulding(trimSet,ring,levels[1]-1.1,levels[1]-.86,.08,brown);moulding(trimSet,ring,floor+.62,floor+.86,.06,brown);
  eachEdge(ringOf(...at,3.12,10,PI/10),(a,b)=>hallWall(set,a,b,levels[1]-.86,levels[2]-.35,hall.color,1,{kind:'arch',trim:stone,bay:1.95,count:1,w:1.25,h:3.1,sill:.35,floor:levels[2]-levels[1]+.5}));
}
// Maxcy Hall: over the porch two arched windows and a small round one share a brick arch, behind an iron rail.
function maxcyHall(hall){
  const {trimSet,front,floor,levels,spot,trim}=hall,u=-spot.mid,at=(a,v)=>front(u+a,v),y=levels[1]+.45;
  wallPatch(hall,at,-1.7,1.7,y,y+3,{win:'arch',n:2,w:1.15,h:2.2,sill:.12});archRing(trimSet,at,0,y+1.75,1.75,2.1,.1,'#7b4134');
  const disc=(r,v,c)=>{skyTint.set(c);roofFace(trimSet,Array.from({length:10},(_,i)=>{const [x,z]=at(sin(i*TAU/10)*r,v);return [x,y+2.75+cos(i*TAU/10)*r,z]}),skyTint)};disc(.42,.09,trim);disc(.28,.11,'#31475a');
  railings(trimSet,[at(-2.9,.1),at(-2.9,1.9),at(2.9,1.9),at(2.9,.1)],floor+4.38,.8,'#2b2a2e',.3,3);
  wallLetters(at,0,floor+3.72,'MAXCY HALL',2.6,.42,'#6b665c',trim,2.02);
  doorOn(hall,[[90,25.4],[105.4,25.5]],7.3,{kind:'surround',w:2.2,leaf:'#245440'});
}
// Marston Hall: a round seal on either side of its arch.
function marstonHall(hall){
  const {trimSet,front,floor,spot,trim}=hall,u=-spot.mid;
  wallPatch(hall,front,u-2.2,u+2.2,hall.levels[1]+.2,hall.top-.1,{});
  for(const s of [-1,1])for(const [r,v,c] of [[.7,.07,trim],[.56,.1,'#aaa698'],[.44,.12,trim],[.24,.14,'#aaa698']]){skyTint.set(c);roofFace(trimSet,Array.from({length:14},(_,i)=>{const [x,z]=front(u+s*2.95+sin(i*TAU/14)*r,v);return [x,floor+7.1+cos(i*TAU/14)*r,z]}),skyTint)}
}
// Pembroke Hall: brick gables with tall arched windows that rise through the eaves, and a bay with a battlement.
function pembrokeHall(hall){
  const {trimSet,front,top,color,trim}=hall;
  for(const [u,stack] of [[8.9,1],[-5.2,0]]){
    copedGable(hall,(a,v)=>front(u+a,v),{w:6,rise:4.4,out:.15,deep:6.5,t:trim,win:'arch',ww:2.7,wh:3.1,sill:.15});
    const [x,z]=front(u,-.2);chimney(hall.set,trimSet,x,z,hall.spot.ux,hall.spot.uz,top+3.4,top+(stack?7.4:5.6),stack?1.3:.9,.8,color);
  }
  // The bay's crown.
  const s=2,q=[front(s-2.35,0),front(s-1.3,1.6),front(s+1.3,1.6),front(s+2.35,0)],y=top+1.9;
  for(let e=0;e<3;e++){const f=faceOf(q[e],q[e+1]),n=e===1?4:3;for(let k=0;k<n;k++)prism(trimSet,oblong(f.at,(k+.2)*f.l/n,(k+.8)*f.l/n,-.3,.1),y,y+.55,trim)}
  const at=(a,b)=>[a,b];hall.porch=doorOn(hall,at([81.4,-321.4],[55.4,-321.2]),15,{kind:'arch',w:3.2,h:3.5,color:'#a8553f',pair:true,leaf:'#3a3532'});
  for(const u of [2.6,13])doorOn(hall,[[81.3,-336.9],[81.4,-321.4]],u,{kind:'surround',w:2.3,top:'flat',pair:true,leaf:'#3a3532',color:trim,floor:elevation(82.4,-336.9+u)+1.1});
}
// Watson Institute: windows in frames that tilt out of the brick, and doors in bronze between planters.
function watsonInstitute(hall){
  const {set,trimSet,levels,look,floor,color}=hall,frame='#d8dcd4',glass='#86a9b6',at=axes(0,0);
  for(const f of wallsLike(hall,l=>l>6)){
    const n=round(f.l/3.9),P=(u,y,v)=>{const [x,z]=f.at(u,v);return [x,y,z]};
    for(const i of [1,2])for(let k=0;k<n;k++){
      const u=(k+.5)*f.l/n,y=levels[i]+.6,w=1.2,h=2.2,o=.75;
      skyTint.set(glass);roofFace(trimSet,[P(u-w+.1,y+.12,o-.04),P(u+w-.1,y+.12,o-.04),P(u+w-.1,y+h-.1,.1),P(u-w+.1,y+h-.1,.1)],skyTint);
      skyTint.set(frame);for(const s of [-1,1]){roofFace(trimSet,[P(u+s*w,y,0),P(u+s*w,y,o),P(u+s*w,y+h,.06),P(u+s*w,y+h,0)],skyTint);roofFace(trimSet,[P(u+s*w,y,o+.02),P(u+s*(w-.12),y,o+.02),P(u+s*(w-.12),y+h,.1),P(u+s*w,y+h,.1)],skyTint)}
      roofFace(trimSet,[P(u-w,y,o+.02),P(u+w,y,o+.02),P(u+w,y+.13,o-.01),P(u-w,y+.13,o-.01)],skyTint);roofFace(trimSet,[P(u-w,y,0),P(u+w,y,0),P(u+w,y,o),P(u-w,y,o)],skyTint);
    }
  }
  const bronze='#80664c',west=[[247.2,246],[247.1,218.9]],f=faceOf(...west).at;
  hall.porch=doorOn(hall,west,14,{kind:'glass',w:7,h:3,d:1.5,color:bronze});doorOn(hall,[[264.4,226.3],[264.5,241.3]],8.7,{kind:'glass',w:5,h:3,d:1.5,color:bronze});
  // The brick planters on Thayer Street.
  for(const [n,s] of [[219.6,227],[236.6,244.6]]){
    const q=oblong(at,243.6,246.9,n,s),y=min(...q.map(p=>elevation(...p)))-.3,high=y+1.15;eachEdge(q,(a,b)=>hallWall(set,a,b,y,high,color,1,null));prism(trimSet,q,high,high+.12,'#7a4133');solidPart(q,y,1.27);
    for(let z=n+1;z<s-.6;z+=1.5)bush(trimSet,245.2,z,1.7,1.5,'#4c7040');
  }
  wallLetters((u,v)=>at(243.6-v,223.3+u),0,elevation(243.6,223.3)+.5,'WATSON INSTITUTE',4.6,.4,'#ecd9bd','#8c4d3d',.05,'Arial,sans-serif');wallPanel(trimSet,f(.2,0),f(26.8,0),levels[1]-.5,levels[1]-.05,'#4b332c',.06);
}
// Prince Lab: folds of white concrete from side to side reach far out over walls of brown brick, with glass in their ends.
function princeLab(hall){
  const {set,trimSet,top,levels,reach,wall,name}=hall,white='#e9e7dd',[f,g]=wallsLike(hall,l=>l>60),n=9,w=f.l/n,deep=hypot(f.a[0]-g.b[0],f.a[1]-g.b[1]);
  const fold=[[0,.18],[.3,1.5],[.5,1.85],[.7,1.5],[1,.18]],P=(u,y,v)=>{const [x,z]=f.at(u,v);return [x,y,z]},face=(p,k)=>{skyTint.set(white).multiplyScalar(k);roofFace(trimSet,p,skyTint)};
  for(let i=0;i<n;i++)for(let k=0;k<4;k++){
    const [u,U]=[k,k+1].map(m=>(i+fold[m][0])*w+(!i&&!m?-1.5:i===n-1&&m===4?1.5:0)),y=reach+fold[k][1],Y=reach+fold[k+1][1],a=1.7,b=-deep-1.7;
    face([P(u,y,a),P(U,Y,a),P(U,Y,b),P(u,y,b)],k%2?1:.94);face([P(u,y-.42,b),P(U,Y-.42,b),P(U,Y-.42,a),P(u,y-.42,a)],.78);
    for(const v of [a,b])face([P(u,y-.42,v),P(U,Y-.42,v),P(U,Y,v),P(u,y,v)],.98);
  }
  for(const u of [-1.5,f.l+1.5])face([P(u,reach-.24,1.7),P(u,reach-.24,-deep-1.7),P(u,reach+.18,-deep-1.7),P(u,reach+.18,1.7)],.92);
  for(const e of [f,g])for(let i=0;i<n;i++){
    const at=(k,y)=>{const u=(i+k)*w,[x,z]=e.at(u,.06);return [x,reach+y,z,u-i*w,y+1.3]};
    hallFace(set,[at(.96,-1.3),at(.04,-1.3),at(.04,-.08),at(.3,1.09),at(.5,1.44),at(.7,1.09),at(.96,-.08)],'#5a6468',0,{kind:'plate',trim:'#d9d6ca',bay:w/6,floor:2.4,w:1,h:1,sill:0,tone:1,seed:i*3});
    // A beam between two folds, a strip of glass down to the base, and small windows strewn over the brick.
    if(i)prism(trimSet,oblong(e.at,i*w-.3,i*w+.3,0,1.3),reach-1.35,reach-.1,white);
    const strip=[e.at((i+1)*w-.85,.05),e.at((i+1)*w-.12,.05)];hallWall(set,...strip,levels[1]+.1,reach-1.3,'#5a6468',0,{kind:'plate',trim:'#d9d6ca',bay:.73,floor:3,w:.73,h:3,sill:0,tone:1});
    for(let k=0;k<6;k++){const u=i*w+2+(k*3.7+i*1.9)%5.2,y=levels[1]+1.4+(k*1.3+i*.7)%2.6;wallPanel(trimSet,e.at(u),e.at(u+.34),y,y+.34,'#343b40',.04)}
  }
  for(const {a,b} of wallsLike(hall,l=>l>5))wallPanel(trimSet,a,b,levels[1]-.3,levels[1]+.05,'#b3afa4',.35);
  skyWall(hall.q,wall.base,reach+1.4,name);
  for(const u of [-10,8])roofBox(hall,{u,w:7,d:8,h:3.5,c:'#9ea5a5',wall:'seam'});
}
// Medical Research Lab: its windows stand in tall strips of cast stone, and its arch steps back four times.
function medicalLab(hall){
  const {trimSet,levels,top,look,front,floor,spot}=hall,stone='#cbbb9d',{w,h,sill}=look.pane.arch;
  for(const f of wallsLike(hall,l=>l>12)){
    const n=round(f.l/look.bay);for(let k=0;k<n;k++){const u=(k+.5)*f.l/n;for(let i=0;i<levels.length;i++){const y=i?levels[i-1]+sill+h-.02:floor-.3,Y=i<levels.length-1?levels[i]+sill+.02:top-.4;if(Y>y)wallPanel(trimSet,f.at(u-w/2-.05,0),f.at(u+w/2+.05,0),y,Y,stone,.05)}}
  }
  const u=-spot.mid,y=floor+4-1.6;for(let i=0;i<4;i++){archRing(trimSet,front,u,y,1.6+i*.26,1.88+i*.26,.24+i*.09,stone,{shade:.96-i%2*.08});for(const s of [-1,1])prism(trimSet,oblong(front,u+s*(1.73+i*.26)-.14,u+s*(1.73+i*.26)+.14,0,.24+i*.09),floor-.5,y,stone)}
}
// 85 Waterman Street: panels of stone balusters in the parapet, under the greenhouse.
function watermanParapet(hall){
  const {trimSet,top,look}=hall;
  for(const f of wallsLike(hall,l=>l>12)){
    const n=round(f.l/look.bay);for(let k=0;k<n;k+=2){const u=(k+.5)*f.l/n;wallPanel(trimSet,f.at(u-1.1),f.at(u+1.1),top+.35,top+1.2,hall.trim,.06);for(let i=0;i<6;i++)wallPanel(trimSet,f.at(u-.93+i*.34),f.at(u-.77+i*.34),top+.48,top+1.07,'#8d806b',.08)}
  }
}
// Churchill House: splayed stone lintels over the windows of the street front.
function churchillLintels(hall){
  const {trimSet,levels,look}=hall;
  for(const f of wallsLike(hall,(l,nx,nz)=>nz<-.7&&l>5)){const n=max(1,round(f.l/(look.bay||3.1)));for(const i of [0,2])for(let k=0;k<n;k++){const u=(k+.5)*f.l/n,[x,z]=f.at(u);if(i||hypot(x-hall.spot.x,z-hall.spot.z)>3.4)splayedLintel(trimSet,f.at,u,levels[i]+2.72,1.15,hall.trim,.36)}}
}
