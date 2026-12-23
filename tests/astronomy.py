"""A tour stop, walk to the dome, three views and the time service at Ladd."""
import os
import struct
from sim import browser, test_page, sync_playwright
from preview import load


def run(page,errors):
    js=page.evaluate
    key=page.keyboard.press
    click=lambda s:page.click(s,timeout=7500)
    assert js("""()=>[sim.campus,sim.scenery].every(g=>g.children.every(o=>
        !o.userData.visibility?.source.some(v=>!Number.isFinite(v))))""")
    before=js("[sim.prefs.visited,sim.prefs.courses]")
    key('g');key('m');click('[data-stop="9"]')
    js('sim.render()')
    assert js("sim.state.activity.room.loc==='ladd'&&!sim.avatar.visible")
    assert js("[sim.prefs.visited,sim.prefs.courses]")==before
    key('f')
    assert js("sim.prefs.visited.includes('ladd')&&sim.state.activity.room.loc==='ladd'")
    key('Escape')
    # Exterior, walking up steps and returning through the entrance.
    key('m');page.fill('#search','observatory')
    assert page.locator('#places [data-place]').count()==1 and js("document.querySelector('#places [aria-pressed=true]').dataset.place==='ladd'")
    click('#travel')
    js("sim.render();sim.keys.add('KeyW');sim.step(2.5);sim.keys.clear();sim.updateLocation()")
    assert js("sim.state.doorway && sim.player.y>.9"),js("[sim.player.x,sim.player.y,sim.player.z]")
    key('f')
    js("sim.render()")
    assert js("sim.state.activity.room.loc==='ladd'&&!sim.isBlocked(0,2.58)")
    # Radial room walls clip the camera and the player, even at a diagonal.
    view=js("""()=>{
      const {state:s,player:p,camera:c}=sim;
      let maxCamera=0,trials=0;
      for(let a=0;a<6.28;a+=.17){
        for(let d of [3.1,6.4,9.9]){
          let x=d*Math.sin(a),z=d*Math.cos(a);
          if(sim.isBlocked(x,z,.51))continue;
          p.x=x;p.z=z;
          for(let yaw=0;yaw<6.28;yaw+=.3){
            s.yaw=yaw;sim.updateCamera();trials++;
            maxCamera=Math.max(maxCamera,Math.hypot(c.position.x,c.position.z));
          }
        }
      }
      p.x=0;p.z=2.58;s.yaw=0;sim.updateCamera();
      return [maxCamera,trials,sim.isBlocked(8,8,.51)];
    }""")
    assert view[0]<=10.1 and view[1]>1800 and view[2],view
    print('Ladd step, tour and camera orbits passed',view)
    key('f')
    assert js("sim.state.panel==='observing'&&document.activeElement.dataset.sky==='0'")
    assert page.get_attribute('#ocular','role')=='img' and 'The Moon' in page.get_attribute('#ocular','aria-label')
    seed=js("sim.seed")
    pictures=[]
    for i,name in enumerate(['The Moon','Jupiter','Saturn']):
        click('[data-sky="%s"]'%i)
        assert page.inner_text('#skyName')==name
        pixels=js("""()=>{
          const c=document.getElementById('ocular').getContext('2d');
          return Array.from(c.getImageData(450,450,1,1).data)
        }""")
        assert min(pixels[:3])>35 and pixels not in pictures,pixels
        pictures.append(pixels)
        with page.expect_download(timeout=9000) as image:click('#saveSky')
        file=image.value
        data=file.path().read_bytes()
        assert file.suggested_filename=='Brown-Ladd-'+name.replace(' ','-')+'.png'
        assert data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(1080,1340) and len(data)>100000
        if folder:=os.getenv('BROWN_SKY_PRINTS'):file.save_as(folder+'/'+file.suggested_filename)
        page.locator('#lensPower').fill('195')
        assert page.input_value('#lensPower')=='195'
    assert js('sim.seed')==seed
    print('Moon, Jupiter and Saturn plates, magnification and random seed passed')
    js('sim.prefs.motion=false')
    click('#toTransit')
    assert page.is_visible('#transitTime')
    # Without motion, the star is read by eye and ear, twice for each of three stars. Leaving for the dome starts over.
    js('()=>{sim.lab.manual=true;sim.labStep(1)}')
    page.locator('#transitTime').fill(str(js('sim.lab.info().tenth')));click('#signalKey')
    assert 'Exactly' in page.inner_text('#starGuide') and 'Reading 2' in page.inner_text('#crossings'),(page.inner_text('#starGuide'),page.inner_text('#crossings'))
    click('#skyBack');assert page.inner_text('#skyName')=='Saturn'
    click('#toTransit');assert page.inner_text('#crossings')=='Star 1 / 3 · Reading 1 / 2',page.inner_text('#crossings')
    for n in range(6):
        js('()=>{sim.lab.manual=true;sim.labStep(1)}')
        tenth=js('sim.lab.info().tenth');page.locator('#transitTime').fill(str(tenth+(1 if tenth<9 else -1) if n==0 else tenth))
        click('#signalKey')
        if n==0:assert 'It was %d tenths, 1 '%tenth in page.inner_text('#starGuide')
        assert 'ladd' not in js('sim.prefs.courses')
    assert 'Send time' in page.inner_text('#signalKey')
    page.wait_for_timeout(600)
    click('#signalKey')
    assert js("sim.state.panel==='credit'&&!sim.state.activity&&sim.prefs.courses.includes('ladd')")
    assert js("JSON.parse(localStorage.getItem('brunos-brown-v1')).courses.includes('ladd')")
    key('Escape')
    key('j');click('#study');click('[data-study="ladd"]');click('#fieldwork')
    assert js("sim.state.panel==='transit'&&sim.state.activity.room.loc==='ladd'")
    key('Escape');key('Escape')
    assert not js('sim.state.activity') and not errors,errors
    print('Eye-and-ear timing, near miss, dome return, time signal, credit, save and replay passed')


def phone(b):
    page=load(b,320,568,True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:m.type=='error' and errors.append(m.text[:200]))
    tap=lambda s:page.tap(s,timeout=11000)
    tap('#brand');page.fill('#search','Ladd');tap('#visitHere')
    tap('#roomAction');tap('[data-sky="1"]')
    def fit(ids):
        for w,h in [(320,568),(568,320),(375,667),(390,844),(844,390),(768,1024)]:
            page.set_viewport_size(dict(width=w,height=h))
            page.wait_for_timeout(100)
            wrong=page.evaluate("""ids=>ids.filter(id=>{
              const el=document.getElementById(id),r=el.getBoundingClientRect();
              return !r.width||r.left<0||r.top<0||r.right>innerWidth+.1||r.bottom>innerHeight+.1||
                !el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
            })""",ids)
            assert not wrong,(w,h,wrong)
    fit(['ocular','saveSky','lensPower','dismiss','toTransit'])
    tap('#toTransit');tap('#pauseStar')
    fit(['meridian','pauseStar','signalKey','transitTime','skyBack','dismiss'])
    tap('#pauseStar')
    # Tap a steady beat on the moving star until all three have gone by. A held press counts once.
    page.wait_for_function("document.getElementById('crossings').textContent.includes('Wire')")
    held=False
    for _ in range(400):
        if 'Send time' in page.inner_text('#signalKey'):break
        if not held and 'Wire 2' in page.inner_text('#crossings'):
            box=page.locator('#signalKey').bounding_box()
            page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down()
            page.wait_for_timeout(300);page.mouse.up();held=True
        if 'Star 1' in page.inner_text('#crossings') and 'Wire 1' in page.inner_text('#crossings'):tap('#signalKey')
        page.wait_for_timeout(150)
    page.wait_for_timeout(600)
    tap('#signalKey')
    assert page.inner_text('#panelTitle')=='Astronomy & time'
    assert not errors,errors
    print('Standalone phone, rotation, moving stars, two taps and a held press passed')


if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b,csp=True))
        finally:b.close()
        b=browser(p)
        try:phone(b)
        finally:b.close()
