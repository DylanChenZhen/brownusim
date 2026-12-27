"""Check collision-free ground routing and guidance throughout the playable map."""
from sim import test_page, sync_playwright, browser

# Trips start where Bruno lands at a place, and at spots all over the hill and downtown.
spots="""
  const {locations,findWay,isBlocked,teleport,player,inRiver,wayLength}=sim;
  const spots=[['Van Wickle Gates',-113,0],['Prospect Terrace',-250,-430],['Pembroke',150,-400],['Athletics',470,-480],['Hope Street',560,560],['Wickenden Street',250,570],
    ['North Main Street',-440,-700],['Kennedy Plaza',-700,60],['South Water Street',-330,250],['Olney Street',-60,-1060],['Doyle Avenue',330,-1280],['Smith Street',-600,-640]].map(([id,x,z])=>({id,x,z}));
  const starts=[...locations,...spots].map(p=>{teleport(p.x,p.z,0);return {id:p.id,x:player.x,z:player.z}});
"""

routes="""()=>{"""+spots+"""
  const failures=[],far=[],narrow={};
  let count=0,wet=0,metres=0,long=0;
  for(const [padding,radius] of [[.78,.51],[.87,.62],[1.28,1.09]]){
    for(const start of starts){
      if(isBlocked(start.x,start.z,radius))continue;
      for(const target of starts){
        if(start===target)continue;
        const route=findWay(start,target,padding),end=route.at(-1);
        count++;metres+=wayLength(route);
        const collision=route.slice(1).some((b,i)=>{
          const a=route[i],length=Math.hypot(a.x-b.x,a.z-b.z);
          for(let j=0;j<length;j+=.3){
            const x=a.x+(b.x-a.x)*j/length,z=a.z+(b.z-a.z)*j/length;
            if(inRiver(x,z))wet++;
            if(isBlocked(x,z,radius))return true;
          }
          return false;
        });
        // The way into a courtyard too narrow for the cart is shown for walking.
        if(collision&&padding>1&&JSON.stringify(route)===JSON.stringify(findWay(start,target,.78)))for(const id of [start.id,target.id])narrow[id]=(narrow[id]??0)+1;
        else if(collision)failures.push([start.id,target.id,padding]);
        // It goes the whole way, without wild detours.
        if(!isBlocked(target.x,target.z,padding)&&Math.hypot(end.x-target.x,end.z-target.z)>1)far.push([start.id,target.id,padding]);
        const straight=Math.hypot(start.x-target.x,start.z-target.z);
        if(straight>150&&wayLength(route)>straight*3)long++;
      }
    }
  }
  // Nearly every cart trip there and back ends on foot, or the place is not to blame.
  const courtyards=Object.keys(narrow).filter(id=>narrow[id]>starts.length);
  return {count,failures,far,wet,long,courtyards,elsewhere:Object.keys(narrow).filter(id=>narrow[id]>courtyards.length*2),km:Math.round(metres/1000)};
}"""

# Paths and sidewalks are worth a small detour: how much of the walking is on them rather than on a road or the grass?
sidewalks="""()=>{"""+spots+"""
  const near=(list,w)=>(x,z)=>list.some(r=>{for(let i=0;i<r.p.length-2;i+=2){const a=r.p[i],b=r.p[i+1],u=r.p[i+2]-a,v=r.p[i+3]-b,l=u*u+v*v||1,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/l));
    if(Math.hypot(a+u*t-x,b+v*t-z)<w(r))return true}return false});
  const box=p=>{let l=1/0,r=-1/0,n=1/0,s=-1/0;for(let i=0;i<p.length;i+=2){l=Math.min(l,p[i]);r=Math.max(r,p[i]);n=Math.min(n,p[i+1]);s=Math.max(s,p[i+1])}return [l,r,n,s]};
  let walk=0,road=0,all=0;
  for(const [a,b] of [[1,12],[13,30],[4,31],[33,34],[36,40],[20,35],[8,32]]){
    const route=findWay(starts[a%starts.length],starts[b%starts.length],.78);if(route.length<3)continue;
    const [l,r,n,s]=box(route.flatMap(p=>[p.x,p.z])),here=list=>list.filter(w=>{const q=box(w.p);return q[1]>l-9&&q[0]<r+9&&q[3]>n-9&&q[2]<s+9});
    const onWalk=near(here(sim.walks),()=>2.4),onRoad=near(here(sim.roads.filter(w=>'psmtru'.includes(w.k))),w=>w.w/2-.5);
    for(let i=1;i<route.length;i++){const p=route[i-1],q=route[i],d=Math.hypot(p.x-q.x,p.z-q.z);
      for(let j=0;j<d;j+=3){const x=p.x+(q.x-p.x)*j/d,z=p.z+(q.z-p.z)*j/d;all++;if(onWalk(x,z))walk++;else if(onRoad(x,z))road++}}
  }
  return {walk:walk/all,road:road/all};
}"""

# The middle of the Van Wickle Gates is closed on ordinary days: the way in from College Street is a side arch, on
# foot and by bike, without a detour.
gates="""()=>[.78,.87].map(pad=>{
  const {findWay,wayLength}=sim,route=findWay({x:-125,z:-4},{x:-85,z:0},pad);let z=null;
  for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],t=(-101.9-a.x)/(b.x-a.x);if(t>=0&&t<=1)z=a.z+(b.z-a.z)*t}
  return [z,wayLength(route)];
})"""

# The network is laid once; after that a route across the whole map takes a moment.
timing="""()=>{
  const t=performance.now();sim.buildNet();const build=performance.now()-t;
  const trips=[[-700,60,560,560],[560,560,-600,-640],[330,-1280,250,570],[-330,250,470,-480]],times=[];
  for(let k=0;k<4;k++)for(const [x,z,X,Z] of trips){const t=performance.now();sim.findWay({x,z},{x:X,z:Z},.78);if(k)times.push(performance.now()-t)}
  times.sort((a,b)=>a-b);return {build,route:times[times.length>>1]};
}"""

follow="""courtyards=>{"""+spots+"""
  const {state,updateRouteGuide}=sim,failures=[];let count=0;
  // Follow the changing guidance on foot, bike and cart, each start to a different set of targets. Repeat gate
  // crossings with three additional movement increments.
  for(const stride of [.45,.24,.79,.97])for(const [i,start] of starts.entries())
  for(const m of [0,1,2])for(const [j,target] of starts.entries()){
    if(start===target||(stride===.45?(i*7+j+m)%6:(start.x<-90)===(target.x<-90)||Math.abs(start.x)>200||Math.abs(start.z)>130||Math.abs(target.x)>200||Math.abs(target.z)>130))continue;
    const r=[.51,.62,1.09][m];
    if(isBlocked(start.x,start.z,r)||isBlocked(target.x,target.z,r)||m===2&&(courtyards.includes(start.id)||courtyards.includes(target.id)))continue;
    teleport(start.x,start.z,0,m);
    state.target={id:'spot',...target,radius:3};count++;
    const route=findWay(start,target,[.78,.87,1.28][m]),end=route.at(-1),most=wayLength(route)*1.3+60;
    let traveled=0;
    while(Math.hypot(end.x-player.x,end.z-player.z)>2&&traveled<most){
      const next=updateRouteGuide().next,a=Math.atan2(player.x-next.x,player.z-next.z);
      // A stride ends at a corner rather than beyond it.
      const pace=Math.min(stride,Math.max(.05,Math.hypot(player.x-next.x,player.z-next.z)));
      const x=player.x-pace*Math.sin(a),z=player.z-pace*Math.cos(a);
      if(isBlocked(x,z,r)){failures.push([stride,m,start.id,target.id,x,z]);break}
      player.x=x;player.z=z;traveled+=pace;
    }
    if(traveled>=most)failures.push(['loop',stride,m,start.id,target.id]);
  }
  state.target=null;
  return {count,failures};
}"""

# Walk up to every hall door, Faunce's and Sayles' steps and the porticoes: Bruno climbs onto the steps
# rather than sinking into them. Doors whose approach lies outside the playable map are skipped.
steps="""()=>{
  const {doors,player,state,keys,step,isBlocked,world,groundHeight,campusData}=sim,failures=[];
  const climb=(x,z,yaw,seconds)=>{
    Object.assign(player,{x,z,y:0,vY:0,vx:0,vz:0,ground:true});state.mode=0;
    state.yaw=yaw;keys.add('KeyW');step(seconds);keys.clear();step(.3);
  };
  let count=0;
  for(const d of doors){
    if(d.x<world.minX||d.x>world.maxX||d.z<world.minZ||d.z>world.maxZ)continue;
    const spot=dist=>({x:d.x+d.dx*dist,z:d.z+d.dz*dist});
    // A classical portico extends past the regular approach point. Start
    // beyond its bottom step, so the test includes the climb onto the porch.
    const start=[3.6,4.2,5,5.8,6.5,7.5].map(spot).find(p=>!isBlocked(p.x,p.z,.51));
    if(!start)continue;
    climb(start.x,start.z,Math.atan2(d.dx,d.dz),2.5);count++;
    const near=Math.hypot(player.x-d.x,player.z-d.z);
    // The top step in front of the door, .3 m up at a plain house and higher at the old halls.
    const top=groundHeight(d.x+d.dx*near,d.z+d.dz*near,.2,3);
    // Photographs show walks that climb to these two, Rhode Island Hall and Friedman Hall, without a step at the door.
    const level=[[-45,73],[44,40]].some(([x,z])=>Math.hypot(d.x-x,d.z-z)<1.5);
    if(near>1.6||(level?top>.25:top<.25)||player.y<top-.08)failures.push([Math.round(d.x),Math.round(d.z),+near.toFixed(2),+player.y.toFixed(2),+top.toFixed(2)]);
  }
  // Faunce's broad steps and Sayles' porch, straight up from the Main Green.
  const {models}=campusData,F=models["Stephen Robert '62 Campus Center"],S=models['Sayles Hall'];
  climb(-1.9,F[3]+8,0,3.5);
  const faunce=[player.z-F[3],player.y];
  climb(S[0]-9,(S[2]+S[3])/2,-Math.PI/2,3.5);
  const sayles=[player.x-S[0],player.y];
  return {count,failures,faunce,sayles};
}"""

# Teleports and travel never leave Bruno inside a barrier, even at a door or beside the steps.
landings="""()=>{
  const {doors,locations,bears,player,teleport,isBlocked}=sim,failures=[];
  for(const p of [...doors,...locations,...bears]){
    teleport(p.x,p.z,0);
    if(isBlocked(player.x,player.z,.51))failures.push([p.x,p.z]);
  }
  return failures;
}"""

def run(page,errors):
    js=page.evaluate
    result=js(routes)
    print('Checked',result['count'],'routes,',result['km'],'km')
    print('Collision failures',result['failures'][:20])
    assert not result['failures'] and not result['wet'],result['wet']
    assert not result['far'],result['far'][:20]
    print('Places a cart cannot drive into:',result['courtyards'])
    assert len(result['courtyards'])<=2 and set(result['elsewhere'])<=set(result['courtyards']),result
    assert result['long']<=result['count']*.01,result['long']
    share=js(sidewalks)
    print('On paths and sidewalks %.0f%%, on a road %.0f%%'%(share['walk']*100,share['road']*100))
    assert share['walk']>.8 and share['road']<.12,share
    for z,length in js(gates):
        assert z is not None and 5<abs(z+3.8)<11 and length<65,('the side arches',z,length)
    speed=js(timing)
    print('Network laid in %.0f ms, a route across the map takes %.1f ms'%(speed['build'],speed['route']))
    assert speed['build']<120 and speed['route']<10,speed
    guidance=js(follow,result['courtyards'])
    print('Followed',guidance['count'],'routes, guidance failures',guidance['failures'][:20])
    assert not guidance['failures']
    climbed=js(steps)
    print('Door steps checked',climbed['count'],'failures',climbed['failures'],'Faunce',climbed['faunce'],'Sayles',climbed['sayles'])
    assert climbed['count']>=20 and not climbed['failures'],climbed
    # Both end up on the top step, against the front of the hall.
    assert climbed['faunce'][0]<1.5 and climbed['faunce'][1]>1.2,climbed
    assert climbed['sayles'][0]>-1.5 and climbed['sayles'][1]>.6,climbed
    stuck=js(landings)
    assert not stuck,stuck
    js('sim.teleport(4.6,0,Math.PI/2)')
    assert not errors,errors
    print('Navigation passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b))
        finally:b.close()
