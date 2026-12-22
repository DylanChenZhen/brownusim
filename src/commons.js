// Two indoor stops. These are compressed game spaces, with original
// activities inspired by the café and the library collections.
Object.assign(interiors,{
  faunce:{door:{x:-1.9,z:-59.9},loc:'faunce',name:'Blue Room Café',icon:'cup',subtitle:'Faunce House',action:'See café orders',width:10.9,depth:11.8,height:6.9,build:buildCafe,inspect:cafeCounter},
  hay:{door:{x:-124.6,z:-35.4},loc:'hay',name:'John Hay Library',icon:'book',subtitle:'Reading room',action:'Explore Magicana',width:11.4,depth:18,height:10.5,build:buildReadingRoom,inspect:magicDesk}
});
function commonShell(r,wall,wood,floorA,floorB){
  const g=r.geometry,d=r.depth,w=r.width,h=r.height;
  hallFloor(r,floorA,floorB);
  box(g,'#ede5cb',0,h+.1,0,w*2,.2,d*2);
  for(const s of [-1,1]){
    box(g,wall,0,h/2,s*(d+.12),w*2,h,.24);
    box(g,wall,s*(w+.12),h/2,0,.24,h,d*2);
    for(const y of [.13,1.61,h-.39,h-.09]){
      box(g,wood,s*w,y,0,.26,.18,d*2);
      box(g,wood,0,y,s*d,w*2,.18,.26);
    }
    box(g,wood,s*w,.84,0,.08,1.47,d*2);
    box(g,wood,0,.84,s*d,w*2,1.47,.08);
  }
  const rear=group(g,0,0,d-.2,PI);doorway(rear,0,0,'EXIT');
}
// Daylight through small panes, with a canopy beyond the windows.
function quadWindow(g,x,y,z,a,w,h,wood,day){
  const wnd=group(g,x,y,z,a);
  const variant=abs(g.userData.windowIndex??round((x+z)/3))%4,season=state.season;
  const pane=form('window'+day+variant+season,()=>art(256,384,(c,W,H)=>{
    const sky=c.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,day?'#75b5df':'#192549');sky.addColorStop(1,day?'#ffedcc':'#916680');
    c.fillStyle=sky;c.fillRect(0,0,W,H);
    c.fillStyle=day?'#af6847':'#47333c';c.fillRect(2,260,200,140);
    c.fillStyle=day?'#fff3d7':'#ffc97e';
    for(let j=0;j<4;j++)c.fillRect(24+j*42,281,18,38);
    const colors={Fall:['#b76826','#ed9e28','#bc4926','#df771f'],Spring:['#f7abb2','#ece1a7','#eb7e89','#d796ae'],Summer:['#63974c','#499359','#93b04e','#679547'],Winter:['#d2dfee','#ecf6fa','#b4cad9','#dceaf5']}[season];
    const trunk=[193,77,-47,251][variant];
    c.fillStyle=day?'#794834':'#352337';c.fillRect(trunk-8,H*.52,16,H*.51);
    for(let i=0;i<13;i++){
      c.beginPath();c.fillStyle=day?colors[(i+variant)%4]:'#2d3540';
      c.arc(trunk+77*sin(i*7),175+variant*24+cos(i*8)*81,42+(i%3)*13,0,TAU);c.fill();
    }
  },true));
  plane(wnd,pane,0,0,0,w,h);
  for(const side of [-1,1]){
    box(wnd,wood,side*(w/2+.07),0,.1,.2,h+.38,.19);
    box(wnd,wood,0,side*h/2,.14,w+.57,.18,.29);
  }
  for(const i of [-1,0,1]){
    box(wnd,white,i*w*.25,0,.085,.045,h,.065);
    box(wnd,white,0,i*h*.25,.085,w,.052,.069);
  }
}
function tableChair(g,x,z,a,seat){
  const ch=group(g,x,0,z,a),wood='#61382b';
  box(ch,wood,0,.482,0,.69,.11,.664);
  box(ch,seat,0,.548,0,.65,.086,.65);
  for(let s of [-1,1]){
    box(ch,wood,s*.29,.602,-.28,.076,1.19,.083);
    box(ch,wood,s*.29,.245,.28,.07,.49,.072);
  }
  box(ch,seat,0,1.03,-.302,.666,.32,.087);
}
function coffeeCup(g,x,y,z){
  cyl(g,white,x,y+.17,z,.114,.34,.151);
  cyl(g,'#12435f',x,y+.162,z,.129,.144,.148);
  cyl(g,iron,x,y+.376,z,.156,.073,.15);
}
function bake(g,x,y,z,i){
  const food=group(g,x,y,z);
  cyl(food,white,0,.023,0,.27,.046,.29);
  if(i===1){
    for(let j=0;j<5;j++)cyl(food,['#d88d42','#59823a','#742e23','#f3bb45','#e69e4e'][j],0,.092+j*.054,0,.217,.064,.219);
    ball(food,'#efa649',0,.344,0,.219,.084,.219);
  }else if(i===2){
    cyl(food,'#62312a',0,.17,0,.124,.252,.179);
    ball(food,'#ce813a',0,.311,0,.19,.161,.19);
    for(let j=0;j<5;j++)ball(food,'#51273c',.09*sin(j*2.51),.435,.09*cos(j*2.51),.033);
  }else coffeeCup(food,0,.065,0);
}
function buildCafe(r){
  const g=r.geometry,w=r.width,d=r.depth,teal='#1d536d',blue='#20354c',oak='#8a4f33',pale='#e8c093';
  r.spawn=2.97;r.angle=.018;
  commonShell(r,'#f8e4c2',blue,'#b68154','#c89260');
  box(g,teal,0,3,-d+.18,2*w,6.35,.31);
  const brand=label('Blue Room Café','#ffedce',teal,106,936);
  plane(g,brand,0,4.84,-d+.37,9.77,1.43);
  for(const s of [-1,1]){
    box(g,'#e4af63',s*8,4.81,-d+.41,4.71,.069,.091);
    for(const z of [-8,-2.97,2.31,7.44])quadWindow(g,s*(w-.12),3.68,z,-s*PI/2,3.9,3.57,white,state.hour>6&&state.hour<19);
    box(g,blue,s*6.97,2.94,-d+.44,4.78,2.74,.17);
    for(let j=0;j<3;j++){
      const word=(s<0?['COFFEE','ESPRESSO','TEA']:['BAKERY','SANDWICHES','SALADS'])[j];
      plane(g,label(word,'#fff7de',blue,54),s*6.97,3.73-j*.75,-d+.55,3.05,.71);
    }
    box(g,oak,s*6.68,.62,-9.89,5.5,1.21,1.51);
    box(g,pale,s*6.68,1.26,-9.86,5.58,.11,1.6);
    for(let i=0;i<5;i++)coffeeCup(g,s*5.6+s*.43*i,1.34,-9.61);
    box(g,blue,s*6.63,.68,-6.7,5.87,1.36,2.44);
    box(g,pale,s*6.63,1.36,-6.7,6.04,.11,2.51);
  }
  box(g,blue,0,.662,-6.7,9.74,1.29,2.45);
  box(g,pale,0,1.36,-6.7,9.84,.118,2.51);
  for(let x=-8;x<=8;x++)box(g,teal,x,.65,-5.436,.954,1.06,.1);
  for(let x of [-7.23,-5.75,-4.21,4.21,5.75,7.23]){
    const type=x>0?2:1;
    for(let i=-1;i<=1;i++)bake(g,x+i*.47,1.423,-5.94,type);
  }
  for(let s of [-1,1]){
    for(let p of [3.21,8.07])box(g,oak,s*p,1.94,-5.65,.059,1.041,.059);
    box(g,cream,s*5.63,2.46,-6.1,5.09,.11,1.39);
    box(g,iron,s*2.41,1.71,-5.99,.95,.66,.18).rotation.x=.21;
    student(g,1.38*s,-8.42,0).g.position.y=.23;
    for(let i=0;i<4;i++)coffeeCup(g,s*(.63+.37*i),1.43,-5.75);
  }
  roomBlock(r,0,-8.71,19.77,6.64,2.65);
  plane(g,label('FAUNCE HOUSE',white,blue,62,702),0,.7,-5.361,4.87,.84);
  for(let x of [-8,-4,4,8]){
    cyl(g,iron,x,5.52,-5.54,.025,2.8);
    cyl(g,teal,x,4.04,-5.54,.574,.459,.159,16);
    ball(g,lightPaper,x,3.846,-5.54,.231);
  }
  for(let s of [-1,1])for(let i=0;i<3;i++){
    const x=s*(5.32+i*.54),z=-1.31+i*4.43;
    cyl(g,iron,x,.595,z,.13,1.19);
    cyl(g,oak,x,1.18,z,1.29,.136,1.29,24);
    cyl(g,pale,x,1.261,z,1.29,.045,1.29,24);
    shade(g,x,z,4.9,3.72);
    for(let side of [-1,1]){
      tableChair(g,x+side*1.46,z,-side*PI/2,teal);
      if(i!==(side>0?1:0))student(g,x+side*1.41,z,-side*PI/2,0,true);
    }
    bake(g,x+.54,1.29,z,i);coffeeCup(g,x-.56,1.29,z-.44);
    box(g,'#e6e3db',x-.45,1.29,z+.37,.63,.054,.67);
    box(g,blue,x-.45,1.452,z+.68,.63,.42,.041).rotation.x=.22;
    roomBlock(r,x,z,3.81,2.55);
  }
  roomLamp(r,0,4.11,-4.19,'#ffedd3',12,15);
  roomLamp(r,-5,4,5.08,'#ffe7bb',19,12);
  roomLamp(r,5,4,5.08,'#ffe7bb',19,12);
}

// Special collections are represented by an exhibit. The game never treats
// the reading room as a circulating library.
function buildReadingRoom(r){
  const g=r.geometry,w=r.width,d=r.depth,oak='#713b26',wall='#f4dfbb',parsley='#246057',gold='#af783e';
  r.spawn=6.82;r.angle=.082;
  commonShell(r,wall,oak,'#a36d46','#b77e50');
  const sunlit=state.hour>=6&&state.hour<19;
  for(let x=-8;x<=8;x+=4){
    quadWindow(g,x,5.56,-d+.13,0,2.88,6.92,oak,sunlit);
    box(g,gold,x,9.17,-d+.24,3.53,.24,.49);
  }
  for(const side of [-1,1]){
    for(let i=-3;i<=3;i++){
      const z=i*4.93;
      const wing=group(g,side*(w-.37),0,z,-side*PI/2);wing.userData.windowIndex=i;
      quadWindow(wing,0,6.65,0,0,3.41,3.88,oak,sunlit);
      for(const edge of [-1,1])box(wing,oak,edge*2.36,5.24,.33,.17,10.48,.47);
      // Reference volumes behind the reading tables.
      box(wing,'#40241c',0,2.13,.12,4.42,4.22,.91);
      for(let shelf=0;shelf<5;shelf++){
        const row=.424+.714*shelf;
        box(wing,oak,0,row,.42,4.56,.105,.744);
        for(let i=0;i<17;i++){
          const h=rnd(.39,.634),hue=pick(['#73352a','#354245','#365243','#9d5d37','#633f38','#374567']);
          const x=-2.014+i*.252;
          box(wing,hue,x,row+.04+h/2,.608,.243,h,.33);
          if(i%3)box(wing,gold,x,row+.184,.781,.207,.046,.026);
        }
      }
      box(wing,oak,0,4.19,.33,4.66,.24,1.16);
      if(side>0)box(g,'#b89061',0,10.27,z,2*w,.49,.28);
    }
    roomBlock(r,side*(w-.57),0,1.3,2*d,6);
    box(g,oak,side*6.37,10.2,0,.366,.59,2*d);
    for(let i=-2;i<=2;i++){
      let x=side*5.42,z=i*6.12;
      shade(g,x,z,6.78,6.44);
      box(g,oak,x,1.19,z,3.36,.186,4.95);
      for(let a of [-1,1]){
        for(let b of [-1,1]){
          box(g,oak,x+a*1.44,.57,z+b*2.24,.17,1.14,.17);
          tableChair(g,x+a*2.05,z+b*1.21,-a*PI/2,parsley);
          if((i*2+a*b+side)%3===0)student(g,x+a*2.05,z+b*1.21,-a*PI/2,0,true);
          box(g,'#c79667',x+.85*a,1.303,z+b*1.21,.844,.054,.726);
          box(g,'#fff5d7',x+.85*a,1.34,z+b*1.21,.78,.044,.664);
          box(g,'#8d6b4b',x+.85*a,1.371,z+b*1.21,.745,.014,.021);
        }
        const lamp=group(g,x,1.27,z+1.2*a);
        cyl(lamp,gold,0,.038,0,.211,.076);
        cyl(lamp,gold,0,.27,0,.038,.522);
        ball(lamp,parsley,0,.582,0,.242,.196,.467);
        ball(lamp,lightPaper,0,.453,0,.224,.112,.436);
      }
      roomBlock(r,x,z,4.76,5);
      cyl(g,gold,x,9.09,z,.039,2.88);
      ball(g,lightPaper,x,7.57,z,.479);
      cyl(g,gold,x,7.93,z,.339,.189,.12);
    }
  }
  const desk=group(g,0,0,-13);
  box(desk,oak,0,.673,0,4,.14+1.17,1.81);
  box(desk,gold,0,1.32,0,4.16,.113,1.92);
  for(let i=-2;i<=2;i++){
    const book=group(desk,i*.76,1.49,.21);
    book.rotation.x=-.31;
    box(book,'#603448',0,.006,0,.63,.126,.94);
    box(book,'#e3bd7d',0,.077,0,.54,.023,.81);
    box(book,'#80354c',0,.104,0,.49,.028,.77);
    ball(book,lightPaper,0,.15,0,.121,.03,.121);
  }
  plane(desk,label('MAGICANA','#f6e4b4','#392027',71),0,.77,.91,3.31,.84);
  roomBlock(r,0,-13,4.2,2.26);
  plane(g,label('JOHN HAY LIBRARY','#613828','#f4dfbb',51,801),0,9.85,-d+.17,7.41,.94);
  for(let z of [-9,0,9])roomLamp(r,0,5.57,z,'#ffcf86',40.8,13);
}

function magicDesk(){
  const symbols=[['paw','Paw'],['hall','Hall'],['book','Book'],['bike','Bike'],['Winter','Snow'],['Fall','Leaf'],['star','Star'],['moon','Moon'],['music','Music']];
  function deal(cards,round=1,answer){
    const reading=round<=2,rows=[cards.slice(0,3),cards.slice(3,6),cards.slice(6)];
    panel('magicana',reading?'Keep a card in mind':'Your card','John Hay Library · Magicana',`
      ${round===1?'<p>The Hay’s H. Adrian Smith collection includes works about conjuring and card tricks. Try this one with Bruno.</p>':''}
      ${reading?'<p class="small">'+(round===1?'Choose a symbol silently. Tap its row.':'Find the same symbol in the new layout. Tap its row again.')+'</p><div class="trickRows">'+rows.map((row,i)=>'<button class="sub" data-row="'+i+'">'+row.map(([sym,title])=>'<span>'+icon(sym,28)+title+'</span>').join('')+icon('right',17)+'</button>').join('')+'</div>':'<div class="prediction">'+icon(answer[0],69)+'<b>'+answer[1]+'</b></div><p>Each shuffle puts the three cards from your first row in different rows. Your second choice leaves just one possibility.</p><button class="primary" id="againMagic">Try again</button>'}
      <button class="sub" id="closeMagic">Back to the reading room</button>`);
    for(const b of document.querySelectorAll('[data-row]'))b.onclick=()=>{
      const n=+b.dataset.row;
      if(round===1){
        const shuffled=[];
        for(let i=0;i<3;i++)for(let j=0;j<3;j++)shuffled.push(rows[j][(i+j)%3]);
        deal(shuffled,2,n);
      }else deal(cards,3,rows[n][answer]);
    };
    if($('againMagic'))$('againMagic').onclick=magicDesk;
    $('closeMagic').onclick=closePanel;
  }
  for(let i=symbols.length-1;i>0;i--){
    const j=floor(rnd(0,i+1));[symbols[i],symbols[j]]=[symbols[j],symbols[i]];
  }
  deal(symbols);
}

// Fictional classmates each have a stop on campus and an invitation. The
// delivery survives a reload, while waypoints can still be changed freely.
// They wait a few steps ahead of the landmark's approach point (see meetingSpot).
const orders=[
  {name:'Mina',food:'Coffee',loc:'amphi',line:'I saved you a seat! I’m trying out the acoustics at the Sondheim Amphitheater. Want to try a call and response?'},
  {name:'Eli',food:'Breakfast sandwich',loc:'scili',line:'Just in time for my study break. From the street everyone calls it the SciLi. Try gliding up to see the view from the top.'},
  {name:'Sam',food:'Blueberry muffin',loc:'pembroke',line:'I’ve been walking up from the Green for a seminar at Pembroke. It’s a different side of Brown up here. Did you spot the Lindemann on the way?'}
];
const activeOrder=()=>orders[prefs.order];
function meetingSpot(o){
  const p=placeById(o.loc);
  for(const turn of [.65,-.65,1.1,-1.1,1.6,-1.6,0]){
    o.x=p.x-4.2*sin(p.yaw+turn);o.z=p.z-4.2*cos(p.yaw+turn);
    if(!isBlocked(o.x,o.z,.6))break;
  }
  return o;
}
const awaiting=p=>!!p&&!!activeOrder()&&activeOrder().loc===p.id;
const atDoor=(p)=>p&&interiors[p.id]&&distance(player,interiors[p.id].door)<3.6;
function cafeCounter(){
  const current=activeOrder();
  panel('counter','Blue Room run','Faunce House · '+prefs.drops.length+' / 3',`
    <p>Pick up a snack and meet a classmate outside. Follow the waypoint to hand it over. Meet all three for a blue jersey.</p>
    <div class="courseList">${orders.map((o,i)=>`<button class="courseLink" data-order="${i}">${icon(prefs.drops.includes(i)?'check':'cup',22)}<span>${o.food}<small>${o.name} · ${placeById(o.loc).name}</small></span>${icon('right',18)}</button>`).join('')}</div>
    <p class="small">${current?'You’re carrying an order for '+current.name+'. Picking another swaps it.':'The original Blue Room opened in 1939 as a lounge with a soda fountain.'}</p>
    ${current?'<button class="sub" id="cancelOrder">Put the order back</button>':''}`);
  for(let b of document.querySelectorAll('[data-order]'))b.onclick=()=>{
    prefs.order=+b.dataset.order;save();
    endActivity();routeOrder();
    const o=activeOrder();
    if(o)toast('Meet '+o.name+' at '+placeById(o.loc).name,'cup',3000);
  };
  if($('cancelOrder'))$('cancelOrder').onclick=()=>{cancelOrder();closePanel()};
}
function cancelOrder(){
  if(awaiting(state.target))state.target=null;
  if(awaiting(state.activity?.initial.target))state.activity.initial.target=null;
  prefs.order=-1;save();orderChanged();
}
function orderChanged(){
  if(state.activity)return;
  if(state.near)exploreHint();
  delete $('goal').dataset.key;updateGoal();
}
function routeOrder(){
  const o=activeOrder();
  if(!o)return;
  if(state.panel)closePanel();
  state.target=placeById(o.loc);state.first=false;
  updateLocation();orderChanged();
}
function handoff(){
  const i=prefs.order,o=activeOrder();if(!o)return;
  const fresh=!prefs.drops.includes(i);
  if(fresh)prefs.drops.push(i);
  prefs.order=-1;save();orderChanged();fx('stamp');
  panel('classmate','Thanks, Bruno!',o.name+' · '+placeById(o.loc).name,`
    <div class="stamp">${icon('cup',38)}</div>
    <p>${o.line}</p>
    <p class="small">${prefs.drops.length===3?'All three orders delivered. The blue jersey is yours in the journal!':'Classmates met · '+prefs.drops.length+' / 3'}</p>
    ${o.loc==='amphi'?'<button class="primary" id="duet">Try a duet</button>':''}
    <button class="sub" id="runAgain">${icon('cup',18)} Back to the Blue Room</button>
    <button class="sub" id="stayHere">Stay here</button>`);
  if($('duet'))$('duet').onclick=()=>musicStudy(courseFor('amphi'));
  $('stayHere').onclick=closePanel;
  $('runAgain').onclick=()=>{travel(placeById('faunce'));visit('faunce')};
}
function orderPanel(){
  const current=activeOrder();
  if(!current){travel(placeById('faunce'));visit('faunce');return}
  panel('orderInfo',current.food,'Blue Room run',`
    <p>Meet ${current.name} outside at ${placeById(current.loc).name} and select “Give ${current.name} the order” to hand it over.</p>
    <button class="primary" id="resumeOrder">${icon('flag',18)} Show the way</button>
    <button class="sub" id="cancelOrder">Cancel order</button>`);
  $('resumeOrder').onclick=routeOrder;
  $('cancelOrder').onclick=()=>{cancelOrder();closePanel()};
}
function prepareOrders(){
  const bag=group(avatar,-.715,.545,0);
  box(bag,'#d79d5e',0,0,0,.443,.642,.335);
  box(bag,'#f2c784',0,.31,0,.478,.084,.339);
  box(bag,'#1c5671',0,-.031,0,.45,.353,.34);
  ring(bag,'#573321',0,.388,0,.122,.018);
  plane(bag,initial,0,-.031,.177,.281,.282);
  fuse(bag);
  const mate=student(dynamic,0,0,0);
  const labels=orders.map(o=>{
    const tag=label(o.name,cream,'#20566d',79,330);
    const s=new T.Sprite(new T.SpriteMaterial({map:tag.map,depthWrite:false}));
    s.scale.set(2.12,.79,1);s.position.set(0,2.58,0);s.renderOrder=2;mate.g.add(s);return s;
  });
  return ()=>{
    const o=activeOrder(),busy=!!state.activity;
    bag.visible=!!o&&!busy&&!state.mode;
    if(o&&o.x===undefined)meetingSpot(o);
    mate.g.visible=!!o&&!busy&&distance(player,o)<52;
    if(!mate.g.visible)return;
    mate.g.position.set(o.x,elevation(o.x,o.z),o.z);mate.g.rotation.y=atan2(player.x-o.x,player.z-o.z);
    mate.hands[0].rotation.z=-2.54+(prefs.motion?.32*sin(state.time*8):0);
    labels.forEach((tag,i)=>tag.visible=prefs.order===i&&!state.photo);
  };
}
let updateOrders;
