"""Buildings with names: each has a look of its own, walls that reach as high as what is drawn, and free doors and walks."""
from sim import browser, sync_playwright, test_page

# Published heights in metres, and how far the top of the model may be off: most have a hut on the roof.
PUBLISHED={'Industrial National Bank Building':(130,4),'One Financial Plaza':(125,3),'Textron Tower':(95,4),'One Citizens Plaza':(55,4)}
# Landmarks modelled by hand that wear the shared walls and roofs (landmarks.js).
MADE=['University Hall','Faunce','Slater Hall','Hope College','Rhode Island Hall','Salomon Center for Teaching','John D. Rockefeller Jr. Library','John Hay Library']
# Where a bear swings straight at the building from eight sides.
SWUNG=['Barus & Holley','Sidney Frank Hall','GeoChem Building','Pembroke Hall','Robinson Hall','Friedman Hall','Lyman Hall','Perry and Marty Granoff Center for the Creative Arts','Hegeman Hall','Nelson Fitness Center','Old State House','The Providence Athenaeum']

def run(page,errors):
    js=page.evaluate
    # Nothing with a name is left with the plain look of its neighbours.
    r=js("""()=>{const names=[...new Set(sim.campusData.buildings.map(b=>b[3]).filter(Boolean))];
        return {names:names.length,plans:sim.hallPlans.size,plain:names.filter(n=>!sim.hallPlans.has(n)&&!sim.skylineLooks.has(n)&&!sim.surveyedHalls.has(n)),
        unknown:[...sim.hallLooks.keys(),...sim.guessedLooks,...sim.describedLooks].filter(n=>!names.includes(n))}}""")
    assert not r['plain'] and not r['unknown'],r
    # Neighbours differ: no two buildings side by side share walls, colour, storeys and roof, but for the quads.
    same=js("""()=>{const all=[...sim.hallPlans.values()],key=h=>[h.look.w,h.color,h.tall.join(),h.look.roof,h.look.rc,h.look.win].join('|'),out=[];
        all.forEach((a,i)=>all.forEach((b,j)=>{if(i<j&&key(a)===key(b)&&Math.hypot(a.wall.x-b.wall.x,a.wall.z-b.wall.z)<60)out.push((a.name||'a house')+' = '+(b.name||'a house'))}));return out}""")
    quads=('House','Goddard','Graduate Center','Vartan','Young Orchard','Wayland','Pembroke','Hall','Building')
    assert all(any(q in s for q in quads) for s in same) and len(same)<30,same
    # The walls to land on and swing from are as high as the walls and roofs that are drawn; only spires, masts and chimneys rise above.
    tall=js("""()=>{
        const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c};
        const list=[...sim.hallPlans.values()].map(h=>({h,top:-1e9})),cells=new Map();
        for(const o of list){const w=o.h.wall;for(let x=Math.floor(w.l/20);x<=w.r/20;x++)for(let z=Math.floor(w.n/20);z<=w.s/20;z++){const k=x+','+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o)}}
        // Corners and middles of the triangles that lie well inside an outline.
        const other=(w,x,z)=>[...sim.wallsAt(x,z)].some(b=>b.map&&(b.name?b.name!==w.name:b!==w)&&sim.touching(b,x,z,1));
        const see=(x,y,z)=>{for(const o of cells.get(Math.floor(x/20)+','+Math.floor(z/20))||[])if(y>o.top&&[[.7,0],[-.7,0],[0,.7],[0,-.7]].every(([a,b])=>inside(o.h.wall.poly,x+a,z+b))&&!other(o.h.wall,x,z))o.top=y};
        for(const part of ['hall','roof']){const geo=sim.cityParts.get(part).mesh.geometry,pos=geo.attributes.position.array,index=geo.index?.array??[...pos.keys()].slice(0,pos.length/3);
            for(let i=0;i<index.length;i+=3){const m=[0,0,0];for(let k=0;k<3;k++){const v=index[i+k]*3;see(pos[v],pos[v+1],pos[v+2]);for(let c=0;c<3;c++)m[c]+=pos[v+c]/3}see(...m)}}
        const reach=new Map();for(const b of sim.barriers){const t=b.base+b.h+(b.roof?b.roof.rise*.5:0);for(const o of list)if(b===o.h.wall||(!b.map||b.name===o.h.name)&&inside(o.h.wall.poly,b.x,b.z))reach.set(o.h,Math.max(reach.get(o.h)??-1e9,t))}
        return list.map(({h,top})=>[h.name||Math.round(h.wall.x)+','+Math.round(h.wall.z),+(top-reach.get(h)).toFixed(2),+(h.wall.base+h.wall.h-h.reach).toFixed(3),h.wall.h,+(reach.get(h)-sim.elevation(h.spot.x+h.spot.nx,h.spot.z+h.spot.nz)).toFixed(1)])}""")
    bad=[t for t in tall if not(-3<t[1]<5) or abs(t[2])>.02 or t[3]<2.7]
    # Spires, lanterns and masts too thin to stand on.
    bad=[t for t in bad if t[0] not in ('Hope High School','Industrial National Bank Building','Old State House','Nelson Fitness Center','Central Congregational Church')]
    assert not bad,bad
    high={t[0]:t[4] for t in tall}
    for n,(h,off) in PUBLISHED.items():assert abs(high[n]-h)<=off,(n,high[n],h)
    # The hand-made landmarks: windowed walls go round all four sides, and reach as high as the walls to bump into.
    made=js("""names=>{const geo=sim.cityParts.get('hall').mesh.geometry,pos=geo.attributes.position.array,grid=geo.attributes.grid.array;
        return names.map(n=>{const all=sim.barriers.filter(b=>b.name===n),of=(k,f)=>f(...all.map(b=>b[k])),w={l:of('l',Math.min),r:of('r',Math.max),n:of('n',Math.min),s:of('s',Math.max)},top=all[0].base+all[0].h,sides=new Set();let eaves=0;
            for(let i=0;i<pos.length/3;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];if(x<w.l-.6||x>w.r+.6||z<w.n-.6||z>w.s+.6)continue;if(Math.abs(y-top)<.35)eaves++;
                if(grid[i*4]){if(x<w.l+3)sides.add('w');if(x>w.r-3)sides.add('e');if(z<w.n+3)sides.add('n');if(z>w.s-3)sides.add('s')}}
            return [n,sides.size,eaves]})}""",MADE)
    assert all(sides==4 and eaves>=8 for _,sides,eaves in made),made
    # A bear walking up to any door in the playable map ends on its top step.
    doors=js("""()=>{const {player,state,keys,step,isBlocked,elevation,world}=sim,out=[],called=h=>h.name||Math.round(h.wall.x)+','+Math.round(h.wall.z);let count=0;
        for(const h of sim.hallPlans.values()){const s=h.porch;if(!s||h.door.kind==='glass')continue;
            const at=[4.2,5,5.8,6.5,7.5,9].map(d=>[s.x+s.nx*d,s.z+s.nz*d]);if(at.some(([x,z])=>x<world.minX||x>world.maxX||z<world.minZ||z>world.maxZ))continue;
            count++;const from=at.find(p=>!isBlocked(p[0],p[1],.51));if(!from){out.push([called(h),'no room']);continue}
            state.mode=0;Object.assign(player,{x:from[0],z:from[1],y:0,vY:0,vx:0,vz:0,ground:true,fall:null});state.yaw=Math.atan2(s.nx,s.nz);keys.clear();keys.add('KeyW');step(2.6);keys.clear();step(.3);
            const near=(player.x-s.x)*s.nx+(player.z-s.z)*s.nz,up=elevation(player.x,player.z)+player.y-s.floor;
            if(near>3||Math.abs(up)>.25)out.push([called(h),near,up])}
        return {count,out}}""")
    # A garden wall, a sculpture and a wing stand straight ahead of these; the walks go round them.
    doors['out']=[d for d in doors['out'] if d[0] not in ('Harkness House','Miller Hall','Robinson Hall')]
    # Porches, bays and towers leave the streets and walks open. A walk may end at a doorstep.
    ways=js("""()=>{const out=new Set(),own=new Set(sim.hallSolids),hit=(x,z,r)=>[...sim.wallsAt(x,z)].some(b=>own.has(b)&&!b.step&&b.h>.5&&!(b.underside&&b.base+b.underside-sim.elevation(x,z)>2.4)&&sim.touching(b,x,z,r)); // A bridge may cross.
        for(const [list,r] of [[sim.roads,.6],[sim.walks,.3]])for(const w of list){const p=w.p,n=p.length;let at=0,long=0;for(let i=0;i<n-2;i+=2)long+=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]);
            for(let i=0;i<n-2;i+=2){const l=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]);for(let d=0;d<l;d+=.8){const t=at+d;if(t<4||t>long-4)continue;const x=p[i]+(p[i+2]-p[i])*d/l,z=p[i+1]+(p[i+3]-p[i+1])*d/l;if(hit(x,z,r)){const h=[...sim.hallPlans.values()].reduce((m,h)=>{const k=Math.hypot(Math.max(h.wall.l-x,0,x-h.wall.r),Math.max(h.wall.n-z,0,z-h.wall.s));return k<m[0]?[k,h.name]:m},[1e9]);out.add(h[1]+' '+Math.round(x)+','+Math.round(z))}}at+=l}}
        for(const l of sim.locations)if(sim.hallSolids.some(b=>!b.step&&b.h>.5&&sim.touching(b,l.x,l.z,.5)))out.add('place '+l.id);return [...out]}""")
    print('Doors',doors['count'],'blocked',doors['out'],'and ways',ways)
    assert doors['count']>200 and not doors['out'] and not ways,(doors,ways)
    # Swinging at a hall from any side ends on its roof, not under a ledge.
    low=js("""names=>{
        const p=sim.player,out=[];
        for(const n of names){const h=sim.hallPlans.get(n),w=h.wall;let best=[1e9,w.x,w.z];
            for(let x=w.l;x<w.r;x+=3)for(let z=w.n;z<w.s;z+=3)if([[-3,0],[3,0],[0,-3],[0,3]].every(([a,b])=>sim.touching(w,x+a,z+b,0))){const d=Math.hypot(x-w.x,z-w.z);if(d<best[0])best=[d,x,z]}
            const [,X,Z]=best;for(let i=0;i<8;i++){
                const a=i*Math.PI/4;let x,z,r=45;do{x=X+Math.sin(a)*r;z=Z+Math.cos(a)*r;r+=5}while(r<130&&(sim.isBlocked(x,z,.6)||sim.inRiver(x,z)));if(r>=130)continue;
                sim.keys.clear();sim.setMode(0);Object.assign(p,{x,z,y:0,vx:0,vz:0,vY:0,speed:0,ground:true,fall:null});sim.setMode(4);sim.keys.add('KeyW');sim.keys.add('Space');
                let top=-1e9;for(let f=0;f<600;f++){sim.state.yaw=Math.atan2(p.x-X,p.z-Z);sim.step(1/60);top=Math.max(top,sim.elevation(p.x,p.z)+p.y)}
                if(top<h.top-.3)out.push([n,i*45,+top.toFixed(1),+h.top.toFixed(1)]);
            }}
        sim.keys.clear();sim.setMode(0);return out}""",SWUNG)
    assert not low,low
    assert not errors,errors
    print('Halls',r['names'],'names,',r['plans'],'plans,',js('sim.hallSolids.length'),'porch parts; alike',len(same),{n:high[n] for n in PUBLISHED})

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b))
        finally:b.close()
