"""Frame pacing (refreshes per drawn frame, idle and wake rules with synthetic callback times, the live loop) and
the idle-time shader warm-up."""
from preview import browser, sync_playwright
from sim import test_page

def run(page,errors):
    steps=page.evaluate("""()=>{const f=sim.frameStep;return {
      normal:[60,75,90,100,120,144,165,240].map(hz=>f(hz,60)),
      idle:[60,90,120,144,165].map(hz=>f(hz,30)),
      event:[60,120,144,165,240].map(hz=>f(hz,60,true)),
      high:[60,120,144,165].map(hz=>f(hz,Infinity))}}""")
    print('Refreshes per frame',steps)
    assert steps=={'normal':[1,1,1,1,2,2,3,4],'idle':[2,3,4,5,5],'event':[1,2,2,2,4],'high':[1,1,1,1]},steps
    r=page.evaluate("""()=>{
      const {pacing:p,paced,state,prefs,camera,adaptive}=sim,out={};
      let t=1e4;
      const busy=()=>{p.input=t};
      // Display callbacks at hz for some seconds, each optionally late by each(i) ms: drawn frames per second
      // and the numbers of the callbacks that drew.
      const feed=(hz,seconds,each)=>{const drawn=[],n=Math.round(seconds*hz);
        for(let i=0;i<n;i++){t+=1000/hz+(each?.(i)??0);if(paced(t))drawn.push(i)}return {fps:drawn.length/seconds,drawn}};
      // Fresh pacing after a second of input at hz, so the refresh estimate has settled.
      const settle=hz=>{Object.assign(p,{off:false,n:0,prev:0,last:0,input:t,still:0,idle:false,refresh:1000/60});p.gaps.fill(1000/60);feed(hz,1,busy)};
      settle(120);out.active120=feed(120,2,busy).fps;out.refresh120=+p.refresh.toFixed(2);
      // No input and a still camera: idle three seconds later, at 30 fps.
      feed(120,2.9);out.stillActive=!p.idle;feed(120,.3);out.idle120=feed(120,3).fps;out.idle=p.idle;
      // Input draws on the very next refresh, then frames go back to 60.
      while(!paced(t+=1000/120));
      p.input=t+1;out.woke=paced(t+=1000/120);out.wokeIdle=p.idle;out.after=feed(120,2,busy).fps;
      // A moving camera keeps the view active without input.
      out.moving=feed(120,5,()=>{camera.position.x+=.01}).fps;out.movingIdle=p.idle;camera.position.x-=.01*600;
      feed(120,4);out.settled=p.idle;
      // Events and mini-games are never idle, and never under 60 fps.
      state.activity={};settle(165);out.event165=feed(165,5).fps;out.eventIdle=p.idle;state.activity=null;
      // 144 Hz: 72 fps, 28.8 when idle; 60 Hz: every refresh, 30 when idle.
      settle(144);out.active144=feed(144,2,busy).fps;feed(144,3.2);out.idle144=feed(144,5).fps;
      settle(60);out.active60=feed(60,2,busy).fps;feed(60,3.2);out.idle60=feed(60,4).fps;
      // High draws every refresh, but still idles.
      prefs.quality='High';settle(120);out.high120=feed(120,2,busy).fps;feed(120,3.2);out.highIdle=feed(120,3).fps;
      // While Auto has lowered the resolution it draws every refresh, so quick frames can raise it again.
      prefs.quality='Auto';adaptive.scale=.85;settle(120);out.lowered120=feed(120,2,busy).fps;adaptive.scale=1;
      // A millisecond of callback jitter doesn't change the rhythm: every second callback, never a skipped beat.
      settle(120);const jitter=feed(120,2,i=>(busy(),i%3-1)).drawn;
      out.even=jitter.slice(1).every((d,i)=>d-jitter[i]===2);
      // Every other callback a refresh late: the estimate stays at 120 Hz and each late callback draws at once.
      settle(120);const late=feed(120,2,i=>(busy(),i%2?1000/120:0)).drawn;
      out.lateRefresh=+p.refresh.toFixed(2);out.lateDraws=late.filter(i=>i%2).length;out.onTime=late.filter(i=>i&&i%2===0).length;
      p.off=true;return out;
    }""")
    print('Pacing',r)
    assert r['active120']==60 and r['refresh120']==8.33,r
    assert r['stillActive'] and r['idle120']==30 and r['idle'],r
    assert r['woke'] and not r['wokeIdle'] and abs(r['after']-60)<1,r
    assert r['moving']==60 and not r['movingIdle'] and r['settled'],r
    assert abs(r['event165']-82.5)<.5 and not r['eventIdle'],r
    assert r['active144']==72 and abs(r['idle144']-28.8)<.5,r
    assert r['active60']==60 and r['idle60']==30,r
    assert r['high120']==120 and r['highIdle']==30 and r['lowered120']==120,r
    assert r['even'] and r['lateRefresh']==8.33 and r['lateDraws']==120 and r['onTime']==0,r
    # Auto quality doesn't read an idle view's slow frames as a slow device.
    a=page.evaluate("""()=>{
      const {adaptive:a,adaptQuality,qualityChanged,renderer,prefs,pacing}=sim;
      prefs.quality='Auto';a.off=false;qualityChanged();const base=renderer.getPixelRatio();
      pacing.idle=true;for(let i=0;i<300;i++)adaptQuality(.034);const idle=renderer.getPixelRatio();
      pacing.idle=false;for(let i=0;i<300;i++)adaptQuality(.034);const busy=renderer.getPixelRatio();
      a.off=true;qualityChanged();return [base,idle,busy]}""")
    print('Auto quality while idle',a)
    assert a[0]==a[1]>a[2],a
    assert not errors,errors
    print('Frame pacing passed')

def settle(page,errors):
    # Each graphics setting is lighter than the one above it; Medium keeps the ink's shadows, and is kept when saved.
    q=page.evaluate("""()=>{const {prefs,qualityChanged,renderer}=sim,out={};
      for(const k of ['High','Medium','Low']){prefs.quality=k;qualityChanged();sim.render();sim.render();out[k]=[renderer.getPixelRatio(),renderer.info.render.triangles,renderer.shadowMap.enabled]}
      out.kept=sim.sanitize({quality:'Medium'}).quality;prefs.quality='Auto';qualityChanged();return out}""")
    print('Graphics settings',q)
    assert q['High'][0]>=q['Medium'][0]>q['Low'][0] and q['High'][1]>q['Medium'][1]>q['Low'][1],q
    assert q['High'][2] and q['Medium'][2] and not q['Low'][2] and q['kept']=='Medium',q
    # Auto quality on a device that crawls: straight to a low resolution, then no shadows, then less far detail, in a
    # few seconds. A lone hitch changes nothing, and at 60 Hz, where no frame is under 14 ms, a brief slowdown isn't
    # forever: the resolution rises again, less eagerly each time the frames can't keep up.
    r=page.evaluate("""()=>{
      const {adaptive:a,adaptQuality,qualityChanged,renderer,prefs,pacing}=sim,out={};let t=0,log=[];
      const run=(ms,seconds)=>{for(let k=seconds*1000/ms;k>0;k--){const was=[a.scale,a.noShadows,a.lean].join();t+=ms/1000;adaptQuality(ms/1000);
        const now=[a.scale,a.noShadows,a.lean].join();if(now!==was)log.push([+t.toFixed(1),+renderer.getPixelRatio().toFixed(2),!a.noShadows,a.lean])}};
      const fresh=()=>{Object.assign(a,{time:0,last:-9,raised:-9,noShadows:false,lean:false,off:false});prefs.quality='Auto';qualityChanged();t=0;log=[]};
      const refresh=pacing.refresh;pacing.refresh=1000/60;pacing.idle=false;
      fresh();run(125,8);out.crawl=log;
      fresh();run(1000/60,1);run(170,.34);run(1000/60,6);out.hitch=log;
      fresh();run(60,1.2);out.dip=log.length;const low=a.scale;run(1000/60,60);out.back=[low,a.scale];
      // A display that can only hold 60 at the lower resolution: tries grow rarer.
      fresh();run(28,2.2);log=[];for(let i=0;i<400;i++)run(a.scale>.86?28:1000/60,1);out.tries=log.filter((l,i)=>i%2===0).map(l=>l[0]);
      Object.assign(a,{off:true,noShadows:false,lean:false});pacing.refresh=refresh;qualityChanged();return out}""")
    print('Auto quality settling',r)
    assert r['crawl'][-1]==[r['crawl'][-1][0],.6,False,True] and r['crawl'][-1][0]<5 and r['crawl'][0][1]<.7,r
    assert not r['hitch'],r
    assert r['dip']==1 and r['back'][0]<.8 and r['back'][1]==1,r
    gaps=[b-a for a,b in zip(r['tries'],r['tries'][1:])]
    assert 3<=len(r['tries'])<=8 and gaps==sorted(gaps),r
    assert not errors,errors
    print('Auto quality settling passed')

def warm(page,errors):
    # The idle-time shader warm-up compiles every room's programs and the shadowless outdoor ones without changing
    # the picture or the random sequence; afterwards rooms and Low quality need no new programs.
    r=page.evaluate("""async()=>{
      const {renderer,warmup,warmShaders,beginEvent,endActivity,prefs,qualityChanged,state}=sim,gl=renderer.getContext();
      const pixels=()=>{sim.render();const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a);let h=0;for(let i=0;i<a.length;i+=7)h=(h*31+a[i])|0;return h};
      // Shadow-map depth programs compile with the shadow pass, not here; they are small and quick.
      const programs=()=>renderer.info.programs.filter(p=>!p.cacheKey.startsWith('depth,')).length;
      const view=pixels(),before=programs(),seed=sim.seed;
      // The warm-up waits while the view is active, and goes ahead once it's idle (nothing draws meanwhile here).
      warmup.off=false;sim.pacing.idle=false;warmShaders();
      await new Promise(f=>setTimeout(f,1500));const waited=warmup.queue.length;
      sim.pacing.idle=true;
      while(warmup.queue.length)await new Promise(f=>setTimeout(f,50));
      const warmed=programs(),same=pixels()===view,seedKept=sim.seed===seed,added={};
      for(const id of ['sayles','faunce','hay','lindemann','salomon','ladd','museum','jos','stadium','recital']){
        beginEvent(-1,null,id);sim.render();added[id]=programs()-warmed;endActivity();sim.render();
      }
      beginEvent(-4);sim.render();added.stadium=programs()-warmed;endActivity();sim.render();
      prefs.quality='Low';qualityChanged();sim.render();added.low=programs()-warmed;
      prefs.quality='Auto';qualityChanged();sim.render();
      warmup.off=true;return {waited,before,warmed,same,seedKept,added};
    }""")
    print('Shader warm-up',r)
    assert r['waited']==12 and r['warmed']>r['before'] and r['same'] and r['seedKept'],r
    assert not any(r['added'].values()),r
    assert not errors,errors
    print('Shader warm-up passed')

def live(b):
    # The game's own loop: idle after three still seconds without input, and a key press wakes it at once.
    page,errors=test_page(b,loop=True)
    page.evaluate('()=>{sim.pacing.off=false;sim.pacing.input=performance.now()}')
    page.wait_for_function('()=>sim.pacing.idle',timeout=15000,polling=100)
    drawn=page.evaluate("""()=>new Promise(done=>{let n=0;const r=sim.renderer.render;sim.renderer.render=function(...a){n++;return r.apply(this,a)};
      setTimeout(()=>{sim.renderer.render=r;done(n)},1000)})""")
    page.keyboard.down('ShiftLeft')
    awake=page.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(!sim.pacing.idle))))')
    page.keyboard.up('ShiftLeft')
    print('Live pacing: frames drawn in an idle second',drawn,'· awake after a key',awake)
    assert drawn>0 and awake,(drawn,awake)
    assert not errors,errors
    print('Live frame pacing passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b))
        finally:b.close()
        b=browser(p)
        try:settle(*test_page(b))
        finally:b.close()
        b=browser(p)
        try:warm(*test_page(b))
        finally:b.close()
        b=browser(p)
        try:live(b)
        finally:b.close()
