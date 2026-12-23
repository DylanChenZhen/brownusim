"""Play Commencement, pose for a class photo and take it home."""
from pathlib import Path
import os
import struct
from sim import browser, test_page, sync_playwright
from preview import load


# Compare the shot on the live screen to the rays in the saved portrait.
composition="""()=>{
  const {camera,avatar,state:s}=sim,a=s.activity;
  const rect=document.getElementById('classFrame').getBoundingClientRect();
  const lens=camera.clone();
  lens.fov=76;lens.aspect=.8;lens.updateProjectionMatrix();lens.updateMatrixWorld();
  const bad=[];
  if(rect.top<0||rect.left<0||rect.bottom>innerHeight||rect.right>innerWidth||Math.abs(rect.width/rect.height-.8)>.001)
    bad.push(['frame',rect.toJSON()]);
  const parts=[...document.querySelectorAll('.classPicture .eventTitle,#eventTools,.classTools')];
  for(const el of parts){
    const r=el.getBoundingClientRect();
    if(r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||
       Math.min(r.right,rect.right)-Math.max(r.left,rect.left)>1&&
       Math.min(r.bottom,rect.bottom)-Math.max(r.top,rect.top)>1)bad.push([el.id||el.className,r.toJSON()]);
  }
  const v=avatar.position.clone();
  function compare(x,y,z){
    const p=v.set(x,y,z).project(camera);
    const sx=(p.x+1)*innerWidth/2,sy=(1-p.y)*innerHeight/2;
    const q=v.set(x,y,z).project(lens);
    const px=rect.left+(q.x+1)*rect.width/2,py=rect.top+(1-q.y)*rect.height/2;
    if(Math.abs(sx-px)>.2||Math.abs(sy-py)>.2||Math.max(Math.abs(q.x),Math.abs(q.y))>.98)
      bad.push(['crop',x,y,z,sx,sy,px,py]);
  }
  for(const {x,z,foot,cap} of a.graduates){
    compare(...a.lawn.localToWorld(v.clone().set(x,foot,z)).toArray());
    compare(...cap.getWorldPosition(v.clone()).toArray());
  }
  // The weather vane on the steeple of the Meeting House.
  compare(-413.9,sim.elevation(-401.5,-179.7)+54.5,-179.7);
  return bad;
}"""


def download(page, action, sample=False):
    with page.expect_download(timeout=18000) as file:
        action()
    got=file.value
    assert got.suggested_filename.startswith('Brown-Class-of-')
    data=Path(got.path()).read_bytes()
    assert data[:8]==b'\x89PNG\r\n\x1a\n' and len(data)>350000
    assert struct.unpack('>II',data[16:24])==(1502,2000),struct.unpack('>II',data[16:24])
    if sample and os.environ.get('BROWN_CLASS_SAMPLE'):
        got.save_as(os.environ['BROWN_CLASS_SAMPLE'])
    return data


def run(page,errors):
    js=page.evaluate
    key=page.keyboard.press
    page.set_default_timeout(9000)
    key('j')
    assert not page.locator('#takeClassPhoto').count()
    key('Escape')
    js("""()=>{
      sim.teleport(-137,-5,Math.PI/2,2);sim.state.target=sim.locations[13];
      sim.state.season='Winter';sim.state.hour=19;
      sim.beginEvent(5);const a=sim.state.activity;
      a.safe=1e9;for(const p of a.points){Object.assign(sim.player,{x:p.x,z:p.z});sim.step(.15)}
      sim.step(1.2);sim.render();
    }""")
    assert js("sim.state.panel==='won'&&sim.prefs.stamps.includes(5)&&sim.state.activity.i===5")
    page.wait_for_function("()=>performance.now()>sim.state.panelOpened+500")
    page.click('#takeClassPhoto')
    js('sim.render()')
    assert js("sim.state.activity.graduates.length===5&&!sim.state.activity.tossed")
    assert not js(composition),js(composition)
    still=download(page,lambda:key('p'))
    height="sim.state.activity.graduates[2].cap.position.y"
    low=js(height)
    key('Space')
    js('sim.step(.49);sim.render()')
    mid=js(height)
    js('sim.step(.86);sim.render()')
    high=js(height)
    assert low+.7<mid<high-.7 and high-low>4,(low,mid,high)
    assert js("sim.state.activity.streamers.every(({piece})=>piece.visible&&Math.abs(piece.position.x)<5)")
    js("sim.step(1.3);sim.render()")
    assert js(height)==high
    for w,h in [(1920,1080),(1440,900),(1280,720),(1024,768),(960,630),(850,560),(820,1180),(320,568),(568,320),
                (668,448),(667,375),(375,667),(390,844),(844,390),(932,430)]:
        page.set_viewport_size(dict(width=w,height=h))
        js("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{sim.render();r()})))")
        bad=js(composition)
        assert not bad,(w,h,bad)
    assert download(page,lambda:page.click('#saveClassPhoto'),True)!=still
    key('Escape');js("sim.render()")
    assert js("""!sim.state.activity&&sim.state.mode===2&&sim.player.x===-137&&sim.player.z===-5&&sim.state.hour===19
                &&sim.state.season==='Winter'&&sim.state.target===sim.locations[13]&&!sim.camera.projectionMatrix.elements[9]
                &&!document.querySelector('.classPicture')&&sim.bruno.head.rotation.x===0""")
    print('Commencement unlock, two poses, hold, 15 crops, PNG and return to a hillside cart passed')
    js("sim.prefs.motion=false")
    key('j');page.click('#takeClassPhoto');js('sim.render()')
    js("""()=>{
      const pad={connected:true,axes:[0,0,0,0],buttons:[]};
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
      window.pressPad=i=>{
        pad.buttons=Array.from({length:17},(_,n)=>({value:n===i?1:0}));
        sim.pollPad();pad.buttons=[];sim.pollPad();sim.render();
      }
    }""")
    js('pressPad(0)')
    assert js(height)==high
    js('pressPad(0)')
    assert js(height)==low
    download(page,lambda:js('pressPad(2)'))
    js('pressPad(1)')
    assert js('!sim.state.activity')
    assert not errors,errors
    print('Reduced motion, journal entry and controller poses, download and close passed')


def phone(b):
    page=load(b,320,568,True,init="""localStorage.setItem('brunos-brown-v1',JSON.stringify({stamps:[5]}))""")
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.tap('#journal');page.tap('#takeClassPhoto');page.tap('#tossCaps')
    assert page.inner_text('#tossCaps').strip()=='Caps on'
    page.set_viewport_size(dict(width=568,height=320))
    download(page,lambda:page.tap('#saveClassPhoto'))
    page.tap('#endEvent')
    assert not page.locator('#classFrame').count()
    assert not errors,errors
    print('Standalone phone can rotate, toss caps, save and leave')


if __name__=='__main__':
    with sync_playwright() as p:
        for check in [lambda b:run(*test_page(b,csp=True)),phone]:
            b=browser(p)
            try:check(b)
            finally:b.close()

