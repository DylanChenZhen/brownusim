"""Playwright fixtures for deterministic input and visual tests of the portable build."""
from preview import root, browser
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
import hashlib
import os
import re
import tempfile

def test_page(b,width=1024,height=690,csp=False,init=None,loop=False):
    errors=[]
    page=b.new_page(viewport=dict(width=width,height=height))
    if init:page.add_init_script(init)
    page.on('pageerror',lambda err:errors.append(str(err)+' '+err.stack[:500]))
    def console(msg):
        if msg.type in ('error','log'):print(msg.type,msg.text[:250])
        # The game loop survives exceptions and only logs them; count them as failures.
        if msg.type=='error' and msg.text.startswith('Frame error'):errors.append(msg.text[:500])
    page.on('console',console)
    injection="""
    window.sim={hallPlans,hallLooks,hallSolids,guessedLooks,surveyedHalls,skylineLooks,skyWalls,web,webTop,webFloor,webObstruction,webDisplay,findHook,interiors,leafGap,myState,touching,cityParts,wallsIn,entersWall,setMode,showSpeed,meetTraffic,rockCar,crowd,people,walkers,traffic,moveTraffic,fleet,boxesTouch,roads,walks,riders:crowd.riders,puffs,reward,leaveRole,openGround,floorAt,hop,moveCrowd,throwBruno,startFall,stepFall,tumble,bubbles,animatePlayer,elevation,riverLevel,inRiver,decks,forest,sites,chunks,treeKinds,wallsAt,campusData,get riverWorld(){return riverWorld},blob,trailArrows,students,walkStudents,get catchGame(){return catchGame},graduationCap,journalPanel,save,patch3D,startAudio,party,syncPeers,cleanPeers,peerMotion,world,speedCap,get known(){return known},sun,sanitize,visibilityCache,roundRect,resetProgress,pollPad,findWay,updateRouteGuide,nav,state,player,prefs,events,locations,bears,renderer,camera,campus,scenery,avatar,keys,paths,barriers,rides,phrases,applyWeather,openMap,travel,teleport,beginEvent,endActivity,walk,updateActivity,updateLocation,isBlocked,blockedFor,groundHeight,doors,speedKick,bruno,pose,medal,nextGoal,followGoal,updateGoal,inputKind,frame,drawMini,organKey,interact,beat,snowTick,throwBall,closePanel,updateCamera,resolveLanding,settingsPanel,soundFace,worldLabel,adaptive,adaptQuality,qualityChanged,pacing,paced,frameStep,warmup,warmShaders,get seed(){return seed},resetFrameErrors(){frameErrors=goodFrames=0},get audio(){return {ctx:soundContext,master,ambience}},render(){
      previous=0;mapTime=-1;frame(performance.now())
    },update(){
      // A frame's game logic without drawing it, for checks that don't look at the picture.
      const draw=renderer.render;renderer.render=()=>{};
      try{this.render()}finally{renderer.render=draw}
    },step(seconds){
      for(let rem=seconds;rem>0&&!state.panel;rem-=1/60){
        const dt=Math.min(rem,1/60);state.time+=dt;if(!state.locked)walk(dt);
        if(state.activity)updateActivity(dt)
      }
      updateLocation();updateCamera();camera.updateMatrixWorld();
    }};
    // The map and its walking network.
    Object.assign(sim,{wayLength,buildNet,areaAt,namesAt,allFinds,atlas,bears});
    // Campus runs, cracked pots, bus rides, the dressing room, honors and first person.
    Object.assign(sim,{summit,runs,runGates,runLength,runBest,runMedal,beginRun,runTick,quitRun,runsPanel,runBrief,runHoops,pots,potField,potsPanel,tickPots,potsNear,busNear,tickBus,boardBus,askOff,leaveBus,liveries,honors,honorSeen,tickHonors,awardHonors,recordPanel,wardrobePanel,worn,setWear,toggleEyes,throughEyes,zoomTo,groundFor});
    // Pin Auto quality: SwiftShader's slow frames would otherwise lower the resolution and drop shadows.
    adaptive.off=true;
    // Keep passers-by and tumbles out of tests that steer Bruno; tests/crowd.py turns them on.
    crowd.off=true;
    // Draw every frame a test asks for: frame pacing would skip some. Leave shaders to compile when first needed.
    pacing.off=true;warmup.off=true;
    """
    # Avoid injecting instrumentation into the deliverable.
    raw=(root/'index.html').read_text(encoding='utf-8')
    # Tests draw frames themselves, unless loop=True keeps the game's own loop running.
    if not loop:raw=raw.replace('requestAnimationFrame(frame);','')
    raw=raw.replace('start();\n\n})();',injection+'start();sim.render();\n})();')
    if 'window.sim=' not in raw:
        raw=raw.replace('\nstart();\n',injection+'start();sim.render();\n')
    # The instrumented script no longer matches the build's hash. Drop the policy, or with csp=True sign the
    # same policy for the new script, so a test can check that nothing else breaks it.
    if csp:
        script=re.search(r'<script>(.*)</script>',raw,re.S).group(1)
        sha=base64.b64encode(hashlib.sha256(script.encode('utf-8')).digest()).decode()
        raw,n=re.subn(r"script-src 'sha256-[^']*'","script-src 'sha256-%s'"%sha,raw,count=1)
        assert n==1,'index.html has no Content-Security-Policy'
    else:
        raw=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?','',raw,count=1)
    with tempfile.NamedTemporaryFile(suffix='.html',mode='w',encoding='utf-8',delete=False) as f:
        f.write(raw)
    try:
        page.goto(Path(f.name).as_uri())
        # The bundle runs after the loading screen's first paint.
        page.wait_for_function('()=>window.sim&&document.getElementById("loading").hidden',timeout=20000)
    finally:
        os.unlink(f.name)
    print(errors)
    return page, errors

if __name__=='__main__':
    import sys
    out=Path(tempfile.mkdtemp(prefix='brown-test-'))
    print(out)
    with sync_playwright() as p:
        b=browser(p)
        page,errors=test_page(b)
        for i,cmd in enumerate(sys.argv[1:]):
            print(i,cmd)
            print(page.evaluate('()=>{const {state,player,step}=sim;'+cmd+'}'))
            page.evaluate('sim.render()')
            page.screenshot(path=str(out/(str(i)+'.png')))
        b.close()
        assert not errors,errors
