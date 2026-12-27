// Prospect Street and the hill below it, from photographs of 2019 to 2026: the List Art Building,
// Carr House, Wilbour Hall, the Athenaeum and what the houses on Waterman Street have of their own. Words as in looks.js; `wallAxis`, `slab_` and `glazing` are in risd.js.

// ---------- List Art Building, Philip Johnson, 1971
// A blank box behind tall piers. They carry the top floor, which hangs 5 m out over the west side, with two loggias, five slots
// behind concrete fins and a saw of skylights: two for the big studios and five small ones. The gallery is the low block in front.
const listTan='#c4b8a2',listShade='#a5977f',listGlass='#2b3438';
hallLooks.set('List Art Building',{f:1,H:13.2,floorAt:-5.75,base:.1,plan:[-180.6,-75.7,-167.3,-75.7,-167.4,-60.6,-161.1,-60.5,-161.3,-37.4,-167.1,-37.5,-167.3,-20.3,-180.6,-20.3],front:'w',at:0,
  w:'concrete',c:listTan,t:listTan,win:'none',roof:'none',cor:'none',baseBand:0,baseColor:listTan,baseWall:'concrete',door:null,extra:listArt});
function listArt(hall){
  const {trimSet:set,top:S,wall}=hall,T=S+5.9,west=wallAxis([-180.6,-20.3],[-180.6,-75.7]),face=wallAxis([-185.5,-20.3],[-185.5,-75.7]),north=-75.7,south=-20.3;
  const solid=(q,low,high,from)=>{const b=partWall(q,low,high,hall.name);if(from)b.underside=max(.01,low-b.base);return b};
  // The top floor, its soffit and its flat roof.
  const over=[[-185.5,north],[-167.3,north],[-167.3,south],[-185.5,south]];
  masonry(over,S,T,listTan,'concrete');flatFace(set,[...over].reverse(),S,listShade);flatFace(set,over,T-.02,'#d8d5cc');solid(over,S,T,S-wall.base);
  masonry([[-167.4,-60.6],[-161.1,-60.5],[-161.3,-37.4],[-167.3,-37.5]],S,S+3.7,listTan,'concrete');flatFace(set,[[-167.4,-60.6],[-161.1,-60.5],[-161.3,-37.4],[-167.3,-37.5]],S+3.68,'#d8d5cc');
  // Skylights: glass towards the north, a long slope of concrete behind it.
  const L=-183.4,R=-168.3,tooth=(n,s,run,rise)=>{
    const P=(x,y,z)=>[x,y,z],Y=T+rise,tint=(c,q)=>{skyTint.set(c);roofFace(set,q,skyTint)};
    tint('#a7c0c4',[P(R,T,n),P(L,T,n),P(L,Y,n+run),P(R,Y,n+run)]);tint('#dcd9d0',[P(L,T,s),P(R,T,s),P(R,Y,n+run),P(L,Y,n+run)]);
    tint(listTan,[P(L,T,n),P(L,T,s),P(L,Y,n+run)]);tint(listTan,[P(R,T,s),P(R,T,n),P(R,Y,n+run)]);
    for(let i=1;i<7;i++){const x=lerp(L,R,i/7);tint('#7d9094',[P(x+.05,T,n-.03),P(x-.05,T,n-.03),P(x-.05,Y,n+run-.03),P(x+.05,Y,n+run-.03)])}
  };
  tooth(-75.4,-64.4,2.7,4.5);tooth(-64.4,-52.2,2.7,4.5);
  for(const [n,s] of [[-51.6,-44.4],[-44.2,-38.4],[-38.2,-32.8],[-32.6,-26.7],[-26.5,-20.7]])tooth(n,s,1.3,2.3);
  solid([[L,-75],[R,-75],[R,-53],[L,-53]],S,T+3,S-wall.base);
  // Piers every six metres; the gallery stands where the third from the north would be.
  for(const i of [0,1,2,3,4,5,6,8,9]){const u=.75+i*5.99,q=oblong(face,u-.65,u+.65,-1.5,0),y=min(...q.map(p=>elevation(...p)));prism(set,q,y-.4,S,listTan,false);solidPart(q,y-.4,S-y+.4)}
  // Two loggias on Waterman Street's end of the top floor.
  for(const [u,U] of [[47.2,51.4],[35.3,39.6]]){
    plate(set,face,u,U,S+1.2,S+4.4,'#4c4438',.05);plate(set,face,u+.35,U,S+1.2,S+3.3,listShade,.07);plate(set,face,u+.35,u+1.5,S+1.2,S+3.3,listGlass,.09);plate(set,face,u,U,S+1.95,S+2.05,'#22272a',.12);
  }
  // Tall slots that look south along the wall from behind a fin.
  for(const u of [5.6,12.6,15.6,24,27]){
    const q=[face(u,0),face(u+1.25,0),face(u+1.25,1.05)];prism(set,q,S+.7,S+4.7,listTan);flatFace(set,[...q].reverse(),S+.7,listShade);
    const f=wallAxis(face(u,0),face(u+1.25,1.05));plate(set,f,.25,f.l-.35,S+1.3,S+4.1,listGlass,.04);
  }
  // Under the soffit a band of glass, with boxes that lean out of it.
  plate(set,west,14.4,54.9,S-3,S,listGlass,.05);
  for(let i=0;i<10;i++){const u=14.8+i*4.05;slab_(set,west,u,u+2.5,0,1,S-4.2,S-2.75,listTan);flatFace(set,oblong(west,u,u+2.5,0,1).reverse(),S-4.2,listShade);glazing(hall,west,u+.1,u+2.4,S-2.75,S,{c:'#3a4448',bay:1.15,v:.85});for(const e of [u+.1,u+2.4])slab_(set,west,e-.05,e+.05,0,.86,S-2.75,S,listGlass)}
  // Nine windows at the College Street end, in three stacks.
  for(const u of [6.4,9.1,11.8]){slab_(set,west,u-1.05,u+1.05,0,.6,S-9,S-3,listTan);for(const y of [S-8,S-5.4])glazing(hall,west,u-.95,u+.95,y,y+1.7,{c:'#3a4448',bay:.95,v:.64})}
  // The way in: glass doors behind the piers, under a room that hangs between them.
  const g=elevation(-183,-48);slab_(set,west,18.9,36,0,3.3,g+3.7,g+8.2,listTan);flatFace(set,oblong(west,18.9,36,0,3.3).reverse(),g+3.7,listShade);solid(oblong(west,18.9,36,0,3.3),g+3.7,g+8.2,g+3.7-wall.base);
  glazing(hall,west,20.5,35.2,g-.2,g+3.7,{c:'#33393b',bay:1.8});
  // The gallery with its terrace and the rail along it.
  const box=[[-198.4,-70.2],[-180.6,-70.2],[-180.6,-55.7],[-198.4,-55.7]],low=min(...box.map(p=>elevation(...p)))-.4,up=elevation(-198.4,-70.2)+5.2;
  masonry(box,low,up,listTan,'concrete');flatFace(set,box,up-.05,'#b9b2a4');solid(box,low,up);
  railings(set,[[-185.6,-70],[-198.2,-70],[-198.2,-55.9],[-185.6,-55.9]],up,.75,'#2f3335',2.4,2.4);
  // A row of small windows high on the side of the drive to the John Hay Library.
  const east=wallAxis([-167.3,-75.7],[-167.4,-60.6]);for(let i=0;i<6;i++)plate(set,east,3+i*1.9,4.1+i*1.9,S-1.2,S-.1,listGlass,.05);
}

// ---------- Shared: iron on a low kerb, and steps between two levels.
const prospectGranite='#a5a198',prospectCap='#bdb9ae',redSeam='#b0443a';
function kerbFence(line,h=.95,c='#86756a'){
  for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],f=wallAxis(a,b),n=max(1,round(f.l/3));
    for(let j=0;j<n;j++){const u=j*f.l/n,U=(j+1)*f.l/n,p=f(u),q=f(U),y=elevation(...p),Y=elevation(...q);prism(stoneSet(...p),oblong(f,u,U,-.13,.13),min(y,Y)-.4,max(y,Y)+.2,c);ironRail(p,q,y+.2,Y+.2,h)}
  }
}
// From v0 at height y down to a floor at y1 or to the ground.
function stepsBetween(k,set,f,u0,u1,v0,y,y1,{c='#b8b4a9',cheek,run=.32}={}){
  const n=max(2,Math.ceil((y-y1)/.18)),r=(y-y1)/n,v1=v0+(n-1)*run,P=(u,v,h)=>{const [x,z]=f(u,v);return [x,h,z]};
  for(let i=1;i<n;i++)k.step(oblong(f,u0,u1,v0+(i-1)*run,v0+i*run),y1-.4,y-i*r,c);
  if(cheek)for(const [a,b] of [[u0-.36,u0],[u1,u1+.36]]){
    const e=v1+.25,at=v=>lerp(y+.2,y1+.32,(v-v0)/(e-v0));skyTint.set(cheek);for(const u of [a,b])roofFace(set,[P(u,v0,y1-.4),P(u,e,y1-.4),P(u,e,at(e)),P(u,v0,at(v0))],skyTint);
    roofFace(set,[P(a,e,y1-.4),P(b,e,y1-.4),P(b,e,at(e)),P(a,e,at(e))],skyTint);skyTint.multiplyScalar(1.12);roofFace(set,[P(a,v0,at(v0)),P(b,v0,at(v0)),P(b,e,at(e)),P(a,e,at(e))],skyTint);
    k.solid(oblong(f,a,b,v0,(v0+e)/2),y1-.4,at(v0));k.solid(oblong(f,a,b,(v0+e)/2,e),y1-.4,at((v0+e)/2));
  }
  for(const u of [u0+.1,u1-.1])handrail(set,f,u,v0+.02,y,v1-.05,y-(n-1)*r);
  return v1;
}

// ---------- Robinson Hall's raised terrace on Waterman Street
// The porch opens on it, seven steps down; it has a granite wall and a rail to the street, and steps at both of its ends.
function robinsonTerrace(k,f,set,floor){
  const y=floor-1.05,v=stepsBetween(k,set,f,-1.35,1.35,3.3,floor,y,{c:'#c4bfb2',cheek:prospectCap}),front=9.25,half=3.6,low=k.lowest(k.area(f,-half,half,v,front))-.4;
  k.step(k.area(f,-half,half,v,front),y-.16,y,'#cfc6a8');prism(set,k.area(f,-half,half,v,front),low,y-.16,prospectGranite,false);k.solid(k.area(f,-half,half,v,front),low,y).step=true;
  k.step(k.area(f,-1.35,1.35,3.2,v+.05),y-.3,y,'#cfc6a8');
  k.box(f,-half-.1,half+.1,front-.12,front+.12,y-.24,y+.06,prospectCap);ironRail(f(-half+.25,front-.05),f(half-.25,front-.05),y+.05,y+.05,.8,y-.2);
  for(const s of [-1,1]){
    k.box(f,s*half-.26,s*half+.26,front-.26,front+.26,low,y+.14,'#8d8a83');
    const [x,z]=f(s*half,front-2),end=northFace(x,z,s,0),foot=elevation(...end(0,1.6));stepsBetween(k,set,end,-1.55,1.55,0,y,foot,{cheek:prospectGranite});
  }
  // Low granite along the sidewalk, with iron on it, as far as the drive on one side and the corner on the other.
  for(const line of [[[-104.3,-100.35],[-91.8,-100.45]],[[-76.6,-100.6],[-63,-100.9]]]){westWall(line,.42,{c:prospectGranite,cap:prospectCap,skin:'ashlar',half:.2,fence:.62});for(const p of line)westPier(...p,1.15,.27,prospectGranite,prospectCap)}
  return {v:front-.02,y:y+.12};
}

// ---------- The Corliss–Brackett House, 1875–82
// The corner of Prospect and Angell Streets goes up a storey higher, with a balcony under each of its windows. The roofs are a
// skirt of red metal round a flat top with a balustrade.
function corlissBrackett(hall){
  const {set,trimSet,wall,name,top:S,trim,color}=hall,q=[[-97.85,-175.4],[-88.7,-175.4],[-88.7,-167.3],[-97.8,-167.3]],T=S+4.5;
  eachEdge(q,(a,b)=>{
    const f=wallAxis(a,b),west=f.nx<-.9,two=!west&&abs(f.nz)>.9;hallWall(set,a,b,S-.1,T,color,1,{...paneOf(two?'one':'pair',4.6,f.l/(two?2:1),trim,{},{h:2.75,sill:.95}),count:two?2:1},S-.1);
    if(f.nz>.5)return;
    for(const u of two?[.25,.75]:[.5]){
      const m=u*f.l,w=two?1.15:1.35;slab_(trimSet,f,m-w,m+w,0,.95,S+.3,S+.5,trim);flatFace(trimSet,oblong(f,m-w,m+w,0,.95).reverse(),S+.3,trim);
      for(const s of [-1,1])slab_(trimSet,f,m+s*(w-.3)-.14,m+s*(w-.3)+.14,0,.6,S-.1,S+.3,trim);
      railings(trimSet,[f(m-w+.08,.05),f(m-w+.08,.88),f(m+w-.08,.88),f(m+w-.08,.05)],S+.5,.55,trim,.26,4);
    }
  });
  moulding(trimSet,q,T-.55,T-.12,.08,trim);moulding(trimSet,q,T-.12,T+.24,.75,trim);brackets(trimSet,q,T-.12,.7,.16,.34,.5,trim);
  const crown=mansard(set,q,T+.2,1,redSeam,wallKinds.seam,2,'#46444a');railings(trimSet,[...crown,crown[0]],T+1.2,.72,trim,.3);partWall(q,wall.base,T+1.2,name);
  const deck=hall.reach;for(const [x,z,y,w] of [[-93.3,-174.2,T+4.8,1.8],[-85.2,-173,deck+3,1.4],[-83.8,-161.2,deck+2,1.4],[-93.4,-158.1,deck+3,1.6],[-74.5,-162.4,deck+1.6,1.6]])chimney(set,trimSet,x,z,1,0,y>T?T:S,y,w,.95,color,trim);
  // Granite with a pier at each end along both streets; it opens at the walk to the door.
  for(const line of [[[-83,-176.95],[-105.15,-176.95],[-105.15,-169]],[[-105.15,-165.4],[-105.15,-143.3],[-85,-143.4]]]){westWall(line,.8,{c:prospectGranite,cap:prospectCap,skin:'ashlar',half:.24,step:6});for(const p of line)westPier(...p,1.25,.36,prospectGranite,prospectCap)}
}

// ---------- 70 and 72 Waterman Street
// One iron fence on a low kerb runs before both houses, with a hedge behind it at the first; steps go up between granite posts.
function watermanFences(hall){
  kerbFence([[-46.2,-101.25],[-31.7,-101.35]]);kerbFence([[-29.2,-100.72],[-17.1,-100.75]]);
  for(const p of [[-46.2,-101.25],[-39.5,-101.3],[-31.7,-101.35]])westPier(...p,1.35,.2,prospectGranite,prospectGranite);
  const set=surface(chunkAt(-38,-102),'roof');skyTint.set('#4f7338');clippedHedge(set,[-46,-101.85],[-31.9,-101.95],.95,.36,penRandom(70));
}

// ---------- Wilbour Hall
// The pavilion at the corner of George Street that the walk to the Rockefeller Library passes, a timbered bay over the door
// with a balcony, and three different dormers on the side of the library.
function wilbourHall(hall){
  const {set,trimSet,front,top,levels,color,look}=hall,wood='#5a3027',cream='#d8bb82',slate=look.rc,k=northKit(hall),f=northFace(...front(-hall.spot.mid,0),hall.spot.nx,hall.spot.nz);
  squareTower(hall,{u:-5.15,v:-2.6,r:2.78,up:2.9,capH:3.7,win:'one',count:2,corbel:.2,t:'#b98d75'});
  frontDormer(hall,{u:5.2,w:2.5,h:2.1,kind:'ped',win:'pair',wall:color,up:.1,back:.2});
  // Timber: posts and rails with crosses between them, two rows of windows, and the balcony between those.
  const y0=levels[1]+.1,y1=top+2.3,mid=top-.1,bar=(u,y,U,Y,w=.13)=>k.bar(f,u,y,U,Y,w,1.17,wood);
  for(const y of [y0+.08,y0+.75,mid-.35,mid+.1,y1-.5,y1-.06])bar(-2.2,y,2.2,y,.17);
  for(const u of [-2.12,-1.06,0,1.06,2.12])bar(u,y0,u,y1);
  for(let i=0;i<4;i++){const u=-2.12+i*1.06,x=u+.53;for(const y of [y0+.8,mid+.2])k.poly(f,[[x-.36,1.14,y],[x+.36,1.14,y],[x+.36,1.14,y+1.6],[x-.36,1.14,y+1.6]],'#2f3d48');bar(u,y0+.1,u+1.06,y0+.75,.09);bar(u+1.06,y0+.1,u,y0+.75,.09)}
  slab_(trimSet,f,-2.35,2.35,1.05,1.75,mid-.1,mid+.02,wood);flatFace(trimSet,oblong(f,-2.35,2.35,1.05,1.75).reverse(),mid-.1,wood);ironRail(f(-2.3,1.7),f(2.3,1.7),mid,mid,.7,mid).underside=.01;
  for(const [u,h] of [[-1.1,1.2],[0,2.6],[1.1,1.2]])bar(u,y1,u,y1+h);bar(-1.7,y1+.75,1.7,y1+.75);for(const s of [-1,1])bar(s*1.9,y1+.05,s*.1,y1+1.9,.1);
  const north=wallAxis([-135.2,68],[-120.9,68.9]),at=(u,v,o)=>{const [x,z]=north(u,v);dormer(set,trimSet,x,z,north.nx,north.nz,top+.1,{trim:look.wt,roof:slate,...o})};
  at(9.1,-.9,{w:2.2,h:2.2,back:2.6,kind:'ped',win:'one',wall:color});at(2.4,-.5,{w:2.1,h:1.9,back:2.6,kind:'ped',win:'one',wall:color});
  at(5.7,.12,{w:2.5,h:2,back:3.4,kind:'gable',win:'one',wall:cream});
  for(const u of [-1.2,-.4,.4,1.2])k.bar(northFace(...north(5.7,0),north.nx,north.nz),u,top+.15,u,top+(abs(u)>1?2:2.7),.13,.17,wood);k.bar(northFace(...north(5.7,0),north.nx,north.nz),-1.25,top+2.05,1.25,top+2.05,.14,.18,wood);
  chimney(set,trimSet,...north(1.7,-3.2),north.ux,north.uz,top,top+6.6,1.5,.9,color);chimney(set,trimSet,...north(8,-7.5),north.ux,north.uz,top+4,top+6.2,1.1,.8,color);
}

// ---------- The Providence Athenaeum, William Strickland, 1838
// Two Doric columns in a deep porch, its back wall pale and the door green. Steps come down between granite blocks with lamps on
// them; the Richmond Fountain of 1873 stands at the sidewalk in an iron fence.
function athenaeumPorch(hall){
  const {trimSet,floor,spot,name,wall}=hall,k=northKit(hall),[x,z]=hall.front(-spot.mid,0),f=northFace(x,z,spot.nx,spot.nz),half=7.8,D=1.3,open=4.7,stone='#aaa69f',pale='#c9c6bb',H=6.1,top=hall.top;
  const block=(a,b,v,V,y,Y,skin='ashlar')=>masonry(k.area(f,a,b,v,V),y,Y,stone,skin),low=k.lowest(k.area(f,-half,half,0,D))-.4;
  block(-half,half,0,D,low,floor-.02,'rubble');k.step(k.area(f,-half,half,0,D),floor-.1,floor,'#b9b5ab');k.solid(k.area(f,-half,half,0,D),low,floor).step=true;
  for(const s of [-1,1]){const a=min(s*open,s*half),b=max(s*open,s*half);block(a,b,0,D,floor,floor+H);partWall(k.area(f,a,b,0,D),wall.base,top,name)}
  k.poly(f,[[-open,.05,floor],[open,.05,floor],[open,.05,floor+H],[-open,.05,floor+H]],pale);block(-half,half,0,D,floor+H,top+.02);flatFace(trimSet,k.area(f,-open,open,0,D),floor+H,'#8f8c84');k.over(k.area(f,-open,open,0,D),floor+H,top);
  k.box(f,-half-.1,half+.1,0,D+.12,floor+H+1,floor+H+1.12,stone);k.box(f,-1,1,D-.75,D-.05,top+half*.27-.2,top+half*.27+1,stone);
  const row=[f(-2.35,D-.5),f(2.35,D-.5)];columns(trimSet,row,floor,floor+H,.44,'#b4b0a8');for(const [a,b] of row)solidPart(ringOf(a,b,.5,4,PI/4),floor-.8,7);
  hall.porch=k.door(f,0,floor,{v:.06,pair:true,tall:3.1,leaf:'#1f4a3e',color:'#8f8c84'});
  const end=stepsBetween(k,trimSet,f,-1.35,1.35,D,floor,elevation(...f(0,D+2.8)),{c:'#b5b1a7',run:.3});
  for(const s of [-1,1]){
    const a=min(s*1.4,s*2.6),b=max(s*1.4,s*2.6),q=k.area(f,a,b,D,D+1.3);block(a,b,D,D+1.3,low,floor+.3);k.box(f,a-.05,b+.05,D,D+1.35,floor+.3,floor+.42,'#b9b5ab');k.solid(q,low,floor+.42);
    const [X,Z]=f(s*2,D+.65),y=floor+.42;lathe(trimSet,X,Z,[[.3,y],[.16,y+.3],[.06,y+.7],[.05,y+2.1]],6,[northIron]);lathe(trimSet,X,Z,[[.12,y+2.1],[.2,y+2.6]],6,['#f0e3bd']);lathe(trimSet,X,Z,[[.25,y+2.6],[.05,y+2.95],[0,y+3.1]],6,[northIron]);
  }
  // The fountain: a gabled stone with a round arch, and a basin in its shade.
  const v=6.2,V=7.35,g=k.lowest(k.area(f,-1.3,1.3,v,V)),c='#9a958c',dark='#6d6a64',arch=(r,h,o,c)=>k.poly(f,[[-r,o,g],[r,o,g],...Array.from({length:9},(_,i)=>[r*cos(i*PI/8),o,g+h+r*sin(i*PI/8)])],c);
  k.box(f,-1.35,1.35,v,V-.12,g-.4,g+2.9,c);for(const s of [-1,1]){k.box(f,s*1.3-.16,s*1.3+.16,v+.05,V,g-.4,g+2.1,c);k.poly(f,[[0,V-.05,g+4],[s*1.6,V-.05,g+2.9],[s*1.6,v-.1,g+2.9],[0,v-.1,g+4]],'#b3aea4')}
  k.poly(f,[[-1.5,V-.1,g+2.88],[1.5,V-.1,g+2.88],[0,V-.1,g+3.92]],c);k.box(f,-1.6,1.6,v-.1,V-.05,g+2.75,g+2.9,'#b3aea4');
  arch(1,1.15,V-.08,'#b3aea4');arch(.82,1.15,V-.05,dark);arch(.5,1.05,V-.02,'#45433f');k.box(f,-.62,.62,V-.12,V+.25,g-.2,g+.55,c);k.box(f,-.3,.3,V-.1,V+.12,g+.95,g+1.12,c);k.solid(k.area(f,-1.4,1.4,v,V),g-.4,g+3.4);
  // The fence opens at the two ends of the brick walk, and shrubs grow behind it.
  for(const [a,b] of [[-10.2,-1.5],[1.5,10.1],[13.4,16.6]])kerbFence([f(a,7.1),f(b,7.1)],1,'#8b857b');
  for(const [a,b] of [[-7.6,-1.6],[1.6,9.8]])clippedHedge(surface(chunkAt(x,z),'roof'),f(a,6.3),f(b,6.3),.8,.5,penRandom(1838));
}

// ---------- Slate in bands: on the old block of the Salomon Center and along the roofs of Sayles Hall
// A skirt of four stripes, grey and rose by turns, up to a flat top. It is where the look has no roof of its own.
function bandedRoof(hall,rise,deep,grey,rose){
  const {set,trimSet,q,top}=hall,ring=k=>k?pairsOf(inset(q.flat(),deep*k)):widen(q,.9)||q,y=k=>top+(k?rise*k+.25:.1);
  for(let i=0;i<4;i++){const a=ring(i/4),b=ring((i+1)/4),A=y(i/4),B=y((i+1)/4);eachEdge(a,(p,r,j)=>{const c=b[j],d=b[(j+1)%b.length];slopeFace(set,[[p[0],A,p[1]],[r[0],A,r[1]],[d[0],B,d[1]],[c[0],B,c[1]]],i%2?rose:grey)})}
  const flat=ring(1);capRoof(set,flat,y(1),'#46474d');moulding(trimSet,flat,y(1)-.05,y(1)+.12,.1,'#3a3a3e');hall.reach=y(1);hall.wall.h=y(1)-hall.wall.base;
}
// Two stripes along both slopes of a roof, and round the ends of a hipped one.
function roseSlate(hall,slate,rose){
  for(const w of hall.wings)for(const [a,b] of [[.13,.2],[.46,.6]])for(const s of [-1,1]){
    const P=(k,e)=>{const v=w.mid+s*w.half*(1-k),u=e<0?w.u0+(w.run||0)*k:w.u1-(w.run||0)*k,[x,z]=w.at(u,v);return [x,w.y+w.half*k*w.pitch+.05,z]};
    const q=[P(a,-1),P(a,1),P(b,1),P(b,-1)];slopeFace(hall.set,s>0?q:[q[1],q[0],q[3],q[2]],rose);
    if(w.run){const E=(k,t)=>{const [x,z]=w.at(s<0?w.u0+w.run*k:w.u1-w.run*k,w.mid+t*w.half*(1-k));return [x,w.y+w.half*k*w.pitch+.05,z]},e=[E(a,-1),E(a,1),E(b,1),E(b,-1)];slopeFace(hall.set,s<0?e:[e[1],e[0],e[3],e[2]],rose)}
  }
}

// Its front on Benefit Street, in the frame f with u to the right of whoever looks at it: a wide gable over a shop window and the
// door, a dormer under a hipped roof beside it over another shop window, timber with plaster between, and shingles.
function carrBenefitFront(hall,k,f){
  const {set,trimSet,wall,name,floor,levels,top,q,look}=hall,wood='#46302f',cream='#eae2cc',green='#3d4a42',shingle='#c69d78',slate=look.rc,L=levels[1];
  const pane=(u,y,w,h,v,kind='one')=>k.pane(f,u,y,w,h,kind,{t:wood,c:wood,v}),beam=(u,y,U,Y,w=.18,v=.1)=>k.bar(f,u,y,U,Y,w,v,wood);
  for(const [u,w,n] of [[-5.2,4,3],[2.35,4.5,4]]){
    const a=u-w/2,b=u+w/2,y=floor-.15;k.box(f,a,b,0,.3,y,y+.95,green);k.box(f,a-.1,b+.1,0,.38,y+.88,y+1,'#5d7a68');k.box(f,a,b,0,.25,y+1,y+3.4,'#2c2523');k.box(f,a-.12,b+.12,0,.46,y+3.4,y+3.85,green);
    for(let i=0;i<n;i++)k.pane(f,a+(i+.5)*w/n,y+1.05,w/n-.06,2.3,'one',{t:wood,c:wood,v:.27,fill:.88});for(let i=0;i<n;i++)k.box(f,a+(i+.5)*w/n-w/n*.36,a+(i+.5)*w/n+w/n*.36,.3,.34,y+.2,y+.7,'#516156');
  }
  k.box(f,-3.05,-1.05,0,.06,floor-.1,floor+3.35,'#2a201e');k.door(f,-2.05,floor,{leaf:'#221f20',color:wood,v:.04});k.flight(f,-2.9,-1.2,.05,floor,{c:'#8a5a4c',rail:null});
  for(const u of [-5.3,-1.95])for(const s of [-.5,.5])pane(u+s,L+.75,1.02,2.15,.08);pane(7,L+.75,1.05,2.1,.08);
  // Plaster and timber beside the gable.
  k.box(f,.95,4.45,0,.05,L+.1,top-.3,cream);for(const u of [1,4.4])beam(u,L+.1,u,top-.3,.2);for(const y of [L+.7,top-1.2])beam(1,y,4.4,y,.2);beam(2.7,L+.7,2.7,top-.3,.2);
  for(const u of [1.8,3.6])pane(u,L+.8,1.05,2.1,.13);for(let i=0;i<3;i++){beam(1.05+i*.55,top-1.15,1.5+i*.55,top-.35,.13);beam(4.35-i*.55,top-1.15,3.9-i*.55,top-.35,.13)}
  // The wide gable, a little out over the wall.
  const m=-3.45,half=4.5,pitch=1.3,v=.45,o=(u,w)=>f(m-w,-u),peak=top+half*pitch,edge=y=>half-(y-top)/pitch;
  k.box(f,m-half,m+half,0,v,top-.35,top+.02,wood);wingRoof(set,o,[-v,8,-half,half],top,pitch,{kind:'gable',keep:true,color:slate,gable:shingle,gableKind:wallKinds.shingle,over:.45,foot:wall.base,plan:q,gableWin:null});
  const V=v+.07;for(const s of [-1,1]){
    beam(m+s*half,top-.1,m,peak-.1,.42,V+.05);k.poly(f,[[m+s*2,top+.35,V-.03],[m+s*(edge(top+.35)-.1),top+.35,V-.03],[m+s*2,top+3,V-.03]].map(([a,h,c])=>[a,c,h]),cream);
    for(let i=0;i<4;i++)beam(m+s*2,top+.55+i*.55,m+s*(2.35+(3-i)*.32),top+.95+i*.6,.15,V);k.box(f,m+s*3.4-.12,m+s*3.4+.12,0,v+.25,top-1,top,wood);
  }
  k.box(f,m-1.85,m+1.85,v,v+.6,top+.35,top+.6,wood);k.box(f,m-1.75,m+1.75,v,v+.5,top+.6,top+2.3,wood);k.box(f,m-1.95,m+1.95,v,v+.68,top+2.3,top+2.75,wood);for(let i=0;i<4;i++)pane(m-1.29+i*.86,top+.65,.84,1.6,v+.53);
  beam(m-edge(top+3.45),top+3.45,m+edge(top+3.45),top+3.45,.2,V);k.poly(f,[...Array.from({length:9},(_,i)=>[m+.95*cos(i*PI/8),V+.02,top+3.6+.95*sin(i*PI/8)])],wood);k.poly(f,[...Array.from({length:9},(_,i)=>[m+.78*cos(i*PI/8),V+.04,top+3.65+.78*sin(i*PI/8)])],'#33424d');
  for(const a of [-.45,0,.45])beam(m,top+3.65,m+a*1.5,top+3.65+(a?.55:.78),.05,V+.06);
  // The dormer with its hipped roof, and one like the ridge of a gable on top of it.
  const c=2.7,w=2,y=top+2.5;k.slab(f,c-w,c+w,-3.6,.12,top-.3,y,cream,0);for(const u of [c-w+.1,c-1.1,c+1.1,c+w-.1])beam(u,top-.3,u,y,.18,.2);beam(c-w,y-.35,c+w,y-.35,.18,.2);beam(c-w,top+.35,c+w,top+.35,.2,.2);
  k.box(f,c-1.15,c+1.15,.12,.5,top+.4,top+2.05,wood);for(const s of [-.55,.55])pane(c+s,top+.5,1.06,1.5,.53);
  k.slope(f,[[c-w-.45,.6,y-.15],[c+w+.45,.6,y-.15],[c+.55,-1.3,y+1.9],[c-.55,-1.3,y+1.9]],slate,9);k.slope(f,[[c+w+.45,.6,y-.15],[c+w+.45,-4,y-.15],[c,-4,y+2.6],[c,-1.3,y+2.6],[c+.55,-1.3,y+1.9]],slate,9);k.slope(f,[[c-w-.45,-4,y-.15],[c-w-.45,.6,y-.15],[c-.55,-1.3,y+1.9],[c,-1.3,y+2.6],[c,-4,y+2.6]],slate,9);k.poly(f,[[c-.55,-1.28,y+1.9],[c+.55,-1.28,y+1.9],[c,-1.28,y+2.6]],wood);
  partWall(k.area(f,c-w,c+w,-3.6,-.1),top-.5,y+1,name);
}
// ---------- Carr House, Edward Banning, 1885
// Rough stone, then shingles, then dark timber and plaster in a tall gable on Waterman Street; copper bays with bellied feet, a
// stone tower at the corner of Benefit Street under a copper lantern and a slate cone, and tall chimneys of brick.
function carrHouse(hall){
  const {set,trimSet,wall,name,floor,levels,top,q,look}=hall,k=northKit(hall),wood='#46302f',cream='#eae2cc',copper='#6fa08d',slate=look.rc,brick='#8c4238',glass='#2c3a45';
  const A=wallAxis([-361.3,-137.8],[-354.1,-140.1]),B=wallAxis([-354.1,-140.1],[-347,-141.4]),W=wallAxis([-356.7,-118.8],[-361.3,-137.8]),E=wallAxis([-344.2,-139.7],[-339.4,-123.3]);
  // A dark bar on a wall, from u, y to U, Y.
  const bar=(f,v,u,y,U,Y,w=.16,c=wood)=>{const l=hypot(U-u,Y-y),a=(y-Y)/l*w/2,b=(U-u)/l*w/2,P=(s,t,h)=>{const [x,z]=f(s,v);return [x,h,z]};skyTint.set(c);roofFace(trimSet,[P(u-a,v,y-b),P(U-a,v,Y-b),P(U+a,v,Y+b),P(u+a,v,y+b)],skyTint)};
  const pane=(f,u,y,w,h,v)=>windowAt(hall,f,u,y,'one',w,h,{t:wood,c:wood,v});
  // Plaster between posts under the eaves.
  for(const [f,n] of [[B,6],[W,14],[E,13]]){plate(trimSet,f,.1,f.l-.1,top-1.15,top-.3,cream,.05);for(let i=0;i<=n;i++){const u=lerp(.15,f.l-.15,i/n);bar(f,.08,u,top-1.15,u,top-.3)}bar(f,.09,.1,top-1.15,f.l-.1,top-1.15,.2)}
  // Brick for the ground floor of the west side, away from the corner.
  hallWall(set,W(0,.05),W(15.4,.05),lowestAt([W(0),W(15.4)])-.3,levels[1]-.15,brick,1,{...paneOf('one',4.1,15.4/5,'#3c2a2a',look,{w:1.2,h:2.2,sill:.8}),count:5},floor);
  // The gable, half a metre out over the wall below.
  const m=A.l/2,half=3.75,pitch=1.55,v=.55,o=(u,w)=>A(m+w,-u),peak=top+half*pitch;
  slab_(trimSet,A,m-half,m+half,0,v,top-.3,top+.02,wood);flatFace(trimSet,oblong(A,m-half,m+half,0,v).reverse(),top-.3,wood);
  wingRoof(set,o,[-v,8,-half,half],top,pitch,{kind:'gable',keep:true,color:slate,gable:cream,gableKind:0,over:.4,foot:wall.base,plan:q,gableWin:null});
  const G=(u,y,U,Y,w)=>bar(A,v+.06,m+u,y,m+U,Y,w),edge=y=>half-(y-top)/pitch;
  for(const s of [-1,1]){G(s*half,top,0,peak,.42);G(s*1.45,top+.2,s*1.45,top+2.35,.2);G(s*3,top+.1,s*1.5,top+2,.14);G(s*3.3,top+.1,s*2,top+1.6,.14);G(s*2.6,top+.1,s*1.5,top+1.2,.14)}
  for(const y of [top+.12,top+2.4,top+3.75])G(-edge(y),y,edge(y),y,.24);for(const u of [-1.4,-.45,.45,1.4])G(u,top+2.4,u,top+3.75,.16);G(0,top+.3,0,top+2.3,.2);
  for(const u of [-.72,.72])pane(A,m+u,top+.4,1.05,1.75,v+.05);for(const u of [-.93,0,.93])pane(A,m+u,top+2.65,.7,.9,v+.05);
  slab_(trimSet,A,m-1.75,m+1.75,v,v+.55,top+.1,top+.28,wood);for(const u of [-1.5,-.5,.5,1.5])slab_(trimSet,A,m+u-.08,m+u+.08,v,v+.42,top-.5,top+.1,wood);
  // A bay of glass in copper: `u` its middle, on a foot that swells out of the wall.
  const bay=(f,u,w,d,y,h,crest)=>{
    const c=w/2,ring=(e,t)=>[[u-c-e,0],[u-c-e,d*.55+t],[u-c+.35-e,d+t],[u+c-.35+e,d+t],[u+c+e,d*.55+t],[u+c+e,0]].map(p=>f(...p)),step=(a,b,Y,H)=>{skyTint.set(copper).multiplyScalar(H<=y?.82:1);for(let i=0;i<5;i++)roofFace(trimSet,[[a[i][0],Y,a[i][1]],[a[i+1][0],Y,a[i+1][1]],[b[i+1][0],H,b[i+1][1]],[b[i][0],H,b[i][1]]],skyTint)};
    const inner=[[u-c*.45,0],[u-c*.45,.08],[u-c*.3,.12],[u+c*.3,.12],[u+c*.45,.08],[u+c*.45,0]].map(p=>f(...p)),out=ring(.08,.08),body=ring(0,0);
    step(inner,out,y-.95,y-.2);step(out,out,y-.2,y);for(let i=0;i<5;i++){const [a,b]=[body[i],body[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,y,y+h,'#5b4038',0,{kind:'two',trim:'#4a3230',bay:l/(i===2?2:1),count:i===2?2:1,w:l/(i===2?2:1)*.8,h:h*.9,sill:h*.05,floor:h,tone:0})}
    step(out,out,y+h,y+h+.45);flatFace(trimSet,out,y+h+.45,copper);if(crest)railings(trimSet,out,y+h+.45,.5,copper,.3,9);const b=partWall(body,y-.7,y+h+.4,name);if(y>floor+2)b.underside=.01;
  };
  bay(A,m-.1,3.2,.85,floor+.45,2.55,true);bay(B,1.95,2.7,.9,levels[1]+.4,2.6,false);bay(W,W.l-3.9,1.9,.75,levels[1]+.75,2.1,false);
  { // A pointed hood on the bay over the door.
    const [a,b,c]=[B(.45,1.05),B(3.45,1.05),B(1.95,1.05)],[d,e,g]=[B(.45,-.3),B(3.45,-.3),B(1.95,-.3)],y=levels[1]+3.45;skyTint.set(copper);roofFace(trimSet,[[a[0],y,a[1]],[b[0],y,b[1]],[c[0],y+1.1,c[1]]],skyTint);
    skyTint.set(slate);roofFace(trimSet,[[d[0],y,d[1]],[a[0],y,a[1]],[c[0],y+1.12,c[1]],[g[0],y+1.12,g[1]]],skyTint);roofFace(trimSet,[[b[0],y,b[1]],[e[0],y,e[1]],[g[0],y+1.12,g[1]],[c[0],y+1.12,c[1]]],skyTint);
  }
  // The way in from Waterman Street: a landing behind a stone parapet, with steps along the wall.
  const D=northFace(...B(1.6,0),B.nx,B.nz),low=k.lowest(k.area(D,-1.4,1.2,0,1.5))-.4;masonry(oblong(B,.35,2.9,0,1.3).reverse(),low,floor-.05,'#8f7b66','rubble');k.step(oblong(B,.35,2.9,0,1.3),floor-.12,floor,'#a89a86');k.solid(oblong(B,.35,2.9,0,1.3),max(low,floor-1.6),floor).step=true;
  masonry(oblong(B,.2,2.9,1.3,1.55).reverse(),low,floor+.85,'#8f7b66','rubble');k.box(B,.15,2.95,1.26,1.59,floor+.85,floor+1,'#9c8c78');k.solid(oblong(B,.2,2.9,1.3,1.55),low,floor+1);
  const e=northFace(...B(2.9,.66),B.ux,B.uz);stepsBetween(k,trimSet,e,-.64,.64,0,floor,elevation(...e(0,2)),{c:'#a89a86'});
  hall.porch=k.door(D,0,floor,{pair:true,leaf:'#33302f',color:wood,tall:2.6});
  // At the corner a small stone loggia over a plain door at the level of the street.
  const l=W.l-1.35,[cx,cz]=W(l,.02),y0=elevation(...W(l,.8)),lo=floor+.6;k.poly(W,[[l-.95,.07,lo],[l+.95,.07,lo],...Array.from({length:9},(_,i)=>[l+.95*cos(i*PI/8),.07,lo+1.35+.8*sin(i*PI/8)])],'#3a2d29');
  for(const s of [-1,1]){const [x,z]=W(l+s*.8,.3);lathe(trimSet,x,z,[[.16,lo],[.12,lo+.1],[.12,lo+1.3],[.2,lo+1.5]],8,['#a5917a'])}k.box(W,l-1.15,l+1.15,0,.6,lo-.3,lo,'#a5917a');for(let i=0;i<3;i++)k.box(W,l-1.15+i*.3,l+1.15-i*.3,0,.62-i*.14,lo+1.5+i*.28,lo+1.78+i*.28,'#b09b83');
  plate(trimSet,W,l-.75,l+.75,y0-.1,min(y0+2.35,lo-.35),wood,.06);plate(trimSet,W,l-.58,l+.58,y0,min(y0+2.15,lo-.5),'#2f2928',.1);
  // Chimneys, the one by the tower all the way up the outside.
  for(const [f,u,d,h,w,from] of [[E,3.3,.25,7.6,1.45,wall.base],[W,W.l-3.3,-1.7,8.4,1.6,top-1],[W,W.l-10.5,-2.2,7.4,1.3,top-1],[E,7.4,-4.6,6.6,1.2,top]])chimney(set,trimSet,...f(u,d),f.ux,f.uz,from,top+h,w,.95,brick,'#7a4034');
  // The door of the house on Benefit Street.
  carrBenefitFront(hall,k,northFace(...E(E.l/2,0),E.nx,E.nz));
  // The south end is one wall of brick up to the slates.
  const S=wallAxis([-339.4,-123.3],[-356.7,-118.8]),line=[[0,top-.3],[S.l,top-.3],[S.l-3.5,top+5.1],[3.5,top+5.1]].map(([u,h])=>{const [px,pz]=S(u,.12);return [px,h,pz,u,h-top]});hallFace(set,line,brick,1,null);
  for(const [a,b,c] of [[0,3.5,4],[S.l,S.l-3.5,S.l-4]]){const t=[[a,0,top-.1],[b,.1,top+5.1],[c,-3.9,top+5.05]];k.slope(S,a?t:t.reverse(),slate,9)}k.poly(S,[[3.5,.1,top+5.1],[S.l-3.5,.1,top+5.1],[S.l-4,-3.9,top+5.05],[4,-3.9,top+5.05]],'#3c3d43');
  const x=-345.5,z=-139.2,r=2.35,y=top+2.3;
  roundTower(hall,{at:[x,z],r,n:12,up:1.9,cap:'flat',wall:'rubble',c:'#8f7b66',t:wood,belt:false});
  lathe(trimSet,x,z,[[r+.05,y-.4],[r+.45,y+.2],[r+.45,y+.5],[r+.1,y+.6]],14,[copper,'#639482']);eachEdge(ringOf(x,z,r+.1,12),(a,b)=>hallWall(set,a,b,y+.5,y+2.9,copper,0,{kind:'arch',trim:'#5f8c7b',bay:1.2,count:1,w:.9,h:1.9,sill:.2,floor:2.4,tone:0}));
  lathe(trimSet,x,z,[[r+.55,y+2.8],[r+.6,y+3.05],[r*.66,y+5.6],[r*.32,y+8.2],[.14,y+10]],14,['#6d7076','#64676d']);lathe(trimSet,x,z,[[.2,y+9.8],[.26,y+10.1],[.08,y+10.4],[.18,y+10.8],[0,y+11.3]],6,[copper]);
  partWall(ringOf(x,z,r+.2,8),wall.base,y+4.4,name);partWall(ringOf(x,z,r*.55,8),y+4,y+7,name);
}
