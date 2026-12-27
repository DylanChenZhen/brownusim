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
  const n=Math.ceil(rise/1.3),at=axes(0,0);for(let i=0;i<n;i++){const a=lerp(z0,z1,i/n),b=lerp(z0,z1,(i+1)/n);partWall(oblong(at,x0,x1,min(a,b),max(a,b)),wall.base,y+rise*(i+.5)/n,name)}
}

// Friedman Hall (Wilson Hall until 2023): two gables between round shafts, a deep arch, and a clock on a red roof.
function friedmanHall(hall){
  const {set,trimSet,front,levels,top,floor,spot,look,wall}=hall,stone='#a78f66',P=(u,y,v)=>{const [x,z]=front(u,v);return [x,y,z]};
  const bay=(at,o={})=>{
    pavilion(hall,at,{w:7.2,d:.8,count:2,win:['many','two'],pane:{many:{w:1.7,h:3.1,sill:.6},two:{w:1.5,h:2.6,sill:.45}},...o},{y:spot.y-3,eaveAt:top,cornice:false});
    copedGable(hall,at,{w:7.2,rise:4.1,out:.8,deep:5.5,t:stone,shaft:true,low:levels[1]+.9,win:'slit',ww:.7,wh:1.5,sill:.7});
  };
  for(const u of [-8.9,8.9])bay((a,v)=>front(u+a,v));
  for(const f of wallsLike(hall,(l,nx,nz)=>l>13&&l<14&&abs(nz)>.7))bay((a,v)=>f.at(f.l/2+a,v));
  // Between them a pale band for the name, and three narrow windows.
  wallPanel(trimSet,front(-3,0),front(3,0),levels[1]+.08,levels[1]+.62,'#dccfb4',.06);
  wallPatch(hall,front,-2.5,2.5,levels[1]+.75,top-.5,{win:'one',n:3,w:1,h:2.3,sill:.12});
  const ring=(r,turn=0)=>Array.from({length:6},(_,i)=>{const a=PI/6+i*PI/3;return front(sin(a)*r,-2.2+cos(a)*r)}),peak=top+1.4,green='#86a48f';
  prism(trimSet,ring(1.35),peak,peak+2.5,green);taper(trimSet,ring(1.9),peak+2.5,peak+4,.02,look.rc);
  skyTint.set('#f3ead2');roofFace(trimSet,Array.from({length:12},(_,i)=>P(sin(i*TAU/12)*.78,peak+1.4+cos(i*TAU/12)*.78,-.97)),skyTint);
  skyTint.set('#2c2a2a');for(const [s,c] of [[.4,.3],[-.1,.62]]){const d=.05;roofFace(trimSet,[P(-c*d*2,peak+1.4+s*d*2,-.94),P(c*d*2,peak+1.4-s*d*2,-.94),P(s+c*d,peak+1.4+c-s*d,-.94),P(s-c*d,peak+1.4+c+s*d,-.94)],skyTint)}
  // The glazed entrance of 2018 on the north side, level with the court before it, under a thin roof of copper.
  const y=-1.45,glazed=[[57.8,29],[69.2,29],[69.2,27],[57.8,27]].reverse(),ledge=[[57.4,29],[69.6,29],[69.6,26.2],[57.4,26.2]];
  eachEdge(glazed,(a,b)=>hallWall(set,a,b,y-.4,y+3.3,'#7f979b',0,{...paneOf('curtain',3.3,1.42,'#3a3430',{},{}),count:max(1,round(hypot(b[0]-a[0],b[1]-a[1])/1.42))},y));
  const pane=(x0,x1,low,high,color,out=.06)=>wallPanel(trimSet,[x0,27],[x1,27],low,high,color,out);
  for(const x of [59.6,60.7]){pane(x-.52,x+.52,y,y+2.4,'#2e2926');pane(x-.42,x+.42,y+.14,y+2.28,'#c9b58c',.1);pane(x-(x<60?-.3:.38),x+(x<60?.38:-.3),y+.8,y+1.5,'#d9d6cc',.14)}pane(59,61.3,y+2.4,y+2.52,'#2e2926');
  prism(trimSet,ledge,y+3.3,y+3.52,'#9c5f43');solidPart(glazed,wall.base,y+3.5-wall.base);
  prism(trimSet,[[55.1,20.6],[61.7,20.6],[61.7,21.2],[55.1,21.2]],elevation(58.4,20.9)-.3,elevation(58.4,20.9)+.48,'#c2bcb0');solidPart([[55.1,20.6],[61.7,20.6],[61.7,21.2],[55.1,21.2]],-2.2,elevation(58.4,20.9)+2.68);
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
  lowWing(hall,{q:[[411.9,-18.7],[436.6,-19.6],[436.3,-26.6],[439.8,-26.7],[439.6,-35.4],[472.1,-36.5],[473.3,1.5],[426.7,3.3],[426.8,6.2],[412.9,6.7]],h:8,n:2,c:brick,wall:'brick',win:'ribbon',bay:4.2,t:'#d9d3c6',lid:'#b7b0a2',rc:'#dcddd9'});
  const hallQ=[[442.4,36],[474.7,34.7],[475,42.1],[442.6,43.4]],face=faceOf(hallQ[2],hallQ[3]);
  lowWing(hall,{q:hallQ,h:3.7,c:brick,wall:'brick',win:null,lid:'#3c3a3a',rc:'#d3d4cf'});
  // Silver letters on the end by the entrance, and round the corner tall slots of dark glass (photograph of December 2025).
  for(const u of [2.2,3,8.2,12.4])wallPanel(trimSet,face.at(face.l-u-.5,0),face.at(face.l-u,0),floor-.6,floor+3.45,'#26303a',.05);
  const end=faceOf(hallQ[3],hallQ[0]);wallLetters(end.at,end.l/2+.1,floor+2.45,'BARUS AND HOLLEY BUILDING',6.4,.44,'#c3c6c7','#7d4d3b',.07,'Georgia,serif');
  // On the terrace before it a bed of ivy in a kerb of concrete, with a pale tree, and two stone benches behind it (the same photograph).
  const Y=floor,box=axes(0,0),bed=(x,z,X,Z,h,c)=>{const o=oblong(box,x,X,z,Z);prism(trimSet,o,Y-.2,Y+h,c);solidPart(o,Y-.2,h+.2)},r=penRandom(184),leaves=surface(chunkAt(438,41),'door');
  bed(435.9,39.3,440.3,43.3,.34,'#b4afa4');prism(trimSet,oblong(box,436.15,440.05,39.55,43.05),Y+.3,Y+.38,'#66713a');
  for(let i=0;i<15;i++)bush(leaves,436.6+i%5*.75+r()*.2,40+(i/5|0)*1.15+r()*.3,.5,.52+r()*.12,['#6f7d3c','#7d8a45','#5b6a38'][i%3],r,3);
  trees.push({x:436.8,z:40.1,r:2.2});block(436.8,40.1,.34,.34,3).trunk=true;forest.push({x:436.8,z:40.1,size:.5,color:4,kind:2,turn:1.3,tint:1});
  for(const x of [437.6,440.1]){for(const e of [-.6,.6])prism(trimSet,oblong(box,x+e-.16,x+e+.16,38,38.4),Y,Y+.36,'#a7a297');const o=oblong(box,x-.95,x+.95,37.95,38.45);prism(trimSet,o,Y+.36,Y+.47,'#c3beb2');solidPart(o,Y,.47)}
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
  wideStacks(hall,[249.6,250.6,251.6].map(x=>[x,9.75]),top+rise+3.7,{r:.5,h:1.1});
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
  // Dark boxes along the ridge carry the stacks of the laboratories, with louvred doors to the north.
  for(const z of [20,30.5,41,51.5]){const y=top+rise+1.3;prism(trimSet,oblong(at,250.4,256.8,z,z+4.6),top+1,y,'#45474c');const f=faceOf([256.8,z],[250.4,z]);wallPatch(hall,f.at,.6,f.l-.6,y-3.3,y-.9,{win:'louvre',n:3,w:1.25,h:2.1,sill:.1,c:'#45474c',wall:'seam',t:'#c3c8c9'});wideStacks(hall,[[251.6,z+1.2],[253.6,z+1.2],[255.6,z+1.2],[251.6,z+3.3],[253.6,z+3.3],[255.6,z+3.3]],y,{r:.88,h:1.9})}
  // After photographs from the Sciences Library (2024) and the air (2026): the lecture hall at the south end has a flat dark roof
  // with a long skylight. On the east wing stand a frame of slanted bars, boxes with flues and a cooling tower with two fans.
  const y=hall.reach,bar='#c9cecc';
  {const f=northFace(252.4,76.2,0,1),P=(u,v,h)=>{const [x,z]=f(u,v);return [x,y+h,z]};for(const s of [-1,1]){skyTint.set('#8fb0b6').multiplyScalar(s<0?1.08:.94);roofFace(trimSet,[P(s*1.9,-5.7,.12),P(s*1.9,5.7,.12),P(0,5.7,.95),P(0,-5.7,.95)],skyTint);skyTint.set('#b9c0be');roofFace(trimSet,[P(-1.9,s*5.7,.12),P(1.9,s*5.7,.12),P(0,s*5.7,.95)],skyTint);
    for(let i=0;i<=8;i++){const v=-5.7+i*11.4/8;skyTint.set(bar);roofFace(trimSet.fine??trimSet,[P(s*1.9,v-.05,.15),P(s*1.9,v+.05,.15),P(0,v+.05,.98),P(0,v-.05,.98)],skyTint)}}prism(trimSet,oblong(f,-2.05,2.05,-5.85,5.85),y-.3,y+.13,bar)}
  roofBox(hall,{at:[261.8,22.4],w:4.2,d:9.6,h:2.4,c:'#8d9492',wall:'seam'});wideStacks(hall,[[261.3,19.4],[261.3,21.4]],y+2.4,{r:.7,h:1.5});
  for(const [x,h] of [[265,2.5],[267.6,.35]])prism(trimSet,oblong(at,x-.09,x+.09,16.3,43.7),y+h-.12,y+h+.08,bar);for(const z of [16.4,30,43.6])prism(trimSet,oblong(at,264.92,265.08,z-.08,z+.08),y-.1,y+2.5,bar);
  for(let i=0;i<=16;i++){const z=16.4+i*1.7;skyTint.set(bar).multiplyScalar(i%2?1:.92);for(const e of [-.06,.06])roofFace(trimSet,[[265,y+2.3,z+e],[267.6,y+.15,z+e],[267.6,y+.4,z+e],[265,y+2.6,z+e]],skyTint)}
  const cool=roofBox(hall,{at:[264.7,51.6],w:5.6,d:7,h:3,c:'#5d6366',wall:'seam',lid:'#a9afae',rc:'#6a7072'});for(const z of [49.9,53.3]){lathe(trimSet,264.7,z,[[1.55,cool.high],[1.4,cool.high+.6]],12,['#c4c9c8']);skyTint.set('#2f3335');roofFace(trimSet,ringOf(264.7,z,1.42,12).map(([a,b])=>[a,cool.high+.35,b]),skyTint);for(const e of [0,PI/2]){const c=cos(e)*1.35,s=sin(e)*1.35;skyTint.set('#8d9494');roofFace(trimSet,[[264.7-c-s*.12,cool.high+.42,z-s+c*.12],[264.7+c-s*.12,cool.high+.42,z+s+c*.12],[264.7+c+s*.12,cool.high+.42,z+s-c*.12],[264.7-c+s*.12,cool.high+.42,z-s-c*.12]],skyTint)}}
  hall.porch=doorOn(hall,[[261,9.7],[268.6,9.7]],3.8,{kind:'glass',w:3.8,h:3,canopy:false,color:pipe});
  doorOn(hall,[[242.5,60],[242.7,56]],2,{kind:'glass',w:3.6,h:2.9,d:1.4,color:pipe});doorOn(hall,[[276.5,37.8],[276.5,40.8]],1.5,{kind:'glass',w:2.4,h:2.9,canopy:false,color:pipe});
}
// GeoChem: a tall window on the stairs in a frame of brick, over teal doors, and wide teal roofs that lean on the plant.
function geoChem(hall){
  const {trimSet,front,top,floor,reach,levels}=hall,teal='#2f8284',sheet='#5f8175',dark='#4b2a22';
  prism(trimSet,oblong(front,-2.35,2.35,-.05,.35),floor+4.5,floor+4.8,'#9a5140');wallPanel(trimSet,front(-2.1,0),front(2.1,0),floor+4.8,top-.3,dark,.04);
  wallPatch(hall,front,-1.75,1.75,floor+4.9,top-.9,{win:'curtain',n:3,rows:5,c:teal,wall:'plain',t:teal,v:.09,tone:4});
  // Thin courses that stand out from the bottom storey.
  for(const {a,b} of wallsLike(hall,l=>l>14))for(const y of [.2,.52,.84,3.2,3.52])wallPanel(trimSet,a,b,floor+y,floor+y+.14,'#8a4434',.09);
  // Towards George Street a deep recess is glazed in teal above the ground floor (photograph of February 2021).
  const bay=faceOf([302,81.3],[297.4,81.3]);wallPatch(hall,bay.at,.3,bay.l-.3,levels[1]+.5,top-.7,{win:'curtain',n:4,rows:5,c:teal,wall:'plain',t:teal,v:.07,tone:2});
  leanTo(hall,[278.4,327.2,81.9,60.6],reach+.1,4.7,sheet);leanTo(hall,[281.2,323.8,42.3,47.2],reach+.1,4.9,sheet);
  roofBox(hall,{at:[302,53.8],w:42.4,d:13.4,h:5,c:'#e3e4df',wall:'panel',rc:'#eceeea'});
  // Bunches of wide grey stacks on the white roof, between the brick heads of two stairs.
  for(const x of [288,296.5,305,313.5])wideStacks(hall,[0,1.9,3.8].map(d=>[x+d*.35,50.6+d]),reach+4.9,{r:.85,h:4.2});prism(trimSet,oblong(axes(301,56.5,1,0),-1.9,1.9,-1.3,1.3),reach+4.9,reach+7.4,'#7f8a90');
  for(const [x,w] of [[321.4,4.4],[282.6,3.6]])roofBox(hall,{at:[x,52],w,d:8,h:7.2,c:hall.color,wall:'brick',lid:'#8a4434',rc:'#6b6764'});
}

// A dark cornice on brackets along the eaves, from u0 to u1.
function bracketEave({trimSet,top},at,u0,u1,color){
  const l=u1-u0-.7,n=max(1,round(l/.72));prism(trimSet,oblong(at,u0,u1,-.05,.5),top-.3,top+.02,color);
  for(let k=0;k<=n;k++)prism(trimSet.fine,oblong(at,u0+.25+k*l/n,u0+.45+k*l/n,-.02,.4),top-.72,top-.3,color,false);
}
// The front of Smith-Buonanno Hall towards the green, photographed in March 2023: a great arched window in the gable of the
// gymnasium, a smaller gable, and between them two arched bays under a strip of red tiles, with the door in one of them.
function gymnasiumFront(hall,f,{dark,red}){
  const {set,trimSet,look,top,floor,levels:[,one],color,name}=hall,at=x=>(u,v)=>f.at(f.a[0]-x+u,v),win=(x,w,low,high,o)=>wallPatch(hall,at(x),-w/2,w/2,low,high,{t:look.wt,v:.05,...o});
  // The gymnasium.
  const G=80.1,g=at(G);copedGable(hall,g,{w:14.4,rise:5,t:red,out:.12,deep:3});
  hallWall(set,g(-3.4,.14),g(3.4,.14),top-2.6,top+.06,color,1,null);archPanel(trimSet,g,0,.17,2.95,top-2.55,top+2.75,red);archPanel(trimSet,g,0,.19,2.6,top-2.45,top+2.4,dark);
  archPanel(trimSet,g,0,.21,2.42,top-2.32,top+2.24,'#3f576b');for(const u of [-1.12,1.12])prism(trimSet,oblong(g,u-.14,u+.14,.1,.32),top-2.4,top+1.95,dark,false);
  for(const [a,b] of [[-1.75,1.4],[-.33,2.15],[.33,2.15],[1.75,1.4]])wallPanel(trimSet,g(a-.04,0),g(a+.04,0),top-2.32,top+b,dark,.24);for(const [h,k] of [[-1.55,2.4],[-.75,2.4],[.05,2.4],[.85,2.25],[1.6,1.6]])wallPanel(trimSet,g(-k,0),g(k,0),top+h-.05,top+h+.05,dark,.24);
  win(G,5.2,one+.15,one+2.6,{win:'segment',n:4,w:.92,h:2,sill:.2});win(G,5.2,floor+.7,one-.5,{win:'segment',n:4,w:.86,h:1.4,sill:.3});for(const s of [-1,1])win(G+s*5,1.4,floor+.7,one-.5,{win:'segment',w:.86,h:1.4,sill:.3});
  // The smaller gable to the west.
  const W=63.9,w=at(W);copedGable(hall,w,{w:5.7,rise:2.3,t:red,out:.12,deep:4});hallWall(set,w(-2.85,.14),w(2.85,.14),top-3.1,top+.06,color,1,null);
  wallPatch(hall,w,-1.4,1.4,top-2.9,top+.75,{win:'arch',w:2.3,h:3.3,sill:.12,v:.18,t:dark});win(W,5.4,one+.1,one+2.8,{win:'tudor',n:2,w:1.6,h:2.35,sill:.15,t:dark});win(W,5.4,floor+.9,one-.5,{win:'segment',n:3,w:.85,h:1.3,sill:.3});
  // The two bays between them stand forward.
  const x0=66.8,x1=72.7,a=f.a[0]-x1,b=f.a[0]-x0,d=.55,high=one+3.3,q=oblong(f.at,a,b,0,d),y=min(...q.map(p=>elevation(...p)))-.5;
  bracketEave(hall,f.at,a,b,dark);for(let i=0;i<4;i++)if(i!==1)hallWall(set,...[[q[3],q[0]],,[q[1],q[2]],[q[2],q[3]]][i],y,high,color,1,null);solidPart(q,y,high-y);
  const P=(u,v,h)=>{const [x,z]=f.at(u,v);return [x,h,z]};skyTint.set(red);roofFace(trimSet,[P(a-.1,d+.15,high),P(b+.1,d+.15,high),P(b+.1,0,high+.65),P(a-.1,0,high+.65)],skyTint);prism(trimSet,oblong(f.at,a-.1,b+.1,-.02,d+.17),high-.14,high+.02,red);
  for(const u of [a+.2,(a+b)/2,b-.2])prism(trimSet,oblong(f.at,u-.32,u+.32,-.02,d+.24),high-.5,high+.75,red);
  prism(trimSet,oblong(f.at,a-.04,b+.04,0,d+.05),one-.1,one+.12,'#a9543f');
  const D=68.25,E=71.25,low=elevation(...at(D)(0,1.2))+.04;
  for(const x of [D,E]){
    const o=at(x);archPanel(trimSet,o,0,d+.03,1.36,one-.5,high-.42,red);archPanel(trimSet,o,0,d+.05,1.2,one-.5,high-.58,dark);wallPatch(hall,o,-1.12,1.12,one+.5,high-.75,{win:'segment',w:2.2,h:1.85,sill:.06,t:'#d9d4c6',c:dark,wall:'plain',v:d+.07});
    win(x,2,high+.55,top-.75,{win:'sash',n:2,w:.72,h:1.45,sill:.05,t:dark});
  }
  win(E,2.2,floor+1,one-.7,{win:'segment',n:2,w:.75,h:1.05,sill:.2,v:d+.04});
  wallPanel(trimSet,at(D)(-1.2,d),at(D)(1.2,d),low-.1,one+.55,dark,.05);hall.southDoor=doorOn(hall,[f.at(0,d),f.at(f.l,d)],f.a[0]-D,{kind:'surround',top:'flat',w:1.5,h:2.7,color:dark,leaf:'#544a40',flat:true,floor:low});
  // The two shafts of the chimney at the west end.
  for(const z of [-374.55,-373.25])lathe(trimSet,61.75,z,[[.78,top+1.2],[.72,top+5.2],[.86,top+5.4],[.86,top+5.9],[.5,top+6.3],[0,top+6.4]],8,['#a0523f']);
}
// Smith-Buonanno Hall, the gymnasium of 1907: tall windows under brick arches with dark panels between their storeys,
// gables with red copings, and a porch with a shaped gable in the corner behind.
function smithBuonanno(hall){
  const {set,trimSet,look,top,floor,levels,color,wall}=hall,dark='#3b3b38',red='#a9543f',at=axes(0,0);
  for(const f of wallsLike(hall,l=>l>10)){
    if(f.nz>.7){gymnasiumFront(hall,f,{dark,red});continue}
    bracketEave(hall,f.at,0,f.l,'#3a3836');const n=round(f.l/5.1),side=f.nx>.7?2.2:.9,bay=(f.l-side*2)/n;
    for(let k=0;k<n;k++){
      const u=side+(k+.5)*bay,frame=(a,v)=>f.at(u+a,v);
      wallPatch(hall,frame,-bay*.42,bay*.42,levels[1]+.2,top-.45,{win:'segment',w:bay*.8,h:4.7,sill:.35,c:'#7d4334',v:.03});wallPanel(trimSet,frame(-bay*.29,0),frame(bay*.29,0),levels[1]+2.1,levels[1]+3.05,dark,.06);
      if(f.nx<.7||k!==2)wallPatch(hall,frame,-1.8,1.8,floor+.5,levels[1]-.4,{win:'segment',n:3,w:.82,h:1.5,sill:.35,v:.03});
    }
    for(let k=0;k<=n;k++)prism(trimSet,oblong(f.at,side+k*bay-.4,side+k*bay+.4,-.05,.24),levels[1]+.1,top-.5,'#8b4c3c');
  }
  // Roofs, with a gable at every end and a skylight.
  const roof={kind:'gable',keep:true,color:look.rc,gable:color,over:.55,foot:wall.base,plan:hall.q,gableWin:null},ends={deep:3,t:red,win:'round',ww:1.3,wh:1.3,sill:1.3};
  capRoof(set,hall.q,top,look.rc);wingRoof(set,(u,v)=>at(-v,u),[-396.1,-368,-87.4,-72.9],top,.68,roof);wingRoof(set,at,[61.4,80,-379.9,-367.9],top,.68,{...roof,over:.08});
  for(const [a,b] of [[[72.8,-396.6],[87.6,-396.4]],[[61,-367.9],[61.1,-380]]]){const f=faceOf(a,b);copedGable(hall,(u,v)=>f.at(f.l/2+u,v),{...ends,w:f.l-.3,rise:(f.l/2)*.7})}
  prism(trimSet,oblong(at,82.4,84.6,-386,-381.6),top+1,top+3.7,'#c9d2cf');
  // The porch, with its shaped gable, faces the drive in the corner of the two wings.
  const q=oblong(at,68.9,72.6,-382.1,-379.9),y=min(...q.map(p=>elevation(...p)))-.6,high=y+5.6,f=faceOf(q[0],q[1]).at;
  eachEdge(q,(a,b)=>hallWall(set,a,b,y,high,color,1,null));capRoof(set,q,high-.1,red);partWall(q,y,high,hall.name);
  const shape=[[-1.95,0],[1.95,0],[1.95,.35],[1.3,.6],[.95,1.25],[.6,1.35],[.5,1.8],[0,2.05],[-.5,1.8],[-.6,1.35],[-.95,1.25],[-1.3,.6],[-1.95,.35]],line=(k,v,up)=>shape.map(([a,b])=>{const [x,z]=f(1.85+a*k,v);return [x,high+b*k+up,z]});
  skyTint.set(red);roofFace(trimSet,line(1.05,.1,0),skyTint);roofFace(trimSet,line(1.05,-.35,0),skyTint);hallFace(set,line(.88,.13,0).map((p,i)=>[...p,shape[i][0],shape[i][1]]),color,1,null);
  doorOn(hall,[q[0],q[1]],1.85,{kind:'fan',w:2.2,pair:true,leaf:dark,color:red,floor:y+1.5});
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
  // Its doors: in the middle, at the head of the terrace in stairs.js, on the south wing and at the north end.
  hall.porch=doorOn(hall,[[121.2,-365],[121.2,-390.2]],12.6,{kind:'surround',w:2.3,h:2.5,pair:true,leaf:'#26403c'});
  const west=wallsLike(hall,(l,nx,nz,a)=>nx<-.7&&l>20&&a[1]>-345)[0],south=wallsLike(hall,(l,nx,nz,a)=>nz>.7&&l>16&&a[1]>-341)[0],north=wallsLike(hall,(l,nx,nz)=>nz<-.7&&l>25)[0],mid=west.l/2;
  doorOn(hall,[north.a,north.b],14.6,{kind:'surround',w:2.4,pair:true,leaf:'#26403c'});doorsBy(hall,[[119.4,-365]],{kind:'hood',w:2.2,leaf:'#26403c'});
  doorOn(hall,[west.a,west.b],mid,{kind:'stoop',w:3.6,leaf:'#26403c'});alumnaePortal(hall,(u,v)=>west.at(mid+u,v));
  // The storey under the south wing, where the ground is lower.
  for(let k=0;k<5;k++){const u=(k+.5)*south.l/5;if(k!==2)wallPatch(hall,(a,v)=>south.at(u+a,v),-.95,.95,floor-2.75,floor-.2,{win:'sash',w:1.2,h:2.05,sill:.25})}
  alumnaePorch(hall,south,south.l/2);
  const loft={w:1.9,h:1.75,back:2.2,up:.5,in:1.2,kind:'hip',wall:'#8c8f88'};
  dormerRow(hall,{l:8,at:(u,v)=>west.at(u+.4,v)},1,loft);dormerRow(hall,{l:8,at:(u,v)=>west.at(u+west.l-8.4,v)},1,loft);dormerRow(hall,{l:9,at:(u,v)=>south.at(u+south.l/2-4.5,v)},3,{...loft,w:1.35});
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
  roofBox(hall,{w:31.5,d:11,h:2.7,c:'#eae9e0',wall:'plain',win:'two',bay:3.9,t:'#b9bfb9',lid:'#dfe2de',rc:'#e4e5e2'});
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

for(const name of ['Lincoln Field Building','Applied Math Building'])ownEntrance.add(name); // Made here and in westSide.js, not by halls.js.
// Lincoln Field Building: keystones over the arches, splayed lintels above them and three belts.
function lincolnField(hall){
  const {trimSet,levels,look,floor,front,trim}=hall;
  for(const f of wallsLike(hall,l=>l>12)){
    const n=round(f.l/look.bay),bay=f.l/n;prism(trimSet,oblong(f.at,0,f.l,-.05,.08),floor+2.02,floor+2.2,trim);
    for(let k=0;k<n;k++){
      const u=(k+.5)*bay,step=f.nz<-.7&&k===(n-1)/2;if(step)continue;const at=f.at;prism(trimSet,oblong(at,u-.16,u+.16,0,.18),floor+3.35,floor+4.1,trim);
      splayedLintel(trimSet,at,u,levels[1]+look.pane.many.sill+look.pane.many.h-.04,look.pane.many.w,trim);
    }
  }
  // The way in, photographed in 2024 and 2025: a porch of limestone with two columns and a balcony on it, and a tall arched window
  // between quoins above that, under one window and a tablet.
  const k=northKit(hall),{spot,set,color,top}=hall,[cx,cz]=front(-spot.mid,0),f=northFace(cx,cz,spot.nx,spot.nz),lime='#d6cfbf',fine=trimSet,Y=levels[1],D=1.55;
  const blank=(y,Y)=>hallWall(set,f(1.75,.04),f(-1.75,.04),y,Y,color,1,null);blank(floor+.2,Y-.16);blank(Y+.16,levels[2]-.16);blank(levels[2]+.16,top-.45);
  k.step(k.area(f,-2.6,2.6,-.1,D+.25),k.lowest(k.area(f,-2.6,2.6,0,D+.4)),floor,'#c4bdae');k.flight(f,-2.2,2.2,D+.25,floor,{c:'#bab3a5'});
  k.box(f,-2.75,2.75,0,.16,floor-.6,floor+3.35,lime);for(const s of [-1,1]){k.box(f,s*2.1-.5,s*2.1+.5,.1,.5,floor,floor+3.35,lime);k.box(f,s*2.1-.14,s*2.1+.14,.5,.53,floor+1,floor+2.4,northGlass);const [x,z]=f(s*1.2,D-.3);lathe(fine,x,z,[[.36,floor],[.36,floor+.14],[.28,floor+.2],[.24,floor+3.05],[.33,floor+3.2],[.36,floor+3.35]],10,[lime]);k.solid(k.area(f,s*1.2-.28,s*1.2+.28,D-.58,D-.02),floor-.4,floor+3.4)}
  k.solid(k.area(f,-2.6,-1.6,0,.5),floor-.4,floor+3.4);k.solid(k.area(f,1.6,2.6,0,.5),floor-.4,floor+3.4);
  k.box(f,-1.72,1.72,0,D,floor+3.35,floor+3.95,lime);k.box(f,-2.75,-1.72,0,.6,floor+3.35,floor+3.95,lime);k.box(f,1.72,2.75,0,.6,floor+3.35,floor+3.95,lime);k.box(f,-1.95,1.95,0,D+.25,floor+3.95,floor+4.15,'#e4dfd0');k.box(f,-2.9,2.9,0,.75,floor+3.95,floor+4.15,'#e4dfd0');k.over(k.area(f,-1.72,1.72,0,D),floor+3.35,floor+4.15);
  railings(trimSet,[f(-1.8,.1),f(-1.8,D+.05),f(1.8,D+.05),f(1.8,.1)],floor+4.15,.75,'#e4dfd0',.24,3.6);
  hall.porch=k.door(f,0,floor,{v:.17,pair:true,leaf:'#26282a',color:lime,tall:2.3});
  const y=Y+.42,h=3.65,r=1.05;for(let i=0;i<8;i++)k.box(f,-r-(i%2?.62:.42),r+(i%2?.62:.42),.04,.14,y+i*.36,y+i*.36+.35,trim);
  archRing(trimSet,f,0,y+h-r,r,r+.5,.14,trim,{n:9});archPanel(trimSet,f,0,.15,r,y,y+h,'#efeae0');archPanel(trimSet,f,0,.17,r-.1,y+.1,y+h-.1,northGlass);
  for(const u of [-.42,.42])k.box(f,u-.03,u+.03,.17,.2,y,y+h-r,'#efeae0');k.box(f,-r,r,.17,.24,y+h-r-.1,y+h-r+.1,'#efeae0');for(let i=1;i<4;i++)k.box(f,-r,r,.17,.2,y+i*.62-.02,y+i*.62+.02,'#efeae0');for(let i=1;i<6;i++){const t=i*PI/6;k.bar(f,.25*cos(t),y+h-r+.25*sin(t),(r-.08)*cos(t),y+h-r+(r-.08)*sin(t),.045,.2,'#efeae0')}
  k.box(f,-.24,.24,.1,.24,y+h-.05,y+h+.62,trim);k.pane(f,0,levels[2]+.85,1.9,1.9,'pair',{v:.08});k.box(f,-1.3,1.3,0,.12,top-.42,top+.35,trim);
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
// Pembroke Hall: two storeys over a high basement. At both ends a gable as wide as the hall runs up into a tall chimney;
// on Meeting Street two smaller ones rise through the eaves beside a bay with a battlement, over a deep arch.
function pembrokeHall(hall){
  const {set,trimSet,front,top,color,trim,floor,look}=hall,rise=9;
  for(const u of [7.3,-7.3])copedGable(hall,(a,v)=>front(u+a,v),{w:5,rise:3.4,y:top+1,low:top,out:.15,deep:6,t:trim,win:'arch',ww:0,wh:0});
  for(const u of [7.3,-7.3]){
    // The window of the gable begins under the eaves.
    const at=(a,v)=>front(u+a,v);for(const [a,b] of [[-2.5,2.5]])hallWall(set,at(a,.15),at(b,.15),top-.5,top+1.02,color,1,null);wallPatch(hall,at,-1.5,1.5,top-.35,top+3.1,{win:'arch',w:2.5,h:3.1,sill:.15,v:.18});
  }
  for(const f of wallsLike(hall,(l,nx)=>abs(nx)>.9&&l>12)){
    const at=(u,v)=>f.at(f.l/2+u,v),[x,z]=at(0,.16);
    copedGable(hall,at,{w:f.l,rise,t:trim,out:.02,deep:1});
    for(const s of [-1,1])wallPatch(hall,(u,v)=>at(s*3.6+u,v),-2.15,2.15,floor-2.35,floor-.4,{win:'arch',n:4,w:.78,h:1.6,sill:.15,v:.04});
    for(const s of [-1,1])wallPatch(hall,(u,v)=>at(s*3.5+u,v),-1.3,1.3,top-.25,top+3.55,{win:'arch',w:2.1,h:3.3,sill:.3,v:.05});
    chimney(set,trimSet,x,z,f.at(1,0)[0]-f.at(0,0)[0],f.at(1,0)[1]-f.at(0,0)[1],elevation(...at(0,.6))-.5,top+rise+4,2,1,color,trim);
  }
  // The windows of the basement stand in rows of small arches.
  for(const u of [-10.4,-5.2,5.2,10.4]){const deep=u>0?1.05:1.6;wallPatch(hall,(a,v)=>front(u+a,v),-1.5,1.5,floor-deep,floor-.2,{win:'arch',n:3,w:.7,h:deep-.3,sill:.1,v:.04})}
  // A cornice on brackets along both eaves, none across the gables.
  for(const f of wallsLike(hall,(l,nx,nz)=>nz>.9&&l>20||nz<-.9&&l<14&&l>4)){
    for(const [a,b] of f.l>20?[[0,2.9],[8.5,10.6],[15.4,17.5],[f.l-2.9,f.l]]:[[0,f.l]])bracketEave(hall,f.at,a,b,'#3a3430');
  }
  // The bay's crown.
  const s=0,q=[front(s-2.35,0),front(s-1.3,1.6),front(s+1.3,1.6),front(s+2.35,0)],y=top+3;
  for(let e=0;e<3;e++){const f=faceOf(q[e],q[e+1]),n=e===1?4:3;for(let k=0;k<n;k++)prism(trimSet,oblong(f.at,(k+.2)*f.l/n,(k+.8)*f.l/n,-.3,.1),y,y+.55,trim)}
  hall.porch=doorOn(hall,[[81.4,-321.4],[55.4,-321.2]],13,{kind:'arch',w:4,h:3.6,color:'#a8553f',pair:true,leaf:'#3a3532',flat:true});
  pembrokeForecourt(hall);
}
// Before Pembroke Hall, photographed in 2023: two flights of brownstone (terraceList in stairs.js), the lower one between piers at the
// sidewalk, the upper one between brick piers at the wall. Beside them beds of ivy, the right one behind a wall of dark slate.
function pembrokeForecourt({trimSet,floor:F}){
  const front=-316.75,brown='#96604c',at=axes(0,0),pier=(l,r,n,s,y,c,wall)=>{const q=oblong(at,l,r,n,s),low=min(...q.map(p=>elevation(...p)),6.6)-.4;if(wall)eachEdge(q,(a,b)=>hallWall(hallSurface(l,n),a,b,low,y,c,1));else prism(trimSet,q,low,y,c);prism(trimSet,oblong(at,l-.06,r+.06,n-.06,s+.06),y,y+.14,brown);solidPart(q,low,y+.14-low)};
  for(const s of [-1,1]){pier(68.4+s*2.95-.4,68.4+s*2.95+.4,-321.3,-319.7,F+.25,'#a0452f',true);pier(68.4+s*2.65-.4,68.4+s*2.65+.4,-317.55,front,7.42,brown)}
  for(const s of [-1,1]){handrail(trimSet,at,68.4+s*1.15,-320.85,8.28,-318.95,7.22);const q=[68.4+s*1.15-.04,68.4+s*1.15+.04,-320.9,-318.9];solidPart(oblong(at,...q),7.2,1.9).underside=.01}
  handrail(trimSet,at,68.4,-317.75,7.22,-316.55,6.6);
  // The beds: [from x, to x, height there and here, what holds them].
  const r=penRandom(172),bed=(x,X,y,Y,slate)=>{
    const n=round(abs(X-x)/2.6),P=(k,z,h)=>[lerp(x,X,k/n),h,z],top=k=>lerp(y,Y,k/n),c=slate?'#79756e':brown;
    for(let k=0;k<n;k++){
      const [a,b]=x<X?[k,k+1]:[k+1,k],A=P(a,front,0),B=P(b,front,0),low=min(elevation(A[0],front+.2),elevation(B[0],front+.2))-.4,l=B[0]-A[0];
      hallFace(hallSurface(A[0],front),[[A[0],low,front,0,low],[B[0],low,front,l,low],[B[0],top(b),front,l,top(b)],[A[0],top(a),front,0,top(a)]],c,slate?wallKinds.slate:0);
      skyTint.set(slate?'#a39f96':'#a5705b');roofFace(trimSet,[[A[0],top(a)+.02,front+.04],[B[0],top(b)+.02,front+.04],[B[0],top(b)+.02,front-.4],[A[0],top(a)+.02,front-.4]],skyTint);
      skyTint.set(['#5b6d3b','#546637','#63733f'][k%3]);roofFace(trimSet,[[A[0],top(a)-.02,front-.38],[B[0],top(b)-.02,front-.38],[B[0],top(b)-.02,-321.3],[A[0],top(a)-.02,-321.3]],skyTint);
      solidPart(rect(A[0],B[0],-321.3,front),low,max(top(a),top(b))-low);
      for(let i=0;i<5;i++){const t=r(),X0=lerp(A[0],B[0],t),h=lerp(top(a),top(b),t),w=.32+r()*.25;lathe(trimSet,X0,lerp(-320.7,front-.75,r()),[[w,h-.05],[w*.75,h+.14+r()*.1],[0,h+.24+r()*.08]],6,[['#4f6636','#5f7440','#6d7d47'][floor(r()*3)]])}
    }
    const e=X,g=min(elevation(e,front),elevation(e,-321))-.4,s=x<X;const q=s?[[e,g,front],[e,g,-321.3]]:[[e,g,-321.3],[e,g,front]];hallFace(hallSurface(e,front),[[...q[0],0,g],[...q[1],4.5,g],[q[1][0],Y,q[1][2],4.5,Y],[q[0][0],Y,q[0][2],0,Y]],c,slate?wallKinds.slate:0);
  };
  bed(71.45,81.4,6.95,6.25,true);bed(65.35,59.4,7.12,7.3,false);
}
// Watson Institute, Rafael Viñoly, 2002: a long bar of brick with windows in frames that tilt out of it. At its south end the
// storeys reach out past each other round a glass stair; two glass boxes on brick plinths look into Starr Plaza, joined to
// the bar by glass bridges, with a brick tower between them.
const watsonGlass='#a9c0c2',watsonSteel='#dfe5e1',watsonPlan=[247.2,185.7,257.1,185.7,257.1,190.7,258,190.7,257.9,188.6,264.4,188.6,264.4,259,247.2,259,247.2,240,251.6,240,251.6,229,247.2,229];
// A box of glass between steel posts: panes about `bay` wide in `rows`, its edges `shut` left open to the wall behind them.
function glassBox(hall,q,low,high,{bay=1.45,rows=3,shut=[],under=false}={}){
  const {set,trimSet,wall,name}=hall;
  eachEdge(q,(a,b,i)=>{
    if(shut.includes(i))return;const f=faceOf(a,b),n=max(1,round(f.l/bay)),h=(high-low)/rows;
    hallWall(set,a,b,low,high,watsonGlass,0,{kind:'ribbon',trim:watsonSteel,bay:f.l/n,count:n,w:99,h:h*1.24,sill:-h*.12,floor:h,tone:4});
    // The sky in the upper panes.
    for(let k=0;k<n;k++)for(let r=0;r<rows;r++){const v=(k*3+r*2+i)%7;if(v<4)wallPanel(trimSet,f.at((k+.07)*f.l/n),f.at((k+.93)*f.l/n),low+h*(r+(v%2?.42:.06)),low+h*(r+.95),['#b9d6df','#9cc3d0','#c9dfe2','#86b1c1'][v],.02)}
    for(let k=0;k<=n;k++){const u=k*f.l/n;prism(trimSet,oblong((u,v)=>f.at(u,-v),u-.05,u+.05,-.13,0),low,high,watsonSteel,false)}
    for(let r=1;r<rows;r++)wallPanel(trimSet,a,b,low+h*r-.05,low+h*r+.05,'#7f8f92',.09);
  });
  moulding(trimSet,q,high-.12,high+.12,.12,watsonSteel);moulding(trimSet,q,low-.1,low+.08,.06,watsonSteel);capRoof(set,q,high+.04,'#5b5c5e');
  if(under)flipped(trimSet,q,low-.08,'#8f8f8a');partWall(q,low,high,name).underside=under?.01:undefined;
}
function watsonInstitute(hall){
  const {set,trimSet,levels,floor:F,color,reach,name,wall}=hall,frame='#d8d2c0',glass='#a3b9bd',at=axes(0,0),box=(l,r,n,s)=>[[l,n],[r,n],[r,s],[l,s]];
  const window=(f,u,y)=>{
    const P=(u,y,v)=>{const [x,z]=f.at(u,v);return [x,y,z]},w=1.05,h=2.1,o=.7;
    skyTint.set(glass);roofFace(trimSet,[P(u-w+.1,y+.12,o-.04),P(u+w-.1,y+.12,o-.04),P(u+w-.1,y+h-.1,.1),P(u-w+.1,y+h-.1,.1)],skyTint);
    skyTint.set(frame);for(const s of [-1,1]){roofFace(trimSet,[P(u+s*w,y,0),P(u+s*w,y,o),P(u+s*w,y+h,.06),P(u+s*w,y+h,0)],skyTint);roofFace(trimSet,[P(u+s*w,y,o+.02),P(u+s*(w-.12),y,o+.02),P(u+s*(w-.12),y+h,.1),P(u+s*w,y+h,.1)],skyTint)}
    roofFace(trimSet,[P(u-w,y,o+.02),P(u+w,y,o+.02),P(u+w,y+.13,o-.01),P(u-w,y+.13,o-.01)],skyTint);roofFace(trimSet,[P(u-w,y,0),P(u+w,y,0),P(u+w,y,o),P(u-w,y,o)],skyTint);
  };
  // Part of the building in brick, from `low` to `high`; one that hangs in the air has a pale underside.
  const mass=(q,low,high,{hang,shut=[],lid=true}={})=>{
    eachEdge(q,(a,b,i)=>{if(!shut.includes(i))hallWall(set,a,b,hang?low:min(elevation(...a),elevation(...b))-.6,high,color,hall.kind)});
    if(lid){capRoof(set,q,high-.16,hall.look.rc);moulding(trimSet,q,high-.05,high+.1,.07,'#6d4436')}
    if(hang)flipped(trimSet,q,low,'#b39b80');partWall(q,hang?low:wall.base,high,name).underside=hang?.01:undefined;
  };
  const west={at:(u,v=0)=>[247.2-v,u]},east={at:(u,v=0)=>[264.4+v,-u]}; // Places along the two long fronts.
  // ---------- The front on Thayer Street: two storeys over the doors, with the glass of the hall behind them
  mass(box(247.2,251.6,229,240),0,levels[2]+.55,{shut:[0,1,2]});
  hallWall(set,[251.62,240],[251.62,229],levels[2]+.5,reach-.2,watsonGlass,0,{kind:'curtain',trim:watsonSteel,bay:1.4,count:8,w:99,h:3.9,sill:0,floor:3.9,tone:4});
  for(let k=-11;k<12;k++){const z=225.2+k*3.46;if(z<262)window(west,z,levels[1]+.75);if(z<228.5||z>240.5)window(west,z,levels[2]+.7)}
  for(let k=0;k<22;k++){const z=190.6+k*3.3;if(z>262||z>196&&z<208.5)continue;window(east,-z,levels[2]+.7);if(!(z>240&&z<253))window(east,-z,levels[1]+.75)}
  const roofs='#4f5054';
  // One storey reaches out to either side of the doors.
  for(const q of [[[242.7,199.4],[247.2,199.4],[247.2,218.9],[242.7,218.9]],[[244.6,246],[247.2,246],[247.2,259],[242.2,259]]]){
    mass(q,0,levels[1]+.7,{shut:[1]});const f=faceOf(q[3],q[0]),n=floor(f.l/4.6);
    for(let k=0;k<n;k++)hallWall(set,f.at((k+.5)*f.l/n-1.8,.04),f.at((k+.5)*f.l/n+1.8,.04),F+.7,F+2.6,'#3f3630',0,{kind:'ribbon',trim:'#3f3630',bay:1.8,count:2,w:99,h:2.4,sill:-.25,floor:1.9,tone:3});
  }
  // The dark opening round the doors.
  const bronze='#80664c',front=[[247.2,244.2],[247.2,227.8]],f=faceOf(...front);
  wallPanel(trimSet,...front,F-.05,levels[1]-.45,'#2b2723',.02);hallWall(set,f.at(.3,.04),f.at(f.l-.3,.04),F,levels[1]-1,'#4b3b2f',0,{kind:'curtain',trim:bronze,bay:1.5,count:10,w:99,h:3.2,sill:0,floor:3.2,tone:0});
  hall.porch=doorOn(hall,front,10,{kind:'glass',w:5.4,h:2.9,d:1.5,color:bronze});wallPanel(trimSet,...front,levels[1]-1,levels[1]-.4,'#4b332c',.1);
  // ---------- The south end: the third storey hangs over the second, and that one over the ground
  mass(box(247.2,253.7,259,266),levels[2]-.45,reach,{hang:true,shut:[0]});
  mass(box(247.2,253,259,262),levels[1]-.45,levels[2]-.4,{hang:true,shut:[0],lid:false});
  mass(box(259.4,264.4,259,263.3),levels[1]-.45,reach,{hang:true,shut:[0]});
  const stair=box(254.8,258.7,258.8,266.3);mass(stair,0,F+2.8,{shut:[0]});glassBox(hall,stair,F+2.8,reach+1.7,{bay:1.25,shut:[]});
  // The flights inside show through the glass.
  for(const e of [1,2,3])for(let k=0;k<4;k++){const a=stair[e],b=stair[(e+1)%4],g=faceOf(a,b),y=F+3.4+k*2.6,P=(u,y)=>{const [x,z]=g.at(u,.03);return [x,y,z]},[y0,y1]=k%2?[y,y+2]:[y+2,y];skyTint.set('#e9ece6');roofFace(trimSet,[P(.2,y0),P(g.l-.2,y1),P(g.l-.2,y1+.3),P(.2,y0+.3)],skyTint)}
  doorOn(hall,[[264.4,259],[247.2,259]],11.2,{kind:'glass',w:1.7,h:2.5,d:.9,color:bronze,canopy:false});
  // ---------- Towards the plaza: a low wing under a terrace, the tower, and the glass boxes
  const wing=[[264.4,211.1],[268.4,211],[268.4,226.3],[264.4,226.3]];mass(wing,0,levels[1]+.5,{shut:[3]});
  railings(trimSet,[wing[0],wing[1],wing[2],wing[3]],levels[1]+.5,.75,'#2f3234',.3,3);
  for(const z of [215,222.4])wallPatch(hall,(u,v)=>[268.4+v,z-u],-1.2,1.2,F+.5,F+2.5,{win:'sheet',t:'#2f2d2b',v:.05,tone:4});
  doorOn(hall,[[264.4,226.3],[264.4,241.3]],8.7,{kind:'glass',w:5,h:3,d:1.5,color:bronze});
  const tower=box(257,264.6,198.6,206.8);eachEdge(tower,(a,b)=>hallWall(set,a,b,reach-.4,reach+4.2,color,hall.kind));capRoof(set,tower,reach+4.05,hall.look.rc);moulding(trimSet,tower,reach+4.05,reach+4.25,.08,'#6d4436');skyWall(tower,wall.base,reach+4.2,name);
  for(let i=0;i<9;i++)wallPanel(trimSet,[262.9,206.8],[259,206.8],reach+.5+i*.36,reach+.74+i*.36,'#5f3228',.05);
  const plinth=F+3.8;
  mass([[264.4,193.7],[284.2,193.6],[284.3,206.5],[264.4,206.6]],0,plinth,{shut:[3]});glassBox(hall,box(270.6,282.6,194.3,205.9),plinth,F+13);
  mass([[264.4,241.4],[281,241.5],[280.6,252.1],[264.4,252.5]],0,plinth,{shut:[3]});glassBox(hall,box(270.4,280,241.9,251.9),plinth,F+13);
  railings(trimSet,[[282.8,193.9],[284,193.9],[284.1,206.2],[282.8,206.2]],plinth,.95,'#2f3234',.3,3);
  for(const x of [271.5,278.8])wallPatch(hall,(u,v)=>[x-u,206.55+v],-1.3,1.3,F+.4,F+2.3,{win:'sheet',t:'#2f2d2b',v:.05,tone:4});
  for(const [n,s] of [[196.6,203.6],[243.8,249.4]])glassBox(hall,box(264.3,270.7,n,s),F+5.9,F+9.6,{bay:3.1,rows:2,shut:[1,3],under:true});
  // The brick planters on Thayer Street.
  for(const [n,s] of [[220.6,227.1],[237.4,244.6]]){
    const q=oblong(at,243.6,246.9,n,s),y=min(...q.map(p=>elevation(...p)))-.3,high=y+1.15;eachEdge(q,(a,b)=>hallWall(set,a,b,y,high,color,1,null));prism(trimSet,q,high,high+.12,'#7a4133');solidPart(q,y,1.27);
    for(let z=n+1;z<s-.6;z+=1.5)bush(trimSet,245.2,z,1.7,1.5,'#4c7040');
  }
  // Clipped shrubs and flowers towards Charlesfield Street.
  for(let x=260.4;x<285;x+=1.7){const z=264.7+(x*3.7%1)*.5;if(wayGap(x,z)>.9)bush(trimSet,x,z,1.9,1.6+(x*2.3%1)*.5,x%3<1?'#5a7a48':'#41633a');if(wayGap(x,z+1.2)>.45)bush(trimSet,x+.6,z+1.2,.7,.45,['#c8443c','#ece7da','#d9b24a'][floor(x)%3])}
  wallLetters((u,v)=>at(243.6-v,223.8+u),0,elevation(243.6,223.8)+.5,'WATSON INSTITUTE',4.6,.4,'#ecd9bd','#8c4d3d',.05,'Arial,sans-serif');
}
// Stephen Robert Hall, 2018: glass towards Starr Plaza, boards of pale wood between the windows elsewhere. Two storeys of glass
// curve on over a white arcade in front of the older house on the corner, whose clapboards show underneath.
const robertPlan=[301.5,222.8,332.7,222.6,332.8,240,332,240,331.9,245.3,330,246,311,246.1,305.4,240.4,304.5,233.7,300.9,234.1,300.4,228.3];
function robertHall(hall){
  const {set,trimSet,levels,floor:F,reach,name}=hall,wood='#bba99d',white='#eceeea';
  stripes(hall,{gap:4.2,w:1.5,c:wood,from:1,step:2.1});
  // At the corner towards the lawn the boards come down to the ground, and a steel post stands at each fold.
  for(const [a,b] of [[[300.9,234.1],[300.4,228.3]],[[300.4,228.3],[301.5,222.8]]]){const f=faceOf(a,b);for(let i=0;i<3;i++)for(const u of i%2?[.2,2.8,5.2]:[1.4,4.1])if(u+.9<f.l)wallPanel(trimSet,f.at(u),f.at(u+.9),levels[i]+.16,levels[i+1]-.16,wood,.1)}
  for(const [x,z] of [[300.9,234.1],[305.4,240.4],[330,246],[332.7,222.6]])prism(trimSet,ringOf(x,z,.22,4),F-.4,reach,'#b9c1c0',false);
  roofBox(hall,{at:[315,225.6],w:12.6,d:5.8,h:2.3,c:'#eef0ec',wall:'panel',rc:'#dfe1dc'});
  // Brook Street: a wall of boards with the names under a thin roof, the door beside it.
  const brook=[[332,240],[331.9,245.3]],f=faceOf(...brook).at;wallPanel(trimSet,f(3.05),f(5.25),F-.3,levels[1]-.5,wood,.06);prism(trimSet,oblong((u,v)=>f(u,-v),-.1,5.4,-1.9,0),levels[1]-.45,levels[1]-.2,'#a9b0ae');
  wallLetters(f,4.15,F+2.9,'WATSON INSTITUTE',1.9,.2,'#eceae4',wood,.09,'Arial,sans-serif');wallLetters(f,4.15,F+2.62,'STEPHEN ROBERT ’62 HALL',1.9,.16,'#eceae4',wood,.09,'Arial,sans-serif');
  doorOn(hall,[[305.4,240.4],[304.5,233.7]],3.2,{kind:'glass',w:2.6,h:2.7,d:.4,color:'#9aa8a4',canopy:false});
  // The older house, and the bridge of glass along it.
  const house=gabledBlock(hall,{a:[317.5,249],b:[333.5,248.9],deep:13.5,h:9.9,n:3,c:'#d3b59b',win:'many',bay:2.9,t:'#f1efe8',pitch:.5,rc:'#5a5a5e',rw:'shingle',gwin:0,over:.5}),gable=[[317.5,262.5],[317.5,249]];
  hallWall(set,faceOf(...gable).at(5.9,.03),faceOf(...gable).at(7.6,.03),house.top+1.2,house.top+2,'#f1efe8',0,{kind:'pair',trim:'#f1efe8',bay:1.7,count:1,w:1.5,h:.7,sill:.05,floor:.8,tone:0});
  prism(trimSet,ringOf(329,254.2,.7,4),house.top+1.5,house.top+4.6,'#8a4638');
  doorOn(hall,[[333.5,262.5],[317.5,262.5]],8,{kind:'portico',w:3.4,d:1.8,color:'#f1efe8',floor:elevation(325.5,263.6)+.35});
  const wing=[[311,246.1],[316.6,246.1],[317.4,250],[317.3,262.3],[315.4,262.3],[314.7,254.5],[313.6,249.6]],low=levels[1]-.15,high=levels[1]+5.7;glassBox(hall,wing,low,high,{bay:1.15,rows:2,shut:[0,2],under:true});
  // White posts under it and before the glass, with a flat beam along their heads.
  const post=(x,z)=>{prism(trimSet,oblong((u,v)=>[x+u,z+v],-.11,.11,-.11,.11),elevation(x,z)-.2,low,white,false);block(x,z,.24,.24,3.6)};
  for(const [x,z] of [[315.6,261.8],[315.2,257.4],[314.7,253.2],[313.6,249.6]])post(x,z);
  const walk=[[302.4,235.2],[303.5,240.9],[307.2,244.9],[311,248.4],[313.6,249.6]];
  for(let i=0;i<4;i++){const g=faceOf(walk[i],walk[i+1]);post(...walk[i]);prism(trimSet,oblong((u,v)=>g.at(u,-v),0,g.l,-.12,.12),low-.05,low+.2,white);for(let u=.4;u<g.l;u+=1.1){const [x,z]=g.at(u),n=g.at(u,1),d=[x-n[0],z-n[1]];if(i<3)prism(trimSet,[[x-.05,z],[x+.05,z],[x+d[0]*1.7+.05,z+d[1]*1.7],[x+d[0]*1.7-.05,z+d[1]*1.7]],low,low+.12,white)}}
}
// Prince Lab: folds of white concrete from side to side reach far out over walls of brown brick, with glass in their ends.
function princeLab(hall){
  const {set,trimSet,top,levels,reach,wall,name}=hall,white='#e9e7dd',[f,g]=wallsLike(hall,l=>l>60),n=16,w=f.l/n,deep=hypot(f.a[0]-g.b[0],f.a[1]-g.b[1]);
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
    for(let k=0;k<3;k++){const u=i*w+1.2+(k*3.7+i*1.9)%2.9,y=levels[1]+1.4+(k*1.3+i*.7)%2.6;wallPanel(trimSet,e.at(u),e.at(u+.34),y,y+.34,'#343b40',.04)}
  }
  for(const {a,b} of wallsLike(hall,l=>l>5))wallPanel(trimSet,a,b,levels[1]-.3,levels[1]+.05,'#b3afa4',.35);
  skyWall(hall.q,wall.base,reach+1.4,name);
  // From the air (March 2026): two small machines on the south half and little vents in rows on the folds.
  for(const x of [366,383])roofBox(hall,{at:[x,-27],w:2.6,d:3.4,h:1.5,y:reach+1.6,c:'#9ea5a5',wall:'seam'});
  for(const z of [-41,-27.5])for(let i=0;i<6;i++){const x=369+i*11.2;if(z<-40||i>1)prism(trimSet,oblong(axes(x,z),-.7,.7,-.45,.45),reach+1,reach+2.3,'#c6c9c5')}
}
// Medical Research Lab: its windows stand in tall strips of cast stone, and its arch steps back four times.
function medicalLab(hall){
  const {trimSet,levels,top,look,front,floor,spot}=hall,stone='#cbbb9d',{w,h,sill}=look.pane.arch;
  for(const f of wallsLike(hall,l=>l>12)){
    const n=round(f.l/look.bay);for(let k=0;k<n;k++){const u=(k+.5)*f.l/n;for(let i=0;i<levels.length;i++){const y=i?levels[i-1]+sill+h-.02:floor-.3,Y=i<levels.length-1?levels[i]+sill+.02:top-.4;if(Y>y)wallPanel(trimSet,f.at(u-w/2-.05,0),f.at(u+w/2+.05,0),y,Y,stone,.05)}}
  }
  const u=-spot.mid,y=floor+4-1.6;for(let i=0;i<4;i++){archRing(trimSet,front,u,y,1.6+i*.26,1.88+i*.26,.24+i*.09,stone,{shade:.96-i%2*.08});for(const s of [-1,1])prism(trimSet,oblong(front,u+s*(1.73+i*.26)-.14,u+s*(1.73+i*.26)+.14,0,.24+i*.09),floor-.5,y,stone)}
  // On the roof two white stacks and pale blue machinery stand toward Arnold Lab.
  const Y=hall.reach-.1;for(const x of [174.3,176.4])lathe(trimSet,x,-56.6,[[.95,Y],[.55,Y+.7],[.55,Y+2.6],[.8,Y+2.7],[.8,Y+3.9],[.6,Y+4]],8,['#e9e6e2']);
  prism(trimSet,[[179.4,-55.4],[183,-55.4],[183,-51.6],[179.4,-51.6]],Y,Y+2.4,'#b5c9d8');prism(trimSet,[[180,-54.8],[182.2,-54.8],[182.2,-52.8],[180,-52.8]],Y+2.4,Y+3.6,'#c3d3de');
}
// 85 Waterman Street: panels of stone balusters in the parapet, under the greenhouse.
function watermanParapet(hall){
  const {trimSet,top,look}=hall;moulding(trimSet,hall.q,top-.55,top-.27,.06,hall.trim);moulding(trimSet,hall.q,top+.2,top+.32,.05,hall.trim);
  for(const f of wallsLike(hall,l=>l>11)){
    const n=round(f.l/look.bay);for(let k=0;k<n;k++){const u=(k+.5)*f.l/n;wallPanel(trimSet,f.at(u-.95),f.at(u+.95),top+.32,top+1.24,hall.trim,.06);for(let i=0;i<6;i++)wallPanel(trimSet,f.at(u-.8+i*.28),f.at(u-.66+i*.28),top+.42,top+1.12,'#8d806b',.08)}
  }
}
// Churchill House: splayed stone lintels over the windows of the street front.
function churchillLintels(hall){
  const {trimSet,levels,look}=hall;
  for(const f of wallsLike(hall,(l,nx,nz)=>nz<-.7&&l>5)){const n=max(1,round(f.l/(look.bay||3.1)));for(const i of [0,2])for(let k=0;k<n;k++){const u=(k+.5)*f.l/n,[x,z]=f.at(u);if(i||hypot(x-hall.spot.x,z-hall.spot.z)>3.4)splayedLintel(trimSet,f.at,u,levels[i]+2.72,1.15,hall.trim,.36)}}
}
