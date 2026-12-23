// How web swinging looks and sounds: the silk, Bruno's poses, the camera's part in it, the marks on what he can reach
// and the words in the speedometer. The motion itself is in swing.js.

// Three tapered strands share a draw call. Each strand winds around the line between the raised paw and the hook as it
// shoots out, sags while it is slack and tightens. A second set draws the web that was let go, and the other hand of a zip.
const webDisplay=group(dynamic),threadMesh=makeSilk(),spareMesh=makeSilk();
webDisplay.add(threadMesh,spareMesh);webDisplay.visible=false;
const webTips=[0,1].map(()=>{
  // Where it lands the silk spreads flat over the stone, with a dot of gold in the middle.
  const g=group(webDisplay),gold=new T.MeshBasicMaterial({color:'#ffcf65'}),silk=new T.MeshBasicMaterial({color:'#fffdf0'});
  ball(g,gold,0,0,0,.115);
  for(let i=0;i<9;i++){const a=TAU*i/9+.2*(i%2),l=i%3?.34:.52;rod(g,silk,[0,0,0],[cos(a)*l,sin(a)*l,-.06],.024,.006,4)}
  fuse(g);return g;
});
const webDrop={at:-9,from:V(),to:V(),hand:1};
const fallingPaw=V(0,-1,0),webStart=V(),webEnd=V(),webAxis=V(),radialA=V(),radialB=V(),webTurnQ=new T.Quaternion(),webEuler=new T.Euler();
const silkCount=28;
function makeSilk(){
  const index=[],colors=[],v=new T.Color(),geo=new T.BufferGeometry();
  for(let s=0;s<3;s++)for(let j=0;j<=28;j++)for(let k=0;k<5;k++){
    const a=colors.length/3,b=k===4?a-4:a+1;
    if(j<28)index.push(a,b,a+5,b,b+5,a+5);
    v.set(['#fffbea','#e8f3ff','#ebbd64'][s]).multiplyScalar([1,.94,.74,.53,.75][k]);
    colors.push(v.r,v.g,v.b);
  }
  geo.setIndex(index);
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const strand=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  strand.frustumCulled=false;
  return strand;
}
// `loose` is how far the middle hangs down, in metres, and `thin` how much of its thickness is left.
function silk(mesh,start,end,cast,time,motion,loose=0,thin=1){
  const p=mesh.geometry.attributes.position;
  webAxis.subVectors(end,start).normalize();
  radialA.crossVectors(webAxis,abs(webAxis.y)>.99?faceOut:upright).normalize();
  radialB.crossVectors(webAxis,radialA);
  const reach=start.distanceTo(end);
  let idx=0;
  for(let i=0;i<3;i++)for(let j=0;j<=silkCount;j++){
    const t=j/silkCount,twist=TAU*(i/3+t*2.6-(motion?time:0)*.35);
    const curve=sin(t*PI)*min(1,reach/14),far=t*clamp(reach/28,0,2);
    const r=curve*((1-cast)*.63+.04+far*.024),thick=((i?.024:.05)+far*.034)*thin;
    const X=lerp(start.x,end.x,t),Z=lerp(start.z,end.z,t),Y=lerp(start.y,end.y,t)-curve*(.1+(1-cast)*.84+loose);
    for(let k=0;k<5;k++){
      const a=r*cos(twist)+thick*cos(TAU*k/5),b=r*sin(twist)+thick*sin(TAU*k/5);
      p.setXYZ(idx++,X+a*radialA.x+b*radialB.x,Y+a*radialA.y+b*radialB.y,Z+a*radialA.z+b*radialB.z);
    }
  }
  p.needsUpdate=true;
}
function hideWebs(){
  webDisplay.visible=false;webDrop.at=-9;web.tilt=web.twist=web.look=web.roll=web.lag=web.lead=0;bruno.pivot.rotation.set(0,0,0);bruno.has.get('wearback')?.rotation.set(0,0,0);bruno.has.get('wearback')?.position.set(0,0,0);
}
// Let go: the web stays behind on its hook, and falls slack.
function dropWeb(a){
  webDrop.at=state.time;webDrop.to.set(a.x,a.y,a.z);webDrop.hand=web.hand;
  bruno.arms[web.hand].localToWorld(webDrop.from.set(0,-.64,0));
}

// ---------- Sound
function webSound(kind){
  const v=clamp(hypot(player.vx,player.vz,player.vY)/webTopSpeed,0,1);
  if(kind==='perch')webImpact(player.x,player.y+elevation(player.x,player.z)+.1,player.z,12);
  if(kind==='cast'){swish(2600,6200,.1,.05);note(710,.07,0,'triangle',.03);note(326+min(web.chain,7)*23,.16,.08,'triangle',.034)}
  else if(kind==='taut'){swish(260,620+500*v,.62,.035+.05*v,.9);note(118,.22,0,'triangle',.03)}
  else if(kind==='off')note(410,.12,0,'sine',.026);
  else if(kind==='clean'){swish(900,2400,.3,.035);note(494+min(web.flow,1)*260,.16,0,'sine',.034);note(740+min(web.flow,1)*390,.2,.055,'sine',.03)}
  else if(kind==='zip'){swish(1500,5200,.16,.06);swish(1500,5200,.16,.045,1.2,.05);note(262,.2,.03,'triangle',.034)}
  else if(kind==='launch'){swish(420,1800,.4,.06);note(262,.18,0,'triangle',.04);note(523,.24,.05,'sine',.04)}
  else if(kind==='leap'){swish(320,900,.24,.03);note(217,.18,0,'triangle',.036);note(367,.2,.052,'sine',.036)}
  else if(kind==='vault'){swish(380,1000,.26,.035);note(294,.14,0,'triangle',.03)}
  else if(kind==='trick')swish(500,1500,.4,.04);
  else if(kind==='wall')note(164,.12,0,'triangle',.036);
  else if(kind==='perch'){note(185,.1,0,'triangle',.05);note(120,.14,.02,'sine',.05)}
  else if(kind==='land'||kind==='thump'){const k=kind==='thump'?1.4:1;note(100,.19,0,'sine',.08*k);note(68,.2,.018,'triangle',.05*k);swish(700,240,.16,.03*k)}
}
// The drawn style may bring marks of its own (ink.js and what follows it). Call them only if they are there.
function webImpact(x,y,z,v){if(prefs.motion&&typeof impact==='function')impact(x,y,z,.8+1.4*clamp(v/30,0,1))}
const webHurry=()=>clamp((hypot(player.speed,player.vY)-12)/(webTopSpeed-12),0,1);

// ---------- What the body and the camera feel, once per step
function webFeel(dt,steering){
  const a=web.line,air=!player.ground,ease=k=>1-Math.exp(-dt*k),vh=player.speed,fx=-sin(player.facing),fz=-cos(player.facing);
  // Which way is up for him: along the web, out from a wall, or into the wind.
  let tilt=0,bank=steering*.3;
  const p=web.perch,w=web.wall,down=pressed('KeyQ','KeyC','lower');
  const lean=(x,y,z,k)=>{tilt=-atan2((x*fx+z*fz)*k,max(.2,y));bank=-atan2((z*fx-x*fz)*k,max(.2,y))+steering*.16};
  if(p)tilt=-.42;
  else if(w)lean(w.nx,.62,w.nz,.8);
  else if(web.zip)tilt=-1.12;
  else if(a){
    const dx=a.x-player.x,dz=a.z-player.z,dy=a.y-elevation(player.x,player.z)-player.y-slingHeight,l=hypot(dx,dy,dz)||1;
    if(a.slack)tilt=-.5;else lean(dx/l,max(.45,dy/l),dz/l,.78);
  }else if(air)tilt=down?-1.95:clamp(-.62+player.vY*.02,-1.05,-.2);
  web.tilt=lerp(web.tilt,tilt,ease(down?9:11));
  // He turns a shoulder to the web that holds him, and squares up again in the air.
  web.twist=lerp(web.twist??0,a&&!a.slack?(web.hand?-.5:.5):air&&!w&&!web.zip&&!down&&player.vY>4?(web.hand?.38:-.38):0,ease(7));
  state.bank=lerp(state.bank,clamp(bank,-.85,.85),ease(8));
  // The camera: further back and lower with speed (see speedKick), a little behind his rise and fall, leaning with him
  // and looking to where he goes. With motion off it stays level.
  const calm=!prefs.motion,k=calm?0:1,going=vh>4&&air&&!w?atan2(-player.vx,-player.vz):state.yaw;
  web.look=lerp(web.look,k*(air?clamp(player.vY*.0125,-.32,.2):0),ease(3.8));
  web.roll=lerp(web.roll??0,k*(air?clamp(web.turn*.075+(a&&!a.slack?state.bank*.07:0),-.12,.12):0),ease(4.5));
  web.lag=lerp(web.lag,k*(air?clamp(-player.vY*.085,-1.5,1.7):0),ease(6));
  web.lead=lerp(web.lead??0,k*clamp(atan2(sin(going-state.yaw),cos(going-state.yaw)),-.5,.5)*.32,ease(4));
}

// ---------- Poses. Each is a clear shape: reach, hang, tuck, stretch. He passes quickly from one to the next.
const webLimbs=[];
const limbSet=(o,x,y=0,z=0)=>o.rotation.set(x,y,z);
function poseWeb(){
  const t=state.time,dt=clamp(t-(web.posed??t),0,.1),{pivot,body,head,arms,fores,legs,shins}=bruno;web.posed=t;
  const air=!player.ground&&!player.fall,a=web.line,w=web.wall,q=web.zip,p=web.perch,down=pressed('KeyQ','KeyC','lower'),joints=[body,head,...arms,...fores,...legs,...shins];
  // Hold an arm straight to a point in the world.
  const point=(i,h)=>{
    body.updateWorldMatrix(true,false);webStart.set(h.x,h.y,h.z);body.worldToLocal(webStart).sub(arms[i].position).normalize();
    arms[i].quaternion.setFromUnitVectors(fallingPaw,webStart);limbSet(fores[i],0);
  };
  if(player.fall)web.tilt=web.twist=0;
  let spin=0,kind=-1;
  const roll=(t-web.rolled)/.44;
  if(prefs.motion&&roll>=0&&roll<1&&player.ground){spin=easeIn(roll);kind=9}
  else if(web.trick){spin=easeIn((t-web.trick.at)/webTricks[web.trick.i][1]);kind=web.trick.i;if(!prefs.motion)kind=-1}
  // Around the middle of his body, not his feet.
  webEuler.set(web.tilt,web.twist??0,0);pivot.quaternion.setFromEuler(webEuler);
  if(kind>=0&&spin<1){
    const e=TAU*spin;webEuler.set(kind===0||kind===9?-e:kind===2?e:0,kind===1?e:0,kind===3?e:0);
    pivot.quaternion.multiply(webTurnQ.setFromEuler(webEuler));
  }
  webStart.set(0,.95,0).applyQuaternion(pivot.quaternion);
  pivot.position.set(-webStart.x,.95-webStart.y-(p?.34:kind===9?.34*sin(PI*spin):0),-webStart.z);
  if(air||p||kind===9){
    limbSet(body,0);body.position.set(0,0,0);body.scale.set(1,1,1);bruno.trunk.rotation.set(0,0,0);limbSet(head,clamp(-web.tilt*.62,-.2,1.1),0,0);
    bruno.grip.visible=false;
    const flap=prefs.motion?sin(t*13)*.08:0;
    for(let i=0;i<2;i++){
      const s=i?1:-1,mine=i===web.hand;
      if(kind===9||kind===0||kind===2){limbSet(arms[i],1.25,0,s*.2);limbSet(fores[i],1.5);limbSet(legs[i],1.75,0,s*.12);limbSet(shins[i],-2.05)}
      else if(kind===1){limbSet(arms[i],.1,0,s*.12);limbSet(fores[i],.3);limbSet(legs[i],i?-.1:.12);limbSet(shins[i],-.16)}
      else if(kind===3){limbSet(arms[i],0,0,s*2.2);limbSet(fores[i],0);limbSet(legs[i],0,0,s*.72);limbSet(shins[i],0)}
      else if(p){limbSet(arms[i],i?.95:-.2,0,s*(i?.05:.5));limbSet(fores[i],i?.35:.9);limbSet(legs[i],1.72,0,s*.42);limbSet(shins[i],-2.2)}
      else if(w){
        const k=s*sin(player.phase*1.15);limbSet(arms[i],.5+k*.9,0,s*.42);limbSet(fores[i],.9);limbSet(legs[i],.35-k*1.05);limbSet(shins[i],-.5-.7*max(0,k));
      }else if(q){limbSet(legs[i],i?-.28:-.55);limbSet(shins[i],i?-.12:-.6)}
      else if(a){
        const v=a.slack?-.6:a.path;
        if(!mine){limbSet(arms[i],v>.25?.75:-.75,0,s*(v>.25?1.5:1.05));limbSet(fores[i],v>.25?.2:.55)}
        // Legs trail on the way down, tuck at the bottom and kick out on the way up.
        if(v<-.34){limbSet(legs[i],mine?-.5:.15,0,s*.3);limbSet(shins[i],mine?-.55:-1.2)}
        else if(v<.24){limbSet(legs[i],mine?1.5:1.2,0,s*.12);limbSet(shins[i],mine?-1.95:-1.6)}
        else{limbSet(legs[i],mine?1.05:.7,0,s*.34);limbSet(shins[i],mine?-.12:-.3)}
      }else if(down){limbSet(arms[i],-.35,0,s*.24+flap*s);limbSet(fores[i],0);limbSet(legs[i],i?-.06:.06);limbSet(shins[i],-.08)}
      else if(player.vY>5){limbSet(arms[i],mine?.3:-.2,0,s*(mine?2.75:2.2));limbSet(fores[i],.08);limbSet(legs[i],mine?-.62:.75,0,s*.24);limbSet(shins[i],mine?-.15:-1.5)}
      else{const k=clamp(-player.vY/16,0,1);limbSet(arms[i],.15,0,s*(1.35+.75*k)+flap*s);limbSet(fores[i],.3);limbSet(legs[i],mine?.7:-.35,0,s*.46);limbSet(shins[i],mine?-1.2:-.6)}
    }
    if(q)for(let i=0;i<2;i++)point(i,q.point??q.at[i]);
  }
  // From one shape to the next in a few hundredths of a second.
  const ease=prefs.motion&&web.limbsAt===air?1-Math.exp(-dt*17):1;web.limbsAt=air;
  joints.forEach((o,i)=>{const k=webLimbs[i]??=o.quaternion.clone();k.slerp(o.quaternion,ease);if(air)o.quaternion.copy(k);else k.copy(o.quaternion)});
  if(a&&air&&kind<0)point(web.hand,a);
  // A cape streams out behind him.
  const cape=bruno.has.get('wearback');
  if(cape?.userData.is==='cape'){
    const k=air?-clamp(hypot(player.speed,player.vY)*.028,0,1.05)+(prefs.motion?.07*sin(t*15):0):0;
    cape.rotation.x=lerp(cape.rotation.x,k,1-Math.exp(-dt*9));webStart.set(0,1.28,0).applyQuaternion(cape.quaternion);cape.position.set(0,1.28-webStart.y,-webStart.z);
  }
  const ground=elevation(player.x,player.z);
  const floor=webFloor(player.x,player.z,ground+player.y);
  if(floor>ground+.07){
    blob.position.y=floor+.064;blob.rotation.set(-PI/2,0,0);
  }
  drawWebs(a&&air?a:null,air?q:null);
}
function drawWebs(a,q){
  const t=state.time,since=(t-webDrop.at)/.5,left=since>=0&&since<1&&prefs.motion,show=!player.fall&&!state.hideBear&&(!!a||!!q||left);
  webDisplay.visible=show;if(!show)return;
  const pull=q&&(q.point?[q.point,q.point]:q.at);
  const strand=(mesh,tip,hand,to,age,loose)=>{
    const cast=prefs.motion?clamp(age/.11,0,1):1;
    bruno.arms[hand].localToWorld(webStart.set(0,-.64,0));webEnd.set(to.x,to.y,to.z).lerp(webStart,1-cast);
    silk(mesh,webStart,webEnd,cast,t,prefs.motion,loose);
    mesh.visible=tip.visible=true;tip.position.copy(webEnd);tip.lookAt(webStart);
    // The splat jumps out as it lands.
    tip.scale.setScalar((.9+min(1.6,webStart.distanceTo(webEnd)/30))*(cast<1?.5:1+(prefs.motion?.7*Math.exp(-(age-.11)*16):0)));
  };
  threadMesh.visible=spareMesh.visible=webTips[0].visible=webTips[1].visible=false;
  if(a){
    const age=a.age-a.taut,twang=a.slack||!prefs.motion?0:.5*Math.exp(-age*7)*cos(age*46);
    strand(threadMesh,webTips[0],web.hand,a,a.age,a.slack?1.5*clamp(a.age/.2,0,1):twang);
  }
  if(pull)[threadMesh,spareMesh].forEach((m,i)=>strand(m,webTips[i],i,pull[i],q.age,0));
  else if(left){
    webStart.copy(webDrop.from).lerp(webDrop.to,since*.55);webStart.y-=13*(since*.5)**2*4;
    silk(spareMesh,webStart,webDrop.to,1,t,true,2.6*since,1-since);spareMesh.visible=true;
    webTips[1].visible=true;webTips[1].position.copy(webDrop.to);webTips[1].lookAt(webStart);webTips[1].scale.setScalar(1.2*(1-since));
  }
}

// ---------- Aim and words
// What the next web and a held zip would reach, found a few times a second. Nothing marks them on the screen.
function indicateHook(){
  const busy=state.panel||state.activity||player.fall||web.wall,free=!busy&&!web.line&&!web.zip;
  camera.updateMatrixWorld();
  // Asked for in every frame, also with none, so that the faint lines of fast rides don't come on top.
  if(typeof speedLines==='function')speedLines(busy?0:clamp((webHurry()-.42)/.5,0,1)*.8,webHurry()>.1?webAxis.set(player.vx,player.vY,player.vz):null);
  if(free&&!web.perch&&state.time>=web.next){web.target=findHook();web.next=state.time+.11}
  // Where a held zip would take him. Off the ground only: on it the same button is for running.
  if(busy||player.ground&&!web.perch||!web.zips)web.aim=null;
  else if(!web.zip&&state.time>=web.aimAt){web.aim=findPerch();web.aimAt=state.time+.13}
}
// A newcomer gets a word at the right moment. Whoever has swung 300 m knows how.
const webNovice=()=>prefs.webRun<300;
function swingStatus(){
  if(player.fall)return '';
  const key={gamepad:'A',touch:'web'}[state.input]??'Space',style=web.tricks?' · '+web.style:'';
  if(web.perch)return key+' to launch';
  if(web.wall)return web.wall.up>.6?'Wall climb':'Wall run';
  if(player.ground)return 'Hold '+key;
  if(web.trick)return webTricks[web.trick.i][0]+' +'+webTricks[web.trick.i][2];
  if(state.time-web.clean<.55)return 'Clean!'+style;
  if(web.zip)return web.zip.point?'To the perch':'Zip';
  if(pressed('KeyQ','KeyC','lower'))return 'Diving';
  if(web.line&&webNovice())return !web.line.slack&&web.line.path>.3?'Let go!':'Hold on';
  if(!web.line&&webNovice()&&!web.held&&player.vY<4)return 'Hold '+key;
  if(web.chain)return (web.line?'Swing ×'+web.chain:'Free · '+round(web.length)+' m')+style;
  return 'Airborne';
}
