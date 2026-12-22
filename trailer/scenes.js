(() => {
 const {state:s, player:p, camera,renderer,keys}=sim;
 const stage=document.createElement('canvas'),c=stage.getContext('2d',{alpha:false});
 stage.width=1280;stage.height=720;
 const footage=renderer.domElement;
 let pose=0;
 const draw=renderer.render;
 renderer.render=function(scene,cam){
   if(cut[shot][0]==='bruno'&&cam===camera){
     cam.fov=46;cam.updateProjectionMatrix();
     cam.position.set(p.x+4.52,1.93,p.z+1.34-2.26*pose);
     cam.lookAt(p.x,.765,p.z);
   }
   if(cut[shot][0]==='class'&&cam===camera){
     const rise=Math.max(0,Math.min(1,(pose-.2)*2)),t=rise*rise*(3-2*rise);
     cam.fov=42+18*t;cam.updateProjectionMatrix();
     cam.position.set(-198,sim.riverLevel+1.23,-5.4+1.84*pose);
     cam.lookAt(-198,sim.riverLevel+1.33+1.93*t,-10.9);
   }
   return draw.call(renderer,scene,cam);
 };
 // Numeric IDs select a tour stop. The last two numbers bracket the
 // motion in that scene. All shot durations together match score.js.
 const cut=[
    ['start',4,'BROWN UNIVERSITY    /    PROVIDENCE, RI','Bruno’s Brown'],
    [0,3,'SEPTEMBER    /    CONVOCATION','Through the gates',.02,5.5],
    [3,2,'FAUNCE HOUSE','The Blue Room',.6,7.4],
    ['flight',3,'COLLEGE HILL','Above the Green'],
    ['field',2,'BROWN STADIUM','Strike up the band'],
    ['shapes',3,'HALFTIME','Call a formation'],
    [6,2,'HALLOWEEN    /    SAYLES HALL','Music at midnight',.81,7.2],
    [9,2,'LADD OBSERVATORY','Time by the stars',.2,7.26],
    [10,2,'WINTER    /    WRISTON QUAD','Snow day',.5,6.5],
    [12,3,'THE LINDEMANN','A hall that changes shape',4.12,7.36],
    [13,3,'APRIL    /    MAIN GREEN','Take the stage',1.2,7.25],
    ['river',4,'PROVIDENCE RIVER','WaterFire'],
    [14,3,'MAY    /    SENIOR SING','Campus Dance',.73,7.31],
    [15,2,'COMMENCEMENT','Back through the gates',.2,7.4],
    ['class',2,'FIRST BAPTIST MEETING HOUSE','Hats off!'],
    ['bruno',2,'BRUNO’S BROWN    /    UNOFFICIAL CAMPUS GAME','See you on College Hill']
 ];
 let time=100000,shot=0;
 const press=id=>document.getElementById(id).click();
 function setup(index){
    keys.clear();
    if(s.activity)sim.endActivity();
    shot=index;
    const [id]=cut[index];
    sim.prefs.motion=true;
    if(typeof id==='number'){
      sim.beginEvent(-2);
      for(let i=0;i<id;i++)press('tourNext');
    } else if(id==='field'||id==='shapes'){
      sim.beginEvent(-4);
      if(id==='field')press('bandView');
      else {
        press('bandNext');sim.step(5.8);press('bandPrev');
      }
    } else if(id==='river'){
      sim.beginEvent(-3);
      const a=s.activity;press(a.water.dir===1?'turnRight':'turnLeft');
      sim.step(.85);
    } else if(id==='class'){
      sim.beginEvent(-5);
    } else if(id==='flight'){
      sim.teleport(75,-43,Math.PI*.64,3);p.y=36;s.liftTo=0;s.pitch=-.51;
      s.season='Fall';s.hour=16.6;sim.applyWeather();
      keys.add('KeyW');
    } else {
      sim.teleport(4.6,0,Math.PI*.5);s.zoom=.95;s.pitch=.025;
      s.season=id==='bruno'?'Spring':'Fall';s.hour=15.5;sim.applyWeather();
      if(id==='bruno'){
        s.zoom=.575;s.pitch=-.032;p.facing=s.yaw+Math.PI-.1;
        sim.prefs.cap=true;sim.graduationCap.visible=true;s.wave=s.time+5;
      }
    }
    sim.render();
    time=performance.now();
    if(typeof id==='number'&&s.activity.index!==id)throw Error('Unknown tour stop');
 }
 function render(f,fps){
    const [id,seconds,kicker,name,t0,t1]=cut[shot],u=f/(seconds*fps),t=f/fps;
    if(typeof id==='number'){
      const a=s.activity;a.t=t0+(t1-t0)*u;
    }
    pose=u;
    if(id==='start'&&t>.9){keys.add('KeyW');s.pitch=.025+.117*(u-.22)/.78}
    if(id==='river'&&s.activity.water.dir!==s.activity.water.side)press(s.activity.water.dir===1?'turnRight':'turnLeft');
    if(id==='class'&&t>=.36&&!s.activity.tossed)press('tossCaps');
    if(id==='bruno')s.yaw=Math.PI*.5-.096+.17*u;
    if(id==='flight')s.yaw=Math.PI*.64+.097*u;
    sim.frame(time+=(id==='shapes'?1830:id===12?1300:1000)/fps);
    c.fillStyle='#321c1d';c.fillRect(0,0,1280,720);
    c.drawImage(footage,0,0,1280,720);
    if(id==='class')return;
    const grad=c.createLinearGradient(0,449,0,720);
    grad.addColorStop(0,'rgba(25,11,15,0)');grad.addColorStop(1,'rgba(22,8,11,.86)');
    c.fillStyle=grad;c.fillRect(0,449,1280,271);
    const main=id==='start'||id==='bruno';
    const opacity=Math.min(1,(t+.1)/.26,(seconds-t)/.18);
    c.save();c.globalAlpha=opacity;
    c.translate(63,(1-opacity)*10);
    c.fillStyle='#ffcb66';c.fillRect(0,main?555:584,35,3);
    c.font='bold 19px Arial, sans-serif';c.letterSpacing='2.6px';
    c.fillStyle='#fff4da';c.fillText(kicker,48,main?564:593);
    c.fillStyle='#fff9ee';c.letterSpacing='-1.25px';
    c.font='bold '+(main?79:55)+'px Georgia, serif';
    c.fillText(name,0,main?652:659,1120);
    c.restore();
    if(shot===cut.length-1&&t>seconds-.5){c.fillStyle='rgba(36,15,18,'+Math.min(1,(t-seconds+.54)*2)+')';c.fillRect(0,0,1280,720)}
 }
 window.film={stage,setup,render,cut};
})()
