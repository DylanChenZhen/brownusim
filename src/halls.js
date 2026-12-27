// Raises a building with a name from its plan: storeys, walls, windows, roof, doorway and whatever stands on or beside
// it. Plans are in looks.js. Metres throughout; colours are those of the real walls as far as photographs tell.
const paneSizes={sash:[1.1,1.95,.8],two:[1.1,2,.8],one:[1.1,1.95,.8],many:[1.35,2.2,.65],arch:[1.35,2.5,.6],segment:[1.15,2.25,.65],pair:[1.9,2,.75],triple:[2.7,2.05,.7],tudor:[2.2,2.1,.75],
  lancet:[1.1,2.7,.5],punched:[1.6,1.75,.85],ribbon:[99,1.6,.95],curtain:[99,99,0],slit:[.6,2.5,.5],factory:[2.5,2.4,.65],office:[2.6,2.8,.35],shop:[99,2.9,.05],round:[1.1,1.1,1.2],blind:[1.3,2,.8],
  louvre:[1.6,1.4,1],door:[1,2.2,0],doors:[2,2.7,0],garage:[3.2,3,0],chicago:[2.7,2.05,.7],palladian:[2.5,2.7,.45],pediment:[1.45,2.5,.55],deep:[99,99,0],lunette:[2.2,1.15,1.2],attic:[.9,.85,1.1],open:[99,99,0],grille:[1.4,2.2,.5],balcony:[1.7,2.5,.1],blindarch:[1.9,3.35,.12],stacked:[2.3,2.74,.13],barred:[1.45,2.05,.7],plate:[1.4,1.8,.9],hopper:[1.5,2.1,.8]};
const paneOf=(kind,floor,bay,trim,look,own={})=>{
  const [w,h,s]=paneSizes[kind],high=own.h??(h>90?floor:min(h*(look.big||1),floor-.42)),sill=own.sill??(h>90?0:max(.05,min(s,floor-high-.3)));
  return {kind,trim,bay,floor,w:own.w??(w>90?bay:w*(look.big||1)),h:high,sill,tone:look.tone||0};
};
const compass={n:(x,z)=>z<-.7,s:(x,z)=>z>.7,e:(x,z)=>x>.7,w:(x,z)=>x<-.7};
// Whether the ground before a wall is free of other buildings, raised yet or not.
const outlines=new Map(), outlineKey=(x,z)=>floor0(x/40)*4096+floor0(z/40);
function openFront(x,z,nx,nz){
  if(!outlines.size)for(const [kind,,packed] of campusData.buildings){
    if(kind==='r'||kind==='t')continue;const o=unpack(packed);let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
    for(let i=0;i<o.length;i+=2){l=min(l,o[i]);r=max(r,o[i]);n=min(n,o[i+1]);s=max(s,o[i+1])}
    for(let a=floor0(l/40);a<=r/40;a++)for(let b=floor0(n/40);b<=s/40;b++){const k=a*4096+b;if(!outlines.has(k))outlines.set(k,[]);outlines.get(k).push(o)}
  }
  for(const v of [1.2,2.4,3.6,5,6.5])for(const u of [-1,1]){
    const X=x+nx*v+nz*u,Z=z+nz*v-nx*u;
    if(outlines.get(outlineKey(X,Z))?.some(o=>insidePolygon(o,X,Z))||[...wallsAt(X,Z)].some(b=>b.h>2&&!b.map&&touching(b,X,Z,0)))return false;
  }
  return true;
}
// A fence, wall or hedge from the map with a gate wherever it crosses the way to a door. NaN parts its pieces.
function doorGates(p){
  const out=[p[0],p[1]];
  for(let i=0;i<p.length-2;i+=2){
    const x=p[i],z=p[i+1],dx=p[i+2]-x,dz=p[i+3]-z,l=hypot(dx,dz),cuts=[];
    if(l>.3)for(const {porch:s} of hallPlans.values()){
      if(!s||abs(s.x-x-dx/2)>l/2+11||abs(s.z-z-dz/2)>l/2+11)continue;
      // The stretch of the line that lies in the way, 2.4 m wide and 10 m long.
      let a=0,b=1;const cut=(from,by,low,high)=>{if(abs(by)<1e-6){if(from<low||from>high)b=-1;return}const m=(low-from)/by,n=(high-from)/by;a=max(a,min(m,n));b=min(b,max(m,n))};
      cut((x-s.x)*s.ux+(z-s.z)*s.uz,dx*s.ux+dz*s.uz,-1.2,1.2);cut((x-s.x)*s.nx+(z-s.z)*s.nz,dx*s.nx+dz*s.nz,.2,10);
      const g=(a+b)/2;if(b>a&&abs(elevation(x+dx*g+s.nx,z+dz*g+s.nz)-elevation(x+dx*g-s.nx,z+dz*g-s.nz))<.7)cuts.push([a,b]);
    }
    for(const [a,b] of cuts.sort((m,n)=>m[0]-n[0]))out.push(x+dx*a,z+dz*a,NaN,NaN,x+dx*b,z+dz*b);
    out.push(p[i+2],p[i+3]);
  }
  return out;
}
// The door moves to the bay where a walk from the map ends, if there is one at this wall.
function toWalk(s,bay){
  let best=null;
  for(const {p,through} of walks)if(!through)for(const i of [0,p.length-2]){
    const x=p[i]-s.x,z=p[i+1]-s.z,u=x*s.ux+z*s.uz-s.mid,v=x*s.nx+z*s.nz;
    if(v>-1&&v<4&&abs(u)<s.l/2-1&&(best===null||abs(u)<abs(best)))best=u;
  }
  if(best===null)return s;
  const n=max(1,round(s.l/bay));return slide(s,(clamp(round((best/s.l+.5)*n-.5),0,n-1)+.5)*s.l/n-s.l/2);
}
// Every walk and street with its length and the box around it.
const wayBoxes=()=>wayBoxes.list??=[...walks,...roads].map(({p})=>{
  let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;for(let i=0;i<p.length;i+=2){l=min(l,p[i]);r=max(r,p[i]);n=min(n,p[i+1]);s=max(s,p[i+1])}
  return {p,l,r,n,s,long:pathLength(p)};
});
// Whether the posts of a porch would stand on a walk or drive that goes past the door.
function postsOnWalk(s,{kind,w=kind==='porch'?6:3.2,d=kind==='porch'?2.1:1.7}){
  for(const {p,l,r,n,s:south,long} of wayBoxes()){
    if(s.x<l-8||s.x>r+8||s.z<n-8||s.z>south+8)continue;
    for(let i=0,at=0;i<p.length-2;i+=2){
      const l=hypot(p[i+2]-p[i],p[i+3]-p[i+1]);
      if(segmentGap(s.x,s.z,[p[i],p[i+1],p[i+2],p[i+3]])<8)for(let k=0;k<l;k+=.4){
        if(at+k<4||at+k>long-4)continue;
        const x=lerp(p[i],p[i+2],k/l)-s.x,z=lerp(p[i+1],p[i+3],k/l)-s.z,u=abs(x*s.ux+z*s.uz),v=x*s.nx+z*s.nz;
        if(u>.45&&u<w/2+.8&&v>d-1.4&&v<d+.7)return true;
      }
      at+=l;
    }
  }
  return false;
}
function raiseHall(look,p,holes,wall,name,packed){
  if(typeof look==='function')look=look(p);name=name||'';
  // Where the map has a low wing or a bay in the outline, `plan` is the part that goes all the way up.
  if(look.plan){wall.poly=p=new Float32Array(look.plan);reopenWall(wall)}
  const q=name?pairsOf(p):smoothed(pairsOf(p),.8),set=hallSurface(wall.x,wall.z),trimSet=surface(chunkAt(wall.x,wall.z),'roof'),railSet=name?trimSet:trimSet.fine,trim=look.t||'#efe7d6',kind=wallKinds[look.w||'brick'],color=look.c||'#9c4636',bay=look.bay||3.1;
  const facing=look.front?(typeof look.front==='string'?(x,z,l)=>compass[look.front](x,z)&&l>(look.least||4):look.front):null;
  let spot=look.spot||doorSpot(p,bay,(nx,nz,l,x,z)=>(!facing||facing(nx,nz,l))&&openFront(x,z,nx,nz))||doorSpot(p,bay,facing)||(facing?longest(q,facing):doorSpot(p,bay))||longest(q,()=>true);
  if(!name&&abs(look.at)>spot.l/2-1){look.at=0;look.bows=look.tower=null}
  if(look.at!==undefined)spot=slide(spot,look.at);else if(!look.spot&&!look.ped&&!look.extra&&!look.tower&&!look.bows)spot=toWalk(spot,bay);
  if(!look.spot)spot=besidePassage(spot);
  if(!name){
    // A house with no name keeps its porch, bay and tower off the streets, and has no door against its neighbour.
    if(look.door&&!openFront(spot.x,spot.z,spot.nx,spot.nz))look.door=null;
    if(postsOnWalk(spot,{w:spot.l+abs(spot.mid)*2+1,d:1.6})){look.bows=look.tower=null;if(look.door)look.door={kind:'surround'}}
  }
  const step=max(elevation(spot.x+spot.nx*.1,spot.z+spot.nz*.1),elevation(spot.x+spot.nx,spot.z+spot.nz)),base=look.base??.5,floor=look.floorAt??step+base;
  const n=look.f||3,tall=Array.isArray(look.H)?look.H:Array(n).fill(look.H||3.3),wins=Array.isArray(look.win)?look.win:[look.win||'sash'],winAt=i=>wins.length<3?wins[min(i,wins.length-1)]:i===0?wins[0]:i===tall.length-1?wins.at(-1):wins[1];
  const top=floor+tall.reduce((a,b)=>a+b,0),front=(u,v)=>[spot.x+spot.ux*(u+spot.mid)+spot.nx*v,spot.z+spot.uz*(u+spot.mid)+spot.nz*v];
  Object.assign(spot,{y:step,floor});
  const hall={look,q,holes:holes.map(pairsOf),set,trimSet,wall,name,spot,floor,top,front,trim,color,kind,tall,levels:tall.reduce((a,h)=>[...a,a.at(-1)+h],[floor])};
  // ---------- Walls
  // Storeys of one height and window make one band.
  const bands=[];tall.forEach((h,i)=>{const w=winAt(i),c=look.cs?.[i]??color,last=bands.at(-1);if(last&&last.h===h&&last.w===w&&last.c===c&&!look.ground)last.n++;else bands.push({h,w,c,n:1,i})});
  const cornice=look.cor??(look.roof==='flat'?'':'plain'),eaveAt=look.roof==='flat'?top+(look.par??.7)-(look.corDrop??.55):top-.34;
  eaveLine=cornice?eaveAt-.38:null;
  const cellar=(look.base??0)>=.8&&look.cellar!==0&&['sash','two','one','many','segment','pair','triple','tudor'].includes(winAt(0));
  if(look.pav){
    const v=look.pav,u=v.u??0;pavilion(hall,front,v,{y:step-.9,eaveAt,cornice});
    if(abs(u+spot.mid)<v.w/2){spot.x+=spot.nx*v.d;spot.z+=spot.nz*v.d;hall.out=v.d}
  }
  const rounds=[[q,false],...hall.holes.map(h=>[[...h].reverse(),true])];
  for(const [line,inner] of rounds)eachEdge(line,(a0,b0,i)=>{
    const [a,b]=[a0,b0],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)return;
    const nx=(b[1]-a[1])/l,nz=(a[0]-b[0])/l,low=min(elevation(...a),elevation(...b)),isFront=!inner&&nx*spot.nx+nz*spot.nz>.8;
    const own=look.side?.({a,b,l,nx,nz,i,inner,front:isFront,hall})||null,foundation=look.baseColor||'#a59b8d',baseKind=wallKinds[own?.baseWall||look.baseWall||(kind===2||kind===3?'brick':'plain')];
    // Where the ground falls away, storeys go on below.
    const h0=tall[0],more=max(0,floor0((floor-base-low+.5)/h0)),y0=floor-more*h0;
    const under=own&&'win' in own&&!own.win||own?.plain||l<2.4?null:cellar&&{kind:'attic',trim:look.wt||trim,bay,count:own?.count??max(1,round(l/(own?.bay||look.bays?.[0]||bay))),w:.95,h:.46,sill:base-.62,floor:12,tone:look.tone||0};
    // The walls of a nameless house go down to the ground, with its low foundation laid before them.
    const skirt=!name&&!under&&!more;if(skirt)wallPanel(trimSet.fine,a,b,low-.6,y0,foundation,.04);
    else hallWall(set,a,b,low-.6,y0,own?.baseColor||foundation,baseKind,under||null,y0-base);
    // Those below may be of the stuff of the foundation, with windows of their own.
    if(look.lowStorey&&more){const n=max(1,round(l/bay));hallWall(set,a,b,y0,floor,foundation,baseKind,l>1.15?{...paneOf(look.lowStorey,h0,bay,trim,look,look.pane?.[look.lowStorey]),count:n}:null,y0)}
    let y=floor;
    bands.forEach((band,j)=>{
      const w=own&&'win' in own?(Array.isArray(own.win)?own.win[min(band.i,own.win.length-1)]:own.win):band.w,step=own?.bay||look.bays?.[band.i]||bay,from=j||look.lowStorey?y:skirt?low-.6:y0,to=y+band.h*band.n+(j===bands.length-1&&look.roof==='flat'?look.par??.7:0);
      const pane=w&&w!=='none'&&(l>1.15||w==='curtain'||w==='ribbon'||w==='deep')?paneOf(w,band.h,step,own?.t||look.ts?.[band.i]||look.wt||trim,look,own?.pane||look.pane?.[w]):null;
      const n=pane?own?.count??max(1,round(l/step)):0;if(pane)pane.count=n;
      const tint=own?.c||band.c,mat=own?.w?wallKinds[own.w]:look.ws?.[band.i]?wallKinds[look.ws[band.i]]:kind;
      // Above the top storey its parapet has no windows.
      const crown=y+band.h*band.n;if(own?.open!==j)hallWall(set,a,b,from,crown,tint,mat,pane,y); // An `open` storey is a porch cut into the building, made elsewhere.
      if(to>crown)hallWall(set,a,b,crown,to,own?.crown||look.parColor||tint,mat,null);
      if(look.shut&&pane&&!own?.plain&&['sash','two','one','many'].includes(w)&&l>2)for(let s=0;s<band.n;s++)for(let k=0;k<n;k++){
        const at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),u=(k+.5)*l/n,g=pane.w/2;if(isFront&&l===spot.l&&!band.i&&!s&&abs(u-(l/2-spot.mid))<1.1)continue;
        for(const m of [-1,1]){const c=u+m*(g+.24);wallPanel(trimSet.fine,at(c-.2,0),at(c+.2,0),y+s*band.h+pane.sill+.1,y+s*band.h+pane.sill+pane.h-.12,look.shut,.05)}
      }
      y=crown;
    });
    if(look.pil&&(isFront||look.pil.all)&&l>5){
      const m=round(l/bay),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),w=look.pil.w||.45,every=look.pil.every||1;
      for(let k=0;k<=m;k+=every){const u=clamp(k*l/m,w/2,l-w/2);prism(trimSet,oblong(at,u-w/2,u+w/2,-(look.pil.out||.16),0),hall.levels[look.pil.from||0],top-(look.pil.stop||0),look.pil.c||trim)}
    }
  });
  if(look.baseBand!==0)moulding(name?trimSet:trimSet.fine,q,floor-.12,floor+.1,.07,look.baseColor||'#b5aa9a');
  for(const i of look.belt||[])moulding(trimSet,q,hall.levels[i]-.14,hall.levels[i]+.14,.09,look.beltColor||trim);
  // A second cornice lower down, with an attic storey over it.
  if(look.mid){const y=hall.levels[look.mid];moulding(trimSet,q,y-.34,y,.07,trim);moulding(trimSet,q,y,y+.3,.42,trim);brackets(trimSet,q,y,.7,.2,.2,.32,trim)}
  // Ivy: a ragged green patch, flat on the front, for each [u, width, height].
  for(const [u,w,h] of look.ivy||[]){
    const n=max(6,round(h/.45)),r=k=>(sin(k*12.9898+u*3.1)*43758.5453%1+1)%1,o=spot.x*0+(hall.out||0),L=[],R=[];
    for(let i=0;i<=n;i++){const k=i/n,g=w/2*(1-k*k*.55),[x,z]=front(u-g*(.45+.75*r(i)),o+.07),[X,Z]=front(u+g*(.45+.75*r(i+40)),o+.07),y=step-.1+h*k;L.push([x,y,z]);R.push([X,y,Z])}
    for(let i=0;i<n;i++){skyTint.set('#4c6a3a').multiplyScalar(.86+.26*r(i+9));roofFace(trimSet,[L[i],R[i],R[i+1],L[i+1]],skyTint)}
  }
  if(look.quoin)quoins(trimSet,q,floor+.12,top-.3,look.quoin===true?trim:look.quoin);
  if(cornice){
    const deep=look.corDeep||({plain:.3,dentil:.42,mod:.55,bracket:.6,none:0})[cornice],y=eaveAt;
    moulding(name?trimSet:trimSet.fine,q,y-.38,y,.07,look.ct||trim);moulding(trimSet,q,y,y+.36,deep,look.ct||trim);
    if(cornice==='dentil')brackets(trimSet,q,y,.42,.17,.2,.24,look.ct||trim);if(cornice==='mod')brackets(trimSet,q,y,.85,.24,.24,.42,look.ct||trim);if(cornice==='bracket')brackets(trimSet,q,y,look.gap||1.5,.2,.62,.5,look.ct||trim);
  }
  eaveLine=null;
  // ---------- Roof
  const box=fitBox(p),slate=look.rc||'#5b595e',cover=wallKinds[look.rw||'slate'];hall.box=box;
  let reach=top;const roofAt=(u,v)=>[u*box.cx-v*box.cz,u*box.cz+v*box.cx];
  hall.wings=[];
  if(look.roof==='flat'){
    const y=top+(look.par??.7);capRoof(set,q,y-.16,look.rc||'#a9a49a',holes);moulding(trimSet,q,y-.05,y+.1,.09,look.cope||trim);
    const rim=inset(p,.35);if(rim){skyTint.set(look.cope||trim);const o=pairsOf(rim);eachEdge(q,(a,b,i)=>{const c=o[i],d=o[(i+1)%o.length];roofFace(trimSet,[[a[0],y+.1,a[1]],[b[0],y+.1,b[1]],[d[0],y+.1,d[1]],[c[0],y+.1,c[1]]],skyTint);roofFace(trimSet,[[c[0],y-.16,c[1]],[d[0],y-.16,d[1]],[d[0],y+.1,d[1]],[c[0],y+.1,c[1]]],skyTint)})}
    if(look.bal)railings(railSet,[...q,q[0]],y+.1,.85,look.bal===true?trim:look.bal);
    reach=y;
  }else if(look.roof==='mansard'||look.roof==='deck'){
    const rise=look.rise||(look.roof==='deck'?2:2.9);hall.crown=mansard(set,q,top,rise,slate,cover,look.deep||(look.roof==='deck'?3.2:.95),look.top||'#6d6a6c');reach=top+rise;
    if(look.roof==='mansard')moulding(trimSet,hall.crown,reach-.16,reach+.14,.16,look.ct||trim);
    if(look.bal)railings(railSet,[...hall.crown,hall.crown[0]],reach,.85,look.bal===true?trim:look.bal);
  }else if(look.roof!=='none'){
    capRoof(set,q,top,slate,holes);
    const pitch=look.pitch||.62,wings=look.wings||wingsOf(q,box,look.limit||6);
    // `roof2` is the kind of the lesser wings: hipped ones show no gable on the front of the main one.
    for(const w of wings)hall.wings.push(wingRoof(set,roofAt,w,top,pitch,{kind:hall.wings.length&&look.roof2||look.roof||'hip',color:slate,slate:cover,gable:look.gc||color,gableKind:wallKinds[look.gw||look.w||'brick'],over:look.over??.45,foot:name?wall.base:null,plan:q,
      gableWin:look.gwin===0?null:{kind:look.gwin||'round',trim,w:look.gwin&&look.gwin!=='round'?1.3:1.1,h:look.gwin&&look.gwin!=='round'?1.9:1.1,sill:.9,tone:0}}));
    // A flat walk along the ridge behind a balustrade.
    if(look.walk)for(const w of hall.wings)if(w.u1-w.u0>9&&w.kind!=='jerkin'&&(look.walkOn===undefined||w===hall.wings[look.walkOn])){
      const g=1.5,slope=w.kind==='gambrel'?w.rise*.32/(w.half*.66):w.pitch,y=w.y+w.rise-g*slope,a=w.u0+max(1.1,w.run?w.run-g+.3:0),b=w.u1-max(1.1,w.run?w.run-g+.3:0),o=[w.at(a,w.mid-g),w.at(b,w.mid-g),w.at(b,w.mid+g),w.at(a,w.mid+g)];
      prism(trimSet,o,y-.5,w.y+w.rise+.06,slate);railings(railSet,[...o,o[0]],w.y+w.rise+.06,.8,look.walk===true?trim:look.walk);
    }
    if(look.bal&&hall.wings.length)railings(railSet,[...q,q[0]],top+.02,.8,look.bal===true?trim:look.bal);
  }
  wall.h=reach-wall.base;hall.reach=reach;
  const outside=(x,z)=>!insidePolygon(p,x,z);
  if(look.dorm){
    const d={gap:4,...(typeof look.dorm==='number'?{gap:look.dorm}:look.dorm)},style={wall:d.wall||trim,roof:d.roof||slate,win:d.win||'sash',trim,...d};
    if(hall.crown)eachEdge(q,(a,b)=>{
      const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<2.6)return;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;if(d.front&&uz*spot.nx-ux*spot.nz<.8||d.on&&!d.on(uz,-ux))return;
      const m=max(1,round(l/d.gap));for(let k=0;k<m;k++){const u=(k+.5)*l/m;dormer(set,trimSet,a[0]+ux*u-uz*.3,a[1]+uz*u+ux*.3,uz,-ux,top+.32,{h:min(1.75,(reach-top)*.66),back:1.1,...style})}
    });
    else for(const w of hall.wings)for(const s of [-1,1]){
      const back=look.roof==='gambrel'?.45:d.back??1.5,v=w.mid+s*(w.half-back),m=max(1,floor0((w.u1-w.u0-(w.run?w.run*1.1:1.6))/d.gap)),y=w.y+(look.roof==='gambrel'?(back+.22)/(w.half*.34+.22)*w.rise*.68+.2:back*w.pitch);
      for(let k=0;k<m;k++){
        const mid=(w.u0+w.u1)/2,u=mid+(k-(m-1)/2)*d.gap,[x,z]=w.at(u,v),[X,Z]=w.at(u,w.mid+s*(w.half+1.2)),nl=hypot(X-x,Z-z),nx=(X-x)/nl,nz=(Z-z)/nl;
        if(!outside(X,Z)||outside(x,z)||outside((x+X)/2-nx*1.2,(z+Z)/2-nz*1.2)||d.front&&nx*spot.nx+nz*spot.nz<.8||!(look.roof2&&w===hall.wings[0])&&hall.wings.some(o=>o!==w&&inWing(o,x,z)))continue;
        dormer(set,trimSet,x,z,nx,nz,y-.3,{h:1.45,back:min(w.half-back+.2,2.1/w.pitch),...style});
      }
    }
  }
  if(look.chim){
    const list=typeof look.chim==='number'?Array.from({length:look.chim},(_,i)=>look.chim===1?.32:i/(look.chim-1)*.84-.42):look.chim,c=look.chimColor||(kind===1?color:'#94503f');
    const w=hall.wings[0];
    for(const t of list){
      const [k,s,up=1.3]=Array.isArray(t)?t:[t,.12];
      if(w){const [x,z]=w.at((w.u0+w.u1)/2+(w.u1-w.u0)*k,w.mid+w.half*s*2),[ax,az]=w.at(0,0),[bx,bz]=w.at(1,0);chimney(set,trimSet,x,z,bx-ax,bz-az,top,w.y+w.rise+up,look.chimW||1.2,.72,c)}
      else{const u=(box.a+box.b)/2,v=(box.c+box.d)/2,wide=box.b-box.a>box.d-box.c,[x,z]=wide?roofAt(u+(box.b-box.a)*k,v+(box.d-box.c)*s):roofAt(u+(box.b-box.a)*s,v+(box.d-box.c)*k);if(!outside(x,z))chimney(set,trimSet,x,z,box.cx,box.cz,reach-1,reach+1.9,look.chimW||1.2,.72,c)}
    }
  }
  if(look.cup){
    const w=hall.wings[0],[x,z]=w?w.at((w.u0+w.u1)/2+(look.cup.u||0),w.mid):roofAt((box.a+box.b)/2+(look.cup.u||0),(box.c+box.d)/2+(look.cup.v||0)),y=w?w.y+w.rise-(look.cup.sink??.2):reach;
    cupola(set,trimSet,x,z,y,{ux:box.cx,uz:box.cz,...look.cup});if((look.cup.r||1.5)>1)skyWall(ringOf(x,z,max(1.02,look.cup.r||1.5),6),wall.base,y+(look.cup.base??1)+(look.cup.h||2.4)+.3,name);
  }
  if(look.ped){
    // A gable over the middle of the front, or over each place in `at`.
    const g={w:7,pitch:.55,...look.ped};
    for(const u0 of g.at||[0]){
      const o=(u,v)=>front(u0+v,-u),depth=g.deep||6;wingRoof(set,o,[-(g.out||0)-.02,depth,-g.w/2,g.w/2],top+(g.up||0),g.pitch,{kind:'gable',keep:true,color:slate,slate:cover,gable:g.c||color,gableKind:wallKinds[g.wall||look.w||'brick'],over:.4,foot:name?wall.base:null,plan:q,gableWin:g.win===0?null:{kind:g.win||'round',trim,w:g.ww||1.2,h:g.wh||1.2,sill:.5,tone:0}});
      const lip=(a,b)=>{const [x,z]=front(u0+a,.12),[X,Z]=front(u0+b,.12);return [x,z,X,Z]};if(g.trim!==0){const [x,z,X,Z]=lip(-g.w/2,g.w/2),[mx,mz]=front(u0,.12),y=top+(g.up||0),r=g.w/2*g.pitch;skyTint.set(look.ct||trim);for(const [a,b,c,d] of [[x,z,y,0],[X,Z,y,0]]){roofFace(trimSet,[[a,c,b],[a,c+.34,b],[mx,c+r+.34,mz],[mx,c+r,mz]],skyTint)}}
    }
  }
  for(const b of look.bows||[])bayWindow(hall,b);
  for(const t of [].concat(look.tower||[]))cornerTower(hall,t);
  if(look.fins)eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),f=look.fins,m=round(l/f.gap),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);if(l>3)for(let k=0;k<=m;k++){const u=k*l/m;prism(trimSet,oblong(at,u-f.w/2,u+f.w/2,-f.out,.05),hall.levels[f.from||0],reach-(f.stop||0),f.c)}});
  look.extra?.(hall);
  // A hut for the stairs, so a wide flat roof isn't bare.
  if(look.roof==='flat'&&!look.extra&&!look.cup&&tall.length>2&&areaOf(p)>420){const {x,z}=plotOf(hall),o=[[0,0],[-6,0],[6,0],[0,-6],[0,6]].find(([u,v])=>[[-3,-2.4],[3,-2.4],[3,2.4],[-3,2.4]].every(([a,b])=>insidePolygon(p,x+u+a,z+v+b)&&!holes.some(h=>insidePolygon(h,x+u+a,z+v+b))));if(o)roofBox(hall,{at:[x+o[0],z+o[1]],w:5,d:3.8,h:2.5,c:kind===1?color:'#a49d92',wall:kind===1?'brick':'panel'})}
  // ---------- Doorway
  // A building in several pieces has its door in the largest.
  const part=name&&campusData.buildings.some(b=>b[3]===name&&b[2]!==packed&&areaOf(unpack(b[2]))>areaOf(p));
  const door=part?null:look.door===undefined?{kind:'surround'}:look.door&&(typeof look.door==='string'?{kind:look.door}:look.door);hall.door=door;
  if(door&&(door.kind==='porch'||door.kind==='portico')&&postsOnWalk(spot,door))hall.door={kind:'hood',w:2.2,color:door.color};
  if(door&&!ownEntrance.has(name)&&!shopsBy(wall))openDoor(hall,spot);
  if(look.sign)hallSign(hall,look.sign);
  if(!part&&!look.quiet)hallPlans.set(name||wall,hall);
}
const areaOf=p=>{let a=0;for(let i=0,n=p.length;i<n;i+=2)a+=p[i]*p[(i+3)%n]-p[(i+2)%n]*p[i+1];return abs(a)/2};
const hallPlans=new Map(),floor0=v=>Math.floor(v);
const shopsBy=w=>campusData.shops.some(s=>s[2]>1900&&s[2]<2900&&s[2]/10>w.l-14&&s[2]/10<w.r+14&&s[3]/10>w.n-14&&s[3]/10<w.s+14);
function openDoor(hall,spot){
  const {set,trimSet,door,trim,look}=hall;hall.porch??=spot;
  // The plain doorways of nameless houses are not drawn from afar.
  raisePorch(set,!hall.name&&['surround','hood','fan','stoop'].includes(door.kind)?trimSet.fine:hall.name?trimSet:trimSet.trim,spot,{color:look.dt||trim,roof:look.rc||'#5b595e',few:!hall.name,...door});
  if(door.kind!=='glass'&&!look.dark)kept.push([spot.x+spot.nx*2,spot.z+spot.nz*2,1.8]);
  // A lantern on either side of the door.
  if(hall.name&&door.lamps!==0&&['surround','fan','hood','arch'].includes(door.kind)){
    const w=(door.w||{surround:2.1,fan:1.9,hood:2,arch:4.6}[door.kind])/2+(door.kind==='arch'&&door.w?.62:0)+.42;
    for(const s of [-1,1])wallLantern(hall,s*w);
  }
}
const inWing=(w,x,z)=>{const [ox,oz]=w.at(0,0),[ax,az]=w.at(1,0),[bx,bz]=w.at(0,1),u=(x-ox)*(ax-ox)+(z-oz)*(az-oz),v=(x-ox)*(bx-ox)+(z-oz)*(bz-oz);return u>w.u0&&u<w.u1&&abs(v-w.mid)<w.half};
// The longest wall that faces the right way, for buildings with no street in front.
function longest(q,facing){
  let best=null;eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,nz=(a[0]-b[0])/l;if(l>1&&facing(nx,nz,l)&&(!best||l>best.l))best={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l,nx,nz,l,mid:0}});
  return best??(facing.length>-1&&q.length?longest(q,()=>true):null);
}
// Move a doorway along its wall: `u` metres from the middle.
const slide=(s,u)=>({...s,x:s.x+s.ux*(u+s.mid),z:s.z+s.uz*(u+s.mid),mid:-u});
// Where the solid part of a bay or a tower begins: at the ground there, for a house on a slope.
const solidFoot=(hall,q)=>hall.name?hall.wall.base:lowestAt(q);
// A bay window on the front: `u` metres along it, w wide, d deep, `from` and `n` storeys.
function bayWindow(hall,{u=0,w=3.2,d=1.1,from=0,n=1,kind='cant',win='one',c,wall,roof,t,extra=0,side}){
  const {set,trimSet,front,levels,look}=hall,at=side?side(hall):front,low=from?levels[from]+.1:hall.floor-.02,high=levels[min(from+n,levels.length-1)]+extra-(from+n>=levels.length-1&&!extra?.4:0),cut=kind==='box'?0:kind==='cant'?w*.24:0;
  let pts=kind==='bow'?Array.from({length:7},(_,i)=>{const a=PI-i*PI/6;return at(u+cos(a)*w/2,sin(a)*d)}):[at(u-w/2,0),at(u-w/2+cut,d),at(u+w/2-cut,d),at(u+w/2,0)];
  const wide=kind==='bow'?w/4.4:w/3,trim=t||hall.trim,storey=(high-low)/n,paint=c||hall.color,mat=wall?wallKinds[wall]:c?0:hall.kind;
  if(!from){const y=min(...pts.map(p=>elevation(...p)))-.4;for(let i=0;i<pts.length-1;i++)hallWall(set,pts[i],pts[i+1],y,low,look.baseColor||'#a59b8d',0,null)}
  for(let i=0;i<pts.length-1;i++){const l=hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);hallWall(set,pts[i],pts[i+1],low,high,paint,mat,l>.5?{kind:win,trim,bay:l,count:max(1,round(l/1.7)),w:min(1.15,l*.8),h:storey*.66,sill:storey*.2,floor:storey,tone:look.tone||0}:null)}
  moulding(trimSet,[...pts].reverse().reverse(),high,high+.24,.14,trim);
  const mid=at(u,0),peak=high+.24+(roof==='flat'?0:.7);skyTint.set(roof&&roof!=='flat'?roof:look.rc||'#5b595e');
  for(let i=0;i<pts.length-1;i++)roofFace(trimSet,[[pts[i][0],high+.24,pts[i][1]],[pts[i+1][0],high+.24,pts[i+1][1]],[mid[0],peak,mid[1]]],skyTint);
  if(from){skyTint.set(trim);roofFace(trimSet,pts.map(([x,z])=>[x,low,z]),skyTint)}else{const foot=solidFoot(hall,pts);solidPart(pts,foot,high-foot)}
}
// A round, eight-sided or square tower at u, v of the front, with a cone, a pyramid or a flat top.
function cornerTower(hall,{at,u=0,v=0,r=2.6,n=10,up=2,cap='cone',capH=4,win='one',c,wall,rc,t,turn,from,belt=true,count=1,corbel,bare}){ // `bare`: no windows above the roof
  const {set,trimSet,front,levels,look,name}=hall,[x,z]=at||front(u,v),s=hall.spot,ring=k=>n===4?oblong(axes(x,z,s.ux,s.uz),-k,k,-k,k):ringOf(x,z,k,n,turn??PI/n),q=ring(r),y0=elevation(x,z)-.8,trim=t||hall.trim,high=hall.top+up,color=c||hall.color,mat=wall?wallKinds[wall]:hall.kind;
  levels.forEach((y,i)=>{
    if(i&&i>=levels.length-1&&up<.2)return;const to=i<levels.length-1?levels[i+1]:high,h=to-y;
    if(h>.1)eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,y,to,color,mat,h>1.6&&!(bare&&i&&i===levels.length-1)?{kind:win,trim,bay:l/count,count,w:min(1.15,l/count*.72),h:min(2.1,h*.64),sill:min(.8,h*.2),floor:h,tone:look.tone||0}:null)});
    if(belt&&i)moulding(trimSet,q,y-.1,y+.1,.08,trim);
  });
  eachEdge(q,(a,b)=>hallWall(set,a,b,y0,hall.floor,look.baseColor||'#a59b8d',0,null));
  moulding(trimSet,q,high-.1,high+.26,corbel||.28,trim);const o=ring(r+.3),y=high+.26,slate=rc||look.rc||'#5b595e';
  if(cap==='flat')prism(trimSet,ring(r),high,high+.5,trim);
  else{eachEdge(o,(a,b)=>slopeFace(set,[[a[0],y,a[1]],[b[0],y,b[1]],[x,y+capH,z]],slate));lathe(trimSet,x,z,[[.1,y+capH-.3],[.06,y+capH+1.1],[0,y+capH+1.2]],5,['#6f7f78'])}
  const foot=solidFoot(hall,ring(r));partWall(ring(max(r,1.12)),foot,y,name);if(cap!=='flat')partWall(ring(max(r*.5,1.12)),foot,y+capH*.5,name);
}
// A middle part of a wall that steps forward a little, all the way up. `at` runs along the wall (u) and out of it (v).
function pavilion({look,set,trimSet,tall,levels,floor,top,color,trim,wall},at,v,{y,eaveAt,cornice}){
  const u=v.u??0,x0=u-v.w/2,x1=u+v.w/2,bay=look.bay||3.1,pts=[at(x0,0),at(x0,v.d),at(x1,v.d),at(x1,0)],mat=wallKinds[v.wall||look.w||'brick'],face=v.c||color;
  tall.forEach((h,i)=>{const y0=levels[i],k=[].concat(v.win??look.win??'sash'),w=k[min(i,k.length-1)],up=i===tall.length-1&&look.roof==='flat'?(look.par??.7):0,n=v.count??max(1,round(v.w/bay));
    for(let e=0;e<3;e++){
      const l=e===1?v.w:v.d;if(!i)hallWall(set,pts[e],pts[e+1],y,floor,look.baseColor||'#a59b8d',0,null);
      hallWall(set,pts[e],pts[e+1],y0,y0+h,face,mat,e===1&&w&&w!=='none'?{...paneOf(w,h,l/n,v.t||look.wt||trim,look,v.pane?.[w]||look.pane?.[w]),count:n}:null,y0);
      if(up)hallWall(set,pts[e],pts[e+1],y0+h,y0+h+up,face,mat,null);
    }});
  if(v.quoin)quoins(trimSet,pts,floor+.12,top-.3,v.quoin===true?trim:v.quoin);
  if(cornice){const w=look.ct||trim,o=(e,a,b)=>prism(trimSet,oblong(at,x0-e,x1+e,-.1,v.d+e),a,b,w);o(.07,eaveAt-.38,eaveAt);o(look.corDeep||.35,eaveAt,eaveAt+.36)}
  for(const i of look.belt||[])prism(trimSet,oblong(at,x0-.09,x1+.09,-.05,v.d+.09),levels[i]-.14,levels[i]+.14,look.beltColor||trim);
  if(v.d>.6)solidPart(pts,wall.base,top-wall.base);
}
// Letters on the front: [text, u, height above the floor, width, ink, paper].
function hallSign(hall,[text,u,y,w,ink='#f4ecd8',paper='#4c3329',h=.7]){
  const {spot,floor}=hall,[x,z]=hall.front(u,.12),g=group(campus,x,0,z,atan2(spot.nx,spot.nz));g.userData.base=0;
  sheetPlane(g,sheetFace(min(900,round(w*76)),56,letter(text,ink,paper,'Georgia,serif',38)),0,floor+y,.02,w,h);
}
