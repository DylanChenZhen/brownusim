// ---------- The print
// On High the drawing is also printed, as a comic is: flat paint with a dry edge, screens of dots where light turns to
// shade and where things meet, ink spatter on what lies open, a thin edge of light, and colours a little out of
// register on what is far off or right at the lens, where a camera would blur. Far things keep to a colour family of
// their own. All of it lies on the surfaces themselves, so that none of it slides over the picture. inkPass() (ink.js)
// runs printCode for every pixel; the setting Look leaves it out.
const printed=()=>prefs.style!=='Inked';
// Red: pulls of a dry brush. Green: spatter. Blue: tufts, for grass and leaves. All dark on white.
const printArt=texture(512,512,(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h);c.globalCompositeOperation='multiply';
  const r=penRandom(2018),all=(x,y,reach,draw)=>{for(const X of [x-w,x,x+w])for(const Y of [y-h,y,y+h])if(X>-reach&&X<w+reach&&Y>-reach&&Y<h+reach)draw(X,Y)};
  // A pull is a sheaf of bristles that lift one by one.
  for(let i=0;i<46;i++){
    const x=r()*w,y=r()*h,long=90+r()*230,wide=7+r()*20,k=.1+r()*.2,hairs=Array.from({length:round(wide/2.2)},()=>[r()*.35,.45+r()*.55,r()-.5,1.4+r()*2.6]);
    all(x,y,330,(X,Y)=>{for(const [from,to,at,fat] of hairs)flick(c,X+from*long,Y+at*wide,(to-from)*long,at*5,fat,`rgba(0,255,255,${k.toFixed(2)})`)});
  }
  for(let i=0;i<30;i++){
    const x=r()*w,y=r()*h,spread=12+r()*46,n=3+floor(r()*13);
    for(let j=0;j<n;j++){const a=r()*TAU,d=r()*r()*spread,k=.7+r()*r()*3.4;all(x+cos(a)*d,y+sin(a)*d,8,(X,Y)=>{c.fillStyle='rgba(255,0,255,.8)';c.beginPath();c.ellipse(X,Y,k*(1+r()*.5),k,a,0,TAU);c.fill()})}
  }
  for(let i=0;i<120;i++){
    const x=r()*w,y=r()*h,n=2+floor(r()*4),k=9+r()*13,lean=r()*.5-.1;
    all(x,y,40,(X,Y)=>{for(let j=0;j<n;j++)flick(c,X+j*5.2,Y,k*(lean+(j-n/2)*.17),-k*(1-.12*abs(j-n/2)),1.9,'rgba(255,255,0,.85)')});
  }
},true);
printArt.colorSpace=T.NoColorSpace;
const printLook={print:{value:printArt},rich:{value:1},sunward:{value:new T.Vector2()},rim:{value:new T.Color('#fff3cf')},cool:{value:new T.Color()},plum:{value:new T.Color()}};
// The sky's own dots cost nothing, so Low has them too.
const skyDots={value:1};
const printCode=`uniform sampler2D print;uniform float rich;uniform vec2 sunward;uniform vec3 rim,cool,plum;
// A screen of dots fixed to a surface, so many metres apart, that covers this much of it. As one comes nearer, new dots
// grow between the old ones, which stay where they are.
float dots(vec2 h,float apart,float cover,float soft){
  float level=log2(apart),f=floor(level),t=level-f,cell=exp2(f);
  vec2 g=mat2(.7071,.7071,-.7071,.7071)*h/cell;
  float big=sqrt(cover*.3183)*exp2(t),small=big*sqrt(max(0.,(exp2(2.-2.*t)-1.)/3.)),w=soft/cell;
  float a=length(g-2.*floor(g*.5+.5)),b=length(g-floor(g+.5));
  return max(1.-smoothstep(big-w,big+w,a),(1.-smoothstep(small-w,small+w,b))*step(.02,small));
}
`;
// What the pass needs to know of this frame: which way the light is on the page, and whether to print at all.
const sunLine=new T.Vector3();
function aimPrint(lens){
  const u=printLook;u.rich.value=printed()?1:0;
  sunLine.copy(sun.position).sub(sun.target.position).transformDirection(lens.matrixWorldInverse);
  u.sunward.value.set(sunLine.x,sunLine.y).normalize();
}
// A glow as it is printed: a disc, two broken rings around it and dots that shrink on their way out. White on nothing.
// `floor`, a share of its radius, is how far below the light the ground cuts it off: it fades out before that.
const drawnGlow=(core=.13,floor=0)=>form('drawnGlow'+core+floor,()=>texture(256,256,c=>{
  const r=penRandom(77);c.translate(128,128);c.fillStyle='#ffffff';
  const disc=(k,a)=>{c.globalAlpha=a;c.beginPath();c.arc(0,0,k*128,0,TAU);c.fill()};
  disc(core*2.1,.2);disc(core,.75);
  for(let j=0;j<9;j++){
    const d=core*2.5+j*(.96-core*2.5)/8.4,n=round(d*TAU*128/11.5),k=4.6*(1-j/9.6);c.globalAlpha=.5*(1-j/12);
    for(let i=0;i<n;i++){const a=(i+j%2*.5)*TAU/n;c.beginPath();c.arc(cos(a)*d*128,sin(a)*d*128,k,0,TAU);c.fill()}
  }
  c.globalAlpha=.6;
  for(const [k,w,seed] of [[core*2.1,2.6,3],[.56,1.5,9]]){const p=[];for(let a=0;a<=TAU+.3;a+=.03)p.push([cos(a+seed)*k*128,sin(a+seed)*k*128]);dryLine(c,p,'#ffffff',{w,seed,unit:2.4,gaps:1.3})}
  if(floor){
    const g=c.createLinearGradient(0,floor*58,0,floor*128);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');
    c.globalAlpha=1;c.globalCompositeOperation='destination-out';c.fillStyle=g;c.fillRect(-128,0,256,128);
  }
}));
// The colours of the print by the hour: the family of far things, what the darks lean to, and the edge that looks to the light.
const printHours=[[0,'#4b4c86','#120d2a','#9fb0ff'],[5,'#7d6f9c','#22152f','#e2b4c8'],[6.8,'#a597bd','#33203a','#ffe2b8'],[9,'#84a3c4','#2b1a38','#fff3cf'],[16,'#84a3c4','#2b1a38','#fff0c6'],[18.3,'#a4799f','#331634','#ffd694'],[19.6,'#6d5488','#221230','#ffb39a'],[21.2,'#4b4c86','#120d2a','#9fb0ff'],[24,'#4b4c86','#120d2a','#9fb0ff']]
  .map(([h,...c])=>[h,...c.map(k=>new T.Color().setStyle(k,T.LinearSRGBColorSpace))]);
function tintPrint(hour,winter,night){
  const i=printHours.findIndex(p=>p[0]>hour),a=printHours[i-1],b=printHours[i],t=(hour-a[0])/(b[0]-a[0]);
  [printLook.cool,printLook.plum,printLook.rim].forEach((u,k)=>u.value.copy(a[k+1]).lerp(b[k+1],t));
  if(winter&&!night)printLook.cool.value.lerp(skyWork.setStyle('#93b4cf',T.LinearSRGBColorSpace),.6);
}
// Animated on twos: in the films a pose is held for two frames of 24 a second. Here the steps of the people around
// Bruno are, while they move on at the full rate. Bruno and the camera never are.
const onTwos=step=>printed()&&inked()?round(step*2)/2:step;

// ---------- Marks of motion
// speedLines(strength, from 0 to 1, and the direction of travel if it isn't the camera's): strokes that stream past
// the edges of the picture. Call it every frame while they should show; they fade by themselves. impact(x,y,z,size):
// a burst of strokes around a point in the world, y in world metres, drawn in three held drawings. Neither moves the
// camera or changes the brightness of the picture, and with reduced motion neither shows.
const motionMarks={mesh:null,want:0,asked:-9,now:0,along:V(0,0,-1),given:false,bursts:[],last:0};
const lineCount=60,burstRays=11,burstMost=4;
function speedLines(strength,along=null){
  motionMarks.want=clamp(strength,0,1);motionMarks.asked=state.time;motionMarks.given=!!along;
  if(along)motionMarks.along.copy(along).normalize();
}
function impact(x,y,z,size=1){
  if(!prefs.motion)return;
  if(motionMarks.bursts.length>=burstMost)motionMarks.bursts.shift();
  motionMarks.bursts.push({x,y,z,size,at:state.time,seed:motionMarks.last++%31});
}
function buildAccents(){
  // One stroke, a metre long and wide, that swells a third of the way along.
  const at=[],n=10,geo=new T.BufferGeometry(),index=[];
  for(let i=0;i<=n;i++){const t=i/n,w=.5*sin(PI*t**.7);at.push(t,w,0,t,-w,0);if(i<n){const a=i*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}}
  geo.setAttribute('position',new T.Float32BufferAttribute(at,3));geo.setIndex(index);
  const m=motionMarks.mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({fog:false,side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false,forceSinglePass:true}),lineCount+burstRays*burstMost);
  m.setColorAt(0,new T.Color('#fff'));m.frustumCulled=false;m.renderOrder=3;m.visible=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage);
  scene.add(m);
}
const strokeAt=new T.Matrix4(),strokeX=V(),strokeY=V(),strokeZ=V(),strokeO=V(),strokePaper=new T.Color('#fff8e4'),strokeInk=new T.Color('#1d1512');
function moveAccents(lens){
  const a=motionMarks,t=state.time,live=prefs.motion&&!state.photo&&!state.panel&&!state.activity?.room;
  // Fast rides have a few lines of their own.
  const asked=t-a.asked<.12,goal=!live?0:asked?a.want:clamp((state.kick-4)/4,0,1)*.3;
  a.now=lerp(a.now,goal,live?.08:1);
  a.bursts=a.bursts.filter(b=>live&&t>=b.at&&t-b.at<.3);
  if(a.now<.015&&!a.bursts.length){if(a.mesh)a.mesh.visible=false;return}
  if(!a.mesh)buildAccents();
  const m=a.mesh;let n=0;
  const put=(o,dir,side,long,wide,color)=>{
    strokeX.copy(dir).multiplyScalar(long);strokeZ.crossVectors(dir,side).normalize();strokeY.copy(side).multiplyScalar(wide);
    strokeAt.makeBasis(strokeX,strokeY,strokeZ).setPosition(o);m.setMatrixAt(n,strokeAt);m.setColorAt(n++,color);
  };
  if(a.now>=.015){
    const ahead=a.given&&asked?strokeO.copy(a.along):strokeO.set(0,0,-1).transformDirection(lens.matrixWorld),dir=ahead.clone();
    const u=V(0,1,0).cross(dir);if(u.lengthSq()<.01)u.set(1,0,0);u.normalize();const v=dir.clone().cross(u),r=penRandom(441),out=V(),side=V(),o=V();
    const shown=round(lineCount*(.35+.65*a.now));
    for(let i=0;i<shown;i++){
      // Each keeps its place around the eye and streams from ahead to behind it. Low ones would lie on Bruno's path.
      const turn=r()*TAU,far=3.1+r()*3.4,long=(2.2+r()*4.5)*(.4+.6*a.now),pace=17+r()*13,start=r()*22,wide=(.02+r()*.05)*(.35+.65*a.now),z=11-(t*pace+start)%22;
      out.copy(u).multiplyScalar(cos(turn)).addScaledVector(v,sin(turn));side.crossVectors(dir,out);
      put(o.copy(lens.position).addScaledVector(out,far).addScaledVector(dir,z),dir,side,long,wide,i%3?strokePaper:strokeInk);
    }
  }
  if(a.bursts.length){
    const u=V(1,0,0).transformDirection(lens.matrixWorld),v=V(0,1,0).transformDirection(lens.matrixWorld),dir=V(),side=V(),o=V();
    for(const b of a.bursts){
      const drawing=min(2,floor((t-b.at)/.1)),r=penRandom(b.seed+71),turn=r()*TAU;
      for(let i=0;i<burstRays;i++){
        const g=turn+(i+r()*.5)*TAU/burstRays,k=b.size*(.7+r()*.6),from=[.35,.62,.95][drawing]*k,long=[.55,.6,.28][drawing]*k,wide=[.1,.07,.035][drawing]*b.size;
        dir.copy(u).multiplyScalar(cos(g)).addScaledVector(v,sin(g));side.copy(v).multiplyScalar(cos(g)).addScaledVector(u,-sin(g));
        put(o.set(b.x,b.y,b.z).addScaledVector(dir,from),dir,side,long,wide,i%3?strokePaper:strokeInk);
      }
    }
  }
  m.count=n;m.visible=true;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
}
