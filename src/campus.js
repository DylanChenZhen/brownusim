// x points east, z south. The two historic greens are the heart of the model.
const white='#fff3db', stone='#dcc9af', iron='#252b31', roof='#48434a', red='#a33428', glass='#294052';
const glassMat=persistent(glass,{emissive:'#0d1016'});
const brickTex=brickwork('#8f594a','#ae8372',10,20,.14);
const redTex=brickwork('#875347','#a47a6c',9,18,.14);
const ashlar=brickwork('#c2a78c','#a5826e',6,10,.26);
const pavers=brickwork('#c18061','#8c604e',8,16,.18);
const turf=texture(512,512,(c,w,h)=>{
  c.fillStyle='#f3f3ea';c.fillRect(0,0,w,h);
  skipRandom(4600*5+22000*6);
  // Broad dry pulls of the brush, then tufts of three to five blades.
  const r=penRandom(33);
  for(let i=0;i<70;i++){const x=r()*w,y=r()*h,l=60+r()*190,k=1.5+r()*5,t=i%3?'#5f6b3a22':'#ffffff55';for(const X of [x,x-w])flick(c,X,y,l,r()*6-3,k,t)}
  for(let i=0;i<115;i++){
    const x=r()*w,y=r()*h,n=3+floor(r()*3),t=i%4?'#3f4a2a66':'#ffffffa0';
    for(let k=0;k<n;k++){const l=6+r()*9,lean=(k-n/2)*2.6+r()*2;for(const X of [x,x-w])flick(c,X+k*2.6,y,lean,-l,1.1,t)}
  }
},true);
const grass=persistent('#9aba55',{map:turf}), brickPath=persistent('#fff',{map:pavers}), gravel=persistent('#e4cda7',{map:turf});
function patterned(g,mat,x,y,z,w,h,unit,flat=true){
  const geometry=form(['surf',w,h,unit].join(),()=>{
    const geo=new T.PlaneGeometry();
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/unit,uv.getY(i)*h/unit);
    return geo;
  });
  const p=mesh(g,geometry,mat,x,y,z,w,h);
  if(flat)p.rotation.x=-PI/2;p.castShadow=false;return p;
}
// A walk or plaza that is not on the map. Those that are come from campus.json (see ground.js).
function path(x,z,X,Z,w=3,type='walk'){
  paths.push({x,z,X,Z,w,type});
}
function crossings(x,z,vertical=false){
  const g=group(campus,x,0,z,vertical?PI/2:0);
  for(let i=-5;i<=5;i++)plane(g,'#f6e9d3',i*.8,.014,0,.44,3.6,true);
}
function facade(g,w,h,d,mat=brickTex,y=0){
  box(g,mat===ashlar?'#c3a18c':'#89574a',0,h/2+y,0,w,h,d);
  for(let i=0;i<4;i++){
    const f=group(g,0,0,0,i*PI/2);
    patterned(f,paintTexture(mat),0,h/2+y,(i%2?w:d)/2+.012,i%2?d:w,h,4,false);
  }
}
function paintTexture(tex){return form('mat'+tex.id,()=>persistent('#ffffff',{map:tex}))}
function hip(g,w,d,y,h,ridge=.68,c=roof){
  const geo=form(['hip',w,d,h,ridge].join(),()=>{
    const a=w/2,b=d/2,r=a*ridge;
    const pts=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-r,h,0],[r,h,0]];
    const vertices=[0,1,5,5,4,0,1,2,5,2,3,4,4,5,2,3,0,4,0,2,1,0,3,2].flatMap(i=>pts[i]);
    let geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();return geo;
  });
  mesh(g,geo,c,0,y,0);
  registerRoof(g,w,d,y,h,ridge);
}
function pediment(g,x,y,z,w,h,d,c=white,inner=stone){
  let a=group(g,x,y,z);
  box(a,c,0,0,0,w,.28,d);
  // One unit prism, scaled. It stands a hair in front of the ledge below it: when they were flush, the draw order,
  // and so the camera's position, decided which of the two showed.
  const geo=form('gable',()=>{
    const t=new T.Shape();t.moveTo(-.47,0);t.lineTo(.47,0);t.lineTo(0,1);t.closePath();
    return new T.ExtrudeGeometry(t,{depth:1,bevelEnabled:false});
  });
  mesh(a,geo,inner,0,0,-d/2-.012,w,h,d+.024);
  for(let s of [-1,1]){
    const p=box(a,c,s*w*.25,h*.5,0,hypot(w/2,h)+.18,.22,d+.14);
    p.rotation.z=-s*Math.atan(h*2/w);
  }
}
function sash(g,x,y,z,w=1.25,h=2,detail=1,trim=white){
  box(g,trim,x,y,z+.05,w+.19,h+.2,.14);
  box(g,glassMat,x,y,z+.132,w,h,.05).castShadow=false;
  if(detail){
    box(g,trim,x,y,z+.173,w,.074,.04).castShadow=false;
    box(g,trim,x,y,z+.17,.046,h,.04).castShadow=false;
    box(g,stone,x,y-h/2-.08,z+.1,w+.42,.13,.35);
    box(g,trim,x,y+h/2+.14,z+.1,w+.38,.16,.28);
  }
  if(detail>1){
    for(let s of [-1,1]){
      box(g,stone,x,y+s*h*.25,z+.166,w,.026,.03).castShadow=false;
      box(g,stone,x+s*w*.26,y,z+.166,.022,h,.03).castShadow=false;
    }
  }
}
function arch(g,c,x,y,z,r,t,d){
  const geo=form('arch'+[r,t,d].join(),()=>{
    const s=new T.Shape();s.absarc(0,0,r+t,0,PI,false);s.absarc(0,0,r,PI,0,true);
    return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:16});
  });
  return mesh(g,geo,c,x,y,z);
}
// Hall doors, each with the outward direction, for checks that the steps up to them stay solid.
const doors=[];
// `w` and `foot`: how wide the steps are and how far out they end. `rise`: how far above the hall's foot the door is.
function markDoor(gate,w=0,foot=0,rise=0){
  gate.updateWorldMatrix(true,false);
  const at=V(0,0,0).applyMatrix4(gate.matrixWorld),out=V(0,0,1).transformDirection(gate.matrixWorld),k=gate.matrixWorld.getMaxScaleOnAxis();
  doors.push({x:at.x,z:at.z,dx:out.x,dz:out.z,w:w*k,foot:foot*k,rise:rise*k});
}
// Where the ground lies lower in front of a hall, its flight of steps goes on down to it.
function doorstep({x,z,dx,dz,w,foot},base){
  if(!foot)return;
  const g=group(campus,x,0,z,atan2(dx,dz)),low=min(elevation(x+dx*foot,z+dz*foot),elevation(x+dx*foot*.4,z+dz*foot*.4)),drop=base-low;g.userData.base=base;
  if(drop>.04)box(g,'#b3a38e',0,-drop/2-.1,foot/2,w-.03,drop+.2,foot-.02);
  for(let i=1,y=0;i<40;i++,y-=.16){
    const out=foot+(i-.5)*.36,X=x+dx*out,Z=z+dz*out,ground=elevation(X,Z)-base;
    if(y<ground+.02)break;
    box(g,i%2?'#c8b9a5':'#d5c4ad',0,(y+ground-.2)/2,out,w,y-ground+.2,.37);
    const wall=block(X,Z,abs(dz)*w+abs(dx)*.37,abs(dx)*w+abs(dz)*.37,1);wall.base=base+y-1;wall.step=true;
  }
}
function entry(g,z,scale=1,steps=5){
  const gate=group(g,0,0,z);gate.scale.setScalar(scale);
  markDoor(gate,4.7,steps*.4+.7,steps*.15);
  const y=steps*.15;
  for(let i=0;i<steps;i++)solidTurned(box(gate,'#c8b9a5',0,.075+i*.15,(steps-i)*.2+.3,4.7,.15,(steps-i)*.4+.8)).step=true;
  box(gate,'#3b2522',0,y+1.34,.08,2.2,2.68,.18);
  for(let s of [-1,1]){
    for(let k=0;k<3;k++)box(gate,'#673025',s*.53,y+.5+k*.82,.19,.86,.66,.055);
    ball(gate,'#f9bb52',s*.18,y+1.31,.28,.075);
    cyl(gate,white,s*1.34,y+1.48,.36,.2,3,.17);
    for(let h of [.15,2.83])box(gate,white,s*1.34,y+h,.35,.5,.3,.56);
    rod(gate,iron,[s*1.98,y+.88,.76],[s*1.98,.92,steps*.4+.84],.043);
    for(let i=0;i<=steps;i++)cyl(gate,iron,s*1.98,y-i*.15+.42,.76+i*.4,.033,.85);
  }
  box(gate,white,0,y+3,.33,3.45,.24,.92);
  pediment(gate,0,y+3.12,.38,3.8,.83,.88);
}
function column(g,x,z,h,r=.55,c=white){
  cyl(g,c,x,h/2,z,r,h,r*.86,16);
  for(let side of [-1,1]){
    let y=h/2+side*(h/2-.23);
    box(g,c,x,y,z,r*2.55,.46,r*2.55);
    cyl(g,c,x,y-side*.28,z,r*1.17,.2);
  }
}
function building(x,z,w,d,h,angle=0){
  const side=abs(sin(angle))>.5;
  const parent=group(campus,x,0,z,angle);
  const bounds=block(x,z,side?d:w,side?w:d,h,true);
  Object.assign(parent.userData,{hall:bounds,size:[w,d]});
  return parent;
}
// Halls stand level. Coursed stone goes down to the lowest ground around their walls.
function foundation(g){
  const {l,r,n,s}=g.userData.hall,[w,d]=g.userData.size,base=g.userData.base;let low=base;
  for(let i=0;i<=8;i++){const x=lerp(l,r,i/8),z=lerp(n,s,i/8);low=min(low,elevation(x,n),elevation(x,s),elevation(l,z),elevation(r,z))}
  const drop=base-low+.3;
  if(g.userData.round){cyl(g,'#a0907d',0,.03-drop/2,0,w/2+.1,drop+.06,w/2+.1,40);return}
  box(g,'#a0907d',0,.03-drop/2,0,w+.2,drop+.06,d+.2);
  for(let y=.34;y<drop;y+=.6)box(g,'#c3b29b',0,-y,0,w+.27,.07,d+.27);
}

// Reusable New England masonry and classical buildings
const slateRoof=()=>pick(['#4e4549','#4b5157','#4a484b']);
function hall(x,z,w,d,levels,a=0,style='brick',color=brickTex,detail=true){
  const h=levels*3.55+1.05;
  const g=building(x,z,w,d,h+2.6,a);
  const classic=style==='classic', steep=style==='steep';
  facade(g,w,h,d,color);
  box(g,stone,0,.47,0,w+.16,.94,d+.16);
  box(g,white,0,h-.26,0,w+.55,.31,d+.49);
  box(g,classic?stone:white,0,h+.04,0,w+.9,.24,d+.8);
  hip(g,w+1.02,d+.94,h+.16,steep?6:3.2,steep?.61:.72,slateRoof());
  if(detail){
    for(let side of [-1,1]){
      box(g,'#903e2d',side*w*.36,h+3.32,0,1.32,4,1.64);
      box(g,stone,side*w*.36,h+5.34,0,1.52,.19,1.79);
    }
    if(steep)for(let i=-1;i<=1;i++){
      box(g,'#87382c',i*w*.28,h+1,d*.41,3.1,2,1.7);
      sash(g,i*w*.28,h+1,d*.41+.86,1.12,1.48);
      pediment(g,i*w*.28,h+2.08,d*.41,3.5,1.27,2.1);
    }
  }
  for(let i=0;i<4;i++){
    const f=group(g,0,0,0,i*PI/2),W=i%2?d:w,D=i%2?w:d;
    const n=max(1,floor(W/(detail?7.35:8.9)));
    for(let j=-n;j<=n;j++)for(let k=0;k<levels;k++){
      if(!j&&!k&&!(i%2))continue;
      sash(f,j*(W-3.87)/(2*n),k*3.55+2.76,D/2+.016,1.39,2.06,detail&&i%2===0?1:0,steep?stone:white);
    }
    if(!(i%2))entry(f,D/2+.02,1,4);
  }
  if(classic){
    const front=g;
    // The portico floor, a front step up to it and the columns are solid.
    blockMesh(box(front,stone,0,.34,d/2+2.12,w,.7,4.5));
    blockMesh(box(front,stone,0,.175,d/2+4.82,w,.35,.9));
    for(let j=0;j<4;j++){const c=group(front,(j-1.5)*w*.27,0,d/2+3);column(c,0,0,h,.78);blockMesh(c)}
    box(front,white,0,h-.25,d/2+1.95,w+.56,.86,4.44);
    pediment(front,0,h+.31,d/2+1.9,w+1.48,3.14,5.15);
  }
  return g;
}
// A gabled roof with its ridge along local z, and the gable wall at the back.
function gableRoof(g,w,d,y,h,c,wall){
  hip(group(g,0,0,0,PI/2),d,w,y,h,.999,c);
  if(wall)pediment(group(g,0,0,0,PI),0,y,d/2-.32,w,h,.42,stone,wall);
}
function modern(x,z,w,d,h,a=0,style='glass'){
  const g=building(x,z,w,d,h,a);
  const metal=style==='metal';
  box(g,glassMat,0,h/2,0,w,h,d);
  for(let i=0;i<4;i++){
    const f=group(g,0,0,0,i*PI/2),W=i%2?d:w,D=i%2?w:d;
    const n=Math.ceil(W/(metal?.65:3));
    for(let j=0;j<=n;j++){
      const x=j*W/n-W*.5;
      if(metal){
        const deep=j%7===0,depth=deep?.98:.66;
        box(f,deep?'#aaa9a4':'#c2c2c3',x,h/2+2.61,D/2+.34,.17,h-5.22,depth+.49);
        box(f,j%2?'#dad9d8':'#e5e3df',x,h/2+2.61,D/2+.35,W/n-.12,h-5.22,.65);
        if(j%5===0)box(f,iron,x,2.59,D/2+.07,.085,5.18,.12);
      }else box(f,'#7a8586',x,h*.5,D/2+.12,.19,h,.42);
    }
    if(metal){
      box(f,'#d4d2cc',0,5.18,D/2+.22,W+1.92,.23,1.67);
      box(f,iron,0,3.57,D/2+.12,W,.098,.12);
    }else for(let j=1;j<h/4.45;j++)box(f,iron,0,j*4.45,D*.5,W+.66,.82,.95);
    if(!i&&!metal)box(f,'#373a41',0,1.98,D*.5+.35,4,3.91,.55);
  }
  box(g,metal?'#c3c4bd':stone,0,h,0,w+1.45,.6,d+1.45);
  box(g,'#858683',0,h+.71,0,w*.43,1.35,d*.41);
  return g;
}
// A wall in any direction, from the corners of its outline.
function solidPoly(poly,h,base){
  const xs=poly.filter((_,i)=>!(i&1)),zs=poly.filter((_,i)=>i&1),l=min(...xs),r=max(...xs),n=min(...zs),s=max(...zs);
  const wall={x:(l+r)/2,z:(n+s)/2,w:r-l,d:s-n,l,r,n,s,h,poly};if(base!==undefined)wall.base=base;
  barriers.push(wall);if(world.ready)addWall(wall);return wall;
}
// The hand-made halls are built where they were first drawn, then moved to their true place on the map: `to` is a
// footprint in campusData.models, or [x, z] for the centre of the first building that `build` puts up. Their floor is
// level with the highest of their front steps.
const sites={},gateX=-101.9,gateZ=-3.8;
function site(id,build,to){
  const lists=[barriers,footprints,lamps,trees,forest,doors,paths,cameraAwnings],marks=lists.map(a=>a.length),roots=[campus,scenery,dynamic],kids=roots.map(g=>g.children.length);
  build();
  const box=campusData.models[id],first=footprints[marks[1]]??barriers[marks[0]];to??=[(box[0]+box[1])/2,(box[2]+box[3])/2];
  const dx=to[0]-first.x,dz=to[1]-first.z,ways=doors.slice(marks[5]).filter(d=>d.foot);
  // A hall's walls are in two of these lists.
  const moved=new Set(lists.flatMap((a,i)=>a.slice(marks[i])));
  for(const o of moved){o.x+=dx;o.z+=dz;if('l' in o){o.l+=dx;o.r+=dx;o.n+=dz;o.s+=dz}if('X' in o){o.X+=dx;o.Z+=dz}}
  const base=ways.length?max(...ways.map(d=>elevation(d.x+d.dx*d.foot,d.z+d.dz*d.foot))):elevation(...to);
  for(const o of moved)if('l' in o)o.base=base;
  roots.forEach((g,i)=>{for(const o of g.children.slice(kids[i])){
    o.position.x+=dx;o.position.z+=dz;o.userData.base=base;
    if(o.userData.hall&&!o.userData.dressed)foundation(o);
  }});
  ways.forEach(d=>{d.floor=base+d.rise;doorstep(d,base)});
  for(const b of footprints.slice(marks[1])){
    b.name=id;if(surveyedHalls.has(id))b.surveyed=true;
  }
  sites[id]={dx,dz};
}
function layout(){
  readMap();
  site('University Hall',university);site('Sayles Hall',sayles,[42.7,2.75]);site('Manning Hall',manningHall,[-45.35,-35.5]);site('Slater Hall',slaterHall);
  site('Faunce',faunce,[-1.9,-71.1]);site('Carrie Tower',carrie);
  site('Hope College',hopeCollege);site('Rhode Island Hall',rhodeIslandHall,[-63.5,72.3]);
  site('Salomon Center for Teaching',salomonCenter,[50.75,-31.7]);
  site('John Hay Library',johnHay,[-142,-35.4]);
  lindemannCenter();
  engineeringResearchCenter();
  site('Sharpe Refectory',sharpeRefectory,[188.5,137]);site('Soldiers Memorial Gate',archway,[223.8,-3.45]);
  site('First Baptist Church in America',meetingHouse,[-401.5,-179.7]);site('Ladd Observatory',observatory,[laddX,laddZ]);
  raiseLandmarks();sciencesLibrary();rockefellerLibrary();johnCarterBrown();raiseFences();
  groundWalls();
  buildLand();buildShore();digRamp();markUplands();layStreets();layWater();
  pavedSpots();layFields();layQuays();layKerbs();markBays();markCourts();
  markKerbs();layTerraces();pembrokeLawns();campusData.buildings.forEach((b,i)=>monumentOutline(b)||raiseBlock(b,i));openTerraces();dressEngineering();dressLindemann();raiseSkyline();
  let known=barriers.length;raiseLines();layStairs();layPark();brookGrounds();for(;known<barriers.length;known++)barriers[known].placed=true;
  quadDetails();addBears();groundWalls();
  signposts();hallDoors();bookstore();shopfronts();lot279();brownShuttle(228.4,-168,0);stadiumStop();cafes();risdGrounds();groundWalls();
  // Trees, lamps and benches of the map, where nothing built stands in their place.
  const each=(k,f)=>{const p=unpack(campusData.points[k]);for(let i=0;i<p.length;i+=2)f(p[i],p[i+1],i/2)};
  const open=(x,z,r)=>!keptFree(x,z,r)&&![...wallsAt(x,z)].some(b=>touching(b,x,z,r)&&(b.placed||b.map));
  // A tree with no room uses up its chances all the same, so that a new door somewhere doesn't change the trees everywhere else.
  const grow=(room,x,z,size,thin)=>{if(room)tree(x,z,size,undefined,thin);else for(let i=thin?3:4;i--;)rnd()};
  each('t',(x,z)=>{const size=rnd(.72,1.02)*min(holly(x,z)*youngTree(x,z),frontTree(x,z)),thin=rnd()<.25;grow(open(x,z,.8)&&!onBareLawn(x,z)&&!felledTree(x,z)&&!downtownFelled(x,z),x,z,size,thin)});
  // These trees are guesses from the map's lawns and woods, so they can give way to a view.
  each('y',(x,z)=>{const size=rnd(.5,.85)*(z>355&&youngTree(x,z)<1?.9:1),thin=rnd()<.4;grow(open(x,z,.8)&&!onBareLawn(x,z)&&!inArrivalView(x,z)&&!felledTree(x,z)&&!guessedAway(x,z),x,z,size,thin)});
  each('l',(x,z)=>{
    // A lamp that the map has in the roadway stands at its kerb.
    if(gapTo(x,z,streetsNear(x,z,24))<.35){const k=atKerb(x,z,.5);if(!k||hypot(k.x-x,k.z-z)>5||gapTo(k.x,k.z,streetsNear(k.x,k.z,24))<.3)return;x=k.x;z=k.z}
    // Nor does one stand in the middle of a walk.
    if(!routeFree(x,z,.1,true)){const q=nearSpot(x,z,.2,4,.1)??nearSpot(x,z,.2,4,0,true);if(q)[x,z]=q}
    if(open(x,z,.3)&&ringFree(x,z,.2))lamp(x,z);
  });
  each('b',(x,z)=>{if(open(x,z,.7)&&ringFree(x,z,.8))mapBench(x,z)});
  groundWalls();campusLamps();groundWalls();streetSigns();dressThayer();busTunnel();groundWalls();plantBeds();quarterYards();groundWalls();labGarden();plantInfill();plantEast(open);plantDowntown(open);mulchTrees();moorBoats();groundWalls();
  dressRiver();raiseOutskirts();finishChunks();dressGreens();populate();furnishCampus();seatStudents();
  // Set everything down on the ground.
  for(const root of [campus,scenery])for(const g of root.children)g.position.y+=g.userData.base??elevation(g.position.x,g.position.z);
  groundWalls();world.ready=true;
  growForest();
  batch(campus);batch(scenery);buildFurniture();
  catchGame=makeCatchGame();kickabout=makeKickabout();
}
// Put new walls on the ground and into the grid, so that what comes next can keep clear of them.
function groundWalls(){for(const b of barriers)if(!b.map&&!b.placed){b.base??=elevation(b.x,b.z);b.placed=true;addWall(b)}}
// Between the camera and what it looks at when Bruno arrives at a place.
const inArrivalView=(x,z)=>locations.some(p=>{
  const s=sin(p.yaw),c=cos(p.yaw),dx=x-p.x,dz=z-p.z,along=-dx*s-dz*c,off=abs(dx*c-dz*s);
  return along>-15&&along<22&&off<(along<0?5.6:4.4);
});
// Benches face the nearest walk.
const seats=[];
function mapBench(x,z){
  let near=null,d=9;
  for(const {p} of walks)for(let i=0;i<p.length-2;i+=2){
    if(max(p[i],p[i+2])<x-9||min(p[i],p[i+2])>x+9||max(p[i+1],p[i+3])<z-9||min(p[i+1],p[i+3])>z+9)continue;
    const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],t=clamp(((x-p[i])*dx+(z-p[i+1])*dz)/(dx*dx+dz*dz||1),0,1),X=p[i]+dx*t,Z=p[i+1]+dz*t,q=hypot(X-x,Z-z);
    if(q<d){d=q;near=[X,Z]}
  }
  const a=near?round(atan2(near[0]-x,near[1]-z)/PI*2)*PI/2:0;
  bench(x,z,a);seats.push([x,z,a]);
}
// Flat pieces that must be laid before the ground is finished.
function pavedSpots(){
  layStage();
  drape([25.3,-81,29.9,-81,29.9,-60,25.3,-60],'street',slabTone,.05);     // under the Faunce arch
  drape([23.8,-78.4,30.8,-78.4,30.8,-63.8,23.8,-63.8],'street','#a39c91',.07); // and from wall to wall
  drape([278.6,316,284.4,316,284.4,346.4,278.6,346.4],'street','#cdb99c',.04); // Jo's terrace
  drape([-16.6,-64.6,-11.6,-64.6,-11.6,-55.2,-16.6,-55.2],'street','#aaa59c',.04); // cobbles beside the terrace of Faunce
}
// The Stephen Sondheim Amphitheater on Simmons Quad, by Stoss with Consigli, opened in October 2025: rows of pale granite
// with grass between them curve round a stage of granite slabs, open to the lawn on the east. The lines of the seats are
// those of OpenStreetMap; how high they stand and the pattern of the slabs are guesses from photographs of the opening.
const simmons={
  // Flat [x, z, …] lines of the seats' front edges, from the north round the west to the south, lowest row first.
  rows:[
    {k:1,deep:1,line:[151.9,-11.2,148.4,-10.1,142.7,-7.4,137.4,-3.9,134,-.6,132.5,2.8,132.2,4.9,132.3,7.7,133.4,10.4,135.3,12,138,13.1,140.6,13.9,145.1,14.6,154.6,15.1]},
    {k:2,deep:.8,line:[140.2,-7.5,138.4,-6.35,135.6,-4.4,132.5,-1.1,131.3,2.2,130.8,5.6,131,8.2,132,11.2,133.9,13.7,135.6,14.8]},
    {k:3,deep:.25,line:[132.5,-3.2,131.4,-1.7,130.1,1.9,129.8,4.4,129.8,7,129.95,8.4]},
    // The highest row stands only in the south-west, against the walk behind it.
    {k:3.4,deep:0,line:[128.4,5.3,128.55,7.8,129.05,10,129.9,12,130.75,13.7]}],
  middle:[141,3.4],aisle:[134.9,-1.4,128.9,1.75],half:1.15,riser:.34,wide:.5};
// Smooth curves through a line of points, with a point every `step` metres or so.
function curveThrough(line,step=.8){
  const n=line.length/2,at=i=>[line[clamp(i,0,n-1)*2],line[clamp(i,0,n-1)*2+1]],out=[];
  for(let i=0;i<n-1;i++){
    const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],m=max(1,round(hypot(c[0]-b[0],c[1]-b[1])/step));
    for(let j=0;j<m;j++){const t=j/m;out.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}
  }
  out.push(at(n-1));return out;
}
function amphitheater(){
  const {rows,middle:[mx,mz],aisle,half,riser,wide}=simmons,stone=surface(chunkAt(132,4),'roof'),granite='#cdc9c1',edge='#dedbd3',inner=curveThrough(rows[0].line);
  const face=(q,c,k=1)=>{quadTint.set(c).multiplyScalar(k);roofFace(stone,q,quadTint)};
  const [ax,az,bx,bz]=aisle,long=hypot(bx-ax,bz-az),across=(x,z)=>((x-ax)*(bz-az)-(z-az)*(bx-ax))/long;
  // Every row stands a fixed height above the foot of the lowest one, so each is one easy step up from the row before it.
  const feet=inner.map(([x,z])=>{const l=hypot(mx-x,mz-z);return elevation(x+(mx-x)/l*.6,z+(mz-z)/l*.6)});
  const foot=(x,z)=>{let d=Infinity,y=0;inner.forEach(([X,Z],i)=>{const q=hypot(X-x,Z-z);if(q<d){d=q;y=feet[i]}});return y};
  // Turf that stands above the ground, in the season's colour of the ground.
  const turfQuad=q=>{
    const set=surface(chunkAt(q[0][0],q[0][2]),'bank'),n=set.pos.length/3;
    for(const [x,y,z] of q){landCorner(set,x,z);set.pos[set.pos.length-2]=y}
    const [a,b,c]=q,up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0;
    set.index.push(...(up?[n,n+1,n+2,n,n+2,n+3]:[n,n+2,n+1,n,n+3,n+2]));
  };
  for(const {k,deep,line} of rows){
    // The aisle cuts through the rows in the north-west.
    const p=curveThrough(line).flatMap(([x,z],i,all)=>{
      if(!i||x>136)return [[x,z]];const [X,Z]=all[i-1];return [...[-half,half].map(c=>[across(X,Z)-c,across(x,z)-c]).filter(([a,b])=>a*b<0).map(([a,b])=>[lerp(X,x,a/(a-b)),lerp(Z,z,a/(a-b))]),[x,z]];
    }),within=(a,b)=>a[0]<136&&abs(across((a[0]+b[0])/2,(a[1]+b[1])/2))<half;
    const N=p.map((_,i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,-(b[0]-a[0])/l]});
    // Outwards is away from the stage.
    p.forEach(([x,z],i)=>{const [a,b]=N[i];if(a*(x-mx)+b*(z-mz)<0)N[i]=[-a,-b]});
    const top=p.map(([x,z])=>foot(x,z)+k*riser),out=(i,d)=>[p[i][0]+N[i][0]*d,p[i][1]+N[i][1]*d],P=([x,z],y)=>[x,y,z];
    // The grass behind a row ends where a walk begins.
    const lawn=p.map((_,i)=>{let d=wide;while(d<wide+deep+(k>=3?.6:1.1)&&wayGap(...out(i,d+.05))>.1)d+=.05;return d}),back=lawn.map(d=>min(d,wide+deep));
    for(let i=0;i<p.length-1;i++){
      const j=i+1;if(within(p[i],p[j]))continue;
      const q=[out(i,0),out(j,0),out(j,wide),out(i,wide)],a=top[i],b=top[j],low=c=>elevation(...c)-.3;
      face([P(q[0],low(q[0])),P(q[1],low(q[1])),P(q[1],b-.05),P(q[0],a-.05)],granite,i%3?1:.95);
      face([P(out(i,-.03),a-.05),P(out(j,-.03),b-.05),P(out(j,-.03),b),P(out(i,-.03),a)],edge);
      face([P(out(i,-.03),a),P(out(j,-.03),b),P(q[2],b),P(q[3],a)],edge,i%3?1.02:.98);
      face([P(q[2],b-.5),P(q[3],a-.5),P(q[3],a),P(q[2],b)],granite,.95);
      // The ends of a block, seen at the aisle and where a row runs out.
      for(const [e,open] of [[i,!i||within(p[i-1],p[i])],[j,j===p.length-1||within(p[j],p[j+1])]])if(open){const y=e===i?a:b,c=out(e,back[e]),d=out(e,lawn[e]);face([P(c,low(c)),P(d,low(d)),P(d,min(y,elevation(...d))),P(c,y)],granite,.9);face([P(out(e,0),low(out(e,0))),P(c,low(c)),P(c,y),P(out(e,0),y)],granite,.92)}
      // Grass from the back of the seat to the next row, and a bank down to the lawn where there is none.
      const A=out(i,back[i]),B=out(j,back[j]);if(back[i]+back[j]>wide*2+.1)turfQuad([P(q[3],a-.05),P(q[2],b-.05),P(B,b-.05),P(A,a-.05)]);
      const [u,v]=[out(j,lawn[j]),out(i,lawn[i])],banked=lawn[i]+lawn[j]>back[i]+back[j]+.1;if(banked)turfQuad([P(A,a-.05),P(B,b-.05),P(u,min(b-.05,elevation(...u)-.03)),P(v,min(a-.05,elevation(...v)-.03))]);
      const y=(a+b)/2;solidPart([out(i,-.02),out(j,-.02),B,A],y-1,1).step=true;
      const y2=(y+elevation(...v))/2;if(banked&&y2<y-.08)solidPart([A,B,u,v],y2-1,1).step=true;
    }
    for(let i=0;i<p.length;i+=3)kept.push([...out(i,.6),1.5]);
  }
  // Up the aisle go steps of the same stone, each flight with one black rail.
  raiseStair(aisle,-half+.26,half-.26,{colors:['#d3cfc7','#c9c5bd'],cheek:'#cdc9c1',rails:false,middle:-.55,iron:'#26272a'});
  kept.push([136.6,-2.4,2.2],[127.9,2.3,1.6],[138.4,5.6,5],[146,3,4],[113,2.4,6.5],[122,3,3]);
  drape([128.05,.7,129.3,1.1,128.95,2.9,127.75,2.6],'street',slabTone,.04);
  // Beside Lyman Hall: a court of setts with a row of hoops along either side, a walk to the hall's east door, and trees in bark.
  drape([138.2,-35.6,145.6,-35.6,145.6,-31,144.4,-29.6,144.4,-17.8,142.8,-17.8,142.8,-22.3,138.2,-22.3],'street',barkTone,.03);
  for(const [x,z] of [[139,-20.9],[142.1,-20.2]])furnish('hoopline',x,z,PI/2);kept.push([137.6,-24,1.4],[137.6,-19.4,1.4]);
  // Grasses with blue and violet flowers along the back of the rows, and two young trees on the slope above.
  const r=penRandom(2025),beds=surface(chunkAt(140,4),'door');
  for(const [line,n] of [[[143.4,-9.05,151.4,-12.05+.35],15],[[136.6,15.1,141,15.95,153.6,16.05],22]]){
    const l=pathLength(line);for(let i=0;i<n;i++){const [x,z]=alongLine(line,(i+.5)*l/n),X=x+(r()-.5)*.5,Z=z+(r()-.5)*.35;if(wayGap(X,Z)<.12)continue;if(r()<.58)tussock(beds,X,Z,.62+r()*.25,'#8b9d5a',r);else flowers(beds,X,Z,.5,r()<.6?'#6d7fc4':'#9a86c9',r)}
  }
  // Mulch and low plants fill the wedge between the two walks in the north.
  drape([136.2,-13.8,151.6,-13.6,145.6,-12.1,140.6,-10.2,136.2,-8.2],'street','#7b5244',.03);
  for(let i=0;i<34;i++){const x=136.8+r()*12,z=lerp(-13.2,-8.6-(x-136.8)*.33,r());if(wayGap(x,z)>.3)tussock(beds,x,z,.3+r()*.2,['#7d5a48','#7f8f55','#93684e'][i%3],r)}
  drape([160.8,18.9,187.3,17.2,187.1,18.4,160.8,20.2],'street','#7b5244',.034);for(let i=0;i<13;i++){const x=164+i*1.7+r()*.5,z=19.6-(x-160.8)*.063;if(wayGap(x,z)>.12)bush(beds,x,z,.62,.5+r()*.15,'#55703c',r)}
  // Slender young trees along the edges of the lawns, and the old spreading one by Lyman Hall (see felledTree).
  for(const [x,z,size,color] of [[117.4,-5.2,.48,5],[121.4,11.2,.46,2],[163.6,-11.8,.5,2],[169.8,-11.6,.52,5],[175.6,-11.6,.48,1],[155.8,-11.4,.46,2],[162.2,13.4,.48,2],[124,-10.6,1.14,6]]){trees.push({x,z,r:size*4.5});block(x,z,size*.7,size*.7,6*size).trunk=true;forest.push({x,z,size,color,kind:size>1?0:2,turn:r()*TAU,tint:1})}
}
// Trees of the map that the new lawn of 2025 has no more.
const felledTree=(x,z)=>[[50.2,232],[64,236.4],[165.7,-10.3],[183.3,-8.8],[183,11],[154.1,-10.5],[140.1,-10.6],[193.1,-7.1],[161.8,13.6],[124,-10.9]].some(([a,b])=>hypot(a-x,b-z)<.6);
// The stage: slabs of granite, level with the grass around it, and the walk that comes to it along the lowest row.
function layStage(){
  // Five rows across, each a little to one side of the row before it: the outline is that of an aerial photograph of March 2026.
  const at=(u,v)=>[135.2+u*.95+v*.32,2-u*.32+v*.95],slabs=[[0,1.9],[.28,1.5],[.12,2.1],[.42,1.7],[.2,2]].flatMap(([d,m],i)=>[[d,d+m],[d+m,d+3.55]].map(([a,b])=>[at(a,i*1.8),at(b,i*1.8),at(b,i*1.8+1.8),at(a,i*1.8+1.8)]));
  slabs.forEach((q,n)=>drape(q.flat(),'street',['#c9c4ba','#bfbab1','#d2cdc3','#c4beb3'][n%4],.05));
  for(const q of slabs)q.forEach((a,i)=>groundLine(a,q[(i+1)%q.length],.06,'#8d8980',.062));
  drape([135.2,2,136.9,7,135.4,8.4,133.9,7.2,133.5,4.6,134.1,2.9],'street',slabTone,.044);
}
function flagpole(x,z,h){
  const g=group(campus,x,0,z);block(x,z,.5,.5,h);
  cyl(g,stone,0,.15,0,.7,.4);cyl(g,'#e9e6de',0,h/2,0,.085,h,.05,8);ball(g,'#d9ad4e',0,h+.08,0,.13);
  const flag=art(190,100,(c,w,H)=>{
    for(let i=0;i<13;i++){c.fillStyle=i%2?'#fff6e6':'#b3232d';c.fillRect(0,i*H/13,w,H/13+.5)}
    c.fillStyle='#2b3f6c';c.fillRect(0,0,w*.4,H*7/13);c.fillStyle='#fff';
    for(let j=0;j<5;j++)for(let i=0;i<6;i++){c.beginPath();c.arc(8+i*12,7+j*10,1.7,0,TAU);c.fill()}
  });
  plane(g,flag,1.32,h-.85,0,2.5,1.32);
}
function quadDetails(){amphitheater();plantQuadHedges();flagpole(-1.8,71.5,12);raiseArt()}

// Freestanding wayfinding, cafe terraces and banners give the outlying
// courtyards recognizable street-level details, including on foot.
function placard(x,z,a,title,kicker,up=0){
  const g=group(campus,x,0,z,a);
  for(let s of [-1,1])box(g,iron,s*.93,.62+up/2,0,.07,1.24+up,.09);
  box(g,'#4e2a21',0,1.02+up,0,2.16,.91,.13);box(g,'#3a1f18',0,1.49+up,0,2.24,.05,.17);
  const face=sheetFace(480,200,c=>{
    c.scale(480/720,480/720);
    c.fillStyle='#492c22';c.fillRect(0,0,720,300);
    c.fillStyle='#a21d22';c.fillRect(0,0,41,300);
    c.fillStyle='#ffe6ad';c.font='bold 33px Arial';c.fillText('B R O W N',74,67);
    c.fillStyle='#fff7e0';c.font='bold 66px Georgia';c.fillText(title,74,160,610);
    c.font='37px Arial';c.fillText(kicker,74,236,600);
  });
  sheetPlane(g,face,0,1.02+up,.071,2.12,.88);shade(g,0,0,2.8,.9);
  block(x,z,abs(cos(a))*2+.2,abs(sin(a))*2+.2,1.5+up);
}
function modernDoors(x,z,a,name){
  const g=group(campus,x,0,z,a);
  box(g,iron,0,4.21,1,9.6,.41,2.84);
  for(let s of [-1,1]){
    solidTurned(box(g,'#82745e',4.36*s,2,2,.24,4,.26));
    solidTurned(box(g,'#d3cec1',s*1.08,1.8,.59,2.1,3.59,.31));
    box(g,'#365468',s*1.08,1.96,.77,1.87,2.98,.063);
    box(g,white,s*.34,1.58,.88,.065,1.05,.107);
  }
  for(let j=0;j<3;j++)solidTurned(box(g,stone,0,j*.102+.056,1.59-j*.29,8.31,.11,4.23-j*.57));
  markDoor(g,8.31,3.7,.31);
  box(g,'#352721',0,4.86,2.23,9.62,1.43,.27);
  sheetPlane(g,sheetFace(640,96,letter(name,white,'#352721','Georgia,serif',54)),0,4.86,2.38,9.54,1.4);
  return g;
}
// Name boards beside the walks: position, the way they face, title and line below.
function signposts(){
  for(const q of [
    [-32.4,6.2,PI/2,'University Hall','The College Green'],[31.5,-9.2,-PI/2,'Sayles Hall','Department of Music'],[-31.7,-38.5,PI/2,'Manning Hall','Welcome Center'],
    [-121.4,-46.6,PI/2,'John Hay Library','Special Collections'],[118,15,0,'Simmons Quad','Sondheim Amphitheater'],[43.9,-22.2,-PI/2,'Salomon Center','Main Green'],
    [33.6,79,-PI/2,'John Carter Brown','Library'],[504.5,248,0,'Orwig Music','Building'],[154.9,129.2,-PI/2,'Sharpe Refectory','The Ratty'],[99,142,-PI/2,'Wriston Quad','Residence halls'],
    [280.6,346.4,-PI/2,'Josiah’s','Gregorian Quad'],[97,-345.4,0,'Pembroke Campus','Pembroke Green'],[427.4,-418.2,.4,'Ittleson Quad','Brown Athletics'],
    [-424.4,-189,-PI/2,'First Baptist','Meeting House'],[laddX+5.4,laddZ+17,-.18,'Ladd Observatory','Public observing nights']
  ]){placard(...q);kept.push([q[0]+sin(q[2])*1.4,q[1]+cos(q[2])*1.4,2.4])}
}
function cafes(){
  const table=(x,z,c)=>{furnish('parasol',x,z,.4,{dye:c});for(const a of [.5,2.5,4.4])furnish('ironchair',x+sin(a)*1.12,z+cos(a)*1.12,a+PI+.1);kept.push([x,z,1.6])};
  for(const [i,z] of [319.5,326,332.5].entries())table(281.5,z,i%2?maroon:'#e3ae57');
  // By the door of Jo's: planters, bins and bike stands.
  for(const z of [340.5,345.2])furnish('planter',283.55,z,PI/2);furnish('bins',283.45,350.9,-PI/2);for(const z of [312.6,314.2,315.8])furnish('stand',282.6,z,0);
  for(const [i,z] of [-62.4,-59.6,-56.8].entries())furnish(['stand0','stand','stand0'][i],-14.2,z,PI/2);
}
// Lamps with banners along the walks of the Greens, and lamps on the busiest streets.
function campusLamps(){
  const put=(x,z,banner)=>{if(ringFree(x,z,.2)&&!isBlocked(x,z,.7)&&!keptFree(x,z,0)&&!onWay(x,z,.35)&&!lamps.some(l=>hypot(l.x-x,l.z-z)<6))lamp(x,z,banner,0)};
  for(const z of [-46,-34,-7,8,40,56,76]){put(-26.2-(z+50)*.04+2.5,z,1);put(28.2+(z+45)*.0115-2.6,z,-1)}
  for(const z of [-18,0,18,38,56])put(-69.6-(z-9)*.09+(z%4?2.4:-2.4),z,z%4?1:-1);
  for(const x of [66,82,98,112,146,170])put(x,-12.7,x%4?1:-1);
  for(const x of [70,88,104,146,168,184])put(x,x>160?14.6:15.7,x%4?-1:1);
  for(const x of [92,112,132])for(const z of [129.6,145.6])put(x,z,1);
  for(const z of [-404,-392,-380,-368])for(const x of [92.4,109.6])put(x,z,x<100?+(z%24<-9):-(z%24>-9));
  for(const [x,z] of [[446,-438],[442.5,-456],[443,-474],[454,-496],[474,-500],[490,-486],[494,-468],[492,-444],[478,-431],[460,-429]])put(x,z,1);
  for(const z of [312,326,340])put(263.4,z,1);
  streetLamps('Thayer Street',34,(x,z)=>z>-460&&z<130);streetLamps('College Street',40,x=>x<-120&&x>-430);
  streetLamps('Waterman Street',44,x=>x>-330&&x<290);streetLamps('Prospect Street',44,(x,z)=>z>-330&&z<100);
  streetLamps('Angell Street',44,x=>x>-330&&x<290);streetLamps('George Street',44,x=>x<330);streetLamps('Brown Street',44);
}
