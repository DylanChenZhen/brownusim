// Salomon 101, the De Ciccio Family Auditorium: the biggest lecture room at Brown, with close to 600 seats and a balcony.
// From a photograph of a lecture there: a honey-coloured stage behind a dark arch with a painted sun over it, red side
// walls, a wide screen, and dark seats with wooden arms going down in three blocks. The slides are the game's own.
interiors.salomon={door:{x:41,z:-31.3},loc:'salomon',name:'Salomon DECI',icon:'book',subtitle:'Salomon 101 · slide 1 / 5',action:'Next slide',
  width:14.6,depth:19,height:11.6,build:buildDeci,inspect:deciAction};
const deciSlides=[
  ['Welcome to Salomon DECI','De Ciccio Family Auditorium','Salomon 101 · about 600 seats'],
  ['Shopping period','Try a class before you choose it.','Come early. The front rows fill up last.'],
  ['The Open Curriculum','Since 1969','Students are the architects of their own education.'],
  ['On this stage','Bill Nye · Jane Goodall · Nick Offerman','and a great many first lectures'],
  ['Rogers Hall','The older name of this building','79 Waterman Street, on the Main Green']
];
const deciRow=i=>-2+i*1.32,deciRake=z=>clamp((z+3)/15,0,1)*1.9,deciEdge=x=>-6.7+1.1*cos(clamp(x/8.4,-1,1)*PI/2),deciStage=.95;
const deciSteps=x=>abs(x)>6.4&&abs(x)<8.1;
// The floor climbs from the stage to the doors, and a few steps at either side go up to the stage.
function deciFloor(x,z){
  const edge=deciEdge(x);if(z<edge&&abs(x)<8.5)return deciStage;
  return deciSteps(x)&&z<edge+1.5?deciStage*(1-(z-edge)/1.5):deciRake(z);
}
const deciScreen=i=>form('deciSlide'+i,()=>new T.MeshBasicMaterial({map:texture(1024,576,(c,w,h)=>{
  const [head,line,small]=deciSlides[i]??['Professor Bruno','Office hours: always, on the Main Green','No questions about honey, please.'],fill=c.createLinearGradient(0,0,w,h);
  fill.addColorStop(0,'#2a6fb8');fill.addColorStop(1,'#173f86');c.fillStyle=fill;c.fillRect(0,0,w,h);c.fillStyle='#ffffff14';for(let k=0;k<7;k++){c.beginPath();c.moveTo(620+k*70,0);c.lineTo(660+k*70,0);c.lineTo(360+k*70,h);c.lineTo(320+k*70,h);c.fill()}
  c.fillStyle='#fdf8ea';c.textAlign='center';c.font='bold 84px Georgia,serif';c.fillText(head,w/2,232,w*.9);c.fillStyle='#ffc845';c.fillRect(w/2-90,276,180,6);c.fillStyle='#fdf8ea';c.font='46px Georgia,serif';c.fillText(line,w/2,350,w*.9);c.font='italic 34px Georgia,serif';c.fillText(small,w/2,412,w*.9);
  c.save();c.translate(w/2,500);c.scale(.6,.6);brownShield(c,0,0,52);c.restore();
})}));
// A golden face with straight and waving rays, and a cloud to each side.
const deciSun=()=>form('deciSun',()=>art(720,420,(c,w,h)=>{
  const x=w/2,y=205;
  const cloud=(X,Y,k)=>{for(const [f,d] of [['#6b5a4a',5],['#cdb999',0]]){c.fillStyle=f;for(const [a,b,r] of [[-52,6,24],[-24,-12,30],[10,-16,34],[42,-2,28],[66,12,20],[4,14,34],[-30,16,24],[36,18,24]]){c.beginPath();c.arc(X+a*k,Y+b*k,r*k+d,0,TAU);c.fill()}}
    c.strokeStyle='#8d7a62';c.lineWidth=3;for(const [a,b,r] of [[-20,0,18],[16,-4,20],[42,8,14]]){c.beginPath();c.arc(X+a*k,Y+b*k,r*k,PI*1.1,TAU*.98);c.stroke()}};
  for(let i=0;i<32;i++){const a=i*TAU/32,l=i%2?186:158,b=.075,bend=i%2?0:.09;c.fillStyle=i%2?'#c98b2c':'#e3ad47';c.strokeStyle='#5f3a17';c.lineWidth=2.5;c.beginPath();c.moveTo(x+sin(a-b)*92,y-cos(a-b)*92);c.quadraticCurveTo(x+sin(a-b+bend)*135,y-cos(a-b+bend)*135,x+sin(a)*l,y-cos(a)*l);c.quadraticCurveTo(x+sin(a+b+bend)*135,y-cos(a+b+bend)*135,x+sin(a+b)*92,y-cos(a+b)*92);c.fill();c.stroke()}
  c.fillStyle='#d99a3a';c.strokeStyle='#5f3a17';c.lineWidth=5;c.beginPath();c.arc(x,y,96,0,TAU);c.fill();c.stroke();c.fillStyle='#efbf62';c.beginPath();c.ellipse(x-10,y-8,70,78,0,0,TAU);c.fill();
  c.fillStyle='#d47a4a';for(const s of [-1,1]){c.beginPath();c.arc(x+s*48,y+26,17,0,TAU);c.fill()}
  for(const s of [-1,1]){c.strokeStyle='#5f3a17';c.lineWidth=7;c.beginPath();c.arc(x+s*36,y-16,25,PI*1.15,PI*1.85);c.stroke();c.fillStyle='#fbf0d2';c.beginPath();c.ellipse(x+s*36,y-14,17,9,0,0,TAU);c.fill();c.fillStyle='#3a2413';c.beginPath();c.arc(x+s*36,y-14,7,0,TAU);c.fill()}
  c.lineWidth=6;c.beginPath();c.moveTo(x-5,y-18);c.quadraticCurveTo(x-18,y+22,x+6,y+24);c.stroke();c.fillStyle='#a8452f';c.beginPath();c.moveTo(x-28,y+50);c.quadraticCurveTo(x,y+38,x+28,y+50);c.quadraticCurveTo(x,y+72,x-28,y+50);c.fill();
  cloud(112,96,1);cloud(604,88,1.05);cloud(150,322,.95);cloud(578,316,1.1);
},true));
function buildDeci(r){
  r.spawn=14;r.angle=-.03;r.lift=1.5;r.floorAt=deciFloor;
  const g=r.geometry,w=r.width,d=r.depth,h=r.height,arch='#33201d',ochre='#c1914d',wood='#8a4527',red='#b23a2c',honey='#d39a55',carpet='#6d2c30',seat='#24363c',arm='#b5672f',glow=form('deciGlow',()=>new T.MeshBasicMaterial({color:'#ffe3ab'}));
  // ---------- The room: a carpet that climbs, ochre walls over wood, a dark ceiling with lights
  box(g,carpet,0,-.1,-5,w*2,.2,28);
  const slope=box(g,carpet,0,.85,4.5,w*2,.2,hypot(15,1.9)+.02);slope.rotation.x=-Math.atan2(1.9,15);box(g,carpet,0,1.8,15.5,w*2,.2,7.1);
  box(g,'#2c2430',0,h+.1,0,w*2,.2,d*2);
  for(const s of [-1,1]){
    box(g,ochre,s*(w+.15),h/2,0,.3,h,d*2);box(g,wood,s*(w-.03),1.9,4,.16,3.8,30);box(g,arch,s*(w-.06),3.86,4,.3,.16,30);
    for(let i=0;i<8;i++){const z=-5+i*3.1;box(g,'#a97a3b',s*(w-.02),6.9,z,.12,5.4,.18);box(g,'#d9ae6b',s*(w-.02),6.9,z+1.55,.05,4.6,2.3)}
    // Speakers hang beside the arch, over a screen for the side blocks.
    box(g,'#d6d2c6',s*11.9,7.3,-6.6,1.1,1,.9);for(let i=0;i<4;i++)box(g,'#e6e2d6',s*11.9,6.5-i*.42,-6.6+i*.09,1.1,.38,.8).rotation.x=.08*i;
    for(let i=0;i<4;i++)cyl(g,glow,s*(w-.25),5,1+i*3.8,.14,.42,.14,10);
    // Brass letters of the name of the room over the doors at the back.
    const door=group(g,s*8.4,1.9,d-.2,PI);doorway(door,0,0,'SALOMON 101');
  }
  box(g,ochre,0,h/2,d+.12,w*2,h,.24);box(g,wood,0,3.6,d-.03,w*2,3.6,.12);
  plane(group(g,0,0,d-.16,PI),label('DE CICCIO FAMILY AUDITORIUM','#ffd98d','#3a221c',50,1000),0,4.72,0,7.6,.96);
  for(let j=0;j<4;j++)for(let i=-3;i<=3;i++)cyl(g,glow,i*3.8,h-.03,-4+j*4.3,.2,.06,.2,10);
  for(let j=0;j<3;j++)box(g,'#3b3140',0,h-.35,-2+j*5,w*2,.5,.5);
  // ---------- The balcony over the last rows
  box(g,arch,0,6.55,15.8,w*2,.5,6.4);box(g,wood,0,6.95,12.7,w*2,1.3,.24);box(g,'#c98d4c',0,7.64,12.7,w*2,.12,.4);for(let i=-4;i<=4;i++)box(g,'#a8612f',i*3.1,6.95,12.56,2.7,.86,.06);
  for(let i=-12;i<=12;i++){if(abs(i)<1)continue;box(g,seat,i*1.1,7.7,14.6,.95,1,.18);if((i*7+40)%3===0)student(g,i*1.1,14.2,PI,0,true).g.position.y=6.98}
  for(let i=-3;i<=3;i++)cyl(g,glow,i*3.6,6.28,15.6,.2,.05,.2,10);
  // ---------- The stage
  const lip=[];for(let i=0;i<=16;i++){const x=-8.4+i*1.05;lip.push([x,deciEdge(x)])}
  for(let i=0;i<16;i++){
    const [x,z]=lip[i],[X,Z]=lip[i+1],m=(x+X)/2,e=(z+Z)/2,a=Math.atan2(z-Z,X-x),l=hypot(X-x,Z-z)+.03;
    box(g,honey,m,deciStage-.06,(e-15.6)/2,1.06,.12,e+15.6);box(g,'#3b201b',m,deciStage/2-.05,e-.09,l,deciStage-.1,.16).rotation.y=a;box(g,'#8c4a2a',m,deciStage-.04,e+.03,l,.14,.2).rotation.y=a;
    if(!deciSteps(m))roomBlock(r,m,e-.12,1.06,.3,1);
  }
  for(let i=-9;i<=9;i++)box(g,'#b87f3f',i*.9,deciStage+.003,-10.8,.03,.012,9);
  for(const s of [-1,1])for(let i=0;i<4;i++)box(g,i%2?honey:'#c28a48',s*7.25,(deciStage-i*.24)/2,deciEdge(7.25)+.2+i*.38,1.7,deciStage-i*.24,.4);
  // The dark arch round it, and the sun.
  for(const s of [-1,1]){box(g,arch,s*11.6,h/2,-7.9,6.2,h,1);box(g,'#4a2d26',s*8.75,4.1,-7.36,.5,8.2,.5);roomBlock(r,s*11.6,-7.7,6.4,1.6,h)}
  box(g,arch,0,9.75,-7.9,w*2,3.9,1);box(g,'#4a2d26',0,8,-7.36,18,.5,.5);
  {const sun=plane(g,deciSun(),0,8.75,-7.05,6.2,3.62);sun.renderOrder=2}
  // Red walls that draw together towards a back wall of wood panels, under a white ceiling.
  for(const s of [-1,1]){
    const a=Math.atan2(1.7,7.2);box(g,red,s*7.65,4.6,-11.8,.24,7.6,7.7).rotation.y=s*a;box(g,'#c9573c',s*7.3,2.1,-12.6,.2,2.3,1.3).rotation.y=s*a;
    for(const [z,x] of [[-9,8.6],[-11,8.15],[-13,7.7],[-15,7.2]])roomBlock(r,s*(x+.4),z,1.1,2.1,6);
    // Curtains, gathered by a tie.
    for(let j=0;j<8;j++){const x=s*(8.1-j*.27),c=j%2?'#3d3a2b':'#545038';box(g,c,x,5.6,-8.75+.1*(j%2),.3,5.2,.3);rod(g,c,[x,3.05,-8.7],[s*(8.05-j*.13),2.2,-8.7],.17,.11,6);rod(g,c,[s*(8.05-j*.13),2.2,-8.7],[s*(8.1-j*.2),.95,-8.7],.12,.17,6)}
    box(g,'#7a7048',s*7.6,2.2,-8.7,1.2,.16,.42);roomBlock(r,s*7.6,-8.7,1.3,.6,3);
  }
  box(g,'#6e2f20',0,4.6,-15.3,14.4,7.6,.2);for(let i=-3;i<=3;i++)for(let j=0;j<4;j++)box(g,['#8d4128','#7c3622','#994a2d'][(i+j*2+9)%3],i*2.02,1.85+j*1.75,-15.17,1.92,1.65,.08);
  roomBlock(r,0,-15.6,20,1,h);
  box(g,'#e9e2ee',0,8.3,-11.6,16.6,.2,7.4);for(const z of [-9.6,-10.6])box(g,'#3a3348',0,8.18,z,8-(z<-10?1.4:0),.06,.26);for(let i=-2;i<=2;i++)for(const z of [-9.3,-12.4])cyl(g,glow,i*2.9,8.19,z,.2,.04,.2,10);
  // Screens. Their picture changes, so they stay out of the batch.
  box(g,'#17171c',0,5.35,-15,8.9,5.06,.12);r.screens=[plane(r.effect,deciScreen(0),0,5.35,-14.92,8.6,4.84)];
  for(const s of [-1,1]){box(g,'#17171c',s*11.6,3.75,-7.28,3,1.75,.12);r.screens.push(plane(r.effect,deciScreen(0),s*11.6,3.75,-7.2,2.84,1.6))}
  // Blue banners with the arms, flags, two armchairs at a small table, and the lectern.
  const banner=form('deciBanner',()=>art(180,420,(c,W,H)=>{c.fillStyle='#1d3a63';c.fillRect(0,0,W,H);brownShield(c,W/2,150,46);c.fillStyle='#fbf4e4';c.textAlign='center';c.font='bold 34px Georgia,serif';c.fillText('BROWN',W/2,262)}));
  for(let i=-2;i<=2;i++){box(g,'#9aa0a6',i*1.24,2,-14.5,1.2,2.14,.05);plane(g,banner,i*1.24,2,-14.46,1.17,2.1)}
  const flag=(x,z,draw)=>{const f=group(g,x,deciStage,z,.35);cyl(f,goldMat,0,.05,0,.24,.1,.27,12);cyl(f,'#d9b260',0,1.3,0,.028,2.6);ball(f,goldMat,0,2.64,0,.07);for(let k=0;k<4;k++)draw(f,k)};
  flag(-6.1,-12.9,(f,k)=>{for(let j=0;j<6;j++)box(f,j%2?'#f3eee2':'#b3262f',.1+k*.13,1.9-j*.2-k*.05,(k%2)*.06,.13,.2,.05);if(k<3)box(f,'#25396b',.1+k*.13,2.16-k*.05,(k%2)*.06,.135,.42,.06)});
  flag(-5.2,-13.5,(f,k)=>{box(f,k===1?'#e9c55d':'#f3eee2',.1+k*.13,1.66-k*.05,(k%2)*.06,.13,1.3,.05)});flag(-4.3,-14,(f,k)=>{box(f,k===1?'#c0272d':'#4e2e22',.1+k*.13,1.66-k*.05,(k%2)*.06,.13,1.3,.05)});roomBlock(r,-5.2,-13.5,2.6,1.3,2.8);
  box(g,'#4a4038',1.6,deciStage+.02,-10.4,4.4,.03,2.8);for(let i=0;i<6;i++)box(g,i%2?'#8d8272':'#2c2624',1.6,deciStage+.03,-11.6+i*.47,4.4,.03,.2);
  for(const s of [-1,1]){const c=group(g,1.6+s*1.25,deciStage,-10.6,-s*.5);box(c,'#c9a557',0,.42,0,.95,.34,.9);box(c,'#d8b767',0,.95,-.38,.95,.9,.2);for(const k of [-1,1]){box(c,'#c9a557',k*.5,.62,0,.16,.5,.9);for(const z of [-.36,.36])box(c,'#2c1a14',k*.42,.12,z,.09,.25,.09)}roomBlock(r,1.6+s*1.25,-10.6,1.3,1.2,1.4)}
  cyl(g,'#3a201a',1.6,deciStage+.62,-10.6,.38,.05,.38,16);cyl(g,'#3a201a',1.6,deciStage+.3,-10.6,.05,.62,.2);for(const s of [-1,1])cyl(g,'#dcebee',1.6+s*.13,deciStage+.74,-10.6,.05,.18,.045);
  const desk=group(g,-4.2,deciStage,-8.6,.12);box(desk,'#17171c',0,.6,0,1.35,1.2,.62);box(desk,'#2b2b33',0,1.24,-.02,1.5,.08,.8).rotation.x=.16;rod(desk,'#1b1b1f',[-.3,1.25,-.1],[-.22,1.62,-.34],.018);ball(desk,'#1b1b1f',-.22,1.64,-.35,.05);
  plane(desk,deciScreen(0),0,.66,.32,1.12,.72);roomBlock(r,-4.2,-8.6,1.5,.9,1.4);
  const teacher=student(g,-4.3,-9.65,.18,0);teacher.g.position.y=deciStage;teacher.hands[1].rotation.set(-1.5,0,.35);roomBlock(r,-4.3,-9.65,.8,.8,2);
  // ---------- The seats: a wide block between two aisles, and one along each wall. Students leave a few free.
  for(let i=0;i<10;i++){
    const z=deciRow(i),y=deciRake(z),chair=(x,n)=>{
      box(g,seat,x,y+.98,z+.44,1,.86,.17).rotation.x=.14;box(g,'#1b2a30',x,y+.46,z+.4,.9,.5,.12);
      const taken=(n*5+i*7+floor(n*i/3))%4===0;
      if(taken){box(g,seat,x,y+.52,z,.92,.18,.86);student(g,x,z-.02,PI,0,true).g.position.y=y+.03}else box(g,'#2f474e',x,y+.72,z+.24,.92,.74,.16).rotation.x=.12;
    },arms=(x,end)=>{box(g,arm,x,y+.93,z+.02,.11,.09,.78);box(g,end?arm:'#1b2a30',x,y+.45,z+.16,end?.1:.06,.9,end?.72:.3)};
    for(let k=0;k<10;k++)chair((k-4.5)*1.09,k);for(let k=0;k<=10;k++)arms((k-5)*1.09,k%10===0);
    for(const s of [-1,1]){for(let k=0;k<5;k++)chair(s*(8.55+k*1.09),k+(s>0?11:20));for(let k=0;k<=5;k++)arms(s*(8+k*1.09),!k);box(g,glow,s*7.95,y+.2,z+.1,.03,.07,.16)}
  }
  const long=deciRow(9)-deciRow(0)+1.5,mid=(deciRow(9)+deciRow(0))/2+.1;roomBlock(r,0,mid,11.1,long,3);for(const s of [-1,1])roomBlock(r,s*11.2,mid,6.6,long,3);
  // Light: warm on the stage, blue from above, low over the seats.
  roomLamp(r,0,6.6,-9.4,'#ffd9a0',46,17);roomLamp(r,-5.6,7.4,-12.6,'#5a6cff',34,11);roomLamp(r,5.6,7.4,-12.6,'#7a5cff',34,11);roomLamp(r,0,8.6,3,'#ffc98c',38,22);roomLamp(r,0,5.2,15,'#ffd6a2',20,12);
  r.slide=0;r.update=()=>{
    const up=player.z<deciEdge(player.x)&&abs(player.x)<8.5;if(up===r.onStage)return;
    r.onStage=up;r.action=up?'Give a lecture':'Next slide';eventControls();
  };
}
function showSlide(r,i){for(const s of r.screens)s.material=deciScreen(i)}
// From the seats the slides go on; on the stage Bruno holds the lecture.
function deciAction(r){
  if(r.onStage){
    r.lectures=(r.lectures||0)+1;showSlide(r,9);r.subtitle='Salomon 101 · Professor Bruno';say('score',r.subtitle);fx('stamp');
    toast(['Good morning, class. Welcome to Bears 101.','Next week: hibernation. There is no homework.','Any questions? No? Class dismissed!'][(r.lectures-1)%3],'book',2600);
    for(let i=0;i<14;i++)note(900+((i*137)%700),.05,.02+i*.045,'square',.012);
    return;
  }
  r.slide=(r.slide+1)%deciSlides.length;showSlide(r,r.slide);r.subtitle='Salomon 101 · slide '+(r.slide+1)+' / '+deciSlides.length;say('score',r.subtitle);fx('switch');
}
