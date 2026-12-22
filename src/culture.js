// These short field studies are game activities, independent of Brown's catalog.
const courses=[
  {id:'rock',title:'Campus folklore',icon:'book',blurb:'Catch a coin in Professor Carberry’s cracked pot.'},
  {id:'jos',title:'Food & community',icon:'star',blurb:'Take the late shift and make a Spicy With.'},
  {id:'carrie',title:'Architecture',icon:'hall',blurb:'Read the hands on the clock above the Quiet Green.'},
  {id:'amphi',title:'Music & space',icon:'music',blurb:'Try a short call and response at the amphitheater.'},
  {id:'ladd',title:'Astronomy & time',icon:'scope',blurb:'Use the stars to set Providence’s clocks.'}
];
const courseFor=id=>courses.find(c=>c.id===id);
const courseDone=id=>prefs.courses.includes(id);
function coursePanel(){
  panel('courses','Shopping period','Open Curriculum',`
    <p>Since 1969, Brown students have shaped their own studies through the Open Curriculum. Try a field study in any order. Pick two to earn a patch for Bruno.</p>
    <div class="courseList">${courses.map(c=>`<button class="courseLink" data-study="${c.id}">${icon(courseDone(c.id)?'check':c.icon,24)}<span>${c.title}<small>${placeById(c.id).name} · ${c.blurb}</small></span>${icon('right',17)}</button>`).join('')}</div>
    <p class="small">These mini-classes are original activities for the game. Explore freely and change subjects whenever you like.</p>
    <button class="sub" id="backJournal">${icon('book',18)} My journal</button>`);
  document.querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.study,p=placeById(id);
    travel(p);
    placePanel(p,true);
  });
  $('backJournal').onclick=journalPanel;
}
function placePanel(p,study=false){
  if(!p||p.clue)return;
  let associated=events.map((e,i)=>({...e,index:i})).filter(e=>e.loc===p.id);
  const c=courseFor(p.id),plate=photoWalk.findIndex(o=>o.id===p.id);
  panel('place',p.name,p.area+' · College Hill',`
    <p>${p.fact}</p>
    ${p.id==='memorial'?'<h2>University Hall</h2><p>'+placeById('university').fact+'</p><p class="small">The memorial grew out of Brown’s investigation into its ties to slavery and the transatlantic slave trade.</p>':''}
    ${['university','quiet'].includes(p.id)?'<button class="sub" id="toMemorial">'+icon('pin',17)+' Visit the Slavery Memorial</button>':''}
    ${['ittleson','nelson'].includes(p.id)?'<button class="primary" id="stadiumTrip">'+icon('music',18)+' Halftime at Brown Stadium '+icon('right',16)+'</button>':''}
    ${p.id==='riverwalk'?'<button class="primary" id="playWater">'+icon('flame',18)+' WaterFire boat ride '+icon('right',16)+'</button>':''}
    ${interiors[p.id]?'<button class="primary" id="enterRoom">'+icon(interiors[p.id].icon,18)+' Enter '+interiors[p.id].name+icon('right',17)+'</button>':''}
    ${c?`<button class="courseLink" id="fieldwork">${icon(courseDone(p.id)?'check':c.icon,24)}<span>${courseDone(p.id)?'Replay':study?'Begin':'Try'} · ${c.title}<small>${c.blurb}</small></span>${icon('right',17)}</button>`:''}
    ${p.id==='meeting'&&prefs.stamps.includes(5)?classPhotoButton():''}
    ${p.id==='salomon'?'<button class="primary" id="shopClasses">Shop classes '+icon('book',17)+'</button>':''}
    ${associated.map(e=>`<button class="sub" data-event="${e.index}">${icon(e.icon,17)}${e.name}</button>`).join('')}
    ${plate>=0?'<button class="sub" id="openPlate">'+icon('camera',17)+' Photo walk · '+photoWalk[plate].date+icon('right',16)+'</button>':''}
    <div class="row placeTools"><button class="sub" id="placeMap">${icon('map',17)} Campus map</button>
    <button class="primary" id="placeDone">Keep exploring ${icon('arrow',17)}</button></div>`,'placeCard');
  if($('takeClassPhoto'))$('takeClassPhoto').onclick=openClassPhoto;
  if($('openPlate'))$('openPlate').onclick=()=>albumPanel(plate);
  if($('toMemorial'))$('toMemorial').onclick=()=>travel(placeById('memorial'));
  if($('playWater'))$('playWater').onclick=riverBrief;
  if($('stadiumTrip'))$('stadiumTrip').onclick=bandBrief;
  if($('enterRoom'))$('enterRoom').onclick=()=>visit(p.id);
  if(c)$('fieldwork').onclick=()=>fieldwork(c);
  if($('shopClasses'))$('shopClasses').onclick=coursePanel;
  $('placeMap').onclick=()=>openMap(p.id);
  $('placeDone').onclick=closePanel;
  document.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>eventDetail(+b.dataset.event));
}
function fieldwork(c){
  if(c.id==='jos')buildSandwich(c);
  if(c.id==='rock')coinGame(c);
  if(c.id==='carrie')towerStudy(c);
  if(c.id==='amphi')musicStudy(c);
  if(c.id==='ladd'){visit('ladd');transitStudy(state.activity.room)}
}
function finishStudy(c,detail){
  if(!courseDone(c.id))prefs.courses.push(c.id);
  const earned=!prefs.courseBadge&&prefs.courses.length>=2;
  if(earned){prefs.courseBadge=true;applyPatch()}
  save();fx('stamp');
  panel('credit',c.title,'Completed · '+prefs.courses.length+' of '+courses.length,`
    <div class="stamp">${icon(earned?'star':c.icon,44)}</div><p>${detail}</p>
    ${earned?'<p class="small">Two subjects explored! Bruno earned a gold star patch on the right sleeve.</p>':''}
    ${c.id==='ladd'?'<button id="observeAgain" class="sub">'+icon('scope',18)+' Visit the dome</button>':''}
    <button id="moreCourses" class="primary">Shop more classes ${icon('book',17)}</button>
    <button id="doneCourse" class="sub">Return to campus</button>`);
  if($('observeAgain'))$('observeAgain').onclick=()=>visit('ladd');
  $('doneCourse').onclick=closePanel;$('moreCourses').onclick=coursePanel;resultFocus('moreCourses');
}
function buildSandwich(c){
  const order=['Pickles','Chicken','Slaw','Cheese','Top bun'];
  let level=0;
  panel('fieldwork','The Spicy With','Food & community · Jo’s',`
    <p>Start with a bun. Stack the order from the bottom up, then add the top bun. “With” means cheese.</p>
    <div class="sandwich"><div id="sandwichLayers"><div class="bun"></div></div></div>
    <div class="recipe" id="ticket" role="status">Pickles → chicken → slaw → cheese → top bun</div>
    <div class="ingredients">${[2,1,4,0,3].map(i=>`<button class="sub" data-layer="${i}">${order[i]}</button>`).join('')}</div>`);
  document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{
    if(+b.dataset.layer!==level){
      $('ticket').textContent='Next up · '+order[level];fx('miss');return;
    }
    $('sandwichLayers').insertAdjacentHTML('beforeend','<div class="layer'+level+'"></div>');
    b.disabled=true;note(262*Math.pow(1.19,level),.33);
    // A used ingredient can't keep the keyboard focus. Pass it to the next one that is left.
    const left=[...$('overlay').querySelectorAll('[data-layer]')],i=left.indexOf(b);
    [...left.slice(i),...left.slice(0,i)].find(o=>!o.disabled)?.focus({preventScroll:true});
    level++;
    if(level===5){
      $('ticket').textContent='Order ready!';
      $('overlay').querySelector('.ingredients').innerHTML='<button class="primary" id="serve">Serve the Spicy With</button>';
      $('serve').focus({preventScroll:true});
      $('serve').onclick=()=>finishStudy(c,'A Spicy With, hot off the line. At Jo’s, the late-night line can be as much of a social event as the meal.');
    }else $('ticket').textContent=order.slice(level).join(' → ');
  });
  $('overlay').querySelector('[data-layer]').focus({preventScroll:true});
}
function coinGame(c){
  panel('fieldwork','Carberry Day','Campus folklore · The Rock',`
    <p>Every Friday the 13th, cracked pots appear at Brown’s libraries in honor of the fictional scholar Josiah Carberry. Drop a coin into the jug as it passes below.</p>
    <div class="jugGame"><div id="coin">B</div><div id="pot"><i></i></div></div>
    <p class="small" id="potHint" role="status">Wait for the opening to reach the gold coin.</p>
    <button class="primary" id="drop">Drop coin</button>`);
  const pot=$('pot'),coin=$('coin'),track=pot.parentElement;
  let start=performance.now(),dropping=false,done=false;
  function slide(t){
    if(!pot.isConnected||done)return;
    // With motion off the jug moves in steps and waits a moment at each of three places.
    const swing=prefs.motion?sin((t-start)*.0026):[-1,0,1,0][max(0,floor((t-start)/1100))%4];
    if(!dropping)pot.style.left=(50+34*swing)+'%';
    requestAnimationFrame(slide);
  }
  requestAnimationFrame(slide);
  $('drop').onclick=()=>{
    if(dropping||done)return;
    dropping=true;
    const offset=abs(pot.getBoundingClientRect().x+pot.offsetWidth*.5-track.getBoundingClientRect().x-track.clientWidth*.5);
    const hit=offset<pot.offsetWidth*.43;
    coin.classList.add('toss');
    setTimeout(()=>{
      if(!pot.isConnected)return;
      if(hit){
        note(1046,.46);done=true;coin.hidden=true;
        $('potHint').textContent='Right in the jug!';$('drop').textContent='Collect credit';
        $('drop').onclick=()=>finishStudy(c,'The real Carberry Fund supports library books. Professor Carberry studies psychoceramics, the study of cracked pots.');
      }else{
        fx('miss');$('potHint').textContent='Close! Try again when the jug is in the middle.';
        coin.classList.remove('toss');dropping=false;start=performance.now()-490;
      }
    },470);
  };
  $('drop').focus({preventScroll:true});
}
function towerStudy(c){
  let value=3;
  panel('fieldwork','Set the tower clock','Architecture · Carrie Tower',`
    <p>All four clock faces show the same hour. Match this dial to the tower. The long hand points straight up.</p>
    <div class="towerDial"><button class="circle" id="before" aria-label="One hour earlier">−</button>
    <div class="watch"><span>XII</span><span>III</span><span>VI</span><span>IX</span><i id="shortHand"></i><i></i></div>
    <button class="circle" id="after" aria-label="One hour later">+</button></div>
    <p class="recipe" id="dialTime" role="status">3 o’clock</p>
    <button class="primary" id="setHour">Check the hour</button>`);
  const change=d=>{value=(value+d+11)%12+1;$('shortHand').style.transform='rotate('+value*30+'deg)';$('dialTime').textContent=value+' o’clock';note(390,.13)};
  $('before').onclick=()=>change(-1);$('after').onclick=()=>change(1);
  $('setHour').onclick=()=>{
    if(value===12)finishStudy(c,'Both hands point to XII. The tower was a gift from an Italian count in memory of his wife, Caroline Brown.');
    else{$('dialTime').textContent='Try lining up both hands at the top.';fx('miss')}
  };
  $('before').focus({preventScroll:true});
}
function musicStudy(c){
  const notes=[0,2,1,3,1,2,0],names=['C','E','G','C♯'];
  let index=0;
  panel('fieldwork','A tune for Simmons','Music & space · Simmons Quad',`
    <p>Play a melody for the Stephen Sondheim Amphitheater. Follow the score from left to right.</p>
    <div class="scoreLine">${notes.map(n=>'<span>'+names[n]+'</span>').join('')}</div>
    <p class="small" id="nextNote" role="status">Start with C</p>
    <div class="piano">${names.map((s,i)=>`<button data-chord="${i}">${s}</button>`).join('')}</div>
    <button id="hearSound" class="sub" data-sound="label">${soundFace(1)}</button>`);
  const score=[...document.querySelectorAll('.scoreLine span')];
  score[0].className='nextNote';
  $('hearSound').onclick=toggleSound;
  document.querySelectorAll('[data-chord]').forEach(b=>b.onclick=()=>{
    let i=+b.dataset.chord;
    note([261.63,329.63,392,554.37][i],.8);
    if(notes[index]!==i){score[index].classList.add('oops');say('nextNote','That was '+names[i]+'. Play '+names[notes[index]]);return}
    score[index++].className='played';
    if(index===notes.length)finishStudy(c,'An original seven-note piece for a space built around student performance. Try the organ recital at Sayles for a different kind of music.');
    else{score[index].className='nextNote';say('nextNote','Next · '+names[notes[index]]+' · '+index+' of '+notes.length+' played')}
  });
  $('overlay').querySelector('[data-chord]').focus({preventScroll:true});
}
const starPatch=art(128,128,c=>{
  c.fillStyle='#ffc53d';c.beginPath();
  for(let i=0;i<10;i++){
    let a=i*PI/5,r=i%2?28:62;
    c.lineTo(64+r*sin(a),64-r*cos(a));
  }
  c.closePath();c.fill();
});
const patch3D=plane(bruno.arms[1],starPatch,.05,-.21,.196,.21,.21);
patch3D.name='coursePatch';
function applyPatch(){patch3D.visible=!!prefs.courseBadge}
applyPatch();
