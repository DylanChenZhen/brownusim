"""The live camera, Bruno's pose and downloads with a low resolution viewport."""
import struct
from sim import browser, sync_playwright, test_page


def run(page,errors):
    js=page.evaluate
    key=page.keyboard.press
    click=lambda s:page.click(s,timeout=5500)
    js("""()=>{
        const {prefs,state}=sim;
        prefs.quality='Low';sim.qualityChanged();
        state.target=sim.locations[4];sim.render()
    }""")
    snapshot="""()=>{
        const {state:s,player:p,renderer:r}=sim;
        return [s.yaw,s.pitch,s.zoom,p.facing,p.x,p.z,s.target?.id,s.first,s.mode,
            r.domElement.width,r.domElement.height,r.getPixelRatio()];
    }"""
    before=js(snapshot)
    key('p');key('r')
    js("sim.render()")
    pose="""()=>{
        const {state:s,player:p,avatar:a,bruno}=sim;
        return [s.photoPose,a.visible,Math.abs(Math.cos(a.rotation.y+bruno.head.rotation.y-s.yaw)+1)<.0001,
            bruno.arms[1].rotation.z>2,p.facing];
    }"""
    assert js(pose)==[True,True,True,True,before[3]],js(pose)
    key('b');js('sim.render()')
    assert page.is_disabled('#photoPose') and not js("sim.avatar.visible")
    key('b')
    for k in ('ArrowLeft','ArrowUp','Equal'):page.keyboard.down(k)
    js("sim.render();sim.frame(performance.now()+140)")
    for k in ('ArrowLeft','ArrowUp','Equal'):page.keyboard.up(k)
    moved=js(snapshot)
    assert moved[0]>before[0] and moved[1]>before[1] and moved[2]<before[2],(before,moved)
    assert moved[3:]==before[3:] and js(pose)==[True,True,True,True,before[3]]
    print('Photo controls, wave and the live player heading passed')
    for w,h in ((320,568),(568,320),(390,844),(442,712),(720,440)):
        page.set_viewport_size(dict(width=w,height=h))
        # wait_for_function uses eval, which is blocked on a signed page.
        js("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
        assert js("sim.camera.aspect===innerWidth/innerHeight")
        assert js("""()=>[...document.querySelectorAll('.photoTools button')].every(button=>{
           const r=button.getBoundingClientRect();
           return r.left>=0&&r.top>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1&&r.height>=36;
        })"""),(w,h)
        if w!=390:continue
        size=js(snapshot)
        with page.expect_download(timeout=12000) as dl:click('#capture')
        assert dl.value.suggested_filename=='Brown-Main-Green.png'
        data=dl.value.path().read_bytes()
        assert data[:8]==b'\x89PNG\r\n\x1a\n' and len(data)>50000
        width,height=struct.unpack('>II',data[16:24])
        assert height>1800 and width>=830 and size[-2]<800,(width,height,size)
        assert js(snapshot)==size
    key('Escape');js('sim.render()')
    assert not js('sim.state.photo||sim.state.photoPose||sim.state.hideBear')
    assert js(snapshot)[:9]==before[:9]
    key('3');key('p');key('r');js('sim.render()')
    assert page.locator('#photoPose').count()==0 and not js('sim.state.photoPose')
    key('Escape')
    assert not errors,errors
    print('Small-screen camera layout, high resolution PNG, restoring the scene and vehicles passed')


if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b,csp=True))
        finally:b.close()
