"""Names of buildings: Brown's own list, the words people search for, and a clear way to the doors they lead to."""
from sim import browser, sync_playwright, test_page

# What a student types, and what should come first.
SEARCHES = {
    # Student centers, under the names people use for them.
    'bcsc': 'Brown Center for Students of Color', 'partridge hall': 'Brown Center for Students of Color', 'third world center': 'Brown Center for Students of Color', 'lgbtq': 'Stonewall House', 'sarah doyle': 'Sarah Doyle Center',
    'global brown': 'Global Brown Center', 'gbc': 'Global Brown Center', 'ufli': 'U-FLi Center', 'first gen': 'U-FLi Center', 'hillel': 'Hillel House',
    'mail': 'Mail Services', 'mailroom': 'Mail Services', 'mail room': 'Mail Services', 'mail services': 'Mail Services', 'packages': 'Mail Services', 'mail building': 'Mail Services',
    'page-robinson': 'Page-Robinson Hall', 'j walter wilson': 'Page-Robinson Hall', '69 brown': 'Page-Robinson Hall', 'east side post': 'East Side Post Office', 'usps': 'East Side Post Office',
    'barus house': 'Barus Building', 'barus hall': 'Barus Building', 'barus building': 'Barus Building', 'theoretical physics': 'Barus Building', '340 brook': 'Barus Building',
    'engn': 'Engineering Research Center', 'erc': 'Engineering Research Center', 'engineering': 'Engineering Research Center', 'hunter lab': 'Institute at Brown for Environment and Society', 'ibes': 'Institute at Brown for Environment and Society', '85 waterman': 'Institute at Brown for Environment and Society', 'lassonde': 'Lassonde Innovation and Design Hub', 'prince engineering': 'Lassonde Innovation and Design Hub', 'plantations': 'Plantations House', 'ccv': 'Center for Computation and Visualization', '180 george': 'Center for Computation and Visualization',
    'daily herald': 'WBRU', 'literary arts': 'Literary Arts', '68 1/2 brown': 'Literary Arts', 'lgbtq': 'Stonewall House', 'stonewall': 'Stonewall House',
    'hebrew house': '111 Brown Street', 'french house': 'Machado House', 'hillel': 'Hillel House', 'swearer': 'Swearer Center', 'applied math': 'Applied Mathematics', 'applied mathematics': 'Applied Mathematics', '182 george': 'Applied Mathematics', '170 hope': 'Applied Math Building',
    'smitty b': 'Smith-Buonanno Hall', 'sternlicht': 'Sternlicht Commons', 'health services': 'Sternlicht Commons', 'wilson hall': 'Friedman Hall', 'political theory': 'Center for Philosophy, Politics, and Economics', '25 george': 'Center for Philosophy, Politics, and Economics',
    'art history': 'List Art Building', 'department of history': 'Peter Green House', 'visual art': 'List Art Building', 'philosophy department': 'Corliss–Brackett House', 'language studies': 'Center for Language Studies', 'english department': 'English Department', 'watson institute': 'Watson School', 'math department': 'Kassar House', 'gould': 'Gould Laboratory', 'soccer': 'Stevenson-Pincince Field', 'mochamp': 'MoChamp', 'champlin sculpture': 'Champlin Sculpture',
    'classics': 'Macfarlane House', 'catholic': 'Brown-RISD Catholic Center', 'italian': 'German and Italian Studies', 'latin american': 'Latin American and Caribbean Studies', 'archaeology': 'Rhode Island Hall',
    'grant recital hall': 'Grant Recital Hall', 'grant recital': 'Grant Recital Hall', 'recital hall': 'Grant Recital Hall', 'grant fulton': 'Grant Recital Hall', '105 benevolent': 'Grant Recital Hall', 'fulton': 'Grant Recital Hall', 'fulton hall': 'Fulton Rehearsal Hall', 'rehearsal hall': 'Fulton Rehearsal Hall',
    'music department': 'Department of Music', 'department of music': 'Department of Music', 'morrison gerard': 'Morrison-Gerard Studios', 'orwig': 'Orwig Music Hall', 'orwig music building': 'Orwig Music Hall', 'steinert': 'Steinert Center'}

# Partridge Hall: Bruno walks from the pavement through each gate and up the steps to the door.
STEPS = """()=>[[21.2,-112.6,14,-112.6],[.45,-100.2,.45,-105.6],[7,-128.1,7,-125.1]].map(([x,z,X,Z])=>{
    const yaw=Math.atan2(x-X,z-Z),p=sim.player;sim.teleport(x,z,yaw,0);Object.assign(p,{x,z,y:0,vx:0,vz:0,ground:true});sim.keys.add('KeyW');
    for(let i=0;i<240&&Math.hypot(p.x-X,p.z-Z)>.7;i++){sim.state.yaw=yaw;sim.step(1/60)}
    sim.keys.delete('KeyW');return [Math.hypot(p.x-X,p.z-Z),p.y+sim.elevation(p.x,p.z)].map(v=>+v.toFixed(2))})"""
# Nothing stands between a reader on the pavement and the boards of the student centers or the banner over the door:
# no wall, fence, trunk, crown or shrub.
BOARDS = """()=>{
    const out=[],read=(name,x,z,a,y,wide,far)=>{
        const nx=Math.sin(a),nz=Math.cos(a);
        for(const side of [-1.5,0,1.5])for(const u of [-wide,0,wide]){
            const A=[x+nx*far+nz*side,z+nz*far-nx*side],B=[x+nz*u+nx*.15,z-nx*u+nz*.15],eye=sim.elevation(...A)+1.9;
            for(let k=0;k<=1;k+=.02){
                const X=A[0]+(B[0]-A[0])*k,Z=A[1]+(B[1]-A[1])*k,Y=eye+(y-eye)*k,up=Y-sim.elevation(X,Z);
                const wall=k>.05&&sim.wallsAt(X,Z).find(w=>sim.touching(w,X,Z,0)&&Y>w.base&&Y<w.base+w.h),tree=sim.forest.find(t=>Math.hypot(t.x-X,t.z-Z)<(up>3?t.size*4.5:.5)),
                    shrub=up<1.3&&sim.beds.list.some(([p,q])=>Math.hypot(p-X,q-Z)<.6);
                if(wall||tree||shrub){out.push([name,side,u,+k.toFixed(2),wall?wall.name||'wall':tree?'tree':'shrub']);break}
            }
        }
    };
    for(const [x,z,a,title,,up=0] of sim.streetBoards)read(title,x,z,a,sim.elevation(x,z)+.8+up,.95,3.6);
    read('banner',17,-112.6,Math.PI/2,7.05,1.2,6);
    return out}"""

def run(page,errors):
    js=page.evaluate
    # Every building on Brown's list is on the map in the color of the campus, with its address and a place in the search.
    r=js("""()=>{const finds=sim.allFinds(),marks=new Set(sim.locations.map(p=>p.id)),halls=new Map(sim.atlas.halls.map(h=>[h.name,h])),shops=new Set(sim.campusData.shops.map(s=>s[0])),out=[];
        for(const [name,[address,,,kind='']] of Object.entries(sim.directory)){
            if(kind.includes('s')){if(!shops.has(name))out.push([name,'no shop']);continue}
            const h=halls.get(name);if(!h){out.push([name,'not on the map']);continue}
            // RISD's buildings keep the color of the city, and some have no address of their own.
            if(kind==='d'){if(h.brown)out.push([name,'not Brown’s']);if(!/^(\\d.* (Street|Place|Walk)|Market Square)?$/.test(address))out.push([name,address]);continue}
            if(!kind.includes('x')&&!h.brown)out.push([name,'not a Brown building']);
            if(!/^\\d.* (Street|Avenue|Alley)$/.test(address))out.push([name,address]);
        }
        return {count:Object.keys(sim.directory).length,out,found:finds.length,twice:finds.length-new Set(finds.map(f=>f.key)).size}}""")
    assert r['count']>200 and not r['out'] and not r['twice'],r
    # The houses beside the campus with a look of their own stand where the map has them.
    lost=js("""()=>{const at=new Set([...sim.hallPlans.values()].filter(h=>!h.name).map(h=>h.wall));
        return sim.houseLines.filter(([x,z])=>![...at].some(w=>sim.touching(w,x,z,0))).map(l=>l.slice(0,2))}""")
    assert not lost,lost
    # Typing finds the right building first.
    page.keyboard.press('m');page.wait_for_selector('#search');wrong=[]
    for term,want in SEARCHES.items():
        page.fill('#search',term);first=js("(b=>(b?.querySelector('b')??b)?.textContent.trim()??'')(document.querySelector('#places button'))")
        if first!=want:wrong.append((term,first,want))
    assert not wrong,wrong
    page.fill('#search','mailroom');page.click('#places button')
    text=page.inner_text('#destination');assert 'Mail Services' in text and '69 Brown Street' in text,text
    js('sim.closePanel()')
    # A walk from the Main Green ends at the door of each: no wall, tree, fence or water in the way, and no long gap at the end.
    far=js("""names=>{const out=[],from={x:4.6,z:0};
        for(const n of names){const h=sim.hallPlans.get(n),s=h?.porch||h?.spot;if(!s){out.push([n,'no door']);continue}
            const door={x:s.x+s.nx*4.5,z:s.z+s.nz*4.5};let goal=null;
            for(const d of [4.5,5.5,6.5,3.6,8,11]) /* The last is the foot of the CIT's steps. */ for(const u of [0,1.2,-1.2]){const x=s.x+s.nx*d+s.ux*u,z=s.z+s.nz*d+s.uz*u;if(!goal&&!sim.isBlocked(x,z,.6))goal={x,z}}
            if(!goal){out.push([n,'blocked']);continue}
            const way=sim.findWay(from,goal,.78),end=way.at(-1);let bad=0,long=0;
            for(let i=1;i<way.length;i++){const a=way[i-1],b=way[i],l=Math.hypot(b.x-a.x,b.z-a.z);long+=l;for(let k=0;k<l;k+=.6)if(sim.isBlocked(a.x+(b.x-a.x)*k/l,a.z+(b.z-a.z)*k/l,.4))bad++}
            if(Math.hypot(end.x-goal.x,end.z-goal.z)>1||bad||long>2500)out.push([n,bad,Math.round(long)])}
        return out}""",[n for n in js("Object.entries(sim.directory).filter(([n,d])=>sim.hallPlans.has(n)&&!/s/.test(d[3])&&!(h=>{const w=sim.world,s=h.porch||h.spot,x=s.x+s.nx*9,z=s.z+s.nz*9;return x<w.minX||x>w.maxX||z<w.minZ||z>w.maxZ})(sim.hallPlans.get(n))).map(([n])=>n)")
        # A sculpture stands before Miller Hall.
        if n!='Miller Hall'])
    print('Ways to doors',far)
    assert not far,far
    steps=js(STEPS)
    print('Steps of Partridge Hall',steps)
    assert all(d<=.7 and abs(y-4.25)<.05 for d,y in steps),steps
    hidden=js(BOARDS)
    print('Boards hidden by something',hidden)
    assert not hidden,hidden
    assert not errors,errors
    print('Names',r['count'],'in the directory,',r['found'],'finds,',len(SEARCHES),'searches')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b))
        finally:b.close()
