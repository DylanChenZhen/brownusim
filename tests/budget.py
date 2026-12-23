"""Draw calls and leaks: counts, not timings, so they hold on any machine. Static scenery must stay in few batches,
no material may switch between shader variants within a frame, and visiting every event and room again must not
add geometries, textures, shader programs, scene objects or page elements."""
from preview import browser, sync_playwright
from sim import test_page

# Most draw calls allowed in the main pass and in a shadow redraw: about a quarter above what the scenes need now.
PLACES=[
  ('Start',"sim.teleport(4.6,0,Math.PI/2)",160,50),
  ('Start at night',"sim.state.hour=22;sim.applyWeather();sim.teleport(4.6,0,Math.PI/2)",165,50),
  ('Quiet Green',"sim.state.hour=15.5;sim.applyWeather();sim.travel(sim.locations.find(p=>p.id==='quiet'))",120,45),
  ('Pembroke',"sim.travel(sim.locations.find(p=>p.id==='pembroke'))",80,40),
  ('River',"sim.teleport(-205,20,Math.PI/2)",110,40),
  ('Glide, 40 m up',"sim.teleport(4.6,0,Math.PI/2,3);sim.player.y=40;sim.state.liftTo=0",155,50),
  ('Spring Weekend',"sim.teleport(4.6,0,Math.PI/2);sim.beginEvent(3)",185,55),
  ('Campus Dance',"sim.endActivity();sim.beginEvent(4)",200,65),
  ('WaterFire',"sim.endActivity();sim.beginEvent(-3)",135,35),
  ('Brown Band',"sim.endActivity();sim.beginEvent(-4)",35,0),
]
COUNT="""()=>{
  const r=sim.renderer,map=r.shadowMap,shade=map.render;let shadow=0;
  // Every material asks for its cache key when three.js works out its shader again.
  let proto;sim.avatar.traverse(o=>{proto??=o.material});
  while(!Object.hasOwn(proto,'customProgramCacheKey'))proto=Object.getPrototypeOf(proto);
  sim.render();sim.render();
  const key=proto.customProgramCacheKey,again=new Set();
  proto.customProgramCacheKey=function(){again.add(this.type+' '+this.id);return key.call(this)};
  map.render=function(...a){const n=r.info.render.calls;shade.apply(this,a);shadow+=r.info.render.calls-n};
  map.needsUpdate=true;
  try{sim.render()}finally{map.render=shade;proto.customProgramCacheKey=key}
  return {main:r.info.render.calls,shadow,triangles:r.info.render.triangles,again:[...again]}}"""

def calls(page,errors):
    fresh=None
    for name,setup,main,shadow in PLACES:
        page.evaluate('()=>{'+setup+'}')
        c=page.evaluate(COUNT)
        print('%-15s %4d draws, %3d in the shadow pass, %6d triangles'%(name,c['main'],c['shadow'],c['triangles']))
        assert 0<c['main']<=main and c['shadow']<=shadow,(name,c,(main,shadow))
        assert not c['again'],(name,'materials set up again every frame',c['again'])
        fresh=fresh or c
    # The skyline behind the gates is part of the view from the Greens, before and after an event.
    page.evaluate("()=>{sim.endActivity();sim.state.season='Fall';sim.state.hour=15.5;sim.applyWeather();sim.teleport(4.6,0,Math.PI/2)}")
    after=page.evaluate(COUNT)
    print('Start again after the events',after)
    assert abs(after['main']-fresh['main'])<8,(fresh,after)
    assert not errors,errors
    print('Draw call budget passed')

def detail(page,errors):
    # Fine detail is packed around the player: far fewer pieces than there are, the same ones after coming back,
    # and merged meshes keep every index inside their own vertices.
    r=page.evaluate("""()=>{
      const packs=[];for(const root of [sim.campus,sim.scenery])for(const o of root.children)if(o.userData.visibility)packs.push(o);
      const look=(x,z,yaw)=>{sim.teleport(x,z,yaw);sim.update();return packs.map(o=>!o.visible?0:o.isInstancedMesh?o.count:o.geometry.drawRange.count)};
      const here=look(4.6,0,Math.PI/2),there=look(124,-150,0),back=look(4.6,0,Math.PI/2);
      const all=packs.map(o=>o.isInstancedMesh?o.instanceMatrix.count:o.geometry.index.count),sum=a=>a.reduce((s,n)=>s+n,0);
      return {packs:packs.length,merged:packs.filter(o=>!o.isInstancedMesh).length,here:sum(here),there:sum(there),all:sum(all),same:here.join()===back.join(),
        moved:here.join()!==there.join(),inside:packs.every(o=>o.isInstancedMesh||o.geometry.index.array.every(i=>i<o.geometry.attributes.position.count))}}""")
    print('Fine detail',r)
    assert r['merged'] and r['same'] and r['moved'] and r['inside'] and r['here']<r['all']/3,r
    assert not errors,errors
    print('Fine detail passed')

def leaks(page,errors):
    r=page.evaluate("""()=>{
      const visits=[0,1,2,3,4,5,-2,-3,-4,-5].map(i=>[i]).concat(['sayles','faunce','hay','lindemann','ladd','museum'].map(id=>[-1,null,id]));
      const count=()=>{const i=sim.renderer.info;let objects=0;sim.campus.parent.traverse(()=>objects++);
        return {geometries:i.memory.geometries,textures:i.memory.textures,programs:i.programs.length,objects,elements:document.querySelectorAll('*').length}};
      const round=()=>{for(const v of visits){sim.beginEvent(...v);sim.render();sim.step(.4);sim.render();sim.endActivity();sim.render()}return count()};
      return [count(),...Array.from({length:6},round)]}""")
    for c in r:print('Leak check',c)
    # The dance lands elsewhere every time and may show a piece of the campus for the first time. After that, nothing grows.
    assert r[3]==r[4]==r[5]==r[6],r
    assert r[0]['objects']==r[6]['objects'],r
    assert not errors,errors
    print('Leak check passed')

if __name__=='__main__':
    with sync_playwright() as p:
        for test in (calls,detail,leaks):
            b=browser(p)
            try:test(*test_page(b))
            finally:b.close()
