// Every sound runs through one volume control and a gentle compressor. The graph and the
// looping ambience (wind, bike freewheel, cart motor, crowd) are only built once sound is on.
let soundContext,master,ambience,ambienceAt=0;
function note(f,h=.19,t=0,wave='sine',gain=.09){
  if(!prefs.sound||!master)return;
  let a=soundContext.currentTime+t,osc=soundContext.createOscillator(),vol=soundContext.createGain();
  osc.type=wave;osc.frequency.value=f;
  vol.gain.setValueAtTime(.0001,a);vol.gain.exponentialRampToValueAtTime(gain,a+.021);
  vol.gain.exponentialRampToValueAtTime(.0001,a+h);
  osc.connect(vol).connect(master);osc.start(a);osc.stop(a+h+.02);
}
// A breath of filtered noise that sweeps from one pitch to another: a web shot, a gust, a scuff.
function swish(from,to,h=.2,gain=.04,q=1.2,t=0){
  if(!prefs.sound||!master)return;
  const c=soundContext,a=c.currentTime+t,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=ambience.noise;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(from,a);f.frequency.exponentialRampToValueAtTime(to,a+h);
  g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(gain,a+h*.3);g.gain.exponentialRampToValueAtTime(.0001,a+h);
  s.connect(f).connect(g).connect(master);s.start(a,Math.random()*1.5);s.stop(a+h+.02);
}
function fx(kind){
  const sounds={jump:[310,471],switch:[418,524],stamp:[523,659,784,1046],miss:[216,161],open:[530],gate:[392,523,659,784,1047],discover:[587,740,880,1175]};
  (sounds[kind]||[441]).forEach((n,i)=>note(n,kind==='gate'?1.5:.33,i*(kind==='gate'?.29:kind==='discover'?.07:.085),'sine',kind==='discover'?.06:.09));
}
function buildAudio(){
  const c=soundContext=new (window.AudioContext||window.webkitAudioContext)();
  const squeeze=c.createDynamicsCompressor();
  Object.entries({threshold:-20,knee:14,ratio:4,attack:.004,release:.22}).forEach(([k,v])=>squeeze[k].value=v);
  master=c.createGain();master.gain.value=prefs.volume;master.connect(squeeze).connect(c.destination);
  const noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),clicks=c.createBuffer(1,c.sampleRate,c.sampleRate);
  noise.getChannelData(0).forEach((_,i,d)=>d[i]=Math.random()*2-1);
  // Eight short clicks a second: a freewheel ratchet whose rate and pitch follow playbackRate.
  clicks.getChannelData(0).forEach((_,i,d)=>{const k=i%(c.sampleRate/8);d[i]=k<90?(Math.random()*2-1)*(1-k/90):0});
  const bus=c.createGain();bus.connect(master);
  const voice=(source,filter,freq,q=1)=>{
    const f=c.createBiquadFilter(),g=c.createGain();
    f.type=filter;f.frequency.value=freq;f.Q.value=q;g.gain.value=0;
    source.connect(f).connect(g).connect(bus);source.start();return {f,g,source};
  };
  const loop=buffer=>{const s=c.createBufferSource();s.buffer=buffer;s.loop=true;return s};
  const hum=c.createOscillator();hum.type='sawtooth';hum.frequency.value=48;
  ambience={bus,noise,wind:voice(loop(noise),'bandpass',520,.8),tick:voice(loop(clicks),'highpass',2300),
    hum:voice(hum,'lowpass',260,2),crowd:voice(loop(noise),'bandpass',420,1.6)};
  const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=2.3;depth.gain.value=160;
  lfo.connect(depth).connect(ambience.crowd.f.frequency);lfo.start();
}
// Browsers only start sound after a key press, click or tap; a gamepad press does not count. If the
// context stays suspended, say so and try again on the next one.
let audioCheck;
function startAudio(){
  if(!prefs.sound)return;
  try{if(!master)buildAudio();if(document.visibilityState!=='hidden')soundContext.resume()?.catch(()=>{})}catch{return}
  clearTimeout(audioCheck);
  audioCheck=setTimeout(()=>{
    if(!prefs.sound||soundContext.state==='running'||document.visibilityState==='hidden')return;
    toast('Press a key or tap to start sound','muted',3500);
    addEventListener('pointerdown',startAudio,{once:true});addEventListener('keydown',startAudio,{once:true});
  },400);
}
function setVolume(v){
  prefs.volume=clamp(v,0,1);save();
  if(master)master.gain.setTargetAtTime(prefs.volume,soundContext.currentTime,.03);
}
// Ten times a second, steer the ambient loops toward the player's speed, height and surroundings.
function updateAmbience(){
  if(!ambience||!prefs.sound||soundContext.state!=='running'||performance.now()-ambienceAt<100)return;
  ambienceAt=performance.now();
  const m=state.mode,live=!state.panel||state.photo,speed=live?player.speed:0,at=soundContext.currentTime;
  const set=(param,v)=>param.setTargetAtTime(v,at,.25);
  const quad=min(...[[0,0],[1,131],[68,0],[0,-184]].map(([x,z])=>hypot(player.x-x,player.z-z)));
  set(ambience.bus.gain,state.activity?.25:1);
  // On a web the wind follows the whole speed, falling included, and swells with it.
  const rush=m===SWING&&live?webHurry():0;
  set(ambience.wind.g.gain,m===SWING?.012+.13*rush**1.6:m>=3?.02+.07*clamp(speed/39,0,1)+.03*clamp(player.y/76,0,1):0);
  set(ambience.wind.f.frequency,m===SWING?340+900*rush:380+speed*14+player.y*3);
  set(ambience.tick.g.gain,m===1&&speed>.6?.05:0);
  set(ambience.tick.source.playbackRate,clamp(speed/12,.3,2.2));
  set(ambience.hum.g.gain,m===2&&live?.035+.04*clamp(speed/30,0,1):0);
  set(ambience.hum.source.frequency,44+speed*2.6);
  const parade=state.activity?.shot||state.activity;
  const cheer=parade?.i===5||parade?.i===0;
  const voices=cheer&&!state.activity.paused?.104+.024*sin(parade.t*2.6):
    !state.activity&&player.y<8&&state.hour>8&&state.hour<21?.03*clamp(1-quad/45,0,1):0;
  set(ambience.crowd.g.gain,live?voices:0);
}
// Sound buttons carry data-sound: empty for an icon alone, "label" for an icon and a caption.
const soundFace=label=>icon(prefs.sound?'sound':'muted',label?18:22)+(label?prefs.sound?' Sound on':' Enable sound':'');
function toggleSound(){
  prefs.sound=!prefs.sound;save();soundChanged();
  if(prefs.sound)fx('switch');
}
// Start or stop sound and update every sound button, here or after another tab turns it on or off.
function soundChanged(){
  startAudio();
  document.querySelectorAll('[data-sound]').forEach(b=>b.innerHTML=soundFace(b.dataset.sound));
  if(!prefs.sound){clearTimeout(audioCheck);soundContext?.suspend()?.catch(()=>{})}
}
addEventListener('pointerdown',startAudio,{once:true});addEventListener('keydown',startAudio,{once:true});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')soundContext?.suspend()?.catch(()=>{});else startAudio()});
