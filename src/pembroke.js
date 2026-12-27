// The Pembroke Campus from photographs: MoChamp and the ends of Morriss Hall, the terrace of Andrews Hall with its
// stairs, and the concrete sculpture on the lawn. Like dorms.js, the parts stand on a hall that halls.js has raised.
const quadRed='#6d2f29',quadPale='#ded6c6',quadGrey='#77716a',terraceY=10.2;
// On the ground floor of the quadrangle a concrete post stands between the two windows of each pair.
function quadPosts(hall){
  const {q,trimSet,look,levels,spot,wall}=hall;
  eachEdge(q,(a,b)=>{
    const {l,at,nx,nz}=edgeFrame(a,b);if(l<5||look.side?.({l,nx,nz}))return;const n=max(1,round(l/look.bay));
    for(let k=0;k<n;k++){const u=(k+.5)*l/n,[x,z]=at(u,0);if(hypot(x-spot.x,z-spot.z)<2.4||(look.doors||[]).some(([X,Z])=>hypot(x-X,z-Z)<1.8))continue;prism(trimSet,oblong(at,u-.24,u+.24,-.05,.14).reverse(),min(wall.base,elevation(x,z))-.3,levels[1],quadPale,false)}
  });
}
// The two walls of the bridge over MoChamp: dark red panels under a band of windows.
const bridgeSide=({l,nx})=>abs(nx)>.9&&l<5?{win:['none','plate'],w:'plain',c:quadRed,crown:quadRed,t:'#4f1b1c',bay:1.5,pane:{w:1.42,h:1.8,sill:1}}:null;
// More doors where a walk of the map ends at a wall, each at the point nearest to [x, z].
function doorsBy(hall,list,o){
  for(const [x,z] of list){
    let best=[9];eachEdge(hall.q,(a,b)=>{const {l,ux,uz,nx,nz}=edgeFrame(a,b),u=(x-a[0])*ux+(z-a[1])*uz,d=abs((x-a[0])*nx+(z-a[1])*nz);if(u>.6&&u<l-.6&&d<best[0])best=[d,a,b,u]});
    // Where the ground is higher than the floor, the door is level with the ground.
    if(best[1])doorOn(hall,[best[1],best[2]],best[3],{...o,floor:max(hall.floor,elevation(x,z)+.12)});
  }
}
const quadDoor={kind:'glass',w:2.2,h:2.6,d:1.3,color:'#7d2c28'},backDoor={kind:'hood',w:2.2,color:'#e4d9bb',leaf:'#26403c'};
// Morriss Hall: both ends are plain brick with one wide bay of windows, and the wall of the lounge has windows of its own.
const quadEnd=(l,nx)=>l>13&&l<16&&abs(nx)>.9,morrissSide=({l,nx,nz})=>quadEnd(l,nx)?{win:'none'}:nz<-.9&&l>40?{win:['none','stacked']}:null;
function morrissHall(hall){
  hall.spot.y=hall.floor;quadPosts(hall);
  const {q,trimSet,levels,floor}=hall,[,one]=levels,frame=(at,u,U,y,Y)=>{for(const [a,b,c,d] of [[u-.08,U+.08,y-.1,y],[u-.08,U+.08,Y,Y+.08],[u-.08,u,y,Y],[U,U+.08,y,Y]])prism(trimSet,oblong(at,a,b,-.02,.13).reverse(),c,d,quadRed)};
  // One sheet of glass, or panes one above another, in a dark red frame.
  const glass=(at,u,U,y,Y,rows=1)=>{wallPatch(hall,(a,v=0)=>at(a,v),u,U,y,Y,{win:'plate',rows,t:quadRed,v:.08,c:quadRed,wall:'plain'});frame(at,u,U,y,Y)};
  const pairs=(at,u)=>{wallPatch(hall,at,u-1.4,u+1.4,floor,one-.14,{win:'pair',w:2.7,h:2.8,sill:.12,t:quadRed,v:.04});prism(trimSet,oblong(at,u-.24,u+.24,-.05,.16).reverse(),elevation(...at(u,.3))-.3,one,quadPale,false)};
  eachEdge(q,(a,b)=>{
    const {l,nx,nz,at}=edgeFrame(a,b),end=quadEnd(l,nx);
    // Bands of concrete between the upper storeys, but not across the brick of the ends.
    for(const i of [2,3])prism(trimSet,oblong(at,...end?[l/2-2.6,l/2+2.6]:[0,l],0,.1).reverse(),levels[i]-.14,levels[i]+.14,'#d6cdbd');
    if(end){
      for(let i=1;i<4;i++)wallPatch(hall,at,l/2-2.55,l/2+2.55,levels[i]+.14,levels[i+1]-.14,{win:'one',n:5,w:.92,h:1.6,sill:1.02,t:'#57524d',c:quadGrey,wall:'plain'});
      if(nx>0){for(let k=0;k<3;k++)pairs(at,(k+.5)*l/3);wallPatch(hall,at,l/6,l*5/6,floor-1.35,floor-.2,{win:'attic',n:2,w:1.9,h:.8,sill:.2,t:quadRed});return}
      // Towards the lawn the ground floor is pale, with the red frames of the lounge in it.
      wallPanel(trimSet,at(.3,0),at(l-.3,0),floor-.5,one,'#d9cfbe',.05);const y=floor+.12,Y=one-.35;
      glass(at,1,3.4,y,Y);glass(at,3.5,4.6,y,Y,3);glass(at,6.9,9.7,y,Y);glass(at,9.8,12.1,y,Y,3);
      wallPanel(trimSet,at(5.65,0),at(6.8,0),floor-.45,Y,quadRed,.09);wallPanel(trimSet,at(5.8,0),at(6.65,0),floor+1.25,Y-.12,glassDark,.12);
      tread(trimSet,oblong(at,5.45,7,0,.9).reverse(),floor-1,floor-.1,'#cfc6b4');
    }else if(nz<-.9&&l>40){
      const X=x=>x-a[0];for(const k of [0,1,6,7,8])pairs(at,(k+.5)*l/9);
      // The lounge beside the mouth of MoChamp, on a pale sill between pale posts.
      wallPanel(trimSet,at(X(169.55),0),at(X(177.6),0),floor-1.3,floor+.3,'#d9cfbe',.06);
      for(const x of [169.7,173.7,177.6])prism(trimSet,oblong(at,X(x)-.22,X(x)+.22,-.05,.18).reverse(),floor-1.4,one,quadPale,false);
      for(const x of [170,174]){glass(at,X(x),X(x)+.85,floor+.4,one-.35,4);glass(at,X(x)+.95,X(x)+3.4,floor+.4,one-.35)}
      loungeRamp(hall,at,X);
    }
  });
}
// From the walk up to the door of Morriss Hall, along the windows of the lounge.
function loungeRamp(hall,at,X){
  const {trimSet,floor}=hall,G=x=>elevation(...at(X(x),.6)),stone='#cbc2b2',m=9,run=8.1/m,E=180,low=G(E)+.03,top=x=>lerp(floor,low,(x-171.9)/8.1),P=(x,v,y)=>{const [a,b]=at(X(x),v);return [a,y,b]};
  tread(trimSet,oblong(at,X(168.05),X(171.9),0,.7).reverse(),G(171.9)-.5,floor,stone);
  for(let i=0;i<m;i++){const x=171.9+i*run;solidPart(oblong(at,X(x),X(x+run),0,1.28),top(x+run/2)-1,1).step=true}
  skyTint.set(stone);roofFace(trimSet,[P(171.9,0,floor),P(E,0,low),P(E,1.28,low),P(171.9,1.28,floor)],skyTint);
  skyTint.set('#b9b0a0');roofFace(trimSet,[P(171.9,1.28,G(171.9)-.4),P(171.9,1.28,floor),P(E,1.28,low),P(E,1.28,low-.4)],skyTint);roofFace(trimSet,[P(171.9,.7,G(171.9)-.4),P(171.9,.7,floor),P(171.9,1.28,floor),P(171.9,1.28,G(171.9)-.4)],skyTint);
  barRail(trimSet,[172,E-.1].map(x=>[...at(X(x),1.28),top(x)]));
}
// A black railing with bars along it, over [x, z, height] points.
function barRail(set,line){
  for(let i=0;i<line.length-1;i++){
    const [x,z,y]=line[i],[X,Z,Y]=line[i+1],l=hypot(X-x,Z-z),at=axes(x,z,(X-x)/l,(Z-z)/l),n=max(1,round(l/1.6)),P=(u,v,h)=>{const [a,b]=at(u,v);return [a,lerp(y,Y,u/l)+h,b]};skyTint.set(dormIron);
    for(const [h,k] of [[.95,.035],[.68,.02],[.44,.02],[.2,.02]])for(const o of [[P(0,-k,h),P(l,-k,h),P(l,k,h),P(0,k,h)],[P(0,k,h),P(l,k,h),P(l,k,h-k*2),P(0,k,h-k*2)],[P(0,-k,h),P(l,-k,h),P(l,-k,h-k*2),P(0,-k,h-k*2)]])roofFace(set,o,skyTint);
    for(let k=0;k<=n;k++){const u=k*l/n,h=lerp(y,Y,k/n);prism(set,oblong(at,u-.03,u+.03,-.03,.03),h-.1,h+.97,dormIron);if(k<n){const g=lerp(y,Y,(k+1)/n),b=elevation(...at(u+l/n,0))-.3;solidPart(oblong(at,u,u+l/n,-.07,.07),b,max(h,g)+.95-b)}}
  }
}
// MoChamp: four frames of pale concrete whose legs narrow to the foot, light behind them, and the names of both halls.
function moChamp(p,trims){
  const pale='#e4dccb',shade='#cfc6b4',light='#ffe2a0',beam=p.top-.42,frames=[1.2,3.37,5.54,7.71];
  for(const u of frames){
    for(const [s,wall,wide,foot] of [[1,2.02,1.52,1.72],[-1,2.42,1.52,1.95]]){
      const g=elevation(...p.at(u,s*1.9))-.3,P=(a,v,y)=>{const [x,z]=p.at(u+a,s*v);return [x,y,z]};
      // The wall behind glows along both edges of the leg.
      for(const d of [-.33,.25]){skyTint.set(light);roofFace(trims,[P(d,wall,g),P(d+.08,wall,g),P(d+.08,wall,p.top),P(d,wall,p.top)],skyTint)}
      for(const d of [-.24,.24]){skyTint.set(pale);roofFace(trims,[P(d,foot,g),P(d,wall,g),P(d,wall,p.top),P(d,wide,p.top)],skyTint)}
      skyTint.set(shade);roofFace(trims,[P(-.24,foot,g),P(.24,foot,g),P(.24,wide,p.top),P(-.24,wide,p.top)],skyTint);
      const q=oblong(p.at,u-.24,u+.24,s*foot,s*wall);solidPart(q,g,p.top-g);
    }
    const q=oblong(p.at,u-.24,u+.24,-1.62,1.62);prism(trims,q,beam,p.top,pale,false);skyTint.set(shade);roofFace(trims,q.map(([x,z])=>[x,beam,z]),skyTint);
  }
  // Seen from either end, each hall's board hangs on the leg that stands before that hall.
  const face=(text,paper)=>sheetFace(72,400,(c,w,h)=>{c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle='#f6f2e6';c.translate(w/2,h/2);c.rotate(-PI/2);c.font='bold 40px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,2,h-34)});
  for(const [s,v,text,paper] of [[1,1.74,'MORRISS HALL','#22315f'],[-1,1.99,'CHAMPLIN HALL','#c9802a']])for(const [u,out] of [[frames[0]-.27,-1],[frames[3]+.27,1]]){
    const [x,z]=p.at(u,s*v),g=group(campus,x,0,z,atan2(p.ux*out,p.uz*out));g.userData.base=0;sheetPlane(g,face(text,paper),0,p.top-1.36,0,.46,2.56);
  }
  // River stones along the walls, and a low wall of rubble by the corner of Champlin Hall.
  const r=penRandom(208),tones=['#a7a196','#8f8a82','#bdb5a6','#9c8f80'],stones=(u0,u1,v0,v1)=>{drape(oblong(p.at,u0,u1,v0,v1).flat(),'street','#9d968a',.05);for(let i=0,n=round((u1-u0)*(v1-v0)*22);i<n;i++){const [x,z]=p.at(lerp(u0,u1,r()),lerp(v0,v1,r())),y=elevation(x,z);taper(trims,ringOf(x,z,.09+r()*.08,5),y-.05,y+.07+r()*.05,.5,tones[floor(r()*4)])}};
  stones(8.1,9.6,-2.35,-1.65);stones(.2,.85,-2.35,-1.7);stones(-2.6,.1,1.5,2);
  const [x,z]=[169.05,-419.1],w=oblong(axes(x,z),0,2.1,-.32,.32),y=elevation(x+1,z);prism(trims,w,y-.4,y+.55,'#8d867b');prism(trims,widen(w,.05),y+.55,y+.65,'#a39b8e');solidPart(w,y-.4,1.05);
}
// ---------- Andrews Hall: the terrace over the dining hall, with a stair at each end along Miller and Metcalf Hall
// The outline of a hall whose roof Bruno can stand on: walls in layers, each lower than `standCap`, in place of one.
function standRoof(hall,q,y){
  const {wall}=hall,foot=wall.base,n=Math.ceil((y-1-foot)/1.5);
  for(const [k,list] of wallGrid)if(list.includes(wall))wallGrid.set(k,list.filter(w=>w!==wall));
  for(let i=0;i<n;i++)solidPart(q,foot+(y-1-foot)*i/n,(y-1-foot)/n);solidPart(q,y-1,1).step=true;
}
// A stair of two flights from the terrace at z=-458.2 down to the walk, x0 to x1, with a brick wall and a rail at `side`.
function andrewsStair({trimSet},x0,x1,side){
  const at=(u,v)=>[u,-458.2+v],foot=elevation((x0+x1)/2,-447.6),n=Math.ceil((terraceY-foot)/.166),rise=(terraceY-foot)/n,run=.36,mid=terraceY-round(n/2)*rise,base=foot-.4,o={run,rise:rise*1.01};
  const a=flight(trimSet,at,x0,x1,0,terraceY,mid,{...o,deep:mid-base}),b=a+run+1;ledge(trimSet,oblong(at,x0,x1,a,b),base,mid,'#cfc5b3');
  const end=flight(trimSet,at,x0,x1,b,mid,foot,{...o,deep:.4}),X=side>0?x1+.12:x0-.12;
  for(const [v,y,V,Y] of [[0,terraceY,a,mid+rise],[a,mid+rise,b,mid],[b,mid,end+run,foot+.1]]){
    const m=max(1,round((V-v)/2)),P=(k,s)=>{const t=k/m,[x,z]=at(X+s,lerp(v,V,t));return [x,lerp(y,Y,t)+.12,z]};
    for(let k=0;k<m;k++){
      const p=P(k,0),q=P(k+1,0),low=min(elevation(p[0],p[2]),elevation(q[0],q[2]))-.5;
      for(const s of [-.12,.12]){const A=P(s<0?k:k+1,s),B=P(s<0?k+1:k,s),l=q[2]-p[2];hallFace(hallSurface(X,p[2]),[[A[0],low,A[2],l,0],[B[0],low,B[2],0,0],[B[0],B[1],B[2],0,B[1]-low],[A[0],A[1],A[2],l,A[1]-low]],'#8b4838',1)}
      skyTint.set('#cbc0ab');for(const h of [0,.1])roofFace(trimSet,[[-.17,k],[.17,k],[.17,k+1],[-.17,k+1]].map(([s,k])=>{const o=P(k,s);return [o[0],o[1]+h,o[2]]}),skyTint);
      for(const s of [-.17,.17])roofFace(trimSet,[P(k,s),P(k+1,s),P(k+1,s),P(k,s)].map(([x,h,z],i)=>[x,h+(i>1?.1:0),z]),skyTint);
      ironRail([p[0],p[2]],[q[0],q[2]],p[1]+.1,q[1]+.1,.95,low);
    }
  }
  for(const [v,y,V,Y] of [[0,terraceY,a,mid+rise],[b,mid,end,foot+rise]])handrail(trimSet,at,side>0?x0+.1:x1-.1,v,y,V,Y);
  kept.push([(x0+x1)/2,-446.6,1.8]);
}
function andrewsTerrace(hall){
  const {set,trimSet,trim,look}=hall,z=-458.2,wide=[92.4,116.9],q=rect(89.6,120,-473.6,z);
  // Seven tall arches between the two stairs, with a door in each end one.
  const n=7,bay=(wide[1]-wide[0])/n;
  wallPatch(hall,(u,v=0)=>[wide[1]-u,z+v],0,wide[1]-wide[0],hall.floor,hall.top-.6,{win:'arch',n,w:2.7,h:3.45,sill:.12});
  standRoof(hall,q,terraceY);
  raisePorch(set,trimSet,{...hall.spot,x:wide[0]+bay/2,mid:0},{...look.door});
  // Brick in a net of pale bands (aerial photographs of 2025 and 2026), a rail along the edge, and the door of the hall.
  const brick='#b88d79',pale='#d6cbb9',xs=[92.2,95.85,99.5,103.1,106.7,110.3,113.9,117.5],zs=[-471.3,-467.7,-464.1,-460.8];
  flatFace(trimSet,rect(89.6,120,-473.6,z),terraceY,brick);for(const x of xs)flatFace(trimSet,rect(x-.2,x+.2,zs[0],zs[3]),terraceY+.012,pale);
  for(const v of zs)flatFace(trimSet,rect(xs[0]-.2,xs[7]+.2,v-.2,v+.2),terraceY+.012,pale);flatFace(trimSet,rect(92.4,116.9,-459.1,z),terraceY+.012,pale);
  const rail=z+.12,m=8;for(let i=0;i<m;i++)ironRail([lerp(wide[0],wide[1],i/m),rail],[lerp(wide[0],wide[1],(i+1)/m),rail],terraceY,terraceY,1).underside=.01;
  prism(trimSet,oblong(axes(wide[1],rail),-.04,.04,-.04,.04),terraceY,terraceY+1.08,dormIron);
  raisePorch(set,trimSet,{x:104.8,z:-473.1,ux:-1,uz:0,nx:0,nz:1,l:10.8,mid:0,y:terraceY,floor:terraceY},{kind:'surround',w:2,h:2.75,color:trim,leaf:'#26282b',roof:trim,flat:true});
  for(const x of [90.05,119.55])solidPart(rect(x-.45,x+.45,-465.3,-461.7),terraceY,2.6).underside=.01;
  andrewsStair(hall,117.1,119,-1);andrewsStair(hall,90.3,92.2,1);
  // A round stone ring, dark inside, in the middle, and four square planters about it. The places of the tables by the rail are guesses.
  lathe(trimSet,104.9,-466,[[1.2,terraceY],[1.2,terraceY+.45],[.88,terraceY+.45],[.86,terraceY+.3]],14,['#cfc3b0']);flatFace(trimSet,ringOf(104.9,-466,.88,14),terraceY+.31,'#3a3d3f');solidPart(ringOf(104.9,-466,1.2,8),terraceY,.45).underside=.01;
  const r=penRandom(211);
  for(const x of [97.6,112.1])for(const v of [-469.7,-463]){
    const q=rect(x-1.05,x+1.05,v-1.05,v+1.05);prism(trimSet,q,terraceY,terraceY+.5,'#9a5241');prism(trimSet,widen(q,.05),terraceY+.5,terraceY+.6,pale);solidPart(q,terraceY,.6).underside=.01;
    for(const [a,b] of [[-.45,-.4],[.45,-.35],[-.4,.45],[.45,.45],[0,0]]){const w=.42+r()*.14,y=terraceY+.55,h=a||b?.45+r()*.3:1.5;lathe(trimSet,x+a,v+b,[[w*.7,y],[w,y+h*.45],[w*.6,y+h*.85],[0,y+h]],6,[['#54753c','#476a37','#6b7f43'][floor(r()*3)]])}
  }
  const on=(kind,x,z,yaw)=>{const i=furnish(kind,x,z,yaw,{y:terraceY-elevation(x,z)});if(i.wall)Object.assign(i.wall,{base:terraceY,underside:.01})};
  for(const [x,z] of [[95.4,-460.7],[101.3,-460.9],[108.4,-460.9],[113.4,-460.7]]){on('irontable',x,z,.3);for(const a of [.5,2.6,-1.6])on('ironchair',x+sin(a)*1.15,z+cos(a)*1.15,a+PI)}
}

// ---------- The sculpture on the lawn before the end of Morriss Hall, in a bed of azaleas
// Slabs of cast concrete: one that widens to the foot under half a bowl, and two with round heads.
function champlinSlabs(g){
  const stone='#bdb6a6',slab=(name,outline,deep,slot)=>form(name,()=>{const s=new T.Shape();outline(s);if(slot){const h=new T.Path();h.moveTo(-.05,.75);h.lineTo(.05,.75);h.lineTo(.05,1.8);h.lineTo(-.05,1.8);h.closePath();s.holes.push(h)}const o=new T.ExtrudeGeometry(s,{depth:deep,bevelEnabled:false,curveSegments:14});o.translate(0,0,-deep/2);return o});
  const bowl=s=>{s.moveTo(-.64,-.5);s.lineTo(.64,-.5);s.lineTo(.4,1.98);s.absellipse(0,2.95,1.36,1.02,-PI/2+.3,0,false);s.lineTo(-1.36,2.95);s.absellipse(0,2.95,1.36,1.02,PI,PI*1.5-.3,false);s.closePath()};
  const head=(half,high)=>s=>{s.moveTo(-half-.1,-.5);s.lineTo(half+.1,-.5);s.lineTo(half,high-half);s.absarc(0,high-half,half,0,PI,false);s.closePath()};
  mesh(g,slab('slabBowl',bowl,.28),stone,0,0,0);
  mesh(g,slab('slabHead',head(.58,2.56),.26,true),stone,1.5,0,-.35).rotation.y=PI/2-.35;
  mesh(g,slab('slabBack',head(.5,2.2),.26),stone,.62,0,-.85).rotation.y=PI/2+.5;
}
function champlinSculpture(){
  const x=141.6,z=-407.2,r=penRandom(1960),set=surface(chunkAt(x,z),'door');
  artwork('champlin','Champlin Sculpture',x,z,-.85,1.2,[[0,0,1.3,.4,1.9],[0,0,2.7,.4,2.95],[1.5,-.35,.7,1.3,2.5],[.62,-.85,.8,1,2.2]],champlinSlabs,3.2);
  const ring=ringOf(x+.3,z+.2,2.9,14);drape(ring.flat(),'street','#7d5a42',.045);
  for(let i=0;i<15;i++){const a=i*TAU/15+r()*.15,d=2.05+r()*.35,w=.62+r()*.2;bush(set,x+.3+sin(a)*d,z+.2+cos(a)*d,w,.75+r()*.35,['#7f9a3f','#6f8d3c','#8ba548','#4d7038'][floor(r()*4)],r)}
}

// ---------- The ground by Alumnae Hall, after photographs of 2020 and 2023 and the state's aerial photographs of 2025
// The green lies a metre above the walks and lawns along Meeting Street, behind walls of dark slate. A granite stair of
// six steps with a landing goes up between them, its treads bowed and its railings curving outwards at the foot.
const pembrokeLawn={l:84.2,r:111.9,n:-350,s:-341.05,y:5.85},slateStone=['#8b8880','slate','#a39f96'];
const pembrokeStep={l:88.6,r:97.2,n:-334.2,s:-325.5,y:5.06}; // The court beside Pembroke Hall, up two steps of granite from the walk.
// Under the stairs from the terraces of Miller and Metcalf Halls to that of Andrews Hall the ground falls off evenly, so
// that whoever climbs them has no edge under the treads.
const andrewsFoot=[[116.9,120,7.2],[89.3,92.15,7.51]].map(([l,r,y])=>({l,r,n:-458.2,s:-450.72,at:(x,z)=>lerp(elevation(x,-458.2),y,(z+458.2)/7.48)}));
function markUplands(){
  for(const o of [pembrokeLawn,pembrokeStep,prospectPark,powerDeck,...andrewsFoot]){uplands.push(o);const {l,r,n,s}=o;
  for(let i=floor((l-mapWest)/groundCell);i<=floor((r-mapWest)/groundCell);i++)for(let j=floor((n-mapNorth)/groundCell);j<=floor((s-mapNorth)/groundCell);j++)stairCells[j*groundX+i]=1;}
}
function pembrokeLawns(){
  const {l,r,n,s,y}=pembrokeLawn,set=surface(chunkAt(100,s-1),'roof'),X=100.4,half=2.5,turf=surface(chunkAt(100,s-1),'bank');
  for(let i=0,w=(r-l)/4;i<4;i++){
    const k=turf.pos.length/3;for(const [a,b] of [[l+i*w,n+.5],[l+i*w,s],[l+i*w+w,s],[l+i*w+w,n+.5]]){landCorner(turf,a,b);turf.pos[turf.pos.length-2]=y-.01}
    turf.index.push(k,k+1,k+2,k,k+2,k+3);
  }
  // The wall to the west carries a railing; the one by the hall is higher than the lawn behind it.
  const wall=(u,v)=>[u,s+v];terraceWall(wall,l,X-half-.05,y-.3,slateStone);terraceWall(wall,X+half+.05,r,y+.05,slateStone);
  libraryRail(set,[[l+.3,s,y+.2],[X-half-.1,s,y+.2]],{h:.95,gap:.34});
  // The stair: `at(e,v)` is e metres up it and v across.
  const foot=-338.2,L=foot-s,y0=elevation(X-1.3,foot),rise=(y-y0)/6,run=.36,line=[X,foot,X,s-.02],parts=[{a:0,b:run*3,y:y0,n:3,rise,run},{a:run*3,b:L-run*3,y:y0+rise*3},{a:L-run*3,b:L+.02,y:y0+rise*3,n:3,rise,run}];
  const at=(e,v)=>[X+v,foot-e],P=(e,v,h)=>{const [x,z]=at(e,v);return [x,h,z]},face=(q,c,k=1)=>{quadTint.set(c).multiplyScalar(k);roofFace(set,q,quadTint)};
  const edges=[0,run,run*2,L-run*3,L-run*2,L-run].map(e=>{const k=1-e/L,w=half+.45*k;return Array.from({length:9},(_,i)=>{const t=i/4-1;return [e-.62*k*(1-t*t),t*w]})});edges.push(edges[0].map((_,i)=>[L+.05,(i/4-1)*half]));
  for(let i=0;i<6;i++){
    const Y=y0+(i+1)*rise,c=stairStone[i%2],low=i?Y-rise:y0-.35;
    for(let k=0;k<8;k++){
      const [a,v]=edges[i][k],[b,w]=edges[i][k+1],[d,p]=edges[i+1][k],[f,q]=edges[i+1][k+1];
      face([P(a,v,low),P(b,w,low),P(b,w,Y-.05),P(a,v,Y-.05)],c,.74);face([P(a-.03,v,Y-.05),P(b-.03,w,Y-.05),P(b-.03,w,Y),P(a-.03,v,Y)],stairEdge,.94);
      face([P(a-.03,v,Y),P(b-.03,w,Y),P(f,q,Y),P(d,p,Y)],c,1.08);
    }
    for(const k of [0,8]){const [a,v]=edges[i][k],[d,p]=edges[i+1][k];face([P(a,v,y0-.35),P(d,p,y0-.35),P(d,p,Y),P(a,v,Y)],cheekTone,.9)}
  }
  const s0={line,v0:-half,v1:half,parts,long:L+.02};standStair(s0,line);stairs.push(s0);
  for(const t of [-1,1])libraryRail(set,[[-.55,3.3,y0],[-.1,3.02,y0+rise],[.75,2.72,y0+rise*2.6],[L-run*3,2.5,y0+rise*3.4],[L+.1,2.42,y]].map(([e,v,h])=>[...at(e,t*v),h]),{h:.95,gap:.3,post:1.2});
  // From the end of the walk to the lowest step.
  drape([X-half,foot-.4,X+half,foot-.4,X+half,-336.5,X-half,-336.5],'street','#cfcbc1',.046);
  const r0=penRandom(194),greens=['#54753c','#476a37','#6b7f43','#5d6f3a'];
  for(const [a,b] of [[l+1.4,X-half-1.3],[X+half+1.2,r-.7]])for(let x=a;x<b;x+=1.5+r0()*.6)if(standsFree(x,s+1.25,.5))bush(set,x,s+1.05+r0()*.3,.85+r0()*.35,.7+r0()*.4,greens[floor(r0()*4)],r0);
  kept.push([X,foot+1.2,2.6],[X,s-1.6,2.6],[104.8,-446,3.4],[104.8,-452,4.5]);pembrokeCourt();andrewsPatio();meetingStreetWalls();
}
// The small court between Pembroke Hall and the walk: brick in a border of concrete, among piers and low walls of slate,
// and the brick pier with a bronze plaque.
function pembrokeCourt(){
  const set=surface(chunkAt(93,-329),'roof'),at=axes(0,0),y=(x,z)=>elevation(x,z);
  drape([88.9,-333.6,97.95,-333.6,97.95,-325.9,88.9,-325.9],'street','#bdb9b0',.05);drape([90.2,-332.2,96.2,-332.2,96.2,-327.6,90.2,-327.6],'walk',null,.056);
  const {l,r,n,s,y:Y}=pembrokeStep,edge=(a,b)=>{const m=4;for(let i=0;i<m;i++){const p=[0,1].map(k=>lerp(a[k],b[k],i/m)),q=[0,1].map(k=>lerp(a[k],b[k],(i+1)/m)),nx=(b[1]-a[1])/hypot(b[0]-a[0],b[1]-a[1])*.1,nz=-(b[0]-a[0])/hypot(b[0]-a[0],b[1]-a[1])*.1,g=max(-9,min(elevation(p[0]+nx,p[1]+nz),elevation(q[0]+nx,q[1]+nz)))-.1;if(g<Y-.12)hallWall(hallSurface(...p),p,q,g,Y+.05,slateStone[0],wallKinds.slate,null)}};
  edge([r,s],[r,n]);edge([l,s],[r,s]);edge([r,n],[l,n]);
  const slab=(x0,x1,z0,z1,h,c=slateStone[0])=>{
    const q=oblong(at,x0,x1,z0,z1),g=min(...q.map(p=>y(...p)))-.25,t=max(...q.map(p=>y(...p)))+h;
    eachEdge(q,(a,b)=>hallWall(hallSurface(x0,z0),a,b,g,t-.09,c,wallKinds[c===slateStone[0]?slateStone[1]:'brick'],null));prism(set,oblong(at,x0-.06,x1+.06,z0-.06,z1+.06),t-.09,t,slateStone[2]);solidPart(q,g,t-g);return t;
  };
  for(const z of [-334.7,-331.5,-328.9,-325.9])slab(97.35,97.95,z-.3,z+.3,.78);
  slab(92.8,96.6,-334.15,-333.75,.42);slab(89.7,94.2,-325.8,-325.4,.42);slab(89.4,90,-334.3,-333.7,.7);slab(89.65,90.1,-330.05,-328.7,.42);
  const t=slab(89.45,90.1,-331.2,-330.1,1.75,'#8f4132');skyTint.set('#4c4a46');roofFace(set,[[90.13,t-1.05,-330.3],[90.13,t-1.05,-331],[90.13,t-.3,-331],[90.13,t-.3,-330.3]],skyTint);
}
// Between Miller and Metcalf Halls, after aerial photographs of 2024 and 2025: a paved court before the dining hall, two beds
// with low curved walls of granite about their corners, and a stair of two short flights up to the terrace of each hall.
const goneLines=['f114.4,-455.3','r140.4,146.2','f-81,-100.7','w-104.9,-163.5','r-272.8,-502.3']; // The map's fence across that court is gone, and so is the wall round the end of Hughes Court.
function andrewsPatio(){
  const paving='#c6c2b8',granite='#aaa59b',set=surface(chunkAt(104,-447),'roof');
  drape([93.2,-458.15,116.3,-458.15,116.3,-449.7,113.6,-449.9,108,-449.4,106.6,-446.2,106.6,-444,103,-444,103,-446.2,101.4,-449.2,98,-449.4,95,-450.6,93.2,-452.4],'street',paving,.052);
  for(const line of [[[102.95,-444.4],[102.85,-446.4],[102.3,-448.1],[100.9,-449.1],[98.4,-449.3],[96.3,-449.9],[94.6,-451.1]],[[106.65,-444.4],[106.75,-446.4],[107.3,-448.1],[108.7,-449.3],[110.6,-449.7],[113.4,-449.7]]])for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),q=oblong(axes(...a,(b[0]-a[0])/l,(b[1]-a[1])/l),-.08,l+.08,-.2,.2),h=q.map(p=>elevation(...p)),low=min(...h)-.2,top=max(...h)+.42;prism(set,q,low,top,granite);solidPart(q,low,top-low);
  }
  for(const x of [102.2,107.4])lamp(x,-444.1);
  // The round table of stone on the lawn before Miller Hall.
  const y=elevation(112,-432);for(const s of [-1,1])prism(set,oblong(axes(112,-432),s*.42-.13,s*.42+.13,-.34,.34),y-.3,y+.4,granite,false);lathe(set,112,-432,[[.8,y+.36],[.86,y+.42],[.86,y+.54],[0,y+.56]],14,[granite]);solidPart(ringOf(112,-432,.8,8),y-.2,.82);
  const r=penRandom(447),tones=['#54753c','#476a37','#8d4a3a','#6b7f43','#5d6f3a'];
  for(const [x,z] of [[95,-448.2],[96.9,-447.7],[94.9,-445.6],[97.4,-444.6],[95.2,-442.6],[98.2,-442],[109.6,-447.4],[111.6,-448],[111.4,-445.2],[113,-443.4],[110.8,-441.8]])bush(set,x,z,1+r()*.35,.75+r()*.5,tones[floor(r()*5)],r);
}
// Up from the walk between the two lawns: the flights as they lie in the photographs, with treads to the terrace's height.
function pembrokeCourtStairs(){
  for(const [a,b] of [[-334.4,-331.8],[-331.2,-329.2],[-328.6,-326.2]]){const l=.86;raiseStair([98.03,(a+b)/2,97.17,(a+b)/2],-(b-a)/2,(b-a)/2,{rails:false,kerbs:false,colors:['#c4c0b6','#b9b5ab'],own:(y0,y1)=>{const n=max(3,Math.ceil((y1-y0)/.178)),run=min(.28,l/n);return [{a:0,b:n*run,y:y0,n,rise:(y1-y0)/n,run},{a:n*run,b:l,y:y1}]}})}
  for(const [x,X,flights] of [[108.7,115.3,[[0,4],[3.1,5]]],[100.5,94.9,[[0,5],[3.4,5]]]]){
    const l=abs(X-x),n=flights[0][1]+flights[1][1],run=.33;
    raiseStair([x,-437.6,X,-437.6],-1.15,1.15,{own:(y0,y1)=>{const rise=(y1+.08-y0)/n,[[,n0],[b,n1]]=flights,Y=y0+n0*rise;return [{a:0,b:n0*run,y:y0,n:n0,rise,run},{a:n0*run,b,y:Y},{a:b,b:b+n1*run,y:Y,n:n1,rise,run},{a:b+n1*run,b:l,y:y1+.08}]}});
  }
}
// Grey walls between piers part the lawns from the sidewalk of Meeting Street: aerial photographs of 2024 and 2025. The lawn by
// Alumnae Hall is nearly level with the top of its wall.
function meetingStreetWalls(){
  const z=-319.2,stuff=['#98938a','slate','#b8b3a8'],roofs=surface(chunkAt(140,z),'roof');
  for(const [l,r,h,piers] of [[105.2,128.6,.5,[105.2,128.6]],[134,155.6,1,[134]],[165,185.4,1,[165,185.4]]]){
    const n=round((r-l)/4);for(let i=0;i<n;i++){const a=[lerp(l,r,i/n),z],b=[lerp(l,r,(i+1)/n),z],g=min(elevation(...a),elevation(...b));gardenWall(a,b,h,.2,roofs,stuff);solidPart(oblong(axes(0,0),a[0],b[0],z-.22,z+.22),g-.3,h+.3+abs(elevation(...a)-elevation(...b)))}
    for(const x of piers){const q=oblong(axes(x,z),-.36,.36,-.36,.36),g=elevation(x,z);eachEdge(q,(a,b)=>hallWall(hallSurface(x,z),a,b,g-.4,g+h+.45,stuff[0],wallKinds.slate,null));prism(roofs,widen(q,.06),g+h+.45,g+h+.57,stuff[2]);solidPart(q,g-.4,h+.97)}
  }
}
// A pediment whose top is part of a circle, `d` deep.
function archedPediment(set,at,half,low,rise,d,color){
  const n=8,P=(k,v,h=0)=>{const t=(1-k/n)*PI;const [x,z]=at(cos(t)*half,v);return [x,low+sin(t)*rise+h,z]};skyTint.set(color);
  roofFace(set,Array.from({length:n+1},(_,k)=>P(k,d-.14)),skyTint);
  for(let k=0;k<n;k++){roofFace(set,[P(k,d,-.02),P(k+1,d,-.02),P(k+1,d,.2),P(k,d,.2)],skyTint);roofFace(set,[P(k,d,.2),P(k+1,d,.2),P(k+1,0,.2),P(k,0,.2)],skyTint)}
}
// The front of Alumnae Hall towards the green: a stone porch up a flight of steps, under a window and a brick gable.
function alumnaePortal(hall,at){
  const {set,trimSet,trim,floor,top,levels,color,look}=hall,o=(a,b,v,w)=>oblong(at,a,b,v,w),stone=trim,y=floor+3;
  pavilion(hall,at,{w:4.7,d:.22,count:1,win:['none','sash']},{y:elevation(...at(0,.5))-.6,eaveAt:top-.34,cornice:'dentil'});
  wallPanel(trimSet,at(-1.62,.24),at(1.62,.24),floor-.05,y,'#cfc3a7',0);archPanel(trimSet,at,0,.28,.78,floor,floor+2.75,'#b5a98e');archPanel(trimSet,at,0,.31,.62,floor+2.1,floor+2.62,'#31475a');
  wallPanel(trimSet,at(-.62,0),at(.62,0),floor,floor+2.08,'#26403c',.32);for(const s of [-1,1])for(const [a,b] of [[.2,.9],[1.05,1.92]])wallPanel(trimSet,at(s*.31-.2,0),at(s*.31+.2,0),floor+a,floor+b,'#1c302d',.34);
  for(const s of [-1,1]){lathe(trimSet,...at(s*1.32,.72),[[.27,floor],[.27,floor+.14],[.19,floor+.2],[.165,y-.22],[.29,y-.16],[.29,y]],8,[stone]);prism(trimSet,o(s*1.32-.2,s*1.32+.2,.2,.34),floor,y,stone,false)}
  prism(trimSet,o(-1.7,1.7,.1,.98),y,y+.42,stone);archedPediment(trimSet,at,1.72,y+.42,.72,1.02,stone);
  for(const s of [-1,1])lathe(trimSet,...at(s*1.55,.7),[[.12,y+.42],[.08,y+.62],[.17,y+.86],[.05,y+1.08],[0,y+1.18]],6,[stone]);
  // The gable stands on the eaves, a round-headed window in it.
  const g=2.5,h=2.3,q=[[-g/2,-2.4],[-g/2,.22],[g/2,.22],[g/2,-2.4]].map(p=>at(...p));
  for(let e=0;e<3;e++)hallWall(set,q[e],q[e+1],top-.1,top+h,color,1,e===1?{kind:'arch',trim:stone,bay:g,count:1,w:1,h:1.65,sill:.45,floor:h+.1}:null);
  prism(trimSet,o(-g/2-.14,g/2+.14,-.1,.36),top+h-.16,top+h,stone);prism(trimSet,o(-g/2-.06,g/2+.06,-.1,.28),top+.12,top+.26,stone);
  wingRoof(set,(u,v)=>at(v,-u),[-.24,3.6,-g/2,g/2],top+h,.62,{kind:'gable',keep:true,color:look.rc,gable:color,gableKind:1,over:.18,foot:hall.wall.base,plan:hall.q,gableWin:null});rakeTrim(trimSet,at,g+.3,top+h,.8,.27,stone);
}
// Its side towards Meeting Street, a storey lower: a porch of four columns with a balcony, level with the walk.
function alumnaePorch(hall,wall,u){
  const {set,trimSet,trim,floor}=hall,at=(a,v)=>wall.at(u+a,v),[x,z]=at(0,1),low=elevation(x,z)+.14,y=floor-.95,o=(a,b,v,w)=>oblong(at,a,b,v,w);
  doorOn(hall,[wall.a,wall.b],u,{kind:'fan',w:2,flat:true,leaf:'#26403c',floor:low});for(const s of [-1,1])wallPanel(trimSet,at(s*.82-.17,0),at(s*.82+.17,0),low+.7,low+2.05,'#31475a',.1);
  tread(trimSet,o(-2.05,2.05,0,2.25),low-.5,low,'#b9ad9c');
  for(const s of [-1,1])for(const [v,r] of [[1.85,.17],[.22,.15]]){const q=at(s*1.62,v);lathe(trimSet,...q,[[r*1.4,low],[r*1.4,low+.12],[r,low+.18],[r*.86,y-.14],[r*1.35,y-.08],[r*1.35,y]],8,[trim]);if(v>1)solidPart(ringOf(...q,.24,4),low,y-low)}
  prism(trimSet,o(-1.95,1.95,-.02,2.2),y,y+.42,trim);skyTint.set('#cfc4a8');roofFace(trimSet,o(-1.95,1.95,0,2.2).map(([a,b])=>[a,y,b]),skyTint);
  railings(trimSet,[at(-1.85,.1),at(-1.85,2.1),at(1.85,2.1),at(1.85,.1)],y+.42,.72,trim,.24,1.95);
}
