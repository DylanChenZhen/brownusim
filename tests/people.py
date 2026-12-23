"""Bruno as the player made him, and everybody else on campus: the look and its saves, what others see, the dressing room, faces and the shared crowd."""
import sys
from pathlib import Path
from preview import browser, sync_playwright
from sim import test_page
from controls import gamepad

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import serve

BASE=dict(x=1,y=0,z=0,a=0,speed=0,mode=0)
# The first locked choice of every kind.
LOCKED={'hat:grad','hat:bowler','face:specs','neck:bow','back:cape','jersey:2','jersey:3'}

def check():
    """The server takes bounded whole numbers and nothing else, and leaves out a look it doesn't know."""
    top=[n-1 for n in serve.BEAR]
    assert serve.avatar(dict(BASE,bear=top))['bear']==top
    for plain in [dict(BASE),dict(BASE,bear=None),dict(BASE,bear=[1,2]),dict(BASE,bear=top+[0]),dict(BASE,bear=[top[0]+1]+top[1:])]:
        assert 'bear' not in serve.avatar(plain),plain
    for bad in ['hello',{},7,True,[],['a']*19,[0]*18+['1'],[True]+top[1:],[-1]+top[1:],[1.5]+top[1:],[256]+top[1:],[0]*33,[[0]]*19]:
        try:serve.avatar(dict(BASE,bear=bad))
        except ValueError:continue
        raise AssertionError('Accepted a malformed look: %r'%(bad,))
    print('Looks are checked field by field')

def looks(page,errors):
    js=page.evaluate
    sizes=js("Object.values(sim.lookFields)");assert tuple(sizes)==serve.BEAR,(sizes,serve.BEAR)
    # Every number of every field comes back from a save and from a message, and draws.
    r=js("""()=>{const {lookFields,prefs}=sim,bad=[],keep={look:prefs.look,bear:prefs.bear,outfit:prefs.outfit,pots:prefs.pots,runs:prefs.runs,bears:prefs.bears,stamps:prefs.stamps};
      const plain=sim.unpackLook(Object.keys(lookFields).map(()=>0));
      const all=Object.keys(lookFields).flatMap(k=>Array.from({length:lookFields[k]},(_,i)=>[k,i]));
      for(const [k,i] of all){const look={...plain,[k]:i},list=sim.packLook(look),back=sim.unpackLook(JSON.parse(JSON.stringify(list)));if(JSON.stringify(back)!==JSON.stringify(look))bad.push([k,i,'message']);
        sim.writeLook(look);if(sim.readLook()[k]!==i&&!['hat','face','neck','back','cloth'].includes(k))bad.push([k,i,'save'])}
      Object.assign(prefs,keep);
      const size=JSON.stringify(sim.packLook(Object.fromEntries(Object.entries(lookFields).map(([k,n])=>[k,n-1])))).length;
      return {bad,n:all.length,size}}""")
    print('Looks',r);assert not r['bad'] and r['n']==sum(serve.BEAR) and r['size']<80,r
    # Old saves open as they were, broken ones are cleaned, and what isn't earned comes off.
    old=js("""()=>{const s=o=>sim.sanitize(o,sim.known),a=s({visited:['main'],outfit:1,look:'beanie,shades,scarf,pack'}),b=s({bear:'999.x.-1.2',closet:'zzz;1.2;',look:'bowler,<b>,bow,cape',outfit:2}),
        c=s({bear:'5.2',closet:7});
      return {a:[a.look,a.outfit,a.bear,a.closet,sim.readLook(a).fur],b:[b.look,b.outfit,b.bear,b.closet],c:[sim.readLook(c).fur,sim.readLook(c).mark,sim.readLook(c).number,c.closet]}}""")
    print('Saves',old)
    assert old['a']==['beanie,shades,scarf,pack',1,'','',0] and old['c']==[5,2,0,''],old
    assert old['b'][0]==',,,' and old['b'][1]==0 and old['b'][3]=='' and old['b'][2].split('.')[:4]==['0','0','0','2'],old
    # A look by chance never holds anything that is still locked.
    assert js("""()=>{const w=sim.wears;for(let i=0;i<400;i++){const l=sim.randomLook();if(!sim.unpackLook(sim.packLook(l)))return false;
      for(const s of ['hat','face','neck','back'])if(l[s]&&w[s][l[s]-1][2]&&!w[s][l[s]-1][2](sim.prefs))return false;if(sim.clothColors[l.cloth][3]&&!sim.clothColors[l.cloth][3](sim.prefs))return false}return true}""")
    print('Looks, old saves and locks passed')

    # Friends: a full look, one from an older game, and one nobody can read.
    seen=js("""()=>{const at={slot:1,x:3,y:0,z:4,a:0,speed:0,mode:0},look=sim.unpackLook(sim.packLook());Object.assign(look,{fur:4,top:3,hat:3,shoes:2,number:30,neck:1,back:1,held:1});
      const out=[],show=p=>{sim.syncPeers({slot:0,peers:[{...at,...p}]});sim.peerMotion(.1);const a=sim.party.others.get(1);out.push([a.rig.look.fur,a.rig.look.top,a.rig.look.number,sim.wearsNow(a.rig).join()]);sim.render()};
      sim.party.joined=true;show({look:0,bear:sim.packLook(look)});show({look:1});show({});show({look:0,bear:'<b>'});show({look:0,bear:[1,2,3]});show({look:0,bear:sim.packLook(look).map(()=>999)});
      sim.syncPeers({slot:0,peers:[]});sim.party.joined=false;return out}""")
    print('Friends',seen)
    assert seen[0]==[4,3,30,'bowler,scarf,pack,coffee'] and seen[1]==[0,0,0,'beanie'] and all(s==[0,0,0,''] for s in seen[2:]),seen
    # Somebody who changed nothing sends what the game always sent.
    sent=js("()=>{const a=sim.myState();sim.setLook('fur',3);const b=sim.myState();sim.setLook('fur',0);return [a.bear??null,b.bear,sim.lookFields&&JSON.stringify(b).length]}")
    assert sent[0] is None and len(sent[1])==len(serve.BEAR) and sent[1][0]==3 and sent[2]<400,sent
    assert serve.avatar(js("()=>{sim.setLook('fur',3);const s=sim.myState();sim.setLook('fur',0);return s}"))['bear']==sent[1]
    assert not errors,errors
    print('Friends of every version passed')

def room(page,errors):
    js=page.evaluate
    paint="()=>{const c=document.getElementById('mirror'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=16)h=(h*31+d[i])|0;return h}"
    js("()=>{sim.prefs.motion=false;sim.wardrobePanel()}")
    locked=set(js("[...document.querySelectorAll('[data-wear][disabled],[data-look][disabled]')].map(b=>b.dataset.wear??b.dataset.look)"))
    print('Locked',locked);assert locked==LOCKED,locked
    # Every choice has a name and says why it is locked; one of each kind is pressed.
    names=js("""()=>[...document.querySelectorAll('[data-wear],[data-look],[data-tab]')].filter(b=>!(b.getAttribute('aria-label')||b.textContent).trim()||b.disabled&&!/[a-z]/.test(b.title)).length""")
    assert not names,names
    assert js("""()=>{const n={};for(const b of document.querySelectorAll('[data-look][aria-pressed=true],[data-wear][aria-pressed=true]')){const k=(b.dataset.look??b.dataset.wear).split(':')[0];n[k]=(n[k]||0)+1}return Object.values(n).every(v=>v===1)&&Object.keys(n).length>=16}""")
    # Click through the pages: what is picked shows in the picture and is saved.
    was=js(paint)
    for tab,pick in [('fur','fur:5'),('fur','mark:3'),('face','eyes:2'),('top','top:3'),('top','edge:3'),('feet','shoes:2'),('more','held:2'),('feet','ride:3')]:
        page.click('[data-tab="%s"]'%tab);page.click('[data-look="%s"]'%pick);page.wait_for_timeout(60);now=js(paint)
        assert now!=was or pick.startswith('ride'),pick
        was=now;k,i=pick.split(':');assert js("k=>sim.readLook()[k]",k)==int(i),pick
        assert page.get_attribute('[data-look="%s"]'%pick,'aria-pressed')=='true'
    page.click('[data-tab="top"]');page.locator('#number').fill('27');assert page.inner_text('#numberNow')=='27' and js("sim.readLook().number")==28
    page.click('#numberUp');assert page.inner_text('#numberNow')=='28';page.click('[data-look="number:0"]');assert page.inner_text('#numberNow')=='B'
    # Dragging turns him.
    b=page.locator('#mirror').bounding_box();a=float(page.input_value('#mirrorTurn'));was=js(paint)
    page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2);page.mouse.down();page.mouse.move(b['x']+b['width']/2+90,b['y']+b['height']/2,steps=5);page.mouse.up();page.wait_for_timeout(80)
    assert abs(float(page.input_value('#mirrorTurn'))-a)>.4 and js(paint)!=was
    # A look put aside comes back after a surprise and after Classic.
    mine=js("sim.packLook()");page.click('[data-tab="looks"]');assert page.locator('[data-put][disabled]').count()==3
    page.click('[data-keep="1"]');page.click('#surprise');page.click('#undress')
    assert not any(js("sim.packLook()")) and js("sim.prefs.bear")=='' and page.locator('[data-put][disabled]').count()==2
    page.click('[data-put="1"]');assert js("sim.packLook()")==mine
    assert js("()=>{const k=JSON.parse(localStorage.getItem('brunos-brown-v1')),c=sim.sanitize(k);return k.bear===sim.prefs.bear&&c.closet===sim.prefs.closet&&!!c.closet}")
    # Arrows walk the tabs, one tab is a stop for the Tab key, and LB and RB do the same on a gamepad.
    page.focus('[data-tab="looks"]');page.keyboard.press('ArrowRight');assert js("document.activeElement.dataset.tab")=='fur'
    page.keyboard.press('ArrowLeft');assert js("document.activeElement.dataset.tab")=='looks' and page.locator('[data-tab][tabindex="0"]').count()==1
    press=gamepad(js);press(5);assert page.get_attribute('[data-tab="fur"]','aria-selected')=='true'
    press(4);assert page.get_attribute('[data-tab="looks"]','aria-selected')=='true'
    js("()=>{window.pad=null;sim.pollPad();sim.inputKind('keyboard')}");page.keyboard.press('Escape');assert not js("sim.state.panel")
    # The dressing room leaves nothing behind in the graphics memory.
    r=js("""()=>{const n=()=>{sim.render();const m=sim.renderer.info.memory;return [m.geometries,m.textures]},go=()=>{sim.wardrobePanel();sim.closePanel()};
      go();go();const a=n();for(let i=0;i<4;i++)go();return new Promise(ok=>setTimeout(()=>ok([a,n()]),200))}""")
    print('Memory',r);assert r[0]==r[1],r
    assert not errors,errors
    print('Dressing room passed')

def phones(b):
    page,errors=test_page(b,390,844,csp=True);js=page.evaluate
    for w,h in [(390,844),(844,390),(320,568)]:
        page.set_viewport_size(dict(width=w,height=h));js("sim.wardrobePanel()")
        for tab in js("[...document.querySelectorAll('[data-tab]')].map(b=>b.dataset.tab)"):
            page.click('[data-tab="%s"]'%tab)
            out=js("""()=>{const d=document.querySelector('.dialog').getBoundingClientRect(),c=document.querySelector('.dialog .content'),m=document.getElementById('mirror').getBoundingClientRect();
                const on=[...c.querySelectorAll('button,input')].map(e=>[e,e.getBoundingClientRect()]).filter(([,r])=>r.width);
                return {wide:on.filter(([,r])=>r.right>d.right+1||r.left<d.left-1).map(([e])=>e.outerHTML.slice(0,80)),small:on.filter(([e,r])=>e.tagName==='BUTTON'&&(r.height<32||r.width<30)).map(([e])=>e.outerHTML.slice(0,80)),
                  mirror:m.top>=d.top-1&&m.bottom<=innerHeight&&m.width>=110,scroll:c.scrollWidth-c.clientWidth}}""")
            assert not out['wide'] and not out['small'] and out['mirror'] and out['scroll']<=1,(w,h,tab,out)
        js("sim.closePanel()")
    assert not errors,errors
    print('Dressing room fits phones')

def crowd(page,errors):
    js=page.evaluate
    # Bruno has a face for every mood, and he blinks.
    faces=js("""()=>{const r=sim.bruno,out=[];for(const m of ['calm','glad','grin','gasp','dizzy','cold','grim','shut']){r.setMood(m);out.push(r.mug.children.filter(o=>o.visible).map(o=>o.geometry.id).join())}
      r.setMood('calm');const open=r.mug.children[0].geometry.id;r.face(3.71);const shut=r.mug.children[0].geometry.id;r.face(3);return {faces:out,blink:shut!==open&&r.mug.children[0].geometry.id===open}}""")
    print('Faces',faces);assert len(set(faces['faces']))==8 and faces['blink'],faces
    # The crowd holds many kinds of people, drawn in two shared calls, those close by in more detail.
    r=js("""()=>{sim.teleport(4.6,0,Math.PI/2);for(let i=0;i<600;i++){sim.state.time+=1/30;sim.moveCrowd(1/30)}sim.render();
      const kinds=k=>new Set(sim.people.map(p=>JSON.stringify(p.look?.[k]))).size,c=sim.crowd.cast,look=sim.people.find(p=>p.look).look;
      return {skin:kinds('skin'),hair:kinds('hair'),scale:kinds('scale'),keys:Object.keys(look),near:c.near.count,far:c.far.count,tris:[c.near,c.far].map(m=>m.geometry.index.count/3)}}""")
    print('Crowd',r);assert r['skin']>=6 and r['scale']>=6 and 0<r['near']<=24 and r['far']>0 and r['tris'][1]*2<r['tris'][0]<18000,r
    # A group that was empty for a while shows again.
    assert js("()=>{const c=new sim.Cast(sim.campus,2),p=new sim.Person(sim.people.find(p=>p.look).look);c.begin?.();c.end();const off=c.near.visible||c.far.visible;c.near.show(1);const on=c.near.visible;c.near.removeFromParent();c.far.removeFromParent();return !off&&on}")
    assert not errors,errors
    print('Faces and crowd passed')

if __name__=='__main__':
    check()
    with sync_playwright() as p:
        for t in (lambda b:looks(*test_page(b)),lambda b:room(*test_page(b,csp=True)),phones,lambda b:crowd(*test_page(b))):
            b=browser(p)
            try:t(b)
            finally:b.close()
