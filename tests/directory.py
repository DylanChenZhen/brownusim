"""Names of buildings: Brown's own list, the words people search for, and a clear way to the doors they lead to."""
from sim import browser, sync_playwright, test_page

# What a student types, and what should come first.
SEARCHES = {
    'mail': 'Mail Services', 'mailroom': 'Mail Services', 'mail room': 'Mail Services', 'mail services': 'Mail Services', 'packages': 'Mail Services', 'mail building': 'Mail Services',
    'page-robinson': 'Page-Robinson Hall', 'j walter wilson': 'Page-Robinson Hall', '69 brown': 'Page-Robinson Hall', 'east side post': 'East Side Post Office', 'usps': 'East Side Post Office',
    'barus house': 'Barus Building', 'barus hall': 'Barus Building', 'barus building': 'Barus Building', 'theoretical physics': 'Barus Building', '340 brook': 'Barus Building',
    'hunter lab': '85 Waterman Street', 'lassonde': 'Lassonde Innovation and Design Hub', 'prince engineering': 'Lassonde Innovation and Design Hub', 'plantations': 'Plantations House', 'ccv': '180 George Street',
    'daily herald': '195 Angell Street', 'literary arts': '68½ Brown Street', '68 1/2 brown': '68½ Brown Street', 'lgbtq': 'Stonewall House', 'stonewall': 'Stonewall House',
    'hebrew house': '111 Brown Street', 'french house': 'Machado House', 'hillel': 'Hillel House', 'swearer': 'Swearer Center', 'applied math': 'Applied Math Building', '170 hope': 'Applied Math Building',
    'smitty b': 'Smith Buonanno Hall', 'sternlicht': 'Sternlicht Commons', 'health services': 'Sternlicht Commons', 'wilson hall': 'Friedman Hall', 'political theory': '8 Fones Alley'}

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
            for(const d of [4.5,5.5,6.5,3.6,8])for(const u of [0,1.2,-1.2]){const x=s.x+s.nx*d+s.ux*u,z=s.z+s.nz*d+s.uz*u;if(!goal&&!sim.isBlocked(x,z,.6))goal={x,z}}
            if(!goal){out.push([n,'blocked']);continue}
            const way=sim.findWay(from,goal,.78),end=way.at(-1);let bad=0,long=0;
            for(let i=1;i<way.length;i++){const a=way[i-1],b=way[i],l=Math.hypot(b.x-a.x,b.z-a.z);long+=l;for(let k=0;k<l;k+=.6)if(sim.isBlocked(a.x+(b.x-a.x)*k/l,a.z+(b.z-a.z)*k/l,.4))bad++}
            if(Math.hypot(end.x-goal.x,end.z-goal.z)>1||bad||long>2500)out.push([n,bad,Math.round(long)])}
        return out}""",[n for n in js("Object.entries(sim.directory).filter(([n,d])=>sim.hallPlans.has(n)&&!/s/.test(d[3])&&!(h=>{const w=sim.world,s=h.porch||h.spot,x=s.x+s.nx*9,z=s.z+s.nz*9;return x<w.minX||x>w.maxX||z<w.minZ||z>w.maxZ})(sim.hallPlans.get(n))).map(([n])=>n)")
        # A sculpture stands before Miller Hall.
        if n!='Miller Hall'])
    print('Ways to doors',far)
    assert not far,far
    assert not errors,errors
    print('Names',r['count'],'in the directory,',r['found'],'finds,',len(SEARCHES),'searches')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b))
        finally:b.close()
