// Downtown and the river's west bank as photographs show them: the park of the former highway land with its pavilion and the
// pedestrian bridge. Coordinates were read from the state's aerial photographs of March 2026.

// ---------- The 195 District Park
// Everything between its lawns is one floor of concrete. `lawns` are those that the map lacks, `beds` are of bark.
const districtPark={name:'Providence Innovation District Park',
  lawns:[[-319.5,535,-316.5,533.5,-311.6,545,-308.8,557.3,-312.8,558.7,-317.3,545.5],[-333.8,474,-332.5,474,-323.5,500,-319.5,512,-316.8,524.5,-321.8,527.3,-325.5,512,-329,499]],
  beds:[[-388.9,574.6,-386.8,571.6,-380.6,570.5,-371.7,568.7,-362.2,566.9,-362.8,572.3,-368.2,574.3,-376.5,574,-380.3,576.4,-380,579.9,-374.1,585.9,-374.7,589.4,-378.2,589.4,-384.7,582.9,-388.3,578.2],
    [-301.9,616.3,-299.6,616.3,-297,617.8,-292.4,623.7,-291.6,626.3,-298.1,625.8,-302,623.5,-300.8,622.1,-302.7,619]],
  // How broad the walks are, by where they begin.
  widths:{'f-402.9,569.8':7,'f-323.2,533':3.9,'f-305.9,634.1':3.8,'f-321.8,660.2':5.2,'f-316.6,528.6':5.2},
  // Slender trees in the photographs that the map has not: [x, z, colour].
  trees:[[-371.7,589.4,1],[-364,590,5],[-371.6,590.9,2],[-358.7,602.3,4],[-353.9,606.6,1],[-349.2,606.6,5],[-344.3,609.2,2],[-326.4,565.4,3],[-322,575,1],[-318.1,588.8,5],[-316.5,601.3,2],[-317.4,610.5,1],[-364.6,567.2,4],[-304.9,580.2,2],[-377.9,572.6,5]]};
const inDistrictPark=(x,z)=>x>-449&&x<-283&&z>470&&(z>560||x>-405||x<-447+(z-538)*1.05);
// Trees of the map that stand on what has been paved since, and the map's guesses on open lawns.
const downtownFelled=(x,z)=>x>-364&&x<-353&&z>617&&z<628;
const guessedAway=(x,z)=>inDistrictPark(x,z)&&z>497||x>-602&&x<-506&&z>528&&z<606;
// Along the axis of the Court House, uphill from South Main Street, and across it.
const courtFrame=()=>{const l=hypot(45.7,19);return axes(-339.2,54.5,45.7/l,-19/l)};
function downtownGround(){
  layBrickFloors();
  const at=covers.findIndex(a=>a.name===districtPark.name);if(at<0)return;
  const [floor]=covers.splice(at,1),inside=a=>insidePolygon(floor.p,a.p[0],a.p[1])||insidePolygon(floor.p,a.p[8],a.p[9]);
  covers.push({k:'z',p:floor.p,holes:floor.holes,name:'',skin:'street',lift:.03,tint:slabTone});
  // The lawn before the pavilion ends in a curve, and the one behind it is a terrace of gravel now.
  for(let i=covers.length;i--;){
    const a=covers[i];if(a.k!=='g'||a.name||!inside(a))continue;
    if(abs(a.p[0]+448.3)<.2&&abs(a.p[1]-650.4)<.2||abs(a.p[0]+303.2)<.2&&abs(a.p[1]-616)<.2){covers.splice(i,1);continue}
    if(abs(a.p[0]+408.5)<.2&&abs(a.p[1]-576.7)<.2){
      const q=pairsOf(a.p),from=q.findIndex(([x])=>x>-358.5),to=q.findLastIndex(([x])=>x>-383);
      q.splice(from,to-from+1,[-358.2,618.4],[-357.7,621.4],[-358.9,625.6],[-362.4,630],[-368.3,632.9],[-380.1,638.8]);a.p=new Float32Array(q.flat());
    }
    a.lift=.042;
  }
  for(const p of districtPark.lawns)covers.push({k:'g',p:new Float32Array(p),holes:[],name:'',lift:.042});
  for(const p of districtPark.beds)covers.push({k:'z',p:new Float32Array(p),holes:[],name:'',skin:'street',lift:.054,tint:'#7b5244'});
  covers.push({k:'z',p:new Float32Array([-378.9,644.4,-377.6,641.4,-344.2,625.9,-338,627.3,-329.4,633.4,-329,644]),holes:[],name:'',skin:'street',lift:.052,tint:'#d9cdb6'});
  for(const w of walks){
    const k=wayKey(w.k,w.p);w.w=districtPark.widths[k]??w.w;
    // Behind the lawn, past the benches of the pavilion.
    if(k==='f-332,632.9'&&w.p.length>6){w.w=3;w.p=new Float32Array([-332,632.9,-338.5,626.6,-343.5,624.2,-356.5,629.3,-365.5,633.6,-380.5,640.7,-394,646,-409.1,648,-429.7,649,-450.8,648])}
  }
  // The court between Aloft and 225 Dyer Street: concrete, with a field of dark pavers.
  const court=covers.find(({k,p})=>k==='z'&&wayKey(k,p)==='z-469.3,557.5');
  if(court){Object.assign(court,{skin:'street',tint:slabTone});for(const [n,s] of [[564,585.7],[587.8,590.7]])covers.push({k:'z',p:new Float32Array([-487.6,n,-471.5,n,-471.6,s,-487.8,s]),holes:[],name:'',skin:'street',lift:.044,tint:'#8f8c89'})}
}
// The buses have lanes of dull red round Kennedy Plaza and down Dyer Street: [line, width, how far to its right].
const busRed='#a9695b',busLanes=[[[-462.7,522,-465.7,618,-466.4,640],2.4,0],[[-501,467,-493,475,-470,499,-466,503],2.4,3.3]];
// The trees of Kennedy Plaza and of the court by 225 Dyer Street are small and stand in rows, and those on the quay by the Market House are slender.
const plazaTree=(x,z)=>x>-725&&x<-640&&z>5&&z<105||x>-512&&x<-462&&z>552&&z<640||x>-472&&x<-430&&z>-14&&z<26;
// A tree that takes nothing from the shared random numbers.
function plantDowntown(open){
  const r=penRandom(195);
  for(const [x,z,color] of districtPark.trees){const size=.46+r()*.08;if(!open(x,z,.6))continue;trees.push({x,z,r:size*4.5});block(x,z,size*.7,size*.7,6*size).trunk=true;forest.push({x,z,size,color,kind:2,turn:r()*TAU,tint:.95+r()*.12})}
  const set=surface(chunkAt(-383,575),'door');for(const [x,z] of [[-387,573.5],[-385.6,575.2],[-386.4,577],[-385,578.6],[-383.6,571.8],[-378.6,583.4],[-376.4,587]])bush(set,x,z,.8,1,'#5d6f3a',r);
}

// ---------- Memorial Park, Market Square and the brick footbridges at College Street
// Both squares are one floor of brick with lawns let into it, and so are the walks along the river between them.
const townBrick=['f-423.7,53.9','f-429.5,55.5','f-450.7,61.1','f-443,27.7','f-436.6,24','f-431.9,33.2','w-439,35.3','w-457.7,43.8','w-396.6,15.5','f-427.2,44.3','w-458.8,60.1','w-390,29.3','w-354,109.6','w-334.9,157.7','f-486.2,-33.1','f-513.7,-84.6','f-530.1,-114.9','f-528.7,-112.5','w-521.9,-110.5','f-545.6,-148.3','w-538.2,-152.1','f-541.4,-136.3','f-528,-122.4','f-536.1,-138.6','f-532.9,-119.6'];
const brickFloors=[];
function layBrickFloors(){
  for(const name of ['Memorial Park','Market Square']){
    const floor=covers.find(a=>a.name===name);if(!floor)continue;brickFloors.push(floor.p);
    for(const a of covers)if(a.k==='g'&&a!==floor&&insidePolygon(floor.p,a.p.reduce((t,v,i)=>i&1?t:t+v,0)*2/a.p.length,a.p.reduce((t,v,i)=>i&1?t+v:t,0)*2/a.p.length))a.lift=.05;
    Object.assign(floor,{k:'z',lift:.022});
  }
  // From the park and from the Court House the pavement reaches to the kerbs of South Main Street.
  covers.push({k:'z',p:new Float32Array([-389.4,27.6,-385,26.4,-320.6,179.8,-325.1,180.5]),holes:[],name:'',lift:.02});
  const at=courtFrame();covers.push({k:'z',p:new Float32Array([at(-22.6,-41),at(-11.5,-41),at(-11.5,-34),at(-15,-34),at(-15,40),at(-22.6,40)].flat()),holes:[],name:'',skin:'street',lift:.03,tint:slabTone});
  // Round the monument lies a disc of pale stone, and another round the memorial to the Korean War.
  for(const [x,z,r,n] of [[-389,77,12.4,36],[-361,135.4,5.2,20]])covers.push({k:'z',p:new Float32Array(ringOf(x,z,r,n).flat()),holes:[],name:'',skin:'street',lift:.058,tint:'#d5ccbb'});
  // The pale sweep of low steps to its west.
  const arc=[];for(let i=0;i<=12;i++){const a=lerp(-3.25,-.9,i/12);arc.push(-389+sin(a)*20.6,77-cos(a)*20.6)}for(let i=12;i>=0;i--){const a=lerp(-3.25,-.9,i/12);arc.push(-389+sin(a)*16.6,77-cos(a)*16.6)}
  covers.push({k:'z',p:new Float32Array(arc),holes:[],name:'',skin:'street',lift:.05,tint:'#d5ccbb'});
}
const onBrickFloor=({k,p})=>k==='f'&&brickFloors.some(q=>insidePolygon(q,p[0],p[1])&&insidePolygon(q,p.at(-2),p.at(-1)));
// One piece of both sides of a footbridge: brick over a rim of stone that follows the arch.
function brickArch(at,d,s,t,low){
  for(const [edge,a,b] of [[d.right,s,t],[d.left,t,s]]){
    const p=at(a*d.l,edge),q=at(b*d.l,edge),f=low(edge,a,b),y=[f(0),f(1)],Y=[elevation(...p)+.05,elevation(...q)+.05],l=hypot(q[0]-p[0],q[1]-p[1]),u=a*d.l*(edge===d.right?1:-1),set=hallSurface(...p),rim=y.map(v=>min(v+.32,Y[0]-.1));
    hallFace(set,[[q[0],y[1],q[1],u+l,y[1]+50],[p[0],y[0],p[1],u,y[0]+50],[p[0],Y[0],p[1],u,Y[0]+50],[q[0],Y[1],q[1],u+l,Y[1]+50]],'#a4553f',wallKinds.brick);
    const nx=(q[1]-p[1])/l*.05,nz=-(q[0]-p[0])/l*.05;
    if(min(...y)>riverLevel-.5)for(const k of [1,-1]){skyTint.set('#cfc6b5');const g=[[q[0]+nx*k,y[1],q[1]+nz*k],[p[0]+nx*k,y[0],p[1]+nz*k],[p[0]+nx*k,rim[0],p[1]+nz*k],[q[0]+nx*k,rim[1],q[1]+nz*k]];roofFace(surface(chunkAt(...p),'roof').trim,g,skyTint)}
  }
}
// Piers of brick with caps of stone at the ends of the footbridges and in their middle, and an arch of iron over the way
// from the northern one to the Market House.
function brickBridges(){
  for(const i of [14,10]){
    const d=decks[i],at=axes(d.x,d.z,d.ux,d.uz),set=surface(chunkAt(d.x,d.z),'roof');
    const pier=(u,v,h)=>{const q=oblong(at,u-.42,u+.42,v-.42,v+.42),y=elevation(...at(u,v));eachEdge(q,(a,b)=>hallWall(hallSurface(d.x,d.z),a,b,y-.3,y+h,'#a4553f',wallKinds.brick,null));prism(set,widen(q,.1),y+h,y+h+.2,'#cbc4b6');solidPart(q,y-.3,h+.5)};
    const gate=i===14?d.l-.6:.6;
    for(const v of [d.left+.45,d.right-.45]){pier(d.l/2,v,1.3);pier(i===14?.6:d.l-.6,v,1.3);pier(gate,v,2.2)}
    const y=elevation(...at(gate,(d.left+d.right)/2)),w=d.right-d.left-.9,m=(d.left+d.right)/2,pt=(k,o)=>{const t=k/8,[x,z]=at(gate,d.left+.45+w*t);return [x,y+2.55+sin(t*PI)*.55+o,z]};skyTint.set('#23252a');
    for(let k=0;k<8;k++){roofFace(set.trim,[pt(k,0),pt(k+1,0),pt(k+1,.09),pt(k,.09)],skyTint);roofFace(set.trim,[pt(k,-.4),pt(k+1,-.4),pt(k+1,-.32),pt(k,-.32)],skyTint);const [x,h,z]=pt(k+.5,0),[X,,Z]=pt(k+.56,0);roofFace(set.trim,[[x,h-.35,z],[X,h-.35,Z],[X,h+.03,Z],[x,h+.03,z]],skyTint)}
  }
}

// ---------- Towers and corners of downtown, after aerial photographs of 2025 and 2026 and street photographs of 2024 and 2025
// 50 Kennedy Plaza steps in at its long glass sides, four storeys one after the other; its ends of granite stay flat, with an arched window at the top.
function kennedySteps(hall){
  const {set,trimSet,wall,name,look}=hall,f=plotOf(hall).at,stone=hall.color,L=29.7;let y=hall.reach-.2;
  for(const w of [15.1,11.7,8.3,5.9]){
    const q=oblong(f,-w,w,-L,L),top=y+4.4;
    eachEdge(q,(a,b)=>{const long=hypot(b[0]-a[0],b[1]-a[1])>50;hallWall(set,a,b,y,top,long?'#7f9aa1':stone,wallKinds.panel,w<8?null:{...paneOf(long?'curtain':'punched',4.4,long?3:3.6,long?'#b9a59d':hall.trim,look,long?undefined:look.pane.punched),count:long?20:round(w*2/3.6)},y)});
    moulding(trimSet,q,top-.1,top+.14,.08,'#c4a396');capRoof(set,q,top,'#b58a7c');skyWall(q,wall.base,top,name);y=top;
  }
  const [a,b]=hall.q,l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,m=[(a[0]+b[0])/2,(a[1]+b[1])/2],face=(u,v)=>[m[0]+ux*u+uz*v,m[1]+uz*u-ux*v];
  archPanel(trimSet,face,0,.5,3.6,y-13.6,y-6.9,'#5b4d4c');archPanel(trimSet,face,0,.56,3.2,y-13.3,y-6.9,'#7fa4b5');
  for(const u of [-1.6,0,1.6])wallPanel(trimSet,face(u+.07,.6),face(u-.07,.6),y-13.3,y-4.1-abs(u)*.25,'#5b4d4c',0);
  for(const h of [11,8.9,6.9])wallPanel(trimSet,face(3.15,.6),face(-3.15,.6),y-h,y-h+.14,'#5b4d4c',0);
}
// One Citizens Plaza: a low cone of green glass in a pale ring over each round corner, and a dark deck between them on a white roof.
function citizensDomes(hall){
  const {trimSet,reach:y}=hall;roofBox(hall,{w:15,d:12,h:3,c:'#985245',rc:'#5f6265'});
  for(const [x,z,r] of [[-602.9,-214.4,5.6],[-592.9,-179.3,7.4],[-630.5,-188,5.1]]){
    lathe(trimSet,x,z,[[r,y-.4],[r,y+1.3],[r-.5,y+1.3]],12,['#d8d4c8']);lathe(trimSet,x,z,[[r-.5,y+1.2],[1,y+2.9]],16,['#a9c4b8','#9ab7ab']);
    lathe(trimSet,x,z,[[1,y+2.8],[1,y+3.5],[.02,y+3.9]],8,['#e9e8e2']);
  }
}
// The corner of Angell and North Main Streets: orange brick between a ground storey and a top storey of cream, and a round tower under a rim of metal.
function cornerRotunda(hall){
  const {set,trimSet,floor:F,reach,wall,trim}=hall,x=-459.4,z=-207,r=3.6,q=ringOf(x,z,r,16),cream=trim,top=reach+1,edge=eachEdge;
  edge(q,(a,b,i)=>{
    const out=(a[1]+b[1])/2>z-1.5||(a[0]+b[0])/2<x-1;if(!out)return hallWall(set,a,b,reach-.5,top,cream,0,null);
    const w=i%2?null:{kind:'pair',trim:cream,bay:1.4,count:1,w:1.2,h:1.9,sill:.8,floor:3.3};
    hallWall(set,a,b,F-.9,F+3.6,cream,wallKinds.ashlar,i%2?null:{...w,kind:'one',h:2.4,sill:.5,floor:3.6},F);hallWall(set,a,b,F+3.6,F+13.5,hall.color,1,w,F+3.6);hallWall(set,a,b,F+13.5,top,cream,0,null);
  });
  for(const y of [3.6,6.9,10.2])lathe(trimSet,x,z,[[r+.1,F+y-.14],[r+.1,F+y+.14]],16,[cream]);
  capRoof(set,q,top,'#8a7a6c');
  // The rim: a drum of metal, and a flat hoop on fins that stand out from it.
  lathe(trimSet,x,z,[[r+.12,top-.5],[r+.2,top+.55],[r-.1,top+.55]],16,['#7f8789']);
  lathe(trimSet,x,z,[[r+.75,top+.8],[r+1.05,top+.95],[r+1.05,top+1.08],[r+.75,top+1.08]],16,['#a9b0b1']);
  for(let k=0;k<16;k++){const a=k/16*PI*2,c=cos(a),s=sin(a),at=axes(x+c*r,z+s*r,c,s);prism(trimSet,oblong(at,0,1,-.04,.04),top+.45,top+.85,'#8f9698')}
  skyWall(q,wall.base,top,'');
  // Black awnings over the shop.
  for(const a of [.35,1.45]){const c=cos(a),s=sin(a),at=axes(x+c*r,z+s*r,c,s);prism(trimSet,oblong(at,-.1,.75,-1.05,1.05),F+2.75,F+3.3,'#26282b')}
  // A dark flat roof, turned against the streets, over the middle.
  const o=[[-455.9,-220.2],[-449,-215.3],[-453.9,-207.6],[-461,-212.1]];edge(o,(a,b)=>hallWall(set,a,b,reach-.2,reach+2.5,cream,0,null));
  const lid=widen(o,.6);prism(trimSet,lid,reach+2.4,reach+2.65,'#46484b');skyWall(o,wall.base,reach+2.5,'');
}
const downtownLooks=[
  [-452,-214,()=>({f:4,H:[3.6,3.3,3.3,3.3],base:.1,w:'brick',ws:['ashlar'],cs:['#dccb9c','#b8693f','#b8693f','#dccb9c'],c:'#b8693f',t:'#dccb9c',win:['shop','pair','pair'],bay:3.6,roof:'flat',par:.2,cor:'none',belt:[1,2,3],beltColor:'#dccb9c',baseBand:0,rc:'#4b4c4e',cope:'#3f4245',door:null,extra:cornerRotunda})],
];

// ---------- The Michael S. Van Leesten Memorial Bridge, opened in 2019 on the granite piers of the old highway bridge
function leestenBridge(){
  const water=riverLevel,wood='#5b4a40',plank='#aba59b',grain='#a09a90',steel='#4d5256',granite='#c2ab86',seat='#8d8880',top=x=>-32.85+.5*(1-((x+228)/62)**2);
  const north=[[-291.5,626.4],[-280,625.5],[-268,625],[-257,625],[-244,625.6],[-228.2,626.8],[-214,629.2],[-201.8,632.1],[-185,636],[-168.3,640.7],[-160,643.6]],
    south=[[-291.5,635.3],[-280,633],[-268,631.5],[-257,630.7],[-244,630.2],[-224.9,630.5],[-212,632.8],[-200,635.6],[-187,640],[-168.3,649.2],[-161,653]];
  // The piers and their round ends, with the paler tops that the water never reaches.
  const piers=[[-273.6,601.8,-262.4,642],[-251.2,607.8,-240,647.5],[-228.8,613.4,-217.6,653.2],[-206.3,618.9,-195,658.7],[-183.8,624.6,-172.6,664.3]];
  const across=(line,x)=>{for(let i=0;i<line.length-1;i++)if(x<=line[i+1][0])return lerp(line[i][1],line[i+1][1],clamp((x-line[i][0])/(line[i+1][0]-line[i][0]),0,1));return line.at(-1)[1]};
  piers.forEach(([x,z,X,Z],n)=>{
    const l=hypot(X-x,Z-z),at=axes(x,z,(X-x)/l,(Z-z)/l),q=[];for(let i=0;i<=5;i++){const a=PI/2+i*PI/5;q.push(at(1.05+1.05*cos(a),-1.05*sin(a)*-1))}
    for(let i=0;i<=5;i++){const a=-PI/2+i*PI/5;q.push(at(l-1.05+1.05*cos(a),1.05*sin(a)))}
    const set=surface(chunkAt(x,min(z,mapSouth-1)),'roof');prism(set,q,water-.6,water+.95,'#a8875c');prism(set,widen(q,.06)??q,water+.95,water+1.2,granite);
    prism(set,oblong(at,.9,1.5,-.3,.3),water+1.2,water+1.75,'#8f9291');
    if(n>1)return;
    // Two legs of steel lean apart on each of the first piers.
    const mz=(across(north,x+6)+across(south,x+6))/2,u=(mz-z)/((Z-z)/l),y=top(x+6)-.75;skyTint.set(steel);
    for(const s of [-1,1])for(const e of [-1,1]){const [a,b]=at(u+e*.9,-.45),[c,d]=at(u+e*.9,.45),[A,B]=at(u+e*.9,s*2-.45),[C,D]=at(u+e*.9,s*2+.45);roofFace(set,e>0?[[c,water+1.2,d],[a,water+1.2,b],[A,y,B],[C,y,D]]:[[a,water+1.2,b],[c,water+1.2,d],[C,y,D],[A,y,B]],skyTint)}
    for(const s of [-1,1]){const p=(e,k,v)=>at(u+e*.9,k?s*2+v:v);for(const v of [-.45,.45]){const q=[[...p(-1,0,v)],[...p(1,0,v)],[...p(1,1,v)],[...p(-1,1,v)]].map(([a,b],i)=>[a,i<2?water+1.2:y,b]);roofFace(set,v>0?q:q.reverse(),skyTint)}}
  });
  const strip=(a,b,i,low)=>{
    const [p,q]=[a[i],a[i+1]],[r,s]=[b[i],b[i+1]],set=surface(chunkAt(p[0],min(p[1],mapSouth-1)),'roof'),y=low??top(p[0]),Y=low??top(q[0]),d=.85;
    const n=4;for(let k=0;k<n;k++){const f=(m,o,t)=>[lerp(m[0],o[0],t),lerp(m[1],o[1],t)],A=f(p,q,k/n),B=f(p,q,(k+1)/n),C=f(r,s,(k+1)/n),D=f(r,s,k/n),h=lerp(y,Y,k/n),H=lerp(y,Y,(k+1)/n);skyTint.set(k%2?plank:grain);roofFace(set,[[A[0],h,A[1]],[B[0],H,B[1]],[C[0],H,C[1]],[D[0],h,D[1]]],skyTint)}
    // Sides of dark wood that lean in towards the bottom.
    skyTint.set(wood);const m=t=>lerp(t[0],t[1],.12);
    const P=[[p[0],p[1]+.5],[q[0],q[1]+.5]],Q=[[r[0],r[1]-.5],[s[0],s[1]-.5]];
    roofFace(set,[[q[0],Y,q[1]],[p[0],y,p[1]],[P[0][0],y-d,P[0][1]],[P[1][0],Y-d,P[1][1]]],skyTint);roofFace(set,[[r[0],y,r[1]],[s[0],Y,s[1]],[Q[1][0],Y-d,Q[1][1]],[Q[0][0],y-d,Q[0][1]]],skyTint);
    skyTint.multiplyScalar(.7);roofFace(set,[[P[0][0],y-d,P[0][1]],[Q[0][0],y-d,Q[0][1]],[Q[1][0],Y-d,Q[1][1]],[P[1][0],Y-d,P[1][1]]],skyTint);
  };
  for(let i=0;i<north.length-1;i++)strip(north,south,i);
  // Posts that lean outwards, three cables and a broad rail of wood.
  const rail=(line,out,level)=>{for(let i=0;i<line.length-1;i++){
    const [p,q]=[line[i],line[i+1]],l=hypot(q[0]-p[0],q[1]-p[1]),at=axes(p[0],p[1],(q[0]-p[0])/l,(q[1]-p[1])/l),set=surface(chunkAt(p[0],min(p[1],mapSouth-1)),'roof').trim,n=max(1,round(l/2.6)),h=u=>level??lerp(top(p[0]),top(q[0]),u/l),o=out*.22;
    const bar=(v,y,w,t,c)=>{skyTint.set(c);const [a,b]=[at(0,v-w),at(l,v-w)],[d,e]=[at(0,v+w),at(l,v+w)],Y=h(0)+y,Z=h(l)+y;roofFace(set,[[a[0],Y,a[1]],[b[0],Z,b[1]],[e[0],Z,e[1]],[d[0],Y,d[1]]],skyTint);for(const [f,g] of [[a,b],[d,e]])roofFace(set,[[f[0],Y-t,f[1]],[g[0],Z-t,g[1]],[g[0],Z,g[1]],[f[0],Y,f[1]]],skyTint)};
    bar(o,1.12,.1,.08,'#c3bbae');for(const y of [.2,.5,.8])bar(o*y,y,.012,.03,steel);
    for(let k=0;k<n;k++){const u=k*l/n,[a,b]=at(u-.05,0),[c,d]=at(u+.05,0),[A,B]=at(u-.05,o),[C,D]=at(u+.05,o);skyTint.set(steel);roofFace(set,[[a,h(u),b],[c,h(u),d],[C,h(u)+1.08,D],[A,h(u)+1.08,B]],skyTint)}
  }};
  rail(north,-1);rail(south.slice(0,6),1);rail(south.slice(8),1);
  // A lower terrace lies along the south side of the eastern half, on a wall of wood, with a wall of concrete and broad
  // steps to sit on up to the bridge.
  const low=water+2.1,set=surface(chunkAt(-215,mapSouth-1),'roof'),q=[[-224.6,630.9],[-212,633],[-200,635.8],[-187,640.2],[-178.2,644.3],[-190,643.9],[-196.6,643.7],[-196.8,645.9],[-219.6,647.2]];
  prism(set,q,water+1.2,low,'#8a6d55',false);prism(set,widen(q,.12)??q,low-.35,low,plank);
  const wall=south.slice(5,8);for(let i=0;i<2;i++){const [p,s]=[wall[i],wall[i+1]],l=hypot(s[0]-p[0],s[1]-p[1]),at=axes(p[0],p[1],(s[0]-p[0])/l,(s[1]-p[1])/l);if(!i)prism(set,oblong(at,0,l,-.15,.2),low,top(p[0])+1.2,'#a4a6a3');else for(let k=0;k<3;k++)prism(set,oblong(at,0,l,.1+k*.8,.9+k*.8),low,top(p[0])-(k+1)*.36,seat)}
  rail([[-224.6,630.9],[-219.6,647.2],[-196.8,645.9],[-196.6,643.7],[-178.2,644.3]],1,low);
}
// Below the park the bank is no wall: rough blocks of stone slope into the water.
function riverRocks(){
  const r=penRandom(628),tones=['#b9a88c','#a8987e','#c7b799','#9b917f','#c2a77c'],n=riverOutline.length;
  for(let i=0;i<n;i+=2){
    const x=riverOutline[i],z=riverOutline[i+1],X=riverOutline[(i+2)%n],Z=riverOutline[(i+3)%n];
    if(max(x,X)>-270||min(x,X)<-345||max(z,Z)<531||min(z,Z)>634)continue;
    const l=hypot(X-x,Z-z),k=Math.ceil(l/1.35),ux=(X-x)/l,uz=(Z-z)/l,s=inRiver((x+X)/2-uz*.6,(z+Z)/2+ux*.6)?1:-1;
    for(let j=0;j<k;j++)for(let row=0;row<2;row++){
      const u=(j+.5+row*.5)*l/k,cx=x+ux*u-uz*s*(.35+row*1.15),cz=z+uz*u+ux*s*(.35+row*1.15);if(cz<531||cz>634)continue;
      const w=.62+r()*.3,h=(row?riverLevel+.32:elevation(cx,cz)-.25)+(r()-.5)*.25,t=r()*TAU,set=surface(chunkAt(cx,cz),'roof'),q=ringOf(cx,cz,w,5,t);taper(set,q,riverLevel-.5,h,.72+r()*.12,tones[floor(r()*5)]);
    }
  }
}

// ---------- The park's pavilion, opened in April 2026
function parkPavilion(){
  const g=max(...[[-372,638],[-357,636],[-346,637],[-344.5,628]].map(p=>elevation(...p)))+.05,set=hallSurface(-360,mapSouth-2),plain=surface(chunkAt(-360,mapSouth-2),'roof'),white='#f1efe9',rib='#ddd8cc',pane={kind:'curtain',trim:'#eceae3',bay:1.25,floor:3.7,w:1.25,h:3.7,sill:0,tone:0};
  const roof=[[-373.6,642.8],[-357.1,635.5],[-346.1,636.1],[-343.8,643.1],[-357.8,649.5],[-369.6,649.2]],walls=widen(roof,-.45),edge=[[-377.2,641.8],[-344.3,626.6],[-340.2,642.4],[-358.4,649.9],[-371.6,649.7]],eave=g+3.75;
  // Glass towards the river, ribbed panels round the back.
  eachEdge(walls,(a,b,i)=>{
    const at=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],l=hypot(b[0]-a[0],b[1]-a[1]),glass=(p,q)=>hallWall(set,p,q,g,eave,rib,0,{...pane,count:max(1,round(hypot(q[0]-p[0],q[1]-p[1])/1.25))},g),panel=(p,q)=>hallWall(set,p,q,g-.4,eave,rib,wallKinds.seam);
    if(i===1||i===2)glass(a,b);else if(i===0){panel(a,at(.62));panel(at(.62),at(.8));glass(at(.8),b);wallPanel(plain,at(.64),at(.78),g+1.05,g+2.7,'#33434f',.05)}else if(i===3){glass(a,at(.62));panel(at(.62),b)}else panel(a,b);
  });
  prism(plain,roof,eave,eave+.55,white);const green=widen(roof,-.5);
  // Low plants on a roof that rises towards the river, and the plant in a well at its other end.
  {const [w,n,e,s,t,v]=green,Y=eave+.6,U=eave+1.15;skyTint.set('#a39a45');roofFace(plain,[[w[0],Y,w[1]],[n[0],U,n[1]],[t[0],U,t[1]],[v[0],Y,v[1]]],skyTint);skyTint.set('#aea34b');roofFace(plain,[[n[0],U,n[1]],[e[0],U-.2,e[1]],[s[0],U-.2,s[1]],[t[0],U,t[1]]],skyTint)}
  prism(plain,[[-370.4,643.2],[-357.8,637.6],[-356.6,642],[-368.2,647]],eave+.4,eave+.95,'#c9c8c4');prism(plain,[[-366,643.2],[-362.6,641.7],[-361.8,643.6],[-365.2,645.1]],eave+.9,eave+1.8,'#b7bbbb');
  // The canopy: a frame of white steel with open slats, on slim round posts.
  const inner=roof,beam=(p,q,w,y,Y)=>{const l=hypot(q[0]-p[0],q[1]-p[1]);prism(plain,oblong(axes(p[0],p[1],(q[0]-p[0])/l,(q[1]-p[1])/l),0,l,-w,w),y,Y,white)};
  eachEdge(edge,(a,b)=>beam(a,b,.11,eave+.1,eave+.5));
  const cut=(p,d,q)=>{let best=null;eachEdge(q,(a,b)=>{const ex=b[0]-a[0],ez=b[1]-a[1],k=d[0]*ez-d[1]*ex;if(abs(k)<1e-6)return;const t=((a[0]-p[0])*ez-(a[1]-p[1])*ex)/k,s=((a[0]-p[0])*d[1]-(a[1]-p[1])*d[0])/k;if(t>.05&&s>=0&&s<=1&&(best===null||t<best))best=t});return best};
  const [a,b]=edge,l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,down=[.273,.962];
  for(let u=.8;u<l-.2;u+=1.15){
    const p=[a[0]+ux*u,a[1]+uz*u],t=cut(p,down,inner),e=cut(p,down,edge),far=min(t??1e9,e??1e9);if(far<.4||far>40)continue;beam(p,[p[0]+down[0]*far,p[1]+down[1]*far],.05,eave+.2,eave+.36);
  }
  const post=(p,q,n)=>{for(let i=0;i<n;i++){const t=(i+.5)/n;lathe(plain,lerp(p[0],q[0],t),lerp(p[1],q[1],t),[[.13,g-.4],[.13,eave+.1]],7,[white])}};
  post([-375.6,642.2],[-345.2,628.2],6);post([-345,630],[-341.6,641.8],3);
  // Benches of wood, and planters of bright yellow round the terrace.
  const bench=(x,z)=>{const at=axes(x,z,ux,uz),y=g-.03;prism(plain,oblong(at,-1.15,1.15,-.3,.3),y+.32,y+.46,'#8f5f43');for(const s of [-1,1])prism(plain,oblong(at,s*.95-.08,s*.95+.08,-.26,.26),y-.3,y+.32,'#6f4a36')};
  for(const [x,z] of [[-375.1,639.2],[-367,635.6],[-356.3,630.4],[-351,627.9]])bench(x,z);
  const r=penRandom(2026),planter=(x,z,t)=>{const at=axes(x,z,cos(t),sin(t)),y=elevation(x,min(z,mapSouth-1));prism(plain,[at(-.5,-.42),at(.5,-.42),at(.8,-.2),at(.8,.2),at(.5,.42),at(-.5,.42),at(-.8,.2),at(-.8,-.2)],y-.2,y+.68,'#f2b11f');bush(plain,x,z,.62,1.5,'#6f8a45',r,3)};
  for(const [x,z,t] of [[-339.4,627.2,.3],[-335.2,629,.5],[-331.6,631.8,.8],[-330,635.4,1.2],[-342.6,625.4,.4]])planter(x,z,t);
  // Tables under the canopy.
  for(const [x,z] of [[-343.6,630.2],[-342.6,633.4],[-341.9,637.2],[-338.2,631.2],[-336.6,635]]){lathe(plain,x,z,[[.05,g-.3],[.05,g+.72],[.5,g+.72],[.5,g+.77],[.02,g+.78]],7,['#9a6a45']);for(const s of [0,2.1,4.2]){const X=x+cos(s)*.85,Z=z+sin(s)*.85;prism(plain,oblong(axes(X,Z,cos(s),sin(s)),-.2,.2,-.2,.2),g+.4,g+.46,'#b9bdbf');prism(plain,oblong(axes(X+cos(s)*.2,Z+sin(s)*.2,cos(s),sin(s)),-.02,.02,-.2,.2),g+.46,g+.85,'#b9bdbf',false)}}
}
function raiseDowntown(){brickBridges();leestenBridge();riverRocks();parkPavilion()}
