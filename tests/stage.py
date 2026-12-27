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
    js("sim.prefs.motion=false;sim.teleport(134.4,-207.5,1.2);sim.updateLocation()")
    # The way in faces the Walk, under the lobby: no door on Angell Street or on the ground behind the stair.
    assert 'Enter' not in page.inner_text('#inspect')
    js("sim.teleport(100.6,-193.4,0);sim.updateLocation()")
    assert not js("sim.state.doorway")
    js("sim.teleport(123.4,-228.9,0);sim.updateLocation()")
    assert not js("sim.state.doorway")
    # On foot from the Walk to the stair, up to its landing, and to the doors below.
    for end,way in ((5.5,[(128.85,-212.8),(128.85,-226.2),(124,-226.3)]),(1.9,[(127,-207),(122.4,-206.5)])):
        high=js("""way=>{const {player:p,state,keys}=sim;sim.teleport(134.4,-207.5,1.2);
            for(const [x,z] of way){keys.add('KeyW');for(let i=0;i<600&&Math.hypot(p.x-x,p.z-z)>.4;i++){state.yaw=Math.atan2(p.x-x,p.z-z);sim.step(1/60)}keys.clear();if(Math.hypot(p.x-x,p.z-z)>.5)return null}
            sim.step(.2);sim.updateLocation();return sim.elevation(p.x,p.z)+p.y}""",[list(q) for q in way])
        assert high is not None and abs(high-end)<.2,(end,high)
        assert 'Enter' in page.inner_text('#inspect')
    js("sim.teleport(122.4,-206.5,0);sim.updateLocation()")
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
