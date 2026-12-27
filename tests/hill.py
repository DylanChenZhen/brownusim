"""The real ground: feet, wheels, camera and routes on the slopes of College Hill, clear streets, the river's edge,
and the walls of the map's buildings."""
from sim import browser, sync_playwright, test_page

# Streets that must be open to the cart from end to end. A few alleys downtown run right along a building.
MAIN=['Thayer Street','Waterman Street','Angell Street','George Street','College Street','Prospect Street','Benefit Street','Hope Street','Brook Street','Brown Street','Charlesfield Street','Meeting Street','Cushing Street']

def streets(page,errors):
    r=page.evaluate("""main=>{
      const {roads,walks,world,isBlocked,forest,inRiver}=sim;
      const inside=(x,z)=>x>world.minX&&x<world.maxX&&z>world.minZ&&z<world.maxZ;
      const along=(p,f)=>{for(let i=0;i<p.length-2;i+=2){const l=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]);for(let d=0;d<l;d+=.6)f(p[i]+(p[i+2]-p[i])*d/l,p[i+1]+(p[i+3]-p[i+1])*d/l)}};
      // The flights before the doors end some walks; tests/stairs.py climbs them. Here he stands on their steps.
      const onSteps=(x,z)=>{let top=0;for(const b of sim.wallsAt(x,z))if(b.step&&b.h<sim.standCap&&sim.touching(b,x,z,.51))top=Math.max(top,(b.base??sim.elevation(b.x,b.z))+b.h-sim.elevation(x,z));return top};
      let n=0,bad=0,steps=0,shut=0;const wrong=[],seen=new Set();
      for(const r of roads){if(r.k==='v')continue;along(r.p,(x,z)=>{if(!inside(x,z))return;n++;seen.add(r.name);if(isBlocked(x,z,1.12)){bad++;if(main.includes(r.name))wrong.push([r.name,x|0,z|0])}})}
      for(const w of walks)along(w.p,(x,z)=>{if(!inside(x,z))return;steps++;shut+=isBlocked(x,z,.51,onSteps(x,z)+.38)});  // Bruno climbs a doorstep of .38 m.
      return {n,bad,wrong,steps,shut,names:main.filter(m=>!seen.has(m)),wet:forest.filter(t=>inRiver(t.x,t.z)).length,trees:forest.length}}""",MAIN)
    print('Streets and walks',r)
    assert not r['wrong'] and not r['names'] and not r['wet'],r
    assert r['n']>70000 and r['bad']<r['n']*.002 and r['steps']>150000 and r['shut']<r['steps']*.009 and r['trees']>3000,r
    assert not errors,errors

def slopes(page,errors):
    js=page.evaluate
    # Feet, wheels and shadows meet the drawn ground, also where triangles of the ground meet.
    r=js("""()=>{
      const {player:p,avatar,blob,elevation,teleport,keys,step,cityParts,roads}=sim;
      const land=cityParts.get('land').mesh.geometry,pos=land.attributes.position;let off=0;
      const [w,n,e,s]=sim.campusData.bounds;
      for(let i=0;i<pos.count;i+=7)if(pos.getX(i)>w&&pos.getX(i)<e&&pos.getZ(i)>n&&pos.getZ(i)<s){
        // Under the outdoor stairs and terraces, the lawn of Prospect Terrace on its wall and the roof of the garage on Power Street, the land lies below what people walk on.
        const x=pos.getX(i),z=pos.getZ(i),d=elevation(x,z)-pos.getY(i),under=sim.stairs.some(s=>x>s.l&&x<s.r&&z>s.n&&z<s.s&&sim.stairAlong(s,x,z)>=0)||sim.terraces.some(t=>x>t.l&&x<t.r&&z>t.n&&z<t.s)||[sim.prospectPark,sim.powerDeck].some(t=>x>t.l&&x<t.r&&z>t.n&&z<t.s);
        off=Math.max(off,under?-d:Math.abs(d));
      }
      let trials=0,drop=0,tilt=0;
      // College Street, from the gates down to the river, on foot, by bike and in the cart, and back up.
      for(let mode=0;mode<3;mode++)for(const dir of [-1,1]){
        teleport(dir<0?-135:-330,dir<0?-1:4.5,dir<0?Math.PI/2:-Math.PI/2,mode);keys.add('KeyW');const from=elevation(p.x,p.z);
        for(let i=0;i<60;i++){
          step(.085);sim.update();const base=elevation(p.x,p.z);
          if(!avatar.visible||p.ground&&Math.abs(avatar.position.y-base-p.y)>.09||Math.abs(blob.position.y-base)>.2)throw Error('Off the street '+[mode,p.x,p.z,base,avatar.position.y,blob.position.y]);
          if(mode){const axle=avatar.position.clone().set(0,0,1).applyQuaternion(avatar.quaternion);tilt=Math.max(tilt,Math.abs(axle.y))}
          trials++;
        }
        keys.clear();drop=Math.max(drop,Math.abs(elevation(p.x,p.z)-from));
      }
      return {off,trials,drop,tilt}}""")
    print('On the ground',r)
    assert r['off']<.002 and r['trials']==360 and r['drop']>1.5 and r['tilt']>.02,r
    r=js("""()=>{
      const {state:s,elevation,updateCamera,camera,teleport,roads}=sim;let closest=Infinity,views=0;
      for(const road of roads.filter(r=>'pst'.includes(r.k)).filter((r,i)=>i%9===0))for(const yaw of [0,1.6,3.1,-1.6]){
        const x=(road.p[0]+road.p[2])/2,z=(road.p[1]+road.p[3])/2;
        if(x<sim.world.minX||x>sim.world.maxX||z<sim.world.minZ||z>sim.world.maxZ)continue;
        teleport(x,z,yaw);s.zoom=1.83;s.pitch=.48;updateCamera();
        for(let j=0;j<=16;j++){const f=j/16,h=elevation(x,z)+1.22,c=camera.position;closest=Math.min(closest,h+(c.y-h)*f-elevation(x+(c.x-x)*f,z+(c.z-z)*f))}
        views++;
      }
      // A glider keeps its own height over a falling street.
      teleport(-150,2,Math.PI/2,3);s.liftTo=0;sim.player.y=28;const y0=28+elevation(sim.player.x,sim.player.z);sim.keys.add('KeyW');
      let sway=0;for(let i=0;i<40;i++){sim.step(.088);sim.update();sway=Math.max(sway,Math.abs(sim.avatar.position.y-y0))}
      sim.keys.clear();return {closest,views,sway,x:sim.player.x}}""")
    print('Camera and level flight',r)
    assert r['closest']>.2 and r['views']>40 and r['sway']<.6 and r['x']<-200,r
    assert not errors,errors

def river(page,errors):
    r=page.evaluate("""()=>{
      const {inRiver,isBlocked,elevation,riverLevel,decks,teleport,keys,step,player:p}=sim;let open=0,held=0,low=Infinity;
      for(let x=-700;x<-200;x+=4)for(let z=-1100;z<600;z+=4)if(inRiver(x,z)){open++;held+=isBlocked(x,z,.51);low=Math.min(low,elevation(x,z)-riverLevel)}
      // Every bridge can be crossed on foot along its middle.
      const crossed=decks.filter(d=>d.right-d.left>9&&Math.min(d.x,d.X)>sim.world.minX).map(d=>{const m=(d.left+d.right)/2;for(let a=0;a<=d.l;a+=.5)if(isBlocked(d.x+d.ux*a-d.uz*m,d.z+d.uz*a+d.ux*m,.51))return false;return true});
      // Walking at the river ends at the railing.
      teleport(-425,100,Math.PI/2);keys.add('KeyW');for(let i=0;i<120;i++)step(.05);keys.clear();
      return {open,held,low,crossed,wet:inRiver(p.x,p.z),x:p.x}}""")
    print('River',r)
    assert r['open']>800 and r['held']==r['open'] and r['low']>1.5 and all(r['crossed']) and len(r['crossed'])>=6 and not r['wet'],r
    assert not errors,errors

def walls(page,errors):
    r=page.evaluate("""()=>{
      const {barriers,wallsAt,wallsIn,touching,entersWall}=sim;const same=b=>w=>w===b||w.whole===b;let n=0,lost=0,missed=0,early=0,rays=0;
      let seed=7;const rnd=(a,b)=>{seed=seed*48271%2147483647;return a+(b-a)*seed/2147483647};
      for(let i=0;i<1500;i++){
        const b=barriers[Math.floor(rnd(0,barriers.length))],x=rnd(b.l-1,b.r+1),z=rnd(b.n-1,b.s+1),hit=touching(b,x,z,.51);
        // The grid finds each wall that a body can touch: itself, or its pieces around a passage.
        if(hit){n++;lost+=!wallsAt(x,z).filter(same(b)).some(w=>touching(w,x,z,.51))}
        // A line that is said to miss a wall never passes through it. One that enters it does so at its face, though
        // at a flat angle to a corner the answer may come a little early.
        const dx=rnd(-30,30),dz=rnd(-30,30),t=entersWall(b,x,z,dx,dz,.24);rays++;
        if(t===Infinity){for(let k=0;k<=60;k++)if(touching(b,x+dx*k/60,z+dz*k/60,.05)){missed++;break}}
        else if(t>.001&&!touching(b,x+dx*t,z+dz*t,.36))early++;
        else lost+=![...wallsIn(Math.min(x,x+dx)-1,Math.max(x,x+dx)+1,Math.min(z,z+dz)-1,Math.max(z,z+dz)+1)].some(same(b));
      }
      return {n,lost,rays,missed,early,polygons:barriers.filter(b=>b.poly).length}}""")
    print('Walls',r)
    assert r['n']>400 and not r['lost'] and not r['missed'] and r['early']<r['rays']*.01 and r['polygons']>2000,r
    assert not errors,errors

def leaves(page,errors):
    # Trunks and crowns between the camera and Bruno dissolve: his red jersey is in the picture, and the camera keeps its
    # distance. Trees with dark red leaves are left out, since those could pass for the jersey.
    r=page.evaluate("""()=>{
      const {forest,player,state,camera}=sim,gl=sim.renderer.getContext(),out={trunk:[0,0,[]],crown:[0,0,[]]};let seed=11;
      const rnd=()=>(seed=seed*16807%2147483647)/2147483647,px=new Uint8Array(4*21*21);
      const jersey=()=>{
        for(let i=0;i<2;i++){sim.updateCamera();sim.render()}
        const p=sim.avatar.position.clone().setY(sim.elevation(player.x,player.z)+player.y+.95).project(camera),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
        gl.readPixels((p.x+1)/2*w-10,(p.y+1)/2*h-10,21,21,gl.RGBA,gl.UNSIGNED_BYTE,px);
        let n=0;for(let i=0;i<px.length;i+=4)n+=px[i]>45&&px[i]>px[i+1]*3;
        return n/441;
      };
      state.season='Fall';
      for(const [what,mode,tries] of [['trunk',0,40],['crown',3,40]])for(let k=0,n=0;n<tries&&k<4000;k++){
        const t=forest[rnd()*forest.length|0],a=rnd()*6.283,d=what==='trunk'?2+rnd()*5:7+rnd()*2,x=t.x-Math.sin(a)*d,z=t.z-Math.cos(a)*d,s=t.size;
        if(t.color===3||s<.8||sim.isBlocked(x,z,1.2,0)||sim.inRiver(x,z)||forest.some(f=>f.color===3&&Math.hypot(f.x-x,f.z-z)<26))continue;
        sim.teleport(x,z,a,mode);state.pitch=-.075;
        if(mode===3){player.y=9*s-sim.elevation(x,z)+t.y;state.liftTo=player.y;if(sim.isBlocked(x,z,2,player.y))continue}
        sim.updateCamera();
        const far=Math.hypot(camera.position.x-x,camera.position.z-z);if(far<(mode?12:8)){if(![...sim.wallsIn(x-9,x+9,z-9,z+9)].some(w=>w.poly||w.w>1&&w.d>1))out[what][2].push(['near',x,z,far]);continue}
        n++;const red=jersey();out[what][0]++;if(red<.3)out[what][2].push([Math.round(x),Math.round(z),+a.toFixed(2),+red.toFixed(2)]);else out[what][1]++;
      }
      return out}""")
    print('Bruno seen through trees',r)
    assert all(n>=30 and seen>=n*.95 for n,seen,_ in r.values()),r
    assert not errors,errors

def run(page,errors):
    for test in (streets,slopes,river,walls,leaves):test(page,errors)
    page.evaluate("()=>{sim.teleport(4.6,0,Math.PI/2)}")

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b,csp=True))
        finally:b.close()
