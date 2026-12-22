"""Test all Lindemann configurations through both the entrance and room controls."""
from sim import test_page, browser, sync_playwright


def run(page, errors):
    js=page.evaluate
    key=page.keyboard.press
    click=lambda q:page.locator(q).click(timeout=7000)
    key('m')
    page.fill('#search','Lindemann')
    click('#visitHere')
    js("sim.render()")
    assert js("sim.state.activity.room.loc==='lindemann'&&sim.state.activity.room.mode===0")
    assert 'Concert hall' in page.inner_text('#score')
    # Check both the half-retracted and fully extended states, and ensure
    # only the present cast stays attached after a switch.
    for i,name in enumerate(['Recital hall','End-stage theater','Media cube','Flat floor','Concert hall']):
        if i==1:
            click('#roomAction')
        else:
            key('f')
        assert name in page.inner_text('#score')
        assert js("""()=>{
            const r=sim.state.activity.room;
            const old=r.set;
            sim.step(.64);
            const changing=r.transition&&r.stage.scale.y<.9;
            sim.step(1.91);sim.render();
            return changing&&!r.transition&&old.parent===null&&r.stage.children.length===1&&
                r.platform.scale.y>0&&r.seats.visible===(r.mode<3)&&r.objects.length===(r.mode<3?3:1)
        }"""),name
        if name=='Flat floor':
            js("Object.assign(sim.player,{x:7,z:6})")
            assert not js("sim.isBlocked(7,6)")
    assert js('sim.player.x===0&&!sim.isBlocked(0,sim.player.z)') and js("sim.isBlocked(7,6)")
    assert not errors,errors
    # Repeated taps during the lift and a manual visit with reduced motion.
    for i in range(7):
        key('f')
        js("sim.step(.22)")
    js("sim.step(2.12);sim.render()")
    assert js("sim.state.activity.room.mode===2&&sim.state.activity.room.stage.children.length===1")
    key('Escape')
    assert js("sim.state.near.id==='lindemann'&&!sim.state.activity")
    js("sim.prefs.motion=false;sim.teleport(100.6,-193.4,0);sim.updateLocation()")
    assert 'Enter' in page.inner_text('#inspect')
    key('f')
    key('f')
    assert js("!sim.state.activity.room.transition&&sim.state.activity.room.mode===1")
    key('Escape')
    js("sim.render()")
    assert js("sim.avatar.visible&&sim.state.near.id==='lindemann'")
    assert not errors,errors
    print('Lindemann entrance, five layouts, aisle clearance, interruptions and reduced motion passed')


if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:
            run(*test_page(b))
        finally:
            b.close()
