"""Camera, history, saved photos and poster printing on the standalone game."""
from pathlib import Path
import os
import struct
from sim import browser, test_page, sync_playwright
from preview import load

layout="""()=>{
  const items=document.querySelectorAll('#viewHeader h2,#sceneLight,#lineUp,.viewfinder,#walkHint,.photoTools button');
  const rs=[...items].map(el=>[el.id||el.className||el.tagName,el.getBoundingClientRect()]),bad=[];
  for(const [i,[name,r]] of rs.entries()){
    if(!r.width)continue;
    if(r.left<0||r.right>innerWidth+.1||r.top<0||r.bottom>innerHeight+.1)bad.push([name,'edge']);
    for(const [n,q] of rs.slice(0,i)){
      if(Math.min(q.right,r.right)-Math.max(q.left,r.left)>1&&Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)>1)bad.push([name,n]);
    }
  }
  const r=document.querySelector('.viewfinder').getBoundingClientRect();
  if(r.width<190||Math.abs(r.width/r.height-4/3)>.005)bad.push(['crop',r.width,r.height]);
  return bad
}"""

def run(page, errors):
    js=page.evaluate
    click=lambda sel:page.click(sel,timeout=5400)
    key=page.keyboard.press
    key('j');click('#photoWalk')
    assert page.locator('[data-plate]').count()==6
    click('#walkToPlate')
    assert js("sim.state.target.id==='university'")
    js("sim.travel(sim.locations[1]);sim.render()")
    key('f');click('#openPlate')
    for i,name in enumerate(('University Hall','Manning Hall','Slater Hall','Ladd Observatory','Van Wickle Gates','The Lindemann')):
        assert name in page.inner_text('.albumStory'),name
        before=js('[sim.state.hour,sim.state.season]')
        click('#framePlate')
        js('sim.render()')
        assert js('sim.avatar.visible&&sim.state.photo&&sim.state.photoPose')
        assert page.is_enabled('#capture') and 'In frame' in page.inner_text('#lineUp'),name
        if not i:
            # Point the camera out of the picture and recenter. Switching the
            # light uses the presentation clock without changing the campus.
            js('sim.state.yaw+=Math.PI;sim.render()')
            assert page.is_disabled('#capture')
            key('c');js('sim.render()');assert page.is_enabled('#capture')
            key('b');js('sim.render()')
            assert not js('sim.avatar.visible') and page.is_disabled('#photoPose')
            key('b')
            old=js('sim.state.season')
            key('t');js('sim.render()');assert js('sim.state.season')!=old
            key('t');key('t');key('t');key('t');key('t');key('t')
            js('sim.render()')
        if i==2:
            js("""()=>{
              const pad=window.controller={connected:true,axes:[0,0,0,0],buttons:[]};
              Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
              window.pressPad=i=>{
                pad.buttons=Array.from({length:17},(_,n)=>({value:n===i?1:0}));
                sim.pollPad();pad.buttons=[];sim.pollPad();
              };
              sim.state.yaw+=2;sim.render();pressPad(12);sim.render()
            }""")
            assert page.is_enabled('#capture')
            js('pressPad(15);sim.render()');assert js('sim.state.hour')>19
            js('pressPad(15);pressPad(15);pressPad(15);pressPad(15);pressPad(15);pressPad(15);sim.render()')
            js('pressPad(0)')
        elif i in (0,1,5):
            # Keeping a picture moves focus to the next action. The same
            # Enter press must not also advance the walk or open the poster.
            assert js("document.activeElement.id==='scene'")
            enter='NumpadEnter' if i==1 else 'Enter'
            page.keyboard.down(enter)
            page.keyboard.down(enter)
            page.keyboard.up(enter)
            assert js("document.activeElement.id")==('albumPoster' if i==5 else 'nextPlate'),(i,js("document.activeElement.id"))
        else:
            click('#capture')
        assert page.locator('[data-plate][aria-pressed="true"]').get_attribute('data-plate')==str(i)
        assert js('[sim.state.hour,sim.state.season]')==before
        assert js("sim.state.panel==='album'&&!sim.state.photo")
        info=js("""async()=>{const img=document.querySelector('#albumPrint');await img.decode();
           return [img.naturalWidth,img.naturalHeight,img.src.length,document.querySelectorAll('.albumStrip img').length]}""")
        assert info[:2]==[1024,768] and 10000<info[2]<=350000 and info[3]==i+1,(i,info)
        if i in (0,1):key('Enter')
        elif i<5:click('#nextPlate')
    assert not errors, errors
    print('Six views, keyboard capture, focus, centering, time and controller passed')
    key('Enter')
    page.wait_for_selector('#savePoster:enabled',timeout=8000)
    with page.expect_download(timeout=14000) as download:click('#savePoster')
    assert download.value.suggested_filename=='Brown-College-Hill-Photo-Walk.png'
    data=Path(download.value.path()).read_bytes()
    assert data[:8]==b'\x89PNG\r\n\x1a\n' and len(data)>900000
    assert struct.unpack('>II',data[16:24])==(1840,2640)
    if os.environ.get('BROWN_PRINT_SAMPLE'):
        download.value.save_as(os.environ['BROWN_PRINT_SAMPLE'])
    click('#posterBack')
    # A damaged local photo can be replaced without losing the other five.
    js("localStorage.setItem('brunos-brown-photo-v1-manning','data:image/jpeg;base64,/9j/AAAA')")
    click('#albumPoster')
    page.wait_for_function("()=>document.querySelector('#printMessage')?.textContent.includes('retake')")
    assert page.is_disabled('#savePoster')
    click('#posterBack')
    assert page.inner_text('.albumStory h2')=='Manning Hall'
    click('#framePlate');js('sim.render()');click('#capture')
    assert page.locator('.albumStrip img').count()==6
    key('Escape')
    js('sim.resetProgress()')
    key('j');click('#photoWalk')
    assert not page.locator('.albumStrip img').count()
    assert js("!Object.keys(localStorage).some(k=>k.startsWith('brunos-brown-photo-v1-'))")
    js("""()=>{const write=Storage.prototype.setItem;
        Storage.prototype.setItem=function(k,v){
          if(k.startsWith('brunos-brown-photo-v1-'))throw new DOMException('Full','QuotaExceededError');
          return write.call(this,k,v)
        }}""")
    click('#framePlate');js('sim.render()');click('#capture')
    assert 'until you close' in page.inner_text('.albumNote') and page.locator('.albumStrip img').count()==1
    key('Escape');js('sim.resetProgress()')
    assert not errors, errors
    print('Poster PNG, retake, reset and a full storage fallback passed')


def phone(b):
    page=load(b,320,568,True)
    page.set_default_timeout(10000)
    tap=page.tap
    tap('#journal');tap('#photoWalk');tap('[data-plate="3"]');tap('#framePlate')
    for w,h in [(320,568),(568,320),(375,667),(667,375),(390,844),(844,390),(760,1024),(1440,900)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(350)
        bad=page.evaluate(layout)
        assert not bad and page.is_enabled('#capture'),(w,h,bad)
    tap('#sceneLight');tap('#capture')
    assert page.locator('.albumStrip img').count()==1
    page.reload()
    page.wait_for_selector('#loading',state='hidden',timeout=20000)
    tap('#journal');tap('#photoWalk');tap('[data-plate="3"]')
    assert page.locator('.albumStrip img').count()==1
    tap('#framePlate');tap('#back')
    assert page.locator('#albumPrint').is_visible()
    print('Phone and tablet camera layouts, reload and cancel passed')


if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b,csp=True))
        finally:b.close()
        b=browser(p)
        try:phone(b)
        finally:b.close()
