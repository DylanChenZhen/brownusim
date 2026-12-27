// Own parts of the buildings on the north side of the campus, after photographs: porches, stairs, gables, bays and signs.
// Like showpieces.js, everything here stands on a hall that halls.js has just raised. Metres and map places.

// A wall seen from outside: u runs to the right from x, z, and v comes out of it along nx, nz.
const northFace=(x,z,nx,nz)=>(u,v=0)=>[x+nz*u+nx*v,z-nx*u+nz*v];
// Curves over an opening: a round arch and a pointed one, `r` either side of `m`, springing at y.
const northRound=(m,r,y,k=1)=>u=>y+k*sqrt(max(0,r*r-(u-m)**2)),northPointed=(m,r,y)=>u=>y+sqrt(max(0,4*r*r-(abs(u-m)+r)**2));
const northGlass='#31475a',northIron='#2b2a2e';
function northKit({set,trimSet,name,trim}){
  const P=(f,u,v,y)=>{const [x,z]=f(u,v);return [x,y,z]},area=(f,u0,u1,v0,v1)=>[f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1)];
  const box=(f,u0,u1,v0,v1,y,Y,c)=>prism(trimSet,area(f,u0,u1,v0,v1),y,Y,c);
  // The same with brick or another wall stuff on its three open sides.
  const slab=(f,u0,u1,v0,v1,y,Y,c,kind=1)=>{const q=[f(u0,v0),f(u0,v1),f(u1,v1),f(u1,v0)];for(let i=0;i<3;i++)hallWall(set,q[i+1],q[i],y,Y,c,kind);skyTint.set(c);roofFace(trimSet,q.map(([x,z])=>[x,Y,z]),skyTint)};
  const poly=(f,pts,c)=>{skyTint.set(c);roofFace(trimSet,pts.map(([u,v,y])=>P(f,u,v,y)),skyTint)};
  const slope=(f,pts,c,kind)=>slopeFace(set,pts.map(([u,v,y])=>P(f,u,v,y)),c,kind);
  const bar=(f,u,y,U,Y,w,v,c)=>{const l=hypot(U-u,Y-y),a=(y-Y)/l*w/2,b=(U-u)/l*w/2;poly(f,[[u-a,v,y-b],[U-a,v,Y-b],[U+a,v,Y+b],[u+a,v,y+b]],c)};
  const pane=(f,u,y,w,h,kind,{t=trim,v=.06,fill=.85,c=t}={})=>hallWall(set,f(u+w/2,v),f(u-w/2,v),y,y+h,c,0,{kind,trim:t,bay:w,count:1,w:w*fill,h:h*.92,sill:h*.04,floor:h,tone:0});
  const solid=(q,low,high)=>{const w=solidPart(q,low,high-low);w.name=name;return w},step=(q,low,y,c)=>{prism(trimSet,q,low,y,c);solid(q,y-1,y).step=true};
  // A roof or balcony with room to walk under it.
  const over=(q,low,high)=>{solid(q,low-6,high).underside=6};
  const lowest=q=>min(...q.map(a=>elevation(...a)))-.3;
  // The wall over an arch: from the curve `low` up to `high`, and the arch's own thickness behind it.
  const spandrel=(f,m,r,v,low,high,c,deep=.3,n=8)=>{
    const at=i=>m-r*cos(i*PI/n);
    for(let i=0;i<n;i++){const a=at(i),b=at(i+1);poly(f,[[a,v,low(a)],[b,v,low(b)],[b,v,high(b)],[a,v,high(a)]],c);skyTint.set(c).multiplyScalar(.8);roofFace(trimSet,[P(f,a,v,low(a)),P(f,b,v,low(b)),P(f,b,v-deep,low(b)),P(f,a,v-deep,low(a))],skyTint)}
  };
  // A pointed shape, whole or as a ring of stones in two colours.
  const lancet=(f,m,r,v,y0,y,c)=>{const h=northPointed(m,r,y),n=10;poly(f,[[m-r,v,y0],[m+r,v,y0],...Array.from({length:n+1},(_,i)=>{const u=m+r*cos(i*PI/n);return [u,v,h(u)]})],c)};
  const lancetRing=(f,m,r,R,v,y,c,c2,n=6)=>{for(const s of [-1,1])for(let i=0;i<n;i++){const p=(k,j)=>{const t=j/n*Math.acos(r/(r+k));return [m+s*((r+k)*cos(t)-r),v,y+(r+k)*sin(t)]};poly(f,[p(r,i),p(R,i),p(R,i+1),p(r,i+1)],i%2?c:c2)}};
  // Steps straight out from v0 at height y down to the ground, with sloping walls or rails beside them.
  const flight=(f,u0,u1,v0,y,{c='#b9ad9c',run=.32,rise=.2,cheek,rail='iron',mid}={})=>{
    const g=(v,k)=>k(...[u0,(u0+u1)/2,u1].map(u=>elevation(...f(u,v))));let n=0,r;for(;n<40;n++){r=(y-g(v0+n*run+.1,max))/(n+1);if(r<=rise)break}
    if(!n)return v0;const v1=v0+n*run,low=min(g(v0,min),g(v1,min))-.3;
    for(let i=1;i<=n;i++)step(area(f,u0,u1,v0+(i-1)*run,v0+i*run),low,y-i*r,c);
    if(cheek)for(const [a,b] of [[u0-.34,u0],[u1,u1+.34]]){
      const at=v=>y+.12-(v-v0)/run*r,e=v1+.12;for(const u of [a,b])poly(f,[[u,v0,low],[u,e,low],[u,e,at(e)],[u,v0,at(v0)]],cheek);
      poly(f,[[a,e,low],[b,e,low],[b,e,at(e)],[a,e,at(e)]],cheek);skyTint.set(cheek).multiplyScalar(1.15);roofFace(trimSet,[P(f,a-.03,v0,at(v0)),P(f,b+.03,v0,at(v0)),P(f,b+.03,e,at(e)),P(f,a-.03,e,at(e))],skyTint);
      for(let i=0;i<3;i++){const p=lerp(v0,e,i/3),q=lerp(v0,e,(i+1)/3);solid(area(f,a,b,p,q),low,at((p+q)/2))}
    }
    const lines=[u0+.1,u1-.1,...(mid?[(u0+u1)/2]:[])],Y=y-n*r;
    if(rail==='iron')for(const u of lines)handrail(trimSet,f,u,v0+.05,y,v1-.1,Y);
    else if(rail)for(const u of lines){for(const h of [.86,.16])for(const s of [-.05,.05])poly(f,[[u+s,v0,y+h],[u+s,v1,Y+h],[u+s,v1,Y+h-.1],[u+s,v0,y+h-.1]],rail);poly(f,[[u-.06,v0,y+.86],[u+.06,v0,y+.86],[u+.06,v1,Y+.86],[u-.06,v1,Y+.86]],rail);for(let i=0;i<=n;i++){const w=i%n?.03:.08;box(f,u-w,u+w,v0+i*run-w,v0+i*run+w,y-i*r,y-i*r+(i%n?.8:1),rail)}}
    return v1;
  };
  // A porch along a wall: a floor, posts, arches or a beam between them, rails and a flat roof. `open` names the bays to
  // walk through; the others have a rail.
  const loggia=(f,{u0,u1,d,n,y,h,c=trim,deck='#a59a88',base='#8b8178',open=[],arch=.8,r=.13,twin=0,crown=0,rail=true})=>{
    const s=(u1-u0)/n,q=area(f,u0,u1,-.05,d),low=lowest(q),spring=y+h-(arch?(s/2-r)*arch+.12:0),front=d-.2,slab=y+h+.34;
    prism(trimSet,q,low,y-.14,base);step(area(f,u0-.06,u1+.06,-.05,d+.06),y-.14,y,deck);
    const post=(u,v)=>{const us=twin&&v===front?[u-twin,u+twin]:[u];for(const m of us){box(f,m-r,m+r,v-r,v+r,y,arch?spring:y+h,c);box(f,m-r-.05,m+r+.05,v-r-.05,v+r+.05,y,y+.3,c);box(f,m-r-.05,m+r+.05,v-r-.05,v+r+.05,spring-.14,spring,c)}solid(area(f,us[0]-r,us.at(-1)+r,v-r,v+r),y-.4,y+h)};
    for(let i=0;i<=n;i++)post(clamp(u0+i*s,u0+r+.06+twin,u1-r-.06-twin),front);for(const u of [u0+r+.06,u1-r-.06])post(u,r+.02);
    if(arch)for(let i=0;i<n;i++){const m=u0+(i+.5)*s,k=s/2-r;spandrel(f,m,k,front+r,northRound(m,k,spring,arch),()=>y+h,c,r*2);for(const e of [m-s/2,m+k])poly(f,[[e,front+r,spring],[e+r,front+r,spring],[e+r,front+r,y+h],[e,front+r,y+h]],c)}
    box(f,u0-.12,u1+.12,-.05,d+.12,y+h,slab-.1,c);box(f,u0-.24,u1+.24,-.05,d+.24,slab-.1,slab,c);over(area(f,u0,u1,-.05,d),y+h,slab);
    const fence=(a,b)=>{const line=[f(...a),f(...b)],t=.06,[p,m]=[a,b];railings(trimSet,line,y+.06,.8,c,.3,99);solid(p[0]===m[0]?area(f,p[0]-t,p[0]+t,p[1],m[1]):area(f,p[0],m[0],p[1]-t,p[1]+t),y-.2,y+.86)};
    if(rail){for(let i=0;i<n;i++)if(!open.includes(i))fence([u0+i*s+r,front],[u0+(i+1)*s-r,front]);if(!open.includes('left'))fence([u0+.1,.2],[u0+.1,front]);if(!open.includes('right'))fence([u1-.1,.2],[u1-.1,front])}
    if(crown)railings(trimSet,[f(u0,.1),f(u0,d),f(u1,d),f(u1,.1)],slab,.7,c,.34);
    return slab;
  };
  // Double or single doors in a wall, on a floor that is already there.
  const door=(f,u,y,o={})=>{const [x,z]=f(u,o.v||0),[X,Z]=f(u,(o.v||0)+1),nx=X-x,nz=Z-z,spot={x,z,ux:-nz,uz:nx,nx,nz,l:9,mid:0,y,floor:y};raisePorch(set,trimSet,spot,{kind:'stoop',flat:true,color:trim,...o});kept.push([x+nx*2,z+nz*2,1.8]);return spot};
  const sign=(f,u,y,w,h,px,py,draw,v=.1)=>{const [x,z]=f(u,v),[X,Z]=f(u,v+1),g=group(campus,x,0,z,atan2(X-x,Z-z));g.userData.base=0;sheetPlane(g,sheetFace(px,py,draw),0,y,0,w,h)};
  // Stone along the two slopes of a gable, and a finial on its point.
  const coping=(f,half,y,rise,w,v,c,tip=0)=>{for(const s of [-1,1])bar(f,s*(half+.12),y-.12*rise/half,0,y+rise,w,v,c);if(tip){const [x,z]=f(0,v-.1);lathe(trimSet,x,z,[[.13,y+rise-.1],[.05,y+rise+tip*.5],[.13,y+rise+tip*.6],[0,y+rise+tip]],5,[c])}};
  return {P,area,box,slab,poly,slope,bar,pane,solid,step,over,lowest,spandrel,lancet,lancetRing,flight,loggia,door,sign,coping};
}
// The middle of a wall of the outline as a face, with its length.
const northWall=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);return Object.assign(northFace((a[0]+b[0])/2,(a[1]+b[1])/2,(b[1]-a[1])/l,(a[0]-b[0])/l),{l})};

// Robinson Hall, the old library of 1878: brick with stone bands on granite, eight sides round a reading room with a glass
// lantern, and a tall gabled stone porch on Waterman Street with a pointed arch and a great pointed window behind it.
function robinsonHall(hall){
  const {set,trimSet,q,top,floor,levels,name,wall,trim,color:brick}=hall,k=northKit(hall),x=-84.3,z=-121.6,slate='#75706d',stone='#d3c3a0',shade='#bda985',back=wall.base;capRoof(set,q,top,slate);
  for(const y of [levels[1]-1.05,levels[1]+.5,levels[1]+3.15])moulding(trimSet,q,y,y+.2,.05,trim);
  wingRoof(set,axes(x,z),[-14.4,14.2,-6,6],top,.72,{kind:'hip',color:slate,over:.3,foot:back,plan:q});wingRoof(set,axes(x,z,0,1),[-14.4,11.4,-6,6],top,.72,{kind:'hip',color:slate,over:.3,foot:back,plan:q});
  // The drum with its small windows, a low slate roof, and the lantern of blue glass between stone sticks.
  const ring=r=>ringOf(x,z,r,8,PI/8),cone=(r,R,y,Y)=>{const a=ring(r),b=ring(R);a.forEach((p,i)=>{const j=(i+1)%8;slopeFace(set,[[p[0],y,p[1]],[a[j][0],y,a[j][1]],[b[j][0],Y,b[j][1]],[b[i][0],Y,b[i][1]]],slate)})};
  eachEdge(ring(8),(a,b)=>hallWall(set,a,b,top+1.2,top+5.6,brick,1,{kind:'pair',trim,w:2.4,h:1.9,sill:2,tone:0,count:1,bay:9,floor:4.4}));moulding(trimSet,ring(8),top+5.3,top+5.9,.35,trim);cone(8.3,3.5,top+5.8,top+8.8);
  eachEdge(ring(3.3),(a,b)=>{const f=northWall(a,b),h=f.l/2,y=top+8.6,Y=top+11;wallPanel(trimSet,a,b,y,Y,'#6d96b4',0);for(const u of [-h,h])k.bar(f,u,y,u,Y,.24,.05,trim);for(const [u,U] of [[-h,-h/2],[-h/2,0],[0,h/2],[h/2,h]])k.bar(f,u,u===-h||u===0?y+.4:Y-.3,U,u===-h||u===0?Y-.3:y+.4,.13,.05,trim);k.bar(f,-h,y+.3,h,y+.3,.4,.06,trim)});
  moulding(trimSet,ring(3.3),top+10.8,top+11.2,.3,trim);cone(3.7,.1,top+11.1,top+13.6);
  lathe(trimSet,x,z,[[.14,top+13.4],[.07,top+14.6],[.2,top+14.8],[.05,top+15],[0,top+16.8]],5,['#5e7a70']);
  for(const [r,y] of [[8,top+5.8],[5.4,top+7.4],[3.3,top+11.3],[1.3,top+13]])skyWall(ring(r),back,y,name);
  // A steep little gable with a pointed window over the middle of every other side.
  const point=(f,half,deep,pitch)=>{wingRoof(set,(u,v)=>f(v,-u),[-.12,deep,-half,half],top-.1,pitch,{kind:'gable',keep:true,color:slate,gable:brick,over:.1,foot:back,gableWin:null});k.coping(f,half,top-.1,half*pitch,.34,.2,trim,1.3);k.lancet(f,0,.62,.16,top+.1,top+half*pitch*.36,trim);k.lancet(f,0,.42,.19,top+.25,top+half*pitch*.36,northGlass)};
  eachEdge(q,(a,b)=>{const f=northWall(a,b),n=(b[1]-a[1])/f.l;if(f.l>4&&f.l<6&&abs(n)>.3)point(f,1.7,3.4,1.6)});
  // The tall gable to the street: stone lines on brick, a flight of small arches and the great window.
  const f=northFace(-84.3,-110,0,1),half=2.75,out=.55,rise=half*1.62,low=k.lowest(k.area(f,-half,half,0,out));
  for(const [a,b] of [[f(half,out),f(-half,out)],[f(half,0),f(half,out)],[f(-half,out),f(-half,0)]])hallWall(set,a,b,low,top,brick,1);k.solid(k.area(f,-half,half,-.1,out),back,top);
  wingRoof(set,(u,v)=>f(v,-u),[-out,6,-half,half],top,1.62,{kind:'gable',keep:true,color:slate,gable:brick,over:.05,foot:back,gableWin:null});k.coping(f,half,top,rise,.42,out+.1,trim,1.6);
  for(const y of [levels[1]+.5,levels[1]+3.15])k.box(f,-half-.05,half+.05,0,out+.05,y,y+.2,trim);
  const sill=levels[1]+1.5,spring=top-.35;k.lancetRing(f,0,1.2,1.62,out+.08,spring,trim,'#b05a45');for(const s of [-1,1])k.box(f,s*1.41-.2,s*1.41+.2,out,out+.1,sill,spring,trim);
  k.lancet(f,0,1.2,out+.06,sill,spring,'#3a5266');for(const u of [-.4,.4])k.bar(f,u,sill,u,spring+.9,.1,out+.09,trim);for(const y of [sill+.9,spring])k.bar(f,-1.2,y,1.2,y,.1,out+.09,trim);k.lancetRing(f,-.4,.36,.45,out+.1,spring,trim,trim,4);k.lancetRing(f,.4,.36,.45,out+.1,spring,trim,trim,4);
  for(const s of [-1,1])for(const d of [-.5,.5]){const u=s*4.5+d;k.lancetRing(f,u,.27,.46,.08,levels[1]+3.55,trim,trim,4);k.lancet(f,u,.27,.07,levels[1]+3.4,levels[1]+3.55,'#8a4234')}
  // The porch: stone walls you can walk between, a steep roof, and the doors in the shade.
  const eave=floor+3,crest=u=>eave+(2.1-abs(u))*1.6,arch=northPointed(0,1.2,floor+2.35),deck=k.area(f,-2.1,2.1,out-.05,3.3),ground=k.lowest(deck);
  prism(trimSet,deck,ground,floor-.15,shade);k.step(deck,floor-.15,floor,stone);
  for(const s of [-1,1]){
    const a=min(s*1.2,s*2.1),b=max(s*1.2,s*2.1),wide=[min(s*1.75,s*2.1),max(s*1.75,s*2.1)];k.box(f,a,b,2.75,3.3,ground,eave,stone);k.box(f,...wide,out,2.8,ground,eave,stone);k.solid(k.area(f,a,b,2.75,3.3),ground,eave);k.solid(k.area(f,...wide,out,2.8),ground,eave);
    k.poly(f,[[s*1.2,3.3,eave],[s*2.1,3.3,eave],[s*1.2,3.3,crest(1.2)]],stone);k.slope(f,[[s*2.3,3.5,eave-.32],[s*2.3,out,eave-.32],[0,out,crest(0)],[0,3.5,crest(0)]],slate);
    k.poly(f,[[s*2.1,out,eave],[s*2.1,3.3,eave],[0,3.3,crest(0)-.1],[0,out,crest(0)-.1]],'#5a4a40');k.box(f,s*2.1-.2,s*2.1+.2,3.2,3.6,ground,floor+1.5,shade);
  }
  k.spandrel(f,0,1.2,3.3,arch,crest,stone,.5,10);k.lancetRing(f,0,1.2,1.5,3.36,floor+2.35,trim,shade,7);k.coping(f,2.1,eave,3.36,.4,3.52,trim,.9);columns(trimSet,[-1.38,1.38].map(u=>f(u,3.45)),floor-.1,floor+2.35,.12,shade);
  k.over(k.area(f,-2.1,2.1,out,3.3),floor+4,crest(0)-1.2);
  k.lancet(f,0,1.15,out+.04,floor,floor+2.35,'#4a3a33');hall.porch=k.door(f,0,floor,{v:out,pair:true,leaf:'#2f2523',color:'#6b5648',tall:2.4});
  const front=robinsonTerrace(k,f,trimSet,floor);
  // A tall lamp at either corner of the terrace.
  for(const s of [-1,1]){const [px,pz]=f(s*3.42,front.v),y=front.y;lathe(trimSet,px,pz,[[.2,y-.2],[.2,y+.4],[.07,y+.6],[.06,y+3]],6,[northIron]);lathe(trimSet,px,pz,[[.13,y+3],[.24,y+3.55]],6,['#f0c766']);lathe(trimSet,px,pz,[[.3,y+3.55],[.06,y+3.85],[0,y+4.1]],6,[northIron]);k.solid(ringOf(px,pz,.22,4),y-.3,y+3.9)}
}

// Sternlicht Commons and the Health & Wellness Center: two storeys of grey-purple brick along Brook Street with a planted
// roof, a glass stair, a glass pavilion and a low glass link round a lawn, and the orange-tan blocks of the residence hall
// standing back on top. In the north they reach out over the door at number 450.
const wellGlass='#5f7b86';
const northWellness=({a,b})=>{
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,glass={w:'panel',c:wellGlass,t:'#1f2326',bay:1.6};
  if(x>310&&z>-358&&z<-340)return {...glass,win:'curtain'};
  // Glass over a foot of brown brick: the pavilion, both sides of the link, and the ground floor under the corner block.
  if(x>310&&z<-358&&z>-396||x>305&&z<-374&&z>-385||x>290&&z>-385&&z<-383)return {...glass,win:['none','curtain'],baseColor:'#6b5750',foot:true};
  return null;
};
// A line moved out of the building by d, for a skin over a wall.
const northOut=(a,b,d)=>{const f=northWall(a,b);return [f(f.l/2,d),f(-f.l/2,d)]};
function wellnessCenter(hall){
  const {set,trimSet,reach,floor,levels}=hall,k=northKit(hall),tan='#c98d5c',dark='#26292b',white='#e4e5e0',rows={wall:'panel',win:'two',t:dark,bay:3.1,rc:white,lid:dark};
  const glass={c:wellGlass,win:'curtain',t:dark,bay:1.6,rc:white,lid:dark},block=(l,r,n,s,o)=>roofBox(hall,{at:[(l+r)/2,(n+s)/2],w:r-l,d:s-n,h:9.6,n:3,c:tan,...rows,...o});
  block(287.3,323.2,-333.9,-321.3);block(296,312,-374,-353);block(296,307.9,-353.1,-333.8);block(287.4,296.1,-354.4,-344.4);block(287,313.6,-398.6,-384.4);
  // Glass in the corner between the blocks, along the corridor and over the stair and the pavilion.
  block(308,319.6,-337,-333.8,glass);block(306.3,308.4,-352.9,-336.9,{...glass,h:9.35});block(313.6,324.9,-347,-341.2,{...glass,h:1.3,n:1});block(311.2,322.5,-373.5,-358.9,{...glass,h:1.1,n:1});
  // The corner block hangs 2.7 m over the ground floor, with a wooden ceiling, and has a tall window beside the door.
  {
    const q=oblong(axes(0,0),313.5,325.2,-396.8,-382.7),low=reach-1.2,high=reach+9.6;
    eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,low,high,tan,wallKinds.panel,{...paneOf('two',3.2,3.1,dark,hall.look),count:round(l/3.1)},reach)});
    moulding(trimSet,q,high-.12,high+.14,.12,dark);capRoof(set,q,high,white);k.poly((u,v)=>[u,v],[[320.6,-396.8,low],[325.2,-396.8,low],[325.2,-382.7,low],[320.6,-382.7,low]],'#b98352');
    skyWall([[313.5,-396.8],[322.4,-396.8],[322.4,-387.1],[320.6,-387.1],[320.6,-382.7],[313.5,-382.7]],hall.wall.base,high,hall.name);k.over(oblong(axes(0,0),322.4,325.2,-396.8,-382.7),low,high);k.over(oblong(axes(0,0),320.6,322.4,-387.1,-382.7),low,high);
    const e=northFace(325.2,-385.1,1,0);k.box(e,-1.85,1.85,0,.14,low+.1,high-.7,dark);
    for(let i=0;i<3;i++){const y=low+1+i*3.15;for(let j=0;j<3;j++)k.pane(e,-1.13+j*1.13,y,1.04,2.9,'plate',{t:dark,v:.18,fill:.94})}
  }
  // Brown brick under the glass, up to the floor behind it.
  eachEdge(hall.q,(a,b)=>{if(northWellness({a,b})?.foot)hallWall(set,...northOut(a,b,.07),k.lowest([a,b]),levels[1]+.1,'#6f5148',1)});
  // Vines climb the brick along Brook Street, thickest at the corner.
  const vine=northFace(324.05,-328,1,0),vr=penRandom(77);for(let i=0;i<7;i++){const u=-9.2+i*2.35,h=6.9-i*.55,g=elevation(...vine(u,.2)),n=11;for(let j=0;j<n;j++){const y=g+h*j/n,Y=g+h*(j+1)/n+.1,w=.32+vr()*.4,o=(vr()-.5)*.3;k.poly(vine,[[u+o-w,.1,y],[u+o+w,.1,y],[u+o+w*.75,.12,Y],[u+o-w*.8,.12,Y]],['#4c6a3a','#5b7a42','#3f5b34'][vr()*3|0])}}
  // Dry grasses in a strip along both streets, the planted roof over the stair, and a deck of dark boards behind a rail.
  const y=reach+.02,r=penRandom(450),flat=(l,R,n,s,c)=>k.poly((u,v)=>[u,v],[[l,n,y],[R,n,y],[R,s,y],[l,s,y]],c);
  flat(323.3,323.9,-337.5,-317.8,'#7f8a55');flat(296,323.9,-318.6,-317.8,'#7f8a55');flat(313.2,323.6,-341.1,-337.1,'#6f655b');flat(319.7,323.3,-337.1,-334,'#6f655b');
  for(let i=0;i<56;i++){const along=i<24,x=along?323.6:296.5+r()*27,z=along?-337.2+r()*19:-318.2,h=.5+r()*.6,t=r()*PI;skyTint.set(i%3?'#c2a970':'#8f9a5c');for(const e of [t,t+PI/2])roofFace(trimSet,[[x-cos(e)*.12,y,z-sin(e)*.12],[x+cos(e)*.12,y,z+sin(e)*.12],[x+cos(e)*.36,y+h,z+sin(e)*.36],[x-cos(e)*.36,y+h,z-sin(e)*.36]],skyTint)}
  // The doors of the Health Center at the north end of the brick, and its name on a low wall.
  const f=northFace(324.05,-328,1,0);hall.porch=k.door(f,8.4,floor,{kind:'glass',w:2.6,h:2.7,color:'#17191b',canopy:false});
  const [x,z]=f(3.4,1.1),g=elevation(x,z);k.box(f,.6,6.2,1,1.2,g-.3,g+.75,'#b4b1a8');k.solid(k.area(f,.6,6.2,1,1.2),g-.3,g+.75);kept.push([x,z,2.6]);
  k.sign(f,3.4,g+.45,5.2,.36,520,36,letter('BROWN UNIVERSITY HEALTH & WELLNESS CENTER','#33363a','#b4b1a8','sans-serif',21),1.22);
  // Number 450: glass doors in the shade under the corner, on a landing (see terraceList) behind a brick wall with steel rails.
  const n=northFace(320.7,-384.9,1,0),Y=terraces.find(t=>t.l===320.7).y,steel='#a9adad',rail=northFace(324.15,-385.4,1,0),wall=k.area(rail,-2.9,3,-.15,.15),down=k.lowest(wall);
  k.door(n,1.3,Y,{kind:'glass',w:2,h:2.6,color:'#17191b',canopy:false});
  eachEdge(wall,(a,b)=>hallWall(set,a,b,down,Y+.1,'#6f5148',1));skyTint.set('#8d7f77');roofFace(trimSet,wall.map(([x,z])=>[x,Y+.1,z]),skyTint);k.solid(wall,down,Y+.95);
  for(const h of [.42,.86])k.box(rail,-2.9,.7,-.025,.025,Y+.06+h,Y+.1+h,steel);for(let u=-2.9;u<.75;u+=1.2)k.box(rail,u-.025,u+.025,-.025,.025,Y+.1,Y+.96,steel);
  for(const x of [320.98,323.82])handrail(trimSet,(u,v)=>[x+u,v],0,-384.8,Y,-382.7,elevation(x,-382.6));
  // Its name again on a long low wall by the sidewalk, and a second wall beside the stair among boulders from a river.
  const s=northFace(324.75,-372,1,0),h=elevation(324.75,-372);k.box(s,-1.9,1.9,-.15,.15,h-.4,h+.62,'#c9c6bd');k.solid(k.area(s,-1.9,1.9,-.15,.15),h-.4,h+.62);
  k.sign(s,0,h+.36,3.2,.3,420,40,letter('STERNLICHT COMMONS','#4a4d50','#c9c6bd','sans-serif',30),.17);
  const o=northFace(323.65,-351.1,1,0),H=elevation(323.65,-351.1);k.box(o,-2.8,2.8,-.2,.2,H-.4,H+.5,'#c9c6bd');k.solid(k.area(o,-2.8,2.8,-.2,.2),H-.4,H+.5);
  for(const [x,z,w] of [[315,-349,.55],[316.6,-349.6,.4],[317.6,-348.6,.6],[319.6,-348.7,.42]]){const g=elevation(x,z);lathe(trimSet,x,z,[[w,g-.1],[w*.94,g+w*.4],[w*.5,g+w*.8],[0,g+w*.86]],7,['#b8ab98']);k.solid(ringOf(x,z,w*.8,5),g-.2,g+w*.7)}
  wellnessGarden();
}

// Round it: young trees on the lawns by the street, and in the west court a patio with coloured chairs among hollies and grasses.
function wellnessGarden(){
  const r=penRandom(451),bed=surface(chunkAt(300,-377),'door');
  for(const [x,z,size,color] of [[317.8,-354.1,.48,5],[318.6,-379.3,.46,5],[302.6,-377.4,.47,2]]){trees.push({x,z,r:size*4});block(x,z,size*.62,size*.62,6*size).trunk=true;forest.push({x,z,size,color,kind:2,turn:x*7%TAU,tint:1})}
  drape([290,-377.6,296,-377.6,298.4,-375.4,305.6,-375.4,305.6,-373.9,290,-373.9],'street',barkTone,.032);drape([294.6,-382.8,296.8,-382.8,300.6,-376,298.2,-375.4,294.6,-379],'street',barkTone,.032);
  for(const [x,z] of [[295.6,-381.6],[296.3,-380.2],[297.1,-378.9],[297.9,-377.6],[298.9,-376.2],[300.8,-375],[302.6,-374.8]])bush(bed,x,z,.62,.8+r()*.4,'#38543a',r,3);
  for(const [x,z] of [[295.2,-376],[296.8,-375],[293.4,-375.2],[304.4,-374.8],[291.6,-376]])tussock(bed,x,z,.9,'#6f8a52',r);
  kept.push([301.4,-379.6,3.4]);
  for(const [k,x,z,yaw,dye] of [['irontable',301.6,-380.4,.3],['netchair',300.6,-380.9,1.1,'#3fa58f'],['netchair',302.5,-379.7,-2.2,'#d8a92e'],['netchair',301.9,-381.5,-.3,'#b5202c'],['adirondack',303.9,-378.6,-1.9,'#3d3f45'],['adirondack',303.6,-376.9,-2.5,'#3d3f45']])furnish(k,x,z,yaw,dye?{dye}:{});
}

// The greenhouse on the Building for Environmental Research and Teaching, 85 Waterman Street: folded blue glass along the street, high at
// either end and over the door and lower between, with a grey screen down the west side, and white-framed glazing over the plaza on the east.
function watermanGreenhouse(hall){
  const {trimSet,q,reach,name,wall}=hall,front=[q[11],q[0]],l=hypot(front[1][0]-front[0][0],front[1][1]-front[0][1]),at=axes(...front[0],(front[1][0]-front[0][0])/l,(front[1][1]-front[0][1])/l),y=reach-.1;
  const crest=[[1.9,3.9],[l*.35,3.1],[l*.47,3.8],[l*.58,2.8],[l-4.6,4.1]],lean=i=>i%2?1.9:1.1,blue=['#9dbce0','#8caed6','#b4cde8','#7fa3cc'],P=(u,v,h)=>{const [x,z]=at(u,v);return [x,y+h,z]},mix=(a,b,t)=>a.map((s,i)=>lerp(s,b[i],t));
  const pane=(pts,c)=>{skyTint.set(c);roofFace(trimSet,pts,skyTint)};
  for(let i=0;i<crest.length-1;i++){
    // Each fold is a row of triangles from the parapet up to the ridge.
    const [u,h]=crest[i],[U,H]=crest[i+1],a=P(u,.7,0),b=P(U,.7,0),c=P(U,lean(i+1),H),d=P(u,lean(i),h),n=max(1,round((U-u)/2.1)),cell=(s,t)=>mix(mix(a,b,s/n),mix(d,c,s/n),t/2);
    for(let s=0;s<n;s++)for(let t=0;t<2;t++){pane([cell(s,t),cell(s+1,t),cell(s,t+1)],blue[(s+t*2+i)%4]);pane([cell(s+1,t),cell(s+1,t+1),cell(s,t+1)],blue[(s+t+i*2+1)%4]);const A=cell(s+1,t),B=cell(s,t+1),e=.05;pane([[A[0],A[1]+e,A[2]-.03],[A[0],A[1]-e,A[2]-.03],[B[0],B[1]-e,B[2]-.03],[B[0],B[1]+e,B[2]-.03]],'#e4edf2')}
    pane([d,c,P(U,11,.3),P(u,11,.3)],'#aebfc6');skyWall([at(u,.7),at(U,.7),at(U,9),at(u,9)],wall.base,y+min(h,H)*.8,name);
  }
  // The east end is a pale triangle. The west end is blue glass under a grey mesh between white posts.
  const [[w,hw],[e,he]]=[crest[0],crest.at(-1)];pane([P(e,.7,0),P(e,lean(4),he),P(e,8,0)],'#d3e2ee');
  pane([P(w,.7,0),P(w,lean(0),hw),P(w,9.5,0)],'#5f97d6');pane([P(w,lean(0),hw),P(w,12.2,hw),P(w,12.2,0),P(w,9.5,0)],'#8f989c');
  for(let i=1;i<7;i++){const v=lean(0)+i*1.85,h=max(0,hw*(1-(v-lean(0))/(9.5-lean(0))));pane([P(w-.05,v-.06,h),P(w-.05,v+.06,h),P(w-.05,v+.06,hw),P(w-.05,v-.06,hw)],'#dfe5e6')}
  for(const u of [l*.36,l*.42]){const [x,z]=at(u,13);lathe(trimSet,x,z,[[.75,y],[.75,y+4.6],[.95,y+4.7],[.95,y+5.6],[.7,y+5.7]],8,['#e6e8e6'])}
  prism(trimSet,oblong(at,6,l-7,14,24),y,y+1.7,'#b9beba');skyWall(oblong(at,6,l-7,14,24),wall.base,y+1.7,name);
  // The glazing over the plaza: t metres from the south corner of the east wall, v out from it.
  const f=northWall(q[2],q[3]),k=northKit(hall),F=(t,v)=>f(t-f.l/2,v),a=2.7,b=f.l+.1,h=3.2;
  k.poly(F,[[a,-.45,y],[b,-.45,y],[b,-.45,y+h],[a,-.45,y+h]],'#a4c0c8');k.poly(F,[[a,-.45,y+h],[b,-.45,y+h],[b,-5,y+h+1.3],[a,-5,y+h+1.3]],'#b9cfd6');k.poly(F,[[a,-5,y+h+1.3],[b,-5,y+h+1.3],[b,-6.5,y],[a,-6.5,y]],'#9fb0b5');
  k.poly(F,[[a,-.45,y],[a,-.45,y+h],[a,-5,y+h+1.3],[a,-6.5,y]],'#dde6ea');k.poly(F,[[a,-.4,y],[7.2,-.4,y],[a,-.4,y+h]],'#e3ebee');
  for(let i=0;i<=16;i++){const t=lerp(a,b,i/16),low=max(0,h*(1-(t-a)/(7.2-a)));if(i)k.box(F,t-.035,t+.035,-.44,-.38,y+low,y+h,'#f0f4f3');k.poly(F,[[t-.035,-.44,y+h+.03],[t+.035,-.44,y+h+.03],[t+.035,-5,y+h+1.33],[t-.035,-5,y+h+1.33]],'#f0f4f3')}
  for(const c of [1.6,h])k.bar(F,a+(c===h?0:2.25),y+c,b,y+c,.09,-.37,'#f0f4f3');k.solid(k.area(F,a,b,-6,-.45),wall.base,y+h);
}
// The east side of 85 Waterman Street, after the photograph on the Institute's home page: tall sheets of glass in a storey of pale
// brick, glass doors under a folded glass canopy, and the plaza before them with its granite bench and planter.
function watermanEast(hall){
  const {trimSet,q,floor}=hall,k=northKit(hall),f=northWall(q[2],q[3]),F=(t,v)=>f(t-f.l/2,v),steel='#7d898c',dark='#4b5659',granite='#54575b',cap='#6d7176',head=floor-.38,ground=(t,v=.6)=>elevation(...F(t,v));
  // A sheet of glass set back in the wall: its frame, the glass, the side of the opening and its sill.
  const sheet=(G,t,low,w=1.42)=>{
    const v=.05,g=head-low;k.poly(G,[[t-w/2-.05,v,low-.05],[t+w/2+.05,v,low-.05],[t+w/2+.05,v,head+.05],[t-w/2-.05,v,head+.05]],dark);
    k.pane(G,t+.12,low+.06,w-.26,g-.1,'plate',{t:steel,c:dark,v:.08,fill:1});k.poly(G,[[t-w/2,.1,low],[t-w/2+.24,.1,low+.1],[t-w/2+.24,.1,head],[t-w/2,.1,head]],'#93a8a6');
    k.box(G,t-w/2-.03,t+w/2+.03,0,.13,low-.07,low+.02,'#d3d8d4');
  };
  for(let i=2;i<6;i++){const t=(i+.5)*f.l/6;sheet(F,t,ground(t)+.24)}
  const n=northWall(q[0],q[1]);for(let i=0;i<3;i++){const u=(i-1)*n.l/3;sheet(n,u,elevation(...n(u,.6))+1,1.42)}
  // The doors, metal panels up to the folds of the canopy, and the plaque beside them.
  const m=5.35,y=ground(m,.8),wide=1.15,Y=y+2.35,low=y+2.55,high=min(floor-.05,y+3.25);
  k.poly(F,[[m-wide-.12,.05,y-.2],[m+wide+.12,.05,y-.2],[m+wide+.12,.05,low],[m,.05,high-.05],[m-wide-.12,.05,low]],'#a9b2b2');
  for(const s of [-1,1]){k.pane(F,m+s*.53,y+.02,1.02,Y-y,'plate',{t:'#b4bdbc',c:dark,v:.09,fill:1});k.box(F,m+s*.1-.025,m+s*.1+.025,.12,.18,y+.45,y+1.95,'#e6eaea')}k.box(F,m-wide,m+wide,-.05,.75,y-.3,y+.03,'#c9c5bb');
  { // The way in for guides and visitors is here, not at the door above the street.
    const [x,z]=F(m,.1),[X,Z]=F(m,1.1);hall.porch={x,z,ux:Z-z,uz:x-X,nx:X-x,nz:Z-z,l:9,mid:0,y,floor:y+.03};
  }
  kept.push([...F(m,2.2),2.4]);k.sign(F,m+1.9,y+1.55,1.15,.2,300,52,letter('85 Waterman Street','#f2ead8','#4b2f27','Georgia,serif',30),.07);
  // The canopy is hinged along a zigzag on the wall and rises to a straight outer edge.
  const zig=[[m-2.9,high],[m-1.25,low],[m,high],[m+1.25,low],[m+2.9,high]],edge=[[m-2.9,high+.12],[m,high+.12],[m+2.9,high+.12]],glass=['#a9cfc4','#8dbbb0','#7eada3','#9bc6bb'],O=(i)=>[edge[i][0],1.55,edge[i][1]],W=i=>[zig[i][0],.06,zig[i][1]];
  [[W(0),W(1),O(0)],[W(1),O(1),O(0)],[W(1),W(2),O(1)],[W(2),W(3),O(1)],[W(3),O(2),O(1)],[W(3),W(4),O(2)]].forEach((p,i)=>k.poly(F,p,glass[i%4]));
  for(let i=0;i<2;i++)k.bar(F,edge[i][0],edge[i][1],edge[i+1][0],edge[i+1][1],.07,1.57,'#eef3f0');for(const s of [-1,1])k.box(F,m+s*1.25-.16,m+s*1.25+.16,0,.2,low-.06,low+.04,'#dfe3e0');
  // Before them: a long bench of dark granite, a strip of setts where the plaza ends, the planter, and gravel round the table and the tree.
  const block=(o,tall)=>{const g=min(...o.map(p=>elevation(...p))),t=max(...o.map(p=>elevation(...p)))+tall;prism(trimSet,o,g-.3,t-.07,granite);prism(trimSet,o,t-.07,t,cap);k.solid(o,g-.3,t).step=true},at=axes(0,0);
  block(oblong(at,136.95,137.55,-70.8,-64.6),.46);block([[130.35,-74.45],[130.35,-73.8],[137.4,-73.8],[137.4,-74.45]],.46);
  drape([137.6,-73.8,137.9,-73.8,137.9,-64.6,137.6,-64.6],'street','#77787a',.052);
  for(const [x,z,a,b] of [[134.9,-67.6,1.95,2.75],[133.7,-71.6,1,1.1]])drape(Array.from({length:18},(_,i)=>[x+cos(i*TAU/18)*a,z+sin(i*TAU/18)*b]).flat(),'street','#8f8f8b',.045);
  for(let z=-72.2;z<-53;z+=2.3)groundLine([130.6,z],[z<-57.6?137.6:132.2,z],.04,'#9c958a',.04);groundLine([133.2,-73.7],[133.2,-57.5],.04,'#9c958a',.04);
  kept.push([134.2,-61.5,3.2],[134.6,-67.2,3],[136,-71.6,1.2],[131.4,-72,1.2],[137.2,-67.7,1.6]);
  // Beds of low green between strips of granite, and the clipped hedges at the corner of the street.
  const beds=surface(chunkAt(134,-80),'door'),r=penRandom(85);
  drape([132.4,-86,137.4,-86,137.4,-74.4,132.4,-74.4],'street','#8a6248',.035);for(const z of [-78.6,-82.4])drape([132.3,z-.45,137.5,z-.45,137.5,z+.45,132.3,z+.45],'street','#a9a69e',.05);
  for(const [z0,z1,c] of [[-78,-74.9,'#5f8440'],[-81.8,-79.2,'#4f7a35'],[-85.4,-83,'#5f8440']])for(let z=z0+.35;z<z1;z+=1)for(const x of [133.2,134.5,135.8,136.8])if(trees.every(t=>hypot(x-t.x,z-t.z)>.8)&&[-75.9,-80.2,-85.3].every(q=>hypot(x-135.1,z-q)>.8))bush(beds,x+(r()-.5)*.3,z+(r()-.5)*.3,.62,.5+r()*.25,c,r,3);
  kept.push([134.8,-78,1.3],[134.8,-82.6,1.4]);
  for(const [a,b,c,d] of [[126.2,-88.7,137,-89],[137.1,-88.9,137.2,-84.4]])clippedHedge(trimSet,[a,b],[c,d],.8,.4);
  for(let x=101;x<113;x+=2)kept.push([x,-86.6,1.3]);
  for(let i=0;i<6;i++){const a=[lerp(100.6,119.4,i/6),-88.2],b=[lerp(100.6,119.4,(i+1)/6),-88.2];clippedHedge(trimSet,a,b,1,.4);const o=[[a[0],-88.6],[b[0],-88.6],[b[0],-87.8],[a[0],-87.8]];k.solid(o,min(...o.map(p=>elevation(...p)))-.3,max(...o.map(p=>elevation(...p)))+1)}
  // The steel rail of the ramp to the street door, and of its landing.
  for(let i=0;i<9;i++){
    const X=i=>lerp(100.6,117.1,i/9),a=X(i),b=X(i+1),z=-87.47,y=x=>max(elevation(x,-86.6),x>112.6?floor:-9),A=y(a),B=y(b),up=x=>x>112.4?.5:0;
    for(const h of [1,.55])if(h>.6||a<112)k.bar((u,v)=>[u,z-v],a,A+h,b,B+h,h>.6?.08:.04,0,steel);prism(trimSet,oblong(at,b-.03,b+.03,z-.03,z+.03),B+up(b)-.05,B+1,steel);
    if(a<112){const w=k.solid(oblong(at,a,b,z-.05,z+.05),min(A,B)-.3,max(A,B)+.95);w.step=true}
  }
}

// 94 Waterman Street, after the photographs of 2023: four bays with the door in the third, gables over the sides, and ten steps of
// brick with stone treads up from the pavement between yew hedges on a granite kerb. The storey below opens on the drive.
function watermanGables(hall){
  const {set,trimSet,floor,top,trim,color,wall,name,look,levels}=hall,k=northKit(hall),g={kind:'gable',keep:true,color:look.rc,slate:wallKinds.shingle,gable:color,gableKind:wallKinds.clap,over:.4,foot:wall.base,plan:hall.q,gableWin:{kind:'sash',trim,w:1.1,h:1.7,sill:.9,tone:0}};
  wingRoof(set,(u,v)=>[149.7+u,-131+v],[0,5.7,0,9.5],top,.5,{...g,kind:'hip',gableWin:null});
  wingRoof(set,(u,v)=>[150.45+u,-121.5+v],[0,10.9,0,11.4],top,.62,g);const ridge=top+5.7*.62;chimney(set,trimSet,154.2,-117.2,1,0,top,ridge+1.1,1.5,.9,'#a5533f');
  const F=northFace(157.43,-110.1,0,1),out=.85,v1=k.flight(F,-1.1,1.1,out,floor,{c:'#b3aea2',run:.3,rise:.185}),n=round((v1-out)/.3),r=(floor-max(...[-1.1,0,1.1].map(u=>elevation(...F(u,out+n*.3-.2)))))/(n+1);
  k.step(k.area(F,-1.1,1.1,-.1,out),k.lowest(k.area(F,-1.1,1.1,0,out)),floor,'#b3aea2');
  for(let i=0;i<=n;i++)k.poly(F,[[-1.08,out+i*.3+.012,floor-(i+1)*r],[1.08,out+i*.3+.012,floor-(i+1)*r],[1.08,out+i*.3+.012,floor-i*r-.06],[-1.08,out+i*.3+.012,floor-i*r-.06]],'#a4553f');
  k.poly(F,[[-.36,.14,floor+.18],[.36,.14,floor+.18],[.36,.14,floor+1.98],[-.36,.14,floor+1.98]],'#3a4a52');k.sign(F,1.75,floor+1.4,.5,.42,60,50,letter('94','#f2ead8','#4b2f27','Georgia,serif',30),.07);
  // The front rests on brick; the clapboards of the sides go down to the drive.
  const w=northWall(...wallsLike(hall,(l,nx,nz)=>nz>.9&&l>9).map(o=>[o.a,o.b])[0]);k.slab(w,-w.l/2,w.l/2,-.05,.07,k.lowest(k.area(w,-w.l/2,w.l/2,0,.1)),floor-.75,'#a4553f');
  const E=northWall(...wallsLike(hall,(l,nx,nz,a)=>nx>.9&&l>9&&a[0]>160).map(o=>[o.a,o.b])[0]),e=u=>elevation(...E(u,.6));
  for(const u of [.6,E.l/4])k.pane(E,u,e(u)+.75,1.05,1.15,'sash',{t:trim});
  const d=-E.l/2+2.6,y=e(d)+.05;k.box(E,d-1.15,d-.85,0,.14,y,y+2.35,trim);k.box(E,d+.85,d+1.15,0,.14,y,y+2.35,trim);k.box(E,d-1.25,d+1.25,0,.2,y+2.35,y+2.75,trim);k.box(E,d-1.4,d+1.4,0,.3,y+2.75,y+2.87,trim);
  k.door(E,d,y,{pair:true,leaf:'#b5404f',tall:2.05,v:.02});
  // The kerb of granite, the hedges and the name board on its posts.
  const kerb=(x,X)=>{const o=oblong(axes(0,0),x,X,-105.75,-105.4),h=min(...o.map(p=>elevation(...p))),H=max(...o.map(p=>elevation(...p)))+.34;prism(trimSet,o,h-.3,H,'#a7a39c');k.solid(o,h-.3,H).step=true};
  kerb(150.8,154);kerb(154,156.2);kerb(158.6,161.4);clippedHedge(trimSet,[150.9,-106.6],[155.9,-106.7],1.05,.5);clippedHedge(trimSet,[158.95,-107.4],[161.2,-107.4],.9,.6);
  kept.push([153.4,-107.6,2.6],[160.2,-108,1.7]);
  const S=northFace(153.6,-105.95,0,1),b=elevation(153.6,-106)+.05;for(const s of [-1,1])k.box(S,s*.98-.04,s*.98+.04,-.04,.04,b-.3,b+1.5,'#33302f');k.sign(S,0,b+1.36,2.1,.26,420,52,letter('94 | Waterman Street','#f2ead8','#5a3423','Georgia,serif',34),.06);k.sign(S,-.2,b+1.14,1.5,.12,300,26,letter('Ruth J. Simmons Center for the Study of Slavery and Justice','#3a2a22','#f4f1ea','Georgia,serif',15),.06);
}
// The east end of Lyman Hall: over the rough stone of the ground floor a porch with short columns is cut into the building, and
// green bays hang from the storey above it.
function lymanLoggia(hall){
  const {set,trimSet,floor,levels,color}=hall,k=northKit(hall),q=hall.q,i=q.findIndex(a=>abs(a[0]-134.6)<.2&&abs(a[1]+22.1)<.2),j=q.findIndex(a=>abs(a[0]-134.8)<.2&&abs(a[1]+35)<.2),n=q.length,f=northWall(q[(i+1)%n===j?i:j],q[(i+1)%n===j?j:i]),L=f.l,F=(t,v)=>f(t-L/2,v),stone='#d2c19d',green='#5e8070',y=floor+.86,Y=levels[1]-.3,deep=2.3;
  const back=(t0,t1,v,Q=F)=>hallWall(set,Q(t1,v),Q(t0,v),y,Y,'#8a4236',1,null);
  // The porch: its back wall, floor and ceiling, a pier of brick at the corner and columns between balustrades.
  back(0,L,-deep);for(const t of [3.4,6.6,9.8])k.pane(F,t,y+.5,1.2,2.2,'one',{t:stone,v:-deep+.06});
  k.poly(F,[[-.02,.02,y],[L,.02,y],[L,-deep,y],[-.02,-deep,y]],'#a99a83');k.poly(F,[[0,0,Y],[L,0,Y],[L,-deep,Y],[0,-deep,Y]],'#8d7156');
  k.slab(F,0,1.35,-1.2,0,y,Y,color);k.slab(F,L-.4,L,-deep,0,y,Y,color);k.poly(F,[[1.35,-1.2,y],[0,-1.2,y],[0,-1.2,Y],[1.35,-1.2,Y]],'#7d3c31');k.poly(F,[[0,0,y],[0,-1.2,y],[0,-1.2,Y],[0,0,Y]],color);
  k.box(F,-.02,L,-.3,.1,Y-.05,levels[1]+.1,stone);k.box(F,-.02,L,-.4,.12,y-.12,y+.04,stone);
  const cols=[2.95,4.95,6.95,8.95,10.95,L-.72];
  for(const t of cols){const [x,z]=F(t,-.2);k.box(F,t-.24,t+.24,-.44,.04,y,y+.95,stone);lathe(trimSet,x,z,[[.2,y+.95],[.17,y+1.1],[.16,Y-.6],[.2,Y-.5],[.31,Y-.12],[.31,Y]],8,[stone])}
  [1.35,...cols.map(t=>t+.24)].forEach((a,s)=>{const b=(cols[s]??0)-.24;if(b-a>.5)railings(trimSet,[F(a,-.2),F(b,-.2)],y+.04,.9,stone,.26,99)});
  // The side toward the walk is open too, as far as the tower.
  const [cx,cz]=F(0,0),S=northFace(cx,cz,0,1);k.poly(S,[[-1.35,0,y],[0,0,y],[0,0,Y],[-1.35,0,Y]],color);k.box(S,-3.6,0,-.3,.1,Y-.05,levels[1]+.1,stone);k.box(S,-3.6,0,-.4,.12,y-.12,y+.04,stone);railings(trimSet,[S(-3,-.2),S(-1.35,-.2)],y+.04,.9,stone,.26,99);
  k.poly(S,[[-3.8,.0,y],[-1.35,0,y],[-1.35,-2.4,y],[-3.8,-2.4,y]],'#a99a83');k.poly(S,[[-3.8,-1.9,y],[-1.35,-1.9,y],[-1.35,-1.9,Y],[-3.8,-1.9,Y]],'#8a4236');
  // The bays above.
  for(const [Q,t] of [[F,3.4],[F,9.2],[S,-1.35]]){
    const w=2.1,d=.6,a=levels[1]+.95,b=levels[2]-.55,p=[Q(t-w/2,0),Q(t-w/2+.45,d),Q(t+w/2-.45,d),Q(t+w/2,0)];
    for(let s=0;s<3;s++){const l=hypot(p[s+1][0]-p[s][0],p[s+1][1]-p[s][1]);hallWall(set,p[s+1],p[s],a,b,green,0,{kind:'one',trim:green,bay:l,count:1,w:l*.8,h:(b-a)*.78,sill:(b-a)*.12,floor:b-a,tone:0})}
    skyTint.set('#4d6a5d');roofFace(trimSet,p.map(([x,z])=>[x,b,z]),skyTint);skyTint.set('#8f4a3c');roofFace(trimSet,p.map(([x,z])=>[x,a,z]),skyTint);k.poly(Q,[[t-w/2,.02,a-.35],[t+w/2,.02,a-.35],[t+w/2-.4,d-.05,a],[t-w/2+.4,d-.05,a]],stone);
  }
  // The ground floor: a round window, a door and three windows under flat arches.
  const g=t=>elevation(...F(t,.7)),o=g(2)+1.9,disc=(r,v,c)=>k.poly(F,Array.from({length:12},(_,s)=>[2+sin(s*TAU/12)*r,v,o+cos(s*TAU/12)*r]),c);disc(.62,.06,stone);disc(.4,.09,northGlass);
  for(const t of [7.2,9.3,11.4])k.pane(F,t,g(t)+.55,1.15,2.1,'segment',{t:stone,v:.05});
  k.door(F,4.7,g(4.7)+.06,{leaf:'#2f2523',tall:2.15,v:.03,color:stone});
  // The granite post of the Ashamu Dance Studio.
  const [px,pz]=[138.9,-24.4],P=northFace(px,pz,1,0),h=elevation(px,pz);k.box(P,-.34,.34,-.17,.17,h-.4,h+4.3,'#b3b1ab');k.solid(k.area(P,-.34,.34,-.17,.17),h-.4,h+4.3);
  k.sign(P,0,h+2.35,.5,2.6,60,312,(c,W,H)=>{c.fillStyle='#b3b1ab';c.fillRect(0,0,W,H);c.fillStyle='#77756f';c.textAlign='center';c.font='34px Georgia,serif';[...'ASHAMU'].forEach((s,m)=>c.fillText(s,W/2,46+m*50))},.18);kept.push([px,pz,1.2]);
}
// Metcalf after the aerial photograph of October 2024: broad chimneys with five white arches across the ridge toward Thayer
// Street, square ones in pairs on the wing along the quad, a round window and a half-round louvre in the gables.
function metcalfStacks(hall){
  const {set,trimSet,top,trim,color,wings,name,wall}=hall,k=northKit(hall),brick='#96493a',cap='#8f9694',ridge=wings[0].y+wings[0].rise,X=213.55;
  const deck=[[X-1.9,-60.4],[X+1.9,-60.4],[X+1.9,-8],[X-1.9,-8]];prism(trimSet,deck,ridge-1.35,ridge+.12,'#e3e6e6');
  for(const [z,d] of [[-7.62,.5],[-24.6,.55],[-38,.55],[-60.8,.55]]){
    const q=oblong(axes(X,z),-2.5,2.5,-d,d),H=ridge+2.75;eachEdge(q,(a,b)=>hallWall(set,a,b,ridge-2.2,H,brick,1));prism(trimSet,oblong(axes(X,z),-2.62,2.62,-d-.12,d+.12),H,H+.2,cap);partWall(q,wall.base,H,name);
    for(const s of [-1,1]){const at=(u,v)=>[X+u,z+s*(d+v)];for(let i=-2;i<=2;i++)archPanel(trimSet,at,i*.92,.03,abs(i)===2?.25:.17,ridge+(abs(i)===2?.55:1),H-.4,'#e8e6e0')}
  }
  // A skylight between the middle two, behind balustrades.
  for(const s of [-1,1])railings(trimSet,[[X+s*1.85,-37.3],[X+s*1.85,-25.3]],ridge+.12,.85,trim);
  k.poly((u,v)=>[X+u,-31.3+v],[[-1.3,-4.5,ridge+.2],[-1.3,4.5,ridge+.2],[0,3.4,ridge+1.2],[0,-3.4,ridge+1.2]],'#9cc3c6');k.poly((u,v)=>[X+u,-31.3+v],[[1.3,-4.5,ridge+.2],[1.3,4.5,ridge+.2],[0,3.4,ridge+1.2],[0,-3.4,ridge+1.2]],'#b4d3d3');
  const w=wings[2],Y=w.y+w.rise;for(const x of [161.15,197.6])for(const s of [-1,1]){const [,z]=w.at((w.u0+w.u1)/2,w.mid+s*2);chimney(set,trimSet,x,z,1,0,Y-2.2,Y+1.9,1.25,1.25,brick,cap)}
  // The gables: louvres to the west, and to the south a round window under the chimney.
  const W=northFace(160.47,-30.8,-1,0),pts=(r,v,y,c,half)=>Array.from({length:half?9:14},(_,i)=>{const a=half?i*PI/8:i*TAU/14;return [cos(a)*r,v,y+sin(a)*r]});
  k.poly(W,pts(1.05,.05,top+1.5,0,true),trim);for(let i=0;i<4;i++)k.box(W,-.95+i*.13,.95-i*.13,.04,.09,top+1.62+i*.22,top+1.67+i*.22,'#9aa3a6');
  const S=northFace(X,-7.05,0,1);k.poly(S,pts(.72,.05,top+2.6),'#eceae3');k.slab(S,-2.5,2.5,-.3,.03,ridge-2.6,ridge+.1,brick);
  metcalfCourt(hall,k);metcalfQuadDoor(hall,k);
}
// The door on Simmons Quad, photographed in October 2024: navy leaves under five small panes, deep in a flat white frame with a
// lantern over it, on a landing of granite with iron rails (see terraceList). Near the corner lies a dark strip of window.
function metcalfQuadDoor(hall,k){
  const {set,trimSet,trim,levels,color,floor}=hall,x=180.3,f=northFace(x,-23.3,0,1),y=-6.25,navy='#27324b',shade='#dedbd4',iron='#232427';
  hallWall(set,f(1.5,.05),f(-1.5,.05),floor+.1,levels[1]-.2,color,1,null);
  for(const s of [-1,1]){k.box(f,s*1.17-.17,s*1.17+.17,0,.2,y,y+3.12,trim);k.box(f,s*.93-.07,s*.93+.07,0,.13,y,y+2.96,shade);for(const [a,b] of [[.15,1.45],[1.6,2.1],[2.25,2.8]])k.box(f,s*.93-.035,s*.93+.035,.12,.14,y+a,y+b,'#c5c2bb')}
  k.box(f,-1.34,1.34,0,.2,y+2.96,y+3.26,trim);k.box(f,-1.44,1.44,0,.3,y+3.26,y+3.38,trim);
  k.box(f,-.86,.86,0,.07,y,y+2.3,navy);k.box(f,-.86,.86,0,.1,y+2.3,y+2.42,trim);k.poly(f,[[-.86,.06,y+2.42],[.86,.06,y+2.42],[.86,.06,y+2.96],[-.86,.06,y+2.96]],northGlass);
  for(let i=0;i<=5;i++)k.box(f,-.86+i*.344-.025,-.86+i*.344+.025,.05,.09,y+2.42,y+2.96,trim);
  for(const s of [-1,1]){for(const [a,b] of [[.2,.95],[1.1,1.5],[1.65,2.15]])k.box(f,s*.43-.27,s*.43+.27,.06,.085,y+a,y+b,'#1c2538');k.box(f,s*.09-.02,s*.09+.02,.09,.14,y+.75,y+1.75,'#0f1115')}k.box(f,-.012,.012,.06,.08,y,y+2.3,'#141a28');
  // The lantern on its bracket.
  k.box(f,-.025,.025,0,.6,y+4.12,y+4.17,iron);k.box(f,-.06,.06,.02,.06,y+3.6,y+4.3,iron);const [lx,lz]=f(0,.55);lathe(trimSet,lx,lz,[[.11,y+3.42],[.19,y+3.84]],4,['#e6d9ae']);lathe(trimSet,lx,lz,[[.25,y+3.84],[.05,y+4.1],[0,y+4.12]],4,[iron]);prism(trimSet,ringOf(lx,lz,.13,4),y+3.38,y+3.42,iron);
  // Rails round the landing and down the steps, which start 2.4 m out.
  const g=2.38,n=elevation(x,-17.9),foot=v=>v<=g?y:max(n,elevation(x,-23.3+v));
  const rail=(u,v,U,V)=>{const p=[f(u,v),f(U,V)],l=hypot(U-u,V-v),m=max(1,round(l/.16)),a=foot(v),b=foot(V),P=(t,h)=>[lerp(p[0][0],p[1][0],t),lerp(a,b,t)+h,lerp(p[0][1],p[1][1],t)],w=abs(U-u)>abs(V-v)?[0,.025]:[.025,0],up=([X,Y,Z],s)=>[X+w[0]*s,Y,Z+w[1]*s];
    skyTint.set(iron);for(const s of [-1,1])roofFace(trimSet,[up(P(0,.92),s),up(P(1,.92),s),up(P(1,.98),s),up(P(0,.98),s)],skyTint);roofFace(trimSet,[up(P(0,.98),-1),up(P(1,.98),-1),up(P(1,.98),1),up(P(0,.98),1)],skyTint);
    const fine=trimSet.trim??trimSet;for(let i=0;i<=m;i++){const [X,Y,Z]=P(i/m,0),e=i%m?.011:.03,q=abs(U-u)>abs(V-v)?[[X-e,Z],[X+e,Z]]:[[X,Z-e],[X,Z+e]];roofFace(fine,[[q[0][0],Y,q[0][1]],[q[1][0],Y,q[1][1]],[q[1][0],Y+.93,q[1][1]],[q[0][0],Y+.93,q[0][1]]],skyTint)}
    const d=w[0]?[[-.06,0],[.06,0]]:[[0,-.06],[0,.06]],o=[f(u+d[0][0],v+d[0][1]),f(u+d[1][0],v+d[1][1]),f(U+d[1][0],V+d[1][1]),f(U+d[0][0],V+d[0][1])];k.solid(o,min(a,b)-.3,max(a,b)+.95)};
  rail(1.95,.05,1.95,g);rail(1.44,g,1.95,g);rail(-1.65,1.7,-1.65,g);rail(-1.65,g,-1.34,g);const end=max(...stairs.filter(s=>s.l<x&&s.r>x&&s.n<-20&&s.s>-19).map(s=>s.s))+23.3;
  for(const u of [-1.34,1.44]){rail(u,g,u,end-.1);const [X,Z]=f(u+(u<0?-.12:.12),end-.12);lathe(trimSet,X,Z,[[.3,n-.3],[.3,n+.14],[0,n+.15]],8,['#b7b1a4'])}
  hall.porch={x,z:-23.3,ux:-1,uz:0,nx:0,nz:1,l:39.8,mid:0,y,floor:y};kept.push([x,-21.8,2.2],[x,-18.6,2]);
  // Glass by the corner, at the height of the windows beside it.
  const e=northFace(203.1,-24.65,0,1);k.box(e,-2.7,2.7,0,.05,floor+.55,floor+2.6,'#5b4640');k.pane(e,0,floor+.7,5.2,1.35,'ribbon',{t:'#4a3d3a',c:'#4a3d3a',v:.08,fill:1});
}
// The courtyard: a glass front under the corner, a pale walk to it, benches of wood on granite, birches in low green and a planter.
function metcalfCourt(hall,k){
  const {trimSet,levels,trim}=hall,f=northWall([200.3,-37.5],[206.3,-37.5]),y=elevation(203,-38.6),H=min(levels[1]-.6,y+3.1),steel='#c3c9c8';
  k.poly(f,[[-2.75,.05,y-.2],[2.75,.05,y-.2],[2.75,.05,H],[-2.75,.05,H]],'#5a5650');k.pane(f,0,y+.04,5.3,H-y-.14,'curtain',{t:steel,c:'#5a5650',v:.08,fill:1});k.box(f,-2.8,2.8,-.02,.16,H-.05,H+.1,steel);
  for(const s of [-1,1])k.box(f,s*2.75-.06,s*2.75+.06,-.02,.16,y-.2,H,steel);for(const u of [-.55,.55])k.box(f,u-.03,u+.03,.06,.14,y,H,'#8d9493');k.box(f,-1.3,1.3,-.05,.9,y-.3,y+.03,'#cfccc5');kept.push([203.2,-40,2.6],[203,-45,2.4],[203,-50,2.4],[203,-55,2.2],[193,-49.2,2.6],[198,-49.2,2.4],[188.4,-49.2,2.4]);
  const at=axes(0,0),beds=surface(chunkAt(194,-44),'door'),r=penRandom(190);
  drape([187.4,-46.6,200.2,-46.6,200.2,-38.9,187.4,-38.9],'street','#5f7347',.04);drape([187,-54.6,200.2,-54.6,200.2,-52.1,187,-52.1],'street','#7b4a3c',.04);
  for(let i=0;i<26;i++)tussock(beds,188+r()*11.6,-46+r()*6.6,.45+r()*.2,'#6f8a52',r);for(let i=0;i<14;i++)bush(beds,187.8+i*.92,-53.4+(r()-.5)*1.2,.5,.4+r()*.2,['#7d3f3a','#5f7f45'][i%3?0:1],r,3);
  // The planter's walls are of pale concrete.
  for(const o of [oblong(at,186.7,200.5,-52.1,-51.75),oblong(at,200.15,200.5,-54.9,-52.1),oblong(at,186.7,200.5,-55.2,-54.85)]){const g=min(...o.map(p=>elevation(...p))),t=max(...o.map(p=>elevation(...p)))+.42;prism(trimSet,o,g-.3,t,'#d6d1c8');k.solid(o,g-.3,t).step=true}
  const seat=(x,z,l,turn)=>{const Q=turn?(u,v)=>[x+v,z+u]:(u,v)=>[x+u,z+v],o=oblong(Q,-l/2,l/2,-.26,.26),g=min(...o.map(p=>elevation(...p)));for(const s of [-1,1])prism(trimSet,oblong(Q,s*(l/2-.35)-.14,s*(l/2-.35)+.14,-.24,.24),g-.2,g+.4,'#a9a69f');prism(trimSet,o,g+.4,g+.5,'#8c6f56');k.solid(o,g-.2,g+.5).step=true};
  for(const [x,z,l,t] of [[200.6,-43.4,2.2,1],[205.5,-46.2,2.2,1],[195.8,-47.2,3.2],[190.6,-47.2,3.2],[193.2,-51.3,3]])seat(x,z,l,t);
  for(const [x,z,s] of [[198.7,-44.2,.46],[196,-41.6,.49],[192.4,-44.6,.46],[189.6,-41.4,.47]]){trees.push({x,z,r:s*4});block(x,z,s*.62,s*.62,6*s).trunk=true;forest.push({x,z,size:s,color:2,kind:2,turn:r()*TAU,tint:1})}
}

// Peter Green House: green boards with yellow trim, an arcaded porch the length of the Angell Street side with wooden stairs,
// an entrance porch under a bay on Brown Street, a low room beside the porch and a round one with a tent roof at the corner.
function peterGreenHouse(hall){
  const {set,trimSet,floor,top,reach,trim}=hall,k=northKit(hall),h=3,metal='#6f7a78',wood='#c2a45e';
  const south=northFace(43.5,-197.65,0,1),s=11.4/5;k.loggia(south,{u0:-5.7,u1:5.7,d:2.3,n:5,y:floor,h,deck:'#8d8668',base:'#39463f',open:[1],twin:.2,r:.1});
  k.flight(south,-5.7+s+.2,-5.7+2*s-.2,2.36,floor,{c:wood,rail:trim});k.door(south,-5.7+1.5*s,floor,{leaf:'#3b2d22',tall:2.3});
  bayWindow(hall,{side:()=>south,u:.6,w:4.4,d:1.5,from:1,n:1,kind:'box',win:'two',extra:0});
  const west=northFace(36.52,-208.5,-1,0);k.loggia(west,{u0:-1.75,u1:1.75,d:1.9,n:1,y:floor,h:2.95,deck:'#8d8668',base:'#8a6257',open:[0],arch:.55,twin:.18,r:.1});
  k.flight(west,-1.2,1.2,1.96,floor,{c:'#9a7164',cheek:'#8a6257'});hall.porch=k.door(west,0,floor,{pair:true,leaf:'#3b2d22',tall:2.3});
  bayWindow(hall,{side:()=>west,w:3.5,d:1.3,from:1,n:1,kind:'cant',win:'one'});
  // The two rooms at the east end, a storey high, where the ground is lower.
  const east={...hall,wall:{base:hall.wall.base-1.2}};lowWing(east,{q:[[49.45,-197.8],[55.1,-197.8],[57.9,-197.8],[57.9,-195.7],[49.45,-195.5]],h:3.2,win:'two',bay:2.6,rc:'#7d7a74'});railings(trimSet,[[49.6,-197.4],[49.6,-195.7],[57.7,-195.9],[57.7,-197.4]],floor+3.36,.7,trim,.34);
  const tent=[[54.9,-205.2],[57.7,-205.2],[57.8,-202.6],[58.9,-201.8],[59.5,-200.6],[59.4,-199.3],[57.8,-197.7],[54.9,-197.7]];lowWing(east,{q:tent,h:3.4,win:'one',bay:1.9,cone:1.9,rc:metal});moulding(trimSet,tent,floor+3.05,floor+3.3,.34,trim);
  // White lines up the corners of the slates, and a three-part window over the bay on Brown Street.
  hall.q.forEach((a,i)=>{const b=hall.crown[i];if(!b||hypot(a[0]-b[0],a[1]-b[1])<.6)return;const ux=(b[1]-a[1])*.12,uz=(a[0]-b[0])*.12;skyTint.set('#d6cda6');roofFace(trimSet,[[a[0]-ux,top+.36,a[1]-uz],[a[0]+ux,top+.36,a[1]+uz],[b[0]+ux,reach+.06,b[1]+uz],[b[0]-ux,reach+.06,b[1]-uz]],skyTint)});
  const [x,z]=west(0,.1);dormer(set,trimSet,x,z,-1,0,top+.36,{w:3,h:1.9,back:1.6,kind:'arch',wall:trim,roof:hall.look.rc,win:'palladian',trim});
}

// Machado House of 1912: dark brick under slate, with a stone gable, French windows behind little curved balconies and, on
// the court to the north, a porch with a copper barrel roof on two stone columns.
const northMachado=({nz,l})=>nz<-.7&&l>20?{win:['none','tudor']}:null;
function machadoHouse(hall){
  const {set,trimSet,floor,top,color,wall,look}=hall,k=northKit(hall),stone='#c9b994',copper='#9dbfae',f=northFace(-72.85,-452.95,0,-1),h=2.5,r=1.65,d=2.2;
  const base=k.area(f,-1.95,1.95,-.05,d+.15),low=k.lowest(base);prism(trimSet,base,low,floor-.14,'#a8a49b');k.step(base,floor-.14,floor,'#c3bfb5');k.flight(f,-1.7,1.7,d+.15,floor,{c:'#b7b3a9'});
  columns(trimSet,[f(-1.6,d-.25),f(1.6,d-.25)],floor,floor+h,.2,stone);for(const s of [-1,1]){k.solid(k.area(f,s*1.6-.24,s*1.6+.24,d-.5,d),floor-.5,floor+h);k.box(f,s*1.72-.2,s*1.72+.2,0,.2,floor,floor+h,stone);k.box(f,s*1.72-.3,s*1.72+.3,-.05,d+.05,floor+h,floor+h+.42,stone);const [x,z]=f(s*2,.2);taper(trimSet,ringOf(x,z,.2,4,PI/4),floor+h+.4,floor+h+1.7,.1,stone)}
  const y=floor+h+.42,arc=(R,t)=>[-R*cos(t),y+R*.8*sin(t)],n=9;
  for(let i=0;i<n;i++){const t=i*PI/n,T=(i+1)*PI/n,[a,b]=arc(r+.32,t),[c,e]=arc(r+.32,T),[A,B]=arc(r-.22,t),[C,E]=arc(r-.22,T);k.poly(f,[[a,d+.12,b],[c,d+.12,e],[c,-.05,e],[a,-.05,b]],copper);k.poly(f,[[A,d+.1,B],[C,d+.1,E],[C,-.05,E],[A,-.05,B]],'#a99a78');k.poly(f,[[A,d+.12,B],[a,d+.12,b],[c,d+.12,e],[C,d+.12,E]],stone);k.poly(f,[[0,.06,y-.1],[A,.06,B],[C,.06,E]],stone)}
  k.over(k.area(f,-1.95,1.95,-.05,d+.1),y-.1,y+1.4);k.box(f,-1.5,1.5,0,.05,floor,y,stone);k.door(f,0,floor,{v:.06,leaf:'#3a2a22',color:stone,tall:2.2});
  // The gable beside it, with stone along its slopes and a slit of a window.
  const g=northFace(-64.9,-455.35,0,-1),half=5.8,rise=half*1.05;wingRoof(set,(u,v)=>g(v,-u),[-.12,8,-half,half],top,1.05,{kind:'gable',keep:true,color:look.rc,gable:color,over:.05,foot:wall.base-2,gableWin:null});k.coping(g,half,top,rise,.42,.2,stone);k.pane(g,0,top+1.7,.8,1.7,'slit',{t:stone,v:.16});
  for(const s of [-1,1])k.box(g,s*half-.35,s*half+.35,-.1,.35,top-.7,top+.35,stone);
  // French windows along the garden rooms, each with a balcony of iron.
  const w=northFace(-101.4,-457.8,0,-1),out=.3;for(const u of [-17,-12.5,-8,-3.5,1,5.5,10,14.5]){
    k.pane(w,u,floor+.05,2,3.05,'doors',{t:'#e3d8b8',v:out-.18});k.box(w,u-1.3,u+1.3,out-.25,out-.13,floor+3.12,floor+3.4,'#7a392f');kept.push([...w(u,.8),1.3]);
    const line=Array.from({length:6},(_,i)=>w(u-1.25*cos(i*PI/5),out-.15+.55*sin(i*PI/5)));for(let i=0;i<5;i++){prism(trimSet,[line[i],line[i+1],w(u,0)],floor-.12,floor,'#8d8a82');for(const y of [floor+.08,floor+.95])wallPanel(trimSet,line[i],line[i+1],y,y+.06,northIron,0);for(const t of [.1,.5]){const m=e=>[lerp(line[i][0],line[i+1][0],e),lerp(line[i][1],line[i+1][1],e)];wallPanel(trimSet,m(t),m(t+.08),floor,floor+.96,northIron,0)}}
  }
  // The brick court, as far as the drive in the east.
  drape([-79,-463.6,-46,-463.6,-46,-459.2,-70.4,-458.6,-70.4,-455.6,-75.3,-455.6,-79,-459.5],'street','#a2705e',.03);for(let x=-78;x<-46;x+=4)kept.push([x,-461.3,2.4]);kept.push([-74,-457.9,2.4]);
}

// The Urban Environmental Lab: boards below, dark beams on yellow plaster above,
// two gables with clipped tops to the garden and slatted air shafts on the ridge.
function environmentalLab(hall){
  halfTimber(hall,'#3f4d3f');const {set,top,levels,look,wall}=hall,k=northKit(hall),wood='#3f4d3f',plaster='#dcc07f';
  for(const [x,z,w,pitch] of [[98.6,-147.75,6.4,.95],[108.9,-144.5,7.2,.95]]){
    const f=northFace(x,z,0,1),half=w/2,rise=half*pitch,cut=half*.42,flat=top+rise*(1-.42);
    wingRoof(set,(u,v)=>f(v,-u),[-.12,6,-half,half],top,pitch,{kind:'jerkin',keep:true,color:look.rc,slate:wallKinds.shingle,gable:plaster,gableKind:0,over:.45,foot:wall.base-2,gableWin:null});
    for(const s of [-1,1]){k.bar(f,s*(half+.4),top-.4*pitch,s*cut,flat,.24,.5,wood);for(const u of [.28,.62])if(half*(1-u)*pitch>.4)k.bar(f,s*half*u,top,s*half*u,min(flat,top+half*(1-u)*pitch),.15,.17,wood)}
    k.bar(f,-half,top+.1,half,top+.1,.24,.18,wood);k.bar(f,-cut-.3,flat-.08,cut+.3,flat-.08,.2,.18,wood);k.pane(f,0,top+.3,1.4,1.35,'pair',{t:wood,v:.18});
  }
  // The strip of shingles over the ground floor of the east gable.
  const f=northFace(108.9,-144.5,0,1),y=levels[1];k.slope(f,[[-4.1,1,y-.35],[4.1,1,y-.35],[3.8,.02,y+.6],[-3.8,.02,y+.6]],look.rc,wallKinds.shingle);k.poly(f,[[-4.1,1,y-.38],[4.1,1,y-.38],[4.1,0,y-.38],[-4.1,0,y-.38]],wood);
}

// Grimshaw-Gudewicz: the corner tower ends in a spire of green steel and glass; at the foot of the walls to the east and
// south, brick piers carry a concrete beam before a shaded passage and green doors.
const northGrimshaw=({nz,l})=>l<9?{win:['none','one','one','one','one','none'],count:1}:nz>.7&&l>20||l>25?{win:['none','none','ribbon','ribbon','ribbon','open']}:{win:['none','punched','ribbon','ribbon','ribbon','open']};
function grimshawSpire(hall){
  const {set,trimSet,reach,color,wall,name,q,levels}=hall,k=northKit(hall),green='#3f6a5b',concrete='#cfc4b3';
  // A steep roof of green steel over the wing by the spire, with a row of pale stacks along its flat top.
  const roof=oblong(axes(0,0),114.4,127.2,-279,-248.6);mansard(set,roof,reach+.15,3.7,'#4a8c77',wallKinds.seam,3.6,'#8b9a94');prism(trimSet,widen(roof,.12),reach-.1,reach+.35,'#3f7a68');skyWall(roof,wall.base,reach+3.8,name);
  for(let i=0;i<9;i++)prism(trimSet,oblong(axes(120.8,-270+i*2),-.9,.9,-.62,.62),reach+3.8,reach+6,i%2?'#d9d3c4':'#c9c2b2');

  const x=127.5,z=-248.4,ring=r=>ringOf(x,z,r,8,PI/8),y=reach+3.4,tip=y+10.5;
  eachEdge(ring(2.9),(a,b)=>{hallWall(set,a,b,reach-1.5,y,color,1);const f=northWall(a,b);k.poly(f,[[-.55,.06,y-1.3],[0,.06,y-1.95],[.55,.06,y-1.3],[0,.06,y-.65]],concrete)});
  for(const [ux,uz] of [[1,-1],[-1,1]]){const [a,b]=[x+ux*2.5,z+uz*2.5];eachEdge(oblong(axes(a,b),-.55,.55,-.55,.55),(p,q)=>hallWall(set,p,q,reach-1.5,y+.7,color,1));prism(trimSet,oblong(axes(a,b),-.6,.6,-.6,.6),y+.7,y+.9,concrete)}
  const o=ring(2.6),m=ring(2);o.forEach((a,i)=>{const j=(i+1)%8,b=o[j],c=m[i],d=m[j],glass=(pts,t)=>{skyTint.set(t);roofFace(trimSet,pts,skyTint)};
    glass([[a[0],y,a[1]],[b[0],y,b[1]],[d[0],y+2.4,d[1]],[c[0],y+2.4,c[1]]],i%2?'#8fb3ad':'#7ea49e');glass([[c[0],y+2.4,c[1]],[d[0],y+2.4,d[1]],[x,tip,z]],i%2?'#a3c4bc':'#8fb3ad');
    const rib=(p,h,P,H)=>{const e=.13,t=[(p[1]-z),-(p[0]-x)],l=hypot(...t),s=[t[0]/l*e,t[1]/l*e],w=1.03;glass([[x+(p[0]-x)*w-s[0],h,z+(p[1]-z)*w-s[1]],[x+(p[0]-x)*w+s[0],h,z+(p[1]-z)*w+s[1]],[x+(P[0]-x)*w+s[0],H,z+(P[1]-z)*w+s[1]],[x+(P[0]-x)*w-s[0],H,z+(P[1]-z)*w-s[1]]],green)};
    rib(a,y,c,y+2.4);rib(c,y+2.4,[x+(c[0]-x)*.03,z+(c[1]-z)*.03],tip);for(const [p,q,h] of [[a,b,y+.1],[c,d,y+2.4],[[lerp(c[0],x,.42),lerp(c[1],z,.42)],[lerp(d[0],x,.42),lerp(d[1],z,.42)],lerp(y+2.4,tip,.42)]])wallPanel(trimSet,p,q,h-.11,h+.11,green,.06)});
  lathe(trimSet,x,z,[[.12,tip-.5],[.04,tip+1.2],[0,tip+1.3]],5,[green]);skyWall(ring(2.9),wall.base,y+.7,name);skyWall(ring(1.7),wall.base,y+4.5,name);skyWall(ring(1.1),wall.base,tip-3.5,name);
  // The foot of the long walls.
  for(const i of [4,10]){const f=northWall(q[i-1],q[i]),n=round(f.l/4.2),s=f.l/n;if(i===10||f.l>20)for(let j=0;j<n;j++){
    const u=-f.l/2+(j+.5)*s,g=elevation(...f(u,.3)),lid=levels[1]-.75;k.box(f,u-s/2+.45,u+s/2-.45,-.02,.05,g-.1,lid,i===10&&j%2?green:'#2d2a2b');k.slab(f,u-s/2-.45,u-s/2+.45,0,.3,g-.4,lid+.02,color);
    if(i===10&&j%2)for(let y=g+.5;y<lid;y+=.55)k.box(f,u-s/2+.5,u+s/2-.5,0,.08,y,y+.05,'#315548');
  }k.box(f,-f.l/2,f.l/2,0,.34,levels[1]-.75,levels[1]-.05,concrete)}
}

// The Hemisphere Building on Angell Street: a middle bay between brick piers, with a great window under a lettered stone arch
// and the year 1989 in the gable.
function hemisphereFront(hall){
  const {set,trimSet,top,floor,levels,color}=hall,k=northKit(hall),f=northWall(hall.q[3],hall.q[0]),stone='#d5c8ae',half=3.5,out=.4,gable=top+1,rise=1.9,low=k.lowest(k.area(f,-half,half,0,out));
  for(const [a,b] of [[f(half,out),f(-half,out)],[f(half,0),f(half,out)],[f(-half,out),f(-half,0)]])hallWall(set,a,b,low,gable,color,1);
  k.solid(k.area(f,-half-.2,half+.2,0,out+.2),low,top);
  for(const s of [-1,1]){const [a,b]=s<0?[-half-.15,-half+.85]:[half-.85,half+.15];k.box(f,a,b,out-.1,out+.22,low,levels[1]-.55,stone);k.slab(f,a,b,out-.1,out+.22,levels[1],gable-.5,'#8f3f2b');for(const y of [levels[1]+1.4,levels[1]+2.9,levels[2]+.4,levels[2]+2.6])k.box(f,a-.05,b+.05,out-.1,out+.28,y,y+.2,stone)}
  k.box(f,-2.6,2.6,out,out+.06,floor-.4,levels[1]-.6,'#33383b');for(const u of [-1.75,0,1.75])k.pane(f,u,floor-.05,1.65,2.9,u?'one':'doors',{t:'#23272a',v:out+.1});
  k.box(f,-half-.2,half+.2,0,out+.3,levels[1]-.6,levels[1]+.35,stone);k.box(f,-half-.3,half+.3,0,out+.42,levels[1]+.25,levels[1]+.42,stone);
  // The great window, its arch and the letters round it are one picture.
  // On Fones Alley: three storeys of a broad and a small window, the wall darker below, and an open garage.
  const back=wallsLike(hall,(l,nx,nz)=>nz>.7)[0],bl=back.l,win=(u,U,y,Y,n)=>wallPatch(hall,back.at,bl-U,bl-u,y,Y,{win:'plate',n,w:(U-u)/n,h:Y-y,c:'#8d8587',wall:'plain',t:'#33383b',v:.04});
  wallPatch(hall,back.at,.05,bl-.05,lowestAt(hall.q)-.2,top-6.7,{c:'#988d8f',wall:'plain',v:.02});
  win(.6,1.7,top-2.7,top-.8,1);win(3.4,4.5,top-2.7,top-.8,1);win(5.6,6.7,top-1.9,top-.9,1);win(.7,4.6,top-6,top-4.2,3);win(5.7,6.8,top-5.3,top-4.3,1);win(.7,4.6,top-9.1,top-7.5,3);win(5.7,6.8,top-8.7,top-7.7,1);
  wallPatch(hall,back.at,bl-5.9,bl-.5,lowestAt(hall.q)-.1,top-10.3,{c:'#2b2a2c',wall:'plain',v:.05});
  k.sign(f,0,levels[1]+1.95,5.3,3.05,530,305,(c,w,h)=>{
    const x=w/2,y=176;c.fillStyle='#7d4134';c.fillRect(0,0,w,h);c.fillStyle=stone;c.fillRect(0,y-34,w,58);c.beginPath();c.arc(x,y,164,PI,TAU);c.fill();
    c.fillStyle='#2f3437';c.fillRect(10,y+24,w-20,h);c.beginPath();c.arc(x,y,106,PI,TAU);c.rect(x-106,y-1,212,h);c.fill();
    c.fillStyle='#4d6a80';c.fillRect(20,y+34,w-40,h);c.beginPath();c.arc(x,y,96,PI,TAU);c.rect(x-96,y-1,192,h);c.fill();c.fillStyle='#e0a85a';c.fillRect(x-70,y+40,60,18);c.fillRect(x+30,y+20,40,14);
    c.fillStyle=stone;for(const s of [-1,1])c.fillRect(x+s*103-9,y-10,18,h);c.fillStyle='#2f3437';for(const u of [-32,32])c.fillRect(x+u-3,y-100,6,h);
    c.fillStyle='#5a4d3a';c.font='bold 30px Georgia,serif';c.textAlign='center';const text='HEMISPHERE BUILDING';[...text].forEach((s,i)=>{const a=(i-(text.length-1)/2)*.145;c.save();c.translate(x+sin(a)*122,y-cos(a)*122);c.rotate(a);c.fillText(s,0,0);c.restore()});
  },out+.09);
  for(const u of [-1.7,0,1.7])k.pane(f,u,levels[2]+.7,1.3,1.9,'one',{t:'#4b4f50',v:out+.06});
  // The heavy cornice, the low gable and its round stone.
  k.box(f,-half-.35,half+.35,0,out+.5,gable-.55,gable-.1,stone);k.box(f,-half-.5,half+.5,0,out+.7,gable-.1,gable+.12,stone);const g=gable+.12;
  k.slope(f,[[-half,out+.1,g],[half,out+.1,g],[half,out+.1,g+.6],[0,out+.1,g+rise],[-half,out+.1,g+.6]],color,1);k.poly(f,[[half,-.5,g],[-half,-.5,g],[-half,-.5,g+.6],[0,-.5,g+rise],[half,-.5,g+.6]],color);
  for(const s of [-1,1]){k.poly(f,[[s*(half+.2),out+.25,g+.52],[s*(half+.2),-.6,g+.52],[0,-.6,g+rise+.05],[0,out+.25,g+rise+.05]],stone);k.bar(f,s*(half+.2),g+.5,0,g+rise,.26,out+.26,stone);k.poly(f,[[s*half,-.5,g],[s*half,out+.1,g],[s*half,out+.1,g+.6],[s*half,-.5,g+.6]],color)}
  const disc=(r,v,c)=>k.poly(f,Array.from({length:14},(_,i)=>[r*cos(i*TAU/14),v,g+.85+r*sin(i*TAU/14)]),c);disc(.82,out+.13,'#a9b0ad');disc(.7,out+.16,stone);k.sign(f,0,g+.85,1,.4,100,40,letter('1989','#5a4d3a',stone,'Georgia,serif',34),out+.18);
  for(const s of [-1,1])wallLantern({trimSet,spot:{x:f(0,out+.2)[0],z:f(0,out+.2)[1],ux:f(1)[0]-f(0)[0],uz:f(1)[1]-f(0)[1],nx:f(0,1)[0]-f(0)[0],nz:f(0,1)[1]-f(0)[1],l:9,mid:0},floor},s*3,2);
}

// Norwood House, 82 Waterman Street: three windows wide, the door to the right under a metal hood, brownstone stairs down the
// bank to the street and a side porch over lattice.
function norwoodHouse(hall){
  const {floor,trim}=hall,k=northKit(hall),f=northFace(87.2,-109.0,0,1),u=2.54,brown='#7d4a3c',metal='#7b8791',y=floor+2.95;
  k.step(k.area(f,u-1.15,u+1.15,-.1,1.15),k.lowest(k.area(f,u-1.15,u+1.15,0,1.15)),floor,'#8b5848');hall.porch=k.door(f,u,floor,{v:.05,pair:true,leaf:'#2f4b45',tall:2.3});
  k.flight(f,u-.95,u+.95,1.15,floor,{c:'#8b5848',cheek:brown});
  // The hood curves out like a bell, on two carved brackets.
  k.box(f,u-1.35,u+1.35,-.05,1.05,y,y+.2,trim);for(const s of [-1,1]){k.poly(f,[[u+s*1.2,.02,y-1],[u+s*1.2,.95,y],[u+s*1.2,.02,y]],trim);k.box(f,u+s*1.2-.1,u+s*1.2+.1,0,.2,y-1.1,y,trim)}
  const fold=[[1.45,1.15,.2],[1.3,.85,.36],[1.1,.35,.72],[1,0,.9]];for(let i=0;i<3;i++){const [a,v,h]=fold[i],[A,V,H]=fold[i+1];k.poly(f,[[u-a,v,y+h],[u+a,v,y+h],[u+A,V,y+H],[u-A,V,y+H]],metal);for(const s of [-1,1])k.poly(f,[[u+s*a,v,y+h],[u+s*a,-.02,y+h],[u+s*A,-.02,y+H],[u+s*A,V,y+H]],metal)}
  k.sign(f,u,floor+2.52,.7,.34,70,34,letter('82','#e9dcae','#2c3a42','Georgia,serif',28),.14);
  k.loggia(northFace(90.92,-111.75,1,0),{u0:-2.3,u1:2.3,d:1.75,n:2,y:floor,h:2.7,arch:0,base:'#6e716a'});
}

// Sharpe House: blue boards, a middle part set back between two ends, and in it two arched doors under one flat porch.
function sharpeHouse(hall){
  const {trimSet,floor,trim}=hall,k=northKit(hall),f=northFace(34.42,-229.15,-1,0),pink='#cba99b',dark='#232a2c';
  k.loggia(f,{u0:-2.7,u1:2.7,d:1.75,n:2,y:floor,h:2.95,arch:0,r:.17,open:[0,1,'left','right'],rail:false,deck:pink,base:pink});
  for(const s of [-1,1]){const u=s*1.35;archPanel(trimSet,f,u,.05,1.02,floor,floor+2.86,trim);archPanel(trimSet,f,u,.08,.86,floor,floor+2.72,dark);archPanel(trimSet,f,u,.1,.7,floor+2,floor+2.58,northGlass);
    const spot=k.door(f,u,floor,{v:.04,pair:true,leaf:dark,color:dark,tall:1.95});if(s<0)hall.porch=spot;k.flight(f,u-1.05,u+1.05,1.81,floor,{c:pink,cheek:pink})}
  roofBox(hall,{at:[41.5,-229.2],w:5,d:4.4,h:1.7,c:hall.color,wall:'clap',win:'two',bay:2.2,lid:trim,rc:'#4d5056'});
}

// 68½ and 70 Brown Street: orange brick under wide metal eaves on ribs, metal boxes in the roof and metal bays on the street.
const northEaves=(hall,y)=>brackets(hall.trimSet,hall.q,y,.62,.13,.26,.68,'#44484c');
function northMetalBay(hall,f,u,w,d,y,Y,win,n=1){
  const {set}=hall,k=northKit(hall),c='#666c70',q=[f(u-w/2),f(u-w/2,d),f(u+w/2,d),f(u+w/2)],low=k.lowest(q);
  for(let i=0;i<3;i++)hallWall(set,q[i+1],q[i],y,Y,c,0,{kind:win,trim:'#3b3f42',bay:i===1?w/n:d,count:i===1?n:1,w:i===1?w/n*.88:d*.7,h:(Y-y)*.82,sill:(Y-y)*.08,floor:Y-y,tone:0});
  k.box(f,u-w/2-.15,u+w/2+.15,-.02,d+.18,Y,Y+.2,c);k.box(f,u-w/2,u+w/2,-.02,d,y-.16,y,c);if(y>low+1.4)k.over(q,y-.16,Y);else{k.solid(q,low,Y);k.box(f,u-w/2+.05,u+w/2-.05,0,d-.05,low,y-.1,'#7d7f7e')}
}
function brownStreetHalf(hall){
  const {top,floor}=hall,k=northKit(hall),metal='#666c70',f=northFace(18.37,-133.2,1,0),n=northFace(6,-137.55,0,-1);northEaves(hall,top-.34);
  roofBox(hall,{at:[14.4,-133.4],w:3,d:3.6,y:top+.5,h:1.9,c:metal,wall:'seam',win:'pair',t:'#3b3f42',bay:3,rc:metal});roofBox(hall,{at:[3.6,-134.6],w:14,d:2.6,y:top+.35,h:1.6,c:metal,wall:'seam',win:'pair',t:'#3b3f42',bay:1.75,rc:metal});
  northMetalBay(hall,f,-2.4,3,.75,floor+.35,floor+3.1,'one',3);
  // The shaded entrance at the corner of the lane, round a brick pier.
  k.box(f,2.1,3.75,.01,.05,floor-.3,floor+2.85,'#2b2627');k.box(n,-12.3,-9.6,.01,.05,floor-.3,floor+2.85,'#2b2627');for(const [g,u] of [[f,1.95],[n,-9.45]])k.slab(g,u-.18,u+.18,0,.12,floor-.4,floor+2.9,hall.color);
  hall.porch=k.door(f,2.95,floor,{v:.02,kind:'glass',w:1.5,h:2.6,color:'#3b3f42',canopy:false});
}
function brownStreetSeventy(hall){
  const {set,top,floor,levels,color}=hall,k=northKit(hall),metal='#666c70',e=northFace(18.27,-151.5,1,0),s=northFace(14.2,-144.55,0,1);northEaves(hall,top-.34);
  roofBox(hall,{at:[13.8,-147.6],w:3.2,d:3.2,y:top+.5,h:1.9,c:metal,wall:'seam',win:'two',t:'#3b3f42',bay:3.2,rc:metal});roofBox(hall,{at:[14.6,-153.4],w:3,d:7,y:top+.45,h:1.6,c:metal,wall:'seam',win:'pair',t:'#3b3f42',bay:1.75,rc:metal});
  // Concrete along Brown Street with small windows in it, and the tall bay above.
  k.slab(e,-6.9,-.2,0,.05,floor-.6,levels[1]-.6,color);const wall=(a,b)=>hallWall(set,e(b,.09),e(a,.09),k.lowest([e(a),e(b)]),floor+2.6,'#a59c8e',wallKinds.concrete,{kind:'punched',trim:'#3b3f42',bay:1.5,count:round((b-a)/1.5),w:.62,h:1.4,sill:.7,floor:3,tone:0},floor);wall(-1.4,6.8);
  northMetalBay(hall,e,1.6,2.3,.75,floor+2.7,levels[3]-.7,'two');
  // Three openings under the corner, dark behind their piers.
  for(const u of [-2.75,0,2.75]){k.box(s,u-1.05,u+1.05,.01,.05,floor-.4,floor+2.9,'#2b2627');for(const a of [-1.2,1.2])k.slab(s,u+a-.18,u+a+.18,0,.14,floor-.5,floor+3,color)}hall.porch=k.door(s,0,floor,{v:.02,kind:'glass',w:1.7,h:2.7,color:'#3b3f42',canopy:false});
  k.sign(s,-.05,levels[1]+1.75,1.7,2.3,170,230,(c,w,h)=>{c.fillStyle='#c4b8a6';c.fillRect(0,0,w,h);c.fillStyle='#857a69';c.textAlign='center';c.font='bold 19px Georgia,serif';['And then','there is','using','everything.'].forEach((t,i)=>c.fillText(t,w/2,50+i*34));c.font='14px Georgia,serif';c.fillText('Gertrude Stein',w/2,204)});
}

// The Swearer Center, 2 Stimson Avenue: pale boards with white trim, an arched porch with a balcony at the foot of the tower, another balcony on
// big brackets above it, a box of windows beside the tower and a tall bay to the west. A ramp of concrete comes up in two flights
// from the east (the state's aerials of March and December 2024, 2025 and 2026; that of December 2024 shows the south face).
function swearerPorch(hall){
  const {trimSet,floor,levels,trim}=hall,k=northKit(hall),f=northFace(469.9,-338.62,.114,.9935),y=levels[2]-.35;squareTower(hall,{at:[471,-342.2],r:2.15,up:5.6,capH:1.5,win:'arch',count:3,corbel:.9});
  k.loggia(f,{u0:-.7,u1:2.7,d:2.1,n:1,y:floor,h:2.9,c:trim,open:[0,'right'],r:.12,crown:1,arch:.9,deck:'#bdb8ac',base:'#dcd7ca'});hall.porch=k.door(f,1,floor,{leaf:'#4a3227',tall:2.35});k.flight(f,-.1,2.1,2.16,floor,{c:'#b9b4a8'});
  k.box(f,-1.9,2.9,-.2,1.15,y,y+.22,trim);railings(trimSet,[f(-1.85,.1),f(-1.85,1.05),f(2.85,1.05),f(2.85,.1)],y+.22,.75,trim,.34);k.over(k.area(f,-1.9,2.9,-.1,1.15),y,y+.3);
  for(const u of [-1.5,.5,2.5]){k.poly(f,[[u,.03,y-1.3],[u,1.05,y],[u,.03,y]],trim);k.box(f,u-.11,u+.11,0,.22,y-1.35,y,trim)}
  // Slopes of slate round a flat white middle, with dormers under barrel roofs of copper.
  const {set,top,q}=hall,O=[[460.9,-361.5],[479,-363.6],[479.8,-356.1],[485.8,-356.6],[486.7,-348.7],[480.4,-348],[481.1,-342],[463.2,-341.3],[462.4,-349.7],[461.6,-355]],C=pairsOf(inset(O.flat(),2.7)),rise=1.75;capRoof(set,q,top,'#eceae3');
  eachEdge(widen(O,.4),(a,b,i)=>{
    const c=C[i],d=C[(i+1)%C.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=l>7?max(1,round(l/6)):0,e=edgeFrame(a,b);slopeFace(set,[[a[0],top+.02,a[1]],[b[0],top+.02,b[1]],[d[0],top+rise,d[1]],[c[0],top+rise,c[1]]],hall.look.rc);
    for(let j=0;j<n;j++){const [x,z]=e.at((j+.5)*l/n,-.95);if(hypot(x-471,z+342.2)>3.6)dormer(set,trimSet,x,z,e.nx,e.nz,top+.45,{w:1.7,h:1.15,back:1.9,kind:'arch',wall:trim,roof:'#b3c4b9',win:'sash',trim})}
  });
  capRoof(set,C,top+rise,'#eceae3');skyWall(C,hall.wall.base,top+rise,hall.name);
  // The ramp: u to the east, v out from the wall. Up along the outside, round, and back to the side of the porch.
  const g=northFace(473.9,-341.2,.11,.9939),foot=elevation(...g(.9,4.05))+.05,half=(foot+floor)/2,stone='#c3beb2',P=(u,v,h)=>{const [x,z]=g(u,v);return [x,h,z]},lane=(a,b,v,V,h,H,n=1)=>{
    const low=k.lowest(k.area(g,a,b,v,V))-.3;skyTint.set(stone);roofFace(trimSet,[P(a,v,h),P(b,v,H),P(b,V,H),P(a,V,h)],skyTint);roofFace(trimSet,[P(a,V,h),P(b,V,H),P(b,v,H),P(a,v,h)],skyTint);skyTint.set('#a9a498');
    for(const [m,q] of [[v,1],[V,-1]]){const o=[P(a,m,low),P(b,m,low),P(b,m,H),P(a,m,h)];roofFace(trimSet,q>0?o.slice().reverse():o,skyTint)}
    for(const [m,t] of [[a,h],[b,H]]){const o=[P(m,v,low),P(m,V,low),P(m,V,t),P(m,v,t)];roofFace(trimSet,m===a?o:o.slice().reverse(),skyTint)}
    for(let i=0;i<n;i++){const t=lerp(h,H,(i+.5)/n);solidPart(k.area(g,lerp(a,b,i/n),lerp(a,b,(i+1)/n),v,V),low,t-low).step=true}
  };
  lane(.9,7.2,3.45,4.65,foot,half,7);lane(7.2,8.6,2.3,4.65,half,half);lane(.9,7.2,2.3,3.45,floor,half,7);lane(-1.32,.9,2.3,3.45,floor,floor);
  const rail=(...list)=>barRail(trimSet,list.map(([u,v,h])=>[...g(u,v),h]));
  rail([1,4.6,foot],[7.2,4.6,half],[8.55,4.6,half],[8.55,2.35,half],[7.2,2.35,half],[.9,2.35,floor],[.35,2.35,floor]);rail([-1.2,3.45,floor],[.9,3.45,floor],[7.1,3.45,half]);
  const bed=surface(chunkAt(478,-340),'door'),r=penRandom(170);for(let i=0;i<9;i++)bush(bed,...g(1+i*.86,1.15+r()*.3),1,1.1+r()*.3,['#8f8d3f','#7f8a3c','#6d7a35'][i%3],r);kept.push([...g(4,3.2),2.6],[...g(7.4,3.2),2.4]);
}

// Caswell Hall towards the green: white doorways with a pediment, and black fire escapes zigzagging up above them.
function caswellFront(hall){
  const {trimSet,floor,levels,trim}=hall,k=northKit(hall),f=northFace(206.88,26.45,-1,0),bay=38.5/13;
  for(const u of [-3*bay,3*bay]){
    k.step(k.area(f,u-1.15,u+1.15,-.1,1),k.lowest(k.area(f,u-1,u+1,0,1)),floor,'#b9b2a6');k.flight(f,u-1.05,u+1.05,1,floor);k.door(f,u,floor,{pair:true,leaf:'#2f4a43',tall:2.3});
    for(const s of [-1,1])k.box(f,u+s*1.22-.17,u+s*1.22+.17,0,.24,floor,floor+2.75,trim);k.box(f,u-1.5,u+1.5,0,.34,floor+2.75,floor+3.1,trim);k.poly(f,[[u-1.6,.36,floor+3.1],[u+1.6,.36,floor+3.1],[u,.36,floor+3.75]],trim);for(const s of [-1,1])k.poly(f,[[u+s*1.65,.4,floor+3.08],[u+s*1.65,0,floor+3.08],[u,0,floor+3.8],[u,.4,floor+3.8]],trim);
    for(let i=1;i<4;i++){
      const y=levels[i]+(i>1?.25:.75),a=u-1.6,b=u+2.4,v=1.05;k.box(f,a,b,.02,v,y-.08,y,northIron);railings(trimSet,[f(a,.05),f(a,v),f(b,v),f(b,.05)],y,.85,northIron,.36,9);k.over(k.area(f,a,b,0,v),y-.1,y+.05);
      if(i<3){const Y=levels[i+1]+.25;for(const w of [.25,.8]){k.bar(f,b-.9,y,a+.7,Y,.16,w,northIron)}for(let j=1;j<11;j++){const t=j/11,m=lerp(b-.9,a+.7,t),h=lerp(y,Y,t);k.poly(f,[[m-.14,.25,h],[m+.14,.25,h],[m+.14,.8,h],[m-.14,.8,h]],northIron)}k.bar(f,b-.9,y+.85,a+.7,Y+.85,.05,.82,northIron)}
    }
  }
}

// Littlefield Hall: a doorway under a white fan, with a narrow window either side of the dark door.
function littlefieldDoor(hall){
  const {trimSet,floor}=hall,k=northKit(hall),f=northFace(89.84,69.15,-1,0),white='#efe8d6',y=floor+2.55,r=1.42;
  k.step(k.area(f,-1.2,1.2,-.1,1),k.lowest(k.area(f,-1.2,1.2,0,1)),floor,'#b9b2a6');k.flight(f,-1.1,1.1,1,floor);
  archRing(trimSet,f,0,y,r,r+.34,.07,'#6f362c',{n:15});archPanel(trimSet,f,0,.07,r,floor,y+r,white);
  for(let i=1;i<12;i++){const t=i*PI/12;k.bar(f,.3*cos(t),y+.12+.3*sin(t),1.24*cos(t),y+.06+1.24*sin(t),.05,.1,'#b9b09b')}k.box(f,-r,r,.02,.2,y-.16,y+.06,white);
  for(const s of [-1,1]){k.box(f,s*.72-.09,s*.72+.09,.02,.18,floor,y-.16,white);k.box(f,s*1.32-.09,s*1.32+.09,.02,.18,floor,y-.16,white);k.box(f,s*1.02-.17,s*1.02+.17,.05,.09,floor+.8,y-.35,northGlass);for(const u of [s*5.6,s*11.2])k.box(f,u-.05,u+.05,.02,.13,floor-.4,hall.top-.6,white)}
  hall.porch=k.door(f,0,floor,{v:.03,leaf:'#222326',color:white,tall:2.3});k.sign(f,2.2,floor+1.7,.9,.22,90,22,letter('Littlefield Hall','#efe8d6','#222326','Georgia,serif',12));
}

// The open gallery of Froebel Hall between its two gables: four wide openings with curved braces over a pale rail.
function hillelGallery(hall,low,high){
  const {trimSet}=hall,k=northKit(hall),f=northFace(16.12,-221.05,1,0),half=3.35,s=half/2,white='#ece8dc';
  k.box(f,-half,half,.02,.06,low,high,'#4a4f4a');for(let i=0;i<4;i++)k.pane(f,-half+(i+.5)*s,low+.85,1.05,1.35,'two',{t:'#d9d5c8',v:.1});
  for(let i=0;i<=4;i++)k.box(f,-half+i*s-.09,-half+i*s+.09,.06,.42,low,high,white);
  for(let i=0;i<4;i++){const m=-half+(i+.5)*s,r=s/2-.09;k.spandrel(f,m,r,.4,northRound(m,r,high-.85,.8),()=>high,white,.2,8)}
  railings(trimSet,[f(-half,.36),f(half,.36)],low,.85,'#dcd8c8',.2,99);k.box(f,-half,half,0,.46,low-.14,low,white);k.box(f,-half,half,0,.55,high-.1,high+.1,white);
}

// ---------- The Lindemann Performing Arts Center, REX, 2023, from the architects' photographs, plans and section
// A white cube of fluted aluminium stands on a storey of glass that is sliced through the whole building. To the east, on
// the side of the Walk and the Granoff Center, that storey reaches 11 m out over a paved court: there one goes in, up a
// long stair beside steps to sit on, or through the doors below. In its frame u runs east and v south from the middle.
const lindAt=axes(100.6,-212.3),lindSoffit=3.05,lindFloor=3.6,lindSill=3.8,lindHead=7.2,lindBand=7.9,lindTop=23.1;
// What is open below: the court under the lobby, and the well of the stair up to the roof over it.
const lindRooms=[[19.6,31,1.6,16,lindSoffit],[19.6,21.2,-16,1.6,lindSoffit],[21.2,31,-16,1.6,lindHead]].map(([u,U,v,V,top])=>{
  const [x,z]=lindAt(u,(v+V)/2);return {name:'Lindemann',l:U-u,half:(V-v)/2,top,clear:0,along:a=>a-x,across:(a,b)=>b-z};
});
const inLindemann=(x,z)=>x>120.2&&x<130.6&&z>-227.3&&z<-197.3,nearLindemann=(b,pad=0)=>b.r>120-pad&&b.l<131+pad&&b.s>-228-pad&&b.n<-196+pad;
// The lobby and its ceilings are white and lit by day as well.
const lindGlow=persistent('#ffffff',{vertexColors:true,side:T.DoubleSide,emissive:'#ffffff',emissiveIntensity:.62});
lindGlow.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor.rgb*.8;')};
function lindemannCenter(){
  const name='Lindemann Performing Arts Center',[x,z]=lindAt(0,0),base=elevation(x,z),wall=solidPoly(new Float32Array(oblong(lindAt,-30,30,-15,15).flat()),lindBand,base);
  for(const r of lindRooms)r.clear=base+r.top;
  Object.assign(wall,{name,placed:true,rooms:lindRooms});addWall(wall);footprints.push(wall);sites[name]={dx:0,dz:0};
  skyWall(oblong(lindAt,-25.3,19.6,-15,13),base,base+lindTop,name);
}
function dressLindemann(){
  const wall=footprints.find(b=>b.name==='Lindemann Performing Arts Center'),B=wall.base,[mx,mz]=lindAt(0,0),set=hallSurface(mx,mz),trims=surface(chunkAt(mx,mz),'roof'),glow={pos:[],col:[]};
  const white='#f1f5fa',silver='#d3d9de',black='#24272b',steel='#5a6065',concrete='#cdc9c0';
  const box=(u,U,v,V,y,Y,c,into=trims)=>prism(into,oblong(lindAt,u,U,v,V),B+y,B+Y,c),flat=(u,U,v,V,y,c,into=trims)=>flatFace(into,oblong(lindAt,u,U,v,V),B+y,c);
  const solid=(u,U,v,V,y,Y)=>solidPart(oblong(lindAt,u,U,v,V),B+y,Y-y),side=(a,b)=>faceOf(lindAt(...a),lindAt(...b)),panel=(f,u,U,y,Y,c,o,into=trims)=>wallPanel(into,f.at(u),f.at(U),B+y,B+Y,c,o);
  // Broad hollow flutes that meet in sharp edges, `deep` into the wall. Returns the line along their heads.
  const flutes=(f,n,deep,y,Y,c,out=0,foot=null,m=6)=>{
    const w=f.l/n,line=[];
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const q=[j,j+1].map(k=>f.at((i+k/m)*w,out-deep*sin(PI*k/m)));line.push(q[0]);
      quadTint.set(c).multiplyScalar(1-.13*sin(PI*(j+.5)/m));
      const low=foot?q.map(a=>min(B+y,elevation(...a))-.3):[B+y,B+y];roofFace(trims,[[q[0][0],low[0],q[0][1]],[q[1][0],low[1],q[1][1]],[q[1][0],B+Y,q[1][1]],[q[0][0],B+Y,q[0][1]]],quadTint);
    }
    return line;
  };
  // ---------- The cube, and its wavy crown
  const cube=[[-25.3,-15],[19.6,-15],[19.6,13],[-25.3,13]],crown=[];
  cube.forEach((a,i)=>{const b=cube[(i+1)%4],f=side(a,b);crown.push(...flutes(f,i%2?13:21,.55,lindBand-.05,lindTop,white,.3))});
  capRoof(set,crown,B+lindTop-.35,'#dfe1e0');moulding(trims,oblong(lindAt,-22,-6,-9,6),B+lindTop-.3,B+lindTop+1.5,.05,'#c4c8c9');capRoof(set,oblong(lindAt,-22,-6,-9,6),B+lindTop+1.5,'#d3d6d5');
  // ---------- The storeys below: fluted walls on the ground, and the band of glass between two black edges
  const ring=[[-30,-15],[30,-15],[30,15],[-30,15]],glass=(f,u,U)=>{const n=max(1,round((U-u)/2.1));hallWall(set,f.at(u),f.at(U),B+lindSill,B+lindHead,steel,0,{kind:'plate',trim:black,bay:(U-u)/n,count:n,floor:lindHead-lindSill,w:(U-u)/n,h:lindHead-lindSill,sill:0,tone:4},B+lindSill)};
  flutes(side([-30,-15],[19.6,-15]),45,.22,0,lindSoffit,silver,0,1,4);flutes(side([19.6,15],[-30,15]),45,.22,0,lindSoffit,silver,0,1,4);flutes(side([-30,15],[-30,-15]),27,.22,0,lindSoffit,silver,0,1,4);
  const lower=side([19.6,-15],[19.6,15]);flutes(lower,27,.22,0,lindSoffit,'#e3e6e7',.02,1,4);
  ring.forEach((a,i)=>{const f=side(a,ring[(i+1)%4]);panel(f,0,f.l,lindHead,lindBand,black,.03)});
  for(const [a,b] of [[[30,1.6],[30,15]],[[30,15],[-30,15]],[[-30,15],[-30,-15]],[[-30,-15],[21.2,-15]],[[21.2,-15],[21.2,1.6]],[[21.2,1.6],[30,1.6]]]){const f=side(a,b);panel(f,0,f.l,lindSoffit,lindSill,black,.02)}
  glass(side([19.6,15],[-30,15]),0,49.6);glass(side([-30,15],[-30,-15]),0,30);glass(side([-30,-15],[21.2,-15]),0,51.2);glass(side([21.2,-13],[21.2,1.6]),0,14.6);
  capRoof(set,ring.map(q=>lindAt(...q)),B+lindBand,'#c9ccca');
  flat(19.6,30,1.6,15,lindSoffit,'#c3c5c3',glow);flat(19.6,21.2,-15,1.6,lindSoffit,'#c3c5c3',glow);flat(21.2,30,-15,1.6,lindHead,'#cfd1cf',glow);
  // ---------- The lobby: columns of light on a pale floor, behind clear glass
  flat(19.6,30,1.6,15,lindFloor+.02,'#cfd2d2');flat(19.7,30,1.6,15,lindHead-.02,'#f6f7f4',glow);
  {const f=side([19.75,15],[19.75,1.6]),g=side([19.75,1.6],[19.75,15]);panel(g,0,g.l,lindFloor,lindHead,'#e4e8ea',0,glow);panel(g,4.2,9.2,lindFloor,lindFloor+2.5,'#2c3034',.05)}
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(22.2+i*2.9-.24,22.2+i*2.9+.24,3.4+j*3.1-.24,3.4+j*3.1+.24,lindFloor,lindHead,(i+j)%2?'#f7fcff':'#e3f0f8',glow);
  const posts=(a,b,n,foot=()=>lindSill)=>{const f=side(a,b);for(let k=0;k<=n;k++){const u=clamp(k*f.l/n,.05,f.l-.05);prism(trims,oblong(f.at,u-.045,u+.045,-.1,.02),B+foot(k/n),B+lindHead,black)}};
  posts([30,1.6],[30,15],7);posts([30,15],[19.6,15],5);posts([21.2,1.6],[30,1.6],4);
  // Above the stair the glass is cut along a slant that rises with it.
  {const f=side([30,-15],[30,1.6]),line=t=>lerp(lindHead-.25,lindSill,t),n=8;posts([30,-15],[30,1.6],n,line);
    for(const [o,c] of [[.03,1],[-.32,.8]]){quadTint.set(black).multiplyScalar(c);roofFace(trims,[[0,line(0)-.55],[f.l,line(1)-.75],[f.l,line(1)],[0,line(0)]].map(([u,y])=>{const [x,z]=f.at(u,o);return [x,B+y,z]}),quadTint)}
    quadTint.set('#17191c');roofFace(trims,[[0,.03,0],[f.l,.03,1],[f.l,-.32,1],[0,-.32,0]].map(([u,o,t])=>{const [x,z]=f.at(u,o);return [x,B+line(t)-(t?.75:.55),z]}),quadTint)}
  wallLetters(side([30,1.6],[30,15]).at,8.6,B+3.42,'The Lindemann Performing Arts Center',8.6,.52,'#ffffff',black,.05,'"Helvetica Neue",Arial,sans-serif');

  // ---------- The way in: the stair, its landing before the doors of the lobby, and the steps to sit on beside it
  // Slabs of concrete run out to the Walk; they are laid before the stair changes the ground.
  drape(oblong(lindAt,19.6,33.2,-15.6,16.4).flat(),'street',concrete,.038);
  for(let u=22.4;u<33;u+=2.7)groundLine(lindAt(u,-1.8),lindAt(u,16.3),.045,'#a8a49b',.05);for(let v=-1;v<16;v+=2.9)groundLine(lindAt(19.7,v),lindAt(33.1,v),.045,'#a8a49b',.05);
  const [ax,az]=lindAt(21.2,-14),[bx,bz]=lindAt(30,-14);standStair({v0:-1,v1:1,parts:[{a:0,b:8.8,y:B+lindFloor}]},[ax,az,bx,bz]);
  flat(21.2,30,-15,-13,lindFloor+.012,concrete);solid(21.2,30,-15.02,-14.84,-.6,lindFloor);solid(29.82,30.02,-15,-13.3,-.6,lindFloor);
  for(const [a,b] of [[[21.2,-15],[30,-15]],[[30,-15],[30,-12.9]]]){const f=side(a,b);panel(f,0,f.l,-.6,lindFloor-.45,'#b9b6ae',.01);panel(f,0,f.l,lindFloor-.45,lindFloor+.02,black,.03)}
  raiseStair([...lindAt(28.25,-2),...lindAt(28.25,-13.06)],-1.4,1.4,{most:7,colors:['#c6c2b9','#bcb8af'],cheek:'#a9a69f'});
  box(29.62,29.9,-13.4,-11.9,-.6,lindFloor-.02,'#b9b6ae');
  libraryRail(trims,[[...lindAt(21.3,-14.88),B+lindFloor],[...lindAt(29.88,-14.88),B+lindFloor],[...lindAt(29.88,-13),B+lindFloor]],{color:steel,gap:.24});
  const rows=10,deep=10.9/rows;
  for(let i=0;i<rows;i++){
    const v=-2.1-i*deep,y=(i+1)*lindFloor/rows,u=21.25,U=26.55;tread(trims,oblong(lindAt,u,U,-13.02,v-.1),B-.5,B+y,i%2?'#a5a6a5':'#adaeac');
    flutes(side([U,v-.1],[u,v-.1]),5,.1,y-lindFloor/rows,y+.01,'#a2a3a2',.1);
  }
  solid(21.2,21.26,-13,-2.2,-.5,1.2);
  // Two tall leaves in a black frame at the head of the stair, and three doors to the lower lobby, one of them orange.
  const doors=(f,u,y,wide,h,leaf='#a9c3cc')=>{panel(f,u-wide/2-.1,u+wide/2+.1,y-.02,y+h+.1,black,.06);for(const s of [-1,1]){const a=u+s*wide/4;panel(f,a-wide/4+.05,a+wide/4-.05,y+.06,y+h,leaf,.09);panel(f,u+s*.2-.03,u+s*.2+.03,y+.8,y+1.6,'#eef0f0',.12)}};
  const head=side([21.2,-15],[21.2,-13]);panel(head,0,2,lindFloor,lindHead,'#3a464d',.02);doors(head,1,lindFloor,1.6,2.6);
  for(const [v,c] of [[4.4,'#a9c3cc'],[7.2,'#a9c3cc'],[12.6,'#ef7a25']])doors(lower,v+15,0,2,2.35,c);
  kept.push([...lindAt(21.3,5.8),3.4]);
  // ---------- The court: a fluted seat along Angell Street, and lights in its ceiling
  {const o=oblong(lindAt,20.4,27.4,14.1,14.7),y=B+.02;prism(trims,o,y-.4,y+.46,'#dcdedd');flutes(side([20.4,14.1],[27.4,14.1]),9,.09,-.1,.5,silver,.1);flutes(side([27.4,14.7],[20.4,14.7]),9,.09,-.1,.5,silver,.1);solidPart(o,y-.4,.88)}
  for(let i=0;i<4;i++)for(let j=0;j<5;j++)flat(21.4+i*2.4-.09,21.4+i*2.4+.09,3+j*2.5-.09,3+j*2.5+.09,lindSoffit-.015,'#fffaf0',glow);
  for(const [u,v] of [[25,11.5],[25,5],[24.5,-1]]){const [x,z]=lindAt(u,v);lamps.push({x,z,parent:campus,y:2.7,size:4})}
  // Grasses and shrubs between the building and the pavement of Angell Street.
  const r=penRandom(144),set2=surface(chunkAt(100,-196),'door');for(let u=-28;u<18.6;u+=1.15){const [x,z]=lindAt(u+r()*.5,15.75+r()*.3);if(wayGap(x,z)>.35){if(r()<.6)tussock(set2,x,z,.9+r()*.35,r()<.5?'#a9b06a':'#c2b272',r);else bush(set2,x,z,.55+r()*.2,.5+r()*.35,'#5f7d45',r)}}
  for(const [u,v,w] of [[31.6,-13,2.4],[31.6,-8,2.6],[31.6,-3,2.8],[31.6,2,2.8],[31.6,7,2.8],[31.6,12,2.8],[25,15.6,3],[29,15.8,3]])kept.push([...lindAt(u,v),w]);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(glow.pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(glow.col,3));geo.computeVertexNormals();
  const lit=mesh(group(campus),geo,lindGlow,0,0,0);lit.castShadow=false;lit.parent.userData.base=0;
}
