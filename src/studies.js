// The field studies: a late shift at Jo's, coins for Professor Carberry, the tower clock and sight-reading at the
// amphitheater. (Timing the stars is in astronomy.js.) Each runs in its panel on a clock of its own and is graded like a
// course: A, B, C or no credit.
let lab=null;
// `act` is a move, by number: a key, a button of the pad, or one on the screen. Tests step the clock by hand.
function startLab(el,parts){
  const s=lab={el,keys:[],pads:[],t:0,manual:false,...parts};let last=0;
  const loop=now=>{
    if(lab!==s)return;
    if(!el.isConnected){lab=null;return}
    if(last&&!document.hidden&&!s.manual)labStep(clamp((now-last)/1000,0,.1));
    last=now;requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);return s;
}
function labStep(dt){lab.t+=dt;lab.tick(dt)}
const inLab=()=>!!lab&&lab.el.isConnected;
function labKey(e){
  const i=inLab()?lab.keys.indexOf(e.code):-1;
  if(i<0)return;
  e.preventDefault();if(!e.repeat)lab.act(i);
}
// Whether the study took a press of the gamepad. While one is running, the D-pad plays it instead of moving the focus.
function labPad(hit){
  if(!inLab()||!lab.pads.length)return false;
  const i=lab.pads.findIndex(b=>hit(b));if(i>=0)lab.act(i);
  return true;
}
// A move counts from the press, not from the release.
function onPress(b,act){b.onpointerdown=e=>{if(e.button)return;e.preventDefault();act()};b.onclick=e=>{if(!e.detail)act()}}
const labBar='<div class="row labBar"><b id="labRound"></b><span id="labScore"></span></div><span class="meter" id="labTime"><i></i></span>';
function labTime(u){const m=$('labTime');m.firstChild.style.width=clamp(u,0,1)*100+'%';m.classList.toggle('low',u<.28)}
const mean=list=>list.length?list.reduce((a,b)=>a+b,0)/list.length:0;
const labScore=(marks,n)=>say('labScore',max(0,round(marks.reduce((a,b)=>a+b,0)/n))+'%');

// ---------- Jo's. Five orders on the late shift. The first ticket stays up; the others go on the rail after a look.
const fillings=['Pickles','Chicken','Slaw','Cheese','Top bun'];
const shift=[{name:'Spicy With',n:5,time:22},{name:'Double shift',n:6,look:3.6,time:15},{name:'The Carberry',n:7,look:3.8,time:14.5},{name:'Finals week',n:8,look:4.2,time:14.5},{name:'Upside down',n:7,look:4.2,time:15.5,flip:true}];
function writeOrder(o){
  if(!o.look)return [0,1,2,3,4];
  const out=[];
  while(out.length<o.n-1){const k=floor(luck(0,4));if(out.at(-1)!==k||luck()<.25&&out.at(-2)!==k)out.push(k)}
  if(!out.includes(1))out[floor(luck(0,out.length))]=1;
  return [...out,4];
}
function buildSandwich(c){
  const easy=state.input==='gamepad'?1.25:1,marks=[];
  let nth=-1,level=0,order,o,left=0,look=0,slips=0,peeks=0,rest=0;
  panel('fieldwork','The Spicy With','Food & community · Jo’s',`
    <p class="labIntro">Five orders before closing. Start with a bun and stack from the bottom up. “With” means cheese.</p>${labBar}
    <div class="sandwich"><div id="sandwichLayers"></div></div>
    <div class="recipe" id="ticket" role="status"></div>
    <div class="ingredients">${fillings.map((s,i)=>`<button class="sub" id="fill${i}" data-layer="${i}"></button>`).join('')}</div>
    <button class="sub" id="peek"></button>`,'study');
  fillings.forEach((s,i)=>{inputText('fill'+i,e=>e.innerHTML=s+keyChip(i+1,'←↑↓→A'[i]));onPress($('fill'+i),()=>act(i))});
  inputText('peek',e=>e.innerHTML='Look at the ticket again · −10%'+keyChip('6','Y'));onPress($('peek'),()=>act(5));
  const words=()=>(o.flip?'From the top down: '+[...order].reverse().map(i=>fillings[i].toLowerCase()).join(' → '):order.map(i=>fillings[i].toLowerCase()).join(' → '));
  const write=()=>say('ticket',look>0?words():level+' of '+order.length+' on'+(o.flip?' · Build from the bottom up':''));
  function next(){
    if(++nth===shift.length){
      lab=null;const v=mean(marks);
      finishStudy(c,'The late shift is over. At Jo’s, the late-night line can be as much of a social event as the meal.',v,marks.some(m=>!m)?'An order that is late or wrong three times is lost. A second look at the ticket costs far less.':'Say the ticket to yourself in threes, then build it without stopping.');return;
    }
    o=shift[nth];order=writeOrder(o);level=slips=peeks=0;left=o.time*easy;look=o.look?o.look*easy:99;
    $('sandwichLayers').innerHTML='<div class="bun"></div>';$('peek').hidden=!o.look;
    say('labRound','Order '+(nth+1)+' of '+shift.length+' · '+o.name);labScore(marks,shift.length);write();Object.assign(lab,{order,round:nth});
  }
  function serve(mark,text,good){
    marks.push(mark);rest=1.1;say('ticket',text);labScore(marks,shift.length);
    if(good){fx('stamp')}else fx('miss');
  }
  function act(i){
    if(!inLab()||rest>0)return;
    if(i===5){if(look<=0&&o.look){peeks++;look=1.6;write()}return}
    if(order[level]!==i){
      slips++;fx('miss');jolt($('sandwichLayers').parentNode);
      if(slips===3){serve(0,'Three wrong · This one goes back',false);return}
      look=max(look,1);say('ticket','Not '+fillings[i].toLowerCase()+' · '+words());return;
    }
    $('sandwichLayers').insertAdjacentHTML('beforeend','<div class="layer'+i+'"></div>');note(262*1.12**level,.33);
    lab.level=++level;
    if(level<order.length){if(look<=0||look>90)write();return}
    // A third of the time is plenty. After that, the customer gets hungrier.
    const used=1-left/(o.time*easy),m=max(20,round(100-22*slips-10*peeks-70*max(0,used-.35)));
    serve(m,(m>=95?'Perfect order! · ':'Served · ')+m+'%',true);
  }
  function tick(dt){
    if(rest>0){if((rest-=dt)<=0)next();return}
    left-=dt;labTime(left/(o.time*easy));
    if(look>0&&look<90&&(look-=dt)<=0)write();
    if(left<=0)serve(0,'Too late · The customer has left',false);
  }
  startLab($('ticket'),{tick,act,keys:['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'],pads:[14,12,13,15,0,3]});
  next();$('fill0').focus({preventScroll:true});
}
// A wrong move jolts the piece it was made on. With motion off the words and the sound do the job.
function jolt(e){if(prefs.motion&&e.animate)e.animate([{translate:'0'},{translate:'-6px'},{translate:'6px'},{translate:'0'}],{duration:180})}

// ---------- The Rock. The coin takes half a second to fall, and the jug keeps moving meanwhile.
const coinFall=.55,coinCount=8;
function coinGame(c){
  const marks=[];let n=0,dropAt=-1,rest=0,wait=0,place=0,next=1,stepAt=0,phase=luck(0,6);
  panel('fieldwork','Carberry Day','Campus folklore · The Rock',`
    <p class="labIntro">Every Friday the 13th, cracked pots appear at Brown’s libraries in honor of the fictional scholar Josiah Carberry. Drop eight coins into the jug. It keeps moving while a coin falls, so let go early.</p>${labBar}
    <div class="jugGame"><div id="potNext" hidden></div><div id="coin">B</div><div id="pot"><i></i></div></div>
    <p class="small" id="potHint" role="status"></p>
    <button class="primary" id="drop"></button>`,'study');
  inputText('drop',e=>e.innerHTML='Drop coin'+keyChip('Space','A'));onPress($('drop'),()=>act());
  const pot=$('pot'),coin=$('coin'),still=!prefs.motion;
  // Faster from coin to coin, and from the fifth on the jug no longer keeps an even rhythm.
  const pace=()=>1.9+n*.17,where=t=>{const k=(t*pace())+phase;return n<4?sin(k):.74*sin(k)+.26*sin(k*1.7+1)};
  // With motion off it moves in steps instead. A dashed outline shows where it goes next.
  const stay=()=>1.15-n*.05;
  // It comes back to the middle at least every fourth step.
  let away=0;
  const go=()=>{place=next;away=place?away+1:0;do next=away>2?0:floor(luck(-2,3));while(next===place);stepAt=lab.t;$('potNext').hidden=false;$('potNext').style.left=50+17*next+'%'};
  const show=()=>{labScore(marks,coinCount);say('labRound','Coin '+min(n+1,coinCount)+' of '+coinCount)};
  function act(){
    if(!inLab()||dropAt>=0||rest>0)return;
    dropAt=lab.t;note(330,.1);
  }
  function land(){
    // In steps, the middle of a stop is what the middle of the jug is in motion.
    const late=still?place?9:lab.t-stepAt-stay()/2:0,off=still?abs(late):abs(where(lab.t));
    const m=off<=(still?.06:.13)?100:off<=(still?.22:.28)?60:0;marks.push(m);dropAt=-1;rest=.75;wait=0;
    coin.hidden=m>0;
    if(m){note(m===100?1046:784,.46);if(m===100)note(1318,.4,.09)}else fx('miss');
    say('potHint',m===100?'Right down the middle!':m?'In, off the rim':still?place?'The jug was somewhere else. Let go just as it arrives in the middle.':late>0?'Too late. The jug was about to leave.':'Too early. The jug had only just come.':off<.5?'So close!':where(lab.t)*(where(lab.t+.05)-where(lab.t))>0?'Too late. Let go sooner.':'Too early. Wait a little longer.');
    n++;if(n<coinCount)show();else labScore(marks,coinCount);
  }
  function tick(dt){
    if(rest>0){
      if((rest-=dt)>0)return;
      if(n===coinCount){lab=null;finishStudy(c,'The real Carberry Fund supports library books. Professor Carberry studies psychoceramics, the study of cracked pots.',mean(marks),still?'A coin falls for about half a second, and the jug stays for one. Let go just as it arrives.':'A coin falls for about half a second. Pick a spot the jug passes just before the middle, and let go there.');return}
      coin.hidden=false;coin.style.top='15px';phase=luck(0,6);if(still)go();
    }
    if(still&&lab.t-stepAt>stay())go();
    pot.style.left=50+(still?17*place:34*where(lab.t))+'%';
    if(dropAt>=0){
      const u=(lab.t-dropAt)/coinFall;coin.style.top=15+119*min(1,u*u)+'px';
      if(u>=1)land();
    }else{
      wait+=dt;labTime(1-wait/12);
      if(wait>12){dropAt=-1;marks.push(0);wait=0;rest=.5;n++;say('potHint','The library is closing. Next coin.');fx('miss');if(n<coinCount)show()}
    }
  }
  startLab(pot,{tick,act,keys:['Space'],pads:[0],where:t=>where(t),still,fall:coinFall,ready:()=>dropAt<0&&!(rest>0),step:()=>({place,next,stepAt,stay:stay()})});
  if(still)go();
  show();say('potHint',still?'The dashed outline shows where the jug goes next. Let go just as the jug arrives in the middle.':'Let go before the jug reaches the gold coin.');$('drop').focus({preventScroll:true});
}

// ---------- Carrie Tower. Six clock faces to read, against the time.
const clockRounds=[{kind:'read',time:14},{kind:'read',time:11},{kind:'later',time:16},{kind:'mirror',time:14},{kind:'before',time:16},{kind:'both',time:18}];
const clockText=m=>{m=((m%720)+720)%720;return (floor(m/60)||12)+':'+String(m%60).padStart(2,'0')};
function towerStudy(c){
  const marks=[];let n=-1,left=0,rest=0,answer=0,options=[];
  panel('fieldwork','Read the tower clock','Architecture · Carrie Tower',`
    <p class="labIntro">Carrie Tower has a clock face on each of its four sides. Six questions, and the quicker the answer the better the mark.</p>${labBar}
    <div class="towerDial"><div class="watch" id="dial" role="img"><span>XII</span><span>III</span><span>VI</span><span>IX</span><i id="shortHand"></i><i id="longHand"></i></div></div>
    <p class="recipe" id="dialTime" role="status"></p>
    <div class="answers">${[0,1,2,3].map(i=>`<button class="sub" id="hour${i}" data-hour="${i}"></button>`).join('')}</div>`,'study');
  [0,1,2,3].forEach(i=>{inputText('hour'+i,e=>e.innerHTML=(options.length?clockText(options[i]):'')+keyChip(i+1,'←↑↓→'[i]));onPress($('hour'+i),()=>act(i))});
  function next(){
    if(++n===clockRounds.length){lab=null;finishStudy(c,'The tower was a gift from an Italian count in memory of his wife, Caroline Brown. “Love is strong as death,” says the inscription.',max(0,mean(marks)),marks.some(m=>m<=0)?'The short hand sits between two hours. Read it first, then the long one.':'Every right answer counts. Now give them sooner.');return}
    const {kind,time}=clockRounds[n],shown=5*floor(luck(1,144)),span=[35,50,80,110][floor(luck(0,4))],mirror=kind==='mirror'||kind==='both';
    answer=shown+(kind==='later'||kind==='both'?span:kind==='before'?-span:0);left=time;
    // The wrong answers are the likely slips: the hands swapped, an hour out, read in the mirror, a few minutes off.
    const h=floor(shown/60)%12,m=shown%60,near=[...shuffle([floor(m/5)*60+h*5+answer-shown,answer+60,answer-60,mirror?720-shown+answer-shown:answer+30]),answer+5,answer-10],pickd=[clockText(answer)];options=[answer];
    for(const v of near)if(options.length<4&&!pickd.includes(clockText(v))){options.push(v);pickd.push(clockText(v))}
    options=shuffle(options);
    $('dial').classList.toggle('mirror',mirror);
    $('shortHand').style.transform='rotate('+shown/2+'deg)';$('longHand').style.transform='rotate('+m*6+'deg)';
    const show=mirror?720-shown:shown;
    $('dial').setAttribute('aria-label','Clock face'+(mirror?', seen in a mirror':'')+'. The short hand points '+['up','right','down','left'][round(show/180)%4]+(show%180?' or nearly so':'')+', at '+round(show/2)+' degrees, the long hand at '+(mirror?360-m*6:m*6)%360+' degrees.');
    say('labRound','Question '+(n+1)+' of '+clockRounds.length);
    say('dialTime',{read:'What time is it?',later:'A class starts now and runs '+span+' minutes. When does it end?',before:'The bus left '+span+' minutes ago. When was that?',mirror:'You see the tower in a window, the wrong way round. What time is it?',both:'In the window again. The library closes in '+span+' minutes. When is that?'}[kind]);
    labScore(marks,clockRounds.length);eventControls();Object.assign(lab,{options,answer});
  }
  function done(mark,text){marks.push(mark);rest=mark>0?.9:2.1;say('dialTime',text);labScore(marks,clockRounds.length)}
  function act(i){
    if(!inLab()||rest>0)return;
    if(options[i]!==answer){fx('miss');jolt($('dial'));done(-10,'It was '+clockText(answer)+' · A wrong guess costs 10');return}
    const u=left/clockRounds[n].time;note(523,.2);note(784,.35,.08);done(round(55+45*min(1,u/.7)),'Right! '+clockText(answer));
  }
  function tick(dt){
    if(rest>0){if((rest-=dt)<=0)next();return}
    left-=dt;labTime(left/clockRounds[n].time);
    if(left<=0){fx('miss');done(0,'Out of time · It was '+clockText(answer))}
  }
  startLab($('dial'),{tick,act,keys:['Digit1','Digit2','Digit3','Digit4'],pads:[14,12,13,15]});
  next();$('hour0').focus({preventScroll:true});
}

// ---------- Simmons Quad. Three tunes to play in time. The baton crosses the score and each note is due as it gets there.
const pitches=['C','E','G','C♯'],pitchHz=[261.63,329.63,392,554.37];
function writeTunes(){
  const line=n=>{const out=[floor(luck(0,4))];while(out.length<n){const k=floor(luck(0,4));if(k!==out.at(-1))out.push(k)}return out};
  return [{name:'A tune for Simmons',beat:.72,notes:[0,2,1,3,1,2,0],long:[1,1,1,1,1,1,1]},
    {name:'Allegro',beat:.62,notes:line(10),long:shuffle([1,1,1,1,.5,.5,.5,.5,1.5,1])},
    {name:'By heart',beat:.62,notes:line(6),long:shuffle([1,1,.5,.5,1,1]),look:5}].map(t=>{let at=0;return {...t,at:t.long.map(l=>{const x=at;at+=l*t.beat;return x}),end:at}});
}
function musicStudy(c){
  const tunes=writeTunes(),marks=[];let k=-1,start=0,got,stray=0,rest=0,tick4=0;
  panel('fieldwork','Sight-reading','Music & space · Simmons Quad',`
    <p class="labIntro">Play three short pieces for the Stephen Sondheim Amphitheater. Press each note as the baton reaches it.</p>${labBar}
    <div class="staff" id="staff" role="img"><i id="baton"></i></div>
    <p class="small" id="nextNote" role="status"></p>
    <div class="piano">${pitches.map((s,i)=>`<button id="pitch${i}" data-chord="${i}"></button>`).join('')}</div>
    <button id="hearSound" class="sub" data-sound="label">${soundFace(1)}</button>`,'study');
  $('hearSound').onclick=toggleSound;
  pitches.forEach((s,i)=>{inputText('pitch'+i,e=>e.innerHTML=s+keyChip('ASDF'[i],'←↑↓→'[i]));onPress($('pitch'+i),()=>act(i))});
  const total=()=>tunes.reduce((s,t)=>s+t.notes.length,0),tally=()=>marks.reduce((a,b)=>a+b,0)/total()*100;
  function next(){
    if(++k===tunes.length){
      lab=null;finishStudy(c,'Three pieces for a space built around student performance. Try the organ recital at Sayles for a different kind of music.',max(0,tally()),stray>2?stray+' extra notes took marks away. Press once for each note.':'Count along with the four ticks before each piece. The beat stays the same to the end.');return;
    }
    const t=tunes[k];got=t.notes.map(()=>null);rest=0;tick4=0;start=lab.t+(t.look||1.4)+4*t.beat;
    for(const e of $('staff').querySelectorAll('span'))e.remove();
    t.notes.forEach((p,i)=>{const e=document.createElement('span');e.textContent=pitches[p];e.className='pitch'+p;e.style.left=5+90*t.at[i]/t.end+'%';$('staff').append(e)});
    $('staff').className='staff';$('staff').setAttribute('aria-label',t.name+': '+t.notes.map((p,i)=>pitches[p]+({.5:' short',1.5:' long'}[t.long[i]]||'')).join(', '));
    say('labRound','Piece '+(k+1)+' of 3 · '+t.name);say('nextNote',t.look?'Learn this one. The score is covered when the ticks begin.':'Four ticks, then play.');say('labScore',round(max(0,tally()))+'%');
    Object.assign(lab,{tune:t,start:()=>start,got});
  }
  const mark=(i,m,text)=>{got[i]=m;marks.push(m);const e=$('staff').querySelectorAll('span')[i];e.classList.add(m>=.6?'played':'oops');say('labScore',round(max(0,tally()))+'%');$('nextNote').textContent=text};
  function act(i){
    if(!inLab()||rest>0)return;
    note(pitchHz[i],.7);
    const t=tunes[k],now=lab.t-start;if(now<-.3)return;
    let best=-1;t.at.forEach((x,j)=>{if(got[j]===null&&abs(now-x)<=.22&&(best<0||abs(now-x)<abs(now-t.at[best])))best=j});
    if(best<0){stray++;marks.push(-.25);$('nextNote').textContent='Extra note';fx('miss');return}
    const off=now-t.at[best],d=abs(off);
    if(t.notes[best]!==i){mark(best,0,'That was '+pitches[i]+', not '+pitches[t.notes[best]]);fx('miss');return}
    mark(best,d<=.05?1:d<=.11?.65:.3,d<=.05?'In time!':off<0?'A little early':'A little late');
  }
  function tick(){
    const t=tunes[k],now=lab.t-start;
    if(rest>0){if(lab.t>rest)next();return}
    labTime(1-now/t.end);$('baton').style.left=5+90*clamp(now/t.end,-.05,1)+'%';
    while(tick4<4&&now>=(tick4-4)*t.beat){tick4++;note(tick4===1?1318:988,.06,0,'sine',.07);$('nextNote').textContent=['One','Two','Three','Four'][tick4-1];if(t.look)$('staff').classList.add('covered')}
    t.at.forEach((x,i)=>{if(got[i]===null&&now>x+.22)mark(i,0,'Missed '+pitches[t.notes[i]])});
    if(now>t.end+.3){rest=lab.t+1;$('staff').classList.remove('covered')}
  }
  startLab($('staff'),{tick,act,keys:['KeyA','KeyS','KeyD','KeyF'],pads:[14,12,13,15]});
  next();$('pitch0').focus({preventScroll:true});
}
