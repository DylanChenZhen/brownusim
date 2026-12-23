// Bear Relay uses the same local group as free roam. The server decides
// which waves count. No tag or time here goes into the player's journal.
const relay={enabled:false,restart:false,round:null,follow:false,near:false,version:0};
function setRelay(enabled){
  if(relay.follow&&state.target===bears[relay.round?.tags.length])state.target=null;
  if(enabled)boardStart('relay');
  relay.enabled=enabled;relay.restart=false;relay.round=null;relay.follow=false;relay.near=false;
  relay.version++;
  drawRelay();
}
function cleanRound(r){
  const seat=v=>Number.isInteger(v)&&v>=0&&v<jerseys.length;
  if(!r||!Array.isArray(r.members)||!r.members.length||r.members.length>jerseys.length||
    !r.members.every(seat)||!r.members.includes(party.slot)||new Set(r.members).size!==r.members.length||
    !Array.isArray(r.tags)||r.tags.length>bears.length||!r.tags.every(seat)||
    (r.tags.length===bears.length?(!Number.isFinite(r.time)||r.time<0||r.time>1e9):r.time!==null))return null;
  // A previous runner may have left the game. Their tag still counts.
  return {members:r.members,tags:r.tags,time:r.time,rest:r.rest===true};
}
// It is this bear's turn, and the next sculpture is close enough for a wave to count.
const waveReady=()=>relay.near&&relay.round?.members.length>1&&!relay.round.rest;
// Team medals: gold, silver and bronze times. They are shown, never saved.
const relayRec=['relay',false,v=>relayTime(v),[75,110,180],58];
const relayTime=seconds=>(seconds>=60?floor(seconds/60)+' min ':'')+(seconds%60).toFixed(1)+' s';
function syncRelay(value,version){
  if(!relay.enabled||version!==relay.version)return;
  const r=cleanRound(value),prev=relay.round;
  if(!r){
    setRelay(false);
    toast('This host doesn’t support Bear Relay. You can still explore together.','help',4200);return;
  }
  const n=r.tags.length,spot=bears[n],old=bears[prev?.tags.length],active=r.members.length>1;
  relay.restart=false;relay.round=r;
  const nearby=!!spot&&distance(player,spot)<=5.5&&state.mode!==3&&player.y<4&&!state.activity;
  const free=!state.activity&&!state.panel&&!state.photo;
  // Relinquish guidance if the player dismissed the waypoint or chose another route.
  if(relay.follow&&((state.target&&state.target!==old)||(!state.target&&old&&distance(player,old)>6)||state.activity))relay.follow=false;
  if(prev&&prev.tags.length!==n){
    if(!spot)boardDone('relay',r.time);
    if(relay.follow){
      state.target=spot||null;if(!spot)relay.follow=false;
      updateLocation();updateGoal();
    }
    if(free){
      fx(n===bears.length?'stamp':'discover');
      const who=n?nicknames[r.tags[n-1]]+' Bear':'';
      toast(!spot?'Relay complete · '+relayTime(r.time)+(rank(relayRec,r.time)<0?'':' · '+medals[rank(relayRec,r.time)])+' · Open the group for your photo':n===0?'New relay · Find '+spot.name:
        who+' waved! '+(r.rest?'Teammate’s turn':'Your turn')+' at '+spot.name,'paw',4800);
    }
  }else if(free&&active&&!r.rest&&nearby&&(!relay.near||prev?.members.length===1)){
    toast({keyboard:'Press R',gamepad:'Press L3',touch:'Tap the '+['paw','bell','horn'][state.mode]}[state.input]+' at '+spot.name+' to pass the turn','paw',4100);
  }else if(free&&spot&&prev?.members.length===1&&active){
    toast('Bear Relay started · Find '+spot.name,'flag',3500);
  }
  relay.near=nearby;drawRelay();
}
function drawRelay(){
  const r=relay.round,n=r?.tags.length||0,spot=bears[n],ready=r?.members.length>1;
  const canWave=waveReady();
  const badge=$('relayHint');
  if(badge){
    const text=!relay.enabled?'/ 8':!r?'…':!spot?'Finish!':!ready?'Waiting':canWave?'Wave!':'· '+n+'/4';
    if(badge.textContent!==text)badge.textContent=text;
  }
  const box=$('bearRelay');if(!box)return;
  const hash=JSON.stringify([relay.enabled,relay.restart,r,relay.near,state.input]);
  if(box.dataset.key===hash)return;
  box.dataset.key=hash;
  const focus=box.contains(document.activeElement)?document.activeElement.id:null;
  if(!relay.enabled){
    box.innerHTML='<button class="courseLink" id="joinRelay">'+icon('flag')+'<span>Join Bear Relay<small>Take turns waving at four bear sculptures. Play with 2–8 people.</small></span>'+icon('right',16)+'</button>';
    say('relaySay','');
    $('joinRelay').onclick=()=>setRelay(true);
  }else{
    const heading=!r||relay.restart?'Gathering the team…':!spot?'Four bears found!':(n+1)+' of 4 · '+spot.name;
    const leg=n&&spot?distance(bears[n-1],spot):0;
    const turn=!spot?'Team time · '+relayTime(r.time):!ready?'Waiting for a second player':r.rest?'Teammate’s turn':'Your turn to wave';
    const marks=bears.map((p,i)=>'<span title="'+p.name+'" class="'+(i<n?'done':i===n?'next':'')+'">'+icon(i<n?'paw':'flag',15)+'</span>').join('');
    const status=!r||relay.restart?'':`<div class="relayBar">${marks}<b>${r.members.length} playing</b></div>
      <p>${turn}</p>
      ${spot?ready?'<p class="small" id="relayGoal">Beat '+relayTime(relayRec[3][0])+' together for gold. While one of you waves here, the next can already head for the bear after.</p>':'':medalLine(relayRec,r.time)+(boardOpen('relay')?boardButton('relay'):'')}
      ${spot?`<p class="small">${spot.clue}. ${leg>400?'That’s '+round(leg/50)*50+' m from the last bear, so take the bike or cart. ':''}${!ready?'A friend can join from Explore together.':r.rest?'Another player must wave before you can go again.':'Wave '+({keyboard:'with R ',gamepad:'with L3 '}[state.input]||'')+'nearby on foot, bike or cart.'}</p>
      ${relay.near&&!canWave?'':`<button id="relayGo" class="primary">${icon(canWave?'paw':'pin',18)}${canWave?'Wave here':'Follow the relay'}</button>`}`:
      `<button id="relayPhoto" class="primary">${icon('camera',19)} Team photo</button>
      <button id="relayAgain" class="sub">Start a new relay for everyone</button>`}`;
    box.innerHTML='<section class="relayCard"><div class="eyebrow">Bear Relay</div><h2>'+heading+'</h2>'+status+
      '<button id="relayOff">Leave relay</button></section>';
    say('relaySay',heading+(status?'. '+turn:''));
    $('relayOff').onclick=()=>setRelay(false);
    if($('relayGo'))$('relayGo').onclick=()=>{
      closePanel();state.first=false;
      if(canWave){emote(true);return}
      state.target=spot;relay.follow=true;updateLocation();updateGoal();fx('switch');
    };
    if($('relayPhoto'))$('relayPhoto').onclick=()=>relayPhoto(r);
    if($('relayAgain'))$('relayAgain').onclick=()=>{
      relay.restart=true;relay.version++;drawRelay();
    };
  }
  if(focus)($(focus)||$('relayGo')||$('joinRelay')||$('relayPhoto')||$('relayOff'))?.focus({preventScroll:true});
}

// Each group keeps a printable finish photo. Assemble portraits locally
// so an absent runner or a friend inside a building can still be in it.
function relayPhoto(round){
  panel('relayPhoto','The Bear Relay','Team photo · Brown University',`
    <canvas width="1200" height="900" id="relayPrint" role="img" aria-label="Team portrait with the four sculptures and their runners"></canvas>
    <button id="saveRelay" class="primary">${icon('download',20)} Save team photo</button>
    <button id="backRelay" class="sub">Back to group</button>`);
  const canvas=$('relayPrint'),c=canvas.getContext('2d'),red='#c00404',ink='#2a1a14',cream=paperColor,gold='#ffc72c';
  const font=lettering,serif=lettering;
  function label(s,x,y,size,col=ink,face=font,width=1060,align='center'){
    c.font='800 '+size+'px '+face;c.textAlign=align;c.fillStyle=col;c.fillText(s,x,y,width);
  }
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function dot(x,y,r,color){c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,TAU);c.fill()}
  function roof(x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-h);c.lineTo(x+w,y);c.fill();
  }
  rect(0,0,1200,900,red);rect(20,20,1160,860,cream);
  label('B R O W N    U N I V E R S I T Y',64,85,24,red,font,690,'left');
  label('P R O V I D E N C E ,   R I',1136,85,23,red,font,400,'right');
  const sky=c.createLinearGradient(0,130,0,450);sky.addColorStop(0,'#91cbd9');sky.addColorStop(1,'#fbe2ad');
  c.save();c.beginPath();c.rect(60,120,1080,445);c.clip();
  rect(60,120,1080,445,sky);dot(971,213,65,'#fff0b6');
  // The University Hall cupola above the Main Green.
  for(let x=65;x<1200;x+=65)dot(x,401+sin(x)*33,88,['#b25e31','#c57238','#e39843'][(x/65)%3]);
  for(const x of [390,449,751,810])rect(x-12,266,24,60,'#a65b43');
  rect(355,320,490,140,'#b3634c');rect(345,298,510,34,'#514241');rect(350,332,500,7,cream);
  rect(570,238,60,68,cream);rect(564,234,72,10,'#503e3c');roof(600,235,38,47,'#514241');
  rect(598,164,4,37,ink);dot(600,165,6,gold);
  for(let i=0;i<3;i++)rect(578+17*i,252,10,36,'#5c4238');
  for(let i=0;i<13;i++)for(let j=0;j<3;j++){
    const x=381+36.5*i,y=349+39*j;
    rect(x-3,y-3,21,33,'#f4ddb3');rect(x,y,15,27,'#4a5259');
  }
  rect(549,308,102,150,'#a4513f');roof(600,317,63,36,cream);roof(600,312,46,24,'#a4513f');
  for(const x of [560,583,606,629])rect(x,329,11,108,cream);
  for(let i=0;i<16;i++)dot(65+i*74,462+18*sin(i*3.4),48,i%2?'#527044':'#68824b');
  rect(60,458,1080,115,'#9fba62');
  const slots=Array.from(new Set([...round.tags,...round.members])).sort((a,b)=>a-b);
  const stride=min(338,1050/slots.length),size=min(346,stride*1.52);
  for(let i=0;i<slots.length;i++){
    const x=600+stride*(i-(slots.length-1)/2),slot=slots[i],y=510+12*(i%2),friend=party.others.get(slot)?.target;
    c.save();c.translate(x,y);c.scale(1,.19);dot(0,0,size*.31,'#677e3f');c.restore();
    c.drawImage(seniorPortrait(jerseys[slot],x>600?-1:1,slot===party.slot?readLook():peerLook(friend)),x-size/2,y-size*.866,size,size);
    label(nicknames[slot],x,549,22,ink,font,stride-6);
  }
  c.restore();
  rect(60,565,1080,100,red);label('The Bear Relay',91,633,55,cream,serif,682,'left');
  label(relayTime(round.time),1104,630,41,cream,font,328,'right');
  inkFrame(c,60,120,1080,445,ink,4,5);
  round.tags.forEach((s,i)=>{
    const x=203+i*265;
    dot(x,718,28,jerseys[s]);label(String(i+1),x,728,28,cream);
    label(bears[i].name,x,785,27,ink,serif,246);label(nicknames[s]+' Bear',x,822,21,red,font,240);
  });
  $('saveRelay').onclick=()=>{downloadCanvas(canvas,'Brown-Bear-Relay');fx('stamp')};
  $('backRelay').onclick=friendsPanel;$('saveRelay').focus({preventScroll:true});
}
