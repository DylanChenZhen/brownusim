// ---------- The sky
// Three flat colours. Where two meet, the brush runs dry in long level strokes instead of blending. The strokes repeat
// three times around the horizon. Red: below the first edge. Green: below the second. Blue: far hills on the horizon.
const skyBrush=texture(2048,1024,(c,w,h)=>{
  const r=penRandom(812),edge=(y,below,above)=>{
    c.fillStyle=below;c.fillRect(0,y,w,h-y);
    for(let i=0;i<150;i++){
      const off=(r()+r()-1)*110,x=r()*w,long=150+r()*620,rise=r()*5-2.5,k=1.6+r()*8.5*(1-abs(off)/130);
      for(const X of [x,x-w])flick(c,X,y+off,long,rise,k,off<0?below:above);
    }
  };
  // 60 degrees of the sky from top to bottom, and the horizon a little above its foot.
  c.fillStyle='#000';c.fillRect(0,0,w,h);edge(560,'#f00','#000');edge(815,'#ff0','#f00');
  c.beginPath();c.moveTo(0,h);
  for(let x=0;x<=w;x+=4){const u=x/w*TAU;c.lineTo(x,987-13*sin(u*2+1)-9*sin(u*5+.4)-5*sin(u*11)-3*sin(u*47)-r()*5)}
  c.lineTo(w,h);c.fillStyle='#fff';c.fill();
},true);
skyBrush.colorSpace=T.NoColorSpace;skyBrush.wrapT=T.ClampToEdgeWrapping;
const skyTones={rich:skyDots,brush:{value:skyBrush},top:{value:new T.Color()},middle:{value:new T.Color()},low:{value:new T.Color()},hills:{value:new T.Color()}};
const sky=new T.Mesh(new T.SphereGeometry(405,40,20),new T.ShaderMaterial({
  depthWrite:false,depthTest:false,side:T.BackSide,uniforms:skyTones,
  vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform vec3 top,middle,low,hills;uniform sampler2D brush;uniform float rich;varying vec3 direction;
    // Dots in level rows around the sky, larger towards the edge they belong to.
    float screen(float a,float h,float grow){
      float n=floor(h/.62),r=.62*.7*sqrt(clamp(grow,0.,1.)),wide=cos(radians(h));vec2 p=vec2((fract(a*57.2958/.75+.5*mod(n,2.))-.5)*.75*wide,h-(n+.5)*.62);
      float w=fwidth(h)*.8;return grow<=0.?0.:1.-smoothstep(r-w,r+w,length(p));
    }
    void main(){
      vec3 d=normalize(direction);
      float a=atan(d.x,d.z),h=asin(clamp(d.y,-1.,1.))*57.2958;
      vec2 at=vec2(a*${(3/TAU).toFixed(6)},(h+2.)/60.);
      // The seam behind atan is no change at all to the texture, which repeats there.
      vec2 dx=dFdx(at),dy=dFdy(at);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
      vec3 s=textureGrad(brush,at,dx,dy).rgb,e=clamp(fwidth(s)*.8,.08,.5);
      s=smoothstep(.5-e,.5+e,s);
      if(rich>0.){s.r=max(s.r,rich*screen(a,h,(36.-h)/16.*step(24.,h)));s.g=max(s.g,rich*screen(a,h,(19.-h)/12.*step(9.,h)));}
      gl_FragColor=vec4(mix(mix(mix(top,middle,s.r),low,s.g),hills,s.b),1.);
      #include <colorspace_fragment>
    }`
}));
// The sky draws first and everything else over it, however far away.
sky.renderOrder=-3;scene.add(sky);
// ---------- Clouds, sun, moon and stars
// Drawings cut from one sheet, each a flat card in the sky, all in one draw call. The sheet holds parts rather than
// colours, which follow the hour: red is the lit side, green the shaded side and blue the ink.
const lit='#f00',dim='#0f0',line='#00f',half='#880';
const skySheet={bank:[0,0,1024,470],heap:[1024,0,1024,470],loaf:[0,470,682,340],tower:[682,470,682,340],twin:[1364,470,684,340],
  puff:[0,810,512,220],tuft:[512,810,512,220],scrap:[1024,810,512,220],rag:[1536,810,512,220],
  wisp:[0,1040,1024,100],veil:[1024,1040,1024,100],streak:[0,1145,1024,100],
  moon:[0,1260,780,780],sun:[780,1260,700,700],glint:[1490,1260,120,170],star:[1620,1260,64,64],raptor:[1500,1440,520,300],meteor:[1490,1760,540,120]};
// The points along the outline of overlapping circles, in runs, where `keep` says so.
function skyline2(circles,keep,step=4){
  const runs=[];
  circles.forEach(([x,y,r],i)=>{
    let run=[];
    for(let a=0;a<=TAU+.001;a+=step/r){
      const p=[x+cos(a)*r,y+sin(a)*r],out=keep(p)&&circles.every(([X,Y,R],j)=>j===i||hypot(p[0]-X,p[1]-Y)>R-1);
      if(out)run.push(p);
      if(!out||a+step/r>TAU){if(run.length>5)runs.push(run);run=[]}
    }
  });
  return runs;
}
// A heap of cloud: circles over a level foot. The lit side is the same heap again, smaller and nearer the light.
function cumulus(c,w,h,seed,shape){
  const r=penRandom(seed),foot=h*.86,heap=shape.map(([x,y,s])=>[x*w,foot-y*h,s*h]);
  // Small lobes along the crown.
  for(const [x,y,s] of heap.slice())for(let i=0;i<4;i++){
    const a=-PI*(.08+.84*r()),k=s*(.24+.24*r()),X=x+cos(a)*s*.88,Y=y+sin(a)*s*.86;
    if(Y-k>6&&X-k>8&&X+k<w-8)heap.push([X,Y,k]);
  }
  const discs=(dx,dy,k,color)=>{c.fillStyle=color;c.beginPath();for(const [x,y,s] of heap){c.moveTo(x+dx*s+s*k,y+dy*s);c.arc(x+dx*s,y+dy*s,s*k,0,TAU)}c.fill()};
  c.save();c.beginPath();c.rect(0,0,w,foot);c.clip();
  discs(0,0,1,dim);c.globalCompositeOperation='source-atop';discs(-.1,-.1,.97,half);discs(-.24,-.24,.9,lit);
  c.restore();
  // The foot is brushed off level, in long dry strokes.
  const l=min(...heap.map(([x,,s])=>x-s))-w*.03,span=max(...heap.map(([x,,s])=>x+s))+w*.03-l;
  for(let i=0;i<34;i++){const long=span*(.12+.4*r()),x=l+r()*(span-long);flick(c,x,foot-5+r()*r()*h*.085,long,r()*3-1.5,2+r()*5,i%3?dim:half)}
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<12;i++){const long=span*(.1+.3*r());flick(c,l+r()*(span-long),foot-4-r()*h*.05,long,r()*2-1,1+r()*2.6,'#000')}
  c.globalCompositeOperation='source-over';
  // The nib goes over the crown and leaves the foot open. A few folds inside.
  const turned=p=>p[1]<foot-h*.1;
  skyline2(heap,turned).forEach((run,i)=>{if(r()<.93)dryLine(c,run.map(([x,y])=>[x+1.5,y+1]),line,{w:4.1,seed:seed+i,unit:2.1,gaps:1.15,over:1.6})});
  heap.slice(0,shape.length).forEach(([x,y,s],i)=>{
    const from=-PI*(.62-.3*r()),run=[];for(let a=from;a<from+.55+r()*.5;a+=.04)run.push([x+cos(a)*s*.72,y+sin(a)*s*.72]);
    if(s>h*.16)dryLine(c,run,line,{w:2.6,seed:seed+90+i,unit:2,gaps:.7});
  });
  for(const [x,y,s] of heap.slice(0,shape.length))if(s>h*.15&&r()<.75)hatch(c,x+s*(.2+.3*r()),y+s*(.35+.25*r()),6+floor(r()*6),h*.075,line,h*.021,2.1);
}
const drawPath=(c,color,d,width)=>{const p=new Path2D(d);if(width){c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.stroke(p)}else{c.fillStyle=color;c.fill(p)}};
const tracer=document.createElementNS('http://www.w3.org/2000/svg','path');
// The nib along contours given as path data.
function inkPath(c,color,d,w,unit=1){
  d.match(/M[^M]+/g).forEach((part,i)=>{
    tracer.setAttribute('d',part);const all=tracer.getTotalLength(),n=max(3,Math.ceil(all/2)),p=[];
    for(let j=0;j<=n;j++){const q=tracer.getPointAtLength(all*j/n);p.push([q.x,q.y])}
    dryLine(c,p,color,{w,seed:d.length*3+i*7,unit});
  });
}
function wisp(c,w,h,seed){
  const r=penRandom(seed);
  for(let i=0;i<26;i++){const long=w*(.12+.5*r()),x=w*.03+r()*(w*.94-long);flick(c,x,h*(.5+(r()-.5)*.5*(1-abs(x+long/2-w/2)/w)),long,-r()*9,2+r()*7,i%5?lit:half)}
  for(let i=0;i<3;i++){const x=w*(.05+.5*r()),y=h*(.28+.44*r());dryLine(c,curve([[x,y],[x+w*.13,y-4],[x+w*(.24+.14*r()),y-7]]),line,{w:2.4,seed:seed+i,unit:2})}
}
// A flat disc. Its contour is drawn a little off it in three pulls, and the shaded side is hatched.
function disc(c,x,y,r,k){
  c.fillStyle=lit;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  [[-4,3,2,4,2.1,5.3],[3,-2,3,2,-1.5,.5],[-1,-3,7,5,3.5,4.5]].forEach(([dx,dy,rx,ry,from,to],i)=>{
    const p=[];for(let a=from;a<to;a+=2/r)p.push([x+dx*k+(r+rx*k)*cos(a),y+dy*k+(r+ry*k)*sin(a)]);
    dryLine(c,p,line,{w:(i<2?2.1:1.3)*k*1.2,seed:41+i,unit:k*1.4,gaps:.6});
  });
  const q=penRandom(68);
  for(let i=0;i<118;i++){const a=2.42+1.34*i/118+q()*.02,long=(10+q()*30)*sin(PI*(i+8)/134)*k;flick(c,x+(r-1)*cos(a),y+(r-1)*sin(a),long,-long*.62,(1.1+q()*1.1)*k,line)}
}
const skyParts={
  // The great bank: blue planes cut into its underside.
  bank(c){
    c.translate(462,428);c.scale(.93,.98);
    drawPath(c,lit,'M-469 8L-416 -20L-363 -25Q-344 -49 -307 -47L-319 -52Q-292 -62 -269 -57Q-279 -77 -252 -93Q-237 -127 -188 -121L-201 -129Q-164 -137 -157 -131Q-168 -170 -129 -201Q-118 -231 -75 -236L-89 -240Q-72 -250 -43 -244Q-61 -273 -36 -297Q-32 -338 15 -342Q43 -410 111 -398L101 -404Q145 -416 174 -378Q211 -369 212 -331Q247 -354 270 -319Q323 -304 306 -249Q369 -242 380 -190L431 -177Q470 -160 478 -120Q520 -106 516 -70L574 -34L560 8Z');
    drawPath(c,dim,'M-336 -15Q-311 -36 -267 -40L-282 -33Q-231 -64 -202 -55Q-151 -97 -116 -85Q-130 -109 -113 -132L-116 -118Q-107 -140 -71 -143L-91 -146Q-52 -172 -18 -146Q-12 -186 33 -185Q61 -240 124 -215L103 -224Q139 -230 154 -216Q166 -244 149 -259L161 -252Q148 -272 178 -288Q187 -331 162 -360Q210 -342 196 -292Q251 -322 278 -267L252 -276Q299 -258 282 -199Q344 -229 403 -134L389 -152L500 -52V8H-367Z');
    drawPath(c,half,'M-56 -223Q-16 -247 14 -222Q22 -256 50 -251Q33 -264 37 -284Q16 -294 -9 -275L-2 -285Q-26 -280 -20 -254ZM-239 -91Q-207 -112 -181 -92Q-166 -122 -137 -107L-151 -84L-154 -91L-180 -79Z');
    inkPath(c,line,'M-324 -49Q-295 -58 -252 -54M-273 -70Q-244 -128 -185 -122M-156 -128Q-167 -155 -153 -171M-132 -195Q-109 -245 -58 -239M-46 -279Q-36 -325 -9 -333M0 -341L19 -345Q51 -408 124 -401M202 -365Q217 -348 214 -318M243 -329Q295 -335 311 -267M-103 -133Q-83 -149 -55 -146M94 -226Q146 -233 173 -196M274 -207L306 -209M330 -246Q372 -238 382 -194M436 -176Q474 -160 481 -122M524 -100Q524 -84 518 -68',3.6,2);
    inkPath(c,line,'M-6 -329Q18 -344 29 -341M119 -396Q152 -402 172 -377M-145 -187L-132 -203M-369 -28L-304 -36M-130 -67L-103 -74M44 -241L58 -246',2.2,2);
    hatch(c,-61,-145,9,16,line,5,1.7);hatch(c,133,-213,5,20,line,5,1.7);hatch(c,206,-306,5,24,line,5,1.7);hatch(c,330,-120,7,20,line,5,1.7);
    const r=penRandom(6);for(let i=0;i<46;i++){const x=-460+r()*860;flick(c,x,-2+r()*r()*34,60+r()*260,r()*3-1.5,2+r()*5,i%3?dim:half)}
    c.globalCompositeOperation='destination-out';for(let i=0;i<20;i++)flick(c,-460+r()*860,-3-r()*14,60+r()*200,r()*2-1,1+r()*2.4,'#000');
  },
  heap:(c,w,h)=>cumulus(c,w,h,7,[[.22,.12,.2],[.36,.27,.27],[.52,.4,.33],[.66,.22,.27],[.8,.1,.19],[.12,.04,.12]]),
  loaf:(c,w,h)=>cumulus(c,w,h,21,[[.2,.1,.2],[.38,.24,.29],[.58,.2,.27],[.77,.08,.2]]),
  tower:(c,w,h)=>cumulus(c,w,h,35,[[.3,.12,.22],[.46,.36,.3],[.58,.14,.27],[.74,.07,.17]]),
  twin:(c,w,h)=>cumulus(c,w,h,48,[[.18,.12,.22],[.31,.28,.24],[.5,.08,.2],[.68,.22,.28],[.84,.07,.17]]),
  puff:(c,w,h)=>cumulus(c,w,h,51,[[.3,.1,.2],[.47,.24,.3],[.66,.12,.22]]),
  tuft:(c,w,h)=>cumulus(c,w,h,63,[[.4,.16,.26],[.57,.2,.28],[.72,.06,.16]]),
  scrap:(c,w,h)=>cumulus(c,w,h,77,[[.25,.08,.17],[.4,.18,.22],[.55,.1,.2],[.72,.12,.2]]),
  rag:(c,w,h)=>cumulus(c,w,h,82,[[.42,.12,.24],[.6,.06,.17]]),
  wisp:(c,w,h)=>wisp(c,w,h,3),veil:(c,w,h)=>wisp(c,w,h,14),streak:(c,w,h)=>wisp(c,w,h,29),
  moon(c){
    disc(c,390,390,330,1.5);c.translate(390,390);c.scale(1.5,1.5);
    // The seas are flat shapes that slip off their outlines.
    drawPath(c,dim,'M-150 -96Q-118 -136 -72 -134Q-40 -128 -44 -98Q-60 -80 -78 -84Q-92 -58 -118 -56Q-128 -22 -152 -20Q-172 -52 -150 -96ZM38 -118Q66 -134 88 -116Q112 -112 104 -86Q84 -70 66 -80Q38 -82 38 -118ZM148 -96Q170 -100 178 -74Q172 -54 154 -62Q138 -78 148 -96ZM-196 20Q-182 6 -170 22Q-164 48 -182 58Q-202 46 -196 20ZM-40 60Q10 30 62 52Q96 70 70 104Q20 128 -26 110Q-62 90 -40 60Z');
    inkPath(c,line,'M-156 -90Q-122 -142 -68 -138Q-36 -132 -40 -96Q-58 -76 -74 -80Q-90 -52 -114 -52M34 -112Q62 -138 92 -118Q116 -112 108 -84M144 -92Q168 -106 182 -74M-200 24Q-184 2 -168 22Q-160 50 -180 62M-46 58Q4 26 60 46Q86 56 82 78',1.5);
    inkPath(c,line,'M-112 -168Q-104 -180 -90 -174Q-84 -162 -98 -158Q-112 -158 -112 -168M4 -176Q12 -184 20 -178Q22 -168 12 -166Q2 -168 4 -176M172 -14Q184 -22 192 -8Q190 8 178 6Q168 -2 172 -14M-90 150Q-78 138 -64 148Q-60 162 -76 166Q-90 162 -90 150',1.35);
    hatch(c,-138,-44,9,22,line);hatch(c,58,-88,8,18,line);hatch(c,150,88,7,15,line);hatch(c,-20,104,10,20,line);
  },
  sun(c){disc(c,350,350,296,1.45)},
  glint(c){drawPath(c,lit,'M4 85Q52 82 60 4Q66 81 114 85Q66 90 60 158Q53 90 4 85Z')},
  star(c){c.fillStyle=lit;c.beginPath();c.arc(32,32,15,0,TAU);c.fill()},
  meteor(c){flick(c,536,8,-524,100,5,lit);c.fillStyle=lit;c.beginPath();c.arc(14,107,5.5,0,TAU);c.fill()},
  // Brown's radio satellite: a tall box with two black wings, a bright dish and a passenger.
  raptor(c){
    c.translate(16,40);c.scale(1.9,1.5);const edge='M6 38L72 54.5V92.5L6 76ZM140 61L204 77V115L140 99ZM84 40L104 28L130 34.5V104L110 116L84 109.5ZM98 24Q92 2 112 -6Q134 -10 142 4Q132 24 98 24Z';
    drawPath(c,lit,edge,5);drawPath(c,lit,'M72 70L84 73M130 78L140 80.5M92 110L84 138M108 115L114 143M117 31V20',4.4);
    drawPath(c,line,edge);drawPath(c,lit,'M84 40L110 46.5V116L84 109.5Z');drawPath(c,half,'M84 40L104 28L130 34.5L110 46.5Z');
    drawPath(c,lit,'M98 24Q92 2 112 -6Q134 -10 142 4Q132 24 98 24Z');drawPath(c,dim,'M99 21Q94 4 113 -4Q132 -9 139 4Q128 19 99 21Z');
    drawPath(c,line,'M88 70L89.5 60L95 65.5L100 66.5L105 63L107 74Q106 84 97.5 82.5Q88 80 88 70Z');
    drawPath(c,lit,'M22.5 42V80M39 46V84M55.5 50.5V88.5M6 57L72 73.5M156 65V103M172 69V107M188 73V111M140 80L204 96',1.6);
    drawPath(c,line,'M84 40L110 46.5V116L84 109.5ZM84 40L104 28L130 34.5L110 46.5M98 24Q92 2 112 -6Q134 -10 142 4Q132 24 98 24ZM98 24Q117 14 142 4',1.6);
  }
};
// What the cards are: clouds, wisps, stars, the moon, the sun, the satellite and a meteor. Each kind has its colours,
// and how much it shows now.
const skyKinds=['cloud','wisp','star','moon','sun','raptor','meteor'];
const cardLook={sheet:{value:null},clock:{value:0},
  bright:{value:skyKinds.map(()=>new T.Color('#fff'))},shaded:{value:skyKinds.map(()=>new T.Color('#ddd'))},inked:{value:skyKinds.map(()=>new T.Color(inkColor))},
  // Where the kinds that move are: azimuth, height, size and turn. And how much of each kind shows.
  spot:{value:skyKinds.map(()=>new T.Vector4())},show:{value:new Float32Array(skyKinds.length)}};
// These blend, yet belong to three.js's first, solid pass: the world draws over them.
const overSky={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,depthTest:false,depthWrite:false};
const clouds=group(scene);
function makeClouds(){
  const size=touch?1024:2048,k=size/2048;
  const sheet=texture(size,size,c=>{
    for(const [name,[x,y,w,h]] of Object.entries(skySheet)){
      c.save();c.scale(k,k);c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);skyParts[name](c,w,h);c.restore();
    }
  });
  sheet.colorSpace=T.NoColorSpace;cardLook.sheet.value=sheet;
  const r=penRandom(1764),cards=[],kind=k=>skyKinds.indexOf(k);
  // Azimuth, height and width in degrees, tilt and drift.
  const card=(k,part,a,h,w,tilt=0,drift=0,mirror=false)=>{
    const [x,y,W,H]=skySheet[part],b=[(x+1)/2048,1-(y+H-1)/2048,(W-2)/2048,(H-2)/2048];
    if(mirror){b[0]+=b[2];b[2]*=-1}
    cards.push({place:[a,h,w,w*H/W],cell:b,more:[kind(k),tilt,drift]});
  };
  // Stars keep clear of the horizon's haze. A few have four points.
  for(let i=0;i<330;i++)card('star','star',r()*360,6+Math.asin(r())*57,.34+r()*r()*.55);
  for(let i=0;i<26;i++)card('star','glint',r()*360,12+r()*52,1.1+r()*1.5,r()*.3);
  card('moon','moon',0,0,1);card('sun','sun',0,0,1);card('raptor','raptor',0,0,1);
  for(let i=0;i<9;i++)card('wisp',['wisp','veil','streak'][i%3],i*40+r()*24,31+r()*20,44+r()*30,(r()-.5)*.12,.034+r()*.02);
  // Large banks far apart, with smaller clouds in between and scraps low down.
  [['bank',262,17,50],['heap',318,19,46],['loaf',12,15,35],['bank',74,18,47,1],['twin',128,16,38],['heap',188,18,44,1]].forEach(([p,a,h,w,m])=>card('cloud',p,a,h,w,0,.011,!!m));
  [['tower',290,31,20],['loaf',345,33,23,1],['tower',45,30,22,1],['twin',101,32,24],['tower',156,30,22],['loaf',222,33,25]].forEach(([p,a,h,w,m])=>card('cloud',p,a,h,w,0,.016,!!m));
  for(let i=0;i<13;i++)card('cloud',['puff','tuft','scrap','rag'][i%4],i*27.7+r()*14,7+r()*5,13+r()*9,0,.007,r()<.5);
  for(let i=0;i<6;i++)card('cloud',['tuft','scrap','puff'][i%3],i*60+r()*40,44+r()*18,15+r()*9,0,.021,r()<.5);
  for(let i=0;i<7;i++)card('wisp',['streak','wisp','veil'][i%3],i*51+r()*24,11+r()*11,34+r()*24,(r()-.5)*.05,.026);
  card('meteor','meteor',0,0,1);
  const geo=new T.InstancedBufferGeometry();geo.index=planeGeo.index;geo.setAttribute('position',planeGeo.attributes.position);
  for(const [k,n] of [['place',4],['cell',4],['more',3]])geo.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(cards.flatMap(c=>c[k])),n));
  geo.instanceCount=cards.length;
  const m=new T.Mesh(geo,new T.ShaderMaterial({...overSky,uniforms:cardLook,
    vertexShader:`attribute vec4 place,cell;attribute vec3 more;uniform float clock;uniform vec4 spot[${skyKinds.length}];uniform float show[${skyKinds.length}];
varying vec2 at;flat varying int kind;varying float seen;
void main(){
  kind=int(more.x+.5);seen=show[kind];
  vec4 p=place;float tilt=more.y;
  if(p.z<1.5&&p.x==0.&&kind>2){p=vec4(spot[kind].xy,spot[kind].z,spot[kind].z*p.w);tilt=spot[kind].w;}
  float a=radians(p.x+clock*more.z),h=radians(p.y);
  vec3 ahead=vec3(sin(a)*cos(h),sin(h),cos(a)*cos(h)),side=vec3(-cos(a),0.,sin(a)),up=cross(side,ahead);
  vec2 q=position.xy*tan(radians(p.zw)*.5)*2.;q=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*q;
  at=cell.xy+cell.zw*uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4((ahead+side*q.x+up*q.y)*200.,1.);
  if(seen<.004)gl_Position=vec4(2.,2.,2.,1.);
}`,
    fragmentShader:`uniform sampler2D sheet;uniform vec3 bright[${skyKinds.length}],shaded[${skyKinds.length}],inked[${skyKinds.length}];
varying vec2 at;flat varying int kind;varying float seen;
void main(){
  vec4 s=texture2D(sheet,at);if(s.a<.01)discard;
  gl_FragColor=vec4((s.r*bright[kind]+s.g*shaded[kind]+s.b*inked[kind])/max(.001,s.r+s.g+s.b),s.a*seen);
  #include <colorspace_fragment>
}`}));
  geo.setAttribute('uv',planeGeo.attributes.uv);
  m.frustumCulled=false;m.renderOrder=-2;clouds.add(m);
  hangRainbow();hangAurora();
}
// Colours of the sky by the hour: top, middle and low, then the lit and shaded sides of the clouds and their ink.
const skyHours=[
  [0,'#1b1930','#292644','#494263','#484565','#343150','#131120'],
  [4.6,'#23203a','#3b3350','#765d72','#75627a','#4b405c','#191525'],
  [5.8,'#cdbfb8','#eecdb3','#f6b795','#fdeedd','#dfae9d','#3a2724'],
  [6.6,'#ece4d6','#fbdfc8','#fbc7a6','#fffaf0','#efc3ab','#3a2724'],
  [8.4,'#b4cad3','#dde5e0','#fbf0da','#fffcf5','#c8d5da','#2e2a2c'],
  [10.5,'#a1bfd2','#cfe0e8','#fbf6e8','#fffcf5','#b8cbd6','#2e2a2c'],
  [15.6,'#a1bfd2','#cfe0e8','#fbf6e8','#fffcf5','#b8cbd6','#2e2a2c'],
  [17.2,'#d3cfc4','#f3e2c8','#fbd3a4','#fff6e6','#e8bd9b','#3a2724'],
  [18.3,'#e6c9ac','#f4b587','#ec8a62','#fbe3c6','#d58d70','#38201d'],
  [19.4,'#6d4d5a','#a86460','#e08a66','#d79a88','#7f5460','#2a1a20'],
  [20.4,'#2b2540','#4b3c5a','#8c6472','#7e667c','#4b3f5c','#1b1524'],
  [21.4,'#1b1930','#292644','#494263','#484565','#343150','#131120'],
  [24,'#1b1930','#292644','#494263','#484565','#343150','#131120']
].map(([h,...c])=>[h,...c.map(k=>new T.Color(k))]);
// The seasons lean on the day's colours: a green-grey sky after spring rain, a pale one over snow.
const skySeasons={Spring:['#a9c3bb','#cbd9cc','#f8efd2'],Winter:['#b7c6cd','#dbe2e2','#f8f5ec']};
for(const k in skySeasons)skySeasons[k]=skySeasons[k].map(c=>new T.Color(c));
const skyNow=Array.from({length:6},()=>new T.Color()),skyWork=new T.Color();
// The sun's path as it is drawn: hour, azimuth, height and width. It is large and red near the horizon.
const sunDrawn=[[5.6,130,-7,30],[6.6,128,8,27],[8.5,122,24,15],[12,60,47,12],[15,84,35,12],[17,79,17,17],[18.3,78,8,26],[19.4,78,-5,31],[24,78,-30,31]];
function paintSky(hour,season,dark){
  const i=skyHours.findIndex(p=>p[0]>hour),a=skyHours[i-1],b=skyHours[i],t=(hour-a[0])/(b[0]-a[0]);
  skyNow.forEach((c,k)=>c.copy(a[k+1]).lerp(b[k+1],t));
  const day=clamp((hour-7)/1.5,0,1)*clamp((17-hour)/1.2,0,1),lean=skySeasons[season];
  if(lean)lean.forEach((c,k)=>skyNow[k].lerp(c,day*.9));
  if(season==='Winter'&&dark)skyNow[1].lerp(skyWork.set('#27324a'),.55);
  const [top,middle,low,bright,shaded,inky]=skyNow,u=cardLook,put=(k,l,d,i)=>{const n=skyKinds.indexOf(k);u.bright.value[n].set(l);u.shaded.value[n].set(d);if(i)u.inked.value[n].set(i)};
  skyTones.top.value.copy(top);skyTones.middle.value.copy(middle);skyTones.low.value.copy(low);skyTones.hills.value.copy(low).lerp(top,dark?.55:.42);
  for(const [k,n] of [['bright',bright],['shaded',shaded],['inked',inky]])for(const i of [0,1])u[k].value[i].copy(n);
  put('star','#fffaf0','#fffaf0');put('moon','#fffaee','#ded5c6','#1d1719');put('meteor','#fffaf0','#fffaf0');put('raptor','#fffaf0','#c00404','#120e10');
  const red=clamp(max((7.6-hour)/1.2,(hour-16.2)/1.4),0,1),n=skyKinds.indexOf('sun');
  u.bright.value[n].set('#fbe3a6').lerp(skyWork.set('#c5221c'),red);u.shaded.value[n].copy(u.bright.value[n]);u.inked.value[n].set('#5a3d1e').lerp(skyWork.set('#2a1614'),red);
  const j=max(1,sunDrawn.findIndex(p=>p[0]>hour)),A=sunDrawn[j-1],B=sunDrawn[j],s=clamp((hour-A[0])/(B[0]-A[0]),0,1);
  u.spot.value[n].set(lerp(A[1],B[1],s),lerp(A[2],B[2],s),lerp(A[3],B[3],s),0);
  // The moon stands over University Hall and moves a little through the night.
  const night=clamp(hour>12?(hour-19.4)/1.2:(5.2-hour)/.8,0,1),m=u.show.value,since=hour>12?hour-19.4:hour+4.6;
  u.spot.value[skyKinds.indexOf('moon')].set(250-since*1.6,11+sin(clamp(since/10,0,1)*PI)*9,25,0);
  m[0]=dark?1-.1*night:1;m[1]=dark?.55:.95;m[2]=night;m[3]=night;m[4]=hour>5.6&&hour<19.5?1:0;
  // The rare skies: a rainbow after spring rain, the northern lights over snow.
  rainbow.visible=season==='Spring'&&hour>15.4&&hour<18.2;
  aurora.visible=season==='Winter'&&night>.6;auroraLook.strength.value=night;
}
// The great arc opposite the afternoon sun, in separate pulls of a wide brush that don't quite start together.
const rainbow=group(clouds),aurora=group(clouds);rainbow.visible=aurora.visible=false;
function hangRainbow(){
  const pos=[],col=[],index=[],tint=new T.Color(),band=(r,w,from,to,color)=>{
    tint.set(color);const n=72,start=pos.length/3;
    for(let i=0;i<=n;i++)for(const side of [0,1]){const a=lerp(from,to,i/n),k=(r+side*w)*PI/180;pos.push(200*Math.tan(k)*cos(a),200*Math.tan(k)*sin(a),0);col.push(tint.r,tint.g,tint.b)}
    for(let i=0;i<n;i++){const a=start+i*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}
  };
  ['#c5221c','#e8862e','#f6cf7a','#86a987','#6f93ab','#7a668f'].forEach((c,i)=>band(38.4-i*.78,.72,PI*.01+(i*7%4)*.006,PI*(1-.004*(i*5%3)),c));
  band(39.4,.12,.9,2.1,inkColor);band(39.5,.09,2.3,2.8,inkColor);band(34.25,.1,1.1,2.4,inkColor);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(index);
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,fog:false,opacity:.86,...overSky,side:T.DoubleSide}));
  m.position.set(-200,-14,0);m.rotation.y=PI/2;m.renderOrder=-2;m.frustumCulled=false;rainbow.add(m);
}
// A ribbon standing on its edge that folds back on itself. Each ray is one pull of the brush, wide at the hem and gone
// at the top, in three flat greens, and belongs to a fixed place on the ribbon: it sways with it and never flickers.
const auroraLook={clock:cardLook.clock,strength:{value:0}};
function hangAurora(){
  const n=220,at=[],index=[];
  for(const row of [0,1])for(let i=0;i<=n;i++)for(const y of [0,1])at.push(i/n,y,row);
  for(const row of [0,1])for(let i=0;i<n;i++){const a=(row*(n+1)+i)*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(at,3));geo.setIndex(index);
  const m=new T.Mesh(geo,new T.ShaderMaterial({...overSky,side:T.DoubleSide,uniforms:auroraLook,
    vertexShader:`uniform float clock;varying vec2 at;varying float row,face;
void main(){
  float u=position.x,t=clock*.35;row=position.z;at=position.xy;
  float bend=u*6.2832*(1.7+row*.7)+row*2.1+sin(t*.21+u*3.)*.55+t*.05;
  float a=radians(mix(205.,330.,u)+9.*sin(bend)+row*14.),h=radians(mix(17.,31.,u)+row*11.+5.*cos(bend)+.8*sin(u*19.-t*.6));
  h+=position.y*radians(24.-row*7.)*min(1.,min(.12+u*4.6,.2+(1.-u)*5.));
  face=cos(bend);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(vec3(sin(a)*cos(h),sin(h),cos(a)*cos(h))*200.,1.);
}`,
    fragmentShader:`uniform float clock,strength;varying vec2 at;varying float row,face;
float rnd1(float n){return fract(sin(n*91.7+row*17.)*4371.3);}
// How high the rays reach here: teeth of uneven width, gathered into sheaves.
float rays(float n,float tall){float x=at.x*n,i=floor(x),f=x-i,k=rnd1(i);float sheaf=.5+.5*sin(i*40./n+tall*7.)*sin(i*15./n+1.);
  return tall*(.3+.36*sheaf+.4*k*k)*(1.-pow(abs(f*2.-1.),1.5)*.85);}
void main(){
  float y=at.y,e=fwidth(y)*1.2,tall=1.-smoothstep(rays(330.,1.)-e,rays(330.,1.)+e,y),mid=1.-smoothstep(rays(420.,.66)-e,rays(420.,.66)+e,y),low=1.-smoothstep(rays(500.,.36)-e,rays(500.,.36)+e,y);
  float back=step(face,0.);
  vec3 c=mix(mix(vec3(.09,.29,.33),vec3(.17,.55,.5),mid),mix(vec3(.5,.88,.74),vec3(.19,.52,.5),back),low);
  // A hem in two broken lines, paper and red.
  float broken=step(.25,rnd1(floor(at.x*46.)));
  c=mix(c,vec3(.98,.97,.93),broken*(1.-step(.02,y)));c=mix(c,vec3(.77,.13,.11),step(.02,y)*(1.-step(.035,y))*broken*.8);
  float a=max(tall*.55,max(mid*.8,low*.95))*strength*mix(1.,.8,row);
  if(a<.01)discard;gl_FragColor=vec4(c,a);
}`}));
  m.frustumCulled=false;m.renderOrder=-2;aurora.add(m);
}
// Drift, the satellite's slow pass and a meteor now and then. All of it holds still with reduced motion.
function moveSky(t){
  cardLook.clock.value=prefs.motion?t:0;
  const {spot,show}=cardLook,night=show.value[3],fall=(t%23)/1.3,r=skyKinds.indexOf('raptor'),m=skyKinds.indexOf('meteor');
  const pass=(t*.55+40)%150;
  show.value[r]=night>.5?1:0;spot.value[r].set(prefs.motion?292-pass:252,27+10*sin((prefs.motion?pass:40)/150*PI),6.4,.3+.06*sin(t*.55)*(prefs.motion?1:0));
  show.value[m]=prefs.motion&&fall<1?night*sin(fall*PI):0;
  if(fall<1){const n=floor(t/23)*97%130;spot.value[m].set(200+n-fall*24,46-fall*13,15,-.12)}
}
