// Ladd stands on its own hill far north of campus, on Hope Street at Doyle Avenue.
const laddX=471,laddZ=-1399.5;
interiors.ladd={door:{x:laddX,z:laddZ+8.4},loc:'ladd',name:'Ladd Observatory',icon:'scope',
  subtitle:'Public observing night',action:'Look through the telescope',width:11,depth:11,height:15,
  radius:10.6,build:laddRoom,inspect:observe};
function observatory(){
  const g=building(laddX,laddZ,16.2,16.2,16.84),copper='#96a5a6',rock='#aa6349',sill='#d8976a',fir='#204039';
  g.userData.round=true;
  // A sandstone drum with tall round-headed windows, a white gallery
  // rail and a ribbed dome. The smaller transit wing has a roof hatch.
  const wing=building(laddX+11,laddZ-1,13.5,11,6.85);
  facade(wing,13.5,6.25,11,redTex);
  for(let j=-1;j<=1;j++)sash(wing,3.25*j,3.4,5.53,1.6,2.8,2);
  for(const y of [.58,5.63,6.19])box(wing,sill,0,y,0,13.91,y>2?.28:1.1,11.26);
  box(wing,'#42383d',0,6.42,0,14.1,.34,11.55);
  for(let side of [-1,1])box(wing,copper,side*.69,6.96,0,1.37,.15,10.95).rotation.z=-side*.21;
  box(wing,'#924631',4.98,8.3,-3.82,1.31,4.21,1.42);
  box(wing,sill,4.98,10.49,-3.82,1.63,.35,1.7);
  cyl(g,rock,0,3.35,0,8.1,6.7,8.1,32);
  for(let i=0;i<16;i++){
    const a=i*PI/8,wall=group(g,8.01*sin(a),0,8.01*cos(a),a);
    patterned(wall,paintTexture(brickTex),0,3.4,.097,3.24,6.79,5.4,false);
    if(!i)continue;
    for(const side of [-1,1]){
      box(wall,sill,1.02*side,3.22,.17,.191,3.24,.17);
      box(wall,rock,1.5*side,3.3,.08,.32,6.18,.22);
    }
    box(wall,glassMat,0,3.23,.163,1.86,3.17,.06);
    cyl(wall,glassMat,0,4.76,.151,.93,.08,.93,24).rotation.x=PI/2;
    arch(wall,sill,0,4.76,.123,.92,.22,.18);
    box(wall,white,0,3.65,.222,.08,3.95,.055);
    for(const y of [2.64,3.71,4.78])box(wall,white,0,y,.22,1.89,.08,.056);
    box(wall,sill,0,1.59,.24,2.28,.21,.32);
  }
  for(const [r,h,y,c] of [[8.29,.8,.4,rock],[8.24,.25,1.14,sill],[8.28,.28,6.14,sill],[8.41,.4,6.58,rock],[9.05,.25,6.93,white],[8.97,.14,7.19,stone],[8.99,.13,8.22,white],[7.32,1.52,7.86,'#83492e'],[7.56,.32,8.64,white],[7.55,.33,9.01,copper]])cyl(g,c,0,y,0,r,h,r,48);
  for(let i=0;i<96;i++){
    const a=i*TAU/96,k=i%6===0;
    cyl(g,white,sin(a)*8.83,7.69,cos(a)*8.83,k?.127:.057,1.11);
    if(k){
      ball(g,white,8.83*sin(a),8.39,8.83*cos(a),.145);
      rod(g,stone,[8*sin(a),5.92,8*cos(a)],[8.95*sin(a),6.95,8.95*cos(a)],.122);
    }
  }
  const door=group(g,0,0,8.15);
  markDoor(door,5.08,3.26,1.1);
  for(let j=0;j<6;j++){
    const len=3.26-.47*j;
    blockMesh(box(door,'#c88d65',0,.092*(j+1),len*.5,5.08,.184*(j+1),len)).step=true;
    box(door,'#edc19c',0,.184*(j+1),len-.05,5.12,.049,.18);
  }
  arch(door,sill,0,4.42,.08,1.58,.48,.53);
  cyl(door,fir,0,4.36,.21,1.57,.22,1.57,24).rotation.x=PI/2;
  for(const side of [-1,1]){
    box(door,rock,1.83*side,2.75,.19,.48,3.43,.81);
    for(let i=0;i<6;i++)box(door,sill,1.84*side,1.36+i*.61,.59,.52,.53,.13);
    box(door,fir,side*.78,2.74,.18,1.55,3.28,.31);
    box(door,'#122a28',side*.78,1.91,.358,1.14,1.03,.06);
    box(door,glassMat,side*.78,3.34,.358,1.14,1.38,.05);
    box(door,'#d9ac58',side*.17,2.57,.45,.063,.46,.128);
    rod(door,fir,[side*2.37,2.31,.18],[side*2.37,1.24,3.2],.068);
    for(let i=0;i<4;i++)cyl(door,fir,side*2.37,1.73-i*.34,.25+i*.95,.053,1.08);
  }
  plane(door,label('LADD OBSERVATORY','#f8deb3','#3d2921',61),0,4.71,.66,3.49,.69);
  const dome=group(g,0,9.07,0,.52),radius=7.36;
  mesh(dome,form('laddCap',()=>new T.SphereGeometry(radius,48,15,0,TAU,0,PI/2)),copper,0,0,0);
  for(let i=0;i<20;i++){
    const a=i*PI/10;
    for(let j=0;j<10;j++){
      const pt=t=>[sin(a)*7.377*cos(t),7.377*sin(t),cos(a)*7.377*cos(t)];
      rod(dome,'#d6d7cc',pt(j*PI/20),pt((j+1)*PI/20),.047,.047,6);
    }
  }
  const slit=group(dome);
  for(let j=0;j<15;j++){
    const a=(j+.5)*PI/24;
    box(slit,j>9?'#819093':'#192538',0,7.46*sin(a),7.46*cos(a),2.1,1.023,.18).rotation.x=-a;
    for(const side of [-1,1])box(slit,stone,side*1.096,7.53*sin(a),7.53*cos(a),.16,1.03,.18).rotation.x=-a;
  }
}


// The dome room is enlarged for Bruno and an orbiting camera. Bearings
// and the viewing slit share an axis, with an eyepiece at the low end.
function laddRoom(r){
  const g=r.geometry,drum=group(g),wood='#724029',trim='#aa6f40',dark='#382623';
  const beam='#4d3837',ironBlue='#263648',ribs='#4e6477',brass='#dba449';
  const gold=form('laddLight',()=>new T.MeshBasicMaterial({color:'#ffdb95'}));
  const glassBlu=form('laddGlass',()=>new T.MeshBasicMaterial({color:'#39568e'}));
  const bearing=.81;
  r.spawn=2.58;r.angle=.143;r.lift=1.26;r.scene.background.set('#081533');
  for(const light of r.scene.children){
    if(light.isHemisphereLight){light.color.set('#aecaff');light.groundColor.set('#ffbd86');light.intensity=1.14}
    if(light.isDirectionalLight){light.color.set('#ffddaf');light.intensity=.97;light.position.set(8,8,6)}
  }
  roomLamp(r,3.1,6.25,3.42,'#ffcf84',43,14);
  roomLamp(r,-5.2,7.93,-4.63,'#80b5ff',69,14);
  hallFloor(r,'#a06440','#bb8054');
  for(const rad of [2.9,3.13,7.7,9.68]){
    ring(g,rad===2.9||rad===7.7?dark:brass,0,.01,0,rad,.03,88).rotation.x=PI/2;
  }
  for(let i=0;i<32;i++){
    const a=i*TAU/32,wall=group(drum,10.76*sin(a),0,10.76*cos(a),a+PI);
    box(wall,wood,0,2.25,0,2.22,4.5,.25);
    box(wall,'#593529',0,1.65,.138,1.89,2.48,.05);
    box(wall,trim,0,1.65,.168,1.68,2.22,.04);
    box(wall,wood,0,1.65,.191,1.54,2.08,.035);
    for(const y of [.12,3.24,4.24])box(wall,y===3.24?trim:dark,0,y,.13,2.21,.186,.255);
    box(wall,beam,1.022,2.29,.21,.134,4.59,.175);
    if(i%4===2){
      box(wall,'#1b2437',0,2.23,.22,1.55,2.28,.095);
      box(wall,glassBlu,0,2.23,.28,1.32,2.04,.065);
      for(const y of [1.85,2.52])box(wall,wood,0,y,.326,1.39,.08,.08);
      box(wall,wood,0,2.23,.33,.08,2.09,.08);
      box(wall,trim,0,1.08,.32,1.77,.16,.55);
    }
    if(i%4===1){
      box(wall,dark,0,3.24,.23,.49,.95,.22);
      rod(wall,brass,[0,3,.31],[0,3.18,.81],.06);
      ball(wall,gold,0,3.42,.78,.213,.29,.213);
      cyl(wall,brass,0,3.16,.78,.19,.09);
      if(i===17||i===5)roomLamp(r,sin(a)*9.26,3.54,cos(a)*9.26,'#ffac52',30,9);
    }
  }
  for(let y of [4.37,4.66])ring(g,ribs,0,y,0,10.51,.136,72).rotation.x=PI/2;
  doorway(group(g,0,0,10.27,PI),0,0,'EXIT');
  const roof=group(g,0,4.54,0,bearing);
  const skin=form('laddRoof',()=>new T.SphereGeometry(10.8,64,21,PI*1.5+.244,TAU-.488,0,PI/2));
  const night=form('laddRoofNight',()=>persistent('#293c56',{side:T.DoubleSide}));
  mesh(roof,skin,night,0,0,0);
  for(let i=0;i<=24;i++){
    const a=.246+(TAU-.492)*i/24,edge=i===0||i===24;
    const pt=t=>[-10.6*cos(t)*sin(a),10.6*sin(t),-10.6*cos(t)*cos(a)];
    for(let j=0;j<11;j++)rod(roof,edge?brass:ribs,pt(j*PI/22),pt((j+1)*PI/22),edge?.137:.083);
    if(i===24)break;
    for(const angle of [.32,.78,1.22]){
      const start=pt(angle),end=V(...start).applyAxisAngle(V(0,1,0),(TAU-.492)/24);
      rod(roof,ironBlue,start,end.toArray(),.067);
    }
  }
  const span=form('domeStars',()=>new T.MeshBasicMaterial({map:texture(512,1024,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#07122d');sky.addColorStop(.6,'#192f64');sky.addColorStop(1,'#645b8b');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    for(let i=0;i<320;i++){
      c.fillStyle=pick(['#fff6ea','#fddcb6','#acc8ff']);
      const x=rnd(0,w),y=rnd(0,h),r=rnd(.51,2);
      c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
      if(i%19===3){c.fillRect(x-5,y-.59,10,1.18);c.fillRect(x-.67,y-6,1.34,12)}
    }
  })}));
  plane(roof,span,0,8,-12,12.2,25).rotation.x=.61;
  // A hand wheel to turn the dome, linked by a rope to the gallery.
  const wheel=group(g,-7.12,3.26,-5.22,.85);
  ring(wheel,ironBlue,0,0,0,1.79,.128,56);
  ring(wheel,brass,0,0,.04,1.63,.044,56);
  for(let i=0;i<12;i++)rod(wheel,ribs,[0,0,0],[1.72*cos(i*PI/6),1.72*sin(i*PI/6),0],.051);
  cyl(wheel,brass,0,0,0,.26,.53).rotation.x=PI/2;
  for(let side of [-1,1])cyl(wheel,'#e4c495',side*1.82,-1.38,.06,.046,2.86);
  roomBlock(r,-7.12,-5.22,3.11,2.61,5.13);
  // Independent pier and equatorial mount of the main refractor.
  shade(g,0,0,6.3,5.72);
  const pier=group(g,0,0,0,bearing);
  for(const [base,top,h,y,color] of [[1.86,1.86,.24,.12,'#a5a08f'],[1.48,1.34,.31,.39,ironBlue],[1.09,.81,2.21,1.61,'#3a5261'],
    [1.17,1.17,.11,.74,brass],[1.03,.86,.21,2.67,brass],[1.07,1.07,.36,2.93,ironBlue],[.87,.87,.19,3.21,brass]]){
    cyl(pier,color,0,y,0,base,h,top,32);
  }
  for(let i=0;i<16;i++)ball(pier,brass,cos(i*PI/8)*1.29,.55,sin(i*PI/8)*1.29,.074);
  for(let side of [-1,1])rod(pier,ironBlue,[side*.63,3,0],[side*.69,4.31,0],.213);
  rod(pier,ironBlue,[-1.39,4.25,0],[1.26,4.25,0],.238);
  rod(pier,ribs,[.76,4.26,.02],[2.36,2.01,.25],.093);
  rod(pier,ironBlue,[1.9,2.68,.176],[2.23,2.19,.232],.438);
  const drive=group(pier,-1.16,4.25,0,PI/2);
  cyl(drive,brass,0,0,0,.87,.1,.87,52).rotation.x=PI/2;
  cyl(drive,ironBlue,0,0,-.084,.703,.1,.703,52).rotation.x=PI/2;
  for(let i=0;i<30;i++)box(drive,gold,.8*sin(i*PI/15),.8*cos(i*PI/15),-.064,.035,.082,.03).rotation.z=-i*PI/15;
  const refractor=group(pier,0,4.27,0);refractor.rotation.x=.601;
  const tube=(z,d,rad,mat)=>cyl(refractor,mat,0,0,z,rad,d,rad,40).rotation.x=PI/2;
  tube(-.58,7.62,.396,'#c8c3a8');
  for(const z of [-4.27,-3.32,-1.91,-.67,.6,1.69,3.16])tube(z,.129,.432,brass);
  tube(-4.37,.69,.482,'#1f3b47');tube(-4.73,.08,.51,brass);tube(-4.775,.034,.417,glassBlu);
  tube(3.41,.38,.336,ironBlue);tube(3.76,.41,.224,brass);tube(4.11,.39,.156,ironBlue);
  tube(4.34,.11,.192,brass);tube(4.4,.024,.123,'#101521');
  rod(refractor,brass,[.46,0,1.46],[.46,0,3.37],.073);
  for(const z of [1.59,3.13])rod(refractor,ironBlue,[0,0,z],[.51,0,z],.061);
  const mount=group(pier,0,0,4.81);
  cyl(mount,ironBlue,0,.48,0,.112,.83);
  cyl(mount,wood,0,.95,0,.51,.17,.51,22);
  shade(mount,0,0,1.83,1.6);
  roomBlock(r,0,0,3.68,3.68,4.84);
  roomBlock(r,2.82,2.71,2.61,2.41,2);
  // A clock, framed star chart, and a small interpretation rail.
  const clock=group(g,7.36,0,-5.74,-.946);
  box(clock,wood,0,2.28,0,2.21,4.51,1);
  box(clock,dark,0,1.53,.53,1.79,2.57,.05);
  box(clock,trim,0,4.59,0,2.47,.23,1.23);
  for(const x of [-.91,.91])box(clock,trim,x,1.56,.62,.16,2.78,.18);
  for(const y of [.22,2.89])box(clock,trim,0,y,.62,2.04,.162,.23);
  cyl(clock,white,0,3.67,.56,.743,.09,.743,36).rotation.x=PI/2;
  ring(clock,brass,0,3.67,.65,.739,.078,40);
  for(let i=0;i<12;i++)box(clock,ironBlue,.588*sin(i*PI/6),3.67+.588*cos(i*PI/6),.616,.043,.145,.04).rotation.z=-i*PI/6;
  rod(clock,dark,[0,3.67,.645],[-.42,3.73,.645],.038);
  rod(clock,dark,[0,3.67,.645],[.2,4.2,.645],.025);
  const pendulum=group(r.effect,7.36,2.75,-5.74,-.946);
  cyl(pendulum,brass,0,-.88,.63,.043,1.84);
  cyl(pendulum,brass,0,-1.83,.63,.259,.084,.259,24).rotation.x=PI/2;
  roomBlock(r,7.36,-5.74,2.56,2.56,4.8);
  const plaque=group(g,-3.06,0,-9.5,.31);
  plane(plaque,label('LADD  OBSERVATORY','#ffdd97','#492b1f',61),0,3.49,.21,4.6,.91);
  plane(plaque,label('B R O W N    ·    1 8 9 1','#402520','#efc17a',60),0,2.76,.21,3.04,.6);
  r.update=()=>pendulum.rotation.z=prefs.motion?.193*sin(state.time*PI):0;
}

