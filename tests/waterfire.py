"""Play the river route, including delayed turns, phone cameras and the print view."""
from sim import test_page, browser, sync_playwright
from preview import load
import struct


def run(page, errors):
    js=page.evaluate
    key=page.keyboard.press
    tap=lambda s:page.locator(s).click(timeout=8000)
    initial=js("[sim.state.hour,sim.state.season,sim.player.x,sim.player.z]")
    key('m')
    page.fill('#search','WaterFire')
    assert 'Riverwalk' in page.inner_text('#destination h2')
    tap('#visitHere');tap('#takeHelm')
    assert js("sim.state.activity.water&&sim.state.mode===0")
    js("sim.step(7);sim.render()")
    assert js("sim.state.activity.water.waited&&sim.state.activity.score===0")
    # A right D-pad press should unstick the boat and clear the first marker.
    js("""()=>{
        const buttons=Array.from({length:18},()=>({pressed:false}));
        Object.defineProperty(navigator,'getGamepads',{configurable:true,
          value:()=>[{connected:true,axes:[0,0,0,0],buttons}]});
        buttons[15].pressed=true;sim.pollPad();
        buttons[15].pressed=false;sim.pollPad();
        sim.step(3);sim.render();
    }""")
    assert js("sim.state.activity.score===1&&sim.state.activity.water.clean===0")
    # A log thrown far from a fire is lost.
    assert js("()=>{const w=sim.state.activity.water;sim.stoke(sim.state.activity);return w.logs===13&&!w.fed.some(Boolean)&&sim.waterScore(sim.state.activity)===0}")
    key('Escape');js('sim.render()')
    assert js("[sim.state.hour,sim.state.season,sim.player.x,sim.player.z]")==initial
    assert not js("sim.prefs.stamps.length")
    assert js("sim.prefs.visited.includes('riverwalk')")
    print('WaterFire map start, delayed turn, gamepad recovery and return passed')

    # The boat stays moored for a moment, so a first-time player can read the first side and still pass clean.
    key('e');tap('#waterFire');tap('#takeHelm')
    start=js("sim.state.activity.water.z")
    js("sim.step(2.2)")
    assert js("[sim.state.activity.water.z,sim.state.activity.water.waited]")==[start,False]
    assert page.inner_text('#nextBuoy')=='Pass on the right'
    key('ArrowRight');js("sim.step(3.4)")
    assert js("[sim.state.activity.score,sim.state.activity.water.clean]")==[1,1]
    # Finishing hides the steering buttons. Focus on one of them moves to the game view.
    page.focus('#turnRight')
    js("()=>{const a=sim.state.activity;a.score=10;Object.assign(a.water,{goal:-85,dir:1,x:6.5,side:1,z:-80,waited:false});sim.step(1.2)}")
    assert js("[sim.state.activity.score,document.getElementById('mechanic').hidden,document.activeElement.id]")==[11,True,'scene']
    key('Escape')
    print('Moored start and focus after the last light passed')

    key('e');tap('#waterFire');tap('#takeHelm')
    for i in range(11):
        direction=js("sim.state.activity.water.dir")
        key('ArrowLeft' if direction<0 else 'ArrowRight')
        passed=js("""i=>{
            const a=sim.state.activity,w=a.water;
            for(let j=0;j<500&&a.score===i;j++){
                // Some rings change sides on the way.
                sim.steer(a,w.dir);sim.step(.02);
                if(!w.fed[i]&&Math.abs(w.z-85+i*17)<w.speed*.03)sim.stoke(a);
                if(Math.hypot(w.x,w.z-Math.round(w.z/17)*17)<3)return false
            }
            return a.score===i+1&&w.clean===i+1
        }""",i)
        assert passed,i
    js("sim.step(5);sim.render()")
    assert js("sim.state.panel==='won'&&sim.state.activity.water.clean===11&&sim.prefs.best.waterfire>85")
    page.wait_for_function("performance.now()-sim.state.panelOpened>=500")
    size=js("[sim.renderer.domElement.width,sim.renderer.domElement.height]")
    with page.expect_download(timeout=9000) as dl:
        tap('#riverPhoto')
    data=dl.value.path().read_bytes()
    assert dl.value.suggested_filename=='Brown-WaterFire.png'
    assert data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(1440,1080)
    assert js("[sim.renderer.domElement.width,sim.renderer.domElement.height]")==size
    tap('#retry')
    assert js("!sim.state.panel&&sim.state.activity.score===0")
    print('Eleven clean passes and fires, no flame collisions, 1440 × 1080 keepsake and retry passed')

    # Project the boat itself onto very narrow and very wide screens, not just the HUD.
    for width,height in [(320,568),(390,844),(375,812),(568,320),(1280,720)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_function('sim.camera.aspect===innerWidth/innerHeight')
        coverage=js("""()=>{
            const a=sim.state.activity,w=a.water;
            let worst=0;
            for(let side of [-1,1]){
                w.x=side*6.5;w.side=side;
                sim.updateCamera();sim.camera.updateMatrixWorld();
                for(let x of [-1.34,1.34])for(let z of [-2.78,2.78]){
                    const p=w.boat.position.clone();
                    p.z+=z;p.x+=x;p.y+=1;
                    p.project(sim.camera);
                    worst=Math.max(worst,Math.abs(p.x),Math.abs(p.y))
                }
            }
            return worst
        }""")
        assert coverage<.97,(width,height,coverage)
    key('Escape')
    # Stress the same course at both ends of the frame rate range. Inputs
    # alternate until the boat stops, then steer back on course.
    delays=js("""()=>{
        const totals=[];
        for(const dt of [.017,.041,.067,.105,.17]){
            sim.beginEvent(-3);
            const a=sim.state.activity,w=a.water;
            let closest=100;
            for(let j=0;j<160/dt&&a.score<11;j++){
                if(w.waited||!w.speed)w.side=w.dir;
                else if(j%7===0)w.side=-w.side;
                sim.updateActivity(dt);
                closest=Math.min(closest,Math.hypot(w.x,w.z-Math.round(w.z/17)*17))
            }
            totals.push([a.score,closest]);
            sim.endActivity();
        }
        return totals
    }""")
    assert all(n==11 and d>2.8 for n,d in delays),delays
    assert not errors,errors
    print('Five camera sizes and five rates of rapid steering passed')


def phone(b):
    page=load(b,390,844,True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:120]) if m.type=='error' else None)
    tap=lambda s:page.tap(s,timeout=9000)
    tap('#events');tap('#waterFire');tap('#takeHelm')
    tap('#turnRight')
    assert page.get_attribute('#turnRight','aria-pressed')=='true'
    page.locator('#score').filter(has_text='1 /').wait_for(timeout=21000)
    tap('#turnLeft')
    assert page.get_attribute('#turnLeft','aria-pressed')=='true'
    for w,h in [(390,844),(568,320),(320,568)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(140)
        assert page.evaluate("""()=>['.eventTitle','#eventTools','.helm'].every(s=>{
            const r=document.querySelector(s).getBoundingClientRect();
            return r.width>0&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1
        })"""),(w,h)
    tap('#endEvent')
    assert page.is_visible('#events')
    assert not errors,errors
    print('Standalone boat steering, phone layouts and exit passed')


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
