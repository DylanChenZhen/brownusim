// A ride on the bus. Flag one down from the pavement and Bruno travels on its roof, because the door was not made for
// bears. The bus drives on as part of the ordinary traffic (traffic.js) and turns towards Bruno's waypoint where it can.
const busName=c=>c.paint===liveries[1].paint?'Brown shuttle':'city bus';
let hail=null; // The bus that has been flagged down and is pulling up.
// A bus close enough to wave to, for the prompt.
function busNear(){
  if(state.mode||!player.ground||player.y>2||player.fall||state.run||state.bus||state.sit||hail||state.activity||!prefs.motion)return null;
  let best=17,found=null;
  for(const c of traffic.cars){
    if(c.kind!==BUS||c.left>state.time)continue;
    const x=player.x-c.x,z=player.z-c.z,a=x*c.dx+z*c.dz;
    // One that has driven past won't see him.
    if(a<-c.len/2-1)continue;
    const d=hypot(x,z)-c.len/2;if(d<best){best=d;found=c}
  }
  return found;
}
// The prompt by the action key, when nothing else there wants it.
function offerBus(){
  const box=$('action');
  if(state.near&&!state.bus||state.classmate){state.hail=null;return}
  state.hail=busNear();
  const c=state.bus?.c??state.hail,text=!c?'':state.bus?state.bus.stop?'Stopping…':'Get off the bus':'Catch the '+busName(c);
  if(!c){if($('busStop')){box.hidden=true;box.innerHTML='';say('announce','')}return}
  const key={keyboard:'F',gamepad:'X'}[state.input],name=text+(key??'');
  if($('busStop')?.dataset.name===name){box.hidden=false;return}
  box.hidden=false;say('announce',text+' ('+(key||'tap the button')+')');
  box.innerHTML='<button id="busStop">'+icon('bus',19)+text+(key&&!state.bus?.stop?' <kbd>'+key+'</kbd>':'')+'</button>';
  $('busStop').dataset.name=name;$('busStop').onclick=interact;
}
function hailBus(c){
  hail={c,until:state.time+9};state.hail=null;state.wave=state.time+1.6;moving();
  player.facing=atan2(player.x-c.x,player.z-c.z);
}
// Runs right after the traffic has moved.
function tickBus(dt){
  if(hail){
    const {c}=hail,gone=!traffic.cars.includes(c);
    c.calm=max(c.calm,state.time+.5);
    const far=hypot(player.x-c.x,player.z-c.z)-c.len/2;
    if(gone||state.time>hail.until||far>27||state.mode||player.fall||state.activity)hail=null;
    else if(c.v<.3&&far<19)boardBus(c);
  }
  const q=state.bus;if(!q)return;
  const {c}=q;q.t+=dt;
  setCar(c);
  const seatAt=V(0,c.k.h+.03,-1.2).applyMatrix4(c.m),way=atan2(-c.dx,-c.dz),k=clamp(q.t/.7,0,1),e=k*k*(3-2*k);
  const x=lerp(q.x,seatAt.x,e),z=lerp(q.z,seatAt.z,e),y=lerp(q.y,seatAt.y,e)+(k<1?1.6*sin(PI*k):0);
  if(k<1)c.calm=max(c.calm,state.time+.3);
  Object.assign(player,{x,z,y:y-streetHeight(x,z),speed:c.v,vx:0,vz:0,vY:0,ground:k===1,phase:0,lift:0});
  player.facing=turn(player.facing,way,1-Math.exp(-dt*9));
  // The view turns with the bus.
  if(q.way!==undefined)state.yaw+=atan2(sin(way-q.way),cos(way-q.way));
  q.way=way;
  const goal=state.target,d=goal?distance(player,goal):Infinity;
  if(goal&&d<48&&q.called!==goal.id&&!q.stop){q.called=goal.id;toast('Your stop · '+goal.name,'bus',2600);q.stop=true}
  if(q.stop&&c.segs[c.i].lane){c.calm=max(c.calm,state.time+.4);if(c.v<.35)leaveBus()}
}
function boardBus(c){
  hail=null;state.wave=0;
  state.bus={c,t:0,x:player.x,z:player.z,y:player.y+streetHeight(player.x,player.z),zoom:state.zoom};
  state.zoom=clamp(state.zoom*1.45,.54,1.83);prefs.stats.buses++;
  fx('gate');toast(state.target?'All aboard! Next stop: '+state.target.name:'All aboard! Set a waypoint and the driver heads that way.','bus',3600);
  updateLocation();
}
// Ask for the next stop. In a junction the driver waits until he is through.
function askOff(){
  const q=state.bus;if(!q||q.stop||q.t<.8)return;
  q.stop=true;note(1047,.3);note(784,.5,.16);offerBus();
}
function leaveBus(quiet=false){
  const q=state.bus;hail=null;if(!q)return;
  const {c}=q;state.bus=null;state.zoom=q.zoom;c.calm=quiet?0:state.time+1.4;c.left=state.time+12;
  if(quiet){player.y=0;player.ground=true;return}
  // Down on the pavement on the right.
  const w=c.w/2+2.7,at=openGround(c.x-c.dz*w,c.z+c.dx*w,.75,60);
  Object.assign(player,{x:at.x,z:at.z,y:1.5,ground:false,vY:1.5,vx:0,vz:0,speed:0});
  state.hail=null;state.near=undefined;$('action').hidden=true;$('action').innerHTML='';updateLocation();
}
// How much more a driver with Bruno on the roof likes a turn that leads towards his waypoint.
function busPull(q){
  const p=q.to.pts,m=q.to.n*2,goal=state.target;if(!goal)return 1;
  return hypot(p[m]-goal.x,p[m+1]-goal.z)<hypot(p[0]-goal.x,p[1]-goal.z)?12:.4;
}
// Buses on the minimap.
function drawBuses(c,at,inside){
  for(const o of traffic.cars)if(o.kind===BUS){
    const q=at(o);if(!inside(q))continue;
    c.save();c.translate(...q);c.rotate(state.yaw+atan2(o.dz,o.dx));c.beginPath();roundRect(c,-14,-8,28,16,5);
    c.fillStyle=o.paint;c.fill();c.lineWidth=3;c.strokeStyle='#fff7e5';c.stroke();c.restore();
  }
}
