// Rhode Island School of Design, down the hill from Brown: its halls on Waterman, College, Benefit and North Main Streets,
// the museum between them, and the lawns where students work outdoors. The looks follow photographs (Wikimedia Commons,
// RISD's archive, Art in Ruins) unless a name is in `guessedLooks`. Words as in looks.js; the looks here replace those of
// townLooks.js. The rooms of the museum are in museum.js.
const risdBrick='#b45a36',terracotta='#8b3f29',chaceBrick='#b9522e',marble='#ebe6da',patina='#8db2a4',steelGrey='#59686d',risdRed='#c8202f',darkGlass='#26323b';
// Along a wall from a to b, clockwise from above: u metres from a, v metres out of it.
function wallAxis(a,b){
  const l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;
  return Object.assign((u,v=0)=>[a[0]+ux*u+uz*v,a[1]+uz*u-ux*v],{l,ux,uz,nx:uz,nz:-ux});
}
// The wall of a hall that faces the way asked for, by its length.
function sideOf(hall,test){let best=null;eachEdge(hall.q,(a,b)=>{const f=wallAxis(a,b);if(test(f)&&(!best||f.l>best.l))best=f});return best}
const plate=(set,f,u,U,y,Y,c,v=.08)=>wallPanel(set,f(u,0),f(U,0),y,Y,c,v);
const slab_=(set,f,u,U,v,V,y,Y,c)=>prism(set,oblong(f,u,U,v,V),y,Y,c);
// A stretch of glass a little in front of a wall, `rows` storeys high.
const glazing=(hall,f,u,U,y,Y,{kind='curtain',c=steelGrey,t=c,bay=1.6,rows=1,tone=1,v=.1}={})=>hallWall(hall.set,f(u,v),f(U,v),y,Y,c,0,{...paneOf(kind,(Y-y)/rows,bay,t,{},{}),count:max(1,round((U-u)/bay)),w:bay,tone},y);
// One window of the shared art at a place on a wall.
const windowAt=(hall,f,u,y,kind,w,h,{c=hall.color,t=hall.look.wt||hall.trim,v=.07,tone=0,wall=0}={})=>hallWall(hall.set,f(u-w*.55,v),f(u+w*.55,v),y,y+h,c,wall,{kind,trim:t,bay:w*1.1,count:1,w,h:h*.98,sill:h*.01,floor:h,tone},y);
// Words on a wall, read from the street. The board takes the colour of the wall unless told otherwise.
function wallWords(f,u,y,text,{w=6,h=.6,ink=marble,paper=terracotta,v=.14,font='Arial,sans-serif',px=80}={}){
  const [x,z]=f(u,v),g=group(campus,x,0,z,atan2(f.nx,f.nz));g.userData.base=0;
  sheetPlane(g,sheetFace(min(900,round(w*px)),round(h*px),letter(text,ink,paper,font,h*px*.8)),0,y,0,w,h);
}
// A cloth banner down a wall, or on both sides of a post.
function risdBanner(x,z,yaw,y,{w=.95,h=4.2,text=['RISD','MUSEUM'],paper=risdRed}={}){
  const g=group(campus,x,0,z,yaw);g.userData.base=0;
  const face=form('risdBanner'+text+paper+w/h,()=>sheetFace(120,round(120*h/w),(c,W,H)=>{
    c.fillStyle=paper;c.fillRect(0,0,W,H);c.fillStyle='#fffaf0';c.font='bold 26px Arial,sans-serif';text.forEach((t,i)=>c.fillText(t,10,38+i*29,W-20));
    c.strokeStyle='#fffaf0';c.lineWidth=3;c.beginPath();for(let i=0;i<5;i++){c.moveTo(12,H*.55+i*H*.07);c.lineTo(W-14-i*13,H*.55+i*H*.07)}c.stroke();
  }));
  sheetPlane(g,face,0,y,0,w,h);return g;
}
// RISD's own signs: white letters on a plain dark slab, unlike Brown's.
function risdSign(x,z,a,title,line){
  const g=group(campus,x,0,z,a),w=2.3;
  box(g,'#2c2f33',0,.98,0,w,1.96,.14);
  sheetPlane(g,sheetFace(368,300,(c,W,H)=>{
    c.fillStyle='#2c2f33';c.fillRect(0,0,W,H);c.fillStyle='#fffaf0';c.font='bold 50px Arial,sans-serif';c.fillText('RISD',22,62);
    c.fillRect(22,82,W-44,3);c.font='bold 38px Arial,sans-serif';c.fillText(title,22,138,W-44);c.font='29px Arial,sans-serif';line.split('|').forEach((t,i)=>c.fillText(t,22,184+i*36,W-44));
  }),0,1.02,.075,w-.1,1.8);
  shade(g,0,0,3.1,1.1);block(x,z,abs(cos(a))*w+.2,abs(sin(a))*w+.2,2);kept.push([x+sin(a)*1.4,z+cos(a)*1.4,2.2]);
}
// Steps with nothing round the door, for buildings that draw their own.
porchParts.stoop=(o,{w=4,d=1})=>o.steps(w/2,d);
// A gable roof whose ridge runs `deep` metres back from the middle of a wall.
function gableBehind(hall,f,{at=f.l/2,half,deep,from=0,pitch,y=hall.top,over=.35,kind='gable',gable=hall.color,gableKind=hall.kind,color=hall.look.rc,win=null,along=[-f.nx,-f.nz]}){
  const [x,z]=f(at,0);return wingRoof(hall.set,axes(x,z,...along),[from,deep,-half,half],y,pitch,{kind,keep:true,color,gable,gableKind,over,foot:hall.wall.base,plan:hall.q,gableWin:win});
}

// ---------- The two main buildings
// The Waterman Building of 1893, RISD's first own home: five great arches under a lattice of terracotta, pairs of arched
// windows and a tall blank wall for the galleries. Its stairs climb along the wall from the sidewalk.
function watermanFront(hall){
  const {set,trimSet,front,floor,levels,top}=hall,ink='#2f3336',gap=5.12,half=2;
  const arch=(u,h,y,Y,v,c)=>archPanel(trimSet,front,u,v,h,y,Y,c),bar=(u,U,y,Y,c,v)=>wallPanel(trimSet,front(u,0),front(U,0),y,Y,c,v);
  for(let i=-2;i<=2;i++){
    const u=i*gap,low=i?floor+.25:floor,peak=floor+4.45;
    arch(u,half+.34,low-.1,peak+.34,.06,terracotta);
    if(!i){arch(u,half,low,peak,.1,'#241a18');bar(-1.02,1.02,floor,floor+2.75,'#3d4a4c',.13);for(const s of [-1,1])bar(s*.5-.36,s*.5+.36,floor+.95,floor+2.5,'#8fa6a8',.16);for(const s of [-1,1])lathe(trimSet,...front(s*(half+.75),.32),[[.08,floor+2.5],[.2,floor+2.7],[.2,floor+3.15],[.03,floor+3.35]],6,['#e9c878'])}
    else{
      arch(u,half,low,peak,.1,ink);arch(u,half-.17,floor+2.5,peak-.17,.14,darkGlass);bar(u-half+.17,u+half-.17,low+.2,floor+2.32,'#46606a',.14);
      for(const k of [-.62,.62])bar(u+k-.05,u+k+.05,low+.2,peak-.55,ink,.18);
    }
    // Two arched windows over every arch, and a small one high in the wall.
    for(const s of [-1,1]){const c=u+s*1.03;arch(c,.92,levels[1]+.62,levels[1]+3.82,.06,terracotta);arch(c,.76,levels[1]+.62,levels[1]+3.66,.1,ink);arch(c,.64,levels[1]+.74,levels[1]+3.54,.13,'#a9bdc0');bar(c-.64,c+.64,levels[1]+2.02,levels[1]+2.12,ink,.16);bar(c-.03,c+.03,levels[1]+.74,levels[1]+3.5,ink,.16)}
    const y=levels[2]+1.35;bar(u-.5,u+.5,y-.14,y+1.42,terracotta,.06);bar(u-.34,u+.34,y,y+1.2,'#22262a',.1);
    if(i<2){const q=[];for(let k=0;k<12;k++){const [x,z]=front(u+gap/2+cos(k*TAU/12)*.36,.09);q.push([x,levels[2]+.55+sin(k*TAU/12)*.42,z])}skyTint.set(terracotta);roofFace(trimSet,q,skyTint)}
  }
  // Terracotta scales between the arches.
  skyTint.set(terracotta);
  for(let j=0;j<6;j++)for(let k=-26;k<=26;k++){
    const u=(k+j%2*.5)*.5,y=floor+2.75+j*.4;if(abs(u)>13.05||[-2,-1,0,1,2].some(i=>hypot(u-i*gap,y-(floor+2.45))<half+.62))continue;
    const p=(a,b)=>{const [x,z]=front(u+a,.075);return [x,y+b,z]};roofFace(trimSet,[p(-.17,0),p(0,-.17),p(.17,0),p(0,.17)],skyTint);
  }
  for(const [y,h,v] of [[levels[1]-.05,.24,.2],[levels[1]+.5,.14,.14],[levels[2]-.08,.13,.1]])bar(-13.3,13.3,y,y+h,terracotta,v);
  // The street falls towards the river, so the basement shows at that end.
  for(const u of [-6.2,-8.1,-10.6,-12]){const y=floor-1.45,g=elevation(...front(u,.4));if(g<y+.25)bar(u-.6,u+.6,max(y,g+.12),floor-.45,'#22262a',.08)}
  // A landing at the door and the flight down along the wall.
  const deep=1.15,g0=min(...[-2,2].flatMap(u=>[0,deep].map(v=>elevation(...front(u,v)))));tread(trimSet,oblong(front,-half,half,-.1,deep),g0-.4,floor,'#c3b8a6');
  let y=floor,u=-half;for(let i=0;i<14;i++){y-=.24;const g=elevation(...front(u-.36,deep/2));if(y<g+.05)break;tread(trimSet,oblong(front,u-.36,u,0,deep),min(g,y)-.5,y,'#c3b8a6');u-=.36}
  const a=front(half,deep-.06),b=front(-half,deep-.06);railings(trimSet,[a,b],floor,.95,ink,.3,9);railings(trimSet,[front(half,.1),a],floor,.95,ink,.3,9);
  {const [x,z]=b,[X,Z]=front(u,deep-.06);skyTint.set(ink);roofFace(trimSet,[[x,floor+.88,z],[X,y+1.1,Z],[X,y+1.2,Z],[x,floor+1,z]],skyTint);prism(trimSet,ringOf(X,Z,.06,4),y,y+1.2,ink)}
  solidPart([front(half,deep-.12),front(half,deep),front(-half,deep),front(-half,deep-.12)],floor-.2,1.15);
  wallWords(Object.assign(front,{nx:hall.spot.nx,nz:hall.spot.nz}),0,levels[1]-.42,'R I S D',{w:2.4,h:.42,paper:'#9c4a2e',ink:'#f1dcc0'});
}
// The College Building of 1936 climbs College Street in three steps. Its west end keeps the gable of the Franklin House.
function collegeSteps(hall){
  const {set,trimSet,top,floor,levels,trim,color,look}=hall,west=sideOf(hall,f=>f.nx<-.85&&f.l>12),south=sideOf(hall,f=>f.nz>.85&&f.l>20),stone=limestone;
  // The old gable: brick shoulders between two chimneys, with a fan window.
  const mid=west.l/2,P=(u,y,v=.12)=>{const [x,z]=west(mid+u,v);return [x,y,z,u+20,y-floor]},w=mid+.12;
  hallFace(set,[P(-w,top-.2),P(w,top-.2),P(w,top+.5),P(3,top+5.2),P(-3,top+5.2),P(-w,top+.5)].reverse(),color,1);hallFace(set,[P(-3,top+5.2),P(3,top+5.2),P(3,top+7),P(-3,top+7)].reverse(),color,1);
  skyTint.set(stone);for(const s of [-1,1]){roofFace(trimSet,[P(s*w,top+.5,.2),P(s*3,top+5.2,.2),P(s*3,top+5.2,-.5),P(s*w,top+.5,-.5)].map(p=>p.slice(0,3)),skyTint);roofFace(trimSet,[P(s*w,top+.36,.2),P(s*w,top+.56,.2),P(s*3,top+5.26,.2),P(s*3,top+5.06,.2)].map(p=>p.slice(0,3)),skyTint)}
  prism(trimSet,oblong(west,mid-3.05,mid+3.05,-.5,.2),top+6.95,top+7.15,stone);
  for(const [s,h] of [[-1,10.4],[1,8.6]]){const [x,z]=west(mid+s*2.35,-.42);chimney(set,trimSet,x,z,west.ux,west.uz,top+4,top+h,1.5,1.1,color)}
  partWall(oblong(axes(...west(mid,0),.968,-.25),.3,23,-2.9,2.9),hall.wall.base,top+5.8,hall.name);
  for(const u of [-3.5,0,3.5])windowAt(hall,west,mid+u,top+.55,u?'sash':'triple',u?1.15:2.1,2.05,{v:.18,t:trim});
  windowAt(hall,west,mid,top+3.7,'lunette',2.3,1.25,{v:.18,t:trim});
  // The roof runs with the street, not square to the gable.
  const along=[.968,-.25];gableBehind(hall,west,{half:5.9,deep:24,from:1,pitch:.78,color:look.rc,over:.25,along});
  // Limestone and shop windows on Market Square, below the level of the door.
  const low=elevation(...west(mid,.3));hallWall(set,west(0,.1),west(west.l,.1),low-.6,floor-.2,'#cfc5b2',4,{...paneOf('many',floor-.2-low,2.64,trim,{},{h:2.5,w:2,sill:.5}),count:5},low);
  prism(trimSet,oblong(west,-.1,west.l+.1,-.05,.24),floor-.28,floor+.02,stone);
  // Cream dormers along College Street.
  for(let k=0;k<5;k++){const [x,z]=south(4.6+k*4.1,-1.15);dormer(set,trimSet,x,z,south.nx,south.nz,top+.42,{w:2.7,h:1.75,back:2.4,kind:'flat',wall:trim,roof:look.rc,win:'pair',trim})}
  // Two higher steps up the hill.
  const step=(q,h,n,ends)=>{
    for(const k of [1,n-1])moulding(trimSet,q,floor+h*k/n-.1,floor+h*k/n+.14,.1,stone);
    lowWing(hall,{q,h,n,c:color,win:'sash',bay:3.1,t:trim,rc:'#7d7a7a',lid:trim});const y=floor+h;brackets(trimSet,q,y-.16,.62,.2,.2,.3,trim);
    mansard(set,q,y+.1,2.3,look.rc,9,2.1,'#77757a');
    eachEdge(q,(a,b)=>{const f=wallAxis(a,b);if(f.nz<.8||f.l<6)return;const m=round(f.l/3.9);for(let k=0;k<m;k++){const [x,z]=f((k+.5)*f.l/m,-.85);dormer(set,trimSet,x,z,f.nx,f.nz,y+.35,{w:1.7,h:1.5,back:1.6,kind:k%2?'arch':'ped',wall:trim,roof:look.rc,trim})}});
    for(const [x,z] of ends)chimney(set,trimSet,x,z,.94,-.33,y,y+4.4,1.5,.8,color);
  };
  step([[-359.1,-18],[-352.1,-21.1],[-352.8,-23.5],[-351.3,-26.3],[-343.6,-28.3],[-342.4,-30.3],[-338.6,-11],[-344.6,-7.6],[-352.2,-5],[-358.9,-15.8]],17.2,5,[[-342.6,-20.2],[-353.4,-11.6]]);
  step([[-342.4,-30.3],[-329.8,-34.7],[-330.2,-36],[-316.9,-40],[-310.6,-18.5],[-328.3,-14.2],[-338.6,-11]],20.9,6,[[-316,-29],[-333.6,-22.6]]);
  // Halfway up the hill an archway leads through to the back. passages.js cuts the opening out of this band.
  {const a=wallAxis([-344.6,-7.6],[-352.2,-5]),m=a.l/2,y=elevation(...a(m,.4));archPanel(trimSet,a,m,.16,2.05,y-.5,passages.find(p=>p.name===hall.name).top+.45,stone)}
  const f=wallAxis([-310.6,-18.5],[-328.3,-14.2]),[x,z]=f(9,.3);risdBanner(x,z,atan2(f.nx,f.nz),floor+12.4,{text:['RISD'],h:4});
}

// ---------- The museum
// The Chace Center (Rafael Moneo, 2008): a pale box of glass louvres on a low base of orange brick, and taller brick behind.
function chaceBox(hall){
  const {set,trimSet,floor,levels,top,reach,wall,name,color}=hall,west=sideOf(hall,f=>f.nx<-.8&&f.l>15),court=sideOf(hall,f=>f.nz<-.9&&f.l<15&&f.l>10),north=sideOf(hall,f=>f.nz<-.9&&f.l>30),south=sideOf(hall,f=>f.nz>.9),pale='#b3bfc3',base=levels[1];
  // The brick rises behind the box and down its south side.
  const back=[[-377.8,-25.6],[-383.1,-43.6],[-355.8,-51.6],[-350.4,-32.6]].map(([x,z])=>[x,z]).reverse(),high=reach+3.6;
  eachEdge(back,(a,b)=>{const f=wallAxis(a,b),u=f.l*.62;hallWall(set,f(0,.14),f(f.l,.14),floor,high,chaceBrick,1);if(abs(f.nz)>.8)for(const [k,y] of [[u,levels[2]],[u-7,levels[3]],[u-3,levels[4]]])plate(trimSet,f,k,k+1.8,y+.8,y+2.8,darkGlass,.2)});
  moulding(trimSet,back,high-.05,high+.16,.2,'#9d4628');capRoof(set,back,high,'#a7a39b');skyWall(back,wall.base,high,name);
  plate(trimSet,south,south.l-26,south.l,base,reach,chaceBrick,.05);hallWall(set,west(-.02,.12),west(2.5,.12),floor-.6,levels[4],chaceBrick,1);
  // Louvres round the box, a panel here and there at an angle to them, and a joint now and then.
  const faces=[[west,2.5,west.l],[court,0,court.l],[north,0,8.2]];
  for(const [f,u,U] of faces){
    for(let y=base+.55;y<reach;y+=.92)plate(trimSet,f,u,U,y,y+.13,pale,.17);
    for(let k=0;k<(U-u)*1.1;k++){const a=u+((k*4.7)%(U-u-.3)),y=base+.55+((k*7)%17)*.92;plate(trimSet,f,a,a+.07,y+.13,min(reach,y+.92),pale,.13)}
  }
  // Its windows: a glazed corner at the top, a deep loggia, and a few flush panes.
  glazing(hall,west,2.5,8.4,levels[4]-.7,reach-.1,{c:'#c3ccce',bay:1.45,rows:3,v:.2});glazing(hall,west,2.5,5.6,levels[3]+.9,levels[3]+2.9,{c:'#c3ccce',bay:1.5,v:.2});
  plate(trimSet,west,13,16,base+.05,levels[2]+2.6,'#46545e',.2);plate(trimSet,west,13.2,15.8,base+1.9,base+3.2,'#93a4ab',.22);plate(trimSet,west,13.2,15.8,levels[2]-.1,levels[2]+2.4,'#2a333b',.22);
  for(const [f,u,y] of [[court,3.4,levels[3]+1.5],[court,9.4,levels[2]+1],[north,3,levels[3]+.4],[court,8,levels[4]+1.6]]){plate(trimSet,f,u,u+2,y,y+2.1,'#dfe6e8',.19);plate(trimSet,f,u+.12,u+1.88,y+.12,y+1.98,'#6f8c9c',.21)}
  // Glass at the ground on the street and the brick forecourt, under a band of brick with the name in letters.
  for(const [f,u,U] of [[west,3.6,west.l-.3],[court,.3,court.l-.6]])glazing(hall,f,u,U,floor-.1,floor+2.85,{c:'#d2d7d7',bay:3.6,v:.13});
  // The doors, in a deeper frame than the glass around them.
  {const u=6,y=floor-.1;plate(trimSet,court,u-1.7,u+1.7,y,floor+2.95,'#3c464b',.2);for(const s of [-1,1]){plate(trimSet,court,u+s*.8-.7,u+s*.8+.7,y+.12,floor+2.3,'#a9c3cc',.24);plate(trimSet,court,u+s*.22-.04,u+s*.22+.04,floor+.8,floor+1.5,'#e9e4d6',.3)}plate(trimSet,court,u-1.5,u+1.5,floor+2.42,floor+2.8,risdRed,.24);wallWords(court,u,floor+2.61,'RISD MUSEUM',{w:2.3,h:.3,paper:risdRed,ink:'#fffaf0',v:.27})}
  const red='#b2502d',say_=(f,u,y,text,w)=>wallWords(f,u,y,text,{w,h:.62,paper:red,ink:'#f6efe2',px:84});
  say_(west,west.l*.62,floor+4.15,'MUSEUM OF ART',4.7);say_(west,west.l*.56,floor+3.35,'RHODE ISLAND SCHOOL OF DESIGN',9.8);
  say_(court,court.l*.44,floor+4.15,'RHODE ISLAND SCHOOL OF DESIGN',9.8);say_(court,court.l*.3,floor+3.35,'CHACE CENTER',4.5);
  const paveTo=[court(0,.1),court(court.l+.3,.1),court(court.l-1,4.2),court(1.5,3.6)];drape(paveTo.flat(),'street','#b0694f',.045);
  // The glass bridge to the old galleries, over the lane.
  const span=oblong(axes(-362.6,-52.2,.28,.96),-3.6,3.6,-1.6,1.6),y=levels[2]+.3;for(const [i,j] of [[0,1],[2,3]]){const f=wallAxis(span[i],span[j]);glazing(hall,f,0,f.l,y,y+3,{c:'#c9d2d3',bay:1.4,v:0})}
  prism(trimSet,span,y-.25,y,'#9aa6a9');prism(trimSet,span,y+3,y+3.2,'#c9d2d3');
}
// Pendleton House, a brick mansion of 1906 made for one collector's furniture, and beside it the low front of the Radeke
// Building with its arched door, both on Benefit Street. A garden court lies behind them.
function pendletonFront(hall){
  const {set,trimSet,floor,trim,color,look,front,levels}=hall,f=wallAxis([-335.1,-88.2],[-330.4,-72.5]),q=[[-335.1,-88.2],[-330.4,-72.5],[-336.1,-70.9],[-340.9,-87.3]],h=4.9,m=f.l/2,y=floor+h;
  frontWindow(hall,'palladian');
  lowWing(hall,{q,h,c:color,win:null,lid:trim});
  for(const u of [m-6,m-3.4,m+3.4,m+6]){windowAt(hall,f,u,floor+1,'many',1.35,2.4,{t:trim});for(const s of [-1,1])plate(trimSet,f,u+s*.95-.22,u+s*.95+.22,floor+1.05,floor+3.3,look.shut,.1);plate(trimSet,f,u-.8,u+.8,floor+3.42,floor+3.66,trim,.12)}
  for(const u of [.35,m-4.7,m-1.9,m+1.9,m+4.7,f.l-.35])slab_(trimSet,f,u-.24,u+.24,0,.16,floor-.1,y-.5,color);
  slab_(trimSet,f,-.1,f.l+.1,0,.34,y-.5,y-.05,trim);brackets(trimSet,[f(0,.1),f(f.l,.1),f(f.l,-.2),f(0,-.2)],y-.12,.4,.16,.18,.3,trim);
  const P=(u,k,v)=>{const [x,z]=f(m+u,v);return [x,k,z]};skyTint.set(trim);roofFace(trimSet,[P(-2.5,y+.1,.4),P(2.5,y+.1,.4),P(0,y+1.25,.4)],skyTint);for(const s of [-1,1])roofFace(trimSet,[P(s*2.7,y+.05,.5),P(0,y+1.42,.5),P(0,y+1.42,-.6),P(s*2.7,y+.05,-.6)],skyTint);
  for(const [u,U] of [[0,m-2.8],[m+2.8,f.l]])railings(trimSet,[f(u,-.1),f(U,-.1)],y+.12,.85,trim,.36,2.4);
  const [x,z]=f(m,0),spot={x,z,ux:f.ux,uz:f.uz,nx:f.nx,nz:f.nz,l:f.l,mid:0,y:max(elevation(...f(m,.1)),elevation(...f(m,1.2))),floor};
  raisePorch(set,trimSet,spot,{kind:'fan',w:2.7,color:trim,leaf:'#efe7d6'});for(const s of [-1,1])plate(trimSet,f,m+s*.52-.46,m+s*.52+.46,floor,floor+2.35,'#e2d8c3',.16);plate(trimSet,f,m-.03,m+.03,floor,floor+2.35,'#8b8373',.18);
  kept.push([x+f.nx*2.4,z+f.nz*2.4,2.2]);
  wallWords(f,m-3.3,floor+4.02,'MUSEUM OF ART',{w:2.3,h:.3,paper:'#8f4a3f',ink:'#efe7d6'});
  gardenCourt(hall);pendletonGarden(hall);frazierTerrace(hall);
}
function gardenCourt({trimSet}){
  const at=axes(-344.6,-77.6,.96,-.28),y=elevation(-344.6,-77.6),set=trimSet;
  drape(oblong(at,-5.4,5.2,-8.2,8.6).flat(),'street','#c8a58d',.04);
  lathe(set,...at(0,0),[[2.3,y-.4],[2.3,y+.42],[1.95,y+.42],[1.95,y+.2],[0,y+.2]],16,['#cfc6b4','#c4baa7']);prism(set,ringOf(...at(0,0),1.94,16),y+.1,y+.26,'#7fa3a6');lathe(set,...at(0,0),[[.3,y+.2],[.16,y+.8],[.62,y+1.1],[.5,y+1.2],[0,y+1.1]],10,['#cfc6b4']);
  for(const [u,v,w,d] of [[-3.7,-5,1,5],[3.6,-5,1,5],[-3.7,5,1,5],[3.6,5,1,5],[0,-7.4,5,.9],[0,7.6,5,.9]])prism(set,oblong(at,u-w/2,u+w/2,v-d/2,v+d/2),y-.4,y+.75,'#5f7f45');
}
// The Farago Wing's glass front (1993) looks down its terrace to Benefit Street from between Pendleton House and Carr House,
// under a rounded copper roof with a strip of windows along the top. The tall galleries go down the hill behind it.
function faragoFront(hall){
  const {set,trimSet,floor,top}=hall,k=northKit(hall),f=northWall([-354.9,-114.2],[-352.2,-103.5]),steel='#707a80',flags='#8d8c87',curb='#b9b3a6';
  const facing=(v,[u,U,y,Y],o)=>glazing(hall,(a,b)=>f(-a,b),-U,-u,y,Y,{c:'#59646a',v,...o});
  facing(.25,[-3.4,5.5,floor-.1,floor+4.75],{bay:1.48,rows:2,tone:1});facing(.25,[-3.4,5.5,floor+4.75,floor+9.4],{bay:1.48,rows:2,tone:2});
  for(const u of [-3.4,-.43,2.53,5.4])k.box(f,u-.15,u+.15,0,.46,floor-.3,floor+9.5,steel);for(const y of [2.55,4.9,7.2,9.4])k.box(f,-3.5,5.55,0,.4,floor+y,floor+y+.2,steel);
  // Farther back beside it, slates on a ledge of concrete, with more glass above them at the corner.
  facing(-2.75,[5.5,8.1,floor+4.6,floor+9.4],{bay:1.3,rows:2,tone:2});k.box(f,8.1,8.35,-2.9,-2.6,floor+4.4,floor+9.4,steel);k.box(f,5.5,8.35,-2.9,-2.6,floor+4.4,floor+4.6,steel);k.box(f,5.6,11.6,-2.9,-2.3,floor-1.8,floor+.35,curb);
  hallWall(set,f(11.8,-2.78),f(5.5,-2.78),floor-1.8,floor+8.6,'#6f6367',wallKinds.slate,null);
  // The doors, in the left of the three bays, and the shrubs in the garden before the terrace.
  for(const s of [-1,1]){const u=-1.92+s*.62;k.box(f,u-.6,u+.6,.24,.34,floor,floor+2.5,'#454f54');k.box(f,u-.5,u+.5,.34,.37,floor+.2,floor+2.4,'#8fa9b0');k.box(f,u-s*.42-.03,u-s*.42+.03,.37,.46,floor+.85,floor+1.5,'#c9ced0')}
  const R=penRandom(1993),green=surface(chunkAt(-345,-113),'door');
  for(const [x0,z0,x1,z1,n] of [[-336.9,-112.3,-346.6,-111.8,9],[-337,-113.6,-338,-116.8,3],[-341.6,-120.6,-348,-119,6]])for(let i=0;i<n;i++)bush(green,lerp(x0,x1,(i+.5)/n)+R()*.4,lerp(z0,z1,(i+.5)/n)+R()*.4,.65+R()*.3,.55+R()*.4,['#5d8240','#4d7038','#6f9a45'][R()*3|0],R);
  {const [x,z,size]=[-342.6,-114.6,.95];trees.push({x,z,r:size*4.5});block(x,z,size*.75,size*.75,6*size).trunk=true;forest.push({x,z,size,color:5,kind:2,turn:1.3,tint:1})}
  const y=top+.1,ring=Array.from({length:7},(_,i)=>[-2.9-7*(1-cos(i/6*PI/2)),y+3*sin(i/6*PI/2)]),A=-5.4,B=17,back=-12.8;
  for(let i=0;i<6;i++){const [v,h]=ring[i],[V,H]=ring[i+1];k.poly(f,[[A,v,h],[B,v,h],[B,V,H],[A,V,H]],i?(i%2?patina:'#9cc0b2'):'#3f5a5c')}
  facing(-9.9,[A,B,y+3,y+4.3],{bay:1.6,tone:2});k.poly(f,[[A-.2,-9.5,y+4.4],[B+.2,-9.5,y+4.4],[B+.2,back,y+3.4],[A-.2,back,y+3.4]],'#7d8a8a');
  for(const [u,e] of [[A,-1],[B,1]])k.poly(f,[...ring.map(([v,h])=>[u,v,h]),[u,-9.9,y+4.3],[u,back,y+3.4],[u,back,y-.4],[u,-2.9,y-.4]],'#e6dfcd');k.poly(f,[[A,back,y-.4],[B,back,y-.4],[B,back,y+3.4],[A,back,y+3.4]],'#e6dfcd');
  skyWall([f(A,-3.6),f(B,-3.6),f(B,back),f(A,back)],hall.wall.base,y+3.2,hall.name);
  // The terrace of dark flags, with broad steps to the garden and more down to the yard of Carr House.
  const deck=(u0,u1,v0,v1)=>{const q=k.area(f,u0,u1,v0,v1);k.step(q,k.lowest(q),floor,flags)};deck(-5.4,-2.4,0,1.6);deck(-2.4,5.2,0,6.2);
  k.flight(f,-2.4,4.2,6.2,floor,{c:'#7f7e7a',run:.55,rise:.15});
  k.flight(northFace(...f(5.2,3),-.245,-.969),-2.2,2.2,0,floor,{c:'#7f7e7a',run:.45,rise:.18});
  for(const [u,v] of [[1.2,3.2],[3.6,4.6]]){const [x,z]=f(u,v);lathe(trimSet,x,z,[[.28,floor],[.05,floor+.08],[.05,floor+.7],[.5,floor+.72],[.5,floor+.77],[0,floor+.77]],10,['#e9e7e0']);solidPart(ringOf(x,z,.5,6),floor,.77)}
  wallWords(Object.assign((u,v)=>f(u,v),{nx:.969,nz:-.245}),-1.95,floor+2.66,'THE DAPHNE FARAGO WING',{w:2.5,h:.2,paper:steel,ink:'#2b3134',v:.43});
  // The Grand Gallery and the storeys above the lower galleries.
  {const {q,high}=roofBox(hall,{at:[-363.4,-72.4],w:15.4,d:25,h:2.6,c:hall.color,wall:'brick'}),e=widen(q,-.5)||q;taper(trimSet,e,high+.05,high+2.2,.55,'#a7acad');const x=e.reduce((t,a)=>t+a[0]/e.length,0),z=e.reduce((t,a)=>t+a[1]/e.length,0);prism(trimSet,e.map(a=>[x+(a[0]-x)*.52,z+(a[1]-z)*.52]),high+2.1,high+2.28,'#4d4f53')}
  roofBox(hall,{at:[-376.6,-103.4],w:22,d:8.6,h:2.8,c:hall.color,wall:'brick',rc:'#e4e4e0'});
  // Beside Memorial Hall the roof is a low gable with glass along its ridge.
  const s=axes(-329.1,-68,-.96,.28),r=top+4.7*.3;wingRoof(set,s,[0,19.2,-4.7,4.7],top,.3,{kind:'gable',keep:true,color:'#55585b',gable:hall.color,gableKind:1,over:.3,foot:hall.wall.base,plan:hall.q});prism(trimSet,oblong(s,3,16,-1.1,1.1),r-.45,r+.18,'#9fb8ab');
  const [bx,bz]=[-332.6,-59.55],yaw=atan2(-.27,-.96);risdBanner(bx,bz,yaw,floor+4.9,{w:1.15,h:4.6});
}

// ---------- Benefit Street
// Memorial Hall was built as a church. Two brownstone towers stand either side of three doors and three tall windows.
function memorialFront(hall){
  const {set,trimSet,front,floor,top,trim,color,look,spot}=hall,f=Object.assign((u,v)=>front(u,v),{nx:spot.nx,nz:spot.nz}),dark='#8a5f47',light='#c9a287';
  gableBehind(hall,Object.assign((u,v)=>front(u,v),{l:0,nx:spot.nx,nz:spot.nz}),{at:0,half:9.4,deep:33,pitch:.5,over:.3});
  // Stones of odd colours, and little arches under the gable.
  for(let i=0;i<34;i++){const u=-5.6+(i*3.71)%11.2,y=floor+((i*2.63)%(top-floor-1));plate(trimSet,f,u,u+.9,y,y+.4,i%3?light:dark,.05)}
  for(let k=-6;k<=6;k++){const u=k*.86,y=top+(9.4-abs(u))*.5-1.15;archPanel(trimSet,front,u,.1,.33,y-.1,y+.8,light);archPanel(trimSet,front,u,.14,.22,y-.1,y+.62,dark)}
  for(const [u,h,H] of [[-2.7,.62,8.3],[0,.8,9.7],[2.7,.62,8.3]]){archPanel(trimSet,front,u,.08,h+.24,floor+3.95,floor+H+.24,light);archPanel(trimSet,front,u,.12,h,floor+4.1,floor+H,u?'#2b2e3a':'#2b4a80');for(let y=floor+4.9;y<floor+H-.4;y+=.85)plate(trimSet,f,u-h,u+h,y,y+.06,'#1d1f27',.14)}
  for(const u of [-2.55,0,2.55]){archPanel(trimSet,front,u,.1,1.02,floor-.1,floor+3.45,dark);archPanel(trimSet,front,u,.15,.82,floor,floor+3.2,'#1b1a1c');for(const s of [-1,1])plate(trimSet,f,u+s*.37-.27,u+s*.37+.27,floor+1.1,floor+2.2,'#4a5358',.18)}
  raisePorch(set,trimSet,spot,{kind:'stoop',w:8,d:1.2,leaf:null,step:'#94786a'});kept.push([spot.x+spot.nx*2.6,spot.z+spot.nz*2.6,3]);
  for(const [s,up] of [[1,5.6],[-1,5.6]]){
    const [x,z]=front(s*8.05,-2),r=2.55,at=axes(x,z,spot.ux,spot.uz);squareTower(hall,{at:[x,z],r,up,cap:'flat',win:'slit',wall:'ashlar',c:color,belt:false,t:dark,corbel:.24,bare:true});
    prism(trimSet,oblong(at,-r-.34,r+.34,-r-.34,r+.34),elevation(x,z)-1.6,floor+.5,'#99705a');
    const y=top+up;eachEdge(oblong(at,-r,r,-r,r),(a,b)=>{const g=wallAxis(a,b),m=g.l/2;for(const u of [m-.42,m+.42]){archPanel(trimSet,g,u,.06,.36,y-2.7,y-1,light);archPanel(trimSet,g,u,.1,.24,y-2.6,y-1.14,'#1f1c1d')}
      for(let k=0;k<6;k++)archPanel(trimSet,g,.55+k*(g.l-1.1)/5,.07,.24,y-4.3,y-3.6,dark);
      for(let k=0;k<7;k++){const u=.2+(k*1.37)%(g.l-1.2),Y=floor+.7+(k*2.9)%(y-floor-5.4);plate(trimSet,g,u,u+.8,Y,Y+.42,k%2?light:'#7c5a49',.05)}});
  }
  wallWords(f,0,floor+3.62,'MEMORIAL HALL',{w:4.2,h:.36,paper:'#6b4a3a',ink:'#ecd9bf'});
}
// The Bank Building: a white marble temple squeezed between brick neighbours.
function bankTemple(hall){
  const {trimSet,front,floor,spot}=hall,f=Object.assign((u,v)=>front(u,v),{nx:spot.nx,nz:spot.nz}),grille='#2b2723',shadow='#cfc8b8',h=8.9,w=spot.l/2-.15;
  const bronze=(u,U,y,Y)=>{plate(trimSet,f,u-.14,U+.14,y-.14,Y+.14,shadow,.06);plate(trimSet,f,u,U,y,Y,grille,.1);for(let k=1;k<(U-u)/.45;k++)plate(trimSet,f,u+k*.45-.035,u+k*.45+.035,y,Y,'#6d5f49',.13);for(let k=1;k<(Y-y)/.6;k++)plate(trimSet,f,u,U,y+k*.6-.035,y+k*.6+.035,'#6d5f49',.13)};
  bronze(-1.15,1.15,floor+4.3,floor+8.1);for(const s of [-1,1]){const [a,b]=[s*2.75,s*3.75].sort((m,n)=>m-n);bronze(a,b,floor+4.3,floor+8.1);bronze(a+.1,b-.1,floor+.9,floor+2.7)}
  for(const s of [-1,1]){const [a,b]=[s*w,s*(w-1.75)].sort((m,n)=>m-n);slab_(trimSet,f,a,b,0,.95,floor-1,floor+h,marble);slab_(trimSet,f,a-.08,b+.08,0,1.05,floor+h-.5,floor+h-.1,marble)}
  const row=[front(-2,.62),front(2,.62)];lathe(trimSet,...row[0],[[.78,floor-.6],[.78,floor+.12],[.62,floor+.2],[.6,floor+3],[.5,floor+h-.62],[.62,floor+h-.5]],14,[marble,'#d6d0c1']);lathe(trimSet,...row[1],[[.78,floor-.6],[.78,floor+.12],[.62,floor+.2],[.6,floor+3],[.5,floor+h-.62],[.62,floor+h-.5]],14,[marble,'#d6d0c1']);
  for(const u of [-2,2]){for(const s of [-1,1])slab_(trimSet,f,u+s*.55-.24,u+s*.55+.24,.02,1.26,floor+h-.72,floor+h-.2,'#dcd6c8');slab_(trimSet,f,u-.72,u+.72,0,1.24,floor+h-.22,floor+h,marble);solidPart(ringOf(...front(u,.62),.72,6),floor-.8,h)}
  slab_(trimSet,f,-w-.05,w+.05,0,1.2,floor+h,floor+h+1.35,marble);slab_(trimSet,f,-w-.35,w+.35,0,1.55,floor+h+1.35,floor+h+1.65,'#f3efe5');
  const y=floor+h+1.65,P=(u,k,v)=>{const [x,z]=front(u,v);return [x,k,z]},r=2.1,W=w+.35;skyTint.set(shadow);roofFace(trimSet,[P(-W,y,1.1),P(W,y,1.1),P(0,y+r,1.1)],skyTint);
  for(const s of [-1,1]){skyTint.set('#f3efe5');roofFace(trimSet,[P(s*W,y,1.6),P(0,y+r+.05,1.6),P(0,y+r+.05,-1),P(s*W,y,-1)],skyTint);roofFace(trimSet,[P(s*W,y,1.6),P(s*W,y+.38,1.6),P(0,y+r+.42,1.6),P(0,y+r+.05,1.6)],skyTint);roofFace(trimSet,[P(s*W,y+.38,1.6),P(0,y+r+.42,1.6),P(0,y+r+.42,-1),P(s*W,y+.38,-1)],skyTint)}
  lathe(trimSet,...front(0,1.12),[[0,y+.45],[.4,y+.6],[.48,y+.95],[.3,y+1.35],[0,y+1.45]],8,['#f3efe5']);
  wallWords(f,0,floor+h+.68,'PEOPLES  SAVINGS  BANK',{w:7.4,h:.62,paper:marble,ink:'#9b9485',v:1.24,font:'Georgia,serif'});
}
// Market House: brick arches below, a clock-like oval in each gable, a balustrade and urns along the eaves.
function marketTrim(hall){
  const {trimSet,top,trim,q,set}=hall,rise=hall.wings[0]?.rise||3;
  eachEdge(q,(a,b)=>{const f=wallAxis(a,b);
    if(f.l>25){railings(trimSet,[f(.2,.12),f(f.l-.2,.12)],top+.1,.8,trim,.5,3.4);return}
  });
  const w=hall.wings[0];if(!w)return;
  for(const s of [-1,1]){
    const end=s<0?w.u0:w.u1;for(const [r,h,v,c] of s*(w.at(1,0)[0]-w.at(0,0)[0])>0?[[1.4,1.4,.1,trim],[1.05,1.05,.15,'#4f7486']]:[[.8,1,.1,trim],[.52,.7,.15,'#7e95a8']]){const p=[];for(let k=0;k<16;k++){const t=k*TAU/16*s,[x,z]=w.at(end+s*v,w.mid+cos(t)*r);p.push([x,top+rise*.42+sin(t)*h,z])}skyTint.set(c);roofFace(trimSet,p,skyTint)}
  }
  for(const u of [w.u0+.7,w.u1-.7])for(const s of [-1,1]){const [x,z]=w.at(u,w.mid+s*(w.half-.3)),y=top+.95;lathe(trimSet,x,z,[[.3,y-.9],[.3,y],[.12,y+.12],[.3,y+.6],[.2,y+.85],[.05,y+1.15],[.1,y+1.35],[0,y+1.5]],8,[trim])}
}

// ---------- North Main Street
function hopeFront(hall){
  const {trimSet,set,front,levels,floor,trim,spot}=hall,f=Object.assign((u,v)=>front(u,v),{nx:spot.nx,nz:spot.nz}),teal='#2d4f52',w=spot.l/2;
  // Arched windows in twos either side of one in the middle.
  for(const i of [1,2]){for(const u of [-4.7,-3.35,0,3.35,4.7]){archPanel(trimSet,front,u,.07,.62,levels[i]+.62,levels[i]+3.12,trim);archPanel(trimSet,front,u,.11,.47,levels[i]+.62,levels[i]+2.94,darkGlass);plate(trimSet,f,u-.47,u+.47,levels[i]+1.72,levels[i]+1.8,trim,.14)}for(const u of [-4.02,4.02])plate(trimSet,f,u-1.5,u+1.5,levels[i]+.4,levels[i]+.62,trim,.13);plate(trimSet,f,-.8,.8,levels[i]+.4,levels[i]+.62,trim,.13)}
  wallWords(f,0,levels[2]+.02,'HOPE BLOCK',{w:2.5,h:.4,paper:trim,ink:'#4b3a2c',font:'Georgia,serif'});
  plate(trimSet,f,-w+.1,w-.1,levels[1]-1,levels[1]-.1,teal,.16);for(let k=0;k<=5;k++)slab_(trimSet,f,-w+.2+k*(2*w-.4)/5-.17,-w+.2+k*(2*w-.4)/5+.17,.02,.28,floor-.3,levels[1]-1,teal);
}
function cheapsideFront(hall){
  const {trimSet,front,levels,floor,trim,top,spot,color}=hall,f=Object.assign((u,v)=>front(u,v),{nx:spot.nx,nz:spot.nz}),w=spot.l/2,iron='#2b3338';
  // Brick piers with a sharp gable between them, and pale stone at every storey.
  for(const u of [-w+.35,-2,2,w-.35])slab_(trimSet,f,u-.34,u+.34,0,.28,levels[1]-.2,top+1.4,'#8a3a29');
  for(let i=1;i<4;i++)for(let k=-w+.7;k<w-.7;k+=.72)plate(trimSet,f,k,k+.34,levels[i+1]-.55,levels[i+1]-.2,trim,.12);
  for(const u of [-w+.35,w-.35])taper(trimSet,oblong(f,u-.4,u+.4,-.3,.36),top+1.4,top+2.4,.1,trim);
  plate(trimSet,f,-w+.1,w-.1,levels[1]-1,levels[1]-.2,iron,.16);wallWords(f,0,levels[1]-.6,'THE DESIGN CENTER',{w:5,h:.42,paper:iron,ink:'#e9e2d0',v:.2});
}
function metcalfDoor(hall){
  const {trimSet,q,floor,top,levels,color}=hall,brown='#7c3a28';
  // Banded brick at the corners, as if cut from stone.
  eachEdge(q,(a,b)=>{const f=wallAxis(a,b);if(f.l<9)return;for(const u of [0,f.l-1.5])for(let y=floor+.2;y<top-.7;y+=.62)plate(trimSet,f,u,u+1.5,y,y+.48,brown,.12)});
}
// Fifteen Westminster: two limestone towers with a court between them, open to the river, on an arcade of tall arches.
function trustTowers(hall){
  const river=sideOf(hall,f=>f.nx>.7&&f.nz<0),l=river.l,o=(u,U,v,V)=>[river(u,-v),river(U,-v),river(U,-V),river(u,-V)],w={h:46,n:11,c:hall.color,wall:'ashlar',win:'sash',bay:3,t:'#4e4a42',lid:'#e0d5bb',rc:'#a39d90'};
  lowWing(hall,{...w,q:o(.4,18.6,.4,50.2)});lowWing(hall,{...w,q:o(l-18.6,l-.4,.4,50.2)});lowWing(hall,{...w,h:42,q:o(18.6,l-18.6,27,50.2)});
  for(const u of [9.5,l-9.5]){const [x,z]=river(u,.35);risdBanner(x,z,atan2(river.nx,river.nz),hall.floor+7.2,{w:1.3,h:5,text:['RISD'],paper:'#234fa0'})}
  for(const u of [.4,l-18.6])for(let k=0;k<2;k++){const a=o(u,u+18.2,.4,50.2),y=hall.floor+(k?46.2:41.6);moulding(hall.trimSet,a,y,y+.5,k?1:.5,'#dfd4ba')}
}

// ---------- The quad and the mansions
// The dormitories of 1959: long brick slabs under low roofs, with white galleries along the side that looks at the quad.
const quadHall=kin({f:4,H:3,base:.3,c:'#a45f46',t:'#ece6d9',win:'pair',bay:3.4,roof:'gable',pitch:.3,rc:'#6b6e72',cor:'none',over:.55,gwin:0,baseBand:0,belt:[],door:{kind:'glass',w:3}});
function galleries(hall,test,at){
  const {trimSet,levels,top}=hall,white='#ece6d9';
  eachEdge(hall.q,(a,b)=>{const f=wallAxis(a,b);if(!test(f)||f.l<12)return;const n=round(f.l/3.4),w=f.l/n;
    for(let k=0;k<n;k++){
      // Not through the passage between the two halls.
      if([0,1].some(i=>{const [x,z]=f((k+i)*w,1.1);return x<-195&&x>-205&&z>-163.6&&z<-153.8}))continue;const u=k*w,U=u+w;
      for(let i=1;i<levels.length;i++){const y=i<levels.length-1?levels[i]:top;slab_(trimSet,f,u,U,0,1.15,y-.2,y,white);if(i<levels.length-1){slab_(trimSet,f,u,U,1.05,1.13,y+.9,y+.98,white);slab_(trimSet,f,u,U,1.06,1.12,y+.45,y+.5,white)}}
      for(const x of [u,U-.12])slab_(trimSet,f,x,x+.12,1.02,1.14,hall.floor-1,top,white);
    }
  });
  for(const [x,z] of at)chimney(hall.set,trimSet,x,z,1,0,top,hall.reach+hall.wings[0].rise+2.6,2.6,1.5,'#9a5740');
}
// The Met's dining room has a gable of glass behind tall white fins.
function metGable(hall){
  const {trimSet,set,floor,top}=hall,f=wallAxis([-240.9,-106.5],[-241.1,-137.2]),pitch=.3,half=f.l/2,rc=hall.look.rc,gable='#dfe3df';
  for(const [at,span,o] of [[axes(-241,-121.9,1,0),[0,26.8,-15.4,15.4],{}],[axes(-237,-137.2,0,-1),[-1,16.7,-4.3,4.3],{gable:hall.color,gableKind:hall.kind}],[axes(-214.3,-113.4,1,0),[-1,11.6,-6.5,6.5],{gable:hall.color,gableKind:hall.kind}]])wingRoof(set,at,span,top,pitch,{kind:'gable',keep:true,color:rc,gable,gableKind:0,over:.9,foot:hall.wall.base,plan:hall.q,...o});
  glazing(hall,f,.6,f.l-.6,floor,top-.2,{bay:2.6,c:'#e7e1d4',tone:1});
  for(let u=.5;u<f.l;u+=.86){const y=top+(half-abs(u-half))*pitch-.45;slab_(trimSet,f,u-.05,u+.05,.05,.6,floor+2.4,y,'#f3efe5')}
  chimney(set,trimSet,-218.7,-121.7,0,1,top+3,top+8.2,4.8,2.4,'#a98468','#8d8a84');
  for(let k=0;k<4;k++)slab_(trimSet,f,k*9.6+.4,k*9.6+1.2,.6,2.6,floor+2.3,floor+2.45,'#f3efe5');slab_(trimSet,f,.4,f.l-.4,2.4,2.6,floor+2.3,floor+2.5,'#f3efe5');
}
// South Hall (1985) mixes the slabs of the quad with a gabled pavilion on Waterman Street: a big arch over a tall porch.
function southPavilion(hall){
  const {trimSet,front,spot,floor,levels,top}=hall,f=Object.assign((u,v)=>front(u,v),{nx:spot.nx,nz:spot.nz}),w=6.4;
  slab_(trimSet,f,-w,w,-1,.7,floor-1.5,top+.9,'#a2583f');
  const o=Object.assign((u,v)=>front(u,v+.7),{nx:spot.nx,nz:spot.nz});
  plate(trimSet,o,-w,w,floor-1.2,levels[2]-.3,'#c9c0b1',.03);plate(trimSet,o,-2.6,2.6,floor-.2,levels[2]-.9,'#2a2d30',.08);for(const s of [-1,1]){lathe(trimSet,...o(s*1.15,.5),[[.36,floor-.6],[.32,levels[2]-.9],[.42,levels[2]-.7]],10,['#a2583f']);windowAt(hall,o,s*4.3,floor+.5,'office',2.2,2,{t:'#ece6d9',v:.09,c:'#c9c0b1'});windowAt(hall,o,s*4.3,levels[1]+.35,'round',1.1,1.1,{t:'#ece6d9',v:.09,c:'#c9c0b1'})}
  slab_(trimSet,o,-2.9,2.9,0,.9,levels[2]-.9,levels[2]-.5,'#c9c0b1');windowAt(hall,o,0,levels[2]-.2,'lunette',3.6,2,{t:'#ece6d9',v:.09,c:'#a2583f'});
  for(const u of [-4.6,0,4.6])windowAt(hall,o,u,levels[3]+.55,u?'pair':'triple',u?1.9:2.4,1.7,{t:'#ece6d9',v:.09,c:'#a2583f'});for(const u of [-4.6,4.6])windowAt(hall,o,u,levels[2]+.55,'pair',1.9,1.7,{t:'#ece6d9',v:.09,c:'#a2583f'});
  const [x,z]=front(0,.7);wingRoof(hall.set,axes(x,z,-spot.nx,-spot.nz),[-.2,9,-2.6,2.6],top+.9,.62,{kind:'gable',keep:true,color:'#6b6e72',gable:'#a2583f',over:.5,foot:hall.wall.base,plan:hall.q,gableWin:{kind:'lunette',trim:'#ece6d9',w:2,h:1,sill:.3,tone:0}});
  raisePorch(hall.set,trimSet,{...spot,x,z},{kind:'glass',w:2.2,canopy:0});
}
const risdLooks={
  'Waterman Street Building':{f:3,H:[5.1,4.3,3.5],base:1.7,front:'n',at:0,least:20,c:risdBrick,t:terracotta,win:'none',bay:5.12,roof:'flat',par:.7,cor:'dentil',corDeep:.7,corDrop:.35,ct:terracotta,cope:'#7b8a80',parColor:risdBrick,baseBand:0,baseColor:risdBrick,baseWall:'brick',
    side:({front,nx,nz,l})=>front?null:nz>.7||nx<-.7?{win:['segment','segment','attic'],bay:3.6,t:'#e2d3bd'}:null,extra:watermanFront,door:null},
  'College Building':{plan:[-388.4,-8.2,-358.9,-15.8,-352.2,-5,-374.3,4.7,-376.5,.9,-378.5,2.3,-383.2,3.9],f:4,H:[3.8,3.5,3.4,3.3],base:.3,front:'s',least:20,at:-7.4,c:'#91472f',t:'#efe6cf',win:'sash',bay:3.1,roof:'none',cor:'dentil',belt:[1],beltColor:limestone,rc:'#5c5a5e',
    side:({nx,l})=>nx<-.8&&l>12?{win:['sash'],count:5}:null,extra:collegeSteps,door:{kind:'surround',w:2.9,h:3.1,pair:true,leaf:'#2f3b36',color:'#e8dfca'}},
  'Chace Center':{f:5,H:[5,4.2,4.2,4.2,4.2],base:.05,front:(nx,nz,l)=>nz<-.9&&l<15&&l>10,at:-1,w:'clap',c:'#dde4e5',ws:['brick'],cs:[chaceBrick],t:'#c3ccce',win:'none',bay:4,roof:'flat',par:.7,cor:'none',baseBand:0,cope:'#c3ccce',side:({nx,nz})=>nx>.7||nz>.7?{w:'brick',c:chaceBrick,win:null}:null,extra:chaceBox,door:{kind:'glass',w:5,canopy:false,color:'#3c464b'}},
  'Pendleton House':{plan:[-339.2,-104.3,-335.1,-88.2,-349.6,-84.7,-354,-99.9,-345,-102.6],f:2,H:[4.1,3.7],base:1,front:'e',at:0,least:12,c:'#8f4a3f',t:'#eee6d3',win:'many',pane:{many:{w:1.3,h:2.25,sill:.75}},bay:3.34,shut:'#22242a',cor:'mod',corDeep:.7,roof:'hip',pitch:.2,rc:slateGrey,bal:true,chim:[[-.42,.7],[-.42,-.7],[.42,.7],[.42,-.7]],extra:pendletonFront,door:{kind:'portico',w:3.5,d:1.9,h:3.2,r:.2,top:'rail',leaf:'#22242a'}},
  'Farago Wing':{f:2,H:[4.6,4.2],floorAt:-21.35,base:.1,front:(nx,nz,l)=>nx>.9&&l>10.95&&l<11.15,at:1.92,c:'#a05a45',win:['many','segment'],bay:4.2,t:'#e4dac4',roof:'flat',par:.8,cor:'plain',ct:'#d6cab2',baseBand:0,belt:[1],beltColor:'#d6cab2',baseColor:'#8c5040',baseWall:'brick',rc:'#5a5c60',side:({front,nx,nz,l})=>front||nz<-.9&&l<3?{win:null}:nx>.9&&l>11.6&&l<12.1?{win:null}:null,extra:faragoFront,door:{kind:'glass',w:2.5,canopy:false,color:'#3f4c50'}},
  'Memorial Hall':{f:2,H:[5.2,4.4],base:1.3,front:'e',least:10,at:0,w:'ashlar',c:'#ad7f61',t:'#80573f',win:['slit','arch'],pane:{arch:{w:1.5,h:3.4,sill:.4}},bay:4.4,roof:'none',rc:'#5a565b',cor:'dentil',baseColor:'#99705a',baseWall:'ashlar',side:({front})=>front?{win:null}:null,extra:memorialFront,door:null},
  'Bank Building':{f:1,H:10.9,base:.5,front:'w',at:0,w:'ashlar',c:marble,t:'#f3efe5',win:'none',bay:6,roof:'flat',par:1.2,cor:'none',baseColor:'#d6d0c1',side:({nz})=>nz<-.7?{w:'brick',c:'#9a5743'}:null,extra:bankTemple,door:{kind:'surround',w:2.5,h:3.1,pair:true,leaf:'#3a332b',color:marble,top:'ped'}},
  'Market House':{f:3,H:[4.1,3.5,3.4],base:.2,front:'n',plan:[-438.9,5.7,-418.4,-7.75,-411.7,2.45,-432.1,15.9],side:({nx})=>nx>.7?{count:3,win:['none','none','many'],pane:{w:1.3,h:1.4,sill:1}}:null,c:'#8a4536',t:'#ead9b8',win:['arch','many','many'],pane:{arch:{w:2.3,h:3.3,sill:.2},many:{w:1.35,h:2.1,sill:.7}},bay:3.4,cor:'plain',roof:'gable',pitch:.52,limit:1,rc:'#6b686b',gwin:0,belt:[1,2],beltColor:'#7a3b2e',chim:[[-.4,.4],[.1,.4],[.4,-.4]],extra:h=>{marketTrim(h);marketEast(h)},door:{kind:'fan',w:2.3,color:'#ead9b8',leaf:'#3f4a45'}},
  'Metcalf Building':{f:3,H:[4.8,4.4,4.3],base:.5,front:'w',least:20,at:20.6,c:'#8f4a36',t:'#d8cdb8',wt:'#cbbfa6',win:'factory',pane:{factory:{w:3.4,h:3.3,sill:.6}},bay:4.6,roof:'flat',par:1,cor:'dentil',corDeep:.55,belt:[1,2],beltColor:limestone,pil:{w:.8,out:.16,c:'#8a4532',all:true},extra:metcalfDoor,door:{kind:'arch',color:limestone,w:2.6,h:4.4,pair:true,leaf:'#54646a'}},
  'Hope Block':{f:3,H:[4.7,3.8,3.7],base:.12,front:'e',at:0,c:'#ab4c31',t:'#e0d2ac',win:['shop','none','none'],bay:2.5,roof:'mansard',rise:3.4,deep:1.2,rc:'#6e6f77',cor:'bracket',gap:.8,ct:'#cbbf9f',baseBand:0,dorm:{gap:4.1,kind:'arch',w:2.2,h:2,win:'pair',front:true,wall:'#cbbf9f'},side:({front,l})=>front?null:{win:['two','two'],bay:3.4},extra:hopeFront,door:{kind:'glass',w:2.4,canopy:false,color:'#2d4f52'}},
  'Cheapside Building':{f:4,H:[4.7,3.9,3.7,3.4],base:.12,front:'e',at:0,c:'#97402d',t:'#dccba4',win:['shop','triple','triple'],bay:4,roof:'flat',par:.9,cor:'bracket',ct:'#b08f6d',baseBand:0,ped:{w:4.6,pitch:1.25,up:.9,win:'triple',ww:1.7,wh:1.6},extra:cheapsideFront,side:({front})=>front?null:{win:['two','two'],bay:3.4},door:{kind:'glass',w:2.4,canopy:false,color:'#2b3338'}},
  'Hospital Trust Building':{f:2,H:[7.4,4.4],base:.3,front:(nx,nz)=>nx>.6&&nz>0,w:'ashlar',c:'#d9cbaa',t:'#4e4a42',wt:'#3f3b34',win:['arch','sash'],pane:{arch:{w:2.7,h:5.6,sill:.5}},bays:[4.4,3],bay:4.4,roof:'flat',par:.8,cor:'mod',ct:'#e2d7bd',belt:[1],beltColor:'#e6dbc2',extra:trustTowers,door:{kind:'surround',w:3.8,h:4.8,pair:true,tall:2.8,color:'#e2d7bd',leaf:'#4a3b2a'}},
  'Bayard Ewing Building, RISD Architecture Building':{f:4,H:[4,3.7,3.6,3.4],base:.3,front:'e',at:0,c:'#a04b36',t:'#e3dccb',wt:'#5d8a77',win:'one',pane:{one:{w:1.3,h:2.35,sill:.6}},bay:3.5,roof:'gable',pitch:.55,rc:'#64626a',gwin:'triple',cor:'dentil',ct:'#6d9886',chim:[[.1,.34]],chimW:2.2,cup:{r:1.7,h:1.8,base:.9,n:4,cap:'hip',roof:'#6d9886',color:'#6d9886',win:'one',spike:0,u:6},
    side:({front})=>front?{count:6}:null,extra:h=>{const f=Object.assign((u,v)=>h.front(u,v),{nx:h.spot.nx,nz:h.spot.nz}),w=h.spot.l/2;glazing(h,f,-w+.4,w-.4,h.floor,h.levels[1]-.7,{c:'#cfc6b4',bay:2.5,v:.12});for(let k=0;k<=8;k++)slab_(h.trimSet,f,-w+.1+k*(2*w-.7)/8,-w+.6+k*(2*w-.7)/8,.02,.26,h.floor-.8,h.levels[1]-.7,'#d8d1c1');plate(h.trimSet,f,-w,w,h.levels[1]-.75,h.levels[1]-.05,'#d8d1c1',.28);wallWords(f,-2.4,h.levels[1]-.4,'BAYARD EWING BUILDING',{w:6,h:.4,paper:'#d8d1c1',ink:'#3a3631',v:.31})},door:{kind:'glass',w:2.6,canopy:false}},
  'Illustration Studies Building':{f:4,H:[4.2,3.6,3.5,3.2],base:.2,front:'s',c:'#99503b',t:'#d9cdb6',ws:['ashlar'],cs:['#cbbfaa'],win:['many','one','one'],pane:{one:{w:1.15,h:2,sill:.8},many:{w:2,h:2.5,sill:.6}},bay:3.05,roof:'gable',pitch:.62,limit:2,rc:'#5e5b60',gwin:'pair',cor:'plain',corDeep:.3,chim:[[-.46,.35],[-.46,-.35],[.3,.4]],chimColor:'#8f4a38',door:{kind:'glass',w:3,canopy:false}},
  'What Cheer Garage & Studios':{f:3,H:[4.5,4,3.9],base:.15,front:'e',c:'#b05238',t:'#cbbfa9',wt:'#3b5b58',win:['factory','factory','factory'],pane:{factory:{w:4.2,h:2.9,sill:.6}},bay:5.2,roof:'flat',par:1.2,cor:'none',belt:[1,2],beltColor:'#cbbfa9',cope:'#cbbfa9',pil:{w:.75,out:.2,c:'#cbbfa9',all:true},ped:{w:5,pitch:.3,up:1.2,win:0,deep:1.5,c:'#cbbfa9',wall:'plain'},door:{kind:'glass',w:4,canopy:false}},
  "RISD President's House":{f:2,H:[3.2,2.8],base:.9,front:'s',least:14,w:'clap',c:'#f3f0e6',t:'#ffffff',win:'sash',bay:3.1,shut:'#23292b',roof:'gambrel',pitch:1.15,rc:'#7b828a',gc:'#a85a44',gw:'brick',gwin:'lunette',cor:'plain',dorm:{gap:4.4,kind:'arch',wall:'#f3f0e6'},chim:[-.48,.42],chimColor:'#a24d39',bows:[{u:-5.6,w:3,win:'sash',c:'#f3f0e6'},{u:5.6,w:3,win:'sash',c:'#f3f0e6'}],door:{kind:'portico',w:3.6,d:1.9,n:4,top:'rail',leaf:'#2b3634'}},
  'RISD Admissions Office':{f:3,H:[4.1,3.8,3.2],base:.8,front:'s',least:12,at:0,side:({front,nx,l})=>front?{count:3}:nx<-.7&&l>12?{count:4}:null,c:'#b45238',t:'#7d5a49',wt:'#5a4a40',win:['segment','segment','two'],pane:{segment:{w:1.7,h:2.7,sill:.75},two:{w:1.5,h:2.1,sill:.75}},bay:4.4,cor:'bracket',gap:1.5,ct:'#4c4a45',corDeep:1,roof:'deck',rise:.9,deep:4.2,top:'#d9d8d1',rc:'#7b776d',belt:[1,2],over:1.1,chim:4,chimColor:'#b45238',bows:[{u:0,side:()=>{const f=northFace(-133.05,-288.2,1,0);return (u,v)=>f(-u,v)},w:8,d:1.3,n:3,kind:'bow',win:'segment',roof:'flat'}],
    extra:h=>{woodsGerryPorch(h);const x=-131.78,z=-288.2,y=max(elevation(x,z),elevation(x+1,z));raisePorch(h.set,h.trimSet,{...h.spot,x,z,nx:1,nz:0,ux:0,uz:-1,mid:0,y},{kind:'arch',w:2,h:3,color:'#7d5a49',pair:true,leaf:'#5a3527'})},door:null},
  'Benson Hall':{f:3,H:[3.8,3.8,3.6],base:.9,front:'w',at:0,c:'#97503d',t:'#e8dcc2',ws:['ashlar'],cs:['#cdbd9e'],win:'triple',pane:{triple:{w:2.5,h:2.2,sill:.7}},bay:4.8,roof:'flat',par:.6,cor:'mod',belt:[1],beltColor:'#dfd0b1',extra:h=>{railings(h.trimSet,[...h.q,h.q[0]],h.reach,.8,h.trim)},door:{kind:'portico',w:3.4,d:1.7,h:2.9,top:'rail',pair:true}},
  'Washington Place':{f:4,H:[4.6,4,4,3.4],base:.5,front:'s',c:'#9c4e3b',t:'#efe7d4',win:'sash',bay:3.4,cor:'mod',roof:'deck',rise:4,rc:'#67666b',belt:[1,3],beltColor:'#efe7d4',pil:{w:.75,out:.2,from:1,stop:3.4,every:2},chim:[[-.3,.2],[.3,.2],[-.3,-.2],[.3,-.2]],cup:{r:2.6,h:4.2,base:6.5,n:8,cap:'bell',roof:'#f4efe4',spike:2.1},door:{kind:'portico',w:5,d:2,n:4,h:3.8,pair:true}},
  'Carr House':{f:2,H:[4.1,4.3],floorAt:-20.34,base:.8,plan:[-347,-141.4,-344.2,-139.7,-339.4,-123.3,-356.7,-118.8,-361.3,-137.8,-354.1,-140.1],front:(nx,nz,l)=>nz<-.9&&l>7&&l<7.4,at:-1.9,ws:['rubble','shingle'],cs:['#8f7b66','#c69d78'],c:'#c69d78',t:'#46302f',win:['one','one'],pane:{one:{w:1.25,h:2.25,sill:.8}},bay:3.2,belt:[1],beltColor:'#4a2f33',
    cor:'plain',ct:'#46302f',roof:'mansard',rise:5,deep:3.7,rc:'#626a75',top:'#3c3d43',gwin:0,chim:0,baseWall:'rubble',baseColor:'#7d6b59',dorm:{gap:4.8,kind:'gable',win:'pair',w:1.9,wall:'#46302f',on:(nx,nz)=>nx<.9&&nz<.7},side:({nx,nz,l})=>nx>.9&&l>15?{win:null}:nz>.7?{ws:['brick','brick'],cs:['#8c4238','#8c4238'],w:'brick',c:'#8c4238',count:3}:null,extra:carrHouse,door:null},
  'Homer Hall':quadHall({plan:[-265.5,-153.7,-265.7,-171.5,-227.1,-171.8,-227,-153.9],f:4,front:'n',side:({nz})=>nz>.7?{win:'curtain',bay:2.6}:null,extra:h=>{
    const q=[[-303,-153.4],[-303.2,-171.3],[-265.7,-171.5],[-265.5,-153.7]],y=-5.6;lowWing(h,{q,h:h.top-h.floor+y,n:3,win:'pair',bay:3.4,c:h.color,t:h.trim,rc:'#6b6e72'});wingRoof(h.set,axes(-284.3,-162.4,1,0),[-19,18.4,-8.9,8.9],h.top+y,.3,{kind:'gable',keep:true,color:'#6b6e72',gable:h.color,over:.55,foot:h.wall.base});galleries(h,f=>f.nz>.7,[[-264.4,-162.6]]);for(const x of [-253.3,-241.4,-231.3])prism(h.trimSet,oblong(axes(x,-160.2),-.6,.6,-.6,.6),h.top+1,h.top+2.9,'#5d6064')}}),
  'Nickerson Hall':quadHall({f:4,front:'e',side:({nx,nz})=>nx<-.7?{win:'curtain',bay:2.6}:abs(nz)>.7?{win:null}:null,extra:h=>{galleries(h,f=>f.nx<-.7,[[-189,-151]]);for(const z of [-157,-151.3,-133.5])prism(h.trimSet,oblong(axes(-196,z),-.6,.6,-.6,.6),h.top+.6,h.top+2.4,'#5d6064')}}),
  'South Hall':quadHall({plan:[-289.9,-141.8,-289.9,-143.1,-292.8,-145.1,-303.2,-147.9,-303,-153.4,-294.9,-153.4,-294.6,-152.3,-290.8,-151.1,-287.3,-149.1,-283.2,-145.5,-282.1,-146.7,-272.9,-147,-253.2,-126.9,-253.3,-118.8,-254.6,-117.4,-258.4,-110.3],f:4,H:[3.6,3.3,3.2,3.2],front:(nx,nz,l)=>nz>.6&&l>40,at:0,c:'#a2583f',roof:'deck',rise:2.8,deep:5,rc:'#8f9190',top:'#4c4e52',cor:'plain',ct:'#c9c0b1',belt:[1],beltColor:'#c9c0b1',extra:h=>{southPavilion(h);risdQuad(h)},door:null}),
  'Metcalf Refectory (the Met)':{f:1,H:6.4,base:.4,front:'s',c:'#a45f46',t:'#ece6d9',win:'curtain',pane:{curtain:{h:5.6,sill:.4}},bay:3.2,roof:'none',rc:'#6b6e72',cor:'none',baseBand:0,side:({nx,l})=>nx<-.7?{win:null}:null,extra:metGable,door:{kind:'glass',w:3.6}}
};
for(const [name,look] of Object.entries(risdLooks)){hallLooks.set(name,look);guessedLooks.delete(name)}
// No photograph of these was found, or only of one side.
for(const name of ['East Hall','North Hall','Homer-Nickerson Connector','Industrial Design Building','Auditorium Building','Ewing Multicultural Center','Fire House','Canal Street Studios'])guessedLooks.add(name);

// ---------- Outdoors
// The lawn students call the Beach, with their work on it, and signs at the doors of the school.
function risdGrounds(){
  const kept=seed;
  for(const q of [[-405.6,-39.2,-2.4,'Chace Center','RISD Museum|20 North Main Street'],[-327.2,-83.6,1.29,'Museum','224 Benefit Street|Radeke Building'],[-350.5,2.6,.4,'College Building','2 College Street'],[-323.5,-39.5,1.29,'Memorial Hall','226 Benefit Street'],[-306.4,-149.2,.5,'RISD Beach','and the Quad']])if(!isBlocked(q[0],q[1],1.2))risdSign(...q);
  studioLawn();
  seed=kept;
}
// Pieces of student work: a stack of painted boxes, a chair for a giant, a ring of bent wood and prints drying on a line.
function studioLawn(){
  const at=(x,z,a=0)=>group(campus,x,0,z,a),wood='#c89a5f';
  {const g=at(-327.4,-166.4,.4);for(const [y,s,c,r] of [[.7,1.4,risdRed,0],[2,1.2,'#f0c04a',.5],[3.05,.9,'#3b6ea5',1.1],[3.85,.7,'#f3efe5',.2]])box(g,c,0,y,0,s,s,s).rotation.y=r;block(-327.4,-166.4,1.7,1.7,4.2)}
  {const g=at(-318.2,-169.2,-.5),c='#d8552f';for(const x of [-.8,.8])for(const z of [-.7,.7])box(g,c,x,z<0?1.9:.9,z,.16,z<0?3.8:1.8,.16);box(g,c,0,1.8,0,1.9,.16,1.7);for(const y of [2.6,3.4])box(g,c,0,y,-.7,1.6,.34,.12);block(-318.2,-169.2,1.9,1.9,2)}
  {const g=at(-312.4,-162.6,.9);for(let k=0;k<3;k++)ring(g,wood,0,1.35,k*.42-.42,1.3-k*.16,.09,22);box(g,'#8b8378',0,.12,0,1.8,.24,1.6);block(-312.4,-162.6,1.6,1.6,2.6)}
  // Prints on a line between two posts.
  {const x=-321.6,z=-154.2,g=at(x,z,.16);for(const s of [-1,1]){cyl(g,wood,s*2.6,1.05,0,.06,2.1);block(x+s*2.6*cos(.16),z-s*2.6*sin(.16),.2,.2,2)}rod(g,'#4a3b30',[-2.6,1.98,0],[2.6,1.98,0],.02);
    for(let i=0;i<5;i++)sheetPlane(g,sheetFace(80,104,(c,w,h)=>{c.fillStyle='#fbf7ec';c.fillRect(0,0,w,h);c.fillStyle=[risdRed,'#2f5d8a','#e0a93a','#3f7a5c','#2a2624'][i];c.beginPath();if(i%2){c.arc(40,46,24,0,TAU)}else{c.moveTo(12,84);c.lineTo(40,14);c.lineTo(68,84)}c.fill();c.fillStyle='#fbf7ec';c.fillRect(34,30+i*6,12,8)}),-1.9+i*.95,1.5,.01,.72,.94)}
  // Three people drawing: two at easels and one on the grass.
  for(const [x,z,a,sit] of [[-324.6,-160.2,2.6],[-324,-164,-1.2],[-330.6,-158.8,2,true]]){
    if(isBlocked(x,z,.8))continue;const g=at(x,z,a);student(g,0,0,0,0,!!sit);block(x,z,.9,.9,1.7);
    if(sit){box(g,'#fbf7ec',0,.62,.5,.62,.04,.46).rotation.x=.5;box(g,'#2a2624',.6,.32,-.1,.1,.62,.84);continue}
    for(const s of [-1,1])rod(g,wood,[s*.42,0,1],[0,1.9,1.12],.03);rod(g,wood,[0,0,1.7],[0,1.8,1.14],.03);box(g,'#fbf7ec',0,1.24,1.05,.84,.62,.04).rotation.x=-.1;box(g,'#2b2f33',0,.88,.98,.7,.05,.12);box(g,'#2a2624',.62,.34,.2,.09,.66,.9);
  }
}
