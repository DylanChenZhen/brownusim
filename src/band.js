// An original halftime sandbox inspired by Brown's student-run scatter band.
const BAND=-4,bandCount=90,boardCols=17,boardRows=9;
const bandShow={name:'Brown Band',season:'Fall',hour:15.5,icon:'music'};
const bandNames=['Brown','Bear paw','1764','Heart','Your design'];
function bandBrief(){
  panel('bandBrief','The Brown Band','Halftime · Brown Stadium',`
    <p>In 1924, students started a band with borrowed drums. At halftime these days, the Brown Band runs out to form pictures and letters on the field.</p>
    <div class="instructions"><h2>Lead the scramble</h2>
      <p>Call a formation and watch 90 musicians find their spots. Draw your own design or switch to a field view to see the brass and drums up close.</p>
      <p class="small" id="howTo"></p>
    </div>
    <button class="sub" id="musicSound" data-sound="label">${soundFace(1)}</button>
    <div class="row eventActions"><button class="sub" id="allEvents">All events</button>
    <button class="primary" id="callBand">Take the field ${icon('arrow',17)}</button></div>`);
  $('musicSound').onclick=toggleSound;
  $('allEvents').onclick=eventsPanel;
  $('callBand').onclick=()=>beginEvent(BAND);
  briefing('callBand',()=>({keyboard:'Use ← and → for formations, C for the camera and D to draw.',gamepad:'Use the D-pad left and right for formations, X for the camera and down to draw.',touch:'Tap the arrows to change formations, Stands to move the camera and Draw to make a design.'})[state.input]);
}
function bandSpots(k,drawing){
  const points=[],spot=(x,z)=>points.push({x,z});
  // Even distance along a curve keeps players apart at the tips of a heart.
  function outline(n,fn){
    const path=[],dist=[0];
    for(let j=0;j<=480;j++){
      const p=fn(TAU*j/480);path.push(p);
      if(j)dist.push(dist[j-1]+Math.hypot(p[0]-path[j-1][0],p[1]-path[j-1][1]));
    }
    for(let i=0,j=1;i<n;i++){
      const d=dist.at(-1)*i/n;
      while(dist[j]<d)j++;
      const a=path[j-1],b=path[j],u=(d-dist[j-1])/(dist[j]-dist[j-1]);
      spot(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u);
    }
  }
  if(k===0||k===2){
    // Seven rows of five bits per letter. BROWN uses all ninety players.
    const word=k===0?[[30,17,17,30,17,17,30],[30,17,17,30,20,18,17],[14,17,17,17,17,17,14],
      [17,17,17,21,21,21,10],[17,25,25,21,19,19,17]]:
      [[4,12,4,4,4,4,14],[31,1,2,4,8,8,8],[14,16,16,30,17,17,14],[2,6,10,18,31,2,2]];
    word.forEach((glyph,n)=>glyph.forEach((mask,row)=>{
      for(let x=0;x<5;x++)if(mask&(16>>x))spot((n*6+x+1-3*word.length)*2.16,(row-3)*3.18);
    }));
  }else if(k===1){
    for(let i=0;i<4;i++)for(let j=0;j<12;j++){
      const a=TAU*j/12,b=(i-1.5)*.34,X=3.45*cos(a),Z=4.87*sin(a);
      spot((i-1.5)*10+X*cos(b)-Z*sin(b),-11.6+abs(i-1.5)*4+X*sin(b)+Z*cos(b));
    }
    outline(42,a=>[(12.1+2.8*cos(a))*sin(a),8+7.7*cos(a)-1.41*cos(2*a)-1.2*cos(3*a)]);
  }else if(k===3){
    for(let [count,size] of [[50,1.08],[40,.82]]){
      outline(count,t=>[size*(16*sin(t)**3+4*sin(t)),-size*(12.5*cos(t)-4.8*cos(2*t)-2*cos(3*t)-cos(4*t)+2.3)+(count===40?1.75*max(0,cos(t))**7:0)]);
    }
  }else{
    for(const i of drawing)spot((i%boardCols-8)*2.87,(floor(i/boardCols)-4)*2.98);
  }
  // Send any spare musicians to the wings. Keep the user's picture clear.
  const extra=bandCount-points.length;
  for(let j=0;j<extra;j++){
    const lane=j%4,row=floor(j/4),length=Math.ceil((extra-lane)/4);
    spot((lane%2?1:-1)*(31.4+floor(lane/2)*2.43),(row-(length-1)/2)*1.83);
  }
  return points;
}
function assignSpots(players,spots){
  // Swapping the destinations of crossing paths shortens the longest runs
  // and makes the band reach the final picture without switching identities.
  const cost=(p,s)=>(p.x-s.x)**2+(p.z-s.z)**2;
  for(let pass=0;pass<9;pass++){
    let swaps=0;
    for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++){
      const a=players[i],b=players[j],x=spots[i],y=spots[j];
      if(cost(a,x)+cost(b,y)>cost(a,y)+cost(b,x)+.02){
        spots[i]=y;spots[j]=x;swaps++;
      }
    }
    if(!swaps)break;
  }
  let longest=0;
  players.forEach((p,i)=>{
    p.home={x:p.x,z:p.z};p.dest=spots[i];p.stride=0;
    longest=max(longest,distance(p,p.dest));
  });
  return clamp(longest/5.55,1.9,5.1);
}

function cueBand(a,index,instant=false){
  const n=bandNames.length-(a.sketch.size?0:1);
  a.form=(index+n)%n;a.start=a.t;
  a.duration=assignSpots(a.line,bandSpots(a.form,a.sketch));
  if(instant||!prefs.motion)a.start-=a.duration;
  if(!a.preview)say('formationName',bandNames[a.form]);
  a.settled=a.staticPainted=false;
  if(!instant){if(!a.preview)fx('switch');a.bar=0;a.pulse=a.t}
  bandTick(a,0);
}
function bandBeat(a){
  if(!prefs.sound||a.t<a.pulse)return;
  const n=a.bar++,lead=[0,4,7,12,9,7,4,2,5,7,9,12,11,9,7,4],root=233.08;
  const pitch=lead[n%16]+(n%32>15?5:0),hz=root*2**(pitch/12);
  note(hz,.29,0,'triangle',.094);
  note(hz*2,.17,.013,'sine',.035);
  if(n%2===0){
    note(root*(n%4?.75:.5),.31,0,'triangle',.12);
    note(90,.17,.012,'sine',.1);
  }else note(178,.081,.006,'triangle',.053);
  a.pulse+=.237;if(a.pulse<a.t)a.pulse=a.t+.237;
}
function bandTick(a,dt){
  if(!a.preview||dt>0)bandBeat(a);
  const u=clamp((a.t-a.start)/a.duration,0,1),blend=u*u*(3-2*u),team=a.line;
  if(!a.settled){
    for(const p of team){
      p.X=lerp(p.home.x,p.dest.x,blend);p.Z=lerp(p.home.z,p.dest.z,blend);
    }
    // Resolve spacing during the scramble, including an interrupted change.
    if(u>0&&u<1)for(let pass=0;pass<3;pass++){
      for(let i=0;i<team.length;i++)for(let j=i+1;j<team.length;j++){
        const p=team[i],q=team[j],dx=p.X-q.X,dz=p.Z-q.Z,d=dx*dx+dz*dz;
        if(d>=1.21)continue;
        const f=d<1e-9?0:(1.1/sqrt(d)-1)*.5,x=d<1e-9?.55:dx*f,z=dz*f;
        p.X+=x;p.Z+=z;q.X-=x;q.Z-=z;
      }
    }
    for(const p of team){
      const length=hypot(p.X-p.x,p.Z-p.z);
      const face=length>.003&&u<.88?atan2(p.X-p.x,p.Z-p.z):0;
      p.yaw=u===1?0:turn(p.yaw,face,1-Math.exp(-dt*13));
      p.pace+=length*2.92;p.stride=u===1?0:min(.59,length/max(.001,dt)*.13);
      p.x=p.X;p.z=p.Z;
    }
    const done=u===1;
    if(!a.preview)say('score',done?'Brown Stadium · Halftime':'Scrambling…');
    if(!a.preview&&done&&a.t>0)fx('discover');
    a.settled=done;
  }
  const beat=a.t*PI/.237;
  if(prefs.motion||!a.staticPainted)a.room.paintBand(beat);
  a.staticPainted=a.settled&&!prefs.motion;
}

function setBandView(a,view){
  a.view=view;
  const name=['Stands','Field','Above'][view];
  inputText('bandView',e=>{
    e.innerHTML=icon('hall',18)+'<span id="angleName">'+name+'</span>'+keyChip('C','X');
    e.title='Change view · '+name;e.setAttribute('aria-label',e.title);
  });
}
function bandView(a){
  setBandView(a,(a.view+1)%3);
  fx('switch');
}
function bandCamera(a,lens=camera){
  const aspect=lens.aspect,close=a.view===1,over=a.view===2;
  const fov=close?57:43;
  if(lens.fov!==fov){lens.fov=fov;lens.updateProjectionMatrix()}
  if(close){
    // Pick a front-row musician near the middle. Frame their instrument
    // from just above the turf, with the rest of the section behind them.
    let front=-Infinity,p;
    for(const q of a.line){
      const w=q.dest.z-abs(q.dest.x)*.79;
      if(w>front){front=w;p=q}
    }
    const d=clamp(4.9/aspect,3.96,7.61);
    a.room.scene.fog.density=.0038;
    lens.position.set(p.x+d*.43,1.89,p.z+d);
    lens.lookAt(p.x,1.34,p.z-.4);
  }else{
    const angle=over?1.568:.91;
    const d=max(over?33:30,(a.preview?38:a.form===0?35:38)/aspect)/Math.tan(fov*PI/360)+(over?0:8.2);
    // A portrait camera can be more than 200 m away to fit the band.
    // Keep the turf as clear as it is from the stands on a wide screen.
    a.room.scene.fog.density=min(.0038,.27/d);
    const postcard=lens!==camera;
    const reach=postcard?(over?96:110):d;
    lens.position.set(0,reach*sin(angle),reach*cos(angle));
    lens.lookAt(0,0,over?0:postcard?-5:2.1);
  }
}
function bandKey(a,key){
  if(['KeyA','ArrowLeft'].includes(key))cueBand(a,a.form-1);
  if(['ArrowRight','Space'].includes(key))cueBand(a,a.form+1);
  if(key==='KeyD'||key==='ArrowDown')designBand(a);
  if(key==='KeyC')bandView(a);
  if(['KeyP','ArrowUp'].includes(key))bandPhoto(a);
}
function stadiumScene(){
  const stadium=new T.Scene();
  const r={scene:stadium,geometry:group(stadium),effect:group(stadium),band:true};
  const savedSeed=seed;
  try{seed=1925;stadiumSet(r)}finally{seed=savedSeed}
  r.line=recruitBand(r,bandCount);
  return r;
}
function startBand(a){
  document.body.classList.add('halftime');
  a.room=stadiumScene();a.line=a.room.line;
  a.sketch=new Set();a.bar=a.pulse=a.view=0;
  $('mechanic').innerHTML=`<div id="bandDeck" class="panel">
    <div id="bandCall">
      ${btn('bandPrev','left','Previous formation','bandStep')}
      <div><small>Formation</small><strong id="formationName" aria-live="polite"></strong></div>
      ${btn('bandNext','right','Next formation','bandStep')}
    </div>
    <div id="bandActions">
      <button id="bandDraw" class="primary" title="Draw a formation"></button>
      <button id="bandView" class="sub"></button>
      ${btn('bandPhoto','camera','Save halftime postcard','sub')}
    </div>
  </div>`;
  keyLabel('bandPrev','Previous formation','Left arrow','D-pad left','');
  keyLabel('bandNext','Next formation','Right arrow','D-pad right','');
  keyLabel('bandPhoto','Save halftime postcard','P','D-pad up','↑');
  inputText('bandDraw',e=>e.innerHTML=icon('pencil',20)+' Draw'+keyChip('D','↓'));
  setBandView(a,0);
  // The formation's name speaks for each change.
  $('score').removeAttribute('aria-live');
  $('bandPrev').onclick=()=>cueBand(a,a.form-1);
  $('bandNext').onclick=()=>cueBand(a,a.form+1);
  $('bandDraw').onclick=()=>designBand(a);
  $('bandView').onclick=()=>bandView(a);
  $('bandPhoto').onclick=()=>bandPhoto(a);
  cueBand(a,0,true);clearInput();previous=0;
}
function bandPhoto(a){
  // Frame the team across a full-width field, even from a small phone.
  const lens=new T.PerspectiveCamera(43,1380/888,.32,480);
  try{
    bandCamera(a,lens);
    const card=makePostcard(a.room.scene,lens,1380,888,'Brown Band','Brown Stadium','Halftime','Formation  ·  '+bandNames[a.form]);
    downloadCanvas(card,'Brown-Band');toast('Halftime postcard captured','camera');fx('stamp');
  }finally{
    bandCamera(a);renderer.render(a.room.scene,camera);
  }
}

// A single focusable drawing surface supports taps, continuous strokes,
// arrow keys and the D-pad. Keep drafts local until the player calls a set.
function designBand(a){
  const hints={touch:'Drag to draw. Start on a dot to erase.',keyboard:'Drag to draw or erase. Use arrows and Space on the grid.',gamepad:'D-pad to move · A to toggle · X to perform · RB for tools'};
  panel('bandDraw','Draw a formation','Brown Band · Halftime',`
    <p class="small" id="drawHint"></p>
    <button id="bandGrid" aria-describedby="drawHint"><canvas width="1020" height="540" id="fieldGrid"></canvas></button>
    <div class="row"><span id="designCount" role="status"></span><div id="designTools">
      <button class="sub" id="designUndo">Undo</button><button class="sub" id="designClear">Clear</button>
    </div></div>
    <button id="designPlay" class="primary">${icon('music',18)} Perform my design</button>`,'designPanel');
  inputText('drawHint',e=>e.textContent=hints[state.input]);
  const button=$('bandGrid'),board=$('fieldGrid'),c=board.getContext('2d'),history=[];
  let ink=new Set(a.sketch),cursor=floor(boardCols*boardRows/2),dragId=null,fill=true,showCursor=state.input!=='touch';
  function paintGrid(){
    for(let x=0;x<boardCols;x++){
      c.fillStyle=x%2?'#3b734a':'#417d52';c.fillRect(x*60,0,60,540);
    }
    c.fillStyle='#f3efcf66';
    for(let i=0;i<5;i++)c.fillRect(29+i*240,0,2,540);
    for(let i=0;i<boardCols*boardRows;i++){
      const x=i%boardCols*60+30,y=floor(i/boardCols)*60+30;
      c.beginPath();c.arc(x,y,ink.has(i)?20:5,0,TAU);
      c.fillStyle=ink.has(i)?'#ac2030':'#f0eccd80';c.fill();
      if(ink.has(i)){c.strokeStyle='#fff4d9';c.lineWidth=5;c.stroke()}
      if(showCursor&&i===cursor){c.strokeStyle='#ffcc4e';c.lineWidth=6;c.strokeRect(x-27,y-27,54,54)}
    }
    say('designCount',ink.size+' / '+bandCount+' musicians');
    $('designClear').disabled=$('designPlay').disabled=!ink.size;$('designUndo').disabled=!history.length;
    button.setAttribute('aria-label','Formation grid, row '+(floor(cursor/boardCols)+1)+', column '+(cursor%boardCols+1)+(ink.has(cursor)?', occupied':', empty'));
  }
  function remember(){history.push(new Set(ink));if(history.length>50)history.shift()}
  function mark(i){
    if(!fill)ink.delete(i);
    else if(ink.size<bandCount)ink.add(i);
  }
  function point(e){
    const rect=board.getBoundingClientRect();
    return clamp(floor((e.clientX-rect.left)*boardCols/rect.width),0,boardCols-1)+
      boardCols*clamp(floor((e.clientY-rect.top)*boardRows/rect.height),0,boardRows-1);
  }
  function stroke(e){
    if(e.pointerId!==dragId)return;
    const next=point(e),x=cursor%boardCols,z=floor(cursor/boardCols);
    const dx=next%boardCols-x,dz=floor(next/boardCols)-z,steps=max(1,abs(dx),abs(dz));
    for(let j=1;j<=steps;j++)mark(round(x+dx*j/steps)+round(z+dz*j/steps)*boardCols);
    cursor=next;paintGrid();
  }
  button.onpointerdown=e=>{
    if(e.button!==0||dragId!==null)return;
    button.setPointerCapture(e.pointerId);dragId=e.pointerId;
    showCursor=false;remember();cursor=point(e);fill=!ink.has(cursor);stroke(e);
  };
  button.onpointermove=stroke;
  button.onpointerup=e=>{stroke(e);if(dragId===e.pointerId)dragId=null};
  button.onlostpointercapture=button.onpointercancel=e=>{if(dragId===e.pointerId)dragId=null};
  function toggle(){
    showCursor=true;remember();fill=!ink.has(cursor);mark(cursor);paintGrid();
  }
  const advance=(x,z)=>{
    cursor=clamp(cursor%boardCols+x,0,boardCols-1)+clamp(floor(cursor/boardCols)+z,0,boardRows-1)*boardCols;
    showCursor=true;paintGrid();
  };
  button.onclick=e=>{if(!e.detail)toggle()};
  // The down arrow or D-pad press that opened the editor may still be held. Wait for a new press to move.
  let fresh=false;
  button.onkeydown=e=>{
    if(!e.code.startsWith('Arrow'))return;
    e.preventDefault();
    if(!e.repeat)fresh=true;
    if(fresh)advance((e.code==='ArrowRight')-(e.code==='ArrowLeft'),(e.code==='ArrowDown')-(e.code==='ArrowUp'));
  };
  $('designClear').onclick=()=>{remember();ink.clear();paintGrid();button.focus()};
  $('designUndo').onclick=()=>{if(history.length)ink=history.pop();paintGrid();button.focus()};
  $('designPlay').onclick=()=>{
    if(!ink.size)return;
    a.sketch=new Set(ink);closePanel();setBandView(a,0);cueBand(a,4);
  };
  let repeat=Infinity;
  a.padBoard=(held,hit,x,y)=>{
    if(document.activeElement!==button){repeat=Infinity;return false}
    if(hit(5)){$('designPlay').disabled?$('dismiss').focus():$('designPlay').focus();return true}
    if(hit(2)){$('designPlay').click();return true}
    if(hit(0)){toggle();return true}
    const dx=Number(held[15]||x>.5)-Number(held[14]||x<-.5),dy=Number(held[13]||y>.5)-Number(held[12]||y<-.5);
    const now=performance.now();
    if(!dx&&!dy)repeat=0;
    else if(!repeat||now>=repeat){advance(dx,dy);repeat=now+(repeat?120:360)}
    return true;
  };
  paintGrid();button.focus({preventScroll:true});
}
