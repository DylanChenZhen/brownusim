"""Ways through buildings: every arch and open ground floor lets walkers and wheels through in both directions, routes use
it, nothing hangs in it, the camera stays inside, and the walls around it are as solid as before."""
import json
import math
from pathlib import Path
from sim import test_page, sync_playwright, browser

# Walks of the map that stop at a building and go on in the same line on its other side. There were 81 before the ways
# through were opened; those left lead to a front and a back door. Only ever lower this number.
CUT = 57
# Closed on purpose: the walks on both sides lead to the doors of a building that nobody can walk through.
CLOSED = {'Engineering Research Center'}

# Names for messages, and the ends of each passage a little way out of the building.
head = """
  const {passages,isBlocked,findWay,player,state,elevation,keys,camera}=sim,radii=[.51,.62,1.09],round=v=>+v.toFixed(1);
  const names=passages.map((p,i)=>i+' '+(p.name||'at '+round(p.x)+', '+round(p.z)));
  // The part of each passage that a building covers.
  const outlines=sim.barriers.filter(b=>b.poly&&b.h>2.6&&!b.underside).map(b=>[b.name||'',[...Array(b.poly.length/2).keys()].map(i=>[b.poly[i*2],b.poly[i*2+1]])]);
  const inside=(q,x,z)=>{let odd=false;q.forEach(([a,b],i)=>{const [c,d]=q[(i+q.length-1)%q.length];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)odd=!odd});return odd};
  const covers=(p,x,z)=>outlines.some(([n,q])=>n===p.name&&inside(q,x,z));
"""

# Hold the forward key from one end to the other. On the way, the camera must stay below the ceiling and out of the walls.
through = """()=>{""" + head + """
  const failures=[],shots=[];let count=0;
  for(const [i,p] of passages.entries())for(const m of [0,1,2])for(const way of [1,-1]){
    // Behind the bridge by the RISD Museum the alley bends at once, too sharply for the cart.
    if(m===2&&Math.hypot(p.x+362.5,p.z+51.65)<1)continue;
    const from=way>0?-2.2:p.l+2.2,to=way>0?p.l+2.2:-2.2,[x,z]=p.at(from,0),[X,Z]=p.at(to,0);
    let hit=null;for(let d=0;d<=1&&hit===null;d+=.005){const [a,b]=p.at(from+(to-from)*d,0);if(isBlocked(a,b,radii[m]))hit=round(from+(to-from)*d)}
    count++;if(hit!==null){failures.push([names[i],m,way,'blocked at',hit]);continue}
    const yaw=Math.atan2(x-X,z-Z);sim.teleport(x,z,yaw,m);Object.assign(player,{x,z,y:0,vx:0,vz:0,ground:true});state.yaw=yaw;
    keys.add('KeyW');let steps=0,bad=0,near=0;
    for(;steps<240&&(player.x-x)*(X-x)+(player.z-z)*(Z-z)<(p.l+4.2)*(p.l+4.4);steps++){
      for(let k=0;k<3;k++)sim.step(1/60);const c=camera.position,u=p.along(c.x,c.z),v=p.across(c.x,c.z);
      if(u>0&&u<p.l&&Math.abs(v)<p.half&&covers(p,c.x,c.z)&&c.y>p.roofAt(v)&&c.y<p.top+3)bad++;
      if(sim.wallsAt(c.x,c.z).some(b=>b.poly&&b.underside===undefined&&b.h>3&&c.y<b.base+b.h&&sim.touching(b,c.x,c.z,.01)))bad++;
      if(c.distanceTo(sim.avatar.position)<2.3)near++;
    }
    keys.clear();if(steps>=240)failures.push([names[i],m,way,'stopped',round(p.along(player.x,player.z)),round(p.across(player.x,player.z))]);
    if(bad||near>steps*.2)shots.push([names[i],m,way,bad,near,steps]);
  }
  sim.setMode(0);return {count,failures,shots};
}"""

# A route from one side to the other takes the passage. The walls to its sides, and the building above it, still stop everybody.
around = """()=>{""" + head + """
  const routes=[],open=[],above=[];
  for(const [i,p] of passages.entries()){
    for(const [m,pad] of [.78,.87,1.28].entries())for(const back of [0,1]){
      if(m===2&&Math.hypot(p.x+362.5,p.z+51.65)<1)continue;
      const [a,b]=[p.at(-2.4,0),p.at(p.l+2.4,0)].map(([x,z])=>({x,z})),way=findWay(back?b:a,back?a:b,pad),l=sim.wayLength(way);
      if(l>(p.l+4.8)*1.15+1||way.some((q,k)=>k&&[...Array(21).keys()].some(t=>{const o=way[k-1],e=t/20;return isBlocked(o.x+(q.x-o.x)*e,o.z+(q.z-o.z)*e,radii[m])})))routes.push([names[i],m,back,round(l),round(p.l+4.8)]);
    }
    for(let u=.7;u<p.l;u+=.9)for(const s of [-1,1]){const [x,z]=p.at(u,s*(p.half+.55));if(covers(p,x,z)&&!isBlocked(x,z,.3))open.push([names[i],round(u),s])}
    const [x,z]=p.at(p.l/2,0);if(covers(p,x,z)&&!isBlocked(x,z,.94,p.top-elevation(x,z)+.5))above.push(names[i]);
  }
  return {routes,open,above};
}"""

# Nobody jumps, climbs or swings through a ceiling, and the glider stays folded below one.
ceiling = """()=>{""" + head + """
  const failures=[];
  for(const [i,p] of passages.entries()){
    const [x,z]=p.at(p.l/2,0);if(!covers(p,x,z))continue;const put=m=>{sim.teleport(...p.at(-3,0),0,m);Object.assign(player,{x,z,y:0,vx:0,vz:0,vY:0,ground:true})};
    put(0);let top=-1e9;for(let k=0;k<40;k++){if(player.ground)sim.hopUp();sim.step(1/60);sim.step(1/60);top=Math.max(top,player.y+elevation(player.x,player.z)+2.2)}
    if(top>p.clear+.03)failures.push([names[i],'jump',round(top-p.clear)]);
    if(p.clear-elevation(x,z)<4.9){put(0);sim.setMode(3);if(state.mode===3)failures.push([names[i],'glider'])}
    put(4);keys.add('Space');top=-1e9;for(let k=0;k<30;k++){sim.step(1/60);sim.step(1/60);const {x,z}=player,u=p.along(x,z);if(u>0&&u<p.l&&covers(p,x,z)&&Math.abs(p.across(x,z))<p.half)top=Math.max(top,player.y+elevation(x,z)+2.2)}
    keys.clear();if(top>p.clear+.1)failures.push([names[i],'web',round(top-p.clear)]);
  }
  sim.setMode(0);sim.teleport(4.6,0,Math.PI/2);return failures;
}"""

# No wall, window or band is drawn across an opening. (Lamps, columns and slats are near its edges.)
empty = """()=>{""" + head + """
  const rise=(x,z)=>Math.max(0,...sim.wallsAt(x,z).filter(b=>b.ride&&sim.touching(b,x,z,.1)).map(b=>b.base+b.h-elevation(x,z))); // Stairs on the way.
  const found={},at=(p,x,y,z)=>{const u=p.along(x,z),v=p.across(x,z);return u>.1&&u<p.l-.1&&Math.abs(v)<p.half-.95&&y>elevation(x,z)+.4+rise(x,z)&&y<p.roofAt(Math.abs(v)+.3)-1.1};
  let count=0;
  for(const name of ['hall','roof','trim','brick','clap','office','door']){
    const part=sim.cityParts.get(name);if(!part)continue;const o=part.mesh.geometry.attributes.position.array;
    for(let i=0;i<o.length;i+=9){
      count++;const l=Math.min(o[i],o[i+3],o[i+6]),r=Math.max(o[i],o[i+3],o[i+6]),n=Math.min(o[i+2],o[i+5],o[i+8]),s=Math.max(o[i+2],o[i+5],o[i+8]);
      for(const [k,p] of passages.entries()){
        if(r<p.l0||l>p.r0||s<p.n0||n>p.s0)continue;
        for(let a=0;a<=8;a++)for(let b=0;a+b<=8;b++){const c=8-a-b,q=j=>(o[i+j]*a+o[i+3+j]*b+o[i+6+j]*c)/8;if(at(p,q(0),q(1),q(2))){found[names[k]]=(found[names[k]]||0)+1;a=9;break}}
      }
    }
  }
  return {found,count};
}"""

# The raised half of the Graduate Center's terrace: up the round stair, across the deck and over a bridge, and below the bridge.
deck = """()=>{
  const {player,state,keys,elevation}=sim,out=[];
  const go=(X,Z,n=240)=>{keys.add('KeyW');for(let i=0;i<n&&Math.hypot(player.x-X,player.z-Z)>.5;i++){state.yaw=Math.atan2(player.x-X,player.z-Z);sim.step(1/60)}keys.clear();out.push(Math.hypot(player.x-X,player.z-Z)<.6?+player.y.toFixed(1):null)};
  const put=(x,z)=>{sim.teleport(x,z,0,0);Object.assign(player,{x,z,y:0,vx:0,vz:0,ground:true})};
  put(199.3,319.6);go(199.4,322.9);for(let a=205;a>-60;a-=20)go(202.2+1.25*Math.cos(a*Math.PI/180),321.9-1.25*Math.sin(a*Math.PI/180),60);out.length=0;go(202.3,324);go(204,328);go(209.2,328);go(209.2,310);put(212,316);go(206,316);sim.setMode(0);return out;
}"""

# The terrace of Andrews Hall: up the stair by Miller Hall, to the door, and down the stair by Metcalf Hall. Its rail holds.
# Then the ramp to the door of Morriss Hall, beside MoChamp. Each step gives the height of Bruno's feet.
andrews = deck.replace('player.y.toFixed(1)','(player.y+elevation(player.x,player.z)).toFixed(1)').split('put(199.3')[0] + """
  put(118,-445);go(118,-460);go(104.8,-471.4);go(91.2,-460);go(91.2,-445);go(91.2,-460);go(105,-456,150);
  put(182,-414.6);go(180.3,-414.6);go(172,-414.6);go(168.7,-414.6);go(168.6,-417);sim.setMode(0);return out;
}"""

def cut_walks():
    """Pairs of walk ends that face each other through a building with no way between them."""
    data = json.loads((Path(__file__).resolve().parent.parent / 'src' / 'campus.json').read_text(encoding='utf-8'))
    def points(line):
        out, x, z = [], 0, 0
        for i in range(0, len(line), 2):
            x, z = x + line[i], z + line[i + 1]
            out.append((x / 10, z / 10))
        return out
    def contains(p, x, z):
        odd = False
        for (a, b), (c, d) in zip(p, p[1:] + p[:1]):
            if (b > z) != (d > z) and x < (c - a) * (z - b) / (d - b) + a:
                odd = not odd
        return odd
    def gap(p, x, z):
        best = 1e9
        for (a, b), (c, d) in zip(p, p[1:] + p[:1]):
            u, v = c - a, d - b
            t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v or 1)))
            best = min(best, math.hypot(a + u * t - x, b + v * t - z))
        return best
    ways = [(p[0], points(p[2]), len(p) > 4) for p in data['paths'] if p[0] != 'x'] + [('v', points(r[2]), len(r) > 7) for r in data['roads']]
    joined = [(p[0], p[-1]) for _, p, through in ways if through]
    ends = []
    for _, p, through in ways:
        for q in (p, p[::-1]):
            if not through and len(q) > 1 and math.dist(q[0], q[1]) > .1:
                l = math.dist(q[0], q[1])
                ends.append((*q[0], (q[0][0] - q[1][0]) / l, (q[0][1] - q[1][1]) / l))
    found = []
    for kind, _, line, name, *_ in data['buildings']:
        if kind in 'rt' or name in CLOSED:
            continue
        p = points(line)
        l, r, n, s = min(a for a, _ in p), max(a for a, _ in p), min(b for _, b in p), max(b for _, b in p)
        here = [e for e in ends if l - 1.3 < e[0] < r + 1.3 and n - 1.3 < e[1] < s + 1.3 and gap(p, *e[:2]) < 1.3]
        for i, a in enumerate(here):
            for b in here[i + 1:]:
                d = math.dist(a[:2], b[:2])
                if not 2 < d < 45:
                    continue
                ux, uz = (b[0] - a[0]) / d, (b[1] - a[1]) / d
                if a[2] * ux + a[3] * uz < .8 or -b[2] * ux - b[3] * uz < .8:
                    continue
                if sum(contains(p, a[0] + (b[0] - a[0]) * k / 20, a[1] + (b[1] - a[1]) * k / 20) for k in range(1, 20)) < 13:
                    continue
                if not any(math.dist(a[:2], u) < 3.6 and math.dist(b[:2], v) < 3.6 or math.dist(a[:2], v) < 3.6 and math.dist(b[:2], u) < 3.6 for u, v in joined):
                    found.append((name or 'unnamed', a[:2], b[:2]))
    return found

def run(page, errors):
    r = page.evaluate(through)
    print('Passages: %d trips' % r['count'], r['failures'], 'camera', r['shots'])
    ok = r['count'] >= 18 * 6 - 2 and not r['failures'] and not r['shots']
    r = page.evaluate(around)
    print('Routes and walls', r)
    ok = ok and not r['routes'] and not r['open'] and not r['above']
    r = page.evaluate(ceiling)
    print('Ceilings', r)
    ok = ok and not r
    r = page.evaluate(deck)
    print('Terrace', r)
    ok = ok and None not in r and min(r[:4]) > 3 and r[4] < .2
    r = page.evaluate(andrews)
    print('Andrews and Morriss', r)
    # Only the rail stops him. The stair by Metcalf Hall ends on that hall's own terrace, 7.5 m up.
    ok = ok and [k for k, h in enumerate(r) if h is None] == [5] and min(r[:3] + r[4:5]) > 10 and r[3] < 8 and min(r[7:9]) > 4.2 and r[9] < 4
    r = page.evaluate(empty)
    print('Openings', r)
    ok = ok and r['count'] > 50000 and not r['found']
    cut = cut_walks()
    print('Walks cut by a building: %d' % len(cut), cut)
    assert ok and len(cut) <= CUT, 'A passage is blocked, or a wall beside one is open: see above'
    assert not errors, errors
    print('Passage checks passed')

if __name__ == '__main__':
    with sync_playwright() as p:
        b = browser(p)
        try:
            run(*test_page(b))
        finally:
            b.close()
