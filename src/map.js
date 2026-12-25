// ---------- Pen and paper for the city map: Brown's brick for its halls, taupe for the rest, ink around both.
Object.assign(ink,{land:'#f3ead8',grounds:'#f5dfba',park:'#c3d68f',wood:'#a9c17a',pitch:'#97bd68',track:'#d59a78',parking:'#e4d9c4',plaza:'#ebdcc0',
  water:'#8fc3d3',shore:'#3f6f82',casing:'#a08b74',lane:'#fbf7ec',street:'#fbf7ec',avenue:'#fbe7b4',main:'#f8d680',house:'#dccdb3',houseLine:'#8d7a68',
  hall:'#c4553f',hallLine:'#2a1a14',path:'#b58a62',walk:'#dccbab',steps:'#6b5244',tree:'#8fa765',text:'#2a1a14',streetText:'#5c463a',hallText:'#6d1410',parkText:'#41561f',waterText:'#2b5666',halo:'#fbf7ec'});
for(const s of streetStyles)s[1]=ink[{t:'street',s:'avenue',p:'avenue',m:'main'}[s[0]]??'lane'];
for(const [k,font,color] of [['hood','800 16px ','#6b5244'],['place','700 13.5px ',ink.text],['quad','700 14px ',ink.parkText],['park','600 13px ',ink.parkText],['water','600 13.5px ',ink.waterText],['hall','700 12.5px ',ink.hallText],['house','600 12px ',ink.streetText],['risd','700 12.5px ','#27355c'],['shop','600 12px ','#8a4310'],['big','600 13px ',ink.streetText],['small','600 12px ',ink.streetText]])
  Object.assign(labelStyle[k],{font:font+lettering,color});
// Names measured before the lettering had arrived are measured again.
function lettered(){atlas.widths.clear();atlas.labels.clear();mini.tile=null;mapTime=-1;$('plan')?.redraw?.()}

// ---------- Markers, shared by the minimap and the campus map
// Hues and lightness stay apart for common colour-blindness, and bears (diamonds) and the waypoint (ring) differ in
// shape too.
const markColors={birb:'#ffd23f',place:'#c5500a',visited:'#8c8178',bear:'#f2b01e',found:'#7c4fa6',waypoint:'#d4148a',you:'#003c71'};
const pinIcons={stadium:'flag',soccer:'flag',main:'Summer',quiet:'Summer',amphi:'Summer',wriston:'Summer',pembroke:'Summer',ittleson:'Summer',salomon:'book',jcb:'book',hay:'book',rock:'book',scili:'book',bookstore:'book',thayer:'cup',faunce:'cup',ratty:'cup',jos:'cup',
  gates:'flag',carrie:'bell',ladd:'scope',lindemann:'music',recital:'music',sayles:'music',riverwalk:'flame',museum:'star',risdbeach:'Summer',fleet:'book'};
const inkedIcons=new Map();
// An interface icon as a picture for the canvas. It loads in a moment; the map draws again when it has.
function inkedIcon(id){
  let image=inkedIcons.get(id);
  if(!image){
    image=new Image();inkedIcons.set(id,image);image.onload=()=>$('plan')?.redraw?.();
    image.src='data:image/svg+xml,'+encodeURIComponent(icon(id,64).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll('currentColor','#fff').replace('stroke-width="1.9"','stroke-width="2.3"'));
  }
  return image.complete&&image.naturalWidth?image:null;
}
// One mark at a point of the canvas, `r` units big.
function drawMark(c,x,y,r,color,shape){
  c.beginPath();c.lineJoin='round';
  if(shape==='diamond'){const q=r*1.25;c.moveTo(x,y-q);c.lineTo(x+q,y);c.lineTo(x,y+q);c.lineTo(x-q,y);c.closePath()}
  else if(shape==='square')c.rect(x-r*.9,y-r*.9,r*1.8,r*1.8);
  else c.arc(x,y,r,0,TAU);
  c.strokeStyle=paperColor;
  if(shape==='ring'){c.lineWidth=r*1.15;c.stroke();c.lineWidth=r*.62;c.strokeStyle=color;c.stroke();return}
  c.lineWidth=max(3,r*.62);c.stroke();c.fillStyle=color;c.fill();
  c.lineWidth=max(1,r*.17);c.strokeStyle=inkColor;c.stroke();
}
function drawBear(c,x,y,r,color){
  c.lineJoin='round';c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.72,y+r*.72);c.lineTo(x,y+r*.42);c.lineTo(x-r*.72,y+r*.72);c.closePath();
  c.lineWidth=r*.5;c.strokeStyle=paperColor;c.stroke();c.lineWidth=r*.2;c.strokeStyle=inkColor;c.stroke();c.fillStyle=color;c.fill();
}
function drawRoute(c,points,at,width,color,dash){
  if(points.length<2)return;
  c.save();c.lineJoin=c.lineCap='round';c.beginPath();
  points.forEach((p,i)=>{const [x,y]=at(p);if(i)c.lineTo(x,y);else c.moveTo(x,y)});
  c.lineWidth=width*2;c.strokeStyle='#fff9ea';c.stroke();
  c.lineWidth=width;c.strokeStyle=color;if(dash)c.setLineDash(dash);c.stroke();c.restore();
}

// ---------- The minimap
// Around the player it shows a tile of the city drawn once and turned, not the city itself. A new one is drawn only
// when the player nears its edge or changes how they travel.
const mini={tile:null,x:0,z:0,s:0,half:512,css:0};
const miniScales=[2.9,2.3,1.8,1.25,1.35],miniRatio=2.2;  // Canvas pixels per metre by travel mode; canvas pixels per CSS pixel.
function miniTile(){
  const s=miniScales[state.mode],{half}=mini;
  if(mini.tile&&mini.s===s&&hypot(player.x-mini.x,player.z-mini.z)*s<half-196)return;
  if(!mini.tile){mini.tile=document.createElement('canvas');mini.tile.width=mini.tile.height=half*2;mini.c=mini.tile.getContext('2d')}
  // Look a little ahead, so a straight ride needs fewer tiles.
  const ahead=state.mode?min(half-250,player.speed*9)/s:0;
  Object.assign(mini,{x:player.x-sin(player.facing)*ahead,z:player.z-cos(player.facing)*ahead,s});
  paintCity(mini.c,{x:mini.x,z:mini.z,s:s/miniRatio,w:half*2/miniRatio,h:half*2/miniRatio,dpr:miniRatio},true);
  mini.css=$('miniCanvas').clientWidth;
  // The streets of this tile, longest first.
  const reach=half/s;
  mini.streets=streetLines().filter(t=>t.l>60&&t.k!=='v'&&t.p.some((v,i)=>!(i%2)&&abs(v-mini.x)<reach+80&&abs(t.p[i+1]-mini.z)<reach+80));
}
function drawMini(){
  miniTile();
  const c=$('miniCanvas').getContext('2d'),m=190,s=mini.s,cy=cos(state.yaw),sy=sin(state.yaw);
  // A point of the city on the canvas, turned so that the way Bruno looks is up.
  const at=p=>{const u=(p.x-player.x)*s,v=(p.z-player.z)*s;return [m+u*cy-v*sy,m+u*sy+v*cy]};
  c.setTransform(1,0,0,1,0,0);c.fillStyle=ink.land;c.fillRect(0,0,380,380);
  c.save();c.translate(m,m);c.rotate(state.yaw);c.drawImage(mini.tile,(mini.x-player.x)*s-mini.half,(mini.z-player.z)*s-mini.half);c.restore();
  if(state.target&&nav.route.length)drawRoute(c,nav.route,at,7,markColors.waypoint);
  miniNames(c,s,at);
  const inside=([x,y],r=176)=>hypot(x-m,y-m)<r;
  for(const p of locations){
    const q=at(p);if(!inside(q,182)||distance(p,player)<5)continue;
    const seen=prefs.visited.includes(p.id);drawMark(c,...q,seen?9:10.5,seen?markColors.visited:markColors.place);
  }
  for(const p of bears){const q=at(p);if(inside(q,182))drawMark(c,...q,12,prefs.bears.includes(p.id)?markColors.found:markColors.bear,'diamond')}
  for(const p of birbsNear(26)){const q=at(p);if(inside(q))drawMark(c,...q,7.5,markColors.birb)}
  drawBuses(c,at,inside);
  // Friends and the waypoint wait at the rim while they are farther off.
  const rim=(p,r)=>{const [x,y]=at(p),d=hypot(x-m,y-m);return d<r?[x,y]:[m+(x-m)/d*r,m+(y-m)/d*r]};
  for(const a of party.others.values())if(a.target&&!a.target.busy)drawMark(c,...rim(a.target,168),11,jerseys[a.slot],'square');
  if(state.target)drawMark(c,...rim(state.target,168),12,markColors.waypoint,'ring');
  const north=state.yaw+gridTurn,nx=m+sin(north)*166,ny=m-cos(north)*166;
  c.beginPath();c.arc(nx,ny,19,0,TAU);c.fillStyle=paperColor;c.fill();c.lineWidth=2.6;c.strokeStyle=inkColor;c.stroke();
  c.fillStyle='#c00404';c.font='850 28px '+lettering;c.textAlign='center';c.textBaseline='middle';c.fillText('N',nx,ny+2);
  c.save();c.translate(m,m);c.rotate(state.yaw-player.facing);drawBear(c,0,0,27,'#c00404');c.restore();
}
// The nearest streets by name, upright. On a small minimap they could not be read, so there are none.
function miniNames(c,s,at){
  if(mini.css<118)return;
  const size=round(10.5*380/mini.css),placed=[];
  c.font='650 '+round(size*1.08)+'px '+lettering;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const found=[];
  for(const t of mini.streets){
    // The point of the street nearest to the player, moved along until the name fits inside the circle.
    let best=Infinity,x=0,z=0,a=0;
    for(let i=0;i<t.p.length-2;i+=2){
      const u=t.p[i+2]-t.p[i],v=t.p[i+3]-t.p[i+1],l=hypot(u,v);if(l<12)continue;
      const q=clamp(((player.x-t.p[i])*u+(player.z-t.p[i+1])*v)/(l*l),0,1),X=t.p[i]+u*q,Z=t.p[i+1]+v*q,d=hypot(X-player.x,Z-player.z);
      if(d<best){best=d;x=X;z=Z;a=atan2(v,u)}
    }
    if(best*s<150)found.push({t,x,z,a,d:best});
  }
  found.sort((p,q)=>p.d-q.d);
  for(const f of found){
    if(placed.length>2)break;
    const text=shortStreet(f.t.name),w=c.measureText(text).width/2+4;
    let a=f.a+state.yaw,[x,y]=at(f);a=atan2(sin(a),cos(a));if(a>PI/2)a-=PI;if(a<-PI/2)a+=PI;
    // Beside the arrow rather than under it.
    if(hypot(x-190,y-190)<w+18){const o=w+26;x+=cos(a)*o*(f.flip=cos(a)>=0?1:-1);y+=sin(a)*o*f.flip}
    if([-1,1].some(k=>hypot(x+cos(a)*w*k-190,y+sin(a)*w*k-190)>172)){
      x-=cos(a)*(x-190>0?1:-1)*0;continue;
    }
    if(placed.some(p=>hypot(p.x-x,p.y-y)<min(p.w+w,size*2.6)))continue;
    placed.push({x,y,w});
    c.save();c.translate(x,y);c.rotate(a);c.lineWidth=size*.32;c.strokeStyle='#fffaee';c.strokeText(text,0,0);c.fillStyle=ink.streetText;c.fillText(text,0,0);c.restore();
  }
}
// Legend rows: [label, swatch, shape]. Bear rows stay separate so they can be dropped with the bear dots.
const bearLegend=[['Bear statue',markColors.bear,'diamond'],['Bear found',markColors.found,'diamond']];
function mapLegend(){
  const rows=[['Landmark',markColors.place],['Visited',markColors.visited,'small'],...bearLegend,['Birb',markColors.birb],['Waypoint',markColors.waypoint,'ring']];
  if(party.joined)rows.push(['Friends','conic-gradient('+jerseys.join(',')+')','square']);
  return '<ul class="mapLegend" aria-label="Map legend">'+rows.map(([t,c,s])=>`<li><i ${s?`class="${s}" `:''}data-swatch="${c}"></i>${t}</li>`).join('')+`<li><i class="you" data-swatch="${markColors.you}"></i>You</li></ul>`;
}
// Swatches are painted through the CSSOM: the page's Content-Security-Policy blocks inline style attributes.
function paintLegend(root){
  root.querySelectorAll('.mapLegend i[data-swatch],.mapKey i[data-swatch]').forEach(i=>i.style[i.classList.contains('ring')?'color':'background']=i.dataset.swatch);
}
// ---------- Where the player is
const currentArea=()=>areaAt(player.x,player.z);
function addDiscovery(p){
  if(!p||prefs.visited.includes(p.id))return;
  prefs.visited.push(p.id);save();
  if(p.id!=='main'&&p.id!=='memorial'&&!state.activity){toast('Discovered '+p.name,'pin');fx('discover')}
}
function updateLocation(){
  if(state.activity||state.photo)return;
  let d=Infinity,near=null;
  if(player.y<5&&!state.sit)for(let p of [...locations,...bears]){
    const l=distance(p,player);
    if(l<d&&(l<p.radius||atDoor(p))){d=l;near=p}
  }
  if(near&&!near.clue)addDiscovery(near);
  state.loc=currentArea();
  say('location',state.loc);
  if(near&&near.id===state.target?.id)state.target=null;
  // A street or shop from the map has no prompt of its own, so say that this is it.
  if(state.target?.spot&&distance(player,state.target)<state.target.radius&&player.y<5){toast('You’ve reached '+state.target.name,'flag');state.target=null}
  const focus=near?.id==='main'?null:near;
  const doorway=!!atDoor(focus);
  const classmate=!focus&&!state.first&&!state.target&&!state.sit?closestStudent():null;
  if(state.near!==focus||state.doorway!==doorway||state.classmate!==classmate){
    state.near=focus;state.doorway=doorway;state.classmate=classmate;exploreHint();
  }
  offerBus();offerSeat();
  const marker=$('marker');
  let dest=state.run?null:state.target,guide=updateRouteGuide();
  if(dest){
    marker.hidden=false;
    let a=atan2(player.x-guide.next.x,player.z-guide.next.z);
    if(!$('stopNav')){
      marker.innerHTML='<button id="stopNav" title="Clear waypoint"><i>'+icon('jump',19)+'</i><span></span>'+icon('close',15)+'</button>';
      $('stopNav').onclick=()=>{state.target=null;marker.hidden=true;updateRouteGuide()};
    }
    $('stopNav').firstChild.style.transform='rotate('+(state.yaw-a)+'rad)';
    $('stopNav').querySelector('span').textContent=dest.name+' · '+round(guide.distance)+' m'+(activeOrder()?.loc===dest.id?' · '+round(hot.left)+'% hot':'');
  }else if(!state.run)marker.hidden=true;
}
// Explore prompts name the key for the input in use: keyboard, gamepad or touch.
function inputKind(kind){
  if(state.input===kind)return;
  state.input=kind;hintMode();eventControls();
  if(state.photo)photoHint();
  // A sound left on from an earlier visit cannot start from a gamepad press; startAudio says so.
  if(kind==='gamepad')startAudio();
  if((state.near||state.classmate)&&!state.activity)exploreHint();else if($('busStop'))offerBus();else if($('sitDown'))offerSeat();
  if($('goal')){delete $('goal').dataset.key;updateGoal()}
}
function exploreHint(){
  const focus=state.near,key={keyboard:'F',gamepad:'X'}[state.input];
  if(state.run){$('action').hidden=true;return}
  if(!focus&&state.classmate){
    const text='Meet '+state.classmate.voice.name;
    $('action').hidden=false;say('announce',text+' ('+(key||'tap the button')+')');
    $('action').innerHTML='<button id="inspect">'+icon('paw',18)+text+(key?' <kbd>'+key+'</kbd>':'')+'</button>';
    $('inspect').onclick=interact;return;
  }
  $('action').hidden=!focus;
  if(!focus){say('announce','');return}
  const drop=awaiting(focus),door=atDoor(focus);
  const text=drop?'Give '+activeOrder().name+' the order':door?'Enter '+interiors[focus.id].name:focus.name;
  say('announce',(drop||door?'':'Explore ')+text+' ('+(key||'tap the button')+')');
  $('action').innerHTML='<button id="inspect">'+icon(drop?'cup':door?interiors[focus.id].icon:focus.clue?'paw':'hall',19)+text+(key?' <kbd>'+key+'</kbd>':'')+'</button>';
  $('inspect').onclick=interact;
}
// Offer the guided tour on a fresh arrival. Moving on immediately hands the goal back to free exploration.
function nextGoal(){
  const order=activeOrder();
  if(order&&!awaiting(state.near))return {target:placeById(order.loc),label:'Meet '+order.name+' · '+heatName(hot.left),icon:'cup'};
  if(state.first&&!party.joined&&prefs.visited.every(id=>id==='main')&&!prefs.stamps.length&&!prefs.bears.length&&!prefs.courses.length&&!prefs.drops.length)
    return {tour:true,label:prefs.motion?'Tour Brown · 2 min':'Tour Brown',icon:'play'};
  let best,d=Infinity;
  for(const p of locations)if(!prefs.visited.includes(p.id)&&distance(p,player)<d){d=distance(p,player);best=p}
  if(best)return {target:best,label:best.name,icon:'pin'};
  const e=events.findIndex((e,i)=>!prefs.stamps.includes(i));
  if(e>=0)return {target:placeById(events[e].loc),label:events[e].short,icon:events[e].icon,event:e};
  const bear=bears.find(b=>!prefs.bears.includes(b.id));
  return bear?{target:bear,label:bear.name,icon:'paw'}:null;
}
// A bear or tradition you are already standing at is explored or started directly.
const goalHere=g=>distance(g.target,player)<g.target.radius&&(g.event!==undefined||!!g.target.clue&&player.y<5);
function updateGoal(){
  const g=prefs.goals&&!state.run&&!state.bus&&!state.target&&!state.activity&&!state.photo&&!state.classmate&&!awaiting(state.near)?nextGoal():null,chip=$('goal');
  chip.hidden=!g;
  if(!g)return;
  const verb=g.tour?'':goalHere(g)?g.event!==undefined?'Start':'Explore':'Next';
  if(chip.dataset.key===verb+g.label)return;
  chip.dataset.key=verb+g.label;
  const key={keyboard:'G',gamepad:'R3'}[state.input];
  const hide=g.tour?'Skip tour suggestion':'Hide next-goal tips';
  $('goalOff').title=hide;$('goalOff').setAttribute('aria-label',hide);
  chip.classList.toggle('tourInvite',!!g.tour);
  $('goalGo').innerHTML=icon(g.icon,17)+'<span>'+(verb?verb+' · ':'')+g.label+'</span>'+(key?'<kbd>'+key+'</kbd>':'');
  $('goalGo').setAttribute('aria-label',g.tour?'Take a guided tour of Brown':verb==='Next'?'Next goal: '+g.label+'. Set a waypoint':verb+' '+g.label);
}
function followGoal(){
  const g=prefs.goals&&nextGoal();
  if(!g||state.panel||state.run)return;
  if(g.tour){beginEvent(TOUR);return}
  if(goalHere(g)){
    if(g.event!==undefined)eventDetail(g.event);else{state.near=g.target;interact()}
    return;
  }
  state.target=g.target;state.first=false;fx('switch');updateLocation();updateGoal();
}
function teleport(x,z,yaw,mode=0){
  leaveTrips();clearInput();setMode(mode,true);
  Object.assign(player,{x,z,y:mode===3?16:0,facing:yaw,vY:0,ground:mode!==3,lift:0});
  if(!mode)resolveLanding();
  state.yaw=yaw;state.pitch=mode===3?-.41:.005;
  state.target=null;updateRouteGuide();state.near=null;state.classmate=null;$('action').hidden=true;state.first=false;
  refreshSun();mapTime=-1;
}
function travel(p){
  if(!p)return;
  closePanel();chillOrder();
  teleport(p.x,p.z,p.yaw);
  state.zoom=({ladd:1.32,memorial:1.2,meeting:1.62,riverwalk:1,manning:1.45,jcb:1.38,salomon:1.31,nelson:1.57,ittleson:1.13,thayer:1.13,granoff:.55,bookstore:1.17,carrie:1.45,university:1.66,sayles:1.68,scili:1.83,recital:1.3,lindemann:1.52,faunce:1.36,rock:1.2,hay:1.08,ratty:1.5,jos:1.34,arch:1.22,slater:1.55})[p.id]||1;
  state.pitch=({main:.2,stadium:.05,soccer:.12,ladd:.185,memorial:-.08,meeting:.28,riverwalk:-.1,manning:.18,jcb:.166,salomon:.154,nelson:.241,ittleson:.072,thayer:.051,bookstore:.089,carrie:.222,university:.257,scili:.357,recital:.12,sayles:.25,faunce:.178,lindemann:.288,rock:.252,hay:.16,arch:.131,ratty:.03,slater:.205})[p.id]||.035;
  addDiscovery(p);updateLocation();fx('switch');
}
// Keep the point on the map and its playable choices together. A visit to
// an event opens its briefing and a visit to a building goes to its door.
function mapOpportunities(p){
  const room=interiors[p.id],course=courseFor(p.id),out=[];
  if(room)out.push({type:'inside',name:(room.enter||'Enter')+' '+room.name,icon:room.icon,open:()=>{travel(p);visit(p.id)}});
  if(p.id==='riverwalk')out.push({type:'events',name:'WaterFire boat ride',icon:'flame',open:riverBrief});
  if(p.id==='ittleson')out.push({type:'events',name:'Brown Band halftime',icon:'music',open:bandBrief});
  events.forEach((e,i)=>{
    if(e.loc===p.id)out.push({type:'events',name:e.name,words:e.short+' '+e.date,icon:e.icon,open:()=>eventDetail(i)});
  });
  runs.forEach((r,i)=>{if(r.from===p.id)out.push({type:'runs',name:r.name,words:'campus run race timed '+runMode(r),icon:r.icon,open:()=>runBrief(i)})});
  if(course)out.push({type:'studies',name:course.title,words:course.blurb,icon:course.icon,open:()=>{travel(p);fieldwork(course)}});
  return out;
}
// What else there is within a short walk of a point, for its card: [icon, words].
function mapSurroundings({x,z}){
  const close=(p,r)=>hypot(p.x-x,p.z-z)<r,out=[],food=shopList().filter(s=>/Restaurant|Café|Quick|Ice|Bar|Pub/.test(s.kind)&&close(s,70)).length;
  if(food)out.push(['cup',food>1?food+' places to eat':'A place to eat']);
  if(crowd.seats.filter(s=>close(s,35)).length>3)out.push(['sun','Places to sit']);
  if(bears.some(b=>close(b,60)))out.push(['paw','Bear statue']);
  if(stairs.some(s=>s.parts.reduce((n,p)=>n+(p.n||0),0)>9&&close({x:(s.l+s.r)/2,z:(s.n+s.s)/2},45)))out.push(['jump','Stairs to climb']);
  return out;
}
const normalizeSearch=s=>s.normalize('NFD').replace(/[\u0300-\u036f'’.]/g,'').replace(/&/g,' and ').toLowerCase().trim().replace(/\s+/g,' ');
const mapSynonyms={
  salomon:'salomon deci solomon deci soloman deci salomon 101 solomon 101 biggest classroom lecture hall de ciccio deciccio family auditorium shopping period',
  granoff:'perry and marty granoff arts martinos auditorium creative arts',
  engineering:'engn erc new engineering building school of engineering 345 brook street barus and holley',
  ladd:'stars telescope observatory planets moon jupiter saturn transit room',
  ittleson:'scatter band halftime show',soccer:'stevenson pincince field soccer field pitch football lacrosse goal ball turf bears erickson athletic complex',stadium:'football field richard gouse field stands track field goal game day bears shuttle elmgrove avenue',sayles:'organ halloween recital',
  thayer:'shops restaurants',jos:'josiahs jos spicy with sandwich grill burger fries milkshake late night dinner 114 power street',lindemann:'theater theatre concert hall',recital:'grant recital hall grant fulton recital hall chamber music hall concert piano grand recitals 105 benevolent',
  main:'college green senior sing frisbee',faunce:'student center blue room coffee order delivery',
  rock:'rockefeller library cracked pot',hay:'magicana reading room',
  gates:'graduation',ratty:'dining food',amphi:'stephen sondheim',riverwalk:'water fire',
  museum:'art gallery risd museum rhode island school of design chace center radeke pendleton house farago wing buddha paintings sketch drawing',
  waterman:'rhode island school of design risd main building edna lawrence nature lab',collegebuilding:'rhode island school of design risd helen metcalf building franklin house',
  markethouse:'risd market square',risdbeach:'risd lawn quad homer nickerson the met frazier terrace sculpture',fleet:'risd library rhode island hospital trust 15 westminster roger mandle building'
};
// ---------- Places beyond the landmarks: every named building, street, park and shop on the map
function allFinds(){
  if(atlas.finds)return atlas.finds;
  allNames();
  const out=[],have=new Set(Object.entries(hallOf).filter(([id])=>placeById(id)).map(e=>e[1])),known=new Set(locations.map(p=>normalizeSearch(p.name)));
  const add=(name,kind,icon,x,z,words='',r=0,fact)=>{const key=normalizeSearch(name);if(known.has(key))return;known.add(key);out.push({id:'spot:'+out.length,spot:true,name,kind,icon,x,z,r,key,fact,words:normalizeSearch(words)})};
  for(const [name,kind,x,z,words,line] of services)add(name,kind,'pin',x,z,words,0,line);
  for(const h of atlas.halls)if(!have.has(h.name)&&!/Garage$|Connector$/.test(h.name))add(calledShort(h.name),h.brown?'Brown building':risdBuilding(h.name)?'RISD building':'Building','hall',...writingSpot(h),h.name+' '+directoryWords(h.name),max(h.r-h.l,h.s-h.n)/2,directoryLine(h.name));
  for(const s of shopList())add(s.name,s.kind,/Café|Bar|Pub|Rest|Quick|Ice/.test(s.kind)?'cup':s.kind==='Library'?'book':'pin',s.x,s.z,s.kind+' '+directoryWords(s.name),0,directoryLine(s.name));
  for(const [name,x,z,fact] of gateNames){add(name,'Campus gate','flag',x,z,'fence');if(out.at(-1)?.name===name)out.at(-1).fact=fact}
  for(const [name,l,r,n,s] of quads)add(name,'Campus','Summer',(l+r)/2,(n+s)/2);
  for(const a of covers)if(a.name&&a.k==='g')add(a.name.replace('National Monument','National Memorial'),'Park','Summer',a.p[0],a.p[1]);
  for(const t of streetLines()){const [x,z]=pointAlong(t.p,t.l/2);add(t.name,'Street','map',x,z,shortStreet(t.name))}
  for(const f of out)f.x=clamp(f.x,world.minX+3,world.maxX-3),f.z=clamp(f.z,world.minZ+3,world.maxZ-3);
  return atlas.finds=out;
}
// Open ground to stand on for a spot on the map: the spot itself if there is room, else the nearest walk or street.
function groundFor(x,z){
  const w=netFor(1.28);
  if(clearSpot(x,z,1.28))return {x,z};
  for(const f of edgesNear(w,{x,z},160)){const q=joinAt(w,f);if(q&&clearSpot(q.x,q.z,1.1))return {x:q.x,z:q.z}}
  return roomNear(x,z,1.28,40)??{x,z};
}
// Something to walk to that is not one of the game's landmarks. It has the same fields as a landmark.
function spotTarget(f){
  if(!f.ground)f.ground=groundFor(f.x,f.z);
  const {x,z}=f.ground,d=hypot(f.x-x,f.z-z);
  return {id:f.id,name:f.name,x,z,yaw:d>1?atan2(x-f.x,z-f.z):state.yaw,radius:7,area:areaAt(x,z),spot:true};
}
const shownScale={s:0};  // How far the map was zoomed in when it was last open.
// With `find`, the map opens ready to type a name. An upright phone then has the search on top, clear of its keyboard.
function openMap(id,find=false){
  const selected=placeById(id)||state.near&&!state.near.clue&&state.near||placeById('main');
  panel('map','Campus map',prefs.visited.length+' / '+locations.length+' places visited',`
    <div class="mapView"><div class="mapFrame"><canvas id="plan" tabindex="0" role="application" aria-label="Map of College Hill and downtown Providence. Drag or use the arrow keys to move, plus and minus to zoom. Choose a place on the map or in the list."></canvas>
      <div class="mapZoom"><button id="enlarge" aria-label="Zoom in">+</button><button id="shrink" aria-label="Zoom out">−</button><button id="findMe" aria-label="Center my position" title="Where am I?">${icon('pin',17)}</button><button id="wholeMap" aria-label="Show the whole map" title="Whole map">${icon('full',16)}</button></div>
      <a class="mapCredit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors<span> · openstreetmap.org/copyright</span></a>
      <ul class="mapKey" aria-label="Colors of the buildings">${[['Brown',ink.hall],['RISD',ink.risd],['Shops',ink.trade],['Other',ink.house]].map(([t,c])=>`<li><i data-swatch="${c}"></i>${t}</li>`).join('')}</ul></div>${mapLegend()}</div>
    <div class="mapSide">
      <div class="mapList">
        <input type="search" id="search" placeholder="Find a place, street or activity…" aria-label="Find a place, street or activity" autocomplete="off" enterkeyhint="search">
        <div class="mapFilters" role="group" aria-label="Show places">
          ${['All','Inside','Events','Studies','Runs'].map((text,i)=>`<button data-filter="${text.toLowerCase()}" aria-pressed="${!i}">${text}</button>`).join('')}
        </div>
        <div id="places" role="group" aria-label="Matching places"></div>
      </div>
      <div id="destination"></div>
    </div>`,find?'mapPanel finding':'mapPanel');
  scrollCue($('overlay').querySelector('.mapSide'));
  paintLegend($('overlay'));
  offerTour();
  const canvas=$('plan'),c=canvas.getContext('2d'),choices=new Map(locations.map(p=>[p,mapOpportunities(p)]));
  const filters=$('overlay').querySelectorAll('[data-filter]');
  let active=selected,filter='all',visible=null,q='',preview=[],opened=false;
  const matches=option=>normalizeSearch(option.name+' '+(option.words||'')).includes(q);

  // ---------- The view: where it is and where it is going
  const v={x:0,z:0,s:1,w:1,h:1,dpr:1},goal={x:0,z:0,s:1};
  let hold=null,fresh=true,last=0,least=.2,corners=[],foot=21;const most=9;
  const limit=t=>{
    t.s=clamp(t.s,least,most);
    // Keep the map in the window: a side that fits is centered.
    const side=(at,lo,hi,size)=>{const half=size/2/t.s,room=min(half*.45,120);return hi-lo+room*2<=half*2?(lo+hi)/2:clamp(at,lo+half-room,hi-half+room)};
    t.x=side(t.x,mapWest,mapEast,v.w);t.z=side(t.z,mapNorth,mapSouth,v.h);return t;
  };
  const go=(x,z,s=goal.s,now=false)=>{
    hold=null;Object.assign(goal,limit({x,z,s}));if(now||!prefs.motion)Object.assign(v,goal);
    $('shrink').disabled=goal.s<=least*1.001;$('enlarge').disabled=goal.s>=most*.999;shownScale.s=goal.s;fresh=true;
  };
  // Zoom about a point of the window, which stays where it is.
  const zoom=(k,px,py,now=false)=>{
    if(px===undefined){go(goal.x,goal.z,goal.s*k,now);return}
    const s=clamp(goal.s*k,least,most),X=v.x+(px-v.w/2)/v.s,Z=v.z+(py-v.h/2)/v.s;
    go(X-(px-v.w/2)/s,Z-(py-v.h/2)/s,s,now);hold=now||!prefs.motion?null:{px,py,X,Z};
  };
  const fit=(points,most=2)=>{
    const l=min(...points.map(p=>p.x)),r=max(...points.map(p=>p.x)),n=min(...points.map(p=>p.z)),s=max(...points.map(p=>p.z));
    go((l+r)/2,(n+s)/2,min(most,(v.w-110)/max(1,r-l),(v.h-110)/max(1,s-n)));
  };
  const place=p=>[(p.x-v.x)*v.s+v.w/2,(p.z-v.z)*v.s+v.h/2];
  const ground=(px,py)=>({x:v.x+(px-v.w/2)/v.s,z:v.z+(py-v.h/2)/v.s});
  const measure=()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=min(devicePixelRatio||1,2.5);
    if(!w||!h||w===v.w&&h===v.h&&dpr===v.dpr&&opened)return;
    Object.assign(v,{w,h,dpr});canvas.width=round(w*dpr);canvas.height=round(h*dpr);
    least=min(w/(mapEast-mapWest),h/(mapSouth-mapNorth))*.94;
    // Names keep out from under the compass, the scale bar, the buttons and the credit.
    const at=canvas.getBoundingClientRect();
    foot=canvas.parentElement.querySelector('.mapCredit').offsetHeight;
    corners=[[w-60,0,w,64],[0,h-foot-26,min(130,w*.3)+58,h-foot],...[...canvas.parentElement.querySelectorAll('.mapZoom,.mapCredit,.mapKey')].map(e=>{const b=e.getBoundingClientRect();return [b.left-at.left,b.top-at.top,b.right-at.left,b.bottom-at.top]})];
    if(!opened){
      opened=true;const s=shownScale.s||clamp(sqrt(w*h)/620,.6,1.6),p=id?selected:player;go(p.x,p.z,s,true);
    }else go(goal.x,goal.z,goal.s,true);
  };

  // ---------- Drawing. The city is kept on a sheet somewhat larger than the window, so that moving and zooming only copy
  // it; it is drawn afresh once the view leaves the sheet, zooms well past it or comes to rest.
  const sheet=document.createElement('canvas'),pen=sheet.getContext('2d'),kept={s:0};
  function city(moving){
    const ratio=v.s/kept.s,mx=(kept.w-v.w/ratio)/2,my=(kept.h-v.h/ratio)/2;
    const covers=kept.s&&kept.dpr===v.dpr&&kept.wide===v.w&&abs(v.x-kept.x)*kept.s<=mx&&abs(v.z-kept.z)*kept.s<=my;
    if(!covers||(moving?ratio>1.5||ratio<.7:abs(ratio-1)>1e-4)){
      const w=round(v.w*1.36),h=round(v.h*1.36);
      Object.assign(kept,{x:v.x,z:v.z,s:v.s,w,h,dpr:v.dpr,wide:v.w});
      if(sheet.width!==round(w*v.dpr)||sheet.height!==round(h*v.dpr)){sheet.width=round(w*v.dpr);sheet.height=round(h*v.dpr)}
      paintCity(pen,kept);
    }
    const k=v.s/kept.s,d=v.dpr;let x=(v.w/2+(kept.x-v.x)*v.s-kept.w/2*k)*d,y=(v.h/2+(kept.z-v.z)*v.s-kept.h/2*k)*d;
    if(k===1){x=round(x);y=round(y)}
    c.setTransform(1,0,0,1,0,0);c.fillStyle='#e6d8ba';c.fillRect(0,0,canvas.width,canvas.height);
    c.imageSmoothingEnabled=k!==1;c.drawImage(sheet,x,y,kept.w*k*d,kept.h*k*d);
  }
  const seen=new Map();
  function renderPlan(time=0,moving=false){
    if(!opened)return false;
    city(moving);
    const d=v.dpr,{s,w,h}=v,near=1/s;
    // Beyond the edge of the map there is only paper.
    c.setTransform(d*s,0,0,d*s,d*(w/2-v.x*s),d*(h/2-v.z*s));
    c.beginPath();c.rect(v.x-w/s,v.z-h/s,w/s*2,h/s*2);c.rect(mapWest,mapNorth,mapEast-mapWest,mapSouth-mapNorth);c.fillStyle='#e6d8ba';c.fill('evenodd');
    c.strokeStyle='#bfa47c';c.lineWidth=1.5*near;c.strokeRect(mapWest,mapNorth,mapEast-mapWest,mapSouth-mapNorth);
    c.setTransform(d,0,0,d,0,0);
    if(preview.length)drawRoute(c,preview,place,2.6,markColors.you,[.1,6]);
    if(state.target&&nav.route.length)drawRoute(c,[player,...nav.route.slice(1)],place,3.6,markColors.waypoint);
    // Names keep clear of the selected place, the player and the controls in the corners.
    const chip=active&&chosen(),[ux,uy]=place(player),pins=visible||locations;
    const meets=(x,y,n,l,t,r,b)=>{const q=abs(cos(n.a)),z=abs(sin(n.a)),W=(n.w*q+n.h*z)/2,H=(n.w*z+n.h*q)/2;return x+W>l&&x-W<r&&y+H>t&&y-H<b};
    const skip=(x,y,n)=>chip&&(n.id===active.id||meets(x,y,n,chip.x-chip.w/2-3,chip.y-chip.h/2-3,chip.x+chip.w/2+3,chip.y+chip.h/2+3)||meets(x,y,n,chip.px-13,chip.py-36,chip.px+13,chip.py+3))||
      n.style!=='hood'&&meets(x,y,n,ux-12,uy-12,ux+12,uy+12)||corners.some(b=>meets(x,y,n,...b));
    const step=zoomStep(s),names=namesAt(step,pins,visible?noWalls:bears,visible?'|'+pins.map(p=>p.id).join():'');let fading=false;
    const alpha=n=>{
      if(!prefs.motion||!time)return 1;
      const from=seen.get(n.id);if(from===undefined){seen.set(n.id,time);fading=true;return .01}
      const a=clamp((time-from)/170,.01,1);if(a<1)fading=true;return a;
    };
    if(time&&renderPlan.step!==step){const ids=new Set(names.map(n=>n.id));for(const k of seen.keys())if(!ids.has(k))seen.delete(k);renderPlan.step=step}
    drawnNow=names.art;pictures(pins);
    writeNames(c,v,names,skip,alpha);
    c.setTransform(d,0,0,d,0,0);
    markers(pins);
    if(active)drawChip(chip);
    // Bruno, with the way he faces.
    const cone=c.createRadialGradient(ux,uy,4,ux,uy,44);cone.addColorStop(0,'#1b578780');cone.addColorStop(1,'#1b578700');
    c.fillStyle=cone;c.beginPath();c.moveTo(ux,uy);c.arc(ux,uy,44,-player.facing-PI/2-.5,-player.facing-PI/2+.5);c.closePath();c.fill();
    c.save();c.translate(ux,uy);c.rotate(-player.facing);drawBear(c,0,0,11.5,markColors.you);c.restore();
    frameMarks();
    return fading;
  }
  // Drawings of the landmarks lie under the names, as do the birbs. A visited one has a check mark.
  let drawnNow=new Map();
  const artPlace=p=>{const at=drawnNow.get(p.id);return at&&[...place({x:at[0],z:at[1]}),at[2]]};
  function pictures(pins){
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    if(!visible&&v.s>.7)for(const p of birbsNear(55)){const q=place(p);drawMark(c,...q,pinSize(v.s)*.8,markColors.birb)}
    for(const p of pins){
      const at=artPlace(p);if(!at)continue;const [x,y,w]=at;if(x<-w||y<-w||x>v.w+w||y>v.h+w)continue;
      c.drawImage(artSheet(p.id),x-w/2,y-w*.58,w,w);
      if(prefs.visited.includes(p.id)){
        const X=x+w*.36,Y=y+w*.24;c.beginPath();c.arc(X,Y,6.5,0,TAU);c.fillStyle='#3f7a4c';c.fill();c.lineWidth=1.8;c.strokeStyle=paperColor;c.stroke();
        c.beginPath();c.moveTo(X-3,Y);c.lineTo(X-.8,Y+2.6);c.lineTo(X+3.2,Y-2.4);c.stroke();
      }
    }
  }
  function markers(pins){
    const r=pinSize(v.s),{w,h}=v,out=([x,y])=>x<-20||y<-20||x>w+20||y>h+20;
    const stamp=(p,color,shape,id)=>{
      const q=place(p);if(out(q))return;
      drawMark(c,...q,r,color,shape);
      const image=r>8&&id&&inkedIcon(id);if(image){const k=r*1.25;c.drawImage(image,q[0]-k/2,q[1]-k/2,k,k)}
    };
    for(const p of pins)if(p!==active&&!drawnNow.has(p.id))stamp(p,prefs.visited.includes(p.id)?markColors.visited:markColors.place,'',prefs.visited.includes(p.id)?'check':pinIcons[p.id]??'hall');
    if(!visible)for(const p of bears)stamp(p,prefs.bears.includes(p.id)?markColors.found:markColors.bear,'diamond','paw');
    for(const a of party.others.values())if(a.target&&!a.target.busy){
      const q=place(a.target);if(out(q))continue;
      drawMark(c,...q,7,jerseys[a.slot],'square');
      c.font='700 12px '+lettering;c.textAlign='left';c.textBaseline='middle';c.lineWidth=3.2;c.strokeStyle=ink.halo;c.strokeText(nicknames[a.slot]+' Bear',q[0]+12,q[1]);c.fillStyle=jerseys[a.slot];c.fillText(nicknames[a.slot]+' Bear',q[0]+12,q[1]);
    }
    if(state.target){const q=place(state.target);if(!out(q))drawMark(c,...q,8,markColors.waypoint,'ring')}
  }
  // The chosen place has a pin, and its name on a red label kept inside the window. A press on the label goes there.
  function chosen(){
    const [px,py]=place(active);if(px<-8||py<-8||px>v.w+8||py>v.h+8)return null;
    c.font='700 14px '+lettering;const w=min(v.w-16,c.measureText(active.name).width+46),h=30,under=py<78;
    return {px,py,w,h,under,x:clamp(px,w/2+8,v.w-w/2-8),y:under?py+36:py-56};
  }
  function drawChip(b){
    if(!b)return;
    const {px,py}=b;
    // Teardrop pin with its tip on the spot.
    c.beginPath();c.ellipse(px,py+1,6,2.6,0,0,TAU);c.fillStyle='#3b1c1455';c.fill();
    c.beginPath();c.moveTo(px,py);c.bezierCurveTo(px-3,py-9,px-12,py-14,px-12,py-23);c.arc(px,py-23,12,PI,0);c.bezierCurveTo(px+12,py-14,px+3,py-9,px,py);c.closePath();
    c.lineWidth=5;c.strokeStyle=paperColor;c.stroke();c.fillStyle='#c00404';c.fill();c.lineWidth=1.8;c.strokeStyle=inkColor;c.stroke();c.beginPath();c.arc(px,py-23,4.6,0,TAU);c.fillStyle='#fff9eb';c.fill();
    const X=b.x-b.w/2,Y=b.y-b.h/2;c.fillStyle=inkColor;c.fillRect(X+3,Y+4,b.w,b.h);c.fillStyle='#c00404';c.fillRect(X,Y,b.w,b.h);inkFrame(c,X,Y,b.w,b.h,inkColor,1.6,b.w|0);
    c.font='700 14px '+lettering;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff9eb';c.fillText(active.name,b.x-10,b.y+1,b.w-38);
    // An arrow, for off you go.
    const x=b.x+b.w/2-17;c.beginPath();c.moveTo(x-5,b.y);c.lineTo(x+5,b.y);c.moveTo(x+1,b.y-4.5);c.lineTo(x+5.5,b.y);c.lineTo(x+1,b.y+4.5);c.lineWidth=2.2;c.lineCap='round';c.strokeStyle='#fff9eb';c.stroke();
  }
  // True north and a scale bar.
  function frameMarks(){
    const x=v.w-33,y=36;
    c.save();c.translate(x,y);
    c.beginPath();c.arc(0,0,22,0,TAU);c.fillStyle=paperColor;c.fill();c.lineWidth=1.6;c.strokeStyle=inkColor;c.stroke();
    c.rotate(gridTurn);
    c.beginPath();c.moveTo(0,-7);c.lineTo(6.5,14);c.lineTo(0,9.5);c.closePath();c.fillStyle='#2a1a14';c.fill();
    c.beginPath();c.moveTo(0,-7);c.lineTo(-6.5,14);c.lineTo(0,9.5);c.closePath();c.fillStyle='#c00404';c.fill();
    c.font='800 13px '+lettering;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#432e20';c.fillText('N',0,-13.5);c.restore();
    const size=[10,20,50,100,200,500,1000].findLast(m=>m*v.s<=min(130,v.w*.3))??10,l=size*v.s,X=12,Y=v.h-foot-8;
    c.lineCap='butt';c.lineJoin='miter';
    for(const [color,width] of [['#fffaeedd',5],['#5a4131',1.8]]){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(X,Y-6);c.lineTo(X,Y);c.lineTo(X+l,Y);c.lineTo(X+l,Y-6);c.stroke()}
    c.font='650 11px '+lettering;c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round';c.lineWidth=3.2;c.strokeStyle='#fffaee';const text=size<1000?size+' m':'1 km';
    c.strokeText(text,X+l+6,Y+2);c.fillStyle='#5a4131';c.fillText(text,X+l+6,Y+2);
  }

  // ---------- Moving about. One loop runs while the map is open; it draws only when something changed.
  const padPan=()=>padLook.x||padLook.y||padHeld[4]||padHeld[5];
  function glide(time){
    if(!canvas.isConnected)return;
    requestAnimationFrame(glide);
    const dt=min(.05,(time-last)/1000);last=time;
    if(padPan()&&state.panel==='map'){
      go(goal.x+padLook.x*dt*620/v.s,goal.z+padLook.y*dt*620/v.s);
      if(padHeld[4]||padHeld[5])zoom(Math.exp(dt*1.9*(padHeld[5]-padHeld[4])));
    }
    const far=max(abs(goal.x-v.x)*v.s,abs(goal.z-v.z)*v.s),turning=abs(Math.log(goal.s/v.s)),moving=far>.3||turning>.0015;
    if(moving){
      const k=1-Math.exp(-dt*13);
      v.s*=(goal.s/v.s)**k;
      if(hold){v.x=hold.X-(hold.px-v.w/2)/v.s;v.z=hold.Z-(hold.py-v.h/2)/v.s;limit(v)}
      else{v.x=lerp(v.x,goal.x,k);v.z=lerp(v.z,goal.z,k)}
      if(hold&&turning<.004)hold=null;
    }else if(far||turning){Object.assign(v,goal);hold=null;fresh=true}
    if(moving||fresh||touching.size){const wasFresh=fresh;fresh=false;if(renderPlan(time,moving||touching.size>0))fresh=true;if(moving)fresh=true;else if(touching.size&&!wasFresh)fresh=false}
  }
  const touching=new Map();let dragged=false,speed={x:0,z:0},span=0,downAt=null;
  const local=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  const grip=()=>{const p=[...touching.values()],n=p.length;return [p.reduce((a,b)=>a+b[0],0)/n,p.reduce((a,b)=>a+b[1],0)/n,n>1?hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]):0]};
  let held=null;
  canvas.onpointerdown=e=>{
    if(e.button>0)return;
    canvas.setPointerCapture(e.pointerId);if(!touching.size){dragged=false;downAt=local(e)}
    touching.set(e.pointerId,local(e));held=grip();speed={x:0,z:0,t:e.timeStamp};go(v.x,v.z,v.s,true);
  };
  canvas.onpointermove=e=>{
    if(!touching.has(e.pointerId)){canvas.classList.toggle('go',onChip(...local(e)));return}
    touching.set(e.pointerId,local(e));
    if(!dragged&&touching.size<2&&hypot(...local(e).map((q,i)=>q-downAt[i]))<5)return;
    dragged=true;canvas.classList.add('dragging');
    const now=grip(),k=held[2]&&now[2]?now[2]/held[2]:1,s=clamp(v.s*k,least,most),X=v.x+(held[0]-v.w/2)/v.s,Z=v.z+(held[1]-v.h/2)/v.s;
    const dt=max(1,e.timeStamp-speed.t),x=X-(now[0]-v.w/2)/s,z=Z-(now[1]-v.h/2)/s,mix=min(1,dt/40);
    // Momentum comes from the fingers' middle, not from the zoom.
    speed={x:lerp(speed.x,(held[0]-now[0])/s/dt,mix),z:lerp(speed.z,(held[1]-now[1])/s/dt,mix),t:e.timeStamp};
    go(x,z,s,true);held=now;
  };
  canvas.onlostpointercapture=e=>{
    touching.delete(e.pointerId);if(touching.size){held=grip();return}
    canvas.classList.remove('dragging');fresh=true;
    // Let go in motion and the map runs on a little.
    if(dragged&&prefs.motion&&e.timeStamp-speed.t<60&&hypot(speed.x,speed.z)*v.s>.15)go(v.x+speed.x*190,v.z+speed.z*190);
  };
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();const [x,y]=local(e),unit=e.deltaMode===1?18:e.deltaMode===2?200:1;
    zoom(Math.exp(-clamp(e.deltaY*unit,-240,240)*(e.ctrlKey?.011:.0024)),x,y);
  },{passive:false});
  canvas.ondblclick=e=>{const [x,y]=local(e);zoom(2,x,y)};
  $('enlarge').onclick=()=>zoom(1.7);$('shrink').onclick=()=>zoom(1/1.7);
  $('findMe').onclick=()=>go(player.x,player.z,max(goal.s,1.8));
  $('wholeMap').onclick=()=>go(0,0,least);
  $('overlay').querySelector('.dialog').onkeydown=e=>{
    if(e.target===$('search')||e.altKey||e.ctrlKey||e.metaKey)return;
    const side={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(side&&e.target===canvas)go(goal.x+side[0]*v.w*.2/v.s,goal.z+side[1]*v.h*.2/v.s);
    else if(['+','=','-','_'].includes(e.key))zoom('+='.includes(e.key)?1.5:1/1.5);
    else if(e.key==='0'&&e.target===canvas)go(0,0,least);
    else if(e.key==='t'||e.key==='T'){e.stopPropagation();$('travel')?.click()} // T alone is for friends.
    else if((e.key==='Enter'||e.key===' ')&&e.target===canvas)pickAt(v.w/2,v.h/2);
    else return;
    e.preventDefault();
  };
  // Places are a column on wide screens and a row on phones. Keep all of a long name in view.
  function showChoice(b){
    const box=$('places');
    box.scrollTop=b.offsetTop-box.clientHeight*.33;box.scrollLeft=b.offsetLeft-max(0,(box.clientWidth-b.offsetWidth)/2);
  }
  // Move so that a place is comfortably in view, no farther than needed if it already is.
  function show(p){
    const [x,y]=place(p),s=max(goal.s,p.spot?1.5:.75);
    if(s===goal.s&&x>v.w*.14&&x<v.w-max(v.w*.14,90)&&y>90&&y<v.h-70)fresh=true;else go(p.x,p.z,s);
  }
  function choose(p,scroll=false,move=true){
    active=p;if(move)show(p);fresh=true;
    document.querySelectorAll('#places button').forEach(b=>{
      const on=b.dataset.place===p.id||b.dataset.find===p.id;b.setAttribute('aria-pressed',on);
      if(scroll&&on)showChoice(b);
    });
    const target=p.spot?spotTarget(p):p,offered=choices.get(p)||[],related=offered.filter(o=>filter==='all'||o.type===filter);
    // Put the activity someone looked up first, even at a shared venue.
    if(q)related.sort((a,b)=>Number(matches(b))-Number(matches(a)));
    const activities=related.map((o,i)=>`<button ${i?'':'id="visitHere"'} data-open="${i}">${icon(o.icon,17)}${o.name}${icon('right',15)}</button>`).join('');
    preview=distance(player,target)>12?findWay(player,target,.78):[];
    const far=round(wayLength(preview)/10)*10,where=areaAt(target.x,target.z),area=where===p.name?'':where,text=p.fact||'';
    const around=mapSurroundings(target),next=locations.filter(o=>o.id!==p.id&&distance(o,target)>12).sort((a,b)=>distance(a,target)-distance(b,target)).slice(0,3);
    $('destination').innerHTML=`<div class="destinationCopy">${drawings[p.id]?'<canvas class="mapArt" width="152" height="152" aria-hidden="true"></canvas>':''}<h2 aria-live="polite"></h2><div class="mapWhere"></div>${text?'<p></p>':''}
      ${activities?'<div class="mapTrips">'+activities+'</div>':''}
      ${around.length?'<div class="mapHere">'+around.map(([i,t])=>'<span>'+icon(i,14)+t+'</span>').join('')+'</div>':''}
      <div class="mapNear"><b>Nearby</b>${next.map(p=>`<button data-near="${p.id}">${p.name}</button>`).join('')}</div></div>
      <div class="mapActions"><button class="sub" id="waypoint">${icon('flag',17)} Set waypoint</button><button class="primary" id="travel" title="Travel here (T)">${icon('pin',18)} Travel here</button></div>`;
    $('destination').querySelector('h2').textContent=p.name;if(text)$('destination').querySelector('p').textContent=text;
    $('destination').querySelector('.mapWhere').textContent=[p.kind,area,!far?'You are here':far<1000?far+' m on foot':(far/1000).toFixed(1)+' km on foot'].filter(Boolean).join(' · ');
    $('destination').querySelector('.mapArt')?.getContext('2d').drawImage(artSheet(p.id),0,0);
    $('destination').querySelectorAll('[data-near]').forEach(b=>b.onclick=()=>choose(placeById(b.dataset.near),true));
    $('destination').querySelectorAll('[data-open]').forEach(b=>b.onclick=related[+b.dataset.open].open);
    $('travel').onclick=()=>p.spot?visitSpot(target):travel(p);
    $('waypoint').onclick=()=>{closePanel();state.target=target;state.first=false;updateLocation()};
  }
  function list(){
    q=normalizeSearch($('search').value);
    const results=[];
    for(const p of locations){
      const offerings=choices.get(p).filter(o=>filter==='all'||o.type===filter);
      if(filter!=='all'&&!offerings.length)continue;
      const name=normalizeSearch(p.name);
      const rank=!q?0:name===q||q===p.id?1:name.includes(q)?2:offerings.some(o=>o.type!=='runs'&&matches(o))?3:offerings.some(matches)?4.7:
        normalizeSearch(mapSynonyms[p.id]||'').includes(q)||normalizeSearch((hallOf[p.id]||'')+' '+directoryWords(hallOf[p.id])).includes(q)?4:normalizeSearch(p.area+' '+p.fact).includes(q)?6:0;
      if(!q||rank)results.push({p,rank});
    }
    // Streets, buildings and shops join a search of two letters or more, after any landmark with that name or activity.
    // A campus run that starts at a landmark comes after places with the name: "mail" is the mail room before the mail cart.
    // Last come buildings whose name, words and line have all the words typed, in any order.
    const typed=q.split(' ').filter(w=>w!=='and'&&w!=='of'&&w!=='the');
    if(filter==='all'&&q.length>1)for(const p of allFinds()){
      const rank=p.key===q?3.5:p.key.startsWith(q)?4.5:p.key.includes(' '+q)?5:p.words.includes(q)?5.5:p.key.includes(q)?7:typed.length>1&&(all=>typed.every(w=>all.includes(' '+w)))(' '+p.key+' '+p.words+' '+normalizeSearch(p.fact??''))?8:0;
      if(rank)results.push({p,rank});
    }
    const found=results.sort((a,b)=>a.rank-b.rank).slice(0,q?40:99).map(item=>item.p),marks=found.filter(p=>!p.spot);
    visible=q||filter!=='all'?marks:null;
    $('overlay').classList.toggle('filtered',!!visible);
    $('places').innerHTML=found.map((p,i)=>{
      if(p.spot)return `<button data-find="${p.id}" aria-pressed="${p===active}">${icon(p.icon,17)}<span><b></b><small>${p.kind}</small></span></button>`;
      const items=choices.get(p).filter(o=>o.type===filter);
      const title=filter==='inside'?interiors[p.id].name:items.map(o=>o.name).join(' · ');
      const extra=title&&title!==p.name?'<small>'+title+'</small>':'';
      return `<button data-place="${p.id}" aria-pressed="${p===active}">${icon(prefs.visited.includes(p.id)?'check':'pin',17)}<span>${p.name}${extra}</span></button>`;
    }).join('');
    if(!found.length){
      active=null;preview=[];fresh=true;
      $('places').innerHTML='<p role="status" class="small">No matching places.</p>';
      $('destination').innerHTML='<button id="showAll" class="sub">'+icon('map',17)+' Show all places</button>';
      $('showAll').onclick=()=>{setFilter('all');$('search').focus()};
      return;
    }
    // Names of streets and shops come from the map data: set them as text.
    $('places').querySelectorAll('button').forEach((b,i)=>{if(found[i].spot)b.querySelector('b').textContent=found[i].name;b.onclick=()=>choose(found[i])});
    const best=!q&&found.includes(active)?active:found[0];
    choose(best,true,!!q);
    // A filter shows all of its places at once.
    if(!q&&filter!=='all')fit(marks);
  }
  function setFilter(name){
    filter=name;$('search').value='';
    filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));
    list();
  }
  filters.forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));
  $('search').oninput=list;
  $('search').onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='Enter'){
      e.preventDefault();
      ($('places').querySelector('button[aria-pressed=true]')||$('showAll'))?.focus();
    }
  };
  // What lies under a point of the window: a marker, else a named building or shop, else that spot itself.
  function pickAt(px,py){
    const near=(list,r)=>{let best=r,at=null;for(const p of list){const [x,y]=place(p),art=artPlace(p),d=min(hypot(x-px,y-py),art?hypot(art[0]-px,art[1]-art[2]*.1-py)*48/art[2]:r);if(d<best){best=d;at=p}}return at};
    const p=near(visible||[...locations,...bears],24);
    if(p?.clue){
      choose({...p,fact:p.clue},false,false);
      $('travel').onclick=()=>{
        closePanel();teleport(p.x+sin(p.yaw)*8,p.z+cos(p.yaw)*8,p.yaw);state.target=p;
      };
      return;
    }
    if(p){choose(p,true,false);return}
    if(visible)return;
    const at=ground(px,py);if(at.x<world.minX||at.x>world.maxX||at.z<world.minZ||at.z>world.maxZ)return;
    const finds=allFinds(),shop=v.s>2.2&&near(finds.filter(f=>f.icon!=='hall'&&f.icon!=='Summer'&&f.icon!=='map'),18);
    const hall=!shop&&atlas.halls.find(h=>at.x>h.l&&at.x<h.r&&at.z>h.n&&at.z<h.s&&(!h.poly||insidePolygon(h.poly,at.x,at.z)));
    const home=hall&&locations.find(l=>hallOf[l.id]===hall.name);
    if(home){choose(home,true,false);return}
    choose(shop||hall&&finds.find(f=>f.key===normalizeSearch(calledShort(hall.name)))||{id:'spot:pin',spot:true,name:areaAt(at.x,at.z),kind:'Dropped pin',x:at.x,z:at.z},true,false);
  }
  const onChip=(x,y)=>{const b=active&&chosen();return !!b&&abs(x-b.x)<b.w/2&&abs(y-b.y)<b.h/2};
  canvas.onclick=e=>{if(dragged)return;const at=local(e);if(onChip(...at))$('travel')?.click();else pickAt(...at)};
  canvas.view={place,ground,get moving(){return max(abs(goal.x-v.x),abs(goal.z-v.z))*v.s>.4||abs(goal.s/v.s-1)>.002},get scale(){return v.s}};
  measure();list();if(id)go(selected.x,selected.z,max(goal.s,1.2),true);
  // A rotation can change the results from a column to a horizontal list.
  canvas.redraw=()=>{
    measure();fresh=true;renderPlan();
    const button=$('places').querySelector('[aria-pressed=true]');
    if(button)showChoice(button);
  };
  const sizes=new ResizeObserver(()=>{if(canvas.isConnected)canvas.redraw()});sizes.observe(canvas);sizes.observe($('places'));
  renderPlan();requestAnimationFrame(glide);
  if(find)$('search').focus({preventScroll:true});
}
// Straight to open ground at a street, building or shop.
function visitSpot(p){
  closePanel();teleport(p.x,p.z,p.yaw);updateLocation();fx('switch');
}
function worldLabel(){
  if(!prefs.labels||state.run||state.first||state.target||state.activity||state.near||state.classmate||state.photo)return;
  let best=1,choice;
  for(const p of locations){
    const d=distance(player,p);
    if(p.id==='main'||d>56||d<8)continue;
    const a=atan2(player.x-p.x,player.z-p.z);
    let score=abs(atan2(sin(state.yaw-a),cos(state.yaw-a)))+d*.003;
    if(score<.39&&score<best){choice=p;best=score}
  }
  if(choice){
    $('marker').hidden=false;
    if($('infoLabel')?.dataset.id===choice.id)return;
    $('marker').innerHTML='<button id="infoLabel" data-id="'+choice.id+'">'+icon('pin',16)+choice.name+'</button>';
    $('infoLabel').onclick=()=>openMap(choice.id);
  }
}
