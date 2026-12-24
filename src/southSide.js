// The halls south of the greens, after photographs and the outlines of their roofs seen from the air: Barbour Hall, the
// Graduate Center, Danoff and Chen Family Halls, Dyer House, Kassar House with Gould Laboratory behind it, and Perkins
// Hall. Like showpieces.js, everything stands on a hall that halls.js has just raised. Metres and map places.
const southBrick='#8a4436',southConcrete='#cdc6b8',southIron='#2f2d2e',southGreen='#38554a';
// Windows that only these halls have, on free squares of the shared art. T paints trim, G glass, D is dark; `bare` is wall.
function southArt(name,size,draw){
  const i=windowKinds.push(name)-1,c=windowArt.image.getContext('2d'),paint=(r,g)=>(x,y,w,h,k=1)=>{c.fillStyle='rgb('+round(r*k*255)+','+round(g*k*255)+',255)';c.fillRect(x,y,w,h)};
  windowCell[name]=i;paneSizes[name]=size;
  c.save();c.setTransform(1.28,0,0,1.28,i%8*128,(7-floor(i/8))*128);c.beginPath();c.rect(0,0,100,100);c.clip();draw(paint(1,0),paint(0,1),paint(0,0));c.restore();windowArt.needsUpdate=true;
}
// Four casements side by side, small panes in the outer two.
southArt('case',[2.3,1.95,.9],(T,G)=>{T(0,0,100,100);for(let i=0;i<4;i++){const x=4+i*24;G(x,6,20,88,i%3?1:.9);if(i%3===0)for(const y of [27,49,71])T(x,y,20,3)}});
// A bay of the Graduate Center from post to post: a dark slot over a precast panel with a slit, a vent and a square window.
for(const [name,m] of [['bayLeft',x=>x],['bayRight',(x,w)=>100-x-w]])southArt(name,[99,99,0],(T,G,D)=>{
  const at=(f,x,y,w,h,k)=>f(m(x,w),y,w,h,k);at(D,4,3,92,5);at(T,4,9,92,1.6,.5);
  at(T,8,24,13,46,.8);at(G,10,27,9,40,.8);at(D,26,15,22,57);at(T,28,24,18,46,.7);at(G,30.5,27,13,40,.7);at(T,51,24,43,46,.9);at(G,54,27.5,37,39);
});
// A tall window over a ribbed panel, left or right of the middle of its bay.
for(const [name,x] of [['tallLeft',12],['tallRight',46]])southArt(name,[99,99,0],(T,G)=>{T(x,12,42,76,.4);G(x+4.5,17,33,48);T(x+4,68,34,17,.7);for(let i=0;i<9;i++)T(x+4.5+i*3.8,68,2.2,17)});
// One wide sheet of glass with a post in it.
southArt('sheet',[99,99,0],(T,G)=>{T(0,0,100,100);G(2,3,31,94);G(35,3,63,94)});

// ---------- Shared parts
const southSpot=(x,z,nx,nz,l=2.5)=>({x,z,nx,nz,ux:-nz,uz:nx,l,mid:0});
const flipped=(set,q,y,color)=>{skyTint.set(color);roofFace(set,[...q].reverse().map(([x,z])=>[x,y,z]),skyTint)};
// The upper storeys over a doorway that is cut into the ground floor: `q` clockwise, the edges `outer` can be seen.
function southOver(hall,q,outer,from,wins,bay,soffit='#4a4442'){
  const {set,trimSet,levels,reach,look,color,name,trim}=hall,low=levels[from]-.1;
  for(const k of outer){
    const a=q[k],b=q[(k+1)%q.length],l=hypot(b[0]-a[0],b[1]-a[1]);
    for(let i=from;i<levels.length-1;i++){const h=levels[i+1]-levels[i],w=wins?.[i],n=max(1,round(l/bay));hallWall(set,a,b,i===from?low:levels[i],levels[i+1],color,hall.kind,w&&l>2.4?{...paneOf(w,h,l/n,look.wt||trim,look,look.pane?.[w]),count:n}:null,levels[i])}
    hallWall(set,a,b,levels.at(-1),reach,look.parColor||color,hall.kind,null);
    const f=edgeFrame(a,b);prism(trimSet,oblong(f.at,-.05,l+.05,-.3,.09),reach-.05,reach+.1,look.cope||trim);
  }
  flipped(trimSet,q,low,soffit);capRoof(set,q,reach-.13,look.rc);skyWall(q,low,reach,name).underside=.01;
}
// A parapet that climbs along the wall from a to b, from ha to hb over the roof's edge.
function southFold({set,trimSet,reach,color,kind,look},a,b,ha,hb){
  const {l,at}=edgeFrame(a,b),y=reach-.1,face=(p,q,h,k)=>hallFace(set,[[q[0],y,q[1],l,0],[p[0],y,p[1],0,0],[p[0],y+h,p[1],0,h],[q[0],y+k,q[1],l,k]],color,kind);
  face(at(0,.02),at(l,.02),ha,hb);face(at(l,-.32),at(0,-.32),hb,ha);
  const P=(u,v,h)=>{const [x,z]=at(u,v);return [x,y+h,z]};skyTint.set(look.cope);
  roofFace(trimSet,[P(0,.1,ha),P(l,.1,hb),P(l,-.36,hb),P(0,-.36,ha)],skyTint);roofFace(trimSet,[P(0,.1,ha-.14),P(l,.1,hb-.14),P(l,.1,hb),P(0,.1,ha)],skyTint);
  for(const [u,h] of [[0,ha],[l,hb]]){skyTint.set(color);roofFace(trimSet,[P(u,.02,0),P(u,-.32,0),P(u,-.32,h),P(u,.02,h)],skyTint)}
}
// A window or a stretch of glass on the wall from a to b, from u0 to u1 along it.
function southPane({set,color,kind},[a,b],u0,u1,low,high,win,trim,{n=1,v=.05,c=color,mat=kind,h=high-low,sill=0,w}={}){
  const {at}=edgeFrame(a,b),bay=(u1-u0)/n;hallWall(set,at(u0,v),at(u1,v),low,high,c,mat,{kind:win,trim,bay,count:n,w:w??bay,h,sill,floor:high-low,tone:0},low);
}
// A low arch flat on a wall: straight up to `low`, then `rise` more in the middle.
function southArch(set,at,u,half,floor,low,rise,out,color){
  const p=[[-half,floor],[half,floor],[half,low]];for(let i=1;i<8;i++)p.push([half*cos(i*PI/8),low+rise*sin(i*PI/8)]);p.push([-half,low]);
  skyTint.set(color);roofFace(set,p.map(([a,y])=>{const [x,z]=at(u+a,out);return [x,y,z]}),skyTint);
}
// A plain door at the back, level with the ground.
function southDoor(hall,a,b,u){
  const f=edgeFrame(a,b),y=max(elevation(...f.at(u,.1)),elevation(...f.at(u,1)));raisePorch(hall.set,hall.trimSet,{...southSpot(...f.at(u,0),f.nx,f.nz,f.l),y,floor:y},{kind:'glass',w:2,h:2.5,d:1.1,color:southIron});kept.push([...f.at(u,2),2]);
}
for(const name of ['Graduate Center C','Graduate Center D','William and Ami Danoff Hall','Chen Family Hall','Dyer'])ownEntrance.add(name); // Made here, not by halls.js.
const same=([x,z],X,Z)=>abs(x-X)<.06&&abs(z-Z)<.06;

// ---------- Barbour Hall: apartments of 1968 round a court, in a grid of white concrete, beside the hall of 1904
const barbourPlan=[382.9,280.8,410.5,280.8,410.5,281.7,415.4,281.7,415.4,290.2,397.6,290.2,397.6,305.2,423.6,305.2,423.6,315.7,383,315.7];
const barbourLook={plan:barbourPlan,f:4,H:3,base:.1,c:southBrick,t:southGreen,win:['curtain','case','case'],pane:{case:{w:2.36,h:1.95,sill:.92},curtain:{w:99,h:2.7,sill:0}},bay:2.76,
  roof:'flat',par:.95,parColor:southConcrete,cope:'#ddd7ca',rc:'#59565a',cor:'',baseBand:0,baseColor:'#8d8a82',
  spot:southSpot(412.95,281.7,0,-1,4.9),side:({a})=>same(a,410.5,281.7)?{win:null}:null,extra:barbourHall,door:{kind:'glass',w:3.8,h:2.75,color:southGreen,canopy:false}};
function barbourHall(hall){
  const {q,trimSet,levels,floor,top,look}=hall,link=q.findIndex(a=>same(a,410.5,281.7));
  // The grid: posts from the ground to the top and a beam under every row of windows.
  eachEdge(q,(a,b,k)=>{
    const f=edgeFrame(a,b),n=max(1,round(f.l/look.bay));if(f.l<2.4||k===link||same(a,410.5,280.8)||same(a,415.4,281.7))return;
    for(let i=0;i<=n;i++){const u=clamp(i*f.l/n,.19,f.l-.19),[x,z]=f.at(u,.3);prism(trimSet,oblong(f.at,u-.19,u+.19,-.02,.2),min(floor,elevation(x,z))-.4,top+.05,southConcrete,false)}
    for(const y of levels.slice(1))prism(trimSet,oblong(f.at,0,f.l,-.02,.13),y-.2,y+.2,southConcrete);
  });
  // Glass over the door between the two halls.
  southPane(hall,[q[link],q[link+1]],.15,4.75,floor-.1,floor+2.95,'curtain',southGreen,{n:3});
  trellis(trimSet,[[398,290.4],[415,290.4]],1.9,levels[1]-.3);
  barbourOld(hall);
}
// White beams on posts along a wall that faces south.
function trellis(set,[[x,z],[X]],d,y){
  const white='#e8e4da',at=axes(x,z),l=X-x,n=round(l/2.8);prism(set,oblong(at,0,l,d-.1,d),y,y+.18,white);
  for(let i=0;i<=n;i++){const u=clamp(i*l/n,.08,l-.08),[px,pz]=at(u,d-.05);prism(set,oblong(at,u-.06,u+.06,0,d+.3),y+.18,y+.32,white);prism(set,oblong(at,u-.07,u+.07,d-.12,d+.02),elevation(px,pz)-.3,y,white,false);solidPart(ringOf(px,pz,.14,4),elevation(px,pz)-.3,2.6)}
}
// Clarence Barbour's hall: dark brick with bands at the corners, white stone round the lower windows, green eaves, and a
// slope of red tiles between two parapets in front of a flat roof.
function barbourOld(hall){
  const {set,trimSet,wall,name,floor}=hall,c='#7f3d31',L=415.4,R=426.8,N=282.9,S=307.3,H=3.3,eave=floor+3*H,q=[[L,N],[R,N],[R,S],[L,S]],low=min(...q.map(p=>elevation(...p)))-.6,stone='#e5dfd0';
  const panes=(a,b,u0,u1,w,win='case',n=1,skip=0)=>{const f=edgeFrame(a,b);for(let i=0;i<3;i++)hallWall(set,f.at(u0,0),f.at(u1,0),floor+i*H,floor+(i+1)*H,c,1,win&&i>=skip?{kind:win,trim:southGreen,bay:(u1-u0)/n,count:n,w,h:2,sill:.8,floor:H,tone:0}:null,floor+i*H)};
  eachEdge(q,(a,b,k)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,low,floor,c,1);
    if(k)return panes(a,b,0,l,2.1,'case',round(l/4.1),k===3?1:0);
    for(const [u,U,w,win] of [[0,2.1,.8,'one'],[2.1,5.7,2.4],[5.7,9.3,2.4],[9.3,l,.8,'one']])panes(a,b,u,U,w,win);
  });
  moulding(trimSet,q,floor-.3,floor+.02,.07,stone);
  // Every other course stands out at the corners of the front.
  const front=edgeFrame(q[0],q[1]),east=edgeFrame(q[1],q[2]);
  for(let y=floor+.2;y<eave-.7;y+=.42)for(const [f,u,U] of [[front,0,.5],[front,front.l-.5,front.l],[east,0,1.1]])wallPanel(trimSet,f.at(u,0),f.at(U,0),y,y+.2,'#6a3026',.05);
  const box=(u,U,v,V,y,Y,k)=>prism(trimSet,oblong(front.at,u,U,-V,-v).map(([x,z])=>[x,z]),y,Y,k);
  // Stone frames round the two lower windows, joined by a band.
  for(const m of [3.9,7.5]){for(const s of [-1,1])box(m+s*1.5-.27,m+s*1.5+.27,-.1,.02,floor,floor+3.05,stone);box(m-1.23,m+1.23,-.1,.02,floor+2.78,floor+3.05,stone)}
  box(5.13,6.27,-.09,.02,floor+2.4,floor+2.68,stone);
  // Roof. The eaves stand far out over the front.
  capRoof(set,q,eave+.05,'#a9a69c');moulding(trimSet,[[L,N+4.4],[R,N+4.4],[R,S],[L,S]],eave-.1,eave+.55,.05,'#6a3026');
  const back=4.3,rise=3.1,P=(u,v,y)=>{const [x,z]=front.at(u,-v);return [x,y,z]},l=front.l,tile='#b3523c',copper='#7fa793';
  slopeFace(set,[P(-.9,-1.15,eave-.35),P(l+.9,-1.15,eave-.35),P(l+.9,.02,eave+.5),P(-.9,.02,eave+.5)],tile);
  slopeFace(set,[P(0,0,eave+.49),P(l,0,eave+.49),P(l,back,eave+rise+.5),P(0,back,eave+rise+.5)],tile);
  hallWall(set,front.at(l,-back),front.at(0,-back),eave,eave+rise+.5,c,1);
  box(-.95,l+.95,-1.22,-1.08,eave-.6,eave-.32,copper);for(const u of [-.92,l+.92])box(u-.05,u+.05,-1.15,.05,eave-.6,eave-.32,copper);
  skyTint.set('#5c3a30');roofFace(trimSet,[P(-.95,.02,eave-.58),P(l+.95,.02,eave-.58),P(l+.95,-1.2,eave-.58),P(-.95,-1.2,eave-.58)],skyTint);
  for(let u=.5;u<l;u+=1.5)box(u,u+.12,-1,.02,eave-.8,eave-.58,'#3b2c28');
  // The parapets: a stub over the eaves, a rake and a taller stub behind.
  for(const u of [0,l-.42]){
    const w=.42,step=(v,V,Y)=>{box(u,u+w,v,V,eave,Y,c);box(u-.07,u+w+.07,v-.07,V+.07,Y,Y+.16,stone)};
    step(.1,1.25,eave+1.55);step(back-.3,back+.75,eave+rise+1.7);
    for(const k of [u,u+w]){skyTint.set(c);roofFace(trimSet,[P(k,1.25,eave),P(k,back-.3,eave),P(k,back-.3,eave+rise+.95),P(k,1.25,eave+1.35)],skyTint)}
    skyTint.set(stone);roofFace(trimSet,[P(u-.05,1.25,eave+1.4),P(u+w+.05,1.25,eave+1.4),P(u+w+.05,back-.3,eave+rise+1),P(u-.05,back-.3,eave+rise+1)],skyTint);
  }
  skyWall(q,wall.base,eave+.05,name);skyWall([[L,N],[R,N],[R,N+back],[L,N+back]],wall.base,eave+rise*.6,name);
}

// ---------- The Graduate Center, Shepley, Bulfinch, Richardson and Abbott, 1968
// Bays of precast concrete stand between brick piers; the ends of the four arms are blank brick. `deck` is the height of the
// terrace that the doors open on.
const gradDeck=()=>elevation(152,330)+.05;
const gradSide=({l,nx,nz,i,hall:{q}})=>{
  const n=q.length,long=k=>{const a=q[(i+k+n)%n],b=q[(i+k+1+n)%n];return hypot(b[0]-a[0],b[1]-a[1])},pier=l<2.35||l>3.4||long(-1)>3.8||long(1)>1.9&&long(1)<2.35&&long(2)>3.5||long(-1)>1.9&&long(-1)<2.35&&long(-2)>3.5;
  return pier?{w:'brick',c:southBrick,win:null,crown:southBrick}:{win:nx+nz>0?'bayLeft':'bayRight'};
};
const gradHouse=(spot,own={})=>()=>({f:5,H:2.95,floorAt:gradDeck(),base:.1,w:'concrete',c:'#c5bfb2',t:'#4d4a48',win:'bayLeft',bay:9,roof:'flat',par:.85,cor:'',baseBand:0,baseColor:'#7d4034',baseWall:'brick',rc:'#d9d7d0',cope:'#8f9190',side:gradSide,spot,extra:()=>{},door:{kind:'glass',w:2.1,h:2.6,color:southIron,d:1.2},...own});
// The doors of the two towers by Thayer Street: one on the bridge from the terrace and one below it, on the ground.
function gradDoors(hall,x,z,nz){
  const y=gradDeck(),o={kind:'glass',w:2.1,h:2.6,color:southIron,d:1};raisePorch(hall.set,hall.trimSet,{...southSpot(x,z,0,nz),y,floor:y},o);
  const s=southSpot(x,z,0,nz);s.y=s.floor=max(elevation(x,z+nz*.1),elevation(x,z+nz));raisePorch(hall.set,hall.trimSet,s,{...o,canopy:false});hall.porch=s;kept.push([x,z+nz*2,2]);
}
const gradHalls={a:gradHouse(southSpot(154.45,351.1,0,-1)),b:gradHouse(southSpot(154.85,310.4,0,1)),
  c:gradHouse(southSpot(209.55,350.3,0,-1),{extra:h=>gradDoors(h,209.2,350.3,-1)}),d:gradHouse(southSpot(209.55,307.9,0,1),{extra:h=>{gradDoors(h,209.2,307.9,1);southDoor(h,[205,293.9],[207.6,293.9],1.3)}})};
// The house in the middle: a deep entrance on either side under a band of concrete, slits in brick over it.
const hubPlan=[170.1,310.6,193.8,310.8,193.9,322,191,322,191,339,194.1,339,194.2,348.7,170.1,348.7,170.1,339,173.1,339,173.1,322,170.1,322];
const gradHubLook=()=>({plan:hubPlan,f:3,H:[gradDeck()+12.86,3.35,4.75],base:.1,floorAt:-12.86,c:southBrick,t:southIron,win:['curtain','none','slit'],pane:{slit:{w:.78,h:3.35,sill:1.25}},bay:1.9,cs:[southBrick,'#b3a48c'],ws:['brick','panel','brick'],
  roof:'flat',par:1.6,parColor:southConcrete,cope:'#a7a59e',cor:'',baseBand:0,rc:'#4b494e',side:({l,nx})=>abs(nx)>.7?{win:[null,null,l>5?'slit':null]}:l<5?{win:null}:{win:['curtain','slit','slit'],w:'brick',c:southBrick},
  spot:southSpot(181.95,310.7,0,-1,23.7),extra:gradHub,door:{kind:'glass',w:4,color:southIron}});
function gradHub(hall){
  gradTerrace(hall);
  const {set,trimSet,levels,reach}=hall,band=levels[2],deck=gradDeck();
  for(const [o,inner,a,b,y,sign] of [[[[191,322],[193.95,322],[194.1,339],[191,339]],1,[191,322],[191,339],deck,true],[[[170.1,322],[173.1,322],[173.1,339],[170.1,339]],3,[173.1,339],[173.1,322],max(elevation(170.5,330.4),elevation(172.8,330.4))]]){
    southOver(hall,o,[inner],2,[0,0,'slit'],1.9,'#8d877a');
    // Doors and glass in the shade, between posts of concrete.
    const f=edgeFrame(a,b),Y=band-.1;southPane(hall,[a,b],1.2,f.l-1.2,y-.4,Y,'curtain',southIron,{n:7,v:.04});
    for(const u of [4.6,7.1,9.9,12.4])prism(trimSet,oblong(f.at,u-.16,u+.16,0,.32),y-.4,Y,'#b9b2a4',false);
    for(const u of [5.85,11.15])southPane(hall,[a,b],u-1.05,u+1.05,y,y+2.55,'doors','#4c4542',{v:.12});
    if(sign)wallLetters(f.at,8.5,y+1.95,'THE BEAR’S LAIR',2.2,.34,'#d9d5cc','#26333a',.14,'Arial,sans-serif');
    kept.push([...f.at(8.5,4),4.4]);
  }
  // The floor of the entrance on the terrace, in layers that Bruno can stand on.
  const slab=[[190.9,322],[194.25,322],[194.25,339],[190.9,339]],foot=-14.2;prism(trimSet,slab,deck-.3,deck,'#bdb4a5');for(let i=0;i<4;i++)solidPart(slab,foot+(deck-foot)*i/4,(deck-foot)/4);
  hallWall(set,slab[1],slab[2],foot,deck-.3,southBrick,1);
  for(const [a,b] of [[322.1,324.6],[336.3,338.9]]){railings(trimSet,[[194.1,a],[194.1,b]],deck,.95,'#54504b',.5,3);solidPart([[194,a],[194.2,a],[194.2,b],[194,b]],deck,.95).underside=.01}
  drape([168.4,322.8,173.1,322.8,173.1,338.2,168.4,338.2],'street','#c3b8a4',.04);
  // The band over the doors runs all the way round.
  moulding(trimSet,[[170.1,310.6],[193.8,310.8],[194.2,348.7],[170.1,348.7]],band-.1,band+1.05,.12,southConcrete);
  // The sawtooth skylight over the middle and the four vents.
  for(let i=0;i<4;i++){const z=325.2+i*3.1,x=(u,v,y)=>[182+u,reach+y,z+v];skyTint.set('#e4e6e2');roofFace(trimSet,[x(-4.4,0,1.3),x(4.4,0,1.3),x(4.4,3,-.1),x(-4.4,3,-.1)],skyTint);hallWall(set,[177.6,z],[186.4,z],reach-.2,reach+1.3,'#d5d8d4',0,{kind:'curtain',trim:'#d5d8d4',bay:2.2,w:2.2,h:1.5,sill:0,floor:1.5,tone:1});for(const s of [-4.4,4.4]){skyTint.set('#cfd2cd');roofFace(trimSet,[x(s,0,-.1),x(s,3,-.1),x(s,0,1.3)],skyTint)}}
  for(const [x,z] of [[173.6,318],[189,316],[173.4,343],[189.4,341]])prism(trimSet,oblong(axes(x,z),-1.8,1.8,-3,3),reach-.2,reach+.7,'#b7b5ae');
}

// ---------- Danoff Hall and Chen Family Hall, Deborah Berke Partners, 2023
// Brick in many shades, tall windows over ribbed panels that shift from storey to storey, and an entrance cut into the ground
// floor. The south end of both is two storeys lower.
const newBrick='#a06e5f',tallRow=['tallLeft','tallRight','tallLeft','tallRight','tallLeft'],tallTurn=['tallRight','tallLeft','tallRight','tallLeft','tallRight'];
const brookHall=own=>({f:5,H:3.2,base:.1,c:newBrick,t:southIron,wt:'#6d6a69',win:tallRow[0],bay:2.75,roof:'flat',par:.45,cor:'',baseBand:0,baseColor:'#8f6458',baseWall:'brick',cope:'#4b4645',rc:'#e3e3de',ground:true,door:{kind:'glass'},...own});
// The lower end: three storeys on `q`, with the same windows.
function lowEnd(hall,q){
  const {set,trimSet,levels,floor,color,wall,name,look}=hall,H=levels[1]-levels[0],high=floor+3*H+.5;
  eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/2.75)),y=min(elevation(...a),elevation(...b))-.6;hallWall(set,a,b,y,floor,look.baseColor,1);
    for(let i=0;i<3;i++)hallWall(set,a,b,levels[i],levels[i+1],color,1,l>2.4?{...paneOf(tallRow[i],H,l/n,look.wt,look),count:n}:null,levels[i]);hallWall(set,a,b,floor+3*H,high,color,1)});
  moulding(trimSet,q,high-.05,high+.1,.09,look.cope);capRoof(set,q,high,look.rc);skyWall(q,wall.base,high,name);
}
// The doorway in the shade: a slanting wall with the name, a door of oak under its number, and wide windows.
function brookEntrance(hall,slant,back,{door,pane,name,number,sign,paving}){
  const {trimSet,levels}=hall,Y=levels[1]-.1,f=edgeFrame(...back),g=edgeFrame(...slant),at=f.at(door,1),y=elevation(...at);
  const s={...southSpot(...f.at(door,0),f.nx,f.nz,f.l),y,floor:y};raisePorch(hall.set,trimSet,s,{kind:'glass',w:1.9,h:2.35,color:'#8b5a33',canopy:false});hall.porch=s;
  southPane(hall,back,door-.95,door+.95,y+2.35,Y,'sheet',southIron,{v:.12});wallLetters(f.at,door-.55,y+2.66,number,.62,.3,'#f1eee6','#2b3d49',.15,'Arial,sans-serif');
  for(const [u,U] of pane)southPane(hall,back,u,U,y+.45,Y-.05,'sheet',southIron,{v:.06});
  wallLetters(g.at,sign,y+2.15,name,3.1,.3,'#ece6da','#5a4c42',.07,'Arial,sans-serif');
  for(const e of [-1.25,1.25])prism(trimSet,oblong(f.at,door+e-.08,door+e+.08,0,.16),y+1.55,y+1.85,southIron);
  drape(paving,'street','#c3b8a4',.045);kept.push([...f.at(door,3),3.4]);
}
const danoffPlan=[352.3,280.9,366.7,281,366.9,282,373.6,282,373.6,299,367.3,298.8,367.3,325.3,366.6,325.5,366.7,340.4,351.35,340.4,351.3,317.1,351.8,317.1,351.7,299.3,354.3,299.3,354.3,292.6,352.25,286];
const danoffLook=brookHall({plan:danoffPlan,floorAt:-14,front:'w',spot:southSpot(354.3,296.6,-1,0,6.7),extra:danoffHall,
  side:({a,l,nx})=>same(a,354.3,299.3)||same(a,354.3,292.6)||same(a,351.7,299.3)?{win:null}:l<2.4?{win:null}:{win:nx<0?tallTurn:tallRow}});
function danoffHall(hall){
  const over=[[352.25,286],[354.3,292.6],[354.3,299.3],[351.7,299.3]],[A,,C,D]=over,{trimSet,floor,levels}=hall;
  southOver(hall,[A,over[1],C,D],[3],1,tallTurn,2.75);
  brookEntrance(hall,[over[1],A],[C,over[1]],{door:3.3,pane:[[.3,2.1]],name:'WILLIAM & AMI DANOFF HALL',number:'259',sign:3.4,paving:[352.2,286,354.3,292.6,354.3,299.3,348.6,299.3,348.6,286]});
  // Wide windows at the corners and where the front folds.
  const west=[[351.8,317.1],[351.7,299.3]],north=[A,[352.3,280.9]],Y=levels[1]-.12;
  southPane(hall,west,11.9,17.7,floor+.35,Y,'sheet',southIron,{n:3});southPane(hall,[C,D],.15,2.5,floor+.35,Y,'sheet',southIron,{v:.03});southPane(hall,north,.9,4.95,floor+.35,Y,'sheet',southIron,{n:2});southPane(hall,[[352.3,280.9],[366.7,281]],.15,3.4,floor+.35,Y,'sheet',southIron);
  for(const i of [2,3,4])southPane(hall,north,2.6,4.7,levels[i]+.5,levels[i]+2.8,'sheet',southIron);for(const i of [1,3])southPane(hall,west,.4,2.7,levels[i]+.5,levels[i]+2.8,'sheet',southIron);
  southFold(hall,[351.7,299.3],[352.3,280.9],.5,1.9);southFold(hall,[351.8,317.1],[351.7,299.3],.15,1.5);southFold(hall,[351.35,340.4],[351.3,317.1],.8,.1);southFold(hall,[352.3,280.9],[366.7,281],1.9,.6);
  lowEnd(hall,[[351.4,340.4],[368.1,340.3],[368.2,348.7],[363.8,348.8],[363.9,350.3],[351.4,350.5]]);
  for(const [x,z,d] of [[359,291,15],[359.5,317,22]])roofBox(hall,{at:[x,z],w:7.5,d,h:2.3,c:'#9a9fa1',wall:'seam',rc:'#c9cbc8'});
  for(const [a,b,u] of [[[367.3,298.8],[367.3,325.3],2.3],[[366.6,325.5],[366.7,340.4],13.4]])southDoor(hall,a,b,u);
}
const chenPlan=[311.5,280.6,323.4,280.6,323.4,284,331.2,284,331.2,290.2,328.9,295.6,328.9,338.5,314.1,338.5,314.1,346.7,307,346.7,307,334.2,313.3,334.2,313.3,323,314.1,323.2,314.1,311.1,316.3,311,316.3,297.2,307.7,297.2,307.7,285.5,311.5,285.5];
// The way through it ends at the wall in the shade, not at the storeys that stand out over it.
passageLooks['Chen Family Hall'].plan=chenPlan;
const chenLook=brookHall({plan:chenPlan,floorAt:-14,c:'#a57565',spot:southSpot(328.9,300.4,1,0,15),extra:chenHall,
  side:({a,l,nx})=>same(a,331.2,290.2)?{win:null}:same(a,328.9,295.6)?{win:null}:l<2.4?{win:null}:{win:nx>0?tallRow:tallTurn}});
function chenHall(hall){
  const A=[331.2,290.2],B=[328.9,295.6],E=[328.9,310.5],F=[331.25,310.5],back=[B,[328.9,338.5]],{levels,floor,set,color,look}=hall,Y=levels[1]-.12;
  southOver(hall,[A,F,E,B],[0,1],1,tallRow,2.75);
  brookEntrance(hall,[A,B],back,{door:4.8,pane:[[6.4,9.2],[1.1,3.5]],name:'CHEN FAMILY HALL',number:'250',sign:3,paving:[331.2,290.2,334.2,290.2,334.2,306.8,328.9,306.8,328.9,295.6]});
  // The wall in the shade goes on beyond the passage as the front.
  const f=edgeFrame(...back),n=9,u0=14.9;levels.slice(0,-1).forEach((y,i)=>hallWall(set,f.at(u0,.05),f.at(f.l,.05),i?y:y-1.9,levels[i+1],color,1,{...paneOf(tallRow[i],3.2,(f.l-u0)/n,look.wt,look),count:n},y));
  southPane(hall,back,18.4,22.6,floor-.9,Y-.3,'sheet',southIron,{n:2,v:.1});
  const front=[[331.2,284],A],fold=[A,F];southPane(hall,front,.2,5.6,floor+.05,Y,'sheet',southIron,{n:2});southPane(hall,[[323.4,284],[331.2,284]],4.4,7.6,floor+.05,Y,'sheet',southIron);
  for(const i of [2,4])southPane(hall,front,.5,3.4,levels[i]+.4,levels[i]+2.9,'sheet',southIron);for(const i of [1,3,4])southPane(hall,fold,17.2,19.9,levels[i]+.4,levels[i]+2.9,'sheet',southIron);
  southFold(hall,[331.2,284],F,2.3,.6);southFold(hall,[323.4,284],[331.2,284],1.5,2.3);southFold(hall,E,[328.9,325],1.5,.7);southFold(hall,[328.9,325],[328.9,338.5],.9,.15);
  lowEnd(hall,[[314.1,338.5],[329,338.5],[329,348.5],[314.1,348.6]]);
  for(const [x,z,w,d] of [[320,292,8,15],[321,320,7,22]])roofBox(hall,{at:[x,z],w,d,h:2.3,c:'#9a9fa1',wall:'seam',rc:'#c9cbc8'});
  southDoor(hall,[313.3,334.2],[313.3,323],1);southDoor(hall,[329,348.5],[314.1,348.6],9.6);
}

// ---------- Dyer House, with its porch across the front
const dyerPlan=[522.3,352.1,533.1,352.1,536.3,351.9,536.9,363.8,523.3,364.5,523.2,362.4,520.2,362.5,519.8,355.6,522.5,355.5];
const dyerLook={plan:dyerPlan,f:2,H:[3.3,3.2],base:.75,floorAt:-10.3,w:'clap',c:'#a3b28f',t:'#efece2',win:'triple',pane:{triple:{w:2.6,h:2.25,sill:.5}},bay:4.4,cor:'dentil',corDeep:.55,roof:'hip',pitch:.16,rc:'#8f9290',rw:'plain',baseColor:'#7d4a3c',baseWall:'brick',
  spot:southSpot(530.1,364.15,.05,1,13.6),quoin:'#efece2',side:({l,front})=>front?{win:[null,'triple'],count:3}:l<3.4?{win:null}:null,extra:dyerHouse,door:{kind:'steps'}};
function dyerHouse(hall){
  const {set,trimSet,floor,levels,wall,name,color,trim,top}=hall,f=edgeFrame([536.9,363.8],[523.3,364.5]),d=2.35,over=levels[1]-.6,m=f.l/2,bar=(u,U,v,V,y,Y,c=trim)=>prism(trimSet,oblong(f.at,u,U,v,V),y,Y,c),foot=(u,v)=>elevation(...f.at(u,v));
  // Its floor and seven columns, a rail between them all along the street: the steps are at both ends.
  const low=min(foot(0,d),foot(f.l,d))-.4;tread(trimSet,oblong(f.at,0,f.l,-.1,d),low,floor,'#8d8f8c');bar(-.02,f.l+.02,d-.05,d+.03,low,floor-.12,'#7d4a3c');
  const row=[.9,3,5.1,8.5,10.6,12.7].map(u=>f.at(u,d-.3));columns(trimSet,row,floor,over,.2,trim);for(const [x,z] of row)solidPart(ringOf(x,z,.27,4,PI/4),floor-.5,over-floor+.5);
  railings(trimSet,row,floor,.85,trim,.3,99);for(let i=0;i<row.length-1;i++){const g=edgeFrame(row[i],row[i+1]);solidPart(oblong(g.at,.2,g.l-.2,-.08,.08),low,floor-low+.95)}
  bar(-.1,f.l+.1,-.05,d+.05,over,over+.45);bar(-.3,f.l+.3,-.05,d+.25,over+.45,over+.6);flipped(trimSet,oblong(f.at,-.1,f.l+.1,-.05,d+.05),over,'#d9d8cc');
  const P=(u,v,y)=>{const [x,z]=f.at(u,v);return [x,y,z]};skyTint.set('#8f9290');roofFace(trimSet,[P(-.3,d+.25,over+.6),P(f.l+.3,d+.25,over+.6),P(f.l,.02,over+.86),P(0,.02,over+.86)].reverse(),skyTint);
  solidPart(oblong(f.at,-.2,f.l+.2,0,d+.2),over+.02,.58).underside=.01;
  // The steps, down along the wall at either end.
  const ends=[];for(const s of [-1,1]){
    const u=s<0?0:f.l,ground=foot(u+s*1.8,d/2),n=max(1,Math.ceil((floor-ground)/.3)),h=(floor-ground)/n;for(let i=1;i<n;i++)tread(trimSet,oblong(f.at,...[u+s*(i-1)*.34,u+s*i*.34].sort((a,b)=>a-b),.35,d-.35),ground-.4,floor-i*h,'#b9ad9c');
    ends.push({x:f.at(u,d/2)[0],z:f.at(u,d/2)[1],nx:f.ux*s,nz:f.uz*s,ux:-f.uz*s,uz:f.ux*s,l:d,mid:0,y:ground,floor});
  }
  hall.porch=ends[1];kept.push([...f.at(f.l+2.6,d/2),1.8],[...f.at(-2.4,d/2),1.6]);
  // The doorway under its fan, and the wide windows on either side.
  southArch(trimSet,f.at,m,1.5,floor,floor+2.04,.46,.05,trim);southArch(trimSet,f.at,m,1.3,floor+2.1,floor+2.12,.3,.08,'#31475a');
  for(let i=1;i<6;i++){const a=i*PI/6,c=cos(a)*1.24,y=floor+2.1;skyTint.set(trim);roofFace(trimSet,[P(m+c*.2-.025,.1,y),P(m+c*.2+.025,.1,y),P(m+c+.025,.1,y+sin(a)*.3),P(m+c-.025,.1,y+sin(a)*.3)],skyTint)}
  wallPanel(trimSet,f.at(m-.58,.05),f.at(m+.58,.05),floor,floor+2,'#5a2c2c',.08);for(const a of [-1,1])for(const [y,Y] of [[.15,.85],[1,1.95]])wallPanel(trimSet,f.at(m+a*.27-.2,.05),f.at(m+a*.27+.2,.05),floor+y,floor+Y,'#47201f',.1);
  for(const s of [-1,1]){wallPanel(trimSet,f.at(m+s*.98-.18,.05),f.at(m+s*.98+.18,.05),floor+.7,floor+1.95,'#31475a',.08);southPane(hall,[[536.9,363.8],[523.3,364.5]],m+s*4.55-1.5,m+s*4.55+1.5,floor,over,'triple',trim,{c:color,h:2.2,sill:.15,w:2.6})}
  // The raised middle of the roof, with a cupola on it.
  const g=hall.wings[0],t=roofBox(hall,{at:[529.4,357.6],w:8.6,d:6.4,h:1.35,y:top+.75,c:color,wall:'clap',win:'attic',bay:2.8,lid:trim});moulding(trimSet,t.q,t.high-.2,t.high+.12,.4,trim);
  const k=roofBox(hall,{at:[529.4,357.6],w:2.7,d:2.4,h:1.35,y:t.high,c:trim,wall:'plain',win:'two',bay:.9,lid:trim});moulding(trimSet,k.q,k.high-.02,k.high+.18,.3,trim);
  chimney(set,trimSet,534.4,357,0,1,top,top+3.6,1.3,.8,'#94503f');if(g)chimney(set,trimSet,524.2,354.2,1,0,top,top+2.6,1.1,.7,'#94503f');
  // The kitchen wing behind.
  lowWing(hall,{q:[[521.8,345.5],[533.7,345.1],[533.8,347.7],[532.8,347.7],[533.1,352.2],[522.3,352.2]],h:5.6,n:2,win:'two',bay:3.2,rc:'#8f9290',lid:trim,c:color});
}

// ---------- Kassar House, and the Gould Laboratory of the mathematicians behind it
let kassarParts=0;
// The map draws the house twice: all of it with the laboratory, and the round bay on its north-east corner.
const kassarLook=()=>kassarParts++?{f:1,H:3,base:.6,w:'clap',c:'#ead9a2',t:'#f3eedd',win:'sash',bay:1.7,cor:'plain',corDeep:.2,roof:'flat',par:.2,rc:'#8d8f8c',door:null}:
  {plan:[241.4,105.7,253.9,106,254,121.6,241.4,121.6],f:2,H:3.05,base:.95,w:'clap',c:'#ead9a2',t:'#f3eedd',win:'sash',bay:3.18,shut:'#2b3a35',cor:'dentil',corDeep:.4,roof:'gambrel',pitch:1.08,rc:'#6d5746',rw:'shingle',gwin:0,gc:'#e5d6aa',chim:[[-.3,.02],[.3,.02]],chimW:1.9,
  dorm:{gap:9.2,kind:'ped',front:true,w:1.7,h:1.9,wall:'#ead9a2'},spot:southSpot(241.4,113.65,-1,0,15.9),pav:{w:5,d:.42,win:[null,'triple'],count:1,pane:{triple:{w:2.9,h:1.9,sill:.75}}},ped:{w:5.3,pitch:.62,wall:'clap',out:.42,win:0},extra:kassarHouse,door:{kind:'stoop',w:2.4,leaf:'#24382f'}};
function kassarHouse(hall){
  const {trimSet,front,floor,top,trim,spot}=hall,u=-spot.mid,at=(a,v)=>front(u+a,v);
  // Tall pilasters under the gable, an arch over the doorway in the shade, and three small windows in the roof over it.
  for(const s of [-1,1]){prism(trimSet,oblong(at,s*2.28-.22,s*2.28+.22,0,.24),floor-.1,top-.7,trim,false);prism(trimSet,oblong(at,s*2.28-.3,s*2.28+.3,0,.32),top-.95,top-.7,trim);prism(trimSet,oblong(at,s*2.28-.29,s*2.28+.29,0,.31),floor-.1,floor+.3,trim)}
  southArch(trimSet,at,0,1.85,floor,floor+2.1,.72,.03,trim);southArch(trimSet,at,0,1.66,floor,floor+2.06,.62,.05,'#b9a873');
  frontDormer(hall,{u:-spot.mid,up:3.1,back:2.6,kind:'shed',w:3,h:.85,win:'attic',wall:'#ead9a2'});
  // A pair of windows in either gable.
  for(const [z,n] of [[105.72,-1],[121.6,1]])for(const x of [245.4,250])hallWall(hall.set,[x-n*-.7,z+n*.12],[x-n*.7,z+n*.12],top+.75,top+3,'#e5d6aa',2,{kind:'sash',trim,bay:1.4,count:1,w:1.1,h:1.95,sill:.12,floor:2.25,tone:0});
  gouldLab(hall);
}
function gouldLab(hall){
  const {set,trimSet,floor,wall,name}=hall,brick='#9b4736',plum='#8f5a5e',pink='#d9a08c',iron='#3b3532',y=elevation(244,128),block_=(q,top,c,mat,win,o={})=>eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),low=min(elevation(...a),elevation(...b))-.5;hallWall(set,a,b,o.from??low,top,c,mat,win&&l>2?{kind:win,trim:o.t||iron,bay:o.bay||3,count:max(1,round(l/(o.bay||3))),w:1.2,h:1.7,sill:.9,floor:3.3,tone:0,...o.pane}:null,o.zero??y)});
  // The tall part: two storeys of brick, a pink one over a belt, and a round bay in the middle of its west side.
  const P=[[254,115.7],[266.9,115.7],[267.1,134.8],[254,134.8]],mid=y+6.7,high=y+10.6;
  block_(P,mid,brick,1,'two');block_(P,high,pink,0,'one',{from:mid,zero:mid,bay:4.3,pane:{w:.8,h:1,sill:1.6,floor:9}});
  moulding(trimSet,P,mid-.12,mid+.12,.08,'#c98f7d');moulding(trimSet,P,high-.1,high+.28,.18,plum);moulding(trimSet,P,high+.28,high+.6,.45,plum);capRoof(set,P,high+.5,'#a7a39b');skyWall(P,wall.base,high+.5,name);
  const bay=Array.from({length:9},(_,i)=>{const a=PI*i/8;return [254-sin(a)*2.7,127.4+cos(a)*3.1]}),q=[...bay,[254.3,124.3],[254.3,130.5]],lip=k=>[...bay.map(([x,z])=>[254+(x-254)*k,127.4+(z-127.4)*k]),[254.3,124.3],[254.3,130.5]];
  for(let i=0;i<8;i++){hallWall(set,bay[i],bay[i+1],y+4,mid+.15,brick,1);hallWall(set,bay[i],bay[i+1],mid+.15,high+.2,pink,0,i>0&&i<7?{kind:'one',trim:iron,bay:1.2,count:1,w:.62,h:1.9,sill:1,floor:9,tone:0}:null,mid+.15)}
  prism(trimSet,lip(1.06),high+.2,high+.6,plum);prism(trimSet,lip(1.16),high+.6,high+.95,plum);partWall(q,wall.base,high+.9,name);
  // The hall behind the forecourt: a wide window and a glass door under a high brick wall.
  const F=[[250.1,121.6],[254,121.6],[254,132.1],[247.8,132.1],[247.8,124.7],[250.1,124.6]],roof=y+4.3;block_(F,roof,brick,1);moulding(trimSet,F,roof-.08,roof+.1,.1,'#c9c6bd');capRoof(set,F,roof,'#a7a39b');partWall(F,wall.base,roof,name);
  const face=[[247.8,132.1],[247.8,124.7]],f=edgeFrame(...face);
  southPane(hall,face,2.9,6.8,y+.75,y+2.95,'curtain',iron,{n:3});
  const door={...southSpot(...f.at(1.6,0),-1,0,7.4),y,floor:y};raisePorch(set,trimSet,door,{kind:'glass',w:1.8,h:2.9,color:'#5a4035',canopy:false});wallLetters(f.at,2.65,y+3.45,'GOULD LABORATORY',3.6,.42,'#f0e6d6','#6f3529',.06);
  for(const u of [.3,7.1])wallPanel(trimSet,f.at(u-.22,0),f.at(u+.22,0),y,y+4.1,'#4c4f52',.05);
  // Lower steps of brick between it and the tall part.
  const T=[[250.6,122.6],[254,122.6],[254,131.6],[252.4,131.6]];block_(T,y+5.6,brick,1,null,{from:roof-.2});moulding(trimSet,T,y+5.5,y+5.7,.09,'#c9c6bd');capRoof(set,T,y+5.62,'#a7a39b');
  // The wing on the south: roofs that climb from the street to a ridge with a strip of glass, and fall again behind it.
  const Z=132.1,S=143.1,m=251.2,E=264.7,W=243,y0=y+3.5,y1=y+6.6,y2=y+5.4,y3=y+3.7,ends=[[W,Z,W,S,y0,y0],[E,Z,E,S,y3,y3]],side=(a,b,ya,yb)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);hallFace(set,[[b[0],y-.9,b[1],l,0],[a[0],y-.9,a[1],0,0],[a[0],ya,a[1],0,ya-y+.9],[b[0],yb,b[1],l,yb-y+.9]],brick,1)};
  side([W,S],[W,Z],y0,y0);side([E,Z],[E,S],y3,y3);side([W,Z],[m,Z],y0,y1);side([m,S],[W,S],y1,y0);side([m,Z],[E,Z],y2,y3);side([E,S],[m,S],y3,y2);
  slopeFace(set,[[W-.35,y0-.1,S+.2],[W-.35,y0-.1,Z-.2],[m,y1,Z-.2],[m,y1,S+.2]],'#75665e');slopeFace(set,[[E+.35,y3-.1,Z-.2],[E+.35,y3-.1,S+.2],[m,y2,S+.2],[m,y2,Z-.2]],'#75665e');
  hallWall(set,[m,Z],[m,S],y2-.1,y1,iron,0,{kind:'curtain',trim:iron,bay:1.4,w:1.4,h:1.3,sill:0,floor:1.3,tone:0});prism(trimSet,oblong(axes(W-.35,Z),-.08,.1,-.2,S-Z+.2),y0-.32,y0-.06,'#9fb0a8');
  southPane(hall,[[E,S],[m,S]],2,12,y+.9,y+2.8,'two',iron,{n:4,h:1.9,w:1.6,c:brick,mat:1});southPane(hall,[[E,Z+2.8],[E,S]],1,7,y+.9,y+2.8,'two',iron,{n:2,h:1.9,w:1.6,c:brick,mat:1});
  partWall([[W,Z],[m,Z],[m,S],[W,S]],wall.base,y+5,name);partWall([[m,Z],[E,Z],[E,S],[m,S]],wall.base,y+4.7,name);
  // The old back of Kassar House: red shingles over brick and rows of many panes, under a hipped roof.
  const O=[[257.8,110.8],[270.6,110.8],[270.5,119.3],[257.8,119.3]],o=y+9.2;block_(O,y+3.2,'#8d4a3b',1,'many',{t:'#5b3a30',bay:2.6});block_(O,o,'#80503f',3,'many',{t:'#5b3a30',bay:2.6,from:y+3.2,zero:y+3.2,pane:{w:1.7,h:1.9,sill:.7,floor:3}});
  moulding(trimSet,O,o-.2,o+.12,.4,'#5b3a30');wingRoof(set,axes(0,0),[257.8,270.6,110.8,119.3],o+.1,.5,{kind:'hip',color:'#6d6a69',over:.5,foot:wall.base});skyWall(O,wall.base,o,name);
  const L=[[254,112.2],[257.8,112.2],[257.8,116],[254,116]];block_(L,y+5.8,'#8d4a3b',1);capRoof(set,L,y+5.8,'#a7a39b');skyWall(L,wall.base,y+5.8,name);
  // Doors at the back, where walks end.
  for(const [a,b,u] of [[[257.8,110.8],[270.6,110.8],1.3],[[266.9,115.7],[267.1,134.8],16.9]])southDoor(hall,a,b,u);
  // The forecourt of brick, open to Thayer Street between two posts.
  drape([240,124.9,247.8,124.9,247.8,132,240,132],'street','#9c5a49',.045);kept.push([244,128.4,4.4]);
  for(const z of [127.2,129.8]){const x=241,e=elevation(x,z);lathe(trimSet,x,z,[[.13,e-.1],[.13,e+.95],[.07,e+1.06],[0,e+1.08]],8,['#8d99a3']);solidPart(ringOf(x,z,.16,4),e,1)}
  placard(242.6,123.4,-PI/2,'Gould Laboratory','Mathematics');kept.push([241.4,123.4,2]);
}

// ---------- Perkins Hall, 1960. Three storeys; the way in is on the side of the parking lot, between the narrow windows of
// the stairs, with a relief of a sower near the corner by Power Street
const perkinsLook={f:3,H:3.05,base:.9,c:'#974e3c',t:'#c9c0b0',win:'pair',bay:3.4,roof:'flat',par:.7,cope:'#c9cdcb',cor:'',baseBand:0,cellar:0,belt:[],
  spot:{x:564.62,z:352.05,ux:.077,uz:.997,nx:.997,nz:-.077,l:19.56,mid:.62},side:({front,l})=>front&&l>19.5?{win:null}:null,extra:perkinsHall,door:{kind:'surround',top:'flat',w:3,h:2.75,pair:true,color:'#d5d6d1',leaf:'#3b3d40'}};
function perkinsHall(hall){
  const {q,trimSet,floor,levels,top,spot}=hall,F=[[563.9,342.9],[565.4,362.4]],m=9.16,strip=(f,u)=>prism(trimSet,oblong(f.at,u-.1,u+.1,-.02,.16),min(floor,elevation(...f.at(u,.3)))-.7,top+.55,'#c9cdcb');
  eachEdge(q,(a,b)=>{const f=edgeFrame(a,b);if(f.l<5)return;const own=same(a,...F[0]);for(const u of own?[.12,m-4.6,m+4.6,f.l-4.8,f.l-.12]:Array.from({length:4},(_,i)=>clamp(i*f.l/3,.12,f.l-.12)))strip(f,u)});
  // The narrow windows on either side of the door and the wide ones over it.
  for(let i=0;i<3;i++){for(const s of [-1,1])southPane(hall,F,m+s*3.1-.75,m+s*3.1+.75,levels[i],levels[i+1],'one','#c9c0b0',{h:1.2,sill:1.05,w:1.15});if(i)southPane(hall,F,m-1.6,m+1.6,levels[i],levels[i+1],'punched','#c9c0b0',{h:1.9,sill:.75,w:2.7})}
  perkinsFront(hall);
  for(const [a,b,u] of [[[559.5,329],[560.4,343.1],7],[[547.9,343.6],[546.8,329.3],7.6],[[545.6,363.7],[544.5,344.1],5.9],[[542.6,310.2],[562,309],9.9]])southDoor(hall,a,b,u);
}
