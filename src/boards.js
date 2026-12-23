// The leaderboards. leaderboard.py holds the table of games (boardTable here, put in by build.py) and the rules for the
// server. A game calls boardStart(id) as it begins and puts ${boardLine(id,result,tie)} on its result. That's all.
//
// Without a server the boards keep to this computer: the best five results with their dates. Nothing is sent until the
// player has agreed once, and then only the result, three initials and the colour of a bear.
const pageTag=name=>document.querySelector(`meta[name="${name}"]`)?.content;
const boardPath=location.protocol==='file:'?null:pageTag('campus-room')?'/scores':pageTag('campus-boards')||null;
const scoreboard={off:!boardPath,ticket:null,began:{},queue:new Map(),sent:{},views:new Map(),busy:false,under:null,told:null,tab:'week'};
const boardKinds={time:v=>runTime(v/10),percent,points:pointsOf,catches:v=>v+(v===1?' catch':' catches'),cards:v=>v+(v===1?' card':' cards')};
const boardText=(id,v)=>boardKinds[boardTable[id].kind](v);
const ordinal=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const bearHead='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.2a3.4 3.4 0 0 1 3 1.7 8.6 8.6 0 0 1 6 0 3.4 3.4 0 1 1 4.9 4.4c.7 1.2 1 2.5 1 3.9 0 4.6-4 7.8-8.9 7.8s-8.9-3.2-8.9-7.8c0-1.4.3-2.7 1-3.9A3.4 3.4 0 0 1 6 3.2Z"/><path class="snout" d="M12 12.6c2 0 3.6 1.2 3.6 2.8s-1.6 2.9-3.6 2.9-3.6-1.3-3.6-2.9 1.6-2.8 3.6-2.8ZM8.3 9.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM15.7 9.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"/></svg>';
const bearSpot=n=>`<i class="rowBear b${n}" title="${nicknames[n]} bear">${bearHead}</i>`;
const myBear=()=>[0,7,3,1,3,7,2,1,4,6,3,5][prefs.outfit]??0;
const boardId=id=>id+'.'+boardTable[id].rules;
// Whether result a comes before b. Results are [value, tie].
function betterScore(id,a,b){
  const g=boardTable[id],high=g.kind!=='time';
  return a[0]!==b[0]?a[0]>b[0]===high:!!g.tie&&a[1]!==b[1]&&a[1]>b[1]===g.tie[2];
}
// Two tabs may each have results. The best five of both stay.
function mergeTops(key,a,b){
  const id=key.slice(0,key.lastIndexOf('.')),seen=new Set();
  return [...a,...b].filter(r=>!seen.has(''+r)&&seen.add(''+r)).sort((p,q)=>betterScore(id,p,q)?-1:betterScore(id,q,p)?1:p[2]-q[2]).slice(0,5);
}
// A room's board needs a room, and any other a game that is in this build.
const boardOpen=id=>!!boardTable[id]&&(boardTable[id].room?!!roomKey:known.best.includes(id));
// A game begins. The first one also asks the server for a start ticket, which carries nothing about the player.
function boardStart(id){
  if(!boardTable[id])return;
  scoreboard.began[id]=performance.now();
  if(!scoreboard.off&&prefs.posting!=='off'&&!scoreboard.ticket)takeTicket().then(()=>{if($('boardSays'))say('boardSays',lineText())},()=>{});
}
async function takeTicket(){scoreboard.ticket=(await askBoard({act:'ticket'})).ticket}
// One request. It throws the server's word for what went wrong, or 'away' when there is no answer.
async function askBoard(data){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),6000);
  let reply;
  try{
    const res=await fetch(boardPath,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(roomKey?{...data,room:roomKey}:data),signal:abort.signal});
    reply=await res.json();
    // Something that isn't this game's server may answer too.
    const parts={ticket:['ticket'],post:['ticket','all','week'],board:['all','week']}[data.act]||[];
    if(res.ok&&reply&&!Array.isArray(reply)&&parts.every(k=>reply[k]&&typeof reply[k]===(k==='ticket'?'string':'object')))return reply;
  }catch{reply=null}finally{clearTimeout(timer)}
  const error=typeof reply?.error==='string'?reply.error:'away';
  // Nobody has set up a store. Don't ask again.
  if(error==='no-store'){scoreboard.off=true;scoreboard.queue.clear()}
  throw Object.assign(new Error(error),{word:error,wait:+reply?.wait||0});
}
// A result comes in. `raw` is in seconds or whole points; seconds bring their own hundredths to break a tie.
// Returns its place among this player's own results, from 0, or -1.
function boardDone(id,raw,tie=0){
  const g=boardTable[id];if(!g||!boardOpen(id))return -1;
  const value=round(raw*g.scale),most=g.tie?.[1]??0;
  if(g.kind==='time')tie=raw*100-value*10+5;
  else if(most===4095)tie=(performance.now()-(scoreboard.began[id]??-1e9))/100;
  tie=clamp(floor(tie||0),0,most);
  scoreboard.told=null;
  if(value<g.low||value>g.high)return -1;
  const mine=[value,tie,round(Date.now()/1000)];
  let place=-1;
  // A team's time belongs to the team, not in one player's save.
  if(!g.room){
    const list=[...(prefs.tops[boardId(id)]||[])];
    place=list.findIndex(o=>betterScore(id,mine,o));if(place<0)place=list.length;
    list.splice(place,0,mine);prefs.tops[boardId(id)]=list.slice(0,5);save();
    if(place>4)place=-1;
  }
  if(!scoreboard.off&&prefs.posting!=='off'){
    const old=scoreboard.queue.get(id);
    if(!old||betterScore(id,mine,old))scoreboard.queue.set(id,mine);
    pumpScores();
  }
  return place;
}
// Send what waits, one at a time. The server says how long to hold a result that comes sooner than its ticket allows.
async function pumpScores(){
  if(scoreboard.busy||scoreboard.off||prefs.posting!=='on')return;
  scoreboard.busy=true;
  const done=new Set();let next;
  try{
    // A better result may take a waiting one's place meanwhile, so look again each time.
    while(next=[...scoreboard.queue].find(([,mine])=>!done.has(mine))){
      const [id,mine]=next;done.add(mine);
      for(let tries=0;tries<4&&scoreboard.queue.get(id)===mine&&prefs.posting==='on';tries++){
        try{
          // Only a better result than this week's last one is worth a request.
          const sent=scoreboard.sent[id];
          if(sent&&sent.key===prefs.boardKey&&sent.until>Date.now()&&!betterScore(id,mine,sent.mine)){await boardView(id);scoreboard.queue.delete(id);boardTold(id);break}
          if(!scoreboard.ticket)await takeTicket();
          const {ticket,...view}=await askBoard({act:'post',game:id,rules:boardTable[id].rules,value:mine[0],tie:mine[1],name:prefs.initials,bear:myBear(),key:prefs.boardKey,ticket:scoreboard.ticket});
          scoreboard.ticket=ticket;keepView(id,view);
          scoreboard.sent[id]={mine,key:prefs.boardKey,until:Date.now()+view.left*1000};
          if(scoreboard.queue.get(id)===mine)scoreboard.queue.delete(id);
          boardTold(id);break;
        }catch(e){
          if(e.word==='early'){await new Promise(done=>setTimeout(done,min(60,max(1,e.wait))*1000));continue}
          if(e.word==='ticket'){scoreboard.ticket=null;continue}
          if(e.word==='name'){prefs.posting='';save()}
          // A result the server won't have stays off the board. The rest may go another time.
          if(['value','rules','request','game'].includes(e.word))scoreboard.queue.delete(id);
          boardTold(id,e.word);
          if(['away','store','slow','no-store','name'].includes(e.word))return;
          break;
        }
      }
    }
  }finally{scoreboard.busy=false}
}
function keepView(id,view){
  // The server is trusted no further than its numbers.
  const g=boardTable[id],whole=(v,l,h)=>Number.isInteger(v)&&v>=l&&v<=h,part=p=>({size:whole(p?.size,0,1e6)?p.size:0,rank:whole(p?.rank,1,1e6)?p.rank:null,
    rows:(Array.isArray(p?.rows)?p.rows:[]).slice(0,40).filter(r=>Array.isArray(r)&&whole(r[0],1,1e6)&&/^([A-Z]{3}|---)$/.test(r[1])&&whole(r[2],0,7)&&whole(r[3],g.low,g.high)&&whole(r[4],0,1e9))});
  const clean={at:performance.now(),key:prefs.boardKey,left:whole(view.left,0,7*86400)?view.left:0,all:part(view.all),week:part(view.week)};
  scoreboard.views.set(id,clean);return clean;
}
async function boardView(id){
  const old=scoreboard.views.get(id);
  if(old&&old.key===prefs.boardKey&&performance.now()-old.at<30000)return old;
  return keepView(id,await askBoard({act:'board',game:id,rules:boardTable[id].rules,key:prefs.boardKey}));
}

// ---- On a result
const myPlace=id=>{const w=scoreboard.views.get(id)?.week;return w?w.rank?'You are '+ordinal(w.rank)+(roomKey?' in this group':' this week'):'Posted, but outside the top 1000':''};
const boardTrouble=word=>({slow:'The leaderboard is busy. Your score will go up later.',name:'Those initials can’t be used. Choose others.',rules:'This game has new rules. Reload the page to post scores.',value:'The leaderboard didn’t take this one.'})[word]||'The leaderboard is out of reach. Your score is kept here.';
let boardHere=null;
function lineText(){
  const {id,place}=boardHere,waits=scoreboard.queue.has(id);
  const own=place<0?'':place?'Your '+ordinal(place+1)+' best on this device':'Your best on this device';
  if(scoreboard.told?.id===id)return scoreboard.told.word?boardTrouble(scoreboard.told.word):myPlace(id);
  if(waits&&prefs.posting==='on')return 'Posting as '+prefs.initials+'…';
  return waits&&!prefs.posting&&scoreboard.ticket?'Post this score with three initials':own||'See the best results';
}
const boardButton=id=>{
  boardHere={id,place:boardHere?.id===id?boardHere.place:-1};
  // Handlers can't be written into the page, so the button gets its own once it is there.
  queueMicrotask(wireLine);
  return `<button class="courseLink boardLine" id="boardLine">${icon('medal',22)}<span>Leaderboard<small id="boardSays" role="status">${lineText()}</small></span>${icon('right',18)}</button>`;
};
function wireLine(){
  const b=$('boardLine');if(!b||!boardHere)return;
  const {id}=boardHere;
  b.onclick=()=>{
    const {activeElement}=document,box=$('overlay');
    // The result waits underneath, just as it was.
    scoreboard.under={panel:state.panel,style:box.className,nodes:[...box.childNodes],focus:activeElement===document.body?b:activeElement};
    box.replaceChildren();
    if(scoreboard.queue.has(id)&&!prefs.posting&&scoreboard.ticket)initialsPanel(id);else boardPanel(id);
  };
}
function boardLine(id,raw,tie){
  if(!boardOpen(id))return '';
  boardHere={id,place:-1};boardHere.place=boardDone(id,raw,tie);
  return boardButton(id);
}
function boardTold(id,word){
  scoreboard.told={id,word};
  if($('boardSays')&&boardHere?.id===id)say('boardSays',lineText());
  else if(!word&&state.panel==='board'&&$('boardRows')?.dataset.game===id)showBoard(id);
  // A rally ends without a panel. Say it while Bruno is still there.
  else if(id==='catch'&&!word&&!state.panel&&!state.activity)setTimeout(()=>{if(!state.panel&&!state.activity)toast(myPlace(id)+' · '+boardTable[id].title,'medal',3600)},2600);
}
// Back from a board to the result it was opened from.
function leaveBoard(){
  const u=scoreboard.under;if(!u)return false;
  scoreboard.under=null;clearInput();
  const box=$('overlay');box.replaceChildren(...u.nodes);box.className=u.style;state.panel=u.panel;
  if($('boardSays'))say('boardSays',lineText());
  (u.focus?.isConnected?u.focus:$('boardLine'))?.focus({preventScroll:true});
  return true;
}

// ---- Panels
function boardsPanel(){
  const groups=[...new Set(Object.values(boardTable).map(g=>g.group))],open=Object.keys(boardTable).filter(boardOpen);
  panel('boards','Leaderboards',scoreboard.off?'Your best on this device':roomKey?'This group, on the host’s computer':'All of campus',`
    ${groups.map(group=>`<h2>${group}</h2><div class="boardList">${open.filter(id=>boardTable[id].group===group).map(id=>{
      const g=boardTable[id],best=myBest(id);
      return `<button data-board="${id}">${icon(g.icon,22)}<span>${g.title}</span><b>${best===null?'':boardText(id,best)}</b></button>`}).join('')}</div>`).join('')}
    <p class="small">Postcards, discoveries, orders and anything else that everyone can finish have no board.</p>
    <button class="sub" id="backJournal">${icon('book',18)} My journal</button>`,'boardsPanel');
  $('overlay').querySelectorAll('[data-board]').forEach(b=>b.onclick=()=>boardPanel(b.dataset.board));
  $('backJournal').onclick=journalPanel;
}
// The best result in this save, in the table's units. One from before the boards has no date.
function myBest(id){
  const top=prefs.tops[boardId(id)]?.[0],old=prefs.best[id],g=boardTable[id];
  if(g.room)return null;
  const v=old===undefined?undefined:round(old*g.scale);
  return top&&(v===undefined||!betterScore(id,[v,0],[top[0],0]))?top[0]:v??null;
}
const boardPlay={relay:()=>friendsPanel(),waterfire:()=>riverBrief(),catch:()=>{travel(placeById('main'));toast('Walk up to the two students with the disc','paw',3800)},magic:()=>{const p=placeById('hay');travel(p);placePanel(p)},
  sketch:()=>{const p=placeById('museum');travel(p);placePanel(p)}};
function playFor(id){
  const run=runs.findIndex(r=>runKey(r)===id),event=records.findIndex(r=>r[0]===id);
  return boardPlay[id]||(run>=0?()=>runBrief(run):event>=0?()=>eventDetail(event):id.startsWith('study-')?coursePanel:null);
}
function boardPanel(id){
  const g=boardTable[id],under=!!scoreboard.under,play=under?null:playFor(id),tabs=scoreboard.off?[]:[['week','This week'],['all','All time'],...(g.room?[]:[['mine','This device']])];
  if(scoreboard.off||g.room&&scoreboard.tab==='mine')scoreboard.tab=scoreboard.off?'mine':'week';
  panel('board',g.title,g.group+' · Leaderboard',`
    ${tabs.length?`<div class="mapFilters" role="group" aria-label="Which results">${tabs.map(([k,t])=>`<button data-tab="${k}" aria-pressed="${k===scoreboard.tab}">${t}</button>`).join('')}</div>`:''}
    <p class="recipe" id="boardYou"></p>
    <div id="boardRows" data-game="${id}"></div>
    <p class="small" id="boardNote"></p>
    ${scoreboard.off||prefs.posting==='on'?'':`<button class="courseLink" id="postAs">${icon('pencil',20)}<span>Post my scores<small>With three initials and a bear. No account.</small></span>${icon('right',18)}</button>`}
    ${under?'<button class="primary" id="backResult">Back to my result</button>':
      (play?'<button class="primary" id="playBoard">Play '+icon('arrow',17)+'</button>':'')+'<button class="sub" id="allBoards">All leaderboards</button>'}`,'boardPanel');
  $('overlay').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
    scoreboard.tab=b.dataset.tab;$('overlay').querySelectorAll('[data-tab]').forEach(o=>o.setAttribute('aria-pressed',o===b));showBoard(id);
  });
  $('dismiss').closest('.dialog').onkeydown=e=>{
    const step={ArrowDown:.3,ArrowUp:-.3,PageDown:1,PageUp:-1}[e.key];
    if(step&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();scrollBoard(step)}
  };
  if($('postAs'))$('postAs').onclick=()=>initialsPanel(id);
  if($('playBoard'))$('playBoard').onclick=play;
  if($('allBoards'))$('allBoards').onclick=boardsPanel;
  if($('backResult')){$('backResult').onclick=leaveBoard;$('backResult').focus({preventScroll:true})}
  showBoard(id);pumpScores();
}
// Rows can't take the focus, so the arrow and page keys, and LB and RB on a gamepad, scroll them.
function scrollBoard(pages){const box=$('overlay').querySelector('.content');box.scrollTop+=pages*box.clientHeight*.85}
const boardDay=s=>new Date(s*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:Date.now()/1000-s>25e6?'numeric':undefined});
const boardHead=who=>`<thead><tr><th scope="col"><span class="sr">Place</span></th><th scope="col">${who}</th><th scope="col">Result</th><th scope="col">Date</th></tr></thead>`;
async function showBoard(id){
  const g=boardTable[id],box=$('boardRows'),tie=g.tie?'Equal results go by '+g.tie[0]+', then by who came first.':'Equal results go by who came first.';
  if(scoreboard.tab==='mine'){
    const list=prefs.tops[boardId(id)]||[],best=myBest(id),older=best!==null&&(!list.length||best!==list[0][0]);
    box.innerHTML=list.length||older?`<table class="scores">${boardHead('You')}<tbody>${older?`<tr><td></td><td>${bearSpot(myBear())}You</td><td>${boardText(id,best)}</td><td>Earlier</td></tr>`:''}${list.map((r,i)=>`<tr><td>${i+1}</td><td>${bearSpot(myBear())}You</td><td>${boardText(id,r[0])}</td><td>${boardDay(r[2])}</td></tr>`).join('')}</tbody></table>`:'<p class="boardEmpty">No results yet. Play a round and it will be here.</p>';
    say('boardYou','');say('boardNote',(scoreboard.off?'Your own best results, kept in this browser. ':'')+(boardPath||!onlineSite?'':'Boards for everyone are on the game’s website.'));
    return;
  }
  const tab=scoreboard.tab,here=()=>state.panel==='board'&&$('boardRows')===box&&scoreboard.tab===tab;
  if(!scoreboard.views.has(id)){box.innerHTML='<p class="boardEmpty" role="status">Fetching the board…</p>';say('boardYou','');say('boardNote','')}
  let view;
  try{view=await boardView(id)}catch(e){
    if(!here())return;
    if(scoreboard.off){boardPanel(id);return}
    box.innerHTML='<p class="boardEmpty" role="status">'+(e.word==='rules'?boardTrouble('rules'):'The leaderboard is out of reach right now.')+'</p><button class="sub" id="boardRetry">'+icon('retry',17)+' Try again</button>';
    $('boardRetry').onclick=()=>showBoard(id);return;
  }
  if(!here())return;
  const {rows,rank,size}=view[tab];let last=0;
  box.innerHTML=rows.length?`<table class="scores">${boardHead('Player')}<tbody>${rows.map(([n,name,bear,value,minute])=>{
    const gap=n>last+1?'<tr class="gap" aria-hidden="true"><td colspan="4">· · ·</td></tr>':'';last=n;
    return gap+`<tr${n===rank?' class="me" aria-current="true"':''}><td>${n}</td><td>${bearSpot(bear)}${name}${n===rank?' <small>You</small>':''}</td><td>${boardText(id,value)}</td><td>${boardDay(minute*60)}</td></tr>`}).join('')}</tbody></table>`:
    `<p class="boardEmpty">${tab==='week'?'Nobody has posted a result this week. The top is free.':'Nobody has posted a result yet. The top is free.'}</p>`;
  const days=Math.ceil(view.left/86400);
  say('boardYou',rank?'You are '+ordinal(rank)+' of '+size:'');
  say('boardNote',tie+(tab==='week'?' A new week starts '+(days>1?'in '+days+' days.':'tomorrow.'):''));
}
// Three wheels of letters, for thumbs, keys and gamepads alike (LB and RB turn a list).
function initialsPanel(id,then){
  const now=prefs.initials||'AAA',agreed=prefs.posting==='on',done=then||(()=>id?boardPanel(id):boardsPanel());
  panel('initials',agreed?'Your initials':'Post my scores','Leaderboards',`
    <div class="initials" role="group" aria-label="Your three initials">${[0,1,2].map(i=>`<select id="initial${i}" aria-label="Letter ${i+1}">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>`<option${c===now[i]?' selected':''}>${c}</option>`).join('')}</select>`).join('')}${bearSpot(myBear())}</div>
    <p class="small" id="initialsSay" role="status">${roomKey?'Everyone in this group will see':'Everyone will see'} these letters, a bear in your jersey’s color, your best results and their dates. Nothing else is sent. Turn it off or remove your scores in Settings.</p>
    <button class="primary" id="postScores"></button>
    <button class="sub" id="notNow">${agreed?'Cancel':'Not now'}</button>`,'boardPanel');
  const letters=()=>[0,1,2].map(i=>$('initial'+i).value).join(''),label=()=>$('postScores').textContent=agreed?'Use '+letters():'Post my scores as '+letters();
  for(let i=0;i<3;i++)$('initial'+i).onchange=label;
  label();$('initial0').focus({preventScroll:true});
  $('notNow').onclick=()=>{if(!leaveBoard())done()};
  $('postScores').onclick=async()=>{
    const name=letters(),b=$('postScores'),key=prefs.boardKey||newBoardKey();
    b.disabled=true;
    try{
      // The server knows which letters won't do, and renames the rows that are already up.
      await askBoard({act:'name',name,bear:myBear(),key});
    }catch(e){
      if(state.panel!=='initials')return;
      b.disabled=false;say('initialsSay',e.word==='name'?'Please choose other letters.':'The leaderboard is out of reach right now. Try again in a while.');b.focus({preventScroll:true});return;
    }
    Object.assign(prefs,{initials:name,boardKey:key,posting:'on'});save();scoreboard.views.clear();scoreboard.told=null;fx('stamp');pumpScores();
    if(state.panel==='initials'&&!leaveBoard())done();
  };
}
const newBoardKey=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(n=>n.toString(16).padStart(2,'0')).join('');
// The rows in Settings, only where there is a leaderboard to post to.
const boardSettings=()=>scoreboard.off?'':`<h2>Leaderboards</h2><div class="toggles"><button class="row switch" id="postToggle" aria-pressed="${prefs.posting==='on'}">Post my scores<i></i></button></div>
    ${prefs.boardKey?`<div class="row"><button class="sub" id="changeInitials">${icon('pencil',17)} Initials · ${prefs.initials}</button><button class="sub" id="removeScores">Remove my scores</button></div>`:''}`;
function wireBoardSettings(){
  if(!$('postToggle'))return;
  $('postToggle').onclick=()=>{
    if(prefs.posting!=='on'){if(prefs.boardKey){prefs.posting='on';save();$('postToggle').setAttribute('aria-pressed',true);pumpScores()}else initialsPanel(null,settingsPanel);return}
    prefs.posting='off';scoreboard.queue.clear();save();$('postToggle').setAttribute('aria-pressed',false);
  };
  if($('changeInitials'))$('changeInitials').onclick=()=>initialsPanel(null,settingsPanel);
  if($('removeScores'))$('removeScores').onclick=async()=>{
    const b=$('removeScores');
    if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Press again to remove them';return}
    b.disabled=true;
    try{await askBoard({act:'remove',key:prefs.boardKey})}catch{if(b.isConnected){b.disabled=false;delete b.dataset.armed;b.textContent='Out of reach · Try again'}return}
    // The next scores, if any, belong to a new key.
    Object.assign(prefs,{posting:'off',boardKey:'',initials:''});scoreboard.queue.clear();scoreboard.views.clear();scoreboard.sent={};save();
    if(state.panel==='settings')settingsPanel();toast('Your scores are off the leaderboards','check',3200);
  };
}
