// Carberry's cracked pots. Brown's elusive, fictional professor of psychoceramics studies cracked pots, and people drop
// change into some every Friday the 13th. Here he has mislaid twenty-four of them: on lawns, behind buildings and on
// roofs, for a bear who can climb. A place is x, z, 1 for one on the roof there, and a clue.
const pots=[
  ['uh','University Hall',-31,26,0,'South end of Brown’s oldest building'],
  ['steps','Faunce House',17,-47,0,'Beside the broad steps, where the Green meets the arch'],
  ['jcbside','John Carter Brown Library',-8,78,0,'At the quiet southern edge of the Main Green'],
  ['tower','Carrie Tower',-88,-59,0,'Where love is strong as death'],
  ['front','Quiet Green',-66,36,0,'Under the trees by Slater'],
  ['hayside','John Hay Library',-121,-62,0,'Round the corner from the magic books'],
  ['rockside','The Rock',-124,64,0,'A professor’s favorite library, by the corner'],
  ['marcus','Simmons Quad',134,22,0,'Marcus Aurelius would think nothing of it'],
  ['archway','Soldiers Arch',198,22,0,'Not far from the memorial arch'],
  ['sciliside','The SciLi',246,-24,0,'At the foot of fourteen stories'],
  ['quad','Wriston Quad',66,150,0,'Mind the snowballs'],
  ['line','The Ratty',150,160,0,'In line for dinner'],
  ['gregorian','Josiah’s',268,318,0,'By the café that carries his name'],
  ['alumnae','Pembroke Campus',128,-392,0,'On the green of the old women’s college'],
  ['walk','The Walk',84,-232,0,'Between the Lindemann and Granoff'],
  ['ice','Ittleson Quad',420,-440,0,'In sight of the biggest bear'],
  ['water','Providence Riverwalk',-446,70,0,'Watching the river go by'],
  ['meeting','First Baptist Meeting House',-440,-173,0,'Below the white steeple'],
  ['uhroof','University Hall',-50,13,1,'Four floors up, near the cupola'],
  ['saylesroof','Sayles Hall',43,3,1,'Above the organ pipes'],
  ['rockroof','The Rock',-161,38,1,'Over the reading rooms'],
  ['hayroof','John Hay Library',-142,-35,1,'On top of the special collections'],
  ['sciliroof','The SciLi',263,-62,1,'As high as the Hill goes'],
  ['rattyroof','The Ratty',172,137,1,'Where the kitchen smells rise']
].map(([id,name,x,z,roof,clue])=>({id,name,x,z,roof,clue}));
// What the professor sends in thanks: how many pots, what for the wardrobe.
const potGifts=[[6,'specs','round spectacles'],[14,'bow','a bow tie'],[24,'bowler','his bowler hat']];
let potField=null;
function placePots(){
  const g=new T.Group(),clay='#c2603a',dark='#7d3722';
  cyl(g,clay,0,.2,0,.2,.4,.34,16);cyl(g,clay,0,.52,0,.34,.26,.27,16);cyl(g,clay,0,.68,0,.2,.1,.2,16);cyl(g,dark,0,.75,0,.28,.07,.26,16);cyl(g,'#3a1d14',0,.787,0,.2,.012,.2,16);
  cyl(g,'#f1cf72',0,.44,0,.352,.05,.352,16);
  // The crack, and handles on both sides.
  for(const [a,b] of [[[.03,.72,.26],[-.05,.58,.34]],[[-.05,.58,.34],[.06,.46,.365]],[[.06,.46,.365],[-.02,.3,.33]]])rod(g,'#2d1610',a,b,.014,.014,5);
  for(const s of [-1,1]){rod(g,clay,[s*.25,.68,0],[s*.44,.58,0],.035);rod(g,clay,[s*.44,.58,0],[s*.33,.42,0],.035)}
  fuse(g);
  const clayMat=new T.MeshLambertMaterial({vertexColors:true,emissive:'#5a2c12'}),geo=g.children[0].geometry;
  const body=new T.InstancedMesh(geo,clayMat,pots.length);
  body.frustumCulled=false;body.castShadow=body.receiveShadow=false;body.instanceMatrix.setUsage(T.DynamicDrawUsage);dynamic.add(body);
  for(const p of pots){
    if(!p.roof){const at=roomNear(p.x,p.z,.8,24);if(at)Object.assign(p,at)}
    p.y=webFloor(p.x,p.z,p.roof?1e6:elevation(p.x,p.z));
    // Should the building stand a little elsewhere, take the middle of the tallest roof close by.
    if(p.roof&&p.y<elevation(p.x,p.z)+6)Object.assign(p,summit(p,60));
  }
  potField={body,spot:new T.Object3D(),near:[]};
}
// Pots still to be found close by, for the maps.
const potsNear=reach=>pots.filter(p=>!prefs.pots.includes(p.id)&&distance(p,player)<reach);
// Looking for one: the clink of the coins inside carries, faster and higher the closer Bruno gets.
const seek={id:'',step:3,at:0};
function listenForPots(){
  if(state.panel||state.photo||state.run||player.fall)return;
  let p=null,d=36;
  for(const o of pots)if(!prefs.pots.includes(o.id)){
    const l=hypot(distance(o,player),(o.y-player.y-elevation(player.x,player.z))*.8);if(l<d){d=l;p=o}
  }
  const step=!p?3:d<8?0:d<17?1:d<28?2:3;
  if(p?.id!==seek.id){seek.id=p?.id;seek.step=3}
  if(step<seek.step&&state.target?.id==='pot:'+seek.id||step===0&&seek.step>0)cue(['Hot! It’s right here','Warmer','A faint clink nearby'][step],step?'info':'great',1300);
  seek.step=step;
  if(step<3&&state.time>=seek.at){seek.at=state.time+[.45,1,2][step];note([1568,1319,1047][step],.12,0,'sine',[.05,.035,.022][step])}
}
// The waypoint to a pot ends somewhere around it, always at the same place for the same pot.
function roughly(p,i){
  for(let k=0;k<12;k++){
    const a=i*2.4+k*.9,d=14+i*7%9,x=p.x+d*sin(a),z=p.z+d*cos(a);
    if(!isBlocked(x,z,.8,0))return {x,z};
  }
  return p;
}
function tickPots(){
  const f=potField;if(!f)return;
  f.body.visible=!state.activity;if(state.activity)return;
  listenForPots();
  const {spot,body}=f,t=prefs.motion?state.time:0;let n=0;
  for(const p of pots){
    if(prefs.pots.includes(p.id))continue;
    const d=distance(p,player);if(d>240)continue;
    if(!state.panel&&!player.fall){
      const reach=state.mode===SWING||state.mode===3?3.6:state.mode?2.8:2.1;
      if(d<reach&&abs(player.y+elevation(player.x,player.z)+.7-p.y-.6)<reach){findPot(p);continue}
    }
    // Far pots are drawn a little larger, so a glint shows on a roof.
    spot.position.set(p.x,p.y+.18+.09*sin(t*2+p.x),p.z);spot.rotation.set(0,t*.9+p.z,.08*sin(t*2.4+p.z));spot.scale.setScalar(1.25+min(1.1,max(0,d-30)*.012));
    spot.updateMatrix();body.setMatrixAt(n++,spot.matrix);
  }
  body.count=n;body.visible=n>0;if(n)body.instanceMatrix.needsUpdate=true;
}
function findPot(p){
  prefs.pots.push(p.id);save();
  const n=prefs.pots.length,gift=potGifts.find(g=>g[0]===n);
  note(988,.22);note(1319,.5,.09);puff(p.x,p.y-elevation(p.x,p.z)+.5,p.z,6,'dust',.8);
  toast(gift?'Professor Carberry sends '+gift[2]+'! Look in the dressing room.':'Cracked pot '+n+' of '+pots.length+' · '+p.name,'pot',gift?4200:2600);
  mapTime=-1;
}
function potsPanel(){
  const n=prefs.pots.length,gift=potGifts.find(g=>g[0]>n);
  panel('pots','Cracked pots',n+' of '+pots.length+' found',`
    <p>Josiah Carberry is Brown’s professor of psychoceramics, the study of cracked pots. He has never been seen. His collection has been mislaid across the Hill.</p>
    <div class="meter" role="img" aria-label="${n} of ${pots.length} pots found"><i></i></div>
    <p class="small">${gift?'Find '+(gift[0]-n)+' more and he sends '+gift[2]+'.':'All of them! The professor’s wardrobe is yours.'} The waypoint only leads to the neighborhood: listen for the clink of coins, which quickens as you get closer. Pots right by you show on the map as brown dots. ${pots.filter(p=>p.roof).length} are on roofs: swing or glide.</p>
    <div class="bearList">${pots.map((p,i)=>{const got=prefs.pots.includes(p.id);return `<button data-pot="${i}"${got?' disabled':''}>${icon(got?'check':'pot',22)}<span>${p.name}${p.roof?' · Roof':''}<small>${p.clue}</small></span>${got?'':icon('flag',17)}</button>`}).join('')}</div>
    <p class="small">The tradition is real: on every Friday the 13th, change left in cracked pots at the libraries buys books in his name.</p>
    <button class="primary" id="potsDone">Back to campus</button>`);
  $('overlay').querySelector('.meter i').style.width=n/pots.length*100+'%';
  $('potsDone').onclick=closePanel;
  $('overlay').querySelectorAll('[data-pot]').forEach(b=>b.onclick=()=>{
    const p=pots[b.dataset.pot],at=p.roof?groundFor(p.x,p.z):roughly(p,+b.dataset.pot);
    closePanel();
    // The waypoint leads to about the right spot. Bruno has to look around for himself.
    state.target={id:'pot:'+p.id,name:p.name,x:at.x,z:at.z,yaw:state.yaw,radius:6,spot:true};state.first=false;updateLocation();
    if(p.roof)toast('It’s on the roof: swing up with 5 or glide over with 4','pot',3600);
  });
}
