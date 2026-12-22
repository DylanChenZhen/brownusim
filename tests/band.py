"""Visit Brown Stadium, call every formation and play a custom drawing."""
from sim import test_page, browser, sync_playwright
from preview import load
import struct


def run(page,errors):
    js=page.evaluate
    key=page.keyboard.press
    click=lambda selector:page.click(selector,timeout=6000)
    js("""()=>{
        const {state:s,player:p}=sim;
        sim.teleport(23,13,.64,3);p.y=41;p.facing=2.5;
        s.season='Winter';s.hour=20.1;s.pitch=-.35;s.zoom=1.32;
        s.target=sim.locations[7];sim.applyWeather();sim.render();
    }""")
    state="""()=>{
        const {state:s,player:p}=sim;
        return [s.mode,s.season,s.hour,s.pitch,s.zoom,s.yaw,p.x,p.y,p.z,p.facing,s.target?.id,sim.prefs];
    }"""
    before=js(state)
    key('e');click('#bandShow')
    assert 'Brown Band' in page.inner_text('#panelTitle')
    click('#callBand')
    assert js('sim.state.activity.i===-4&&sim.state.locked')
    inspect="""()=>{
      const a=sim.state.activity,band=a.line;
      const distinct=new Set(band.map(p=>p.x+' '+p.z)).size;
      let distance=100;
      for(let i=0;i<band.length;i++)for(let j=0;j<i;j++){
        const p=band[i],q=band[j];distance=Math.min(distance,Math.hypot(p.x-q.x,p.z-q.z));
      }
      return [a.form,a.settled,distinct,distance,band.every(p=>Math.abs(p.x)<45&&Math.abs(p.z)<24&&
        Math.hypot(p.x-p.dest.x,p.z-p.dest.z)<.0001&&Number.isFinite(p.yaw))];
    }"""
    for i in range(4):
        if i:
            key('ArrowRight')
            js('sim.step(.65)')
            assert js('!sim.state.activity.settled && sim.state.activity.line.some(p=>p.stride>.1)')
        js('sim.step(5.3);sim.render()')
        data=js(inspect)
        assert data[:3]==[i,True,90] and data[3]>1.45 and data[4],data
        assert js("sim.camera.position.toArray().every(Number.isFinite)&&sim.renderer.info.render.calls<60")
    print('Brown Band reached four formations with 90 distinct positions each')
    key('Space')
    js('sim.step(.55)')
    key('ArrowLeft')
    js('sim.step(5.3);sim.render()')
    assert js(inspect)[:3]==[3,True,90]
    for view in (1,2,0):
        key('c');js('sim.render()')
        assert js('sim.state.activity.view')==view
        assert js("sim.camera.matrixWorld.elements.every(Number.isFinite)")
    key('d')
    assert js('sim.state.panel')=='bandDraw'
    def count():return int(page.inner_text('#designCount').split('/')[0].strip())
    assert count()==0 and page.locator('#designPlay').is_disabled()
    box=page.locator('#bandGrid').bounding_box()
    def point(x,y):
        return box['x']+(x+.5)*box['width']/17,box['y']+(y+.5)*box['height']/9
    def line(x,y,u,v):
        page.mouse.move(*point(x,y));page.mouse.down()
        page.mouse.move(*point(u,v));page.mouse.up()
    line(0,0,16,0);assert count()==17
    line(0,0,4,0);assert count()==12
    click('#designUndo');assert count()==17
    for j in range(1,7):line(0,j,16,j)
    assert count()==90
    click('#designClear');assert count()==0
    line(4,1,12,7);line(12,1,4,7)
    assert count()==17,count()
    click('#designPlay')
    js('sim.step(5.4);sim.render()')
    assert js(inspect)[:3]==[4,True,90]
    assert js('sim.state.activity.line.filter(p=>Math.abs(p.x)<30).length')==17
    print('Band drawing, drag interpolation, eraser, undo, musician cap and custom result passed')
    key('d')
    assert count()==17
    click('#designClear');key('Space');key('ArrowUp');key('Enter')
    assert count()==2
    key('Escape')
    assert js('!sim.state.panel&&!sim.state.activity.padBoard&&sim.state.activity.sketch.size===17')
    pad="""n=>{
      const buttons=Array.from({length:18},()=>({pressed:false}));
      Object.defineProperty(navigator,'getGamepads',{configurable:true,
        value:()=>[{connected:true,axes:[0,0,0,0],buttons}]});
      buttons[n].pressed=true;sim.pollPad();buttons[n].pressed=false;sim.pollPad();
    }"""
    # The press that opens the editor may still be held. It must not move the
    # cursor, a held Enter must toggle once, and the cursor stops at the edges.
    cell=lambda:page.get_attribute('#bandGrid','aria-label')
    for _ in range(4):page.keyboard.down('ArrowDown')
    page.keyboard.up('ArrowDown')
    assert 'row 5, column 9' in cell(),cell()
    filled=count()
    for _ in range(4):page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    assert abs(count()-filled)==1
    for _ in range(20):key('ArrowRight');key('ArrowDown')
    assert 'row 9, column 17' in cell(),cell()
    key('Escape')
    hold="""n=>{
      const buttons=Array.from({length:18},()=>({pressed:false}));
      Object.defineProperty(navigator,'getGamepads',{configurable:true,
        value:()=>[{connected:true,axes:[0,0,0,0],buttons}]});
      buttons[n].pressed=true;for(let i=0;i<4;i++)sim.pollPad();
    }"""
    js(hold,13)
    assert js('sim.state.panel')=='bandDraw' and 'row 5, column 9' in cell(),cell()
    js(pad,16)  # Release everything: button 16 has no action.
    js(pad,13)
    assert 'row 6, column 9' in cell(),cell()
    for _ in range(20):js(pad,12);js(pad,14)
    assert 'row 1, column 1,' in cell(),cell()
    js(pad,1)
    assert not js('sim.state.panel')
    print('Editor ignores held presses from the show and stops at the grid edges')
    js(pad,2);assert js('sim.state.activity.view')==1
    js(pad,15);assert js('sim.state.activity.form')==0
    js(pad,13);assert js('sim.state.panel')=='bandDraw'
    js(pad,14);js(pad,0)
    assert count()==18
    js(pad,2)
    assert js('!sim.state.panel&&sim.state.activity.form===4&&sim.state.activity.sketch.size===18')
    assert page.get_attribute('#bandView','title').endswith(page.inner_text('#angleName'))
    js('sim.step(5.4);sim.render()')
    size=js("[sim.renderer.domElement.width,sim.renderer.domElement.height]")
    with page.expect_download() as photo:
        key('p')
    result=photo.value
    assert result.suggested_filename=='Brown-Band.png'
    png=result.path().read_bytes()
    assert png.startswith(b'\x89PNG\r\n\x1a\n') and len(png)>15000
    assert struct.unpack('>II',png[16:24])==(1440,1080)
    assert js("[sim.renderer.domElement.width,sim.renderer.domElement.height]")==size
    js(pad,1);js('sim.render()')
    assert js(state)==before and not js("document.body.classList.contains('halftime')")
    print('Band keyboard, controller, camera, postcard and restoring the previous flight passed')
    js("sim.prefs.motion=false;sim.travel(sim.locations.find(p=>p.id==='ittleson'));sim.render()")
    key('f');click('#stadiumTrip');click('#callBand');click('#bandNext')
    js('sim.render()')
    assert js(inspect)[:3]==[1,True,90]
    for w,h in ((390,844),(320,680),(844,390)):
        page.set_viewport_size(dict(width=w,height=h))
        # wait_for_function uses eval, which is blocked on a signed page.
        js("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
        assert js("sim.camera.aspect===innerWidth/innerHeight")
        js("sim.render()")
        haze=js("sim.camera.position.length()*sim.state.activity.room.scene.fog.density")
        assert haze<.28,(w,h,haze)
    key('Escape')
    assert not errors,errors
    print('Athletics entrance and reduced motion passed')


def phone(b):
    page=load(b,320,568,True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:m.type=='error' and errors.append(m.text[:170]))
    tap=lambda s:page.tap(s,timeout=8000)
    tap('#events');tap('#bandShow');tap('#callBand')
    inside="""s=>s.filter(id=>{
        const r=document.getElementById(id).getBoundingClientRect();
        return r.x<0||r.y<0||!r.width||!r.height||r.right>innerWidth+.1||r.bottom>innerHeight+.1
    })"""
    for w,h in [(320,568),(568,320),(390,844),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(160)
        wrong=page.evaluate(inside,['bandPrev','bandNext','bandDraw','bandPhoto','bandView','eventAudio','endEvent','score'])
        assert not wrong,(w,h,wrong)
        tap('#bandDraw')
        wrong=page.evaluate(inside,['fieldGrid','designClear','designUndo','designPlay','dismiss'])
        assert not wrong,(w,h,wrong)
        if page.is_enabled('#designClear'):tap('#designClear')
        tap('#bandGrid')
        assert page.inner_text('#designCount').startswith('1 /')
        tap('#designPlay')
        assert page.inner_text('#formationName')=='Your design'
        tap('#bandView');tap('#bandNext')
    tap('#endEvent')
    assert page.is_visible('#brand') and not errors,errors
    print('Halftime controls and field editor on narrow phones in both orientations passed')


if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b,csp=True))
        finally:b.close()
        b=browser(p)
        try:phone(b)
        finally:b.close()
