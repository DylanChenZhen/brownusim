// The shapes of the trees: the elms of the greens, high vases with an umbrella of leaves, round maples and oaks, and the
// slender trees of the streets. nature.js draws them. A crown is a cloud of lobes; what lies inside another lobe is
// left out. Under it the limbs fork down to twigs, which is all there is to see of a tree in winter.
// Rings of lobes: how many, how far out, how high, how wide, how tall.
const crownForms=[
  {fork:3.5,rings:[[9,4.55,9.5,2.05,1.5],[6,2.65,11.5,2.35,1.75],[1,0,12.75,2.6,1.7],[1,0,10.3,4.1,2.2],[7,5.5,8.15,1.2,1.05]]},
  {fork:2.9,rings:[[7,3.35,7.9,2.05,1.75],[8,4,10.1,2.2,1.95],[5,2.3,12.2,2.15,1.85],[1,0,13.4,1.85,1.5],[1,0,10,3.95,3.2]]},
  {fork:3.3,rings:[[5,1.75,7.3,1.55,1.5],[6,2.2,9.3,1.7,1.75],[4,1.35,11.4,1.55,1.6],[1,0,12.9,1.25,1.45],[1,0,9.6,2.25,2.9]]}
];
function crownLobes(kind,r){
  const out=[];
  for(const [n,far,y,w,h] of crownForms[kind].rings){
    const turn=r()*TAU;
    for(let i=0;i<n;i++){
      const a=turn+(i+(r()-.5)*.45)*TAU/n,d=far*(.88+r()*.24),k=.88+r()*.26;
      out.push({x:sin(a)*d,y:y+(r()-.5)*(n>1?1.1:.3),z:cos(a)*d,w:w*k,h:h*(.9+r()*.2)});
    }
  }
  return out;
}
const inLobe=(l,p,k)=>((p[0]-l.x)/l.w)**2+((p[1]-l.y)/l.h)**2+((p[2]-l.z)/l.w)**2<k*k;
const treeBuffer=o=>{const g=new T.BufferGeometry();for(const k of ['position','normal','color'])g.setAttribute(k,new T.Float32BufferAttribute(o[k],3));return g};
// `fine` is the crown up close; from afar the same lobes have fewer faces.
function crownShape(lobes,fine,r){
  const o={position:[],normal:[],color:[]},v=V(0,0,0),w=V(0,0,0),hub=lobes.reduce((s,l)=>s+l.y/lobes.length,0);
  const put=(p,l,shade)=>{
    w.set(p[0],p[1]-hub+.8,p[2]).normalize();v.set((p[0]-l.x)/l.w,(p[1]-l.y)/l.h,(p[2]-l.z)/l.w).normalize().addScaledVector(w,.75).normalize();
    o.position.push(...p);o.normal.push(v.x,v.y,v.z);o.color.push(shade,shade,shade);
  };
  lobes.forEach((l,n)=>{
    if(!fine&&l.w<1.3)return;
    const at=new T.IcosahedronGeometry(1,fine?l.w>1.3?2:1:l.w>1.6&&lobes.length<20?1:0).attributes.position,rough=new Map(),shade=[.9,.97,1.03,1.09][n%4];
    for(let i=0;i<at.count;i+=3){
      const t=[0,1,2].map(k=>{
        const p=[at.getX(i+k),at.getY(i+k),at.getZ(i+k)],key=p.map(q=>q.toFixed(3)).join();
        if(!rough.has(key))rough.set(key,.9+r()*.2);const f=rough.get(key);
        // Flatter below, where the leaves hang in a level fringe.
        return [l.x+p[0]*f*l.w,l.y+p[1]*f*l.h*(p[1]<0?.72:1),l.z+p[2]*f*l.w];
      });
      if(t.every(p=>lobes.some(q=>q!==l&&inLobe(q,p,.94))))continue;
      for(const p of t)put(p,l,shade);
      // Sprays of leaves that stick out break up the outline.
      if(fine&&r()<.3){
        const [a,b,c]=t,m=[0,1,2].map(k=>(a[k]+b[k]+c[k])/3);if(lobes.some(q=>q!==l&&inLobe(q,m,1.02)))continue;
        const e=[m[0]-l.x,m[1]-l.y,m[2]-l.z],d=hypot(...e)||1,s=.16+r()*.2,tip=m.map((q,k)=>q+e[k]/d*s);
        const near=q=>m.map((v,k)=>lerp(v,q[k],.72));put(near(a),l,shade*1.05);put(near(b),l,shade*1.05);put(tip,l,shade*1.1);
      }
    }
  });
  return treeBuffer(o);
}
const woodTone=new T.Color('#5d3929'),twigTone=new T.Color('#6d4a3a');
function woodShape(kind,lobes,fine,r){
  const o={position:[],normal:[],color:[]},A=V(0,0,0),B=V(0,0,0),U=V(0,0,0),W=V(0,0,0),{fork}=crownForms[kind];
  const limb=(a,b,ra,rb,n,tone=woodTone)=>{
    A.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();U.set(abs(A.y)>.9?1:0,abs(A.y)>.9?0:1,0).cross(A).normalize();W.copy(A).cross(U);
    const at=(p,q,i)=>{const s=sin(i*TAU/n),c=cos(i*TAU/n);B.set(U.x*c+W.x*s,U.y*c+W.y*s,U.z*c+W.z*s);o.position.push(p[0]+B.x*q,p[1]+B.y*q,p[2]+B.z*q);o.normal.push(B.x,B.y,B.z);o.color.push(tone.r,tone.g,tone.b)};
    for(let i=0;i<n;i++){at(a,ra,i);at(a,ra,i+1);at(b,rb,i+1);at(a,ra,i);at(b,rb,i+1);at(b,rb,i)}
  };
  const thick=kind===2?.72:1,sides=fine?8:5,mid=[r()*.2-.1,fork,r()*.2-.1];
  limb([0,-.1,0],[mid[0]*.4,1,mid[2]*.4],.62*thick,.46*thick,sides);limb([mid[0]*.4,1,mid[2]*.4],mid,.46*thick,.38*thick,sides);
  if(fine)for(let i=0;i<6;i++){const a=(i+r()*.4)*TAU/6,d=.95*thick+r()*.3;limb([sin(a)*d,-.12,cos(a)*d],[sin(a)*.2,1.15,cos(a)*.2],.12,.24*thick,5)}
  // The leader and the main limbs rise steeply and then lean out, each towards one of the big lobes.
  const main=kind===2?4:6,turn=r()*TAU,limbs=[];
  for(let i=0;i<main;i++){
    const a=turn+(i+r()*.3)*TAU/main,out=[1.5,1.7,.85][kind]*(.8+r()*.4),y=fork+[3.1,2.4,2.9][kind]*(.85+r()*.3),k=[sin(a)*out,y,cos(a)*out];
    limb([mid[0]*.8+sin(a)*.1,fork-.45,mid[2]*.8+cos(a)*.1],k,.26*thick,.17*thick,fine?6:4);limbs.push(k);
  }
  const top=[r()*.4-.2,kind===2?10.6:9.4,r()*.4-.2];limb(mid,top,.3*thick,.1,fine?6:4);
  // From afar the small lobes are left out, so no twig may reach above the big ones.
  const roof=fine?Infinity:max(...lobes.filter(l=>l.w>=1.3).map(l=>l.y+l.h*.85));
  for(const l of lobes){
    const c=[l.x*.94,l.y-l.h*.1,l.z*.94];let from=[mid[0]*.5+top[0]*.5,(mid[1]+top[1])/2,mid[2]*.5+top[2]*.5];
    for(const k of limbs)if(hypot(k[0]-c[0],k[2]-c[2])<hypot(from[0]-c[0],from[2]-c[2]))from=k;
    limb(from,c,.14*thick,.055,fine?5:2); // From afar a flat strip will do.
    for(let i=0,n=fine?6:2;i<n;i++){
      const a=r()*TAU,e=.55+r()*.4,up=(r()*1.2-.25),b=[c[0]+sin(a)*l.w*e,min(roof,c[1]+l.h*up),c[2]+cos(a)*l.w*e],s=.35+r()*.6,q=[lerp(from[0],c[0],s),lerp(from[1],c[1],s),lerp(from[2],c[2],s)];
      limb(q,b,fine?.05:.09,fine?.014:.03,fine?3:2,twigTone);
    }
  }
  return treeBuffer(o);
}
const treeShape=(kind,fine)=>{const r=penRandom(700+kind),lobes=crownLobes(kind,r);return [woodShape(kind,lobes,fine,r),crownShape(lobes,fine,r)]};
