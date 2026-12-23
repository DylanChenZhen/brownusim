// The Providence River. The map gives its true course (ground.js cuts it out and builds the quays); dressRiver() adds
// railings, lamps, benches and the WaterFire braziers. The boat ride has a stage set of its own (riverWorld): a
// straight stretch of river far outside the map that exists only during a ride.
const riverX=-3000,shore=riverX+22,westBank=riverX-22;
let riverWorld,riverSurface,stageGlow,rideFires,realFires,riding=false;
const riverLamp=new T.MeshBasicMaterial({color:'#ffd283'});
// Keep one light in the exterior scene so entering and leaving either
// WaterFire view doesn't change Three's shader variants for the whole city.
const launchLight=new T.PointLight('#ffb76c',0,8,1.7);
scene.add(launchLight);
const riverBronze='#433936',quayStone='#aa9285',quayTop='#d1b9a1';


// Narrow, evenly spaced windows are baked into each façade. Lighted floors
// occupy one shared texture rather than hundreds of individual window meshes.
function officeMat(style){
  return form('providence.floors.'+style,()=>{
    const map=texture(256,256,(c,w,h)=>{
      c.fillStyle=['#9b978d','#7f5c49','#747782','#a3a49b'][style];c.fillRect(0,0,w,h);
      for(let row=0;row<8;row++)for(let col=0;col<8;col++){
        const x=col*32,y=row*32;
        c.fillStyle='#373844';c.fillRect(x+4,y+4,24,22);
        c.fillStyle=(row*17+col*11+style*4)%13<4?'#ffcf84':'#638192';c.fillRect(x+6,y+7,20,17);
        c.fillStyle='#fcdfba';c.fillRect(x+3,y+26,26,2);
      }
    },true);
    const mat=persistent('#e7e4e0',{map,emissiveMap:map,emissive:'#cf9b70',emissiveIntensity:0});
    return mat;
  })
}
function providenceTower(g,x,z,w,h,d,style=0){
  const shell=group(g,x,0,z);
  const cladding=['#aba79b','#9f6f56','#7a8493','#d6d0be'][style];
  box(shell,cladding,0,h/2,0,w,h,d);
  for(let j=0;j<4;j++){
    const side=group(shell,0,0,0,j*PI/2),width=j%2?d:w,depth=j%2?w:d;
    patterned(side,officeMat(style),0,h*.5,depth/2+.061,width-.87,h-2.1,24,false);
    for(let k of [-1,1])box(side,cladding,(width*.5-.27)*k,h*.5,depth/2+.13,.61,h,.36);
  }
  box(shell,cladding,0,h,0,w+.84,1.04,d+.86);
  box(shell,'#767985',0,h+1.3,0,w*.48,2.74,d*.66);
  return shell;
}
function skyline(g){
  // A stepped Art Deco crown and a beacon on the downtown horizon.
  const tower=providenceTower(g,riverX-53,-5,27,38,31,0);
  for(let tier=0;tier<5;tier++){
    const w=23-3.85*tier,h=tier===0?25:5.2,y=tier===0?38:63+(tier-1)*5.2;
    const cap=group(tower,0,y,0);
    box(cap,'#ad9c85',0,h/2,0,w,h,w);
    for(let side=0;side<4;side++){
      const f=group(cap,0,0,0,side*PI/2);
      patterned(f,officeMat(0),0,h/2,w*.5+.05,w-.4,h-.6,19,false);
      for(let i=-3;i<=3;i++)box(f,'#dbccb4',i*w/7,h/2,w*.5+.16,.71,h,.38);
    }
    box(cap,'#ddc6a2',0,h,0,w+.4,.62,w+.4);
  }
  cyl(tower,'#555866',0,86,0,1.13,5.54,.33,8);ball(tower,riverLamp,0,89,0,.62);
  for(let i=-8;i<=8;i++){
    const z=i*26,base=16+((i+8)*11)%12;
    providenceTower(g,riverX-38,z,18,base,24,(i+9)%4);
    if(abs(i)>1)providenceTower(g,riverX-66,z-7,20,base*1.78,21,(i+10)%4);
  }
  for(let i of [-5,-3,1,4,6]){
    const x=riverX-54,z=24*i+12,h=24+(i+5)*1.3;
    const top=providenceTower(g,x,z,14,h,14,1);
    hip(top,15,15,h,.36*h,.03,'#46655e');
    cyl(top,'#ecbe67',0,h*1.37,0,.15,3);
  }
}
function riverBridge(g,z){
  const deck=group(g,riverX,0,z);
  const archStone='#817067';
  for(let side of [-1,1]){
    const x=side*11.34;
    // Shallow arches leave the river level visible between the piers.
    const span=group(deck,x,.09,0);
    span.scale.y=.306;
    arch(span,archStone,0,0,-3.08,10.36,1.04,6.16);
    for(let k of [-1,1])arch(span,quayTop,0,0,k*3.21,10.36,.55,.15);
    box(deck,archStone,side*22.34,.95,0,1.96,4.84,6.18);
    for(let i=0;i<8;i++){
      const u=(i+.5)/8,h=3.44-3.25*sqrt(1-u*u);
      for(let j of [-1,1])box(deck,archStone,x+j*u*10.61,3.43-h/2,0,1.34,h,6.15);
    }
    for(let i=0;i<=16;i++)box(deck,iron,i*2.75-22,4.41,side*3,.112,1.32,.12);
    box(deck,iron,0,5.04,side*3,45.22,.14,.14);
    for(let x of [-21,-8,8,21]){
      cyl(deck,iron,x,5.52,side*3,.1,3.88);
      cyl(deck,riverLamp,x,7.62,side*3,.32,.74,.47);
      cyl(deck,iron,x,8.14,side*3,.59,.35,.07);
    }
  }
  box(deck,archStone,0,.98,0,2.22,5.23,7.13);
  box(deck,quayTop,0,3.54,0,46,.52,6.95);
}
// The campus side of the stage set: a promenade, trees, brick buildings and the hill rising behind them.
function stageBank(g){
  box(g,'#685748',shore+100,-1.32,0,200,2.61,740);
  plane(g,'#cbb79a',shore+4.6,.012,0,6.5,620,true);plane(g,'#8fa455',shore+12.4,.01,0,9,620,true);
  const old=lamps.length,spots=[],lights=[];
  for(let i=-12;i<=12;i++){
    const z=i*17;
    lamp(shore+6.2,z,0,PI/2,g);lights.push({x:shore+6.2,y:lampLight,z,size:4});
    if(i%3===0){box(g,'#874930',shore+7.4,.5,z+4,.62,.1,3);box(g,'#884627',shore+7.8,.9,z+4,.1,.55,3)}
    if(i%2)student(g,shore+3.3+(i&2)*.4,z+2,west+sin(z)*.4);
    spots.push([shore+11.5,z+8.5,rnd(.62,.82)]);if(i%2)spots.push([westBank-12,z,rnd(.6,.75)]);
  }
  // These lamps shine only here: keep them out of the list for the campus halos.
  lamps.length=old;
  for(const z of [24,26,31,-4,-8,39,-17,-21])student(g,shore+2.2,z,west+sin(z)*.43,z%3===0?0:1);
  for(let i=-9;i<=9;i++)for(let row=0;row<3;row++){
    const h=9+(i*i*7+row*5)%8;
    if((i+row*2)%5!==2)providenceTower(g,shore+29+row*27,i*25+row*9,17,h,19,(i*i+row)%4===1?0:1).position.y=row*6.5;
  }
  for(let row=1;row<3;row++)box(g,'#6f7c46',shore+90+row*27,row*3.2-1.3,0,180,row*6.4,660);
  // Close the view beyond the last bridge, with open sky behind its sign.
  for(let i=-4;i<=5;i++)if(i<-1||i>1)providenceTower(g,riverX+i*21+4,-262-(i&1)*14,17,15+(i*i*5)%23,18,(i+8)%4);
  const [wood,crown]=treeKinds[2],stand=[wood,crown].map(m=>new T.InstancedMesh(m.geometry,m.material,spots.length)),tint=new T.Color();
  spots.forEach(([x,z,size],i)=>{
    treeSpot.makeRotationY(i*2.4).scale(slopeV.setScalar(size)).setPosition(x,-.05,z);
    for(const m of stand)m.setMatrixAt(i,treeSpot);
    stand[1].setColorAt(i,tint.set(leafColors.Fall[i*3%7]));
  });
  return {stand,lights};
}
function buildRiverStage(){
  // The set draws its own random numbers and leaves the game's sequence alone.
  const kept=seed,g=riverWorld=group(scene),city=group(scene);
  try{
    seed=1994;skyline(city);
    box(g,'#685748',westBank-100,-1.32,0,200,2.61,740);
    const {stand,lights}=stageBank(g);
    for(let x of [shore+1,westBank-1]){
      box(g,quayStone,x,-1.76,0,1.96,3.51,620);
      box(g,quayTop,x,.15,0,2.06,.32,620);
    }
    for(let z of [-127,144])riverBridge(city,z);
    for(let i=-12;i<=12;i++)for(const x of [shore+.29,westBank-.29]){
      const z=i*17;
      for(let j=0;j<4;j++)box(g,iron,x,.71,z+j*4.25,.1,1.28,.095);
      box(g,iron,x,1.31,z+8.5,.121,.12,17.04);
      box(g,iron,x,.74,z+8.5,.077,.071,17.04);
    }
    for(let s of [-1,1])box(g,'#89835c',riverX,-1.65,s*305,46,3.26,140);
    batch(city,300);batch(g,300);g.add(city,...stand);
    stageGlow=glowSet(g,lights,{map:textureForGlow(),color:'#ffcf87',opacity:.6});
    riverSurface=makeRiverSurface();
    const spots=[];
    for(let i=-6;i<=6;i++)spots.push({x:riverX,z:i*17});
    rideFires=fireBowls(g,spots,-1.43);
  }finally{seed=kept}
  g.traverse(m=>m.castShadow=false);
  g.position.y=riverLevel;
}

// Analytic ribbons of light follow the eye across the water. Computing the
// ripples in one transparent-free pass avoids a second render of the city.
function makeRiverSurface(){
  const m=form('rideWater',()=>new T.ShaderMaterial({
    uniforms:{clock:{value:0},dark:{value:0},torch:{value:0},focus:{value:999}},
    vertexShader:`
      varying vec3 pt;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        pt=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 pt;
      uniform float clock, dark, torch, focus;
      float sq(float x){return x*x;}
      void main(){
        vec2 r=pt.xz-vec2(${riverX}.,0.);
        vec2 v=normalize(cameraPosition.xz-pt.xz+vec2(.0002));
        float t=clock;
        float wave=sin(r.y*5.3+r.x*1.5-t*1.78+sin(r.x*1.16+t));
        float small=sin(r.x*7.9+r.y*8.2+t*2.09+sin(r.y*2.4+t*2.2));
        float wide=sin(r.y*1.52-t+r.x*.83+sin(t*.93+r.x*.9));
        float ripple=wave*.5+small*.27+wide*.3;
        float gleam=smoothstep(.4,1.15,ripple);
        vec3 color=mix(vec3(.04,.24,.34),vec3(.009,.019,.063),dark);
        color+=vec3(.064,.17,.21)*(gleam+.21*wide)*(1.-.71*dark);
        color+=vec3(.053,.056,.099)*smoothstep(10.,21.,abs(r.x))*(.4+gleam);
        // Reflection of the nearest windows along the opposite quay.
        float windowX=r.y+2.1*ripple+v.y*9.;
        float stripe=pow(max(.0,cos(windowX*1.2)),6.)*max(0.,cos(windowX*.22));
        color+=mix(vec3(.18,.17,.12),vec3(.88,.5,.17),dark)*stripe*gleam*smoothstep(9.,21.,abs(r.x));
        // The fire bowls are arranged every 17 units along the centerline.
        if(torch>.001&&abs(r.y)<119.){
          float z=17.*floor((r.y-3.*v.y)/17.+.5);
          for(int i=-1;i<=1;++i){
            float pos=clamp(z+17.*float(i),-102.,102.);
            vec2 diff=r-vec2(0.,pos);
            float depth=dot(diff,v);
            float edge=dot(diff,vec2(-v.y,v.x))+.7*ripple;
            float strip=1./(1.+sq(edge/(.7+.067*abs(depth))));
            float intensity=strip*(.3+2.7*gleam)*max(0.,1.-abs(depth)/13.)*smoothstep(-1.7,.7,depth);
            float halo=.78/(1.+.44*dot(diff,diff));
            float light=1.+2.2*max(0.,1.-abs(pos-focus)*.1);
            color+=torch*light*(halo+intensity)*vec3(1.,.245,.022);
          }
        }
        gl_FragColor=vec4(max(color,vec3(.002)),.56);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  const water=plane(riverWorld,m,riverX,-1.48,0,44.2,480,true);
  water.receiveShadow=false;
  return m.uniforms;
}
// Iron bowls of burning logs on the water, with their light. `y` is the height of the water inside `parent`.
function fireBowls(parent,spots,y,flames=9){
  const g=group(parent),braziers=group(g),lit=group(g);
  for(const s of spots){
    const h=group(braziers,s.x,y,s.z);s.y=y+1.81;s.size=8.7;
    cyl(h,iron,0,.076,0,1.18,.26,1.2,12);
    cyl(h,'#552624',0,.41,0,.68,.43,1.05,12);
    for(let j=0;j<7;j++){
      const log=group(h,0,.69,0,j*PI/7);
      cyl(log,'#633027',0,0,0,.15,2.05,.19,7).rotation.z=PI/2-.26;
      rod(log,iron,[.78,.34,0],[1.13,.85,0],.061);
    }
  }
  const glow=glowSet(lit,spots,{map:drawnGlow(.13,.4),color:'#ff8727',opacity:.81});
  batch(braziers,4000);
  const cone=form('riverFlame',()=>{
    const geo=new T.ConeGeometry(1,1,7,5),pos=geo.attributes.position,shades=[];
    const tints=['#fffbd0','#ffe879','#ffcd2b','#ff9918','#ff6615','#fb491e'].map(x=>new T.Color(x));
    for(let i=0;i<pos.count;i++){
      const q=pos.getY(i)+.5;
      pos.setX(i,pos.getX(i)+.34*q*q);
      shades.push(...tints[round(q*5)].toArray());
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));return geo;
  });
  const fire=new T.InstancedMesh(cone,form('riverEmber',()=>new T.MeshBasicMaterial({vertexColors:true})),spots.length*flames);
  fire.frustumCulled=false;fire.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const colors=['#fff4e4','#fff3eb','#fffefb'].map(c=>new T.Color(c));
  for(let i=0;i<fire.count;i++)fire.setColorAt(i,colors[floor(i%flames/3)]);
  lit.add(fire);g.traverse(m=>m.castShadow=false);
  // Flicker. `torch` is how high the fires burn, `bright` the row that Bruno just lit; without `near` only the glow
  // is drawn.
  const tick=(t,torch,bright,near=true)=>{
    lit.visible=torch>.03;fire.visible=near;
    if(!lit.visible)return;
    spots.forEach((hearth,i)=>{
      const size=(hearth.z===bright?1.47:1)*(.94+.066*sin(i*3.4+t*4.8))*torch;
      hearth.size=(9.2+.51*sin(i+t*6))*size;
      if(near)for(let j=0;j<flames;j++){
        const f=floor(j/3),a=i*2.71+j*TAU/3,k=t*(5.24+j*.32)+i+j*4;
        const h=(2.52-f*.58)*(.86+.23*sin(k)+.12*sin(2.3*k))*size,r=(.47-f*.145)*size;
        fireShape.scale.set((.67-f*.123)*size,h,(.67-f*.123)*size);
        fireShape.rotation.set(.17*sin(k),k*.27,.19*cos(k));
        fireShape.position.set(hearth.x+r*sin(a),y+.65+h*.5,hearth.z+r*cos(a));
        fireShape.updateMatrix();
        fire.setMatrixAt(i*flames+j,fireShape.matrix);
      }
    });
    if(near)fire.instanceMatrix.needsUpdate=true;
    glow.userData.face();
  };
  return {g,braziers,tick,spots};
}
const fireShape=new T.Object3D();
// Light on the real water: ripples, the sky towards the horizon and the reflections of the six nearest fires.
const riverWater=new T.ShaderMaterial({
  fog:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:{value:0},dark:{value:0},torch:{value:0},
    sky:{value:new T.Color()},fires:{value:Array.from({length:6},()=>new T.Vector2(1e5,0))}},
  vertexShader:`
    #include <fog_pars_vertex>
    varying vec3 pt;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);pt=p.xyz;
      vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader:`
    #include <common>
    #include <fog_pars_fragment>
    varying vec3 pt;
    uniform float clock,dark,torch;
    uniform vec3 sky;
    uniform vec2 fires[6];
    void main(){
      vec2 r=pt.xz;
      vec3 eye=cameraPosition-pt;
      vec2 v=normalize(eye.xz+vec2(.0002));
      float t=clock,far=length(eye),calm=1./(1.+far*far*.0004);
      float wave=sin(dot(r,vec2(2.1,5.1))-t*1.78+sin(r.x*1.16+t));
      float small=sin(r.x*7.9+r.y*8.2+t*2.09+sin(r.y*2.4+t*2.2));
      float wide=sin(r.y*1.52-t+r.x*.83+sin(t*.93+r.x*.9));
      // Far off, the ripples are finer than a pixel.
      float ripple=(wave*.5+small*.27)*calm+wide*.3*(.25+.75*calm);
      float gleam=mix(.25,smoothstep(.4,1.15,ripple),calm);
      vec3 color=mix(vec3(.05,.235,.36),vec3(.009,.022,.066),dark);
      color+=vec3(.064,.17,.21)*(gleam+.21*wide*calm)*(1.-.71*dark);
      float graze=pow(1.-clamp(eye.y/far+.05*ripple,0.,1.),4.);
      color=mix(color,sky,graze*.55);
      if(torch>.001)for(int i=0;i<6;++i){
        vec2 diff=r-fires[i];
        float depth=dot(diff,v),edge=dot(diff,vec2(-v.y,v.x))+.7*ripple,spread=.7+.067*abs(depth);
        float strip=1./(1.+edge*edge/(spread*spread));
        float path=strip*(.3+2.7*gleam)*max(0.,1.-abs(depth)/15.)*smoothstep(-1.7,.7,depth);
        color+=torch*1.7*(.78/(1.+.3*dot(diff,diff))+path)*vec3(1.,.245,.022);
      }
      gl_FragColor=vec4(max(color,vec3(.002)),.56);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
});
// Midstream from Memorial Park up to where the rivers meet, then along the Woonasquatucket towards Waterplace Park.
const midstream=[-410,168,-422,130,-441.7,66,-448,45,-467.5,10,-502,-35,-519,-60,-538,-90,-565,-112,-580,-129,-598,-147,-617,-157,-643.5,-166.6,-673.5,-173,-706,-175.7];
// Whether a point is on a bridge or within `m` of its ends and sides.
const byDeck=(x,z,m,not)=>decks.some(d=>{
  const a=(x-d.x)*d.ux+(z-d.z)*d.uz,b=(z-d.z)*d.ux-(x-d.x)*d.uz;
  return d!==not&&a>-m&&a<d.l+m&&b>d.left-m&&b<d.right+m;
});
// A stone parapet along a line on the ground, from `low` to `high` above it.
const stoneTint=new T.Color();
function parapet(ax,az,bx,bz,w,low,high,color){
  const l=hypot(bx-ax,bz-az)||1,nx=(bz-az)/l*w/2,nz=(ax-bx)/l*w/2,set=surface(chunkAt((ax+bx)/2,(az+bz)/2),'roof'),a=elevation(ax,az),b=elevation(bx,bz);
  const c=[[ax+nx,az+nz,a],[bx+nx,bz+nz,b],[bx-nx,bz-nz,b],[ax-nx,az-nz,a]];stoneTint.set(color);
  for(const [u,v] of [[0,1],[1,2],[2,3],[3,0]])roofFace(set,[[c[u][0],c[u][2]+low,c[u][1]],[c[v][0],c[v][2]+low,c[v][1]],[c[v][0],c[v][2]+high,c[v][1]],[c[u][0],c[u][2]+high,c[u][1]]],stoneTint);
  roofFace(set,c.map(q=>[q[0],q[2]+high,q[1]]),stoneTint);
}
// Whole panels of the same iron railing as raiseLines(), so that each piece starts with a post.
function railing(ax,az,bx,bz){
  const l=hypot(bx-ax,bz-az)||1,nx=(bz-az)/l,nz=(ax-bx)/l,set=surface(chunkAt((ax+bx)/2,(az+bz)/2),'fence'),u=max(1,round(l/2)),a=elevation(ax,az),b=elevation(bx,bz);
  for(const [x,z,y,s,t] of [[ax,az,a,0,0],[bx,bz,b,u,0],[bx,bz,b,u,1],[ax,az,a,0,0],[bx,bz,b,u,1],[ax,az,a,0,1]]){
    set.pos.push(x,y+.03+t*1.1,z);set.nor.push(nx,.4,nz);set.uv.push(s,t);
  }
}
// Everything along the real river. layout() calls this while the ground is still being laid, once the walls and
// streets are known.
function dressRiver(){
  const kept=seed,p=riverOutline,n=p.length,mine=(x,z)=>z>-440&&z<215&&x>world.minX-20&&x<-370;
  const near=lines=>lines.filter(r=>{for(let i=0;i<r.p.length;i+=2)if(mine(r.p[i],r.p[i+1]))return true});
  const within=(lines,x,z,m)=>lines.some(({p,w=0})=>{
    for(let i=0;i<p.length-2;i+=2){
      const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],t=clamp(((x-p[i])*dx+(z-p[i+1])*dz)/(dx*dx+dz*dz||1),0,1);
      if(hypot(p[i]+dx*t-x,p[i+1]+dz*t-z)<w/2+m)return true;
    }
  });
  const streets=near(roads),paths=near(walks).map(w=>({p:w.p})),onRoad=(x,z,m)=>within(streets,x,z,m);
  // The map's own trees, lamps and benches come later. Stay clear of them, and further from its lamps.
  const taken=[];
  for(const [k,r] of [['t',1.5],['y',1.3],['b',2.6],['l',9]]){const q=unpack(campusData.points[k]);for(let i=0;i<q.length;i+=2)if(mine(q[i],q[i+1]))taken.push([q[i],q[i+1],r])}
  // Some quays have a garden wall in the map. They need no railing.
  const walled=(x,z)=>wallsAt(x,z).some(b=>b.poly&&!b.map&&touching(b,x,z,.7));
  const free=(x,z,r,lit)=>!isBlocked(x,z,r)&&!inRiver(x,z)&&!byDeck(x,z,2.4)&&!onRoad(x,z,.7)&&!within(paths,x,z,r+.7)&&taken.every(([a,b,m])=>hypot(a-x,b-z)>(m>5&&!lit?1.6:m)+r);
  for(let i=0,d=0;i<n;i+=2){
    const x=p[i],z=p[i+1],X=p[(i+2)%n],Z=p[(i+3)%n],l=hypot(X-x,Z-z);if(l<.4)continue;
    if(!mine(x,z)&&!mine(X,Z)){d+=l;continue}
    // Land is on this side of the outline.
    const ix=(Z-z)/l,iz=-(X-x)/l,k=max(1,round(l/2.5)),at=(t,m)=>[lerp(x,X,t)+ix*m,lerp(z,Z,t)+iz*m];
    for(let j=0;j<k;j++){
      const a=at(j/k,.22),b=at((j+1)/k,.22),mid=at((j+.5)/k,.22);
      if(!byDeck(...a,.1)&&!byDeck(...b,.1)&&!walled(...mid))railing(...a,...b);
    }
    // Lamps and benches take turns, 13 m apart, on whichever side of the walk has room.
    for(let s=Math.ceil(d/13)*13;s<d+l;s+=13){
      const t=(s-d)/l,odd=round(s/13)%2,spot=(odd?[1.25,.7,3,4.2]:[2.3,1.3,3.6,5]).map(m=>at(t,m)).find(([u,v])=>free(u,v,odd?.4:1.2,odd));
      if(!spot)continue;
      const [u,v]=spot;
      if(odd)lamp(u,v);else bench(u,v,atan2(-ix,-iz));
      taken.push([u,v,2]);
    }
    d+=l;
  }
  for(const e of decks){
    const at=(a,b)=>[e.x+e.ux*a-e.uz*b,e.z+e.uz*a+e.ux*b],wide=e.right-e.left>6,k=max(1,round(e.l/2.5));
    if(!mine(e.x,e.z))continue;
    for(const [edge,s] of [[e.left,1],[e.right,-1]]){
      for(let j=0;j<k;j++){
        const a=at(j/k*e.l,edge+s*.2),b=at((j+1)/k*e.l,edge+s*.2);
        // Only where there is water beside the bridge.
        if(byDeck((a[0]+b[0])/2,(a[1]+b[1])/2,0,e)||!inRiver(...at((j+.5)/k*e.l,edge-s*.7)))continue;
        if(wide){parapet(...a,...b,.34,0,.86,'#b7ab98');parapet(...a,...b,.5,.86,1.02,'#d3c7b2')}else railing(...a,...b);
      }
      if(wide)for(const a of [2.2,e.l/2,e.l-2.2]){const [x,z]=at(a,edge+s*.85);if(!byDeck(x,z,0,e)&&!onRoad(x,z,.2)&&!within(paths,x,z,.8)&&!locations.some(l=>hypot(l.x-x,l.z-z)<4))lamp(x,z)}
    }
  }
  try{
    seed=1994;
    // A few people have stopped to look at the water beside Memorial Park and Market Square.
    for(const [x,z,a] of [[-424.6,69,.2],[-422.8,71.5,-.3],[-414.2,97.4,.1],[-411.4,104.3,-.2],[-458.6,-2.6,.3],[-453.6,3.8,-.1],[-407.6,121.5,0]])
      if(free(x,z,.4))student(campus,x,z,west+a);
  }finally{seed=kept}
  const spots=[],l=pathLength(midstream);
  for(let s=0;s<l;s+=15){
    const [x,z]=slice(midstream,s,s+.1);
    if([-4,4].every(m=>inRiver(x+m,z)&&inRiver(x,z+m)))spots.push({x,z});
  }
  realFires=fireBowls(scene,spots,riverLevel+.05,6);
}
const nearFires=Array.from({length:6},()=>({d:0,s:null}));
function riverTick(){
  const a=state.activity,ride=a?.water,{x,y,z}=camera.position,hour=state.hour;
  const dark=clamp(max((hour-17.4)/2.8,(7.1-hour)/2.15),0,1),t=prefs.motion?state.time:2;
  if(riding!==!!ride){
    // The city is one batch per surface and isn't culled by the view.
    riding=!!ride;visibilityCache.x=Infinity;
    for(const {mesh} of cityParts.values())mesh.visible=!riding;
  }
  launchLight.intensity=ride?22:a?.shot?.launch?19:0;launchLight.distance=8;
  if(ride){
    realFires.g.visible=false;
    riverSurface.clock.value=t;riverSurface.dark.value=dark;riverSurface.torch.value=1;
    riverSurface.focus.value=ride.glowAt??999;
    for(let j=0;j<4;j++)officeMat(j).emissiveIntensity=dark*.89;
    rideFires.tick(t,1,ride.glowAt);stageGlow.userData.face();
    return;
  }
  // The hill hides the river from most of campus, and then it costs nothing.
  if(!realFires||!(realFires.g.visible=x<-40||y>25))return;
  // The six fires nearest to the camera light the water.
  for(const o of nearFires){o.d=Infinity;o.s=null}
  for(const s of realFires.spots){
    const d=hypot(s.x-x,s.z-z),i=nearFires.findIndex(o=>d<o.d);
    if(i>=0){const o=nearFires.pop();o.d=d;o.s=s;nearFires.splice(i,0,o)}
  }
  const close=nearFires[0].d<330,u=riverWater.uniforms;
  realFires.braziers.visible=close;
  u.clock.value=t;u.dark.value=dark;u.torch.value=dark;u.sky.value.copy(scene.fog.color);
  nearFires.forEach((o,i)=>u.fires.value[i].set(o.s.x,o.s.z));
  realFires.tick(t,dark,undefined,close);
  // One real light travels along with the closest fire.
  if(dark>.03&&nearFires[0].d<70&&!a?.shot?.launch){
    const s=nearFires[0].s;launchLight.position.set(s.x,riverLevel+3.4,s.z);launchLight.distance=30;launchLight.intensity=dark*85;
  }
}
