// Original fictional student voices. Each walking student knows a
// different corner of campus. A walk uses the same paths as a waypoint.
const classmates=[
  {name:'Nia',role:'Library regular',loc:'hay',title:'A surprise in the stacks',line:'My favorite thing at the Hay is Magicana, a whole collection about magic. Try the card trick in the reading room.'},
  {name:'Alex',role:'Theater crew',loc:'lindemann',title:'Behind the curtain',line:'Yesterday we had a stage at one end of the hall. Today it’s a dance floor. Come inside the Lindemann and watch the seats fold away.'},
  {name:'Lin',role:'Coffee break',loc:'faunce',title:'Meet me at the Blue Room',line:'I like to sit on the Faunce steps with a coffee. Head inside the café and you can take a delivery across campus for a friend.'},
  {name:'Rory',role:'Late-night crew',loc:'jos',title:'One Spicy With, please',line:'The first time I ordered a Spicy With, I had to ask what the “with” was. It’s cheese. Want to try making one at Jo’s?'},
  {name:'Ivy',role:'Campus folklore',loc:'rock',title:'The missing professor',line:'I’m looking for Professor Carberry. Nobody’s seen him, but every Friday the 13th, cracked pots turn up in the libraries. Look for one at the Rock.'},
  {name:'June',role:'Keyboard player',loc:'sayles',title:'Pillows at a concert?',line:'At midnight on Halloween we bring pillows to Sayles Hall for the organ concert. You can try the keys yourself any time.'},
  {name:'Teo',role:'Brown Band',loc:'ittleson',title:'How we spell Brown',line:'Our halftime routine starts with a scramble. We run out to make a picture on the field. Come up to Ittleson Quad for a trip to the stadium.'},
  {name:'Jo',role:'Songwriter',loc:'amphi',title:'An outdoor rehearsal',line:'I’m working on a tune for the Sondheim Amphitheater. Try a call and response on the steps at Simmons Quad.'}
];
let handledWave=0;
function closestStudent(wave=false){
  if(state.activity||state.photo||state.panel||state.mode||player.y>1.8)return null;
  let best=null,d=wave?8:4.25;
  for(const s of students){
    const at=s.g.position,dist=distance(at,player),turning=s.hi>state.time;
    if(!s.g.visible||s.trip||s.fall||dist>(turning&&!best?8:d)||distance(at,placeById(s.voice.loc))<10)continue;
    if(!wave&&!turning&&dist>1.6&&((player.x-at.x)*sin(state.yaw)+(player.z-at.z)*cos(state.yaw))<.32*dist)continue;
    let clear=true;
    for(let i=.3;i<dist;i+=.55){
      if(isBlocked(lerp(at.x,player.x,i/dist),lerp(at.z,player.z,i/dist),.12,1.3)){clear=false;break}
    }
    if(clear){best=s;d=dist}
  }
  return best;
}
function noticeWave(){
  if(!state.wave||state.wave<=state.time||handledWave===state.wave)return;
  handledWave=state.wave;
  if(state.target||relay.enabled&&relay.near)return;
  const s=closestStudent(true);
  if(s)s.hi=state.time+4.5;
}
function studentPose(s,stride,wave){
  s.feet[0].rotation.x=stride;s.feet[1].rotation.x=-stride;
  s.hands[0].rotation.x=-stride*.8;s.hands[1].rotation.x=stride*.8;
  s.hands[1].rotation.z=wave?2.34+(prefs.motion?.3*sin(state.time*13):0):0;
}
function showGuide(s,on){
  if(!on){if(s.tag)s.tag.visible=false;return}
  if(!s.tag){
    const map=texture(272,104,(c,w,h)=>{
      c.fillStyle='#fff3db';c.beginPath();roundRect(c,0,0,w,86,42);c.fill();
      c.beginPath();c.moveTo(w/2-19,83);c.lineTo(w/2,104);c.lineTo(w/2+19,83);c.fill();
      c.fillStyle='#9f2027';c.font='bold 51px Georgia, serif';c.textAlign='center';c.fillText(s.voice.name,w/2,60);
    });
    s.tag=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}));
    s.tag.scale.set(1.73,.66,1);s.tag.position.y=2.46;s.g.add(s.tag);
  }
  s.tag.visible=true;
}
function meetStudent(s){
  const v=s.voice,goal=placeById(v.loc);
  s.hi=state.time+3;
  panel('classmate',v.title,'Meet '+v.name+' · '+v.role,`
    <div id="studentStory"><p>“${v.line}”</p></div>
    <button id="walkWith" class="courseLink">${icon('pin',21)}<span>${prefs.motion?'Walk with '+v.name:'Set a waypoint'}<small>${goal.name} · ${goal.area}</small></span>${icon('right',17)}</button>
    <button class="sub" id="goodbye">See you around</button>`);
  const model=s.body.clone(true);
  model.position.set(0,-2.11,0);model.scale.setScalar(2.44);model.rotation.y=.25;
  const portrait=portraitCanvas(model,224);
  portrait.setAttribute('aria-hidden','true');$('studentStory').prepend(portrait);
  $('goodbye').onclick=closePanel;
  $('walkWith').onclick=()=>{
    closePanel();
    state.target=goal;state.first=false;
    if(prefs.motion){
      const path=findWay(s.g.position,goal,.78);
      s.trip={goal,path,index:1,pace:0,step:0};s.hi=0;
      showGuide(s,true);
      toast(v.name+' will wait if you fall behind. Clear the waypoint to part ways.','pin',4300);
    }
    updateLocation();updateGoal();
  };
}

function walkWithBruno(s,dt){
  const pos=s.g.position,trip=s.trip,d=distance(pos,player);
  showGuide(s,false);
  if(!trip&&!(s.hi>state.time&&d<12))return false;
  if(state.activity){s.g.visible=false;return true}
  s.g.visible=d<classmateReach;
  let move=0,face=atan2(player.x-pos.x,player.z-pos.z);
  if(trip){
    if(!prefs.motion){s.trip=null;return false}
    if(!trip.back&&state.target!==trip.goal){
      const arrived=!state.target&&distance(player,trip.goal)<trip.goal.radius+1.3;
      if(arrived&&!trip.stay)trip.stay=state.time+2.5;
      if(!arrived||state.time>=trip.stay){
        // Retrace only the segments already walked. No teleport on cancel.
        trip.path=trip.path.slice(0,trip.index).reverse();trip.index=0;trip.back=true;
      }
    }
    const next=trip.path[trip.index];
    const waiting=!trip.back&&d>6.7&&distance(player,trip.goal)>distance(pos,trip.goal);
    if(!trip.back&&!state.photo)showGuide(s,true);
    if(next&&(!trip.stay||trip.back)){
      const pace=trip.back?1.64:waiting?0:clamp(3.55+.96*player.speed-d*.51,1.2,9.5);
      trip.pace=lerp(trip.pace,pace,1-Math.exp(-dt*5.7));
      const remaining=distance(pos,next);
      move=min(remaining,dt*trip.pace);
      if(move>.001){
        face=atan2(next.x-pos.x,next.z-pos.z);
        pos.x+=sin(face)*move;pos.z+=cos(face)*move;trip.step+=move*3.87;
      }
      if(remaining-move<.006)trip.index++;
    }
    if(trip.back&&trip.index>=trip.path.length){s.trip=null;return false}
  }else showGuide(s,!state.photo);
  pos.y=elevation(pos.x,pos.z);
  s.g.rotation.y=turn(s.g.rotation.y,face,prefs.motion?1-Math.exp(-dt*8):1);
  studentPose(s,move?sin(trip.step)*.48:0,!move&&(!trip||!!trip.stay||d>6));
  return true;
}
