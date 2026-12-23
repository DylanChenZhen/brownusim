// Distinctive buildings on the Greens and in the surrounding neighborhood.
// Models face local +z. Steps, projecting walls and piers share the world
// collision model, so a long portico is a walking space as well as a roof.
function landing(g,w,depth,steps=4,run=.38){
  markDoor(g,w,depth+(steps-1)*run);
  const h=.15*steps;
  blockMesh(box(g,'#c9baa9',0,h/2,depth/2,w,h,depth));
  for(let i=1;i<steps;i++)blockMesh(box(g,i%2?'#d5c4ad':'#c9baa9',0,h-.15*i-.075,depth+(i-.5)*run,w,.15,run+.002));
  return h;
}
function paneledDoor(g,x,y,z,w,h,trim='#295049',glazed=false,panel='#643d30'){
  const f=group(g,x,y,z);
  box(f,trim,0,h/2,.06,w,h,.18);
  for(let side of [-1,1]){
    const mid=side*w/4;
    if(glazed)box(f,glassMat,mid,h*.57,.165,w*.41,h*.74,.05);
    else for(let j=0;j<3;j++)box(f,panel,mid,(j+.5)*h/3,.16,w*.39,h*.27,.09);
    box(f,'#dfbb6e',side*w*.092,h*.44,.24,.062,.56,.07);
  }
}
// The little reliefs on the library pediment and the refectory use a
// shared shield with four open books, a cross and a sunburst.
function shieldRelief(f,x,y,z,w){
  const relief=form('relief',()=>art(256,300,c=>{
    c.fillStyle='#f9c456';c.strokeStyle='#8f5834';c.lineWidth=7;
    c.beginPath();
    for(let j=0;j<19;j++){
      const a=j*PI/18,r=j%2?82:48;c.lineTo(128+cos(a)*r,89-sin(a)*r);
    }
    c.closePath();c.stroke();c.fill();
    c.fillStyle='#fff1ce';
    c.beginPath();c.moveTo(19,79);c.lineTo(237,79);c.lineTo(237,169);
    c.quadraticCurveTo(237,242,128,283);c.quadraticCurveTo(19,242,19,169);
    c.closePath();c.fill();c.save();c.clip();
    c.fillStyle='#a22b24';c.fillRect(106,78,44,206);c.fillRect(19,147,219,43);
    c.restore();c.stroke();
    for(const [x,y] of [[65,115],[191,115],[78,211],[178,211]]){
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(x,y+13);c.lineTo(x+s*21,y+10);c.lineTo(x+s*21,y-12);c.lineTo(x,y-9);c.closePath();
        c.lineWidth=4;c.strokeStyle='#583e2b';c.stroke();
      }
    }
  }));
  plane(f,relief,x,y,z,w,w*1.17);
}
function manningHall(){
  const g=building(-42,-42,13.2,23.7,14.3,-PI/2);
  const stucco='#e0c4a6',trim='#eed9bd',base='#c0ac98';
  box(g,stucco,0,5.63,0,13.2,11.26,23.7);
  box(g,base,0,.69,0,13.42,1.38,23.9);
  for(const s of [-1,1]){
    const side=group(g,0,0,0,s*PI/2);
    for(let j=-2;j<=2;j++){
      sash(side,j*4.4,3.51,6.61,1.47,2.6,2,trim);
      sash(side,j*4.4,8.36,6.61,1.58,3.16,2,trim);
    }
    box(g,trim,s*6.5,5.9,0,.46,10.5,24.03);
  }
  const front=group(g,0,0,11.86),h=landing(front,13.58,4.32,6);
  for(let j=-1.5;j<=1.5;j++){
    const p=group(front,j*3.77,h,3.26);
    cyl(p,trim,0,4.55,0,.866,9.1,.694,24);
    for(let k=0;k<16;k++){
      const a=TAU*k/16,dx=sin(a),dz=cos(a);
      rod(p,'#d2b392',[dx*.847,0,dz*.847],[dx*.693,8.95,dz*.693],.064,.049,5).castShadow=false;
    }
    cyl(p,trim,0,9.07,0,.76,.37,.95,24);
    box(p,trim,0,9.41,0,1.96,.33,1.96);
    blockMesh(p);
  }
  // Tall dark green doors in a plain frame.
  box(front,trim,0,h+2.75,.08,3.7,5.5,.2);box(front,trim,0,h+5.6,.16,4.1,.3,.4);
  for(const s of [-1,1]){box(front,'#2f4238',s*.76,h+2.6,.2,1.46,5.1,.12);for(let k=0;k<6;k++)for(const u of [-.34,.34])box(front,'#22332b',s*.76+u,h+.5+k*.84,.27,.5,.62,.04)}
  ball(front,'#d9b260',.16,h+1.2,.32,.07);
  const back=group(g,0,0,0,PI);entry(back,11.87,1,6);
  for(const x of [-4.18,0,4.18]){
    if(x)sash(back,x,3.5,11.88,1.6,2.7,2,trim);
    sash(back,x,8.23,11.88,1.6,3.1,2,trim);
  }
  box(g,trim,0,10.6,2.06,13.5,1.1,28);box(g,stucco,0,11.45,2.06,13.4,.9,27.9);box(g,'#a5836a',0,11.1,2.06,13.7,.12,28.2);
  // Three grooved blocks to a group, over a row of drops.
  for(let j=-3;j<=3;j++){for(const k of [-.24,0,.24])box(front,trim,j*2.1+k,11.5,4.36,.16,.78,.14);box(front,trim,j*2.1,11,4.36,.74,.09,.16)}
  pediment(g,0,12.05,2.06,14.3,2.9,28.9,trim,stucco);
}
function johnCarterBrown(){
  const g=building(44,72,20.6,23.4,12.9,-PI/2);
  const limestone='#d3cab8',molding='#e3dccb',granite='#aaa396',tile=pick(['#8f4a3a','#96503f','#884435']);
  box(g,limestone,0,4.65,0,20.6,9.3,23.4);
  for(const [y,h,c,w] of [[.6,1.2,granite,.18],[1.29,.19,molding,.31],[8.54,.26,molding,.23],[9.34,.55,molding,.48]])
    box(g,c,0,y,0,20.6+w,h,23.4+w);
  hip(g,21.65,24.3,9.65,3.68,.24,tile);
  for(const s of [-1,1]){
    const side=group(g,0,0,0,s*PI/2);
    for(let j=-2;j<=2;j++)sash(side,j*4.02,5.06,10.33,1.8,4.56,2,granite);
  }
  // The wing behind it, in the same stone.
  const wing=building(64.75,72.4,25.4,18.1,11,-PI/2);
  box(wing,limestone,0,4.2,0,25.4,8.4,18.1);
  for(const [y,h,c,w] of [[.6,1.2,granite,.18],[7.7,.22,molding,.2],[8.45,.5,molding,.44]])box(wing,c,0,y,0,25.4+w,h,18.1+w);
  hip(wing,26.2,18.9,8.7,3.1,.42,tile);
  for(const s of [-1,1]){
    const side=group(wing,0,0,0,s*PI/2);
    for(let j=-1;j<=1;j++)sash(side,j*4.6,4.7,12.72,1.7,4.1,2,granite);
  }
  const back=group(wing,0,0,0,PI);entry(back,9.07,1,5);
  for(const s of [-1,1])for(const x of [4.4,8.6])sash(back,x*s,4.7,9.07,1.75,4.1,1,granite);
  // Two broad piers with a pair of columns between them, under a pediment; plain walls with one window on either side.
  const f=group(g,0,0,11.73),h=landing(f,9.86,3.12,6);
  for(const s of [-1,1]){
    box(f,limestone,s*5.05,4.94,.95,2.1,8.6,2.33);blockMesh(box(f,granite,s*5.05,.57,1,2.3,1.13,2.51),9.42);
    for(let i=0;i<8;i++)box(f,'#b9b09d',s*5.05,1.57+i*.9,2.118,2.12,.032,.02);
    for(const y of [1.3,7.61])box(f,molding,s*5.05,y,1.98,2.3,.23,.5);
    sash(f,s*8.2,4.5,.02,1.5,3.3,1,granite);box(f,molding,s*8.2,6.5,.12,2.3,.22,.34);
    const p=group(f,s*2.27,h,1.59);
    column(p,0,0,6.86,.55,molding);
    for(const j of [-1,1]){
      cyl(p,limestone,j*.55,6.44,.17,.246,1.39,.246,14).rotation.x=PI/2;
      ring(p,molding,j*.55,6.44,.881,.168,.037,14);
    }
    blockMesh(p);
    // A pair of bronze lamps stand clear of the main flight.
    const lamp=group(f,s*5.27,0,3.16);
    blockMesh(box(lamp,granite,0,.59,0,1,1.19,.95));
    cyl(lamp,'#6d9384',0,1.4,0,.3,.4,.2);cyl(lamp,'#6d9384',0,2.6,0,.12,2.2,.08);cyl(lamp,'#6d9384',0,3.75,0,.19,.2,.3);ball(lamp,lampGlow,0,4.15,0,.36,.38,.36);
  }
  // Bronze doors in a stone frame, in the shade of the porch.
  box(f,'#a59d8c',0,4.6,.05,7.9,7.4,.12);box(f,molding,0,h+2.35,.16,3.6,4.7,.24);box(f,molding,0,h+4.85,.3,4.1,.34,.6);
  paneledDoor(f,0,h,.24,2.4,3,'#4a2f24');box(f,'#33454f',0,h+3.7,.32,2.3,1.2,.08);for(const x of [-.6,0,.6])box(f,'#4a2f24',x,h+3.7,.38,.06,1.2,.06);
  box(f,limestone,0,8.47,1.12,12.5,1.6,2.6);
  plane(f,label('JOHN  CARTER  BROWN  LIBRARY','#5c4a3a','',71,1408),0,8.4,2.44,10.6,.82);
  for(let i=-12;i<=12;i++)box(f,molding,i*.495,9.37,2.45,.223,.28,.39);
  pediment(f,0,9.73,.9,13.2,2.7,3.4,molding,limestone);
  for(const s of [-1,1])for(let i=0;i<6;i++)
    ball(f,molding,s*(1.3+i*.52),10.4-.05*i,2.64,.15,.52-i*.055,.14).rotation.z=-s*.71;
  shieldRelief(f,0,10.75,2.68,1.6);
}

// The round heads at Rogers Hall are glazed right up to the arches.
// Fan tracery sits in front of the glass and recessed behind the masonry.
function fanlight(f,x,y,z,r,trim,spokes=6){
  const g=group(f,x,y,z);
  const fan=form('semicircle',()=>new T.CircleGeometry(1,20,0,PI));
  mesh(g,fan,glassMat,0,0,.09,r,r,1).castShadow=false;
  for(let k=1;k<spokes;k++){
    const a=k*PI/spokes;
    rod(g,trim,[0,0,.16],[r*cos(a),r*sin(a),.16],.033).castShadow=false;
  }
  box(g,trim,0,0,.155,2*r,.089,.067);
}
// The auditorium stands behind the smaller entrance block of 1862, with its round-headed windows and black cornice.
function salomonCenter(){
  const g=building(42,-44,23.6,17,13.2,-PI/2),tan='#cbb08c',black='#2f2d30',brick='#a05140';
  const auditorium=building(58,-44,27.4,31.6,13,-PI/2),look={base:1.2,c:brick,t:tan,wt:'#d6bd98',baseColor:'#a99a88',baseWall:'ashlar',ct:black,cor:'mod',corDeep:.95,rc:'#4c4c52',roof:'hip',limit:1};
  dress(auditorium,{...look,H:[4,6.4],win:['one','arch'],pane:{one:{w:1.4,h:2,sill:.9},arch:{w:1.6,h:4.4,sill:.7}},bay:4.2,belt:[1],beltColor:'#8a4636',pitch:.18,cor:'plain',corDeep:.5});
  const rear=group(auditorium,0,0,0,PI),out=group(rear,0,0,15.8);stoop(out,4,1.2,6);portal(out,1.2,{w:1.9,h:2.4,leaf:'#5b3626',frame:tan,head:'hood'});
  g.userData.dressed=true;dressed.push({g,wall:g.userData.hall,look:{...look,H:[4.4,5],win:['arch','arch'],pane:{arch:{w:1.55,h:3.3,sill:.75}},bay:4.3,pitch:.24,belt:[],cor:'bracket',gap:.95,side:({front})=>front?{count:5}:{count:2}},
    q:[[10.81,8.5],[-10.81,8.5],[-10.81,-1.18],[10.81,-1.18]]});
  const f=group(g,0,0,8.5);
  // Stone heads of alternate length over every arch.
  for(let j=-2;j<=2;j++)for(const y of [1.2,5.6]){
    if(!j&&y<2)continue;const x=j*4.324,top=y+.75+3.3-.775;
    arch(f,tan,x,top,.02,.8,.34,.16);for(const s of [-1,1])box(f,tan,x+s*1,top-.12,.08,.44,.34,.16);box(f,tan,x,y+.66,.12,2,.18,.3);
  }
  const h=landing(f,4.6,.95,8,.34);
  paneledDoor(f,0,h,.06,2,2.2,'#5b3626');fanlight(f,0,h+2.24,.06,.96,'#33454f',4);arch(f,tan,0,h+2.24,.02,.96,.42,.34);
  for(const s of [-1,1]){box(f,tan,s*1.42,h+1.7,.2,.6,3.4,.5);box(f,tan,s*1.42,h+3.36,.24,.76,.26,.6);rod(f,iron,[s*2.16,h+.9,.6],[s*2.16,1.1,3.2],.04);for(const [z,y] of [[.6,h],[3.2,.2]])box(f,iron,s*2.16,y+.42,z,.06,.9,.06)}
  box(f,tan,0,h+3.62,.3,3.7,.36,.66);box(f,black,0,h+3.88,.44,4.2,.18,1);
}
// Slater Hall, 1879: red brick and brownstone, five steep gables on either front and two deep porches.
function slaterHall(){
  const g=building(-42,42,23.2,17,17.32,-PI/2),stoneRed='#8c4a3a',tan='#c9a58a',dark='#6b3a30';
  dress(g,{base:1.25,H:[3.85,3.75,3.6],c:'#a34c39',t:stoneRed,wt:tan,win:['one','one','one'],pane:{one:{w:1.2,h:2.15,sill:.7}},bay:2.5,belt:[1,2],baseColor:'#8d6a5b',baseWall:'ashlar',cellar:0,cor:'dentil',corDeep:.32,
    roof:'gable',limit:1,pitch:.62,rc:'#5b5e63',gwin:0,chim:[[-.485,.17,2.2],[-.485,-.17,2.2],[.485,.17,2.2],[.485,-.17,2.2],[-.14,.06,1.4],[.14,.06,1.4]],chimW:1.5,
    side:({l})=>l<2?{win:'none'}:l>4.9&&l<5.4?{count:2}:l<4?{count:1}:l<8?{count:4}:null,
    extra:h=>{
      for(const at of [h.front,rearOf(h,17)]){
        for(const s of [-1,1]){
          const place=k=>(u,v)=>at(u+s*k,v);
          frontGable(h,place(9.05),{w:5.1,pitch:1.42,deep:6.4,win:'arch',ww:1.15,wh:2,sill:.6});
          frontGable(h,place(4.85),{w:2.7,pitch:1.5,deep:3.6,win:'arch',ww:.95,wh:1.6,sill:.25,out:-.4});
        }
        frontGable(h,at,{w:6.4,pitch:1.55,deep:8,win:'pair',ww:2,wh:2,sill:.7});
      }
    }},stepped(11.6,[[6.5,8.5],[3.2,8.1],[-3.2,8.5],[-6.5,8.1],[-11.6,8.5]]));
  for(const front of [0,1])for(const side of [-1,1]){
    // A flight between low walls up to a round arch on thick little columns.
    const porch=group(g,0,0,0,front*PI),f=group(porch,side*4.85,0,8.1),h=landing(f,2.9,1.5,8,.33);
    box(f,'#2a1c19',0,h+1.6,.05,2.2,3.2,.08);paneledDoor(f,0,h,.06,1.7,2.3,'#7a4a36');fanlight(f,0,h+2.36,.06,.84,tan,4);
    for(const s of [-1,1]){
      const post=group(f,s*1.32,h,1.1);cyl(post,stoneRed,0,1.05,0,.24,1.6,.22);box(post,stoneRed,0,.14,0,.62,.28,.62);box(post,dark,0,1.98,0,.66,.3,.66);blockMesh(post);
      box(f,stoneRed,s*1.32,h+2.1,.5,.62,.3,1.3);box(f,stoneRed,s*1.68,h/2,1.9,.34,h+.3,3.2);
    }
    for(let k=0;k<3;k++)arch(f,[dark,stoneRed,tan][k],0,h+2.2,.1,1.02+k*.24,.25,1.3+.1*k);
    box(f,stoneRed,0,h+4.02,.75,3.5,.24,1.6);box(f,dark,0,h+4.2,.75,3.7,.12,1.75);
  }
}
function sharpeRefectory(){
  const g=building(57,134,47,22,15,-PI/2),green='#28444c',trim='#e6dcc4';
  facade(g,47,10.84,22,redTex);
  box(g,'#af947f',0,.55,0,47.3,1.13,22.19);
  box(g,trim,0,10.68,0,47.64,.62,22.58);
  hip(g,48.16,23.13,11.02,4.16,.67,slateRoof());
  const rear=building(84.7,134,57.6,33.4,12,-PI/2),back=group(rear,0,0,0,PI);
  facade(rear,57.6,8.2,33.4,redTex);
  box(rear,'#af947f',0,.55,0,57.9,1.13,33.6);box(rear,trim,0,8.1,0,58.1,.5,33.9);box(rear,'#6b6061',0,8.4,0,56.6,.2,32.4);
  for(const s of [-1,1]){
    const side=group(rear,0,0,0,s*PI/2);
    for(let i=-3;i<=3;i++){sash(side,i*4.4,4.1,28.82,1.8,3.9,1,trim);arch(side,trim,i*4.4,6.1,28.84,1,.26,.26)}
    hip(group(rear,s*17,0,0),17,27,8.45,3,.5,slateRoof());
  }
  box(rear,glassMat,0,9.1,0,9,1.6,20);hip(rear,9.6,20.6,9.9,1.7,.5,'#7f97a0');
  entry(back,16.72,1,4);
  for(const s of [-1,1]){
    for(let i=3;i<=6;i++)for(const y of [2.68,7.4])sash(g,s*i*3.44,y,11.04,1.71,2.96,1,trim);
    for(let i=1;i<=7;i++)for(const y of [2.4,6])sash(back,s*i*3.7,y,16.72,1.6,2.2,1,trim);
  }
  for(const s of [-1,1]){
    const side=group(g,0,0,0,s*PI/2);
    for(let i=-2;i<=2;i++)for(const y of [2.68,7.4])sash(side,i*3.9,y,23.53,1.62,2.76,1,trim);
  }
  const f=group(g,0,0,11.05),h=landing(f,17,2.72,5);
  for(const i of [-1,0,1]){
    const bay=group(f,4.69*i,h,.1);
    // Brick, a tall window of many panes in a pale frame, and green doors under it.
    box(bay,'#8a5548',0,4.12,0,4.6,8.24,.29);box(bay,trim,0,3.75,.12,3.6,7.5,.2);
    box(bay,glassMat,0,5.55,.2,3.2,3.6,.08);
    for(let j=-2;j<=2;j++)box(bay,trim,j*.64,5.55,.26,.07,3.6,.06);for(let k=-2;k<=2;k++)box(bay,trim,0,5.55+k*.72,.26,3.2,.07,.06);
    paneledDoor(bay,0,0,.16,3.1,3.1,green,false,'#1d343b');
    box(bay,trim,0,3.4,.3,3.7,.4,.5);
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    const col=group(f,i*4.69,h,1.61);
    box(col,trim,0,4.11,0,1.23,8.24,1.26);
    for(let k=0;k<2;k++)box(col,trim,0,7.79+k*.34,0,1.5+k*.31,.31,1.51+k*.33);
    box(col,stone,0,.24,0,1.55,.48,1.55);
    blockMesh(col);
  }
  box(f,trim,0,9.81,1.26,17.12,1.73,3.03);
  for(let j=-19;j<=19;j++)box(f,stone,j*.43,10.47,2.79,.22,.28,.29);
  plane(f,label('SHARPE  REFECTORY','#69503f','',68,988),0,9.6,2.82,8.4,.9);
  pediment(f,0,10.91,-.28,18,3.6,6.81,trim,'#d8ccb0');
  // Gold scrolls on either side of a round seal.
  cyl(f,'#3f5f78',0,12.35,3.2,.74,.1,.74,24).rotation.x=PI/2;ring(f,'#d3a357',0,12.35,3.27,.74,.1);ball(f,'#d3a357',0,12.35,3.25,.32,.32,.06);
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const x=s*(1.55+j*1.12),r=.52-j*.085,y=11.95-j*.17+(j%2?.12:0);ring(f,'#d3a357',x,y,3.22,r,.085);ball(f,'#d3a357',x,y,3.22,r*.34,r*.34,.08);
    ball(f,'#d3a357',x+s*.52,y-.2,3.2,.36,.1,.07).rotation.z=-s*.5;
  }
  // Raised octagonal lantern, visible from across the quad.
  const top=group(g,0,13.32,8.83);
  box(top,trim,0,-.054,0,4.33,2.82,4.34);
  for(let j=0;j<8;j++){
    const side=group(top,0,0,0,j*PI*.25);
    box(side,trim,0,2.79,1.49,1.24,3.18,.21);
    box(side,'#76736b',0,2.79,1.63,.82,2.08,.076);
    for(let y=2;y<3.91;y+=.26)box(side,trim,0,y,1.69,.84,.051,.13);
  }
  cyl(top,trim,0,4.42,0,2.15,.35,2.15,8);
  cyl(top,'#446760',0,5.24,0,2.13,1.36,.94,8);
  cyl(top,'#395751',0,6.55,0,.95,1.34,.11,8);
  cyl(top,iron,0,7.42,0,.065,1.19);
  ball(top,'#e1b651',0,8.01,0,.21);
  blockMesh(top);
}

function rockefellerLibrary(){
  const W=63,D=49,g=building(-136.5,36,W,D,18.9,PI/2);
  // Three floors of pale concrete over a glazed one: narrow windows in pairs, and deep fins between the bays.
  const quartz='#d6cfc0',aggregate='#c0b8a8',steel='#3d4c50';
  dress(g,{base:.35,H:[4.55,4.2,4.2,4.2],w:'concrete',c:'#cfc8b8',ws:['panel'],cs:['#4d585b'],t:quartz,wt:'#8f897b',win:['curtain','slit','slit'],pane:{slit:{w:.8,h:2.9,sill:.65}},bay:2.44,roof:'flat',par:1,cor:'none',baseBand:0,rc:'#a49e92',cellar:0,cope:quartz,
    extra:h=>{
      const T=h.trimSet,[,L1]=h.levels;moulding(T,h.q,L1-.42,L1+.16,1.15,quartz);
      eachEdge(h.q,(a,b)=>{
        const l=hypot(b[0]-a[0],b[1]-a[1]),at=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),n=round(l/4.88);
        for(let k=0;k<=n;k++){const u=k*l/n;prism(T,oblong(at,u-.17,u+.17,-1.05,.05),L1+.16,h.top+1,quartz)}
        for(const y of [h.levels[2],h.levels[3]])prism(T,oblong(at,0,l,-.5,.05),y-.2,y+.14,quartz);
        prism(T,oblong(at,-1.05,l+1.05,-1.05,.05),h.top+.7,h.top+1.1,quartz);
        // Thin upright fins in front of the ground floor, clear of the entrance.
        const front=(b[1]-a[1])/l*h.spot.nx+(a[0]-b[0])/l*h.spot.nz>.8,m=round(l/1.22);
        for(let k=0;k<=m;k++){const u=k*l/m;if(!front||abs(u-l/2)>10.6)prism(T,oblong(at,u-.09,u+.09,-.5,.05),h.wall.base-.5,L1-.42,aggregate,false)}
      });
      roofBox(h,{v:-24,w:W*.6,d:D*.5,h:2.6,c:'#a9a294',wall:'concrete'});
    }});
  const f=group(g,0,0,D/2+.04),h=landing(f,18.79,1.97,6);
  for(let s of [-1,1]){
    box(f,steel,s*5.1,h+1.71,.17,5.42,3.72,.32);
    for(let k=1;k<=3;k++)paneledDoor(f,s*(2.08+k*1.52),h,.29,1.53,3.07,steel,true);
    // A low rail runs along either end of the floating staircase.
    rod(f,steel,[s*8.93,1.83,1.8],[s*8.93,1.01,4.05],.054);
    for(let k=0;k<4;k++)cyl(f,steel,s*8.93,1.29-k*.24,1.85+k*.666,.052,1);
    blockMesh(box(f,aggregate,s*8.73,2.07,1.48,.52,4.16,.59));
  }
  box(f,steel,0,2.51,.29,4.86,3.41,.36);
  paneledDoor(f,0,h,.46,4.46,3.2,steel,true);
  box(f,steel,0,4.29,1.31,21.23,.31,4.36);
  box(f,quartz,0,4.96,1.35,21.64,1.17,4.59);
  plane(f,label('JOHN  D.  ROCKEFELLER,  JR.  LIBRARY','#44372c','',65,1576),0,4.94,3.678,20.7,1.18);
}
function sciencesLibrary(){
  const g=building(86,-70,24,24,54.8);
  const cement='#ccbfac',formwork=form('formwork',()=>paintTexture(texture(384,512,(c,w,h)=>{
    // Long vertical marks from board-formed concrete and a row of form ties.
    c.fillStyle='#cec2ae';c.fillRect(0,0,w,h);
    for(let i=0;i<24;i++){
      c.fillStyle='rgba(104,87,61,'+(.05+.043*cos(i*89))+')';c.fillRect(i*16,0,16,h);
      c.fillStyle='#92765e4a';c.fillRect(i*16,0,1,h);
    }
    for(let i=0;i<h;i+=128){
      c.fillStyle='#83675680';c.fillRect(0,i,w,1.5);
      for(let x=48;x<w;x+=96)for(let y of [26,101]){
        c.beginPath();c.arc(x,y+i,2.32,0,TAU);c.fill();
      }
    }
  },true)));
  box(g,glassMat,0,26.78,0,21.8,53.61,21.8);
  for(let x of [-9.08,9.08])for(let z of [-9.08,9.08])box(g,cement,x,28.7,z,6.11,57.4,6.11);
  for(let i=0;i<4;i++){
    const f=group(g,0,0,0,i*PI/2);
    for(let j=-3;j<=3;j++)box(f,'#536062',j*1.54,26.72,10.94,.071,53.45,.09);
    for(let floor=0;floor<12;floor++){
      const y=5.6+floor*3.44;
      box(f,cement,0,y,11.25,12.46,1.3,1.09);
      box(f,'#8a8176',0,y-.74,11.15,12.39,.2,1.11);
    }
    // A blank, ribbed panel hides the plant floors at the top.
    box(f,'#a59b8b',0,46,11.1,12.4,2.6,.5);box(f,'#d3c5ae',0,50.2,11.2,12.4,6.4,.9);
    for(let i=-9;i<=9;i++)box(f,'#b9ab95',i*.62,50.2,11.68,.12,6.2,.08).castShadow=false;
    for(const s of [-1,1])patterned(f,formwork,s*9.08,28.7,12.16,6.11,57.4,6.11,false);
  }
  box(g,cement,0,53.8,0,23,.8,23);
  box(g,'#746f69',0,54.62,0,16,1.6,16);
  modernDoors(86,-58.49,0,'SCIENCES  LIBRARY');
}

// John Hay Library, 1910: pale marble in three storeys, one tall arch in the middle, a deep cornice and a balustrade.
function johnHay(){
  const w=39,d=31,g=building(-128,-32,w,d,17.4,PI/2),marble='#d3cfc5',edge='#ddd9cf',joint='#b3aea2';
  dress(g,{base:1.1,H:[3.7,5.1,4.1],w:'ashlar',c:marble,t:edge,wt:'#8f8f88',baseColor:'#b9b4a8',baseWall:'ashlar',win:['one','many','one'],pane:{one:{w:1.7,h:2.2,sill:.95},many:{w:1.9,h:3.5,sill:.8}},bay:5.4,
    belt:[1],roof:'flat',par:1.7,parColor:marble,corDrop:1.75,cor:'mod',corDeep:1.05,rc:'#8f8a80',pil:{w:.8,out:.26,c:edge,from:1,stop:.5,all:true},cellar:0,
    side:({front})=>front?{count:7}:null,
    extra:h=>{
      const T=h.trimSet,at=h.front,y=h.levels[1],o=(a,b,c,e,lo,hi,col=edge)=>prism(T,oblong(at,a,b,c,e),lo,hi,col);
      wallPanel(T,at(2.5,0),at(-2.5,0),y+.2,h.top-.5,marble,.04);
      archPanel(T,at,0,.08,1.75,y+.5,h.top-1,edge);archPanel(T,at,0,.13,1.35,y+.7,h.top-1.4,glassDark);
      for(const u of [-.45,.45])o(u-.04,u+.04,0,.18,y+.7,h.top-1.6);for(let k=1;k<6;k++)o(-1.32,1.32,0,.18,y+.7+k*.95,y+.76+k*.95);
      o(-.35,.35,0,.4,h.top-1.3,h.top-.4);o(-2.2,2.2,0,.4,y+.2,y+.5);
      // Balusters show as dark slots in the parapet, between panels over the pilasters.
      eachEdge(h.q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),f=axes(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l),n=round(l/5.5);
        for(let k=0;k<n;k++)for(let i=0;i<9;i++){const u=(k+.5)*l/n+(i-4)*.42;prism(T,oblong(f,u-.07,u+.07,-.05,.02),h.top+.55,h.top+1.35,'#827d72',false)}});
      roofBox(h,{v:-16,w:22,d:14,h:1.6,c:'#8b9a96',wall:'seam'});
    }});
  const f=group(g,0,0,d/2),h=landing(f,8.2,1.5,7);
  paneledDoor(f,0,h,.1,2.4,3,'#4b3a2c');
  box(f,edge,0,h+1.7,.04,3.5,3.4,.2);box(f,edge,0,h+3.5,.4,4.4,.4,1);box(f,edge,0,h+3.78,.44,4.8,.18,1.2);
  for(const s of [-1,1]){
    const p=group(f,s*1.75,h,.55);column(p,0,0,3.3,.25,edge);blockMesh(p);
    // The terrace on either side of the steps, behind a stone balustrade.
    blockMesh(box(f,marble,s*4.4,.75,1.7,.7,1.5,3.4));box(f,edge,s*4.4,1.55,1.7,.9,.14,3.6);
    const l=group(f,s*4.4,1.6,2.7);cyl(l,'#49534b',0,.7,0,.12,1.4,.08);ball(l,lampGlow,0,1.66,0,.32,.4,.32);
  }
  plane(f,label('JOHN  HAY  LIBRARY','#5b564c',edge,66,1024),0,h+3.5,.92,4.1,.34);
  const back=group(g,0,0,0,PI),out=group(back,0,0,d/2);stoop(out,4,1.1,5);portal(out,1.1,{w:1.8,h:2.5,leaf:'#4b3a2c',frame:edge});
}
// Hope College, 1822: four storeys of plain dark brick, tall chimneys on the end walls and two arched doors a side.
function hopeCollege(){
  const w=37.2,d=15,g=building(0,0,w,d,18,-PI/2),lime='#d8cdb6';
  dress(g,{base:.9,H:[3.35,3.3,3.2,2.6],c:'#83473a',t:lime,win:['one','one','one'],pane:{one:{w:1.2,h:2,sill:.65}},bay:3.1,cor:'dentil',corDeep:.5,roof:'hip',limit:1,pitch:.34,rc:'#55565c',baseColor:'#a79e90',baseWall:'ashlar',cellar:0,
    side:({l})=>l>20?{count:12}:{count:4},chim:[[-.47,.21,3.2],[-.47,-.21,3.2],[.47,.21,3.2],[.47,-.21,3.2]],chimW:1.7});
  for(let i=0;i<2;i++)for(const s of [-1,1]){const f=group(group(g,0,0,0,i*PI),s*7.75,0,d/2);stoop(f,3,.9,4);portal(f,.9,{w:1.35,h:2.2,leaf:'#3a2a26',frame:lime,head:'fan'})}
}
// Rhode Island Hall, 1840: a pale stuccoed block with flat pilasters and a pediment on every end.
function rhodeIslandHall(){
  const w=21.4,d=13,stucco='#dbd6ca',line='#7d6a5b',door='#b58a52';
  const g=building(0,0,w,d,13,-PI/2),wing=building(12.5,.45,12.6,12,12.6,PI/2);
  const look={base:.75,H:[4.1,4.6],w:'plain',c:stucco,t:'#e4dfd3',wt:'#8d8779',win:['one','one'],pane:{one:{w:1.35,h:2.5,sill:.65}},bay:4,baseColor:'#bdb6a8',cellar:0,cor:'plain',corDeep:.6,
    pil:{w:.8,out:.2,c:stucco,all:true,stop:1.35},roof:'gable',limit:1,pitch:.4,rc:'#8a9092',rw:'seam',gwin:0,gc:'#d3cdbf',
    // A frieze over the pilasters, between two brown lines.
    extra:h=>{moulding(h.trimSet,h.q,h.top-1.4,h.top-.7,.26,'#e4dfd3');moulding(h.trimSet,h.q,h.top-1.5,h.top-1.38,.36,line);moulding(h.trimSet,h.q,h.top-.76,h.top-.66,.42,line)}};
  dress(g,{...look,chim:[[-.42,.1]],chimW:1.1,side:({l})=>l>20?{count:5}:{count:3}});dress(wing,{...look,side:({l})=>l<12.1?{count:3}:null});
  // The door towards the Main Green is in the left bay.
  const east=group(wing,-4,0,6);stoop(east,3,.75,4);portal(east,.75,{w:1.25,h:2.5,leaf:door,frame:'#cfc8b9',light:.7});
  for(const s of [-1,1]){box(east,iron,s*1.15,3,.3,.2,.34,.2);ball(east,lampGlow,s*1.15,2.96,.3,.12)}
  const west=group(g,0,0,d/2);stoop(west,4,.75,4);portal(west,.75,{w:1.7,h:2.6,leaf:'#4a4038',frame:'#cfc8b9',light:.7,head:'hood'});
}
// A band of glass floats over a paved court, and a white cube of fluted metal stands on it.
function lindemannCenter(){
  const W=60,D=30,g=building(0,0,W,D,10.2),white='#e9e9e6',shade='#c3c6c6',cube=[-3,-1,33,25];
  block(cube[0],cube[1],cube[2],cube[3],23.6);
  box(g,'#6f7678',0,2.3,-1.5,W-5,4.6,D-7);
  for(let i=-19;i<=19;i++)box(g,i%2?'#8c9294':'#7d8486',i*1.36,2.3,D/2-4.9,.9,4.6,.3);
  box(g,'#d8d8d4',0,4.95,0,W,.5,D);box(g,glassMat,0,7.3,0,W-.5,4.2,D-.5);box(g,white,0,9.75,0,W+.3,.8,D+.3);box(g,'#c9cac7',0,10.18,0,W-1.4,.1,D-1.4);
  for(let i=0;i<4;i++){
    const f=group(g,0,0,0,i*PI/2),w=i%2?D:W,d=i%2?W/2:D/2,n=round(w/3);
    for(let j=0;j<=n;j++)box(f,'#87959a',(j/n-.5)*(w-.4),7.3,d-.16,.1,4.2,.24);
    box(f,'#87959a',0,6.3,d-.16,w-.4,.07,.2);
    for(let j=-1;j<=1;j++)if(i%2||j)box(f,'#a9adab',j*w*.42,2.4,d-1.2,.5,4.9,.5);
  }
  // The cube: broad flutes with a sharp edge between them.
  const c=group(g,cube[0],0,cube[1]);box(c,shade,0,16.8,0,cube[2]-.8,13.3,cube[3]-.8);
  for(let i=0;i<4;i++){
    const f=group(c,0,0,0,i*PI/2),w=cube[i%2?3:2],d=cube[i%2?2:3]/2,n=round(w/2.75);
    for(let j=0;j<n;j++){
      const x=((j+.5)/n-.5)*w,s=w/n;
      box(f,white,x-s*.25,16.8,d-.3,s*.5,13.6,.2);box(f,'#dcdedd',x+s*.25,16.8,d-.3,s*.5,13.6,.2);box(f,'#f4f4f1',x+s/2,16.8,d-.12,.12,13.6,.3);
    }
    box(f,'#cfd2d1',0,16.6,d-.12,w,.08,.2);box(f,white,0,23.55,d-.2,w+.1,.24,.5);
  }
  box(c,'#b9bcbb',0,23.5,0,cube[2]-.6,.2,cube[3]-.6);
  modernDoors(0,15.4,0,'THE  LINDEMANN');
}
// The First Baptist Meeting House of 1775. The steeple stands at the west end, above North Main Street.
function meetingHouse(){
  const W=25,D=27,g=building(0,0,W,D,16,-PI/2),front=D/2;
  box(g,white,0,6.4,0,W,12.8,D);
  box(g,stone,0,.67,0,W+.22,1.34,D+.22);
  for(const side of [-1,1]){
    const wall=group(g,side*W/2,0,0,side*PI/2);
    for(let i=-2;i<=2;i++){
      sash(wall,5*i,3.37,.045,1.87,2.95);
      sash(wall,5*i,8.63,.045,2.09,4.58);
      arch(wall,stone,i*5,10.89,.04,1.02,.25,.25);
      box(wall,stone,i*5,6.27,.14,2.68,.25,.28);
    }
    for(const end of [0,1]){
      const f=group(g,0,0,0,end*PI);
      for(const x of [4.6,8.1,11.9]){
        box(f,white,side*x,6.86,front+.1,.48,11.61,.43);
        box(f,stone,side*x,12.11,front+.1,.66,.45,.61);
      }
      for(const x of [6.35,10])for(const y of [4.1,9.1])sash(f,side*x,y,front+.09,1.65,3.5);
    }
  }
  for(const y of [12.4,12.94])box(g,stone,0,y,0,W+.94,.34,D+1.15);
  hip(group(g,0,0,0,PI/2),D+1.6,W+1.2,13,6.6,.996,'#4d525f');
  for(const j of [-1,1])pediment(group(g,0,0,0,j>0?0:PI),0,13.12,front+.32,W+1.46,6.7,.48,white,'#dfdcd0');
  const back=group(g,0,0,0,PI);entry(back,front+.05,1.1,4);sash(back,0,8.9,front+.09,2.6,4.6,2);arch(back,stone,0,11.2,front+.1,1.36,.3,.3);
  const spire=group(g,0,0,front-1.1);
  block(-(front-1.1),0,6.1,6.7,54);
  box(spire,'#f1ecdc',0,12.4,0,6.4,24.8,6);
  // Pairs of columns carry the porch in front of the doors.
  const porch=group(spire,0,0,3),h=landing(porch,6.6,2.9,5);
  paneledDoor(porch,0,h,.06,1.9,2.9,'#f1ecdc',false,'#3a3d44');box(porch,white,0,h+3.15,.12,2.5,.3,.3);
  for(const s of [-1,1])for(const x of [1.95,2.75]){const c=group(porch,s*x,h,2.4);column(c,0,0,3.5,.2,white);blockMesh(c)}
  box(porch,white,0,h+3.75,1.45,6.5,.5,2.8);pediment(porch,0,h+4,1.45,6.9,1.5,3,white,'#efe9d8');
  arch(porch,white,0,h+4.6,.02,2.6,.24,.2);
  sash(spire,0,9.4,3.04,1.3,2.6);arch(spire,white,0,10.7,3.05,.72,.2,.28);for(const s of [-1,1])sash(spire,s*1.35,9.1,3.04,.7,2.1);
  for(const y of [12.6,16.4,23.9,24.6])box(spire,white,0,y,0,6.96,.43,6.67);
  for(const j of [-1,1]){
    box(spire,white,2.84*j,12.2,3.12,.43,24,.38);
    box(spire,'#cac1b1',2.61*j,12.2,3.1,.085,24,.23);
  }
  for(let i=0;i<4;i++){
    const face=group(spire,0,0,0,i*PI/2),y=20.2;
    cyl(face,'#26303c',0,y,3.33,1.68,.17,1.68,24).rotation.x=PI/2;
    ring(face,'#edc47c',0,y,3.47,1.54,.067);
    for(let j=0;j<12;j++)box(face,'#f2d697',1.31*sin(j*PI/6),y+1.31*cos(j*PI/6),3.48,.1,.24,.06).rotation.z=-j*PI/6;
    rod(face,white,[0,y,3.54],[.96,y+.43,3.54],.067);
    rod(face,white,[0,y,3.54],[-.69,y+.7,3.54],.085);
  }
  // Three tiers of open columns, each smaller than the one below, carry the spire.
  let y=24.8;
  for(const [r,h] of [[2.5,5.4],[1.95,4.6],[1.45,3.6]]){
    const tier=group(spire,0,y,0);
    cyl(tier,'#464352',0,h/2,0,r*.8,h,r*.8,8);
    for(let k=0;k<8;k++)cyl(tier,white,sin(TAU*k/8)*r,h/2,cos(TAU*k/8)*r,.165,h,.152,8);
    for(const at of [0,h])cyl(tier,white,0,at,0,r+.45,.49,r+.54,8);
    y+=h+.3;
  }
  cyl(spire,'#d7d6d2',0,y+6.6,0,1.6,13.4,.1,8);
  ball(spire,'#d59828',0,y+13.4,0,.38);
  cyl(spire,iron,0,y+14.3,0,.06,1.7);
  box(spire,'#dba445',.41,y+14.8,0,1.41,.35,.109);
}
