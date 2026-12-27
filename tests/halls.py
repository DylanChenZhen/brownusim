"""Buildings with names: each has a look of its own, walls that reach as high as what is drawn, and free doors and walks."""
from sim import browser, sync_playwright, test_page

# Published heights in metres, and how far the top of the model may be off: most have a hut on the roof.
PUBLISHED={'Industrial National Bank Building':(130,4),'One Financial Plaza':(125,3),'Textron Tower':(95,4),'One Citizens Plaza':(55,4)}
# Landmarks modelled by hand that wear the shared walls and roofs (landmarks.js).
MADE=['University Hall','Faunce','Slater Hall','Hope College','Rhode Island Hall','Salomon Center for Teaching','John D. Rockefeller Jr. Library','John Hay Library']
# Where a bear swings straight at the building from eight sides.
# Outside stairs on the north side of the campus (northSide.js): from the walk at x, z straight up to the door.
# To Robinson Hall it goes up the end of the terrace first, to Carr House along the wall behind a parapet, to Edward Dexter House round the end of its fence: a pair of numbers more for each turn on the way.
CLIMBED=[['Robinson Hall',-91,-102.7,-84.3,-102.7,-84.3,-109],['Peter Green House',31,-208.5,36,-208.5],['Peter Green House',41.22,-191.5,41.22,-197],['Machado House',-72.85,-460,-72.85,-453.6],
    ['Norwood House',89.74,-103.4,89.74,-108.4],['Sharpe House',29.8,-230.5,33.8,-230.5],['Sharpe House',29.8,-227.8,33.8,-227.8],['Swearer Center',471.6,-332.5,470.96,-338],
    ['Caswell Hall',200.6,17.56,206.3,17.56],['Caswell Hall',203.4,35.33,206.3,35.33],['Littlefield Hall',85.6,69.15,89.2,69.15],['Wellness Center & Residence Hall',328,-336.4,324.7,-336.4],
    ['Lindemann Performing Arts Center',128.85,-212.4,128.85,-226.2],['Edward Dexter House',-30.4,-99.5,-30.4,-101.7,-22.95,-101.7,-22.95,-106],
    ['Carr House',-347.75,-141.95,-352.07,-141.13,-352.6,-141]]
SWUNG=['Barus & Holley','Sidney Frank Hall','GeoChem Building','Pembroke Hall','Robinson Hall','Friedman Hall','Lyman Hall','Perry and Marty Granoff Center for the Creative Arts','Hegeman Hall','Nelson Fitness Center','Old State House','The Providence Athenaeum']
# Where the doors of westSide.js are, and its flights: from where, towards where, and how far under the floor each ends.
WEST_DOORS=[('Annmary Brown Memorial',41.8,215.4),('Andrews House',38.7,249.4),('Macfarlane House',-249.3,-20.9),('Nicholson House',-22.2,109.5),('Horace Mann House',-97.6,101.8),('Maddock Alumni Center',13.6,125.5),
  ('Faculty Club',-69.6,152),("President's House",21.9,386.8),('182 George',400.3,75),('180 George',363.4,73.4),('Mencoff Hall',-56,-111.8),('Nightingale–Brown House',-34.5,422.8)]
WEST_FLIGHTS=[('Annmary Brown Memorial',42.2,206.5,41,213.5,0),('Andrews House',52.4,239,52.3,243,0),('Macfarlane House',-243.7,-14.4,-243.6,-20,.3),('Horace Mann House',-97.7,97.6,-97.7,101,0),('Horace Mann House',-95.4,97.6,-95.4,101,0),
  ('182 George',400.4,84.5,400.3,76.5,0),('180 George',361,81,361,75,0),('Mencoff Hall',-56,-103,-56,-110,0)]

def run(page,errors):
    js=page.evaluate
    # Nothing with a name is left with the plain look of its neighbours. One parks on the roof of the Power Street garage: powerGarage().
    r=js("""()=>{const names=[...new Set(sim.campusData.buildings.map(b=>b[3]).filter(Boolean))];
        return {names:names.length,plans:sim.hallPlans.size,plain:names.filter(n=>!sim.hallPlans.has(n)&&!sim.skylineLooks.has(n)&&!sim.surveyedHalls.has(n)&&n!=='Power Street Parking Structure'),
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
        for(const part of ['hall','roof','trim']){const geo=sim.cityParts.get(part).mesh.geometry,pos=geo.attributes.position.array,index=geo.index?.array??[...pos.keys()].slice(0,pos.length/3);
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
        for(const h of sim.hallPlans.values()){const s=h.porch;if(!s||!h.door||h.door.kind==='glass')continue; // Without a door of the usual kinds: see CLIMBED.
            const at=[4.2,5,5.8,6.5,7.5,9].map(d=>[s.x+s.nx*d,s.z+s.nz*d]);if(at.some(([x,z])=>x<world.minX||x>world.maxX||z<world.minZ||z>world.maxZ))continue;
            count++;const from=at.find(p=>!isBlocked(p[0],p[1],.51));if(!from){out.push([called(h),'no room']);continue}
            state.mode=0;Object.assign(player,{x:from[0],z:from[1],y:0,vY:0,vx:0,vz:0,ground:true,fall:null});state.yaw=Math.atan2(s.nx,s.nz);keys.clear();keys.add('KeyW');step(2.6);keys.clear();step(.3);
            const near=(player.x-s.x)*s.nx+(player.z-s.z)*s.nz,up=elevation(player.x,player.z)+player.y-s.floor;
            if(near>3||Math.abs(up)>.25)out.push([called(h),near,up])}
        return {count,out}}""")
    # A garden wall, a sculpture, a wing, a fence and a terrace stand straight ahead of these; the walks go round them.
    doors['out']=[d for d in doors['out'] if d[0] not in ('Harkness House','Miller Hall','Edward Dexter House','Robinson Hall')]
    # Bruno climbs each of these stairs on foot, without a jump.
    climbed=js("""list=>list.map(([n,x,z,...way])=>{
        let [X,Z]=way;const p=sim.player,yaw=Math.atan2(x-X,z-Z),h=sim.hallPlans.get(n),floor=h?h.floor:sim.barriers.find(b=>b.name===n).base+3.6;sim.teleport(x,z,yaw,0);sim.keys.clear();Object.assign(p,{x,z,y:0,vx:0,vz:0,vY:0,ground:true,fall:null});sim.keys.add('KeyW');
        for(let k=0;k<way.length;k+=2){[X,Z]=way.slice(k);for(let i=0;i<420&&Math.hypot(p.x-X,p.z-Z)>.5;i++){sim.state.yaw=Math.atan2(p.x-X,p.z-Z);sim.step(1/60)}}
        sim.keys.clear();return [n,+Math.hypot(p.x-X,p.z-Z).toFixed(2),+(p.y+sim.elevation(p.x,p.z)-floor).toFixed(2)]})""",CLIMBED)
    print('Climbed',climbed)
    assert all(gap<=.9 and abs(up)<.2 for _,gap,up in climbed),climbed
    # Porches, bays and towers leave the streets and walks open. A walk may end at a doorstep.
    ways=js("""()=>{const out=new Set(),own=new Set(sim.hallSolids),hit=(x,z,r)=>[...sim.wallsAt(x,z)].some(b=>own.has(b)&&!b.step&&b.h>.5&&!(b.underside&&b.base+b.underside-sim.elevation(x,z)>2.4)&&sim.touching(b,x,z,r)); // A bridge may cross.
        for(const [list,r] of [[sim.roads,.6],[sim.walks,.3]])for(const w of list){const p=w.p,n=p.length;let at=0,long=0;for(let i=0;i<n-2;i+=2)long+=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]);
            for(let i=0;i<n-2;i+=2){const l=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]);for(let d=0;d<l;d+=.8){const t=at+d;if(t<4||t>long-4)continue;const x=p[i]+(p[i+2]-p[i])*d/l,z=p[i+1]+(p[i+3]-p[i+1])*d/l;if(hit(x,z,r)){const h=[...sim.hallPlans.values()].reduce((m,h)=>{const k=Math.hypot(Math.max(h.wall.l-x,0,x-h.wall.r),Math.max(h.wall.n-z,0,z-h.wall.s));return k<m[0]?[k,h.name]:m},[1e9]);out.add(h[1]+' '+Math.round(x)+','+Math.round(z))}}at+=l}}
        for(const l of sim.locations)if(sim.hallSolids.some(b=>!b.step&&b.h>.5&&sim.touching(b,l.x,l.z,.5)))out.add('place '+l.id);return [...out]}""")
    print('Doors',doors['count'],'blocked',doors['out'],'and ways',ways)
    assert doors['count']>200 and not doors['out'] and not ways,(doors,ways)
    # On the south side: along the terrace of the Graduate Center, past its skylights, into the shade, in under Danoff and Chen Halls (behind the walls along its ramp), up the steps
    # at both ends of the porch of Dyer House, and across the forecourt of Gould Laboratory.
    south=js("""()=>{const {player,state,keys,step,elevation}=sim,out=[];
        for(const [name,x,z,X,Z,y,above] of [['terrace',206,325.9,191.6,325.9,-10.17,0],['bridge north',209.2,322,209.2,308.6,-10.17,0],['bridge south',209.2,337,209.2,349.6,-10.17,0],['Danoff',349.9,294.8,353.6,296,null,1],['Chen',332.3,288.6,329.6,300.4,null,1],['Dyer west',519,365.6,529.5,365.4,-10.3,0],['Dyer east',540.4,364.9,530.5,365.4,-10.3,0],['Gould',239,128.4,247,130.5,null,0]]){
            keys.clear();sim.setMode(0);Object.assign(player,{x,z,y:above||y===null||name.startsWith('Dyer')?0:y-elevation(x,z)+.05,vx:0,vz:0,vY:0,ground:true,fall:null});
            for(let i=0;i<360&&Math.hypot(X-player.x,Z-player.z)>.5;i++){state.yaw=Math.atan2(player.x-X,player.z-Z);keys.add('KeyW');step(1/60)}
            keys.clear();step(.2);const far=Math.hypot(X-player.x,Z-player.z),up=elevation(player.x,player.z)+player.y;
            if(far>1.1||y!==null&&Math.abs(up-y)>.2||y===null&&player.y>.4)out.push([name,+far.toFixed(2),+up.toFixed(2),+player.y.toFixed(2)])}
        return out}""")
    assert not south,south
    # The houses in westSide.js have their doors where the real ones are, and every flight there leads up to its landing.
    west=js("""([doors,flights])=>{const {player,state,keys,step,elevation}=sim,out=[];
        for(const [n,x,z] of doors){const p=sim.hallPlans.get(n).porch;if(Math.hypot(p.x-x,p.z-z)>1)out.push([n,p.x,p.z])}
        for(const [n,x,z,X,Z,under] of flights){const h=sim.hallPlans.get(n);keys.clear();state.mode=0;Object.assign(player,{x,z,y:0,vY:0,vx:0,vz:0,ground:true,fall:null});state.yaw=Math.atan2(x-X,z-Z);
            let best=1e9;keys.add('KeyW');for(let i=0;i<200;i++){step(1/60);best=Math.min(best,Math.abs(elevation(player.x,player.z)+player.y-(h.floor-under)))}keys.clear();if(best>.12)out.push([n,X,Z,+best.toFixed(2)])}
        return out}""",[WEST_DOORS,WEST_FLIGHTS])
    assert not west,west
    # Swinging at a hall from any side ends on its roof, not under a ledge. He sets out under the open sky.
    low=js("""names=>{
        const p=sim.player,out=[];
        for(const n of names){const h=sim.hallPlans.get(n),w=h.wall;let best=[1e9,w.x,w.z];
            for(let x=w.l;x<w.r;x+=3)for(let z=w.n;z<w.s;z+=3)if([[-3,0],[3,0],[0,-3],[0,3]].every(([a,b])=>sim.touching(w,x+a,z+b,0))){const d=Math.hypot(x-w.x,z-w.z);if(d<best[0])best=[d,x,z]}
            const [,X,Z]=best;for(let i=0;i<8;i++){
                const a=i*Math.PI/4;let x,z,r=45;do{x=X+Math.sin(a)*r;z=Z+Math.cos(a)*r;r+=5}while(r<130&&(sim.isBlocked(x,z,.6)||sim.inRiver(x,z)||sim.ceilingOver(x,z)<1e9));if(r>=130)continue;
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
