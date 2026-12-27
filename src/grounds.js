// What lies between the buildings: granite kerbs along the streets, coursed walls,
// clipped hedges, beds of shrubs before the halls, evergreens, courts and parking bays. Everything here goes into the
// surfaces that the city already draws (see surface() in ground.js), so it costs no draw calls of its own.
// The random numbers are this file's own: nothing here moves a tree, a shop or a car that was there before.

// ---------- Snow lies on roofs, sills, hedges and steps in winter: on whatever faces up.
const snowCover={value:0};
const snowLook=`{float lies=inverseTransformDirection(normal,viewMatrix).y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.92,.95),snowCover*smoothstep(.52,.8,lies)*.92);}`;
for(const m of [roofMat,doorMat])m.onBeforeCompile=s=>{
  s.uniforms.snowCover=snowCover;
  s.fragmentShader='uniform float snowCover;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+snowLook);
};

// ---------- Which streets and walks are near a point: pieces [x, z, X, Z, half width, kind], by squares of 16 m.
const wayGrid=new Map();
function gridWays(){
  const put=(p,half,kind)=>{
    for(let i=0;i<p.length-2;i+=2){
      const s=[p[i],p[i+1],p[i+2],p[i+3],half,kind],pad=half+4;
      for(let a=floor((min(s[0],s[2])-pad)/16);a<=floor((max(s[0],s[2])+pad)/16);a++)for(let b=floor((min(s[1],s[3])-pad)/16);b<=floor((max(s[1],s[3])+pad)/16);b++){
        const k=a*4096+b;if(!wayGrid.has(k))wayGrid.set(k,[]);wayGrid.get(k).push(s);
      }
    }
  };
  for(const r of roads)if(!/Tunnel/.test(r.name))put(r.p,r.w/2,r.k==='v'?'v':r);
  for(const w of walks)put(w.p,w.w/2,w.k);
}
// The gap between a point and the nearest of these ways, up to 4 m.
function wayGap(x,z,counts=null){
  let best=4;for(const s of wayGrid.get(floor(x/16)*4096+floor(z/16))??noWalls)if(!counts||counts(s[5]))best=min(best,segmentGap(x,z,s));
  return best;
}

// ---------- Kerbs
const graniteTones=['#cbc4b8','#bfb8ad','#d3ccc0'],quadTint=new T.Color();
function layKerbs(){
  const high=.14,wide=.2;
  for(const r of roads){
    if(!'pstru'.includes(r.k)||r.bridge||/Tunnel/.test(r.name))continue;
    const [mx,mz]=[r.p[0],r.p[1]];if(mx<-500||mx>640||mz<-700||mz>560)continue;
    for(const side of [-1,1]){
      const p=offsetLine(r.p,side*(r.w/2+wide/2));
      for(let i=0;i<p.length-2;i+=2){
        const x=p[i],z=p[i+1],dx=p[i+2]-x,dz=p[i+3]-z,l=hypot(dx,dz);if(l<.4)continue;
        const n=max(1,round(l/.8)),open=[];
        for(let k=0;k<n;k++){
          const X=x+dx*(k+.5)/n,Z=z+dz*(k+.5)/n;let ok=true;
          for(const s of wayGrid.get(floor(X/16)*4096+floor(Z/16))??noWalls){
            if(s[5]===r)continue;
            // Streets and drives run through; at a crossing the kerb is let down.
            const gap=s[5]==='x'?segmentGap(X,Z,s)-(s[4]<1.5?1.75-s[4]:.2):typeof s[5]==='object'||s[5]==='v'?segmentGap(X,Z,s)-.4:1; // No end of a piece reaches into the other street.
            if(gap<0){ok=false;break}
          }
          open.push(ok);
        }
        const nx=-dz/l*side,nz=dx/l*side,set=surface(chunkAt(x+dx/2,z+dz/2),'door');
        for(let k=0;k<n;){
          // No single stone is left standing between two gaps.
          if(!open[k]||k&&k<n-1&&!open[k-1]&&!open[k+1]){k++;continue}
          let e=k;while(e<n&&open[e]&&e-k<6)e++;
          const a=k/n,b=e/n,ax=x+dx*a,az=z+dz*a,bx=x+dx*b,bz=z+dz*b,ya=elevation(ax,az),yb=elevation(bx,bz),h=wide/2;
          quadTint.set(graniteTones[(k+i+(side>0?1:0))%3]);
          const P=(X,Z,y,v)=>[X+nx*v,y,Z+nz*v];
          roofFace(set,[P(ax,az,ya,-h),P(bx,bz,yb,-h),P(bx,bz,yb+high,-h),P(ax,az,ya+high,-h)],quadTint);
          roofFace(set,[P(ax,az,ya+high,-h),P(bx,bz,yb+high,-h),P(bx,bz,yb+high,h),P(ax,az,ya+high,h)],quadTint);
          roofFace(set,[P(bx,bz,yb,h),P(ax,az,ya,h),P(ax,az,ya+high,h),P(bx,bz,yb+high,h)],quadTint);
          k=e;
        }
      }
    }
  }
}

// ---------- Low walls and hedges of the map, one straight piece at a time.
const wallStuff={brick:['#9a4f3f','brick','#cfc4b2'],stone:['#a59c90','rubble','#c9c0b1'],pale:['#b9ae9f','concrete','#d2c8b8']};
// Brown's quads have brick walls with a stone cap; the science blocks concrete; the old streets rough stone.
const stuffAt=(x,z)=>x>120&&x<231&&z>270&&z<380?'brick':x>245&&x<345&&z>-110&&z<-15||x>395&&z<-390||x<-420?'pale':onCampus(x,z)&&!(x<30&&z>90)?'brick':'stone';
function gardenWall(a,b,h,half,roofs,stuff=wallStuff[stuffAt(a[0],a[1])]){
  const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)return;
  const [color,skin,cap]=stuff,set=hallSurface(a[0],a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,ga=elevation(...a),gb=elevation(...b);
  const P=(p,v,y)=>[p[0]-uz*v,y,p[1]+ux*v];
  // hallFace takes [x, y, z, along, up]: the courses follow the slope of the street.
  const side=s=>{const q=[[...P(a,s*half,ga-.3),0,-.3],[...P(b,s*half,gb-.3),l,-.3],[...P(b,s*half,gb+h-.1),l,h-.1],[...P(a,s*half,ga+h-.1),0,h-.1]];hallFace(set,s>0?q:q.reverse(),color,wallKinds[skin])};
  side(1);side(-1);
  for(const [p,g] of [[a,ga],[b,gb]])hallFace(set,[[...P(p,-half,g-.3),0,0],[...P(p,half,g-.3),half*2,0],[...P(p,half,g+h-.1),half*2,h],[...P(p,-half,g+h-.1),0,h]],color,wallKinds[skin]);
  quadTint.set(cap);const w=half+.06;
  roofFace(roofs,[P(a,-w,ga+h),P(b,-w,gb+h),P(b,w,gb+h),P(a,w,ga+h)],quadTint);
  for(const s of [-1,1])roofFace(roofs,[P(a,s*w,ga+h-.12),P(b,s*w,gb+h-.12),P(b,s*w,gb+h),P(a,s*w,ga+h)],quadTint);
  for(const [p,g] of [[a,ga],[b,gb]])roofFace(roofs,[P(p,-w,g+h-.12),P(p,w,g+h-.12),P(p,w,g+h),P(p,-w,g+h)],quadTint);
}
// A clipped hedge, never quite even.
const hedgeTones=['#4f7436','#587d3b','#4a6d35','#5f8440'],bedRandom=penRandom(4711);
function clippedHedge(set,a,b,h,half,r=bedRandom){
  const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.2)return;
  const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,n=max(1,round(l/1.3)),ring=t=>{
    const x=a[0]+ux*l*t,z=a[1]+uz*l*t,y=elevation(x,z),k=1+(r()-.5)*.16,t2=h+(r()-.5)*.14,w=half*k;
    return [[-w,-.1],[-w*1.04,t2*.72],[-w*.62,t2],[w*.62,t2],[w*1.04,t2*.72],[w,-.1]].map(([v,q])=>[x-uz*v,y+q,z+ux*v]);
  };
  let last=ring(0);const end=q=>{quadTint.set(hedgeTones[2]);roofFace(set,q,quadTint)};end(last);
  for(let i=1;i<=n;i++){
    const next=ring(i/n);
    for(let k=0;k<5;k++){quadTint.set(hedgeTones[floor(r()*4)]);if(k===2)quadTint.multiplyScalar(1.18);roofFace(set,[last[k],next[k],next[k+1],last[k+1]],quadTint)}
    last=next;
  }
  end(last);
}

// ---------- Shrubs, in beds of bark along the walls of the halls
// Lumpy domes: for the halls three of two staggered rings with a cap, for the gardens of the houses three simpler ones.
// There are thousands of them, so each has as few faces as its outline allows.
const domes=[0,1,2,3,4,5].map(v=>{
  const r=penRandom(90+v),n=v<3?6:5,rows=v<3?[[-.72,.8],[.22,1.04],[.84,.56]]:[[-.72,.86],[.5,.86]],list=[];
  const rings=rows.map(([y,w],i)=>Array.from({length:n},(_,k)=>{const a=(k+i/2)*TAU/n,q=w*(.88+r()*.24);return [cos(a)*q,y+(i?(r()-.5)*.2:0),sin(a)*q]})),top=[(r()-.5)*.2,1.04,(r()-.5)*.2];
  for(let i=0;i<rings.length;i++)for(let k=0;k<n;k++){
    const a=rings[i][k],b=rings[i][(k+1)%n],up=rings[i+1];
    if(up)list.push([a,up[k],b],[b,up[k],up[(k+1)%n]]);else list.push([a,top,b]);
  }
  return list;
});
// Arborvitae clipped to rounded cones, shoulder to shoulder before the terraces of Hughes Court, and the low box hedges beside them,
// where the photographs from the air of 2025 and 2026 show them: [x, z, X, Z, height, and half the width of a box hedge].
const quadHedges=[[76.6,121.3,76.6,127.4,1.9],[76.5,146.9,76.5,159.4,1.9],[86.7,125.85,88.3,125.85,1.7],[91.4,125.85,97.8,125.85,1.8],[88,150.35,92.6,150.35,1.8],[93.9,150.35,93.9,150.35,1.7],[97.4,150.35,99.2,150.35,1.8],
  [132.4,125.05,139.4,125.05,.85,.36],[132.6,149.35,134.1,149.35,1.15,.55],[218.6,119.7,225,119.7,1.5],[42.2,224.6,60.6,225.6,.95,.42],[-53.4,159.1,-40.2,159.1,1.3,.6]];
function plantQuadHedges(){
  const r=penRandom(1952);
  for(const [x,z,X,Z,h,half] of quadHedges){
    const l=hypot(X-x,Z-z),n=round(l/.88),set=surface(chunkAt((x+X)/2,(z+Z)/2),'door'),w=half??.38,q=oblong(axes((x+X)/2,(z+Z)/2,l?(X-x)/l:1,l?(Z-z)/l:0),-l/2-(half?0:.35),l/2+(half?0:.35),-w,w),g=lowestAt(q);
    if(half)clippedHedge(set,[x,z],[X,Z],h,half,r);
    else for(let i=0;i<=n;i++){const u=lerp(x,X,n?i/n:0),v=lerp(z,Z,n?i/n:0),y=elevation(u,v),k=h*(.92+r()*.16),c=['#4f7034','#5a7d3a','#47662f'][r()*3|0];lathe(set,u,v,[[.34,y-.05],[.47,y+k*.3],[.41,y+k*.68],[.2,y+k*.93],[0,y+k]],7,[c,'#5f8440','#43602c'])}
    solidPart(q,g-.2,h+.2);
  }
}
function bush(set,x,z,w,h,color,r=bedRandom,plain=0){
  const y=elevation(x,z)+h*.42,a=r()*TAU,c=cos(a),s=sin(a);quadTint.set(color).multiplyScalar(.9+r()*.2);
  const {r:R,g:G,b:B}=quadTint;
  for(const t of domes[plain+floor(r()*3)])for(const [u,v,q] of t){
    set.pos.push(x+(u*c-q*s)*w,y+v*h*.58,z+(u*s+q*c)*w);const k=v>.45?1.2:v<0?.74:1;set.col.push(R*k,G*k,B*k);
  }
}
// Tall grass that nods.
function tussock(set,x,z,h,color,r=bedRandom){
  const y=elevation(x,z)-.03;
  for(let i=0;i<9;i++){
    const a=r()*TAU,o=.12+r()*.36,c=cos(a),s=sin(a),k=h*(.7+r()*.4),w=.05;quadTint.set(color).multiplyScalar(.82+r()*.34);
    roofFace(set,[[x-s*w+c*.08,y,z+c*w+s*.08],[x+s*w+c*.08,y,z-c*w+s*.08],[x+c*o,y+k,z+s*o]],quadTint);
  }
}
const blooms=['#f2c14e','#e9e3f0','#d9698a','#c9518c','#f4f0e2','#7b6bb5'];
function flowers(set,x,z,w,color,r=bedRandom){
  bush(set,x,z,w,.34,'#6d8f45',r,3);
  for(let i=0;i<7;i++){
    const a=r()*TAU,d=sqrt(r())*w*.8,X=x+cos(a)*d,Z=z+sin(a)*d,y=elevation(X,Z)+.3+r()*.16,e=.075+r()*.04;quadTint.set(color);
    roofFace(set,[[X-e,y,Z],[X,y,Z-e],[X+e,y,Z],[X,y,Z+e]],quadTint);roofFace(set,[[X-e,y,Z],[X,y+e*1.2,Z],[X+e,y,Z]],quadTint);
  }
}
const barkTone='#8b5e45';
// Rings that stay free of planting, before doors, porches, shops and signs: [x, z, radius], by squares of 16 m.
const freeRings=new Map(),pavedBoxes=new Map();
function markFree(){
  const put=(map,l,r,n,s,o)=>{for(let i=floor(l/16);i<=floor(r/16);i++)for(let j=floor(n/16);j<=floor(s/16);j++){const k=i*4096+j;if(!map.has(k))map.set(k,[]);map.get(k).push(o)}};
  const ring=(x,z,r)=>put(freeRings,x-r-1,x+r+1,z-r-1,z+r+1,[x,z,r]);
  for(const d of doors)ring(d.x+d.dx*1.6,d.z+d.dz*1.6,max(2,d.w/2+.5));
  for(const {porch:d} of hallPlans.values())if(d)ring(d.x+d.nx*1.8,d.z+d.nz*1.8,2.3);
  for(const [x,z,r] of kept)ring(x,z,r-.5);
  for(const [x,z] of streetBoards)ring(x,z,2.6);
  for(const c of covers){
    if(!'zkpt'.includes(c.k))continue;let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
    for(let i=0;i<c.p.length;i+=2){l=min(l,c.p[i]);r=max(r,c.p[i]);n=min(n,c.p[i+1]);s=max(s,c.p[i+1])}
    put(pavedBoxes,l,r,n,s,c);
  }
}
const inSquare=(map,x,z)=>map.get(floor(x/16)*4096+floor(z/16))??noWalls;
const leftFree=(x,z,r)=>inSquare(freeRings,x,z).some(q=>(q[0]-x)**2+(q[1]-z)**2<(q[2]+r)**2);
const pavedSpot=(x,z)=>inSquare(pavedBoxes,x,z).some(c=>insidePolygon(c.p,x,z));
// Whether a shrub `r` wide may stand here: off the walks, the streets and what is paved, and clear of walls and doors.
const inPassage=(x,z,r)=>passages.some(p=>x>p.l0-r-2&&x<p.r0+r+2&&z>p.n0-r-2&&z<p.s0+r+2&&p.along(x,z)>-r-1.5&&p.along(x,z)<p.l+r+1.5&&abs(p.across(x,z))<p.half+r);
function bedRoom(x,z,r,wall){
  if(inPassage(x,z,r)||leftFree(x,z,r)||wayGap(x,z)<r+.25||wetCell(x,z)||pavedSpot(x,z)||terraces.some(t=>t.look==='edged'&&x>t.l-r&&x<t.r+r&&z>t.n-r&&z<t.s+r))return false;
  for(const b of wallsAt(x,z))if(b.h>.05&&touching(b,x,z,b===wall?.25:r*.8))return false;
  return true;
}
const beds={shrubs:0,list:[]};
function plantBeds(){
  markFree();const r=bedRandom;
  for(const wall of footprints){
    const plan=hallPlans.get(wall.name),mine=!!wall.name&&!skylineLooks.has(wall.name);
    if(wall.x<-330||wall.x>560||wall.z<-520||wall.z>470||paved(wall.x,wall.z)>.02||wall.h<3)continue;
    // Shops stand at the pavement's edge.
    if(wall.x>196&&wall.x<276&&wall.z>-460&&wall.z<-104)continue;
    const p=wall.poly??[wall.l,wall.n,wall.r,wall.n,wall.r,wall.s,wall.l,wall.s],kind=floor(r()*4),leaf=['#4d7038','#5d8240','#46683a','#6b8c49'][kind],bloom=blooms[floor(r()*6)],every=mine?1:.34;
    for(let i=0;i<p.length;i+=2){
      const j=(i+2)%p.length,x=p[i],z=p[i+1],dx=p[j]-x,dz=p[j+1]-z,l=hypot(dx,dz);if(l<3.4)continue;
      const ux=dx/l,uz=dz/l,nx=uz,nz=-ux,n=floor((l-1)/(mine?1.66:1.5)),set=surface(chunkAt(x+dx/2,z+dz/2),'door'),row=[];
      if(!mine&&r()>.5)continue;
      for(let k=0;k<=n;k++){
        const u=.9+k*(l-1.8)/max(1,n),X=x+ux*u+nx*.95,Z=z+uz*u+nz*.95;
        row.push((mine||r()<every)&&bedRoom(X,Z,.62,wall)?[u,X,Z]:null);
      }
      // The bark, one strip for each unbroken row.
      for(let k=0;k<row.length;){
        if(!row[k]){k++;continue}let e=k;while(row[e+1])e++;
        if(mine&&e-k<1){row[k]=null;k=e+1;continue}
        const a=max(.1,row[k][0]-.8),b=min(l-.1,row[e][0]+.8),q=(u,v)=>[x+ux*u+nx*v,z+uz*u+nz*v];
        if(mine)drape([...q(a,.02),...q(a+.2,1.75),...q(b-.2,1.75),...q(b,.02)],'street',barkTone,.032);
        for(;k<=e;k++){
          const [u,X,Z]=row[k],t=r();beds.shrubs++;beds.list.push([X,Z]);
          if(mine&&kind===0&&k%5!==4&&e>k)clippedHedge(set,[X-ux*.75,Z-uz*.75],[X+ux*.75,Z+uz*.75],.78,.4,r);
          else if(mine&&kind===3&&t<.4)tussock(set,X,Z,1.05,'#c9b26b',r);
          else if(mine&&t<.2)flowers(set,X+nx*.35,Z+nz*.35,.55,bloom,r);
          else bush(set,X-nx*r()*.2,Z-nz*r()*.2,.68+r()*.34,.75+r()*.6,leaf,r,mine?0:3);
        }
      }
    }
  }
}

// ---------- Trees that the map leaves out
// A spruce or a holly: stacked skirts with ragged hems. It keeps its colour all year, so it can stand in the city's own
// surface and needs no place among the trees that turn.
function evergreen(x,z,h,r=bedRandom,color=null){
  const set=surface(chunkAt(x,z),'roof'),y=elevation(x,z)-.1,n=7,tiers=4+floor(h/4),wide=h*(.2+r()*.05),tone=color||['#3c5f3c','#456a41','#36573f'][floor(r()*3)],turn=r()*TAU;
  prism(set,ringOf(x,z,.16+h*.012,5),y,y+h*.3,'#5d3929',false);
  for(let t=0;t<tiers;t++){
    const low=y+h*(.1+t/tiers*.84),top=low+h/tiers*(t===tiers-1?1.05:1.75),R=wide*(1-t/tiers*.86),up=R*.16,hem=[];
    for(let i=0;i<n*2;i++){const a=turn+t+i*PI/n,k=(i%2?.76:1.02)*(.92+r()*.16);hem.push([x+sin(a)*R*k,low+(i%2?R*.2:0),z-cos(a)*R*k])}
    for(let i=0;i<n*2;i++){
      const a=hem[i],b=hem[(i+1)%(n*2)],A=turn+t+i*PI/n,B=A+PI/n;quadTint.set(tone).multiplyScalar((i%2?.9:1.08)*(.9+t/tiers*.26));
      roofFace(set,[a,b,[x+sin(B)*up,top,z-cos(B)*up],[x+sin(A)*up,top,z-cos(A)*up]],quadTint);
    }
    quadTint.set(tone).multiplyScalar(.62);for(let i=0;i<n*2;i++)roofFace(set,[hem[(i+1)%(n*2)],hem[i],[x,low+R*.24,z]],quadTint);
  }
  block(x,z,.5,.5,h*.8).trunk=true;
}
// Lawns that stay open: the greens, whose trees are on the map, the middles of the quads, and slopes with a view.
const openLawns=[[41,75,224,242],[-40,34,-54,94],[-108,-60,-84,86],[92,204,-16,20],[74,152,124,152],[86,116,-414,-346],[424,502,-504,-420],[334,390,-34,40],[-350,-286,-190,-138],[-330,-276,-300,-232],[-420,-366,-215,-150],[402,433,-484,-430],[344,428,-370,-326]];
// The middles of the Ittleson Quadrangle, Pembroke Field and the lawn west of the fitness center, where photographs from the air of 2022 and 2026 show no
// trees at all: the map's guesses don't grow there either.
const bareLawns=[[452,-497,470,-500.5,484,-494,489,-484,490,-458,486,-443,476,-434,462,-433,447,-438.5,443.5,-455,442.5,-480],[344,-370,412,-370,431,-327,344,-327],[434,-412,452,-415,455,-379,440,-379,436,-392]],onBareLawn=(x,z)=>x>340&&x<492&&z>-502&&z<-326&&bareLawns.some(q=>insidePolygon(q,x,z));
// The rows of trees round the Ittleson Quadrangle, as in photographs from the air.
function plantNelsonLawn(){
  for(const [x,z,size,color] of [[401.2,-476.5,.62,5],[404.8,-467.6,.66,2],[408.2,-458.8,.6,6],[415.2,-441.2,.64,1],[418.8,-432.4,.62,2],[422.4,-483.6,.54,2],[424.6,-474.6,.6,5],[428.2,-466,.62,6],[431.6,-457.4,.58,2],[427.4,-436.6,.66,5],[440.6,-486.9,.6,1],[438.9,-478.9,.55,3],[439,-470.1,.62,0],[440.2,-462.1,.6,5],[441,-454,.64,6]
    ,[465.6,-502.4,.62,2],[473.8,-501,.6,1],[481.5,-497.6,.66,3],[487.6,-491.5,.6,0],[491.6,-475.8,.62,5],[493,-467.7,.58,6],[499.4,-530,.8,2],[504.6,-526,.74,1],[499.6,-515,.78,3],[505.4,-512,.72,0],[500.3,-499,.7,5],[507.2,-502,.74,6]
    ,[501.6,-485.5,.76,2],[508.6,-481,.7,1],[503.6,-475.6,.68,3],[510,-472,.72,0],[511,-462.6,.66,5],[504.6,-456.4,.7,6],[473.3,-511.3,.6,2],[482.2,-513,.62,1],[485,-521.5,.6,3],[489.8,-512,.64,0],[488,-504.6,.55,5],[471.6,-526.4,.6,6],[465,-520.6,.66,2],[497.6,-433.6,.62,1],[442,-375.4,.6,3],[445.6,-375.8,.6,0]]){
    if(isBlocked(x,z,.8)||wayGap(x,z)<.75)continue;trees.push({x,z,r:size*4.5});block(x,z,size*.7,size*.7,6*size).trunk=true;forest.push({x,z,size,color,kind:2,turn:x*7%TAU,tint:.96+z%5*.02});
  }
}
const infill={trees:0,evergreens:0};
function plantInfill(){
  const r=penRandom(2026),step=11,old=new Map(),key=(x,z)=>floor(x/16)*4096+floor(z/16),mark=(x,z)=>{const k=key(x,z);if(!old.has(k))old.set(k,[]);old.get(k).push(x,z)};
  plantNelsonLawn();for(const t of trees)mark(t.x,t.z);
  const alone=(x,z,d)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=old.get(key(x+i*16,z+j*16));if(l)for(let k=0;k<l.length;k+=2)if((l[k]-x)**2+(l[k+1]-z)**2<d*d)return false}return true};
  const clearOf=(x,z,d)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const b of wallsAt(x+i*d,z+j*d))if(b.h>.8&&touching(b,x,z,d))return false;return true};
  for(let x=-326;x<556;x+=step)for(let z=-516;z<466;z+=step){
    const X=x+r()*step,Z=z+r()*step,q=r(),size=.6+r()*.34,color=floor(r()*7),kind=r()<.42?2:floor(r()*2),turn=r()*TAU,tint=.88+r()*.22;
    if(q>.62||X>190&&X<282&&Z<-100||openLawns.some(([a,b,c,d])=>X>a&&X<b&&Z>c&&Z<d))continue;
    if(paved(X,Z)>.01||wayGap(X,Z)<2||wetCell(X,Z)||!alone(X,Z,8.5)||leftFree(X,Z,1.4)||pavedSpot(X,Z)||inArrivalView(X,Z)||locations.some(p=>hypot(p.x-X,p.z-Z)<7))continue;
    const green=q<.13;
    if(!clearOf(X,Z,green?2.6:4.4)||doors.some(d=>abs(d.x-X)<9&&abs(d.z-Z)<9&&hypot(d.x+d.dx*4-X,d.z+d.dz*4-Z)<5.5))continue;
    if([...hallPlans.values()].some(({porch:d})=>d&&abs(d.x-X)<9&&abs(d.z-Z)<9&&hypot(d.x+d.nx*4-X,d.z+d.nz*4-Z)<5.5))continue;
    mark(X,Z);
    if(green){infill.evergreens++;evergreen(X,Z,6+size*6,r)}
    else{infill.trees++;trees.push({x:X,z:Z,r:size*4.5});block(X,Z,size*.82,size*.82,6*size).trunk=true;forest.push({x:X,z:Z,size,color,kind,turn,tint})}
  }
}

// ---------- Courts and parking bays
// A flat line on the ground between two points, w wide.
function groundLine(a,b,w,color,lift=.07){
  const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)return;const nx=-(b[1]-a[1])/l*w/2,nz=(b[0]-a[0])/l*w/2,n=max(1,Math.ceil(l/5)),set=surface(chunkAt((a[0]+b[0])/2,(a[1]+b[1])/2),'street');
  drapeTint.set(color);const P=(x,z)=>{set.pos.push(x,elevation(x,z)+lift,z);set.col.push(drapeTint.r,drapeTint.g,drapeTint.b)};
  for(let i=0;i<n;i++){
    const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n),X=lerp(a[0],b[0],(i+1)/n),Z=lerp(a[1],b[1],(i+1)/n);
    for(const [u,v,k] of [[x,z,1],[X,Z,1],[X,Z,-1],[x,z,1],[X,Z,-1],[x,z,-1]])P(u+nx*k,v+nz*k);
  }
}
const onMap=(x,z)=>x>mapWest+3&&x<mapEast-3&&z>mapNorth+3&&z<mapSouth-3;
function markBays(){
  for(const a of covers){
    if(a.k!=='k'||a.holes.length)continue;const f=fitBox(a.p);if(!f||f.size<90)continue;
    // The same rows as the cars that park here: see parkLot() in traffic.js.
    let {a:l,b:r,c:n,d:s,cx,cz}=f;if(r-l<s-n){[l,r,n,s]=[n,s,-r,-l];[cx,cz]=[-cz,cx]}
    const at=(u,v)=>[u*cx-v*cz,u*cz+v*cx],inside=(u,v)=>insidePolygon(a.p,...at(u,v));
    for(let v=n+2.7,row=0;v<s-2.3;v+=row++%2?5.1:11.3)for(let u=l+1.9-1.375;u<r-.4;u+=2.75){
      if(!inside(u,v-2.4)||!inside(u,v+2.4)||wayGap(...at(u,v),k=>k!=='x')<.6||!onMap(...at(u,v)))continue;
      groundLine(at(u,v-2.45),at(u,v+2.45),.11,'#d9d4c8',.066);
    }
  }
}
function markCourts(){
  const chalk='#f4eedd';
  for(const c of covers){
    if(c.k!=='p')continue;const f=fitBox(c.p);if(!f||c.p.length>12)continue;
    let {a:l,b:r,c:n,d:s,cx,cz}=f;if(r-l<s-n){[l,r,n,s]=[n,s,-r,-l];[cx,cz]=[-cz,cx]}
    const long=r-l,wide=s-n,U=(l+r)/2,V=(n+s)/2,at=(u,v)=>[(U+u)*cx-(V+v)*cz,(U+u)*cz+(V+v)*cx],[X,Z]=at(0,0),line=(a,b,c,d,w=.09)=>groundLine(at(a,b),at(c,d),w,chalk);
    if(X>mapEast-12||X<mapWest+12)continue;
    if(long>21&&long<38&&wide>9.5&&wide<19){
      // A tennis court is 23.77 by 10.97 m, the singles court 8.23 m wide and the service line 6.4 m from the net.
      drape([...at(-11.89-min(4,(long-23.8)/2),-5.49-min(1.6,max(0,wide-11)/2)),...at(11.89+min(4,(long-23.8)/2),-5.49-min(1.6,max(0,wide-11)/2)),...at(11.89+min(4,(long-23.8)/2),5.49+min(1.6,max(0,wide-11)/2)),...at(-11.89-min(4,(long-23.8)/2),5.49+min(1.6,max(0,wide-11)/2))],'street','#6f8f6a',.04);
      drape([...at(-11.89,-5.49),...at(11.89,-5.49),...at(11.89,5.49),...at(-11.89,5.49)],'street','#56809a',.052);
      fieldPlan.courts.push([...at(-11.89,-5.49),...at(11.89,-5.49),...at(11.89,5.49),...at(-11.89,5.49)]);
      for(const v of [-5.49,-4.115,4.115,5.49])line(-11.89,v,11.89,v);for(const u of [-11.89,11.89])line(u,-5.49,u,5.49);for(const u of [-6.4,6.4])line(u,-4.115,u,4.115);line(-6.4,0,6.4,0);
      const set=surface(chunkAt(X,Z),'door');for(const v of [-6.1,6.1]){const [x,z]=at(0,v),y=elevation(x,z);prism(set,ringOf(x,z,.06,6),y,y+1.08,'#2f3a36')}
      for(let i=0;i<8;i++){const a=at(0,-6.1+i*12.2/8),b=at(0,-6.1+(i+1)*12.2/8),y=elevation(...a),Y=elevation(...b);for(const [lo,hi,col] of [[.12,.94,'#4a5350'],[.94,1.02,chalk]]){quadTint.set(col);roofFace(set,[[a[0],y+lo,a[1]],[b[0],Y+lo,b[1]],[b[0],Y+hi,b[1]],[a[0],y+hi,a[1]]],quadTint)}}
    }
  }
}
