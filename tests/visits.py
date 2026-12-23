"""Visit the three indoor scenes and finish their activities through the UI."""
from sim import test_page, browser, sync_playwright
from preview import load

def run(page, errors):
    js=page.evaluate
    tap=lambda s: page.locator(s).click(timeout=5000)
    key=page.keyboard.press
    def visit(name):
        key('m')
        page.fill('#search',name)
        tap('#visitHere')
        js('sim.render()')
        assert js('sim.state.activity.i')==-1
        assert js("sim.state.activity.room.scene===sim.avatar.parent")
        assert js("!sim.isBlocked(sim.player.x,sim.player.z,.51)")
        backed=js("""()=>{
            const {player:p,keys,step,state:s,isBlocked}=sim;
            const z=p.z;
            keys.add('KeyS');step(6);keys.clear();step(.5);
            const ok=p.z>z&&!isBlocked(p.x,p.z,.51)&&p.z<s.activity.room.depth;
            p.z=z;return ok
        }""")
        assert backed,name

    visit('Sayles')
    js("sim.render()")
    key('f')
    assert js("sim.state.panel")=='organDesk'
    for char in 'asdfghjk':
        key(char)
    assert page.locator('.manual button').count()==8 and js('sim.prefs.sound')
    key('Escape')
    key('p')
    assert js("sim.state.photo")
    with page.expect_download(timeout=9000) as dl:
        tap('#capture')
    assert dl.value.suggested_filename=='Brown-Sayles-Hall.png'
    key('Escape')
    tap('#endEvent')
    assert js("sim.player.x===20&&sim.player.z===2.75&&sim.state.near.id==='sayles'")
    # A front door offers direct entry even on the top step.
    for x,z,name in [(30.7,2.75,'sayles'),(-1.9,-59.9,'faunce'),(-124.6,-35.4,'hay')]:
        js("([x,z])=>{sim.teleport(x,z,0);sim.player.x=x;sim.player.z=z;sim.updateLocation()}",[x,z])
        assert 'Enter' in page.inner_text('#inspect'),(name,js('sim.state.near'))
        key('f')
        assert js('sim.state.activity?.room.loc')==name,name
        key('Escape')
    print('Three walk-in doors, room collisions, organ keys and indoor postcard passed')
    visit('John Hay')
    key('f')
    matches=js("""()=>{
        const labels=()=>[...document.querySelectorAll('[data-row] span')].map(v=>v.textContent);
        const pick=i=>document.querySelector('[data-row="'+Math.floor(i/3)+'"]').click();
        for(let i=0;i<9;i++){
            const expected=labels()[i];pick(i);
            const next=labels().indexOf(expected);
            if(next===-1)return false;
            pick(next);
            if(document.querySelector('.prediction b').textContent!==expected)return false;
            document.getElementById('againMagic').click();
        }
        return true
    }""")
    assert matches
    tap('#closeMagic');key('Escape')
    print('All nine Magicana predictions passed')

    visit('Blue Room')
    for i,place in enumerate(['amphi','scili','pembroke']):
        tap('#roomAction')
        tap('[data-order="%s"]'%i)
        assert js('sim.state.target.id')==place
        assert js("JSON.parse(localStorage.getItem('brunos-brown-v1')).order")==i
        if i==0:
            # Walk on the actual route past Sayles and Wilson to meet Mina.
            reached=js("""()=>{
                const {player:p,keys,state:s,updateRouteGuide,step}=sim;
                let dist=0;
                keys.add('KeyW');keys.add('ShiftLeft');
                for(let i=0;i<600&&s.target;i++){
                    const r=updateRouteGuide();
                    const x=p.x,z=p.z;s.yaw=Math.atan2(x-r.next.x,z-r.next.z);step(.1);dist+=Math.hypot(p.x-x,p.z-z)
                }
                keys.clear();step(.3);const fresh=sim.hot.left;sim.tickOrder(3);return [s.near?.id,dist,fresh,sim.hot.left]
            }""")
            assert reached[0]==place and reached[1]>40 and reached[2]==100 and 70<reached[3]<100,reached
        elif i==1:
            # A jump across the map leaves the order cold. It doesn't count, and a fresh one is a tap away.
            js("id=>sim.travel(sim.locations.find(p=>p.id===id))",place);js('sim.render()')
            key('f');assert js("sim.state.panel==='coldOrder'&&sim.prefs.order===-1&&sim.prefs.drops.length===1")
            page.wait_for_function('performance.now()-sim.state.panelOpened>=500')
            tap('#runAgain');tap('#roomAction');tap('[data-order="1"]')
        if i:js("id=>{const p=sim.locations.find(p=>p.id===id);sim.teleport(p.x,p.z,p.yaw);sim.updateLocation()}",place)
        js('sim.render()')
        assert 'the order' in page.inner_text('#inspect')
        key('f')
        assert js("sim.state.panel==='classmate'&&sim.prefs.order===-1")
        assert js('sim.prefs.drops.length')==i+1 and 'medal' in page.inner_text('#medal') and js('i=>sim.prefs.best["drop-"+i]',i)>=72
        if i<2:tap('#runAgain')
    tap('#stayHere')
    key('j')
    tap('[data-outfit="3"]')
    assert js("sim.prefs.outfit===3&&sim.sanitize(sim.prefs).outfit===3")
    assert js("sim.sanitize({outfit:3,drops:[1,1,6]}).outfit===0")
    js("sim.resetProgress()")
    assert js("sim.prefs.order===-1&&!sim.prefs.drops.length&&!sim.prefs.outfit")
    assert not errors,errors
    print('Three café orders, walking, one gone cold on the map, medals, blue jersey and reset passed')

def phone(b):
    page=load(b,390,844,True)
    page.set_default_timeout(12000)
    tap=page.tap
    tap('#journal');tap('#cafeRun')
    tap('#roomAction');tap('[data-order="2"]')
    page.reload();page.wait_for_selector('#journal')
    tap('#journal');tap('#cafeRun')
    assert 'Sam' in page.inner_text('.content')
    tap('#resumeOrder')
    assert 'Pembroke' in page.inner_text('#stopNav')
    tap('#journal');tap('#cafeRun');tap('#cancelOrder')
    assert page.evaluate("JSON.parse(localStorage.getItem('brunos-brown-v1')).order===-1")
    tap('#minimap');page.fill('#search','John Hay');tap('#visitHere')
    tap('#roomAction');tap('[data-row="1"]');tap('[data-row="0"]')
    assert page.locator('.prediction').count()==1
    tap('#closeMagic');tap('#endEvent')
    print('Touch café, reload and resume, cancellation, library and exit passed')

if __name__=='__main__':
    with sync_playwright() as p:
        for call in [lambda b:run(*test_page(b)),phone]:
            b=browser(p)
            try:call(b)
            finally:b.close()
