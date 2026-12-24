"""Report frame cost at fixed places and events with the Mac's GPU and with SwiftShader: the frame interval, the
CPU time of a frame and of its render's main and shadow passes, draw calls per pass, triangles in the main pass and
compiled shader programs. budget.py checks the counts; this is for the times.
Auto quality and frame pacing are off, so every frame draws at the same resolution; the shadow pass is measured
on frames that force it to redraw. Usage: python performance.py [gpu|swiftshader] [width height]"""
import os
import statistics
import sys
import time
import preview
from sim import test_page

# The game starts facing Sayles Hall. The other way, over the lawn to University Hall, is a place of its own.
START="sim.teleport(4.6,0,-1.66);sim.state.pitch=.2;sim.state.zoom=1"
PLACES=[
  ('Start',"sim.endActivity();sim.state.season='Fall';sim.state.hour=15.5;sim.applyWeather();"+START),
  ('Start, night',"sim.state.hour=22;sim.applyWeather();"+START),
  ('Main Green, west',"sim.state.hour=15.5;sim.applyWeather();sim.teleport(4.6,0,Math.PI/2)"),
  ('Quiet Green',"sim.state.hour=15.5;sim.applyWeather();sim.travel(sim.locations.find(p=>p.id==='quiet'))"),
  ('Pembroke',"sim.travel(sim.locations.find(p=>p.id==='pembroke'))"),
  ('Glide, 40 m up',"sim.teleport(4.6,0,Math.PI/2,3);sim.player.y=40;sim.state.liftTo=0"),
  ('Spring Weekend',"sim.teleport(4.6,0,Math.PI/2);sim.beginEvent(3)"),
  ('Campus Dance',"sim.endActivity();sim.beginEvent(4)"),
  ('WaterFire',"sim.endActivity();sim.beginEvent(-3)"),
  ('Brown Band',"sim.endActivity();sim.beginEvent(-4)"),
]
# Sim pages have no game loop: run the game's frame() from requestAnimationFrame and time its parts.
HOOK="""()=>{
  const r=sim.renderer,map=r.shadowMap,draw=r.render,shade=map.render,log=window.frames=[];
  let shadowMs=0,shadowCalls=0,renderMs=0,calls=0;window.forceShadow=false;
  r.render=function(s,c){if(forceShadow)map.needsUpdate=true;const t=performance.now();
    draw.call(this,s,c);renderMs+=performance.now()-t;calls=this.info.render.calls};
  map.render=function(...a){const n=r.info.render.calls,t=performance.now();shade.apply(this,a);shadowMs+=performance.now()-t;shadowCalls+=r.info.render.calls-n};
  const loop=t=>{const s=performance.now();renderMs=shadowMs=shadowCalls=0;sim.frame(t);log.push([t,performance.now()-s,renderMs-shadowMs,shadowMs,calls,shadowCalls]);requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
}"""

def sample(page,n,timeout):
    page.evaluate('()=>{frames.length=0}')
    end=time.time()+timeout
    while page.evaluate('()=>frames.length')<n and time.time()<end:time.sleep(.05)
    log=page.evaluate('()=>frames.slice()')
    trimmed=lambda xs:statistics.mean(sorted(xs)[:max(1,len(xs)*19//20)])
    return dict(interval=statistics.median(b[0]-a[0] for a,b in zip(log,log[1:])),frame=trimmed([f[1] for f in log]),
                main=trimmed([f[2] for f in log]),shadow=trimmed([f[3] for f in log]),
                mainCalls=statistics.median(f[4] for f in log),shadowCalls=statistics.median(f[5] for f in log))

def report(gl,width=1280,height=720):
    os.environ['BROWN_TEST_GL']=gl
    gpu=gl=='gpu'
    with preview.sync_playwright() as p:
        b=preview.browser(p)
        page,errors=test_page(b,width=width,height=height)
        page.evaluate(HOOK)
        print('%s, %d × %d: %s'%(gl,width,height,page.evaluate("()=>{const g=sim.renderer.getContext(),d=g.getExtension('WEBGL_debug_renderer_info');return d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):'?'}")))
        print('%-16s %9s %9s %9s %9s %8s %8s %8s %8s'%('','frame ms','CPU ms','main ms','shadow ms','calls','shadow','1000 tri','programs'))
        for name,setup in PLACES:
            page.evaluate('()=>{'+setup+'}')
            time.sleep(.6 if gpu else 2)
            a=sample(page,120 if gpu else 10,30 if gpu else 90)
            page.evaluate('()=>{forceShadow=true}')
            s=sample(page,120 if gpu else 10,30 if gpu else 90)
            page.evaluate('()=>{forceShadow=false}')
            triangles,programs=page.evaluate('()=>[sim.renderer.info.render.triangles/1000,sim.renderer.info.programs.length]')
            print('%-16s %9.1f %9.2f %9.2f %9.2f %8d %8d %8d %8d'%(name,a['interval'],a['frame'],a['main'],s['shadow'],a['mainCalls'],s['shadowCalls'],triangles,programs))
        page.evaluate('()=>sim.endActivity()')
        assert not errors,errors
        b.close()

if __name__=='__main__':
    size=[int(x) for x in sys.argv[2:4]] or [1280,720]
    for gl in sys.argv[1:2] or ['gpu','swiftshader']:report(gl,*size)
