"""Play the six events with DOM controls, verify movement, discoveries and saved state."""
from challenge import EVENT, STUDY
from sim import test_page, sync_playwright, browser
import re

def run(page,errors):
    js=page.evaluate
    def press(key):
        page.keyboard.press(key)
    def click(selector):
        js("sim.state.panelOpened=0")  # Deliberate clicks, not ones the result screen's guard should hold back.
        el=page.locator(selector).first
        assert el.count() and el.is_visible(),selector
        el.evaluate("el=>el.click()")
    def step(t):
        js("t=>sim.step(t)",t)
    def summary():
        return js("""()=>{const {state:s,player:p}=sim;return [p.x,p.z,p.y,s.mode,s.panel,s.activity?.score,s.activity?.t,s.season,s.hour]}""")
    print("main",summary())
    print('blocked destinations',js("sim.locations.filter(p=>sim.isBlocked(p.x,p.z,1.12)).map(p=>p.name)"))
    print('overlap',js("""()=>{const b=sim.barriers.filter(b=>b.w>=12&&b.d>=12&&!b.poly&&!b.map);return b.flatMap((p,i)=>b.slice(i+1).filter(q=>p.l<q.r&&p.r>q.l&&p.n<q.s&&p.s>q.n).map(q=>[p.x,p.z,q.x,q.z]))}"""))
    for i in [1,2,3,0]:
        js('sim.teleport(4.6,0,Math.PI/2)')
        press(str(i+1))
        assert summary()[3]==i,summary()
        start=summary()
        page.keyboard.down('w')
        step(1.1)
        page.keyboard.up('w')
        assert abs(summary()[0]-start[0])>2,summary()
        print('mode',i,summary())
    js('sim.teleport(4.6,0,Math.PI/2)')
    cam=lambda:js("[sim.state.pitch,sim.state.zoom]")
    for key,i,sign in [('PageUp',0,1),('PageDown',0,-1),('Equal',1,-1),('Minus',1,1)]:
        before=cam()
        page.keyboard.down(key)
        step(.3)
        page.keyboard.up(key)
        assert (cam()[i]-before[i])*sign>.05,(key,before,cam())
    for _ in range(3):
        page.keyboard.down('PageDown');step(2);page.keyboard.up('PageDown')
        page.keyboard.down('Minus');step(2);page.keyboard.up('Minus')
    assert cam()==[-1.18,1.83],cam()
    print('Camera keys passed',cam())
    gamepad(page,js,step)
    interface(page,js,press)
    sun(js)
    crash(js,errors)
    goals(page,js,press)
    audio(page,js,press)
    landing(page,js,step)
    step(0.2)
    press('Space')
    step(.2)
    assert summary()[2]>0
    step(.8)
    assert summary()[2]==0
    click('#weather')
    click('[data-season="Winter"]')
    click('[data-hour="22"]')
    click('#enjoy')
    assert summary()[-2:]==['Winter',22]
    press('h')
    click('[data-pref="motion"]')
    press('Escape')
    js('sim.teleport(-20,30,1.2,1);sim.state.zoom=1.3;sim.state.pitch=.11')
    js('sim.prefs.best.snow2=1;sim.prefs.best.concert2=100')
    keys=['convocation2','organ2','snow2','concert2','dance2','commencement2']
    def where():
        return js("[sim.player.x,sim.player.z,sim.state.mode,sim.state.yaw,sim.state.pitch,sim.state.zoom]")
    for i in [0,1,2,3,4,5]:
        home=where()
        press('e')
        click('[data-event="%d"]'%i)
        if i in (2,3):
            assert 'Personal best' in page.inner_text('#best')
        if i==3:assert 'Press Space for the round ones, the kick, and F for the square ones' in page.inner_text('.instructions')
        click('#beginEvent')
        if i in (1,2,3):
            # Key names show for the keyboard, gamepad buttons for a gamepad, and none on touch.
            controls=lambda:js("['drum','snare','replay','aimMsg'].map(id=>document.getElementById(id)?.innerHTML).concat([...document.querySelectorAll('[data-note]')].map(b=>b.textContent).join(''))")
            seen={kind:(js("k=>sim.inputKind(k)",kind),controls())[1] for kind in ('touch','gamepad','keyboard')}
            print('controls',seen)
            if i==1:assert [seen[k][2].split('<kbd>')[-1][:5] for k in ('touch','gamepad','keyboard')]==['Repla','A</kb','Space'] and [seen[k][4] for k in ('touch','gamepad','keyboard')]==['','←↑↓→','ASDF'],seen
            if i==2:assert seen['touch'][3]=='Tap just ahead of a snowman' and 'Space' in seen['keyboard'][3] and 'left stick' in seen['gamepad'][3],seen
            if i==3:assert [seen[k][:2] for k in ('touch','keyboard','gamepad')]==[['<u></u>Kick'+a,'<u></u>Snare'+b] for a,b in (('',''),(' <kbd>Space</kbd>',' <kbd>F</kbd>'),(' <kbd>A</kbd>',' <kbd>X</kbd>'))],seen
        live=js("['score','prompt','feedback','aimMsg','route'].filter(id=>document.getElementById(id)).map(id=>[id,document.getElementById(id).getAttribute('aria-live')])")
        # The drums' feedback line speaks for each beat, so the score stays quiet there.
        quiet=['route']+['score']*(i==3)
        assert ['score',None if i==3 else 'polite'] in live and ['route',None] in live and len(live)==2+(i in (1,2,3)) and all(v==(None if k in quiet else 'polite') for k,v in live),live
        timer=lambda:js("document.getElementById('timer')?.textContent")
        assert (timer()=='0.0 s · Gold '+['18.0','','','','21.5','18.5'][i]+' s') if i in (0,4,5) else timer() is None,timer()
        assert not js("document.getElementById('timer')?.hasAttribute('aria-live')")
        print('event',i,summary())
        if i==0 or i==5:
            # Past gold pace, the timer names the next medal still in reach.
            step(7);assert timer()=='7.0 s · Gold 18.%d s'%(0 if i==0 else 5),timer()
            step(12);assert timer()=='19.0 s · Silver %d.0 s'%(24 if i==0 else 25),timer()
            # Nobody who stands still passes a ring. Then a nimble player takes over from the start.
            assert js("sim.state.activity.score")==0
            js("sim.state.activity.t=0")
        if i==4:
            click('#align');assert js("Math.abs(sim.state.yaw-sim.state.activity.bearing)")<1e-9
        result=js('i=>('+EVENT+")(i,'perfect',3,true)",i);print('result',result)
        if i==3:
            # Quick extra presses after the last beat keep the result on screen.
            press('Space');press('Enter')
            js("""()=>{const pad=b=>Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[{connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===b,value:+(i===b)}))}]});
              pad(0);sim.pollPad();pad(-1);sim.pollPad();Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[]})}""")
            assert summary()[4]=='won' and js("document.activeElement.id")=='nextEvent','extra presses skipped the result'
            # So do a tap on the backdrop and one on a button. The guard is held open: on a busy machine the taps
            # themselves can take longer than its half second.
            js("sim.state.panelOpened=performance.now()+1e4")
            page.mouse.click(4,4)
            box=page.locator('#nextEvent').bounding_box()
            page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
            assert summary()[4]=='won' and js("sim.state.activity?.i")==3,'taps skipped the result'
        print('finished',summary(),errors)
        assert summary()[4]=='won',str(i)+str(summary())
        best=page.inner_text('#best')
        print('record',best,page.inner_text('#medal'))
        assert result['medal'] in (0,1) and ['Gold','Silver'][result['medal']]+' medal' in page.inner_text('#medal'),page.inner_text('#medal')
        assert 'Personal best' in best and ('New record!' in best)==(i==2),best
        value=js("sim.prefs.best[%r]"%keys[i])
        assert isinstance(value,(int,float)) and (value>1 if i==2 else value==100 if i==3 else value==result['v']),(value,result)
        assert keys[i] in js("JSON.parse(localStorage.getItem('brunos-brown-v1')).best")
        if i in (0,4,5):assert timer().startswith('%.1f s'%value),(timer(),value)
        if i==0:
            # Try again restarts the event; leaving still returns to the spot before the first attempt.
            click('#retry')
            assert js("sim.state.activity?.i")==0 and summary()[4]=='' and summary()[5]==0,summary()
            page.keyboard.down('w');step(2);page.keyboard.up('w')
            assert summary()[0]<-100 and timer()=='2.0 s · Gold 18.0 s',(summary(),timer())
            click('#endEvent')
        else:click('#finish')
        assert summary()[-2:]==['Winter',22]
        assert all(abs(a-b)<1e-6 for a,b in zip(where(),home)),(where(),home)
        assert summary()[4]=='' and js("sim.state.activity===null")
    home=where()
    press('e')
    click('[data-event="0"]')
    click('#beginEvent')
    page.keyboard.down('w');step(3);page.keyboard.up('w')
    assert summary()[0]<-100
    press('Escape')
    assert js("sim.state.activity===null") and all(abs(a-b)<1e-6 for a,b in zip(where(),home)),(where(),home)
    print('Event positions restored and records saved')
    press('e');assert js("document.querySelectorAll('.eventList .medal').length")==6;press('Escape')
    press('j');assert js("document.querySelectorAll('.stamps .medal').length")==6 and 'Gold medal' in js("document.querySelector('.stamps [data-event=\\'1\\']').getAttribute('aria-label')");press('Escape')
    press('1')
    for i in range(js('sim.locations.length')):
        press('m')
        key=js("sim.locations[%d].id"%i)
        click('[data-place="%s"]'%key)
        click('#travel')
        assert not js('sim.isBlocked(sim.player.x,sim.player.z)'),(key,summary())
        step(.1)
    for i in range(4):
        js("""i=>{const p=sim.bears[i];sim.teleport(p.x+3.2,p.z,Math.PI/2);sim.step(.1)}""",i)
        assert js("document.getElementById('announce').textContent")=='Explore '+js("sim.bears[%d].name"%i)+' (F)'
        press('f')
        assert summary()[4]=='bear',str(i)+str(summary())
        press('Escape')
    for kind,hint in (('gamepad','(X)'),('touch','(tap the button)'),('keyboard','(F)')):
        js("k=>sim.inputKind(k)",kind)
        assert js("document.getElementById('announce').textContent")=='Explore Indomitable '+hint,kind
    press('j')
    click('[data-outfit="2"]')
    for key in ('rock','jos','carrie','amphi'):
        press('j')
        click('#study')
        click('[data-study="'+key+'"]')
        click('#fieldwork')
        assert summary()[4]=='fieldwork',summary()
        # One move with the mouse, then the rest by a good player.
        if key=='rock':
            click('#drop');page.wait_for_timeout(700);assert page.inner_text('#potHint')!='Let go before the jug reaches the gold coin.'
        if key=='jos':
            click('#startShift');js("sim.lab.manual=true;for(let i=0;i<100;i++)sim.labStep(1/60)")
            click('#fill0');assert js("sim.lab.level")==1
        if key=='carrie':
            click('#hour%d'%js("sim.lab.options.indexOf(sim.lab.answer)"));assert page.inner_text('#dialTime').startswith('Right!')
        if key=='amphi':click('#pitch0')
        print(key,js('id=>('+STUDY+")(id,'perfect',3,true,true)",key))
        assert summary()[4]=='credit', (key,summary())
        click('#doneCourse')
    assert js("sim.prefs.courses.length===4 && sim.prefs.courseBadge")
    print('stored',js("localStorage.getItem('brunos-brown-v1')"))
    assert js("sim.prefs.bears.length===4 && sim.prefs.stamps.length===6 && sim.prefs.visited.length===sim.locations.length && sim.prefs.outfit===2")
    adapting(js)
    saves(js)
    pinch(page,js)
    # Last: after a context restore SwiftShader recompiles every shader, which slows later rendering.
    context(page,js)
    assert not errors, errors
    print('All simulation checks passed')

def gamepad(page,js,step):
    js("""()=>{window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[null,window.pad]})}""")
    def pad(axes=(0,0,0,0),button=None,frame=False):
        js("([a,b,f])=>{pad.axes=a;pad.buttons.forEach((x,i)=>{x.pressed=i===b;x.value=+(i===b)});f?sim.render():sim.pollPad()}",[list(axes),button,frame])
    def state():
        return js("[sim.player.x,sim.player.z,sim.state.yaw,sim.state.pitch,sim.state.mode,sim.state.panel,sim.player.y]")
    js('sim.teleport(4.6,0,Math.PI/2)')
    start=state()
    pad((0,-1,0,0),frame=True);step(.8)
    assert state()[0]<start[0]-2,state()
    pad((0,.1,0,0));step(.5);moved=state();step(.5)
    assert state()[:2]==moved[:2],'stick deadzone'
    pad((0,0,1,-1));step(.5)
    assert state()[2]<moved[2]-.5 and state()[3]>moved[3],state()
    js('sim.prefs.invertY=true');pad((0,0,0,-1));before=state();step(.3)
    assert state()[3]<before[3],'invert Y';js('sim.prefs.invertY=false')
    js('sim.state.wave=0');pad(button=10);pad()
    assert js('sim.state.wave>sim.state.time'),'L3 waves'
    pad(button=0);pad();step(.1)
    assert state()[6]>0,'A jumps'
    step(1)
    for b,mode in [(15,1),(13,2),(14,3),(12,0)]:
        pad(button=b);pad()
        assert state()[4]==mode,(b,state())
    pad(button=3);assert state()[5]=='map'
    pad(button=3);assert state()[5]=='map','buttons act once per press'
    pad();pad(button=1);assert state()[5]==''
    pad();pad(button=9);assert state()[5]=='settings'
    pad();pad(button=1);pad()
    assert state()[5]==''
    pad(button=7);assert js("sim.keys.has('boost')")
    pad();assert not js("sim.keys.has('boost')")
    focus=lambda:js("document.activeElement.id")
    pad(button=3);pad();assert state()[5]=='map' and focus()=='dismiss'
    pad(button=12);assert focus()=='travel','D-pad up wraps to the last control'
    pad(button=12);assert focus()=='travel','a held D-pad waits before repeating'
    page.wait_for_timeout(480);pad(button=12);assert focus()=='waypoint','a held D-pad repeats'
    pad();pad((0,1,0,0));assert focus()=='travel','left stick moves focus'
    pad();pad(button=0);pad()
    assert state()[5]=='' and abs(state()[0]-4.6)<.01,('A presses Travel',state())
    pad(button=8);assert state()[5]=='journal','Back opens the journal'
    pad();pad(button=8);assert state()[5]==''
    pad();pad(button=9);pad()
    speed=js("sim.prefs.lookSpeed");js("document.getElementById('lookSpeed').focus()")
    pad(button=5);pad();assert abs(js("sim.prefs.lookSpeed")-speed-.1)<1e-6,'RB raises a slider'
    pad(button=4);pad();assert abs(js("sim.prefs.lookSpeed")-speed)<1e-6,'LB lowers a slider'
    js("document.getElementById('quality').focus()")
    pad(button=5);pad();assert js("sim.prefs.quality")=='High'
    pad(button=4);pad();assert js("sim.prefs.quality")=='Auto'
    pad(button=1);pad();assert state()[5]==''
    js("const p=sim.bears[0];sim.teleport(p.x+3.2,p.z,Math.PI/2);sim.step(.1)")
    page.keyboard.press('p');assert state()[5]=='photo'
    pad(button=2);pad();assert js("sim.state.photoPose")
    with page.expect_download() as dl:
        pad(button=0);pad()
    assert dl.value.suggested_filename.startswith('Brown-')
    for b in (15,3,9,8):
        pad(button=b);pad()
        assert state()[5]=='photo' and state()[4]==0 and state()[6]==0,('photo mode keeps Bruno stationary',b,state())
    assert js('sim.state.hideBear')
    pad(button=1);pad();assert state()[5]==''
    pad(button=9);pad();assert page.is_visible('#padPhoto')
    js("document.getElementById('padPhoto').focus()")
    pad(button=0);pad();assert state()[5]=='photo'
    pad(button=1);pad();assert state()[5]==''
    pad(button=2);pad();assert state()[5]=='bear','X explores outside photo mode'
    pad(button=1);pad();assert state()[5]==''
    js("Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[]});sim.render()")
    print('Gamepad passed')

def context(page,js):
    js("window.lose=sim.renderer.getContext().getExtension('WEBGL_lose_context');sim.render();lose.loseContext()")
    page.wait_for_selector('#glLost',state='visible')
    assert 'Graphics paused' in page.inner_text('#glLost') and js("!sim.renderer.shadowMap.needsUpdate")
    js("lose.restoreContext()")
    page.wait_for_selector('#glLost',state='hidden')
    assert js("sim.renderer.shadowMap.needsUpdate&&sim.visibilityCache.x===Infinity"),'restore refreshes shadows and detail'
    js("sim.render()")
    assert js("!sim.renderer.shadowMap.needsUpdate&&isFinite(sim.visibilityCache.x)")
    print('Context loss and restore passed')

def interface(page,js,press):
    js('sim.teleport(4.6,0,Math.PI/2)')
    js("document.getElementById('emote').click()")
    assert js("sim.state.wave>sim.state.time"),'emote button waves on foot'
    press('2')
    js("sim.state.wave=0;document.getElementById('emote').click()")
    assert js("sim.state.wave===0") and js("document.getElementById('emote').getAttribute('aria-label')")=='Ring bell'
    press('r');js("sim.pose()")
    assert js("sim.state.wave>sim.state.time&&sim.bruno.arms[1].rotation.z>2"),'R waves from the bike'
    press('1')
    press('m')
    legend=js("[...document.querySelectorAll('.mapLegend li')].map(l=>l.textContent)")
    assert legend==['Landmark','Visited','Bear statue','Bear found','Birb','Waypoint','You'],legend
    press('Escape')
    js("window.locMut=0;new MutationObserver(m=>locMut+=m.length).observe(document.getElementById('location'),{childList:true,subtree:true,characterData:true})")
    js("sim.updateLocation();sim.updateLocation()")
    assert js("locMut")==0,'location text is only written when it changes'
    # Older browsers: canvas roundRect falls back to arcTo, and the map still draws.
    js("window.rr=CanvasRenderingContext2D.prototype.roundRect;delete CanvasRenderingContext2D.prototype.roundRect")
    px=js("""()=>{const c=document.createElement('canvas').getContext('2d');c.canvas.width=c.canvas.height=40;
      c.beginPath();sim.roundRect(c,0,0,40,40,15);c.fill();return [c.getImageData(20,20,1,1).data[3],c.getImageData(1,1,1,1).data[3]]}""")
    assert px==[255,0],px
    press('m');assert js("sim.state.panel")=='map';press('Escape')
    js("CanvasRenderingContext2D.prototype.roundRect=rr;0")
    press('h');assert not js("!!document.getElementById('padNote')");press('Escape')
    js("Object.defineProperty(navigator,'getGamepads',{configurable:true,value:undefined});Object.defineProperty(window,'isSecureContext',{configurable:true,value:false})")
    press('h');assert 'secure pages' in page.inner_text('#padNote');press('Escape')
    js("Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[]});Object.defineProperty(window,'isSecureContext',{configurable:true,value:true})")
    # Control hints follow the input in use. Touch hints need a coarse pointer and its on-screen stick.
    hints=lambda:js("document.getElementById('hints').textContent")
    js("sim.inputKind('gamepad')");assert 'Left stick move' in hints() and 'Right stick look' in hints() and 'A Jump' in hints(),hints()
    js("sim.teleport(4.6,0,Math.PI/2,3)");assert 'Left stick fly' in hints() and 'RBLB Altitude' in hints(),hints()
    js("sim.inputKind('touch')");assert 'WASD Fly' in hints() and 'Stick' not in hints(),hints()
    js("sim.inputKind('keyboard');sim.teleport(4.6,0,Math.PI/2)");assert 'WASD Move' in hints() and 'Space Jump' in hints(),hints()
    # Faded hints stay faded through a teleport, travel and an event in the same mode, and return for a new mode.
    faded=lambda:js("document.getElementById('hints').classList.contains('fade')")
    js("document.getElementById('hints').classList.add('fade');sim.state.moved=true")
    js("sim.teleport(10,0,Math.PI/2);sim.travel(sim.locations[2])");assert faded(),'hints after travel'
    js("sim.beginEvent(1);sim.endActivity()");assert faded() and js("sim.state.mode")==0,'hints after leaving an event'
    press('2');assert not faded(),'hints for a new mode'
    press('1');js("sim.teleport(4.6,0,Math.PI/2)")
    print('Emote, legend, live text, hints and roundRect fallback passed')

def sun(js):
    def offset(h):
        return js("h=>{sim.state.hour=h;sim.update();const s=sim.sun;return [s.position.x-s.target.position.x,s.position.y-s.target.position.y,s.position.z-s.target.position.z]}",h)
    assert all(abs(a-b)<1e-6 for a,b in zip(offset(15.5),[75,72,31])),offset(15.5)
    path=[offset(h/4) for h in range(96)]
    jumps=max(max(abs(a-b) for a,b in zip(p,q)) for p,q in zip(path,path[1:]))
    assert jumps<20,jumps
    assert offset(6.2)[1]<offset(8)[1]<offset(13)[1] and offset(19.6)[1]<offset(17.75)[1] and offset(1)[0]<0
    offset(15.5)
    # A running clock refreshes shadows every quarter hour; the box follows the view.
    # Time passes by default: a day in four minutes. Switched off, it stays off.
    assert js("[{},{clock:false},{clock:1}].map(o=>sim.sanitize(o).clock)")==[True,False,True]
    js("sim.state.hour=15;sim.tickClock(1)");assert js("sim.state.hour")==15
    js("sim.prefs.clock=true;sim.tickClock(1)");assert abs(js("sim.state.hour")-15.1)<1e-9
    at=offset(17)
    assert offset(17.2)==at and offset(17.3)!=at,'clock threshold'
    js("sim.prefs.clock=false")
    ahead=lambda:js("(()=>{const t=sim.sun.target.position,p=sim.player,a=sim.state.yaw;return Math.hypot(t.x-(p.x-6-Math.sin(a)*15),t.z-(p.z-Math.cos(a)*15))})()")
    texel=js("92/sim.sun.shadow.mapSize.x")
    offset(15.5);assert ahead()<texel
    js("sim.state.yaw+=.3;sim.update()");assert 1<ahead()<16,'small turns keep the shadow map'
    js("sim.state.yaw+=1;sim.update()");assert ahead()<texel,'large turns re-centre it'
    # The centre sits on whole texels across the light's view.
    grid=js("""()=>{const s=sim.sun,f=s.position.clone().sub(s.target.position),side=f.clone().set(0,1,0).cross(f).normalize(),up=f.normalize().cross(side),t=92/s.shadow.mapSize.x;
      return [side,up].map(a=>{const d=s.target.position.dot(a)/t;return Math.abs(d-Math.round(d))})}""")
    assert max(grid)<1e-3,grid
    assert js("sim.sun.shadow.mapSize.x")==2048
    print('Sun path passed, largest 15-minute step',round(jumps,2))

def landing(page,js,step):
    # A bench with open ground on both long sides: jump on from the south, walk off to the north.
    b=js("""sim.furniture.items.filter(i=>i.k.name==='bench').map(i=>i.wall).find(b=>b.d<1&&!sim.isBlocked(b.x,b.s+1.6,.6)&&!sim.isBlocked(b.x,b.n-2.5,.6)&&!sim.isBlocked(b.x,b.s+.6,.51)
      &&sim.barriers.every(o=>o===b||o.r<b.l-3||o.l>b.r+3||o.s<b.n-3||o.n>b.s+3))""")
    assert b,'no open bench'
    top=lambda:js("[sim.player.y,sim.player.ground,sim.player.z,sim.state.landAt]")
    js("b=>{sim.teleport(b.x,b.s+.62,0);sim.prefs.motion=true}",b)
    page.keyboard.down('w');step(.3)
    assert 0<top()[2]-(b['s']+.51)<.15,('the bench blocks a walk',top(),b)
    page.keyboard.press('Space');step(.3);page.keyboard.up('w');step(.8)
    y,ground,z,landAt=top()
    # Heights count from the ground under Bruno, which slopes a little beside the bench.
    seat=js("b=>b.base+b.h-sim.elevation(sim.player.x,sim.player.z)",b)
    assert abs(y-seat)<1e-6 and abs(seat-1.1)<.2 and ground and b['n']-.51<z<b['s']+.51,('lands on the bench',top(),b)
    assert js("sim.state.time-sim.state.landAt")<.9 and js("sim.pose(),sim.bruno.pivot.scale.y")==1
    step(.3);assert top()[:2]==[y,True],'stays on top'
    # A friend standing on the bench casts their shadow on its seat.
    js("b=>{sim.party.joined=true;sim.syncPeers({slot:0,peers:[{slot:1,x:b.x+.5,y:b.base+b.h-sim.elevation(b.x+.5,b.z),z:b.z,a:0,mode:0,speed:0}]});sim.party.others.get(1).model.position.y=b.base+b.h;sim.peerMotion(1/60)}",b)
    assert abs(js("sim.party.others.get(1).shadow.position.y")-js('b=>b.base+b.h',b)-.056)<1e-6
    js("sim.syncPeers({slot:null,peers:[]});sim.party.joined=false")
    js("sim.state.landAt=sim.state.time;sim.pose()")
    assert abs(js("sim.bruno.pivot.scale.y")-.85)<.01,'landing squash'
    js("sim.prefs.motion=false;sim.pose()")
    assert js("sim.bruno.pivot.scale.y")==1,'no squash with reduced motion'
    page.keyboard.down('w');step(.5);page.keyboard.up('w');step(.5)
    y,ground,z,_=top()
    assert y==0 and ground and z<b['n']-.51,('walks off and lands',top(),b)
    start=z;page.keyboard.down('w');step(.3);page.keyboard.up('w')
    assert top()[2]<start-.5,'not stuck after landing'
    # Walking climbs the amphitheater's rows of granite and grass to the top and steps back down without a jump or a
    # landing. The rows curve round the stage on Simmons Quad; on this line the lowest starts at x 132.3 and the walk above
    # them at 128.6. Heights are in the world: the lawn slopes. The aisle's steps are a way up for those who keep to walks.
    at=lambda:js("[sim.player.x,sim.player.y+sim.elevation(sim.player.x,sim.player.z),sim.player.y,sim.player.ground]")
    def climb(z,mode=0):js("([z,m])=>{sim.teleport(134.6,z,Math.PI/2,m)}",[z,mode])
    climb(7.4);low=at()[1];page.keyboard.down('w');step(.85);page.keyboard.up('w');step(.3)
    x,high,y,ground=at();assert 128.9<x<130.4 and 1.1<high-low<1.4 and y>.4 and ground,('top row',at(),low)
    landAt=top()[3];page.keyboard.down('s');step(1);page.keyboard.up('s')
    x,down,y,ground=at();assert x>133 and y==0 and ground and abs(down-low)<.3 and top()[3]==landAt,('back down',at(),low)
    # The aisle runs up through the rows in the north-west, along (134.9, -1.4) to (128.9, 1.75).
    js("sim.teleport(135.6,-1.77,Math.atan2(6,-3.15),0)");page.keyboard.down('w');step(1.5);page.keyboard.up('w')
    x,up,y,ground=at();assert x<128.6 and y==0 and ground and up-low>.6,('the aisle',at(),low)
    climb(7.4,1);page.keyboard.down('w');step(1.5);page.keyboard.up('w')
    assert top()[0]==0 and 132.6<at()[0]<133.2,('bikes stop at the first row',at())
    # Starting and stopping ease over a few frames.
    js("sim.teleport(4.6,0,Math.PI/2)");page.keyboard.down('w');step(1/60)
    v=js("Math.hypot(sim.player.vx,sim.player.vz)");step(.6);page.keyboard.up('w')
    assert 0<v<2 and abs(js("Math.hypot(sim.player.vx,sim.player.vz)")-5.9)<.1,v
    step(1/60);assert 3<js("Math.hypot(sim.player.vx,sim.player.vz)")<5.8
    step(.6);assert js("sim.player.vx===0&&sim.player.vz===0")
    # FOV widens with boost speed, eases back, and stays put with reduced motion.
    js("sim.teleport(4.6,0,Math.PI/2,1);sim.prefs.motion=true")
    page.keyboard.down('Shift');page.keyboard.down('w')
    for _ in range(90):js("sim.walk(1/60);sim.speedKick(1/60)")
    kick=js("sim.state.kick");js("sim.updateCamera()");fov=js("sim.camera.fov")
    assert 6<kick<=8 and abs(fov-js("sim.state.baseFov")-kick)<1e-6,(kick,fov)
    js("sim.prefs.motion=false;sim.speedKick(1/60)");assert js("sim.state.kick")==0
    page.keyboard.up('w');page.keyboard.up('Shift')
    js("sim.prefs.motion=true;sim.teleport(4.6,0,Math.PI/2);sim.updateCamera()")
    print('Landing on benches, easing and speed FOV passed')

def goals(page,js,press):
    assert js("[sim.medal(0,18),sim.medal(0,18.1),sim.medal(0,36.1),sim.medal(3,92),sim.medal(3,78),sim.medal(3,57),sim.medal(1,94),sim.medal(2,25)]")==[0,1,-1,0,1,-1,0,-1]
    js("sim.teleport(4.6,0,Math.PI/2);sim.render()")
    near=js("(()=>{const l=sim.locations.filter(p=>!sim.prefs.visited.includes(p.id));return l.sort((a,b)=>Math.hypot(a.x-sim.player.x,a.z-sim.player.z)-Math.hypot(b.x-sim.player.x,b.z-sim.player.z))[0]})()")
    chip=lambda:js("document.getElementById('goal').hidden?null:document.getElementById('goalGo').textContent")
    assert chip()=='Next · '+near['name']+'G',chip()
    press('g');assert js("sim.state.target?.id")==near['id'] and chip() is None,'G sets the waypoint and hides the chip'
    press('Escape');js("sim.updateGoal()");assert js("sim.state.target")==None and chip()
    js("document.getElementById('goalGo').focus()");press('Enter')
    assert js("sim.state.target?.id")==near['id'],'focus and Enter'
    press('Escape')
    js("""()=>{const b=Array.from({length:17},(_,i)=>({pressed:i===11,value:+(i===11)}));
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[{connected:true,axes:[0,0,0,0],buttons:b}]});sim.pollPad();
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[]});sim.pollPad()}""")
    assert js("sim.state.target?.id")==near['id'],'R3 follows the goal'
    press('Escape');js("sim.inputKind('keyboard');sim.updateGoal()")
    saved=js("JSON.stringify(sim.prefs)")
    js("sim.prefs.visited=sim.locations.map(p=>p.id);sim.prefs.stamps=[0,1,2];sim.updateGoal()")
    # Standing at the goal's place, the chip starts the event or explores the bear instead of setting a waypoint.
    assert chip()=='Start · Spring WeekendG',chip()
    press('g');assert js("sim.state.panel")=='brief' and 'Spring Weekend' in page.inner_text('#panelTitle');press('Escape')
    js("sim.prefs.stamps=[0,1,2,3,4,5];sim.prefs.bears=['bear0'];sim.updateGoal()")
    assert chip()=='Next · Little Bear FountainG',chip()
    raw=js("localStorage.getItem('brunos-brown-v1')")
    js("const p=sim.bears[1];sim.teleport(p.x+3.2,p.z,Math.PI/2);sim.step(.1);sim.updateGoal()")
    assert chip()=='Explore · Little Bear FountainG' and js("document.getElementById('goalGo').getAttribute('aria-label')")=='Explore Little Bear Fountain',chip()
    press('g');assert js("sim.state.panel")=='bear' and js("sim.prefs.bears.includes('bear1')") and js("sim.state.target")==None,'G explores a bear in range'
    press('Escape');js("r=>localStorage.setItem('brunos-brown-v1',r)",raw);js("sim.teleport(4.6,0,Math.PI/2)")
    js("sim.prefs.bears=sim.bears.map(b=>b.id);sim.updateGoal()");assert chip() is None
    js("s=>{Object.assign(sim.prefs,JSON.parse(s));sim.updateGoal()}",saved)
    js("document.getElementById('goalOff').click()")
    assert chip() is None and not js("sim.prefs.goals") and not js("JSON.parse(localStorage.getItem('brunos-brown-v1')).goals")
    press('h');js("document.querySelector('[data-pref=goals]').click()");press('Escape');js("sim.updateGoal()")
    assert js("sim.prefs.goals") and chip()
    print('Next-goal chip and medal thresholds passed')

def audio(page,js,press):
    assert not js("sim.prefs.sound") and js("sim.audio.ctx===undefined&&sim.audio.master===undefined"),'no audio graph while muted'
    press('v')
    assert js("sim.prefs.sound&&sim.audio.master instanceof GainNode&&sim.audio.ctx.state!=='closed'")
    assert js("Math.abs(sim.audio.master.gain.value-sim.prefs.volume)<1e-6&&sim.audio.ambience.wind.g instanceof GainNode")
    # When the browser keeps the context suspended (no key press or tap yet), a toast explains how to start sound.
    js("Object.defineProperty(sim.audio.ctx,'state',{configurable:true,get:()=>'suspended'});sim.startAudio()")
    page.wait_for_function("document.getElementById('notice').textContent==='Press a key or tap to start sound'")
    js("delete sim.audio.ctx.state")
    press('h')
    js("const v=document.getElementById('volume');v.value=.3;v.dispatchEvent(new Event('input'))")
    assert js("sim.prefs.volume")==.3 and js("JSON.parse(localStorage.getItem('brunos-brown-v1')).volume")==.3
    press('Escape');press('v')
    page.wait_for_function("sim.audio.ctx.state==='suspended'")
    assert not js("sim.prefs.sound");js("sim.prefs.volume=.8")
    print('Audio graph only with sound on, volume saved')

def crash(js,errors):
    assert not errors,errors
    # A broken activity throws from updateActivity on every frame until it is repaired.
    js("sim.teleport(4.6,0,Math.PI/2);sim.state.activity={i:1,t:0,done:false};sim.render()")
    assert len(errors)==1 and 'Frame error' in errors[0],errors
    js("Object.assign(sim.state.activity,{buttons:[],tune:[{notes:[0],gaps:[],beat:1}],score:0,ready:true,lastKey:1e9});sim.render();sim.render()")
    assert len(errors)==1 and js("document.getElementById('glLost').hidden"),'one error is logged and play continues'
    js("delete sim.state.activity.buttons;for(let i=0;i<4;i++)sim.render()")
    assert len(errors)==5 and 'Something went wrong' in js("document.getElementById('glLost').textContent")
    js("sim.state.activity=null;const b=document.getElementById('glLost');b.hidden=true;b.innerHTML='';sim.resetFrameErrors();sim.render()")
    errors.clear()
    print('Frame errors are caught and a reload is offered')

def pinch(page,js):
    cdp=page.context.new_cdp_session(page)
    cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':5})
    def touch(kind,*pts):
        cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
    def spread(a,b,d):
        touch('touchStart',(a,300));touch('touchStart',(a,300),(b,300))
        for i in range(10):touch('touchMove',(a-i*d,300),(b+i*d,300))
        touch('touchEnd',(a,300));touch('touchEnd')
    js('sim.teleport(4.6,0,Math.PI/2)')
    yaw=js('sim.state.yaw')
    spread(400,600,15)
    assert js('sim.state.zoom')<.8 and js('sim.state.yaw')==yaw,'pinch out zooms in without turning'
    spread(300,700,-15)
    assert js('sim.state.zoom')>1.2
    touch('touchStart',(400,300))
    for i in range(10):touch('touchMove',(400+i*10,300))
    touch('touchEnd')
    assert js('sim.state.yaw')<yaw-.2,'one finger looks again'
    cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':False})
    print('Pinch zoom passed')

def adapting(js):
    # Auto quality with synthetic frame times: slow frames lower the pixel ratio 15% at a time to .6, with
    # two seconds between changes, then turn shadows off; fast frames raise it after four seconds.
    result=js("""()=>{
      const {adaptive:a,adaptQuality,qualityChanged,renderer,prefs,state}=sim,log=[];
      prefs.quality='Auto';a.off=false;qualityChanged();
      const base=renderer.getPixelRatio();
      let t=0;
      const run=(ms,seconds)=>{for(let i=0;i<seconds*1000/ms;i++){t+=ms/1000;const r=renderer.getPixelRatio(),s=renderer.shadowMap.enabled;
        adaptQuality(ms/1000);if(renderer.getPixelRatio()!==r||renderer.shadowMap.enabled!==s)log.push([+t.toFixed(2),+renderer.getPixelRatio().toFixed(3),renderer.shadowMap.enabled])}};
      run(16,3);const steady=log.length;
      run(28,12);const slow=log.slice();
      run(35,4);const dark=!renderer.shadowMap.enabled;
      state.panel='map';run(10,8);const paused=log.length;state.panel='';
      run(10,3.9);const early=log.length;run(10,6);const raised=log.slice(early);
      prefs.quality='High';qualityChanged();const high=renderer.getPixelRatio();run(60,6);
      const fixed=renderer.getPixelRatio()===high&&renderer.shadowMap.enabled;
      prefs.quality='Auto';a.off=true;a.noShadows=false;qualityChanged();
      return {base,steady,slow,dark,paused,early,raised,fixed,restored:[renderer.getPixelRatio(),renderer.shadowMap.enabled]};
    }""")
    print('Adaptive quality',result)
    base,slow=result['base'],result['slow']
    assert result['steady']==0,'steady 16 ms frames keep the resolution'
    ratios=[r for _,r,_ in slow]
    assert ratios[0]<base and abs(ratios[0]-base*.85)<.01 and min(ratios)>=.6-1e-9 and abs(ratios[-1]-.6)<1e-6,slow
    assert all(b[0]-a[0]>=2-1e-6 for a,b in zip(slow,slow[1:])),'two seconds between changes'
    assert all(s for *_,s in slow),'shadows stay on while frames are only over 24 ms'
    assert result['dark'] and result['paused']==len(slow)+1,'over 30 ms at the floor turns shadows off; panels pause sampling'
    assert result['early']==result['paused'] and result['raised'] and result['raised'][0][1]>.6,'fast frames raise the resolution after four seconds'
    assert result['fixed'] and result['restored']==[base,True],result

def saves(js):
    clean=js("""sim.sanitize({visited:null,stamps:[1,1,'2',9,3.5,5],bears:['bear0',4,'bear0','bogus'],courses:'jos',outfit:2,quality:'Ultra',
      sound:'yes',motion:false,best:[3],lookSpeed:9,invertY:1,extra:1,volume:'loud'},{bears:['bear0'],visited:[],courses:['jos']})""")
    assert clean['visited']==[] and clean['stamps']==[1,5] and clean['bears']==['bear0'] and clean['courses']==[] and clean['outfit']==0
    assert clean['quality']=='Auto' and clean['sound']==False and clean['motion']==False and clean['best']=={} and clean['lookSpeed']==2.5
    assert clean['invertY']==False and 'extra' not in clean and clean['volume']==.8 and clean['goals']==True
    assert js("sim.sanitize({goals:false}).goals===false&&sim.sanitize({goals:0}).goals===true")
    assert js("[sim.sanitize({volume:3}).volume,sim.sanitize({volume:-1}).volume,sim.sanitize({volume:.45}).volume,sim.sanitize({volume:NaN}).volume]")==[1,0,.45,.8]
    assert js("sim.sanitize(null).stamps.length===0&&sim.sanitize([]).quality==='Auto'")
    best=js("sim.sanitize({best:{snow:3,organ:'2',dance:-1,convocation:2.5,concert:null,commencement:[4],dash:NaN,zero:0}}).best")
    assert best=={'snow':3,'convocation':2.5,'zero':0},best
    # With the game's ids, records for events that no longer exist are dropped.
    kept=js("sim.sanitize({best:{snow:3,retired:1,convocation:2,toString:4}},sim.known).best")
    assert kept=={'snow':3,'convocation':2} and js("sim.known.best.includes('commencement')"),kept
    # A reset's time stamp: a whole millisecond count, not in the future beyond a day of clock skew.
    epochs=js("now=>[1.5,-1,2**53,NaN,'5',null,now+2*864e5,now+36e5,now,1].map(e=>sim.sanitize({epoch:e}).epoch===e)",js('Date.now()'))
    assert epochs==[False]*7+[True]*3,epochs
    js("sim.prefs.quality='Low';sim.prefs.lookSpeed=1.5;sim.prefs.volume=.35;sim.resetProgress()")
    after=js("JSON.parse(localStorage.getItem('brunos-brown-v1'))")
    assert after['stamps']==after['bears']==after['courses']==[] and after['best']=={} and after['outfit']==0 and not after['courseBadge'],after
    assert after['quality']=='Low' and after['lookSpeed']==1.5 and after['motion']==False and after['volume']==.35,after
    # A stale tab's older save does not revive reset progress.
    epoch=js("sim.prefs.epoch");assert epoch>0 and after['epoch']==epoch
    js("localStorage.setItem('brunos-brown-v1',JSON.stringify({stamps:[0,1],bears:['bear0'],epoch:0}));sim.save()")
    after=js("JSON.parse(localStorage.getItem('brunos-brown-v1'))")
    assert after['stamps']==after['bears']==[] and after['epoch']==epoch,after
    # Another tab's save merges in: lists unite, the better record stays, and its settings take effect here.
    tab=js("JSON.parse(localStorage.getItem('brunos-brown-v1'))")
    def other(o,event='storage'):
        js("""([o,event])=>{const v=JSON.stringify(o);localStorage.setItem('brunos-brown-v1',v);
          if(event==='storage')dispatchEvent(new StorageEvent('storage',{key:'brunos-brown-v1',newValue:v}));
          else if(event==='pageshow')dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
          else document.dispatchEvent(new Event('visibilitychange'))}""",[{**tab,**o},event])
    js("sim.prefs.stamps=[1];sim.prefs.best={convocation:9,concert:5}")
    js("sim.renderer.shadowMap.enabled=false")  # As Low quality left it.
    js("sim.settingsPanel()")
    other({'stamps':[2],'bears':['bear1','bogus'],'visited':['main'],'best':{'convocation':8,'concert':3},'courseBadge':True,'quality':'High','invertY':True})
    p=js("sim.prefs")
    assert p['stamps']==[1,2] and p['bears']==['bear1'] and p['visited']==['main'] and p['best']=={'convocation':8,'concert':5},p
    assert p['courseBadge'] and p['quality']=='High' and p['invertY'] and js("sim.patch3D.visible"),p
    assert js("sim.renderer.shadowMap.enabled&&document.getElementById('quality').value==='High'"),'adopted quality applies and shows in the open panel'
    assert js("document.querySelector('[data-pref=invertY]').getAttribute('aria-pressed')")=='true'
    js("sim.closePanel()")
    js("sim.save()");assert js("JSON.parse(localStorage.getItem('brunos-brown-v1')).stamps")==[1,2]
    # A setting changed here and not yet saved stays; saving progress keeps another tab's newer settings.
    tab=js("JSON.parse(localStorage.getItem('brunos-brown-v1'))")
    js("sim.prefs.lookSpeed=2")
    other({'lookSpeed':.6,'motion':True,'quality':'Low'})
    assert js("[sim.prefs.lookSpeed,sim.prefs.motion,sim.prefs.quality]")==[2,True,'Low']
    assert not js("sim.renderer.shadowMap.enabled")
    js("sim.save()");assert js("JSON.parse(localStorage.getItem('brunos-brown-v1')).lookSpeed")==2
    js("localStorage.setItem('brunos-brown-v1',JSON.stringify({...JSON.parse(localStorage.getItem('brunos-brown-v1')),quality:'High',outfit:1}))")
    js("sim.prefs.stamps=[1,2,3];sim.save()")
    saved=js("JSON.parse(localStorage.getItem('brunos-brown-v1'))")
    assert saved['quality']=='High' and saved['outfit']==1 and saved['stamps']==[1,2,3] and saved['lookSpeed']==2,saved
    assert js("sim.prefs.quality==='High'&&sim.renderer.shadowMap.enabled&&sim.prefs.outfit===1"),'a progress save adopts the stored settings'
    # Sound follows another tab: the graph starts, sound buttons update, and it stops again.
    tab=js("JSON.parse(localStorage.getItem('brunos-brown-v1'))")
    other({'sound':True})
    assert js("sim.prefs.sound") and js("sim.audio.master instanceof GainNode"),'sound turned on in another tab'
    assert js("(d=>(d.innerHTML=sim.soundFace(''),d.innerHTML))(document.createElement('div'))===document.getElementById('audio').innerHTML")
    other({'sound':False,'volume':.4})
    state=js("()=>new Promise(r=>{const t=Date.now();(function w(){sim.audio.ctx.state==='suspended'||Date.now()-t>3000?r(sim.audio.ctx.state):setTimeout(w,20)})()})")
    assert state=='suspended' and not js("sim.prefs.sound") and js("Math.abs(sim.audio.master.gain.value-.4)<.05||sim.prefs.volume===.4"),state
    assert js("(d=>(d.innerHTML=sim.soundFace(''),d.innerHTML))(document.createElement('div'))===document.getElementById('audio').innerHTML")
    # A page restored from the back-forward cache, or brought back to the foreground, reads the save again.
    other({'quality':'Low','stamps':[1,2,3,4]},'pageshow')
    assert js("sim.prefs.quality==='Low'&&!sim.renderer.shadowMap.enabled&&sim.prefs.stamps.includes(4)")
    other({'quality':'Auto','labels':False},'visible')
    assert js("sim.prefs.quality==='Auto'&&sim.renderer.shadowMap.enabled&&!sim.prefs.labels")
    # A reset in another tab clears this one; its settings come along.
    other({'epoch':epoch+5,'quality':'High','labels':True,'stamps':[],'bears':[],'visited':[],'best':{},'courseBadge':False,'outfit':0})
    p=js("sim.prefs")
    assert p['stamps']==p['bears']==p['visited']==[] and p['best']=={} and p['epoch']==epoch+5 and p['quality']=='High' and not js("sim.patch3D.visible"),p
    js("Object.assign(sim.prefs,{quality:'Auto',lookSpeed:1,invertY:false,volume:.8});sim.save()")
    # Storage that refuses writes, as in some private windows, gets one explanation and play goes on.
    notice=js("""()=>{
        const set=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')};
        try{sim.save();sim.save()}finally{Storage.prototype.setItem=set}
        return new Promise(r=>setTimeout(()=>r(document.getElementById('notice').textContent),700))
    }""")
    assert notice=='Progress can’t be saved in this browser window',notice
    js("sim.save()")
    print('Save sanitizing, reset and cross-tab settings passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        run(*test_page(b))
        b.close()
