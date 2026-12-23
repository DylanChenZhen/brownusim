// The campus tour shares the live rooms and event scenery. Its stops are
// previews, so only choosing to explore or play can change the journal.
const TOUR=-2;
// Outdoors, heights are above the ground at each point.
const tourStops=[
  {id:'gates',event:0,date:'September · College Street',title:'Through the Van Wickle Gates',
   text:'The center gates swing inward for Convocation. New students walk up College Hill to the sound of bells and bagpipes.',
   from:[-121.9,3.1,-2.2],to:[-112.9,2.4,-3.8],look:[-100.9,2.9,-3.8],fov:52},
  {id:'memorial',date:'September · Quiet Green',title:'Slavery Memorial',
   text:'Martin Puryear’s broken chain stands near University Hall. Brown’s records name Pero Paget among the enslaved people who helped build the hall.',
   from:[-79,2.65,-54.8],to:[-77.15,1.98,-50.3],portrait:[[-80,3.21,-54.1],[-78.5,2.3,-51.6]],look:[-71,1.32,-51],fov:47,hour:13.5},
  {id:'main',date:'September · Main Green',title:'Shopping for classes',
   text:'During shopping period, students try out classes before choosing a schedule. Brown’s Open Curriculum leaves room to follow a new interest.',
   from:[18,7,8],to:[9,3.2,1],look:[-34,6.7,0],fov:51,hour:15},
  {id:'faunce',room:'faunce',date:'October · Faunce House',title:'Meet at the Blue Room',
   text:'Between classes, friends stop for coffee and pastries at the campus center café. Pick up a delivery for a classmate here.',
   from:[-2,2.65,8.7],to:[.3,1.95,4.7],look:[.35,1.85,-8.9],fov:53,hour:12},
  {id:'riverwalk',date:'Family Weekend · Providence',title:'Fire on the river',
   text:'Over the years, Brown has sponsored WaterFire lightings for Family Weekend. Volunteers on boats tend the bonfires long after dark.',
   from:[-414.1,4.2,118.2],to:[-419.5,1.94,104.1],look:[-436.5,1.25,89.5],fov:54,hour:21},
  {id:'stadium',band:true,date:'Fall · Brown Stadium',title:'Halftime with the Brown Band',
   text:'A scatter band runs into formation to make pictures on the field. Watch the bear paw turn into letters or draw a formation of your own.',
   from:[0,45,42],to:[0,41,36],look:[0,0,0],fov:43,hour:15.5},
  {id:'sayles',event:1,room:'sayles',date:'October 31 · Sayles Hall',title:'Music at midnight',
   text:'Bring a pillow. Students in costume settle onto the floor for a Halloween concert on the hall’s enormous 1903 pipe organ.',
   from:[-2.7,3.4,9.3],to:[.1,2.1,3.9],look:[0,4.7,-14],fov:52},
  {id:'thayer',date:'November · Thayer Street',title:'Down on Thayer',
   text:'This is where campus meets the neighborhood. Pick up course books at the Brown Bookstore or find a late-night bite with friends.',
   from:[237,3.25,-176],to:[235.5,2,-195],look:[225,3.2,-222],fov:54,hour:17.6},
  {id:'hay',room:'hay',date:'December · John Hay Library',title:'A little library magic',
   text:'The Hay holds Brown’s special collections. Look among its treasures for Magicana, a collection devoted to the history of magic.',
   from:[1.8,4.7,13.2],to:[-.35,2.3,6.8],look:[0,3.9,-12],fov:55,season:'Winter',hour:14},
  {id:'ladd',room:'ladd',date:'December · Hope Street',title:'Time by the stars',
   text:'On public nights, visitors look through Ladd’s twelve-inch refractor. In a separate room, astronomers once timed stars to set clocks across Providence.',
   from:[3.19,4.06,9.26],to:[-.9,2.71,8.07],look:[0,4.1,0],fov:54,season:'Winter',hour:20},
  {id:'wriston',event:2,date:'Winter · Wriston Quad',title:'A snow day on the Hill',
   text:'A storm can turn Wriston Quad into a giant snowball fight. Bruno has lined up three snowmen for target practice.',
   from:[116,3.7,147],to:[119.5,2.12,141.5],portrait:[[118.6,3.7,152],[118.9,2.3,149]],look:[118.6,1.4,130],fov:48},
  {id:'ittleson',date:'Winter · Ittleson Quad',title:'Face to face with Indomitable',
   text:'This ten-foot bronze bear guards the athletics complex. Four bears are hiding in plain sight around campus. Find them all for a gold jersey.',
   from:[433.4,3.6,-412.6],to:[437.6,1.7,-419.4],look:[443.8,3.7,-427.9],fov:56,season:'Winter',hour:11.2},
  {id:'lindemann',inside:'lindemann',date:'March · The Lindemann',title:'A hall that changes shape',
   text:'Behind this silver façade, moving walls and seating can turn the main hall from a concert space into a theater or an experimental studio.',
   from:[115.6,7.4,-178.4],to:[100.6,4,-176.5],look:[100.6,8.1,-196.6],fov:65,season:'Spring',hour:16},
  {id:'main',event:3,date:'April · Main Green',title:'Spring Weekend',
   text:'Students book the acts and put on the show. For one weekend, the Green becomes an outdoor concert venue. Take a turn on drums.',
   from:[13,4.5,-3.6],to:[6.2,2.85,1.4],portrait:[[20,4.5,-2.5],[15,3.1,1]],look:[-8,4.2,0],fov:53},
  {id:'main',event:4,date:'May · Main Green',title:'Campus Dance',
   text:'On Friday night, alumni and students dance beneath paper lanterns. At midnight, seniors gather on the Sayles Hall steps for Senior Sing.',
   from:[-8,5.23,-4.9],to:[8,3.45,-4.4],look:[30,7.7,1.8],fov:58},
  {id:'gates',event:5,date:'May · Quiet Green',title:'Back through the gates',
   text:'The gates swing outward for Commencement. Graduates walk down College Hill with family, friends and alumni cheering them on.',
   from:[-85.5,3.4,-5],to:[-93.2,2.21,-3.8],look:[-101.9,2.8,-3.8],fov:51}
];
const stopDuration=120/tourStops.length;
function offerTour(){
  $('dismiss').insertAdjacentHTML('afterend','<button id="startTour" title="Take a guided tour of Brown" aria-label="Take a guided tour of Brown">'+icon('play',14)+'<span>Take a tour</span><b>Tour</b></button>');
  $('startTour').onclick=()=>beginEvent(TOUR);
}
function startTour(a){
  document.body.classList.add('touring');
  a.paused=!prefs.motion;
  $('activityHUD').innerHTML=`
    <button id="tourHeading">${crest}<span><strong>Brown University</strong><small>All ${tourStops.length} tour stops <i id="stopsKey"></i>${icon('down',15)}</small></span></button>
    <div id="eventTools">${btn('eventAudio',prefs.sound?'sound':'muted','Toggle sound','circle',' data-sound')}${btn('endEvent','close','Leave tour')}</div>
    <section id="tourFooter" aria-label="Guided campus tour">
      <div id="tourDetails" aria-live="polite" aria-atomic="true"><div id="tourDate"></div><h2 id="tourTitle"></h2><p id="tourText"></p></div>
      <div id="tourButtons">
        <button id="tourVisit"></button>
        <div>${btn('tourBack','left','Previous stop')}${btn('tourPlay','pause','Pause tour')}${btn('tourNext','right','Next stop')}</div>
      </div>
      <div id="tourProgress" aria-hidden="true">${tourStops.map(()=>'<i><span></span></i>').join('')}</div>
    </section>`;
  keyLabel('tourHeading','View all tour stops','M','Y','');
  inputText('stopsKey',e=>e.innerHTML=keyChip('M','Y'));
  keyLabel('eventAudio','Toggle sound','V','Back');
  keyLabel('endEvent','Leave tour','Esc','B');
  keyLabel('tourBack','Previous stop','Left arrow','LB');
  $('tourHeading').onclick=()=>tourMenu(a);
  $('endEvent').onclick=endActivity;
  $('eventAudio').onclick=toggleSound;
  $('tourBack').onclick=()=>showStop(a,a.index-1);
  $('tourNext').onclick=()=>a.index===tourStops.length-1?endActivity():showStop(a,a.index+1);
  $('tourPlay').onclick=()=>{
    if(a.t>=stopDuration&&a.index===tourStops.length-1){a.paused=false;showStop(a,0)}
    else{a.paused=!a.paused;playButton(a)}
  };
  $('tourVisit').onclick=()=>{
    const p=tourStops[a.index];
    endActivity();
    if(p.id==='riverwalk'){riverBrief();return}
    if(p.band){bandBrief();return}
    if(p.event!==undefined){eventDetail(p.event);return}
    travel(placeById(p.id));
    if(p.room||p.inside)visit(p.room||p.inside);
  };
  showStop(a,0);
}
// A dialog pauses the simulation. Closing the list leaves the play/pause
// setting and the current shot intact unless a different stop was selected.
function tourMenu(a){
  if(!a||a.i!==TOUR)return;
  panel('tourMenu','Tour stops','A year on College Hill',`
    <div class="tourMenuList">${tourStops.map((p,i)=>`<button data-stop="${i}"${i===a.index?' aria-current="step"':''}>
      <span class="stopNo">${String(i+1).padStart(2,'0')}</span>
      <span><small>${p.date}</small><b>${p.title}</b></span>${icon(i===a.index?'play':'right',16)}
    </button>`).join('')}</div>`,'tourPanel');
  const choices=$('overlay').querySelectorAll('[data-stop]');
  choices.forEach((button,i)=>button.onclick=()=>{
    closePanel();
    if(i!==a.index)showStop(a,i);
    focusScene();
  });
  choices[a.index].focus({preventScroll:true});
  choices[a.index].scrollIntoView({block:'nearest'});
}
function tourKey(k){
  const button={KeyM:'tourHeading',ArrowLeft:'tourBack',ArrowRight:'tourNext',Space:'tourPlay',KeyF:'tourVisit'}[k];
  if(button)$(button).click();
}
function playButton(a){
  const replay=a.paused&&a.t>=stopDuration;
  $('tourPlay').innerHTML=icon(replay?'retry':a.paused?'play':'pause');
  keyLabel('tourPlay',(replay?'Replay':a.paused?'Resume':'Pause')+' tour','Space','A');
}
function showStop(a,index){
  if(index<0||index>=tourStops.length)return;
  if(a.room){exitInterior(a);a.room=null}
  if(a.shot){
    discard(a.group);discard(a.temp);
    a.group=group(scene);a.temp=group(dynamic);
  }
  a.index=index;a.t=0;
  // The tour pauses itself at the end. Choosing another stop from there plays on.
  if(a.ended)a.ended=a.paused=false;
  const p=tourStops[index],event=events[p.event];
  const s=a.shot={i:p.event,t:0,score:0,group:a.group,temp:a.temp,from:V(...p.from),to:V(...p.to),look:V(...p.look)};
  state.openGate=p.id==='gates';gateOpen(0);
  state.season=p.season||event?.season||'Fall';state.hour=p.hour??event?.hour??15;
  if(p.band){
    s.room=a.room=stadiumScene();
    Object.assign(s,{line:s.room.line,sketch:new Set(),preview:true,view:0,pulse:0,bar:0});
    cueBand(s,prefs.motion?1:0,true);
  }else if(p.room)enterInterior(a,p.room,p.event===1);
  else{
    teleport(s.from.x,s.from.z,atan2(s.from.x-s.look.x,s.from.z-s.look.z));
    for(const v of [s.from,s.to,s.look])v.y+=elevation(v.x,v.z);
  }
  if(p.id==='riverwalk'){
    s.launch=group(s.temp);
    buildBoat(s.launch);
    student(s.launch,0,.35,PI,0).g.position.y=.54;
    s.light=launchLight;
  }
  if(state.openGate)lineProcession(s,p.event===5);
  if(p.event===2){
    makeSnowmen(s);
    s.targets.forEach(({g},i)=>{const x=range.x+(i-1)*4.55,z=range.far+(i===1?2:0);g.position.set(x,elevation(x,z),z)});
  }
  if(p.event===3)concertStage(s);
  if(p.event===4){s.score=6;hangLanterns(s)}
  applyWeather();batch(a.group,140);a.temp.traverse(o=>o.castShadow=false);
  visibilityCache.x=Infinity;
  const last=index===tourStops.length-1;
  $('tourDate').textContent=String(index+1).padStart(2,'0')+' / '+tourStops.length+'　 '+p.date;
  $('tourTitle').textContent=p.title;$('tourText').textContent=p.text;
  const join=p.id==='riverwalk'?'Ride the boat':p.band?'Lead the band':event?'Play event':p.room||p.inside?'Go inside':'Explore here';
  inputText('tourVisit',e=>e.innerHTML=join+keyChip('F','X')+icon('arrow',17));
  // A disabled button drops the keyboard focus, so hand it to its neighbor first.
  if(index===0&&document.activeElement===$('tourBack')){
    if(tabbed.has($('tourBack')))tabbed.add($('tourNext'));
    $('tourNext').focus({preventScroll:true});
  }
  $('tourBack').disabled=index===0;
  $('tourNext').innerHTML=icon(last?'check':'right');
  keyLabel('tourNext',last?'Finish tour':'Next stop','Right arrow','RB');
  playButton(a);
  [...$('tourProgress').children].forEach((el,i)=>{
    el.firstChild.style.transform='scaleX('+(i<index?1:0)+')';
    if(i===index)a.bar=el.firstChild;
  });
  if(prefs.motion&&$('scene').animate)$('scene').animate([{opacity:.48},{opacity:1}],{duration:460,easing:'ease-out'});
  if(state.openGate&&prefs.motion&&!a.paused)fx('gate');
  tourTick(a,0);previous=0;
}
function tourTick(a,dt){
  const s=a.shot;
  if(!a.paused)a.t=min(stopDuration,a.t+dt);
  if(a.t>=stopDuration&&!a.paused){
    if(a.index<tourStops.length-1){showStop(a,a.index+1);return}
    a.paused=a.ended=true;playButton(a);
  }
  a.bar.style.transform='scaleX('+a.t/stopDuration+')';
  s.t=a.t;
  if(s.preview){
    if(!a.paused){
      if(s.t>=1.62&&s.form===1)cueBand(s,0);
      bandTick(s,dt);
    }
    return;
  }
  // Begin outside and then watch the Lindemann crew transform the room.
  if(tourStops[a.index].inside&&a.t>3.2&&!a.paused){
    if(!a.room){
      enterInterior(a,'lindemann');
      s.from.set(-1.92,5.6,9.72);s.to.set(1.1,3.7,5.85);s.look.set(0,3.36,-12);
      if(prefs.motion&&$('scene').animate)$('scene').animate([{opacity:.53},{opacity:1}],{duration:410});
    }
    if(a.t>5.38&&a.room.mode===0)changeStage(a.room,3);
    a.room.update(dt);
  }
  if(a.room?.loc==='ladd'&&!a.paused)a.room.update(dt);
  if(s.launch){
    const t=prefs.motion?a.t:4;
    // Up the river, beside the fires.
    s.launch.position.set(-425.3-t*.326,riverLevel+.048*sin(t*2.8),101.7-t*1.061);
    s.launch.rotation.set(0,.298,.024*sin(t*2.08));
    s.light.position.copy(s.launch.position).add(V(1.8,2.9,1.4));
  }
  if(state.openGate)gateOpen((s.i===0?-1:1)*(prefs.motion?min(1,s.t/2.1):1));
  s.moveCrowd?.();
  if(s.i===3)stagePulse(s);
  if(!a.paused&&[1,3,4].includes(s.i)){
    const beat=floor(a.t/[0,.78,0,.7,.57][s.i]);
    if(beat===s.beat)return;
    s.beat=beat;
    if(s.i===1){a.light=[0,2,3,1,0,2,1,0][beat%8];lightPipes(a);playPipe(a.light)}
    if(s.i===3){s.strike=a.t;note([196,147,165,131][beat%4],.42,0,'triangle',.08);note(82,.28)}
    if(s.i===4)note([330,392,494,440,392,262,330,294][beat%8],.62,0,'sine',.043);
  }
}
function tourCamera(a){
  const s=a.shot,ratio=camera.aspect;
  if(s.preview){
    bandCamera(s);camera.rotateX(-Math.atan((ratio<.9?.25:.16)*Math.tan(camera.fov*PI/360)));
    avatar.visible=blob.visible=dust.visible=false;
    return;
  }
  const p=tourStops[a.index],fov=p.fov+clamp((1.47-ratio)*23,0,28);
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  const u=prefs.motion?a.t/stopDuration:.5;
  const t=u*u*(3-2*u);
  camera.position.lerpVectors(s.from,s.to,t);
  if(p.portrait&&ratio<.97){
    if(!s.narrow)s.narrow=[...p.portrait.map(([x,y,z])=>V(x,y+elevation(x,z),z)),V()];
    camera.position.lerp(s.narrow[2].lerpVectors(s.narrow[0],s.narrow[1],t),clamp((.97-ratio)*2.33,0,1));
  }
  camera.lookAt(s.look);
  camera.rotateX(-Math.atan((ratio<.9?.25:innerHeight<500?.2:.143)*Math.tan(fov*PI/360)));
  if(!a.room){
    player.x=camera.position.x;player.z=camera.position.z;
    state.yaw=atan2(camera.position.x-s.look.x,camera.position.z-s.look.z);
    sky.position.copy(camera.position);clouds.position.copy(camera.position);
  }
  avatar.visible=blob.visible=dust.visible=false;
}
function leaveTour(){
  avatar.visible=blob.visible=true;visibilityCache.x=Infinity;
  document.body.classList.remove('touring');
}
