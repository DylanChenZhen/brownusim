// A building visit keeps the outdoor position on the activity stack. Each
// interior has its own lights, furniture and collision bounds, so it doesn't
// add any draw calls to the outdoor view.
const interiors={
  sayles:{door:{x:30.7,z:2.75},loc:'sayles',name:'Sayles Hall',icon:'music',subtitle:'Organ gallery',action:'Play the organ',width:11.5,depth:17,height:13,build:buildSayles,inspect:organDesk}
};
function visit(id){
  if(state.activity||!interiors[id])return;
  beginEvent(-1,undefined,id);
}
function roomBlock(r,x,z,w,d,h=2){
  r.objects.push({l:x-w*.5,r:x+w*.5,n:z-d*.5,s:z+d*.5,h});
}
function roomBlocked(r,x,z,radius){
  return !!r.edge?.(x,z,radius)||!!r.radius&&hypot(x,z)>r.radius-radius||abs(x)>r.width-radius||abs(z)>r.depth-radius||r.objects.some(b=>touching(b,x,z,radius));
}
// A room's scene, lights and furnishings. The shader warm-up (warmShaders) builds each room this way once.
function roomScene(id,recital){
  const definition=interiors[id],space=new T.Scene();
  const r={...definition,scene:space,geometry:group(space),objects:[],effect:group(space)};
  space.background=new T.Color('#71462f');
  space.add(new T.HemisphereLight(recital?'#ffd6ba':'#fff3db',recital?'#cd766b':'#e4bda3',recital?1.57:1.88));
  const key=new T.DirectionalLight(recital?'#ffce98':'#ffeed2',recital?1.02:1.42);
  key.position.set(5,9,8);space.add(key);
  r.build(r,recital);
  batch(r.geometry,100);
  return r;
}
function enterInterior(a,id,recital=a.i===1){
  const r=a.room=roomScene(id,recital),space=r.scene;
  space.add(avatar,blob,dust);
  teleport(0,recital?1:r.spawn??5,0);
  if(r.floorAt)player.y=r.floorAt(player.x,player.z);
  state.pitch=recital?.102:r.angle??.05;state.zoom=recital?1:.91;
  if(a.i===-1){
    document.body.classList.add('inside');
    $('score').textContent=r.subtitle;
    $('eventTools').insertAdjacentHTML('afterbegin',btn('roomPhoto','camera','Photo mode (P)'));
    $('roomPhoto').onclick=photoMode;
    if(r.leave)keyLabel('endEvent',r.leave,'Esc','B');else{$('endEvent').title='Go outside (Esc)';$('endEvent').setAttribute('aria-label','Go outside')}
    $('mechanic').innerHTML='<button class="primary" id="roomAction"></button>';
    $('roomAction').onclick=()=>r.inspect(r);
    eventControls();
  }
}
function exitInterior(a){
  dynamic.add(avatar,blob,dust);
  discard(a.room.geometry);discard(a.room.effect);
  document.body.classList.remove('inside');player.lift=0;
}
function roomCamera(r){
  if(r.band){bandCamera(state.activity);return}
  if(r.lens){r.lens();return}
  const a=state.yaw,b=state.pitch,s=sin(a),c=cos(a),recital=state.activity.i===1;
  const aspect=camera.aspect;
  let fov=(recital?57:63)+(state.zoom-1)*23;
  if(aspect<1)fov+=min(23,(1/aspect-1)*20);
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  const pivot=V(player.x,player.y+1.39+player.lift,player.z),arm=max(2.6,(recital?10.37:7.89)*state.zoom);
  const lift=recital?1.31:r.lift??1.71,radial=arm*cos(b)+lift*sin(b);
  const offset=V(s*radial,clamp(lift*cos(b)-arm*sin(b),.33-pivot.y,r.height-pivot.y-.6),c*radial);
  const safe=(x,v,cap)=>v>0?(cap-x)/v:v<0?(-cap-x)/v:1;
  let m=min(1,safe(player.x,offset.x,r.width-.69),safe(player.z,offset.z,r.depth-.75));
  if(r.radius){
    // Clip the orbit against the observatory drum. The near plane
    // stays inside the wall even with Bruno standing at its edge.
    const dot=player.x*offset.x+player.z*offset.z,len=offset.x**2+offset.z**2;
    const edge=max(0,(r.radius-1.06)**2-player.x**2-player.z**2);
    if(len>1e-6)m=min(m,(sqrt(max(0,dot*dot+edge*len))-dot)/len);
  }
  // Keep a view when backing up against tall furniture or the organ balcony.
  for(const o of r.objects){
    if(o.h<2.2)continue;
    const dx=offset.x||1e-6,dz=offset.z||1e-6;
    const ax=(o.l-.38-player.x)/dx,bx=(o.r+.38-player.x)/dx;
    const az=(o.n-.38-player.z)/dz,bz=(o.s+.38-player.z)/dz;
    const start=max(0,min(ax,bx),min(az,bz));
    if(start<min(1,max(ax,bx),max(az,bz))&&pivot.y+offset.y*start<o.h+.37)m=min(m,start);
  }
  m=clamp(m,.01,1);
  camera.position.copy(pivot).addScaledVector(offset,m);
  avatar.visible=!state.hideBear&&m*arm>2.1;
  if(m<.95||r.floorAt){
    const floor=r.floorAt?.(camera.position.x,camera.position.z)??0;
    camera.position.y=max(floor+(m<.95?1.46:.36),camera.position.y);
  }
  camera.rotation.order='YXZ';camera.rotation.set(b,a,0);
}
function playScene(){return state.activity?.room?.scene||scene}
function roomLamp(r,x,y,z,color,power,reach){
  const lamp=new T.PointLight(color,power,reach,1.55);lamp.position.set(x,y,z);r.scene.add(lamp);
  return lamp;
}
function hallFloor(r,c1,c2){
  const g=r.geometry;
  const planks=form('floor'+c1,()=>art(1024,1024,(c,w,h)=>{
    c.fillStyle='#493321';c.fillRect(0,0,w,h);
    for(let j=0;j<32;j++)for(let i=-1;i<4;i++){
      const x=256*i+(j%3)*82;
      c.fillStyle=(j*3+i)%4?c1:c2;c.fillRect(x+1,j*32+1,254,30);
      c.fillStyle='#ffffff10';
      for(let s=0;s<3;s++)c.fillRect(x+4,32*j+5+s*7,133-16*s,2);
    }
  }));
  planks.map.wrapS=planks.map.wrapT=T.RepeatWrapping;planks.map.repeat.set(3,4);
  plane(g,planks,0,0,0,r.width*2,r.depth*2,true);
}
function doorway(g,x,z,sign){
  const door=group(g,x,0,z);
  box(door,'#39241f',0,1.86,0,3.86,3.72,.3);
  for(const s of [-1,1]){
    box(door,'#804027',s*.842,1.74,.2,1.63,3.44,.18);
    for(let i=0;i<2;i++)box(door,'#64301e',s*.84,.91+i*1.61,.306,1.21,1.27,.052);
    box(door,'#f3b960',s*.19,1.54,.4,.08,.57,.104);
  }
  plane(door,label(sign,'#ffdda0','#412422',54),0,3.91,.256,3.54,.69);
}
// In the gallery a bank of pipes lights for each note of the recital.
function buildSayles(r,recital){
  const g=r.geometry,w=r.width,d=r.depth,oak='#753f27',dark='#4c2921',trim='#b66f3f',gold='#e2ac52';
  r.angle=.115;r.spawn=.72;
  hallFloor(r,'#b47b52','#a66d47');
  for(const s of [-1,1]){
    box(g,oak,0,7.71,s*(d+.15),w*2,15.42,.3);
    box(g,'#955938',s*(w+.16),6.04,0,.34,12.14,d*2);
    box(g,dark,s*w,1.52,0,.34,3.04,d*2);
    box(g,trim,s*w,3.03,0,.54,.22,d*2);
    box(g,dark,s*5.77,13.16,0,12.52,.34,d*2).rotation.z=-s*.38;
    for(let i=-11;i<=11;i++)box(g,oak,s*(w-.21),1.51,i*1.46,.11,2.43,1.25);
    for(let i=-3;i<=3;i++){
      const z=i*5.07;
      box(g,dark,s*(w-.29),5.18,z,.63,10.36,.43);
      rod(g,dark,[s*(w-.29),10.06,z],[0,15.04,z],.341);
      rod(g,oak,[s*(w-.34),7.31,z],[s*6.19,12.18,z],.228);
      rod(g,trim,[s*(w-.29),10.51,z],[0,10.51,z],.121);
      box(g,trim,s*(w-.35),8.78,z,.93,.34,.78);
      if(i<3){
        const frame=group(g,s*(w-.16),5.68,z+2.51,-s*PI/2);
        box(frame,dark,0,0,0,2.67,3.68,.24);
        box(frame,gold,0,0,.14,2.51,3.51,.16);
        box(frame,'#4b3840',0,0,.23,2.3,3.3,.09);
        // Stylized anonymous portraits in the University gallery.
        const face=group(frame,0,0,.315);
        ball(face,'#24212c',0,-.864,0,.928,.774,.041);
        box(face,'#efd5a4',0,-.48,0,.52,.48,.048);
        ball(face,'#392029',0,.41,0,.563,.75,.039);
        ball(face,i%2?'#cd8c55':'#9c5838',s*.074,.319,.031,.454,.562,.029);
        box(frame,gold,0,-1.97,0,1,.199,.11);
      }
    }
  }
  for(let j=-3;j<=3;j++){
    const z=j*5.07;
    cyl(g,dark,0,12.9,z,.13,4.2);
    if(j%2!==0)continue;
    cyl(g,gold,0,10.48,z,.049,3.12);
    ring(g,gold,0,8.97,z,1.04,.053).rotation.x=PI/2;
    for(let i=0;i<8;i++){
      const x=sin(i*PI/4)*1.04,depth=z+cos(i*PI/4)*1.04;
      rod(g,trim,[0,9.84,z],[x,8.97,depth],.032);
      cyl(g,gold,x,9.04,depth,.082,.22);
      ball(g,lightPaper,x,9.28,depth,.132,.21,.132);
    }
  }
  const runner='#8c2324';
  plane(g,runner,0,.016,0,4.2,28,true);
  for(let s of [-1,1])plane(g,gold,s*1.93,.022,0,.065,28,true);
  doorway(g,0,-16.78,'SAYLES  HALL');
  box(g,dark,0,4.63,-15.4,23,.8,3.2);
  box(g,trim,0,5.09,-13.79,23,.24,.51);
  for(let j=-3;j<=3;j++)box(g,oak,j*3.11,5.47,-13.69,2.98,.737,.22);
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=s*(3.23+3.56*i);
    cyl(g,dark,x,2.14,-14.16,.311,4.31,.278);
    cyl(g,trim,x,3.92,-14.16,.43,.34);
  }
  roomBlock(r,0,-15.48,23,3.88,12);
  organGallery(r);
  const stage=group(g,0,0,d-.17,PI);
  box(stage,dark,0,.59,1.7,23,1.18,3.41);
  box(stage,trim,0,1.22,1.78,23,.145,3.52);
  for(let i=0;i<4;i++)box(stage,oak,0,.14+i*.29,4.7-i*.38,5.2,.28,.4);
  roomBlock(r,0,15.29,23,3.7,1.25);roomBlock(r,0,12.73,5.33,1.51,1.21);
  for(let i=-2;i<=2;i++)plane(stage,stainedGlass(),i*3.53,6.32,.28,2.7,7.81);
  roomLamp(r,0,7.66,-9.7,'#ffcf84',recital?86:47,24);
  roomLamp(r,0,7.12,4,'#ffcf8c',54,20);
  roomLamp(r,0,5.64,11,'#ffa461',36,19);
  if(recital)recitalNight(r);
}
function stainedGlass(){
  return form('glassPanel',()=>art(256,768,(c,w,h)=>{
    c.fillStyle='#34202a';c.beginPath();c.arc(128,128,128,PI,TAU);
    c.lineTo(w,h);c.lineTo(0,h);c.fill();c.clip();c.strokeStyle='#d0a644';c.lineWidth=6;c.stroke();
    const palette=['#628bac','#fdcb71','#a5414b','#648e8c','#ac673d','#b07385'];
    for(let j=0;j<13;j++)for(let i=0;i<4;i++){
      c.fillStyle=palette[(2*i+j)%6];c.fillRect(18+i*56,203+j*43,51,38);
    }
    c.fillStyle='#553043';c.beginPath();c.arc(128,129,110,0,TAU);c.fill();
    for(let i=0;i<12;i++){
      c.save();c.translate(128,129);c.rotate(i*PI/6);
      c.fillStyle=palette[i%6];c.beginPath();c.ellipse(0,62,14,39,0,0,TAU);c.fill();c.restore();
    }
    c.fillStyle='#f9db89';c.beginPath();c.arc(128,129,22,0,TAU);c.fill();
  },true));
}
function organGallery(r){
  const g=group(r.geometry,0,5.83,-15.17),dark='#4e281b',oak='#83402a',trim='#cd8a47';
  box(g,dark,0,2.86,-.92,22.51,6.58,.73);
  box(g,trim,0,.14,.69,22.42,.24,1.19);
  r.pipes=Array.from({length:4},(_,k)=>form('pipeMetal'+k,()=>new T.MeshPhongMaterial({
    color:'#c49455',emissive:'#ffa445',specular:'#ffebb2',shininess:24,emissiveIntensity:0
  })));
  r.pipes.forEach(m=>m.emissiveIntensity=0);
  r.signals=r.pipes.map((m,i)=>{
    const x=(i-1.5)*4.87;
    const signal=form('luminousStop'+i,()=>new T.MeshBasicMaterial());
    signal.color.set('#b57540');
    box(g,signal,x,-.382,1.63,4.45,.144,.19);
    return signal;
  });
  for(let section=-3;section<=3;section++){
    const middle=section===0,wing=abs(section)===3;
    const x=section*3.06,top=middle?7.31:wing?6.58:abs(section)===1?5.31:4.98;
    const bank=group(g,x,0,middle?.27:wing?.37:0);
    box(bank,dark,0,top*.5,-.429,3.22,top,.32);
    for(let j=-4;j<=4;j++){
      const px=j*.284,pipeH=top-.64-(middle||wing?abs(j):4-abs(j))*.39;
      const p=group(bank,px,.28,.37-.092*abs(j)),id=clamp(floor((x+px+10.8)/5.4),0,3);
      const metal=r.pipes[id],size=middle||wing?.139:.119;
      cyl(p,metal,0,pipeH*.5,0,size,pipeH,size,12);
      cyl(p,trim,0,pipeH-.13,0,size*1.09,.091,size*1.09);
      cyl(p,metal,0,.52,0,size*.49,.96,size*1.12);
      box(p,'#48281c',0,1.05+.107*abs(j),size,.168,.246,.021);
      box(p,trim,0,.91+.107*abs(j),size,.2,.037,.034);
    }
    for(const s of [-1,1]){
      box(bank,oak,s*1.44,top*.5,.51,.19,top+.18,.55);
      box(bank,trim,s*1.44,top-.056,.56,.37,.22,.61);
      box(bank,oak,s*1.44,.42,.55,.37,.93,.71);
      if(middle||wing){
        rod(bank,trim,[s*1.51,top,.49],[0,top+.69,.49],.114);
        cyl(bank,trim,s*1.43,top+.39,.51,.136,.61,.015);
      }
    }
    box(bank,oak,0,top+.13,.32,3.26,.23,.82);
    box(bank,trim,0,top+.28,.32,3.39,.079,1.01);
  }
  for(let j=-21;j<=21;j++)box(g,trim,j*.522,-.36,1.52,.063,.56,.12);
  box(g,dark,0,-.01,1.51,22.4,.12,.27);
  plane(g,label('HUTCHINGS  ·  VOTEY     1903','#f6cf8a','#41221c',49,812),0,-.79,1.861,5.85,.742);
}
function lightPipes(a){
  if(!a.room?.pipes)return;
  a.room.pipes.forEach((mat,i)=>{
    const lit=i===a.light;
    mat.emissiveIntensity=lit?1.54:.02;
    a.room.signals[i].color.set(lit?'#fff9c8':'#8c4823');
  });
}
function recitalNight(r){
  const g=r.geometry;
  for(const s of [-1,1]){
    // Costumes, blankets and pillows, the traditional midnight audience.
    for(let row=0;row<6;row++)for(let j=0;j<3;j++){
      const z=4-row*2.53+rnd(-.18,.18),x=s*(3.29+j*2.48+rnd(-.39,.39));
      const blanket=pick(['#73445f','#ac3b37','#515585','#346365','#cc7e31']);
      box(g,blanket,x,.049,z,2.2,.067,1.96);
      for(let t of [-1,1])box(g,'#efcb91',x+t*.902,.086,z,.074,.016,1.91);
      ball(g,cream,x,.158,z+.19,.71,.171,.56);
      const guest=student(g,x,z,PI+rnd(-.24,.24),0,true);
      guest.g.position.y=-.256;
      if((j+row)%3===1){
        cyl(guest.g,'#321f3f',0,1.51,0,.393,.064);
        cyl(guest.g,'#452954',0,1.797,0,.244,.57,.016);
        cyl(guest.g,'#d88135',0,1.599,0,.25,.078,.215);
      }
    }
    for(const z of [-11.71,-8.5,-4.71,-.53,4.02]){
      const lantern=group(g,2.31*s,0,z,-.23*s);
      const amber='#cb541d';
      for(let i=0;i<9;i++)ball(lantern,amber,.179*sin(i*TAU/9),.362,.179*cos(i*TAU/9),.257,.356,.257);
      cyl(lantern,'#5c4527',0,.711,0,.079,.222,.051);
      for(const side of [-1,1])cyl(lantern,goldMat,side*.142,.412,.402,.087,.12,.023,3);
      for(let i=-2;i<=2;i++)box(lantern,goldMat,i*.081,.224+.021*abs(i),.397-i*i*.006,.079,.057,.073);
      shade(g,s*2.31,z,1.54,1.11);
    }
  }
}
function organDesk(r){
  panel('organDesk','The organ gallery','Sayles Hall · 1903',`
    <p>The Hutchings-Votey organ spans the gallery above the entrance. Its 60 ranks of pipes can sound like flutes, strings or trumpets. Try your own melody.</p>
    <div class="manual">${['C','D','E','F','G','A','B','C'].map((n,i)=>'<button class="sub" data-pipe="'+i+'">'+n+'<small>'+'ASDFGHJK'[i]+'</small></button>').join('')}</div>
    <button class="sub" id="playSound" data-sound="label">${soundFace(1)}</button>
    <button class="primary" id="playRecital">${icon('music',17)} Midnight Organ Recital</button>`);
  $('playSound').onclick=toggleSound;
  const keys=[...document.querySelectorAll('[data-pipe]')];
  keys.forEach((key,i)=>key.onclick=()=>{
    if(!prefs.sound)toggleSound();
    const freq=261.63*2**([0,2,4,5,7,9,11,12][i]/12);
    note(freq,.98);note(freq*2,.71,0,'triangle',.04);note(freq/2,.81,0,'sine',.108);
    key.classList.add('lit');setTimeout(()=>key.classList.remove('lit'),290);
  });
  $('overlay').querySelector('section').onkeydown=e=>{
    const i=['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK'].indexOf(e.code);
    if(i>=0&&!e.repeat&&!e.ctrlKey&&!e.metaKey)keys[i].click();
  };
  $('playRecital').onclick=()=>{endActivity();eventDetail(1)};
}
