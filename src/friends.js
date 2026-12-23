// This feature is opt-in. The standalone file has no network dependency. online.js plays with everybody instead.
const roomKey=document.querySelector('meta[name="campus-room"]')?.content;
const party={joined:false,slot:null,sending:false,last:0,errors:0,others:new Map(),id:null};
const jerseys=['#ad222b','#2b6892','#35643d','#c67525','#66396f','#2c7477','#b53b79','#51413d'];
const nicknames=['Cardinal','Blue','Pine','Amber','Violet','Teal','Rose','Cocoa'];
const speedCap=45;  // The fastest speed shared with friends. serve.py's FIELDS allow up to it.
const nameTagMaterials=[];
function peerModel(slot){
  const model=group(dynamic),rig=new Rig(model),paint=persistent(rideColors[0][1]);
  const cap=graduationCap.clone(true),patch=patch3D.clone();rig.head.add(cap);rig.arms[1].add(patch);
  const vehicles=rides.map(r=>r?.clone(true));
  for(let i=1;i<=3;i++){vehicles[i].visible=false;vehicles[i].traverse(o=>{if(o.material===rideMat)o.material=paint});model.add(vehicles[i])}
  if(!nameTagMaterials[slot]){
    const map=texture(320,88,(c,w,h)=>{
      c.fillStyle=jerseys[slot];c.beginPath();roundRect(c,0,0,w,h,38);c.fill();
      c.fillStyle='#fff9e9';c.font='750 48px '+lettering;c.textAlign='center';c.fillText(nicknames[slot]+' Bear',w/2,60);
    });
    nameTagMaterials[slot]=new T.SpriteMaterial({map,depthWrite:false});
  }
  const tag=new T.Sprite(nameTagMaterials[slot]);tag.scale.set(2.94,.81,1);model.add(tag);
  const shadow=shade(dynamic,0,0,2.23,2);
  return {model,rig,body:rig.pivot,vehicles,tag,paint,shadow,slot,phase:0,lean:0,cap,patch};
}
// What a friend wears. Somebody who changed nothing, or plays an older version, comes in the colour of their seat.
const peerLook=p=>p?.bear&&unpackLook(p.bear)||plainNumber(p?.look||0);
function dressPeer(actor,p){
  const key=[p.bear,p.look,p.cap]+'';if(actor.dressed===key)return;actor.dressed=key;
  const look=peerLook(p);actor.rig.dress(look,p.cap,p.bear?null:jerseys[actor.slot]);actor.paint.color.set(rideColors[look.ride][1]);
}
// The relay is only as trustworthy as its host. Keep well-formed friends in distinct free slots, with numbers clamped
// to the world and strict booleans, so a bad reply can't build endless models or put a friend somewhere impossible.
function cleanPeers(data){
  const seats=jerseys.length,ok=data&&typeof data==='object',seat=v=>Number.isInteger(v)&&v>=0&&v<seats;
  const slot=ok&&seat(data.slot)?data.slot:null,taken=new Set([slot]),peers=[];
  const num=(v,l,h)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,l,h):NaN;
  for(const p of ok&&Array.isArray(data.peers)?data.peers.slice(0,seats-1):[]){
    if(!p||typeof p!=='object'||!seat(p.slot)||taken.has(p.slot)||!Number.isInteger(p.mode)||p.mode<0||p.mode>=rides.length)continue;
    const q={slot:p.slot,mode:p.mode,x:num(p.x,world.minX,world.maxX),y:num(p.y,0,world.glideMax),z:num(p.z,world.minZ,world.maxZ),
      a:num(p.a,-PI,PI),speed:num(p.speed,0,speedCap),wave:p.wave===true,busy:p.busy===true,cap:p.cap===true,patch:p.patch===true,
      look:Number.isInteger(p.look)&&p.look>=0&&p.look<256?p.look:0,bear:unpackLook(p.bear)?p.bear.slice():null};
    if([q.x,q.y,q.z,q.a,q.speed].some(Number.isNaN))continue;
    taken.add(q.slot);peers.push(q);
  }
  return {slot,peers};
}
function syncPeers(data){
  data=cleanPeers(data);
  party.slot=data.slot;
  const active=new Set();
  for(const p of data.peers){
    active.add(p.slot);
    let actor=party.others.get(p.slot);
    if(!actor){
      actor=peerModel(p.slot);
      actor.model.position.set(p.x,p.y+elevation(p.x,p.z),p.z);
      actor.heading=p.a;
      party.others.set(p.slot,actor);
    }
    actor.target=p;
  }
  for(const [slot,actor] of party.others)if(!active.has(slot)){
    actor.model.removeFromParent();actor.shadow.removeFromParent();actor.rig.dispose();actor.paint.dispose();party.others.delete(slot);
  }
  if($('friendCount'))$('friendCount').textContent=active.size+1;
  if(state.panel==='friends')renderRoster();
}
function peerMotion(dt){
  if(!party.joined)return;
  const mix=1-Math.exp(-dt*13);
  for(const actor of party.others.values()){
    const {model,body,target:p,vehicles,tag,shadow}=actor;
    const d=distance(player,p);
    model.visible=shadow.visible=!p.busy&&!state.activity&&d>.94&&d<158;
    const to=V(p.x,p.y,p.z);
    model.position.y-=elevation(model.position.x,model.position.z);
    if(model.position.distanceTo(to)>10)model.position.copy(to);
    else model.position.lerp(to,mix);
    const was=actor.heading;actor.heading=turn(actor.heading,p.a,mix);
    actor.lean=lerp(actor.lean,clamp(atan2(sin(actor.heading-was),cos(actor.heading-was))/max(dt,.004),-5,5)*min(1,p.speed*.12)*.11,mix);
    // On foot a friend may stand on a bench or a step; the shadow sits on that surface.
    const {x,y,z}=model.position;
    model.position.y+=elevation(x,z);
    shadow.position.set(x,elevation(x,z)+(p.mode?0:groundHeight(x,z,.51,y))+.056,z);
    roadPose(model,shadow,x,z,actor.heading,p.mode);
    if(!model.visible)continue;
    for(let i=1;i<4;i++)vehicles[i].visible=p.mode===i;
    actor.cap.visible=!!p.cap;actor.patch.visible=!!p.patch;dressPeer(actor,p);
    tag.position.y=[2.87,3.59,3.48,4.17,3.1][p.mode];tag.visible=!state.photo;
    body.position.set(0,[0,.62,.425,0,0][p.mode],p.mode===1?.15:p.mode===2?.19:0);
    actor.phase+=p.speed*dt*2;
    // The same bear as one's own, moved by what came over the line.
    const air=p.mode===SWING?p.y>.5:!p.mode&&p.y>groundHeight(x,z,.51,y)+.12;
    body.rotation.x=[0,-.16,0,-.22,air?-.24:0][p.mode];
    poseBear(actor.rig,{mode:p.mode,phase:actor.phase,speed:p.speed,air,vY:0,t:state.time,sit:!p.mode&&p.speed<.1&&seatUnder(p.x,p.z),still:!prefs.motion,lean:prefs.motion?actor.lean:0,push:0,wave:p.wave});
    if(p.mode===SWING&&air){const {arms,legs}=actor.rig;arms[1].rotation.set(1.42,0,2.61);arms[0].rotation.set(0,0,-1.01);legs[0].rotation.x=-.62;legs[1].rotation.x=.62}
    actor.rig.setMood(p.wave?'glad':'calm');actor.rig.face(state.time+actor.slot,!prefs.motion);
    turnWheels(vehicles[p.mode],actor.phase,actor.lean);
  }
}
// What the others see of this bear. In the river he is below the ground, where the host takes no position.
// Bruno's look goes along once it is anything but the plain one.
const sentBear=()=>{const bear=packLook();return bear.some(Boolean)?{bear}:{}};
const myState=()=>({x:clamp(player.x,world.minX,world.maxX),y:clamp(player.y,0,world.glideMax),z:clamp(player.z,world.minZ,world.maxZ),a:atan2(sin(player.facing),cos(player.facing)),
  mode:state.mode,speed:min(speedCap,player.speed),wave:state.wave>state.time,cap:prefs.cap,patch:prefs.courseBadge,look:lookNumber(),...sentBear(),busy:!!state.activity});
async function exchange(leave=false){
  if(online.on||!roomKey||!party.id||(!leave&&(!party.joined||party.sending)))return;
  const id=party.id,version=relay.version;
  const extra=relay.enabled&&!leave?{relay:true,again:relay.restart}:{};
  const body=JSON.stringify({room:roomKey,id,leave,...extra,...myState()});
  if(!leave)party.sending=true;
  const abort=new AbortController(),timer=leave?0:setTimeout(()=>abort.abort(),2900);
  try{
    const res=await fetch('/campus',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:leave,signal:leave?undefined:abort.signal});
    if(leave||id!==party.id)return;
    // The host turns away a fourth bear from one device. Retrying can't help, so say why and stop.
    if(res.status===409){leaveParty();toast('Each device can bring three bears. Leave the group in another tab or window to join here.','help',6000);return}
    if(!res.ok)throw new Error('Campus is full or unavailable');
    const data=await res.json();
    if(!party.joined||id!==party.id)return;
    party.errors=0;syncPeers(data);syncRelay(data?.relay,version);
  }catch{
    if(!leave&&party.joined&&id===party.id&&++party.errors>2){
      leaveParty();toast('Couldn’t connect. Check the host or try another group.','help',4500);
    }
  }finally{clearTimeout(timer);if(id===party.id)party.sending=false}
}
function partyTick(now,dt){
  if(!party.joined)return;
  if(now-party.last>135){
    party.last=now;if(online.on)onlineTick(now);else exchange();
  }
  peerMotion(dt);
}
function startParty(){
  party.id=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
  party.joined=true;party.last=0;party.errors=0;endTitle();
  onlineBadge();say('friendCount','1');drawRelay();
}
function joinParty(){
  if(!roomKey||party.joined)return;
  startParty();exchange();friendsPanel();
}
function leaveParty(){
  if(!party.joined)return;
  exchange(true);endOnline();
  party.joined=false;party.id=null;party.sending=false;setRelay(false);
  syncPeers({slot:null,peers:[]});
  onlineBadge();
  if(state.panel==='friends')friendsPanel();
}
function renderRoster(){
  let box=$('roster');if(!box)return;
  const data=[...party.others.values()].sort((a,b)=>a.slot-b.slot);
  const hash=JSON.stringify([party.slot,...data.map(a=>[a.slot,a.target.busy])]);
  if(box.dataset.ids===hash)return;
  box.dataset.ids=hash;
  const focused=box.contains(document.activeElement)&&document.activeElement.dataset.peer;
  say('identity',party.slot===null?'Connecting…':'You’re '+nicknames[party.slot]+' Bear');
  box.innerHTML=data.map(({slot,target:p})=>`<button class="row sub" data-peer="${slot}" ${p.busy?'disabled':''}>
    <i>${icon('paw',18)}</i>${nicknames[slot]} Bear <span>${p.busy?'In an event':'Meet up'}</span></button>`).join('')||'<p class="small">No other players are here yet.</p>';
  box.querySelectorAll('button').forEach(b=>{
    b.querySelector('i').style.color=jerseys[+b.dataset.peer];  // Through the CSSOM: the page's CSP blocks style attributes.
    b.onclick=()=>{
      const p=party.others.get(+b.dataset.peer)?.target;if(!p)return;
      // Land beside the friend and inside the world: on foot, on the first side with open ground and no wall between.
      // teleport() resolves other landings on foot but not in the air.
      const glide=p.y>5,beside=t=>({x:clamp(p.x+2.4*cos(p.a+t),world.minX,world.maxX),z:clamp(p.z-2.4*sin(p.a+t),world.minZ,world.maxZ)});
      const {x,z}=!glide&&[0,.7,-.7,1.4,-1.4,2.3,-2.3,PI].map(beside).find(q=>clearSpot(q.x,q.z,1.12)&&clearWay(p.x,p.z,q.x,q.z,.3))||beside(0);
      closePanel();teleport(x,z,p.a,glide?3:0);
      if(glide)player.y=state.liftTo=clamp(p.y,world.glideMin,world.glideMax);
    };
  });
  // The list is drawn again when a friend comes, goes or gets busy. Keep the keyboard on the same friend.
  if(focused)(box.querySelector('[data-peer="'+focused+'"]:enabled')||$('wave'))?.focus({preventScroll:true});
}
function friendsPanel(){
  // A relay notification can still be on screen when a player opens the group.
  clearTimeout(toastTimeout);$('notice').classList.remove('show');
  const site=!onlinePath?' This opens the game’s site, where your progress starts fresh.':'';
  const instructions=roomKey?
    '<p>Open this game from the same host and choose Join campus on each device. Explore together, find friends on the map or team up for a Bear Relay.</p>':
    '<p>Meet whoever is on campus right now, anywhere in the world. Up to eight bears share a campus, and you can wave, race and explore together.'+site+'</p><p class="small">Others see your bear, its outfit, where it is and its wave. There are no names, accounts or chat.</p>'+
    (onlinePath?'':'<h2>On your own network</h2><p>Or start the included server from the project folder.</p><code>python3 serve.py --lan</code><p>Open the host’s local address on each device, then choose Explore together in Settings.</p>')+
    '<button id="goOnline" class="primary">'+icon('globe',19)+' Play online</button>';
  panel('friends','Explore together',online.on?online.campus?'Online · Campus '+online.campus:'Online':roomKey?'Local multiplayer':'Multiplayer',party.joined?`
    <h2 id="identity" aria-live="polite">Connecting…</h2>${online.on?'':'<p id="relaySay" class="sr" role="status"></p><div id="bearRelay"></div>'}<div id="roster"></div>
    <p class="small">${online.on?'Anybody who plays online can turn up here.':'Friends can join from Settings on the same local server.'} Your field studies and journal stay personal.</p>
    <button id="wave" class="primary">Wave to friends</button><button class="sub" id="leave">${online.on?'Go offline':'Leave group'}</button>`:`
    ${instructions}
    ${roomKey?'<p class="small">While connected, the host relays your in-game position, travel mode and wave. The group is temporary and anyone with access to the host can join.</p><button id="join" class="primary">Join campus</button>':''}`);
  if(party.joined){
    renderRoster();if(!online.on)drawRelay();$('leave').onclick=leaveParty;
    $('wave').onclick=()=>{closePanel();state.wave=state.time+2.4};
  }else if(roomKey)$('join').onclick=joinParty;
  else $('goOnline').onclick=goOnline;
}
addEventListener('pagehide',leaveParty);
