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
  k.flight(f,-1.35,1.35,3.3,floor,{c:'#b5a88f',cheek:shade});
  // A tall lamp on either side of the steps.
  for(const s of [-1,1]){const [px,pz]=f(s*3,5.2),y=elevation(px,pz);lathe(trimSet,px,pz,[[.2,y-.2],[.2,y+.4],[.07,y+.6],[.06,y+3]],6,[northIron]);lathe(trimSet,px,pz,[[.13,y+3],[.24,y+3.55]],6,['#f0c766']);lathe(trimSet,px,pz,[[.3,y+3.55],[.06,y+3.85],[0,y+4.1]],6,[northIron]);k.solid(ringOf(px,pz,.22,4),y-.3,y+3.9);kept.push([px,pz,1])}
}

// Sternlicht Commons and the Health & Wellness Center: two storeys of grey-purple brick along Brook Street with a planted
// roof, a glass stair at the entrance, and the tan blocks of the residence hall standing back on top.
const northWellness=({a,b})=>{
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,glass={w:'panel',c:'#3c464b',t:'#1f2326',bay:1.6};
  if(x>310&&z>-349&&z<-340)return {...glass,win:'curtain'};if(x>310&&z<-358&&z>-374)return {...glass,win:['none','curtain'],baseColor:'#6b5750'};
  return z<-360?{win:['none','pair']}:null;
};
// A line moved out of the building by d, for a skin over a wall.
const northOut=(a,b,d)=>{const f=northWall(a,b);return [f(f.l/2,d),f(-f.l/2,d)]};
function wellnessCenter(hall){
  const {trimSet,reach,floor}=hall,k=northKit(hall),tan='#a58d77',dark='#26292b',rows={wall:'panel',win:'two',t:dark,bay:3.1,rc:'#8f8d88',lid:dark};
  roofBox(hall,{at:[303,-327.6],w:27,d:12.6,h:9.6,n:3,c:tan,...rows});roofBox(hall,{at:[303.2,-355.5],w:12.6,d:32,h:9.6,n:3,c:tan,...rows});roofBox(hall,{at:[303,-391.6],w:32,d:11,h:9.6,n:3,c:tan,...rows});
  // Glass between the blocks, a glass corner by the street in the north, and the stair with its dark frame.
  const glass={c:'#3c464b',win:'curtain',t:dark,bay:1.6,rc:'#8f8d88',lid:dark};
  roofBox(hall,{at:[312.4,-336.6],w:7,d:5.4,h:6.2,n:2,...glass});roofBox(hall,{at:[319.6,-391.6],w:3.4,d:6,h:9.9,n:3,...glass});roofBox(hall,{at:[319,-344.3],w:10.5,d:5.4,h:1.5,...glass});
  // The low pavilion to the north has glass over brown brick.
  for(const [a,b] of [[[322.72,-358.7],[310.6,-358.7]],[[322.5,-373.7],[322.72,-358.7]],[[311.8,-373.7],[322.5,-373.7]]])hallWall(hall.set,...northOut(a,b,.07),k.lowest([a,b]),hall.levels[1]+.1,'#6f5148',1);
  // Dry grasses and low green on the roof over the street.
  const y=reach+.02,r=penRandom(450);k.poly(northFace(320.4,-328,1,0),[[-9.6,2.7,y],[9.6,2.7,y],[9.6,-3,y],[-9.6,-3,y]],'#7f8a55');
  for(let i=0;i<70;i++){const x=317.8+r()*5,z=-337.2+r()*18.4,h=.5+r()*.7,t=r()*PI;skyTint.set(i%3?'#c2a970':'#8f9a5c');for(const e of [t,t+PI/2])roofFace(trimSet,[[x-cos(e)*.12,y,z-sin(e)*.12],[x+cos(e)*.12,y,z+sin(e)*.12],[x+cos(e)*.42,y+h,z+sin(e)*.42],[x-cos(e)*.42,y+h,z-sin(e)*.42]],skyTint)}
  // The doors at the north end of the brick, and the name on a low wall.
  const f=northFace(324.05,-328,1,0);hall.porch=k.door(f,8.4,floor,{kind:'glass',w:2.6,h:2.7,color:'#17191b',canopy:false});
  const [x,z]=f(3.4,1.1),g=elevation(x,z);k.box(f,.6,6.2,1,1.2,g-.3,g+.75,'#b4b1a8');k.solid(k.area(f,.6,6.2,1,1.2),g-.3,g+.75);kept.push([x,z,2.6]);
  k.sign(f,3.4,g+.45,5.2,.36,520,36,letter('BROWN UNIVERSITY HEALTH & WELLNESS CENTER','#33363a','#b4b1a8','sans-serif',21),1.22);
}

// The greenhouse on the Building for Environmental Research and Teaching, 85 Waterman Street: folded blue glass that starts high at the west corner,
// falls away along the street and runs on low to the east, with a pale screen down the west side.
function watermanGreenhouse(hall){
  const {trimSet,q,reach,name,wall}=hall,front=[q[11],q[0]],l=hypot(front[1][0]-front[0][0],front[1][1]-front[0][1]),at=axes(...front[0],(front[1][0]-front[0][0])/l,(front[1][1]-front[0][1])/l),y=reach-.1;
  const crest=[[.8,5.6],[l*.3,4.2],[l*.42,3.9],[l*.56,2.3],[l*.78,2.7],[l-3.4,2.6]],lean=i=>i%2?4.4:3.2,blue=['#9dbce0','#8caed6','#b4cde8','#7fa3cc'],P=(u,v,h)=>{const [x,z]=at(u,v);return [x,y+h,z]},mix=(a,b,t)=>a.map((s,i)=>lerp(s,b[i],t));
  const pane=(pts,c)=>{skyTint.set(c);roofFace(trimSet,pts,skyTint)};
  for(let i=0;i<crest.length-1;i++){
    // Each fold is a row of triangles from the parapet up to the ridge.
    const [u,h]=crest[i],[U,H]=crest[i+1],a=P(u,.7,0),b=P(U,.7,0),c=P(U,lean(i+1),H),d=P(u,lean(i),h),n=max(1,round((U-u)/2.1)),cell=(s,t)=>mix(mix(a,b,s/n),mix(d,c,s/n),t/2);
    for(let s=0;s<n;s++)for(let t=0;t<2;t++){pane([cell(s,t),cell(s+1,t),cell(s,t+1)],blue[(s+t*2+i)%4]);pane([cell(s+1,t),cell(s+1,t+1),cell(s,t+1)],blue[(s+t+i*2+1)%4]);const A=cell(s+1,t),B=cell(s,t+1),e=.05;pane([[A[0],A[1]+e,A[2]-.03],[A[0],A[1]-e,A[2]-.03],[B[0],B[1]-e,B[2]-.03],[B[0],B[1]+e,B[2]-.03]],'#e4edf2')}
    pane([d,c,P(U,11,.3),P(u,11,.3)],'#aebfc6');skyWall([at(u,.7),at(U,.7),at(U,9),at(u,9)],wall.base,y+min(h,H)*.8,name);
  }
  for(const [u,h,v] of [[...crest[0],lean(0)],[...crest.at(-1),lean(5)]])pane([P(u,.7,0),P(u,v,h),P(u,11,0)],'#9fb9d0');
  // The screen on the west side, in panels, and the two white vents.
  for(let i=0;i<8;i++){const v=3.3+i*3.1,h=v=>lerp(5.4,1.7,(v-3.3)/24.8);pane([P(.8,v,0),P(.8,v+3,0),P(.8,v+3,h(v+3)),P(.8,v,h(v))],i%2?'#b3bcbd':'#a5afb1')}
  for(const u of [l*.36,l*.42]){const [x,z]=at(u,13);lathe(trimSet,x,z,[[.75,y],[.75,y+4.6],[.95,y+4.7],[.95,y+5.6],[.7,y+5.7]],8,['#e6e8e6'])}
  prism(trimSet,oblong(at,6,l-7,14,24),y,y+1.7,'#b9beba');skyWall(oblong(at,6,l-7,14,24),wall.base,y+1.7,name);
}

// Peter Green House: green boards with yellow trim, an arcaded porch the length of the Angell Street side with wooden stairs,
// an entrance porch under a bay on Brown Street, a low room beside the porch and a round one with a tent roof at the corner.
function peterGreenHouse(hall){
  const {set,trimSet,floor,top,reach,trim}=hall,k=northKit(hall),h=3,metal='#6f7a78',wood='#c2a45e';
  const south=northFace(43.5,-197.65,0,1),s=11.4/5;k.loggia(south,{u0:-5.7,u1:5.7,d:2.3,n:5,y:floor,h,deck:'#8d8668',base:'#39463f',open:[1],twin:.2,r:.1,crown:1});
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
  const {set,trimSet,reach,color,wall,name,q,levels}=hall,k=northKit(hall),green='#3f6a5b',concrete='#cfc4b3';roofBox(hall,{u:-6,v:-4,w:20,d:10,h:3.4,c:'#a7a196',wall:'seam'});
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

// The Swearer Center, 2 Stimson Avenue: an arched porch with a balcony at the foot of the tower, another balcony on big
// brackets above it, a box of windows beside the tower and a tall bay to the west.
function swearerPorch(hall){
  const {trimSet,floor,levels,trim}=hall,k=northKit(hall),f=northFace(469.9,-338.62,.114,.9935),y=levels[2]-.35;squareTower(hall,{at:[471,-342.2],r:2.15,up:5.6,capH:1.5,win:'arch',count:3,corbel:.9});
  k.loggia(f,{u0:-2,u1:2,d:2.1,n:2,y:floor,h:2.9,c:'#8a7060',open:[1],r:.12,crown:1,arch:.9,deck:'#94806f',base:'#9b8574'});hall.porch=k.door(f,1,floor,{leaf:'#4a3227',tall:2.35});k.flight(f,.2,1.85,2.16,floor,{c:'#93786a'});
  k.box(f,-1.9,2.9,-.2,1.15,y,y+.22,trim);railings(trimSet,[f(-1.85,.1),f(-1.85,1.05),f(2.85,1.05),f(2.85,.1)],y+.22,.75,trim,.34);k.over(k.area(f,-1.9,2.9,-.1,1.15),y,y+.3);
  for(const u of [-1.5,.5,2.5]){k.poly(f,[[u,.03,y-1.3],[u,1.05,y],[u,.03,y]],trim);k.box(f,u-.11,u+.11,0,.22,y-1.35,y,trim)}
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

// The Lindemann: the open stair at the end towards the Walk, between sides of glass, up to a door in the glass storey.
function lindemannStair(){
  const b=footprints.find(o=>o.name==='Lindemann Performing Arts Center'),f=northFace(130.62,-212.3,1,0),k=northKit({set:hallSurface(130,-212),trimSet:surface(chunkAt(130,-212),'roof'),name:b.name,trim:'#a9adab'}),steel='#b9bdbb',glass='#9fbcc0',top=b.base+5.2,from=2,to=10.5,v0=.12,v1=2.3,foot=elevation(...f(from,1.2)),n=Math.ceil((top-foot)/.2),run=(to-from)/n,rise=(top-foot)/n;
  for(let i=1;i<n;i++){const u=from+(i-1)*run,y=foot+i*rise;k.box(f,u,u+run+.04,v0,v1,y-.14,y,i%2?'#cfcdc6':'#c4c2bb');k.solid(k.area(f,u,u+run,v0,v1),y-1,y).step=true}
  k.box(f,to-run,to+3,v0,v1,top-.3,top,steel);k.solid(k.area(f,to-run,to+3,v0,v1),top-1,top).step=true;
  const line=u=>u<to-run?foot+(u-from)/run*rise:top;
  for(const v of [v0,v1])for(const [a,b] of [[from,to-run],[to-run,to+3]]){
    for(const [l,h,c] of [[-.45,0,steel],[.12,.2,glass],[.48,.56,glass],[.92,1.03,steel]])for(const e of [-.03,.03])k.poly(f,[[a,v+e,line(a)+l],[b,v+e,line(b)+l],[b,v+e,line(b)+h],[a,v+e,line(a)+h]],c);
    for(let i=0,m=round((b-a)/1.1);i<=m;i++){const u=lerp(a,b,i/m);k.box(f,u-.03,u+.03,v-.03,v+.03,line(u)-.1,line(u)+.95,steel)}
  }
  for(const e of [-.02,.02])for(const [l,h] of [[.12,.2],[.48,.56],[.92,1.03]])k.poly(f,[[to+3+e,v0,top+l],[to+3+e,v1,top+l],[to+3+e,v1,top+h],[to+3+e,v0,top+h]],steel);k.solid(k.area(f,to+2.95,to+3.05,v0,v1),top-.3,top+1);
  for(const [a,b] of [[from+.6,to-run],[to-run,to+3]])for(let i=0,m=8;i<m;i++){const u=lerp(a,b,i/m),U=lerp(a,b,(i+1)/m);k.solid(k.area(f,u,U,v1-.03,v1+.06),line(u)-.4,line(U)+.95)}
  for(const u of [to+.2,to+2.8])k.box(f,u-.12,u+.12,v1-.4,v1-.16,elevation(...f(u,v1))-.3,top-.3,'#8f9593');
  // The door at the top, and the ground under the stair, which nobody walks on.
  k.box(f,to+.5,to+2.5,.02,.08,top,top+2.5,'#53585c');k.pane(f,to+1.5,top,1.9,2.4,'doors',{t:'#d5dcdb',v:.1});
  k.solid(k.area(f,from+3.6,to+3,v0+.1,v1-.1),foot-.5,foot+1);for(let u=from;u<to+3;u+=1.8)kept.push([...f(u,1.2),1.7]);
}
