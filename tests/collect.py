"""Cracked birbs, honors, the record book, the dressing room and saves from before they existed."""
from sim import test_page, browser, sync_playwright
from traffic import SETUP

def run(page,errors):
    js=page.evaluate;js(SETUP);js('sim.crowd.off=true')
    # Every birb stands in the open where Bruno can touch it: on the ground, or on a roof high above it.
    birbs=js("""()=>{const {birbs,elevation,isBlocked,webFloor,webObstruction,findWay}=sim,bad=[],main=sim.locations.find(l=>l.id==='main');
        for(const p of birbs){const up=p.y-elevation(p.x,p.z);
            if(p.roof?up<8||Math.abs(webFloor(p.x,p.z,1e6)-p.y)>.3:Math.abs(up)>1||isBlocked(p.x,p.z,.6,0))bad.push([p.id,up]);
            if(!p.roof&&toRoad(p.x,p.z).d<1)bad.push([p.id,'on a street',toRoad(p.x,p.z).d]);
            if(!p.roof){const w=findWay(main,p,.78),e=w.at(-1);if(Math.hypot(e.x-p.x,e.z-p.z)>1.5)bad.push([p.id,'no way'])}
            for(const o of birbs)if(o!==p&&Math.hypot(o.x-p.x,o.z-p.z)<12)bad.push([p.id,o.id])}
        return {n:birbs.length,roofs:birbs.filter(p=>p.roof).length,high:Math.max(...birbs.map(p=>p.y-elevation(p.x,p.z))),bad}}""")
    print('Birbs',birbs);assert js("""()=>{const l=Object.values(sim.birbLooks);return sim.birbs.every(p=>sim.birbLooks[p.id])&&new Set(l.map(b=>b.name)).size===24&&new Set(l.map(b=>b.wool+b.stitch+b.extra)).size===24&&sim.birbField.body.isBatchedMesh}"""),'every birb looks different';assert birbs['n']==24 and birbs['roofs']==6 and birbs['high']>45 and not birbs['bad'],birbs
    # Walking into one picks it up, once. One on a roof can't be picked up from the ground.
    found=js("""()=>{const {birbs,player,prefs,tickBirbs}=sim,g=birbs.find(p=>!p.roof),r=birbs.find(p=>p.roof),out=[];
        const at=(p,y)=>{Object.assign(player,{x:p.x,z:p.z,y});tickBirbs()};
        at(r,0);out.push(prefs.pots.length);at(g,0);at(g,0);out.push(prefs.pots.join()===g.id,document.getElementById('notice').textContent.includes('1 of 24'));
        at(r,r.y-sim.elevation(r.x,r.z));out.push(prefs.pots.length);return out}""")
    print('Found',found);assert found==[0,True,True,2],found
    # The clue list leads to the right spot, and a jump there is a walk away.
    page.keyboard.press('KeyJ');page.click('#toBirbs')
    assert page.locator('[data-birb]').count()==24 and page.locator('[data-birb][disabled]').count()==2
    page.locator('[data-birb]:not([disabled])').first.click()
    assert js("sim.state.target.id.startsWith('birb:')&&!sim.state.panel");js("sim.state.target=null")
    # Rewards arrive with the sixth, the fourteenth and the last.
    page.keyboard.press('KeyJ');page.click('#toWardrobe')
    locked=js("[...document.querySelectorAll('[data-wear][disabled]')].map(b=>b.dataset.wear)")
    print('Locked',locked);assert set(locked)=={'jersey:2','jersey:3','hat:grad','hat:bowler','face:specs','neck:bow','back:cape'},locked
    page.click('#wardrobeDone')
    gifts=js("""()=>{const {birbs,player,prefs,tickBirbs}=sim,out=[];for(const p of birbs){Object.assign(player,{x:p.x,z:p.z,y:p.y-sim.elevation(p.x,p.z)});tickBirbs();
        const t=document.getElementById('notice').textContent;if(t.includes('makers'))out.push([prefs.pots.length,t.trim()])}return out}""")
    print('Gifts',gifts);assert [g[0] for g in gifts]==[6,14,24],gifts
    # Dress up. What is worn shows on Bruno, one hat at a time, and is kept.
    page.keyboard.press('KeyJ');page.click('#toWardrobe')
    paint="()=>{const c=document.getElementById('mirror'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=16)h=(h*31+d[i])|0;return h}"
    before=js(paint)
    # Each kind of thing has a page of its own.
    wear=lambda tab,w:(page.click('[data-tab="%s"]'%tab),page.click('[data-wear="%s"]'%w))
    for tab,w in [('hat','hat:bowler'),('face','face:specs'),('more','neck:bow'),('more','back:pack'),('top','jersey:1')]:wear(tab,w)
    page.wait_for_timeout(150);after=js(paint)
    page.locator('#mirrorTurn').fill('2.4');page.wait_for_timeout(150);turned=js(paint)
    assert len({before,after,turned})==3 and js("sim.prefs.look")=='bowler,specs,bow,pack' and js("sim.prefs.outfit")==1
    wear('hat','hat:beanie');assert page.get_attribute('[data-wear="hat:bowler"]','aria-pressed')=='false'
    wear('more','back:');page.click('#wardrobeDone');js("sim.render()")
    worn=js("sim.wearsNow()");print('Worn',worn);assert worn==['beanie','specs','bow'],worn
    # The mortarboard takes the place of a hat.
    js("sim.prefs.stamps.push(5);sim.setWear('hat','grad');sim.render()")
    assert js("sim.prefs.cap&&!sim.wearsNow().includes('beanie')&&sim.prefs.look==',specs,bow,'")
    js("sim.setWear('hat','boater');sim.render()");assert js("!sim.prefs.cap&&sim.wearsNow().includes('boater')")
    # The record book counts what Bruno does, but not jumps across the map.
    miles=js("""()=>{const {prefs,state,player,tickHonors}=sim,s=prefs.stats;sim.teleport(4.6,0,0);tickHonors(1/60);const from=[...s.m];
        sim.setMode(1,true);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));for(let i=0;i<120;i++){sim.step(1/60);tickHonors(1/60)}dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
        const rode=s.m[1]-from[1];sim.teleport(400,-400,0);tickHonors(1/60);return {rode,jump:s.m.reduce((a,b)=>a+b)-from.reduce((a,b)=>a+b)-rode,top:s.top[1],time:s.time}}""")
    print('Distance',miles);assert 8<miles['rode']<30 and miles['jump']<1 and 5<miles['top']<20 and miles['time']>1.9,miles
    won=js("""()=>{const {prefs}=sim;document.getElementById('notice').classList.remove('show');sim.awardHonors();const first=[...prefs.honors],text=document.getElementById('notice').textContent;
        prefs.stats.buses=1;sim.awardHonors();const again=prefs.honors.length;sim.awardHonors();return {first,text,again,last:prefs.honors.at(-1),same:prefs.honors.length===again,named:document.getElementById('notice').textContent}}""")
    print('Honors',won);assert 'carberry' in won['first'] and 'honors earned' in won['text'] and won['last']=='bus' and won['same'] and 'Exact change' in won['named'],won
    page.keyboard.press('KeyJ');page.click('#toRecord')
    assert page.locator('.honors .earned').count()==js("sim.prefs.honors.length") and page.locator('.honors>div').count()==js("sim.honors.length")
    page.click('#recordDone');assert js("sim.state.panel")=='journal';page.keyboard.press('Escape')
    # Saves: an old one opens as it was, a broken one is cleaned, and something not earned is taken off.
    saves=js("""()=>{const s=sim.sanitize,old=s({visited:['main'],stamps:[1],best:{},outfit:1,volume:.5}),bad=s({pots:[1,'uh','uh'],honors:'x',look:7,eyes:'yes',stats:{m:[1,'2',-5,NaN],top:[1e9],time:'a',falls:3}});
        return {old:[old.outfit,old.pots,old.honors,old.look,old.eyes,old.stats],bad:[bad.pots,bad.honors,bad.look,bad.eyes,bad.stats]}}""")
    print('Saves',saves)
    empty=dict(m=[0]*5,top=[0]*5,time=0,falls=0,dips=0,buses=0,cards=0)
    assert saves['old']==[1,[],[],',,,',False,empty] and saves['bad']==[['uh'],[],',,,',False,dict(empty,m=[1,0,0,0,0],top=[60,0,0,0,0],falls=3)],saves
    assert js("()=>{const k=JSON.parse(localStorage.getItem('brunos-brown-v1'));return k.pots.length===24&&k.look===sim.prefs.look&&k.stats.buses===1}")
    # Another tab with other finds: both count, and distances aren't added twice.
    merged=js("""()=>{const {prefs}=sim,o=JSON.parse(localStorage.getItem('brunos-brown-v1'));o.stats.m[2]=777;o.stats.m[1]=0;o.honors=['owl'];localStorage.setItem('brunos-brown-v1',JSON.stringify(o));
        const had=prefs.stats.m[1];dispatchEvent(new StorageEvent('storage',{key:'brunos-brown-v1',newValue:JSON.stringify(o)}));return [prefs.stats.m[2]===777,prefs.stats.m[1]===had,prefs.honors.includes('owl')&&prefs.honors.includes('bus')]}""")
    print('Tabs',merged);assert all(merged),merged
    # Starting over empties the lot but keeps the settings.
    js("sim.prefs.eyes=true;sim.resetProgress()")
    assert js("()=>{const p=sim.prefs;return !p.pots.length&&!p.honors.length&&p.look===',,,'&&!p.stats.m.some(Boolean)&&!p.stats.buses&&p.eyes}")
    js("sim.prefs.eyes=false;sim.render()");assert js("sim.wearsNow()")==[]
    assert not errors,errors
    print('Birbs, honors and dressing room passed')

def eyes(page,errors):
    js=page.evaluate;js("sim.teleport(4.6,0,1.2);sim.render()")
    look="""()=>{const {camera:c,player:p}=sim;return {near:Math.hypot(c.position.x-p.x,c.position.z-p.z),up:c.position.y-p.y-sim.elevation(p.x,p.z),bear:sim.bruno.pivot.visible}}"""
    page.keyboard.press('KeyX');js("sim.render()");a=js(look);print('Eyes',a)
    assert js("sim.prefs.eyes") and a['near']<.1 and 1.5<a['up']<2.2 and not a['bear'],a
    # Every way of getting around has a view, over the handlebars or under the wing.
    for m in range(5):
        js("m=>{sim.setMode(m,true);sim.step(.1);sim.render()}",m);a=js(look);assert a['near']<.6 and .9<a['up']<2.6 and not a['bear'],(m,a)
    js("sim.setMode(0,true)")
    # A postcard, a tradition and the dressing room still show the bear.
    page.keyboard.press('KeyP');js("sim.render()");assert js(look)['bear'] and js(look)['near']>1;page.keyboard.press('Escape')
    js("sim.beginEvent(0);sim.render()");assert js("sim.bruno.pivot.visible");js("sim.endActivity();sim.render()");assert not js("sim.bruno.pivot.visible")
    js("sim.wardrobePanel()");n=js("""()=>{const c=document.getElementById('mirror'),d=c.getContext('2d').getImageData(180,200,80,80).data;let dark=0;for(let i=0;i<d.length;i+=4)if(d[i]<190)dark++;return dark}""")
    assert n>1500,n;page.click('#wardrobeDone')
    # Zooming out leaves, zooming all the way in goes back, and the settings have a switch.
    js("()=>{for(let i=0;i<8;i++)sim.zoomTo(sim.state.zoom*1.1);sim.render()}");assert not js("sim.prefs.eyes") and js(look)['near']>2
    dive="()=>{for(let i=0;i<40;i++)sim.zoomTo(sim.state.zoom*.9)}"
    js(dive);assert not js("sim.prefs.eyes") and js("sim.state.zoom")==.54,'one long zoom stops at the closest view'
    page.wait_for_timeout(350);js(dive);assert js("sim.prefs.eyes")
    page.keyboard.press('KeyH');page.click('[data-pref="eyes"]');page.keyboard.press('Escape');js("sim.render()");assert not js("sim.prefs.eyes") and js(look)['bear']
    assert not errors,errors
    print('First person passed')

def phone(b):
    page,errors=test_page(b,390,844,csp=True);js=page.evaluate
    for w,h in [(390,844),(844,390),(320,568)]:
        page.set_viewport_size(dict(width=w,height=h))
        for name in ['runsPanel','birbsPanel','recordPanel','wardrobePanel']:
            js("n=>sim[n]()",name);page.wait_for_timeout(120)
            out=js("""()=>{const d=document.querySelector('.dialog'),r=d.getBoundingClientRect(),c=d.querySelector('.content');
                const wide=[...d.querySelectorAll('*')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&(b.right>r.right+1||b.left<r.left-1)}).length;
                // Those on a page that is closed have no box. tests/people.py opens every page.
                const small=[...c.querySelectorAll('button')].filter(b=>!b.closest('[hidden]')&&b.getBoundingClientRect().height<32).length;
                return {in:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight+1,wide,small,scroll:c.scrollWidth-c.clientWidth}}""")
            assert out['in'] and not out['wide'] and not out['small'] and out['scroll']<=1,(w,h,name,out)
            js("sim.closePanel()")
    assert not errors,errors
    print('Panels fit phones')

if __name__=='__main__':
    with sync_playwright() as p:
        for t in [lambda b:run(*test_page(b,csp=True)),lambda b:eyes(*test_page(b,csp=True)),phone]:
            b=browser(p);t(b);b.close()
