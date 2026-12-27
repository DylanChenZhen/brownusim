// Brown's libraries and the ground around them, from photographs: the Sciences Library on its terrace, the Rockefeller
// with its moat, the John Hay, the John Carter Brown and Orwig. Everything goes into the shared walls and roofs, so none
// of them adds a draw call. Outlines run clockwise from above.
const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
const flatFace=(set,q,y,color)=>{skyTint.set(color);roofFace(set,q.map(([x,z])=>[x,y,z]),skyTint)};
// A step or landing with room to walk under it.
function bridge(set,q,top,color,thick=.4){prism(set,q,top-thick,top,color);flatFace(set,[...q].reverse(),top-thick,'#8f8778');Object.assign(solidPart(q,top-thick,thick),{step:true,underside:.01})}
// A landing or step on lower ground: like `tread`, but solid further down.
function ledge(set,q,low,top,color){prism(set,q,low,top,color);solidPart(q,top-1.6,1.6).step=true}
// Steps from a landing at v0 and height `top` down to the ground at `low`, u0 to u1 wide and v outwards. Returns where they end.
function flight(set,at,u0,u1,v0,top,low,{run=.36,rise=.16,colors=['#c4b9a6','#d3c9b7'],deep=.5,open=false}={}){
  const n=max(1,Math.ceil((top-low)/rise-.05)),r=(top-low)/n;
  for(let i=1;i<n;i++){const q=oblong(at,u0,u1,v0+(i-1)*run,v0+i*run);if(open)bridge(set,q,top-i*r,colors[i%2]);else ledge(set,q,low-deep,top-i*r,colors[i%2])}
  return v0+(n-1)*run;
}
// A dark iron railing with upright bars along [x, z, height of the floor] points. It stops walkers unless `open`.
function libraryRail(set,line,{h=1,gap=.3,post=1.9,open=false,color='#26292d'}={}){
  for(let i=0;i<line.length-1;i++){
    const [x,z,y]=line[i],[X,Z,Y]=line[i+1],l=hypot(X-x,Z-z);if(l<.1)continue;
    const at=axes(x,z,(X-x)/l,(Z-z)/l),up=u=>lerp(y,Y,u/l),P=(u,v,k)=>{const [a,b]=at(u,v);return [a,up(u)+k,b]};skyTint.set(color);
    for(const [a,b,w] of [[h-.07,h,.035],[.1,.15,.02]])for(const q of [[P(0,-w,b),P(l,-w,b),P(l,w,b),P(0,w,b)],[P(l,-w,a),P(0,-w,a),P(0,-w,b),P(l,-w,b)],[P(0,w,a),P(l,w,a),P(l,w,b),P(0,w,b)]])roofFace(set,q,skyTint);
    const n=max(1,round(l/gap));for(let k=1;k<n;k++){const u=k*l/n;roofFace(set,[P(u-.016,0,.12),P(u+.016,0,.12),P(u+.016,0,h-.05),P(u-.016,0,h-.05)],skyTint)}
    const m=max(1,round(l/post));for(let k=0;k<=m;k++){const u=k*l/m;prism(set,oblong(at,u-.03,u+.03,-.03,.03),up(u)-.1,up(u)+h+.03,color);
      if(!open&&k<m){const v=(k+1)*l/m,low=min(up(u),up(v))-.35;solidPart(oblong(at,u,v,-.06,.06),low,max(up(u),up(v))+h-low).underside=.01}}
  }
}
// The long concrete benches of the 1970s: a beam on short blocks.
function beamBench(set,a,b,y,color='#d3c8b6',w=.3){
  const l=hypot(b[0]-a[0],b[1]-a[1]),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),n=max(1,round(l/2.6));
  prism(set,oblong(at,0,l,-w,w),y+.34,y+.64,color);flatFace(set,oblong(at,0,l,-w,w).reverse(),y+.34,'#8f8575');
  for(let i=0;i<=n;i++){const u=clamp(i*l/n,.25,l-.25);prism(set,oblong(at,u-.2,u+.2,-w*.7,w*.7),y-.1,y+.36,'#b3a794',false)}
  solidPart(oblong(at,0,l,-w,w),y-.6,1.24);
}
// A bed or lawn held up by a concrete wall with a flat top, as [x, z] corners. `soil` is its level and `cap` the wall's.
function raisedBed(set,q,low,soil,cap,color='#7f9c4c',{open=[],wall='#c2b6a3',w=.36}={}){
  flatFace(set,q,soil,color);solidPart(q,soil-1,1).step=true;
  const inn=widen(q,-w);
  eachEdge(q,(a,b,i)=>{
    if(open.includes(i))return;const c=inn[i],d=inn[(i+1)%q.length];
    hallWall(hallSurface(a[0],a[1]),a,b,low,cap-.06,wall,8);prism(set,[a,b,d,c],cap-.12,cap,'#d6ccba');solidPart([a,b,d,c],cap-1.2,1.2).step=true;
  });
}
// Plants are drawn on the ground; this lifts them onto a bed at height y.
function planted(set,x,z,y,draw){const from=set.pos.length,up=y-elevation(x,z);draw();for(let i=from+1;i<set.pos.length;i+=3)set.pos[i]+=up}
// Map walls and stairs that a library's own grounds replace: [west, east, north, south].
const libraryGrounds=[[240,284.6,-94,-29.1],[-137.5,-121,30,56],[-143,-119,-41.5,-9],[33,39,72,73]];
const libraryGround=p=>libraryGrounds.some(([l,r,n,s])=>p.every((v,i)=>i&1?v>n&&v<s:v>l&&v<r));
// Points of the map's walks that run into a library as it is built here, and where they belong. A walk with a point that
// belongs nowhere is left out: steps, ramps and terraces are built here instead.
const walkPoints=[[-136.8,31.4],[-137,38.5],[-126.1,38.7],[-124.8,-40.8],[-126.1,-35.2],[-125,-29.8],[515.3,238.1],[521.2,238.6],[80.8,73.4],
  [38.4,72.6,33.7,72.4],[37.8,69.7,33.2,70.3],[37.6,63.6,34.3,64.5],[510.3,243.1,510.2,244.4],[531.1,244.7,531,245.9],
  // To the foot of the ramp of the Morrison-Gerard Studios.
  [506.6,186.1,509.9,185.2],
  // Beside the stairs to the terrace of Andrews Hall: to the foot of one, and round the other to the dining hall.
  [117.8,-456.1,117.9,-447.6],[90.9,-458.2,94.2,-457.7],[91.7,-458.2,94.2,-457.7],[93,-456.8,94.4,-456.9]];
function libraryWalk(p){
  for(const [x,z,X,Z] of [...walkPoints,...westWalkPoints])for(let i=0;i<p.length;i+=2)if(abs(p[i]-x)<.11&&abs(p[i+1]-z)<.11){if(X===undefined)return false;p[i]=X;p[i+1]=Z}
  return true;
}

// ---------- The Sciences Library, 1971, by Warner, Burns, Toan and Lunde
// Ribbed concrete shafts at the corners, bands of dark glass between them to north and south, and a slit of windows down
// the other two sides. It stands on a terrace over its basement, with broad steps down to the Sciences Park.
function sciencesLibrary(){
  const X=262.85,Z=-61.8,T=-6.06,set=hallSurface(X,Z),trim=surface(chunkAt(X,Z),'roof'),at=axes(X,Z),name='Sciences Library';
  const cement='#cfc1aa',pale='#dccfb9',joint='#94866f',dark='#262c31',H=51.6,low=-7.6,ribs=wallKinds.seam;
  const half=[[8.1,-12],[10.6,-12],[10.6,-10.2],[12,-10.2],[12,-2.5],[11.3,-1.6],[10.6,-1.6]],turnBy=(q,su,sv)=>{const p=q.map(([u,v])=>at(su*u,sv*v));return su*sv<0?p.reverse():p};
  // What stops a bear follows the plan, with the glass set back between the shafts.
  const right=[[8.1,-11.2],...half,...half.map(([u,v])=>[u,-v]).reverse(),[8.1,11.2]],plan=[...right,...right.map(([u,v])=>[-u,-v])].map(([u,v])=>at(u,v));
  const wall=solidPoly(new Float32Array(plan.flat()),T+H-low,low);wall.name=name;footprints.push(wall);
  // The shafts: a tall fin at each corner and a broad lower one beside the slit.
  const shaft=(q,top)=>{for(const su of [-1,1])for(const sv of [-1,1]){
    const p=turnBy(q,su,sv);
    eachEdge(p,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,low,T+top,cement,l>2?ribs:0);for(let y=4.3;y<top;y+=3.1)wallPanel(trim,a,b,T+y-.035,T+y+.035,joint,.015)});
    capRoof(set,p,T+top,'#b9ad99');moulding(trim,p,T+top-.12,T+top+.04,.04,pale);const s=solidPoly(new Float32Array(p.flat()),top-H+1,T+H-1);s.name=name;
  }};
  shaft([[8.1,-12],[10.6,-12],[10.6,-9.4],[8.1,-9.4]],54.6);shaft([[8.1,-10.2],[12,-10.2],[12,-2.5],[11.3,-1.6],[8.1,-1.6]],52.7);
  capRoof(set,plan,T+H,'#a49b8c');
  // ---------- North and south
  for(const s of [1,-1]){
    const f=axes(X,Z,s,0),face=(v,lo,hi,c,kind,win)=>hallWall(set,f(8.1,v),f(-8.1,v),T+lo,T+hi,c,kind,win),bar=(u,U,v,V,lo,hi,c=cement)=>prism(trim,oblong(f,u,U,v,V),T+lo,T+hi,c);
    face(11.2,-.3,6.6,dark,0,{kind:'ribbon',trim:'#59636a',bay:4,count:4,w:99,h:8.6,sill:-.85,floor:6.9,tone:0});
    for(let i=0;i<=12;i++)bar(-8.1+i*1.35-.04,-8.1+i*1.35+.04,11.2,11.32,-.3,6.6,'#3b434a');
    bar(-8.1,8.1,11.2,11.3,2.45,2.55,'#59636a');bar(-8.1,8.1,10.9,11.85,6.5,8.2);
    face(11.2,8.2,45.4,cement,0,{kind:'ribbon',trim:'#2c3338',bay:8,count:2,w:99,h:2.1,sill:-.1,floor:3.1,tone:1});
    for(let k=0;k<12;k++){const y=8.2+k*3.1;bar(-8.1,8.1,11.2,11.62,y+1.72,y+3.1);bar(-8.1,8.1,11.2,11.86,y-.2,y-.04,pale);for(const u of [-6.9,6.9])bar(u-.05,u+.05,11.2,11.3,y-.04,y+1.72,'#2c3338')}
    bar(-8.1,8.1,11.2,11.3,45.4,46.6,'#30353a');bar(-8.1,8.1,11,12,46.6,47.3,pale);
    face(11.75,47.3,H+.25,pale,8);bar(-8.1,8.1,10.9,11.78,H+.1,H+.3);
    for(const u of [-7.5,7.5]){wallPanel(trim,f(u+.55,11.75),f(u-.55,11.75),T+47.5,T+51,'#5a5348',.03);for(let k=-2;k<=2;k++)wallPanel(trim,f(u+k*.22+.05,11.75),f(u+k*.22-.05,11.75),T+47.5,T+51,pale,.07)}
    for(const u of [-4.2,-1.6,.8,3.4])bar(u-.14,u+.14,11.7,11.95,H+.1,H+1.25,'#e6e3da');
  }
  // ---------- East and west: the slit, open at the foot, with a door in it
  for(const s of [1,-1]){
    const f=axes(X,Z,0,-s),face=(lo,hi,c,kind,win)=>hallWall(set,f(1.6,10.6),f(-1.6,10.6),T+lo,T+hi,c,kind,win),bar=(u,U,v,V,lo,hi,c=cement)=>prism(trim,oblong(f,u,U,v,V),T+lo,T+hi,c);
    face(-1.2,5.1,'#6d6456',0);wallPanel(trim,f(1.1,10.6),f(-1.1,10.6),T-.05,T+2.5,'#2f363b',.05);for(const u of [-.55,.55])wallPanel(trim,f(u+.46,10.6),f(u-.46,10.6),T+.05,T+2.35,'#51606a',.08);
    face(5.1,H,cement,8,{kind:'punched',trim:'#2c3338',bay:3.2,count:1,w:2.5,h:1.75,sill:1.05,floor:3.1,tone:1});
    for(let k=0;k<15;k++)bar(-1.6,1.6,10.6,k%1?11:10.95,5.1+k*3.1+.78,5.1+k*3.1+.98,pale);bar(-1.6,1.6,10.6,11,5,5.7);
  }
  // A hut for the stairs and the lifts on the roof.
  const hut=oblong(at,-7,-2.4,-8.4,-4.6);eachEdge(hut,(a,b)=>hallWall(set,a,b,T+H-.1,T+H+2.6,'#a79d8d',8));capRoof(set,hut,T+H+2.6,'#8f877a');solidPart(hut,T+H-1,3.6);
  sciencesTerrace(set,trim,T,X);
}
function sciencesTerrace(set,trim,T,X){
  const pave='#dcd5c6',line='#c3bba9',wall='#c2b6a3',S=-34,W=255,E=272,low=-8.4,r=penRandom(1971);
  const deck=(q,y=T)=>{tread(trim,q,low,y,wall);flatFace(trim,q,y+.01,pave)};
  // The south terrace runs up to the glass and round the south-west corner to the door on Thayer Street.
  deck(rect(W,E,-50.6,S));deck(rect(248.4,W,-52,-47.4));deck(rect(248.4,252.4,-66,-52));deck(rect(250.6,275.1,-77.2,-72.6));
  for(let x=W+2.4;x<E;x+=2.9)flatFace(trim,rect(x,x+.05,-49.8,S+.2),T+.016,line);for(let z=S-2.6;z>-49;z-=2.9)flatFace(trim,rect(W,E,z,z+.05),T+.016,line);
  // Broad steps to the park between two blocks of concrete, one with the name cut in it.
  const south=axes(263.5,S),foot=flight(trim,south,W-263.5,E-263.5,0,T,-7.45);
  for(const u of [-7.3,-4.9,-1.2,5.1,7.3])handrail(trim,south,u,-.25,T,foot,-7.4);
  for(const u of [-9.6,9.6]){
    const o=(v,V)=>oblong(south,u-1.05,u+1.05,v,V),[[a,b],,[c,d]]=o(-.6,2.5);prism(trim,o(.7,2.5),low,T+1.5,wall);solidPart(o(-.6,2.5),low,T+1.5-low);
    skyTint.set('#d6ccba');roofFace(trim,[[a,T+.5,b],[c,T+.5,b],[c,T+1.5,b+1.3],[a,T+1.5,b+1.3]],skyTint);skyTint.set(wall);
    roofFace(trim,[[a,low,b],[c,low,b],[c,T+.5,b],[a,T+.5,b]],skyTint);for(const x of [a,c])roofFace(trim,[[x,low,b],[x,low,b+1.3],[x,T+1.5,b+1.3],[x,T+.5,b]],skyTint);
  }
  drape(rect(252.5,274.5,-31.3,-28.4).flat(),'street','#8b7672',.08);
  // Long benches along the edges of the terrace.
  beamBench(trim,[W+.35,-35.2],[W+.35,-47],T);beamBench(trim,[E-.35,-35.2],[E-.35,-46.4],T);beamBench(trim,[248.75,-48],[248.75,-57.2],T);beamBench(trim,[249.2,-47.75],[254.6,-47.75],T);
  for(const [x,X] of [[251.2,256.4],[269.3,274.6]])beamBench(trim,[x,-76.85],[X,-76.85],T);
  // ---------- Lawns and beds behind low walls
  const flat=-6.68;
  raisedBed(trim,[[241.3,-57.7],[248.4,-57.7],[248.4,-47.4],[W,-47.4],[W,-33.7],[241.3,-33.6]],low,-6.62,-6.5,undefined,{open:[1,2,3]});
  raisedBed(trim,rect(241.5,250.6,-89.5,-66),low,-6.3,-6.14,undefined,{open:[1]});
  raisedBed(trim,rect(E,283.5,-58.3,-34.5),low-.4,flat,flat+.16,'#cfc6b4',{open:[0,3]});
  raisedBed(trim,rect(275.1,278.6,-82.3,-72.4),low,-6.2,-6.04,'#8b5e45',{open:[3]});
  // Two steps from the terrace to the racks on the east side.
  for(let i=1;i<4;i++)tread(trim,rect(E+(i-1)*.36,E+i*.36,-50.4,-46.7),low,T-i*.155,i%2?'#d3c9b7':'#c4b9a6');
  // The high wall along Waterman Street, and the court behind it before the north side.
  for(const [q,h] of [[rect(272.1,282.3,-91.1,-90.7),1.55],[rect(272.1,272.5,-90.7,-82.3),1.55]]){eachEdge(q,(a,b)=>hallWall(set,a,b,low,-6.68+h-.1,wall,8));prism(trim,widen(q,.05),-6.68+h-.12,-6.68+h,'#d6ccba');solidPart(q,low,-6.68+h-low)}
  drape(rect(250.6,272.1,-90.4,-77.2).flat(),'street','#c9c0ae',.08);
  const north=axes(X,-77.2,-1,0);flight(trim,north,-6.4,6.4,0,T,-6.66);

  // ---------- From Thayer Street: six steps, and beside them a ramp between black railings
  drape(rect(240.3,248.4,-65.9,-57.8).flat(),'street','#c9c0ae',.08);
  const west=axes(248.4,-60.4,0,1),end=flight(trim,west,-2.4,2.5,0,T,-7);for(const u of [-2.2,2.3])handrail(trim,west,u,-.2,T,end+.1,-6.95);
  const x0=240.5,foot0=-7.08,up=x=>lerp(foot0,T,(x-x0)/(248.4-x0));
  for(let i=0;i<10;i++){const a=x0+i*.79;solidPart(rect(a,a+.79,-65.5,-63.4),up(a+.4)-1,1).step=true}
  skyTint.set('#d3c9b7');roofFace(trim,[[x0,foot0,-65.5],[248.4,T,-65.5],[248.4,T,-63.4],[x0,foot0,-63.4]],skyTint);skyTint.set(wall);roofFace(trim,[[x0,low,-63.4],[248.4,low,-63.4],[248.4,T,-63.4],[x0,foot0,-63.4]],skyTint);
  for(const z of [-65.4,-63.45])libraryRail(trim,[[x0+.2,z,foot0],[248.35,z,T]]);libraryRail(trim,[[248.55,-63.45,T],[248.55,-62.9,T]]);libraryRail(trim,[[248.55,-65.95,T],[250.7,-65.95,T]]);
  // ---------- Bicycles, black tables and planters
  const on=(kind,x,z,yaw,y)=>{const i=furnish(kind,x,z,yaw,{y:y-elevation(x,z)});if(i.wall)i.wall.base=y};
  for(const [i,z] of [-54.6,-50.8,-47,-43.2,-39.4].entries())on(i%3?'stand':'stand2',281.4,z,PI/2,flat);
  for(const [x,z,a] of [[266.2,-38.4,0],[269,-41.4,.1],[265.9,-43,-.08],[269.1,-46.2,0],[265.6,-47.4,.06]])on('steeltable',x,z,a,T);
  for(const [i,x] of [243.4,246.6,249.8].entries())furnish(i%2?'stand2':'stand',x,-32.6,0);
  for(const [x,z] of [[252,-31.1],[276.4,-32.4],[282.4,-32.9]]){lathe(trim,x,z,[[.42,elevation(x,z)-.2],[.62,elevation(x,z)+.62],[.72,elevation(x,z)+.64],[.72,elevation(x,z)+.76]],12,['#d8cebc']);flatFace(trim,ringOf(x,z,.7,12),elevation(x,z)+.7,'#6b4a38');solidPart(ringOf(x,z,.7,8),elevation(x,z)-.3,1.05);planted(surface(chunkAt(x,z),'door'),x,z,elevation(x,z)+.66,()=>bush(surface(chunkAt(x,z),'door'),x,z,.62,.8,'#6d7f3f',r))}
  beamBench(trim,[277.8,-33.4],[281.2,-33.4],elevation(279.5,-33.4));
  // ---------- Planting
  const green=surface(chunkAt(250,-62),'door'),put=(x,z,y,w,h,c)=>planted(green,x,z,y,()=>bush(green,x,z,w,h,c,r)),grass=(x,z,y,h=1.2)=>planted(green,x,z,y,()=>tussock(green,x,z,h,'#8f9a55',r));
  for(const [x,z,w,h,c] of [[243,-56,.9,.9,'#5d8240'],[245,-56.3,.8,.8,'#6b8c49'],[247,-54.8,1,1.3,'#7a8f4a'],[242.8,-48.6,.9,1,'#4d7038'],[246.8,-50.9,.9,1.1,'#5d8240'],[253.4,-35.6,.9,1,'#4d7038'],[251.6,-35.3,1,1.1,'#5d8240'],[249.4,-35.2,.9,.9,'#4d7038'],[243.2,-35.4,.8,.8,'#6b8c49']])put(x,z,-6.62,w,h,c);
  for(const [x,z,w,h,c] of [[243.3,-67.6,1.1,1.6,'#a8a743'],[245.6,-67.4,.7,.7,'#5d8240'],[248.7,-68.6,.9,1.1,'#5d8240'],[249.2,-77.6,1,1.4,'#46683a'],[248.4,-80.6,1.2,1.9,'#4d7038'],[245.8,-86.8,1,1.4,'#7a3f4c'],[248.8,-87.4,1.1,1.7,'#4d7038']])put(x,z,-6.3,w,h,c);
  for(const z of [-71,-72,-73,-74,-75.6,-76.6])grass(243.6+r()*.5,z,-6.3);beamBench(trim,[246.6,-79.4],[246.6,-83.2],-6.3);
  for(const z of [-81.2,-79.4,-77.6,-75.6,-73.8])put(276.8+r()*.4,z,-6.2,1,1.2+r()*.5,['#46683a','#5d8240'][round(r())]);
  for(const [x,z] of [[274,-89],[276.4,-88.6],[279,-89.2],[281.2,-87.8]])bush(green,x,z,1,1.6,'#46683a',r);
  evergreen(251,-43.6,8.4,r,'#456a41');evergreen(247.6,-46.2,7.2,r,'#3c5f3c');evergreen(249.4,-84.4,6.6,r,'#36573f');
  for(const [x,z,size,color] of [[244,-41,.72,5],[244.2,-52.4,.66,6],[244.6,-78.6,.7,5],[254.4,-88.6,.6,2],[269.6,-89.2,.62,6]]){trees.push({x,z,r:size*4.5});block(x,z,size*.7,size*.7,6*size).trunk=true;forest.push({x,z,size,color,kind:1,turn:r()*TAU,tint:.95})}
  // ---------- The doors, in the left third of the glass, and the names beside them
  const f=axes(X,-50.6,1,0),leaf=(u,U,y,Y,c,v)=>wallPanel(trim,f(U,0),f(u,0),T+y,T+Y,c,v);
  for(const u of [-5.3,-4.05,-2.6,-1.3])prism(trim,oblong(f,u-.05,u+.05,0,.2),T-.05,T+2.6,'#7d878c');prism(trim,oblong(f,-5.35,-1.25,0,.2),T+2.5,T+2.62,'#7d878c');
  for(const [u,U] of [[-5.25,-4.1],[-4,-2.65],[-2.55,-1.35]]){leaf(u,U,0,2.5,'#1d2327',.12);leaf(u+.14,U-.14,.3,2.32,'#48606c',.14);prism(trim,oblong(f,u+.18,u+.24,.14,.24),T+.95,T+1.35,'#b9bec0')}
  leaf(-3.6,-3.25,1.35,1.75,'#efece2',.15);
  const g=group(campus,X-3.3,0,-50.5);g.userData.base=T;markDoor(g,4,1);
  const list=(...rows)=>(c,w,h)=>{c.fillStyle='#262c31';c.fillRect(0,0,w,h);c.fillStyle='#eef0ec';c.textAlign='left';c.font='bold 21px Arial,sans-serif';rows.forEach((t,i)=>c.fillText(t,8,28+i*27))};
  sheetPlane(g,sheetFace(170,176,list('Sciences','Library','201 Thayer St','','Friedman Study','Center')),-2.7,1.6,.06,.94,.97);
  const plate=group(campus,253.9,0,-31.46);plate.userData.base=T;sheetPlane(plate,sheetFace(200,56,letter('SCIENCES LIBRARY','#6f6455','#c2b6a3','Arial,sans-serif',26)),0,.95,0,1.8,.5);
  const sign=group(campus,247.4,0,-34.6);sign.userData.base=-6.62;for(const u of [-.72,.72])box(sign,'#4a352b',u,.5,0,.07,1,.07);box(sign,'#4a352b',0,.72,0,1.6,.42,.06);sheetPlane(sign,sheetFace(256,60,letter('Sciences Library','#f3ead8','#4a352b','Georgia,serif',32)),0,.72,.04,1.52,.36);
  kept.push([263.4,-32,3]);
}

// ---------- The John D. Rockefeller, Jr. Library, 1964, by the same architects
// Pale concrete fins from the main floor to a roof frame with the sky under it, wide and narrow bays by turns. The main
// floor lies above Prospect Street and a storey above the moat around it: eleven steps up, and a ramp over the moat.
function rockefellerLibrary(){
  const X=-161.2,Z=38.4,F=-3.5,low=-9.6,W=24.5,L=31.5,set=hallSurface(X,Z),trim=surface(chunkAt(-140,Z),'roof'),q=rect(X-W,X+W,Z-L,Z+L);
  const quartz='#d0cdc6',pale='#c6c3bc',panel='#bfbcb5',aggregate='#aeaba4',glass='#2a3238',top=14.7,name='John D. Rockefeller Jr. Library',slits=kind=>({kind:'slit',trim:'#77756b',bay:2.6,w:.95,h:3,sill:.35,floor:3.6,tone:0,count:kind});
  // The entrance is cut 3.5 m into the front, wider at the front edge than at the glass.
  const front=axes(X+W,Z,0,-1),cut=[[12.2,0],[9.7,-3.5],[-9.7,-3.5],[-12.2,0]].map(([u,v])=>front(u,v)),plan=[q[0],q[1],...cut,q[2],q[3]];
  const wall=solidPoly(new Float32Array(plan.flat()),F+top-low,low);wall.name=name;footprints.push(wall);
  const over=solidPart(cut,F-1,top+1);over.underside=4.6;
  capRoof(set,q,F+top,'#a49e92');moulding(trim,q,F+top-.12,F+top+.14,.1,'#8c9da6');
  for(const [k,l,d] of [[0,L,W],[1,W,L],[2,L,W],[3,W,L]]){
    // Four sides, the front first: u to the right as one looks at it, v outwards.
    const f=[axes(X+W,Z,0,-1),axes(X,Z-L,-1,0),axes(X-W,Z,0,1),axes(X,Z+L,1,0)][k],bar=(u,U,v,V,lo,hi,c=quartz)=>prism(trim,oblong(f,u,U,v,V),F+lo,F+hi,c),face=(u,U,lo,hi,c,kind,win,v=0)=>hallWall(set,f(U,v),f(u,v),F+lo,F+hi,c,kind,win);
    const n=k%2?2:3,N=2.95,wide=(l*2-N*(2*n+1))/(2*n+2),edges=[];for(let u=-l,i=0;i<=4*n+3;i++){edges.push(u);u+=i%2?N:wide}
    // The storey in the moat, back under the edge of the main floor.
    face(-l,l,low-F,-.5,aggregate,8,{kind:'office',trim:'#4d585b',bay:2.6,count:round(l/1.3),w:2.2,h:2.5,sill:1.2,floor:9},-.05);
    for(let i=0;i<=round(l/2.6);i++){const u=lerp(-l+.3,l-.3,i/round(l/2.6));bar(u-.25,u+.25,0,.35,low-F,-.45,pale)}
    // The main floor: thin upright slabs with dark glass between them.
    const slabs=(u,U)=>{face(u,U,-.2,4.5,glass,0);const m=max(1,round((U-u)/1.24));for(let i=0;i<=m;i++){const c=clamp(lerp(u,U,i/m),u+.21,U-.21);bar(c-.21,c+.21,0,.55,0,4.5,pale);if(i<m&&i%2){const e=lerp(u,U,(i+.5)/m);bar(e-.3,e+.3,0,.16,0,1.1,panel)}}};
    if(k)slabs(-l,l);else{slabs(-l,-12.2);slabs(12.2,l)}
    // Over it a low storey, glass in the wide bays, and two storeys of blank panels with slits.
    for(let i=0;i<edges.length-1;i++){
      const u=edges[i],U=edges[i+1],big=i%2===0;
      face(u,U,4.9,7.4,big?glass:panel,big?0:8,big?{kind:'ribbon',trim:'#4d585b',bay:5,count:1,w:99,h:2.3,sill:.1,floor:2.5,tone:0}:null);
      face(u,U,7.4,top,panel,0,slits(big?2:1));
      const [a,b]=[f(U-.2,0),f(u+.2,0)],[c,e]=[f(u+.2,.75),f(U-.2,.75)];skyTint.set('#b9b2a3');roofFace(trim,[[a[0],F+6.9,a[1]],[b[0],F+6.9,b[1]],[c[0],F+7.35,c[1]],[e[0],F+7.35,e[1]]],skyTint);
    }
    for(const u of edges)bar(clamp(u,-l+.2,l-.2)-.2,clamp(u,-l+.2,l-.2)+.2,0,1.05,4.9,15.45);
    for(const [y,v] of [[7.35,.75],[10.95,.5]])bar(-l,l,0,v,y,y+.22,quartz);
  }
  // The edges of the two floors run all round, and so does the frame over the roof.
  moulding(trim,q,F-.5,F-.03,1.05,quartz);moulding(trim,q,F+4.4,F+4.95,1.5,quartz);moulding(trim,q,F+4.95,F+5.03,1.52,'#8c9da6');
  const ring=widen(q,-1.3);moulding(trim,ring,F+15.4,F+15.85,2.45,quartz);eachEdge(ring,(a,b)=>wallPanel(trim,b,a,F+15.4,F+15.85,quartz,0));
  const hut=rect(X-9,X+9,Z-13,Z+13);eachEdge(hut,(a,b)=>hallWall(set,a,b,F+top-.1,F+17.3,'#a9a294',8));capRoof(set,hut,F+17.3,'#97917f');moulding(trim,hut,F+17.15,F+17.4,.12,pale);solidPoly(new Float32Array(hut.flat()),17.3-top+1,F+top-1).name=name;
  rockEntrance(set,trim,front,F,{pale,glass});rockPlaza(set,trim,front,F);
}
function rockEntrance(set,trim,f,F,{pale,glass}){
  const back=-3.5,iron='#46514e',bar=(u,U,v,V,lo,hi,c)=>prism(trim,oblong(f,u,U,v,V),F+lo,F+hi,c);
  bridge(trim,[f(-12.2,0),f(-9.7,back),f(9.7,back),f(12.2,0),f(12.2,1),f(-12.2,1)],F,'#8f8791',.6);
  // The white ceiling slopes up to the front between splayed walls.
  skyTint.set('#eceae3');roofFace(trim,[[-12.2,.9,4.42],[12.2,.9,4.42],[9.7,back,3.5],[-9.7,back,3.5]].map(([u,v,y])=>{const [x,z]=f(u,v);return [x,F+y,z]}),skyTint);
  for(const s of [-1,1]){const a=f(s*12.2,0),b=f(s*9.7,back);hallWall(set,...(s>0?[a,b]:[b,a]),F-.1,F+4.5,pale,8)}
  hallWall(set,f(9.7,back),f(-9.7,back),F-.1,F+3.7,glass,0);
  for(const u of [1.48,6.77,9.55])for(const s of [-1,1])bar(s*u-.3,s*u+.3,back,back+.75,0,3.75,pale);
  for(const s of [-1,1]){
    // A revolving door in each wide bay, beside plain panes.
    for(const u of [1.85,3.1,5.3,6.4])bar(s*u-.04,s*u+.04,back,back+.1,0,3.6,'#77827f');bar(min(s*1.8,s*6.4),max(s*1.8,s*6.4),back,back+.1,2.55,2.67,'#77827f');
    const [x,z]=f(s*4.2,back+.25);lathe(trim,x,z,[[1.05,F],[1.05,F+2.5]],14,['#5f7078','#2f3b41','#4b5a62']);lathe(trim,x,z,[[1.12,F+2.42],[1.12,F+2.62],[.02,F+2.64]],14,['#98a19c']);
    wallPanel(trim,f(s*4.2+.62,back+1.32),f(s*4.2-.62,back+1.32),F+.04,F+2.4,'#22292e',0);bar(s*4.2-.03,s*4.2+.03,back+1.3,back+1.36,0,2.42,'#aab2ae');
    for(const u of [7.4,8.8])bar(s*u-.04,s*u+.04,back,back+.1,0,3.6,'#77827f');
    // White pots of flowers on the steps, as in the photographs.
    for(const [u,v,y] of [[s*2.1,.55,0],[s*2.6,3.2,-.8]]){bar(u-.35,u+.35,v-.18,v+.18,y,y+.42,'#e9e6dc');const [a,b]=f(u,v),green=surface(chunkAt(a,b),'door');planted(green,a,b,F+y+.4,()=>flowers(green,a,b,.36,'#f4f0e2',penRandom(7)))}
  }
  const [x,z]=f(0,back),g=group(campus,x,0,z,PI/2);g.userData.base=F;
  sheetPlane(g,sheetFace(240,300,(c,w,h)=>{
    c.fillStyle='#17181b';c.fillRect(0,0,w,h);c.fillStyle='#c9a95c';c.textAlign='center';
    for(const [t,y,k] of [['THE',60,29],['JOHN D.',98,29],['ROCKEFELLER JR.',136,29],['LIBRARY',174,29],['MDCCCCLXIIII',256,16]]){c.font='bold '+k+'px Georgia,serif';c.fillText(t,w/2,y,w*.92)}
  }),0,1.8,.06,2.36,3.6);
  // ---------- Eleven steps in two flights, of dark granite, between iron railings
  const mid=F-.8,u0=8.7,tones=['#8d8590','#a099a3'],a=flight(trim,f,-u0,u0,1,F,mid,{colors:tones,open:true});
  // The moat goes on under the landing.
  bridge(trim,oblong(f,-u0,u0,a,4.9),mid,'#9a929d',.4);tread(trim,oblong(f,-u0,u0,4.9,6.9),-8.7,mid,'#9a929d');for(let u=-u0+1.4;u<u0;u+=1.45)flatFace(trim,oblong(f,u,u+.04,a,6.9),mid+.008,'#7d7681');for(const v of [3.9,5.4])flatFace(trim,oblong(f,-u0,u0,v,v+.04),mid+.008,'#7d7681');
  const foot=flight(trim,f,-u0,u0,6.9,mid,-5.5,{colors:tones,deep:3});
  for(const u of [-3.3,3.3]){handrail(trim,f,u,.7,F,a+.1,mid);handrail(trim,f,u,6.7,mid,foot+.15,-5.35)}
  // On the north side the ramp comes in, so the edge of the floor stays open there.
  const at=(u,v,y)=>[...f(u,v),y];for(const s of [-1,1])libraryRail(trim,[at(s*12.1,.92,F),at(s*u0,.92,F),at(s*u0,a,mid),at(s*u0,6.9,mid),at(s*u0,foot-.1,s<0?-5.45:-4.95)].slice(s<0?0:1),{color:iron});
}
// A wall between two points whose top follows the levels ya and yb of the ground beside it.
function slopedWall(set,trim,a,b,ya,yb,low,{half=.2,color='#9a4f3f',kind=1,cap='#57525a'}={}){
  const l=hypot(b[0]-a[0],b[1]-a[1]),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),P=(u,v,y)=>{const [x,z]=at(u,v);return [x,y,z]};
  for(const s of [-1,1]){const f=[[...P(0,s*half,low),0,0],[...P(l,s*half,low),l,0],[...P(l,s*half,yb-.1),l,yb-low],[...P(0,s*half,ya-.1),0,ya-low]];hallFace(set,s>0?f:f.reverse(),color,kind)}
  for(const [u,y] of [[0,ya],[l,yb]])hallFace(set,[[...P(u,-half,low),0,0],[...P(u,half,low),half*2,0],[...P(u,half,y),half*2,y-low],[...P(u,-half,y),0,y-low]],color,kind);
  const w=half+.06;skyTint.set(cap);roofFace(trim,[P(0,-w,ya),P(l,-w,yb),P(l,w,yb),P(0,w,ya)],skyTint);
  for(const s of [-1,1])roofFace(trim,[P(0,s*w,ya-.14),P(l,s*w,yb-.14),P(l,s*w,yb),P(0,s*w,ya)],skyTint);
  for(let i=0,n=max(1,round(l/2.4));i<n;i++){const y=lerp(ya,yb,(i+.5)/n);solidPart(oblong(at,i*l/n,(i+1)*l/n,-half,half),low,y-low)}
}
// The brick pavement along Prospect Street, the wall round the moat, and the ramp from the north.
function rockPlaza(set,trim,f,F){
  const E=-120.3,W=-127.7,north=28.5,south=68,level=z=>elevation(-120,z)+.03,brick=(q,c='#a9583f')=>hallFace(set,q.map(([x,y,z])=>[x,y,z,z,x]),c,1);
  for(let i=0,n=36;i<n;i++){
    const z=lerp(north,south,i/n),Z=lerp(north,south,(i+1)/n),y=level(z),Y=level(Z),q=rect(W,E,z,Z);
    solidPart(q,min(y,Y)-1.65,1.66).step=true;brick([[W,y,z],[E,y,z],[E,Y,Z],[W,Y,Z]]);
    skyTint.set('#c9beab');roofFace(trim,[[E,y-.9,z],[E,Y-.9,Z],[E,Y,Z],[E,y,z]],skyTint);
  }
  const wall=(a,b,h=.72)=>slopedWall(set,trim,a,b,level(a[1])+h,level(b[1])+h,-9.2);
  for(let z=47.3;z<south;z+=5.2)wall([W-.2,z],[W-.2,min(z+5.22,south)]);wall([-121.6,north],[W-.2,north],.5);
  // The ramp to the main floor crosses the moat on two pairs of posts.
  const x0=-120.4,x1=-135.7,z0=15.1,z1=28.1,y0=-4.3,wide=1.72,n=12,p=(t,s,dy=0)=>[lerp(x0,x1,t),lerp(y0,F,t)+dy,lerp(z0,z1,t)+s*wide],face=(q,c)=>{skyTint.set(c);roofFace(trim,q,skyTint)};
  for(let i=0;i<n;i++){const t=i/n,T_=(i+1)/n,q=[p(t,-1),p(t,1),p(T_,1),p(T_,-1)].map(([x,,z])=>[x,z]);const s=solidPart(q,lerp(y0,F,(t+T_)/2)-.4,.4);s.step=true;s.underside=.01}
  face([p(0,-1),p(0,1),p(1,1),p(1,-1)],'#cdc5b6');face([p(0,1,-.4),p(0,-1,-.4),p(1,-1,-.4),p(1,1,-.4)],'#8f8778');for(const s of [-1,1])face([p(0,s,-.42),p(1,s,-.42),p(1,s),p(0,s)],'#b7af9f');
  for(let i=1;i<9;i++)face([p(i/9,-1,.012),p(i/9,1,.012),p(i/9+.003,1,.012),p(i/9+.003,-1,.012)],'#a69e8f');
  for(const t of [.46,.74])for(const s of [-1,1]){const [x,y,z]=p(t,s*.7);prism(trim,ringOf(x,z,.2,8),-9,y-.38,'#b7af9f',false);solidPart(ringOf(x,z,.2,6),elevation(x,z)-.2,1.6)}
  for(const s of [-1,1]){const [a,b]=[p(.02,s*.95),p(s>0?.995:1,s*.95)];libraryRail(trim,[[a[0],a[2],a[1]],[b[0],b[2],b[1]]],{color:'#46514e'})}
  // Tall lanterns, bicycle racks and pots of red geraniums behind the wall.
  const r=penRandom(1964),green=surface(chunkAt(-126,60),'door');
  for(const z of [31.2,49.8,56.8,64]){const x=z<40?-126.9:-126.6,y=level(z);prism(trim,oblong(axes(x,z),-.07,.07,-.07,.07),y-.2,y+3.5,'#26282b');lathe(trim,x,z,[[.12,y+3.42],[.26,y+3.55]],6,['#26282b']);lathe(trim,x,z,[[.2,y+3.55],[.31,y+4.5]],6,['#f3ecd4','#e4dbc0']);lathe(trim,x,z,[[.36,y+4.5],[.34,y+4.6],[.02,y+4.66]],6,['#26282b']);solidPart(ringOf(x,z,.13,6),y-1.2,5.8)}
  for(const [i,z] of [51.6,54.4,58.8,61.6].entries()){const it=furnish(i%2?'stand2':'stand',-125.7,z,PI/2,{y:level(z)-elevation(-125.7,z)});it.wall.base=level(z)-1;it.wall.h+=1}
  for(const [x,z] of [[-126.9,48.2],[-126.9,29.3]]){const y=level(z);lathe(trim,x,z,[[.3,y-.1],[.48,y+.5],[.54,y+.52],[.54,y+.62]],12,['#a8543b']);flatFace(trim,ringOf(x,z,.52,12),y+.58,'#4f3a2c');solidPart(ringOf(x,z,.54,8),y-1.3,1.9);planted(green,x,z,y+.55,()=>flowers(green,x,z,.62,'#c8312c',r))}
  // Shrubs down in the moat and on the bank to the north.
  for(const [x,z,w,h] of [[-129,48.6,1,1.5],[-129.2,50.4,1.1,1.8],[-129,53,.9,1.1],[-131.8,65.8,1.1,1.4],[-130,66.4,.9,1],[-133.4,20,1,1.2],
    // The forsythia on both sides of the ramp, and low evergreens at its foot (photograph of April 2021, aerial of March 2026).
    [-133.6,29,1.2,2],[-131.6,27.4,1.4,2.3],[-129.4,27,1.4,2.2],[-129,24.4,1.2,1.8],[-133.8,22.8,1.2,1.9],[-131.4,20.6,1.2,1.7],[-126.4,24.6,1,.8],[-124.4,24.8,1,.7],[-122.8,22.4,.9,.6],[-125.4,22,.9,.6]])if(!isBlocked(x,z,.5))bush(green,x,z,w,h,['#4d7038','#5d8240','#46683a'][floor(r()*3)],r);
  drape(rect(-136.7,-128,13,south).flat(),'street','#b9b0a0',.03);
  // The great beech north of the ramp stands in bare earth, not in a lawn.
  drape([-128,2.6,-122.2,2.6,-121.5,8,-121.5,28.3,-128,28.3],'street','#75563f',.024);trees.push({x:-125.7,z:14.2,r:5.6});block(-125.7,14.2,1.02,1.02,7.5).trunk=true;forest.push({x:-125.7,z:14.2,size:1.25,color:4,kind:1,turn:1,tint:1});
kept.push([-124,38.4,6],[-131,38.4,8]);
}

// ---------- The John Hay Library, 1910, by Shepley, Rutan and Coolidge
// White marble: a plain high base, tall windows of many panes with small ones over them between Ionic pilasters, and a
// balustrade over a deep cornice. Two flights rise along the front to a platform before the door.
function johnHay(){
  const g=building(-128,-32,39,31,15.7,PI/2),marble='#d3cfc5',edge='#ddd9cf',copper='#b3bdae';
  dress(g,{base:2.1,H:[6.9,4.5],w:'ashlar',c:marble,t:edge,wt:'#8f8f88',baseColor:'#c6c1b5',baseWall:'ashlar',baseBand:0,win:['factory','many'],pane:{factory:{w:2,h:4.3,sill:1.35},many:{w:1.8,h:2,sill:.95}},bay:5.5,
    roof:'flat',par:1.7,parColor:marble,corDrop:1.75,cor:'mod',corDeep:1.05,ct:copper,cope:edge,rc:'#dadad5',cellar:0,side:({nx})=>nx<-.8?{count:5}:{count:7},
    extra:h=>{
      const T=h.trimSet,F=h.floor,at=h.front,o=(a,b,c,e,lo,hi,col=edge)=>prism(T,oblong(at,a,b,c,e),F+lo,F+hi,col);
      moulding(T,h.q,F+.98,F+1.16,.12,edge);
      eachEdge(h.q,(a,b,i)=>{
        const l=hypot(b[0]-a[0],b[1]-a[1]),f=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),n=i===2?5:7,cap=h.top-.55;
        const pillar=u=>{prism(T,oblong(f,u-.48,u+.48,-.3,0),F+1.1,cap,edge);prism(T,oblong(f,u-.58,u+.58,-.42,0),F+1.1,F+1.42,edge);prism(T,oblong(f,u-.66,u+.66,-.44,0),cap-.5,cap-.08,'#c9c4b8');prism(T,oblong(f,u-.56,u+.56,-.48,0),cap-.08,cap+.1,edge);for(const s of [-1,1])prism(T,oblong(f,u+s*.52-.17,u+s*.52+.17,-.5,0),cap-.62,cap-.24,edge)};
        // Two at each corner and beside the middle bay, one between the others.
        for(let k=0;k<=n;k++){const u=k*l/n;if(!k||k===n)for(const d of [.6,1.75])pillar(k?l-d:d);else if(!i&&(k===3||k===4))for(const d of [.1,1.25])pillar(u+(k===3?-d:d));else pillar(u)}
        // Balusters show as dark slots in the parapet, between panels over the pilasters.
        for(let k=0;k<n;k++)for(let j=0;j<9;j++){const u=(k+.5)*l/n+(j-4)*.36;prism(T,oblong(f,u-.06,u+.06,-.05,.02),h.top+.55,h.top+1.35,'#827d72',false)}
      });
      // The middle bay steps forward: a tall arched window over the doorway with its hood.
      o(-2.45,2.45,0,.2,1.1,h.top-F+.1,marble);for(const y of [9.6,10.3])o(-2.45,2.45,0,.32,y,y+.14);
      archPanel(T,at,0,.24,1.45,F+5.6,F+9.9,edge);archPanel(T,at,0,.27,1.08,F+5.75,F+9.5,glassDark);
      for(const u of [-.54,0,.54])o(u-.03,u+.03,.2,.31,5.75,9.4);for(let k=1;k<7;k++)o(-1.05,1.05,.2,.31,5.75+k*.52,5.79+k*.52);o(-.3,.3,.2,.5,9.3,10.3);
      o(-1.75,1.75,0,.34,0,4.75);o(-1.15,1.15,.3,.36,0,3.4,'#241a15');
      for(const s of [-1,1]){o(min(s*.04,s*1.1),max(s*.04,s*1.1),.3,.42,.04,2.55,'#5a3727');for(const [y,Y] of [[.2,1.05],[1.25,2.4]])o(min(s*.2,s*.95),max(s*.2,s*.95),.3,.46,y,Y,'#6d4430');o(s*1.45-.15,s*1.45+.15,.3,.75,3.5,4.6)}
      o(-1.1,1.1,.3,.42,2.65,3.35,'#5a3727');o(-2.1,2.1,.2,.75,4.7,4.95,copper);o(-2.2,2.2,.2,.85,4.95,5.08,copper);
      const urn=(x,z,y,k=1)=>lathe(T,x,z,[[.16*k,y],[.12*k,y+.16*k],[.36*k,y+.4*k],[.38*k,y+.52*k],[.1*k,y+.66*k],[.02,y+.74*k]],8,['#aaa598','#bcb7aa']);
      urn(...at(0,.62),F+5.08,.9);
      // Iron lanterns on either side.
      for(const s of [-1,1]){const [x,z]=at(s*2.75,.5);prism(T,oblong(axes(x,z),-.05,.05,-.05,.05),F+2.45,F+2.55,'#26312c');o(s*2.75-.05,s*2.75+.05,0,.5,2.5,2.58,'#26312c');lathe(T,x,z,[[.1,F+1.7],[.22,F+2.3]],6,['#e9d9a6','#cdbd8c']);lathe(T,x,z,[[.27,F+2.3],[.05,F+2.52]],6,['#26312c'])}
      const [x,z]=at(0,.35),sign=group(campus,x,0,z,PI/2);sign.userData.base=F;sheetPlane(sign,sheetFace(320,120,(c,w,H)=>{c.fillStyle='#ddd9cf';c.fillRect(0,0,w,H);c.fillStyle='#5b564c';c.textAlign='center';c.font='bold 46px Georgia,serif';c.fillText('JOHN HAY',w/2,52);c.fillText('LIBRARY',w/2,104)}),0,3.93,.01,2.1,.8);
      roofBox(h,{at:[-144.5,-27.3],w:14.2,d:4.2,h:.5,cap:1.1,c:'#8f9794',wall:'seam',rc:'#66716e'});for(const [x,z] of [[-156,-24.6],[-149,-24],[-140,-24],[-134.5,-24.4],[-133,-43]])prism(T,ringOf(x,z,.55,6),h.top+1.4,h.top+2.7,'#8a8c8a');hayGrounds(h.set,T,F,urn);
    }});
  const back=group(g,0,0,0,PI),out=group(back,0,0,15.5);stoop(out,4,1.1,5);portal(out,1.1,{w:1.8,h:2.5,leaf:'#4b3a2c',frame:edge});
}
function hayGrounds(set,T,F,urn){
  const X=-126.5,Z=-35.4,stone='#c8c3b7',cap='#d9d5ca',dark='#a8a397',low=-6.4,r=penRandom(1910),green=surface(chunkAt(-124,-35),'door');
  const block_=(q,lo,hi,c=stone)=>{prism(T,q,lo,hi,c);solidPart(q,lo,hi-lo)};
  // A stone balustrade that also stops a bear, and a pier.
  const balusters=(line,y,h=.95)=>{railings(T,line,y,h,cap,.3,3.2);for(let i=0;i<line.length-1;i++){const [a,b]=[line[i],line[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]);solidPart(oblong(axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),0,l,-.12,.12),y-1.4,h+1.4)}};
  const pier=(x,z,lo,hi,w=.38)=>{block_(rect(x-w,x+w,z-w,z+w),lo,hi);prism(T,rect(x-w-.08,x+w+.08,z-w-.08,z+w+.08),hi,hi+.14,cap)};
  // The platform before the door, with splayed corners, and the landings at the heads of the stairs.
  const front=[[X,Z-3.2],[-124.7,Z-3.2],[-123.2,Z-1.8],[-123.2,Z+1.8],[-124.7,Z+3.2],[X,Z+3.2]];ledge(T,front,low,F,stone);moulding(T,front.slice(1,5).concat([[X,Z+3.2],[X,Z-3.2]]),F-.22,F-.03,.1,cap);
  for(const s of [-1,1]){
    const a=Z+s*3.2,b=Z+s*6.8;ledge(T,rect(X,-124.85,min(a,b),max(a,b)),low,F,stone);
    const f=axes(-124.85,Z+s*5.35,0,-1),foot=flight(T,f,-1.35,1.35,0,F,-3.62,{run:.32,colors:['#bdb8ac','#cfcabe']});
    handrail(T,f,s*-1.2,-.1,F,foot,-3.5);
    // The cheek beside it slopes down to a pier at the pavement.
    const z=Z+s*3.6,q=(x,y,k)=>[x,y,z+k*.36],hi=-1.2,face=(p,c)=>{skyTint.set(c);roofFace(T,p,skyTint)};
    face([q(-124.7,F+hi+1.6,-1),q(-121.5,-2.6,-1),q(-121.5,-2.6,1),q(-124.7,F+hi+1.6,1)],cap);for(const k of [-1,1])face([q(-124.7,low,k),q(-121.5,low,k),q(-121.5,-2.6,k),q(-124.7,F+hi+1.6,k)],stone);
    solidPart(rect(-124.7,-123.1,z-.36,z+.36),low,F+.3-low);solidPart(rect(-123.1,-121.5,z-.36,z+.36),low,-2.4-low);pier(-121.35,z,low,-2.35);
  }
  balusters([[-124.8,Z-3.05],[-123.35,Z-1.72],[-123.35,Z+1.72],[-124.8,Z+3.05]],F,.9);for(const s of [-1,1])urn(-123.35,Z+s*1.72,F+1,1.15);
  // A long stone seat under it, towards the pavement.
  prism(T,rect(-123.2,-122.55,Z-2.9,Z+2.9),-3.3,-3.12,cap);prism(T,rect(-123.2,-122.7,Z-2.9,Z+2.9),low,-3.3,dark,false);solidPart(rect(-123.2,-122.55,Z-2.9,Z+2.9),-4.1,.98);prism(T,rect(-123.23,-123.13,Z-1.4,Z+1.4),-2.8,-1.95,dark);
  // ---------- Terraces behind walls of big blocks, along Prospect Street and down College Street
  const lawn=(q,y)=>{flatFace(T,q,y,'#7f9c4c');solidPart(q,y-1,1).step=true},wall=(line,lo,hi)=>{for(let i=0;i<line.length-1;i++)hallWall(set,line[i],line[i+1],lo,hi,stone,4)};
  for(const [n,s,E] of [[-55.6,Z-6.8,-122.2],[Z+6.8,-15.9,-123.2]]){
    const y=-1.85,q=rect(X,E,n,s);lawn(q,y-.1);wall([[X,n],[E,n],[E,s],[X,s]],low,y);
    prism(T,rect(E-.45,E+.1,n-.1,s+.1),y-.1,y+.08,cap);
    if(n<-50){prism(T,rect(X,E+.1,n-.1,n+.45),y-.1,y+.08,cap);balusters([[X,n+.2],[E-.2,n+.2],[E-.2,s-.2]],y+.05)}else balusters([[E-.2,n+.2],[E-.2,s-.2],[X,s-.2]],y+.05);
    for(let z=n+1.2;z<s-1;z+=2.3)planted(green,-124.6+(r()-.5)*1.6,z,y-.1,()=>bush(green,-124.6,z,.8+r()*.3,.9+r()*.8,['#4d7038','#5d8240','#6b8c49'][floor(r()*3)],r));
  }
  for(const [x,z,size,color] of [[-124.6,-45.6,.48,1],[-124.4,-52,.46,5],[-124.6,-20.6,.48,2]]){trees.push({x,z,r:size*4.5});block(x,z,size*.7,size*.7,6*size).trunk=true;forest.push({x,z,size,color,kind:2,turn:r()*TAU,tint:.95})}
  const S=-12.4,y=-2.45,gate=-142.4;
  for(const [a,b] of [[-156.4,gate-1.9],[gate+1.9,-122.2]]){
    const q=rect(a,b,-15.9,S);lawn(q,y-.1);wall([[b,-15.9],[b,S],[a,S],[a,-15.9]],low-1.6,y);prism(T,rect(a-.1,b+.1,S-.45,S+.1),y-.1,y+.08,cap);
    balusters([[a+.2,S-.2],[b-.2,S-.2]],y+.05);if(a<-150)balusters([[a+.2,-15.7],[a+.2,S-.2]],y+.05);else balusters([[b-.2,-15.7],[b-.2,S-.2]],y+.05);
    for(let x=a+1.6;x<b-1;x+=2.7)planted(green,x,-14.6,y-.1,()=>bush(green,x,-14.6,.75+r()*.25,.8+r()*.5,['#4d7038','#5d8240'][floor(r()*2)],r));
  }
  // The gate on College Street, with a ball on each pier, and a grey-green door at the foot of the wall.
  for(const s of [-1,1]){pier(gate+s*1.75,S-.1,low-1.6,y+1.15,.44);const [x,z]=[gate+s*1.75,S-.1];lathe(T,x,z,[[.14,y+1.29],[.12,y+1.4],[.3,y+1.6],[.36,y+1.82],[.3,y+2.04],[.02,y+2.18]],10,['#aaa598','#b8b3a6'])}
  const f=axes(gate,-15.9,1,0);tread(T,oblong(f,-1.3,1.3,0,.9),low,-3.05,stone);flight(T,f,-1.3,1.3,.9,-3.05,-3.72);
  wallPanel(T,f(1.05,0),f(-1.05,0),-3.05,-.1,cap,.1);wallPanel(T,f(.8,0),f(-.8,0),-3.05,-.7,'#7d8370',.13);for(const s of [-1,1])for(const [a,b] of [[.2,.95],[1.15,2.05]])wallPanel(T,f(s*.4+.27,0),f(s*.4-.27,0),-3.05+a,-3.05+b,'#8f957f',.16);wallPanel(T,f(.7,0),f(-.7,0),-.62,-.25,'#3a4648',.13);
  drape(rect(gate-1.4,gate+1.4,-13.4,-8.6).flat(),'street','#b9b0a0',.08);drape(rect(-123.2,-121,-41.9,-28.9).flat(),'street','#b8b2a4',.08);
  kept.push([-121,Z,5],[gate,-11,2]);
}

// ---------- The John Carter Brown Library, 1904, by the same architects, and the Caspersen Building of 1991 behind it
// A flat shape on a front, [u, y] corners anticlockwise as one looks at it.
const flatShape=(set,f,pts,v,color)=>{skyTint.set(color);roofFace(set,pts.map(([u,y])=>{const [x,z]=f(u,v);return [x,y,z]}),skyTint)};
// A carved palm leaf, seen from both sides.
function palmette(set,f,u,v,y,s,color='#ddd4c1',ribs=false){
  const fan=[[-.34,0],[.34,0],[.5,.42],[.3,.86],[0,1.1],[-.3,.86],[-.5,.42]].map(([a,b])=>[u+a*s,y+b*s]);
  flatShape(set,f,fan,v+.05*s,color);flatShape(set,f,[...fan].reverse(),v-.05*s,color);
  if(ribs)for(const a of [-.95,-.5,0,.5,.95]){const c=sin(a)*s,d=cos(a)*s,p=(t,w)=>[u+c*t+d*w,y+.12*s+d*t-c*w];flatShape(set,f,[p(.2,.02),p(.8,.05),p(.8,-.05),p(.2,-.02)],v+.08*s,'#a99f8b')}
}
// A hipped roof over a rectangle, its ridge along the longer side.
function hippedRoof(set,x,X,z,Z,y,h,color,kind=wallKinds.roman){
  const long=X-x>Z-z,r=min(X-x,Z-z)/2,cx=(x+X)/2,cz=(z+Z)/2,[a,b]=long?[[x+r,y+h,cz],[X-r,y+h,cz]]:[[cx,y+h,z+r],[cx,y+h,Z-r]],[A,B,C,D]=[[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]];
  for(const q of long?[[A,B,b,a],[B,C,b],[C,D,a,b],[D,A,a]]:[[A,B,a],[B,C,b,a],[C,D,b],[D,A,a,b]])slopeFace(set,q,color,kind);
}
function johnCarterBrown(){
  const Z=73.1,F=-1,low=-3.4,set=hallSurface(51,Z),T=surface(chunkAt(51,Z),'roof'),f=axes(39.5,Z,0,1),name='John Carter Brown Library';
  const stone='#d3cab8',pale='#e0d8c8',shade='#aaa08d',tile='#96503f',bronze='#6d9384',dark='#2c3036',E=F+8.5;
  const bar=(u,U,v,V,lo,hi,c=pale)=>prism(T,oblong(f,u,U,v,V),F+lo,F+hi,c),part=(q,h)=>{const b=solidPart(q,low,F+h-low);b.name=name;footprints.push(b);return b};
  const pane=(count,l,w=1.5,h=3.4,sill=1.6)=>({kind:'many',trim:shade,bay:l/count,count,w,h,sill,floor:9,tone:0});
  // A block of the building: a plinth, walls with windows on the sides given as {side: count}, and a cornice.
  const mass=(q,top,wins,win=[])=>{
    eachEdge(q,(a,b,i)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,low,F,'#b3ab9b',wallKinds.ashlar);hallWall(set,a,b,F,F+top,stone,wallKinds.ashlar,wins[i]?pane(wins[i],l,...win):null)});
    moulding(T,q,F-.12,F+.12,.14,pale);moulding(T,q,F+top-1.25,F+top-1.05,.1,pale);moulding(T,q,F+top-.4,F+top,.42,pale);brackets(T,q,F+top-.4,.5,.2,.2,.24,pale);
  };
  // Hooded stone frames round the windows of the low corner rooms.
  const hood=(a,y)=>{prism(T,oblong(a,-1.15,1.15,0,.42),F+y,F+y+.2,pale);for(const s of [-1,1]){prism(T,oblong(a,s*.93-.12,s*.93+.12,0,.3),F+y-.55,F+y,pale);prism(T,oblong(a,s*.9-.13,s*.9+.13,0,.1),F+1.3,F+y,pale)}prism(T,oblong(a,-1.1,1.1,0,.2),F+1.2,F+1.38,pale)};
  // Two halls that cross under tiles, and in the corners between them four low rooms with dark flat roofs, as the air shows them.
  const S_=12.3,A=6,R=2.72;
  for(const s of [-1,1])for(const [x,X] of [[40.4,46.6],[58.6,64.6]]){
    const q=s<0?rect(x,X,Z-11.2,Z-A):rect(x,X,Z+A,Z+11.2),west=x<50;
    mass(q,6.2,{[s<0?0:2]:1,[west?3:1]:west?1:0},[1.35,3,1.5]);capRoof(set,q,F+6.15,'#55575a');part(q,6.2);
    if(west)hood(axes(x,Z+s*8.6,0,1),4.85);hood(axes((x+X)/2,Z+s*11.2,s,0),4.85);
  }
  const nave=rect(46.6,58.6,Z-S_,Z+S_),arm=rect(58.6,66.4,Z-A,Z+A);mass(nave,E-F,{0:1,2:1},[2.1,4.6,1.5]);mass(arm,E-F,{});part(nave,E-F+1.2);part(arm,E-F+1);
  hippedRoof(set,46.2,59,Z-S_-.4,Z+S_+.4,E,R,tile);hippedRoof(set,47.4,66.8,Z-A-.4,Z+A+.4,E,R,tile);chimney(set,T,60.3,Z,0,1,E+1.6,E+3.7,1.7,1.2,'#c9c0ae',pale);
  for(const s of [-1,1]){
    const side=axes(52.6,Z+s*S_,s,0),front=axes(46.6,Z,0,1),rear=axes(58.6,Z,0,-1),flank=axes(62.6,Z+s*A,s,0),end=axes(66.4,Z,0,-1);
    for(const u of [-5.6,-4.7,-3.2,-1.55,1.55,3.2,4.7,5.6])prism(T,oblong(side,u-.32,u+.32,0,.16),F+.12,E-1.05,pale);
    for(const u of [-2.4,2.4])wallPanel(T,side(u+.42,0),side(u-.42,0),F+1.6,F+5.9,dark,.06);
    for(let u=-5.6;u<5.9;u+=.62)palmette(T,side,u,.38,E,.42);for(let u=6.7;u<12.4;u+=.62){palmette(T,front,s*u,.38,E,.42);palmette(T,rear,s*u,.38,E,.42)}
    for(let u=-3.4;u<3.8;u+=.62)palmette(T,flank,u*s,.38,E,.42);for(let u=.4;u<6;u+=.62)palmette(T,end,s*u,.38,E,.42);
  }
  // A low link, then the Caspersen Building in the same limestone under the same tiles. Its end on George Street is a blank wall with words.
  const link=rect(66.4,71.2,Z-4.8,Z+4.8);mass(link,5.4,{0:1,2:1},[1.3,2.6,1.3]);capRoof(set,link,F+5.35,'#b9b4a8');part(link,5.4);
  const back=rect(71.2,81,60.4,85.8),C=9.2;mass(back,C,{0:2,1:4},[1.5,3.4,1.6]);hippedRoof(set,70.8,81.4,60,86.2,F+C,2.5,tile);part(back,C+1.2);
  for(const [a,n] of [[axes(76.1,85.8,1,0),4.6],[axes(76.1,60.4,-1,0),4.6],[axes(81,73.1,0,-1),12.4],[axes(71.2,73.1,0,1),12.4]])for(let u=-n;u<=n+.1;u+=.62)palmette(T,a,u,.38,F+C,.42);
  const south=axes(76.1,85.8,1,0),panel=(u,U,y,Y,v,c)=>wallPanel(T,south(U,0),south(u,0),F+y,F+Y,c,v);
  for(const s of [-1,1])for(const u of [3.5,4.5])prism(T,oblong(south,s*u-.36,s*u+.36,0,.16),F+.12,F+C-1.05,pale);
  panel(-2.3,2.3,1.9,6.9,.1,shade);panel(-2.15,2.15,2.05,6.75,.14,pale);panel(-1.7,1.7,2.5,6.3,.17,shade);panel(-3.4,-1.9,-2.4,-.4,.1,pale);panel(-3.2,-2.1,-2.4,-.6,.14,dark);
  const words=group(campus,76.1,0,85.98,0);words.userData.base=F;sheetPlane(words,sheetFace(420,470,(c,w,h)=>{c.fillStyle='#ddd4c1';c.fillRect(0,0,w,h);c.fillStyle='#81786a';c.textAlign='center';c.font='46px Georgia,serif';['SPEAK','TO THE PAST','AND IT','SHALL TEACH','THEE'].forEach((t,i)=>c.fillText(t,w/2,108+i*72))}),0,4.4,0,3.3,3.7);
  const east=axes(81,73.4,0,-1);tread(T,oblong(east,-1.7,1.7,0,1.3),low,-1.9,pale);flight(T,east,-1.7,1.7,1.3,-1.9,elevation(83,73.4),{colors:['#beb6a6','#cfc7b6']});
  for(const [w,h,v,c] of [[1.25,3.5,.12,pale],[.92,3.05,.18,'#3d3029']])wallPanel(T,east(w,0),east(-w,0),-1.9,-1.9+h,c,v);wallPanel(T,east(.04,0),east(-.04,0),-1.9,.4,'#1f1a17',.2);wallPanel(T,east(.8,0),east(-.8,0),.5,1,'#33454f',.2);
  // ---------- The porch: a square pier on either side, and two fluted Ionic columns between them
  for(const s of [-1,1]){
    const u=(a,b)=>s<0?[-b,-a]:[a,b],q=oblong(f,...u(3.9,6.3),-6.6,1.9);mass(q,E-F,{});part(q,E-F);
    bar(...u(4,5.7),1.8,2.12,.12,7.3);bar(...u(3.9,5.8),1.8,2.24,.12,.5);for(const [a,b,o] of [[6.05,6.2,.06],[6.75,6.95,.1],[7.1,7.3,.16]])bar(...u(4-o,5.7+o),1.8,2.12+o,a,b);
    const c=s*2.35,[x,z]=f(c,1.35);lathe(T,x,z,[[.72,F],[.72,F+.16],[.62,F+.3]],14,[pale]);lathe(T,x,z,[[.55,F+.3],[.46,F+5.95]],24,['#e3dbcb','#b9b09d']);bar(c-.62,c+.62,.75,1.95,6.2,6.4);
    for(const e of [-1,1]){const w=(r,v,col)=>flatShape(T,f,Array.from({length:12},(_,i)=>[c+e*.52+r*cos(i*TAU/12),F+6.02+r*sin(i*TAU/12)]),v,col);w(.31,1.94,pale);w(.2,1.96,'#9d937f');w(.11,1.98,pale)}
    bar(c-.7,c+.7,.72,1.92,6,6.22);solidPart(oblong(f,c-.5,c+.5,.85,1.85),F-1,7.4);
    // Bronze lamps on stone blocks beside the steps.
    const post=oblong(f,...u(3.55,5.35),1.9,3.7);prism(T,post,low,F-.1,'#c5bcaa');moulding(T,post,F-.3,F-.1,.1,pale);solidPart(post,F-1.6,1.5);
    const [X,W]=f(s*4.45,2.85);lathe(T,X,W,[[.5,F-.1],[.42,F+.1],[.16,F+.45],[.12,F+.6],[.09,F+2.5],[.22,F+2.62],[.24,F+2.75],[.1,F+2.85]],8,[bronze,'#5c8073']);
    const lamp=group(campus,X,0,W);lamp.userData.base=F;ball(lamp,lampGlow,0,3.12,0,.32,.32,.32);solidPart(oblong(f,s*4.45-.3,s*4.45+.3,2.55,3.15),F-1,4.3);
  }
  // The wall behind, with bronze doors in a hooded frame and a lantern on a chain.
  const wall=oblong(f,-3.9,3.9,-6.6,0);hallWall(set,f(3.9,0),f(-3.9,0),low,F+6.6,'#bdb4a2',wallKinds.ashlar);part(wall,E-F);capRoof(set,oblong(f,-6.3,6.3,-6.6,1.9),E,'#8f8a80');
  bar(-1.75,1.75,0,.16,0,4.5);bar(-1.25,1.25,.1,.2,0,4.1,shade);bar(-1,1,.1,.24,0,3.9,'#35251c');for(const s of [-1,1]){bar(s*.5-.42,s*.5+.42,.2,.3,.1,2.75,'#5d3a27');for(const [y,Y] of [[.3,1],[1.2,2.55]])bar(s*.5-.28,s*.5+.28,.25,.33,y,Y,'#2f211a');bar(s*1.5-.14,s*1.5+.14,.1,.42,3.9,4.75)}
  bar(-.9,.9,.2,.28,2.95,3.75,'#33454f');bar(-2,2,.05,.6,4.75,4.98);for(let k=-3;k<4;k++)palmette(T,f,k*.5,.5,F+4.98,.42+.1*(3-abs(k)));
  const [lx,lz]=f(0,1.2);lathe(T,lx,lz,[[.05,F+3.55],[.2,F+3.65],[.2,F+4.3],[.03,F+4.6],[.02,F+6.4]],6,['#3b3a36','#d9c78f']);
  // The beam with the name, the ceiling under it and the gable over it.
  bar(-3.95,3.95,.1,2,6.4,8.1);flatFace(T,oblong(f,-3.95,3.95,0,2).reverse(),F+6.4,'#9d937f');bar(-6.3,6.3,1.8,2.02,7.32,8.1);bar(-5.85,5.85,1.7,2.3,8.1,8.5);solidPart(oblong(f,-3.95,3.95,0,2),F+6.4,2.1).underside=.01;
  const gable_=[[-5.9,0],[5.9,0],[0,2.35]],up=([u,y],k=0)=>[u,E+y+k],P=(u,v,y)=>{const [x,z]=f(u,v);return [x,y,z]};flatShape(T,f,gable_.map(a=>up(a)),2.02,'#c9c0ae');
  for(const s of [-1,1]){
    const a=s*6.2,q=(v,k)=>[a,v,k];skyTint.set(pale);
    const lo=E,face=p=>roofFace(T,s<0?p:[...p].reverse(),skyTint);
    face([P(a,2.45,lo),P(0,2.45,lo+2.2),P(0,2.45,lo+2.72),P(a,2.45,lo+.42)]);face([P(a,2,lo),P(0,2,lo+2.2),P(0,2.45,lo+2.2),P(a,2.45,lo)]);
    slopeFace(set,s<0?[P(a,2.45,lo+.42),P(0,2.45,lo+2.72),P(0,.2,lo+2.72),P(a,.2,lo+.42)]:[P(a,.2,lo+.42),P(0,.2,lo+2.72),P(0,2.45,lo+2.72),P(a,2.45,lo+.42)],'#8d978f',wallKinds.seam);
    slopeFace(set,s<0?[P(a,.2,lo+.42),P(0,.2,lo+2.72),P(0,-9,lo+2.72),P(a,-9,lo+.42)]:[P(a,-9,lo+.42),P(0,-9,lo+2.72),P(0,.2,lo+2.72),P(a,.2,lo+.42)],tile,wallKinds.roman);
    palmette(T,f,s*5.75,2.2,E+.5,.95,'#ddd4c1',true);for(const u of [6.35,6.75])palmette(T,f,s*u,2.1,E,.4);
    // Carved scrolls on either side of the shield.
    for(let k=0;k<4;k++){const r=.36-.06*k,c=s*(1+k*.72),y=E+.45+(3-k)*.09;for(const [m,v,col] of [[1,2.08,pale],[.62,2.1,'#a99f8b'],[.34,2.12,pale]])flatShape(T,f,Array.from({length:10},(_,i)=>[c+r*m*cos(i*TAU/10),y+r*m*sin(i*TAU/10)]),v,col)}
  }
  palmette(T,f,0,2.3,E+2.65,1.5,'#ddd4c1',true);
  const shield=k=>[[0,E+.15],[.5*k,E+.5],[.55*k,E+1.35],[-.55*k,E+1.35],[-.5*k,E+.5]];flatShape(T,f,shield(1.15).map(([u,y])=>[u,y+(y-E-.8)*.12]),2.09,'#a99f8b');flatShape(T,f,shield(1),2.13,pale);for(const [u,U,y,Y] of [[-.05,.05,.35,1.3],[-.48,.48,.82,.94]])bar(u,U,2.1,2.16,8.5+y,8.5+Y,shade);
  const sign=group(campus,37.45,0,Z,-PI/2);sign.userData.base=F;sheetPlane(sign,sheetFace(1024,72,(c,w,h)=>{c.fillStyle='#e0d8c8';c.fillRect(0,0,w,h);c.fillStyle='#6a6050';c.textAlign='center';c.font='46px Georgia,serif';c.fillText('JOHN · CARTER · BROWN · LIBRARY',w/2,52)}),0,7.2,0,7.6,.54);
  // ---------- The steps. The lawn falls to the south, so the lowest ones end against it on the north side.
  tread(T,oblong(f,-3.9,3.9,0,1.9),low,F,'#c5bcaa');tread(T,oblong(f,-3.55,3.55,1.9,2.7),low,F,'#c5bcaa');
  for(let i=1;i<10;i++){const v=2.7+(i-1)*.36,top=F-i*.16;let u=-3.55;while(u<3&&elevation(...f(u,v+.18))>top)u+=.1;if(u<3)tread(T,oblong(f,u,3.55,v,v+.36),low,top,i%2?'#cfc7b6':'#beb6a6')}
  for(const s of [-1,1]){const y=elevation(...f(s*2.9,5.2));handrail(T,f,s*2.9,2.4,F,2.7+(F-y)/.16*.36,y)}
  const r=penRandom(1904),green=surface(chunkAt(45,Z),'door');
  for(const s of [-1,1])for(let k=0;k<3;k++)bush(green,38.4-r()*.3,Z+s*(6.6+k*1.5),.65+r()*.2,.7+r()*.4,['#4d7038','#5d8240'][k%2],r);
  kept.push([35,Z,3.6]);
}

// ---------- The Orwig Music Library, in a brick mansion of 1910 on Hope Street
// Three storeys under a flat roof with green copper, a long iron balcony below the third, and a lower pavilion with a
// hipped roof on either side. `extra` of its look: the walls of the two main storeys are already there.
function orwigMusic({set,trimSet:T,wall,floor:F,look}){
  const f=axes(521.25,237.8,.9969,.0785),B=F+9.1,brick=look.c,stone='#d8d0bd',shade='#aaa392',iron='#46604f',copper='#8fb3a0',glass='#33434e',low=wall.base-2.4,name=wall.name;
  const bar=(u,U,v,V,lo,hi,c=stone)=>prism(T,oblong(f,u,U,v,V),lo,hi,c),at=q=>q.map(([u,v])=>f(u,v)),two=(l,n)=>({kind:'two',trim:'#cfc8b4',bay:l/n,count:n,w:1.25,h:2.3,sill:.75,floor:9,tone:0});
  // A scroll that carries a balcony.
  const scroll=(u,v,y)=>{bar(u-.2,u+.2,v,v+.8,y-.45,y);bar(u-.17,u+.17,v,v+.5,y-.95,y-.45);bar(u-.13,u+.13,v,v+.25,y-1.3,y-.95,shade)};
  const rail=(...q)=>libraryRail(T,q.map(([u,v,y])=>[...f(u,v),y]),{h:.95,gap:.2,open:true,color:iron});
  // A stone frame with an arch below and a window above, and a small balcony between them.
  const feature=(u,v,door)=>{
    bar(u-1.55,u+1.55,v,v+.1,F-(door?0:1.4),F+3.1);archPanel(T,f,u,v+.1,1.55,F+1,F+4.7,stone);
    archPanel(T,f,u,v+.16,1.05,F+(door?0:.7),F+4.1,door?'#48614d':'#cfc8b4');
    if(door){for(const s of [-1,1]){bar(u+s*.5-.4,u+s*.5+.4,v+.1,v+.24,F+.05,F+2.75,'#557159');bar(u+s*.5-.24,u+s*.5+.24,v+.2,v+.27,F+1.1,F+2.5,glass);bar(u+s*.5-.24,u+s*.5+.24,v+.2,v+.27,F+.25,F+.85,'#3c5341')}bar(u-1,u+1,v+.1,v+.3,F+2.75,F+2.95,'#3c5341');archPanel(T,f,u,v+.2,.8,F+3.05,F+3.9,glass);bar(u-.03,u+.03,v+.2,v+.26,F+3,F+3.9,'#48614d')}
    else{archPanel(T,f,u,v+.2,.92,F+.85,F+3.97,glass);for(const x of [-.31,.31])bar(u+x-.03,u+x+.03,v+.16,v+.25,F+.85,F+3.8,'#cfc8b4');for(const y of [1.9,2.95])bar(u-.92,u+.92,v+.16,v+.25,F+y,F+y+.08,'#cfc8b4')}
    for(const s of [-1,1])scroll(u+s*1.6,v+.1,F+4.75);bar(u-.14,u+.14,v+.1,v+.32,F+4.05,F+4.7);
    const q=oblong(f,u-2.05,u+2.05,v,v+1.1);bar(u-2.05,u+2.05,v,v+1.1,F+4.75,F+5);flatFace(T,[...q].reverse(),F+4.75,shade);solidPart(q,F+4.75,.25).underside=.01;
    rail([u-1.95,v+.05,F+5],[u-1.95,v+1,F+5],[u+1.95,v+1,F+5],[u+1.95,v+.05,F+5]);
    // Long and short stones up the sides of the window over it.
    for(let k=0;k<8;k++)bar(u-(k%2?1:1.25),u+(k%2?1:1.25),v,v+.08,F+5+k*.46,F+5.46+k*.46);
    bar(u-.72,u+.72,v+.08,v+.14,F+5.05,F+7.8,'#cfc8b4');for(const [x,X,y,Y] of [[-.6,-.05,5.1,6.9],[.05,.6,5.1,6.9],[-.6,-.05,7.05,7.68],[.05,.6,7.05,7.68]])bar(u+x,u+X,v+.1,v+.17,F+y,F+Y,glass);bar(u-.14,u+.14,v+.08,v+.24,F+7.8,F+8.55);
  };
  // ---------- The pavilions, a little taller than the two storeys between them
  const roof=(zone,y,pitch=.62)=>wingRoof(set,f,zone,y,pitch,{kind:'hip',color:'#6a6a6d',over:.75,foot:wall.base});
  for(const [u,U,v,V] of [[-13.6,-6.35,-10.45,3.1],[6.4,15.3,-12.2,3.55]]){
    const q=oblong(f,u,U,v,V),y=B+1.2,mid=(u+U)/2;eachEdge(q,(a,b)=>hallWall(set,a,b,B,y,brick,1));
    moulding(T,q,B-.3,B+.05,.06,stone);moulding(T,q,F-.12,F+.12,.1,stone);roof([u,U,v,V],y);moulding(T,q,y-.24,y-.02,.72,'#b9b2a0');brackets(T,q,y-.24,.95,.16,.24,.6,stone);
    feature(mid,V+.02);
    const [x,z]=f(mid,V-1.6),[X,Z]=f(mid,V);dormer(set,T,x,z,(X-x)/1.6,(Z-z)/1.6,y+1,{w:1.7,h:1.2,back:2,kind:'hip',wall:'#5a5a5e',roof:'#6a6a6d',win:'two',trim:'#cfc8b4'});
  }
  // The low wing to the west and the parts behind.
  const west=oblong(f,-23.1,-13.6,-10.4,2.3);eachEdge(west,(a,b,i)=>{if(i===1)return;const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,low,F,'#bdb7a8',4);hallWall(set,a,b,F,F+4.9,brick,1,two(l,3))});
  roof([-23.1,-13.6,-10.4,2.3],F+4.9,.5);moulding(T,west,F+4.62,F+4.86,.72,'#b9b2a0');solidPart(west,low,F+4.9-low).name=name;
  const plan=look.plan;for(const zone of [[-.7,14.7,-27.05,-14.3],[15.1,21.4,-10.9,-4.85]]){roof(zone,B);moulding(T,oblong(f,...zone),B-.26,B-.04,.7,'#b9b2a0')}
  capRoof(set,pairsOf(new Float32Array(plan)),B-.02,'#8d8a83');
  // ---------- The middle, with a bay that steps forward and a third storey behind the long balcony
  const bay=oblong(f,-2.3,2.3,-.5,.85),third=at([[-13.6,-15.95],[8,-15.95],[8,-12.2],[6.4,-12.2],[6.4,0],[2.3,0],[2.3,.85],[-2.3,.85],[-2.3,0],[-6.35,0],[-6.35,-10.45],[-13.6,-10.45]]),top=B+3.5;
  eachEdge(bay,(a,b)=>hallWall(set,a,b,low,B,brick,1));solidPart(bay,low,top-low).name=name;
  for(const s of [-1,1]){const a=f(s<0?-2.3:6.4,.06),b=f(s<0?-6.35:2.3,.06);for(const y of [0,4.6])hallWall(set,a,b,F+y,F+y+(y?4.5:4.6),brick,1,two(4.05,2));for(const k of [-1,1])for(const y of [3.05,7.65])bar(s*4.33+k*1.02-.13,s*4.33+k*1.02+.13,.06,.2,F+y,F+y+.6)}
  eachEdge(third,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,B,top,brick,1,l>3?{...two(l,l<5?(l>4.4?1:2):round(l/3.4)),h:1.9,w:1.15,sill:.35}:null)});
  capRoof(set,third,top,'#8d8a83');moulding(T,third,top-.55,top-.2,.16,stone);moulding(T,third,top-.2,top+.15,.55,copper);moulding(T,third,top+.15,top+.35,.3,'#7aa08c');brackets(T,third,top-.2,.7,.18,.2,.4,'#a9c2b2');
  const over=solidPoly(new Float32Array(third.flat()),top-wall.base,wall.base);over.name=name;
  feature(0,.87,true);
  const slab=[[-6.35,0],[-2.3,0],[-2.3,.85],[2.3,.85],[2.3,0],[6.4,0],[6.4,1.2],[3.3,1.2],[3.3,2],[-3.3,2],[-3.3,1.2],[-6.35,1.2]];
  for(const [u,U,v,V] of [[-6.35,-3.3,0,1.2],[-3.3,3.3,0,2],[3.3,6.4,0,1.2]]){bar(u,U,v,V,B-.32,B,'#cfc7b4');const q=oblong(f,u,U,v,V);flatFace(T,[...q].reverse(),B-.32,shade);solidPart(q,B-.32,.32).underside=.01}
  rail(...slab.slice(6).map(([u,v])=>[u,v-.1,B]));for(const u of [-6,-5.4,-3.6,3.6,5.4,6])scroll(u,.06,B-.32);for(const u of [-2.05,2.05])for(const k of [-.2,.2])scroll(u+k,.87,B-.32);
  for(const [u,v] of [[-9.6,-13.4],[3.4,-14.6]]){const [x,z]=f(u,v);chimney(set,T,x,z,.9969,.0785,top-.5,top+3.4,2,1,brick)}
  // ---------- The terrace before the door, and a broad flight whose sides curve outwards
  const D=3.1,floor_=F-.04;tread(T,oblong(f,-6.35,6.4,0,D),low+.6,floor_,'#cbc3b1');
  hallWall(set,f(6.4,D+.02),f(-6.35,D+.02),low+.6,floor_-.02,'#c6bfae',4);bar(-6.35,6.4,D-.1,D+.12,floor_-.18,floor_+.02);
  for(const s of [-1,1]){
    const a=s<0?[-6.3,-2.75]:[2.75,6.35];railings(T,[f(a[0],D-.1),f(a[1],D-.1)],floor_,.85,stone,.32,1.75);solidPart(oblong(f,...a,D-.24,D+.04),floor_-1.2,2.1);
    // The wall beside the steps.
    const curve=[[2.55,D-.1],[2.62,D+.65],[2.8,D+1.3],[3.15,D+1.85],[3.7,D+2.2]].map(([u,v])=>f(s*u,v)),h=[.95,.55,0,-.5,-.75];
    for(let i=0;i<4;i++)slopedWall(set,T,curve[i],curve[i+1],floor_+h[i],floor_+h[i+1],low+.6,{half:.24,color:'#c6bfae',kind:0,cap:'#ddd6c5'});
    const end=f(s*3.7,D+2.2);prism(T,oblong(axes(...end,.9969,.0785),-.32,.32,-.32,.32),low+.6,floor_-.6,stone);
  }
  const foot=elevation(...f(0,D+3)),n=Math.ceil((floor_-foot)/.16-.05),r=(floor_-foot)/n;
  for(let i=1;i<n;i++){const v=D+(i-1)*.36,w=2.35+max(0,min(v+.36-D,2.2)-.8)**2*.5;tread(T,oblong(f,-w,w,v,v+.36),foot-.5,floor_-i*r,i%2?'#cdc6b6':'#bfb8a8')}
  // Clipped cones and round bushes along the foot of the terrace.
  const green=surface(chunkAt(521,241),'door'),rand=penRandom(1910);
  for(const s of [-1,1]){
    const [x,z]=f(s*4.6,D+.95),y=elevation(x,z);lathe(T,x,z,[[.62,y-.1],[.74,y+.35],[.5,y+1.2],[.2,y+1.95],[.02,y+2.2]],9,['#3f5f38','#4a6c40']);
    for(const u of [5.6,8.2,9.6,12.4,13.8]){const [X,Z]=f(s*u,u<7?D+.8:4.6);bush(green,X,Z,.6+rand()*.2,.6+rand()*.25,['#4d7038','#5d8240','#6b8c49'][floor(rand()*3)],rand)}
  }
  kept.push([...f(0,5),4.2]);
}
