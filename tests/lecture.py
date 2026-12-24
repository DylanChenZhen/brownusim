"""Salomon DECI from the map to the lectern, the steps of the Watson CIT, and the search for what stands near them."""
from sim import test_page, browser, sync_playwright

WALK = """async ([path,limit])=>{
  // Walk towards each point in turn; true if all are reached.
  const p=sim.player;
  for(const [x,z] of path){let n=0;while(Math.hypot(p.x-x,p.z-z)>.7){
    if(n++>limit)return [false,p.x,p.z,p.y];
    sim.state.yaw=Math.atan2(p.x-x,p.z-z);sim.keys.add('KeyW');sim.step(1/30)}}
  sim.keys.delete('KeyW');return [true,p.x,p.z,p.y]}"""


def room(page, errors):
    js = page.evaluate
    key = page.keyboard.press
    for words in ('deci', 'solomon deci', 'biggest classroom'):
        key('m')
        page.fill('#search', words)
        assert js("document.querySelector('[data-place]').dataset.place") == 'salomon', words
        page.locator('#visitHere').click(timeout=7000)
        assert js("sim.state.activity.room.loc") == 'salomon'
        if words != 'biggest classroom':
            key('Escape')
    seen = []
    for i in range(6):
        seen.append(page.inner_text('#score'))
        key('f')
    assert len(set(seen)) == 5 and seen[0] == seen[5], seen
    # Down the aisle, up the steps and to the lectern: the floor falls, then rises to the stage.
    got = js(WALK, [[[-6.72, 13.6], [-6.72, 5], [-6.9, -3.4], [-7.2, -6.9], [-4.2, -7.2]], 400])
    assert got[0] and abs(got[3] - .95) < .02, got
    js("sim.step(1/30)")
    assert 'lecture' in page.inner_text('#roomAction')
    key('f')
    assert 'Professor Bruno' in page.inner_text('#score')
    # Neither the seats nor the front of the stage let anyone through.
    assert js("[[0,3],[10,3],[-10,3],[0,-5.8]].every(([x,z])=>sim.isBlocked(x,z,.4))")
    key('Escape')
    assert js("!sim.state.activity&&sim.state.near?.id==='salomon'")
    js("sim.teleport(39.8,-31.3,0);sim.updateLocation()")
    assert 'Enter Salomon DECI' in page.inner_text('#inspect')
    assert not errors, errors
    print('Salomon DECI: found by search, five slides, a walk to the stage and a lecture')


def terrace(page, errors):
    js = page.evaluate
    js("sim.teleport(284.6,-31.4,0)")
    got = js(WALK, [[[287, -34], [289.6, -37.4], [292.4, -40.9]], 300])
    assert got[0] and got[3] > .4, ('up the steps to the doors of the CIT', got)
    got = js(WALK, [[[297, -37], [300.5, -37.5]], 300])
    assert got[0] and got[3] > 1, ('along the terrace', got)
    # The rail keeps walkers on it.
    assert not js(WALK, [[[300.5, -31.5]], 60])[0]
    js("sim.keys.delete('KeyW')")
    finds = js("""()=>{const all=sim.allFinds(),find=w=>all.filter(f=>(f.name+' '+f.words).toLowerCase().includes(w)).map(f=>f.name);
      return [find('mobius'),find('mochamp'),find('infinite'),find('america one')]}""")
    assert [f[0] if f else None for f in finds] == ['Infinite Possibility', 'MoChamp', 'Infinite Possibility', 'America One'], finds
    # MoChamp stays open below its boards.
    assert js("[158,161,164,167,170].every(x=>!sim.isBlocked(x,-416.05,.5))")
    assert not errors, errors
    print('The steps and terrace of the Watson CIT, the sundial, America One and MoChamp are found and open')


def arch(page, errors):
    """Through the arch at Faunce House both ways, in at the campus center's doors, and up to the doors of Granoff."""
    js = page.evaluate
    for path in ([[27.3, -60], [27.5, -71], [27.3, -84]], [[28.2, -76], [28.2, -66], [27.3, -57]]):
        js("([x,z])=>sim.teleport(x,z,0)", [27.3, -56] if path[0][1] == -60 else [27.3, -85])
        got = js(WALK, [path, 200])
        assert got[0] and got[3] < .1, ('through the arch', got)
    js("sim.teleport(27.6,-73.5,0)")
    js(WALK, [[[23.8, -73.5]], 60])
    js("sim.keys.delete('KeyW');sim.updateLocation()")
    x, y = js("[sim.player.x,sim.player.y]")
    assert 24.8 < x < 25.4 and .4 < y < .7, ('on the step at the doors', x, y)
    assert 'Blue Room' in page.inner_text('#inspect')
    page.keyboard.press('f')
    page.click('#visitHere, #placeDone') if js("!!sim.state.panel") else None
    js("sim.closePanel();sim.state.activity&&sim.endActivity()")
    # Nobody walks through the glass or the posters, and a glider lands on the roof.
    assert js("[[23.4,-68],[31.2,-71],[24.2,-73.5]].every(([x,z])=>sim.isBlocked(x,z,.4))")
    assert js("sim.webFloor(27.3,-71,1e6)-sim.elevation(27.3,-71)") > 9
    js("sim.teleport(146,-219,0)")
    got = js(WALK, [[[153.6, -218.9]], 200])
    assert got[0], ('to the doors of Granoff', got)
    js("sim.keys.delete('KeyW')")
    # Its two halves stand at different heights.
    high = js("[[165,-224],[165,-206]].map(([x,z])=>sim.webFloor(x,z,1e6))")
    assert 2 < high[0] - high[1] < 3, high
    assert not errors, errors
    print('The arch at Faunce House and the doors of Granoff passed')


def life(page, errors):
    """The stairs beside Sidney Frank Hall, up and down, and its doors on The Walk."""
    js = page.evaluate
    js("sim.teleport(131,-282.8,0)")
    top = js("[sim.elevation(111,-282.5),sim.elevation(131,-282.8)]")
    assert js(WALK, [[[111, -282.5]], 300])[0] and js(WALK, [[[131, -282.8]], 300])[0], 'the stairs at Sidney Frank Hall'
    assert abs(top[0] - top[1]) > 2, top
    got = js(WALK, [[[134.5, -294], [137.6, -293.9]], 300])
    assert got[0], ('to the doors of Sidney Frank Hall', got)
    js("sim.keys.delete('KeyW')")
    assert not errors, errors
    print('The stairs and doors of Sidney Frank Hall passed')


def finder(b):
    """The labelled button and the / key open the map ready to type; on a phone the results stay above its keyboard."""
    page, errors = test_page(b, 1280, 720)
    js = page.evaluate
    assert page.inner_text('#findPlace').replace('\xa0', ' ').strip() == 'Find a place' and 'Map' in page.inner_text('#hints')
    page.keyboard.press('/')
    assert js("document.activeElement.id") == 'search' and page.input_value('#search') == ''
    page.keyboard.type('mochamp')
    assert 'MoChamp' in page.inner_text('#destination h2')
    page.click('#travel')
    assert not js("sim.state.panel") and js("Math.hypot(sim.player.x-157.2,sim.player.z+416)") < 12
    page.keyboard.press('Shift+Slash')
    assert js("sim.state.panel") != 'map' and js("sim.state.panel")
    page.keyboard.press('Escape')
    page.keyboard.press('m')
    assert js("document.activeElement.id") != 'search' and not page.locator('.finding').count()
    page.keyboard.press('Escape')
    for w, h in ((390, 844), (375, 667), (320, 568)):
        page.set_viewport_size(dict(width=w, height=h))
        page.click('#findPlace')
        page.fill('#search', 'infinite')
        low = js("document.querySelector('#places').getBoundingClientRect().bottom")
        assert low < h * .5, (w, h, low)
        assert js("document.querySelector('#plan').clientHeight") > 90, (w, h)
        page.keyboard.press('Escape')
    assert not errors, errors
    print('Find a place: button, / key, travel and phones')


if __name__ == '__main__':
    with sync_playwright() as p:
        for part in (room, terrace, arch, life):
            b = browser(p)
            try:
                part(*test_page(b))
            finally:
                b.close()
        b = browser(p)
        finder(b)
        b.close()
