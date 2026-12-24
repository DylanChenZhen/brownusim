// The gold and paper lights of the events are drawn both singly and in batches (see batchCopies).
for(const m of [goldMat,lightPaper])batchCopies.set(m,m.clone());

// Richard Gouse Field at Brown Stadium, on Elmgrove Avenue a mile up the hill. It has a scene of its own, for a visit and
// for the band's halftime show, so it adds nothing to the campus. From photographs: the big stand is a trapezoid with a
// press box between two towers, the small one faces it across a six-lane track, and the end zones say BROWN and BEARS.
const bigStand={front:-41,rows:40,deep:1.15,rise:.5,foot:2.2,first:-43.2,wide:66,top:27,gates:[-21,21],aisles:[-49,-35,-21,-7,7,21,35,49]};
const standHalf=z=>lerp(bigStand.wide,bigStand.top,clamp((bigStand.first-z)/(bigStand.rows*bigStand.deep),0,1));
function stadiumTurf(){
  return form('stadiumTurf',()=>{
    const map=texture(2304,1024,(c,w,h)=>{
      const chalk='#f3f4ea',earth='#4b2a22',step=w/24;
      c.textAlign='center';c.textBaseline='middle';
      for(let i=0;i<24;i++){
        c.fillStyle=i<2||i>21?earth:i%2?'#4f9a50':'#458d49';
        c.fillRect(i*step,0,step+1,h);
      }
      for(let i=0;i<=100;i++){
        const x=(i/5+2)*step;
        c.fillStyle='#f3f4eadd';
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
      // A red bear's head at midfield.
      c.save();c.translate(w/2,h/2);
      for(const [f,d] of [['#f3f4ea',9],['#5c1a1c',4],['#b5232c',0]]){c.fillStyle=f;for(const [x,y,r] of [[-52,-42,22],[52,-42,22],[0,0,66],[-34,22,34],[34,22,34],[0,44,32]]){c.beginPath();c.arc(x,y,r+d,0,TAU);c.fill()}}
      c.fillStyle='#5c1a1c';for(const s of [-1,1]){c.beginPath();c.ellipse(s*27,-8,9,7,s*.4,0,TAU);c.fill()}c.beginPath();c.ellipse(0,30,17,11,0,0,TAU);c.fill();c.fillRect(-2.5,36,5,18);c.restore();
      c.strokeStyle=chalk;c.lineWidth=16;c.strokeRect(0,0,w,h);
      for(const s of [-1,1]){
        c.save();c.translate(w/2+s*(w/2-step),h/2);c.rotate(s*PI/2);
        c.fillStyle=chalk;c.font='900 150px Georgia, serif';
        c.fillText(s>0?'B R O W N':'B E A R S',0,8,900);c.restore();
      }
      for(let i=0;i<34000;i++){
        c.fillStyle=i%2?'#19382613':'#fffbe91b';
        c.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,3));
      }
    });
    return new T.MeshLambertMaterial({map});
  });
}
// Six lanes round the field, with a green half-moon inside each end.
const trackEnd=46,trackIn=29,trackOut=36.4;
const stadiumTrack=()=>form('stadiumTrack',()=>new T.MeshLambertMaterial({map:texture(1640,730,(c,w,h)=>{
  const k=10,X=w/2,Y=h/2,oval=r=>{c.beginPath();c.arc(X+trackEnd*k,Y,r*k,-PI/2,PI/2);c.arc(X-trackEnd*k,Y,r*k,PI/2,PI*1.5);c.closePath()};
  c.fillStyle='#5f9b4c';c.fillRect(0,0,w,h);oval(trackOut);c.fillStyle='#9c4434';c.fill();
  c.strokeStyle='#f4e9dc';c.lineWidth=1.4;for(let i=0;i<=6;i++){oval(trackIn+(trackOut-trackIn)*i/6-(i===6?.1:0));c.stroke()}
  oval(trackIn);c.fillStyle='#57994c';c.fill();c.fillStyle='#4b2a22';
  for(let i=0;i<6;i++){c.fillStyle='#f4e9dc';c.font='bold 11px Arial';c.fillText(String(i+1),X+300,Y+(trackIn+.85+i*1.233)*k)}
  c.fillRect(X+290,Y+trackIn*k,3,(trackOut-trackIn)*k);
})}));
// An afternoon sky with inked clouds, flat underneath.
const stadiumSky=()=>form('stadiumSky',()=>new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false,fog:false,map:texture(2048,1024,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h/2);for(const [k,v] of [[0,'#4f97d2'],[.55,'#86bfe6'],[.86,'#cfe6ee'],[1,'#f3ecd6']])g.addColorStop(k,v);c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<15;i++){
    const x=(i+.5)*w/15+rnd(-30,30),y=rnd(270,440),s=rnd(.5,1.15)*(y-120)/250,puffs=Array.from({length:7},(_,k)=>[x+(k-3)*24*s+rnd(-6,6),y-(3-abs(k-3))*11*s-rnd(0,12)*s,(17+(3-abs(k-3))*8)*s]);
    c.save();c.beginPath();c.rect(0,0,w,y+3);c.clip();
    for(const [f,d] of [['#3a5670',2.2],['#fffdf3',0]]){c.fillStyle=f;for(const p of puffs){c.beginPath();c.arc(p[0],p[1],p[2]+d,0,TAU);c.fill()}}
    c.beginPath();for(const p of puffs){c.moveTo(p[0]+p[2],p[1]);c.arc(p[0],p[1],p[2],0,TAU)}c.clip();c.fillStyle='#b9d3e4';c.fillRect(x-150*s,y-9*s,300*s,20*s);
    c.fillStyle='#9dc0d8';for(let u=-20;u<20;u++)for(let v=0;v<3;v++){c.beginPath();c.arc(x+u*8*s,y-(12+v*7)*s,(2.4-v*.7)*s,0,TAU);c.fill()}
    c.restore();c.strokeStyle='#3a5670';c.lineWidth=2;c.beginPath();c.moveTo(x-90*s,y+3);c.lineTo(x+84*s,y+3);c.stroke();
  }
})}));
const inAisle=x=>bigStand.aisles.some(a=>abs(x-a)<.85);
// Where one can stand: the field, two flights up from the track, a walk along the wall, and the rows with their aisles.
function stadiumFloor(x,z){
  if(z>bigStand.front)return z<bigStand.front+3&&bigStand.gates.some(g=>abs(x-g)<1.6)?1.9*clamp((bigStand.front+3-z)/3,0,1):0;
  const d=bigStand.first-z;if(d<0)return 1.9;
  return inAisle(x)?1.95+.25*min(bigStand.rows*2-1,floor(d/bigStand.deep*2)):bigStand.foot+bigStand.rise*min(bigStand.rows-1,floor(d/bigStand.deep));
}
function stadiumEdge(x,z,r){
  if(z>38-r)return true;
  const gate=bigStand.gates.some(g=>abs(x-g)<1.6-r*.6);
  if(z<bigStand.front+3&&z>bigStand.front&&!gate&&bigStand.gates.some(g=>abs(x-g)<1.7+r))return true;
  if(z<bigStand.front+r&&z>bigStand.front-.4-r&&!gate)return true;
  // The rows are too high for a step: he climbs by the aisles, or jumps.
  if(stadiumFloor(x,z)>player.y+stepUp+.03)return true;
  return z<bigStand.front-.4&&abs(x)>standHalf(z)-r-.3;
}
// Everyone in the stands: a few shapes for each, tinted from one person to the next.
function stadiumCrowd(r,share){
  const seats=[],parts=form('fanShapes',()=>{
    const join=list=>{const p=[],n=[];for(const g of list){const f=g.toNonIndexed();p.push(...f.attributes.position.array);n.push(...f.attributes.normal.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
    const arm=s=>new T.CylinderGeometry(.06,.065,.44,6).rotateX(-.75).rotateZ(-s*.16).translate(s*.205,.64,.13);
    return [join([new T.CylinderGeometry(.16,.2,.56,8).translate(0,.63,0),new T.SphereGeometry(.2,8,3,0,TAU,0,PI/2).scale(1,.5,.85).translate(0,.9,0),arm(1),arm(-1)]),
      join([-1,1].flatMap(s=>[new T.BoxGeometry(.15,.15,.46).translate(s*.1,.37,.2),new T.BoxGeometry(.13,.4,.14).translate(s*.1,.14,.4)])),
      new T.SphereGeometry(.155,9,7).translate(0,1.16,0),new T.SphereGeometry(.172,9,5,0,TAU,0,PI*.56).rotateX(-.42).translate(0,1.18,-.012)];
  }),mat=form('fanCloth',()=>new T.MeshLambertMaterial());
  for(let i=0;i<bigStand.rows;i++){const z=bigStand.first-(i+.36)*bigStand.deep,w=standHalf(z)-1.2;for(let x=-w;x<w;x+=.94){if(rnd()<share*(1.25-i/bigStand.rows*.7)&&!inAisle(x-.3)&&!inAisle(x+.3))seats.push([x+rnd(-.12,.12),bigStand.foot-.2+i*bigStand.rise,z,rnd(-.3,.3)])}}
  for(let i=0;i<13;i++)for(let x=-41;x<41;x+=.94)if(rnd()<share*.8&&abs(x%14)>1)seats.push([x,1.5+i*.42,39.55+i,PI+rnd(-.3,.3)]);
  const spot=new T.Object3D(),c=new T.Color(),tones=[['#992531','#4e2e29','#efe5d4','#6d3935','#b3262f','#413846','#e9b84b','#4f7284','#5c2a25','#8f9a9c','#b3262f'],['#2f3c52','#3a3a3f','#5a4a3c','#27303f','#6b6a66'],['#f0b98c','#8e573b','#d59467','#5d3a28','#ffc78f','#a8693f'],['#2b1d18','#6a4327','#b3262f','#1f1a1c','#c08a4a','#4b2a22','#efe5d4']];
  parts.forEach((geo,k)=>{
    const m=new T.InstancedMesh(geo,mat,seats.length),list=tones[k];
    seats.forEach(([x,y,z,a],i)=>{spot.position.set(x,y,z);spot.rotation.y=a;spot.updateMatrix();m.setMatrixAt(i,spot.matrix);m.setColorAt(i,c.set(list[(i*(7+k*4)+floor(x*3)+400)%list.length]))});
    m.frustumCulled=false;r.effect.add(m);
  });
  return seats;
}
function stadiumSet(r,show){
  const g=r.geometry,space=r.scene,brown='#4b2a22',deep='#3a201a',warm='#cfc4b1',alloy='#b9bab8',pale='#d3d3cf',steel='#6d6d6b';
  for(const o of [...space.children])if(o.isLight)space.remove(o);
  space.background=new T.Color('#78b6e2');
  space.fog=new T.FogExp2('#ddeaee',show?.0038:.0022);
  const sun=new T.DirectionalLight('#ffebcf',1.7);
  sun.position.set(-17,39,15);
  space.add(new T.HemisphereLight('#f2fcff','#fddea5',1.82),sun);
  box(g,'#5f9b4c',0,-.46,0,480,.72,480);
  plane(g,stadiumTrack(),0,-.03,0,164,73,true);
  box(g,'#eef0e6',0,-.012,0,113.2,.02,52.3);plane(g,stadiumTurf(),0,.012,0,109.73,48.77,true);
  const dome=new T.Mesh(form('stadiumDome',()=>new T.SphereGeometry(390,32,16)),stadiumSky());dome.renderOrder=-1;dome.frustumCulled=false;r.effect.add(dome);
  // ---------- The big stand
  const front=bigStand.front,back=bigStand.first-bigStand.rows*bigStand.deep,crown=bigStand.foot+(bigStand.rows-1)*bigStand.rise;
  box(g,'#a39c8f',0,.95,front-1.1,bigStand.wide*2,1.9,2.2);
  const walls=[-bigStand.wide,...bigStand.gates.flatMap(x=>[x-1.6,x+1.6]),bigStand.wide];
  for(let i=0;i<walls.length;i+=2){const a=walls[i],b=walls[i+1];box(g,brown,(a+b)/2,1.35,front+.1,b-a,2.7,.24);box(g,alloy,(a+b)/2,2.74,front+.1,b-a,.07,.3)}
  for(const x of [-43,0,43])plane(g,label('BROWN  UNIVERSITY','#f7efdf',brown,70,1000),x,1.45,front+.24,15,1.05);
  for(const x of bigStand.gates){
    for(let i=0;i<10;i++)box(g,i%2?warm:'#beb39f',x,(i+1)*.095,front+2.85-i*.3,3.2,(i+1)*.19,.3);
    for(const s of [-1,1]){rod(g,brown,[x+s*1.62,.95,front+3],[x+s*1.62,2.85,front],.05);for(const [z,y] of [[front+3,0],[front+1.5,.95]])box(g,brown,x+s*1.62,y+.48,z,.09,.96,.09)}
  }
  const big=['11110','10001','10001','11110','10001','10001','11110'];
  for(let i=0;i<bigStand.rows;i++){
    const z=bigStand.first-(i+.5)*bigStand.deep,y=bigStand.foot+i*bigStand.rise,w=standHalf(z),cuts=[-w,...bigStand.aisles.filter(a=>abs(a)<w-1.6).flatMap(a=>[a-.85,a+.85]),w];
    for(let k=0;k<cuts.length-1;k++){
      const a=cuts[k],b=cuts[k+1],m=(a+b)/2,l=b-a;
      if(k%2){box(g,'#7a4a3c',m,(y-.25)/2,z+bigStand.deep/4,l,y-.25,bigStand.deep/2);box(g,'#6a3d31',m,y/2,z-bigStand.deep/4,l,y,bigStand.deep/2);continue}
      box(g,i%2?'#8d8a84':'#96938c',m,y/2,z,l,y,bigStand.deep);box(g,pale,m,y+.13,z+.3,l-.1,.07,.34);
    }
    // A big B in brown seats up in the middle.
    const row=floor((36-i)/3);if(i>15&&i<=36&&big[row])for(let k=0;k<5;k++)if(big[row][k]==='1')box(g,brown,(k-2)*2.1,y+.14,z+.3,2.12,.09,.36);
  }
  for(const s of [-1,1]){
    rod(g,brown,[s*(bigStand.wide+.1),2.2,bigStand.first],[s*(bigStand.top+.1),crown+.9,back],.42);rod(g,deep,[s*(bigStand.wide+.1),2.7,bigStand.first],[s*(bigStand.top+.1),crown+1.4,back],.12);
    // A stone bear's head looks out from either end.
    const x=s*(bigStand.wide-1.2);box(g,warm,x,1.6,front+1.2,2.2,3.2,2);ball(g,'#c8bca6',x,3.9,front+1.4,.85,.8,.85);ball(g,'#d6cbb7',x,3.7,front+2.15,.42,.36,.46);ball(g,deep,x,3.82,front+2.58,.13,.1,.08);for(const e of [-1,1]){ball(g,'#c8bca6',x+e*.62,4.55,front+1.3,.28,.28,.2);ball(g,deep,x+e*.32,4.08,front+2.1,.08)}
  }
  // The press box between two towers, with the pennants of the league.
  const top=crown+.2,pz=back-1.9;
  box(g,brown,0,top/2+1.6,pz,54,top+3.2,3.6);box(g,alloy,0,top+4.5,pz-.2,41,2.8,3.4);box(g,brown,0,top+6.05,pz-.1,42,.4,4);
  for(let i=-9;i<=9;i++)box(g,'#33454f',i*2.12,top+4.6,pz+1.52,1.86,1.5,.1);
  plane(g,label('BROWN','#fdf8ea',brown,120,700),0,top+1.75,pz+1.84,13,2.3);
  for(const s of [-1,1]){
    const x=s*23.6;box(g,brown,x,top/2+4.6,pz-.3,6.4,top+9.2,4.6);box(g,deep,x,top+9.35,pz-.3,7,.5,5.2);box(g,'#f1ece0',x,top+5.6,pz+2.06,3.8,4,.12);
    plane(g,label('B',brown,'#f1ece0',150,200),x,top+6,pz+2.14,2.2,2.2);for(const e of [-1,1])box(g,'#33454f',x+e*.95,top+4.35,pz+2.14,1.5,.9,.06);
  }
  const league=[['#4e2e29','B'],['#b9d9eb','C'],['#b31b1b','C'],['#00693e','D'],['#a51c30','H'],['#011f5b','P'],['#e77500','P'],['#00356b','Y']];
  league.forEach(([c,t],i)=>{const x=(i-3.5)*5.2;cyl(g,steel,x,top+8.4,pz,.05,4.6);plane(g,label(t,c==='#b9d9eb'?'#1d3d63':'#fdf8ea',c,110,180),x+1.05,top+9.9,pz+.05,2,1.25)});
  // ---------- The small stand
  const low=group(g,0,0,38);box(low,brown,0,.85,.1,86,1.7,.24);box(low,'#a39c8f',0,.7,.7,86,1.4,1.2);
  for(let i=0;i<13;i++){const y=1.7+i*.42;box(low,i%2?'#8d8a84':'#96938c',0,y/2,1.8+i,84,y,1);box(low,pale,0,y+.13,1.55+i,83.6,.07,.34)}
  for(let i=-2;i<=2;i++)box(low,'#7a4a3c',i*14,1.6,1.6,2.4,1.7,2.6);
  for(const s of [-1,1])rod(low,steel,[s*42.2,2.6,1.4],[s*42.2,8,14.2],.06);rod(low,steel,[-42.2,8,14.3],[42.2,8,14.3],.06);for(let x=-42;x<=42;x+=6)box(low,steel,x,3.8,14.3,.12,8.4,.12);
  // ---------- Posts, pylons, benches and lights
  for(const side of [-1,1]){
    const post=group(g,56.7*side,0,0,side*PI/2);
    cyl(post,brown,0,1.38,0,.26,2.76);
    rod(post,'#fdd548',[0,2.65,0],[0,3.1,-1.85],.126);
    rod(post,'#fdd548',[-goalHalf,goalBar,-1.85],[goalHalf,goalBar,-1.85],.096);
    for(const x of [-goalHalf,goalHalf])rod(post,'#fdd548',[x,goalBar,-1.85],[x,12.7,-1.85],.083);
    for(const z of [-24.7,24.7])for(const x of [45.7,54.8])box(g,'#f48331',x*side,.24,z,.17,.48,.17);
    for(const x of [-12,0,12]){box(g,alloy,x,.46,side*27.3,7,.08,.42);for(const e of [-3,3])box(g,steel,x+e,.22,side*27.3,.1,.44,.4)}
    box(g,'#e87722',side*18,.55,-27.4,.7,1.1,.7);cyl(g,'#f1ece0',side*18,1.17,-27.4,.3,.14,.3,12);
    for(const z of [-38.6,55]){const x=side*(z<0?74:52);cyl(g,steel,x,13,z,.24,26,.16,8);box(g,steel,x,26,z,5.4,2.4,.3);for(let i=0;i<5;i++)for(let j=0;j<2;j++)ball(g,'#fffae5',x+(i-2)*1.02,25.45+j*1.1,z+(z<0?.3:-.3),.38,.38,.24,0)}
  }
  // The scoreboard behind the end zone, over a hedge.
  const sign=group(g,90,0,-15,-PI/2+.25);for(const x of [-6,6])box(sign,brown,x,4,0,.7,8,.7);
  box(sign,brown,0,9.6,0,17,8.6,.9);box(sign,'#17171c',0,8.9,.4,16,5.6,.3);plane(sign,label('BROWN STADIUM','#fdf8ea',brown,96,1200),0,12.7,.5,14,1.6);
  plane(sign,label(show?'BROWN BAND':'BROWN 28   GUEST 21','#ffc845','#17171c',86,1000),0,10,.6,14.6,2.1);plane(sign,label(show?'HALFTIME':'4th QTR   0:00','#ff8a5c','#17171c',86,1000),0,7.8,.6,12,1.8);
  for(let i=0;i<16;i++){const a=-1.25+i*.166,x=trackEnd+41*cos(a),z=41*sin(a);if(z<37)box(g,i%2?'#3f6b36':'#477540',x,1,z,2.4,2,7.2).rotation.y=-a;if(z<37)box(g,i%2?'#477540':'#3f6b36',-x,1,z,2.4,2,7.2).rotation.y=a}
  // Pines and maples stand round it on every side.
  const pine=(x,z,h)=>{cyl(g,'#4b3426',x,h*.08,z,.4,h*.18);for(let k=0;k<3;k++)cyl(g,['#2f5232','#37603a','#417044'][k],x,h*(.28+k*.24),z,h*(.24-k*.055),h*.4,.08,7)};
  const maple=(x,z,h)=>{cyl(g,'#63412c',x,h*.29,z,.4,h*.58);const c=pick(['#cc6925','#db952e','#963624','#727f33','#a85621']);ball(g,c,x,h*.62,z,5.2,h*.42,4.6);ball(g,c,x+2,h*.46,z-2,4,h*.28,4)};
  for(let row=0;row<2;row++)for(let i=-10;i<=10;i++){const x=i*9.4+row*4.3+rnd(-1,1);(i+row)%3?pine(x,64+row*11+rnd(-2,2),rnd(13,21)):maple(x,64+row*11+rnd(-2,2),rnd(11,16))}
  for(const s of [-1,1])for(let i=0;i<16;i++){const z=52-i*9.4+rnd(-2,2),x=s*(100+(i%2)*9+rnd(-2,2));if(s>0&&abs(z+15)<13)continue;i%3?pine(x,z,rnd(12,20)):maple(x,z,rnd(11,16))}
  const fans=stadiumCrowd(r,show?.62:.1);
  if(show)batch(g,350);return fans;
}

// ---------- A visit: walk the turf, climb the stands, and kick field goals.
interiors.stadium={door:{x:574.9,z:-593.3},enter:'Ride to',leave:'Back to campus',loc:'stadium',name:'Brown Stadium',icon:'flag',subtitle:'Richard Gouse Field',action:'Kick a field goal',
  width:84,depth:88.6,height:70,build:buildStadium,inspect:kickBall};
const goalBar=3.05,goalHalf=2.82,goalAt=54.85,yard=.9144;
function buildStadium(r){
  const savedSeed=seed;let fans;try{seed=1925;fans=stadiumSet(r)}finally{seed=savedSeed}
  r.spawn=26;r.angle=-.05;r.lift=1.7;r.floorAt=stadiumFloor;r.edge=stadiumEdge;
  for(const [x,y,z] of fans)if(z<0)roomBlock(r,x,z,.4,.4,2);
  for(const side of [-1,1]){roomBlock(r,56.7*side,0,.7,.7,3);roomBlock(r,18*side,-27.4,.8,.8,1.2);for(const x of [-12,0,12])roomBlock(r,x,side*27.3,7,.5,.6)}
  const ball3=group(r.effect),leather='#8a4527';ball(ball3,leather,0,0,0,.27,.17,.17);for(const s of [-1,1])ball(ball3,'#f4efe2',s*.17,0,0,.045,.135,.135);box(ball3,'#f4efe2',0,.165,0,.17,.02,.03);
  const aim=group(r.effect);box(aim,'#ffc845',1.6,.05,0,2.6,.04,.16);const tip=mesh(aim,form('kickTip',()=>new T.ConeGeometry(.36,.8,3)),'#ffc845',3.2,.06,0);tip.rotation.z=-PI/2;tip.scale.z=.12;
  Object.assign(r,{ball3,aim,yards:20,streak:0,best:0,phase:'rest',clock:0});setTee(r);
  r.update=()=>kickTick(r);
}
function setTee(r){r.phase='rest';r.tee={x:goalAt-r.yards*yard,z:0};r.ball3.position.set(r.tee.x,.3,0);r.ball3.rotation.set(0,0,PI/2-.12);r.aim.visible=false;r.action='Kick from '+r.yards+' yards';if(state.activity?.room===r)eventControls()}
// One press puts Bruno behind the ball, the next holds the direction, and the last is the kick: the longer the arrow, the
// harder it is, but right at the end the ball slips off his foot.
function kickBall(r){
  if(r.phase==='rest'){
    Object.assign(player,{x:r.tee.x-1.15,z:.25,y:0,facing:-PI/2,vx:0,vz:0,vY:0,ground:true});state.yaw=-PI/2;state.pitch=-.04;state.zoom=1;
    r.phase='aim';r.clock=0;r.wind=(r.streak?rnd(-1,1):0)*min(4,r.streak);r.aim.visible=true;r.aim.position.set(r.tee.x,0,0);r.action='Hold this line';fx('switch');
    toast(r.wind?'Wind '+abs(r.wind).toFixed(1)+' to the '+(r.wind>0?'right':'left'):'No wind. Aim between the posts','flag',2200);
  }else if(r.phase==='aim'){r.phase='power';r.clock=0;r.action='Kick!';fx('switch')}
  else if(r.phase==='power'){
    const p=r.power,slip=p>.95?(r.turn>=0?1:-1)*.16:0,v=12+14.5*p,a=r.turn+slip,up=.72;
    r.fly={x:v*cos(up)*cos(a),y:v*sin(up),z:v*cos(up)*sin(a)};r.phase='flight';r.clock=0;r.judged=false;r.aim.visible=false;r.action='…';note(96,.16,0,'triangle',.16);fx('jump');
  }else return;
  eventControls();
}
function kickTick(r){
  const now=state.time,dt=clamp(now-(r.was??now),0,.05);r.was=now;r.clock+=dt;
  if(r.phase==='aim'||r.phase==='power'){
    if(hypot(player.x-r.tee.x,player.z)>4){setTee(r);return}
    if(r.phase==='aim'){r.turn=.2*sin(r.clock*2.1+.6);r.aim.rotation.y=-r.turn;r.aim.scale.x=.7}
    else{r.power=.5-.5*cos(r.clock*2.6);r.aim.scale.x=.35+1.35*r.power}
  }
  if(r.phase!=='flight')return;
  const b=r.ball3.position,f=r.fly,was=b.x;f.y-=9.81*dt;f.z+=(r.wind||0)*.55*dt;b.x+=f.x*dt;b.y+=f.y*dt;b.z+=f.z*dt;r.ball3.rotation.z-=dt*13;
  if(!r.judged&&was<goalAt&&b.x>=goalAt){
    r.judged=true;const good=b.y>goalBar+.1&&abs(b.z)<goalHalf-.05,far=r.yards;
    if(good){r.streak++;r.best=max(r.best,far);r.yards=min(60,far+5);toast('It’s good! '+far+' yards','check',2200);fx('stamp');for(let i=0;i<22;i++)note(700+((i*173)%900),.06,.02+i*.03,'square',.011)}
    else{r.streak=0;r.yards=20;toast(abs(b.z)<goalHalf?'Short! Under the bar':'Wide '+(b.z>0?'right':'left'),'info',2200);note(196,.2,0,'triangle',.07);note(147,.34,.16,'triangle',.07)}
    r.subtitle='Best kick '+(r.best?r.best+' yards':'to come');say('score',r.subtitle);
  }
  if(b.y<.2){
    if(!r.judged&&b.x<goalAt){r.judged=true;r.streak=0;r.yards=20;toast('Short! It never reached the posts','info',2200);note(147,.3,0,'triangle',.07)}
    b.y=.2;if(abs(f.y)<1.5||b.x>80){if(r.clock>2.6)setTee(r);f.x*=.9;f.z*=.9;f.y=0}else{f.y=-f.y*.45;f.x*=.6;f.z=f.z*.6+rnd(-1,1)}
  }
  if(r.clock>6)setTee(r);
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
  const bodies=Array(12),cloth=form('bandCloth',()=>new T.MeshLambertMaterial({vertexColors:true})),indexes=Array(12).fill(0);
  const instances=(geo,mat,n)=>{
    const m=new T.InstancedMesh(geo,mat,n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
    r.effect.add(m);return m;
  };
  for(let i=0;i<bodies.length;i++)bodies[i]=instances(bandPart(i),cloth,types.filter(v=>v===i).length);
  const legs=instances(bandPart(-1),cloth,count*2),shadows=instances(planeGeo,shadeMat,count);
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
