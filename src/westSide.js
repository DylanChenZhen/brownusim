// Houses that Brown uses to the south, west and east of the Greens, made to look like themselves: their doorways,
// porches and flights of steps, and what else tells one from the next. After photographs. Everything here stands on a
// hall that halls.js has just raised.
const westWhite='#efe8da',westStone='#c3bbae',westBrown='#85553f',westIron='#2b2a2e',westGlass='#31475a';
// The door of a hall whose front is drawn here.
const westOwn={kind:'own',leaf:null};
// In the frames below `f` runs along a wall (u) and out of it (v).
const westPoint=f=>(u,y,v)=>{const [x,z]=f(u,v);return [x,y,z]};
const westBox=({trimSet},f,[u,U],[v,V],y,Y,c,lid)=>prism(trimSet,oblong(f,u,U,v,V),y,Y,c,lid);
const westGround=(f,us,v)=>us.map(u=>elevation(...f(u,v)));
function westSolid(hall,f,us,vs,y,Y,c){westBox(hall,f,us,vs,y,Y,c);return solidPart(oblong(f,...us,...vs),y,Y-y)}
// Something overhead from y up to Y: free to walk under, solid to land on.
function westOver(f,[u,U],[v,V],y,Y){
  const q=oblong(f,u,U,v,V),low=min(...q.map(a=>elevation(...a)));solidPart(q,low,Y-low).underside=y-low;
}
// A place on the wall from a to b for a door, nearest to x, z.
function westSpot(hall,a,b,x,z,floor=hall.floor){
  const s=dormDoor(a,b,x,z);s.y=max(elevation(s.x+s.nx*.1,s.z+s.nz*.1),elevation(s.x+s.nx,s.z+s.nz));s.floor=floor;return s;
}
const westFrame=s=>(u,v)=>[s.x+s.ux*u+s.nx*v,s.z+s.uz*u+s.nz*v];
// The landing before a door, `d` deep and flat at its floor.
function westLanding(hall,f,[u,U],d,floor,c=westStone,from=-.1){
  tread(hall.trimSet,oblong(f,u,U,from,d),min(...westGround(f,[u,U],d),...westGround(f,[u,U],0))-.4,floor,c);
}
// A flight w wide, down from `top` at v to the ground or to a landing at `to`. `grow` widens every step. Returns where it ends.
function westFlight(hall,f,{u=0,w,v,top,to,rise=.3,run=.33,c=westStone,rails=true,grow=0}){
  const ground=V=>to??max(...westGround(f,[u-w/2,u,u+w/2],V));
  let n=1;while(n<44&&(top-ground(v+(n-1)*run))/n>rise)n++;
  const end=v+(n-1)*run,y=ground(end),step=(top-y)/n;
  for(let i=1;i<n;i++){
    const half=w/2+grow*i,V=v+i*run,from=grow?0:V-run;
    tread(hall.trimSet,oblong(f,u-half,u+half,from,V),min(top-i*step,to??Infinity,...westGround(f,[u-half,u+half],V))-.35,top-i*step,i%2?c:'#'+skyTint.set(c).multiplyScalar(.93).getHexString());
  }
  if(rails&&n>2)for(const s of [].concat(rails===true?[-1,1]:rails))handrail(hall.trimSet,f,u+s*(w/2-.07),v-.05,top,end-.1,y+step);
  return {v:end,y,step,n};
}
// A flat round-headed panel, `half` wide each way, its arch springing at `spring`.
function westArch({trimSet},f,u,v,half,low,spring,color){
  skyTint.set(color);const p=[f(u-half,v),f(u+half,v)].map(([x,z])=>[x,low,z]);
  for(let i=0;i<=12;i++){const a=i*PI/12,[x,z]=f(u+cos(a)*half,v);p.push([x,spring+sin(a)*half,z])}roofFace(trimSet,p,skyTint);
}
// A round-headed window, w wide and h high over its sill at y.
function westRound(hall,f,u,y,w,h,{trim=hall.look.wt||hall.trim,v=.06,sill=true,edge=.13}={}){
  const {trimSet}=hall,k=w/2,s=y+h-k,bar=(a,b,c,d)=>wallPanel(trimSet,f(u+a,v+.04),f(u+b,v+.04),c,d,trim,0);
  westArch(hall,f,u,v,k+edge,y,s,trim);westArch(hall,f,u,v+.02,k,y+.04,s,westGlass);bar(-.025,.025,y,y+h-.02);bar(-k,k,y+(s-y)*.5,y+(s-y)*.5+.06);bar(-k,k,s-.03,s+.03);
  if(sill)westBox(hall,f,[u-k-edge-.1,u+k+edge+.1],[0,.16],y-.14,y,trim);
}
// Leaves of a door, one or a pair, with a pane over them: a fanlight or a plain strip.
function westDoor(hall,f,{u=0,v=.05,floor,w=1.5,h=2.3,leaf='#2f4a43',trim=westWhite,head='light',edge=.24,pair=w>1.25,panes}){
  const {trimSet}=hall,at=(a,b)=>f(u+a,v+b),shade='#'+skyTint.set(leaf).multiplyScalar(.7).getHexString(),n=pair?2:1,k=w/2,panel=(a,b,y,Y,c,o)=>wallPanel(trimSet,at(a,0),at(b,0),floor+y,floor+Y,c,o),P=(a,y,o)=>{const [x,z]=at(a,o);return [x,floor+y,z]};
  if(head==='fan'){
    westArch(hall,at,0,0,k+edge,floor-.05,floor+h,trim);westArch(hall,at,0,.03,k,floor+h-.02,floor+h,westGlass);
    skyTint.set(trim);for(let i=1;i<5;i++){const a=i*PI/5,c=cos(a)*k,s=sin(a)*k,e=.022;roofFace(trimSet,[P(-e*sin(a),h+e*cos(a),.05),P(e*sin(a),h-e*cos(a),.05),P(c+e*sin(a),h+s-e*cos(a),.05),P(c-e*sin(a),h+s+e*cos(a),.05)],skyTint)}
    panel(-k,k,h-.05,h+.05,trim,.05);
  }else{
    const light=head==='light'?.5:0;panel(-k-edge,k+edge,-.05,h+light+edge,trim,0);if(light)panel(-k,k,h+.08,h+light,westGlass,.03);
  }
  for(let i=0;i<n;i++){
    const a=-k+i*w/n+.015,b=a+w/n-.03;panel(a,b,0,h-.04,leaf,.05);
    if(panes)panel(a+.13,b-.13,.95,h-.2,westGlass,.07);else panel(a+.13,b-.13,1.05,h-.2,shade,.07);panel(a+.13,b-.13,.16,.88,shade,.07);
  }
  const [x,z]=at(pair?.12:k-.14,.12);prism(trimSet,ringOf(x,z,.05,4),floor+1,floor+1.1,'#d9b260');
}
// A round column with a base and a capital, solid for a walker.
function westColumn({trimSet},x,z,low,h,r,c,wide=1.42){
  lathe(trimSet,x,z,[[r*1.4,low],[r*1.4,low+r*.7],[r*1.08,low+r],[r,low+r*1.4],[r*.86,low+h-r*1.7],[r*1.12,low+h-r*1.25],[r*wide,low+h-r*.5],[r*wide,low+h]],10,[c]);
  const g=min(low,elevation(x,z))-.3;solidPart(ringOf(x,z,r*1.3,4,PI/4),g,low+h-g);
}
// What a row of columns carries, w wide and out to d: a beam and a lip, then a pediment, a railing or nothing.
function westTop(hall,f,{u=0,w,d,y,h=.5,c=westWhite,top='flat',roof,rise=w*.2,dent=true}){
  const {trimSet}=hall,k=w/2,P=westPoint(f);westBox(hall,f,[u-k,u+k],[-.05,d],y,y+h,c);skyTint.set(c).multiplyScalar(.84);roofFace(trimSet,oblong(f,u-k,u+k,0,d).map(([x,z])=>[x,y,z]),skyTint);
  if(dent)for(let a=-k+.12;a<k-.05;a+=.3)westBox(hall,f,[u+a-.07,u+a+.07],[d-.02,d+.09],y+h-.16,y+h,c);
  const Y=y+h+.15,e=.18;westBox(hall,f,[u-k-e,u+k+e],[-.05,d+e],y+h,Y,c);
  if(top==='ped'){
    const o=d+e,K=k+e,t=.17;
    // The field of the gable lies a little behind its raking edges.
    skyTint.set(c).multiplyScalar(.92);roofFace(trimSet,[P(u-K+.2,Y,o-.12),P(u+K-.2,Y,o-.12),P(u,Y+rise-.02,o-.12)],skyTint);
    for(const s of [-1,1]){
      skyTint.set(c);roofFace(trimSet,[P(u+s*K,Y,o),P(u+s*K,Y+t,o),P(u,Y+rise+t,o),P(u,Y+rise-.06,o)],skyTint);
      skyTint.set(roof||c);roofFace(trimSet,[P(u+s*(K+.05),Y+t,o+.05),P(u,Y+rise+t,o+.05),P(u,Y+rise+t,-.05),P(u+s*(K+.05),Y+t,-.05)],skyTint);
    }
    westOver(f,[u-K*.5,u+K*.5],[0,o],Y,Y+rise*.55);
  }
  if(top==='rail')railings(trimSet,[f(u-k+.1,.1),f(u-k+.1,d-.06),f(u+k-.1,d-.06),f(u+k-.1,.1)],Y,.72,c);
  westOver(f,[u-k-e,u+k+e],[0,d+e],y,Y);
}
// A low wall along a line, its top level between piers, with a coping and perhaps an iron fence on it.
function westWall(line,h,{c='#8f4b3b',cap='#d3ccbe',skin='brick',half=.17,step=3,fence}={}){
  for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/step)),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);
    for(let k=0;k<n;k++){
      const u=k*l/n,U=(k+1)*l/n,p=at(u,0),q=at(U,0),y=max(elevation(...p),elevation(...q)),low=min(elevation(...p),elevation(...q))-.4,o=oblong(at,u,U,-half,half),set=surface(chunkAt(...p),'roof');
      eachEdge(o,(s,t)=>hallWall(hallSurface(...p),s,t,low,y+h,c,wallKinds[skin],null));capStone(set,oblong(at,u-.03,U+.03,-half-.05,half+.05),y+h,y+h+.11,cap);solidPart(o,low,y+h+.11-low);
      if(fence)ironRail(p,q,y+h+.05,y+h+.05,fence);
    }
  }
}
// A square pier of stone with a cap.
function westPier(x,z,h,r,c,cap=c){
  const at=axes(x,z),set=surface(chunkAt(x,z),'roof'),y=elevation(x,z);prism(set,squareAt(at,0,0,r),y-.4,y+h,c,false);capStone(set,squareAt(at,0,0,r+.07),y+h,y+h+.16,cap);taper(set,squareAt(at,0,0,r+.02),y+h+.16,y+h+.3,.4,cap);solidPart(squareAt(at,0,0,r),y-.4,h+.6);
}
const westKeep=(s,r=1.8,d=2)=>kept.push([s.x+s.nx*d,s.z+s.nz*d,r]);

// Annmary Brown Memorial, Norman Isham, 1903–07: a granite box without a window. Broad steps climb from three sides to
// a pair of bronze doors.
function annmaryFront(hall){
  const {set,trimSet,front:f,floor,top,spot,q}=hall,stone='#c9c8c0',bronze='#43342b',y=elevation(...f(0,3));
  // Its own steps: each reaches further out and to both sides, the lowest nearly as wide as the wall.
  const n=8,rise=(floor-y)/n;westLanding(hall,f,[-1.75,1.75],.95,floor,stone);
  for(let i=1;i<n;i++)tread(trimSet,oblong(f,-1.75-i*.49,1.75+i*.49,0,.95+i*.35),y-.35,floor-i*rise,i%2?'#b9b8b0':stone);
  westDoor(hall,f,{floor,w:1.9,h:2.75,leaf:bronze,trim:'#d6d5ce',head:'none',edge:.42,v:.09});
  westBox(hall,f,[-1.5,1.5],[-.05,.16],floor+3.17,floor+3.5,'#d6d5ce');westBox(hall,f,[-1.72,1.72],[-.05,.42],floor+3.5,floor+3.68,'#c2c1ba');
  const g=group(campus,...[f(0,.06)[0]],0,f(0,.06)[1],atan2(spot.nx,spot.nz));g.userData.base=0;
  sheetPlane(g,cutWords([['ANNMARY BROWN MEMORIAL',46],['MDCCCCV',40]],'#5d5c57','#b8b8b2',{w:640,h:130}),0,floor+4.3,0,4.6,.93);
  wallPanel(trimSet,f(1.95,0),f(2.75,0),floor+1.62,floor+1.76,'#2e2a28',.05);
  moulding(trimSet,q,floor+5.05,floor+5.2,.07,'#c2c1ba');
  // A low roof of slate out to the eaves, a small one over the room at the back, a chimney on the ridge and two skylights; and by the
  // south wall what cools the house (the state's aerials of December 2024, April 2025 and March 2026).
  const y1=top+hall.look.par+.08,slate='#7d8482',pale='#b9ae9b',at=(x,z,w,d)=>oblong(axes(x,z,.997,.077),-w/2,w/2,-d/2,d/2);
  wingRoof(set,f,[-5.55,5.55,-28.8,0],y1,.3,{kind:'hip',color:slate,over:.42,foot:hall.wall.base,plan:q});
  const room=[[70.4,215.45],[75.6,215.9],[75.2,220.2],[70.1,219.85]],mid=[72.9,217.85];eachEdge(widen(room,.3),(a,b)=>slopeFace(set,[[a[0],y1-.06,a[1]],[b[0],y1-.06,b[1]],[mid[0],y1+.75,mid[1]]],slate));
  prism(trimSet,at(47.6,215.6,1.1,1.8),y1+.9,y1+2.7,pale);for(const k of [-.4,.4]){const [x,z]=axes(47.6,215.6,.997,.077)(0,k);prism(trimSet,ringOf(x,z,.2,6),y1+2.7,y1+2.95,'#5b5a55')}
  prism(trimSet,at(68.6,217.6,.9,1),y1+.3,y1+.95,'#5d6c69');prism(trimSet,at(72.6,217.4,1.5,1),y1+.5,y1+.9,'#5d6c69');
  const unit=at(57.3,223.5,2.3,1),low=min(...unit.map(p=>elevation(...p)));prism(trimSet,unit,low-.1,low+1.3,'#d2d1ca');solidPart(unit,low-.1,1.4);for(const k of [-.58,.58]){const [x,z]=axes(57.3,223.5,.997,.077)(k,0);skyTint.set('#3a3d3f');roofFace(trimSet,ringOf(x,z,.38,8).map(([X,Z])=>[X,low+1.32,Z]),skyTint)}
  hall.porch=spot;westKeep(spot,3.4,3.4);
}

// Andrews House, Ogden Codman Jr., 1901–03, as repaired in 2024: brick with courses of brick at its corners, a deep cornice of cream
// brackets and an attic over it, and a porch of two Corinthian columns on Brown Street. On Charlesfield Street a round bay
// of two storeys, and a door with a half-round over it on a round foot of brick. Lawn runs down to the pavement, without a wall
// (photographs of August and September 2024, and the state's aerials of 2024 to 2026 for the roof and the garden).
function andrewsFront(hall){
  const {set,trimSet,front,spot,floor,levels,top,color,kind,trim}=hall,stone='#e4dccb',f=(u,v)=>front(u,v),w=3.9,d=2.3,h=3.75,brick='#8f4e40';
  westLanding(hall,f,[-w/2-.1,w/2+.1],d+.1,floor,stone);westFlight(hall,f,{w:w+.2,v:d+.1,top:floor,c:stone,rise:.22,run:.36,rails:false});
  for(const s of [-1,1]){westColumn(hall,...f(s*1.6,d-.32),floor,h,.25,stone,1.6);westBox(hall,f,[s*1.62-.3,s*1.62+.3],[0,.14],floor,floor+h,stone,false)}
  westTop(hall,f,{w:3.9,d,y:floor+h,h:.62,c:stone,top:'ped',roof:'#8d8a84',rise:.95});
  westDoor(hall,f,{floor,w:1.75,h:2.35,leaf:'#3a4a4a',trim:stone,head:'fan',edge:.3,v:.08});
  hall.porch=spot;westKeep(spot,2.4,3.6);
  // Courses of brick stand out up the two ends of the front, too.
  for(const s of [-1,1])for(let y=floor+.15,i=0;y<top-.6;y+=.51,i++)wallPanel(trimSet,f(s*6-.5,0),f(s*6+.5,0),y,y+.42,brick,.05);
  // The garden door, at the end of the walk on the north side.
  const [a,b]=wallsLike(hall,(l,nx,nz)=>nz<-.9&&l>11).map(o=>[o.a,o.b])[0];sideDoor(hall,a,b,52.3,243.4,{w:2.2,h:2.9,color:stone,leaf:'#3a4a4a',top:'arch'});
  andrewsAttic(hall);
  // The south side: windows of three parts at either end, narrow ones beside the bay.
  const g=northFace(51,260.51,-.0761,.9971),pane=(u,w,i,win='sash',n=1,H=2.45)=>{const p=[g(u-w/2,0),g(u+w/2,0)];hallWall(set,g(u-w/2,.05),g(u+w/2,.05),levels[i]+.4,levels[i]+3.45,color,kind,{kind:win,trim,bay:w/n,count:n,w:w/n*.8,h:H,sill:.35,floor:3.05,tone:0},levels[i]+.4)};
  for(const i of [0,1]){pane(-5.4,1,i);pane(4.7,1,i);pane(9.7,3.3,i,'sash',3)}pane(-9.4,2.7,1,'sash',3);
  const R=3.1,arc=(r,k)=>g(-r*cos(k*PI/7),r*sin(k*PI/7)*.9),low=min(...[0,2,5,7].map(k=>elevation(...arc(R,k))))-.4,ring=r=>Array.from({length:8},(_,k)=>arc(r,k)),bow=ring(R),eave=top-.05;
  for(let k=0;k<7;k++){const [p,q]=[bow[k],bow[k+1]],l=hypot(q[0]-p[0],q[1]-p[1]);hallWall(set,p,q,low,floor,color,kind,null);for(const i of [0,1])hallWall(set,p,q,levels[i],i?eave:levels[1],color,kind,k%2?{kind:'sash',trim,bay:l,count:1,w:1.15,h:2.45,sill:.75,floor:3.8,tone:0}:null,levels[i])}
  prism(trimSet,ring(R+.12),eave-.42,eave,trim);prism(trimSet,ring(R+.75),eave,eave+.36,trim);skyTint.set(trim).multiplyScalar(.82);roofFace(trimSet,ring(R+.75).reverse().map(([x,z])=>[x,eave,z]),skyTint);capRoof(set,ring(R+.6),eave+.37,'#b9bab6');
  for(let k=.5;k<14;k++){const t=k*PI/14,[x,z]=g(-(R+.4)*cos(t),(R+.4)*sin(t)*.9);prism(trimSet,ringOf(x,z,.16,4,PI/4-t),eave-.2,eave,trim)}
  partWall(bow,low,eave+.36,hall.name);
  // The door at the west end.
  const e=(u,v)=>g(-9.4-u,v),F=(u,v)=>g(-9.4+u,v),foot=Array.from({length:9},(_,k)=>F(-1.55*cos(k*PI/8),1.55*sin(k*PI/8))),y=min(...foot.map(p=>elevation(...p)))-.3;
  prism(trimSet,foot,y,floor-.16,brick);prism(trimSet,Array.from({length:9},(_,k)=>F(-1.65*cos(k*PI/8),1.65*sin(k*PI/8))),floor-.16,floor,'#c9c2b3');solidPart(foot,y,floor-y);
  westDoor(hall,e,{floor,w:1.2,h:2.35,leaf:'#e9e4d4',trim,head:'light',edge:.3,pair:false,panes:true});for(const s of [-1,1])westBox(hall,e,[s*.95-.14,s*.95+.14],[0,.24],floor,floor+3,trim,false);
  westBox(hall,e,[-1.25,1.25],[-.05,.36],floor+3,floor+3.32,trim,false);westArch(hall,e,0,.06,1,floor+3.3,floor+3.32,trim);
  // An iron rail round the steps to the cellar, west of the bay.
  lowFence([g(-3.4,1.5),g(-6.6,1.5),g(-6.6,.1)],.95);
  andrewsGarden(hall);
}
// The attic: brick at both ends of the house, and between them slopes of slate with five round-topped dormers a side, round a
// white roof with low chimneys at its edges, a dark hut and what cools the house.
function andrewsAttic(hall){
  const {set,trimSet,top,color,kind,trim,wall,name}=hall,y=top+.2,Y=y+2.5,lid=Y+.65,white='#ecebe5',blocks=[[[39.5,239.4],[46.7,240],[45.1,260],[37.9,259.5]],[[58.4,240.9],[65.6,241.4],[64.1,261.5],[57,260.95]]];
  for(const q of blocks){
    eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,y-.3,lid-.3,color,kind,{kind:'sash',trim,bay:4,count:l>10?5:2,w:1.05,h:1.2,sill:1,floor:2.5,tone:0},y)});
    moulding(trimSet,q,lid-.5,lid-.18,.22,trim);prism(trimSet,q,lid-.3,lid,trim,false);capRoof(set,q,lid-.02,white);skyWall(q,wall.base,lid,name);quoins(trimSet,q,y+.2,lid-.7,'#8f4e40');
  }
  const m=[[46.5,243.05],[58.3,243.95],[57,260.8],[45.1,260]],k=[[46.4,245],[58.2,245.9],[57.15,258.8],[45.2,258]],P=([x,z],h)=>[x,h,z];
  for(const [i,j] of [[0,1],[2,3]])slopeFace(set,[P(m[i],y),P(m[j],y),P(k[j],lid-.3),P(k[i],lid-.3)],'#6b6d70');capRoof(set,k,lid-.28,white);skyWall(k,wall.base,lid-.3,name);
  for(const [a,b] of [[m[0],m[1]],[m[2],m[3]]]){const e=edgeFrame(a,b);for(let i=0;i<5;i++){const [x,z]=e.at((i+.5)*e.l/5,-.35);dormer(set,trimSet,x,z,e.nx,e.nz,y+.1,{w:1.45,h:1.55,back:1.9,kind:'arch',wall:trim,roof:'#cfcec8',win:'sash',trim})}}
  const box=(x,z,w,d,h,c)=>{const q=oblong(axes(x,z,.997,.07),-w/2,w/2,-d/2,d/2);prism(trimSet,q,lid-.35,lid+h,c);return q};
  for(const [x,z,w,d] of [[43.2,240.1,1.4,1],[62,241.6,1.2,1.4],[38.6,252.6,.8,1.2],[64.4,251.6,.8,1.3],[53.4,245.4,1,1.2],[50.8,250.4,1.8,1.1],[57.2,255,1,2.4]])box(x,z,w,d,1,'#8f4d3b');
  skyWall(box(42,245.4,2.9,3.2,1.5,'#6b6e70'),wall.base,lid+1.5,name);box(61.2,250,3.2,2.4,.9,'#6b6e70');box(61.4,246.2,2.6,3,.5,'#8b8e8d');box(60.8,245.4,1.1,1.1,1.3,'#a08b70');
}
// The garden: a paved court between the wings with two beds, three long steps of stone in the lawn, yews round the bend of the walk,
// and to the east a walled yard with eight fans, and the wall of the parking lot.
function andrewsGarden(hall){
  const {trimSet}=hall,r=penRandom(1903),bed=surface(chunkAt(58,238),'door'),mulch=(q)=>{const n=q.map(([x,z])=>[x,z]).flat();drape(n,'street','#75563f',.05)},yew=['#4f7034','#5a7d3a','#47662f'];
  for(const x of [50.2,54.6]){mulch([[x-1.05,238.4],[x+1.05,238.5],[x+1,241.5],[x-1.1,241.4]]);bush(bed,x,239.9,1.3,1.5,'#7f8a3c',r)}
  for(const z of [231.9,232.75,233.6])for(let i=0;i<6;i++){const p=[45.6,46.2,46.8][round((z-231.9)/.85)],x=lerp(p,61,i/6),X=lerp(p,61,(i+1)/6),v=z+(x-45.6)*.039,V=z+(X-45.6)*.039,Y=([a,b])=>elevation(a,b)+.09;skyTint.set('#cfc9bb');for(const [k,K] of [[-.12,.12]]){const o=[[x,v+k],[X,V+k],[X,V+K],[x,v+K]];roofFace(trimSet,o.map(p=>[p[0],Y(p),p[1]]),skyTint);roofFace(trimSet,[o[3],o[2]].map(p=>[p[0],Y(p)-.25,p[1]]).concat([o[2],o[3]].map(p=>[p[0],Y(p),p[1]])),skyTint);roofFace(trimSet,[o[1],o[0]].map(p=>[p[0],Y(p)-.25,p[1]]).concat([o[0],o[1]].map(p=>[p[0],Y(p),p[1]])),skyTint)}}
  mulch([[64.6,235.2],[66.6,233.9],[69.4,233.6],[71.6,234.9],[72.9,236.6],[73,240.4],[66.8,240.2],[66.7,237.6],[64,237.8]]);
  for(const [x,z,s] of [[65,236.6,1.3],[66.4,235.6],[67.7,234.8],[69.2,234.9],[68.4,236.4],[70.6,235.8],[70.2,237.4],[68.6,238.2,1.2],[71.9,237.4],[68.4,239.6,1.2],[70.4,239.3],[72,239.2]])bush(bed,x,z,s||.95,(s||.95)*1.05,yew[r()*3|0],r);
  westWall([[66.8,241.2],[72.5,241.2],[72.5,248],[66.8,248],[66.8,241.2]],1.5);
  for(const x of [68.6,70.6]){const q=[[x-.55,242],[x+.55,242],[x+.55,246.6],[x-.55,246.6]],g=min(...q.map(p=>elevation(...p)));prism(trimSet,q,g-.1,g+1.5,'#c9c8c0');solidPart(q,g-.1,1.6);for(let i=0;i<4;i++){skyTint.set('#33363a');roofFace(trimSet,ringOf(x,242.6+i*1.12,.42,8).map(([X,Z])=>[X,g+1.52,Z]),skyTint)}}
  westWall([[66.4,248.4],[66.2,259.9],[71.4,260.3]],.8);
}

// Macfarlane House, 1845: pale yellow boards under a deep white cornice, high over College Street on a bank behind a
// granite wall. One flight climbs to the porch, another to the walk along the front.
function macfarlaneFront(hall){
  const {front:f,spot,floor,trimSet,q}=hall,granite='#b3ada3',w=3.6,d=1.5,h=3.35,edge=4.95,T=floor-.3,long=spot.l/2;
  westLanding(hall,f,[-w/2,w/2],d,floor,granite);
  for(const s of [-1,1]){westColumn(hall,...f(s*1.4,d-.32),floor,h,.24,westWhite);westBox(hall,f,[s*1.55-.18,s*1.55+.18],[0,.14],floor,floor+h,westWhite,false)}
  westTop(hall,f,{w,d,y:floor+h,h:.6});westDoor(hall,f,{floor,w:1.1,h:2.4,leaf:'#2f3a36'});
  westFlight(hall,f,{w:1.9,v:d,top:floor,c:granite,run:.27});westFlight(hall,f,{u:-5.9,w:1.7,v:1.1,top:T,c:granite,run:.29});
  // The walk along the house, and the bank below it, which parts for the steps.
  const P=westPoint(f),foot=u=>elevation(...f(u,edge))+.7,ivy=['#56733f','#4c6a3a'];
  for(const [a,b] of [[-long,-6.75],[-6.75,-5.05],[-5.05,-1.8],[1.8,long]]){
    tread(trimSet,oblong(f,a,b,-.1,1.1),floor-4.6,T,granite);if(a===-6.75)continue;
    if(b>0||a<-6.8){skyTint.set('#5b7842');roofFace(trimSet,oblong(f,a,b,-.1,1.1).map(([x,z])=>[x,T+.03,z]),skyTint)}
    const n=max(1,round((b-a)/2.1));
    for(let k=0;k<n;k++){
      const u=lerp(a,b,k/n),U=lerp(a,b,(k+1)/n);skyTint.set(ivy[k%2]);roofFace(trimSet,[P(u,T,1.1),P(U,T,1.1),P(U,foot(U),edge),P(u,foot(u),edge)],skyTint);
      for(let i=0;i<4;i++){const v=lerp(1.1,edge,i/4),V=lerp(1.1,edge,(i+1)/4),y=lerp(T,foot((u+U)/2),(i+.4)/4);solidPart(oblong(f,u,U,v,V),y-1,1).step=true}
    }
    for(const u of [a,b])if(abs(u)>1.9&&u!==-6.75)skyTint.set(granite),roofFace(trimSet,[P(u,T,1.1),P(u,foot(u),edge),P(u,foot(u)-1.2,edge),P(u,floor-4.8,1.1)],skyTint);
  }
  for(const [a,b] of [[-long,-6.9],[-4.9,-1.1],[1.1,long]])westWall([f(a,edge),f(b,edge)],.62,{c:granite,cap:'#c5bfb4',skin:'ashlar',half:.14,fence:.75,step:2.4});
  for(const u of [-7.05,-4.75,-1.25,1.25])westPier(...f(u,edge+.05),1.25,.2,granite,'#c5bfb4');
  // White posts at the corners, a wide white band under the cornice and an attic set back on the roof.
  for(const {at,l} of wallsLike(hall,l=>l>7))for(const [a,b] of [[0,.5],[l-.5,l]])wallPanel(trimSet,at(a),at(b),floor,hall.top,westWhite,.06);
  moulding(trimSet,q,hall.top-.55,hall.top+.1,.09,westWhite);roofBox(hall,{at:f(0,-7),w:11.4,d:9.4,h:1.7,c:westWhite,wall:'plain',rc:'#8b8986'});
  hall.porch=spot;westKeep(spot,2,3);
}

// Nicholson House, Stone and Carpenter, 1878: red brick with bands of pale stone, a tower under a steep roof of slate at
// the corner nearest Brown Street, and a gable at the other.
function nicholsonFront(hall){
  const {set,trimSet,floor,levels,wall,color,look,name}=hall,pale='#d9b98c',brown='#8a6147',slate=look.rc;
  const x=-13.2,X=-7.5,z=103.55,Z=111.5,box=[[x,z],[X,z],[X,Z],[x,Z]],high=levels[2]+3.7;
  eachEdge(box,(a,b)=>{hallWall(set,a,b,min(elevation(...a),elevation(...b))-.5,floor,look.baseColor,wallKinds.ashlar);hallWall(set,a,b,floor,high,color,1)});
  for(const y of [levels[1]-.1,levels[1]+1,levels[2],levels[2]+.75,high-1])moulding(trimSet,box,y,y+.17,.05,pale);
  moulding(trimSet,box,high-.18,high+.08,.24,brown);brackets(trimSet,box,high-.18,.62,.14,.24,.2,brown);
  const north=faceOf(box[0],box[1]).at,east=faceOf(box[1],box[2]).at,look2=(at,u,n)=>{
    wallPatch(hall,at,u-n*.7,u+n*.7,floor+.4,levels[1]-.15,{win:'segment',n,w:.95,h:2.35,sill:.35,t:pale});
    for(let i=0;i<n;i++)westRound(hall,at,u+(i-(n-1)/2)*1.42,levels[1]+.6,1,2.6,{trim:pale});
  };
  look2(north,2.85,2);look2(east,1.7,1);look2(east,6.4,1);
  wallPatch(hall,north,1.35,4.35,levels[2]+.6,high-.6,{win:'triple',w:2.9,h:2.15,sill:.12,t:pale});for(const u of [1.7,6.4])wallPatch(hall,east,u-.7,u+.7,levels[2]+.6,high-.6,{win:'sash',w:1,h:2,sill:.15,t:pale});
  const half=(X-x)/2,mid=(x+X)/2,rise=6.6;wingRoof(set,(u,v)=>[u,v],[x,X,z,Z],high+.1,rise/half,{kind:'hip',color:slate,over:.2,foot:wall.base});
  for(const c of [z+half,Z-half])lathe(trimSet,mid,c,[[.12,high+rise-.2],[.07,high+rise+.7],[.16,high+rise+.8],[0,high+rise+1.5]],6,['#5d6468']);
  dormer(set,trimSet,mid,z+.25,0,-1,high+.55,{w:1.8,h:1.75,back:1.6,wall:brown,trim:pale,roof:slate,win:'arch'});
  skyWall(box,wall.base,high,name);
  // The tall chimney stands out from the tower's side.
  chimney(set,trimSet,X+.35,107.75,0,1,elevation(X,107.7)-.4,high+4.4,1.5,.9,color,pale);solidPart([[X,107],[X+.8,107],[X+.8,108.5],[X,108.5]],elevation(X,107.7)-.4,high);
  for(const y of [levels[1]-.1,levels[2],high,high+3.4])westBox(hall,(u,v)=>[X+.35+u,107.75+v],[-.52,.52],[-.82,.82],y,y+.18,pale);
  // The gable at the west end, over a bay.
  const g=wallsLike(hall,(l,nx,nz)=>nz<-.9&&l>5&&l<6)[0],at=(u,v)=>g.at(g.l/2+u,v);
  frontGable(hall,at,{w:g.l,pitch:1.2,deep:8,win:'pair',ww:1.7,wh:1.8,sill:.6});
  bayWindow(hall,{side:()=>at,w:3.4,d:.95,from:0,n:1,win:'sash',t:brown});
  // The front is the west side: a porch of brick piers and arches striped in pale stone, with a balcony on it.
  const door=westSpot(hall,[-22.2,120.4],[-22.2,104.1],-22.2,109.5),f=westFrame(door),w=2.45,D=2.5,L=levels[1]-.25,stripe='#e6cfa4',spring=floor+1.75;
  tread(trimSet,oblong(f,-w,w,-.1,D),door.y-.6,floor,brown);
  westArcade(hall,f,{u0:-w,u1:w,low:floor,top:L,v:D,thick:.42,arches:[[-1.62,.42,spring,floor+.75],[0,.92,spring],[1.62,.42,spring,floor+.75]],c:'#9a5a4e',ring:stripe,wide:.2});
  for(const s of [-1,1]){
    westArcade(hall,(u,v)=>f(s*(w+v),u),{u0:.05,u1:D-.05,low:floor,top:L,v:0,thick:.36,arches:[[1.25,.72,spring,floor+.75]],c:'#9a5a4e',ring:stripe,wide:.2,back:false});
    for(const u of [1.06,2.24])westBox(hall,f,[s*u-.2,s*u+.2],[D-.44,D+.06],spring-.24,spring,stripe);
    solidPart(oblong(f,s*1.6-.82,s*1.6+.82,D-.42,D),door.y-.6,L-door.y+.6);solidPart(oblong(f,s*w-.18,s*w+.18,0,D),door.y-.6,L-door.y+.6);
  }
  westBox(hall,f,[-w-.18,w+.18],[-.05,D+.2],L,L+.32,brown);skyTint.set('#6b4a3a');roofFace(trimSet,oblong(f,-w,w,0,D).map(([x,z])=>[x,L-.01,z]),skyTint);westOver(f,[-w-.1,w+.1],[0,D+.1],L,L+.32);
  railings(trimSet,[f(-w,.1),f(-w,D),f(w,D),f(w,.1)],L+.32,.75,westIron,.3,1.7);
  westDoor(hall,f,{floor,w:1.4,h:2.3,leaf:'#4b2f26',trim:brown});westFlight(hall,f,{w:1.75,v:D,top:floor,c:'#a5836a'});hall.porch=door;westKeep(door,2.6,4);
}

// Horace Mann House: a tall and a lower gable of orange brick on George Street, and between them two red doors, each
// with brownstone steps of its own.
function horaceMannFront(hall){
  const {floor,levels,top}=hall,brown='#8d5a40',walls=wallsLike(hall,(l,nx,nz)=>nz<-.9&&l>4),pick=(low,high)=>walls.find(w=>w.l>low&&w.l<high),big=pick(7,9),small=pick(5,6),deep=pick(4,4.9),mid=w=>(u,v)=>w.at(w.l/2+u,v);
  for(const [w,pitch] of [[big,.86],[small,.86]]){
    const at=mid(w);frontGable(hall,at,{w:w.l+.1,pitch,deep:9,win:'lunette',ww:2.1,wh:1.15,sill:w===big?.8:.45,c:hall.color,out:.42});
    for(const i of [0,1])for(const u of [-.6,.6])westRound(hall,at,u,levels[i]+.75,.98,2.35,{edge:.11});
    wallPatch(hall,at,-.8,.8,levels[2]+.2,top-.4,{win:'segment',w:1.2,h:2.25,sill:.4});
    if(w===big)wallPatch(hall,at,-1.2,1.2,floor-1.15,floor-.2,{win:'pair',w:1.9,h:.8,sill:.06});
  }
  for(const s of [-1,1]){
    const f=(u,v)=>deep.at(deep.l/2+s*1.12+u,v);westLanding(hall,f,[-.92,.92],.95,floor,brown);westFlight(hall,f,{w:1.75,v:.95,top:floor,c:brown});
    westDoor(hall,f,{floor,w:1.2,h:2.45,leaf:'#a8322a',trim:brown,head:'fan',edge:.2,pair:false});westKeep(westSpot(hall,deep.a,deep.b,...f(0,0)),1.4,3);
    for(const i of [1,2])wallPatch(hall,f,-.75,.75,levels[i]+.2,(levels[i+1]??top)-.45,{win:'segment',w:1.05,h:2.2,sill:.45});
  }
  hall.porch=westSpot(hall,deep.a,deep.b,...deep.at(deep.l/2-1.12));
  // Another gable over the slope to the west, and a low red wall by the pavement.
  const west=wallsLike(hall,(l,nx)=>nx<-.9&&l>15)[0];frontGable(hall,(u,v)=>west.at(west.l*.42+u,v),{w:6.4,pitch:.72,deep:7,win:'lunette',ww:1.9,wh:1.1,sill:.5});
  westWall([[-106.6,97.9],[-99.4,98.2]],.55,{c:'#a5503d',cap:'#8f4a39',skin:'plain'});
}

// The walk at the Maddock Alumni Center goes round the foot of its porch: points of the map, and where they are now.
const westWalkPoints=[[16.8,123.3,17.9,122.2],[14.5,123.2,18.1,125.4],[14.2,130.6,17.9,128.7],[14.9,130.7,17.5,130],[15.2,125.1,17,130.6],[15.9,125.2,16.3,131.1]];
// Maddock Alumni Center: a house of 1830 and its wings of 1882. The door is in a recess between them, behind a white
// porch; a gate with two lanterns opens on Brown Street.
function maddockFront(hall){
  const {trimSet,floor,levels,top}=hall,wall=wallsLike(hall,(l,nx)=>nx>.9&&l>9&&l<10)[0],mid=3.1,f=(u,v)=>wall.at(mid+u,v),w=5.5,d=2.3,h=3.3,stone='#d5cfc3',spot=westSpot(hall,wall.a,wall.b,...f(0,0));
  westLanding(hall,f,[-w/2,w/2],d,floor,stone);westFlight(hall,f,{w:2.9,v:d,top:floor,c:stone,rise:.26,run:.36});
  for(const u of [-2.4,-1.15,1.15,2.4]){westColumn(hall,...f(u,d-.3),floor,h,.2,westWhite);westBox(hall,f,[u-.16,u+.16],[0,.1],floor,floor+h,westWhite,false)}
  westTop(hall,f,{w,d,y:floor+h,h:.45,top:'rail'});westDoor(hall,f,{floor,w:1.35,h:2.4,leaf:'#33302f',head:'fan',edge:.22,pair:false});
  for(const s of [-1,1]){westArch(hall,f,s*1.78,.05,.5,floor+.35,floor+2.3,westWhite);westArch(hall,f,s*1.78,.08,.38,floor+.5,floor+2.3,westGlass)}
  // White pilasters over it, and an arched window under the eaves.
  wallPatch(hall,f,-2.7,2.7,levels[1]+.4,levels[2],{win:'sash',n:3,w:1.1,h:2,sill:.35,v:.09});wallPatch(hall,f,-2.7,2.7,levels[2],top-.35,{win:null,v:.09});
  westArch(hall,f,0,.12,.85,levels[2]+.45,levels[2]+1.35,westWhite);westArch(hall,f,0,.14,.66,levels[2]+.6,levels[2]+1.3,westGlass);wallPanel(trimSet,f(-.7,0),f(.7,0),levels[2]+1.12,levels[2]+1.2,westWhite,.16);
  for(const u of [-2.7,-.98,.98,2.7])wallPanel(trimSet,f(u-.15,0),f(u+.15,0),levels[1]+.4,top-.35,westWhite,.18);wallPanel(trimSet,f(-2.8,0),f(2.8,0),levels[2]-.12,levels[2]+.12,westWhite,.2);
  hall.porch=spot;westKeep(spot,2.2,3.4);
  // Seven chimneys, and a room of one storey towards Nicholson House (the state's aerials of December 2024 to March 2026).
  for(const [x,z] of [[2.9,106.3],[2.7,112.6],[16,105.8],[15.9,112.3],[-3.2,117.9],[-.6,125.4],[12.6,126]])chimney(hall.set,trimSet,x,z,1,0,top,top+3.1,1.3,.85,'#94503f');
  lowWing(hall,{q:[[-9,116.9],[-4.2,117],[-4.4,126.6],[-9.2,126.4]],h:3.9,win:'two',bay:3,t:westWhite,rc:'#4f5052'});
  // The gate: stone piers with a lantern on each, where the fence from the map leaves a gap.
  for(const [x,z] of [[25.75,118.45],[25.6,122.05]]){
    const y=elevation(x,z),set=surface(chunkAt(x,z),'roof'),at=axes(x,z);westPier(x,z,1.75,.27,'#b5a08c','#c9bba6');
    prism(set,squareAt(at,0,0,.05),y+2,y+2.3,westIron);taper(set,squareAt(at,0,0,.12),y+2.3,y+2.75,1.5,'#f0d48a');taper(set,squareAt(at,0,0,.22),y+2.75,y+2.98,.15,westIron);
  }
}

// The Faculty Club: a brick house on Magee Street with a pediment over its middle, a stone porch with a balustrade and
// steps between blocks that carry urns.
function facultyFront(hall){
  const {front:f,spot,floor,trimSet}=hall,stone='#cfc29f',grey='#b9b4aa',w=3.9,d=2.2,h=3.35;
  westLanding(hall,f,[-w/2,w/2],d,floor,grey);westFlight(hall,f,{w:2.3,v:d,top:floor,c:grey,run:.32});
  for(const s of [-1,1]){
    westColumn(hall,...f(s*1.6,d-.32),floor,h,.22,stone,1.6);westBox(hall,f,[s*1.66-.2,s*1.66+.2],[0,.14],floor,floor+h,stone,false);
    // A block beside the steps, and an urn on it.
    const [x,z]=f(s*1.55,d+.55),y=floor-.35;westSolid(hall,f,[s*1.55-.36,s*1.55+.36],[d,d+1.1],spot.y-1,y,grey);
    lathe(trimSet,x,z,[[.2,y],[.12,y+.12],[.14,y+.2],[.34,y+.42],[.42,y+.6],[.36,y+.6]],8,['#a9a498']);
  }
  westTop(hall,f,{w,d,y:floor+h,h:.55,c:stone,top:'rail'});westDoor(hall,f,{floor,w:1.35,h:2.5,leaf:'#2f3b3c',trim:stone,pair:false});
  hall.porch=spot;westKeep(spot,2.2,4);
  // The iron fence stops at the steps; north of them the bear of the fountain looks at the street.
  lowFence([[-75,spot.z+2.1],[-75.15,161]],.75);facultyBack(hall);
}
// Behind the old house lie low wings under white roofs with what the kitchen needs on them, a strip under grey metal and two
// terraces under open beams; the roof of the house has a flat dark middle and three white chimneys, and a canted bay looks
// south (the state's aerials of December 2024, April 2025 and March 2026).
function facultyBack(hall){
  const {set,trimSet,floor,top,color,look}=hall,white='#e6e4dc',grey='#b4b6b3',tan='#c0ab8b',Y=floor+4.75,at=(x,z,w,d,h,c,y=Y)=>prism(trimSet,oblong(axes(x,z),-w/2,w/2,-d/2,d/2),y,y+h,c);
  for(const [x,z,w,d] of [[-57.3,145.3,1.4,1.2],[-58.8,153.6,1.4,1],[-65.7,158.9-.6,1.2,1.2]])chimney(set,trimSet,x,z,1,0,top,top+3.7,w,d,'#e3dfd3');
  for(const [x,z] of [[-62,151.8],[-60.6,148.6]])at(x,z,1.2,1.1,.5,'#d9dad4',hall.reach-.05);
  bayWindow(hall,{side:()=>northFace(-58.2,160.2,-.025,.9997),w:4.2,d:1.6,n:1,win:'sash'});
  lowWing(hall,{q:[[-58.9,130.8],[-45,131],[-45.2,142.3],[-53.9,142.3],[-53.9,144.4],[-59,144.4]],h:4.6,win:'sash',bay:3.6,rc:white});
  lowWing(hall,{q:[[-54.2,142.2],[-42,142.2],[-42,152],[-54.2,151.9]],h:4.6,win:'sash',bay:3.6,rc:white});
  lowWing(hall,{q:[[-42.1,142.3],[-37.6,142.3],[-37.7,151.9],[-42.1,152]],h:3.4,win:'sash',bay:3.2,rc:'#8e9593'});
  for(const [x,z] of [[-41,144],[-39.2,144],[-41,146.9],[-41,150]])at(x,z,.9,.6,.2,'#dfe6e6',floor+3.5);
  // On the white roofs: eight fans, boxes, the ducts of the kitchen and a stack on a grating.
  at(-52.4,135.8,4.5,2.3,.9,grey);for(let i=0;i<8;i++){skyTint.set('#33363a');roofFace(trimSet,ringOf(-54+(i%4)*1.07,i<4?135.25:136.35,.42,8).map(([x,z])=>[x,Y+.92,z]),skyTint)}
  at(-56.9,135.3,1.3,1.4,.9,tan);at(-48,135.4,1.3,1.5,.9,tan);at(-57.4,137.5,2.1,1.5,1.1,grey);at(-50.2,139.1,5.6,1.5,1.4,'#a9acab');at(-54.6,139.2,3,1.1,1.1,'#f2f1ec');at(-55.6,141,1.1,3.8,1.1,'#f2f1ec');
  at(-50.3,144.2,3.4,4.2,.5,'#8e9190');lathe(trimSet,-50.2,143.8,[[.75,Y+.5],[.75,Y+1.6],[.95,Y+1.9],[0,Y+1.95]],10,['#c9cbc7']);at(-45.6,144.9,2,.5,.7,'#d8d8d2');at(-45.9,147.4,.4,1.8,.6,'#d8d8d2');for(const [x,z] of [[-52.6,150.8],[-47.5,150.9]])at(x,z,.9,.8,.6,'#6b6d6b');
  facultyBeams([-44.8,-39.2],[132.2,141.6],0);facultyBeams([-53.7,-39.9],[152.3,158],1);
}
// Posts and open beams over a terrace; `turn` runs the beams north to south.
function facultyBeams([x,X],[z,Z],turn){
  const dark='#5a4a41',pale='#b8ab9b',ys=[[x,z],[X,z],[x,Z],[X,Z]].map(p=>elevation(...p)),y=max(...ys)+2.7,set=surface(chunkAt((x+X)/2,(z+Z)/2),'door'),bar=(a,b,c,d,low,h,col)=>prism(set,[[a,b],[c,b],[c,d],[a,d]],low,low+h,col),long=turn?X-x:Z-z,n=round(long/1.05),m=max(1,round(long/4.6));
  for(let i=0;i<=m;i++)for(const s of [0,1]){const [u,v]=turn?[lerp(x+.1,X-.1,i/m),s?Z-.1:z+.1]:[s?X-.1:x+.1,lerp(z+.1,Z-.1,i/m)],g=elevation(u,v)-.2;bar(u-.08,v-.08,u+.08,v+.08,g,y-g,dark);solidPart([[u-.1,v-.1],[u+.1,v-.1],[u+.1,v+.1],[u-.1,v+.1]],g,y-g)}
  if(turn)for(const v of [z+.1,Z-.1])bar(x,v-.07,X,v+.07,y,.2,dark);else for(const u of [x+.1,X-.1])bar(u-.07,z,u+.07,Z,y,.2,dark);
  for(let i=0;i<=n;i++){const k=i/n;if(turn){const u=lerp(x+.06,X-.06,k);bar(u-.05,z-.2,u+.05,Z+.2,y+.2,.16,pale)}else{const v=lerp(z+.06,Z-.06,k);bar(x-.2,v-.05,X+.2,v+.05,y+.2,.16,pale)}}
}

// The President's House, 55 Power Street: dark brick, three storeys between lower wings, with a stone porch behind a
// tall iron gate.
function presidentFront(hall){
  const {front:f,spot,floor,levels,look}=hall,stone='#d8cdb6',w=3.9,d=2.1,h=3;
  for(const q of [[[5.3,385.3],[15.26,386.21],[14.1,398.85],[12.5,398.7],[6.5,398.2],[7,392.5],[-1.7,391.7],[-.7,380.7],[5.7,381.3]],[[28.6,387.43],[32.6,387.8],[31.5,400.3],[27.5,399.9]]])lowWing(hall,{q,h:6.7,n:2,c:hall.color,win:'sash',bay:3.2,t:look.wt,lid:'#e6dfcf',rc:'#8f8c86'});
  westLanding(hall,f,[-w/2,w/2],d,floor,stone);westFlight(hall,f,{w:w-.6,v:d,top:floor,c:stone,rise:.24,run:.36,rails:false});
  for(const s of [-1,1]){westColumn(hall,...f(s*1.6,d-.3),floor,h,.2,stone);westBox(hall,f,[s*1.62-.2,s*1.62+.2],[0,.14],floor,floor+h,stone,false)}
  westTop(hall,f,{w,d,y:floor+h,h:.55,c:stone});westDoor(hall,f,{floor,w:1.3,h:2.2,leaf:'#2b3a35',trim:stone,head:'fan',edge:.2,pair:false});
  // The window over the porch has a stone frame of its own.
  wallPatch(hall,f,-1.05,1.05,levels[1]+.15,levels[2]-.05,{win:'pediment',w:2,h:3,sill:.05,t:stone});
  hall.porch=spot;westKeep(spot,2,3.4);
  for(const [x,z,s] of [[19.75,381.05,1],[22.95,381.35,-1]]){westPier(x,z,2.5,.38,'#b9ad98','#c9bda6');ironRail([x+s*.42,z+.1],[x+s*.55,z+1.35],elevation(x,z),elevation(x,z+1.3),2.3)}
}

// A wall with round-headed openings right through it, from u0 to u1 and `thick` deep. Each arch: [middle, radius, spring, sill].
function westArcade({trimSet},f,{u0,u1,low,top,v,thick=.3,arches,c,ring,wide=.2,back=true}){
  const P=westPoint(f),n=10,quad=(u,U,y,Y,V)=>roofFace(trimSet,[P(u,y,V),P(U,y,V),P(U,Y,V),P(u,Y,V)],skyTint);
  for(const V of back?[v,v-thick]:[v]){
    let from=u0;skyTint.set(c);
    for(const [m,r,spring,sill] of arches){
      quad(from,m-r,low,top,V);from=m+r;if(sill)quad(m-r,m+r,low,sill,V);
      for(let i=0;i<n;i++){const a=PI*(1-i/n),b=PI*(1-(i+1)/n),x=m+cos(a)*r,X=m+cos(b)*r;roofFace(trimSet,[P(x,spring+sin(a)*r,V),P(X,spring+sin(b)*r,V),P(X,top,V),P(x,top,V)],skyTint)}
    }
    quad(from,u1,low,top,V);
  }
  for(const [m,r,spring,sill] of arches){
    skyTint.set(ring||c).multiplyScalar(.74);const line=[[m-r,sill||low]];for(let i=0;i<=n;i++)line.push([m-cos(i*PI/n)*r,spring+sin(i*PI/n)*r]);line.push([m+r,sill||low]);
    for(let i=0;i<line.length-1;i++){const [a,y]=line[i],[b,Y]=line[i+1];roofFace(trimSet,[P(a,y,v),P(b,Y,v),P(b,Y,v-thick),P(a,y,v-thick)],skyTint)}
    if(ring){skyTint.set(ring);for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n,R=r+wide;roofFace(trimSet,[P(m+cos(a)*r,spring+sin(a)*r,v+.05),P(m+cos(a)*R,spring+sin(a)*R,v+.05),P(m+cos(b)*R,spring+sin(b)*R,v+.05),P(m+cos(b)*r,spring+sin(b)*r,v+.05)],skyTint)}}
  }
}
// The sloping cheek of a flight: a low wall from v0 at height y0 down to v1 at y1.
function westCheek(hall,f,[u,U],v0,y0,v1,y1,c){
  const P=westPoint(f),low=min(...westGround(f,[u,U],v0),...westGround(f,[u,U],v1))-.4;skyTint.set(c);
  for(const a of [u,U])roofFace(hall.trimSet,[P(a,low,v0),P(a,low,v1),P(a,y1,v1),P(a,y0,v0)],skyTint);
  roofFace(hall.trimSet,[P(u,low,v1),P(U,low,v1),P(U,y1,v1),P(u,y1,v1)],skyTint);skyTint.multiplyScalar(1.08);roofFace(hall.trimSet,[P(u,y0,v0),P(U,y0,v0),P(U,y1,v1),P(u,y1,v1)],skyTint);
  const m=(v0+v1)/2;for(const [a,b,y] of [[v0,m,y0],[m,v1,(y0+y1)/2]])solidPart(oblong(f,u,U,a,b),low,y-low);
}
// A tall chimney of rough stone.
function westStack(hall,x,z,w,d,low,high,color){
  const at=axes(x,z),q=oblong(at,-w/2,w/2,-d/2,d/2);eachEdge(q,(a,b)=>hallWall(hall.set,a,b,low,high,color,wallKinds.ashlar,null));
  capStone(hall.trimSet,oblong(at,-w/2-.14,w/2+.14,-d/2-.14,d/2+.14),high-.7,high-.45,'#9c958b');capStone(hall.trimSet,oblong(at,-w/2-.14,w/2+.14,-d/2-.14,d/2+.14),high,high+.22,'#9c958b');
}

// 182 George Street, the Pearce House, Angell and Swift, 1898, now Applied Mathematics: pale rough granite trimmed with
// brownstone. A round tower with an open row of arches under a tall cone, an arched porch with a balcony, steep gables
// and two high chimneys.
function pearceHouse(hall){
  const {set,trimSet,floor:F,levels,top,wall,name,look,color}=hall,brown=westBrown,wine=look.rc,L=levels[1];
  // The porch, between the tower and the west gable.
  const spot=westSpot(hall,[402.6,75],[398,75],400.3,75),f=westFrame(spot),D=2.8;
  tread(trimSet,oblong(f,-2.3,2.3,-.1,D),spot.y-1,F,brown);
  westArcade(hall,f,{u0:-2.3,u1:2.3,low:F,top:L-.2,v:D,arches:[[-1.74,.33,F+1.75,F+.95],[0,1.14,F+1.75],[1.74,.33,F+1.75,F+.95]],c:color,ring:brown,wide:.24});
  for(const s of [-1,1]){
    westBox(hall,f,[s*1.72-.58,s*1.72+.58],[D-.34,D+.06],spot.y-1,F+.95,brown);for(const u of [1.26,2.2]){const [x,z]=f(s*u,D+.02);lathe(trimSet,x,z,[[.13,F+.95],[.1,F+1.1],[.1,F+1.6],[.17,F+1.75]],6,[brown])}
    solidPart(oblong(f,s*1.72-.58,s*1.72+.58,D-.34,D),spot.y-1,L-spot.y+1);const side=oblong(f,s*2.3-.15,s*2.3+.15,0,D-.1);
    eachEdge(s<0?side:[...side].reverse(),(a,b)=>hallWall(set,a,b,spot.y-1,L,color,wallKinds.ashlar,null));solidPart(side,spot.y-1,L-spot.y+1);
  }
  westBox(hall,f,[-2.5,2.5],[-.05,D+.16],L-.24,L+.02,brown);skyTint.set('#5b4438');roofFace(trimSet,oblong(f,-2.3,2.3,0,D).map(([x,z])=>[x,L-.25,z]),skyTint);westOver(f,[-2.4,2.4],[0,D+.1],L-.24,L+.02);
  railings(trimSet,[f(-2.3,.1),f(-2.3,D),f(2.3,D),f(2.3,.1)],L+.02,.85,brown);
  westDoor(hall,f,{floor:F,w:1.7,h:2.3,leaf:'#4b2f26',trim:brown,head:'light',edge:.2});wallPatch(hall,f,-1.9,1.9,L+.5,top-.5,{win:'one',n:4,w:.8,h:2,sill:.4,c:brown,wall:'plain',t:'#6b4433'});
  // Two flights with a landing of brick between them.
  const rest=F-1.05,v=westFlight(hall,f,{w:2.1,v:D,top:F,to:rest,c:brown,rails:[1]}).v;
  westLanding(hall,f,[-1.75,1.75],v+1.5,rest,'#9a5a48',v);const end=westFlight(hall,f,{w:3.3,v:v+1.5,top:rest,c:brown,rails:[1]}).v;
  for(const s of [-1,1]){westCheek(hall,f,s<0?[-1.42,-1.08]:[1.08,1.42],D,F+.12,v+.25,rest+.3,brown);westCheek(hall,f,s<0?[-2.05,-1.7]:[1.7,2.05],v+1.2,rest+.22,end+.15,elevation(...f(s*1.8,end))+.3,brown)}
  hall.porch=spot;kept.push([...f(0,4),3.2],[...f(0,7),2],[403.8,81.6,2.6]);
  // The tower: two storeys of stone, an open row of arches, a cornice and the cone.
  const X=405.25,Z=74.2,r=2.65,n=10,q=ringOf(X,Z,r,n,PI/n),A=top+.25,B=A+2.75,ground=elevation(X,Z)-1;
  eachEdge(q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),win=(h,y)=>({kind:'one',trim:brown,bay:l,count:1,w:1,h,sill:y,floor:4,tone:0});
    hallWall(set,a,b,ground,F+.1,brown,wallKinds.ashlar,null);hallWall(set,a,b,F+.1,L,color,wallKinds.ashlar,win(2.2,.7));hallWall(set,a,b,L,A,color,wallKinds.ashlar,win(2,.6));
    westArcade(hall,faceOf(a,b).at,{u0:0,u1:l,low:A,top:B,v:0,arches:[[l/2,.63,A+1.65,A+.35]],c:color,ring:brown,wide:.17,back:false});
  });
  for(const [y,Y,o] of [[F-.1,F+.12,.08],[L-.15,L+.15,.07],[A-.55,A-.1,.06],[A+.2,A+.36,.16]])moulding(trimSet,q,y,Y,o,brown);
  for(const [x,z] of ringOf(X,Z,r-.02,n,PI/n))lathe(trimSet,x,z,[[.2,A+.36],[.13,A+.5],[.13,A+1.4],[.22,A+1.65]],6,[brown]);
  eachEdge(ringOf(X,Z,r-.75,n,PI/n),(a,b)=>hallWall(set,a,b,A,B,'#5a4034',0,{kind:'one',trim:brown,bay:1.2,count:1,w:1.05,h:2.2,sill:.35,floor:2.75,tone:0}));
  moulding(trimSet,q,B-.1,B+.12,.12,brown);brackets(trimSet,q,B+.3,.4,.16,.22,.2,brown);moulding(trimSet,q,B+.28,B+.55,.34,brown);
  const tip=B+6.9;eachEdge(ringOf(X,Z,r+.42,20),(a,b)=>slopeFace(set,[[a[0],B+.55,a[1]],[b[0],B+.55,b[1]],[X,tip,Z]],wine));lathe(trimSet,X,Z,[[.24,tip-.75],[.2,tip-.2],[.05,tip+.35],[0,tip+.8]],7,[greenCopper]);
  partWall(q,wall.base,B+.5,name);partWall(ringOf(X,Z,1.2,6),wall.base,B+3.6,name);
  // Steep gables with copings: one at the west end of the front, one right of the tower, and a broad one to the east.
  const gable=(a,b,u,w,rise,deep,lights,y=.5)=>{const g=faceOf(a,b),at=(s,v=0)=>g.at(u+s,v);copedGable(hall,at,{w,rise,deep,t:brown,out:.05});for(const [s,W,H] of lights)westRound(hall,at,s,top+y,W,H,{trim:brown,edge:.18,v:.12});return at};
  gable([398,76.3],[390.3,76.3],3.85,7.3,5.4,8,[[-.62,.9,2.1],[.62,.9,2.1]]);gable([413.1,73.6],[407.1,73.7],2.7,4.4,4,6,[[0,1.05,2.3]],.2);
  const broad=gable([412.7,56],[413.1,73.6],12.5,9.6,6.8,9,[[-1.95,.85,2.1],[-.85,.85,2.1],[.85,.85,2.1],[1.95,.85,2.1]],.45);
  westBox(hall,broad,[-2.9,2.9],[0,.95],top-.3,top+.05,brown);railings(trimSet,[broad(-2.8,.08),broad(-2.8,.85),broad(2.8,.85),broad(2.8,.08)],top+.05,.75,westIron,.3);
  for(const u of [-.45,.45])wallPanel(trimSet,broad(u-.1,0),broad(u+.1,0),top+3.6,top+4.4,'#33363c',.09);
  const north=faceOf([414.3,48.7],[414.3,53.8]);frontGable(hall,(u,s)=>north.at(north.l/2+u,s),{w:5.3,pitch:1,deep:8,c:'#7d4a3a',win:'one',ww:1,wh:1.3,sill:.45});
  const back=faceOf([386.6,71],[386.6,59.3]);copedGable(hall,(u,s=0)=>back.at(4+u,s),{w:4.6,rise:3.8,deep:6,t:brown,win:'one',ww:1.6,wh:2.1,sill:.2});roundTower(hall,{at:[388.6,60.9],r:2.1,n:8,up:.5,capH:2.7,win:'one',rc:wine,corbel:.3});
  // Two little dormers and the two chimneys.
  for(const u of [4.9,6.9]){const e=faceOf([412.7,56],[413.1,73.6]),[x,z]=e.at(u,-.7),[a,b]=e.at(u,.3);dormer(set,trimSet,x,z,a-x,b-z,top+.7,{kind:'hip',w:1.3,h:1.35,wall:brown,trim:'#9a6a52',win:'one',roof:wine})}
  westStack(hall,413.35,57.9,1.3,2.2,elevation(413.4,57.9)-.4,top+8,color);solidPart(oblong(axes(413.35,57.9),-.65,.65,-1.1,1.1),elevation(413.4,57.9)-.4,top+8-elevation(413.4,57.9));westStack(hall,404.4,66.4,1.9,1.3,top+1,top+9.2,color);
  for(const line of [[[403,85.25],[412.6,84.95]],[[390.6,85.5],[397.2,85.35]]])westWall(line,.42,{c:brown,cap:'#96644c',skin:'rubble',half:.24});
}

// 180 George Street, Philip Johnson, 1961: a glass box behind slim posts, which meet in a lattice of flat diamonds under
// the edge of the roof. Broad steps lead up between low walls.
function computingLab(hall){
  const {q,trimSet,reach,floor,front:f,spot,set}=hall,brown='#80604f',dark='#6b4f41',o=widen(q,.62),high=reach-.3,V=.5;
  prism(trimSet,o,high,reach+.06,brown);skyTint.set('#5c463b');roofFace(trimSet,o.map(([x,z])=>[x,high,z]),skyTint);
  const bar=(P,a,b)=>{const [u,y]=a,[U,Y]=b;skyTint.set(brown);roofFace(trimSet,[P(u,y-.09,V),P(U,Y-.09,V),P(U,Y+.09,V),P(u,y+.09,V)],skyTint);skyTint.multiplyScalar(.72);roofFace(trimSet,[P(u,y-.09,V),P(U,Y-.09,V),P(U,Y-.09,V-.3),P(u,y-.09,V-.3)],skyTint)};
  for(const {l,at} of wallsLike(hall,l=>l>5)){
    const n=round(l/2.29),w=l/n,P=westPoint(at);
    for(let k=0;k<=n;k++){
      const [x,z]=at(k*w,V);prism(trimSet,oblong(at,k*w-.09,k*w+.09,V-.18,V),min(floor,elevation(x,z))-.2,high,k%2?brown:'#8a6958',false);
      if(k<n){const m=(k+.5)*w,mid=high-.55;bar(P,[k*w,high-.12],[m,mid]);bar(P,[m,mid],[(k+1)*w,high-.12]);bar(P,[k*w,high-1],[m,mid]);bar(P,[m,mid],[(k+1)*w,high-1])}
    }
  }
  // The terrace along the front, its low walls, and the steps in the middle.
  const half=spot.l/2,d=2.3,paving='#c9bfae';westLanding(hall,f,[-half-.4,half+.4],d,floor,paving);
  const end=westFlight(hall,f,{w:6,v:d,top:floor,c:paving,rise:.19,run:.36}).v;handrail(trimSet,f,0,d+.05,floor,end-.1,elevation(...f(0,end))+.15);
  for(const s of [-1,1]){const u=[s*3.1,s*(half+.4)].sort((a,b)=>a-b);westSolid(hall,f,u,[d,d+.24],min(...westGround(f,u,d))-.4,floor+.12,dark);westCheek(hall,f,s<0?[-3.36,-3.1]:[3.1,3.36],d+.2,floor+.12,end+.1,elevation(...f(s*3.2,end))+.2,dark)}
  for(const s of [-1.1,1.1])westDoor(hall,f,{u:s,v:.1,floor,w:.95,h:2.35,leaf:'#eceae2',trim:'#eceae2',head:'none',edge:.09,pair:false,panes:true});
  hall.porch=spot;for(let u=-half+1.5;u<half;u+=2.6)kept.push([...f(u,1.1),2]);
}

// The Applied Mathematics building at 170 Hope Street, photographed from there in March 2021: two storeys of rust-brown steel
// shingles from the ground up, and a third of grey panels that stands back at the north end. The other sides, which no photograph
// shows, have the same three storeys.
function shingledBox(hall){
  const {q,set,trimSet,wall,name,floor}=hall,rust='#7a3b25',grey='#a9adad',R=floor+8.1,top=floor+10.8,o=widen(q,.08),low=min(...o.map(a=>elevation(...a)))-.5;
  const f=northWall([474.38,49.02],[471.98,74.28]),k=northKit(hall),north=([x,z])=>z<60?[x,z+1.9]:[x,z],up=widen(q,-.25).map(north),win=(at,l,n,y,c,wall,h=1.9)=>wallPatch(hall,at,.8,l-.8,y-.3,y+h+.2,{win:'punched',n,w:1.7,h,sill:.3,c,wall,t:'#8f9695',v:.03});
  for(const [ring,y,Y,c,w] of [[o,low,R,rust,'shingle'],[up,R-.3,top,grey,'panel']])eachEdge(ring,(a,b)=>{
    const g=faceOf(a,b);hallWall(set,a,b,y,Y,c,wallKinds[w],null);if(b[1]-a[1]>0&&a[0]>470)return;const n=g.l>20?5:3;
    if(w==='panel')win(g.at,g.l,n,floor+8.4,c,w,1.7);else for(const y of [1.2,4.85])win(g.at,g.l,n,floor+y,c,w);
  });
  // Towards Hope Street, from the south end to the north: four windows below, five above and six at the top, and the way in.
  for(const [y,h,v,list] of [[1.2,1.9,.06,[-8.9,-5.5,-2,1.35]],[4.85,1.9,.06,[-8.9,-5.5,-2,1.35,4.9]],[8.35,1.75,-.2,[-11.4,-8.3,-5,-1.7,1.35,4.4]]])for(const u of list){k.box(f,u-.95,u+.95,v-.1,v,floor+y-.08,floor+y+h+.08,'#8f9695');k.pane(f,u,floor+y,1.75,h,'punched',{t:'#8f9695',v:v+.02,fill:1})}
  capRoof(set,o,R+.02,'#d9dad6');moulding(trimSet,o,R-.06,R+.12,.05,'#5b4c46');capRoof(set,up,top-.05,'#e6e6e2');moulding(trimSet,up,top-.08,top+.1,.06,'#c3c7c6');
  const g=f(-3,0),base=floor;k.box(f,2.65,8.35,-.02,.1,base-.4,base+3.25,'#3d4142');k.box(f,5.75,8.2,.05,.14,base-.3,base+3.1,'#a3a7a7');
  hall.porch=doorOn(hall,[f(13,.1),f(-13,.1)],13-4.2,{kind:'glass',w:2.8,h:2.9,d:.6,canopy:false,color:'#3d4142'});
  skyWall(o,wall.base,R,name);skyWall(up,wall.base,top,name);
  // A low wall of brownstone along the pavement, open where the walk to the door comes in.
  for(const line of [[[481.7,82.2],[484,61.2]],[[484.45,57],[485.6,47]]])westWall(line,.42,{c:'#8d6154',cap:'#9c7264',skin:'ashlar',half:.24,step:2.6});
  // The big old tree on the lawn before it.
  trees.push({x:478.4,z:63.4,r:4.4});block(478.4,63.4,.8,.8,6).trunk=true;forest.push({x:478.4,z:63.4,size:.98,color:4,kind:0,turn:2.1,tint:1});kept.push([478,68.5,3.4]);
  // A long stone bench by the way in.
  const F=hall.front,y=elevation(...F(-6.5,2.6));westSolid(hall,F,[-8.6,-4.6],[2.3,2.8],y+.3,y+.48,'#aeaca5');for(const u of [-8.1,-5.1])westBox(hall,F,[u-.14,u+.14],[2.34,2.76],y-.2,y+.3,'#93918a');
}

// Mencoff Hall, 1844, built as the cabinet of the Historical Society: a small stucco temple up two flights of steps.
function mencoffFront(hall){
  const {trimSet,front:f,spot,floor,top}=hall,stone='#b9b2a4',brown='#8b6a57';
  // A tall stone frame with a flat hood, a lattice in its upper part and white doors.
  for(const s of [-1,1])westBox(hall,f,[s*1.3-.24,s*1.3+.24],[-.05,.2],floor,floor+4.5,'#a9a294',false);westBox(hall,f,[-1.6,1.6],[-.05,.24],floor+4.3,floor+4.75,'#a9a294');westBox(hall,f,[-1.85,1.85],[-.05,.48],floor+4.75,floor+4.95,'#8f897d');
  westDoor(hall,f,{floor,w:2.1,h:2.55,leaf:'#efece3',trim:'#efece3',head:'none',edge:.02,panes:true});
  wallPanel(trimSet,f(-1.05,0),f(1.05,0),floor+2.65,floor+4.3,'#efece3',.06);const n=5,P=westPoint(f),w=2/n,h=1.5/4;skyTint.set(westGlass);
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const u=-1+(i+.5)*w,y=floor+2.73+(j+.5)*h,a=w/2-.05,b=h/2-.05,m=.035;for(const [p,r] of [[1,0],[0,1],[-1,0],[0,-1]])roofFace(trimSet,p?[P(u+p*m,y,.09),P(u+p*a,y-b,.09),P(u+p*a,y+b,.09)]:[P(u,y+r*m,.09),P(u-a,y+r*b,.09),P(u+a,y+r*b,.09)],skyTint)}
  wallLetters(f,0,top-.95,'HISTORICAL SOCIETY.',7.6,.62,'#6b6862',hall.color,.05);
  rakeTrim(trimSet,f,spot.l+1,top-.36,(spot.l/2+.5)*.42,.36,westWhite);
  for(const s of [-1,1]){const k=spot.l/2-.45;wallPanel(trimSet,f(s*k-.45,0),f(s*k+.45,0),floor,top-1.75,hall.color,.12);westBox(hall,f,[s*k-.5,s*k+.5],[0,.2],top-1.75,top-1.4,'#9b978e')}
  // One flight to a landing, another to the pavement, between granite piers.
  westLanding(hall,f,[-1.7,1.7],1.2,floor,stone);const rest=floor-.55,a=westFlight(hall,f,{w:2.9,v:1.2,top:floor,to:rest,c:stone,rise:.2,rails:false}).v,b=a+2.7;
  westLanding(hall,f,[-1.5,1.5],b,rest,'#b3aca0',a);const end=westFlight(hall,f,{w:2.7,v:b,top:rest,c:stone,rise:.2}).v;
  for(const s of [-1,1]){handrail(trimSet,f,s*1.36,1.1,floor,b,rest);westPier(...f(s*1.75,end+.1),1.35,.24,'#a59f94','#b5afa3');westWall([f(s*2.05,end+.15),f(s*5.6,end+.15)],.35,{c:brown,cap:'#9a7a66',skin:'plain',fence:.8})}
  hall.porch=spot;westKeep(spot,2.4,2.4);kept.push([...f(0,6),2.2]);
}

// The Nightingale–Brown House, 1792: a middle that steps forward under a pediment, with a white porch on broad steps of
// brownstone and a Palladian window over it. Urns stand on the balustrade.
function nightingaleFront(hall){
  const {trimSet,front:f,spot,floor,levels,top,q}=hall,w=3.7,d=2,h=3.05,brown='#875848';
  const n=7,y=max(...westGround(f,[-2,0,2],d+n*.33)),rise=(floor-y)/(n+1);westLanding(hall,f,[-w/2-.1,w/2+.1],d+.1,floor,brown);
  for(let i=1;i<=n;i++)tread(trimSet,oblong(f,-w/2-.1-i*.12,w/2+.1+i*.12,0,d+.1+i*.33),min(...westGround(f,[-2.6,2.6],d+n*.33))-.4,floor-i*rise,i%2?'#7b4f41':brown);
  for(const s of [-1,1]){westColumn(hall,...f(s*1.5,d-.28),floor,h,.19,westWhite);westBox(hall,f,[s*1.52-.18,s*1.52+.18],[0,.12],floor,floor+h,westWhite,false);wallPanel(trimSet,f(s*.98-.22,0),f(s*.98+.22,0),floor+.8,floor+2.2,westGlass,.07)}
  westTop(hall,f,{w,d,y:floor+h,h:.45});westDoor(hall,f,{floor,w:1.15,h:2.2,leaf:'#26302e',head:'fan',edge:.2,pair:false});
  const Y=levels[1]+.35;wallPatch(hall,f,-1.6,1.6,Y,levels[2]-.05,{win:'palladian',w:2.9,h:3,sill:.1,t:westWhite});railings(trimSet,[f(-1.55,.1),f(-1.55,.5),f(1.55,.5),f(1.55,.1)],Y,.7,westWhite,.26,3);
  for(const [x,z] of q.filter((a,i)=>{const b=q[(i+q.length-1)%q.length],c=q[(i+1)%q.length];return a[0]<-22&&hypot(a[0]-b[0],a[1]-b[1])>3&&hypot(a[0]-c[0],a[1]-c[1])>3}))lathe(trimSet,x,z,[[.16,top+.9],[.09,top+1],[.24,top+1.25],[.26,top+1.4],[.1,top+1.55],[0,top+1.8]],7,[westWhite]);
  hall.porch=spot;westKeep(spot,2.4,4.8);
}

// The Packet Building, Fenton Keyes, about 1970: rough granite with balconies behind thin rods at both ends, and between
// them a taller middle behind close slats of metal, over a dark red sign.
function packetFront(hall){
  const {set,trimSet,front:f,spot,floor,levels,top,wall,name}=hall,stone='#b09d92',dark='#3f3b3a',rod='#a9aaa8',end=spot.l/2,M=11.1,V=1.25,P=westPoint(f);
  const line=(u,y,Y,v,w=.035,c=rod)=>{skyTint.set(c);roofFace(trimSet,[P(u-w,y,v),P(u+w,y,v),P(u+w,Y,v),P(u-w,Y,v)],skyTint);roofFace(trimSet,[P(u-w,y,v),P(u-w,Y,v),P(u-w,Y,v-.09),P(u-w,y,v-.09)],skyTint)};
  for(const s of [-1,1]){
    const [a,b]=s<0?[-end,-M]:[M,end];
    for(let i=1;i<=4;i++){
      const y=levels[i],deep=i<4;westBox(hall,f,[a,b],[-.05,V-.1],y-(deep?.5:.1),y+(deep?.55:.12),deep?stone:'#8f8782');skyTint.set('#6d625c');roofFace(trimSet,oblong(f,a,b,0,V-.1).map(([x,z])=>[x,y-(deep?.5:.1),z]),skyTint);
      if(deep)wallPatch(hall,f,a+(s<0?3:1.4),b-(s<0?1.4:3),y+.55,levels[i+1]-.1,{win:'ribbon',n:3,c:dark,wall:'plain',t:dark});
      if(deep)westOver(f,[a,b],[0,V-.1],y-.5,y+.55);
    }
    for(let k=0;k<=8;k++)line(lerp(a,b,k/8),levels[1]-.8,top+.2,V);
  }
  // The middle, in three parts.
  const low=levels[1]-.35,high=top+2.7,box=[f(M,-15),f(M,.95),f(-M,.95),f(-M,-15)];eachEdge([...box].reverse(),(a,b)=>hallWall(set,a,b,low,high,stone,wallKinds.concrete,null));
  capRoof(set,box,high-.1,'#8f8a84');moulding(trimSet,[...box].reverse(),high-.1,high+.1,.05,rod);skyWall(box,wall.base,high,name);skyTint.set('#5c5350');roofFace(trimSet,[P(-M,low,0),P(M,low,0),P(M,low,.95),P(-M,low,.95)],skyTint);
  wallPatch(hall,f,-3.35,3.35,low+.3,top-.2,{win:'curtain',n:5,rows:3,c:dark,wall:'plain',t:dark,v:.99});
  for(const u of [-3.6,3.6])line(u,low,high,1.02,.1,'#37333a');
  for(const i of [1,2,3,4])for(const s of [-1,1])wallPanel(trimSet,f(s*7.35-3.7,0),f(s*7.35+3.7,0),levels[i]-(i>1?.16:.3),levels[i]+.02,'#4d4644',1);
  for(let k=0;k<34;k++){const u=3.8+(k%17)*.45;line(k<17?u:-u,low+.05,top-.05,V,.028)}for(let k=0;k<9;k++)line(-3.2+k*.8,low+.05,top-.05,V,.028);
  for(const i of [2,3,4])wallPanel(trimSet,f(-M,0),f(M,0),levels[i]-.3,levels[i]-.21,rod,V+.01);
  // The entrance under its sign.
  for(const u of [-7.5,7.5])wallPatch(hall,f,u-3.6,u+3.6,floor-.4,low,{win:null,c:stone,wall:'concrete'});wallPanel(trimSet,f(-3.7,0),f(3.7,0),floor,low,dark,.06);westBox(hall,f,[-4,4],[0,1.45],low-.95,low-.02,'#5e2027');westOver(f,[-4,4],[0,1.45],low-.95,low-.02);wallLetters(f,0,low-.5,'THE PACKET BUILDING',6.4,.62,'#efe3d6','#5e2027',1.48);
}

// 200 Dyer Street, the School of Professional Studies: one cream storey with a stepped front over the door, wide shop
// windows and a round corner.
function dyerStreetFront(hall){
  const {set,trimSet,front:f,reach,floor,spot,color}=hall,edge='#b9bcb9',box=(w,y,Y,c,v=.3)=>westBox(hall,f,[-w,w],[-.6,v],y,Y,c);
  box(3,floor-.4,reach+.75,color,.16);box(1.75,reach+.7,reach+1.35,color,.16);box(3.08,reach+.7,reach+.84,edge,.24);box(1.83,reach+1.33,reach+1.47,edge,.24);
  for(const s of [-1,1])westBox(hall,f,[s*2.15-.7,s*2.15+.7],[0,.24],floor-.3,floor+3.05,color);
  const seal=group(campus,...[f(0,.19)[0]],0,f(0,.19)[1],atan2(spot.nx,spot.nz));seal.userData.base=0;
  sheetPlane(seal,sheetFace(150,150,(c,w)=>{c.fillStyle=color;c.fillRect(0,0,w,w);c.fillStyle='#8b8f8f';c.beginPath();c.arc(w/2,w/2,w*.49,0,TAU);c.fill();c.fillStyle='#f4f1e8';c.beginPath();c.arc(w/2,w/2,w*.45,0,TAU);c.fill();brownShield(c,w/2,w/2,w*.3)}),0,reach+.12,0,1.75,1.75);
  westBox(hall,f,[-3.4,3.4],[0,1.05],floor+2.98,floor+3.45,'#d9d7cf');westOver(f,[-3.4,3.4],[0,1.05],floor+2.98,floor+3.45);wallLetters(f,0,floor+3.22,'200 DYER STREET',3.6,.36,'#3c3a38','#d9d7cf',1.08);
  wallPanel(trimSet,f(-1.35,0),f(1.35,0),floor-.05,floor+2.98,'#3d4244',.18);westDoor(hall,f,{v:.2,floor,w:1.9,h:2.3,leaf:'#eeece5',trim:'#eeece5',head:'light',edge:.08,panes:true});
  for(const s of [-1,1])westBox(hall,f,[s*2.1-.08,s*2.1+.08],[.24,.36],floor+1.5,floor+2.3,'#f0e2b6');
  // The name on the left, over the window.
  const g=wallsLike(hall,(l,nx)=>nx<-.9&&l>11)[0],[x,z]=g.at(g.l/2-.4,.07),name=group(campus,x,0,z,atan2(spot.nx,spot.nz));name.userData.base=0;
  sheetPlane(name,cutWords([['BROWN UNIVERSITY',46],['SCHOOL OF PROFESSIONAL STUDIES',30]],'#3c3533',color,{w:560,h:110}),0,floor+4.35,0,5.4,1.06);
  // The round corner is higher, with a window of glass blocks.
  const c=ringOf(-441.6,485.9,4.05,16);eachEdge(c,(a,b)=>hallWall(set,a,b,reach-.6,reach+.75,color,0,null));for(const e of [faceOf([-445.7,483.7],[-444.8,482.7]),faceOf([-443.5,482],[-442.6,481.8]),faceOf([-441.3,482.3],[-439.6,483.7])])if(e.l>.9)wallPatch(hall,e.at,.1,e.l-.1,floor+.5,floor+3.4,{win:'factory',c:'#d9d7cf',wall:'plain',t:'#6e6a62'});capRoof(set,c,reach+.7,'#a9a69c');moulding(trimSet,c,reach+.62,reach+.8,.08,edge);
}

// 225 Dyer Street, Point225: glass between broad white frames over the dark brick of District Hall, a slot of dark glass
// with balconies, and a long white wing towards the river.
function point225(hall){
  const {set,trimSet,floor:F,wall,name,reach}=hall,white='#e4e7e6',brick='#4f403b',dark='#3b4043',glass='#7d9aa1',orange='#e0622c',P=(q,y,Y,c,kind=0,win=null)=>eachEdge(q,(a,b)=>hallWall(set,a,b,y,Y,c,kind,win,y));
  const roof=(q,y,c='#a9aba8')=>{capRoof(set,q,y,c);moulding(trimSet,q,y-.02,y+.14,.04,white)},under=(q,y)=>{skyTint.set('#8b8e8d');roofFace(trimSet,q.map(([x,z])=>[x,y,z]),skyTint)};
  // The wing: three tall bands of narrow windows.
  const wing=[[-507.1,598.8],[-500.1,636.3],[-543.5,653.1],[-557.4,618.5]],t=F+20.2,step=(t-1-reach)/3;P(wing,reach-.1,t,white,wallKinds.panel);
  for(const i of [1,2,3]){const g=faceOf(wing[i],wing[(i+1)%4]);wallPatch(hall,g.at,1.2,g.l-1.2,reach+.35,t-.65,{win:'slit',n:round(g.l/1.9),rows:3,w:1.35,h:step*.84,sill:step*.08,c:white,wall:'plain',t:'#5d6568'})}
  roof(wing,t,'#e2e1dc');skyWall(wing,wall.base,t,name);
  // District Hall.
  const hallD=[[-493.7,592.6],[-472.8,593.4],[-473.2,612.6],[-494,612]],h=F+7.3;P(hallD,F-1.6,h,brick,1);capRoof(set,hallD,h-.1,'#6f6a66');moulding(trimSet,hallD,h-.1,h+.08,.06,'#3a302d');skyWall(hallD,wall.base,h,name);
  const dn=faceOf(hallD[0],hallD[1]),de=faceOf(hallD[1],hallD[2]);
  for(const [g,a,b] of [[dn,4.6,17.4],[de,3.4,16.6]])wallPatch(hall,g.at,a,b,F,F+5.7,{win:'curtain',n:round((b-a)/1.6),c:dark,wall:'plain',t:dark});
  for(const [g,u] of [[dn,3.7],[de,17.5]]){
    const [x,z]=g.at(u,.07),[X,Z]=g.at(u,1),s=group(campus,x,0,z,atan2(X-x,Z-z));s.userData.base=0;
    sheetPlane(s,sheetFace(48,420,(c,w,H)=>{c.fillStyle=brick;c.fillRect(0,0,w,H);c.fillStyle=orange;c.translate(w/2,H/2);c.rotate(-PI/2);c.font='bold 44px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('DISTRICT HALL',0,2,H-10)}),0,F+3.1,0,.62,5.4);
  }
  // A set-back storey on round posts, and the glass block with its white frame.
  const inner=[[-501,597.5],[-476.6,598.4],[-477.4,622.6],[-501,621.8]],block=[[-503.5,595],[-474.2,596],[-475,624.1],[-503.5,623.1]],y=F+8.6,T=F+21;P(inner,F,y,dark,0,{...paneOf('curtain',4.3,1.7,dark,{},{}),count:14});
  under(block,y);P(block,y,T,white,wallKinds.panel);roof(block,T);skyWall(block,wall.base,T,name);
  for(const [x,z] of [[-475.6,597.2],[-476,622.6],[-488,622.4],[-475.8,610]]){const o=ringOf(x,z,.3,8),g=elevation(x,z)-.4;prism(trimSet,o,g,y,'#c9cdcc',false);solidPart(ringOf(x,z,.36,4,PI/4),g,y-g)}
  for(const e of [0,1,2]){const g=faceOf(block[e],block[e+1]);for(const Y of [y+1,y+6.6])wallPatch(hall,g.at,e===2?1.2:.5,g.l-1.6,Y,Y+4.7,{win:'curtain',n:round(g.l/2.1),rows:2,c:glass,wall:'plain',t:'#46535a'})}
  for(const [g,u] of [[faceOf(block[0],block[1]),26.6],[faceOf(block[1],block[2]),2.7]]){
    const [x,z]=g.at(u,.07),[X,Z]=g.at(u,1),s=group(campus,x,0,z,atan2(X-x,Z-z));s.userData.base=0;
    sheetPlane(s,sheetFace(250,84,(c,w,H)=>{c.fillStyle=white;c.fillRect(0,0,w,H);c.fillStyle=orange;c.beginPath();c.arc(46,H/2,30,0,TAU);c.fill();c.fillStyle='#4a3b35';c.font='bold 74px Arial,sans-serif';c.textBaseline='middle';c.fillText('225',88,H/2+4)}),0,T-.75,0,3.1,1.04);
  }
  // The dark slot with its balconies, and the plant on the roof.
  const slot=[[-501,621],[-477.6,621.8],[-478,637],[-500.1,636.2]],S=F+20.4;P(slot,F-.6,S,dark,0,{...paneOf('curtain',4,1.6,'#2f3437',{},{}),count:9});capRoof(set,slot,S-.05,'#7d807e');skyWall(slot,wall.base,S,name);
  const e=faceOf(slot[1],slot[2]);for(const Y of [F+8.4,F+14.2,S])westBox(hall,e.at,[0,e.l],[-.1,Y===S?1.3:.9],Y-.5,Y,Y===S?'#5a4a3c':'#33383b');
  for(const Y of [F+8.4,F+14.2])railings(trimSet,[e.at(1.2,.85),e.at(e.l-.3,.85)],Y,.9,'#4a4f52',.5,3);
  roofBox(hall,{at:[-492,612],w:17,d:15,h:2.7,c:'#4d4f50',wall:'seam',y:T});
}
