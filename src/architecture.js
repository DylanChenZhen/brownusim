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
function paneledDoor(g,x,y,z,w,h,trim='#295049',glazed=false){
  const f=group(g,x,y,z);
  box(f,trim,0,h/2,.06,w,h,.18);
  for(let side of [-1,1]){
    const mid=side*w/4;
    if(glazed)box(f,glassMat,mid,h*.57,.165,w*.41,h*.74,.05);
    else for(let j=0;j<3;j++)box(f,'#643d30',mid,(j+.5)*h/3,.16,w*.39,h*.27,.09);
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
  const stucco='#d5b794',trim='#f3dfbc',base='#b6a18e';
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
      rod(p,'#debf97',[dx*.847,0,dz*.847],[dx*.693,8.95,dz*.693],.064,.049,5).castShadow=false;
    }
    cyl(p,trim,0,9.07,0,.76,.37,.95,24);
    box(p,trim,0,9.41,0,1.96,.33,1.96);
    blockMesh(p);
  }
  for(const s of [-1,1]){
    box(front,trim,s*1.66,4.84,.13,.36,7.99,.24);
    box(front,base,s*.681,6.49,.046,1.2,3.19,.11);
    box(front,trim,s*.681,6.49,.081,.98,2.96,.12);
  }
  box(front,trim,0,4.74,.16,3.62,.21,.28);
  box(front,trim,0,8.89,.22,4.11,.46,.61);
  paneledDoor(front,0,h,.03,2.82,3.75,'#402b25');
  const back=group(g,0,0,0,PI);entry(back,11.87,1,6);
  for(const x of [-4.18,0,4.18]){
    if(x)sash(back,x,3.5,11.88,1.6,2.7,2,trim);
    sash(back,x,8.23,11.88,1.6,3.1,2,trim);
  }
  box(g,trim,0,10.97,2.06,13.59,1.06,28.08);
  box(g,'#bc9978',0,11.21,2.06,13.7,.12,28.25);
  for(let j=-3;j<=3;j++)box(front,trim,j*1.88,11.13,4.39,.51,.61,.2);
  pediment(g,0,11.75,2.06,14.12,2.64,28.69,trim,stucco);
  box(front,slateRoof(),0,11.63,2.1,13.9,.09,4.24);
}
function johnCarterBrown(){
  const g=building(44,72,20.6,23.4,12.9,-PI/2);
  const limestone='#e6d4b5',molding='#ffefcf',granite='#afa699',tile=pick(['#9d3e28','#a6402e','#ac4a34']);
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
  const f=group(g,0,0,11.73),h=landing(f,9.86,3.12,6);
  for(const s of [-1,1]){
    box(f,limestone,s*7,4.94,.95,5.9,8.6,2.33);
    blockMesh(box(f,granite,s*7,.57,1,6,1.13,2.51),9.42);
    for(let i=0;i<8;i++)box(f,'#cab896',s*7,1.57+i*.9,2.118,5.92,.032,.02);
    for(const y of [1.3,7.61])box(f,molding,s*7,y,2.08,6.19,.23,.42);
    sash(f,s*7.42,4.5,2.12,1.44,3.47,1,granite);
    const p=group(f,s*2.27,h,1.59);
    column(p,0,0,6.86,.59,molding);
    for(let j of [-1,1]){
      cyl(p,limestone,j*.55,6.44,.17,.246,1.39,.246,14).rotation.x=PI/2;
      ring(p,molding,j*.55,6.44,.881,.168,.037,14);
    }
    blockMesh(p);
    // A pair of bronze lamps stand clear of the main flight.
    const lamp=group(f,s*5.27,0,3.16);
    blockMesh(box(lamp,granite,0,.59,0,.89,1.19,.91));
    cyl(lamp,'#49534b',0,1.91,0,.14,1.49,.096);
    cyl(lamp,'#49534b',0,2.66,0,.19,.29,.36);
    ball(lamp,lampGlow,0,3.02,0,.39,.5,.39);
    cyl(lamp,'#49534b',0,3.51,0,.45,.16,.09);
  }
  box(f,'#7b644e',0,4.18,.07,6.8,6.63,.19);
  box(f,glassMat,0,4.2,.18,6.64,6.46,.12);
  for(let j=-2;j<=2;j++)box(f,granite,j*1.54,4.2,.27,.082,6.5,.1);
  for(const y of [3.92,5.67])box(f,granite,0,y,.28,6.63,.081,.07);
  paneledDoor(f,0,h,.31,3.05,3.01,'#594234',true);
  box(f,limestone,0,8.47,1.42,20.67,1.6,2.84);
  plane(f,label('JOHN  CARTER  BROWN  LIBRARY','#644b37','',71,1408),0,8.48,2.865,16.8,1.29);
  for(let i=-20;i<=20;i++)box(f,molding,i*.495,9.37,2.81,.223,.28,.39);
  pediment(f,0,9.73,1.22,21.75,3.59,3.68,molding,'#ccb596');
  for(const s of [-1,1])for(let i=0;i<7;i++)
    ball(f,limestone,s*(1.65+i*.545),10.69-.05*i,3.065,.18,.67-i*.055,.16).rotation.z=-s*.71;
  shieldRelief(f,0,11.1,3.145,2.24);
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
function salomonCenter(){
  const g=building(42,-44,23.6,17,13.2,-PI/2),trim='#d9bd98',dark='#724237';
  // The auditorium sits behind the smaller nineteenth-century entrance block.
  const auditorium=building(58,-44,27.4,31.6,13,-PI/2);
  facade(auditorium,27.4,11.63,31.6,redTex);
  box(auditorium,'#b59882',0,.61,0,27.6,1.22,31.8);
  box(auditorium,trim,0,4.87,0,27.6,.2,31.8);
  box(auditorium,trim,0,11.67,0,27.9,.36,32.1);
  hip(auditorium,28.1,32.3,11.8,3,.3,slateRoof());
  for(const side of [-1,1]){
    const face=group(auditorium,0,0,0,side*PI/2);
    for(let j=-3;j<=3;j++){
      sash(face,j*4.2,7.6,13.72,1.6,3.6,1,trim);arch(face,trim,j*4.2,9.4,13.74,.9,.26,.26);
      if(j%2)sash(face,j*4.2,2.9,13.72,1.5,2,1,trim);
      if(j<3)box(face,'#8c342b',(j+.5)*4.2,5.8,13.78,.7,11.5,.4);
    }
  }
  const front=group(g,0,0,3.66);
  facade(front,21.62,10.12,9.69);
  box(front,'#b59882',0,.61,0,21.85,1.22,9.85);
  hip(front,23.1,11.22,10.37,3.19,.52,slateRoof());
  const rear=group(auditorium,0,0,0,PI);entry(rear,15.83,1,4);
  for(const side of [-1,1]){
    const face=group(front,0,0,0,side*PI/2);
    for(let j=-1;j<=1;j++)for(const y of [2.83,7.14])sash(face,j*3.04,y,10.83,1.43,y<4?2.05:2.8,1,trim);
    for(let k=1;k<=3;k++)for(const y of [3.04,7.34])sash(rear,side*k*3.7,y,15.82,1.48,2.61,0,trim);
  }
  const f=group(g,0,0,8.53);
  for(let j=-2;j<=2;j++){
    const x=j*4.21;
    if(j){
      sash(f,x,2.62,0,1.9,1.7,0,trim);
      box(f,trim,x,2.62,.17,.07,1.7,.05);box(f,trim,x,2.5,.17,1.9,.07,.05);box(f,trim,x,1.68,.18,2.5,.2,.4);
      fanlight(f,x,3.46,.05,.95,trim,4);arch(f,trim,x,3.46,.02,.95,.26,.24);
    }
    box(f,trim,x,6.62,.071,2.54,2.63,.21);
    box(f,glassMat,x,6.69,.185,2.13,2.53,.03);
    box(f,trim,x,5.36,.18,2.96,.25,.48);
    for(const d of [-.37,.37])box(f,trim,x+d,6.67,.22,.068,2.55,.06);
    box(f,trim,x,6.92,.21,2.19,.071,.057);
    fanlight(f,x,7.94,.11,1.08,trim);
    arch(f,trim,x,7.94,.02,1.08,.29,.35);
    // Alternating voussoirs make the round-headed openings legible at a distance.
    for(let k=0;k<9;k++){
      const a=(k+.5)*PI/9;
      box(f,k===4?white:dark,x+1.23*cos(a),7.94+1.23*sin(a),.38,.22,.3,.039).rotation.z=a-PI/2;
    }
  }
  for(let j=-11;j<=11;j++)box(f,dark,j*.95,9.8,.26,.26,.56,.69);
  box(front,dark,0,10.09,0,22.64,.25,10.73);
  box(front,dark,0,10.3,0,23,.18,11.19);
  const h=landing(f,5.64,.95,5);
  // Round-headed doors in a stone frame under a flat hood.
  paneledDoor(f,0,h,.06,2.1,2.16,'#50342b');fanlight(f,0,h+2.2,.06,1,trim,4);arch(f,trim,0,h+2.2,.02,1,.3,.3);
  box(f,trim,0,4.38,.22,4.1,.34,.5);box(f,trim,0,4.63,.36,4.5,.18,.84);
  for(const side of [-1,1]){
    box(f,trim,side*1.6,h+1.63,.2,.56,3.26,.46);box(f,trim,side*1.6,h+.14,.24,.66,.28,.56);
    rod(f,dark,[side*2.56,1.51,.24],[side*2.56,.92,2.49],.044);
    for(let k=0;k<3;k++)cyl(f,dark,side*2.56,1.01-.18*k,.43+k,.043,1.08);
  }
}
function slaterHall(){
  const g=building(-42,42,23.2,17,17.32,-PI/2),terracotta='#c27450',tan='#d9ad82',burgundy='#702f28';
  facade(g,23.2,11.93,17,redTex);
  box(g,'#a88770',0,.62,0,23.39,1.24,17.17);
  for(const [y,h,c] of [[1.26,.2,tan],[4.47,.19,terracotta],[7.96,.28,tan],[11.45,.19,terracotta],[11.89,.4,burgundy]])
    box(g,c,0,y,0,23.6,h,17.38);
  const slate=slateRoof();
  hip(g,24.48,18.1,12.03,5.8,.58,slate);
  for(const s of [-1,1]){
    const side=group(g,0,0,0,s*PI/2);
    for(let j=-2;j<=2;j++)for(let k=0;k<3;k++)sash(side,j*3.25,2.96+k*3.46,11.63,1.25,2.1,1,tan);
    box(g,burgundy,s*9.12,14.31,0,1.21,6.89,1.91);
    box(g,terracotta,s*9.12,17.87,0,1.53,.42,2.13);
  }
  for(const front of [true,false]){
    const f=group(g,0,0,0,front?0:PI);
    for(const side of [-1,1]){
      // A pair of high brick gables over the grouped attic windows.
      const bay=group(f,side*7.13,0,8.23);
      facade(bay,6.77,12.46,1.81,brickTex);
      blockMesh(box(bay,'#ab8568',0,.62,0,6.97,1.25,2.05),12.49);
      for(const y of [4.39,7.97,11.43,12.38])box(bay,tan,0,y,.31,7.09,.15,1.73);
      pediment(bay,0,12.57,-1.07,7.67,4.46,4.18,burgundy,'#a04432');
      for(const x of [-.69,.69])sash(bay,x,13.84,1.03,.79,1.57,1,tan);
      for(const x of [-1.71,0,1.71])for(const y of [2.88,6.19,9.75])sash(bay,x,y,.94,1.17,2.01,1,tan);
      for(let j=0;j<6;j++)box(bay,terracotta,(j-2.5)*.82,11.93,.975,.49,.49,.135).rotation.z=PI*.25;
      for(const x of [1.23,2.77])for(const y of [6.21,9.72])sash(f,side*x,y,8.54,1.09,2.03,1,tan);
      if(!front)continue;
      const porch=group(f,side*2.11,0,8.56),h=landing(porch,3.84,1.77,4);
      paneledDoor(porch,0,h,.02,2.14,2.61,'#4c2b23');
      fanlight(porch,0,3.15,0,1.12,tan);
      for(const s of [-1,1]){
        const post=group(porch,s*1.54,h,1.34);
        column(post,0,0,2.44,.268,tan);blockMesh(post);
        box(porch,terracotta,s*1.53,3.01,1.17,.82,.21,1.34);
      }
      for(let k=0;k<3;k++)arch(porch,[tan,burgundy,terracotta][k],0,3.04,.35,1.21+k*.22,.226,1.21+.13*k);
      box(porch,terracotta,0,4.9,.73,3.97,.24,1.79);
    }
    if(!front){
      entry(f,8.54,1.07,4);
      for(const s of [-1,1])sash(f,s*2.82,2.84,8.57,1.1,2,1,tan);
    }
    box(f,burgundy,0,12.17,8.32,8.5,.41,1.14);
    for(let j=-3;j<=3;j++)box(f,tan,j*.98,11.72,8.7,.32,.39,.16);
    const attic=group(f,0,12.01,7.44);
    box(attic,burgundy,0,.97,0,3.28,1.94,2.11);
    for(const s of [-1,1])sash(attic,s*.65,.97,1.07,.94,1.43,0,tan);
    hip(attic,3.8,2.68,1.9,1.16,.42,slate);
  }
}

function sharpeRefectory(){
  const g=building(57,134,47,22,15,-PI/2),green='#19493e',trim='#ffeecf';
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
    box(bay,green,0,4.02,0,4.25,8.11,.29);
    box(bay,glassMat,0,4.13,.155,3.99,7.85,.06);
    for(let j=-2;j<=2;j++)box(bay,green,j*.69,5.38,.19,.09,5.33,.08);
    for(let k=0;k<6;k++)box(bay,green,0,3.29+.91*k,.19,4.09,.076,.083);
    paneledDoor(bay,0,0,.21,3.04,3.21,green,true);
    box(bay,trim,0,3.34,.35,4.43,.3,.68);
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
  plane(f,label('SHARPE  REFECTORY','#69402f','',68,988),0,9.71,2.82,12.8,1.38);
  pediment(f,0,10.91,-.28,18,3.29,6.81,trim,'#f4deba');
  shieldRelief(f,0,12.19,3.17,1.93);
  for(let s of [-1,1])for(let j=0;j<7;j++){
    ball(f,'#d3a357',s*(1.49+.44*j),11.65+sin(j*.59)*.39,3.123,.149,.43-.019*j,.137).rotation.z=-s*.84;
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
  const quartz='#d5c9ae',aggregate='#bcae9a',steel='#3d4c50';
  box(g,glassMat,0,9,0,W-1.2,18,D-1.2);
  for(let s=0;s<4;s++){
    const side=group(g,0,0,0,s*PI/2);
    const n=s%2?10:13,w=s%2?D:W,d=s%2?W/2:D/2;
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5);
      for(const t of [-1,1]){
        if(!j&&t<0||j===n&&t>0)continue;
        const pier=box(side,quartz,x+t*.358,9,d-.25,.48,18,1.41);
        if(!s&&abs(x)<10)blockMesh(pier);
      }
      if(j>0)for(let k=1;k<=3;k++)box(side,aggregate,x-k*1.23,11.18,d-.38,.138,13.46,.49);
    }
    for(const y of [4.76,9.03,13.31,17.66]){
      box(side,aggregate,0,y,d-.25,w-.18,.99,1.08);
      box(side,quartz,0,y+.53,d-.22,w-.19,.17,1.12);
    }
  }
  box(g,quartz,0,18.24,0,W+.44,.41,D+.42);
  box(g,steel,0,18.76,0,W*.72,.73,D*.6);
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
  const cement='#c8bca7',formwork=form('formwork',()=>paintTexture(texture(384,512,(c,w,h)=>{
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
  for(let x of [-9.08,9.08])for(let z of [-9.08,9.08])box(g,cement,x,27.26,z,6.11,54.52,6.11);
  for(let i=0;i<4;i++){
    const f=group(g,0,0,0,i*PI/2);
    for(let j=-3;j<=3;j++)box(f,'#536062',j*1.54,26.72,10.94,.071,53.45,.09);
    for(let floor=0;floor<14;floor++){
      const y=4.16+floor*3.72;
      box(f,cement,0,y,11.25,12.46,1.76,1.09);
      box(f,'#8a8176',0,y-1,11.15,12.39,.24,1.11);
    }
    for(const s of [-1,1])patterned(f,formwork,s*9.08,27.26,12.16,6.11,54.52,6.11,false);
  }
  box(g,cement,0,53.54,0,23.18,1.93,23.19);
  box(g,'#746f69',0,54.62,0,19.16,.24,19.16);
  modernDoors(86,-58.49,0,'SCIENCES  LIBRARY');
}

// White marble, with tall round-headed windows over a plain ground floor and a balustrade along the roof.
function johnHay(){
  const w=39,d=31,g=building(-128,-32,w,d,17.4,PI/2),marble='#ece4d4',joint='#cdc3b0',edge='#f8f1e2';
  box(g,marble,0,7.2,0,w,14.4,d);
  for(const [y,h,e] of [[.55,1.1,.34],[4.62,.34,.4],[12.5,.34,.3],[13.9,.4,.9],[14.35,.5,1.3]])box(g,edge,0,y,0,w+e,h,d+e);
  for(let y=1.5;y<4.4;y+=.62)box(g,joint,0,y,0,w+.05,.05,d+.05);
  box(g,'#8f8a80',0,14.7,0,w-1,.3,d-1);hip(g,w-8,d-8,14.8,2.4,.5,'#6f7a76');
  for(let i=0;i<4;i++){
    const W=i%2?d:w,D=i%2?w/2:d/2,f=group(g,0,0,0,i*PI/2),n=i%2?2:3,gap=(W-4.4)/(2*n);
    for(let j=-n;j<=n;j++){
      const x=j*gap;
      if(j||i){
        sash(f,x,2.75,D+.02,1.7,1.9,1,joint);
        sash(f,x,7.6,D+.02,2.3,4.6,2,joint);
      }else{box(f,joint,0,7.6,D,3.1,4.6,.2);sash(f,0,7.6,D+.06,2.3,4.6,2,joint)}
      fanlight(f,x,9.92,D+.04,1.16,edge);arch(f,edge,x,9.92,D+.03,1.18,.3,.34);
      box(f,edge,x,11.4,D+.14,.44,.62,.36);box(f,edge,x,5.12,D+.16,2.9,.2,.4);
      if(j<n)for(const k of [-.34,.34]){box(f,edge,x+(.5+k*.45)*gap,8.6,D+.1,.5,7.6,.3);box(f,edge,x+(.5+k*.45)*gap,12.2,D+.14,.7,.34,.4)}
    }
    // Balustrade.
    box(f,edge,0,15.86,D+.3,W+.7,.2,.42);box(f,edge,0,14.75,D+.3,W+.7,.3,.42);
    for(let x=-W/2;x<=W/2+.1;x+=.62)box(f,edge,x,15.3,D+.3,.2,.9,.2).castShadow=false;
    for(let j=-n;j<n;j++)box(f,edge,(j+.5)*gap,15.35,D+.3,.8,1.2,.5);
  }
  const f=group(g,0,0,d/2),h=landing(f,8.2,1.5,6);
  paneledDoor(f,0,h,.08,2.5,3.1,'#4b3a2c');
  box(f,edge,0,h+3.62,.5,4.6,.44,1.1);pediment(f,0,h+3.84,.42,4.9,1.1,1.1,edge,marble);
  for(const s of [-1,1]){
    const p=group(f,s*1.85,h,.62);column(p,0,0,3.42,.27,edge);blockMesh(p);
    blockMesh(box(f,marble,s*4.4,.75,1.5,.7,1.5,3.1));box(f,edge,s*4.4,1.55,1.5,.9,.14,3.3);
    const l=group(f,s*4.4,1.6,2.4);cyl(l,'#49534b',0,.7,0,.12,1.4,.08);ball(l,lampGlow,0,1.66,0,.32,.4,.32);
  }
  plane(f,label('JOHN  HAY  LIBRARY','#5b4d3c','',66,1024),0,13.2,.17,9.6,.75);
  entry(group(g,0,0,0,PI),d/2+.02,1,4);
}
// Four storeys of plain brick with chimneys at both ends and two front doors on either side.
function hopeCollege(){
  const w=37.2,d=15,g=building(0,0,w,d,18,-PI/2),h=13.7;
  facade(g,w,h,d,brickTex);
  box(g,'#b09a84',0,.5,0,w+.2,1,d+.2);
  for(const [y,t,e] of [[h-.2,.36,.5],[h+.1,.26,.95]])box(g,white,0,y,0,w+e,t,d+e);
  hip(g,w+1,d+1,h+.2,3.6,.84,'#4a474d');
  for(const s of [-1,1])for(const z of [-3.4,3.4]){
    box(g,'#8a3628',s*(w/2-1.1),h+2.2,z,1.5,4.8,2.2);box(g,stone,s*(w/2-1.1),h+4.66,z,1.72,.2,2.42);
  }
  for(let i=0;i<4;i++){
    const f=group(g,0,0,0,i*PI/2),D=i%2?w/2:d/2;
    for(let k=0;k<4;k++)for(let j=i%2?-1:-5;j<=(i%2?1:5);j++){
      const x=j*(i%2?4.1:3.2);
      if(!(i%2)&&abs(j)===3&&!k)continue;
      sash(f,x,2.75+k*3.2,D+.02,1.25,k===3?1.6:2.1,i%2?1:2,white);box(f,stone,x,4+k*3.2-(k===3?.2:0),D+.08,1.7,.24,.18);
    }
    if(!(i%2))for(const s of [-1,1])entry(group(f,s*9.6),D+.02,.9,4);
  }
}
// Rhode Island Hall: a stuccoed temple front to the west and a wing towards the Main Green.
function rhodeIslandHall(){
  const w=21.4,d=13,tan='#d6bb93',trim='#f3e6cb',base='#a9977f',h=9.4;
  const g=building(0,0,w,d,13,-PI/2),wing=building(12.5,.45,12.6,12,12.6,PI/2);
  for(const [b,W,D] of [[g,w,d],[wing,12.6,12]]){
    box(b,tan,0,h/2,0,W,h,D);box(b,base,0,.5,0,W+.2,1,D+.2);
    for(const [y,t,e] of [[h-.9,.2,.24],[h-.1,.44,.7]])box(b,trim,0,y,0,W+e,t,D+e);
  }
  hip(g,w+1,d+1,h+.1,3.7,.999,'#55504f');gableRoof(wing,13.4,12.6,h+.1,3.6,'#55504f');
  for(const s of [-1,1])pediment(group(g,0,0,0,s*PI/2),0,h+.1,w/2+.06,d+1,3.7,.5,trim,tan);
  pediment(wing,0,h+.1,6.1,13.4,3.6,.5,trim,tan);
  const wall=(f,D,xs,skip)=>{for(const x of xs)for(const [y,t] of [[2.9,2.5],[6.7,2.8]])if(x!==skip||y>3)sash(f,x,y,D+.02,1.5,t,2,trim)};
  const pilasters=(f,D,xs)=>{for(const x of xs){box(f,trim,x,h/2+.2,D+.1,.8,h-.8,.3);box(f,trim,x,h-.72,D+.14,1.1,.34,.44)}};
  const front=group(g,0,0,d/2),back=group(g,0,0,-d/2,PI);
  wall(front,0,[-8.4,-4.9,0,4.9,8.4],0);pilasters(front,0,[-10.2,-6.7,6.7,10.2]);
  wall(back,0,[-8.4,8.4]);pilasters(back,0,[-10.2,10.2]);
  for(const s of [-1,1]){
    const side=group(g,0,0,0,s*PI/2);wall(side,w/2,[-3.6,0,3.6]);pilasters(side,w/2,[-6,-1.8,1.8,6]);
    const flank=group(wing,0,0,0,s*PI/2);wall(flank,6.3,[-3.2,.4,4]);pilasters(flank,6.3,[-1.4,2.2,5.6]);
  }
  wall(wing,6,[-4,0,4],0);pilasters(wing,6,[-5.9,-2,2,5.9]);
  const porch=landing(front,8.4,3.1,5);
  for(const x of [-3.5,-1.25,1.25,3.5]){const c=group(front,x,porch,2.6);column(c,0,0,5.2,.42,trim);blockMesh(c)}
  box(front,trim,0,porch+5.5,1.6,8.7,.66,3.2);pediment(front,0,porch+5.82,1.55,9.2,1.7,3.3,trim,tan);
  paneledDoor(front,0,porch,.05,2.2,3.2,'#3b4a40');
  entry(wing,6.02,1,4);
}
// The ribbed metal box floats above a glass ground floor.
function lindemannCenter(){
  modern(0,0,60,30,22,0,'metal');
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
  entry(spire,3.09,1.07,5);
  sash(spire,0,8.44,3.04,2.12,4.57);arch(spire,stone,0,10.8,3.05,1.12,.28,.28);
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
