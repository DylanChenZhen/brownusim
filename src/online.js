// Playing online: the same shared campus as on a local network (friends.js), with anybody who is on the game's site.
// A WebSocket carries what the local server's requests do. Only the site can connect, so a downloaded copy of the
// game goes there first. Others see a coloured bear, never a name or a message.
const onlineSite='https://brownusim.vercel.app/',onlinePath=document.querySelector('meta[name="campus-online"]')?.content;
const online={on:false,socket:null,open:false,campus:0,tries:0,retry:0,sent:'',sentAt:0,greeted:false};
function connectOnline(){
  const s=new WebSocket(location.origin.replace(/^http/,'ws')+onlinePath),current=()=>online.socket===s;
  Object.assign(online,{socket:s,open:false,sent:'',sentAt:0});
  s.onopen=()=>{if(current()){online.open=true;sendOnline(performance.now())}};
  s.onmessage=e=>{
    if(!current()||!party.joined)return;
    let data;try{data=JSON.parse(e.data)}catch{return}
    online.tries=0;online.campus=Number.isInteger(data?.campus)?clamp(data.campus,1,999):1;
    const before=new Set(party.others.keys()),first=!online.greeted;
    syncPeers(data);
    if(first){
      online.greeted=true;
      const n=party.others.size;
      toast('You’re online · '+(n?n+(n>1?' bears are':' bear is')+' here. Open the group to meet up':'You’re the first one here'),'globe',4200);
      if(state.panel==='friends')friendsPanel();
    }else if(!state.panel&&!state.activity&&!state.photo&&!before.size&&party.others.size)
      toast(nicknames[party.others.keys().next().value]+' Bear is here','paw',3200);
  };
  s.onclose=e=>{
    if(!current())return;
    online.socket=null;online.open=false;
    if(!party.joined)return;
    // The server ends every connection after five minutes, and a sleeping tab's sooner: come back quietly.
    if(e.code===4003||e.code===1008||++online.tries>6){
      leaveParty();toast(e.code===4003?'Every campus is full right now. Try again in a while.':'Couldn’t stay online. Check your connection and try again.','help',4500);
    }else online.retry=performance.now()+(online.tries>1?min(8000,500*2**online.tries):60);
  };
}
function sendOnline(now){
  const s=online.socket;if(!online.open||s.bufferedAmount>4000)return;
  const at=JSON.stringify(myState());
  // Standing still needs a word only now and then.
  if(at===online.sent&&now-online.sentAt<2000)return;
  s.send(online.sent?at:JSON.stringify({id:party.id,...myState()}));
  online.sent=at;online.sentAt=now;
}
function onlineTick(now){if(online.socket)sendOnline(now);else if(now>online.retry)connectOnline()}
function goOnline(){
  if(party.joined)return;
  if(!onlinePath){location.href=onlineSite+'#online';return}
  online.on=true;online.tries=0;online.greeted=false;
  startParty();connectOnline();closePanel();
}
function endOnline(){
  if(!online.on)return;
  const s=online.socket;Object.assign(online,{on:false,socket:null,open:false});
  if(s){try{if(s.readyState===1)s.send('{"leave":true}');s.close()}catch{}}
}
// The button on the campus: it offers to go online, and once there counts the bears.
function onlineBadge(){
  const b=$('groupStatus');
  b.hidden=!party.joined&&!!roomKey;b.classList.toggle('offer',!party.joined);
  b.querySelector('i').innerHTML=party.joined?icon('paw',17):icon('globe',17)+'<span>Play</span>';
  b.title=party.joined?'Explore together':'Play online with other bears';
  if(!party.joined){say('friendCount','online');say('relayHint','')}
}
