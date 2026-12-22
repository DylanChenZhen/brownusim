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
  c.textAlign='center';c.fillStyle='#ffe5ad';c.font='bold 48px Georgia, serif';
  c.fillText('Ladd Observatory',540,118);
  c.fillStyle='#e8bf7b';c.font='bold 22px Arial, sans-serif';
  c.fillText('B R O W N   U N I V E R S I T Y     ·     P R O V I D E N C E',540,164);
  c.drawImage(source,90,192);
  c.fillStyle='#ffedc5';c.font='bold 81px Georgia, serif';c.fillText(object,540,1192);
  c.fillStyle='#f2c87c';c.font='bold 26px Arial, sans-serif';c.fillText('Public observing night   ·   Simulated view',540,1255);
  downloadCanvas(sheet,'Brown-Ladd-'+object);fx('stamp');toast('Observation saved','camera');
}

// Astronomers in the Transit Room used a separate telescope to watch
// stars pass the meridian. Three successes are a game practice round.
function transitStudy(r){
  panel('transit','Transit Room','Ladd Observatory',`
    <div class="skyWrap"><canvas id="meridian" role="img" width="900" height="900" aria-label="A bright star moving across the vertical center wire"></canvas></div>
    <div class="skyText">
      <div class="row transitTop"><span id="crossings"></span><button class="sub" id="skyBack">${icon('scope',17)} Dome</button></div>
      <h2>Set Providence’s clocks</h2>
      <p>A separate telescope helped observers time star crossings to set clocks in Providence.</p>
      <p id="starGuide" role="status">Tap when the bright star meets the gold line. Try three practice crossings.</p>
      <div class="skyTime"><button id="pauseStar" class="sub"></button>
        <label id="timeScrub">Step through time<input type="range" aria-label="Time through the crossing" id="transitTime" min="0" max="100" step="5" value="15"></label></div>
      <button class="primary" id="signalKey">Tap the key</button>
    </div>`,'skyPanel transitPanel');
  const canvas=$('meridian'),c=canvas.getContext('2d');
  const signal=$('signalKey'),dial=$('transitTime'),pause=$('pauseStar');
  let running=prefs.motion,previous=0,frame=0;
  let count=r.crossings||0,phase=.15;
  $('skyBack').onclick=()=>observe(r);
  const levels=[404,539,364];
  function render(){
    const ready=count===3,inBand=ready||abs(phase-.5)<=.073;
    const x=40+820*phase,y=levels[min(count,2)];
    const color=ready?'#a5e3ab':inBand?'#ffcf70':'#c39b5e';
    skyLens(c,()=>{
      eyepieceBackdrop(c,phase*820);
      c.fillStyle=inBand?'#ffbe3726':'#ffc7650d';c.fillRect(390,0,120,900);
      for(let i=-2;i<=2;i++){
        c.fillStyle=i?'#bba67980':color;
        c.fillRect(448+i*60,0,i?2.2:4,900);
      }
      c.fillStyle='#efd69daa';c.fillRect(0,y-.95,900,2);
      for(const t of [y-64,y+64]){
        c.beginPath();c.moveTo(438,t);c.lineTo(462,t);c.lineTo(450,t+(t>y?-18:18));c.closePath();c.fill();
      }
      skySpark(c,x,y,11,true);
      c.textAlign='center';c.fillStyle='#f4deb5';c.font='bold 24px Arial, sans-serif';
      c.fillText('M E R I D I A N',450,206);
      for(let i=0;i<3;i++){
        skyDot(c,404+i*46,706,14,'#cea961');
        skyDot(c,404+i*46,706,10,i<count?'#ffe4a9':'#0d1426');
      }
    });
    const msg=ready?'Clock set':inBand?'On the wire':phase<.5?'Approaching':'Past the wire';
    signal.classList.toggle('onWire',inBand);
    say('crossings',count+' / 3  ·  '+msg);
    if(!running)dial.setAttribute('aria-valuetext',msg);
  }
  function tick(now){
    if(!running||!canvas.isConnected)return;
    if(previous&&!document.hidden)phase=(phase+clamp(now-previous,0,95)/[4540,4010,3470][count])%1;
    previous=now;render();frame=requestAnimationFrame(tick);
  }
  function timeControls(){
    cancelAnimationFrame(frame);
    pause.textContent=running?'Pause & step':'Play';
    $('timeScrub').hidden=running;dial.value=round(phase*100);
    if(running){previous=0;frame=requestAnimationFrame(tick)}
    render();
  }
  pause.onclick=()=>{
    running=!running;
    if(!running)phase=round(20*phase)/20;
    feedback(running?'Tap the key when the bright star crosses the gold wire.':'Step through time to line up the star with the wire, then tap the key.');
    timeControls();
  };
  dial.oninput=()=>{phase=dial.value/100;render()};
  function feedback(text){say('starGuide',text)}
  function complete(){
    running=false;cancelAnimationFrame(frame);phase=.5;
    $('overlay').querySelector('.skyTime').hidden=true;
    signal.textContent='Send time signal';
    feedback('Three crossings recorded. Send the time signal downtown to finish your field study.');
  }
  // A key or finger can stay down while the star moves. Remember
  // the visible position at press time and only commit it on a click.
  let down=null;
  signal.onpointerdown=e=>{if(e.isPrimary&&e.button===0)down=phase};
  signal.onblur=signal.onpointercancel=()=>{down=null};
  signal.onkeydown=e=>{
    if(!['Enter','NumpadEnter','Space'].includes(e.code))return;
    if(e.repeat)e.preventDefault();else down=phase;
  };
  signal.onclick=e=>{
    const reading=e.isTrusted&&down!==null?down:phase;
    down=null;
    if(count===3){
      endActivity();
      finishStudy(courseFor('ladd'),'Starting in 1893, Ladd observers used star crossings to calibrate their clocks. A telegraph carried the time signal into downtown Providence.');
      return;
    }
    // Test the last drawn position, including on a slow screen.
    if(abs(reading-.5)>.073){
      fx('miss');feedback(reading<.5?'A little early. Aim for the center wire.':running?'Just past the wire. Try the next crossing.':'Too late. Move the time slider back a little.');
      return;
    }
    r.crossings=++count;note(784,.15);note(1175,.24,.093);
    if(count===3)complete();
    else{
      phase=running?.04:count===1?.85:.15;dial.value=round(phase*100);
      feedback(running?'Good reading. Watch for the next star.':'Good reading. Use the slider to line up the next star.');
    }
    render();
  };
  if(!running)feedback('Use the slider to bring the star to the center wire. Tap the key for each of three practice crossings.');
  if(count===3)complete();
  timeControls();signal.focus({preventScroll:true});
}

