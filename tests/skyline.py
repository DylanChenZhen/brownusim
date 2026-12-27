"""Landmarks above the roofs: their heights, walls that reach as high as what is drawn, and the ways around them."""
from sim import browser, sync_playwright, test_page

# Height above the street it is measured from, in metres, and where that street is. Published heights only.
PUBLISHED = dict(court=(65.8,-314.3,44.1,-352,58,14), unitarian=(57.9,-167,185.6,-179.4,186.3,8), stephen=(28.35,171.2,82.2,171.2,89,5),
                 war=(45.72,-388.3,76,-388.3,76,7), roger=(8.33+1.7,-301.5,-435,-298,-435.5,6)) # The arch stands on a base of 1.7 m, as in the city's photographs of 2025.

def run(page,errors):
    js=page.evaluate
    # The highest thing drawn near each landmark is as high as the published figure.
    tops=js("""spots=>Object.fromEntries(Object.entries(spots).map(([k,[h,x,z,X,Z,r]])=>{
        let top=-Infinity;const p=sim.cityParts.get('roof').mesh.geometry.attributes.position.array;for(let i=0;i<p.length;i+=3)if(Math.hypot(p[i]-x,p[i+2]-z)<r)top=Math.max(top,p[i+1]);
        return [k,top-sim.elevation(X,Z)]}))""",PUBLISHED)
    for k,(h,*_) in PUBLISHED.items():assert abs(tops[k]-h)<.4,(k,tops[k],h)
    # Storeys and roofs of the campus buildings.
    walls=js("""()=>Object.fromEntries([...sim.skylineLooks].map(([n,l])=>{const w=sim.barriers.filter(b=>b.name===n);return [n,[l.h,w[0]?.h,Math.max(...w.map(b=>b.base+b.h))-w[0]?.base,w.length]]}))""")
    for n,(want,h,_,count) in walls.items():assert count and abs(h-want)<.01,(n,want,h)
    for n,least in (('Meehan Auditorium',17),('First Church of Christ, Scientist',28),('Providence County Court House',56)):
        assert walls[n][2]>=least,(n,walls[n])
    # Every added wall is big enough to swing from, stands on the ground and is found by the grid.
    bad=js("""()=>sim.skyWalls.filter(b=>!(b.w>=2&&b.d>=2&&b.h>=5&&[b.x,b.z,b.h,b.base].every(Number.isFinite))||!sim.wallsAt(b.x,b.z).some(w=>w===b||w.whole===b)).map(b=>[b.name,b.w,b.d,b.h])""")
    assert not bad,bad
    # Nobody stands inside one: arrival points, bears and lamps are clear, and the streets and walks stay open.
    inside=js("""()=>{
        const hit=(x,z)=>sim.skyWalls.some(b=>sim.touching(b,x,z,.5)),out=[];
        for(const p of sim.locations)if(hit(p.x,p.z))out.push(p.id);
        for(const r of sim.roads)for(let i=0;i<r.p.length-2;i+=2){const n=Math.ceil(Math.hypot(r.p[i+2]-r.p[i],r.p[i+3]-r.p[i+1])/2);for(let k=0;k<=n;k++){const x=r.p[i]+(r.p[i+2]-r.p[i])*k/n,z=r.p[i+1]+(r.p[i+3]-r.p[i+1])*k/n;if(hit(x,z)){out.push(['street',Math.round(x),Math.round(z)]);break}}}
        return out}""")
    assert not inside,inside
    # A glider meets the tower at its height and passes above it.
    air=js("""()=>[[-314.3,44.1],[-167,185.6],[-93.4,-338.1],[-388.3,76]].map(([x,z])=>{const g=sim.elevation(x,z),t=Math.max(...sim.wallsAt(x,z).filter(b=>sim.touching(b,x,z,.1)).map(b=>b.base+b.h))-g;return [sim.isBlocked(x,z,1,t-2),sim.isBlocked(x,z,1,t+2)]})""")
    assert air==[[True,False]]*4,air
    # Swinging straight at a landmark from any side ends above its roof: no ledge or porch holds the bear down.
    low=js("""()=>{
        const p=sim.player,out=[],marks=[...sim.skylineLooks].map(([n,l])=>{const w=sim.barriers.find(b=>b.name===n);
            // An L-shaped building has its middle outside: aim at the spot inside that is nearest to it.
            let best=[1e9,w.x,w.z];for(let x=w.l;x<w.r;x+=3)for(let z=w.n;z<w.s;z+=3)if([[-3,0],[3,0],[0,-3],[0,3]].every(([a,b])=>sim.touching(w,x+a,z+b,0))){const d=Math.hypot(x-w.x,z-w.z);if(d<best[0])best=[d,x,z]}
            return [n,best[1],best[2],w.base+l.h]});
        for(const [n,x,z] of [['World War I Monument',-388.3,76],['Roger Williams',-301.5,-435]])marks.push([n,x,z,Math.max(...sim.skyWalls.filter(b=>b.name===n).map(b=>b.base+b.h))]);
        for(const [name,X,Z,roof] of marks)for(let i=0;i<8;i++){
            const a=i*Math.PI/4;let x,z,r=45;do{x=X+Math.sin(a)*r;z=Z+Math.cos(a)*r;r+=5}while(r<130&&(sim.isBlocked(x,z,.6)||sim.inRiver(x,z)));
            if(r>=130)continue;
            sim.keys.clear();sim.setMode(0);Object.assign(p,{x,z,y:0,vx:0,vz:0,vY:0,speed:0,ground:true,fall:null});sim.setMode(4);sim.keys.add('KeyW');sim.keys.add('Space');
            let top=-1e9;for(let f=0;f<540;f++){sim.state.yaw=Math.atan2(p.x-X,p.z-Z);sim.step(1/60);top=Math.max(top,sim.elevation(p.x,p.z)+p.y)}
            if(top<roof-.3)out.push([name,i*45,+top.toFixed(1),+roof.toFixed(1)]);
        }
        sim.keys.clear();sim.setMode(0);return out}""")
    assert not low,low
    assert not errors,errors
    print('Landmarks',{k:round(v,1) for k,v in tops.items()},len(walls),'buildings,',js('sim.skyWalls.length'),'added walls')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b))
        finally:b.close()
