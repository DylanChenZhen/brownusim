// Campus runs: seven timed trips across College Hill, one or two for every way of getting around. They take place on the
// campus as it is, with its hills, traffic and passers-by. On the ground the gates follow the same walks and streets as
// a waypoint, so every one can be reached. `cuts` are the gold, silver and bronze times in seconds.
const runs=[
  {id:'lecture',mode:0,name:'Nine O’Clock Lecture',icon:'bell',from:'pembroke',to:['salomon'],cuts:[57,72,110],
    text:'Your alarm never rang. Get from Pembroke to the Salomon Center before the doors close.'},
  {id:'spicy',mode:0,name:'Spicy With Run',icon:'cup',from:'main',to:['jos','main'],cuts:[118,145,210],
    text:'Jo’s is about to close. Fetch a Spicy With from the Gregorian Quad and bring it back to the Main Green while it’s hot.'},
  {id:'climb',mode:1,name:'College Hill Climb',icon:'bike',from:'riverwalk',to:['gates'],cuts:[26,33,52],
    text:'Pedal from the river up to the Van Wickle Gates. Save some legs for the top.'},
  {id:'overdue',mode:1,name:'Overdue Books',icon:'book',from:'rock',to:['hay','scili','jcb'],cuts:[57,74,115],
    text:'A full basket and three more stops: the Hay, the SciLi and the John Carter Brown Library.'},
  {id:'mail',mode:2,name:'Campus Mail',icon:'cart',from:'ratty',to:['lindemann','pembroke','nelson'],cuts:[78,100,155],
    text:'The mail cart is loaded. Deliver to the Lindemann, Pembroke and the Nelson Fitness Center.'},
  {id:'stacks',mode:4,name:'Up the SciLi',icon:'web',from:'pembroke',cuts:[34,46,85],
    air:[[72,-292,14],[38,-190,18],[12,-92,16],[10,-14,12],[62,-26,20],[112,-22,20],[164,-34,20],[214,-48,26]],roof:'scili',
    text:'Skip the elevator. Swing from Pembroke over the Walk and the Main Green, and land on the roof of the Sciences Library.'},
  {id:'stars',mode:3,name:'Flight to Ladd',icon:'scope',from:'main',cuts:[40,50,80],
    air:[[-4,-70,24],[60,-190,34],[104,-330,22],[230,-470,40],[330,-660,26],[395,-860,46],[440,-1080,24],[466,-1300,18]],
    text:'The sky is clear over Hope Street. Glide through the rings from the Main Green to Ladd Observatory.'}
];
const runKey=r=>'run-'+r.id,runBest=r=>prefs.best[runKey(r)];
const runMedal=(r,t=runBest(r))=>t===undefined?-1:r.cuts.findIndex(c=>t<=c);
const runMode=r=>['On foot','By bike','By cart','By glider','Swinging'][r.mode];
const runTime=t=>t<60?t.toFixed(1)+' s':floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
const runReach=[4.6,5.6,7,10,12];
// The highest point of the building nearest to a landmark: the tower, for the SciLi.
function summit(p,reach=46){
  let top=-Infinity,best=null;
  for(const b of wallsIn(p.x-reach,p.x+reach,p.z-reach,p.z+reach)){
    if(b.trunk||b.car||b.r-b.l<6||b.s-b.n<6||!touching(b,b.x,b.z,.01))continue;
    const y=webTop(b,b.x,b.z);if(y>top){top=y;best=b}
  }
  return best&&{x:best.x,z:best.z,y:top};
}
// The gates of a run: points in the world, with the way through each. Worked out once.
function runGates(r){
  if(r.gates)return r.gates;
  const start=placeById(r.from),out=[];
  if(r.air){
    for(const [x,z,up] of r.air)out.push({x,z,y:max(webFloor(x,z,1e6),elevation(x,z))+up});
    if(r.mode===3)for(const g of out)g.y=min(g.y,elevation(g.x,g.z)+world.glideMax-4);
    if(r.roof){const top=summit(placeById(r.roof));out.push({x:top.x,z:top.z,y:top.y+1.6,land:true})}
  }else{
    let from=start;
    for(const id of r.to){
      const stop=placeById(id),way=findWay(from,stop,[.78,.87,1.28][r.mode]);let since=0;
      for(let i=1;i<way.length;i++){
        const a=way[i-1],b=way[i],c=way[i+1],l=distance(a,b),n=Math.ceil(l/52);
        for(let k=1;k<=n;k++){
          since+=l/n;
          // At the end of a leg, at a real corner and every so often on a straight.
          const bend=k===n&&c?abs(atan2(sin(atan2(b.x-a.x,b.z-a.z)-atan2(c.x-b.x,c.z-b.z)),cos(atan2(b.x-a.x,b.z-a.z)-atan2(c.x-b.x,c.z-b.z)))):0;
          if(k===n&&!c||since>(bend>.6?17:38)&&distance(start,{x:lerp(a.x,b.x,k/n),z:lerp(a.z,b.z,k/n)})>14){
            const x=lerp(a.x,b.x,k/n),z=lerp(a.z,b.z,k/n);
            out.push({x,z,y:elevation(x,z)+1.5,stop:k===n&&!c?stop.name:''});since=0;
          }
        }
      }
      from=stop;
    }
  }
  out.forEach((g,i)=>{const p=out[i-1]??start;g.a=atan2(p.x-g.x,p.z-g.z)});
  return r.gates=out;
}
const runLength=r=>{let p=placeById(r.from),l=0;for(const g of runGates(r)){l+=distance(p,g);p=g}return l};
// The next gate and a paler one behind it.
const runHoops=[1,.34].map(k=>{
  const g=group(dynamic),mat=new T.MeshBasicMaterial({color:'#ffcc4d',transparent:k<1,opacity:k,depthWrite:k===1});
  ring(g,mat,0,0,0,1,.055,40);ring(g,mat,0,0,0,1.12,.014,40);
  for(const m of g.children)m.castShadow=m.receiveShadow=false;
  g.visible=false;return g;
});
function placeHoops(){
  const q=state.run,show=q&&!state.activity;
  runHoops.forEach((h,i)=>{
    const g=show&&q.gates[q.n+i];h.visible=!!g;if(!g)return;
    const size=[2.6,3,3.6,6,6][q.r.mode]*(i?.82:1+(prefs.motion?.03*sin(state.time*5):0));
    h.position.set(g.x,g.y,g.z);h.rotation.y=g.a;h.scale.setScalar(size);
  });
}
function runsPanel(){
  const done=runs.filter(r=>runBest(r)!==undefined).length;
  panel('runs','Campus runs','Against the clock · '+done+' / '+runs.length,`
    <div class="eventList">${runs.map((r,i)=>`<button data-run="${i}"><i>${icon(r.icon,25)}</i><span><small>${runMode(r)}</small><b>${r.name}</b>${runMedal(r)<0?'':'<small class="medalName">'+medals[runMedal(r)]+' · '+runTime(runBest(r))+'</small>'}</span>${medalIcon(runMedal(r),24)||icon('right',20)}</button>`).join('')}</div>
    <p class="small">Pass through the gold rings as fast as you can. Traffic, steps and passers-by don’t wait for you.</p>`);
  $('overlay').querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>runBrief(+b.dataset.run));
}
function runBrief(i){
  const r=runs[i],best=runBest(r),far=round(runLength(r)/10)*10;
  panel('runBrief',r.name,runMode(r)+' · '+(far<1000?far+' m':(far/1000).toFixed(1)+' km'),`<p>${r.text}</p>
    <div class="cuts">${r.cuts.map((c,m)=>`<div>${medalIcon(m,24)}<span>${medals[m]}<small>${runTime(c)}</small></span></div>`).join('')}</div>
    <div class="instructions"><h2>How to play</h2><p id="howTo"></p>${best===undefined?'':'<p class="small" id="best">Personal best · '+runTime(best)+'</p>'}</div>
    <div class="mapActions eventActions"><button class="sub" id="allRuns">All runs</button>
    <button id="beginRun" class="primary">${best===undefined?'Start run':'Run again'} ${icon('arrow',17)}</button></div>`);
  $('allRuns').onclick=runsPanel;$('beginRun').onclick=()=>beginRun(i);
  briefing('beginRun',()=>runHow(r));
}
function runHow(r){
  const k=state.input;
  const how=[
    {touch:'Move with the stick and hold the jump button to run.',keyboard:'Move with W, A, S and D. Hold Shift to run.',gamepad:'Move with the left stick. Hold RT to run.'},
    {touch:'Steer with the stick and hold the arrow button to sprint.',keyboard:'Pedal with W and steer with A and D. Hold Shift to sprint.',gamepad:'Ride with the left stick. Hold RT to sprint.'},
    {touch:'Steer with the stick and hold the arrow button for a boost.',keyboard:'Drive with W and steer with A and D. Hold Shift for a boost.',gamepad:'Drive with the left stick. Hold RT for a boost.'},
    {touch:'Steer with the stick. The two arrow buttons climb and descend.',keyboard:'Fly with W, A, S and D. Space climbs, Q descends and Shift goes faster.',gamepad:'Fly with the left stick. RB climbs, LB descends and RT goes faster.'},
    {touch:'Hold the web button to swing and let go to leap. Push into a wall to climb it.',keyboard:'Hold Space to swing and release to leap. Run into a wall with W to climb it.',gamepad:'Hold A to swing and release to leap. Push into a wall to climb it.'}
  ][r.mode][k];
  return how+' The arrow points to the next ring.'+(r.roof?' The last ring counts once you stand on the roof.':'');
}
function beginRun(i){
  closePanel();
  const r=runs[i],gates=runGates(r),p=placeById(r.from),g=gates[0];
  teleport(p.x,p.z,atan2(p.x-g.x,p.z-g.z),r.mode);
  if(r.mode===3){player.y=16;state.liftTo=0}
  state.zoom=1;state.pitch=r.mode===3?-.06:-.02;
  state.run={i,r,gates,n:0,t:0,wait:prefs.motion?3:2,shown:0};state.locked=true;
  $('goal').hidden=$('action').hidden=true;say('announce',r.name+'. Get ready.');
  clearTimeout(toastTimeout);$('notice').classList.remove('show');
  state.near=undefined;updateLocation();runBar();placeHoops();focusScene();fx('open');previous=0;
}
// Leave a run early. Bruno stays where he is.
function quitRun(text){
  if(!state.run)return;
  state.run=null;state.locked=false;state.near=undefined;placeHoops();
  $('runCount').hidden=true;$('marker').hidden=true;$('marker').innerHTML='';
  if(text)toast(text,'flag');
}
function runTick(dt){
  const q=state.run;if(!q)return;
  if(q.wait>0){
    q.wait-=dt;const n=Math.ceil(q.wait),box=$('runCount');
    if(q.wait<=0){state.locked=false;box.textContent='Go!';q.shown=0;fx('stamp');say('announce','Go!')}
    else if(n!==q.shown){q.shown=n;box.hidden=false;box.textContent=n;note(440,.2)}
    placeHoops();return;
  }
  q.t+=dt;if(q.t>.8&&!$('runCount').hidden)$('runCount').hidden=true;
  const g=q.gates[q.n],{r}=q,y=player.y+elevation(player.x,player.z)+1.1;
  const flat=distance(player,g),off=abs(y-g.y),reach=runReach[r.mode];
  // In the air the height counts too. The roof at the end has to be stood on.
  const there=g.land?player.ground&&!player.fall&&off<4&&flat<26:r.air?hypot(flat,off*.8)<reach:flat<reach&&player.y<6;
  if(there){
    q.n++;note(392*2**(min(q.n,14)/12),.4);
    if(q.n===q.gates.length){finishRun();return}
    if(g.stop)toast(g.stop+' · done','check',1700);
    runBar();
  }
  placeHoops();
}
// The bar in the waypoint's place: where the next ring is, the time and the medal still in reach.
function runBar(){
  const q=state.run,box=$('marker');if(!q)return;
  if(!$('leaveRun')){
    box.innerHTML='<div id="runBar"><i>'+icon('jump',19)+'</i><span id="runWay"></span><b id="runClock"></b><small id="runGoal"></small><button id="leaveRun" aria-label="Leave run" title="Leave run (Esc)">'+icon('close',15)+'</button></div>';
    $('leaveRun').onclick=()=>quitRun('Run left · Start again from Events');
  }
  box.hidden=false;
  const g=q.gates[min(q.n,q.gates.length-1)],a=atan2(player.x-g.x,player.z-g.z),m=q.r.cuts.findIndex(c=>q.t<=c),up=g.y-player.y-elevation(player.x,player.z)-1.1;
  $('runBar').firstChild.style.transform='rotate('+(state.yaw-a)+'rad)';
  say('runWay',(q.n+1)+' / '+q.gates.length+' · '+round(distance(player,g))+' m'+(q.r.air&&abs(up)>5?up>0?' ↑':' ↓':''));
  say('runClock',runTime(q.t));say('runGoal',m<0?'Finish it!':medals[m]+' '+runTime(q.r.cuts[m]));
}
function finishRun(){
  const {r,i,t:exact}=state.run,t=round(exact*10)/10,old=runBest(r),record=old!==undefined&&t<old,m=runMedal(r,t);
  quitRun();clearInput();player.forward=0;
  if(old===undefined||record)prefs.best[runKey(r)]=t;
  save();fx('stamp');
  const next=m===0?'Nothing faster on the Hill':'Next · '+(m<0?'Bronze':medals[m-1])+' at '+runTime(r.cuts[m<0?2:m-1]);
  panel('runWon',r.name,runMode(r)+' · Finished',`
    <div class="stamp">${icon(r.icon,44)}</div><p class="runResult">${runTime(t)}</p>
    <div class="medalLine" id="medal">${m<0?'<i class="medal none">'+icon('medal',30)+'</i><span>No medal this time':medalIcon(m,30)+'<span>'+medals[m]+' medal'}<small>${next}</small></span></div>
    <p class="small" id="best">${record?'New record! '+(old-t).toFixed(1)+' s faster than before.':'Personal best · '+runTime(runBest(r))}</p>
    <button class="primary" id="runAgain">${icon('retry',17)} Run again</button>
    <div class="row resultActions"><button class="sub" id="moreRuns">All runs</button><button class="sub" id="finish">Explore here</button></div>`);
  $('runAgain').onclick=()=>beginRun(i);$('moreRuns').onclick=runsPanel;$('finish').onclick=closePanel;resultFocus('runAgain');
}
// A jump across the map or an event ends a run, and a ride on the bus.
function leaveTrips(){quitRun();leaveBus(true)}
