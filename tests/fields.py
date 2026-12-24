"""The sports fields: finding them, the ways in, the stand, and the ball on Stevenson-Pincince Field."""
from sim import browser, sync_playwright, test_page

SEARCHES = {
    'soccer': 'Stevenson-Pincince Field', 'soccer field': 'Stevenson-Pincince Field', 'lacrosse': 'Stevenson-Pincince Field', 'pincince': 'Stevenson-Pincince Field',
    'baseball': 'Murray Stadium', 'softball': 'Brown Softball Field', 'field hockey': 'Goldberger Family Field', 'berylson': 'Berylson Family Fields', 'varsity tennis': 'Varsity Courts', 'football field': 'Brown Stadium'}
# How many metres of a field Bruno can reach from the walk at (604, -521), on foot (.51) or on a bike (.62), without a jump.
REACH = """r=>{
    const step=.75,key=(i,j)=>i*4000+j,seen=new Set([key(0,0)]),todo=[[0,0]],hits={};
    while(todo.length){
        const [i,j]=todo.pop(),x=601.5+i*step,z=-545+j*step;
        for(const [name,p] of Object.entries(sim.fieldTurfs))if(sim.insidePolygon(p,x,z))hits[name]=(hits[name]??0)+step*step;
        for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
            const X=x+a*step,Z=z+b*step,k=key(i+a,j+b);
            if(X<560||X>890||Z<-670||Z>-245||seen.has(k)||sim.isBlocked(X,Z,r)||sim.isBlocked((x+X)/2,(z+Z)/2,r))continue;
            seen.add(k);todo.push([i+a,j+b]);
        }
    }
    return hits}"""
# Walk from one place on the field to another, in its own metres: u from north to south, v from east to west.
WALK = """([u,v,U,V,most])=>{const f=sim.soccerField,at=sim.axes(f.x,f.z,f.ux,f.uz),p=sim.player,[x,z]=at(u,v),[X,Z]=at(U,V);
    sim.teleport(x,z,0,0);Object.assign(p,{x,z,y:0,vx:0,vz:0,ground:true});sim.keys.add('KeyW');
    for(let i=0;i<most&&Math.hypot(X-p.x,Z-p.z)>.6;i++){sim.state.yaw=Math.atan2(p.x-X,p.z-Z);sim.step(1/30)}
    sim.keys.delete('KeyW');return [Math.hypot(X-p.x,Z-p.z)<.7,+p.y.toFixed(2)]}"""


def run(page, errors):
    js = page.evaluate
    # No street of the widened map lies there twice: two cars would share one spot and wait for each other.
    twice = js("""()=>{const seen=new Set(),out=[];for(const {name,k,p} of sim.roads)for(let i=0;i<p.length-2;i+=2){
        const piece=[p.slice(i,i+2).join(),p.slice(i+2,i+4).join()].sort().join(' ');if(seen.has(piece))out.push([name||k,piece]);seen.add(piece)}
        return out}""")
    assert not twice, twice[:6]
    page.keyboard.press('m')
    for words, name in SEARCHES.items():
        page.fill('#search', words)
        first = js("(b=>(b?.querySelector('b')??b)?.textContent.trim()??'')(document.querySelector('#places button'))")
        assert first == name, (words, first)
    page.keyboard.press('Escape')
    # Every field has a way in, wide enough for a bike, and most of its ground is free.
    size = js("()=>Object.fromEntries(Object.entries(sim.fieldTurfs).map(([k,p])=>{let a=0;for(let i=0,n=p.length;i<n;i+=2)a+=p[i]*p[(i+3)%n]-p[(i+2)%n]*p[i+1];return [k,Math.abs(a)/2]}))")
    for r in (.51, .62):
        reach = js(REACH, r)
        assert all(reach.get(k, 0) > a * .85 for k, a in size.items()), (r, reach, size)
    assert not js("()=>sim.trees.filter(t=>Object.values(sim.fieldTurfs).some(p=>sim.insidePolygon(p,t.x,t.z))).length")
    # A full pitch: the goals stand on its end lines, their posts are solid and their mouths open.
    f = js("sim.soccerField")
    assert 100 <= f['l'] * 2 <= 110 and 64 <= f['w'] * 2 <= 75, f
    solid = js("""()=>{const f=sim.soccerField,at=sim.axes(f.x,f.z,f.ux,f.uz);
        return [-1,1].map(s=>[[f.l,3.66],[f.l,-3.66],[f.l,0],[f.l+1.2,2],[f.l+1.95,0]].map(([u,v])=>sim.isBlocked(...at(s*u,v),.2)))}""")
    assert solid == [[True, True, False, False, True]] * 2, solid
    # In through the gate at the middle of the stand, but not over the fence. Up an aisle to the top row and down again.
    assert js(WALK, [6, 41.4, 6, 30, 200])[0] and not js(WALK, [20, 41.4, 20, 30, 120])[0]
    there, y = js(WALK, [3.5, 41.6, 3.5, 49, 300])
    assert there and y > 2.2, y  # Above the ground there, which rises a little behind the stand.
    # The ball: a run from the center spot sends it into the net, and it comes back for the next one.
    kick = """([u,v,vu,vv])=>{const b=sim.kickabout,was=b.goals;b.rest();Object.assign(b,{u,v,vu,vv});let wide=0;
        const f=sim.soccerField,at=sim.axes(f.x,f.z,f.ux,f.uz),[x,z]=at(u,v-9);sim.teleport(x,z,0,0);
        for(let i=0;i<140;i++){sim.state.time+=1/30;b.tick();wide=Math.max(wide,Math.abs(b.u),Math.abs(b.v))}
        return [b.goals-was,+wide.toFixed(1),+b.u.toFixed(1),+b.v.toFixed(1)]}"""
    into = js(kick, [40, 0, 22, 0])
    assert into == [1, 54, 0, 0], into
    assert js(kick, [-40, 1, -22, 0])[0] == 1
    past = js(kick, [40, 8, 25, 0])
    assert past[0] == 0 and past[1] <= 57.2, past
    post = js(kick, [48, 3.66, 20, 0])
    assert post[0] == 0 and post[2] < f['l'], post
    moved = js("""()=>{const b=sim.kickabout,f=sim.soccerField,at=sim.axes(f.x,f.z,f.ux,f.uz),p=sim.player,[x,z]=at(-4,0),[X,Z]=at(10,0);b.rest();
        sim.teleport(x,z,Math.atan2(x-X,z-Z),0);sim.keys.add('KeyW');sim.keys.add('ShiftLeft');for(let i=0;i<50;i++){sim.step(1/30);b.tick()}sim.keys.clear();return [b.u,b.v]}""")
    assert moved[0] > 6 and abs(moved[1]) < 2, moved
    assert not js("()=>{sim.teleport(0,0,0,0);sim.kickabout.tick();return sim.kickabout.ball.visible}")
    assert not errors, errors
    print('Fields, gates, stand and the ball on Stevenson-Pincince Field passed')


if __name__ == '__main__':
    with sync_playwright() as p:
        b = browser(p)
        run(*test_page(b, csp=True))
        b.close()
