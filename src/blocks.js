// The buildings of the map: walls from their real outlines, with windows painted into three shared textures, and
// roofs by kind. The halls with hand-made models are left out (see MODELS in tools/make_map.py).
const wallNight=[];
// These get entrances of their own (see campus.js); every other building has a plain door on the street.
const ownEntrance=new Set(['Pembroke Hall','Alumnae Hall','First Church of Christ, Scientist','Andrews Hall','Barus & Holley','Watson Center for Information Technology','Watson Institute for International Studies','Brown Center for Students of Color',
  'Page-Robinson Hall','Olney House','Sears House','Diman House','Buxton House','Andrews House','Friedman Hall','Metcalf Research Building','MacMillan Hall','Faculty Club','Maddock Alumni Center',
  'Nelson Fitness Center','Olney-Margolies Athletic Center','Pizzitola Gymnasium','Meehan Auditorium','List Art Building','Robinson Hall',
  'Wellness Center & Residence Hall','Hemisphere Building','Norwood House','Peter Green House','Sharpe House','68½ Brown Street','70 Brown Street','Swearer Center','Penner Field House']);
// Four bays by four floors. `draw` paints one window; some are lit at night.
function wallArt(base,pattern,draw){
  const lit=[];
  const map=texture(512,512,(c,w,h)=>{
    c.fillStyle=base;c.fillRect(0,0,w,h);pattern(c,w,h);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){c.save();c.translate(i*128,j*128);draw(c,(i*7+j*5)%9<4?'#ffd48a':'#2b3f50',false);c.restore()}
  },true);
  const glow=texture(512,512,(c,w,h)=>{
    c.fillStyle='#000';c.fillRect(0,0,w,h);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)if((i*7+j*5)%9<4){c.save();c.translate(i*128,j*128);draw(c,'#fff',true);c.restore()}
  },true);
  map.anisotropy=4;
  const m=persistent('#ffffff',{map,vertexColors:true,emissive:'#ff9d45',emissiveMap:glow,emissiveIntensity:0});
  wallNight.push(m);return m;
}
// Panes, frame, sill and lintel. The tile's wall is grey enough for a tint and its trim stays light.
const sashArt=(x,y,w,h,trim,shutter)=>(c,glassColor,glow)=>{
  if(glow){c.fillStyle='#fff';c.fillRect(x,y,w,h);return}
  if(shutter){c.fillStyle=shutter;c.fillRect(x-17,y-2,13,h+4);c.fillRect(x+w+4,y-2,13,h+4)}
  c.fillStyle=trim;c.fillRect(x-5,y-7,w+10,h+13);c.fillRect(x-9,y+h+4,w+18,6);
  c.fillStyle=glassColor==='#ffd48a'?'#31475a':glassColor;c.fillRect(x,y,w,h);
  c.fillStyle='rgba(190,222,236,.16)';c.fillRect(x,y,w,h*.3);
  c.fillStyle=trim;c.fillRect(x,y+h/2-2,w,4);c.fillRect(x+w/2-1.5,y,3,h);
};
const bricks=(c,w,h)=>{
  const dy=h/52,dx=w/20;
  for(let j=0;j<52;j++)for(let i=-1;i<20;i++){
    const q=rnd();c.fillStyle=q<.5?'rgba(40,8,8,'+q*.26+')':'rgba(255,214,170,'+(q-.5)*.24+')';
    c.fillRect((i+j%2*.5)*dx+.6,j*dy+.6,dx-1.2,dy-1.2);
  }
};
const boards=(c,w,h)=>{c.fillStyle='rgba(20,20,40,.13)';for(let y=0;y<h;y+=9)c.fillRect(0,y,w,1.6)};
const brickWall=wallArt('#8c5b4f',bricks,sashArt(42,34,44,68,'#f4e6cf'));
const clapWall=wallArt('#d9d6cf',boards,sashArt(44,34,40,64,'#ffffff','#5b6a68'));
const officeWall=wallArt('#cfc9bd',(c,w,h)=>grain(c,w,h,5000,.07),(c,g,glow)=>{
  c.fillStyle=glow?'#fff':'#3a4c5c';c.fillRect(10,30,108,72);
  if(!glow){c.fillStyle='rgba(180,215,232,.2)';c.fillRect(10,30,108,22);c.fillStyle='#8d887e';for(const x of [44,80])c.fillRect(x,30,4,72);c.fillStyle='#b5ae9f';c.fillRect(0,110,128,6)}
});
const roofMat=persistent('#ffffff',{vertexColors:true,flatShading:true,side:T.DoubleSide});
const doorMat=persistent('#ffffff',{vertexColors:true,flatShading:true,side:T.DoubleSide});
const paints={
  h:['#f3ead2','#e8d9a8','#cfd8d2','#a9bccb','#b8c4a4','#e9cdb6','#f6f2e6','#8fa3ad','#c98f72','#d7c7b3','#b5584a','#7f8f86'],
  brick:['#ffffff','#f2dccb','#ffe6d8','#e2c9bb','#fff0e0'],office:['#fffaf0','#e9dfd2','#d9d3cb','#c9b8a4','#dfe5e8','#cfa58d'],
  slate:['#4e4549','#4b5157','#4a484b','#565056'],shingle:['#5a5250','#6b5d55','#4f5559','#7a6a5c','#585f5a'],flat:['#a9a49a','#b9b3a6','#9a9790']
};
let blockSeed=1;
const roll=(a=0,b=1)=>{blockSeed=blockSeed*48271%2147483647;return a+(b-a)*blockSeed/2147483647};
const from=list=>list[floor(roll(0,list.length))];
const wallTint=new T.Color(),roofTint=new T.Color(),plainU=.03;
function wallQuad(set,a,b,low,high,u0,u1,v0,v1,c){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;
  // Outlines run clockwise seen from above (x east, z south), so the outside is on the left.
  for(const [p,y,u,v] of [[a,low,u0,v0],[b,high,u1,v1],[b,low,u1,v0],[a,low,u0,v0],[a,high,u0,v1],[b,high,u1,v1]]){
    set.pos.push(p[0],y,p[1]);set.nor.push(nx,0,nz);set.uv.push(u,v);set.col.push(c.r,c.g,c.b);
  }
}
function roofFace(set,pts,c){
  for(let i=1;i<pts.length-1;i++)for(const p of [pts[0],pts[i],pts[i+1]]){set.pos.push(p[0],p[1],p[2]);set.col.push(c.r,c.g,c.b)}
}
// The smallest rectangle around an outline, along one of its walls.
function fitBox(p){
  let best=null;
  for(let i=0;i<p.length;i+=2){
    const j=(i+2)%p.length,dx=p[j]-p[i],dz=p[j+1]-p[i+1],l=hypot(dx,dz);if(l<2)continue;
    const cx=dx/l,cz=dz/l;let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;
    for(let k=0;k<p.length;k+=2){const u=p[k]*cx+p[k+1]*cz,v=-p[k]*cz+p[k+1]*cx;a=min(a,u);b=max(b,u);c=min(c,v);d=max(d,v)}
    const size=(b-a)*(d-c);
    if(!best||size<best.size)best={size,cx,cz,a,b,c,d};
  }
  return best;
}
// Move every wall inwards. Null if the outline is too narrow for it.
function inset(p,d){
  const n=p.length,out=[];
  for(let i=0;i<n;i+=2){
    const a=(i+n-2)%n,b=(i+2)%n;
    let dx=p[i]-p[a],dz=p[i+1]-p[a+1],ex=p[b]-p[i],ez=p[b+1]-p[i+1];const l=hypot(dx,dz)||1,m=hypot(ex,ez)||1;
    dx/=l;dz/=l;ex/=m;ez/=m;
    const k=1+dx*ex+dz*ez;if(k<.12)return null;
    out.push(p[i]-(dz+ez)/k*d,p[i+1]+(dx+ex)/k*d);
  }
  for(let i=0;i<n;i+=2){const b=(i+2)%n;if((out[b]-out[i])*(p[b]-p[i])+(out[b+1]-out[i+1])*(p[b+1]-p[i+1])<=.02)return null}
  return out;
}
const blocksByName=new Map();
// Points every few metres along streets and walks, by 24 m square, to find the wall that faces one.
const kerbs=new Map(), kerbKey=(x,z)=>floor(x/24)*4096+floor(z/24);
function markKerbs(){
  const put=(p,extra)=>{
    for(let i=0;i<p.length-2;i+=2){
      const l=hypot(p[i+2]-p[i],p[i+3]-p[i+1]),n=max(1,round(l/5));
      for(let j=0;j<n;j++){const x=lerp(p[i],p[i+2],j/n),z=lerp(p[i+1],p[i+3],j/n),k=kerbKey(x,z);if(!kerbs.has(k))kerbs.set(k,[]);kerbs.get(k).push(x,z,extra)}
    }
  };
  for(const r of roads)put(r.p,r.k==='v'?14:0);
  for(const w of walks)if(w.k!=='x'&&!w.through)put(w.p,2);
}
// A slab on a wall: `at` turns distances along and out from it into places.
function doorBox(set,at,u,v0,v1,half,y0,y1,color){
  doorTint.set(color);
  const f=(a,b,c,d)=>{for(const q of [a,c,b,a,d,c]){set.pos.push(...q);set.col.push(doorTint.r,doorTint.g,doorTint.b)}};
  const p=(s,v,y)=>{const [x,z]=at(u+s*half,v);return [x,y,z]};
  f(p(-1,v1,y0),p(1,v1,y0),p(1,v1,y1),p(-1,v1,y1));
  f(p(-1,v0,y0),p(-1,v1,y0),p(-1,v1,y1),p(-1,v0,y1));f(p(1,v1,y0),p(1,v0,y0),p(1,v0,y1),p(1,v1,y1));
  f(p(-1,v1,y1),p(1,v1,y1),p(1,v0,y1),p(-1,v0,y1));
}
const doorTint=new T.Color(),doorPaint=['#7c2f2b','#2f4a43','#2d3e57','#5b3a28','#1f2428','#8a5a2b','#3f5b3a'];
// The wall that faces a street or walk, and the middle of the bay where its door goes.
function doorSpot(p,bay,facing){
  let best=null,score=60;
  for(let i=0;i<p.length;i+=2){
    const j=(i+2)%p.length,dx=p[j]-p[i],dz=p[j+1]-p[i+1],l=hypot(dx,dz);if(l<bay*.9)continue;
    const n=max(1,round(l/bay)),t=(floor(n/2)+.5)/n,x=p[i]+dx*t,z=p[i+1]+dz*t,nx=dz/l,nz=-dx/l;if(facing&&!facing(nx,nz,l,x,z))continue;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const list=kerbs.get(kerbKey(x+a*24,z+b*24));if(!list)continue;
      for(let q=0;q<list.length;q+=3){
        const ex=list[q]-x,ez=list[q+1]-z,out=ex*nx+ez*nz;if(out<.6)continue;
        const d=hypot(ex,ez),s=d*(1.7-out/d)+list[q+2]-min(l,12)*.35;
        if(s<score){score=s;best={x,z,ux:dx/l,uz:dz/l,nx,nz,l,mid:l/2-l*t}}
      }
    }
  }
  return best;
}
function streetDoor(p,kind,bay,trim){
  const best=doorSpot(p,bay);if(!best)return;
  const {x,z,ux,uz,nx,nz}=best,at=(u,v)=>[x+ux*u+nx*v,z+uz*u+nz*v],set=surface(chunkAt(x,z),'door');
  const y=max(elevation(...at(0,.1)),elevation(...at(0,1)));
  if(kind==='h'){
    const step=roll(.18,.5),deep=roll()<.4?1.7:.9;
    doorBox(set,at,0,-.1,deep,deep>1?1.45:.95,y-.7,y+step,'#b3a797');doorBox(set,at,0,.02,.12,.83,y+step,y+step+2.55,trim);
    doorBox(set,at,0,.1,.16,.48,y+step,y+step+2.1,from(doorPaint));
    if(deep>1){for(const s of [-1,1])doorBox(set,at,s*1.24,1.4,1.55,.075,y+step,y+step+2.6,trim);doorBox(set,at,0,0,1.75,1.5,y+step+2.6,y+step+2.82,trim)}
    else doorBox(set,at,0,0,.4,1,y+step+2.5,y+step+2.66,trim);
  }else if(kind==='o'||kind==='p'){
    doorBox(set,at,0,.02,.14,1.75,y-.4,y+3,'#4a4b4d');for(const s of [-.8,.8])doorBox(set,at,s,.12,.17,.72,y+.08,y+2.72,'#7fa0ad');
    doorBox(set,at,0,0,1.7,2.1,y+3,y+3.2,'#5b5a58');
  }else{
    doorBox(set,at,0,-.1,1.7,1.9,y-.7,y+.18,'#b9ad9c');doorBox(set,at,0,-.1,1.15,1.6,y,y+.36,'#c4b8a6');
    doorBox(set,at,0,.02,.22,1.28,y+.36,y+3.35,'#ddceb4');doorBox(set,at,0,.2,.27,.85,y+.36,y+2.75,from(doorPaint));
    doorBox(set,at,0,0,.5,1.5,y+3.35,y+3.6,'#d2c2a7');
  }
}
// These two models keep their original polygons for the printed map.
const surveyedHalls=new Set(['Perry and Marty Granoff Center for the Creative Arts','Engineering Research Center']);
function raiseBlock(block,index){
  if(block[0]==='t')return; // A terrace: open ground.
  // On the map the monument on Prospect Terrace is a building too. See rogerWilliams in skyline.js.
  if(!block[3]&&block[2][0]===-2985&&block[2][1]===-4317)return;
  if(block[3]==='Power Street Parking Structure'){powerGarage();return} // Its roof is a parking lot: see southSide.js.
  // The porch of Dyer House is drawn with the house: see southSide.js.
  if(block[0]==='r'&&block[2][0]===5354&&block[2][1]===3638)return;
  const list=pairsOf(unpack(block[2])),marks=openMarks(list,block[3]||'');buildBlock(block,index);if(marks)openPassages(list,block[3]||'',marks);
}
function shelterSpot(packed){
  const p=unpack(packed);let x=0,z=0,area=0;for(let i=0,n=p.length;i<n;i+=2){const j=(i+2)%n;x+=p[i]*2/n;z+=p[i+1]*2/n;area+=(p[i]*p[j+1]-p[j]*p[i+1])/2}
  return x<-630&&x>-735&&z>10&&z<105&&abs(area)<60;
}
// Panes on three sides under a thin roof with posts at the corners.
function glassShelter(p,ground,top,set){
  const {a,b,c,d,cx,cz}=fitBox(p),at=(u,v)=>[u*cx-v*cz,u*cz+v*cx],long=b-a>d-c,iron_='#3b4146',e=.12;
  const post=(u,v)=>prism(set,oblong(at,u-.06,u+.06,v-.06,v+.06),ground-.2,top,iron_,false),pane=(u0,v0,u1,v1)=>prism(set,oblong(at,u0,u1,v0,v1),ground+.35,top-.5,'#a9c3cc');
  for(const u of [a+e,b-e])for(const v of [c+e,d-e])post(u,v);
  if(long){pane(a+.2,d-.16,b-.2,d-.1);for(const u of [a+.1,b-.16])pane(u,c+(d-c)*.35,u+.06,d-.2);prism(set,oblong(at,a+.8,b-.8,d-.75,d-.35),ground+.42,ground+.5,'#a8653f')}
  else{pane(b-.16,c+.2,b-.1,d-.2);for(const v of [c+.1,d-.16])pane(a+(b-a)*.35,v,b-.2,v+.06);prism(set,oblong(at,b-.75,b-.35,c+.8,d-.8),ground+.42,ground+.5,'#a8653f')}
  prism(set,oblong(at,a-.15,b+.15,c-.15,d+.15),top-.16,top+.06,'#5f676c');
}
function buildBlock([kind,h10,packed,name,holePack],index){
  if(surveyedHalls.has(name)&&sites[name]){reopenWall(blocksByName.get(name));return}
  blockSeed=index*7919%2147483646+1;roll();
  const look=skylineLooks.get(name); // Landmarks: see skyline.js.
  if(look)h10=look.h*10;
  // The small buildings in Kennedy Plaza and by the river are shelters for those waiting for a bus.
  const shelter=!name&&kind==='h'&&shelterSpot(packed);if(shelter){kind='r';h10=31}
  const own=unpack(packed),p=look?.plan?.(own)??own,holes=(holePack||[]).map(unpack),n=p.length;
  let l=Infinity,r=-Infinity,t=Infinity,s=-Infinity,low=Infinity,cx=0,cz=0,area=0;
  for(let i=0;i<n;i+=2){
    const x=p[i],z=p[i+1],j=(i+2)%n;l=min(l,x);r=max(r,x);t=min(t,z);s=max(s,z);low=min(low,elevation(x,z));cx+=x;cz+=z;area+=x*p[j+1]-p[j]*z;
  }
  cx/=n/2;cz/=n/2;area=abs(area)/2;
  // The survey gives most houses no height, and so all of them the same. Half of the small ones have two floors, not three.
  // The smallest are garages and sheds.
  if(kind==='h'&&h10===80&&!name&&area<170&&!passages.some(p=>!p.name&&hypot(p.x-cx,p.z-cz)<14)){if(area<34)h10=29;else if(index*7919%100<55)h10=59}
  // A plan of its own leaves the building standing where its outline on the map does.
  if(p!==own){cx=cz=0;for(let i=0;i<own.length;i+=2){cx+=own[i]*2/own.length;cz+=own[i+1]*2/own.length}}
  const ground=elevation(cx,cz),h=h10/10,top=ground+h;
  const wall={x:(l+r)/2,z:(t+s)/2,w:r-l,d:s-t,l,r,n:t,s,h,base:ground,poly:p,map:true,name:name||''};
  barriers.push(wall);addWall(wall);footprints.push(wall);if(name)blocksByName.set(name,wall);
  if(kind==='r')wall.h=.01;
  if(look?.bare)return; // Drawn whole elsewhere.
  const plan=name?hallLooks.get(name):unnamedLook(p,wall,kind); // Buildings with names: see halls.js. Houses the register describes: houses.js.
  if(plan)return raiseHall(plan,p,holes,wall,name,packed);
  const facing=look?look.wall:kind==='h'||kind==='g'?(area>240&&roll()<.45?'brick':'clap'):kind==='o'||kind==='p'?(roll()<.42?'brick':'office'):kind==='s'&&roll()<.35?'office':'brick';
  const chunk=chunkAt(cx,cz),set=surface(chunk,facing),roofs=surface(chunk,'roof');
  wallTint.set(from(facing==='clap'?paints.h:paints[facing==='brick'?'brick':'office'])).multiplyScalar(roll(.9,1.05));
  if(look)wallTint.set(look.tint);
  const bay=kind==='h'?2.7:kind==='u'?3.3:3.1,floors=max(1,round(h/(kind==='h'?2.95:3.5)));
  const edge=(q,flip)=>{
    for(let i=0;i<q.length;i+=2){
      const j=(i+2)%q.length,a=flip?[q[j],q[j+1]]:[q[i],q[i+1]],b=flip?[q[i],q[i+1]]:[q[j],q[j+1]];
      if(look?.skin&&!look.only(a,b)){hallWall(hallSurface(cx,cz),a,b,low-.5,top,look.tint,wallKinds[look.skin],look.win&&hypot(b[0]-a[0],b[1]-a[1])>4?look.win:null,ground);continue}
      if(look?.only&&!look.only(a,b)){roofFace(roofs,[[a[0],low-.5,a[1]],[b[0],low-.5,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]],wallTint);continue}
      const len=hypot(b[0]-a[0],b[1]-a[1]);
      const bays=round(len/bay),shift=floor(roll(0,4))/4;
      wallQuad(set,a,b,low-.5,top,bays?shift:plainU,bays?shift+bays/4:plainU+.01,(low-.5-ground)/h*floors/4,floors/4,wallTint);
    }
  };
  if(kind!=='r'){edge(p);holes.forEach(q=>edge(q,true))}
  if(area>34&&kind!=='r'&&kind!=='g'&&!ownEntrance.has(name)&&!campusData.shops.some(s=>s[2]>1900&&s[2]<2900&&s[2]/10>l-14&&s[2]/10<r+14&&s[3]/10>wall.n-14&&s[3]/10<wall.s+14))
    streetDoor(p,kind==='s'?'u':kind,bay,facing==='clap'?'#f3ecdc':'#e6dac3');
  // ---------- Roof
  const pitched=!look?.flat&&(kind==='h'||kind==='g'||kind==='c'||kind==='a'&&area<420),box=pitched&&!holes.length?fitBox(p):null;
  roofTint.set(from(kind==='h'||kind==='g'?paints.shingle:kind==='u'||kind==='c'||kind==='a'?paints.slate:paints.flat));
  if(look)roofTint.set('#a9a49a');
  if(box&&area/box.size>.7){
    let {a,b,c,d,cx:ux,cz:uz}=box;
    if(b-a<d-c){[a,b,c,d]=[c,d,-b,-a];[ux,uz]=[-uz,ux]}
    const o=.4,half=(d-c)/2,rise=min(kind==='c'?half*1.1:half*.78,kind==='c'?9:4.2),mid=(c+d)/2,hipped=roll()<.3?half*.85:0;
    const at=(u,v,y)=>[u*ux-v*uz,y,u*uz+v*ux],e=top-rise*o/half;
    const A=at(a-o,c-o,e),B=at(b+o,c-o,e),C=at(b+o,d+o,e),D=at(a-o,d+o,e),M=at(a-(hipped?-hipped:o),mid,top+rise),N=at(b+(hipped?-hipped:o),mid,top+rise);
    roofFace(roofs,[A,B,N,M],roofTint);roofFace(roofs,[C,D,M,N],roofTint);
    if(hipped){roofFace(roofs,[B,C,N],roofTint);roofFace(roofs,[D,A,M],roofTint)}
    else for(const u of [a,b]){
      const q=[at(u,c,top),at(u,d,top),at(u,mid,top+rise)],out=u===a?-1:1;
      for(const v of q){set.pos.push(...v);set.nor.push(ux*out,0,uz*out);set.uv.push(plainU,.02);set.col.push(wallTint.r,wallTint.g,wallTint.b)}
      // The wall materials show one side only: give the gable both windings.
      for(const v of [q[1],q[0],q[2]]){set.pos.push(...v);set.nor.push(ux*out,0,uz*out);set.uv.push(plainU,.02);set.col.push(wallTint.r,wallTint.g,wallTint.b)}
    }
    if(kind==='h'&&area>60){
      // A brick chimney by the ridge.
      const q=at(lerp(a,b,roll(.2,.8)),mid+half*.25,0),w=.42;roofTint.set('#8d4334');
      const y0=top+rise*.4,y1=top+rise+1,k=[[-w,-w],[w,-w],[w,w],[-w,w]].map(([x,z])=>[q[0]+x,q[2]+z]);
      k.forEach(([x,z],i)=>{const [X,Z]=k[(i+1)%4];roofFace(roofs,[[x,y0,z],[X,y0,Z],[X,y1,Z],[x,y1,z]],roofTint)});
      roofFace(roofs,k.map(([x,z])=>[x,y1,z]),roofTint);
    }
    wall.h=h+rise*.5;
    // Record both pitches for a bear moving along the actual roof.
    const along=(b+a)*.5;
    wall.roof={x:along*ux-mid*uz-wall.x,z:along*uz+mid*ux-wall.z,ux,uz,half,span:(b-a)*.5,hipped,h,rise};
    return;
  }
  const slope=!look?.flat&&(kind==='u'&&h<22||kind==='a'||kind==='h'||kind==='c'),ring=slope&&!holes.length?inset(p,kind==='u'?3.1:2)??inset(p,1.1):null;
  let cap=p,y=top;
  if(ring){
    y=top+(kind==='u'?2.3:1.5);
    for(let i=0;i<n;i+=2){const j=(i+2)%n;roofFace(roofs,[[p[i],top,p[i+1]],[p[j],top,p[j+1]],[ring[j],y,ring[j+1]],[ring[i],y,ring[i+1]]],roofTint)}
    cap=ring;
  }else if(kind!=='r'){
    // A parapet with a pale coping.
    wallTint.set('#d9cdb8');const rim=inset(p,.35);
    if(rim)for(let i=0;i<n;i+=2){const j=(i+2)%n;
      roofFace(roofs,[[p[i],top+.02,p[i+1]],[p[j],top+.02,p[j+1]],[rim[j],top+.02,rim[j+1]],[rim[i],top+.02,rim[i+1]]],wallTint);
    }
    y=top-.25;
    if(area>500&&!look?.noPlant){
      // Plant room.
      const w=clamp(sqrt(area)*.16,2,7);roofTint.multiplyScalar(.86);
      if(insidePolygon(p,cx-w,cz-w)&&insidePolygon(p,cx+w,cz+w)&&insidePolygon(p,cx+w,cz-w)&&insidePolygon(p,cx-w,cz+w)){
        const k=[[-w,-w],[w,-w],[w,w],[-w,w]].map(([x,z])=>[cx+x,cz+z]);
        k.forEach(([x,z],i)=>{const [X,Z]=k[(i+1)%4];roofFace(roofs,[[x,y,z],[X,y,Z],[X,y+2.6,Z],[x,y+2.6,z]],roofTint)});
        roofFace(roofs,k.map(([x,z])=>[x,y+2.6,z]),roofTint);
      }
      roofTint.multiplyScalar(1/.86);
    }
  }
  triangles(cap,holes,f=>roofFace(roofs,f.map(([x,z])=>[x,y,z]),roofTint));
  if(shelter)glassShelter(p,ground,y,roofs);
  else if(kind==='r')for(const i of [0,floor(n/4)*2]){
    const x=lerp(p[i],cx,.1),z=lerp(p[i+1],cz,.1),w=.12;wallTint.set('#8a8780');
    const k=[[-w,-w],[w,-w],[w,w],[-w,w]].map(([a,b])=>[x+a,z+b]);
    k.forEach(([a,b],q)=>{const [A,B]=k[(q+1)%4];roofFace(roofs,[[a,ground,b],[A,ground,B],[A,y,B],[a,y,b]],wallTint)});
  }
}
// Beyond the edge of the map the ground runs on and simple blocks stand on it, for the view: towers over downtown in
// the west, houses elsewhere. Bruno can't get there.
function raiseOutskirts(){
  blockSeed=1764;
  const rim=[],step=40;
  for(let x=mapWest;x<mapEast;x+=step)rim.push([x,mapNorth,0,-1]);for(let z=mapNorth;z<mapSouth;z+=step)rim.push([mapEast,z,1,0]);
  for(let x=mapEast;x>mapWest;x-=step)rim.push([x,mapSouth,0,1]);for(let z=mapSouth;z>mapNorth;z-=step)rim.push([mapWest,z,-1,0]);
  const n=rim.length,out=rim.map(([x,z,a,b],i)=>{const [,,c,d]=rim[(i+n-1)%n],k=a!==c||b!==d;return [x+(a+(k?c:0))*outland,z+(b+(k?d:0))*outland]});
  rim.forEach(([x,z],i)=>{
    const [X,Z]=rim[(i+1)%n],[u,v]=out[i],[U,V]=out[(i+1)%n],set=surface(chunkAt(clamp((x+X)/2,mapWest+1,mapEast-1),clamp((z+Z)/2,mapNorth+1,mapSouth-1)),'land');
    const put=(a,b)=>{set.index.push(set.pos.length/3);set.pos.push(a,beyond(a,b),b);set.nor.push(0,1,0);set.uv.push(a/9,-b/9);set.col.push(paved(a,b),0,0)};
    const quad=[x,z,u,v,U,V,X,Z],L=min(x,u,U,X),R=max(x,u,U,X),N=min(z,v,V,Z),S=max(z,v,V,Z);
    for(const t of dryParts)if(t.l<R&&t.r>L&&t.n<S&&t.s>N){
      let q=quad;const p=t.p,turn=(p[2]-p[0])*(p[5]-p[1])-(p[4]-p[0])*(p[3]-p[1])>0?1:-1;
      for(let j=0;j<6&&q.length>5;j+=2){
        const k=(j+2)%6,ex=(p[k]-p[j])*turn,ez=(p[k+1]-p[j+1])*turn;q=clipBy(q,ez,-ex,ez*p[j]-ex*p[j+1]);
      }
      fan(q,put);
    }
  });
  for(let i=0;i<620;i++){
    const [x0,z0,a,b]=rim[floor(roll(0,n))],west=a<0||x0<-380&&b,far=roll(14,west?420:300),x=x0+a*far+(b?roll(-20,20):0),z=z0+b*far+(a?roll(-20,20):0);
    if(insidePolygon(riverOutline,x,z)||[[-22,-22],[22,-22],[-22,22],[22,22]].some(([u,v])=>insidePolygon(riverOutline,x+u,z+v)))continue;
    const tall=west&&roll()<.3,h=tall?roll(24,78):west?roll(9,20):roll(6.5,10),w=(west?roll(16,30):roll(9,15))/2,d=(west?roll(14,28):roll(8,13))/2,y=beyond(x,z);
    if(footprints.some(f=>x+w>f.l&&x-w<f.r&&z+d>f.n&&z-d<f.s))continue; // Some buildings of the map reach over its edge.
    const facing=west?roll()<.5?'office':'brick':roll()<.7?'clap':'brick',chunk=chunkAt(clamp(x,mapWest+1,mapEast-1),clamp(z,mapNorth+1,mapSouth-1)),set=surface(chunk,facing),roofs=surface(chunk,'roof');
    wallTint.set(from(facing==='clap'?paints.h:paints[facing]));roofTint.set(from(west?paints.flat:paints.shingle));
    const q=[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]],floors=max(1,round(h/3.3));
    q.forEach((p,j)=>{const e=q[(j+1)%4],bays=round(hypot(e[0]-p[0],e[1]-p[1])/3);wallQuad(set,p,e,y-3,y+h,0,bays/4,-3/h*floors/4,floors/4,wallTint)});
    if(west)roofFace(roofs,q.map(([a,b])=>[a,y+h,b]),roofTint);
    else{const m=[x-w,y+h+3,z],k=[x+w,y+h+3,z],[A,B,C,D]=q.map(([a,b])=>[a,y+h,b]);roofFace(roofs,[A,B,k,m],roofTint);roofFace(roofs,[C,D,m,k],roofTint);roofFace(roofs,[B,C,k],wallTint);roofFace(roofs,[D,A,m],wallTint)}
  }
}
// Iron railings: one see-through strip.
const fenceMat=persistent('#ffffff',{alphaTest:.45,side:T.DoubleSide,map:texture(128,128,(c,w,h)=>{
  c.fillStyle='#33383b';c.fillRect(0,12,w,7);c.fillRect(0,h-24,w,7);
  for(let i=0;i<8;i++){c.fillRect(i*16+5,4,5,h-4);c.beginPath();c.moveTo(i*16+2,9);c.lineTo(i*16+7.5,0);c.lineTo(i*16+13,9);c.fill()}
  c.fillRect(0,2,9,h);
},true)});
fenceMat.map.wrapT=T.ClampToEdgeWrapping;
// Garden walls, fences and hedges.
function raiseLines(){
  for(const [k,packed,h10] of [...campusData.lines,...prospectFence]){
    // The game's own Van Wickle Gates stand where the map has low walls; those would close the side arches.
    if(k==='w'&&unpack(packed).every((v,i)=>i&1?abs(v-gateZ)<13:abs(v-gateX)<4)||libraryGround(unpack(packed))||[...watermanPlaza.ways,...goneLines].includes(wayKey(k,unpack(packed)))||k==='w'&&byBrookWall(unpack(packed)))continue; // The libraries' terraces have walls of their own, and so have the halls on Brook Street.
    const p=doorGates(unpack(packed)),h=h10/10||{w:1.3,r:1,f:1.25,h:1.3}[k],t={w:.36,r:.4,f:.07,h:.9}[k];
    roofTint.set({w:'#a78f7c',r:'#a39a8d',f:'#3c4246',h:'#5d8740'}[k]);
    for(let i=0;i<p.length-2;i+=2){
      const x=p[i],z=p[i+1],X=p[i+2],Z=p[i+3],l=hypot(X-x,Z-z);if(!(l>=.3))continue;
      const t0=t,nx=(Z-z)/l*t/2,nz=-(X-x)/l*t/2,steps=max(1,Math.ceil(l/groundCell)),roofs=surface(chunkAt((x+X)/2,(z+Z)/2),'roof');
      for(let j=0;j<steps;j++){
        const a=[lerp(x,X,j/steps),lerp(z,Z,j/steps)],b=[lerp(x,X,(j+1)/steps),lerp(z,Z,(j+1)/steps)],ga=elevation(...a),gb=elevation(...b);
        const c=[[a[0]+nx,a[1]+nz,ga],[b[0]+nx,b[1]+nz,gb],[b[0]-nx,b[1]-nz,gb],[a[0]-nx,a[1]-nz,ga]];
        if(k==='f'){
          const set=surface(chunkAt(a[0],a[1]),'fence'),u=l*j/steps/2,U=l*(j+1)/steps/2;
          for(const [q,g,s,t] of [[a,ga,u,0],[b,gb,U,0],[b,gb,U,1],[a,ga,u,0],[b,gb,U,1],[a,ga,u,1]]){set.pos.push(q[0],g+t*h,q[1]);set.nor.push(nx*2/t0,.4,nz*2/t0);set.uv.push(s,t)}
          continue;
        }
        if(k==='h')clippedHedge(roofs,a,b,h,t0/2);else gardenWall(a,b,h,t0/2,roofs.trim); // See grounds.js.
      }
      const e=[x+nx,z+nz,X+nx,Z+nz,X-nx,Z-nz,x-nx,z-nz],xs=[e[0],e[2],e[4],e[6]],zs=[e[1],e[3],e[5],e[7]];
      const wall={x:(x+X)/2,z:(z+Z)/2,l:min(...xs),r:max(...xs),n:min(...zs),s:max(...zs),h,base:elevation((x+X)/2,(z+Z)/2),poly:new Float32Array(e)};
      wall.w=wall.r-wall.l;wall.d=wall.s-wall.n;barriers.push(wall);addWall(wall);
    }
  }
}
