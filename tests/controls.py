"""Play the activities from the keyboard, a gamepad and touch: labels, focus, announcements and reduced motion."""
import re
from sim import test_page, browser, sync_playwright

TOUR,WATERFIRE,BAND,CLASS_PHOTO=-2,-3,-4,-5
ROOMS=['sayles','faunce','hay','lindemann','salomon','ladd','museum','jos','stadium','recital']
ACTIVITIES=[TOUR,0,1,2,3,4,5,WATERFIRE,BAND,CLASS_PHOTO]+ROOMS
FOCUS="(e=>(e.id||e.dataset.event||e.dataset.note||e.dataset.layer||e.dataset.peer||e.dataset.sky||e.tagName)+(e.disabled?' disabled':'')+(e!==document.body&&!e.offsetWidth?' hidden':''))(document.activeElement)"
# Every name, tooltip and caption on the controls of an activity, or in a briefing.
NAMES="""root=>[...document.querySelectorAll(root+' button,'+root+' [id=howTo],'+root+' [id=drawHint],'+root+' [id=aimMsg]')]
  .flatMap(e=>[e.title,e.getAttribute('aria-label'),e.innerText]).filter(Boolean)"""
KEYBOARD=re.compile(r'\((Esc|[C-WZ]|(Left|Right) arrow)\)|\bSpace\b|arrow keys?|\bShift\b|\bW, A\b|← and →')
PAD=re.compile(r'D-pad|\bstick\b|\b(LB|RB|RT|L3|R3)\b|\(Back\)')

def begin(js,a):
    js("a=>typeof a==='string'?sim.beginEvent(-1,undefined,a):sim.beginEvent(a)",a)

def gamepad(js):
    js("""()=>{window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>window.pad?[pad]:[]});
      window.press=i=>{pad.buttons[i].pressed=true;sim.pollPad();if(window.pad){pad.buttons[i].pressed=false;sim.pollPad()}}}""")
    return lambda i:js('i=>press(i)',i)

def labels(page,js):
    js("sim.prefs.stamps=[5]")
    for a in ACTIVITIES:
        begin(js,a)
        seen={}
        for kind in ('keyboard','gamepad','touch','keyboard'):
            js("k=>sim.inputKind(k)",kind)
            names=js(NAMES,'#activityHUD');text=' | '.join(names)
            assert names and all(names),(a,kind)
            if kind!='keyboard':assert not KEYBOARD.search(text),(a,kind,text)
            if kind!='gamepad':assert not PAD.search(text),(a,kind,text)
            assert js("document.querySelectorAll('#activityHUD [data-pad]').length>0")==(kind=='gamepad'),(a,kind)
            assert kind not in seen or seen[kind]==names,(a,'back to the keyboard')
            seen[kind]=names
            leave=js("document.getElementById('endEvent').title")
            assert leave.endswith({'keyboard':'(Esc)','gamepad':'(B)','touch':leave}[kind]),leave
            scene=page.get_attribute('#scene','aria-label')
            assert '3D campus' not in scene and ('Press Escape' in scene)==(kind=='keyboard') and ('Press B' in scene)==(kind=='gamepad'),scene
        assert js(FOCUS)=='scene' and page.get_attribute('#scene','role')=='application',(a,js(FOCUS))
        js("sim.endActivity()")
        assert page.get_attribute('#scene','aria-label').startswith('3D campus') and js(FOCUS)=='scene'
    # The tour's own buttons, through a change of stop and a pause.
    begin(js,TOUR)
    tour=lambda:[page.get_attribute('#'+i,'title') for i in ('tourHeading','tourBack','tourPlay','tourNext')]
    assert tour()==['View all tour stops (M)','Previous stop (Left arrow)','Pause tour (Space)','Next stop (Right arrow)'],tour()
    js("sim.inputKind('gamepad')");page.keyboard.up('a')
    js("document.getElementById('tourPlay').click();document.getElementById('tourNext').click()")
    assert tour()==['View all tour stops (Y)','Previous stop (LB)','Resume tour (A)','Next stop (RB)'],tour()
    assert page.inner_text('#tourVisit').split()[-1]=='X'
    js("sim.inputKind('touch')")
    assert tour()==['View all tour stops','Previous stop','Resume tour','Next stop'] and page.inner_text('#tourVisit').strip()=='Explore here'
    js("sim.endActivity();sim.inputKind('keyboard')")
    # Briefings change with the input too, and start on their main button.
    for opener,button in [('[data-event="%d"]'%i,'beginEvent') for i in range(6)]+[('#waterFire','takeHelm'),('#bandShow','callBand')]:
        page.keyboard.press('e');page.click(opener)
        assert js(FOCUS)==button and page.get_attribute('.dialog','aria-describedby')=='howTo'
        said={}
        for kind in ('gamepad','touch','keyboard'):
            js("k=>sim.inputKind(k)",kind);said[kind]=page.inner_text('#howTo')
        assert len(set(said.values()))==3 and '{' not in ''.join(said.values()),said
        assert not KEYBOARD.search(said['gamepad']+said['touch']) and not PAD.search(said['keyboard']),said
        page.keyboard.press('Escape')
    begin(js,BAND);page.keyboard.press('d');assert 'arrows and Space' in page.inner_text('#drawHint')
    js("sim.inputKind('gamepad')");assert 'RB for tools' in page.inner_text('#drawHint')
    js("sim.inputKind('keyboard');sim.closePanel();sim.endActivity();sim.prefs.stamps=[]")
    print('Labels, badges and briefings name the keyboard, gamepad or touch in use')

def space(page,js):
    key=page.keyboard.press
    paused=lambda:js("sim.state.activity?.paused")
    index=lambda:js("sim.state.activity?.index")
    begin(js,TOUR)
    # After a click, with or without other keys or a dialog in between, Space still pauses.
    for between in ([],['ArrowRight'],['m','Escape']):
        page.click('#tourNext');at=index()
        for k in between:key(k)
        at+='ArrowRight' in between
        key('Space');assert paused() and index()==at,(between,index())
        assert js(FOCUS)=='scene';key('Space');assert not paused()
    page.click('#tourHeading');key('Escape');key('Space')
    assert paused() and not js("sim.state.panel"),'a dialog opened with the mouse gives focus back to its button'
    key('Space')
    # A button reached with Tab gets Space. Enter works on it as well.
    def tab_to(id,limit=12):
        for _ in range(limit):
            if js(FOCUS)==id:return
            key('Tab')
        raise AssertionError('Tab never reaches '+id)
    tab_to('tourNext');at=index();key('Space')
    assert index()==at+1 and not paused() and js(FOCUS)=='tourNext'
    key('Shift+Tab');key('Space');assert paused();key('Enter');assert not paused()
    for _ in range(index()):tab_to('tourBack',16);key('Space')
    assert index()==0 and js(FOCUS)=='tourNext';key('Space');assert index()==1,'the neighbour keeps the keyboard'
    tab_to('endEvent',16);key('Space');assert not js("sim.state.activity") and js(FOCUS)=='scene'
    # Clicking a button that was reached with Tab hands Space back to the game.
    begin(js,TOUR);tab_to('tourNext');page.click('#tourNext');key('Space');assert paused() and index()==1
    key('Escape')
    for a in (0,1,2,3,4,WATERFIRE,BAND,CLASS_PHOTO,'sayles'):
        begin(js,a);tab_to('endEvent');key('Space')
        assert not js("sim.state.activity") and js(FOCUS)=='scene',(a,js(FOCUS))
    begin(js,WATERFIRE);tab_to('turnRight');key('Space');assert js("sim.state.activity.water.side")==1;key('Escape')
    # The drum counts from the press of Space, once.
    begin(js,3);js("sim.step(2.6)");tab_to('drum')
    page.keyboard.down('Space');assert js("sim.state.activity.score")==1
    js("sim.step(2.4)");page.keyboard.up('Space');assert js("sim.state.activity.score")==1
    key('Enter');assert js("sim.state.activity.score")==2;key('Escape')
    # On campus Space jumps, except on a button reached with Tab, until Bruno walks on.
    js("sim.teleport(4.6,0,Math.PI/2)")
    page.click('[data-mode="1"]');page.click('[data-mode="0"]');key('Space');assert not js("sim.player.ground")
    js("sim.step(1.5)");tab_to('weather',20);key('Space');assert js("sim.state.panel")=='weather' and js("sim.player.ground")
    key('Escape');assert js(FOCUS)=='weather'
    key('w');key('Space');assert js(FOCUS)=='scene' and not js("sim.player.ground||sim.state.panel")
    js("sim.step(1.5)")
    for _ in range(30):
        if js("document.activeElement.dataset.mode")=='3':break
        key('Tab')
    key('Enter');height=js("sim.player.y");page.keyboard.down('Space');js("sim.step(.5)");page.keyboard.up('Space')
    assert js("sim.state.mode")==3 and js("sim.player.y")>height+3,'Space climbs right after choosing the glider'
    js("sim.teleport(4.6,0,Math.PI/2)")
    print('Space presses a button reached with Tab and stays a game key after a click')

def melody(js):
    """Listen to the phrase and return the keys that answer it."""
    return js("()=>{const a=sim.state.activity;for(let i=0;i<90&&!a.ready;i++)sim.step(.1);return sim.answer(a.tune[a.score])}")

def keyboard(page,js):
    """From the events list to the result without the mouse."""
    key=page.keyboard.press
    def to(test):
        for _ in range(40):
            if js(test):return
            key('Tab')
            assert js(FOCUS)!='BODY' or not js("sim.state.panel"),'the dialog keeps the focus'
        raise AssertionError('Tab never reaches '+test)
    key('e');to("document.activeElement.dataset.event==='1'");key('Enter')
    assert js(FOCUS)=='beginEvent';key('Enter');assert js("sim.state.activity.i")==1
    for i in range(5):
        for n in melody(js):key('asdf'[n])
    assert js("sim.state.panel")=='won' and js(FOCUS)=='nextEvent'
    page.wait_for_function("performance.now()-sim.state.panelOpened>=500")
    key('Enter');assert js("sim.state.panel")=='brief' and js(FOCUS)=='beginEvent'
    key('Escape');assert js(FOCUS)=='scene'
    # G turns to the next ring. At the last ring the button goes, and its focus moves to the game view.
    begin(js,0);js("sim.state.yaw=0;sim.step(.1)");key('g')
    assert abs(js("sim.state.yaw-sim.state.activity.bearing"))<1e-9 and page.inner_text('#align').split()==['Face','goal','G']
    js("document.getElementById('align').focus();const a=sim.state.activity,p=a.points[11];a.score=11;Object.assign(sim.player,{x:p.x,z:p.z});sim.step(.05)")
    assert js("document.getElementById('route').hidden") and js(FOCUS)=='scene'
    key('Escape')
    begin(js,BAND);form=js("sim.state.activity.form")
    page.on('download',lambda d:(_ for _ in ()).throw(AssertionError('S saved a picture')))
    key('s');assert js("sim.state.activity.form")==form;key('Escape')
    print('Organ recital from the events list to the result with the keyboard alone, and focus kept throughout')

def pad(page,js):
    press=gamepad(js)
    # The D-pad only does what it shows: up and down don't steer the boat.
    begin(js,WATERFIRE);side=lambda:js("sim.state.activity.water.side")
    for button,want in ((13,-1),(12,-1),(15,1),(13,1),(14,-1)):
        press(button);assert side()==want,(button,side())
    press(8);assert js("sim.prefs.sound") and js("!!sim.state.activity") ;press(8);assert not js("sim.prefs.sound")
    press(1);assert js(FOCUS)=='scene',js(FOCUS)
    for room in ROOMS:
        begin(js,room);press(12);assert js("sim.state.photo"),room
        press(1);assert not js("sim.state.panel") and js("sim.state.activity.i")==-1
        press(1);assert not js("sim.state.activity")
    begin(js,4);js("sim.state.yaw=0;sim.step(.1)");press(11)
    assert abs(js("sim.state.yaw-sim.state.activity.bearing"))<1e-9 and page.inner_text('#align').split()[-1]=='R3'
    press(1)
    # From a briefing into the show with A alone, then the kick on the same button and the snare on X.
    press(3);js("sim.closePanel()");js("sim.beginEvent(3)");js("sim.step(2.6)");press(0);assert js("sim.state.activity.score")==1
    js("sim.step(1.2)");press(2);assert js("sim.state.activity.score")==2
    press(1)
    # The studies and the mind reader play from the D-pad, and B leaves them.
    js("sim.fieldwork(sim.courseFor('jos'))");press(0);js("sim.lab.manual=true;for(let i=0;i<150;i++)sim.labStep(1/60)")
    press(14);press(12);press(13);press(15);assert js("sim.lab.level")==4;press(3);assert js("sim.lab.info().grill.filter(t=>t!==null).length")==1
    press(0);assert page.inner_text('#cue').startswith('Perfect') and js("sim.lab.info().done")==1
    press(1);assert not js("sim.state.panel||sim.state.activity")
    js("sim.mindReader();sim.lab.manual=true;for(let i=0;i<400&&sim.lab.info().stage!=='second';i++)sim.labStep(1/30)")
    press((14,12,13)[js("(()=>{const i=sim.lab.info();return i.cards.indexOf(i.mind)%3})()")]);assert js("sim.lab.info().n")==1
    press(1);assert not js("sim.state.panel")
    js("window.pad=null;sim.pollPad();sim.inputKind('keyboard')")
    print('Gamepad steers, turns to the goal, toggles sound and takes photos indoors')

def announcements(page,js):
    js("""()=>{window.said=[];window.ear=new MutationObserver(list=>{const seen=new Set();for(const m of list){
      const e=(m.target.closest?m.target:m.target.parentElement)?.closest('[aria-live=polite],[role=status]');
      if(e&&!seen.has(e)){seen.add(e);if(e.textContent.trim())said.push(e.id+': '+e.textContent.trim())}}});
      ear.observe(document.body,{childList:true,subtree:true,characterData:true})}""")
    said=lambda:js("()=>new Promise(r=>setTimeout(()=>{const s=said;said=[];r(s)}))")
    key=page.keyboard.press
    begin(js,1);listen='announce: Listen: '+', '.join('ASDF'[n] for n in js("sim.state.activity.tune[0].notes"))
    first=js("sim.state.activity.tune[0].notes[0]");assert listen in said()
    assert js("[...document.querySelectorAll('[data-note]')].map(b=>b.getAttribute('aria-label'))")==['C, key A','E, key S','G, key D','High C, key F']
    js("sim.step(6)");heard=said();assert heard==['prompt: Your turn'],heard
    assert page.get_attribute('#candles','aria-label')=='4 of 4 candles burning'
    key('asdf'[(first+1)%4]);heard=said();assert heard==['prompt: Not quite! Watch',listen],heard
    assert page.get_attribute('#candles','aria-label')=='3 of 4 candles burning'
    js("sim.step(1)");assert 'Not quite' in page.inner_text('#prompt') and page.inner_text('#phraseStep').strip()=='· 1 / 3'
    js("sim.inputKind('gamepad')");assert page.get_attribute('[data-note="2"]','aria-label')=='G, D-pad down'
    js("sim.inputKind('touch')");assert page.get_attribute('[data-note="3"]','aria-label')=='High C'
    js("sim.inputKind('keyboard')");key('Escape');assert not js("document.getElementById('announce').textContent").startswith('Listen')
    # The streak on screen falls with a missed note or a stray hit. The live line only speaks at ten in a row and when a streak ends.
    begin(js,3);said();streak=lambda:js("sim.state.activity.streak")
    shown=lambda:page.inner_text('#score').split()[2]
    # Play the next note with the given error, on its own drum or on the wrong one.
    hit="([off,wrong=0])=>{const a=sim.state.activity,n=a.notes.find(n=>!n.done);sim.step(n.t+off-a.t);sim.beat(a,wrong?1-n.lane:n.lane)}"
    for _ in range(9):js(hit,[0])
    feedback=lambda:[t for t in said() if t.startswith('feedback')]
    assert streak()==9 and shown()=='9' and feedback()==[]
    js(hit,[.06]);assert feedback()==['feedback: 10 in a row!'] and page.inner_text('#cue').startswith('Great · late')
    js("()=>{const a=sim.state.activity,n=a.notes.find(n=>!n.done);sim.step(n.t+.16-a.t)}")
    assert streak()==0 and shown()=='0' and feedback()==['feedback: Streak lost at 10'] and page.inner_text('#cue')=='Missed'
    js(hit,[-.12]);assert streak()==1 and page.inner_text('#cue').startswith('Good · early')
    energy=js("sim.state.activity.energy");js(hit,[0,1]);assert streak()==0 and page.inner_text('#cue')=='Wrong drum' and js("sim.state.activity.energy")<energy
    key('Escape')
    begin(js,BAND);said();key('ArrowRight');js("sim.step(5.3)");assert said()==['formationName: Bear paw'];key('Escape')
    print('The organ melody has words, the streak is honest and each beat speaks once')

def studies(page,js):
    key=page.keyboard.press
    def study(name):
        key('j');page.click('#study');page.click('[data-study="%s"]'%name);page.click('#fieldwork')
    # Each study starts on its first control, plays from the number or letter keys, and answers every move in words.
    study('jos');key('Enter');js("sim.lab.manual=true;for(let i=0;i<150;i++)sim.labStep(1/60)")
    key('3');assert page.inner_text('#ticket[role=status]').startswith('Not slaw')
    for k in '123':key(k)
    page.focus('#fill3');key('Enter');assert js(FOCUS)=='fill3' and js("sim.lab.level")==4
    key('5');assert 'served' in page.inner_text('#ticket') and page.inner_text('#cue').startswith('Served')
    # Two at the counter: the arrows turn from one to the other. Escape goes back outside.
    js("()=>{while(sim.lab.info().slots.filter(Boolean).length<2)sim.labStep(1/60)}");first=js("sim.lab.info().pick")
    key('ArrowRight');assert js("sim.lab.info().pick")!=first and page.locator('.ticket.on').count()==1
    key('Escape');assert not js("sim.state.activity||sim.lab?.el.isConnected")
    study('carrie');assert js(FOCUS)=='hour0';right=js("sim.lab.options.indexOf(sim.lab.answer)")
    key('1234'[right]);assert page.inner_text('#dialTime[role=status]').startswith('Right!');key('Escape')
    study('amphi');assert js(FOCUS)=='pitch0';js("sim.lab.manual=true")
    js("()=>{const L=sim.lab;while(L.t<L.start())sim.labStep(1/60)}");key('s')
    assert page.inner_text('#nextNote[role=status]')=='That was E, not C'
    js("()=>{const L=sim.lab;while(L.t<L.start()+.72)sim.labStep(1/60)}");key('d')
    assert page.inner_text('#nextNote')=='In time!';key('Escape')
    # With motion off, the jug steps from place to place, and an outline shows the next one.
    js("sim.prefs.motion=false");study('rock');assert js(FOCUS)=='drop' and page.is_visible('#potNext');js("sim.lab.manual=true")
    places=js("()=>{const out=[];for(let i=0;i<40;i++){for(let j=0;j<12;j++)sim.labStep(1/60);out.push(document.getElementById('pot').style.left)}return [...new Set(out)]}")
    assert set(places)<={'16%','33%','50%','67%','84%'} and '50%' in places and len(places)>2,places
    key('Escape');js("sim.teleport(4.6,0,Math.PI/2)")
    begin(js,5);still="JSON.stringify(sim.state.activity.confetti.map(o=>o.position.y))";before=js(still)
    js("sim.step(.5)");assert js(still)==before;js("sim.prefs.motion=true;sim.step(.1)");assert js(still)!=before
    key('Escape');js("sim.teleport(4.6,0,Math.PI/2)")
    print('Field studies start on their main control, keep the focus and say what happened; motion off holds still')

def run(page,errors):
    js=page.evaluate
    for test in (labels,space,pad,announcements,studies,keyboard):test(page,js)
    assert not errors,errors

def touch(b):
    page,errors=test_page(b,390,844)
    js=page.evaluate
    cdp=page.context.new_cdp_session(page)
    cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':5})
    def fingers(kind,*pts):
        cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
    def tap(x,y):fingers('touchStart',(0,x,y));fingers('touchEnd')
    def press(q):
        r=page.locator(q).bounding_box();tap(r['x']+r['width']/2,r['y']+r['height']/2)
    score=lambda:js("sim.state.activity.score")
    # Two fingers can drum on the scene in turn, left for the kick and right for the snare. A hit counts when the finger lands.
    begin(js,3);js("sim.step(2.6)")
    fingers('touchStart',(0,120,300));assert score()==1
    js("sim.step(1.2)");fingers('touchStart',(0,120,300),(1,260,300));assert score()==2
    js("sim.step(1.2)");fingers('touchEnd');assert score()==2,'lifting a finger is not a beat'
    press('#drum');assert score()==3 and js("sim.state.input")=='touch' and page.inner_text('#drum').strip()=='Kick'
    js("sim.endActivity()")
    begin(js,1)
    for i in range(5):
        for n in melody(js):press('[data-note="%d"]'%n)
    assert js("sim.state.panel")=='won';js("sim.endActivity()")
    # Taps throw. A tap ahead of a snowman hits, and the match ends by the clock.
    begin(js,2);js("sim.step(.2)")
    for _ in range(80):
        if js("sim.state.panel"):break
        tap(*js("""()=>{const o=sim.state.activity.targets.find(o=>o.g.visible&&!o.cross)||sim.state.activity.targets[0],v=sim.snowHeart(o);sim.step(.05);
          const w=sim.snowHeart(o);v.lerp(w,12).project(sim.camera);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2].map((c,i)=>Math.max(5,Math.min(c,[innerWidth,innerHeight][i]-5)))}"""));js("sim.step(.75)")
    assert js("sim.state.panel") in ('won','lost') and js("sim.state.activity.tally")>5,js("sim.state.activity.tally");js("sim.endActivity()")
    assert not errors,errors
    print('Drums, organ and snow day passed with touch')

if __name__=='__main__':
    with sync_playwright() as p:
        for test in (lambda b:run(*test_page(b)),touch):
            b=browser(p)
            try:test(b)
            finally:b.close()
