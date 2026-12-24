// The journal: places, stamps and medals, the bear hunt and Bruno's wardrobe.
function journalPanel(){
  const complete=prefs.stamps.length,found=prefs.bears.length;
  panel('journal','My journal','Brown University · Class of Bruno',`
    <div class="stats">${[['pin',prefs.visited.length,locations.length,'Places'],['calendar',complete,events.length,'Traditions'],['paw',found,4,'Bears']].map(([i,n,m,s])=>`<div>${icon(i)}<b>${n} / ${m}</b>${s}</div>`).join('')}</div>
    ${complete===events.length?'<button class="primary" id="yearbook">'+icon('star',18)+' Make my yearbook page</button>':''}
    ${prefs.stamps.includes(5)?classPhotoButton():''}
    <button class="courseLink" id="study">${icon('hall',22)}<span>Open Curriculum<small>${prefs.courses.length} / ${courses.length} field studies completed</small></span>${icon('right',18)}</button>
    <button class="courseLink" id="photoWalk">${icon('camera',22)}<span>A walk through time<small>${albumCount()} / ${photoWalk.length} photos · Make a campus poster</small></span>${icon('right',18)}</button>
    <button class="courseLink" id="toRuns">${icon('flag',22)}<span>Campus runs<small>${runs.filter(runDone).length} / ${runs.length} finished · Beat the clock on foot, wheels and wings</small></span>${icon('right',18)}</button>
    <button class="courseLink" id="toBoards">${icon('star',22)}<span>Leaderboards<small>${scoreboard.off?'Your best results in '+Object.keys(boardTable).filter(boardOpen).length+' games':'This week and all time'}</small></span>${icon('right',18)}</button>
    <button class="courseLink" id="toRecord">${icon('medal',22)}<span>Record book<small>${prefs.honors.length} / ${honors.length} honors · ${kilometres(travelled())} travelled</small></span>${icon('right',18)}</button>
    <h2>Campus traditions</h2>
    <div class="stamps">${events.map((e,i)=>`<button data-event="${i}" class="${prefs.stamps.includes(i)?'earned':''}"${medal(i)<0?'':` aria-label="${e.short}, ${medals[medal(i)]} medal${topped(i)?', summa cum laude':''}"`}>${icon(e.icon,27)}<span>${e.short}</span>${medalIcon(medal(i),18,topped(i))}</button>`).join('')}</div>
    ${complete<events.length?'<p class="small">Collect all six stamps to unlock your yearbook portrait.</p>':''}
    <h2>The bear hunt</h2><p class="small">Find four outdoor sculptures to unlock the golden jersey. Get close, then select the bear’s name.</p>
    <div class="bearList">${bears.map((p,i)=>`<button data-bear="${i}">${icon(prefs.bears.includes(p.id)?'check':'paw',22)}<span>${p.name}<small>${p.clue}</small></span>${icon('flag',17)}</button>`).join('')}</div>
    <button class="courseLink" id="toBirbs">${icon('birb',22)}<span>Birbs<small>${prefs.pots.length} / ${birbs.length} crocheted ducks found · On lawns and on roofs</small></span>${icon('right',18)}</button>
    <button class="courseLink" id="cafeRun">${icon('cup',22)}<span>Blue Room run<small>${activeOrder()?'Meet '+activeOrder().name+' · '+placeById(activeOrder().loc).name:prefs.drops.length+' / 3 classmates met · Unlock the blue jersey'}</small></span>${icon('right',17)}</button>
    ${prefs.webRun?'<p class="small">Longest web run · '+prefs.webRun+' m without touching down</p>':''}
    <h2>Bruno’s wardrobe</h2>
    <div class="outfits">${['Cardinal','Espresso','Gold','Blue'].map((name,i)=>`<button class="sub" data-outfit="${i}" aria-pressed="${prefs.outfit===i}" ${i===2&&found<4||i===3&&prefs.drops.length<3?'disabled':''}>${icon('paw',17)}${name}</button>`).join('')}</div>
    ${prefs.stamps.includes(5)?'<button class="row sub switch" id="wearCap" aria-pressed="'+prefs.cap+'">Graduation cap<i></i></button>':'<p class="small">Finish Commencement to keep the graduation cap.</p>'}
    <button class="courseLink" id="toWardrobe">${icon('hanger',22)}<span>Dressing room<small>Fur, face, clothes, hats, a number and more</small></span>${icon('right',18)}</button>
    <button class="primary" id="toMap">${icon('map',19)} Explore landmarks</button>`);
  document.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>eventDetail(+b.dataset.event));
  document.querySelectorAll('[data-bear]').forEach(b=>b.onclick=()=>{closePanel();state.target=bears[b.dataset.bear];updateLocation()});
  document.querySelectorAll('[data-outfit]').forEach(b=>b.onclick=()=>{
    prefs.outfit=+b.dataset.outfit;save();colorJersey();closePanel();toast('Jersey changed','paw');
  });
  if($('wearCap'))$('wearCap').onclick=()=>{
    prefs.cap=prefs.stamps.includes(5)&&!prefs.cap;if(prefs.cap)prefs.look=','+prefs.look.split(',').slice(1).join();save();$('wearCap').setAttribute('aria-pressed',prefs.cap);
  };
  if($('yearbook'))$('yearbook').onclick=yearbookPanel;
  if($('takeClassPhoto'))$('takeClassPhoto').onclick=openClassPhoto;
  $('cafeRun').onclick=orderPanel;$('toRuns').onclick=runsPanel;$('toRecord').onclick=recordPanel;$('toBoards').onclick=boardsPanel;$('toBirbs').onclick=birbsPanel;$('toWardrobe').onclick=wardrobePanel;
  $('study').onclick=coursePanel;
  $('photoWalk').onclick=()=>albumPanel();
  $('toMap').onclick=()=>openMap();
}
function colorJersey(){wearLook()}
