// Public observing night at Ladd. Each drawing is an imagined clear
// view of one object, independent of the current sky or date.
const skyObjects=[
  ['The Moon','Dark patches called maria are plains of cooled lava. Zoom in along the border of night and day, where low sunlight casts shadows in craters.'],
  ['Jupiter','Look for stripes of turbulent clouds and the Great Red Spot. Zoom out to spot four bright points in a row, the Galilean moons.'],
  ['Saturn','The rings are made of countless pieces of ice and rock. Look for a narrow dark gap between the two brightest bands.']
];
function observe(r){
  panel('observing','At the eyepiece','Ladd Observatory',`
    <div class="skyWrap"><canvas id="ocular" role="img" width="900" height="900"></canvas></div>
    <div class="skyText">
      <div id="skyTabs">${skyObjects.map(([name],i)=>'<button data-sky="'+i+'">'+name.replace('The ','')+'</button>').join('')}</div>
      <div aria-live="polite"><h2 id="skyName"></h2><p id="skyInfo"></p></div>
      <div class="lensControls"><label>Zoom <input type="range" id="lensPower" min="80" max="205" value="100" step="5"></label>
        ${btn('saveSky','camera','Save observation as a PNG','sub')}</div>
      <p class="small">Simulated view · 12-inch refractor</p>
      <button id="toTransit" class="primary">${icon('star',19)} Try the Transit Room ${icon('right',16)}</button>
    </div>`,'skyPanel');
  const tabs=$('skyTabs').querySelectorAll('button'),ocular=$('ocular'),power=$('lensPower');
  const draw=()=>paintPlanet(ocular,r.subject,power.value/100);
  function choose(i){
    r.subject=i;power.value=100;
    for(const b of tabs)b.setAttribute('aria-pressed',+b.dataset.sky===i);
    const [name,detail]=skyObjects[i];
    say('skyName',name);say('skyInfo',detail);
    ocular.setAttribute('aria-label',name+' through the telescope. '+detail);
    draw();
  }
  for(const b of tabs)b.onclick=()=>choose(+b.dataset.sky);
  power.oninput=draw;
  $('saveSky').onclick=()=>observationPrint(ocular,skyObjects[r.subject][0]);
  $('toTransit').onclick=()=>transitStudy(r);
  choose(r.subject??0);tabs[r.subject].focus({preventScroll:true});
}
function observationPrint(source,object){
  const sheet=document.createElement('canvas'),c=sheet.getContext('2d');
  sheet.width=1080;sheet.height=1340;
  c.fillStyle='#10192a';c.fillRect(0,0,1080,1340);
  c.strokeStyle='#c79851';c.lineWidth=3;c.strokeRect(32,32,1016,1276);
  for(const x of [32,1048])for(const y of [32,1308])skyDot(c,x,y,7,'#f4c880');
  c.textAlign='center';c.fillStyle='#ffe5ad';c.font='800 54px '+lettering;
  c.fillText('Ladd Observatory',540,118);
  c.fillStyle='#e8bf7b';c.font='600 24px '+lettering;
  c.fillText('B R O W N   U N I V E R S I T Y     ·     P R O V I D E N C E',540,164);
  c.drawImage(source,90,192);
  c.fillStyle='#ffedc5';c.font='850 90px '+lettering;c.fillText(object,540,1192);
  c.fillStyle='#f2c87c';c.font='600 29px '+lettering;c.fillText('Public observing night   ·   Simulated view',540,1255);
  downloadCanvas(sheet,'Brown-Ladd-'+object);fx('stamp');toast('Observation saved','camera');
}

// Astronomers in the Transit Room used a separate telescope to time stars as they passed the meridian. A reticle of
// five wires gave five readings for each star, and their mean was the time. With the star stopped, the study uses the
// older "eye and ear" way: the star's place at two ticks of the clock, and the tenth of a second in between by eye.
const transitWires=[-2,-1,0,1,2].map(i=>.5+i*60/820),starTimes=[8.2,7,6];
function transitStudy(r){
  panel('transit','Transit Room','Ladd Observatory',`
    <div class="skyWrap"><canvas id="meridian" role="img" width="900" height="900" aria-label="A bright star moving across five vertical wires"></canvas></div>
    <div class="skyText">
      <div class="row transitTop"><span id="crossings"></span><button class="sub" id="skyBack">${icon('scope',17)} Dome</button></div>
      <h2>Set Providence’s clocks</h2>
      <p>A separate telescope helped observers time star crossings to set clocks in Providence.</p>
      <p id="starGuide" role="status"></p>
      <div class="skyTime"><button id="pauseStar" class="sub"></button>
        <label id="timeScrub">Tenths after the tick<input type="range" id="transitTime" min="1" max="9" step="1" value="1"></label></div>
      <button class="primary" id="signalKey"></button>
    </div>`,'skyPanel transitPanel');
  const canvas=$('meridian'),c=canvas.getContext('2d'),signal=$('signalKey'),dial=$('transitTime'),pause=$('pauseStar');
  const marks=[],levels=[404,539,364];
  let running=prefs.motion,half=0,count=0,phase=0,got=[],rest=1,tenth=5,span=.2,flash=-1,flashAt=-9;
  $('skyBack').onclick=()=>observe(r);
  const draw=()=>{tenth=floor(luck(1,10));span=luck(.16,.26)};
  // A cloud hides part of the way of the last two stars: count on through it.
  const cloudy=x=>running&&count&&(count===1?x>.49&&x<.56:x>.42&&x<.51||x>.57&&x<.62);
  function star(x,y,dim){if(!dim)skySpark(c,40+820*x,y,11,true);else{c.globalAlpha=.55;skySpark(c,40+820*x,y,9,true);c.globalAlpha=1}}
  function render(){
    const y=levels[min(count,2)];
    skyLens(c,()=>{
      eyepieceBackdrop(c,phase*820);
      transitWires.forEach((w,i)=>{
        const x=40+820*w,hit=got[i],lit=flash===i&&lab&&lab.t-flashAt<.35;
        c.fillStyle=hit===undefined||!running?i===2?'#ffcf70':'#d8c399':hit>=.6?'#a5e3ab':'#e39a86';c.fillRect(x-(lit?4:1.6),0,lit?8:3.2,900);
        // A tick for a good reading and a cross for a poor one, so that colour isn't the only sign.
        if(running&&hit!==undefined){c.textAlign='center';c.font='bold 38px Arial, sans-serif';c.fillText(hit>=.6?'✓':'×',x,250)}
      });
      c.fillStyle='#efd69daa';c.fillRect(0,y-.95,900,2);
      if(count<3){
        if(running){
          star(phase,y);
          for(let x=.36;x<.64;x+=.012)if(cloudy(x)){c.globalAlpha=.97;skyDot(c,40+820*x,y+8*sin(x*90),34,'#33415e');c.globalAlpha=1}
        }else{
          const a=.5-span*tenth/10;star(a,y);star(a+span,y,true);
          c.fillStyle='#f4deb5';c.textAlign='center';c.font='bold 26px Arial, sans-serif';c.fillText('Tick',40+820*a,y-44);c.fillText('Tock',40+820*(a+span),y-44);
        }
      }
      c.textAlign='center';c.fillStyle='#f4deb5';c.font='bold 24px Arial, sans-serif';c.fillText('M E R I D I A N',450,196);
      for(let i=0;i<3;i++){skyDot(c,404+i*46,706,14,'#cea961');skyDot(c,404+i*46,706,10,i<count?'#ffe4a9':'#0d1426')}
    });
    const next=running?got.filter(g=>g!==undefined).length:0;
    say('crossings',count===3?'3 / 3  ·  Clock set':'Star '+(count+1)+' / 3'+(running?'  ·  Wire '+min(5,next+1)+' / 5':'  ·  Reading '+(half+1)+' / 2')+(marks.length?'  ·  '+round(mean(marks)*100)+'%':''));
  }
  const guide=text=>say('starGuide',text);
  function begin(){
    phase=.12;got=[undefined,undefined,undefined,undefined,undefined];rest=.7;half=0;draw();dial.value=1;
    guide(running?['Tap as the star touches each of the five wires.','A second star, a little faster. Thin cloud ahead: keep the rhythm.','The last star. Trust the beat behind the clouds.'][count]:'The star at one tick, and a second later. How many tenths of the way is the gold wire?');
    controls();
  }
  function controls(){
    pause.textContent=running?'Eye and ear, no motion':'Moving star';pause.hidden=count>0||marks.length>0;
    $('timeScrub').hidden=running;dial.setAttribute('aria-valuetext',dial.value+' tenths');
    signal.innerHTML=(count===3?'Send time signal':running?'Tap the key':'Record '+dial.value+' tenths')+(count===3?'':keyChip('Space','A'));
  }
  function star3(){
    count++;
    if(count===3){
      guide('Three stars recorded: '+round(mean(marks)*100)+'%. Send the time signal downtown to finish your field study.');
      $('overlay').querySelector('.skyTime').hidden=true;lab=null;fx('stamp');render();controls();state.panelOpened=performance.now();
    }else begin();
  }
  pause.onclick=()=>{running=!running;begin();render()};
  dial.oninput=()=>{controls();render()};
  function act(){
    if(count===3||rest>0&&!running)return;
    if(!running){
      const off=abs(dial.value-tenth);marks.push([1,.6,.15][off]??0);
      if(off<2)note(784,.2);else fx('miss');
      const said=off?'It was '+tenth+' tenths, '+off+(dial.value<tenth?' more':' fewer')+'.':'Exactly '+tenth+' tenths!';
      // Two readings for each star.
      if(!half++){draw();dial.value=1;rest=.4;controls();render()}else star3();
      if(count<3)guide(said+' How many tenths this time?');return;
    }
    // The nearest wire without a reading, if it is close at all.
    let best=-1;transitWires.forEach((w,i)=>{if(got[i]===undefined&&(best<0||abs(phase-w)<abs(phase-transitWires[best])))best=i});
    const off=best<0?9:(phase-transitWires[best])*starTimes[count];
    if(abs(off)>.24){guide(off<0||best<0&&phase<.5?'Too early. Wait for the wire.':'No wire there.');marks.push(0);fx('miss');return}
    got[best]=abs(off)<=.045?1:abs(off)<=.09?.7:abs(off)<=.15?.35:.1;marks.push(got[best]);flash=best;flashAt=lab.t;
    if(got[best]>=.7){note(784,.12);if(got[best]===1)note(1175,.2,.05)}else note(392,.12);
    guide(got[best]===1?'On the wire!':(round(abs(off)*100)/100).toFixed(2)+' s '+(off<0?'early':'late'));
  }
  function tick(dt){
    if(rest>0)rest-=dt;
    if(running&&rest<=0){
      phase+=dt/starTimes[count];
      transitWires.forEach((w,i)=>{if(got[i]===undefined&&(phase-w)*starTimes[count]>.24){got[i]=0;marks.push(0);guide('Missed a wire')}});
      if(phase>.76){star3();if(count===3)return}
    }
    render();
  }
  onPress(signal,()=>{
    if(count<3){act();return}
    if(guarded())return;
    const v=mean(marks)*100;endActivity();
    finishStudy(courseFor('ladd'),'Starting in 1893, Ladd observers used star crossings to calibrate their clocks. A telegraph carried the time signal into downtown Providence.',v,running?'Tap along with the wires like a slow drum. The beat between them never changes for one star.':'Split the gap in half first. Is the wire before or after the middle, and by how much?');
  });
  startLab(canvas,{tick,act,keys:['Space'],pads:[],info:()=>({running,count,phase,got,tenth,rest,period:starTimes[count]})});
  begin();render();signal.focus({preventScroll:true});
}
