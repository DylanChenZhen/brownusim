// ---------- The title page
// The live campus is the picture on a sheet of paper. The sheet's torn edge and the lettering are shapes that stand in
// the world a step behind Bruno, so he is in front of both, with his feet on the paper where the buttons are. Only
// the words and the buttons are part of the page. Everything here is made in openTitle() and gone after endTitle().
const titleFov=50,titleSpot={x:4.6,z:0},bearTall=2.62;
// Any #address goes straight to the game: #online, and #green for whoever wants to skip this page.
const wantsTitle=()=>!location.hash;
// League Spartan at weight 850, 1320 units to a capital: how wide each letter is, and its outline.
const titleLetters={
  B:[1146,'M81 1320H580Q695 1320 793 1288Q890 1256 950 1184Q1009 1113 1009 995Q1009 919 981 860Q953 800 905 762Q857 724 795 708Q851 701 899 677Q947 654 983 614Q1019 574 1039 515Q1060 456 1060 377Q1060 265 1007 180Q954 95 857 48Q759 0 622 0H81ZM449 291H521Q569 291 603 303Q636 315 654 342Q672 369 672 414Q672 484 631 508Q591 532 520 532H449ZM449 817H516Q557 817 586 827Q614 838 629 863Q645 888 645 927Q645 991 610 1010Q575 1029 514 1029H449Z'],
  R:[1223,'M59 1320H639Q758 1320 850 1270Q941 1220 993 1127Q1045 1035 1045 907Q1045 780 1003 702Q961 623 902 584Q843 545 793 535L1110 0H698L423 506H427V0H59ZM427 756H506Q565 756 616 784Q668 812 668 895Q668 978 618 1005Q568 1033 509 1033H427Z'],
  U:[1289,'M798 1320H1165V514Q1165 351 1102 230Q1039 109 917 43Q795 -24 619 -24Q443 -24 321 43Q198 109 135 230Q72 351 72 514V1320H439V534Q439 457 459 407Q480 357 520 333Q560 309 619 309Q678 309 718 333Q757 357 777 407Q798 457 798 534Z'],
  N:[1494,'M408 985L436 981V0H68V1320H566L1020 342L992 337V1320H1360V0H859Z'],
  O:[1506,'M422 661Q422 567 460 489Q499 412 568 366Q636 320 728 320Q821 320 890 366Q959 412 997 489Q1035 567 1035 661Q1035 755 997 832Q959 909 890 956Q821 1002 728 1002Q636 1002 568 956Q499 909 460 832Q422 755 422 661ZM39 661Q39 805 91 930Q143 1054 237 1147Q330 1240 456 1292Q582 1344 728 1344Q877 1344 1003 1292Q1129 1240 1222 1147Q1315 1054 1367 930Q1418 805 1418 661Q1418 516 1368 392Q1318 267 1226 174Q1134 80 1008 28Q881 -24 728 -24Q572 -24 445 28Q318 80 227 174Q136 267 88 392Q39 516 39 661Z'],
  '’':[501,'M149 732L67 796Q90 806 133 837Q177 868 213 912Q249 955 249 1006Q240 996 216 991Q192 986 169 986Q116 986 69 1027Q21 1069 21 1162Q21 1258 79 1314Q137 1370 221 1370Q307 1370 364 1310Q421 1249 421 1130Q421 1032 383 953Q345 874 283 819Q221 763 149 732Z'],
  S:[1153,'M587 1344Q714 1344 812 1317Q910 1289 970 1258Q1030 1228 1044 1217L870 922Q854 934 814 956Q775 978 725 995Q676 1012 628 1012Q570 1012 532 995Q494 978 494 938Q494 911 514 889Q535 867 582 845Q629 823 708 795Q785 769 849 732Q913 695 960 645Q1008 594 1034 528Q1061 462 1061 378Q1061 271 1016 194Q972 117 897 69Q822 21 730 -1Q637 -24 541 -24Q397 -24 284 8Q171 40 101 77Q32 114 16 129L197 436Q208 427 244 407Q280 387 331 365Q382 343 437 328Q493 312 542 312Q611 312 645 334Q678 356 678 396Q678 424 657 448Q636 472 587 497Q537 522 450 553Q365 585 289 635Q213 685 166 764Q118 843 118 961Q118 1081 185 1166Q251 1252 359 1298Q466 1344 587 1344Z'],
  W:[1929,'M1524 0H1088L895 813H959L765 0H326L12 1320H435L572 486H567L795 1320H1058L1286 486H1281L1418 1320H1841Z']
};
// The outline as rings of close-set points, `step` units apart, each starting at a corner where it has one.
function letterRings(d,step){
  const rings=[];let ring,x=0,y=0;
  const to=(X,Y)=>{if(X===x&&Y===y)return;const n=max(1,round(hypot(X-x,Y-y)/step)),a=x,b=y;for(let i=1;i<=n;i++)ring.push([lerp(a,X,i/n),lerp(b,Y,i/n)]);x=X;y=Y};
  for(const [,k,rest] of d.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)){
    const n=rest.trim().split(/[ ,]+/).map(Number);
    if(k==='M'){rings.push(ring=[[x=n[0],y=n[1]]])}
    else if(k==='L')to(n[0],n[1]);else if(k==='H')to(n[0],y);else if(k==='V')to(x,n[0]);else if(k==='Z')to(...ring[0]);
    else{const a=x,b=y,m=max(2,round(hypot(n[2]-a,n[3]-b)/step));for(let i=1;i<=m;i++){const t=i/m,s=1-t;ring.push([s*s*a+2*s*t*n[0]+t*t*n[2],s*s*b+2*s*t*n[1]+t*t*n[3]])}x=n[2];y=n[3]}
  }
  return rings;
}
// Flat shapes in the pixels of the page, one over the other in the order they are laid down. They cover the world
// behind them, whatever stands there, and leave their own distance for Bruno and for the pen (inkPass).
class Cutout{
  constructor(){this.at=[];this.color=[];this.index=[];this.tint=new T.Color()}
  points(p,color){
    const n=this.at.length/3;this.tint.set(color);
    for(const [x,y] of p){this.at.push(x,-y,0);this.color.push(this.tint.r,this.tint.g,this.tint.b)}
    return n;
  }
  shape(p,color,holes=[]){
    // Rings end on the point where they began, which counts only once here.
    const open=r=>r.slice(0,-1),v=r=>open(r).map(q=>new T.Vector2(q[0],q[1])),n=this.points(open(p).concat(...holes.map(open)),color);
    for(const f of T.ShapeUtils.triangulateShape(v(p),holes.map(v)))this.index.push(n+f[0],n+f[1],n+f[2]);
  }
  // Pulls of the nib come as the left side and then the right side backwards.
  strokes(list,color){
    for(const p of list){const n=this.points(p,color),k=p.length;for(let i=0;i<k/2-1;i++)this.index.push(n+i,n+i+1,n+k-1-i,n+i+1,n+k-2-i,n+k-1-i)}
  }
  flick(x,y,dx,dy,w,color){
    const p=[];for(const s of [1,-1])for(let i=0;i<=5;i++){const t=(s>0?i:5-i)/5;p.push([x+dx*t,y+dy*t+s*w*2*t*(1-t)])}
    this.strokes([p],color);
  }
  mesh(order){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.at,3));g.setAttribute('color',new T.Float32BufferAttribute(this.color,3));g.setIndex(this.index);
    const m=new T.Mesh(g,titlePaint);m.renderOrder=order;m.frustumCulled=false;return m;
  }
}
const titlePaint=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide,depthFunc:T.AlwaysDepth});
titlePaint.defines={MOVES:''}; // Paper and letters carry no print of the world: see ink.js.
// The two words, cut out by hand and set to one width, in the box where the page has its heading.
function drawLettering(box){
  const c=new Cutout(),words=['BRUNO’S','BROWN'],cream='#fffaf0',wide=w=>[...w].reduce((n,l)=>n+titleLetters[l][0]*(l==='’'?.86:.965),0)/1320;
  // Capital heights that fill the width, unless the box is too low for that.
  const sizes=words.map(w=>1/wide(w)),gap=.12,fit=min(box.width*.985,box.height*.95/(sizes[0]+sizes[1]+gap*sizes[0])),r=penRandom(77);
  let y=box.top+(box.height-fit*(sizes[0]+sizes[1]+gap*sizes[0]))*.25;const right=box.left+fit;
  const letters=[];
  words.forEach((word,row)=>{
    const cap=sizes[row]*fit,k=cap/1320;let x=box.left;
    [...word].forEach((l,i)=>{
      const [w,d]=titleLetters[l],lean=(r()-.5)*.05,dx=(r()-.5)*cap*.02,dy=(r()-.5)*cap*.05,red=l==='’';
      const middle=[x+w*k/2,y+cap/2],rings=letterRings(d,max(9,2.2/k)).map(ring=>ring.map(([u,v])=>{
        const X=(u-w/2)*k,Y=(660-v)*k;return [middle[0]+dx+X*cos(lean)-Y*sin(lean),middle[1]+dy+X*sin(lean)+Y*cos(lean)];
      }));
      // The outer ring first.
      const span=q=>max(...q.map(p=>p[0]))-min(...q.map(p=>p[0]));rings.sort((a,b)=>span(b)-span(a));
      letters.push({rings,cap,red,seed:row*10+i});x+=w*k*(red?.86:.965);
    });
    y+=cap+gap*sizes[0]*fit;
  });
  const shift=(p,s)=>p.map(q=>[q[0]+s,q[1]+s]);
  // One dark block behind all of it, with the brush running dry along its foot.
  for(const {rings:[outer,...holes],cap} of letters)for(let s=cap*.085;s>0;s-=max(1.2,cap*.014))c.shape(shift(outer,s),inkColor,holes.map(h=>shift(h,s)));
  for(const {rings:[outer],cap} of letters)for(let i=0;i<9;i++){
    const q=outer[floor(r()*outer.length)];c.flick(q[0]+cap*.05,q[1]+cap*.06,cap*(.09+r()*.08),cap*(.02+r()*.05),cap*.012,inkColor);
  }
  for(const {rings,cap,red,seed} of letters){
    const [outer,...holes]=rings,edge=cap*.024;
    c.shape(outer,red?'#c00404':cream,holes);
    // Shade in a corner or two: short leaning strokes that stay inside.
    const low=max(...outer.map(p=>p[1])),left=min(...outer.map(p=>p[0]));
    if(!red)for(let j=0;j<2;j++){
      const X=left+cap*(.1+j*.52+r()*.06),n=5+floor(r()*4);
      for(let i=0;i<n;i++){const a=[X+i*cap*.026,low-cap*.035],h=cap*(.1+.07*sin(i*7.7)+.05*r());if(inRing(outer,a)&&inRing(outer,[a[0]+h*.62,a[1]-h])&&!holes.some(q=>inRing(q,[a[0]+h*.4,a[1]-h*.7])))c.flick(a[0],a[1],h*.62,-h,cap*.008,'#6b5a50')}
    }
    rings.forEach((ring,i)=>c.strokes(dryPulls(ring,{w:edge*1.5,seed:seed*7+i,unit:max(1,cap*.017),gaps:.7,over:1.5}),inkColor));
    // The pen goes round a second time, thinner and a little off.
    c.strokes(dryPulls(outer.map(q=>[q[0]-edge*.55,q[1]-edge*.7]),{w:edge*.55,seed:seed*7+5,unit:max(1,cap*.02),gaps:1.6}),inkColor);
  }
  return {mesh:c.mesh(8),right};
}
const inRing=(ring,[x,y])=>{let on=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[p,q]=ring[j];if(b>y!==q>y&&x<(p-a)*(y-b)/(q-b)+a)on=!on}return on};
// The paper from its torn edge down, long enough to cover the page while it slides.
function drawSheet(w,h,edge){
  const c=new Cutout(),wave=penNoise(31),at=[];
  for(let x=-40;x<=w+40;x+=8)at.push([x,edge+(x/w-.5)*h*.014+wave(x*.0042+3)*h*.009+wave(x*.019)*1.6]);
  c.shape([...at,[w+40,h*2.3],[-40,h*2.3],at[0]],paperColor);
  const unit=clamp(h/500,1,1.7);
  c.strokes(dryPulls(at,{w:2.6*unit,seed:12,unit:2*unit,gaps:.5}),inkColor);
  c.strokes(dryPulls(at.map(([x,y])=>[x,y+4.5*unit+wave(x*.006)*3]).slice(floor(at.length*.06),floor(at.length*.45)),{w:1.2*unit,seed:14,unit:2*unit,gaps:1.4}),inkColor);
  c.strokes(dryPulls(at.map(([x,y])=>[x,y-4*unit-wave(x*.005+9)*3]).slice(floor(at.length*.52)),{w:1.1*unit,seed:17,unit:2*unit,gaps:1.6}),inkColor);
  const r=penRandom(5);
  for(const u of [.08,.36,.47,.93])for(let i=0;i<6;i++){const p=at[floor(u*at.length)+i];if(p)c.flick(p[0]-i*3.4,p[1]+3+13*unit,7+r()*4,-(9+r()*5)*unit,.9*unit,'#8d7a68')}
  return c.mesh(7);
}

// ---------- Opening, leaving
const hasProgress=()=>prefs.visited.some(id=>id!=='main')||treasures()>0;
function openTitle(){
  if(state.title||state.activity)return;
  const later=$('loading').hidden;
  if(later){leaveTrips();if(player.fall)endFall();closePanel()}
  // From the game, remember everything about where he stands.
  const {x,y,z,facing,ground}=player,{yaw,pitch,zoom,mode,liftTo}=state;
  const t=state.title={t:0,later,back:{player:{x,y,z,facing,ground},state:{yaw,pitch,zoom,liftTo},mode,where:state.loc,far:hypot(x-titleSpot.x,z-titleSpot.z)>1||mode>0},
    sheet:group(scene),paper:null,name:null,stale:true,leave:0,moved:false,since:0,look:{x:0,y:0},aim:{x:0,y:0},pointer:null,want:'',does:'',how:0,cheer:-9,spin:0,wore:wearing,eye:new T.Vector3(),turn:new T.Quaternion()};
  if(mode)setMode(0,true);
  Object.assign(player,{...titleSpot,y:0,ground:true,vx:0,vy:0,vY:0,vz:0,speed:0,forward:0,lift:0});
  Object.assign(state,{locked:true,near:null,classmate:null,zoom:1});
  trail.visible=false;$('action').hidden=true;clearTimeout(toastTimeout);$('notice').classList.remove('show');
  document.body.classList.add('titled');$('scene').inert=true;
  const page=$('title');page.hidden=false;
  page.innerHTML=`<h1 id="titleName">Bruno’s Brown</h1><div id="titleBear" aria-hidden="true"></div>
    <div id="titlePage"><div class="titleMain"><button id="titlePlay" class="primary"></button><button id="titleLook" class="sub">${icon('hanger',20)}Customize Bruno</button><button id="titleOnline" class="sub"></button></div>
      <p id="titleSay"></p>
      <div class="titleMore"><button id="titleBoards">${icon('medal',17)}Leaderboards</button><button id="titleTour">${icon('flag',17)}Tour campus</button><button id="titleSettings">${icon('settings',17)}Settings</button><button id="titleSound"></button></div></div>`;
  $('titlePlay').onclick=leaveTitle;$('titleLook').onclick=()=>wardrobePanel(0);$('titleOnline').onclick=friendsPanel;
  $('titleBoards').onclick=boardsPanel;$('titleTour').onclick=()=>beginEvent(TOUR);$('titleSettings').onclick=settingsPanel;
  $('titleSound').onclick=()=>{toggleSound();titleWords()};
  // Bruno minds what the player is looking at.
  for(const type of ['pointerover','focusin'])page.addEventListener(type,e=>{const b=e.target.closest('button');t.want=b?b.id:'';t.since=0});
  page.onpointermove=page.onpointerdown=e=>{t.pointer={x:e.clientX,y:e.clientY};t.since=0};
  page.addEventListener('pointerdown',()=>{if(t.leave)endTitle()},true);
  $('titleBear').onclick=()=>{t.cheer=state.time+1.1;t.want='';note(330,.12,0,'triangle',.06);note(494,.16,.07,'triangle',.05)};
  t.sizes=new ResizeObserver(()=>t.stale=true);for(const id of ['title','titlePage'])t.sizes.observe($(id));
  titleWords();refreshSun();visibilityCache.x=Infinity;
  // Enter plays at once. Nothing is ringed until somebody uses the keyboard.
  $('titlePlay').focus({preventScroll:true,focusVisible:false});t.want='';
}
// What the page says: it changes with progress and sound, and after any panel.
function titleWords(){
  const t=state.title;if(!t)return;
  const on=t.later||hasProgress(),last=prefs.visited.filter(id=>id!=='main').at(-1),place=last&&placeById(last);
  inputText('titlePlay',e=>e.innerHTML=icon('play',20)+'<span>'+(on?'Continue':'Play')+'</span>'+(touch&&state.input==='touch'?'':keyChip('Enter','A')));
  $('titleOnline').innerHTML=icon(party.joined?'paw':'globe',20)+(party.joined?'Your group':roomKey?'Play together':'Play online');
  const found=prefs.visited.length,facts=[prefs.stamps.length&&prefs.stamps.length+' of '+events.length+' traditions',found>1&&found+' of '+locations.length+' places'].filter(Boolean).join(' · ');
  say('titleSay',!on?'You’re the bear. Walk, ride, glide or swing around College Hill.':
    (t.later?'Where you left off: '+(t.back.where||'Main Green'):place?'Last find: '+place.name:'Welcome back')+(facts?' · '+facts:''));
  $('titleSound').innerHTML=icon(prefs.sound?'sound':'muted',17)+'Sound '+(prefs.sound?'on':'off');$('titleSound').setAttribute('aria-pressed',prefs.sound);
}
// Play: back to where he stood. On the Main Green the camera draws back behind him; from anywhere else the paper covers
// the page and comes down on the other side. Any key, click or button cuts it short.
function leaveTitle(){
  const t=state.title;if(!t||t.leave)return;
  fx('open');if(!prefs.motion){endTitle();return}
  t.leave=1e-6;t.eye.copy(camera.position);t.turn.copy(camera.quaternion);t.faced=player.facing;$('title').classList.add('leaving');
  if(!t.back.far){titleBack(t);return}
  // Another sheet, in front of him, for the change of place.
  t.cover=t.paper.clone();t.cover.renderOrder=10;t.sheet.add(t.cover);
}
function titleBack(t){
  if(t.returned)return;t.returned=true;
  const {back}=t;if(back.mode)setMode(back.mode,true);
  Object.assign(player,back.player);Object.assign(state,back.state);
  player.facing=t.leave&&!back.far?t.faced:back.player.facing;refreshSun();visibilityCache.x=Infinity;
}
function endTitle(){
  const t=state.title;if(!t)return;
  t.leave=0;titleBack(t);state.title=null;state.locked=false;
  t.sizes.disconnect();for(const m of [t.paper,t.name])m?.geometry.dispose();t.sheet.removeFromParent();
  avatar.traverse(o=>o.renderOrder=0);titleLamp(0);camera.near=.32;camera.updateProjectionMatrix();
  document.body.classList.remove('titled');$('scene').inert=false;$('title').hidden=true;$('title').innerHTML='';$('title').className='';
  clearInput();hintMode();mapTime=-1;act.still=0;
  if(state.panel)focusBefore=$('scene');else $('scene').focus({preventScroll:true});
}

// ---------- The live picture
// Lay out the page: the heading gives the box for the letters, the buttons give the edge of the paper, and #titleBear
// is where he stands, head to foot.
function layTitle(t){
  t.stale=false;
  const w=innerWidth,h=innerHeight,name=$('titleName').getBoundingClientRect(),page=$('titlePage').getBoundingClientRect(),bear=$('titleBear').getBoundingClientRect();
  for(const m of [t.paper,t.name])if(m){m.geometry.dispose();m.removeFromParent()}
  const edge=page.top-max(12,h*.026),letters=drawLettering(name);
  t.paper=drawSheet(w,h,edge);t.name=letters.mesh;t.sheet.add(t.paper,t.name);
  Object.assign(t,{w,h,edge,f:h/2/Math.tan(titleFov*PI/360),bear:{x:bear.left+bear.width/2,foot:bear.bottom,tall:bear.height},
    // The tower of Sayles Hall shows between the lettering and the bear, or over the middle of a narrow page.
    hall:w>h?(letters.right+bear.left+bear.width*.2)/2:w*.5});
}
// The camera that puts his feet on his mark and the tower of Sayles Hall where the page wants it. He keeps his place while it
// drifts around him.
const titleHall={x:36,z:2.75};
function titleView(t,time){
  const {w,h,f,bear}=t,far=bearTall*f/bear.tall,horizon=t.edge-h*.045,p=Math.atan((horizon-h/2)/f);
  const rx=(bear.x-w/2)/f,ry=(h/2-bear.foot)/f,y=ry*cos(p)+sin(p),z=ry*sin(p)-cos(p);
  const foot=V(titleSpot.x,elevation(titleSpot.x,titleSpot.z),titleSpot.z),drift=prefs.motion?.05*sin(time*.13)+t.look.x*.018:0;
  let yaw=-PI/2;const eye=V();
  for(let i=0;i<8;i++){
    eye.set(rx*cos(yaw)+z*sin(yaw),y,z*cos(yaw)-rx*sin(yaw)).multiplyScalar(-far).add(foot);
    yaw=atan2(eye.x-titleHall.x,eye.z-titleHall.z)+Math.atan((t.hall-w/2)/f)+drift;
  }
  return {eye,yaw,pitch:p,far,foot};
}
// Each frame, once the game has posed him and set its own camera.
function titleTick(dt){
  const t=state.title,now=state.time,live=prefs.motion;t.t+=dt;t.since+=dt;
  if(t.stale||t.w!==innerWidth||t.h!==innerHeight)layTitle(t);
  if($('loading').hidden)t.drawn=true;
  avatar.visible=bruno.pivot.visible=true;leafGap.value=0;
  avatar.traverse(o=>o.renderOrder=9);
  if(t.leave){leavingTick(t,dt);return}
  const view=titleView(t,now);
  camera.fov=titleFov;camera.near=max(.3,view.far-1.15);camera.rotation.order='YXZ';camera.position.copy(view.eye);camera.rotation.set(view.pitch,view.yaw,0);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();state.yaw=view.yaw;state.pitch=view.pitch;
  sky.position.copy(camera.position);clouds.position.copy(camera.position);
  // The page begins as a blank sheet and the paper comes down off the picture.
  const fall=live?1-easeIn(min(1,t.t/.75)):0;
  layCutouts(t,view.far+.85,-fall*(t.edge+60),0);
  // He faces the reader, a little towards the page.
  if(wearing!==t.wore){t.wore=wearing;if(t.drawn){t.cheer=now+1.5;t.spin=TAU;t.want=''}}
  t.spin=live?max(0,t.spin-dt*7.5*min(1,t.spin+.12)):0;
  player.facing=atan2(view.foot.x-view.eye.x,view.foot.z-view.eye.z)+(t.bear.x>t.w*.6?.26:.1)+t.spin;
  avatar.rotation.y=player.facing;titlePose(t,dt);
}
// Put the paper and the letters `far` ahead of the camera, in the pixels of the page.
function layCutouts(t,far,paper,name,cover=0){
  const k=far*2*Math.tan(camera.fov*PI/360)/t.h;
  t.sheet.position.copy(camera.position);t.sheet.quaternion.copy(camera.quaternion);t.sheet.scale.set(k,k,1);
  t.paper.position.set(-t.w/2,t.h/2-paper,-far);t.name.position.set(-t.w/2,t.h/2-name,-far);
  // The same size on the page, but right before the lens.
  if(t.cover){const near=camera.near*1.04;t.cover.scale.setScalar(near/far);t.cover.position.set(-t.w/2*near/far,(t.h/2-cover)*near/far,-near)}
}
function leavingTick(t,dt){
  t.leave+=dt;
  const far=t.back.far,k=t.leave/(far?.85:1.35);
  if(k>=1){endTitle();return}
  if(far&&!t.returned){
    // The sheet comes up over the page first. Nothing else moves.
    const up=easeIn(min(1,t.leave/.36));camera.fov=titleFov;camera.position.copy(t.eye);camera.quaternion.copy(t.turn);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const {far}=titleView(t,0);player.facing=avatar.rotation.y=t.faced;titleLamp(1);layCutouts(t,far+.85,0,0,lerp(t.h-t.edge+60,-t.edge-60,up));
    if(up===1){titleBack(t);titleLamp(0);t.paper.visible=t.name.visible=false}return;
  }
  const go=far?1:easeIn(min(1,k*1.04)),fov=camera.fov;
  if(!far){camera.position.lerpVectors(t.eye,camera.position.clone(),go);camera.quaternion.slerpQuaternions(t.turn,camera.quaternion.clone(),go)}
  camera.fov=far?fov:lerp(titleFov,fov,go);camera.near=.32;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  sky.position.copy(camera.position);clouds.position.copy(camera.position);titleLamp(1-go);
  if(!far){player.facing=t.faced+atan2(sin(t.back.player.facing-t.faced),cos(t.back.player.facing-t.faced))*easeIn(clamp((k-.12)/.5,0,1));avatar.rotation.y=player.facing}
  const down=easeIn(clamp(far?(t.leave-.36)/.45:k/.6,0,1));
  layCutouts(t,far?1:camera.position.distanceTo(avatar.position)+.9,down*(t.h-t.edge+60),-down*t.h*.9,lerp(-t.edge-60,t.h-t.edge+60,down));
}

// ---------- Bruno on the page
// What he does about the button in question. `k` is how far he is into it.
const titleActs={
  titlePlay:(r,t,k)=>{for(let i=0;i<2;i++){const s=i?1:-1;r.arms[i].rotation.z=lerp(r.arms[i].rotation.z,s*(1.05+.12*sin(t*9)),k);r.fores[i].rotation.x=lerp(r.fores[i].rotation.x,1.35,k)}r.body.position.y+=.05*abs(sin(t*6))*k;r.head.rotation.x+=.08*k},
  titleLook:(r,t,k)=>{r.head.rotation.x-=.3*k;r.body.rotation.y+=.22*sin(t*2.2)*k;for(let i=0;i<2;i++){const s=i?1:-1;r.arms[i].rotation.set(lerp(r.arms[i].rotation.x,.2,k),0,lerp(r.arms[i].rotation.z,s*.62,k));r.fores[i].rotation.x=lerp(r.fores[i].rotation.x,.35,k)}},
  titleOnline:(r,t,k)=>{r.arms[1].rotation.set(0,0,lerp(r.arms[1].rotation.z,2.32+sin(t*13)*.2,k));r.fores[1].rotation.set(.1,0,sin(t*13+.6)*.42*k);r.head.rotation.z-=.1*k},
  titleTour:(r,t,k)=>{r.arms[1].rotation.set(lerp(r.arms[1].rotation.x,-.2,k),0,lerp(r.arms[1].rotation.z,1.7+.05*sin(t*5),k));r.head.rotation.y-=.5*k},
  titleBoards:(r,t,k)=>{for(let i=0;i<2;i++){const s=i?1:-1;r.arms[i].rotation.set(0,0,lerp(r.arms[i].rotation.z,s*1.62,k));r.fores[i].rotation.set(0,0,s*(1.3+.12*sin(t*8))*k)}},
  titleSettings:(r,t,k)=>{r.arms[1].rotation.set(.5*k,0,lerp(r.arms[1].rotation.z,2.35,k));r.fores[1].rotation.set(1.5*k,0,(.28*sin(t*16)-.4)*k);r.head.rotation.z+=.12*k},
  titleSound:(r,t,k)=>{const b=sin(t*5.2)*k*(prefs.sound?1:.35);r.body.rotation.z+=.06*b;r.head.rotation.z-=.12*b;for(let i=0;i<2;i++)r.arms[i].rotation.x+=.4*b*(i?1:-1)}
};
// At night he stands in the light of the page, not of the lamps far behind him.
function titleLamp(k){
  const h=state.hour,dark=k*clamp(h>12?(h-17.2)/2.2:(6.8-h)/1.4,0,1);
  bruno.suit.color.setRGB(1+1.25*dark,1+1.1*dark,1+.9*dark);bruno.sheet?.material.color.copy(bruno.suit.color);
}
function titlePose(t,dt){
  const now=state.time,live=prefs.motion,rig=bruno,cheer=live&&t.cheer>now,ease=1-Math.exp(-dt*9);
  // One thing at a time: let go of the last before starting the next.
  if(t.does!==t.want){t.how=lerp(t.how,0,1-Math.exp(-dt*16));if(t.how<.06||!live){t.does=t.want;t.how=0}}else t.how=live?lerp(t.how,t.does?1:0,ease):0;
  const idle=live&&!cheer&&!t.does&&t.since>3;
  titleLamp(1);poseBear(rig,{mode:0,phase:0,speed:0,t:now,still:!live,cheer,idle:idle?(r,s)=>idleHabit(r,s,t.since+1,state.season==='Winter'&&!wearsWarm(rig.look)):null});
  if(!live)for(let i=0;i<2;i++)rig.arms[i].rotation.z=(i?1:-1)*.24;
  // His head follows the pointer, until it has been still for a while.
  const p=t.pointer,top=t.bear.foot-t.bear.tall*.72;
  t.aim.x=p&&!idle?clamp((p.x-t.bear.x)/t.bear.tall*1.1,-1,1):0;t.aim.y=p&&!idle?clamp((top-p.y)/t.bear.tall,-.8,.9):0;
  for(const k of ['x','y'])t.look[k]=live?lerp(t.look[k],t.aim[k],1-Math.exp(-dt*7)):0;
  rig.head.rotation.y+=t.look.x*.56-(p&&!idle?.12:0);rig.head.rotation.x+=t.look.y*.36;rig.body.rotation.y+=t.look.x*.1;
  if(t.does&&!cheer)titleActs[t.does]?.(rig,now,t.how);
  rig.setMood(cheer||t.how>.4&&/Play|Online|Boards/.test(t.does)?'glad':t.how>.4&&/Look|Sound|Tour/.test(t.does)?'grin':state.season==='Winter'&&!wearsWarm(rig.look)?'cold':'calm');
  rig.face(now,!live);
}

// ---------- Keys and gamepads
// Whether the page used the key. While it leaves, any key cuts that short and still counts for the game.
function titleKey(e){
  const t=state.title,k=e.code;if(t.leave){endTitle();return /^(Enter|NumpadEnter|Space|Escape)$/.test(k)}
  const way={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];
  if(way){e.preventDefault();titleMove(...way)}
  else if(/^(Enter|NumpadEnter)$/.test(k)&&!$('title').contains(document.activeElement)&&!e.repeat){e.preventDefault();leaveTitle()}
  else if(k==='KeyV'&&!e.repeat)$('titleSound').click();
  return true;
}
// The nearest button that way, by where they are on the page.
function titleMove(dx,dy){
  const all=[...$('title').querySelectorAll('button')],from=document.activeElement,box=b=>{const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r]};
  if(!all.includes(from)){all[0].focus({focusVisible:true});return}
  const [x,y,r]=box(from);let best,least=Infinity;
  for(const b of all){
    if(b===from)continue;
    const [X,Y,q]=box(b),ahead=dx?dx*(X-x):dy*(Y-y),aside=dx?abs(Y-y):max(0,q.left-r.right,r.left-q.right)+abs(X-x)*.05;
    if(ahead<4||dx&&aside>r.height*.6)continue;
    const far=ahead+aside*2.5;if(far<least){least=far;best=b}
  }
  // Sideways past the end of a row goes on to the next one.
  if(!best&&dx)best=all[all.indexOf(from)+dx];
  (best||from).focus({focusVisible:true});
}
function titlePad(held,hit,x,y){
  if(state.title.leave){if(held.includes(true))endTitle();return}
  const h=held[14]||x<-.5?-1:held[15]||x>.5?1:0,v=held[12]||y<-.5?-1:held[13]||y>.5?1:0,dir=h?h*2:v,now=performance.now();
  if(dir&&(dir!==padDir||now>=padRepeat)){padRepeat=now+(dir===padDir?170:420);titleMove(h,h?0:v)}
  padDir=dir;
  if(hit(0)||hit(9)){const el=document.activeElement;hit(0)&&$('title').contains(el)&&el.tagName==='BUTTON'?el.click():leaveTitle()}
}
