// The furniture of the campus: benches and lamps, the loose chairs and tables of the Main Green, and what stands along
// the walks and streets (bins, emergency phones, bike stands, hydrants, signs, meters, …).
//
// Every kind is one shape, made of the pieces of folk.js at its real size in metres and then stretched by `scale`,
// because Bruno, at 2.3 m, makes real furniture look like a doll's. One BatchedMesh draws all of them, so the whole
// campus's furniture is one draw call and one for its shadows, and a chair can move or be put away at any time.
// Sizes and their sources stand beside each kind. What no photograph or map shows is marked "guess".
const furniture={kinds:new Map(),items:[],mesh:null,cleared:null,x:Infinity,z:0};
// What a point of a shape is, besides its colour: glowing (the pane of a lamp, a blue light, an amber signal), snow that
// lies there in winter only, or painted in the item's own colour.
const PLAIN=0,WARM=1,BLUE=2,AMBER=3,SNOW=4,DYED=5;
const furnitureNight={value:0},furnitureSnow={value:0},furnitureTime={value:0};
// One material for the one mesh of everything, and one like it for lamps that come and go with a stage: a material that
// serves both kinds of mesh is set up anew each time it changes hands.
const furnitureMat=persistent('#ffffff',{vertexColors:true}),stageMat=persistent('#ffffff',{vertexColors:true});
furnitureMat.onBeforeCompile=stageMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{dark:furnitureNight,snowy:furnitureSnow,ticks:furnitureTime});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float part;uniform float dark,snowy,ticks;varying vec3 vShine;')
    .replace('#include <color_vertex>',`vColor=color;
      #ifdef USE_BATCHING_COLOR
        if(part>4.5)vColor*=getBatchingColor(getIndirectIndex(gl_DrawID));
      #endif
      vShine=part>.5&&part<1.5?vec3(1.,.838,.503)*mix(.32,1.8,dark):part>1.5&&part<2.5?vec3(.05,.2,1.)*mix(.5,1.9,dark):part>2.5&&part<3.5?vec3(1.,.42,.04)*mix(.5,1.5,dark)*step(.5,fract(ticks*.9)):vec3(0.);`)
    .replace('#include <begin_vertex>','#include <begin_vertex>\nif(part>3.5&&part<4.5&&snowy<.5)transformed=vec3(0.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vShine;')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vShine;');
};
class Joinery extends Figure{
  constructor(){super(4)}
  paint(p,color,part=PLAIN){return this.add(p,[...tintLinear.set(color).toArray(),part])}
  shape(k){
    const g=this.geometry(),n=this.more.length/4,c=new Float32Array(n*3),s=new Float32Array(n);
    for(let i=0;i<n;i++){c.set(this.more.slice(i*4,i*4+3),i*3);s[i]=this.more[i*4+3]}
    g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('part',new T.BufferAttribute(s,1));g.scale(k,k,k);return g;
  }
}
const board=(w,h,d,x,y,z,rx=0,ry=0,rz=0)=>put(crate(w,h,d),x,y,z,rx,ry,rz);
const post=(x,z,y0,y1,r,rt=r,n=7)=>put(tube([[y0,r],[y1,rt]],n),x,0,z);
const metal='#2a2c30',steel='#b9bcbb',snowWhite='#fbfdff';
// `make(f,fine)` builds the shape; the plain one serves from `near` metres on, and beyond `far` there is none.
// `wall` is what stops Bruno: width, depth and height. `seats` are places to sit: across, forward, turn, height, lean.
function kind(name,{scale=1,near=0,far=130,wall=null,shadow=null,seats=[],make}){furniture.kinds.set(name,{name,scale,near,far,wall,shadow,seats,make,id:[]})}

// ---------- To sit on
// The chairs of the Main Green are Adirondack chairs of recycled plastic, flat and modern: four broad slats that fan out
// a little, a low seat that slopes back, wide flat arms and side boards that run back to the ground. Photographs of
// December 2021, March 2025 and January 2026 show them. Sizes: Loll Designs' four-slat Adirondack, .85 m high, .77 wide, .88 deep.
kind('adirondack',{scale:1.2,near:34,far:150,wall:[.84,.86,.62],shadow:[1.5,1.5],seats:[[0,.02,0,.3,-.36]],make(f,fine){
  const slope=.29,seatY=z=>.225+(z-.1)*Math.tan(slope);
  if(fine)for(let i=0;i<5;i++){const z=.35-i*.092;f.paint(board(.53,.024,.082,0,seatY(z),z,-slope),'#ffffff',DYED)}
  else f.paint(board(.53,.024,.45,0,seatY(.17),.17,-slope),'#ffffff',DYED);
  f.paint(board(.53,.13,.026,0,.235,.4,-.08),'#ececec',DYED);
  // Four slats, a little shorter to the sides, that part towards the top.
  for(let i=0;i<4;i++){
    const u=i-1.5,long=.74-.035*abs(u);
    f.paint(board(.128,long,.024,u*.1435+u*.012,.13+long/2*cos(.43),-.055-long/2*sin(.43),-.43,0,-u*.052),i%3?'#ffffff':'#f3f3f3',DYED);
  }
  if(fine)for(const y of [.24,.62])f.paint(board(.5,.06,.022,0,y,-.105-(y-.13)*.46,-.43),'#d8d8d8',DYED);
  for(const s of [-1,1]){
    f.paint(board(.028,.115,.95,s*.281,.165,-.02,-.29),'#e2e2e2',DYED);
    f.paint(board(.03,.53,.135,s*.312,.265,.3,.03),'#e8e8e8',DYED);
    f.paint(board(.135,.026,.76,s*.338,.543,.03,-.02),'#ffffff',DYED);
    f.paint(board(.12,.034,.68,s*.338,.572,.04,-.02),snowWhite,SNOW);
  }
  f.paint(board(.49,.06,.4,0,.27,.16,-slope),snowWhite,SNOW);f.paint(board(.5,.03,.035,0,.812,-.375),snowWhite,SNOW);
}});
// Stacking armchairs with a net back, like Nardi's Net: .8 m high, .61 wide, seat .45. Photographs of 2021 to 2026.
kind('netchair',{scale:1.17,near:30,far:140,wall:[.64,.62,.6],shadow:[1.2,1.2],seats:[[0,.03,0,.47,0]],make(f,fine){
  f.paint(put(tube([[.43,.235,.225],[.465,.25,.24]],fine?14:8,4),0,0,.02),'#ffffff',DYED);
  for(const s of [-1,1]){
    // Front leg, arm and back leg in one bent bar.
    f.paint(cord([[s*.27,-.02,.29],[s*.265,.45,.25],[s*.275,.63,.2],[s*.28,.655,.08],[s*.262,.665,-.14],[s*.25,.6,-.24],[s*.285,-.02,-.33]],fine?.021:.024,fine?6:4,1),'#f0f0f0',DYED);
  }
  // The back: a curved frame with ribs across and up, open between them.
  const at=(u,y)=>[u*.255,y,-.2-(y-.46)*.2-.075*(1-u*u)];
  for(const y of fine?[.5,.57,.64,.71]:[.55,.68])f.paint(cord([-1,-.5,0,.5,1].map(u=>at(u,y)),.0125,4,.7),'#ededed',DYED);
  f.paint(cord([-1,-.92,-.5,0,.5,.92,1].map((u,i)=>at(u,i%6?.8:.66)),.02,fine?6:4),'#ffffff',DYED);
  for(let i=0,n=fine?8:4;i<n;i++){const u=-.9+i*1.8/(n-1);f.paint(cord([at(u,.45),at(u,.62),at(u,.795)],.012,4),'#f4f4f4',DYED)}
  f.paint(put(tube([[0,.225],[.05,.2]],10,3),0,.468,.02),snowWhite,SNOW);
}});
// The black iron armchairs of the Faunce terrace, with a crossed back. Photographs of brown.edu. .86 m high.
kind('ironchair',{scale:1.17,near:30,far:130,wall:[.62,.6,.6],shadow:[1.2,1.2],seats:[[0,.03,0,.46,0]],make(f,fine){
  const n=fine?6:4;
  f.paint(put(tube([[.43,.225],[.455,.225]],fine?16:8),0,0,.02),metal);
  if(fine)f.paint(put(hoop(.225,.017,18,5),0,.44,.02,PI/2),'#3a3c41');
  for(const s of [-1,1]){
    f.paint(cord([[s*.25,-.02,.27],[s*.2,.2,.21],[s*.2,.44,.2]],.016,n),metal);
    f.paint(cord([[s*.24,-.02,-.28],[s*.19,.4,-.19],[s*.2,.72,-.25],[s*.13,.85,-.28],[0,.885,-.285]],.018,n),metal);
    f.paint(cord([[s*.2,.63,-.235],[s*.27,.67,-.05],[s*.275,.66,.12],[s*.25,.58,.2],[s*.2,.45,.18]],.016,n),metal);
    f.paint(bar([s*.185,.5,-.215],[-s*.14,.83,-.275],.01,.01,4),metal);
  }
  f.paint(put(tube([[0,.21],[.05,.19]],10),0,.458,.02),snowWhite,SNOW);
}});
// Brown's benches: cast-iron ends with scrolled arms, taupe boards, a small plaque (Wikimedia Commons, "Bench Maria
// Teresa Otoya, Brown University"). A bench of this pattern is 1.83 m long, .86 high, with its seat at .43.
kind('bench',{scale:1.16,near:42,far:170,wall:[2.2,.85,.82],shadow:[3.1,1.75],seats:[[-.48,.06,0,.455,0],[.48,.06,0,.455,0]],make(f,fine){
  const wood=['#9a765a','#8f6d53','#a07c5f'],long=1.86;
  for(let i=0;i<3;i++)f.paint(board(long,.04,.128,0,.43-.012*i,.2-i*.142,-.06),wood[i]);
  for(let i=0;i<(fine?4:2);i++){const h=fine?.085:.19,y=.525+i*(fine?.105:.21);f.paint(board(long,h,.03,0,y,-.23-(y-.45)*.27,-.26),wood[(i+1)%3])}
  if(fine)f.paint(board(.13,.05,.012,0,.84,-.316,-.26),'#c79a4c');
  for(const s of [-1,1]){
    const x=s*.86;
    if(fine){
      f.paint(cord([[x,-.03,.33],[x,.03,.3],[x,.2,.2],[x,.38,.24],[x,.44,.28]],[.03,.024,.024,.026,.022],6),metal);
      f.paint(cord([[x,-.03,-.36],[x,.03,-.33],[x,.2,-.2],[x,.4,-.2],[x,.62,-.29],[x,.88,-.36]],[.03,.024,.024,.026,.024,.02],6),metal);
      f.paint(cord([[x,.2,.2],[x,.28,.02],[x,.2,-.2]],.02,5),metal);
      // The arm rolls over at its front end.
      f.paint(cord([[x,.6,-.27],[x,.655,-.1],[x,.65,.12],[x,.655,.25],[x,.61,.31],[x,.565,.27],[x,.59,.225]],[.022,.025,.027,.027,.024,.02,.014],6),metal);
      f.paint(cord([[x,.44,.26],[x,.55,.2],[x,.64,.13]],.018,5),metal);
    }else{
      f.paint(bar([x,-.03,.3],[x,.44,.25],.026,.026,4),metal);f.paint(bar([x,-.03,-.34],[x,.44,-.2],.026,.026,4),metal);
      f.paint(bar([x,.42,-.2],[x,.88,-.36],.024,.024,4),metal);f.paint(bar([x,.62,-.28],[x,.64,.3],.026,.026,4),metal);
    }
  }
  f.paint(bar([-.86,.2,-.02],[.86,.2,-.02],.011,.011,4),metal);
  f.paint(board(1.74,.055,.4,0,.478,.06,-.05),snowWhite,SNOW);f.paint(board(1.84,.04,.05,0,.9,-.36),snowWhite,SNOW);
}});

// ---------- Tables
// The iron tables of the green: a mesh top on four legs that curve in and out again. .74 m high, .92 across (guess).
kind('irontable',{scale:1.12,near:32,far:140,wall:[.7,.7,.74],shadow:[1.5,1.5],make(f,fine){
  f.paint(tube([[.715,.44],[.722,.46],[.742,.46]],fine?20:10),metal);
  if(fine)for(const r of [.15,.3,.44])f.paint(put(hoop(r,.007,18,4),0,.744,0,PI/2),'#4a4c51');
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2,s=sin(a),c=cos(a),at=(r,y)=>[s*r,y,c*r];f.paint(cord([at(.35,.72),at(.2,.6),at(.1,.38),at(.17,.17),at(.36,.03),at(.41,-.03)],.017,fine?6:4),metal)}
  if(fine)f.paint(put(hoop(.115,.011,14,5),0,.38,0,PI/2),metal);
  f.paint(tube([[.744,.44],[.8,.42]],12),snowWhite,SNOW);
}});
// A pale round top on one leg and a flat foot: photographs of 2025 and 2026.
kind('pedestal',{scale:1.12,near:32,far:140,wall:[.6,.6,.735],shadow:[1.4,1.4],make(f,fine){
  f.paint(tube([[.7,.39],[.708,.41],[.735,.41]],fine?20:10),'#e9e4d8');
  f.paint(tube([[-.02,.27],[.02,.27],[.045,.05],[.7,.035]],fine?14:7),metal);if(fine)f.paint(board(.5,.03,.05,0,.69,0),metal);
  f.paint(tube([[.737,.39],[.79,.37]],12),snowWhite,SNOW);
}});
// A café table for the terraces, with a parasol 2.6 m across, two paper cups and a book.
kind('parasol',{scale:1.12,near:50,far:190,wall:[.75,.75,2.5],shadow:[2.6,2.6],make(f,fine){
  furniture.kinds.get('irontable').make(f,fine);
  f.paint(tube([[.0,.26],[.05,.26],[.07,.05]],12),metal);f.paint(post(0,0,.05,2.5,.024),'#d9d3c5');
  // Eight cloth panels, with a valance that hangs from their edge.
  const n=8,r=1.3,at=[[0,2.52,0]],tri=[],rim=[];
  for(let i=0;i<n;i++){const a=i*TAU/n;at.push([sin(a)*r,2.1,cos(a)*r])}
  for(let i=0;i<n;i++)tri.push([0,1+i,1+(i+1)%n]);
  for(let i=0;i<n;i++){f.paint(makePiece([at[0],at[1+i],at[1+(i+1)%n]],[[0,1,2]]),i%2?'#ffffff':'#ededed',DYED);f.paint(makePiece([[0,2.47,0],at[1+i],at[1+(i+1)%n]],[[0,2,1]]),'#c9c9c9',DYED);
    const b=at[1+i],c=at[1+(i+1)%n],low=p=>[p[0],p[1]-.15,p[2]];
    f.paint(makePiece([b,c,low(c),low(b)],[[0,2,1],[0,3,2]]),i%2?'#fff5e2':'#f1e6d0');f.paint(makePiece([b,c,low(c),low(b)],[[0,1,2],[0,2,3]]),'#e2d8c5');
    if(fine)f.paint(bar([0,2.3,0],[(b[0])*.96,2.09,(b[2])*.96],.009,.009,4),'#b5ad9d');
  }
  f.paint(put(orb(.045,.06,.045,8,5),0,2.56,0),'#d8d1c2');
  for(const [x,z] of [[.24,.1],[-.2,.18]]){f.paint(put(tube([[.744,.032],[.86,.044]],8),x,0,z),'#f7f2e6');f.paint(put(tube([[.857,.048],[.876,.044]],8),x,0,z),'#8e1f22')}
  f.paint(board(.17,.03,.23,-.12,.76,-.19,0,.5),'#26507a');f.paint(tube([[2.535,.1],[2.6,.05]],8),snowWhite,SNOW);
}});
// A picnic table: 1.83 m long, .76 high, benches at .45.
const picnicTable=(wood,frame)=>(f,fine)=>{
  if(fine)for(let i=0;i<5;i++)f.paint(board(1.83,.04,.135,0,.745,-.29+i*.145),wood[i%3]);else f.paint(board(1.83,.04,.72,0,.745,0),wood[0]);
  for(const s of [-1,1]){
    for(let i=0;i<(fine?2:1);i++)f.paint(board(1.83,.04,fine?.135:.28,0,.45,s*(fine?.61+i*.145:.68)),wood[i]);
    f.paint(board(.05,.09,1.5,s*.62,.4,0),frame);f.paint(board(.05,.08,.7,s*.62,.69,0),frame);
    for(const t of [-1,1])f.paint(board(.05,.88,.1,s*.655,.34,t*.4,t*-.5),frame);
  }
  f.paint(board(1.76,.05,.66,0,.79,0),snowWhite,SNOW);for(const s of [-1,1])f.paint(board(1.76,.045,.24,0,.49,s*.68),snowWhite,SNOW);
};
kind('picnic',{scale:1.14,near:38,far:150,wall:[1.7,1.35,.78],shadow:[2.9,2.6],seats:[[-.45,.68,PI,.47,0],[.45,.68,PI,.47,0],[-.45,-.68,0,.47,0],[.45,-.68,0,.47,0]],make:picnicTable(['#a97b50','#9c7048','#b28458'],'#8a6340')});
// The black steel ones on the terrace of the Sciences Library, too high up to sit down at.
kind('steeltable',{...furniture.kinds.get('picnic'),seats:[],make:picnicTable(['#33363b','#2b2e33','#3a3e43'],'#24272b')});

// What stands on the raised terrace of the Graduate Center: round steel tables with four seats of one piece, and plastic armchairs.
kind('ringtable',{scale:1.1,near:38,far:150,wall:[1.5,1.5,.76],shadow:[2.4,2.4],make(f,fine){
  f.paint(tube([[.71,.5],[.72,.53],[.75,.53]],fine?18:9),'#35383d');f.paint(tube([[-.02,.3],[.03,.3],[.05,.05],[.71,.05]],fine?12:6),'#26282c');
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2,s=sin(a),c=cos(a);f.paint(cord([[s*.05,.25,c*.05],[s*.5,.2,c*.5],[s*.8,.42,c*.8]],.025,fine?6:4),'#26282c');f.paint(board(.62,.04,.28,s*.84,.45,c*.84,0,a),'#35383d')}
  f.paint(tube([[.752,.5],[.8,.48]],12),snowWhite,SNOW);
}});
kind('deckchair',{...furniture.kinds.get('adirondack'),seats:[]});

// ---------- Light
// The lamps of the greens: a fluted black post on a broad foot and a tapered lantern with pale panes. Beside a bench and a
// doorway in a photograph of March 2025 they are about 4.4 m high.
const lampHigh=5.02,lampLight=4.42;
kind('lamp',{scale:1.12,near:60,far:330,wall:[.34,.34,4.54],shadow:[1.5,1.5],make(f,fine){
  const n=fine?10:6;
  f.paint(tube([[-.4,.2],[.1,.2],[.13,.17],[.3,.165],[.34,.13],[.62,.115],[.78,.085],[.84,.1],[.9,.075]],n),metal);
  f.paint(tube([[.88,.066],[3.32,.045],[3.36,.075],[3.42,.075],[3.47,.05],[3.6,.052],[3.68,.16],[3.72,.16]],n),metal);
  if(fine){
    for(let i=0;i<8;i++){const a=i*TAU/8;f.paint(bar([sin(a)*.064,.95,cos(a)*.064],[sin(a)*.044,3.3,cos(a)*.044],.01,.008,3),'#3b3e44')}
    f.paint(put(hoop(.1,.012,12,5),0,.84,0,PI/2),'#a9843f');f.paint(bar([-.3,3.3,0],[.3,3.3,0],.014,.014,5),metal);
  }
  // The lantern: six panes that widen upwards, bars between them, a stepped roof and a finial.
  f.paint(tube([[3.72,.145],[4.2,.262]],6),'#ffe9ae',WARM);
  for(let i=0;i<6;i++){const a=i*TAU/6,s=sin(a),c=cos(a);f.paint(bar([s*.155,3.7,c*.155],[s*.278,4.22,c*.278],.016,.016,4),metal)}
  f.paint(tube([[4.19,.29],[4.23,.33],[4.27,.32],[4.36,.2],[4.38,.12],[4.42,.11],[4.47,.035],[4.5,.05],[4.53,.035],[4.56,.008]],fine?12:6),metal);
  f.paint(tube([[4.27,.3],[4.38,.17],[4.4,.1]],8),snowWhite,SNOW);
}});
// Brown's emergency phones: a pale square tower with two blue lamps at its head, EMERGENCY down its front and the
// phone at hand height. Photograph and text: publicsafety.brown.edu. About 2.9 m beside the person at the phone.
kind('phone',{scale:1.06,near:46,far:190,wall:[.42,.42,2.9],shadow:[1.2,1.2],make(f,fine){
  const pale='#dcdcd2';
  f.paint(tube([[-.3,.26],[.06,.26],[.08,.2]],4,2),'#a3a199');
  f.paint(board(.3,2.05,.3,0,1.1,0),pale);f.paint(board(.33,.12,.33,0,2.83,0),pale);f.paint(board(.33,.05,.33,0,2.14,0),'#c4c4ba');
  for(const x of [-1,1])for(const z of [-1,1])f.paint(board(.035,.64,.035,x*.145,2.46,z*.145),pale);
  for(const y of [2.32,2.6])f.paint(put(tube([[-.115,.1],[-.1,.12],[.1,.12],[.115,.1]],fine?12:7,3),0,y,0),'#2f61ff',BLUE);
  if(fine){
    f.paint(board(.24,.36,.02,0,1.22,.156),'#b6b8b4');f.paint(put(tube([[0,.03],[.025,.028]],10),0,1.13,.166,PI/2),'#c5202a');
    f.paint(board(.09,.075,.02,.045,1.26,.165),'#33363a');f.paint(board(.09,.012,.02,-.05,1.31,.165),'#c5202a');f.paint(board(.012,.09,.02,-.05,1.31,.165),'#c5202a');
  }
  f.paint(board(.34,.05,.34,0,2.91,0),snowWhite,SNOW);
}});

// ---------- Along the walks
// The solar compactors that Brown put up in pairs in 2016, trash and recycling (brown.edu, "Bigbelly"). 1.27 m high,
// .66 wide, .7 deep each.
function bigbelly(f,fine,x,recycles){
  const shell='#303236',side=[[-.33,0],[.35,0],[.35,.98],[.2,1.24],[-.33,1.3]],at=[],tri=[];
  // The side view, .64 m thick: the front leans back at the top and the lid falls towards it.
  for(const u of [-.315,.315])for(const [z,y] of side)at.push([x+u,y,z]);
  for(let i=0;i<5;i++){const j=(i+1)%5;f.paint(makePiece([at[i],at[j],at[5+j],at[5+i]],[[0,2,1],[0,3,2]]),i===3?'#3f4247':shell)}
  f.paint(makePiece(at.slice(0,5),[[0,1,2],[0,2,3],[0,3,4]]),shell);f.paint(makePiece(at.slice(5),[[0,2,1],[0,3,2],[0,4,3]]),shell);
  f.paint(board(.64,.06,.7,x,.0,.01),'#1f2023');
  // The hopper, a poster of what goes in, and the sign of its kind.
  f.paint(board(.46,.15,.03,x,1.075,.285,-.52),'#17181a');f.paint(board(.4,.03,.05,x,1.03,.335,-.52),'#8d9094');
  f.paint(board(.44,.62,.014,x,.6,.357),'#f3efe2');f.paint(board(.4,.09,.016,x,.845,.359),recycles?'#2c6a4c':'#5b3b2c');
  if(fine){
    for(let i=0;i<6;i++)f.paint(board(.13,.1,.016,x-.1+i%2*.2,.72-floor(i/2)*.17,.359),recycles?['#3b78a8','#c9b48a','#7ba05b'][i%3]:['#d2993a','#b9b5a8','#a2362f'][i%3]);
    const s=x<0?-1:1,X=x+s*.319;
    if(recycles)for(let i=0;i<3;i++){const a=i*TAU/3,p=t=>[X,.86+.12*cos(a+t),.02+.12*sin(a+t)];f.paint(bar(p(.25),p(1.75),.011,.011,4),'#e9e7de');f.paint(bar(p(1.75),[X,.86+.075*cos(a+1.35),.02+.075*sin(a+1.35)],.011,.011,4),'#e9e7de')}
    else{f.paint(put(tube([[0,.05],[.12,.066]],6,4),X,.76,.1,0,0,0,.12,1,1),'#e9e7de');f.paint(put(orb(.02,.026,.026,6,4),X,.99,-.06),'#e9e7de');f.paint(bar([X,.95,-.06],[X,.82,-.05],.014,.014,4),'#e9e7de');f.paint(bar([X,.92,-.05],[X,.92,.06],.009,.009,4),'#e9e7de');for(const t of [-1,1])f.paint(bar([X,.82,-.05],[X,.7,-.05+t*.035],.01,.01,4),'#e9e7de')}
  }
  f.paint(board(.56,.05,.5,x,1.32,-.06,.09),snowWhite,SNOW);
}
kind('bins',{scale:1.08,near:36,far:150,wall:[1.3,.72,1.3],shadow:[2.1,1.5],make(f,fine){bigbelly(f,fine,-.325,false);bigbelly(f,fine,.325,true)}});
// A litter basket of the city's: steel bars, a lid with a hole and a band with its word. About .95 m (guess).
kind('basket',{scale:1.1,near:34,far:120,wall:[.56,.56,.95],shadow:[1.1,1.1],make(f,fine){
  f.paint(tube([[.03,.2],[.05,.225],[.8,.265]],fine?14:8),'#22302a');f.paint(tube([[.8,.29],[.85,.29],[.93,.2],[.94,.13]],fine?14:8),'#2e3f37');
  f.paint(tube([[.935,.13],[.945,.125]],10),'#0f1412');f.paint(tube([[.52,.262],[.64,.268]],fine?14:8),'#d9d2bd');
  if(fine)for(let i=0;i<14;i++){const a=i*TAU/14;f.paint(bar([sin(a)*.232,.04,cos(a)*.232],[sin(a)*.275,.82,cos(a)*.275],.012,.012,3),'#3a4c43')}
  f.paint(tube([[.86,.27],[.95,.17]],10),snowWhite,SNOW);
}});
// Steel hoops for bicycles, .85 m high, as beside the halls of the Main Green, with a few bicycles locked to them.
function bicycle(f,fine,x,z,turn,color,lean=0){
  const q=p=>put(p,x,0,z,0,turn,lean),n=fine?18:9;
  for(const w of [-.52,.52]){f.paint(q(put(hoop(.325,.02,n,fine?5:3),0,.345,w,0,PI/2)),'#242326');if(fine)for(let i=0;i<4;i++)f.paint(q(put(crate(.006,.62,.006),0,.345,w,i*PI/4)),'#bdbab2')}
  const t=(a,b,r,c=color)=>f.paint(q(bar(a,b,r,r,fine?5:3)),c);
  t([0,.345,-.52],[0,.32,-.05],.014);t([0,.32,-.05],[0,.8,.34],.02);t([0,.32,-.05],[0,.9,-.21],.018);t([0,.8,-.18],[0,.82,.34],.018);t([0,.345,-.52],[0,.8,-.18],.012);
  t([0,.345,.52],[0,.97,.31],.018,'#3a3a3e');t([-.24,1,.27],[.24,1,.27],.015,'#2b2b2e');
  f.paint(q(put(orb(.07,.035,.13,8,4),0,.93,-.23)),'#2b2320');if(fine){f.paint(q(put(hoop(.085,.012,12,4),.03,.32,-.05,0,PI/2)),'#8c8a86');t([-.09,.23,-.05],[.09,.41,-.05],.01,'#55555a')}
}
function hoops(f,fine,n){for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.8;f.paint(cord([[x,-.05,-.27],[x,.72,-.27],[x,.84,-.2],[x,.86,0],[x,.84,.2],[x,.72,.27],[x,-.05,.27]],.026,fine?7:4),steel);f.paint(cord([[x,-.02,-.27],[x,.02,-.27]],.05,6),steel)}}
kind('stand',{scale:1.08,near:36,far:130,wall:[1.95,1.1,1],shadow:[2.7,2],make(f,fine){hoops(f,fine,3);bicycle(f,fine,-.7,.02,.03,'#9f2a2c',.05);bicycle(f,fine,.12,-.05,PI-.04,'#2f6f78',-.06)}});
kind('stand2',{scale:1.08,near:36,far:130,wall:[1.95,1.1,1],shadow:[2.7,2],make(f,fine){hoops(f,fine,3);bicycle(f,fine,-.9,-.04,PI+.05,'#e2ded2',-.05);bicycle(f,fine,-.7,.05,.02,'#33456b',.06);bicycle(f,fine,.9,0,.05,'#d99a2b',-.05)}});
// Single hoops one behind another, as before Smith-Buonanno Hall.
kind('hoopline',{near:36,far:130,wall:[2.9,.4,.9],shadow:[3,.7],make(f,fine){for(let i=0;i<4;i++){const x=(i-1.5)*.76;f.paint(cord([[x-.24,-.05,0],[x-.24,.66,0],[x-.16,.8,0],[x,.85,0],[x+.16,.8,0],[x+.24,.66,0],[x+.24,-.05,0]],.028,fine?7:4),steel)}}});
kind('stand0',{scale:1.08,near:36,far:130,wall:[1.75,.6,.9],shadow:[2.3,1.4],make(f,fine){hoops(f,fine,3)}});
// Green with a yellow bonnet, like the hydrant outside the fence in Brown's own photograph of the compactors. .78 m high.
kind('hydrant',{scale:1.14,near:32,far:110,wall:[.36,.36,.79],shadow:[.95,.95],make(f,fine){
  const n=fine?12:7,green='#2f5546',cap='#e6b935';
  f.paint(tube([[-.1,.15],[.04,.15],[.05,.115],[.09,.105],[.5,.1],[.52,.125],[.56,.125]],n),green);
  f.paint(tube([[.56,.12],[.6,.12],[.68,.095],[.73,.05],[.74,.032],[.79,.03]],n),cap);
  for(const [x,z,r,l] of [[1,0,.05,.17],[-1,0,.05,.17],[0,1,.068,.19]]){
    const a=atan2(x,z);f.paint(put(tube([[.08,r*.8],[l-.05,r*.8],[l-.045,r*1.15],[l,r*1.1],[l+.012,r*.5]],fine?10:6),0,.44,0,PI/2,a,0),green);
    if(fine)f.paint(put(crate(.03,.03,.03),x*(l+.02),.44,z*(l+.02)),'#24463a');
  }
  f.paint(tube([[.7,.085],[.77,.05]],8),snowWhite,SNOW);
}});
// The letter box of the United States Postal Service: 1.27 m high, .53 wide.
kind('mailbox',{scale:1.08,near:34,far:130,wall:[.56,.56,1.24],shadow:[1.2,1.2],make(f,fine){
  const blue='#23509a',k=fine?10:5,at=[],tri=[];
  for(let i=0;i<=k;i++){const a=PI*i/k;for(const x of [-.265,.265])at.push([x,.97+.27*sin(a),-.27*cos(a)])}
  for(let i=0;i<k;i++){const a=i*2;tri.push([a,a+2,a+3],[a,a+3,a+1])}
  f.paint(makePiece(at,tri),'#2b5cae');for(const s of [0,1]){const p=at.filter((_,i)=>i%2===s);f.paint(makePiece(p,p.slice(2).map((_,i)=>s?[0,i+1,i+2]:[0,i+2,i+1])),blue)}
  f.paint(board(.53,.82,.54,0,.57,0),blue);for(const x of [-1,1])for(const z of [-1,1])f.paint(board(.04,.22,.04,x*.23,.08,z*.23),'#1b3d77');
  f.paint(board(.46,.03,.02,0,1.07,.255,-.4),'#16315f');f.paint(board(.36,.2,.01,0,.66,.274),'#f4f1e8');f.paint(board(.36,.035,.012,0,.8,.276),'#c5202a');f.paint(board(.2,.05,.012,.02,.67,.277),blue);
  f.paint(board(.45,.05,.3,0,1.26,0),snowWhite,SNOW);
}});
// Bollards of the walks: black iron, about 1 m.
kind('bollard',{scale:1.06,near:30,far:110,wall:[.26,.26,1],shadow:[.7,.7],make(f,fine){
  f.paint(tube([[-.2,.11],[.08,.11],[.1,.08],[.78,.075],[.8,.095],[.85,.095],[.88,.07],[.95,.04],[.97,.01]],fine?12:7),metal);f.paint(tube([[.66,.079],[.72,.079]],fine?12:7),'#d8cfb6');
}});
// Posts of black rubber with two white bands, that keep cars from the kerb. Along Prospect Terrace since 2025, 36 inches.
kind('flexpost',{scale:1.06,near:30,far:120,wall:[.16,.16,.92],shadow:[.5,.5],make(f,fine){
  const n=fine?8:5;f.paint(tube([[-.2,.13],[.02,.13],[.07,.05],[.9,.045],[.92,.01]],n),metal);for(const y of [.68,.8])f.paint(tube([[y,.049],[y+.07,.049]],n),'#e9e7e1');
}});
// A concrete bowl with the season's plants, about .6 m high and .95 across (guess).
kind('planter',{scale:1.1,near:36,far:130,wall:[.95,.95,.72],shadow:[1.7,1.7],make(f,fine){
  f.paint(tube([[0,.3],[.06,.3],[.1,.26],[.5,.46],[.58,.48],[.6,.42]],fine?16:8),'#b9b1a1');f.paint(tube([[.56,.42],[.6,.36]],8),'#4c3a2c');
  const r=penRandom(41);
  for(let i=0;i<(fine?16:6);i++){const a=r()*TAU,d=r()*.33,s=.07+r()*.08;f.paint(put(orb(s,s*1.15,s,6,4),sin(a)*d,.66+r()*.14,cos(a)*d),['#5f7f3a','#6f8f45','#c2452f','#d79a35','#8c2d4a'][floor(r()*5)])}
  f.paint(tube([[.7,.4],[.86,.3],[.92,.1]],10),snowWhite,SNOW);
}});

// ---------- At the kerb
// Stop signs are .76 m across and hang 2.13 m clear (MUTCD).
kind('stop',{scale:1.06,near:60,far:170,wall:[.16,.16,2.9],shadow:[.7,.7],make(f){
  f.paint(post(0,-.03,-.3,2.95,.03,.03,6),'#8d918f');
  const octagon=(r,z,c)=>f.paint(put(tube([[-.008,r],[.008,r]],8),0,2.55,z,PI/2,PI/8,0),c);
  octagon(.42,0,'#f4f0e6');octagon(.385,.006,'#b8202a');octagon(.42,-.012,'#9fa3a2');
}});
// A bus stop of RIPTA's: a plate .3 by .46 m at 2.1 m, with the timetable below (guess for its colours).
kind('busstop',{scale:1.08,near:60,far:170,wall:[.16,.16,2.7],shadow:[.7,.7],make(f,fine){
  f.paint(post(0,-.03,-.3,2.72,.028,.028,6),'#8d918f');f.paint(board(.36,.56,.02,0,2.4,.006),'#f3efe4');f.paint(board(.36,.2,.024,0,2.58,.006),'#1d4f8c');
  f.paint(board(.2,.09,.026,0,2.35,.006),'#1d4f8c');f.paint(board(.14,.035,.028,0,2.37,.006),'#cfe0ee');for(const s of [-1,1])f.paint(put(tube([[-.014,.022],[.014,.022]],8),s*.06,2.3,.006,PI/2),'#1c1d20');
  f.paint(board(.24,.32,.02,0,1.4,.006),'#e8e3d4');if(fine)for(let i=0;i<5;i++)f.paint(board(.19,.014,.024,0,1.5-i*.05,.006),i?'#8b8779':'#b8202a');
}});
// The pay stations of Thayer Street, 1.75 m: a black case in steel cheeks with a blue P (photograph of May 2026).
kind('meter',{scale:1.04,near:30,far:120,wall:[.42,.46,1.72],shadow:[.9,.9],make(f,fine){
  f.paint(board(.36,.12,.36,0,.04,0),'#26282b');f.paint(board(.4,1.36,.42,0,.76,0),'#8f969a');f.paint(board(.33,1.3,.445,0,.77,0),'#1f2124');f.paint(board(.4,.2,.42,0,1.54,0),'#aab0b2');f.paint(board(.32,.08,.34,0,1.67,0),'#b9bfc1');
  for(const s of [-1,1]){f.paint(board(.012,.21,.21,s*.203,1.5,0),'#2456a8');f.paint(board(.014,.2,.26,s*.202,1.22,0),'#e9e7e0')}
  if(fine){f.paint(board(.2,.13,.01,0,1.36,.226),'#a8c7b4');f.paint(board(.16,.05,.01,0,1.18,.226),'#d9d5c8')}
}});
// A signal on a corner: a post of 3.5 m with heads .34 by 1 m, as at crossings with walk signals. Traffic here only gives
// way, so they flash amber.
kind('signal',{scale:1.06,near:80,far:260,wall:[.3,.3,3.6],shadow:[1.1,1.1],make(f,fine){
  f.paint(tube([[-.3,.16],[.25,.15],[.3,.075],[3.5,.06],[3.56,.03]],fine?10:6),'#3a4a42');
  for(const [x,z,a] of [[0,.2,0],[-.2,0,-PI/2]]){
    const q=p=>put(p,x,0,z,0,a);
    f.paint(q(board(.31,.98,.18,0,2.95,.05)),'#e0a92e');f.paint(q(board(.44,1.12,.02,0,2.95,-.04)),'#23262a');
    for(const [i,c] of [[1,'#5a2020'],[0,'#ffb52b'],[-1,'#1f4a35']]){
      f.paint(q(put(tube([[0,.095],[.02,.09]],fine?12:7),0,2.95+i*.3,.14,PI/2)),c,i?PLAIN:AMBER);
      if(fine)f.paint(q(cord([-1,-.6,0,.6,1].map(t=>[.11*sin(t*1.5),2.95+i*.3+.11*cos(t*1.5),.21]),.024,4,2.6)),'#c08f24');
    }
  }
  f.paint(board(.26,.34,.12,.17,2.05,.1),'#23262a');f.paint(board(.17,.2,.02,.17,2.06,.162),'#8a4b1c');f.paint(put(tube([[0,.03],[.03,.026]],8),0,1.1,.07,PI/2),'#d8d4c8');f.paint(board(.12,.2,.03,0,1.13,.06),'#e0a92e');
}});
// A newspaper box, 1.2 m (guess).
kind('newsbox',{scale:1.06,near:30,far:100,wall:[.5,.46,1.2],shadow:[1,1],make(f){
  f.paint(board(.46,.66,.42,0,.82,0),'#ffffff',DYED);f.paint(board(.5,.05,.46,0,1.17,0),'#e0e0e0',DYED);f.paint(board(.36,.36,.02,0,.93,.215),'#28333b');f.paint(board(.3,.3,.02,0,.91,.222),'#efe9d8');f.paint(board(.26,.04,.02,0,1.02,.228),'#2c2a28');
  for(const s of [-1,1])f.paint(board(.04,.5,.36,s*.18,.24,0),'#5a5d60');f.paint(board(.42,.05,.4,0,1.21,0),snowWhite,SNOW);
}});
// A board for posters between two posts, 2.1 m (guess, the map only says that boards stand here).
kind('notices',{scale:1.06,near:40,far:130,wall:[1.5,.3,2.1],shadow:[2,1],make(f,fine){
  for(const s of [-1,1])f.paint(board(.09,2.2,.09,s*.7,.95,0),'#4a3024');f.paint(board(1.4,.95,.07,0,1.42,0),'#5a3b2b');f.paint(board(1.72,.06,.36,0,2.06,0),'#3b2a22');
  const r=penRandom(9);
  for(const s of [-1,1]){f.paint(board(1.28,.83,.02,0,1.42,s*.036),'#c79c68');if(fine)for(let i=0;i<9;i++)f.paint(board(.2+r()*.08,.26+r()*.08,.012,-.48+i%5*.24+r()*.04,1.62-floor(i/5)*.38+r()*.05,s*.052,0,0,(r()-.5)*.16),['#f4efe0','#b8322e','#2f6c74','#e2b13c','#efe3c4','#4d6b3c'][floor(r()*6)])}
  f.paint(board(1.6,.06,.3,0,2.11,0),snowWhite,SNOW);
}});
// A manhole cover, .66 m across.
kind('manhole',{near:26,far:60,make(f,fine){
  f.paint(tube([[-.05,.37],[.012,.37]],fine?20:10),'#57524d');f.paint(tube([[.0,.33],[.02,.33]],fine?20:10),'#3f3c39');
  if(fine)for(const r of [.1,.2,.29])f.paint(put(hoop(r,.008,16,3),0,.021,0,PI/2),'#5d5853');
}});

// ---------- Setting it out
const plainDye=new T.Color('#ffffff');
// Put a thing on the campus: at x,z, facing `yaw`. Its wall and contact shadow come with it. `more` may name a colour, or a
// parent other than the campus, which shows and hides it.
function furnish(name,x,z,yaw=0,{dye=null,parent=campus,y=0,lay=false,wall=true}={}){
  const k=furniture.kinds.get(name),item={k,x,z,yaw,dye,y,lay,parent,out:true,id:-1};
  if(parent!==campus){mesh(group(parent,x,0,z,yaw),shapeOf(k,true),stageMat,0,0,0);return item}
  if(k.shadow&&!lay)shade(group(campus,x,0,z,yaw),0,0,...k.shadow);
  if(k.wall&&wall){
    const [w,d,h]=k.wall.map(v=>v*k.scale),c=abs(cos(yaw)),s=abs(sin(yaw));
    item.wall=block(x,z,c*w+s*d,c*d+s*w,h);
  }
  furniture.items.push(item);return item;
}
const shapes=new Map();
function shapeOf(k,fine){
  const key=k.name+(fine?'+':'');
  if(!shapes.has(key)){const f=new Joinery();k.make(f,fine);shapes.set(key,f.shape(k.scale))}
  return shapes.get(key);
}
const standM=new T.Matrix4(),standQ=new T.Quaternion(),leanQ=new T.Quaternion(),standV=V(),standS=V(1,1,1),standAxis=V(0,1,0),standN=V();
// Where a thing stands. Loose chairs and tables follow the slope of the lawn.
function standAt(i){
  standQ.setFromAxisAngle(standAxis,i.yaw);
  if(i.lay)standQ.premultiply(leanQ.setFromUnitVectors(standAxis,groundNormal(i.x,i.z,.6,standN)));
  return standM.compose(standV.set(i.x,elevation(i.x,i.z)+i.y,i.z),standQ,standS);
}
// One mesh of everything that has been set out. It is drawn item by item: see tendFurniture().
function buildFurniture(){
  const used=[...new Set(furniture.items.map(i=>i.k))],geos=used.flatMap(k=>k.near?[shapeOf(k,true),shapeOf(k,false)]:[shapeOf(k,true)]);
  let v=0,n=0;for(const g of geos){v+=g.attributes.position.count;n+=g.index.count}
  const m=furniture.mesh=new T.BatchedMesh(furniture.items.length,v,n,furnitureMat);
  m.sortObjects=m.frustumCulled=m.matrixAutoUpdate=false;
  m.castShadow=m.receiveShadow=true;m.customDepthMaterial=furnitureShade;
  for(const k of used)k.id=(k.near?[true,false]:[true]).map(fine=>m.addGeometry(shapeOf(k,fine)));
  for(const i of furniture.items){i.id=m.addInstance(i.k.id[0]);m.setMatrixAt(i.id,standAt(i));m.setColorAt(i.id,i.dye?tint.set(i.dye):plainDye);m.setVisibleAt(i.id,false)}
  m.colorTexture=m._colorsTexture; // three.js reads this name to see whether the shader still fits: compare cityPart().
  scene.add(m);
}
// The snow and the panes cast no shadow of their own shape worth having, but the snow must not cast one in summer.
const furnitureShade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
furnitureShade.onBeforeCompile=s=>{
  s.uniforms.snowy=furnitureSnow;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float part;uniform float snowy;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nif(part>3.5&&part<4.5&&snowy<.5)transformed=vec3(0.);');
};
// What is near enough is drawn, and what is close by in full. updateDetail() calls this as Bruno moves about.
function tendFurniture(){
  const m=furniture.mesh;if(!m)return;
  const reach={Low:.7,High:1.5}[detailLevel()]??1.15,{x,z}=player,high=player.y>20?.6:1;
  for(const i of furniture.items){
    const d=hypot(i.x-x,i.z-z),k=i.k,show=i.out&&d<k.far*reach;
    m.setVisibleAt(i.id,show);
    if(show&&k.near)m.setGeometryIdAt(i.id,k.id[d<k.near*reach*high?0:1]);
  }
}

// ---------- The Main Green's chairs
// How students leave them: [kind, x, z, the way it faces, colour]. Photographs of March 2025 show about fourteen
// Adirondack chairs and six tables with armchairs between Faunce, Sayles and the flagpole, alone, in pairs and half
// circles. Charcoal and cardinal red are the colours they had in January 2026. The places here are free inventions in
// that manner, off the walks, the disc players' lawn and the view west from the middle of the green.
const charcoal='#3d3f45',cardinal='#b5202c',mustard='#e0a631',bottle='#2f5f49',paleNet='#ece8dc';
const greenSet=()=>{
  const A='adirondack',N='netchair',I='ironchair',out=[];
  // A group round a point: each chair by its distance, its direction and how far it is turned away from the middle.
  const round=(x,z,list,table)=>{if(table)out.push([table,x,z,.4]);for(const [k,r,a,off,c] of list)out.push([k,x+sin(a)*r,z+cos(a)*r,a+PI+off,c])};
  // North of the middle.
  round(-4.6,-12.2,[[A,1.5,2.7,.18,charcoal],[A,1.55,-2.3,-.1,cardinal],[A,1.7,.1,.3,charcoal]]);
  out.push([A,6.2,-9.3,2.5,cardinal],[A,7.6,-9.9,2.25,charcoal]);
  round(13.2,-13.4,[[N,1.12,.9,.1,charcoal],[N,1.2,3,-.25,mustard],[N,1.15,-1.2,.2,charcoal]],'pedestal');
  out.push([A,-15.4,-14.6,.9,charcoal]);
  // The lawn before Sayles and the way to the south.
  round(13.8,8.3,[[N,1.15,.3,-.1,bottle],[N,1.2,1.9,.2,charcoal],[N,1.5,-2,.6,charcoal],[N,1.15,3.6,0,mustard]],'irontable');
  out.push([A,5.4,12.6,-2.4,charcoal],[A,6.7,13.6,-2.75,cardinal],[A,-1.2,9.4,-1.9,cardinal],[N,20.3,3.7,-1.2,paleNet]);
  // Before the steps of Faunce.
  round(8.4,-36,[[N,1.12,-.5,.1,charcoal],[N,1.18,1.7,-.2,charcoal],[N,1.12,3.2,.15,mustard]],'irontable');
  round(3.8,-41.2,[[I,1.12,.4,0],[I,1.15,2.5,.2],[I,1.4,-1.7,-.4]],'pedestal');
  out.push([A,-13.2,-34.6,2.2,charcoal],[A,-14.4,-33.2,1.7,charcoal],[A,5.4,-30.6,.4,cardinal],[N,-6.6,-44.9,.8,bottle]);
  // The southern lawns, towards the flagpole.
  round(-15.6,46.2,[[A,1.5,1.2,.1,charcoal],[A,1.6,2.9,-.2,cardinal],[A,1.55,-.6,.15,charcoal]]);
  round(1.4,37.2,[[N,1.12,.2,.1,mustard],[N,1.15,2.2,-.15,charcoal]],'irontable');
  round(17.4,46.8,[[N,1.15,-.9,.1,charcoal],[N,1.2,.9,0,bottle],[N,1.45,2.9,.4,charcoal]],'pedestal');
  out.push([A,-6.2,58.6,-2.6,cardinal],[A,-4.8,59.2,-2.95,charcoal],[A,12.6,33.4,1.1,charcoal]);
  return out;
};
const loose=[]; // The chairs and tables that can be moved and are put away for events.
function setLoose(name,x,z,yaw,dye){const i=furnish(name,x,z,yaw,{dye,lay:true});i.loose=true;i.vx=i.vz=i.turn=0;i.away=false;if(i.wall)i.wall.item=i;loose.push(i);return i}
function furnishGreen(){
  for(const [name,x,z,yaw,dye] of greenSet())if(standsFree(x,z,.6,.2))setLoose(name,x,z,yaw,dye);
  // Tables and chairs also stand on the lawn of the Watson Institute (Her Campus, autumn 2020). Their places are guesses.
  for(const [x,z] of [[241.5,206],[246.5,211.5]])if(standsFree(x,z,1.7,.2)){setLoose('irontable',x,z,.3);for(const [a,off] of [[.6,.1],[2.7,-.2],[-1.6,.15]])setLoose('ironchair',x+sin(a)*1.15,z+cos(a)*1.15,a+PI+off)}
}

// ---------- Everything else: what the map marks, and what belongs beside it
// Room to put a thing of radius r down: off the walks and streets, clear of walls, doors, arrivals and other furniture.
// Routes, runs and passers-by follow the middle of the walks and streets. Nothing stands within a cart's reach
// of that line, and nothing at a kerb within that of someone on foot.
function routeFree(x,z,r,street){waysNear(x,z);return !onWay.list.some(s=>segmentGap(x,z,s.slice(0,4))<(street?.8:1.32)+r)}
// The statues and memorials keep a clear ring: x, z and its radius. So does the raised terrace with its stairs at 203, 324.
const statueRings=[[39.5,-51.1,4.2],[33.6,-51.2,4.2],[-1.2,-37.4,3.4],[-24.9,22.1,2.4],[56.9,-50.8,3.6],[-70.7,-51,5],[-121.2,-24.6,2.2],[103.5,2,3.4],[139.4,136.4,2.6],[128.6,-119,5.4],[-72.9,145.4,3.2],
  [-15.6,136.6,3],[195.6,-14,3],[134.9,-67.6,2.9],[268.5,-17.5,2.8],[303.5,-38,2.6],[351.4,1,3.4],[89.9,-328,2],[443.8,-427.9,5],[196,323.7,2.5],[206,321,9.5]];
const ringFree=(x,z,r)=>!statueRings.some(p=>hypot(p[0]-x,p[1]-z)<p[2]+r);
function standsFree(x,z,r,way=.15,street=false){
  return ringFree(x,z,r)&&!isBlocked(x,z,r)&&routeFree(x,z,r,street)&&!keptFree(x,z,r-.5)&&(street?gapTo(x,z,streetsNear(x,z,24))>r*.7:!onWay(x,z,r+way))&&!locations.some(p=>distance(p,{x,z})<1.8+r)
    &&!furniture.items.some(i=>i.k.wall&&!i.loose&&abs(i.x-x)<4&&abs(i.z-z)<4&&hypot(i.x-x,i.z-z)<r+max(i.k.wall[0],i.k.wall[1])*.5)
    &&!furniture.items.some(i=>i.k.name==='bench'&&hypot(i.x+sin(i.yaw)*1.4-x,i.z+cos(i.yaw)*1.4-z)<r+1.1)&&!people.some(p=>!p.bench&&!p.walks&&hypot(p.x-x,p.z-z)<r+.4)
    &&!beds.list.some(([X,Z])=>abs(X-x)<r+.2&&abs(Z-z)<r+.2); // Nor among the shrubs along the halls.
}
// The two marches through the gates weave across the lawns to either side of the walks.
const marchFree=(x,z,r)=>!Object.values(marches).some(({from,rings})=>rings.some((p,i)=>segmentGap(x,z,[...(i?rings[i-1]:from).slice(0,2),p[0],p[1]])<(abs(p[2]??0)+1.6+r)));
// The nearest free place, up to `reach` metres away.
function nearSpot(x,z,r,reach=4,way,street){
  for(let d=0;d<=reach;d+=.5)for(let i=0;i<(d?12:1);i++){const X=x+sin(i*TAU/12)*d,Z=z+cos(i*TAU/12)*d;if(standsFree(X,Z,r,way,street)&&marchFree(X,Z,r))return [X,Z]}
  return null;
}
// The way to the nearest walk or street, as a turn.
function facing(x,z,list){
  let best=Infinity,a=0;
  for(const [p,q,P,Q] of list){const dx=P-p,dz=Q-q,t=clamp(((x-p)*dx+(z-q)*dz)/(dx*dx+dz*dz||1),0,1),u=p+dx*t-x,v=q+dz*t-z,d=hypot(u,v);if(d<best&&d>.05){best=d;a=atan2(u,v)}}
  return a;
}
const waysNear=(x,z)=>{onWay(x,z,0);return onWay.list};
// Beside a street's kerb: the point nearest to x,z that lies `off` metres outside it, and the way to face the street.
function atKerb(x,z,off=.5){
  let best=Infinity,out=null;
  for(const [a,b,c,d,w] of streetsNear(x,z,24)){
    const dx=c-a,dz=d-b,l=hypot(dx,dz)||1,t=clamp(((x-a)*dx+(z-b)*dz)/l/l,0,1),X=a+dx*t,Z=b+dz*t,g=abs(hypot(X-x,Z-z)-w);
    if(g>=best)continue;best=g;const s=(x-X)*-dz+(z-Z)*dx>0?1:-1;out={x:X-dz/l*s*(w+off),z:Z+dx/l*s*(w+off),yaw:atan2(dz/l*s,-dx/l*s)};
  }
  return out;
}
const emergencyFace=()=>furnishCampus.phone??=sheetFace(40,300,(c,w,h)=>{c.fillStyle='#dcdcd2';c.fillRect(0,0,w,h);c.fillStyle='#33404f';c.font='bold 33px Arial';c.textAlign='center';[...'EMERGENCY'].forEach((s,i)=>c.fillText(s,w/2,32+i*32))});
const stopFace=()=>furnishCampus.stop??=sheetFace(128,56,(c,w,h)=>{c.fillStyle='#b8202a';c.fillRect(0,0,w,h);c.fillStyle='#fbf5e8';c.font='bold 52px Arial';c.textAlign='center';c.fillText('STOP',w/2,46)});
// Bins that the map marks as trash and recycling, or that stand at the gates and corners of the greens. Seventy
// compactors stand in pairs on the campus (Brown Daily Herald, April 2016): the places without a mark on the map are guesses.
const binSpots=[[250.2,-3.2],[154.7,127.2],[190.8,17.3],[-91,-18],[270.9,-45],
  [-24.4,-47.6],[24.6,-44.4],[-31.6,24.6],[23.4,22.8],[29.4,64],[-63,21],[-63,-23],[90,-12],[100,125],[131,148],[92,-398],[108,-376],[266,322],[452,-452],[486,-478],[131,-176],[352,6]];
const basketSpots=[[39.6,143.4],[228.6,-110.1],[228.4,-126.2],[267.7,165.9],[225.5,-152.7],[141,-108.3],[226,-196],[242,-232],[226,-268],[242,-306],[226,-344],[242,-388],[-442,40],[-446,-8],[-436,96],[-430,-150]];
function furnishCampus(){
  const each=(k,f)=>{const p=unpack(campusData.points[k]);for(let i=0;i<p.length;i+=2)f(p[i],p[i+1],i/2)},near=(x,z)=>x>-560&&x<560&&z<430;
  for(const [k,list,r] of [['bins',binSpots,.85],['basket',basketSpots,.4]])for(const [x,z] of list){
    const q=nearSpot(x,z,r,5,.12);if(q)furnish(k,...q,round(facing(...q,waysNear(...q))/(PI/2))*PI/2);
  }
  // Brown's emergency phones. The map has many of the two hundred; those on a building's wall step out in front of it.
  each('e',(x,z)=>{
    const q=nearSpot(x,z,.35,4,.1);if(!q)return;
    const a=round(facing(...q,waysNear(...q))/(PI/2))*PI/2;furnish('phone',...q,a);
    const g=group(campus,q[0],0,q[1],a);for(const t of [0,PI/2,-PI/2])sheetPlane(group(g,0,0,0,t),emergencyFace(),0,1.83,.165,.15,.85);
  });
  each('h',(x,z)=>{const q=nearSpot(x,z,.3,3,.1);if(q){const k=atKerb(...q);furnish('hydrant',...q,k?k.yaw:0)}});
  each('c',(x,z,i)=>{
    const q=nearSpot(x,z,1.35,4,.05)??nearSpot(x,z,.95,3,.05);if(!q)return;
    furnish(['stand','stand2','stand0'][i%7<3?0:i%7<5?1:2],...q,round(facing(...q,waysNear(...q))/(PI/2))*PI/2);
  });
  each('i',(x,z)=>{const q=nearSpot(x,z,1.2,4,.1);if(q)furnish('picnic',...q,round(facing(...q,waysNear(...q))/(PI/2))*PI/2)});
  each('o',(x,z)=>{if(standsFree(x,z,.2,-3)&&!keptFree(x,z,0))furnish('bollard',x,z)});
  each('u',(x,z)=>{const k=near(x,z)&&atKerb(x,z,.55);if(k&&hypot(k.x-x,k.z-z)<8&&standsFree(k.x,k.z,.2,0,true))furnish('busstop',k.x,k.z,k.yaw+PI/2)});
  // Stop signs stand at the right-hand kerb and look back along the street that has to stop.
  each('p',(x,z)=>{
    let best=null,d=3;
    for(const s of streetsNear(x,z,30)){const g=segmentGap(x,z,s.slice(0,4));if(g<d){d=g;best=s}}
    if(!best)return;
    const [a,b,c,e,w,road]=best,l=hypot(c-a,e-b)||1,others=streetsNear(x,z,30).filter(s=>s[5].name!==road.name);if(!others.length)return;
    let ux=(c-a)/l,uz=(e-b)/l;if(segmentGap(x+ux*6,z+uz*6,others.reduce((m,s)=>segmentGap(x,z,s)<segmentGap(x,z,m)?s:m))>segmentGap(x-ux*6,z-uz*6,others.reduce((m,s)=>segmentGap(x,z,s)<segmentGap(x,z,m)?s:m))){ux=-ux;uz=-uz}
    const X=x-uz*(w+.55),Z=z+ux*(w+.55);if(!standsFree(X,Z,.2,0,true))return;
    const yaw=atan2(-ux,-uz);furnish('stop',X,Z,yaw);sheetPlane(group(campus,X,0,Z,yaw),stopFace(),0,2.7,.02,.62,.27);
  });
  // Signals on two opposite corners of a crossing.
  const lit=[];
  each('s',(x,z)=>{
    if(!near(x,z)||lit.some(p=>hypot(p[0]-x,p[1]-z)<20))return;lit.push([x,z]);
    const list=streetsNear(x,z,30),found=[];
    for(let d=4;d<15&&found.length<2;d+=.8)for(let i=0;i<16&&found.length<2;i++){
      const a=(i+.5)*TAU/16,X=x+sin(a)*d,Z=z+cos(a)*d,g=gapTo(X,Z,list);
      if(g<.45||g>1.1||found.some(f=>hypot(f[0]-X,f[1]-Z)<9)||!standsFree(X,Z,.25,0,true))continue;
      found.push([X,Z]);furnish('signal',X,Z,atan2(x-X,z-Z)-PI/4);
    }
  });
  furnish('mailbox',...(nearSpot(239,-113.4,.4,4,0,true)??[239,-113.4]),-PI/2);
  for(const [x,z] of [[44.6,105.1],[17,-46],[-31.4,-29.5]]){const q=nearSpot(x,z,.8,5,.1);if(q)furnish('notices',...q,facing(...q,waysNear(...q)))}
  kerbThings();furnishGreen();
}
// Pay stations, planters and newspaper boxes along Thayer Street, and manhole covers in the streets around the campus.
function kerbThings(){
  {const q=nearSpot(239,-352,.3,4,0,true);if(q)furnish('meter',...q,-PI/2)} // The one by the fence of the lot at No. 279.
  for(const {name,p,w} of roads){
    const thayer=name==='Thayer Street',l=pathLength(p);
    if(thayer)for(let d=4,k=0,last=[-6,-3];d<l;d+=3.3,k++){
      const [x,z,X,Z]=slice(p,d,d+.5);if(X===undefined||z>-128||z<-432)continue;
      const u=hypot(X-x,Z-z)||1,s=k%2?1:-1,at=o=>[x-(Z-z)/u*s*(w/2+o),z+(X-x)/u*s*(w/2+o)],yaw=atan2((Z-z)*s,-(X-x)*s),[a,b]=at(.42);
      if(doors.some(e=>hypot(e.x-a,e.z-b)<2.6))continue;
      if(k%22===9){const q=at(.75);if(standsFree(...q,.55,0,true)){furnish('planter',...q,yaw);continue}}
      if(k%34===13){for(let n=0;n<3;n++){const q=[at(.62)[0]+(X-x)/u*n*.62,at(.62)[1]+(Z-z)/u*n*.62];if(standsFree(...q,.25,0,true))furnish('newsbox',...q,yaw+PI,{dye:['#b5202c','#2f5f8a','#e0a631'][n]})}continue}
      if(k-last[k%2]>=6)for(const m of [0,1.2,-1.2]){const A=a+(X-x)/u*m,B=b+(Z-z)/u*m;if(standsFree(A,B,.26,0,true)&&!lamps.some(q=>hypot(q.x-A,q.z-B)<1.4)&&!doors.some(e=>hypot(e.x-A,e.z-B)<2.2)){furnish('meter',A,B,yaw+PI);last[k%2]=k;break}}
    }
    if(['Thayer Street','Waterman Street','Angell Street','George Street','Prospect Street','Brown Street','Benevolent Street','College Street'].includes(name))
      for(let d=17,k=0;d<l;d+=46,k++){const [x,z,X,Z]=slice(p,d,d+.5);if(X===undefined||x<-340||x>340)continue;const u=hypot(X-x,Z-z)||1,o=(k%2?1:-1)*w*.17;furnish('manhole',x-(Z-z)/u*o,z+(X-x)/u*o,0,{lay:true})}
  }
}

// ---------- Moving and clearing
const seatAt=(i,[across,out,turned,h,lean])=>{const s=sin(i.yaw),c=cos(i.yaw),k=i.k.scale;return {x:i.x+(c*across+s*out)*k,z:i.z+(-s*across+c*out)*k,yaw:i.yaw+turned,h:h*k,lean,item:i}};
// The places to sit, for the people of the crowd and for Bruno. buildCrowd() calls this.
function countSeats(){
  for(const i of furniture.items){i.seats=i.k.seats.map(s=>seatAt(i,s));for(const s of i.seats){s.by=people.find(p=>p.bench&&!p.seat.item&&hypot(p.x-s.x,p.z-s.z)<.6)??null;if(s.by){s.by.stool=s;sitOn(s.by,s)}crowd.seats.push(s)}}
}
// Students who are there from the start, on some of the chairs. Their looks come from numbers of their own.
function seatStudents(){
  const r=penRandom(1764),random=(a=0,b=1)=>a+(b-a)*r();
  for(const i of loose)if(i.k.seats.length&&r()<.36){const s=seatAt(i,i.k.seats[0]);sitDown(s.x,s.z,s.yaw,studentLook(0,random))}
}
function sitOn(p,s){
  const deep=HIP*p.look.scale*sin(-(s.lean||0));
  Object.assign(p,{seat:s,role:'sit',x:s.x+sin(s.yaw)*(.05+deep),z:s.z+cos(s.yaw)*(.05+deep),yaw:s.yaw,tilt:s.lean||0});s.by=p;
  // A phone, an open book, a laptop, or nothing at all.
  p.prop=p.phone?0:p.nerve<.3?2:p.nerve<.58?3:0;
  s.mates=crowd.seats.filter(o=>o!==s&&hypot(o.x-s.x,o.z-s.z)<2.7);
}
function putLoose(i,x,z,yaw=i.yaw){
  const w=i.wall,a=floor(i.x/wallCell),b=floor(i.z/wallCell);
  i.x=x;i.z=z;i.yaw=yaw;
  if(w){
    const dx=x-w.x,dz=z-w.z;
    if(a!==floor(x/wallCell)||b!==floor(z/wallCell)||abs(dx)+abs(dz)>.8){
      for(const list of wallGrid.values()){const n=list.indexOf(w);if(n>=0)list.splice(n,1)}
      Object.assign(w,{x,z,l:w.l+dx,r:w.r+dx,n:w.n+dz,s:w.s+dz,base:elevation(x,z)});standWall(w);
    }else Object.assign(w,{x,z,l:w.l+dx,r:w.r+dx,n:w.n+dz,s:w.s+dz,base:elevation(x,z)});
  }
  i.seats?.forEach((s,n)=>{const {x,z,yaw}=seatAt(i,i.k.seats[n]);Object.assign(s,{x,z,yaw})});
  furniture.mesh.setMatrixAt(i.id,standAt(i));
}
// In the cold most of those who read outside stay in. Their chairs are free then, until spring.
const staysIn=p=>p.stool&&(p.stool.gone||p.stool.item.loose&&state.season==='Winter'&&p.nerve>.3||p.stool.by&&p.stool.by!==p);
const seatFree=s=>!s.gone&&(!s.by||s.by.stool===s&&!s.by.shown);
const seatTaken=i=>i.seats?.some(s=>!s.gone&&!seatFree(s));
// Room for a chair that slides to x,z. Walks stay free, so that the routes of the map are never closed.
function slidesTo(i,x,z){
  const h=i.wall.h;i.wall.h=-99;
  const free=!isBlocked(x,z,.42)&&!onWay(x,z,.5)&&!people.some(p=>p.shown&&!p.fall&&hypot(p.x-x,p.z-z)<.7);
  i.wall.h=h;return free;
}
// Bruno pushes an empty chair ahead of him, and a bicycle or a cart sends it skidding. Returns the share of his speed that is left.
function shove(dx,dz,dt,m){
  const v=hypot(dx,dz);if(v<.4||!dt||state.activity||player.y>.45||m>2)return 1;
  const ux=dx/v,uz=dz/v,x=player.x+ux*(v*dt+.05),z=player.z+uz*(v*dt+.05);let left=1;
  for(const i of loose){
    if(i.away||!i.wall||abs(i.x-x)>3||abs(i.z-z)>3||!touching(i.wall,x,z,radii[m]+.02))continue;
    const X=i.x-player.x,Z=i.z-player.z,ahead=X*ux+Z*uz,off=X*uz-Z*ux;if(ahead<=0||seatTaken(i))continue;
    const push=m?v*1.12:min(v,3.7),side=clamp(off*.7,-.5,.5);
    i.vx=(ux+uz*side)*push;i.vz=(uz-ux*side)*push;i.turn=clamp(-off*1.6,-1.4,1.4)*min(1,push*.3);
    if(slideLoose(i,dt)){left=min(left,m?1-min(.25,dt*2.2):push/v);if(state.time-(i.scraped??-9)>.28){i.scraped=state.time;note(150+90*(i.x*7%1),.11,0,'sawtooth',m?.03:.014);if(m)note(420,.07,0,'triangle',.05)}}
  }
  return left;
}
function slideLoose(i,dt){
  const x=i.x+i.vx*dt,z=i.z+i.vz*dt;
  if(!slidesTo(i,x,z)){i.vx=i.vz=i.turn=0;return false}
  putLoose(i,x,z,i.yaw+i.turn*dt);furniture.slid=state.time;return true;
}
// Events, runs and games have the green to themselves: the chairs are carried away, and come back when they are over.
const wantsGreen=()=>!!state.run||!!state.activity&&(state.activity.i>=0||state.activity.i===CLASS_PHOTO);
function strikeChairs(){
  const gone=wantsGreen();if(gone===furniture.cleared&&!furniture.late)return;
  furniture.cleared=gone;furniture.late=false;
  for(const i of loose){
    // A chair doesn't come back to a place where Bruno stands.
    const away=gone||i.away&&distance(i,player)<1.7;if(!gone&&away)furniture.late=true;
    if(away===i.away)continue;
    i.away=away;i.out=!away;if(i.wall)i.wall.h=away?-99:i.k.wall[2]*i.k.scale;
    for(const s of i.seats??[])s.gone=away;
  }
  if(state.sit&&state.sit.seat.gone)standUp(true);
  tendFurniture();shadeLoose();renderer.shadowMap.needsUpdate=true;
}
function tendChairs(dt){
  strikeChairs();furnitureTime.value=prefs.motion?state.time%4096:0;
  for(const i of loose)if(i.vx||i.vz){
    const v=hypot(i.vx,i.vz),left=max(0,v-dt*(v>4?11:19))/v;
    if(state.time-(furniture.slid??-9)>dt*.5||v>4)slideLoose(i,dt);
    i.vx*=left;i.vz*=left;i.turn*=left;if(!left)i.vx=i.vz=i.turn=0;furniture.settle=true;
  }
  if(furniture.settle){shadeLoose();renderer.shadowMap.needsUpdate=true;furniture.settle=loose.some(i=>i.vx||i.vz)}
}
// The soft shade under the loose chairs lies in the same mesh as that of the people.
function shadeLoose(){
  if(!crowd.shades)return;
  const a=crowd.shades.instanceMatrix.array,from=people.length+crowd.guests.length+dogCount;
  loose.forEach((i,n)=>{
    if(i.away){a.fill(0,(from+n)*16,(from+n+1)*16);return}
    const [w,d]=i.k.shadow;
    standQ.setFromAxisAngle(standAxis,i.yaw).premultiply(leanQ.setFromUnitVectors(standAxis,groundNormal(i.x,i.z,.6,standN)));
    standM.compose(standV.set(i.x,elevation(i.x,i.z)+.045,i.z),standQ.multiply(leanQ.setFromAxisAngle(standN.set(1,0,0),-PI/2)),standS.set(w,d,1)).toArray(a,(from+n)*16);standS.set(1,1,1);
  });
  crowd.shades.instanceMatrix.needsUpdate=true;
}

// ---------- Bruno sits down
// He takes any free chair or bench with the action key, leans back, and gets up as soon as he is asked to move.
function seatNear(){
  if(state.mode||!player.ground||player.y>.6||player.fall||state.run||state.bus||state.activity||state.sit||hail)return null;
  let best=1.75,found=null;
  for(const s of crowd.seats){
    if(!seatFree(s)||abs(s.x-player.x)>2||abs(s.z-player.z)>2)continue;
    const x=s.x-player.x,z=s.z-player.z,d=hypot(x,z)+.5*max(0,(x*sin(player.facing)+z*cos(player.facing))/(hypot(x,z)||1))+(sin(s.yaw)*-x+cos(s.yaw)*-z<-.3?.6:0);
    if(d<best){best=d;found=s}
  }
  return found;
}
// The prompt by the action key. Places, classmates and the bus come first.
function offerSeat(){
  const box=$('action');state.bench=state.near||state.classmate||state.hail?null:seatNear();
  const text=state.sit?'Stand up':state.bench?'Sit':'';
  if(!text){if($('sitDown')){box.hidden=true;box.innerHTML='';say('announce','')}return}
  const key={keyboard:'F',gamepad:'X'}[state.input],name=text+(key??'');
  if($('sitDown')?.dataset.name===name){box.hidden=false;return}
  box.hidden=false;say('announce',text+' ('+(key||'tap the button')+')');
  box.innerHTML='<button id="sitDown">'+icon('paw',19)+text+(key?' <kbd>'+key+'</kbd>':'')+'</button>';
  $('sitDown').dataset.name=name;$('sitDown').onclick=interact;
}
function useSeat(){
  if(state.sit){standUp();return true}
  const s=!state.near&&!state.classmate&&!state.activity&&!state.hail&&seatNear();if(!s)return false;
  const deep=.06,x=s.x+sin(s.yaw)*deep,z=s.z+cos(s.yaw)*deep;
  state.sit={seat:s,t:0,x:player.x,z:player.z,X:x,Z:z,from:player.facing};s.by=state.sit;state.wave=0;moving();
  Object.assign(player,{vx:0,vz:0,vY:0,speed:0,y:0});
  // The view comes round to his side, unless the player has just turned it.
  state.sit.yaw=s.yaw+PI;note(196,.14,.18,'triangle',.05);visibilityCache.x=Infinity;offerSeat();
  return true;
}
function standUp(quiet=false){
  const q=state.sit;if(!q)return;
  state.sit=null;q.seat.by=null;player.sat=state.time;
  if(quiet)return;
  // Up in front of the seat, or wherever there is room beside it.
  const {x,z,yaw}=q.seat;let to=null;
  for(let d=.85;d<2.6&&!to;d+=.25)for(const a of [0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4,PI]){const X=x+sin(yaw+a)*d,Z=z+cos(yaw+a)*d;if(!isBlocked(X,Z,.53,0)){to={x:X,z:Z};break}}
  Object.assign(player,to??openGround(x,z),{y:0,ground:true,vx:0,vz:0,vY:0,facing:yaw+PI});player.lift=.12;visibilityCache.x=Infinity;offerSeat();
}
// Called by walk(). Turning the view is fine; anything that means going somewhere gets him up.
function sitting(dt){
  const q=state.sit;
  if(q.seat.gone||state.mode||state.activity||state.run||hypot(player.x-(q.t<.4?player.x:q.X),player.z-(q.t<.4?player.z:q.Z))>.4){standUp(true);return false}
  if(pressed('KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown')||hypot(joystick.x,joystick.y)>.3){if(q.t>.35){standUp();return false}}
  state.yaw+=(pressed('ArrowLeft')-pressed('ArrowRight'))*dt*2;
  q.t+=dt;const k=prefs.motion?easeIn(clamp(q.t/.38,0,1)):1;
  Object.assign(player,{x:lerp(q.x,q.X,k),z:lerp(q.z,q.Z,k),y:0,speed:0,vx:0,vz:0,vY:0,ground:true,lift:0,facing:q.from+atan2(sin(q.seat.yaw+PI-q.from),cos(q.seat.yaw+PI-q.from))*k});
  return true;
}
// How a bear sits, for himself and for other players who sit still on a seat.
const sitPose=()=>state.sit&&{k:prefs.motion?easeIn(clamp(state.sit.t/.38,0,1)):1,h:state.sit.seat.h,lean:state.sit.seat.lean||0};
function seatUnder(x,z){for(const s of crowd.seats)if(!s.gone&&abs(s.x-x)<.16&&abs(s.z-z)<.16)return {k:1,h:s.h,lean:s.lean||0};return null}
function poseSeated(rig,{k,h,lean},t){
  const {body,head,arms,fores,legs,shins,trunk}=rig,low=lean<-.1,breath=.012*sin(t*1.6);
  // His hips on the seat, his back against the slats, the arms on the rests.
  body.position.y=lerp(0,h-.36,k);body.position.z=lerp(0,low?.02:.08,k);body.rotation.x=(low?.38:.05)*k;trunk.rotation.x=breath*k;
  head.rotation.x=lerp(0,low?-.16:.02,k)+breath;head.rotation.y=.22*sin(t*.37)*k;head.rotation.z=.04*sin(t*.61)*k;
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    legs[i].rotation.set(lerp(0,low?1.32:1.38,k),0,s*.16*k);shins[i].rotation.set(-(low?1.02:.98)*k,0,0);
    if(low){arms[i].rotation.set(.12*k,0,s*lerp(.163,.5,k));fores[i].rotation.set(lerp(.12,.95,k),0,-s*.12*k)}
    else{arms[i].rotation.set(.5*k,0,s*lerp(.163,.06,k));fores[i].rotation.set(lerp(.12,.62,k),0,-s*.1*k)}
  }
}
