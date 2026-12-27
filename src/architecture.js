// Distinctive buildings on the Greens and in the surrounding neighborhood.
// Models face local +z. Steps, projecting walls and piers share the world
// collision model, so a long portico is a walking space as well as a roof.
function landing(g,w,depth,steps=4,run=.38){
  markDoor(g,w,depth+(steps-1)*run,.15*steps);
  const h=.15*steps;
  blockMesh(box(g,'#c9baa9',0,h/2,depth/2,w,h,depth)).step=true;
  for(let i=1;i<steps;i++)blockMesh(box(g,i%2?'#d5c4ad':'#c9baa9',0,h-.15*i-.075,depth+(i-.5)*run,w,.15,run+.002)).step=true;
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
  const stucco='#dccbb4',trim='#e8dcc6',base='#b7b0a4';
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
  // The wall behind the columns lies in their shade.
  box(front,'#cba98a',0,h+4.7,.03,12.4,9.4,.06);
  // Tall dark green doors in a plain frame.
  box(front,trim,0,h+2.75,.08,3.7,5.5,.2);box(front,trim,0,h+5.6,.16,4.1,.3,.4);
  for(const s of [-1,1]){box(front,'#2f4238',s*.76,h+2.6,.2,1.46,5.1,.12);for(let k=0;k<6;k++)for(const u of [-.34,.34])box(front,'#22332b',s*.76+u,h+.5+k*.84,.27,.5,.62,.04)}
  ball(front,'#d9b260',.16,h+1.2,.32,.07);
  // Towards the Main Green two giant piers stand before a sunk middle with a tall dark door and the banner of the museum.
  const back=group(g,0,0,11.85-23.7,PI),dark='#5b4539';
  for(const s of [-1,1]){
    box(back,stucco,s*4.6,5.7,.12,4,11.4,.24);box(back,base,s*4.05,.69,.18,5.2,1.38,.44);
    for(const [x,w] of [[2.06,1.16],[6.1,1]]){box(back,trim,s*x,5.75,.26,w,8.74,.52);box(back,dark,s*x,9.98,.3,w+.12,.2,.62);box(back,trim,s*x,10.12,.3,w+.24,.14,.72)}
    sash(back,s*4.1,3.5,.25,1.6,2.7,2,trim);sash(back,s*4.1,7.7,.25,1.6,3,2,trim);
  }
  stoop(back,2.7,1.08,6,.34,'#aaa397');box(back,'#4a4138',0,3.25,.03,2.5,4.4,.06);
  for(const s of [-1,1]){box(back,'#26332f',s*.56,3,.09,1.08,3.8,.08);for(const [y,h] of [[1.75,1],[3.1,1.2],[4.3,.7]])box(back,'#1a2522',s*.56,y,.15,.8,h,.04)}
  ball(back,'#d9b260',.12,2.1,.2,.055);
  plane(back,form('haffenrefferBanner',()=>art(160,384,(c,W,H)=>{
    c.fillStyle='#38363a';c.fillRect(0,0,W,H);c.fillStyle='#d8cfbd';for(let i=0;i<8;i++){c.beginPath();c.ellipse(96+(i%2)*36,64+(i>>1)*62,11+i%3*2,19-i%3*4,i,0,TAU);c.fill()}
    c.font='italic 44px Georgia,serif';c.textAlign='center';c.save();c.translate(50,150);c.rotate(-PI/2);c.fillText('Haffenreffer',0,0,268);c.restore();c.font='17px Georgia,serif';c.fillText('Museum of',W/2,330);c.fillText('ANTHROPOLOGY',W/2,354,W-16);
  })),0,7.7,.09,1.75,4.2);
  box(back,trim,0,10.6,.26,13.5,1.1,.6);box(back,stucco,0,11.45,.24,13.4,.9,.6);
  box(g,trim,0,10.6,2.06,13.5,1.1,28);box(g,stucco,0,11.45,2.06,13.4,.9,27.9);box(g,'#a5836a',0,11.1,2.06,13.7,.12,28.2);
  // Three grooved blocks to a group, over a row of drops.
  for(let j=-3;j<=3;j++){for(const k of [-.24,0,.24])box(front,trim,j*2.1+k,11.5,4.36,.16,.78,.14);box(front,trim,j*2.1,11,4.36,.74,.09,.16)}
  pediment(g,0,12.05,1.755,14.3,2.9,29.51,trim,stucco);
  // Its roof is of pale green copper.
  for(const s of [-1,1]){const p=box(g,'#a9bfae',s*3.62,13.68,1.755,7.55,.08,29.4);p.rotation.z=-s*Math.atan(2.9/7.15)}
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
  const g=building(42,-44,16.4,11.9,13.2,-PI/2),tan='#cbb08c',black='#2f2d30',brick='#a05140',copper='#93b3aa';
  const look={base:1.2,c:brick,t:tan,wt:'#d6bd98',baseColor:'#a99a88',baseWall:'ashlar',ct:black,cor:'mod',corDeep:.95,rc:'#4c4c52',limit:1},part=(x,z,w,d,h,o)=>dress(building(x-8.75,z-12.3,w,d,h,-PI/2),{...look,...o});
  // The auditorium of 1989 behind it: a low metal roof with a flat top, an aisle on the south and a flat link to the old block.
  part(73.4,-32.8,19.2,24.4,13,{H:[4,6.4],win:['one','arch'],pane:{one:{w:1.4,h:2,sill:.9},arch:{w:1.6,h:4.4,sill:.7}},bay:4.2,belt:[1],beltColor:'#8a4636',roof:'deck',rise:1.5,deep:6.4,rw:'seam',rc:'#74807f',top:'#4c4d52',cor:'plain',corDeep:.5});
  part(73.4,-20.9,4.6,24.4,6,{H:[4.6],win:['one'],pane:{one:{w:1.4,h:2,sill:.9}},bay:4.2,roof:'flat',par:.4,cor:'none',cope:black});
  part(58.95,-32.6,18.6,4.5,9.6,{H:[4,4.2],win:'none',roof:'flat',par:.3,cor:'none',cope:black});
  // A stair tower of brick on either side of the link, with a copper cap and tall windows over its door.
  for(const s of [-1,1])part(58.9,s<0?-44.2:-20.6,4.8,4.8,9.6,{base:.95,H:[4.4,4.1],win:['none','many'],pane:{many:{w:1.15,h:3.1,sill:.5}},side:()=>({count:2}),belt:[1],beltColor:'#8a4636',roof:'none',cor:'plain',corDeep:.5,wt:'#3a3430',extra:h=>{
    const crown=mansard(h.set,h.q,h.top+.05,1.15,copper,wallKinds.seam,1.65,'#3a3a3e');prism(h.trimSet,widen(crown,.1)||crown,h.top+1,h.top+1.65,'#4a4542');
    const k=northKit(h),[x,z]=h.front(0,0),f=northFace(x,z,-1,0);k.door(f,0,h.floor,{v:.02,leaf:'#2f2b2a',color:'#4a3b35',tall:2.3});k.flight(f,-1,1,.02,h.floor,{c:'#b9b0a2'});
  }});
  g.userData.dressed=true;dressed.push({g,wall:g.userData.hall,look:{...look,H:[4.4,5],win:['arch','arch'],pane:{arch:{w:1.55,h:3.3,sill:.75}},bay:3.28,roof:'none',belt:[],cor:'bracket',gap:.95,side:({front})=>front?{count:5}:{count:3},extra:h=>bandedRoof(h,2.5,3.5,'#686b72','#7d656c')},
    q:[[8.2,5.95],[-8.2,5.95],[-8.2,-5.95],[8.2,-5.95]]});
  const f=group(g,0,0,5.95);
  // Stone heads of alternate length over every arch.
  for(let j=-2;j<=2;j++)for(const y of [1.2,5.6]){
    if(!j&&y<2)continue;const x=j*3.28,top=y+.75+3.3-.775;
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
    roof:'deck',rise:3.1,deep:4.6,top:'#dcdcd7',rc:'#767b7a',gwin:0,chim:[[-.485,.17,2.2],[-.485,-.17,2.2],[.485,.17,2.2],[.485,-.17,2.2],[-.14,.06,1.4],[.14,.06,1.4]],chimW:1.5,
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
// Sharpe Refectory, 1951: a tall square hall of brick under a hipped roof that runs round a sunken court, with a cupola on each
// ridge and half-round windows over the flat roofs of the wings about it. Two porches with copper roofs face south, two the quad.
const rattyPlan=[159,109.8,174.4,109.8,174.4,107.4,201.9,107.4,201.9,109.4,216,109.4,216,122,218,122,218,150,216,150,216,163.8,207.6,163.8,207.6,163.4,198.6,163.4,198.6,166.4,178.4,166.4,178.4,163.4,169.4,163.4,169.4,166.5,
  159,166.5,159,155.5,161.4,155.5,161.4,146.7,159,146.7,159,126.2,161.4,126.2,161.4,117.4,159,117.4];
function sharpeRefectory(){
  dress(building(188.5,137,59,59.1,7.4),{f:2,H:[2.85,5.1],base:-.75,plan:rattyPlan,c:'#94503f',t:'#e8e1d0',win:['one','many'],pane:{one:{w:1.25,h:1.35,sill:.95},many:{w:1.4,h:2.7,sill:1.05}},bay:2.85,
    side:({a,b,nx,nz})=>[a,b].some(([x,z])=>abs(x-161.4)<.05||abs(z-163.4)<.05)||hypot(b[0]-a[0],b[1]-a[1])<2.6?{win:'none'}:nx<-.9?{win:['none',hypot(b[0]-a[0],b[1]-a[1])>15?'none':'many']}:nz>.9&&abs(a[1]-166.4)<.05?{win:['one','none']}:nz>.9||nz<-.9?null:{bay:3.5},
    roof:'flat',par:.45,cor:'none',baseBand:0,belt:[1],beltColor:'#cfc5b1',cope:'#e4ddcb',rc:'#47474b',extra:refectory},[[-1,-1],[1,-1],[1,1],[-1,1]]);
}
// What stands on its roofs, as the state's aerials of December 2024, April 2025 and March 2026 show it: a low penthouse in the sunken
// court with coolers, a white box and a stack on it and white pipes round it, two copper hoods in the slopes over the court, two
// banks of eight fans on the north wing, and fans and small units on the wings to the east.
function rattyPlant(hall,{box,rim,crest}){
  const {set,trimSet,top}=hall,y=top+.45,dark='#4b4a4c',grey='#a9aba8',white='#e6e4dc',unit='#c9c5b8',deck=y+1.3,at=(x,z,w,d,h,c,Y=y)=>prism(trimSet,box(x-w/2,z-d/2,x+w/2,z+d/2),Y,Y+h,c);
  const fan=(x,z,r=.45,h=.9,Y=y)=>lathe(trimSet,x,z,[[r*.7,Y],[r*.7,Y+h*.55],[r,Y+h*.6],[r*.9,Y+h*.85],[0,Y+h]],8,[grey]),pipe=(x,z,X,Z,Y,w=.13)=>prism(trimSet,box(min(x,X)-w,min(z,Z)-w,max(x,X)+w,max(z,Z)+w),Y,Y+w*2,white);
  prism(trimSet,box(181.1,128.4,195.6,139.8),y,deck,'#bfbcb2',false);capRoof(set,box(181.1,128.4,195.6,139.8),deck,dark);
  at(187.7,134.3,5.4,5,1,'#8d8c88',deck);at(192.1,134.1,2.8,5.2,1.9,'#80685a',deck);at(182.6,135.2,2.5,3.2,2,white,deck);at(185.1,133.1,.8,1.3,1.8,unit,deck);at(179.95+.5,134.7,1.3,3.6,1.6,'#77777a');fan(180.4,133.4,.5,1.7,y+1.5);
  for(const [x,w] of [[186.8,1.9],[189.4,1.4]]){at(x,134.9,w,2.7,1.2,grey,deck+1);prism(trimSet,box(x-w/2+.15,133.7,x+w/2-.15,136.1),deck+2.2,deck+2.24,'#5d6c69')}
  pipe(196,128.2,196,140.6,deck);pipe(196.3,128.2,196.3,140.6,deck);pipe(187.6,140.4,196.3,140.4,deck);pipe(180.3,141.4,190.6,141.4,y+.5);pipe(180.3,137.4,180.3,141.8,y+.5);pipe(180.6,138.4,180.6,141.2,y+.9);pipe(187.4,140.2,187.4,142,y+.7);at(190.2,141.6,1.9,1.3,1.1,'#777b7a');at(191.9,141.6,1.1,1.1,.9,unit);
  for(const [z,n] of [[126.2,1],[143.4,-1]])dormer(set,trimSet,184.5,z,0,n,rim-.2,{w:2.2,h:1.2,back:5.4,kind:'gable',wall:'#8d8c88',roof:'#a3c0b0',win:null,trim:'#a3c0b0'});
  // The banks of fans stand on legs; their pipes go back over the parapet of the hall.
  for(const x of [187.8,194.3]){
    prism(trimSet,box(x-2.4,109.1,x+2.4,112),y+.5,y+2.2,unit);for(const s of [-1,1])at(x+s*2,110.5,.25,2.6,.5,'#77777a');
    for(let i=0;i<8;i++){const u=x-1.75+(i%4)*1.17,v=i<4?109.85:111.25,q=ringOf(u,v,.5,8);skyTint.set('#33363a');roofFace(trimSet,q.map(([X,Z])=>[X,y+2.22,Z]),skyTint)}
    pipe(x+2.7,109,x+2.7,113,y+1);pipe(x-1.6,108.8,x+2.7,108.8,y+1);
  }
  pipe(198.6,111,205.2,111,y+.4,.09);pipe(198.6,111.5,205.2,111.5,y+.4,.09);for(const x of [202.6,204.2,205.8])at(x,111.9,.95,.8,.8,white);
  at(193.4,107.95,1.2,.9,.8,unit);at(208.2,111.9,1.6,1.1,1,unit);at(210.6,119.2,1.2,1.7,1.3,unit);at(210.7,150.8,1.2,1.6,1.3,unit);at(162.6,127.6,2.6,2.2,.35,unit);
  for(const [x,z,r] of [[199.6,109.7],[199.6,112.7],[209.3,114.7],[210.7,113.4],[211,155.5,.55],[213.6,155.5,.55],[211.6,153.8,.25],[214.6,157,.25],[211.6,157.3,.25],[212.6,127.4,.3],[212.4,140.4,.4],[183,161,.3],[193.3,161,.3],[163.4,130.6,.35]])fan(x,z,r);
}
// The yard for deliveries on Thayer Street, in the same aerials: concrete from the wall to the sidewalk, a platform to unload at,
// a blue compactor and a dark skip behind a row of yews, pallets, and a walk to the northeast wing.
function rattyDock(hall,box){
  const {trimSet}=hall,g=(x,z)=>elevation(x,z),put=(q,h,c)=>{const y=min(...q.map(p=>g(...p)))-.1;prism(trimSet,q,y,y+h+.1,c);solidPart(q,y,h+.1)};
  put(box(217.95,134,219.9,137),1.05,'#b9b6ac');const y=g(219,135.5);prism(trimSet,box(219.9,134.15,220.02,136.85),y+.45,y+.8,'#2c2d2f');
  const blue=oblong(axes(220.6,124.1,.98,.2),-1.2,1.2,-3.3,3.3),skip=oblong(axes(223.4,122.9,.98,.2),-1.15,1.15,-2.4,2.4);put(blue,2.3,'#2f5fae');put(skip,1.5,'#33373a');
  eachEdge(blue,(a,b)=>{const f=edgeFrame(a,b);for(let i=1;i<f.l;i++)wallPanel(trimSet,f.at(i-.05),f.at(i+.05),y+.25,y+2.05,'#274f92',.05)});
  for(const [x,z,n] of [[218.8,130.5,5],[218.8,131.7,3],[219.9,131.1,2]])put(box(x-.5,z-.55,x+.5,z+.55),n*.15,'#b89a6a');
}
function refectory(hall){
  const {set,trimSet,levels,top,reach,color,wall}=hall,F=levels[1],white='#e8e1d0',copper='#a3c0b0',brick=1,box=(l,n,r,s)=>[[l,n],[r,n],[r,s],[l,s]];
  // The hall, its lunettes and the four slopes to either side of the ridge.
  const outer=box(167.6,113.5,208.6,155),ridge=box(173.9,119.8,202.3,148.7),inner=box(179.7,126.4,196.4,143.2),eave=top+3,crest=eave+3.2,rim=eave+.5;
  eachEdge(outer,(a,b)=>{
    hallWall(set,a,b,top,eave,color,brick,null);const f=edgeFrame(a,b);
    for(let k=0;k<11;k++){
      const u=f.l/2+(k-5)*3.2,y=top+1.05;archPanel(trimSet,f.at,u,.05,1.4,y-.1,y+1.4,white);archPanel(trimSet,f.at,u,.08,1.22,y,y+1.27,'#31475a');
      for(const t of [-.62,0,.62])wallPanel(trimSet,f.at(u+t-.03),f.at(u+t+.03),y,y+(t?1.02:1.22),white,.1);wallPanel(trimSet,f.at(u-1.12),f.at(u+1.12),y+.5,y+.55,white,.1);
    }
  });
  moulding(trimSet,outer,eave-.35,eave+.02,.4,white);moulding(trimSet,outer,top+.62,top+.8,.08,white);
  const wide=widen(outer,.5)||outer;
  for(let i=0;i<4;i++){const j=(i+1)%4,P=([x,z],y)=>[x,y,z];slopeFace(set,[P(wide[i],eave-.02),P(wide[j],eave-.02),P(ridge[j],crest),P(ridge[i],crest)],'#9a958b');slopeFace(set,[P(inner[j],rim),P(inner[i],rim),P(ridge[i],crest),P(ridge[j],crest)],'#9a958b')}
  eachEdge([...inner].reverse(),(a,b)=>hallWall(set,a,b,top+.4,rim+.35,'#d9d6cc',0,null));moulding(trimSet,inner,rim,rim+.4,.3,'#d9d6cc');capRoof(set,inner,top+.5,'#4b4a4c');
  rattyPlant(hall,{box,rim,crest});rattyDock(hall,box);
  skyWall(outer,wall.base,eave+.9);skyWall(ridge,wall.base,crest);
  for(const [x,z] of [[188.1,119.8],[188.1,148.7],[173.9,134.2],[202.3,134.2]]){
    const sq=k=>box(x-k,z-k,x+k,z+k);prism(trimSet,sq(1.15),crest-.9,crest+.9,white);moulding(trimSet,sq(1.15),crest+.85,crest+1.05,.12,white);prism(trimSet,sq(.88),crest+1,crest+2.9,white);
    eachEdge(sq(.88),(a,b)=>{const f=edgeFrame(a,b);for(let i=0;i<6;i++)wallPanel(trimSet,f.at(.36),f.at(1.4),crest+1.2+i*.25,crest+1.34+i*.25,'#76736b',.03)});
    moulding(trimSet,sq(.88),crest+2.85,crest+3.1,.16,white);lathe(trimSet,x,z,[[.92,crest+3.1],[.8,crest+3.5],[.42,crest+3.85],[.1,crest+4],[.05,crest+5]],8,[copper]);
  }
  // The big windows of the west and south walls, blinds drawn, each in a cream frame with a panel under it and a cornice over it.
  for(const [a,b] of [[[159,146.7],[159,126.2]],[[198.6,166.4],[178.4,166.4]]]){
    const f=edgeFrame(a,b);
    for(let k=0;k<6;k++){
      const u=(k+.5)*f.l/6,panel=(w,y,Y,v,c)=>wallPanel(trimSet,f.at(u-w,0),f.at(u+w,0),F+y,F+Y,c,v);
      panel(.92,.16,4.05,.05,white);prism(trimSet,oblong(f.at,u-1.12,u+1.12,0,.2).reverse(),F+4.05,F+4.27,white);
      southPane(hall,[a,b],u-.64,u+.64,F+1.02,F+3.95,'one',white,{v:.08,c:white,mat:0,w:1.28,h:2.93});panel(.72,.3,.95,.07,'#d3cbb7');
    }
  }
  // The porches: three pairs of green doors with tall windows over them, set deep between four flat pilasters, under a gable
  // that runs back to the hall. Those on the quad are level with its paving; broad granite steps lead up to the southern two.
  for(const [at,deep,up] of [[(u,v)=>[173.9+u,166.9+v],12,1],[(u,v)=>[203.1+u,166.9+v],12,1],[(u,v)=>[157.7-v,121.8+u],10,0],[(u,v)=>[157.7-v,151.1+u],10,0]]){
    const half=4.6,q=oblong(at,-half,half,-3.6,0),ground=max(...[-4,0,4].map(u=>elevation(...at(u,up?3.4:.4)))),floor=up?F:ground+.05,foot=min(...q.map(p=>elevation(...p)),ground)-.6,cap=top-.3,tall=cap-floor,Y=k=>floor+tall*k;
    const face=(u,U,y,Y,c,v,set=trimSet)=>{skyTint.set(c);roofFace(set,[[u,y],[U,y],[U,Y],[u,Y]].map(([a,h])=>{const [x,z]=at(a,v);return [x,h,z]}),skyTint)},post=(u,k,y,Y,v,V,c=white)=>prism(trimSet,oblong(at,u-k,u+k,v,V),y,Y,c),fine=trimSet.fine??trimSet;
    eachEdge(q,(a,b)=>hallWall(set,a,b,foot,floor-.2,color,brick,null));tread(trimSet,oblong(at,-half-.06,half+.06,-1.4,.3),floor-.22,floor,'#c1b9aa');
    for(const s of [-1,1]){const e=[at(s*half,-3.6),at(s*half,-.12)];hallWall(set,...(s<0?e:e.reverse()),floor-.3,top,color,brick,null)}
    // The pilasters, on piers with a strip of brick to either side, and the panelled reveals behind them.
    for(const u of [-4.15,-1.39,1.39,4.15]){
      const o=abs(u)>4?u/abs(u):0,r=o>0?half-.02:u+.5,L=o<0?-half+.02:u-.5;
      prism(trimSet,oblong(at,L,r,-1.4,-.14),floor,cap,white,false);hallWall(set,at(r,-.12),at(L,-.12),floor,cap,color,brick,null);solidPart(oblong(at,L,r,-1.4,.1),floor,tall);
      post(u,.36,floor,cap,-.2,.1);post(u,.43,floor,floor+.22,-.12,.17);post(u,.42,cap-.3,cap-.2,-.12,.16);post(u,.47,cap-.12,cap,-.12,.21);
      if(!o)for(const s of [-1,1])for(const [y,h] of [[.05,.36],[.45,.68],[.7,.88]]){const e=[at(u+s*.505,-.35),at(u+s*.505,-1.1)];wallPanel(fine,...(s<0?e:e.reverse()),Y(y),Y(h),'#d6cfbb',.01)}
    }
    // Brick over the openings, then the doors, the windows and a lamp in each.
    for(const u of [-2.77,0,2.77]){
      hallWall(set,at(u+.9,-.12),at(u-.9,-.12),Y(.91),cap,color,brick,null);flipped(trimSet,oblong(at,u-.9,u+.9,-1.4,-.12),Y(.91),white);
      face(u-.9,u+.9,floor,Y(.92),white,-1.36);hallWall(set,at(u+.8,-1.33),at(u-.8,-1.33),Y(.49),Y(.895),white,0,{kind:'factory',trim:white,bay:1.6,count:1,w:1.6,h:tall*.405,sill:0,floor:tall*.405,tone:0});
      post(u,.9,Y(.41),Y(.44),-1.36,-1.2);post(u,.9,Y(.45),Y(.475),-1.36,-1.14);
      face(u-.8,u+.8,floor,Y(.4),'#1f3a3e',-1.3);face(u-.02,u+.02,floor,Y(.4),'#132629',-1.28);
      for(const s of [-1,1]){for(const [y,h] of [[.03,.15],[.18,.37]])face(u+s*.4-.27,u+s*.4+.27,Y(y),Y(h),'#294a4d',-1.28,fine);face(u+s*.09-.035,u+s*.09+.035,Y(.15),Y(.25),'#c9a55c',-1.26,fine)}
      flipped(fine,oblong(at,u-.3,u+.3,-.95,-.55),Y(.91)-.02,'#ffdf9a');
    }
    solidPart(oblong(at,-half,half,-3.6,-1.3),foot,top-foot);
    prism(trimSet,oblong(at,-half-.1,half+.1,-.9,.12),cap,top+.3,white);prism(trimSet,oblong(at,-half-.28,half+.28,-.9,.32),top+.3,top+.5,white);prism(trimSet,oblong(at,-half,half,-deep,-.9),top-.05,top+.5,color,false);
    wingRoof(set,(u,v)=>at(v,-u),[-.12,deep,-half-.05,half+.05],top+.5,.42,{kind:'gable',keep:true,color:copper,slate:wallKinds.seam,gable:white,gableKind:0,over:.35,foot:wall.base});
    // Gilt in the gable: a tablet between scrolls towards the quad, a small shield to the south.
    const leaf=(u,y,w,h,c,v,lean=0)=>{skyTint.set(c);roofFace(trimSet,Array.from({length:8},(_,i)=>{const a=i*TAU/8,p=w*cos(a),t=h*sin(a),[x,z]=at(u+p,v);return [x,top+y+t+lean*p,z]}),skyTint)};
    if(up){leaf(0,1.35,.42,.52,'#c9a24b',.16);leaf(0,1.35,.29,.38,'#4d5a6c',.18);face(-.035,.035,top+1.1,top+1.6,'#d9b45c',.2);face(-.15,.15,top+1.45,top+1.52,'#d9b45c',.2)}
    else{
      face(-.34,.34,top+.78,top+1.5,'#c9a24b',.16);face(-.17,.17,top+.95,top+1.33,'#efe4c4',.18);
      for(const s of [-1,1])for(const [u,y,w,h,l] of [[.62,1.02,.26,.2,.5],[1.06,1.05,.27,.21,-.55],[1.5,.92,.27,.16,.35],[1.95,.87,.24,.11,-.35],[2.35,.76,.2,.06,-.1]])leaf(s*u,y,w,h,'#c9a24b',.16,s*l);
    }
    if(up){
      const n=max(2,Math.ceil((floor-ground)/.178)),rise=(floor-ground)/n,run=.33;
      for(let i=1;i<n;i++)tread(trimSet,oblong(at,-half,half,(i-1)*run+.3,i*run+.3),ground-.5,floor-i*rise,i%2?'#a39d95':'#b0a9a0');
      for(const u of [-half+.12,half-.12])for(let i=0;i<3;i++){const v=k=>.34+(n-1)*run*k/3,y=k=>floor-(floor-ground-rise)*k/3;handrail(trimSet,at,u,v(i),y(i),v(i+1),y(i+1));
        for(let j=1;j<7;j++){const V=lerp(v(i),v(i+1),j/7),h=lerp(y(i),y(i+1),j/7);prism(fine,oblong(at,u-.012,u+.012,V-.012,V+.012),h,h+.84,'#2b2a2e',false)}}
      kept.push([...at(0,(n-1)*run+1.6),2.4]);
    }else kept.push([...at(0,1.6),2.4]);
  }
}

// Hope College, 1822: four storeys of red brick, tall chimneys on the end walls and, on either side, a middle that steps forward
// under a pediment with a half-round window, and three doors under fanlights.
function hopeCollege(){
  const w=37.2,d=15,g=building(0,0,w,d,18,-PI/2),lime='#d8cdb6';
  dress(g,{base:.9,H:[3.35,3.3,3.2,2.6],c:'#8c4539',t:lime,win:['one','one','one'],pane:{one:{w:1.2,h:2,sill:.65}},bay:2.4,cor:'dentil',corDeep:.5,roof:'hip',limit:1,pitch:.34,rc:'#55565c',baseColor:'#a79e90',baseWall:'ashlar',
    side:({l})=>l<2?{win:'none'}:l<9?{count:3}:l<14.6?{count:6}:{count:4},chim:[[-.47,.21,3.2],[-.47,-.21,3.2],[.47,.21,3.2],[.47,-.21,3.2],[-.16,.22,1.6],[-.16,-.22,1.6],[.16,.22,1.6],[.16,-.22,1.6]],chimW:1.5,
    extra:h=>{for(const at of [h.front,rearOf(h,16.3)])frontGable(h,at,{w:9.2,pitch:.42,deep:6.5,win:'fan',ww:1.9,wh:.95,sill:.45})}},
    stepped(w/2,[[4.3,d/2],[-4.3,8.15],[-w/2,d/2]]));
  block(0,0,16.3,8.6,14);box(g,'#b3c9ba',0,15.55,0,26.5,.7,3.3); // A deck of green copper along the ridge.
  for(let i=0;i<2;i++)for(const x of [-12.64,0,12.64]){const f=group(group(g,0,0,0,i*PI),x,0,x?d/2:8.15);stoop(f,2.6,.9,4);portal(f,.9,{w:1.35,h:2.2,leaf:'#54281f',frame:lime,head:'fan'})}
}
// Rhode Island Hall, 1840: a cream stuccoed block with flat pilasters. A taller porch of square piers looks to Prospect Street, and
// the wing with a pediment, reached by a walk without a step, to the Main Green.
function rhodeIslandHall(){
  const w=21.4,d=13,stucco='#dccfb8',pale='#e3d8c2',line='#5e4238',gold='#d3c69f',granite='#b3aca0',base=.93,out=1.05;
  const g=building(0,0,w,d,13,-PI/2),wing=building(12.5,.45,12.6,12,12.6,PI/2);
  const pil={w:.95,out:.2,c:stucco,all:true,stop:1.35},look={base,H:[4.1,4.6],w:'plain',c:stucco,t:pale,wt:'#8a7c66',win:['one','one'],pane:{one:{w:1.35,h:2.5,sill:.65}},bay:4,baseColor:granite,baseWall:'ashlar',cor:'plain',ct:gold,corDeep:.6,
    roof:'gable',limit:1,pitch:.4,rc:'#8a9092',rw:'seam',gwin:0,gc:pale,
    // A frieze over the pilasters, between two brown lines.
    extra:h=>{moulding(h.trimSet,h.q,h.top-1.4,h.top-.7,.26,pale);moulding(h.trimSet,h.q,h.top-1.5,h.top-1.38,.36,line);moulding(h.trimSet,h.q,h.top-.76,h.top-.66,.42,line)}};
  dress(g,{...look,chim:[[-.42,.1],[.42,.1]],chimW:1.1,chimColor:'#8d4a3a',side:({l})=>l>20?{win:'none'}:{count:3},extra:h=>{
    look.extra(h);const T=h.trimSet,[L0,L1]=h.levels,top=h.top+.95,o=(a,b,c,e,low,high,col=stucco)=>prism(T,oblong(h.front,a,b,c,e),low,high,col);
    for(const at of [h.front,rearOf(h,d)])for(const s of [-1,1]){
      for(const [y,k] of [[L0,4.1],[L1,4.6]])wallPatch(h,at,min(s*4.4,s*10.65),max(s*4.4,s*10.65),y+.02,y+k-1.52,{win:'one',n:2,w:1.35,h:2.5,sill:.65});
      for(const u of [4.9,7.55,10.2])prism(T,oblong(at,s*u-.45,s*u+.45,0,.24),L0,h.top-1.35,stucco);
    }
    // The porch: walls between four piers, and over them a taller frieze and cornice.
    pavilion(h,h.front,{w:8,d:out,win:'none'},{y:h.floor-2.4,eaveAt:h.top,cornice:false});
    wallPatch(h,(u,v)=>h.front(u,v+out),-1.1,1.1,L1-.3,h.top-1.4,{win:'one',n:1,w:1.5,h:2.7,sill:.7});
    for(const u of [-3.6,-1.85,1.85,3.6]){o(u-.5,u+.5,out,out+.55,L0,h.top-1.32);o(u-.58,u+.58,out,out+.63,h.top-1.48,h.top-1.32,line);o(u-.6,u+.6,out-.2,out+.62,h.floor-2.4,L0,granite)}
    o(-4.15,4.15,-.5,out+.6,h.top-1.32,top-.2,pale);o(-4.3,4.3,-.5,out+.75,h.top-.42,h.top-.28,line);o(-4.7,4.7,-1,out+1.15,top-.2,top+.16,gold);o(-3.5,3.5,-2.6,out-.1,top+.16,top+.75,'#7d776d');
  }});
  dress(wing,{...look,pil,roof:'hip',side:()=>({count:3}),extra:h=>{look.extra(h);frontGable(h,h.front,{w:12.6,pitch:.4,deep:11.5,win:0,c:pale})}});
  // A dark door in a stone frame in the middle of the wing, level with the walk.
  const east=group(wing,0,0,6);markDoor(east,0,0);portal(east,base,{w:1.25,h:2.55,leaf:'#3b2420',frame:'#b3a589',light:.55,head:'hood'});
  const west=group(g,0,0,d/2+out);stoop(west,2.5,base,5,.34,'#aaa397');portal(west,base,{w:1.7,h:2.7,leaf:'#4c2020',frame:'#8a7c66',light:.7});
  for(const s of [-1,1]){box(west,glassMat,s*.42,base+1.7,.2,.42,1.3,.03);solidTurned(box(west,granite,s*1.75,base/2-.6,1,1,base+1.2,2))}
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
  hip(group(g,0,0,0,PI/2),D+1.6,W+1.2,13,6.6,.996,'#97958c');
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
