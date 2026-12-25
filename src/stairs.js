// Outdoor stairs: those of the map, and flights and terraces that the campus has and the map leaves out.
// A stair is a list of flights with level landings between them, laid over the slope: it starts where the ground does,
// every landing runs on until the slope has caught up with it, and it ends level with the ground at its head.
// Feet and wheels go up a ramp through the middle of the treads, which is a part of elevation(), so everybody who comes
// along, whether a bear, a cart or a passer-by, climbs it without a thought.
const stairs=[], stairSquares=new Map(), stairIron='#2b2f33';
const stairStone=['#c9bfae','#bdb3a2'], stairEdge='#e6dece', cheekTone='#b1a797';
// The height of the ramp of the stairs over a square of the ground, or `h` beside them.
function stairLevel(k,x,z,h){
  for(const t of terraces)if(x>t.l&&x<t.r&&z>t.n&&z<t.s&&!t.cuts.some(c=>x>c.l&&x<c.r&&z>c.n&&z<c.s))h=max(h,t.y);
  for(const s of stairSquares.get(k)??noWalls){
    if(x<s.l||x>s.r||z<s.n||z>s.s)continue;
    const e=stairAlong(s,x,z);if(e>=0)h=max(h,stairRamp(s,e));
  }
  return h;
}
// How far up a stair a point lies, or -1 beside it.
function stairAlong(s,x,z){
  let e=-1;
  for(const [a,b,X,Z,l,from,first,last] of s.legs){
    const t=(x-a)*X+(z-b)*Z,v=(z-b)*X-(x-a)*Z;
    if(t>=(first?0:-.3)&&t<=l+(last?0:.3)&&v>=s.v0&&v<=s.v1)e=max(e,from+clamp(t,0,l));
  }
  return e;
}
function stairRamp(s,e){
  for(const p of s.parts)if(e<=p.b||p===s.parts.at(-1))return p.n?p.y+p.rise*clamp((e-p.a)/p.run+(p.ramp?0:.5),0,p.n):p.y;
}
// The flights and landings of a stair `l` long: `ground(e)` is the height of the slope e metres up, over its whole width.
// On a gentle slope the flights are shorter, so that none of the landings gets long.
function stairParts(l,ground,y0,y1,most=clamp(round(5/(.16*l/(y1-y0)-.34)),2,6)){
  const n=max(1,Math.ceil((y1-y0)/.178)),rise=(y1-y0)/n,m=Math.ceil(n/most),run=min(.34,(l-1.1*(m-1))/n),parts=[];
  let e=0,y=y0,left=n;
  for(let j=0;j<m;j++){
    const k=round(left/(m-j)),far=l-left*run-1.1*(m-1-j);let a=j?min(e+1.1,far):0;
    while(a<far&&ground(a)<y+(j?-.02:.05))a+=.1;a=min(a,far);
    if(a>e)parts.push({a:e,b:a,y});
    e=a+k*run;parts.push({a,b:e,y,n:k,rise,run});y+=k*rise;left-=k;
  }
  if(l-e>.01)parts.push({a:e,b:l,y:y1});
  return parts;
}
// Lays a stair along a line of flat [x, z, …] points, from v0 to v1 across it (to the right of the way up is positive).
function raiseStair(line,v0,v1,{most,rails=true,colors=stairStone,cheek=cheekTone,ramp,kerbs=true}={}){
  const l=pathLength(line),raw=d=>{const [x,z]=alongLine(line,d);return elevation(x,z)};
  if(raw(0)>raw(l)){const p=[];for(let i=line.length-2;i>=0;i-=2)p.push(line[i],line[i+1]);line=p;[v0,v1]=[-v1,-v0]}
  const at=(e,v)=>{const [x,z,X,Z]=alongLine(line,clamp(e,0,l));return [x-Z*v,z+X*v]},G=(e,v)=>elevation(...at(e,v)),mid=(v0+v1)/2;
  const ground=e=>max(G(e,v0),G(e,mid),G(e,v1)),y0=G(0,mid),y1=G(l,mid),parts=ramp?[{a:0,b:l,y:y0,n:1,rise:y1-y0,run:l,ramp}]:stairParts(l,ground,y0,y1,most);
  const s={line,v0,v1,parts,long:l},set=surface(chunkAt(...at(l/2,mid)),'roof');
  // Everything is drawn over the bare slope before the stair becomes a part of it.
  const P=(e,v,y)=>{const [x,z]=at(e,v);return [x,y,z]},face=(q,color,k=1)=>{quadTint.set(color).multiplyScalar(k);roofFace(set,q,quadTint)};
  const low=(e,v)=>min(G(e,v),y1)-.3;
  for(const p of parts){
    if(ramp)face([P(0,v0,y0+.02),P(0,v1,y0+.02),P(l,v1,y1),P(l,v0,y1)],colors[0]);
    else if(p.n)for(let i=0;i<p.n;i++){
      // The riser, a pale nose and the tread; the topmost tread is the edge of the landing above.
      const a=p.a+i*p.run,b=a+p.run,y=p.y+i*p.rise,Y=y+p.rise,c=colors[i%2],o=.035;
      face([P(a,v0,i?y:min(y,low(a,v0))),P(a,v1,i?y:min(y,low(a,v1))),P(a,v1,Y-.05),P(a,v0,Y-.05)],c,.74);
      face([P(a-o,v0,Y-.05),P(a-o,v1,Y-.05),P(a-o,v1,Y),P(a-o,v0,Y)],stairEdge,.94);
      face([P(a-o,v0,Y),P(a-o,v1,Y),P(a+.05,v1,Y),P(a+.05,v0,Y)],stairEdge);
      face([P(a+.05,v0,Y),P(a+.05,v1,Y),P(b,v1,Y),P(b,v0,Y)],c);
    }else if(p.y>y0+.01||parts.length<2)for(let i=0,n=max(1,Math.ceil((p.b-p.a)/2.4));i<n;i++){
      const a=lerp(p.a,p.b,i/n),b=lerp(p.a,p.b,(i+1)/n);face([P(a,v0,p.y),P(a,v1,p.y),P(b,v1,p.y),P(b,v0,p.y)],colors[0],i%2?.97:1);
    }
  }
  const n=parts.reduce((k,p)=>k+(p.n||0),0),kerb=kerbs&&n>2;
  for(const side of [-1,1]){
    const v=side<0?v0:v1,w=v+side*.24,cut=[];
    for(const p of parts){const m=max(1,Math.ceil((p.b-p.a)/2));for(let i=0;i<m;i++)cut.push([lerp(p.a,p.b,i/m),lerp(p.a,p.b,(i+1)/m),p])}
    const Y=(p,e)=>p.y+(p.n?(e-p.a)/p.run*p.rise:0),lid=(p,e)=>Y(p,e)+(kerb?.17:0);
    if(!kerb){
      // One or two steps need no kerb: their ends are plain.
      for(const p of parts)if(ramp)face([P(0,v,y0-.3),P(l,v,low(l,v)),P(l,v,y1),P(0,v,y0)],cheek,.9);
        else if(p.n)for(let i=0;i<p.n;i++){const a=p.a+i*p.run,b=a+p.run,Y=p.y+(i+1)*p.rise;face([P(a,v,low(a,v)),P(b,v,low(b,v)),P(b,v,Y),P(a,v,Y)],cheek,.9)}
        else if(p.y>y0+.01)face([P(p.a,v,low(p.a,v)),P(p.b,v,low(p.b,v)),P(p.b,v,p.y),P(p.a,v,p.y)],cheek,.9);
      continue;
    }
    const room=cut.every(([a,b])=>[a,b].every(e=>!wallsAt(...at(e,w)).some(q=>q.h>.8&&!(q.underside>2)&&touching(q,...at(e,v+side*.3),.06))));
    for(const [a,b,p] of cut){
      if(!p.n&&p.y<=y0+.01)continue;const A=lid(p,a),B=lid(p,b);
      face([P(a,v,A),P(b,v,B),P(b,w,B),P(a,w,A)],cheek,1.1);
      face([P(a,w,low(a,w)),P(b,w,low(b,w)),P(b,w,B),P(a,w,A)],cheek,.92);face([P(a,v,Y(p,a)-.2),P(b,v,Y(p,b)-.2),P(b,v,B),P(a,v,A)],cheek,.84);
      for(const e of [a,b])if(e===cut.find(c=>c[2].n)[0]||e===l)face([P(e,v,low(e,v)),P(e,w,low(e,w)),P(e,w,lid(p,e)),P(e,v,lid(p,e))],cheek,.9);
    }
    // An iron rail on the kerb: up every flight, and along a landing for as long as it stands clear of the ground.
    if(!rails||!room)continue;
    const c=(v+w)/2;let last=null;
    for(const [a,b,p] of cut){
      const up=max(Y(p,a)-G(a,w),Y(p,b)-G(b,w));if(!p.n&&up<.3)continue;
      const A=Y(p,a)+.95,B=Y(p,b)+.95,R=(k,h,t=.03)=>{
        face([P(a,c-t,A+h),P(b,c-t,B+h),P(b,c+t,B+h),P(a,c+t,A+h)],stairIron);
        for(const q of [-t,t])face([P(a,c+q,A+h-.05),P(b,c+q,B+h-.05),P(b,c+q,B+h),P(a,c+q,A+h)],stairIron);
      };R(0,0);R(1,-.42,.018);
      for(const e of last===a?[b]:[a,b]){const [x,z]=at(e,c);prism(set,ringOf(x,z,.034,4,PI/4),Y(p,e),Y(p,e)+.95,stairIron,false)}
      last=b;
      // Nobody walks off the side of it, or into it.
      if(up>.24){const q=[at(a,v),at(b,v),at(b,w),at(a,w)],foot=min(G(a,w),G(b,w))-.2,b_=solidPart(q,foot,max(A,B)-foot);b_.step=true}
    }
  }
  standStair(s,line);stairs.push(s);return s;
}
// From now on the ground here is the stair.
function standStair(s,line){
  Object.assign(s,{legs:[],l:Infinity,r:-Infinity,n:Infinity,s:-Infinity});const l=pathLength(line),{v0,v1}=s,at=(e,v)=>{const [x,z,X,Z]=alongLine(line,e);return [x-Z*v,z+X*v]};
  for(let i=0,from=0;i<line.length-2;i+=2){
    const X=line[i+2]-line[i],Z=line[i+3]-line[i+1],k=hypot(X,Z);if(k<.01)continue;
    s.legs.push([line[i],line[i+1],X/k,Z/k,k,from,!i,i>=line.length-4]);from+=k;
  }
  for(let e=0;;e=min(l,e+.5)){for(const v of [v0,v1]){const [x,z]=at(e,v);s.l=min(s.l,x-.05);s.r=max(s.r,x+.05);s.n=min(s.n,z-.05);s.s=max(s.s,z+.05)}if(e===l)break}
  for(let i=floor((s.l-mapWest)/groundCell);i<=floor((s.r-mapWest)/groundCell);i++)for(let j=floor((s.n-mapNorth)/groundCell);j<=floor((s.s-mapNorth)/groundCell);j++){
    const k=j*groundX+i;stairCells[k]=1;if(!stairSquares.has(k))stairSquares.set(k,[]);stairSquares.get(k).push(s);
  }
}
// A stair is cut where another walk joins it or crosses it, so that each can be reached from the ground there.
function stairPieces(p){
  const l=pathLength(p),cuts=[],ends=[-1.3],out=[];
  // How wide a walk crosses at a point: half of it, or 0.
  const crossed=(at,far)=>{
    const [x,z,X,Z]=alongLine(p,at);let wide=0;
    for(const s of wayGrid.get(floor(x/16)*4096+floor(z/16))??noWalls){const a=s[2]-s[0],b=s[3]-s[1];if((s[5]==='w'||s[5]==='f'||s[5]==='s')&&abs(a*X+b*Z)<.8*hypot(a,b)&&segmentGap(x,z,s)<far-s[4])wide=max(wide,s[4])}
    return wide;
  };
  for(let at=1.4;at<l-1.4;at+=.2)if(at-(cuts.at(-1)??-9)>1.6&&crossed(at,.15))cuts.push(at);
  if(l>4&&crossed(0,.3))ends[0]=0;ends.push(...cuts,l>4&&crossed(l,.3)?l:l+1.3);
  for(let i=0;i<ends.length-1;i++)if(ends[i+1]-ends[i]>3.2)out.push(slice(p,max(0,ends[i]+1.3),min(l,ends[i+1]-1.3)));
  return out;
}
// The stretch of one of the map's stairs that is out of doors: clear of the halls and of the steps before their doors.
// It gives [line, v0, v1], or null.
function openStair(path,wide){
  const l=pathLength(path),half=max(1,wide/2),free=(d,v)=>{
    const [x,z,X,Z]=alongLine(path,d),a=x-Z*v,b=z+X*v,g=elevation(a,b);
    return !wetCell(a,b)&&!wallsAt(a,b).some(q=>(q.h>.8||q.step)&&(q.base??elevation(q.x,q.z))+q.h>g+.06&&!(q.underside>2)&&touching(q,a,b,.04));
  };
  // How far the way is open to either side, for each step of 20 cm.
  const n=max(1,round(l/.2)),reach=[];
  for(let i=0;i<=n;i++){
    const d=i*l/n;if(!free(d,0)){reach.push(null);continue}
    const out=s=>{let v=0;while(v<half&&free(d,s*min(half,v+.1)))v=min(half,v+.1);return v};reach.push([out(-1),out(1)]);
  }
  let best=null;
  for(let i=0;i<=n;i++){
    let a=half,b=half;
    for(let j=i;j<=n&&reach[j]&&min(a,reach[j][0])+min(b,reach[j][1])>=1.4;j++){a=min(a,reach[j][0]);b=min(b,reach[j][1]);if(!best||(j-i)*(a+b)>best[4])best=[i,j,a,b,(j-i)*(a+b)]}
  }
  if(!best||(best[1]-best[0])*l/n<.6)return null;
  return [slice(path,best[0]*l/n,best[1]*l/n),-best[2],best[3]];
}
// Whether the steps of a door are within a metre of a point.
const byDoorsteps=(x,z)=>wallsAt(x,z).some(b=>!b.trunk&&(b.step||b.h<1.7&&b.w>1.5&&b.d>.8)&&touching(b,x,z,1));
const onTerrace=(x,z)=>hypot(x+84,z+105.4)<2||terraces.some(t=>x>t.l-2.5&&x<t.r+2.5&&z>t.n-2.5&&z<t.s+2.5); // They have steps of their own, and so has Robinson Hall.
function layStairs(){
  for(const w of walks)if(w.k==='s'&&!libraryGround(w.p))for(const piece of stairPieces(w.p)){
    if(pathLength(piece)<.6)continue;
    const open=openStair(piece,w.w);if(!open)continue;
    const [p,v0,v1]=open,l=pathLength(p),a=alongLine(p,0),b=alongLine(p,l),rise=abs(elevation(b[0],b[1])-elevation(a[0],a[1]));
    // Where the survey has the ground level, the steps are those at a door, which its hall has already.
    if(rise<.13||rise/l>.5||onTerrace(...alongLine(p,l/2))||rise<.45&&(byDoorsteps(a[0],a[1])||byDoorsteps(b[0],b[1])))continue;
    raiseStair(p,v0,v1);
  }
}

// ---------- The terraces of the Wriston Quadrangle
// Every house there has its doors on a paved terrace behind a low brick wall with a stone cap, and a flight of steps between
// brick cheeks goes up to it through a gap in the wall. Photographs show those of Diman House and Goddard House; the map has
// the outlines of the walls and their gaps, and the others follow the same pattern.
// [west, north, east, south, the sides where the house is, height, steps: [side, from, to, how far they come out], ramp: [side, from, to, length],
// what its walls are of (brick, 'pale' concrete, or 'open' for none), more steps]
const terraceList=[
  [133.5,216,145.7,221.6,'n',-7.62,['s',141.1,143.6,1.5],['w',216.6,218.6,2.8]],
  [132.7,117.9,144.4,124.5,'n',-6.8,['s',139.9,142.2,.4],['w',118.7,123.9,2.8]],
  [87.6,151.2,99.1,157.7,'s',-4.4,['n',94.7,97,1.2],['w',154.9,157,2.6]],
  [168.9,182.3,176.5,193.2,'w',-8.95,['e',188.7,191,.9],['s',169.7,171.6,3]],
  [201,226.9,208.9,238.5,'e',-9.5,['w',234,236.3,1]],
  [86.5,118.4,98.1,125,'n',-4.5,['s',88.6,91,.7],['w',119.2,120.9,1.4]],
  [200.3,180.5,208.8,192.2,'e',-9.5,['w',182.7,185,1]],
  [206,249.6,217.5,253.8,'s',-9.95,['n',213,215.3,.6],['w',251.4,253,3]],
  [169.5,228.8,176.6,238.2,'w',-8.35,['e',228.8,231.1,.9]],
  [122.2,244.3,131.7,255.2,'e',-6.95,['w',248.5,251,1]],
  [71.2,112.3,75.8,127.9,'w',-3.8,['e',118,120.3,1],['s',72,74.4,1.6]],
  // The forecourt of MacMillan Hall has no wall: three broad steps go up all along it, and a ramp comes in from the side.
  [260.8,3.5,270.6,12.1,'s',-8.18,['n',260.8,270.6,1.5],['e',6.4,8.9,4],'open'],
  // Barus & Holley stands on a platform with concrete walls, 1.1 m above the lawn: dark steps up from the lawn and from the west.
  [427.5,36,442.3,46.4,'ne',-5,['s',430.2,433,2.1],['e',43.7,46.2,4],'pale',['w',43.7,46.3,2.6]],
  // In the corner between it and the Engineering Research Center: steps and a ramp up to the back doors.
  [412.95,29.7,427.3,33.6,'nwe',-6,['s',413.8,416.8,2.1],['s',425.2,427.1,4],'pale']];
// Doors on those terraces that no walk of the map ends at: [house, x, z].
const terraceDoors=[['Marcy House',169.3,189.8],['Chapin House',208.5,235.1],['Chapin House',208.4,183.9],['Goddard',169.9,233],['Goddard',131.3,249.7]];
const terraceFloor=['#b9b1a3','#b2aa9c'];
const terraces=terraceList.map(([l,n,r,s,house,y,steps,ramp,look='brick',more])=>({l,n,r,s,house,y,steps:[steps,more].filter(Boolean),ramp,look,cuts:[]}));
// Goes before the halls, so that their doors and everything planted later stands on the terraces.
function layTerraces(){
  campusData.lines=campusData.lines.filter(([k,packed])=>{const p=unpack(packed);return k!=='r'&&k!=='w'||!terraces.some(t=>p.every((v,i)=>i&1?v>t.n-.4&&v<t.s+.4:v>t.l-.4&&v<t.r+.4))});
  for(const t of terraces){
    // A side as a frame: u along it, v out from it.
    const side=k=>k==='n'?(u,v)=>[u,t.n-v]:k==='s'?(u,v)=>[u,t.s+v]:k==='w'?(u,v)=>[t.l-v,u]:(u,v)=>[t.r+v,u];
    const box=(at,a,b,v,w)=>{const [x,z]=at(a,v),[X,Z]=at(b,w);return {l:min(x,X),r:max(x,X),n:min(z,Z),s:max(z,Z)}},flights=[];
    for(const [k,a,b,far] of t.steps){
      const at=side(k),m=(a+b)/2,foot=elevation(...at(m,far)),n=max(1,Math.ceil((t.y-foot)/.178)),l=n*.32+.02,out=min(far,l),deep=l-out;
      if(deep>.05)t.cuts.push(box(at,a,b,.3,-deep));
      flights.push([[...at(m,out),...at(m,out-l)],(b-a)/2-(t.look==='open'?0:.24),{most:20,kerbs:t.look!=='open',cheek:wallStuff[t.look]?.[0],colors:t.look==='pale'?['#77736e','#6e6a65']:stairStone}]);
    }
    if(t.ramp){const [k,a,b,l]=t.ramp,at=side(k),m=(a+b)/2;flights.push([[...at(m,l),...at(m,0)],(b-a)/2,{ramp:true,colors:terraceFloor}])}
    for(let i=floor((t.l-mapWest)/groundCell);i<=floor((t.r-mapWest)/groundCell);i++)for(let j=floor((t.n-mapNorth)/groundCell);j<=floor((t.s-mapNorth)/groundCell);j++)stairCells[j*groundX+i]=1;
    for(const [line,half,o] of flights)raiseStair(line.map((v,i)=>i>1?v+.06*Math.sign(round((v-line[i-2])*50)):v),-half,half,o); // It ends on the terrace.
    // Slabs of paving, around the head of the steps.
    const xs=[t.l,t.r],zs=[t.n,t.s];for(const c of t.cuts){xs.push(clamp(c.l,t.l,t.r),clamp(c.r,t.l,t.r));zs.push(clamp(c.n,t.n,t.s),clamp(c.s,t.n,t.s))}
    const lines=a=>{a.sort((p,q)=>p-q);const o=[a[0]];for(const v of a){const d=v-o.at(-1),n=round(d/2);if(d<.02)continue;for(let i=1,b=o.at(-1);i<n;i++)o.push(b+d*i/n);o.push(v)}return o},X=lines(xs),Z=lines(zs);
    for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
      const x=(X[i]+X[i+1])/2,z=(Z[j]+Z[j+1])/2;if(t.cuts.some(c=>x>c.l&&x<c.r&&z>c.n&&z<c.s))continue;
      quadTint.set(terraceFloor[i+j&1]);roofFace(surface(chunkAt(x,z),'roof'),[[X[i],t.y,Z[j]],[X[i+1],t.y,Z[j]],[X[i+1],t.y,Z[j+1]],[X[i],t.y,Z[j+1]]],quadTint);
    }
    for(const k of 'nsew')if(!t.house.includes(k)){
      if(t.look==='open'){const at=side(k),[a,b]=k==='n'||k==='s'?[t.l,t.r]:[t.n,t.s];quadTint.set(cheekTone);roofFace(surface(chunkAt(...at(a,0)),'roof'),[[a,t.y-.9],[b,t.y-.9],[b,t.y],[a,t.y]].map(([u,h])=>{const [x,z]=at(u,0);return [x,h,z]}),quadTint);continue}
      const at=side(k),[a,b]=k==='n'||k==='s'?[t.l,t.r]:[t.n,t.s],gaps=[...t.steps,t.ramp].filter(g=>g?.[0]===k).sort((p,q)=>p[1]-q[1]);let u=a;
      for(const g of [...gaps,[k,b,b]]){if(g[1]-u>.3)terraceWall(at,u,g[1],t.y,wallStuff[t.look]);u=g[2]}
    }
    kept.push([(t.l+t.r)/2,(t.n+t.s)/2,min(t.r-t.l,t.s-t.n)/2]);
    for(const [k,a,b,out] of t.steps)kept.push([...side(k)((a+b)/2,out),1.6]);
  }
}
// The wall of a terrace from u to U on one side of it, half a metre higher than the paving at y.
function terraceWall(at,u,U,y,[color,skin,cap]){
  const t=.19,P=(a,v,h)=>{const [x,z]=at(a,v);return [x,h,z]},set=hallSurface(...at((u+U)/2,0)),roofs=surface(chunkAt(...at((u+U)/2,0)),'roof'),top=y+.5,flip=(()=>{const [x,z]=at(0,0),[X,Z]=at(1,0),[A,B]=at(0,1);return (X-x)*(B-z)-(Z-z)*(A-x)<0})();
  const n=max(1,Math.ceil((U-u)/5)),wall=(p,q,l,L)=>{const f=[[p[0],l,p[2],0,l],[q[0],L,q[2],hypot(q[0]-p[0],q[2]-p[2]),L],[q[0],top-.1,q[2],hypot(q[0]-p[0],q[2]-p[2]),top],[p[0],top-.1,p[2],0,top]];hallFace(set,f,color,wallKinds[skin])};
  let foot=Infinity;
  for(let i=0;i<n;i++){
    const a=lerp(u,U,i/n),b=lerp(u,U,(i+1)/n),l=elevation(...at(a,.6))-.3,L=elevation(...at(b,.6))-.3;foot=min(foot,l,L);
    if(flip)wall(P(b,t,0),P(a,t,0),L,l);else wall(P(a,t,0),P(b,t,0),l,L);
    if(flip)wall(P(a,-t,0),P(b,-t,0),y-.1,y-.1);else wall(P(b,-t,0),P(a,-t,0),y-.1,y-.1);
  }
  for(const [e,f] of [[u,flip],[U,!flip]])if(f)wall(P(e,t,0),P(e,-t,0),foot,foot);else wall(P(e,-t,0),P(e,t,0),foot,foot);
  quadTint.set(cap).multiplyScalar(.86);const w=t+.06,a=u-.04,b=U+.04;
  roofFace(roofs,[P(a,-w,top),P(b,-w,top),P(b,w,top),P(a,w,top)],quadTint);quadTint.multiplyScalar(.88);
  for(const s of [-w,w])roofFace(roofs,[P(a,s,top-.12),P(b,s,top-.12),P(b,s,top),P(a,s,top)],quadTint);
  for(const e of [a,b])roofFace(roofs,[P(e,-w,top-.12),P(e,w,top-.12),P(e,w,top),P(e,-w,top)],quadTint);
  solidPart([at(u,-t),at(U,-t),at(U,t),at(u,t)],foot,top-foot);
}
// Goes after the halls.
function openTerraces(){
  for(const [name,x,z] of terraceDoors){
    const hall=hallPlans.get(name);let best=null;
    eachEdge(sunwise(hall.q),(a,b)=>{const g=segmentGap(x,z,[a[0],a[1],b[0],b[1],0]);if(!best||g<best[0])best=[g,a,b]});
    const [,a,b]=best,s=dormDoor(a,b,x,z);s.y=elevation(s.x+s.nx,s.z+s.nz);s.floor=s.y+.12;
    raisePorch(hall.set,hall.trimSet,s,{color:hall.look.dt||hall.trim,roof:hall.look.rc,...hall.door});
  }
}
