"""Campus runs: every course can be finished, medals and best times are kept, and the panels work on a phone."""
from sim import test_page, browser, sync_playwright

# A player who holds the keys and heads for the next gate, round buildings on the ground. `lag` is the time between looks,
# `aim` the steering error in radians, `stars` the chance of going for one and `pace` how much of the way to sprint.
BOT="""(i,{limit=260,lag=0,aim=0,stars=1,pace:zeal=1,seed=1,skill=0}={})=>{
  const rand=()=>(seed=(seed*48271+7)%2147483647)/2147483647,gauss=()=>Math.sqrt(-2*Math.log(rand()+1e-9))*Math.cos(6.2832*rand());Math.random=rand;let see=0,err=0,tired=false;
  const {state,player}=sim,key=(k,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:k,key:k,bubbles:true})),held={};
  const hold=(k,on)=>{if(!!held[k]!==!!on){held[k]=on;key(k,on)}};
  sim.beginRun(i);const r=sim.runs[i],log=[];let way=null,at=-1,last=0,stuck=0,jam=0,jx=0,jz=0,still=0,sx=0,sz=0,dodge=0,side=1;const swing={};
  while(state.run&&state.run.t<limit){
    const q=state.run,o=q.gates[q.n],star=q.stars.find(s=>s.leg===q.n&&!s.got&&!s.passed&&(s.want??=rand()<stars));
    if(q.wait>0){sim.runTick(1/60);continue}
    // Go for the star on this leg until it is behind.
    let g=star||o;if(star&&Math.hypot(player.x-o.x,player.z-o.z)<Math.hypot(star.x-o.x,star.z-o.z)-1)star.passed=true;
    // Lead a ring that moves.
    if(g===o&&(r.sway||r.bob)&&!o.land){const e=Math.min(1.2,Math.hypot(player.x-o.x,player.z-o.z)/39)+lag*.5,s=Math.sin((q.t+e)*6.2832/5.6+q.n*1.9);g={...o,x:r.sway?o.x0+Math.cos(o.a)*r.sway*s:o.x,z:r.sway?o.z0-Math.sin(o.a)*r.sway*s:o.z,y:r.bob?o.y0+r.bob*s:o.y}}
    if(q.t>=see){see=q.t+lag;err=gauss()*aim}
    let to=g;const mark=q.n+(star?.5:0),lazy=q.n%5>=5*zeal,legs=!r.legs||(tired=q.legs<(tired?.62:.08),!tired);
    if(!r.air){
      if(at!==mark){at=mark;way=sim.findWay(player,g,[.78,.87,1.28][r.mode]);log.length<60&&log.push(+q.t.toFixed(1));
        // Twice in the way of the same car, which waits for the cart: pull out and pass it, on one side or the other.
        if(jam>1&&stuck<0){const s=jam%2?-3.6:3.6,a=state.yaw,p={x:player.x-Math.sin(a)*9+Math.cos(a)*s,z:player.z-Math.cos(a)*9-Math.sin(a)*s};if(!sim.isBlocked(p.x,p.z,1.1))way.unshift(p)}}
      while(way.length>1&&Math.hypot(way[0].x-player.x,way[0].z-player.z)<[1.6,2,3.4][r.mode])way.shift();
      to=way[0]??g;if(star&&Math.hypot(g.x-player.x,g.z-player.z)<14)to=g;
    }else if(at!==mark){at=mark;log.push(+q.t.toFixed(1))}
    const want=Math.atan2(player.x-to.x,player.z-to.z)+err,d=Math.hypot(player.x-to.x,player.z-to.z),off=Math.atan2(Math.sin(want-state.yaw),Math.cos(want-state.yaw));
    const wheels=r.mode===1||r.mode===2;
    if(wheels){
      // Brake for the bend ahead, and back out of a wall.
      const next=way[1],bend=next?Math.abs(Math.atan2(Math.sin(Math.atan2(to.x-next.x,to.z-next.z)-want),Math.cos(Math.atan2(to.x-next.x,to.z-next.z)-want))):0;
      const pace=Math.abs(off)>.5?(r.mode===1?4:6):bend>.4?(r.mode===1?5:6)+d*.6:r.stop&&o.stop&&!star?Math.max(1.6,Math.hypot(player.x-o.x,player.z-o.z)*1.5-2):40,fast=player.forward>pace;
      if(stuck>=0)stuck=Math.abs(player.forward)<.6&&state.run.t>1?stuck+1:0;if(stuck>25){stuck=-50;at=-1;jam=Math.hypot(player.x-jx,player.z-jz)<8?jam+1:1;jx=player.x;jz=player.z}
      const back=stuck<0;if(back)stuck++;
      hold('KeyA',!back&&off>.07);hold('KeyD',!back&&off<-.07);hold('KeyW',!fast&&!back);hold('KeyS',back||fast&&player.forward>pace+(pace<4?.4:3));hold('ShiftLeft',!back&&!fast&&Math.abs(off)<.3&&d>12&&legs&&!lazy)
    }
    else{
      // On foot too: held up by a corner or a tree for half a second, step aside, to the other side the next time, and look for the way again.
      if(!r.air){still=Math.hypot(player.x-sx,player.z-sz)<.01&&!dodge?still+1:0;sx=player.x;sz=player.z;if(still>30){still=0;dodge=45;side=-side}if(dodge&&!--dodge)at=-1}
      state.yaw+=dodge?side*(dodge>21?.09:0):Math.max(-.09,Math.min(.09,off));hold('KeyW',true);hold('ShiftLeft',!lazy)
    }
    if(r.mode===3){const up=g.y-player.y-sim.elevation(player.x,player.z)-1.1;hold('Space',up>1.5);hold('KeyQ',up<-1.5)}
    if(r.mode===4){
      // Hold the web, or with some skill let go in the upswing: early for speed, late to reach a ring above. Zip when that
      // is quick, brake when a gate was missed, and dive on to one far below.
      const up=g.y-player.y-sim.elevation(player.x,player.z)-1.1,w=sim.web,missed=Math.abs(off)>1.3&&d<26;hold('KeyW',!missed);hold('KeyS',missed);
      const go=w.line&&!w.line.slack&&w.line.path>(up>6?.6:.4)&&skill>0;if(go&&(swing.go??=q.t+(1-skill)*.25)<=q.t){swing.off=q.t;swing.go=null}
      const rest=q.t-(swing.off??-9)<.3||skill>0&&!player.ground&&!w.line&&!w.wall&&player.vY>2&&q.t-(swing.off??-9)<1.2;
      hold('Space',!rest&&(up>-3||!w.wall&&d>22));hold('KeyQ',up<-14&&d<16||skill>.7&&!w.line&&up<-6&&player.vY<0);
      hold('ShiftLeft',skill>.5&&!w.line&&d>30&&Math.abs(off)<.2&&player.speed<34&&q.t%1<.1);
      if(g.land&&d<9&&up<0)for(const k of ['Space','KeyW','ShiftLeft'])hold(k,false);
    }
    sim.step(1/60);sim.runTick(1/60);
  }
  for(const k in held)if(held[k])key(k,false);
  const left=state.run;
  const won=state.panel==='runWon',time=won?sim.runLast():undefined;
  return {id:r.id,done:won,time,medal:won?sim.runMedal(r,time):-1,top:won&&time<=r.top,gates:r.gates.length,at:left?.n,log,x:player.x,z:player.z,y:player.y,left:left?.left,parts:document.getElementById('runParts')?.textContent};
}"""

def run(page,errors):
    js=page.evaluate
    # Seven runs, one at least for every way of getting around, in a list that says so.
    page.keyboard.press("KeyE");page.click('#campusRuns')
    assert page.locator('[data-run]').count()==7 and js("new Set(sim.runs.map(r=>r.mode)).size")==5
    page.click('[data-run="0"]')
    assert 'Hold Shift to run' in page.inner_text('#howTo') and page.inner_text('.cuts').count('Gold')==1
    page.click('#beginRun')
    # The countdown holds Bruno, then the clock starts. The number keys can't change the way he travels.
    held=js("""()=>{const {state,player}=sim,x=player.x;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));for(let i=0;i<60;i++){sim.runTick(1/60)}
        const locked=state.locked,wait=state.run.wait;for(let i=0;i<150;i++)sim.runTick(1/60);
        dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));dispatchEvent(new KeyboardEvent('keydown',{code:'Digit2'}));
        return [locked,wait>1,!state.locked,state.run.t>.3,player.x===x,state.mode===0,getComputedStyle(document.getElementById('runBar')).display]}""")
    print('Countdown',held);assert held==[True]*6+['flex'],held
    # Escape leaves it. So do a jump across the map and an event.
    page.keyboard.press('Escape')
    assert js("!sim.state.run&&document.getElementById('marker').hidden&&!sim.runHoops[0].visible")
    assert js("()=>{sim.beginRun(1);sim.teleport(0,0,0);const a=!sim.state.run&&!sim.state.locked;sim.beginRun(1);sim.beginEvent(0);const b=!sim.state.run;sim.endActivity();return a&&b}")
    # Waypoints set during a run wait until it is over.
    assert js("()=>{sim.beginRun(1);sim.state.target={...sim.locations[3]};sim.updateLocation();sim.runTick(3);const a=!!document.getElementById('leaveRun');sim.quitRun();sim.updateLocation();const b=!!document.getElementById('stopNav');sim.state.target=null;sim.updateLocation();return a&&b}")
    # Every gate stands in the open, and a steady player finishes each run with a medal.
    walls=js("""()=>sim.runs.flatMap(r=>sim.runGates(r).filter(g=>r.air?!g.land&&sim.webObstruction(g.x,g.z,g.y-1):sim.isBlocked(g.x,g.z,.5,0)).map(g=>[r.id,g.x,g.z]))""")
    assert not walls,walls
    for i in range(7):
        r=js('i=>('+BOT+')(i,{seed:3})',i);print('%-9s %5.1f s, medal %d, %d gates'%(r['id'],r['time'] or -1,r['medal'],r['gates']))
        assert r['done'] and r['medal'] in (0,1,2),r
        assert page.locator('#runAgain').is_visible() and ' medal' in page.inner_text('#medal')
        js('sim.closePanel()')
    # The best time is kept, a slower one doesn't replace it, and it survives in the save.
    best=js("""()=>{const b=sim.prefs.best['run2-stars'];sim.beginRun(6);const q=sim.state.run;q.wait=.01;sim.runTick(.02);q.n=q.gates.length-1;q.t=b+20;sim.runTick(.001);const g=q.gates[q.n];Object.assign(sim.player,{x:g.x,z:g.z,y:g.y-sim.elevation(g.x,g.z)-1});sim.runTick(.01);
        const text=document.getElementById('best').textContent;sim.closePanel();return [b===sim.prefs.best['run2-stars'],text,sim.sanitize(JSON.parse(localStorage.getItem('brunos-brown-v1'))).best['run2-stars']===b]}""")
    print('Best',best);assert best[0] and best[1].startswith('Personal best') and best[2]
    # Runs show on the map where they start.
    page.keyboard.press("KeyM");page.click('[data-filter="runs"]');page.wait_for_timeout(100)
    print('Map',page.inner_text('#overlay')[:200].replace('\n',' | '));js('sim.closePanel()')
    assert not errors,errors
    print('Campus runs passed')

def phone(b):
    page,errors=test_page(b,390,844,csp=True)
    for w,h in [(390,844),(844,390),(320,568)]:
        page.set_viewport_size(dict(width=w,height=h));page.wait_for_timeout(100)
        page.evaluate("sim.runsPanel()");page.evaluate("sim.runBrief(1)");page.click('#beginRun')
        page.evaluate("()=>{sim.runTick(3);sim.runTick(.5);sim.state.run.t=117.4;sim.render()}")
        out=page.evaluate("""()=>{const r=id=>document.getElementById(id).getBoundingClientRect(),a=r('runBar'),q=r('leaveRun');
            // Nothing else may lie on the bar.
            const top=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);
            const hit=['location','weather','settings','sound'].map(id=>document.getElementById(id)).filter(Boolean).filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.left<a.right&&b.right>a.left&&b.top<a.bottom&&b.bottom>a.top}).map(e=>e.id);
            return {left:a.left,right:innerWidth-a.right,top:a.top,hit,close:!!top.closest('#leaveRun'),w:q.width}}""")
        print(w,h,out);assert out['left']>=0 and out['right']>=0 and not out['hit'] and out['close'] and out['w']>=32,out
        page.click('#leaveRun');assert page.evaluate('!sim.state.run');assert not errors,errors

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p);run(*test_page(b,csp=True));b.close();b=browser(p);phone(b);b.close()
