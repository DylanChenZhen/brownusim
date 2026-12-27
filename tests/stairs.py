"""Outdoor stairs: the shape of every stair of the map and of the terraces, and Bruno going up and down a good part of
them, and up the steps to the doors of Brown's halls. Run: python3 tests/stairs.py"""
from sim import browser, sync_playwright, test_page

# Every stair: level with the ground at both ends, with treads a person can use, and nowhere below the ground.
SHAPES="""()=>{
  const {stairs,stairRamp,elevation}=sim,bad=[];let steps=0,ramps=0;
  for(const s of stairs){
    const say=(what,v)=>bad.push([what,+v.toFixed(3),...s.line.slice(0,2).map(Math.round)]),l=s.long,first=s.parts[0],last=s.parts.at(-1);
    if(s.v1-s.v0<1.35)say('narrow',s.v1-s.v0);
    let e=0,y=first.y;
    for(const p of s.parts){
      if(Math.abs(p.a-e)>.01||Math.abs(p.y-y)>.01)say('gap',p.a-e+p.y-y);
      if(p.ramp){ramps++;if(p.rise/p.run>.23)say('steep',p.rise/p.run)}
      else if(p.n){steps+=p.n;if(p.rise>.179)say('riser',p.rise);if(p.run<.24||p.run>.42)say('tread',p.run);if(p.n>20)say('long flight',p.n)}
      e=p.b;y+=(p.n||0)*(p.rise||0);
    }
    if(Math.abs(e-l)>.02)say('end',e-l);
    // Where people go, against the ground right before the foot and behind the head.
    let k=0;const at=d=>{let q=d;for(const [x,z,X,Z,len,from] of s.legs)if(q<=len||from+len>=l-.01){const m=(s.v0+s.v1)/2;return [x+X*q-Z*m,z+Z*q+X*m]}else q-=len};
    const foot=elevation(...at(-.35)),head=elevation(...at(l+.35));
    if(Math.abs(foot-stairRamp(s,0))>.3)say('foot',foot-stairRamp(s,0));
    if(Math.abs(head-stairRamp(s,l))>.3)say('head',head-stairRamp(s,l));
    for(let d=.02;d<l;d+=.1){const h=elevation(...at(d)),r=stairRamp(s,d);if(h<r-.02)say('under',h-r);if(h>r+.3){k++}}
    if(k>4)say('buried',k);
  }
  return {bad,stairs:stairs.length,steps,ramps};
}"""

# A stair of the map has three steps or more, one or two are a part of the walk, and it doesn't stand in a roadway or a drive.
# The Simmons Quadrangle and the Engineering Research Center are left as they are drawn.
RAISED="""()=>{
  const {stairs,terraces,wayGap,stairsApart}=sim,out=[],on=(x,z,l,r,n,s)=>x>l&&x<r&&z>n&&z<s;
  for(const s of stairs){
    const p=s.line,[x,z,X,Z]=[p[0],p[1],p.at(-2),p.at(-1)],n=s.parts.reduce((k,q)=>k+(q.n||0),0);
    if(s.parts[0].ramp||stairsApart.some(b=>on(x,z,...b))||terraces.some(t=>on(X,Z,t.l-1,t.r+1,t.n-1,t.s+1)))continue;
    const road=k=>k==='v'||typeof k==='object',in_=(wayGap(X*.85+x*.15,Z*.85+z*.15,road)<0?1:0)+(wayGap(x*.85+X*.15,z*.85+Z*.15,road)<0?1:0);
    if(n<3||in_)out.push([Math.round(x),Math.round(z),n,in_]);
  }
  return out;
}"""

# Up a stair along its middle, and down again.
CLIMB="""([from,every])=>{
  const {stairs,elevation,player:p,state,keys,step,teleport,isBlocked,world}=sim,bad=[];let n=0;
  for(let i=from;i<stairs.length;i+=every){
    const s=stairs[i];if(s.l<world.minX+9||s.r>world.maxX-9||s.n<world.minZ+9||s.s>world.maxZ-9)continue; // Beyond where Bruno goes.
    const m=(s.v0+s.v1)/2,l=s.long,at=(d)=>{let q=d;for(const [x,z,X,Z,len,f] of s.legs)if(q<=len||f+len>=l-.01)return [x+X*q-Z*m,z+Z*q+X*m,X,Z];else q-=len};
    for(const up of [1,0]){
      // A stair may end right at the wall of its hall.
      const end=(e,by)=>{for(let k=0;k<4&&isBlocked(...at(e).slice(0,2),.51,.38);k++)e+=by;return e},low=end(0,.2),high=end(l,-.2),A=up?low:high,B=up?high:low,[x,z]=at(A);teleport(x,z,0,0);Object.assign(p,{x,z,y:0,vx:0,vz:0,ground:true});
      if(isBlocked(x,z,.51,.38)){bad.push(['shut',Math.round(x),Math.round(z)]);continue}
      keys.add('KeyW');let near=99,most=0;
      for(let k=0,d=A;k<40+l*14&&near>.55;k++){
        const [tx,tz]=at(Math.max(0,Math.min(l,(up?1:-1)*.9+d)));state.yaw=Math.atan2(p.x-tx,p.z-tz);step(1/30);
        // How far along he is: the nearest point of the way.
        let best=99;for(let e=Math.max(0,d-1);e<=Math.min(l,d+1.5);e+=.1){const [a,b]=at(e),g=Math.hypot(a-p.x,b-p.z);if(g<best){best=g;d=e}}
        most=Math.max(most,p.y);const [ex,ez]=at(B);near=Math.hypot(ex-p.x,ez-p.z);
      }
      keys.clear();n++;if(near>.55||most>.6)bad.push([up?'up':'down',Math.round(x),Math.round(z),+near.toFixed(2),+most.toFixed(2)]);
    }
  }
  return {n,bad};
}"""

# From the ground before a doorway of a named hall up its steps to the threshold.
DOORS="""every=>{
  const {porches,hallPlans,touching,elevation,player:p,state,keys,step,teleport,isBlocked}=sim,bad=[],low=[];let n=0,i=0;
  for(const {spot:s,o} of porches){
    if(o.flat||o.kind==='glass'||s.x<-110||s.x>620||s.z<-340||s.z>460||s.floor-s.y<.2||i++%every)continue;
    const at=v=>[s.x+s.nx*v,s.z+s.nz*v],top=(x,z,lim)=>{let t=elevation(x,z);for(const b of sim.wallsAt(x,z))if(b.step&&touching(b,x,z,.02)){const q=(b.base??elevation(b.x,b.z))+b.h;if(q<=lim)t=Math.max(t,q)}return t};
    // The tallest riser on the way in.
    const [tx,tz]=at(2),far=sim.terraces.some(t=>tx>t.l&&tx<t.r&&tz>t.n&&tz<t.s)?3:7;
    let foot=null,cur=top(...at(far),99),tall=0;for(let v=far;v>.6;v-=.04){const t=top(...at(v),99);if(t>cur+.05){foot??=v;tall=Math.max(tall,t-cur)}cur=t}
    if(foot===null)continue;if(tall>.265)low.push([+tall.toFixed(2),Math.round(s.x),Math.round(s.z)]);
    let v=foot+1.1;if(isBlocked(...at(v),.51,.38))v=foot+.6;if(isBlocked(...at(v),.51,.38))continue;
    const [x,z]=at(v);teleport(x,z,0,0);Object.assign(p,{x,z,y:0,vx:0,vz:0,ground:true});state.yaw=Math.atan2(s.nx,s.nz);keys.add('KeyW');
    for(let k=0;k<20+v*9;k++){step(1/30);state.yaw=Math.atan2(s.nx,s.nz)}keys.clear();n++;
    if(Math.abs(elevation(p.x,p.z)+p.y-s.floor)>.14)bad.push([+(elevation(p.x,p.z)+p.y-s.floor).toFixed(2),Math.round(s.x),Math.round(s.z)]);
  }
  return {n,bad,low};
}"""

# Each terrace is level, higher than the ground around it, and its steps lead onto it.
TERRACES="""()=>sim.terraces.map(t=>{
  const y=(x,z)=>sim.elevation(x,z),X=(t.l+t.r)/2,Z=(t.n+t.s)/2,own=sim.stairs.filter(s=>s.l<t.r+.3&&s.r>t.l-.3&&s.n<t.s+.3&&s.s>t.n-.3);
  const ends=own.map(s=>Math.abs(sim.stairRamp(s,s.long)-t.y));
  return {at:[Math.round(X),Math.round(Z)],flat:Math.abs(y(X,Z)-t.y),ways:own.length,off:Math.max(...ends)};
})"""

# The Engineering Research Center: on foot from Brook Street up to the plaza and under the labs to the doors of the Commons,
# and then up the steps to its back doors. For each point on the way, how far off he ends and how high. The building is
# closed: walking at its doors and its glass, from the plaza, the court and both sides of the west wing, gets nobody inside.
ENGN="""()=>{
  const {elevation,player:p,state,keys,step,teleport,ceilingOver}=sim,out=[];
  const walk=(from,points)=>{
    teleport(...from,0,0);Object.assign(p,{x:from[0],z:from[1],y:0,vx:0,vz:0,ground:true});
    for(const [x,z] of points){
      keys.add('KeyW');let near=99;
      for(let k=0;k<900&&near>.4;k++){state.yaw=Math.atan2(p.x-x,p.z-z);step(1/30);near=Math.hypot(p.x-x,p.z-z)}
      keys.clear();out.push([+near.toFixed(2),+(elevation(p.x,p.z)+p.y).toFixed(2),+(ceilingOver(p.x,p.z)-elevation(p.x,p.z)).toFixed(1)]);
    }
  };
  walk([346.5,21.2],[[374.2,18.2],[378.3,17.2],[391,16.6],[389.6,13],[389.3,-7.5],[391.9,-7.3]]);
  walk([415.3,39.5],[[415.3,36.6],[415.2,31.5]]);
  const way=out.splice(0),within=[];
  for(const [from,to] of [[[391.9,-7.3],[398,-7.6]],[[391.8,-5.4],[398,-5.6]],[[392.2,3],[398,3]],[[392.6,12],[398,12]],[[372,20.5],[372,28]],[[361.4,19.4],[362,28]],[[361.9,44],[362.2,33]],[[355,30],[366,30]]]){
    walk(from,[to]);const wall=sim.barriers.find(b=>b.name==='Engineering Research Center'&&b.poly),q=wall.poly;let odd=false;
    for(let i=0,j=q.length-2;i<q.length;j=i,i+=2)if(q[i+1]>p.z!==q[j+1]>p.z&&p.x<(q[j]-q[i])*(p.z-q[i+1])/(q[j+1]-q[i+1])+q[i])odd=!odd;
    // Only the plaza and the court lie under the labs.
    const u=(p.x-391.4)*.99926-(p.z-18.3)*.0386,v=(p.x-391.4)*.0386+(p.z-18.3)*.99926;
    if(out.pop()[0]<1||odd&&!(u>-.5&&u<3.2&&v<.2)&&!(u<-16&&u>-27.3&&v<3.9))within.push([from,to,+p.x.toFixed(1),+p.z.toFixed(1)]);
  }
  return {way,within};
}"""

def run(page,errors):
    js=page.evaluate
    r=js(SHAPES);print('Stairs',{k:v for k,v in r.items() if k!='bad'},'wrong',r['bad'][:12])
    assert r['stairs']>55 and r['steps']>300 and not r['bad'],r
    r=js(RAISED);print('Stairs too low or in a roadway',r);assert not r,r
    r=js(TERRACES);print('Terraces',len(r))
    assert len(r)>=13 and all(t['flat']<.001 and t['ways']>=1 and t['off']<.02 for t in r),r
    r=js(CLIMB,[0,1]);print('Climbed up and down',r['n'],'not',r['bad'])
    assert r['n']>110 and not r['bad'],r['bad']
    r=js(DOORS,1);print('Steps to doors',r['n'],'not climbed',r['bad'],'high risers',r['low'])
    assert r['n']>60 and not r['bad'] and not r['low'],r
    r=js(ENGN);print('Engineering Research Center',r)
    assert not r['within'],r
    r=r['way'];assert all(near<.41 for near,_,_ in r),r
    court,foot,head,_,_,doors,_,back=[y for _,y,_ in r]
    assert head-foot>2.4 and head-court>2.6 and abs(doors-head)<.6 and abs(back+6)<.05,r
    assert all(c>2.4 for _,_,c in r if c is not None),r
    assert not errors,errors
    print('Stairs passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b,csp=True))
        finally:b.close()
