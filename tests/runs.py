"""Campus runs: every course can be finished, medals and best times are kept, and the panels work on a phone."""
from sim import test_page, browser, sync_playwright

# A player who holds the keys and heads for the next gate, round buildings on the ground.
BOT="""(i,limit=260)=>{
  const {state,player}=sim,key=(k,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:k,key:k,bubbles:true})),held={};
  const hold=(k,on)=>{if(!!held[k]!==!!on){held[k]=on;key(k,on)}};
  sim.beginRun(i);const r=sim.runs[i],log=[];let way=null,at=-1,last=0,stuck=0;
  while(state.run&&state.run.t<limit){
    const q=state.run,g=q.gates[q.n];let to=g;
    if(!r.air){
      if(at!==q.n){at=q.n;way=sim.findWay(player,g,[.78,.87,1.28][r.mode]);log.length<60&&log.push(+q.t.toFixed(1))}
      while(way.length>1&&Math.hypot(way[0].x-player.x,way[0].z-player.z)<[1.6,2,3.4][r.mode])way.shift();
      to=way[0]??g;
    }else if(at!==q.n){at=q.n;log.push(+q.t.toFixed(1))}
    const want=Math.atan2(player.x-to.x,player.z-to.z),d=Math.hypot(player.x-to.x,player.z-to.z),off=Math.atan2(Math.sin(want-state.yaw),Math.cos(want-state.yaw));
    const wheels=r.mode===1||r.mode===2;
    if(wheels){
      // Brake for the bend ahead, and back out of a wall.
      const next=way[1],bend=next?Math.abs(Math.atan2(Math.sin(Math.atan2(to.x-next.x,to.z-next.z)-want),Math.cos(Math.atan2(to.x-next.x,to.z-next.z)-want))):0;
      const pace=Math.abs(off)>.5?(r.mode===1?4:6):bend>.4?(r.mode===1?5:6)+d*.6:40,fast=player.forward>pace;
      if(stuck>=0)stuck=Math.abs(player.forward)<.6&&state.run.t>1?stuck+1:0;if(stuck>25){stuck=-50;at=-1}
      const back=stuck<0;if(back)stuck++;
      hold('KeyA',!back&&off>.07);hold('KeyD',!back&&off<-.07);hold('KeyW',!fast&&!back);hold('KeyS',back||fast&&player.forward>pace+3);hold('ShiftLeft',!back&&!fast&&Math.abs(off)<.3&&d>12)
    }
    else{state.yaw+=Math.max(-.09,Math.min(.09,off));hold('KeyW',true);hold('ShiftLeft',true)}
    if(r.mode===3){const up=g.y-player.y-sim.elevation(player.x,player.z)-1.1;hold('Space',up>1.5);hold('KeyQ',up<-1.5)}
    if(r.mode===4){
      const up=g.y-player.y-sim.elevation(player.x,player.z)-1.1;
      hold('Space',up>-3||!sim.web.wall&&d>22);hold('KeyQ',up<-14&&d<16);if(g.land&&d<9&&up<0)for(const k of ['Space','KeyW','ShiftLeft'])hold(k,false);
    }
    sim.step(1/60);sim.runTick(1/60);
  }
  for(const k in held)if(held[k])key(k,false);
  const left=state.run;
  return {id:r.id,done:!left,time:sim.runBest(r),medal:sim.runMedal(r),gates:r.gates.length,at:left?.n,log,x:player.x,z:player.z,y:player.y};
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
        r=js('i=>('+BOT+')(i)',i);print('%-9s %5.1f s, medal %d, %d gates'%(r['id'],r['time'] or -1,r['medal'],r['gates']))
        assert r['done'] and r['medal'] in (0,1),r
        assert page.locator('#runAgain').is_visible() and ' medal' in page.inner_text('#medal')
        js('sim.closePanel()')
    # The best time is kept, a slower one doesn't replace it, and it survives in the save.
    best=js("""()=>{const b=sim.prefs.best['run-stars'];sim.beginRun(6);const q=sim.state.run;q.wait=.01;sim.runTick(.02);q.n=q.gates.length-1;q.t=b+20;const g=q.gates[q.n];Object.assign(sim.player,{x:g.x,z:g.z,y:g.y-sim.elevation(g.x,g.z)-1});sim.runTick(.01);
        const text=document.getElementById('best').textContent;sim.closePanel();return [b===sim.prefs.best['run-stars'],text,sim.sanitize(JSON.parse(localStorage.getItem('brunos-brown-v1'))).best['run-stars']===b]}""")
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
