// The Engineering Research Center on Brook Street, KieranTimberlake, 2017, from the architects' photographs and plans.
// Two wings meet in an L round a green that rises 2.8 m from the street. The labs stand on granite columns over the lower
// court, where the doors of 345 Brook Street are, and over the plaza before the Hazeltine Commons. A stair climbs from the
// one to the other along a wall of coloured glass. The building itself is closed: its doors and glass are solid.
// Its frame: u runs east and v south from the inner corner of the L.
const engnAt=axes(391.4,18.3,.99926,-.0386),engnTop=8.3,engnPlaza=-6.2,engnSoffit=-2.6;
// The walk through the court, up the stair and along the plaza, which the map leaves out.
{
  const p=[345.9,21.3,...engnAt(-28,-1.35),...engnAt(-17,-1.4),...engnAt(-13,-1.6),...engnAt(-.8,-1.6),...engnAt(-1.7,-4),...engnAt(-1.7,-31.7)].map(v=>round(v*10));
  campusData.paths.push(['f',20,p.map((v,i)=>i>1?v-p[i-2]:v),0]);
}
// What is open under the upper floors, each a strip like the passages: from (u,v) along u or v, with half its width.
const engnRoom=(name,[u,v,U,V],half,top)=>{
  const [x,z]=engnAt(u,v),[X,Z]=engnAt(U,V),l=hypot(X-x,Z-z),ux=(X-x)/l,uz=(Z-z)/l;
  return {name,l,half,clear:top,along:(a,b)=>(a-x)*ux+(b-z)*uz,across:(a,b)=>(b-z)*ux-(a-x)*uz,ux,uz};
};
const engnRooms=[
  engnRoom('court',[-27.2,1.75,-16,1.75],2.15,-3.3),engnRoom('plaza',[1.4,-37,1.4,0],1.8,engnSoffit)];
const inEngn=(x,z)=>x>364&&x<405&&z>-19&&z<23&&engnRooms.some(r=>{const u=r.along(x,z);return u>0&&u<r.l&&abs(r.across(x,z))<r.half});
const nearEngn=(b,pad=0)=>b.r>364-pad&&b.l<405+pad&&b.s>-19-pad&&b.n<23+pad;
// Things that glow after dark in their own colours: the panels of coloured glass.
const engnGlow=persistent('#ffffff',{vertexColors:true,side:T.DoubleSide,emissive:'#ffffff',emissiveIntensity:0});wallNight.push(engnGlow);
engnGlow.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor.rgb*.8;')};

function engineeringResearchCenter(){
  const name='Engineering Research Center',p=unpack(campusData.buildings.find(b=>b[3]===name)[2]),base=-9.2;
  const wall=solidPoly(p,engnTop-base,base);
  Object.assign(wall,{name,map:true,surveyed:true,rooms:engnRooms});addWall(wall);footprints.push(wall);blocksByName.set(name,wall);sites[name]={dx:0,dz:0};
}
// Drawn after the terraces, so that its floors and stairs meet the ground as it is.
function dressEngineering(){
  const wall=blocksByName.get('Engineering Research Center'),q=pairsOf(wall.poly),[mx,mz]=engnAt(0,0),set=hallSurface(mx,mz),trims=surface(chunkAt(mx,mz),'roof'),glow={pos:[],col:[]};
  const concrete='#d0cbc0',precast='#c9c1b5',metal='#8d857c',dark='#5d5f60',frit='#dfe6e6',mullion='#9fb0b8',granite='#cbc9c3',iron='#33363a';
  const P=(u,v,y)=>{const [x,z]=engnAt(u,v);return [x,y,z]},box=(u,U,v,V,y,Y,c,into=trims)=>prism(into,oblong(engnAt,u,U,v,V),y,Y,c);
  const flat=(u,U,v,V,y,c,into=trims)=>flatFace(into,oblong(engnAt,u,U,v,V),y,c),solid=(u,U,v,V,y,Y)=>solidPart(oblong(engnAt,u,U,v,V),y,Y-y);
  const glass=(a,b,low,high,bay,o={})=>hallWall(set,a,b,low,high,mullion,0,{kind:'plate',trim:mullion,bay,floor:high-low,w:bay,h:high-low,sill:0,tone:4,...o},low);

  // ---------- The upper floors: tall panes between fins of precast concrete, white bands at the floors, dark mesh above and below
  q.forEach((a,i)=>{
    const b=q[(i+1)%q.length],f=faceOf(a,b),panel=(u,U,low,high,c,o)=>wallPanel(trims,f.at(u),f.at(U),low,high,c,o);
    const low=i===6?engnSoffit:-3.3,n=max(1,round(f.l/2.95)),w=f.l/n;
    if(i>6&&i<11){
      hallWall(set,a,b,-7.4,engnTop,metal,wallKinds.panel,{kind:'ribbon',trim:mullion,bay:3,floor:4.8,w:3,h:2.6,sill:1.3,tone:4},-7.4);
    }else if(i===4){
      // A strip of silver metal, woven like a basket.
      hallWall(set,a,b,low,engnTop,'#a9adad',0,null);
      for(let k=0;k<6;k++)for(let j=0;j<18;j++){const u=k*f.l/6,y=low+j*.64;panel(u+.02,u+f.l/6-.02,y+.02,y+.62,['#c9cccb','#8e9494','#dfe1df','#a4aaaa'][(k+j)%2*2+(k*3+j*5)%7%2],(k+j)%2?.1:.04)}
    }else{
      hallWall(set,a,b,low,-2.15,dark,wallKinds.panel,null);glass(a,b,-2.15,1.65,w/2);
      hallWall(set,a,b,1.65,2.55,frit,0,null);glass(a,b,2.55,6.35,w/2);
      hallWall(set,a,b,6.35,engnTop,dark,wallKinds.panel,null);
      const deep=i===2?.8:i===6?.55:.36;
      for(let k=0;k<=n;k++){
        const u=clamp(k*w,.17,f.l-.17),o=oblong(f.at,u-.16,u+.16,0,deep),y=low+.35;prism(trims,o,y,engnTop+.35,precast);
        // Each fin curves back to the wall at its foot.
        const F=(s,v,h)=>{const [x,z]=f.at(u+s*.16,v);return [x,h,z]};
        skyTint.set(precast).multiplyScalar(.86);roofFace(trims,[F(-1,deep,y),F(1,deep,y),F(1,deep*.55,y-.42),F(-1,deep*.55,y-.42)],skyTint);roofFace(trims,[F(-1,deep*.55,y-.42),F(1,deep*.55,y-.42),F(1,0,y-.55),F(-1,0,y-.55)],skyTint);
        for(const s of [-1,1])roofFace(trims,[F(s,0,y-.55),F(s,deep*.55,y-.42),F(s,deep,y),F(s,0,y)],skyTint);
      }
    }
    panel(0,f.l,engnTop-.16,engnTop+.06,'#d9d6ce',.1);
  });
  capRoof(set,q,engnTop,'#b3b2ab');
  // The screened plant on the roof, and its two flues.
  for(const [u,U,v,V,h] of [[3.4,19.6,-34,6.6,3.3],[-14.1,3.4,7.5,15.8,2.7],[22.5,29.2,-3.7,8.3,2.3]]){
    const o=oblong(engnAt,u,U,v,V);eachEdge(o,(a,b)=>hallWall(set,a,b,engnTop,engnTop+h,'#cbc7be',wallKinds.panel,null));capRoof(set,o,engnTop+h,'#a9a8a2');solidPart(o,engnTop,h).underside=.01;
  }
  for(const v of [-30.6,-27.4])lathe(trims,...engnAt(12,v),[[1.15,engnTop+3.2],[1.15,engnTop+6.4],[1.32,engnTop+6.4],[1.32,engnTop+6.9],[.9,engnTop+6.9]],10,['#eceae3','#dcdad2']);

  // ---------- Under them: soffits, and columns of granite
  flat(-26.4,-16,0,3.9,-3.3,'#a9a59c');flat(-16,0,0,.65,-3.3,'#a9a59c');flat(0,3.2,-36.2,0,engnSoffit,'#d8c7a6');
  for(const [u,v] of [...[-26,-19.4,-12.9,-6.6].map(u=>[u,.02]),...[-35.7,-28.6,-21.3,-14.2,-7.1,0].map(v=>[.36,v])]){
    const y=elevation(...engnAt(u,v))-.4,top=u<0?-3.3:engnSoffit;box(u-.34,u+.34,v-.34,v+.34,y,top,granite);solid(u-.34,u+.34,v-.34,v+.34,y,top);
  }
  // The lower walls of the wing on the south side and round its end on Brook Street.
  for(const k of [1,2,3])hallWall(set,q[k],q[k+1],-9.6,-3.3,'#b9b2a6',wallKinds.panel,{kind:'curtain',trim:mullion,bay:2.95,floor:6.3,w:2.3,h:3.6,sill:1.9,tone:4},-9.2);
  hallWall(set,q[0],q[1],-9.6,-3.3,'#b9b2a6',wallKinds.panel,null);hallWall(set,q[11],q[0],-7.6,-3.3,'#b9b2a6',wallKinds.panel,{kind:'curtain',trim:mullion,bay:2.9,floor:4.3,w:2.9,h:3.4,sill:.5,tone:4},-7);

  // ---------- The lower court: taupe metal over a granite base, the clean room behind amber glass, and the doors
  const court=[engnAt(-26.4,3.9),engnAt(-16,3.9)],G=-9,deep=faceOf(...court);
  hallWall(set,...court,G-.4,-3.3,metal,wallKinds.panel,null);wallPanel(trims,...court,G-.4,G+.5,granite,.12);
  glowPanel(deep.at(3.4),deep.at(7.4),G+.62,G+3.1,'#f0952a',.06);for(const u of [3.3,7.4])wallPanel(trims,deep.at(u),deep.at(u+.1),G+.5,G+3.2,iron,.1);for(const y of [G+.5,G+3.1])wallPanel(trims,deep.at(3.3),deep.at(7.5),y,y+.12,iron,.1);
  for(const u of [4.7,6.1])wallPanel(trims,deep.at(u),deep.at(u+.06),G+.62,G+3.1,'#8a4a14',.09);
  const side=[engnAt(-16,3.9),engnAt(-16,.65)];hallWall(set,...side,G-.4,-3.3,iron,0,null);doorway(faceOf(...side),1.62,G,2.3,'345');
  // Behind the stair the hall glows through panels of coloured glass, after Spencer Finch.
  const hues=['#e8872e','#f0b63c','#7f9f4e','#dc8f94','#8f84a8','#f3cf62','#c8642f','#a9b86a','#bfb6c9'],lit=faceOf(engnAt(-16,.65),engnAt(3.2,.65)),m=22,w=lit.l/m;
  hallWall(set,engnAt(-16,.65),engnAt(3.2,.65),G-.4,-3.3,iron,0,null);
  for(let k=0;k<m;k++){
    const u=k*w,foot=max(elevation(...lit.at(u,.2)),elevation(...lit.at(u+w,.2)))+.12;
    for(let y=-3.42,j=0;y>foot+.2;y-=1.7,j++)glowPanel(lit.at(u+.05),lit.at(u+w-.05),max(foot,y-1.62),y,hues[(k*5+j*3+k*j%4)%hues.length],.04);
  }
  function glowPanel(a,b,low,high,color,out){wallPanel(glow,a,b,low,high,color,out)}
  // Two leaves of glass in a dark frame, with the name over them.
  function doorway(f,u,y,wide,text,high=2.35){
    const on=(a,b,l,h,c,o)=>wallPanel(trims,f.at(u+a),f.at(u+b),y+l,y+h,c,o);
    on(-wide/2-.12,wide/2+.12,-.1,high+.12,iron,.05);for(const s of [-1,1]){on(min(s*.05,s*wide/2),max(s*.05,s*wide/2),.12,high,'#8fb4bd',.08);on(s*.18-.03,s*.18+.03,.8,1.5,'#e8e3d6',.12)}
    if(text)wallLetters(f.at,u,y+high+.42,text,max(1,text.length*.2),.38,'#f6f2e6',iron,.1,'Arial,sans-serif');
  }
  doorway(faceOf(q[1],q[2]),25.5,elevation(...engnAt(-5,20.6)),2.6,'ENGINEERING RESEARCH CENTER');
  doorway(faceOf(q[11],q[0]),9,-6,2.4);
  // The walks to either side of the wing's end lead to doors.
  box(-26.62,-26.2,3.85,4.3,G-.4,-3.3,granite);
  {const [x,z]=[361.8,39.2],f=faceOf(q[1],q[2]);doorway(f,hypot(x-q[1][0],z-q[1][1]),elevation(x,z),2.4)}
  {const [x,z]=[361.7,23.6],f=faceOf(q[3],q[4]);doorway(f,hypot(x-q[3][0],z-q[3][1]),elevation(x,z),2.4)}

  // ---------- The Commons behind its glass, with its doors closed
  flat(0,3.2,-36.2,.6,engnPlaza+.035,'#b7b0a4');
  glass(engnAt(3.2,-.3),engnAt(3.2,-36.2),engnPlaza-.3,engnSoffit,1.5);wallPanel(trims,engnAt(3.2,.65),engnAt(3.2,-.3),engnPlaza-.2,engnSoffit,metal,0);
  const doors=[-27.6,-23.2],front=faceOf(engnAt(3.2,0),engnAt(3.2,-36.2));
  for(const u of [24.3,26.5])doorway(front,u,engnPlaza+.02,1.9,null,2.6);
  box(3.05,3.35,doors[0]-.12,doors[1]+.12,engnPlaza+2.75,engnPlaza+3.02,iron);for(const v of [...doors,-25.4])box(3.05,3.35,v-.12,v+.12,engnPlaza-.3,engnPlaza+2.75,iron);
  wallLetters(front.at,25.4,engnPlaza+2.885,'ENGINEERING RESEARCH CENTER',4.4,.27,'#f6f2e6',iron,.17,'Arial,sans-serif');
  wallLetters(front.at,17.2,engnSoffit-.32,'HAZELTINE COMMONS',4.2,.4,'#f6f2e6',iron,.04,'Arial,sans-serif');

  // ---------- The stair from the court up to the plaza
  raiseStair([...engnAt(-12.4,-1.6),...engnAt(-1.4,-1.6)],-1.15,1.15,{colors:['#9d9a95','#94918c'],cheek:granite});

  // ---------- The ground about it
  const ground=(u,U,v,V,c)=>drape(oblong(engnAt,u,U,v,V).flat(),'street',c,.036);
  ground(-42.6,-12.5,-1.2,3.9,'#8f8b86');ground(-3.1,0,-36,-.2,'#b9b3a8');ground(-23,-19,-4.3,-2.7,'#5f7a42');ground(-15,-3.2,-4.7,-3,'#5f7a42');
  const r=penRandom(345);for(const [u,U,v,V,n] of [[-22.6,-19.4,-3.9,-3.1,6],[-14.6,-3.6,-4.4,-3.3,18]])for(let i=0;i<n;i++)bush(trims,...engnAt(lerp(u,U,(i+.5)/n),lerp(v,V,r())),.7+r()*.3,.5+r()*.3,['#54703a','#617d43','#6d7f45'][floor(r()*3)],r);
  // Low walls of concrete along the pavement of Brook Street and up beside the beds.
  for(const [a,b,h] of [[[347.75,16.6],[347.5,-9.4],.5],[engnAt(-23.2,-4.45),engnAt(-19,-4.45),.4],[engnAt(-15,-4.85),engnAt(-3.2,-4.85),.4]])engnWall(a,b,h);
  function engnWall(a,b,h){const {l,at}=faceOf(a,b),n=Math.ceil(l/5);for(let i=0;i<n;i++){const o=oblong(at,l*i/n,l*(i+1)/n,-.16,.16),g=o.map(c=>elevation(...c));skyTint.set(concrete);
    const top=o.map(([x,z],k)=>[x,g[k]+h,z]),foot=o.map(([x,z],k)=>[x,g[k]-.3,z]);roofFace(trims,top,skyTint);skyTint.multiplyScalar(.88);for(let k=0;k<4;k++){const j=(k+1)%4;roofFace(trims,[foot[k],foot[j],top[j],top[k]],skyTint)}solidPart(o,min(...g)-.3,max(...g)-min(...g)+h+.3)}}
  for(let v=-34;v<0;v+=5)kept.push([...engnAt(-1,v),3.4]);for(let u=-40;u<-1;u+=4)kept.push([...engnAt(u,.6),u<-13?2.6:2]);

  // The lawn is open to the street: only two slim birches stand before the Commons.
  kept.push([381.6,13.3,1],[385.4,1.1,1],[354.4,-1.7,1],[351.6,24.3,1]);
  for(const [u,v,size] of [[-6.2,-23.6,.5],[-6.8,-9.4,.47]]){const [x,z]=engnAt(u,v);trees.push({x,z,r:size*4});block(x,z,size*.62,size*.62,6*size).trunk=true;forest.push({x,z,size,color:5,kind:2,turn:r()*TAU,tint:1})}

  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(glow.pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(glow.col,3));geo.computeVertexNormals();
  const panels=mesh(group(campus),geo,engnGlow,0,0,0);panels.castShadow=false;panels.parent.userData.base=0;
}
