// Afternoon catch on the College Green. The disc leaves the thrower's hand,
// banks in flight and meets the receiver's outstretched hand. Bruno can join
// for a return pass by waving as he walks over.
function makeCatchGame(){
  const court={x:-14.6,z:15.6},players=[student(dynamic,-16.2,9.1,0),student(dynamic,-13.1,22.2,PI)];
  const disc=group(dynamic),shadow=shade(dynamic,0,0,.98,.75,.057);
  cyl(disc,'#fff1be',0,0,0,.301,.058,.285,24);
  cyl(disc,maroon,0,.034,0,.205,.015,.205,20);
  cyl(disc,'#fff5d4',0,.046,0,.149,.013,.149,20);
  box(disc,maroon,.215,.038,0,.137,.019,.055);
  fuse(disc);
  const hands=[V(),V(),V()],start=V(),end=V(),throwTime=1.52,hold=.87;
  let from=0,to=1,elapsed=0,queued=false,shown=false,responded=-1,now=0;
  for(const {g} of players)g.position.y=elevation(g.position.x,g.position.z);
  const positionOf=i=>i===2?player:players[i].g.position;
  const active=()=>!state.activity&&state.hour>=8&&state.hour<19.5&&state.season!=='Winter';
  function tick(){
    const dt=clamp(state.time-now,0,.18);now=state.time;
    const visible=active()&&distance(court,player)<classmateReach,near=visible&&distance(court,player)<10&&!state.mode;
    disc.visible=shadow.visible=visible;
    for(const p of players)p.g.visible=visible;
    if(!visible||!near&&max(from,to)===2){
      queued=false;from=0;to=1;elapsed=0;
      if(!visible)return;
    }
    if(!near)queued=false;
    if(near&&!state.photo&&!state.panel&&!state.target&&!state.near&&prefs.motion&&!shown){
      shown=true;
      toast(state.input==='touch'?'Tap the paw to join a game of catch':state.input==='gamepad'?'Press L3 to play catch':'Wave with R to play catch','paw',3400);
    }
    if(near&&state.wave>state.time&&state.wave!==responded&&prefs.motion){
      responded=state.wave;
      if(from!==2&&to!==2)queued=true;
    }
    if(prefs.motion)elapsed+=dt;
    if(elapsed>hold+throwTime){
      elapsed-=hold+throwTime;
      const previous=from;
      from=to;
      if(from===2){to=1-previous;note(660,.23);note(880,.25,.08)}
      else if(queued){to=2;queued=false}
      else to=1-from;
    }
    const q=clamp((elapsed-hold)/throwTime,0,1);
    for(let i=0;i<2;i++){
      const p=players[i],other=positionOf(i===from?to:from),self=p.g.position;
      const a=atan2(other.x-self.x,other.z-self.z);
      p.g.rotation.y=turn(p.g.rotation.y,a,dt?1-Math.exp(-dt*10):1);
      const wind=i===from?sin(PI*min(1,elapsed/hold)):0;
      p.body.rotation.y=-.49*wind;
      p.body.rotation.z=.065*wind;
      p.hands[0].rotation.x=-1.39+wind*.64;
      p.hands[0].rotation.z=-.23-wind*.79;
      p.hands[1].rotation.x=-.45+.33*wind;
      p.hands[0].localToWorld(hands[i].set(0,-.67,0));
    }
    if(from===2||to===2){
      const lift=from===2?1-clamp((elapsed-hold)/.42,0,1):clamp((q-.35)/.4,0,1);
      bruno.arms[1].rotation.set(1.43*lift,0,.16+.23*lift);
      bruno.arms[1].localToWorld(hands[2].set(.12,-.73,0));
    }
    if(!q||elapsed-hold<=dt)start.copy(hands[from]);
    end.copy(hands[to]);
    const arc=4*q*(1-q);
    disc.position.lerpVectors(start,end,q);
    disc.position.y+=arc*1.37;
    disc.position.x+=arc*(from===0?-.58:.58);
    disc.rotation.set(.19*arc,q*15,.25*arc,'ZXY');
    shadow.position.set(disc.position.x,elevation(disc.position.x,disc.position.z)+.052,disc.position.z);
  }
  return {tick,players,disc,get pass(){return [from,to]}};
}
let catchGame;
