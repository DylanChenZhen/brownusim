// x points east, z south. The two historic greens are the heart of the model.
const white='#fff3db', stone='#dcc9af', iron='#252b31', roof='#48434a', red='#a33428', glass='#294052';
const glassMat=persistent(glass,{emissive:'#0d1016'});
const brickTex=brickwork('#8f594a','#ae8372',10,20,.14);
const redTex=brickwork('#875347','#a47a6c',9,18,.14);
const ashlar=brickwork('#c7c0ae','#a79d8a',6,10,.26);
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
  box(g,mat===ashlar?'#c7c0ae':'#89574a',0,h/2+y,0,w,h,d);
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
// `w` and `foot`: how wide the steps are and how far out they end.
function markDoor(gate,w=0,foot=0){
  gate.updateWorldMatrix(true,false);
  const at=V(0,0,0).applyMatrix4(gate.matrixWorld),out=V(0,0,1).transformDirection(gate.matrixWorld),k=gate.matrixWorld.getMaxScaleOnAxis();
  doors.push({x:at.x,z:at.z,dx:out.x,dz:out.z,w:w*k,foot:foot*k});
}
// Where the ground lies lower in front of a hall, its flight of steps goes on down to it.
function doorstep({x,z,dx,dz,w,foot},base){
  if(!foot)return;
  const g=group(campus,x,0,z,atan2(dx,dz)),low=min(elevation(x+dx*foot,z+dz*foot),elevation(x+dx*foot*.4,z+dz*foot*.4)),drop=base-low;g.userData.base=base;
  if(drop>.04)box(g,'#b3a38e',0,-drop/2-.1,foot/2,w-.03,drop+.2,foot-.02);
  for(let i=1,y=-.16;i<40;i++,y-=.16){
    const out=foot+(i-.5)*.36,X=x+dx*out,Z=z+dz*out,ground=elevation(X,Z)-base;
    if(y<ground+.02)break;
    box(g,i%2?'#c8b9a5':'#d5c4ad',0,(y+ground-.2)/2,out,w,y-ground+.2,.37);
    const wall=block(X,Z,abs(dz)*w+abs(dx)*.37,abs(dx)*w+abs(dz)*.37,1);wall.base=base+y-1;
  }
}
function entry(g,z,scale=1,steps=5){
  const gate=group(g,0,0,z);gate.scale.setScalar(scale);
  markDoor(gate,4.7,steps*.4+.7);
  const y=steps*.15;
  for(let i=0;i<steps;i++)solidTurned(box(gate,'#c8b9a5',0,.075+i*.15,(steps-i)*.2+.3,4.7,.15,(steps-i)*.4+.8));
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
  ways.forEach(d=>doorstep(d,base));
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
  site('Salomon Center for Teaching',salomonCenter,[53.7,-31.3]);site('John Carter Brown Library',johnCarterBrown,[51.2,73.1]);
  site('John Hay Library',johnHay,[-142,-35.4]);site('John D. Rockefeller Jr. Library',rockefellerLibrary,[-161.2,38.4]);
  site('Sciences Library',sciencesLibrary);site('Lindemann Performing Arts Center',lindemannCenter,[100.6,-212.3]);
  site('Engineering Research Center',engineeringResearchCenter,[392.05,10.25]);
  site('Sharpe Refectory',sharpeRefectory,[171.5,137.1]);site('Soldiers Memorial Gate',archway,[223.8,-3.45]);
  site('First Baptist Church in America',meetingHouse,[-401.5,-179.7]);site('Ladd Observatory',observatory,[laddX,laddZ]);
  raiseLandmarks();raiseFences();
  groundWalls();
  buildLand();buildShore();layStreets();layWater();
  pavedSpots();sportsField();layQuays();
  markKerbs();campusData.buildings.forEach(raiseBlock);raiseSkyline();
  let known=barriers.length;raiseLines();for(;known<barriers.length;known++)barriers[known].placed=true;
  quadDetails();addBears();groundWalls();
  signposts();hallDoors();bookstore();shopfronts();mural();brownShuttle(228.4,-168,0);athleticCenter();josiahs();cafes();risdGrounds();groundWalls();
  // Trees, lamps and benches of the map, where nothing built stands in their place.
  const each=(k,f)=>{const p=unpack(campusData.points[k]);for(let i=0;i<p.length;i+=2)f(p[i],p[i+1],i/2)};
  const open=(x,z,r)=>!keptFree(x,z,r)&&![...wallsAt(x,z)].some(b=>touching(b,x,z,r)&&(b.placed||b.map));
  // A tree with no room uses up its chances all the same, so that a new door somewhere doesn't change the trees everywhere else.
  const grow=(room,x,z,size,thin)=>{if(room)tree(x,z,size,undefined,thin);else for(let i=thin?3:4;i--;)rnd()};
  each('t',(x,z)=>{const size=rnd(.72,1.02),thin=rnd()<.25;grow(open(x,z,.8),x,z,size,thin)});
  // These trees are guesses from the map's lawns and woods, so they can give way to a view.
  each('y',(x,z)=>{const size=rnd(.5,.85),thin=rnd()<.4;grow(open(x,z,.8)&&!inArrivalView(x,z),x,z,size,thin)});
  each('l',(x,z)=>{if(open(x,z,.3))lamp(x,z)});
  each('b',(x,z)=>{if(open(x,z,.7))mapBench(x,z)});
  groundWalls();campusLamps();groundWalls();streetSigns();
  dressRiver();raiseOutskirts();finishChunks();dressGreens();populate();
  // Set everything down on the ground.
  for(const root of [campus,scenery])for(const g of root.children)g.position.y+=g.userData.base??elevation(g.position.x,g.position.z);
  groundWalls();world.ready=true;
  growForest();
  openModel(passages.find(p=>p.name==='Engineering Research Center'));
  batch(campus);batch(scenery);
  catchGame=makeCatchGame();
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
  const disc=(x,z,r,n=24)=>{const p=[];for(let i=0;i<n;i++)p.push(x+r*sin(-i*TAU/n),z+r*cos(-i*TAU/n));return p};
  drape(disc(amphi.x,amphi.z,4.4),'street','#cdb99c',.05);
  drape([25.3,-81,29.9,-81,29.9,-60,25.3,-60],'walk',null,.05);          // under the Faunce arch
  drape([278.6,316,284.2,316,284.2,342.4,278.6,342.4],'street','#cdb99c',.04); // Jo's terrace
  drape([-23.5,-63.6,-12.4,-63.6,-12.4,-55.4,-23.5,-55.4],'street','#cdb99c',.04);
}
// The Stephen Sondheim Amphitheater: four curved terraces look over the lawn of Simmons Quad.
const amphi={x:144.8,z:3.2,first:11.3,run:1.18,from:1.62,to:3.4};
function amphitheater(){
  const {x,z,first,run,from,to}=amphi,g=group(campus,x,0,z);g.userData.base=0;
  // The terraces follow the slope of the lawn along their foot, so each is one easy step up anywhere.
  const foot=t=>elevation(x+cos(t)*(first-.6),z+sin(t)*(first-.6));
  const ringPart=(r,R,a,b,h,y)=>{
    const s=new T.Shape();s.absarc(0,0,R,-b,-a,false);s.absarc(0,0,r,-a,-b,true);s.closePath();
    const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:28});geo.rotateX(-PI/2);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+y+foot((atan2(p.getZ(i),p.getX(i))+TAU)%TAU));
    geo.computeVertexNormals();return geo;
  };
  for(let i=0;i<4;i++){
    // The upper terraces stop short of the walk.
    const r=first+i*run,R=r+run,a=from+i*.075,b=to,h=.22+i*.34;
    mesh(g,ringPart(r,R,a,b,h+1.4,-1.4),stone,0,0,0);mesh(g,ringPart(r+.09,R,a+.006,b-.006,.13,h),'#967053',0,0,0);
    const n=12;
    for(let j=0;j<n;j++){
      const p=[],u=lerp(a,b,j/n),v=lerp(a,b,(j+1)/n);
      for(const [q,t] of [[r,u],[R,u],[R,v],[r,v]])p.push(x+cos(t)*q,z+sin(t)*q);
      solidPoly(new Float32Array(p),h+.13,foot((u+v)/2));
    }
  }
}
// Marcus Aurelius on horseback, raising an arm over the quad.
function marcusAurelius(){
  const statue=group(campus,103.5,0,2,-PI/2),patina='#567563';
  box(statue,stone,0,1.11,0,2.1,2.22,3.7);box(statue,stone,0,-.2,0,2.5,.7,4.1);
  block(103.5,2,3.7,2.1,4.7);
  ball(statue,patina,0,3.55,0,.61,.66,1.39);
  for(let x of [-.36,.36])for(let z of [-.9,.9])rod(statue,patina,[x,2.2,z],[x,3.5,z*.8],.13,.21);
  rod(statue,patina,[0,3.45,1],[0,4.33,1.36],.45,.29);
  ball(statue,patina,0,4.26,1.62,.24,.27,.5);
  ball(statue,patina,0,4.5,0,.42,.69,.41);ball(statue,patina,0,5.31,0,.24);
  rod(statue,patina,[.24,4.87,0],[.69,4.95,.87],.12);
}
// Caesar Augustus stands before the Ratty.
function caesarAugustus(){
  const g=group(campus,139.4,0,136.4,-PI/2),bronze='#4f6a5a';
  box(g,stone,0,.9,0,1.7,1.8,1.7);box(g,stone,0,1.84,0,1.96,.16,1.96);block(139.4,136.4,1.9,1.9,4.4);
  for(const s of [-1,1])rod(g,bronze,[s*.17,1.92,s*.08],[s*.14,2.9,0],.13,.18);
  cyl(g,bronze,0,3.36,0,.36,1.05,.3,10);ball(g,bronze,0,3.86,0,.44,.26,.3);ball(g,bronze,0,4.35,0,.22,.27,.24);
  rod(g,bronze,[-.38,3.86,0],[-.62,3.4,.34],.11,.13);rod(g,bronze,[.38,3.9,0],[.66,4.02,.2],.11,.13);
  box(g,'#58715f',-.1,2.86,.1,.74,.5,.46).rotation.z=.3;
}
// A bronze tree carries a granite boulder in its bare branches (Giuseppe Penone, “Idee di pietra”).
function stoneTree(){
  const g=group(campus,-24.9,0,22.1,.6),bark='#6a5a48';block(-24.9,22.1,.9,.9,7);
  rod(g,bark,[0,0,0],[.15,3.4,.1],.42,.3,9);
  const fork=[.15,3.3,.1],rand=[[-1.3,6.4,.5],[1.5,6.7,-.2],[.1,7,-1.3],[.4,6.6,1.4]];
  for(const e of rand){
    rod(g,bark,fork,e,.24,.13,7);
    for(let k=0;k<4;k++){
      const a=k*1.7+e[0],m=[e[0]*1.3+cos(a)*1,e[1]+1.7+.4*(k%2),e[2]*1.3+sin(a)*1];rod(g,bark,e,m,.12,.05,6);
      for(const s of [-1,1])rod(g,bark,m,[m[0]+cos(a+s*.7)*.9,m[1]+1.1,m[2]+sin(a+s*.7)*.9],.05,.02,5);
    }
  }
  ball(g,'#9a958b',.15,6.2,.1,1.05,.85,.95,1).rotation.set(.3,.5,.2);
}
// Ten steel figures hold hands in a ring on the Walk (Tom Friedman, “Circle Dance”).
function circleDance(){
  const x=128.6,z=-119,g=group(campus,x,0,z),steel='#c9ced1',r=2.3;
  for(let i=0;i<10;i++){
    const a=i*TAU/10,f=group(g,sin(a)*r,0,cos(a)*r,a),lean=(i%3-1)*.12,reach=.73;
    for(const s of [-1,1]){
      rod(f,steel,[s*.12,0,s*(i%2?.14:-.12)],[s*.1,.84,0],.07,.09,7);
      rod(f,steel,[s*.2,1.42,lean],[s*reach,1.2+(i%2?.24:0),.1],.05,.06,6);
    }
    ball(f,steel,0,1.14,lean*.5,.2,.38,.15);ball(f,steel,0,1.72,lean,.15,.18,.16);
  }
  for(let i=0;i<8;i++)block(x+sin(i*PI/4)*r,z+cos(i*PI/4)*r,1.5,1.5,1.9);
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
function quadDetails(){amphitheater();marcusAurelius();caesarAugustus();stoneTree();circleDance();flagpole(-1.8,71.5,12);slaveryMemorial()}

// Freestanding wayfinding, cafe terraces and banners give the outlying
// courtyards recognizable street-level details, including on foot.
function placard(x,z,a,title,kicker){
  const g=group(campus,x,0,z,a);
  for(let s of [-1,1])box(g,iron,s*1.39,.84,0,.086,1.68,.11);
  box(g,'#4e2a21',0,1.31,0,3.25,1.36,.22);
  const face=sheetFace(480,200,c=>{
    c.scale(480/720,480/720);
    c.fillStyle='#492c22';c.fillRect(0,0,720,300);
    c.fillStyle='#a21d22';c.fillRect(0,0,41,300);
    c.fillStyle='#ffe6ad';c.font='bold 33px Arial';c.fillText('B R O W N',74,67);
    c.fillStyle='#fff7e0';c.font='bold 66px Georgia';c.fillText(title,74,160,610);
    c.font='37px Arial';c.fillText(kicker,74,236,600);
  });
  sheetPlane(g,face,0,1.31,.121,3.21,1.34);shade(g,0,0,4,1.1);
  block(x,z,abs(cos(a))*2.91+.31,abs(sin(a))*2.91+.31,2);
}
function cafeTable(g,x,z,shadeColor){
  let table=group(g,x,0,z);
  shade(table,0,0,3.1,3.1);
  cyl(table,iron,0,.49,0,.084,.98);
  cyl(table,'#81523a',0,.97,0,1.08,.14,1.08,12);
  if(shadeColor){
    cyl(table,stone,0,1.57,0,.045,3.14);
    cyl(table,shadeColor,0,2.84,0,1.86,.59,.13,8);
    cyl(table,white,0,2.55,0,1.88,.058,1.88,8);
    ball(table,stone,0,3.2,0,.1);
  }
  for(let s of [-1,1]){
    box(table,iron,0,.46,s*1.41,.61,.094,.63);
    box(table,iron,0,.88,s*1.7,.61,.82,.08);
    for(let k of [-1,1])box(table,iron,k*.23,.25,s*1.42,.063,.52,.49);
    cyl(table,white,s*.48,1.2,s*.27,.09,.3,.128);
    cyl(table,maroon,s*.48,1.36,s*.27,.141,.039);
  }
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
  markDoor(g,8.31,3.7);
  box(g,'#352721',0,4.86,2.23,9.62,1.43,.27);
  sheetPlane(g,sheetFace(640,96,letter(name,white,'#352721','Georgia,serif',54)),0,4.86,2.38,9.54,1.4);
  return g;
}
// Name boards beside the walks: position, the way they face, title and line below.
function signposts(){
  for(const q of [
    [-32.4,6.2,PI/2,'University Hall','The College Green'],[31.5,-9.2,-PI/2,'Sayles Hall','Department of Music'],[-31.7,-38.5,PI/2,'Manning Hall','Welcome Center'],
    [-121.4,-46.6,PI/2,'John Hay Library','Special Collections'],[118,15,0,'Simmons Quad','Sondheim Amphitheater'],[43.9,-22.2,-PI/2,'Salomon Center','Main Green'],
    [33.6,79,-PI/2,'John Carter Brown','Library'],[157.4,125,-PI/2,'Sharpe Refectory','The Ratty'],[99,142,-PI/2,'Wriston Quad','Residence halls'],
    [280.6,346.4,-PI/2,'Josiah’s','Gregorian Quad'],[97,-345.4,0,'Pembroke Campus','Pembroke Green'],[427.4,-418.2,.4,'Ittleson Quad','Brown Athletics'],
    [-424.4,-189,-PI/2,'First Baptist','Meeting House'],[laddX+5.4,laddZ+17,-.18,'Ladd Observatory','Public observing nights']
  ]){placard(...q);kept.push([q[0]+sin(q[2])*1.4,q[1]+cos(q[2])*1.4,2.4])}
}
// Jo's opens onto the courtyard of the Gregorian Quad.
function josiahs(){
  const f=wallFront(282,343,8,blocksByName.get('Vartan Gregorian Quad A'),0),x=f.x+f.ux*f.t+f.nx*.1,z=f.z+f.uz*f.t,g=group(campus,x,0,z,atan2(f.nx,f.nz));
  g.userData.base=elevation(x+f.nx*3,z);kept.push([x-3,z,4]);
  box(g,'#4a2b26',0,1.75,.05,11.4,3.5,.16);
  for(const s of [-1,1]){
    box(g,glassMat,s*3.4,1.7,.15,4,2.5,.07);for(const k of [-1,0,1])box(g,cream,s*3.4+k*2,1.7,.19,.1,2.6,.1);
    for(const y of [.42,2.4,2.98])box(g,cream,s*3.4,y,.19,4.1,.09,.12);
    box(g,'#365468',s*.62,1.42,.16,1.16,2.7,.08);box(g,white,s*.16,1.35,.24,.06,.7,.08);
  }
  box(g,maroon,0,3.98,1.4,11.8,.75,2.9).rotation.x=.116;
  sheetPlane(g,sheetFace(420,96,letter('J O ’ S',white,maroon,'Georgia,serif',74)),0,3.86,2.98,4.73,.95);
}
function cafes(){
  const table=(x,z,c)=>{cafeTable(campus,x,z,c);block(x,z,2.3,3.3,2.8);kept.push([x,z,1.6])};
  for(const [i,z] of [319.5,326,332.5].entries())table(281.5,z,i%2?maroon:'#e3ae57');
  table(-20.6,-59.4,maroon);table(-15.6,-59.4,'#e3ae57');
}
// Lamps with banners along the walks of the Greens, and lamps on the busiest streets.
function campusLamps(){
  const put=(x,z,banner)=>{if(!isBlocked(x,z,.7)&&!keptFree(x,z,0)&&!onWay(x,z,.35)&&!lamps.some(l=>hypot(l.x-x,l.z-z)<6))lamp(x,z,banner,0)};
  for(const z of [-46,-34,-7,8,40,56,76]){put(-26.2-(z+50)*.04+2.5,z,1);put(28.2+(z+45)*.0115-2.6,z,-1)}
  for(const z of [-18,0,18,38,56])put(-69.6-(z-9)*.09+(z%4?2.4:-2.4),z,z%4?1:-1);
  for(const x of [66,82,98,112,146,170])put(x,-12.7,x%4?1:-1);
  for(const x of [70,88,104,146,168,184])put(x,x>160?14.6:15.7,x%4?-1:1);
  for(const x of [92,112,132])for(const z of [129.6,145.6])put(x,z,1);
  for(const z of [-404,-392,-380,-368])for(const x of [92.4,109.6])put(x,z,x<100?1:-1);
  for(const [x,z] of [[446,-438],[442.5,-456],[443,-474],[454,-496],[474,-500],[490,-486],[494,-468],[492,-444],[478,-431],[460,-429]])put(x,z,1);
  for(const z of [312,326,340])put(263.4,z,1);
  streetLamps('Thayer Street',34,(x,z)=>z>-460&&z<130);streetLamps('College Street',40,x=>x<-120&&x>-430);
  streetLamps('Waterman Street',44,x=>x>-330&&x<290);streetLamps('Prospect Street',44,(x,z)=>z>-330&&z<100);
  streetLamps('Angell Street',44,x=>x>-330&&x<290);streetLamps('George Street',44,x=>x<330);streetLamps('Brown Street',44);
}

// A scaled interpretation of Martin Puryear's 2014 Slavery Memorial, with
// context in the Quiet Green and University Hall entries. No challenge here.
function slaveryMemorial(){
  const x=-70.7,z=-51,g=group(campus,x,0,z,-PI/2);
  const ironwork='#4d4342',cut=form('polishedSteel',()=>new T.MeshBasicMaterial({color:'#e1f4ff'}));
  shade(g,0,0,4.57,4.57);block(x,z,2.72,2.72,2.41);
  ball(g,ironwork,0,-.05,0,1.41,1.34,1.41,3);
  const link=group(g,0,1.31,0,.41);
  const base=ring(link,ironwork,0,0,0,.29,.117,28);
  base.scale.y*=1.62;
  const split=group(link,0,.51,0,PI/2);
  for(let j=0;j<8;j++){
    const t=j*PI/8;
    rod(split,ironwork,[.316*cos(t),-.323*sin(t),0],[.316*cos(t+PI/8),-.323*sin(t+PI/8),0],.107);
  }
  for(let s of [-1,1]){
    const y=s===1?.49:.38;
    cyl(split,ironwork,.316*s,y*.5,0,.108,y);
    cyl(split,cut,.316*s,y+.015,0,.11,.035);
  }
  const plinth=group(g,3.3,0,-.1,-.16);
  box(plinth,'#665e59',0,.65,0,1.99,1.33,.43);
  box(plinth,'#afa699',0,1.325,0,2,.051,.44);
  block(x+.1,z+3.3,.88,2.03,1.36);
  plane(plinth,label('Slavery Memorial','#f3ead2','#574e48',63,712),0,.96,.22,1.76,.32);
  plane(plinth,label('MARTIN  PURYEAR    ·    2014','#e9ded0','#574e48',42,744),0,.628,.22,1.76,.31);
  shade(plinth,0,0,2.74,1.45);
}
