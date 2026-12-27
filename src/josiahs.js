// The Vartan Gregorian Quad and Jo's in it: Josiah's, the late-night grill at 114 Power Street.
// The quad (Davis Brody, 1991) follows photographs on Wikimedia Commons and Flickr: a range of five storeys with steep
// gables along Charlesfield Street, a lower one on the east with a white attic and a low arch, and two on the southwest.
// The dining room follows KITE Architects' photographs of 2023 and one of 2011, which also shows the grill.
const quadBrick='#9d4633',quadCream='#efe9da',quadSlate='#717d79',quadPanel='#dcd2ca',quadPipe='#5d646b',josNavy='#2f3644',josInk='#23272f',josRed='#d8392b',josOak='#c99a63';
southArt('mull',[1.95,1.55,.85],(T,G)=>{T(0,0,100,96);for(const x of [4,52]){G(x,5,44,41);G(x,51,44,40)}T(0,94,100,6,.72)});
southArt('lite',[1.02,1.55,.85],(T,G)=>{T(0,0,100,96);G(9,6,82,41);G(9,52,82,39);T(0,94,100,6,.72)});
const quadPane=(kind,h,count,floor=h)=>({...paneOf(kind,h,3.2,quadCream,{}),count,floor});

// ---------- The quad
// A gable across a range: the wall from a to b rises to `top` around x, z, `w` wide, under a roof that runs back `deep`.
function quadGable(hall,a,b,x,z,{w=5.2,out=.55,from,eave,top,rows,deep=7,pitch=1.05,both=false}){
  const {set,trimSet,wall,name}=hall,{l,ux,uz,at}=edgeFrame(a,b),c=(x-a[0])*ux+(z-a[1])*uz,f=(u,v)=>at(c+u,v),half=w/2,low=min(elevation(...f(-half,0)),elevation(...f(half,0)))-.6,back=(top-eave)/.95+1;
  if(out){hallWall(set,f(-half,out),f(half,out),low,from,quadBrick,1);for(const s of [-1,1])s<0?hallWall(set,f(-half,-.05),f(-half,out),low,eave,quadBrick,1):hallWall(set,f(half,out),f(half,-.05),low,eave,quadBrick,1)}
  let y=from;for(const [h,kind,n] of rows){hallWall(set,f(-half,out),f(half,out),y,y+h,quadBrick,1,kind?quadPane(kind,h,n):null,y);y+=h}
  for(const [s,t] of [[-half,-1],[half,1]])t<0?hallWall(set,f(s,-back),f(s,out),eave-.4,top,quadBrick,1):hallWall(set,f(s,out),f(s,-back),eave-.4,top,quadBrick,1);
  wingRoof(set,(p,q)=>f(q,-p),[-out,deep,-half,half],top,pitch,{kind:'gable',keep:true,color:quadSlate,gable:quadBrick,over:.32,foot:min(wall.base,low),gableWin:{kind:'slit',trim:quadCream,w:.34,h:1.3,sill:.9,tone:0}});
  for(const s of [-1,1]){const [px,pz]=f(s*(half+.16),both?.1:.09);prism(trimSet,ringOf(px,pz,.07,5),low+.6,eave,quadPipe,false)}
  if(out)skyWall(sunwise(oblong(f,-half,half,-1.7,out)),wall.base,top,name);
}
// Where three pairs of gables stand across the two long ranges, in the state's aerials of December 2024, April 2025 and March 2026.
const quadCross=[318.7,332.8,346.8];
// looks.js asks for this before the colours above exist, so it gives a way to make the look.
function gregorian(own){return ()=>({c:quadBrick,t:quadCream,baseColor:quadBrick,baseWall:'brick',baseBand:0,cor:'none',roof:'gable',rc:quadSlate,gwin:'louvre',limit:3,cellar:0,...own})}
function gregorianNorth(hall){
  const {floor,top,look}=hall,H=look.H,S=[[298,301.35],[243.3,301.4]],N=[[243.4,287.8],[297.9,287.7]],rows=n=>[...Array(5).fill([H,'mull',1]),[H,'mull',n]];
  for(const x of [258.9,273,290.2])quadGable(hall,...S,x,301.4,{from:floor,eave:top,top:top+H,rows:rows(2)});
  for(const x of [258.9,273,290.2])quadGable(hall,...N,x,287.8,{from:floor,eave:top,top:top+H,rows:rows(2)});
  for(const x of [250.2,280.9])dormer(hall.set,hall.trimSet,x,289,0,-1,top+.95,{w:3.1,h:1.5,back:2.1,kind:'shed',wall:quadCream,trim:quadCream,roof:quadSlate,win:'mull'});
  josiahsRange(hall);quadGate();
}
function gregorianSouth(hall){
  const {floor,top,look}=hall,H=look.H,rows=[...Array(3).fill([H,null]),[H,'mull',1]];
  const W=[[243.5,368.9],[243.5,313]],E=[[257.15,313],[257.15,355.3]],N=[[257.2,355.3],[278.6,355.3]],S=[[278.6,368.85],[243.5,368.9]];
  for(const [a,b,x,z] of [...quadCross.flatMap(z=>[[...W,243.5,z],[...E,257.15,z]]),[...N,271.4,355.3],[...S,257.4,368.9],[...S,271.4,368.9]]){
    quadGable(hall,a,b,x,z,{w:5.6,out:.4,from:floor,eave:top,top:top+H,rows});
    const {ux,uz,at}=edgeFrame(a,b),c=(x-a[0])*ux+(z-a[1])*uz;bayWindow({...hall,trim:quadPanel},{side:()=>(u,v)=>at(c+u,v+.4),w:3,d:.95,from:1,n:2,win:'mull',c:quadPanel,t:quadPanel});
  }
  const {set,trimSet}=hall;for(const z of quadCross)for(const [x,d] of [[243.5,1],[257.15,-1]])if(d>0||z<340)dormer(set,trimSet,x+d*1.3,z+7.1,-d,0,top+1,{w:2.9,h:1.5,back:2,kind:'shed',wall:quadCream,trim:quadCream,roof:quadSlate,win:'mull'});
  prism(trimSet,[[252.1,357],[254.2,357],[254.2,359.5],[252.1,359.5]],top+4,top+8.4,quadCream);
  sideDoor(hall,[278.6,355.3],[278.6,368.8],278.6,362,{pair:true,top:'flat',w:2.3,flat:true});
}
// A frame of bars on a wall: French doors with a light over them. `at` runs along the wall and out of it.
function frenchDoors(set,at,c,w,y,h,v,{leaves=2,cols=2,rows=5,trans=.62,color=quadCream,handles=true}={}){
  const bar=(a,b,p,q,o=.05)=>prism(set,oblong(at,c+a,c+b,v-o,v+o),p,q,color),half=w/2,t=y+h-trans;
  for(const s of [-1,1])bar(s<0?-half:half-.1,s<0?-half+.1:half,y,y+h,.07);
  bar(-half,half,y+h-.1,y+h,.07);if(trans)bar(-half,half,t-.1,t,.07);bar(-half,half,y,y+.16);
  const span=(w-.2)/leaves,high=trans?t-.1:y+h-.1;
  for(let i=0;i<leaves;i++){
    const a=-half+.1+i*span;if(i)bar(a-.07,a+.07,y,high);
    for(let k=1;k<cols;k++){const u=a+span*k/cols;bar(u-.018,u+.018,y+.16,high,.02)}
    if(handles&&i)for(const s of [-1,1])prism(set,oblong(at,c+a+s*.14-.02,c+a+s*.14+.02,v+.05,v+.13),y+.95,y+1.3,'#8a8d90');
  }
  for(let k=1;k<rows;k++){const q=y+.16+(high-y-.16)*k/rows;bar(-half+.1,half-.1,q-.018,q+.018,.02)}
}
// The openings of Jo's in the wall on the court, by their middle: the way in is the wide one.
const josFloor=-13.93,josFront=284.35,josOpenings=[[325,2.1],[330.2,2.1],[335.4,2.1],[342.9,3.3,1.05],[348.8,2.1]],josArch={z:306.7,w:5.2,deep:1.7};
function josiahsRange(hall){
  const {set,trimSet,wall,name}=hall,X=josFront,Y=298,n=301.4,s=368.9,F=josFloor,G=3.6,H=2.95,L=[F,F+G,F+G+H,F+G+2*H],E=L[3],W=[[X,s],[X,n]],R=[[Y,n],[Y,s]],{at}=edgeFrame(...W),u=z=>s-z;
  const wing={...hall,levels:L,floor:F,top:E,trim:quadPanel},A=elevation(X-.6,josArch.z)+.03;
  // The ground storey on the court, in pieces between the openings.
  let from=0;const low=-15.9,holes=[...josOpenings.map(([z,w])=>[u(z),w,F,F+2.95]),[u(josArch.z),josArch.w,A,null]].sort((a,b)=>a[0]-b[0]);
  const piece=(a,b,y,Y1,win=null)=>hallWall(set,at(a,0),at(b,0),y,Y1,quadBrick,1,win,F);
  for(const [c,w,y,t] of holes){
    const l=c-w/2;piece(from,l,low,L[1],l-from>5?quadPane('lite',G,round((l-from)/3.4)):null);piece(l,l+w,low,y);if(t)piece(l,l+w,t,L[1]);from=l+w;
  }
  piece(from,s-n,low,L[1]);
  for(const [z,w,deep=.32] of josOpenings){
    const c=u(z),t=F+2.95;
    for(const k of [-1,1])prism(trimSet,oblong(at,c+k*w/2-(k<0?.02:0),c+k*w/2+(k<0?0:.02),-deep,0),F,t,'#7f3a2b');
    prism(trimSet,oblong(at,c-w/2,c+w/2,-deep,.03),F-.5,F+.02,'#c9c0b1');prism(trimSet,oblong(at,c-w/2,c+w/2,-deep,0),t-.02,t+.02,'#d9d0c0');
    wallPanel(trimSet,at(c-w/2-.12,0),at(c+w/2+.12,0),t,t+.24,'#84392a',.03);
    frenchDoors(trimSet,at,c,w,F+.02,2.93,-deep+.04,deep>1?{leaves:3,cols:2}:{});
  }
  // The low brick arch where the walk from Thayer Street ends, its doors set back under it.
  {
    const c=u(josArch.z),half=josArch.w/2,spring=A+2.15,rise=.95,arc=k=>spring+rise*(1-(k/half)**2),d=-josArch.deep,N=12,P=(a,y,v)=>{const [x,z]=at(c+a,v);return [x,y,z]};
    for(let i=0;i<N;i++){
      const a=lerp(-half,half,i/N),b=lerp(-half,half,(i+1)/N);
      hallFace(set,[[...P(b,arc(b),0),b,arc(b)],[...P(a,arc(a),0),a,arc(a)],[...P(a,L[1],0),a,L[1]],[...P(b,L[1],0),b,L[1]]],quadBrick,1);
      skyTint.set('#7f3828').multiplyScalar(i%2?1:.9);roofFace(trimSet,[P(a,arc(a),.05),P(b,arc(b),.05),P(b,arc(b)+.34,.05),P(a,arc(a)+.34,.05)],skyTint);
      skyTint.set('#c9beab');roofFace(trimSet,[P(a,arc(a),0),P(b,arc(b),0),P(b,arc(b),d),P(a,arc(a),d)],skyTint);
      skyTint.set(quadCream);roofFace(trimSet,[P(a,arc(a)-.12,d+.12),P(b,arc(b)-.12,d+.12),P(b,arc(b),d+.12),P(a,arc(a),d+.12)],skyTint);
    }
    for(const k of [-1,1]){hallWall(set,at(c+k*half,k<0?0:d),at(c+k*half,k<0?d:0),A-.4,spring,quadBrick,1);prism(trimSet,oblong(at,c+k*.95-.05,c+k*.95+.05,d,d+.1),A+2.2,arc(.95)-.06,quadCream);quadGlobe(at(c+k*(half+.62),.24),A+2)}
    frenchDoors(trimSet,at,c,josArch.w,A,2.25,d+.04,{leaves:4,cols:2,trans:0});
    prism(trimSet,oblong(at,c-half,c+half,d,.02),A-.5,A,'#a5553f');
    // The arms of the University over it.
    const shield=(k,y,Y1,v,color)=>{skyTint.set(color);roofFace(trimSet,[P(-k,Y1,v),P(k,Y1,v),P(k,lerp(y,Y1,.4),v),P(k*.55,lerp(y,Y1,.12),v),P(0,y,v),P(-k*.55,lerp(y,Y1,.12),v),P(-k,lerp(y,Y1,.4),v)].reverse(),skyTint)};
    shield(.5,A+3.62,A+4.85,.05,'#efe8d8');shield(.4,A+3.76,A+4.75,.07,'#b9b2a4');
    for(const [a,y,k,h] of [[0,A+4.32,.36,.05],[0,A+4.3,.05,.42]])prism(trimSet,oblong(at,c+a-k,c+a+k,.05,.1),y-h,y+h,josRed);
  }
  // The storeys over it, the gable with its bay window between the doors, and the other three sides.
  const w=7,Lz=s-n,upper=(a,b,n2)=>hallWall(set,at(a,0),at(b,0),L[1],E,quadBrick,1,quadPane('mull',H,n2),L[1]);
  // The arms hang where a window would be.
  const arms=u(josArch.z),storey=(a,b,k,n2)=>hallWall(set,at(a,0),at(b,0),L[k],L[k+1],quadBrick,1,n2?quadPane('mull',H,n2):null,L[k]);
  {let a=0;for(const z of [...quadCross].reverse()){const b=u(z)-w/2;upper(a,b,round(b-a>9?(b-a)/3.7:2));a=b+w}storey(a,arms-1.6,1,2);storey(arms-1.6,arms+1.6,1,0);storey(arms+1.6,Lz,1,1);storey(a,Lz,2,4)}
  const {at:out}=edgeFrame(...R),ez=z=>z-n;
  hallWall(set,out(0,0),out(Lz,0),low-1,F,quadBrick,1);hallWall(set,out(0,0),out(Lz,0),F,L[1],quadBrick,1,quadPane('mull',G,19),F);
  {let a=0;for(const z of [...quadCross,s+w/2]){const b=ez(z)-w/2;hallWall(set,out(a,0),out(b,0),L[1],E,quadBrick,1,quadPane('mull',H,round(b-a>9?(b-a)/3.7:2)),L[1]);a=b+w}}
  hallWall(set,[Y,s],[X,s],low-1,F,quadBrick,1);hallWall(set,[Y,s],[X,s],F,L[1],quadBrick,1,quadPane('lite',G,4),F);hallWall(set,[Y,s],[X,s],L[1],E,quadBrick,1,quadPane('mull',H,4),L[1]);
  for(const z of quadCross){
    for(const [line,x] of [[W,X],[R,Y]])quadGable(wing,...line,x,z,{w,out:0,from:L[1],eave:E,top:E+H,rows:[[H,'lite',3],[H,'lite',3],[H,'lite',2]],deep:(Y-X)/2+.1,pitch:.98,both:true});
    bayWindow(wing,{side:()=>(a,v)=>at(u(z)+a,v),w:3,d:.95,from:1,n:2,win:'mull',c:quadPanel,t:quadPanel});
  }
  // Over the arch a white attic stands on a skirt of slate under a paved flat roof; south of it the three gables, with dormers
  // between them, in a steep roof, and at the south end a yard of brick walls sunk in the roof with two great fans.
  const top=(k,v)=>[v,k],z0=n,z1=311.4,skirt=3,yard=[[286.75,356.4],[295.6,356.4],[295.6,365.2],[286.75,365.2]],k=.98,o=.32;
  for(const [x,d] of [[X,1],[Y,-1]]){
    const a=d>0?[x,z1]:[x,z0],b=d>0?[x,z0]:[x,z1],e=x-d*.3,i=x+d*skirt;
    slopeFace(set,[[e,E-.12,a[1]],[e,E-.12,b[1]],[i,E+1.9,b[1]],[i,E+1.9,a[1]]],quadSlate);
    hallWall(set,[i,a[1]],[i,b[1]],E+1.8,E+3.5,quadCream,6,{...paneOf('mull',1.7,3.2,quadCream,{}),count:3,sill:.2,h:1.3,tone:1},E+1.85);
  }
  const deck=[[X+skirt,z0],[Y-skirt,z0],[Y-skirt,z1],[X+skirt,z1]];capRoof(set,deck,E+3.5,'#cfc7b6');moulding(trimSet,deck,E+3.4,E+3.7,.12,quadCream);skyWall(deck,wall.base-3,E+3.5,name);
  wingRoof(set,top,[z1,yard[0][1]+.2,X,Y],E,k,{kind:'gable',keep:true,color:quadSlate,gable:quadBrick,over:o,foot:wall.base,gableWin:null});
  const P3=(x,z)=>[x,E+k*min(x-X,Y-x,s-z),z],zy=yard[0][1],zs=yard[2][1],[xa,xb]=[yard[0][0],yard[1][0]],h=s-zs;
  slopeFace(set,[P3(X-o,zy),P3(X-o,s+o),P3(X+h,zs),P3(xa,zs),P3(xa,zy)].reverse(),quadSlate);slopeFace(set,[P3(Y+o,zy),P3(Y+o,s+o),P3(Y-h,zs),P3(xb,zs),P3(xb,zy)],quadSlate);slopeFace(set,[P3(X-o,s+o),P3(Y+o,s+o),P3(Y-h,zs),P3(X+h,zs)],quadSlate);
  const rim=E+7.4,well=E+3;eachEdge(yard,(a,b)=>{hallWall(set,a,b,E,rim,quadBrick,1);const f=edgeFrame(a,b);prism(trimSet,oblong(f.at,0,f.l,-.35,.08),rim,rim+.22,'#cfc5b1')});const pit=pairsOf(inset(yard.flat(),.35));eachEdge([...pit].reverse(),(a,b)=>hallWall(set,a,b,well,rim+.1,quadBrick,1));capRoof(set,pit,well,'#4b4a4c');skyWall(yard,wall.base-3,rim+.2,name);
  prism(trimSet,[[289.3,358.6],[293,358.6],[293,363],[289.3,363]],well,well+2.6,'#b9bbb8');for(const z of [359.8,361.8]){skyTint.set('#33363a');roofFace(trimSet,ringOf(291.15,z,.9,10).map(([a,b])=>[a,well+2.62,b]),skyTint)}
  for(const [x,d] of [[X,1],[Y,-1]])for(const z of quadCross)dormer(set,trimSet,x+d*1.3,z+7.1,-d,0,E+1,{w:2.9,h:1.5,back:2.1,kind:'shed',wall:quadCream,trim:quadCream,roof:quadSlate,win:'mull'});
  for(const z of [z0+.5,360])for(const [x,d] of [[X,-1],[Y,1]])prism(trimSet,ringOf(x+d*.09,z,.07,5),elevation(x+d,z),E-.1,quadPipe,false);
  // What it is to a walker: solid, but for the arch and the way in, which are as deep as they look.
  const notch=(z,w,d)=>[[X,z+w/2],[X+d,z+w/2],[X+d,z-w/2],[X,z-w/2]],[mz,mw,md]=josOpenings[3];
  skyWall([[X,n],[Y,n],[Y,s],[X,s],...notch(mz,mw,md-.12),...notch(josArch.z,josArch.w,josArch.deep-.12)],wall.base-3,E,name);
  sideDoor({...hall,floor:elevation(X-1,362)+.15},[X,s],[X,n],X,362,{pair:true,top:'flat',w:2.3,flat:true});
  josiahsRoom3D(at,u,A);josiahsOutside(at,u);
}
// A globe on an iron arm, lit at night.
function quadGlobe([x,z],y,r=.2){const g=group(campus,x,0,z);g.userData.base=0;ball(g,lampGlow,0,y,0,r,r,r,2);cyl(g,iron,0,y-r-.05,0,r*.5,.12);lamps.push({x,z,y:y-elevation(x,z),size:2.6,parent:campus})}

// ---------- What shows through the glass: the lit dining room, drawn as deep as the eye gets
// Its colours light up at night, so the whole front glows.
const josLit=persistent('#ffffff',{vertexColors:true,side:T.DoubleSide,emissive:'#fff1da',emissiveIntensity:0});wallNight.push(josLit);
josLit.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor.rgb;')};
function josiahsRoom3D(at,u,arch){
  const pos=[],nor=[],col=[],tint=new T.Color(),F=josFloor,top=F+2.95;
  const quad=(p,c,k)=>{tint.set(c).multiplyScalar(k);const [a,b,d]=p,n=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(V(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize();for(const i of [0,1,2,0,2,3]){pos.push(...p[i]);nor.push(n.x,n.y,n.z);col.push(tint.r,tint.g,tint.b)}};
  // A box from z0 to z1 along the front and from v0 to v1 behind it, each side with a shade of its own.
  const crate=(z0,z1,v0,v1,y0,y1,c)=>{
    const P=(z,v,y)=>{const [x,q]=at(u(z),-v);return [x,y,q]};
    quad([P(z0,v0,y0),P(z1,v0,y0),P(z1,v0,y1),P(z0,v0,y1)],c,.94);quad([P(z0,v0,y1),P(z1,v0,y1),P(z1,v1,y1),P(z0,v1,y1)],c,1.08);
    for(const z of [z0,z1])quad([P(z,v0,y0),P(z,v1,y0),P(z,v1,y1),P(z,v0,y1)],c,.78);
  };
  const N=322.5,S=351.5,deep=6.4;
  // Floor, ceiling of oak slats with lamps under it, dark walls, the wall of leaves and the red sign.
  crate(N,S,.4,deep,F-.06,F,'#c9bda6');crate(N,S,deep,deep+.1,F,F+1.35,'#465273');crate(N,S,deep,deep+.1,F+1.35,top,'#66779b');
  crate(N,N+.1,.34,deep,F,top,'#66779b');crate(S-.1,S,.34,deep,F,top,'#66779b');crate(N,S,.34,deep,top,top+.06,'#e8bd85');
  for(let z=N+1.6;z<S;z+=2.4)for(const v of [2.1,4.6])crate(z,z+1.5,v,v+.12,top-.34,top-.24,'#fffaf0');
  for(let i=0;i<46;i++){const z=N+6+i*.24,h=(i*37%11)/11;crate(z,z+.2,deep-.03,deep,F+.5+h*.4,F+1.5+h,i%3?'#4f7a3a':'#6c9a4a')}
  for(let i=0;i<4;i++)crate(N+2.4+i*.32,N+2.76+i*.32,deep-.06,deep,F+1.28-[0,.18,.18,0][i],F+1.9+[0,.18,.18,0][i],josRed);
  // Tables, people at them and in the line.
  const person=(z,v,y,c,skin,hair)=>{crate(z-.2,z+.2,v-.12,v+.12,y,y+.62,c);crate(z-.11,z+.11,v-.11,v+.11,y+.66,y+.92,skin);crate(z-.13,z+.13,v-.13,v+.1,y+.86,y+.98,hair)};
  [324.6,328.4,332.2,336,349].forEach((z,i)=>{
    crate(z-.9,z+.9,2,2.8,F+.92,F+.98,'#d9b98c');for(const k of [-.8,.76])crate(z+k,z+k+.05,2.3,2.4,F,F+.92,'#2f5a48');
    for(const k of [-.5,.5]){crate(z+k-.2,z+k+.2,3,3.06,F+.6,F+1.15,josInk);if((i+(k>0))%2)person(z+k,2.98,F+.68,['#a8322b','#f0b429','#4d7f5f','#5b7fa6'][i%4],['#8a5a3c','#e3b38c','#5b3a28'][i%3],'#2a2430')}
  });
  [340.4,341.3,344.6,345.6].forEach((z,i)=>person(z,3.9+.3*(i%2),F+.78,['#5d4a8a','#f1e4ca','#2f5d6b','#c56a86'][i],['#e3b38c','#5b3a28','#c08a5e','#8a5a3c'][i],['#4a2f22','#2a2430','#8a5f34','#2a2430'][i]));
  [340.4,341.3,344.6,345.6].forEach((z,i)=>crate(z-.17,z+.17,3.82+.3*(i%2),3.98+.3*(i%2),F,F+.78,'#334560'));
  // The lobby behind the arch.
  const L=josArch.deep,c=josArch.z,h=josArch.w/2;crate(c-h,c+h,L,L+3,arch-.05,arch,'#a9a196');crate(c-h,c+h,L+3,L+3.1,arch,arch+3.2,'#e4cf9f');crate(c-h-.1,c-h,L,L+3,arch,arch+3.2,'#d8bf8c');crate(c+h,c+h+.1,L,L+3,arch,arch+3.2,'#d8bf8c');crate(c-h,c+h,L,L+3,arch+3.15,arch+3.2,'#f3e8cf');
  crate(c-1.9,c-1,L+2.9,L+3,arch,arch+2.1,'#8c2f2a');crate(c+.6,c+1.9,L+2.9,L+3,arch+1,arch+2,'#f4ecd8');
  const geo=new T.BufferGeometry();for(const [k,a] of [['position',pos],['normal',nor],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3));
  const g=group(campus);g.userData.base=0;mesh(g,geo,josLit,0,0,0).castShadow=false;
}
// The red round sign of the dining room: a hat and glasses, a cracked pot, a slice and the year of the professor's debut.
const josBadge=(c,w,h)=>{
  c.fillStyle='#fff8ec';c.beginPath();c.arc(w/2,h/2,w*.49,0,TAU);c.fill();c.fillStyle=josRed;c.beginPath();c.arc(w/2,h/2,w*.455,0,TAU);c.fill();
  c.save();c.scale(w/256,h/256);c.strokeStyle=c.fillStyle='#fff8ec';c.lineWidth=5;c.lineCap='round';
  for(const s of [-1,1]){c.beginPath();c.moveTo(128-52,128-52*s);c.lineTo(128+52,128+52*s);c.stroke()}
  c.beginPath();c.ellipse(128,62,34,7,0,0,TAU);c.fill();c.beginPath();c.moveTo(108,60);c.quadraticCurveTo(110,34,128,38);c.quadraticCurveTo(146,34,148,60);c.fill();
  for(const s of [-1,1]){c.beginPath();c.arc(128+s*13,84,9,0,TAU);c.stroke()}
  c.beginPath();c.moveTo(48,112);c.lineTo(80,112);c.lineTo(76,120);c.quadraticCurveTo(92,148,64,150);c.quadraticCurveTo(36,148,52,120);c.closePath();c.stroke();c.beginPath();c.moveTo(66,122);c.lineTo(60,132);c.lineTo(68,138);c.stroke();
  c.beginPath();c.arc(192,130,20,0,TAU);c.stroke();c.beginPath();c.arc(192,130,9,0,TAU);c.stroke();
  c.font='bold 27px Georgia,serif';c.textAlign='center';c.fillText('1929',128,206);c.restore();
};
// The oval neon of the old dining room, in curly white letters on blue.
const josNeon=(c,w,h)=>{
  c.save();c.fillStyle='#2b49d8';c.beginPath();c.ellipse(w/2,h/2,w/2-3,h/2-3,0,0,TAU);c.fill();c.fillStyle='#14172c';c.beginPath();c.ellipse(w/2,h/2,w/2-13,h/2-12,0,0,TAU);c.fill();
  c.textAlign='center';c.textBaseline='middle';c.font='italic bold '+h*.5+'px Georgia,serif';c.strokeStyle='#5f7cff';c.lineWidth=h*.075;c.lineJoin='round';c.strokeText('Josiah’s',w/2,h*.52,w*.76);c.fillStyle='#fffdf2';c.fillText('Josiah’s',w/2,h*.52,w*.76);c.restore();
};
const josSigns=()=>form('josSigns',()=>{const m=art(512,256,(c)=>{c.save();c.beginPath();c.rect(0,0,320,140);c.clip();josNeon(c,320,140);c.restore();c.save();c.translate(330,10);josBadge(c,170,170);c.restore();c.translate(0,150);letter('JOSIAH’S','#fff6e4',josRed,lettering,42)(c,320,44)},true);return m});
function josSign(parent,kind,x,y,z,w,h){
  const geo=form('josSign'+kind,()=>{const g=new T.PlaneGeometry(),uv=g.attributes.uv,[a,b,c,d]={neon:[0,0,320,140],badge:[330,10,500,180],name:[1,151,319,193]}[kind];for(let i=0;i<4;i++)uv.setXY(i,(i%2?c:a)/512,1-(i<2?b:d)/256);return g});
  const m=mesh(parent,geo,josSigns(),x,y,z,w,h);m.castShadow=false;return m;
}
function josiahsOutside(at,u){
  const F=josFloor,trimSet=surface(chunkAt(josFront,335),'roof'),[mz,mw]=josOpenings[3],c=u(mz),face=(z,v)=>{const g=group(campus,...[at(u(z),v)[0]],0,at(u(z),v)[1],-PI/2);g.userData.base=0;return g};
  // A thin canopy over the way in, its name on the edge, and the neon hanging beside it.
  prism(trimSet,oblong(at,c-mw/2-.5,c+mw/2+.5,-.02,1.5),F+3.02,F+3.2,josInk);prism(trimSet,oblong(at,c-mw/2-.52,c+mw/2+.52,1.42,1.54),F+2.98,F+3.42,josRed);
  josSign(face(mz,1.56),'name',0,F+3.2,0,3.2,.42);
  for(const s of [-1,1])prism(trimSet,oblong(at,c+s*(mw/2+.4)-.03,c+s*(mw/2+.4)+.03,-.02,1.46),F+3.62,F+3.68,josInk,false);
  const arm=u(339.6);prism(trimSet,oblong(at,arm-.04,arm+.04,0,1.35),F+3.9,F+3.98,josInk);
  const g=group(campus,...[at(arm,.78)[0]],0,at(arm,.78)[1]);g.userData.base=0;for(const a of [0,PI])josSign(group(g,0,0,0,a),'neon',0,F+3.3,.03,1.35,.62);
  josSign(face(346.05,.06),'badge',0,F+1.75,0,1.05,1.05);
  for(const z of [323.2,327.6,332.8,338.2,347.3])quadGlobe(at(u(z),.2),F+2.25,.15);
  for(const [z,w] of josOpenings)kept.push([josFront-1.2,z,w/2+.7],[josFront-2.6,z,1]);kept.push([josFront-1.5,josArch.z,3.4],[josFront-1.4,347,1.6]);
  // At night light falls through the glass onto the terrace.
  const pos=[],P=(z,w,k,s)=>{const x=josFront-.1-k*3.1,q=z+s*w*(.5+k*.32);return [x,elevation(x,q)+.075,q]};
  for(const [z,w] of josOpenings)for(let k=0;k<4;k++)for(let j=0;j<4;j++){const [a,b,c,d]=[[k,j],[k,j+1],[k+1,j+1],[k+1,j]].map(([m,n])=>P(z,w,m/4,n/2-1));pos.push(...a,...b,...c,...a,...c,...d)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const light=group(campus);light.userData.base=0;josPool=mesh(light,geo,josPoolMat,0,0,0);josPool.castShadow=false;
}
const josPoolMat=new T.MeshBasicMaterial({color:'#ffb867',transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide});let josPool;
// The gate on Thayer Street: brick piers under granite, globes on the two beside the walk, and iron leaves that stand open.
function quadGate(){
  const set=hallSurface(243,307),trim=surface(chunkAt(243,307),'roof'),pier=(x,z,h,globe)=>{
    const y=elevation(x,z),r=.42,q=sunwise(oblong(axes(x,z),-r,r,-r,r));prism(trim,sunwise(oblong(axes(x,z),-r-.06,r+.06,-r-.06,r+.06)),y-.4,y+.32,'#a9a59b');
    eachEdge(q,(a,b)=>hallWall(set,a,b,y,y+h,quadBrick,1));prism(trim,sunwise(oblong(axes(x,z),-r-.05,r+.05,-r-.05,r+.05)),y+h,y+h+.5,'#b5b1a6');
    if(!globe)taper(trim,oblong(axes(x,z),-r-.05,r+.05,-r-.05,r+.05),y+h+.5,y+h+.68,.3,'#b5b1a6');else quadGlobe([x,z],y+h+.86,.32);
    solidPart(q,y-.5,h+1);
  };
  for(const [z,s] of [[304.5,-1],[309.1,1]]){
    pier(242.9,z,2.35,true);pier(242.9,s<0?303.05:311.55,2.1,false);
    const o=z-s*.1,a=[243.45,o+s*.25],b=[246.1,o+s*.75];ironRail(a,b,elevation(...a),elevation(...b),2.15);
  }
  const plate=group(campus,242.46,0,304.5,-PI/2);sheetPlane(plate,sheetFace(180,150,(c,w,h)=>{c.fillStyle='#22262b';c.fillRect(0,0,w,h);c.fillStyle='#d9b260';c.textAlign='center';c.font='bold 27px Georgia,serif';['VARTAN','GREGORIAN','QUAD'].forEach((t,i)=>c.fillText(t,w/2,42+i*32,w-16));c.font='14px Georgia,serif';c.fillText('BROWN UNIVERSITY',w/2,133)}),0,1.62,0,.64,.54);
}

// ---------- The dining room
// Dinner is from six in the evening until two at night (Brown Dining). By day the lights are low and the grill is cold.
const josOpen=()=>state.hour>=18||state.hour<2;
interiors.jos={door:{x:283.3,z:342.9},loc:'jos',name:'Josiah’s',icon:'star',subtitle:'Vartan Gregorian Quad',action:'Step up to the counter',width:9.4,depth:13,height:4.9,build:buildJosiahs,inspect:josCounter};
const josFills=['Pickles','Chicken','Slaw','Cheese','Top bun'],josTints=['#8b9c35','#b9561f','#cfd58a','#ffc122','#e39a45'];
// One layer of a sandwich, drawn on top of what is there. Gives how high the next one goes.
function josLayer(g,i,y){
  if(i===0)for(const [x,z] of [[-.09,.05],[.1,.07],[.01,-.1]])cyl(g,'#8b9c35',x,y+.02,z,.09,.04);
  if(i===1){cyl(g,'#b9561f',0,y+.045,0,.235,.09,.215,9);cyl(g,'#dd8230',.03,y+.09,-.02,.17,.02,.16,7)}
  if(i===2)for(let k=0;k<7;k++)box(g,k%2?'#cfd58a':'#f3efc6',cos(k*2.4)*.13,y+.03,sin(k*2.4)*.13,.17,.05,.07).rotation.y=k*1.1;
  if(i===3)box(g,'#ffc122',0,y+.015,0,.4,.03,.4).rotation.y=.4;
  if(i===4){ball(g,'#e39a45',0,y+.02,0,.24,.15,.24);for(let k=0;k<6;k++)ball(g,'#fff1c9',cos(k*2.4)*.12,y+.145-.02*(k%2),sin(k*2.4)*.12,.018)}
  return y+[.045,.1,.06,.035,.17][i];
}
function josTray(parent,x,y,z,layers=[],size=1){
  const g=group(parent,x,y,z);g.scale.setScalar(size);box(g,'#a8322b',0,.02,0,.86,.04,.62);box(g,'#fbf3df',0,.045,0,.56,.012,.5);cyl(g,'#d98735',0,.085,0,.235,.07,.22);
  let top=.12;for(const i of layers)top=josLayer(g,i,top);return g;
}
const josGlow=color=>form('josGlow'+color,()=>new T.MeshBasicMaterial({color}));
const josFlat=(name,w,h,draw)=>form('josFlat'+name,()=>art(w,h,draw,true));
function josMenu(k,open){
  const lists=[['FROM THE GRILL','Spicy With','Spicy Without','Double With','The Carberry','Grilled Cheese'],['AND THE REST','Fries · Onion rings','Quesadilla','Salad your way','Soup in a bread bowl','Milkshakes']][k];
  return josFlat('menu'+k+open,512,256,(c,w,h)=>{
    c.fillStyle='#191c22';c.fillRect(0,0,w,h);c.strokeStyle=open?josRed:'#5a5f6a';c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);c.textAlign='center';c.textBaseline='middle';
    lists.forEach((t,i)=>{c.font='bold '+(i?29:33)+'px '+lettering;c.fillStyle=open?i?'#fff3dc':'#ffc72c':'#7d8089';c.fillText(t,w/2,42+i*38+(i?5:0),w-50)});
  });
}
function buildJosiahs(r){
  const g=r.geometry,w=r.width,d=r.depth,h=r.height,open=josOpen(),day=state.hour>6&&state.hour<19,navy='#465672',dark='#262c38',steel='#b9bec4',seats=['#8fbf3a','#23272f'];
  r.spawn=7.4;r.angle=.02;r.open=open;r.lift=1.5;
  commonShell(r,navy,dark,'#9b968d','#8f8a81');
  // Black tile down the middle, slats of maple between dark beams, long white lamps under them.
  plane(g,form('josTile',()=>{const m=art(256,256,c=>{c.fillStyle='#1d2025';c.fillRect(0,0,256,256);c.fillStyle='#2b2f36';for(let i=0;i<8;i++)for(let j=0;j<4;j++)c.fillRect(j*64+(i%2)*32+2,i*32+2,60,28)});m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(2,8);return m}),0,.012,3.2,2.9,19.4,true);
  for(let z=-4;z<=12;z+=4){box(g,dark,0,h-.16,z,w*2,.32,.34);if(z<12)for(let i=0;i<9;i++)box(g,i%2?josOak:'#d8ad76',0,h-.08,z+.42+i*.4,w*2,.09,.25)}
  for(const x of [-5.4,5.4])for(let z=-2;z<=10;z+=4){box(g,open||!day?josGlow('#fff7e4'):white,x,3.95,z,.13,.08,2.6);for(const k of [-1,1])cyl(g,iron,x,4.35,z+k,.012,.8)}
  // French doors to the terrace on the west, red lamps with two globes between them.
  for(const z of [-2.6,1.9,6.4]){quadWindow(g,w-.1,1.72,z,-PI/2,2.7,3.05,white,day);for(const s of [-1,1])box(g,white,w-.13,1.72,z+s*.05,.1,3,.07)}
  for(const z of [-.35,4.15,8.7]){const l=group(g,w-.14,2.55,z,-PI/2);box(l,josRed,0,0,.05,.16,.34,.1);for(const s of [-1,1]){rod(l,josRed,[0,0,.08],[s*.2,.1,.2],.022);ball(l,open?josGlow('#fff0cf'):white,s*.2,.2,.2,.11)}}
  // The wall of leaves with its photograph, the red round sign, and the booths.
  for(let i=0;i<150;i++){const z=6.1+(i*.618%1)*5.6,y=.35+(i*.381%1)*4;ball(g,['#4f7a3a','#6c9a4a','#3c6431'][i%3],-w+.1,y,z,.05,.17,.24,0).rotation.x=i}
  {const f=group(g,-w+.3,2.2,8.9,PI/2);box(f,josInk,0,0,0,1.9,2.4,.08);plane(f,josFlat('photo',256,320,(c,W,H)=>{c.fillStyle='#d9d5cb';c.fillRect(0,0,W,H);c.fillStyle='#a9a59b';c.fillRect(0,210,W,110);c.fillStyle='#3a3a3c';c.beginPath();c.ellipse(128,300,78,120,0,0,TAU);c.fill();c.beginPath();c.ellipse(128,140,33,42,0,0,TAU);c.fill();c.fillStyle='#1f1f21';c.beginPath();c.ellipse(128,112,58,11,0,0,TAU);c.fill();c.fillRect(96,70,64,42)}),0,0,.05,1.7,2.2)}
  josSign(group(g,3.1,2.9,d-.22,PI),'badge',0,0,0,1.5,1.5);
  for(const z of [-3.2,-.6,2,4.6]){
    for(const s of [-1,1]){if(z<4.6||s<0){box(g,'#2b3c66',-w+1.15,.45,z+s*1.12-.02,2.1,.16,.5);box(g,'#23314f',-w+1.15,.72,z+s*1.36,2.1,1.35,.12)}}
    if(z<4.6){cyl(g,iron,-w+1.15,.38,z,.06,.76);box(g,'#d9b98c',-w+1.1,.79,z,1.9,.07,.86);roomBlock(r,-w+1.1,z,2.3,2.6,1.4)}
  }
  roomBlock(r,-w+1.1,4,2.3,1.6,1.4);
  // High tables with stools on one side of the aisle, round ones with green chairs on the other.
  for(const [i,z] of [-2.2,2,6.2].entries()){
    const x=5.7;box(g,'#d9b98c',x,1.06,z,2.5,.09,.92);box(g,'#c19a68',x,1,z,2.4,.05,.82);for(const s of [-1,1])for(const k of [-1,1])box(g,'#2f5a48',x+s*1.1,.5,z+k*.34,.07,1,.07);
    for(const s of [-1,1])for(const k of [-1,1]){const X=x+s*.6,Z=z+k*.86;cyl(g,josInk,X,.72,Z,.21,.07);for(const a of [-1,1])rod(g,josInk,[X+a*.09,.7,Z],[X+a*.17,0,Z],.018)}
    shade(g,x,z,4,3);roomBlock(r,x,z,2.7,2.1,1.1);
    if(open)for(const [s,k] of [[-1,1],[1,-1],[1,1]].slice(0,2+i%2)){const one=student(g,x+s*.6,z+k*.8,k>0?PI:0,0,true);one.g.position.y=.28}
    if(open||i===1)josTray(g,x-.55,1.1,z+.1,[0,1,2,3,4],.62);
  }
  for(const [i,z] of [-.9,3.9].entries()){const x=-3.6;cyl(g,josInk,x,.4,z,.07,.8);cyl(g,josInk,x,.03,z,.4,.06);cyl(g,'#f5f1e6',x,.81,z,.72,.06,.72,24);for(const a of [0,PI*.5,PI,PI*1.5])tableChair(g,x+sin(a)*1.15,z+cos(a)*1.15,a+PI,seats[0]);shade(g,x,z,3.4,3);roomBlock(r,x,z,2.9,2.9,1.1);if(open){student(g,x,z+1.12,PI,0,true);student(g,x-1.12,z,PI/2,0,true);josTray(g,x+.1,.84,z+.2,[1,3,4],.62)}}
  // The lounge by the door.
  box(g,'#6f7443',5.9,.42,10.9,3,.42,1);box(g,'#646a3b',5.9,.9,11.4,3,.8,.25);for(const s of [-1,1])box(g,'#646a3b',5.9+s*1.5,.62,10.9,.22,.66,1.1);cyl(g,josOak,5.9,.36,9.4,.5,.06);cyl(g,iron,5.9,.18,9.4,.05,.36);roomBlock(r,5.9,10.6,3.4,3,1.1);
  {const m=group(g,-3.4,0,12.2,PI);box(m,'#3f9c5a',0,1.05,0,1.15,2.1,.85);box(m,'#e9f5e2',0,1.35,.44,.9,1,.03);plane(m,label('ICE CREAM','#fff8ec','#3f9c5a',86),0,1.96,.45,1,.25);for(let i=0;i<3;i++)cyl(m,['#f7abb2','#8a5a3c','#fff3c6'][i],-.28+i*.28,1.35,.47,.08,.3,.1);roomBlock(r,-3.4,12.3,1.3,1,2.2)}
  // The servery: a counter under a dark beam that carries the neon and the menu.
  box(g,dark,0,.5,-6.55,15.4,1,1.25);box(g,steel,0,1.02,-6.55,15.6,.07,1.36);for(let x=-7.4;x<=7.5;x+=.62)box(g,josRed,x,.5,-5.9,.5,.8,.05);box(g,'#f2ead6',0,.92,-5.9,15.4,.09,.07);
  box(g,dark,0,4.2,-5.2,w*2,1.4,.5);roomBlock(r,0,-9,w*2,7.4,1.1);
  josSign(group(g,0,4.17,-4.92),'neon',0,0,0,2.9,1.3);
  for(const s of [-1,1])plane(g,josMenu(s<0?0:1,open),s*4,4.17,-4.93,3.7,1.24);
  for(const [y,c] of [[3.46,'#ff4a38'],[3.38,'#37d67a']])box(g,open?josGlow(c):'#6d5a58',0,y,-4.94,w*2-.2,.045,.04);
  for(let x=-6;x<=6;x+=1.5){cyl(g,iron,x,3.05,-6.6,.014,.9);cyl(g,'#c9402f',x,2.55,-6.6,.23,.22,.08);ball(g,open?josGlow('#ff9d4d'):white,x,2.45,-6.6,.09)}
  // White tiles, the hood, the fryers and the griddle at the back; fridges to the left, shakes and soda to the right.
  plane(g,form('josWall',()=>{const m=art(128,128,c=>{c.fillStyle='#b9b5aa';c.fillRect(0,0,128,128);c.fillStyle='#f1ede2';for(let i=0;i<4;i++)for(let j=0;j<3;j++)c.fillRect(j*64-(i%2)*32+2,i*32+2,60,28)});m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(16,4);return m}),0,1.7,-d+.13,w*2,3.4);
  box(g,steel,0,2.95,-12.5,7,.7,.9);box(g,'#8f959c',0,2.55,-12.4,7.2,.12,1.1);for(const [x,c] of [[-2.6,'#8f959c'],[0,'#4a4d52'],[2.6,'#8f959c']]){box(g,steel,x,.45,-12.5,2.4,.9,.85);box(g,c,x,.93,-12.5,2.3,.06,.8)}
  for(const s of [-1,1])box(g,'#e2b35a',2.6+s*.5,.98,-12.5,.7,.06,.5);
  for(const x of [-8.5,-7.2]){box(g,steel,x,1.15,-12.45,1.2,2.3,.95);box(g,open?josGlow('#e8f6ff'):'#7f95a3',x,1.3,-11.96,.96,1.7,.03);for(let i=0;i<12;i++)cyl(g,['#c0392b','#f0b429','#5b7fa6','#fbf3df'][i%4],x-.33+i%4*.22,.75+floor(i/4)*.5,-11.9,.06,.26,.05)}
  for(const [x,c] of [[6.7,'#f4e3e0'],[7.6,'#f7abb2'],[8.4,'#8a5a3c']]){cyl(g,steel,x,1.2,-6.55,.13,.3);cyl(g,c,x,1.5,-6.55,.13,.34,.15);cyl(g,josRed,x,1.72,-6.55,.02,.16)}
  box(g,josInk,-6.6,1.35,-6.6,.9,.62,.5);box(g,open?josGlow('#ffcf6b'):'#5b5f66',-6.6,1.42,-6.33,.76,.36,.02);
  // The cook's table, where the shift is worked: a griddle in the middle, tubs to either side.
  box(g,steel,0,.44,-8.5,4.5,.88,1);box(g,'#33363b',0,.9,-8.5,1.9,.06,.86);
  for(const [x,i] of [[-1.98,0],[-1.32,2],[1.32,3],[1.98,4]]){box(g,'#8f959c',x,.9,-8.5,.58,.07,.74);for(let k=0;k<5;k++){const t=group(g,x+(k%2?.12:-.12),.93,-8.72+k*.11);t.scale.setScalar(.62);josLayer(t,i,0)}}
  if(open){student(g,-5.6,-7.9,0);student(g,2.6,-11.5,PI);roomBlock(r,2.1,-4.3,.8,.8,1.5)}
  else plane(g,label('OPEN 6 PM – 2 AM','#fff6e4',josRed,58),0,1.28,-5.95,1.7,.42);
  if(!open){student(g,5.1,-1.4,PI,0,true).g.position.y=.28}
  // Who stands in line, and what the late shift puts on the counter.
  r.queue=group(r.effect);if(open)[[2,-4.4],[2.7,-3.4],[2.1,-2.5]].forEach(([x,z],i)=>student(r.queue,x,z,PI+(i-1)*.2));
  roomLamp(r,0,3.6,2.5,open?'#ffe6bd':'#e6eeff',open?24:7,17);roomLamp(r,0,3,-8.5,open?'#ffd9a4':'#cfdcf0',open?20:3,10);if(open)roomLamp(r,-6,3.5,7,'#ffd2a0',9,11);
  r.update=dt=>{if(r.shift)r.shift(dt);else if(prefs.motion&&open)r.queue.children.forEach((o,i)=>o.rotation.y=PI+sin(state.time*.6+i*2)*.22)};
}
// ---------- At the counter: something to carry out, and the way behind it
const josFood=[['Spicy With','Spicy chicken under melted cheese. The one to order.',[0,1,2,3,4]],['Grilled cheese','Two slices, straight off the griddle.',[3,3,4]],['Fries','A paper boat, still too hot.'],['Milkshake','Thick enough to hold the straw up.']];
function josCounter(){
  if(inLab())return;
  if(!josOpen()){
    panel('counter','The grill is cold','Josiah’s · Dinner from 6 PM to 2 AM',`<p>Jo’s keeps the hours of the people who eat here. By day it is a quiet room to read in, and at night there is a line.</p>
      <button class="primary" id="waitDinner">Wait until 9 PM ${icon('moon',17)}</button><button class="sub" id="workShift">Work the late shift ${icon('star',17)}</button>`);
    $('waitDinner').onclick=()=>josEvening(21,true);
  }else{
    panel('counter','What’ll it be?','Josiah’s · Open until 2 AM',`<div class="courseList">${josFood.map(([name,text],i)=>`<button class="courseLink" data-food="${i}">${icon(i===3?'cup':'star',22)}<span>${name}<small>${text}</small></span></button>`).join('')}</div>
      <p class="small">“With” means cheese.</p><button class="sub" id="workShift">Work the late shift ${icon('star',17)}</button>`);
    for(const b of document.querySelectorAll('[data-food]'))b.onclick=()=>{const i=+b.dataset.food;endActivity();josMeal={i,from:state.time,bites:0};fx('stamp');toast(josFood[i][0]+' to go! It won’t last long.','paw',3200)};
  }
  $('workShift').onclick=()=>fieldwork(courses.find(c=>c.id==='jos'));
}
// Jo's at another hour. `stay` keeps the hour outside too.
function josEvening(hour,stay){
  if(state.activity)endActivity();
  const before=state.hour;state.hour=hour;visit('jos');
  if(!stay)state.activity.initial.hour=before;
}
// What Bruno carries in the right paw. It goes in three bites.
let josMeal=null,updateJos=()=>{};
function prepareJos(){
  const bites=josFood.map(([,,layers],i)=>{const all=group(avatar,.7,.66,.06);all.visible=false;all.name='food'+i;return [0,1,2].map(n=>{
    const g=group(all),k=1-n*.26;
    if(layers){let y=.02;cyl(g,'#fbf3df',0,-.06,0,.2,.16,.27);cyl(g,'#d98735',0,.03,0,.235,.07,.22);y=.06;for(const l of layers)y=josLayer(g,l,y)}
    else if(i===2){box(g,josRed,0,0,0,.36,.22,.2);for(let j=0;j<9;j++)box(g,'#f0c04f',-.14+j%5*.07,.17+j%3*.04,j>4?.05:-.05,.045,.26,.045).rotation.z=(j%3-1)*.16}
    else{cyl(g,'#f7d6d9',0,0,0,.11,.36,.15);ball(g,'#fffaf0',0,.2,0,.15,.09,.15);cyl(g,josRed,.05,.32,0,.018,.26);ball(g,josRed,-.03,.29,.02,.045)}
    g.scale.set(k,1-n*.12,1);fuse(g);return g})});
  const folk=[[281.5,319.5,0],[281.5,326,1],[281.5,332.5,0],[281.5,332.5,1]].map(([x,z,k])=>{const a=[.5,2.5][k];return [x+sin(a)*1.12,z+cos(a)*1.12,a+PI+.1,true]}).concat([[280.4,344.9,1.1],[281.3,345.4,-2],[283.2,337.3,-PI/2]]).map(([x,z,a,sit])=>{const s=student(dynamic,x,z,a,0,sit);s.g.position.y=elevation(x,z);s.g.visible=false;return s});
  return ()=>{
    const night=josOpen()&&!state.activity&&hypot(player.x-josFront,player.z-335)<95;for(const s of folk)s.g.visible=night;josPoolMat.visible=state.hour<6||state.hour>=19.25;
    const age=josMeal?state.time-josMeal.from:0;
    if(age>75&&!state.activity){toast(josFood[josMeal.i][0]+' · Gone in three bites','check');josMeal=null}
    bites.forEach((list,i)=>{const mine=josMeal&&josMeal.i===i&&!state.activity&&!state.mode,n=mine?clamp(floor(age/25),0,2):0;list[0].parent.visible=!!mine;list.forEach((g,k)=>g.visible=k===n);if(mine&&n!==josMeal.bites){josMeal.bites=n;note(180,.08);note(140,.1,.09)}});
  };
}

// ---------- The late shift. Ten people before closing, up to three at the counter at once, each with a sandwich in
// mind and only so much patience. The recipe is on the ticket the first time a dish is ordered. After that it has to
// be known. Chicken comes off the griddle: raw, ready, then burnt.
const josDishes={with:['Spicy With',[0,1,2,3,4]],cheese:['Grilled Cheese',[3,3,4]],without:['Spicy Without',[0,1,2,4]],carberry:['The Carberry',[3,2,1,0,4]],double:['Double With',[1,3,1,3,0,4]],nighter:['All-Nighter',[1,0,1,2,3,4]]};
const josShift={n:10,cook:3.4,good:9,places:3,x:[1.5,0,-1.5],most:1240};
function josCrowd(){return ['with','cheese','without','with','carberry',...shuffle(['double','with','nighter','without','carberry'])]}
function buildSandwich(c){
  const rec=feats[studyId('jos')],best=studyBest('jos'),old=earlier(oldRecords.find(r=>r[0]==='study-jos'));
  if(state.activity?.room?.loc!=='jos'||!state.activity.room.open)josEvening(23.4);
  const r=state.activity.room;if(r.shift)josStop(r);
  panel('fieldwork','The late shift','Food & community · Jo’s',`
    <p>Ten people want to eat before closing. Stack each order from the bottom up. “With” means cheese.</p>
    <p class="small">A ticket shows the recipe the first time a dish comes up. After that, you know it. Keep chicken on the griddle, but not for too long, and serve without a slip to build a streak.</p>
    ${best===undefined?'':`<p class="small">Best ${best}%</p>`}${old?`<p class="small">${old}</p>`:''}
    <button class="primary" id="startShift">Tie on the apron ${icon('arrow',17)}</button>`);
  $('startShift').onclick=()=>{closePanel();startShift(c,r)};$('startShift').focus({preventScroll:true});
}
function josStop(r){r.shift=null;r.lens=null;r.queue.visible=true;r.stage?.removeFromParent();r.stage=null;state.locked=false;$('shift')?.remove();$('roomAction').hidden=false;$('score').textContent=r.subtitle;document.body.classList.remove('locked');teleport(0,-3.6,0);clearInput()}
function startShift(c,r){
  const S=josShift,easy={gamepad:1.25,touch:1.12}[state.input]||1,known=new Set(),crowdOf=josCrowd(),slots=Array(S.places).fill(null),grill=[S.cook*.6,null,null],still=()=>!prefs.motion;
  let came=0,done=0,points=0,streak=0,pick=0,wait=.6,clean=0,burnt=0,lostOnes=0,over=0,now=0,pace=0;
  state.locked=true;document.body.classList.add('locked');clearInput();r.queue.visible=false;teleport(-3.35,-8.1,2.75);
  const stage=r.stage=group(r.effect),faces=[...Array(6)].map(()=>{const s=student(stage,0,-5.1,PI);s.g.visible=false;return s}),leaving=[];
  const chicken=grill.map((_,i)=>{const g=group(stage,-.58+i*.58,.93,-8.5);const raw=cyl(g,'#e9a58c',0,.04,0,.22,.08,.2,9),ok=cyl(g,'#b9561f',0,.05,0,.23,.1,.21,9),bad=cyl(g,'#2a2220',0,.04,0,.2,.08,.18,9);const steam=group(g);for(let k=0;k<3;k++)ball(steam,'#f4efe4',(k-1)*.07,.3+k*.16,0,.05+k*.02);return {g,raw,ok,bad,steam}});
  r.lens=()=>{
    // The whole line has to fit, on a phone held upright too.
    const tall=camera.aspect<1,fov=clamp(2*atan2((tall?1.95:3.4)/5.4,camera.aspect)*180/PI,46,96);avatar.visible=!state.hideBear&&!tall;
    camera.position.set(0,2.95,-11.75);
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.rotation.order='YXZ';camera.rotation.set(tall?-.24:-.23,PI,0);
  };
  $('roomAction').hidden=true;
  $('mechanic').insertAdjacentHTML('beforeend',`<div id="shift"><div id="tickets">${slots.map((_,i)=>`<button class="ticket" id="ticket${i}"></button>`).join('')}</div><p id="ticket" role="status"></p>
    <div class="line">${josFills.map((s,i)=>`<button class="fill${i}" id="fill${i}"></button>`).join('')}<button id="grill"></button></div></div>`);
  josFills.forEach((s,i)=>{inputText('fill'+i,e=>e.innerHTML='<span>'+s+'</span>'+keyChip(i+1,'←↑↓→A'[i]));onPress($('fill'+i),()=>act(i))});
  inputText('grill',e=>e.innerHTML='<span>Griddle<i><b></b><b></b><b></b></i></span>'+keyChip('6','Y'));onPress($('grill'),()=>act(5));
  slots.forEach((_,i)=>onPress($('ticket'+i),()=>{if(slots[i])choose(i)}));
  const tell=t=>say('ticket',t),total=()=>say('score',min(done+1,S.n)+' of '+S.n+' · '+points+' points'+(streak>1?' · ×'+(1+min(streak,5)*.06).toFixed(2):''));
  const ready=()=>grill.reduce((a,t,i)=>t!==null&&t>=S.cook&&t<S.cook+S.good&&(a<0||t>grill[a])?i:a,-1);
  function draw(i){
    const s=slots[i],e=$('ticket'+i);e.disabled=!s;e.classList.toggle('on',!!s&&pick===i);
    if(!s){e.innerHTML='';e.setAttribute('aria-label','No order');return}
    e.innerHTML='<strong>'+s.name+'</strong><span class="stack">'+s.order.map((l,k)=>k<s.level?`<i class="fill${l} done">${josFills[l]}</i>`:s.shown?`<i class="fill${l}">${josFills[l]}</i>`:'<i>?</i>').join('')+'</span><span class="meter"><i></i></span>';
    e.setAttribute('aria-label',s.name+(s.shown?': '+s.order.map(l=>josFills[l]).join(', '):', recipe from memory')+'. '+s.level+' of '+s.order.length+' on');
  }
  function choose(i){pick=i;slots.forEach((_,k)=>draw(k));share()}
  function next(from=pick){let b=-1;slots.forEach((s,i)=>{if(s&&(b<0||s.left<slots[b].left))b=i});if(b>=0)choose(b);else{pick=from;share()}}
  const share=()=>{const s=slots[pick];Object.assign(lab||{},{order:s?.order||null,level:s?.level||0,round:s?s.n:-1})};
  function arrive(){
    const i=[1,0,2].find(k=>!slots[k]),key=crowdOf[came],[name,order]=josDishes[key],shown=!known.has(key);known.add(key);
    // Patience: a third less at the end of the night than at the start.
    const time=(24-came*.5+order.length*1.7+(shown?2.5:0))*easy,body=faces.find(f=>!f.g.visible);
    const s=slots[i]={n:came,name,order,shown,time,left:time,level:0,slips:0,body,x:S.x[i],top:.12,in:0};
    s.tray=josTray(stage,s.x,1.06,-6.55);body.g.visible=true;body.g.position.set(s.x,0,still()?-5.1:-3.4);body.g.rotation.y=PI;body.hands[1].rotation.z=0;
    came++;wait=(came<5?8.4-came*.4:6)*easy;note(660,.12,0,'sine',.05);note(880,.16,.09,'sine',.05);
    if(slots.filter(Boolean).length===1)choose(i);else draw(i);
    tell(name+(shown?' · New on the board: '+order.map(l=>josFills[l].toLowerCase()).join(', '):' · You know this one'));
  }
  function leave(i,ok){
    const s=slots[i];slots[i]=null;done++;leaving.push({body:s.body,ok,t:0,x:s.x});s.tray.removeFromParent();draw(i);
    if(still()){s.body.g.visible=false;leaving.pop()}
    wait=min(wait,slots.some(Boolean)?wait:.7);total();if(i===pick||!slots[pick])next();else share();if(done===S.n)over=1.3;
  }
  function lose(i,text){const s=slots[i];lostOnes++;streak=0;s.body.hands[1].rotation.z=0;fx('miss');cue(text,'bad');tell(s.name+' · '+text);leave(i,false)}
  function serve(i){
    const s=slots[i],used=1-s.left/s.time,mark=max(25,round(100-14*s.slips-72*max(0,used-.2)));
    streak=s.slips?0:streak+1;const got=round(mark*(1+min(streak,5)*.06));points+=got;clean+=!s.slips;
    if(s.slips)fx('switch');else chime(streak);cue(s.slips?'Served · '+got:streak>2?streak+' in a row · '+got:'Perfect · '+got,streak>2?'great':'good');tell(s.name+' served · '+got+' points');leave(i,true);
  }
  function lay(){
    let i=grill.findIndex(t=>t!==null&&t>=S.cook+S.good);
    if(i>=0){grill[i]=null;note(120,.14,0,'triangle');tell('Scraped off the burnt one');return}
    i=grill.indexOf(null);if(i<0){tell('The griddle is full');return}
    grill[i]=0;note(210,.09,0,'sawtooth',.03);note(190,.2,.05,'sawtooth',.02);
  }
  function act(i){
    if(!inLab()||state.panel||over||now<.05)return;
    if(i===5){lay();return}
    if(i===6||i===7){for(let k=1;k<3;k++){const j=(pick+(i===6?3-k:k))%3;if(slots[j]){choose(j);return}}return}
    const s=slots[pick];if(!s||i>4)return;
    const want=s.order[s.level],e=$('ticket'+pick);
    if(want!==i){
      s.slips++;s.shown=true;streak=0;fx('miss');draw(pick);total();jolt(e);
      if(s.slips===3)lose(pick,'Sent back');else tell('Not '+josFills[i].toLowerCase()+' · '+josFills[want]+' goes next');return;
    }
    if(i===1){const g=ready();if(g<0){note(150,.12,0,'triangle');tell(grill.some(t=>t!==null&&t<S.cook)?'The chicken needs a moment':'No chicken ready · Lay some on the griddle');return}grill[g]=null}
    s.top=josLayer(s.tray,i,s.top);s.level++;note(262*1.12**s.level,.2);
    if(s.level===s.order.length)serve(pick);else{draw(pick);share()}
  }
  function tick(dt){
    if(state.panel||state.photo||document.hidden)return;
    now+=dt;if(over){if((over-=dt)<=0){finish();return}}
    // Word gets round: the longer the streak, the sooner the next one comes. The third place is only used on a streak.
    if(came<S.n&&(wait-=dt*(1+min(streak,6)*.16))<=0&&slots.filter(Boolean).length<(streak>1?3:2))arrive();
    grill.forEach((t,i)=>{if(t===null)return;const u=grill[i]=t+dt;if(t<S.cook&&u>=S.cook){note(988,.1,0,'sine',.04)}if(t<S.cook+S.good&&u>=S.cook+S.good){burnt++;tell('Something is burning on the griddle');note(110,.3,0,'triangle',.06)}});
    slots.forEach((s,i)=>{if(!s||over)return;s.left-=dt;if(s.left<=0)lose(i,'Walked out')});
    show(dt);
  }
  function show(dt){
    slots.forEach((s,i)=>{if(!s)return;const u=s.left/s.time,m=$('ticket'+i).querySelector('.meter');if(m){m.firstChild.style.width=clamp(u,0,1)*100+'%';m.classList.toggle('low',u<.35)}
      const g=s.body.g,go=still()?1:1-Math.exp(-dt*7);g.position.z+=(-5.1-g.position.z)*go;s.body.hands[1].rotation.z=u<.35?-2.5+(still()?0:.3*sin(now*11)):0;g.position.y=u<.35&&!still()?abs(sin(now*8))*.05:0;s.tray.scale.setScalar(i===pick?1.12:1)});
    for(let k=leaving.length-1;k>=0;k--){const l=leaving[k],g=l.body.g;l.t+=dt;g.rotation.y=l.t<.35&&l.ok?PI:PI+min(1,(l.t-.2)*4)*PI*.9;g.position.y=l.ok?abs(sin(l.t*9))*.16*max(0,1-l.t):0;if(l.t>.35){g.position.z+=dt*3.4;g.position.x+=dt*.5}if(l.t>1.5){g.visible=false;g.position.y=0;leaving.splice(k,1)}}
    const lamps=$('grill').querySelectorAll('b');
    chicken.forEach((o,i)=>{const t=grill[i],k=t===null?-1:t<S.cook?0:t<S.cook+S.good?1:2;o.g.visible=k>=0;lamps[i].className=['','raw','ok','bad'][k+1];lamps[i].style.setProperty('--u',k===0?t/S.cook:1);if(k<0)return;o.raw.visible=k===0;o.ok.visible=k===1;o.bad.visible=k===2;o.steam.visible=k>0;if(!still())o.steam.position.y=(now*.6+i*.3)%.4});
    if(!still()){const hop=max(0,1-(now-pace)*2.2);if(leaving.some(l=>l.ok&&l.t<.05))pace=now;player.lift=hop>0&&hop<1?sin(hop*PI)*.35:0}
  }
  function finish(){
    lab=null;player.lift=0;josStop(r);
    finishStudy(c,(lostOnes?S.n-lostOnes+' of '+S.n+' people fed':'All ten people fed')+' and '+(clean===S.n?'not one slip.':clean+' without a slip.')+' At Jo’s, the late-night line can be as much of a social event as the meal.',min(100,points/S.most*100),
      lostOnes?'Someone left hungry. The bar on a ticket is their patience: turn to the shortest one first.':burnt>1?'Burnt chicken costs a sandwich. Lay two on, and a third when the first comes off.':clean<S.n-2?'Say each new recipe to yourself once. From the second time on, the ticket keeps it to itself.':'Lay chicken on while you stack, so that it is ready before anyone asks.');
  }
  startLab($('shift'),{tick,act,keys:['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','ArrowLeft','ArrowRight'],pads:[14,12,13,15,0,3,4,5],info:()=>({came,done,points,streak,pick,slots,grill,over,S})});
  r.shift=()=>{};slots.forEach((_,i)=>draw(i));total();tell('The door opens at any second');focusScene();
}
