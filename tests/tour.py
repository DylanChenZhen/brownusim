"""Exercise the tour without awarding progress, then join a room and a tradition."""
from sim import test_page, browser, sync_playwright
from preview import load


def run(page, errors):
    js=page.evaluate
    click=lambda s:page.locator(s).click(timeout=5000)
    key=page.keyboard.press
    assert 'Tour Brown' in page.inner_text('#goalGo')
    key('g')
    assert js('sim.state.activity.i')==-2
    key('ArrowRight')
    assert 'Slavery Memorial' in page.inner_text('#tourTitle')
    # Redrawing an unmoving camera must not bring back missing objects
    # after a shadow pass. The first frame after moving must be complete.
    hashes=js("""()=>{
      const gl=sim.renderer.getContext();
      function pixels(){
        sim.render();
        const bytes=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        let h=0;for(let i=0;i<bytes.length;i+=7)h=(h*31+bytes[i])|0;
        return h
      }
      sim.step(1);pixels();sim.step(5);
      return [pixels(),pixels()];
    }""")
    assert hashes[0]==hashes[1],hashes
    print('Memorial stays intact on the first frame after a shadow refresh')
    key('m')
    assert page.locator('[data-stop]').count()==16
    assert page.get_attribute('[aria-current="step"]','data-stop')=='1'
    click('[data-stop="5"]')
    js("sim.step(6);sim.render()")
    assert js("sim.state.activity.shot.preview && sim.state.activity.shot.form===0 && sim.state.activity.shot.settled")
    key('f')
    assert js("sim.state.panel==='bandBrief'&&!sim.state.activity")
    key('Escape');js('sim.render()')
    assert 'Next · ' in page.inner_text('#goalGo') and js('sim.prefs.goals')
    print('Fresh arrival offers the tour, then hands back to campus navigation')
    js("""()=>{
        const {state:s,player:p}=sim;
        sim.teleport(23,13,.83,3);p.y=41;p.facing=2.5;
        s.season='Summer';s.hour=18.25;s.pitch=-.32;s.zoom=1.27;
        s.target=sim.locations[5];sim.applyWeather();sim.render()
    }""")
    snapshot="""()=>{
        const {state:s,player:p}=sim;
        return [s.mode,s.season,s.hour,s.pitch,s.zoom,s.yaw,p.facing,p.x,p.y,p.z,s.target?.id,
                sim.prefs.stamps,sim.prefs.visited,sim.prefs.bears,sim.prefs.courses,sim.prefs.drops]
    }"""
    before=js(snapshot)
    key('m');click('#startTour')
    assert js('sim.state.activity.i')==-2
    js("sim.step(1.4);sim.render()")
    assert not js('sim.avatar.visible')
    key('Space')
    view="()=>[sim.state.activity.t,...sim.camera.position.toArray()]"
    first=js(view)
    js("sim.step(14);sim.render()")
    assert js(view)==first
    key('ArrowRight');key('ArrowRight');key('ArrowRight')
    assert js("sim.state.activity.room.loc")=='faunce'
    key('ArrowLeft')
    assert not js("sim.state.activity.room")
    assert js('sim.state.activity.paused')
    key('Escape');js('sim.render()')
    assert js(snapshot)==before and js("sim.avatar.visible"),(js(snapshot),before)
    print('Tour pause, navigation and glider restoration passed')

    key('e');click('#startTour')
    stops=[]
    for i in range(16):
        js('sim.step(4.3);sim.render()' if not i else 'sim.step(7.52);sim.render()')
        activity=js("""()=>{
            const a=sim.state.activity,c=sim.camera;
            return [a.index,a.room?.loc||(a.room?.band?'stadium':null),a.shot.i,!!a.shot.moveCrowd,c.position.toArray().every(Number.isFinite),
                !sim.avatar.visible]
        }""")
        assert activity[0]==i and all(activity[-2:]),activity
        stops.append(activity)
    assert [s[1] for s in stops if s[1]]==['faunce','stadium','sayles','hay','ladd','lindemann'],stops
    assert [s[2] for s in stops if s[2] is not None]==list(range(6)),stops
    # The processions through the gates, the concert and Campus Dance have moving crowds.
    assert [s[2] for s in stops if s[3]]==[0,3,4,5],stops
    js('sim.step(8)')
    assert js("sim.state.activity.paused") and 'Replay' in page.get_attribute('#tourPlay','aria-label')
    click('#tourPlay')
    assert js("!sim.state.activity.paused&&sim.state.activity.index===0")
    key('Escape');js('sim.render()')
    assert js(snapshot)==before,js(snapshot)
    print('All 16 tour stops, end and replay passed without changes to the journal')

    index=lambda:js('sim.state.activity.index')
    js('sim.beginEvent(-2)')
    page.focus('#tourNext')
    for _ in range(5):page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    assert index()==1,index()
    for _ in range(5):page.keyboard.down('ArrowRight')
    page.keyboard.up('ArrowRight')
    assert index()==2,index()
    key('ArrowLeft');page.focus('#tourBack');key('Enter')
    assert index()==0 and js('document.activeElement.id')=='tourNext'
    for _ in range(15):key('ArrowRight')
    js('sim.step(8)')
    assert js('sim.state.activity.paused')
    key('ArrowLeft')
    assert index()==14 and not js('sim.state.activity.paused')
    key('Space');key('ArrowLeft')
    assert index()==13 and js('sim.state.activity.paused')
    key('Escape');js('sim.render()')
    assert js(snapshot)==before,js(snapshot)
    print('Held keys move one stop, focus stays on the controls and stepping back from the end plays on')

    js("sim.prefs.motion=false")
    key('m');click('#startTour')
    js("sim.step(28);sim.render()")
    assert js("sim.state.activity.paused&&sim.state.activity.index===0")
    pad="""n=>{
        const buttons=Array.from({length:18},()=>({pressed:false}));
        Object.defineProperty(navigator,'getGamepads',{configurable:true,
          value:()=>[{connected:true,axes:[0,0,0,0],buttons}]});
        buttons[n].pressed=true;sim.pollPad();
        buttons[n].pressed=false;sim.pollPad()
    }"""
    js(pad,3)
    assert js("sim.state.panel==='tourMenu'")
    js(pad,3)
    assert not js('sim.state.panel')
    # A direction held while the stop list opens must not move its focus.
    js("""()=>{
        const buttons=Array.from({length:18},()=>({pressed:false}));
        Object.defineProperty(navigator,'getGamepads',{configurable:true,
          value:()=>[{connected:true,axes:[0,1,0,0],buttons}]});
        sim.pollPad();buttons[3].pressed=true;sim.pollPad();sim.pollPad();sim.pollPad();
    }""")
    assert js("sim.state.panel==='tourMenu'&&document.activeElement.dataset.stop==='0'")
    js(pad,16)  # Release everything: button 16 has no action.
    js(pad,13)
    assert js("document.activeElement.dataset.stop==='1'")
    js(pad,3)
    for n in (15,15,14,5,5,2):js(pad,n)
    assert js("sim.state.activity.i===-1&&sim.state.activity.room.loc==='faunce'")
    assert js("sim.prefs.visited.includes('faunce')")
    js(pad,1)
    assert not js('sim.state.activity')
    key('e');click('#startTour')
    for _ in range(6):key('ArrowRight')
    key('f')
    assert js("sim.state.panel==='brief'&&!sim.state.activity")
    click('#beginEvent')
    assert js("sim.state.activity.i===1&&sim.state.activity.room.pipes.length===4")
    key('Escape')
    assert not js("sim.prefs.stamps.length")
    assert not errors,errors
    print('Reduced motion, gamepad, Blue Room and organ recital handoff passed')


def phone(b):
    page=load(b,320,568,True)
    problems=[]
    page.on('pageerror',lambda err:problems.append(str(err)))
    page.on('console',lambda msg:problems.append(msg.text[:300]) if msg.type=='error' else None)
    tap=lambda s:page.tap(s,timeout=5000)
    inside="""selectors=>selectors.every(s=>{
        const r=document.querySelector(s).getBoundingClientRect();
        return r.width>0 && r.height>0 && r.x>=0 && r.y>=0 && r.bottom<=innerHeight+1 && r.right<=innerWidth+1
    })"""
    tap('#brand')
    assert page.evaluate(inside,['#panelTitle','#dismiss','#startTour'])
    tap('#startTour');tap('#tourPlay')
    for w,h in ((320,568),(568,320),(390,844),(844,390)):
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(150)
        assert page.evaluate(inside,['#eventAudio','#endEvent','#tourHeading','#tourText','#tourBack',
                                     '#tourVisit','#tourPlay','#tourNext','#tourProgress']), (w,h)
        tap('#tourNext')
    tap('#tourNext');tap('#tourBack')
    assert 'Fire on the river' in page.inner_text('#tourTitle')
    tap('#tourHeading')
    assert page.locator('[data-stop]').count()==16
    tap('[data-stop="6"]')
    assert 'midnight' in page.inner_text('#tourTitle')
    tap('#endEvent')
    tap('#events')
    assert page.evaluate(inside,['#panelTitle','#dismiss','#startTour'])
    tap('#startTour');tap('#tourVisit')
    assert 'Opening Convocation' in page.inner_text('#panelTitle')
    assert not problems,problems
    print('Standalone tour, real taps and rotation on narrow phones passed')


if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:
            run(*test_page(b))
        finally:
            b.close()
        b=browser(p)
        try:
            phone(b)
        finally:
            b.close()
