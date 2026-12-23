// At the head of the green on Brook Street. The long leg joins Prince Lab and Barus & Holley.
// Local +z is out of the glass on each facade. The measured outline drives the walls, roof and landings.
function engineeringResearchCenter(){
  const name='Engineering Research Center',p=unpack(campusData.buildings.find(b=>b[3]===name)[2]);
  const top=15.5,wall=solidPoly(p,top),base=elevation(wall.x,wall.z);
  Object.assign(wall,{name,map:true});addWall(wall);footprints.push(wall);blocksByName.set(name,wall);

  const silver='#d9d9cf',alloy='#91a0a7',steel='#34454f',graphite='#253644',cap='#bcc5c7';
  const body=group(campus,wall.x,0,wall.z),outline=new T.Shape();
  for(let i=0;i<p.length;i+=2)outline[i?'lineTo':'moveTo'](p[i]-wall.x,wall.z-p[i+1]);
  outline.closePath();
  mesh(body,new T.ExtrudeGeometry(outline,{depth:top+2,bevelEnabled:false}),steel,0,-2,0).rotation.x=-PI/2;
  mesh(body,new T.ShapeGeometry(outline),'#aeb3b5',0,top+.008,0).rotation.x=-PI/2;

  // A small shared curtain-wall atlas. The same mullions and frames mask the light from labs after dark.
  const windows=night=>texture(1024,1024,c=>{
    for(let row=0;row<4;row++)for(let col=0;col<4;col++){
      c.save();c.translate(col*256,row*256);c.beginPath();c.rect(0,0,256,256);c.clip();
      const amber=row===3&&col<2,cafe=row===2,screen=row===1&&col>1,lit=cafe||amber||col===0||row===1&&col===1;
      const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
      const pane=c.createLinearGradient(0,0,0,256);
      const stops=night?(lit?amber?['#c76912','#f78e13','#723a0a']:['#6a6b58','#bfa27b','#443336']:['#0d1929','#1d2c42','#141a29']):
        amber?['#ffb027','#ffc755','#b66224']:cafe?['#457794','#7e9fab','#263c49']:['#81b6d2','#456780','#263947'];
      stops.forEach((color,i)=>pane.addColorStop(i/2,color));rect(pane,0,0,256,256);
      // Reflections break across the individual lites. A second layer of glass looks onto work tables.
      for(let k=0;k<3;k++){
        const x=k*99-42,y=143+(k*37+col*29)%49;
        rect('#1828374d',x,y,96,256-y);
        for(let b=0;b<4;b++)rect('#adcfda39',x+8+b*21,y+11,11,19);
      }
      rect('#1b2c404c',0,0,256,30);
      for(const x of [21,150])rect(night&&lit?'#fff2c9':'#deeadf96',x,31+col*3,78,5);
      rect('#d4e5df42',0,70,256,4);
      if(!screen){
        const x=32+col*17;
        rect('#21334499',x,152,50,28);rect('#304357',x+20,179,7,11);
        rect('#1d3243ad',x-16,190,145,8);rect('#e7d7aa91',x-16,188,145,3);
        for(const dx of [-7,102])rect('#1f3141aa',x+dx,196,7,64);
      }
      if(cafe){
        rect('#203444',54+col*11,0,2,78);
        rect(night?'#ffdc89':'#ffd590',46+col*11,78,18,15);
        rect('#874938bd',57+col*19,162,31,48);
        rect('#5c4741cd',62+col*19,205,36,10);
      }
      if(row===3&&col>=2){
        const colors=['#a94d42','#d56755','#aabdb0','#657b99','#e3b44d','#d3c5ad'];
        for(let k=0;k<6;k++)for(let j=0;j<5;j++)rect(colors[(k*3+j*5+k*j+col)%6],5+42*k,12+45*j,40,43);
        rect('#1b304a54',0,0,256,256);
      }
      if(!night){
        c.fillStyle='#bbe5f438';c.beginPath();c.moveTo(-32+col*21,0);c.lineTo(58+col*21,0);c.lineTo(178+col*21,256);c.lineTo(94+col*21,256);c.fill();
      }
      if(screen){
        rect('#bcc6c6a3',0,0,256,256);c.strokeStyle='#4c606e85';c.lineWidth=2;c.beginPath();
        for(let i=-256;i<512;i+=12)for(const side of [-1,1]){c.moveTo(i,0);c.lineTo(i+side*128,256)}
        c.stroke();
      }
      rect('#18293899',0,0,256,9);rect('#2539489c',0,0,6,256);rect('#25394880',0,247,256,9);
      if(night&&!lit)rect('#040b1a7d',0,0,256,256);
      c.restore();
    }
  });
  const panes=persistent('#ffffff',{map:windows(false),emissive:'#fff8e4',emissiveMap:windows(true),emissiveIntensity:0});
  wallNight.push(panes);
  const paneForms=Array.from({length:16},(_,i)=>{
    const a=new T.PlaneGeometry(),uv=a.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,((i%4)+(j%2?.99:.01))/4,1-(floor(i/4)+(j<2?.01:.99))/4);
    return a;
  });
  // The curved noses of the precast fins project farther on the west than on the north.
  const profile=new T.Shape();
  profile.moveTo(-.5,0);profile.lineTo(.5,0);profile.lineTo(.47,-.7);
  profile.quadraticCurveTo(.44,-.99,.04,-1);profile.quadraticCurveTo(-.48,-.96,-.5,0);
  const fin=new T.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false,curveSegments:3});
  const fronts=[];
  for(let i=0;i<p.length/2;i++){
    const j=(2*i+2)%p.length,x=p[2*i],z=p[2*i+1],dx=p[j]-x,dz=p[j+1]-z,len=hypot(dx,dz);
    const f=group(campus,x+dx/2,0,z+dz/2,atan2(dz,-dx));fronts.push(f);
    const band=(color,y,h,out=.1,d=.16)=>box(f,color,0,y,out,len+.03,h,d);
    band(cap,top-.09,.18,.12,.32);
    if(i>=7&&i<=10){band(alloy,14.49,1.7,.03,.12);continue}
    const count=round(len/2.92),w=len/count,depth=i===6||i===2?.76:i===1?.62:.34;
    band('#909396',-.27,3.3,.018,.07);
    band(graphite,4.43,.98,.045,.09);band('#51626a',9.35,1.13,.055,.12);
    band('#4c5f6e',14.44,1.73,.06,.17);
    for(const y of [4.1,4.95,8.92,9.8,13.84,15.14])band(alloy,y,.095,.14,.18);
    const low=elevation(f.position.x,f.position.z)-base;
    const pane=(ix,x,y,h)=>{mesh(f,paneForms[ix],panes,x,y,.16,w-.016,h).castShadow=false};
    for(let k=0;k<count;k++){
      const u=(k+.5-count/2)*w;
      for(let level=0;level<2;level++){
        const grid=(k+level*3+i*5)%9,ix=grid===0||grid===5||grid===6?6+grid%2:grid%6;
        pane(ix,u,6.93+level*4.91,3.85);
      }
      const amber=i===2&&k>0&&k<count-1||i===5&&k>=count-3;
      const lower=i===3||i===4;
      const at=low+.15,h=4.05-at;
      pane(amber?12+k%2:lower?14+k%2:8+(k+i)%4,u,at+h/2,h);
      box(f,steel,u,7.53,.197,.064,15.1,.085).castShadow=false;
      box(f,alloy,u,7.53,.25,.034,15.1,.04).castShadow=false;
    }
    for(let k=0;k<=count;k++){
      const u=(k-count/2)*w;
      box(f,graphite,u,7,.172,.126,16.1,.18);
      mesh(f,fin,silver,u,4.16,.18,.32,depth,11.15).rotation.x=-PI/2;
      if(i===5||i===6){box(f,'#96a3a7',u,1.79,.246,.154,4.68,.14)}
    }
    band(steel,low+.15,.16,.165,.18);
  }

  // The paved walks reach the upper commons, the stair down to the labs and the rear connections.
  const entrance=(i,u,w,text)=>{
    const f=fronts[i],pt=f.localToWorld(V(u,0,0)),y=elevation(pt.x,pt.z)-base+.06;
    const g=group(f,u,y,.39);
    box(g,steel,0,1.4,0,w,2.82,.24);
    for(const s of [-1,1]){
      box(g,'#588299',s*.57,1.36,.136,1.04,2.49,.08);
      box(g,'#34596b',s*.57,.49,.186,1.01,.69,.05);
      box(g,silver,s*.57,.91,.2,1.03,.06,.1);
      box(g,'#f2e5bd',s*.14,1.26,.278,.049,.72,.07);
      box(g,cap,s*1.174,1.37,.163,.115,2.74,.16);
      if(w>3)box(g,'#789bab',s*(w/4+.57),1.38,.14,w/2-1.43,2.58,.08);
    }
    box(g,alloy,0,.033,.265,w+.14,.076,.83);
    box(g,steel,0,3.1,.72,w+.58,.27,1.89);
    box(g,cap,0,3.25,.72,w+.69,.095,1.95);
    box(g,lampGlow,0,2.948,1.2,w*.74,.038,.11);
    sheetPlane(g,sheetFace(640,64,letter(text,'#fff8e9',graphite,'Arial,sans-serif',38)),0,2.94,1.69,w+.56,.51);
  };
  entrance(6,-13.69,4.55,'ENGINEERING RESEARCH CENTER');
  entrance(5,4.1,4.7,'HAZELTINE COMMONS');
  // Around the corner, under the west end of the building: see passages.js.
  {const p=passages.find(p=>p.name===name),[x,z]=p.at(6,p.half);fronts[3]=group(campus,x,0,z,atan2(p.uz,-p.ux));fronts[3].userData.within=true}
  entrance(3,0,2.68,'345 BROOK STREET');
  entrance(1,.57,3.35,'BROWN ENGINEERING');
  entrance(11,3.25,3.2,'BARUS & HOLLEY');

  // Screened rooftop plant set back from the green. Each raised housing has its own landing.
  const roofGroup=group(campus,390,0,-17.9,.0382);
  for(const [x,z,w,d,h] of [[14.9,23,9.4,37,3.66],[-3.45,48.8,21.4,6.25,2.67],[25.83,38.6,6.55,12,2.3]]){
    const hood=group(roofGroup,x,top,z);
    solidTurned(box(hood,'#84949d',0,h/2,0,w,h,d));
    box(hood,cap,0,h-.07,0,w+.19,.15,d+.19);
    for(let j=0;j<=3;j++){
      const wing=group(hood,0,0,0,j*PI/2),len=j%2?d:w,out=(j%2?w:d)/2;
      for(let k=0;k<floor((h-.4)/.26);k++)box(wing,'#64737c',0,.26+k*.26,out+.05,len,.097,.09).castShadow=false;
    }
  }
}

