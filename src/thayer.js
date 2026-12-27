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

// ---------- The Avon Cinema: yellow brick under a gabled cornice of dark red, and a marquee that comes to a point over
// the pavement. After photographs of 260 Thayer Street of April and December 2021 and March 2024.
function avonCinema(f,t,base){
  const set=surface(chunkAt(f.x+f.ux*t,f.z+f.uz*t),'roof'),w=wallFrame(f,t,base),brick='#dfc693',shade='#cbb07e',red='#8a2a3a',navy='#25405f',steel='#dfe6ea',blue='#3f78b5',gold='#cfae69',W=2.72,O=.5,rise=1.05,peak=s=>rise*(1-abs(s)/W);
  w.slab(set,-W,W,0,7.6,-.3,O,brick);w.shape(set,[[-W,7.55],[W,7.55],[0,7.6+rise]],O,brick);
  // The arch behind the marquee.
  const arc=(r,n=12)=>Array.from({length:n+1},(_,i)=>[cos(i*PI/n)*r,5.35+sin(i*PI/n)*r]);
  w.shape(set,arc(2),O+.05,shade);w.shape(set,arc(1.62),O+.08,'#7b2433');w.slab(set,-.24,.24,6.95,7.6,O,O+.2,shade);
  // The cornice follows the gable, with a pair of brackets at either end and a block at the top.
  for(const [y,Y,o] of [[7.45,7.75,.72],[7.75,8.12,.95],[8.12,8.28,1.12]])for(const s of [-1,1]){
    const e=W+.22,p=(k,h,v)=>w.P(s*k,h+peak(k*W/e),v),q=(...c)=>roofFace(set,c,quadTint);quadTint.set(y>8?'#9c3546':red);q(p(0,y,o),p(e,y,o),p(e,Y,o),p(0,Y,o));q(p(0,Y,o),p(e,Y,o),p(e,Y,-.3),p(0,Y,-.3));q(p(0,y,o),p(e,y,o),p(e,y,O),p(0,y,O));q(p(e,y,o),p(e,y,-.3),p(e,Y,-.3),p(e,Y,o));
  }
  w.slab(set,-.62,.62,9.2,9.75,-.3,1.05,red);for(const s of [-1,1])for(const k of [2.42,1.95])w.slab(set,s*k-.14,s*k+.14,6.75,7.6,O,O+.32,red);
  // The lobby is set back between cases of posters; its four doors are of gold metal.
  w.slab(set,-1.62,1.62,0,3.3,O,O+.03,'#3a2f2c');w.slab(set,-1.62,1.62,2.72,2.84,O,O+.1,gold);w.slab(set,-1.62,1.62,2.84,3.25,O,O+.04,'#33434e');
  for(let k=0;k<4;k++){const s=-1.2+k*.8;w.panel(set,s,1.35,.76,2.66,O+.06,gold);w.panel(set,s,1.42,.54,2.2,O+.08,'#33505f');w.panel(set,s+(k%2?-.26:.26),1.3,.05,.4,O+.1,'#4a3f36')}
  [[-2.17,'#c9503f','#f0c25a'],[2.17,'#3f6b8a','#efe4cc']].forEach(([s,a,b])=>{w.slab(set,s-.54,s+.54,0,.62,O,O+.42,'#b98f78');w.slab(set,s-.54,s+.54,.62,3.2,O,O+.4,gold);w.panel(set,s,1.9,.8,2.3,O+.42,'#26282c');w.panel(set,s,1.95,.6,.95,O+.44,a);w.shape(set,Array.from({length:9},(_,i)=>[s+cos(i*TAU/9)*.2,2.05+sin(i*TAU/9)*.2]),O+.46,b);w.panel(set,s,2.75,.5,.12,O+.44,'#fff0cf');w.panel(set,s,1.15,.5,.09,O+.44,'#fff0cf')});
  // The marquee: two faces that meet in a fin, each with the name over a board of letters.
  const g=group(campus,f.x+f.ux*t,0,f.z+f.uz*t,atan2(f.nx,f.nz)),prow=2.45,back=O+.12,e=2.68,L=hypot(e,prow-back);g.userData.base=base;
  const name=sheetFace(420,96,letter('AVON','#fbf8ee',navy,'Arial,sans-serif',92)),board=sheetFace(520,190,(c,a,b)=>{
    c.fillStyle='#f7f4ea';c.fillRect(0,0,a,b);c.strokeStyle='#c9c4b6';c.lineWidth=2;for(let y=47;y<b;y+=47){c.beginPath();c.moveTo(8,y);c.lineTo(a-8,y);c.stroke()}
    c.textAlign='center';c.textBaseline='middle';c.font='bold 42px "Arial Narrow",Arial,sans-serif';
    c.fillStyle='#b8261f';c.fillText('THE BEAR WHO',a/2,38);c.fillText('CAME TO COLLEGE',a/2,94);c.fillStyle='#24252a';c.fillText('7:15  &  9:30',a/2,152);
  });
  for(const s of [-1,1]){
    const P=(k,y,v=0)=>w.P(s*(e*k+v*(prow-back)/L),y,prow+(back-prow)*k+v*e/L),face=(k,K,y,Y,c,v)=>{quadTint.set(c);roofFace(set,[P(k,y,v),P(K,y,v),P(K,Y,v),P(k,Y,v)],quadTint)};
    face(0,1,3.4,5.62,navy,0);face(.14,.9,5.62,6.42,navy,0);for(const [y,Y,c] of [[3.4,3.48,steel],[3.52,3.6,blue],[3.64,3.7,steel],[5.3,5.36,steel],[5.4,5.48,blue],[5.52,5.58,steel]])face(.02,1,y,Y,c,.05);
    face(.12,.92,6.42,6.5,steel,.03);face(.12,.14,5.62,6.42,steel,.03);face(.9,.92,5.62,6.42,steel,.03);
    quadTint.set('#d9c9a0');roofFace(set,[P(0,3.4),P(1,3.4),w.P(0,3.4,back)],quadTint);quadTint.set('#2a2d33');roofFace(set,[P(0,5.62),P(1,5.62),w.P(0,5.62,back)],quadTint);
    for(const k of [.3,.6,.88]){const [x,y,z]=[s*e*k*.8,3.36,O+.5+(1-k)*1.1];w.slab(set,x-.05,x+.05,y-.02,y+.04,z-.05,z+.05,'#ffe3a0')}
    const turn=group(g,s*e/2,0,(prow+back)/2,s*atan2(prow-back,e));sheetPlane(turn,board,s*.06,4.5,.06,L*.88,1.5);sheetPlane(turn,name,s*.06,6,.04,L*.7,.72);
  }
  w.slab(set,-.16,.16,3.05,6.75,prow-.3,prow+.12,blue);w.slab(set,-.07,.07,3.12,6.85,prow+.12,prow+.17,steel);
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
  // Fones Alley is paved right up to the walls.
  drape([240.9,-151.2,265,-151.5,270.4,-151.8,270.4,-148,241,-146.6],'street','#8c8581',.019);drape([202.7,-181,204.9,-181,204.9,-149.6,221.2,-150.6,222.6,-151.9,224.6,-150.4,222.4,-146.9,202.7,-146.9],'street','#8c8581',.019);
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

// ---------- The buildings round Thayer and Angell Streets, as photographed from the roof of the Sciences Library in 2024
// A cloth awning on a wall from u0 to u1, its top edge at y. `at` is a faceOf().
function slopingAwning({trimSet},at,u0,u1,y,drop,out,color,lip=.28){
  const P=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]},t=skyTint.set(color);
  roofFace(trimSet,[P(u0,.04,y),P(u1,.04,y),P(u1,out,y-drop),P(u0,out,y-drop)],t);roofFace(trimSet,[P(u0,out,y-drop),P(u1,out,y-drop),P(u1,out,y-drop-lip),P(u0,out,y-drop-lip)],t);
  for(const u of [u0,u1])roofFace(trimSet,u===u0?[P(u,.04,y),P(u,out,y-drop),P(u,.04,y-drop)]:[P(u,.04,y),P(u,.04,y-drop),P(u,out,y-drop)],t);
  skyTint.set(color).multiplyScalar(.7);roofFace(trimSet,[P(u1,.04,y-.05),P(u0,.04,y-.05),P(u0,out,y-drop-.05),P(u1,out,y-drop-.05)],skyTint);
}
// A part of a parapet that rises in a low curve, `w` wide about u.
function raisedParapet(hall,at,u,w,rise,c,cap){
  const {set,trimSet,reach:y}=hall,n=8,line=Array.from({length:n+1},(_,i)=>{const k=i/n*2-1;return [u+k*w/2,.3+(rise-.3)*sqrt(1-k*k*.98)]}),P=(s,v,h)=>{const [x,z]=at(s,v);return [x,y+h,z]};
  hallFace(set,[[u-w/2,-.3],[u+w/2,-.3],...[...line].reverse()].map(([s,h])=>[...P(s,.04,h),s,h+.3]).reverse(),c,1);
  skyTint.set(c).multiplyScalar(.8);roofFace(trimSet,[[u-w/2,-.3],[u+w/2,-.3],...[...line].reverse()].map(([s,h])=>P(s,-.3,h)),skyTint);
  skyTint.set(cap);for(let i=0;i<n;i++){const [a,h]=line[i],[b,k]=line[i+1];roofFace(trimSet,[P(a,.14,h),P(b,.14,k),P(b,-.36,k),P(a,-.36,h)],skyTint);roofFace(trimSet,[P(a,.14,h-.16),P(b,.14,k-.16),P(b,.14,k),P(a,.14,h)],skyTint)}
}
// Wide exhaust stacks on a roof, narrower at the top.
function wideStacks({trimSet},spots,y,{r=.8,h=2,c='#b9bcbd'}={}){for(const [x,z] of spots){const q=ringOf(x,z,r,8);prism(trimSet,ringOf(x,z,r*.7,8),y,y+h*.42,'#7d8184',false);taper(trimSet,q,y+h*.4,y+h,.78,c)}}
// White boards up the corners of a wooden building.
function cornerBoards({q,trimSet,floor,top},c='#efeeea'){eachEdge(q,(a,b)=>{const {l,at}=faceOf(a,b);if(l>4)for(const [u,U] of [[0,.24],[l-.24,l]])wallPanel(trimSet,at(u),at(U),floor,top,c,.05)})}
// 164 Angell Street: on every side a corner of glass, then four bays of grey panels and glass between pale piers. The bookstore's
// awnings hang below, and a ribbed plant room stands on a black roof.
function angellBuilding(hall){
  const {trimSet,levels,top,reach}=hall,pale='#d6cfc2',frame='#2f3539',panel='#7a766b',low=levels[1]+.14,cloth='#454147';
  for(const {l,at,nz} of wallsLike(hall,l=>l>20)){
    const corner=6.9,m=(l-corner)/4,patch=(u,U,y,Y,o)=>wallPatch(hall,at,l-U,l-u,y,Y,o),post=(u,U,y,Y,v,c)=>prism(trimSet,oblong(at,l-U,l-u,-.05,v),y,Y,c);
    patch(.12,corner-.05,low,top-.1,{win:'curtain',n:3,rows:3,c:frame,wall:'plain',t:frame,v:.07,tone:4});
    for(let i=0;i<4;i++){
      const x=corner+i*m;post(x-.05,x+.5,low,top,.24,pale);
      patch(x+.5,x+m-2.4,low,top-.1,{win:'one',n:2,rows:3,w:1.25,h:2.1,sill:.75,c:panel,wall:'panel',t:pale,v:.02});
      patch(x+m-2.4,x+m-.05,low,top-.1,{win:'curtain',n:1,rows:3,c:frame,wall:'plain',t:frame,v:.2,tone:4});for(const u of [x+m-2.44,x+m-.13])post(u,u+.1,low,top-.1,.22,frame);
      if(nz>.7){
        post(x-.05,x+.95,levels[0]-1.2,levels[1]-.1,.2,pale);slopingAwning(hall,at,l-x-m+.15,l-x-1.05,levels[1]-.3,1.75,1.25,cloth);
      }
    }
  }
  const box=roofBox(hall,{at:[209.2,-214.6],w:21,d:22,h:3.9,c:'#a79fa0',wall:'seam',rc:'#46474b',lid:'#b3abac'}),[a,b]=[box.q[3],box.q[2]],s=faceOf(a[0]>b[0]?a:b,a[0]>b[0]?b:a);
  wallPatch(hall,s.at,s.l*.38,s.l*.78,reach+.9,reach+3.2,{win:'louvre',n:4,c:'#8f8788',wall:'plain',t:'#a39b9c'});
  for(const [x,z,w,d,h] of [[204,-219,4.6,3,1.3],[213,-213,2.4,2,1.1],[216,-221,1.6,1.6,1]])prism(trimSet,oblong(axes(x,z,1,0),-w/2,w/2,-d/2,d/2),box.high,box.high+h,'#83868a');
  const f=wallsLike(hall,(l,nx,nz)=>nz>.7&&l>20)[0];hall.porch=doorOn(hall,[f.a,f.b],f.l-3.4,{kind:'glass',w:4.4,h:3,color:'#2b2d30'});
}
// The yellow brick block on Thayer Street from Angell to Fones Alley: a black roof behind a red cornice that rises in a curve on two sides.
function iceCreamBlock(hall){
  for(const {l,at} of wallsLike(hall,(l,nx,nz)=>nx>.9&&l>20||nz<-.9&&l>12))raisedParapet(hall,at,l/2,l>20?9:7,1.5,hall.color,'#8e4a35');
  for(const [x,z] of [[208,-155],[217,-172],[213,-180]])prism(hall.trimSet,oblong(axes(x,z,1,0),-1.3,1.3,-.9,.9),hall.reach-.2,hall.reach+1.1,'#9b9ea0');
}
// Baja's: a white storey over brown brick, and a broad window on the alley.
function bajaWall(hall){
  // The sign over the awning on Thayer Street, with a chili for its j.
  {const {l,at}=wallsLike(hall,(l,nx)=>nx<-.7&&l>8)[0],[x,z]=at(l*.42,.14),g=group(campus,x,0,z,-PI/2);g.userData.base=0;box(g,'#3f7d35',0,hall.levels[1]+1.05,-.03,3.9,1.15,.1);sheetPlane(g,sheetFace(300,84,(c,w,h)=>{
    c.fillStyle='#4c8a3c';c.fillRect(0,0,w,h);c.fillStyle='#fbf8ea';c.textBaseline='middle';c.textAlign='center';c.font='bold 74px Georgia,serif';c.fillText('ba',w*.23,h*.5);c.fillText('a’s',w*.73,h*.5);c.fillStyle='#c5302b';c.beginPath();c.ellipse(w*.47,h*.52,11,34,.2,0,TAU);c.fill();c.fillStyle='#24331f';c.fillRect(w*.45,2,16,11)}),0,hall.levels[1]+1.05,.03,3.74,1.02)}
  const {trimSet,levels,floor}=hall,{l,at}=wallsLike(hall,(l,nx,nz)=>nz>.9&&l>20)[0],u0=l-8.6,u1=l-.8;
  wallPatch(hall,at,u0,u1,floor+.55,floor+2.65,{win:'plate',n:4,w:1.9,h:2.05,sill:.02,c:'#23211f',wall:'plain',t:'#393635',v:.06});
  wallPatch(hall,at,3.2,u0-1.2,floor+.1,floor+2.7,{c:'#7a5236',wall:'panel',v:.05});
}
// 257 Thayer Street has a slated turret on the corner of Euclid Avenue.
function angellTurret(hall){
  const {set,trimSet,levels,top,reach,wall,name,color}=hall,q=ringOf(243.9,-261,2.3,8,PI/8),slate='#7d828a',pane={kind:'two',trim:'#3f4347',bay:1.8,count:1,w:1.15,h:1.9,sill:.7,floor:3.3,tone:0};
  eachEdge(q,(a,b)=>{hallWall(set,a,b,levels[1],top,color,1,pane);hallWall(set,a,b,top,top+3.3,slate,wallKinds.slate,pane);hallWall(set,a,b,top+3.3,reach+2.1,slate,wallKinds.slate,null)});
  for(const [y,c] of [[levels[1],'#d3c6a8'],[top,'#5c6168'],[reach+2,'#6d7179']])moulding(trimSet,q,y-.18,y+.14,.16,c);capRoof(set,q,reach+2.1,'#6d7179');skyWall(q,wall.base,reach+2.1,name);
}
// The crêperie's shingled roof leans on the tall house behind it.
function creperieRoof({set,trimSet,reach}){
  const y=reach+.1,rise=2.4,pts=[[264.6,y,-161.6],[269.4,y,-161.6],[269.4,y,-151.3],[264.6,y,-151.3]],up=[y+rise,y+rise,y,y].map((h,i)=>[pts[i][0],h,pts[i][2]]);
  slopeFace(set,[up[3],up[2],up[1],up[0]],'#8f9194',wallKinds.shingle);skyTint.set('#8f9396');roofFace(trimSet,[pts[2],pts[1],up[1]],skyTint);roofFace(trimSet,[pts[0],pts[3],up[0]],skyTint);
  for(let i=0;i<3;i++)solidPart(oblong(axes(0,0),264.6,269.4,-161.5+i*3.4,-158.1+i*3.4),reach-.2,rise*(5-i*2)/6+.2);
}
// The flats of 2024 at 235 Meeting Street: brown bays with long windows over a dark storey that stands out above the shop.
function meetingFlats(hall){
  const {set,trimSet,floor,levels,top}=hall,{l,at}=wallsLike(hall,(l,nx,nz)=>nz<-.9&&l>8)[0],white='#e9ebea',dark='#55585b',brown='#8d5a50',out=.8,y1=levels[1]-.15;
  const box=(u,U,v,y,Y,c,kind,win)=>{const q=oblong(at,u,U,0,v),n=[[at(U,0),at(U,v)],[at(U,v),at(u,v)],[at(u,v),at(u,0)]];for(const [i,[a,b]] of n.entries())hallWall(set,b,a,y,Y,c,wallKinds[kind],i===1?win:null,y);skyTint.set(c);roofFace(trimSet,[at(u,0),at(U,0),at(U,v),at(u,v)].map(([x,z])=>[x,Y,z]),skyTint);skyTint.multiplyScalar(.7);roofFace(trimSet,[at(u,v),at(U,v),at(U,0),at(u,0)].map(([x,z])=>[x,y,z]),skyTint);return q};
  solidPart(box(0,l,out,y1,levels[2],dark,'panel'),y1,top-y1).underside=.01;
  const pane=(u,U,y,Y,n,v)=>wallPatch(hall,at,u,U,y,Y,{win:'plate',n,w:(U-u)/n-.04,h:Y-y-.04,c:white,wall:'plain',t:white,v});
  for(const [u,U,n] of [[.2,2.7,2],[3.1,l-3.1,3],[l-2.7,l-.2,2]])pane(u,U,levels[1]+.45,levels[2]-.65,n,out+.04);
  for(const u of [0,l-3.1]){box(u,u+3.1,out+.1,levels[2],top+.6,brown,'panel');for(const i of [2,3])pane(u+.2,u+2.9,levels[i]+.75,levels[i+1]-.55,4,out+.14)}
  for(const i of [2,3])for(const u of [l/2-1.25,l/2+1.25])pane(u-.4,u+.4,levels[i]+.75,levels[i+1]-.55,1,.05);
  wallPatch(hall,at,l/2-2.2,l/2+2.2,floor+.35,levels[1]-.45,{win:'plate',n:3,w:1.42,h:levels[1]-floor-.84,c:white,wall:'plain',t:white,v:.06});
  for(const u of [1.35,l-1.35])doorOn(hall,[at(0),at(l)],u,{kind:'glass',w:1.7,h:2.5,canopy:false,color:dark});
}

// ---------- The shops as they were in 2026
// Words down a sign, one letter under the other.
const downward=(text,ink,paper,font='Arial,sans-serif')=>(c,w,h)=>{
  c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';const k=h*.94/text.length;c.font='bold '+min(k*1.04,w*.9)+'px '+font;[...text].forEach((s,i)=>c.fillText(s,w/2,h*.03+k*(i+.54)));
};
// Two lines on a board, or more: [words, colour, share of the height, font].
const boardLines=(paper,lines)=>(c,w,h)=>{
  c.fillStyle=paper;c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';let y=h*.06;
  for(const [text,ink,k,font='Arial,sans-serif'] of lines){const size=h*.88*k;c.font='bold '+size+'px '+font;const s=min(1,w*.9/c.measureText(text).width);c.font='bold '+size*s+'px '+font;c.fillStyle=ink;c.fillText(text,w/2,y+size/2);y+=size}
};
// A sign that stands out from a shop, to be read along the street: `u` along the front, its middle `y` up.
function bladeSign(g,{u=0,y=4.4,w=.6,h=2,out=.35,draw,rim='#2b2d2e'}){
  const o=out+w/2;box(g,rim,u,y,o,.12,h+.06,w+.06);for(const e of [-.3,.3])box(g,iron,u,y+e*h,out/2,.05,.05,out+.1);
  const face=sheetFace(max(40,round(w*88)),round(h*88),draw);for(const s of [-1,1])sheetPlane(g,face,u+s*.066,y,o,w,h).rotation.y=s*PI/2;
}
// [a place in the building, the way its front looks, its shops: [from, to (along the street), name, kind, look]]. A list of
// null is a front drawn with its building. Names and colours from photographs of 2024 to 2026; a front without a name
// stood empty then, or no photograph shows its sign.
const shopRows=[
  [252,-374,-1,0,null],[317,-240,0,-1,null],[317,-240,1,0,null],
  [215,-330,1,0,null],[215,-330,.7,-.7,null],[215,-330,0,1,null],
  [220,-290,1,0,null],[220,-290,0,-1,null],
  [218,-262,1,0,[[-274.5,-268.6,'','',{board:'#4a3f36',frame:'#8f8f88',trim:'#d9cfbd',door:1,awning:'#8d2a2e'}],[-268.6,-262.6,'','',{board:'#4a3f36',frame:'#8f8f88',trim:'#d9cfbd',door:-1,awning:'#3f6b4d'}],[-262.6,-252.4,'','',{board:'#4a3f36',frame:'#8f8f88',trim:'#d9cfbd',door:1,awning:'#3a78c2'}]]],
  [220,-440,1,0,null],
  [309.5,-122,0,1,null],
  [217,-379,1,0,[
    [-384.4,-379.7,'Mike’s Calzones & Deli','restaurant',{board:'#23406e',ink:'#f4f1e6',frame:'#33363b',trim:'#c9c5ba',door:1,awning:'#2c4f86',font:'Arial,sans-serif'}],
    [-379.7,-376,'','',{board:'#5a1f28',frame:'#4a2a2c',trim:'#6d4a42',door:-1,awning:'#6e2430'}],
    [-376,-373.5,'','',{board:'#1f2022',frame:'#26272a',trim:'#3a3b3f',door:-1,awning:null}]]],
  [217,-362,1,0,[
    [-370.6,-368.2,'','',{board:'#232326',frame:'#2b2a2c',trim:'#3a3b3f',door:1,awning:null,tall:.5}],
    [-368.2,-359.7,'Nero Kitchen','restaurant',{text:'NERO KITCHEN',board:'#1d1e20',ink:'#f4f2ea',frame:'#c4c0b5',trim:'#2b2d31',door:1,awning:'#7f95d6',font:'"Avenir Next Condensed","Arial Narrow",Arial,sans-serif',blade:{u:3.6,y:4.5,w:1.35,h:.8,out:.3,draw:boardLines('#3f6096',[['NERO','#d5dbe2',.52],['KITCHEN','#d5dbe2',.48]])}}],
    [-359.7,-352.7,'East Side Pockets','restaurant',{text:'EAST SIDE POCKETS',board:'#4a7a64',ink:'#14181a',frame:'#2f5a48',trim:'#b9b5a9',door:-1,awning:null,font:'Arial,sans-serif'}]]],
  [255,-342,-1,0,[
    [-349.8,-345.1,'Mighty Mike’s Pizza','restaurant',{board:'#5e2326',frame:'#6b2a2a',trim:'#d9b56a',door:-1,tall:1.75,awning:'#e6bf57',draw:boardLines('#5e2326',[['MIGHTY','#f0c25a',.4],['MIKE’S PIZZA','#fff6e4',.6]]),
      blade:{u:-1.9,y:4.55,w:.75,h:2.5,out:.4,rim:'#c3c6c8',draw:(c,w,h)=>{c.fillStyle='#e9b93f';c.fillRect(0,0,w,h);c.fillStyle='#c5302b';c.beginPath();c.moveTo(w*.12,0);c.lineTo(w*.88,0);c.lineTo(w*.56,h*.42);c.lineTo(w*.44,h*.42);c.fill();c.fillStyle='#2b2320';for(const s of [-1,1]){c.beginPath();c.moveTo(w*(.5+s*.08),h*.5);c.lineTo(w*(.5+s*.4),h*.43);c.lineTo(w*(.5+s*.34),h*.53);c.fill()}c.textAlign='center';c.textBaseline='middle';c.font='bold '+h*.088+'px Arial,sans-serif';[...'PIZZA'].forEach((s,i)=>c.fillText(s,w/2,h*(.6+i*.085)))}}}],
    [-345.1,-339.9,'CHINATown on Thayer','restaurant',{board:'#2c2e31',frame:'#3b3d40',trim:'#7ebd3f',door:1,tall:1.4,awning:'#6f7479',stripe:'#e3e5e4',draw:(c,w,h)=>{
      c.fillStyle='#2c2e31';c.fillRect(0,0,w,h);c.fillStyle='#7ebd3f';c.fillRect(0,h*.74,w,h*.26);c.textBaseline='middle';c.font='bold '+h*.5+'px Arial,sans-serif';const a=c.measureText('CHINA').width,b=c.measureText('TOWN').width,k=min(1,w*.8/(a+b)),x=(w-(a+b)*k)/2;c.font='bold '+h*.5*k+'px Arial,sans-serif';c.textAlign='left';
      c.fillStyle='#f4f4ef';c.fillText('CHINA',x,h*.4);c.fillStyle='#e8622c';c.fillText('TOWN',x+a*k,h*.4);c.textAlign='right';c.font='bold '+h*.17+'px Arial,sans-serif';c.fillStyle='#2c2e31';c.fillText('on Thayer',w*.95,h*.87)}}],
    [-339.9,-334.2,'Baja’s Tex Mex','restaurant',{board:'#e6ecb4',frame:'#7ebd3f',trim:'#d8472b',door:1,tall:1.5,awning:'#e0632f',stripe:'#f3e9da',draw:boardLines('#e6ecb4',[['BUILD YOUR OWN','#3f7d35',.42],['BURRITO','#c5302b',.58]]),
      blade:{u:2.1,y:4.75,w:.95,h:2.7,out:.3,rim:'#3f7d35',draw:(c,w,h)=>{downward('ba*as','#fbf8ea','#4c8a3c','"Trebuchet MS",Arial,sans-serif')(c,w,h);c.fillStyle='#4c8a3c';c.fillRect(0,h*.4,w,h*.2);c.fillStyle='#c5302b';c.beginPath();c.ellipse(w/2,h*.5,w*.11,h*.085,.3,0,TAU);c.fill();c.fillStyle='#e8b53a';for(const [x,y] of [[.14,.2],[.86,.34],[.12,.62],[.88,.76],[.2,.9]]){c.beginPath();c.arc(w*x,h*y,w*.07,0,TAU);c.fill()}}}}]]],
  [255,-326,-1,0,[
    [-333.8,-326,'Bank of America','bank',{board:'#3a3d41',frame:'#33363a',trim:'#54585c',door:1,tall:.86,awning:null,draw:(c,w,h)=>{c.fillStyle='#3a3d41';c.fillRect(0,0,w,h);c.fillStyle='#f4f2ec';c.fillRect(w*.27,h*.1,w*.46,h*.8);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1f3f7a';c.font='bold '+h*.4+'px Arial,sans-serif';c.fillText('BANK OF AMERICA',w/2-w*.03,h*.52,w*.37);c.fillStyle='#c5302b';c.fillRect(w*.68,h*.32,w*.035,h*.4)}}],
    [-326,-317.9,'Warby Parker','optician',{board:'#3a3d41',ink:'#f4f2ec',frame:'#33363a',trim:'#54585c',door:-1,tall:.86,awning:null,font:'"Avenir Next Condensed","Arial Narrow",Arial,sans-serif',text:'WARBY PARKER',blade:{u:3.4,y:2.95,w:1.15,h:.85,out:.3,rim:'#2f8fc7',draw:boardLines('#3aa0d8',[['WARBY','#ffffff',.5],['PARKER','#ffffff',.5]])}}]]],
  [247,-175,-1,0,[
    [-184.6,-177.4,'','',{board:'#8a4a3c',frame:'#4a3a36',trim:'#d9cdb8',door:1,awning:'#8fbfd6'}],
    [-177.4,-171,'BFC','restaurant',{board:'#8a4a3c',ink:'#e0382e',frame:'#2f2c2b',trim:'#5a4a44',door:-1,awning:'#2b2a2c',font:'Arial,sans-serif'}],
    [-171,-164.5,'Abu Yarub Al-Shami','restaurant',{text:'AL-SHAMI',board:'#8a4a3c',ink:'#e0382e',frame:'#2f2c2b',trim:'#5a4a44',door:-1,awning:'#7d2230',font:'Georgia,serif'}]]],
  [250,-155,-1,0,[[-161.2,-151.2,'Baja’s Taqueria','fast_food',{text:'TACOS · QUESADILLA · CHIMICHANGA · SALAD BOWLS',board:'#2f2d2d',ink:'#a5d95a',frame:'#7a5236',trim:'#c9432e',door:1,awning:'#8fce3c',font:'Arial,sans-serif'}]]],
  [255,-127,-1,0,[
    [-144.2,-133.4,'Metro Mart','convenience',{board:'#8e9092',frame:'#46494d',trim:'#6d7074',door:-1,awning:null,draw:(c,w,h)=>{c.fillStyle='#46494d';c.fillRect(0,0,w,h);c.fillStyle='#a3a5a6';for(let i=0;i<24;i++){c.beginPath();c.arc(w*(i+.5)/24,h*.62,w/48,0,PI);c.fill()}c.fillRect(0,0,w,h*.62)}}],
    [-133.4,-122.5,'Mala Noodles','restaurant'],[-122.5,-117,'',''],[-117,-109.8,'In the Pink','fast_food']]]
];
const shopRow=(wall,nx,nz)=>shopRows.find(r=>nx*r[2]+nz*r[3]>.8&&insidePolygon(wall.poly,r[0],r[1]));
function raiseShopRows(){
  for(const [X,Z,nX,nZ,shops] of shopRows){
    const wall=[...wallsIn(X-1,X+1,Z-1,Z+1)].find(b=>b.map&&insidePolygon(b.poly,X,Z));if(!wall||!shops)continue;const p=wall.poly;let f=null;
    for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length,l=hypot(p[j]-p[i],p[j+1]-p[i+1]),ux=(p[j]-p[i])/l,uz=(p[j+1]-p[i+1])/l;if(uz*nX-ux*nZ>.8&&l>(f?.l??5))f={wall,x:p[i],z:p[i+1],l,ux,uz,nx:uz,nz:-ux}}
    if(!f)continue;const m=[f.x+f.ux*f.l/2,f.z+f.uz*f.l/2];f.gap=gapTo(...m,streetsNear(...m,24));
    for(const [a,b,name,kind,look] of shops){const at=v=>abs(f.uz)>.5?(v-f.z)/f.uz:(v-f.x)/f.ux,[s,e]=[at(a),at(b)].sort((a,b)=>a-b);shopfront(f,max(.05,s),min(f.l-.05,e),name,kind,look)}
  }
}

// ---------- The east side between Cushing and Meeting Street, after photographs of 2024 to May 2026
// Urban Outfitters: two storeys of plate glass in rusty steel under a high cream wall, and a curved steel sign over the door.
function urbanFront(hall){
  const {set,trimSet,floor,levels,reach,wall}=hall,{l,at,a,b,nx,nz}=wallsLike(hall,(l,nx)=>nx<-.7&&l>10)[0],rust='#75503f',green='#5f7a70',cream='#e9e2cf',n=7,from=1.2,bay=(l-.15-from)/n,y=floor,top=levels[2],P=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]};
  const slab=(u,U,v,V,lo,hi,c)=>prism(trimSet,oblong((s,o)=>at(s,-o),u,U,-V,-v),lo,hi,c);
  wallPatch(hall,at,from,l-.15,y,top,{c:rust,wall:'plain',v:.03});
  for(let i=0;i<n;i++){
    const u=from+i*bay,door=i===3;
    wallPatch(hall,at,u+.1,u+bay-.1,y+(door?.05:.5),y+3.05,{win:'plate',c:rust,wall:'plain',t:'#5d4034',v:.06});
    slab(u+.1,u+bay-.1,.02,.1,y+3.15,y+3.85,green);if(!door)slab(u,u+bay,0,.3,y-.4,y+.46,'#d9d2c2');
    wallPatch(hall,at,u+.1,u+bay-.1,levels[1]+.25,top-.1,{win:'plate',c:rust,wall:'plain',t:'#5d4034',v:.06});
  }
  for(let i=0;i<=n;i++)slab(from+i*bay-.1,from+i*bay+.1,0,i===3||i===4?.62:.26,y-.3,i===3||i===4?y+3.9:top,rust);
  slab(from-.1,l-.05,0,.3,y+3.85,levels[1]+.25,rust);
  // The brick pier at the corner, on a pale stone foot, and the mouldings of the wall above.
  slab(-.02,from-.1,0,.22,y+1.3,top,'#7a3b34');slab(-.04,from-.08,0,.3,y-.4,y+1.3,'#cfc9bb');
  for(const [h,o] of [[top,.22],[top+.95,.12],[reach-.42,.2],[reach-.12,.36]])slab(-.05,l+.05,0,o,h,h+.14,'#f3ecdc');
  // Old brick shows below the cream on the side of the empty lot.
  const s=wallsLike(hall,(l,nx,nz)=>nz>.7&&l>10)[0];wallPatch(hall,s.at,0,s.l,wall.base-.6,floor+3.5,{c:'#5b3a34',wall:'brick',v:.04});
  // The sign leans out over the pavement.
  const mid=from+3.5*bay,W=2.5,line=(k,lo)=>P(mid-W+2*W*k,.75+(lo?0:.22),y+(lo?3.5:5.15)+.32*sin(k*PI)-.28*k),m=10,face=Array.from({length:m+1},(_,i)=>line(i/m,1));
  for(const [c,o] of [['#a9afb1',0],['#7d8385',-.06]]){skyTint.set(c);for(let i=0;i<m;i++)roofFace(trimSet,[line(i/m,1),line((i+1)/m,1),line((i+1)/m,0),line(i/m,0)].map(([x,h,z])=>[x+nx*o,h,z+nz*o]),skyTint)}
  const [X,Z]=at(mid,.93),g=group(campus,X,0,Z,atan2(nx,nz));g.userData.base=0;const words=sheetPlane(g,sheetFace(300,56,letter('Urban Outfitters','#eef1f1','#a9afb1','Arial,sans-serif',36,'normal')),0,y+4.42,0,3.6,.64);words.rotation.x=.13;words.rotation.z=.055;
  const f={x:a[0],z:a[1],ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l,nx,nz,gap:0};for(const [u,w] of [[from+1.5*bay,3*bay-.3],[from+5.5*bay,3*bay-.3]])dressWindow(f,u,y,0,w,'clothes','Urban Outfitters');
  const [dx,dz]=at(mid);kept.push([dx+nx*2,dz+nz*2,2.4]);
}
// 279 Thayer Street: the building burnt and is gone. Since 2024 there is a slab with two stairwells of concrete block and
// some formwork behind a chain-link fence.
function lot279(){
  const at=axes(0,0),set=surface(chunkAt(255,-358),'roof'),fine=surface(chunkAt(255,-358),'door'),low=max(elevation(243,-358),elevation(268,-358),elevation(255,-351))+.12,q=[[242.3,-366.3],[268.9,-366.3],[268.9,-350.9],[242.3,-350.9]],block_='#a5a49c';
  prism(set,q,low-1.2,low,'#d8d5cc');solidPart(q,low-1.2,1.2);
  const boxAt=(x0,x1,z0,z1,h,c,y=0,solid=true)=>{const o=oblong(at,x0,x1,z0,z1);prism(set,o,low+y,low+y+h,c);if(solid)solidPart(o,low+y,h)};
  const shell=(x0,x1,z0,z1,h)=>{for(const o of [[x0,x1,z0,z0+.25],[x0,x1,z1-.25,z1],[x0,x0+.25,z0+.25,z1-.25],[x1-.25,x1,z0+.25,z1-.25]]){const w=oblong(at,...o);masonry(w,low,low+h,block_,'ashlar');skyTint.set('#bdbbb2');roofFace(set,w.map(([x,z])=>[x,low+h,z]),skyTint);solidPart(w,low,h)}drape([x0,z0,x1,z0,x1,z1,x0,z1],'street','#3c3b3d',.2)};
  shell(251.3,256.4,-364.9,-361.9,3.4);shell(253.2,257.8,-354.3,-351.6,3.2);boxAt(253.3,255.6,-361.8,-359.6,1.1,block_);
  // Shores of raw timber against the wall of the shop next door, foam forms in a stack, and planks.
  for(let i=0;i<5;i++){const x=244.4+i*1.35,A=[x,low,-363.4],B=[x,low+3.2,-365.9];for(const [a,b] of [[A,B],[[x,low,-364.9],[x,low+3.4,-364.9]]]){skyTint.set(i%2?'#b99a6c':'#a88a60');roofFace(fine,[[a[0]-.06,a[1],a[2]],[a[0]+.06,a[1],a[2]],[b[0]+.06,b[1],b[2]],[b[0]-.06,b[1],b[2]]],skyTint)}}
  for(const h of [1.2,2.4])prism(fine,oblong(at,243.9,250.4,-364.95,-364.85),low+h,low+h+.12,'#b99a6c');solidPart(oblong(at,243.9,250.4,-365.9,-363.6),low,2.2);
  for(const [x,z,w,d,h] of [[262.6,-353.2,2.6,1.1,1.25],[260.4,-355.3,1.7,1,.5],[264.9,-356,1.5,1.2,.75]])boxAt(x,x+w,z,z+d,h,'#f2f0ea');
  for(const [x,z,l] of [[258,-359,4],[246.5,-357.4,3.4],[247.2,-355.6,4.4]])prism(set,oblong(axes(x,z,.94,.34),0,l,0,.22),low,low+.09,'#9a7f5b');
  // Rubble where a wall stood, with rods in the trench at the front.
  prism(set,oblong(at,242.35,243.3,-365.8,-351.4),low-.02,low+.03,'#8d8a84');for(let i=0;i<9;i++)prism(fine,oblong(at,242.4,243.9,-365.2+i*1.62,-365.14+i*1.62),low+.05,low+.1,'#7a4a35');
  // The fence in front.
  chainLink([[242.05,-366.3],[242.05,-351]],1.95);
  for(const [x,z] of [[241.3,-352.4],[241.4,-353.6],[241.2,-364.6]])roadBarrel(x,z);
}
// A chain-link fence on posts in feet of concrete. The mesh is one of the fences of blocks.js.
function chainLink(line,h){
  for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,n=max(1,round(l/2.6)),set=surface(chunkAt(...a),'door');
    for(let k=0;k<=n;k++){const x=a[0]+ux*l*k/n,z=a[1]+uz*l*k/n,y=elevation(x,z);prism(set,ringOf(x,z,.04,5),y,y+h+.05,'#9aa0a2');prism(set,oblong(axes(x,z,ux,uz),-.12,.12,-.3,.3),y,y+.16,'#b7b3a9')}
    for(let k=0;k<n;k++){
      const p=s=>[a[0]+ux*l*s/n,a[1]+uz*l*s/n],A=p(k),B=p(k+1),y=elevation(...A),Y=elevation(...B);quadTint.set('#9aa0a2');
      for(const v of [.08,h])roofFace(set,[[A[0],y+v,A[1]],[B[0],Y+v,B[1]],[B[0],Y+v+.05,B[1]],[A[0],y+v+.05,A[1]]],quadTint);
      quadTint.set('#aeb4b5');const m=10;for(let j=-7;j<m;j++)for(const s of [0,1]){
        // Wires at a slant, cut where they meet the rails.
        const w=l/n,step=w/m,c=(t)=>{const u=j*step+t*h;return [s?w-u:u,t*h]},t0=max(0,-j*step/h),t1=min(1,(w-j*step)/h);if(t1<=t0)continue;const [u,v]=c(t0),[U,V]=c(t1),q=(u,v)=>{const x=A[0]+ux*u,z=A[1]+uz*u;return [x,lerp(y,Y,u/w)+v,z]};
        roofFace(set,[q(u,v),q(u,v+.035),q(U,V+.035),q(U,V)],quadTint);
      }
    }
    const o=oblong(axes(a[0],a[1],ux,uz),0,l,-.12,.12);solidPart(o,min(elevation(...a),elevation(...b))-.2,h+.3);
  }
}
function roadBarrel(x,z){
  if(isBlocked(x,z,.35)||onWayLine(x,z,.5))return;const set=surface(chunkAt(x,z),'door'),y=elevation(x,z);prism(set,ringOf(x,z,.36,8),y,y+.1,'#2b2b2e');
  for(const [a,b,c,r] of [[.1,.34,'#e8622c',.29],[.34,.46,'#f2efe6',.28],[.46,.64,'#e8622c',.27],[.64,.76,'#f2efe6',.26],[.76,1,'#e8622c',.25]])prism(set,ringOf(x,z,r,8),y+a,y+b,c,b===1);solidPart(ringOf(x,z,.3,6),y,1);
}
// 273 to 279: one storey, with a wall of bare block on the empty lot and a ragged end of the old brick front.
function lowShops(hall){
  const {trimSet,floor,reach,wall}=hall,{l,at}=wallsLike(hall,(l,nx)=>nx<-.7&&l>10)[0];
  masonry(oblong((u,v)=>at(u,-v),l-.62,l+.06,-.16,.5),wall.base-.4,reach-.15,'#8a4a3e','brick');
  for(const [x,z,r] of [[249,-342.8,.62],[251.4,-337.6,.5]]){prism(trimSet,oblong(axes(x,z),-.7,.7,-.7,.7),reach-.2,reach+.45,'#8d9092');lathe(trimSet,x,z,[[r*.7,reach+.4],[r*.7,reach+.9],[r,reach+1],[r,reach+1.6],[r*.8,reach+1.9],[0,reach+1.95]],9,['#d3d5d3'])}
}
// 271: brick with four tall windows over the dark shops, and a black cornice that curves out over the street.
function curvedCornice(hall){
  const {trimSet,reach,wall}=hall,{l,at}=wallsLike(hall,(l,nx)=>nx<-.7&&l>10)[0],n=5,P=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]},pt=i=>[1.05*(1-cos(i/n*PI/2)),reach-.95+1.15*sin(i/n*PI/2)];
  for(let i=0;i<n;i++){const [v,y]=pt(i),[V,Y]=pt(i+1);skyTint.set(i%2?'#3c4044':'#43474b');roofFace(trimSet,[P(-.05,v+.05,y),P(l+.05,v+.05,y),P(l+.05,V+.05,Y),P(-.05,V+.05,Y)],skyTint);skyTint.set('#55595d');roofFace(trimSet,[P(-.05,v,y+.06),P(l+.05,v,y+.06),P(l+.05,V,Y+.06),P(-.05,V,Y+.06)],skyTint)}
  skyTint.set('#2f3236');for(const u of [-.05,l+.05])roofFace(trimSet,[P(u,0,reach-.95),...Array.from({length:n+1},(_,i)=>P(u,pt(i)[0]+.05,pt(i)[1]+.03)),P(u,0,reach+.2)],skyTint);
  prism(trimSet,oblong((u,v)=>at(u,-v),-.04,l+.04,-.1,.05),reach-1.25,reach-.95,'#33363a');
}

// ---------- The East Side bus tunnel of 1914, after photographs of October 2025 and May 2026 and an aerial one of March 2026
// The ground on either side of the ramp and above the portal.
function digRamp(){
  const {l,r,half,mid}=busRamp,e=half+.005,N=x=>mid(x)-e,S=x=>mid(x)+e;
  for(const p of [[140,-150,r,-150,r,N(r),140,N(140)],[140,S(140),r,S(r),r,-130,140,-130],[140,N(140),l,N(l),l,S(l),140,S(140)]])
    for(let x=140;x<r;x+=10)for(const z of [-150,-140]){const set=surface(chunkAt(x+1,z+1),'land');inCell(p,x,z,q=>fan(q,(x,z)=>{set.index.push(set.pos.length/3);landCorner(set,x,z)}))}
  // The alleys beside it are narrower than on the map, and nothing stands on the red lanes at its mouth.
  for(const w of roads)if(w.name==='Fones Alley'&&w.p[0]<175){if(w.p[1]>-136)w.w=4.4;else if(w.p[2]<140)w.w=3.4}
  for(const x of [212,216,220])kept.push([x,mid(x),5.4]);kept.push([218,-136,1.5]);
}
function busTunnel(){
  const {l,mid}=busRamp,trim=(x,z)=>surface(chunkAt(x,z),'roof'),white='#e3e3de',top=x=>lerp(-3.5,-3,(210-x)/68),P=(x,y,z)=>[x,y,z],quad=(set,c,...q)=>{skyTint.set(c);roofFace(set,q,skyTint)};
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const x=142+i*8.4,X=x+8.4,at=(x,v)=>mid(x)+s*v,set=trim(x+4,at(x,4)),A=3.55,B=3.95,o=[[x,at(x,A)],[X,at(X,A)],[X,at(X,B)],[x,at(x,B)]],low=(x,z)=>elevation(x,z)-.4;
    quad(set,white,P(x,low(x+.01,mid(x)),at(x,A)),P(X,low(X-.01,mid(X)),at(X,A)),P(X,top(X),at(X,A)),P(x,top(x),at(x,A)));
    quad(set,'#d6d6d0',P(x,low(x,at(x,B+.1)),at(x,B)),P(X,low(X,at(X,B+.1)),at(X,B)),P(X,top(X),at(X,B)),P(x,top(x),at(x,B)));
    quad(set,'#efefea',P(x,top(x),at(x,A-.05)),P(X,top(X),at(X,A-.05)),P(X,top(X),at(X,B+.05)),P(x,top(x),at(x,B+.05)));
    // The kerbs are painted yellow. Iron pickets stand on the wall.
    drape([x,at(x,2.95),X,at(X,2.95),X,at(X,A),x,at(x,A)],'street','#dba24a',.1);
    picketRun([x,at(x,3.75)],[X,at(X,3.75)],top(x),top(X));
    const floor_=min(elevation(x+.1,mid(x)),elevation(X-.1,mid(X)))-.5;solidPart(o,floor_,top(x)+1.05-floor_);
  }
  // The portal: a wide arch in a white wall with the year on it, lamps along the roof and yellow walls inside.
  const m=mid(142),set=trim(143,m),y=elevation(142.1,m),Y=top(142)+.05,face=x=>(z,h)=>P(x,h,m+z),f=face(142),g=face(142.06),h=face(142.09);
  quad(set,white,f(-4,y-.4),f(4,y-.4),f(4,Y),f(-4,Y));quad(set,'#efefea',P(140.95,Y,m-4),P(142.15,Y,m-4),P(142.15,Y,m+4),P(140.95,Y,m+4));quad(set,'#d6d6d0',P(141,-3.4,m-4),P(141,-3.4,m+4),P(141,Y,m+4),P(141,Y,m-4));
  quad(set,'#cfcfc8',f(-4,Y-.3),f(4,Y-.3),P(142.12,Y-.3,m+4),P(142.12,Y-.3,m-4));
  const arch=(p,w,c,r,lift)=>{const o=[p(-w,y),p(w,y)];for(let i=0;i<=10;i++){const a=i*PI/10;o.push(p(cos(a)*w,y+c+sin(a)*r))}quad(set,lift,...o)};
  arch(g,3.42,1.75,2.85,'#4a463d');arch(h,2.3,1.35,2,'#2b2927');for(const s of [-1,1])quad(set,'#c9962f',h(s*3.42,y),h(s*2.3,y),h(s*2.3,y+1),h(s*3.42,y+1.6));
  for(let i=0;i<4;i++)quad(set,'#ffeeb8',...[[0,0],[.16,0],[.12,.3],[0,.3]].map(([u,v])=>P(142.12,y+4.25-i*.42+v*.8,m+.3-u-i*.08)));
  wallLetters((u,v)=>[142+v,m-u],0,Y-.62,'1914',.8,.26,'#4c4b48',white,.1,'Arial,sans-serif');
  picketRun([142,m-3.75],[142,m+3.75],Y,Y);const back=oblong(axes(0,0),141,142,m-4,m+4);solidPart(back,y-.5,Y+1.05-y+.5);
  for(const s of [-1,1])drape(s<0?[141,-145.2,209.3,-147.6,209.3,mid(209.3)-3.8,141,mid(141)-3.8]:[141,mid(141)+3.8,209.3,mid(209.3)+3.8,209.3,-135,141,-133.5],'street','#7c7a7b',.03);
  drape([203,-135.5,227.5,-135.5,227.5,-130,203,-130],'street','#c9bda8',.025);for(let z=-146.4;z<-136;z+=1.15)drape([221.6,z,224.4,z,224.4,z+.55,221.6,z+.55],'street','#efe5d2',.1);
  // Red lanes for the buses alone, their words to be read from Thayer Street.
  const red='#b23a4c';drape([208.6,mid(208.6)-3.6,221.2,-146.9,221.2,-136.3,208.6,mid(208.6)+3.6],'street',red,.09);
  for(const s of [-1,1]){const line=[];for(let x=221.2;x>143;x-=7)line.push(x,mid(x)+s*.17);ribbon(line,.14,'street','#e0a23a',.115)}
  const words=(x,v,w,d,text)=>{const g=group(campus,x,0,mid(x)+v,0),face=sheetFace(260,96,letter(text,'#e6e3dc',red,'Arial,sans-serif',84));g.userData.base=max(...[-d/2,d/2].flatMap(a=>[-w/2,w/2].map(b=>elevation(x+a,mid(x)+v+b))))+.115;const p=sheetPlane(g,face,0,0,0,w,d);p.rotation.set(-PI/2,0,PI/2)};
  for(const [x,t] of [[210.6,'ENTER'],[213.6,'NOT'],[217.6,'DO']])words(x,2.05,t==='ENTER'?3:2.9,t==='DO'?2.9:2.1,t);
  for(const [x,t] of [[210.9,'ONLY'],[214.6,'BUS']])words(x,-2.1,3,t==='BUS'?2.6:2,t);
  // A block at the end of either wall carries a lamp with two globes and the signs.
  for(const s of [-1,1]){
    const x=209.9,z=mid(x)+s*4.05,set=trim(x,z),b=elevation(x,z),q=oblong(axes(x,z),-.62,.62,-.62,.62),h=b+1.38,black='#24272a';
    prism(set,q,b-.5,h,white);prism(set,widen(q,.06),h,h+.08,'#efefea');solidPart(q,b-.5,1.95);
    lathe(set,x,z,[[.3,h+.08],[.3,h+.2],[.16,h+.4],[.13,h+.9],[.085,h+1],[.07,h+4],[.12,h+4.1],[.05,h+4.3],[.05,h+4.8],[0,h+4.9]],8,[black]);
    prism(set,oblong(axes(x,z),-.05,.05,-.62,.62),h+4.05,h+4.16,black);
    for(const e of [-.55,.55])lathe(set,x,z+e,[[.05,h+3.85],[.09,h+4.05],[.13,h+4.35],[.1,h+4.4]],7,[black]),lathe(set,x,z+e,[[.12,h+4.4],[.26,h+4.62],[.27,h+4.85],[.15,h+5.12],[0,h+5.2]],8,['#efe6c4']);
    const g=group(campus,x+.14,0,z,PI/2);g.userData.base=0;
    if(s<0)sheetPlane(g,sheetFace(96,96,(c,w)=>{c.fillStyle='#f4f2ec';c.fillRect(0,0,w,w);c.fillStyle='#c5272d';c.beginPath();c.arc(w/2,w/2,w*.46,0,TAU);c.fill();c.fillStyle='#f4f2ec';c.fillRect(w*.08,w*.43,w*.84,w*.15);c.textAlign='center';c.textBaseline='middle';c.font='bold '+w*.15+'px Arial,sans-serif';c.fillText('DO NOT',w/2,w*.31);c.fillText('ENTER',w/2,w*.71);c.fillStyle='#c5272d';c.font='bold '+w*.115+'px Arial,sans-serif';c.fillText('BUSES ONLY',w/2,w*.51,w*.8)}),0,h+1.95,0,.95,.95);
    sheetPlane(g,sheetFace(40,56,(c,w,h)=>{c.fillStyle='#f4f2ec';c.fillRect(0,0,w,h);c.fillStyle='#3a5c86';c.fillRect(w*.1,h*.06,w*.8,h*.2);c.fillStyle='#2b2927';c.fillRect(w*.24,h*.34,w*.52,h*.34);c.font='bold '+h*.12+'px Arial,sans-serif';c.textAlign='center';c.fillText('BUS STOP',w/2,h*.86,w*.8)}),0,h+1.15,0,.36,.5);
  }
}
// The see-through iron fence of blocks.js between two points, its foot from y up to Y.
function picketRun(a,b,y,Y,h=1.05){
  const set=surface(chunkAt(...a),'fence'),l=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,nz=(a[0]-b[0])/l,n=max(1,round(l/2));
  for(let i=0;i<n;i++){const k=i/n,K=(i+1)/n,p=[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(y,Y,k)],q=[lerp(a[0],b[0],K),lerp(a[1],b[1],K),lerp(y,Y,K)];
    for(const [e,u,t] of [[p,0,0],[q,1,0],[q,1,1],[p,0,0],[q,1,1],[p,0,1]]){set.pos.push(e[0],e[2]+t*h,e[1]);set.nor.push(nx,.4,nz);set.uv.push(u,t)}}
}

// The Metro Mart and its neighbours: one low dark storey under a flat canopy, with the name on a board on the roof.
function metroRow(hall){
  const {trimSet,reach,floor}=hall,{l,at}=wallsLike(hall,(l,nx)=>nx<-.7&&l>20)[0];
  prism(trimSet,oblong((u,v)=>at(u,-v),-.1,l+.1,-1.7,.1),floor+3.98,floor+4.34,'#5a5d61');prism(trimSet,oblong((u,v)=>at(u,-v),-.12,l+.12,-1.72,.12),floor+4.34,floor+4.4,'#a3a5a6');
  const u=l-7.6,[x,z]=at(u,.5),g=group(campus,x,0,z,-PI/2);g.userData.base=0;for(const s of [-1.9,1.9])box(g,'#8d9092',s,reach+.35,-.1,.09,1,.09);
  box(g,'#e9e7e0',0,reach+1.05,-.06,5.2,.96,.14);sheetPlane(g,sheetFace(420,76,(c,w,h)=>{
    c.fillStyle='#f4f2ec';c.fillRect(0,0,w,h);c.fillStyle='#e0672c';c.fillRect(0,h*.66,w,h*.34);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#2d55a5';c.font='bold '+h*.5+'px Georgia,serif';c.fillText('METRO-MART',w/2,h*.36);c.fillStyle='#f7f3ea';c.font='bold '+h*.24+'px Georgia,serif';c.fillText('Convenience Store & Deli',w/2,h*.84)}),0,reach+1.05,.02,5.1,.9);
}

// ---------- Two new buildings on Brook Street
// A bay of panels that stands out from a wall from u to U, `out` deep, one colour to a storey, and its windows.
function panelBay(hall,at,u,U,out,storeys,crown,pane,wall='panel'){
  const {set,trimSet}=hall,q=[at(u,0),at(U,0),at(U,out),at(u,out)],edges=[[q[1],q[2]],[q[2],q[3]],[q[3],q[0]]],low=storeys[0][0],y1=storeys.at(-1)[1];
  for(const [y,Y,c,win=pane] of storeys)edges.forEach(([a,b],i)=>hallWall(set,b,a,y,Y,c,wallKinds[wall],i===1&&win?{trim:'#2b2d31',bay:(U-u)/(win.n||1),count:win.n||1,floor:Y-y,tone:1,...win}:null,y));
  edges.forEach(([a,b])=>hallWall(set,b,a,y1,crown,storeys.at(-1)[2],wallKinds[wall],null));
  skyTint.set('#2f3236');roofFace(trimSet,q.map(([x,z])=>[x,crown,z]),skyTint);skyTint.set('#5d3a26');roofFace(trimSet,[...q].reverse().map(([x,z])=>[x,low,z]),skyTint);
  solidPart(q,low,crown-low).underside=.01;return q;
}
// 406 Brook Street and 21 Euclid Avenue, after a photograph of January 2024: red and charcoal bays over a glazed corner cafe.
function brookPanels(hall){
  const {trimSet,floor,levels,top}=hall,red='#c4222f',dark='#474c55',pale='#b4bcb3',black='#26282b',triple={kind:'triple',w:3.3,h:2.05,sill:.62},pair={kind:'triple',w:2,h:2.05,sill:.62};
  const storeys=c=>c.map((c,i)=>[levels[i+1],levels[i+2]??top,c]),find=(X,Z,test)=>wallsLike(hall,(l,nx,nz,a,b)=>l>10&&test(nx,nz)&&abs((a[0]+b[0])/2-X)<6&&abs((a[1]+b[1])/2-Z)<6)[0];
  const east=find(326,-239,nx=>nx>.8),north=find(317,-249.5,(x,z)=>z<-.8),west=find(295,-248.4,(x,z)=>z<-.8);if(!east||!north||!west)return;
  const E=(u,v)=>east.at(u,v),N=(u,v)=>north.at(north.l-u,v),W=(u,v)=>west.at(west.l-u,v); // u runs from the corner of the two streets.
  const strip=(at,u,U,y=levels[1],Y=top)=>{const a=at(u,0),b=at(U,0),o=at(u,1),n=(b[0]-a[0])*(o[1]-a[1])-(b[1]-a[1])*(o[0]-a[0])>0;wallPanel(trimSet,...n?[b,a]:[a,b],y,Y,pale,.07)};
  panelBay(hall,E,-.9,8,.9,storeys([red,dark,dark]),top+1.5,triple);panelBay(hall,N,.01,5.4,.9,storeys([red,dark,dark]),top+1.5,triple);
  panelBay(hall,E,15.4,east.l+.1,.9,storeys([red,red,red]),top+.9,pair);panelBay(hall,N,12.6,17.2,.9,storeys([dark,red,red]),top+.9,pair);
  for(const u of [5,17.6])panelBay(hall,W,u,u+3.9,.9,storeys([red,red,red]),top+.9,pair);
  for(const [at,u,U] of [[E,8.05,9.1],[E,14.3,15.35],[N,11.5,12.55],[W,9,10],[W,3.8,4.9],[W,16.4,17.5]])strip(at,u,U);
  drape([282.5,-247.9,308,-248.6,325.8,-249.7,326.3,-228.2,329.4,-228.2,328.9,-253,282.5,-251.6],'street','#c9bda8',.028);
  // The glass of the cafe on its foot of grey stone, in black frames under a black band with small warm lamps.
  const shop=(f,s,u,U,n)=>{const at=(a,v)=>f.at(s>0?a:f.l-a,v),[p,q]=s>0?[u,U]:[f.l-U,f.l-u];wallPatch(hall,f.at,p,q,floor-.35,floor+.62,{c:'#7d8287',wall:'ashlar',v:.06});const k=(q-p)/n;for(let i=0;i<n;i++)wallPatch(hall,f.at,p+i*k+.18,p+(i+1)*k-.18,floor+.62,floor+3.3,{win:'plate',n:3,c:black,wall:'plain',t:black,v:.07,tone:3});prism(trimSet,s>0?oblong((a,b)=>at(a,-b),u,U,-.3,0):[at(U,0),at(u,0),at(u,.3),at(U,.3)],levels[1]-.55,levels[1]-.12,black);for(let a=u+.6;a<U;a+=1.7){const [x,z]=at(a,.62);prism(trimSet,ringOf(x,z,.09,6),levels[1]-.08,levels[1]-.02,'#ffd58a')}};
  shop(east,1,2.6,14.6,3);shop(north,-1,.6,11.4,3);
  wallPatch(hall,east.at,.35,2.45,floor-.1,floor+3.35,{win:'doors',c:black,wall:'plain',t:black,v:.08,tone:3});
  wallLetters(east.at,1.4,floor+2.98,'406',1,.42,'#f4ecd8',black,.12,'Georgia,serif');
  {const [x,z]=N(3,.9),g=group(campus,x,0,z,PI);g.userData.base=0;for(const s of [-.8,.8])box(g,black,s,floor+3.2,.1,.04,.5,.04);box(g,'#e9e7e0',0,floor+2.86,.1,1.9,.42,.07);const face=sheetFace(150,34,letter('CEREMONY','#4a4d50','#f1efe8','Arial,sans-serif',22,'normal'));for(const s of [0,1])sheetPlane(group(g,0,0,.1,s*PI),face,0,floor+2.86,.04,1.86,.4)}
  wallLetters(north.at,north.l-14.2,floor+2.2,'CEREMONY',2.6,.42,'#fbf8ef',pale,.08,'Arial,sans-serif');
}
// 116 Waterman Street, on the corner of Brook, after photographs of October 2024 and May 2026: charcoal boards over a storey
// of split stone, with deep balconies that turn the corner.
function watermanFlats(hall){
  const {set,trimSet,floor,levels,top,reach}=hall,dark='#3a3e47',wood='#8a4c2c',east=wallsLike(hall,(l,nx)=>nx>.8&&l>20)[0],south=wallsLike(hall,(l,nx,nz)=>nz>.8&&l>10)[0],E=(u,v)=>east.at(east.l-u,v),S=(u,v)=>south.at(u,v); // Both u run from the corner.
  const P=([x,z],y)=>[x,y,z],face=(c,q,y)=>{skyTint.set(c);roofFace(trimSet,q.map(p=>P(p,y)),skyTint)},glass=(a,b,y)=>{skyTint.set('#8fa9ad');roofFace(trimSet,[P(a,y+.12),P(b,y+.12),P(b,y+1),P(a,y+1)],skyTint);skyTint.set('#26282c');roofFace(trimSet,[P(a,y+1),P(b,y+1),P(b,y+1.07),P(a,y+1.07)],skyTint)};
  // A deck: its outline, the edges on the street side with glass, and its height.
  const deck=(q,open,y,h=.5,rail=true)=>{prism(trimSet,q,y-h,y+.04,dark);face(wood,[...q].reverse(),y-h-.01);if(rail)for(const [i,j] of open)glass(q[i],q[j],y);solidPart(q,y-h,h+(rail?1:0)).underside=.01};
  for(let i=1;i<=5;i++){
    const y=i<5?levels[i]+.02:top+.45,rail=i<5,h=i<5?.55:.7,far=S(-1.75,1.75);
    deck([S(-1.75,1.75),S(8.4,1.75),S(8.4,0),S(-1.75,-.02)],[[0,1],[1,2]],y,h,rail);deck([S(-1.75,0),S(-.02,0),E(7.4,0),E(7.4,1.75)],[[2,3],[3,0]],y,h,rail);
    for(const [u,U] of [[12.6,17.8],[19,26.4]])if(i<5||u>18)deck([E(u,1.25),E(u,0),E(U,0),E(U,1.25)],[[3,0],[0,1],[2,3]],y,i<5?.4:.6,rail);
    if(i<5){
      wallPatch(hall,south.at,.5,7.9,levels[i]+.1,levels[i]+2.75,{win:'hopper',n:5,w:1.2,h:2.4,sill:.05,c:dark,wall:'plain',t:'#26282c',v:.05,tone:1});
      for(const [u,U,n] of [[.5,7,4],[12.9,17.5,3],[19.3,26.1,4]])wallPatch(hall,east.at,east.l-U,east.l-u,levels[i]+.1,levels[i]+2.75,{win:'hopper',n,w:1.2,h:2.4,sill:.05,c:dark,wall:'plain',t:'#26282c',v:.05,tone:1});
    }
  }
  // The frame round the middle balconies.
  for(const [u,U] of [[11.9,12.55],[17.85,18.5]]){const q=[E(u,1.6),E(u,0),E(U,0),E(U,1.6)];prism(trimSet,q,floor-.4,reach+.5,dark);solidPart(q,floor-.4,reach+.9-floor)}
  {const q=[E(11.9,1.6),E(11.9,0),E(18.5,0),E(18.5,1.6)];prism(trimSet,q,reach-.1,reach+.55,dark);face('#7d8288',[...q].reverse(),reach-.12)}
  // Tall windows in the stone.
  for(const [f,u,U] of [[south,1.4,5],[south,9.6,12.6],[east,east.l-5.4,east.l-1.6],[east,east.l-10.6,east.l-8.8]])wallPatch(hall,f.at,u,U,floor+.55,floor+3.6,{win:'factory',n:U-u>2.5?2:1,c:'#26282c',wall:'plain',t:'#26282c',v:.06,tone:2});
  wallPatch(hall,south.at,6.6,8.5,floor-.05,floor+3.5,{win:'doors',c:'#26282c',wall:'plain',t:'#26282c',v:.06,tone:2});
}

// ---------- The west side, after the photograph of May 2026
const signGroup=(hall,at,u,n)=>{const [x,z]=at(u,0),g=group(campus,x,0,z,atan2(...n));g.userData.base=hall.floor;return g};
// Lamps on goosenecks over the signs of the low white shops.
function gooseLamps(hall){
  const {trimSet,reach}=hall,{l,at}=wallsLike(hall,(l,nx)=>nx>.7&&l>8)[0];
  for(let i=0;i<6;i++){const u=(i+.5)*l/6,p=[[0,-.35],[.3,-.12],[.62,-.2],[.72,-.5]].map(([v,y])=>{const [x,z]=at(u,v);return [x,reach+y,z]});skyTint.set('#26282b');for(let k=0;k<3;k++)roofFace(trimSet,[p[k],p[k+1],[p[k+1][0],p[k+1][1]+.05,p[k+1][2]],[p[k][0],p[k][1]+.05,p[k][2]]],skyTint);lathe(trimSet,p[3][0],p[3][2],[[.05,reach-.45],[.08,reach-.56],[.19,reach-.72]],7,['#26282b'])}
}
// 282 to 288: dark brick with stone at its corners and an eave of red tile, and the signs of those upstairs.
function tiledEave(hall){
  const {set,trimSet,levels,top,reach}=hall,{l,at,nx,nz}=wallsLike(hall,(l,nx)=>nx>.7&&l>8)[0],P=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]},y=top+.45,Y=reach+.35,m=26,stone='#a9a79f';
  slopeFace(set,[P(-.1,.95,y),P(l+.1,.95,y),P(l+.1,.02,Y),P(-.1,.02,Y)],'#96483a',wallKinds.seam);skyTint.set('#7d372d');for(let i=0;i<m;i++){const u=-.1+(i+.5)*(l+.2)/m;roofFace(trimSet,[P(u-.16,.99,y-.08),P(u+.16,.99,y-.08),P(u+.1,.99,y+.1),P(u-.1,.99,y+.1)],skyTint)}
  skyTint.set('#7d372d');for(const u of [-.1,l+.1])roofFace(trimSet,[P(u,.95,y),P(u,0,y),P(u,.02,Y)],skyTint);
  for(const u of [.42,l-.42])prism(trimSet,oblong((s,o)=>at(s,-o),u-.42,u+.42,-.18,0),levels[1]-.2,top-.6,stone);for(let i=1;i<5;i++)prism(trimSet,oblong((s,o)=>at(s,-o),i*l/5-.14,i*l/5+.14,-.1,0),levels[1]+.1,top-.55,stone);
  for(let i=0;i<5;i++){const u=(i+.5)*l/5,[a,b]=[at(u-.85,0),at(u+.85,0)];wallPanel(trimSet,b,a,levels[1]+2.95,levels[1]+3.2,stone,-.07);wallPanel(trimSet,a,b,levels[1]+2.95,levels[1]+3.2,stone,.07)}
  bladeSign(signGroup(hall,at,2.4,[nx,nz]),{y:levels[1]-hall.floor+1.75,w:1.75,h:1.7,out:.3,draw:boardLines('#f2f1ec',[['Base','#a02a2e',.22],['Station VR','#a02a2e',.22],['Lounge','#a02a2e',.22],['Immersive Virtual','#3a3c40',.15],['Reality Gaming','#3a3c40',.15]])});
  bladeSign(signGroup(hall,at,l*.66,[nx,nz]),{y:levels[1]-hall.floor+1.05,w:1.5,h:1,out:.3,draw:boardLines('#1c1d1f',[['RITUAL','#d9dadb',.55,'"Avenir Next",Arial,sans-serif'],['SWEAT SOCIETY','#d9dadb',.35,'"Avenir Next",Arial,sans-serif']])});
}
// 272: low brown brick under a sloping band of shingles, big black windows upstairs, and an open gallery at its north end.
function shingleBand(hall){
  const {set,trimSet,q,levels,top,reach,floor}=hall,street=(nx,nz)=>nx>.3||nz>.7||nz<-.7,black='#26282b';
  eachEdge(q,(a,b)=>{
    const f=faceOf(a,b),nx=(b[1]-a[1])/f.l,nz=(a[0]-b[0])/f.l;if(!street(nx,nz)||f.l<3)return;const P=(u,v,h)=>{const [x,z]=f.at(u,v);return [x,h,z]},y=top-.3,Y=reach+.05;
    slopeFace(set,[P(-.3,.8,y),P(f.l+.3,.8,y),P(f.l+.1,.22,Y),P(-.1,.22,Y)],'#85776a',wallKinds.shingle);skyTint.set('#4b4038');roofFace(trimSet,[P(-.3,0,y),P(f.l+.3,0,y),P(f.l+.3,.8,y),P(-.3,.8,y)],skyTint);skyTint.set('#6d463c');roofFace(trimSet,[P(-.1,.26,Y-.02),P(f.l+.1,.26,Y-.02),P(f.l+.1,0,Y+.12),P(-.1,0,Y+.12)],skyTint);
  });
  const {l,at,nx,nz}=wallsLike(hall,(l,nx)=>nx>.7&&l>20)[0];
  // The shops below, set back in the shade between brick piers.
  for(const [u,U] of [[7.2,13.2],[14.2,20.2],[21.2,l-.8]])wallPatch(hall,at,u,U,floor+.1,floor+2.75,{win:'plate',n:4,c:black,wall:'plain',t:black,v:.06,tone:3});
  wallPatch(hall,at,.7,6.2,floor+.02,top-.35,{win:'open',n:1,rows:2,c:'#3a2f2b',wall:'plain',t:'#5a4a42',v:.06,tone:3});for(const u of [.35,6.65,13.7,20.7])prism(trimSet,oblong((s,o)=>at(s,-o),u-.34,u+.34,-.3,0),floor-.3,top-.3,'#96503b');
  drape([225.3,-344.4,227.6,-344.4,227.6,-317.4,225,-317.4],'street','#b5806a',.03);drape([207.5,-373.6,226.6,-373.6,226.4,-370.8,207.5,-370.8],'street','#8c8581',.03);
  bladeSign(signGroup(hall,at,16.9,[nx,nz]),{y:3.4,w:.8,h:2.9,out:.35,rim:'#8d9296',draw:(c,w,h)=>{c.fillStyle='#b7bdc0';c.fillRect(0,0,w,h);c.fillStyle='#f4f2ec';c.beginPath();c.arc(w/2,h*.1,w*.36,0,TAU);c.fill();c.save();c.translate(w/2,h*.58);c.rotate(PI/2);c.textAlign='center';c.textBaseline='middle';c.font='bold '+w*.62+'px Arial,sans-serif';c.fillStyle='#b8261f';c.fillText('bb.q',-h*.24,0,h*.26);c.fillStyle='#4a4e52';c.fillText('CHICKEN',h*.14,0,h*.44);c.restore()}});
  bladeSign(signGroup(hall,at,15.4,[nx,nz]),{y:3.5,w:.55,h:2.1,out:.35,draw:downward('SOBAN','#f7efe4','#a3202a')});
}

// The yellow brick front next to the Avon, all in navy blue: panels, tall windows of many panes and a cornice on brackets.
function navyFront(hall){
  const {trimSet,floor,top,reach}=hall,navy='#2b3f66',{l,at}=wallsLike(hall,(l,nx)=>nx>.7&&l>15)[0],slab=(u,U,v,V,lo,hi,c)=>prism(trimSet,oblong((s,o)=>at(s,-o),u,U,-V,-v),lo,hi,c),n=6,k=(l-1.6)/n;
  slab(.8,l-.8,0,.12,floor-.3,floor+4.3,navy);slab(.7,l-.7,0,.5,floor+4.3,floor+4.62,'#24365a');slab(.75,l-.75,0,.3,floor+4.05,floor+4.3,navy);
  for(let i=0;i<n;i++){const u=.8+i*k;wallPatch(hall,at,u+.22,u+k-.22,floor+1.25,floor+3.95,{win:'factory',n:2,c:navy,wall:'plain',t:navy,v:.15,tone:1});for(const m of [.25,.75])slab(u+k*m-k*.19,u+k*m+k*.19,.12,.17,floor+.2,floor+1.05,'#354b76');for(const m of [0,.5])slab(u+k*m-.09,u+k*m+.09,.1,.4,floor+3.75,floor+4.3,navy)}
  const door=.8+4.5*k;wallPatch(hall,at,door-.85,door+.85,floor,floor+2.5,{win:'doors',c:navy,wall:'plain',t:navy,v:.2,tone:1});const [x,z]=at(door);kept.push([x+1.6,z,1.6]);
  for(const u of [.4,l-.4]){slab(u-.4,u+.4,0,.1,floor-.3,floor+4.6,'#d9c08c');slab(u-.16,u+.16,.1,.14,floor+1.2,floor+3.4,'#c08a4a')}
  wallLetters(at,l*.22,floor+4.18,'ANDREAS',2.6,.36,'#f4f1e6',navy,.33);
}

// The corner shop at Olive Street stands empty, its blue awnings still up (aerial photograph of March 2026).
function oliveCorner(hall){
  const {floor}=hall;for(const {l,at} of wallsLike(hall,(l,nx,nz)=>nz>.4&&l>3)){const u=l>5?.05:.15,U=l>5?6.4:l-.15;wallPatch(hall,at,u,U,floor+.5,floor+2.9,{win:'plate',n:l>5?4:2,c:'#6b6d6a',wall:'plain',t:'#8f8f88',v:.06});slopingAwning(hall,at,u,U,floor+3.75,.85,1.35,'#3a78c2')}
}
// New Pembroke 4 along Thayer Street: bays with roofs of sloping blue-green glass in pale frames, steel pergolas between
// them, and at the south end a raised terrace under a beam faced with green glazed brick. After aerial photographs of
// April 2025 and March 2026 and one from the street of 2022.
function pembrokeStreet(hall){
  const {set,trimSet,floor,wall}=hall,{l,at}=wallsLike(hall,(l,nx)=>nx>.7&&l>40)[0],pale='#d9dcd8',green='#8fb08a',concrete='#c4c0b4',glass='#6fa3a8',P=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]},out=(u,U,v,V)=>[at(U,v),at(U,V),at(u,V),at(u,v)],ground=u=>elevation(...at(u,1.6));
  const slab=(u,U,v,V,lo,hi,c)=>prism(trimSet,out(u,U,v,V),lo,hi,c),brick=(u,U,V,lo,hi,v=0)=>{const q=out(u,U,v,V);eachEdge([...q].reverse(),(a,b)=>hallWall(set,a,b,lo,hi,green,1,null));skyTint.set(concrete);roofFace(trimSet,q.map(([x,z])=>[x,hi,z]),skyTint)};
  for(const [u,U,V,name] of [[3.3,11.2,1.3,'SALON PERSIA'],[17.8,26.3,1.3,'EAST SIDE POST OFFICE'],[32,39.6,.4,'']]){
    const g=min(ground(u),ground(U)),y=max(ground(u),ground(U)),n=round((U-u)/1.25),k=(U-u)/n,a=y+2.75,b=y+3.95,q=out(u,U,0,V);brick(u,U,V,g-.4,y+.62);
    for(const [A,B,m] of [[at(U,V),at(u,V),n],[at(U,0),at(U,V),1],[at(u,V),at(u,0),1]])if(m>1||V>.6)hallWall(set,A,B,y+.62,a-.2,pale,0,{kind:'plate',trim:pale,bay:1.2,count:m,w:1.1,h:a-y-.95,sill:.06,floor:3,tone:2},y+.62);
    slab(u-.08,U+.08,0,V+.08,a-.25,a+.05,pale);
    skyTint.set(glass);roofFace(trimSet,[P(u,V,a+.05),P(U,V,a+.05),P(U,0,b),P(u,0,b)],skyTint);for(const e of [u,U])roofFace(trimSet,[P(e,0,a),P(e,V,a+.05),P(e,0,b)],skyTint);
    skyTint.set(pale);for(let i=0;i<=n;i++){const e=u+i*k;roofFace(trimSet,[P(e-.07,V+.02,a+.12),P(e+.07,V+.02,a+.12),P(e+.07,0,b+.08),P(e-.07,0,b+.08)],skyTint)}slab(u-.08,U+.08,0,.16,b-.05,b+.16,pale);
    if(V>.6)partWall([...q],g-.4,b-.3,hall.name);
    if(name)wallLetters((s,v)=>at((u+U)/2+s,V+.08+v),0,a-.1,name,min(U-u-1,name.length*.26),.25,'#33403f',pale,.02,'Arial,sans-serif');
  }
  drape([225,-467,228.2,-467,228.4,-416.6,225,-416.6],'street','#cdbd9f',.028);
  // The pergolas, over shop windows framed in the same green brick.
  for(const [u,U] of [[11.2,17.8],[26.3,31.9]]){
    const y=max(ground(u),ground(U)),top=y+3;brick(u+.3,U-.3,.12,y-.4,y+3.1);wallPatch(hall,at,u+.6,U-.6,y+.65,y+2.75,{win:'plate',n:3,c:'#4b5a5a',wall:'plain',t:pale,v:.15,tone:2});
    for(const e of [u+.25,U-.25])slab(e-.07,e+.07,1.1,1.24,y-.3,top,'#8d9594');slab(u+.1,U-.1,1.1,1.24,top-.05,top+.13,'#8d9594');for(let e=u+.25;e<U;e+=1.02)slab(e-.05,e+.05,.1,1.24,top,top+.14,'#8d9594');
  }
  // The terrace: three feet up, with steps at its north end that lead to it and the door on it.
  const u=41.2,V=1.5,y=max(ground(l-.2),ground(u)),F=y+.72,U=l-.1,blue='#2f7fc4';brick(u,U,V,y-.8,F-.12);slab(u,U,0,V,F-.12,F,concrete);solidPart(out(u,U,0,V),y-.8,F-y+.8).step=true;
  for(let i=0;i<3;i++)tread(trimSet,out(u-(3-i)*.36,u-(2-i)*.36,.02,V-.06),y-.8,y+(i+1)*.18,i%2?'#cfcabd':concrete);
  for(const [e,v] of [[u+1.5,V-.18],[U-.2,V-.18]]){const [x,z]=at(e,v);lathe(trimSet,x,z,[[.17,F],[.15,F+.1],[.15,F+2.6]],8,['#f1efe8']);solidPart(ringOf(x,z,.17,6),F,2.6)}
  const beam=out(u+1.2,U,0,V);prism(trimSet,beam,F+2.6,F+2.9,concrete);brick(u+1.2,U,V-.02,F+2.9,F+4.2);skyTint.set('#a7a396');roofFace(trimSet,beam.map(([x,z])=>[x,F+2.59,z]),skyTint);solidPart(beam,F+2.6,1.7).underside=.01;
  // Blue rails, and the doors and window behind.
  for(const [a,b] of [[at(u+1.6,V-.08),at(U-.1,V-.08)],[at(U-.08,V-.1),at(U-.08,.05)]]){const L=hypot(b[0]-a[0],b[1]-a[1]),f=axes(a[0],a[1],(b[0]-a[0])/L,(b[1]-a[1])/L);for(const h of [.08,.55,1])prism(trimSet,oblong(f,0,L,-.02,.02),F+h,F+h+.05,blue);skyTint.set('#5d9bd2');for(let i=0;i<L/.16;i++){const [x,z]=f(i*.16,0),[X,Z]=f(i*.16+.03,0);roofFace(trimSet,[[x,F+.1,z],[X,F+.1,Z],[X,F+1,Z],[x,F+1,z]],skyTint)}solidPart(oblong(f,0,L,-.06,.06),F,1.05)}
  for(const v of [.1,V-.08]){const a=at(u-1.05,v),b=at(u,v);skyTint.set(blue);roofFace(trimSet,[[a[0],y+.95,a[1]],[b[0],F+.95,b[1]],[b[0],F+1,b[1]],[a[0],y+1,a[1]]],skyTint);for(const [p,h] of [[a,y],[b,F]])prism(trimSet,ringOf(...p,.025,5),h,h+.98,blue)}
  wallPatch(hall,at,u+.2,u+1.9,F,F+2.4,{win:'doors',c:'#4b5a5a',wall:'plain',t:'#3b4442',v:.05,tone:2});wallPatch(hall,at,u+2.4,U-.5,F+.7,F+2.45,{win:'plate',n:3,c:'#4b5a5a',wall:'plain',t:'#3b4442',v:.05,tone:2});
  const [dx,dz]=at(u-1.8,1.2);kept.push([dx,dz,1.1]);for(let e=2;e<l;e+=3)kept.push([...at(e,1),1.4]);
}

// A dark Victorian house at 112 Waterman Street that the map leaves out, from the aerial photograph of March 2026.
campusData.buildings.push(['h',100,[2685,-1318,222,-2,4,172,-203,6],0]);
// The little brick shop beside it, with a cornice in two greens that rises to a gable, as it was in October 2024.
function greenShop(hall){
  const {set,trimSet,floor,reach}=hall,f=wallsLike(hall,(l,nx,nz)=>nz>.7&&l>5)[0];if(!f)return;const {l,at}=f,P=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]},m=l/2,peak=1.1,navy='#3a4d5c';
  hallFace(set,[P(l,.02,reach-.1),P(0,.02,reach-.1),P(m,.02,reach+peak)].map((p,i)=>[...p,[l,0,m][i],i>1?peak:0]),'#9a5a44',1);
  for(const [a,h,b,k] of [[0,0,m,peak],[m,peak,l,0]])for(const [lo,hi,v,c] of [[-.2,.02,.28,navy],[.02,.2,.4,'#74c043']]){skyTint.set(c);roofFace(trimSet,[P(a,v,reach+h+lo),P(b,v,reach+k+lo),P(b,v,reach+k+hi),P(a,v,reach+h+hi)],skyTint);roofFace(trimSet,[P(a,v,reach+h+hi),P(b,v,reach+k+hi),P(b,-.2,reach+k+hi),P(a,-.2,reach+h+hi)],skyTint)}
  wallPatch(hall,at,.3,l-.3,floor+.7,floor+3,{win:'plate',n:3,c:navy,wall:'plain',t:navy,v:.08,tone:2});prism(trimSet,oblong((u,v)=>at(u,-v),.1,l-.1,-.22,0),floor+3,floor+3.4,navy);for(const u of [.2,l-.2])prism(trimSet,oblong((u,v)=>at(u,-v),u-.16,u+.16,-.2,0),floor-.3,floor+3,navy);
}
