// Bruno's dressing room, where he is drawn as anybody likes him: fur, face, clothes, hats and more, on a bear who turns
// about on a little stage. The choices themselves are in clothes.js.
let wearing='';
// Put the saved look on Bruno, if it isn't on yet. A mortarboard goes in place of the hat.
function wearLook(){
  const cap=graduationCap.visible,key=prefs.look+'|'+prefs.bear+'|'+prefs.outfit+cap;if(key===wearing)return;wearing=key;
  const look=readLook();bruno.dress(look,cap);rideMat.color.set(rideColors[look.ride][1]);
}
const wearsNow=(rig=bruno)=>[...rig.has].filter(([k,o])=>k.startsWith('wear')&&o.visible).map(([,o])=>o.userData.is);
// What the game before this version sent: two bits a slot, from hat to back, and 0 for anything newer than that.
const lookNumber=(look=readLook())=>wearSlots.reduce((n,slot,i)=>n+((look[slot]<=[3,2,2,2][i]?look[slot]:0)<<2*i),0);
const plainNumber=n=>({...plainLook(),...Object.fromEntries(wearSlots.map((slot,i)=>[slot,(n>>2*i&3)<=[3,2,2,2][i]?n>>2*i&3:0]))});
function setWear(slot,id){
  const parts=prefs.look.split(','),i=wearSlots.indexOf(slot);
  // One hat at a time, and the mortarboard is one.
  if(slot==='hat')prefs.cap=id==='grad';
  parts[i]=id==='grad'||parts[i]===id?'':id;prefs.look=parts.join();save();
}
function setLook(field,n){const look=readLook();look[field]=n;writeLook(look);save()}
// Three looks can be put aside: each is the list of choices and whether the mortarboard is on.
const cleanCloset=s=>{
  const out=[0,1,2].map(i=>{const n=(String(s).split(';')[i]??'').split('.').map(Number);return unpackLook(n.slice(0,-1))&&[0,1].includes(n.at(-1))?n.join('.'):''});
  return out.some(Boolean)?out.join(';'):'';
};
const closetAt=i=>{const n=cleanCloset(prefs.closet).split(';')[i];if(!n)return null;const list=n.split('.').map(Number);return {look:unpackLook(list.slice(0,-1)),cap:!!list.at(-1)}};
function keepLook(i){const all=(cleanCloset(prefs.closet)||';;').split(';');all[i]=[...packLook(),prefs.cap?1:0].join('.');prefs.closet=all.join(';');save()}
const wearCloset=i=>{const c=closetAt(i);if(c){writeLook(c.look);prefs.cap=c.cap&&prefs.stamps.includes(5);if(prefs.cap)prefs.look=','+prefs.look.split(',').slice(1).join();save()}};
// Something nobody chose, out of all that has been earned.
function randomLook(random=Math.random){
  const look=plainLook(),any=n=>floor(random()*n),maybe=(p,n)=>random()<p?1+any(n):0;
  look.fur=random()<.7?any(9):any(furs.length);look.mark=random()<.5?any(2):any(marks.length);look.eyes=any(eyeStyles.length);look.iris=any(eyeColors.length);
  look.ears=random()<.5?0:any(earShapes.length);look.build=random()<.5?0:any(builds.length);look.top=any(tops.length-1);
  do look.cloth=any(clothColors.length);while(!clothOwned(look.cloth));
  look.edge=random()<.5?0:any(edgeColors.length);look.number=random()<.4?0:1+any(100);look.shoes=any(shoes.length);look.shoeColor=any(clothColors.length+1);
  for(const [slot,p] of [['hat',.7],['face',.4],['neck',.4],['back',.35],['held',.25]]){look[slot]=maybe(p,wears[slot].length);if(look[slot]&&!wearOwned(slot,wearOf(slot,look[slot])[0]))look[slot]=0}
  look.accent=any(clothColors.length+1);look.ride=any(rideColors.length);return look;
}
const wardrobeTabs=[['fur','paw','Fur'],['face','face','Face'],['top','hanger','Top'],['hat','cap','Hats'],['more','star','Extras'],['feet','bike','Feet'],['looks','bookmark','Looks']];
let wardrobeTab='fur';
function wardrobePanel(turnTo){
  let angle=typeof turnTo==='number'?turnTo:-.45,raf=0,then=0,spin=0,cheer=0;
  const swatch=(field,i,name,color,color2,lock)=>`<button class="swatch" data-look="${field}:${i}" aria-label="${name}${lock?', locked: '+lock:''}" title="${name}${lock?' · '+lock:''}"${lock?' disabled':''} data-colors="${color},${color2??color}"><i></i>${lock?icon('lock',15):''}</button>`;
  const chip=(data,name,lock)=>`<button class="sub" ${data}${lock?' disabled title="'+lock+'"':''}>${name}${lock?'<small>'+lock+'</small>':''}</button>`;
  const row=(title,items,style='',now='')=>`<h2 id="wear-${now||title}">${title}${now?' <span data-now="'+now+'"></span>':''}</h2><div class="wearRow ${style}" role="group" aria-labelledby="wear-${now||title}">${items.join('')}</div>`;
  const swatches=(title,field,list,at=0)=>row(title,list.map((c,i)=>swatch(field,i+at,c[0],c[1],c[2]?.startsWith?.('#')?c[2]:undefined)),'swatches',field);
  const chips=(title,field,names)=>row(title,names.map((n,i)=>chip('data-look="'+field+':'+i+'"',n)));
  const cloth=clothColors.map((c,i)=>chipSwatch(i)),anyColor=[['As it comes','#fff2d1','#ac1824'],...clothColors.map(c=>[c[0],c[1]])];
  function chipSwatch(i){const c=clothColors[i],lock=!clothOwned(i)&&c[4];return `<button class="swatch" data-wear="jersey:${i}" aria-label="${c[0]}${lock?', locked: '+lock:''}" title="${c[0]}${lock?' · '+lock:''}"${lock?' disabled':''} data-colors="${c[1]},${c[1]}"><i></i>${lock?icon('lock',15):''}</button>`}
  const wearRow=slot=>row(wearNames[slot],[chip(`data-wear="${slot}:"`,'Nothing'),...slot==='hat'?[chip('data-wear="hat:grad"','Graduation cap',!prefs.stamps.includes(5)&&'Finish Commencement')]:[],...wears[slot].map(w=>chip(`data-wear="${slot}:${w[0]}"`,w[1],!wearOwned(slot,w[0])&&w[3]))]);
  const pages={
    fur:swatches('Fur','fur',furs)+chips('Markings','mark',marks.map(m=>m.name))+chips('Ears','ears',earShapes.map(e=>e[0]))+chips('Build','build',builds.map(b=>b[0])),
    face:chips('Eyes','eyes',eyeStyles)+swatches('Eye color','iris',eyeColors)+wearRow('face').replace('>Eyes<','>Glasses<'),
    top:chips('Clothes','top',tops.map(t=>t.name))+row('Color',cloth,'swatches','cloth')+row('Trim',[swatch('edge',0,'Matching','#fff2d1','#ac1824'),...edgeColors.slice(1).map((c,i)=>swatch('edge',i+1,c[0],c[1]))],'swatches','edge')+
      `<h2>Number</h2><div class="wearRow numberRow">${chip('data-look="number:0"','The big B')}<button class="sub" id="numberDown" aria-label="One less">−</button><input type="range" id="number" min="0" max="99" step="1" aria-label="Number on the back"><button class="sub" id="numberUp" aria-label="One more">+</button><output id="numberNow" for="number"></output></div>
      <div class="wearRow years">${[26,27,28,29,30].map(n=>chip('data-look="number:'+(n+1)+'"','Class of ’'+n)).join('')}</div>`,
    hat:wearRow('hat'),
    more:wearRow('neck')+wearRow('back')+row(wearNames.held,['Nothing',...wears.held.map(w=>w[1])].map((n,i)=>chip('data-look="held:'+i+'"',n)))+swatches('Color of what he wears','accent',anyColor),
    feet:row('Feet',shoes.map((s,i)=>chip('data-look="shoes:'+i+'"',s[1])))+swatches('Shoe color','shoeColor',anyColor)+swatches('Bike, cart and glider','ride',rideColors),
    looks:`<p class="small">Keep up to three looks and change between them any time.</p><div class="closet">${[0,1,2].map(i=>`<div><b>Look ${i+1}</b><span data-closet="${i}"></span><button class="sub" data-keep="${i}">Keep this one</button><button class="sub" data-put="${i}">Put on</button></div>`).join('')}</div>`
  };
  panel('wardrobe','Dressing room','Bruno, your way',`
    <div class="mirror"><canvas id="mirror" width="640" height="640" role="img" aria-label="Bruno on a small stage. Drag to turn him."></canvas>
      <input type="range" id="mirrorTurn" min="-3.2" max="3.2" step=".1" value="${angle}" aria-label="Turn Bruno around">
      <div class="mirrorRow"><button class="sub" id="surprise">${icon('dice',17)} Surprise me</button><button class="sub" id="undress">${icon('retry',16)} Classic</button></div></div>
    <div class="wearTabs" role="tablist" aria-label="What to change">${wardrobeTabs.map(([id,i,name])=>`<button role="tab" id="tab-${id}" data-tab="${id}" aria-controls="page-${id}">${icon(i,19)}<span>${name}</span></button>`).join('')}</div>
    <div class="wearPages">${wardrobeTabs.map(([id])=>`<div role="tabpanel" id="page-${id}" data-page="${id}" aria-labelledby="tab-${id}">${pages[id]}</div>`).join('')}</div>
    <button class="primary" id="wardrobeDone">${icon('check',18)} Looking good</button>`,'wardrobePanel');
  const box=$('overlay'),all=s=>[...box.querySelectorAll(s)],stage=mirror=new Mirror($('mirror'));
  // The page's rules against inline styles leave the colours of the swatches to the script.
  for(const b of all('[data-colors]')){const [a,c]=b.dataset.colors.split(',');b.firstChild.style.background=a===c?a:`linear-gradient(135deg,${a} 50%,${c} 50%)`}
  const draw=now=>{
    raf=0;if(stage!==mirror)return;
    const live=prefs.motion;
    if(!live||now-then>30){const dt=min(.1,(now-then)/1000);then=now;if(spin&&live){angle+=spin*dt;$('mirrorTurn').value=angle=atan2(sin(angle),cos(angle));spin*=Math.exp(-dt*3);if(abs(spin)<.05)spin=0}stage.paint(angle,live?now/1000:0,live&&cheer>now)}
    if(live)redraw();
  },redraw=()=>{raf||=requestAnimationFrame(draw)};
  const refresh=()=>{
    const look=readLook(),worn=prefs.look.split(',');
    for(const b of all('[data-look]')){const [k,i]=b.dataset.look.split(':');b.setAttribute('aria-pressed',look[k]===+i)}
    for(const b of all('[data-wear]')){
      const [slot,id]=b.dataset.wear.split(':'),now=worn[wearSlots.indexOf(slot)];
      b.setAttribute('aria-pressed',slot==='jersey'?prefs.outfit===+id:id==='grad'?prefs.cap:id?now===id:!now&&!(slot==='hat'&&prefs.cap));
    }
    const names={fur:furs,iris:eyeColors,cloth:clothColors,edge:edgeColors,accent:anyColor,shoeColor:anyColor,ride:rideColors};
    for(const s of all('[data-now]'))s.textContent=names[s.dataset.now][look[s.dataset.now]][0];
    $('number').value=max(0,look.number-1);$('numberNow').textContent=look.number?look.number-1:'B';
    for(const s of all('[data-closet]')){const c=closetAt(+s.dataset.closet);s.textContent=c?furs[c.look.fur][0]+' · '+tops[c.look.top].name:'Empty';box.querySelector('[data-put="'+s.dataset.closet+'"]').disabled=!c}
    redraw();
  };
  const changed=(sound='switch')=>{fx(sound);colorJersey();refresh()};
  const openTab=(id,focus)=>{
    wardrobeTab=id;
    for(const b of all('[data-tab]')){const on=b.dataset.tab===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus({preventScroll:true});if(on)b.scrollIntoView?.({block:'nearest',inline:'nearest'})}
    for(const p of all('[data-page]'))p.hidden=p.dataset.page!==id;
    const c=box.querySelector('.content');c.scrollTop=min(c.scrollTop,0);
  };
  // Arrows move between the tabs, as LB and RB do on a gamepad (padMenu in play.js).
  const step=(d,focus=true)=>openTab(wardrobeTabs[(wardrobeTabs.findIndex(t=>t[0]===wardrobeTab)+d+wardrobeTabs.length)%wardrobeTabs.length][0],focus);
  box.querySelector('.wearTabs').onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.code];if(d){e.preventDefault();step(d)}};
  for(const b of all('[data-tab]'))b.onclick=()=>{openTab(b.dataset.tab);fx('switch')};
  for(const b of all('[data-look]'))b.onclick=()=>{const [k,i]=b.dataset.look.split(':');setLook(k,+i);changed()};
  for(const b of all('[data-wear]'))b.onclick=()=>{
    const [slot,id]=b.dataset.wear.split(':');
    if(slot==='jersey'){prefs.outfit=+id;save()}else setWear(slot,id);
    changed();
  };
  const number=n=>{setLook('number',clamp(n,0,99)+1);colorJersey();refresh()};
  $('number').oninput=()=>number(+$('number').value);
  $('numberDown').onclick=()=>number(+$('number').value-1);$('numberUp').onclick=()=>number(+$('number').value+1);
  for(const b of all('[data-keep]'))b.onclick=()=>{keepLook(+b.dataset.keep);changed('stamp')};
  for(const b of all('[data-put]'))b.onclick=()=>{wearCloset(+b.dataset.put);changed()};
  $('surprise').onclick=()=>{prefs.cap=false;writeLook(randomLook());save();cheer=performance.now()+1300;changed()};
  $('undress').onclick=()=>{prefs.cap=false;writeLook(plainLook());save();changed()};
  $('mirrorTurn').oninput=()=>{angle=+$('mirrorTurn').value;spin=0;redraw()};
  let at=null,moved=0;const c=$('mirror');
  c.onpointerdown=e=>{at=e.clientX;moved=performance.now();spin=0;c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{
    if(at===null)return;const now=performance.now(),d=(e.clientX-at)*.011;angle+=d;at=e.clientX;spin=clamp(d/max(.008,(now-moved)/1000),-7,7);moved=now;
    angle=atan2(sin(angle),cos(angle));$('mirrorTurn').value=angle;redraw();
  };
  c.onlostpointercapture=()=>{at=null;if(performance.now()-moved>90)spin=0};
  state.wardrobeStep=step;
  $('wardrobeDone').onclick=closePanel;openTab(wardrobeTab);refresh();draw(performance.now());
}
// The live picture: a bear of his own on a round stage, drawn with the pen like the campus.
let mirror=null;
function leaveMirror(){mirror?.dispose();mirror=null}
class Mirror{
  constructor(canvas){
    this.canvas=canvas;this.size=canvas.width;this.context=canvas.getContext('2d');
    const world=this.world=new T.Scene();world.background=new T.Color('#f3e3c3');
    world.add(new T.HemisphereLight('#fff7df','#eea888',1.9));
    const key=new T.DirectionalLight('#fff7ee',2.3);key.position.set(-5,9,8);world.add(key);
    const f=form('mirrorStage',()=>{const f=new BearShape();f.skin(tube([[-.34,1.52],[-.1,1.52],[-.08,1.46]],40),maroon);f.skin(tube([[-.1,1.56],[-.03,1.56],[-.0,1.53]],40),'#e2b04a');f.skin(tube([[-.02,1.42],[.006,1.42]],40),'#e3d2ae');return f.painted()});
    this.stage=new T.Mesh(f,tinted);world.add(this.stage);
    this.turn=group(world);this.rig=new Rig(this.turn);this.cap=graduationCap.clone(true);this.rig.head.add(this.cap);shade(this.turn,0,0,2.1,1.9,.02);
    this.lens=new T.PerspectiveCamera(22.5,1,2,20);this.lens.position.set(0,2.3,7.4);this.lens.lookAt(0,1.24,0);this.lens.updateMatrixWorld();
    this.target=new T.WebGLRenderTarget(this.size,this.size,inked()?{}:{colorSpace:T.SRGBColorSpace,samples:4});
    this.pixels=new Uint8Array(this.size**2*4);this.image=this.context.createImageData(this.size,this.size);
  }
  paint(angle,t,cheer){
    const {rig,size:n,pixels,image}=this,look=readLook();
    this.cap.visible=prefs.cap;rig.dress(look,prefs.cap);this.turn.rotation.y=PI+angle;
    poseBear(rig,{mode:0,phase:0,speed:0,t,still:!t,cheer,idle:t&&!cheer?(r,t)=>idleHabit(r,t,4+t%60,false):null});
    if(!t)for(let i=0;i<2;i++)rig.arms[i].rotation.z=(i?1:-1)*.24;
    rig.setMood(cheer?'glad':'calm');rig.face(t,!t);
    drawScene(this.world,this.lens,this.target);
    renderer.readRenderTargetPixels(this.target,0,0,n,n,pixels);
    for(let i=0;i<n;i++)image.data.set(pixels.subarray(i*n*4,(i+1)*n*4),(n-1-i)*n*4);
    for(let i=3;i<image.data.length;i+=4)image.data[i]=255;
    this.context.putImageData(image,0,0);
  }
  dispose(){this.target.dispose();this.target=null;this.rig.dispose();renderer.renderLists.dispose?.()}
}
