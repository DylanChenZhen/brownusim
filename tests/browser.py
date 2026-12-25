"""Smoke test the actual compiled HTML in a touch browser, with no instrumentation."""
from preview import browser,load,root,sync_playwright
from pathlib import Path
import tempfile
VIEWPORTS=[(320,568),(375,667),(390,844),(430,932),(568,320),(667,375),(844,390),(768,1024),(1024,768),(1280,720),(390,844)]

def resize_to(page,width,height):
    # The new size reaches the page, two frames draw and any CSS transitions it started finish.
    page.set_viewport_size(dict(width=width,height=height))
    page.wait_for_function("([w,h])=>innerWidth===w&&innerHeight===h",arg=[width,height])
    page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
    page.wait_for_function("()=>!document.getAnimations().some(a=>a instanceof CSSTransition&&a.playState==='running')")

def check_viewport(page,width,height):
    resize_to(page,width,height)
    conflicts=page.evaluate("""()=> {
        const boxes=[...document.querySelectorAll('#hud button,#pad,#hints')]
          .filter(b=>!b.closest('#mini')||b.id==='minimap'||b.id==='findPlace')
          .filter(b=>b.offsetWidth&&b.offsetHeight)
          .map(b=>[b.id||b.title,b.getBoundingClientRect()]);
        const fail=[];
        boxes.forEach(([id,b],i)=>{
          if(b.left<0||b.top<0||b.right>innerWidth+.1||b.bottom>innerHeight+.1)fail.push(id+' outside');
          boxes.slice(i+1).forEach(([key,r])=>{
            if(id==='minimap'&&key==='findPlace')return;
            if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>3&&
               Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>3)fail.push(id+' / '+key);
          })
        });
        return fail;
    }""")
    assert not conflicts,(width,height,conflicts)
    print(width,height,'HUD clear')

def check_event(page,width,height):
    # The event title with its live timer, the tools and the route chip stay on screen and apart.
    resize_to(page,width,height)
    conflicts=page.evaluate("""()=>{
        const boxes=[...document.querySelectorAll('.eventTitle,#eventTools button,#route')].map(b=>[b.id||b.className,b.getBoundingClientRect()]);
        const fail=[];
        boxes.forEach(([id,b],i)=>{
          if(b.left<0||b.top<0||b.right>innerWidth+.1||b.bottom>innerHeight+.1)fail.push(id+' outside');
          boxes.slice(i+1).forEach(([key,r])=>{if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>0&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>0)fail.push(id+' / '+key)});
        });
        const t=document.getElementById('timer');
        if(!t||!/^\\d+\\.\\d s( · (Gold|Silver|Bronze) \\d+\\.\\d s)?$/.test(t.textContent))fail.push('timer '+t?.textContent);
        return fail;
    }""")
    assert not conflicts,(width,height,conflicts)

def smoke(b):
    page=load(b,390,844,True)
    page.set_default_timeout(10000)
    failures=[]
    page.on('pageerror',lambda e:failures.append(str(e)))
    crashes=[]  # Frame errors are logged, not thrown. Only the crash test below expects them.
    page.on('console',lambda m:m.type=='error' and m.text.startswith('Frame error') and crashes.append(m.text))
    assert page.locator('#hints').is_visible() and 'Stick to move' in page.inner_text('#hints'),'touch hints on load'
    assert page.locator('#goalGo').is_visible() and 'Tour Brown' in page.inner_text('#goalGo'),'tour suggestion on load'
    for w,h in VIEWPORTS:
        check_viewport(page,w,h)
    tap=page.tap
    before=page.evaluate("document.getElementById('miniCanvas').toDataURL()")
    pad=page.locator('#pad').bounding_box()
    page.mouse.move(pad['x']+50,pad['y']+12)
    page.mouse.down()
    page.wait_for_timeout(680)
    page.mouse.up()
    after=page.evaluate("document.getElementById('miniCanvas').toDataURL()")
    assert after!=before
    page.wait_for_function("()=>document.getElementById('hints').classList.contains('fade')",timeout=5000)
    print('Joystick moved player, hints faded')
    tap('#jump')
    tap('#emote')
    for i,label in ((1,'Ring bell'),(2,'Sound horn'),(3,None),(0,'Wave')):
        tap('[data-mode="%d"]'%i)
        assert page.locator('[data-mode="%d"]'%i).get_attribute('aria-pressed')=='true'
        if i==0:  # Bruno let go of the glider. If it had climbed far enough, he falls first.
            page.wait_for_function("()=>!document.body.classList.contains('flying')")
        assert page.locator('#emote').is_visible()==bool(label) and page.locator('#descend').is_visible()==(i==3)
        if label:
            assert page.get_attribute('#emote','aria-label')==label
            tap('#emote')
    tap('#minimap')
    page.fill('#search','SciLi')
    tap('#waypoint')
    # The waypoint chip is rebuilt as the route updates; tap it once it is on screen and settled.
    page.wait_for_selector('#stopNav',state='visible')
    page.wait_for_function("()=>document.getElementById('stopNav')?.textContent.includes('SciLi')")
    page.locator('#stopNav').tap(timeout=15000)
    page.wait_for_function("()=>!document.getElementById('stopNav')||document.getElementById('marker').hidden")
    tap('#minimap')
    page.fill('#search','Faunce')
    tap('#travel')
    page.wait_for_selector('#inspect')
    tap('#inspect')
    tap('#placeDone')
    print('Touch map, waypoint & fast travel passed')
    tap('#audio')
    tap('#weather')
    tap('[data-season=Spring]')
    tap('[data-hour="18"]')
    tap('#enjoy')
    assert '6:00 PM' in page.locator('#weather').inner_text()
    tap('#photo')
    tap('#selfie')
    with page.expect_download() as dl:
        tap('#capture')
    data=Path(dl.value.path()).read_bytes()
    assert data[:4]==b'\x89PNG' and len(data)>12000
    print('Postcard',dl.value.suggested_filename,len(data))
    tap('#back')
    tap('#events')
    tap('[data-event="0"]')
    tap('#beginEvent')
    for w,h in VIEWPORTS:
        check_event(page,w,h)
    print('Event HUD with timer fits every viewport')
    tap('#endEvent')
    # On touch the drum is tapped: no keyboard key on it or in the instructions.
    tap('#events')
    tap('[data-event="3"]')
    assert 'Tap Kick for the round ones and Snare for the square ones' in page.inner_text('.instructions')
    tap('#beginEvent')
    assert [page.inner_text(s).strip() for s in ('#drum','#snare')]==['Kick','Snare'] and not page.locator('.drums kbd').count()
    tap('#endEvent')
    tap('#journal')
    tap('#study')
    tap('[data-study="jos"]')
    tap('#fieldwork')
    tap('#startShift')
    # Read the tickets and build what they say, order after order, by touch alone. A dish seen before is known by heart.
    fill=[page.inner_text('#fill%d'%i).strip() for i in range(5)];known={}
    while page.locator('#shift').count():
        # In one read: the counter can change between two. Each lamp of the griddle tells how its chicken is doing.
        seen=page.evaluate("""()=>{const t=document.querySelector('.ticket.on');return {name:t?.querySelector('strong')?.innerText,
          stack:[...t?.querySelectorAll('.stack i')||[]].map(e=>[e.innerText.replace('✓','').trim(),e.classList.contains('done')]),grill:[...document.querySelectorAll('#grill b')].map(b=>b.className)}}""")
        if not seen['name']:page.wait_for_timeout(60);continue
        names=[n for n,_ in seen['stack']]
        if '?' not in names:known[seen['name']]=names
        on=sum(d for _,d in seen['stack'])
        if on>=len(names):continue
        if 'bad' in seen['grill'] or not any(c in ('raw','ok') for c in seen['grill']):move='#grill'
        else:
            move='#fill%d'%fill.index(known[seen['name']][on])
            if move=='#fill1' and 'ok' not in seen['grill']:page.wait_for_timeout(60);continue
        try:page.tap(move,timeout=1500)
        except Exception:assert not page.locator('#shift').count()
    tap('#doneCourse')
    old=page.evaluate("JSON.parse(localStorage.getItem('brunos-brown-v1'))")
    assert 'jos' in old['courses'] and 'faunce' in old['visited']
    page.reload()
    page.wait_for_selector('#loading',state='hidden')
    new=page.evaluate("JSON.parse(localStorage.getItem('brunos-brown-v1'))")
    assert old==new,(old,new)
    print('Progress restored')
    tap('#options')
    page.select_option('#quality','Low')
    tap('#resetProgress')
    assert page.locator('#overlay').is_visible() and 'again' in page.inner_text('#resetProgress')
    tap('#resetProgress')
    reset=page.evaluate("JSON.parse(localStorage.getItem('brunos-brown-v1'))")
    assert reset['courses']==reset['stamps']==reset['bears']==[] and reset['quality']=='Low' and reset['sound']==old['sound'],reset
    tap('#journal')
    assert '0 / 6' in page.inner_text('.stats')
    tap('#dismiss')
    print('Progress reset')
    page.evaluate("""localStorage.setItem('brunos-brown-v1',JSON.stringify({visited:null,stamps:'x',bears:[1,'bear0','bear0','nope'],
      courses:{},outfit:2,quality:'Ultra',best:[],sound:'yes',lookSpeed:'fast'}))""")
    page.reload()
    page.wait_for_selector('#loading',state='hidden')
    tap('#journal')
    assert '1 / 4' in page.inner_text('.stats')
    assert page.get_attribute('[data-outfit="0"]','aria-pressed')=='true'
    tap('#dismiss')
    page.evaluate("localStorage.setItem('brunos-brown-v1','{not json')")
    # From here the page runs on a controllable clock, so the reload offer's five-second wait can be skipped.
    page.clock.install()
    page.reload()
    page.wait_for_selector('#loading',state='hidden')
    print('Corrupt saves load')
    page.evaluate("window.lose=document.getElementById('scene').getContext('webgl2').getExtension('WEBGL_lose_context');lose.loseContext()")
    page.wait_for_selector('#glLost',state='visible')
    assert 'Graphics paused' in page.inner_text('#glLost') and not page.locator('#reloadGame').count()
    page.clock.fast_forward(5000)
    page.wait_for_selector('#reloadGame',timeout=3000)
    page.evaluate("lose.restoreContext()")
    page.wait_for_selector('#glLost',state='hidden')
    # Several frames after the restore, enough for paced ones to draw.
    page.evaluate("()=>new Promise(done=>{let n=8;const next=()=>--n?requestAnimationFrame(next):done();requestAnimationFrame(next)})")
    print('Context loss notice, reload offer and restore passed')
    assert not crashes,crashes
    # A frame that throws is logged and the loop carries on; repeated failures offer a reload.
    page.evaluate("""()=>{window.frameCount=0;window.boom=0;const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>raf(t=>{if(f.name==='frame')frameCount++;f(t)});
      Object.defineProperty(document,'hidden',{configurable:true,get(){if(boom>0){boom--;throw new Error('boom')}return false}})}""")
    page.wait_for_function('()=>frameCount>2')
    # Frame pacing may skip a few callbacks between drawn frames: wait for the throws, then a few more frames.
    page.evaluate('boom=1;frameCount=0')
    page.wait_for_function('()=>boom===0&&frameCount>5')
    assert len(crashes)==1 and 'boom' in crashes[0] and page.locator('#glLost').is_hidden(),crashes
    page.evaluate('boom=6')
    page.wait_for_selector('#glLost',state='visible')
    assert 'Something went wrong' in page.inner_text('#glLost') and page.locator('#reloadGame').is_visible()
    page.evaluate('frameCount=0');page.wait_for_function('()=>boom===0&&frameCount>5')
    assert len(crashes)==7,crashes
    page.click('#keepPlaying');assert page.locator('#glLost').is_hidden()
    print('Frame errors keep the loop running and offer a reload')
    assert not failures, failures
    print('Browser checks passed.')

def startup(b):
    context=b.new_context()
    page=context.new_page()
    page.add_init_script("""new MutationObserver(()=>{const l=document.getElementById('loading');
      if(l&&l.hidden&&!window.hiddenAt)window.hiddenAt=performance.now()}).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']})""")
    page.goto((root/'index.html').as_uri())
    page.wait_for_selector('#loading',state='hidden',timeout=12000)
    paint,hidden=page.evaluate("[performance.getEntriesByName('first-contentful-paint')[0]?.startTime,window.hiddenAt]")
    assert paint is not None and hidden and paint<hidden,(paint,hidden)
    print('Loading screen painted at %.0f ms, game shown at %.0f ms'%(paint,hidden))
    page=context.new_page()
    page.add_init_script("window.matchMedia=()=>{throw new Error('startup failure')}")
    page.goto((root/'index.html').as_uri())
    page.wait_for_selector('#resetSave')
    assert 'Something went wrong' in page.inner_text('#loading')
    page.evaluate("localStorage.setItem('brunos-brown-v1','{}')")
    with page.expect_navigation():
        page.click('#resetSave')
    page.wait_for_selector('#resetSave')
    assert page.evaluate("localStorage.getItem('brunos-brown-v1')") is None
    print('Startup failure offers a reset')
    page=context.new_page()
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>raf(t=>{if(f.name==='frame')throw new Error('first frame failure');f(t)})""")
    page.goto((root/'index.html').as_uri())
    page.wait_for_selector('#resetSave')
    print('First-frame failure offers a reset')

if __name__=='__main__':
    with sync_playwright() as p:
        for test in (startup,smoke):
            b=browser(p)  # A single-process browser holds one context.
            test(b)
            b.close()
