// Birbs. Since 2023 students have crocheted little birds and hidden them around campus for others to find and keep, with
// photographs as the only hints: @birbsatbrown. As a tribute, twenty-four crocheted ducks sit on lawns, behind buildings
// and on roofs, for a bear who can climb. A place is x, z, 1 for one on the roof there, and a clue.
// Saves call them `pots`: they took the places of Professor Carberry's cracked pots, and what was found stays found.
const birbs=[
  ['uh','University Hall',-31,26,0,'South end of Brown’s oldest building'],
  ['steps','Faunce House',13.5,-50,0,'Beside the broad steps, where the Green meets the arch'],
  ['jcbside','John Carter Brown Library',-8,78,0,'At the quiet southern edge of the Main Green'],
  ['tower','Carrie Tower',-88,-59,0,'Where love is strong as death'],
  ['front','Quiet Green',-66,36,0,'Under the trees by Slater'],
  ['hayside','John Hay Library',-121,-62,0,'Round the corner from the magic books'],
  ['rockside','The Rock',-131.5,60,0,'A professor’s favorite library, by the corner'],
  ['marcus','Simmons Quad',134,22,0,'Marcus Aurelius would keep calm about it'],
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
// What their makers send in thanks: how many birbs, what for the wardrobe.
const birbGifts=[[6,'specs','round spectacles'],[14,'bow','a bow tie'],[24,'bowler','a bowler hat']];
// No two are alike. Each has a name, a wool colour, a bill, a build (wider, taller) and the pattern of its stitches: a
// colour for row j (0 at the crown, 12 at the feet) and stitch i of 20 (0 in front), or nothing for plain wool. `extra` sews on the rest.
const front=(i,n)=>i<=n||i>=20-n;
const scarf=(g,c,c2=c)=>{for(let k=0;k<12;k++){const a=k/12*TAU;ball(g,k%2?c:c2,.265*sin(a),.4,.25*cos(a),.085,.055,.085)}box(g,c,.13,.28,.27,.085,.2,.04).rotation.z=.12};
const birbCap=(g,c,rim)=>{ball(g,c,0,.68,-.02,.2,.13,.2);if(rim)cyl(g,rim,0,.625,-.01,.225,.045,.225,16)};
const birbLooks={
  uh:{name:'Scarf',wool:'#ffd23f',extra:g=>scarf(g,'#a3222b','#7c161f')},
  steps:{name:'Coffee run',wool:'#ff9ec4',build:[1.06,.95],stitch:(j,i)=>j>9?'#fff3da':0,extra:g=>{cyl(g,'#fffaf0',.3,.27,.2,.06,.17,.08,12);cyl(g,'#8b5a34',.3,.27,.2,.076,.07,.082,12);cyl(g,'#3b2a22',.3,.365,.2,.085,.025,.08,12)}},
  jcbside:{name:'Bookworm',wool:'#fff3da',extra:g=>{for(const s of [-1,1])for(let k=0;k<12;k++){const a=k/12*TAU;ball(g,'#6d3a1f',s*.115+.075*cos(a),.5+.075*sin(a),.285,.014)}box(g,'#6d3a1f',0,.51,.3,.05,.016,.016);box(g,'#2f5a78',0,.22,.31,.26,.19,.05);box(g,'#fffaf0',0,.225,.338,.225,.165,.014);box(g,'#c9b48c',0,.225,.348,.01,.165,.008)}},
  tower:{name:'Sweetheart',wool:'#e2434f',extra:g=>{for(const s of [-1,1]){const h=ball(g,'#fff1f3',s*.052,.275,.3,.062,.1,.03);h.rotation.z=-s*.62}for(const s of [-1,1])ball(g,'#ffc1cc',s*.05,.8,0,.062,.066,.04);ball(g,'#ffc1cc',0,.75,0,.06,.065,.038)}},
  front:{name:'Frog',wool:'#7cc35a',bill:'#f2c14b',build:[1.12,.88],stitch:(j,i)=>j>6&&front(i,4)?'#e6f3bd':0,extra:g=>{for(const s of [-1,1]){ball(g,'#7cc35a',s*.14,.62,.08,.09);ball(g,'#fffdf0',s*.14,.64,.13,.062);ball(g,'#17130f',s*.14,.645,.175,.03)}}},
  hayside:{name:'Wizard',wool:'#b79be8',extra:g=>{cyl(g,'#3c2a78',0,.65,0,.31,.03,.31,18);cyl(g,'#4a3591',0,.83,0,.2,.36,.02,14).rotation.x=-.12;for(const [x,y,z] of [[.09,.75,.13],[-.08,.84,.1],[.02,.93,.05]])ball(g,'#ffd84d',x,y,z,.026,.026,.012,0)}},
  rockside:{name:'Professor',wool:'#a88a6b',build:[1,1.05],stitch:(j,i)=>j>5&&j<11?(i%4===0||j%3===0?'#6d5138':'#8f7050'):0,extra:g=>{for(const s of [-1,1]){ball(g,'#f3efe6',s*.07,.395,.33,.075,.03,.03).rotation.z=-s*.35;ball(g,'#a3222b',s*.075,.29,.3,.07,.05,.035);ball(g,'#f3efe6',s*.27,.55,-.02,.07,.1,.12)}ball(g,'#7c161f',0,.29,.315,.03)}},
  marcus:{name:'Emperor',wool:'#f4f1ea',stitch:(j,i)=>j>5&&(i+j)%10<3?'#7b3f98':0,extra:g=>{for(let k=0;k<16;k++){const a=.5+k/15*(TAU-1);ball(g,k%2?'#e0b23a':'#f2cf5b',.235*sin(a),.62+.03*(k%2),.22*cos(a),.045,.075,.03).rotation.z=sin(a)*.5}}},
  archway:{name:'Poppy',wool:'#9fb27a',stitch:(j,i)=>(j+i)%7===0?'#7f9560':0,extra:g=>{for(let k=0;k<5;k++){const a=k/5*TAU;ball(g,'#dc3127',.09*sin(a),.73,.09*cos(a),.085,.045,.085)}ball(g,'#241a18',0,.765,0,.05,.035,.05)}},
  sciliside:{name:'Lab partner',wool:'#6fd0c8',stitch:(j,i)=>j>5&&!front(i,1)?'#fbfaf5':0,extra:g=>{for(const s of [-1,1]){const l=cyl(g,'#3a4a52',s*.105,.505,.285,.09,.05,.09,14);l.rotation.x=PI/2;const m=cyl(g,'#c9f0ff',s*.105,.505,.305,.07,.04,.07,14);m.rotation.x=PI/2;ball(g,'#17130f',s*.105,.505,.325,.03,.03,.012)}for(let k=0;k<14;k++){const a=.75+k/13*(TAU-1.5);ball(g,'#3a4a52',.262*sin(a),.505,.245*cos(a),.035,.028,.035)}}},
  quad:{name:'Snow day',wool:'#cfe8f7',stitch:(j,i)=>j===7&&i%2||j===8||j===9&&i%2?'#ffffff':j===6||j===10?'#4f8fc4':0,extra:g=>{for(const s of [-1,1])ball(g,'#e2434f',s*.275,.53,0,.05,.095,.095);for(let k=0;k<11;k++){const a=-1.35+k*.27;ball(g,'#b32f3a',.275*sin(a),.54+.22*cos(a),0,.035,.03,.035)}}},
  line:{name:'Chef',wool:'#ffb27a',extra:g=>{cyl(g,'#fffdf6',0,.7,0,.18,.13,.19,16);for(let k=0;k<7;k++){const a=k/7*TAU;ball(g,'#fffdf6',.12*sin(a),.82,.12*cos(a),.105,.09,.105)}ball(g,'#fffdf6',0,.87,0,.12,.09,.12);ball(g,'#e2434f',0,.345,.29,.085,.035,.03)}},
  gregorian:{name:'Strawberry',wool:'#ee4b55',build:[1.1,.92],stitch:(j,i)=>j>2&&(i*2+j*3)%7===0?'#ffe08a':0,extra:g=>{for(let k=0;k<7;k++){const a=k/7*TAU,l=ball(g,'#4f9a45',.13*sin(a),.68,.13*cos(a),.05,.03,.12);l.rotation.y=a}rod(g,'#3f7f38',[0,.68,0],[.05,.84,0],.025,.018,6)}},
  alumnae:{name:'Flower crown',wool:'#d9b6f2',extra:g=>{const c=['#ff7f9f','#ffd84d','#ffffff','#7fb6f0','#ff9d5c'];for(let k=0;k<10;k++){const a=k/10*TAU,x=.215*sin(a),z=.205*cos(a);ball(g,'#5f9a50',x*1.03,.605,z*1.03,.06,.03,.06);ball(g,c[k%5],x,.645,z,.052,.045,.052);ball(g,'#f6c945',x*1.1,.665,z*1.1,.022)}}},
  walk:{name:'Rainbow',wool:'#ffffff',stitch:j=>['#e2434f','#e2434f','#e2434f','#f58a3c','#f58a3c','#ffd23f','#ffd23f','#5fb85a','#5fb85a','#4f9fdc','#4f9fdc','#8d6bd0','#8d6bd0'][j],extra:g=>{ball(g,'#27242b',.05,.69,-.02,.25,.065,.23).rotation.z=-.16;rod(g,'#27242b',[.06,.72,-.02],[.075,.8,-.02],.014,.01,5)}},
  ice:{name:'Penguin',wool:'#2f3542',build:[.98,1.06],stitch:(j,i)=>j>5&&front(i,4)||j===4&&front(i,3)&&i||j===5&&front(i,4)?'#fbfaf5':0,extra:g=>{for(const s of [-1,1])ball(g,'#fbfaf5',s*.115,.5,.242,.052,.052,.025)}},
  water:{name:'Mallard',wool:'#a77a52',stitch:(j,i)=>j<5?'#1f7a54':j===5?'#ffffff':j>8&&front(i,5)?'#d9cdbd':0,bill:'#f0c23e',extra:g=>{for(const s of [-1,1])ball(g,'#3f63c0',s*.315,.31,-.03,.03,.05,.085);for(const k of [0,1])ball(g,'#26201d',k*.05-.025,.3+k*.04,-.33,.035,.035,.05)}},
  meeting:{name:'Bee',wool:'#ffcb2e',stitch:j=>j===5||j===8||j===11?'#2b2422':0,extra:g=>{for(const s of [-1,1]){rod(g,'#2b2422',[s*.07,.68,.05],[s*.13,.84,.1],.014,.012,5);ball(g,'#2b2422',s*.13,.85,.1,.035);ball(g,'#eef6fb',s*.15,.5,-.29,.13,.17,.03).rotation.z=-s*.5}}},
  uhroof:{name:'Graduate',wool:'#8f2430',stitch:(j,i)=>j===8||j===10?'#fff3da':0,bill:'#ffb52e',extra:g=>{birbCap(g,'#221e20');box(g,'#221e20',0,.79,-.01,.5,.028,.5).rotation.y=.4;ball(g,'#ffc845',0,.81,-.01,.025);rod(g,'#ffc845',[0,.81,-.01],[.27,.79,.1],.01,.01,4);rod(g,'#ffc845',[.27,.8,.1],[.28,.62,.11],.022,.03,6)}},
  saylesroof:{name:'Pumpkin',wool:'#f5832f',build:[1.2,.86],bill:'#ffd84d',stitch:(j,i)=>i%5===0?'#cf6019':0,extra:g=>{rod(g,'#4d6b35',[0,.66,0],[.06,.82,.01],.045,.03,7);for(const s of [-1,1]){ball(g,'#6f9a45',s*.12,.69,.02,.1,.018,.06).rotation.z=s*.25;ball(g,'#2b1a12',s*.125,.27,.315,.05,.03,.02)}ball(g,'#2b1a12',0,.25,.335,.09,.03,.02)}},
  rockroof:{name:'Owl',wool:'#8a5f3f',build:[1.05,1],stitch:(j,i)=>j>6&&front(i,4)?((i+j)%3?'#ead3aa':'#a97c50'):0,extra:g=>{for(const s of [-1,1]){ball(g,'#f2e2bd',s*.12,.5,.235,.105,.105,.035);ball(g,'#f5a52a',s*.12,.5,.262,.06,.06,.02);ball(g,'#17130f',s*.12,.5,.28,.034,.034,.014);const e=cyl(g,'#6d472d',s*.15,.71,.02,.065,.17,.005,6);e.rotation.z=-s*.35}}},
  hayroof:{name:'Night sky',wool:'#26346b',stitch:(j,i)=>(i*7+j*11)%17===0?'#fff2b0':(i*5+j*3)%23===0?'#9fc3ff':0,extra:g=>{for(let k=0;k<6;k++)ball(g,k%2?'#fff3da':'#5f7fd6',.02+k*.045,.69+.13*sin(k*.62),-.01-k*.02,.19-k*.026,.08,.19-k*.026);ball(g,'#fff3da',.32,.7,-.12,.055)}},
  sciliroof:{name:'Aviator',wool:'#c9d2d8',stitch:(j,i)=>j>5?((i>>1)+j)%2?'#a8b4bc':'#c9d2d8':0,extra:g=>{birbCap(g,'#6b4327');for(const s of [-1,1]){ball(g,'#6b4327',s*.25,.5,-.02,.05,.13,.1);const l=cyl(g,'#e0b23a',s*.09,.655,.185,.075,.05,.075,12);l.rotation.x=PI/2-.35;const m=cyl(g,'#a9dcf0',s*.09,.665,.21,.055,.03,.055,12);m.rotation.x=PI/2-.35}scarf(g,'#fffaf0','#e9e0cf')}},
  rattyroof:{name:'Cow',wool:'#fbf8f1',bill:'#ffb0bd',build:[1.1,.94],stitch:(j,i)=>[[3,4,2.6],[7,14,3],[9,6,2.8],[4,17,2],[10,0,1.6]].some(([a,b,r])=>hypot(j-a,min(abs(i-b),20-abs(i-b))*.9)<r)?'#2b2626':0,extra:g=>{for(const s of [-1,1]){rod(g,'#e9d6a8',[s*.12,.66,0],[s*.19,.8,.02],.035,.012,6);ball(g,'#2b2626',s*.27,.62,0,.09,.04,.05).rotation.z=-s*.35;ball(g,'#8c4a55',s*.035,.445,.4,.012)}}}
};
let birbField=null;
// An egg of wool in rows of stitches, a duck's bill, beads for eyes, feet, stubby wings and a tuft of yarn.
function birbShape(look){
  const g=new T.Group(),bill=look.bill||'#ff9d2b',[wide,tall]=look.build||[1,1],pos=[],nor=[],col=[],rows=13,round=20,h=.66,wool=new T.Color(look.wool),tone=new T.Color();
  const at=(j,i)=>{const a=j/rows*PI,k=(i+(j%2)*.5-.75)/round*TAU,r=.31*sin(a)*(1+.12*cos(a));return V(r*sin(k),.06+h*(1-cos(a))/2,r*cos(k)*.94)};
  for(let j=0;j<rows;j++)for(let i=0;i<round;i++){
    // Every stitch is a small bump: its middle stands out from its corners. Row 0 of the egg is at the feet.
    const c=look.stitch?.(rows-1-j,i);tone.copy(c?new T.Color(c):wool);
    const q=[at(j,i),at(j,i+1),at(j+1,i+1),at(j+1,i)],mid=q.reduce((s,p)=>s.add(p),V(0,0,0)).multiplyScalar(.25),out=mid.clone().sub(V(0,.36,0)).normalize();mid.addScaledVector(out,.012);
    // Rounded like a pillow: the shading bends away from the middle, and the edges are darker.
    const puff=p=>p.clone().sub(mid).normalize().multiplyScalar(.75).add(out).normalize(),put=(p,n,k)=>{pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r*k,tone.g*k,tone.b*k)};
    for(let e=0;e<4;e++){const A=q[e],B=q[(e+1)%4],n=B.clone().sub(A).cross(mid.clone().sub(A));if(n.lengthSq()<1e-12)continue;for(const p of n.dot(out)>0?[A,B]:[B,A])put(p,puff(p),.74);put(mid,out,1.04)}
  }
  const wing='#'+tone.copy(wool).multiplyScalar(.82).getHexString();
  for(const s of [-1,1]){ball(g,'#17130f',s*.115,.5,.25,.034,.034,.026);ball(g,'#ffffff',s*.115+.01,.512,.274,.009);ball(g,bill,s*.12,.045,.11,.085,.04,.12);ball(g,wing,s*.3,.33,-.01,.045,.12,.12).rotation.z=s*.35}
  ball(g,bill,0,.435,.315,.095,.028,.085);ball(g,'#'+tone.set(bill).multiplyScalar(.75).getHexString(),0,.41,.3,.075,.018,.07);
  if(look.extra)look.extra(g);else for(const a of [-.5,.1,.6])rod(g,look.wool,[0,.7,0],[a*.16,.82,-.05-abs(a)*.05],.012,.006,5);
  fuse(g);const rest=g.children[0].geometry,geo=new T.BufferGeometry();
  for(const [k,a] of [['position',pos],['normal',nor],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute([...a,...rest.attributes[k].array],3));
  geo.scale(wide,tall,wide);return geo;
}
function placeBirbs(){
  const shapes=birbs.map(p=>birbShape(birbLooks[p.id])),total=shapes.reduce((n,g)=>n+g.attributes.position.count,0);
  const body=new T.BatchedMesh(birbs.length,total,0,new T.MeshLambertMaterial({vertexColors:true,emissive:'#2a1e10'}));
  shapes.forEach((g,i)=>{body.addInstance(body.addGeometry(g));body.setColorAt(i,new T.Color(1,1,1));g.dispose()}); // Without colours three.js sets the material up again every frame.
  body.frustumCulled=body.sortObjects=false;body.castShadow=body.receiveShadow=false;dynamic.add(body);
  for(const p of birbs){
    if(!p.roof){const at=roomNear(p.x,p.z,.8,24);if(at)Object.assign(p,at)}
    p.y=webFloor(p.x,p.z,p.roof?1e6:elevation(p.x,p.z));
    // Should the building stand a little elsewhere, take the middle of the tallest roof close by.
    if(p.roof&&p.y<elevation(p.x,p.z)+6)Object.assign(p,summit(p,60));
  }
  birbField={body,spot:new T.Object3D()};
}
// Birbs still to be found close by, for the maps.
const birbsNear=reach=>birbs.filter(p=>!prefs.pots.includes(p.id)&&distance(p,player)<reach);
// Looking for one: its chirp carries, faster and higher the closer Bruno gets.
const seek={id:'',step:3,at:0};
function listenForBirbs(){
  if(state.panel||state.photo||state.run||player.fall)return;
  let p=null,d=36;
  for(const o of birbs)if(!prefs.pots.includes(o.id)){
    const l=hypot(distance(o,player),(o.y-player.y-elevation(player.x,player.z))*.8);if(l<d){d=l;p=o}
  }
  const step=!p?3:d<8?0:d<17?1:d<28?2:3;
  if(p?.id!==seek.id){seek.id=p?.id;seek.step=3}
  if(step<seek.step&&state.target?.id==='birb:'+seek.id||step===0&&seek.step>0)cue(['Hot! It’s right here','Warmer','A faint chirp nearby'][step],step?'info':'great',1300);
  seek.step=step;
  if(step<3&&state.time>=seek.at){seek.at=state.time+[.45,1,2][step];const f=[2349,1976,1568][step],v=[.045,.032,.02][step];note(f,.07,0,'sine',v);note(f*1.26,.09,.08,'sine',v)}
}
// The waypoint to a birb ends somewhere around it, always at the same place for the same one.
function roughly(p,i){
  for(let k=0;k<12;k++){
    const a=i*2.4+k*.9,d=14+i*7%9,x=p.x+d*sin(a),z=p.z+d*cos(a);
    if(!isBlocked(x,z,.8,0))return {x,z};
  }
  return p;
}
function tickBirbs(){
  const f=birbField;if(!f)return;
  f.body.visible=!state.activity;if(state.activity)return;
  listenForBirbs();
  const {spot,body}=f,t=prefs.motion?state.time:0;let n=0;
  birbs.forEach((p,i)=>{
    const d=distance(p,player),there=d<=240&&!prefs.pots.includes(p.id);
    if(body.getVisibleAt(i)!==there)body.setVisibleAt(i,there);
    if(!there)return;
    if(!state.panel&&!player.fall){
      const reach=state.mode===SWING||state.mode===3?3.6:state.mode?2.8:2.1;
      if(d<reach&&abs(player.y+elevation(player.x,player.z)+.7-p.y-.6)<reach){findBirb(p);body.setVisibleAt(i,false);return}
    }
    n++;
    // Far ones are drawn a little larger, so a dot of colour shows on a roof. Close by they look at Bruno and hop.
    const near=d<16,hop=near?abs(sin(t*5+p.x))*.16:0;
    spot.position.set(p.x,p.y+hop,p.z);spot.rotation.set(0,near?atan2(player.x-p.x,player.z-p.z):p.z+sin(t*.5+p.x)*.7,.07*sin(t*(near?5:1.3)+p.z));spot.scale.setScalar(1.25+min(1.1,max(0,d-30)*.012));
    spot.updateMatrix();body.setMatrixAt(i,spot.matrix);
  });
  body.visible=n>0;
}
function findBirb(p){
  prefs.pots.push(p.id);save();
  const n=prefs.pots.length,gift=birbGifts.find(g=>g[0]===n);
  note(988,.22);note(1319,.5,.09);puff(p.x,p.y-elevation(p.x,p.z)+.5,p.z,6,'dust',.8);
  toast(gift?'The birb makers send '+gift[2]+'! Look in the dressing room.':'Birb '+n+' of '+birbs.length+' · '+birbLooks[p.id].name,'birb',gift?4200:2600);
  mapTime=-1;
}
function birbsPanel(){
  const n=prefs.pots.length,gift=birbGifts.find(g=>g[0]>n);
  panel('birbs','Birbs',n+' of '+birbs.length+' found',`
    <p>Someone has been crocheting again. Twenty-four little ducks, no two alike, are hiding on the Hill, waiting for a bear to find them.</p>
    <div class="meter" role="img" aria-label="${n} of ${birbs.length} birbs found"><i></i></div>
    <p class="small">${gift?'Find '+(gift[0]-n)+' more and their makers send '+gift[2]+'.':'The whole flock! Everything they made for your wardrobe is yours.'} The waypoint only leads to the neighborhood: listen for chirps, which quicken as you get closer. Birbs right by you show on the map as yellow dots. ${birbs.filter(p=>p.roof).length} are on roofs: swing or glide.</p>
    <div class="bearList">${birbs.map((p,i)=>{const got=prefs.pots.includes(p.id);return `<button data-birb="${i}"${got?' disabled':''}>${icon(got?'check':'birb',22)}<span>${p.name}${p.roof?' · Roof':''}<small>${got?'Found: '+birbLooks[p.id].name:p.clue}</small></span>${got?'':icon('flag',17)}</button>`}).join('')}</div>
    <p class="small">A tribute to Birbs at Brown, the students who have hidden crocheted birds around the real campus since 2023. This hunt is a fan’s, not theirs: find them at @birbsatbrown.</p>
    <button class="primary" id="birbsDone">Back to campus</button>`);
  $('overlay').querySelector('.meter i').style.width=n/birbs.length*100+'%';
  $('birbsDone').onclick=closePanel;
  $('overlay').querySelectorAll('[data-birb]').forEach(b=>b.onclick=()=>{
    const p=birbs[b.dataset.birb],at=p.roof?groundFor(p.x,p.z):roughly(p,+b.dataset.birb);
    closePanel();
    // The waypoint leads to about the right spot. Bruno has to look around for himself.
    state.target={id:'birb:'+p.id,name:p.name,x:at.x,z:at.z,yaw:state.yaw,radius:6,spot:true};state.first=false;updateLocation();
    if(p.roof)toast('It’s on the roof: swing up with 5 or glide over with 4','birb',3600);
  });
}
