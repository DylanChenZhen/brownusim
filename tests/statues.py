"""Statues, sculptures and memorials: their sizes, their footing, the way round them, and the bears' waves."""
from sim import browser, sync_playwright, test_page

# id: height in metres of the whole piece as it stands, with its pedestal, and the least height in the game. The game
# enlarges them, since Bruno is 2.3 m tall. Sources and guesses are in the comments.
SIZES = {
    'bear0': (3.9, 5.5),     # 7 ft of bronze (Brown news, 2023) on a pedestal of about 1.6 m, measured in photos.
    'bear1': (2.3, 3.2),     # Guess from photos.
    'bear2': (2.1, 3.7),     # 5 ft 6 in of bronze on a boulder; the boulder is a guess.
    'bear3': (4.3, 6),       # "H. 14 ft" with the plinth (arts.brown.edu).
    'marcus': (7.1, 7.5),    # 4.24 m of bronze, as on the Capitoline; the pedestal is a guess from photos.
    'caesar': (3.65, 5),     # 2.08 m of bronze, as in the Vatican; the pedestal is a guess from photos.
    'penone': (8.2, 8.6),    # 27 ft (Brown's Public Art Committee).
    'circle': (1.83, 2.3),   # 6 ft.
    'slavery': (1.4, 1.7),   # 55 in at the end of the chain.
    'moore': (2, 2.4),       # 99 in long; pedestal about .95 m, a guess from photos.
    'shearer': (3.1, 3.3),   # 9 ft over the water, a guess for the basin.
    'war': (2.85, 3.2),      # Guess from photos.
    'lin': (.69, .8),        # 27 in.
    'half': (3.8, 4.4),      # Guess from photos.
    'dante': (2.2, 2.7),     # Guess from photos.
    'america': (1.85, 2.2),   # Guess from photos, beside the doors of the Watson CIT.
    'infinite': (1.77, 2.2),  # 15 ft long (Brown news, 2019); the height with its posts is a guess from photos.
    'champlin': (2.95, 3.5),  # Guess from photos, beside the storeys of Morriss Hall.
    'pembroke': (.83, .95),  # Guess from photos.
}


def art(page):
    return page.evaluate("()=>sim.artworks.map(({id,name,x,z,height,scale,layers,walls,deck})=>({id,name,x,z,height,scale,layers,deck,walls:walls.map(w=>({h:w.h,base:w.base,poly:[...w.poly]}))}))")


def sizes(b):
    page, errors = test_page(b)
    pieces = {a['id']: a for a in art(page)}
    assert set(pieces) == set(SIZES) | {'roger'}, sorted(set(pieces) ^ set(SIZES))
    for key, (real, least) in SIZES.items():
        a = pieces[key]
        assert a['height'] >= least, (a['name'], a['height'], 'is too small')
        # Enlarged evenly, so the proportions of figure and pedestal stay those of the real one.
        assert abs(a['height'] / a['scale'] - real) < .12 + real * .03, (a['name'], a['height'] / a['scale'], real)
    # No tree hides a bear: the crowns behind Bronze Bruno end before it begins.
    hidden = page.evaluate("()=>sim.bears.flatMap(b=>sim.trees.filter(t=>Math.hypot(t.x-b.x,t.z-b.z)<t.r+.9).map(t=>[b.name,t.x,t.z]))")
    assert not hidden, hidden
    # Bruno looks up at all the bears.
    assert min(pieces['bear%d' % i]['height'] for i in range(4)) > 3.1
    assert [n for n in page.evaluate('sim.bears.map(b=>b.id+b.name)')] == ['bear0Bronze Bruno', 'bear1Little Bear Fountain', 'bear2Swearer Bear', 'bear3Indomitable']
    # The map's outline of the arch on Prospect Terrace isn't a house round Roger Williams any more.
    assert page.evaluate("()=>sim.wallsAt(-298.8,-435.5).every(w=>w.name!==''||!sim.insidePolygon||w.h<5)")
    assert not errors, errors
    page.close()
    print('%d artworks have their true proportions at 1.1 to 1.8 times their size; the four bears stand %s m tall' % (
        len(SIZES), ', '.join('%.1f' % pieces['bear%d' % i]['height'] for i in range(4))))


def standing(b):
    """Every part rests on another or on the ground, on slopes too, and nothing else stands in the same place."""
    page, errors = test_page(b)
    for a in art(page):
        if a['id'] == 'roger':
            continue
        reach = 0
        for low, high in sorted(a['layers']):
            assert low <= reach + .03 * a['scale'], (a['name'], 'floats', low, reach)
            reach = max(reach, high)
        # The foot goes down to the lowest ground under its walls.
        low = min(l for l, _ in a['layers'])
        ground = page.evaluate("""a=>{const y=sim.elevation(a.x,a.z);if(a.deck!==undefined)return 0;return Math.min(...a.walls.filter(w=>['circle','shearer'].includes(a.id)||w.base<y+.01).flatMap(w=>w.poly.map((v,i)=>i&1?null:sim.elevation(v,w.poly[i+1])-y)).filter(v=>v!==null))}""", a)
        assert low <= ground + .06, (a['name'], 'hangs over the slope', low, ground)
        near = page.evaluate("""a=>{const own=sim.artworks.find(o=>o.id===a.id).walls,out=[];
          const inside=(x,z,pad)=>own.some(w=>x>w.l-pad&&x<w.r+pad&&z>w.n-pad&&z<w.s+pad);
          for(const t of sim.trees)if(inside(t.x,t.z,.9))out.push(['tree',t.x,t.z]);
          for(const l of sim.lamps)if(!l.y&&inside(l.x,l.z,.5))out.push(['lamp',l.x,l.z]);
          for(const w of own)for(let i=0;i<w.poly.length;i+=2)for(const o of sim.wallsAt(w.poly[i],w.poly[i+1]))
            if(!own.includes(o)&&!o.step&&sim.touching(o,w.poly[i],w.poly[i+1],.1))out.push([o.name||'wall',o.x,o.z]);
          return out}""", a)
        assert not near, (a['name'], near)
    assert not errors, errors
    page.close()
    print('Every part of every artwork stands on the ground or on another part, clear of trees, lamps and walls')


def reach(b):
    """Bruno can't walk into an artwork, and can walk right round it and away."""
    page, errors = test_page(b)
    for a in art(page):
        if a['id'] == 'roger':
            continue
        got = page.evaluate("""a=>{
          const own=sim.artworks.find(o=>o.id===a.id).walls,step=.25,n=44,key=(i,j)=>i*1000+j,free=(i,j)=>{const x=a.x+i*step,z=a.z+j*step;return !sim.blockedFor(0,x,z,a.deck===undefined?0:Math.max(0,a.deck-sim.elevation(x,z)),1)};
          const hit=own.every(w=>sim.isBlocked(w.x,w.z,.3));
          // Fill the ground from the edge of the square, then look for a ring of it round the artwork.
          const seen=new Set(),todo=[];
          for(let i=-n;i<=n;i++)for(const [u,v] of [[i,-n],[i,n],[-n,i],[n,i]])if(free(u,v)&&!seen.has(key(u,v))){seen.add(key(u,v));todo.push([u,v])}
          while(todo.length){const [i,j]=todo.pop();for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(Math.abs(u)<=n&&Math.abs(v)<=n&&!seen.has(key(u,v))&&free(u,v)){seen.add(key(u,v));todo.push([u,v])}}
          const L=Math.min(...own.map(w=>w.l)),R=Math.max(...own.map(w=>w.r)),N=Math.min(...own.map(w=>w.n)),S=Math.max(...own.map(w=>w.s));let round=0;
          for(let k=0;k<32;k++){const t=k*Math.PI/16;let ok=false;
            for(let d=0;d<12&&!ok;d+=step){const x=a.x+Math.sin(t)*d,z=a.z+Math.cos(t)*d;
              if(x>L-1.6&&x<R+1.6&&z>N-1.6&&z<S+1.6&&seen.has(key(Math.round((x-a.x)/step),Math.round((z-a.z)/step))))ok=true}
            round+=ok}
          return [hit,round]}""", a)
        assert got[0], (a['name'], 'can be walked into')
        assert got[1] == 32, (a['name'], 'open on', got[1], 'of 32 sides')
    # Nobody climbs on the Slavery Memorial.
    assert page.evaluate("()=>sim.artworks.find(a=>a.id==='slavery').walls.every(w=>w.h>sim.standCap)")
    assert not errors, errors
    page.close()
    print('Bruno walks right round every artwork, and into none')


def wave(b):
    """From every side of a bear, a step away from its pedestal, F finds it."""
    page, errors = test_page(b)
    for i in range(4):
        name = page.evaluate("i=>sim.bears[i].name", i)
        for k in range(8):
            got = page.evaluate("""([i,k])=>{const b=sim.bears[i],t=k*Math.PI/4;let d=1;
              while(sim.isBlocked(b.x+Math.sin(t)*d,b.z+Math.cos(t)*d,.55)&&d<12)d+=.1;
              sim.teleport(b.x+Math.sin(t)*d,b.z+Math.cos(t)*d,0);sim.updateLocation();return [d,sim.state.near?.name]}""", [i, k])
            if got[0] < page.evaluate("i=>sim.bears[i].radius", i):
                assert got[1] == name, (name, k, got)
        page.evaluate("i=>{const b=sim.bears[i];sim.state.near=b;sim.interact()}", i)
        assert page.evaluate("i=>sim.prefs.bears.includes('bear'+i)", i), name
        page.evaluate("sim.closePanel()")
    assert not errors, errors
    page.close()
    print('All four bears are found from every side')


if __name__ == '__main__':
    with sync_playwright() as p:
        for test in (sizes, standing, reach, wave):
            b = browser(p)
            test(b)
            b.close()
