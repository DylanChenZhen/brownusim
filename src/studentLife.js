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
  const hands=[V(),V(),V()],start=V(),end=V(),hold=.87;
  // A rally: throws that Bruno has to run down, faster and further apart as it goes on. From the sixth some fly high and
  // need a jump. The ring on the grass is where the disc comes down.
  const spot=group(dynamic),mark=ring(spot,goldMat,0,.08,0,1.05,.07,32),high=ring(spot,'#fff6e4',0,.1,0,1.45,.045,32);
  mark.rotation.x=high.rotation.x=PI/2;for(const m of [mark,high])m.castShadow=m.receiveShadow=false;spot.visible=false;
  const rally={n:0,on:false,x:0,z:0,high:false,time:1.52};let throwTime=1.52;
  let from=0,to=1,elapsed=0,queued=false,shown=false,responded=-1,now=0;
  for(const {g} of players)g.position.y=elevation(g.position.x,g.position.z);
  const positionOf=i=>i===2?player:players[i].g.position;
  const active=()=>!state.activity&&state.hour>=8&&state.hour<19.5&&state.season!=='Winter';
  // The next spot: on open grass, some way from Bruno, and further the longer the rally.
  function aim(){
    const n=rally.n;Object.assign(rally,{x:player.x,z:player.z,high:false,time:1.52});
    if(!rally.on)return;
    const far=min(3.2+n*.38,11);rally.time=max(.62,1.6-n*.045);
    let best=0;
    for(let k=0;k<30;k++){
      const a=chance(0,TAU),d=far*sqrt(chance(.1,1.15)),x=player.x+d*sin(a),z=player.z+d*cos(a);
      if(d>best&&distance({x,z},court)<10&&!isBlocked(x,z,.75)&&!isBlocked((x+player.x)/2,(z+player.z)/2,.6)){best=d;Object.assign(rally,{x,z})}
    }
    rally.high=n>=5&&chance()<.4;
    if(rally.high)cue('High one · Jump for it!','info',1100);
  }
  // The end of a rally says how it went and keeps the best.
  function finish(why){
    if(!rally.on)return;
    rally.on=false;spot.visible=false;const n=rally.n,rec=feats.catch,m=rank(rec,n);rally.n=0;
    const record=n>1&&keepBest(rec,n);if(n>1)save();fx('miss');boardDone('catch',n);
    toast(why+' · Rally of '+n+(m<0?'':' · '+(summa(rec,n)?'Summa':medals[m]))+(record?' · New best!':'')+(m===0?'':' · '+(m<0?'Bronze':medals[m-1])+' at '+rec[3][m<0?2:m-1]),'paw',4200);
  }
  function tick(){
    const dt=clamp(state.time-now,0,.18);now=state.time;
    const visible=active()&&distance(court,player)<classmateReach,near=visible&&distance(court,player)<(rally.on?15:10)&&!state.mode;
    disc.visible=shadow.visible=visible;
    for(const p of players)p.g.visible=visible;
    if(!visible||!near&&max(from,to)===2){
      queued=false;from=0;to=1;elapsed=0;finish('Bruno left the game');
      if(!visible)return;
    }
    if(!near)queued=false;
    if(near&&!state.photo&&!state.panel&&!state.target&&!state.near&&!shown){
      shown=true;
      toast(state.input==='touch'?'Tap the paw to join a game of catch':state.input==='gamepad'?'Press L3 to play catch':'Wave with R to play catch','paw',3400);
    }
    if(near&&state.wave>state.time&&state.wave!==responded){
      responded=state.wave;
      if(from!==2&&to!==2)queued=true;
    }
    // Without ambient motion the two only play while Bruno does.
    if(prefs.motion||queued||from===2||to===2)elapsed+=dt;
    if(elapsed>hold+throwTime){
      elapsed-=hold+throwTime;
      const previous=from;
      from=to;
      if(from===2){
        to=1-previous;
        const reach=rally.n<4?1.7:1.2,off=distance(player,rally),low=rally.high&&player.y<.42;
        if(rally.on&&(off>reach||low)){
          from=1-to;finish(low&&off<=reach?'It sailed over':off<2.4?'Just out of reach':'Dropped');
        }else{
          if(!rally.on)boardStart('catch');
          rally.on=true;rally.n++;note(660,.23);note(880,.25,.08);chime(rally.n);
          if(rally.n>1)cue(off<.55&&rally.n>2?rally.n+' in a row · Clean catch':rally.n+' in a row','great');else cue('Caught! Now run to the ring','info',1500);
        }
      }else if(queued||rally.on){to=2;queued=false;aim()}
      else to=1-from;
      throwTime=to===2?rally.time:1.52;
    }
    const q=clamp((elapsed-hold)/throwTime,0,1);
    spot.visible=to===2&&rally.on&&elapsed>hold*.75;
    if(spot.visible){spot.position.set(rally.x,elevation(rally.x,rally.z),rally.z);high.visible=rally.high;spot.scale.setScalar((rally.n<4?1.4:1)*(1+.5*(1-q)))}
    for(let i=0;i<2;i++){
      const p=players[i],other=to===2&&i===from&&rally.on?{x:rally.x,z:rally.z}:positionOf(i===from?to:from),self=p.g.position;
      const a=atan2(other.x-self.x,other.z-self.z);
      p.g.rotation.y=turn(p.g.rotation.y,a,dt?1-Math.exp(-dt*10):1);
      const wind=i===from?sin(PI*min(1,elapsed/hold)):0;
      p.body.rotation.y=-.49*wind;
      p.body.rotation.z=.065*wind;
      p.hands[0].rotation.x=-1.39+wind*.64;
      p.hands[0].rotation.z=-.23-wind*.79;
      p.hands[1].rotation.x=-.45+.33*wind;
      p.hands[0].userData.bend=0;p.hands[1].userData.bend=.5;
      p.hands[0].localToWorld(hands[i].set(0,-.67,0));
    }
    if(from===2||to===2){
      const lift=from===2?1-clamp((elapsed-hold)/.42,0,1):clamp((q-.35)/.4,0,1);
      bruno.arms[1].rotation.set(1.43*lift,0,.16+.23*lift);
      bruno.fores[1].rotation.x=0;
      bruno.arms[1].localToWorld(hands[2].set(.12,-.73,0));
    }
    if(!q||elapsed-hold<=dt)start.copy(hands[from]);
    if(to===2&&rally.on)end.set(rally.x,elevation(rally.x,rally.z)+(rally.high?2.5:1.25),rally.z);else end.copy(hands[to]);
    const arc=4*q*(1-q);
    disc.position.lerpVectors(start,end,q);
    disc.position.y+=arc*1.37;
    disc.position.x+=arc*(from===0?-.58:.58);
    disc.rotation.set(.19*arc,q*15,.25*arc,'ZXY');
    shadow.position.set(disc.position.x,elevation(disc.position.x,disc.position.z)+.052,disc.position.z);
  }
  return {tick,players,disc,rally,get pass(){return [from,to]},get flight(){return clamp((elapsed-hold)/throwTime,0,1)}};
}
let catchGame;
