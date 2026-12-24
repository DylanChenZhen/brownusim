"""Ride to Brown Stadium: walk the field, climb the stands and kick field goals."""
from sim import test_page,browser,sync_playwright


def run(page,errors):
    js=page.evaluate;key=page.keyboard.press
    # The map finds it under the words people use, and the shuttle stop opens the visit.
    for words in ('football field','brown stadium','gouse'):
        key('m');page.fill('#search',words)
        assert js("document.querySelector('[data-place]').dataset.place")=='stadium',words
        key('Escape')
    js("sim.travel(sim.locations.find(p=>p.id==='stadium'));sim.step(.05)")
    assert js("sim.state.near?.id")=='stadium' and js("sim.state.doorway")
    page.locator('#inspect').click();js("sim.step(.1)")
    assert js("sim.state.activity.room.loc")=='stadium'
    assert 'Back to campus' in page.locator('#endEvent').get_attribute('aria-label')
    walk="""([x,z,X,Z,most])=>{const p=sim.player;Object.assign(p,{x,z,y:sim.stadiumFloor(x,z),vx:0,vz:0,vY:0,ground:true});
      let i=0;for(;i<most&&Math.hypot(X-p.x,Z-p.z)>.5;i++){sim.state.yaw=Math.atan2(p.x-X,p.z-Z);sim.keys.add('KeyW');sim.step(1/30)}
      sim.keys.delete('KeyW');return [p.x,p.z,p.y,Math.hypot(X-p.x,Z-p.z)<.5]}"""
    # Up the steps from the track, along the walk and by an aisle to the top row, without a jump. Then back down.
    assert js(walk,[-21,-36,-21,-42.2,400])[3]
    assert js(walk,[-21,-42.2,-7,-42.2,400])[3]
    x,z,y,there=js(walk,[-7,-42.2,-7,-88,900]);assert there and y>20,(x,z,y)
    x,z,y,there=js(walk,[-7,-86,-7,-42.2,900]);assert there and abs(y-1.9)<.05,(x,z,y)
    # The wall, the rows, the sides of the stand and the far stand hold him back.
    for a in ([0,-36,0,-43],[0,-42.2,0,-46],[60,-46,70,-46],[0,30,0,44]):
        assert not js(walk,a+[200])[3],a
    # A row can be reached with a jump.
    js("()=>{Object.assign(sim.player,{x:3,z:-42.6,y:1.9,vx:0,vz:0,vY:0,ground:true});sim.state.yaw=0;sim.keys.add('Space');sim.keys.add('KeyW');for(let i=0;i<20;i++)sim.step(1/30);sim.keys.clear();for(let i=0;i<20;i++)sim.step(1/30)}")
    assert js("sim.player.y")>2.1

    # Field goals. A straight ball with enough behind it is good, and the next one is five yards longer.
    kick="""([turn,power])=>{const r=sim.state.activity.room;sim.kickBall(r);for(let i=0;i<4;i++)sim.step(1/30);r.wind=0;r.turn=turn;
      const calm=r.phase;sim.kickBall(r);for(let i=0;i<3;i++)sim.step(1/30);r.power=power;sim.kickBall(r);const phase=r.phase;
      for(let i=0;i<220&&r.phase!=='rest';i++)sim.step(1/30);return [calm,phase,r.phase,r.yards,r.streak,r.best]}"""
    assert js(kick,[0,.7])==['aim','flight','rest',25,1,20]
    assert js(kick,[0,.8])==['aim','flight','rest',30,2,25]
    assert 'Best kick 25 yards' in page.locator('#score').inner_text()
    assert js(kick,[.4,.9])==['aim','flight','rest',20,0,25],'wide'
    assert js(kick,[0,0])==['aim','flight','rest',20,0,25],'short'
    # The longest kick can be made too, just before the ball would slip off his foot.
    js("()=>{const r=sim.state.activity.room;r.yards=60;r.phase='rest';r.tee.x=54.85-60*.9144;r.ball3.position.set(r.tee.x,.3,0)}")
    assert js(kick,[0,.94])[5]==60
    # Walking away puts the ball back.
    js("()=>{const r=sim.state.activity.room;sim.kickBall(r);sim.player.z=9;sim.step(1/30);sim.step(1/30)}")
    assert js("sim.state.activity.room.phase")=='rest'
    # Photo mode, a phone and the way back.
    key('p');assert js("sim.state.photo");key('Escape');assert js("!sim.state.photo&&sim.state.activity.room.loc==='stadium'")
    page.set_viewport_size(dict(width=390,height=844));js("sim.step(.05)")
    box=page.locator('#roomAction').bounding_box();assert box['x']>=0 and box['x']+box['width']<=390
    calls=js("()=>{Object.assign(sim.player,{x:0,z:28,y:0});sim.state.yaw=0;sim.render();return sim.renderer.info.render.calls}");assert calls<80,calls
    key('Escape');js("sim.step(.05)")
    assert js("!sim.state.activity&&Math.hypot(sim.player.x-576.8,sim.player.z+594.2)<4")
    assert not errors,errors
    print('Stadium: search, shuttle, stairs, stands, field goals and the way back; draw calls',calls)


if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p);run(*test_page(b,csp=True));b.close()
