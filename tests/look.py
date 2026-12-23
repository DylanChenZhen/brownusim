"""The hand-drawn look: a sky for every time of day and season, ink around things on High and none of its cost on Low,
a sky that stands still without motion, the print
(dots, dry brush, planes of colour) that a setting takes away and that never flickers, marks of motion, the lettering inside the page, and words that can be read (WCAG AA)."""
from sim import test_page

# The picture as the page shows it: the mean colour of the sky high up and near the roofs, how much of the view is
# ink, and the least alpha, which must be solid for the page behind never to shine through.
SEE = """([season,hour,quality])=>{
  const {state,prefs}=sim;state.season=season;state.hour=hour;prefs.quality=quality;sim.applyWeather();
  sim.teleport(4.6,0,Math.PI/2);state.yaw=Math.PI/2;state.pitch=.12;sim.render();sim.render();
  const from=sim.renderer.domElement,c=document.createElement('canvas');c.width=320;c.height=180;
  const pen=c.getContext('2d',{willReadFrequently:true});pen.drawImage(from,0,0,320,180);
  const mean=(x,y,w,h)=>{const d=pen.getImageData(x,y,w,h).data,s=[0,0,0];for(let i=0;i<d.length;i++)if(i%4<3)s[i%4]+=d[i]*4/d.length;return s.map(Math.round)};
  const big=document.createElement('canvas');big.width=from.width;big.height=from.height;
  const eye=big.getContext('2d',{willReadFrequently:true});eye.drawImage(from,0,0);
  const d=eye.getImageData(0,0,big.width,big.height).data;let ink=0,alpha=255;
  for(let i=0;i<d.length;i+=4){if(d[i]+d[i+1]+d[i+2]<150)ink++;alpha=Math.min(alpha,d[i+3])}
  return {top:mean(20,2,280,26),low:mean(0,44,60,14),ink:ink/(d.length/4),alpha,rainbow:sim.rainbow.visible,aurora:sim.aurora.visible,inked:sim.inked()};
}"""
light = lambda c: sum(c) / 3


def run(page, errors):
    js = page.evaluate
    js('()=>{sim.prefs.motion=false}')
    see = lambda *a: js(SEE, list(a))
    sky = {name: see(season, hour, 'High') for name, season, hour in
           [('dawn', 'Fall', 6.4), ('day', 'Fall', 13), ('dusk', 'Fall', 18.3), ('night', 'Fall', 22), ('small hours', 'Fall', 2),
            ('snow', 'Winter', 13), ('snow at night', 'Winter', 22), ('after rain', 'Spring', 16.5), ('summer', 'Summer', 12)]}
    for name, s in sky.items():
        print('%-14s high %-16s low %-16s ink %.3f' % (name, s['top'], s['low'], s['ink']))
        assert s['inked'] and s['alpha'] == 255, (name, s)
    r, g, b = zip(*(sky[n]['top'] for n in ('dawn', 'day', 'dusk', 'night')))
    assert b[1] > r[1] + 10, 'a blue day'
    assert r[0] > b[0] + 10 and r[2] > b[2] + 40, 'a warm dawn and a red dusk'
    assert light(sky['night']['top']) < 90 and light(sky['small hours']['top']) < 90 < 150 < light(sky['day']['top']), 'dark nights'
    assert light(sky['dawn']['top']) > 150, 'a light dawn'
    assert min(sky['snow']['top']) > min(sky['day']['top']) and sky['snow at night']['top'][2] > sky['snow at night']['top'][0], 'pale over snow, blue at night'
    assert [n for n in sky if sky[n]['rainbow']] == ['after rain'] and [n for n in sky if sky[n]['aurora']] == ['snow at night']

    # Low draws the same world straight to the page: the sky and flat colours, without the pen's pass.
    high, calls = sky['day'], js("()=>sim.renderer.info.render.calls")
    low = see('Fall', 13, 'Low')
    assert not low['inked'] and low['alpha'] == 255, low
    assert high['ink'] > low['ink'] * 1.2, ('High has contours', high['ink'], low['ink'])
    assert all(abs(a - z) < 14 for a, z in zip(high['top'], low['top'])), ('the same sky', high, low)
    passes = js("""()=>{let n=0;const r=sim.renderer,draw=r.render;r.render=function(...a){n++;return draw.apply(this,a)};
      const count=q=>{sim.prefs.quality=q;n=0;sim.render();return n};
      try{return [count('Low'),count('High')]}finally{r.render=draw}}""")
    assert passes == [1, 2], passes
    print('Low draws once, without ink (%.3f of the view against %.3f), under the same sky' % (low['ink'], high['ink']))

    # Clouds drift only while ambient motion is on.
    drift = """on=>{sim.prefs.motion=on;sim.prefs.quality='High';sim.applyWeather();sim.render();const a=sim.cardLook.clock.value;
      sim.state.time+=20;sim.render();return sim.cardLook.clock.value-a}"""
    assert js(drift, False) == 0 and js(drift, True) > 0
    # A picture taken at another size leaves the pass at the size of the page.
    size = js("""()=>{const r=sim.renderer,v=r.getSize(sim.inkPass.size.clone()),k=()=>[sim.inkPass.target.width,sim.inkPass.target.height],a=k();
      r.setSize(500,700,false);sim.render();const b=k();r.setSize(v.x,v.y,false);sim.render();return [a,b,k()]}""")
    assert size[0] == size[2] != size[1], size
    assert not errors, errors
    print('Skies by hour and season, Low, ambient motion and picture sizes passed')


# Words lighter or darker than what they lie on by less than AA asks: 4.5, or 3 for large ones.
FAINT = """()=>{
  const rgb=s=>{const v=s.match(/[\\d.]+/g).map(Number);return v.length>3?v:[...v,1]};
  const lum=c=>{const [r,g,b]=c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
  const bad=[];
  for(const e of (overlay.hidden?hud:overlay).querySelectorAll('*')){
    if(!e.checkVisibility()||e.closest(':disabled,.sr,.more')||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
    // Words over the scene lie on a shade that deepens towards them, which has no one colour to measure.
    let back=null,over=[],shade=false;
    for(let p=e;p&&!back&&!shade;p=p.parentElement){shade=/gradient/.test(getComputedStyle(p).backgroundImage);const c=rgb(getComputedStyle(p).backgroundColor);if(c[3]>=.8)back=c;else if(c[3]>0)over.push(c)}
    if(!back)continue;
    const style=getComputedStyle(e),size=parseFloat(style.fontSize),ink=rgb(style.color);
    for(const c of over.reverse())back=back.map((v,i)=>i<3?v*(1-c[3])+c[3]*c[i]:1);
    const [a,b]=[lum(ink.slice(0,3)),lum(back.slice(0,3))].sort((p,q)=>q-p),ratio=(a+.05)/(b+.05);
    if(ratio<(size>=24||size>=18.6&&+style.fontWeight>=700?3:4.5))bad.push([e.textContent.trim().slice(0,30),ratio.toFixed(2),style.color,back.slice(0,3).map(Math.round).join()]);
  }
  return bad;
}"""


def words(b):
    asked = []
    page, errors = test_page(b)
    page.on('request', lambda r: asked.append(r.url))
    js = page.evaluate
    click = "document.querySelector('%s').click();"
    assert js("()=>document.fonts.load('800 20px \\'League Spartan\\'').then(f=>f.length===1&&f[0].status==='loaded')"), 'the lettering is in the page'
    screens = {'HUD': '', 'map': click % '#brand', 'events': click % '#events', 'briefing': click % '#events' + click % '[data-event="1"]',
               'journal': click % '#journal', 'record book': 'sim.journalPanel();' + click % '#toRecord', 'dressing room': 'sim.journalPanel();' + click % '#toWardrobe',
               'runs': 'sim.journalPanel();' + click % '#toRuns', 'studies': 'sim.journalPanel();' + click % '#study', 'album': 'sim.journalPanel();' + click % '#photoWalk',
               'settings': click % '#options', 'friends': click % '#options' + click % '#friends', 'time and season': click % '#weather',
               'tour': click % '#goalGo', 'recital': 'sim.beginEvent(1)', 'snow day': 'sim.beginEvent(2)', 'concert': 'sim.beginEvent(3)', 'WaterFire': 'sim.beginEvent(-3)', 'band': 'sim.beginEvent(-4)'}
    for name, open_it in screens.items():
        js('()=>{%s}' % open_it)
        page.wait_for_timeout(220)  # Buttons fade between colours.
        faint = js(FAINT)
        assert not faint, (name, faint)
        js('()=>{sim.closePanel();if(sim.state.activity)sim.endActivity();sim.closePanel()}')
    outside = [u for u in asked if not u.startswith(('data:', 'blob:', 'file:'))]
    assert not outside, outside
    assert not errors, errors
    print('Words on', len(screens), 'screens stand out by WCAG AA, set in lettering that comes with the page')


# Grain: how much each pixel differs from its neighbour in a part of the view. Shimmer: how much it changes and changes
# back over three frames of a slow turn, beyond what the steady motion explains.
FRAME = """()=>{const from=sim.renderer.domElement,c=window.eye||=Object.assign(document.createElement('canvas'),{width:from.width,height:from.height});
  c.width=from.width;c.height=from.height;const p=c.getContext('2d',{willReadFrequently:true});p.drawImage(from,0,0);
  const d=p.getImageData(0,0,c.width,c.height).data,out=new Float32Array(d.length/4);for(let i=0;i<out.length;i++)out[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];return out}"""
GRAIN = """()=>{sim.render();const f=(%s)(),w=eye.width,h=eye.height;let s=0,n=0;for(let y=h*.72|0;y<h*.95;y++)for(let x=w*.1|0;x<w*.35;x++){s+=Math.abs(f[y*w+x]-f[y*w+x+1]);n++}return s/n}""" % FRAME
SHIMMER = """()=>{const shot=%s,fr=[];for(let i=0;i<6;i++){sim.state.yaw+=.0004;sim.render();fr.push(shot())}
  let s=0;for(let k=0;k<4;k++){const [a,b,c]=fr.slice(k);for(let i=0;i<a.length;i++)s+=Math.max(0,Math.min(Math.abs(a[i]-b[i]),Math.abs(b[i]-c[i]))-Math.abs(a[i]-c[i]))}return s/4/fr[0].length}""" % FRAME


def printed(b):
    page, errors = test_page(b)
    js = page.evaluate
    assert js("sim.prefs.style") == 'Comic' and js("sim.sanitize({style:'Oil'}).style") == 'Comic' and js("sim.sanitize({style:'Inked'}).style") == 'Inked'
    js("()=>{sim.prefs.motion=false;sim.prefs.quality='High';sim.state.season='Fall';sim.state.hour=15.5;sim.applyWeather()}")
    views = {'lawn': "sim.teleport(4.6,0,Math.PI/2)", 'street': "sim.travel(sim.locations.find(p=>p.id==='thayer'))",
             'roof': "sim.teleport(-125,52,1.95,3);sim.player.y=50;sim.state.liftTo=0;sim.state.pitch=-1.05"}
    for name, go in views.items():
        got = {}
        for style in ('Inked', 'Comic'):
            js("s=>{sim.prefs.style=s;%s;sim.render();sim.render()}" % go, style)
            assert js("sim.printLook.rich.value") == (style == 'Comic')
            got[style] = js(GRAIN), js(SHIMMER)
        print('%-7s grain %.2f with ink alone, %.2f printed; shimmer %.3f and %.3f' % (name, got['Inked'][0], got['Comic'][0], got['Inked'][1], got['Comic'][1]))
        assert got['Comic'][0] > got['Inked'][0] * 1.1, ('no large surface is empty', name, got)
        assert got['Comic'][1] < got['Inked'][1] * 1.8 + .02, ('the print lies still on the surfaces', name, got)

    # The setting is kept, and Low prints nothing.
    js("()=>{sim.prefs.style='Comic';sim.settingsPanel()}")
    page.select_option('#style', 'Inked')
    assert js("JSON.parse(localStorage.getItem('brunos-brown-v1')).style") == 'Inked'
    js("()=>{sim.closePanel();sim.prefs.style='Comic';sim.prefs.quality='Low';sim.render()}")
    assert js("sim.printLook.rich.value") == 0
    assert js("sim.onTwos(1.3)") == 1.3, 'people step at the full rate without the print'

    # Marks of motion: one draw call while they show, gone soon after, none with reduced motion, and never a flash.
    js("()=>{sim.prefs.quality='High';sim.teleport(4.6,0,Math.PI/2);sim.render();sim.render()}")
    assert js("sim.onTwos(1.3)") == 1.5
    marks = """on=>{const {state,prefs,renderer:r}=sim;prefs.motion=on;const mean=()=>{const f=(%s)();return f.reduce((a,b)=>a+b)/f.length};
      sim.render();const calls=r.info.render.calls,light=mean();let most=0,shown=0;
      sim.impact(0,sim.elevation(0,0)+2,-3);
      for(let i=0;i<50;i++){sim.speedLines(1);state.time+=1/60;sim.render();shown=Math.max(shown,r.info.render.calls-calls);if(i%%7===0)most=Math.max(most,Math.abs(mean()-light))}
      const bursts=sim.motionMarks.bursts.length;for(let i=0;i<90;i++){state.time+=1/60;sim.render()}
      return {shown,most,bursts,left:!!sim.motionMarks.mesh?.visible}}""" % FRAME
    still, moving = js(marks, False), js(marks, True)
    print('Marks of motion', moving, 'and with reduced motion', still)
    assert not still['left'] and not js("sim.motionMarks.bursts.length") and still['shown'] == 0, still
    assert moving['shown'] >= 1 and moving['bursts'] == 0 and not moving['left'] and moving['most'] < 5, moving
    assert not errors, errors
    print('The print, its setting and the marks of motion passed')


if __name__ == '__main__':
    from preview import browser, sync_playwright
    for check in (lambda b: run(*test_page(b)), printed, words):
        with sync_playwright() as p:
            b = browser(p)
            check(b)
            b.close()
