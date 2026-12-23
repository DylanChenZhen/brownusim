// A self-contained souvenir. The portrait uses a copy of the player's model,
// so posing for it never moves the player or changes the camera on campus.
// `team` is the jersey colour of a friend in a relay, who is then dressed in `look`.
function seniorPortrait(team=null,side=1,look=readLook()){
  const rig=new Rig(new T.Group()),model=rig.pivot;
  if(!team)rig.head.add(graduationCap.clone(true));
  rig.dress(look,!team,team);rig.setMood('glad');rig.face(0,true);
  if(!team){const star=patch3D.clone();star.visible=!!prefs.courseBadge;rig.arms[1].add(star)}
  model.position.set(.075*side,0,0);model.scale.setScalar(1);model.rotation.set(0,PI+.2*side,0);
  for(let i=0;i<2;i++){
    const waving=(i?1:-1)===side;
    rig.arms[i].rotation.set(waving?.42:.26,0,(waving?2.43:-.24)*side);rig.fores[i].rotation.x=waving?.2:.5;
    rig.legs[i].rotation.set(waving?-.19:.3,0,0);rig.shins[i].rotation.x=waving?0:-.35;
  }
  rig.head.rotation.set(.032,-.185*side,-.05*side);
  if(!team)rig.head.getObjectByName('mortarboard').visible=true;
  try{return portraitCanvas(model,640)}finally{rig.dispose()}
}
function portraitCanvas(model,size){
  const studio=new T.Scene(),lens=new T.OrthographicCamera(-1.52,1.52,1.52,-1.52,.1,30);
  const sky=new T.HemisphereLight('#fff7df','#eea888',1.96);
  const key=new T.DirectionalLight('#fff7ee',2.24);
  key.position.set(-5,9,8);
  model.visible=true; // Hidden while the player looks through Bruno's eyes.
  lens.position.set(0,3.21,8);lens.lookAt(0,1.15,0);studio.add(model,sky,key);
  const frame=new T.WebGLRenderTarget(size,size,{colorSpace:T.SRGBColorSpace,samples:2});
  const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),color=renderer.getClearColor(new T.Color());
  const pixels=new Uint8Array(size*size*4);
  try{
    renderer.setClearColor(0,0);renderer.setRenderTarget(frame);renderer.render(studio,lens);
    renderer.readRenderTargetPixels(frame,0,0,size,size,pixels);
  }finally{
    renderer.setRenderTarget(old);renderer.setClearColor(color,alpha);frame.dispose();
  }
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'),img=ctx.createImageData(size,size);
  for(let i=0;i<size;i++)img.data.set(pixels.subarray(i*size*4,(i+1)*size*4),(size-1-i)*size*4);
  ctx.putImageData(img,0,0);return canvas;
}
function drawYearbook(canvas,name,portrait){
  const c=canvas.getContext('2d'),paper=paperColor,wine='#c00404',ink='#2a1a14',honey='#ffc72c',muted='#6b5244';
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const disc=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  const text=(s,x,y,size,col=ink,font=lettering,align='center',w=1120)=>{
    c.font='800 '+size+'px '+font;c.fillStyle=col;c.textAlign=align;c.fillText(s,x,y,w);
  };
  const sans=lettering;
  function star(x,y,r,color,arms=5){
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<arms*2;i++){
      const a=i*PI/arms,len=i%2?r*.46:r;
      c.lineTo(x+len*sin(a),y-len*cos(a));
    }
    c.closePath();c.fill();
  }
  rect(0,0,1200,1500,wine);rect(21,21,1158,1458,paper);
  inkFrame(c,39,39,1122,1422,ink,4,9);
  for(const x of [39,1161])for(const y of [39,1461])disc(x,y,8,honey);
  text('B R U N O ’ S   B R O W N',87,103,26,wine,sans,'left');
  text('P R O V I D E N C E ,   R I',1113,103,24,wine,sans,'right');
  rect(84,138,1032,3,wine);
  text('A year on College Hill',600,252,94,ink);
  // The studio portrait sits in a sunburst, trimmed in Brown's colors.
  c.save();c.translate(339,545);
  disc(0,0,234,wine);disc(0,0,227,paper);disc(0,0,219,'#f8c565');
  for(let i=0;i<24;i++){
    const k=i*TAU/24;
    c.fillStyle='#ffd984';c.beginPath();c.moveTo(0,0);c.arc(0,0,219,k,k+.14);c.fill();
  }
  c.fillStyle='#bf732e';c.beginPath();c.ellipse(0,151,104,17,0,0,TAU);c.fill();c.restore();
  c.drawImage(portrait,91,304,492,492);
  star(99,360,31,honey,4);star(559,689,22,wine,4);star(556,355,17,wine,4);
  text('C L A S S   O F   B R U N O',847,421,25,wine,sans,'center',461);
  text(name.trim()||'Bruno Bear',847,531,78,ink,lettering,'center',506);
  rect(648,583,399,3,honey);
  text('Brown University',847,659,45,ink);
  text('Six campus traditions',847,714,30,muted,sans);
  rect(82,822,1036,135,wine);
  const totals=[[prefs.visited.length,locations.length,'Places visited'],[prefs.courses.length,courses.length,'Field studies'],[prefs.bears.length,bears.length,'Bears found']];
  totals.forEach(([n,m,label],i)=>{
    const x=252+i*348;
    text(n+' / '+m,x,888,50,paper);text(label,x,931,27,paper,sans);
    if(i<2)rect(x+173,851,2,77,'#c9766e');
  });
  events.forEach((e,i)=>{
    const x=251+(i%3)*349,y=1045+188*floor(i/3),rank=medal(i);
    const color=['#e5a324','#8597a9','#b67448'][rank]||wine;
    disc(x,y,36,color);disc(x,y,30,paper);disc(x,y,26,color);star(x,y,20,paper);
    text(e.short,x,y+86,34,ink,lettering,'center',331);
    const [key,,format]=records[i],result=key in prefs.best?format(prefs.best[key]):'';
    text((rank<0?'Stamped':medals[rank])+(result?'  ·  '+result:''),x,y+124,24,muted,sans,'center',322);
  });
  rect(84,1392,1032,2,wine);
  text('B R U N O ’ S   C A M P U S   J O U R N A L',600,1437,22,wine,sans);
}
function yearbookPanel(){
  if(prefs.stamps.length!==events.length)return;
  panel('yearbook','Class of Bruno','Six traditions · Your yearbook',`
    <canvas id="yearPrint" width="1200" height="1500" aria-label="Personal yearbook page with Bruno and your campus records"></canvas>
    <label for="byline" class="small">Name on your page (optional)</label>
    <input id="byline" maxlength="24" autocomplete="off" placeholder="Bruno Bear">
    <div class="row"><button class="sub" id="bookBack">${icon('book',18)} Journal</button>
    <button id="saveYear" class="primary">${icon('download',18)} Save yearbook</button></div>`,'yearbook');
  const portrait=seniorPortrait(),print=$('yearPrint');
  const render=()=>drawYearbook(print,$('byline').value,portrait);
  $('byline').oninput=render;render();
  $('bookBack').onclick=journalPanel;
  $('saveYear').onclick=()=>{downloadCanvas(print,'Brunos-Brown-Yearbook');fx('stamp')};
}
