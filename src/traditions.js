const walkKeys={touch:'Move with the stick and hold the jump button to run.',keyboard:'Move with W, A, S and D and hold Shift to run.',gamepad:'Move with the left stick and hold RT to run.'};
const events=[
  {short:'Convocation',name:'Opening Convocation',icon:'hall',date:'September',where:'Van Wickle Gates',season:'Fall',hour:10,loc:'gates',
   story:'On the first day of a new academic year, Brown turns the Van Wickle Gates inward. Students walk up College Hill and through the gates to the sound of bells.',
   how:'Walk through each gold ring in order, from College Street to the Quiet Green. {keys} The arrow at the bottom points to the next ring.',
   keys:walkKeys},
  {short:'Halloween',name:'Midnight Organ Recital',icon:'music',date:'October 31',where:'Sayles Hall',season:'Fall',hour:0,loc:'sayles',
   story:'Students bring costumes, blankets and pillows to Sayles Hall for a midnight Halloween concert on its historic pipe organ.',
   how:'Watch the keys light up. Repeat the melody with the four keys on screen{keys}. Complete three phrases.',
   keys:{keyboard:' or A, S, D and F',gamepad:' or the D-pad'}},
  {short:'Snow day',name:'Wriston Snow Day',icon:'Winter',date:'Winter',where:'Wriston Quad',season:'Winter',hour:14,loc:'wriston',
   story:'A big snowstorm has been known to bring students out to Wriston Quad for a campus snowball fight. Bruno has set up a practice range.',
   how:'Hit five moving snowmen. {keys} Lead your throws a little!',
   keys:{touch:'Tap a snowman to throw.',keyboard:'Click a snowman to throw, or aim with the arrow keys and press Space.',gamepad:'Aim with the left stick and press A to throw.'}},
  {short:'Spring Weekend',name:'Spring Weekend',icon:'star',date:'April',where:'Main Green',season:'Spring',hour:16,loc:'main',
   story:'Brown’s student-run concert agency brings musicians to campus for Spring Weekend. Bruno is sitting in on drums for the opening set.',
   how:'Hit eight beats. {keys} when the moving note crosses the gold zone. Misses reset your streak, and the band keeps playing.',
   keys:{touch:'Tap the drum',keyboard:'Click the drum or press Space',gamepad:'Press A'}},
  {short:'Campus Dance',name:'Campus Dance',icon:'moon',date:'May · Friday',where:'Main Green',season:'Spring',hour:21,loc:'main',
   story:'Paper lanterns light the Main Green on the Friday of Commencement weekend. At midnight, seniors gather on the steps of Sayles Hall for Senior Sing.',
   how:'Light the six gold lanterns above the dancers in order. {keys} Your altitude is fixed for this flight. The arrow at the bottom points to the next lantern.',
   keys:{touch:'Steer with the stick and drag to look.',keyboard:'Steer with W, A, S and D and turn with the left and right arrows.',gamepad:'Steer with the left stick and look with the right.'}},
  {short:'Commencement',name:'Commencement',icon:'flag',date:'May · Sunday',where:'Van Wickle Gates',season:'Spring',hour:10.5,loc:'gates',
   story:'This time the gates swing outward. Graduates march down College Hill as faculty, alumni, family and friends cheer them on.',
   how:'Follow the gold rings from the Quiet Green out through the gates. {keys} A surprise waits farther down College Street.',
   keys:walkKeys}
];
// Personal bests: [save key, higher is better, format, gold / silver / bronze thresholds]. Processions and the
// dance are timed. Gold sits close to a flawless run (sprinting the processions, no misses), silver at a clean
// unhurried one, bronze at a finish with a few slips.
const seconds=v=>v.toFixed(1)+' s',records=[['convocation',false,seconds,[6.5,10,15]],['organ',false,v=>v+(v===1?' wrong key':' wrong keys'),[0,2,5]],
  ['snow',false,v=>v+' throws',[5,7,10]],['concert',true,v=>'streak of '+v,[8,5,3]],['dance',false,seconds,[17,22,30]],['commencement',false,seconds,[11.5,18,26]]];
const timed=i=>[0,4,5].includes(i);
// Elapsed time and the best medal still in reach: "12.3 s · Silver 18.0 s".
function timerText(a){
  const cuts=records[a.i][3],t=round(a.t*10)/10,m=cuts.findIndex(c=>t<=c);
  return seconds(t)+(m<0?'':' · '+medals[m]+' '+seconds(cuts[m]));
}
const bestText=i=>{const [key,,fmt]=records[i];return key in prefs.best?'Personal best · '+fmt(prefs.best[key]):''};
const medals=['Gold','Silver','Bronze'];
// 0 gold, 1 silver, 2 bronze, -1 none. With no value, the medal of the personal best.
function medal(i,value=prefs.best[records[i][0]]){
  const [,high,,cuts]=records[i];
  return value===undefined?-1:cuts.findIndex(c=>high?value>=c:value<=c);
}
const medalIcon=(m,n=20)=>m<0?'':`<i class="medal m${m}" title="${medals[m]} medal">${icon('medal',n)}</i>`;
function eventsPanel(){
  panel('events','Campus events','A year at Brown · '+prefs.stamps.length+' / 6',`
    <div class="eventList">${events.map((e,i)=>`<button data-event="${i}"><i>${icon(e.icon,25)}</i><span><small>${e.date} · ${e.where}</small><b>${e.name}</b>${medal(i)<0?'':'<small class="medalName">'+medals[medal(i)]+' medal</small>'}</span>${medalIcon(medal(i),24)||icon(prefs.stamps.includes(i)?'check':'right',20)}</button>`).join('')}</div>
    <p class="small">Collect a stamp for each tradition to unlock a yearbook portrait.</p>
    <div class="sideTrips">
      <button id="waterFire" class="courseLink">${icon('flame',24)}<span>WaterFire<small>Take the helm</small></span></button>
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
    <div class="instructions"><h2>How to play</h2><p id="howTo"></p>${bestText(i)?'<p class="small" id="best">'+bestText(i)+'</p>':''}</div>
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
  leaveTrips();
  closePanel();clearTimeout(toastTimeout);$('notice').classList.remove('show');
  const e=i===TOUR?state:i===CLASS_PHOTO?classPhoto:i===BAND?bandShow:i===WATERFIRE?riverRide:roomId?{...interiors[roomId],hour:state.hour,season:state.season}:events[i];
  const act=state.activity={i,name:i===TOUR?'Campus tour':e.name,t:0,score:0,group:group(scene),temp:group(dynamic),initial:initial||{season:state.season,hour:state.hour,x:player.x,y:player.y,z:player.z,facing:player.facing,yaw:state.yaw,pitch:state.pitch,zoom:state.zoom,mode:state.mode,target:state.target},done:false};
  state.season=e.season;state.hour=e.hour;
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
  gateOpen(0);state.locked=false;state.bank=0;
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
function won(message){
  const a=state.activity;
  if(!a||a.done)return;
  a.done=true;clearInput();fx('stamp');
  const i=a.i,[key,high]=records[i],old=prefs.best[key];
  const value=timed(i)?round((a.finishAt-1)*10)/10:i===1?a.misses:i===2?a.throws:a.best;
  const record=old!==undefined&&(high?value>old:value<old);
  if(old===undefined||record)prefs.best[key]=value;
  const first=!prefs.stamps.includes(i);
  if(first){prefs.stamps.push(i);if(i===5)prefs.cap=true}
  save();
  const next=events.findIndex((e,j)=>!prefs.stamps.includes(j)),m=medal(i,value),[,,fmt,cuts]=records[i];
  const goal=m===0?'Top of the class':'Next · '+(m<0?'Bronze':medals[m-1])+' at '+fmt(cuts[m<0?2:m-1]);
  panel('won',events[i].short,'Stamp earned · '+prefs.stamps.length+' / 6',`
    <div class="stamp">${icon(events[i].icon,44)}</div>
    <p>${message}</p><div class="medalLine" id="medal">${m<0?'<i class="medal none">'+icon('medal',30)+'</i><span>No medal this time':medalIcon(m,30)+'<span>'+medals[m]+' medal'}<small>${goal}</small></span></div>
    <p class="small" id="best">${record?'New record! ':''}${bestText(i)}</p><p class="small">${next<0?'All six traditions complete! Save a personalized yearbook page from your journal.':i===5&&first?'Bruno earned a graduation cap! Try it on in your journal.':first?'Your journal has a new entry. Explore campus or try another tradition.':'Keep your best result in the journal or try for another medal.'}</p>
    ${i===5?classPhotoButton():''}
    <button class="primary" id="nextEvent">${next<0?'Open journal':'Next up · '+events[next].short}${icon('arrow',16)}</button>
    <div class="row resultActions"><button class="sub" id="retry">${icon('retry',17)} Try again</button><button class="sub" id="finish">Back to campus</button></div>`);
  if(i===5)$('takeClassPhoto').onclick=openClassPhoto;
  $('finish').onclick=()=>endActivity();resultFocus('nextEvent');
  $('retry').onclick=()=>{endActivity();beginEvent(i,a.initial)};
  $('nextEvent').onclick=()=>{endActivity();if(next<0)journalPanel();else eventDetail(next)};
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
  if($('drum'))$('drum').innerHTML='Tap beat'+keyChip('Space','A');
  if($('replay'))$('replay').innerHTML='Replay'+keyChip('Space','A');
  if(a.i===1)a.buttons?.forEach((b,i)=>{
    b.textContent=inputKey('ASDF'[i],'←↑↓→'[i]);
    b.setAttribute('aria-label',organNames.touch[i]+inputKey(', key '+'ASDF'[i],', D-pad '+organNames.gamepad[i]));
  });
  if($('aimMsg')&&!a.throws)$('aimMsg').textContent={touch:'Tap a snowman to throw',keyboard:'Click a snowman, or aim with the arrow keys and press Space',gamepad:'Aim with the left stick and press A to throw'}[state.input];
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
    if(k==='ArrowRight'||k==='KeyD'||k==='KeyF')steer(a,1);
    return true;
  }
  if(a.i===1){
    const index=['KeyA','KeyS','KeyD','KeyF'].indexOf(k);
    if(index!==-1)organKey(a,index);
    else if(k==='Space')playPhrase(a);
  }
  if(k==='Space'&&a.i===2)throwBall(a);
  if(k==='Space'&&a.i===3)beat(a);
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
    player.y=16;state.liftTo=0;lanternRipple(a);
    const beat=floor(a.t/.57);
    if(a.last!==beat){a.last=beat;note([330,392,494,440,392,262,330,294][beat%8],.62,0,'sine',.043)}
  }
}
const goldMat=new T.MeshBasicMaterial({color:'#ffcc4d'}),lightPaper=new T.MeshBasicMaterial({color:'#ffbe62'});
// The middle of the march: straight through the gates, then along College Street, which bends a little on its way down.
const marchZ=x=>gateZ+min(0,(x+114)*.046);
function procession(a){
  const out=a.i===5;
  state.openGate=true;
  a.sign=out?1:-1;
  gateOpen(0);
  const from=out?-76:-132,to=out?-175:-77;
  // Facing the last ring, a straight walk passes through all of them.
  teleport(from,marchZ(from),atan2(from-to,marchZ(from)-marchZ(to)));
  a.points=(out?[-88,-102,-117,-136,-156,-175]:[-122,-111,-101,-92,-77]).map(x=>({x,z:marchZ(x)}));
  lineProcession(a,out);
  fx('gate');setupRoute(a);
}
function lineProcession(a,out){
  const year=classYear();
  celebrationCrowd(a,hire=>{
    for(const s of [-1,1])for(let i=0;i<(out?35:23);i++){
      const x=-74-i*3.07,z=marchZ(x)+s*rnd(2.98,3.57),edge=marchZ(x)+s*4.24;
      if(abs(x-gateX)<3)continue;
      if(!isBlocked(x,z,.35))hire(x,z,s===1?PI:0,'reunion',0,i%3===0);
      if(i%4!==0||isBlocked(x,edge,.3))continue;
      const pole=group(a.group,x,elevation(x,edge),edge,PI/2);
      cyl(pole,iron,0,2.055,0,.043,4.11);ball(pole,goldMat,0,4.21,0,.12);
      const anniversary=out&&i>=12?[50,40,30,25,10,5][i/4-3]:0;
      const banner=anniversary?reunionBanner(year-anniversary):flagArt;
      for(const side of [1,-1])plane(pole,banner,s*.62,3.01,side*.065,1.09,1.95).rotation.y=side>0?0:PI;
      box(pole,iron,s*.58,4.03,0,1.37,.078,.08);
    }
  });
  if(out){
    a.confetti=Array.from({length:80},()=>box(a.temp,pick([maroon,white,goldMat]),rnd(-183,-169),rnd(3,11),marchZ(-176)+rnd(-5,5),.1,.212,.032));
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
  $('route').hidden=false;$('route').innerHTML='<i>'+icon('jump',21)+'</i><span></span><button id="align"></button>';
  inputText('align',e=>e.innerHTML='Face goal'+keyChip('G','R3'));
  $('align').onclick=()=>{if(a.score<a.points.length){state.yaw=a.bearing;state.pitch=air?-.2:.005}};
  updateRoute(a);
}
function updateRoute(a){
  const air=a.i===4;
  if(!air)gateOpen(a.sign*clamp(a.t/1.85,0,1));
  const t=prefs.motion?a.t:0;
  if(a.confetti){
    a.confetti.forEach((o,i)=>{o.rotation.z=t*3+i;o.position.y=elevation(o.position.x,o.position.z)+(i*.6+10000-t*2.5)%10});
  }
  if(a.finishAt){
    if(a.t>a.finishAt)won(air?'All six lanterns are shining. The Green is ready for Senior Sing.':a.i===5?'The gates are behind you. Congratulations, Brunonian!':'Welcome to Brown! The gates will open the other way at Commencement.');
    return;
  }
  say('timer',timerText(a));
  let goal=a.points[a.score];
  const d=distance(player,goal);
  a.bearing=atan2(player.x-goal.x,player.z-goal.z);
  $('route').firstChild.style.transform='rotate('+(state.yaw-a.bearing)+'rad)';
  $('route').querySelector('span').textContent=round(d)+' m';
  say('score',(air?'Lanterns lit':'Rings')+' · '+a.score+' / '+a.points.length);
  a.hoop.position.set(goal.x,elevation(goal.x,goal.z)+(air?17:2.13+.076*sin(t*3)),goal.z);
  a.hoop.rotation.y=a.bearing;
  if(d<(air?3.75:2.4)){
    note(392*Math.pow(1.13,a.score),.63);a.score++;
    if(air)brightenLanterns(a);
    if(a.score===a.points.length){
      $('score').textContent=air?'All lanterns lit':'Procession complete';
      stow('route');a.hoop.visible=false;a.finishAt=a.t+1;state.locked=true;
      fx('gate');
    }
  }
}
function dance(a){
  teleport(14,0,west,3);state.pitch=-.25;
  hangLanterns(a);
  setupRoute(a);
}
function hangLanterns(a){
  a.points=[[-13,0],[-16,-29],[9,-29],[12,7],[8,33],[-15,33]].map(([x,z])=>({x,z}));
  lanternCanopy(a);seniorSing(a);
}
const phrases=[[0,2,1],[2,0,3,1],[0,1,3,2,0]],chord=[261.63,329.63,392,523.25];
const organNames={keyboard:['A','S','D','F'],gamepad:['left','up','down','right'],touch:['C','E','G','High C']};
function organ(a){
  enterInterior(a,'sayles');a.misses=0;
  $('mechanic').innerHTML=`<div class="organPanel panel"><div class="row"><b><span id="prompt" aria-live="polite"></span><span id="phraseStep" aria-hidden="true"></span></b><button id="replay"></button></div>
  <div class="piano">${[0,1,2,3].map(i=>`<button data-note="${i}"></button>`).join('')}</div></div>`;
  a.buttons=[...document.querySelectorAll('[data-note]')];eventControls();
  a.buttons.forEach((b,i)=>b.onclick=()=>organKey(a,i));
  $('replay').onclick=()=>playPhrase(a);playPhrase(a);
}
// The lights and the sound carry the melody. A screen reader gets it as key names, once.
function playPhrase(a,text='Watch the keys'){
  a.ready=false;a.step=0;a.until=a.t+.74;a.light=-1;a.noteIndex=-1;
  say('prompt',text);say('phraseStep','');say('score','Phrase '+(a.score+1)+' of 3');
  say('announce','Listen: '+phrases[a.score].map(i=>organNames[state.input][i]).join(', '));
}
function playPipe(i){
  note(chord[i],.82);note(chord[i]*2,.59,0,'triangle',.041);note(chord[i]*.5,.72,0,'sine',.118);
}
function organTick(a){
  if(!a.ready&&a.t>=a.until){
    a.noteIndex++;a.until=a.t+.69;
    if(a.noteIndex>=phrases[a.score].length){a.ready=true;say('prompt','Your turn');say('phraseStep','');say('announce','');a.light=-1}
    else{
      a.light=phrases[a.score][a.noteIndex];playPipe(a.light);a.off=a.t+.45;
      say('phraseStep',' · '+(a.noteIndex+1)+' / '+phrases[a.score].length);
    }
  }
  if(a.t>a.off)a.light=-1;
  lightPipes(a);
  a.buttons.forEach((b,i)=>b.classList.toggle('lit',a.light===i));
}
function organKey(a,i){
  if(!a.ready)return;
  a.light=i;a.off=a.t+.26;playPipe(i);
  if(phrases[a.score][a.step]!==i){
    a.misses++;playPhrase(a,'Not quite! Watch');fx('miss');return;
  }
  a.step++;
  $('prompt').textContent='Your turn · '+a.step+' / '+phrases[a.score].length;
  if(a.step===phrases[a.score].length){
    if(++a.score>=3){won('Three melodies echoed through Sayles Hall. You brought the Halloween organ recital to life.');return}
    playPhrase(a,'Nice! Next phrase');
  }
}
// Bruno stands at the south edge of the Wriston lawn and throws north, towards Sears House.
const range={x:119,z:144,far:131};
function snowDay(a){
  teleport(range.x,range.z,0);
  state.pitch=-.12;state.zoom=.74;
  makeSnowmen(a);
  a.shots=[];a.cursor={x:0,y:0};a.throws=0;
  $('mechanic').innerHTML='<div class="controls panel" id="aimMsg" aria-live="polite"></div><div id="cross"></div>';eventControls();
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
      rod(g,fur,[s*.5,1,0],[s*1.3,1.68,0],.056);
    }
    for(let j=0;j<3;j++)ball(g,iron,0,.59+j*.22,.84,.072);
    shade(g,0,0,3,2.31);
    a.targets.push({g,respawn:0});
  }
}
function scoreSnow(a){
  $('score').textContent='Hits · '+a.score+' / 5     Throws · '+a.throws;
}
function aimAt(a,e){
  a.cursor.x=e.clientX/innerWidth*2-1;a.cursor.y=1-e.clientY/innerHeight*2;
}
function throwBall(a){
  if(a.t<a.cooldown||a.done)return;
  a.cooldown=a.t+.19;
  const from=V(player.x+.52,elevation(player.x,player.z)+1.3,player.z),ray=new T.Raycaster();
  ray.setFromCamera(a.cursor,camera);
  let closest=Infinity,target;
  for(let item of a.targets){
    if(!item.g.visible)continue;
    let center=item.g.position.clone().add(V(0,1.46,0));
    let l=ray.ray.distanceToPoint(center);
    if(l<closest){closest=l;target=center}
  }
  let end=target&&closest<1.69?target:ray.ray.at(21,V());
  const m=ball(a.temp,'#f6fcff',0,0,0,.24);
  a.shots.push({m,from,end,t:a.t});a.throws++;scoreSnow(a);
  note(248,.22);
}
function snowTick(a,dt){
  const x=pressed('ArrowRight','KeyD')-pressed('ArrowLeft','KeyA')+joystick.x,y=pressed('ArrowUp','KeyW')-pressed('ArrowDown','KeyS')-joystick.y;
  a.cursor.x=clamp(a.cursor.x+x*dt,-1,1);a.cursor.y=clamp(a.cursor.y+y*dt,-1,1);
  $('cross').style.left=(a.cursor.x+1)*50+'%';$('cross').style.top=(1-a.cursor.y)*50+'%';
  a.targets.forEach(({g,respawn},i)=>{
    g.visible=respawn<=a.t;
    const x=range.x+(i-1)*min(5.8,camera.aspect*5.9)+sin(a.t*.97+i)*1.36,z=range.far+(i===1?2:-2.2)+.67*sin(a.t*1.2+i);
    g.position.set(x,elevation(x,z),z);
  });
  for(let i=a.shots.length-1;i>=0;i--){
    const shot=a.shots[i],q=clamp((a.t-shot.t)/.4,0,1);
    shot.m.position.lerpVectors(shot.from,shot.end,q);shot.m.position.y+=sin(q*PI)*2.21;
    if(q>=1){
      shot.m.removeFromParent();a.shots.splice(i,1);
      const hit=a.targets.find(o=>o.g.visible&&o.g.position.clone().add(V(0,1.46,0)).distanceTo(shot.end)<1.02);
      if(hit){
        hit.g.visible=false;hit.respawn=a.t+.95;
        a.score++;scoreSnow(a);fx('switch');$('aimMsg').textContent='Direct hit!';
        if(a.score===5){won('Five hits in '+a.throws+' throws. A fine snow day on Wriston Quad.');return}
      }else{$('aimMsg').textContent='Just missed. Try again!';fx('miss')}
    }
  }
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
function concert(a){
  teleport(8,0,west);state.pitch=.025;
  concertStage(a);
  a.streak=0;a.best=0;a.lastBeat=0;a.played=-1;
  $('mechanic').innerHTML='<div class="beatBox panel"><b id="feedback" aria-live="polite">Tap on gold</b><div class="track"><i></i><div id="dot">'+icon('music',20)+'</div></div><button id="drum" class="primary"></button></div>';eventControls();
  $('drum').onpointerdown=e=>{e.preventDefault();beat(a)};
  $('drum').onclick=e=>{if(e.detail===0)beat(a)};
  // The feedback line speaks for each beat. Two live lines would talk over the music.
  $('score').removeAttribute('aria-live');beatScore(a);
}
function beatScore(a){say('score','Beats · '+a.score+' / 8'+(a.best?'    Streak · '+a.streak:''))}

function concertTick(a){
  stagePulse(a);
  const t=a.t/1.4,n=floor(t);
  let pct=t-n;
  $('dot').style.left=(n%2?1-pct:pct)*100+'%';
  $('dot').classList.toggle('on',abs(pct-.5)<.166);
  if(n!==a.lastBeat){
    if(a.played!==n-1&&a.streak){a.streak=0;say('feedback','Missed a beat');beatScore(a)}
    a.lastBeat=n;
    note([196,147,165,131][n%4],.53,0,'triangle',.084);
  }
  if(a.soundBeat!==n&&pct>=.46){
    a.soundBeat=n;note([392,440,523,659,587,523,440,330][n%8],.54);
    note(82.41,.26,0,'sine',.14);
  }
}
function beat(a){
  const t=a.t/1.4,n=floor(t),bias=t-n-.5;
  if(a.played===n||a.done)return;
  if(abs(bias)<.186){
    a.strike=a.t;a.played=n;a.streak++;a.best=max(a.best,a.streak);a.score++;
    say('feedback',(abs(bias)<.07?'Perfect!':'On beat!')+(a.streak>1?' '+a.streak+' in a row':''));beatScore(a);
    note(92,.28,0,'triangle',.13);note(1568,.15,0,'sine',.044);
    state.wave=state.time+.42;
    if(a.score===8){
      won('Eight beats landed. Your longest streak was '+a.best+'.');
    }
  }else{
    a.streak=0;say('feedback',bias<0?'A bit early':'A bit late');beatScore(a);fx('miss');
  }
}
