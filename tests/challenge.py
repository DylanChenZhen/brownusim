"""How hard the games are, judged by simulated players. This is not a test with real people: the players below are
models with a reaction time, a timing error, an aiming error and some slips, and they show whether the medals sit in a
sensible order. Idle and mashing players must win nothing, a novice finishes most games within a few tries, a good player
earns about silver, and gold needs nearly perfect play."""
from sim import test_page, browser, sync_playwright
import sys

# lag: seconds from seeing to doing. jit: timing error (standard deviation). aim: heading error in radians, or metres in
# the snow. miss: how far off the middle of a ring, in metres. slip: chance of a plain mistake. Good players see further ahead than novices do.
PLAYERS="""{
  perfect:{lag:.05,jit:.008,aim:.004,miss:.05,slip:0,far:1},
  good:{lag:.25,jit:.05,aim:.05,miss:.4,slip:.02,far:1},
  novice:{lag:.38,jit:.095,aim:.12,miss:.75,slip:.08,far:0},
  masher:{},idle:{}
}"""
TOOLS=r"""
 const {state,player,keys}=sim,ALL="""+PLAYERS+r""";
 let seed=SEED*7919+13;const rand=()=>(seed=(seed*48271)%2147483647)/2147483647,gauss=()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(6.2832*rand());
 // Each game deals its own cards. Give it a repeatable deck for the length of a test.
 Math.random=rand;
 const down={},press=k=>dispatchEvent(new KeyboardEvent('keydown',{code:k,key:k,bubbles:true})),lift=k=>dispatchEvent(new KeyboardEvent('keyup',{code:k,key:k}));
 const tap=k=>{press(k);lift(k)},hold=(k,on)=>{if(!!down[k]!==!!on){down[k]=on;(on?press:lift)(k)}},free=()=>{for(const k in down)hold(k,false)};
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const MASH=['KeyW','KeyA','KeyS','KeyD','KeyF','Space','ArrowLeft','ArrowRight','ArrowUp','ShiftLeft','KeyG'];
 let held=[];const mash=n=>{if(n%7)return;for(const k of held)lift(k);held=[0,1,2].map(()=>MASH[Math.floor(rand()*MASH.length)]);for(const k of held)press(k)};
 const calm=()=>{for(const k of held)lift(k);held=[];free()};
"""
# One round of an event for one player. Returns the panel at the end, the result and its medal (-1 for none).
# With `open`, the bot takes over a game that is already under way and leaves its result on the screen.
EVENT="(i,who,SEED,open=false)=>{"+TOOLS+r"""
 const P=ALL[who],a=(open||sim.beginEvent(i),state.activity),m={};let n=0;
 const march=()=>{
  if(a.finishAt||a.score>=a.points.length)return free();
  if(!(a.t>=(m.next??P.lag)))return;m.next=a.t+(who==='perfect'?.03:P.lag*.6);
  const air=i===4,g=a.points[a.score],v=air?17:10,eta=dist(player,g)/v;let x=g.x,z=g.z;
  // Aim where a swaying ring will be.
  if(g.sway&&P.far){const k=(a.t+Math.min(eta,1.2)+P.lag*.5)*6.2832/g.period+a.score;x=g.x0+(air?g.sway*Math.cos(k):0);z=g.z0+g.sway*Math.sin(k)}
  // Allow for the wind, and go round people and balloons on the side they are leaving.
  if(air&&P.far){x-=a.wind.x*Math.min(eta,1);z-=a.wind.z*Math.min(eta,1)}
  // Nobody lines up a ring exactly. The error is made once for each ring.
  if(m.ring!==a.score){m.ring=a.score;m.dx=gauss()*P.miss*(air?1.8:1);m.dz=gauss()*P.miss*(air?1.8:1)}
  x+=m.dx;z+=m.dz;
  let want=Math.atan2(player.x-x,player.z-z);
  const block=(air?[a.balloons[a.score]].filter(Boolean):a.walkers).filter(b=>b.x!==undefined);
  for(const b of block){
   const d=dist(player,b),sight=air?16:who==='novice'?3:5.5;if(d>sight||d>dist(player,g)+1)continue;
   const o=m[a.i+'b'+block.indexOf(b)+a.score]||{x:b.x,z:b.z,t:a.t-1};m[a.i+'b'+block.indexOf(b)+a.score]={x:b.x,z:b.z,t:a.t};
   const h=Math.max(.02,a.t-o.t),mx=(b.x-o.x)/h,mz=(b.z-o.z)/h,when=d/v;let bx=b.x+mx*when,bz=b.z+mz*when;
   // The perfect player knows how people and balloons turn round.
   if(who==='perfect'&&!b.up){const s=Math.sin((a.t+when)*6.2832/b.period+b.phase);bx=b.x0+(air?b.nx*4.2:b.dx)*s;bz=b.z0+(air?b.nz*4.2:b.dz)*s}
   
   const off=wrap(Math.atan2(player.x-bx,player.z-bz)-want),side=Math.sin(off)*d,room=air?3.3:1.15;
   if(Math.abs(side)<room&&Math.cos(off)>0&&rand()>P.slip*2)want+=(side>0?-1:1)*Math.asin(Math.min(.8,(room-Math.abs(side)+.12)/Math.max(1,d)))
  }
  const off=Math.abs(wrap(want-state.yaw));
  state.yaw=want+gauss()*P.aim;hold('KeyW',true);
  // A good player eases off for a sharp turn just before a ring.
  hold('ShiftLeft',!(who==='novice'&&(eta<.5||air&&eta<1))&&!(who==='good'&&off>1&&eta<1));
 };
 const organ=()=>{
  if(!a.ready){m.at=null;return}
  const p=a.tune[a.score],k=sim.answer(p);
  if(m.step!==a.score+'.'+a.step||m.at===null){m.step=a.score+'.'+a.step;
   const gap=a.step&&!p.trick?p.gaps[a.step-1]*p.beat:who==='perfect'?.4:.7;m.at=a.lastKey+gap+gauss()*gap*(who==='perfect'?.012:who==='good'?.11:.24)}
  // Longer melodies are harder to keep in mind.
  if(m.phrase!==a.score+'/'+a.candles){m.phrase=a.score+'/'+a.candles;const n=k.length,p1=who==='perfect'?0:who==='good'?[0,.01,.03,.09,.1][a.score]:[.03,.07,.14,.3,.3][a.score];m.forget=rand()<p1?Math.floor(rand()*n):-1}
  if(a.t>=m.at){tapKey(a.step===m.forget?(k[a.step]+1)%4:k[a.step])}
 };
 const tapKey=j=>tap(['KeyA','KeyS','KeyD','KeyF'][j]);
 const snow=()=>{
  if(a.t<(m.at??.6)||!a.hand)return;
  // Lead the target by the flight, as far as the player reads its speed.
  const list=a.targets.filter(o=>o.g.visible&&!(o.prof)&&Math.abs(o.g.position.x-119)<9);if(!list.length)return;
  if(a.t<(m.wait||0))return;
  const pro=a.targets.find(o=>o.prof),want=list.slice().sort((p,q)=>q.worth-p.worth)[who==='novice'?Math.floor(rand()*list.length):0];
  const c=sim.snowHeart(want),old=m.see;
  if(!old||old.o!==want){m.see={o:want,x:c.x,y:c.y,t:a.t};m.wait=a.t+Math.max(.1,P.lag);return}
  const h=a.t-old.t;m.see=null;const vx=(c.x-old.x)/h,vy=(c.y-old.y)/h,lead=who==='perfect'?.62:who==='good'?.55:.3;
  c.x+=vx*lead+gauss()*P.aim*6-a.wind*(who==='perfect'?1:who==='good'?.7:.2);c.y+=vy*lead*.5+gauss()*P.aim*4;
  if(P.far&&pro.g.visible&&Math.abs(pro.g.position.x-c.x)<1.4)return;
  m.at=a.t+(who==='perfect'?.3:who==='good'?.55:.9);
  sim.camera.updateMatrixWorld();c.project(sim.camera);a.cursor.x=c.x;a.cursor.y=c.y;sim.throwBall(a);
 };
 const drums=()=>{
  m.plan??=a.notes.map(o=>({at:o.t+gauss()*P.jit,lane:rand()<P.slip*.5?1-o.lane:o.lane,skip:rand()<P.slip*.5})).sort((p,q)=>p.at-q.at);
  while(m.plan.length&&a.t>=m.plan[0].at){const o=m.plan.shift();if(!o.skip)tap(o.lane?'KeyF':'Space')}
 };
 const water=()=>{
  const w=a.water;
  if(m.s!==a.score){m.s=a.score;m.turn=a.t+(who==='perfect'?0:P.lag*(w.switches.has(a.score)?1.6:1)+Math.abs(gauss())*P.jit);m.lost=rand()<P.slip}
  m.off??=gauss()*P.jit;m.fire??=0;
  if(a.t>=m.turn&&w.side!==w.dir&&!m.lost)tap(w.dir<0?'KeyA':'KeyD');
  if(m.lost&&w.waited)m.lost=false;
  if(m.fire<11&&(w.z-85+m.fire*17)/Math.max(6,w.speed)<=.008-m.off){m.fire++;m.off=null;tap('Space')}
 };
 const play={0:march,1:organ,2:snow,3:drums,4:march,5:march,'-3':water}[i];
 for(;n<60*130&&!state.panel&&state.activity;n++){
  if(who==='masher'){mash(n);if(i===2&&!(n%9)){a.cursor.x=rand()*1.6-.8;a.cursor.y=rand()*.9-.5;sim.throwBall(a)}}
  else if(who!=='idle')play();
  sim.step(1/60);
 }
 calm();
 const won=state.panel==='won',rec=i<0?sim.feats.waterfire:sim.records[i],text=document.getElementById('tip')?.textContent||'';
 const v=i<0?sim.waterScore(a):[0,4,5].includes(i)?Math.round((a.finishAt-1+a.extra)*10)/10:i===1?sim.applause(a):i===2?a.tally:sim.tightness(a);
 const r={panel:state.panel,at:a.score,v,medal:won?sim.rank(rec,v):-1,top:won&&sim.summa(rec,v),t:+(n/60).toFixed(1),bumps:a.bumps??a.tangles,mid:a.centred??(i<0?a.water.clean+' '+a.water.fed.join():undefined),text,title:document.querySelector('.dialog h1')?.textContent};
 if(!open&&state.activity)sim.endActivity();return r}"""
# One go at a field study or at reading Bruno's mind. The panel's own clock is stepped by hand.
STUDY="(id,who,SEED,motion=true,open=false)=>{"+TOOLS+r"""
 if(!open){sim.prefs.motion=motion;sim.closePanel();if(sim.state.activity)sim.endActivity()}
 if(open);else if(id==='magic')sim.mindReader();else sim.fieldwork(sim.courseFor(id));
 if(id==='jos')document.getElementById('startShift')?.click();
 const P=ALL[who],L=sim.lab,m={};L.manual=true;let n=0;const act=i=>L.act(i),pro=who==='perfect',good=who==='good';
 const jos=()=>{
  // Reads a new ticket, keeps chicken on the griddle and builds what it remembers. A known recipe is easier to miss.
  const I=L.info(),s=I.slots[I.pick],S=I.S;if(!(L.t>=(m.at??.4)))return;
  const wait=(pro?.24:good?.55:1.05)*(1+.25*Math.abs(gauss())),hot=I.grill.filter(t=>t!==null&&t<S.cook+S.good).length,ready=I.grill.some(t=>t!==null&&t>=S.cook&&t<S.cook+S.good);
  const need=I.slots.reduce((n,x)=>n+(x?x.order.slice(x.level).filter(k=>k===1).length:0),0)+(I.came<S.n&&!(who==='novice')?1:0);
  if(I.grill.some(t=>t>=S.cook+S.good)||hot<Math.min(need,S.places)){act(5);m.at=L.t+wait;return}
  if(!s)return;
  // Turns to someone who is about to go, or to another order while the chicken cooks.
  const k=s.order[s.level],stuck=k===1&&!ready,other=I.slots.findIndex((x,i)=>x&&i!==I.pick&&(stuck?x.order[x.level]!==1:!s.level&&who!=='novice'&&x.left<s.left-3));
  if(other>=0){document.getElementById('ticket'+other).onclick({});m.at=L.t+wait;return}
  if(stuck)return;
  if(m.n!==s.n){m.n=s.n;m.at=L.t+(pro?.45:good?1.2:2.2);return}
  const key=s.n+'.'+s.level,miss=m.missed!==key&&rand()<(s.shown?(pro?0:good?.01:.03):(pro?.003:good?.03:.1));
  if(miss)m.missed=key;act(miss?(k+1)%4:k);m.at=L.t+wait*(miss?1.6:1);
 };
 const rock=()=>{
  if(!L.ready())return;
  if(L.still){const s=L.step(),at=s.stepAt+s.stay;if(s.next===0&&m.s!==s.stepAt){m.s=s.stepAt;m.go=at+s.stay/2-L.fall+gauss()*P.jit+(who==='novice'?.05:0)}if(m.go&&L.t>=m.go){m.go=0;act(0)}return}
  if(m.go){if(L.t>=m.go){m.go=0;act(0)}return}
  // Finds the next pass over the middle a little ahead, once it has watched for a moment.
  if(!(L.t>(m.look??0)))return;
  for(let s=.3;s<2.5;s+=.005)if(L.where(L.t+L.fall+s)*L.where(L.t+L.fall+s+.005)<=0){m.go=L.t+s+gauss()*P.jit+(who==='novice'?.05:0);break}
  m.look=L.t+.4;
 };
 const carrie=()=>{
  if(m.ans!==L.options){m.ans=L.options;const hard=document.getElementById('dial').classList.contains('mirror')||document.getElementById('dialTime').textContent.length>20;
   m.at=L.t+(pro?1.5:good?(hard?6.5:3.2):(hard?9.5:5.5))*(1+.2*gauss());m.wrong=rand()<(pro?0:good?(hard?.12:.03):(hard?.4:.12));m.done=false}
  if(!m.done&&L.t>=m.at){m.done=true;const i=L.options.indexOf(L.answer);act(m.wrong?(i+1)%4:i)}
 };
 const amphi=()=>{
  const t=L.tune;if(!t)return;if(m.t!==t){m.t=t;m.plan=t.at.map((x,i)=>({at:x+gauss()*P.jit,p:rand()<(pro?0:good?(t.look?.08:.03):(t.look?.25:.12))?(t.notes[i]+1)%4:t.notes[i]})).sort((a,b)=>a.at-b.at)}
  const now=L.t-L.start();while(m.plan.length&&now>=m.plan[0].at)act(m.plan.shift().p);
 };
 const ladd=()=>{
  const I=L.info();if(!I.running){if(!(L.t>=(m.at??1)))return;m.at=L.t+1;const e=document.getElementById('transitTime'),v=Math.max(1,Math.min(9,I.tenth+(pro?0:Math.round(gauss()*(good?.6:1.4)))));e.value=v;e.dispatchEvent(new Event('input'));act(0);return}
  if(m.c!==I.count){m.c=I.count;m.w=0;m.off=gauss()*P.jit}
  if(I.rest>0||m.w>4)return;const w=.5+(m.w-2)*60/820;
  if((I.phase-w)*I.period>=m.off){m.w++;m.off=gauss()*P.jit;act(0)}
 };
 const magic=()=>{
  const I=L.info();if(I.stage!=='second'){m.k=null;return}
  if(m.k===null){m.k=I.n;m.at=L.t+(pro?.5:good?1.5:2.3)*(1+.25*Math.abs(gauss()));m.wrong=rand()<(pro?.01:good?.03+I.n*.012:.1+I.n*.05)}
  if(L.t>=m.at&&!m.hit){m.hit=I.n+'/'+I.lives;const col=I.cards.indexOf(I.mind)%I.size;act(m.wrong?(col+1)%I.size:col)}
  if(m.hit&&m.hit!==I.n+'/'+I.lives)m.hit=null;
 };
 const play={jos,rock,carrie,amphi,ladd,magic}[id];
 for(;n<60*150&&sim.lab===L;n++){
  if(who==='masher'){if(!(n%6))act(Math.floor(rand()*Math.max(1,L.keys.length)))}
  else if(who!=='idle')play();
  if(sim.lab===L)sim.labStep(1/60);
 }
 if(id==='ladd'&&!sim.lab)document.getElementById('signalKey')?.click();
 sim.state.panelOpened=0;if(id==='ladd'&&sim.state.panel==='transit')document.getElementById('signalKey').click();
 const rec=sim.feats[id==='magic'?'magic':id==='jos'?'study2-jos':'study-'+id],v=id==='magic'?+/\d+/.exec(document.querySelector('.eyebrow').textContent)?.[0]:parseInt((document.getElementById('mark')?.textContent||'0').replace('With distinction · ',''));
 const r={panel:sim.state.panel,v,medal:sim.rank(rec,v),top:sim.summa(rec,v),t:+(n/60).toFixed(1),at:0,text:document.getElementById('tip')?.textContent};
 if(!open){sim.closePanel();if(sim.state.activity)sim.endActivity();sim.prefs.motion=true}return r}"""
# A rally of disc catch. Bruno runs for the ring and jumps for the high ones.
CATCH="(who,SEED)=>{"+TOOLS+r"""
 const P=ALL[who],g=sim.catchGame,m={};sim.state.hour=15;sim.state.season='Fall';sim.teleport(200,0,0);g.tick();sim.teleport(-14.6,15.6,0);g.tick();
 let best=0,n=0,ended=false;sim.state.wave=who==='idle'?0:sim.state.time+2;
 for(;n<60*150&&!ended;n++){
  const r=g.rally,to=g.pass[1]===2&&r.on;
  if(who==='masher')mash(n);
  else if(who!=='idle'){
   if(to&&m.spot!==r.x+r.z){m.spot=r.x+r.z;m.at=sim.state.time+P.lag+(who==='perfect'?0:.1*Math.abs(gauss()));m.dx=gauss()*P.miss;m.dz=gauss()*P.miss;m.leap=r.time*(1-(who==='perfect'?.2:.22))+gauss()*P.jit*1.6;m.jumped=false}
   const d=Math.hypot(player.x-r.x-m.dx,player.z-r.z-m.dz),go=to&&g.flight>=0&&sim.state.time>=m.at&&d>.35;
   if(go)state.yaw=Math.atan2(player.x-r.x-m.dx,player.z-r.z-m.dz)+gauss()*P.aim;
   hold('KeyW',go);hold('ShiftLeft',go&&d>1.6&&!(who==='novice'&&rand()<.3));
   if(to&&r.high&&!m.jumped&&g.flight*r.time>=m.leap){m.jumped=true;tap('Space')}
  }
  sim.step(1/60);g.tick();
  if(r.on)best=Math.max(best,r.n);else if(best)ended=true;
 }
 calm();const rec=sim.feats.catch;return {panel:'',v:best,medal:best>1?sim.rank(rec,best):-1,top:best&&sim.summa(rec,best),t:n/60,at:0}}"""
# A café order, all the way from the counter to the classmate.
CAFE="(i,who,SEED)=>{"+TOOLS+r"""
 const mode={perfect:1,good:1,novice:0}[who],P=ALL[who];sim.closePanel();sim.prefs.drops=[];sim.prefs.order=i;const d=sim.interiors.faunce.door;sim.teleport(d.x,d.z-2,0,mode||0);sim.freshOrder();
 const o=sim.orders[i];
 if(mode){let l=0,w=sim.findWay(player,o,.87);for(const p of w)if(!sim.isBlocked(p.x,p.z,.9)&&dist(p,d)>4){Object.assign(player,{x:p.x,z:p.z});break}}
const hand=who==='perfect'?.025:.07;let n=0,way=null,at=0,stuck=0;if(who==='idle'||who==='masher'){for(;n<60*150&&sim.hot.left>=25;n++){if(who==='masher')mash(n);sim.step(1/60);sim.tickOrder(1/60)}calm()}
 else for(;n<60*150&&Math.hypot(player.x-o.x,player.z-o.z)>3.5;n++){
  if(!way||n%90===0)way=sim.findWay(player,o,[.78,.87][mode]);while(way.length>1&&dist(way[0],player)<1.8)way.shift();
  const to=way[0],want=Math.atan2(player.x-to.x,player.z-to.z),off=wrap(want-state.yaw),far=dist(to,player);
  if(mode){stuck=stuck>=0?(Math.abs(player.forward)<.5&&n>40?stuck+1:0):stuck+1;if(stuck>25)stuck=-45;const back=stuck<0,slow=Math.abs(off)>.5?4:Math.abs(off)>.2?8:way.length>1&&far<9?7:who==='good'?17:40,fast=player.forward>slow;
   hold('KeyA',!back&&off>hand);hold('KeyD',!back&&off<-hand);hold('KeyW',!back&&!fast);hold('KeyS',back||player.forward>slow+3);hold('ShiftLeft',!back&&!fast&&far>12&&Math.abs(off)<.3)}
  else{state.yaw=want+gauss()*P.aim;hold('KeyW',true);hold('ShiftLeft',n%300<200)}
  sim.step(1/60);sim.tickOrder(1/60);
 }
 free();const v=Math.round(sim.hot.left),rec=sim.feats['drop-'+i],ok=Math.hypot(player.x-o.x,player.z-o.z)<=3.6;sim.prefs.order=-1;return {panel:'',v,medal:ok?sim.rank(rec,v):-1,top:ok&&sim.summa(rec,v),t:+(n/60).toFixed(1),at:0}}"""
NAMES=['Convocation','Organ recital','Snow day','Spring Weekend','Campus Dance','Commencement']
TITLE=lambda r:'Summa' if r['top'] else ['Gold','Silver','Bronze','-'][r['medal']]

def tally(name,results,rounds):
    out=[]
    for who,rs in results.items():
        medals=[TITLE(r) if r['medal']>=0 or r['panel'] not in ('won',) else 'finish' for r in rs]
        vs=[r['v'] for r in rs if r['v'] is not None]
        out.append('%s: %s  [%s]'%(who,', '.join('%s %d'%(m,medals.count(m)) for m in ['Summa','Gold','Silver','Bronze','finish','-'] if m in medals),' '.join(str(v) for v in vs[:rounds])))
    print(name);[print('   ',l) for l in out]

def events(page,errors,which=(0,1,2,3,4,5,-3),rounds=7):
    for i in which:
        res={who:[page.evaluate('([i,w,s])=>('+EVENT+')(i,w,s)',[i,who,s]) for s in range(1,(rounds if who not in('idle',) else 1)+1)] for who in ('perfect','good','novice','masher','idle')}
        tally(NAMES[i] if i>=0 else 'WaterFire',res,rounds)
        yield i,res

def others(page,which,rounds=7):
    js=page.evaluate
    for id in which:
        res={}
        for who in ('perfect','good','novice','masher','idle'):
            k=1 if who=='idle' else rounds
            if id=='catch':res[who]=[js('([w,s])=>('+CATCH+')(w,s)',[who,s]) for s in range(1,k+1)]
            elif id.startswith('cafe'):res[who]=[js('([i,w,s])=>('+CAFE+')(i,w,s)',[int(id[-1]),who,s]) for s in range(1,min(k,3)+1)]
            else:
                name,_,still=id.partition(':');res[who]=[js('([i,w,s,m])=>('+STUDY+')(i,w,s,m)',[name,who,s,not still]) for s in range(1,k+1)]
        tally(id,res,rounds);yield id,res

STUDIES=['jos','rock','rock:still','carrie','amphi','ladd','ladd:still','magic']
def fair(name,res):
    """The rules every game keeps, whatever the deal of the cards: who may win what."""
    place=lambda r:r['medal'] if r['medal']>=0 else 3
    mean=lambda who:sum(map(place,res[who]))/len(res[who])
    for who in ('masher','idle'):assert all(r['medal']<0 for r in res[who]),(name,who,res[who])
    assert mean('perfect')<=.7 and all(place(r)<2 for r in res['perfect']),(name,'nearly perfect play is worth gold',res['perfect'])
    assert mean('perfect')<=mean('good')<=mean('novice'),(name,'better play, better medals',mean('perfect'),mean('good'),mean('novice'))
    assert mean('good')<=1.7,(name,'good play is worth about silver',res['good'])
    # A first-timer gets somewhere within three tries, and never has gold by luck.
    assert any(r['medal']>=0 or r['panel']=='won' for r in res['novice']),(name,'a novice can finish',res['novice'])

def run(page,errors):
    js=page.evaluate
    for i,res in events(page,errors,rounds=3):
        fair(NAMES[i] if i>=0 else 'WaterFire',res)
        # Standing still or hitting everything doesn't finish an event either. The boat reaches the bridge, without a medal.
        if i>=0:assert all(r['panel']!='won' for r in res['masher']+res['idle']),(i,res['masher'],res['idle'])
    for id,res in others(page,STUDIES,3):
        fair(id,res)
        if id!='magic':assert all(r['panel']!='credit' for r in res['masher']+res['idle']),(id,res['masher'],res['idle'])
    for id,res in others(page,['catch'],5):
        assert all(r['medal']<0 for r in res['masher']+res['idle']) and all(r['medal']==0 for r in res['perfect']),res
        assert sorted(r['v'] for r in res['good'])[2]>sorted(r['v'] for r in res['novice'])[2],res
    # The cafe's orders keep the pace of a jog or a careful ride: any steady player has a medal, and nobody who dawdles.
    for id,res in others(page,['cafe0','cafe1'],1):
        assert res['perfect'][0]['medal']==0 and res['good'][0]['medal'] in (0,1) and res['novice'][0]['medal'] in (1,2),(id,res)
        assert all(r['medal']<0 for r in res['masher']+res['idle']),(id,res)
    lost(page);saves(js)
    assert not errors,errors
    print('Every game keeps idle and mashing players from its medals, and rewards better play')

def lost(page):
    """A failed event says why, and can be tried again or left, back at the spot it was started from."""
    js=page.evaluate
    js("sim.teleport(4.6,0,Math.PI/2);sim.prefs.stamps=[];sim.beginEvent(3);sim.step(30)")
    assert js("sim.state.panel")=='lost' and page.inner_text('#tip') and js("document.activeElement.id")=='retry'
    page.wait_for_timeout(600);page.keyboard.press('Enter')
    assert js("sim.state.activity?.i===3&&!sim.state.panel&&sim.state.activity.score===0")
    js("sim.step(30)");page.wait_for_timeout(600);page.keyboard.press('Escape')
    assert js("!sim.state.activity&&!sim.state.panel&&!sim.prefs.stamps.length&&Math.abs(sim.player.x-4.6)<1e-6")

def saves(js):
    """Progress from before the harder rules stays: stamps, honors, clothes and the old results, beside the new ones."""
    r=js("""()=>{
      const run=Object.fromEntries(sim.runs.map(r=>['run-'+r.id,20])),old={stamps:[0,1,2,3,4,5],cap:true,drops:[0,1,2],courses:['jos','rock'],courseBadge:true,outfit:3,honors:['laude'],
        best:{convocation:6,organ:0,snow:5,concert:8,dance:15,commencement:11,...run}};
      const p=sim.sanitize(JSON.parse(JSON.stringify(old)),sim.known),same=Object.keys(old.best).every(k=>p.best[k]===old.best[k]);
      Object.assign(sim.prefs,p);const have=id=>sim.honors.find(h=>h.id===id);
      const out={same,stamps:p.stamps.length,cap:p.cap,outfit:p.outfit,badge:p.courseBadge,runs:sim.runs.every(sim.runDone),
        fresh:sim.records.every((r,i)=>sim.medal(i)===-1),unlocked:['laude','late','runner','record'].map(id=>{const h=have(id);return h?!!(h.done||h.test||h.got||Object.values(h).find(v=>typeof v==='function'))():id})};
      sim.resetProgress();return out}""")
    assert r['same'] and r['stamps']==6 and r['cap'] and r['outfit']==3 and r['badge'] and r['runs'] and r['fresh'] and r['unlocked']==[True]*4,r

if __name__=='__main__':
    args=sys.argv[1:];named=[a for a in args if not a.lstrip('-').isdigit()];which=[int(a) for a in args if a not in named] if args else (0,1,2,3,4,5,-3)
    if not args:named=['jos','rock','rock:still','carrie','amphi','ladd','ladd:still','magic','catch','cafe0','cafe1','cafe2']
    with sync_playwright() as p:
        b=browser(p);page,errors=test_page(b)
        for i,res in events(page,errors,which):
            for who in res:print('      ',who,[(r['panel'],r['at'],r['t'],r['bumps'],r['mid']) for r in res[who]][:7])
        for id,res in others(page,named):
            for who in res:print('      ',who,[(r['panel'],r['t']) for r in res[who]][:7])
        print(errors);b.close()
