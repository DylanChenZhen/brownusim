// The gold and paper lights of the events are drawn both singly and in batches (see batchCopies).
for(const m of [goldMat,lightPaper])batchCopies.set(m,m.clone());

// A trip to Richard Gouse Field. This set is only built for the halftime
// show. Its own lights, stands and turf add no objects to campus free roam.
function stadiumTurf(){
  return form('stadiumTurf',()=>{
    const map=texture(2304,1024,(c,w,h)=>{
      const chalk='#edeee0',wine='#79292b',bone='#fff5df',step=w/24;
      c.textAlign='center';c.textBaseline='middle';
      for(let i=0;i<24;i++){
        c.fillStyle=i<2||i>21?wine:i%2?'#589558':'#539156';
        c.fillRect(i*step,0,step,h);
      }
      for(let i=0;i<=100;i++){
        const x=(i/5+2)*step;
        c.fillStyle='#e8ebd3b3';
        if(i%5===0)c.fillRect(x-1.5,0,3,h);
        else for(const y of [25,335,689,999])c.fillRect(x-1,y-6,2,12);
        if(!i||i===100||i%10)continue;
        const number=String(min(i,100-i));
        for(const s of [-1,1]){
          c.save();c.translate(x,h/2+s*337);
          if(s<0)c.rotate(PI);
          c.fillStyle=chalk;c.font='900 62px Georgia, serif';
          c.fillText(number[0],-25,2);c.fillText(number[1],25,2);c.restore();
        }
      }
      c.strokeStyle=chalk;c.lineWidth=14;c.strokeRect(0,0,w,h);
      for(let s of [-1,1]){
        c.save();c.translate(w/2+s*(w/2-step),h/2);c.rotate(-s*PI/2);
        c.fillStyle=bone;c.font='bold 132px Georgia, serif';
        c.fillText('B R O W N',0,6,895);c.restore();
      }
      for(let i=0;i<34000;i++){
        c.fillStyle=i%2?'#19382613':'#fffbe91b';
        c.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,3));
      }
    });
    return new T.MeshLambertMaterial({map});
  });
}
function stadiumSeats(){
  return form('grandstandSeats',()=>{
    // Paint the distant spectators and the alternating concrete rows on
    // one shared sloping surface, leaving the aisles open for the stairs.
    const map=texture(864,960,(c,w,h)=>{
      c.fillStyle='#c1b7a7';c.fillRect(0,0,w,h);
      const swatches=['#992531','#722533','#efe5d4','#6d3935','#9e2425','#413846','#f8be4d','#588186'];
      for(let y=0;y<h;y+=40){
        c.fillStyle='#786c62';c.fillRect(0,y+24,w,13);
        c.fillStyle='#f1e5cf';c.fillRect(0,y+16,w,6);
        for(let x=46+(y%80?10:0);x<w-35;x+=31){
          if(rnd()>.76)continue;
          const u=x+rnd(-3,3),v=y+rnd(-3,4);
          c.fillStyle='#524340';c.fillRect(u-8,v+18,16,11);
          c.fillStyle=pick(swatches);c.fillRect(u-10,v-3,20,24);
          c.fillStyle=pick(['#ffc78f','#dd885a','#8e573b']);c.fillRect(u-7,v-12,14,14);
          c.fillStyle=pick(['#4f2919','#661f22','#f8dfb4','#30252a']);c.fillRect(u-8,v-16,16,8);
        }
      }
    });
    return new T.MeshLambertMaterial({map});
  });
}
function stadiumSet(r){
  const g=r.geometry,space=r.scene;
  space.background=new T.Color('#78b6e2');
  space.fog=new T.FogExp2('#ddeaee',.0038);
  const sun=new T.DirectionalLight('#ffebcf',1.7);
  sun.position.set(-17,39,15);
  space.add(new T.HemisphereLight('#f2fcff','#fddea5',1.82),sun);
  box(g,'#4e814a',0,-.4,0,480,.72,480);
  plane(g,stadiumTurf(),0,0,0,109.73,48.77,true);
  const red='#8b2330',warm='#e7dbc2',steel='#565654';
  for(let side of [-1,1]){
    const stand=group(g,0,0,-side*33,side<0?PI:0);
    box(stand,'#82432e',0,1.1,-.76,117,2.3,1.65);
    box(stand,warm,0,2.35,-.7,117,.37,1.76);
    box(stand,'#844732',0,8,-20.53,117,16.1,1.6);
    for(let j=-3;j<=3;j++){
      let x=j*16.5;
      plane(stand,stadiumSeats(),x,9.21,-10.6,16.4,23.81).rotation.x=-.976;
      for(let s of [-1,1]){
        const edge=x+s*7.76;
        rod(stand,warm,[edge,3.12,-.47],[edge,16.8,-20.72],.065);
        for(let i=0;i<5;i++)box(stand,steel,edge,3.03+3.16*i,-.9-i*4.71,.1,1.32,.1);
      }
      if(j%2===0){
        box(stand,red,x,1.18,.13,12.39,1.67,.18);
        plane(stand,label('B R O W N','#fff7df','',71),x,1.18,.238,7.6,1.65);
      }else{
        for(let h of [-1,1])box(stand,warm,x+2*h,1.17,.13,.31,2.41,.29);
        box(stand,'#412b26',x,.96,.16,3.6,2.01,.15);
      }
    }
    for(let y of [0,.68])box(stand,warm,0,15.99+y,-20.54,117.8,.18,2);
    for(let x=-58;x<=58;x+=4)box(stand,steel,x,16.28,-19.8,.07,1,.07);
    for(let i=-3;i<=3;i++){
      const x=i*16;
      box(stand,steel,x,19.16,-21.17,.1,6.57,.1);
      box(stand,i%2?red:cream,x+1.98,21.15,-21.12,4,2,.071);
      plane(stand,label('B',i%2?cream:red,'',103),x+1.92,21.1,-21.067,6.33,1.84);
    }
    for(const x of [-45,45]){
      box(stand,steel,x,14,-21.5,.44,28,.46);
      box(stand,steel,x,29,-21.4,7,3,.44);
      for(let i=0;i<6;i++)for(let j=0;j<2;j++)ball(stand,'#fffae5',x+i*1.1-2.75,28.37+j*1.24,-21,.48,.48,.34,0);
    }
    const post=group(g,56.7*side,0,0,side*PI/2);
    cyl(post,red,0,1.38,0,.32,2.76);
    rod(post,'#fdd548',[0,2.65,0],[0,3.1,-1.85],.126);
    rod(post,'#fdd548',[-3.01,3.1,-1.85],[3.01,3.1,-1.85],.096);
    for(let x of [-3,3])rod(post,'#fdd548',[x,3.1,-1.85],[x,12.7,-1.85],.083);
    for(let z of [-24.7,24.7]){
      box(g,'#f48331',45.7*side,.24,z,.17,.48,.17);
      box(g,'#f48331',54.8*side,.24,z,.17,.48,.17);
    }
  }
  // Masonry press box and a long fascia on the far side.
  box(g,'#9e553e',0,18.52,-56,40.6,6.63,8);
  box(g,warm,0,21.93,-56,42,.52,9);
  for(let i=-8;i<9;i++){
    box(g,'#f0e6d1',i*2.27,19.88,-51.99,2.29,2.32,.22);
    box(g,'#374d5e',i*2.27,19.88,-51.81,2.12,2.1,.18);
  }
  box(g,red,0,17.26,-51.36,39,2.53,.53);
  plane(g,label('BROWN  STADIUM',cream,'',87,1300),0,17.33,-51.073,33,2.95);
  for(let k of [-1,1]){
    const screen=group(g,68*k,0,0,-k*PI/2);
    box(screen,'#873e2f',0,6,0,28,12,2);
    for(const x of [-14,14])box(screen,warm,x,6.43,0,1.8,13,2.88);
    box(screen,warm,0,12.59,0,30,.82,2.9);
    box(screen,'#332622',0,7,.9,25,9,1.35);
    plane(screen,label('BROWN BAND','#f4c452','',85,768),0,8.71,1.62,22,4);
    plane(screen,label('H A L F T I M E',cream,'',72,768),0,5.08,1.62,18,3.06);
    for(let j=0;j<21;j++){
      const z=j*3.98-37.8,h=rnd(9,21),x=k*rnd(75,91);
      cyl(g,'#61452e',x,h*.29,z,.64,h*.58);
      ball(g,pick(['#c86730','#dc9e3b','#8b3431','#769044']),x,h*.64,z,6.6,h*.5,5.44);
    }
  }
  // A path and a belt of fall trees outside the stands. They also fill
  // the extra space visible above the press box on a portrait screen.
  for(const side of [-1,1]){
    box(g,'#c4af92',0,-.04,side*64,161,.16,5);
    for(let x of [-44,0,44])box(g,'#c4af92',x,-.04,side*60,4.5,.16,12);
    for(let row=0;row<2;row++)for(let i=-7;i<=7;i++){
      const x=i*10.4+row*4.3+rnd(-1,1),z=side*(76+row*12+rnd(-2.5,2.5)),h=rnd(9,18);
      cyl(g,'#63412c',x,h*.29,z,.4,h*.58);
      const foliage=pick(['#cc6925','#db952e','#963624','#727f33','#a85621']);
      ball(g,foliage,x,h*.62,z,5.93,h*.45,5.01);
      ball(g,foliage,x+2,h*.46,z-2,4.44,h*.29,4.54);
      ball(g,'#395e35',x+.98,.021,z-.5,6.3,.044,5.4);
    }
  }
  for(let x=-107;x<=107;x+=23)ball(g,'#fff8df',x,34+8*sin(x),-108,19,5,6);
  batch(g,350);
}

// Keep a few rigid uniform and instrument prototypes. A performance shares
// their vertex buffers across the section and owns only the instance data.
function bandPart(kind){
  return form('bandPart'+kind,()=>{
    const f=new BearShape(),add=(p,c)=>f.skin(p,c),brass='#f3be37',shine='#ffee8b',red='#ce2432',coat='#4e2e29',pants='#fdf6dd';
    if(kind<0){
      add(tube([[.03,.08,.095],[-.05,.1,.11],[-.34,.085,.095],[-.66,.092,.108]],9),pants);
      add(put(orb(.082,.07,.16,9,6,(x,y,z)=>[x,max(y,-.6),z]),0,-.71,.055),coat);
    }else{
      const skin=['#ffbc82','#8b4e2e','#d78e5d','#f7cd9d'][kind%4],hair=['#573524','#1d1716','#2a1f1c','#a4663a'][kind%4],section=floor(kind/4);
      add(tube([[.74,.2,.15],[.9,.205,.15],[1.1,.225,.16],[1.28,.265,.165],[1.4,.24,.14],[1.46,.13,.1]],12,2.5),coat);
      add(tube([[1.42,.082,.085],[1.58,.076,.08]],9),skin);add(tube([[1.44,.11,.1],[1.5,.1,.1]],9),red);
      add(put(tube([[.8,.05,.02],[1.4,.12,.02]],8,4),0,0,.158),red);
      for(let i=0;i<4;i++)for(const s of [-1,1])add(put(orb(.017,.017,.012,6,4),s*(.045+.017*i),.88+.14*i,.184),brass);
      add(put(orb(.215,.25,.222,13,9,(x,y,z)=>{const j=max(0,-y);return [x*(1-.24*j*j),y,z*(1-.14*j)+.05*j]}),0,1.74,.01),skin);
      add(put(orb(.232,.258,.236,13,9,(x,y,z)=>{const k=y<lerp(-.5,.42,easeIn((z+.12)/.6))?.8:1;return [x*k,y*(y<0?k:1),z*k]}),0,1.748,-.006),hair);
      if(kind%4===1||kind%4===3)add(tube([[1.84,.2,.13,0,-.1],[1.6,.21,.11,0,-.115],[1.42,.15,.06,0,-.15]],10),hair);
      // A brown and red straw hat of the band's kind, tipped to one side.
      add(put(tube([[0,.225,.225],[.004,.36,.36],[.026,.365,.365],[.034,.24,.24]],16),.015,1.885,0,0,0,-.15),'#f1dba4');
      add(put(tube([[.03,.225,.225],[.15,.215,.215],[.158,.19,.19]],16),.015,1.885,0,0,0,-.15),'#f1dba4');add(put(tube([[.035,.234,.234],[.09,.229,.229]],16),.015,1.885,0,0,0,-.15),red);
      for(let s of [-1,1]){
        add(put(orb(.02,.036,.016,6,5),s*.084,1.75,.207),'#1d1310');
        add(put(orb(.095,.06,.1,9,6),s*.27,1.4,0),brass);
        const hand=[s*.176,section===2?1.29:1.518,.476];
        add(cord([[s*.27,1.38,0],[s*.36,1.16,.09],[s*.36,1.13,.2],[s*.27,(1.13+hand[1])/2+.06,.36],hand],[.085,.08,.076,.066,.054],8),coat);
        add(put(orb(.068,.07,.075,8,6),...hand),skin);
        if(section===2)add(bar(hand,[s*.092,1.23,.788],.015),cream);
      }
      if(section===2){
        add(put(tube([[-.185,.353],[.185,.353]],20),0,1,.59),red);
        for(const y of [.826,1.18])add(put(tube([[-.026,.38],[.026,.38]],20),0,y,.59),cream);
        for(let i=0;i<10;i++)add(put(crate(.028,.35,.028),.36*sin(i*TAU/10),1,.59+.36*cos(i*TAU/10)),brass);
      }else if(section===1){
        add(put(hoop(.607,.075,24,8),.108,1.4,-.139),brass);
        add(cord([[.618,1.5,-.149],[.66,1.86,-.1],[.64,2.173,.043]],[.082,.12,.16],10),brass);
        add(put(tube([[0,.13],[.2,.17],[.38,.27],[.5,.44],[.515,.43],[.4,.1]],20),.64,2.17,.02,.98),shine);
        add(bar([0,1.64,.24],[.6,1.466,.232],.041),brass);
      }else{
        add(bar([0,1.638,.233],[0,1.686,.941],.045,.05,9),brass);
        add(put(tube([[0,.05],[.12,.07],[.24,.13],[.32,.232],[.33,.225],[.25,.06]],16),0,1.686,.93,PI/2-.1),shine);
        add(put(cord([[-.0,0,-.2],[0,-.11,-.16],[0,-.11,.16],[0,0,.2]],.03,7),0,1.65,.6),brass);
        for(let i=0;i<3;i++)add(put(tube([[-.13,.03],[.13,.03],[.14,.022]],8),0,1.59,.481+i*.1),brass);
      }
    }
    return f.painted();
  });
}
function recruitBand(r,count){
  const types=Array.from({length:count},(_,i)=>(i%6===0?4:i%5===2?8:0)+(i+floor(i/6))%4);
  const bodies=Array(12),indexes=Array(12).fill(0);
  const instances=(geo,mat,n)=>{
    const m=new T.InstancedMesh(geo,mat,n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
    r.effect.add(m);return m;
  };
  for(let i=0;i<bodies.length;i++)bodies[i]=instances(bandPart(i),tinted,types.filter(v=>v===i).length);
  const legs=instances(bandPart(-1),tinted,count*2),shadows=instances(planeGeo,shadeMat,count);
  const line=types.map((kind,i)=>({
    body:bodies[kind],index:indexes[kind]++,phase:i*2.39996,scale:1.08+.028*(i%4),
    x:(i%24-11.5)*2.3,z:(floor(i/24)-1.5)*3.7,yaw:0,pace:0
  }));
  const actor=new T.Object3D(),joint=new T.Object3D();actor.add(joint);
  r.paintBand=beat=>{
    line.forEach((p,i)=>{
      const step=sin(p.pace)*p.stride,bounce=prefs.motion?.034+.033*cos(beat+p.phase*.061):0;
      actor.position.set(p.x,0,p.z);actor.rotation.y=p.yaw;actor.scale.setScalar(p.scale);
      actor.updateMatrixWorld(true);
      joint.position.set(0,bounce,0);joint.rotation.set(-.08*p.stride,0,bounce-.037);
      joint.updateMatrixWorld(true);p.body.setMatrixAt(p.index,joint.matrixWorld);
      for(let s=0;s<2;s++){
        joint.position.set(s?.154:-.154,.753+bounce*.52,0);
        joint.rotation.set(s?step:-step,0,0);joint.updateMatrixWorld(true);
        legs.setMatrixAt(i*2+s,joint.matrixWorld);
      }
      joint.position.set(.17,.047,-.15);joint.rotation.set(-PI/2,0,0);joint.scale.set(2.32,1.94,1);
      joint.updateMatrixWorld(true);shadows.setMatrixAt(i,joint.matrixWorld);
      joint.scale.setScalar(1);
    });
    for(const m of [...bodies,legs,shadows])m.instanceMatrix.needsUpdate=true;
  };
  return line;
}
