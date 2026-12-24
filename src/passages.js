// Ways through buildings: arches and open ground floors, from tools/passages.py. Each is a straight strip from (x,z),
// l metres long and `half` wide to each side, open up to `top`. At a building that a passage crosses, everything drawn
// below its ceiling is cut away and the inside is lined; the walls in the grid are cut into the pieces on either side
// and a piece overhead, whose `underside` lets walkers, wheels, webs and the camera pass below.
const passages=campusData.passages.map(([name,kind,w,top,line])=>{
  const [x,z,X,Z]=unpack(line),l=hypot(X-x,Z-z),ux=(X-x)/l,uz=(Z-z)/l,half=w/20,arch=kind==='a';top/=10;
  const p={name:name||'',arch,half,top,x,z,l,ux,uz,spring:arch?top-half:top,at:(u,v)=>[x+ux*u-uz*v,z+uz*u+ux*v],along:(a,b)=>(a-x)*ux+(b-z)*uz,across:(a,b)=>(b-z)*ux-(a-x)*uz};
  // What a shoulder's width from the side leaves free under an arch.
  p.clear=arch?p.spring+sqrt(half*half-(half-.55)**2):top;
  p.roofAt=v=>arch?p.spring+sqrt(max(0,half*half-v*v)):top;
  const xs=[],zs=[];for(const u of [0,l])for(const v of [-half,half]){const [a,b]=p.at(u,v);xs.push(a);zs.push(b)}
  Object.assign(p,{l0:min(...xs),r0:max(...xs),n0:min(...zs),s0:max(...zs)});
  // The opening's outline seen from its end, as half-planes a*v+b*y<=c.
  p.rim=[[-1,0,half],[1,0,half]];
  if(arch)for(let i=0;i<6;i++){const m=(i+.5)*PI/6,k=half*cos(PI/12);p.rim.push([cos(m),sin(m),p.spring*sin(m)+k])}
  else p.rim.push([0,1,top]);
  return p;
});
// How each looks inside: wall and ceiling colours, `glass` sides, columns [u, v] and a door [u, side].
const passageLooks={
  'Sidney Frank Hall':{glass:'#d3dcda',wall:'#8d9a9b',roof:'#d9ddd8',rim:'#c9d0ce'},
  'Grimshaw-Gudewicz Biomedical Building':{wall:'#a2523c',roof:'#cfc8bb',rim:'#d5cbb9'},
  'Champlin Hall':{wall:'#8f4a3a',roof:'#e2dccd',rim:'#d6cdbd',columns:[[.95,-2.1],[.95,2.1],[4.25,-2.1],[4.25,2.1],[7.55,-2.1],[7.55,2.1]],column:'#ded6c6',door:[4.25,-1],sign:'MoChamp'},
  'Everett-Poland Building':{wall:'#8a493a',roof:'#d8ccb4',rim:'#6f382c'},
  Wayland:{wall:'#94503d',roof:'#d8ccb4'},
  'Chen Family Hall':{glass:'#2f2d2e',wall:'#5b4a41',roof:'#b98a5c',rim:'#4a4543',slats:true},
  'College Building':{wall:'#91472f',roof:'#d9cbb0'},
  'Chace Center':{wall:'#a5573c',roof:'#cfcac0',rim:'#b3bfc3'},
  'SoMain Barn Building':{wall:'#8d3f33',roof:'#b48a5e',rim:'#6e7275',wood:true},
  'Engineering Research Center':{glass:'#91a0a7',wall:'#34454f',roof:'#c9cdc8',columns:[[1.2,-1.9],[6,-1.9],[10.8,-1.9],[15.6,-1.9]],column:'#d9d9cf'},
  'Orwig Music Hall':{wall:'#9c4636',roof:'#d8ccb4',rim:'#dccfb6'}
};
const passageCells=(b,pad=0)=>passages.filter(p=>b.r>p.l0-pad&&b.l<p.r0+pad&&b.s>p.n0-pad&&b.n<p.s0+pad);

// ---------- Collision
// Cut a simple outline along the line where g is 0, but only along the chords that `keep` wants: a list of outlines.
function chordCut(list,g,h,keep){
  const ring=[],hits=[],n=list.length;
  const value=list.map(q=>{const d=g(q);return abs(d)<1e-6?1e-6:d});
  list.forEach((q,i)=>{
    ring.push(q);const r=list[(i+1)%n],a=value[i],b=value[(i+1)%n];
    if(a>0!==b>0){const t=a/(a-b),c=[lerp(q[0],r[0],t),lerp(q[1],r[1],t)];c.h=h(c);ring.push(c);hits.push(c)}
  });
  hits.sort((a,b)=>a.h-b.h);let loops=[ring];
  for(let i=0;i<hits.length-1;i+=2){
    const a=hits[i],b=hits[i+1];if(!keep(a.h,b.h))continue;
    loops=loops.flatMap(o=>{
      const i=o.indexOf(a),j=o.indexOf(b);if(i<0||j<0)return [o];
      const s=min(i,j),e=max(i,j);return [o.slice(s,e+1),[...o.slice(e),...o.slice(0,s+1)]];
    });
  }
  return loops;
}
const ringArea=q=>q.reduce((s,a,i)=>{const b=q[(i+1)%q.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
// The part of an outline under a passage's ceiling, and what is left of it on either side.
function cutOutline(p,list){
  const overlaps=(a,b)=>min(b,p.l)-max(a,0)>.05,any=()=>true,u=q=>p.along(...q),v=q=>p.across(...q);
  let loops=[list];
  for(const s of [-1,1])loops=loops.flatMap(o=>chordCut(o,q=>v(q)*s-p.half,u,overlaps));
  const within=o=>{const m=o.map(v);return max(...m)<p.half+.02&&min(...m)>-p.half-.02};
  loops=loops.flatMap(o=>within(o)?chordCut(o,u,v,any).flatMap(o=>chordCut(o,q=>u(q)-p.l,v,any)):[o]);
  const inner=[],outer=[];
  for(const o of loops){if(abs(ringArea(o))<.02)continue;const m=o.map(u);(within(o)&&min(...m)>-.02&&max(...m)<p.l+.02?inner:outer).push(o)}
  return {inner,outer};
}
function wallPiece(b,list,underside){
  const w=Object.create(b),xs=list.map(q=>q[0]),zs=list.map(q=>q[1]);
  w.poly=new Float32Array(list.flat());w.l=min(...xs);w.r=max(...xs);w.n=min(...zs);w.s=max(...zs);w.whole=b;
  if(underside!==undefined)w.underside=underside;
  return w;
}
// The walls that stand in the grid for `b`: itself, or its pieces around the passages through it.
function openedWall(b){
  if(!b.poly||b.trunk||b.car||b.base===undefined||b.h<2.6||b.underside)return [b];
  let parts=[b];
  for(const p of passageCells(b)){
    if(b.name&&b.name!==p.name||b.base+b.h<p.top+.05||b.base>p.clear-.3)continue;
    parts=parts.flatMap(w=>{
      if(w.underside!==undefined)return [w];
      const {inner,outer}=cutOutline(p,pairsOf(w.poly));
      return inner.length?[...outer.map(o=>wallPiece(b,o)),...inner.map(o=>wallPiece(b,o,p.clear-b.base))]:[w];
    });
  }
  return parts;
}
// A wall whose outline has changed goes into the grid again.
function reopenWall(b){
  if(!passageCells(b).length)return;
  for(const [k,list] of wallGrid)if(list.some(w=>w===b||w.whole===b))wallGrid.set(k,list.filter(w=>w!==b&&w.whole!==b));
  addWall(b);
}
// The lowest ceiling over a circle, in world height: Infinity under the open sky.
function ceilingOver(x,z,r=.5){
  let low=Infinity;
  for(const b of wallsAt(x,z))if(b.underside!==undefined&&touching(b,x,z,r))low=min(low,b.base+b.underside);
  return low;
}
// Whether a point is inside a passage, with a building overhead.
const underPassage=(x,z)=>passages.some(p=>{if(x<p.l0||x>p.r0||z<p.n0||z>p.s0)return false;const u=p.along(x,z);return u>0&&u<p.l&&abs(p.across(x,z))<p.half});

// ---------- Drawing
const passageSets=['hall','roof','door','brick','clap','office'];
const passageSizes=[['pos',3],['nor',3],['uv',2],['col',3],['pane',4],['grid',4],['trim',3]];
function surfaceMarks(){
  const marks=new Map();
  for(const c of chunks.values())for(const [name,set] of c.sets)if(passageSets.includes(name))marks.set(set,set.pos.length/3);
  return marks;
}
// A convex polygon on either side of a line: [where f<=0, where f>0].
function halves(poly,f){
  const low=[],high=[],d=poly.map(f);
  poly.forEach((q,i)=>{
    const j=(i+1)%poly.length,r=poly[j],a=d[i],b=d[j];(a<=0?low:high).push(q);
    if(a<=0!==b<=0){const t=a/(a-b),c=q.map((v,k)=>v+(r[k]-v)*t);low.push(c);high.push(c)}
  });
  return [low.length>2?low:null,high.length>2?high:null];
}
// Take the opening out of every triangle drawn since `marks`. A vertex is its place, then its other values.
function carvePassage(p,marks){
  for(const c of chunks.values())for(const [name,set] of c.sets){
    const from=marks.get(set)??0,n=set.pos.length/3;if(!passageSets.includes(name)||n===from)continue;
    const keys=passageSizes.filter(([k,s])=>set[k]?.length===n*s),old=keys.map(([k,s])=>set[k].splice(from*s));
    const put=q=>{let at=0;for(const [k,s] of keys){for(let i=0;i<s;i++)set[k].push(q[at+i]);at+=s}};
    const uvAt=(set.nor.length||old[keys.findIndex(([k])=>k==='nor')]?.length?6:3),paneAt=uvAt+5,lift=p.top+.02;
    for(let t=0;t<n-from;t+=3){
      const tri=[0,1,2].map(i=>keys.flatMap(([,s],k)=>old[k].slice((t+i)*s,(t+i)*s+s)));
      const u=tri.map(q=>p.along(q[0],q[2])),v=tri.map(q=>p.across(q[0],q[2]));
      if(max(...u)<-.5||min(...u)>p.l+.5||max(...v)<-p.half-3||min(...v)>p.half+3||min(tri[0][1],tri[1][1],tri[2][1])>lift+1){tri.forEach(put);continue}
      let todo=[tri];
      const art=name==='hall'?tri[0][paneAt]>-.5&&tri[0][paneAt+1]<.97?[tri[0][paneAt+4],tri[0][paneAt+5],tri[0][paneAt+1],tri[0][paneAt+2]]:null:name==='brick'||name==='clap'?[.25,.25,.5,.2]:name==='office'?[.25,.25,.9,.15]:null;
      if(art)todo=blankWindows(p,tri,art,uvAt,name==='hall'?q=>{q[paneAt]=-1}:q=>{q[uvAt]=plainU});
      for(const poly of todo)for(const o of openShape(p,poly))for(let i=1;i<o.length-1;i++){put(o[0]);put(o[i]);put(o[i+1])}
    }
  }
}
const spread=q=>{let s=0;for(let i=1;i<q.length-1;i++){const [a,b,c]=[q[0],q[i],q[i+1]],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2];s+=hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X)/2}return s};
// Windows that the opening would cut in two give way to plain wall. `art` is the bay and floor of the window pattern,
// how much of a bay the glass takes and how high its sill is.
function blankWindows(p,tri,[bay,floor,wide,sill],uvAt,blank){
  // How far a step along and up the pattern goes across the passage and up the wall.
  const [a,b,c]=tri,s1=b[uvAt]-a[uvAt],t1=b[uvAt+1]-a[uvAt+1],s2=c[uvAt]-a[uvAt],t2=c[uvAt+1]-a[uvAt+1],det=s1*t2-t1*s2;if(abs(det)<1e-9)return [tri];
  const grade=g=>{const d1=g(b)-g(a),d2=g(c)-g(a);return [(d1*t2-t1*d2)/det,(s1*d2-d1*s2)/det]};
  const over=q=>p.across(q[0],q[2]),[vs]=grade(over),[,yt]=grade(q=>q[1]);if(abs(vs)<.3/bay*.25&&abs(vs)<.3||abs(yt)<1e-6)return [tri];
  const at=v=>a[uvAt]+(v-over(a))/vs,ends=[at(-p.half-.15),at(p.half+.15)].sort((m,n)=>m-n),high=a[uvAt+1]+(p.top+.15-a[1])/yt;
  const first=Math.ceil(ends[0]/bay-.5-wide/2),last=Math.floor(ends[1]/bay-.5+wide/2),row=Math.floor(high/floor-sill);if(first>last)return [tri];
  const out=[];let inside=tri;
  for(const f of [q=>first*bay-q[uvAt],q=>q[uvAt]-(last+1)*bay,q=>q[uvAt+1]-(row+1)*floor]){const [low,far]=halves(inside,f);if(far)out.push(far);inside=low;if(!low)break}
  if(inside){inside=inside.map(q=>[...q]);inside.forEach(blank);out.push(inside)}
  return out;
}
// Where a line along the passage, `v` from its middle, runs inside an outline: pairs of distances.
function spansInside(p,list,v){
  const hits=[];
  list.forEach((q,i)=>{
    const r=list[(i+1)%list.length],a=p.across(...q)-v,b=p.across(...r)-v;if(a>0===b>0)return;
    hits.push(lerp(p.along(...q),p.along(...r),a/(a-b)));
  });
  hits.sort((a,b)=>a-b);const out=[];
  for(let i=0;i<hits.length-1;i+=2){const a=max(0,hits[i]),b=min(p.l,hits[i+1]);if(b-a>.1)out.push([a,b])}
  return out;
}
// The band round each mouth, before the opening is cut out of it.
function rimPassage(p,list,look){
  if(!look.rim)return;
  eachEdge(list,(a,b)=>{
    const va=p.across(...a),vb=p.across(...b);if(va>0===vb>0)return;
    const t=va/(va-vb),x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),u=p.along(x,z);if(u<-.4||u>p.l+.4)return;
    const L=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,f=(s,v)=>[x+dx*s+dz*v,z+dz*s-dx*v],set=surface(chunkAt(x,z),'roof'),k=p.half/max(.5,abs(p.ux*dz-p.uz*dx)),low=elevation(x,z)-.5;
    if(p.arch){archPanel(set,f,0,.1,k+.3,low,p.top+.3,look.rim);const y=p.top-.04;prism(set,oblong(f,-.17,.17,-.02,-.17).reverse(),y,y+.55,look.rim)}
    else{
      const s=max(-t*L-.05,-k-.3),e=min((1-t)*L+.05,k+.3);
      prism(set,oblong(f,s,e,-.05,.14),p.top-.02,p.top+.34,look.rim);skyTint.set(look.rim);roofFace(set,oblong(f,s,e,-.05,.14).map(([x,z])=>[x,p.top-.02,z]),skyTint);
    }
  });
}
// Side walls, ceiling, lamps and columns.
function linePassage(p,list,look){
  const [mx,mz]=p.at(p.l/2,0),set=hallSurface(mx,mz),trims=surface(chunkAt(mx,mz),'roof'),brick=look.wall||'#9c5a47',roof=look.roof||'#cfc6b6',kind=look.wood?wallKinds.clap:look.glass?wallKinds.panel:wallKinds.brick,out=p.arch?.1:0;
  for(const s of [-1,1])for(const [a,b] of spansInside(p,list,s*(p.half+.06))){
    const q=[p.at(a-out,s*p.half),p.at(b+out,s*p.half)];if(s<0)q.reverse();
    let low=Infinity;for(let u=a;u<=b;u+=2)low=min(low,elevation(...p.at(u,s*p.half)));low=min(low,elevation(...p.at(b,s*p.half)))-.4;
    if(look.glass){const h=p.top-low;hallWall(set,q[0],q[1],low,p.top,look.wall,kind,{kind:'curtain',trim:look.glass,bay:2.4,floor:h,w:2.4,h,sill:0,tone:1},low)}
    else hallWall(set,q[0],q[1],low,p.spring,brick,kind,null);
  }
  const dark='#'+new T.Color(roof).multiplyScalar(.86).getHexString();
  if(p.arch){
    const rib=i=>{const a=i*PI/6,v=p.half*cos(a),y=p.spring+p.half*sin(a),e=spansInside(p,list,clamp(v,-p.half+.02,p.half-.02));return [v,y,e[0]]};
    for(let i=0;i<6;i++){
      const [v,y,e]=rib(i),[V,Y,E]=rib(i+1);if(!e||!E)continue;skyTint.set(i%2?roof:dark);
      const A=p.at(e[0]-.1,v),B=p.at(e[1]+.1,v),C=p.at(E[1]+.1,V),D=p.at(E[0]-.1,V);
      roofFace(trims,[[A[0],y,A[1]],[B[0],y,B[1]],[C[0],Y,C[1]],[D[0],Y,D[1]]],skyTint);
    }
  }else for(const o of cutOutline(p,list).inner){
    skyTint.set(dark);triangles(o.flat(),[],f=>roofFace(trims,f.map(([x,z])=>[x,p.top,z]),skyTint));
    if(look.slats){skyTint.set(roof);for(let v=-p.half+.35;v<p.half;v+=.5)for(const [a,b] of spansInside(p,list,v))roofFace(trims,oblong(p.at,a,b,v-.13,v+.13).map(([x,z])=>[x,p.top-.05,z]),skyTint)}
  }
  // Lamps under the ceiling, along the middle.
  const [span]=spansInside(p,list,0).sort((a,b)=>b[1]-b[0]-a[1]+a[0]);
  if(span){
    const l=span[1]-span[0],n=max(1,round(l/6));
    for(let i=0;i<n;i++){
      const u=span[0]+(i+.5)*l/n,[x,z]=p.at(u,0),o=(k,m=k)=>oblong(p.at,u-k,u+k,-m,m),y=p.top;
      if(p.arch){prism(trims,o(.02),y-.5,y,'#26262a',false);prism(trims,o(.17),y-.56,y-.5,'#26262a');prism(trims,o(.13),y-.92,y-.56,'#f0c766');prism(trims,o(.15),y-.97,y-.92,'#26262a')}
      else{prism(trims,o(.62,.13),y-.09,y,'#f7dc98',false);skyTint.set('#ffe9b4');roofFace(trims,o(.62,.13).map(([x,z])=>[x,y-.09,z]),skyTint)}
      lamps.push({x,z,parent:campus,y:y-(p.arch?.75:.35)-elevation(x,z),size:p.arch?2.6:3});
    }
  }
  // Its name over both mouths, and on a board that hangs across the middle.
  if(look.sign){
    const paper='#4a2a20',ink='#f6e7c4',face=sheetFace(640,128,letter(look.sign,ink,paper,'Georgia,serif',92)),board=(u,v,y,w,h,out)=>{
      const [x,z]=p.at(u,v),g=group(campus,x,0,z,atan2(p.ux*out,p.uz*out));g.userData.base=0;box(g,paper,0,y,-.05,w+.12,h+.12,.1);for(const s of [-1,1])box(g,'#c9973f',0,y+s*(h/2+.03),.004,w+.12,.04,.03);sheetPlane(g,face,0,y,.012,w,h);return g;
    };
    const edge=[span[0],span[1]];
    board(edge[0]-.2,0,p.top+.62,3.3,.66,-1);board(edge[1]+.2,0,p.top+.62,3.3,.66,1);
    for(const s of [-1,1]){const g=board(p.l/2+s*.8+s*.06,0,p.top-.42,2.7,.54,s);if(s>0)for(const k of [-1,1])box(g,'#2b2a2e',k*1.1,p.top-.06,-.05,.05,.16,.05)}
  }
  for(const [u,v] of look.columns||[]){
    const q=oblong(p.at,u-.22,u+.22,v-.22,v+.22),low=elevation(...p.at(u,v))-.4;prism(trims,q,low,p.top,look.column||roof,false);
    const xs=q.map(a=>a[0]),zs=q.map(a=>a[1]),l=min(...xs),r=max(...xs),n=min(...zs),s=max(...zs),post={x:(l+r)/2,z:(n+s)/2,l,r,n,s,w:r-l,d:s-n,h:p.top-low,base:low,poly:new Float32Array(q.flat()),placed:true,name:''};
    barriers.push(post);standWall(post);
  }
  if(look.door){
    const [u,s]=look.door,a=p.at(u,-s*(p.half+.02)),f=(k,v)=>[a[0]+p.ux*k-p.uz*v*s,a[1]+p.uz*k+p.ux*v*s],y=elevation(...f(0,.4)),d=surface(chunkAt(a[0],a[1]),'door');
    doorBox(d,f,0,.02,.12,1.1,y-.2,y+2.62,'#4a4b4d');for(const k of [-.5,.5])doorBox(d,f,k,.1,.15,.42,y+.08,y+2.4,'#7fa0ad');
  }
}
// Where the surfaces end before a building with passages is drawn; null for all others.
const openMarks=(list,name)=>passages.some(p=>p.name===name&&passageCells({l:min(...list.map(q=>q[0])),r:max(...list.map(q=>q[0])),n:min(...list.map(q=>q[1])),s:max(...list.map(q=>q[1]))}).includes(p))?surfaceMarks():null;
// What raiseBlock() draws between `marks` and now belongs to one building; open it.
function openPassages(list,name,marks){
  for(const p of passageCells({l:min(...list.map(q=>q[0])),r:max(...list.map(q=>q[0])),n:min(...list.map(q=>q[1])),s:max(...list.map(q=>q[1]))})){
    if(name!==p.name)continue;
    const look=passageLooks[name]||{wall:'#a08a78',roof:'#cfc6b6',rim:'#cfc4b0',...p.look};
    rimPassage(p,list,look);carvePassage(p,marks);linePassage(p,list,look);
  }
}
// Paving from wall to wall. The path through is one of the map's walks and lies on top.
function pavePassages(){
  for(const p of passages){const q=[[0,-p.half],[p.l,-p.half],[p.l,p.half],[0,p.half]].flatMap(a=>p.at(...a));drape(q,'street','#c3b8a4',.03)}
}
// A doorway keeps clear of a passage's mouth.
function besidePassage(s){
  for(const p of passages){
    const u=p.along(s.x,s.z),v=p.across(s.x,s.z);if(u<-1.5||u>p.l+1.5||abs(v)>p.half+1.9||abs(p.ux*s.nx+p.uz*s.nz)<.5)continue;
    const way=(s.ux*-p.uz+s.uz*p.ux)>0?1:-1;
    for(const side of [v<0?-1:1,v<0?1:-1]){const to=side*way*(p.half+2.4)-v*way-s.mid;if(abs(to)<s.l/2-1)return slide(s,to)}
  }
  return s;
}

// ---------- Under a ceiling
// How high above the ground feet or wheels can rise here before the head meets a ceiling.
const headroom=(x,z,r=.5)=>ceilingOver(x,z,r)-elevation(x,z)-2.29;
// The glider needs open sky: step out at the nearer mouth.
function leavePassage(){
  for(const p of passages){
    const u=p.along(player.x,player.z);if(u<-1||u>p.l+1||abs(p.across(player.x,player.z))>p.half+1)continue;
    const [x,z]=p.at(u<p.l/2?-3:p.l+3,0);player.x=x;player.z=z;
  }
}
// Where a line leaves a wall it has entered at `start`: 1 if it ends inside.
function leavesWall(b,x,z,dx,dz,start,pad){
  for(let u=start+.04;u<1;u+=.04)if(!touching(b,x+dx*u,z+dz*u,pad))return u;
  return 1;
}
// Lower the camera's arm so that it passes out below the ceiling, and let it rise again gently.
const lowArm={drop:0,time:0,x:0,z:0};
function duckCamera(anchor,arm){
  let cap=Infinity;const X=anchor.x+arm.x,Z=anchor.z+arm.z,near={l:min(anchor.x,X),r:max(anchor.x,X),n:min(anchor.z,Z),s:max(anchor.z,Z)};
  if(passageCells(near).length)for(const b of wallsIn(near.l,near.r,near.n,near.s)){
    const under=b.base+b.underside-.36;if(!b.whole||!(under>anchor.y))continue;
    const start=entersWall(b,anchor.x,anchor.z,arm.x,arm.z,.1);if(start>=1)continue;
    cap=min(cap,(under-anchor.y)/leavesWall(b,anchor.x,anchor.z,arm.x,arm.z,start,.1));
  }
  for(const w of cameraAwnings)if(X>w.l-.5&&X<w.r+.5&&Z>w.n-.5&&Z<w.s+.5&&anchor.y<w.base+2.3)cap=min(cap,w.base+1.8-anchor.y);
  const drop=max(0,arm.y-cap),dt=state.time-lowArm.time;
  lowArm.drop=dt<0||dt>.5||hypot(player.x-lowArm.x,player.z-lowArm.z)>4?drop:lerp(lowArm.drop,drop,1-Math.exp(-dt*7));
  if(lowArm.drop<.002)lowArm.drop=0;
  Object.assign(lowArm,{time:state.time,x:player.x,z:player.z});
  if(lowArm.drop){arm.y-=lowArm.drop;clearStreet(anchor,arm)}
}
// How far along its arm the camera can go under a ceiling: 1 if all the way.
function underCeiling(b,anchor,arm,start){
  const rise=b.base+b.underside-.26-anchor.y;
  if(rise<=0)return start;
  if(arm.y*start>rise)return start;
  const meets=arm.y>0?rise/arm.y:Infinity;
  return meets<leavesWall(b,anchor.x,anchor.z,arm.x,arm.z,start,.1)?meets:1;
}

// The Engineering Research Center is a model of its own: cut the opening out of its meshes, once they stand in place.
function openModel(p){
  campus.updateWorldMatrix(true,true);const ball=new T.Sphere(),found=[];
  campus.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh)return;let g=o;while(g&&!g.userData.within)g=g.parent;if(g)return;
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
    const u=p.along(ball.center.x,ball.center.z),v=p.across(ball.center.x,ball.center.z),r=ball.radius;
    if(u+r>-.5&&u-r<p.l+.5&&abs(v)<r+p.half&&ball.center.y-r<p.top)found.push(o);
  });
  const back=new T.Matrix4(),at=V();
  for(const o of found){
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry,{position,normal,uv}=geo.attributes,out=[],vertex=i=>{at.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);return [at.x,at.y,at.z,normal.getX(i),normal.getY(i),normal.getZ(i),...uv?[uv.getX(i),uv.getY(i)]:[]]};let cut=false;
    for(let i=0;i<position.count;i+=3){
      const tri=[vertex(i),vertex(i+1),vertex(i+2)],kept=openShape(p,tri);if(kept[0]!==tri)cut=true;
      for(const q of kept)for(let j=1;j<q.length-1;j++)out.push(q[0],q[j],q[j+1]);
    }
    if(!cut)continue;
    if(!out.length){o.visible=false;o.parent.remove(o);continue}
    back.copy(o.matrixWorld).invert();const g=new T.BufferGeometry(),flat=f=>out.flatMap(f);
    g.setAttribute('position',new T.Float32BufferAttribute(flat(q=>{at.set(q[0],q[1],q[2]).applyMatrix4(back);return [at.x,at.y,at.z]}),3));
    g.setAttribute('normal',new T.Float32BufferAttribute(flat(q=>[q[3],q[4],q[5]]),3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(flat(q=>[q[6],q[7]]),2));
    o.geometry=g;
  }
}
// What is left of a convex polygon outside the opening: itself if they don't meet.
function openShape(p,poly){
  let inside=poly;const kept=[];
  for(const f of [q=>-.4-p.along(q[0],q[2]),q=>p.along(q[0],q[2])-p.l-.4,...p.rim.map(([a,b,c])=>q=>a*p.across(q[0],q[2])+b*q[1]-c)]){
    const [low,high]=halves(inside,f);if(high)kept.push(high);inside=low;if(!low)return [poly];
  }
  return spread(inside)>2e-4?kept:[poly];
}
