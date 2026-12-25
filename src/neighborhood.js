// Entrances, shopfronts, signs and street furniture on the buildings and streets of the map.
// All small lettering shares a few large canvases, so a whole street of signs draws in one call.
const sheets=[],sheetSize=2048;
// Draw on the next free w × h pixels of a sheet. The result is a plane that shows them, for as many meshes as needed.
function sheetFace(w,h,draw){
  let s=sheets.at(-1);
  if(s&&s.x+w>sheetSize){s.x=0;s.y+=s.row;s.row=0}
  if(!s||s.y+h>sheetSize){
    let ctx;const map=texture(sheetSize,sheetSize,c=>{ctx=c});
    sheets.push(s={x:0,y:0,row:0,ctx,mat:persistent('#ffffff',{map})});
  }
  const {ctx:c,x,y}=s;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);draw(c,w,h);c.restore();
  s.x+=w;s.row=max(s.row,h);
  const geo=new T.PlaneGeometry(),uv=geo.attributes.uv,e=1.5;
  for(let i=0;i<4;i++)uv.setXY(i,(x+(i%2?w-e:e))/sheetSize,1-(y+(i<2?e:h-e))/sheetSize);
  return {geo,mat:s.mat};
}
function sheetPlane(g,{geo,mat},x,y,z,w,h){const m=mesh(g,geo,mat,x,y,z,w,h);m.castShadow=false;return m}
// Words centred on a coloured board, as large as fits.
const letter=(text,ink,paper,font='Georgia,serif',size=44,style='bold')=>(c,w,h)=>{
  c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font=style+' '+size+'px '+font;const k=min(1,w*.9/c.measureText(text).width);
  c.font=style+' '+size*k+'px '+font;c.fillText(text,w/2,h/2+2);
};
// ---------- Finding walls and streets
// Straight pieces of the streets around a place: [x, z, X, Z, half width, street].
function streetsNear(x,z,reach){
  const out=[];
  for(const r of roads){
    if(r.k==='v'||r.k==='u')continue;const p=r.p;
    for(let i=0;i<p.length-2;i+=2)
      if(max(p[i],p[i+2])>x-reach&&min(p[i],p[i+2])<x+reach&&max(p[i+1],p[i+3])>z-reach&&min(p[i+1],p[i+3])<z+reach)out.push([p[i],p[i+1],p[i+2],p[i+3],r.w/2,r]);
  }
  return out;
}
function segmentGap(x,z,[a,b,c,d,w=0]){
  const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
  return hypot(a+dx*t-x,b+dz*t-z)-w;
}
const gapTo=(x,z,list)=>list.reduce((m,s)=>min(m,segmentGap(x,z,s)),Infinity);
// The piece of a building's wall that best serves a door or shop at x,z: close to it and open to a street.
// `n` points out of the wall and `t` is how far along it the place lies.
function wallFront(x,z,reach,only,street=1.6){
  const near=street?streetsNear(x,z,reach+24):[],walls=[...wallsIn(x-reach,x+reach,z-reach,z+reach)].filter(b=>b.map&&(!only||b===only));let best=null;
  for(const b of walls){
    const p=b.poly;
    for(let i=0;i<p.length;i+=2){
      const j=(i+2)%p.length,l=hypot(p[j]-p[i],p[j+1]-p[i+1]);if(l<2.4)continue;
      const ux=(p[j]-p[i])/l,uz=(p[j+1]-p[i+1])/l,nx=uz,nz=-ux,t=clamp((x-p[i])*ux+(z-p[i+1])*uz,0,l),X=p[i]+ux*t,Z=p[i+1]+uz*t,d=hypot(X-x,Z-z);
      if(d>reach||walls.some(o=>o!==b&&insidePolygon(o.poly,X+nx*1.6,Z+nz*1.6)))continue;
      const score=d+(near.length?max(0,gapTo(X+nx,Z+nz,near)-2)*street:0);
      if(!best||score<best.score)best={score,wall:b,i,l,ux,uz,nx,nz,t,x:p[i],z:p[i+1],gap:near.length?gapTo(X,Z,near):99};
    }
  }
  return best;
}
// Room that trees, lamps and benches from the map must leave free: [x, z, radius].
const kept=[];
function keptFree(x,z,r=.5){
  for(const k of kept){const a=k[0]-x,b=k[1]-z,l=k[2]+r;if(a<l&&a>-l&&a*a+b*b<l*l)return true}
  return false;
}

// ---------- Entrances
// A solid piece of a doorway on a wall that doesn't run along the compass.
function solidTurned(o){
  o.updateWorldMatrix(true,false);
  const e=o.matrixWorld.elements,q=abs(e[0]*e[2]);
  if(q<.02*(e[0]*e[0]+e[2]*e[2]))return blockMesh(o);
  const at=(a,b)=>[e[12]+e[0]*a+e[8]*b,e[14]+e[2]*a+e[10]*b];
  return solidPoly(new Float32Array([...at(-.5,-.5),...at(.5,-.5),...at(.5,.5),...at(-.5,.5)]),e[13]+e[5]/2);
}
// Names of entrances, with the plain words under them. The walks of the map show where the doors are.
const entrances=[
  ['Pembroke Hall','Pembroke Campus',0,'Pembroke Hall',1],['Alumnae Hall','Pembroke Campus',0,'Alumnae Hall',1],['Andrews Commons','Pembroke Campus',0,'Andrews Commons',1],['Metcalf Hall','Pembroke Campus',0,'Metcalf Hall',1],['Andrews Hall','Pembroke Campus'],
  ['Barus & Holley','Physics and Engineering',1,'Barus & Holley',1],['Watson Center for Information Technology','Computer Science',1,'Watson CIT',1],
  ['Watson Institute for International Studies','International and Public Affairs',1,'Watson',1],['Page-Robinson Hall','Mail · Global Brown Center',1,'Page-Robinson',1],
  ['Olney House','Wriston Quad'],['Sears House','Wriston Quad'],['Diman House','Wriston Quad'],['Buxton House','Wriston Quad'],['Andrews House','Brown Street',0,'Andrews House',1],
  ['Friedman Hall','Simmons Quad'],['Metcalf Research Building','Thayer Street',0,'Metcalf Research'],['MacMillan Hall','Thayer Street',1,'MacMillan Hall',1],['Faculty Club','Magee Street',0,'Faculty Club',1],['Maddock Alumni Center','Brown Street',0,'Maddock Center',1],
  ['Olney-Margolies Athletic Center','Brown Athletics',1,'Olney-Margolies'],['Pizzitola Gymnasium','Brown Athletics',1,'Pizzitola'],['Meehan Auditorium','Brown Athletics',1],
  ['List Art Building','College Street',1,'List Art'],['Robinson Hall','Waterman Street']];
// The name board stands beside the way in, where it is clear of walks.
function nameBoard(x,z,f,half,short,line){
  for(const [side,out] of [[1,3.4],[-1,3.4],[1,5],[-1,5],[1,7],[-1,7],[1,9],[-1,9]].flatMap(([s,o])=>[[s*(half+2.6),o],[s*(half+4.6),o]])){
    const X=x+f.nx*out+f.ux*side,Z=z+f.nz*out+f.uz*side;
    if(isBlocked(X,Z,1.9)||onWay(X,Z,1.1))continue;
    placard(X,Z,atan2(f.nx,f.nz),short,line);kept.push([X+f.nx,Z+f.nz,2.4]);return;
  }
}
// Boards of student centers, set by hand where their front yards leave room. The BCSC has one to each of its streets, raised
// to look over the fence. The one on Brown Street bears the name of the house, as the real one does.
const streetBoards=[[18.3,-116.6,PI/2,'Partridge Hall','Brown Center for Students of Color',.6],[11.7,-102.95,0,'BCSC','Brown Center for Students of Color',.6],[4.8,168.7,0,'Sarah Doyle Center','For Women and Gender'],
  [-9.4,168.9,0,'LGBTQ Center','Stonewall House'],[141,-180,PI,'Churchill House','Rites and Reason Theatre']];
function hallDoors(){
  for(const [x,z,a,title,line,up] of streetBoards){placard(x,z,a,title,line,up);kept.push([x+sin(a),z+cos(a),2.4])}
  for(const [name,line,modernStyle,short=name,own] of entrances){
    const b=blocksByName.get(name);if(!b)continue;
    // The model has its own doors here; only the name board is missing.
    if(own){const d=hallPlans.get(name).porch;nameBoard(d.x,d.z,d,2,short,line);continue}
    // Walks that end at this building.
    const ends=[];
    for(const w of walks){
      if(!'fs'.includes(w.k))continue;const p=w.p,n=p.length;
      for(const [x,z] of [[p[0],p[1]],[p[n-2],p[n-1]]]){
        if(!touching(b,x,z,2.6))continue;
        const f=wallFront(x,z,6,b,0);
        if(f&&f.l>3.4&&!ends.some(o=>hypot(o.X-x,o.Z-z)<9))ends.push({...f,X:x,Z:z,size:f.l});
      }
    }
    if(!ends.length){const f=wallFront(b.x,b.z,60,b);if(f){f.t=f.l/2;ends.push(f)}}
    ends.sort((a,b)=>b.size-a.size);
    ends.slice(0,3).forEach((f,i)=>{
      const half=modernStyle&&!i?4.5:2.3,t=clamp(f.t,min(half,f.l/2),max(f.l-half,f.l/2)),x=f.x+f.ux*t,z=f.z+f.uz*t,a=atan2(f.nx,f.nz);
      const base=max(elevation(x+f.nx*2.4,z+f.nz*2.4),elevation(x,z)-.6);
      if(modernStyle&&!i&&f.l>8.5)modernDoors(x+f.nx*.1,z+f.nz*.1,a,short.toUpperCase()).userData.base=base;
      else{
        const g=group(campus,x,0,z,a),hall=hallPlans.get(name);g.userData.base=base;
        // Stone and Gothic halls have an arch instead of the white porch.
        if(hall?.door?.kind==='arch'){const y=max(elevation(x,z),elevation(x+f.nx,z+f.nz));openDoor(hall,{x,z,ux:f.ux,uz:f.uz,nx:f.nx,nz:f.nz,y,floor:clamp(hall.floor,y+.15,y+1.5)});markDoor(g,hall.door.w||3.4,2.2)}
        else entry(g,.02,1.05,2);
      }
      kept.push([x+f.nx*3,z+f.nz*3,3.4]);
      if(i)return;
      nameBoard(x,z,f,half,short,line);
    });
  }
}
// Whether a walk or street passes within `r` of a point.
function onWay(x,z,r){
  if(!onWay.list||hypot(onWay.x-x,onWay.z-z)>30){
    onWay.x=x;onWay.z=z;onWay.list=[];
    for(const {p,w} of [...walks,...roads])for(let i=0;i<p.length-2;i+=2)
      if(max(p[i],p[i+2])>x-46&&min(p[i],p[i+2])<x+46&&max(p[i+1],p[i+3])>z-46&&min(p[i+1],p[i+3])<z+46)onWay.list.push([p[i],p[i+1],p[i+2],p[i+3],w/2]);
  }
  return onWay.list.some(s=>segmentGap(x,z,s)<r);
}

// ---------- Shops
// The points of a line that lie in an area, with one more at either end.
const slicePart=(p,within)=>{const o=[];for(let i=0;i<p.length;i+=2)if([-2,0,2].some(k=>i+k>=0&&i+k<p.length&&within(p[i+k],p[i+k+1])))o.push(p[i],p[i+1]);return o};
const cameraAwnings=[];
const shopColors=[['#7e1f22','#fff1d2'],['#1f4a3d','#fbecc8'],['#27456b','#fff4de'],['#efe0bf','#5a2a1f'],['#33302f','#ffdc9a'],['#b4532a','#fff3da'],['#3f6b6b','#fff4de'],['#e7b045','#3d2a20'],['#5b3a5e','#fdeed3'],['#f4ead6','#234a57']];
const shopFonts=[['Georgia,serif','bold'],['Arial,sans-serif','bold'],['"Trebuchet MS",Arial,sans-serif','bold'],['Georgia,serif','italic bold'],['"Avenir Next Condensed","Arial Narrow",Arial,sans-serif','bold']];
// The colours of the shops that are known by them: board, letters and awning (none for no awning). The rest get any.
const shopLiveries={'Shake Shack':['#23282a','#f6f4ea',null],Chipotle:['#6b2a1f','#f4e6cf',null],'CVS Pharmacy':['#f7f3ea','#c8202b','#c8202b'],Chase:['#f7f3ea','#1c5fa8','#1c5fa8'],'Bank of America':['#f7f3ea','#1f3f7a','#b3202c'],
  'Ben & Jerry’s':['#2f7fc0','#fffbe8','#f6e3a0'],'Urban Outfitters':['#2b2d2e','#f4efe2',null],'FedEx Office':['#4b2f83','#ffffff',null],Supercuts:['#2b2d2e','#f4efe2',null],Andreas:['#24507e','#f7f3ea','#24507e'],'Kabob and Curry':['#8a1f24','#f3cf7a','#8a1f24'],
  'East Side Pockets':['#2f6b45','#fff6dc','#2f6b45'],'Warby Parker':['#f7f3ea','#2a6fb0',null],'bb.q Chicken':['#a81e22','#fff6e4',null],'Baja’s Tex Mex':['#d9762b','#fff6dc','#2f7a5a'],'Baja’s Taqueria':['#d9762b','#fff6dc','#2f7a5a'],
  'Mighty Mike’s Pizza':['#a3262a','#fff6dc','#2f6b45'],'CHINATown on Thayer':['#a81e22','#f3cf7a','#a81e22'],'Berk’s · Shanghai':['#2b2d2e','#f3cf7a','#a81e22'],'Flatbread Company':['#5b3a28','#f3dfb0',null],Pokeworks:['#2b8c94','#fffbe8',null],
  'Metro Mart':['#2f6b45','#fff6dc','#2f6b45'],'Meeting Street Cafe':['#234a57','#f6e6c2','#234a57'],'La Crêperie':['#7e1f22','#fff1d2','#7e1f22'],'Mala Noodles':['#2b2d2e','#e8573c',null],'Den Den Korean Fried Chicken':['#2b2d2e','#f0b63c',null]};
// These two closed in the summer of 2026, says WJAR. Their windows are to let.
const closedShops=/^(Aroma Joe|Spectrum India)/;
const plainFront=/library|theatre|funeral|tobacco|alcohol|wine/;
function shopfronts(){
  blockSeed=1887;
  // Thayer Street is paved from its kerbs to the shops, with no grass between.
  for(const r of roads)if(r.name==='Thayer Street'){const p=slicePart(r.p,(x,z)=>z>-460&&z<-100);if(p.length>2)ribbon(p,r.w+8.4,'street','#cdbd9f',.022)}
  const fronts=new Map(),add=(name,kind,x,z,only)=>{
    const f=wallFront(x,z,22,only);if(!f||f.gap>17)return;
    const key=f.wall.poly[f.i]+','+f.wall.poly[f.i+1];if(!fronts.has(key))fronts.set(key,{...f,shops:[]});
    fronts.get(key).shops.push({name:name.replace(/\s*;\s*/g,' · ').replace(/’/g,'’'),kind,t:f.t});
  };
  for(const [name,kind,x,z] of campusData.shops)
    if(!plainFront.test(kind)&&!closedShops.test(name)&&!/Bookstore|Campus Market|Blue Room|Bolt Coffee|Josiah|Ivy Room|Graduate Center Bar/.test(name))add(name,kind,x/10,z/10);
  for(const name of ['Kabob and Curry','CVS Pharmacy','Sneaker Junkies']){const b=blocksByName.get(name);if(b)add(name,'shop',b.x,b.z,b)}
  for(const f of fronts.values()){
    const n=f.shops.length,room=f.l-.6;f.shops.sort((a,b)=>a.t-b.t);
    const crowded=room/n<4.4||f.shops.some((s,i)=>i&&s.t-f.shops[i-1].t<4.4);f.taken=[];
    f.shops.forEach((s,i)=>{
      let a=crowded?.3+i*room/n:i?(s.t+f.shops[i-1].t)/2:max(.3,s.t-5.6),b=crowded?.3+(i+1)*room/n:i<n-1?(s.t+f.shops[i+1].t)/2:min(f.l-.3,s.t+5.6);
      if(b-a>11){const mid=clamp(s.t,a+5.5,b-5.5);a=mid-5.5;b=mid+5.5}
      if(b-a<4.4&&room>4.4&&(n<2||room/n<2.7)){const mid=clamp((a+b)/2,2.5,f.l-2.5);a=mid-2.2;b=mid+2.2}
      f.taken.push([a,b]);if(b-a>2.6)shopfront(f,a,b,s.name,s.kind);
    });
  }
  // The rest of the walls along Thayer Street are shop windows too.
  const books=bookWall();
  const thayer=roads.filter(r=>r.name==='Thayer Street').flatMap(({p,w})=>{const o=[];for(let i=0;i<p.length-2;i+=2)o.push([p[i],p[i+1],p[i+2],p[i+3],w/2]);return o});
  for(const b of wallsIn(196,276,-456,-104)){
    if(!b.map||b===books)continue;const p=b.poly;
    for(let i=0;i<p.length;i+=2){
      const j=(i+2)%p.length,l=hypot(p[j]-p[i],p[j+1]-p[i+1]);if(l<5)continue;
      const ux=(p[j]-p[i])/l,uz=(p[j+1]-p[i+1])/l,nx=uz,nz=-ux,x=(p[i]+p[j])/2,z=(p[i+1]+p[j+1])/2;
      if(gapTo(x,z,thayer)>9||gapTo(x+nx,z+nz,thayer)>gapTo(x,z,thayer)-.7)continue;
      const f=fronts.get(p[i]+','+p[i+1])??{taken:[],wall:b,x:p[i],z:p[i+1],l,ux,uz,nx,nz,gap:gapTo(x,z,thayer)};let last=.3;
      for(const [a,b] of [...f.taken.sort((a,b)=>a[0]-b[0]),[l-.3,l]]){
        const n=Math.ceil((a-last)/8.5);
        if(a-last>3)for(let k=0;k<n;k++)shopfront(f,last+(a-last)*k/n,last+(a-last)*(k+1)/n,'','');
        last=max(last,b);
      }
    }
  }
}
function shopfront(f,start,end,name,kind){
  const w=end-start-.12,t=(start+end)/2,x=f.x+f.ux*t,z=f.z+f.uz*t,at=(s,o)=>elevation(x+f.ux*s+f.nx*o,z+f.uz*s+f.nz*o);
  const ends=[at(-w/2,.7),at(0,.7),at(w/2,.7)],base=max(...ends),drop=base-min(...ends)+.3,g=group(campus,x,0,z,atan2(f.nx,f.nz));g.userData.base=base;
  const any=from(shopColors),own=shopLiveries[name.replace(/'/g,'’')],[board,ink]=own||any,frame=roll()<.5?board:from(['#efe4cc','#2d2b2c','#6b4a35']),trim=frame==='#efe4cc'?'#8a6a4d':'#eadcc0',side=roll()<.5?-1:1;
  kept.push([x+f.nx*1.5,z+f.nz*1.5,w/2+.6]);
  // Paving from the shop to the sidewalk.
  const [a,b,c,d]=[[-w/2-.1,0],[w/2+.1,0],[w/2+.1,1],[-w/2-.1,1]].map(([s,o])=>[x+f.ux*s+f.nx*o*min(3,f.gap-1),z+f.uz*s+f.nz*o*min(3,f.gap-1)]);
  if(f.gap>1.5)drape([...a,...d,...c,...b],'street','#cdbd9f',.026);
  box(g,'#8f8272',0,-drop/2+.05,.12,w,drop+.1,.3);
  box(g,frame,0,1.62,.06,w,3.24,.14);
  // Door at one side, shop windows over a low panel beside it.
  const door=side*(w/2-.95),wide=w-2.15,mid=-side*1;
  box(g,glassMat,door,1.42,.13,1.16,2.5,.06);box(g,trim,door,2.78,.15,1.3,.09,.12);box(g,'#d9b260',door-side*.42,1.2,.22,.05,.5,.06);
  for(const s of [-1,1])box(g,trim,door+s*.63,1.4,.15,.09,2.7,.12);
  if(wide>.8){
    box(g,glassMat,mid,1.74,.13,wide,2.1,.06);
    const n=max(1,round(wide/1.7));
    for(let i=0;i<=n;i++)box(g,trim,mid+(i/n-.5)*wide,1.74,.16,.07,2.16,.1);
    for(const y of [.68,2.3,2.82])box(g,trim,mid,y,.16,wide+.07,.07,.12);
  }
  box(g,frame,0,3.5,.16,w,.72,.36);box(g,trim,0,3.9,.2,w+.06,.09,.48);
  if(name){
    const [font,style]=from(shopFonts),wide2=w*.94,px=clamp(round(wide2*64),256,680);
    sheetPlane(g,sheetFace(px,48,letter(name,ink,board,font,34,style)),0,3.5,.35,wide2,.62);
    // A board across the pavement, for those walking along the street.
    if(w>3.4){
      const face=sheetFace(176,112,(c,W,H)=>{
        c.fillStyle=board;c.fillRect(0,0,W,H);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(6,6,W-12,H-12);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
        const words=name.split(' '),lines=[];for(const v of words){const last=lines.at(-1);if(last!==undefined&&(last+' '+v).length<11)lines[lines.length-1]+=' '+v;else lines.push(v)}
        const few=lines.slice(0,3),size=few.length>2?27:31;c.font=style+' '+size+'px '+font;few.forEach((s,i)=>c.fillText(s,W/2,H/2+2+(i-(few.length-1)/2)*size*1.1,W-24));
      }),bx=-side*(w/2-.34);
      box(g,iron,bx,4.86,.62,.05,.05,1.2);box(g,board,bx,4.38,.86,.07,.72,1.02);
      for(const s of [-1,1])sheetPlane(g,face,bx+s*.04,4.38,.86,.98,.68).rotation.y=s*PI/2;
    }
  }
  if(roll()<(name?.62:.5)&&own?.[2]!==null||own?.[2]){
    const some=from([board,board,'#8d2a26','#2d5748','#e6d3a8','#3b5f86']),cloth=own?.[2]||some,span=w-.2,stripes=/cafe|ice_cream|restaurant/.test(kind)&&roll()<.5?round(span/.55):1;
    for(let i=0;i<stripes;i++){
      const c=stripes>1&&i%2?'#f6ead2':cloth,X=((i+.5)/stripes-.5)*span;
      box(g,c,X,2.86,.93,span/stripes,.06,1.5).rotation.x=.36;box(g,c,X,2.5,1.62,span/stripes,.24,.04);
    }
    if(abs(f.nx)>.9||abs(f.nz)>.9){const X=x+f.nx*.9,Z=z+f.nz*.9,W=abs(f.nx)>.9?1.7:w,D=abs(f.nx)>.9?w:1.7;cameraAwnings.push({x:X,z:Z,w:W,d:D,l:X-W/2,r:X+W/2,n:Z-D/2,s:Z+D/2,h:3.1,base})}
  }
  // The lights are on inside: a bright ceiling, which shines at night as well.
  if(wide>.8&&(name||roll()<.4)&&name!=='Avon Cinema')for(let i=0,n=max(1,round(wide/1.7));i<n;i++)box(g,lampGlow,mid+((i+.5)/n-.5)*wide,2.58,.165,wide/n-.12,.3,.02);
  if(name==='Avon Cinema')avonCinema(f,t,base);else if(wide>.8)dressWindow(f,t,base,mid,wide,kind,name); // See thayer.js.
  // A chalkboard by the door.
  if(/cafe|ice_cream|restaurant|fast_food/.test(kind)&&name&&roll()<.35){
    const a=group(g,door-side*1.5,0,1.05,.3*side);
    for(const s of [-1,1])box(a,'#6d4a33',0,.45,s*.16,.6,.92,.05).rotation.x=-s*.17;
    box(a,'#2f3a36',0,.48,.19,.48,.72,.03).rotation.x=-.17;
  }
}
// The Brown Bookstore fills the ground floor of 164 Angell Street along Thayer Street.
const bookWall=()=>[...wallsIn(218,226,-219,-218)].find(b=>b.map&&insidePolygon(b.poly,216,-218.7));
function bookstore(){
  const wall=bookWall(),f=wallFront(224.9,-218.7,8,wall,0),awning='#98232b',trim='#f6e3bf',at=t=>[f.x+f.ux*t,f.z+f.uz*t];
  const put=(t,w)=>{const [x,z]=at(t),g=group(campus,x+f.nx*.1,0,z+f.nz*.1,atan2(f.nx,f.nz)),e=[-1,0,1].map(s=>elevation(x+f.ux*s*w/2+f.nx*.7,z+f.uz*s*w/2+f.nz*.7));
    g.userData.base=max(...e);box(g,'#8f8272',0,-.2-(max(...e)-min(...e))/2,.05,w,.6+max(...e)-min(...e),.3);kept.push([x+f.nx*2,z+f.nz*2,w/2]);return g};
  const shop=put(f.t,15);
  box(shop,iron,0,.269,0,14.93,.54,.18);
  box(shop,glassMat,0,2.04,0,14.67,3.24,.145);
  for(let i=-3;i<=3;i++)box(shop,trim,i*2.35,1.91,.195,.118,3.44,.247);
  // The display alternates colorful book spines with Brown sweaters.
  for(let i=-3;i<3;i++){
    const display=group(shop,i*2.35+1.174,0,.18);
    if(i===0||i===-1){
      box(display,iron,0,1.76,.049,2.18,3.54,.146);
      box(display,glassMat,0,1.94,.15,1.96,3.08,.113);
      box(display,trim,i===0?-.8:.8,1.57,.264,.096,1.09,.104);
    }else if(i===1||i===-2){
      const cloth=i>0?maroon:cream;
      box(display,cloth,0,2.02,0,1,1.33,.194);
      for(let side of [-1,1])box(display,cloth,side*.636,2.27,0,.48,.44,.17).rotation.z=-side*.49;
      plane(display,i>0?initial:label('B',maroon,'',103,128),0,2.06,.101,.71,.72);
    }else{
      for(let row=0;row<3;row++){
        box(display,trim,0,.841+row*.719,.076,2.14,.085,.34);
        for(let i=0;i<10;i++){
          const h=roll(.35,.614);
          box(display,from(['#de6546','#cca64d','#84876d','#69a4ab','#c88261']),-.94+i*.21,.89+h/2+row*.719,.09,.192,h,.189);
        }
      }
    }
  }
  box(shop,awning,0,3.94,1.09,15.46,.894,2.61).rotation.x=.122;
  plane(shop,label('BROWN  BOOKSTORE',cream,awning,79,1162),0,3.77,2.484,15.43,1.27);
  // More of its windows on either side.
  const face=sheetFace(560,56,letter('BOOKS   ·   GIFTS   ·   BROWN GEAR','#f6e3bf',awning,'Georgia,serif',34));
  for(const [a,b] of [[.4,f.t-7.9],[f.t+7.9,f.l-.4]]){
    const w=b-a;if(w<3)continue;const g=put((a+b)/2,w),n=max(1,round(w/2.4));
    box(g,'#3a2a28',0,1.7,0,w,3.4,.12);box(g,glassMat,0,1.86,.06,w-.4,2.5,.08);
    for(let i=0;i<=n;i++)box(g,trim,(i/n-.5)*(w-.4),1.86,.11,.1,2.6,.12);
    box(g,awning,0,3.6,.2,w,.78,.4);if(w>6)sheetPlane(g,face,0,3.6,.41,min(w*.9,8.4),.72);
  }
}
// An original painted Thayer Street sign on the wall by the little plaza near Euclid Avenue.
function mural(){
  const wall=[...wallsIn(244,262,-374,-373)].find(b=>b.map&&insidePolygon(b.poly,252,-374));if(!wall)return;
  const f=wallFront(253,-364,8,wall,0),x=f.x+f.ux*f.l/2,z=f.z+f.uz*f.l/2,turquoise='#244d51';
  const picture=art(1024,512,(c,w,h)=>{
    c.fillStyle=turquoise;c.fillRect(0,0,w,h);
    for(let k=0;k<19;k++){
      const center=30+k*54,y=93+54*sin(k*.61);
      c.fillStyle=k%2?'#477c73':'#386767';c.fillRect(center-28,y,53,h-y);
    }
    c.fillStyle='#ffb853';c.beginPath();c.arc(795,192,135,0,TAU);c.fill();
    c.fillStyle='#234d4e';c.beginPath();c.moveTo(0,321);c.lineTo(w,149);c.lineTo(w,512);c.lineTo(0,512);c.fill();
    c.textAlign='center';c.fillStyle='#f5dbac';c.font='bold 49px Arial';c.fillText('C O L L E G E    H I L L',460,129);
    c.font='bold italic 173px Georgia,serif';
    c.fillStyle='#152e31';c.fillText('Thayer St.',518,331,966);
    c.fillStyle='#fff3d5';c.fillText('Thayer St.',512,318,966);
    c.fillStyle='#efaa4e';c.font='bold 42px Arial';c.fillText('P R O V I D E N C E    ·    R I',517,444);
  });
  const g=group(campus,x+f.nx*.05,0,z+f.nz*.05,atan2(f.nx,f.nz));g.userData.base=elevation(x+f.nx*2,z+f.nz*2);
  plane(g,picture,0,4.09,.043,13.78,6.84);
  for(let x of [-4.86,-1.61,1.61,4.86]){
    solidTurned(box(g,turquoise,x,.36,1.28,2.83,.65,1.35));
    for(let j=0;j<4;j++)ball(g,'#618443',x+(j-1.51)*.66,.755,1.28,.58,.56,.561);
  }
  kept.push([x+f.nx*3,z+f.nz*3,8]);
}
// A sign with both names at the corners where two named streets meet.
function streetSigns(){
  const corners=new Map(),short=s=>s.replace(/Street$/,'St').replace(/Avenue$/,'Ave').replace(/Place$/,'Pl').replace(/ (Court|Lane|Road)$/,m=>' '+{Court:'Ct',Lane:'Ln',Road:'Rd'}[m.trim()]).toUpperCase(),faces=new Map();
  const face=name=>{if(!faces.has(name))faces.set(name,sheetFace(232,52,letter(short(name),'#ffffff','#25554f','Arial,sans-serif',33)));return faces.get(name)};
  for(const r of roads){
    if(!r.name||!'pstru'.includes(r.k)||/Tunnel/.test(r.name))continue;
    for(let i=0;i<r.p.length/2;i++){
      const x=r.p[i*2],z=r.p[i*2+1];if(x<-460||x>500||z<-620||z>390)continue;
      const j=i?i-1:1,a=atan2(r.p[j*2]-x,r.p[j*2+1]-z),k=round(x)+','+round(z);
      if(!corners.has(k))corners.set(k,{x,z,ways:new Map()});
      const ways=corners.get(k).ways;if(!ways.has(r.name))ways.set(r.name,{name:r.name,a,w:r.w});
    }
  }
  const placed=[];
  for(const {x,z,ways} of corners.values()){
    if(ways.size<2||placed.some(p=>hypot(p[0]-x,p[1]-z)<16))continue;
    const [u,v]=[...ways.values()],near=streetsNear(x,z,30);
    for(const [s,t] of [[1,1],[-1,-1],[1,-1],[-1,1]]){
      const d=v.w/2+.75,e=u.w/2+.75,X=x+s*sin(u.a)*d+t*sin(v.a)*e,Z=z+s*cos(u.a)*d+t*cos(v.a)*e;
      if(gapTo(X,Z,near)<.35||gapTo(X,Z,near)>3||isBlocked(X,Z,.4)||keptFree(X,Z,0))continue;
      const g=group(campus,X,0,Z);cyl(g,iron,0,1.5,0,.04,3);
      [u,v].forEach((way,i)=>{
        const b=group(g,0,2.86+i*.27,0,way.a+PI/2),w=clamp(short(way.name).length*.095+.25,.85,1.5);
        box(b,'#25554f',0,0,0,w,.24,.03);for(const side of [0,1])sheetPlane(group(b,0,0,0,side*PI),face(way.name),0,0,.018,w-.03,.22);
      });
      block(X,Z,.16,.16,3.2);placed.push([x,z]);break;
    }
  }
}
// Lamps on both sides along a street, clear of its corners and doors.
function streetLamps(name,gap,within=()=>true){
  for(const {name:n,p,w} of roads){
    if(n!==name)continue;const l=pathLength(p);
    for(let d=gap/2,k=0;d<l;d+=gap/2,k++){
      const [x,z,X,Z]=slice(p,d,d+.5);if(X===undefined||!within(x,z))continue;
      const u=hypot(X-x,Z-z)||1,s=k%2?1:-1,at=o=>[x-(Z-z)/u*s*(w/2+o),z+(X-x)/u*s*(w/2+o)];
      // At the kerb, or on the far side of a pavement whose middle runs there.
      const spot=[.55,.25,1.4,1.8,2.2,2.6].map(at).find(q=>ringFree(...q,.2)&&routeFree(...q,.1,true)&&!isBlocked(...q,.4));if(!spot)continue;const [a,b]=spot;
      if(isBlocked(a,b,1)||keptFree(a,b,-.4)||gapTo(a,b,streetsNear(a,b,20))<.3||lamps.some(q=>hypot(q.x-a,q.z-b)<gap*.5))continue;
      lamp(a,b);
    }
  }
}
function brownShuttle(x,z,a){
  const g=group(campus,x,0,z,a);
  block(x,z,2.71,8.1,3.38);kept.push([x,z,4.2]);
  shade(g,0,0,5.2,12.2);
  box(g,white,0,1.79,0,2.68,2.63,8.06);
  box(g,'#2a3135',0,2.17,0,2.718,1.46,8.094);
  box(g,maroon,0,1.09,0,2.779,.776,8.21);
  box(g,iron,0,.55,0,2.83,.211,8.27);
  box(g,'#ddd8ce',0,3.24,-.61,1.83,.273,3.76);
  for(const side of [-1,1]){
    const x=side*1.371;
    for(const end of [-1,1]){
      const wheel=group(g,x,.506,end*2.51);
      cyl(wheel,iron,0,0,0,.498,.225,.498,16).rotation.z=PI/2;
      cyl(wheel,'#ccc2ad',side*.116,0,0,.287,.043,.287,16).rotation.z=PI/2;
      ball(g,end===1?'#e24323':'#fffbdc',.98*side,.959,4.107*end,.133,.181,.039);
    }
    for(let j=-2;j<=2;j++){
      box(g,'#516676',x,2.184,j*1.507,.064,1.22,1.383);
      box(g,'#6d808b',x*1.019,2.51,j*1.507,.018,.402,1.32);
    }
    plane(g,label('BROWN UNIVERSITY',white,maroon,80,968),side*1.403,1.077,0,3.94,.539).rotation.y=side*PI/2;
    plane(g,label('B . U . S .','#ffca65','#28232a',81),0,2.595,side*4.062,2.31,.541).rotation.y=side===1?0:PI;
  }
  plane(g,label('B R O W N',white,maroon,83),0,1.086,4.117,1.75,.471);
}

// A second shuttle waits by the athletic center for the trip up to Brown Stadium.
function stadiumStop(){
  const x=573.1,z=-592.6,a=.36,X=576.9,Z=-589.1;brownShuttle(x,z,a);
  const g=group(campus,X,0,Z,PI/2+a);cyl(g,iron,0,1.5,0,.05,3);block(X,Z,.2,.2,2.6);
  for(const s of [-1,1])plane(g,label('STADIUM',white,maroon,96,460),0,2.72,s*.075,1.5,.42).rotation.y=s>0?0:PI;
  for(const s of [-1,1])plane(g,label('GAME DAY SHUTTLE','#3a2b26','#ffc845',58,600),0,2.36,s*.075,1.5,.32).rotation.y=s>0?0:PI;
}

// The columned, domed entrance of the Nelson Fitness Center on Ittleson Quad.
function athleticCenter(){
  const f=wallFront(471,-421,6,blocksByName.get('Nelson Fitness Center'),0),a=atan2(f.nx,f.nz),X=471,Z=f.z+f.uz/f.ux*(X-f.x);
  const structure=group(campus,X-f.nx*5.6,0,Z-f.nz*5.6,a),base=elevation(X+f.nx*4,Z+f.nz*4);structure.userData.base=base;
  const wide=(w,front,h)=>{
    const c=cos(a),s=sin(a),at=(x,z)=>[structure.position.x+x*c+z*s,structure.position.z-x*s+z*c];
    solidPoly(new Float32Array([...at(-w/2,-4),...at(w/2,-4),...at(w/2,front),...at(-w/2,front)]),h);
  };
  facade(structure,32.8,11.82,13,redTex);wide(32.8,6.5,12);wide(11.7,9.7,10.6);
  box(structure,stone,0,.49,0,33.05,.98,13.22);box(structure,'#a0907d',0,-.5,0,33,1.2,13.1);
  box(structure,stone,0,11.86,0,33.35,.41,13.54);
  hip(structure,33.46,13.72,12.03,2.26,.8);
  const dome=group(structure,0,0,3.35);
  cyl(dome,stone,0,12.27,0,5.34,.39,5.3,32);
  cyl(dome,'#91422d',0,13.05,0,5.1,1.44,5.04,32);
  ball(dome,'#6e8780',0,13.5,0,5.47,3.93,5.47,3);
  cyl(dome,white,0,13.62,0,5.61,.34,5.67,32);
  cyl(dome,'#5e746d',0,17.25,0,1.09,.52,.86,12);
  cyl(dome,stone,0,17.88,0,.68,.97,.64);
  cyl(dome,'#4f675c',0,18.83,0,.92,1.32,.07);
  ball(dome,'#d7ac5e',0,19.53,0,.163);
  for(const side of [-1,1]){
    for(let k=0;k<3;k++){
      let x=side*(7.78+k*3.35);
      box(structure,glassMat,x,4.658,6.55,2.69,6.47,.147);
      arch(structure,stone,x,7.87,6.61,1.388,.398,.332);
      cyl(structure,glassMat,x,7.86,6.603,1.33,.09,1.33,30).rotation.x=PI/2;
      box(structure,stone,x,4.94,6.71,.09,6.78,.119);
      for(let y of [2.98,4.93,6.7,7.89])box(structure,stone,x,y,6.71,2.69,.093,.155);
      box(structure,stone,x,1.44,6.65,3.02,.33,.48);
    }
    for(let k of [2.48,5.01])column(group(structure,side*k,0,8.5),0,.26,9.9,.37,stone);
    plane(structure,flagArt,side*6.12,7.02,7.086,1.43,2.86);
    box(structure,iron,side*6.12,8.49,6.92,1.69,.079,.61);
    const door=group(structure,side*1.14,0,6.724);
    box(door,stone,0,1.99,0,2.29,3.98,.34);
    box(door,glassMat,0,2.16,.243,2.08,3.49,.09);
    box(door,white,-side*.81,1.68,.352,.067,.996,.101);
  }
  box(structure,stone,0,10.19,7.933,11.78,.68,3.64);
  box(structure,stone,0,4.827,7.46,10.68,.59,1.94);
  box(structure,stone,0,10.282,9.55,11.61,1.193,.61);
  plane(structure,label('NELSON  FITNESS  CENTER',iron,stone,67,1096),0,10.282,9.874,11.38,1.129);
  for(let x of [-3.69,0,3.69])sash(structure,x,7.69,6.68,x===0?3.32:1.61,3.1);
  kept.push([X+f.nx*7,Z+f.nz*7,7]);
}
