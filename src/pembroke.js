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
  // Bluestone, a rail along the edge, and the door of the hall.
  for(let i=0;i<8;i++)for(let k=0;k<4;k++)flatFace(trimSet,rect(89.6+i*3.8,93.4+i*3.8,-473.6+k*3.85,-469.75+k*3.85),terraceY,['#a9adab','#b3b5b0','#a2a7a8'][(i*2+k)%3]);
  const rail=z+.12,m=8;for(let i=0;i<m;i++)ironRail([lerp(wide[0],wide[1],i/m),rail],[lerp(wide[0],wide[1],(i+1)/m),rail],terraceY,terraceY,1).underside=.01;
  prism(trimSet,oblong(axes(wide[1],rail),-.04,.04,-.04,.04),terraceY,terraceY+1.08,dormIron);
  raisePorch(set,trimSet,{x:104.8,z:-473.1,ux:-1,uz:0,nx:0,nz:1,l:10.8,mid:0,y:terraceY,floor:terraceY},{kind:'surround',w:2,h:2.75,color:trim,leaf:'#26282b',roof:trim,flat:true});
  for(const x of [90.05,119.55])solidPart(rect(x-.45,x+.45,-465.3,-461.7),terraceY,2.6).underside=.01;
  andrewsStair(hall,117.1,119,-1);andrewsStair(hall,90.3,92.2,1);
  // A fire bowl with tables about it. Their places are guesses.
  lathe(trimSet,104.8,-465.4,[[.75,terraceY],[.75,terraceY+.42],[.6,terraceY+.42],[.55,terraceY+.3]],12,['#8d8a86']);flatFace(trimSet,ringOf(104.8,-465.4,.56,12),terraceY+.31,'#e8963c');solidPart(ringOf(104.8,-465.4,.75,8),terraceY,.42).underside=.01;
  const on=(kind,x,z,yaw)=>{const i=furnish(kind,x,z,yaw,{y:terraceY-elevation(x,z)});if(i.wall)Object.assign(i.wall,{base:terraceY,underside:.01})};
  for(const [x,z] of [[97.6,-461.7],[101.5,-461.9],[108.1,-461.9],[112,-461.7]]){on('irontable',x,z,.3);for(const a of [.5,2.6,-1.6])on('ironchair',x+sin(a)*1.15,z+cos(a)*1.15,a+PI)}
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
