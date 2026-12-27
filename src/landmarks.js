// The halls round the Greens, drawn with the same walls, windows and roofs as the buildings from the map (halls.js).
// Each is modelled facing local +z with its steps, doors and towers, and is then moved to its place (see `site`);
// `dress` keeps its walls and roof for later, when that place is known.
const dressed=[];
// `outline`: [x, z] corners in the model's own frame, front edge first from right to left; without one, its rectangle.
function dress(g,look,outline){
  const wall=g.userData.hall,[w,d]=g.userData.size;g.userData.dressed=true;
  dressed.push({g,wall,look,q:outline||[[w/2,d/2],[-w/2,d/2],[-w/2,-d/2],[w/2,-d/2]]});return g;
}
function raiseLandmarks(){
  for(const {g,wall,look,q} of dressed.splice(0)){
    const s=sin(g.rotation.y),c=cos(g.rotation.y),x=g.position.x,z=g.position.z,at=([u,v])=>[x+u*c+v*s,z-u*s+v*c],front=max(...q.map(a=>a[1])),[X,Z]=at([0,front]);
    let l=0;eachEdge(q,(a,b)=>{if(a[1]>front-.05&&b[1]>front-.05)l=max(l,abs(a[0]-b[0]))});
    // From the middle of the front, u runs to the left as one looks at it.
    raiseHall({door:null,quiet:true,...look,floorAt:wall.base+(look.base??.5),spot:{x:X,z:Z,ux:-c,uz:s,nx:s,nz:c,l,mid:0}},new Float32Array(q.map(at).flat()),[],wall,'');
  }
}
// A front whose parts step forward: [to, z] from right to left, and the same on the back unless `back` differs.
function stepped(half,parts,back=parts){
  const line=(p,turn)=>{const out=[];let x=half;for(const [to,z] of p){out.push([x*turn,z*turn],[to*turn,z*turn]);x=to}return out};
  return [...line(parts,1),...line(back,-1)];
}
// Steps of stone up to a door, `y` high, with an iron rail on either side.
function stoop(g,w,y,n,run=.36,color='#b9ad9c',other='#c6bbaa',rails=true){
  n=max(n,Math.ceil(y/.185));markDoor(g,w,(n-1)*run+.9,y);
  for(let i=0;i<n;i++)solidTurned(box(g,i%2?color:other,0,(i+.5)*y/n,((n-i-1)*run+.9)/2,w,y/n,(n-i-1)*run+.9)).step=true;
  if(rails)for(const s of [-1,1]){
    const x=s*(w/2-.12),end=(n-1)*run+.8;rod(g,iron,[x,y+.86,.7],[x,y/n+.86,end],.035);
    for(const [z,h] of [[.7,y],[end,y/n]])box(g,iron,x,h+.42,z,.06,.86,.06);
  }
}
// A door at the height of the floor: `head` is what stands over it.
function portal(g,y,{w=1.7,h=2.5,leaf='#28504f',frame='#e9e2d2',head='flat',light=.55}={}){
  const f=group(g,0,y,0),pair=w>1.3,n=pair?2:1,shade='#'+new T.Color(leaf).multiplyScalar(.74).getHexString();
  box(f,frame,0,(h+light)/2,.05,w+.44,h+light+.3,.14);box(f,leaf,0,h/2,.13,w,h,.08);
  for(let i=0;i<n;i++)for(const [a,b] of [[.18,.95],[1.1,h-.2]])box(f,shade,(i-(n-1)/2)*w/n,(a+b)/2,.175,w/n-.28,b-a,.03);
  ball(f,'#d9b260',pair?.12:w/2-.16,1.05,.22,.055);
  if(head==='fan'){fanlight(f,0,h+.12,.08,w/2,frame,5);arch(f,frame,0,h+.12,.02,w/2,.24,.2)}
  else if(light)box(f,glassMat,0,h+light/2+.04,.13,w,light-.1,.06);
  if(head==='hood'||head==='ped'){box(f,frame,0,h+light+.26,.3,w+1,.22,.7);for(const s of [-1,1])box(f,frame,s*(w/2+.34),(h+light)/2+.05,.12,.3,h+light+.1,.24)}
  if(head==='ped')pediment(f,0,h+light+.4,.3,w+1.2,.62,.74,frame,frame);
}
// A gable that stands on a wall: `at` runs along it (u) and out of it (v).
function frontGable(hall,at,{w=7,pitch=.55,up=0,deep=6,win='round',ww=1.2,wh=1.2,sill=.5,c,rc,trim=true,out=0}={}){
  const {look,set,trimSet,top,wall}=hall,y=top+up,r=w/2*pitch;
  wingRoof(set,(u,v)=>at(v,-u),[-out-.02,deep,-w/2,w/2],y,pitch,{kind:'gable',keep:true,color:rc||look.rc,gable:c||look.c,gableKind:wallKinds[look.w||'brick'],over:.35,foot:wall.base,gableWin:win?{kind:win,trim:look.wt||hall.trim,w:ww,h:wh,sill,tone:0}:null});
  if(!trim)return;
  const P=(u,h)=>{const [x,z]=at(u,.2+out);return [x,h,z]};skyTint.set(look.ct||hall.trim);
  for(const s of [-1,1]){const a=P(s*w/2,y),b=P(0,y+r);roofFace(trimSet,[a,[a[0],y+.32,a[2]],[b[0],b[1]+.32,b[2]],b],skyTint)}
}
// The other side of a hall, as `front` is for its front.
const rearOf=({spot},back)=>(u,v)=>[spot.x-spot.ux*u-spot.nx*(back+v),spot.z-spot.uz*u-spot.nz*(back+v)];

// University Hall, 1770: dark brown brick, four storeys, a middle that steps forward and three plain doors.
function university(){
  const g=building(-42,0,45,14,18,PI/2),white='#e9e2d3';
  block(-42,0,5.4,5.4,27.4);
  for(const s of [-1,1])block(-42+s*7.44,0,.9,10.1,14.3);
  dress(g,{base:.75,H:[3.55,3.45,3.35,2.75],c:'#775044',t:white,win:['segment','segment','sash'],pane:{segment:{w:1.3,h:2.15,sill:.6},sash:{w:1.25,h:1.4,sill:.75}},bay:2.45,side:({l})=>l<2?{win:'none'}:l>12&&l<15?{count:4}:l<11?{count:3}:null,
    belt:[1,2,3],beltColor:'#6a4638',baseColor:'#88827a',baseWall:'rubble',cor:'dentil',corDeep:.55,roof:'hip',limit:1,pitch:.5,rc:'#55565c',walk:white,chim:[[-.35,.18],[-.13,.18],[.13,.18],[.35,.18],[-.35,-.18],[.35,-.18]],chimW:2,
    extra:h=>{for(const at of [h.front,rearOf(h,15.8)])frontGable(h,at,{w:10.4,pitch:.42,deep:7.5,ww:1.5,wh:1.5,sill:.35})}},
    stepped(22.5,[[5.05,7],[-5.05,7.9],[-22.5,7]]));
  for(const s of [0,1]){
    const f=group(g,0,0,0,s*PI);
    for(const [x,z] of [[-11.29,7],[0,7.9],[11.29,7]]){const d=group(f,x,0,z);stoop(d,x?2.2:2.6,.75,4,x?.34:.4,'#76594d','#856659',!!x);portal(d,.75,{w:x?1.45:1.8,h:x?2.35:2.6,leaf:'#25484a',frame:white,light:.45})}
  }
  // Octagonal lantern, bell and weather vane.
  box(g,white,0,17.3,0,4.7,1.3,4.7);box(g,roof,0,18,0,5,.2,5);
  const seat=group(g,0,-.42,0);
  for(let i=0;i<8;i++){
    const a=group(seat,0,0,0,i*PI/4);
    box(a,white,0,19.2,2.09,1.8,1.55,.25);column(group(a,0,19.7),.86,2.07,4.08,.18);arch(a,white,0,22.67,1.91,.7,.2,.34);box(a,stone,0,19.16,2.24,1.3,.93,.09);
  }
  for(const y of [18.62,19.92,23.74,24.06])cyl(seat,white,0,y,0,2.64,.28,2.64,8);
  cyl(seat,'#554337',0,21.9,0,1.04,1.5,.54);cyl(seat,'#3e3734',0,21.14,0,1.26,.25,.97);
  cyl(seat,'#456060',0,24.59,0,2.73,.94,1.43,8);cyl(seat,'#4b6968',0,25.64,0,1.46,1.19,.52,8);cyl(seat,'#3a5152',0,26.94,0,.55,1.46,0,8);
  cyl(seat,iron,0,28.43,0,.06,2.25);ball(seat,'#ffc352',0,27.68,0,.26);
  box(seat,'#d89d3d',0,29,0,1.74,.1,.1);box(seat,'#e8a83c',.74,29,0,.42,.4,.07);
}
// Sayles Hall, 1881: rose granite with dark brown sandstone round every arch, a square tower and a long hall behind it.
function sayles(){
  const granite='#bda389',sand='#6b4a3a',slate='#6f757a',rose='#a67f7b';
  const g=building(39,0,23,14,18,-PI/2),nave=building(59.7,.2,17.4,27.4,17,-PI/2);
  block(30.2,0,4.4,10.4,21.5);
  const look={base:1.4,w:'ashlar',c:granite,t:sand,baseColor:'#8d7364',baseWall:'ashlar',rc:slate,quoin:true,cellar:0};
  dress(g,{...look,H:[4.9,4.9],win:['arch','arch'],pane:{arch:{w:1.5,h:3,sill:.8}},bay:3.1,belt:[1],cor:'bracket',gap:.8,corDeep:.5,roof:'hip',pitch:.86,limit:1,
    side:({front,l})=>front?{count:7}:l>20?{win:'none'}:{count:4},
    extra:h=>{
      roseSlate(h,slate,rose);
      for(const s of [-1,1]){
        frontGable(h,(u,v)=>h.front(u+s*8.3,v),{w:4.6,pitch:.95,up:1.7,deep:5,win:0,c:sand});
        wallPatch(h,h.front,s*8.3-2.2,s*8.3+2.2,h.top-.1,h.top+1.75,{win:'one',n:2,w:.95,h:1.7,sill:.1,c:sand});
        // Three windows in a row upstairs.
        wallPatch(h,h.front,s*8.32-2.65,s*8.32+2.65,h.levels[1]+.2,h.top-.5,{win:'arch',n:3,w:1.25,h:3,sill:.7});
        const q=[[2.3,.02],[-2.3,.02],[-2.3,-3],[2.3,-3]].map(([u,v])=>h.front(s*8.3-u,v));eachEdge(q,(a,b)=>hallWall(h.set,a,b,h.top-.1,h.top+1.75,granite,4,null));
      }
    }});
  dress(nave,{...look,H:[8.9],win:['arch'],pane:{arch:{w:1.9,h:6.2,sill:1.2}},bay:3.9,cor:'plain',roof:'gable',pitch:.86,limit:1,gc:granite,gwin:0,side:({l})=>l<20?{win:'none'}:null,extra:h=>roseSlate(h,slate,rose)});
  for(const s of [-1,1]){
    const side=group(nave,0,0,0,s*PI/2);
    for(let i=-3;i<3;i++){box(side,sand,(i+.5)*3.9,4.2,9,.7,8.4,.66);box(side,'#77594a',(i+.5)*3.9,8.5,8.94,.8,.3,.66).rotation.x=.5}
  }
  const rear=group(nave,0,0,0,PI);
  // Towards Simmons Quad: a small round window under the gable, three tall round-headed ones side by side over the door, and a
  // chimney on the point of the gable (photographs of 2021 and 2025).
  cyl(rear,sand,0,14.5,13.75,1.35,.24,1.35,24).rotation.x=PI/2;cyl(rear,glass,0,14.5,13.86,.98,.1,.98,24).rotation.x=PI/2;
  for(let i=0;i<4;i++)box(rear,sand,0,14.5,13.94,2,.09,.08).rotation.z=i*PI/4;
  for(const [x,h] of [[0,5],[-2.75,3.5],[2.75,3.5]]){sash(rear,x,6.1+h/2,13.72,1.56,h,1,sand);cyl(rear,glass,x,6.1+h,13.84,.78,.05,.78,24).rotation.x=PI/2;arch(rear,sand,x,6.1+h,13.74,.8,.52,.26);for(const s of [-1,1])box(rear,sand,x+s*1.06,6.1+h/2,13.78,.5,h,.2)}
  box(rear,sand,0,5.75,13.78,8.2,.36,.3);box(rear,granite,0,18.6,13.2,1.5,3.6,1.1);box(rear,sand,0,20.3,13.2,1.8,.4,1.4);box(rear,sand,0,18.2,13.2,1.7,.3,1.3);
  for(const x of [-6,6])sash(rear,x,3.1,13.72,1.5,2,1,sand);
  const door=group(rear,0,0,13.7);stoop(door,3.8,1.4,7,.32);portal(door,1.4,{w:1.8,h:2.6,leaf:'#5a3527',frame:sand,head:'fan'});
  // The tower, with its deep arched door, a pair of windows, a row of five and a steep pyramid of slate.
  const t=group(g,0,0,7.5),W=10.45,top=17.4,face=3.25;
  facade(t,W,top,6.5,ashlar);
  for(const [y,h,e] of [[.7,1.4,.3],[7.55,.36,.3],[12.1,.5,.24],[top-.35,.4,.5],[top+.05,.42,.95]])box(t,y<1?'#8d7364':sand,0,y,0,W+e,h,6.5+e);
  for(let i=0;i<13;i++)box(t,sand,(i-6)*.84,top-.62,face+.2,.3,.4,.5);
  for(const s of [-1,1])for(let y=1.9;y<top-1;y+=1.1)box(t,sand,s*(W/2-.36),y,face,.8,.56,.16);
  for(let j=-2;j<=2;j++){sash(t,j*1.36,14.05,face+.02,.92,2.9,1,sand);arch(t,sand,j*1.36,15.5,face+.04,.5,.32,.28)}
  for(const s of [-1,1]){sash(t,s*1.25,9.74,face+.02,1.4,2.12,1,sand);arch(t,sand,s*1.25,10.8,face+.04,.76,.42,.32)}
  const way=group(t,0,0,face),deep=[['#74503f',2.9,.62],['#8d5f4e',2.34,.86],['#9a6c5a',1.86,1.06]];
  for(const [c,r,z] of deep){arch(way,c,0,4.05,.02,r,.56,z);for(const s of [-1,1])box(way,c,s*(r+.28),2.5,z/2,.56,3.1,z)}
  box(way,sand,0,7.1,.5,7.6,.4,1.1);box(way,sand,0,6.8,.42,7.2,.3,.9);
  plane(way,label('FILIO · PATER · POSVIT · MDCCCLXXX','#3a211a','#8d6351',46),0,12.1,.17,8,.46);
  box(way,'#2b1f1c',0,2.9,.06,3.8,3.6,.12);cyl(way,'#2b1f1c',0,4.05,.06,1.86,.12,1.86,28).rotation.x=PI/2;
  for(const s of [-1,1]){box(way,'#2b2422',s*.83,2.5,.18,1.56,3.05,.12);for(const [y,h] of [[1.8,1],[3.1,1.2]])box(way,'#1c1716',s*.83,y,.25,1.2,h,.04)}
  fanlight(way,0,4.08,.14,1.66,'#2b2422',6);
  hip(t,W+1.1,7.7,top+.26,6.6,.02,slate);
  // Bands of rose slate round the pyramid and along the roofs.
  const ringOfSlate=group(t,0,top+.26,0);ringOfSlate.scale.x=(W+1.1)/7.7;
  for(const [a,b] of [[.2,.38],[.56,.7]]){const r=k=>(1-k)*7.7/2*Math.SQRT2+.05;mesh(ringOfSlate,form('slateBand'+a,()=>new T.CylinderGeometry(r(b),r(a),(b-a)*6.6,4,1,true,PI/4)),rose,0,(a+b)/2*6.6,0)}
  cyl(t,'#c9a24a',0,top+7.6,0,.05,1.9);
  // The flight ends short of the walk along the Green.
  markDoor(group(t,0,0,3.3),8.6,2.15,.96);
  for(let i=0;i<6;i++)blockMesh(box(t,i%2?'#c6bbaa':'#b9ad9c',0,i*.16+.08,3+(6-i)*.2,8.6,.16,(6-i)*.4+.1)).step=true;
}
// The tall round-headed window of Faunce over its balcony, the glass doors under it and the banners beside it.
function faunceFront(h,at,banners){
  const T=h.trimSet,lime=h.trim,pane='#6f8fa3',low='#5d7f91',[L0,L1,L2]=h.levels,y=L1+.25,o=(a,b,c,d,from,to,col=lime)=>prism(T,oblong(at,a,b,c,d),from,to,col);
  frontGable(h,at,{w:14.2,pitch:.55,deep:9,win:0});
  for(const s of [-1,1]){const [x,z]=at(s*6.4,-2.6);chimney(h.set,T,x,z,h.spot.ux,h.spot.uz,h.top,h.top+5,1.5,.9,h.color)}
  archPanel(T,at,0,.07,2,y-.05,y+6.15,lime);archPanel(T,at,0,.11,1.2,y+.1,y+5.9,pane);
  for(const s of [-1,1]){
    wallPanel(T,at(s*1.58-.24,.11),at(s*1.58+.24,.11),y+.1,y+4,pane,0);o(s*1.27-.09,s*1.27+.09,0,.22,y,y+4.3);
    o(s*4.6-.62,s*4.6+.62,0,.16,L2+.55,L2+2.2);o(s*4.6-.4,s*4.6+.4,0,.22,L2+.8,L2+1.95,'#c5b99f');
    if(banners){o(s*6.05-.62,s*6.05+.62,.05,.2,L0+2.2,h.top-.5,'#a3242b');o(s*6.05-.68,s*6.05+.68,.05,.3,h.top-.5,h.top-.36,'#2b2a2e')}
  }
  o(-2.2,2.2,0,.26,y+4.15,y+4.4);for(const u of [-.4,.4])o(u-.035,u+.035,0,.15,y,y+5.4);for(const v of [1,2,3])o(-1.2,1.2,0,.15,y+v,y+v+.06);
  o(-.3,.3,0,.3,y+5.95,y+6.75);
  o(-2.6,2.6,0,1.05,L1-.12,L1+.1);railings(T,[at(-2.5,.1),at(-2.5,.98),at(2.5,.98),at(2.5,.1)],L1+.1,.95,'#2b2a2e',.22,9);
  o(-2.5,2.5,0,.12,L0,L0+3.1);
  for(let i=-1;i<=1;i++){for(const [a,b] of [[.02,2.35],[2.5,2.95]])wallPanel(T,at(i*1.5-.62,.14),at(i*1.5+.62,.14),L0+a,L0+b,low,0);o(i*1.5-.04,i*1.5+.04,0,.18,L0,L0+2.35)}
}
// The arch from Waterman Street to the Main Green: a wide brick arch at each end and between them a pale plaster vault,
// lit from below, over the glass front of the Stephen Robert Campus Center. After a photograph from Waterman Street.
// Outside: half as wide as `wide`, straight up to `spring` and `rise` higher in the middle.
const faunceWay={wide:2.9,spring:3.75,rise:1.05,half:3.5,deep:7.1,end:.9};
function faunceArch(link,lime){
  const {wide,spring,rise,half,deep,end}=faunceWay,frame='#2a2320',brick='#8f5a44',l=(deep-end)*2,lit=c=>form('lit'+c,()=>new T.MeshBasicMaterial({color:c})),plaster=lit('#f1d8b2');
  // A flat arch through (±w, 0) and (0, h), as points from right to left.
  const bow=(w,h,n=12)=>{const r=(w*w+h*h)/2/h,a=Math.asin(w/r);return Array.from({length:n+1},(_,i)=>{const k=a-2*a*i/n;return [r*sin(k),r*cos(k)-r+h]})};
  const shell=(key,w,h,t,d,n)=>form(key,()=>{const at=(q,y=0)=>new T.Vector2(q[0],q[1]+y),low=bow(w,h,n),high=bow(w+t*.35,h+t*.8,n);return new T.ExtrudeGeometry(new T.Shape([...low.map(q=>at(q)),...high.reverse().map(q=>at(q))]),{depth:d,bevelEnabled:false})});
  const face=form('faunceFace',()=>{
    const s=new T.Shape([[-7.2,0],[-wide,0],...bow(wide,rise).reverse().map(([x,y])=>[x,y+spring]),[wide,0],[7.2,0],[7.2,10.6],[-7.2,10.6]].map(q=>new T.Vector2(...q)));
    const geo=new T.ExtrudeGeometry(s,{depth:end,bevelEnabled:false}),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/4,uv.getY(i)/4);
    return geo;
  });
  box(link,'#8c8a86',0,10.75,0,14.3,.3,14);
  for(const s of [-1,1]){
    const [x,z]=[link.position.x,link.position.z];
    block(x+s*(half+7.2)/2,z,7.2-half,deep*2,14,true);block(x+s*(half+wide)/2,z+deep-end/2,half-wide,end,14);block(x+s*(half+wide)/2,z-deep+end/2,half-wide,end,14);
    box(link,'#a0907d',s*(half+7.25)/2,-.6,0,7.25-half,1.3,14.4);for(const e of [-1,1])box(link,'#a0907d',s*(wide+half)/2,-.6,e*(deep-end/2),half-wide+.1,1.3,end+.2);
    const f=group(link,0,0,0,s>0?0:PI);
    mesh(f,face,paintTexture(redTex),0,0,deep-end);
    // A ring of brick on edge round the arch, with a stone at its crown.
    mesh(f,shell('faunceRing',wide,rise,.62,.09,12),'#a8644a',0,spring,deep-.02);box(f,lime,0,spring+rise+.36,deep+.05,.5,.95,.2);
    mesh(f,shell('faunceRing',wide,rise,.62,.09,12),'#a8644a',0,spring,deep-end-.07);box(f,lime,0,spring+rise+.3,deep-end-.08,.44,.8,.12);
    for(const [y,h,e] of [[5.72,.26,.3],[10.3,.4,.36],[10.65,.3,.9]])box(f,lime,0,y,7.1,14.6,h,e);
    for(const x of [-5.8,5.8])sash(f,x,8,7.12,1.3,2.1,1,lime);
    // In the middle a gabled bay with a tall window of three lights, the middle one round-headed.
    box(f,lime,0,5.86,7.25,8.9,.3,.5);box(f,lime,0,7.66,7.5,3.1,2.9,.14);cyl(f,lime,0,9.1,7.5,1.05,.14,1.05,24).rotation.x=PI/2;box(f,lime,0,10.2,7.56,.34,.6,.2);
    box(f,glass,0,7.85,7.6,1.2,2.5,.06);cyl(f,glass,0,9.1,7.6,.6,.06,.6,20).rotation.x=PI/2;for(const x of [-1.12,1.12])box(f,glass,x,7.6,7.6,.42,2,.06);
    for(const y of [7.2,7.85,8.5,9.12])box(f,lime,0,y,7.65,1.2,.05,.04);for(const x of [-.2,.2])box(f,lime,x,8.1,7.65,.05,3,.04);
    for(const x of [-1,1]){const eave=box(f,lime,x*2.25,11.82,7.55,5.35,.34,.56);eave.rotation.z=-x*Math.atan(.56);box(f,lime,x*4.25,10.48,7.5,.9,.34,.62)}
    for(const x of [-5.05,5.05])sash(f,x,3.2,7.12,1.4,2.4,1,lime);
    // A balustrade along the flat roof over the arch.
    for(const x of [-5.85,5.85])box(f,lime,x,11.75,7.1,2.7,.16,.3);for(let i=-17;i<=17;i++)if(abs(i)>10)box(f,lime,i*.42,11.3,7.1,.16,.8,.16).castShadow=false;
    for(const x of [-7,-4.6,4.6,7])box(f,lime,x,11.4,7.1,.5,1.1,.42);
  }
  const cross=form('faunceGable',()=>{const geo=new T.ExtrudeGeometry(new T.Shape([[-4.3,5.98],[4.3,5.98],[4.3,10.6],[0,13],[-4.3,10.6]].map(q=>new T.Vector2(...q))),{depth:14.9,bevelEnabled:false}),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/4,uv.getY(i)/4);return geo});
  mesh(link,cross,paintTexture(redTex),0,0,-7.45);for(const s of [-1,1])box(link,'#6b7076',s*2.32,11.98,0,5.4,.16,15.1).rotation.z=-s*Math.atan(.558);
  // Overhead, for heads, gliders and the camera.
  const over=block(link.position.x,link.position.z,half*2,deep*2,14);over.underside=spring+rise-.2;
  // The vault, brightest along its sides where the light comes from.
  mesh(link,shell('faunceVault',half,1.05,.3,l,14),plaster,0,4.62,-l/2);
  for(const s of [-1,1]){
    box(link,brick,s*(half+.1),4.33,0,.24,.62,l);box(link,frame,s*(half+.06),3.96,0,.26,.16,l);
    const glow=box(link,lit('#fff3d6'),s*(half-.04),4.67,0,.09,.07,l);glow.castShadow=false;
  }
  // ---------- The campus center, to the west: u runs north, v out into the passage.
  const w=group(link,-half,0,0,PI/2),milk='#c3d3c6',edge=1.05,far=l/2;
  const pane=(c,u,y,v,W,H)=>{const m=box(w,c,u,y,v,W,H,.03);m.castShadow=false;return m},bar=(u,y,v,W,H,D=.09)=>box(w,frame,u,y,v,W,H,D);
  // A lounge behind the glass, half a storey up: a warm room with lamps, books and armchairs.
  const back=-2.3,floor=1.5,wall=lit('#dcb988');
  box(w,'#8a6446',(edge-far)/2,floor-.05,back/2,edge+far,.1,-back);box(w,'#8a6446',(edge+far)/2,.02,back/2,far-edge,.1,-back);box(w,wall,0,2.1,back-.04,l,4,.08);box(w,lit('#f3dfb8'),0,3.97,back/2-.05,l,.08,-back-.1);
  for(const s of [-1,1])box(w,lit('#cba674'),s*(far-.02),2.1,back/2,.06,4,-back);
  for(const u of [-5,-1.6]){box(w,'#4d3327',u,2.45,back+.16,1.5,1.9,.3);for(let j=0;j<3;j++)for(let k=0;k<6;k++)box(w,['#a3242b','#c9973f','#3f6275','#5d7a58'][(j*3+k*5)%4],u-.55+k*.22,.25+1.55+j*.58,back+.33,.13,.3+(k+j)%3*.05,.05).castShadow=false}
  for(const u of [-5.2,-3.4,-1.7,.1,2.5,5])for(const [r,h,y,c] of [[.02,.5,3.68,frame],[.32,.12,3.4,lit('#fff6de')]])cyl(w,c,u,y,back*.55,r,h).castShadow=false;
  for(const [u,a,c] of [[-4.7,1,'#7c4a35'],[-3.3,-1,'#a3242b'],[-2.2,1,'#7c4a35'],[-.7,-1,'#8d5b3a']]){
    const g=group(w,u,floor,-1.05,0);box(g,c,0,.3,0,.72,.34,.7);box(g,c,-a*.32,.72,0,.14,.8,.7);for(const s of [-1,1])box(g,c,0,.52,s*.31,.66,.2,.12);
    if(a>0){cyl(w,'#5b3b2a',u+.72,floor+.52,-1.05,.34,.05);cyl(w,frame,u+.72,floor+.25,-1.05,.04,.5)}
  }
  for(const [u,shirt,hair] of [[-3.3,'#c4532f','#2f211c'],[-4.7,'#48698a','#6b4128']]){box(w,shirt,u,floor+.72,-.95,.36,.56,.44);ball(w,'#c98f6b',u,floor+1.18,-.95,.17);ball(w,hair,u,floor+1.26,-.99,.18,.15,.18)}
  // The stairs behind the plain doors at the Waterman Street end.
  for(let i=0;i<8;i++)box(w,i%2?'#b9ab98':'#cabca8',far-1.05,.07+(i+1)*.1,-.55-i*.22,1.9,(i+1)*.2,.24);
  // The glass: milky below, clear above, in a dark frame.
  const from=-far+.05;
  pane(milk,(from+edge)/2,1.15,.02,edge-from,1.5);for(const u of [-4.2,-2.5,-.7])pane('#dce6da',u,1.15,.04,.12,1.5);
  pane('#7a2a24',.35,1.3,.05,.34,.5);pane('#ead9b4',.35,1.36,.07,.24,.26);
  for(let i=0;i<=4;i++)bar(lerp(from,edge,i/4),i<3?2.1:1.5,.03,.05,i<3?3.6:2.5,.06);bar((from+edge)/2,.37,.05,edge-from,.12,.14);
  // A porch of dark metal with a turning door, and two plain leaves beside it.
  const lobby=group(w,2.45,0,0),D=.78,W=1.35;
  for(const s of [-1,1]){box(lobby,frame,s*W,1.35,D/2,.14,2.7,D);box(lobby,frame,s*.03,1.4,D*.4+s*.02,.05,2.4,.05)}
  box(lobby,frame,0,2.6,D/2,W*2+.14,.3,D+.04);box(lobby,'#1c1917',0,1.25,.02,W*2,2.5,.04);
  for(const [u,a] of [[-.62,.5],[.62,-.5]]){const leaf=group(lobby,u,0,D*.5,a);for(const s of [-1,1])box(leaf,frame,s*.52,1.27,0,.09,2.5,.07);for(const y of [.08,2.46])box(leaf,frame,0,y,0,1.1,.12,.07);box(leaf,'#b9cfc8',0,.72,0,.96,1.1,.03).castShadow=false;box(leaf,lit('#e4c795'),0,1.85,0,.96,1.1,.03).castShadow=false;box(leaf,'#c9b48a',0,1.12,.06,.86,.05,.05)}
  for(let i=0;i<3;i++)bar(3.95+i*1.08,1.35,.05,.1,2.7,.12);bar(5.03,2.7,.05,2.26,.12,.14);for(const s of [-1,1])box(w,'#c9b48a',5.03+s*.16,1.2,.13,.05,.7,.05);
  bar(edge,1.4,.05,.12,2.7,.12);bar(3.88,2.1,.05,.12,3.7,.12);
  // The post with the button that opens the doors.
  box(w,frame,4.02,.62,.98,.2,1.24,.2);box(w,'#aeb4b0',4.02,1.05,1.09,.12,.17,.03);
  // Its name in gold on the glass, and the arms of the University.
  const name=form('campusCenterName',()=>art(1024,220,(c,W,H)=>{c.textAlign='center';c.textBaseline='middle';for(const [o,f] of [[3,'#4a2a10'],[0,'#b4720f']]){c.fillStyle=f;c.font='800 82px "Gill Sans",Optima,sans-serif';c.fillText('STEPHEN ROBERT ’62',W/2+o,56+o,W-30);c.font='800 96px "Gill Sans",Optima,sans-serif';c.fillText('CAMPUS CENTER',W/2+o,160+o,W-60)}}));
  plane(w,name,1.3,3.33,.14,4.1,.88);shieldRelief(w,5.02,3.33,.1,.78);
  // ---------- Opposite: glazed cases with posters along the theatre's wall
  const e=group(link,half,0,0,-PI/2);box(e,'#8f5a44',0,2.1,-.03,l,3.7,.1);
  const poster=(u,W,paper,ink,big,small,mark)=>{
    sheetPlane(e,sheetFace(256,round(256*2.5/W),(c,w,h)=>{c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle=ink;c.globalAlpha=.9;if(mark==='sun'){c.beginPath();c.arc(w/2,h*.36,w*.27,0,TAU);c.fill();for(let i=0;i<12;i++){c.save();c.translate(w/2,h*.36);c.rotate(i*TAU/12);c.fillRect(w*.31,-5,w*.1,10);c.restore()}}
      else if(mark==='waves')for(let j=0;j<6;j++){c.beginPath();for(let x=0;x<=w;x+=8)c.lineTo(x,h*(.16+j*.075)+sin(x*.05+j)*h*.02);c.lineWidth=h*.022;c.strokeStyle=ink;c.stroke()}
      else for(let j=0;j<3;j++)c.fillRect(w*(.14+j*.26),h*(.5-.1*(j+1)),w*.19,h*.1*(j+1));
      c.globalAlpha=1;c.textAlign='center';c.font='bold '+round(w*.17)+'px Georgia,serif';c.fillText(big,w/2,h*.72,w*.88);c.font=round(w*.085)+'px Georgia,serif';c.fillText(small,w/2,h*.82,w*.86)}),u,2.15,.05,W,2.5);
  };
  for(const [i,q] of [['#a3242b','#fbf1dc','Welcome','to the Main Green','sun'],['#f7efdc','#a3242b','Tonight','on the stage next door','bars'],['#2f5363','#f3d9a0','WaterFire','down by the river','waves'],['#f3c64f','#4a2a20','Blue Room','muffins until they are gone','sun'],['#fbf7ec','#2b2a2e','Join a club','there are hundreds','bars'],['#4a6b4c','#fbf1dc','A cappella','under the arch','waves']].entries())poster(-far+1.03+i*2.07,1.72,...q);
  box(e,frame,0,.72,.05,l,.14,.18);box(e,frame,0,3.62,.05,l,.14,.18);for(let i=0;i<=6;i++)box(e,frame,-far+i*2.066,2.15,.05,.1,2.9,.18);
  // Granite kerbs along both walls, and a broad step before the doors.
  box(w,'#b9b0a2',3.65,-.25,.55,5,.5,1.3);box(w,'#aaa193',3.65,-.55,.775,5,.54,1.75);
  for(const g of [w,e])box(g,'#b9b0a2',g===w?-2.6:0,-.1,.17,g===w?l-5.2:l,.6,.36);
  const door=group(w,2.45,0,D);markDoor(door,0,0);
  const solid=(u,v,W,D)=>block(link.position.x-half+v,link.position.z-u,D,W,3);solid(2.45,D/2,2.84,D);solid(4.02,.98,.2,.2);for(const [d,h] of [[1.3,.01],[1.75,-.28]]){const s=solid(3.65,d/2-.1,5,d);s.h=h;s.step=true}
}
// The terrace of Faunce towards the Main Green, paved with brick, with a broad flight between sloping blocks of granite in the
// middle and a narrower one at each end. After photographs of 2021 and aerial photographs of 2026.
function faunceTerrace(center,wood,lime){
  const high=1.6,stone='#b7ae9f',brick='#a5604c',n=9,solid=(c,x0,x1,z0,z1,y0,y1)=>solidTurned(box(center,c,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0));
  for(const [x0,x1,z0,z1] of [[-9.8,10.3,6.7,10.75],[-6.1,6.75,10.75,13.05]]){solid(stone,x0,x1,z0,z1,-1.4,high-.03).step=true;solid(brick,x0+.3,x1-.3,z0,z1-.25,high-.2,high).step=true}
  const flight=(x0,x1,z0,z1)=>{
    const run=(z1-z0)/n,at=group(center,(x0+x1)/2,0,x0<0&&x1>0?9.7:7);markDoor(at,x1-x0,z1-at.position.z,high);
    for(let i=1;i<n;i++)solid(i%2?'#c3bbab':'#b4ab9c',x0,x1,z0,z0+(n-i)*run,(i-1)*high/n,i*high/n).step=true;
  };
  flight(-4.9,5.6,13.05,16.9);flight(-9.5,-6.4,10.75,13.8);flight(6.95,9.9,10.75,13.8);
  // Granite cheeks that slope down with the broad flight.
  const cheek=form('faunceCheek',()=>new T.ExtrudeGeometry(new T.Shape([[0,-1.2],[4,-1.2],[4,.12],[0,1.68]].map(q=>new T.Vector2(...q))),{depth:.55,bevelEnabled:false}));
  for(const x of [-5.45,5.6]){mesh(center,cheek,'#c0b8aa',x+.55,0,13.05).rotation.y=-PI/2;solid('#b7ae9f',x+.02,x+.53,13.06,15,-.5,.8)}
  const rail=(list,low=true)=>{for(let i=0;i<list.length-1;i++){
    const [a,b]=[list[i],list[i+1]],l=hypot(b[0]-a[0],b[2]-a[2]),m=max(1,round(l/1.3));for(const y of low?[.95,.5,.1]:[.9])rod(center,iron,[a[0],a[1]+y,a[2]],[b[0],b[1]+y,b[2]],.03).castShadow=false;
    for(let j=0;j<=m;j++){const t=j/m;box(center,iron,lerp(a[0],b[0],t),lerp(a[1],b[1],t)+.47,lerp(a[2],b[2],t),.05,.95,.05)}
  }};
  rail([[-9.65,high,6.9],[-9.65,high,10.6]]);rail([[-6.25,high,10.75],[-5.95,high,12.9],[-5.2,high,12.9]]);rail([[6.6,high,10.75],[6.6,high,12.9],[5.9,high,12.9]]);rail([[10.15,high,6.9],[10.15,high,10.6]]);
  const low=(x,z0,z1)=>rail([[x,high,z0],[x,.18,z1]],false);low(-3.6,13.2,16.6);low(4.3,13.2,16.6);for(const x of [-9.35,-6.55,7.1,9.75])low(x,10.9,13.6);
  for(const k of [-1,1]){portal(group(center,k*8.9,0,6.7),high,{w:1.5,h:2.4,leaf:wood,frame:lime,head:'hood',light:.6});shieldRelief(center,k*6.05,6.6,9.63,.95)}
}
// Faunce, 1904: three storeys of brick on a granite basement, a gabled middle with a tall window over a balcony.
function faunce(){
  // West: the student centre with its broad steps. An arched passage to Waterman Street divides it from the theatre.
  const g=building(2,-74.6,44,14.2,16),lime='#dcd3bf',wood='#5e3a2a',look={c:'#93503f',t:lime,rc:'#6b7076',baseColor:'#aaa294',cor:'dentil',corDeep:.6,bay:3.6,quoin:'#7c4133',belt:[1],roof:'hip',limit:1,pitch:.4};
  const storeys={H:[3.7,3.35,3.05],win:['one','one','one'],pane:{one:{w:1.45,h:2,sill:.72}}};
  for(const s of [-1,1])block(2,-74.6+s*8.25,13.8,2.3,14);
  dress(g,{...look,...storeys,base:1.6,cellar:0,chim:[[-.42,.1],[.42,.1]],chimW:1.7,
    side:({l})=>l<1.8||l>2&&l<2.9?{win:'none'}:l>13&&l<14?{win:['one','one','none'],count:3}:l<5?{count:1}:l>11&&l<11.5?{count:3}:null,
    extra:h=>{faunceFront(h,h.front,true);faunceFront(h,rearOf(h,18.8))}},stepped(22,[[10.9,7.1],[6.9,6.7],[-6.9,9.4],[-10.9,6.7],[-22,7.1]]));
  for(const s of [-1,1]){
    const center=group(g,0,0,0,s===1?0:PI),a=group(center,0,0,7.9);
    // Shorter treads on the Waterman Street side keep the steps off the road.
    const tread=.24,wide=13.2;
    if(s===1){faunceTerrace(center,wood,lime);continue}
    markDoor(group(a,0,0,1.8),wide,1.39+8*tread,1.6);
    for(let j=0;j<9;j++){
      const depth=1.72+(8-j)*tread;
      blockMesh(box(a,j%2?'#c3bbab':'#b7ae9e',0,.089+j*.176,1.47+depth/2,wide,.179,depth)).step=true;
    }
  }
  faunceArch(group(campus,31.2,0,-74.6),lime);
  const wing=building(54.2,-74.1,31.6,17.3,15);
  dress(wing,{...look,...storeys,base:.6,bay:3.5,side:({l})=>l>20?{count:9}:null});
  for(const s of [0,1]){const d=group(group(wing,0,0,0,s*PI),0,0,8.65);stoop(d,3.6,.6,4);portal(d,.6,{w:1.7,h:2.4,leaf:wood,frame:lime,head:'ped'})}
  // The theatre stands forward, with tall round-headed windows.
  const stage=building(79.3,-69.75,18.6,26.5,16);
  dress(stage,{...look,base:.6,H:[7.4,3.4],win:['arch','one'],pane:{arch:{w:2,h:5.6,sill:1},one:{w:1.3,h:1.3,sill:.9}},bay:3.7,cellar:0,pitch:.45});
  const d=group(stage,0,0,13.25);stoop(d,4.2,.6,4);portal(d,.6,{w:2.1,h:2.8,leaf:wood,frame:lime,head:'ped'});
}
// Carrie Tower, 1904: a slender brick shaft with sunk strips, green copper clocks and an open stone lantern.
function carrie(){
  const g=building(-82,-73,6.4,6.4,29,0),pale='#cfc6b4',shade='#b8ae9b',brick='#7f4b3f',copper='#6fa694',R=5.2;
  block(-82,-73,7.6,7.6,3);
  // The spreading foot, then a tall stone base.
  for(const [y,W,h,c] of [[.35,8.2,.7,shade],[.95,7.5,.5,pale],[2.6,6.5,2.9,pale],[4.2,6.9,.36,pale],[4.55,6.2,.4,shade]])box(g,c,0,y,0,W,h,W);
  facade(g,R,14.6,R,redTex,4.7);
  const clock=art(256,256,c=>{
    c.fillStyle='#5f9886';c.beginPath();c.arc(128,128,128,0,TAU);c.fill();c.strokeStyle='#e6dfc8';c.lineWidth=5;
    c.beginPath();c.arc(128,128,118,0,TAU);c.stroke();c.beginPath();c.arc(128,128,74,0,TAU);c.stroke();c.translate(128,128);c.fillStyle='#f0e9d4';
    for(let i=0;i<12;i++){c.fillRect(-4,-112,8,30);c.rotate(TAU/12)}
    c.fillStyle='#2f4a43';c.save();c.rotate(.9);c.fillRect(-5,-60,10,72);c.restore();c.fillRect(-3.5,-96,7,108);c.beginPath();c.arc(0,0,10,0,TAU);c.fill();
  });
  // The clock stage, a heavy cornice and the balustrade over it.
  box(g,brick,0,21.4,0,R+.1,4.4,R+.1);
  for(const [y,W,h] of [[19.2,R+.5,.4],[23.4,R+.4,.36],[23.8,R+1.3,.4],[24.15,R+1.7,.3]])box(g,pale,0,y,0,W,h,W);
  box(g,shade,0,24.5,0,R+.2,.5,R+.2);
  for(let i=0;i<4;i++){
    const f=group(g,0,0,0,i*PI/2),z=R/2;
    // Four dark slots, from the base up to the clock.
    for(let j=0;j<4;j++){box(f,'#4a2b25',(j-1.5)*.72,11.9,z+.02,.3,13.4,.06);box(f,pale,(j-1.5)*.72,18.85,z+.05,.42,.3,.14)}
    for(let j=0;j<5;j++)box(f,brick,(j-2)*.72,11.9,z+.08,.42,13.4,.18);
    for(const s of [-1,1]){box(f,brick,s*2.24,12,z+.05,.72,14.6,.14);box(f,pale,s*2.3,21.3,z+.12,.5,3.8,.16)}
    box(f,pale,0,21.3,z+.06,3.8,3.8,.1);plane(f,clock,0,21.3,z+.24,3.2,3.2);ring(f,copper,0,21.3,z+.22,1.64,.14);
    for(let j=-5;j<=5;j++)box(f,pale,j*.54,23.55,z+.32,.24,.3,.5);
    box(f,'#463a30',0,1.9,3.27,1.5,2.5,.1);
    plane(f,label('LOVE IS STRONG AS DEATH','#4a4238',pale,37),0,3.75,3.27,4.6,.5);
    for(const s of [-1,1])rod(f,pale,[s*1.7,4.72,z+.55],[0,5.6,z+.55],.13);box(f,pale,0,4.7,z+.4,3.9,.2,.5);
    // Balustrade with an urn at each corner.
    box(f,pale,0,25.75,z-.1,R-.2,.16,.26);for(let j=-6;j<=6;j++)box(f,pale,j*.33,25.25,z-.1,.13,.86,.13).castShadow=false;
    const q=group(f,z-.2,0,z-.2);box(q,pale,0,25.3,0,.7,1.2,.7);cyl(q,shade,0,26.3,0,.36,.7,.2,10);ball(q,shade,0,26.7,0,.3);
    // The lantern: a pier and a pair of columns at each corner, and an arch between them.
    const p=group(f,1.35,0,1.35);box(p,pale,0,27.3,0,.8,4.6,.8);
    for(const [a,b] of [[.62,-.1],[-.1,.62]])cyl(p,shade,a,27.4,b,.17,4,.15,10);
    arch(f,pale,0,28,1.35,.95,.5,.4);box(f,pale,0,29.4,1.55,3.6,.5,.5);
    const s=group(f,1.5,0,1.5);cyl(s,shade,0,30.9,0,.26,.9,.1,8);ball(s,pale,0,31.4,0,.2);
  }
  box(g,pale,0,24.9,0,3.6,.7,3.6);box(g,pale,0,29.8,0,4,.4,4);box(g,shade,0,30.15,0,3.2,.5,3.2);
  cyl(g,pale,0,30.7,0,1.35,.9,1.35,12);cyl(g,copper,0,31.5,0,1.5,.9,1.05,12);cyl(g,copper,0,32.2,0,1.05,.7,.3,12);cyl(g,'#c9a24a',0,32.9,0,.06,1.1);
}
