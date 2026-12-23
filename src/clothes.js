// What Bruno can look like: the choices of the dressing room, and the shapes of everything he can put on. Most of it is
// free. What has a third entry that asks about progress is a reward; the fourth says for what.
//
// A look goes to other players as the place of each choice in these lists (see lookFields), so add new ones at the end.

// Name, coat, light parts (muzzle, belly), dark parts, and paws where they differ.
const furs=[
  ['Brown bear','#864426','#d9a066','#4a2415','#6b341d'],['Honey','#c98a45','#f0cd8e','#7d4a1e','#a86a2f'],['Cinnamon','#a9532a','#e6b07c','#642a14','#85401f'],
  ['Chocolate','#58301f','#b98a62','#2f1811','#43241a'],['Black bear','#322a2c','#b08a64','#1b1517','#261f21'],['Grizzly','#7d6650','#d8c09a','#42342a','#5d4a39'],
  ['Cream','#ecd9b4','#fff3d8','#a8875a','#d2b688'],['Polar','#f5f1e6','#fffaf0','#a9a59c','#dfd9ca'],['Slate','#6d7680','#c9cfd2','#383f47','#525a63'],
  ['Cardinal','#a82028','#f0b9a0','#5e1016','#7f161d'],['Gold','#e3a52a','#ffe7a6','#8f5f10','#bd8318'],['River blue','#3f7690','#c3dde2','#1f4356','#2f5b71'],['Moss','#6f8a4b','#d9e0ae','#3b4d28','#546b39'],['Lilac','#9a7fb0','#e6d6ec','#574569','#7a6290']
];
const marks=[
  {name:'Classic'},{name:'Plain',muzzle:true},{name:'Mask',shape:'mask'},{name:'Panda',shape:'mask',limbs:true,ears:true},{name:'Light paws',paws:true},
  {name:'Blaze',shape:'blaze',pale:true},{name:'Light ears',ears:2,paws:true},{name:'Patches',shape:'spots'},{name:'Freckles',shape:'freckles'}
];
marks[4].paws=1;marks[6].paws=1;
const eyeStyles=['Button','Bright','Sleepy','Starry','Bold','Dots'];
const eyeColors=[['Brown','#7a4424'],['Hazel','#a8772b'],['Amber','#e09a1f'],['Green','#4f8a4a'],['Blue','#3d7fae'],['Grey','#8e9aa3'],['Violet','#8560ad'],['Red','#c22b2b']];
// Name, width, height, how far out and how high, tilt, fold.
const earShapes=[['Round',1,1,.44,.36,0,0],['Big',1.32,1.32,.49,.39,.08,0],['Small',.74,.74,.41,.4,0,0],['Folded',1.05,.92,.47,.35,.42,-.75],['Tall',.86,1.36,.36,.44,-.1,0]];
// Name, girth, size of the head.
const builds=[['Classic',1,1],['Sturdy',1.13,1],['Slim',.89,.98],['Cub',.94,1.13]];
// Name, colour, whether it is light and wants dark letters.
const clothColors=[
  ['Cardinal','#ac1824'],['Espresso','#4d342c'],['Gold','#e2a01c',0,p=>p.bears.length>=4,'Find all four bears'],['Blue','#225b78',0,p=>p.drops.length>=3,'Finish the Blue Room run'],
  ['Cream','#f3e6c8',1],['Black','#2a2628'],['Forest','#33603f'],['Sky','#a5cbd8',1],['Violet','#5f4183'],['Rose','#cf7f92'],['Orange','#d9642c'],['Teal','#1f7672']
];
const edgeColors=[['Matching',null],['Cream','#fff2d1'],['Gold','#ffc72c'],['Brown','#4d342c'],['Cardinal','#ac1824'],['Black','#231f20']];
const rideColors=[['Cardinal','#ac1824'],['Espresso','#5a3728'],['Gold','#e2a01c'],['Blue','#2b6385'],['Forest','#3b6b47'],['Black','#2c2a30'],['Violet','#68498c'],['Orange','#dd6a2f']];

// ---------- Hats, glasses, things round the neck and on the back
const soft='#fff2d1',ruby='#ac1824',ink0='#1c1a20',brass0='#c99a3c';
const lensAt=(s,z=-.562)=>[s*.216,.07,z];
const lens=(f,c,p,slot)=>{for(const s of [-1,1])f.skin(put(p,...lensAt(s),0,s*-.3),c,slot)};
const temples=(f,c,r=.016,slot)=>{for(const s of [-1,1])f.skin(cord([[s*.35,.1,-.51],[s*.52,.12,-.3],[s*.6,.13,-.05]],r,6),c,slot)};
const dome=(rx,ry,rz,low=0)=>orb(rx,ry,rz,22,12,(x,y,z)=>[x,max(y,low),z]);
const wears={
  hat:[
    ['beanie','Beanie',,,f=>{f.skin(tube([[.24,.56,.51,0,.02],[.27,.592,.54,0,.02],[.38,.565,.515,0,.03],[.4,.54,.49,0,.03]],24),soft);f.skin(put(dome(.545,.42,.5,.1),0,.31,.03),ruby,ACCENT);f.skin(put(orb(.14,.135,.14,12,8,(x,y,z)=>{const k=1+.1*sin(x*9)*sin(y*8+z*6);return [x*k,y*k,z*k]}),0,.76,.04),soft)}],
    ['boater','Straw boater',,,f=>{f.skin(tube([[.385,.42,.4],[.392,.79,.77],[.418,.8,.78],[.428,.44,.42]],28),'#ecd08c');f.skin(tube([[.4,.455,.44],[.665,.44,.425],[.678,.42,.4]],26),'#ecd08c');f.skin(tube([[.43,.463,.448],[.535,.46,.445]],26),ruby,ACCENT)}],
    ['bowler','Bowler',p=>p.pots.length>=24,'Find all 24 cracked pots',f=>{f.skin(tube([[.4,.44,.44],[.39,.6,.62],[.415,.665,.69],[.43,.645,.67],[.41,.46,.46]],28),'#2f2723');f.skin(put(dome(.46,.36,.455,0),0,.43,0),'#2f2723');f.skin(tube([[.43,.473,.468],[.52,.468,.463]],26),'#8c2a26',ACCENT)}],
    ['cap','Ball cap',,,f=>{f.skin(put(dome(.555,.4,.51,-.02),0,.29,.02),ruby,ACCENT);f.skin(put(orb(.36,.035,.34,20,6,(x,y,z)=>[x,y+.9*x*x,z>0?z*.3:z]),0,.3,-.44,.12),ruby,ACCENT);f.skin(put(orb(.04,.026,.04,9,5),0,.69,.02),soft);f.skin(put(hoop(.12,.016,12,5),0,.36,.5,.35),soft);
      f.skin(put(tube([[0,.1,.012],[.17,.075,.012]],8,4),0,.42,-.462,.42),soft);f.skin(cord([[-.028,.46,-.486],[-.028,.55,-.446]],.014,5),ruby,ACCENT);for(const y of [.47,.525])f.skin(put(hoop(.026,.012,9,5),.0,y,-.482+(y-.47)*.45,.42),ruby,ACCENT)}],
    ['beret','Beret',,,f=>{f.skin(put(orb(.6,.17,.56,24,10,(x,y,z)=>[x,y-.25*x,z]),.1,.5,.03,-.05,0,-.12),'#34343c',ACCENT);f.skin(tube([[.33,.5,.47],[.42,.495,.465]],24),'#22222a');f.skin(bar([.06,.64,.03],[.04,.74,.03],.025,.018,7),'#34343c',ACCENT)}],
    ['bucket','Bucket hat',,,f=>{f.skin(tube([[.2,.7,.67],[.215,.705,.675],[.36,.525,.49],[.38,.51,.475],[.62,.42,.39],[.66,.34,.32]],26),'#dfb777',ACCENT);f.skin(tube([[.385,.518,.483],[.45,.49,.457]],24),'#7a4a2b')}],
    ['headphones','Headphones',,,f=>{f.skin(cord([[-.62,.06,0],[-.63,.28,0],[-.46,.53,0],[0,.63,0],[.46,.53,0],[.63,.28,0],[.62,.06,0]],.038,8,1.5),'#2b2a30');for(const s of [-1,1]){f.skin(put(orb(.1,.17,.16,14,9),s*.62,0,-.02),'#2b2a30');f.skin(put(orb(.045,.12,.11,12,7),s*.7,0,-.02),ruby,ACCENT)}}],
    ['flowers','Flower crown',,,f=>{f.skin(put(hoop(.52,.028,30,6),0,.36,.02,PI/2,0,0,1,.94,1),'#55773f');for(let i=0;i<11;i++){const a=i*TAU/11,x=.53*sin(a),z=.02+.5*cos(a),c=['#f7ead0','#e3536a','#ffc72c','#e88a5a'][i%4];for(let j=0;j<5;j++)f.skin(put(orb(.045,.045,.045,7,5),x+.052*cos(j*TAU/5)*cos(a),.385+.052*sin(j*TAU/5),z-.052*cos(j*TAU/5)*sin(a)),c);f.skin(put(orb(.032,.032,.032,7,5),x*1.06,.385,z*1.06),i%4===2?'#a5532a':'#f0a820')}}],
    ['helmet','Bike helmet',,,f=>{f.skin(put(orb(.575,.4,.62,24,12,(x,y,z)=>[x,max(y,-.02),z]),0,.29,.02,.06),'#f3efe4',ACCENT);for(const x of [-.24,0,.24])f.skin(cord([[x,.5,-.46],[x,.64,-.26],[x*.95,.69,.05],[x*.85,.6,.36],[x*.75,.44,.54]],[.02,.045,.05,.042,.015],7,.6),'#2b2a30');for(const s of [-1,1])f.skin(cord([[s*.5,.3,-.18],[s*.58,.02,-.14],[s*.44,-.33,-.2],[s*.12,-.47,-.26]],.016,5),'#2b2a30')}],
    ['tophat','Top hat',,,f=>{f.skin(tube([[.38,.44,.42],[.372,.66,.65],[.4,.7,.69],[.415,.66,.65],[.4,.45,.44]],28),'#26222a');f.skin(tube([[.4,.43,.42],[.6,.405,.395],[.95,.43,.42],[.965,.41,.4]],26),'#26222a');f.skin(tube([[.42,.44,.43],[.53,.424,.414]],26),ruby,ACCENT)}],
    ['antlers','Antlers',,,f=>{f.skin(cord([[-.55,.2,0],[-.44,.45,0],[0,.565,0],[.44,.45,0],[.55,.2,0]],.026,7,1.4),ruby,ACCENT);for(const s of [-1,1]){f.skin(cord([[s*.2,.52,0],[s*.3,.76,.02],[s*.52,.92,.03],[s*.58,1.14,.02]],[.045,.04,.034,.012],7),'#8a5a35');f.skin(cord([[s*.29,.74,.02],[s*.23,.92,0],[s*.27,1.04,-.02]],[.034,.028,.01],6),'#8a5a35');f.skin(cord([[s*.48,.9,.03],[s*.66,.94,.02],[s*.74,1.02,.0]],[.03,.024,.01],6),'#8a5a35')}}]
  ],
  face:[
    ['shades','Sunglasses',,,f=>{lens(f,ink0,orb(.158,.118,.03,14,7,(x,y,z)=>[x,y>0?y*.72:y,z]));f.skin(cord([[-.09,.12,-.6],[0,.135,-.612],[.09,.12,-.6]],.02,6),ink0);temples(f,ink0,.02);for(const s of [-1,1])f.skin(put(crate(.055,.014,.012),s*.216-.05,.112,-.592,0,s*-.3,.5),'#8f98a8')}],
    ['specs','Round specs',p=>p.pots.length>=6,'Find 6 cracked pots',f=>{lens(f,brass0,hoop(.142,.0165,24,7),ACCENT);f.skin(cord([[-.08,.1,-.6],[0,.12,-.615],[.08,.1,-.6]],.0145,6),brass0,ACCENT);temples(f,brass0,.0135,ACCENT)}],
    ['frames','Square glasses',,,f=>{for(const s of [-1,1]){const at=[[-.15,.1],[.15,.1],[.135,-.1],[-.135,-.1]];for(let i=0;i<4;i++){const a=at[i],b=at[(i+1)%4],w=x=>[s*.216+x[0]*cos(.3),.07+x[1],-.568+x[0]*s*sin(.3)];f.skin(bar(w(a),w(b),.022,.022,6),'#2b2226',ACCENT)}}f.skin(bar([-.075,.12,-.6],[.075,.12,-.6],.02,.02,6),'#2b2226',ACCENT);temples(f,'#2b2226',.018,ACCENT)}],
    ['goggles','Goggles',,,f=>{lens(f,'#f3c14b',orb(.13,.13,.03,16,7));lens(f,'#6b4226',hoop(.142,.036,20,8),ACCENT);f.skin(bar([-.07,.07,-.6],[.07,.07,-.6],.024,.024,6),'#6b4226',ACCENT);f.skin(cord([[-.34,.08,-.52],[-.6,.1,-.12],[-.5,.13,.33],[0,.14,.545],[.5,.13,.33],[.6,.1,-.12],[.34,.08,-.52]],.03,6,1.7),'#3b2a24')}],
    ['hearts','Heart shades',,,f=>{const p=orb(.15,.14,.026,18,8,(x,y,z)=>{const a=abs(x);return [x*(y<0?1+.35*y:1.05),y<0?y*1.08-.0:y-.55*max(0,.42-a),z]});lens(f,'#d43a52',p,ACCENT);f.skin(bar([-.07,.1,-.6],[.07,.1,-.6],.018,.018,6),'#d43a52',ACCENT);temples(f,'#d43a52',.018,ACCENT)}],
    ['monocle','Monocle',,,f=>{f.skin(put(hoop(.135,.018,22,7),...lensAt(1),0,-.3),brass0);f.skin(cord([[.345,.03,-.52],[.41,-.2,-.44],[.38,-.42,-.38],[.25,-.5,-.36]],.009,5),brass0)}]
  ],
  neck:[
    ['scarf','Scarf',,,f=>{const ring=i=>{const a=i/18*TAU+PI;return [sin(a)*.375,1.265+.02*sin(a*2),cos(a)*.35]};
      for(let k=0;k<9;k++)f.skin(cord([0,.5,1,1.5,2].map(j=>ring(k*2+j)),.088,10,.95),k%2?soft:ruby,k%2?HUE:ACCENT);
      for(let i=0;i<5;i++){const at=y=>[.17+.02*(1.24-y),y,-.4-.1*sin((1.24-y)*2.4)],y=1.24-i*.095;f.skin(cord([at(y),at(y-.05),at(y-.097)],.078,8,.42),i%2?soft:ruby,i%2?HUE:ACCENT)}}],
    ['bow','Bow tie',p=>p.pots.length>=14,'Find 14 cracked pots',f=>{for(const s of [-1,1])f.skin(put(tube([[0,.035,.035],[.07,.075,.045],[.17,.115,.045],[.2,.1,.03]],10),s*.015,1.215,-.395,0,0,s*-PI/2),ruby,ACCENT);f.skin(put(orb(.045,.05,.04,9,6),0,1.215,-.41),'#7c1a1e')}],
    ['tie','Necktie',,,f=>{f.skin(put(tube([[0,.05,.034],[.075,.07,.045]],8,3),0,1.165,-.375,.15),ruby,ACCENT);f.skin(put(tube([[-.52,.004,.012],[-.43,.098,.02],[.0,.05,.022]],8,3),0,1.17,-.415,.085),ruby,ACCENT);for(const y of [-.12,-.24,-.36])f.skin(bar([-.075-y*-.05,1.17+y-.02,-.442+y*.05-.004],[.075,1.17+y+.03,-.442+y*.05],.013,.013,5),'#ffc72c')}],
    ['bandana','Bandana',,,f=>{f.skin(put(hoop(.285,.045,24,7),0,1.255,0,PI/2,0,0,1,.96,1),ruby,ACCENT);f.skin(put(tube([[-.3,.01,.02],[-.17,.13,.05],[0,.245,.09]],14),0,1.24,-.33,.16),ruby,ACCENT);for(const [x,y] of [[-.1,1.18],[0,1.15],[.1,1.18],[-.05,1.09],[.05,1.09]])f.skin(put(orb(.018,.018,.012,6,4),x,y,-.436+(y-1.09)*.2),soft);for(const s of [-1,1])f.skin(cord([[0,1.26,.31],[s*.08,1.2,.39],[s*.13,1.1,.43]],[.035,.042,.01],6,.6),ruby,ACCENT)}],
    ['lei','Flower garland',,,f=>{for(let i=0;i<20;i++){const a=i*TAU/20,front=max(0,-cos(a)),c=['#f7ead0','#e3536a','#ffc72c','#e88a5a'][i%4];f.skin(put(orb(.068,.062,.062,8,6,(x,y,z)=>{const k=1+.16*sin(x*8+y*7+z*5);return [x*k,y*k,z*k]}),sin(a)*(.34+.02*front),1.27-.26*front**1.6,cos(a)*(.33+.115*front)),c)}}],
    ['medal','Finisher’s medal',,,f=>{for(const s of [-1,1])f.skin(cord([[s*.26,1.29,.03],[s*.2,1.23,-.25],[s*.09,1.05,-.405],[s*.018,.93,-.44]],.026,6,.5),ruby,ACCENT);f.skin(put(tube([[-.014,.09],[.014,.09]],18),0,.85,-.452,PI/2-.08),'#f0b429');f.skin(put(hoop(.06,.009,14,5),0,.85,-.47,-.08),'#a86a12')}]
  ],
  back:[
    ['pack','Backpack',,,f=>{f.skin(put(orb(.34,.41,.22,18,12,(x,y,z)=>[Math.sign(x)*abs(x)**.75,Math.sign(y)*abs(y)**.8,z>0?z:z*.4]),0,.96,.43),'#2c5a78',ACCENT);f.skin(put(orb(.24,.17,.1,14,8,(x,y,z)=>[Math.sign(x)*abs(x)**.7,Math.sign(y)*abs(y)**.7,z]),0,.78,.63),'#234a63');f.skin(put(crate(.15,.035,.02),0,.86,.725),'#f1cf72');f.skin(put(hoop(.06,.017,12,6),0,1.38,.4),'#234a63');
      for(const s of [-1,1])f.skin(cord([[s*.2,1.24,.3],[s*.26,1.31,.03],[s*.27,1.18,-.31],[s*.32,.96,-.38],[s*.4,.76,-.24],[s*.36,.68,.2]],.034,7,1.5),'#234a63')}],
    ['cape','Cape',p=>runs.every(r=>runKeys(r).some(k=>k in p.best)),'Finish all seven campus runs',f=>{
      const at=[],tri=[],n=14,k=9;for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const q=j/k,a=(i/n-.5)*lerp(2.3,2.05,q),r=lerp(.28,.62,q**.8)+.035*q*cos(i*PI/n*7);at.push([sin(a)*r*1.05,1.3-1.02*q,cos(a)*r+.03+.12*q])}
      for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1;tri.push([a,c,b],[b,c,c+1],[a,b,c],[b,c+1,c])}
      const out=makePiece(at,tri.filter((_,i)=>i%4<2)),inside=makePiece(at.map(([x,y,z])=>[x*.97,y,z*.97]),tri.filter((_,i)=>i%4>1));f.skin(out,ruby,ACCENT);f.skin(inside,'#e2a01c');
      f.skin(put(hoop(.262,.045,22,7),0,1.29,0,PI/2),ruby,ACCENT);f.skin(put(orb(.055,.055,.035,10,6),0,1.24,-.31),'#e2a01c')}],
    ['satchel','Satchel',,,f=>{f.skin(put(orb(.09,.21,.25,12,9,(x,y,z)=>[x,Math.sign(y)*abs(y)**.6,Math.sign(z)*abs(z)**.6]),.53,.6,.02),'#8a5230',ACCENT);f.skin(put(crate(.03,.16,.44),.62,.68,.02),'#6d3d22');f.skin(put(crate(.02,.06,.05),.645,.59,.02),brass0);f.skin(strap(.03,.8),'#6d3d22')}],
    ['guitar','Guitar case',,,f=>{const g=p=>put(p,0,.98,.5,.05,0,.32);f.skin(g(tube([[-.62,.12,.08],[-.58,.24,.11],[-.4,.3,.12],[-.22,.24,.115],[-.1,.21,.112],[.04,.235,.115],[.16,.17,.1],[.24,.09,.08],[.62,.075,.07],[.8,.1,.075],[.84,.06,.05]],18)),'#2c2830',ACCENT);f.skin(g(put(hoop(.09,.014,16,5),0,-.36,.128)),'#f1cf72');f.skin(strap(.03),'#51494f')}],
    ['wings','Paper wings',,,f=>{for(const s of [-1,1]){const at=[],tri=[],e=[[.06,1.14],[.3,1.5],[.68,1.72],[.98,1.62],[.9,1.42],[1.0,1.24],[.8,1.12],[.84,.92],[.6,.9],[.56,.7],[.3,.8],[.08,.92]];for(const z of [-.018,.018])for(const [x,y] of e)at.push([s*x,y,.4+z+x*.32]);const n=e.length,face=(a,b,c)=>tri.push(s>0?[a,b,c]:[a,c,b]);for(let i=1;i<n-1;i++){face(0,i,i+1);face(n,n+i+1,n+i)}for(let i=0;i<n;i++){const j=(i+1)%n;face(i,n+i,n+j);face(i,n+j,j)}
      f.skin(makePiece(at,tri),'#fbf5e4',ACCENT);for(const [a,b] of [[[.12,1.08],[.86,1.58]],[[.12,1.03],[.86,1.24]],[[.12,.98],[.68,.94]]])f.skin(bar([s*a[0],a[1],.43+a[0]*.32],[s*b[0],b[1],.43+b[0]*.32],.016,.01,5),'#c9a86a')}f.skin(put(crate(.2,.3,.05),0,1.03,.41),'#8a5230')}],
    ['board','Skateboard',,,f=>{const g=p=>put(p,0,.95,.52,.06,0,-.4);f.skin(g(put(crate(.3,1.02,.035),0,0,0)),'#d9a35c',ACCENT);for(const s of [-1,1]){f.skin(g(put(tube([[0,.15,.0175],[.13,.11,.0175]],12),0,s*.51,0,s<0?-.35:.35,0,s<0?PI:0)),'#d9a35c',ACCENT);f.skin(g(put(crate(.22,.05,.06),0,s*.33,.05)),'#8f98a0');for(const x of [-.13,.13])f.skin(g(put(tube([[-.03,.05],[.03,.05]],12),x,s*.33,.085,0,0,PI/2)),soft)}f.skin(strap(.026),'#3b2a24')}]
  ],
  held:[
    ['coffee','Coffee',,,f=>{const g=p=>put(p,0,-.32,-.18,.0);f.skin(g(tube([[-.12,.062],[.11,.085]],14)),'#fbf7ec');f.skin(g(tube([[-.06,.071],[.045,.081]],14)),ruby,ACCENT);f.skin(g(tube([[.1,.093],[.13,.093],[.15,.078]],14)),'#3b2a24')}],
    ['pennant','Pennant',,,f=>{f.skin(bar([0,-.52,-.12],[0,.62,-.2],.018,.018,7),'#a9713b');const at=[[0,.6,-.21],[0,.2,-.18],[-.72,.36,-.1]],p=[];for(const o of [-.012,.012])for(const q of at)p.push([q[0],q[1],q[2]+o]);f.skin(makePiece(p,[[0,1,2],[3,5,4],[0,3,4],[0,4,1],[1,4,5],[1,5,2],[2,5,3],[2,3,0]]),ruby,ACCENT);f.skin(put(crate(.045,.36,.034),-.035,.4,-.19),soft)}],
    ['book','Book',,,f=>{const g=p=>put(p,.02,-.3,-.18,-.25,.1,0);f.skin(g(crate(.075,.36,.27)),'#fbf0d9');for(const s of [-1,1])f.skin(g(put(crate(.02,.39,.3),s*.045,0,0)),'#35467a',ACCENT);f.skin(g(put(crate(.105,.39,.02),0,0,-.145)),'#35467a',ACCENT)}],
    ['balloon','Balloon',,,f=>{f.skin(cord([[0,-.3,-.14],[-.08,.05,-.12],[-.3,.35,-.08],[-.36,.62,-.04]],.0085,5),'#5d5046');f.skin(put(orb(.28,.335,.28,18,13,(x,y,z)=>{const k=y<0?1+.28*y:1;return [x*k,y,z*k]}),-.36,.97,0),ruby,ACCENT);f.skin(put(tube([[0,.045],[.05,.01]],8),-.36,.6,0),ruby,ACCENT);f.skin(put(orb(.045,.085,.02,8,6),-.45,1.09,-.225,0,.4,.3),'#ffd9d0')}],
    ['cone','Ice cream',,,f=>{const g=p=>put(p,0,-.3,-.18);f.skin(g(tube([[-.16,.004],[.06,.075]],12)),'#d79d5e');for(const [y,c,r] of [[.11,'#fff2d1',.092],[.23,'#e88aa0',.082]])f.skin(g(put(orb(r,r*.95,r,12,8),0,y,0)),c);f.skin(g(put(orb(.026,.026,.026,7,5),0,.32,0)),ruby)}]
  ]
};
// Shoes go on the shin, in place of the foot.
const shoeShape=(x,y,z)=>[x*(z<0?1.05:.88),max(y,-.6),z];
const sole=(f,c,h=.035)=>f.skin(put(tube([[0,.165,.255],[h,.172,.262]],20),0,-.283,-.085),c);
const shoes=[
  ['none','Bare paws'],
  ['sneakers','Sneakers',f=>{f.skin(put(orb(.166,.13,.25,16,9,shoeShape),0,-.185,-.085),SHOE1);sole(f,white,.05);f.skin(put(orb(.13,.06,.09,12,7),0,-.2,-.285),white);for(const z of [-.13,-.18,-.23])f.skin(bar([-.06,-.075-(-.13-z)*.45,z],[.06,-.075-(-.13-z)*.45,z],.012,.012,5),white);f.skin(tube([[-.13,.16,.175],[-.09,.172,.187],[-.075,.16,.175]],16),SHOE1)}],
  ['boots','Boots',f=>{f.skin(put(orb(.172,.14,.258,16,9,shoeShape),0,-.18,-.085),SHOE1);f.skin(tube([[-.2,.165,.18],[-.05,.182,.198],[.02,.19,.206],[.035,.17,.186]],16),SHOE1);sole(f,'#2b2226',.045);f.skin(tube([[-.02,.193,.209],[.03,.196,.212]],16),'#ecd9b4')}],
  ['wellies','Rain boots',f=>{f.skin(put(orb(.17,.13,.25,16,9,shoeShape),0,-.185,-.085),SHOE1);f.skin(tube([[-.22,.165,.18],[-.08,.168,.183],[.06,.186,.202],[.07,.17,.185]],16),SHOE1);sole(f,'#fbf1d8',.04);f.skin(tube([[.035,.189,.205],[.062,.191,.207]],16),'#fbf1d8')}],
  ['socks','Striped socks',f=>{f.skin(put(orb(.172,.108,.258,16,9,shoeShape),0,-.19,-.085),SHOE1);f.skin(tube([[-.2,.165,.183],[.03,.178,.193],[.04,.16,.175]],16),SHOE1);for(const y of [-.12,-.05,.012])f.skin(tube([[y-.014,.176,.192],[y+.014,.18,.196]],16),soft)}],
  ['sandals','Sandals',f=>{bearParts.foot(f);sole(f,'#6d3d22',.03);f.skin(cord([[-.17,-.24,-.17],[-.1,-.13,-.18],[0,-.095,-.18],[.1,-.13,-.18],[.17,-.24,-.17]],.028,6,1.6),SHOE1);f.skin(cord([[-.165,-.24,.05],[-.17,-.1,.02],[0,-.075,-.14],[.17,-.1,.02],[.165,-.24,.05]],.024,6,1.6),SHOE1)}],
  ['skates','Roller skates',f=>{f.skin(put(orb(.16,.12,.235,16,9,shoeShape),0,-.15,-.075),SHOE1);f.skin(tube([[-.16,.16,.172],[.02,.18,.194],[.035,.165,.178]],16),SHOE1);f.skin(put(crate(.2,.03,.42),0,-.235,-.08),'#8f98a0');for(const s of [-1,1])for(const z of [-.23,.07])f.skin(put(tube([[-.03,.045],[.03,.045]],12),s*.1,-.255,z,0,0,PI/2),'#ffc72c')}]
];
// ---------- A look: one number for each choice, all 0 for Bruno as he has always been
const wearSlots=['hat','face','neck','back'];
const wearNames={hat:'Head',face:'Eyes',neck:'Neck',back:'Back',held:'In his paw'};
const lookFields={fur:furs.length,mark:marks.length,eyes:eyeStyles.length,iris:eyeColors.length,ears:earShapes.length,build:builds.length,top:tops.length,cloth:clothColors.length,
  edge:edgeColors.length,number:101,hat:wears.hat.length+1,face:wears.face.length+1,neck:wears.neck.length+1,back:wears.back.length+1,shoes:shoes.length,shoeColor:clothColors.length+1,
  held:wears.held.length+1,accent:clothColors.length+1,ride:rideColors.length};
const wearOf=(slot,n)=>wears[slot][n-1],wearIndex=(slot,id)=>wears[slot].findIndex(w=>w[0]===id)+1;
const wearOwned=(slot,id,p=prefs)=>{const w=wears[slot].find(w=>w[0]===id);return !!w&&(!w[2]||!!w[2](p))};
const clothOwned=(i,p=prefs)=>!!clothColors[i]&&(!clothColors[i][3]||!!clothColors[i][3](p));
// It is saved in three parts: "hat,face,neck,back" and the colour of the jersey as they always were, and the rest as
// numbers with dots between them, so that saves of any age can be read.
const bearFields=Object.keys(lookFields).filter(k=>k!=='cloth'&&!wearSlots.includes(k));
const cleanLook=(look,p)=>wearSlots.map((slot,i)=>{const id=String(look).split(',')[i]??'';return wearOwned(slot,id,p)?id:''}).join();
const cleanBear=bear=>{
  const n=String(bear).split('.'),out=bearFields.map((k,i)=>/^\d{1,3}$/.test(n[i]??'')&&+n[i]<lookFields[k]?+n[i]:0);
  return out.some(Boolean)?out.join('.'):'';
};
function readLook(p=prefs){
  const n=cleanBear(p.bear??'').split('.'),ids=String(p.look).split(','),look={};
  for(const k in lookFields)look[k]=k==='cloth'?(clothColors[p.outfit]?p.outfit:0):wearSlots.includes(k)?wearIndex(k,ids[wearSlots.indexOf(k)]):+n[bearFields.indexOf(k)]||0;
  return look;
}
function writeLook(look,p=prefs){
  p.outfit=clothOwned(look.cloth,p)?look.cloth:0;p.bear=cleanBear(bearFields.map(k=>look[k]).join('.'));
  p.look=wearSlots.map(slot=>{const id=look[slot]?wearOf(slot,look[slot])[0]:'';return id&&wearOwned(slot,id,p)?id:''}).join();
}
// A look as a list of numbers, for other players and for the saved looks. One that is not made of known choices is null.
const packLook=(look=readLook())=>Object.keys(lookFields).map(k=>look[k]);
function unpackLook(list){
  const keys=Object.keys(lookFields);
  if(!Array.isArray(list)||list.length!==keys.length||!keys.every((k,i)=>Number.isInteger(list[i])&&list[i]>=0&&list[i]<lookFields[k]))return null;
  return Object.fromEntries(keys.map((k,i)=>[k,list[i]]));
}
const plainLook=()=>Object.fromEntries(Object.keys(lookFields).map(k=>[k,0]));
