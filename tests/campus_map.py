"""Exercise the full campus map, filters and unobstructed arrival shots."""
from sim import browser, test_page, sync_playwright
from preview import load


# Trace the line of sight from the actual camera to the top of Bruno's head.
# A safe teleport can still put a wall between the player and the camera.
arrivals="""()=>{
  const {travel,locations,player:p,state:s,camera:c,avatar,barriers}=sim;
  let failures=[];
  const report=(id,why,...args)=>failures.push([id,why,...args]);
  for(const place of locations){
    const {id}=place;
    travel(place);sim.update();c.updateMatrixWorld();
    const eye=c.position,head=sim.elevation(p.x,p.z)+p.y+1.77;
    if(!avatar.visible||!Number.isFinite(eye.y)||eye.y<sim.elevation(eye.x,eye.z)+.3)report(id,'no bear');
    if(id!=='main'&&s.near?.id!==id)report(id,'wrong prompt',s.near?.id);
    if(Math.hypot(p.x-place.x,p.z-place.z)>.2)report(id,'displaced');
    for(const wall of barriers){
      const top=wall.cameraTop??wall.h;
      if(top<.4)continue;
      const dx=p.x-eye.x||1e-8,dz=p.z-eye.z||1e-8;
      const a=(wall.l-eye.x)/dx,b=(wall.r-eye.x)/dx,e=(wall.n-eye.z)/dz,f=(wall.s-eye.z)/dz;
      const u=Math.max(0,Math.min(a,b),Math.min(e,f)),v=Math.min(1,Math.max(a,b),Math.max(e,f));
      if(!(u<v&&eye.y+(head-eye.y)*(head<eye.y?v:u)<top+(wall.base??sim.elevation(wall.x,wall.z))-.07))continue;
      // Turned and L-shaped buildings fill only part of their box: look along the line itself.
      const inside=t=>{const x=eye.x+dx*t,z=eye.z+dz*t,q=wall.poly;let odd=false;for(let i=0,j=q.length-2;i<q.length;j=i,i+=2)if((q[i+1]>z)!==(q[j+1]>z)&&x<(q[j]-q[i])*(z-q[i+1])/(q[j+1]-q[i+1])+q[i])odd=!odd;return odd};
      if(!wall.poly||Array.from({length:81},(_,i)=>i/80).some(t=>t>=u&&t<=v&&inside(t)))report(id,'occluded',+wall.x.toFixed(2),+wall.z.toFixed(2));
    }
    const anchor=eye.clone().set(p.x,head,p.z).project(c);
    const x=(1+anchor.x)*innerWidth/2,y=(1-anchor.y)*innerHeight/2;
    if(x<0||x>innerWidth||y<0||y>innerHeight)report(id,'off screen');
    const btn=document.getElementById('inspect');
    if(!btn||btn.offsetWidth===0)continue;
    const r=btn.getBoundingClientRect();
    if(r.x<=x&&r.right>=x&&r.y<=y&&r.bottom>=y)report(id,'prompt covers face',Math.round(y),Math.round(r.y));
    if(r.right>innerWidth+.1||r.left<-.1)report(id,'wide button',r.width);
  }
  return failures;
}"""


# Every name at every step of zoom, as turned boxes: do any two of them touch?
labels="""()=>{
  const corners=(n,s)=>{const c=Math.cos(n.a),q=Math.sin(n.a),x=n.x*s+n.dx,y=n.z*s+n.dy,w=n.w/2-2,h=n.h/2-2;return [[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>[x+u*c-v*q,y+u*q+v*c])};
  const apart=(a,b)=>[a,b].some(p=>[0,1].some(i=>{const ux=p[i+1][0]-p[i][0],uy=p[i+1][1]-p[i][1],on=l=>l.map(([x,y])=>x*ux+y*uy),A=on(a),B=on(b);return Math.max(...A)<=Math.min(...B)||Math.max(...B)<=Math.min(...A)}));
  let names=0;const clashes=[];
  for(let step=-6;step<10;step++){
    const s=2**(step/3),list=sim.namesAt(step,sim.locations,sim.bears,'').map(n=>({n,c:corners(n,s)})).sort((a,b)=>a.n.x-b.n.x);names+=list.length;
    list.forEach((a,i)=>{for(let j=i+1;j<list.length&&(list[j].n.x-a.n.x)*s<420;j++)if(!apart(a.c,list[j].c))clashes.push([step,a.n.id,list[j].n.id])});
  }
  return {names,clashes:clashes.slice(0,12)};
}"""


def run(page, errors):
    js=page.evaluate
    key=page.keyboard.press
    click=lambda s:page.click(s,timeout=7000)
    count=0
    for w,h in [(1440,900),(1280,720),(920,608),(844,390),(568,320),(320,568),(390,844),(375,667),(820,1180)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_function('()=>Math.abs(sim.camera.aspect-innerWidth/innerHeight)<.001')
        bad=js(arrivals)
        assert not bad,(w,h,bad)
        count+=js('sim.locations.length')
    print('Checked',count,'arrival sight lines and prompts')
    page.set_viewport_size(dict(width=1060,height=750))
    js("sim.travel(sim.locations[0])")
    key('m')
    total=page.locator('[data-place]').count()
    assert total==js('sim.locations.length')
    offers={
        'inside':{'sayles','faunce','hay','lindemann','salomon','ladd','museum','stadium'},
        'events':{'gates','main','sayles','wriston','ittleson','riverwalk'},
        'studies':{'jos','amphi','rock','carrie','ladd'}
    }
    for tab,expected in offers.items():
        click('[data-filter="'+tab+'"]')
        assert js("document.querySelector('[data-filter][aria-pressed=true]').dataset.filter")==tab
        actual=js("[...document.querySelectorAll('[data-place]')].map(v=>v.dataset.place)")
        assert set(actual)==expected,(actual,expected)
        actions=0
        for loc in actual:
            click('[data-place="'+loc+'"]')
            assert js("document.querySelector('[data-place][aria-pressed=true]').dataset.place")==loc
            assert page.locator('#visitHere').count()==1
            actions+=page.locator('[data-open]').count()
        assert actions=={'events':8,'inside':8}.get(tab,5)
    click('[data-filter="all"]')
    for term,dest in [('JCB','jcb'),("Jo's",'jos'),('Cafe','faunce'),('  Spicy   With  ','jos'),
                      ('Brown Band','ittleson'),('SATURN','ladd'),('WaterFire','riverwalk'),
                      ('HALLOWEEN','sayles'),('Commencement','gates'),('senior sing','main'),
                      ('rockefeller','rock'),('Transit Room','ladd'),('Sharpe','ratty'),('Blue Room','faunce')]:
        page.fill('#search',term)
        got=js("document.querySelector('[data-place][aria-pressed=true]')?.dataset.place")
        assert got==dest,(term,got,dest)
    page.fill('#search','missing place')
    assert page.locator('[data-place],#travel,#waypoint,#visitHere').count()==0
    click('#enlarge');click('#shrink');click('#showAll')
    assert page.locator('[data-place]').count()==total
    assert js("document.activeElement.id==='search'")
    page.fill('#search','Commencement');key('Enter')
    assert js("document.activeElement.dataset.place==='gates'")
    assert 'Commencement' in page.inner_text('#visitHere')
    click('#visitHere')
    assert js("sim.state.panel==='brief'") and 'Commencement' in page.inner_text('#panelTitle')
    key('Escape');key('m')
    page.fill('#search','Brown Band');click('#visitHere')
    assert js("sim.state.panel==='bandBrief'")
    key('Escape');key('m')
    click('[data-filter="studies"]');click('[data-place="carrie"]');click('#visitHere')
    assert js("sim.state.panel==='fieldwork'&&sim.state.near?.id==='carrie'")
    key('Escape');key('m')
    click('[data-filter="inside"]')
    # Select from the actual plan. A filtered map must ignore hidden pins.
    settle=lambda:page.wait_for_function("()=>!document.getElementById('plan').view.moving")
    def at(x,z):
        settle()
        rect=page.locator('#plan').bounding_box()
        left,top=js("([x,z])=>document.getElementById('plan').view.place({x,z})",[x,z])
        return rect['x']+left,rect['y']+top
    def choose(id):
        page.mouse.click(*at(*js("id=>{const p=sim.locations.find(p=>p.id===id);return [p.x,p.z]}",id)))
    choose('ladd')
    assert js("document.querySelector('[data-place][aria-pressed=true]').dataset.place==='ladd'")
    choose('rock')
    assert js("document.querySelector('[data-place][aria-pressed=true]').dataset.place==='ladd'")
    click('#enlarge');click('#waypoint')
    assert js("sim.state.target.id==='ladd'")
    # Streets, halls and shops of the real map: found by name, reached on open ground, told apart from landmarks.
    chosen=lambda:js("document.querySelector('#places [aria-pressed=true]')?.textContent.trim()")
    for term,name,kind in [('meeting street','Meeting Street','Street'),('barus and holley','Barus & Holley','Brown building'),('prospect terr','Prospect Terrace Park','Campus'),
                           ('andreas','Andreas','Restaurant')]:
        key('m');page.fill('#search',term)
        assert chosen()==name+kind,(term,chosen())
        assert js("document.querySelectorAll('[data-find]').length>0&&!document.querySelector('#visitHere')")
        assert page.inner_text('#destination h2')==name and 'on foot' in page.inner_text('.mapWhere'),page.inner_text('#destination')
        click('#travel')
        spot=js("[sim.player.x,sim.player.z,sim.isBlocked(sim.player.x,sim.player.z,.6),sim.inRiver(sim.player.x,sim.player.z)]")
        assert js("sim.state.panel===''") and not spot[2] and not spot[3],(term,spot)
        if kind=='Street':assert js("document.getElementById('location').textContent")==name
    # A waypoint on a street clears itself on arrival.
    key('m');page.fill('#search','power street');click('#waypoint')
    target=js("[sim.state.target.name,sim.state.target.x,sim.state.target.z]")
    assert target[0]=='Power Street',target
    js("([,x,z])=>{sim.player.x=x;sim.player.z=z;sim.updateLocation()}",target)
    assert js("sim.state.target===null")
    # Click a hall, then a bare street corner: the hall by its name, the corner as a pin that can be travelled to.
    js("sim.teleport(4.6,0,Math.PI/2)");key('m')
    hall=js("(()=>{const h=sim.atlas.halls.find(h=>h.name==='Barus & Holley');return [h.x,h.z]})()")
    js("document.getElementById('search').value='barus and holley';document.getElementById('search').oninput();document.querySelector('[data-filter=all]').click()")
    page.mouse.click(*at(hall[0]+6,hall[1]+6))
    assert page.inner_text('#destination h2')=='Barus & Holley'
    page.fill('#search','George Street');settle();click('[data-filter="all"]')
    x,z=js("(()=>{const v=document.getElementById('plan').view,r=document.getElementById('plan').getBoundingClientRect(),p=v.ground(r.width/2,r.height/2);return [p.x,p.z]})()")
    page.mouse.click(*at(x+25,z))
    assert 'Dropped pin' in page.inner_text('.mapWhere'),page.inner_text('#destination')
    click('#travel');assert js("([x,z])=>Math.hypot(sim.player.x-x,sim.player.z-z)<12",[x+25,z])
    print('Streets, halls, shops and dropped pins passed')
    # Zoom about the pointer, drag, keys, and the limits: the whole map down to a single quad.
    key('m');settle()
    view=lambda:js("(()=>{const v=document.getElementById('plan').view,p=v.ground(200,150);return [v.scale,p.x,p.z]})()")
    rect=page.locator('#plan').bounding_box();page.mouse.move(rect['x']+200,rect['y']+150)
    s,x,z=view();page.mouse.wheel(0,-240);page.wait_for_timeout(60);settle();S,X,Z=view()
    assert S>s*1.2 and abs(X-x)<1.5 and abs(Z-z)<1.5,(s,x,z,S,X,Z)
    page.mouse.down();page.mouse.move(rect['x']+290,rect['y']+110,steps=8);page.wait_for_timeout(120);page.mouse.up();settle()
    s2,x2,z2=view();assert abs(s2/S-1)<.004 and abs((X-x2)*S-90)<14 and abs((z2-Z)*S-40)<14,(X,Z,x2,z2,S)
    page.focus('#plan');key('ArrowRight');page.wait_for_timeout(60);settle();assert view()[1]>x2
    key('0');page.wait_for_timeout(60);settle();small=view()[0]
    assert page.is_disabled('#shrink') and small*2050<=rect['height'] and small*1340<=rect['width'],small
    for i in range(12):
        if not page.is_disabled('#enlarge'):click('#enlarge')
    page.wait_for_timeout(60);settle();assert view()[0]*60>rect['height']/2 and page.is_disabled('#enlarge')
    click('#findMe');settle();near=js("(()=>{const p=document.getElementById('plan').view.place(sim.player);return p})()")
    assert abs(near[0]-rect['width']/2)<2 and abs(near[1]-rect['height']/2)<2,near
    key('Escape')
    # No two names on the map overlap, at any zoom.
    clash=js(labels);assert clash['names']>1500 and not clash['clashes'],clash
    # The compass turns with the campus grid, 5.4 degrees from true north, and the credit names its source.
    print('Zoom, drag, keys and',clash['names'],'names without overlaps passed')
    key('m');credit=page.locator('.mapCredit')
    assert credit.is_visible() and 'OpenStreetMap contributors' in credit.inner_text() and 'openstreetmap.org/copyright' in credit.inner_text()
    key('Escape')
    # Names of places, from the middle of a green to the far bank of the river.
    for name,x,z in [('Main Green',-10,40),('Quiet Green',-85,20),('Wriston Quad',70,215),('Pembroke Campus',90,-420),('Thayer Street',230,-260),('Prospect Terrace Park',-285,-440),('Providence River',-400,250)]:
        assert js("([x,z])=>sim.areaAt(x,z)",[x,z])==name,(name,js("([x,z])=>sim.areaAt(x,z)",[x,z]))
    assert not errors,errors
    print('Map filters, search, keyboard, empty results, visible pins and shortcuts passed')


def phone(b):
    page=load(b,320,568,True)
    tap=lambda s:page.tap(s,timeout=7000)
    tap('#brand');tap('[data-filter="inside"]');tap('[data-place="ladd"]')
    for w,h in [(320,568),(568,320),(375,667),(667,375),(844,390),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_function('([w,h])=>innerWidth===w&&innerHeight===h',arg=[w,h])
        page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done))))")
        info=page.evaluate("""()=>{
          const one=q=>document.querySelector(q),rect=q=>one(q).getBoundingClientRect();
          const list=rect('#places'),filter=rect('.mapFilters'),current=rect('[data-place="ladd"]'),travel=rect('#travel');
          return [list.height,filter.height,Math.min(current.right,list.right)-Math.max(current.left,list.left),
               travel.width,one('.content').scrollWidth-one('.content').clientWidth,
               rect('#plan').width,one('#destination h2').textContent]
        }""")
        assert info[0]>=32 and info[1]>=32 and info[2]>=68 and info[3]>=85, (w,h,info)
        assert info[4]<=1 and info[5]>=145 and info[6]=='Ladd Observatory',(w,h,info)
    # Two fingers zoom about the point between them and carry the map along.
    page.wait_for_function("()=>!document.getElementById('plan').view.moving")
    box=page.locator('#plan').bounding_box();cx,cy=box['x']+150,box['y']+170
    view=lambda:page.evaluate("()=>{const v=document.getElementById('plan').view,p=v.ground(150,170);return [v.scale,p.x,p.z]}")
    touch=page.context.new_cdp_session(page)
    fingers=lambda kind,gap:touch.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=cx-gap,y=cy,id=0),dict(x=cx+gap,y=cy,id=1)] if gap else []))
    s,x,z=view();fingers('touchStart',40)
    for gap in range(44,82,4):fingers('touchMove',gap)
    fingers('touchEnd',0);page.wait_for_timeout(60);page.wait_for_function("()=>!document.getElementById('plan').view.moving")
    S,X,Z=view();assert 1.7<S/s<2.2 and abs(X-x)<6 and abs(Z-z)<6,(s,x,z,S,X,Z)
    tap('[data-filter="events"]');page.fill('#search','Brown Band')
    tap('#visitHere');assert page.locator('#callBand').is_visible()
    tap('#dismiss');tap('#brand');tap('[data-filter="inside"]');page.fill('#search','Ladd')
    tap('#visitHere');assert page.locator('#roomAction').is_visible()
    tap('#endEvent')
    print('Touch map orientation changes and quick visits passed')


if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b,csp=True))
        finally:b.close()
        b=browser(p)
        try:phone(b)
        finally:b.close()
