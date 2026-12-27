// The iron fence around the front campus and its gates. The fence was put up from 1903 on, one section for each class
// that gave one: iron between brick piers, on a low granite base. Where it runs and where it opens is from the map.
// All ironwork is one see-through surface with one sheet of drawings; stone and brick go into the city's own surfaces.
const ironSheet=[2048,1024];
// Drawings on the sheet: [x, y, width, height] in pixels, then width and height in metres. Mirrored ones are a half.
const ironTiles={
  rail:[32,8,512,384,2.08,1.56],crest:[560,8,236,516,.96,2.1],jnb:[812,8,276,893,1.45,4.7],arch:[1100,8,465,225,3.1,1.5],
  leaf:[1100,360,527,650,4.02,4.96],goddard:[1640,8,212,500,1.7,4],side:[1868,8,172,570,1.52,5.04],over:[8,664,533,351,4.1,2.7],arms:[1650,540,150,150,1,1]};
// Class years on the shields. The other sections have a plain shield.
const classYears=['','1885','1786','1907','1923','1924','1929','1932','1934','1872','1887'];
classYears.forEach((y,i)=>ironTiles['year'+y]=[8+i%6*92,408+floor(i/6)*92,84,84,1,1]);
const ironInk='#2a2f33';
// A curl of iron from one point to another: round at both ends, `bend` to the side; `s` turns the second end the other way.
function ironCurl(c,x,y,X,Y,bend=1,s=1){
  const p=[[0,0]],n=64;let a=0,u=0,v=0;
  for(let i=0;i<n;i++){const t=(i+.5)/n*2-1;a+=(1.4+52*abs(t)**3.4)*(t<0?1:s)*bend/n;u+=cos(a)/n;v+=sin(a)/n;p.push([u,v])}
  const [b,d]=[p[14],p[50]],l=(d[0]-b[0])**2+(d[1]-b[1])**2,e=((X-x)*(d[0]-b[0])+(Y-y)*(d[1]-b[1]))/l,f=((Y-y)*(d[0]-b[0])-(X-x)*(d[1]-b[1]))/l;
  c.beginPath();for(const [q,r] of p)c.lineTo(x+(q-b[0])*e-(r-b[1])*f,y+(q-b[0])*f+(r-b[1])*e);c.stroke();
}
// The sheet at one step of size. Far away there are fewer and thicker bars, so that the fence doesn't fade out.
function drawIron(c,k){
  const least=2**k*1.45,skip=2**max(0,k-2),T=ironTiles;
  c.fillStyle=c.strokeStyle=ironInk;c.lineCap=c.lineJoin='round';
  const w=t=>max(t,least),bar=(x,y,l,h,t)=>{const a=w(t);if(l>h)c.fillRect(x,y-a/2,l,a);else c.fillRect(x-a/2,y,a,h)};
  const on=(name,f,flip=false)=>{const [x,y,l,h,L]=T[name];c.save();c.beginPath();c.rect(x-(name==='rail'?24:4),y-4,l+(name==='rail'?48:8),h+8);c.clip();c.translate(x,y);c.scale(l/L,l/L);unit=l/L;f(h/l*L,L);c.restore()};
  let unit=1;const pen=t=>c.lineWidth=max(t*1.25,least/unit),rod=(x,y,X,Y,t=.024)=>{pen(t);c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
  const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,max(r,least/unit*.6),0,TAU);c.fill()},loop=(x,y,r,t=.022)=>{pen(t);c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()};
  const curl=(x,y,X,Y,b=1,s=1,t=.024)=>{pen(t);ironCurl(c,x,y,X,Y,b,s)};
  const spear=(x,y,r=.03)=>{if(k>3)return;c.beginPath();c.moveTo(x,y);c.lineTo(x+r,y+r*2.4);c.lineTo(x,y+r*3.6);c.lineTo(x-r,y+r*2.4);c.fill()};
  // Pickets, two rails near the top, one at the foot and short bars between the pickets.
  const pickets=(from,to,top,foot,low)=>{for(let i=from;i<to;i++)if((i+64)%skip===0){const x=(i+.5)*.13;rod(x,top+.06,x,foot,k>1?.033*skip:.024);spear(x,top)}
    if(low&&k<3)for(let i=from;i<to;i++){const x=(i+1)*.13;rod(x,foot-low,x,foot,.02);spear(x,foot-low-.05,.024)}};
  on('rail',h=>{pickets(-2,18,0,h,.4);for(const y of [.24,.37,h-.36,h-.05])rod(-1,y,3.2,y,.036)});
  on('crest',(h,L)=>{
    const m=L/2,y=.66;for(const x of [.05,L-.05]){rod(x,.46,x,h,.05);dot(x,.4,.045);dot(x,.32,.02)}
    for(let i=1;i<7;i++)if(k<3){const x=.05+i*(L-.1)/7;rod(x,1.02,x,h);if(i<7)rod(x+.06,h-.4,x+.06,h,.02)}
    for(const q of [h-1.56+.37,h-.36,h-.05])rod(0,q,L,q,.036);
    dot(m,y,.2);loop(m,y,.225,.03);
    for(const s of [-1,1]){curl(m+s*.12,.4,m+s*.4,.62,s,1);curl(m+s*.4,.7,m+s*.16,.94,s,1);curl(m+s*.03,.14,m+s*.17,.4,s,-1);curl(m+s*.24,.3,m+s*.4,.44,s,-1)}
    rod(m,.06,m,.46,.034);dot(m,.06,.04);rod(m,.9,m,h,.034);
  });
  // One half of the tall frame between the stone piers of the Brown Street gate.
  on('jnb',(h,L)=>{
    for(const x of [.03,.3]){rod(x,1.9,x,h,.04)}for(let y=1.95;y<h-.1;y+=.3){loop(.165,y+.15,.085);curl(.07,y+.02,.26,y+.28,y*10%2>1?1:-1,-1,.018)}
    for(const y of [1.12,1.22,1.86])rod(0,y,L+.1,y,.045);
    for(let x=.12;x<L;x+=.34){curl(x-.05,1.3,x+.2,1.78,1,-1);curl(x+.28,1.78,x+.06,1.3,1,-1);dot(x+.12,1.54,.03)}
    // Scrolls rise in steps to a leaf at the middle.
    curl(.1,1.06,.42,.82,-1,1);curl(.42,1.06,.72,.62,-1,1);curl(.72,1.04,1.06,.5,-1,1);curl(1.02,1.04,1.36,.42,-1,1);curl(1.12,.62,1.4,.24,-1,-1);
    rod(.5,1.1,.5,.62,.03);dot(.5,.56,.05);rod(1,1.1,1,.4,.03);dot(1,.34,.05);rod(L,1.2,L,.12,.05);dot(L,.1,.07);dot(L,.34,.1);
    curl(.55,1.06,.9,.86,1,-1);curl(1.1,1.06,1.42,.84,1,-1);
  });
  // The low arch over a small gate, with room for a plate.
  on('arch',(h,L)=>{
    const m=L/2,bow=(r,t)=>{pen(t);c.beginPath();for(let i=0;i<=20;i++){const x=i/20*2-1;c.lineTo(m+x*m,h-.06-r-(.62)*(1-x*x))}c.stroke()};
    bow(0,.045);bow(.2,.045);for(let i=0;i<17;i++){const x=(i+.5)/17*2-1;if(i%skip===0)loop(m+x*m,h-.16-.62*(1-x*x),.062,.02)}
    for(const s of [-1,1]){curl(m+s*.3,h-1.2,m+s*.62,h-.82,s,-1);curl(m+s*.66,h-.98,m+s*1.16,h-.66,s,-1);curl(m+s*1.04,h-.72,m+s*1.42,h-.42,s,-1);curl(m+s*.06,.08,m+s*.27,.42,s,-1)}
    c.save();c.translate(m,h-1.02);c.scale(1.35,1);dot(0,0,.23);c.restore();rod(m,.03,m,.3,.03);dot(m,.05,.045);
  });
  // A tall leaf of the Goddard gate, full of scrolls, stepped at the top.
  on('goddard',(h,L)=>{
    for(const x of [.04,.3,L-.3,L-.04])rod(x,x<.1?.1:.62,x,h,.044);for(const y of [.95,1.1,h-.9,h-.78,h-.05])rod(0,y,L,y,.044);
    for(let y=1.2;y<h-1;y+=.36)for(const x of [.05,L-.29])curl(x+.02,y,x+.22,y+.3,1,-1,.018);
    for(let i=0;i<8;i++)if(i%min(4,skip)===0)rod(.38+i*.134,1.1,.38+i*.134,h-.9,.022);for(let i=0;i<13;i++)if(i%min(4,skip)===0)rod(.04+i*.135,h-.78,.04+i*.135,h,.022);
    loop(L/2,2.02,.3,.03);loop(L/2,2.02,.2);for(const s of [-1,1]){curl(L/2+s*.05,1.2,L/2+s*.26,1.64,s,-1);curl(L/2+s*.05,2.86,L/2+s*.26,2.4,-s,-1)}
    curl(.08,.9,.42,.5,-1,1);curl(.4,.9,.84,.32,-1,1);curl(.9,.9,1.24,.36,1,-1);curl(1.24,.92,1.6,.6,1,1);rod(.06,.1,.06,.9,.05);dot(.06,.1,.05);curl(.1,.6,.36,.16,1,-1);
  });
  // One leaf of the Van Wickle Gates: its top rises to the middle, on the right of the drawing.
  on('leaf',(h,L)=>{
    const top=x=>.05+.62*(1-x/L)**2,bow=(d,t)=>{pen(t);c.beginPath();for(let i=0;i<=16;i++)c.lineTo(L*i/16,top(L*i/16)+d);c.stroke()};
    for(const x of [.05,.44,L-.05])rod(x,top(x),x,h,.075);for(const d of [0,.13,.42])bow(d,d?.04:.075);
    for(let x=.62;x<L-.1;x+=.29)loop(x+.05,top(x+.05)+.275,.1);
    for(const y of [h-1.32,h-1.2,h-.62,h-.05])rod(0,y,L,y,.05);
    for(let i=0;i<26;i++)if(i%skip===0){const x=.52+i*.133;if(x<L-.1){rod(x,top(x)+.42,x,h-1.32,.026);if(k<4)rod(x,h-.62,x,h,.024)}}
    if(k<3)for(let i=0;i<25;i++){const x=.585+i*.133;if(x<L-.1)rod(x,h-.36,x,h,.022)}
    for(let x=.5;x<L-.3;x+=.44){curl(x,h-1.14,x+.2,h-.68,1,-1);curl(x+.42,h-1.14,x+.22,h-.68,-1,-1)}
    for(let y=.86;y<h-1.4;y+=.42){loop(.245,y+.2,.11);curl(.12,y,.37,y+.4,1,-1)}for(let y=h-1.12;y<h-.7;y+=.24)loop(.245,y+.1,.09);
    // The wreath of scrolls in the middle of the leaf, and the lock.
    const x=2.3,y=2.3;loop(x,y,.36,.034);loop(x,y,.24);dot(x,y,.1);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,s=sin(a),q=cos(a);curl(x+s*.4,y-q*.4,x+s*.86,y-q*.95,i%2?1:-1,-1,.03)}
    for(const s of [-1,1]){curl(x+s*.06,y-.42,x+s*.24,y-1.05,s,-1,.03);curl(x+s*.06,y+.42,x+s*.24,y+1.02,-s,-1,.03)}
    dot(L-.16,h-1.9,.11);
  });
  // One half of a side gate: an open pilaster, a lintel and the scrolls above it.
  on('side',(h,L)=>{
    for(const x of [.03,.27])rod(x,1.5,x,h,.044);for(let y=1.6;y<h-.2;y+=.36){loop(.15,y+.18,.08);curl(.06,y+.02,.24,y+.33,1,-1,.018)}
    for(const y of [1.2,1.3,1.52])rod(0,y,L+.05,y,.044);for(let x=.36;x<L;x+=.21)loop(x,1.41,.07,.02);
    curl(.1,1.16,.46,.86,-1,1);curl(.42,1.16,.86,.6,-1,1);curl(.82,1.16,1.3,.42,-1,1);curl(.98,.66,1.4,.3,-1,-1);rod(.06,1.2,.06,.8,.04);dot(.06,.76,.05);rod(L,1.2,L,.3,.04);
  });
  // The scrolls above the center gates, as far as the shield in the middle.
  on('over',(h,L)=>{
    const foot=x=>h-.05-.62*(1-(1-x/L)**2),bow=(d,t)=>{pen(t);c.beginPath();for(let i=0;i<=16;i++)c.lineTo(L*i/16,foot(L*i/16)-d);c.stroke()};
    bow(0,.075);bow(.16,.04);for(let x=.14;x<L;x+=.21)loop(x,foot(x)-.08,.055,.018);
    rod(.06,h,.06,h-.75,.05);dot(.06,h-.8,.07);curl(.12,h-.22,.5,h-.62,-1,1,.034);
    for(const [x,r] of [[.62,.42],[1.12,.56],[1.7,.72],[2.36,.9]]){const y=foot(x)-.18;curl(x,y,x+r*.9,y-r*.62,-1,1,.036);curl(x+r*.3,y-r*.1,x+r*.75,y-r*.36,1,-1,.024)}
    curl(2.5,foot(2.5)-.9,3.24,foot(2.5)-1.2,-1,-1,.034);curl(3,foot(3)-.25,3.5,foot(3)-.62,1,1,.034);curl(3.2,.92,3.62,.42,-1,-1,.034);curl(3.62,.52,3.96,.14,-1,-1,.03);
    loop(L,1.02,.56,.06);dot(L,1.02,.5);rod(L,1.6,L,h,.05);for(const x of [3.5,3.8])rod(x,1.45,x,foot(x)-.1,.03);dot(L,.14,.12);rod(L,.1,L,.5,.05);
  });
  // The arms of the university: a red cross and four open books.
  on('arms',()=>{
    dot(.5,.5,.5);c.fillStyle='#f3ecdc';c.beginPath();c.arc(.5,.5,.42,0,TAU);c.fill();
    c.fillStyle='#b3262d';c.fillRect(.43,.2,.14,.6);c.fillRect(.24,.42,.52,.14);c.strokeStyle='#3a2f2b';pen(.014);
    c.beginPath();c.moveTo(.22,.2);c.lineTo(.78,.2);c.lineTo(.78,.56);c.quadraticCurveTo(.74,.76,.5,.84);c.quadraticCurveTo(.26,.76,.22,.56);c.closePath();c.stroke();
    if(k<3){c.fillStyle='#4b3f38';for(const x of [.27,.6])for(const y of [.27,.61])c.fillRect(x,y,.13,.09);c.fillStyle='#f3ecdc';for(const x of [.282,.612])for(const y of [.282,.622])c.fillRect(x,y,.105,.065)}
    c.fillStyle=c.strokeStyle=ironInk;
  });
  for(const y of classYears)on('year'+y,()=>{
    dot(.5,.5,.5);loop(.5,.5,.44,.05);c.strokeStyle=c.fillStyle='#b9b4a4';loop(.5,.5,.4,.022);
    if(!y){pen(.05);c.beginPath();c.moveTo(.32,.3);c.lineTo(.68,.3);c.lineTo(.68,.54);c.quadraticCurveTo(.66,.68,.5,.76);c.quadraticCurveTo(.34,.68,.32,.54);c.closePath();c.stroke();c.fillRect(.47,.3,.06,.44);c.fillRect(.33,.44,.34,.06)}
    else if(k<4){c.font='bold .29px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.save();c.scale(1,1.2);c.fillText(y,.5,.43,.7);c.restore()}
    c.fillStyle=c.strokeStyle=ironInk;
  });
}
function ironTexture(){
  const [w,h]=ironSheet,levels=[];
  for(let k=0;w>>k||h>>k;k++)levels.push(texture(max(1,w>>k),max(1,h>>k),c=>{c.scale(1/2**k,1/2**k);drawIron(c,k)}).image);
  const map=new T.CanvasTexture(levels[0]);map.mipmaps=levels;map.generateMipmaps=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());
  return map;
}
// alphaToCoverage smooths the edges of the bars with the picture's own antialiasing.
const ironMat=persistent('#ffffff',{map:ironTexture(),alphaTest:.34,alphaToCoverage:true,side:T.DoubleSide});

// ---------- Pieces
const ironSet=(x,z)=>surface(chunkAt(x,z),'iron');
// A drawing upright from a to b ([x, z] points), its foot at ya and yb; `u` is the part of its width to use.
function ironPane(name,a,b,ya,yb=ya,h=ironTiles[name][5],u=[0,1],set=ironSet(a[0],a[1])){
  const [X,Y,w,H]=ironTiles[name],l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,nz=(a[0]-b[0])/l,[W,V]=ironSheet;
  const s=(X+u[0]*w)/W,t=(X+u[1]*w)/W,low=1-(Y+H)/V,top=1-Y/V;
  for(const [p,y,q,v] of [[a,ya,s,low],[b,yb+h,t,top],[b,yb,t,low],[a,ya,s,low],[a,ya+h,s,top],[b,yb+h,t,top]]){set.pos.push(p[0],y,p[1]);set.nor.push(nx*.9,.42,nz*.9);set.uv.push(q,v)}
}
// Two mirrored halves that meet in the middle of a and b.
function ironPair(name,a,b,y,h){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];ironPane(name,a,m,y,y,h);ironPane(name,b,m,y,y,h)}
const stoneSet=(x,z)=>surface(chunkAt(x,z),'roof');
// A block that also shows its underside.
function capStone(set,q,low,top,color){prism(set,q,low,top,color);roofFace(set,[...q].reverse().map(([x,z])=>[x,low,z]),skyTint)}
const squareAt=(at,u,v,r,d=r)=>oblong(at,u-r,u+r,v-d,v+d);
// Something solid: an outline from `low` up to `top`. Too high to hop over, low enough to glide over.
const railWalls=[];
function ironWall(q,low,top,name=''){
  const wall=solidPoly(new Float32Array(q.flat()),top-low,low);wall.placed=true;wall.name=name;if(!world.ready)addWall(wall);railWalls.push(wall);return wall;
}
const footOf=q=>min(...q.map(p=>elevation(...p)));
const pierBrick='#9d4634',pierStone='#d8cbb4',graniteBase='#b7aea0',limeStone='#ddd5c3';
// A brick pier `r` from its middle to each side and `h` high, on a stone foot and under a stone cap.
function brickPier(at,u,v,r,h,top='flat',{base=.34,cap=.3,name=''}={}){
  const [x,z]=at(u,v),q=squareAt(at,u,v,r),set=stoneSet(x,z),g=elevation(x,z),low=min(footOf(squareAt(at,u,v,r+.1)),g)-.35,y=g+h,s=r/.5;
  prism(set,squareAt(at,u,v,r+.08),low,g+base,graniteBase);
  eachEdge(q,(a,b)=>hallWall(hallSurface(x,z),a,b,g+base,y-cap,pierBrick,1));
  capStone(set,squareAt(at,u,v,r+.1),y-cap,y-cap*.45,pierStone);prism(set,squareAt(at,u,v,r+.02),y-cap*.45,y,pierStone);
  if(top==='flat')taper(set,squareAt(at,u,v,r+.02),y,y+.09,.35,pierStone);
  if(top==='hip')taper(set,squareAt(at,u,v,r+.06),y,y+.42*s,.03,pierStone);
  if(top==='ball')lathe(set,x,z,[[.2*s,y],[.13*s,y+.07*s],[.16*s,y+.13*s],[.3*s,y+.25*s],[.36*s,y+.44*s],[.3*s,y+.63*s],[.12*s,y+.76*s],[0,y+.79*s]],8,[pierStone]);
  if(top==='urn')lathe(set,x,z,[[.22*s,y],[.1*s,y+.1*s],[.12*s,y+.2*s],[.32*s,y+.42*s],[.38*s,y+.72*s],[.27*s,y+.8*s],[.33*s,y+.88*s],[.12*s,y+1*s],[.06*s,y+1.16*s],[0,y+1.2*s]],8,[pierStone]);
  ironWall(squareAt(at,u,v,r+.05),low,min(y,g+2.5)>g+2.4?y:g+min(h,2.45),name);return y;
}
// The fence along a line of [x, z] points, with a pier wherever two sections meet. `open` leaves out the first or last pier.
const fenceSection=6.4,fencePier=.31,fenceLines=[];
function ironFence(pts,[first=true,last=true]=[],years={}){
  fenceLines.push(pts.flat());let number=0;
  for(let i=0;i<pts.length-1;i++){
    const [a,b]=[pts[i],pts[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/fenceSection)),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);
    for(let k=0;k<=n;k++){
      const start=!i&&!k,end=i===pts.length-2&&k===n;
      if(k<n){
        const from=l*k/n+(start&&!first?0:fencePier),to=l*(k+1)/n-(i===pts.length-2&&k===n-1&&!last?0:fencePier);
        if(to-from>.25)fenceBay(at,from,to,years[number++]??'');
      }
      if(start&&!first||end&&!last||k===n&&!end)continue;
      brickPier(at,l*k/n,0,fencePier,2.12);
    }
  }
}
function fenceBay(at,from,to,year){
  const l=to-from,crest=l>3.4?ironTiles.crest[4]:0,parts=[],mid=(from+to)/2,cut=(a,b)=>{const m=Math.ceil((b-a)/2.08-.02);for(let i=0;i<m;i++)parts.push(['rail',lerp(a,b,i/m),lerp(a,b,(i+1)/m)])};
  if(crest){cut(from,mid-crest/2);parts.push(['crest',mid-crest/2,mid+crest/2]);cut(mid+crest/2,to)}else cut(from,to);
  const base=.24,[X,Z]=at(mid,0),stone=stoneSet(X,Z),p=(u,v,y)=>{const [x,z]=at(u,v);return [x,y,z]},g=u=>elevation(...at(u,0));
  let wall=null;
  for(const [name,a,b] of parts){
    const ya=g(a),yb=g(b),A=at(a,0),B=at(b,0);
    // The base follows the ground; the bars stay upright.
    skyTint.set(graniteBase);
    for(const s of [-.15,.15])roofFace(stone,[p(a,s,ya-.4),p(b,s,yb-.4),p(b,s,yb+base),p(a,s,ya+base)],skyTint);
    roofFace(stone,[p(a,-.15,ya+base),p(b,-.15,yb+base),p(b,.15,yb+base),p(a,.15,ya+base)],skyTint);
    ironPane(name,A,B,ya+base,yb+base,undefined,name==='rail'?[0,round((b-a)/.13)/16]:undefined);
    // The upper rail is solid, so that the fence has some body close by.
    skyTint.set(ironInk);const y=base+1.56-.37;
    for(const s of [-.025,.025])roofFace(stone,[p(a,s,ya+y-.02),p(b,s,yb+y-.02),p(b,s,yb+y+.02),p(a,s,ya+y+.02)],skyTint);
    roofFace(stone,[p(a,-.025,ya+y+.02),p(b,-.025,yb+y+.02),p(b,.025,yb+y+.02),p(a,.025,ya+y+.02)],skyTint);
    if(name==='crest'){
      // Its shield faces the street, away from the middle of campus.
      const m=(a+b)/2,[x,z]=at(m,0),[ox,oz]=at(m,1),s=(ox-x)*(x+8)+(oz-z)*(z-1)>0?1:-1,y0=(ya+yb)/2+base+2.1-.66-.19;
      ironPane('year'+year,at(m-.19*s,.03*s),at(m+.19*s,.03*s),y0,y0,.38);
    }
    // One wall for as long as the ground stays nearly level: it must stop a bear below and let a glider pass above.
    const low=min(ya,yb),high=max(ya,yb);
    if(wall&&max(high,wall.high)-min(low,wall.low)<.42)Object.assign(wall,{b,low:min(low,wall.low),high:max(high,wall.high)});
    else{closeBay(at,wall);wall={a,b,low,high}}
  }
  closeBay(at,wall);
}
const closeBay=(at,w)=>{if(w)ironWall(oblong(at,w.a-.05,w.b+.05,-.17,.17),w.low-.4,w.high+1.95,'fence')};
// An open leaf of plain pickets: hinged at u, v, `l` long, turned back from the street by a little more than a right angle.
function openLeaf(at,u,v,l,side,g,name='rail',h){
  const a=at(u,v),b=at(u+side*l*.12,v-l*.99),m=name==='rail'?round(l/.13)/16:1,set=stoneSet(...a),y=g+.1;
  ironPane(name,a,b,y,y,h,[0,m]);
  const f=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);for(const q of [.03,l-.03])prism(set,squareAt(f,q,0,.028),y-.04,y+(name==='rail'?1.56:q<1?3.9:3.3),ironInk);
  ironWall(oblong(f,0,l,-.05,.05),g-.5,g+2.3,'leaf');
}
// A round stone medallion on a square panel, on the side of a pier that faces `s`.
function stoneSeal(set,at,u,v,s,y,r){
  const p=(a,b,out)=>{const [x,z]=at(u+a,v+s*out);return [x,y+b,z]},n=14,rim=(R,out)=>Array.from({length:n},(_,i)=>p(sin(i*TAU/n)*R,cos(i*TAU/n)*R,out));
  skyTint.set('#cfc0a6');roofFace(set,[p(-r*1.12,-r*1.12,.03),p(r*1.12,-r*1.12,.03),p(r*1.12,r*1.12,.03),p(-r*1.12,r*1.12,.03)],skyTint);
  const a=rim(r,.04),b=rim(r*.94,.1),c=rim(r*.8,.1),d=rim(r*.74,.05);
  for(const [q,w,t] of [[a,b,'#c2b195'],[b,c,'#e6dac3'],[c,d,'#b3a285']]){skyTint.set(t);for(let i=0;i<n;i++)roofFace(set,[q[i],q[(i+1)%n],w[(i+1)%n],w[i]],skyTint)}
  skyTint.set('#d9ccb3');roofFace(set,d,skyTint);
  // A shield in the middle.
  skyTint.set('#eadfca');roofFace(set,[p(-r*.32,r*.36,.09),p(r*.32,r*.36,.09),p(r*.32,-r*.08,.09),p(0,-r*.46,.09),p(-r*.32,-r*.08,.09)],skyTint);
}
// A flat shape cut from stone and set upright: its outline in the frame, from v0 to v1.
function cutStone(set,at,pts,v0,v1,color){
  skyTint.set(color);const p=(v,[u,y])=>{const [x,z]=at(u,v);return [x,y,z]};
  for(const v of [v0,v1])roofFace(set,pts.map(q=>p(v,q)),skyTint);
  pts.forEach((q,i)=>{const r=pts[(i+1)%pts.length];roofFace(set,[p(v0,q),p(v0,r),p(v1,r),p(v1,q)],skyTint)});
}
// A lantern at a point: it gives light at night like the lamps of the walks.
function gateLantern(set,x,z,y,k=1){
  lathe(set,x,z,[[.05*k,y-.12*k],[.11*k,y]],6,[ironInk]);lathe(set,x,z,[[.1*k,y],[.15*k,y+.34*k]],6,['#ffe9b4','#fbdc97']);lathe(set,x,z,[[.2*k,y+.34*k],[.09*k,y+.48*k],[.03*k,y+.52*k],[.02*k,y+.62*k]],6,[ironInk]);
  lamps.push({x,z,parent:campus,y:y+.17*k-elevation(x,z),size:2.6*k});
}

// ---------- The gates. Every frame looks at the street: u runs along the fence and v out of campus.
const gateWings=[];
function gateOpen(direction){
  for(let {wing,s} of gateWings)wing.rotation.y=PI/2-s*direction*PI*.49;
}
// Van Wickle Gates, dedicated in 1901. The two center leaves move; the side gates always stand open.
function vanWickleGates(){
  const at=axes(gateX,gateZ,0,1),set=stoneSet(gateX,gateZ),g0=elevation(gateX,gateZ),bricks=hallSurface(gateX,gateZ);
  const wide=2.02,mid=5.1,far=10.5,y0=g0+.16;
  for(const s of [-1,1]){
    const g=elevation(...at(s*mid,0)),q=r=>squareAt(at,s*mid,0,r),low=footOf(q(1.2))-.5;
    // Tall piers with the seals of the state and the city, under a cornice and a stone cone.
    prism(set,q(1.17),low,g+.55,graniteBase);prism(set,q(1.08),g+.55,g+.95,pierStone);
    eachEdge(q(.97),(a,b)=>hallWall(bricks,a,b,g+.95,g+5.15,pierBrick,1));
    for(const v of [-1,1]){
      stoneSeal(set,at,s*mid,v*.97,v,g+4.05,.68);
      const p=(a,b,o=.05)=>{const [x,z]=at(s*mid+a,v*(.97+o));return [x,g+b,z]};
      skyTint.set('#cfc0a6');roofFace(set,[p(-.72,2.5),p(.72,2.5),p(.72,3.08),p(-.72,3.08)],skyTint);
      skyTint.set('#eadfca');for(let i=0;i<6;i++){const a=-.6+i*.2,y=t=>2.94-.26*(1-(t/.6)**2);roofFace(set,[p(a,y(a),.12),p(a+.2,y(a+.2),.12),p(a+.2,y(a+.2)-.15,.12),p(a,y(a)-.15,.12)],skyTint)}
      stoneSeal(set,at,s*mid,v*1.02,v,g+5.72,.24);
    }
    capStone(set,q(1.06),g+5.15,g+5.36,pierStone);prism(set,q(1.01),g+5.36,g+6.05,pierStone,false);brackets(set,q(1.01),g+6.13,.24,.12,.1,.14,'#e3d8c4');
    capStone(set,q(1.3),g+6.13,g+6.38,pierStone);prism(set,q(1.16),g+6.38,g+6.55,pierStone);prism(set,q(.86),g+6.55,g+6.75,pierStone);taper(set,q(.6),g+6.75,g+7,.6,pierStone);
    const [x,z]=at(s*mid,0);lathe(set,x,z,[[.2,g+7],[.34,g+7.12],[.4,g+7.34],[.34,g+7.62],[.18,g+7.86],[0,g+7.98]],9,['#d8cbb4','#c4b496']);
    ironWall(q(1.17),low,g+7.6,'gates');
    // A stone scroll leans on each pier from the side of its small gate.
    cutStone(set,at,[[s*(mid+.97),g+3.9],[s*(mid+1.36),g+3.9],[s*(mid+1.3),g+4.3],[s*(mid+1.12),g+4.6],[s*(mid+.97),g+4.75]],-.3,.3,pierStone);
    // Lower outer piers.
    const G=elevation(...at(s*far,0)),Q=r=>squareAt(at,s*far,0,r),deep=footOf(Q(1.2))-.5;
    prism(set,Q(1.17),deep,G+.5,graniteBase);prism(set,Q(1.08),G+.5,G+.8,pierStone);eachEdge(Q(.97),(a,b)=>hallWall(bricks,a,b,G+.8,G+3.7,pierBrick,1));
    capStone(set,Q(1.1),G+3.7,G+3.95,pierStone);prism(set,Q(1.02),G+3.95,G+4.12,pierStone);capStone(set,Q(1.2),G+4.12,G+4.32,pierStone);prism(set,Q(.8),G+4.32,G+4.5,pierStone);
    const [X,Z]=at(s*far,0);lathe(set,X,Z,[[.42,G+4.5],[.2,G+4.62],[.26,G+4.72],[.5,G+4.95],[.4,G+5.2],[.16,G+5.4],[0,G+5.46]],9,[pierStone,'#cbbda3']);
    ironWall(Q(1.17),deep,G+4.6,'gates');
    // The small gate between them: open leaves against the piers, scrolls and a lantern above.
    const a=mid+1.0,b=far-1.0,m=(a+b)/2,y=max(elevation(...at(s*a,0)),elevation(...at(s*b,0)))-.05;
    ironPair('side',at(s*a,0),at(s*b,0),y-.35,5.3);
    const [lx,lz]=at(s*m,0);gateLantern(set,lx,lz,y+4.05,1.25);prism(set,squareAt(at,s*m,0,.05),y+3.65,y+4,ironInk);
    for(const [e,k] of [[a,1],[b,-1]]){const t=at(s*(e+k*.31),-.05),r=at(s*(e+k*.33),-1.36);ironPane('rail',t,r,y+.05,y+.05,2.1,[0,10/16]);for(const [x,z] of [t,r])prism(set,[[x-.03,z-.03],[x+.03,z-.03],[x+.03,z+.03],[x-.03,z+.03]],y,y+2.1,ironInk)}
    // A low wing of brick turns forward to the fence, with a tablet and a bench of stone facing the gates.
    const c=far+1.8,d=3.2,wing=[[s*(far+.97),-.27],[s*(far+.97),.27],[s*(c-.27),.27],[s*(c-.27),d],[s*(c+.27),d],[s*(c+.27),-.27]].map(p=>at(...p)),h=G+2.3;
    const o=s>0?[...wing].reverse():wing,under=footOf(wing)-.4;
    prism(set,o,under,G+.42,graniteBase,false);eachEdge(o,(p,q)=>hallWall(bricks,p,q,G+.42,h,pierBrick,1));
    for(const r of [oblong(at,...(s>0?[far+.97,c+.36]:[-c-.36,-far-.97]),-.36,.36),oblong(at,...(s>0?[c-.36,c+.36]:[-c-.36,-c+.36]),.36,d+.1)])capStone(set,r,h,h+.17,pierStone);
    const face=axes(...at(s*(c-.27),1.7),1,0),sit=axes(...at(s*(c-.55),1.7),1,0);
    cutStone(set,face,[[-.95,G+1.1],[.95,G+1.1],[.95,G+1.98],[-.95,G+1.98]],-.05,.05,pierStone);
    capStone(set,oblong(sit,-1.05,1.05,-.27,.27),G+.4,G+.52,pierStone);for(const t of [-.8,.8])prism(set,oblong(sit,t-.1,t+.1,-.2,.2),G-.4,G+.4,pierStone,false);
    ironWall(oblong(at,...(s>0?[far+1,c+.27]:[-c-.27,-far-1]),-.27,.27),under,G+2.45,'gates');ironWall(oblong(at,...(s>0?[c-.27,c+.27]:[-c-.27,-c+.27]),.2,d),under,G+2.45,'gates');
    ironWall(oblong(sit,-1.05,1.05,-.27,.27),G-.4,G+.52,'bench');
    // A leaf reaches from its hinge at u = s * -4 to the middle.
    const leaf={pos:[],nor:[],uv:[]},wingAt=group(dynamic,...(([x,z])=>[x,y0,z])(at(-s*3.98,0)),PI/2);gateWings.push({wing:wingAt,s});
    ironPane('leaf',[0,.03],[-s*3.96,.03],0,0,undefined,undefined,leaf);ironPane('leaf',[0,-.03],[-s*3.96,-.03],0,0,undefined,undefined,leaf);
    const geo=new T.BufferGeometry();for(const [k,n] of [['pos',3],['nor',3],['uv',2]])geo.setAttribute({pos:'position',nor:'normal',uv:'uv'}[k],new T.Float32BufferAttribute(leaf[k],n));
    const m2=new T.Mesh(geo,gateIron);m2.receiveShadow=true;wingAt.add(m2);
    const rods=new T.Mesh(mergedBars([[-s*.04,0,4.32],[-s*3.92,0,4.94]],.045),gateBars);rods.castShadow=rods.receiveShadow=true;wingAt.add(rods);
  }
  // The scrolls above the leaves stay where they are. The arms of the university stand in the middle, on both sides.
  ironPair('over',at(-4.1,0),at(4.1,0),y0+4.36);
  for(const v of [-1,1])ironPane('arms',at(-.44*v,.06*v),at(.44*v,.06*v),y0+4.36+2.7-1.02-.44,undefined,.88);
}
// The forecourt: brick from the wings to the kerb of Prospect Street, over the sidewalk too, and in through the three
// gates as far as the walks of the Quiet Green. Bands of granite lead from the big piers to the street.
function gateCourt(){
  const at=axes(gateX,gateZ,0,1),set=stoneSet(gateX,gateZ),half=12.03,out=8.3,lift=.064,stone='#d6ccba';
  const inner=[[9.5,0],[9.6,-3.2],[9.3,-5],[8.2,-6.1],[6.6,-5.2],[4.9,-3.6],[3,-2.6],[-1.5,-2.6],[-3.6,-3.6],[-5.4,-5.4],[-7,-6.8],[-8.6,-6.2],[-9.4,-4.4],[-9.5,0]];
  covers.push({k:'z',p:new Float32Array([[-half,0],[-half,out],[half,out],[half,0],...inner].flatMap(p=>at(...p))),holes:[],name:'',skin:'court',lift});
  const band=(q,w=.3)=>ribbon(q.flatMap(p=>at(...p)),w,'street',stone,lift+.014);
  // Its edge on the lawn lies under the walks, like theirs.
  ribbon(inner.flatMap(p=>at(...p)),.3,'street','#cdaf91',.034);
  for(const s of [-1,1]){
    band([[s*4.2,1.1],[s*4.2,out]]);band([[s*half,3.2],[s*half,out]],.24);
    // Lights set in the ground on both sides of each band.
    for(const u of [3.45,6.1]){const [x,z]=at(s*u,2.1),y=elevation(x,z)+lift;for(const [r,h,c] of [[.2,.02,'#8d9296'],[.14,.03,'#e9eef0']])prism(set,ringOf(x,z,r,12),y,y+h,c)}
    // A guard stone keeps wheels off each pier.
    const [x,z]=at(s*3.68,1.02),g=elevation(x,z);lathe(set,x,z,[[.21,g-.2],[.2,g+.5],[.15,g+.68],[.06,g+.77],[0,g+.78]],9,[pierStone]);
    ironWall(squareAt(at,s*3.68,1.02,.16),g-.2,g+.78,'gates');
    // An iron urn on the frame beside each leaf.
    const [X,Z]=at(s*3.86,0),y=elevation(gateX,gateZ)+5.05;lathe(set,X,Z,[[.16,y],[.05,y+.1],[.05,y+.22],[.2,y+.4],[.17,y+.56],[.05,y+.64],[.08,y+.74],[0,y+.92]],8,[ironInk]);
  }
}
const gateIron=ironMat.clone(),gateBars=persistent(ironInk);
// Square upright bars in one piece: [x, foot, top] along a leaf.
function mergedBars(list,r){
  const pos=[],nor=[];
  for(const [x,low,top] of list)for(let i=0;i<4;i++){
    const a=i*PI/2,c=cos(a),s=sin(a),p=[[r*c-r*s,low,r*s+r*c],[r*c-r*s,top,r*s+r*c],[r*c+r*s,top,r*s-r*c],[r*c+r*s,low,r*s-r*c]];
    for(const k of [0,1,2,0,2,3]){pos.push(x+p[k][0],p[k][1],p[k][2]);nor.push(c,0,s)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return geo;
}
// Class of 1872 Gate on Prospect Street, and the Class of 1887 Gate on Waterman Street: brick piers under a low arch of
// iron with the year of the class.
function yearGate(at,year,half,r,h,top,posts){
  const set=stoneSet(...at(0,0)),g=max(elevation(...at(-half,0)),elevation(...at(half,0)));let y=0;
  for(const s of [-1,1])y=max(y,brickPier(at,s*half,0,r,h,top,{base:.5,cap:.42,name:'gate'+year}));
  const w=half-r+.06;ironPane('arch',at(-w,0),at(w,0),y-.5);const m=y-.5+1.02;
  for(const v of [-1,1])ironPane('year'+year,at(-.24*v,.05*v),at(.24*v,.05*v),m-.24,undefined,.48);
  for(const s of [-1,1]){
    openLeaf(at,s*(half-r),-r+.1,1.35,s,g);
    for(const p of posts)if(p*s>0){brickPier(at,p,0,.36,2.2,'ball');fenceBay(at,min(s*(half+r),p-s*.36),max(s*(half+r),p-s*.36),'')}
  }
}
// Robinson Gate, for President Ezekiel Gilman Robinson: two brick piers with stone balls and a stone tablet.
function robinsonGate(at){
  const half=1.95,r=.48,set=stoneSet(...at(0,0));
  for(const s of [-1,1]){
    const y=brickPier(at,s*half,0,r,3,'ball',{base:.5,cap:.42,name:'robinson'})-3;openLeaf(at,s*(half-r),-r+.1,1.35,s,y);
    const f=axes(...at(s*half,r+.02),at(1,0)[0]-at(0,0)[0],at(1,0)[1]-at(0,0)[1]);cutStone(set,f,[[-.3,y+1.35],[.3,y+1.35],[.3,y+2.05],[-.3,y+2.05]],-.03,.03,pierStone);
  }
}
// John Nicholas Brown Gate at the head of Brown Street, opened in 1904: limestone piers with shell tops and tall scrolls.
function brownStreetGate(at){
  const half=2,r=.5,set=stoneSet(...at(0,0)),lime=(a,b,low,high)=>hallWall(hallSurface(...a),a,b,low,high,limeStone,8);
  for(const s of [-1,1]){
    const u=s*half,g=elevation(...at(u,0)),q=k=>squareAt(at,u,0,k),low=footOf(q(.6))-.4;
    prism(set,q(r+.07),low,g+.62,graniteBase);eachEdge(q(r),(a,b)=>lime(a,b,g+.62,g+3.95));
    capStone(set,q(r+.04),g+3.72,g+3.8,limeStone);capStone(set,q(r+.1),g+3.95,g+4.12,limeStone);
    // The round top, with a shell on the side of the street and of the green.
    const arc=Array.from({length:11},(_,i)=>[u-cos(i*PI/10)*.52,g+4.12+sin(i*PI/10)*.6]);cutStone(set,at,arc,-.52,.52,limeStone);
    for(const v of [-1,1])for(let i=0;i<7;i++){const a=(i+.62)*PI/7.9,b=a+.16,p=(t,k)=>{const [x,z]=at(u-cos(t)*k,v*.55);return [x,g+4.18+sin(t)*k,z]};skyTint.set(i%2?'#c3b8a2':'#b3a78f');roofFace(set,[p(a,.12),p(a-.05,.42),p(b+.05,.42),p(b,.12)],skyTint)}
    ironWall(q(r+.06),low,g+4.4,'jnb');
    const e=s*4.05,G=elevation(...at(e,0)),Q=k=>squareAt(at,e,0,k);
    prism(set,Q(.43),footOf(Q(.43))-.4,G+.55,graniteBase);eachEdge(Q(.37),(a,b)=>lime(a,b,G+.55,G+2.1));capStone(set,Q(.44),G+2.1,G+2.24,limeStone);taper(set,Q(.42),G+2.24,G+2.44,.1,limeStone);
    ironWall(Q(.42),G-.6,G+2.42,'jnb');fenceBay(at,min(s*(half+r),e-s*.37),max(s*(half+r),e-s*.37),'');
    // Lanterns on brackets on the outer sides.
    const [x,z]=at(s*(half+r+.3),0);prism(set,oblong(at,min(s*(half+r),s*(half+r+.3)),max(s*(half+r),s*(half+r+.3)),-.025,.025),g+2.42,g+2.48,ironInk);gateLantern(set,x,z,g+2.6);
  }
  const g=(elevation(...at(-1.5,0))+elevation(...at(1.5,0)))/2;ironPair('jnb',at(-1.5,0),at(1.5,0),g+.02);
}
// William Goddard Memorial Gate: stone balls on brick piers, a bronze plaque on each and very tall leaves of scrolls.
function goddardGate(at){
  const half=2.35,r=.56,set=stoneSet(...at(0,0));
  for(const s of [-1,1]){
    const g=brickPier(at,s*half,0,r,3.1,'ball',{base:.55,cap:.45,name:'goddard'})-3.1;openLeaf(at,s*(half-r),-r+.12,1.62,s,g,'goddard');
    const p=(a,b)=>{const [x,z]=at(s*half+a,r+.03);return [x,g+b,z]};skyTint.set('#6d5a3a');roofFace(set,[p(-.27,1.2),p(.27,1.2),p(.27,1.95),...[1,2,3,4].map(i=>p(.27*cos(i*PI/5),1.95+.2*sin(i*PI/5))),p(-.27,1.95)],skyTint);
  }
}
// The plain openings beside Rhode Island Hall and at the library: the second is probably the Psi Upsilon Gate of 1940.
function plainGate(at,half,top,leaf=1.3){
  for(const s of [-1,1]){const y=brickPier(at,s*half,0,.42,2.45,top,{base:.42,cap:.34,name:'gate'})-2.45;if(leaf)openLeaf(at,s*(half-.42),-.32,leaf,s,y)}
}
// Soldiers Memorial Gate, dedicated in 1921: a limestone arch between two pavilions, with wreaths, figures and an eagle.
function archway(){for(const s of [-1,1])block(108,3.65*s,3.4,2.3,10.6,true)}
function soldiersArch(){
  const at=axes(223.8,.2,0,1),set=stoneSet(223.8,.2),walls=hallSurface(223.8,.2),g=min(elevation(...at(-3,0)),elevation(...at(3,0))),lime='#d6cfbe',pale='#e2dbca';
  const face=(pts,v,kind=4,color=lime)=>hallFace(walls,pts.map(([u,y])=>{const [x,z]=at(u,v);return [x,y,z,u+20,y-g]}),color,kind);
  const R=2.5,spring=g+4.35,top=g+8.5,n=12,arc=Array.from({length:n+1},(_,i)=>[-R*cos(i*PI/n),spring+R*sin(i*PI/n)]);
  for(const v of [-1.7,1.7]){
    for(const s of [-1,1])face([[s*4.8,g-1],[s*R,g-1],[s*R,top],[s*4.8,top]],v);
    for(let i=0;i<n;i++)face([arc[i],arc[i+1],[arc[i+1][0],top],[arc[i][0],top]],v);
    // The ring of the arch, its keystone shield, and a wreath on either side.
    const e=v>0?1:-1,p=(u,y,o)=>{const [x,z]=at(u,v+e*o);return [x,y,z]};skyTint.set(pale);
    for(let i=0;i<n;i++){const o=k=>[-(R+.34)*cos(k*PI/n),spring+(R+.34)*sin(k*PI/n)];roofFace(set,[p(...arc[i],.06),p(...arc[i+1],.06),p(...o(i+1),.06),p(...o(i),.06)],skyTint)}
    cutStone(set,at,[[-.34,spring+R+1],[.34,spring+R+1],[.3,spring+R+.2],[0,spring+R-.2],[-.3,spring+R+.2]],v,v+e*.3,pale);
    for(const s of [-1,1]){
      const u=s*3.62,y=spring+2.1,w=12,q=(r,o)=>Array.from({length:w},(_,i)=>p(u+sin(i*TAU/w)*r,y+cos(i*TAU/w)*r,o)),a=q(.62,.02),b=q(.52,.16),c=q(.38,.02);
      for(const [k,l] of [[a,b],[b,c]])for(let i=0;i<w;i++){skyTint.set(i%2?'#b9b19c':'#cbc3af');roofFace(set,[k[i],k[(i+1)%w],l[(i+1)%w],l[i]],skyTint)}
      // A winged figure stretched out below the cornice.
      const f=(pts,o,c)=>cutStone(set,at,pts.map(([a,b])=>[s*a,g+b]),v,v+e*o,c);
      f([[4.5,8.05],[3.3,8.35],[2.7,8.2],[2.9,7.92],[4.4,7.75]],.14,pale);f([[4.55,8.4],[3.55,8.42],[3.4,8.2],[4.1,8.02]],.1,'#c9c1ad');f([[2.72,8.42],[2.42,8.4],[2.4,8.12],[2.66,8.08]],.16,pale);
    }
  }
  for(const s of [-1,1]){hallFace(walls,[[-1.7,g-1],[1.7,g-1],[1.7,top],[-1.7,top]].map(([v,y])=>{const [x,z]=at(s*4.8,v);return [x,y,z,v+20,y-g]}),lime,4);
    hallFace(walls,[[-1.7,g-1],[1.7,g-1],[1.7,spring],[-1.7,spring]].map(([v,y])=>{const [x,z]=at(s*R,v);return [x,y,z,v+20,y-g]}),lime,4);
    prism(set,oblong(at,s>0?R-.06:-4.88,s>0?4.88:-R+.06,-1.78,1.78),g-1,g+.9,graniteBase)}
  for(let i=0;i<n;i++)hallFace(walls,[[...arc[i],-1.7],[...arc[i+1],-1.7],[...arc[i+1],1.7],[...arc[i],1.7]].map(([u,y,v],j)=>{const [x,z]=at(u,v);return [x,y,z,v+20,(i+(j%3?1:0))*.66]}),lime,4);
  // Cornice, attic and the inscription's step.
  const q=(a,b)=>oblong(at,-a,a,-b,b);
  capStone(set,q(4.9,1.8),top,top+.22,pale);prism(set,q(4.8,1.7),top+.22,top+.62,lime,false);brackets(set,q(4.8,1.7),top+.66,.42,.22,.2,.34,pale);capStone(set,q(5.2,2.1),top+.66,top+.98,pale);
  prism(set,q(4.6,1.45),top+.98,top+2.45,lime);capStone(set,q(4.72,1.57),top+2.45,top+2.65,pale);
  const words=form('memorialGate',()=>art(1024,128,(c,w)=>{c.fillStyle='#5d574b';c.textAlign='center';c.textBaseline='middle';c.font='bold 40px Georgia,serif';c.fillText('TO THE MEN OF BROWN WHO IN THE WORLD WAR',w/2,38,w*.98);c.fillText('GAVE THEIR LIVES THAT FREEDOM MAY ENDURE',w/2,92,w*.98)}));
  for(const s of [-1,1]){const [x,z]=at(0,s*1.47),o=group(campus,x,0,z,-s*PI/2);o.userData.base=0;plane(o,words,0,top+1.87,.02,8.4,1.05)}
  // The eagle: a shield on its breast and both wings spread.
  const y=top+2.63,bit=(pts,a,b,c)=>cutStone(set,at,pts.map(([u,h])=>[u,y+h]),a,b,c);
  bit([[-2.9,0],[2.9,0],[2.5,.42],[1.2,.55],[-1.2,.55],[-2.5,.42]],-.5,.5,lime);
  for(const s of [-1,1])for(const [k,c] of [[0,'#c4bca7'],[1,lime],[2,pale]]){
    const f=1-k*.21,w=.42+k*.06;bit([[.28,.5],[.3,1.35],[.3+.62*f,1.3+.62*f],[.3+1.25*f,1.35+.62*f],[.3+1.85*f,1.3+.2*f],[.3+2.2*f,1.2-.42*f],[.3+1.7*f,.72],[.3+.8*f,.6]].map(([u,h])=>[s*u,h]),-w/2,w/2,c);
  }
  bit([[-.42,.2],[.42,.2],[.44,1.2],[.22,1.6],[-.22,1.6],[-.44,1.2]],-.42,.42,pale);bit([[-.2,1.55],[.2,1.55],[.2,1.95],[.06,2.1],[-.16,2.06],[-.44,1.84],[-.2,1.8]],-.2,.2,pale);bit([[-.36,1.1],[.36,1.1],[.34,.5],[0,.16],[-.34,.5]],-.54,.54,'#c6bda8');
  // Pavilions on both sides, each with a grille, joined to the arch by a lower wall.
  for(const s of [-1,1]){
    const o=(a,b,c,d)=>s>0?oblong(at,a,b,c,d):oblong(at,-b,-a,c,d),wall=(q,low,high)=>eachEdge(q,(a,b)=>hallWall(walls,a,b,low,high,lime,4)),e=min(elevation(...at(s*9.6,0)),elevation(...at(s*5,0)))-.8;
    const link=o(4.8,6.7,-.75,.75),room=o(6.6,9.8,-1.5,1.4);
    wall(link,e,g+3.75);capStone(set,o(4.8,6.7,-.88,.88),g+3.75,g+3.98,pale);prism(set,o(6.52,9.88,-1.58,1.48),e,g+.8,graniteBase);wall(room,g+.8,g+3.9);capStone(set,o(6.44,9.96,-1.68,1.58),g+3.9,g+4.18,pale);prism(set,o(6.8,9.6,-1.3,1.2),g+4.18,g+4.5,lime);
    for(const [v,k] of [[-1.5,-1],[1.4,1]]){
      const p=(u,h,t)=>{const [x,z]=at(s*8.2+u,v+k*t);return [x,g+h,z]};skyTint.set('#3b3a36');roofFace(set,[p(-.62,1.3,.02),p(.62,1.3,.02),p(.62,3.05,.02),p(-.62,3.05,.02)],skyTint);
      ironPane('goddard',at(s*8.2-.6,v+k*.05),at(s*8.2+.6,v+k*.05),g+1.32,undefined,1.72);
    }
    ironWall(link,e,g+4,'arch');ironWall(room,e,g+4.4,'arch');
    // Lights set in the ground shine up at the arch.
    for(const v of [-2.6]){const [x,z]=at(s*3.6,v);lamps.push({x,z,parent:campus,y:.35,size:3.2})}
  }
}
// Named gates for the map: [name, x, z, what to say about it].
const gateNames=[['Class of 1872 Gate',-105.2,-67.25,'One of the class gates in the iron fence around the front campus.'],
  ['Robinson Gate',-89.55,-84,'Named for Ezekiel Gilman Robinson, a president of Brown.'],['Class of 1887 Gate',-26,-79.9,'Built in 1903 beside Hope College. A graduate of 1887 wrote the verse that goes with it.'],
  ['John Nicholas Brown Gate',30,88.3,'It first opened in May 1904, for the dedication of the library beside it.'],['Goddard Gate',-32.1,87.55,'A daughter’s memorial to William Goddard, chancellor of Brown until 1907.']];
// The fence, side by side, from the southwest corner of the Quiet Green around to the library.
function raiseFences(){
  // The map has plain fences along the same lines. Those of the game's own replace them.
  const ours=p=>{for(let i=0;i<p.length;i+=2)if(p[i]<-107||p[i]>100.4||p[i+1]<-85.5||p[i+1]>89||p[i]>-104&&p[i+1]>-78&&p[i+1]<84.5)return false;return true};
  campusData.lines=campusData.lines.filter(line=>{
    const [k,packed]=line,p=unpack(packed);
    // The walls round Bronze Bruno are low enough to step over: the bear can be reached from every side.
    if(k==='w'&&p[0]>33&&p[0]<43&&p[1]>-55&&p[1]<-48)line[2]=3.5;
    if(k==='h'&&['h-312.3,-90.5','h-309,-78.4'].includes(wayKey(k,p)))return false; // Frazier Terrace has low walls instead: see frazierTerrace().
    return k!=='f'||!ours(p);
  });
  // The benches of the forecourt are the stone ones, and lamps and trees leave the ways through open.
  for(const s of [-1,1])kept.push([gateX-1.6,gateZ+s*7.8,2.6],[gateX+2.4,gateZ+s*7.8,1.5]);
  for(const [,x,z] of gateNames)kept.push([x,z,2.4]);kept.push([-77.2,86.1,2.4],[85.4,86.1,2.4]);
  vanWickleGates();gateCourt();soldiersArch();
  const west=z=>axes(-105.2,z,0,1),north=(x,z)=>axes(x,z,-1,0),south=(x,z)=>axes(x,z,1,0);
  yearGate(west(-67.25),'1872',2.02,.52,3.15,'urn',[-3.7,3.7]);robinsonGate(north(-89.55,-84));yearGate(north(-26,-79.9),'1887',2.05,.45,2.9,'hip',[]);
  brownStreetGate(south(30,88.3));goddardGate(south(-32.1,87.55));plainGate(south(-77.2,86.1),1.95,'ball');plainGate(south(85.4,86.1),1.85,'hip',1.1);
  // Prospect Street, north and south of the Van Wickle Gates.
  ironFence([[-105.1,gateZ-12.6],[-105.2,-63.55+.36]],[true,false],{2:'1786',5:'1907'});
  ironFence([[-105.2,-70.95-.36],[-105.2,-83.95],[-92,-83.98]],[false,false]);
  ironFence([[-105.1,gateZ+12.6],[-106.1,35.2],[-106.2,85],[-79.6,86.1]],[true,false],{3:'1923',7:'1924'});
  // Waterman Street, up to Hope College and on to Faunce House.
  ironFence([[-87.1,-84],[-53.6,-84.7]],[false,true],{2:'1929'});
  ironFence([[-38.4,-84.6],[-31.3,-84.4],[-28.5,-83.2],[-28.5,-79.9]],[true,false]);
  // George Street.
  ironFence([[-74.8,86.2],[-53.5,87.4],[-35,87.55]],[false,false],{3:'1932'});
  ironFence([[-29.2,87.55],[25.6,88.3]],[false,false],{4:'1934'});
  ironFence([[34.4,88.3],[82.2,87.9],[83.1,86.4]],[false,false],{0:'1885'});
  ironFence([[87.7,86.3],[88.7,87.7],[99.8,87.6],[99.8,85.1]],[false,true]);
}
