// The Main Hall can change from a concert hall to a flat floor. Here the
// floor lifts, balconies and acoustic curtains move on a compressed time scale.
interiors.lindemann={door:{x:123.4,z:-225.9,y:5.5},also:[{x:122,z:-206.5,y:1.9}],loc:'lindemann',name:'The Lindemann',icon:'music',
  subtitle:'Concert hall · 1 / 5',action:'Next · Recital hall',width:15,depth:21,height:17.5,
  build:buildLindemann,inspect:changeStage};
const hallModes=[
  // Label, lift height, seating height, balcony height, curtain closure, panel height, lighting.
  ['Concert hall',1.37,1,5.6,.02,11.3,'#ffa852'],
  ['Recital hall',1.08,.85,6.7,.28,9.1,'#ffa07b'],
  ['End-stage theater',1.21,.79,7.2,.56,14.9,'#f08368'],
  ['Media cube',.14,0,11.2,1,15.2,'#926dff'],
  ['Flat floor',.01,0,11.7,.16,13.1,'#88e0ff']
];
const theaterBlack='#242334',oakPanel='#c39265',walnut='#6f392c';
function buildLindemann(r){
  r.spawn=4.9;r.angle=-.047;
  const g=r.geometry,fx=r.effect,w=r.width,d=r.depth,h=r.height;
  hallFloor(r,'#b88556','#c99766');
  const light=form('theaterTrim',()=>new T.MeshBasicMaterial({color:'#ffdda2'}));
  const neon=r.trim=form('theaterConfig',()=>new T.MeshBasicMaterial({color:'#ffa85b'}));
  // Walls of timber slats, a black fly loft and a lighted perimeter.
  box(g,theaterBlack,0,h+.2,0,w*2,.4,d*2);
  for(let s of [-1,1]){
    const wall=group(g,s*w,0,0,-s*PI/2);
    box(wall,'#49332f',0,h*.5,-.16,42,h,.32);
    for(let j=-30;j<=30;j++){
      box(wall,j%4===0?'#93613c':'#bc8350',j*.69,7,.064,.61,14,.154);
    }
    for(let y of [.21,4.5,5,11.3,14])box(wall,theaterBlack,0,y,.23,42,.23,.29);
    for(let y of [4.79,11.53])box(wall,light,0,y,.247,42,.037,.2);
    for(let z of [-2.66,16.67])doorway(wall,z,0,'EXIT');
    box(g,'#523932',0,h*.5,s*(d+.12),w*2,h,.24);
    for(let j=-23;j<=23;j++)box(g,j%2?'#bd8d63':'#d3a87b',j*.64,7,s*(d-.025),.552,14,.18);
    for(let k=0;k<9;k++)box(g,theaterBlack,s*(w-1.2),16.6,(k-4)*4,.42,.45,4.18);
    box(g,iron,s*13.62,15,0,.17,.19,d*2);
    box(g,light,s*14,14.6,0,.16,.062,d*2);
  }
  doorway(group(g,0,0,20.6,PI),0,0,'LOBBY');
  for(let j=-3;j<=3;j++){
    box(g,iron,0,15.9,j*5.62,29.8,.42,.27);
    for(let k=-4;k<=4;k++){
      cyl(g,theaterBlack,k*3.2,15.35,j*5.62,.25,.75,.22,8);
      cyl(g,light,k*3.2,14.97,j*5.62,.224,.02,.224,8);
    }
  }
  const back=group(g,0,0,-20.54);
  for(let k=1;k<=6;k++)box(back,'#e2ab6f',0,2.08*k,0,30,.13,.27);
  plane(back,label('B R O W N   ·   A R T S','#f7cf8a','#4c2621',71,1140),0,7.48,.29,15,1.66);
  // The movable surfaces are batched independently so entire banks of
  // seats can retract together, while the center aisle stays navigable.
  const seats=r.seats=group(fx),balcony=r.balcony=group(fx);
  r.seatBlocks=[];
  for(const s of [-1,1]){
    const side=group(balcony,s*13.2,0,0,-s*PI/2);
    box(side,walnut,0,.16,0,35,.54,3.5);
    box(side,'#cd9a68',0,.49,1.7,35,1.39,.19);
    for(let y of [.15,1.14])box(side,neon,0,y,1.868,35,.057,.14);
    for(let i=-14;i<=14;i++){
      const x=i*1.15;
      box(side,'#49363e',x,1.18,-.47,.97,1.27,.24);
      box(side,'#713537',x,.69,.02,.95,.29,1);
      if(i%2===0)student(side,x,.36,0,0,true).g.position.y=.37;
    }
    for(let j=0;j<8;j++){
      const y=.12+j*.162,z=-1.24+2.18*j;
      box(seats,'#572b2d',s*7.02,y*.5,z,9.2,y,2.23);
      box(seats,light,s*2.47,y+.025,z,.045,.041,2.02);
      for(let i=0;i<7;i++){
        const x=s*(3.11+i*1.29);
        box(seats,'#432e36',x,y+.43,z,.24,.86,.46);
        box(seats,'#954539',x,y+.64,z,1.04,.29,1.01);
        box(seats,'#7d3030',x,y+.989,z+.48,1.09,.87,.23).rotation.x=.13;
        box(seats,'#392230',x+.56,y+.78,z+.02,.092,.19,.97);
        if((i+2*j+(s+1))%4===0)student(seats,x,z-.046,PI,0,true).g.position.y=y+.219;
      }
    }
    roomBlock(r,s*7.02,6.4,9.2,17.54,2.9);
    r.seatBlocks.push(r.objects.at(-1));
  }
  batch(seats);batch(balcony);
  r.reflectors=group(fx);
  for(let j=0;j<5;j++)for(let i=-4;i<=3;i++){
    const b=group(r.reflectors,(i+.5)*2.96,.49*abs(i+.5),-15.4+4.29*j);
    b.rotation.x=.13*(j-2);b.rotation.z=-.08*(i+.5);
    box(b,'#f6dec7',0,0,0,2.84,.21,3.87);
    box(b,light,0,-.11,1.84,2.83,.063,.077);
    for(const s of [-1,1])cyl(b,iron,s*1.28,2.69,0,.026,5.48,.026,5);
  }
  batch(r.reflectors);
  r.wings=[-1,1].map(s=>{
    const rig=group(fx,14.58*s,0,-17.2);
    for(let j=0;j<29;j++){
      const x=-s*(j+.5)*.504,z=.19*sin(j*PI/2);
      box(rig,j%3?'#40182c':'#69223b',x,7.3,z,.558,14.63,.41);
      box(rig,'#ca8b50',x,.52,z+.21,.56,.105,.12);
    }
    batch(rig);return rig;
  });
  r.platform=group(fx,0,0,-12.38);
  box(r.platform,'#6e4030',0,.46,0,26,.92,15.2);
  box(r.platform,'#e1a670',0,.965,0,26.05,.07,15.25);
  box(r.platform,neon,0,.77,7.63,26,.108,.09);
  for(let j=-3;j<=3;j++)box(r.platform,walnut,j*3.15,.461,7.61,.068,.9,.09);
  batch(r.platform);
  roomBlock(r,0,-12.91,29.95,16.57,2.13);
  r.stage=group(fx,0,0,-11.3);
  r.lights=[-1,1].map(s=>roomLamp(r,s*6.4,6.35,-8.2,'#fbc073',32,15));
  r.mode=0;r.actTime=0;r.music=-1;
  r.current=hallModes[0].slice(1,6);
  populateStage(r);moveStage(r,r.current,1);
  r.update=dt=>runHall(r,dt);
}
function changeStage(r,mode=(r.mode+1)%hallModes.length){
  if(r.transition)finishShift(r);
  r.previous=r.current;
  r.mode=mode;
  r.target=hallModes[r.mode].slice(1,6);
  r.transition={elapsed:0,swapped:false};
  if(r.target[1]&&!r.seats.visible){
    if(r.seatBlocks.some(b=>touching(b,player.x,player.z,.57))){
      player.x=0;player.z=r.spawn;state.yaw=0;
    }
    r.objects.push(...r.seatBlocks);
  }
  r.subtitle=hallModes[r.mode][0]+' · '+(r.mode+1)+' / 5';
  r.action='Next · '+hallModes[(r.mode+1)%5][0];
  say('score',r.subtitle);eventControls();
  if(!prefs.motion)finishShift(r);
}
function finishShift(r){
  if(!r.transition.swapped)populateStage(r);
  r.current=r.target;r.transition=null;
  moveStage(r,r.current,1);
  if(!r.current[1])r.objects=r.objects.filter(b=>!r.seatBlocks.includes(b));
}
function moveStage(r,values,alpha){
  const [level,seats,balcony,closure,acoustic]=values;
  r.seats.visible=seats>.01;r.seats.position.y=min(0,(seats-.79)*4.69);
  r.seats.scale.y=lerp(.87,1,clamp((seats-.79)/.21,0,1));
  r.balcony.position.y=balcony;r.platform.scale.y=level;
  r.reflectors.position.y=acoustic;
  for(const side of r.wings)side.scale.x=closure;
  r.stage.visible=alpha>.015;
  r.stage.position.y=level+.015;r.stage.scale.y=max(.01,alpha);
}
function runHall(r,dt){
  if(r.transition){
    const t=r.transition;
    t.elapsed+=dt;
    const u=min(1,t.elapsed/1.92),v=u*u*(3-2*u);
    if(u>=1){finishShift(r);return}
    if(u>=.5&&!t.swapped){populateStage(r);t.swapped=true}
    moveStage(r,r.previous.map((n,i)=>lerp(n,r.target[i],v)),min(1,abs(.5-u)*3));
    return;
  }
  r.actTime+=dt;
  r.perform?.(prefs.motion?r.actTime:0);
  const beat=floor(r.actTime/[.49,.42,.77,.28,.57][r.mode]);
  if(beat!==r.music){
    r.music=beat;
    const phrase=[[55,62,59,67,66,59,60,64],[60,64,67,72,71,67,64,62],[55,58,62,67,65,62,58,53],[62,69,74,78,76,71,69,64],[64,64,69,67,65,64,62,60]][r.mode];
    const freq=440*2**((phrase[beat%8]-69)/12);
    note(freq,.82,0,r.mode===0?'triangle':'sine',.062);
    if(beat%2===0)note(freq*.5,1.16,.074,'sine',.075);
  }
}
function populateStage(r){
  if(r.set)discard(r.set);
  r.set=group(r.stage);r.perform=null;r.actTime=0;r.music=-1;
  const hue=hallModes[r.mode][6];r.trim.color.set(hue);
  for(const lamp of r.lights)lamp.color.set(hue);
  r.scene.children.find(o=>o.isHemisphereLight).intensity=[1.68,1.42,1.04,.42,1.51][r.mode];
  r.scene.children.find(o=>o.isDirectionalLight).intensity=[1.37,1.28,1.21,.61,1.32][r.mode];
  buildPerformance(r,r.set);
}
function buildPerformance(r,g){
  const collected=group(g);
  // Every instrument is modeled at stage scale, so the view holds up when
  // the visitor walks right to the proscenium or takes a photo.
  if(r.mode===0)chamberConcert(r,collected);
  if(r.mode===1)pianoRecital(r,collected);
  if(r.mode===2)theaterSet(r,collected);
  if(r.mode===3)mediaWall(r,collected);
  if(r.mode===4)danceStudio(r,collected);
  batch(collected);
  g.traverse(m=>m.castShadow=false);
}

function chamberConcert(r,g){
  const bows=group(r.set);
  for(let j=0;j<3;j++){
    const h=.41*j,z=2.17-j*2.76;
    box(g,walnut,0,h*.5-.03,z,19,h+.06,2.72);
    box(g,oakPanel,0,h,z,19.1,.1,2.71);
    for(let k=-4;k<=4;k++){
      if(j===0&&abs(k)<1.5)continue;
      const orchestra=group(g,k*2.13,h+.096,z,-k*.093);
      const p=student(orchestra,0,0,0,0,true);
      p.hands.forEach((a,i)=>a.rotation.set(-1.22,0,i?.48:-.29));
      box(orchestra,iron,0,.66,-.13,.83,.16,.71);
      box(orchestra,iron,0,.3,-.12,.14,.6,.16);
      const violin=group(orchestra,0,1.205,.42,-1.12);
      for(let i of [-1,1]){
        ball(violin,'#b2541d',0,0,.16*i,.221,.116,.21);
        rod(violin,'#fec469',[i*.053,.109,-.22],[i*.053,.109,.72],.012);
      }
      box(violin,walnut,0,.03,.52,.103,.075,.72);
      const bow=group(bows,k*2.13,h+1.48,z+.416,-k*.093);
      rod(bow,'#3b211b',[-.29,.19,-.37],[.32,-.21,.83],.027);
      rod(bow,'#e7d5a1',[-.29,.14,-.37],[.32,-.26,.83],.018);
      cyl(orchestra,iron,-.39,.51,.89,.033,1);
      box(orchestra,'#282331',-.39,.98,.88,.64,.48,.08).rotation.x=-.36;
    }
  }
  batch(bows);
  const band={temp:r.set,t:0,i:3};
  celebrationCrowd(band,recruit=>{
    const p=recruit(0,4.2,PI,'band',.24);
    rod(p.hands[1],white,[0,-.55,0],[.53,-.92,.24],.029);
  });
  box(g,'#40323b',0,.115,4.19,2,.23,1.64);
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const x=s*(1.14+j*2.43);
    cyl(g,'#8a4127',x,1.85,-5.47,.59,1.42,.73);
    cyl(g,'#f9e5c5',x,2.57,-5.47,.756,.117);
  }
  r.perform=t=>{
    const wave=sin(t*PI/.49);
    bows.position.set(.12*wave,.027*cos(t*PI/.49),.204*wave);
    band.t=t;band.moveCrowd();
  };
}
function pianoRecital(r,g){
  const ink='#211d29';
  const piano=group(g,-.4,0,.43,-.65);
  piano.scale.setScalar(1.45);
  for(const s of [-1,1])for(const z of [-1.47,.82]){
    box(piano,ink,s*1.25,.55,z,.161,1.13,.218);
    ball(piano,'#d59d37',s*1.25,.08,z,.11);
  }
  box(piano,ink,0,1.21,-.56,3.29,.61,3.27);
  cyl(piano,ink,.42,1.21,-2.08,1.19,.59,1.19,24);
  box(piano,'#ba8836',0,1.47,-.59,3.06,.13,3.01);
  for(let j=0;j<26;j++)box(piano,'#edc36d',j*.105-1.31,1.57,-.61,.021,.032,2.78);
  const lid=group(piano,-1.57,1.51,-.67);
  lid.rotation.z=.49;
  box(lid,ink,1.54,0,0,3.27,.14,3.26);
  cyl(lid,ink,1.98,0,-1.44,1.23,.14,1.23,20);
  rod(piano,'#7a562d',[1.39,1.45,.33],[1.05,2.93,.56],.046);
  box(piano,ink,0,1.03,1.23,3.27,.12,.61);
  for(let i=0;i<29;i++){
    const x=-1.487+i*.106;
    box(piano,white,x,1.11,1.29,.099,.092,.49);
    if(![2,6].includes(i%7))box(piano,iron,x+.05,1.18,1.17,.059,.081,.32);
  }
  box(piano,ink,0,.681,2.06,1.46,.135,.81);
  for(let s of [-1,1])box(piano,ink,s*.59,.31,2.06,.094,.62,.38);
  const p=student(piano,0,2.13,PI,0,true);
  p.hands.forEach(arm=>arm.rotation.x=-1.21);
  // Recital spotlights are pools on the floor rather than full-screen effects.
  plane(g,form('pianoHalo',()=>new T.MeshBasicMaterial({map:textureForGlow(),color:'#ffd28c',transparent:true,opacity:.66,depthWrite:false})),0,.024,.34,12,12,true);
  const scores=group(r.set);
  for(let i=0;i<7;i++){
    const x=(i-3)*1.45,y=3.15+.8*sin(i*1.4);
    ball(scores,r.trim,x,y,-4,.239,.153,.135);
    cyl(scores,r.trim,x+.171,y+.43,-4,.044,.85);
    box(scores,r.trim,x+.33,y+.86,-4,.34,.128,.084).rotation.z=-.3;
  }
  batch(scores);r.perform=t=>scores.position.y=.21*sin(t*2.58);
}
function theaterSet(r,g){
  // A tiny stage version of College Hill, with silhouettes and a crescent.
  const set=group(g,0,0,-4.94);
  box(set,'#241d47',0,4,0,15.16,8,.19);
  const moon=form('theaterMoon',()=>new T.MeshBasicMaterial({color:'#ffea9f'}));
  cyl(set,moon,4.49,5.87,.141,1.34,.12,1.34,30).rotation.x=PI/2;
  cyl(set,'#241d47',4.88,6.18,.241,1.16,.16,1.16,30).rotation.x=PI/2;
  for(let i=-5;i<=5;i++){
    const x=i*1.31,y=1.58+.81*sin(i*4.61);
    box(set,'#483657',x,y*.5,.42,1.3,y,.46);
    pediment(set,x,y,.43,1.34,.78,.44,'#584568','#382e47');
    for(let j of [-1,1])box(set,riverLamp,x+.28*j,y-.42,.68,.208,.34,.061);
  }
  for(let i=0;i<28;i++)ball(set,moon,6.95*sin(i*71),5.51+1.79*sin(i*1.8),.21,.052);
  box(g,'#84352b',0,1.38,-1.43,5.78,2.71,1.29);
  pediment(g,0,2.81,-.82,6.13,1.02,1.39);
  cyl(g,white,0,4.04,-1.45,.51,1.21,.54,8);
  cyl(g,'#334454',0,5.15,-1.45,.67,1.22,.01,8);
  box(g,theaterBlack,0,.92,-.68,.84,1.78,.16);
  for(const side of [-1,1])for(let i=0;i<2;i++)box(g,moon,side*(1+i),1.36,-.73,.58,.89,.19);
  const cast={temp:r.set,t:0,i:4};
  celebrationCrowd(cast,recruit=>{
    recruit(-1.62,2.73,1.11,'sing');
    recruit(1.73,2.86,-1.03,'sing');
  });
  r.perform=t=>{cast.t=t*.57;cast.moveCrowd()};
}
function mediaWall(r,g){
  const glow=form('mediaDot',()=>new T.MeshBasicMaterial());
  const pixels=new T.InstancedMesh(cubeGeo,glow,36*16);
  pixels.frustumCulled=false;
  pixels.instanceMatrix.setUsage(T.DynamicDrawUsage);
  r.set.add(pixels);
  box(g,'#100c22',0,5.82,-5.27,24.72,12.6,.48);
  const pt=new T.Object3D(),c=new T.Color();
  let last=-1;
  r.perform=t=>{
    if(last===t)return;
    last=t;
    for(let j=0;j<16;j++)for(let i=0;i<36;i++){
      const k=j*36+i,x=(i-17.5)*.65,y=(j+.86)*.72;
      const f=.54+.44*sin(hypot(x,y-5.5)*1.3+t*1.84+sin(x*.5+t));
      pt.scale.set(.54,.58,.24+f*2.82);pt.position.set(x,y,-4.91+f*1.34);
      pt.updateMatrix();pixels.setMatrixAt(k,pt.matrix);
      c.setHSL((.603+.11*sin(.62*t)+.27*f+.0043*j)%1,.96,.19+.54*f);
      pixels.setColorAt(k,c);
    }
    pixels.instanceMatrix.needsUpdate=true;pixels.instanceColor.needsUpdate=true;
  };
  r.perform(0);
}
function danceStudio(r,g){
  const performers={temp:r.set,t:0,i:4};
  celebrationCrowd(performers,recruit=>{
    for(let i=0;i<4;i++)for(let side of [-1,1])recruit((i-1.5)*4.1,1.36*sin(i*2.36),side*PI/2,'dance');
  });
  for(let i=0;i<4;i++){
    const x=(i-1.5)*4.1,z=1.36*sin(i*2.36);
    ring(g,r.trim,x,.027,z,1.81,.034,36).rotation.x=PI/2;
    ring(g,r.trim,x,.027,z,1.61,.02,36).rotation.x=PI/2;
  }
  r.perform=t=>{performers.t=t;performers.moveCrowd()};
}
