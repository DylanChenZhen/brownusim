// The music department between Hope Street and Orwig, from photographs: Grant Recital Hall and the Fulton Rehearsal Hall
// in the stables of 1845 on Benevolent Street, the Morrison-Gerard Studios at the corner, and the Steinert Center. Below
// them stands the inside of the recital hall, with a concert grand that Bruno can play.
// A single window or door on a wall. `at` runs to the right along the wall as seen from outside (u), and out of it (v).
const musicPane=(set,at,u,v,w,low,h,kind,trim,{color=trim,skin=0,tone=0,n=1}={})=>hallWall(set,at(u+w/2,v),at(u-w/2,v),low,low+h,color,skin,{kind,trim,bay:w/n,count:n,w:w/n,h,sill:0,floor:h,tone});
// The frame of one wall of an oblong: 0 south, 1 west, 2 north, 3 east, each from its left corner.
const musicSides=(f,[u,U,v,V])=>{const [x,z]=f(0,0),[X,Z]=f(1,0),c=X-x,s=Z-z;return [axes(...f(u,V),c,s),axes(...f(u,v),-s,c),axes(...f(U,v),-c,-s),axes(...f(U,V),s,-c)]};
// A plaque or a board with words, on a wall whose outside looks along `out`.
function musicSign(at,u,v,y,w,h,text,ink,paper,size=40){
  const [x,z]=at(u,v),[X,Z]=at(u,v+1),g=group(campus,x,0,z,atan2(X-x,Z-z));g.userData.base=0;
  sheetPlane(g,sheetFace(round(w*230),round(h*230),letter(text,ink,paper,'Georgia,serif',size)),0,y,.01,w,h);
}
// A gently sloping walk along u from height a to height b, held up to the ground.
function musicRamp(set,f,u,U,v,V,a,b,low,color){
  const n=max(1,round(abs(U-u)/.6)),P=(k,w,y)=>{const [x,z]=f(k,w);return [x,y,z]},face=(q,c)=>{skyTint.set(c);roofFace(set,q,skyTint)};
  for(let i=0;i<n;i++)solidPart(oblong(f,min(lerp(u,U,i/n),lerp(u,U,(i+1)/n)),max(lerp(u,U,i/n),lerp(u,U,(i+1)/n)),v,V),low,lerp(a,b,(i+.5)/n)-low).step=true;
  const s=u<U?[u,U,a,b]:[U,u,b,a];
  face([P(s[0],v,s[2]),P(s[1],v,s[3]),P(s[1],V,s[3]),P(s[0],V,s[2])],color);
  face([P(s[0],V,low),P(s[1],V,low),P(s[1],V,s[3]),P(s[0],V,s[2])],'#b0a897');face([P(s[1],v,low),P(s[0],v,low),P(s[0],v,s[2]),P(s[1],v,s[3])],'#b0a897');
  for(const [k,y] of [[s[0],s[2]],[s[1],s[3]]])face([P(k,v,low),P(k,V,low),P(k,V,y),P(k,v,y)],'#a69e8e');
}
// A zinc pipe from the gutter: out under the eave, back to the wall and down.
function rainPipe(set,at,u,top,foot,out=.8){
  const P=(a,v,y)=>{const [x,z]=at(a,v);return [x,y,z]},c='#747d85';skyTint.set(c);
  for(const s of [-.06,.06])roofFace(set,[P(u+s,out,top),P(u+s,out,top-.16),P(u+s,.05,top-.95),P(u+s,.05,top-.75)],skyTint);
  roofFace(set,[P(u-.06,out,top-.16),P(u+.06,out,top-.16),P(u+.06,.18,top-.95),P(u-.06,.18,top-.95)],skyTint);
  prism(set,oblong(at,u-.06,u+.06,.04,.17),foot,top-.75,c,false);prism(set,oblong(at,u-.1,u+.1,.02,.21),top-1.05,top-.92,c);
}
// Tall dark double doors under a pane of glass, in a deep frame.
function tallDoor(set,trim,at,u,v,floor,w,h){
  prism(trim,oblong(at,u-w/2,u+w/2,v-.05,v+.1),floor,floor+h,'#232b2c');
  musicPane(set,at,u,v+.115,w-.24,floor+2.5,h-2.62,'plate','#232b2c',{tone:1});
  for(const s of [-1,1]){wallPanel(trim,at(u+s*(w/4-.05)+w/4-.1,v+.1),at(u+s*(w/4-.05)-w/4+.1,v+.1),floor+.04,floor+2.4,'#343d3e',.02);prism(trim,oblong(at,u+s*.1-.025,u+s*.1+.025,v+.14,v+.2),floor+.7,floor+1.9,'#c9c5b8')}
}

// ---------- Grant Recital Hall and Fulton Rehearsal Hall
// One brick range of ten tall windows under a slate roof with deep eaves, and at its east end a block of two storeys.
// Both doors are on the garden side, towards Orwig: Fulton's up a flight between concrete cheeks, Grant's on a landing
// with a ramp, a long bench and a wall that carries the poster case.
for(const name of ['Grant-Fulton','Morrison-Gerard Chamber Music Studios','Steinert'])ownEntrance.add(name); // Made here, not by halls.js.
const grantAt=axes(512.1,177.5,.9976,.0698);
function grantFulton(hall){
  const {set,trimSet:T,floor:F,wall,look,name}=hall,f=grantAt,brick=look.c,slate='#59616b',eave=F+4.2,high=F+7,over=.88,low=wall.base,N=.8,S=17.6,E=29.5,L=42.1,mid=(N+S)/2;
  const P=(u,v,y)=>{const [x,z]=f(u,v);return [x,y,z]},cement='#c6c0b2',board='#aaa496',green='#26383a',brown='#7d6a5b';
  const range=musicSides(f,[0,E,N,S]),block=musicSides(f,[E,L,N,S]);
  // ---------- The roof of the range runs into that of the block.
  const pitch=.5,half=(S-N)/2,rise=half*pitch,e=eave-over*pitch,meet=(high-eave)/pitch,end=33.4;
  slopeFace(set,[P(-over,S+over,e),P(E,S+over,e),P(E,S-meet,high),P(end,mid,eave+rise),P(half,mid,eave+rise)],slate);
  slopeFace(set,[P(E,N-over,e),P(-over,N-over,e),P(half,mid,eave+rise),P(end,mid,eave+rise),P(E,N+meet,high)],slate);
  slopeFace(set,[P(-over,N-over,e),P(-over,S+over,e),P(half,mid,eave+rise)],slate);
  const body=skyWall(oblong(f,0,38,N,S),low,eave+rise*.5,name),[cx,cz]=f(19,mid);
  body.roof={x:cx-body.x,z:cz-body.z,ux:.9976,uz:.0698,half,span:19,hipped:half,h:eave-low,rise};body.placed=true;body.map=false;
  wingRoof(set,f,[E,L,N,S],high,.42,{kind:'hip',color:slate,over,foot:low});
  prism(T,oblong(f,half,end-.6,mid-.12,mid+.12),eave+rise-.12,eave+rise+.07,'#cdd2d2');
  // Open eaves: boards, the ends of the rafters and a gutter.
  for(const [q,y] of [[oblong(f,0,E-over,N,S),eave-over*pitch],[oblong(f,E,L,N,S),high-over*.42]]){moulding(T,q,y-.1,y-.02,over-.05,'#8b8f8c');moulding(T,q,y-.04,y+.09,over+.05,'#6d767e');brackets(T,q,y-.1,.98,.13,.24,over-.2,'#c9c4b6')}
  for(const u of [1.3,8.75,17.6,26.55,E-.3])rainPipe(T,range[0],u,u>28?high-.36:e+.02,elevation(...f(u,S+.2))-.2,over+.02);
  for(const u of [.6,15,E-.5])rainPipe(T,range[2],u,e+.02,elevation(...f(E-u,N-.2))-.2,over+.02);
  // The block above the eaves of the range.
  eachEdge(oblong(f,E,L,N,S),(a,b)=>hallWall(set,a,b,eave,high,brick,1));
  const s=block[0],face=(u,U,out,y,Y)=>{const q=oblong(s,u,U,0,out);for(const [a,b] of [[2,3],[1,2],[3,0]])hallWall(set,q[a],q[b],y,Y,brick,1);prism(T,oblong(s,u-.03,U+.03,0,out+.04),Y,Y+.1,'#8a4030')};
  face(0,6.1,.11,low-1,F+3.75);for(const u of [6.1,10])face(u,u+1.5,.3,low-1,high-.5);
  for(const [u,v,w] of [[3.6,0,1.35],[8.8,0,1.3],[12,0,.95]]){musicPane(set,s,u,v+.03,w,F+4.5,1.75,'one',green);prism(T,oblong(s,u-w/2-.18,u+w/2+.18,0,.18),F+4.32,F+4.5,brown)}
  prism(T,oblong(s,2.75,4.45,.05,.2),F+.15,F+2.75,green);wallPanel(T,s(4.2,.2),s(3,.2),F+.2,F+2.45,brown,.02);
  musicPane(set,s,8.8,.03,1.3,F+.75,2.1,'one',green);prism(T,oblong(s,8,9.6,0,.16),F+.58,F+.75,brown);
  for(let i=0;i<4;i++)for(const y of [.8,4.5]){const u=2.4+i*4;musicPane(set,block[3],u,.03,1.3,F+y,y>4?1.75:2.1,'one',green);prism(T,oblong(block[3],u-.8,u+.8,0,.16),F+y-.18,F+y,brown)}
  for(const u of [2.4,6.3,10.2]){musicPane(set,block[2],u,.03,1.2,F+4.6,1.6,'one',green);prism(T,oblong(block[2],u-.75,u+.75,0,.15),F+4.43,F+4.6,brown)}
  // Sills under the tall windows; a plain back to Benevolent Street, with small high windows and two service doors.
  for(let i=0;i<10;i++)if(i!==2&&i!==8){const u=(i+.5)*E/10;prism(T,oblong(range[0],u-.88,u+.88,0,.17),F+.32,F+.5,brown)}
  for(const u of [4.5,11.5,18.5,25.5]){musicPane(set,range[2],u,.03,1.5,F+2.5,.85,'one',green);prism(T,oblong(range[2],u-.9,u+.9,0,.14),F+2.36,F+2.5,brown)}
  for(const [at,u] of [[range[2],21.8],[block[2],8.2]]){const y=max(elevation(...at(u-.7,.3)),elevation(...at(u+.7,.3)));prism(T,oblong(at,u-.75,u+.75,-.02,.1),y-.5,y+2.35,green);wallPanel(T,at(u+.6,.1),at(u-.6,.1),y+.02,y+2.2,'#39484a',.02)}
  // Two white lanterns with copper caps, side by side on the block, and louvred vents to the north.
  for(const v of [7.1,11.3]){
    const y=high+1.1,q=oblong(f,32.6,34.6,v-1,v+1);prism(T,q,y-.6,y+1.75,'#eceade',false);moulding(T,q,y+1.7,y+1.92,.24,'#f4f1e6');moulding(T,q,y+.35,y+.45,.05,'#d5d1c3');
    for(const at of musicSides(f,[32.6,34.6,v-1,v+1]))musicPane(set,at,1,.03,1.5,y+.55,1.05,'louvre','#e3e0d3');
    const [x,z]=f(33.6,v);eachEdge(widen(q,.34),(a,b)=>roofFace(T,[[a[0],y+1.92,a[1]],[b[0],y+1.92,b[1]],[x,y+2.6,z]],skyTint.set('#8fb8a4')));
    skyWall(q,low,y+2.1,name);
  }
  for(const u of [4,20,23.5]){const v=N+3.4,y=eave+3.4*pitch;prism(T,oblong(f,u-.6,u+.6,v-.5,v+1),y-.5,y+.55,'#e6e3d8');musicPane(set,range[2],E-u,-2.88,1,y-.05,.5,'louvre','#d9d6ca')}

  // ---------- The way up to the Fulton Rehearsal Hall
  const bay=E/10,uF=2.5*bay,uG=8.5*bay,at=range[0],g=(u,v)=>elevation(...f(u,v));
  tallDoor(set,T,at,uF,0,F,1.9,3.62);tallDoor(set,T,at,uG,0,F,1.9,3.62);
  const ground=g(uF,S+2.3),D=S+1.1;tread(T,oblong(f,uF-1.25,uF+1.25,S,D),ground-.6,F,cement);
  const foot=flight(T,f,uF-1.05,uF+1.05,D,F,ground,{run:.31,rise:.17,colors:['#bdb7a8',cement]});
  for(const k of [-1,1]){
    const q=oblong(f,uF+k*1.2-.15,uF+k*1.2+.15,S,foot-.1);prism(T,q,ground-.6,F+.28,board);solidPart(q,ground-.6,F+.88-ground);
    for(let i=1;i<5;i++)for(const w of [-.155,.155])roofFace(T,(p=>w<0?p.reverse():p)([P(uF+k*1.2+w,S,ground+i*.21),P(uF+k*1.2+w,S,ground+i*.21+.03),P(uF+k*1.2+w,foot-.12,ground+i*.21+.03),P(uF+k*1.2+w,foot-.12,ground+i*.21)]),skyTint.set('#8f897b'));
    libraryRail(T,[[...f(uF+k*1.2,S+.1),F+.28],[...f(uF+k*1.2,D),F+.28],[...f(uF+k*1.2,foot-.15),F-.2]],{h:.62,gap:9,open:true});
  }
  // ---------- The landing of the recital hall
  const front=S+1.7,G=g(uG,front+.9),W=22.6,R=26.55,ramp=15.2;
  tread(T,oblong(f,W,R,S,front),G-.6,F,cement);
  const last=flight(T,f,W+1.1,R,front,F,G,{run:.28,rise:.175,colors:['#bdb7a8',cement]});
  musicRamp(T,f,W,ramp,S+.03,S+1.68,F,g(ramp,S+.7)+.03,G-.8,cement);
  const rampRail=[[W,S+1.62,F],[ramp+.2,S+1.62,g(ramp,S+.7)+.05]];libraryRail(T,rampRail.map(([u,v,y])=>[...f(u,v),y]),{h:.86,gap:1.5});
  // The bench: a slab that hangs over its foot, along the ramp and the landing.
  const seat=oblong(f,18.1,W+1.06,front+.04,front+.66);prism(T,seat,F-.2,F+.02,'#d3cdbf');flatFace(T,[...seat].reverse(),F-.2,'#8f897b');prism(T,oblong(f,18.6,W+1,front+.02,front+.3),G-.6,F-.2,board);solidPart(seat,G-.5,F+.52-G);
  // The wall beside the steps, cast between rough boards, and the case at its end.
  const w0=R+.02,w1=w0+.26,out=S+3.05,top=F+.95;prism(T,oblong(f,w0,w1,S+.35,out),G-.7,top,board);solidPart(oblong(f,w0,w1,S+.35,out),G-.7,top+.7-G);
  for(let y=G+.12;y<top-.05;y+=.17)for(const [u,k] of [[w0-.006,-1],[w1+.006,1]])roofFace(T,(p=>k<0?p.reverse():p)([P(u,out,y),P(u,S+.35,y),P(u,S+.35,y+.022),P(u,out,y+.022)]),skyTint.set('#918b7d'));
  libraryRail(T,[[...f(w0-.12,front-.1),F],[...f(w0-.12,last-.1),G+.1]],{h:.86,gap:9,open:true});
  posterCase(T,f,(w0+w1)/2,S+2.6,G+1);
  for(const [q,u,y,text,w] of [[s,1.25,F+1.15,'GRANT RECITAL HALL',1.75],[range[0],4*bay,F+1.05,'FULTON REHEARSAL HALL',1.75]]){
    prism(T,oblong(q,u-w/2-.03,u+w/2+.03,0,q===s?.15:.06),y-.17,y+.17,'#d6cdb9');musicSign(q,u,q===s?.15:.06,y,w,.29,text,'#57503f','#ded5c1',38);
  }
  // Rhododendrons between the two doors and along the block, paving round the case, hoops for bicycles, a lamp.
  const beds=surface(chunkAt(530,197),'door'),r=penRandom(1845),shrub=(u,v,w,h)=>{const [x,z]=f(u,v);bush(beds,x,z,w,h,['#3f6a35','#4c7a3c','#5b8544'][floor(r()*3)],r)};
  for(let u=10.2;u<14.6;u+=.95){shrub(u,S+.85+r()*.2,.8+r()*.2,1.25+r()*.35)}for(const u of [1.6,2.9,4.3])shrub(u,S+.9,.8,1.1+r()*.3);
  for(let u=28.4;u<41.5;u+=1.15)shrub(u,S+1+r()*.35,.75+r()*.25,.95+r()*.4);
  for(const [u,v,k] of [[2,S+1,2.4],[4.4,S+1,1.6],[12.4,S+1,3.2],[17.5,S+1,2.4],[23,S+1,3],[uF,S+3,1.8],[uG,S+3.4,2],[30,S+1,2.3],[34,S+1,2.6],[38,S+1,2.6],[41,S+1,2]])kept.push([...f(u,v),k]);
  for(const q of [[23.6,last-.1,26.9,last-.1,26.9,20.45,23.6,20.3],[26.9,S+1.9,31.3,S+2.2,31.4,23.2,30.3,24.3,26.9,21.1]])drape(q.flatMap((u,i)=>i%2?[]:f(u,q[i+1])),'street','#cfc9bb',.034);
  furnish('stand0',...f(29.6,21.4),-.07);lamp(...f(33.4,22.4));bench(...f(21.5,24),-.07);
  hall.porch={...hall.spot};
}
// A black case on the wall, with the name above and a poster for each side.
function posterCase(set,f,u,v,y){
  const q=oblong(f,u-.2,u+.2,v-.46,v+.46);prism(set,q,y,y+1.62,'#1b1c1e');solidPart(q,y,1.62);
  const bill=sheetFace(240,400,(c,w,h)=>{
    c.fillStyle='#1b1c1e';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font='bold 21px Arial';c.fillText('GRANT RECITAL HALL',w/2,34,w-22);
    c.fillStyle='#f6eac6';c.fillRect(16,52,w-32,h-70);
    c.fillStyle='#a3252a';c.fillRect(28,66,w-56,176);c.fillStyle='#f6eac6';c.font='bold 44px Georgia';c.fillText('BRUNO',w/2,118,w-70);c.font='italic 24px Georgia';c.fillText('at the piano',w/2,150);
    // The lid and keys of a grand.
    c.fillStyle='#231a18';c.beginPath();c.moveTo(56,220);c.lineTo(56,196);c.quadraticCurveTo(120,186,150,166);c.lineTo(184,176);c.lineTo(184,220);c.fill();c.fillStyle='#fff';c.fillRect(48,204,30,8);
    c.fillStyle='#2f5a72';c.fillRect(28,254,86,108);c.fillStyle='#e0a63c';c.fillRect(126,254,86,108);c.fillStyle='#fff';c.font='bold 19px Georgia';c.fillText('Chamber',71,300,78);c.fillText('music',71,324,78);c.fillStyle='#3a2414';c.fillText('Student',169,300,78);c.fillText('recital',169,324,78);
  });
  for(const s of [-1,1]){const [x,z]=f(u+s*.2,v),[X,Z]=f(u+s,v),g=group(campus,x,0,z,atan2(X-x,Z-z));g.userData.base=0;sheetPlane(g,bill,0,y+.82,.012,.86,1.5)}
}

// ---------- The Morrison-Gerard Studios
// A square pavilion with arched windows and a slate hat at the corner of Hope Street, and a low flat wing with white
// woodwork that joins it to Fulton. The red door is in the wing, up a few steps or a ramp.
const gerardAt=axes(491.3,176.2,.9976,.0698);
function morrisonGerard(hall){
  const {set,trimSet:T,floor:F,wall,look,name}=hall,f=gerardAt,brick=look.c,white='#efeade',stone='#b9ad98',low=wall.base,g=(u,v)=>elevation(...f(u,v)),[south,west,north]=musicSides(f,[0,7.7,0,9.45]);
  // Brick hoods over the arches, stone sills, a granite foot, and small openings to the basement.
  for(const [at,l,n] of [[south,7.7,3],[west,9.45,2],[north,7.7,2]])for(let i=0;i<n;i++){
    const u=(i+.5)*l/n;for(let k=0;k<8;k++){const a=PI*k/8,b=PI*(k+1)/8,p=(r,t)=>{const [x,z]=at(u+r*cos(t),.05);return [x,F+2.85+r*sin(t),z]};roofFace(T,[p(.7,a),p(.95,a),p(.95,b),p(.7,b)],skyTint.set(k%2?'#8a3c2b':'#a04a36'))}
    prism(T,oblong(at,u-.85,u+.85,0,.16),F+.72,F+.9,'#80563f');
  }
  for(const at of [south,west,north])for(let i=0;i<1;i++){const l=at===west?9.45:7.7,y=min(elevation(...at(0,.1)),elevation(...at(l,.1)));prism(T,oblong(at,-.08,l+.08,-.02,.09),y-.5,y+.45,stone)}
  for(const u of [1.9,5.8]){const y=elevation(...north(u,.2))+.1;archPanel(T,north,u,.1,.45,y,y+.75,stone);archPanel(T,north,u,.12,.33,y+.02,y+.63,'#2a3136')}
  const y0=elevation(...west(4.72,.3));archPanel(T,west,4.72,.1,.72,y0-.2,y0+1.62,stone);archPanel(T,west,4.72,.12,.58,y0,y0+1.5,'#7a2a28');
  for(const [i,t] of ['Grant Recital Hall','Fulton Rehearsal Hall','Morrison-Gerard Studios'].entries())musicSign(west,4.72,.02,F+2.35-i*.34,1.5,.28,t,'#f1eee4','#1d1f20',34);
  // ---------- The wing
  const V=6.8,A=7.7,B=20.75,h=3.45,wing=oblong(f,A,B,.5,V),front=musicSides(f,[A,B,.5,V])[0],back=musicSides(f,[A,B,.5,V])[2],X=u=>u-A;
  eachEdge(wing,(a,b,i)=>{if(i===3)return;hallWall(set,a,b,min(elevation(...a),elevation(...b))-.7,F+h,brick,1)});
  capRoof(set,wing,F+h,'#a7a39b');moulding(T,oblong(f,A+.4,B-.1,.5,V),F+h-.5,F+h-.22,.12,white);moulding(T,oblong(f,A+.4,B-.1,.5,V),F+h-.22,F+h+.12,.36,white);
  const box=solidPart(wing,low,F+h-low);box.name=name;
  {const [x,z]=f(19.6,3);chimney(set,T,x,z,.9976,.0698,F+h-.2,F+h+2.7,1,.8,brick)}
  // The red door between side lights, in white pilasters.
  const d=9.3;prism(T,oblong(f,d-1.3,d+1.3,V,V+.1),F-.02,F+2.95,white);for(const k of [-1.18,-.62,.62,1.18])prism(T,oblong(f,d+k-.1,d+k+.1,V+.1,V+.18),F,F+2.62,white);prism(T,oblong(f,d-1.4,d+1.4,V,V+.26),F+2.62,F+2.98,white);
  prism(T,oblong(f,d-.5,d+.5,V+.08,V+.14),F+.02,F+2.2,'#a82c2b');for(const k of [-.24,.24])for(const [y,Y] of [[.2,.75],[.9,1.45],[1.6,2.05]])wallPanel(T,f(d+k+.16,V+.14),f(d+k-.16,V+.14),F+y,F+Y,'#8e2224',.01);
  prism(T,ringOf(...f(d+.38,V+.2),.045,4),F+1,F+1.09,'#d9b260');wallPanel(T,f(d+.5,V+.1),f(d-.5,V+.1),F+2.28,F+2.56,'#33434e',.02);for(const k of [-.9,.9])wallPanel(T,f(d+k+.17,V+.1),f(d+k-.17,V+.1),F+.9,F+2.4,'#33434e',.02);
  // The bay of white sashes beside it hangs over the ramp; plain windows to the right and to the street.
  const c0=11.3,c1=15,bow=[f(c1,V),f(c1-.4,V+.34),f(c0+.4,V+.34),f(c0,V)],y1=F+.62,y2=F+2.75;
  for(let i=0;i<3;i++){hallWall(set,bow[i],bow[i+1],y1,y2,white,0,i===1?{kind:'one',trim:white,bay:.97,count:3,w:.97,h:1.75,sill:.25,floor:2.13,tone:0}:{kind:'one',trim:white,bay:.5,count:1,w:.5,h:1.75,sill:.25,floor:2.13,tone:0})}
  const tilt=[...bow].reverse();for(const [y,k] of [[y1,1],[y2,0]])roofFace(T,(k?bow:tilt).map(([x,z])=>[x,y,z]),skyTint.set(white));
  for(const u of [16.6,18.8])musicPane(set,front,X(u),.03,1.3,F+.95,1.65,'two',white);for(const u of [1.8,4.6,7.4,10.4])musicPane(set,back,u,.03,1,F+1,1.45,'two',white);
  // ---------- Landing, steps and ramp
  const D=V+1.62,R=12.1,y=g(9.2,10.2),rampEnd=19;tread(T,oblong(f,A,R,V,D),y-.7,F,'#c9c2b3');hallWall(set,f(R,D+.01),f(A,D+.01),y-.7,F-.12,brick,1);
  const foot=flight(T,f,A+.35,A+2.75,D,F,y,{run:.28,rise:.17,colors:['#b9b2a3','#c9c2b3']}),z1=g(rampEnd,V+.9)+.03;
  musicRamp(T,f,R,rampEnd,V,D,F,z1,y-.8,'#c9c2b3');
  {const a=f(rampEnd,D+.01),b=f(R,D+.01);hallFace(set,[[b[0],y-.8,b[1],0,0],[a[0],y-.8,a[1],7,0],[a[0],z1-.12,a[1],7,z1-y+.7],[b[0],F-.12,b[1],0,F-y+.7]],brick,1)}
  libraryRail(T,[[...f(rampEnd-.1,D-.08),z1],[...f(R,D-.08),F],[...f(A+2.85,D-.08),F]],{h:.92,gap:.24});
  for(const u of [A+.3,A+2.8])libraryRail(T,[[...f(u,D-.06),F],[...f(u,foot-.1),y+.17]],{h:.92,gap:.24,open:true});
  musicSign(south,6.45,.02,F+1.3,1.1,.42,'MORRISON-GERARD STUDIO','#4e4838','#ded5c1',30);
  const beds=surface(chunkAt(500,186),'door'),r=penRandom(151);
  for(const [u,v,w,t] of [[13.6,9.3,.75,1],[16.2,9.3,.8,1.1],[-.1,10.7,.9,1],[1.6,10.6,.85,.9],[3.3,10.6,.9,1],[5.2,10.6,.8,.9]]){const [x,z]=f(u,v);if(wayGap(x,z)>w*.8)bush(beds,x,z,w,t,['#3f6a35','#4c7a3c','#66883f'][floor(r()*3)],r)}
  kept.push([...f(9.2,10.5),1.8],[...f(14,V+1),3],[...f(17,V+1),2.6]);
  bench(...f(11.4,9.55),-.07);
  hall.porch={...hall.spot,x:f(d,V)[0],z:f(d,V)[1]};
}

// ---------- The Steinert Center
// The student centre that Bryant College built in 1966 on the corner of Power Street and Hope Street: brick under a white
// brim, with a wall of glass and yellow panels on either side of the corner, and a flat canopy over the door.
function steinertCenter(hall){
  const {set,trimSet:T,floor:F,top,look,name,wall}=hall,white='#e9e5da',yellow='#d9a83c',concrete='#b5aea0',south=axes(492.8,365.6,.99748,-.07091),west=axes(491.6,349,.07211,.9974);
  const g=(at,u,v)=>elevation(...at(u,v)),high=top+.35;
  const glass=(at,u,U,low)=>{
    const w=U-u,n=round(w/1.02);prism(T,oblong(at,u-.12,U+.12,-.05,.1),low,high,white,false);
    const pane=(y,Y)=>musicPane(set,at,(u+U)/2,.12,w,y,Y-y,'plate',white,{tone:1,n});
    pane(low+.05,F+2.95);pane(F+3.95,high-.75);pane(high-.72,high-.05);
    wallPanel(T,at(U,.1),at(u,.1),F+2.98,F+3.92,yellow,.03);for(let i=0;i<=n;i++)prism(T,oblong(at,u+i*w/n-.05,u+i*w/n+.05,.1,.2),low,high,white);
  };
  glass(south,2.1,8.1,F+.05);glass(west,8.9,14.6,F+.05);
  for(const u of [9.8,11.7,14.4,16.9])for(const y of [.95,4.75]){musicPane(set,south,u,.03,1.2,F+y,1.45,'punched',white);prism(T,oblong(south,u-.7,u+.7,0,.12),F+y-.12,F+y,'#a9a294')}
  for(const u of [1.4,3.9,6.6])for(const y of [.95,4.75]){musicPane(set,west,u,.03,1.2,F+y,1.45,'punched',white);prism(T,oblong(west,u-.7,u+.7,0,.12),F+y-.12,F+y,'#a9a294')}
  // The doors, under a canopy on two thin posts.
  const y=g(south,6.3,.6);prism(T,oblong(south,4.6,8.05,.1,.26),y-.3,F+2.7,'#2c3133');musicPane(set,south,6.35,.28,3.3,y+.02,F+2.6-y,'doors','#3a4144',{tone:1,n:2});
  prism(T,oblong(south,2.5,8.7,.05,3.05),F+2.72,F+3.02,white);flatFace(T,oblong(south,2.5,8.7,.05,3.05).reverse(),F+2.72,'#c9c5b9');
  for(const u of [2.75,8.45]){const [x,z]=south(u,2.8),b=elevation(x,z);prism(T,ringOf(x,z,.09,4,PI/4),b-.2,F+2.72,white,false);solidPart(ringOf(x,z,.14,4,PI/4),b-.2,3)}
  drape([...south(2.3,.1),...south(8.9,.1),...south(8.9,5.2),...south(2.3,5)],'street','#cfc9bb',.04);
  // Raised beds with concrete walls round the corner and along the front, full of shrubs.
  const bed=(q,cap)=>{const low=min(...q.map(a=>elevation(...a)))-.5;raisedBed(T,q,low,cap-.16,cap,'#7b5a45',{wall:concrete,w:.26})},r=penRandom(148),leaf=surface(chunkAt(500,366),'door');
  const c=g(south,.9,1)+.62;
  bed([south(9.1,.02),south(18.1,.02),south(18.1,1.9),south(9.1,1.9)],g(south,13,1)+.62);
  for(let u=9.8;u<17.8;u+=1.05){const [x,z]=south(u,.95+r()*.2);planted(leaf,x,z,g(south,13,1)+.45,()=>bush(leaf,x,z,.55+r()*.15,.75+r()*.3,['#4d7038','#7c5a4a','#5d8240'][floor(r()*3)],r))}
  bed([south(.02,.02),south(1.9,.02),south(1.9,2),south(.02,2)],c);for(const [u,v] of [[.6,.7],[1.35,1.2],[.55,1.45]]){const [x,z]=south(u,v);planted(leaf,x,z,c-.17,()=>bush(leaf,x,z,.5,.8+r()*.3,'#4d7038',r))}
  // The way in from the north, level with the lawn.
  const n=axes(510,347.7,-.99751,.07048),yb=g(n,4,.5);prism(T,oblong(n,3.3,4.8,-.02,.1),yb-.4,yb+2.4,white);musicPane(set,n,4.05,.12,1.25,yb+.02,2.2,'doors','#3a4144',{tone:1});
  hall.porch={...hall.spot,x:south(6.35,0)[0],z:south(6.35,0)[1]};kept.push([...south(6,2.5),3.4]);
}

// ---------- Inside: a stage of pale maple with a concert grand, golden panels full of holes, and a hundred-odd seats
interiors.recital={door:{x:535.7,z:199.4},also:[{x:534.6,z:203.4}],loc:'recital',name:'Grant Recital Hall',icon:'music',subtitle:'Tonight · Bruno at the piano',action:'See the program',
  width:8.8,depth:13,height:8.4,build:buildRecitalHall,inspect:recitalProgram};
const recitalRise=z=>clamp((z+3)/10,0,1)*2,recitalRow=i=>-1.6+i*1.2,recitalSeat={x:-1.62,z:-6.6,yaw:PI/2,h:.66};
// The first white key of a piano is A; every octave has seven of them.
const keyPlace=n=>{const o=floor((n-21)/12),k=(n-21)%12;return (o*7+[0,.5,1,2,2.5,3,3.5,4,5,5.5,6,6.5][k])/51};
function bambooPanel(g,x,y,z,yaw,pts){
  const wood=form('bamboo',()=>{const m=art(512,512,(c,w,h)=>{
    const r=penRandom(88);c.fillStyle='#d8a24a';c.fillRect(0,0,w,h);
    for(let i=0;i<64;i++){c.fillStyle=['#cf963d','#dfae58','#d6a047','#c98f38'][i*7%4];c.fillRect(i*8,0,7.4,h)}
    c.fillStyle='#4a2c14';for(let i=0;i<210;i++){const s=2+r()**3*8;c.beginPath();c.arc(r()*w,r()*h,s,0,TAU);c.fill()}
  });m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(.42,.42);return m});
  const m=mesh(g,form('panel'+pts,()=>new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))))),wood,x,y,z);m.rotation.y=yaw;m.castShadow=false;return m;
}
function buildRecitalHall(r){
  r.spawn=8.9;r.angle=-.1;r.lift=1.5;r.floorAt=(x,z)=>recitalRise(z);
  const g=r.geometry,w=r.width,d=11,back=r.depth,h=r.height,cream='#d9ccb0',maple='#e3bd84',stone='#a9a297',black='#1d1c20',oak='#c9975a',cloth='#25262c',glow=form('recitalGlow',()=>new T.MeshBasicMaterial({color:'#fff0cc'}));
  // Floor: maple before the first row, then concrete that climbs to a level walk at the back.
  box(g,maple,0,-.1,-7,w*2,.2,8.1);for(let i=-9;i<=9;i++)box(g,'#cfa56c',i*.92,.004,-7,.025,.012,8);
  const slope=box(g,stone,0,.9,2,w*2,.2,hypot(10,2)+.02);slope.rotation.x=-atan2(2,10);box(g,stone,0,1.9,10,w*2,.2,6.05);
  box(g,'#2f2b30',0,h+.1,1,w*2,.2,d+back);roomBlock(r,0,-12.2,w*2,2.4,h);
  // Walls: cream boards with slits above, bamboo below, cut off at a slant where the seats begin.
  for(const [x,z,yaw,l] of [[0,-d,0,w],[-w,1,PI/2,12],[w,1,-PI/2,12],[0,back,PI,w]]){
    const wall=group(g,x,0,z,yaw);box(wall,cream,0,h/2,-.1,l*2,h,.2);
    for(let i=0;i<l*1.5;i++){const u=-l+.8+i*1.36;box(wall,'#bfb193',u,h/2+1.6,.004,.03,h-3.3,.02);if(i*5%3===0)box(wall,oak,u+.5,4.6+i*37%5*.62,.02,.07,1.5,.05)}
  }
  bambooPanel(g,0,0,-d+.09,0,[[-w,0],[w,0],[w,3.5],[-w,3.5]]);
  bambooPanel(g,-w+.09,0,-d,PI/2,[[-9.6,0],[0,0],[0,3.5],[-7.4,3.5]]);bambooPanel(g,w-.09,0,-d,-PI/2,[[0,0],[9.6,0],[7.4,3.5],[0,3.5]]);
  box(g,glow,0,3.58,-d+.12,w*2,.07,.1);for(const s of [-1,1])box(g,glow,s*(w-.12),3.58,-d+3.7,.1,.07,7.4);
  // Pale clouds under the dark ceiling, and lamps between them.
  for(let i=0;i<6;i++)for(const s of [-1,1]){const p=box(g,'#e4dccb',s*3.9,h-.75-.18*(i%2),-8.6+i*4.1,6.6,.1,2.9);p.rotation.x=.1*(i%2?1:-1);p.rotation.z=s*.05}
  for(let i=0;i<5;i++)for(let k=-1;k<=1;k++)cyl(g,glow,k*3.6,h-.12,-6.5+i*4.1,.17,.06,.17,10);
  // The stage door, and the way out at the back.
  box(g,black,5.9,1.3,-d+.16,1.3,2.6,.14);box(g,'#d9b260',5.45,1.2,-d+.25,.05,.3,.05);
  doorway(group(g,0,2,back-.18,PI),0,0,'GRANT RECITAL HALL');
  // ---------- Seven rows of black seats with backs of light wood. Friends and strangers have come.
  const guests=[];
  for(let i=0;i<7;i++){
    const z=recitalRow(i),y=recitalRise(z);box(g,'#8d877c',0,y-.02,z+.1,11.6,.16,1.05);
    for(let k=0;k<11;k++){
      const x=(k-5)*1.03,taken=(k*5+i*3+floor(k*i/2))%3===0,front=!i&&taken;
      box(g,oak,x,y+.86,z+.42,.92,.86,.07).rotation.x=.13;box(g,cloth,x,y+.88,z+.35,.84,.76,.09).rotation.x=.13;
      if(taken){box(g,cloth,x,y+.5,z,.86,.13,.76);const s=student(front?r.effect:g,x,z-.02,PI,0,true);s.g.position.y=y+.03;if(front)guests.push(s)}else box(g,cloth,x,y+.68,z+.2,.84,.66,.12).rotation.x=.1;
    }
    for(let k=0;k<=11;k++){const x=(k-5.5)*1.03;box(g,oak,x,y+.86,z+.04,.09,.07,.66);box(g,black,x,y+.42,z+.16,.05,.84,.2)}
  }
  roomBlock(r,0,(recitalRow(0)+recitalRow(6))/2+.1,11.7,recitalRow(6)-recitalRow(0)+1.2,2);
  for(const s of [-1,1]){
    const P=z=>[s*6.05,recitalRise(z)+1,z];rod(g,black,P(-2.2),P(6.4),.032);for(let z=-2.2;z<6.5;z+=1.72)rod(g,black,[s*6.05,recitalRise(z),z],P(z),.026);
    for(let z=-1;z<7;z+=1)box(g,glow,s*8.72,recitalRise(z)+.22,z,.03,.05,.3);
  }
  concertGrand(r);
  roomLamp(r,-1.2,6,-5.6,'#ffdba6',24,13);roomLamp(r,4.6,4.6,-7.2,'#ffc983',9,10);roomLamp(r,0,6.2,3.4,'#ffd9ab',10,15);roomLamp(r,0,5.4,10.4,'#ffd9ab',7,8);
  r.guests=guests;r.update=dt=>{
    // Back on his feet after a piece, beside the bench.
    if(r.seated&&!state.panel){r.seated=false;state.sit=null;player.x=recitalSeat.x-.4;player.z=recitalSeat.z+1.5;player.facing=PI;state.yaw=PI*.9;clapHands(r,-1)}
    const near=hypot(player.x-recitalSeat.x,player.z-recitalSeat.z)<3.4;if(near===r.near)return;
    r.near=near;r.action=near?'Play the piano':'See the program';eventControls();
  };
}
// A long black grand. The player sits at its left end as the hall sees it, and the lid opens to the seats.
function concertGrand(r){
  const g=group(r.geometry,-.95,0,-6.6),black='#17161b',shine='#2c2b33',gold='#d8a848',ivory='#f7f1e2';
  const outline=[[0,-.98],[2.5,-.98],[2.95,-.82],[3.1,-.5],[3,-.12],[2.55,.14],[1.95,.3],[1.45,.62],[.95,.93],[0,.98]],shape=()=>new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
  const slab=(c,y,t,k=1)=>{const m=mesh(g,form('grand'+t,()=>new T.ExtrudeGeometry(shape(),{depth:t,bevelEnabled:false})),c,0,y,0,k,k,1);m.rotation.x=-PI/2;return m};
  slab(black,.72,.36);slab(gold,1.085,.02,.965);
  for(let i=0;i<13;i++)box(g,'#f1d998',.62+i*.15,1.112,-.12-i*.018,.012,.008,1.4-i*.075).rotation.y=.16;
  box(g,black,1.5,1.12,-.93,2.9,.09,.07);
  const lid=group(g,0,1.13,-.95);lid.rotation.x=-.78;const top=mesh(lid,form('grandLid',()=>{const s=new T.ExtrudeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,z+.98))),{depth:.045,bevelEnabled:false});s.rotateX(PI/2);return s}),shine,.42,.02,0,.86,1,1);top.castShadow=true;
  rod(g,black,[2.2,1.1,.1],[2.05,1.92,-.14],.022);
  // Keys, cheeks, the desk with the score, legs and pedals.
  box(g,black,-.2,.83,0,.46,.2,2.02);box(g,ivory,-.24,.945,0,.32,.035,1.74);box(g,black,.02,1.05,0,.07,.24,1.96);for(const s of [-1,1])box(g,black,-.2,.98,s*.93,.44,.14,.13);
  for(let n=21;n<109;n++)if([1,4,6,9,11].includes((n-21)%12)){const z=(keyPlace(n)-.5)*1.7;box(g,black,-.16,.975,z,.2,.04,.02)}
  const desk=box(g,black,.3,1.36,0,.04,.46,1.1);desk.rotation.z=-.22;for(const s of [-1,1]){const p=box(g,'#fbf6e6',.262,1.37,s*.21,.012,.36,.4);p.rotation.z=-.22;for(let i=0;i<4;i++)box(g,'#5a5148',.252-.02*(i-1.5),1.25+i*.08,s*.21,.006,.014,.33).rotation.z=-.22}
  for(const [x,z] of [[.12,-.8],[.12,.8],[2.7,-.5]]){cyl(g,black,x,.4,z,.09,.7,.07,8);cyl(g,gold,x,.045,z,.07,.09,.07,8)}
  box(g,black,.28,.4,0,.08,.66,.3);for(const z of [-.09,0,.09])box(g,gold,.12,.06,z,.24,.03,.05);
  const bench=group(r.geometry,recitalSeat.x,0,recitalSeat.z);box(bench,'#2b1d1f',0,.56,0,.62,.14,1.02);box(bench,black,0,.46,0,.58,.08,.98);for(const s of [-1,1])for(const k of [-1,1])box(bench,black,s*.24,.21,k*.43,.07,.42,.07);
  roomBlock(r,.55,-6.6,3.6,2.1,1.6);roomBlock(r,-1.6,-6.6,.8,1.2,1);
  // The keys that sound light up.
  r.keys=[0,1].map(i=>Array.from({length:4},()=>{const m=box(r.effect,form('keyLight'+i,()=>new T.MeshBasicMaterial({color:i?'#ff7a4d':'#58b8e8'})),-1.19,.968,0,.31,.03,.036);m.visible=false;m.castShadow=false;m.left=0;return m}));
}
// The first row claps. A negative time lets their hands sink.
function clapHands(r,t){for(const [i,s] of r.guests.entries())for(const k of [0,1]){const a=s.hands[k];a.rotation.set(t<0?-.5:-1.25,0,t<0?0:(k?-1:1)*(.12+(prefs.motion?.16*sin(t*15+i*2.1):0)));a.userData.bend=t<0?.62:.75}}

// ---------- The recital. The score waits for whoever plays: every press brings the next notes of one hand, or of both.
// Nothing falls from above and no beat runs on. The player chooses the pace, and is heard for how evenly the notes keep
// their lengths against it. Before a comma there is time to breathe.
// Lengths are in quarters; `+` joins the notes of a chord, `-` rests, and a comma comes before a breath.
const recitalPieces={
  satie:{title:'Gymnopédie No. 1',by:'Erik Satie · 1888',word:'Slow and sorrowful',level:'Calm',quarter:.86,room:[.5,1.5],bar:3,wide:58,
    right:'-:7 F#5:1 A5:1 G5:1 F#5:1 C#5:1 B4:1 C#5:1 D5:1 A4:3 F#4:6 -:1 F#5:1 A5:1 G5:1 F#5:1 C#5:1 B4:1 C#5:1 D5:1 A4:3 F#4:6',
    left:'G2:1 B3+D4+F#4:2 D2:1 A3+C#4+F#4:2 ,G2:1 B3+D4+F#4:2 D2:1 A3+C#4+F#4:2 G2:1 B3+D4+F#4:2 D2:1 A3+C#4+F#4:2 G2:1 B3+D4+F#4:2 D2:1 A3+C#4+F#4:2 ,G2:1 B3+D4+F#4:2 D2:1 A3+C#4+F#4:2 G2:1 B3+D4+F#4:2 D2:1 A3+C#4+F#4:2 G2:1 B3+D4+F#4:2 ,D2:1 A3+C#4+F#4:2'},
  minuet:{title:'Minuet in G',by:'Christian Petzold · about 1720',word:'With a graceful step',level:'Lively',quarter:.52,room:[.36,.95],bar:3,wide:84,
    right:'D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1 C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 A4:3 ,D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1 ,C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 A4:1 B4:.5 A4:.5 G4:.5 F#4:.5 G4:3',
    left:'G3+B3+D4:2 A3:1 B3:3 C4:3 B3:3 A3:3 G3:3 D4:1 B3:1 G3:1 D4:1 D3:.5 C4:.5 B3:.5 A3:.5 B3:2 A3:1 G3:1 B3:1 G3:1 C4:3 B3:1 C4:.5 B3:.5 A3:.5 G3:.5 A3:2 F#3:1 G3:2 B3:1 C4:1 D4:1 D3:1 G3:2 G2:1'},
  rag:{title:'The Entertainer',by:'Scott Joplin · 1902',word:'Not fast',level:'Tricky',quarter:.98,room:[.64,1.7],bar:2,wide:168,pickup:.5,
    right:'D4:.25 D#4:.25 E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.5 C5:.25 D5:.25 D#5:.25 E5:.25 C5:.25 D5:.25 E5:.5 B4:.25 D5:.5 C5:1.5 ,D4:.25 D#4:.25 E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.75 A4:.25 G4:.25 F#4:.25 A4:.25 C5:.25 E5:.5 D5:.25 C5:.25 A4:.25 D5:2 ,E5:.25 C5:.25 D5:.25 E5:.5 C5:.25 D5:.25 C5:.25 E5:.25 C5:.25 D5:.25 E5:.5 C5:.25 D5:.25 C5:.25 E5:.25 C5:.25 D5:.25 E5:.5 B4:.25 D5:.5 C5:2',
    left:'-:.5 C3:.5 E3+G3:.5 G2:.5 E3+G3:.5 F2:.5 A3+C4:.5 C3:.5 E3+G3:.5 G2:.5 E3+C4:.5 G2:.5 F3+B3:.5 C3:.5 E3+G3:.5 C3:1 C3:.5 E3+G3:.5 G2:.5 E3+G3:.5 F2:.5 A3+C4:.5 C3:.5 E3+G3:.5 D3:.5 F#3+C4:.5 D3:.5 F#3+C4:.5 G2:.5 F3+B3:.5 G2:.5 B2:.5 C3:.5 E3+G3:.5 A#2:.5 E3+G3:.5 F2:.5 A3+C4:.5 F2:.5 G#3+C4:.5 G2:.5 E3+C4:.5 G2:.5 F3+B3:.5 C3:.5 G2:.5 C2:1'}
};
for(const id in recitalPieces)feats['recital-'+id]=['recital-'+id,true,percent,[90,80,60],97];
const pitchOf=name=>12*(+name.at(-1)+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name[0]]+(name[1]==='#'?1:0),stepOf=name=>7*name.at(-1)+'CDEFGAB'.indexOf(name[0]);
// What to press, in order: [when, hands (1 right, 2 left, 3 both), notes, breath before].
function readPiece(p){
  const at=new Map();let long=0;
  for(const [hand,line] of [[1,p.right],[0,p.left]]){
    let t=0;for(const word of line.split(' ')){
      const breath=word[0]===',',[names,len]=word.slice(breath?1:0).split(':'),d=+len;
      if(names!=='-'){if(!at.has(t))at.set(t,{t,hands:0,notes:[],breath:false});const e=at.get(t);e.hands|=hand?1:2;e.breath||=breath;for(const name of names.split('+'))e.notes.push({hand,name,n:pitchOf(name),step:stepOf(name),sharp:name[1]==='#',d})}
      t+=d;
    }
    long=max(long,t);
  }
  const list=[...at.values()].sort((a,b)=>a.t-b.t);list.forEach((e,i)=>{e.gap=(list[i+1]?.t??long)-e.t});return Object.assign(list,{long});
}
// A struck string: a strong start, a few overtones that die sooner, and the low strings ring longest.
function pianoNote(n,d,gain=1,t=0){
  const f=440*2**((n-69)/12),l=clamp(d*1.25+.35,.5,3.4)*(n<55?1.25:1),v=.075*gain*(n<50?1.25:1);
  note(f,l,t,'triangle',v);note(f*2.001,l*.55,t,'sine',v*.34);note(f*3.003,l*.3,t,'sine',v*.15);note(f*5.01,.11,t,'sine',v*.1);
}
function hallClaps(v){for(let i=0;i<9+v*.3;i++)swish(900+Math.random()*900,1500+Math.random()*1200,.1,.012+.02*v/100,.9,Math.random()*(1.2+v/60))}

function recitalProgram(r){
  startAudio();const best=id=>prefs.best['recital-'+id];
  panel('recital','Tonight’s program','Grant Recital Hall · 133 seats',`
    <p>The score waits for Bruno. Take any pace you like, and keep it even.</p>
    <div class="recitalList">${Object.entries(recitalPieces).map(([id,p])=>`<div><span><b>${p.title}</b><small>${p.by} · ${p.level}${best(id)===undefined?'':' · Best '+percent(best(id))}</small></span>${best(id)===undefined?'':medalIcon(rank(feats['recital-'+id],best(id)),24,summa(feats['recital-'+id],best(id)))}
      <button class="primary" data-play="${id}" aria-label="Play ${p.title}">Play</button><button class="sub" data-hear="${id}" aria-label="Listen to ${p.title}">Listen</button></div>`).join('')}</div>
    <p class="small">Blue notes are for the left hand, red ones for the right. A comma in the score means: breathe, and take your time.</p>`);
  document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>playRecital(r,b.dataset.play));document.querySelectorAll('[data-hear]').forEach(b=>b.onclick=()=>playRecital(r,b.dataset.hear,true));
  document.querySelector('[data-play]').focus({preventScroll:true});
}
function playRecital(r,id,hear=false){
  const p=recitalPieces[id],score=readPiece(p),marks=[],half=.15;
  let i=0,pulse=p.quarter,last=-1,first=0,slips=0,tries=0,warm=.6,view=0,ended=0,shown='',cheer=0;
  panel('recitalPlay',p.title,hear?'Bruno plays · '+p.by:p.by,`
    <canvas id="sheetMusic" role="img" aria-label="The score of ${p.title}"></canvas>
    <div class="row labBar"><b id="labRound" role="status"></b><span id="labScore"></span></div><span class="meter" id="labTime"><i></i></span>
    ${hear?'<button class="sub" id="stopHearing">Back to the program</button>':`<div class="hands"><button id="handL"></button><button id="handB"></button><button id="handR"></button></div>`}`,'recitalPanel');
  const paper=$('sheetMusic'),c=paper.getContext('2d');
  if(hear)$('stopHearing').onclick=()=>recitalProgram(r);
  else for(const [k,b,text,key,pad] of [[0,'handL','Left','F','←'],[2,'handB','Both','Space','↑'],[1,'handR','Right','J','A']]){inputText(b,e=>e.innerHTML='<span>'+text+'</span>'+keyChip(key,pad));onPress($(b),()=>act(k))}
  // Bruno takes his seat.
  r.seated=true;Object.assign(player,{x:recitalSeat.x,z:recitalSeat.z,y:0,speed:0,vx:0,vz:0,vY:0,ground:true,lift:0,facing:recitalSeat.yaw+PI});state.sit={seat:{...recitalSeat,lean:0},t:1};
  const word=(text,good)=>{if(text!==shown)say('labRound',text);shown=text;$('labRound').classList.toggle('off',good===false)};
  const total=()=>score.length?marks.reduce((a,b)=>a+b,0)/score.length*100:0;
  function sound(e,hands,soft=1){
    for(const n of e.notes)if(hands&(n.hand?1:2)){
      pianoNote(n.n,n.d*pulse,soft*(n.hand?1:.62));const k=r.keys[n.hand].find(k=>k.left<=0)??r.keys[n.hand][0];k.position.z=-6.6+(keyPlace(n.n)-.5)*1.7;k.left=min(1.2,n.d*pulse*.8);k.visible=true;
    }
    for(const s of [0,1])if(hands&(s?1:2))r.press[s]=1;
  }
  // How well the last note was held, from 0 to 1. The first note only sets the pace.
  function heard(t){
    const e=score[i],before=score[i-1];if(!before)return 1;
    const dt=t-last,due=before.gap*pulse,off=dt-due;
    if(i===1){pulse=clamp(dt/before.gap,...p.room);word('Your pace');return dt/before.gap<p.room[0]*.8||dt/before.gap>p.room[1]*1.4?.4:1}
    if(e.breath){
      if(dt<due*.88){word('No time to breathe',false);return .35}
      if(dt<due*2.6+.5){word(dt>due*1.12?'A fine breath':'On it goes');return 1}
      word('A long silence',false);return .4;
    }
    const free=.025+.04*due,m=1-clamp((abs(off)-free)/(.05+.2*due),0,1);
    // The pace follows a player who presses on or holds back a little.
    if(m>.25)pulse=clamp(lerp(pulse,dt/before.gap,min(.34,.3*before.gap+.06)),...p.room);
    if(dt>due*3+1)word('Take it up again',false);else word(m>.85?'Singing':m>.5?off<0?'A little early':'A little late':off<0?'Rushed':'Held back',m>.5);
    return m;
  }
  function done(m){
    m*=[1,.45,.2,0][min(tries,3)];marks.push(m);warm=clamp(lerp(warm,m,.14),0,1);last=first;first=0;tries=0;i++;
    if(!hear)say('labScore',round(total())+'%');if(i===score.length){ended=lab.t;word(hear?'Bravo!':'And the last note fades');r.press[0]=r.press[1]=0}
  }
  function slip(text){tries++;slips++;note(155,.2,0,'triangle',.05);note(165,.2,0,'triangle',.04);word(text,false);jolt(paper);warm=max(0,warm-.05)}
  let held=null;
  function act(k,auto){
    if(!inLab()||ended||hear&&!auto)return;k%=3;const e=score[i],want=k===2?3:k?1:2,t=lab.t;
    const b=$(['handL','handR','handB'][k]);if(b&&prefs.motion&&b.animate)b.animate([{translate:'0 3px'},{translate:'0'}],{duration:120});
    if(held&&want!==held.hands&&want!==3){sound(e,want);const m=held.mark;held=null;done(m);return}
    if(held){const m=held.mark*.5;held=null;word('One hand was missing',false);done(m);if(!ended)act(k,auto);return}
    if(want===e.hands){first=t;sound(e,want);done(heard(t));return}
    if(e.hands===3&&want!==3){first=t;sound(e,want);held={hands:want,mark:heard(t),t};return}
    slip(['','That is for the right hand','That is for the left hand','Both hands together'][e.hands]);
  }
  let auto=.9;
  function tick(dt){
    if(held&&lab.t-held.t>half){const m=held.mark*.5;held=null;word('One hand was missing',false);done(m)}
    if(hear&&!ended){auto-=dt;while(auto<=0&&!ended){const e=score[i],near=score[i+1];act(e.hands===3?2:e.hands===1?1:0,true);auto+=e.gap*pulse*(near?.breath?1.35:1)*(1+.03*sin(i*1.7));pulse=p.quarter}}
    if(!ended&&!hear&&last>=0&&lab.t-last>12&&warm>.05)warm=max(.05,warm-dt*.03);
    labTime(hear?i/score.length:warm);drawScore();
    if(ended&&lab.t-ended>1.1&&!cheer){cheer=1;const v=hear?92:total();hallClaps(v);state.wave=state.time+3}
    if(!lab.manual)stageView(r,dt,ended?lab.t-ended:-1);
    if(ended&&lab.t-ended>(hear?3.4:3)){if(hear)recitalProgram(r);else recitalEnd(r,id,round(total()),{slips,marks,score})}
  }
  function drawScore(){
    const k=min(2,devicePixelRatio||1),W=paper.clientWidth,H=paper.clientHeight;if(!W)return;if(paper.width!==round(W*k)||paper.height!==round(H*k)){paper.width=round(W*k);paper.height=round(H*k)}
    const s=H/19.5,wide=p.wide*(W<480?.82:1),here=score[min(i,score.length-1)],next=score[i-1]??score[0],x0=W*.24;
    // The line glides on at the player's own pace, and stops at the next note.
    const run=ended?1:last<0||!score[i]||!score[i-1]?0:clamp((lab.t-last)/(score[i-1].gap*pulse),0,1),now=ended?score.long:last<0?0:lerp(score[i-1].t,here.t,run);
    if(prefs.motion){const to=(ended?score.at(-1).t:here.t)*wide;view=abs(to-view)>W?to:lerp(view,to,1-Math.exp(-dtOf()*6))}
    else{const at=here.t*wide;if(at-view>W*.62||at<view-1)view=at}
    c.setTransform(k,0,0,k,0,0);c.fillStyle='#fbf6e8';c.fillRect(0,0,W,H);
    const X=t=>x0+t*wide-view,treble=s*7.2,bass=s*10.8,ink='#3b2c26',Y=n=>n.hand?treble-(n.step-30)*s/2:bass-(n.step-26)*s/2;
    if(!ended){c.fillStyle='#ffd76a88';const w=e=>13+(e.notes.length>1?3:0);c.fillRect(X(here.t)-w(here),0,w(here)*2+2,H)}
    c.strokeStyle='#a8947f';c.lineWidth=1;c.beginPath();for(let l=0;l<5;l++){for(const y of [treble-l*s,bass+l*s]){c.moveTo(0,round(y)+.5);c.lineTo(W,round(y)+.5)}}c.stroke();
    c.beginPath();for(let t=p.pickup||0;t<=score.long+.01;t+=p.bar){const x=X(t)-14;if(x>0&&x<W){c.moveTo(x,treble-4*s);c.lineTo(x,bass+4*s)}}c.stroke();
    for(const [j,e] of score.entries()){
      const x=X(e.t);if(x<-30||x>W+30)continue;const past=j<i,color=past?'#a79a8b':'';
      if(e.breath){c.strokeStyle=c.fillStyle='#8a5a13';c.lineWidth=2;const q=x-22;c.beginPath();c.arc(q,treble-5.3*s,2.6,0,TAU);c.fill();c.beginPath();c.moveTo(q+2.4,treble-5.3*s);c.quadraticCurveTo(q+3,treble-4.4*s,q-1.5,treble-3.9*s);c.stroke()}
      for(const hand of [1,0]){
        const list=e.notes.filter(n=>n.hand===hand);if(!list.length)continue;const tone=color||(hand?'#b3262f':'#1f6391'),ys=list.map(Y),up=hand?list[0].step<34:list[0].step<22,R=s*.6;c.fillStyle=c.strokeStyle=tone;
        for(const [m,n] of list.entries()){
          const y=ys[m];c.lineWidth=1.2;c.beginPath();const lo=hand?treble:bass+4*s,hi=lo-4*s;for(let l=lo+s;l<=y+1;l+=s){c.moveTo(x-R*1.7,l);c.lineTo(x+R*1.7,l)}for(let l=hi-s;l>=y-1;l-=s){c.moveTo(x-R*1.7,l);c.lineTo(x+R*1.7,l)}c.stroke();
          c.save();c.translate(x,y);c.rotate(-.32);c.beginPath();c.ellipse(0,0,R*1.12,R*.8,0,0,TAU);if(n.d>=2){c.lineWidth=1.9;c.stroke()}else c.fill();c.restore();
          if(n.d%1===.5&&n.d>1||n.d===3||n.d===6){c.beginPath();c.arc(x+R*2.1,y-s*.25,1.6,0,TAU);c.fill()}
          if(n.sharp){const q=x-R*2.6;c.lineWidth=1.2;c.beginPath();for(const o of [-1.5,1.5]){c.moveTo(q+o,y-s*.8);c.lineTo(q+o,y+s*.8)}for(const o of [-.28,.28]){c.moveTo(q-3.4,y+o*s+1);c.lineTo(q+3.4,y+o*s-1)}c.stroke()}
        }
        const d=list[0].d;if(d<4){const y0=up?max(...ys):min(...ys),y1=(up?min(...ys):max(...ys))+(up?-1:1)*s*3.1,q=x+(up?R:-R);c.lineWidth=1.4;c.beginPath();c.moveTo(q,y0);c.lineTo(q,y1);for(let f=0;f<(d<=.25?2:d<=.5?1:0);f++){const y=y1+(up?1:-1)*f*s*.8;c.moveTo(q,y);c.quadraticCurveTo(q+s*.4,y+(up?1:-1)*s*.7,q+s*.95,y+(up?1:-1)*s*1.25)}c.stroke()}
      }
      // Which hand comes next, in words, and afterwards how it was.
      const y=H-s*1.05;c.textAlign='center';c.textBaseline='middle';
      if(past&&!hear){const m=marks[j];c.strokeStyle=m>.85?'#3f7434':m>.45?'#a8791a':'#c00404';c.lineWidth=2.2;c.beginPath();if(m>.85){c.moveTo(x-4,y);c.lineTo(x-1,y+3.5);c.lineTo(x+5,y-4)}else if(m>.45){c.moveTo(x-4,y);c.lineTo(x+4,y)}else{c.moveTo(x-3.5,y-3.5);c.lineTo(x+3.5,y+3.5);c.moveTo(x+3.5,y-3.5);c.lineTo(x-3.5,y+3.5)}c.stroke()}
      else if(!past){const text=['','R','L','L+R'][e.hands];c.font='700 '+(j===i?15:11.5)+'px Arial';c.fillStyle=e.hands===3?ink:e.hands===1?'#b3262f':'#1f6391';c.fillText(text,x,y)}
    }
    // The two clefs stand on a strip at the left edge.
    c.fillStyle='#fbf6e8';c.fillRect(0,0,s*3.6,H);c.strokeStyle='#a8947f';c.lineWidth=1;c.beginPath();for(let l=0;l<5;l++)for(const y of [treble-l*s,bass+l*s]){c.moveTo(0,round(y)+.5);c.lineTo(s*3.6,round(y)+.5)}c.stroke();
    c.strokeStyle=c.fillStyle=ink;c.lineWidth=1.9;c.lineCap='round';const g=(x,y)=>[s*1.7+x*s,treble-s+y*s];
    c.beginPath();c.moveTo(...g(.1,.45));c.bezierCurveTo(...g(-.6,.3),...g(-.5,-.75),...g(.15,-.72));c.bezierCurveTo(...g(1.05,-.7),...g(1,.98),...g(0,1));c.bezierCurveTo(...g(-1.35,.95),...g(-1.35,-.75),...g(-.2,-1.9));c.bezierCurveTo(...g(.75,-2.8),...g(.65,-4),...g(.3,-4.1));c.bezierCurveTo(...g(-.2,-4),...g(-.2,-2.9),...g(.1,-1.2));c.lineTo(...g(.35,1.7));c.bezierCurveTo(...g(.4,2.5),...g(-.6,2.5),...g(-.6,1.9));c.stroke();
    const b=(x,y)=>[s*1.4+x*s,bass+s+y*s];c.beginPath();c.arc(...b(-.35,0),s*.24,0,TAU);c.fill();c.beginPath();c.moveTo(...b(-.5,-.1));c.bezierCurveTo(...b(-.4,-1.1),...b(1.05,-1.1),...b(1,.25));c.bezierCurveTo(...b(.95,1.3),...b(.2,2),...b(-.6,2.35));c.stroke();for(const o of [-.45,.45]){c.beginPath();c.arc(...b(1.45,o),1.7,0,TAU);c.fill()}
    c.lineCap='butt';if(!ended){c.fillStyle='#c00404';const x=X(prefs.motion?now:lerp(next.t,here.t,floor(run*4)/4));c.fillRect(x-1.5,s*.6,3,H-s*2.8)}
  }
  let drawn=0;const dtOf=()=>{const t=lab?.t??0,d=clamp(t-drawn,0,.1);drawn=t;return d};
  r.press=[0,0];word(hear?p.word:p.word+' · Begin when you are ready');say('labScore',hear?'':'0%');
  startLab(paper,{tick,act,keys:['KeyF','KeyJ','Space','ArrowLeft','ArrowRight','ArrowUp'],pads:[14,0,12,4,5,3],score,marks,now:()=>({i,pulse,ended,score:total()})});
  (hear?$('stopHearing'):$('handR')).focus({preventScroll:true});drawScore();
}
// The hall behind the score: Bruno at the keys, seen from a seat at the side. The rest of the campus rests meanwhile.
function stageView(r,dt,after){
  state.time+=dt;animatePlayer();pose();
  for(const hand of [0,1]){
    for(const k of r.keys[hand])if(k.left>0&&(k.left-=dt)<=0)k.visible=false;
    const a=r.press[hand]=max(0,r.press[hand]-dt*5),s=hand?1:-1;
    bruno.arms[hand].rotation.set(.62-.1*a,0,s*.02);bruno.fores[hand].rotation.set(.82-.2*a,0,-s*.16);
  }
  if(prefs.motion){bruno.trunk.rotation.x+=.05+.04*sin(state.time*1.3);bruno.head.rotation.z+=.07*sin(state.time*1.1)}
  if(after>1)clapHands(r,after);
  const box=$('sheetMusic')?.closest('.dialog')?.getBoundingClientRect(),H=innerHeight,free=clamp((box?.top??H*.6)/H,.22,1),aspect=innerWidth/H,need=max(.4/free,.52/aspect);
  camera.fov=clamp(2*atan2(need,1)*180/PI,30,96);camera.aspect=aspect;camera.updateProjectionMatrix();
  const t=prefs.motion?state.time*.05:0;camera.position.set(-3.9+.5*sin(t),2.75,-1.15+.3*sin(t*1.7));camera.up.set(0,1,0);camera.rotation.order='YXZ';camera.lookAt(-.35,1.2,-6.6);camera.rotateX(-atan2(need*(1-free),1));
  avatar.visible=true;drawScene(playScene(),camera);
}
function recitalEnd(r,id,v,{slips}){
  lab=null;const p=recitalPieces[id],rec=feats['recital-'+id],m=rank(rec,v),old=prefs.best['recital-'+id],record=v>0&&keepBest(rec,v);if(v)save();
  panel('recitalEnd',m===0?'Encore!':m>0?'A warm hand':'A few kind claps',p.title+' · '+p.by,`
    <div class="stamp${m<0?' missed':''}">${icon('music',42)}</div>
    <p class="recipe" id="mark">${percent(v)} · ${slips?slips+(slips===1?' slip':' slips'):'No slips'}</p>${medalLine(rec,v)}
    <p class="small" id="best">${record?'New record! ':''}Best · ${percent(max(v,old??0))}</p>
    <p class="small tip" id="tip">${slips>4?'The letters under the score say which hand is next.':m===0?'The hall would like another one.':'Choose a slower pace. The room listens for even lengths, not for speed.'}</p>
    <button class="primary" id="moreRecital">Back to the program</button><div class="row resultActions"><button class="sub" id="againRecital">${icon('retry',17)} Play it again</button><button class="sub" id="leavePiano">Leave the piano</button></div>`);
  $('moreRecital').onclick=()=>recitalProgram(r);$('againRecital').onclick=()=>playRecital(r,id);$('leavePiano').onclick=closePanel;fx(m<0?'miss':'stamp');resultFocus('moreRecital');
}
