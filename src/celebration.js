// Keep the students' joint hierarchy for animation, and render one instanced
// mesh per shape. All temporary meshes leave with their event.
function celebrationCrowd(a,arrange){
  const ensemble=new T.Group(),parts=new Map(),actors=[];
  // `y` is the height above the ground: a stage, or steps.
  function recruit(x,z,yaw,role='cheer',y=0,graduate=false){
    const p=student(ensemble,x,z,yaw,graduate?1:0);
    p.g.position.y=y+=elevation(x,z);
    actors.push({...p,x,y,z,yaw,phase:rnd(0,TAU),role});
    return p;
  }
  arrange(recruit);
  // The figures are drawn as a crowd (folk.js), and whatever they hold or stand on in batches of its own.
  const cast=a.cast=new Cast(a.temp,actors.length);
  for(const p of actors){p.person=p.body.children.find(o=>o instanceof Person);p.person.joints();p.person.removeFromParent();p.person.dispose();dressPerson(p.look)}
  ensemble.traverse(o=>{
    if(!o.isMesh)return;
    const mat=o.material.isMeshLambertMaterial&&!o.material.map?solid:batchCopies.get(o.material)??o.material;
    const key=o.geometry.id+'-'+mat.id;
    if(!parts.has(key))parts.set(key,{geometry:o.geometry,mat,items:[]});
    parts.get(key).items.push(o);
  });
  for(const part of parts.values()){
    const {geometry,mat,items}=part,mesh=part.mesh=new T.InstancedMesh(geometry,mat,items.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(mat===solid)items.forEach((o,i)=>mesh.setColorAt(i,o.material.color));
    mesh.frustumCulled=false;mesh.receiveShadow=true;
    a.temp.add(mesh);
  }
  let last=-1;
  a.moveCrowd=()=>{
    const t=prefs.motion?a.t:0;
    if(last===t)return;
    last=t;
    const beat=t*TAU/(a.i===3?.7:.57);
    for(const p of actors){
      const {g,body,hands,feet,phase,role}=p,k=beat+phase*.22,wave=sin(k);
      const dance=role==='dance',cheer=role==='cheer',onStage=role==='band';
      if(role==='reunion'){
        // Alumni turn and wave as the procession reaches their section.
        const focus=clamp((13-abs(player.x-p.x))/9,0,1);
        const swing=sin(t*5.7+phase);
        g.rotation.y=p.yaw-Math.sign(cos(p.yaw))*clamp((p.x-player.x)*.062,-.68,.68);
        body.rotation.z=.041*swing;
        body.position.y=.081*max(0,sin(t*6.7+phase))*focus;
        hands[0].rotation.z=-.19-focus*(2.11+.46*swing);
        hands[1].rotation.z=phase<3?.26:1.97+.37*swing;
        hands[0].rotation.x=hands[1].rotation.x=-.33;hands[0].userData.bend=hands[1].userData.bend=.3;
        feet[0].userData.bend=feet[1].userData.bend=.12+.1*swing;
        continue;
      }
      let sway=sin(beat*.5+phase);
      if(dance){
        const spin=beat*.092+p.yaw;
        g.rotation.y=spin;
        const {position:at}=g;at.x=p.x-.71*sin(spin);at.z=p.z-.71*cos(spin);at.y=elevation(at.x,at.z);
      }
      body.rotation.z=(dance?.08:onStage?.04:.095)*sway;
      if(!onStage)body.position.y=max(0,wave)*(cheer?.15:.062);
      for(let i=0;i<2;i++){
        const side=i*2-1;
        feet[i].rotation.x=side*wave*(dance?.28:cheer?.1:.04);feet[i].userData.bend=max(0,side*wave)*(dance?.5:.25);
        hands[i].userData.bend=dance?.35:role==='sing'?.5:.3+.25*max(0,side*wave);
        if(onStage){
          hands[i].rotation.x=-1.23+.32*side*wave;hands[i].rotation.z=-side*.21;
        }else if(dance){
          hands[i].rotation.x=-1.38+.12*sway;
          hands[i].rotation.z=side*.21;
        }else if(role==='sing'){
          hands[i].rotation.x=-1.16+.14*wave;hands[i].rotation.z=-side*.36;
        }else{
          const raised=i===0||phase>3;
          hands[i].rotation.z=side*(raised?2.59+.37*cos(k+phase):.4+.16*wave);
          hands[i].rotation.x=raised?.24:-.21;
        }
      }
    }
    ensemble.updateMatrixWorld(true);
    cast.begin();for(const p of actors){p.face.rotation.x=p.role==='band'?.15:-.06;cast.add(p.body.matrixWorld,p.person.angles(),p.look)}cast.end();
    for(const {mesh,items} of parts.values()){
      items.forEach((o,i)=>mesh.setMatrixAt(i,o.matrixWorld));
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
  a.moveCrowd();
}
// A hand-lettered stage backdrop and an original band for Spring Weekend.
function springBackdrop(){
  return form('springBackdrop',()=>art(1536,544,(c,w,h)=>{
    c.fillStyle='#672044';c.fillRect(0,0,w,h);
    const cx=w*.5,cy=h*.74;
    for(let i=0;i<28;i++){
      const angle=TAU*i/28;
      c.fillStyle=i%2?'#a73151':'#912551';c.beginPath();c.moveTo(cx,cy);
      for(let r of [angle,angle+.23])c.lineTo(cx+cos(r)*w,cy+sin(r)*w);
      c.closePath();c.fill();
    }
    for(const side of [-1,1])for(let i=0;i<7;i++){
      c.save();c.translate(cx+side*(390+56*i),345+56*cos(i*.9));c.rotate(side*i*.18);
      c.fillStyle=['#fcbd45','#f88761','#ffaec0'][i%3];
      for(let j=0;j<8;j++){
        c.rotate(PI/4);c.beginPath();c.ellipse(0,37,19,33,0,0,TAU);c.fill();
      }
      c.fillStyle='#712148';c.beginPath();c.arc(0,0,23,0,TAU);c.fill();c.restore();
    }
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#ffd479';c.font='bold 44px Arial';c.fillText('B R O W N   U N I V E R S I T Y',cx,75);
    c.font='bold 206px Georgia, serif';
    c.fillStyle='#541b38';c.fillText('Spring Weekend',cx+7,204,w*.85);
    c.fillStyle='#fff0c0';c.fillText('Spring Weekend',cx,192,w*.85);
    c.fillStyle='#ffc477';c.fillRect(cx-340,328,680,5);
  },true));
}
function liveBand(a,stage){
  plane(stage,springBackdrop(),0,5.43,-3.08,20,6.95);
  const front=3.04,black='#241e30',gold='#ffbc50';
  for(let side of [-1,1]){
    const x=side*5.66;
    // Electric guitar, fretboard and strap.
    const g=group(stage,x,2.6,2.5);g.rotation.z=.41*side;
    const enamel=side===1?'#e85243':'#54b8bb';
    ball(g,enamel,-.19*side,0,0,.37,.4,.132);
    ball(g,enamel,.12*side,0,0,.246,.26,.126);
    box(g,black,.59*side,0,0,1.13,.141,.094);
    box(g,gold,1.18*side,0,0,.29,.2,.1);
    ball(g,cream,-.09*side,0,.121,.237,.251,.027);
    for(let j=-1;j<=1;j++)box(g,cream,.54*side,.041*j,.148,1.42,.016,.01);
    // Pair of stage monitors and microphone stands.
    box(stage,black,side*4.43,1.89,3.44,1.39,.54,.67).rotation.x=-.31;
    for(let x of [side*2.83,side*5.66]){
      cyl(stage,black,x+.43,2.39,2.7,.038,1.6);
      rod(stage,black,[x+.43,3.17,2.7],[x,3.16,2.35],.056);
      ball(stage,stone,x,3.16,2.35,.089);
    }
    cyl(stage,gold,side*.97,2.99,front,.399,.062,.14,20);
    cyl(stage,black,side*.97,2.3,front,.033,1.35);
    cyl(stage,enamel,side*.49,2.62,front,.34,.43,.34,20);
    cyl(stage,white,side*.49,2.85,front,.349,.052,.349,20);
  }
  cyl(stage,maroon,0,2.1,front,.56,.89,.56,24).rotation.x=PI/2;
  cyl(stage,cream,0,2.1,front+.45,.51,.04,.51,24).rotation.x=PI/2;
  plane(stage,label('B',maroon,'',114,128),0,2.1,front+.48,.72,.72);
  celebrationCrowd(a,hire=>{
    for(let j=-2;j<=2;j++)hire(-6,-j*2.83,west,'band',1.59);
    // Staggered rows leave Bruno a clear view of the stage.
    for(let s of [1,-1])for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const x=-2.32+1.91*i+rnd(-.3,.3),z=s*(3.17+1.64*j+rnd(-.46,.48));
      if(!isBlocked(x,z,.37))hire(x,z,(i===5&&j<2?west:east)+rnd(-.61,.61));
    }
  });
  const glow=textureForGlow();
  a.stageLights=[];
  for(let i=-4;i<=4;i++){
    const pivot=group(a.temp,-8,elevation(-8,0)+9.51,-i*2.21);
    const cone=cyl(pivot,iron,0,-.04,0,.44,.74,.33);
    cone.rotation.z=.59;
    ball(pivot,i%2?goldMat:lightPaper,.21,-.31,0,.32,.32,.32);
    const flare=new T.Sprite(form('stageGlow'+i,()=>new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,
      ...addLight,color:i%3===0?'#ffc3dc':abs(i)%3===1?'#85faff':'#ffd477'})));
    pivot.add(flare);flare.position.set(.56,-.57,0);a.stageLights.push(flare);
  }
}
const textureForGlow=()=>drawnGlow();
function stagePulse(a){
  const boost=clamp(1-(a.t-(a.strike??-1))/.52,0,1);
  a.stageLights.forEach((f,i)=>{
    const wave=prefs.motion?(.5+.5*sin(a.t*PI/.7+i*.87)):0;
    f.scale.setScalar(1.5+wave*1.12+boost*1.8);
    f.material.opacity=.46+.33*wave+.18*boost;
  });
}

// The paper lanterns are grouped by the nearest flight checkpoint. Each pass
// lights one area of the Green, all the way from Faunce to the library.
function lanternCanopy(a){
  const texture=textureForGlow();
  const bulbs=[],shimmer=[];
  const palette=['#ffd85a','#ff9582','#ffdba8','#ffaf70','#ffd36a','#ff897a'];
  a.strings=a.points.map((p,i)=>{
    const paint=form('dancePaper'+i,()=>new T.MeshBasicMaterial());
    const pool=form('danceLight'+i,()=>new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,...addLight}));
    const warm=new T.Color(palette[i]),dim=warm.clone().multiplyScalar(.38);
    paint.color.copy(dim);pool.color.copy(warm);pool.opacity=.16;
    return {paint,pool,warm,dim,lit:false};
  });
  const position=(x,z)=>6.4+(x/14)**2+.24*cos(z);
  for(let j=-4;j<=4;j++){
    const z=j*11;
    for(let k=0;k<=18;k++){
      const x=-28+k*56/18,y=position(x,z);
      if(k<18)rod(a.group,iron,[x,y,z],[x+56/18,position(x+56/18,z),z],.033);
      const idx=a.points.reduce((best,p,i)=>distance(p,{x,z})<distance(a.points[best],{x,z})?i:best,0);
      const set=a.strings[idx];
      const orb=group(a.group,x,y-.64,z);
      cyl(orb,iron,0,.5,0,.026,.5);
      ball(orb,set.paint,0,0,0,.52,.63,.52,1);
      for(let s of [-1,1])cyl(orb,maroon,0,s*.568,0,.251,.098);
      if(k%2===1)plane(a.group,set.pool,x,elevation(x,z)+.09,z,10,9,true);
      if(k%2===0)ball(a.group,lightPaper,x,y, z,.094);
      bulbs.push(x,y-.64,z);
      shimmer.push(idx);
    }
    // The middle line ends on Sayles Hall, so that no pole stands in front of the singers.
    if(j)cyl(a.group,iron,28,5.34,z,.085,10.69);
    else rod(a.group,iron,[28,position(28,0),0],[28.4+sites['Sayles Hall'].dx,12.3,0],.033);
    cyl(a.group,iron,-28,5.34,z,.085,10.69);
  }
  // A second set of lines hangs high above the paths, below the flight corridor.
  for(let x of [-24,-11,5,20]){
    const high=z=>11.5+1.86*(z/48)**2;
    for(let z=-48;z<=48;z+=2){
      const y=high(z);
      if(z<48)rod(a.group,iron,[x,y,z],[x,high(z+2),z+2],.024);
      const col=(z+48)/2%3===0?lightPaper:goldMat;
      const rad=z%4===0?.33:.106;
      ball(a.group,col,x,y-rad,z,rad,rad*1.21,rad);
      if(z%4===0){
        cyl(a.group,maroon,x,y-rad*2.16,z,.146,.077);
        bulbs.push(x,y-rad,z);
        shimmer.push(-1);
      }
    }
    for(const z of [-48,48])cyl(a.group,iron,x,6.75,z,.078,13.5);
  }
  const points=form('lanternGlowGeometry',()=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(bulbs,3));
    g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(bulbs.length),3));
    return g;
  });
  const flare=form('lanternGlowMaterial',()=>new T.PointsMaterial({map:texture,vertexColors:true,size:5.6,depthWrite:false,transparent:true,...addLight}));
  a.temp.add(new T.Points(points,flare));
  a.bulbColors=points.attributes.color;a.sectors=shimmer;
  brightenLanterns(a);
}
function brightenLanterns(a){
  if(a.illumination===a.score)return;
  a.illumination=a.score;
  a.strings.forEach((s,i)=>{
    s.lit=i<a.score;
    s.paint.color.copy(s.lit?s.warm:s.dim);
    s.pool.opacity=s.lit?.81:.14;
  });
  const colors=a.bulbColors;
  a.sectors.forEach((n,i)=>{
    if(n===-1){colors.setXYZ(i,.73,.372,.12);return}
    const s=a.strings[n],k=s.lit?1.17:.36;
    colors.setXYZ(i,s.warm.r*k,s.warm.g*k,s.warm.b*k);
  });
  colors.needsUpdate=true;
  if(a.score>0&&a.hoop){
    const p=group(a.temp,a.hoop.position.x,17,a.hoop.position.z);
    p.rotation.y=a.bearing;
    const ringSize=3.05;
    ring(p,lightPaper,0,0,0,ringSize,.074,48);
    for(let j=0;j<24;j++)ball(p,goldMat,sin(j*PI/12)*ringSize,cos(j*PI/12)*ringSize,0,.155);
    batch(p);
    a.ripple={group:p,when:a.t};
    note(523.25,1.23,.13,'sine',.054);note(659.25,1.35,.29,'sine',.038);
  }
}
function lanternRipple(a){
  if(!a.ripple)return;
  const {group,when}=a.ripple,q=clamp((a.t-when)/.81,0,1);
  if(q>=1||!prefs.motion){discard(group);a.ripple=null;return}
  group.scale.setScalar(1+q*.51);
  group.position.y=17+q*q*11;
}
// The graduating year in lights above the steps of Sayles Hall, where seniors gather.
function seniorSing(a){
  const year=String(classYear()),{dx,dz}=sites['Sayles Hall'];
  const facade=group(a.group,26.95+dx,elevation(42+dx,dz)+14.07,dz,east);
  const numerals=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
  box(facade,'#441f2a',0,0,-.24,10.82,4.62,.18);
  for(let i=0;i<4;i++){
    const rows=numerals[+year[i]];
    for(let row=0;row<5;row++)for(let col=0;col<3;col++){
      if(+rows[row]&(4>>col)){
        const x=(i-1.5)*2.51+(col-1)*.586,y=1.45-row*.72;
        ball(facade,goldMat,x,y,0,.247);
        ball(facade,lightPaper,x,y,.18,.135);
      }
    }
  }
  for(let i=-8;i<=8;i++){
    const x=25.26-abs(i%3)*.48+dx,z=i*.59+dz;
    student(a.group,x,z,east,1).g.position.y=elevation(x,z)+groundHeight(x,z,.12);
  }
  celebrationCrowd(a,hire=>{
    for(const z of [-39,-30,-22,-9,0,9,22,30,39]){
      for(const x of [-20,-7,4,16]){
        const yaw=rnd(-PI,PI);
        if(isBlocked(x,z,1.74))continue;
        hire(x,z,yaw,'dance');hire(x,z,yaw+PI,'dance');
      }
    }
    for(let i=-5;i<=5;i++)hire(22.6+dx,i*.75+dz,east,'sing',0,true);
  });
}
