// The bears, statues, sculptures and memorials of the campus. Each is modelled after photographs, in its true metres,
// and then enlarged: beside a bear of 2.3 m a statue of true size looks like a toy. `artworks` says by how much.
//
// Bodies are modelled as in clay: rounded limbs and masses that run into one another, and skinned once. The skin is
// looked for only where the surface can be, so that all of them take a few hundredths of a second.

// ---------- Clay
const clayTurn=(rx,ry,rz)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).elements;
// A limb from a to b, thinner or thicker at b. `k` is how softly it runs into what is there already.
const bone=(a,b,r,s=r,k=.08)=>{
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d);
  return {kind:0,a,d,q:l*l||1,r,s,k,c:a.map((v,i)=>v+d[i]/2),far:l/2+max(r,s)};
};
// An egg with half axes `r`, turned about its middle.
const mass=(c,r,turn=[0,0,0],k=.1)=>({kind:1,c,r,m:clayTurn(...turn),k,far:max(...r)});
// A block with rounded edges.
const lump=(c,h,turn=[0,0,0],round=.02,k=.02)=>({kind:2,c,r:h,m:clayTurn(...turn),round,k,far:hypot(...h)+round});
// Take a shape away instead.
const cut=(p,k=.03)=>({...p,cut:true,k});
// The same on both sides: f gets 1 for the figure's left, which is +x, and -1 for its right.
const both=f=>[1,-1].flatMap(s=>f(s));
// The parts as rows of numbers, which is several times faster to read: kind, cut, k, middle, far, then the shape.
const clayRow=27;
function clayRows(parts){
  const f=new Float64Array(parts.length*clayRow);
  parts.forEach((p,i)=>{f.set([p.kind,p.cut?1:0,p.k,...p.c,p.far],i*clayRow);f.set(p.kind?[...p.r,p.round||0,...p.m.slice(0,11)]:[...p.a,...p.d,p.q,p.r,p.s],i*clayRow+7)});
  return f;
}
// How far a point is inside (below 0) or outside the body made of the parts in `list`.
function clayDepth(f,list,X,Y,Z){
  let d=9;
  for(let i=0;i<list.length;i++){
    const o=list[i],k=f[o+2],x=X-f[o+3],y=Y-f[o+4],z=Z-f[o+5],cuts=f[o+1]>0,far=f[o+6]+(cuts?k:d+k);
    if(far<0||x*x+y*y+z*z>far*far)continue;
    let e;
    if(f[o]===0){
      const a=X-f[o+7],b=Y-f[o+8],c=Z-f[o+9],p=f[o+10],q=f[o+11],r=f[o+12];let t=(a*p+b*q+c*r)/f[o+13];t=t<0?0:t>1?1:t;
      const u=a-p*t,v=b-q*t,w=c-r*t;e=sqrt(u*u+v*v+w*w)-f[o+14]-(f[o+15]-f[o+14])*t;
    }else{
      const r=f[o+7],s=f[o+8],t=f[o+9],a=x*f[o+11]+y*f[o+12]+z*f[o+13],b=x*f[o+15]+y*f[o+16]+z*f[o+17],c=x*f[o+19]+y*f[o+20]+z*f[o+21];
      if(f[o]===1){
        const u=a/r,v=b/s,w=c/t,n=sqrt(u*u+v*v+w*w),g=u/r,h=v/s,j=w/t,q=sqrt(g*g+h*h+j*j);
        e=q<1e-9?-min(r,s,t):n*(n-1)/q;
      }else{
        const u=(a<0?-a:a)-r,v=(b<0?-b:b)-s,w=(c<0?-c:c)-t,U=u>0?u:0,V=v>0?v:0,W=w>0?w:0,m=U*U+V*V+W*W;
        e=(m>0?sqrt(m):u>v?u>w?u:w:v>w?v:w)-f[o+10];
      }
    }
    const g=cuts?d+e:d-e,h=k-(g<0?-g:g);
    if(cuts){if(-e>d)d=-e;if(h>0)d+=h*h/k*.25}
    else{if(e<d)d=e;if(h>0)d-=h*h/k*.25}
  }
  return d;
}
// The parts that can have a say within `reach` of a point where the depth is d.
function clayNear(f,list,X,Y,Z,reach,d){
  const out=[],wide=max(0,d+reach*1.4);
  for(const o of list){const x=X-f[o+3],y=Y-f[o+4],z=Z-f[o+5],far=f[o+6]+reach+f[o+2]+(f[o+1]?0:wide);if(x*x+y*y+z*z<=far*far)out.push(o)}
  return out;
}
// The twelve edges of a cube: two corners (x + 2y + 4z), where the first stands, and the direction.
const cubeEdges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].map(([a,b])=>[a,b,a&1,a>>1&1,a>>2,b-a===1?1:0,b-a===2?1:0,b-a===4?1:0]);
// One cube of the net: where the surface passes through it, it gets a point. This is a function of its own, and short,
// because browsers make those fast after a few calls.
const cube=new Float64Array(8);
function clayCell(s,near,i,j,k){
  const {field,steps,cell,f}=s,n=i+j*s.row+k*s.sheet;let count=0;
  for(let c=0;c<8;c++){
    let v=field[n+steps[c]];if(v!==v)v=field[n+steps[c]]=clayDepth(f,near,s.ox+(i+(c&1))*cell,s.oy+(j+(c>>1&1))*cell,s.oz+(k+(c>>2))*cell);
    cube[c]=v;if(v<0)count++;
  }
  if(count&&count<8)clayPoint(s,near,i,j,k,n);
}
function clayPoint(s,near,i,j,k,n){
  const {cell,rough,hollow,pos,dir,hue}=s;let x=0,y=0,z=0,q=0;
  for(let c=0;c<12;c++){const e=cubeEdges[c],u=cube[e[0]],v=cube[e[1]];if(u<0!==v<0){const t=u/(u-v);x+=e[2]+e[5]*t;y+=e[3]+e[6]*t;z+=e[4]+e[7]*t;q++}}
  const a=cube[0],b=cube[1],c=cube[2],d=cube[3],e=cube[4],p=cube[5],g=cube[6],h=cube[7];
  let u=b+d+p+h-a-c-e-g,v=c+d+g+h-a-b-e-p,w=e+p+g+h-a-b-c-d;const l=sqrt(u*u+v*v+w*w)||1;u/=l;v/=l;w/=l;
  s.at[n]=s.cells.length;s.cells.push(n);
  let X=s.ox+(i+x/q)*cell,Y=s.oy+(j+y/q)*cell,Z=s.oz+(k+z/q)*cell;
  if(rough){const r=rough*furAt(X,Y,Z);X+=u*r;Y+=v*r;Z+=w*r}
  pos.push(X,Y,Z);dir.push(u,v,w);
  const o=s.tone(X,Y,Z,u,v,w,clamp(clayDepth(s.f,near,X+u*hollow,Y+v*hollow,Z+w*hollow)/hollow,0,1));hue.push(o[0],o[1],o[2]);
}
// Skin a body with a net of about `cell` metres. `tone(x,y,z,nx,ny,nz,open)` gives the colour of a point as [r,g,b];
// `open` is 1 on a bare surface and near 0 in a fold. Returns geometries small enough to be merged with others.
function skin(parts,cell,tone,{rough=0,flat=false}={}){
  const lo=[9,9,9],hi=[-9,-9,-9];
  for(const p of parts)if(!p.cut)for(let i=0;i<3;i++){lo[i]=min(lo[i],p.c[i]-p.far);hi[i]=max(hi[i],p.c[i]+p.far)}
  const [nx,ny,nz]=lo.map((v,i)=>Math.ceil((hi[i]-v)/cell)+5),[ox,oy,oz]=lo.map(v=>v-cell*2),row=nx,sheet=nx*ny,f=clayRows(parts);
  const field=new Float32Array(sheet*nz).fill(NaN),at=new Int32Array(sheet*nz).fill(-1),cells=[],pos=[],dir=[],hue=[],hollow=cell*2.2;
  const s={field,at,cells,pos,dir,hue,hollow,cell,rough,tone,f,ox,oy,oz,row,sheet,steps:[0,1,row,row+1,sheet,sheet+1,sheet+row,sheet+row+1]};
  // Blocks of 16 cells, then blocks of 4, and only where the surface can pass. Few parts have a say in any one block.
  const visit=(size,list,I0,J0,K0,I1,J1,K1)=>{
    const half=cell*size/2,reach=cell*(size/2+.5)*2.2;
    for(let K=K0;K<K1;K+=size)for(let J=J0;J<J1;J+=size)for(let I=I0;I<I1;I+=size){
      const x=ox+I*cell+half,y=oy+J*cell+half,z=oz+K*cell+half,d=clayDepth(f,list,x,y,z);if(abs(d)>reach)continue;
      const near=clayNear(f,list,x,y,z,half*1.74+hollow,d),X=min(I+size,I1),Y=min(J+size,J1),Z=min(K+size,K1);
      if(size>4)visit(4,near,I,J,K,X,Y,Z);else for(let k=K;k<Z;k++)for(let j=J;j<Y;j++)for(let i=I;i<X;i++)clayCell(s,near,i,j,k);
    }
  };
  visit(16,parts.map((_,i)=>i*clayRow),0,0,0,nx-1,ny-1,nz-1);
  const tri=[],quad=(a,b,c,d,out)=>{if(a<0||b<0||c<0||d<0)return;if(out)tri.push(a,c,b,a,d,c);else tri.push(a,b,c,a,c,d)};
  for(const n of cells){
    const inside=field[n]<0;
    if(field[n+1]<0!==inside)quad(at[n],at[n-row],at[n-row-sheet],at[n-sheet],!inside);
    if(field[n+row]<0!==inside)quad(at[n],at[n-sheet],at[n-sheet-1],at[n-1],!inside);
    if(field[n+sheet]<0!==inside)quad(at[n],at[n-1],at[n-1-row],at[n-row],!inside);
  }
  return clayPieces(pos,dir,hue,tri,flat);
}
// Cut a net into pieces of at most 1500 points. `flat` gives every facet its own direction.
function clayPieces(pos,dir,hue,tri,flat){
  const out=[];let P=[],N=[],C=[],I=[],known=new Map();
  const done=()=>{
    if(!I.length)return;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
    g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);out.push(g);P=[];N=[];C=[];I=[];known=new Map();
  };
  for(let t=0;t<tri.length;t+=3){
    if(P.length>4490)done();
    let n=null;
    if(flat){const [a,b,c]=[0,1,2].map(i=>V().fromArray(pos,tri[t+i]*3));n=b.sub(a).cross(c.sub(a)).normalize().toArray()}
    for(let i=0;i<3;i++){
      const v=tri[t+i];let q=flat?undefined:known.get(v);
      if(q===undefined){
        q=P.length/3;known.set(v,q);const h=(flat?tri[t]:v)*3;
        P.push(pos[v*3],pos[v*3+1],pos[v*3+2]);if(n)N.push(...n);else N.push(dir[v*3],dir[v*3+1],dir[v*3+2]);C.push(hue[h],hue[h+1],hue[h+2]);
      }
      I.push(q);
    }
  }
  done();return out;
}
// Shapes with colours of their own go through batch() in plain white.
const clayPaint='#ffffff';
function stand(g,pieces){for(const p of pieces)mesh(g,p,clayPaint,0,0,0)}
// A net of its own, once per name: two of a kind share it.
const clayMade=new Map();
function model(g,name,make){if(!clayMade.has(name))clayMade.set(name,make());stand(g,clayMade.get(name))}
// Locks of fur run down: long streaks that part and join.
const furAt=(x,y,z)=>sin(x*13+sin(y*4.1+z*3)*1.7)*sin(z*12+sin(y*3.7-x*3)*1.6);
const clayRgb=c=>new T.Color(c).toArray();
// Bronze in five flat tones: folds, shade, body, light and what rain and hands keep bright.
function bronze(tones,streak=furAt,fall=.5){
  const c=tones.map(clayRgb);
  return (x,y,z,u,v,w,open)=>{
    const s=streak?streak(x,y,z):0;
    if(open<.38+.08*s)return c[0];
    const t=v*fall+s*.3+(open-.85)*.6;
    return c[t<-.24?1:t<.22?2:t<.5?3:4];
  };
}

// ---------- The four bears
const greenBronze=['#2b564c','#4a8472','#66a38e','#8dc1aa','#c2e4cf'],verdigris=['#24463f','#3a6b5e','#4f8775','#74a992','#a3cdb6'],darkBronze=['#241c1a','#3f302a','#5a463b','#7a6250','#a58a6f'],oldBronze=['#33322a','#5a5742','#7d7859','#a39a70','#c9bd8e'],blueBronze=['#23262b','#40474d','#5b646a','#838d90','#b1b9b7'];
// A bear's head, looking along +z, about .5 m from ear to ear. `up` lifts the muzzle.
function bearSkull({muzzle=.36,ears=.085,wide=.23,smile=0}={}){
  return [mass([0,0,0],[wide,.205,.23]),mass([0,.09,.09],[.15,.1,.14],[.3,0,0],.08),
    bone([0,-.05,.14],[0,-.075,muzzle],.125,.082,.09),lump([0,-.045,muzzle+.035],[.045,.03,.03],[-.25,0,0],.022,.03),
    bone([0,-.13,.12],[0,-.135,muzzle-.03],.085,.05,.03),
    ...both(s=>[mass([s*.17,-.08,-.01],[.11,.15,.16],[0,0,s*.25],.1),
      mass([s*.185,.17,-.05],[ears,ears*1.12,.045],[.15,s*.3,-s*.4],.04),cut(mass([s*.187,.175,0],[ears*.55,ears*.62,.035],[.15,s*.3,-s*.4]),.02),
      cut(mass([s*.1,.045,.225],[.035,.026,.04]),.03),cut(mass([s*.028,-.045,muzzle+.075],[.015,.012,.03]),.01)]),
    cut(lump([0,-.112-smile*.01,muzzle-.05],[.075,.004,.13],[.02,0,0],.004),.012)];
}
// Foot or hand: a pad and five toes. `r` is half its width and `l` about its length.
const inPaw=(c,turn)=>{const m=clayTurn(...turn);return (x,y,z)=>[c[0]+x*m[0]+y*m[4]+z*m[8],c[1]+x*m[1]+y*m[5]+z*m[9],c[2]+x*m[2]+y*m[6]+z*m[10]]};
function bearPaw(c,turn,r,l){
  const at=inPaw(c,turn),out=[mass(at(0,0,l*.3),[r,r*.62,l],turn,.06)];
  for(let i=0;i<5;i++){const u=(i-2)*r*.43,f=l*(1.12-.06*(i-2)**2);out.push(bone(at(u,0,f*.7),at(u*1.16,-.008,f+.05),r*.27,r*.2,.012))}
  return out;
}
// Claws are too thin for the net.
function bearClaws(g,color,long,paws){
  for(const [c,turn,r,l] of paws){
    const at=inPaw(c,turn);
    for(let i=0;i<5;i++){const u=(i-2)*r*.43*1.16,f=l*(1.12-.06*(i-2)**2)+.05+r*.1,k=r*.13;rod(g,color,at(u,.02,f),at(u*1.04,.012,f+long*.55),k,k*.8,5);rod(g,color,at(u*1.04,.012,f+long*.55),at(u*1.08,-long*.3,f+long),k*.8,k*.15,5)}
  }
}
const bearEyes=(g,x,y,z,r,c='#141311')=>both(s=>{ball(g,c,s*x,y,z,r);return []});
// Bronze Bruno by Eli Harvey, cast in 1923: upright, head high, the right paw low before him and the left one raised.
function bronzeBruno(g){
  model(g,'bruno',()=>{
    const body=[mass([0,.66,-.05],[.42,.37,.39]),mass([0,.98,.03],[.385,.42,.37],[0,0,0],.16),mass([0,1.34,0],[.375,.36,.33],[-.1,0,0],.16),mass([0,1.5,-.13],[.32,.25,.25],[0,0,0],.12),
      bone([0,1.5,-.02],[0,1.82,.05],.28,.2,.14),mass([0,.52,-.36],[.09,.08,.07],[0,0,0],.06),
      ...both(s=>[bone([s*.24,.66,.02],[s*.35,.36,.1],.27,.2,.1),bone([s*.35,.36,.09],[s*.4,.1,.04],.185,.14,.08),...bearPaw([s*.42,.075,.07],[0,s*.28,0],.145,.19),mass([s*.28,1.5,-.02],[.2,.2,.21],[0,0,0],.12)]),
      // The right arm hangs forward, the left one is bent up before the chest.
      bone([-.36,1.46,0],[-.5,1.12,.12],.185,.15,.09),bone([-.5,1.12,.12],[-.33,1.14,.45],.145,.095,.06),mass([-.53,1.06,.05],[.09,.13,.1],[0,0,0],.07),...bearPaw([-.31,1.14,.47],[.25,.35,0],.1,.12),
      bone([.36,1.46,0],[.5,1.2,.16],.185,.15,.09),bone([.5,1.2,.16],[.33,1.42,.44],.145,.095,.06),mass([.54,1.13,.1],[.09,.13,.1],[0,0,0],.07),...bearPaw([.31,1.46,.45],[-1.1,-.35,0],.1,.11),
      cut(bone([0,1.62,.37],[0,.75,.45],.035,.05),.12)];
    return skin(body,.056,bronze(greenBronze),{rough:.012});
  });
  const h=group(g,0,1.89,.1);h.rotation.x=-.16;
  model(h,'brunoHead',()=>skin([...bearSkull(),bone([0,-.05,-.03],[0,-.36,-.12],.2,.24,.1)],.034,bronze(greenBronze),{rough:.007}));
  bearEyes(h,.098,.047,.2,.02,'#1b2f2b');
  bearClaws(g,'#2c5148',.075,[[[.42,.075,.07],[0,.28,0],.145,.19],[[-.42,.075,.07],[0,-.28,0],.145,.19],[[-.31,1.14,.47],[.25,.35,0],.1,.12],[[.31,1.46,.45],[-1.1,-.35,0],.1,.11]]);
}
// Indomitable by Nick Bibby, 2013: a Kodiak bear at rest on his hind legs, one paw at his belly, the other hanging.
function indomitable(g){
  model(g,'indomitable',()=>{
    const body=[mass([0,.95,-.06],[.6,.5,.52]),mass([0,1.35,.04],[.56,.62,.52],[0,0,0],.2),mass([0,1.9,0],[.54,.52,.46],[-.08,0,0],.2),mass([0,2.18,-.16],[.46,.34,.34],[0,0,0],.16),
      bone([0,2.15,0],[0,2.68,.06],.42,.33,.2),mass([0,.72,-.5],[.11,.1,.09],[0,0,0],.08),
      ...both(s=>[bone([s*.32,.95,.02],[s*.46,.52,.12],.37,.29,.12),bone([s*.46,.52,.1],[s*.53,.14,.04],.255,.19,.1),...bearPaw([s*.56,.1,.08],[0,s*.3,0],.19,.25),mass([s*.42,2.1,-.02],[.29,.3,.3],[0,0,0],.16),mass([s*.25,2.42,.08],[.17,.32,.2],[0,0,s*.12],.12)]),
      bone([-.53,2.06,0],[-.7,1.58,.08],.26,.215,.12),bone([-.7,1.58,.08],[-.5,1.48,.5],.2,.14,.08),mass([-.76,1.5,.02],[.12,.18,.14],[0,0,0],.08),...bearPaw([-.48,1.44,.55],[1.05,.2,0],.145,.15),
      bone([.53,2.06,0],[.72,1.6,.03],.26,.215,.12),bone([.72,1.6,.03],[.72,1.2,.24],.2,.14,.08),mass([.78,1.5,-.04],[.11,.18,.14],[0,0,0],.08),...bearPaw([.72,1.14,.27],[1.35,.1,0],.145,.15),
      cut(bone([0,2.3,.47],[0,1.05,.6],.03,.05),.16)];
    return skin(body,.085,bronze(darkBronze),{rough:.018});
  });
  const h=group(g,-.02,2.79,.12,-.12);h.rotation.x=-.14;h.scale.setScalar(1.32);
  model(h,'indomitableHead',()=>skin([...bearSkull({muzzle:.35,ears:.08,wide:.245}),...both(s=>[mass([s*.17,-.16,-.03],[.13,.2,.17],[0,0,s*.3],.1)])],.034,bronze(darkBronze),{rough:.007}));
  bearEyes(h,.1,.047,.202,.021,'#0f0c0b');
  bearClaws(g,'#a08567',.13,[[[-.48,1.44,.55],[1.05,.2,0],.145,.15],[[.72,1.14,.27],[1.35,.1,0],.145,.15]]);bearClaws(g,'#8d7459',.1,[[[.56,.1,.08],[0,.3,0],.19,.25],[[-.56,.1,.08],[0,-.3,0],.19,.25]]);
}
// Little Bear Fountain, 1937, a cast of Ernst Moritz Geyger's bear in Breslau: all four feet on one stump, tongue out.
function littleBear(g){
  model(g,'littleBear',()=>{
    const y=1.02,trunk=[bone([0,-.05,0],[.01,.5,0],.225,.185,.05),bone([.01,.5,0],[-.01,.98,0],.185,.2,.05),mass([.19,.72,.04],[.07,.08,.08],[0,0,0],.04),mass([-.12,.42,.15],[.075,.08,.06],[0,0,0],.04),mass([.05,.27,-.19],[.07,.07,.05],[0,0,0],.04),
      bone([0,0,0],[.2,-.05,.16],.12,.09,.06),bone([0,0,0],[-.2,-.05,.12],.12,.09,.06)];
    const bear=[mass([0,y+.62,-.2],[.235,.24,.27],[.2,0,0]),mass([0,y+.7,.04],[.215,.2,.29],[.1,0,0],.14),mass([0,y+.62,.24],[.17,.21,.2],[.5,0,0],.12),bone([0,y+.62,.32],[0,y+.38,.46],.165,.13,.08),
      ...both(s=>[bone([s*.13,y+.55,-.27],[s*.14,y+.28,-.3],.15,.1,.08),bone([s*.14,y+.28,-.3],[s*.1,y+.06,-.13],.085,.06,.05),mass([s*.095,y+.03,-.05],[.06,.04,.1],[0,0,0],.03),
        bone([s*.12,y+.58,.17],[s*.1,y+.26,.1],.115,.075,.08),bone([s*.1,y+.26,.1],[s*.07,y+.05,.1],.072,.055,.04),mass([s*.065,y+.03,.14],[.055,.04,.09],[0,0,0],.03)])];
    return [...skin(trunk,.05,bronze(['#3a372b','#565240','#757058','#969073','#b5ae8c'],(x,y1,z)=>sin(atan2(x,z)*9+sin(y1*7)*1.5)))
      ,...skin(bear,.042,bronze(oldBronze),{rough:.006})];
  });
  const h=group(g,0,1.36,.5);h.rotation.x=1.02;
  model(h,'littleHead',()=>skin([...bearSkull({muzzle:.3,ears:.062,wide:.19}),bone([0,0,-.05],[0,.05,-.25],.17,.15,.06)],.03,bronze(oldBronze),{rough:.005}));
  bearEyes(h,.095,.05,.205,.02,'#15140f');
  const tongue=[[0,-.13,.27],[0,-.2,.33],[0,-.33,.35],[0,-.38,.4]];for(let i=0;i<3;i++)box(h,'#7c7052',0,(tongue[i][1]+tongue[i+1][1])/2,(tongue[i][2]+tongue[i+1][2])/2,.075,.022,hypot(tongue[i][1]-tongue[i+1][1],tongue[i][2]-tongue[i+1][2])+.02).rotation.x=atan2(tongue[i][1]-tongue[i+1][1],tongue[i+1][2]-tongue[i][2]);
  const c=ring(g,'#4a4733',0,1.62,.36,.178,.03,18);c.rotation.x=.62;
}
// The bear at Maddock by Nicholas Swearer, 1988: a child in a frumpy old bear suit, whose eyes look out of its mouth.
function swearerBear(g){
  model(g,'swearer',()=>{
    const y=0,body=[mass([0,.62,0],[.235,.2,.2]),mass([.01,.9,.01],[.245,.27,.2],[0,0,.04],.12),mass([0,1.1,0],[.27,.13,.17],[0,0,0],.1),
      bone([.1,.6,0],[.15,.32,.05],.135,.1,.06),bone([.15,.32,.05],[.13,.07,-.02],.095,.08,.05),mass([.14,.05,.06],[.085,.06,.16],[0,.2,0],.04),
      bone([-.1,.6,0],[-.13,.32,.12],.135,.1,.06),bone([-.13,.32,.12],[-.18,.08,.1],.095,.08,.05),mass([-.2,.055,.19],[.085,.06,.16],[0,-.3,0],.04),
      bone([-.24,1.1,0],[-.42,.86,.08],.1,.08,.06),bone([-.42,.86,.08],[-.55,.6,.2],.08,.062,.05),mass([-.58,.53,.23],[.05,.09,.07],[.3,0,-.4],.03),
      bone([.25,1.1,0],[.42,.92,.06],.1,.08,.06),bone([.42,.92,.06],[.54,.72,.2],.08,.062,.05),mass([.56,.66,.24],[.05,.09,.07],[.4,0,.4],.03),
      ...[-1,1].flatMap(s=>[-1,0,1,2].map(i=>bone([s*(.58+i*.012),.5+(s>0?.13:0),.24+i*.03],[s*(.6+i*.022),.41+(s>0?.13:0),.26+i*.045],.018,.012,.01)))];
    const clay=(x,y,z)=>sin(x*31+sin(y*17)*2)*sin(y*27+z*13)+.5*sin(z*37-x*11);
    return skin(body,.04,bronze(blueBronze,clay),{rough:.014});
  });
  const h=group(g,0,1.4,.03);h.rotation.set(-.06,0,.1);
  model(h,'swearerHead',()=>{
    const clay=(x,y,z)=>sin(x*31+sin(y*17)*2)*sin(y*27+z*13)+.5*sin(z*37-x*11);
    return skin([mass([0,.01,-.01],[.255,.225,.22]),mass([0,-.02,.17],[.17,.1,.17],[-.05,0,0],.09),mass([0,.015,.3],[.105,.07,.075],[0,0,0],.04),bone([0,-.12,0],[0,-.34,-.03],.17,.19,.08),
      mass([0,-.15,.12],[.18,.075,.19],[.06,0,0],.03),mass([0,-.13,.27],[.1,.035,.05],[0,0,0],.03),
      ...both(s=>[mass([s*.2,.23,-.05],[.075,.1,.04],[0,s*.3,-s*.35],.04),cut(mass([s*.202,.24,-.01],[.045,.065,.035],[0,s*.3,-s*.35]),.02),cut(mass([s*.045,.03,.375],[.026,.022,.04]),.02),
        cut(mass([s*.115,.095,.2],[.055,.014,.05],[0,0,s*.22]),.02),mass([s*.12,.12,.17],[.07,.03,.05],[0,0,s*.22],.03),mass([s*.215,-.05,.09],[.045,.05,.06],[0,0,0],.04)]),
      // The mouth grins from ear to ear, open enough to look into.
      cut(lump([0,-.095,.24],[.1,.014,.16],[0,0,0],.012),.015),...both(s=>[cut(bone([s*.1,-.093,.26],[s*.235,-.045,.14],.025,.008),.015)])],.029,bronze(blueBronze,clay),{rough:.008});
  });
  both(s=>{ball(h,'#a39786',s*.052,-.094,.2,.02,.015,.02);ball(h,'#1a1512',s*.052,-.094,.219,.009);return []});
}

// ---------- Stone, words and where they stand
// A block whose top is narrower than its foot: [width, depth] below and above.
function tapered(g,c,y,Y,[w,d],[W,D]=[w,d],x=0,z=0){
  const p=[[-w,y,d],[w,y,d],[w,y,-d],[-w,y,-d],[-W,Y,D],[W,Y,D],[W,Y,-D],[-W,Y,-D]].map(([a,b,e])=>[x+a/2,b,z+e/2]),pos=[],index=[];
  for(const f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]]){const n=pos.length/3;for(const i of f)pos.push(...p[i]);index.push(n,n+1,n+2,n,n+2,n+3)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(index);geo.computeVertexNormals();
  return mesh(g,geo,c,0,0,0);
}
// Courses of cut stone, with their joints drawn in a darker tone.
function coursed(g,c,joint,y,Y,a,b,rows,split=2){
  tapered(g,c,y,Y,a,b);
  for(let i=0;i<rows;i++){
    const h=(Y-y)/rows,t=(i+.5)/rows,at=u=>[lerp(a[0],b[0],u)+.012,lerp(a[1],b[1],u)+.012],[w,d]=at(i/rows);
    if(i)box(g,joint,0,y+h*i,0,w,.022,d);
    const n=split+i%2,[W,D]=at(t);
    for(let k=1;k<n;k++)for(const s of [-1,1]){const u=(k/n-.5);box(g,joint,W*u,y+h*(i+.5),s*(D/2-.012),.02,h,.03);box(g,joint,s*(W/2-.012),y+h*(i+.5),D*u,.03,h,.02)}
  }
}
// Cut letters: lines of [text, size] on the colour of their stone.
function cutWords(lines,ink,paper,{w=512,h=256,font='Georgia,serif',gap=1.35}={}){
  return sheetFace(w,h,c=>{
    c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
    let y=(h-lines.reduce((s,l)=>s+l[1]*gap,0))/2;
    for(const [text,size,style='bold'] of lines){c.font=style+' '+size+'px '+font;y+=size*gap/2;c.fillText(text,w/2,y,w*.95);y+=size*gap/2}
  });
}
// The part of a sheet on a round or oval plate that lies flat.
function sheetDisc(g,{geo,mat},x,y,z,rx,rz){
  const uv=geo.attributes.uv,u=[uv.getX(0),uv.getX(1)],v=[uv.getY(2),uv.getY(0)],n=36,pos=[0,0,0],nor=[0,1,0],tex=[(u[0]+u[1])/2,(v[0]+v[1])/2],index=[];
  for(let i=0;i<n;i++){const a=i*TAU/n,s=sin(a),c=cos(a);pos.push(s*rx,0,c*rz);nor.push(0,1,0);tex.push(lerp(u[0],u[1],.5+s/2),lerp(v[0],v[1],.5+c/2));index.push(0,1+i,1+(i+1)%n)}
  const disc=new T.BufferGeometry();disc.setAttribute('position',new T.Float32BufferAttribute(pos,3));disc.setAttribute('normal',new T.Float32BufferAttribute(nor,3));disc.setAttribute('uv',new T.Float32BufferAttribute(tex,2));disc.setIndex(index);
  const m=mesh(g,disc,mat,x,y,z);m.castShadow=false;return m;
}
// Everything that stands here: true height and height in the game in metres, pedestal and all, and what is solid.
const artworks=[];
// `k` enlarges a piece that is modelled in true metres. `solids` are blocks [x, z, width, depth, height] or, with one
// width, round ones [x, z, across, 0, height]; `room` is how far lamps, trees and benches keep away.
// `deck` is the level of a terrace that it stands on.
function artwork(id,name,x,z,yaw,k,solids,build,room=2,apart=false,deck){
  const g=group(campus,x,0,z,yaw),body=group(g);body.scale.setScalar(k);build(body,g);
  const s=sin(yaw),c=cos(yaw),at=(a,b)=>[x+(a*c+b*s)*k,z+(b*c-a*s)*k];
  const walls=solids.map(([a,b,w,d,h])=>{
    const p=[];if(d)for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])p.push(...at(a+u*w/2,b+v*d/2));else for(let i=0;i<10;i++)p.push(...at(a+sin(i*TAU/10)*w/2,b+cos(i*TAU/10)*w/2));
    return solidPoly(new Float32Array(p),h*k,deck??elevation(...(apart?at(a,b):[x,z])));
  });
  g.updateWorldMatrix(true,true);let top=0;const layers=[]; // [low, high] of every part, for tests/statues.py.
  body.traverse(o=>{if(o.isMesh){worldBox.setFromObject(o);top=max(top,worldBox.max.y);layers.push([worldBox.min.y,worldBox.max.y])}});
  kept.push([x,z,room]);artworks.push({id,name,x,z,yaw,scale:k,true:round(top/k*100)/100,height:round(top*100)/100,walls,layers,deck});if(deck!==undefined)g.userData.base=deck;return g;
}
const paleGranite='#c9c6bf',graniteJoint='#8f8b86',cappedStone='#b39c86';
function bearStatue([name,x,z,yaw,clue,fact,radius],k,solids,build,room){
  const id='bear'+bears.length;bears.push({id,x,z,name,clue,fact,yaw,radius});
  artwork(id,name,x,z,yaw,k,solids,build,room);
}
// The two trees behind Bronze Bruno are hollies: they stay below its shoulders.
const holly=(x,z)=>hypot(x-45,z+51.6)<2.5?.52:1;
function addBears(){
  // On a tall pedestal of granite courses at the top of the Green, as at Marvel Gymnasium before. The words are those cut in it.
  bearStatue(['Bronze Bruno',39.5,-51.1,-PI/2,'By the arch at Faunce House','Brown’s first bear statue arrived in 1927. Its green patina is a familiar sight at the corner of the Main Green.',7],1.7,
    [[0,0,2,1.72,1.62],[0,0,1.05,.95,3.75]],g=>{
      tapered(g,'#b9b4ab',-.4,.1,[2.08,1.8],[2.02,1.74]);coursed(g,paleGranite,graniteJoint,.1,1.48,[1.98,1.7],[1.7,1.42],5);tapered(g,cappedStone,1.48,1.62,[1.8,1.52]);
      const front=sheetPlane(g,cutWords([['GIVEN BY ALUMNI AND UNDERGRADUATES',22],['TO BROWN UNIVERSITY',22],['TO SYMBOLIZE THOSE QUALITIES OF',22],['STRENGTH  COURAGE  ENDURANCE',30],['WHICH GO FAR TO MAKE MEN INVINCIBLE',22],['MCMXXVIII',22]],'#4d4a46',paleGranite,{w:560,h:236}),0,.92,.806,1.3,.55);front.rotation.x=-.1;
      box(g,'#4b5157',0,1.26,-.76,.62,.24,.06);
      const back=sheetPlane(g,cutWords([['THIS IS A PIECE OF THE SLATE ROCK',22],['ON WHICH ROGER WILLIAMS LANDED',22],['WHEN HE CAME HERE IN 1636',22],['TO HOLD FORTH HIS LIVELY EXPERIMENT',22],['OF INDEPENDENCE WITH STRENGTH & COURAGE',22],['MAY HIS SPIRIT LIVE IN BROWN MEN',22]],'#4d4a46',paleGranite,{w:560,h:216}),0,.85,-.813,1.25,.48);back.rotation.set(.1,PI,0,'YXZ');
      const b=group(g,0,1.62,0);
      model(b,'brunoGround',()=>skin([mass([0,.02,.02],[.8,.13,.66]),mass([.25,.05,.25],[.4,.1,.3]),cut(lump([0,-.3,0],[2,.3,2]),.01)],.08,bronze(greenBronze),{rough:.012}));
      bronzeBruno(group(b,0,.12,.02));
    },4.2);
  bearStatue(['Little Bear Fountain',-72.9,145.4,-PI/2,'By the Faculty Club, south of George Street','Look closely at the bear leaning over the bowl. Water once flowed from its nose.',5],1.6,
    [[0,.35,1.5,1.9,.5],[0,-.05,.7,1,2.1]],g=>{
      const granite='#a5947c',dark='#7b6c58';
      // A bowl with a flat front for the words, and a step on which the stump stands.
      tapered(g,granite,-.3,.3,[1.16,.95],[1.1,.9],0,-.22);tapered(g,'#4c4a40',.3,.33,[.8,.7],[.78,.68],0,-.2);
      cyl(g,granite,0,.08,.72,.66,.76,.74,20);tapered(g,granite,-.3,.44,[1,.3],[1,.3],0,1.3);cyl(g,dark,0,.462,.72,.57,.012,.57,20);cyl(g,'#6fa7b8',0,.47,.72,.52,.012,.52,20);ring(g,granite,0,.45,.72,.655,.085,28).rotation.x=PI/2;
      sheetPlane(g,cutWords([['THE BROWN BEAR',44],['FROM',36],['THEODORE FRANCIS GREEN',44]],'#4a4031',granite,{w:512,h:180}),0,.24,1.453,.94,.33);
      cyl(g,'#3c3a30',0,.5,.95,.06,.08,.05,8);
      // Water leaves the bowl in two thin arcs.
      for(const s of [-1,1]){const p=t=>[s*(.03+t*.2),.52+t*3.4-t*t*3.7,.95-t*.5];for(let i=0;i<9;i++)rod(g,'#d3ecf2',p(i/9),p((i+1)/9),.012,.012,5)}
      littleBear(group(g,0,.33,-.2));
    },3.2);
  bearStatue(['Swearer Bear',-15.6,136.6,PI/2,'In the Maddock garden, south of George Street','Two human eyes peek from the open mouth of this Maddock garden bear, like a student inside a mascot suit.',5],1.8,
    [[0,.05,1.5,.95,.36],[0,.05,.75,.6,2.05]],g=>{
      model(g,'swearerRock',()=>skin([mass([0,.02,.05],[.8,.4,.55],[.03,.06,-.03]),lump([-.1,.05,.08],[.5,.27,.38],[.03,.3,-.03],.08,.08),mass([-.55,-.02,.3],[.34,.3,.26],[0,.4,0],.05),mass([.58,-.02,-.15],[.27,.3,.3],[0,0,0],.05),cut(lump([0,.6,0],[2,.24,2],[.02,0,0],0),.02)],.14,
        (x,y,z,u,v)=>(v>.6?rockTones[2]:u+w1(x,z)>.2?rockTones[1]:rockTones[0]),{flat:true}));
      swearerBear(group(g,.02,.35,.02));
    },3);
  bearStatue(['Indomitable',443.8,-427.9,-.7,'At Ittleson Quad, northeast of Pembroke','At ten feet tall, this bronze bear welcomes visitors to Brown’s athletics complex.',7.4],1.6,
    [[0,0,1.9,1.9,1.12],[0,0,1.5,1.2,4.25]],g=>{
      tapered(g,'#4a2f26',-.5,1.12,[1.9,1.9]);tapered(g,'#5d3b2d',1.12,1.14,[1.86,1.86]);
      // The words on the plinth are the game's.
      sheetPlane(g,cutWords([['INDOMITABLE',58],['NICK BIBBY  ·  2013',30]],'#d9b98a','#4a2f26',{w:480,h:150}),0,.72,.953,1.2,.375);
      indomitable(group(g,0,1.14,-.05));
    },4.4);
}
const rockTones=['#6d675f','#8f887d','#b1a99b'].map(clayRgb),w1=(x,z)=>.2*sin(x*9+z*5);

// ---------- People in bronze
// A man's head, looking along +z, .27 m high.
const manHead=()=>[mass([0,.02,-.01],[.088,.115,.108]),mass([0,-.055,.03],[.062,.07,.07],[0,0,0],.04),bone([0,.02,.1],[0,-.03,.118],.012,.019,.015),mass([0,.05,.085],[.06,.014,.022],[0,0,0],.02),
  ...both(s=>[cut(mass([s*.036,.018,.107],[.02,.013,.016]),.01),mass([s*.092,0,-.005],[.012,.03,.018],[0,0,0],.01)]),mass([0,-.072,.09],[.03,.01,.016],[0,0,0],.01),bone([0,-.07,-.02],[0,-.22,-.03],.056,.066,.03)];
const locks=(n,r,at)=>Array.from({length:n},(_,i)=>mass(...at(i,n),undefined,.012)).map(p=>(p.r=p.r.map(v=>v*r),p));
const folds=(x,y,z)=>sin(atan2(x,z)*13+y*5+sin(y*9)*.8);
// Marcus Aurelius: the emperor of the Capitoline Hill, without stirrups, holding out his hand over his horse.
function marcusAurelius(g){
  model(g,'marcusHorse',()=>skin([
    mass([0,1.9,-.93],[.58,.62,.66]),mass([0,1.86,-.05],[.56,.6,.95],[0,0,0],.2),mass([0,1.9,1.02],[.48,.62,.52],[0,0,0],.2),mass([0,1.62,1.22],[.36,.34,.3],[0,0,0],.12),
    bone([0,2.2,1.05],[0,2.98,1.52],.45,.27,.16),bone([0,2.75,1.35],[0,3.2,1.62],.3,.2,.12),mass([0,2.86,1.22],[.1,.55,.2],[.5,0,0],.08),
    // The head hangs almost upright from an arched neck.
    bone([0,3.16,1.76],[0,2.72,2.03],.235,.17,.1),bone([0,2.72,2.03],[0,2.42,2.13],.155,.12,.08),mass([0,2.4,2.17],[.11,.09,.1],[0,0,0],.05),...both(s=>[mass([s*.13,2.98,1.76],[.1,.2,.17],[-.5,0,0],.06),bone([s*.11,3.32,1.63],[s*.14,3.55,1.66],.06,.022,.03)]),
    // Legs: the right foreleg is lifted.
    bone([-.27,1.62,1.2],[-.27,1.33,1.98],.25,.15,.12),bone([-.27,1.33,1.98],[-.27,.68,1.9],.125,.075,.05),bone([-.27,.68,1.9],[-.27,.46,1.78],.08,.1,.03),mass([-.27,.41,1.72],[.13,.09,.14],[.9,0,0],.03),
    bone([.27,1.6,1.12],[.27,.75,1.17],.24,.115,.12),bone([.27,.75,1.17],[.27,.18,1.12],.11,.075,.04),bone([.27,.16,1.12],[.27,.05,1.2],.08,.13,.03),
    bone([-.29,1.75,-1.1],[-.3,1.22,-1.38],.42,.2,.14),bone([-.3,1.22,-1.38],[-.3,.8,-1.82],.17,.105,.06),bone([-.3,.8,-1.82],[-.3,.17,-1.72],.105,.075,.04),bone([-.3,.16,-1.72],[-.3,.05,-1.62],.08,.13,.03),
    bone([.29,1.75,-.98],[.3,1.2,-.82],.42,.2,.14),bone([.3,1.2,-.82],[.3,.72,-1.08],.17,.105,.06),bone([.3,.72,-1.08],[.3,.17,-.66],.105,.075,.04),bone([.3,.16,-.66],[.3,.05,-.54],.08,.13,.03),
    bone([0,2.32,-1.48],[0,2.5,-1.72],.13,.17,.06),bone([0,2.5,-1.72],[0,1.95,-1.96],.18,.16,.06),bone([0,1.95,-1.96],[0,1.25,-1.88],.16,.07,.05),
    // Saddle cloth.
    mass([0,2.16,.12],[.6,.4,.52],[0,0,0],.03)],.105,bronze(verdigris,(x,y,z)=>sin(y*3+z*4+sin(x*5))*.8,.6)));
  for(let i=0;i<8;i++){const t=i/7;box(g,'#3a6b5e',0,lerp(3.42,2.72,t),lerp(1.5,.92,t),.1,.2,.17).rotation.x=.5}
  both(s=>{ball(g,'#1b2f2b',s*.205,3.06,1.86,.035);rod(g,'#2c5148',[s*.13,2.52,2.1],[s*.24,2.7,.95],.018,.018,5);return []});
  model(g,'marcusRider',()=>skin([
    mass([0,2.62,.3],[.34,.28,.3]),bone([0,2.7,.3],[0,3.3,.34],.29,.33,.12),mass([0,3.42,.36],[.36,.2,.23],[0,0,0],.1),bone([0,3.5,.35],[0,3.72,.38],.12,.1,.05),
    ...both(s=>[bone([s*.26,2.6,.38],[s*.56,2.32,.86],.235,.155,.1),bone([s*.56,2.32,.86],[s*.64,1.62,.72],.15,.095,.06),mass([s*.65,1.44,.84],[.085,.085,.22],[.5,s*.25,0],.05),mass([s*.42,2.42,.62],[.19,.15,.26],[.45,s*.5,0],.06)]),
    bone([-.33,3.48,.36],[-.52,3.42,.86],.14,.105,.06),bone([-.52,3.42,.86],[-.5,3.56,1.4],.1,.07,.04),mass([-.5,3.57,1.5],[.07,.035,.12],[-.1,0,0],.03),...[-1,0,1].map(i=>bone([-.5+i*.04,3.575,1.56],[-.5+i*.055,3.57,1.7],.02,.013,.01)),
    bone([.34,3.44,.34],[.5,2.98,.34],.145,.12,.06),bone([.5,2.98,.34],[.28,2.86,.8],.11,.075,.05),mass([.25,2.87,.86],[.08,.07,.1],[0,0,0],.03),
    // The cloak is pinned at the right shoulder and falls behind him over the horse.
    mass([.08,3.46,.24],[.4,.2,.3],[0,0,.15],.06),bone([0,3.4,.1],[.1,2.6,-.3],.3,.36,.1),bone([.35,3.2,.1],[.5,2.3,-.2],.2,.16,.1),bone([-.3,2.9,-.05],[-.46,2.05,-.42],.15,.17,.08)],.085,bronze(verdigris,folds,.55)));
  const h=group(g,0,3.93,.42);h.scale.setScalar(1.75);h.rotation.x=.06;
  model(h,'marcusHead',()=>skin([...manHead(),bone([0,-.09,.07],[0,-.14,.075],.045,.03,.02),...locks(20,1,(i)=>{const a=i*2.4,u=i/20;return [[cos(a)*.095*(1-u*.7),.045+u*.085,sin(a)*.1*(1-u*.7)-.022],[.034,.034,.034]]})],.0215,bronze(verdigris,null,.6)));
}
// Caesar Augustus: a copy of the marble from Prima Porta. A hurricane took the right arm in 1938.
function caesarAugustus(g){
  const tones=['#1d2b28','#33493f','#4c6a5b','#6f9480','#a4c5b0'];
  model(g,'caesar',()=>skin([
    // The weight is on the right leg, and the left heel is off the ground.
    bone([-.12,1,0],[-.14,.56,.03],.115,.07,.06),bone([-.14,.56,.03],[-.14,.1,-.01],.072,.043,.04),mass([-.15,.035,.07],[.05,.035,.13],[0,-.25,0],.02),
    bone([.12,1,0],[.19,.57,.07],.115,.07,.06),bone([.19,.57,.07],[.24,.17,-.22],.072,.043,.04),mass([.255,.07,-.16],[.048,.04,.13],[.55,.35,0],.02),
    bone([0,1.02,0],[0,.76,.01],.17,.2,.03),bone([0,1.08,0],[.01,1.4,.01],.165,.195,.08),mass([.01,1.42,.03],[.225,.16,.15],[0,0,0],.06),...both(s=>[mass([s*.09+.01,1.45,.13],[.09,.075,.045],[0,0,0],.03),mass([s*.235,1.53,.01],[.1,.085,.1],[0,0,s*.3],.04)]),
    // The mantle runs round the hips and hangs over the left forearm.
    bone([-.24,1.02,.06],[-.02,1,.2],.065,.075,.03),bone([-.02,1,.2],[.24,1.1,.17],.075,.085,.03),bone([-.22,.93,.08],[.1,.88,.22],.05,.07,.03),bone([.1,.88,.22],[.33,1.04,.14],.06,.08,.03),bone([-.24,1.02,.04],[0,1.02,-.19],.065,.07,.03),bone([0,1.02,-.19],[.28,1.1,-.08],.07,.08,.03),
    bone([.36,1.16,.08],[.39,.62,.02],.085,.07,.04),bone([.41,1.14,.17],[.43,.44,.12],.065,.045,.03),bone([.35,1.08,.24],[.36,.6,.2],.055,.04,.03),
    bone([-.26,1.54,.02],[-.36,1.59,.07],.082,.068,.03),cut(lump([-.46,1.62,.1],[.045,.12,.12],[0,.4,.4]),.005),
    bone([.28,1.5,0],[.37,1.2,-.02],.078,.066,.04),bone([.37,1.2,-.02],[.31,1.14,.28],.062,.043,.03),mass([.3,1.13,.33],[.04,.045,.06],[0,0,0],.02),
    // Cupid rides a dolphin at his right foot.
    bone([-.36,.05,.08],[-.38,.3,.02],.085,.075,.03),bone([-.38,.3,.02],[-.3,.55,-.05],.07,.035,.03),mass([-.36,.42,.1],[.06,.085,.055],[0,0,0],.02),mass([-.36,.57,.12],[.05,.055,.05],[0,0,0],.015),bone([-.36,.45,.12],[-.24,.5,.15],.022,.018,.01)],.041,
    bronze(tones,(x,y,z)=>y<.99||x>.25?folds(x,y,z)*.8:abs(sin(x*13))*abs(sin(y*11))*1.2-.5,.6)));
  // Leather strips under the cuirass, and its edge.
  for(let i=0;i<15;i++){const a=(i/15)*TAU,b=group(g,sin(a)*.235,.76,cos(a)*.225+.01,a);b.rotation.order='YXZ';b.rotation.x=-.16;box(b,tones[i%2?1:3],0,0,0,.082,.27,.03);ball(b,tones[2],0,-.135,0,.041,.03,.015)}
  both(s=>{for(let i=0;i<5;i++){const a=s*(PI/2+(i-2)*.42),b=group(g,s*.27+sin(a)*.075,1.46,cos(a)*.1,a);b.rotation.order='YXZ';b.rotation.x=-.35;box(b,tones[i%2?1:3],0,0,0,.05,.13,.018)}return []});
  const h=group(g,.005,1.79,.03,-.32);h.rotation.z=.04;h.scale.setScalar(1.1);
  model(h,'caesarHead',()=>skin([...manHead(),mass([0,.065,-.02],[.094,.082,.112],[0,0,0],.015),...locks(9,1,(i,n)=>[[(i/(n-1)-.5)*.15,.085-abs(i/(n-1)-.5)*.03,.085-abs(i/(n-1)-.5)*.06],[.016,.024,.016]])],.0175,bronze(tones,null,.55)));
}
// Dante, with his cap and his long profile, by Paolo Abbate.
function danteBust(g){
  model(g,'dante',()=>skin([mass([0,.16,0],[.3,.17,.17]),mass([0,.05,0],[.2,.14,.15],[0,0,0],.05),bone([0,.2,0],[0,.42,.02],.085,.075,.05),mass([0,.54,.02],[.092,.13,.112],[0,0,0],.03),mass([0,.45,.06],[.05,.055,.06],[0,0,0],.03),
    bone([0,.585,.12],[0,.5,.165],.02,.03,.012),mass([0,.63,-.02],[.115,.08,.135],[.12,0,0],.02),bone([0,.66,-.05],[.02,.68,-.17],.075,.05,.04),...both(s=>[bone([s*.095,.6,.01],[s*.09,.4,-.01],.03,.035,.02),cut(mass([s*.036,.565,.13],[.02,.013,.018]),.01)]),cut(lump([0,-.2,0],[1,.2,1]),.01)],.028,bronze(darkBronze,(x,y,z)=>y<.33?sin(x*26+y*9)*.5:0,.55)));
}
// One dancer of three, pressed from crumpled foil and cast in steel: every facet catches its own light.
const steelTones=['#5d656a','#8d979c','#b7c0c4','#dde3e5','#f8fafa'].map(clayRgb);
function dancer(kind){
  const [lean,step,kick]=[[.1,.16,0],[-.06,.24,.34],[.02,-.2,.12]][kind],p=[
    bone([-.09,.86,0],[-.1-step*.3,.45,step*.3],.09,.07,.03),bone([-.1-step*.3,.45,step*.3],[-.1,.04,step*.2],.07,.05,.03),mass([-.1,.04,step*.2+.07],[.05,.04,.12]),
    bone([.09,.86,0],[.14+step*.4,.48+kick*.7,-step*.3+kick*.6],.09,.07,.03),bone([.14+step*.4,.48+kick*.7,-step*.3+kick*.6],[.16+step*.5,.05+kick,-step*.8-kick*.1],.07,.05,.03),mass([.16+step*.5,.05+kick,-step*.8+.05-kick*.1],[.05,.04,.11]),
    bone([0,.88,0],[lean,1.42,.02],.12,.15,.05),mass([lean*1.35,1.7,.03],[.1,.125,.11],[0,0,0],.02),bone([lean,1.45,.02],[lean*1.3,1.62,.03],.06,.06,.03),
    bone([lean-.14,1.44,0],[-.52,1.3,-.03],.065,.05,.03),bone([-.52,1.3,-.03],[-.96,1.42,0],.05,.045,.03),bone([lean+.14,1.44,0],[.52,1.32,-.03],.065,.05,.03),bone([.52,1.32,-.03],[.96,1.42,0],.05,.045,.03)];
  return skin(p,.092,(x,y,z,u,v,w)=>steelTones[clamp(floor(2.1+v*1.5+1.7*sin(x*41+y*23)*sin(z*37-y*29)),0,4)],{flat:true,rough:.02});
}

// ---------- Sculptures
const barkTones=['#33261f','#4b392e','#665040','#82695a','#a38b78'];
// Giuseppe Penone, “Idee di pietra”: a bronze nut tree, 27 ft tall, with its boughs cut short and a river stone in the fork.
function stoneTree(g){
  model(g,'stoneTree',()=>skin([
    bone([0,-.1,0],[.12,1.4,.05],.36,.27,.1),bone([.12,1.4,.05],[-.02,3.2,.1],.27,.235,.1),bone([-.02,3.2,.1],[.1,4.75,0],.235,.26,.1),...[0,1.9,3.6,5].map(a=>bone([sin(a)*.62,-.08,cos(a)*.62],[0,.45,0],.09,.2,.12)),
    // Three boughs hold the stone and a fourth points away.
    bone([.1,4.7,0],[-.62,5.7,.3],.2,.14,.08),bone([-.62,5.7,.3],[-.72,7.1,.05],.14,.1,.05),bone([-.72,7.1,.05],[-.98,8.05,.1],.1,.075,.04),bone([-.7,6.9,.1],[-.35,7.7,.3],.075,.06,.04),
    bone([.1,4.7,0],[.72,5.75,-.45],.2,.14,.08),bone([.72,5.75,-.45],[.78,7,-.35],.14,.1,.05),bone([.78,7,-.35],[1.05,7.9,-.5],.1,.07,.04),bone([.76,6.6,-.4],[.42,7.5,-.65],.075,.055,.04),
    bone([.1,4.8,0],[.35,5.75,.75],.18,.12,.08),bone([.35,5.75,.75],[.4,6.6,.85],.12,.08,.05),
    bone([.1,4.6,0],[1.25,5.1,.3],.17,.12,.08),bone([1.25,5.1,.3],[2,5.75,.5],.12,.08,.05),bone([1.35,5.15,.32],[1.9,5,.75],.085,.06,.04),bone([1.7,5.45,.42],[2.25,5.5,.15],.075,.05,.04),
    bone([-.3,5.2,.15],[-1.35,5.6,-.25],.12,.09,.06),bone([-1.3,5.58,-.23],[-1.75,6.4,-.3],.085,.06,.04),bone([-1.1,5.5,-.15],[-1.6,5.45,.3],.07,.05,.04)],.115,
    bronze(barkTones,(x,y,z)=>sin(atan2(x,z)*7+sin(y*2.4)*1.6)*.9,.35)));
  // Paler than the sky behind it is dark: two greys and the marks of the river.
  model(g,'stoneTreeStone',()=>skin([mass([.05,6.12,.12],[.82,.6,.66],[.2,.4,.15]),mass([.3,6.2,-.05],[.5,.5,.5],[0,0,0],.2),cut(lump([-.5,6.9,.6],[.6,.3,.6],[.5,.3,.4],.05),.1)],.19,
    (x,y,z,u,v)=>riverTones[v+.35*sin(x*5+z*7)>.45?2:v>-.35?1:0],{flat:true}));
}
const riverTones=['#8b8c8a','#c3c3bd','#ebe8df'].map(clayRgb);
// They stand on the lawn one by one, each at the height of the ground there.
function circleDance(g,x,z,k){
  const n=9,r=2.72;
  for(let i=0;i<n;i++){const a=i*TAU/n;model(group(g,sin(a)*r,(elevation(x+sin(a)*r*k,z+cos(a)*r*k)-elevation(x,z))/k,cos(a)*r,a),'dancer'+i%3,()=>dancer(i%3))}
}
// Martin Puryear's Slavery Memorial of 2014: a dome of cast iron, 8 ft across, half sunk in the lawn, and a chain that
// rises from its edge and breaks off. The cut ends are mirrors of the sky. Its words stand on a stone nearby.
function slaveryMemorial(g){
  const ironwork=['#33201c','#4f332b','#68463a','#805a4a','#9b7564'];
  model(g,'memorialDome',()=>skin([mass([0,-1.42,0],[1.92,1.87,1.92]),cut(lump([0,-1.6,0],[3,1.3,3]),0)],.17,bronze(ironwork,(x,y,z)=>sin(x*2.3+z)*sin(z*2.1-x)*.7,.4)));
  const lean=group(g,-.92,.12,0);lean.rotation.z=.24;const chain=group(lean,0,0,0,.7);
  const link=(y,turn,part)=>{
    const l=group(chain,0,y,0,turn),h=.18,r=.142,t=.08,arc=(from,to,mid)=>{for(let i=0;i<6;i++){const a=lerp(from,to,i/6),b=lerp(from,to,(i+1)/6);rod(l,ironwork[2],[cos(a)*r,mid+sin(a)*r,0],[cos(b)*r,mid+sin(b)*r,0],t,t,10)}};
    if(part!=='low')arc(PI,TAU,-h);if(part!=='high')arc(0,PI,h);
    for(const s of [-1,1]){const top=part==='high'?s>0?.26:.2:h;rod(l,ironwork[2],[s*r,-h,0],[s*r,top,0],t,t,10);if(part==='high')cyl(l,form('polishedSteel',()=>new T.MeshBasicMaterial({color:'#e1f4ff'})),s*r,top+.004,0,t*.99,.01,t*.99,12)}
  };
  link(.12,0,'low');link(.52,PI/2);link(.94,0,'high');
  // The stone is a round pillar cut at a slant.
  const p=group(g,-2.5,0,1.87,-PI/4),stoneGrey='#8f8f8b',face='#34383a',n=28,R=.52,top=(x,z)=>.92-z*.36,pos=[],index=[];
  for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,k=pos.length/3;for(const [t,low] of [[a,1],[b,1],[b,0],[a,0]]){const x=sin(t)*R,z=cos(t)*R;pos.push(x,low?-.4:top(x,z),z)}index.push(k,k+1,k+2,k,k+2,k+3)}
  const side=new T.BufferGeometry();side.setAttribute('position',new T.Float32BufferAttribute(pos,3));side.setIndex(index);side.computeVertexNormals();mesh(p,side,stoneGrey,0,0,0);
  const slant=group(p,0,.921,0);slant.rotation.x=Math.atan(.36);
  // The opening words of the stone.
  sheetDisc(slant,cutWords([['SLAVERY MEMORIAL',27],['This memorial recognizes Brown University’s',18,'normal'],['connection to the trans-Atlantic slave trade',18,'normal'],['and the work of Africans and African-Americans,',18,'normal'],['enslaved and free, who helped build our university,',18,'normal'],['Rhode Island, and the nation.',18,'normal'],['MARTIN PURYEAR  ·  2014',17]],'#f1ece0',face,{w:512,h:512,gap:1.7}),0,0,0,R,R*1.063);
}
// Henry Moore, “Reclining Figure No. 2, Bridge Prop”, 1963: one body in three pieces. The head end is +x.
function mooreFigure(g){
  tapered(g,'#a9aea4',-.3,.8,[2.95,1.55]);tapered(g,'#33443d',.8,.92,[2.98,1.58]);
  model(g,'moore',()=>skin([
    // Head and shoulders on two legs.
    mass([.8,1.72,0],[.085,.36,.17],[0,0,.08]),bone([.78,1.6,0],[.72,1.42,0],.1,.17,.06),bone([.75,1.45,.02],[1.18,.93,.1],.17,.1,.06),lump([.52,1.6,0],[.26,.06,.27],[0,.2,-.18],.07,.1),bone([.45,1.52,0],[.4,1.2,0],.2,.16,.08),bone([.4,1.25,.1],[.5,.93,.22],.13,.09,.05),bone([.4,1.25,-.1],[.46,.93,-.24],.13,.09,.05),
    // The middle leans on them like a bridge.
    lump([.2,1.36,0],[.18,.16,.24],[0,0,.15],.09,.03),lump([-.12,1.24,0],[.24,.12,.24],[0,0,.1],.1,.1),mass([-.3,1.14,.02],[.27,.2,.31],[0,0,.35],.1),cut(mass([.14,.98,0],[.2,.17,.6]),.05),
    // The knees stand apart.
    lump([-1.12,1.42,0],[.09,.5,.25],[0,.25,.05],.08,.05),mass([-1.08,1.4,.05],[.24,.4,.24],[0,0,-.15],.08),bone([-1,1.38,.1],[-.66,1.36,.12],.2,.05,.1),cut(mass([-.8,.95,.05],[.16,.3,.6],[0,0,.25]),.05),cut(lump([0,.72,0],[3,.2,2]),0)],.068,
    bronze(['#1f3a33','#2f5a4e','#437868','#6b9f8c','#a5cdb9'],(x,y,z)=>sin(x*4+sin(y*5))*sin(z*5+y*3)*.8,.75)));
}
// Howard Ben Tré's fountain for Casey Shearer '00, 2003: three bronze beads on a column of cast glass, 9 ft tall.
function shearerFountain(g,x,z,k){
  const granite='#a59a93',glassy='#d9dc93';
  cyl(g,granite,0,.02,0,1.62,.86,1.62,32);cyl(g,'#8d827c',0,.452,0,1.44,.012,1.44,32);cyl(g,'#53747a',0,.46,0,1.38,.012,1.38,32);cyl(g,granite,0,.47,0,.4,.05,.4,24);
  cyl(g,glassy,0,1.7,0,.16,2.45,.16,16);cyl(g,glassy,0,3.02,0,.165,.4,.2,16);
  for(const y of [.86,1.62,2.4]){ball(g,'#2f5560',0,y,0,.345,.31,.345,2);cyl(g,'#4b7f86',0,y+.27,0,.24,.06,.2,16);cyl(g,'#26444c',0,y-.27,0,.2,.06,.24,16)}
  // Water runs down from the top and drips from bead to bead.
  for(let i=0;i<14;i++){const a=i*TAU/14;rod(g,'#d3ecf2',[sin(a)*.35,2.36-(i%3)*.76,cos(a)*.35],[sin(a)*.36,1.98-(i%3)*.76,cos(a)*.36],.008,.008,4)}
  // The benches stand uphill, on the side away from the walk, each block on the ground there.
  for(const s of [-1,1])for(let i=0;i<4;i++){const a=s*(.62+i*.2),X=sin(a)*2.55,Z=cos(a)*2.55,b=box(g,granite,X,.125+(elevation(x-X*k,z-Z*k)-elevation(x,z))/k,Z,.54,.65,.5);b.rotation.y=a}
}
// Richard Fleischner's War Memorial, 1997: a lattice of bronze, a slab of marble through it and a long granite bench.
function warMemorial(g){
  const bar='#6f858c',marble='#d3cdc8';
  for(let i=0;i<=11;i++)box(g,bar,-1.7+i*3.4/11,1.42,0,.045,2.86,.13);for(let j=0;j<=12;j++)box(g,bar,0,.04+j*2.78/12,0,3.44,.045,.12);
  tapered(g,marble,-.3,2.4,[.26,1.7],[.26,1.7],-.62);
  // Its names are carved too small to read from here.
  const lines=sheetFace(256,340,c=>{c.fillStyle=marble;c.fillRect(0,0,256,340);c.fillStyle='#8d8681';const r=penRandom(41);for(let y=26;y<320;y+=9)for(const x of [18,98,178])c.fillRect(x,y,34+r()*30,3)});
  for(const s of [-1,1])sheetPlane(g,lines,-.62+s*.133,1.28,0,1.6,2.1).rotation.y=s*PI/2;
  tapered(g,'#8f8a88',-.3,.46,[3.3,.5],[3.3,.5],.1,1.75);
}
// Maya Lin, “Under the Laurentide”, 2014: water runs over an oval of granite cut to the bed of Narragansett Bay, 11 by 7 ft.
function waterTable(g){
  const rx=1.07,rz=1.68,top='#c9c8c4';
  const oval=(c,y,h,a,b)=>{const m=cyl(g,c,0,y,0,1,h,1,40);m.scale.set(a,h,b)};
  oval('#6d6c6b',-.18,.43,rx+.42,rz+.42);oval('#77756f',.2,.4,.42,.7);oval('#b0aea9',.52,.3,rx,rz);
  const map=sheetFace(384,600,(c,w,h)=>{
    c.fillStyle=top;c.fillRect(0,0,w,h);const r=penRandom(9);for(let i=0;i<40;i++)flick(c,r()*w,r()*h,60+r()*90,-14,1.6,'rgba(120,120,120,.22)');
    // Rivers from the north, the islands in the bay and three mouths to the sea.
    const water=(p,color,m)=>dryLine(c,curve(p,false,5),color,{w:m,seed:p[0][0],unit:7,gaps:0});
    for(const [color,k] of [['#5f7f8b',1],['#7fa9b6',.62]]){
      water([[214,26],[205,90],[186,140],[196,200],[182,262],[192,330],[170,410],[176,500],[160,590]],color,64*k);water([[330,120],[300,190],[286,250],[300,330],[268,420],[262,520],[270,590]],color,40*k);
      water([[92,150],[120,205],[168,240]],color,20*k);water([[196,200],[240,214],[290,236]],color,26*k);water([[214,26],[238,70],[262,64]],color,12*k);water([[60,300],[120,320],[180,330]],color,16*k);water([[176,420],[222,400],[268,420]],color,22*k);
    }
    c.fillStyle=top;for(const p of [[[214,300],[236,330],[226,386],[204,372]],[[216,430],[240,460],[232,530],[208,520]],[[146,356],[158,372],[150,392]]])fillShape(c,curve(p,true,4),top);
  });
  sheetDisc(g,map,0,.676,0,rx,rz);
}
// Carla Lavatelli, “1 1/2”, 1976: a disc of bronze and steel, pierced all over, on a dark block.
function oneAndHalf(g){
  tapered(g,'#22211f',-.4,1.1,[2.05,.75]);
  const r=1.35,holes=[[-.1,.62,.36],[.62,.42,.27],[.02,-.42,.42],[.76,-.36,.24],[.2,1.13,.1]];
  // Each half keeps to its side of the seam, and bites are taken out of the rim.
  const half=(from,to,color)=>{
    const s=new T.Shape(),bites=[2.5,2.72,.9,.62,.34,.1,-.16,1.12],n=90;
    for(let i=0;i<=n;i++){const a=lerp(from,to,i/n);let k=r;for(const b of bites){const d=abs(a-b)*r;if(d<.14)k=min(k,r-sqrt(.14*.14-d*d)*1.5)}s[i?'lineTo':'moveTo'](cos(a)*k,sin(a)*k)}
    s.closePath();
    for(const [x,y,q] of holes){const mid=(from+to)/2,side=x*cos(mid)+y*sin(mid);if(side>q){const h=new T.Path();h.absarc(x,y,q,0,TAU,true);s.holes.push(h)}}
    mesh(g,new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:9}),color,0,1.1+r*.98,-.1);
  };
  half(-.05,PI-.05,'#d8dbd6');half(PI-.05,TAU-.05,'#c99a4b');
  for(const s of [-1,1]){ball(g,'#7d5a2b',.28,2.05,s*.02,.2,.16,.2,2)}
}
// Dušan Džamonja, “America One”, 1990: a ball of brushed metal, taller than a person, made of thick discs that cut into one
// another so that their edges stand out as crescents. After photographs of the terrace of the Watson CIT.
function americaOne(g){
  tapered(g,'#8d8a86',-.3,.2,[1.9,1.5],[1.9,1.5]);tapered(g,'#a5a29d',.2,.26,[2,1.6],[1.96,1.56]);
  // Broad lenses about two leaning lines: where one cuts into the next, a crescent is left.
  model(group(g,0,1.05,0,.3),'americaOne',()=>skin([...both(s=>[0,1,2].map(i=>{const a=.35+i*PI/3+s*.26;return mass([s*(.3-i*.05)*cos(a)+s*.16,.05*(i-1),-s*(.3-i*.05)*sin(a)],[.24,.86,.8],[s*.3,a,s*.42],.012)})),cut(lump([0,-1.35,0],[2,.5,2]),0)],.042,
    (x,y,z,u,v,w)=>clayRgb(['#59646b','#8d979c','#b3bbbe','#d2d7d8','#f0f2f1'][clamp(floor(2.1+v*1.5+u*.8+w*.5),0,4)])));
}
// “Infinite Possibility”, 2019: a Möbius strip of polished steel, 15 ft long, that students designed and that marks noon.
// Light through a small hole in the upper band falls on a long figure eight drawn on the lower one. On two posts of glass.
function mobiusSundial(g){
  const n=96,half=.27,thin=.024,y0=1.04;
  const at=t=>V(2.02*cos(t)+.1*cos(2*t),y0+.36*sin(2*t)+.15*cos(t),.4*sin(t));
  const frame=i=>{
    const t=i*TAU/n,p=at(t),d=at(t+.01).sub(at(t-.01)).normalize(),z=V(0,0,1),a=z.clone().addScaledVector(d,-z.dot(d)).normalize(),b=V().crossVectors(d,a);
    // Half a turn in the strip over the whole loop: its one side meets itself.
    const k=(t-PI/2)/2,wide=b.clone().multiplyScalar(cos(k)).addScaledVector(a,sin(k)),up=V().crossVectors(d,wide);return {p,wide,up,d};
  };
  const corner=(f,i)=>f.p.clone().addScaledVector(f.wide,[1,1,-1,-1][i]*half).addScaledVector(f.up,[1,-1,-1,1][i]*thin);
  model(g,'mobius',()=>{
    const pos=[],hue=[],tri=[],tones=['#5d6a68','#8b989b','#b3bec3','#d5dde0','#f4f7f6'].map(clayRgb);
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      // The last piece joins the first upside down.
      const F=frame(i),G=frame(i+1),q=[corner(F,j),corner(F,(j+1)%4),corner(G,(j+1)%4),corner(G,j)],m=pos.length/3,c=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize();
      if(c.dot(q[0].clone().add(q[1]).multiplyScalar(.5).sub(F.p))<0)tri.push(m,m+3,m+2,m,m+2,m+1);else{tri.push(m,m+1,m+2,m,m+2,m+3);c.negate().negate()}
      const out=c.clone();if(c.dot(q[0].clone().add(q[1]).multiplyScalar(.5).sub(F.p))<0)out.negate();
      const s=out.y*1.5+out.x*.35+.3*sin(i*.55)+(j%2?0:.8),tone=tones[s<-.8?0:s<-.15?1:s<.45?2:s<1?3:4];
      for(const v of q){pos.push(v.x,v.y,v.z);hue.push(...tone)}
    }
    return clayPieces(pos,pos,hue,tri,true);
  });
  // The hole, and the year's noons as a figure eight on the broad front band.
  const face=(t,u,k,s=1)=>{const f=frame(t*n/TAU);return f.p.addScaledVector(f.wide,u).addScaledVector(f.d,k).addScaledVector(f.up,s*(thin+.006)).toArray()};
  for(const s of [-1,1]){
    let last=null;for(let i=0;i<=28;i++){const a=i*TAU/28,p=face(1.98+.42*cos(a),.085*sin(2*a),0,s);if(last)rod(g,'#4d565a',last,p,.009,.009,4);last=p}
    rod(g,'#4d565a',face(1.5,0,0,s),face(2.46,0,0,s),.006,.006,4);
  }
  {const f=frame(n*.11),p=f.p.toArray(),k=thin+.01;rod(g,'#2d3335',f.p.clone().addScaledVector(f.up,-k).toArray(),f.p.clone().addScaledVector(f.up,k).toArray(),.045,.045,12)}
  // Posts of thick glass, up into the lowest bends.
  for(const t of [1.18*PI/1,1.78*PI]){const p=at(t);for(const k of [-.075,.075]){box(g,'#a9cfc0',p.x+k,(p.y-.1)/2-.12,p.z,.05,p.y+.1,.3);box(g,'#d9eee4',p.x+k,(p.y-.1)/2-.12,p.z+.151,.05,p.y+.1,.012)}}
}
// The bronze plan of Pembroke College as it stood, on a block of granite.
function pembrokeTribute(g){
  tapered(g,'#a7a5a2',-.3,.78,[1.3,1.3],[1.24,1.24]);cyl(g,'#5c4433',0,.8,0,.56,.05,.55,36);
  sheetDisc(g,sheetFace(400,400,(c,w)=>{
    c.fillStyle='#8c6b54';c.fillRect(0,0,w,w);c.fillStyle='#5a4335';c.fillRect(56,0,22,w);c.fillRect(322,40,20,w);c.fillRect(0,318,w,22);c.fillRect(60,44,w-100,18);
    c.fillStyle='#3a2a22';for(const [x,y,a,b] of [[236,120,90,26],[300,90,26,110],[236,196,90,26],[150,190,62,24],[166,206,52,30],[156,100,38,38],[88,92,28,36]])c.fillRect(x,y,a,b);
    c.fillStyle='#f0dcc0';c.textAlign='center';c.font='bold 20px Georgia,serif';c.fillText('BROWN STREET',w/2,38);c.fillText('THAYER STREET',w/2,366);for(const [x,s,t] of [[34,-1,'MEETING STREET'],[368,1,'BOWEN STREET']]){c.save();c.translate(x,w/2);c.rotate(s*PI/2);c.fillText(t,0,6);c.restore()}
  }),0,.829,0,.53,.53);
}
function raiseArt(){
  artwork('marcus','Marcus Aurelius',103.5,2,PI/2,1.12,[[0,0,2.7,4.7,.42],[0,0,2.1,4.1,2.85],[0,.1,1,3.4,5.6],[0,.35,.9,.9,7.1]],g=>{
    const pale='#bdbab5',dark='#a39f9b';
    tapered(g,dark,-.7,.42,[2.7,4.7],[2.66,4.66]);tapered(g,pale,.42,.74,[2.3,4.3],[2.28,4.28]);tapered(g,dark,.74,.95,[2.24,4.24],[1.9,3.9]);tapered(g,pale,.95,2.3,[1.74,3.74]);
    for(const s of [-1,1]){tapered(g,dark,1.1,2.16,[.03,2.7],[.03,2.7],s*.875);tapered(g,pale,1.17,2.09,[.05,2.56],[.05,2.56],s*.88);for(const t of [-1,1])tapered(g,pale,.95,2.3,[.22,.42],[.22,.42],s*.8,t*1.72)}
    tapered(g,dark,2.3,2.48,[1.8,3.8],[2.06,4.06]);tapered(g,pale,2.48,2.72,[2.12,4.12],[2.16,4.16]);tapered(g,'#6f9184',2.72,2.8,[1.75,3.9],[1.65,3.8]);
    const words=cutWords([['THE GIFT OF',30],['MOSES BROWN IVES GODDARD',34],['TO',26],['BROWN UNIVERSITY',34],['MCMVII',30]],'#5a5650',pale,{w:640,h:236});
    sheetPlane(g,words,.908,1.63,0,2.4,.86).rotation.y=PI/2;
    marcusAurelius(group(g,0,2.8,0));
  },3.4);
  artwork('caesar','Caesar Augustus',139.4,136.4,-PI/2,1.55,[[0,0,1.3,1.3,1.6],[0,0,.85,.7,3.6]],g=>{
    const pale='#c4c1ba';
    tapered(g,'#aaa69e',-.4,.16,[1.3,1.3]);tapered(g,pale,.16,1.28,[1.1,1.1],[.98,.98]);tapered(g,'#aaa69e',1.28,1.36,[1,1],[1.2,1.2]);tapered(g,pale,1.36,1.44,[1.22,1.22]);tapered(g,'#22312d',1.44,1.6,[.92,.84]);
    sheetPlane(g,cutWords([['THE GIFT OF',26],['MOSES BROWN',30],['IVES GODDARD',30],['TO BROWN UNIVERSITY',26]],'#55514a',pale,{w:400,h:236}),0,.78,.532,.84,.5).rotation.x=-.05;
    sheetPlane(g,cutWords([['CAESAR AUGUSTUS',40]],'#a4c5b0','#22312d',{w:420,h:64}),0,1.52,.422,.8,.12);
    caesarAugustus(group(g,0,1.6,.02));
  },2.6);
  artwork('penone','Idee di pietra',-24.9,22.1,.6,1.12,[[0,0,.8,0,4.6],[0,0,2.2,0,6.6]],g=>{cyl(g,'#8a4a35',0,.03,0,1.15,.07,1.05,18);stoneTree(g)},2.4);
  artwork('circle','Circle Dance',128.6,-119,0,1.4,Array.from({length:9},(_,i)=>[sin(i*TAU/9)*2.72,cos(i*TAU/9)*2.72,1.25,0,1.82]),g=>circleDance(g,128.6,-119,1.4),5.4,true);
  // Its walls are taller than standCap: nobody climbs this one.
  artwork('slavery','Slavery Memorial',-70.7,-51,PI/4,1.3,[[0,0,2.44,0,1.35],[-1.05,0,.7,.6,1.45],[-2.5,1.87,1.04,0,1.35]],slaveryMemorial,2.6);
  artwork('moore','Reclining Figure No. 2, Bridge Prop',-1.2,-37.4,0,1.3,[[0,0,2.98,1.58,.92],[0,0,2.5,.9,1.95]],mooreFigure,3.4);
  artwork('shearer','Casey Shearer Memorial',56.9,-50.8,PI,1.2,[[0,0,3.24,0,.45],[0,0,.75,0,3.2],...[-1,1].flatMap(s=>[0,1,2,3].map(i=>[sin(s*(.62+i*.2))*2.55,cos(s*(.62+i*.2))*2.55,.6,0,.45]))],g=>shearerFountain(g,56.9,-50.8,1.2),3.6,true);
  artwork('war','War Memorial',195.6,-14,-.45,1.2,[[0,0,3.46,.3,2.86],[-.62,0,.3,1.7,2.4],[.1,1.75,3.3,.5,.46]],warMemorial,3);
  artwork('lin','Under the Laurentide',134.9,-67.6,.2,1.25,[[0,0,2.1,3.3,.68]],waterTable,2.9);
  artwork('half','1 1/2',268.5,-17.5,0,1.25,[[0,0,2.05,.75,1.1],[0,0,2.2,.3,3.75]],oneAndHalf,2.8);
  // On the terrace to the right of the doors of the Watson CIT.
  artwork('america','America One',303.5,-37.75,-.4,1.25,[[0,0,1.9,1.5,2.1]],americaOne,2.6,false,-7.32);
  // On the green before the Engineering Research Center, along Brook Street.
  artwork('infinite','Infinite Possibility',351.4,1,PI/2,1.3,[[0,0,4.5,.95,1.75]],mobiusSundial,3.2);
  // Where exactly this one stands is a guess: in front of the John Hay Library.
  artwork('dante','Dante',-121.2,-24.6,PI/2,1.4,[[0,0,.8,.7,2.2]],g=>{
    const pale='#d2cdc2';tapered(g,'#aaa69e',-.4,.14,[.86,.78]);tapered(g,pale,.14,1.34,[.62,.54],[.54,.46]);tapered(g,'#aaa69e',1.34,1.42,[.58,.5],[.72,.62]);tapered(g,'#2b2622',1.42,1.5,[.44,.34]);
    sheetPlane(g,cutWords([['DANTE',46]],'#55514a',pale,{w:260,h:80}),0,1.02,.268,.44,.135).rotation.x=-.033;
    danteBust(group(g,0,1.5,0));
  },2.2);
  champlinSculpture();
  artwork('pembroke','Pembroke College Tribute',89.9,-328,-PI/2,1.2,[[0,0,1.3,1.3,.83]],pembrokeTribute,2);
  const roger=artwork('roger','Roger Williams',-303.4,-435.5,-PI/2,2.5,[],g=>rogerFigure(g),4);
  roger.userData.base=elevation(-298,-435.5)+1.7; // On the pedestal before the portal, see rogerWilliams() in skyline.js.
}
// The map draws the arch on Prospect Terrace as a house.
const monumentOutline=b=>{const p=unpack(b[2]);return hypot(p[0]+298.5,p[1]+431.7)<.3};
// Roger Williams by Leo Friedlander, 1939: a long coat, a broad collar, a book in one arm and the other hand held out over the city.
function rogerFigure(g){
  const stone=['#7d7f80','#a0a2a2','#bfc0bf','#d8d9d7','#eeeeea'];
  model(g,'roger',()=>skin([
    bone([-.11,.5,0],[-.11,.06,.02],.08,.06,.03),bone([.11,.5,.04],[.12,.06,.08],.08,.06,.03),mass([-.11,.04,.09],[.06,.045,.14]),mass([.13,.04,.15],[.06,.045,.14]),
    bone([0,1.05,0],[0,.55,.01],.19,.26,.06),bone([0,1.05,0],[0,1.42,0],.17,.2,.08),mass([0,1.45,.01],[.25,.12,.15],[0,0,0],.05),lump([0,1.5,.03],[.19,.03,.13],[.2,0,0],.03,.03),
    bone([-.25,1.46,0],[-.36,1.22,.12],.085,.075,.04),bone([-.36,1.22,.12],[-.33,1.25,.5],.075,.055,.03),mass([-.33,1.25,.58],[.045,.025,.09],[0,0,0],.02),
    bone([.25,1.46,0],[.34,1.16,.03],.085,.075,.04),bone([.34,1.16,.03],[.18,1.1,.22],.075,.055,.03),lump([.15,1.18,.24],[.1,.14,.035],[.1,-.3,0],.01,.01),
    mass([0,1.71,0],[.095,.125,.11],[0,0,0],.03),bone([0,1.5,0],[0,1.65,0],.06,.06,.03),mass([0,1.72,-.045],[.125,.14,.095],[0,0,0],.02),bone([0,1.71,.1],[0,1.67,.12],.014,.02,.015),mass([0,1.62,.07],[.05,.04,.04],[0,0,0],.02),...both(s=>[cut(mass([s*.036,1.725,.1],[.02,.013,.018]),.01)])],.044,
    bronze(stone,(x,y,z)=>y<1.05?folds(x,y,z)*.8:0,.5)));
}
