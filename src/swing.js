// Web swing: the ropes, the arcs, the walls and the leaps. How it looks and sounds is in webs.js.
// A web has one fixed end on a real cornice, ridge, lamp post or branch. Coordinates on the line and velocities are
// world metres. Only player.y is relative to the ground, which changes rapidly on College Hill.
//
// A swing is an arc of a circle that begins along the way Bruno is already going, so a web never yanks: it hangs slack
// until the arc that fits his fall just clears what lies below. From there gravity does the work and speed is only
// traded for height and back. The web itself gives a little, as silk does, which lets a low roof carry a long arc.
// `flow` grows with every web let go at a good moment and raises the speed he can keep.
const SWING=4;
const webStill=()=>({line:null,last:null,target:null,next:0,cool:0,held:false,dash:false,wall:null,noWall:0,zip:null,zips:2,aim:null,aimAt:0,perch:null,
  trick:null,tricks:0,style:0,flow:0,chain:0,length:0,age:0,air:0,land:-5,rolled:-5,clean:-5,hand:1,mouse:null,tap:false,turn:0});
const web={...webStill(),tilt:0,look:0,lean:0,lag:0,seen:0,near:1,nearAt:0,towers:null};
// The most speed, all told; friends.js and serve.py know up to 45. The speed of an unhurried swing at the bottom of its
// arc, and what flow adds. Gravity on the way up and down, and in a dive.
const webTopSpeed=44,webPace=29,webFlow=11,webRise=21,webFall=25,webDive=48,webClear=2.15;
const slingHeight=1.23,webRadius=.48;
function registerRoof(g,w,d,y,rise,ridge){
  // Keep the same axes and hip lengths as the roof mesh, relative to the
  // main walls. Small porch pediments have no effect on the main roof.
  let root=g;
  while(root&&!root.userData.hall)root=root.parent;
  const b=root?.userData.hall;
  if(!b||w*d<b.w*b.d*.68||b.roof&&w*d<4*b.roof.span*b.roof.half)return;
  g.updateWorldMatrix(true,false);
  const e=g.matrixWorld.elements;
  b.roof={x:e[12]-b.x,z:e[14]-b.z,ux:e[0],uz:e[2],half:d/2,span:w/2,hipped:(1-ridge)*w/2,h:y+e[13],rise};
}
function webTop(b,x,z){
  const q=b.roof,base=b.base??elevation(b.x,b.z);
  if(!q)return base+b.h;
  const dx=x-b.x-q.x,dz=z-b.z-q.z;
  const across=abs(dz*q.ux-dx*q.uz)/q.half;
  const end=q.hipped?(abs(dx*q.ux+dz*q.uz)-q.span)/q.hipped+1:0;
  return base+q.h+min(q.lid??1/0,q.rise*max(0,1-max(across,end))); // `lid`: the height of a flat deck along the ridge
}
// Highest walkable surface at this height. One radius is used for both
// ascent and landing so that a wall cannot catch a toe at its own parapet.
function webFloor(x,z,y,pad=.13){
  let floor=elevation(x,z);
  for(const b of wallsAt(x,z))if(!b.trunk&&touching(b,x,z,webRadius)){
    const h=webTop(b,x,z);
    if(h>floor&&h<=y+pad)floor=h;
  }
  // The shut gates between the piers can be landed on too.
  const gate=elevation(x,z)+6.7;return inWebGate(x,z,webRadius)&&gate<=y+pad?max(floor,gate):floor;
}
function webObstruction(x,z,y,step=.09,r=webRadius){
  if(x<world.minX||x>world.maxX||z<world.minZ||z>world.maxZ)return webBoundary;
  let hit=null,top=y+step;
  for(const b of wallsAt(x,z)){
    if(b.trunk||!touching(b,x,z,r)||b.underside&&y+2.24<b.base+b.underside)continue;
    const height=webTop(b,x,z);
    if(height>top){hit=b;top=height}
  }
  if(inWebGate(x,z,r)&&y<elevation(x,z)+6.7)return webGate;
  return hit;
}
const inWebGate=(x,z,r)=>!state.openGate&&abs(x-gateX)<.42+r&&abs(z-gateZ)<4.1+r;
const webBoundary={h:Infinity},webGate={h:6.7};
function resetWeb(){
  Object.assign(web,webStill());hideWebs();
}
function sightLine(h,x,y,z,walls){
  const dx=h.x-x,dz=h.z-z;
  for(const b of walls){
    if(b.trunk||b.h<3||b===h.b&&h.branch)continue;
    const t=entersWall(b,x,z,dx,dz,0);
    if(t>=.993)continue;
    // The near edge of the same sloping roof may sit below this line.
    if(webTop(b,x+dx*t,z+dz*t)>lerp(y,h.y,t)+.18)return false;
    if(b.roof){
      for(let u=t+.08;u<.99;u+=.09){
        const X=x+dx*u,Z=z+dz*u;
        if(!touching(b,X,Z,.001))break;
        if(webTop(b,X,Z)>lerp(y,h.y,u)+.18)return false;
      }
    }
  }
  return true;
}
// ---------- What a web can hold on to
// The way he is going and the way the player looks, together.
function webCourse(){
  let fx=-sin(state.yaw),fz=-cos(state.yaw);const v=hypot(player.vx,player.vz);
  if(v>6&&(player.vx*fx+player.vz*fz)/v>.2){fx+=player.vx/v*.7;fz+=player.vz/v*.7;const l=hypot(fx,fz);fx/=l;fz/=l}
  return [fx,fz];
}
// Every real point ahead: cornices every few metres, ridges, crowns of trees, lamp posts, and towers from further off.
// `offer` gets the wall, the point and how it lies: forward, to the right and above the paw.
function webPoints(span,fx,fz,offer){
  const {x,z}=player,y=elevation(x,z)+player.y+slingHeight,area=wallsIn(x-span,x+span,z-span,z+span);
  const put=(b,X,Z,Y,kind)=>{const dx=X-x,dz=Z-z,on=fx*dx+fz*dz;if(on>3)offer({x:X,y:Y,z:Z,b,branch:kind===1,lamp:kind===2,on,off:fx*dz-fz*dx,lift:Y-y})};
  const edges=b=>{
    const p=b.poly||boxOutline(b);
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const dx=p[i]-p[j],dz=p[i+1]-p[j+1],n=max(1,Math.ceil(hypot(dx,dz)/8));
      for(let k=0;k<n;k++){const X=p[j]+dx*k/n,Z=p[j+1]+dz*k/n;put(b,X,Z,webTop(b,X,Z)+.12)}
    }
  };
  for(const b of area){
    if(b.trunk){put(b,b.x,b.z,webTop(b,b.x,b.z)+b.h*.45,1);continue}
    if(b.h<5||b.car||b.w<2||b.d<2)continue;
    edges(b);
    if(b.roof){
      const q=b.roof;
      for(const s of [-1,0,1]){const X=b.x+q.x+s*q.ux*(q.span-q.hipped),Z=b.z+q.z+s*q.uz*(q.span-q.hipped);put(b,X,Z,webTop(b,X,Z)+.12)}
    }
  }
  for(const l of lamps)if(l.parent===campus&&abs(l.x-x)<span&&abs(l.z-z)<span)put(l,l.x,l.z,elevation(l.x,l.z)+lampHigh-.25,2);
  // Out on the greens a longer web reaches the SciLi, Carrie Tower or a steeple.
  web.towers??=barriers.filter(b=>b.h>=20&&!b.trunk&&!b.car&&b.w>=2&&b.d>=2);
  for(const b of web.towers)if(!area.has(b)&&abs(b.x-x)<130&&abs(b.z-z)<130)edges(b);
  return area;
}
const webSight=(h,x,y,z,area)=>sightLine(h,x,y,z,hypot(h.x-x,h.z-z)>70?wallsIn(min(x,h.x),max(x,h.x),min(z,h.z),max(z,h.z)):area);
// The best place for the next web: ahead and high, first on one hand and then on the other.
function findHook(){
  const {x,z}=player,y=elevation(x,z)+player.y+slingHeight,[fx,fz]=webCourse(),v=hypot(player.vx,player.vz);
  const ahead=clamp(11+v*.6,15,33),hand=abs(web.turn)>.3?-Math.sign(web.turn):web.hand?-1:1,high=max(0,state.pitch)*30,choices=[];
  const area=webPoints(62,fx,fz,h=>{
    const side=abs(h.off);
    if(side>h.on*1.7+3||side>42||h.lift<(h.lamp?1.2:2)||h.lift>60)return;
    // A web to a low point swings short: anything higher is worth going for.
    h.score=abs(h.on-ahead)*(h.on>62?.45:.6)+abs(side-9)*.5+(side<3.5?6:0)+(h.off*hand<0?5:0)+max(0,17+high-h.lift)*.95+max(0,h.lift-36)*.4
      +(h.branch?2.5:0)+(h.lamp?5:0)+(h.b===web.last?4:0);
    choices.push(h);
  });
  choices.sort((a,b)=>a.score-b.score);
  let best=null;
  for(const h of choices.slice(0,30)){
    if(!webSight(h,x,y,z,area))continue;
    // Better still if the web stays clear of corners as he passes the bottom.
    const u=h.on*.8,X=x+fx*u,Z=z+fz*u,low=max(elevation(X,Z)+4,y-7);
    if(low<h.y-1&&webSight(h,X,low,Z,area))return h;
    best??=h;
  }
  return best;
}
// Something to pull on for a zip: a real point on either hand, or one for both.
function findPull(){
  const {x,z}=player,y=elevation(x,z)+player.y+slingHeight,fx=-sin(state.yaw),fz=-cos(state.yaw),sides=[[],[]];
  const area=webPoints(74,fx,fz,h=>{
    if(h.on<9||h.lift<-5||h.lift>32||abs(h.off)>h.on)return;
    h.score=abs(h.on-34)*.5+abs(abs(h.off)-8)+abs(h.lift-4)*.6;sides[+(h.off>0)].push(h);
  });
  const found=sides.map(l=>l.sort((a,b)=>a.score-b.score).slice(0,14).find(h=>webSight(h,x,y,z,area)));
  return found[0]||found[1]?[found[0]??found[1],found[1]??found[0]]:null;
}
// A place to stand that the player looks at: the top of a lamp post or statue, a corner of a roof, a ridge.
function findPerch(){
  const {x,z}=player,y=elevation(x,z)+player.y+slingHeight,a=state.yaw,p=state.pitch,fx=-sin(a),fz=-cos(a),choices=[];
  const area=webPoints(58,fx,fz,h=>{
    if(h.branch||h.on<7||h.lift<-24||h.lift>30)return;
    const d=hypot(h.on,h.off),angle=abs(atan2(h.off,h.on)),tilt=abs(atan2(h.lift,d)-p-.06);if(angle>.42||tilt>.5||d>58)return;
    // The mark stays where it is while that will do.
    const o=web.aim,same=o&&o.b===h.b&&hypot(o.x-h.x,o.z-h.z)<1.6;h.score=angle*46+tilt*30+abs(d-28)*.22+(h.lamp?0:2)-(same?7:0);choices.push(h);
  });
  choices.sort((p,q)=>p.score-q.score);
  for(const h of choices.slice(0,14)){
    let {x:X,z:Z}=h,Y=h.lamp?h.y+.32:h.y-.12;
    if(!h.lamp){
      // In from the edge, so that he stands on the roof.
      const l=hypot(h.b.x-X,h.b.z-Z)||1;X+=(h.b.x-X)/l*.45;Z+=(h.b.z-Z)/l*.45;Y=webTop(h.b,X,Z);
      if(!touching(h.b,X,Z,.02)||webObstruction(X,Z,Y,.1,.3))continue;
    }
    if(Y-elevation(X,Z)>world.glideMax-3||!webSight({...h,y:max(h.y,Y+.5)},x,y,z,area))continue;
    return {x:X,y:Y,z:Z,b:h.b,lamp:h.lamp};
  }
  return null;
}

// ---------- The arc
function hookWeb(h){
  const [fx,fz]=webCourse(),dx=h.x-player.x,dz=h.z-player.z;
  web.hand=fx*dz-fz*dx>0?1:0;
  web.line={...h,from:elevation(player.x,player.z)+player.y,age:0,slack:true,arc:0,floor:-1e9,taut:0};
  web.last=h.b;web.target=null;web.chain++;web.zips=2;web.seen++;
  webSound('cast');
}
// The highest thing below him on the next stretch, roofs, parked cars and passing buses included.
function webGround(x,z,y,dx,dz,far){
  let top=-1e9;
  for(let i=0;i<=5;i++)top=max(top,webFloor(x+dx*far*i/5,z+dz*far*i/5,y,.3));
  if(!crowd.off&&prefs.motion)for(const c of traffic.cars){
    const u=(c.x-x)*dx+(c.z-z)*dz,v=(c.z-z)*dx-(c.x-x)*dz;
    if(u>-6&&u<far+8&&abs(v)<4.5){const h=elevation(c.x,c.z)+(c.k.h??1.5);if(h<y+.3)top=max(top,h)}
  }
  return top;
}
// Turn the way he moves towards the way he looks, without losing speed.
function webSteer(dt,rate,fx,fz){
  const v=hypot(player.vx,player.vz);if(v<.5)return;
  const now=atan2(player.vx,player.vz),want=atan2(fx,fz),off=atan2(sin(want-now),cos(want-now)),by=clamp(off*7,-rate,rate)*dt,a=now+(abs(by)>abs(off)?off:by);
  player.vx=sin(a)*v;player.vz=cos(a)*v;
  return off;
}
function pendulum(dt,fx,fz,f){
  const a=web.line,y=elevation(player.x,player.z)+player.y;a.age+=dt;
  // Turning right round on a web is quick: he whips about it.
  const off=webSteer(dt,2.7,fx,fz)??0;if(abs(off)>1.7)webSteer(dt,3.4,fx,fz);
  let vh=hypot(player.vx,player.vz);if(vh<4){player.vx+=fx*dt*24;player.vz+=fz*dt*24;vh=hypot(player.vx,player.vz)}
  const hx=player.vx/(vh||1),hz=player.vz/(vh||1);
  // He clears whatever lies below by a couple of metres. High up he does not drop all the way, so that he can climb
  // from swing to swing towards a tower.
  const floor=max(webGround(player.x,player.z,y,hx,hz,clamp(vh*.75,9,30))+webClear,min(a.y-6,a.from-13));
  a.floor=a.floor<-1e8?floor:lerp(a.floor,floor,1-Math.exp(-dt*(floor>a.floor?16:4)));
  const above=y-a.floor,longest=clamp((a.y-a.floor)*1.2,20,34);
  let v=hypot(vh,player.vY),path=atan2(player.vY,vh);
  if(a.slack){
    player.vY-=(player.vY>3?webRise*1.35:webFall)*dt;path=atan2(player.vY,vh);v=hypot(vh,player.vY);
    if(path<-.03&&above/(1-cos(path))<=longest){a.slack=false;a.arc=clamp(above/(1-cos(path)),4.5,longest);a.taut=a.age;webSound('taut')}
  }else{
    // The arc keeps to its lowest point, whatever the hill does in the meantime.
    if(path<-.12)a.arc=lerp(a.arc,clamp(above/(1-cos(path)),4.5,36),1-Math.exp(-dt*14));
    v-=webRise*sin(path)*dt;
    // He pumps like a child on a swing: up to a good pace, and higher with flow.
    const pace=webPace+webFlow*web.flow,own=sqrt(max(0,v*v+2*webRise*max(0,above)));
    v+=clamp((pace-own)*2.4,-2.2,path<.4&&f>-.3?15:0)*dt;if(f<-.3)v-=max(0,v-9)*dt*2;
    path+=v/a.arc*dt;v=max(v,3);
    player.vY=v*sin(path);const k=v*cos(path)/(vh||1);player.vx*=k;player.vz*=k;
  }
  a.path=path;
  const dx=a.x-player.x,dz=a.z-player.z,lift=a.y-y-slingHeight,on=dx*hx+dz*hz;
  // Whoever holds on is let off near the end of the upswing, before the web would hang the wrong way.
  if(lift<(path>0?.4:-.6)||path>.64||path>.25&&v<14||on<-34||a.age>4.5||a.slack&&(a.age>2.6||on<-3))letGo(true);
}
// Off the web. Late in the upswing it throws him up, early it throws him far; before that it just lets him drop.
function letGo(auto=false){
  const a=web.line;if(!a)return;
  dropWeb(a);web.line=null;web.cool=.13;web.next=0;
  if(a.slack)return;
  const vh=hypot(player.vx,player.vz),path=atan2(player.vY,vh);
  if(path<.3){if(path>-.1)webSound('off');return}
  const late=clamp((path-.34)/.5,0,1);
  if(auto){player.vY+=1;web.flow=max(web.flow,min(.3,web.flow+.06));webSound('off');return}
  const more=1.2+4.2*(1-late),k=1+more/max(8,vh);
  player.vx*=k;player.vz*=k;player.vY=min(21,player.vY+1.2+4.4*late);
  web.flow=min(1,web.flow+.2);web.clean=state.time;web.style+=10;web.seen++;webSound('clean');
}
function finishChain(){
  const m=round(web.length),n=round(web.style);
  if(web.chain>=2&&m>prefs.webRun&&m>=50){
    prefs.webRun=m;save();toast('Best web run · '+m+' m in '+web.chain+' swings'+(web.tricks?' · Style '+n:''),'web',2500);
  }else if(web.tricks>=2&&!state.run)toast('Web run · '+m+' m · Style '+n,'web',2000);
  web.length=web.chain=web.style=web.tricks=0;web.last=null;
}
// Off the ground. A run or a roll keeps its speed.
function spring(fx,fz){
  const pace=player.vx*fx+player.vz*fz,gain=max(0,17-pace);
  player.vx+=fx*gain;player.vz+=fz*gain;
  player.vY=14.5+(player.y>3?1.5:0);
  player.ground=false;web.age=0;
  webSound('leap');
}
// A short pull forward on two webs. It keeps the height and adds speed; two of them until the next swing.
function zipWeb(){
  const pull=web.zips>0&&findPull();if(!pull){note(196,.09,0,'triangle',.03);return}
  if(web.line)letGo();
  const v=hypot(player.vx,player.vz),pace=min(webTopSpeed-2,max(v,21)+7.5),fx=-sin(state.yaw),fz=-cos(state.yaw);
  player.vx=fx*pace;player.vz=fz*pace;player.vY=clamp(player.vY,3,6);
  web.zip={at:pull,age:0,point:null};web.zips--;web.wall=null;webSound('zip');
}
function zipping(dt,fire,hold){
  const q=web.zip;q.age+=dt;
  // Held on, with a place to stand ahead: go all the way there.
  if(!q.point&&hold&&!fire&&q.age>.13&&q.age<.26&&web.aim)q.point=web.aim;
  if(!q.point){webSteer(dt,3,-sin(state.yaw),-cos(state.yaw));player.vY-=8*dt;if(q.age>.28)web.zip=null;return}
  const p=q.point,y=elevation(player.x,player.z)+player.y,dx=p.x-player.x,dz=p.z-player.z,dy=p.y+.15-y,d=hypot(dx,dy,dz),v=clamp(hypot(player.vx,player.vz,player.vY),30,40);
  if(fire&&!web.held)q.early=state.time;
  q.best=min(q.best??1e9,d);
  if(d<max(1.3,v*dt*1.6)){
    Object.assign(player,{x:p.x,z:p.z,y:p.y-elevation(p.x,p.z),vx:0,vz:0,vY:0,ground:true,speed:0});
    web.zip=null;web.perch={...p,at:state.time,pace:v};web.zips=2;web.land=state.time;webSound('perch');
    if(state.time-(q.early??-9)<.3)launch(true);
    return;
  }
  if(q.age>2.6||d>q.best+1.5){web.zip=null;return}
  // A little over the edge first, then down on to it.
  const up=clamp((hypot(dx,dz)-2)*.12,0,1.4);
  player.vx=dx/d*v;player.vz=dz/d*v;player.vY=(dy+up)/d*v;
}
// Off a perch. Pressed just as he lands, the whole pull goes into the leap.
function launch(sharp){
  const p=web.perch,fx=-sin(state.yaw),fz=-cos(state.yaw),v=sharp?min(webTopSpeed-3,max(p.pace,30)+5):24;
  web.perch=null;player.vx=fx*v;player.vz=fz*v;player.vY=sharp?14:12.5;player.ground=false;web.age=0;web.cool=.22;
  if(sharp){web.flow=min(1,web.flow+.2);web.clean=state.time;web.style+=15}else finishChain();
  webSound('launch');
}
const webTricks=[['Flip',.62,20],['Corkscrew',.66,25],['Back tuck',.6,20],['Star spin',.72,30]];
function webTrick(){
  if(player.ground||web.perch||web.trick||web.wall||player.fall)return;
  const i=(web.lastTrick=(web.lastTrick??-1)+1)%webTricks.length;
  web.trick={i,at:state.time};web.tricks++;web.style+=webTricks[i][2];moving();webSound('trick');
}

// ---------- Walls and roofs
// The way out of the wall that he touches.
function webSide(b,x,z){
  if(b===webGate)return abs(x-gateX)>.42?[Math.sign(x-gateX),0]:[0,Math.sign(z-gateZ)||1];
  let X,Z,best=Infinity,ex=0,ez=0;const p=b.poly||boxOutline(b);
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1],t=clamp(((x-p[j])*dx+(z-p[j+1])*dz)/(dx*dx+dz*dz||1),0,1),qx=p[j]+dx*t,qz=p[j+1]+dz*t,d=(qx-x)**2+(qz-z)**2;
    if(d<best){best=d;X=qx;Z=qz;ex=dx;ez=dz}
  }
  const l=sqrt(best),inside=insidePolygon(p,x,z);
  if(l>.02)return inside?[(X-x)/l,(Z-z)/l]:[(x-X)/l,(z-Z)/l];
  const e=hypot(ex,ez)||1,n=[ez/e,-ex/e];return insidePolygon(p,x+n[0]*.1,z+n[1]*.1)?[-n[0],-n[1]]:n;
}
// Up the wall or along it, as the player looks. Speed carries over and wears off slowly.
function webRunUp(dt,fx,fz,high){
  const w=web.wall,into=-(fx*w.nx+fz*w.nz),along=fx*-w.nz+fz*w.nx,tx=-w.nz,tz=w.nx;
  w.age+=dt;w.pace=lerp(w.pace,high?17:14.5,1-Math.exp(-dt*(w.pace<15?5:w.age<.3?.2:1.5)));
  const up=max(into,0)+(into<.5?.3*clamp(1-w.age,-1,1):0),l=hypot(up,along)||1;
  w.up=up/l;w.along=along/l;
  player.vY=min(w.pace*w.up,26);
  // At the end of a run along a wall he is off it by himself.
  w.spent=w.age>1.5&&w.up<.12;
  player.vx=tx*w.pace*w.along-w.nx*3;player.vz=tz*w.pace*w.along-w.nz*3;
}
function webWallJump(fx,fz){
  const w=web.wall,into=-(fx*w.nx+fz*w.nz),v=max(12,w.pace*.8);
  // Along the wall, or straight back off it.
  const x=fx+w.nx*max(0,into),z=fz+w.nz*max(0,into);
  player.vx=x*v+w.nx*8;player.vz=z*v+w.nz*8;player.vY=max(12.5,player.vY*.7+4);
  web.wall=null;web.noWall=.25;web.cool=.16;web.age=0;webSound('leap');
}
// Subdivide fast landings so even a narrow parapet can catch the bear.
function webStep(dt,fx,fz,climbing,fire){
  const x0=player.x,z0=player.z,up=player.vY*dt;
  let y=elevation(x0,z0)+player.y;
  const n=max(1,Math.ceil(max(hypot(player.vx,player.vz)*dt,abs(up))/.28));
  const step=dt/n;
  let face=null;
  for(let i=0;i<n;i++){
    const x=player.x,z=player.z,X=x+player.vx*step,Z=z+player.vz*step;
    const safety=player.ground?.65:.12;
    const hit=webObstruction(X,Z,y,safety);
    if(!hit){player.x=X;player.z=Z}
    else if(hit===webBoundary){
      if(!webObstruction(X,z,y,safety))player.x=X;else player.vx=0;
      if(!webObstruction(player.x,Z,y,safety))player.z=Z;else player.vz=0;
    }else{
      let [nx,nz]=webSide(hit,x,z);const vh=hypot(player.vx,player.vz),into=-(player.vx*nx+player.vz*nz),sx=player.vx+nx*into,sz=player.vz+nz*into;
      // Slide along it, by the axes where a corner gets in the way.
      if(into>0&&!webObstruction(x+sx*step,z+sz*step,y,safety)){player.x=x+sx*step;player.z=z+sz*step}
      else{
        if(!webObstruction(X,z,y,safety))player.x=X;
        if(!webObstruction(player.x,Z,y,safety))player.z=Z;
      }
      // Caught in a corner or between two bays: straight up it.
      const caught=vh>2&&hypot(player.x-x,player.z-z)<vh*step*.12;if(caught&&climbing){nx=-fx;nz=-fz}
      const wants=web.wall||caught||into>vh*.38||-(fx*nx+fz*nz)>.72;
      if(climbing&&wants&&!web.noWall&&hit.h>1.1&&!hit.car){
        face=hit;
        if(!web.wall){
          if(web.line){dropWeb(web.line);web.line=null}
          web.wall={b:hit,nx,nz,age:0,up:1,along:0,pace:clamp(hypot(vh,max(0,player.vY))*.94,player.ground?12:14,36)};web.zip=null;web.zips=2;
          webSound('wall');if(vh>20)webImpact(x-nx*webRadius,y+1.1,z-nz*webRadius,vh*.5);
        }
        Object.assign(web.wall,{b:hit,nx,nz});player.ground=false;
        webRunUp(step,fx,fz,pressed('ShiftLeft','ShiftRight','boost','zip'));
      }else if(into>0){
        // A clipped corner costs next to nothing: he glances off along the wall.
        const l=hypot(sx,sz),keep=into<vh*.6&&l>.5?vh*.97/l:1;
        player.vx=sx*keep;player.vz=sz*keep;
        if(!player.ground&&into>3){player.vx+=nx*1.6;player.vz+=nz*1.6}
      }
    }
    const floor=webFloor(player.x,player.z,y,safety);
    if(player.ground&&y-floor>.63){player.ground=false;player.vY=0}
    let next=player.ground?floor:y+player.vY*step;
    if(player.vY>0)for(const b of wallsAt(player.x,player.z)){
      if(!b.underside||!touching(b,player.x,player.z,webRadius))continue;
      const cap=b.base+b.underside-2.25;
      if(y<=cap+.01&&next>cap){
        // Under a ledge he kicks off, rather than hanging there: right out from under a low one, such as a portico.
        next=cap;player.vY=0;letGo();
        if(web.wall){const off=cap-floor<4?15:9;player.vx=web.wall.nx*off;player.vz=web.wall.nz*off;web.wall=face=null;web.noWall=.4}
      }
    }
    if(!player.ground&&next<=floor&&player.vY<=0){
      const vh=hypot(player.vx,player.vz);
      if(web.line&&!web.line.slack&&fire&&vh>9){
        // The hill came up faster than the arc: a push with both feet, and on.
        next=floor+.02;player.vY=vh*.16;
      }else{
        player.ground=true;web.wall=null;web.zip=null;web.zips=2;
        if(player.vY< -3.6){
          web.land=state.landAt=state.time;dust.position.set(player.x,floor,player.z);
          // With speed left he rolls and is up again.
          if(climbing&&vh>8)web.rolled=state.time;
          webSound(player.vY<-15?'thump':'land');webImpact(player.x,floor,player.z,-player.vY);
        }
        if(web.line){dropWeb(web.line);web.line=null}
        finishChain();
      }
    }
    if(player.ground){next=floor;player.vY=0}
    const ceiling=world.glideMax+elevation(player.x,player.z);
    if(next>ceiling){
      next=ceiling;player.vY=min(player.vY,0);letGo();
      if(web.wall){player.vx=web.wall.nx*10;player.vz=web.wall.nz*10;web.wall=face=null;web.noWall=.8}
    }
    y=max(next,floor);
  }
  player.y=max(0,y-elevation(player.x,player.z));
  const traveled=hypot(player.x-x0,player.z-z0);
  if(!player.ground&&web.chain)web.length+=traveled;
  const w=web.wall;
  if(w&&face)w.off=0;
  if(w&&!face){
    // Over the edge of the roof in one leap that keeps the speed of the climb, or on past a corner.
    const over=w.up>.35&&(w.b===webGate||webTop(w.b,clamp(player.x-w.nx*.6,w.b.l,w.b.r),clamp(player.z-w.nz*.6,w.b.n,w.b.s))<y+.6);
    // A crack or a window sill is not the end of the wall.
    if(!over&&climbing&&(w.off=(w.off??0)+dt)<.07){player.speed=hypot(player.vx,player.vz);return}
    if(over&&climbing){
      const v=max(11,w.pace*.97);
      player.vx=fx*v;player.vz=fz*v;player.vY=clamp(w.pace*.32,5,8);web.age=0;webSound('vault');
    }else{player.vx+=w.nx*2.5;player.vz+=w.nz*2.5;player.vY=max(player.vY,4)}
    web.wall=null;
  }
  player.speed=hypot(player.vx,player.vz);
  const gait=face?hypot(player.vY,player.speed)*dt:traveled;
  if(gait<.001)player.phase=turn(player.phase,0,1-Math.exp(-dt*13));
  else player.phase+=gait*(face?.95:1.32);
  if(player.y<.04&&inRiver(player.x,player.z)){
    resetWeb();plunge(player.vx,player.vz);
  }
}

// ---------- One step of the bear
function swingWalk(dt,f,side,spin,high){
  if(!dt)return;
  const fire=pressed('Space','sling','padSling')||web.mouse!==null||web.tap,down=pressed('KeyQ','KeyC','lower');
  const press=fire&&!web.held,off=!fire&&web.held,dash=high&&!web.dash;
  web.tap=false;web.dash=high;
  if(fire||down||high)moving();
  const steering=clamp(spin-side,-1,1);
  web.turn=lerp(web.turn,steering,1-Math.exp(-dt*8));
  state.yaw+=steering*dt*(player.ground?2.68:web.line?2.4:2.15);
  const fx=-sin(state.yaw),fz=-cos(state.yaw);
  for(const k of ['cool','noWall'])web[k]=max(0,web[k]-dt);
  web.age+=dt;web.air=player.ground?0:web.air+dt;
  if(web.trick&&state.time-web.trick.at>webTricks[web.trick.i][1])web.trick=null;
  if(web.perch){
    const p=web.perch,t=state.time-p.at;player.speed=0;web.held=fire;
    if(press)launch(t<.32);
    else if(down||t>.15&&(abs(f)>.3||off&&t>.3)){
      web.perch=null;player.ground=false;player.vx=fx*f*8;player.vz=fz*f*8;player.vY=down?-2:5;finishChain();
    }else{if(t>.32&&web.chain)finishChain();player.facing=turn(player.facing,state.yaw,1-Math.exp(-dt*10));webFeel(dt,steering);return}
  }
  // Space can be held for an entire run. Let go on the upswing to carry the speed out of the arc.
  if(web.line&&(!fire||down))letGo();
  if(web.wall){
    const w=web.wall;
    if(down){player.vx=w.nx*4;player.vz=w.nz*4;player.vY=-6;web.wall=null;web.noWall=.35}
    // Looking up the wall, a press is a leap further up it; along it or away, a leap off.
    else if(press&&f>-.1&&-(fx*w.nx+fz*w.nz)>.6){if(w.age>.25&&w.pace<20){w.pace=23;w.age=.1;webSound('leap')}}
    else if(press||w.spent||off&&!(f>.12)||-(fx*w.nx+fz*w.nz)<-.35)webWallJump(fx,fz);
    else if(!fire&&!(f>.12)){player.vx=w.nx*2;player.vz=w.nz*2;web.wall=null;web.noWall=.3}
  }
  if(dash&&!player.ground&&!down&&!web.zip)zipWeb();
  // On landing he rolls first; a press leaps at once.
  if(fire&&!down&&player.ground&&(press||state.time-web.land>.17)){spring(fx,fz);web.next=0}
  // Held on, the next web waits until he has flown out his leap. A press sends it at once.
  if(fire&&!down&&!player.ground&&!web.line&&!web.wall&&!web.zip&&!web.cool&&(press||player.vY<3.5&&web.next<=state.time)){
    const hook=findHook();
    if(hook)hookWeb(hook);
    web.next=state.time+.06;
  }
  const climbing=(fire||f>.12)&&!down&&f>-.25;
  if(player.ground){
    const pace=(high?15:8.2)*f,along=player.vx*fx+player.vz*fz,k=1-Math.exp(-dt*(f>0&&along>pace?1.3:f?9:13));
    player.vx=lerp(player.vx,fx*pace,k);player.vz=lerp(player.vz,fz*pace,k);
    if(!f&&player.speed<.04)player.vx=player.vz=0;
    web.flow=max(0,web.flow-dt*.5);
  }else if(web.zip)zipping(dt,fire,high);
  else if(!web.wall){
    if(web.line)pendulum(dt,fx,fz,f);
    else{
      // He can bank in the air, but not turn on the spot. A dive trades height for speed.
      webSteer(dt,down?2.2:fire||f>0?1.8:.5,fx,fz);
      const along=player.vx*fx+player.vz*fz,want=f<-.1?-8:down?22:fire||f>0?19:0;
      if(want>0&&along<want||want<0&&along>want){const by=clamp(want-along,-26*dt,15*dt);player.vx+=fx*by;player.vz+=fz*by}
      // Back slows him down, to turn on to something he missed.
      const pace=f<-.3?9:webPace+webFlow*web.flow,v=hypot(player.vx,player.vz);
      if(v>pace){const k=1-(f<-.3?(v-pace)/v*2.4:min(.3,(v-pace)/v)*.5)*dt;player.vx*=k;player.vz*=k}
      player.vY-=dt*(down?webDive:player.vY>0?webRise:webFall);
      web.flow=max(0,web.flow-dt*.025);
    }
    const v=hypot(player.vx,player.vz,player.vY);
    if(v>webTopSpeed){const k=webTopSpeed/v;player.vx*=k;player.vz*=k;player.vY*=k}
  }
  web.held=fire;
  // The clinging itself happens where the wall is met.
  if(web.wall){player.vx=-web.wall.nx*3+player.vx*.98;player.vz=-web.wall.nz*3+player.vz*.98}
  webStep(dt,fx,fz,climbing,fire);
  if(player.fall)return;
  const w=web.wall,facing=w?atan2(w.nx*max(.02,w.up)+w.nz*w.along,w.nz*max(.02,w.up)-w.nx*w.along):player.speed<.5?state.yaw:atan2(-player.vx,-player.vz);
  player.facing=turn(player.facing,facing,1-Math.exp(-dt*(w?14:12)));
  webFeel(dt,steering);
  player.lift=0;
}
