// The people of the campus. Everybody is drawn from one shape that holds all the hair, clothes and bags there are: what
// a person doesn't have collapses to a point on the graphics card, and arms, legs and head turn there too. So a crowd
// is one draw call (two with the simpler figures in the distance), and a person costs a matrix, twelve angles and
// eight colours. Bruno (bear.js) is built with the same tools.

// ---------- Tools: smooth pieces of a figure, collected into one geometry
// A piece is a list of points and triangles. Points shared by triangles are shaded smoothly, so a crease is where two
// pieces meet, and that is where the pen draws a line.
const makePiece=(at,tri)=>({at,tri});
// A tube through rings [y, radius x, radius z, x, z], `n` round, closed at both ends. `sq` over 2 is boxier.
function tube(rings,n=12,sq=2){
  const at=[],tri=[],k=rings.length,power=2/sq;
  for(const [y,rx,rz=rx,x=0,z=0] of rings)for(let i=0;i<n;i++){
    const a=i*TAU/n,s=sin(a),c=cos(a);
    at.push([x+rx*Math.sign(s)*abs(s)**power,y,z+rz*Math.sign(c)*abs(c)**power]);
  }
  const up=rings[k-1][0]>rings[0][0];
  const face=(a,b,c)=>tri.push(up?[a,b,c]:[a,c,b]);
  for(let j=0;j<k-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;face(a,b,b+n);face(a,b+n,a+n)}
  for(const [j,flip] of [[0,true],[k-1,false]]){
    const [y,rx,rz=rx,x=0,z=0]=rings[j];if(rx<1e-4)continue;
    const c=at.push([x,y,z])-1;
    for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;flip?face(c,b,a):face(c,a,b)}
  }
  return makePiece(at,tri);
}
// An egg. `warp` may move its points, which come in as directions from the centre.
function orb(rx,ry=rx,rz=rx,n=14,m=9,warp){
  const rings=[];for(let j=0;j<=m;j++){const a=PI*j/m;rings.push([-cos(a),sin(a)])}
  const p=tube(rings.map(([y,r])=>[y,max(r,1e-5)]),n);
  p.at=p.at.map(([x,y,z])=>{const q=warp?warp(x,y,z):[x,y,z];return [q[0]*rx,q[1]*ry,q[2]*rz]});return p;
}
// A box with hard edges.
function crate(w,h,d){
  const at=[],tri=[];
  for(let a=0;a<3;a++)for(const s of [-1,1]){
    const o=at.length;
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[0,0,0];q[a]=s;q[(a+1)%3]=u*s;q[(a+2)%3]=v;at.push([q[0]*w/2,q[1]*h/2,q[2]*d/2])}
    tri.push([o,o+1,o+2],[o,o+2,o+3]);
  }
  return makePiece(at,tri);
}
// A bar from a to b, and a bent one through any number of points.
function bar(a,b,r,rt=r,n=7){
  const v=V(...b).sub(V(...a)),p=tube([[0,r],[v.length(),rt]],n),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize());
  p.at=p.at.map(o=>V(...o).applyQuaternion(q).add(V(...a)).toArray());return p;
}
function cord(points,r,n=6,flat=1){
  const at=[],tri=[],k=points.length,q=points.map(p=>V(...p)),side=V(),up=V(),dir=V();
  // The frame is carried along from the first point, so that the bar never twists.
  dir.copy(q[1]).sub(q[0]).normalize();side.set(0,1,0);if(abs(dir.y)>.92)side.set(0,0,1);side.cross(dir);
  q.forEach((p,j)=>{
    dir.copy(q[min(k-1,j+1)]).sub(q[max(0,j-1)]).normalize();
    side.addScaledVector(dir,-side.dot(dir)).normalize();up.crossVectors(dir,side);
    const w=Array.isArray(r)?r[j]:r;
    for(let i=0;i<n;i++){const a=i*TAU/n,c=cos(a)*w,s=sin(a)*w*flat;at.push([p.x+side.x*c+up.x*s,p.y+side.y*c+up.y*s,p.z+side.z*c+up.z*s])}
  });
  for(let j=0;j<k-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;tri.push([a,b,b+n],[a,b+n,a+n])}
  for(let i=1;i<n-1;i++){tri.push([0,i+1,i],[(k-1)*n,(k-1)*n+i,(k-1)*n+i+1])}
  return makePiece(at,tri);
}
function hoop(r,t,n=18,m=6){
  const at=[],tri=[];
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=j*TAU/n,b=i*TAU/m,k=r+t*cos(b);at.push([k*cos(a),k*sin(a),t*sin(b)])}
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m,c=(j+1)%n*m+i,d=(j+1)%n*m+(i+1)%m;tri.push([a,c,d],[a,d,b])}
  return makePiece(at,tri);
}
// Move, turn and stretch a piece.
const placeM=new T.Matrix4(),placeE=new T.Euler(),placeQ=new T.Quaternion();
function put(p,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
  placeM.compose(V(x,y,z),placeQ.setFromEuler(placeE.set(rx,ry,rz)),V(sx,sy,sz));
  const flip=sx*sy*sz<0;
  return makePiece(p.at.map(o=>V(...o).applyMatrix4(placeM).toArray()),flip?p.tri.map(([a,b,c])=>[a,c,b]):p.tri);
}
// Collects pieces with their smooth normals; `extra` numbers go with every point of a piece, or come from a function.
class Figure{
  constructor(size){this.size=size;this.pos=[];this.dir=[];this.more=[];this.index=[]}
  add(p,extra){
    const base=this.pos.length/3,n=p.at.map(()=>[0,0,0]);
    for(const [a,b,c] of p.tri){
      const [A,B,C]=[p.at[a],p.at[b],p.at[c]],u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
      const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];
      if(x*x+y*y+z*z<1e-18)continue;
      for(const i of [a,b,c]){n[i][0]+=x;n[i][1]+=y;n[i][2]+=z}
      this.index.push(base+a,base+b,base+c);
    }
    p.at.forEach((o,i)=>{
      const l=hypot(...n[i])||1;this.pos.push(...o);this.dir.push(n[i][0]/l,n[i][1]/l,n[i][2]/l);
      this.more.push(...(typeof extra==='function'?extra(o):extra));
    });
    return this;
  }
  geometry(name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.dir,3));
    if(name)g.setAttribute(name,new T.Float32BufferAttribute(this.more,this.size));
    g.setIndex(this.index);return g;
  }
}

// ---------- What a person can have
// Groups of things of which one is worn, each a number from 0 (none, or the plainest) to 15.
const TOP=0,LEGS=1,SHOES=2,HAIR=3,HAT=4,FACE=5,EXTRA=6,BAG=7,RIGHT=8,LEFT=9,CHAIR=10;
const TEE=0,SWEATER=1,HOODIE=2,JACKET=3,PUFFER=4,COAT=5,DRESS=6,GOWN=7,BLAZER=8,RINGER=9;
// The colours of a figure: eight of its own, then fixed ones.
const SKIN=0,HAIRS=1,TOPS=2,PANTS=3,SHOE=4,HATS=5,BAGS=6,TRIM=7,INK=8,WHITE=9,STEEL=10,RED=11,BLUSH=12,HAIR2=13,TOP2=14,GOLD=15,TIGHTS=16,PAPER=17,BAG2=18;
// Joints. An arm hangs from the shoulder and a leg from the hip, and their ends bend at the elbow and the knee.
const BODY=0,ARM=1,LEG=3,HEAD=5,SKIRT=6,TAIL=7,ELBOW=.275,KNEE=.375;
const manyOf=(...list)=>list.reduce((n,i)=>n|1<<i,0);
function personShape(fine){
  const f=new Figure(4),N=fine?14:7,K=fine?9:4,L=fine?8:5,H=fine?22:8,J=fine?14:5;
  // `mask` says for which choices of its group a piece is there. The third number bends arms and legs, and marks eyes.
  const part=(p,bone,slot,group=0,mask=65535,weight=0)=>f.add(p,o=>[bone,slot,typeof weight==='function'?weight(o):weight,group*65536+mask]);
  const bendAt=(y,r=.07)=>o=>clamp((y+r-o[1])/(2*r),0,1);
  // Head: a soft egg, narrower at the chin.
  const skull=(x,y,z)=>{const j=max(0,-y);return [x*(1-.24*j*j),y,z*(1-.14*j)+.05*j]};
  part(put(orb(.182,.212,.19,H,J,skull),0,.205,.012),HEAD,SKIN);
  part(tube([[1.34,.066,.07],[1.42,.058,.062],[1.5,.06,.066]],L),BODY,SKIN);
  for(const s of [-1,1]){
    part(put(orb(.03,.045,.024,6,4),s*.178,.19,0),HEAD,SKIN);
    part(put(orb(.0185,.031,.014,fine?8:6,4),s*.072,.215,.183),HEAD,INK,0,65535,1);
    if(fine)part(put(crate(.052,.012,.014),s*.074,.277,.18,-.2,s*.3,s*-.1),HEAD,HAIR2);
    if(fine)part(put(orb(.026,.016,.004,8,3),s*.108,.146,.171,.25,s*.62),HEAD,BLUSH);
  }
  part(put(orb(.022,.027,.032,6,4),0,.17,.2),HEAD,SKIN);
  if(fine)part(cord([[-.036,.112,.182],[-.016,.1,.189],[.016,.1,.189],[.036,.112,.182]],.0062,4),HEAD,INK);
  // The trunk. Loose clothes are a little larger.
  const trunk=(g,hem=.84,flare=0)=>tube([[hem,.158+g+flare,.112+g+flare],[.97,.15+g,.107+g],[1.12,.17+g,.118+g],[1.24,.192+g,.122+g*.8],[1.305,.183+g*.7,.112+g*.6],[1.35,.15+g*.4,.096+g*.3],[1.395,.082,.076]],N,2.3);
  part(tube([[.68,.12,.1],[.78,.164,.122],[.9,.155,.112]],N,2.4),BODY,PANTS,LEGS,manyOf(0,1,2,3));
  part(trunk(.006),BODY,TOPS,TOP,manyOf(TEE,DRESS,RINGER));
  part(trunk(.026,.82),BODY,TOPS,TOP,manyOf(SWEATER,HOODIE,JACKET,BLAZER,COAT));
  part(tube([[.815,.186,.14],[.862,.19,.143]],N,2.5),BODY,TOP2,TOP,manyOf(SWEATER,HOODIE));
  if(fine)part(tube([[1.372,.105,.088],[1.4,.084,.078],[1.418,.078,.075]],L),BODY,TOP2,TOP,manyOf(SWEATER));
  part(tube([[1.375,.098,.084],[1.402,.074,.074]],L),BODY,TRIM,TOP,manyOf(TEE,RINGER));
  part(tube([[1.08,.18,.129],[1.15,.189,.133]],N,2.5),BODY,TRIM,TOP,manyOf(RINGER));
  // The hood lies on the shoulders, with a pocket and strings in front.
  part(put(orb(.135,.1,.09,fine?11:7,fine?7:4),0,1.41,-.09,.45),BODY,TOPS,TOP,manyOf(HOODIE));
  if(fine){
    part(put(orb(.1,.062,.045,9,5),0,1.425,-.075,.6),BODY,TOP2,TOP,manyOf(HOODIE));
    part(put(tube([[0,.115,.02],[.12,.085,.02]],8,4),0,.9,.128),BODY,TOP2,TOP,manyOf(HOODIE));
    for(const s of [-1,1])part(bar([s*.035,1.37,.1],[s*.04,1.24,.153],.0075,.0075,5),BODY,TRIM,TOP,manyOf(HOODIE));
  }
  // An open jacket shows what is under it; a blazer has lapels and a tie.
  part(put(tube([[.83,.075,.02],[1.2,.05,.02],[1.36,.062,.02]],6,4),0,0,.126),BODY,TRIM,TOP,manyOf(JACKET));
  part(put(tube([[1.06,.012,.02],[1.37,.07,.026]],6,4),0,0,.118),BODY,WHITE,TOP,manyOf(BLAZER,COAT));
  if(fine){
    part(put(tube([[1.08,.014,.012],[1.12,.02,.014],[1.34,.012,.012]],6,4),0,0,.142),BODY,HATS,TOP,manyOf(BLAZER));
    for(const s of [-1,1]){
      part(put(crate(.045,.24,.02),s*.052,1.25,.138,-.12,0,s*-.24),BODY,TOP2,TOP,manyOf(BLAZER,COAT,JACKET));
      part(put(orb(.012,.012,.008,6,3),s*.03,1.0-(s<0?.09:0),.145),BODY,TRIM,TOP,manyOf(BLAZER));
    }
    for(let i=0;i<3;i++)part(put(orb(.014,.014,.01,6,3),.03,1.08-i*.16,.152),BODY,TRIM,TOP,manyOf(COAT));
  }
  // A puffer is a stack of rolls.
  for(let i=0;i<4;i++)part(tube([[.8+i*.135,.176,.134],[.835+i*.135,.21-(i===3?.02:0),.165],[.9+i*.135,.21-(i===3?.022:0),.165],[.945+i*.135,.176-(i===3?.05:0),.13-(i===3?.02:0)]],N,2.4),BODY,TOPS,TOP,manyOf(PUFFER));
  part(tube([[1.33,.12,.105],[1.375,.118,.108],[1.44,.098,.095]],L),BODY,TOP2,TOP,manyOf(PUFFER));
  // Skirts swing with the legs and fold over the seat.
  const fall=(top,low)=>o=>clamp((top-o[1])/(top-low),0,1);
  part(tube([[.9,.186,.142],[.72,.205,.165],[.5,.222,.188],[.46,.222,.188]],N,2.4),SKIRT,TOPS,TOP,manyOf(COAT),fall(.84,.6));
  part(tube([[.99,.154,.115],[.86,.185,.15],[.66,.23,.2],[.5,.262,.232]],N),SKIRT,TOPS,TOP,manyOf(DRESS),fall(.86,.6));
  part(tube([[.93,.162,.12],[.82,.186,.152],[.66,.216,.19],[.54,.236,.212]],N),SKIRT,PANTS,LEGS,manyOf(2),fall(.84,.62));
  part(tube([[1.38,.115,.09],[1.32,.2,.135],[1.05,.225,.165],[.7,.27,.215],[.3,.315,.262],[.24,.315,.262]],N,2.3),SKIRT,TOPS,TOP,manyOf(GOWN),fall(.84,.5));
  for(const s of [-1,1])part(put(crate(.075,.62,.016),s*.075,1.045,.205,-.13,0,s*.035),SKIRT,TRIM,TOP,manyOf(GOWN));
  for(let i=0;i<2;i++){
    const s=i?1:-1,arm=ARM+i,leg=LEG+i,e=bendAt(-ELBOW),k=bendAt(-KNEE,.08);
    // Arms, hands with a thumb, and sleeves.
    part(tube([[.045,.02,.02],[.018,.044,.046],[-.04,.05,.052],[-.24,.043,.046],[-.32,.041,.044],[-.5,.031,.034]],L),arm,SKIN,TOP,manyOf(TEE,DRESS,RINGER),e);
    part(put(orb(.038,.062,.046,L,5),0,-.555,.004),arm,SKIN,0,65535,1);
    if(fine)part(put(orb(.016,.034,.018,6,4),-s*.03,-.538,.03,.4),arm,SKIN,0,65535,1);
    const sleeve=(g,end=-.51)=>tube([[.05,.016,.02],[.038,.038,.044],[.01,.056+g,.063+g],[-.05,.064+g,.07+g],[-.2,.054+g,.058+g],[-.27,.053+g,.057+g],[-.34,.053+g,.057+g],[end,.045+g,.049+g]],L);
    part(tube([[.05,.016,.02],[.038,.038,.044],[.01,.057,.064],[-.05,.066,.072],[-.215,.07,.075]],L),arm,TOPS,TOP,manyOf(TEE,DRESS,RINGER));
    if(fine)part(tube([[-.195,.072,.077],[-.225,.073,.078]],L),arm,TRIM,TOP,manyOf(RINGER));
    part(sleeve(.006),arm,TOPS,TOP,manyOf(SWEATER,HOODIE,JACKET,BLAZER),e);
    part(sleeve(.014),arm,TOPS,TOP,manyOf(COAT),e);
    part(tube([[-.475,.052,.056],[-.525,.045,.049]],L),arm,TOP2,TOP,manyOf(SWEATER,HOODIE,JACKET,COAT),1);
    for(const [a,b,g] of [[.04,-.17,0],[-.15,-.34,0],[-.32,-.51,-.008]])part(tube([[a,.05+g,.055+g],[a-.045,.083+g,.088+g],[b+.045,.081+g,.086+g],[b,.05+g,.055+g]],L),arm,TOPS,TOP,manyOf(PUFFER),e);
    part(tube([[.04,.05,.06],[-.05,.082,.09],[-.3,.105,.12],[-.49,.135,.16]],L),arm,TOPS,TOP,manyOf(GOWN),e);
    // Legs.
    part(tube([[.03,.07,.08],[-.05,.083,.09],[-.3,.066,.07],[-.44,.06,.066],[-.7,.056,.062]],L),leg,PANTS,LEGS,manyOf(0),k);
    part(tube([[.03,.075,.085],[-.05,.09,.098],[-.33,.088,.094]],L),leg,PANTS,LEGS,manyOf(1),k);
    part(tube([[-.05,.07,.074],[-.3,.056,.06],[-.38,.053,.056],[-.5,.054,.058],[-.7,.036,.042]],L),leg,SKIN,LEGS,manyOf(1),k);
    part(tube([[.03,.07,.078],[-.05,.075,.082],[-.3,.056,.06],[-.38,.052,.055],[-.5,.053,.057],[-.7,.037,.043]],L),leg,TIGHTS,LEGS,manyOf(2,4),k);
    part(tube([[.03,.07,.078],[-.05,.075,.082],[-.3,.056,.06],[-.38,.052,.055],[-.5,.053,.057],[-.7,.037,.043]],L),leg,PANTS,LEGS,manyOf(3),k);
    // Shoes: a sole and an upper, or boots.
    const toe=(x,y,z)=>[x*(z>0?1:.86),max(y,-.62),z];
    part(put(orb(.058,.062,.122,L,6,toe),0,-.735,.042),leg,SHOE,SHOES,manyOf(0,1),1);
    part(put(tube([[0,.058,.124],[.028,.06,.127]],L),0,-.8,.042),leg,WHITE,SHOES,manyOf(0),1);
    part(tube([[-.8,.06,.075,0,.004],[-.7,.062,.072],[-.52,.066,.072],[-.5,.06,.066]],L),leg,SHOE,SHOES,manyOf(1),1);
  }
  // Hair. The cap of hair dips behind the skin at the brow, so the hairline is where the two meet.
  const scalp=(brow,nape,grow=1.08,more)=>put(orb(.182*grow,.212*grow,.19*grow,H,J,(x,y,z)=>{
    const front=easeIn((z+.12)/.6),line=lerp(nape,brow,front),k=y<line?.8:1,q=more?more(x,y,z):1;return [x*k*q,y*(y<0?k:1)*q,z*k*q]}),0,.212,-.004);
  const hair=(p,mask,slot=HAIRS)=>part(p,HEAD,slot,HAIR,mask);
  hair(scalp(.42,-.42),manyOf(1,4,5,7,11));
  hair(scalp(.3,-.55,1.1),manyOf(2,3));
  hair(scalp(.5,-.3,1.035),manyOf(8,10,12));
  // A swept fringe, a bob, long hair, a ponytail, a bun, curls, locs and plaits.
  hair(put(orb(.12,.05,.05,L,5),-.045,.345,.135,.5,.25,.32),manyOf(1,2,3));
  if(fine)hair(put(orb(.075,.036,.045,8,4),.09,.35,.12,.5,-.5,-.4),manyOf(1,2,3));
  hair(tube([[.3,.196,.12,0,-.075],[.12,.208,.135,0,-.07],[.03,.19,.13,0,-.066],[0,.12,.09,0,-.066]],N),manyOf(2));
  hair(tube([[.3,.194,.12,0,-.08],[.1,.2,.105,0,-.095],[-.08,.176,.07,0,-.13],[-.25,.13,.05,0,-.142],[-.3,.05,.03,0,-.14]],N),manyOf(3));
  if(fine)for(const s of [-1,1])hair(cord([[s*.17,.3,.05],[s*.19,.17,.05],[s*.183,.06,.055],[s*.165,.0,.06]],[.03,.034,.03,.012],7),manyOf(3));
  hair(cord([[0,.33,-.17],[0,.36,-.25],[0,.27,-.31],[0,.1,-.3],[0,-.04,-.275]],[.04,.058,.066,.05,.012],fine?9:6),manyOf(4));
  if(fine)hair(put(hoop(.044,.014,9,5),0,.342,-.2,.5),manyOf(4),HATS);
  hair(put(orb(.085,.08,.08,L,6),0,.425,-.1),manyOf(5));
  hair(put(orb(1,1,1,fine?16:10,fine?11:6,(x,y,z)=>{const k=1+.07*sin(x*9+y*4)*sin(y*8+z*5),in1=z>.35&&y<.42?.62:1;return [x*.262*k*in1,y*.25*k*(y<-.5?.8:1),z*.245*k*in1]}),0,.275,-.03),manyOf(6));
  for(let i=0;i<(fine?9:5);i++){
    const a=PI*(.34+1.32*i/(fine?8:4)),x=sin(a),z=cos(a),low=-.05-.07*abs(cos(i*1.7));
    hair(cord([[x*.15,.33,z*.15-.01],[x*.205,.2,z*.2-.01],[x*.2,.04,z*.2-.02],[x*.185,low,z*.19-.03]],[.03,.032,.03,.02],fine?6:4),manyOf(7));
  }
  for(const s of [-1,1])hair(cord([[s*.13,.2,-.1],[s*.185,.08,-.07],[s*.175,-.04,.02],[s*.16,-.17,.09],[s*.158,-.22,.1]],[.045,.04,.044,.034,.01],fine?7:5),manyOf(11));
  // Short sides with a curly or a brushed-up top.
  if(fine)for(let i=0;i<9;i++)hair(put(orb(.066,.055,.066,7,5),.1*sin(i*2.4)*sqrt(i/8),.42-.05*(i/8),.045+.1*cos(i*2.4)*sqrt(i/8)),manyOf(10));
  else hair(put(orb(.155,.075,.15,8,5),0,.4,.04),manyOf(10));
  hair(put(orb(.15,.07,.14,L,6,(x,y,z)=>[x,y+.55*max(0,z),z]),0,.385,.05,-.12),manyOf(12));
  // A headscarf, and a turban.
  hair(put(orb(.182*1.13,.212*1.12,.19*1.13,N,K,(x,y,z)=>{const k=z>.42&&y<.42&&y>-.62?.8:1;return [x*k,y,z*k]}),0,.207,-.004),manyOf(9),HATS);
  hair(tube([[.055,.15,.14,0,-.01],[.0,.165,.155,0,.0],[-.09,.2,.16,0,.005],[-.15,.17,.13,0,.01]],N),manyOf(9),HATS);
  hair(put(orb(.222,.17,.226,N,K,(x,y,z)=>[x,max(y,-.45)+.16*max(0,z)*(y>-.3?1:0),z]),0,.35,-.012),manyOf(13),HATS);
  if(fine)hair(cord([[-.19,.3,.1],[-.06,.42,.19],[.0,.38,.215],[.1,.3,.2],[.2,.31,.07]],[.02,.032,.034,.032,.02],6),manyOf(13),HATS);
  // Hats: a cap, a beanie, a cycling helmet, a sun hat and a mortarboard.
  const hat=(p,mask,slot=HATS)=>part(p,HEAD,slot,HAT,mask);
  // They are coarser than the hair, so they need some room over it.
  const room=fine?1.06:1.13;
  hat(put(orb(.206*room,.19*room,.216*room,N,K,(x,y,z)=>[x,max(y,-.06),z]),0,.27,-.008),manyOf(1,2));
  hat(put(orb(.115,.02,.12,L,4),0,.272,.245,.14),manyOf(1));
  hat(tube([[.245,.21*room,.22*room,0,-.006],[.262,.219*room,.229*room,0,-.006],[.315,.217*room,.227*room,0,-.008],[.33,.2*room,.21*room,0,-.008]],N),manyOf(2),TRIM);
  if(fine){hat(put(orb(.045,.045,.045,8,5),0,.495,-.01),manyOf(2),TRIM);hat(put(orb(.014,.012,.014,6,3),0,.474,-.008),manyOf(1),TRIM)}
  hat(put(orb(.215*room,.185*room,.25*room,N,K,(x,y,z)=>[x,max(y,-.1),z]),0,.285,-.015,-.08),manyOf(3));
  if(fine)for(const x of [-.08,0,.08])hat(cord([[x,.4,.18],[x,.47,.05],[x*.95,.465,-.1],[x*.8,.37,-.22]],[.008,.017,.017,.008],5),manyOf(3),INK);
  hat(tube([[.262,.2,.21],[.27,.33,.34],[.282,.33,.34],[.3,.205,.215],[.42,.17,.18],[.45,.1,.11]],N),manyOf(4));
  hat(tube([[.3,.196,.206],[.37,.2,.21],[.425,.19,.2]],N),manyOf(5),TOPS);
  hat(put(crate(.56,.03,.56),0,.44,0,0,.78),manyOf(5),TOPS);
  hat(cord([[0,.462,0],[.2,.462,.13],[.27,.44,.17],[.272,.28,.172]],[.008,.008,.009,.016],5),manyOf(5),GOLD);
  // Glasses, a beard, a moustache, sunglasses.
  const face=(p,mask,slot)=>part(p,HEAD,slot,FACE,mask);
  if(fine)for(const s of [-1,1]){
    face(put(hoop(.045,.0075,14,5),s*.073,.215,.2,0,s*.16),manyOf(1,3),INK);
    face(bar([s*.115,.222,.19],[s*.184,.222,.02],.006,.006,4),manyOf(1,3,4),INK);
  }
  if(fine)face(bar([-.03,.222,.208],[.03,.222,.208],.006,.006,4),manyOf(1,3),INK);
  for(const s of [-1,1])face(put(orb(.05,.042,.014,fine?10:6,4),s*.073,.214,.197,0,s*.16),manyOf(4),INK);
  face(put(orb(.164,.13,.163,fine?20:9,fine?12:5,(x,y,z)=>{const k=z<-.1||y>.45-.35*abs(x)||hypot(x*1.5,y-.12)<.32&&z>.6?.82:1;return [x*k,y,z*k]}),0,.098,.035),manyOf(2,3),HAIRS);
  if(fine)for(const s of [-1,1])face(cord([[0,.137,.2],[s*.035,.138,.198],[s*.062,.118,.184]],[.013,.014,.006],5),manyOf(2,3,5),HAIRS);
  // A scarf and headphones.
  part(tube([[1.36,.11,.1],[1.385,.128,.12],[1.43,.126,.12],[1.462,.1,.095]],L),BODY,HATS,EXTRA,manyOf(1,3));
  part(put(crate(.075,.25,.03),.07,1.27,.142,-.1,0,.05),BODY,HATS,EXTRA,manyOf(1,3));
  part(cord([[-.2,.2,0],[-.205,.33,0],[-.13,.44,0],[0,.475,0],[.13,.44,0],[.205,.33,0],[.2,.2,0]],.016,5),HEAD,INK,EXTRA,manyOf(2,3));
  for(const s of [-1,1])part(put(orb(.03,.06,.052,8,5),s*.2,.2,0),HEAD,TRIM,EXTRA,manyOf(2,3));
  // Bags: a backpack, a tote on the shoulder and one worn across.
  const bag=(p,mask,slot=BAGS)=>part(p,BODY,slot,BAG,mask);
  bag(put(orb(.155,.215,.1,L+2,K,(x,y,z)=>[Math.sign(x)*abs(x)**.7,Math.sign(y)*abs(y)**.8,z>0?z*.5:z]),0,1.13,-.19),manyOf(1));
  bag(put(orb(.115,.09,.045,L+2,7,(x,y,z)=>[Math.sign(x)*abs(x)**.7,Math.sign(y)*abs(y)**.7,z]),0,1.03,-.275),manyOf(1),BAG2);
  for(const s of [-1,1])bag(cord([[s*.1,1.36,-.14],[s*.115,1.405,-.02],[s*.12,1.33,.115],[s*.125,1.17,.15],[s*.15,1.03,.09],[s*.14,.98,-.12]],.017,4,1.5),manyOf(1));
  bag(put(crate(.07,.3,.26),-.272,.93,0),manyOf(2));
  bag(cord([[-.262,1.07,.08],[-.235,1.33,.05],[-.2,1.39,0],[-.235,1.33,-.05],[-.262,1.07,-.08]],.011,4),manyOf(2));
  bag(put(crate(.09,.21,.3),.235,.86,-.02,0,0,.06),manyOf(3));
  bag(cord([[.22,.95,.1],[.06,1.17,.16],[-.1,1.36,.09],[-.12,1.395,0],[-.06,1.3,-.14],[.2,.96,-.12]],.014,4,1.8),manyOf(3));
  // In the hands: a phone on the right; a coffee, books or a laptop on the left.
  part(put(crate(.066,.13,.014),0,-.59,.052,.25),ARM+1,INK,RIGHT,manyOf(1),1);
  // On the lap of someone who sits: an open book or a laptop.
  for(const s of [-1,1]){part(put(crate(.16,.012,.23),s*.078,1.06,.37,.75,0,s*.2),BODY,PAPER,RIGHT,manyOf(2));part(put(crate(.17,.01,.245),s*.08,1.05,.375,.75,0,s*.2),BODY,HATS,RIGHT,manyOf(2))}
  part(put(crate(.33,.018,.23),0,1,.36),BODY,STEEL,RIGHT,manyOf(3));part(put(crate(.33,.22,.012),0,1.11,.5,.28),BODY,STEEL,RIGHT,manyOf(3));
  part(put(tube([[-.075,.03,.03],[.06,.04,.04]],L),0,-.585,.07,-1.4),ARM,PAPER,LEFT,manyOf(1),1);
  part(put(tube([[-.035,.039,.039],[.025,.042,.042]],L),0,-.585,.07,-1.4),ARM,HATS,LEFT,manyOf(1),1);
  part(put(tube([[.055,.045,.045],[.08,.04,.04]],L),0,-.585,.07,-1.4),ARM,INK,LEFT,manyOf(1),1);
  for(const [x,w,slot] of [[.065,.03,RED],[.1,.028,HATS]])part(put(crate(w,.2,.27),x,-.45,.05),ARM,slot,LEFT,manyOf(2),1);
  part(put(crate(.022,.23,.32),.07,-.46,.05),ARM,STEEL,LEFT,manyOf(3),1);
  // A wheelchair: it rolls with the figure and does not bob.
  const chair=(p,slot)=>part(p,TAIL,slot,CHAIR,manyOf(1));
  for(const s of [-1,1]){
    chair(put(hoop(.3,.022,fine?20:9,fine?5:3),s*.27,.31,-.04,0,PI/2+s*.08),INK);if(fine)chair(put(hoop(.255,.01,fine?18:10,4),s*.3,.31,-.04,0,PI/2+s*.08),STEEL);
    if(fine)for(let i=0;i<6;i++){const a=i*PI/6;chair(bar([s*.272,.31+.29*sin(a),-.04+.29*cos(a)],[s*.272,.31-.29*sin(a),-.04-.29*cos(a)],.005,.005,4),STEEL)}
    chair(put(hoop(.075,.018,fine?10:6,fine?5:3),s*.17,.09,.42,0,PI/2),INK);
    chair(cord([[s*.225,.92,-.25],[s*.22,.88,-.2],[s*.215,.5,-.17],[s*.205,.46,.2],[s*.18,.18,.38],[s*.14,.1,.5]],.017,5),STEEL);
    chair(put(crate(.13,.016,.17),s*.09,.105,.5),STEEL);
  }
  chair(put(crate(.4,.05,.4),0,.475,.01),INK);chair(put(crate(.4,.36,.03),0,.71,-.2,-.06),RED);
  return f;
}
const dogPoints={body:[0,.4,0],head:[0,.55,.25],tail:[0,.5,-.27]};
// A dog of a few breeds: which is its HAIR, and a collar in the colour of the lead.
function dogShape(){
  const f=new Figure(4),part=(p,bone,slot,group=0,mask=65535,weight=0)=>f.add(p,[bone,slot,weight,group*65536+mask]),coat=HAIRS,mark=TRIM;
  part(put(tube([[-.3,.07,.08],[-.25,.115,.125],[0,.115,.13],[.18,.13,.15],[.3,.08,.11]],10),0,.4,0,PI/2),BODY+8,coat);
  part(put(tube([[-.27,.1,.09],[.02,.09,.09],[.24,.1,.1]],8),0,.345,0,PI/2),BODY+8,mark);
  part(cord([[0,.44,.2],[0,.53,.27],[0,.58,.3]],[.095,.08,.07],8),BODY+8,coat);
  part(put(hoop(.083,.017,12,5),0,.52,.265,-.75),BODY+8,HATS);
  part(put(orb(.095,.09,.105,10,7),0,.07,.06),HEAD+8,coat);part(put(orb(.05,.045,.09,8,6),0,.035,.16),HEAD+8,mark);
  part(put(orb(.02,.018,.018,6,4),0,.06,.25),HEAD+8,INK);
  for(const s of [-1,1]){
    part(put(orb(.013,.016,.01,6,4),s*.04,.09,.148),HEAD+8,INK,0,65535,1);
    part(put(orb(.022,.075,.045,7,5),s*.095,.06,.03,0,0,s*.25),HEAD+8,coat,HAIR,manyOf(0,2));
    part(put(tube([[0,.036,.02],[.1,.004,.004]],6),s*.055,.13,.03,-.1,0,s*-.2),HEAD+8,coat,HAIR,manyOf(1,3));
    for(let i=0;i<2;i++){
      const bone=(i?ARM:LEG)+(s>0?1:0)+8;
      part(tube([[.05,.045,.06],[-.08,.034,.04],[-.24,.026,.03],[-.27,.034,.045,0,.014],[-.3,.032,.045,0,.016]],7),bone,i?coat:coat);
      part(tube([[-.235,.03,.034],[-.27,.036,.047,0,.014],[-.302,.034,.047,0,.016]],7),bone,mark,HAIR,manyOf(0,3));
    }
  }
  part(cord([[0,0,0],[0,.07,-.06],[0,.17,-.08]],[.03,.026,.01],6),TAIL+8,coat,HAIR,manyOf(0,1,3));
  part(cord([[0,0,0],[0,.08,-.05],[0,.2,-.05],[0,.24,0]],[.045,.07,.06,.015],7),TAIL+8,mark,HAIR,manyOf(2));
  part(put(orb(.14,.13,.16,9,6,(x,y,z)=>{const k=1+.1*sin(x*11)*sin(y*9+z*7);return [x*k,y*k,z*k]}),0,.42,.17),BODY+8,coat,HAIR,manyOf(2));
  return f;
}
// The graphics card's half: put every point on its joint, bend and turn it, and give it its colour.
function folkMaterial(){
  const m=persistent('#ffffff');m.defines={MOVES:''};
  m.onBeforeCompile=shader=>{
    shader.uniforms.folkTime=folkTime;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 part,arms,legs,bends,hues,hues2,has;
uniform float folkTime;varying vec3 vHue;
vec3 hue(float c){vec3 v=floor(vec3(c/65536.,mod(c/256.,256.),mod(c,256.)))/255.;return mix(v/12.92,pow((v+.055)/1.055,vec3(2.4)),step(.04045,v));}
void rx(inout vec3 v,float a){float s=sin(a),c=cos(a);v.yz=vec2(c*v.y-s*v.z,s*v.y+c*v.z);}
void ry(inout vec3 v,float a){float s=sin(a),c=cos(a);v.xz=vec2(c*v.x+s*v.z,c*v.z-s*v.x);}
void rz(inout vec3 v,float a){float s=sin(a),c=cos(a);v.xy=vec2(c*v.x-s*v.y,s*v.x+c*v.y);}`)
    .replace('#include <beginnormal_vertex>',`vec3 objectNormal=normal,at=position;
{
  int bone=int(part.x+.5),slot=int(part.y+.5),group=int(part.w+.5)>>16,mask=int(part.w+.5)&65535;
  int all=int((group<6?has.x:has.y)+.5),mine=(all>>(4*(group<6?group:group-6)))&15;
  float wide=has.z;bool dog=bone>7;if(dog)bone-=8;
  if(((mask>>mine)&1)==0){at=vec3(0.,.8,0.);}
  else if(bone==0){at.xz*=wide;}
  else if(bone==1||bone==2){
    vec2 turn=bone==1?arms.xy:arms.zw;float bend=-part.z*(bone==1?bends.x:bends.y);
    if(!dog){at.y+=${ELBOW};rx(at,bend);rx(objectNormal,bend);at.y-=${ELBOW};}
    rz(at,turn.y);rz(objectNormal,turn.y);rx(at,turn.x);rx(objectNormal,turn.x);
    float s=bone==1?-1.:1.;at+=dog?vec3(s*.075,.31,.19):vec3(s*(.05+.152*wide),1.3,0.);
  }else if(bone==3||bone==4){
    float turn=bone==3?legs.x:legs.y,bend=part.z*(bone==3?bends.z:bends.w);
    if(!dog){at.xz*=mix(1.,wide,.7);at.y+=${KNEE};rx(at,bend);rx(objectNormal,bend);at.y-=${KNEE};}
    rx(at,turn);rx(objectNormal,turn);
    float s=bone==3?-1.:1.;at+=dog?vec3(s*.075,.31,-.2):vec3(s*.09*wide,.8,0.);
  }else if(bone==5){
    // A close hat presses the hair down.
    int hat=(all>>16)&15;if(group==3&&hat>0&&hat<4&&at.y>.3)at=vec3(0.,.3,0.)+(at-vec3(0.,.3,0.))*.84;
    if(part.z>.5){float shut=step(.965,fract(folkTime*.23+has.w));at.y=mix(at.y,(dog?.09:.215)+(at.y-(dog?.09:.215))*.12,shut);}
    rx(at,legs.w);rx(objectNormal,legs.w);ry(at,legs.z);ry(objectNormal,legs.z);
    at+=dog?vec3(${dogPoints.head}):vec3(0.,1.42,0.);
  }else if(bone==6){
    float turn=part.z*.5*(legs.x+legs.y);at.xz*=wide;at.y-=.8;rx(at,turn);rx(objectNormal,turn);at.y+=.8;
    at.z+=part.z*.1*abs(legs.x-legs.y)*sign(normal.z);
  }else if(dog){ry(at,bends.x);ry(objectNormal,bends.x);at+=vec3(${dogPoints.tail});}
  else at.y+=has.w-floor(has.w);
  vHue=slot<4?hue(hues[slot]):slot<8?hue(hues2[slot-4]):
    slot==8?vec3(.02,.012,.012):slot==9?vec3(.9,.87,.8):slot==10?vec3(.42,.42,.44):slot==11?vec3(.36,.012,.022):slot==12?hue(hues[0])*vec3(1.,.66,.62):
    slot==13?hue(hues[1])*.62:slot==14?hue(hues[2])*.68:slot==15?vec3(.92,.55,.07):slot==16?vec3(.045,.032,.045):slot==18?hue(hues2[2])*.62:vec3(.93,.9,.84);
}`).replace('#include <begin_vertex>','vec3 transformed=at;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vHue;').replace('#include <color_fragment>','diffuseColor.rgb*=vHue;');
  };
  return m;
}
const folkTime={value:0};
const folkMat=folkMaterial();
const packHue=c=>tintHue.set(c).getHex(T.SRGBColorSpace),tintHue=new T.Color();
// Geometries with room for n people share the points of the figure, so they are kept and used again rather than freed.
const folkShapes=[],folkPool=new Map();
const folkShape=k=>folkShapes[k]??=(k===2?dogShape():personShape(!k)).geometry('part');
const folkParts={arms:4,legs:4,bends:4,hues:4,hues2:4,has:4};
// Groups come in a few sizes, so that one of about the same number finds a geometry to use again.
const roomFor=n=>2**Math.ceil(Math.log2(n));
function folkGeometry(n,kind){
  const key=kind+':'+n;let geo=folkPool.get(key)?.pop();
  if(!geo){
    const from=folkShape(kind);geo=new T.BufferGeometry();geo.userData.key=key;
    for(const k of ['position','normal','part'])geo.setAttribute(k,from.attributes[k]);
    geo.setIndex(from.index);
    for(const k in folkParts){const a=new T.InstancedBufferAttribute(new Float32Array(n*folkParts[k]),folkParts[k]);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(k,a)}
    geo.boundingSphere=new T.Sphere(V(0,.95,0),1.25);
  }
  geo.userData.free=false;return geo;
}
const folkView=new T.Frustum(),folkLens=new T.Matrix4(),folkTurn=new T.Matrix4(),folkBall=new T.Sphere(V(),2);
const swapRow=(a,i,k,n)=>{for(let j=0;j<n;j++){const v=a[i*n+j];a[i*n+j]=a[k*n+j];a[k*n+j]=v}};
class Folk extends T.InstancedMesh{
  constructor(n=1,kind=0,geo=folkGeometry(n,kind)){
    super(geo,folkMat,n);
    this.instanceMatrix.setUsage(T.DynamicDrawUsage);this.castShadow=false;this.receiveShadow=true;this.kind=kind;
  }
  // `pose`: arms (x and z of each), legs, head (yaw, pitch), elbows, knees.
  put(i,m,pose,look,drop=0){
    const g=this.geometry.attributes;
    m.toArray(this.instanceMatrix.array,i*16);
    const j=i*4,a=g.arms.array,l=g.legs.array,b=g.bends.array,h=g.has.array;
    a[j]=pose[0];a[j+1]=pose[1];a[j+2]=pose[2];a[j+3]=pose[3];l[j]=pose[4];l[j+1]=pose[5];l[j+2]=pose[6];l[j+3]=pose[7];
    b[j]=pose[8];b[j+1]=pose[9];b[j+2]=pose[10];b[j+3]=pose[11];
    for(let k=0;k<4;k++){g.hues.array[j+k]=look.dye[k];g.hues2.array[j+k]=look.dye[k+4]}
    h[j]=look.has[0];h[j+1]=look.has[1];h[j+2]=look.wide;h[j+3]=look.has[1]>>16&15?1+clamp(drop,0,.99):look.phase;
  }
  // Send the first n to the graphics card.
  show(n){
    this.count=n;this.visible=n>0;if(!n)return;const g=this.geometry.attributes;
    for(const k in folkParts)upload(g[k],n*4);
    upload(this.instanceMatrix,n*16);
  }
  // Of the first n, move those in view to the front. Everybody stays in the list, for another camera to look at.
  sift(n){
    const m=this.instanceMatrix.array,parts=this.geometry.attributes;let k=0;
    for(let i=0;i<n;i++){
      const e=i*16;folkBall.center.set(m[e+12],m[e+13]+.95,m[e+14]);
      if(!folkView.intersectsSphere(folkBall))continue;
      if(i!==k){
        swapRow(m,i,k,16);for(const name in folkParts)swapRow(parts[name].array,i,k,4);
      }
      k++;
    }
    this.show(k);
  }
  dispose(){
    super.dispose();
    const g=this.geometry,key=g.userData.key;
    if(!key||g.userData.free)return;
    g.userData.free=true;if(!folkPool.has(key))folkPool.set(key,[]);folkPool.get(key).push(g);
  }
}
// A changing group of people: detailed figures near the camera and simple ones further away.
class Cast{
  constructor(parent,n){
    this.near=new Folk(24,0);this.far=new Folk(roomFor(n),1);
    for(const m of [this.near,this.far]){m.frustumCulled=false;m.count=0;parent.add(m)}
    this.begin();
  }
  begin(){this.a=this.b=0;this.reach={Low:9,Medium:14}[detailLevel()]??19}
  add(m,pose,look,drop){
    const e=m.elements,d=hypot(e[12]-camera.position.x,e[13]-camera.position.y,e[14]-camera.position.z);
    if(d<this.reach&&this.a<this.near.instanceMatrix.count)this.near.put(this.a++,m,pose,look,drop);
    else if(this.b<this.far.instanceMatrix.count)this.far.put(this.b++,m,pose,look,drop);
  }
  end(){this.near.show(this.a);this.far.show(this.b)}
  // A figure has thousands of points, and most of a crowd is behind the camera: draw only who is in view of `lens`.
  sift(lens){
    lens.updateMatrixWorld();
    folkView.setFromProjectionMatrix(folkLens.multiplyMatrices(lens.projectionMatrix,folkTurn.copy(lens.matrixWorld).invert()));
    this.near.sift(this.a);this.far.sift(this.b);
  }
}
// One person among other objects. Its arms, legs and head are plain groups beside it, which anything may turn and hold
// things in; just before a picture is taken their angles go to the figure. Most are put into a batch or a crowd before
// that, so the geometry is only taken when it is needed.
const onePose=new Float32Array(12),noMove=new T.Matrix4(),noShape=new T.BufferGeometry();
class Person extends Folk{
  constructor(look){super(1,0,noShape);this.look=look;this.boundingSphere=new T.Sphere(V(0,.95,0),1.25)}
  joints(){
    const at=name=>this.parent.children.find(o=>o.name===name);
    return this.limbs??={hands:[at('hand0'),at('hand1')],feet:[at('foot0'),at('foot1')],face:at('face')};
  }
  angles(out=onePose){
    const {hands,feet,face}=this.joints();
    for(let i=0;i<2;i++){
      out[i*2]=hands[i].rotation.x;out[i*2+1]=hands[i].rotation.z;out[4+i]=feet[i].rotation.x;
      out[8+i]=hands[i].userData.bend??.14;out[10+i]=feet[i].userData.bend??0;
    }
    out[6]=face.rotation.y;out[7]=face.rotation.x;return out;
  }
  updateMatrixWorld(force){
    if(this.parent&&this.look&&this.visible){
      if(this.geometry===noShape)this.geometry=folkGeometry(1,0);
      if(this.season!==state.season){dressPerson(this.look,this.season=state.season)}
      this.put(0,noMove,this.angles(),this.look);this.show(1);
    }
    super.updateMatrixWorld(force);
  }
  clone(){return new Person(this.look)}
}
// People in a batch are gathered into one still group (see batch() in engine.js).
function gatherFolk(root,local,fixed){
  const all=[],m=new T.Matrix4();
  root.traverse(o=>{if(o instanceof Person)all.push(o)});
  if(!all.length)return [];
  const group=new Folk(roomFor(all.length),fixed||all.length>9?1:0);
  all.forEach((o,i)=>{dressPerson(o.look,o.season??state.season);group.put(i,m.multiplyMatrices(local,o.matrixWorld),o.angles(),o.look);o.dispose()});
  group.show(all.length);group.computeBoundingSphere();return [group];
}

// ---------- Who they are
const skins=['#f7d3b5','#efbf98','#e2a87c','#d2925f','#b97a4c','#9c6039','#7c4a2c','#603822','#4a2a1b'];
const hairColors=['#1d1716','#2a1f1c','#3d2820','#573524','#7a4a2b','#a4663a','#cf9a4d','#8a3a24'];
const topColors=['#a81c25','#8f2822','#eeb03c','#2f5d6b','#35467a','#4d7f5f','#d56f3c','#f1e4ca','#6f4a7e','#3b3a42','#8fb4c4','#c98a93'];
const pantColors=['#334560','#3c3a42','#4d6a84','#57503d','#8a7352','#26262d'],accents=['#c00404','#ffc72c','#2f5d6b','#f1e4ca','#4d7f5f','#e0763f','#5d4a8a','#2a2430'];
// Clothes, hair and height. The campus is built from one sequence of random numbers, so this takes as many of them as it
// always has; everything else about a person follows from those by numbers of its own.
function studentLook(style=0,random=rnd){
  const any=list=>list[floor(random(0,list.length))];
  const jacket=any(topColors),skin=any(skins),tone=skins.indexOf(skin),hair=any(tone>4?hairColors.slice(0,3):hairColors),pants=any(pantColors);
  const hat=!style&&random()<.3,scale=random(.94,1.1),r=penRandom(round(scale*1e7)+tone*977);
  const look={jacket,skin,hair,pants,hat,scale,style,wide:.86+.36*r()**1.4,phase:r()*.98,r:Array.from({length:14},r),dye:new Float32Array(8),has:new Float32Array(2)};
  look.elder=!style&&look.r[0]<.09;look.chair=!style&&look.r[0]>.975;
  if(look.elder)look.hair=look.r[1]<.6?'#cfc9c2':'#8d8781';
  else if(look.r[1]>.965)look.hair=['#c56a86','#3f7f8c','#6f56a0'][floor(look.r[2]*3)];
  dressPerson(look);return look;
}
// Clothes for the season. `wear` settles some of it: a cyclist's helmet, say, or what one of the named classmates likes.
function dressPerson(l,season=state.season){
  if(l.season===season)return l;
  l.season=season;
  const [,,u,v,w,q,s,t,o,k,h,b,c]=l.r,wear=l.wear??{},winter=season==='Winter',summer=season==='Summer';
  const from=(x,list)=>list[min(list.length-1,floor(x*list.length))];
  const soft=l.r[13]<.5; // Leans to longer hair and skirts, or not. Many are in between.
  const has=Array(12).fill(0);
  has[HAIR]=l.elder?from(u,soft?[2,5,1,2]:[1,8,1,0,8]):from(u,soft?[2,3,3,4,5,6,7,11,4,2,9,3]:[1,1,8,10,12,1,10,6,7,8,1,12,3,13]);
  if(l.style)l.gown=true;
  has[TOP]=l.style?GOWN:l.elder?from(v,winter?[COAT,COAT,PUFFER]:summer?[TEE,BLAZER,DRESS]:[BLAZER,BLAZER,SWEATER,JACKET]):
    from(v,winter?[PUFFER,PUFFER,COAT,COAT,HOODIE,SWEATER]:summer?[TEE,TEE,RINGER,DRESS,TEE,RINGER]:season==='Spring'?[TEE,HOODIE,JACKET,DRESS,SWEATER,RINGER,JACKET]:[HOODIE,HOODIE,SWEATER,JACKET,JACKET,SWEATER,COAT,RINGER]);
  if(!soft&&has[TOP]===DRESS)has[TOP]=TEE;
  has[LEGS]=summer?from(w,soft?[2,1,0,2]:[1,1,1,0]):soft&&w<(winter?.12:.3)?2:0;
  if(has[TOP]===DRESS||l.style)has[LEGS]=3;
  if(has[TOP]===COAT&&has[LEGS]===2)has[LEGS]=4; // The coat is longer than the skirt.
  has[SHOES]=winter?q<.75?1:0:l.elder||q<.2?1:0;
  const bigHair=has[HAIR]===6||has[HAIR]===9||has[HAIR]===13;
  if(l.style===1)has[HAT]=bigHair&&has[HAIR]!==13?5:has[HAIR]===13?0:5;
  else if(!l.style&&(l.hat||winter&&s<.45)&&!bigHair)has[HAT]=winter?2:summer?s<.5?4:1:s<.62?1:2;
  if(has[HAT]&&(has[HAIR]===5||has[HAIR]===10||has[HAIR]===12))has[HAIR]=1;
  has[FACE]=summer&&t<.3?4:l.elder&&t<.75||t<.24?1:0;
  if(!soft&&!l.style&&o<(l.elder?.45:.2)&&has[HAIR]!==9)has[FACE]=has[FACE]===1?3:has[FACE]===4?4:2;
  has[EXTRA]=winter&&k<.55?1:!winter&&!l.style&&k<.12&&!has[HAT]&&!bigHair?2:0;
  if(!l.style){
    has[BAG]=from(b,l.elder?[3,3,0,2]:[1,1,1,1,1,2,2,3,0,0]);
    if(has[TOP]===HOODIE&&has[BAG]===1&&b<.2)has[BAG]=2;
    has[LEFT]=h<.2?1:h<.31?2:h<.37?3:0;
  }
  if(l.chair){has[CHAIR]=1;has[BAG]=has[LEFT]=0;if(has[TOP]===COAT||has[TOP]===DRESS)has[TOP]=winter?PUFFER:SWEATER;has[LEGS]=has[LEGS]===2?0:has[LEGS]}
  for(const key in wear)if(key!=='seasons')has[key]=wear[key];
  Object.assign(has,wear.seasons?.[season]);
  // Some wear the colours of the University.
  const team=!l.style&&c<.22,top=l.style?'#2b2735':team?c<.15?'#a81c25':'#5a3324':l.jacket;
  const trim=l.style?c<.5?'#a81c25':'#f0b429':team?'#fbf0da':/f1e4ca|eeb03c|8fb4c4/.test(top)?'#7c4a2c':'#fbf0da';
  let accent=accents[floor(h*97%1*accents.length)];if(accent===top)accent='#ffc72c';
  const shoe=has[SHOES]?['#4a2f22','#2a2430','#7c5a38'][floor(q*4)%3]:['#fbf7ec','#c00404','#34465e','#e9dcc2','#2a2430'][floor(q*50)%5];
  const pants=has[LEGS]===3?l.style||winter||w<.4?'#2a2430':l.skin:has[LEGS]===2&&w<.12?accents[floor(w*60)]:l.pants;
  [l.skin,l.hair,top,pants,shoe,wear.accent??accent,wear.bag??from(b*7%1,['#34465e','#2a2430','#7c5a38','#8f2822','#4d7f5f','#d8c39a']),trim].forEach((x,i)=>l.dye[i]=packHue(x));
  l.kit=has;packHas(l);return l;
}
const packHas=l=>{for(let g=0;g<2;g++)l.has[g]=[0,1,2,3,4,5].reduce((n,i)=>n+((l.kit[g*6+i]??0)<<4*i),0)};
// Change one thing, such as a phone taken out.
function giveFolk(l,group,choice){if(l.kit[group]!==choice){l.kit[group]=choice;packHas(l)}}
