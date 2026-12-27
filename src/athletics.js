// Brown's athletic buildings round Ittleson Quad, after photographs of 2020 to 2026 and the state's pictures from the air.
// Like northSide.js, everything here stands on a hall that halls.js has just raised. Metres and map places.
const nelsonSteel='#9caebf',nelsonGlass='#33475a',nelsonBand='#87402f',nelsonRoof='#a9b6c3';
// A window of glazing bars in a blue-grey frame, `r` either side of u from `sill` up to `head`, where an arch springs if there is
// one. It has three lights; `panels` gives the metal panels between two storeys, [low, high].
function nelsonWindow(k,set,f,u,r,sill,head,{arch=false,lights=3,rows=.62,panels,ring=.3,v=.06}={}){
  const fine=set.fine??set,top=t=>arch?head+sqrt(max(0,(r-.14)**2-(t-u)**2)):head-.12;
  const shape=(m,o,low,c)=>k.poly(f,[[u-m,o,low],[u+m,o,low],[u+m,o,arch?head:head+m-r],...(arch?Array.from({length:9},(_,i)=>[u+m*cos((i+1)*PI/10),o,head+m*sin((i+1)*PI/10)]):[]),[u-m,o,arch?head:head+m-r]],c);
  if(arch)archRing(set,f,u,head,r,r+ring,v,nelsonBand,{n:12});else k.box(f,u-r-.1,u+r+.1,0,v,head,head+ring,nelsonBand);
  shape(r,v,sill,nelsonSteel);shape(r-.14,v+.02,sill+.14,nelsonGlass);
  const bar=(a,b,y,Y,w,s,c=nelsonSteel)=>{const h=w/2,p=a===b?[[a-h,v+.04,y],[a+h,v+.04,y],[a+h,v+.04,Y],[a-h,v+.04,Y]]:[[a,v+.04,y-h],[b,v+.04,y-h],[b,v+.04,y+h],[a,v+.04,y+h]];skyTint.set(c);roofFace(s,p.map(([t,o,y])=>k.P(f,t,o,y)),skyTint)};
  const posts=lights===3?[-.5,.5]:[];for(const t of posts)bar(u+t*r,u+t*r,sill,top(u+t*r),.2,set);
  // Thin bars, not drawn from afar.
  const thin=lights===3?[-.75,-.17,.17,.75]:[0];for(const t of thin)bar(u+t*r,u+t*r,sill,top(u+t*r),.045,fine,'#8496a8');
  const high=arch?head+r:head;for(let y=sill+rows;y<high-.3;y+=rows){const w=y>head&&arch?sqrt(max(0,(r-.14)**2-(y-head)**2)):r-.14;bar(u-w,u+w,y,y,.045,fine,'#8496a8')}
  if(arch)bar(u-r+.1,u+r-.1,head,head,.14,set);
  if(panels){const [y,Y]=panels;k.poly(f,[[u-r+.05,v+.05,y],[u+r-.05,v+.05,y],[u+r-.05,v+.05,Y],[u-r+.05,v+.05,Y]],nelsonSteel);for(const t of [-.74,0,.74]){const w=t?.17*r:.38*r;k.poly(f,[[u+t*r-w,v+.06,y+.2],[u+t*r+w,v+.06,y+.2],[u+t*r+w,v+.06,Y-.2],[u+t*r-w,v+.06,Y-.2]],'#b4c3d1')}}
}
// The Nelson Fitness Center of 2012 by Robert A.M. Stern: red brick under a low roof of grey metal, a gable with a great arched
// window over the glass doors on the quad and two more towards Hope Street. The white cupola with its clocks and gold dome
// comes from Marvel Gymnasium. East of it runs the lower Coleman Aquatics Center.
const nelsonPlan=[457.3,-418.1,462.7,-418.7,462.6,-419.5,480.3,-421.5,480.4,-420.6,485.8,-421.3,490.1,-378.4,490.3,-377,462.4,-374,462.1,-377.3,461.2,-377.2,460,-388.2,460.9,-388.3,459.2,-403.9,458.2,-403.8,457,-414.7,457.7,-414.8];
function nelsonFitness(hall){
  const {set,trimSet,q,top,floor,wall,name,color}=hall,k=northKit(hall),low=wall.base,pipe='#c3ccd4',W=.9937,S=.1116;
  // Corbelled brick and a thin metal gutter under the eaves.
  for(const [i,a,b] of [[0,0,0],[4,0,0],[6,0,.3],[7,.3,.3],[11,0,0]]){const f=northWall(q[i],q[(i+1)%q.length]),h=f.l/2;k.box(f,-h-b,h+a,-.02,.1,top-.55,top-.12,nelsonBand);k.box(f,-h-b,h+a,-.02,.3,top-.12,top+.06,pipe)}
  const main=axes(473.85,-397.6,W,-S);
  wingRoof(set,main,[-14.35,14.35,-22.1,22.1],top,.275,{kind:'hip',color:nelsonRoof,slate:7,over:.3,foot:low,plan:q});
  const gable=(f,half,deep,pitch)=>{
    wingRoof(set,(u,v)=>f(v,-u),[-.04,deep,-half,half],top,pitch,{kind:'gable',keep:true,color:nelsonRoof,slate:7,gable:color,over:.1,foot:low,gableWin:null});
    for(const s of [-1,1]){k.bar(f,s*half,top-.02,0,top+half*pitch-.02,.42,.1,nelsonBand);k.bar(f,s*(half+.1),top+.2,0,top+half*pitch+.22,.12,.13,pipe);k.box(f,s*(half-.15)-.07,s*(half-.15)+.07,-.02,.14,elevation(...f(s*half,.3)),top-.2,pipe)}
  };
  const n=northFace(471.45,-420.5,-S,-W);gable(n,8.9,11,.44);
  // Doors in a frame of steel under a canopy hung from two rods, with the great window over them.
  nelsonWindow(k,trimSet,n,0,2.5,floor+5,floor+7.5,{arch:true,rows:.75,ring:.4});
  for(const s of [-1,1]){
    nelsonWindow(k,trimSet,n,s*4.95,1.5,floor+.55,floor+4,{rows:.6});nelsonWindow(k,trimSet,n,s*5.45,.72,floor+5.1,floor+7.3,{arch:true,lights:1,rows:.55});
    nelsonWindow(k,trimSet,n,s*11.15,.7,floor+5.1,floor+7.2,{arch:true,lights:1,rows:.55,v:-.78});
    k.bar(n,s*3.3,floor+6.1,s*3.3,floor+4.7,.09,.16,pipe);k.box(n,s*3.75-.14,s*3.75+.14,.05,.34,floor+2.5,floor+3.3,'#c39a4e');
  }
  k.poly(n,[[-2.45,.06,floor],[2.45,.06,floor],[2.45,.06,floor+3.8],[-2.45,.06,floor+3.8]],nelsonSteel);
  for(const [u,w] of [[-1.78,.82],[-.5,.9],[.5,.9],[1.78,.82]]){
    k.poly(n,[[u-w/2,.08,floor+.22],[u+w/2,.08,floor+.22],[u+w/2,.08,floor+2.7],[u-w/2,.08,floor+2.7]],'#2b3a48');k.poly(n,[[u-w/2,.08,floor+2.95],[u+w/2,.08,floor+2.95],[u+w/2,.08,floor+3.55],[u-w/2,.08,floor+3.55]],'#2b3a48');
    k.poly(n,[[u-.025,.1,floor+.22],[u+.025,.1,floor+.22],[u+.025,.1,floor+2.7],[u-.025,.1,floor+2.7]],nelsonSteel);for(const y of [.85,1.5,2.1])k.poly(n,[[u-w/2,.1,floor+y-.025],[u+w/2,.1,floor+y-.025],[u+w/2,.1,floor+y+.025],[u-w/2,.1,floor+y+.025]],nelsonSteel);
    if(abs(u)<1)k.box(n,u-sign0(u)*.34-.03,u-sign0(u)*.34+.03,.1,.17,floor+.95,floor+1.45,'#c9a54f');
  }
  k.box(n,-3.65,3.65,.02,1.75,floor+4.15,floor+4.8,nelsonSteel);k.box(n,-3.75,3.75,.02,1.85,floor+4.76,floor+4.88,'#c2ced9');k.over(k.area(n,-3.65,3.65,.02,1.75),floor+4.1,floor+4.88);
  k.sign(n,0,floor+4.47,6.7,.5,760,56,letter('NELSON  FITNESS  CENTER','#2c3540',nelsonSteel,'Georgia,serif',40),1.78);
  const [x,z]=n(0,.06);hall.porch={x,z,ux:W,uz:-S,nx:-S,nz:-W,l:9,mid:0,y:floor,floor};kept.push([...n(0,4),5]);
  // The door beside the wing and a window on the other side.
  const [dx,dz]=n(-11.1,-.78),side=(u,v)=>n(u-11.1,v-.78);k.poly(side,[[-.75,.06,floor],[.75,.06,floor],[.75,.06,floor+3.4],[-.75,.06,floor+3.4]],nelsonSteel);for(const [y,Y] of [[.3,2.45],[2.7,3.2]])k.poly(side,[[-.5,.08,floor+y],[.5,.08,floor+y],[.5,.08,floor+Y],[-.5,.08,floor+Y]],'#2b3a48');kept.push([dx-S*1.5,dz-W*1.5,1.6]);
  nelsonWindow(k,trimSet,n,11.15,.7,floor+.6,floor+3.2,{lights:1,rows:.6,v:-.78});
  // Hope Street: two gables with windows two storeys high, and three more between them.
  const tall={arch:true,rows:.66,panels:[floor+3.6,floor+4.9]};
  for(const [x,z] of [[457.6,-409.25],[460.6,-382.7]]){const f=northFace(x,z,-W,S);gable(f,5.5,8.2,.4);nelsonWindow(k,trimSet,f,0,2.45,floor+.6,floor+5.95,{...tall,ring:.42})}
  const w=northWall([460.9,-388.3],[459.2,-403.9]);for(const u of [-4.75,0,4.75])nelsonWindow(k,trimSet,w,u,1.75,floor+.6,floor+5.85,{...tall,ring:.36});
  // The south side has the windows of the quad's side.
  const s=northWall([490.3,-377],[462.4,-374]);for(const u of [-10.5,-3.5,3.5,10.5]){nelsonWindow(k,trimSet,s,u,.72,floor+5.1,floor+7.3,{arch:true,lights:1,rows:.55});nelsonWindow(k,trimSet,s,u,1.5,floor+.55,floor+4,{rows:.6})}
  marvelCupola(hall,...main(0,0),top+14.35*.275);colemanAquatics(hall,k);
}
// The cupola of Marvel Gymnasium, 1927: a block with a clock on each side, whose numerals spell the name of the old ball field.
function marvelCupola({trimSet,wall,name},x,z,y){
  const white='#f3eddd',buff='#dcc7a6',W=.9937,S=.1116,f=axes(x,z,W,-S),sq=r=>oblong(f,-r,r,-r,r),part=(r,a,b,c=white)=>prism(trimSet,sq(r),y+a,y+b,c);
  part(2.75,-1.3,.8);part(2.95,.8,1.05);part(2.45,1.05,3.65);part(2.75,3.65,3.9);part(3.05,3.9,4.15);prism(trimSet,ringOf(x,z,2.1,8,PI/8),y+4.15,y+4.9,white);
  const dial=sheetFace(180,180,(c,w)=>{
    c.fillStyle=white;c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.strokeStyle='#23303f';c.lineWidth=7;c.beginPath();c.arc(0,0,w/2-8,0,TAU);c.stroke();c.fillStyle='#23303f';c.textAlign='center';c.textBaseline='middle';c.font='bold 27px Georgia,serif';
    [...'ALDRICHFIELD'].forEach((t,i)=>{c.save();c.rotate((i-9.5+7)*TAU/12);c.fillText(t,0,-w/2+30);c.restore()});c.lineWidth=8;c.beginPath();c.moveTo(-30,-26);c.lineTo(0,0);c.lineTo(4,46);c.stroke();c.setTransform(1,0,0,1,0,0);
  });
  for(const [nx,nz] of [[-S,-W],[S,W],[W,-S],[-W,S]]){
    const g=group(campus,x+nx*2.47,0,z+nz*2.47,atan2(nx,nz));g.userData.base=0;sheetPlane(g,dial,0,y+2.35,0,1.9,1.9);
    const a=northFace(x,z,nx,nz);archPanel(trimSet,a,0,1.38,.52,y+5.1,y+7.6,'#3a3733');for(const u of [-.3,-.1,.1,.3])prism(trimSet,oblong(a,u-.03,u+.03,1.36,1.44).reverse(),y+5.1,y+5.95,white);prism(trimSet,oblong(a,-.52,.52,1.36,1.46).reverse(),y+5.95,y+6.05,white);
  }
  lathe(trimSet,x,z,[[1.36,y+4.9],[1.36,y+8.3]],16,[buff]);
  for(let i=0;i<8;i++){const a=PI/8+i*PI/4+.112;lathe(trimSet,x+cos(a)*1.55,z+sin(a)*1.55,[[.19,y+4.9],[.16,y+8.3]],6,[white])}
  lathe(trimSet,x,z,[[1.75,y+8.2],[1.8,y+8.5],[2.05,y+8.55],[2.05,y+8.8],[1.5,y+8.85],[1.5,y+9.5],[1.6,y+9.55],[1.6,y+9.7],[1.25,y+9.75]],16,[white]);
  lathe(trimSet,x,z,domeOf(1.28,y+9.75,1.35,5),16,['#c9973f','#d6a950']);lathe(trimSet,x,z,[[.2,y+11],[.12,y+11.4],[.24,y+11.7],[.06,y+11.95],[.05,y+14]],6,['#b98a42']);
  const vane=axes(x,z,.8,-.6),blade=(q,c)=>{skyTint.set(c);roofFace(trimSet,q.map(([u,h])=>{const [a,b]=vane(u,0);return [a,y+h,b]}),skyTint)};blade([[-.9,13.5],[.55,13.42],[.55,13.62],[-.9,13.85]],'#7c6a45');blade([[-.7,12.7],[.7,12.7],[.7,12.78],[-.7,12.78]],'#7c6a45');
  skyWall(sq(2.6),wall.base,y+4.1,name);skyWall(ringOf(x,z,1.6,8),wall.base,y+9.4,name);
}
// The Katherine Moran Coleman Aquatics Center: a brick wing with a hipped metal roof beside the fitness center, the pale hall of the
// pool behind it with solar panels in the middle of its roof, and offices round a yard for machines at the east end.
function colemanAquatics({set,trimSet,wall,name,floor,color},k){
  const low=wall.base,pale='#dcd5c4',pipe='#c3ccd4',win={kind:'triple',trim:nelsonSteel,w:3,h:3.1,sill:.7,tone:0};
  const face=(a,b,high,c,kind,bay,own={})=>{const l=hypot(b[0]-a[0],b[1]-a[1]),y=min(elevation(...a),elevation(...b))-.6;hallWall(set,a,b,y,floor,c,kind);hallWall(set,a,b,floor,high,c,kind,bay?{...win,bay,count:max(1,round(l/bay)),floor:high-floor,...own}:null,floor)};
  const wing=(q,eave,rise,deep,walls)=>{for(const [a,b,...o] of walls)face(a,b,floor+eave,...o);moulding(trimSet,q,floor+eave-.12,floor+eave+.06,.26,pipe);const up=mansard(set,q,floor+eave,rise,nelsonRoof,7,deep,'#e4e6e4');skyWall(q,low,floor+eave+rise*.6,name);return up};
  const A=[485.9,-420.6],B=[504.5,-422.8],C=[504.7,-421],D=[551.6,-426.5],E=[556.3,-385.6],F=[490.1,-378.4],brick=1;
  wing([[484.9,-420.5],B,[506.4,-405.5],[486.8,-403.5]],6,1.9,6.6,[[A,B,color,brick],[B,C,color,brick]]);
  wing([[479.5,-418.1],[553.8,-426.7],[558.2,-385.4],[483.3,-377.7]],4.9,2.7,7.6,[[C,D,pale,0,7.8],[E,F,color,brick,7.8]]);
  const G=[551.9,-425.7],H=[554.6,-427.6],I=[576.6,-430.2],J=[578,-418.6],K=[579.2,-418.6],L=[581.4,-387.5],M=[559.7,-385],N=[559.5,-386.4];
  wing([[553.2,-427.5],I,L,[557.6,-384.8]],5.4,2.4,7.6,[[D,G,color,brick],[G,H,color,brick],[H,I,color,brick,7],[I,J,color,brick,6],[J,K,color,brick],[K,L,color,brick,7.6],[L,M,color,brick,7],[M,N,color,brick],[N,E,color,brick]]);
  // Brick: a corbelled band, two windows, a name on a stone and a bronze panel below it. Pale: piers between the windows.
  const f=northWall(A,B),v=.05;k.box(f,-f.l/2,f.l/2,0,.1,floor+5.45,floor+5.85,nelsonBand);for(const s of [-1,1]){nelsonWindow(k,trimSet,f,s*4.7,1.5,floor+.55,floor+3.6,{rows:.6});k.box(f,s*4.7-.7,s*4.7+.7,0,.08,floor+4.35,floor+4.95,nelsonBand);k.box(f,s*7.4-.06,s*7.4+.06,0,.14,elevation(...f(s*7.4,.2)),floor+5.9,pipe)}
  k.box(f,-.75,.75,0,v+.05,floor+1.3,floor+3.2,'#7d8f9e');k.sign(f,0,floor+4.65,3.6,.85,300,70,(c,w,h)=>{c.fillStyle='#8f9ba6';c.fillRect(0,0,w,h);c.fillStyle='#2c3540';c.textAlign='center';c.font='bold 19px Georgia,serif';c.fillText('KATHERINE MORAN COLEMAN',w/2,30,w*.94);c.fillText('AQUATICS CENTER',w/2,55)},.1);
  const p=northWall(C,D),bay=p.l/6;for(let i=0;i<=6;i++)for(const s of i===0?[1]:i===6?[-1]:[-1,1])k.box(p,-p.l/2+i*bay+s*1.55-.28,-p.l/2+i*bay+s*1.55+.28,0,.14,floor-.3,floor+4.6,'#ebe5d6');k.box(p,-p.l/2,p.l/2,0,.16,floor+4.3,floor+4.75,'#ebe5d6');
  // The doors to the drive in the east, under a white canopy.
  const e=northFace(580.1,-409.05,.9937,-.1116),y=elevation(...e(0,.6));k.poly(e,[[-1.9,.3,y-.2],[1.9,.3,y-.2],[1.9,.3,y+2.75],[-1.9,.3,y+2.75]],nelsonSteel);for(const s of [-1,1])k.poly(e,[[s*1.9,-.2,y-.2],[s*1.9,.3,y-.2],[s*1.9,.3,y+2.75],[s*1.9,-.2,y+2.75]],nelsonSteel);for(const u of [-1.32,-.46,.46,1.32])k.poly(e,[[u-.34,.33,y+.25],[u+.34,.33,y+.25],[u+.34,.33,y+2.45],[u-.34,.33,y+2.45]],'#2b3a48');kept.push([...e(0,2),2]);
  k.box(e,-2.75,2.75,-.2,2.3,y+2.95,y+3.25,'#e8ebea');k.over(k.area(e,-2.75,2.75,-.2,2.3),y+2.9,y+3.25);
  // On the roofs: solar panels, and the yard with its machines.
  const at=axes(523,-402.6,.9937,-.1116),t=floor+7.62;for(const [u,w] of [[-15.6,13],[-1.6,13],[12.4,13]]){prism(trimSet,oblong(at,u-w/2,u+w/2,-6.6,6.6),t,t+.4,'#2d3646');for(let i=1;i<7;i++){skyTint.set('#c9d2da');roofFace(trimSet,oblong(at,u-w/2,u+w/2,-6.6+i*1.89-.12,-6.6+i*1.89+.12).map(([x,z])=>[x,t+.42,z]),skyTint)}}
  const m=axes(559.8,-407.4,.9937,-.1116),r=floor+7.82;skyTint.set('#6d7378');roofFace(trimSet,oblong(m,-4.6,6.2,-8.6,8).map(([x,z])=>[x,r+.02,z]),skyTint);for(const v of [-4,2.4])prism(trimSet,oblong(m,-3.4,4.6,v-1.9,v+1.9),r,r+1.5,'#c5cbcd');
}
// The Pizzitola Center of 1989, after photographs of 2023 and 2026: walls of white metal squares that wind along the quad with one
// row of square windows, a red band over a ground floor that stands back, and a rounded skylight in front of the taller gym.
const pizzitolaHigh=[439.1,-583.2,505.9,-606.4,519.6,-565.9,514.1,-563.9,515.5,-559.5,509.4,-557.3,506.6,-553.5,504.9,-555.6,472,-544.3,468.5,-554.2,451.3,-548.2];
const pizzitolaDoor={x:495.7,z:-549.3,ux:.946,uz:-.327,nx:.327,nz:.946,l:16.8,mid:0,y:9,floor:9};
function pizzitolaCenter(hall){
  const {set,trimSet,floor:F,top,name,wall}=hall,k=northKit(hall),low=wall.base,white='#e9e7df',red='#8c3a35',steel='#7b2f2b',flat=[[506.3,-553],[490.4,-547.5],[488.1,-545.8],[485.5,-540.8],[482.8,-537.2],[478.8,-534.5],[458.4,-527.8]];
  const foot=[[505.7,-554.7],[489.8,-549.2],[486.8,-547],[484.5,-541.3],[482.8,-537.2],[478.8,-534.5],[458.4,-527.8],[451.3,-548.2]],Y=F+11.6;
  // The ground floor, and the walls over it.
  foot.forEach((a,i)=>{const b=foot[i+1];if(b)hallWall(set,a,b,min(elevation(...a),elevation(...b))-.6,F+3.6,i===6?'#bccac7':white,6)});
  [...flat,[451.3,-548.2]].forEach((a,i,all)=>{
    const b=all[i+1];if(!b)return;const f=northWall(a,b),n=[6,1,2,2,2,7,0][i],h=f.l/2;hallWall(set,a,b,F+3.5,Y,i===6?'#bccac7':white,6);if(i===6)return;
    k.box(f,-h-.05,h+.05,-.05,.1,F+3.45,F+4.35,red);k.box(f,-h-.05,h+.05,-.3,.08,Y-.05,Y+.12,'#f4f2ea');
    // Windows in red frames. The straight wall to the west has a second row under them and a slit above, as seen from the air.
    const glaze=(u,y,w,h)=>{k.poly(f,[[u-w/2,.05,y],[u+w/2,.05,y],[u+w/2,.05,y+h],[u-w/2,.05,y+h]],steel);k.poly(f,[[u-w/2+.12,.07,y+.12],[u+w/2-.12,.07,y+.12],[u+w/2-.12,.07,y+h-.12],[u-w/2+.12,.07,y+h-.12]],'#3d5568')};
    for(let j=0;j<n;j++)glaze((j+.5-n/2)*2*h/n,F+5.8,1.45,1.45);if(i===5)for(let j=0;j<5;j++)glaze((j-2)*3.4,F+1.2,1.7,1.1);
  });
  skyTint.set('#cfccc3');roofFace(trimSet,[[506.3,F+3.5,-553],[490.4,F+3.5,-547.5],[489.8,F+3.5,-549.2],[505.7,F+3.5,-554.7]],skyTint);roofFace(trimSet,[[490.4,F+3.5,-547.5],[488.1,F+3.5,-545.8],[486.8,F+3.5,-547],[489.8,F+3.5,-549.2]],skyTint);roofFace(trimSet,[[488.1,F+3.5,-545.8],[485.5,F+3.5,-540.8],[484.5,F+3.5,-541.3],[486.8,F+3.5,-547]],skyTint);roofFace(trimSet,[[485.5,F+3.5,-540.8],[482.8,F+3.5,-537.2],[484.5,F+3.5,-541.3]],skyTint);
  const lower=[...flat,[451.3,-548.2],[468.5,-554.2],[472,-544.3],[504.9,-555.6]];capRoof(set,lower,Y-.1,'#50555c');
  skyWall([[505.7,-554.7],[489.8,-549.2],[486.8,-547],[484.5,-541.3],[482.8,-537.2],[478.8,-534.5],[458.4,-527.8],[451.3,-548.2],[468.5,-554.2],[472,-544.3],[504.9,-555.6]],low,Y-.1,name);
  for(let i=0;i<3;i++){const [a,b]=[flat[i],flat[i+1]],[c,d]=[foot[i],foot[i+1]];k.over([a,b,d,c],F+3.45,Y-.1)}
  // Red doors with a light over them, and the name in dark letters.
  const D=pizzitolaDoor,w=axes(D.x,D.z,D.ux,D.uz),f=(u,v)=>w(u,v),y=elevation(...f(0,-1.6)),q=(u0,u1,y0,y1,v,c)=>k.poly(f,[[u0,v,y0],[u1,v,y0],[u1,v,y1],[u0,v,y1]],c);
  q(-1.95,1.95,y-.1,y+3.3,-1.73,'#8f302b');for(const u of [-1.42,-.48,.48,1.42]){q(u-.33,u+.33,y+.3,y+2.35,-1.7,'#33424c');q(u-.4,u+.4,y+2.6,y+3.15,-1.7,'#33424c')}
  for(const s of [-1,1])k.box(f,s*.12-.03,s*.12+.03,-1.72,-1.62,y+.95,y+1.4,'#2b2a2e');
  k.sign(f,.6,F+8.8,10.4,.62,1040,62,letter('PIZZITOLA  MEMORIAL  SPORTS  CENTER','#35343a',white,'Gill Sans,Arial,sans-serif',44),.06);
  // The skylight: a quarter of a barrel of glass with red ribs, against the wall of the gym. A round tower ends it.
  const n=5,glass=['#c9dbe0','#dce8ea'],arc=j=>[-.35-2.75*(1-cos(j/n*PI/2)),Y+2.6*sin(j/n*PI/2)];
  for(let i=0;i<12;i++){const u=-5.3+i*1.2;for(let j=0;j<n;j++){const [v,h]=arc(j),[V,H]=arc(j+1);k.poly(f,[[u,v,h],[u+1.2,v,h],[u+1.2,V,H],[u,V,H]],glass[j%2]);k.poly(f,[[u-.05,v+.03,h],[u+.05,v+.03,h],[u+.05,V+.03,H+.03],[u-.05,V+.03,H+.03]],red)}}
  k.poly(f,[[-5.3,-3.1,Y],[-5.3,-.35,Y],...Array.from({length:n},(_,j)=>[-5.3,...arc(j+1)])],glass[0]);
  lathe(trimSet,505.1,-555,[[1.35,Y-.1],[1.35,top+.75],[0,top+.76]],14,[white]);
  // The gym's roof is a white tent, folded from a ridge along the middle to three peaks on either side.
  const a=pairsOf(pizzitolaHigh),l=hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),at=axes(a[0][0],a[0][1],(a[1][0]-a[0][0])/l,(a[1][1]-a[0][1])/l),deep=36.6,T=top+.7,R=(u,v,y)=>{const [x,z]=at(u,v);return [x,T+y,z]},tri=(p,c)=>{skyTint.set(c);roofFace(trimSet,p.map(t=>R(...t)),skyTint)},step=(l-1)/4,W=13,m=deep/2;
  const eave=v=>Array.from({length:9},(_,i)=>[.5+i*step/2,v,i%2?0:i&&i<8?1.5:0]),ridge=u=>[clamp(u,W,l-W),m,3.4];
  for(const v of [.4,deep]){const e=eave(v);for(let i=0;i<8;i++){const p=[e[i],e[i+1],ridge(e[i+1][0]),ridge(e[i][0])];tri(v<1?p:p.reverse(),i%2?'#f3f2ee':'#dfe0e2');for(const s of [0])tri([[e[i][0],v,-.1],[e[i+1][0],v,-.1],e[i+1],e[i]],'#e6e5e0')}}
  tri([[.5,.4,0],[W,m,3.4],[.5,deep,0]],'#dfe0e2');tri([[l-.5,.4,0],[l-.5,deep,0],[l-W,m,3.4]],'#f3f2ee');
  skyWall(oblong(at,6,l-6,9,deep-9),low,T+2,name);
  hall.porch={...D,y,floor:y};kept.push([497,-545.6,4]);
}
// Meehan Auditorium's front towards the quad, after a photograph of 2023: broad steps, red doors and windows between white piers
// with a thin canopy between them, and a drum of white panels with the name.
const meehanDoor={x:421.9,z:-501.1,ux:.933,uz:-.359,nx:.359,nz:.933,l:17,mid:0};
function meehanFront(w){
  const set=hallSurface(w.x,w.z),trimSet=surface(chunkAt(w.x,w.z),'roof'),k=northKit({set,trimSet,name:w.name,trim:'#8e2f2a'}),white='#f0ede5',block='#dcd8ce',red='#8e2f2a',dark='#2e3a44',F=9.3,top=w.base+w.h;
  const drum=[[430,-505.3],[429.6,-504.8],[425.5,-502.7],[419,-500.2],[414.2,-499.2],[412.8,-499.4],[412.1,-499.9],[411.8,-500.9],[411.6,-504.4]],side=[[437.5,-517.5],[432.9,-513.5],[435.2,-511.1],[434.5,-510],[430.1,-506.7]];
  for(const line of [drum,side])line.forEach((a,i)=>{const b=line[i+1];if(!b)return;const f=northWall(a,b),g=(u,v)=>f(u,v+.03);hallWall(set,g(f.l/2,0),g(-f.l/2,0),min(elevation(...a),elevation(...b))-.4,line===drum?F+4.7:top,block,4)});
  // Along the front, from its west end: the place `s` metres on and `v` out, on a line that bends smoothly.
  const line=[[412.8,-499.4],[414.2,-499.2],[419,-500.2],[425.5,-502.7],[429.6,-504.8],[430,-505.3]],out=line.map((p,i)=>{const a=line[max(0,i-1)],b=line[min(5,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),len=[0];for(let i=0;i<5;i++)len.push(len[i]+hypot(line[i+1][0]-line[i][0],line[i+1][1]-line[i][1]));
  const at=(s,v)=>{let i=0;while(i<4&&s>len[i+1])i++;const t=(s-len[i])/(len[i+1]-len[i]),n=[0,1].map(j=>lerp(out[i][j],out[i+1][j],t)),m=hypot(...n);return [0,1].map(j=>lerp(line[i][j],line[i+1][j],t)+n[j]/m*v)};
  const flat=(s,S,y,Y,v,c)=>{for(const [a,b] of [[s,(s+S)/2],[(s+S)/2,S]]){const [x,z]=at(a,v),[X,Z]=at(b,v);skyTint.set(c);roofFace(trimSet,[[x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z]],skyTint)}};
  const ring=(v,V,y,Y,c,n=9)=>{for(let i=0;i<n;i++){const s=i/n*len[5],S=(i+1)/n*len[5];prism(trimSet,[at(s,v),at(S,v),at(S,V),at(s,V)],y,Y,c)}};
  // Doors and the windows over them, in groups between piers.
  for(const [s,S,n] of [[2.7,4.4,1],[5.2,12.6,4],[13.3,15,1]]){
    const d=(S-s)/n;
    for(let i=0;i<n;i++){const u=s+i*d;flat(u,u+d,F,F+2.8,.1,red);flat(u,u+d,F+3.15,F+4.7,.1,red);for(const j of [0,1])flat(u+d*(.08+j*.46),u+d*(.46+j*.46),F+.2,F+2.6,.13,dark);for(const j of [0,1])for(const m of [0,1])flat(u+d*(.07+j*.45),u+d*(.48+j*.45),F+3.25+m*.72,F+3.88+m*.72,.13,'#4c606d')}
  }
  for(const s of [2.45,4.8,12.95,15.25])flat(s-.24,s+.24,F,F+4.7,.16,white);
  ring(-.2,1.5,F+2.82,F+3.15,white);for(let i=0;i<6;i++)k.over([at(i*len[5]/6,.05),at((i+1)*len[5]/6,.05),at((i+1)*len[5]/6,1.5),at(i*len[5]/6,1.5)],F+2.8,F+3.15);
  // The drum, with the joints of its panels.
  moulding(trimSet,drum,F+4.7,F+8.2,.45,white);
  for(let s=1.2;s<len[5]-.6;s+=1.85)flat(s-.025,s+.025,F+4.7,F+8.2,.5,'#b9b5aa');flat(.4,len[5]-.4,F+6.35,F+6.4,.5,'#b9b5aa');
  const word=(t,s,y,w)=>{const [x,z]=at(s,.53),[X,Z]=at(s,1.53),g=group(campus,x,0,z,atan2(X-x,Z-z));g.userData.base=0;sheetPlane(g,sheetFace(round(w*100),62,letter(t,'#4b4a4c',white,'Gill Sans,Arial,sans-serif',50)),0,y,0,w,.62)};
  word('GEORGE  V.',3.6,F+7.35,2.7);word('MEEHAN',7.4,F+7.35,2.2);word('AUDITORIUM',11.3,F+7.35,3.1);word('BROWN',6.9,F+5.75,1.7);word('UNIVERSITY',10.6,F+5.75,2.8);
  for(const s of [1.3,16.6]){flat(s-.28,s+.28,F+.9,F+2.4,.08,'#232226');flat(s-.12,s+.12,F+1.1,F+2.2,.1,'#e9e5dc')}
  // A landing and four steps along the whole front.
  const low=F-1.5;for(let i=0;i<5;i++){const v=i?2.1+(i-1)*.36:-.1,V=2.1+i*.36,y=F-i*.16;for(let j=0;j<6;j++){const s=j*len[5]/6,S=(j+1)*len[5]/6;k.step([at(s,v),at(S,v),at(S,V),at(s,V)],low,y,i?'#b7b0a2':'#c3beb2')}}
  for(const s of [.5,4.8,8.9,12.95,17.2]){const p=clamp(s,.2,len[5]-.2),[a,b]=at(p,0),[c,d]=at(p,1),f=axes(a,b,d-b,a-c);handrail(trimSet,f,0,2.05,F,3.6,F-.64)}
  // A low wall for plants goes on to the east.
  const wing=axes(431.2,-502.5,.8,-.6);prism(trimSet,oblong(wing,0,5.4,-.2,.2),low,F-.15,'#c8c2b6');solidPart(oblong(wing,0,5.4,-.2,.2),low,F-.15-low);
  // Glass blocks under the rim of the dome, either side of the front.
  const p=pairsOf(w.poly);eachEdge(p,(a,b)=>{const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,l=hypot(b[0]-a[0],b[1]-a[1]);if(z<-532||l<2.5||x>411&&x<436.5)return;wallPanel(trimSet,a,b,top-1.75,top-.75,'#b9b2a4',.04);const n=max(1,round(l/2));for(let i=0;i<n;i++){const c=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];wallPanel(trimSet,c((i+.06)/n),c((i+.94)/n),top-1.65,top-.85,'#8fa3a8',.07)}});
  const D=meehanDoor,g=group(campus,D.x,0,D.z,atan2(D.nx,D.nz));g.userData.base=F;markDoor(g,8,3.6,0);D.y=D.floor=F;kept.push([D.x+D.nx*5,D.z+D.nz*5,4]);
}
// The Central Heating Plant's flat dark roof carries a long low room and a cooling tower, as seen from the air in 2025 and 2026; no stack stands over it.
function heatingPlantRoof(hall){
  const {trimSet,top,wall,name}=hall,at=axes(551.2,-597.5,.945,-.327),room=oblong(at,-2.6,2.6,-9.5,9.5);prism(trimSet,room,top,top+2.8,'#6a6e73');skyWall(room,wall.base,top+2.8,name);
  const c=axes(555.8,-583.2,.945,-.327),tower=oblong(c,-3.4,3.4,-3.6,3.6);prism(trimSet,tower,top,top+3.6,'#8b9092');skyWall(tower,wall.base,top+3.6,name);for(const v of [-1.7,1.7])lathe(trimSet,...c(0,v),[[1.35,top+3.6],[1.35,top+4.2],[1.1,top+4.2],[1.1,top+3.7],[0,top+3.7]],12,['#a9aeae','#3b3f42']);
  for(const [x,z] of [[537,-603],[540.4,-593],[545,-582]])lathe(trimSet,x,z,[[.7,top],[.7,top+1.3],[0,top+1.4]],10,['#7c8084']);
}
