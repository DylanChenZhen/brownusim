// The record book: how far Bruno has gone and by what means, and honors for getting around. Distances are tally in
// metres by travel mode. Everything is counted from the player's movement once a frame, so the modes know nothing of it.
const honors=[
  ['stroll','On the Green','Walk 1 km','paw',()=>prefs.stats.m[0]>=1000],
  ['pedal','Bike to class','Ride 5 km by bike','bike',()=>prefs.stats.m[1]>=5000],
  ['facilities','Facilities Management','Drive the cart 5 km','cart',()=>prefs.stats.m[2]>=5000],
  ['updraft','Updraft','Glide 5 km','plane',()=>prefs.stats.m[3]>=5000],
  ['marathon','Providence marathon','Travel 42.2 km in all','flag',()=>travelled()>=42195],
  ['downhill','Downhill all the way','Top 55 mph on a bike','bike',()=>prefs.stats.top[1]*2.237>=55],
  ['stacks','Above the stacks','Stand on the roof of the SciLi','book',()=>honorSeen.scili],
  ['webs','Neighborhood bear','Swing 300 m without touching down','web',()=>prefs.webRun>=300],
  ['bus','Exact change','Catch a bus','bus',()=>prefs.stats.buses>=1],
  ['tourist','Campus tour','Discover 10 places','pin',()=>prefs.visited.length>=10],
  ['guide','Tour guide','Discover every place','map',()=>prefs.visited.length>=locations.length],
  ['bears','Family reunion','Find all four bears','paw',()=>prefs.bears.length>=4],
  ['year','A year at Brown','Take part in all six traditions','calendar',()=>prefs.stamps.length>=events.length],
  ['laude','Magna cum laude','Win gold in all six traditions','medal',()=>events.every((e,i)=>medal(i)===0)],
  ['open','Open Curriculum','Finish all five field studies','hall',()=>prefs.courses.length>=courses.length],
  ['late','Barely made it','Finish a campus run','bell',()=>runs.some(r=>runBest(r)!==undefined)],
  ['runner','Every which way','Finish all seven campus runs','flag',()=>runs.every(r=>runBest(r)!==undefined)],
  ['record','Hill record','Win gold in every campus run','medal',()=>runs.every(r=>runMedal(r)===0)],
  ['pots','Psychoceramics 101','Find 6 cracked pots','pot',()=>prefs.pots.length>=6],
  ['carberry','Friend of Carberry','Find every cracked pot','pot',()=>prefs.pots.length>=pots.length],
  ['order','Order up','Finish the Blue Room run','cup',()=>prefs.drops.length>=3],
  ['tumble','Walk it off','Take ten tumbles','retry',()=>prefs.stats.falls>=10],
  ['swim','Spring training','Fall into the Providence River','flame',()=>prefs.stats.dips>=1],
  ['owl','All-nighter','Be out on campus at 3 AM','moon',()=>honorSeen.owl],
  ['shutter','Wish you were here','Save a postcard','camera',()=>prefs.stats.cards>=1]
].map(([id,name,how,icon,done])=>({id,name,how,icon,done}));
const honorSeen={};
const travelled=()=>prefs.stats.m.reduce((a,b)=>a+b,0);
const tally={x:0,z:0,at:0,save:0,fall:null,wet:false,top:0};
function tickHonors(dt){
  const s=prefs.stats,k=tally,d=hypot(player.x-k.x,player.z-k.z);k.x=player.x;k.z=player.z;
  // Starting over forgets the roof, too.
  if(k.epoch!==prefs.epoch){k.epoch=prefs.epoch;honorSeen.scili=false}
  if(!dt||state.panel||state.activity)return;
  s.time+=dt;
  // A jump on the map is not a journey.
  if(!player.fall&&d<max(3,60*dt)){
    if(!state.bus&&d>1e-3)s.m[state.mode]+=d;
    // Half a second at speed counts, not a single bumpy frame.
    k.top=lerp(k.top,min(d/dt,60),1-Math.exp(-dt*6));if(!state.bus)s.top[state.mode]=max(s.top[state.mode],k.top);
  }else k.top=0;
  if(player.fall!==k.fall){k.fall=player.fall;if(k.fall){s.falls++;k.wet=false}}
  if(k.fall&&!k.wet&&player.y<-.5&&inRiver(player.x,player.z)){k.wet=true;s.dips++}
  if((k.at+=dt)<.7)return;
  k.at=0;
  honorSeen.owl=state.hour>=2.75&&state.hour<4;
  if(!honorSeen.scili&&player.ground&&player.y>30){const top=summit(placeById('scili'));honorSeen.scili=!!top&&hypot(player.x-top.x,player.z-top.z)<30}
  if(!$('notice').classList.contains('show')&&!state.run)awardHonors();
  if((k.save+=.7)>20){k.save=0;save()}
}
// Say one honor at a time. A journal from before the record book may earn a handful at once.
function awardHonors(){
  const won=honors.filter(h=>!prefs.honors.includes(h.id)&&h.done());if(!won.length)return;
  prefs.honors.push(...won.map(h=>h.id));save();fx('discover');
  toast(won.length>1?won.length+' honors earned · See the record book in your journal':'Honor earned · '+won[0].name,'medal',3400);
}
const kilometres=m=>m<1000?round(m)+' m':(m/1000).toFixed(m<1e4?2:1)+' km';
function recordPanel(){
  const s=prefs.stats,far=travelled(),most=max(1,...s.m),n=prefs.honors.length,mins=floor(s.time/60);
  panel('record','Record book','Honors · '+n+' / '+honors.length,`
    <div class="stats">${[['map',kilometres(far),'Travelled'],['flag',round(max(...s.top)*2.237)+' mph','Top speed'],['sun',mins<60?mins+' min':floor(mins/60)+' h '+mins%60+' min','On campus']].map(([i,b,t])=>`<div>${icon(i)}<b>${b}</b>${t}</div>`).join('')}</div>
    <h2>How Bruno gets around</h2>
    <div class="ways">${modes.map((m,i)=>`<div>${icon(modeIcons[i],20)}<span>${m}</span><i class="meter"><i data-way="${s.m[i]/most}"></i></i><b>${kilometres(s.m[i])}</b></div>`).join('')}</div>
    <p class="small">${[[s.falls,'tumble'],[s.dips,'swim'],[s.buses,'bus ride']].map(([c,w])=>c+' '+w+(c===1?'':'s')).join(' · ')}${prefs.flight?' · Longest flight '+prefs.flight+' m':''}${prefs.webRun?' · Longest web run '+prefs.webRun+' m':''}</p>
    <h2>Honors</h2>
    <div class="honors">${honors.map(h=>{const got=prefs.honors.includes(h.id);return `<div class="${got?'earned':''}">${icon(got?h.icon:'lock',22)}<span><b>${h.name}</b><small>${h.how}</small></span>${got?icon('check',17):''}</div>`}).join('')}</div>
    <button class="primary" id="recordDone">${icon('book',18)} Back to my journal</button>`);
  $('overlay').querySelectorAll('[data-way]').forEach(e=>e.style.width=e.dataset.way*100+'%');
  $('recordDone').onclick=journalPanel;
}
