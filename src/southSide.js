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
// The lower doors of the towers, in a recess at the end of a walk from the street, at the top of a few steps of concrete.
function gradStreetDoor(hall,x,z,nz,walk){
  const s=southSpot(x,z,0,nz,2.6),low=max(elevation(x,z+nz*.3),elevation(x,z+nz*2.4)),n=3,rise=.18;s.y=s.floor=low+n*rise;
  raisePorch(hall.set,hall.trimSet,s,{kind:'glass',w:2.1,h:2.6,color:southIron,d:1.1,canopy:false});
  for(let k=0;k<n;k++){const [a,b]=k?[1.05+(k-1)*.34,1.05+k*.34]:[-.1,1.05];tread(hall.trimSet,oblong(axes(x,z,nz,0),-1.2,1.2,a,b),low-.5,s.floor-k*rise,k%2?'#aea799':'#bdb6a8')}kept.push([x,z+nz*3,1.6]);
  if(walk)drape([x-.75,min(z+nz*1.8,walk),x+.75,min(z+nz*1.8,walk),x+.75,max(z+nz*1.8,walk),x-.75,max(z+nz*1.8,walk)],'street',slabTone,.045);
}
const gradHalls={a:gradHouse(southSpot(154.45,351.1,0,-1),{extra:h=>gradStreetDoor(h,158,365,1,374.4)}),b:gradHouse(southSpot(154.85,310.4,0,1)),
  c:gradHouse(southSpot(209.55,350.3,0,-1),{extra:h=>{gradDoors(h,209.2,350.3,-1);gradStreetDoor(h,206.4,364.25,1,373.6)}}),d:gradHouse(southSpot(209.55,307.9,0,1),{extra:h=>{gradDoors(h,209.2,307.9,1);gradStreetDoor(h,206.3,293.9,-1)}})};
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
  const A=[331.2,290.2],B=[328.9,295.6],E=[328.9,310.5],F=[331.25,310.5],back=[B,[328.9,338.5]],{levels,floor,set,trimSet,color,look}=hall,Y=levels[1]-.12;
  southOver(hall,[A,F,E,B],[0,1],1,tallRow,2.75);
  brookEntrance(hall,[A,B],back,{door:4.8,pane:[[6.4,9.2],[1.1,3.5]],name:'CHEN FAMILY HALL',number:'250',sign:3,paving:[331.2,290.2,334.2,290.2,334.2,313.8,328.9,313.8,328.9,295.6]});
  // The wall in the shade goes on beyond the passage as the front.
  const f=edgeFrame(...back),n=9,u0=14.9;levels.slice(0,-1).forEach((y,i)=>hallWall(set,f.at(u0,.05),f.at(f.l,.05),i?y:y-1.9,levels[i+1],color,1,{...paneOf(tallRow[i],3.2,(f.l-u0)/n,look.wt,look),count:n},y));
  southPane(hall,back,18.4,22.6,floor-.9,Y-.3,'sheet',southIron,{n:2,v:.1});
  const front=[[331.2,284],A],fold=[A,F];southPane(hall,front,.2,5.6,floor+.05,Y,'sheet',southIron,{n:2});southPane(hall,[[323.4,284],[331.2,284]],4.4,7.6,floor+.05,Y,'sheet',southIron);
  for(const i of [2,4])southPane(hall,front,.5,3.4,levels[i]+.4,levels[i]+2.9,'sheet',southIron);for(const i of [1,3,4])southPane(hall,fold,17.2,19.9,levels[i]+.4,levels[i]+2.9,'sheet',southIron);
  southFold(hall,[331.2,284],F,2.3,.6);southFold(hall,[323.4,284],[331.2,284],1.5,2.3);southFold(hall,E,[328.9,325],1.5,.7);southFold(hall,[328.9,325],[328.9,338.5],.9,.15);
  lowEnd(hall,[[314.1,338.5],[329,338.5],[329,348.5],[314.1,348.6]]);
  for(const [x,z,w,d] of [[320,292,8,15],[321,320,7,22]])roofBox(hall,{at:[x,z],w,d,h:2.3,c:'#9a9fa1',wall:'seam',rc:'#c9cbc8'});
  southDoor(hall,[313.3,334.2],[313.3,323],1);
  // The café looks into the garden through four tall bays, one round the corner.
  const cafe=[[329,348.5],[314.1,348.6]],side=[[329,338.5],[329,348.5]],high=levels[1]+.75;
  for(const [u,U] of [[.12,1.95],[3.3,5],[5.9,7.6],[8.5,10.2]]){southPane(hall,cafe,u,U,floor-1.6,high,'sheet',southIron,{v:.05,n:1});wallPanel(trimSet,edgeFrame(...cafe).at(u-.08,0),edgeFrame(...cafe).at(U+.08,0),high-.8,high+.05,southIron,.09)}
  southPane(hall,side,8.05,9.88,floor-1.6,high,'sheet',southIron);wallPanel(trimSet,edgeFrame(...side).at(7.97,0),edgeFrame(...side).at(9.96,0),high-.8,high+.05,southIron,.09);
  {const g=edgeFrame(...cafe),y=elevation(...g.at(9.35,1));raisePorch(set,trimSet,{...southSpot(...g.at(9.35,.02),g.nx,g.nz,g.l),y,floor:y},{kind:'glass',w:1.3,h:2.35,color:southIron,canopy:false});kept.push([...g.at(9.35,2),1.8])}
  southPane(hall,cafe,1.3,4,levels[1]+.95,levels[1]+3.05,'sheet',southIron,{v:.07});southPane(hall,cafe,3,5.7,levels[2]+.6,levels[2]+2.8,'sheet',southIron,{v:.07});
  // The lounge beside the passage, seen from the court, and wide windows over the way through.
  const court=[[316.3,311],[316.3,297.2]];southPane(hall,court,4.6,10.4,floor+.75,Y,'sheet',southIron,{n:2});for(const i of [2,4])southPane(hall,court,1.5,3.8,levels[i]+.45,levels[i]+2.8,'sheet',southIron,{v:.07});
}

// Low walls of the same brick with seats of wood on them, along Brook Street and in the courts: [line, height of the top over its
// highest ground, the stretches with a seat]. Those of the map there are left to these.
const brookWalls=[
  [[348.2,282.1,348.2,290.4,348.3,297],.5,[[9.6,12.6]]],[[349.1,295.2,349.2,299.6,351.6,299.6],.5,[]],[[348.3,298.9,348.3,300.8,351.6,300.8],.5,[[.2,1.7]]],
  [[307.7,285.4,307.7,281.1,311.4,281.2],.75,[]],[[369.4,298.9,369.3,300.8,373.5,301,373.6,299.1],.9,[]]];
const byBrookWall=p=>[[347.5,352,281,301.5],[307,312,280.5,286],[369,374,298,301.5]].some(([l,r,n,S])=>p.every((v,i)=>i&1?v>n&&v<S:v>l&&v<r));
// A wall `w` thick along a line, its top level from piece to piece; `wood` gives it slats to sit on.
function seatWall(line,top,{w=.36,color='#8f5f51',skin=1,cap='#7d5347',wood=[],step=99}={}){
  for(let i=0,far=0;i<line.length-2;i+=2){
    const a=[line[i],line[i+1]],b=[line[i+2],line[i+3]],f=edgeFrame(a,b),n=max(1,Math.ceil(f.l/step));
    for(let k=0;k<n;k++){
      const u=k*f.l/n-(i&&!k?w/2:0),U=(k+1)*f.l/n,q=oblong((x,z)=>f.at(x,-z),u,U,-w/2,w/2),g=q.map(p=>elevation(...p)),low=min(...g)-.35,Y=typeof top==='function'?top(max(...g)):top,set=hallSurface(...f.at(u,0)),trim=surface(chunkAt(...f.at(u,0)),'roof');
      eachEdge(sunwise(q),(c,d)=>hallWall(set,c,d,low,Y,color,skin,null));prism(trim,sunwise(q),Y-.02,Y+.05,cap);solidPart(q,low,Y+.05-low);
    }
    for(const [c,d] of wood){const u=max(c-far,.05),U=min(d-far,f.l-.05);if(U-u<.4)continue;const trim=surface(chunkAt(...f.at(u,0)),'roof'),Y=typeof top==='function'?top(elevation(...f.at((u+U)/2,0))):top;for(let x=u;x<U-.05;x+=.16)prism(trim,oblong((x,z)=>f.at(x,-z),x,x+.11,-w/2-.05,w/2+.05),Y+.05,Y+.13,'#a9683f')}
    far+=f.l;
  }
}
// The garden at the south end of Chen Family Hall: an oval lawn in concrete paving with a curved seat, and the court on its west side.
const chenLawn=[319.3,355.8,325,358.7,330.3,364.2,330.5,367.8,328.5,371.1,324.6,371.6,317.2,370.5,314.9,369.1,312.7,366.5,311.8,363.4,313,358.3,313.9,357.1,316.3,355.8];
function brookGrounds(){
  const pave=(p,holes,c='#cbc8bf',lift=.052)=>triangles(new Float32Array(p),holes.map(h=>new Float32Array(h)),t=>drape(t.flat(),'street',c,lift)),stone='#d3d0c8';
  pave([308.2,352.6,310.4,350.9,314.2,348.7,334.5,348.7,334.5,365.4,336.9,370,336.6,372.9,312.7,372.9,309.4,367.7,308.7,365.6,308.1,354.9],[chenLawn,[333.1,353.7,333.1,359,332.2,360,322.2,354.3]]);
  seatWall([311.9,363.4,312.8,366.4,315,369,317.3,370.4,321.6,371.05],g=>g+.42,{w:.42,color:stone,skin:0,cap:'#dedbd3',step:2});
  seatWall([321.6,371.05,324.6,371.5,328.4,371],g=>g+.42,{w:.42,color:stone,skin:0,cap:'#dedbd3',step:2,wood:[[.3,6.5]]});
  seatWall([314.6,365.6,314.8,363,316,360.8,318,359.4,320.6,358.8],g=>g+.34,{w:.36,color:stone,skin:0,cap:'#dedbd3',step:2});
  for(const [x,z,size,color] of [[314.6,359.4,.47,6],[324.2,360.4,.46,2],[326.8,367.8,.47,6]]){trees.push({x,z,r:size*4});block(x,z,size*.62,size*.62,6*size).trunk=true;forest.push({x,z,size,color,kind:2,turn:x*7%TAU,tint:1})}
  kept.push([325,372,1.6]);
  for(const [q,up,wood] of brookWalls){let y=-Infinity;for(let i=0;i<q.length;i+=2)y=max(y,elevation(q[i],q[i+1]));seatWall(q,y+up,{wood})}
  // Before Chen Family Hall two walls run beside a narrow ramp, bent where it turns to the doors (photograph of January 2024, aerial of 2026).
  // They go on to 313.6, but the way through the building needs its opening to the street here.
  for(const [q,up,wood] of [[[333.2,293.3,333.2,307],.4,[[8,11.2]]],[[332.95,291,332.05,299.9,332.05,304.4],.5,[[9.4,12.4]]],[[333,305,332.2,305.7,332.2,307],.5,[]]])seatWall(q,g=>g+up,{wood,step:2.6});
  // The court: concrete, a deck of boards and a long bench before the lounge.
  pave([307,297.6,316,297.6,316,311.3,307,311.3],[]);for(let x=310;x<315.2;x+=.42)drape([x,299,x+.37,299,x+.37,305.6,x,305.6],'street',floor(x*7)%2?'#a08a74':'#93806d',.07);
  seatWall([315.4,300.4,315.4,306],g=>g+.42,{w:.5,wood:[[.1,5.5]]});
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
const perkinsLook={f:3,H:3.05,base:.9,c:'#974e3c',t:'#c9c0b0',win:'pair',bay:3.4,roof:'flat',par:.7,cope:'#c9cdcb',rc:'#eceeea',cor:'',baseBand:0,cellar:0,belt:[],
  spot:{x:564.62,z:352.05,ux:.077,uz:.997,nx:.997,nz:-.077,l:19.56,mid:.62},side:({front,l})=>front&&l>19.5?{win:null}:null,extra:perkinsHall,door:{kind:'surround',top:'flat',w:3,h:2.75,pair:true,color:'#d5d6d1',leaf:'#3b3d40'}};
function perkinsHall(hall){
  const {q,trimSet,floor,levels,top,spot}=hall,F=[[563.9,342.9],[565.4,362.4]],m=9.16,strip=(f,u)=>prism(trimSet,oblong(f.at,u-.1,u+.1,-.02,.16),min(floor,elevation(...f.at(u,.3)))-.7,top+.55,'#c9cdcb');
  eachEdge(q,(a,b)=>{const f=edgeFrame(a,b);if(f.l<5)return;const own=same(a,...F[0]);for(const u of own?[.12,m-4.6,m+4.6,f.l-4.8,f.l-.12]:Array.from({length:4},(_,i)=>clamp(i*f.l/3,.12,f.l-.12)))strip(f,u)});
  // Seen from the air: the head of the stairs and a brick stack on a white roof.
  roofBox(hall,{at:[554,318.2],w:3.2,d:6.6,h:2.2,c:'#8d5243',rc:'#dcdcd6',lid:'#c9cdcb'});roofBox(hall,{at:[556.1,355.2],w:3,d:1.9,h:2.6,c:'#8d5243',rc:'#8f8a83',lid:'#8d5243'});
  // The narrow windows on either side of the door and the wide ones over it.
  for(let i=0;i<3;i++){for(const s of [-1,1])southPane(hall,F,m+s*3.1-.75,m+s*3.1+.75,levels[i],levels[i+1],'one','#c9c0b0',{h:1.2,sill:1.05,w:1.15});if(i)southPane(hall,F,m-1.6,m+1.6,levels[i],levels[i+1],'punched','#c9c0b0',{h:1.9,sill:.75,w:2.7})}
  perkinsFront(hall);
  for(const [a,b,u] of [[[559.5,329],[560.4,343.1],7],[[547.9,343.6],[546.8,329.3],7.6],[[545.6,363.7],[544.5,344.1],5.9],[[542.6,310.2],[562,309],9.9]])southDoor(hall,a,b,u);
}

// ---------- King House, photographed in 2020 and, close by, in August 2026
// Gables that swing up to a round head under a white coping, a bay of tall windows on the south, and a door towards Benevolent Street.
function kingHouse(hall){
  const {set,trimSet,top,floor,color,trim,q,wall,name}=hall,g=hall.wings[0],H=g.y+g.rise-top+.35,bell=[[1,0],[.955,.12],[.9,.27],[.84,.43],[.75,.6],[.62,.75],[.45,.88],[.23,.97],[0,1]],arc=[...bell,...bell.slice(0,-1).reverse().map(([u,v])=>[-u,v])];
  for(const [a,b,south] of [[q[2],q[3],1],[q[0],q[1],0]]){
    const f=edgeFrame(a,b),h=f.l/2,P=([u,v],o)=>{const [x,z]=f.at(h-u*(h+.05),o);return [x,top-.05+v*H,z]};
    for(const o of [.14,-.2]){const p=[[...P([0,0],o),h,0],...arc.map(c=>[...P(c,o),h-c[0]*h,c[1]*H])];hallFace(set,o>0?p:[p[0],...p.slice(1).reverse()],color,1)}
    skyTint.set(trim);for(let i=0;i<arc.length-1;i++){const [c,d]=[arc[i],arc[i+1]],up=(p,k)=>[p[0],p[1]+k,p[2]];
      roofFace(trimSet,[up(P(c,.22),.1),up(P(d,.22),.1),up(P(d,-.28),.1),up(P(c,-.28),.1)],skyTint);roofFace(trimSet,[up(P(c,.22),-.2),up(P(d,.22),-.2),up(P(d,.22),.1),up(P(c,.22),.1)],skyTint)}
    for(const u of [-1.45,1.45])hallWall(set,f.at(h+u-.8,.17),f.at(h+u+.8,.17),top+.55,top+2.95,color,1,{kind:'sash',trim,bay:1.6,count:1,w:1.05,h:1.8,sill:.3,floor:2.4,tone:0});
    // A cross of stone round a little window.
    if(south){const y=top+H*.72;wallPanel(trimSet,f.at(h-.16,.15),f.at(h+.16,.15),y-.6,y+.6,trim,.04);wallPanel(trimSet,f.at(h-.55,.15),f.at(h+.55,.15),y-.16,y+.16,trim,.04);wallPanel(trimSet,f.at(h-.09,.16),f.at(h+.09,.16),y-.09,y+.09,'#33404a',.05)}
  }
  lowWing(hall,{q:[[459.4,195.8],[464.6,195.7],[463.5,197.6],[460.5,197.6]],h:3.15,c:trim,wall:'plain',base:color,win:'many',bay:1.7,t:trim,cone:1.15,rc:'#8f979c',lid:trim});
  const [a,b]=[q[0],q[1]],f=edgeFrame(a,b),u=2.85,y=max(elevation(...f.at(u,.1)),elevation(...f.at(u,1.2)));
  raisePorch(set,trimSet,{...southSpot(...f.at(u,0),f.nx,f.nz,f.l),y,floor:y+.12},{kind:'hood',w:1.05,leaf:'#26302e',color:trim});kept.push([...f.at(u,1.6),1.8]);
}

// ---------- 59 Charlesfield Street, photographed in 2020 and in August 2026; its outline without the porch, the bay and the low part on the west
const clacsPlan=[298.2,241.3,298.3,248.2,301.3,248.1,301.4,256.8,294.4,256.8,294.4,259.8,288.5,259.8,288.4,248.7,289.1,248.7,289.1,241.4];
function clacsHouse(hall){
  const {set,trimSet,trim,floor,look}=hall;
  bayWindow(hall,{w:4.9,d:1.3,win:'two',c:trim,roof:'#e4e4de',side:()=>(u,v)=>[291.4-u,259.8+v]});
  lowWing(hall,{q:[[286.1,248.7],[288.4,248.7],[288.4,254.9],[286.2,254.9]],h:2.7,c:trim,wall:'plain',win:null,rc:'#77787a',lid:trim});
  // The door in the corner on the east: a broad flight of painted wood with a balustrade on its open side.
  const at=(u,v)=>[298.25+v,247.05-u],y=elevation(299,247.05);
  raisePorch(set,trimSet,{...southSpot(298.25,247.05,1,0),y,floor},{kind:'stoop',w:1.9,leaf:'#2b3238',tall:2.1,color:trim,step:'#b7b1a2'});kept.push([302.4,247.3,2]);
  // A round window near it.
  const ring=(r,o,color)=>{skyTint.set(color);roofFace(trimSet,Array.from({length:12},(_,i)=>{const a=-i*PI/6;return [301.33+o,floor+2.2+r*1.25*sin(a),248.95+r*cos(a)]}),skyTint)};
  ring(.42,.06,trim);ring(.27,.09,'#33404a');
}

// ---------- Hirschfeld House, photographed in 2020: a white bay on brackets in its end towards Brook Street and a pair of windows in the gable
function hirschfeldHouse(hall){
  const {set,trimSet,trim,floor,top,color,look}=hall,at=(u,v)=>[331+v,106.6+u],low=floor+.45,high=floor+2.95,pts=[at(-1.2,0),at(-.8,.75),at(.8,.75),at(1.2,0)];
  for(let i=0;i<3;i++)hallWall(set,pts[i],pts[i+1],low,high,trim,0,{kind:'many',trim,bay:i===1?.8:.85,count:i===1?2:1,w:i===1?.62:.5,h:1.6,sill:.5,floor:2.5,tone:0});
  const P=([x,z],y)=>[x,y,z],flat=(q,c)=>{skyTint.set(c);roofFace(trimSet,q,skyTint)};
  moulding(trimSet,pts,high-.05,high+.12,.08,trim);flat([P(pts[0],high+.12),P(pts[1],high+.12),P(pts[2],high+.12),P(pts[3],high+.12),P(pts[3],high+.4),P(pts[0],high+.4)],look.rc);flat([...pts].reverse().map(p=>P(p,low)),trim);
  for(const u of [-.55,.55])prism(trimSet,oblong(at,u-.09,u+.09,0,.55),low-.3,low,trim);
  solidPart(pts,low,high-low);
  const f=edgeFrame([331,104],[331,112.8]);
  for(const u of [3.2,5.6]){const w=wallPanel;hallWall(set,f.at(u-.75,.06),f.at(u+.75,.06),top+.5,top+2.6,color,1,{kind:'sash',trim,bay:1.5,count:1,w:.95,h:1.5,sill:.3,floor:2.1,tone:0});for(const s of [-1,1])w(trimSet,f.at(u+s*.72-.2,.08),f.at(u+s*.72+.2,.08),top+.75,top+2.35,look.shut,.04)}
}

// ---------- The Young Orchard Apartments
// `at`: the middle of the white roof over the stairs.
const orchardStairs=(color,at,w,d)=>hall=>{accent(hall,color);roofBox(hall,{at,w,d,h:1.5,c:hall.color,rc:'#eceeea',lid:'#dfe1dc'})};

// ---------- The garage on Power Street, seen from the street in August 2026 and from the air in 2024 and 2026
// Its upper level is a lot of pale concrete a metre above the sidewalk and slopes with the street, behind a wall of dark brick
// with a concrete cap, foot and piers. One drives in from Power Street and walks down to Brook Street by a stair. Along both
// sides the lower level gets its light from a pit behind a low wall.
const powerLevel=x=>-12.9-.0305*(x-245),powerRamp=[252,387.4,259.8,387.4,259.8,395,252,395];
const powerLot=[242.8,389.7,252,389.7,252,395,259.8,395,259.8,389.3,330,389.3,330,394.5,333.4,394.5,333.4,432.4,330.95,432.4,330.95,434.2,333.4,434.2,333.4,437.2,330.7,437.2,330.7,440.2,243.4,440.2,243.4,436.4,239.9,436.4,239.9,394.5,242.8,394.5];
const powerDeck={l:239.7,r:333.6,n:387.3,s:440.4,at:(x,z)=>x>252&&x<259.8&&z<395?lerp(elevation(x,387.2),powerLevel(x),clamp((z-387.3)/7.7,0,1)):(x>331&&z>432.5&&z<434.1?false:x>239.8&&x<333.5&&z>394.4&&z<437.3||x>242.7&&x<330.8&&z>389.2)?powerLevel(x):-99};
function powerGarage(){
  const stuff={brick:'#7c483c',cap:'#aaa79e',foot:'#8f8c84'},lids=surface(chunkAt(287,414),'roof').trim,street=(x,z)=>min(elevation(x,z),powerLevel(x)-.1);
  // A piece of the wall from a to b: `n` is the way out, `high` its top over the roof, or over the ground if it is a `low` one.
  const piece=(a,b,[nx,nz],high,low,free)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),set=hallSurface(...a),P=(p,v,y)=>[p[0]+nx*v,y,p[1]+nz*v],out=(p,q)=>street(p[0]+(q[0]-p[0])/l*.7+nx*.5,p[1]+(q[1]-p[1])/l*.7+nz*.5),ga=out(a,b),gb=out(b,a),ya=(low?ga:powerLevel(a[0]))+high,yb=(low?gb:powerLevel(b[0]))+high,h=.17;
    const face=(v,p,q,lo,Lo,hi,Hi,c,kind)=>{const [x,y,z]=P(p,v,lo),[X,Y,Z]=P(q,v,Lo);hallFace(set,[[X,Y,Z,l,Lo-ga],[x,y,z,0,lo-ga],[...P(p,v,hi),0,hi-ga],[...P(q,v,Hi),l,Hi-ga]],c,kind)};
    const turned=(b[0]-a[0])*nz-(b[1]-a[1])*nx>0,[p,q,gp,gq,yp,yq]=turned?[a,b,ga,gb,ya,yb]:[b,a,gb,ga,yb,ya];
    face(h,p,q,gp-.5,gq-.5,yp-.1,yq-.1,stuff.brick,wallKinds.brick);face(-h,q,p,gq-.5,gp-.5,yq-.1,yp-.1,stuff.brick,wallKinds.brick);
    for(const [e,y,g,on] of [[a,ya,ga,free===0],[b,yb,gb,free===1]])if(on)for(const s of [-h,h])hallFace(set,[[...P(e,s,g-.5),0,0],[...P(e,-s,g-.5),h*2,0],[...P(e,-s,y-.1),h*2,y-g],[...P(e,s,y-.1),0,y-g]],stuff.brick,wallKinds.brick);
    if(!low)face(h+.04,p,q,gp-.5,gq-.5,gp+.3,gq+.3,stuff.foot,wallKinds.concrete);
    const w=h+.07;quadTint.set(stuff.cap);roofFace(lids,[P(a,-w,ya),P(b,-w,yb),P(b,w,yb),P(a,w,ya)],quadTint);
    for(const s of [-w,w])roofFace(lids,[P(a,s,ya-.16),P(b,s,yb-.16),P(b,s,yb),P(a,s,ya)],quadTint);
    const foot=min(ga,gb)-.4;solidPart([P(a,-h,0),P(b,-h,0),P(b,h,0),P(a,h,0)].map(([x,,z])=>[x,z]),foot,max(ya,yb)-foot);
  };
  const run=(a,b,n,{high=1.1,low=false,piers=true,free}={})=>{
    // Each reaches round its corners.
    const L=hypot(b[0]-a[0],b[1]-a[1]),o=.17/L,l=L+.34,k=max(1,round(l/9.4)),at=t=>[lerp(a[0],b[0],t*(1+2*o)-o),lerp(a[1],b[1],t*(1+2*o)-o)];
    for(let i=0;i<k;i++)piece(at(i/k),at((i+1)/k),n,high,low,free);
    if(piers)for(let i=0;i<=k;i++){const [x,z]=at(i/k);prism(lids,oblong(axes(x,z),-.25,.25,-.25,.25),street(x+n[0]*.5,z+n[1]*.5)-.5,powerLevel(x)+high+.03,stuff.cap)}
  };
  const N=[0,-1],E=[1,0],S=[0,1],W=[-1,0];
  run([242.8,389.7],[252,389.7],N);run([242.8,394.5],[242.8,389.7],W,{piers:false});run([239.9,394.5],[242.8,394.5],N,{piers:false});
  run([252,389.7],[252,395],E,{piers:false,free:1});run([259.8,395],[259.8,389.3],W,{piers:false,free:0});run([259.8,389.3],[330,389.3],N);run([330,389.3],[330,394.5],E,{piers:false});run([330,394.5],[333.4,394.5],N,{piers:false});
  run([333.4,394.5],[333.4,432.5],E);run([331,432.5],[333.4,432.5],S,{piers:false,free:0});run([333.4,434.1],[331,434.1],N,{piers:false,free:1});run([333.4,434.1],[333.4,437.2],E,{piers:false});
  run([333.4,437.2],[330.7,437.2],S,{piers:false});run([330.7,437.2],[330.7,440.2],E,{piers:false});run([330.7,440.2],[243.4,440.2],S);run([243.4,440.2],[243.4,436.4],W,{piers:false});run([243.4,436.4],[239.9,436.4],S,{piers:false});run([239.9,436.4],[239.9,394.5],W);
  // The sidewalks reach to the walls.
  for(const q of [[239.6,386.9,252,386.9,252,389.2,242.7,389.2,242.7,394.4,239.6,394.4],[259.8,386.9,336.2,386.9,336.2,389.2,259.8,389.2],[336.1,393,338.4,393,340.1,423.4,337.6,423.4],[333.5,423.4,339.1,423.4,339.4,431.4,339.2,431.4,339.4,437.5,333.5,437.5]])drape(q,'street','#d4c5ac',.085);
  // The pits. The one on the east widens towards the south, as the sidewalk of Brook Street bends away.
  for(const [o,O,i,z,Z,n] of [[335.95,337.45,333.6,394.3,423.2,E],[238,238,239.7,394.6,436.2,W]]){
    drape([i,z,o,z,O,Z,i,Z],'street','#4b4844',.03);const plain={high:.95,low:true,piers:false};
    run([o,z],[O,Z],n,plain);run([i,z],[o,z],N,plain);run([i,Z],[O,Z],S,plain);
    solidPart([[i,z],[o,z],[O,Z],[i,Z]],elevation((i+O)/2,Z)-1,1.9);
  }
  // Lamps on square posts.
  for(const [x,z] of [[287.6,389.8],[325.4,389.8],[252.4,423],[287,424],[298,401.2]]){
    const y=elevation(x,z+.6),at=axes(x,z);prism(lids,oblong(at,-.1,.1,-.1,.1),y-.2,y+7.2,'#3c332e');prism(lids,oblong(at,-.22,.22,-.2,1),y+7.05,y+7.25,'#3c332e');solidPart(oblong(at,-.14,.14,-.14,.14),y,7.2);
  }
}
