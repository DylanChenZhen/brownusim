// Bruno's dressing room: jerseys, hats and other finds, with a mirror. Things to wear hang on the model like the
// graduation cap does, so they show in the yearbook, in rooms and on postcards. A look is saved as "hat,face,neck,back".
const wearSlots=['hat','face','neck','back'];
const wears={
  hat:[['beanie','Beanie'],['boater','Straw boater'],['bowler','Bowler',p=>p.pots.length>=24,'Find all 24 cracked pots']],
  face:[['shades','Sunglasses'],['specs','Round specs',p=>p.pots.length>=6,'Find 6 cracked pots']],
  neck:[['scarf','Scarf'],['bow','Bow tie',p=>p.pots.length>=14,'Find 14 cracked pots']],
  back:[['pack','Backpack'],['cape','Cape',p=>runs.every(r=>runKey(r) in p.best),'Finish all seven campus runs']]
};
const wearNames={hat:'Head',face:'Eyes',neck:'Neck',back:'Back'};
const wearOwned=(slot,id,p=prefs)=>{const w=wears[slot].find(w=>w[0]===id);return !!w&&(!w[2]||!!w[2](p))};
// A saved look with anything unknown or not yet earned taken off.
const cleanLook=(look,p)=>wearSlots.map((slot,i)=>{const id=String(look).split(',')[i]??'';return wearOwned(slot,id,p)?id:''}).join();
const worn={};
function makeWears(){
  const make=(id,parent,y,build)=>{const g=worn[id]=group(parent,0,y,0);g.name='wear-'+id;build(g);fuse(g);for(const m of g.children)m.castShadow=false;g.visible=false};
  const {head,body}=bruno,red2='#ac1824';
  make('beanie',head,0,g=>{cyl(g,'#fff2d1',0,.35,.04,.545,.17,.5,18);cyl(g,red2,0,.5,.05,.5,.19,.37,18);cyl(g,red2,0,.63,.06,.37,.1,.16,18);ball(g,'#fff2d1',0,.75,.07,.13)});
  make('boater',head,0,g=>{cyl(g,'#ecd08c',0,.41,0,.8,.045,.8,24);cyl(g,'#ecd08c',0,.55,0,.45,.25,.44,24);cyl(g,red2,0,.48,0,.462,.1,.462,24)});
  make('bowler',head,0,g=>{cyl(g,'#2f2723',0,.41,0,.67,.05,.7,24);cyl(g,'#2f2723',0,.51,0,.46,.17,.45,24);ball(g,'#2f2723',0,.58,0,.45,.27,.45,2);cyl(g,'#8c2a26',0,.48,0,.47,.09,.468,24)});
  const lens=(g,c,r)=>{for(const s of [-1,1]){const o=cyl(g,c,s*.225,.07,-.563,r,.03,r,16);o.rotation.x=PI/2}};
  make('shades',head,0,g=>{lens(g,'#1c1a20',.155);box(g,'#1c1a20',0,.12,-.57,.3,.045,.03);for(const s of [-1,1])rod(g,'#1c1a20',[s*.37,.11,-.54],[s*.58,.13,-.05],.022)});
  make('specs',head,0,g=>{
    for(const s of [-1,1]){ring(g,'#c99a3c',s*.225,.07,-.567,.15,.021,20);rod(g,'#c99a3c',[s*.37,.09,-.55],[s*.58,.13,-.05],.016)}
    rod(g,'#c99a3c',[-.08,.1,-.585],[.08,.1,-.585],.016)});
  make('scarf',body,1.33,g=>{
    for(let i=0;i<14;i++){const a=i/14*TAU,o=box(g,i%2?'#fff2d1':red2,sin(a)*.44,.012*sin(a*3),cos(a)*.41,.215,.17,.11);o.rotation.y=a}
    for(let i=0;i<5;i++)box(g,i%2?'#fff2d1':red2,.2+.012*i,-.13-.12*i,-.47+.012*i,.2,.12,.055)});
  make('bow',body,1.28,g=>{for(const s of [-1,1]){const o=cyl(g,red2,s*.135,0,-.475,.15,.2,.035,4);o.rotation.set(0,PI/4*0,s*PI/2);o.scale.z*=.6}ball(g,'#8c2a26',0,0,-.49,.06)});
  make('pack',body,.94,g=>{
    ball(g,'#2c5a78',0,.05,.47,.33,.42,.2,2);box(g,'#234a63',0,-.1,.63,.36,.26,.12);box(g,'#f1cf72',0,.04,.695,.12,.03,.02);
    for(const s of [-1,1]){rod(g,'#234a63',[s*.27,.4,.33],[s*.3,.3,-.33],.045);rod(g,'#234a63',[s*.3,.3,-.33],[s*.33,-.18,-.3],.045)}});
  make('cape',body,1.3,g=>{
    // Falls from the shoulders and flares out at the hem.
    for(let i=0;i<7;i++){const a=(i-3)*.27,o=box(g,i%2?'#8f1a22':red2,sin(a)*.6,-.46,.36+cos(a)*.2,.2,.98,.035);o.rotation.set(-.2,a,0)}
    for(const s of [-1,1])rod(g,'#e2a01c',[s*.42,-.02,.24],[s*.12,-.05,-.45],.03);ball(g,'#e2a01c',0,-.06,-.47,.06)});
}
makeWears();
let wearing='';
function wearLook(look=prefs.look,hat=!graduationCap.visible){
  const key=look+hat;if(key===wearing)return;wearing=key;
  const on=new Set(look.split(',').slice(hat?0:1));
  for(const id in worn)worn[id].visible=on.has(id);
}
// A look as a number for other players: two bits a slot, from hat to back, 0 for nothing.
const lookNumber=(look=prefs.look)=>look.split(',').reduce((n,id,i)=>n+(wears[wearSlots[i]].findIndex(w=>w[0]===id)+1<<2*i),0);
function dressPeer(actor,{look,cap}){
  const key=look+(cap?256:0);if(actor.dressed===key)return;actor.dressed=key;
  wearSlots.forEach((slot,i)=>wears[slot].forEach(([id],n)=>actor.body.getObjectByName('wear-'+id).visible=(look>>2*i&3)===n+1&&!(cap&&!i)));
}
// Copies of the model for team portraits go without: the others chose their own clothes.
function undress(model,all){for(const id in worn)if(all||wears.hat.some(w=>w[0]===id)){const o=model.getObjectByName('wear-'+id);if(o)o.visible=false}}
function setWear(slot,id){
  const parts=prefs.look.split(','),i=wearSlots.indexOf(slot);
  // One hat at a time, and the mortarboard is one.
  if(slot==='hat')prefs.cap=id==='grad';
  parts[i]=id==='grad'||parts[i]===id?'':id;prefs.look=parts.join();save();
}
function wardrobePanel(turnTo){
  let angle=typeof turnTo==='number'?turnTo:.45,raf=0;
  const names=['Cardinal','Espresso','Gold','Blue'],locks=[,,prefs.bears.length<4&&'Find all four bears',prefs.drops.length<3&&'Finish the Blue Room run'];
  const chip=(slot,id,name,on,lock)=>`<button class="sub" data-wear="${slot}:${id}" aria-pressed="${!!on}"${lock?' disabled title="'+lock+'"':''}>${name}${lock?'<small>'+lock+'</small>':''}</button>`;
  const look=()=>prefs.look.split(',');
  panel('wardrobe','Dressing room','Bruno’s wardrobe',`
    <div class="mirror"><canvas id="mirror" width="440" height="440" role="img" aria-label="Bruno in the mirror"></canvas>
      <input type="range" id="mirrorTurn" min="-3.2" max="3.2" step=".1" value="${angle}" aria-label="Turn Bruno around"></div>
    <h2>Jersey</h2><div class="wearRow">${names.map((n,i)=>chip('jersey',i,n,prefs.outfit===i,locks[i])).join('')}</div>
    ${wearSlots.map((slot,i)=>`<h2>${wearNames[slot]}</h2><div class="wearRow">${chip(slot,'','Nothing',!look()[i]&&!(slot==='hat'&&prefs.cap))}${slot==='hat'?chip('hat','grad','Graduation cap',prefs.cap,!prefs.stamps.includes(5)&&'Finish Commencement'):''}${wears[slot].map(w=>chip(slot,w[0],w[1],look()[i]===w[0],!wearOwned(slot,w[0])&&w[3])).join('')}</div>`).join('')}
    <button class="primary" id="wardrobeDone">${icon('check',18)} Looking good</button>`,'wardrobePanel');
  const draw=()=>{raf=0;const c=$('mirror');if(c)paintMirror(c,angle)},redraw=()=>{raf||=requestAnimationFrame(draw)};
  draw();
  const refresh=()=>{
    $('overlay').querySelectorAll('[data-wear]').forEach(b=>{
      const [slot,id]=b.dataset.wear.split(':'),now=look()[wearSlots.indexOf(slot)];
      b.setAttribute('aria-pressed',slot==='jersey'?prefs.outfit===+id:id==='grad'?prefs.cap:id?now===id:!now&&!(slot==='hat'&&prefs.cap));
    });
    redraw();
  };
  $('overlay').querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{
    const [slot,id]=b.dataset.wear.split(':');
    if(slot==='jersey'){prefs.outfit=+id;save();colorJersey()}else setWear(slot,id);
    fx('switch');refresh();
  });
  $('mirrorTurn').oninput=()=>{angle=+$('mirrorTurn').value;redraw()};
  let at=null;const c=$('mirror');
  c.onpointerdown=e=>{at=e.clientX;c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(at===null)return;angle+=(e.clientX-at)*.011;at=e.clientX;angle=atan2(sin(angle),cos(angle));$('mirrorTurn').value=angle;redraw()};
  c.onlostpointercapture=()=>at=null;
  $('wardrobeDone').onclick=closePanel;
}
function paintMirror(canvas,angle){
  const model=bruno.pivot.clone(true),c=canvas.getContext('2d'),w=canvas.width,on=new Set(prefs.look.split(','));
  model.position.set(0,0,0);model.scale.setScalar(1);model.rotation.set(0,PI+angle,0);
  for(let i=0;i<2;i++){const s=i?1:-1;model.getObjectByName('arm'+i).rotation.set(.12,0,.26*s);model.getObjectByName('leg'+i).rotation.set(0,0,0)}
  model.getObjectByName('head').rotation.set(0,0,0);
  model.getObjectByName('mortarboard').visible=prefs.cap;
  for(const id in worn)model.getObjectByName('wear-'+id).visible=on.has(id)&&!(prefs.cap&&wears.hat.some(h=>h[0]===id));
  const glow=c.createRadialGradient(w/2,w*.45,w*.05,w/2,w*.5,w*.62);glow.addColorStop(0,'#fff6df');glow.addColorStop(1,'#e3c594');
  c.fillStyle=glow;c.fillRect(0,0,w,w);c.fillStyle='#5a34182e';c.beginPath();c.ellipse(w/2,w*.875,w*.2,w*.035,0,0,TAU);c.fill();
  c.drawImage(portraitCanvas(model,w),0,0);
}
