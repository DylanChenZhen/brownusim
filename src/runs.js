// Campus runs: seven timed trips across College Hill, one or two for every way of getting around. They take place on the
// campus as it is, with its hills, traffic and passers-by. On the ground the gates follow the same walks and streets as
// a waypoint, so every one can be reached. `cuts` are the gold, silver and bronze times in seconds and `top` is summa.
// A run ends early when its clock runs out: every ring adds a little time. Stars off the line, in new places each time,
// take time off the result. Each run has a twist of its own: `legs` tire, `stop` rings want the wheels to stand still,
// `spill` makes a collision cost more, and rings `sway` or `bob` in the air.
const runs=[
  {id:'lecture',mode:0,name:'Nine O’Clock Lecture',icon:'bell',from:'pembroke',by:[[228.4,-269.9],[224.6,-148.6]],to:['salomon'],cuts:[48.5,55,85],top:46.5,old:[57,72,110],
    text:'Your alarm never rang. Get from Pembroke to the Salomon Center before the doors close.'},
  {id:'spicy',mode:0,name:'Spicy With Run',icon:'cup',from:'main',to:['jos','main'],cuts:[101,112,160],top:97,old:[118,145,210],spill:4,
    text:'Jo’s is about to close. Fetch a Spicy With from the Gregorian Quad and bring it back to the Main Green while it’s hot.'},
  {id:'climb',mode:1,name:'College Hill Climb',icon:'bike',from:'riverwalk',to:['gates'],cuts:[31,36,53],top:28,old:[26,33,52],legs:true,
    text:'Pedal from the river up to the Van Wickle Gates. Save some legs for the top.'},
  {id:'overdue',mode:1,name:'Overdue Books',icon:'book',from:'rock',to:['hay','scili','jcb'],cuts:[54,63,97],top:51.5,old:[57,74,115],stop:true,
    text:'A full basket and three more stops: the Hay, the SciLi and the John Carter Brown Library.'},
  {id:'mail',mode:2,name:'Campus Mail',icon:'cart',from:'ratty',to:['lindemann','pembroke','nelson'],cuts:[82,98,140],top:78,old:[78,100,155],stop:true,
    text:'The mail cart is loaded. Deliver to the Lindemann, Pembroke and the Nelson Fitness Center.'},
  {id:'stacks',mode:4,name:'Up the SciLi',icon:'web',from:'pembroke',rev:3,cuts:[22,29,60],top:17,was:[[36,47,80],31],old:[34,46,85],bob:2.5,
    air:[[72,-292,9],[38,-190,13],[12,-92,13],[10,-14,10],[62,-26,11],[112,-22,10],[164,-34,10],[214,-48,15]],roof:'scili',
    text:'Skip the elevator. Swing from Pembroke over the Walk and the Main Green, and land on the roof of the Sciences Library.'},
  {id:'stars',mode:3,name:'Flight to Ladd',icon:'scope',from:'main',cuts:[27.5,33,52],top:26.5,old:[40,50,80],sway:9,
    air:[[-4,-70,24],[60,-190,34],[104,-330,31],[230,-470,40],[330,-660,26],[395,-860,46],[440,-1080,24],[466,-1300,18]],
    text:'The sky is clear over Hope Street. Glide through the rings from the Main Green to Ladd Observatory.'}
];
// Times from before the smaller rings and the clock have a key of their own, and so have those from before the faster
// webs (`rev` and `was`). They still count as finished, with the medal they had.
const runKey=r=>'run'+(r.rev??2)+'-'+r.id,runBest=r=>prefs.best[runKey(r)],runRec=r=>[runKey(r),false,runTime,r.cuts,r.top];
const oldRuns=r=>[...r.was?[['run2-'+r.id,false,runTime,...r.was]]:[],['run-'+r.id,false,runTime,r.old]];
const oldRun=r=>oldRuns(r).find(o=>prefs.best[o[0]]!==undefined)??oldRuns(r)[0],runKeys=r=>[runKey(r),...oldRuns(r).map(o=>o[0])];
const runDone=r=>runKeys(r).some(k=>prefs.best[k]!==undefined);
const runMedal=(r,t=runBest(r))=>rank(runRec(r),t);
const runMode=r=>['On foot','By bike','By cart','By glider','Swinging'][r.mode];
const runTime=t=>t<60?t.toFixed(1)+' s':floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
const runReach=[2.3,2.9,3.7,6,8.5],runSize=[2.1,2.5,3.1,5,6.8];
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
    // `by` leads the course along a street of its own choice, here Thayer Street.
    for(const id of [...(r.by||[]),...r.to]){
      const stop=Array.isArray(id)?{x:id[0],z:id[1],name:''}:placeById(id),way=findWay(from,stop,[.78,.87,1.28][r.mode]);let since=0;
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
  out.forEach((g,i)=>{const p=out[i-1]??start;g.a=atan2(p.x-g.x,p.z-g.z);Object.assign(g,{x0:g.x,y0:g.y,z0:g.z})});
  return r.gates=out;
}
// What a run asks for besides speed, for its briefing.
const runTwist=r=>r.legs?'Sprinting tires Bruno out: ease off before the bar is empty, and keep something for the top.':
  r.stop?'Brake at every delivery: the ring counts once you have nearly stopped in it.':
  r.spill?'You are carrying a drink. Every collision spills some, and costs '+r.spill+' seconds.':
  r.bob?'The rings rise and sink. Watch the next one before you let go.':
  r.sway?'The rings drift from side to side. Aim where one is going to be.':'Students are on their way to class too. Knocking one over costs 2 seconds.';
// Five stars on legs picked at random, a few steps off the line, wherever the detour is clear all the way.
function runStars(r,gates){
  const out=[],air=!!r.air,p=placeById(r.from),wide=[.8,1.3,1.8][r.mode]??1;
  const clear=(a,b)=>{
    const n=Math.ceil(distance(a,b)/(air?6:.8));
    for(let i=0;i<=n;i++){
      const x=lerp(a.x,b.x,i/n),z=lerp(a.z,b.z,i/n);
      if(air?webFloor(x,z,1e6)+4>lerp(a.y,b.y,i/n):isBlocked(x,z,wide))return false;
    }
    return true;
  };
  for(const i of shuffle(gates.map((g,i)=>i))){
    const a=gates[i-1]??{x:p.x,z:p.z,y:elevation(p.x,p.z)+16},b=gates[i],l=distance(a,b);
    if(l<16||b.land||out.length>=5)continue;
    for(let k=0;k<8;k++){
      const u=luck(.35,.65),s=(luck()<.5?-1:1)*(air?luck(12,19):luck(4.2,7)),x=lerp(a.x,b.x,u)+(b.z-a.z)/l*s,z=lerp(a.z,b.z,u)-(b.x-a.x)/l*s;
      const star={leg:i,x,z,y:air?lerp(a.y,b.y,u)+luck(-3,3):elevation(x,z)+1.5};
      if(clear(a,star)&&clear(star,b)){out.push(star);break}
    }
  }
  return out;
}
const starWorth=r=>r.air?2:1.5,starReach=[1.5,1.9,2.5,5,6];
const starArt=art(128,128,c=>{
  c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?26:58;c.lineTo(64+r*sin(a),64-r*cos(a))}
  c.closePath();c.fillStyle='#ffd24a';c.fill();c.lineWidth=6;c.strokeStyle='#8f3f1c';c.stroke();
});
const runStarSigns=[0,1].map(()=>{const m=plane(dynamic,starArt,0,0,0,1,1);m.visible=m.castShadow=m.receiveShadow=false;return m});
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
    const size=runSize[q.r.mode]*(i?.82:1+(prefs.motion?.03*sin(state.time*5):0));
    h.position.set(g.x,g.y,g.z);h.rotation.y=g.a;h.scale.setScalar(size);
  });
  const near=show?q.stars.filter(s=>!s.got&&(s.leg===q.n||s.leg===q.n+1)):[];
  runStarSigns.forEach((m,i)=>{
    const s=near[i];m.visible=!!s;if(!s)return;
    m.position.set(s.x,s.y+(prefs.motion?.12*sin(state.time*3+i):0),s.z);m.rotation.y=state.yaw;m.scale.setScalar(starReach[q.r.mode]*1.15);
  });
}
function runsPanel(){
  const done=runs.filter(runDone).length;
  panel('runs','Campus runs','Against the clock · '+done+' / '+runs.length,`
    <div class="eventList">${runs.map((r,i)=>`<button data-run="${i}"><i>${icon(r.icon,25)}</i><span><small>${runMode(r)}</small><b>${r.name}</b>${runMedal(r)<0?'':'<small class="medalName">'+medals[runMedal(r)]+' · '+runTime(runBest(r))+'</small>'}</span>${medalIcon(runMedal(r),24,summa(runRec(r),runBest(r)))||icon(runDone(r)?'check':'right',20)}</button>`).join('')}</div>
    <p class="small">Pass through the gold rings before the clock runs out. Each ring adds time, and stars off the line take time off your result. Traffic, steps and passers-by don’t wait for you.</p>`);
  $('overlay').querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>runBrief(+b.dataset.run));
}
function runBrief(i){
  const r=runs[i],best=runBest(r),far=round(runLength(r)/10)*10;
  panel('runBrief',r.name,runMode(r)+' · '+(far<1000?far+' m':(far/1000).toFixed(1)+' km'),`<p>${r.text}</p>
    <div class="cuts">${r.cuts.map((c,m)=>`<div>${medalIcon(m,24)}<span>${medals[m]}<small>${runTime(c)}</small></span></div>`).join('')}</div>
    <div class="instructions"><h2>How to play</h2><p id="howTo"></p><p id="twist">${runTwist(r)}</p>${best!==undefined?'<p class="small" id="best">Personal best · '+runTime(best)+'</p>':earlier(oldRun(r))?'<p class="small" id="earlier">'+earlier(oldRun(r))+'</p>':''}</div>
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
    {touch:'Hold the web button to swing and let go on the way up. The right arrow pulls you forward. Push into a wall to run up it.',keyboard:'Hold Space to swing and let go on the way up. Shift pulls you forward, and S slows you down. Run into a wall with W to climb it.',gamepad:'Hold A to swing and let go on the way up. RT pulls you forward. Push into a wall to climb it.'}
  ][r.mode][k];
  return how+' The arrow points to the next ring, and each ring adds time to the clock. A star takes '+starWorth(r)+' seconds off.'+(r.roof?' The last ring counts once you stand on the roof.':'');
}
function beginRun(i){
  closePanel();
  const r=runs[i],gates=runGates(r),p=placeById(r.from),g=gates[0];boardStart(runKey(r));
  teleport(p.x,p.z,atan2(p.x-g.x,p.z-g.z),r.mode);
  if(r.mode===3){player.y=16;state.liftTo=0}
  state.zoom=1;state.pitch=r.mode===3?-.06:-.02;
  // A ring adds what its leg takes at bronze pace.
  let from=p;const pace=r.cuts[2]/runLength(r);
  state.run={i,r,gates,n:0,t:0,extra:0,bumps:0,left:12,legs:1,winded:false,stars:runStars(r,gates),knocked:crowd.knocked,fell:prefs.stats.falls,
    adds:gates.map(g=>{const l=distance(from,g)*pace;from=g;return l}),wait:prefs.motion?3:2,shown:0};
  state.run.left+=state.run.adds[0];
  state.locked=true;
  $('goal').hidden=$('action').hidden=true;say('announce',r.name+'. Get ready.');
  clearTimeout(toastTimeout);$('notice').classList.remove('show');
  state.near=undefined;updateLocation();runBar();placeHoops();focusScene();fx('open');previous=0;
}
// Leave a run early. Bruno stays where he is.
function quitRun(text){
  if(!state.run)return;
  for(const g of state.run.gates)Object.assign(g,{x:g.x0,y:g.y0,z:g.z0});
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
  const g=q.gates[q.n],{r}=q;
  if((q.left-=dt)<=0){runLost();return}
  if(q.left<5&&Math.ceil(q.left)!==q.tick){q.tick=Math.ceil(q.left);note(880,.09,0,'sine',.06)}
  // The rings in the air move, whatever the motion setting: they are the course.
  if(r.bob||r.sway)for(let i=q.n;i<min(q.n+2,q.gates.length);i++){
    const o=q.gates[i],s=sin(q.t*TAU/5.6+i*1.9);if(o.land)continue;
    if(r.bob)o.y=o.y0+r.bob*s;else{o.x=o.x0+cos(o.a)*r.sway*s;o.z=o.z0-sin(o.a)*r.sway*s}
  }
  if(r.legs){
    const sprint=pressed('ShiftLeft','ShiftRight','boost')&&abs(player.forward)>2;
    q.legs=clamp(q.legs+dt*(sprint&&!q.winded?-.17:.13),0,1);
    if(!q.legs&&!q.winded){q.winded=true;cue('Out of breath','bad',1100);fx('miss')}
    if(q.winded&&q.legs>.4)q.winded=false;
  }
  // A fall counts as one collision, and so does knocking somebody over.
  if(crowd.knocked>q.knocked||prefs.stats.falls>q.fell){
    if(!r.air&&q.t>(q.safe??0)){
      const cost=r.spill&&q.n>=q.gates.findIndex(g=>g.stop)+1?r.spill:2;
      q.safe=q.t+2;q.bumps++;q.extra+=cost;cue((cost===r.spill?'Spilled some! · +':'Collision · +')+cost+' s','bad',1100);fx('miss');
    }
    q.knocked=crowd.knocked;q.fell=prefs.stats.falls;
  }
  const y=player.y+elevation(player.x,player.z)+1.1;
  for(const s of q.stars)if(!s.got&&distance(player,s)<starReach[r.mode]&&abs(y-s.y)<(r.air?starReach[r.mode]:4)){
    s.got=true;q.extra-=starWorth(r);cue('Star · −'+starWorth(r)+' s','great');chime(5+q.stars.filter(s=>s.got).length*2);
  }
  const flat=distance(player,g),off=abs(y-g.y),reach=runReach[r.mode];
  // In the air the height counts too. The roof at the end has to be stood on.
  const there=g.land?player.ground&&!player.fall&&off<4&&flat<26:r.air?hypot(flat,off*.8)<reach:flat<reach&&player.y<6;
  if(there&&g.stop&&r.stop&&abs(player.forward)>2.4){if(!q.brake){q.brake=true;cue('Brake to deliver','info',1000)}placeHoops();return}
  if(there){
    q.brake=false;q.n++;q.left=min(q.left+(q.adds[q.n]??0),40);note(392*2**(min(q.n,14)/12),.4);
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
    box.innerHTML='<div id="runBar"><i>'+icon('jump',19)+'</i><span id="runWay"></span><span id="runLeft"></span>'+(q.r.legs?'<span class="meter" id="runLegs" title="Breath"><i></i></span>':'')+'<b id="runClock"></b><small id="runGoal"></small><button id="leaveRun" aria-label="Leave run" title="Leave run (Esc)">'+icon('close',15)+'</button></div>';
    $('leaveRun').onclick=()=>quitRun('Run left · Start again from Events');
  }
  box.hidden=false;
  const g=q.gates[min(q.n,q.gates.length-1)],a=atan2(player.x-g.x,player.z-g.z),t=max(0,q.t+q.extra),m=q.r.cuts.findIndex(c=>t<=c),up=g.y-player.y-elevation(player.x,player.z)-1.1;
  $('runBar').firstChild.style.transform='rotate('+(state.yaw-a)+'rad)';
  say('runWay',(q.n+1)+' / '+q.gates.length+' · '+round(distance(player,g))+' m'+(q.r.air&&abs(up)>5?up>0?' ↑':' ↓':''));
  say('runLeft',Math.ceil(q.left)+' s left');$('runLeft').classList.toggle('hurry',q.left<6);
  if(q.r.legs){$('runLegs').firstChild.style.width=q.legs*100+'%';$('runLegs').classList.toggle('low',q.winded||q.legs<.25)}
  say('runClock',runTime(t));say('runGoal',m<0?'Finish it!':medals[m]+' '+runTime(q.r.cuts[m]));
}
function finishRun(){
  const q=state.run,{r,i}=q,t=max(.1,round((q.t+q.extra)*10)/10),got=q.stars.filter(s=>s.got).length,old=runBest(r),record=old!==undefined&&t<old,m=runMedal(r,t);
  quitRun();clearInput();player.forward=0;runs.last=t;
  if(old===undefined||record)prefs.best[runKey(r)]=t;
  save();fx('stamp');
  panel('runWon',r.name,runMode(r)+' · Finished',`
    <div class="stamp">${icon(r.icon,44)}</div><p class="runResult">${runTime(t)}</p>
    ${medalLine(runRec(r),t)}${boardLine(runKey(r),q.t+q.extra)}
    <p class="small" id="runParts">${q.stars.length?got+' of '+q.stars.length+(q.stars.length===1?' star':' stars')+(got?' · −'+got*starWorth(r)+' s':''):''}${q.bumps?' · '+q.bumps+(q.bumps===1?' collision':' collisions'):''}${!got&&q.stars.length?' · Each one takes '+starWorth(r)+' s off':''}</p>
    <p class="small" id="best">${record?'New record! '+(old-t).toFixed(1)+' s faster than before.':'Personal best · '+runTime(runBest(r))}</p>
    <button class="primary" id="runAgain">${icon('retry',17)} Run again</button>
    <div class="row resultActions"><button class="sub" id="moreRuns">All runs</button><button class="sub" id="finish">Explore here</button></div>`);
  $('runAgain').onclick=()=>beginRun(i);$('moreRuns').onclick=runsPanel;$('finish').onclick=closePanel;resultFocus('runAgain');
}
// The clock ran out. Bruno stays where he is, and the next try is one press away.
function runLost(){
  const {r,i,n,gates}=state.run;
  quitRun();clearInput();player.forward=0;fx('miss');note(131,.7,.2,'triangle',.07);
  panel('runLost','Out of time',r.name+' · Not this time',`
    <div class="stamp missed">${icon(r.icon,44)}</div><p>You reached ${n} of ${gates.length} rings.</p>
    <p class="small tip" id="tip">${n<3?'Hold the run or boost button from the start, and turn towards each ring before you reach the one before it.':runTwist(r)}</p>
    <button class="primary" id="runAgain">${icon('retry',17)} Try again</button>
    <div class="row resultActions"><button class="sub" id="moreRuns">All runs</button><button class="sub" id="finish">Explore here</button></div>`);
  $('runAgain').onclick=()=>beginRun(i);$('moreRuns').onclick=runsPanel;$('finish').onclick=closePanel;resultFocus('runAgain');
}
// A jump across the map or an event ends a run, and a ride on the bus.
function leaveTrips(){quitRun();leaveBus(true);standUp(true);endTitle()}
