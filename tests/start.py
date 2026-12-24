"""The title page: every button, the dressing room and back, saved progress, mouse, keys, gamepad and touch, the sizes
of the layout tests, addresses that skip it, reduced motion, and that leaving it frees what it used."""
import json
import re
from preview import GREEN, browser, root, sync_playwright
from sim import test_page

SAVE = 'brunos-brown-v1'
SIZES = [(1280, 720), (1920, 1080), (1024, 768), (768, 1024), (390, 844), (844, 390), (320, 568), (568, 320), (360, 640), (667, 375)]
SITE = 'https://campus.example'


def open_page(b, w=1280, h=720, phone=False, save=None, address='', site=None):
    # A context gives another page of its own: a single-process browser holds only one.
    page = b.new_page(**(dict(viewport=dict(width=w, height=h), has_touch=phone, is_mobile=phone) if hasattr(b, 'new_context') else {}))
    page.errors = []
    page.set_default_timeout(12000)
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and page.errors.append(m.text))
    if save is not None:
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (SAVE, SAVE, json.dumps(json.dumps(save))))
    if site:
        page.route('**/*', lambda r: r.fulfill(status=200, content_type='text/html; charset=utf-8', body=site) if r.request.resource_type == 'document' else r.abort())
        page.goto(SITE + '/' + address)
    else:
        page.goto((root / 'index.html').as_uri() + address)
    page.wait_for_selector('#loading', state='hidden')
    return page


focus = lambda page: page.evaluate("document.activeElement.id||document.activeElement.tagName")
text = lambda page, s: ' '.join(page.inner_text(s).split())


def on_title(page):
    return page.locator('#title').is_visible() and not page.locator('#hud').is_visible()


def in_game(page):
    page.wait_for_selector('#title', state='hidden')
    assert page.locator('#modes').is_visible() and focus(page) == 'scene', focus(page)


def buttons(b):
    page = open_page(b)
    assert on_title(page) and page.get_by_role('heading', name='Bruno’s Brown').count() == 1
    # First the button to play, then the rest in reading order, each with a name.
    names = page.evaluate("[...document.querySelectorAll('#title button')].map(b=>b.getAttribute('aria-label')||b.textContent.trim())")
    assert [re.sub(' Enter$', '', n) for n in names] == ['Play', 'Customize Bruno', 'Play online', 'Leaderboards', 'Tour campus', 'Settings', 'Sound off'], names
    assert focus(page) == 'titlePlay' and 'bear' in text(page, '#titleSay')
    for button, title in (('titleLook', 'Dressing room'), ('titleOnline', 'Explore together'), ('titleBoards', 'Leaderboards'), ('titleSettings', 'Settings & controls')):
        page.click('#' + button)
        assert page.inner_text('#panelTitle') == title and page.evaluate("document.getElementById('title').inert")
        page.keyboard.press('Escape')
        assert page.locator('#overlay').is_hidden() and on_title(page) and focus(page) == button, (button, focus(page))
    # Sound is off until asked for, and the button says which it is.
    assert page.get_attribute('#titleSound', 'aria-pressed') == 'false'
    page.click('#titleSound')
    assert text(page, '#titleSound') == 'Sound on' and page.get_attribute('#titleSound', 'aria-pressed') == 'true'
    page.click('#titleSound')
    # Time and season are chosen in the game, not here.
    assert not page.locator('#title canvas').count()
    page.click('#titlePlay')
    in_game(page)
    assert re.search(r'3:3\d PM', text(page, '#weather')) and page.locator('#hints').is_visible() and not page.locator('#hints.fade').count()
    assert text(page, '#location') == 'Main Green'
    # Settings brings it back, and Continue returns to the same place and way of getting about.
    page.keyboard.press('2');page.keyboard.down('w');page.wait_for_timeout(900);page.keyboard.up('w');page.wait_for_timeout(700)
    page.keyboard.press('h');page.click('#toTitle')
    assert on_title(page) and text(page, '#titlePlay').startswith('Continue') and 'Where you left off: ' in text(page, '#titleSay')
    page.click('#titleSettings')
    assert not page.locator('#toTitle').count()
    page.keyboard.press('Escape')
    page.keyboard.press('Escape')
    assert on_title(page), 'Escape has nothing to close here'
    page.click('#titlePlay')
    in_game(page)
    assert page.locator('[data-mode="1"][aria-pressed=true]').count() == 1
    # The tour starts from here and ends on the Green, not back on the page.
    page.keyboard.press('h');page.click('#toTitle');page.click('#titleTour')
    page.wait_for_selector('#tourTitle')
    assert not page.locator('#title').is_visible()
    page.click('#endEvent')
    assert page.locator('#modes').is_visible() and not page.locator('#title').is_visible()
    # So does "Go to Main Green".
    page.keyboard.press('h');page.click('#toTitle');page.click('#titleSettings');page.click('#respawn')
    in_game(page)
    assert not page.errors, page.errors
    print('Title page: every button, coming back, and the way into the game passed')


def saved(b):
    page = open_page(b, save=dict(visited=['main', 'sayles', 'scili'], stamps=[0, 2], motion=False))
    say = text(page, '#titleSay')
    assert text(page, '#titlePlay').startswith('Continue') and 'Sciences Library' in say or 'SciLi' in say, say
    assert '2 of 6 traditions' in say and '3 of ' in say, say
    # Without motion Play goes in at once.
    page.click('#titlePlay')
    assert page.evaluate("document.getElementById('title').hidden") and focus(page) == 'scene'
    # Erasing progress from here makes it a first visit again.
    page.reload();page.wait_for_selector('#loading', state='hidden')
    page.click('#titleSettings');page.click('#resetProgress');page.click('#resetProgress')
    assert text(page, '#titlePlay').startswith('Play'), text(page, '#titlePlay')
    assert not page.errors, page.errors
    print('Saved progress on the title page passed')


def keys(b):
    page = open_page(b)
    walk = []
    for key in ('ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowUp', 'ArrowLeft', 'ArrowLeft'):
        page.keyboard.press(key);walk.append(focus(page))
    assert walk[:2] == ['titleLook', 'titleOnline'] and walk[2] in ('titleSettings', 'titleSound') and walk[4] == walk[3] and walk[-1] == 'titlePlay', walk
    ring = page.evaluate("getComputedStyle(document.activeElement).outlineStyle")
    assert ring == 'solid', 'the button in focus is marked'
    # Tab stays on the page and Enter presses what is in focus.
    page.keyboard.press('Tab');assert focus(page) == 'titleLook'
    page.keyboard.press('Enter');assert page.inner_text('#panelTitle') == 'Dressing room'
    page.keyboard.press('Escape');assert focus(page) == 'titleLook'
    page.evaluate("document.activeElement.blur()")
    page.keyboard.press('m');page.keyboard.press('2');assert on_title(page) and page.locator('#overlay').is_hidden(), 'game keys wait'
    # Enter plays from anywhere. W cuts the camera's move short and walks at once.
    page.keyboard.press('Enter');page.wait_for_timeout(120)
    assert page.locator('#title.leaving').count() == 1
    page.keyboard.down('w');assert page.evaluate("document.getElementById('title').hidden")
    page.wait_for_timeout(300);page.keyboard.up('w')
    page.wait_for_selector('#hints.fade', state='attached')
    assert not page.errors, page.errors
    print('Title page by keyboard passed')


def touch(b):
    page = open_page(b, 390, 844, True)
    assert 'Enter' not in text(page, '#titlePlay')
    page.tap('#titleBear');assert on_title(page)
    page.tap('#titleLook');page.tap('#surprise');page.tap('#wardrobeDone')
    assert on_title(page)
    page.tap('#titlePlay');page.wait_for_selector('#title', state='hidden')
    assert page.locator('#pad').is_visible()
    assert not page.errors, page.errors
    print('Title page by touch passed')


def sizes(b):
    page = open_page(b, 390, 844, True, save=dict(visited=['main', 'riverwalk'], stamps=[0, 1, 2, 3, 4, 5], motion=False))
    for w, h in SIZES:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_function('([w,h])=>innerWidth===w&&innerHeight===h', arg=[w, h])
        page.wait_for_timeout(120)
        bad = page.evaluate("""()=>{
          const out=[],all=[...document.querySelectorAll('#title button,#titleSay')].map(e=>[e.id,e.getBoundingClientRect(),e]);
          const name=titleName.getBoundingClientRect(),page=titlePage.getBoundingClientRect(),bear=titleBear.getBoundingClientRect();
          all.forEach(([id,r,e],i)=>{
            if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)out.push(id+' outside');
            if(e.scrollWidth>e.clientWidth+1&&e.tagName==='BUTTON')out.push(id+' is cut');
            if(r.top<name.bottom-1)out.push(id+' over the lettering');
            if(e.tagName==='BUTTON'&&(r.height<43||r.width<43))out.push(id+' is small '+r.width+' '+r.height);
            all.slice(i+1).forEach(([k,q])=>{if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)out.push(id+' / '+k)});
            // Bruno may stand on the paper but not on the words.
            if(Math.min(r.right,bear.right-bear.width*.14)-Math.max(r.left,bear.left+bear.width*.14)>0&&Math.min(r.bottom,bear.bottom)-Math.max(r.top,bear.top)>5)out.push(id+' behind Bruno');
          });
          if(bear.height<innerHeight*.28||bear.bottom>innerHeight||bear.right>innerWidth+1)out.push('Bruno '+bear.height);
          return out}""")
        assert not bad, (w, h, bad)
        print(w, h, 'title page clear')
    assert not page.errors, page.errors


def skip(browser):
    b = browser.new_context(viewport=dict(width=1280, height=720))
    for address in (GREEN, '#anything'):
        page = open_page(b, address=address)
        assert page.locator('#title').is_hidden() and page.locator('#modes').is_visible(), address
        page.close()
    # On the site, the button leads to the panel that the campus's own button opens, and joining goes into the game.
    from package_site import site_page
    import build
    html = site_page(build.bundle())
    page = open_page(b, site=html)
    page.route_web_socket('**/api/campus', lambda ws: ws.on_message(lambda m: ws.send('{"campus":1,"slot":0,"peers":[]}')))
    assert on_title(page)
    page.click('#titleOnline');page.click('#goOnline');in_game(page)
    page.wait_for_function("()=>document.getElementById('friendCount')?.textContent==='1'")
    page.close()
    page = b.new_page();page.set_default_timeout(12000)
    page.route('**/*', lambda r: r.fulfill(status=200, content_type='text/html; charset=utf-8', body=html))
    page.route_web_socket('**/api/campus', lambda ws: ws.on_message(lambda m: ws.send('{"campus":1,"slot":0,"peers":[]}')))
    page.goto(SITE + '/#online')
    page.wait_for_function("()=>document.getElementById('friendCount')?.textContent==='1'")
    assert page.locator('#title').is_hidden() and page.url == SITE + '/'
    page.close()
    # A group on the local network.
    from serve import Campus, shared_page
    c = Campus()
    page = b.new_page();page.set_default_timeout(12000)
    page.route('**/*', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(c.update(r.request.post_data_json)))
               if r.request.url.endswith('/campus') else r.fulfill(status=200, content_type='text/html; charset=utf-8', body=shared_page(c)))
    page.goto(SITE + '/');page.wait_for_selector('#loading', state='hidden')
    assert on_title(page) and text(page, '#titleOnline') == 'Play together'
    page.click('#titleOnline');page.click('#join')
    page.wait_for_selector('#leave')
    assert page.locator('#title').is_hidden() and len(c.peers) == 1
    page.close()
    # A downloaded copy goes to the site.
    page = open_page(b);sent = []
    page.route('https://**/*', lambda r: (sent.append(r.request.url), r.fulfill(status=200, content_type='text/html', body='the site')))
    page.click('#titleOnline');page.click('#goOnline');page.wait_for_url('https://**/#online')
    assert sent and sent[0].startswith('https://brownusim.vercel.app/'), sent
    page.close()
    # Without WebGL the loading page still says what to do.
    page = b.new_page();page.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    page.goto((root / 'index.html').as_uri());page.wait_for_function("()=>document.getElementById('loading').textContent.includes('WebGL 2 is needed')")
    assert page.locator('#loading').is_visible() and page.locator('#title').is_hidden()
    print('Addresses that skip the title page, and going online from it, passed')


def bear(page, errors):
    js = page.evaluate
    # A gamepad: the D-pad and the stick move, A presses, and A plays when nothing is in focus.
    js("""()=>{window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
      window.press=i=>{pad.buttons[i].pressed=true;sim.pollPad();pad.buttons[i].pressed=false;sim.pollPad()};
      window.tick=n=>{window.T0??=performance.now();for(let i=0;i<n;i++)sim.frame(T0+=33.4)}}""")
    js("tick(30)")
    js("press(15)");assert focus(page) == 'titleLook' and 'A' == page.inner_text('#titlePlay kbd')
    js("pad.axes[0]=1;sim.pollPad();pad.axes[0]=0;sim.pollPad()");assert focus(page) == 'titleOnline'
    js("press(14)");js("press(0)");assert page.inner_text('#panelTitle') == 'Dressing room'
    # The new look is on the big Bruno as soon as the dressing room closes, and he is glad of it.
    js("sim.setLook('fur',5);sim.setLook('top',2);press(1);tick(2)")
    assert on_title(page) and focus(page) == 'titleLook'
    assert js("sim.bruno.look.fur===5&&sim.bruno.look.top===2&&sim.bruno.feeling==='glad'"), 'the new look'
    # He keeps to his mark on the page while the camera drifts, faces the reader and looks where the pointer is.
    look = """()=>{const v=sim.avatar.position.clone().project(sim.camera),r=titleBear.getBoundingClientRect(),d=Math.atan2(sim.avatar.position.x-sim.camera.position.x,sim.avatar.position.z-sim.camera.position.z);
      return {x:(v.x+1)/2*innerWidth-r.left-r.width/2,y:(1-v.y)/2*innerHeight-r.bottom,eye:sim.camera.position.toArray(),turn:Math.cos(sim.avatar.rotation.y-d),head:sim.bruno.head.rotation.y,near:sim.camera.near}}"""
    js("tick(200)");first = js(look);js("tick(200)");later = js(look)
    for at in (first, later):
        assert abs(at['x']) < 2 and abs(at['y']) < 2 and at['turn'] > .8, at
    assert abs(first['eye'][2] - later['eye'][2]) > .02, 'the camera drifts'
    page.mouse.move(20, 300);js("tick(40)");left = js(look)['head']
    page.mouse.move(1270, 300);js("tick(40)");right = js(look)['head']
    assert left < right - .3, (left, right)
    # Nothing nearer than he is can stand in the way, and the page has the paper and the letters in two draws.
    assert js("(()=>{let n=0;sim.campus.parent.traverse(o=>{if(o.isMesh&&(o.renderOrder===7||o.renderOrder===8))n++});return n})()") == 2
    # Opening and leaving again and again leaves nothing behind, and puts everything back.
    r = js("""()=>{
      const count=()=>{const i=sim.renderer.info;let objects=0;sim.campus.parent.traverse(()=>objects++);return {geometries:i.memory.geometries,textures:i.memory.textures,programs:i.programs.length,objects,elements:document.querySelectorAll('*').length}};
      sim.endTitle();tick(3);const counts=[];
      for(let i=0;i<5;i++){sim.teleport(60,-20,1.1,i%2);tick(2);window.stood=[sim.player.x,sim.player.z];sim.openTitle();tick(30);sim.leaveTitle();tick(60);if(sim.state.title)throw Error('still there');counts.push(count())}
      let order=0;sim.avatar.traverse(o=>order+=o.renderOrder);
      return {counts,order,near:sim.camera.near,off:Math.hypot(sim.player.x-stood[0],sim.player.z-stood[1]),mode:sim.state.mode,yaw:sim.state.yaw,locked:sim.state.locked,white:sim.bruno.suit.color.getHex()}}""")
    assert r['counts'][1] == r['counts'][3] and r['counts'][2] == r['counts'][4], r['counts']
    assert r['order'] == 0 and r['near'] == .32 and r['off'] < .01 and r['mode'] == 0 and abs(r['yaw'] - 1.1) < 1e-6 and not r['locked'] and r['white'] == 0xffffff, r
    # Reduced motion: the picture holds still and Play is at once. Low detail draws the page too.
    js("sim.prefs.motion=false;sim.openTitle();tick(3)");first = js(look);js("tick(90)");later = js(look)
    assert first['eye'] == later['eye'] and first['head'] == later['head'], (first, later)
    js("sim.prefs.quality='Low';sim.qualityChanged();tick(3);sim.leaveTitle()");assert js("!sim.state.title&&!sim.state.locked")
    # An event started from the page returns to where he really was.
    js("sim.teleport(60,-20,1.1);tick(2);window.stood=[sim.player.x,sim.player.z];sim.openTitle();tick(2);sim.beginEvent(0);tick(2);sim.endActivity();tick(2)")
    assert js("Math.hypot(sim.player.x-stood[0],sim.player.z-stood[1])") < .01 and js("!sim.state.title")
    assert not errors, errors
    print('Bruno on the title page, gamepad, leaks and reduced motion passed')


if __name__ == '__main__':
    with sync_playwright() as p:
        for test in (buttons, saved, keys, touch, sizes, skip, lambda b: bear(*test_page(b, 1280, 720, csp=True, title=True))):
            b = browser(p)
            try:
                test(b)
            finally:
                b.close()
