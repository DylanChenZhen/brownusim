// ---------- The sports fields of Brown's Erickson Athletic Complex and of the schools around it.
// Places, sizes and directions are measured on aerial pictures; the marks follow the rules of each sport. Sources: brownbears.com
// (facilities), facilities.brown.edu, Sasaki, ARC and Esri World Imagery of 2025. All of it goes into the surfaces that the
// chunks have already: marks into `street`, small equipment into `door` (not drawn from afar), masts and stands into `roof`.
const fieldNear=(name,x,z)=>{const p=campusData.areas.filter(a=>(name?'pg':'p').includes(a[0])).map(a=>[a[3],unpack(a[1])]).find(([n,q])=>name?n===name:!n&&q.length<80&&insidePolygon(q,x,z));return p[1]};
const soccerTurf=fieldNear('Stevenson Field'),footballTurf=fieldNear('Berylson Family Fields'),hockeyTurf=fieldNear('Goldberger Family Field'),
  baseballTurf=fieldNear('Terrence Murray Baseball Stadium'),softballTurf=fieldNear('',835,-300),tennisGround=fieldNear('Varsity Courts');
// Their own colours, for layStreets() in ground.js.
const turfTints=[[soccerTurf,'#5b8f4b'],[footballTurf,'#5f9450'],[hockeyTurf,'#93a04c'],[baseballTurf,'#7d5a44'],[softballTurf,'#7d5a44'],[tennisGround,'#a3ab58'],[fieldNear('Campanella Field'),'#5f9450'],[fieldNear('Moran Softball Field'),'#8fac62'],
  [fieldNear('',380,-389),'#d3c6aa']];
const ownTurf=p=>turfTints.find(([q])=>q[0]===p[0]&&q[1]===p[1]&&q.length===p.length)?.[1];
// Artificial turf is laid level: the survey's points under a field and just around it get one height.
{
  const level=[soccerTurf,footballTurf,hockeyTurf,baseballTurf,softballTurf].map(p=>{
    let sum=0,n=0;const around=[];
    for(let i=0;i<groundX;i++)for(let j=0;j<groundZ;j++){
      const x=mapWest+i*groundCell,z=mapNorth+j*groundCell;if(x<600||z<-700||z>-240)continue;
      let d=0;
      if(insidePolygon(p,x,z)){sum+=heights[j*groundX+i];n++}
      else{d=Infinity;for(let k=0;k<p.length;k+=2){const m=(k+2)%p.length;d=min(d,segmentGap(x,z,[p[k],p[k+1],p[m],p[m+1]]))}}
      if(d<11)around.push([j*groundX+i,d]);
    }
    return {y:sum/n,around};
  }),best=new Map();
  for(const {y,around} of level)for(const [k,d] of around)if(!(best.get(k)?.d<=d))best.set(k,{d,y});
  for(const [k,{y}] of best)heights[k]=y;
}

// ---------- Marks
const chalkWhite='#f7f2e6',fieldBlack='#2b2f30',aluminium='#c9cdcc';
// What the city map draws of the fields, see atlas.js: lines as x, z, X, Z, and bare ground and infield grass as outlines.
const fieldPlan={lines:[],skin:[],lawn:[],courts:[]};
// Lines on a field with its middle at x, z and u along (ux, uz).
function fieldPen(x,z,ux,uz,color=chalkWhite,lift=.07){
  const at=axes(x,z,ux,uz),line=(u,v,U,V,w=.13)=>{const a=at(u,v),b=at(U,V);if(w>.115&&lift>.06)fieldPlan.lines.push([...a,...b]);groundLine(a,b,w,color,lift)};
  return {at,line,
    box(u,v,U,V,w){line(u,v,U,v,w);line(U,v,U,V,w);line(U,V,u,V,w);line(u,V,u,v,w)},
    arc(u,v,r,from=0,to=TAU,w=.13,dash=0){
      const n=max(5,Math.ceil(r*(to-from)/1.3)),p=k=>{const a=lerp(from,to,k/n);return [u+r*cos(a),v+r*sin(a)]};
      for(let k=0;k<n;k++)if(!dash||k%2)line(...p(k),...p(k+1),w);
    },
    spot(u,v,r=.16){drape(ringOf(...at(u,v),r,8).flat(),'street',color,lift)}};
}
// Letters and figures made of lines, in a box one unit high.
const turfGlyphs={B:[[0,0,0,1,.5,1,.66,.86,.66,.64,.5,.52,0,.52],[.5,.52,.7,.38,.7,.14,.54,0,0,0]],R:[[0,0,0,1,.52,1,.68,.86,.68,.62,.52,.48,0,.48],[.36,.48,.7,0]],O:[[.14,0,0,.14,0,.86,.14,1,.54,1,.68,.86,.68,.14,.54,0,.14,0]],
  W:[[0,1,.2,0,.45,.8,.7,0,.9,1]],N:[[0,0,0,1,.66,0,.66,1]],0:[[.12,0,0,.14,0,.86,.12,1,.4,1,.52,.86,.52,.14,.4,0,.12,0]],1:[[.1,.8,.26,1,.26,0]],2:[[0,.84,.14,1,.4,1,.52,.84,.52,.62,0,0,.54,0]],
  3:[[0,1,.52,1,.24,.58,.42,.56,.52,.42,.52,.14,.4,0,.12,0,0,.14]],4:[[.4,0,.4,1,0,.32,.54,.32]],5:[[.5,1,.06,1,.02,.56,.36,.6,.52,.44,.52,.14,.38,0,0,.04]]};
const glyphWide={W:.9,N:.66,B:.7,R:.7,O:.68,1:.36};
// `word` centred on u, v, `h` high; its foot points along (du, dv) of the field.
function turfWord(at,word,u,v,h,du,dv,w,color,lift=.074,gap=.32){
  const widths=[...word].map(c=>glyphWide[c]??.54),total=widths.reduce((a,b)=>a+b+gap,-gap);let s=-total/2;
  [...word].forEach((c,i)=>{
    // Read with the foot towards the reader, letters run to the right.
    for(const g of turfGlyphs[c]){const p=[];for(let k=0;k<g.length;k+=2){const a=(s+g[k])*h,b=(.5-g[k+1])*h;p.push(...at(u+dv*a+du*b,v-du*a+dv*b))}ribbon(p,w,'street',color,lift)}
    s+=widths[i]+gap;
  });
}

// ---------- Equipment
const smallParts=([x,z])=>surface(chunkAt(x,z),'door'),largeParts=([x,z])=>surface(chunkAt(x,z),'roof');
// A round bar between two points in the air: three sides are enough for something so thin.
function fieldBar(set,a,b,r,color){
  const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),s=V(0,1,0).cross(d);if(s.length()<.05)s.set(1,0,0);s.normalize();const t=d.clone().cross(s),p=(o,k)=>{const c=cos(k*TAU/3)*r,q=sin(k*TAU/3)*r;return [o[0]+s.x*c+t.x*q,o[1]+s.y*c+t.y*q,o[2]+s.z*c+t.z*q]};
  skyTint.set(color);for(let k=0;k<3;k++)roofFace(set,[p(a,k),p(b,k),p(b,k+1),p(a,k+1)],skyTint);
}
// A goal with its net on the line at u; `out` points away from the field. Posts, bar and net are solid, the mouth is open.
function fieldGoal(at,u,out,{w=7.32,h=2.44,deep=2,lid=.9,color='#fbfaf5',net='#e9ebe6',v=0,mesh=.5,panel=0}={}){
  const c=at(u,v),set=smallParts(c),y=elevation(...c),P=(d,s,q)=>{const [x,z]=at(u+out*d,v+s);return [x,y+q,z]},half=w/2,bar=(a,b,r=.06,k=color)=>fieldBar(set,a,b,r,k);
  for(const s of [-half,half]){bar(P(0,s,0),P(0,s,h),.075);bar(P(0,s,h),P(lid,s,h),.04);bar(P(lid,s,h),P(deep,s,0),.04);bar(P(0,s,.03),P(deep,s,.03),.04)}
  bar(P(0,-half-.05,h),P(0,half+.05,h),.075);bar(P(deep,-half,.03),P(deep,half,.03),.04);
  const thread=(a,b)=>bar(a,b,.012,net),n=round(w/mesh),m=round(h/mesh);
  for(let k=0;k<=n;k++){const s=lerp(-half,half,k/n);thread(P(lid,s,h),P(deep,s,0));if(k%2)thread(P(0,s,h),P(lid,s,h))}
  for(let k=0;k<m;k++){const q=h*k/m,d=lerp(deep,lid,k/m);thread(P(d,-half,q),P(d,half,q));for(const s of [-half,half])thread(P(0,s,q),P(d,s,q))}
  for(const s of [-half,half])for(let k=1;k<4;k++)thread(P(lid*k/3,s,h),P(deep*k/3,s,0));
  // Field hockey goals have boards round their foot.
  if(panel){prism(set,oblong(at,...(out>0?[u+deep-.05,u+deep]:[u-deep,u-deep+.05]),v-half,v+half),y,y+panel,'#7a2f2b');for(const s of [-half,half])prism(set,oblong(at,min(u,u+out*deep),max(u,u+out*deep),v+s-.03,v+s+.03),y,y+panel,'#7a2f2b')}
  const a=min(u,u+out*deep),b=max(u,u+out*deep);
  for(const s of [-half,half])solidPart(oblong(at,a,b,v+s-.07,v+s+.07),y,h);
  solidPart(oblong(at,...(out>0?[b-.5,b]:[a,a+.5]),v-half,v+half),y,h);solidPart(oblong(at,u-.08,u+.08,v-half,v+half),y+h-.1,.2).underside=.01;
}
// Goal posts for American football: a gooseneck behind the end line.
function goalPosts(at,u,out,color='#f3f0e4'){
  const c=at(u+out*2,0),set=smallParts(c),y=elevation(...c),P=(d,s,q)=>{const [x,z]=at(u+out*d,s);return [x,y+q,z]};
  prism(set,ringOf(...c,.32,8),y,y+1.9,maroon);fieldBar(set,P(2,0,1.8),P(2,0,2.5),.12,color);fieldBar(set,P(2,0,2.5),P(0,0,3.05),.12,color);
  fieldBar(set,P(0,-2.82,3.05),P(0,2.82,3.05),.09,color);for(const s of [-2.82,2.82])fieldBar(set,P(0,s,3.05),P(0,s,9.1),.07,color);
  solidPart(ringOf(...c,.34,6),y,2.5);
}
function lightMast(x,z,X,Z,h=24){
  const l=hypot(X-x,Z-z),at=axes(x,z,-(Z-z)/l,(X-x)/l),set=largeParts([x,z]),y=elevation(x,z);
  taper(set,ringOf(x,z,.34,7),y,y+h,.5,'#8d9496');prism(set,ringOf(x,z,.5,8),y,y+.7,'#b9b4a8');solidPart(ringOf(x,z,.5,6),y,h);
  for(const [q,half] of [[h-.5,2.7],[h-1.9,2.7],[h-3.3,1.6]]){
    prism(set,oblong(at,-half,half,-.08,.08),y+q-.1,y+q+.1,'#5d6466');
    const n=round(half*1.1);for(let k=0;k<=n;k++){const u=lerp(-half,half,k/n);prism(set,oblong(at,u-.36,u+.36,-.5,-.02),y+q-.3,y+q+.4,'#e9e6d4')}
  }
}
// A low fence round a field, with dark cloth on its mesh. It opens at the gates and wherever a walk or a drive goes through.
function fieldFence(ring,{h=1.15,color='#30363a',rail='#15181a',gates=[],breaks=[],cloth=1,open=2.6,tone}={}){
  eachEdge(ring,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,at=axes(a[0],a[1],ux,uz),gaps=[];
    for(const [x,z,w=open] of gates){const u=(x-a[0])*ux+(z-a[1])*uz,v=(z-a[1])*ux-(x-a[0])*uz;if(abs(v)<2&&u>w/2&&u<l-w/2)gaps.push([u-w/2,u+w/2,1])}
    // Nor does it run through a dugout.
    for(const q of breaks){const inside=[];for(let u=0;u<l;u+=.25)if(insidePolygon(q,...at(u,0)))inside.push(u);if(inside.length)gaps.push([inside[0]-.1,inside.at(-1)+.1,0])}
    for(const {p,w} of [...walks,...roads])for(let i=0;i<p.length-2;i+=2){
      const u=(p[i]-a[0])*ux+(p[i+1]-a[1])*uz,v=(p[i+1]-a[1])*ux-(p[i]-a[0])*uz,U=(p[i+2]-a[0])*ux+(p[i+3]-a[1])*uz,Q=(p[i+3]-a[1])*ux-(p[i+2]-a[0])*uz;
      if(v*Q>0||v===Q)continue;const m=lerp(u,U,v/(v-Q));if(m>-1&&m<l+1)gaps.push([m-w/2-.7,m+w/2+.7,0]);
    }
    gaps.sort((p,q)=>p[0]-q[0]);let from=0;
    const run=(s,e)=>{
      const n=max(1,round((e-s)/3)),m=max(1,Math.ceil((e-s)/9));if(e-s<.4)return;
      for(let k=0;k<=n;k++){const c=at(lerp(s,e,k/n),0),y=elevation(...c);prism(smallParts(c),ringOf(...c,.045,4),y-.1,y+h+.05,rail,false)}
      for(let k=0;k<n;k++){
        const c=at(lerp(s,e,k/n),0),d=at(lerp(s,e,(k+1)/n),0),y=elevation(...c),Y=elevation(...d),set=smallParts(c);
        fieldBar(set,[c[0],y+h,c[1]],[d[0],Y+h,d[1]],.035,rail);if(!cloth)fieldBar(set,[c[0],y+h/2,c[1]],[d[0],Y+h/2,d[1]],.02,rail);
        else{skyTint.set(tone?.(...c,...d)||color);roofFace(set,[[c[0],y+.06,c[1]],[d[0],Y+.06,d[1]],[d[0],Y+h*cloth-.05,d[1]],[c[0],y+h*cloth-.05,c[1]]],skyTint)}
      }
      for(let k=0;k<m;k++){const u=lerp(s,e,k/m),U=lerp(s,e,(k+1)/m),y=min(elevation(...at(u,0)),elevation(...at(U,0)));solidPart(oblong(at,u,U,-.06,.06),y-.2,max(elevation(...at(u,0)),elevation(...at(U,0)))-y+h+.2)}
    };
    for(const [s,e,gate] of gaps){
      run(from,min(s,l));from=max(from,e);if(!gate)continue;
      // Both leaves stand open.
      for(const u of [s,e]){
        const c=at(u,0),d=at(u,-(e-s)/2+.1),set=smallParts(c),y=elevation(...c);
        for(const o of [c,d])prism(set,ringOf(...o,.07,6),y-.1,y+h+.25,rail);for(const q of [.15,h+.1])fieldBar(set,[c[0],y+q,c[1]],[d[0],y+q,d[1]],.035,rail);
        solidPart(oblong(at,u-.06,u+.06,-(e-s)/2+.1,0),y,h+.2);
      }
    }
    run(max(0,from),l);
  });
}
// Rows of benches that climb away from the field, towards +v. Every step can be walked up; the benches leave aisles free.
function fieldStand(at,u0,u1,v0,rows,{rise=.34,deep=.8,aisles=[],seat=aluminium,tread='#a3a5a3',riser='#8b8e8d',rail=fieldBlack,back=true,chairs=false}={}){
  const mid=at((u0+u1)/2,v0),set=largeParts(mid),near=smallParts(mid),y=min(elevation(...at(u0,v0)),elevation(...at(u1,v0)),elevation(...mid)),cuts=[u0-.75,...aisles,u1+.75],end=v0+rows*deep,top=y+rows*rise,foot=min(y,elevation(...at(u0,end)),elevation(...at(u1,end)))-.3,solid=(q,low,h)=>{solidPart(q,low,h).step=true};
  for(let i=0;i<rows;i++){
    const a=v0+i*deep,h=y+(i+1)*rise,q=oblong(at,u0,u1,a,end);
    prism(set,q,i?h-rise:foot,h,riser,false);skyTint.set(tread);roofFace(set,oblong(at,u0,u1,a,a+deep).map(([x,z])=>[x,h,z]),skyTint);
    solid(oblong(at,u0,u1,a,a+deep),h-.4,.4);
    for(let k=0;k<cuts.length-1;k++){
      const s=cuts[k]+.8,e=cuts[k+1]-.8;if(e-s<.6)continue;
      prism(near,oblong(at,s,e,a+deep-.42,a+deep-.1),h+.34,h+.42,seat);if(chairs)prism(near,oblong(at,s,e,a+deep-.1,a+deep-.04),h+.4,h+.82,seat);
      for(let u=s+.3;u<e;u+=2.4)prism(near,oblong(at,u-.04,u+.04,a+deep-.36,a+deep-.16),h,h+.34,'#777c7c',false);
      solid(oblong(at,s,e,a+deep-.42,a+deep-.1),h,.42);
    }
  }
  // Rails at both ends, and at the back where no wall is.
  const P=(u,v,q)=>{const [x,z]=at(u,v);return [x,q,z]};
  for(const u of [u0+.05,u1-.05]){
    for(const q of [.5,1])fieldBar(near,P(u,v0+.1,y+rise+q),P(u,end,top+q),.03,rail);
    for(let i=0;i<=rows;i+=2){const v=min(end-.05,v0+.1+i*deep),h=y+min(rows,i+1)*rise;fieldBar(near,P(u,v,h),P(u,v,h+1),.03,rail)}
    for(let i=0;i<rows;i++)solid(oblong(at,u-.05,u+.05,v0+i*deep+.1,v0+(i+1)*deep),y+i*rise,rise+1);
  }
  if(back){
    for(const q of [.35,.7,1.05])fieldBar(near,P(u0,end-.05,top+q),P(u1,end-.05,top+q),.03,rail);for(let u=u0;u<=u1+.01;u+=(u1-u0)/round((u1-u0)/2.5))fieldBar(near,P(u,end-.05,top),P(u,end-.05,top+1.05),.03,rail);
    solid(oblong(at,u0,u1,end-.1,end),y,rows*rise+1.05);
  }
  return {y,top,end};
}
// A bench under a clear shelter for one of the teams. It opens towards -v.
function teamShelter(at,u,v,w=8,frame=fieldBlack){
  const c=at(u,v),set=smallParts(c),y=elevation(...c),P=(a,b,q)=>{const [x,z]=at(u+a,v+b);return [x,y+q,z]},n=round(w/2);
  for(let k=0;k<=n;k++){const a=lerp(-w/2,w/2,k/n);fieldBar(set,P(a,.7,0),P(a,.7,1.7),.035,frame);fieldBar(set,P(a,.7,1.7),P(a,-.55,2.25),.035,frame)}
  for(const s of [-w/2,w/2])fieldBar(set,P(s,-.55,0),P(s,-.55,2.25),.035,frame);
  skyTint.set('#b7cdd3');roofFace(set,[P(-w/2,.72,.5),P(w/2,.72,.5),P(w/2,.72,1.7),P(-w/2,.72,1.7)],skyTint);skyTint.set('#cbdbde');roofFace(set,[P(-w/2,.74,1.72),P(w/2,.74,1.72),P(w/2,-.6,2.3),P(-w/2,-.6,2.3)],skyTint);
  prism(set,oblong(at,u-w/2+.4,u+w/2-.4,v+.12,v+.5),y+.4,y+.48,aluminium);for(let k=0;k<n;k++)prism(set,oblong(at,u+lerp(-w/2,w/2,(k+.5)/n)-.04,u+lerp(-w/2,w/2,(k+.5)/n)+.04,v+.2,v+.42),y,y+.4,'#777c7c',false);
  solidPart(oblong(at,u-w/2,u+w/2,v+.1,v+.78),y,1.7);
}
// A long bench with no back, w metres along u.
function sideBench(at,u,v,w=5){const c=at(u,v),set=smallParts(c),y=elevation(...c);prism(set,oblong(at,u-w/2,u+w/2,v-.16,v+.16),y+.38,y+.46,aluminium);for(const s of [-w/2+.4,0,w/2-.4])prism(set,oblong(at,u+s-.05,u+s+.05,v-.14,v+.14),y,y+.38,'#777c7c',false);solidPart(oblong(at,u-w/2,u+w/2,v-.16,v+.16),y,.46)}
// A scoreboard on posts at x, z that looks along `turn` (0 is south). `draw` paints its face; `crown` is a line of letters on top.
function fieldBoard(x,z,turn,w,h,foot,draw,crown,ink='#f7f2e6'){
  const at=axes(x,z,cos(turn),-sin(turn)),set=largeParts([x,z]),y=elevation(x,z);
  for(const s of [-w/2+.7,w/2-.7]){const g=elevation(...at(s,-.2));prism(set,oblong(at,s-.18,s+.18,-.38,-.04),g-.2,y+foot+h,'#3a3f41');solidPart(oblong(at,s-.2,s+.2,-.4,0),g,y+foot-g)}
  prism(set,oblong(at,-w/2,w/2,-.3,.04),y+foot,y+foot+h,'#26292b');solidPart(oblong(at,-w/2,w/2,-.3,.05),y+foot,h).underside=.01;
  const g=group(campus,x,0,z,turn);g.userData.base=0;const px=min(72,880/w);
  sheetPlane(g,sheetFace(round(w*px),round(h*px),draw),0,y+foot+h/2,.07,w-.2,h-.2);
  if(crown){const H=w*.13;prism(set,oblong(at,-w/2,w/2,-.25,.02),y+foot+h,y+foot+h+H,maroon);sheetPlane(g,sheetFace(round(w*px),round(H*px),letter(crown,ink,'#5a2a20','Georgia,serif',H*px*.86)),0,y+foot+h+H/2,.05,w-.1,H-.06)}
}
// Lamps of a score panel: names over figures.
const scoreFace=(home,cells)=>(c,w,h)=>{
  c.fillStyle='#1d2021';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#f3eee0';c.font='bold '+h*.2+'px Arial,sans-serif';c.fillText(home,w*.25,h*.17);c.fillText('GUEST',w*.75,h*.17);
  c.fillStyle='#ffb52e';c.font='bold '+h*.34+'px "Courier New",monospace';c.fillText('0',w*.25,h*.48);c.fillText('0',w*.75,h*.48);c.fillText(cells[0],w*.5,h*.36);
  c.fillStyle='#d8d2c2';c.font='bold '+h*.11+'px Arial,sans-serif';cells.slice(1).forEach((t,i)=>c.fillText(t,w*(i+.5)/(cells.length-1),h*.84));
};
function flagStaff(x,z,h,paint){
  const y=elevation(x,z),set=largeParts([x,z]);prism(set,ringOf(x,z,.07,6),y,y+h,'#e4e2da');prism(set,ringOf(x,z,.13,6),y+h,y+h+.22,'#d8b04a');solidPart(ringOf(x,z,.2,5),y,h);
  paint((u,q,U,Q,color)=>{skyTint.set(color);for(let k=0;k<3;k++){const a=lerp(u,U,k/3),b=lerp(u,U,(k+1)/3),wave=t=>z+.22*sin(t*3.1);roofFace(set,[[x+.08+a,y+h-q,wave(a)],[x+.08+b,y+h-q,wave(b)],[x+.08+b,y+h-Q,wave(b)],[x+.08+a,y+h-Q,wave(a)]],skyTint)}});
}

// ---------- The marks of each sport
// Soccer, L by W metres: every other size is fixed by the laws of the game.
function soccerMarks(pen,L,W,{w=.13,goals=true,flags=true,goal}={}){
  const {at,line,arc,box,spot}=pen,l=L/2,v=W/2;
  box(-l,-v,l,v,w);line(0,-v,0,v,w);arc(0,0,9.15,0,TAU,w);spot(0,0,.2);
  for(const s of [-1,1]){
    for(const [half,deep] of [[20.16,16.5],[9.16,5.5]]){line(s*l,-half,s*(l-deep),-half,w);line(s*(l-deep),-half,s*(l-deep),half,w);line(s*(l-deep),half,s*l,half,w)}
    spot(s*(l-11),0);const a=Math.acos(5.5/9.15);arc(s*(l-11),0,9.15,(s>0?PI:0)-a,(s>0?PI:0)+a,w);
    for(const t of [-1,1]){const from=s>0?(t>0?PI:PI/2):t>0?-PI/2:0;arc(s*l,t*v,1,from,from+PI/2,w)}
    if(goals)fieldGoal(at,s*l,s,goal);
    if(flags)for(const t of [-1,1]){
      const c=at(s*l,t*v),y=elevation(...c),set=smallParts(c),d=at(s*l-s*.45,t*v);fieldBar(set,[c[0],y,c[1]],[c[0],y+1.5,c[1]],.03,'#f4e9c8');
      skyTint.set('#c7362f');roofFace(set,[[c[0],y+1.5,c[1]],[d[0],y+1.34,d[1]],[c[0],y+1.14,c[1]]],skyTint);
    }
  }
}
// American football: 100 yards and two end zones, 160 feet wide.
function footballMarks(pen,w=.14){
  const {at,line,box}=pen,yard=.9144,l=60*yard,v=80/3*yard;box(-l,-v,l,v,.34);
  for(let i=-10;i<=10;i++){
    line(i*5*yard,-v,i*5*yard,v,abs(i)===10?.24:w);const ten=10-abs(i);
    if(!(i%2)&&ten)for(const s of [-1,1]){const n=ten*5;turfWord(at,''+n,i*5*yard,s*(v-7.4),1.85,0,s,.3,chalkWhite,.074,.5)}
  }
  for(let i=-49;i<50;i++)if(i%5)for(const q of [-v+.6,-6.1,6.1,v-.6])line(i*yard,q-.3,i*yard,q+.3,.11);
  for(const s of [-1,1])goalPosts(at,s*l,s);
}
// Lacrosse goals stand 15 yards inside the end lines, in a crease of nine feet.
function lacrosseMarks(pen,half,W){
  const {line,arc}=pen,yard=.9144;for(const s of [-1,1]){line(s*20*yard,-W/2,s*20*yard,W/2);arc(s*(half-15*yard),0,2.74);line(s*(half-15*yard),-.95,s*(half-15*yard),.95);line(s*(half-20*yard),-9.15,s*20*yard,-9.15);line(s*(half-20*yard),9.15,s*20*yard,9.15)}
}
function hockeyMarks(pen,L,W){
  const {at,line,arc,box,spot}=pen,l=L/2,v=W/2;box(-l,-v,l,v,.1);line(0,-v,0,v,.1);for(const s of [-1,1]){
    line(s*(l-22.9),-v,s*(l-22.9),v,.1);spot(s*(l-6.4),0,.12);
    // The circle: two quarters round the posts and a straight piece between them. A dashed one lies 5 m outside.
    for(const [r,dash] of [[14.63,0],[19.63,1]]){
      const at0=s>0?PI:0;if(!dash)line(s*(l-r),-1.83,s*(l-r),1.83,.1);
      arc(s*l,1.83,r,...(s>0?[PI/2,PI]:[0,PI/2]),.1,dash);arc(s*l,-1.83,r,...(s>0?[PI,PI*1.5]:[-PI/2,at0]),.1,dash);
    }
    for(const t of [-1,1])for(const d of [5,10])line(s*l,t*(1.83+d),s*(l+.4),t*(1.83+d),.1);
    fieldGoal(at,s*l,s,{w:3.66,h:2.14,deep:1.4,lid:1.1,panel:.46,mesh:.45});
  }
}
// A diamond: home plate at x, z, and (ux, uz) out to centre field. `side` is the way between bases, `arc` the reach of the bare
// ground from the pitcher, `lines` how far the foul lines go. Softball infields are bare all over.
function diamond(x,z,ux,uz,{side=27.43,pitch=18.44,arc=28.96,lines=90,lawn='#8fac62',skin='#b98f62',mound='#b98f62',grass=true,bench=[8.6,8.6],roof='#cfccc2',wall='#6e4a3c',chalk=chalkWhite,wide=1.6,home=3.96}={}){
  const l=hypot(ux,uz);ux/=l;uz/=l;const pen=fieldPen(x,z,ux,uz,chalk,.082),{at,line,box}=pen,r=Math.SQRT1_2;
  // The skin: from behind home out to the arc, `wide` metres beyond both foul lines.
  const d=wide/r,end=PI/4+Math.asin((pitch+d)*r/arc),fan=[...at(-d,0)];
  for(let k=0;k<=18;k++){const a=lerp(-end,end,k/18);fan.push(...at(pitch+arc*cos(a),arc*sin(a)))}
  drape(fan,'street',skin,.05);fieldPlan.skin.push(fan);
  drape(ringOf(...at(0,0),home,18).flat(),'street',skin,.052);
  const base=(a,b)=>[(a+b)*r,(b-a)*r]; // a along the third-base line, b along the first-base line
  if(grass){
    const g=side-1.2,q=[[1.2,1.2],[g,1.2],[g,g],[1.2,g]].flatMap(([a,b])=>at(...base(a,b)));drape(q,'street',lawn,.056);fieldPlan.lawn.push(q);
    for(const [a,b] of [[0,0],[side,0],[side,side],[0,side]])drape(ringOf(...at(...base(a,b)),home,18).flat(),'street',skin,.062);
  }
  drape(ringOf(...at(pitch,0),grass?2.74:2.44,18).flat(),'street',mound,.068);if(!grass)pen.arc(pitch,0,2.44,0,TAU,.1);
  for(const s of [-1,1]){
    line(1*r,s*1*r,lines*r,s*lines*r,.12);
    box(-.95,s*.36,.95,s*1.58,.08);
    const [a,b]=base(...(s<0?[side,0]:[0,side]));drape(oblong(at,a-.24,a+.24,b-.24,b+.24).flat(),'street','#ffffff',.09);
  }
  drape(oblong(at,side*2*r-.24,side*2*r+.24,-.24,.24).flat(),'street','#ffffff',.09);drape(oblong(at,pitch-.08,pitch+.08,-.31,.31).flat(),'street','#ffffff',.09);
  drape([-.43,0,-.215,.215,0,.215,0,-.215,-.215,-.215].flatMap((_,i,p)=>i%2?[]:at(p[i],p[i+1])),'street','#ffffff',.09);
  kept.push([...at(pitch,0),arc*.8],[...at(0,0),7]);
  return {at,dugouts:bench?[-1,1].map((s,i)=>dugout(axes(x,z,...sideWay(ux,uz,s)),s,side*.35,side*.35+11,bench[i],roof,wall).flat()):[]};
}
const sign0=v=>v<0?-1:1;
// The way along a foul line: s is -1 for third base, 1 for first base.
const sideWay=(ux,uz,s)=>[(ux-s*uz)*Math.SQRT1_2,(uz+s*ux)*Math.SQRT1_2];
function foulPoles(x,z,ux,uz,far,h){for(const s of [-1,1]){const c=axes(x,z,...sideWay(ux,uz,s))(far,0),y=elevation(...c);prism(largeParts(c),ringOf(...c,.1,6),y,y+h,'#efc93d');solidPart(ringOf(...c,.15,5),y,h)}}
// A dugout beside a foul line, open towards it. v grows away from the field on the first-base side.
function dugout(at,s,u0,u1,v,roof,wall){
  const deep=2.6,q=(a,b,c,d)=>oblong(at,a,b,min(s*c,s*d),max(s*c,s*d)),c=at((u0+u1)/2,s*v),set=largeParts(c),ground=[u0,u1].flatMap(u=>[v,v+deep].map(b=>elevation(...at(u,s*b)))),y=(min(...ground)+max(...ground))/2;
  for(const o of [q(u0,u1,v+deep-.2,v+deep),q(u0,u0+.2,v,v+deep),q(u1-.2,u1,v,v+deep)]){const low=min(...ground)-.2;prism(set,o,low,y+2.35,wall);solidPart(o,low,y+2.35-low)}
  prism(set,q(u0-.4,u1+.4,v-.7,v+deep+.2),y+2.35,y+2.6,roof);skyTint.set('#8f8c84');roofFace(set,q(u0-.4,u1+.4,v-.7,v+deep+.2).map(([x,z])=>[x,y+2.34,z]),skyTint);solidPart(q(u0-.4,u1+.4,v-.7,v+deep+.2),y+2.35,.25).underside=.01;
  const near=smallParts(c);prism(near,q(u0+.5,u1-.5,v+deep-.75,v+deep-.35),y+.4,y+.5,'#8d6a48');solidPart(q(u0+.5,u1-.5,v+deep-.75,v+deep-.3),y,.5);
  for(let k=0;k<=3;k++){const [x,z]=at(lerp(u0+.1,u1-.1,k/3),s*(v-.05));prism(near,ringOf(x,z,.06,5),y,y+2.35,fieldBlack,false)}
  // The rail along the front leaves a way in at both ends.
  const P=(u,h)=>{const [x,z]=at(u,s*(v-.05));return [x,y+h,z]};for(const h of [.55,1.05])fieldBar(near,P(u0+1.9,h),P(u1-1.9,h),.035,fieldBlack);solidPart(q(u0+1.9,u1-1.9,v-.1,v),y,1.05);
  return q(u0-.1,u1+.1,v-.3,v+deep);
}
// The screen behind home plate: posts with a net between them, over a padded wall if `pad` names its colour.
function backstop(at,r,from,to,h,pad,net='#3b4144'){
  const n=max(4,round(r*(to-from)/3.4)),p=k=>{const a=PI+lerp(from,to,k/n);return at(r*cos(a),r*sin(a))};
  for(let k=0;k<=n;k++){const c=p(k),y=elevation(...c);prism(largeParts(c),ringOf(...c,.09,6),y,y+h,fieldBlack)}
  for(let k=0;k<n;k++){
    const a=p(k),b=p(k+1),y=elevation(...a),Y=elevation(...b),set=smallParts(a),P=(t,q)=>[lerp(a[0],b[0],t),lerp(y,Y,t)+q,lerp(a[1],b[1],t)];
    if(pad){skyTint.set(pad);roofFace(set,[P(0,0),P(1,0),P(1,1.7),P(0,1.7)],skyTint)}
    for(let q=pad?1.7:.1;q<=h+.01;q+=(h-(pad?1.7:.1))/round(h/1.1))fieldBar(set,P(0,q),P(1,q),.014,net);for(let t=1;t<4;t++)fieldBar(set,P(t/4,pad?1.7:0),P(t/4,h),.011,net);
    const l=hypot(b[0]-a[0],b[1]-a[1]),f=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);solidPart(oblong(f,0,l,-.07,.07),min(y,Y)-.1,h+.1);
  }
}

// ---------- Stevenson-Pincince Field: Brown soccer and lacrosse. u runs from north to south, v from east to west.
const soccerField={x:672.4,z:-567.1,ux:.3006,uz:.9537,l:52.6,w:34.3};
function stevensonField(){
  const {x,z,ux,uz,l,w}=soccerField,pen=fieldPen(x,z,ux,uz),{at}=pen;
  lacrosseMarks(fieldPen(x,z,ux,uz,'#2c3d30',.06),50.3,54.9);soccerMarks(pen,2*l,2*w);
  // The block B in the middle and the name in both halves are read from the stand.
  for(const [k,color,lift] of [[4.1,'#f7f2e6',.05],[3.3,'#b8322c',.056],[2.4,'#33231f',.062]])turfWord(at,'B',0,0,10.4,0,1,k,color,lift);
  for(const s of [-1,1])for(const [k,color,lift] of [[1.3,'#f7f2e6',.064],[.85,'#2c2220',.07]])turfWord(at,'BROWN',s*34.5,s*22.6,3.6,0,1,k,color,lift,.42);
  const hu=57.6,hv=39.9,ring=[[-hu,-hv],[hu,-hv],[hu,hv],[-hu,hv]].map(p=>at(...p)),spots=[[-30,hv],[6,hv],[38,hv],[-hu,18],[hu,0],[0,-hv],[36,-hv]];
  fieldFence(ring,{gates:spots.map(p=>at(...p))});
  // The stand under the Center for Lacrosse and Soccer, and the low rows across the field.
  fieldStand(at,-24,31,42.6,9,{aisles:[-12.5,3.5,19.5],back:true});
  const f=axes(...at(0,-42.4),-ux,-uz);for(const u of [-26,-9,9,26])fieldStand(f,u-6,u+6,0,3,{rise:.3,deep:.7});
  for(const s of [-1,1]){teamShelter(at,s*15,36.9);sideBench(at,s*15+6.5,37.2,3.6)}
  // The table between the benches.
  const [X,Z]=at(0,37.4),y=elevation(X,Z),set=smallParts([X,Z]);prism(set,oblong(at,-2.4,2.4,36.95,37.7),y+.68,y+.76,'#e6e2d6');prism(set,oblong(at,-2.35,2.35,36.98,37.03),y+.05,y+.7,maroon);solidPart(oblong(at,-2.4,2.4,36.95,37.7),y,.76);
  for(const u of [-46,0,46])for(const [v,k] of [[41.2,1],[-41.4,-1]]){if(k>0&&!u)continue;lightMast(...at(u,v),...at(u*.6,0))}
  lightMast(...at(4,51.8),...at(0,0),27);
  const [bx,bz]=at(60.4,-29),turn=atan2(-ux,-uz);
  fieldBoard(bx,bz,turn,11,6.2,3,(c,W,H)=>{
    c.fillStyle='#3b1f18';c.fillRect(0,0,W,H);c.fillStyle='#b8322c';c.fillRect(0,H*.78,W,H*.22);c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#fbf5e6';c.font='bold '+H*.3+'px Georgia,serif';c.fillText('BROWN',W/2,H*.26);c.fillText('BEARS',W/2,H*.57);c.font='bold '+H*.1+'px Arial,sans-serif';c.fillText('STEVENSON-PINCINCE FIELD',W/2,H*.89,W*.92);
  },'B  BROWN  B');
  flagStaff(...at(61,-12),10,put=>{for(let i=0;i<7;i++)put(0,.1+i*.2,2.6,.1+(i+1)*.2,i%2?'#f4f0e6':'#b8322c');put(0,.1,1.1,.9,'#2f3f6b')});
  flagStaff(...at(61,-8),9,put=>{put(0,.1,2.4,1.5,'#4a2a20');put(.9,.4,1.5,1.2,'#f4f0e6')});
  keepClear(ring,3);
}
// Trees and lamps from the map stay off a field.
function keepClear(ring,pad=2){const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),p=ring.flat();for(let x=min(...xs);x<=max(...xs)+9;x+=9)for(let z=min(...zs);z<=max(...zs)+9;z+=9)if(insidePolygon(p,x,z)||ring.some((a,i)=>{const b=ring[(i+1)%ring.length];return segmentGap(x,z,[a[0],a[1],b[0],b[1]])<4}))kept.push([x,z,6.4+pad])}

// Berylson Family Fields: two football fields side by side.
function berylsonFields(){
  const p=pairsOf(footballTurf),l=hypot(37,114),ux=37/l,uz=114/l,[cx,cz]=[0,1].map(i=>p.reduce((a,q)=>a+q[i],0)/4),at=axes(cx,cz,ux,uz);
  for(const s of [-1,1])footballMarks(fieldPen(...at(0,s*26.6),ux,uz));
  // A walk runs along the west side, between the fence and the seats.
  const ring=oblong(at,-61.4,61.4,-57.4,53.4);fieldFence(ring,{gates:[at(-20,53.4),at(35,53.4)]});keepClear(ring);
  for(const [u,v] of [[-42,-60],[0,-60],[42,-60],[-42,60],[-19,60],[42,60]])lightMast(...at(u,v),...at(u*.7,0),26);
  fieldStand(at,-15,20,59.6,6,{rise:.3,aisles:[2.5]});
}
// Goldberger Family Field: field hockey on yellow-green turf with a red border.
function goldbergerField(){
  const p=pairsOf(hockeyTurf),mid=[0,1].map(i=>p.reduce((a,q)=>a+q[i],0)/4),dx=p[1][0]-p[2][0],dz=p[1][1]-p[2][1],L=hypot(dx,dz),W=hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),ux=dx/L,uz=dz/L,pen=fieldPen(...mid,ux,uz),{at}=pen;
  const l=L/2,w=W/2,e=5.6;for(const q of [[-l-e,l+e,-w-e,-w],[-l-e,l+e,w,w+e],[-l-e,-l,-w,w],[l,l+e,-w,w]])drape(oblong(at,...q).flat(),'street','#6e4541',.034);
  hockeyMarks(pen,L,W);
  const ring=oblong(at,-l-e-.6,l+e+.6,-w-e-.6,w+e+.6);fieldFence(ring,{gates:[at(-30,w+6),at(18,w+6),at(0,-w-6)]});keepClear(ring,1);
  for(const s of [-1,1])teamShelter(at,s*14,w+3.9,7);
  for(const u of [-34,34])for(const s of [-1,1])lightMast(...at(u,s*(w+7.6)),...at(u*.6,0),22);
  // Seats and a small dark press box against the wall of the field house.
  fieldStand(at,-14,14,w+7.2,4,{aisles:[0],rise:.32});const [x,z]=at(-19,w+9),y=elevation(x,z),set=largeParts([x,z]),q=oblong(at,-22,-16,w+7.6,w+10.2);
  prism(set,q,y-.2,y+4.6,'#2f3437');solidPart(q,y-.2,4.8);const [a,b]=[at(-16.3,w+7.6),at(-21.7,w+7.6)];wallPanel(set,b,a,y+2.7,y+4,'#a9c3cc',.05);wallPanel(set,b,a,y+.2,y+2.2,'#4a5154',.05);
}
// Attanasio Family Field at Murray Stadium: baseball. All of it is turf, the infield brown like dirt.
function murrayStadium(){
  const p=pairsOf(baseballTurf),green='#5b8f4b',brown='#7d5a44',inner=inset(baseballTurf,4.6);
  if(inner)triangles(inner,[],t=>drape(t.flat(),'street',green,.044));
  const {at}=diamond(779.5,-464,.96,.28,{lines:103,lawn:green,skin:brown,mound:brown,roof:'#dcd8cc',wall:'#7b3f33'});
  turfWord(at,'B',82,0,8,-1,0,2.2,'#f7f2e6',.066);turfWord(at,'B',82,0,8,-1,0,1.2,'#4a2a20',.074);
  // The word behind the plate, for those in the seats, and what stands on the padded wall there (Brown Athletics, 2024 and October 2026).
  turfWord(at,'BROWN',-6.3,0,1.45,-1,0,.46,'#f7f2e6',.066,.42);turfWord(at,'BROWN',-6.3,0,1.45,-1,0,.25,'#5a2a20',.074,.42);
  const pad=(a,w,h,draw)=>{
    // Where the way from the plate at this angle meets the wall.
    const [X,Z]=at(-cos(a),sin(a)),dx=X-779.5,dz=Z+464;eachEdge(p,(b,c)=>{
      const ex=c[0]-b[0],ez=c[1]-b[1],k=dx*ez-dz*ex,t=((b[0]-779.5)*ez-(b[1]+464)*ex)/k,u=((b[0]-779.5)*dz-(b[1]+464)*dx)/k;if(!(t>0&&t<40&&u>0&&u<1))return;
      let l=hypot(ex,ez),nx=ez/l,nz=-ex/l;if(nx*dx+nz*dz>0){nx=-nx;nz=-nz}const x=779.5+dx*t+nx*.09,z=-464+dz*t+nz*.09,g=group(campus,x,0,z,atan2(nx,nz));g.userData.base=0;
      sheetPlane(g,sheetFace(w*80,h*80,(c,W,H)=>{c.fillStyle='#2b3846';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';draw(c,W,H)}),0,elevation(x,z)+1.05,0,w,h);
    });
  };
  const slab=(c,W,H,t,k)=>{c.font='900 '+H*.8+'px Rockwell,Georgia,serif';for(const [e,o] of k){c.strokeStyle=o;c.lineWidth=e;c.strokeText(t,W/2,H*.55)}c.fillStyle='#5a2a20';c.fillText(t,W/2,H*.55)};
  pad(0,4.6,1.4,(c,W,H)=>slab(c,W,H,'BROWN',[[7,'#f4efe4']]));
  for(const s of [-1,1]){pad(s*.62,1.5,1.5,(c,W,H)=>slab(c,W,H,'B',[[17,'#c9342e'],[8,'#f4efe4']]));pad(s*.95,2.6,1.4,(c,W,H)=>{c.fillStyle='#f4efe4';c.font='bold '+H*.62+'px Georgia,serif';c.fillText('Ivy',W*.4,H*.5);for(let i=0;i<3;i++){c.beginPath();c.ellipse(W*(.76+i*.045),H*(.56-i*.09),W*.075,H*.05,-.9+i*.3,0,TAU);c.fill()}})}
  // Padded wall and net behind home, a taller fence round the outfield and yellow poles at the ends of the foul lines.
  backstop(at,14.6,-.72,.72,7.5,'#27324b');fieldFence(p,{h:2.1,color:'#2e3236',rail:'#23272a',gates:[[798,-411],[789,-483]],tone:(x,z,X,Z)=>((x+X)/2-779.5)*.96+((z+Z)/2+464)*.28<5&&'#2b3846'});keepClear(p);
  foulPoles(779.5,-464,.96,.28,103,9);
  // Brown chairs on both sides of the press box.
  for(const s of [-1,1]){const a=PI+s*.6,o=at(17*cos(a),17*sin(a)),n=[at(cos(a),sin(a)),at(0,0)].reduce((q,v)=>[q[0]-v[0],q[1]-v[1]]),f=axes(...o,n[1],-n[0]);fieldStand(f,-6,6,0,5,{seat:'#6b3a2c',chairs:true,aisles:[0],rise:.34})}
  const [x,z]=at(116,-26);fieldBoard(x,z,atan2(-.96,-.28)+.1,14,5.4,3.4,scoreFace('BROWN',['7','BALL','STRIKE','OUT']),'BROWN BASEBALL');
  for(const [u,v] of [[2,-34],[2,34],[55,-72],[55,72],[95.6,-56],[104,58]])lightMast(...at(u,v),...at(38,0),27);
}
function softballField(){
  const p=pairsOf(softballTurf),green='#5b8f4b',brown='#7d5a44',inner=inset(softballTurf,3.6);
  if(inner)triangles(inner,[],t=>drape(t.flat(),'street',green,.044));
  const {at,dugouts}=diamond(808.5,-278.5,.64,-.77,{side:18.29,pitch:13.11,arc:19.8,lines:60,skin:brown,mound:'#c7a57c',grass:false,bench:[5.8,9.4],roof:'#8f3e36',wall:'#5b5e5f'});
  turfWord(at,'B',48,0,6,-1,0,1.7,'#f7f2e6',.066);turfWord(at,'B',48,0,6,-1,0,.9,'#4a2a20',.074);
  backstop(at,9.2,-.8,.8,6);fieldFence(p,{h:1.7,rail:'#efc93d',gates:[[799.6,-311],[838,-270.7]],breaks:dugouts});keepClear(p,1);
  foulPoles(808.5,-278.5,.64,-.77,60.6,7.5);
  const [x,z]=at(60,-40);fieldBoard(x,z,atan2(-.64,.77)+.3,9,3.6,2.8,scoreFace('BROWN',['5','BALL','STRIKE','OUT']),'BROWN SOFTBALL');
}
// Varsity Tennis Courts: markCourts() in grounds.js draws the eight courts. High fences with dark cloth stand round them.
function varsityCourts(){
  const ring=pairsOf(tennisGround);fieldFence(ring,{h:3,cloth:.8,color:'#35513f',rail:'#2a2f2e',open:3,gates:ring.map((a,i)=>{const b=ring[(i+1)%ring.length];return [(a[0]+b[0])/2,(a[1]+b[1])/2]})});keepClear(ring,1);
}
// The schools next door: Moses Brown's turf and track, softball and baseball, and the fields of Hope High.
function schoolFields(){
  const turf=pairsOf(fieldNear('Campanella Field')),c=[0,1].map(i=>turf.reduce((a,q)=>a+q[i],0)/4),dx=turf[2][0]-turf[1][0],dz=turf[2][1]-turf[1][1],l=hypot(dx,dz);
  const pen=fieldPen(...c,dx/l,dz/l),k=min(1,(l-1)/109.73),squeezed={...pen,at:(u,v)=>pen.at(u*k,v*.97)};squeezed.line=(u,v,U,V,w=.13)=>groundLine(squeezed.at(u,v),squeezed.at(U,V),w,chalkWhite,.07);
  squeezed.box=(u,v,U,V,w)=>{for(const q of [[u,v,U,v],[U,v,U,V],[U,V,u,V],[u,V,u,v]])squeezed.line(...q,w)};footballMarks(squeezed);
  drape(ringOf(...c,5.2,20).flat(),'street','#f7f2e6',.078);drape(ringOf(...c,4.5,20).flat(),'street','#28406e',.084);
  // Lanes of both running tracks.
  for(const a of covers)if(a.k==='t')for(const h of a.holes)for(let i=0;i<=6;i++){const o=inset(h,-(.15+1.22*i));if(o)for(let j=0;j<o.length;j+=2){const m=(j+2)%o.length;groundLine([o[j],o[j+1]],[o[m],o[m+1]],.07,'#f2e7d8',.05)}}
  // Hope High plays football inside its track.
  const hope=covers.find(a=>a.k==='t'&&a.p[0]<200)?.holes[0],f=hope&&fitBox(hope);
  if(f){const u=(f.a+f.b)/2,v=(f.c+f.d)/2,wide=f.b-f.a>f.d-f.c,x=u*f.cx-v*f.cz,z=u*f.cz+v*f.cx;footballMarks(fieldPen(x,z,...(wide?[f.cx,f.cz]:[-f.cz,f.cx])))}
  const m=diamond(653.5,-720,.2,-.98,{side:18.29,pitch:13.11,arc:19.8,lines:46,grass:false,skin:'#c9a273',mound:'#c9a273',roof:'#5d6670',wall:'#8a8f90'});backstop(m.at,8.2,-.8,.8,4.6);
  const b=diamond(443,-909,-.83,.55,{lines:80,wall:'#8a8f90',roof:'#5d6670'});backstop(b.at,13,-.62,.62,5);
  const s=diamond(76,-1021,-.62,.78,{side:18.29,pitch:13.11,arc:18.3,lines:44,grass:false,skin:'#c9a273',mound:'#c9a273',bench:null,home:3});backstop(s.at,6.4,-.7,.7,4);
  const h=diamond(-36,-930,.42,-.91,{lines:58,bench:null});backstop(h.at,9,-.6,.6,4.4);
  // Moses Brown's grass field for soccer.
  const p=fieldNear('',398,-660),q=fitBox(p),u=(q.a+q.b)/2,v=(q.c+q.d)/2,long=q.b-q.a>q.d-q.c,L=max(q.b-q.a,q.d-q.c)-9,W=min(q.b-q.a,q.d-q.c)-9;
  soccerMarks(fieldPen(u*q.cx-v*q.cz,u*q.cz+v*q.cx,...(long?[q.cx,q.cz]:[-q.cz,q.cx])),min(L,100),min(W,60),{flags:false});
}
// Trees near the former edge of the map, where a street or walk of the eastern strip now runs.
const strayTrees=[[626.3,-1042,.3],[606.1,-1426.9,.3],[619.6,-1427.7,.3]];
function layFields(){kept.push(...strayTrees);stevensonField();berylsonFields();goldbergerField();murrayStadium();softballField();varsityCourts();schoolFields()}

// ---------- The buildings beside them
// The Center for Lacrosse and Soccer: a dark band of glass leans out over the stand; banners hang on the street side.
function lacrosseCenter(hall){
  const {trimSet,floor,levels,reach,top}=hall,wide=hall.q.map((a,i)=>[a,hall.q[(i+1)%hall.q.length]]).map(([a,b])=>({...edgeFrame(a,b),a,b})),east=wide.filter(f=>f.nx>.8).sort((a,b)=>b.l-a.l)[0],west=wide.filter(f=>f.nx<-.8).sort((a,b)=>b.l-a.l)[0];
  const q=[east.at(3,0),east.at(3,1.7),east.at(east.l-3,1.7),east.at(east.l-3,0)],low=levels[1]+1.5;
  prism(trimSet,q,low,reach-.2,'#34383b');skyTint.set('#26292b');roofFace(trimSet,q.map(([x,z])=>[x,low,z]),skyTint);solidPart(q,low,reach-low-.2).underside=.01;
  const [a,b]=[east.at(3.4,1.7),east.at(east.l-3.4,1.7)],n=16;wallPanel(trimSet,a,b,levels[2]+.4,top-.7,'#9fbcc6',.03);
  for(let k=0;k<=n;k++){const u=lerp(3.4,east.l-3.4,k/n);wallPanel(trimSet,east.at(u-.07,1.7),east.at(u+.07,1.7),levels[2]+.3,top-.6,'#26292b',.07)}
  const board=(f,u,out,y,w,h,text,ink,paper,up)=>{const [x,z]=f.at(u,out),g=group(campus,x,0,z,atan2(f.nx,f.nz));g.userData.base=0;sheetPlane(g,sheetFace(round(w*60),round(h*60),up?(c,W,H)=>{c.fillStyle=paper;c.fillRect(0,0,W,H);c.save();c.translate(W/2,H/2);c.rotate(-PI/2);c.fillStyle=ink;c.font='bold '+W*.62+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,W*.04,H*.9);c.restore()}:letter(text,ink,paper,'Arial,sans-serif',h*46)),0,y,.05,w,h)};
  const south=west.at(2,0)[1]>west.at(west.l-2,0)[1],from=d=>south?d:west.l-d;
  board(west,from(13),0,floor+7.4,1.7,7,'SOCCER','#fbf5e6','#5a2a20',true);board(west,from(west.l-5),0,floor+7.4,1.7,7,'LACROSSE','#fbf5e6','#5a2a20',true);
  // The canopy over the door carries the name.
  const u=from(7),c=[west.at(u-4.6,0),west.at(u-4.6,2.4),west.at(u+4.6,2.4),west.at(u+4.6,0)];prism(trimSet,c,floor+3.1,floor+3.9,'#34383b');solidPart(c,floor+3.1,.8).underside=.01;board(west,u,2.42,floor+3.5,9,.62,'CENTER FOR LACROSSE AND SOCCER','#f7f2e6','#34383b');
  roofBox(hall,{v:0,w:7,d:16,h:2.2,c:'#8e9293',wall:'seam'});
}
// Penner Field House: one great roof over an indoor field. It climbs from low eaves in the south to a ridge and falls a little
// to the north, where tall folded walls with raking glass stand in a zigzag. Along the west side goes a low glass lobby, and its
// roof runs on to the north as the canopy of the entrance, with a tapered pier under its corner.
const pennerRidge=.45,pennerRise=v=>v<pennerRidge?lerp(14.2,17.4,v/pennerRidge):lerp(17.4,8.7,(v-pennerRidge)/(1-pennerRidge));
const pennerPlan=[654.6,-490,665,-489.3,674.3,-402.5,664.6,-402.4,664.7,-401.3,655.3,-401.1,655.4,-399.7,645.8,-399.7,645.8,-398.7,626.5,-397.9,626.6,-396.8,616.7,-396.9,616.8,-395.9,606.3,-395.9,596.6,-483.6,606.7,-483.1,606.5,-484.8,616.2,-484.3,616,-485.8,635.4,-486.2,635.2,-488,645,-487.3,644.8,-489.1,654.7,-488.5];
function pennerHouse(hall){
  const {set,trimSet,q,floor,top,wall}=hall,l=hypot(9.3,86.8),sx=9.3/l,sz=86.8/l,along=([x,z])=>x*sx+z*sz,across=([x,z])=>x*sz-z*sx,lo=min(...q.map(along)),hi=max(...q.map(along)),share=p=>(along(p)-lo)/(hi-lo),up=p=>floor+pennerRise(share(p)),blue='#96a2ab';
  eachEdge(q,(a,b)=>{
    const m=hypot(b[0]-a[0],b[1]-a[1]);if(m<.05)return;const nx=(b[1]-a[1])/m,nz=(a[0]-b[0])/m,f=edgeFrame(a,b),cut=share(a)<pennerRidge!==share(b)<pennerRidge?[a,f.at(m*(pennerRidge-share(a))/(share(b)-share(a)),0),b]:[a,b];
    for(let i=0;i<cut.length-1;i++){const s=cut[i],e=cut[i+1];hallFace(set,[[e[0],top,e[1],m,0],[s[0],top,s[1],0,0],[s[0],up(s),s[1],0,up(s)-top],[e[0],up(e),e[1],m,up(e)-top]],blue,wallKinds.seam)}
    const P=(u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]};
    // A folded panel of the north wall has a tall raking slot of glass at its east end.
    if(nz<-.8&&m>5){const w=min(3.1,m*.34),y=up(b)-2.2,bench=elevation(...f.at(m*.55,.8));prism(trimSet,oblong(f.at,m*.22,m-w-.4,.1,.95),bench-.5,bench+.5,'#b9b5ab');solidPart(oblong(f.at,m*.22,m-w-.4,.1,.95),bench-.5,1);const c=(u,o,Y)=>P(m-u,o,Y);skyTint.set('#30424f');roofFace(trimSet,[c(w,.06,floor+.1),c(.15,.06,floor+.1),c(.15,.06,y)],skyTint);skyTint.set('#c4d2d6');for(const k of [.25,.5,.75]){const h=floor+(y-floor)*k,e=w-(w-.15)*k;roofFace(trimSet,[c(e,.1,h),c(.15,.1,h),c(.15,.1,h+.12),c(e,.1,h+.12)],skyTint)}}
    if(nx>.8&&m>40){
      // The name in dark fins high on the wall, and banners with a white edge: four towards the south, one by the corner.
      let s=-.44*m;for(const c of 'BROWN'){for(const g of turfGlyphs[c])for(let k=0;k<g.length-2;k+=2){const [a,b,A,B]=g.slice(k,k+4).map((t,i)=>t*5.6+(i%2?floor+5.6:s)),e=hypot(A-a,B-b),i=(B-b)/e*.42,j=(A-a)/e*.42,n=(A-a)/e*.34,o=(B-b)/e*.34;skyTint.set('#232a30');roofFace(trimSet,[P(-(a-n+i),.12,b-o-j),P(-(A+n+i),.12,B+o-j),P(-(A+n-i),.12,B+o+j),P(-(a-n-i),.12,b-o+j)],skyTint)}s+=glyphWide[c]*5.6+1.5}
      for(const u of [.065*m,.56*m,.64*m,.72*m,.8*m]){const y=floor+(u<9?5.4:4.2);wallPanel(trimSet,f.at(u-1.15,0),f.at(u+1.15,0),y,y+5,'#ece7dc',.1);wallPanel(trimSet,f.at(u-.92,0),f.at(u+.92,0),y+.24,y+4.76,'#5a2a20',.13);wallPanel(trimSet,f.at(u-.55,0),f.at(u+.55,0),y+1.7,y+3.2,'#c9b9a4',.15)}
      // At its foot black brick under a pale ledge, with a glazed roll-up door, a door beside it and lamps on the wall (photograph of
      // February 2026).
      hallWall(set,f.at(0,.07),f.at(m,.07),floor-4.4,floor+.02,'#35343a',1);prism(trimSet,oblong(f.at,0,m,.05,.24),floor+.02,floor+.14,'#cfd3d3');
      const y=elevation(...f.at(11.5,1))+.02,pane=(u,U,a,b,c,v)=>wallPanel(trimSet,f.at(u,0),f.at(U,0),y+a,y+b,c,v);
      pane(8.6,14.6,0,3,'#17191c',.1);pane(9,10.2,.1,2.35,'#5f7276',.13);pane(9,10.2,2.45,2.9,'#c9a86a',.13);for(let i=0;i<5;i++)pane(11.6,14.2,.12+i*.55,.6+i*.55,i%2?'#6b7d7e':'#8d8a68',.13);pane(12.85,12.95,.1,2.85,'#17191c',.15);
      for(const u of [7.6,15.6,22,30,38,46,54,62,70])prism(trimSet,oblong(f.at,u-.14,u+.14,.07,.36),floor-1.15,floor-.95,'#1f2225'),prism(trimSet,oblong(f.at,u-.1,u+.1,.1,.32),floor-1.2,floor-1.15,'#ffe2a0');
      // The glass of the corner stands on this side too, wide at the foot and cut by dark bars.
      const top=up(a)-1.6,low=floor-3,wide=v=>4.2*(1-v),cut=(v,u)=>P(u,.1,lerp(low,top,v));skyTint.set('#17191c');roofFace(trimSet,[cut(0,4.6),cut(0,0),cut(1.04,0)].map(p=>p),skyTint);
      for(let i=0;i<5;i++){const v=i/5+.012,V=(i+1)/5-.008,n=max(1,4-i);for(let k=0;k<n;k++){const e=(q,t)=>P(wide(q)*t,.14,lerp(low,top,q));skyTint.set(i<2?'#b9ad7c':i<4?'#9db4b6':'#c3d4d6');roofFace(trimSet,[e(v,(k+.96)/n),e(v,(k+.06)/n),e(V,(k+.06)/n),e(V,(k+.96)/n)],skyTint)}}
    }
  });
  // The roof follows the outline in both slopes.
  for(const t of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))for(const s of [-1,1]){
    const ridge=lo+pennerRidge*(hi-lo),p=clipBy(t.flatMap(i=>q[i]),s*sx,s*sz,s*ridge);if(p.length<6)continue;
    skyTint.set(s>0?'#d5d8d6':'#e6e7e2');roofFace(trimSet,pairsOf(p).map(c=>[c[0],up(c)+.05,c[1]]),skyTint);
  }
  for(let k=0;k<6;k++){
    const a=lo+(hi-lo)*k/6,b=lo+(hi-lo)*(k+1)/6,p=clipBy(clipBy(q.flat(),sx,sz,b),-sx,-sz,-a);if(p.length>=6)skyWall(pairsOf(p),wall.base,floor+pennerRise(k===2?pennerRidge:(k+.5)/6),'Penner Field House');
  }
  // The lobby and the canopy: u runs from the pier in the north to the south end, v outward from the tall wall's foot.
  const k=northKit(hall),f=northWall([596.4,-420.5],[588.5,-483]),n=-f.l/2,s=f.l/2,m=n+15,lid=floor+5.9,soffit=floor+5.2,steel='#8794a0',glass=(p,q,y=soffit)=>hallWall(set,p,q,floor-.6,y,'#3c464b',0,{...paneOf('curtain',y-floor,1.8,'#2a3036',{},{}),count:max(1,round(hypot(q[0]-p[0],q[1]-p[1])/1.8))},floor);
  glass(f(s,0),f(m,0));glass(f(m,0),f(m,-7.4));glass(f(m,-7.55),f(n,-7.95));k.box(f,n,s,-7.9,.25,soffit,lid,steel);
  k.poly(f,[[n,-7.9,lid],[n+3,.25,lid],[n,.25,lid+.9]],steel);k.poly(f,[[n,-7.9,lid],[n,.25,lid+.9],[n,.25,soffit],[n,-7.9,soffit]].reverse(),steel);k.poly(f,[[n,.27,lid-.01],[n+14,.27,lid-.01],[n,.27,lid+.9]],steel);k.poly(f,[[n,-7.9,lid+.01],[n,.25,lid+.9],[n+14,.25,lid+.01]],steel);
  skyTint.set('#a9774c');roofFace(trimSet,[[n,-7.9],[m,-7.9],[m,.2],[n,.2]].map(([u,v])=>{const [x,z]=f(u,v);return [x,soffit-.02,z]}),skyTint);
  partWall(k.area(f,m,s,-7.4,0),wall.base,lid,'Penner Field House');k.over(k.area(f,n,m,-7.6,.25),soffit-.05,lid);
  // The pier, wide at the top, with the name on it.
  const g=northFace(...f(n,-3.85),-.126,-.992),low=elevation(...g(3,0))-.3,quad=(v,c)=>k.poly(g,[[2.5,v,low],[3.9,v,low],[3.9,v,soffit+.1],[.9,v,soffit+.1]],c);quad(.03,steel);quad(-.75,'#7d8994');
  k.poly(g,[[2.5,.03,low],[2.5,-.75,low],[.9,-.75,soffit+.1],[.9,.03,soffit+.1]],'#7d8994');k.poly(g,[[3.9,.03,low],[3.9,-.75,low],[3.9,-.75,soffit+.1],[3.9,.03,soffit+.1]],'#8c98a3');k.solid(k.area(g,2.3,3.9,-.75,0),low,soffit);
  k.sign(g,2.75,floor+4.1,2,1.5,240,180,(c,w,h)=>{c.fillStyle=steel;c.fillRect(0,0,w,h);c.fillStyle='#f4f3ee';c.font='bold 40px Arial,sans-serif';c.textBaseline='middle';['PENNER','FIELD','HOUSE'].forEach((t,i)=>c.fillText(t,24,36+i*52))},.06);
  const e=northFace(...f(m,-3.7),-.126,-.992);hall.porch=k.door(e,0,floor,{v:.1,kind:'glass',w:4.4,h:2.9,color:'#23282c',canopy:false});kept.push([...e(0,5),4],[...e(0,14),3]);
}

// The trees of the map's eastern strip. They come after everything else, with a seed of their own, so that nothing on
// the rest of the campus moves.
function plantEast(open){
  const was=seed;seed=1979;
  for(const [k,list] of Object.entries(campusData.east)){const p=unpack(list);for(let i=0;i<p.length;i+=2)if(open(p[i],p[i+1],.8)&&!onWay(p[i],p[i+1],.4))tree(p[i],p[i+1],k==='t'?rnd(.72,1.02):rnd(.5,.85),undefined,rnd()<.4)}
  seed=was;
}

// ---------- A ball on Stevenson-Pincince Field. Bruno kicks it by running into it, and it counts when it goes in.
const ballSize=.2;
function makeKickabout(){
  const {x,z,ux,uz,l,w}=soccerField,at=axes(x,z,ux,uz),ball=group(dynamic),shadow=shade(dynamic,0,0,.55,.55,.05),b={u:0,v:0,y:ballSize,vu:0,vv:0,vy:0,goals:0,scored:0,told:false,ball};
  mesh(ball,form('kickBall',()=>new T.IcosahedronGeometry(1,2)),'#fbf8ef',0,0,0,ballSize,ballSize,ballSize);
  for(let i=0;i<12;i++){const y=1-(i+.5)/6,r=sqrt(1-y*y),a=i*2.4,m=mesh(ball,form('kickPatch',()=>new T.CircleGeometry(.36,5)),'#2c2624',r*cos(a)*ballSize*.985,y*ballSize*.985,r*sin(a)*ballSize*.985,ballSize,ballSize,ballSize);m.lookAt(m.position.clone().multiplyScalar(2).add(ball.position))}
  fuse(ball);let last=0;
  const rest=()=>Object.assign(b,{u:0,v:0,y:ballSize,vu:0,vv:0,vy:0,scored:0});
  function tick(){
    const dt=clamp(state.time-last,0,.05);last=state.time;
    const dx=player.x-x,dz=player.z-z,near=!state.activity&&hypot(dx,dz)<110;ball.visible=shadow.visible=near;if(!near){if(b.u||b.v)rest();return}
    const pu=dx*ux+dz*uz,pv=dz*ux-dx*uz;
    if(!b.told&&!state.panel&&abs(pu)<l&&abs(pv)<w){b.told=true;toast('Run into the ball to kick it','paw',3000)}
    // A kick: along the way Bruno goes, mostly, and up when he is fast.
    const gap=hypot(b.u-pu,b.v-pv),reach=radii[state.mode===SWING?0:state.mode]+ballSize,speed=hypot(player.vx,player.vz);
    if(gap<reach&&abs(player.y+.4-b.y)<1.2&&!b.scored){
      const su=(player.vx*ux+player.vz*uz),sv=(player.vz*ux-player.vx*uz),nu=gap>.01?(b.u-pu)/gap:0,nv=gap>.01?(b.v-pv)/gap:0;b.u=pu+nu*reach;b.v=pv+nv*reach;
      if(speed>.6&&su*nu+sv*nv>0){const k=1.5*speed+2.5,mu=su/speed*.75+nu*.25,mv=sv/speed*.75+nv*.25,m=hypot(mu,mv)||1;b.vu=mu/m*k;b.vv=mv/m*k;b.vy=min(4.4,speed*.42);note(118,.12,0,'triangle',.14)}
      else{b.vu=nu*1.2;b.vv=nv*1.2}
    }
    const was=b.u;b.vy-=9.81*dt;b.u+=b.vu*dt;b.v+=b.vv*dt;b.y+=b.vy*dt;
    if(b.y<ballSize){b.y=ballSize;b.vy=b.vy<-1.4?-b.vy*.52:0}
    const drag=Math.exp(-dt*(b.y>ballSize+.02?.12:.85));b.vu*=drag;b.vv*=drag;if(b.vy===0&&hypot(b.vu,b.vv)<.12)b.vu=b.vv=0;
    // The goals: posts and bar send it back, the net holds it.
    if(!b.scored&&abs(was)<l&&abs(b.u)>=l&&abs(b.v)<3.86&&b.y<2.7){
      if(abs(b.v)<3.5&&b.y<2.34){
        b.scored=state.time;b.goals++;fx('stamp');toast(b.goals===1?'Goal!':'Goal! That makes '+b.goals,'star',2400);
      }else{b.u=was;b.vu*=-.6;fx('miss')}
    }
    if(b.scored){
      const s=sign0(b.u);if(abs(b.u)>l+1.4){b.u=s*(l+1.4);b.vu*=-.1;b.vv*=.3}if(abs(b.u)<l+.2&&s*b.vu<0){b.u=s*(l+.2);b.vu=0}if(abs(b.v)>3.4){b.v=sign0(b.v)*3.4;b.vv=0}
      if(state.time-b.scored>2.6)rest();
    }
    // The fence keeps it in.
    if(abs(b.u)>57.2){b.u=sign0(b.u)*57.2;b.vu*=-.5}if(abs(b.v)>39.5){b.v=sign0(b.v)*39.5;b.vv*=-.5}
    const [X,Z]=at(b.u,b.v),y=elevation(X,Z),wu=b.vu*ux-b.vv*uz,wv=b.vu*uz+b.vv*ux,roll=hypot(wu,wv);
    ball.position.set(X,y+b.y,Z);if(roll>.01)ball.rotateOnWorldAxis(slopeV.set(wv/roll,0,-wu/roll),roll*dt/ballSize);
    shadow.position.set(X,y+.09,Z);
  }
  return Object.assign(b,{tick,rest});
}
let kickabout;
