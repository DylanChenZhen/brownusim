const modes=['Bruno','Bike','Cart','Glide','Swing'], modeIcons=['paw','bike','cart','plane','web'];
const btn=(id,i,title,style='circle',extra='')=>'<button id="'+id+'" class="'+style+'" aria-label="'+title+'" title="'+title+'"'+extra+'>'+icon(i)+'</button>';
function timeText(hour=state.hour){return (floor(hour)%12||12)+':'+String(floor(hour*60)%60).padStart(2,'0')+(hour<12?' AM':' PM')}
function setupHUD(){
  $('hud').innerHTML=`
    <button id="brand" class="panel" title="Explore campus map (M)">${crest}<span><strong>Brown University</strong><small>${icon('pin',15)}<span id="location">Main Green</span>${icon('down',14)}</small></span></button>
    <div class="topright">
      <button id="weather" class="panel" title="Change time and season"></button>
      ${btn('photo','camera','Photo mode (P)')}${btn('audio',prefs.sound?'sound':'muted','Toggle sound (V)','circle',' data-sound')}${btn('options','settings','Settings and controls (H)')}
    </div>
    <div id="mini"><button id="minimap" aria-label="Open campus map (M)"><canvas width="380" height="380" id="miniCanvas"></canvas></button><button id="findPlace" class="panel" title="Find a building or place (/)">${icon('search',16)}<span>Find<i>&nbsp;a place</i></span></button></div>
    <div id="goal" hidden><button id="goalGo"></button><button id="goalOff" aria-label="Hide next-goal tips" title="Hide next-goal tips">${icon('close',14)}</button></div>
    <div class="center"><div id="hints"></div>
    <nav id="modes" class="panel" aria-label="Travel mode">${modes.map((m,i)=>`<button data-mode="${i}" title="${m} (${i+1})" aria-pressed="${i===0}">${icon(modeIcons[i],26)}<span>${m}</span><kbd>${i+1}</kbd></button>`).join('')}</nav><div id="speedo" aria-hidden="true" hidden><b>0</b> mph<span id="webStatus" hidden></span><i></i></div></div>
    <div class="bottomright"><button id="events" title="Campus events (E)">${icon('calendar',26)}<span>Events</span></button><button id="journal" title="My journal (J)">${icon('book',26)}<span>Journal</span></button></div>
    <button id="groupStatus"><i>${icon('globe',17)}</i><span id="friendCount"></span><span id="relayHint"></span></button>
    <div id="runCount" aria-hidden="true" hidden></div><div id="cue" aria-hidden="true" hidden></div><div id="marker" hidden></div><div id="action" hidden></div><div id="activityHUD" hidden></div>
    <div id="pad"><div id="thumb"></div></div><div id="touchActions">${btn('emote','paw','Wave')}${btn('zip','arrow','Web zip')}${btn('jump','jump','Jump')}${btn('descend','down','Descend')}</div>`;
  updateWeather();hintMode();
}
// How fast a ride or the glider goes, above the travel modes. The hints make room for it once they have faded.
function showSpeed(){
  const box=$('speedo'),on=(state.mode>0||!!state.bus)&&!state.locked&&!state.photo&&!player.fall;
  if(box.hidden===on)box.hidden=!on;
  if(!on)return;
  const swing=state.mode===SWING;
  $('webStatus').hidden=!swing;
  if(swing)say('webStatus',swingStatus());
  const speed=swing?hypot(player.speed,player.vY):player.speed;
  const mph=round(speed*2.237),top=[1,28,40,39,42][state.mode];
  if(box.firstChild.textContent!==String(mph))box.firstChild.textContent=mph;
  box.style.setProperty('--speed',clamp(speed/top,0,1).toFixed(2));
  box.classList.toggle('fast',speed>top*.8);
}
function updateWeather(){
  $('weather').innerHTML=`<i class="sun">${icon(state.hour>=6&&state.hour<19?'sun':'moon',21)}</i><span>${timeText()}</span><b></b><i class="${state.season}">${icon(state.season,20)}</i><span>${state.season}</span>${icon('down',15)}`;
}
// Control hints for the input in use. Touch hints need the on-screen stick, which coarse pointers get.
function hintMode(){
  const m=state.mode,input=state.input==='touch'&&!matchMedia('(pointer: coarse)').matches?'keyboard':state.input;
  if(m===SWING){
    const key=input==='gamepad'?'A':input==='touch'?icon('web',17):'Space',drop=input==='gamepad'?'LB':input==='touch'?icon('down',17):'Q';
    const zip=input==='gamepad'?'RT':input==='touch'?icon('arrow',17):'Shift',trick=input==='gamepad'?'RB':input==='touch'?icon('star',17):'R',face=k=>input==='touch'?k:'<kbd>'+k+'</kbd>';
    $('hints').innerHTML='<span>Hold '+face(key)+' to swing</span><span>Let go on the way up</span><span>'+face(zip)+' Zip</span><span>'+face(drop)+' Dive</span><span>'+face(trick)+' Trick</span>';
    return;
  }
  if(input==='touch'){
    $('hints').innerHTML=`<span>Stick to ${['move','ride','drive','fly'][m]}</span><span>Drag to look</span><span>Pinch to zoom</span><span>${icon(m===1||m===2?'arrow':'jump',15)} ${['Jump','Sprint','Boost','Climb'][m]}</span>${m===3?'<span>'+icon('down',15)+' Descend</span>':''}`;
  }else if(input==='gamepad'){
    $('hints').innerHTML=`<span>Left stick ${['move','ride','drive','fly'][m]}</span><span>Right stick look</span><span><kbd>${m===3?'RB':'A'}</kbd>${m===3?'<kbd>LB</kbd> Altitude':' '+['Jump','Sprint','Boost'][m]}</span>`;
  }else $('hints').innerHTML=`<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> ${['Move','Ride','Drive','Fly'][m]}</span><span>${icon('mouse',18)} Drag to look</span><span><kbd>${m===3?'Space / Q':m?'Shift':'Space'}</kbd> ${['Jump','Sprint','Boost','Altitude'][m]}</span>${m?'':'<span><kbd>M</kbd> Map</span>'}`;
}
let toastTimeout,toastKeep=false,focusBefore;
function toast(text,i='check',ms=2500){
  clearTimeout(toastTimeout);toastKeep=i==='help';
  $('notice').innerHTML=icon(i,19)+'<span></span>';
  $('notice').lastChild.textContent=text;
  $('notice').classList.add('show');
  toastTimeout=setTimeout(()=>$('notice').classList.remove('show'),ms);
}
function panel(name,title,description,content,style=''){
  if(!state.panel)focusBefore=document.activeElement;
  // Campus news would cover the dialog. Warnings stay.
  if(!toastKeep)$('notice').classList.remove('show');
  clearInput();leaveMirror();state.panel=name;state.panelOpened=0;
  const o=$('overlay');o.hidden=false;
  o.className=style;
  o.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="panelTitle" class="dialog"><header><div><div class="eyebrow">${description}</div><h1 id="panelTitle">${title}</h1></div>${btn('dismiss','close','Close (Esc)','exit')}</header><div class="content">${content}</div><div class="more" aria-hidden="true">${icon('down',20)}</div></section>`;
  if(name!=='journal'&&name!=='bandDraw')panelFoot(o.firstChild);
  scrollCue(o.querySelector('.content'));
  $('dismiss').onclick=dismiss;
  $('hud').inert=$('title').inert=true;
  $('dismiss').focus({preventScroll:true});
  fx('open');
}
// The buttons that end a panel, from its last primary one on, stay in view below the part that scrolls.
function panelFoot(dialog){
  const foot=document.createElement('div'),end=[];
  for(let e=dialog.querySelector('.content').lastElementChild;e;e=e.previousElementSibling){
    if(!e.matches('.primary,.sub')&&!(e.matches('.row,.mapActions,.albumActions')&&[...e.children].every(b=>b.matches('button'))))return;
    end.unshift(e);
    if(e.matches('.primary')||e.querySelector('.primary'))break;
  }
  foot.className='foot';foot.append(...end);dialog.append(foot);
}
// A fade and an arrow show while a panel has more below.
function scrollCue(box){
  const show=()=>box.classList.toggle('cut',box.scrollHeight-box.clientHeight-box.scrollTop>8),sizes=new ResizeObserver(show);
  box.onscroll=show;for(const e of [box,...box.children])sizes.observe(e);
}
// Result screens ignore Space, Enter, gamepad A, taps and clicks briefly, so a press meant for the game cannot skip them.
// Other panels (panelOpened 0) are never guarded, even in the first half second after the page loads.
const guarded=()=>state.panelOpened>0&&performance.now()-state.panelOpened<500;
function resultFocus(id){state.panelOpened=performance.now();$(id).focus({preventScroll:true})}
function closePanel(){
  if(state.panel==='bandDraw'&&state.activity)state.activity.padBoard=null;
  clearInput();leaveMirror();
  if(state.photo)leavePhoto();
  state.panel='';state.photo=false;state.hideBear=false;
  $('overlay').hidden=true;$('overlay').innerHTML='';$('overlay').className='';
  $('hud').inert=$('title').inert=false;document.body.classList.remove('photo');titleWords();
  if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
  previous=0;
}
function dismiss(){
  if(leaveBoard())return;
  if(state.panel==='won'||state.panel==='lost'){endActivity();return}
  if(state.panel){closePanel();return}
  if(state.title){if(state.title.leave)endTitle();return}
  if(state.activity){endActivity();return}
  if(state.run){quitRun('Run left · Start again from Events');return}
  if(state.bus){askOff();return}
  if(state.target){state.target=null;return}
  settingsPanel();
}
// Visible controls of the open dialog, in Tab order. Shared by the focus trap and gamepad menus.
const focusables=()=>[...$('overlay').querySelectorAll('button:not(:disabled),input,select,a')].filter(b=>b.offsetWidth>0);
function bindUI(){
  $('overlay').onclick=e=>{if(e.target===$('overlay')&&!guarded())dismiss()};
  for(const type of ['keydown','keyup'])$('overlay').addEventListener(type,e=>{if(guarded()&&/^(Space|Enter|NumpadEnter)$/.test(e.code))e.preventDefault()},true);
  // A tap or click meant for the game is held back from the result's buttons too.
  $('overlay').addEventListener('click',e=>{if(guarded()&&e.target.closest('.dialog')){e.preventDefault();e.stopPropagation()}},true);
  $('overlay').onkeydown=e=>{
    if(e.key!=='Tab')return;
    const items=focusables();
    if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
    else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
  };
  $('brand').onclick=$('minimap').onclick=()=>openMap();$('findPlace').onclick=()=>openMap(null,true);
  $('weather').onclick=weatherPanel;$('photo').onclick=photoMode;
  $('options').onclick=settingsPanel;$('audio').onclick=toggleSound;
  $('groupStatus').onclick=friendsPanel;onlineBadge();
  $('events').onclick=eventsPanel;$('journal').onclick=journalPanel;
  $('goalGo').onclick=followGoal;
  $('goalOff').onclick=()=>{
    if($('goal').classList.contains('tourInvite')){state.first=false;updateGoal();return}
    prefs.goals=false;save();updateGoal();toast('Next-goal tips are off. Turn them on in Settings.','check',3200);
  };
}
function interact(){
  if(state.run)return;
  if(state.bus){askOff();return}
  if(!state.activity&&(state.sit||!state.near&&!state.classmate&&!state.hail)&&useSeat())return;
  if(state.hail&&!state.near&&!state.classmate&&!state.activity){hailBus(state.hail);return}
  if(state.activity?.i===BAND){bandView(state.activity);return}
  if(state.activity?.i===-1){const r=state.activity.room;r.inspect(r);return}
  if(!state.activity&&!state.near&&state.classmate){meetStudent(state.classmate);return}
  if(state.activity||!state.near)return;
  const p=state.near;
  if(awaiting(p)){handoff();return}
  if(atDoor(p)){visit(p.id);return}
  if(p.clue){
    const found=prefs.bears.includes(p.id);
    if(!found){prefs.bears.push(p.id);save();fx('stamp')}
    panel('bear',p.name,'Bear hunt · '+prefs.bears.length+' of 4',`<div class="stamp">${icon('paw',49)}</div><p>${p.fact}</p>
      <p class="small">${prefs.bears.length===4?'All four found! The golden jersey is yours. Pick it in your journal.':found?'You’ve already met this bear.':'A new paw print for your journal.'}</p>
      <button class="primary" id="viewJournal">${icon('book')} My journal</button>`);
    $('viewJournal').onclick=journalPanel;
  }else placePanel(p);
}
function weatherPanel(){
  panel('weather','Time & season','College Hill',`
    <div class="seasonGrid">${['Spring','Summer','Fall','Winter'].map(s=>`<button data-season="${s}" aria-pressed="${s===state.season}"><i class="${s}">${icon(s,28)}</i>${s}</button>`).join('')}</div>
    <div class="row"><h2>Time of day</h2><strong id="clock">${timeText()}</strong></div>
    <div class="timeGrid"><input id="hours" aria-label="Time of day" type="range" value="${state.hour}" min="0" max="23.5" step=".5">
      ${[['Dawn',6],['Noon',12],['Sunset',18],['Night',22]].map(([k,v])=>`<button data-hour="${v}" title="${timeText(v)}">${k}</button>`).join('')}</div>
    <div class="toggles"><button id="timeLapse" class="row switch" aria-pressed="${prefs.clock}">Day cycle · 4 minutes<i></i></button></div>
    <button class="primary" id="enjoy">Back to campus ${icon('arrow',18)}</button>`,'weatherPanel');
  $('overlay').querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>{
    state.season=b.dataset.season;applyWeather();
    $('overlay').querySelectorAll('[data-season]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  });
  // Each name sits under its own hour on the slider, joined by a tick, and lights up at that hour.
  const times=$('overlay').querySelectorAll('[data-hour]');
  const mark=()=>times.forEach(b=>b.setAttribute('aria-pressed',state.hour===+b.dataset.hour));
  function updateClock(){
    state.hour=+$('hours').value;mark();
    $('clock').textContent=timeText();applyWeather();
  }
  $('hours').oninput=updateClock;
  times.forEach(b=>{
    b.style.setProperty('--at',b.dataset.hour/$('hours').max);
    b.onclick=()=>{$('hours').value=b.dataset.hour;updateClock()};
  });
  mark();
  $('timeLapse').onclick=()=>{prefs.clock=!prefs.clock;save();$('timeLapse').setAttribute('aria-pressed',prefs.clock)};
  $('enjoy').onclick=closePanel;
}
const keyRows=list=>'<div class="keylist">'+list.map(([key,v])=>`<div class="row"><span>${key}</span><kbd>${v}</kbd></div>`).join('')+'</div>';
// One list of controls per input. Settings opens on the one in use and keeps the others a tap away.
function controlLists(){
  const pic=id=>icon(id,15);
  return {
    touch:['Touch',keyRows([['Move','Stick'],['Look around','Drag'],['Zoom','Pinch'],['First person','Zoom in fully, then again'],['Explore','Tap the name'],['Jump / climb',pic('jump')],['Sprint / boost',pic('arrow')],['Wave / say hello',pic('paw')],['Bell / horn',pic('bell')+' '+pic('sound')],['Swing · hold',pic('web')],['Web zip · hold to perch',pic('arrow')],['Trick in the air',pic('star')],['Descend / dive',pic('down')],['Map',pic('map')]])],
    keyboard:['Keyboard',`<p class="small">Drag to look and scroll to zoom. In a vehicle, steer with A and D. Use the arrow keys to turn on foot. In Swing, steer with A and D or the mouse. Hold Space and let go on the way up: early to fly far, late to fly high. Shift pulls you forward. Keep it held to land on a lamp post or roof corner ahead, then press Space to launch. Press Space on a wall to leap off it.</p>
    ${keyRows([['Move','W A S D'],['Jump / climb','Space'],['Run / boost','Shift'],['Glide down','Q'],['Look up / down','PgUp / PgDn'],['Zoom in / out','+ / −'],['Travel modes','1 – 5'],['Swing · hold','Space / click'],['Web zip / perch','Shift'],['Dive in Swing','Q'],['Trick in the air','R'],['Climb / run on walls','W into wall'],['Explore, sit / wave','F / R'],['First person','X'],['Next goal','G'],['Map / events','M / E'],['Find a place','/'],['Journal / photo','J / P'],['Sound / help','V / H'],['Bell / horn','B'],['Play together','T'],['Close / leave event','Esc']])}`],
    gamepad:['Gamepad',`${!navigator.getGamepads&&!isSecureContext?'<p class="small" id="padNote">This browser only allows gamepads on secure pages. Open the game file directly, or from localhost or an https address.</p>':''}
    ${keyRows([['Move / look','Sticks'],['Jump / boost','A'],['Explore / sit','X'],['Wave / bell','L3'],['Next goal','R3'],['First person','LB'],['Boost','RT / LT'],['Glide up / down','RB / LB'],['Travel modes','D-pad'],['Select Swing','Left twice'],['Swing · hold','A'],['Web zip / perch','RT / LT'],['Dive','LB'],['Trick in the air','RB'],['Map','Y'],['Journal','Back'],['Settings','Start'],['Close / leave event','B'],['Menus','D-pad / A'],['Sliders, lists','LB / RB']])}`]
  };
}
function settingsPanel(){
  const lists=controlLists(),kinds=[state.input,...Object.keys(lists).filter(k=>k!==state.input)];
  panel('settings','Settings & controls','Bruno’s Brown',`
    <div class="toggles">${[['sound','Sound effects'],['motion','Ambient motion'],['labels','Landmark labels'],['goals','Next-goal tips'],['invertY','Invert vertical look'],['eyes','First-person view']].map(([k,t])=>`<button class="row switch" data-pref="${k}" aria-pressed="${prefs[k]}">${t}<i></i></button>`).join('')}
      <label class="row">Volume <input id="volume" type="range" min="0" max="1" step=".05" value="${prefs.volume}"></label>
      <label class="row">Look speed <input id="lookSpeed" type="range" min=".4" max="2.5" step=".1" value="${prefs.lookSpeed}"></label>
      <label class="row">Graphics <select id="quality">${['Auto','High','Medium','Low'].map(s=>`<option ${s===prefs.quality?'selected':''}>${s}</option>`).join('')}</select></label>
      <label class="row">Look <select id="style">${['Comic','Inked'].map(s=>`<option ${s===prefs.style?'selected':''}>${s}</option>`).join('')}</select></label>
    </div>
    <p class="small" id="qualityNote">Auto adjusts itself to your device. High is the sharpest and draws at your display’s full refresh rate. Medium keeps the look but draws less far away. Low is the lightest, without ink, printed dots or shadows. Comic adds the dots and texture to the ink.</p>
    <button class="courseLink" id="friends">${icon('paw',22)}<span>Explore together<small>${party.joined?online.on?'You’re online':'Group connected':roomKey?'Local multiplayer · Up to 8 players':'Play online · Up to 8 bears on a campus'}</small></span>${icon('right',18)}</button>
    ${state.input==='gamepad'?'<button class="sub" id="padPhoto">'+icon('camera',19)+' Make a postcard</button>':''}
    ${boardSettings()}
    <h2>Getting around</h2>
    <p class="small">Walk up to a student on a path to say hello. Ask them to show you a favorite spot.</p>
    <div class="mapFilters" role="group" aria-label="Show controls for">${kinds.map((k,i)=>`<button data-controls="${k}" aria-pressed="${!i}">${lists[k][0]}</button>`).join('')}</div>
    ${kinds.map((k,i)=>`<div class="controlList" id="${k}Controls"${i?' hidden':''}>${lists[k][1]}</div>`).join('')}
    <div class="row">${state.title?'':'<button class="sub" id="toTitle">'+icon('bookmark',17)+' Title screen</button>'}<button class="sub" id="respawn">${icon('pin',17)} Go to Main Green</button>${document.fullscreenEnabled?'<button class="sub" id="fullscreen">'+icon('full',17)+(document.fullscreenElement?'Exit full screen':'Full screen')+'</button>':''}</div>
    <p class="small">An unofficial campus at true scale, with stylized buildings and original games inspired by Brown traditions. Progress stays in this browser.</p>
    <p class="small">Streets, paths and buildings: © OpenStreetMap contributors, openstreetmap.org/copyright. The hills follow elevation data from the U.S. Geological Survey.</p>
    <button class="sub" id="resetProgress">Reset progress</button>`,'settingsPanel');
  const tabs=$('overlay').querySelectorAll('[data-controls]');
  tabs.forEach(b=>b.onclick=()=>tabs.forEach(t=>{t.setAttribute('aria-pressed',t===b);$(t.dataset.controls+'Controls').hidden=t!==b}));
  $('lookSpeed').oninput=()=>{prefs.lookSpeed=+$('lookSpeed').value;save()};
  $('volume').oninput=()=>setVolume(+$('volume').value);
  $('resetProgress').onclick=()=>{
    const b=$('resetProgress');
    if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Press again to erase progress and photos';return}
    resetProgress();closePanel();toast('Progress reset','check');
  };
  $('friends').onclick=friendsPanel;wireBoardSettings();
  $('quality').onchange=()=>{prefs.quality=$('quality').value;save();qualityChanged()};
  $('style').onchange=()=>{prefs.style=$('style').value;save()};
  $('overlay').querySelectorAll('[data-pref]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.pref;
    if(k==='sound')toggleSound();else prefs[k]=!prefs[k];
    b.setAttribute('aria-pressed',prefs[k]);applyWeather();save();
  });
  if($('padPhoto'))$('padPhoto').onclick=()=>{closePanel();photoMode()};
  $('respawn').onclick=()=>travel(placeById('main'));if($('toTitle'))$('toTitle').onclick=openTitle;
  if($('fullscreen'))$('fullscreen').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();closePanel()}catch{toast('Full screen is unavailable in this window.')}
  };
}
function resetProgress(){
  resetAlbum();
  const {sound,volume,motion,labels,goals,quality,style,lookSpeed,invertY,eyes,posting,initials,boardKey}=prefs,epoch=max(Date.now(),prefs.epoch+1,(stored()?.epoch??0)+1);
  Object.assign(prefs,sanitize({sound,volume,motion,labels,goals,quality,style,lookSpeed,invertY,eyes,posting,initials,boardKey,epoch}));save();
  progressChanged();
}
function progressChanged(){
  colorJersey();applyPatch();mapTime=-1;drawMini();titleWords();
  if($('goal')){delete $('goal').dataset.key;updateGoal()}
}
// Settings adopted from another tab take effect here, in the open panel too.
function settingsChanged(keys){
  const has=k=>keys.includes(k);
  if(has('quality'))qualityChanged();
  if(has('motion'))applyWeather();
  if(has('sound'))soundChanged();
  if(has('volume')&&master)master.gain.setTargetAtTime(prefs.volume,soundContext.currentTime,.03);
  if(has('outfit')||has('bear')||has('look'))colorJersey();
  if(has('order'))orderChanged();
  if(has('labels')&&!prefs.labels&&$('marker'))$('marker').hidden=true;
  document.querySelectorAll('[data-pref]').forEach(b=>b.setAttribute('aria-pressed',prefs[b.dataset.pref]));
  document.querySelectorAll('[data-outfit]').forEach(b=>b.setAttribute('aria-pressed',prefs.outfit===+b.dataset.outfit));
  for(const k of ['volume','lookSpeed','quality','style'])if($(k))$(k).value=prefs[k];
}
// Progress and settings saved in another tab join this one, and a reset there clears progress here. A tab
// returning from the back-forward cache or the background may have missed those saves, so it reads again.
function resync(){
  const o=stored();if(!o)return;
  const changed=sync(o);progressChanged();
  if(changed.length)settingsChanged(changed);
}
addEventListener('storage',e=>{if(e.key===saveKey&&e.newValue)resync()});
addEventListener('pageshow',e=>{if(e.persisted)resync()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')resync()});
// Save a canvas as a PNG. toBlob encodes off the main thread, unlike toDataURL. The object URL stays alive long
// enough for the download to start. Names keep to letters, digits, _ and - on every system (Café becomes Cafe).
function downloadCanvas(canvas,name){
  canvas.toBlob(blob=>{
    if(!blob){toast('The picture couldn’t be saved','help');return}
    const a=document.createElement('a'),url=URL.createObjectURL(blob);
    a.href=url;a.download=name.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]+/g,'-').replace(/-+$/,'')+'.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1e4);
  },'image/png');
}
