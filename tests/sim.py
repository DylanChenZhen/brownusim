"""Playwright fixtures for deterministic input and visual tests of the portable build."""
from preview import root, browser, GREEN
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
import hashlib
import os
import re
import sys
import tempfile

sys.path.insert(0,str(root))  # For package_site.py, when a test runs by itself.
from package_site import HEAD

def test_page(b,width=1024,height=690,csp=False,init=None,loop=False,site=None,title=False):
    # title=True stays on the title page. Everything else starts on the Main Green.
    # site is an address to serve the page from, with the tags that package_site.py adds.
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
    window.sim={stairsApart,prospectPark,powerDeck,covers,parkLot,drawings,artSheet,fieldPlan,quarterDrives,quarterPlots,quarterHouse,closedShops,studyId,josOpen,get josMeal(){return josMeal},get birbField(){return birbField},gapTo,streetsNear,roads,tendChairs,HIP,seatFree,shapeOf,furnitureMat,furniture,loose,furnish,seatNear,useSeat,standUp,strikeChairs,tendFurniture,seatAt,sitOn,shove,onWay,hallPlans,hallLooks,hallSolids,guessedLooks,describedLooks,surveyedHalls,skylineLooks,skyWalls,web,webTop,webFloor,webObstruction,webDisplay,findHook,findPull,findPerch,letGo,webTrick,webTopSpeed,lamps,hintMode,indicateHook,insidePolygon,webHurry,interiors,leafGap,myState,touching,cityParts,wallsIn,entersWall,setMode,showSpeed,meetTraffic,rockCar,crowd,people,walkers,traffic,moveTraffic,fleet,boxesTouch,roads,walks,riders:crowd.riders,puffs,reward,leaveRole,openGround,floorAt,hop,moveCrowd,throwBruno,startFall,stepFall,tumble,bubbles,animatePlayer,elevation,riverLevel,inRiver,decks,forest,sites,chunks,treeKinds,wallsAt,campusData,get riverWorld(){return riverWorld},blob,trailArrows,students,walkStudents,get catchGame(){return catchGame},graduationCap,journalPanel,save,patch3D,startAudio,party,syncPeers,cleanPeers,peerMotion,world,speedCap,get known(){return known},sun,sanitize,visibilityCache,roundRect,resetProgress,pollPad,findWay,updateRouteGuide,nav,state,player,prefs,events,locations,bears,renderer,camera,campus,scenery,avatar,keys,paths,barriers,rides,records,oldRecords,feats,rank,summa,marches,answer,applause,tightness,stoke,steer,waterScore,snowHeart:heart,timerText,applyWeather,openMap,travel,teleport,beginEvent,endActivity,walk,updateActivity,updateLocation,isBlocked,blockedFor,groundHeight,doors,speedKick,bruno,pose,medal,nextGoal,followGoal,updateGoal,inputKind,frame,drawMini,organKey,interact,beat,snowTick,throwBall,closePanel,updateCamera,resolveLanding,settingsPanel,soundFace,worldLabel,adaptive,adaptQuality,qualityChanged,pacing,paced,frameStep,warmup,warmShaders,get seed(){return seed},resetFrameErrors(){frameErrors=goodFrames=0},get audio(){return {ctx:soundContext,master,ambience}},render(){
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
    Object.assign(sim,{wayLength,buildNet,areaAt,namesAt,allFinds,atlas,bears,directory,services,calledShort,spotTarget,houseLines});
    // The fence round the front campus and its gates.
    Object.assign(sim,{railWalls,fenceLines,gateNames,gateWings,gateOpen,standCap});
    // Ways through buildings.
    Object.assign(sim,{passages,ceilingOver,hopUp:jump,atlasPaint:paintCity});
    // The pen that outlines the world, the print on it, and the drawn sky.
    Object.assign(sim,{porches,terraces,stairs,stairParts,stairRamp,stairAlong,tickClock,stadiumFloor,stadiumEdge,kickBall,speedLines,impact,motionMarks,printLook,onTwos,inkPass,inked,skyTones,clouds,rainbow,aurora,cardLook});
    // Grant Recital Hall.
    Object.assign(sim,{recitalPieces,readPiece,recitalSeat});
    // The sports fields.
    Object.defineProperty(sim,'kickabout',{get:()=>kickabout});Object.assign(sim,{soccerField,axes,fieldTurfs:{soccer:soccerTurf,football:footballTurf,hockey:hockeyTurf,baseball:baseballTurf,softball:softballTurf,tennis:tennisGround}});
    // Statues, sculptures and memorials outdoors.
    Object.assign(sim,{artworks,onWay,trees});
    // Kerbs, stairs, planting and trees.
    Object.assign(sim,{beds,infill,treeShape,crownForms,pathLength,alongLine,wayGap,snowCover,shelterSpot,cameraAwnings,streetBoards});
    // The leaderboards.
    Object.assign(sim,{scoreboard,boardTable,boardStart,boardDone,boardPanel,boardsPanel,boardOpen,betterScore,mergeTops,myBest,playFor,finishRun,runReach,finishStudy,courses,won});
    // Campus runs, birbs, bus rides, the dressing room, honors and first person.
    Object.defineProperty(sim,'lab',{get:()=>lab});
    Object.assign(sim,{labStep,mindReader,hot,tickOrder,freshOrder,roughly,orders,relayRec,handoff,fieldwork,courseFor,gradeOf,studyBest,summit,runs,runDone,runKey,oldRuns,runKeys,runRec,runLast:()=>runs.last,runGates,runLength,runBest,runMedal,beginRun,runTick,quitRun,runsPanel,runBrief,runHoops,birbs,birbLooks,birbsPanel,tickBirbs,birbsNear,busNear,tickBus,boardBus,askOff,leaveBus,liveries,honors,honorSeen,tickHonors,awardHonors,recordPanel,wardrobePanel,wearsNow,setWear,setLook,readLook,writeLook,packLook,unpackLook,cleanBear,cleanCloset,keepLook,wearCloset,randomLook,lookFields,wears,clothColors,peerLook,Rig,Folk,Cast,Person,studentLook,dressPerson,giveFolk,folkPool,poseBear,seniorPortrait,treasures,act,toggleEyes,throughEyes,zoomTo,groundFor});
    // The title page.
    Object.assign(sim,{openTitle,leaveTitle,endTitle,wearLook});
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
    if site:
        page.route(site+'/',lambda r:r.fulfill(status=200,content_type='text/html; charset=utf-8',body=raw.replace('<head>',HEAD,1)))
        page.goto(site+'/'+('' if title else GREEN))
        page.wait_for_function('()=>window.sim&&document.getElementById("loading").hidden',timeout=20000)
        page.evaluate('()=>{sim.prefs.clock=false}')  # Checks choose their own time of day.
        return page, errors
    with tempfile.NamedTemporaryFile(suffix='.html',mode='w',encoding='utf-8',delete=False) as f:
        f.write(raw)
    try:
        page.goto(Path(f.name).as_uri()+('' if title else GREEN))
        # The bundle runs after the loading screen's first paint.
        page.wait_for_function('()=>window.sim&&document.getElementById("loading").hidden',timeout=20000)
        page.evaluate('()=>{sim.prefs.clock=false}')  # Checks choose their own time of day.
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
