// Benefit Street and the streets that cross it, from photographs of 2021 to 2026. Words as in looks.js; `northFace` and `northKit`
// are in northSide.js, `wallAxis` and `plate` in risd.js, `wallPatch` in classrooms.js. In a frame from `northFace`, u runs to the right for
// somebody who looks at the wall, and v out of it.

// Another house in the same outline: its walls, with panes per storey from `panes(side)`, side s, e, n or w of the frame.
function rowHouse(hall,k,f,{u0,u1,v0,v1,floor,H,w='clap',c,base='#8d8a84',baseWall='plain',panes=()=>null,t='#f1ede2'}){
  const q=[f(u1,v1),f(u0,v1),f(u0,v0),f(u1,v0)],top=floor+H.reduce((a,b)=>a+b,0),low=k.lowest(q)-.2;
  ['s','w','n','e'].forEach((side,i)=>{
    const a=q[i],b=q[(i+1)%4],own=panes(side);if(own===undefined)return;hallWall(hall.set,a,b,low,floor,base,wallKinds[baseWall]);
    let y=floor;H.forEach((h,j)=>{const p=own?.[j];hallWall(hall.set,a,b,y,y+h,c,wallKinds[w],p?{...paneOf(p.win||'sash',h,3,t,{},p),count:p.n}:null,y);y+=h});
  });
  partWall(q,hall.wall.base,top,hall.name);return {q,top,floor};
}
const ridgeRoof=(hall,f,[u0,u1,v0,v1],y,pitch,o)=>wingRoof(hall.set,(a,b)=>f(-a,b),[-u1,-u0,v0,v1],y,pitch,{kind:'gable',keep:true,foot:hall.wall.base,over:.35,...o});

// ---------- Thomas Street, from the First Baptist Church up to Benefit Street
const thomasWhite='#f1eee4';
// The Providence Art Club: a house of grey clapboards over a white shop front, a brick passage and the brick Dodge House. Flat roofs behind.
function artClub(hall){
  const {set,trimSet,floor:F,top:S,wall}=hall,f=northFace(-413.5,-207.5,.062,.998),k=northKit(hall),slate='#6c7071',W=thomasWhite,brick='#a4604a';
  // The shop front: piers and a cornice, three wide windows of small panes and a tall arched door at each end.
  const Y=F+3.75;hallWall(set,f(11.75,.14),f(.1,.14),F-.05,Y,W,0);k.box(f,0,11.85,0,.55,Y,Y+.22,W);k.box(f,.05,11.8,0,.3,Y-.35,Y,W);brackets(trimSet,oblong((a,b)=>f(a,b),0,11.85,0,.1),Y,.5,.14,.16,.3,W);
  for(const [u,w,n] of [[3.6,2.3,4],[6,1.35,2],[8.3,2.2,4]]){hallWall(set,f(u+w/2,.2),f(u-w/2,.2),F+.35,F+2.55,W,0,{kind:'many',trim:W,bay:w/(w>2?2:1),count:w>2?2:1,w:w/(w>2?2:1)*.9,h:2.1,sill:.05,floor:2.2,tone:0});for(let i=0;i<n;i++){const a=u-w/2+(i+.1)*w/n;k.poly(f,[[a,.21,F+2.7],[a+w/n*.8,.21,F+2.7],[a+w/n*.8,.21,F+3.25],[a,.21,F+3.25]],'#9fb6bd')}}
  for(const u of [.25,2.2,5.05,6.95,9.65,11.6])k.box(f,u-.13,u+.13,.12,.3,F-.05,Y-.35,W);
  for(const u of [1.2,10.65]){archPanel(trimSet,f,u,.2,.62,F-.05,F+3.15,'#8aa0a6');k.box(f,u-.6,u+.6,.16,.26,F+2.1,F+2.22,W);k.poly(f,[[u-.5,.22,F],[u+.5,.22,F],[u+.5,.22,F+2.1],[u-.5,.22,F+2.1]],'#2c3c3c')}
  // Over it a window with a pediment and a balcony.
  const L=hall.levels[1]+.1,m=5.9;k.pane(f,m,L+.3,1.3,2.1,'sash',{t:W,v:.12});for(const s of [-1,1])k.box(f,m+s*.85-.14,m+s*.85+.14,0,.22,L+.3,L+2.45,W);
  k.box(f,m-1.15,m+1.15,0,.35,L+2.45,L+2.62,W);k.poly(f,[[m-1.2,.36,L+2.62],[m+1.2,.36,L+2.62],[m,.36,L+3.2]],W);for(const s of [-1,1])k.poly(f,[[m+s*1.25,0,L+2.6],[m+s*1.25,.4,L+2.6],[m,.4,L+3.24],[m,0,L+3.24]],W);
  k.box(f,m-1.25,m+1.25,0,.85,L+.02,L+.18,W);railings(trimSet,[f(m-1.2,.05),f(m-1.2,.78),f(m+1.2,.78),f(m+1.2,.05)],L+.18,.75,W,.2,4);
  // The arch to the yard, with a Venetian window and a small pediment over it.
  const P=rowHouse(hall,k,f,{u0:11.9,u1:16,v0:-9,v1:.02,floor:-25.1,H:[3.3,3.1],w:'brick',c:brick});ridgeRoof(hall,f,[11.9,16,-9,.02],P.top,.45,{color:slate,gable:brick,gableKind:1});
  archPanel(trimSet,f,13.8,.06,1.15,-25.9,P.floor+2.75,'#a06a55');archPanel(trimSet,f,13.8,.09,1,-25.9,P.floor+2.6,'#2b2524');
  k.pane(f,13.9,P.floor+3.5,2.1,2.3,'palladian',{t:W,v:.08,fill:.95});k.box(f,12.6,15.2,0,.3,P.top-.2,P.top,W);k.poly(f,[[12.5,.3,P.top],[15.3,.3,P.top],[13.9,.3,P.top+.85]],W);for(const s of [-1,1])k.poly(f,[[13.9+s*1.5,-.6,P.top-.02],[13.9+s*1.5,.36,P.top-.02],[13.9,.36,P.top+.92],[13.9,-.6,P.top+.92]],W);
  // Dodge House: three low storeys of brick, white lintels, a green door, a hipped roof with a chimney on either side.
  const D=rowHouse(hall,k,f,{u0:16,u1:25.6,v0:-14.6,v1:.02,floor:-24.55,H:[2.75,2.65,2.1],w:'brick',c:brick,base:'#a39d92',panes:s=>s==='s'?[null,{n:4,h:1.7},{n:4,h:1.25,sill:.4}]:s==='n'?null:[{n:4,h:1.6},{n:4,h:1.6},{n:4,h:1.2,sill:.4}]});
  for(const u of [17.2,21.9,24.4])k.pane(f,u,D.floor+.6,1.15,1.75,'sash',{t:W,v:.05});for(const u of [17.2,19.6,22,24.4])for(const y of [2.35,5.05])if(u!==19.6||y>3)k.box(f,u-.7,u+.7,0,.07,D.floor+y,D.floor+y+.26,W);
  k.door(f,19.6,D.floor-.25,{leaf:'#22463a',color:W,tall:2});wingRoof(set,(a,b)=>f(-b,-a),[-.02,14.6,-25.6,-16],D.top,.36,{kind:'hip',keep:true,color:slate,foot:wall.base,over:.5});moulding(trimSet,D.q,D.top-.28,D.top-.02,.3,W);
  for(const [u,v] of [[16.7,-3],[24.9,-3.4]])chimney(set,trimSet,...f(u,v),0,1,D.top,D.top+2.6,1,.8,'#8f4e3e');
  // The parts behind, all with flat roofs and a glass front over the street roof.
  const R=rowHouse(hall,k,f,{u0:0,u1:12,v0:-25.3,v1:-10,floor:F,H:[3.8,3.3,2.7],w:'brick',c:'#8b5546',panes:s=>s==='n'||s==='w'?[{n:4,win:'sash'},{n:4,win:'sash'},{n:4,win:'sash',h:1.4}]:null}),
    B=rowHouse(hall,k,f,{u0:12,u1:25.4,v0:-24.4,v1:-14.6,floor:-24.55,H:[2.9,2.9],w:'brick',c:'#8b5546',panes:s=>s==='n'||s==='e'?[{n:4,win:'sash'},{n:4,win:'sash'}]:null}),C=rowHouse(hall,k,f,{u0:12,u1:16,v0:-14.6,v1:-9,floor:-25.1,H:[4.4],w:'brick',c:'#8b5546'});
  for(const r of [R,B,C]){flatFace(trimSet,r.q,r.top-.05,'#4d5052');moulding(trimSet,r.q,r.top-.2,r.top+.08,.06,'#5b5e60')}
  hallWall(set,f(10.6,-10.4),f(1,-10.4),R.top,R.top+1.1,'#aab4b6',0,{kind:'curtain',trim:'#dfe2e0',bay:1.6,count:6,w:1.5,h:1.05,sill:.02,floor:1.1,tone:1});k.box(f,1,10.6,-11.6,-10.4,R.top+1.05,R.top+1.15,'#dfe2e0');
}
// The Fleur-de-lys Studio, Sydney Burleigh and Edmund Willson, 1885: dark timber, yellow panels below and figures in plaster above,
// each floor out over the one under it, and a steep gable of brown shingles.
function fleurDeLys(hall){
  const {set,trimSet,floor:F}=hall,f=northFace(-431,-205.9,.059,.998),k=northKit(hall),wood='#34363c',yellow='#efbd38',tan='#d8b083',lead='#d9d8cc',slate='#5f6064',half=5.1,Y=F+4,T=F+7.3,J=.55,G=.95;
  const flat=(u,U,y,Y,c,v)=>k.poly(f,[[u,v,y],[U,v,y],[U,v,Y],[u,v,Y]],c),disc=(u,y,r,v,c)=>k.poly(f,Array.from({length:10},(_,i)=>{const a=i*PI/5;return [u+r*cos(a),v,y+r*sin(a)]}),c);
  const leaded=(u,w,y,h,v)=>k.pane(f,u,y,w,h,'tudor',{t:wood,v,fill:.96,c:wood});
  // Below: yellow panels between posts, a wide arch to the door, a row of leaded windows and a bay three windows high.
  for(const [u,U,y,Y] of [[-4.85,-3.95,.1,2],[-4.85,-3.95,2.2,3.8],[-.55,.1,.1,1],[.3,1.05,.1,1.7],[.3,1.05,1.9,2.6],[1.2,1.95,.1,1.7],[1.2,1.95,1.9,2.6],[.3,1.95,2.8,3.8]])flat(u,U,F+y,F+Y,yellow,.06);
  for(const u of [-3.1,-2.2,-1.3,-.35])disc(u,F+2.42,.33,.07,yellow);leaded(-2.2,2.9,F+2.85,.95,.07);leaded(-.2,.7,F+1.1,1,.07);
  archPanel(trimSet,f,-2.25,.08,1.35,elevation(...f(-2.25,.3))-.1,F+2.05,'#1f1c1d');flat(-3.3,-2.4,F-.3,F+1.1,'#7d4436',.1);for(const [u,y] of [[-3.55,.35],[-3.1,.35],[-3.55,.8],[-3.1,.8]])flat(u-.17,u+.17,F+y-.15,F+y+.15,yellow,.12);
  const bay=[[2.05,.05],[2.55,.6],[4.35,.6],[4.85,.05]];bay.slice(1).forEach(([U,V],i)=>{
    const [u,v]=bay[i],l=hypot(U-u,V-v);hallWall(set,f(U,V),f(u,v),F+.95,Y,wood,0,{kind:'tudor',trim:wood,bay:l/(i===1?2:1),count:i===1?2:1,w:l/(i===1?2:1)*.84,h:.9,sill:.06,floor:1.02,tone:0},F+.95);
    k.poly(f,[[lerp(u,3.45,.25),0,F-.1],[lerp(U,3.45,.25),0,F-.1],[U,V,F+.95],[u,v,F+.95]],i===1?yellow:'#cf9f2f');
  });
  for(const u of [2.6,3.15,3.75,4.3])k.bar(f,lerp(u,3.45,.25),F-.1,u,F+.95,.1,.5,wood);
  // Above: a beam on heavy brackets, plaster with roundels and figures, two oriels.
  const box=(y,Y,v,c)=>{hallWall(set,f(half,v),f(-half,v),y,Y,c,0);for(const s of [-1,1]){const p=[f(s*half,0),f(s*half,v)];hallWall(set,...(s<0?p.reverse():p),y,Y,c,0)}};
  box(Y,T,J,wood);k.poly(f,[[-half,0,Y],[half,0,Y],[half,J,Y],[-half,J,Y]],'#26272b');box(Y,Y+.32,J+.12,wood);for(const u of [-4.9,-3.4,-1.9,-.4,1.1,4.95])k.box(f,u-.13,u+.13,0,J+.2,Y-.42,Y,wood);
  for(const [u,U] of [[-4.95,-4.05],[-3.85,-2.75],[-.55,.95],[2.85,3.8],[4,4.95]])flat(u,U,Y+1.55,T-.12,tan,J+.04);for(let i=0;i<9;i++){const u=-4.5+i*1.12;flat(u-.5,u+.5,Y+.42,Y+1.42,tan,J+.04);disc(u,Y+.92,.36,J+.06,i%2?'#c2986a':'#e6c79d')}
  for(const [u,c,d] of [[-3.3,'#dfe0d6','#8fa0ad'],[.2,'#b4503c','#e2b26a'],[4.45,'#c98848','#7d8a6a']]){flat(u-.22,u+.22,Y+1.6,Y+2.6,c,J+.07);flat(u-.3,u+.3,Y+2,Y+2.45,d,J+.08);disc(u,Y+2.8,.17,J+.08,'#e8c79c')}
  for(const u of [-1.65,1.9]){const o=[[-.72,.05],[-.45,.5],[.45,.5],[.72,.05]].map(([a,b])=>[u+a,J+b]);o.slice(1).forEach(([U,V],i)=>{const [a,b]=o[i],l=hypot(U-a,V-b);hallWall(set,f(U,V),f(a,b),Y+1.35,T-.05,wood,0,{kind:'tudor',trim:lead,bay:l,count:1,w:l*.86,h:1.5,sill:.15,floor:1.9,tone:0});k.poly(f,[[lerp(a,u,.4),J,Y+1],[lerp(U,u,.4),J,Y+1],[U,V,Y+1.35],[a,b,Y+1.35]],wood)})}
  // The sides have the same timbers with plain plaster.
  for(const s of [-1,1]){const at=v=>f(s*half,v);for(const [y,Y2,c] of [[F+.1,Y-.2,'#d9ab3c'],[Y+.25,T-.15,tan]])for(let i=0;i<7;i++){const a=-13.2+i*1.9,p=[at(a+.12),at(a+1.75)];if(s<0)p.reverse();wallPanel(trimSet,p[1],p[0],y,Y2,c,.05)}}
  // The gable.
  const roof=wingRoof(set,(a,b)=>f(-b,-a),[-G,13.2,-half,half],T,1.2,{kind:'gable',keep:true,color:slate,gable:'#6e473c',gableKind:3,over:.4,foot:hall.wall.base}),peak=T+roof.rise;
  k.poly(f,[[-half,J,T],[half,J,T],[half,G,T],[-half,G,T]],'#26272b');k.box(f,-half-.1,half+.1,J,G+.1,T-.05,T+.18,wood);for(const s of [-1,1])k.bar(f,s*(half+.42),T-.62,0,peak+.02,.3,G+.3,wood);
  k.pane(f,.25,T+2.7,.95,1.25,'tudor',{t:wood,v:G+.05,c:'#6e473c'});
}
const thomasStreet=[
  [-441,-210,()=>({f:2,H:[3.3,2.9],base:.55,front:'s',w:'clap',c:'#d9cf9f',t:thomasWhite,wt:thomasWhite,shut:'#2d4639',win:'sash',bay:2.5,at:-2.35,baseColor:'#a79f92',roof:'gable',pitch:.52,over:.4,rc:'#6b6c6c',cor:'plain',ct:thomasWhite,gwin:'sash',chim:[[-.05,-.32,2],[.12,-.3,1]],chimW:1.5,extra:cornerBoards,door:{kind:'surround',top:'flat',leaf:'#24453a',w:2.2,step:'#a79f92'}})],
  [-431,-213,()=>({f:2,H:[4,3.3],floorAt:-28.15,base:.3,front:'s',w:'plain',c:'#34363c',t:'#34363c',win:'none',cor:'none',baseBand:0,baseWall:'brick',baseColor:'#8d5242',roof:'none',door:null,extra:fleurDeLys})],
  [-420,-213,()=>({f:3,H:[3,2.95,2.35],base:.75,front:'s',w:'clap',c:'#e6cc87',t:thomasWhite,wt:thomasWhite,win:'sash',pane:{sash:{w:1.1,h:1.85,sill:.55}},bay:2.35,at:0,baseWall:'brick',baseColor:'#8f6a58',roof:'gable',pitch:.62,rc:'#7e8385',cor:'plain',ct:thomasWhite,gwin:'sash',chim:[[-.24,0,1.7],[.24,0,1.7]],chimW:1.35,extra:cornerBoards,door:{kind:'surround',top:'ped',leaf:'#2f4a4a',step:'#7d5a49'}})],
  [-405,-215,()=>({f:3,H:[3.8,3.4,2.9],floorAt:-25.45,base:.2,plan:[-413.5,-207.5,-414.15,-217.95,-402.2,-218.7,-401.6,-208.25],front:'s',w:'clap',c:'#a2a08d',t:thomasWhite,wt:thomasWhite,win:['none','sash','sash'],pane:{sash:{w:1.05,h:1.95,sill:.65}},side:({nz,nx})=>nz>.7?null:nx<-.7?{count:3}:{win:'none'},bay:2.35,at:0,baseWall:'brick',baseColor:'#55524f',baseBand:0,roof:'gable',pitch:.62,limit:3,rc:'#6c7071',cor:'dentil',ct:thomasWhite,gwin:'sash',door:null,extra:h=>{cornerBoards(h);artClub(h)}})],
  [-377,-222,()=>({f:2,H:[3.9,3.7],base:.6,front:'e',w:'clap',c:'#e9e4cf',t:'#f4f2ea',win:'segment',pane:{segment:{w:1.1,h:2.3,sill:.7}},bay:3.3,quoin:true,baseWall:'brick',baseColor:'#8e6a5c',cor:'mod',corDeep:.75,roof:'deck',rise:2.1,deep:3.7,rc:'#8f8570',rw:'shingle',top:'#45484b',dorm:{gap:5,w:1.7,kind:'arch',win:'arch'},chim:[[-.28,.3],[.3,-.3]],door:{kind:'portico',w:2.6,top:'flat'}})]
];

// ---------- Providence County Court House, Jackson, Robertson and Adams, 1926–33
// Brick wings with gables and slate roofs round two courts, limestone below, a storey more towards Benefit Street than towards
// South Main. `at` runs up the hill (u) and south (v); heights count from South Main Street, which lies well below the middle.
function courtHouse(){
  const w=blocksByName.get('Providence County Court House');if(!w)return;
  const l=hypot(45.7,19),ex=45.7/l,ez=-19/l,at=axes(-339.2,54.5,ex,ez),y=elevation(-352,58),name=w.name,trimSet=surface(chunkAt(...at(8,0)),'roof'),set=hallSurface(...at(8,0)),
    stone='#d3c9b4',brick='#98503d',slate='#767a78',white='#ece6d8',glass='#46535c',flatTone='#d9d8d2',hall={set,trimSet,name,trim:white,color:brick,kind:1,look:{},wall:w},k=northKit(hall);
  // A wall's frame and the stretch of it between two places along the building.
  const face={e:(u,v0,v1)=>[northFace(...at(u,0),ex,ez),-v1,-v0],w:(u,v0,v1)=>[northFace(...at(u,0),-ex,-ez),v0,v1],n:(v,u0,u1)=>[northFace(...at(0,v),ez,-ex),-u1,-u0],s:(v,u0,u1)=>[northFace(...at(0,v),-ez,ex),u0,u1]};
  // Storeys of a wall: [height at its foot, at its head, stone or not, windows, their size].
  const wall=([f,a,b],rows)=>{for(const [y0,y1,s,n,o={}] of rows)hallWall(set,f(b,0),f(a,0),y+y0,y+y1,s?stone:brick,s?wallKinds.ashlar:1,n?{...paneOf(o.win||'sash',y1-y0,3,s?'#e2dac8':white,{},{w:1.45,h:2.25,sill:.75,...o}),count:n}:null,y+y0)};
  const cap=(u0,u1,v0,v1,h,o=.35,d=.5)=>moulding(trimSet,oblong(at,u0,u1,v0,v1),y+h-d,y+h,o,stone),solid=(u0,u1,v0,v1,h)=>partWall(oblong(at,u0,u1,v0,v1),w.base,y+h,name),
    ridge=(u0,u1,v0,v1,h,pitch,o)=>wingRoof(set,at,[u0,u1,v0,v1],y+h,pitch,{kind:'gable',keep:true,color:slate,gable:brick,over:.15,foot:w.base,...o}),
    cross=(u0,u1,v0,v1,h,pitch,o)=>wingRoof(set,(a,b)=>at(-b,a),[v0,v1,-u1,-u0],y+h,pitch,{kind:'gable',keep:true,color:slate,gable:brick,over:.15,foot:w.base,...o});
  // The raking stone of a gable at the middle m of a wall, with a round window under its point.
  const crest=(f,m,half,h,rise,{eye=.75,ring=true}={})=>{
    for(const s of [-1,1]){k.bar(f,m+s*(half+.1),y+h-.05,m,y+h+rise+.05,.42,.2,stone);k.box(f,m+s*half-.35,m+s*half+.35,-.3,.3,y+h-.3,y+h+.5,stone)}
    const disc=(r,v,c)=>k.poly(f,Array.from({length:12},(_,i)=>{const a=i*PI/6;return [m+r*cos(a),v,y+h+rise*.36+r*sin(a)]}),c);if(ring)disc(eye*1.45,.1,stone);disc(eye,.14,glass);
  };
  // A round-arched window in stone, with a balcony on request.
  const grand=(f,u,y0,h,half,balcony)=>{
    k.box(f,u-half-.75,u+half+.75,0,.16,y+y0,y+y0+h-half,stone);archPanel(trimSet,f,u,.17,half+.75,y+y0+h-half-1.2,y+y0+h+.75,stone);archPanel(trimSet,f,u,.2,half,y+y0+h-half-.1,y+y0+h,'#e4dcc8');k.pane(f,u,y+y0+.1,half*2,h-half-.2,'many',{v:.2,fill:.94,c:stone});
    if(balcony){k.box(f,u-half-.9,u+half+.9,0,1,y+y0-.35,y+y0-.1,stone);railings(trimSet,[f(u-half-.8,.05),f(u-half-.8,.9),f(u+half+.8,.9),f(u+half+.8,.05)],y+y0-.1,.85,stone,.3,4)}
  };
  // ---- Towards Benefit Street: limestone with a row of windows, two storeys of brick, a cornice and an attic.
  const E=[34.8,49.1],high=27,low=[[3.5,8.7,1,0],[8.7,12.5,1,1]],up=n=>[[12.5,16.6,1,n],[16.6,20.5,0,n],[20.5,24.4,0,n]],attic=n=>[24.4,high,0,n,{h:1.5,sill:.5}];
  for(const s of [-1,1]){
    const v=a=>s<0?[-a[1],-a[0]]:a,end=v([15.8,36.6]),out=36.6*s;
    wall(face.e(49.1,...v([29.2,36.6])),[[8.7,12.5,1,0],...up(2),attic(2)]);
    const [f,a,b]=face[s<0?'n':'s'](out,11,49.1),own=(p,q,n)=>[f,s<0?-q:p,s<0?-p:q].concat(n);
    for(const [p,q,n] of [[11,20,2],[20,33,4],[33,49.1,5]]){const e=own(p,q);wall(e,[[2,8.7,1,0],[8.7,12.5,1,q>40?0:n],...up(n),attic(q===33?0:n)]);}
    wall(face.w(11,...v([20,36.6])),[[17,20.5,0,3],[20.5,24.4,0,3],attic(3)]);wall([...face[s<0?'s':'n'](20.2*s,11,34.8)],[[17,high,0,0]]);
    cap(11,49.1,...v([20.2,36.6]),24.6,.4,.55);cap(11,49.1,...v([20.2,36.6]),high+.1,.25,.35);solid(11,49.1,...v([20.2,36.6]),high);
    ridge(11,49.1,...v([20.2,36.6]),high,.36,{kind:'hip'});
    // The gable over the side street with an arched window under it.
    const m=s<0?-26.5:26.5;k.poly(f,[[m-6.5,.08,y+24.6],[m+6.5,.08,y+24.6],[m+6.5,.08,y+high],[m+3.4,.08,y+high+1.1],[m,.08,y+high+3],[m-3.4,.08,y+high+1.1],[m-6.5,.08,y+high]],brick);
    for(const e of [-1,1]){k.bar(f,m+e*6.6,y+high-.1,m+e*3.3,y+high+1.1,.4,.16,stone);k.bar(f,m+e*3.4,y+high+1.05,m,y+high+3.05,.4,.16,stone)}cross(20,33,...v([28.4,36.7]),high,.45);
    k.pane(f,m,y+25.2,1.5,1.9,'sash',{v:.12,c:brick});grand(f,m,17.4,5.4,1.15,true);for(const e of [-1,1])k.pane(f,m+e*3.6,y+25,1.2,1.5,'sash',{v:.12,c:brick});
    // The pavilion with its great window, small round and oval ones, and quoins.
    const P=v([16,29.2]),q=oblong(at,49,52.7,...P),pf=face.e(52.7,...P),pm=(pf[1]+pf[2])/2;
    wall(pf,[[8.7,16.6,1,0],[16.6,20.5,0,0],[20.5,24.2,0,3]]);for(const [g,V] of [['n',P[0]],['s',P[1]]])wall(face[g](V,49,52.7),[[8.7,16.6,1,0],[16.6,24.2,0,0]]);
    moulding(trimSet,q,y+13,y+13.3,.12,stone);quoins(trimSet,q,y+16.7,y+24,stone,.55);cap(49,52.7,...P,24.4,.3,.4);solid(49,52.7,...P,24.4);ridge(47,52.7,...P,24.3,.5,{});crest(pf[0],pm,6.6,24.3,3.3,{eye:.85});
    const g=pf[0];grand(g,pm,13.5,5.6,1.05);for(const e of [-1,1]){for(const d of [1.45,2.05])k.box(g,pm+e*d-.13,pm+e*d+.13,.1,.4,y+13.5,y+17,stone);k.pane(g,pm+e*4.1,y+13.6,1.6,2.9,'many',{v:.1,c:stone});const c=[pm+e*4,y+18.4];k.poly(g,Array.from({length:12},(_,i)=>[c[0]+.72*cos(i*PI/6),.08,c[1]+.72*sin(i*PI/6)]),stone);k.poly(g,Array.from({length:12},(_,i)=>[c[0]+.5*cos(i*PI/6),.11,c[1]+.5*sin(i*PI/6)]),glass)}
    k.box(g,pm-2.4,pm+2.4,.05,.45,y+17,y+17.25,stone);
    // The big double chimney over the cross wall.
    for(const d of [-1.9,1.9]){const [x,z]=at(12.4,28.4*s+d);chimney(set,trimSet,x,z,ex,ez,y+high-.5,y+32.6,1.9,2,brick,stone)}prism(trimSet,oblong(at,11.7,13.1,28.4*s-1.2,28.4*s+1.2),y+high-.5,y+31,'#8b4a39');
    // Low walls and hedge pits along the street stay as the map has them. Next, the wing towards South Main Street.
    const W=v([20.2,34.2]),sf=face[s<0?'n':'s'](34.2*s,-11,11),wf=face.w(-11,...W),wm=(wf[1]+wf[2])/2;
    wall(sf,[[-1,4.6,1,0],[4.6,8.4,1,6],[8.4,12.4,0,6],[12.4,16.4,0,6],[16.4,20.5,0,6]]);wall(face[s<0?'s':'n'](20.2*s,-11,1),[[-1,4.6,1,4],[4.6,8.4,0,4],[8.4,12.4,0,4],[12.4,16.4,0,4],[16.4,20.5,0,4]]);wall(face[s<0?'s':'n'](20.2*s,1,11),[[14,20.5,0,2]]);
    wall(wf,[[10,16.4,0,0],[16.4,20.5,0,3]]);cap(-11,11,...W,20.6,.35);solid(-11,11,...W,20.5);ridge(-11,11,...W,20.5,.55);crest(wf[0],wm,7,20.5,3.85,{eye:.7});quoins(trimSet,oblong(at,-11,11,...W),y+8.5,y+20,'#a4604a',.6);
    const cm=s<0?-4.5:4.5;k.poly(sf[0],[[cm-4,.06,y+20.4],[cm+4,.06,y+20.4],[cm,.06,y+22.6]],brick);for(const e of [-1,1])k.bar(sf[0],cm+e*4.1,y+20.4,cm,y+22.7,.35,.14,stone);cross(.5,8.5,...v([27,34.3]),20.5,.55);
    chimney(set,trimSet,...at(-2.2,27.2*s),ex,ez,y+20.5,y+27,1.4,2.4,brick,stone);
    // The pavilion at the sidewalk: two rows in limestone, a great window over a balcony.
    const O=v([20.4,34]),of=face.w(-18,...O),om=(of[1]+of[2])/2,o=oblong(at,-18,-11,...O);
    wall(of,[[-1,3.2,1,3,{w:1.7,h:2,sill:1.6,win:'barred'}],[3.2,6.2,1,3,{h:1.7,sill:.5}],[6.2,12.6,0,0]]);for(const [g,V] of [['n',O[0]],['s',O[1]]])wall(face[g](V,-18,-11),[[-1,3.2,1,0],[3.2,6.2,1,2,{h:1.7,sill:.5}],[6.2,10.6,0,2],[10.6,12.6,0,2,{win:'round',w:.9,h:.9,sill:.3}]]);
    moulding(trimSet,o,y+3.1,y+3.35,.08,stone);moulding(trimSet,o,y+6.1,y+6.4,.1,stone);cap(-18,-11,...O,12.75,.25,.3);solid(-18,-11,...O,12.6);ridge(-18,-11,...O,12.6,.52);crest(of[0],om,6.8,12.6,3.5,{eye:.3,ring:false});
    grand(of[0],om,7.7,5,1.05,true);for(const e of [-1,1]){k.box(of[0],om+e*4.3-1.1,om+e*4.3+1.1,0,.1,y+7,y+11.6,stone);k.pane(of[0],om+e*4.3,y+7.5,1.6,3.5,'many',{v:.12,c:stone})}
    // Its neighbour with the arch into the yard.
    const Q=v([12.2,20.4]),qf=face.w(-17.8,...Q),qm=(qf[1]+qf[2])/2;wall(qf,[[-1,7,1,0]]);for(const [g,V] of [['n',Q[0]],['s',Q[1]]])wall(face[g](V,-17.8,-13.4),[[-1,7,1,0]]);wall(face.e(-13.4,...Q),[[-1,7,1,0]]);cap(-17.8,-13.4,...Q,7.1,.25);solid(-17.8,-13.4,...Q,7);cross(-17.8,-13.4,...Q,7,.35,{gable:stone,over:.3});
    for(const [r,V,c] of [[1.95,.08,'#e2d9c6'],[1.55,.12,'#2d2a2a']])archPanel(trimSet,qf[0],qm,V,r,elevation(...qf[0](qm,.3))-.2,y+4.6+(r>1.6?.4:0),c);
    // Between the wings, over the forecourt: tall arched windows, then a balustrade before a white flat roof.
    const D=v([6,20.2]),df=face.w(.4,...D);wall(df,[[-1,3.8,1,3],[3.8,7.6,0,4],[7.6,11.4,0,4],[11.4,17,0,4,{win:'arch',w:1.7,h:3.9,sill:.5}]]);moulding(trimSet,oblong(at,.4,11,...D),y+16.9,y+17.2,.2,stone);railings(trimSet,[at(.6,D[0]),at(.6,D[1])],y+17.2,.9,stone,.35,3);flatFace(trimSet,oblong(at,.4,12,...D),y+17,flatTone);
    // The roofs that run between the spine and the wings, and the dark courts beyond them.
    const R=v([6.5,20.2]);wall(face.w(12,...R),[[17,20.4,0,4],[20.4,24,0,4]]);wall(face.e(19.8,...R),[[14,24,0,0]]);cap(12,19.8,...R,24.1,.25,.35);solid(12,19.8,...R,24);cross(12,19.8,...R,24,.5);flatFace(trimSet,oblong(at,19.8,34.8,...R),y+17,'#55565a');
  }
  // ---- The middle of Benefit Street's front: three arches between pairs of windows, balconies, dormers in the eaves.
  const mf=face.e(49.1,-16,16),f=mf[0];
  for(const [a,b,n] of [[-16,-5.6,3],[-5.6,5.6,3],[5.6,16,3]])wall([f,a,b],[[8.7,12.5,1,0],[12.5,16.6,1,a===-5.6?0:n],[16.6,20.5,0,n],[20.5,24.4,0,n]]);
  wall([f,-5.6,5.6],[[24.4,26.4,0,3,{h:1.4,sill:.4}]]);cap(34.8,49.1,-16,16,24.5,.45,.55);solid(34.8,49.1,-16,16,24.4);wall(face.w(34.8,-20.2,20.2),[[17,20.4,0,9],[20.4,24.4,0,9]]);
  cross(34.8,49.1,-20,20,24.4,.52);wall([...face.n(-5.6,42,49.1)],[[24.4,26.4,0,0]]);wall([...face.s(5.6,42,49.1)],[[24.4,26.4,0,0]]);ridge(33,49.1,-5.6,5.6,26.4,.5);crest(f,0,5.6,26.4,2.8,{eye:.7});solid(42,49.1,-5.6,5.6,26.4);
  const g0=elevation(...f(0,2));
  for(const u of [-3.6,0,3.6]){for(const [r,V,c] of [[1.4,.08,'#e2d9c6'],[1.05,.12,'#30302f']])archPanel(trimSet,f,u,V,r,g0-.3,g0+3.75+(r>1.2?.35:0),c);k.poly(f,[[u-.6,.15,g0],[u+.6,.15,g0],[u+.6,.15,g0+2.2],[u-.6,.15,g0+2.2]],'#5b4334');k.box(f,u-1.05,u+1.05,0,.9,y+20.75,y+20.95,'#3a3a38');railings(trimSet,[f(u-1,.05),f(u-1,.85),f(u+1,.85),f(u+1,.05)],y+20.95,.8,'#33332f',.24,4)}
  kept.push([...f(0,2.4),3]);
  for(const u of [-13.6,-10.6,-7.6,7.6,10.6,13.6]){const [x,z]=f(u,-.05);dormer(set,trimSet,x,z,ex,ez,y+24.5,{w:1.7,h:1.7,back:2.6,kind:Math.abs(u)===10.6?'ped':'arch',win:'sash',wall:brick,roof:slate,trim:stone})}
  // ---- The spine: a lower gable over the forecourt, a higher one behind it, then the tower.
  const s1=face.w(.3,-6,6);wall(s1,[[-1,3.8,1,3],[3.8,7.6,0,3],[7.6,11.4,0,3],[11.4,16.6,0,3,{win:'arch',w:1.7,h:3.9,sill:.5}],[16.6,19.6,0,3,{h:1.6,sill:.6}]]);for(const [g,V] of [['n',-6],['s',6]])wall(face[g](V,.3,12),[[16.6,19.6,0,2,{h:1.6,sill:.6}]]);
  cap(.3,12,-6,6,19.7,.25,.35);solid(.3,12,-6,6,19.6);ridge(.3,12,-6,6,19.6,.55);crest(s1[0],0,6,19.6,3.3,{eye:.6});
  const s2=face.w(12,-7,7);wall(s2,[[17,21,0,0],[21,25.4,0,4,{win:'arch',w:1.1,h:2.2,sill:1.4}]]);for(const [g,V] of [['n',-7],['s',7]])wall(face[g](V,12,34.8),[[17,21,0,5],[21,25.4,0,5]]);cap(12,34.8,-7,7,25.5,.3,.4);solid(12,34.8,-7,7,25.4);ridge(12,34.8,-7,7,25.4,.52);crest(s2[0],0,7,25.4,3.64,{eye:.85});
  // The tower in four stages with a clock, a lantern and a gilded cap.
  const U=27,t=r=>oblong(at,U-r,U+r,-r,r),[X,Z]=at(U,0),stage=(r,a,b,c,win,kind=1)=>eachEdge(t(r),(p,q)=>hallWall(set,p,q,y+a,y+b,c,kind,win?{...paneOf(win,b-a,r*2,stone,{},{w:1.5,h:3,sill:1.8}),count:1}:null,y+a));
  stage(5.3,24,36.2,brick);moulding(trimSet,t(5.3),y+35.6,y+36.4,.35,stone);flatFace(trimSet,t(5.3),y+36.2,stone);railings(trimSet,[...t(5.1),t(5.1)[0]],y+36.4,1,stone,.4,3);
  stage(4.2,36.2,44.4,brick,'pediment');quoins(trimSet,t(4.2),y+37.6,y+43.6,stone,.6);moulding(trimSet,t(4.2),y+36.4,y+37.5,.12,stone);moulding(trimSet,t(4.2),y+43.8,y+44.8,.45,stone);flatFace(trimSet,t(4.2),y+44.7,stone);
  stage(3.05,44.6,51.6,stone,null,wallKinds.ashlar);moulding(trimSet,t(3.05),y+45,y+45.5,.15,stone);moulding(trimSet,t(3.05),y+51,y+51.9,.4,stone);flatFace(trimSet,t(3.05),y+51.8,stone);
  for(let i=0;i<4;i++){
    const a=atan2(ez,ex)+i*PI/2,h=axes(X,Z,cos(a),sin(a));
    for(const [r,v,c] of [[1.75,-3.12,stoneWhite],[1.5,-3.17,'#fbfaf4']]){skyTint.set(c);roofFace(trimSet,ringOf(0,0,r,18).map(([p,q])=>{const [m,n]=h(p,v);return [m,y+48.5+q,n]}),skyTint)}
    for(const [p,q,P,Q] of [[-.1,0,.1,1.15],[0,-.1,.85,.1]]){skyTint.set('#2b2b30');roofFace(trimSet,[[p,q],[P,q],[P,Q],[p,Q]].map(([u,e])=>{const [m,n]=h(u,-3.22);return [m,y+48.5+e,n]}),skyTint)}
    const [su,sv]=[[-1,-1],[1,-1],[1,1],[-1,1]][i],c=at(U+su*4.8,sv*4.8),d=at(U+su*2.7,sv*2.7);taper(trimSet,ringOf(...c,.6,4,PI/4),y+36.3,y+40.4,.35,stone);lathe(trimSet,...d,[[.3,y+51.8],[.34,y+52.6],[0,y+53.5]],5,[stone]);
  }
  lathe(trimSet,X,Z,[[2.2,y+51.8],[2,y+52.6],[1.6,y+52.8],[1.5,y+57],[1.85,y+57.2],[1.6,y+57.7]],8,[stone]);for(let i=0;i<4;i++){const a=i*PI/2+atan2(ez,ex);archPanel(trimSet,axes(X,Z,cos(a),sin(a)),0,-1.52,.42,y+53.3,y+56.4,'#4c4a48')}
  lathe(trimSet,X,Z,domeOf(1.35,y+57.7,1.3,3),8,['#d8b24a']);lathe(trimSet,X,Z,[[.12,y+58.9],[.07,y+65.4],[0,y+65.8]],5,['#8f7a4a']);k.box((u,v)=>[X+u*ex,Z+u*ez+v],-.9,.5,-.04,.04,y+64,y+64.35,'#8f7a4a');
  // A limestone colonnade under a roof of glass before the forecourt.
  const row=u=>Array.from({length:9},(_,i)=>at(u,-11+i*22/8));columns(trimSet,row(-17),y-.4,y+5.6,.42,stone,true);columns(trimSet,row(-14.1),y-.4,y+5.6,.42,stone,true);for(const u of [-17,-14.1])prism(trimSet,oblong(at,u-.55,u+.55,-12.2,12.2),y+5.6,y+6.6,stone);prism(trimSet,oblong(at,-17,-14.1,-12.2,12.2),y+6.35,y+6.7,'#9fadaf');
  for(const [r,h] of [[5.3,36.3],[4.2,44.8],[3.05,51.9]])skyWall(t(r),w.base,y+h,name);skyWall(ringOf(X,Z,1.6,8),w.base,y+59.2,name);
}

// ---------- Stephen Hopkins's house: a red paling with a gate on a low wall of rough stone along Hopkins Street
function hopkinsFence(hall){
  const {trimSet,spot}=hall,f=northFace(...hall.front(0,0),spot.nx,spot.nz),V=3.05,red='#8c5046',gate=[spot.mid-.95,spot.mid+.75];
  const post=(u,h,r=.09)=>{const [x,z]=f(u,V),y=elevation(x,z);prism(trimSet,oblong(axes(x,z,spot.ux,spot.uz),-r,r,-r,r),y-.3,y+h,red);prism(trimSet,oblong(axes(x,z,spot.ux,spot.uz),-r-.05,r+.05,-r-.05,r+.05),y+h,y+h+.07,red);if(r>.12)solidPart(oblong(axes(x,z,spot.ux,spot.uz),-r,r,-r,r),y-.3,h+.3)};
  for(const [a,b] of [[-9.4,gate[0]],[gate[1],9.4]]){
    const n=round((b-a)/2.2);for(let i=0;i<n;i++){const u=lerp(a,b,i/n),U=lerp(a,b,(i+1)/n),p=f(u,V),q=f(U,V),y=max(elevation(...p),elevation(...q))+.22,low=min(elevation(...p),elevation(...q))-.3,o=oblong((s,t)=>f(s,V+t),u,U,-.16,.16);
      masonry([...o],low,y,'#8a8172','rubble');flatFace(trimSet,o,y,'#8a8172');railings(trimSet,[p,q],y+.04,.92,red,.24,9);solidPart(o,low,y+.95-low);if(i)post(u,1.35)}
  }
  for(const u of [-9.4,9.4])post(u,1.5);for(const u of gate)post(u,1.95,.15);
}

// ---------- Athenaeum Row, 1845: five houses under one roof, each with a brown porch of two columns, and iron before the areas
function athenaeumRow(hall){
  const {set,trimSet,spot,floor,wall,color}=hall,L=spot.l,f=northFace(...hall.front(0,0),spot.nx,spot.nz),brown='#6b4d43',w=hall.wings[0];
  for(let i=0;i<5;i++){
    const u=-L/2+(i+.5)*L/5,[x,z]=f(u,0),y=max(elevation(...f(u,.1)),elevation(...f(u,1))),place={x,z,ux:-spot.nz,uz:spot.nx,nx:spot.nx,nz:spot.nz,l:L,mid:0,y,floor};
    wallPatch(hall,(a,v)=>f(u-a,v),-1.24,1.24,floor,floor+3.3,{v:.04});raisePorch(set,trimSet,place,{kind:'portico',w:2.5,d:1.7,top:'flat',color:brown,leaf:'#1f2422',step:'#a29c92',roof:brown});kept.push([x+spot.nx*2.4,z+spot.nz*2.4,1.6]);if(i===2)hall.porch=place;
    const a=u+1.7,b=u+L/5-1.7;if(i<4&&b-a>1)kerbFence([f(a,1.75),f(b,1.75)],.85,'#a29c92');
  }
  if(w)for(let i=0;i<5;i++){const m=lerp(w.u0,w.u1,(i+.5)/5),[x,z]=w.at(m,w.mid),[X,Z]=w.at(m+1,w.mid);chimney(set,trimSet,x,z,X-x,Z-z,w.y+w.rise-1.2,w.y+w.rise+1.8,1.7,.8,'#8f4937')}
}

// ---------- George Street above Benefit: the Eliza Ward House of brick on a tall granite cellar, and its two neighbours
function wardHouse(hall){
  const {trimSet,spot,floor,trim}=hall,f=northFace(...hall.front(0,0),spot.nx,spot.nz),k=northKit(hall),g=elevation(...f(.4,.3));
  bayWindow(hall,{u:-.4,w:1.9,d:.75,from:1,kind:'box',win:'sash',c:'#c9bfa6',t:'#d9d0b8',roof:'flat'});const y=hall.levels[1]+.1;k.poly(f,[[-.55,.72,y],[1.35,.72,y],[.7,.05,y-.8],[.1,.05,y-.8]],'#c9bfa6');
  // The street door under an arch in the granite, barred windows on either side.
  archPanel(trimSet,f,.4,.06,1.25,g-.3,g+3.15,'#c7bda8');archPanel(trimSet,f,.4,.09,1,g,g+2.9,'#5a6468');k.box(f,-.6,1.4,0,.16,g+2.05,g+2.2,'#d9d0b8');for(const u of [-.3,1.1])k.box(f,u-.13,u+.13,0,.14,g,g+2.05,'#d9d0b8');k.door(f,.4,g+.02,{leaf:'#1f2827',color:'#d9d0b8',tall:2});
  for(const [u,w,h] of [[-5.2,1.3,1.7],[-2.6,1.2,1.6],[3.3,.9,1],[5.4,.9,.9]])k.pane(f,u,floor-.4-h,w,h,'barred',{t:'#3a3c3c',v:.05,c:'#b3aa98'});
  for(const p of [[-3.2,-3],[6.2,-3.5],[2.4,-6.5]]){const [x,z]=f(...p);chimney(hall.set,trimSet,x,z,spot.nx,spot.nz,hall.top,hall.top+(p[0]<0?6.2:4.6),1.5,.8,'#8a4f3f')}
}
const georgeStreet=[
  [-236,73,()=>({f:2,H:[3.5,3.3],floorAt:-15.95,base:.2,cellar:0,plan:[-248.2,81,-247.6,69.4,-233.4,69.9,-233.4,81.7],front:'s',at:0,w:'brick',c:'#8c5d4c',t:'#d3cab4',wt:'#d9d0b8',win:'sash',side:({nz,l})=>nz>.7&&l>10?{count:5}:null,bay:2.9,baseWall:'ashlar',baseColor:'#b3aa98',lowStorey:'none',cor:'plain',ct:'#cfc6b0',roof:'hip',pitch:.5,rc:'#8f8c84',dorm:{gap:4.4,w:1.6,kind:'ped',win:'sash',back:2.2},chim:0,door:null,extra:wardHouse})],
  [-218,71,()=>({f:3,H:[3,2.9,2.5],base:.7,plan:[-225.3,78.3,-224.7,66.6,-211.7,67.1,-212.3,78.9],front:'s',at:-1.5,w:'brick',c:'#86685a',t:'#e4dece',wt:'#e8e3d6',win:'sash',side:({nx})=>nx<-.7?{w:'rubble',c:'#8f8b82',count:3}:null,bay:2.6,baseWall:'rubble',baseColor:'#8f8b82',cor:'plain',roof:'gable',pitch:.55,rc:'#8b9092',dorm:{gap:4.6,w:1.5,kind:'ped',win:'sash'},chim:2,door:{kind:'surround',top:'flat',leaf:'#e4dece'}})],
  [-207,72,()=>({f:3,H:[2.9,2.8,2.4],base:.6,front:'s',w:'clap',c:'#dfd8b8',t:'#efeadb',wt:'#efeadb',win:'sash',bay:2.6,cor:'plain',roof:'hip',pitch:.5,rc:'#94826a',rw:'shingle',chim:1,door:{kind:'surround',top:'flat'}})]
];

// ---------- Market House: the two storeys added towards South Main Street, with the door in a porch cut into its middle
function marketEast(hall){
  const {set,trimSet,wall,floor,levels,trim,color,name}=hall,f=northFace(-412.85,-4.1,.836,-.549),k=northKit(hall),Y=levels[2]-.25,q=[[-418.4,-7.75],[-416.2,-9.2],[-413.9,-5.7],[-412.9,-6.3],[-410.6,-2.8],[-411.6,-2.2],[-409.5,1],[-411.7,2.45]],V=1.2;
  eachEdge(q,(a,b)=>{const y=min(elevation(...a),elevation(...b))-.5;hallWall(set,a,b,y,Y+1.1,color,1)});flatFace(trimSet,q,Y+.6,'#77756f');partWall(q,wall.base,Y+1,name);
  moulding(trimSet,q,Y-.3,Y+.12,.35,trim);moulding(trimSet,q,Y+1,Y+1.18,.1,trim);
  const mid=k.area(f,-2.1,2.1,.1,V);prism(trimSet,mid,Y+1.1,Y+1.75,'#6f3529');prism(trimSet,k.area(f,-2.2,2.2,0,V+.1),Y+1.75,Y+1.9,trim);
  for(const s of [-1,1]){
    archPanel(trimSet,f,s*4.15,.05,1.5,floor-.2,floor+3.1,'#5c2b22');archPanel(trimSet,f,s*4.15,.08,1.22,floor-.2,floor+2.8,'#6f3529');k.poly(f,[[s*4.15-.5,.12,floor+.7],[s*4.15+.5,.12,floor+.7],[s*4.15+.5,.12,floor+2.2],[s*4.15-.5,.12,floor+2.2]],'#5f7a6a');
    k.pane(f,s*4.15,levels[1]+.35,1.6,2.5,'many',{v:.05});
  }
  k.pane(f,0,levels[1]+.2,3.1,2.6,'pair',{v:V+.05,fill:.95});k.box(f,-2,2,V,V+.06,Y-.85,Y-.35,trim);k.box(f,-1.35,1.35,V,V+.08,levels[1]-.05,levels[1]+.2,trim);
  archPanel(trimSet,f,0,V+.04,1.35,floor-.2,floor+3.75,trim);archPanel(trimSet,f,0,V+.07,1.12,floor-.2,floor+3.5,'#b7a988');k.box(f,-1.1,1.1,V+.05,V+.12,floor+2.45,floor+2.6,trim);for(const s of [-1,1])k.pane(f,s*.82,floor+.9,.42,1.5,'one',{v:V+.1});
  k.door((u,v)=>f(u,v+V+.04),0,elevation(...f(0,V+.4))+.03,{leaf:'#23252a',color:trim,tall:2.1});
  const w=hall.wings[0];if(w){const [x,z]=f(0,-3.2),y=w.y+w.rise;lathe(trimSet,x,z,[[.3,y-.1],[.26,y+.4],[.12,y+.55],[.3,y+1],[.2,y+1.3],[.05,y+1.6],[.1,y+1.8],[0,y+2]],8,[trim])}
}

// ---------- The Dunnell House: dark shingles and ochre trim, a gable to the garden and a glazed porch at the corner
function dunnellPorch(hall){
  const {set,trimSet,trim,color,top,wall,look}=hall,f=northFace(-300.4,-197.75,0,1),k=northKit(hall),D=2.9,W=2.25,g=max(elevation(...f(-W,D)),elevation(...f(W,D)),elevation(...f(0,D))),y=g+.32,cream='#cda757',H=2.55;
  const q=k.area(f,-W,W,0,D);k.step(k.area(f,-W,W,-.05,D),k.lowest(q)-.2,y,'#7f463a');k.solid(q,y,y+H+.8);k.step(k.area(f,-1.9,.1,D,D+.45),k.lowest(k.area(f,-1.9,.1,D,D+.45)),y-.16,'#b4aea4');
  const side=(a,b)=>{const l=hypot(a[0]-b[0],a[1]-b[1]);hallWall(set,a,b,y,y+.95,cream,wallKinds.panel);hallWall(set,a,b,y+.95,y+H,cream,0,{kind:'many',trim:'#d8b566',bay:l/(l>3.5?4:3),count:l>3.5?4:3,w:l/(l>3.5?4:3)*.84,h:1.35,sill:.08,floor:1.6,tone:0})};
  side(q[1],q[2]);side(q[2],q[3]);side(q[3],q[0]);for(const [u,v] of [[-W,D],[W,D],[-W,.1],[W,.1],[.1,D]])k.box(f,u-.13,u+.13,v-.13,v+.13,y,y+H,cream);
  k.poly(f,[[-1.25,D+.06,y],[-.35,D+.06,y],[-.35,D+.06,y+2.15],[-1.25,D+.06,y+2.15]],'#26282b');k.box(f,-W-.25,W+.25,0,D+.25,y+H,y+H+.28,cream);
  wingRoof(set,(a,b)=>f(-b,-a),[-D-.15,0,-W-.2,W+.2],y+H+.28,.72,{kind:'gable',keep:true,color:look.rc,slate:wallKinds.shingle,gable:color,gableKind:3,over:.2});for(const s of [-1,1])k.bar(f,s*(W+.4),y+H+.18,0,y+H+.3+(W+.2)*.72+.05,.2,D+.35,cream);
  hall.porch={x:f(-.8,D)[0],z:f(-.8,D)[1],ux:-1,uz:0,nx:0,nz:1,l:4.5,mid:0,y:g,floor:y};kept.push([...f(-.8,D+1.6),1.5]);
  // The gable to the east, with its windows, and ochre along the eaves of both.
  const e=northFace(-297.95,-205.6,1,0),r=wingRoof(set,(a,b)=>e(-b,-a),[-.35,5.4,-3.6,3.6],top-.1,.9,{kind:'gable',keep:true,color:look.rc,slate:wallKinds.shingle,gable:color,gableKind:3,over:.35,foot:wall.base,gableWin:{kind:'pair',trim:look.wt,w:1.9,h:1.5,sill:.8,tone:0}});
  k.poly(e,[[-3.6,.34,top-.1],[3.6,.34,top-.1],[3.6,.02,top-.6],[-3.6,.02,top-.6]],color);for(const s of [-1,1])k.bar(e,s*3.95,top-.45,0,top-.05+r.rise,.22,.75,trim);
  const s0=northFace(-303.1,-197.75,0,1);for(const s of [-1,1])k.bar(s0,s*5.6,top-.35,0,top+5.2*.95+.05,.24,.5,trim);k.box(s0,-1.5,1.5,0,.45,top+.45,top+.62,trim);
  const arch=northFace(-297.95,-202.4,1,0);archPanel(trimSet,arch,0,.06,.78,hall.floor+.9,hall.floor+2.75,trim);archPanel(trimSet,arch,0,.09,.6,hall.floor+1.05,hall.floor+2.58,'#43505a');
}

// ---------- Woods-Gerry House: the entrance porch on the side of the garden, brick with an arch to each side, and iron balconies over it
function woodsGerryPorch(hall){
  const {set,trimSet,spot,floor,color,levels,wall,name}=hall,f=northFace(...hall.front(0,0),spot.nx,spot.nz),k=northKit(hall),W=2.9,D=4.3,r=.62,stone='#7d5a49',Y=floor+4.45,iron='#2f3335';
  k.step(k.area(f,-W,W,-.05,D),k.lowest(k.area(f,-W,W,0,D)),floor,'#a99f92');const e=k.flight(f,-1.6,1.6,D,floor,{c:'#b5afa5'});
  const sides=[[f,W,D],[northFace(...f(W,D/2),spot.nz,-spot.nx),D/2,0],[northFace(...f(-W,D/2),-spot.nz,spot.nx),D/2,0]];
  for(const [g,half,v] of sides){
    const R=half-r*1.6,spring=Y-.55-R*.92;for(const s of [-1,1]){hallWall(set,g(max(s*half,s*R),v),g(min(s*half,s*R),v),floor,Y,color,1);k.box(g,min(s*half,s*R)-.05,max(s*half,s*R)+.05,v-.02,v+.07,spring-.28,spring,stone);k.box(g,min(s*half,s*R)-.05,max(s*half,s*R)+.05,v-.02,v+.07,floor,floor+.4,stone)}
    k.spandrel(g,0,R,v,northRound(0,R,spring,.92),()=>Y,'#9c4631',.5,10);k.spandrel(g,0,R,v+.06,northRound(0,R,spring,.92),northRound(0,R+.02,spring+.38,.92),stone,.05,10);
  }
  for(const s of [-1,1])k.solid(k.area(f,min(s*W,s*(W-1)),max(s*W,s*(W-1)),D-.7,D),floor-1,Y);k.over(k.area(f,-W,W,0,D),Y-.1,Y+.5);
  const q=k.area(f,-W,W,-.05,D);flatFace(trimSet,k.area(f,-W,W,0,D),Y-.06,'#8b7f74');moulding(trimSet,q,Y,Y+.45,.45,'#55433a');brackets(trimSet,q,Y,.42,.16,.2,.32,'#55433a');flatFace(trimSet,q,Y+.42,'#5f5a56');
  ironRail(f(-W-.2,D+.2),f(W+.2,D+.2),Y+.45,Y+.45,.8);for(const s of [-1,1])ironRail(f(s*(W+.2),0),f(s*(W+.2),D+.2),Y+.45,Y+.45,.8);
  k.door(f,0,floor+.02,{leaf:'#5a3527',color:stone,pair:true,tall:2.4});
  // The fire escape: a balcony under the windows of the top floor and a stair down to the roof of the porch.
  const y=levels[2]+.3;k.box(f,-4.8,2.4,0,1,y-.1,y,iron);ironRail(f(-4.8,1),f(2.4,1),y,y,.85);for(const u of [-4.4,-1.4,1.8])k.bar(f,u,y-.1,u+.01,y-.9,.08,.4,iron);
  for(const v of [.35,.95])k.bar(f,-1.9,Y+.5,-4.3,y,.14,v,iron);for(let i=1;i<9;i++){const u=lerp(-1.9,-4.3,i/9),h=lerp(Y+.5,y,i/9);k.box(f,u-.13,u+.13,.35,.95,h,h+.05,iron)}
  // Two blue banners of the college on the piers.
  k.poly(f,[[W-.98,D+.09,floor+.9],[W-.1,D+.09,floor+.9],[W-.1,D+.09,floor+2.1],[W-.98,D+.09,floor+2.1]],'#1f4fa0');
}

// ---------- Before Pendleton House and the Farago Wing
// Iron on a granite kerb from A to B, `parts` of about two metres each following the ground.
function ironOnKerb({trimSet},A,B,{h=1.25,color='#23262a'}={}){
  const l=hypot(B[0]-A[0],B[1]-A[1]),at=axes(A[0],A[1],(B[0]-A[0])/l,(B[1]-A[1])/l),n=max(1,round(l/2.2));
  for(let i=0;i<n;i++){
    const u=i*l/n,U=(i+1)*l/n,p=at(u,0),q=at(U,0),low=min(elevation(...p),elevation(...q))-.3,y=max(elevation(...p),elevation(...q))+.3,o=oblong(at,u,U,-.17,.17);
    prism(trimSet,o,low,y,'#b8b2a7');libraryRail(trimSet,[[...p,y],[...q,y]],{h,color,gap:.17,post:9});solidPart(oblong(at,u,U,-.1,.1),low,y+h-low);
  }
}
function granitePost({trimSet},x,z,ux,uz,h=1.95){const f=axes(x,z,ux,uz),y=elevation(x,z),q=oblong(f,-.2,.2,-.2,.2);prism(trimSet,q,y-.3,y+h,'#b3aca0');taper(trimSet,q,y+h,y+h+.12,.4,'#c1bab0');solidPart(q,y-.3,h+.3)}
// The garden along the brick sidewalk with its gate, the small wing to the north with a pedimented door below and windows
// between white pilasters above, and the column of five stones like eggs.
function pendletonGarden(hall){
  const {trimSet}=hall,k=northKit(hall),f=northFace(-337.15,-96.25,.969,-.247),v=u=>4.66-.046*u,cream='#e8dfca',iron=(a,b)=>ironOnKerb(hall,f(a,v(a)),f(b,v(b)));
  iron(-11,-1.45);iron(1.45,8.5);iron(9.9,11.3);ironOnKerb(hall,f(11.3,v(11.3)),[-345.2,-107.1]);
  for(const u of [-11,-1.3,1.3])granitePost(hall,...f(u,v(u)),.247,.969);
  for(const s of [-1,1]){const a=f(s*1.1,v(0)),b=f(s*1.2,v(0)-1.1),y=elevation(...a);libraryRail(trimSet,[[...a,y+.05],[...b,y+.05]],{h:1.5,color:'#23262a',gap:.15,post:9})}
  {const [x,z]=f(10.6,2.3);let h=elevation(x,z)-.12;for(const r of [.46,.43,.42,.43,.41]){lathe(trimSet,x,z,[[r*.5,h],[r*.9,h+.3],[r,h+.55],[r*.9,h+.8],[r*.5,h+1.08]],10,['#cbc7c0','#c0bbb4']);h+=1.04}solidPart(ringOf(x,z,.45,6),h-5.3,5.3)}
  const R=penRandom(1904),green=surface(chunkAt(-337,-96),'door');
  for(const [a,b] of [[-10,-3],[3.4,8.2]])for(let u=a;u<b;u+=1.15)bush(green,...f(u,3.4+R()*.5),.55+R()*.2,.4+R()*.2,['#6f9a45','#7da54e'][floor(R()*2)],R);
  for(let u=8.8;u<11;u+=.6)if(abs(u-10.6)>.5)bush(green,...f(u,2.8+R()*.4),.42,.35,'#7f9a5a',R);
  const e=northWall([-346.1,-106.4],[-345,-102.6]),y=max(elevation(...e(0,.2)),elevation(...e(0,1.2)))+.22,up=y+4.05,m=.25;
  k.door(e,m,y,{leaf:'#26282b',color:cream,tall:2.35});k.poly(e,[[m-1.15,.5,y+2.95],[m+1.15,.5,y+2.95],...Array.from({length:7},(_,i)=>[m+1.15*cos(i*PI/6),.5,y+2.95+.5*sin(i*PI/6)])],cream);k.box(e,m-1.2,m+1.2,0,.5,y+2.72,y+2.95,cream);
  // The upper storey, of wood, goes round the bay.
  const faces=[[[-346.1,-106.4],[-345,-102.6],2],[[-346.7,-106.2],[-347.9,-107.4],1],[[-347.9,-107.4],[-349.7,-106.9],1],[[-349.7,-106.9],[-350.8,-105],1]];
  for(const [i,[a,b,n]] of faces.entries()){
    const g=i?northWall(b,a):e,c=g.l/2;k.box(g,-c,c,0,.09,up+.35,up+4.4,cream);k.box(g,-c-.1,c+.1,0,.42,up,up+.35,cream);
    for(let j=0;j<n;j++){const u=(j+.5-n/2)*g.l/n,w=g.l/n-.55;k.pane(g,u,up+1.45,w,2.3,'many',{t:cream,v:.12,fill:.9});for(let q=-2;q<=2;q++)k.box(g,u+q*w/5.4-.05,u+q*w/5.4+.05,.09,.2,up+.5,up+1.2,'#d9cfb8')}
    for(let j=0;j<=n;j++){const u=clamp((j-n/2)*g.l/n,-c+.14,c-.14);k.box(g,u-.14,u+.14,.09,.22,up+.35,up+4.2,cream)}k.box(g,-c,c,.09,.26,up+1.2,up+1.38,cream);
  }
}
// Frazier Terrace across the street: low walls round its beds, a long white slab with three discs of wood, wooden tables, and
// among the shrubs behind it the fountain with two figures of bronze.
function frazierTerrace({name,set,trimSet}){
  const k=northKit({name,set,trimSet,trim:'#d9d4c8'}),at=(u,v)=>[-303+u,-84+v],stone='#d3cdbf',wood='#9a6b48',R=penRandom(1987),green=surface(chunkAt(-303,-84),'door');
  const flat=(q,c,h=.05)=>drape(q.flatMap(a=>at(...a)),'street',c,h),raise=(q,h,c,sink=.4)=>{const p=q.map(a=>at(...a)),low=min(...p.map(a=>elevation(...a)))-sink,y=max(...p.map(a=>elevation(...a)))+h;prism(trimSet,p,low,y,c);k.solid(p,low,y);return y};
  // A strip `w` wide from a to b, in parts that go down with the ground.
  const strip=(a,b,w,h)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),f=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),n=max(1,round(l/2.4));for(let i=0;i<n;i++)raise(oblong(f,i*l/n,(i+1)*l/n,0,w),h,stone)};
  flat([[-9.9,-7.3],[-7.2,-7.55],[-7,-5.6],[-9.3,-4.8]],'#6f5b45');strip([-10.4,-7.6],[-9.6,-4.3],-.5,.4);strip([-9.6,-4.3],[-7.6,-4.9],-.25,.35);
  strip([-9.2,-1.7],[-6,11.3],-.5,.4);strip([-6.3,-2.3],[-9.2,-1.6],-.5,.4);
  flat([[-8.2,-.9],[-5.9,-1.2],[-5,1.5],[-7.4,2]],'#7a8f4a');flat([[-4.9,1.8],[-2.7,5.6],[-3.8,6]],'#6f5b45');flat([[-4.3,-2],[-3.1,-2],[-1.5,4.6]],'#6f7f49',.07);
  const slab=[[-7.2,2.1],[-5,1.6],[-2.72,10.6],[-4.95,11.1]],y=raise(slab,.42,'#efede6');for(const [u,v] of [[-6,2.9],[-4.9,6.8],[-4.05,9.9]])prism(trimSet,ringOf(...at(u,v),.45,12),y,y+.03,'#a58a68');
  for(const [u,v,a] of [[-.5,8.4,1.32],[5.9,8.3,1.32],[-8.4,-6.8,-.09]]){
    const f=axes(...at(u,v),cos(a),sin(a)),y=elevation(...at(u,v)),bench=v<0;
    if(!bench){k.box(f,-1.1,1.1,-.4,.4,y+.68,y+.76,wood);for(const s of [-.8,.8])k.box(f,s-.05,s+.05,-.35,.35,y-.2,y+.68,wood)}
    for(const s of bench?[0]:[-.75,.75]){k.box(f,-1.1,1.1,s-.17,s+.17,y+.4,y+.47,wood);for(const t of [-.9,.9])k.box(f,t-.05,t+.05,s-.12,s+.12,y-.2,y+.4,wood)}
    k.solid(k.area(f,-1.1,1.1,bench?-.2:-.9,bench?.2:.9),y-.2,y+(bench?.47:.7));
  }
  // The fountain.
  const [x,z]=at(7,.3),g=elevation(x+2.6,z)-.38,bronze=['#54746b','#48655d'],dark=['#2f3331','#282c2b'],F=axes(x,z,-.95,-.3);
  lathe(trimSet,x,z,[[2.55,g-1.3],[2.7,g+.45],[2.7,g+.55],[2.3,g+.55],[2.3,g+.4],[0,g+.4]],20,dark);prism(trimSet,ringOf(x,z,2.28,20),g+.3,g+.44,'#8aa3a3');lathe(trimSet,x,z,[[.55,g+.4],[.5,g+.9],[1.55,g+1.4],[1.62,g+1.5],[1.3,g+1.46],[0,g+1.42]],14,bronze);
  for(const [v,h,lean] of [[-.6,2.75,1],[.65,2.3,.8]]){
    const [X,Z]=F(.05,v),b=g+1.4,s=h/2.75;lathe(trimSet,X,Z,[[.42*lean,b],[.34*lean,b+.8*s],[.3*lean,b+1.4*s],[.43*lean,b+2*s],[.4*lean,b+2.2*s],[.12,b+2.32*s],[.11,b+2.4*s],[.19,b+2.52*s],[.18,b+2.72*s],[.05,b+2.85*s]],9,bronze);
    const q=F(.3,v),r=F(.36,v+(v<0?.42:-.42));for(const [p,lo,hi] of [[q,1.35,1.6],[r,1.15,2.05]])lathe(trimSet,...p,[[.05,b+lo*s],[.11,b+(lo+.1)*s],[.1,b+(hi-.05)*s],[.04,b+hi*s]],6,bronze);
  }
  k.solid(ringOf(x,z,2.7,12),g-1.3,g+.5);k.solid(ringOf(x,z,1,8),g,g+4.1);flat(Array.from({length:18},(_,i)=>[7+3.9*cos(i*TAU/18),.3+3.9*sin(i*TAU/18)]),'#cdbb9c');flat([[4,2],[5.4,3.2],[5.8,6.2],[4.3,6.2]],'#cdbb9c');
  for(let i=0;i<60;i++){const u=-.5+R()*16,v=-6+R()*13,[X,Z]=at(u,v);if(hypot(u-7,v-.3)<4.6||u<1.2+v*.25||u>3.2&&u<6.6&&v>1||v>5.4&&u<11||abs(Z+88.3-(X+305)*-.26)<2.4||isBlocked(X,Z,.8))continue;bush(green,X,Z,.7+R()*.5,.6+R()*.6,['#5d8240','#4d7038','#8a5a62','#6f9a45'][R()*4|0],R)}
  for(const [u,v,size,color] of [[2.4,-6.4,.8,2],[13.4,-3.4,.85,5],[13.2,5.6,.7,1]]){const [X,Z]=at(u,v);trees.push({x:X,z:Z,r:size*4.5});block(X,Z,size*.75,size*.75,6*size).trunk=true;forest.push({x:X,z:Z,size,color,kind:2,turn:u,tint:1})}
}

// ---------- The RISD quad
// East of the Met's long wing a court with a white tent, west of it a garden with a paved place and tables, and at the corner of
// Waterman Street the terrace of the Met behind a low wall, seen from the air in 2025 and 2026.
function risdQuad({name,set,trimSet}){
  const k=northKit({name,set,trimSet,trim:'#cfc9bc'}),wood='#9a6b48',R=penRandom(1959),green=surface(chunkAt(-246,-140),'door');
  const T=-8.55,q=[[-254.6,-117.4],[-250.8,-113.8],[-247.9,-112.4],[-241.4,-112.8],[-241.4,-104.9],[-246.1,-104.9],[-246,-107.2],[-252.3,-107.4],[-255.3,-108.6],[-257.3,-110.2],[-258.4,-110.3]],low=k.lowest(q);
  masonry(q,low,T-.12,'#9a5a45','brick');k.step(q,T-.14,T,'#c4bcab');
  for(let i=0;i<10;i++){
    if(i===2)continue;const a=q[i],b=q[i+1],l=hypot(b[0]-a[0],b[1]-a[1]),f=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);if(l<1.4&&i>8)continue;if(i===3)continue;
    const w=oblong(f,0,l,-.02,.3);masonry(w,T-.1,T+.85,'#9a5a45','brick');prism(trimSet,oblong(f,-.05,l+.05,-.08,.36),T+.85,T+.97,'#cfc9bc');k.solid(w,min(...w.map(a=>elevation(...a)))-.3,T+.95);
  }
  for(const [x,z] of [[-254.6,-112.4],[-250.9,-110.9],[-248,-110.7],[-244.6,-109.6],[-243.6,-106.8]]){lathe(trimSet,x,z,[[.55,T+.7],[.55,T+.76],[.05,T+.76],[.04,T+2.3],[1.35,T+2.2],[.05,T+2.75],[0,T+2.8]],8,['#54524f','#605e5a']);lathe(trimSet,x,z,[[.3,T],[.05,T+.1],[.05,T+.7]],6,['#54524f']);solidPart(ringOf(x,z,.5,6),T,.78)}
  // The tent.
  const f=axes(-210.4,-143.4),W=7.6,D=4.8,y=max(elevation(-202.8,-143.4),elevation(-202.8,-138.6))+2.45,e=[[-W,-D],[W,-D],[W,D],[-W,D]].map(a=>f(...a));
  for(let i=0;i<=4;i++)for(const v of [-D,D]){const [x,z]=f(-W+i*W/2,v),g=elevation(x,z);prism(trimSet,ringOf(x,z,.07,6),g-.1,y,'#d9dbdb');solidPart(ringOf(x,z,.1,6),g-.1,2.5)}
  eachEdge(e,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),n=round(l/1.9);for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,p=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],r=[lerp(a[0],b[0],u),lerp(a[1],b[1],u)],m=[(p[0]+r[0])/2,(p[1]+r[1])/2];for(const c of [1,.92]){skyTint.set('#f2f3f1').multiplyScalar(c);const s=c<1?[r,p]:[p,r];roofFace(trimSet,[[s[0][0],y,s[0][1]],[s[1][0],y,s[1][1]],[s[1][0],y-.3,s[1][1]],[m[0],y-.42,m[1]],[s[0][0],y-.3,s[0][1]]],skyTint)}}});
  const P=(u,v,h)=>[u,v,h],r=3,H=y+2;for(const t of [[P(-W,D,y),P(W,D,y),P(r,0,H),P(-r,0,H)],[P(W,-D,y),P(-W,-D,y),P(-r,0,H),P(r,0,H)],[P(W,D,y),P(W,-D,y),P(r,0,H)],[P(-W,-D,y),P(-W,D,y),P(-r,0,H)]]){k.poly(f,t,'#f5f6f4');k.poly(f,t.map(([a,b,h])=>[a,b,h-.03]).reverse(),'#dfe2e0')}
  k.over(e,y-.35,y+1);
  const table=(x,z,a)=>{const f=axes(x,z,cos(a),sin(a)),y=elevation(x,z);k.box(f,-1.2,1.2,-.4,.4,y+.68,y+.76,wood);for(const s of [-.8,.8])k.box(f,s-.05,s+.05,-.35,.35,y-.3,y+.68,wood);for(const s of [-.75,.75]){k.box(f,-1.2,1.2,s-.17,s+.17,y+.4,y+.47,wood);for(const t of [-.9,.9])k.box(f,t-.05,t+.05,s-.12,s+.12,y-.3,y+.4,wood)}k.solid(k.area(f,-1.2,1.2,-.9,.9),y-.3,y+.7)};
  table(-246.8,-148,1.57);table(-247.6,-143.4,1.57);for(const [x,z] of [[-226.6,-151],[-229,-141.6],[-227.6,-137.4],[-209.6,-129.4],[-210.6,-124.6]]){const y=elevation(x,z);lathe(trimSet,x,z,[[.3,y],[.05,y+.1],[.05,y+.7],[.55,y+.71],[.55,y+.76],[0,y+.76]],8,['#54524f']);solidPart(ringOf(x,z,.5,6),y-.2,.95)}
  // Shrubs and a few trees in the garden.
  for(let i=0;i<46;i++){const x=-266+R()*22,z=-145.5+R()*30;if(z<-139&&x>-251.2||isBlocked(x,z,1)||x<-262+(z+138)*.6)continue;bush(green,x,z,.7+R()*.5,.6+R()*.6,['#5d8240','#4d7038','#6f9a45'][R()*3|0],R)}
  for(const [x,z,size,color] of [[-246.6,-131,.8,6],[-250,-124,.62,2],[-259,-143.6,.6,5],[-205,-128.4,.7,2]])if(!isBlocked(x,z,.8)){trees.push({x,z,r:size*4.5});block(x,z,size*.75,size*.75,6*size).trunk=true;forest.push({x,z,size,color,kind:2,turn:x,tint:1})}
}
