const walkKeys={touch:'Move with the stick and hold the jump button to run.',keyboard:'Move with W, A, S and D and hold Shift to run.',gamepad:'Move with the left stick and hold RT to run.'};
const events=[
  {short:'Convocation',name:'Opening Convocation',icon:'hall',date:'September',where:'Van Wickle Gates',season:'Fall',hour:10,loc:'gates',
   story:'On the first day of a new academic year, Brown turns the Van Wickle Gates inward. Students walk up College Hill and through the gates to the sound of bells.',
   how:'Weave up College Street and on to the Main Green before the bell stops. Go through every gold ring in order: right through the middle takes half a second off. Running into someone in the procession costs 1.5 seconds. {keys}',
   keys:walkKeys},
  {short:'Halloween',name:'Midnight Organ Recital',icon:'music',date:'October 31',where:'Sayles Hall',season:'Fall',hour:0,loc:'sayles',
   story:'Students bring costumes, blankets and pillows to Sayles Hall for a midnight Halloween concert on its historic pipe organ.',
   how:'Watch the keys light up, then echo the melody{keys}, in the same rhythm for more applause. There are five phrases, and the last is a trick: play it backwards. A wrong key or a long wait puts out one of four candles.',
   keys:{touch:' with the four keys on screen',keyboard:' with A, S, D and F',gamepad:' with the D-pad'}},
  {short:'Snow day',name:'Wriston Snow Day',icon:'Winter',date:'Winter',where:'Wriston Quad',season:'Winter',hour:14,loc:'wriston',
   story:'A big snowstorm has been known to bring students out to Wriston Quad for a campus snowball fight. Bruno has set up a practice range.',
   how:'Score as much as you can in 45 seconds. {keys} Throw ahead of a moving snowman and allow for the wind. Three hits in a row double your points, and six triple them. You hold five snowballs and pack a new one in under a second. Mind the professor with the umbrella!',
   keys:{touch:'Tap where you want to throw.',keyboard:'Click to throw, or aim with the arrow keys and press Space.',gamepad:'Aim with the left stick and press A to throw.'}},
  {short:'Spring Weekend',name:'Spring Weekend',icon:'star',date:'April',where:'Main Green',season:'Spring',hour:16,loc:'main',
   story:'Brown’s student-run concert agency brings musicians to campus for Spring Weekend. Bruno is sitting in on drums for the opening set.',
   how:'Play one song on two drums. Notes roll in from the right. {keys} as each reaches the line. Closer is better, and stray hits count against you. Keep the crowd with you to the end: the last chorus is faster.',
   keys:{touch:'Tap Kick for the round ones and Snare for the square ones',keyboard:'Press Space for the round ones, the kick, and F for the square ones, the snare,',gamepad:'Press A for the round ones, the kick, and X for the square ones, the snare,'}},
  {short:'Campus Dance',name:'Campus Dance',icon:'moon',date:'May · Friday',where:'Main Green',season:'Spring',hour:21,loc:'main',
   story:'Paper lanterns light the Main Green on the Friday of Commencement weekend. At midnight, seniors gather on the steps of Sayles Hall for Senior Sing.',
   how:'Light six lanterns, then fly the encore: six more that sway, in a new order each time. The night wind pushes you, balloons in the way cost two seconds, and the middle of a lantern takes half a second off. {keys} Your altitude is fixed.',
   keys:{touch:'Steer with the stick, drag to look and hold the arrow button for a burst of speed.',keyboard:'Steer with W, A, S and D, turn with the left and right arrows and hold Shift or Space for a burst of speed.',gamepad:'Steer with the left stick, look with the right and hold A or RT for a burst of speed.'}},
  {short:'Commencement',name:'Commencement',icon:'flag',date:'May · Sunday',where:'Van Wickle Gates',season:'Spring',hour:10.5,loc:'gates',
   story:'This time the gates swing outward. Graduates march down College Hill as faculty, alumni, family and friends cheer them on.',
   how:'Lead the class from the Main Green out through the gates and down College Street. Below the gates the rings sway from side to side, and alumni come up the hill towards you. Bumping into one costs 1.5 seconds. The middle of a ring takes half a second off. {keys}',
   keys:walkKeys}
];
// Personal bests of the six traditions (see challenge.js). The processions and the dance are timed, with bonuses and
// penalties. Bronze is a finish with a few slips, silver a clean one, gold close to flawless and summa all but perfect.
const records=[['convocation2',false,seconds,[18,24,36],16],['organ2',true,percent,[94,83,50],98],['snow2',true,pointsOf,[105,65,26],122],
  ['concert2',true,percent,[92,78,58],97],['dance2',false,seconds,[21.5,27.5,45],18],['commencement2',false,seconds,[18.5,25,38],16.5]];
const timed=i=>[0,4,5].includes(i);
const clockOf=a=>max(0,a.t+(a.extra||0));
// Elapsed time and the best medal still in reach: "12.3 s · Silver 18.0 s". After bronze, the time left to finish.
function timerText(a){
  const cuts=records[a.i][3],t=round(clockOf(a)*10)/10,m=cuts.findIndex(c=>t<=c);
  return seconds(t)+' · '+(m<0?Math.ceil(a.limit-t)+' s left':medals[m]+' '+seconds(cuts[m]));
}
const bestText=i=>{const [key,,fmt]=records[i];return key in prefs.best?'Personal best · '+fmt(prefs.best[key]):''};
// 0 gold, 1 silver, 2 bronze, -1 none. With no value, the medal of the personal best.
const medal=(i,value=prefs.best[records[i][0]])=>rank(records[i],value);
const topped=i=>summa(records[i],prefs.best[records[i][0]]);
const allGold=()=>events.every((e,i)=>medal(i)===0||rank(oldRecords[i],prefs.best[oldRecords[i][0]])===0);
function eventsPanel(){
  panel('events','Campus events','A year at Brown · '+prefs.stamps.length+' / 6',`
    <div class="eventList">${events.map((e,i)=>`<button data-event="${i}"><i>${icon(e.icon,25)}</i><span><small>${e.date} · ${e.where}</small><b>${e.name}</b>${medal(i)<0?'':'<small class="medalName">'+medals[medal(i)]+' medal</small>'}</span>${medalIcon(medal(i),24,topped(i))||icon(prefs.stamps.includes(i)?'check':'right',20)}</button>`).join('')}</div>
    <p class="small">Collect a stamp for each tradition to unlock a yearbook portrait.</p>
    <div class="sideTrips">
      <button id="waterFire" class="courseLink">${icon('flame',24)}<span>WaterFire<small>${prefs.best.waterfire===undefined?'Tend the fires':percent(prefs.best.waterfire)+' alight'}</small></span>${medalIcon(rank(feats.waterfire,prefs.best.waterfire),20,summa(feats.waterfire,prefs.best.waterfire))}</button>
      <button id="bandShow" class="courseLink">${icon('music',24)}<span>Brown Band<small>Direct halftime</small></span></button>
      <button id="campusRuns" class="courseLink">${icon('flag',24)}<span>Campus runs<small>Beat the clock · ${runs.filter(r=>runBest(r)!==undefined).length} / ${runs.length}</small></span></button>
    </div>`);
  offerTour();
  $('waterFire').onclick=riverBrief;
  $('bandShow').onclick=bandBrief;$('campusRuns').onclick=runsPanel;
  document.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>eventDetail(+b.dataset.event));
}
function eventDetail(i){
  const e=events[i];
  panel('brief',e.name,e.date+' · '+e.where,`<p>${e.story}</p>
    <div class="instructions"><h2>How to play</h2><p id="howTo"></p>${bestText(i)?'<p class="small" id="best">'+bestText(i)+'</p>':earlier(oldRecords[i])?'<p class="small" id="earlier">'+earlier(oldRecords[i])+'</p>':''}</div>
    ${[1,3].includes(i)?'<button class="sub" id="musicSound" data-sound="label">'+soundFace(1)+'</button>':''}
    <div class="mapActions eventActions"><button class="sub" id="allEvents">All events</button>
    <button id="beginEvent" class="primary">${prefs.stamps.includes(i)?'Play again':'Start event'} ${icon('arrow',17)}</button></div>`);
  if($('musicSound'))$('musicSound').onclick=toggleSound;
  $('allEvents').onclick=eventsPanel;
  $('beginEvent').onclick=()=>beginEvent(i);
  briefing('beginEvent',()=>e.how.replace('{keys}',e.keys?.[state.input]??''));
}
// A briefing starts on its main button. Its instructions name the keys of the input in use, and a screen reader
// reads them with the title.
function briefing(button,how){
  inputText('howTo',e=>e.textContent=how());
  $('overlay').firstElementChild.setAttribute('aria-describedby','howTo');
  $(button).focus({preventScroll:true});
}
// A retry passes on the first attempt's starting point, so leaving always returns you to where you were.
function beginEvent(i,initial,roomId){
  leaveTrips();boardStart(i===WATERFIRE?'waterfire':records[i]?.[0]);
  closePanel();clearTimeout(toastTimeout);$('notice').classList.remove('show');
  const e=i===TOUR?state:i===CLASS_PHOTO?classPhoto:i===BAND?bandShow:i===WATERFIRE?riverRide:roomId?{...interiors[roomId],hour:state.hour,season:state.season}:events[i];
  const act=state.activity={i,name:i===TOUR?'Campus tour':e.name,t:0,score:0,group:group(scene),temp:group(dynamic),initial:initial||{season:state.season,hour:state.hour,x:player.x,y:player.y,z:player.z,facing:player.facing,yaw:state.yaw,pitch:state.pitch,zoom:state.zoom,mode:state.mode,target:state.target},done:false};
  state.season=e.season;state.hour=e.hour;strikeChairs();
  state.locked=[TOUR,WATERFIRE,BAND,CLASS_PHOTO,1,2,3].includes(i);
  document.body.classList.add('event');
  document.body.classList.toggle('locked',state.locked);
  $('action').hidden=$('marker').hidden=true;
  $('activityHUD').hidden=false;
  nameScene();focusScene();
  if(i===TOUR){startTour(act);return}
  $('activityHUD').innerHTML=`<div class="eventTitle panel"><i>${icon(e.icon,25)}</i><div><strong>${e.name}</strong><small id="score" aria-live="polite"></small>${timed(i)?'<small id="timer"></small>':''}</div></div><div id="eventTools">${btn('eventAudio',prefs.sound?'sound':'muted','Toggle sound','circle',' data-sound')}${btn('endEvent','close','Leave event')}</div><div id="route" hidden></div><div id="mechanic"></div>`;
  keyLabel('eventAudio','Toggle sound','V','Back');
  keyLabel('endEvent',({[-1]:'Go outside',[CLASS_PHOTO]:'Leave class photo',[BAND]:'Leave the stadium'})[i]||'Leave event','Esc','B');
  $('endEvent').onclick=()=>endActivity();
  $('eventAudio').onclick=toggleSound;
  if(i===BAND){startBand(act);return}
  if(i===CLASS_PHOTO)startClassPhoto(act);
  if(i===WATERFIRE)startWaterFire(act);
  if(i===-1){enterInterior(act,roomId);keyLabel('roomPhoto','Photo mode','P','D-pad up','↑')}
  if(i===0||i===5)procession(act);
  if(i===1)organ(act);
  if(i===2)snowDay(act);
  if(i===3)concert(act);
  if(i===4)dance(act);
  addDiscovery(placeById(e.loc));
  applyWeather();batch(act.group,140);
  act.temp.traverse(o=>o.castShadow=false);
  fx('open');clearInput();previous=0;
}
function endActivity(){
  const a=state.activity;
  if(!a)return;
  if(a.i===TOUR)leaveTour();
  if(a.i===CLASS_PHOTO){
    $('activityHUD').classList.remove('classPicture');
    camera.updateProjectionMatrix();
    bruno.head.rotation.x=0;
    visibilityCache.x=Infinity;
  }
  if(a.i===BAND)document.body.classList.remove('halftime');
  if(a.water){blob.visible=true;state.wave=0;discard(riverWorld)}
  if(a.room)exitInterior(a);
  clearInput();state.openGate=false;state.activity=null;
  gateOpen(0);state.locked=false;state.bank=0;hushCue();document.body.classList.remove('dancing');
  discard(a.group);discard(a.temp);
  $('activityHUD').hidden=true;$('activityHUD').innerHTML='';
  document.body.classList.remove('event','locked');
  const p=a.initial;
  state.season=p.season;state.hour=p.hour;
  teleport(p.x,p.z,p.yaw,p.mode);
  Object.assign(player,{x:p.x,z:p.z,facing:p.facing},(p.mode>=3||!p.mode)&&{y:p.y});
  Object.assign(state,{pitch:p.pitch,zoom:p.zoom,target:p.target,liftTo:0});
  if(p.mode===SWING){
    const y=p.y+elevation(p.x,p.z);
    player.ground=y<=webFloor(p.x,p.z,y)+.01;
  }
  if(blockedFor(p.mode,player.x,player.z))resolveLanding();
  applyWeather();closePanel();nameScene();focusScene();say('announce','');
  state.near=null;updateLocation();previous=0;
}
// `tip` says what to work on next.
function won(message,tip=''){
  const a=state.activity;
  if(!a||a.done)return;
  a.done=true;clearInput();fx('stamp');
  const i=a.i,rec=records[i],value=timed(i)?round(clockOf({t:a.finishAt-1,extra:a.extra})*10)/10:a.result;
  const record=keepBest(rec,value);
  const first=!prefs.stamps.includes(i);
  if(first){prefs.stamps.push(i);if(i===5)prefs.cap=true}
  save();
  const next=events.findIndex((e,j)=>!prefs.stamps.includes(j));
  panel('won',events[i].short,'Stamp earned · '+prefs.stamps.length+' / 6',`
    <div class="stamp">${icon(events[i].icon,44)}</div>
    <p>${message}</p>${medalLine(rec,value)}${boardLine(rec[0],timed(i)?clockOf({t:a.finishAt-1,extra:a.extra}):value,[0,a.earned,a.throws,a.best][i])}
    ${tip?'<p class="small tip" id="tip">'+tip+'</p>':''}
    <p class="small" id="best">${record?'New record! ':''}${bestText(i)}</p>${next<0?'<p class="small">All six traditions complete! Save a personalized yearbook page from your journal.</p>':i===5&&first?'<p class="small">Bruno earned a graduation cap! Try it on in your journal.</p>':first?'<p class="small">Your journal has a new entry. Explore campus or try another tradition.</p>':''}
    ${i===5?classPhotoButton():''}
    <button class="primary" id="nextEvent">${next<0?'Open journal':'Next up · '+events[next].short}${icon('arrow',16)}</button>
    <div class="row resultActions"><button class="sub" id="retry">${icon('retry',17)} Try again</button><button class="sub" id="finish">Back to campus</button></div>`);
  if(i===5)$('takeClassPhoto').onclick=openClassPhoto;
  $('finish').onclick=()=>endActivity();resultFocus('nextEvent');
  $('retry').onclick=()=>{endActivity();beginEvent(i,a.initial)};
  $('nextEvent').onclick=()=>{endActivity();if(next<0)journalPanel();else eventDetail(next)};
}
// An event can also end without a stamp. Trying again is one press away, and nothing already earned is touched.
function lost(title,message,tip){
  const a=state.activity;
  if(!a||a.done)return;
  a.done=true;clearInput();fx('miss');note(131,.7,.2,'triangle',.07);
  const e=a.i===WATERFIRE?riverRide:events[a.i];
  panel('lost',title,(e.short||e.name)+' · Not this time',`
    <div class="stamp missed">${icon(e.icon,44)}</div><p>${message}</p><p class="small tip" id="tip">${tip}</p>
    <button class="primary" id="retry">${icon('retry',17)} Try again</button>
    <button class="sub" id="finish">Back to campus</button>`);
  $('finish').onclick=()=>endActivity();resultFocus('retry');
  $('retry').onclick=()=>{endActivity();beginEvent(a.i,a.initial)};
}
// Event controls name keys for a keyboard and buttons for a gamepad. On touch the buttons are simply tapped.
const inputKey=(keyboard,gamepad)=>({keyboard,gamepad})[state.input]||'';
const keyChip=(keyboard,gamepad)=>{const k=inputKey(keyboard,gamepad);return k?' <kbd>'+k+'</kbd>':''};
// Text that names a key is written by a function, kept here while its element is on the page. When the player
// changes to another input, eventControls writes it again.
const inputTexts=new Map();
function inputText(id,write){const e=$(id);inputTexts.set(e,write);write(e)}
// The name and tooltip of an icon button, with its key. A gamepad can't hover, so there the button wears a badge.
function keyLabel(id,text,keyboard,gamepad,badge=gamepad){
  inputText(id,e=>{
    const key=inputKey(keyboard,gamepad),name=text+(key?' ('+key+')':'');
    e.title=name;e.setAttribute('aria-label',name);
    if(state.input==='gamepad'&&badge)e.dataset.pad=badge;else delete e.dataset.pad;
  });
}
// The game view holds the keyboard focus during play. It carries the name of the activity for screen readers, and
// as an application it gets the letter keys that they would otherwise take for browsing.
const sceneText=$('scene').getAttribute('aria-label');
$('scene').setAttribute('role','application');
function nameScene(){
  const a=state.activity,key=inputKey('Escape','B');
  $('scene').setAttribute('aria-label',a?a.name+(key?'. Press '+key+' to leave.':''):sceneText);
}
const focusScene=()=>$('scene').focus({preventScroll:true});
// Hide controls that are done with. Focus on one of them moves to the game view, not back to the top of the page.
function stow(id){const e=$(id);if(e.contains(document.activeElement))focusScene();e.hidden=true}
function eventControls(){
  for(const [e,write] of inputTexts)if(e.isConnected)write(e);else inputTexts.delete(e);
  const a=state.activity;
  if(!a)return;
  nameScene();
  if(a.i===CLASS_PHOTO)classButtons(a);
  if(a.i===-1)$('roomAction').innerHTML=icon(a.room.icon,18)+a.room.action+keyChip('F','X');
  if($('drum')){$('drum').innerHTML='<u></u>Kick'+keyChip('Space','A');$('snare').innerHTML='<u></u>Snare'+keyChip('F','X')}
  if($('replay'))$('replay').innerHTML='Replay'+keyChip('Space','A');
  if(a.i===1)a.buttons?.forEach((b,i)=>{
    b.textContent=inputKey('ASDF'[i],'←↑↓→'[i]);
    b.setAttribute('aria-label',organNames.touch[i]+inputKey(', key '+'ASDF'[i],', D-pad '+organNames.gamepad[i]));
  });
  if($('aimMsg')&&!a.throws)$('aimMsg').textContent={touch:'Tap just ahead of a snowman',keyboard:'Click just ahead of a snowman, or aim with the arrow keys and press Space',gamepad:'Aim just ahead with the left stick and press A to throw'}[state.input];
}
function activityKey(k){
  const a=state.activity;
  if(!a)return false;
  if(k==='KeyV')return false;
  if(a.i===TOUR){tourKey(k);return true}
  if(a.i===CLASS_PHOTO){
    if(k==='Space')$('tossCaps').click();
    if(k==='KeyP')$('saveClassPhoto').click();
    return true;
  }
  if(a.i===BAND){bandKey(a,k);return true}
  if(a.i===WATERFIRE){
    if(k==='ArrowLeft'||k==='KeyA')steer(a,-1);
    if(k==='ArrowRight'||k==='KeyD')steer(a,1);
    if(k==='Space'||k==='KeyF')stoke(a);
    return true;
  }
  if(a.i===1){
    const index=['KeyA','KeyS','KeyD','KeyF'].indexOf(k);
    if(index!==-1)organKey(a,index);
    else if(k==='Space')playPhrase(a);
  }
  if(k==='Space'&&a.i===2)throwBall(a);
  if(a.i===3&&(k==='Space'||k==='KeyD'))beat(a,0);
  if(a.i===3&&(k==='KeyF'||k==='KeyK'))beat(a,1);
  if(k==='KeyG')$('align')?.click();
  return state.locked||a.i===4;
}
function activityTap(e){
  let a=state.activity;
  if(a.i===2){aimAt(a,e);throwBall(a)}
}
function updateActivity(dt){
  const a=state.activity;
  if(a.done)return;
  if(a.i===TOUR){tourTick(a,dt);return}
  a.t+=dt;
  if(a.i===CLASS_PHOTO)return;
  if(a.i===WATERFIRE){waterTick(a,dt);return}
  if(a.i===BAND){bandTick(a,dt);return}
  if(a.room?.update)a.room.update(dt);
  a.moveCrowd?.();
  if(a.points)updateRoute(a);
  if(a.i===1)organTick(a);
  if(a.i===2)snowTick(a,dt);
  if(a.i===3)concertTick(a);
  if(a.i===4){
    player.y=16;state.liftTo=0;lanternRipple(a);danceTick(a,dt);
    const beat=floor(a.t/.57);
    if(a.last!==beat){a.last=beat;note([330,392,494,440,392,262,330,294][beat%8],.62,0,'sine',.043)}
  }
}
const goldMat=new T.MeshBasicMaterial({color:'#ffcc4d'}),lightPaper=new T.MeshBasicMaterial({color:'#ffbe62'});
// The middle of the march: straight through the gates, then along College Street, which bends a little on its way down.
const marchZ=x=>gateZ+min(0,(x+114)*.046);
// The two processions. A ring is x, z, how far it sways and how fast. Convocation comes up the street, through the gates
// and past Manning Hall to the Main Green. Commencement leaves by Slater Hall. People in the way are x, z, how far they
// walk to either side (dx, dz) and how long that takes, or "up" for alumni who climb the hill against the graduates.
const street=(x,side,...rest)=>[x,marchZ(x)+side,...rest];
const marches={
  0:{from:street(-177,0),limit:55,
    rings:[street(-163,2.6),street(-150,-2.6),street(-137,2.7),street(-124,-2.6),[-101.9,gateZ],[-84.2,-15.2],[-69.1,-19.5],[-52.5,-26.6],[-33,-27.2],[-17.1,-16.4],[-6.8,-23.7],[8.8,-4.9]],
    people:[street(-156.5,0,0,3.4,3.6),street(-143.5,0,0,3.4,3.1),street(-130.5,0,0,3.4,2.7),street(-113,0,0,2.6,3),[-94,-9.5,1.4,-1.4,3.3],[-61,-24,-.8,2.4,2.8],[-43,-26.2,0,1.7,2.8],[-26,-20,2,2,2.7],[-12,-18,1.8,-2.4,2.5]]},
  5:{from:[14,8],limit:60,
    rings:[[-4.7,14.5],[-18.7,23.9],[-39.2,27.5],[-56,26.5],[-72.7,15.3],[-86,1.5],[-101.9,gateZ],...[[-118,1.6],[-133,2],[-148,2.4],[-163,2.7],[-178,3],[-194,3]].map(([x,w],i)=>street(x,0,w,3.7-i*.17))],
    people:[[-11,20,-2,2.8,3],[-29,26,0,2.6,2.8],[-47.5,26.2,0,1.9,2.6],[-65,20.5,1.6,2.2,2.9],...[-120,-133,-146,-159,-172,-185,-198].map((x,i)=>[x,[-2.1,1.3,2.8,-.7,-2.9,2,0][i],'up'])]}
};
function procession(a){
  const out=a.i===5,m=marches[a.i],[x,z]=m.from;
  state.openGate=true;
  a.sign=out?1:-1;a.extra=0;a.centred=a.bumps=0;a.limit=m.limit;
  gateOpen(0);
  a.points=m.rings.map(([x,z,sway=0,period=1])=>({x,z,x0:x,z0:z,sway,period}));
  a.walkers=m.people.map(([x,z,dx,dz=0,period=1],i)=>({x0:x,z0:z,up:dx==='up',dx,dz,period,phase:luck(0,TAU)}));
  teleport(x,z,atan2(x-a.points[0].x,z-a.points[0].z));
  walkersMove(a);lineProcession(a,out);
  fx('gate');setupRoute(a);
}
// The people a march has to weave around. They keep walking with ambient motion off, because they are part of the game.
function walkersMove(a){
  for(const p of a.walkers){
    if(p.up){
      // Up the hill and back to the foot of it, out of sight below the last ring.
      const span=96,u=((p.x0+212+a.t*2.4)%span+span)%span;p.x=-212+u;p.z=marchZ(p.x)+p.z0+.5*sin(a.t*1.3+p.phase);p.yaw=PI/2;
    }else{
      const k=a.t*TAU/p.period+p.phase,s=sin(k);
      p.x=p.x0+p.dx*s;p.z=p.z0+p.dz*s;p.yaw=atan2(p.dx*cos(k),p.dz*cos(k));
    }
    if(p.actor){p.actor.g.position.set(p.x,elevation(p.x,p.z),p.z);p.actor.g.rotation.y=turn(p.actor.g.rotation.y,p.yaw,.2)}
  }
}
function lineProcession(a,out){
  const year=classYear(),wide=a.walkers?1.9:0;
  celebrationCrowd(a,hire=>{
    for(const p of a.walkers||[])p.actor=hire(p.x,p.z,p.yaw,'walk',0,out?p.up:true);
    for(const s of [-1,1])for(let i=0;i<(wide?out?43:34:out?35:23);i++){
      const x=-74-i*3.07,z=marchZ(x)+s*(rnd(2.98,3.57)+wide),edge=marchZ(x)+s*(4.24+wide);
      // The march turns off between the Greens, so nobody lines the way there.
      if(abs(x-gateX)<3||wide&&x>-92)continue;
      if(!isBlocked(x,z,.35))hire(x,z,s===1?PI:0,'reunion',0,i%3===0);
      if(i%4!==0||isBlocked(x,edge,.3))continue;
      const pole=group(a.group,x,elevation(x,edge),edge,PI/2);
      cyl(pole,iron,0,2.055,0,.043,4.11);ball(pole,goldMat,0,4.21,0,.12);
      const anniversary=out&&i>=12?[50,40,30,25,10,5][i/4-3]||0:0;
      const banner=anniversary?reunionBanner(year-anniversary):flagArt;
      for(const side of [1,-1])plane(pole,banner,s*.62,3.01,side*.065,1.09,1.95).rotation.y=side>0?0:PI;
      box(pole,iron,s*.58,4.03,0,1.37,.078,.08);
    }
  });
  if(out){
    const x=wide?-194:-176;
    a.confetti=Array.from({length:80},()=>box(a.temp,pick([maroon,white,goldMat]),rnd(x-7,x+7),rnd(3,11),marchZ(x)+rnd(-5,5),.1,.212,.032));
  }
}
function setupRoute(a){
  a.hoop=group(a.temp);
  const air=a.i===4;
  const r=air?3.05:1.93;
  ring(a.hoop,goldMat,0,0,0,r,.106,48);
  ring(a.hoop,lightPaper,0,0,0,r+.22,.026,48);
  if(air){
    ball(a.hoop,goldMat,0,0,0,.83,1.15,.83,2);
    for(let s of [-1,1])cyl(a.hoop,maroon,0,s,0,.45,.24);
  }else{
    for(let s of [-1,1])box(a.hoop,white,s*.28,.09,0,.78,.135,.13).rotation.z=-s*.75;
  }
  // The ring after this one, paler, so there is time to line it up.
  a.ahead=group(a.temp);ring(a.ahead,form('paleRing',()=>new T.MeshBasicMaterial({color:'#ffe9b0',transparent:true,opacity:.42,depthWrite:false})),0,0,0,r*.92,.05,48);
  $('route').hidden=false;$('route').innerHTML='<i>'+icon('jump',21)+'</i><span></span>'+(air?'<em id="wind" title="Wind"></em>':'')+'<button id="align"></button>';
  inputText('align',e=>e.innerHTML='Face goal'+keyChip('G','R3'));
  $('align').onclick=()=>{if(a.score<a.points.length){state.yaw=a.bearing;state.pitch=air?-.2:.005}};
  updateRoute(a);
}
const ringHeight=air=>air?17:2.13;
function updateRoute(a){
  const air=a.i===4;
  if(!air)gateOpen(a.sign*clamp(a.t/1.85,0,1));
  const t=prefs.motion?a.t:0;
  if(a.confetti){
    a.confetti.forEach((o,i)=>{o.rotation.z=t*3+i;o.position.y=elevation(o.position.x,o.position.z)+(i*.6+10000-t*2.5)%10});
  }
  if(a.finishAt){
    if(a.t>a.finishAt)won(air?'The lanterns are shining and the encore is flown. The Green is ready for Senior Sing.':a.i===5?'The gates are behind you. Congratulations, Brunonian!':'Welcome to Brown! The gates will open the other way at Commencement.',routeTip(a));
    return;
  }
  say('timer',timerText(a));
  if(clockOf(a)>=a.limit){
    lost(air?'The band has packed up':a.i===5?'The class has gone ahead':'The bell has stopped',(air?'You lit ':'You passed ')+a.score+' of '+a.points.length+(air?' lanterns':' rings')+' in time.',
      air?'Press on to the next lantern as soon as one lights, and hold for a burst on the long legs.':'Hold to run and look for the pale ring: it shows where the march goes next.');
    return;
  }
  if(a.walkers){walkersMove(a);bumpInto(a)}
  // Rings that sway are part of the game too, so they move whatever the motion setting.
  for(let i=a.score;i<min(a.score+2,a.points.length);i++){
    const p=a.points[i];if(!p.sway)continue;
    const k=a.t*TAU/p.period+i;
    p.x=p.x0+(air?p.sway*cos(k):0);p.z=p.z0+p.sway*sin(k);
  }
  const goal=a.points[a.score],after=a.points[a.score+1];
  const d=distance(player,goal);
  a.bearing=atan2(player.x-goal.x,player.z-goal.z);
  $('route').firstChild.style.transform='rotate('+(state.yaw-a.bearing)+'rad)';
  $('route').querySelector('span').textContent=round(d)+' m';
  say('score',(air?'Lanterns lit':'Rings')+' · '+a.score+' / '+a.points.length);
  a.hoop.position.set(goal.x,elevation(goal.x,goal.z)+ringHeight(air)+(air?0:.076*sin(t*3)),goal.z);
  a.hoop.rotation.y=air||!a.score?a.bearing:atan2(a.points[a.score-1].x-goal.x0,a.points[a.score-1].z-goal.z0);
  a.ahead.visible=!!after;
  if(after){a.ahead.position.set(after.x,elevation(after.x,after.z)+ringHeight(air),after.z);a.ahead.rotation.y=atan2(goal.x-after.x,goal.z-after.z)}
  // A ring counts on the way out of it, by how near the middle Bruno came. Skirting the rim is not enough.
  const reach=air?2.75:1.75,middle=air?.8:.42;
  a.close=min(a.close??Infinity,d);
  if(a.close<reach&&(d>a.close+.04||d<.25)){
    const centred=a.close<middle;a.close=undefined;
    note(392*Math.pow(1.13,a.score%8),.63);a.score++;
    if(centred){a.centred++;a.extra-=.5;chime(a.centred+4);cue('Dead centre · −0.5 s','great')}else cue(a.score+' / '+a.points.length);
    if(air)brightenLanterns(a);
    if(a.score===a.points.length){
      $('score').textContent=air?'All lanterns lit':'Procession complete';
      say('timer',timerText(a));stow('route');a.hoop.visible=a.ahead.visible=false;a.finishAt=a.t+1;state.locked=true;
      fx('gate');
    }else if(air&&a.score===6)cue('Encore! The lanterns sway','info',1500);
  }else if(d>a.close+3.4&&a.close<reach+2.2){cue('Wide of the ring · Turn back','bad');note(216,.2);a.close=undefined}
}
function routeTip(a){
  const n=a.points.length,hits=a.i===4?a.tangles:a.bumps;
  if(hits)return hits+(a.i===4?hits===1?' tangle with balloons':' tangles with balloons':hits===1?' bump':' bumps')+' cost '+hits*(a.i===4?2:1.5)+' seconds. '+(a.i===4?'Go round them on the side they are leaving.':'Pass behind people, not in front of them.');
  if(a.centred<n*.6)return a.centred+' of '+n+' through the middle. Each one takes half a second off, so line up the next ring early.';
  return a.centred+' of '+n+' through the middle, without a bump. '+(a.i===4?'Hold the burst for longer to go faster still.':'Cut the corners a little closer to go faster still.');
}
function bumpInto(a){
  if(a.t<(a.safe??1))return;
  for(const p of a.walkers){
    const d=distance(player,p);if(d>.86)continue;
    a.safe=a.t+1.3;a.bumps++;a.extra+=1.5;
    const x=player.x+(player.x-p.x)/(d||1)*.9,z=player.z+(player.z-p.z)/(d||1)*.9;
    if(!isBlocked(x,z,.51)){player.x=x;player.z=z}
    player.vx*=-.35;player.vz*=-.35;
    cue('Excuse me! · +1.5 s','bad');fx('miss');return;
  }
}
// The flight has two halves: the six lanterns in order, then an encore in a new order each time. The orders are picked so
// that the way round is always about as long.
function encore(points){
  const long=list=>list.slice(1).reduce((s,p,i)=>s+distance(p,list[i]),0);
  let best=points,off=Infinity;
  for(let k=0;k<40&&off>4;k++){
    const list=shuffle(points),d=list[0]===points[5]?Infinity:abs(long([points[5],...list])-206);
    if(d<off){off=d;best=list}
  }
  return best;
}
const balloonWay=1.95;
function dance(a){
  teleport(14,0,west,3);state.pitch=-.25;document.body.classList.add('dancing');
  hangLanterns(a);
  a.extra=0;a.centred=a.tangles=0;a.limit=75;
  const first=a.points;
  a.points=[...first,...encore(first)].map((p,i)=>({x:p.x,z:p.z,x0:p.x,z0:p.z,sway:i<6?0:1.5+(i-6)*.25,period:4.4-(i>6?(i-6)*.18:0)}));
  // Balloons that got away drift across the straight line between lanterns.
  a.balloons=a.points.map((p,i)=>{
    if(!i)return null;
    const q=a.points[i-1],l=distance(p,q)||1,u=.52;
    return {x0:lerp(q.x,p.x,u),z0:lerp(q.z,p.z,u),nx:(p.z-q.z)/l,nz:-(p.x-q.x)/l,phase:luck(0,TAU),period:luck(3.4,5)};
  });
  a.bunch=[0,1].map(()=>{
    const g=group(a.temp);
    for(const [x,y,z,c] of [[0,.5,0,'#fff6e4'],[.95,-.1,.3,maroon],[-.9,0,-.2,'#fff6e4'],[.2,-.5,-.8,maroon],[-.3,-.6,.75,'#fff6e4']])ball(g,c,x,y,z,.72,.88,.72,2);
    rod(g,'#fff6e4',[0,-.6,0],[.1,-3.2,0],.03);fuse(g);return g;
  });
  a.wind={x:0,z:0,goal:0,force:0,next:0};
  setupRoute(a);$('wind').innerHTML=icon('jump',15)+'<b></b>';danceTick(a,0);
}
function danceTick(a,dt){
  if(a.finishAt)return;
  // Gusts turn every few seconds and grow through the flight.
  const w=a.wind;
  if(a.t>=w.next){w.next=a.t+luck(4.5,6.5);w.goal=luck(-PI,PI);w.force=luck(1.6,2.6)+(a.score>=6?1.7:a.score*.12);if(a.t>1)note(150,.9,0,'triangle',.03)}
  const k=1-Math.exp(-dt*1.6);w.x=lerp(w.x,-sin(w.goal)*w.force,k);w.z=lerp(w.z,-cos(w.goal)*w.force,k);
  const x=player.x+w.x*dt,z=player.z+w.z*dt;
  if(!isBlocked(x,z,1,16)){player.x=x;player.z=z}
  $('wind').firstChild.style.transform='rotate('+(state.yaw-atan2(-w.x,-w.z))+'rad)';
  $('wind').lastChild.textContent='Wind '+round(hypot(w.x,w.z)*2.24);
  a.bunch.forEach((g,i)=>{
    const b=a.balloons[a.score+i];g.visible=!!b;if(!b)return;
    const s=4.2*sin(a.t*TAU/b.period+b.phase);b.x=b.x0+b.nx*s;b.z=b.z0+b.nz*s;
    g.position.set(b.x,elevation(b.x,b.z)+16.8,b.z);
    if(!i&&a.t>(a.safe??0)&&distance(player,b)<balloonWay+.75){
      a.safe=a.t+1.6;a.tangles++;a.extra+=2;cue('Tangled in balloons · +2 s','bad');fx('miss');
    }
  });
}
function hangLanterns(a){
  a.points=[[-13,0],[-16,-29],[9,-29],[12,7],[8,33],[-15,33]].map(([x,z])=>({x,z}));
  lanternCanopy(a);seniorSing(a);
}
// ---------- The organ recital. Every performance has new melodies: a walk over four pipes, with short and long notes.
const chord=[261.63,329.63,392,523.25];
const organNames={keyboard:['A','S','D','F'],gamepad:['left','up','down','right'],touch:['C','E','G','High C']};
const recital=[[3,.66],[4,.6],[5,.54],[7,.5],[6,.58,true]];
function compose(n){
  const out=[floor(luck(0,4))];
  while(out.length<n){
    const last=out.at(-1),next=floor(luck(0,4));
    if(next===last&&(out.at(-2)===last||luck()<.6))continue;
    out.push(next);
  }
  return out;
}
function makeRecital(){
  return recital.map(([n,beat,trick])=>({notes:compose(n),beat,trick,gaps:Array.from({length:n-1},(_,i)=>trick?1:[1,.7,1.5][floor(luck(0,i?3:2))])}));
}
// The keys to press for a phrase: the last one runs backwards.
const answer=p=>p.trick?[...p.notes].reverse():p.notes;
function organ(a){
  enterInterior(a,'sayles');a.tune=makeRecital();a.candles=4;a.earned=0;a.slips=a.rushed=a.dragged=0;
  $('mechanic').innerHTML=`<div class="organPanel panel"><div class="row"><b><span id="prompt" aria-live="polite"></span><span id="phraseStep" aria-hidden="true"></span></b><span id="candles" role="img"></span><button id="replay"></button></div>
  <div class="piano">${[0,1,2,3].map(i=>`<button data-note="${i}"></button>`).join('')}</div></div>`;
  a.buttons=[...document.querySelectorAll('[data-note]')];eventControls();
  a.buttons.forEach((b,i)=>b.onclick=()=>organKey(a,i));
  $('replay').onclick=()=>{if(a.ready){a.clean=false;playPhrase(a,'Once more. Watch')}};
  candleLight(a);a.clean=true;playPhrase(a);
}
function candleLight(a){
  $('candles').innerHTML=[0,1,2,3].map(i=>`<i class="${i<a.candles?'':'out'}">${icon(i<a.candles?'flame':'close',15)}</i>`).join('');
  $('candles').setAttribute('aria-label',a.candles+' of 4 candles burning');
}
// The lights and the sound carry the melody. A screen reader gets it as key names, once.
function playPhrase(a,text){
  const p=a.tune[a.score];
  a.ready=false;a.step=0;a.until=a.t+.9;a.light=-1;a.noteIndex=-1;
  say('prompt',text||(p.trick?'Trick! Watch, then play it backwards':'Watch the keys'));say('phraseStep','');
  say('score','Phrase '+(a.score+1)+' of '+a.tune.length+' · Applause '+applause(a)+'%');
  say('announce','Listen: '+p.notes.map(i=>organNames[state.input][i]).join(', ')+(p.trick?'. Then play it backwards':''));
}
function playPipe(i){
  note(chord[i],.82);note(chord[i]*2,.59,0,'triangle',.041);note(chord[i]*.5,.72,0,'sine',.118);
}
// A right key is worth 5, 10 if it is roughly in rhythm and 15 if it is right on time. The trick phrase has no rhythm,
// and 20 a key. A phrase without a slip or a replay adds 20 more. Applause is the share of the most there is to earn.
const recitalMost=recital.reduce((s,[n,,trick])=>s+n*(trick?20:15)+20,0);
const applause=a=>round(a.earned/recitalMost*100);
function organTick(a){
  const p=a.tune[a.score];
  if(!a.ready&&a.t>=a.until){
    a.noteIndex++;
    if(a.noteIndex>=p.notes.length){a.ready=true;a.lastKey=a.t;say('prompt',p.trick?'Backwards!':'Your turn');say('phraseStep','');say('announce','');a.light=-1}
    else{
      const gap=(p.gaps[a.noteIndex]??1.1)*p.beat;
      a.until=a.t+gap;a.light=p.notes[a.noteIndex];playPipe(a.light);a.off=a.t+min(.45,gap*.68);
      say('phraseStep',' · '+(a.noteIndex+1)+' / '+p.notes.length);
    }
  }
  if(a.ready&&a.t-a.lastKey>7){slip(a,'The hall is waiting');return}
  if(a.t>a.off)a.light=-1;
  lightPipes(a);
  a.buttons.forEach((b,i)=>b.classList.toggle('lit',a.light===i));
}
function slip(a,why){
  a.candles--;a.clean=false;a.slips++;a.pending=0;candleLight(a);fx('miss');cue(why+' · A candle goes out','bad');
  if(!a.candles){lost('Lights out','The last candle went out in phrase '+(a.score+1)+' of '+a.tune.length+'.','Say the keys to yourself as they light up. A replay costs a little applause, but no candle.');return}
  playPhrase(a,'Not quite! Watch');
}
function organKey(a,i){
  if(!a.ready||a.done)return;
  const p=a.tune[a.score],keys=answer(p),gap=a.t-a.lastKey;
  a.light=i;a.off=a.t+.26;playPipe(i);
  if(keys[a.step]!==i){slip(a,'Wrong key');return}
  if(!a.step)a.pending=0;
  // Short, middling and long notes should come back as they were played.
  const want=a.step&&!p.trick?p.gaps[a.step-1]*p.beat:0,off=want?gap-want:0,tight=abs(off)<=.055,timely=abs(off)<=max(.12,want*.2);
  a.pending+=p.trick?20:tight?15:timely?10:5;
  if(want&&!tight){if(off<0)a.rushed++;else a.dragged++;cue(timely?'Nearly in time':off<0?'Too early':'Too late','info',500)}
  else if(want)cue('In time','good',450);
  a.step++;a.lastKey=a.t;
  $('prompt').textContent=(p.trick?'Backwards! · ':'Your turn · ')+a.step+' / '+keys.length;
  if(a.step<keys.length)return;
  a.earned+=a.pending+(a.clean?20:0);
  if(a.clean){cue('Clean phrase','great');chime(a.score+5)}
  a.clean=true;
  if(++a.score<a.tune.length){playPhrase(a,a.tune[a.score].trick?undefined:'Nice! Next phrase');return}
  a.result=applause(a);
  won('Five melodies echoed through Sayles Hall, and the last one ran backwards. The applause reached '+a.result+'%.',
    a.slips?a.slips+(a.slips===1?' slip':' slips')+' cost the clean-phrase bonus. A replay is cheaper than a guess.':a.rushed+a.dragged>3?'You '+(a.rushed>a.dragged?'rushed '+a.rushed:'dragged '+a.dragged)+' notes. Tap along while the organ plays to keep its rhythm.':'Every key and nearly every note in time.');
}
// ---------- Snow day. Bruno stands at the south edge of the Wriston lawn and throws north, towards Sears House.
const range={x:119,z:144,far:131};
const snowLength=45,handful=5;
// Each third of the match: how fast the snowmen go, how far, and the most the wind carries a throw, in metres.
const snowWaves=[{pace:1,reach:1.4,wind:.3},{pace:1.2,reach:2.2,wind:.9},{pace:1.4,reach:2.8,wind:1.5}];
function snowDay(a){
  teleport(range.x,range.z,0);
  state.pitch=-.12;state.zoom=.74;
  makeSnowmen(a);runners(a);
  a.shots=[];a.cursor={x:0,y:0};a.throws=a.streak=a.bestStreak=a.tally=a.oops=0;a.hand=handful;a.pack=0;a.clock=0;a.wave=-1;a.wind=0;
  $('mechanic').innerHTML='<div class="controls panel snowBox"><b id="aimMsg" aria-live="polite"></b><span id="balls" role="img"></span><span id="snowWind"></span></div><div id="cross"></div>';eventControls();
  scoreSnow(a);
}
function makeSnowmen(a){
  a.targets=[];
  for(let i=0;i<3;i++){
    const g=group(a.temp);
    const color=[maroon,'#276f76','#c25619'][i];
    ball(g,white,0,.77,0,.87,.89,.87);
    ball(g,white,0,1.77,0,.637,.674,.67);
    cyl(g,color,0,2.3,0,.7,.105);
    cyl(g,color,0,2.54,0,.46,.48,.41);
    cyl(g,color,0,1.31,0,.68,.24);
    cyl(g,'#e47121',0,1.77,.82,.113,.59,.015).rotation.x=PI/2;
    for(let s of [-1,1]){
      ball(g,nose,s*.22,1.93,.61,.066);
      rod(g,'#6b4328',[s*.5,1,0],[s*1.3,1.68,0],.056);
    }
    for(let j=0;j<3;j++)ball(g,iron,0,.59+j*.22,.84,.072);
    shade(g,0,0,3,2.31);
    a.targets.push({g,respawn:0,worth:i===1?1:2,phase:i*2.1});
  }
}
// Two who only cross the lawn: a snowman on skis, worth three, and a professor under an umbrella, whom nobody should hit.
function runners(a){
  const skier=group(a.temp),prof=group(a.temp);
  ball(skier,white,0,.72,0,.62,.68,.62);ball(skier,white,0,1.5,0,.48,.5,.48);cyl(skier,goldMat,0,1.95,0,.5,.1);cyl(skier,goldMat,0,2.18,0,.34,.4,.3);
  for(const s of [-1,1]){box(skier,maroon,0,.06,s*.3,2.4,.07,.2);rod(skier,iron,[s*.45,1.1,0],[s*.9,.1,.2],.04)}
  shade(skier,0,0,3,1.8);
  box(prof,'#2c2a35',0,.95,0,.75,1.5,.5);ball(prof,'#ffcd9a',0,1.9,0,.27,.3,.26);ball(prof,'#8b8b90',0,2.03,-.05,.29,.2,.28);
  cyl(prof,'#1f3f57',0,2.72,0,1.45,.5,.06,10);rod(prof,iron,[.35,1.1,.1],[.05,2.9,0],.035);
  shade(prof,0,0,2.2,1.5);
  for(const g of [skier,prof]){fuse(g);g.visible=false}
  a.targets.push({g:skier,cross:true,worth:3,from:0,until:0},{g:prof,cross:true,worth:-3,from:0,until:0,prof:true});
}
const snowTimes=a=>1+min(2,floor(a.streak/3));
function scoreSnow(a){
  $('score').textContent=pointsOf(a.tally)+' · '+Math.ceil(max(0,snowLength-a.clock))+' s'+(a.streak>2?' · ×'+snowTimes(a):'');
  if($('balls').dataset.n===String(a.hand))return;
  $('balls').dataset.n=a.hand;$('balls').setAttribute('aria-label',a.hand+' snowballs ready');
  $('balls').innerHTML=Array.from({length:handful},(_,i)=>'<i class="'+(i<a.hand?'':'out')+'"></i>').join('');
}
function aimAt(a,e){
  a.cursor.x=e.clientX/innerWidth*2-1;a.cursor.y=1-e.clientY/innerHeight*2;
}
const heart=o=>o.g.position.clone().add(V(0,1.46,0));
// Where a throw lands: under the cross hairs, at the depth of the target closest to it, a third of the way corrected
// towards one that is almost covered. The wind then carries it off.
function throwBall(a){
  if(a.t<a.cooldown||a.done||a.clock>=snowLength)return; // After the bell only the balls in the air count.
  if(!a.hand){a.cooldown=a.t+.25;cue('Packing snow…','info',500);note(140,.08);return}
  a.cooldown=a.t+.19;a.hand--;
  const from=V(player.x+.52,elevation(player.x,player.z)+1.3,player.z),caster=new T.Raycaster();
  caster.setFromCamera(a.cursor,camera);
  const {ray}=caster;let closest=Infinity,target;
  for(const o of a.targets){
    if(!o.g.visible)continue;
    const c=heart(o),l=ray.distanceToPoint(c);
    if(l<closest){closest=l;target=c}
  }
  const end=target&&closest<5?ray.at((target.z-ray.origin.z)/ray.direction.z,V()):ray.at(21,V());
  if(target&&closest<.75)end.lerp(target,.3);
  end.x+=a.wind;
  const m=ball(a.temp,'#f6fcff',0,0,0,.24);
  a.shots.push({m,from,end,t:a.t,flight:clamp(from.distanceTo(end)/30,.3,.7)});a.throws++;scoreSnow(a);
  note(248,.22);
}
function snowTick(a,dt){
  a.clock+=dt;
  const wave=min(2,floor(a.clock/snowLength*3)),w=snowWaves[wave];
  if(wave!==a.wave){
    a.wave=wave;a.wind=round(luck(.45,1)*w.wind*(luck()<.5?-1:1)*10)/10;a.pace??=0;
    $('snowWind').innerHTML=icon('jump',15)+'Wind '+['light','fresh','strong'][wave];
    $('snowWind').firstChild.style.transform='rotate('+(a.wind>0?90:-90)+'deg)';
    if(wave)cue(wave===1?'The wind picks up · Skier ahead!':'Last fifteen seconds!','info',1400);
  }
  if(a.hand<handful&&(a.pack+=dt)>=.82){a.pack=0;a.hand++;note(392,.05,0,'sine',.03)}
  // Keys and a stick move the cross hairs, a little slower over a target.
  const x=pressed('ArrowRight','KeyD')-pressed('ArrowLeft','KeyA')+joystick.x,y=pressed('ArrowUp','KeyW')-pressed('ArrowDown','KeyS')-joystick.y;
  if(x||y){
    const over=a.targets.some(o=>o.g.visible&&!o.prof&&(p=>hypot((p.x-a.cursor.x)*camera.aspect,p.y-a.cursor.y)<.17)(heart(o).project(camera)));
    a.hold=min(1,(a.hold||0)+dt*3);
    const v=dt*(over?.62:1.25)*(.45+.55*a.hold);
    a.cursor.x=clamp(a.cursor.x+x*v,-1,1);a.cursor.y=clamp(a.cursor.y+y*v,-1,1);
  }else a.hold=0;
  $('cross').style.left=(a.cursor.x+1)*50+'%';$('cross').style.top=(1-a.cursor.y)*50+'%';
  a.pace+=dt*w.pace;
  const spread=min(5.8,camera.aspect*5.9),tight=min(1,camera.aspect*1.35);
  a.targets.forEach((o,i)=>{
    if(o.cross){
      // The skier comes by from the second wave on, the professor from the start.
      if(o.until<=a.clock&&a.clock>(o.from+(o.gap??(o.prof?5:snowLength/3+1)))){
        o.from=a.clock;o.time=o.prof?luck(6.5,8):luck(3.4,4.4)-(wave===2?.5:0);o.until=a.clock+o.time;o.gap=o.time+luck(2.5,5);o.side=luck()<.5?-1:1;o.hit=false;
      }
      const u=(a.clock-o.from)/(o.time||1);o.g.visible=o.until>a.clock&&u>=0&&!o.hit;if(!o.g.visible)return;
      const x=range.x+o.side*lerp(-1,1,u)*(spread+4.5),z=range.far+(o.prof?3.6:-4.6);
      o.g.position.set(x,elevation(x,z),z);o.g.rotation.y=o.prof?0:o.side>0?0:PI;return;
    }
    o.g.visible=o.respawn<=a.t;
    // Two swings of different length: hard to know by heart, easy to follow. From the second wave they duck as well.
    const k=a.pace,x=range.x+(i-1)*spread+(sin(k*1.15+o.phase)+.4*sin(k*1.9+o.phase*2))*w.reach*.8*tight,z=range.far+(i===1?2:-2.2)+.67*sin(k*1.2+i);
    const nod=wave?sin(k*1.1+o.phase*3):0,dip=clamp((nod-.62)*9,0,1);
    o.g.position.set(x,elevation(x,z)-1.75*dip,z);
  });
  for(let i=a.shots.length-1;i>=0;i--){
    const shot=a.shots[i],q=clamp((a.t-shot.t)/shot.flight,0,1);
    shot.m.position.lerpVectors(shot.from,shot.end,q);shot.m.position.y+=sin(q*PI)*2.21;
    if(q<1)continue;
    shot.m.removeFromParent();a.shots.splice(i,1);snowLands(a,shot.end);
  }
  scoreSnow(a);
  if(a.clock<snowLength||a.shots.length)return;
  a.result=a.tally;const share=round(a.score/max(1,a.throws)*100);
  const tip=a.oops?'The professor cost you '+a.oops*3+' points. Wait until the umbrella has passed.':share<60?share+'% of your throws hit. Wait for a snowman to turn, and aim where it is going.':a.bestStreak<9?'Your longest streak was '+a.bestStreak+'. From six in a row, every hit counts three times.':'A streak of '+a.bestStreak+'. Try the skier for more: three points, tripled.';
  if(a.tally<snowPass){lost('The bell for class','You scored '+pointsOf(a.tally)+' in '+a.throws+' throws. A stamp takes '+snowPass+'.',tip);return}
  won(a.score+' hits in '+a.throws+' throws. A fine snow day on Wriston Quad.',tip);
}
const snowPass=15;
function snowLands(a,end){
  let near=Infinity,hit=null;
  for(const o of a.targets){if(!o.g.visible)continue;const d=heart(o).distanceTo(end);if(d<near){near=d;hit=o}}
  if(near>1.02){
    a.streak=0;cue(near<1.7&&!hit.prof?'A whisker '+(hit.g.position.x>end.x?'left':'right'):'Missed','bad');fx('miss');
    say('aimMsg',near<1.7?'So close!':'Missed');return;
  }
  if(hit.prof){
    a.streak=0;a.oops++;a.tally=max(0,a.tally-3);hit.hit=true;hit.until=a.clock;
    cue('Sorry, professor! · −3','bad',1200);fx('miss');say('aimMsg','That was the professor!');return;
  }
  const worth=hit.worth*snowTimes(a);
  a.streak++;a.bestStreak=max(a.bestStreak,a.streak);a.score++;a.tally+=worth;
  if(hit.cross){hit.hit=true;hit.until=a.clock}else{hit.g.visible=false;hit.respawn=a.t+.95}
  cue('+'+worth+(a.streak===3?' · Double from here':a.streak===6?' · Triple from here':''),a.streak>=3?'great':'good');fx('switch');chime(a.streak);
  say('aimMsg','Direct hit!');
}
function concertStage(a){
  const stage=group(a.group,-8,elevation(-8,0),0,west);
  box(stage,iron,0,.79,0,22,1.58,8);
  box(stage,'#522747',0,5,-3.45,20,7.5,.68);
  for(let s of [-1,1]){
    for(let k=0;k<2;k++){
      box(stage,iron,s*9,2.9+k*2.6,3,2.4,2.6,1.9);
      cyl(stage,'#14141f',s*9,2.9+k*2.6,4.02,1,.17,1,20).rotation.x=PI/2;
      cyl(stage,'#463948',s*9,2.9+k*2.6,4.17,.41,.16,.41,20).rotation.x=PI/2;
    }
    cyl(stage,iron,s*10,5,0,.16,10.1);
  }
  box(stage,iron,0,10,0,20,.23,.28);
  liveBand(a,stage);stagePulse(a);
}
// ---------- Spring Weekend. A song is a list of bars of eight steps: k is the kick, s the snare. Each section picks its
// bars from a few of equal weight, so no two sets are quite the same.
const songParts=[
  [100,['k...s...'],1],[100,['k...s...','k.k.s...'],2],
  [100,['k..ks...','k.k.s.k.','k.s...s.'],3],[104,['k.s.k.s.','k.kss...','kk..s.s.'],3],
  [104,['....s.ss'],1],[108,['k.ssk.s.','kk.sk.s.','k.skk.s.'],3],[118,['kksskks.','k.sskkss','kskk.sks'],2],[118,['ksksssk.'],1]
];
const drumSpan=2.1; // Seconds a note takes to roll in.
const drumWindows=[[.045,1,'Perfect'],[.09,.78,'Great'],[.14,.42,'Good']];
function makeSong(){
  let t=2.6;const notes=[],steps=[];
  for(const [bpm,bars,n] of songParts){
    const order=shuffle(bars);
    for(let i=0;i<n;i++)for(const c of order[i%order.length]){
      steps.push(t);if(c!=='.')notes.push({t,lane:c==='s'?1:0});
      t+=30/bpm;
    }
  }
  return {notes,steps,end:t+.6};
}
function concert(a){
  teleport(8,0,west);state.pitch=.025;
  concertStage(a);
  Object.assign(a,makeSong(),{streak:0,best:0,weight:0,strays:0,misses:0,next:0,stepAt:0,energy:60,early:0,late:0});
  $('mechanic').innerHTML='<div class="beatBox panel"><div class="row"><b id="feedback" aria-live="polite">Ready…</b><span class="meter crowdMeter" id="crowd" role="img"><i></i></span></div><div class="track" aria-hidden="true"><i></i></div><div class="drums"><button id="drum"></button><button id="snare"></button></div></div>';eventControls();
  const track=$('mechanic').querySelector('.track');
  for(const n of a.notes){n.e=document.createElement('span');n.e.className=n.lane?'snare':'kick';n.e.hidden=true;track.append(n.e)}
  a.track=track;
  ['drum','snare'].forEach((id,lane)=>{
    $(id).onpointerdown=e=>{e.preventDefault();beat(a,lane)};
    $(id).onclick=e=>{if(e.detail===0)beat(a,lane)};
  });
  // The feedback line speaks at turning points only. Two live lines, or one for each note, would talk over the music.
  $('score').removeAttribute('aria-live');beatScore(a);
}
const tightness=a=>max(0,round((a.weight-a.strays*.3)/a.notes.length*100));
function beatScore(a){
  say('score','Streak · '+a.streak+'    '+floor(100*min(1,a.t/a.end))+'% of the song');
  $('crowd').firstChild.style.width=a.energy+'%';$('crowd').setAttribute('aria-label','Crowd '+round(a.energy)+'%');$('crowd').classList.toggle('low',a.energy<30);
}
function crowdMood(a,d){
  a.energy=clamp(a.energy+d,0,100);beatScore(a);
  if(a.energy<=0)lost('The crowd has drifted off','You kept them for '+floor(100*min(1,a.t/a.end))+'% of the song.',a.strays>a.misses?'Stray hits lose the crowd as well. Play only the notes you see.':'Watch the line, not the drums: hit each note as it gets there.');
}
function concertTick(a){
  stagePulse(a);
  const width=a.track.clientWidth;
  for(const n of a.notes){
    const u=(n.t-a.t)/drumSpan,show=!n.done&&u<1.02&&u>-.12;
    if(n.e.hidden===show)n.e.hidden=!show;
    if(show)n.e.style.transform='translateX('+(width*(.14+.84*u)).toFixed(1)+'px)';
  }
  // The band plays on whatever Bruno does: bass on the beat, a tune over it.
  while(a.stepAt<a.steps.length&&a.steps[a.stepAt]<=a.t){
    const k=a.stepAt++,bar=floor(k/8);
    if(k%2===0)note([98,98,131,147][bar%4]*(k%8===6?1.5:1),.32,0,'triangle',.075);
    if(k%4===2||bar>5&&k%2)note([392,440,523,587,659,587,523,440][(k*3+bar)%8],.3,0,'sine',.04);
  }
  while(a.next<a.notes.length&&(a.notes[a.next].done||a.t>a.notes[a.next].t+.14)){
    const n=a.notes[a.next++];if(n.done)continue;
    n.done=true;a.misses++;if(a.streak>4)say('feedback','Streak lost at '+a.streak);a.streak=0;cue('Missed','bad',420);crowdMood(a,-6);
    if(a.done)return;
  }
  if(floor(a.t*4)!==a.shown){a.shown=floor(a.t*4);beatScore(a)}
  if(a.t<a.end)return;
  a.result=tightness(a);
  const off=a.early>a.late*1.6?'You tend to hit early. Wait for the note to touch the line.':a.late>a.early*1.6?'You tend to hit late. Start the stroke a little before the line.':'';
  won('The set is over, and the Green wants more. '+a.result+'% tight, with a streak of '+a.best+' over '+a.notes.length+' notes.',
    a.strays>3?a.strays+' stray hits cost '+round(a.strays*30/a.notes.length)+'%. Leave the rests empty.':a.misses>2?a.misses+' notes slipped by. Watch the right-hand end of the track for what is coming.':off||'Perfect hits count most. Listen for the bass: it lands on the beat.');
}
function beat(a,lane=0){
  if(a.done)return;
  if(lane){note(210,.12,0,'square',.035);note(1700,.07,0,'triangle',.05)}else{note(92,.28,0,'triangle',.15);note(58,.2,0,'sine',.12)}
  const pad=$(lane?'snare':'drum');pad.classList.add('struck');setTimeout(()=>pad.classList.remove('struck'),90);
  state.wave=state.time+.3;
  // The nearest note in this lane that is still open. One of the other drum's notes here means the wrong hand.
  let best=null,wrong=null;
  for(let i=a.next;i<a.notes.length&&a.notes[i].t<a.t+.2;i++){
    const n=a.notes[i],d=abs(n.t-a.t);if(n.done)continue;
    if(n.lane===lane){if(d<=.14&&(!best||d<abs(best.t-a.t)))best=n}
    else if(d<=.1)wrong=n;
  }
  if(!best){
    if(a.t<1.6)return; // Trying the drums before the count-in is free.
    a.strays++;if(a.streak>4)say('feedback','Streak lost at '+a.streak);a.streak=0;
    if(wrong){wrong.done=true;a.misses++}
    cue(wrong?'Wrong drum':'Stray hit','bad',450);fx('miss');crowdMood(a,-4);return;
  }
  const off=a.t-best.t,[,worth,name]=drumWindows.find(w=>abs(off)<=w[0]+1e-6)||drumWindows[2];
  best.done=true;a.strike=a.t;a.streak++;a.best=max(a.best,a.streak);a.score++;a.weight+=worth;
  if(worth<1){if(off<0)a.early++;else a.late++}
  cue(name+(worth===1?'':off<0?' · early':' · late'),worth===1?'great':'good',420);
  if(a.streak%10===0){say('feedback',a.streak+' in a row!');chime(a.streak/5)}
  crowdMood(a,worth===1?3:worth>.5?2:.5);
}
