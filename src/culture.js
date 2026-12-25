// These short field studies are game activities, independent of Brown's catalog.
const courses=[
  {id:'rock',title:'Campus folklore',icon:'book',blurb:'Drop coins into Professor Carberry’s cracked pot as it passes.'},
  {id:'jos',title:'Food & community',icon:'star',blurb:'Work the late shift behind the counter: ten orders, one griddle and a line.'},
  {id:'carrie',title:'Architecture',icon:'hall',blurb:'Read the clock above the Quiet Green, sometimes in a mirror.'},
  {id:'amphi',title:'Music & space',icon:'music',blurb:'Sight-read three short pieces at the amphitheater.'},
  {id:'ladd',title:'Astronomy & time',icon:'scope',blurb:'Time the stars to set Providence’s clocks.'}
];
const courseFor=id=>courses.find(c=>c.id===id);
const courseDone=id=>prefs.courses.includes(id);
function coursePanel(){
  panel('courses','Shopping period','Open Curriculum',`
    <p>Since 1969, Brown students have shaped their own studies through the Open Curriculum. Try a field study in any order. Pick two to earn a patch for Bruno. Each is graded A, B or C; anything less is no credit, and nobody hears about it.</p>
    <div class="courseList">${courses.map(c=>`<button class="courseLink" data-study="${c.id}">${icon(courseDone(c.id)?'check':c.icon,24)}<span>${c.title}<small>${placeById(c.id).name} · ${c.blurb}</small></span>${studyBest(c.id)===undefined?icon('right',17):'<b class="grade" title="Best grade">'+gradeOf(studyBest(c.id))+'</b>'}</button>`).join('')}</div>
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
  panel('place',p.name,p.area+(risdPlaces.has(p.id)?' · RISD':' · College Hill'),`
    <p>${p.fact}</p>
    ${p.id==='memorial'?'<h2>University Hall</h2><p>'+placeById('university').fact+'</p><p class="small">The memorial grew out of Brown’s investigation into its ties to slavery and the transatlantic slave trade.</p>':''}
    ${['university','quiet'].includes(p.id)?'<button class="sub" id="toMemorial">'+icon('pin',17)+' Visit the Slavery Memorial</button>':''}
    ${['ittleson','nelson','stadium'].includes(p.id)?'<button class="primary" id="stadiumTrip">'+icon('music',18)+' Halftime at Brown Stadium '+icon('right',16)+'</button>':''}
    ${p.id==='riverwalk'?'<button class="primary" id="playWater">'+icon('flame',18)+' WaterFire boat ride '+icon('right',16)+'</button>':''}
    ${interiors[p.id]?'<button class="primary" id="enterRoom">'+icon(interiors[p.id].icon,18)+' '+(interiors[p.id].enter||'Enter')+' '+interiors[p.id].name+icon('right',17)+'</button>':''}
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
  boardStart(studyId(c.id));
  if(c.id==='jos')buildSandwich(c);
  if(c.id==='rock')coinGame(c);
  if(c.id==='carrie')towerStudy(c);
  if(c.id==='amphi')musicStudy(c);
  if(c.id==='ladd'){visit('ladd');transitStudy(state.activity.room)}
}
// A mark out of 100 becomes a grade. No credit costs nothing: a study passed before stays passed.
function finishStudy(c,detail,mark,tip){
  const v=round(mark),rec=feats[studyId(c.id)],grade=gradeOf(v),passed=grade!=='NC',again='<button id="tryAgain" class="'+(passed?'sub':'primary')+'">'+icon('retry',17)+' Try again</button>';
  let earned=false,record=false;
  if(passed){
    record=keepBest(rec,v);if(!courseDone(c.id))prefs.courses.push(c.id);
    earned=!prefs.courseBadge&&prefs.courses.length>=2;
    if(earned){prefs.courseBadge=true;applyPatch()}
    save();fx('stamp');
  }else fx('miss');
  const best=studyBest(c.id);
  panel(passed?'credit':'noCredit',c.title,passed?'Completed · '+prefs.courses.length+' of '+courses.length:'No credit · Not on the transcript',`
    <div class="stamp gradeStamp${passed?'':' missed'}">${grade}</div>
    <p class="recipe" id="mark">${summa(rec,v)?'With distinction · ':''}${v}%${passed?grade==='A'?'':' · '+(grade==='B'?'A at '+rec[3][0]:'B at '+rec[3][1])+'%':' · Credit from '+rec[3][2]+'%'}${record?' · New best':best!==undefined&&best>v?' · Best '+best+'%':''}</p>
    ${passed?'<p>'+detail+'</p>':''}<p class="small tip" id="tip">${tip}</p>${boardLine(studyId(c.id),v)}
    ${earned?'<p class="small">Two subjects explored! Bruno earned a gold star patch on the right sleeve.</p>':''}
    ${c.id==='ladd'?'<button id="observeAgain" class="sub">'+icon('scope',18)+' Visit the dome</button>':''}
    ${passed?'<button id="moreCourses" class="primary">Shop more classes '+icon('book',17)+'</button><div class="row resultActions">'+again:again+'<div class="row resultActions"><button id="moreCourses" class="sub">Shop more classes</button>'}
    <button id="doneCourse" class="sub">Return to campus</button></div>`);
  if($('observeAgain'))$('observeAgain').onclick=()=>visit('ladd');
  $('tryAgain').onclick=()=>fieldwork(c);
  // The late shift is worked inside Jo's, so going on means going out.
  const out=next=>()=>{if(c.id==='jos')endActivity();next()};
  $('doneCourse').onclick=out(closePanel);$('moreCourses').onclick=out(coursePanel);resultFocus(passed?'moreCourses':'tryAgain');
}
const starPatch=art(128,128,c=>{
  c.fillStyle='#ffc53d';c.beginPath();
  for(let i=0;i<10;i++){
    let a=i*PI/5,r=i%2?28:62;
    c.lineTo(64+r*sin(a),64-r*cos(a));
  }
  c.closePath();c.fill();
});
const patch3D=plane(bruno.arms[1],starPatch,.205,-.13,0,.21,.21);
patch3D.rotation.y=PI/2;
patch3D.name='coursePatch';
function applyPatch(){patch3D.visible=!!prefs.courseBadge}
applyPatch();
