"""The iron fence round the front campus: no gaps, open gates that every way of travel fits through, and routes that use them."""
from sim import test_page, sync_playwright, browser

# Every way in: name, x, z and the direction out of campus. Then half the width that a wide traveler may use.
ways="""
  const {isBlocked,findWay,player,state,elevation}=sim;
  const ways=[['Class of 1872 Gate',-105.2,-67.25,-1,0],['Robinson Gate',-89.55,-84,0,-1],['Class of 1887 Gate',-26,-79.9,0,-1],['Brown Street',30,88.3,0,1],['Goddard Gate',-32.1,87.55,0,1],
    ['Rhode Island Hall steps',-77.2,86.1,0,1],['Library',85.4,86.1,0,1],['Van Wickle north',-101.9,-11.6,-1,0],['Van Wickle south',-101.9,4,-1,0],['Soldiers Arch',223.8,.2,1,0]];
  const radii=[.51,.62,1.09];
"""

# With every way in shut, nobody gets from Prospect Street onto the Greens on foot. `open` leaves one of them out.
gaps="""()=>{"""+ways+"""
  const c=.4,L=-125,R=112,N=-100,S=105,W=Math.round((R-L)/c)+1,H=Math.round((S-N)/c)+1,shut=[...ways.map(w=>[w[1],w[2],w[0][0]==='C'&&w[1]<-100?3.7:2.15]),[-101.9,-3.8,4.6],[27.6,-80,3.2]];
  const inside=[['Quiet Green',-85,0],['Main Green',0,20],['by the library',30,80],['Rhode Island Hall',-60,60],['Hope College',-45,-44]],free=new Uint8Array(W*H);
  // East of the Main Green the halls and quads go on without a fence, so the search stops there.
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=L+i*c,z=N+j*c;free[j*W+i]=!(x>84&&z<80&&z>-79)&&!isBlocked(x,z,.51,0,sim.standCap)}
  const flood=open=>{
    const seen=new Uint8Array(W*H),q=[Math.round((0-N)/c)*W+Math.round((-115-L)/c)];seen[q[0]]=1;
    const go=k=>{if(k<0||k>=W*H||seen[k]||!free[k])return;const x=L+k%W*c,z=N+Math.floor(k/W)*c;if(shut.some(([X,Z,r],i)=>i!==open&&Math.abs(x-X)<r&&Math.abs(z-Z)<r))return;seen[k]=1;q.push(k)};
    while(q.length){const k=q.pop();if(k%W<W-1)go(k+1);if(k%W)go(k-1);go(k+W);go(k-W)}
    const at=(x,z)=>!!seen[Math.round((z-N)/c)*W+Math.round((x-L)/c)];
    return {street:at(0,95)&&at(-60,-92),inside:inside.filter(([,x,z])=>at(x,z)).map(p=>p[0])};
  };
  const all=flood(-1),each=ways.slice(0,9).map((w,i)=>[w[0],flood(i).inside.length]);
  return {street:all.street,inside:all.inside,closed:each.filter(e=>!e[1])};
}"""

# Walk, ride and drive through each gate, inwards and outwards, up to a meter off the middle on foot.
through="""()=>{"""+ways+"""
  const failures=[];let count=0;
  for(const [name,x,z,ox,oz] of ways)for(const [m,r] of radii.entries())for(const side of m?[0]:[-.8,0,.8])for(const way of [1,-1]){
    const at=d=>[x+ox*d-oz*side,z+oz*d+ox*side];let hit=null;
    for(let d=-3;d<=3&&!hit;d+=.1){const [X,Z]=at(d);if(isBlocked(X,Z,r))hit=+d.toFixed(1)}
    count++;if(hit!==null){failures.push([name,m,side,hit]);continue}
    const [X,Z]=at(-3.2*way),[U,V]=at(3.2*way);
    sim.teleport(X,Z,Math.atan2(X-U,Z-V),m);Object.assign(player,{x:X,z:Z,y:0,vx:0,vz:0,ground:true});state.yaw=Math.atan2(X-U,Z-V);
    sim.keys.add('KeyW');for(let i=0;i<70&&(player.x-X)*(U-X)+(player.z-Z)*(V-Z)<5*6.4;i++)sim.step(.1);sim.keys.clear();
    if((player.x-X)*(U-X)+(player.z-Z)*(V-Z)<5*6.4)failures.push([name,m,side,'stopped',+player.x.toFixed(1),+player.z.toFixed(1)]);
    player.vx=player.vz=0;sim.step(.4);
  }
  sim.setMode(0);return {count,failures};
}"""

# The way from each street, and from Lincoln Field, to both Greens and back goes through a gate, not around the block.
# A cart keeps to the longer ways that are on the map as streets and walks.
routes="""()=>{"""+ways+"""
  const streets=[['Prospect Street north',-110,-45],['Prospect Street south',-111,50],['Waterman Street west',-70,-90],['Waterman Street east',-10,-90],['George Street west',-55,93],['George Street middle',0,93.5],['George Street east',60,93],['Brown Street',30,112],['College Street',-130,-3],['Thayer Street',233,10]];
  const greens=[['Quiet Green',-85,0],['Main Green',0,20]],out=[];
  for(const [a,x,z] of streets)for(const [b,X,Z] of greens)for(const [m,pad] of [.78,.87,1.28].entries())for(const back of [0,1]){
    const from=back?{x:X,z:Z}:{x,z},to=back?{x,z}:{x:X,z:Z},route=findWay(from,to,pad),end=route.at(-1),l=sim.wayLength(route),d=Math.hypot(x-X,z-Z);let hit=0;
    for(let i=1;i<route.length;i++){const p=route[i-1],q=route[i],n=Math.ceil(Math.hypot(p.x-q.x,p.z-q.z)/.3);for(let j=0;j<=n;j++)if(isBlocked(p.x+(q.x-p.x)*j/n,p.z+(q.z-p.z)*j/n,radii[m]))hit++}
    if(hit||Math.hypot(end.x-to.x,end.z-to.z)>1.5||l>d*2+(m===2?120:70))out.push([a,b,m,back,hit,Math.round(l),Math.round(d)]);
  }
  return out;
}"""

# Walls stop a jump from the ground, and a glider at its lowest passes above the fence.
height="""()=>{
  const {railWalls,elevation,player,state,keys,isBlocked}=sim,low=[],high=[];
  for(const w of railWalls)if(w.name==='fence'){
    const p=w.poly;for(let i=0;i<p.length;i+=2){const h=w.base+w.h-elevation(p[i],p[i+1]);if(h<1.8)low.push(+h.toFixed(2));if(h>2.6)high.push(+h.toFixed(2))}
  }
  // Run at the fence and jump, over and over.
  const over=[];
  for(const [x,z,X,Z] of [[-110,28,-100,28],[-100,40,-110,40],[-10,94,-10,82],[-8,82,-8,94],[-70,-90,-70,-78]]){
    sim.teleport(x,z,0,0);Object.assign(player,{x,z,y:0,vx:0,vz:0,ground:true});state.yaw=Math.atan2(x-X,z-Z);
    keys.add('KeyW');for(let i=0;i<30;i++){if(i%4===0)keys.add('Space');sim.step(.1);keys.delete('Space')}keys.clear();sim.step(1);
    if((player.x-x)*(X-x)+(player.z-z)*(Z-z)>Math.hypot(X-x,Z-z)*6.5)over.push([x,z,player.x,player.z]);
  }
  return {bays:railWalls.filter(w=>w.name==='fence').length,low,high,over};
}"""

# The center leaves reach the ground's level, meet when shut and swing both ways.
center="""()=>{
  const {gateWings,gateOpen,elevation,gateNames,allFinds,campusData}=sim,out={};
  const tips=a=>{gateOpen(a);return gateWings.map(({wing,s})=>{const r=wing.rotation.y,x=-s*3.96;return [wing.position.x+x*Math.cos(r),wing.position.z-x*Math.sin(r)].map(v=>+v.toFixed(2))})};
  out.shut=tips(0);out.out=tips(1);out.in=tips(-1);gateOpen(0);
  out.foot=gateWings.map(({wing})=>+(wing.position.y-elevation(-101.9,-3.8)).toFixed(2));
  out.finds=gateNames.filter(g=>!allFinds().some(f=>f.name===g[0]&&f.fact)).map(g=>g[0]);
  return out;
}"""

# Brick, not lawn, lies before the Van Wickle Gates: from wing to wing, and from the iron to the kerb.
forecourt="""()=>{
  const p=sim.cityParts.get('court').mesh.geometry.attributes.position.array,bare=[];
  const on=(x,z)=>{for(let i=0;i<p.length;i+=9){
    const side=(a,b)=>(p[i+b]-p[i+a])*(z-p[i+a+2])-(p[i+b+2]-p[i+a+2])*(x-p[i+a]),s=[side(0,3),side(3,6),side(6,0)];
    if(s.every(v=>v>=-1e-3)||s.every(v=>v<=1e-3))return true}return false};
  for(let x=-110;x<=-102;x+=.5)for(let z=-15.5;z<=8;z+=.5)if(!on(x,z))bare.push([x,z]);
  return bare;
}"""

def run(page,errors):
    js=page.evaluate
    r=js(forecourt);print('Bare ground before the gates',r)
    assert not r,r
    r=js(gaps);print('Fence closed',r)
    assert r['street'] and not r['inside'],'a gap in the fence'
    assert not r['closed'],'a gate that leads nowhere'
    r=js(through);print('Gates passed',r['count'],'times',r['failures'])
    assert not r['failures'],r
    r=js(routes);print('Routes to the Greens',r)
    assert not r,r
    r=js(height);print('Fence height',r)
    assert r['bays']>60 and not r['low'] and not r['high'] and not r['over'],r
    r=js(center);print('Center gates',r)
    (ax,az),(bx,bz)=r['shut'];assert abs(az-bz)<.2 and abs(ax-bx)<.05,r
    assert all(x<-105 for x,_ in r['out']) != all(x<-105 for x,_ in r['in']) and all(0<y<.4 for y in r['foot']) and not r['finds'],r
    assert not errors,errors
    print('Fences passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b))
        finally:b.close()
