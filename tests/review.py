"""The things that stand about the campus: trees, hedges, planting, stairs and street furniture. Sizes that people would
expect, feet on the ground, and the ways left open."""
from sim import browser, sync_playwright, test_page

# Every way that people walk, a step at a time: is anything on it that is not a building or a gate?
WAYS = """()=>{
  const bad=new Map();let n=0;
  for(const w of sim.walks){
    const l=sim.pathLength(w.p);
    for(let d=.8;d<l-.8;d+=1.2){
      const [x,z]=sim.alongLine(w.p,d);n++;
      for(const b of sim.wallsAt(x,z))if(!b.name&&!b.map&&!b.step&&b.w<9&&b.d<9&&b.h<14&&sim.touching(b,x,z,.25)&&(b.base??sim.elevation(b.x,b.z))+b.h>sim.elevation(x,z)+.45&&!(b.underside&&b.underside>2.3))
        bad.set([b.x.toFixed(1),b.z.toFixed(1),b.w.toFixed(1),b.d.toFixed(1),b.h.toFixed(1),b.trunk?'trunk':''].join(' '),w.k);
    }
  }
  return {n,bad:[...bad]};
}"""

# Small solid things on dry land: from how far above the ground to how far below it they reach.
FEET = """()=>{
  const out=[];
  for(const b of sim.barriers){
    if(b.name||b.map||b.step||b.w>12||b.d>12||b.underside||b.base===undefined)continue;
    const g=[[b.l,b.n],[b.r,b.n],[b.r,b.s],[b.l,b.s]].map(([x,z])=>sim.elevation(x,z)),low=Math.min(...g),high=Math.max(...g);
    // What stands on a deck, a terrace or a lower step has its feet on that.
    if(b.base>low+.75&&sim.wallsAt(b.x,b.z).some(w=>w!==b&&Math.abs(w.base+w.h-b.base)<.06&&sim.touching(w,b.x,b.z,.05)))continue;
    if(b.base>low+.75||b.base+b.h<high-.2)out.push([b.x,b.z,b.w,b.d,b.h,b.base-low].map(v=>+v.toFixed(2)));
  }
  return out;
}"""

TREES = """()=>{
  const out={n:sim.forest.length,wet:[],road:[],house:[],apart:Infinity,size:[Infinity,0]};
  for(const t of sim.forest){
    const at=[+t.x.toFixed(1),+t.z.toFixed(1)];
    if(sim.inRiver(t.x,t.z))out.wet.push(at);
    out.size=[Math.min(out.size[0],t.size),Math.max(out.size[1],t.size)];
    if(sim.wallsAt(t.x,t.z).some(b=>!b.trunk&&b.name&&sim.touching(b,t.x,t.z,0)&&(b.base??0)+b.h>sim.elevation(t.x,t.z)+1))out.house.push(at);
    for(const w of sim.roads){
      if(!'psmtru'.includes(w.k))continue;
      for(let i=0;i<w.p.length-2;i+=2){
        const [a,b,c,d]=w.p.slice(i,i+4),l=(c-a)**2+(d-b)**2||1,k=Math.max(0,Math.min(1,((t.x-a)*(c-a)+(t.z-b)*(d-b))/l));
        if(Math.hypot(a+(c-a)*k-t.x,b+(d-b)*k-t.z)<w.w/2-.3){out.road.push([...at,w.w]);i=1e9}
      }
    }
  }
  return out;
}"""

# The shapes of the three kinds, at size 1: how tall, how wide, and how high a person can walk underneath.
SHAPES = """()=>sim.crownForms.map((f,n)=>[true,false].map(near=>{
  const [wood,crown]=sim.treeShape(n,near);wood.computeBoundingBox();crown.computeBoundingBox();
  const w=wood.boundingBox,c=crown.boundingBox;
  return {top:c.max.y,low:c.min.y,wide:Math.max(c.max.x-c.min.x,c.max.z-c.min.z),foot:w.min.y,inside:w.max.y<c.max.y+.4,triangles:(wood.attributes.position.count+crown.attributes.position.count)/3};
}))"""

# Kerbs, planting and what lies on the streets, as drawn: how far each corner is above the ground there.
LYING = """()=>{
  const o=sim.cityParts.get('street').mesh.geometry.attributes.position.array;let n=0,over=0,under=0;
  for(let i=0;i<o.length;i+=3*37){const d=o[i+1]-sim.elevation(o[i],o[i+2]);if(sim.decks?.length&&Math.abs(d)>2)continue;n++;if(d>.45)over++;if(d<-.12)under++}
  return {n,over,under};
}"""
# Kerbs by the colour of their granite: a hand's breadth high, all along.
KERBS = """()=>{
  const g=sim.cityParts.get('door').mesh.geometry,p=g.attributes.position.array,c=g.attributes.color.array,tones=['#cbc4b8','#bfb8ad','#d3ccc0'].map(t=>new sim.sun.color.constructor(t));let n=0,off=0;
  for(let i=0;i<p.length;i+=9)if(tones.some(t=>Math.abs(t.r-c[i])+Math.abs(t.g-c[i+1])+Math.abs(t.b-c[i+2])<.002)){n++;for(let k=0;k<9;k+=3){const d=p[i+k+1]-sim.elevation(p[i+k],p[i+k+2]);if(d<-.1||d>.3){off++;break}}}
  return {n,off};
}"""
# Kerbs again, stone by stone along the middle of their tops: at a corner two may meet, but not run across each other or side by side.
CROSSED = """()=>{
  const g=sim.cityParts.get('door').mesh.geometry,p=g.attributes.position.array,c=g.attributes.color.array,tones=['#cbc4b8','#bfb8ad','#d3ccc0'].map(t=>new sim.sun.color.constructor(t)),tops=[],cells=new Map(),bad=new Set();
  const grey=i=>tones.some(t=>Math.abs(t.r-c[i])+Math.abs(t.g-c[i+1])+Math.abs(t.b-c[i+2])<.002);
  for(let i=0;i+18<=p.length;i+=9)if(grey(i)&&grey(i+9)&&p[i]===p[i+9]&&p[i+2]===p[i+11]&&p[i+6]===p[i+12]&&p[i+8]===p[i+14]&&Math.abs(Math.hypot(p[i]-p[i+15],p[i+2]-p[i+17])-.2)<.01){
    tops.push([(p[i]+p[i+15])/2,(p[i+2]+p[i+17])/2,(p[i+3]+p[i+6])/2,(p[i+5]+p[i+8])/2]);i+=9}
  for(const t of tops)for(let a=Math.floor((Math.min(t[0],t[2])-.5)/8);a<=(Math.max(t[0],t[2])+.5)/8;a++)for(let b=Math.floor((Math.min(t[1],t[3])-.5)/8);b<=(Math.max(t[1],t[3])+.5)/8;b++){const k=a+','+b;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(t)}
  for(const l of cells.values())l.forEach((q,i)=>{for(const r of l.slice(i+1)){
    const [x,z,X,Z]=q,[u,v,U,V]=r,L=Math.hypot(X-x,Z-z),M=Math.hypot(U-u,V-v),D=(X-x)*(V-v)-(Z-z)*(U-u);let hit;
    if(Math.abs(D)<.05*L*M){const s=(a,b)=>((a-x)*(X-x)+(b-z)*(Z-z))/L,m=[s(u,v),s(U,V)];hit=Math.abs((u-x)*(Z-z)-(v-z)*(X-x))/L<.19&&Math.min(L,Math.max(...m))-Math.max(0,Math.min(...m))>.15}
    else{const s=((u-x)*(V-v)-(v-z)*(U-u))/D*L,t=((u-x)*(Z-z)-(v-z)*(X-x))/D*M,a=Math.min(s,L-s),b=Math.min(t,M-t);hit=Math.min(a,b)>-.05&&Math.max(a,b)>.12}
    if(hit)bad.add(Math.round(x)+','+Math.round(z));
  }});
  return {n:tops.length,bad:[...bad]};
}"""
# Stripes of crossings by their paint, and the ends of kerbs: how far each corner is from the middle of the nearest street,
# less half its width. Stripes lie on the roadway (a slanting one
# may reach the verge with a corner) and kerbs beside it.
PAINT = """()=>{
  // The apron of the bus tunnel opens wider onto Thayer Street than its roadway, and the crossing spans all of it.
  const near=(x,z)=>{if(x>221&&x<225&&z>-147&&z<-135)return 0;let m=9;for(const w of sim.roads){if(w.k==='v')continue;for(let i=0;i<w.p.length-2;i+=2){
      const [a,b,c,d]=w.p.slice(i,i+4);if(x<Math.min(a,c)-9||x>Math.max(a,c)+9||z<Math.min(b,d)-9||z>Math.max(b,d)+9)continue;
      const k=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2||1)));m=Math.min(m,Math.hypot(a+(c-a)*k-x,b+(d-b)*k-z)-w.w/2)}}return m};
  const count=(name,tones,every,test)=>{
    const g=sim.cityParts.get(name).mesh.geometry,p=g.attributes.position.array,c=g.attributes.color.array,list=tones.map(t=>new sim.sun.color.constructor(t));let n=0,off=0,seen=0;
    for(let i=0;i<p.length;i+=9)if(list.some(t=>Math.abs(t.r-c[i])+Math.abs(t.g-c[i+1])+Math.abs(t.b-c[i+2])<.002)&&seen++%every===0){n++;if(test(near((p[i]+p[i+3]+p[i+6])/3,(p[i+2]+p[i+5]+p[i+8])/3)))off++}
    return {n,off};
  };
  return {stripes:count('street',['#efe5d2'],2,d=>d>1),kerbs:count('door',['#cbc4b8','#bfb8ad','#d3ccc0'],9,d=>d<-.35)};
}"""
BUSHES = """()=>({n:sim.beds.shrubs,bad:sim.beds.list.filter(([x,z])=>sim.wayGap(x,z)<.5||sim.inRiver(x,z)||sim.wallsAt(x,z).some(b=>b.h>.3&&sim.touching(b,x,z,-.05))).map(q=>q.map(v=>+v.toFixed(1))),
  doors:[...sim.doors.map(d=>[d.x+d.dx*1.4,d.z+d.dz*1.4]),...[...sim.hallPlans.values()].filter(h=>h.porch).map(({porch:d})=>[d.x+d.nx*1.8,d.z+d.nz*1.8])]
    .filter(([X,Z])=>sim.beds.list.some(([x,z])=>Math.hypot(X-x,Z-z)<1.7)).map(q=>q.map(v=>+v.toFixed(1)))})"""
# Under a shop's awning, the camera stays below the cloth while Bruno walks along the shops.
AWNINGS = """()=>{
  const bad=[];let n=0;
  for(const w of sim.cameraAwnings){
    const x=(w.l+w.r)/2,z=(w.n+w.s)/2,long=w.r-w.l>w.s-w.n;if(sim.isBlocked(x,z,.6))continue;
    for(const yaw of long?[Math.PI/2,-Math.PI/2]:[0,Math.PI]){
      sim.teleport(x,z,yaw,0);Object.assign(sim.player,{x,z,y:0,vx:0,vz:0,ground:true});sim.state.yaw=yaw;for(let i=0;i<40;i++)sim.step(1/60);
      const c=sim.camera.position;n++;
      if(sim.cameraAwnings.some(w=>c.x>w.l&&c.x<w.r&&c.z>w.n&&c.z<w.s&&c.y>w.base+2.35&&c.y<w.base+3.3))bad.push([+x.toFixed(1),+z.toFixed(1),+(c.y-w.base).toFixed(2)]);
    }
  }
  return {n,bad};
}"""

# The neighborhood round the campus: gardens off the ways and clear of the walls, and garages.
YARDS = """()=>{
  const on=(x,z)=>sim.wayGap(x,z)<.4||sim.inRiver(x,z);
  return {gardens:sim.quarterPlots.length,kinds:[.36,.6,.84,1].map((k,i,a)=>sim.quarterPlots.filter(q=>q[2]<k&&q[2]>=(a[i-1]??0)).length),
    bad:sim.quarterPlots.filter(([x,z])=>on(x,z)||sim.wallsAt(x,z).some(b=>b.name&&sim.touching(b,x,z,.5))).map(q=>q.map(v=>+v.toFixed(1))),
    garages:sim.quarterDrives.length,named:sim.quarterDrives.filter(h=>h.name).length};
}"""


def run(page, errors):
    js = page.evaluate
    ways = js(WAYS)
    trunks = [w for w in ways['bad'] if w[0].endswith('trunk')]
    print('Steps along walks', ways['n'], 'with something in the way', len(ways['bad']), 'of them trunks and poles', trunks)
    # Flights marked as steps are left out, for Bruno climbs them. The rest are the older hand-made steps, posts and corners.
    assert ways['n'] > 80000 and not trunks and len(ways['bad']) <= 70, ways['bad']
    feet = js(FEET)
    print('Small solid things off the ground or below it', len(feet))
    assert len(feet) <= 102, feet  # Older hand-made parts on slopes, posts, and roofs.
    trees = js(TREES)
    print('Trees', trees)
    assert trees['n'] > 3000 and not trees['wet'] and not trees['road'] and not trees['house'], trees
    assert .45 < trees['size'][0] and trees['size'][1] < 1.3, trees
    for near, far in js(SHAPES):
        for s in (near, far):
            # A walker passes under every crown, and nobody sees the trunk end above the ground or through the leaves.
            assert 11 < s['top'] < 17 and 5 < s['low'] < 9 and 6 < s['wide'] < 17 and s['foot'] < -.05 and s['inside'], s
        assert far['triangles'] < 1100 and near['triangles'] < 4500 and abs(near['top'] - far['top']) < 1.6, (near, far)
    lying = js(LYING)
    print('Corners of streets, kerbs and bark', lying)
    assert lying['n'] > 10000 and lying['over'] + lying['under'] < lying['n'] * .004, lying
    kerbs = js(KERBS)
    print('Pieces of kerb', kerbs)
    assert kerbs['n'] > 30000 and kerbs['off'] < kerbs['n'] * .01, kerbs
    crossed = js(CROSSED)
    assert crossed['n'] > 7000 and not crossed['bad'], crossed
    paint = js(PAINT)
    print('Crossings beside the roadway and kerbs in it', paint)
    assert paint['stripes']['n'] > 400 and paint['stripes']['off'] == 0 and paint['kerbs']['off'] < paint['kerbs']['n'] * .01, paint
    bushes = js(BUSHES)
    print('Shrubs', bushes['n'], 'misplaced', bushes['bad'][:9], 'before doors', bushes['doors'][:9])
    assert bushes['n'] > 6000 and not bushes['bad'] and not bushes['doors'], bushes['bad'][:20]
    awnings = js(AWNINGS)
    print('Views under awnings', awnings['n'], 'inside the cloth', awnings['bad'])
    assert awnings['n'] > 40 and not awnings['bad'], awnings
    yards = js(YARDS)
    print('Gardens and garages', yards)
    assert yards['gardens'] > 150 and min(yards['kinds']) > 15 and yards['garages'] > 200 and not yards['bad'] and not yards['named'], yards
    # Snow lies on roofs and hedges only in winter, when the crowns are bare.
    for season in ('Winter', 'Fall'):
        snow, crowns = js("s=>{sim.state.season=s;sim.applyWeather();sim.render();return [sim.snowCover.value,sim.treeKinds.map(k=>k.filter((m,i)=>i%2&&m.visible).length)]}", season)
        assert snow == (season == 'Winter') and all((n == 0) == (season == 'Winter') for n in crowns), (season, snow, crowns)
    assert not errors, errors
    print('Trees, planting, kerbs, steps and awnings passed')


if __name__ == '__main__':
    with sync_playwright() as p:
        b = browser(p)
        run(*test_page(b))
        b.close()
