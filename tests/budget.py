"""Draw calls and leaks: counts, not timings, so they hold on any machine. Static scenery must stay in few batches,
no material may switch between shader variants within a frame, and visiting every event and room again must not
add geometries, textures, shader programs, scene objects or page elements."""
from preview import browser, sync_playwright
from sim import test_page

# Most draw calls allowed in the main pass and in a shadow redraw, about a quarter above what the scenes need now, and
# most thousands of triangles, about a sixth above: how far the view reaches shows there.
# The game starts facing Sayles Hall. The other way, over the lawn to University Hall, is a place of its own.
START="sim.teleport(4.6,0,-1.66);sim.state.pitch=.2;sim.state.zoom=1"
PLACES=[
  ('Start',START,145,35,1250),
  ('Start at night',"sim.state.hour=22;sim.applyWeather();"+START,145,35,1250),
  ('Main Green, west',"sim.state.hour=15.5;sim.applyWeather();sim.teleport(4.6,0,Math.PI/2)",158,40,1200),
  ('Quiet Green',"sim.state.hour=15.5;sim.applyWeather();sim.travel(sim.locations.find(p=>p.id==='quiet'))",120,35,1000),
  ('Pembroke',"sim.travel(sim.locations.find(p=>p.id==='pembroke'))",80,25,680),
  ('Stevenson Field',"sim.travel(sim.locations.find(p=>p.id==='soccer'))",75,12,360),
  ('River',"sim.teleport(-205,20,Math.PI/2)",100,25,690),
  ('Glide, 40 m up',"sim.teleport(4.6,0,Math.PI/2,3);sim.player.y=40;sim.state.liftTo=0",155,40,1250),
  ('Spring Weekend',"sim.teleport(4.6,0,Math.PI/2);sim.beginEvent(3)",185,42,1450),
  ('Campus Dance',"sim.endActivity();sim.beginEvent(4)",195,55,1700),
  ('WaterFire',"sim.endActivity();sim.beginEvent(-3)",90,10,560),
  ('Brown Band',"sim.endActivity();sim.beginEvent(-4)",35,0,1400),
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
    for name,setup,main,shadow,triangles in PLACES:
        page.evaluate('()=>{'+setup+'}')
        c=page.evaluate(COUNT)
        print('%-16s %4d draws, %3d in the shadow pass, %6d triangles'%(name,c['main'],c['shadow'],c['triangles']))
        assert 0<c['main']<=main and c['shadow']<=shadow,(name,c,(main,shadow))
        assert c['triangles']<=triangles*1000,(name,c,triangles)
        assert not c['again'],(name,'materials set up again every frame',c['again'])
        fresh=fresh or c
    # The skyline behind the gates is part of the view from the Greens, before and after an event.
    page.evaluate("()=>{sim.endActivity();sim.state.season='Fall';sim.state.hour=15.5;sim.applyWeather();"+START+"}")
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
      const visits=[0,1,2,3,4,5,-2,-3,-4,-5].map(i=>[i]).concat(['sayles','faunce','hay','lindemann','salomon','ladd','museum','jos','stadium','recital'].map(id=>[-1,null,id]));
      const count=()=>{const i=sim.renderer.info;let objects=0;sim.campus.parent.traverse(()=>objects++);
        return {geometries:i.memory.geometries,textures:i.memory.textures,programs:i.programs.length,objects,elements:document.querySelectorAll('*').length}};
      const round=()=>{for(const v of visits){sim.beginEvent(...v);sim.render();sim.step(.4);sim.render();sim.endActivity();sim.render()}return count()};
      return [count(),...Array.from({length:9},round)]}""")
    for c in r:print('Leak check',c)
    # The dance lands elsewhere every time and may show a piece of the campus, or a face of Bruno's, for the first time.
    # After that, nothing grows.
    assert r[6]==r[7]==r[8]==r[9],r
    assert r[0]['objects']==r[9]['objects'],r
    assert not errors,errors
    print('Leak check passed')

if __name__=='__main__':
    with sync_playwright() as p:
        for test in (calls,detail,leaks):
            b=browser(p)
            try:test(*test_page(b))
            finally:b.close()
