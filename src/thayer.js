// What stands about on Thayer Street and by the Sciences Library: things in the shop windows, the marquee of the Avon,
// street trees, poles and wires, tables outside, a food truck, the shady beds of the Sciences Park, the garden of the
// Urban Environmental Lab, shelters and boats. All of it goes into the city's own surfaces, like grounds.js.
const lifeRandom=penRandom(1994);

// ---------- Boxes and panels in the frame of a wall: s along it, y up from `base`, o out of it.
function wallFrame(f,t,base){
  const x=f.x+f.ux*t,z=f.z+f.uz*t,P=(s,y,o)=>[x-f.ux*s+f.nx*o,base+y,z-f.uz*s+f.nz*o];
  return {P,
    panel(set,s,y,w,h,o,color){quadTint.set(color);roofFace(set,[P(s-w/2,y-h/2,o),P(s+w/2,y-h/2,o),P(s+w/2,y+h/2,o),P(s-w/2,y+h/2,o)],quadTint)},
    shape(set,list,o,color){quadTint.set(color);roofFace(set,list.map(([s,y])=>P(s,y,o)),quadTint)},
    slab(set,s0,s1,y0,y1,o0,o1,color){
      const q=(...c)=>roofFace(set,c.map(a=>P(...a)),quadTint);quadTint.set(color);
      q([s0,y0,o1],[s1,y0,o1],[s1,y1,o1],[s0,y1,o1]);q([s1,y0,o1],[s1,y0,o0],[s1,y1,o0],[s1,y1,o1]);q([s0,y0,o0],[s0,y0,o1],[s0,y1,o1],[s0,y1,o0]);
      q([s0,y1,o1],[s1,y1,o1],[s1,y1,o0],[s0,y1,o0]);q([s0,y0,o0],[s1,y0,o0],[s1,y0,o1],[s0,y0,o1]);
    }};
}

// ---------- Shop windows: what is for sale stands or hangs just before the dark glass
// A panel that is lit at night: it takes its texture from one point of the clapboard wall in blocks.js, the cross of the
// glazing bars of a lit window, which is white by day and glows after dark.
function litPanel(w,at,s,y,wide,high,o,color){
  const [a,,b]=w.P(s+wide/2,0,o),[c,,d]=w.P(s-wide/2,0,o),low=w.P(s,y-high/2,o)[1];
  quadTint.set(color);wallQuad(surface(chunkAt(...at),'clap'),[a,b],[c,d],low,low+high,64/512,64/512,1-66/512,1-66/512,quadTint);
}
const wares=['#c9503f','#e3b04b','#4f8a8b','#efe4cc','#7a5c86','#6f9a5c','#d98a5b','#3f5f8a'];
function dressWindow(f,t,base,mid,wide,kind,name){
  const r=lifeRandom,set=surface(chunkAt(f.x+f.ux*t,f.z+f.uz*t),'door'),w=wallFrame(f,t,base),O=.185,n=max(1,round(wide/1.7)),bay=wide/n,any=l=>l[floor(r()*l.length)];
  const food=/restaurant|cafe|fast_food|ice_cream/.test(kind),dress=/clothes|optician/.test(kind),goods=/gift|convenience|books|piercing/.test(kind);
  // What one sees of the room: its back wall in the light and the floor. Above it is the bright ceiling, see shopfront().
  const rooms=food?['#d79a52','#8a5a3a']:dress?['#e2d2b4','#a68b6c']:goods?['#d8bd8e','#8f7050']:['#9fb0ab','#6b7a78'],room=name?rooms:null,back=.17;
  for(let i=0;i<n;i++){
    const s=mid+(i+.5-n/2)*bay,k=bay-.24;
    if(room){
      litPanel(w,[f.x+f.ux*t,f.z+f.uz*t],s,1.58,bay-.05,1.7,back,room[0]);w.panel(set,s,.98,bay-.05,.46,back+.005,room[1]);
      // Someone inside, now and then.
      if(food&&r()<.5||!food&&r()<.25){const X=s+(r()-.5)*k*.5,c=any(wares);w.shape(set,[[X-.2,1.02],[X+.2,1.02],[X+.17,1.5],[X+.08,1.6],[X-.08,1.6],[X-.17,1.5]],back+.008,c);w.shape(set,Array.from({length:8},(_,a)=>[X+cos(a*TAU/8+.4)*.115,1.76+sin(a*TAU/8+.4)*.14]),back+.008,any(['#e8bf98','#c98f66','#8a5a3c','#f0d0ad']));w.shape(set,[[X-.12,1.78],[X+.12,1.78],[X+.09,1.92],[X-.09,1.92]],back+.011,any(['#33241c','#5a3a22','#1f1c1c','#a8743c']))}
    }
    if(food){
      // Lamps over the tables, a counter, now and then a sign.
      for(const u of k>1.1?[-.26,.26]:[0]){const X=s+u*k;w.panel(set,X,2.6,.02,.34,O,'#d9cbb0');w.shape(set,[[X-.17,2.28],[X+.17,2.28],[X+.07,2.46],[X-.07,2.46]],O,'#f0c25a')}
      w.panel(set,s,.86,k,.3,O,'#7d5236');w.panel(set,s,1.02,k,.05,O,'#c99a62');
      for(let c=0;c<3;c++){const X=s+(c-1)*k*.3+(r()-.5)*.14;w.panel(set,X,1.13,.11,.16,O,any(['#f4ead6','#c9503f','#4f8a8b','#e3b04b']))}
      if(i===floor(n/2)&&r()<.6){w.shape(set,Array.from({length:10},(_,a)=>[s+cos(a*TAU/10)*.36,1.85+sin(a*TAU/10)*.2]),O,'#d8402f');w.shape(set,Array.from({length:10},(_,a)=>[s+cos(a*TAU/10)*.29,1.85+sin(a*TAU/10)*.14]),O+.01,'#2b3444');for(let c=0;c<4;c++)w.panel(set,s-.17+c*.113,1.85,.07,.12,O+.02,'#fff0cf')}
    }else if(dress){
      // Two figures in this week's clothes.
      for(const u of [-.25,.25]){
        const X=s+u*k,top=any(wares),low=any(['#2f3c52','#6b4a35','#8f9aa0','#33302f']);
        w.shape(set,Array.from({length:8},(_,a)=>[X+cos(a*TAU/8)*.1,2.32+sin(a*TAU/8)*.13]),O,'#e6d6bd');w.shape(set,[[X-.13,1.5],[X+.13,1.5],[X+.23,2.12],[X-.23,2.12]],O,top);
        w.shape(set,[[X-.15,.78],[X-.02,.78],[X,1.5],[X-.13,1.5]],O,low);w.shape(set,[[X+.02,.78],[X+.15,.78],[X+.13,1.5],[X,1.5]],O,low);
      }
    }else if(goods){
      // Shelves.
      for(const y of [.8,1.32,1.84]){w.panel(set,s,y,k,.05,O,'#b58a5c');for(let X=s-k/2+.08;X<s+k/2-.14;){const a=.09+r()*.16,h=.16+r()*.24;w.panel(set,X+a/2,y+.03+h/2,a,h,O,any(wares));X+=a+.03+(r()<.2?.12:0)}}
    }else if(r()<.8){
      // Posters, or a plant.
      if(r()<.55){const h=.8+r()*.4,q=h*.68,c=any(wares);w.panel(set,s,1.7,q,h,O,'#f4ead6');w.panel(set,s,1.78,q-.1,h*.6,O+.01,c);for(let c=0;c<2;c++)w.panel(set,s,1.7-h*.33-c*.08,q*.6,.035,O+.01,'#4a4440')}
      else{w.shape(set,[[s-.17,.74],[s+.17,.74],[s+.23,1.08],[s-.23,1.08]],O,'#b8674a');for(let a=-3;a<=3;a++)w.shape(set,[[s-.04,1.06],[s+.04,1.06],[s+a*.15+.03,1.75-abs(a)*.16],[s+a*.17-.04,1.6-abs(a)*.18]],O+.004*(a+3),a%2?'#5f8f4a':'#7aa956')}
    }
  }
  // A sticker on the door glass, and tables outside.
  if(food&&name&&f.gap>4.2&&wide>1.6)for(const s of wide>4?[mid-wide*.27,mid+wide*.27]:[mid])pavementTable(w.P(s,0,1.15),atan2(f.uz,f.ux));
}
function pavementTable([x,,z],turn){
  if(leftBare(x,z)||onWayLine(x,z,.8))return;
  const set=surface(chunkAt(x,z),'door'),y=elevation(x,z),c=cos(turn),s=sin(turn),at=(u,v)=>[x+u*c-v*s,z+u*s+v*c],iron_='#33373b',top=lifeRandom()<.5?'#a8653f':'#3f6b6b';
  prism(set,ringOf(x,z,.05,5),y,y+.72,iron_,false);prism(set,ringOf(x,z,.24,8),y,y+.05,iron_);prism(set,ringOf(x,z,.38,10),y+.72,y+.77,top);
  for(const k of [-1,1]){
    const u=k*.72;prism(set,oblong(at,u-.2,u+.2,-.2,.2),y+.43,y+.48,top);prism(set,oblong(at,u+k*.2-.025,u+k*.2+.025,-.2,.2),y+.6,y+.92,top);
    for(const [a,b] of [[-.17,-.17],[.17,-.17],[.17,.17],[-.17,.17]]){const back=a*k>0,h=back?.9:.43,[X,Z]=at(u+a,b);prism(set,oblong((p,q)=>[X+p*c-q*s,Z+p*s+q*c],-.02,.02,-.02,.02),y,y+h,iron_,false)}
  }
  solidPart(oblong(at,-.95,.95,-.36,.36),y,.8);
}
// Is the middle of a street or walk within r?
const onWayLine=(x,z,r)=>(wayGrid.get(floor(x/16)*4096+floor(z/16))??noWalls).some(s=>segmentGap(x,z,s)+s[4]<r);
const leftBare=(x,z)=>doors.some(d=>abs(d.x-x)<6&&abs(d.z-z)<6&&hypot(d.x+d.dx*1.2-x,d.z+d.dz*1.2-z)<1.6);

// ---------- The Avon Cinema: a front of cream terracotta with an arch, and a black marquee with its board of white
// letters. After photographs of 260 Thayer Street.
function avonCinema(f,t,base){
  const set=surface(chunkAt(f.x+f.ux*t,f.z+f.uz*t),'roof'),w=wallFrame(f,t,base),cream='#e9dcc0',shade='#cdbd9d',black='#24252a',W=2.75,O=.5;
  w.slab(set,-W,W,0,8.1,-.3,O,'#a5614c');for(const s of [-1,1])w.slab(set,s*W-.32,s*W+.32,0,8.1,0,O+.12,cream);
  // The arch: a dark lunette in a wide ring of stone.
  const arc=(r,n=12)=>Array.from({length:n+1},(_,i)=>[cos(i*PI/n)*r,5.7+sin(i*PI/n)*r]);
  w.shape(set,arc(1.95),O+.06,cream);w.shape(set,arc(1.36),O+.1,'#34465a');
  for(let i=1;i<6;i++){const a=i*PI/6;w.shape(set,[[cos(a+.02)*.3,5.7+sin(a+.02)*.3],[cos(a-.02)*.3,5.7+sin(a-.02)*.3],[cos(a-.02)*1.36,5.7+sin(a-.02)*1.36],[cos(a+.02)*1.36,5.7+sin(a+.02)*1.36]],O+.12,cream)}
  w.slab(set,-.22,.22,6.95,7.8,O,O+.26,shade);w.slab(set,-W-.2,W+.2,5.45,5.7,O,O+.16,cream);
  w.slab(set,-W-.4,W+.4,8.1,8.4,-.3,O+.75,'#7a2a26');w.slab(set,-W-.25,W+.25,7.86,8.1,-.3,O+.4,'#8d3a31');
  for(let i=0;i<6;i++){const s=-W+.1+i*(2*W-.2)/5;w.slab(set,s-.09,s+.09,7.5,7.9,O,O+.36,'#7a2a26')}
  // The lobby: doors in black frames between cases with posters.
  w.slab(set,-W+.3,W-.3,0,3.3,O,O+.03,'#3a2f2c');
  for(const s of [-.86,0,.86]){w.panel(set,s,1.2,.78,2.3,O+.05,black);w.panel(set,s,1.3,.6,1.8,O+.07,'#3d5a72');w.panel(set,s+.22,1.15,.04,.5,O+.09,'#d9b260')}
  [[-1.86,'#c9503f','#f0c25a'],[1.86,'#3f6b8a','#efe4cc']].forEach(([s,a,b])=>{w.panel(set,s,1.75,.86,1.36,O+.05,'#c8a24d');w.panel(set,s,1.75,.72,1.2,O+.07,a);w.shape(set,Array.from({length:9},(_,i)=>[s+cos(i*TAU/9)*.23,1.9+sin(i*TAU/9)*.23]),O+.09,b);w.panel(set,s,1.32,.5,.09,O+.09,'#fff0cf')});
  // The marquee, with bulbs under it.
  w.slab(set,-W-.1,W+.1,3.25,4.95,O,O+1.35,black);w.slab(set,-W+.35,W-.35,4.95,5.95,O+.5,O+1.3,black);
  for(const y of [5.05,5.2])for(const s of [-1,1])w.slab(set,s*(W-.12)-.26,s*(W-.12)+.26,y,y+.07,O+.6,O+1.3,'#e8e2d2');
  for(let i=0;i<9;i++)for(const o of [.3,.8]){const s=-W+.25+i*(2*W-.5)/8;w.slab(set,s-.05,s+.05,3.18,3.26,O+o-.05,O+o+.05,'#ffe3a0')}
  const g=group(campus,f.x+f.ux*t,0,f.z+f.uz*t,atan2(f.nx,f.nz));g.userData.base=base;
  sheetPlane(g,sheetFace(420,90,letter('AVON','#fff6e0',black,'Arial,sans-serif',86)),0,5.45,O+1.32,W*2-.8,.92);
  sheetPlane(g,sheetFace(520,140,(c,a,b)=>{
    c.fillStyle='#f7f1e0';c.fillRect(0,0,a,b);c.strokeStyle='#c9c0ab';c.lineWidth=2;for(let y=46;y<b;y+=46){c.beginPath();c.moveTo(8,y);c.lineTo(a-8,y);c.stroke()}
    c.textAlign='center';c.textBaseline='middle';c.font='bold 34px "Arial Narrow",Arial,sans-serif';
    c.fillStyle='#b8261f';c.fillText('THE BEAR WHO',a/2,25);c.fillText('CAME TO COLLEGE',a/2,71);c.fillStyle='#24252a';c.fillText('7:15  &  9:30',a/2,117);
  }),0,4.1,O+1.37,W*2-.1,1.42);
}

// ---------- The street between the kerbs and the shops
// A wooden pole with a crossarm, a transformer on some, and wires to the next.
function poleLine(points,side,h=9.4){
  let last=null;
  points.forEach(([x,z],i)=>{
    for(let k=0;k<8&&(onWayLine(x,z,.7)||isBlocked(x,z,.35));k++)z+=.8; // Clear of the crossings.
    const set=surface(chunkAt(x,z),'door'),y=elevation(x,z),wood='#7a5a45',lean=(lifeRandom()-.5)*.12,top=[x+lean,y+h,z];
    if(!isBlocked(x,z,.35)&&!onWayLine(x,z,.7)){
      prism(set,ringOf(x,z,.17,6),y-.1,y+h*.5,wood,false);taper(set,ringOf(x,z,.17,6),y+h*.5,y+h,.72,wood);
      prism(set,[[x-1.05,z-.06],[x+1.05,z-.06],[x+1.05,z+.06],[x-1.05,z+.06]],y+h-.75,y+h-.6,wood);
      for(const u of [-.95,.45,.95])prism(set,ringOf(x+u,z,.045,5),y+h-.6,y+h-.42,'#d9dcd6');
      if(i%2){prism(set,ringOf(x+side*.42,z,.25,8),y+h-2.5,y+h-1.55,'#a7aeb0');prism(set,ringOf(x+side*.42,z,.27,8),y+h-1.55,y+h-1.47,'#8b9294')}
      // A lamp on an arm over the street.
      const a=[x+side*.1,y+7.3,z],b=[x+side*2.1,y+7.9,z];quadTint.set('#8f969a');roofFace(set,[a,b,[b[0],b[1]+.09,z],[a[0],a[1]+.09,z]],quadTint);roofFace(set,[[a[0],a[1]+.09,z],[b[0],b[1]+.09,z],b,a],quadTint);
      prism(set,oblong((u,v)=>[x+side*(2.1+u),z+v],0,.62,-.13,.13),y+7.84,y+7.98,'#8f969a');
      block(x,z,.34,.34,h).trunk=true;
    }
    if(last)for(const [u,lift,sag,tone] of [[-.95,-.42,.55,'#2d2a30'],[.45,-.42,.6,'#2d2a30'],[.95,-.42,.5,'#2d2a30'],[.1,-3,.7,'#38343a']]){
      const n=7,A=[last[0]+u,last[1]+lift,last[2]],B=[top[0]+u,top[1]+lift,z],e=lift<-1?.035:.018,at=k=>{const s=k/n;return [lerp(A[0],B[0],s),lerp(A[1],B[1],s)-sag*4*s*(1-s),lerp(A[2],B[2],s)]};quadTint.set(tone);
      for(let k=0;k<n;k++){const p=at(k),q=at(k+1);roofFace(set,[[p[0]-e,p[1],p[2]],[q[0]-e,q[1],q[2]],[q[0]+e,q[1],q[2]],[p[0]+e,p[1],p[2]]],quadTint);roofFace(set,[[p[0],p[1]-e,p[2]],[p[0],p[1]+e,p[2]],[q[0],q[1]+e,q[2]],[q[0],q[1]-e,q[2]]],quadTint)}
    }
    last=top;
  });
}
// A tree in a square of soil with an iron grate, small enough for the pavement.
function streetTree(x,z,size,color){
  if(isBlocked(x,z,.6)||doors.some(d=>hypot(d.x-x,d.z-z)<2.4))return;
  drape([x-.7,z-.7,x+.7,z-.7,x+.7,z+.7,x-.7,z+.7],'street','#5f544c',.09);drape([x-.42,z-.42,x+.42,z-.42,x+.42,z+.42,x-.42,z+.42],'street',barkTone,.1);
  trees.push({x,z,r:size*4});block(x,z,size*.62,size*.62,6*size).trunk=true;forest.push({x,z,size,color,kind:2,turn:lifeRandom()*TAU,tint:.92+lifeRandom()*.16});
}
// A van with a hatch, and what it sells on a board. No truck in particular.
function foodTruck(x,z,dx,dz,paint,words){
  const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v],set=surface(chunkAt(x,z),'roof'),y=elevation(x,z),cream='#f4ead6',box_=(u0,u1,v0,v1,a,b,c)=>prism(set,oblong(at,u0,u1,v0,v1),y+a,y+b,c);
  box_(-3,1.7,-1.05,1.05,.5,2.95,paint);box_(-3.04,1.74,-1.09,1.09,1.32,1.5,cream);box_(1.7,2.9,-1,1,.5,1.45,paint);
  const cab=oblong(at,1.7,2.55,-.95,.95);prism(set,cab,y+1.45,y+2.35,'#3d5a72');box_(1.7,2.62,-1,1,2.35,2.48,paint);box_(2.86,3,-1.02,1.02,.42,.7,'#3a3b3f');
  for(const [u,s] of [[-1.9,-1],[-1.9,1],[2,-1],[2,1]]){const c=at(u,s*.98),q=Array.from({length:10},(_,i)=>i*TAU/10);quadTint.set('#2b2b2e');for(const o of [-.12,.12])roofFace(set,q.map(a=>[c[0]+dx*cos(a)*.4-dz*o,y+.4+sin(a)*.4,c[1]+dz*cos(a)*.4+dx*o]),quadTint);quadTint.set('#d7d3c8');roofFace(set,q.map(a=>[c[0]+dx*cos(a)*.2-dz*s*.14,y+.4+sin(a)*.2,c[1]+dz*cos(a)*.2+dx*s*.14]),quadTint)}
  // The hatch is on the pavement's side: v above 0.
  box_(-2.3,.7,1.05,1.07,1.55,2.55,'#2f3a44');box_(-2.4,.8,1.05,1.5,1.42,1.5,'#d7d3c8');
  const P=(u,v,h)=>{const [a,b]=at(u,v);return [a,y+h,b]};for(let i=0;i<6;i++){quadTint.set(i%2?cream:'#c9503f');roofFace(set,[P(-2.4+i*.533,1.08,2.62),P(-2.4+(i+1)*.533,1.08,2.62),P(-2.4+(i+1)*.533,2.1,2.9),P(-2.4+i*.533,2.1,2.9)],quadTint)}
  box_(-.6,.1,-.35,.35,2.95,3.25,'#a7aeb0');
  const g=group(campus,...[at(-.8,1.11)].flatMap(([a,b])=>[a,0,b]),atan2(-dz,dx));g.userData.base=y;sheetPlane(g,sheetFace(420,50,letter(words,cream,paint,'"Trebuchet MS",Arial,sans-serif',38)),0,1.02,.02,3.9,.46);
  const wall=solidPart(oblong(at,-3,2.95,-1.05,1.05),y,2.95);wall.cameraTop=0;kept.push([...at(-.8,2.6),2]);
}
function dressThayer(){
  // Along the west kerb run the poles, as in photographs of the street; along the east one stand most of the trees.
  poleLine([-452,-410,-372,-335.5,-296,-256,-214,-176,-148].map(z=>[229.05,z]),1);
  for(const [x,z,size,color] of [[239.3,-371,.62,1],[239.3,-358,.56,5],[239.3,-327,.6,2],[239.35,-290,.58,5],[239.3,-276,.6,2],[239.1,-236,.58,1],[239.1,-222,.62,2],[229,-262,.56,5],[229.2,-388,.58,1],[238.9,-176,.56,2],[238.9,-163,.58,5]])streetTree(x,z,size,color);
  // The locusts and zelkovas over the Sciences Park.
  for(const [x,z,size,color] of [[250,-22,.8,5],[256.5,-7,.86,6],[263,-22,.74,5],[270.5,-6.4,.82,6],[283.5,-22.6,.78,1],[289.6,-15.5,.84,5],[247.5,-9.5,.76,6],[277.6,-24.5,.72,5]])if(!isBlocked(x,z,.8)&&wayGap(x,z)>.75&&!inArrivalView(x,z)){trees.push({x,z,r:size*4.5});block(x,z,size*.7,size*.7,6*size).trunk=true;forest.push({x,z,size,color,kind:2-floor(lifeRandom()*2),turn:lifeRandom()*TAU,tint:.95})}
  foodTruck(230.55,-62,0,1,'#2f6b6b','BEAR BITES · TACOS');foodTruck(230.5,-48,0,1,'#b4532a','COLLEGE HILL GRILL');
}

// ---------- The Sciences Park, south of the library: dark pavers edged with setts, bark under the trees, clipped hedges.
const inSciencesPark=(x,z)=>x>242&&x<292.5&&z>-31&&z<-1.5;
function layPark(){
  drape([243,-28.6,291.6,-30,292.4,-3,243.4,-1.4],'roof','#a5745a',.024); // Not among the streets, so that snow lies on it.
  const r=lifeRandom,set=surface(chunkAt(268,-16),'door');
  for(const w of walks){
    if(w.k!=='f'||!inSciencesPark((w.p[0]+w.p[w.p.length-2])/2,(w.p[1]+w.p[w.p.length-1])/2))continue;
    ribbon(w.p,w.w,'street','#8b7672',.056);
    const l=pathLength(w.p),half=w.w/2;
    // Setts along both edges, and the joints of the paving.
    for(const s of [-1,1])for(let d=.2;d<l-.2;d+=.42){const [x,z,dx,dz]=alongLine(w.p,d);if(wayGap(x-dz*s*(half+.1),z+dx*s*(half+.1),k=>k!==w.k)<.05)continue;const q=[x-dz*s*(half+.1),z+dx*s*(half+.1)];groundLine([q[0]-dx*.15,q[1]-dz*.15],[q[0]+dx*.15,q[1]+dz*.15],.2,r()<.5?'#cfc8bb':'#b9b2a6',.075)}
    for(let d=.5,i=0;d<l-.3;d+=.55,i++){const [x,z,dx,dz]=alongLine(w.p,d);groundLine([x-dz*-half,z+dx*-half],[x-dz*half,z+dx*half],.035,'#6d5a58',.066);for(let v=-half+(i%2?.3:.6);v<half;v+=.6)groundLine([x-dz*v,z+dx*v],[x+dx*.55-dz*v,z+dz*.55+dx*v],.035,'#6d5a58',.066)}
    for(const s of [-1,1])for(let d=2.2;d<l-4.6;d+=5.4){
      if(r()<.3)continue;const o=s*(half+1.05),[ax,az,dx,dz]=alongLine(w.p,d),a=[ax-dz*o,az+dx*o],b=[a[0]+dx*3.9,a[1]+dz*3.9];
      if([0,.25,.5,.75,1].some(t=>{const x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);return wayGap(x,z)<.6||wallsAt(x,z).some(k=>touching(k,x,z,.7))||keptFree(x,z,.2)}))continue;
      clippedHedge(set,a,b,.95,.62,r);solidPart(hedgeBox(a,b,.58),elevation(...a),.88);
    }
  }
}
const hedgeBox=(a,b,h)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;return [[a[0]+z*h,a[1]-x*h],[b[0]+z*h,b[1]-x*h],[b[0]-z*h,b[1]+x*h],[a[0]-z*h,a[1]+x*h]]};

// ---------- The students' garden at the Urban Environmental Lab: raised beds in rows, with what is in season.
function labGarden(){
  const r=lifeRandom;
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=102.6+i*3.1,z=-141.6+j*2.5;if(isBlocked(x,z,1)||wayGap(x,z)<1.3||pavedSpot(x,z))continue;
    const y=elevation(x,z),set=surface(chunkAt(x,z),'door'),at=axes(x,z),q=oblong(at,-1.15,1.15,-.6,.6);
    prism(set,q,y-.3,y+.42,'#a87a52',false);prism(set,oblong(at,-1.08,1.08,-.53,.53),y+.3,y+.36,'#5d4334');solidPart(q,y-.3,.72);
    for(let k=0;k<7;k++){
      const X=x-.9+k*.3,Z=z+(r()-.5)*.5,what=(i+j*3)%4,Y=y+.36;
      if(what===0){quadTint.set('#6f9a45');for(let a=0;a<4;a++){const t=a*PI/2+r();roofFace(set,[[X,Y,Z],[X+cos(t)*.17,Y+.2,Z+sin(t)*.17],[X+cos(t+.7)*.17,Y+.2,Z+sin(t+.7)*.17]],quadTint)}}
      else if(what===1){prism(set,ringOf(X,Z,.015,3),Y,Y+1.15,'#a98a5a',false);for(let a=0;a<5;a++){quadTint.set(a%2?'#5d8240':'#77a050');const t=r()*TAU,h=Y+.2+a*.18;roofFace(set,[[X,h,Z],[X+cos(t)*.2,h+.08,Z+sin(t)*.2],[X+cos(t+1)*.2,h+.14,Z+sin(t+1)*.2]],quadTint)}prism(set,ringOf(X+.09,Z,.05,5),Y+.5,Y+.6,'#d1432f')}
      else if(what===2){prism(set,ringOf(X,Z,.012,3),Y,Y+.62,'#5d8240',false);quadTint.set(blooms[floor(r()*6)]);roofFace(set,Array.from({length:6},(_,a)=>[X+cos(a*TAU/6)*.11,Y+.64+(a%2)*.03,Z+sin(a*TAU/6)*.11]),quadTint)}
      else{quadTint.set('#8aa455');for(let a=0;a<5;a++){const t=r()*TAU;roofFace(set,[[X-.02,Y,Z],[X+.02,Y,Z],[X+cos(t)*.12,Y+.45,Z+sin(t)*.12]],quadTint)}}
    }
  }
}

// ---------- Bark round the trunks on the lawns of the campus
function mulchTrees(){
  for(const {x,z,size} of forest){
    if(!onCampus(x,z)||inSciencesPark(x,z)||wayGap(x,z)<size*1.5+.2||pavedSpot(x,z))continue;
    drape(ringOf(x,z,size*1.35,9,x).flat(),'street',barkTone,.028);
  }
}

// ---------- Boats at the quays
function moorBoats(){
  const y=riverLevel;
  const boat=(x,z,turn,l,w,hull,seat,cabin)=>{
    if(!inRiver(x,z)||!inRiver(x+sin(turn)*l*.5,z+cos(turn)*l*.5)||!inRiver(x-sin(turn)*l*.5,z-cos(turn)*l*.5))return;
    const set=surface(chunkAt(x,z),'roof'),at=(u,v)=>[x+sin(turn)*u+cos(turn)*v,z+cos(turn)*u-sin(turn)*v],line=(k,e)=>[[-l/2*e,-w*.36*k],[-l*.2,-w/2*k],[l*.18,-w/2*k],[l*.5*e,0],[l*.18,w/2*k],[-l*.2,w/2*k],[-l/2*e,w*.36*k]].map(([u,v])=>at(u,v));
    const low=line(.72,.9),rim=line(1,1),inn=line(.84,.93);
    rim.forEach((a,i)=>{const j=(i+1)%7;skyTint.set(hull);roofFace(set,[[low[i][0],y-.15,low[i][1]],[low[j][0],y-.15,low[j][1]],[rim[j][0],y+.52,rim[j][1]],[a[0],y+.52,a[1]]],skyTint);skyTint.set(seat);roofFace(set,[[a[0],y+.52,a[1]],[rim[j][0],y+.52,rim[j][1]],[inn[j][0],y+.52,inn[j][1]],[inn[i][0],y+.52,inn[i][1]]],skyTint)});
    skyTint.set('#8a6a4d');roofFace(set,inn.map(([a,b])=>[a,y+.24,b]),skyTint);
    for(const u of [-l*.25,l*.06])prism(set,oblong(at,u-.16,u+.16,-w*.4,w*.4),y+.38,y+.44,seat);
    if(cabin){prism(set,oblong(at,-l*.12,l*.16,-w*.34,w*.34),y+.24,y+1.5,'#f1ece0');prism(set,oblong(at,-l*.13,l*.17,-w*.36,w*.36),y+.95,y+1.28,'#34465a',false);prism(set,oblong(at,-l*.16,l*.2,-w*.42,w*.42),y+1.5,y+1.58,hull)}
  };
  const bank=z=>{for(let x=-300;x>-520;x-=.5)if(inRiver(x,z))return x;return -1e4};
  for(const [z,l,w,hull,seat,cabin] of [[-34,8.6,1.5,'#26272c','#8d2a26',false],[88,5.2,1.9,'#f1ece0','#8a5a3a',false],[104,7.4,2.5,'#27456b','#f1ece0',true],[150,6.6,2.4,'#8d2a26','#f1ece0',true]]){
    const a=bank(z-4),b=bank(z+4),x=bank(z);if(x<-9e3||a<-9e3||b<-9e3)continue;boat(x-w/2-1.3,z,atan2(b-a,8),l,w,hull,seat,cabin);
  }
}
