// The neighborhood round the campus: a look for every house that neither the map nor the district's register describes,
// colours for all houses with no name, and what only they have (stacked porches, garage doors, walks to the street, gardens at the back).
// Which kinds stand where follows the districts: workers' cottages and triple-deckers in Fox Point, gable fronts and
// two-family houses on the hill's north side, large Colonial Revival and Queen Anne houses in the east. No single
// house here is a portrait of a real one.
const quarterRoll=(x,z,k=0)=>(sin(x*12.9898+z*78.233+k*37.719)*43758.5453%1+1)%1;

// ---------- Which house stands where. Codes as in houses.js, without the side of the door; T is a porch on every storey.
const quarterStock={
  point:{deep:['2ecG','2ecGP','2ecIok','2ecVp','3fcVT','3ecVT','2ecGo','3fcITk','2ecVpy','3ecIok'],wide:['2gcFf','2gcGd','2mcSpk','2hcVp','1gcGdo','2gcFo','2gbFf','2bcOd']},
  hope:{deep:['2ecVp','2esQpy','2ecQpyd','3fcVT','3ecVT','2ecIpk','2ecVpd','2nsVpd'],wide:['2hcVdp','2xcQpy','2xsQwpy','2mcSopk','2bsVpd','2hcCdp','2gcCP','2hsVdp']},
  east:{deep:['2ecCP','2esQpy','2ntTp','2ecQwpy','2nsCdp','2ebCP'],wide:['2hbCdP','2gsCP','2gcCdP','2xsQwpy','2xtTyo','2hsVdp','2hcCdPr','2hbCP','2bsCdP','2gbCdf','2htCdP','2xcQpyd','2mbSkp']},
  hill:{deep:['2ecGP','2ecIpk','2ecQpy','2nsVpd','2ecIok','3ecIok'],wide:['2mcSpk','2hcIpkr','2xcQpy','2gcFdf','2hcCdp','2mbSkp','2gbCdP','2gcGP','2bsCdp']}
};
const quarterDistrict=(x,z)=>z>395?'point':z<-960&&x<620?'hope':x>440?'east':'hill';
// The wall with the door: the side that faces the street, as the letter houses.js uses.
function quarterSide(p){
  const s=doorSpot(p,2.7)||longest(pairsOf(p),()=>true);if(!s)return null;
  return {side:abs(s.nx)>abs(s.nz)?s.nx>0?'e':'w':s.nz>0?'s':'n',l:s.l};
}
// Whether a street or drive runs along the very wall, or through it.
function overDrive(b){
  for(let i=floor(b.l/16);i<=floor(b.r/16);i++)for(let j=floor(b.n/16);j<=floor(b.s/16);j++)for(const [x,z,X,Z,,kind] of wayGrid.get(i*4096+j)??noWalls){
    if(kind!=='v'&&typeof kind!=='object')continue;
    const n=Math.ceil(hypot(X-x,Z-z));for(let k=0;k<=n;k++)if(touching(b,lerp(x,X,k/n),lerp(z,Z,k/n),.6))return true;
  }
  return false;
}
function quarterHouse(p,wall){
  const area=areaOf(p),at=quarterSide(p);if(area<14||area>420||!at||paved(wall.x,wall.z)>.02||inPassage(wall.x,wall.z,0)||overDrive(wall))return null; // Downtown has no houses, nor has a passage.
  if(area<52)return at.l>2.9&&at.l<8.5?quarterGarage(wall,at.l):null;
  if(at.l<4.4||campusData.shops.some(s=>s[2]/10>wall.l-3&&s[2]/10<wall.r+3&&s[3]/10>wall.n-3&&s[3]/10<wall.s+3))return null;
  const {deep,wide}=quarterStock[quarterDistrict(wall.x,wall.z)],list=area/at.l>at.l*1.12?deep:wide;
  let code=list[floor(quarterRoll(wall.x,wall.z)*list.length)];
  if(area>260&&code[0]==='1')code='2'+code.slice(1);
  if(quarterRoll(wall.x,wall.z,11)<.5)code=code.replace('d','');
  return quarterPaint(houseLook(code.slice(0,4)+at.side+code.slice(4),p),code,wall,at.l);
}

// The smallest houses of the map are garages and sheds.
function quarterGarage(wall,l){
  const {x,z}=wall,r=k=>quarterRoll(x,z,k),c=['#e6e0d0','#b9b2a2','#8f9b9a','#a89a80','#8e4a3c','#d6c9a6'][floor(r(1)*6)];
  return {f:1,H:2.55,base:.06,w:r(2)<.25?'shingle':'clap',c,t:'#efe9db',win:'none',baseBand:0,cor:'none',roof:r(3)<.7?'gable':'hip',pitch:.6,rc:quarterRoofs[floor(r(4)*8)],rw:'shingle',gwin:0,limit:1,least:2,door:null,quiet:true,garage:true,
    extra:hall=>quarterDrives.push(hall),side:({front})=>front?{win:'garage',count:l>5.6?2:1,pane:{w:2.45,h:2.1,sill:.02}}:{win:null}};
}
const quarterDrives=[],quarterPlots=[]; // Garages, and the gardens behind houses.

// ---------- Yards: a walk from each door to the street, a drive to each garage, and here and there a fence or a hedge
// at the front of the lot with an opening for the walk.
function quarterYards(){
  const nearWay=(x,z)=>wayGap(x,z)<.05,clear=(x,z,own,r)=>![...wallsAt(x,z)].some(b=>b!==own&&b.h>.3&&!b.step&&touching(b,x,z,r));
  // How far straight out from the wall the first street or walk is, with nothing in between.
  const reach=(s,own,from,far,r)=>{for(let v=from;v<far;v+=.4){const x=s.x+s.nx*v,z=s.z+s.nz*v;if(nearWay(x,z))return v;if(pavedSpot(x,z)||!clear(x,z,own,r))return 0}return 0};
  const strip=(s,from,to,w,color)=>{const q=(u,v)=>[s.x+s.ux*u+s.nx*v,s.z+s.uz*u+s.nz*v];drape([...q(-w/2,from),...q(-w/2,to),...q(w/2,to),...q(w/2,from)],'street',color,.036)};
  for(const {spot,wall} of quarterDrives){const to=reach(spot,wall,.5,34,1.1);if(to)strip(spot,0,to+.3,min(spot.l-.3,spot.l>5.6?5.2:2.9),'#8d8885')}
  for(const h of hallPlans.values()){
    if(h.name||!h.porch)continue;
    const s=h.porch,r=k=>quarterRoll(h.wall.x,h.wall.z,k),deep=hallPorchDepth(h.door),to=reach(s,h.wall,deep+.2,18,.5);if(!to)continue;
    strip(s,deep-.6,to+.25,1.25,r(20)<.45?'#b0705a':'#cbbfa9');
    if(r(21)<.4&&to>deep+2.6)frontFence(h,s,to-1.15,r(22),clear);
    if(r(23)<.6)backYard(h,s,r,clear);
  }
}
// Behind the house: beds of vegetables, washing on a line, a table under a sunshade or a pile of logs.
function backYard(h,s,r,clear){
  const w=h.wall,deep=abs(s.nx)*w.w+abs(s.nz)*w.d,side=(r(24)-.5)*max(0,s.l-5),mid=deep+3.2+r(25)*2.5,at=(u,v)=>[s.x+s.ux*(s.mid+side+u)-s.nx*(mid+v),s.z+s.uz*(s.mid+side+u)-s.nz*(mid+v)];
  for(const u of [-2.6,0,2.6])for(const v of [-1.6,1.6]){const [x,z]=at(u,v);if(wayGap(x,z)<1.2||pavedSpot(x,z)||wetCell(x,z)||!clear(x,z,null,.7)||paved(x,z)>.01||keptFree(x,z,.4)||inPassage(x,z,1)||abs(elevation(x,z)-elevation(...at(0,0)))>.3)return}
  const [X,Z]=at(0,0),set=surface(chunkAt(X,Z),'door').fine,box=(u0,u1,v0,v1,y0,y1,c)=>{const q=oblong(at,u0,u1,v0,v1),g=lowestAt(q);prism(set,q,g+y0,g+y1,c)},kind=r(26);
  quarterPlots.push([X,Z,kind]);
  if(kind<.36)for(const k of [-1.5,0,1.5]){
    box(-2.1,2.1,k-.5,k+.5,-.1,.24,'#8a6a4c');box(-2,2,k-.42,k+.42,.1,.26,'#5b4030');
    for(let i=0;i<7;i++){const [x,z]=at(-1.7+i*.57,k),y=elevation(x,z)+.2,c=k<0?'#6f9a4a':k?'#4f8a4a':'#86a84f';prism(set,ringOf(x,z,.21,5),y,y+(k<0?.16:.3),c);if(k===0&&i%2)prism(set,ringOf(x+.1,z+.08,.07,4),y+.3,y+.4,'#d1442f')}
  }else if(kind<.6){
    const cloths=['#f4ead6','#c9503f','#4f7fa8','#e3b04b','#f4ead6','#7fa08a'];
    for(const u of [-2.4,2.4]){box(u-.05,u+.05,-.05,.05,-.1,1.95,'#6b5a4a');box(u-.05,u+.05,-.55,.55,1.86,1.94,'#6b5a4a');const q=oblong(at,u-.06,u+.06,-.06,.06);solidPart(q,lowestAt(q),1.9)}
    for(const v of [-.45,.45]){
      const P=(u,y)=>{const [x,z]=at(u,v);return [x,elevation(X,Z)+y,z]};skyTint.set('#efe9da');roofFace(set,[P(-2.4,1.88),P(2.4,1.88),P(2.4,1.91),P(-2.4,1.91)],skyTint);
      for(let i=0;i<4;i++){const u=-1.9+i*1.02+(v>0?.2:0),wide=.5+quarterRoll(X,Z,30+i+v)*.36,drop=.6+quarterRoll(X,Z,40+i+v)*.5;skyTint.set(cloths[floor(quarterRoll(X,Z,50+i+v)*6)]);roofFace(set,[P(u,1.9-drop),P(u+wide,1.9-drop),P(u+wide,1.9),P(u,1.9)],skyTint)}
    }
  }else if(kind<.84){
    const c=['#c9503f','#3f7f86','#e3b04b','#f0e6cf'][floor(r(27)*4)],[x,z]=at(0,0),y=elevation(x,z);
    prism(set,ringOf(x,z,.62,8),y+.68,y+.74,'#a98a63');prism(set,ringOf(x,z,.04,4),y,y+2.3,'#5a4a3c',false);
    const ring=ringOf(x,z,1.45,8);skyTint.set(c);ring.forEach((a,i)=>{const b=ring[(i+1)%8];if(i%2)skyTint.set('#f4ead6');else skyTint.set(c);roofFace(set,[[a[0],y+1.98,a[1]],[b[0],y+1.98,b[1]],[x,y+2.42,z]],skyTint)});
    for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){box(u-.21,u+.21,v-.21,v+.21,.4,.46,'#7d5f43');box(u*1.2-.21*(u?.2:1),u*1.2+.21*(u?.2:1),v*1.2-.21*(v?.2:1),v*1.2+.21*(v?.2:1),0,.9,'#7d5f43')}
    solidPart(ringOf(x,z,.7,6),y,.8);
  }else{
    for(let j=0;j<3;j++)for(let i=0;i<8-j;i++)box(-1.3+(i+j*.5)*.33,-1.02+(i+j*.5)*.33,-.42,.42,j*.27,j*.27+.26,i%3?'#8f6a48':'#a47c55');
    const q=oblong(at,-1.4,1.4,-.45,.45);solidPart(q,lowestAt(q),.8);
  }
}
// A tree straight before the door of a building with a name is a smaller one, so that the front can be seen from the street.
let namedSpots=null;
const frontTree=(x,z)=>(namedSpots??=[...hallPlans.values()].filter(h=>h.name).map(h=>h.spot)).some(s=>{
  const u=(x-s.x)*s.ux+(z-s.z)*s.uz,v=(x-s.x)*s.nx+(z-s.z)*s.nz;return v>1&&v<24&&abs(u)<4+v*.3})?.66:1;
const hallPorchDepth=d=>({porch:2.1,stack:1.9,portico:1.7,hood:.95}[d?.kind]??1)+.9;
function frontFence(h,s,v,kind,clear){
  const q=u=>[s.x+s.ux*u+s.nx*v,s.z+s.uz*u+s.nz*v],half=s.l/2+1.6,mid=s.mid,free=u=>{const [x,z]=q(u);return wayGap(x,z)>.55&&!pavedSpot(x,z)&&clear(x,z,h.wall,.5)&&!keptFree(x,z,-.4)&&!inPassage(x,z,.4)};
  for(const side of [-1,1]){
    // From the walk outwards for as long as there is room.
    let a=side*1.05,b=a;while(abs(b+side*.6-mid)<half&&free(b+side*.6))b+=side*.6;
    if(abs(b-a)<1.7||!free(a))continue;
    const A=q(min(a,b)),B=q(max(a,b)),set=surface(chunkAt(...A),'door'),low=min(elevation(...A),elevation(...B));
    if(kind<.42)picketFence(set.fine,A,B,kind<.3?'#f0eadb':'#5d5148');
    else if(kind<.78)clippedHedge(set,A,B,.85+kind*.3,.34);
    else gardenWall(A,B,.62,.2,surface(chunkAt(...A),'roof').trim);
    solidPart(hedgeBox(A,B,.2),low,(kind<.42?.95:kind<.78?1.05:.62)+max(elevation(...A),elevation(...B))-low);
  }
}
function picketFence(set,a,b,color,h=.92){
  const l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,P=(u,o,y)=>{const x=a[0]+ux*u-uz*o,z=a[1]+uz*u+ux*o;return [x,elevation(x,z)+y,z]},n=round(l/.19),m=max(1,round(l/2.2));skyTint.set(color);
  for(const y of [.24,.62])for(let k=0;k<m;k++)roofFace(set,[P(k*l/m,0,y),P((k+1)*l/m,0,y),P((k+1)*l/m,0,y+.08),P(k*l/m,0,y+.08)],skyTint);
  for(let i=0;i<=n;i++){const u=i*l/n;roofFace(set,[P(u-.055,.03,.06),P(u+.055,.03,.06),P(u+.055,.03,h-.1),P(u,.03,h),P(u-.055,.03,h-.1)],skyTint)}
  for(let k=0;k<=m;k++){const [x,y,z]=P(k*l/m,0,0);prism(set,ringOf(x,z,.08,4,PI/4),y-.1,y+h+.06,color)}
}

// ---------- Paint
const quarterTones={
  old:['#ece6d6','#d9b767','#8d3d34','#5f7d94','#92a282','#8f9996','#b7a383','#e3d3a6','#476078','#a9b9bd','#c98f5d','#ddd6c2'],
  late:['#c18c50','#87976a','#a95a44','#6f90a2','#94858f','#c9a49c','#d7bf76','#97504a','#b3a690','#74828c','#b7a98f','#5a6d82','#dcd0b0','#8c7f6c'],
  shingle:['#8a7a62','#6f6a5e','#7a5f49','#948872','#5f6d62','#8b8c86','#6d5147','#9a8f80'],
  brick:['#96452f','#a3563f','#8a4335','#9f5f4a','#7d3e33']
};
const quarterTrims=['#f2ecdd','#f2ecdd','#e9dfc6','#3f5a48','#5b302e','#efe2bb'],quarterDoors=['#a5332c','#2f5a46','#2c4a6e','#26292d','#8a5a2b','#d0a03a','#6a2f45','#3f7a7c'],quarterShutters=['#26302c','#2f4a3e','#24344a','#5a2b2b','#2b2b2e'];
const quarterRoofs=['#5a5552','#64615e','#55595c','#6b5f55','#4c5854','#6a4d46','#7a6a58','#494b52'];
const quarterUsed=[];
// Colours for a house: none that a neighbor has already, so that no two in a row are alike.
function quarterPaint(look,code,wall,l=9){
  const {x,z}=wall,r=k=>quarterRoll(x,z,k),pick_=(list,k)=>list[floor(r(k)*list.length)],[,roof,stuff,style]=code,old='FGOC'.includes(style);
  if('csb'.includes(stuff)){
    const list=quarterTones[stuff==='s'?'shingle':stuff==='b'?'brick':old?'old':'late'],near=quarterUsed.filter(u=>hypot(u[0]-x,u[1]-z)<46).map(u=>u[2]),from=floor(r(1)*list.length);
    let c=list[from];for(let i=0;i<list.length;i++){const next=list[(from+i)%list.length];if(!near.includes(next)){c=next;break}}
    quarterUsed.push([x,z,c]);look.c=c;
  }
  if(stuff!=='b'&&!old&&r(2)<.55)look.t=pick_(quarterTrims,3);
  // Shingles over boards, or over brick, on the later houses.
  if(!old&&stuff==='c'&&look.f===2&&'QV'.includes(style)&&r(4)<.4){look.ws=['clap','shingle'];look.w='shingle';look.cs=[look.c,pick_(quarterTones.shingle,5)];look.c=look.cs[1]}
  look.limit=3;
  if(look.rw!=='slate')look.rc=pick_(quarterRoofs,6);
  if(old&&stuff!=='s'&&roof!=='m'&&r(7)<.6)look.shut=pick_(quarterShutters,8);
  if(look.door)look.door.leaf=pick_(quarterDoors,9);
  if(code.indexOf('T',4)>0&&l>5)look.door={kind:'stack',w:min(l-1.2,7.4),n:look.f,H:look.H,off:-(look.at||0),leaf:look.door?.leaf,roof:look.rc};
  return look;
}

// ---------- A porch on every storey, as on the triple-deckers of Fox Point and Mount Hope.
porchParts.stack=(o,{w,n,H,off=0,color,roof,d=1.9})=>{
  const half=w/2,posts=[off-half+.15,off+half-.15];if(w>4.6)posts.push(off+(off<0?1:-1)*max(1.1,half*.3));
  o.steps(half,d,off,1);
  const deck=(y,h,c,e=.1)=>prism(o.trimSet,oblong(o.at,off-half-e,off+half+e,-.05,d+e),y,y+h,c);
  for(let i=0;i<n;i++){
    const y=o.floor+i*H,top=y+H-.22;
    for(const u of posts){if(!i&&abs(u)<1)continue;const [x,z]=o.f(u,d-.16);prism(o.trimSet,ringOf(x,z,.13,4,PI/4),y,top,color,false);if(!i)solidPart(ringOf(x,z,.2,4,PI/4),y-.5,H+.5)}
    deck(top,.22,color);
    if(i){
      railings(o.trimSet.fine,[o.f(off-half+.15,.05),o.f(off-half+.15,d-.16),o.f(off+half-.15,d-.16),o.f(off+half-.15,.05)],y,.92,color,.5,99);
      wallPanel(o.trimSet,o.f(-.62,.05),o.f(.62,.05),y,y+2.35,color,0);wallPanel(o.trimSet,o.f(-.48,.08),o.f(.48,.08),y+.05,y+2.2,'#34475a',0);
    }
  }
  const y=o.floor+n*H,P=(u,v,h)=>{const [a,b]=o.f(off+u,v);return [a,y+h,b]},e=half+.35;skyTint.set(roof);
  roofFace(o.trimSet,[P(-e,d+.35,0),P(e,d+.35,0),P(e-.3,0,.5),P(-e+.3,0,.5)],skyTint);for(const s of [-1,1])roofFace(o.trimSet,[P(s*e,d+.35,0),P(s*e,0,0),P(s*(e-.3),0,.5)],skyTint);
};
