"""RISD: its buildings and doors, the way there from the Main Green, the rooms of the museum and the sketching class."""
from sim import test_page, browser, sync_playwright

PLACES=['museum','waterman','collegebuilding','markethouse','risdbeach','fleet']
WALK="""(ends)=>{const {findWay,isBlocked,teleport,locations}=sim,out=[],from=locations.find(p=>p.id==='main');
  for(const e of ends){const to=typeof e==='string'?locations.find(p=>p.id===e):{x:e[0],z:e[1]},way=findWay(from,to,.78),end=way.at(-1);let l=0;
    for(let i=1;i<way.length;i++){const a=way[i-1],b=way[i],d=Math.hypot(a.x-b.x,a.z-b.z);l+=d;
      for(let t=0;t<d;t+=.5){const x=a.x+(b.x-a.x)*t/d,z=a.z+(b.z-a.z)*t/d;if(isBlocked(x,z,.5))out.push([e,'blocked',x,z])}}
    if(way.length<3||l>900||Math.hypot(end.x-to.x,end.z-to.z)>3)out.push([e,'no way',way.length,l])}
  return out}"""
# Every gallery and exhibit has to be reachable on foot from the door.
REACH="""()=>{const r=sim.state.activity.room,seen=new Set(),todo=[[0,r.spawn]],key=p=>p.join(),names=new Set(),left=new Set(r.exhibits.map(e=>e.name+e.x));
  while(todo.length){const p=todo.pop();if(seen.has(key(p))||sim.isBlocked(p[0],p[1],.51))continue;seen.add(key(p));
    for(const e of r.exhibits)if(Math.hypot(e.x-p[0],e.z-p[1])<e.reach)left.delete(e.name+e.x);
    for(const [a,b] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])todo.push([p[0]+a,p[1]+b])}
  for(const [x,z] of [[0,14],[0,5.4],[-11,3],[11.4,6],[11,-2],[11,-10],[0,-12]]){Object.assign(sim.player,{x,z});r.update(.1);names.add(document.querySelector('#score').textContent)}
  return {left:[...left],names:names.size,spots:seen.size}}"""
TRACE="""(way)=>{const L=sim.lab;L.manual=true;const page=document.querySelector('#sketchPage'),b=page.getBoundingClientRect(),fire=(t,p)=>page.dispatchEvent(new PointerEvent(t,{pointerId:1,button:0,bubbles:true,clientX:b.left+p[0]*b.width/100,clientY:b.top+p[1]*b.height/100}));
  while(sim.lab===L){const i=L.info();if(i.stage==='draw'){
      const lines=way==='trace'?i.model:way==='shaky'?i.model.map((l,k)=>l.map((p,j)=>[p[0]+2.6*Math.sin(j*.21+k),p[1]+2.6*Math.cos(j*.17+k)])):way==='scribble'?[Array.from({length:500},(_,j)=>[50+45*Math.sin(j*.37),50+45*Math.sin(j*.29)])]:[];
      for(const l of lines){fire('pointerdown',l[0]);for(const p of l)fire('pointermove',p);fire('pointerup',l.at(-1))}}
    document.querySelector('#sketchDone').click()}
  return [sim.state.panel,+document.querySelector('.dialog').innerText.match(/(\\d+)%/)[1]]}"""

def run(page,errors):
    js=page.evaluate
    # Looks and landmarks.
    r=js("""ids=>({missing:ids.filter(id=>!sim.locations.some(p=>p.id===id)),looks:['Chace Center','Waterman Street Building','College Building','Pendleton House','Farago Wing','Memorial Hall','Market House'].filter(n=>!sim.hallLooks.has(n)||!sim.hallPlans.has(n)||sim.guessedLooks.has(n))})""",PLACES)
    assert r=={'missing':[],'looks':[]},r
    # Both doors of the museum, and the way to them from the Main Green.
    doors=js("[sim.interiors.museum.door,...sim.interiors.museum.also].map(d=>[d.x,d.z])")
    assert len(doors)==2
    bad=js(WALK,PLACES+doors)
    assert not bad,bad
    for x,z in doors:
        js("([x,z])=>{sim.teleport(x,z,0);sim.player.x=x;sim.player.z=z;sim.updateLocation()}",[x,z])
        assert js("!sim.isBlocked(sim.player.x,sim.player.z,.5)")
        assert 'Enter RISD Museum' in page.inner_text('#inspect'),(x,z,js('sim.state.near?.id'))
    # The steps on Benefit Street can be walked up to the arched door.
    climb=js("""()=>{const {player:p,keys,step}=sim;sim.teleport(-326.6,-82.2,Math.atan2(.96,-.28));step(.3);const y=p.y;keys.add('KeyW');step(1.6);keys.clear();step(.4);return [p.x,p.z,y,p.y]}""")
    print('Benefit Street steps',climb)
    assert climb[0]<-330.5 and climb[2]<.1 and climb[3]>.5,climb
    print('Six places, two museum doors and the walk down the hill passed')
    # Search.
    page.keyboard.press('m');page.fill('#search','risd')
    text=page.inner_text('.dialog');assert 'RISD Museum' in text and 'RISD Beach' in text,text[:400]
    page.fill('#search','museum');page.click('#visitHere')
    js('sim.render()');assert js("sim.state.activity.room.loc")=='museum'
    r=js(REACH);print('Museum',r)
    assert not r['left'] and r['names']==7 and r['spots']>1200,r
    # An exhibit nearby changes the button; its card starts the class with that work.
    js("(()=>{Object.assign(sim.player,{x:0,z:-12.6});sim.state.activity.room.update(.1)})()")
    assert 'Look closer' in page.inner_text('#roomAction')
    page.keyboard.press('f');assert 'cryptomeria' in page.inner_text('.dialog')
    page.click('#sketchThis');assert js("sim.lab.info().order[0]")=='buddha' and js("new Set(sim.lab.info().order).size")==4
    scores={}
    for way in ['nothing','scribble','shaky','trace']:
        panel,scores[way]=js(TRACE,way);assert panel=='sketchShow',panel
        assert js("sim.prefs.best.sketch??0")==max(scores.values()),scores
        assert page.locator('.dialog .boardLine').count()==1,page.inner_text('.dialog')
        page.wait_for_timeout(900)
        if way!='trace':page.click('#againSketch')
    print('Sketching',scores)
    assert scores['nothing']==0 and scores['scribble']<45 and 50<=scores['shaky']<88 and scores['trace']>=96,scores
    assert 'Summa' in page.inner_text('#medal')
    # The arrow keys and Space draw too, with more time.
    page.click('#againSketch');js("sim.lab.manual=true");before=js("sim.lab.info().left")
    page.keyboard.down('Space');page.keyboard.down('ArrowRight');js("sim.labStep(.1);sim.labStep(.4);sim.labStep(.4)");page.keyboard.up('ArrowRight');page.keyboard.up('Space');js("sim.labStep(.1)")
    r=js("(()=>{const i=sim.lab.info();return [i.byKeys,i.ink.length,i.ink[0].at(-1)[0]-i.ink[0][0][0],i.left]})()")
    assert r[0] and r[1]==1 and r[2]>15 and r[3]>before*1.8,r
    # Leaving goes back to the door the visitor came in by, and the result is still there after a reload.
    page.keyboard.press('Escape');assert js("!sim.lab||!document.querySelector('#sketchPage')")
    page.click('#endEvent')
    js("(([x,z])=>{sim.teleport(x,z,0);sim.player.x=x;sim.player.z=z;sim.updateLocation()})([%f,%f])"%tuple(doors[1]))
    page.keyboard.press('f');assert js("sim.state.activity.room.loc")=='museum'
    page.click('#endEvent');assert js("Math.hypot(sim.player.x-(%f),sim.player.z-(%f))<1"%tuple(doors[1]))
    assert js("sim.sanitize(JSON.parse(JSON.stringify(sim.prefs))).best.sketch")==scores['trace']
    assert not errors,errors
    print('Museum rooms, exhibits and the sketching class passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p);run(*test_page(b));b.close()
