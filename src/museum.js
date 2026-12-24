// Inside the RISD Museum. The game walks its real houses as one floor: the Chace Center's white gallery, the blue Grand Gallery
// with pictures up to the ceiling, ancient art, the great wooden Buddha, French painting, costume, and a parlor of Pendleton
// House. Works with names are in the museum's collection and out of copyright, drawn here from scratch as loose sketches.
// Pictures without a name on the wall are the game's own.
interiors.museum={door:{x:-397.9,z:-39.4},also:[{x:-329.6,z:-81.3}],loc:'museum',name:'RISD Museum',icon:'pencil',subtitle:'Chace Center gallery',
  action:'Sketch from the collection',width:16,depth:20,height:7.9,build:museumRooms,inspect:museumLook};

// ---------- Drawings. All in a square of 100, as smooth lines through a few points; `s` marks straight ones.
const sketches={
  buddha:{name:'The great Buddha',lines:[
    [[43,14],[41,22],[43,30],[50,35],[57,30],[59,22],[57,14],[50,11],[43,14]],[[46,11],[46,6],[50,4],[54,6],[54,11]],[[44,33],[43,38],[32,42],[25,51],[22,63],[25,71]],[[56,33],[57,38],[68,42],[75,51],[78,63],[75,71]],
    [[25,71],[11,76],[8,85],[20,91],[50,93],[80,91],[92,85],[89,76],[75,71]],[[37,41],[43,53],[54,62],[70,66]],[[37,72],[43,78],[50,79],[57,78],[63,72],[57,69],[50,71],[43,69],[37,72]]]},
  amphora:{name:'A Greek jar',lines:[
    [[40,9],[50,7],[60,9],[59,13],[50,14],[41,13],[40,9]],[[43,14],[44,26],[38,33],[27,44],[27,58],[37,75],[45,85]],[[57,14],[56,26],[62,33],[73,44],[73,58],[63,75],[55,85]],
    [[45,85],[39,92],[50,94],[61,92],[55,85]],[[43,17],[32,18],[30,28],[35,36]],[[57,17],[68,18],[70,28],[65,36]],[[26,50],[50,55],[74,50]]]},
  chair:{name:'A Pendleton House chair',lines:[
    [[28,14],[38,9],[50,12],[62,9],[72,14]],[[29,14],[32,34],[34,53]],[[71,14],[68,34],[66,53]],[[46,13],[42,24],[47,34],[45,52]],[[54,13],[58,24],[53,34],[55,52]],
    [[33,53],[67,53],[74,64],[26,64],[33,53]].map(p=>p),[[27,64],[29,76],[25,91],[21,93]],[[73,64],[71,76],[75,91],[79,93]]],straight:[5]},
  apples:{name:'Still life with apples',lines:[
    [[17,58],[34,52],[62,51],[84,57],[70,67],[36,68],[17,58]],[[29,54],[26,44],[34,37],[43,41],[43,52]],[[43,51],[42,41],[51,35],[60,41],[59,51]],[[58,50],[60,42],[69,40],[75,48],[70,54]],[[37,38],[40,27],[50,25],[56,36]],
    [[6,74],[28,79],[52,76],[74,82],[95,75]],[[50,25],[52,20]]]},
  coffin:{name:'The coffin of Nesmin',lines:[
    [[50,4],[40,7],[36,17],[34,25],[27,32],[27,48],[33,70],[37,90],[50,93],[63,90],[67,70],[73,48],[73,32],[66,25],[64,17],[60,7],[50,4]],[[43,12],[43,20],[50,25],[57,20],[57,12],[50,9],[43,12]],
    [[31,31],[40,40],[50,43],[60,40],[69,31]],[[29,46],[50,53],[71,46]],[[44,55],[43,85]],[[56,55],[57,85]]]},
  gown:{name:'An evening gown',lines:[
    [[42,13],[45,20],[50,22],[55,20],[58,13]],[[42,13],[37,19],[40,32],[43,38]],[[58,13],[63,19],[60,32],[57,38]],[[43,38],[50,40],[57,38]],[[43,38],[33,57],[22,77],[15,91]],[[57,38],[67,57],[78,77],[85,91]],[[15,91],[32,95],[50,93],[68,95],[85,91]],[[47,41],[42,66],[37,92]],[[53,41],[59,66],[64,92]]]},
  bust:{name:'A Roman portrait',lines:[
    [[34,28],[33,16],[42,7],[56,6],[66,14],[66,28]],[[34,28],[35,40],[41,51],[50,55],[59,51],[65,40],[66,28]],[[35,24],[42,18],[50,21],[58,18],[65,24]],[[42,52],[41,63],[28,69],[19,80]],[[58,52],[59,63],[72,69],[81,80]],[[19,80],[33,90],[50,93],[67,90],[81,80]],[[50,29],[48,39],[53,40]],[[44,46],[50,47],[56,46]]]},
  lantern:{name:'A tall clock',lines:[
    [[34,17],[38,8],[45,13],[50,5],[55,13],[62,8],[66,17]],[[34,17],[66,17],[66,36],[34,36],[34,17]],[[42,27],[50,20],[58,27],[50,34],[42,27]],[[39,36],[39,73],[61,73],[61,36]],[[34,73],[66,73],[66,93],[34,93],[34,73]],[[45,43],[50,40],[55,43],[55,66],[45,66],[45,43]]],straight:[1,3,4]}
};
const sketchCurves=key=>{const o=sketches[key];return o.curves??=o.lines.map((p,i)=>o.straight?.includes(i)?sides(p,false,1):curve(p,false,1))};
function drawSketch(c,size,key,color=inkColor,w=2.4){sketchCurves(key).forEach((p,i)=>dryLine(c,p.map(([x,y])=>[x*size/100,y*size/100]),color,{w:w*size/300,seed:i*7+3,unit:size/220,gaps:.5}))}

// A small set of brushes for the pictures, on a canvas counted as 100 by 100.
function brushes(c,w,h){
  const at=p=>p.map(([x,y])=>[x*w/100,y*h/100]);let seed=1;
  const line=(p,k=1.7,color=inkColor)=>dryLine(c,curve(at(p),false,3),color,{w:k,seed:seed++,unit:1.1,gaps:.7});
  const fill=(p,color,k=1.6,hard=false)=>{const q=(hard?sides:curve)(at(p),true,3);fillShape(c,q,color);if(k)dryLine(c,q,inkColor,{w:k,seed:seed++,unit:1.1,gaps:.6})};
  return {line,fill,box:(x,y,X,Y,color,k=0)=>fill([[x,y],[X,y],[X,Y],[x,Y]],color,k,true),
    round:(x,y,r,s,color,k=1.5)=>fill(Array.from({length:8},(_,i)=>[x+cos(i*TAU/8)*r,y+sin(i*TAU/8)*s]),color,k),
    strokes(x,y,X,Y,n,colors,dx=9,dy=0){const r=penRandom(seed++*77);for(let i=0;i<n;i++){const a=x+(X-x)*r(),b=y+(Y-y)*r();dryLine(c,curve(at([[a,b],[a+dx*.5,b+dy*.5+1],[a+dx,b+dy]]),false,3),colors[floor(r()*colors.length)],{w:h*.018,seed:seed++,unit:2,gaps:.2})}}};
}
const skyBand=(b,c1,c2,y=55)=>{b.box(0,0,100,100,c1);b.strokes(-5,0,95,y,34,[c2,'#f3ead6',c1],16)};
const museumArt={
  // Works in the museum's collection.
  repos(b){b.box(0,0,100,100,'#6d4a3f');b.box(6,3,94,34,'#4d5f66',1.4);b.strokes(10,8,84,28,14,['#7d8f8c','#a9b0a0','#39474d'],12);b.fill([[0,46],[50,40],[100,48],[100,86],[0,88]],'#7c4256');b.strokes(2,46,90,80,16,['#8f5268','#673346'],9,3);
    b.fill([[37,45],[52,47],[66,58],[88,78],[90,94],[30,95],[16,82],[29,62]],'#f1ece0');b.strokes(26,62,78,90,15,['#d6d3cd','#fffaf0','#b9bcc2'],8,10);b.fill([[38,46],[46,43],[53,47],[52,60],[40,60]],'#f1ece0',1);b.round(45,33,7.4,9.6,'#e7bd98');b.fill([[36,33],[37,22],[46,19],[54,25],[53,34],[49,27],[41,28]],'#2b2221');b.line([[42,33],[44,33]],1.6);b.line([[47,33],[49,33]],1.6);b.line([[43,38],[46,39],[48,38]],1.5,'#a5473f');b.line([[52,50],[68,57],[80,57]],4,'#e7bd98');b.line([[33,55],[26,66],[34,73]],4,'#e7bd98');b.fill([[42,46],[45,44],[48,46],[45,60]],'#23232a',0)},
  auvers(b){skyBand(b,'#7fb0cf','#d7e6df',42);b.fill([[0,45],[30,38],[62,42],[100,36],[100,60],[0,60]],'#4f7f6a',1.2);for(const [x,y,w] of [[6,46,12],[20,43,11],[33,47,13],[66,46,12],[80,43,14]]){b.fill([[x,y],[x+w/2,y-6],[x+w,y]],x%2?'#c5653c':'#5e7e94',1.2,true);b.box(x+1,y,x+w-1,y+7,'#f0e6c8',1)}
    b.box(49,30,56,51,'#c9c3aa',1.3);b.fill([[48,30],[52.5,17],[57,30]],'#5a7896',1.3,true);b.box(55,39,64,51,'#d6cfb4',1.2);b.strokes(-4,54,96,97,70,['#d8c04e','#86a948','#b9c95a','#4f8a4e','#e8d987'],10,-4);b.line([[10,98],[38,72],[58,60]],3,'#e7dcb4')},
  apples(b){b.box(0,0,100,100,'#8c9a86');b.strokes(0,2,92,45,20,['#a9b49a','#6f8178','#bdb48d'],11,4);b.box(0,63,100,100,'#a8774c');b.fill([[8,60],[40,53],[92,58],[86,84],[60,78],[44,92],[20,80]],'#ece6d6');b.strokes(14,62,78,84,12,['#c6cfd2','#ffffff'],10,5);
    for(const [x,y,r,c] of [[30,55,8.5,'#c94732'],[47,51,9,'#e2a13a'],[63,55,8.4,'#cf5b36'],[40,40,8,'#d8b548'],[55,38,7.6,'#b83a30'],[79,64,7.4,'#91a946']]){b.round(x,y,r,r*1.18,c,1.8);b.line([[x-4,y-5],[x-1,y-7]],2.4,'#fbe9b4');b.line([[x,y-8],[x+1.5,y-12]],1.6)}},
  journal(b){b.box(0,0,100,100,'#51768a');b.strokes(0,0,90,96,60,['#6f97a3','#3f6072','#8fb3ad','#c6a271'],9,7);b.fill([[8,100],[14,70],[34,56],[60,60],[84,74],[90,100]],'#2f4a6e');b.strokes(18,68,74,96,14,['#466a94','#1f3655'],7,8);b.round(42,38,14,18,'#f0c5a0');b.fill([[25,44],[24,22],[42,12],[60,20],[60,40],[54,28],[38,26],[31,34]],'#b8702f');b.strokes(27,18,52,28,9,['#d89a4a','#8f4f21'],7,-3);b.line([[37,40],[40,41]],1.8);b.line([[46,40],[49,41]],1.8);b.line([[41,49],[46,49]],2,'#b8483f');b.fill([[46,66],[92,56],[98,84],[56,96]],'#f5efdf',1.6,true);for(let i=0;i<4;i++)b.line([[55,70+i*6],[88,63+i*6]],1.2,'#6a6a70')},
  christiana(b){b.box(0,0,100,100,'#5b4634');b.strokes(0,0,90,90,24,['#6d5540','#4a3829'],10,6);b.fill([[10,100],[18,72],[38,61],[62,61],[82,72],[90,100]],'#2a2528');b.fill([[37,60],[50,66],[63,60],[66,70],[50,77],[34,70]],'#f1e8d4',1.3);b.box(43,48,57,63,'#9b6746');b.round(50,36,14.5,19,'#ad7750');b.fill([[33,38],[33,19],[50,11],[67,19],[67,38],[60,24],[50,20],[40,24]],'#241b1a');b.fill([[33,32],[30,44],[36,50]],'#241b1a');b.fill([[67,32],[70,44],[64,50]],'#241b1a');for(const x of [43,57]){b.line([[x-3,34],[x+3,34]],2);b.line([[x-3.5,29],[x+3,28.5]],1.6)}b.line([[50,34],[48.5,43],[52,43]],1.4);b.line([[45,48],[50,49.5],[55,48]],1.9,'#7c3a30');b.round(50,72,2.6,3,'#dcb04c',1.2)},
  // The game's own, in the manner of the rooms they hang in.
  ruins(b){skyBand(b,'#a9c3cc','#efe0be',60);b.fill([[0,62],[100,58],[100,100],[0,100]],'#a88c5c',1.2);b.fill([[14,66],[14,30],[40,22],[70,26],[80,40],[82,66]],'#c9a777');for(let j=0;j<3;j++)for(let i=0;i<7;i++)b.fill([[18+i*9,40+j*11],[18+i*9,34+j*11],[21+i*9,31+j*11],[24+i*9,34+j*11],[24+i*9,40+j*11]],'#5a4334',.8);b.strokes(4,74,90,96,14,['#8b7446','#c4a874','#6f8348'],10);for(const x of [30,37,62])b.fill([[x,84],[x+2,76],[x+4,84]],'#803c30',1)},
  harbor(b){skyBand(b,'#d9b982','#f6e2b0',50);b.round(72,34,5,6,'#fff3cc',0);b.box(0,55,100,100,'#52757c');b.strokes(-4,56,96,98,40,['#7fa09a','#e4c68c','#3a5a62'],12);for(const [x,k] of [[22,1],[56,.7]]){b.fill([[x-12*k,60],[x+14*k,60],[x+9*k,67],[x-8*k,67]],'#4a2f24',1.4);b.fill([[x,58],[x,58-34*k],[x+12*k,56]],'#efe3c6',1.4,true);b.fill([[x-1,58],[x-1,58-28*k],[x-10*k,56]],'#dccba6',1.3,true)}},
  saint(b){b.box(0,0,100,100,'#c8a04a');b.strokes(0,0,90,95,20,['#dcb964','#b38a36'],9,9);b.round(50,34,24,24,'#e9cc7a',1.6);b.fill([[16,100],[22,66],[42,56],[58,56],[78,66],[84,100]],'#28517f');b.fill([[40,56],[50,64],[60,56],[62,100],[38,100]],'#a9382f');b.round(50,36,12,16,'#e5b68e');b.fill([[36,40],[36,20],[50,13],[64,20],[64,40],[58,27],[42,27]],'#28517f');b.line([[44,35],[48,36]],1.7);b.line([[52,36],[56,35]],1.7);b.line([[47,45],[53,45]],1.6,'#a4453c')},
  cleric(b){b.box(0,0,100,100,'#2f3b36');b.fill([[10,100],[20,70],[42,60],[60,60],[80,70],[92,100]],'#5a2229');b.fill([[34,62],[50,72],[66,62],[70,74],[50,84],[30,74]],'#efe7d6',1.3);b.round(50,40,14,19,'#dcae8a');b.fill([[33,32],[36,17],[52,13],[67,20],[67,32],[50,27]],'#1f1c20');b.line([[41,38],[47,38.5]],1.9);b.line([[53,38.5],[59,38]],1.9);b.line([[50,39],[47,48],[52,48]],1.5);b.line([[44,53],[55,53]],1.8,'#8a3e35');b.box(68,76,84,96,'#c9a45c',1.4)},
  flowers(b){b.box(0,0,100,100,'#33281f');b.box(0,78,100,100,'#6d4d33');b.fill([[38,92],[34,70],[42,60],[58,60],[66,70],[62,92]],'#7f98a0');const r=penRandom(8);for(let i=0;i<17;i++){const a=i*2.4,d=6+i*1.5,x=50+cos(a)*d,y=36+sin(a)*d*.8;b.round(x,y,6.6,7.4,['#d9553f','#f0d7a4','#d98aa0','#f3efe5','#e3a53a'][i%5],1.3);b.round(x,y,2,2.4,'#6d3a24',0)}for(let i=0;i<6;i++)b.line([[50,62],[50+(i-2.5)*9,48-r()*8],[50+(i-2.5)*16,40]],2,'#5f7f45')},
  valley(b){skyBand(b,'#8fb4c0','#f2e3c2',46);b.fill([[0,50],[24,36],[44,46],[70,32],[100,46],[100,64],[0,64]],'#6e8f8c',1.2);b.fill([[0,60],[40,56],[100,62],[100,100],[0,100]],'#7d8b4a',1.2);b.strokes(0,64,90,98,26,['#94a058','#5f7340','#c2a860'],10,2);b.line([[56,100],[48,82],[60,70],[54,62]],3,'#b8d0cf');for(const [x,s] of [[14,1],[84,1.2]]){b.line([[x,92],[x+1,66]],3.4,'#3b2a20');b.round(x,54,12*s,16*s,'#4a6638')}},
  horse(b){skyBand(b,'#b9c6c0','#e9dcc0',60);b.box(0,70,100,100,'#8a7a4c');b.fill([[20,48],[34,42],[62,44],[74,38],[78,24],[88,20],[92,32],[84,42],[80,56],[66,62],[30,62]],'#7a4327');for(const x of [28,37,64,72])b.line([[x,60],[x-2,76],[x+1,90]],4.4,'#5f321d');b.line([[20,48],[12,58],[13,70]],4,'#2a1a14');b.fill([[74,36],[80,20],[84,20],[78,40]],'#2a1a14',1)},
  // Student work in the Chace Center.
  grid(b){b.box(0,0,100,100,'#f3efe5');for(let j=0;j<4;j++)for(let i=0;i<4;i++)b.box(8+i*22,8+j*22,26+i*22,26+j*22,['#c8202f','#e9b23c','#2f5d8a','#2a2624','#d98aa0','#f6d9a8','#6b9a83'][(i*3+j*5)%7],1.8)},
  wave(b){b.box(0,0,100,100,'#16314a');for(let i=0;i<9;i++)b.line(Array.from({length:7},(_,k)=>[k*17-1,12+i*10+sin(k*1.3+i*.6)*6]),6,['#e9b23c','#f3efe5','#d8552f','#8fb8c4'][i%4])},
  circles(b){b.box(0,0,100,100,'#e9b23c');b.round(38,42,28,28,'#c8202f',2);b.round(62,58,28,28,'#f3efe5',2);b.round(50,50,11,11,'#2a2624',0);b.line([[4,94],[40,86],[96,92]],3)},
  stripes(b){b.box(0,0,100,100,'#efe7d6');for(let i=0;i<11;i++)b.box(6+i*8.2,6+(i*13)%22,11+i*8.2,94-(i*17)%26,['#2a2624','#d8552f','#6b9a83','#2f5d8a'][i%4],1.4)}
};
const museumPicture=(name,w,h)=>form('museum'+name,()=>art(round(320*sqrt(w/h)),round(320*sqrt(h/w)),(c,W,H)=>museumArt[name](brushes(c,W,H))));
const lathed=(name,pts,n=20)=>form('museumLathe'+name,()=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),n));

// ---------- The rooms
function museumRooms(r){
  const g=r.geometry,H=7.6,blue='#3f6787',plum='#4a2a3e',white='#efe9dc',stoneGrey='#c9bea9',sage='#8a9a7c',rose='#b9877b',night='#39424f',trim='#f2ead8',gilt='#c8963c';
  r.spawn=14;r.angle=.03;r.lift=1.6;r.exhibits=[];
  const show=(x,z,name,text,sketch,reach=2.9)=>r.exhibits.push({x,z,name,text,sketch,reach});
  // Floors: polished concrete, herringbone oak, dark boards.
  const herring=form('herringbone',()=>art(512,512,(c,w,h)=>{c.fillStyle='#8a5b35';c.fillRect(0,0,w,h);for(let j=-2;j<18;j++)for(let i=-1;i<9;i++)for(const s of [0,1]){c.save();c.translate(i*64+(s?32:0),j*32);c.rotate(s?-PI/4:PI/4);c.fillStyle=['#c0854f','#b57a46','#ca9059','#ad713f'][(i*3+j*5+s)&3];c.fillRect(-1,-9,44,20);c.strokeStyle='#5f3a20';c.lineWidth=1.3;c.strokeRect(-1,-9,44,20);c.restore()}}));
  herring.map.wrapS=herring.map.wrapT=T.RepeatWrapping;herring.map.repeat.set(3,4);
  const floor=(x,X,z,Z,c)=>plane(g,c,(x+X)/2,.01,(z+Z)/2,X-x,Z-z,true);
  floor(-16,16,8,20,'#b3aca0');floor(-6,6,-8,8,herring);floor(-16,-6,-20,8,'#9a8f80');floor(-6,6,-20,-8,'#41302c');floor(6,16,0,8,'#9c6a42');floor(6,16,-8,0,'#a87a50');floor(6,16,-20,-8,'#6f665f');
  box(g,'#e9e2d2',0,H+.12,0,32,.24,40);
  // A length of wall with a colour on each side. `gaps` are doorways, by their middles.
  const wall=(along,at,from,to,gaps,low,high)=>{
    const put=(a,b,y,Y,c,off,t)=>along==='x'?box(g,c,(a+b)/2,(y+Y)/2,at+off,b-a,Y-y,t):box(g,c,at+off,(y+Y)/2,(a+b)/2,t,Y-y,b-a),half=1.75;
    let a=from;for(const m of [...gaps,null]){
      const b=m===null?to:m-half;
      if(b>a){put(a,b,0,H,trim,0,.3);if(along==='x')roomBlock(r,(a+b)/2,at,b-a,.42,H);else roomBlock(r,at,(a+b)/2,.42,b-a,H)}
      for(const [s,c] of [[-1,low],[1,high]])if(b>a){put(a,b,0,H,c,s*.17,.05);put(a,b,0,.32,trim,s*.2,.08);put(a,b,H-.42,H,trim,s*.22,.16)}
      if(m!==null){put(m-half,m+half,4.1,H,trim,0,.3);for(const [s,c] of [[-1,low],[1,high]]){put(m-half,m+half,4.5,H,c,s*.17,.05);put(m-half-.26,m+half+.26,4.1,4.52,trim,s*.22,.18);for(const k of [-1,1])put(m+k*(half+.13)-.13,m+k*(half+.13)+.13,0,4.12,trim,s*.22,.16);put(m-half,m+half,H-.42,H,trim,s*.22,.16)}a=m+half}
    }
  };
  wall('x',8,-16,-6,[-11],stoneGrey,white);wall('x',8,-6,6,[0],blue,white);wall('x',8,6,16,[11],sage,white);wall('z',-6,-20,8,[-14,0],stoneGrey,blue);wall('z',6,-20,8,[-14,-4],blue,rose);wall('x',-8,-6,6,[0],plum,blue);wall('x',0,6,16,[11],rose,sage);wall('x',-8,6,16,[11],night,rose);
  // The outer walls, and the colours of rooms that differ from the wall they share.
  const skin=(x,z,w,d,c)=>{box(g,c,x,H/2,z,w,H,d)};
  skin(0,20.1,32,.3,white);for(const s of [-1,1])skin(s*16.1,14,.3,12,white);skin(-16.1,-6,.3,28,stoneGrey);skin(-11,-20.1,10,.3,stoneGrey);skin(0,-20.1,12,.3,plum);skin(11,-20.1,10,.3,night);skin(16.1,-14,.3,12,night);skin(16.1,-4,.3,8,rose);skin(16.1,4,.3,8,sage);
  for(const s of [-1,1])skin(s*5.8,-17.87,.06,4.24,plum),skin(s*5.8,-10.1,.06,4.2,plum);skin(6.2,-17.87,.06,4.24,night);skin(6.2,-10.1,.06,4.2,night);skin(6.2,4,.06,7.6,sage);
  // Hang something on a wall: where, which way it looks, then a group to put it in.
  const on=(x,z,face)=>group(g,x,0,z,{s:0,n:PI,e:PI/2,w:-PI/2}[face]);
  const hang=(x,z,face,y,w,name,h=w*.78,plain=false)=>{
    const f=on(x,z,face);f.position.y=y;if(plain){box(f,'#2a2624',0,0,.03,w+.12,h+.12,.06);plane(f,museumPicture(name,w,h),0,0,.075,w,h);return}
    box(f,'#7d5520',0,0,.04,w+.46,h+.46,.08);box(f,gilt,0,0,.09,w+.36,h+.36,.08);box(f,'#8f6424',0,0,.12,w+.12,h+.12,.05);plane(f,museumPicture(name,w,h),0,0,.155,w,h);
  };
  const card=(x,z,face,text,w=1.5,y=1.25)=>{const f=on(x,z,face);plane(f,label(text,'#2a2624','#fffaf0',52,round(w*300)),0,y,.05,w,.26)};
  const title=(x,z,face,text,w=4.4,y=5.05,ink='#fffaf0')=>plane(on(x,z,face),label(text,ink,'',66,round(w*170)),0,y,.05,w,.62);
  const bench=(x,z,w,d,c='#5a3b28')=>{box(g,c,x,.46,z,w,.12,d);for(const s of [-1,1])box(g,'#2f2a28',x+(w>d?s*w*.36:0),.2,z+(w>d?0:s*d*.36),w>d?.12:w*.8,.4,w>d?d*.8:.12);roomBlock(r,x,z,w,d,.6)};
  const plinth=(x,z,w,h,c='#ded5c3',d=w)=>{box(g,c,x,h/2,z,w,h,d);roomBlock(r,x,z,w,d,h+1);return group(g,x,h,z)};
  const glassBox=(x,z,w,d,y,h)=>{for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])box(g,'#3b3f42',x+i*w/2,y+h/2,z+j*d/2,.05,h,.05);for(const k of [y,y+h]){for(const s of [-1,1]){box(g,'#3b3f42',x,k,z+s*d/2,w,.05,.05);box(g,'#3b3f42',x+s*w/2,k,z,.05,.05,d)}}};

  // The Chace Center: white walls, big student canvases, a window on the street and a few chairs worth looking at.
  hang(-5.7,8.24,'s',2.7,3.3,'wave',2.8,true);hang(5.7,8.24,'s',2.7,3.3,'grid',2.8,true);hang(-15.9,14,'e',2.8,4.4,'stripes',3.2,true);hang(15.9,14,'w',2.8,4.4,'circles',3.2,true);
  title(0,8.24,'s','RISD MUSEUM',4.2,5.35,'#2a2624');title(-11,8.24,'s','Ancient art',2.6,4.88,'#2a2624');title(11,8.24,'s','Pendleton House',3.1,4.88,'#2a2624');
  {const f=on(0,19.9,'n');for(const s of [-1,1]){const x=s*8.6;box(f,'#8f979a',x,2.9,.02,9.4,5.2,.08);plane(f,form('museumCity',()=>art(640,340,(c,w,h)=>{const b=brushes(c,w,h);skyBand(b,'#a9c9d8','#f4efe2',70);for(const [x,X,y,k] of [[2,14,34,'#c9b48c'],[16,27,20,'#8f9aa0'],[30,38,44,'#a4553f'],[40,53,12,'#d2c29c'],[56,66,38,'#7c8c94'],[68,84,28,'#b5694c'],[86,98,46,'#c9b48c']]){b.box(x,y,X,88,k,1.6);for(let j=y+6;j<82;j+=9)for(let i=x+2;i<X-2;i+=3.6)b.box(i,j,i+1.7,j+4,'#3f4a55')}b.box(0,86,100,100,'#5f8794')},true)),x,2.9,.08,9,4.8);for(let i=-2;i<=2;i++)box(f,'#8f979a',x+i*2.25,2.9,.12,.09,4.9,.06)}}
  doorway(on(0,19.86,'n'),0,0,'NORTH MAIN STREET');
  for(const [x,c,k] of [[-6.2,'#c8202f',0],[-3.9,'#e9b23c',1]]){const p=plinth(x,12.4,1.5,.34,'#fffaf0');if(k){box(p,c,0,.5,0,.8,.1,.8);box(p,c,0,1.02,-.36,.8,.95,.1);for(const s of [-1,1])box(p,c,s*.35,.25,0,.1,.5,.8)}else{for(const s of [-1,1])for(const t of [-1,1])rod(p,'#c89a5f',[s*.38,0,t*.38],[s*.26,.52,t*.26],.035);cyl(p,c,0,.56,0,.46,.1,.46);ring(p,'#c89a5f',0,.98,-.1,.44,.035).rotation.x=-.25}}
  {const p=plinth(5.1,12.4,1.9,.34,'#fffaf0');for(let i=0;i<7;i++)box(p,i%2?'#2f5d8a':'#d8552f',cos(i*.9)*.28,.22+i*.36,sin(i*.9)*.28,.9-i*.07,.3,.5).rotation.y=i*.45}
  bench(9.6,14.2,3.4,.9);bench(-11,14.2,.9,3.2);
  show(-5,12.4,'Chace Center','Rafael Moneo designed this building, which opened in 2008. A glass bridge joins it to the older galleries up the hill. The student work in this room was made up for the game.');
  show(5.1,12.4,'Student work','RISD and its museum were founded together in 1877, so that students and the public could learn from the same art. This stack was made up for the game.');

  // The Grand Gallery: blue walls hung in rows up to a skylight.
  const row=[['ruins',2.5,1.8],['saint',1.5,2],['harbor',2.6,1.8]],high=[['valley',2.2,1.5],['flowers',1.35,1.7],['horse',2.2,1.5]];
  for(const [face,x,mids] of [['e',-5.76,[-5.6,-3,3.2,5.9]],['w',5.76,[-6.7,-1,1.4,4.6]]]){
    mids.forEach((z,i)=>{const s=face==='e'?0:1,[a,w,h]=row[(i+s)%3],[b,W,h2]=high[(i+s*2)%3];hang(x,z,face,2.35,w*.86,a,h*.86);hang(x,z,face,5,W*.92,b,h2*.92)});hang(x,face==='e'?0:-4,face,5.9,1.9,face==='e'?'harbor':'ruins',1.35);
  }
  for(const s of [-1,1]){hang(s*3.9,-7.76,'s',2.5,1.5,s<0?'cleric':'saint',2);hang(s*3.9,-7.76,'s',5.2,2,s<0?'valley':'horse',1.5);hang(s*3.9,7.76,'n',2.6,2,s<0?'flowers':'cleric',2.5);hang(s*3.9,7.76,'n',5.6,2.2,s<0?'harbor':'ruins',1.4)}
  for(const s of [-1,1]){box(g,'#f3ecdb',s*5.3,7.1,0,1.1,.16,15.6).rotation.z=s*.7;box(g,'#f3ecdb',0,7.1,s*7.3,11.6,.16,1.1).rotation.x=-s*.7}
  const sky=form('museumSkylight',()=>new T.MeshBasicMaterial({color:'#f4f6ee'}));plane(g,sky,0,7.55,0,7,11,true).rotation.x=PI/2;for(let i=-3;i<=3;i++)box(g,'#b9b4a4',i*1.16,7.5,0,.08,.1,11);for(let i=-4;i<=4;i++)box(g,'#b9b4a4',0,7.5,i*1.37,7,.1,.08);
  bench(0,3.4,1,2.8,'#7a2f2c');bench(0,-3.4,1,2.8,'#7a2f2c');
  show(0,3.4,'The Grand Gallery','Paintings hang frame above frame, the way collectors once showed them, under a skylight. The real room has European art from the Renaissance to the early 1800s. These pictures are the game’s own.',null,3.2);

  // Ancient art, with a painted coffin at the far end.
  const marbleTone='#e6dfcf',vase=[[0,0],[.2,0],[.24,.05],[.1,.16],[.2,.4],[.42,.78],[.4,1],[.18,1.22],[.13,1.45],[.22,1.52],[.2,1.56],[0,1.56]];
  const bust=(x,z,a,c,hair)=>{const p=plinth(x,z,.9,1.15,'#cfc5b2');p.rotation.y=a;ball(p,c,0,.28,0,.44,.34,.26);cyl(p,c,0,.58,0,.14,.4,.13);ball(p,c,0,.95,.02,.23,.31,.25);ball(p,hair,0,1.06,-.04,.255,.25,.265);box(p,c,0,.93,.26,.06,.14,.07);for(const s of [-1,1])ball(p,c,s*.235,.93,0,.04,.08,.05);cyl(p,'#b7ab96',0,.05,0,.3,.1,.3)};
  bust(-14.3,4.6,PI/2,marbleTone,'#d6cdb9');bust(-14.3,-3.4,PI/2,marbleTone,'#cfc6b2');
  {const x=-10.6,z=-1.6,face=form('museumFrieze',()=>art(640,210,(c,w,h)=>{const b=brushes(c,w,h);b.box(0,0,100,100,'#ded4c0');for(let i=0;i<9;i++){const x=7+i*10.8,k=i%2?3:-3;b.fill([[x-3,92],[x-2.4,52],[x+2.4,52],[x+3.4,92]],'#cbbfa8',1.6);b.round(x,40,2.4,8,'#d3c8b2',1.5);b.line([[x-2,58],[x+k*1.6,66],[x+k*2.1,50]],2.2)}b.box(0,0,100,7,'#b9ad97',1.4);b.box(0,94,100,100,'#b9ad97',1.4)}));
    box(g,marbleTone,x,.72,z,3,1.2,1.3);box(g,'#d6ccb8',x,.08,z,3.2,.16,1.5);box(g,'#d6ccb8',x,1.4,z,3.2,.2,1.5);for(const s of [-1,1]){plane(g,face,x,.72,z+s*.67,2.94,1.1).rotation.y=s>0?0:PI;plane(g,face,x+s*1.52,.72,z,1.24,1.1).rotation.y=s*PI/2}roomBlock(r,x,z,3.2,1.5,1.6)}
  for(const [x,z,c,d] of [[-7.6,4.9,'#2a2321','#c4683a'],[-7.6,-4.6,'#c4683a','#2a2321'],[-14.3,.6,'#2a2321','#c4683a']]){const p=plinth(x,z,1,.95);mesh(p,lathed('vase',vase),c,0,.02,0,.95,.95,.95);for(const [y,t] of [[.62,.36],[.95,.41]])ring(p,d,0,y,0,t,.025).rotation.x=PI/2;for(const s of [-1,1])ring(p,c,s*.24,1.18,0,.16,.028);glassBox(x,z,1.05,1.05,.95,1.75)}
  {const x=-11,z=-17.6;box(g,'#cfc5b2',x,.2,z,3.4,.4,2.2);roomBlock(r,x,z,3.4,2.2,3.6);glassBox(x,z,3.2,2,.4,3.2);const p=group(g,x,.42,z);
    mesh(p,lathed('coffin',[[0,0],[.42,0],[.46,.2],[.52,1],[.62,1.7],[.6,1.95],[.4,2.15],[.36,2.45],[.26,2.7],[0,2.78]],18),'#b98a3e',0,0,0,1,1,.62);
    ball(p,'#d9b25a',0,2.36,.2,.21,.27,.13);for(const s of [-1,1]){box(p,'#23405f',s*.29,2.2,.13,.13,.8,.18);ball(p,'#1d1512',s*.08,2.4,.325,.035,.02,.012)}box(p,'#23405f',0,2.02,.3,.09,.3,.08);
    for(const [y,w,c] of [[1.78,.98,'#a8412f'],[1.62,.94,'#23405f'],[1.46,.9,'#e4d2a2'],[1.02,.78,'#23405f'],[.6,.68,'#a8412f']])box(p,c,0,y,.3,w,.11,.12);plane(p,form('museumGlyphs',()=>art(96,320,(c,w,h)=>{c.fillStyle='#e4d2a2';c.fillRect(0,0,w,h);const b=brushes(c,w,h);for(let i=0;i<11;i++){const y=6+i*8.6;if(i%3===0)b.round(50,y,22,2.6,'#e4d2a2',2);else if(i%3===1)b.line([[20,y],[40,y-2],[60,y+2],[82,y]],3);else{b.line([[34,y-3],[34,y+3]],3);b.line([[62,y-3],[70,y+3]],3)}}})),0,.72,.385,.24,1.24);
    for(const s of [-1,1]){box(g,'#cbb37a',x+s*3.5,1.9,-19.8,1.5,2.2,.08);plane(g,museumPictureGlyph(),x+s*3.5,1.9,-19.74,1.4,2.1)}}
  {const f=on(-15.9,-9.4,'e');box(f,'#b9ad97',0,2.9,.05,5.2,1.9,.1);plane(f,form('museumFrieze'),0,2.9,.115,5,1.7);const o=on(-6.24,-9.4,'w');box(o,'#b9ad97',0,2.9,.05,2.7,2.7,.1);plane(o,form('museumMosaic',()=>art(300,300,(c,w,h)=>{const b=brushes(c,w,h);b.box(0,0,100,100,'#d9cdb2');b.box(5,5,95,95,'#8c3f2e',1.4);b.box(10,10,90,90,'#e6dcc4',1.4);b.round(50,50,35,35,'#4b6d74');b.fill([[24,54],[34,42],[54,38],[70,46],[80,38],[78,52],[82,62],[70,56],[54,64],[34,62]],'#d08a4a');b.round(35,50,2,2,'#1d1512',0);b.line([[46,42],[44,50],[47,59]],1.8);c.strokeStyle='#e6dcc466';c.lineWidth=1;for(let i=0;i<300;i+=9){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.moveTo(0,i);c.lineTo(w,i);c.stroke()}})),0,2.9,.115,2.5,2.5)}
  title(-11,-19.94,'s','NESMIN',2.4,4.6,'#4b3a2c');
  show(-11,-15.6,'Coffin of Nesmin','Nesmin was a priest in Egypt under the Ptolemies. The museum has both his mummy and his painted coffin.','coffin',3.4);
  show(-14.3,4.6,'Roman portrait','The museum’s Roman portraits include Augustus, the first emperor, and Agrippina the Younger. This head is a loose sketch of one in marble.','bust',2.4);
  show(-10.6,-1.6,'Roman sarcophagus','A marble coffin carved with a crowd in high relief. The museum’s own is a highlight of its ancient galleries.',null,2.9);
  show(-7.6,4.9,'Greek jar','Potters in Athens painted figures in black on red clay, and later left them red on black. This one is the game’s own.','amphora',2.2);show(-7.6,-4.6,'Greek jar','Red below, black above: the same shape in the other scheme. This one is the game’s own.','amphora',2.2);

  // The great wooden Buddha, alone in a dark room at the end of the axis.
  {const x=0,z=-16.6,p=plinth(x,z,5,.8,'#3a2030',3.4),w1='#8a5a34',w2='#74482a',w3='#9d6b40';p.scale.setScalar(1.08);
    ball(p,w2,0,.42,.1,1.55,.44,1.05);for(const s of [-1,1]){ball(p,w1,s*.98,.42,.42,.85,.36,.62);ball(p,w1,s*.72,1.62,0,.4,.44,.42);rod(p,w1,[s*.94,1.62,.02],[s*.98,.98,.3],.25,.2,12);rod(p,w3,[s*.98,.96,.32],[s*.24,.76,.88],.19,.13,12)}
    ball(p,w1,0,1.26,.02,.8,.86,.56);ball(p,w3,.1,1.5,.18,.56,.5,.42);ball(p,w3,0,.76,.94,.36,.12,.18);cyl(p,w3,0,2.06,.04,.2,.3,.19);
    ball(p,w3,0,2.46,.08,.36,.44,.37);ball(p,'#5a3821',0,2.64,.02,.38,.32,.38);cyl(p,'#5a3821',0,3,.02,.2,.24,.14);ball(p,'#5a3821',0,3.15,.02,.17,.14,.17);
    for(const s of [-1,1]){box(p,w3,s*.37,2.4,.05,.07,.36,.12);box(p,'#3d2415',s*.14,2.45,.43,.14,.022,.03);rod(p,'#5a3821',[s*.05,2.57,.44],[s*.23,2.58,.38],.014)}box(p,w1,0,2.4,.45,.07,.16,.07);box(p,'#5c3018',0,2.26,.43,.15,.024,.04);
    for(let i=0;i<6;i++)rod(p,w2,[-.6+i*.05,1.9-i*.16,.46+i*.025],[.42+i*.05,1.62-i*.2,.5+i*.02],.026);for(let i=0;i<5;i++)for(const s of [-1,1])rod(p,w2,[s*(.28+i*.23),.72-i*.045,.9-i*.02],[s*(.5+i*.25),.24,1.02-i*.1],.024);
    roomLamp(r,0,6.2,-12.4,'#ffd49a',46,13)}
  title(0,-19.94,'s','DAINICHI NYORAI',4,5.9,'#e8cfa4');bench(0,-10.4,2.6,.8,'#2f211d');
  show(0,-14,'Buddha Dainichi Nyorai','Carved in Japan about 1150–1200 from eleven hollowed pieces of cryptomeria wood, and nearly ten feet tall. The museum calls it the largest wooden Japanese sculpture in the United States.','buddha',4.6);

  // French painting and a portrait by a Providence artist.
  hang(15.86,-4,'w',2.95,2.1,'repos',2.75);card(15.86,-4,'w','Manet · Le repos',1.7,1.05);hang(7.6,-7.76,'s',2.5,1.9,'apples',1.5);card(7.6,-7.76,'s','Cézanne · Still Life with Apples',1.9,1.3);hang(14.45,-7.76,'s',2.5,1.9,'auvers',1.6);card(14.45,-7.76,'s','Van Gogh · View of Auvers',1.8,1.3);
  hang(14.4,-.24,'n',2.5,1.5,'journal',1.8);card(14.4,-.24,'n','Renoir · Young Woman Reading',1.9,1.2);hang(7.6,-.24,'n',2.5,1.5,'christiana',1.9);card(7.6,-.24,'n','Bannister · Christiana Carteaux',2,1.2);bench(11.6,-4,2.4,.9);
  show(15,-4,'Édouard Manet, Le repos','About 1871. The painter Berthe Morisot sat for it, on a plum velvet sofa in Manet’s studio.',null,2.2);show(8.1,-7,'Paul Cézanne, Still Life with Apples','Apples, a cloth and a table that will not lie quite flat.','apples',2);show(14.2,-7,'Vincent van Gogh, View of Auvers with Church','Painted in 1890, the last year of his life.',null,2);
  show(8.1,-1,'Edward M. Bannister, Christiana Carteaux Bannister','Bannister, a Black painter who worked in Providence, painted his wife about 1860. She was a hairdresser and entrepreneur, known in business as Madame Carteaux.',null,2);show(14.2,-1,'Pierre-Auguste Renoir, Young Woman Reading','From 1880. Look at how few lines hold the figure together.',null,2);

  // Costume and textiles.
  const gown=(x,z,c,d,kind)=>{const p=plinth(x,z,1.9,.3,'#262c36');glassBox(x,z,1.85,1.85,.3,2.8);mesh(p,lathed('gown'+kind,kind?[[.78,0],[.74,.1],[.5,.7],[.24,1.22],[.2,1.3],[.3,1.62],[.25,1.8],[0,1.86]]:[[.36,0],[.34,.2],[.3,.7],[.31,1.1],[.22,1.32],[.3,1.62],[.25,1.8],[0,1.86]],16),c,0,.06,0);cyl(p,'#d8c8ab',0,1.96,0,.075,.26,.07);ball(p,'#d8c8ab',0,2.2,0,.15,.2,.16);ring(p,d,0,1.3,0,.215,.05).rotation.x=PI/2;for(const s of [-1,1])rod(p,kind?c:d,[s*.27,1.7,0],[s*.42,1.05,.1],.08,.055);for(let i=0;i<9;i++){const a=i*TAU/9;if(kind)rod(p,d,[sin(a)*.75,.12,cos(a)*.75],[sin(a)*.25,1.2,cos(a)*.25],.018)}};
  gown(8.6,-16.8,'#a63a3d','#e8c878',1);gown(11.4,-17.8,'#e8dcc2','#3f6a5c',0);gown(14.2,-16.8,'#35547d','#e6dfcf',1);
  for(const [z,n] of [[-11.2,0],[-14.4,1]]){const f=on(15.9,z,'w');box(f,'#c9a45c',0,4.35,.08,2.5,.1,.1);plane(f,form('museumCloth'+n,()=>art(240,300,(c,w,h)=>{const b=brushes(c,w,h);b.box(0,0,100,100,n?'#8c2f2b':'#24415f');for(let j=0;j<6;j++)for(let i=0;i<5;i++){const x=10+i*20,y=9+j*16.5;if((i+j)%2)b.fill([[x,y-6],[x+8,y],[x,y+6],[x-8,y]],n?'#e4c68c':'#d8e0d8',1.4,true);else b.round(x,y,5,4.4,n?'#2f4a5e':'#d8963c',1.3)}})),0,2.85,.06,2.3,2.9)}
  title(11,-19.94,'s','COSTUME & TEXTILES',4.2,5.1);bench(11,-11.6,2.6,.8,'#2f3540');
  show(11.2,-16,'Costume and textiles','Dress and cloth are among the things the museum was founded to teach with. These three outfits and the two hangings are the game’s own.','gown',3.6);

  // A parlor in Pendleton House.
  {const wood='#6d3b22',dark='#4c2716',brass='#d9ac58';
    for(const x of [15.9])for(let i=0;i<4;i++)box(g,'#7d8d70',x,1,1+i*2,.1,1.7,1.7);for(const y of [1.95,.2])box(g,trim,15.86,y,4,.14,.12,7.6);
    // The fireplace.
    const f=on(15.9,4,'w');box(f,trim,0,.95,.2,2.9,1.9,.36);box(f,'#a5563f',0,.8,.3,1.9,1.5,.22);box(f,'#1d1512',0,.68,.4,1.4,1.2,.06);box(f,trim,0,2,.3,3.2,.16,.6);for(const s of [-1,1]){cyl(f,brass,s*1.25,2.3,.32,.06,.44,.05);ball(f,'#fff1c9',s*1.25,2.6,.32,.05,.1,.05);rod(f,brass,[s*.42,.12,.6],[s*.42,.5,.6],.04)}rod(f,'#6b4a33',[-.4,.22,.5],[.4,.26,.52],.09);rod(f,'#5a3b28',[-.3,.36,.48],[.36,.32,.54],.08);roomBlock(r,15.6,4,.9,3.2,2.1);
    hang(15.86,4,'w',3.7,1.5,'cleric',1.8);
    // A high chest with a scrolled top.
    const c=group(g,7,0,6.7,PI*.5);box(c,wood,0,.95,0,1.7,.75,.8);for(const s of [-1,1])for(const t of [-1,1])rod(c,dark,[s*.74,0,t*.32],[s*.72,.6,t*.3],.045,.075);box(c,wood,0,2.1,0,1.55,1.6,.72);for(let j=0;j<4;j++){box(c,'#7f4a2b',0,1.55+j*.38,.37,1.36,.32,.04);for(const s of [-1,1])box(c,brass,s*.4,1.55+j*.38,.4,.15,.06,.03)}for(const s of [-1,1]){box(c,'#7f4a2b',s*.45,.95,.41,.6,.4,.04);box(c,brass,s*.45,.95,.44,.12,.06,.03);rod(c,dark,[s*.76,2.95,.2],[s*.16,3.32,.2],.07);ball(c,brass,s*.76,3.12,.2,.08,.13,.08)}box(c,wood,0,3,0,1.4,.24,.6);ball(c,brass,0,3.4,.2,.08,.16,.08);roomBlock(r,7,6.7,1,1.8,3.4);
    // A tall clock.
    const k=group(g,14.9,0,7.2,PI);box(k,wood,0,.38,0,.72,.76,.42);box(k,wood,0,1.35,0,.5,1.24,.32);box(k,wood,0,2.28,0,.7,.68,.42);cyl(k,'#f6efda',0,2.28,.21,.25,.03,.25,20).rotation.x=PI/2;rod(k,inkColor,[0,2.28,.25],[0,2.46,.25],.014);rod(k,inkColor,[0,2.28,.25],[.12,2.24,.25],.014);for(const s of [-1,1])ball(k,brass,s*.28,2.72,0,.06,.1,.06);ball(k,brass,0,2.8,0,.07,.14,.07);roomBlock(r,14.9,7.2,.9,.7,2.9);
    // Tea at a round table, on a carpet.
    plane(g,form('museumCarpet',()=>art(320,240,(c,w,h)=>{const b=brushes(c,w,h);b.box(0,0,100,100,'#7a2a2c');b.box(6,8,94,92,'#d8bd84',1.5);b.box(10,13,90,87,'#23405f',1.5);b.round(50,50,22,26,'#a8412f');b.round(50,50,11,14,'#d8bd84');for(const [x,y] of [[20,26],[80,26],[20,74],[80,74]])b.round(x,y,6,8,'#c9744a')})),11.2,.025,4,5.4,4,true);
    const t=group(g,11.2,0,4);cyl(t,wood,0,.78,0,.72,.07,.72,20);cyl(t,dark,0,.45,0,.07,.62,.09);for(let i=0;i<3;i++)rod(t,dark,[0,.24,0],[sin(i*TAU/3)*.42,.04,cos(i*TAU/3)*.42],.045);ball(t,'#f3efe5',.05,.93,0,.15,.13,.15);cyl(t,'#f3efe5',-.32,.86,.2,.07,.08,.09);cyl(t,'#f3efe5',.36,.86,.26,.07,.08,.09);roomBlock(r,11.2,4,1.3,1.3,1);
    for(const [x,z,a] of [[9.6,4.2,PI/2],[12.7,3.6,-PI/2]]){const s=group(g,x,0,z,a);box(s,'#b9903f',0,.52,0,.62,.1,.58);for(const i of [-1,1]){rod(s,dark,[i*.27,0,.25],[i*.25,.5,.23],.04);rod(s,dark,[i*.27,0,-.3],[i*.29,1.24,-.36],.04)}rod(s,dark,[-.36,1.24,-.36],[.36,1.24,-.36],.05);box(s,dark,0,.88,-.33,.2,.72,.05);roomBlock(r,x,z,.8,.8,1.2)}
    hang(8.6,.24,'s',2.7,1.6,'valley',1.3);hang(13.8,.24,'s',2.7,1.4,'saint',1.7);title(11,7.76,'n','PENDLETON HOUSE',3.4,4.95)}
  show(11.2,3.2,'Pendleton House','Opened in 1906 for the furniture of the collector Charles Pendleton, and modeled on his own house at 72 Waterman Street. It was the first American wing in a museum in the United States.','chair',2.9);show(14.9,6.6,'Tall clock','The furniture in this parlor is drawn from memory of rooms like it, not from single pieces.','lantern',1.8);

  roomLamp(r,0,6.4,14,'#fff4e0',50,20);roomLamp(r,0,6.6,0,'#fff0d2',46,14);roomLamp(r,-11,6.2,-6,'#ffe9c8',52,20);roomLamp(r,11,6.2,-3,'#ffe6c0',50,19);
  // The name of the room and what the button does follow the visitor.
  const rooms=[[8,'Chace Center gallery'],[-8,p=>p.x<-6?'Ancient art':p.x<6?'The Grand Gallery':p.z>0?'Pendleton House':'French painting'],[-99,p=>p.x<-6?'Ancient art':p.x<6?'The great Buddha':'Costume and textiles']];
  r.update=()=>{
    const name=rooms.find(([z])=>player.z>z)[1],text=typeof name==='string'?name:name(player);
    if(text!==r.subtitle){r.subtitle=text;say('score',text)}
    let best=null,d=9;for(const e of r.exhibits){const l=hypot(e.x-player.x,e.z-player.z);if(l<e.reach&&l<d){d=l;best=e}}
    if(best!==r.exhibit){r.exhibit=best;r.action=best?'Look closer':interiors.museum.action;eventControls()}
  };
  r.exhibit=null;
}
function museumPictureGlyph(){return form('museumPapyrus',()=>art(200,300,(c,w,h)=>{const b=brushes(c,w,h);b.box(0,0,100,100,'#dcc58c');b.strokes(0,0,92,98,18,['#e8d5a4','#c9ae72'],12);for(const x of [30,68]){b.round(x,22,6,5,'#8a4a2c',1.8);b.fill([[x-9,34],[x+9,34],[x+5,56],[x+9,84],[x-9,84],[x-5,56]],x<50?'#f0e6cc':'#2f5d8a',1.8,true);b.line([[x+7,38],[x+(x<50?17:-22),48]],3)}for(let i=0;i<5;i++)b.line([[12+i*18,92],[20+i*18,92]],3)}))}

// ---------- Looking and sketching
function museumLook(r){
  const e=r.exhibit;if(!e){sketchClass();return}
  panel('exhibit',e.name,'RISD Museum · '+r.subtitle,`
    <p>${e.text}</p>
    <button class="primary" id="sketchThis">${icon('pencil',17)} ${e.sketch?'Sketch this':'Sketch from the collection'}</button>
    <button class="sub" id="closeExhibit">Keep looking</button>`);
  $('sketchThis').onclick=()=>sketchClass(e.sketch);$('closeExhibit').onclick=closePanel;
}
// How close a drawing is to its model, from 0 to 100: how much of the model has a line on it, and how much of the line is
// on the model. Points are in a square of 100. Within 1 is as good as exact; nothing counts past 5.2.
function sketchMatch(lines,key){
  const thin=ls=>{const out=[];for(const p of ls){let last=null;for(let i=0;i<p.length;i++){if(!last){out.push(last=p[i]);continue}let d=hypot(p[i][0]-last[0],p[i][1]-last[1]);while(d>=1){last=[last[0]+(p[i][0]-last[0])/d,last[1]+(p[i][1]-last[1])/d];out.push(last);d-=1}}}return out};
  const model=thin(sketchCurves(key)),mine=thin(lines);if(mine.length<12)return 0;
  const near=(a,b)=>{let s=0;for(const p of a){let d=99;for(const q of b){const x=p[0]-q[0],y=p[1]-q[1],l=x*x+y*y;if(l<d)d=l}s+=clamp(1-(sqrt(d)-1)/4.2,0,1)}return s/a.length};
  const all=near(model,mine),true_=near(mine,model);
  return 100*2*all*true_/(all+true_||1)*min(1,1.7*model.length/mine.length);
}
function sketchClass(first){
  const names=shuffle(Object.keys(sketches).filter(k=>k!==first)),order=[...(first?[first]:[]),...names].slice(0,4),marks=[],held=new Set();
  let n=-1,stage='',left=0,most=1,ink=[],line=null,dirty=true,pen=[50,50],byKeys=false,shown=-1;boardStart('sketch');
  panel('sketchClass','Sketch from the collection','RISD Museum',`
    <p class="labIntro">Four quick sketches. The guide fades as you draw, so keep an eye on the model. Stay on its lines and leave nothing out.</p>${labBar}
    <div class="easel"><canvas id="sketchPage" width="600" height="600" tabindex="0" role="img" aria-label="Your page. Draw with the pointer, or move the pencil with the arrow keys and hold Space to draw."></canvas>
    <div><canvas id="sketchModel" width="240" height="240" aria-hidden="true"></canvas><p class="small" id="sketchSay" role="status"></p></div></div>
    <button class="primary" id="sketchDone">${icon('check',17)} Done</button>`,'study');
  const page=$('sketchPage'),c=page.getContext('2d'),model=$('sketchModel').getContext('2d');
  const guide=()=>stage==='shown'?1:clamp(1.25-(1-left/most)*(2.1+n*.45),0,1);
  function next(){
    n++;ink=[];line=null;byKeys=false;pen=[50,50];stage='draw';shown=-1;
    const key=order[n],l=sketchCurves(key).reduce((s,p)=>s+p.length,0);most=left=5+l*.045;
    model.clearRect(0,0,240,240);drawSketch(model,240,key,inkColor,3);
    say('labRound','Sketch '+(n+1)+' / 4');say('sketchSay',sketches[key].name);$('sketchDone').innerHTML=icon('check',17)+' Done';dirty=true;
  }
  function judge(){
    if(stage!=='draw')return;
    const m=round(sketchMatch(ink,order[n]));marks.push(m);stage='shown';left=2.4;line=null;dirty=true;
    labScore(marks,marks.length);say('sketchSay',m+'% · '+(m>=90?'Lovely line.':m>=75?'A good likeness.':m>=50?'It’s in there.':'Look twice, draw once.'));
    if(m>=50){fx('switch');chime(marks.length)}else fx('miss');
    $('sketchDone').innerHTML=(n<3?'Next sketch':'See the wall')+icon('right',17);
  }
  function end(){
    lab=null;const rec=feats.sketch,v=round(mean(marks)),record=v>0&&keepBest(rec,v),m=rank(rec,v);if(v)save();
    fx(m<0?'miss':'stamp');
    panel('sketchShow',m<0?'A page of studies':summa(rec,v)?'Hang it in the Grand Gallery':'Pinned to the wall','RISD Museum · '+v+'%',`
      <div class="stamp${m<0?' missed':''}">${icon('star',44)}</div><p>${order.map((k,i)=>sketches[k].name+' '+marks[i]+'%').join(' · ')}</p>${medalLine(rec,v)}${boardLine('sketch',v)}
      <p class="small" id="best">${record?'New record! ':''}${prefs.best.sketch===undefined?'':'Best class · '+rec[2](prefs.best.sketch)}</p>
      <p class="small tip" id="tip">Draw the big outline first, while the guide is still there. The small lines are easier to place inside it.</p>
      <button class="primary" id="againSketch">${icon('retry',17)} Another class</button>
      <button class="sub" id="closeSketch">Back to the galleries</button>`);
    $('againSketch').onclick=()=>sketchClass();$('closeSketch').onclick=closePanel;resultFocus('againSketch');
  }
  const go=()=>{if(stage==='draw')judge();else if(n<3)next();else end()};
  const place=e=>{const r=page.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width*100,0,100),clamp((e.clientY-r.top)/r.height*100,0,100)]};
  const begin=p=>{line=[p];ink.push(line);dirty=true},add=p=>{const q=line.at(-1);if(hypot(p[0]-q[0],p[1]-q[1])>.35){line.push(p);dirty=true}};
  page.onpointerdown=e=>{if(e.button||stage!=='draw')return;e.preventDefault();page.focus({preventScroll:true});try{page.setPointerCapture(e.pointerId)}catch{}byKeys=false;begin(place(e))};
  page.onpointermove=e=>{if(!line||byKeys||stage!=='draw')return;for(const p of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])add(place(p))};
  page.onpointerup=page.onpointercancel=()=>{if(!byKeys)line=null};
  const drawKeys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
  page.onkeydown=e=>{if(!drawKeys.includes(e.code))return;e.preventDefault();e.stopPropagation();held.add(e.code)};
  page.onkeyup=e=>{held.delete(e.code)};page.onblur=()=>held.clear();
  $('sketchDone').onclick=go;
  function steer(dt){
    const pad=i=>!!padHeld[i],x=(held.has('ArrowRight')||pad(15))-(held.has('ArrowLeft')||pad(14))||(state.input==='gamepad'?joystick.x:0),y=(held.has('ArrowDown')||pad(13))-(held.has('ArrowUp')||pad(12))||(state.input==='gamepad'?joystick.y:0),down=held.has('Space')||pad(0);
    // Steering is slower than a hand, so it gets more time.
    if((x||y||down)&&!byKeys&&stage==='draw'){byKeys=true;line=null;if(!ink.length){left*=2.2;most*=2.2}}
    if(!byKeys)return;
    if(x||y){const l=max(1,hypot(x,y));pen=[clamp(pen[0]+x/l*dt*30,0,100),clamp(pen[1]+y/l*dt*30,0,100)];dirty=true}
    if(down&&stage==='draw'){if(!line)begin([...pen]);else add([...pen])}else line=null;
  }
  function paint(){
    const g=guide();if(!dirty&&abs(g-shown)<.02)return;shown=g;dirty=false;
    c.fillStyle='#fffaf0';c.fillRect(0,0,600,600);
    if(g>0){c.globalAlpha=stage==='shown'?.5:g*.34;drawSketch(c,600,order[n],stage==='shown'?'#c8202f':'#6a4a3a',2.6);c.globalAlpha=1}
    c.strokeStyle=inkColor;c.lineWidth=5;c.lineCap=c.lineJoin='round';
    for(const p of ink){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x*6,y*6):c.moveTo(x*6,y*6));if(p.length===1)c.lineTo(p[0][0]*6+.1,p[0][1]*6);c.stroke()}
    if(byKeys&&stage==='draw'){c.strokeStyle='#c8202f';c.lineWidth=3;c.beginPath();c.arc(pen[0]*6,pen[1]*6,9,0,TAU);c.stroke()}
  }
  startLab(page,{pads:[0],keys:[],act(){if(stage==='shown')go()},info:()=>({n,stage,left,order,marks,ink,byKeys,model:stage?sketchCurves(order[n]):null}),
    tick(dt){steer(dt);left-=dt;labTime(stage==='shown'?1:left/most);if(left<=0){if(stage==='draw')judge();else if(n<3)next();else end()}if(lab)paint()}});
  next();page.focus({preventScroll:true});
}
