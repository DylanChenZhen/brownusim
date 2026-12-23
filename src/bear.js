// Bruno: his shape, his clothes and his faces. His parts share one kind of material, a "suit" of sixteen colours, so
// another bear is the same shapes with other colours: the player, everybody met online, and each portrait has a rig of
// its own. What can be chosen is listed in looks for the wardrobe (wardrobe.js); a shape is made when it is first worn.
//
// His local +Z axis faces the camera from behind him, so his face looks along -Z.
const maroon='#ac1824',cream='#fff2d1',nose='#301f20';
// The colours of a suit. HUE leaves a point the colour it was made with; ACCENT does too, unless one was chosen.
const FUR=0,LIMB=1,EAR=2,MUZZLE=3,PAW=4,INNER=5,MARK=6,IRIS=7,NOSE=8,CLOTH=9,EDGE=10,SHOE1=11,CLOTH2=12,DEEP=13,ACCENT=14,HUE=15;
const tintLinear=new T.Color(),tintV=V();
class BearShape extends Figure{
  constructor(){super(4)}
  // A colour is one of the suit's, or any other with, perhaps, ACCENT.
  skin(p,color,slot=HUE){
    const c=typeof color==='number'?[0,0,0]:tintLinear.set(color).toArray();
    return this.add(p,[...c,typeof color==='number'?color:slot]);
  }
  // Take in another shape, moved, turned and stretched.
  join(g,...how){
    const base=this.pos.length/3,at=[],n=new T.Matrix3();
    for(let i=0;i<g.pos.length;i+=3)at.push(g.pos.slice(i,i+3));
    const p=put({at,tri:[]},...how);n.getNormalMatrix(placeM);
    p.at.forEach((o,i)=>{this.pos.push(...o);this.dir.push(...tintV.fromArray(g.dir,i*3).applyMatrix3(n).normalize().toArray())});
    this.more.push(...g.more);for(const i of g.index)this.index.push(base+i);
  }
  shape(){
    const g=this.geometry(),n=this.more.length/4,c=new Float32Array(n*3),s=new Float32Array(n);
    for(let i=0;i<n;i++){c.set(this.more.slice(i*4,i*4+3),i*3);s[i]=this.more[i*4+3]}
    g.setAttribute('tone',new T.BufferAttribute(c,3));g.setAttribute('slot',new T.BufferAttribute(s,1));return g;
  }
  // The same shape for the material of painted things.
  painted(){const g=this.geometry(),n=this.more.length/4;g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:n*3},(_,i)=>this.more[floor(i/3)*4+i%3]),3));return g}
}
function suitShader(shader){
  shader.uniforms.dye={value:this.dye};shader.uniforms.own={value:this.own};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 tone;attribute float slot;uniform vec3 dye[16];uniform vec2 own;varying vec3 vHue;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nint s=int(slot+.5);vHue=s==15||s==14&&own.x<.5?tone:dye[s];');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vHue;').replace('#include <color_fragment>','diffuseColor.rgb*=vHue;');
}
function suit(){
  const m=persistent('#ffffff');m.defines={MOVES:''};m.dye=Array.from({length:16},()=>new T.Color());m.own=new T.Vector2();m.onBeforeCompile=suitShader;return m;
}
const bearShapes=new Map();
const bearForm=(key,make)=>{
  if(!bearShapes.has(key)){const f=new BearShape();make(f);bearShapes.set(key,f.shape())}
  return bearShapes.get(key);
};
// A tuft of fur: a soft leaf that bends from a through b to a point at c.
const tuft=(a,b,c,r)=>{
  const at=[0,.2,.4,.6,.75,.87,.95,1],p=at.map(t=>a.map((v,i)=>(1-t)**2*v+2*t*(1-t)*(b[i]*1.5-(v+c[i])*.25)+t*t*c[i]));
  return cord(p,at.map(t=>max(.003,r*sqrt(1-t**2.2))),12,.62);
};
// How far out the face is at a height and a distance from the middle, for whatever is drawn on it.
const faceAt=(x,y)=>-.53*sqrt(max(0,1-(x/.61)**2-(y/.52)**2));
// A flat patch of another colour that follows the round of his face, so that the eyes stand out from it.
function patchOn(cx,cy,rx,ry,turn){
  const at=[],tri=[],n=20,c=cos(turn),s=sin(turn);
  for(let j=0;j<=4;j++)for(let i=0;i<n;i++){
    const a=TAU*i/n,u=cos(a)*rx*j/4,v=sin(a)*ry*j/4,x=(cx+u*c-v*s)/.6,y=(cy+u*s+v*c)/.54,q=headShape(x,y,-sqrt(max(0,1-x*x-y*y)));
    at.push([q[0]*.606,q[1]*.545,q[2]*.536]);
    if(j<4){const k=j*n+i,l=j*n+(i+1)%n;tri.push([k,l,l+n],[k,l+n,k+n])}
  }
  return makePiece(at,tri);
}

// ---------- The bear himself
const headShape=(x,y,z)=>{
  // Broad cheeks, a flat crown and a brow over the eyes.
  const cheek=1+.1*Math.exp(-(((y+.34)/.3)**2))*(.4+.6*abs(x)),front=z<0?1-.05*max(0,y):1;
  return [x*cheek,y*(y>0?.96:1),z*cheek*front];
};
const bearParts={
  head(f){
    f.skin(orb(.6,.54,.53,44,28,headShape),FUR);
    f.skin(put(orb(.272,.19,.2,32,20,(x,y,z)=>[x,y-.12*x*x,z]),0,-.135,-.485),MUZZLE);
    f.skin(put(orb(.1,.066,.056,18,12,(x,y,z)=>[x*(1+.25*y),y,z]),0,-.05,-.672),NOSE);
    f.skin(put(orb(.03,.014,.012,7,5),-.025,-.022,-.716),white);
    f.skin(bar([0,-.1,-.688],[0,-.17,-.683],.0115,.0115,5),NOSE);
    // Tufts at the cheeks and a lick of hair on the crown, for the outline.
    for(const s of [-1,1]){
      f.skin(tuft([s*.46,-.17,.02],[s*.61,-.25,.03],[s*.68,-.34,.04],.1),FUR);
      f.skin(tuft([s*.42,-.27,.01],[s*.53,-.36,.03],[s*.57,-.44,.04],.09),FUR);
    }
    f.skin(tuft([-.02,.44,-.14],[-.03,.58,-.17],[-.14,.68,-.17],.1),FUR);
    f.skin(tuft([.06,.45,-.1],[.09,.58,-.1],[.03,.7,-.06],.1),FUR);
  },
  ear(f){f.skin(orb(.215,.225,.115,28,16,(x,y,z)=>[x,y,z<0?z*.75:z]),EAR);f.skin(put(orb(.135,.145,.05,20,12),0,-.015,-.075),INNER)},
  // Bare, he is a pear with a light belly.
  trunk(f){
    f.skin(tube([[.34,.2,.18],[.4,.34,.3],[.52,.435,.385],[.7,.455,.41],[.9,.42,.375],[1.08,.355,.315],[1.2,.28,.25],[1.28,.2,.2]],36,2.15),FUR);
    f.skin(put(orb(.3,.36,.12,24,14),0,.72,-.325,-.1),MUZZLE);
    f.skin(tuft([-.05,1.1,-.3],[-.06,1.0,-.38],[-.08,.9,-.42],.085),FUR);f.skin(tuft([.06,1.1,-.3],[.07,1.02,-.38],[.05,.93,-.41],.08),FUR);
  },
  // Under a kit without sleeves: the same without the belly.
  vest(f){f.skin(tube([[.7,.44,.395],[.9,.41,.365],[1.08,.35,.31],[1.2,.28,.25],[1.28,.2,.2]],36,2.15),FUR)},
  hips(f){f.skin(tube([[.3,.16,.15],[.36,.3,.27],[.46,.4,.355],[.6,.44,.39],[.7,.42,.37]],32,2.15),FUR)},
  tail(f){
    f.skin(orb(.12,.115,.12,18,12),PAW);
    f.skin(tuft([0,.02,.05],[0,.07,.13],[.0,.15,.2],.085),PAW);
  },
  // An arm down to the elbow, then a forearm with a paw: a mitten, a thumb and claws.
  arm(f){f.skin(tube([[.1,.08,.09],[.05,.135,.15],[-.08,.15,.165],[-.2,.142,.155],[-.29,.132,.145],[-.34,.08,.09]],22),LIMB)},
  fore(f){
    f.skin(tube([[.07,.07,.08],[.03,.132,.145],[-.08,.128,.142],[-.17,.122,.135],[-.2,.1,.11]],22),LIMB);
    f.skin(tuft([0,-.04,.1],[0,-.12,.16],[0,-.22,.19],.09),LIMB);
  },
  paw(f){
    f.skin(put(orb(.132,.15,.148,22,14),0,-.285,0),PAW);
    f.skin(put(orb(.054,.082,.058,14,9),0,-.235,-.125,-.5),PAW);
    for(const x of [-.07,-.024,.024,.07])f.skin(put(orb(.0155,.034,.0155,7,5),x,-.412+1.4*x*x,-.035,.2),NOSE);
  },
  leg(f){f.skin(tube([[.12,.1,.12],[.06,.175,.19],[-.06,.186,.2],[-.18,.165,.178],[-.23,.1,.11]],22),LIMB)},
  shin(f){f.skin(tube([[.07,.09,.1],[.03,.158,.17],[-.08,.155,.17],[-.17,.16,.18],[-.2,.12,.13]],22),LIMB)},
  foot(f){
    f.skin(put(orb(.17,.105,.255,26,14,(x,y,z)=>[x*(z<0?1.06:.88),max(y,-.62),z]),0,-.187,-.085),PAW);
    for(const x of [-.1,0,.1])f.skin(put(orb(.056,.052,.06,14,9),x,-.196,-.3+1.6*x*x),PAW);
    for(const x of [-.1,0,.1])f.skin(put(orb(.0165,.015,.034,7,5),x,-.205,-.357+1.6*x*x),NOSE);
  },
  // Eyes, drawn around the height at which they shut. Each pair suits a mood of its own.
  eyes0(f){for(const s of [-1,1]){f.skin(put(orb(.082,.108,.036,18,12),s*.216,0,-.49,0,s*-.42),NOSE);f.skin(put(orb(.06,.05,.03,14,8),s*.214,-.045,-.502,.12,s*-.42),IRIS);f.skin(put(orb(.03,.034,.014,12,8),s*.214-.024,.044,-.528,0,s*-.42),white)}},
  eyes1(f){for(const s of [-1,1]){f.skin(put(orb(.1,.112,.044,14,9),s*.212,.008,-.488,0,s*-.42),white);f.skin(put(orb(.062,.074,.036,12,8),s*.202,0,-.512,0,s*-.42),IRIS);f.skin(put(orb(.034,.044,.026,9,6),s*.2,0,-.53,0,s*-.42),NOSE);f.skin(put(orb(.016,.018,.01,6,4),s*.2-.02,.03,-.553),white)}},
  eyes2(f){for(const s of [-1,1]){f.skin(put(orb(.082,.05,.04,12,7),s*.216,-.018,-.496,0,s*-.42),IRIS);f.skin(put(orb(.05,.04,.034,10,7),s*.214,-.018,-.51,0,s*-.42),NOSE);f.skin(put(orb(.014,.012,.01,6,4),s*.214-.018,-.002,-.541),white);f.skin(put(orb(.1,.05,.05,12,7,(x,y,z)=>[x,max(y,-.35),z]),s*.216,.034,-.487,0,s*-.42,s*-.12),LIMB)}},
  eyes3(f){for(const s of [-1,1]){f.skin(put(orb(.094,.118,.04,14,9),s*.216,.008,-.492,0,s*-.42),NOSE);f.skin(put(orb(.064,.05,.03,12,7),s*.215,-.04,-.503,.12,s*-.42),IRIS);f.skin(put(orb(.03,.036,.014,8,5),s*.214-.03,.05,-.535),white);f.skin(put(orb(.014,.016,.012,6,4),s*.214+.032,-.05,-.54),white);
    for(const k of [0,1])f.skin(cord([[s*(.27+k*.02),.07-k*.04,-.47],[s*(.315+k*.025),.105-k*.045,-.465],[s*(.345+k*.03),.14-k*.05,-.47]],[.014,.011,.003],5),NOSE)}},
  eyes4(f){for(const s of [-1,1]){f.skin(put(orb(.086,.07,.042,12,8,(x,y,z)=>[x,y>.2?.2+(y-.2)*.3:y,z]),s*.214,-.004,-.496,0,s*-.42,s*.3),white);f.skin(put(orb(.05,.052,.036,10,7),s*.204,-.006,-.511,0,s*-.42),IRIS);f.skin(put(orb(.028,.034,.026,8,6),s*.2,-.006,-.527,0,s*-.42),NOSE);f.skin(put(crate(.19,.036,.04),s*.212,.038,-.512,0,s*-.42,s*.32),NOSE)}},
  eyes5(f){for(const s of [-1,1]){f.skin(put(orb(.043,.05,.03,10,7),s*.205,0,-.507,0,s*-.42),NOSE);f.skin(put(orb(.013,.014,.01,6,4),s*.205-.012,.018,-.537),IRIS)}},
  glad(f){for(const s of [-1,1])f.skin(cord([-1,-.55,0,.55,1].map(k=>[s*.216+k*.088,.045-.075*k*k,faceAt(s*.216+k*.088,.115-.075*k*k)-.028]),[.01,.022,.026,.022,.01],7),NOSE)},
  shut(f){for(const s of [-1,1])f.skin(cord([-1,-.5,0,.5,1].map(k=>[s*.216+k*.085,-.03+.04*k*k,faceAt(s*.216+k*.085,.04+.04*k*k)-.028]),[.008,.018,.021,.018,.008],7),NOSE)},
  dizzy(f){for(const s of [-1,1])for(const k of [-1,1])f.skin(bar([s*.216-.072,-.072*k,-.535],[s*.216+.072,.072*k,-.52],.02,.02,6),NOSE)},
  wide(f){for(const s of [-1,1]){f.skin(put(orb(.112,.128,.046,14,9),s*.216,.012,-.487,0,s*-.42),white);f.skin(put(orb(.03,.036,.03,9,6),s*.204,.004,-.526,0,s*-.42),NOSE)}},
  // Mouths.
  calm(f){for(const s of [-1,1])f.skin(cord([[0,-.17,-.684],[s*.035,-.197,-.678],[s*.085,-.187,-.658],[s*.115,-.16,-.638]],[.0115,.013,.013,.006],5),NOSE)},
  grin(f){f.skin(put(orb(.105,.085,.05,14,9,(x,y,z)=>[x,y>.1?.1:y,z]),0,-.175,-.638,.32),NOSE);f.skin(put(orb(.06,.032,.03,10,6),0,-.232,-.65,.4),'#d4505a');for(const s of [-1,1])f.skin(cord([[s*.085,-.175,-.66],[s*.115,-.165,-.642],[s*.135,-.14,-.62]],[.012,.012,.005],5),NOSE)},
  gasp(f){f.skin(put(orb(.056,.07,.04,12,8),0,-.215,-.655,.3),NOSE);f.skin(put(orb(.034,.028,.02,8,6),0,-.245,-.682,.4),'#d4505a')},
  grim(f){for(const s of [-1,1])f.skin(cord([[0,-.17,-.684],[s*.05,-.182,-.676],[s*.1,-.205,-.65]],[.0115,.013,.006],5),NOSE)},
  cold(f){f.skin(cord([-2,-1,0,1,2].map(k=>[k*.043,-.195+(k&1?.017:-.012),-.68+.009*k*k]),[.007,.013,.013,.013,.007],5),NOSE)},
  // Markings.
  mask(f){for(const s of [-1,1])f.skin(patchOn(s*.228,.05,.15,.175,s*.35),MARK)},
  blaze(f){f.skin(cord([[0,-.02,-.545],[0,.17,-.515],[0,.34,-.4],[0,.475,-.2],[0,.525,.02],[0,.48,.23],[0,.33,.41]],[.03,.068,.085,.092,.085,.06,.012],9,.32),MARK)},
  spots(f){for(const [a,b,r] of [[.5,.5,.1],[-.7,.35,.12],[.1,.1,.13],[-.25,-.35,.09],[.75,-.1,.09],[-1.1,-.1,.08],[2.2,.55,.07]]){const c=cos(b);f.skin(put(orb(r,r*.85,.03,10,6),.6*sin(a)*c,.52*sin(b),.53*cos(a)*c,-b,a),MARK)}f.skin(patchOn(.228,.04,.155,.18,.3),MARK)},
  freckles(f){for(const s of [-1,1])for(const [x,y,z] of [[.35,-.09,.452],[.42,-.13,.405],[.36,-.18,.43],[.43,-.04,.393]])f.skin(put(orb(.023,.02,.014,7,5),s*x,y,-z,0,s*-.6),DEEP)}
};
// ---------- Tops. Each is a trunk, two sleeves and two cuffs; the letters are printed on a sheet round the chest.
const chest=[[.5,.462,.41],[.6,.478,.425],[.85,.462,.408],[1.02,.43,.376],[1.14,.375,.33],[1.235,.29,.265],[1.29,.225,.215]];
const snug=(g,from=0,rows=chest)=>rows.slice(from).map(([y,a,b])=>[y,a+g,b+g]);
const roundChest=(y,g=0)=>{let i=0;while(i<chest.length-2&&chest[i+1][0]<y)i++;const a=chest[i],b=chest[i+1],q=clamp((y-a[0])/(b[0]-a[0]),0,1);return [y,lerp(a[1],b[1],q)+g,lerp(a[2],b[2],q)+g]};
// A strap over one shoulder, across the chest to the other hip and up the back.
const strap=(r,low=.72,flat=1.7)=>cord(Array.from({length:23},(_,i)=>{
  const front=i<12,q=front?i/11:(22-i)/11,y=lerp(1.31,low,q**.85),a=lerp(-.62,1.35,q),[,x,z]=roundChest(y,.034);
  return [sin(a)*x*(q<.1?.9:1),y+(q<.05?.02:0),(front?-1:1)*cos(a)*z*(q<.05?.3:1)];
}),r,6,flat);
const band=(y0,y1,g=.012,sq=2.15)=>{
  const at=y=>roundChest(y,g);
  return tube([at(y0),at((y0+y1)/2),at(y1)],36,sq);
};
const sleeveRows=[[.115,.06,.07],[.085,.135,.15],[.03,.168,.183],[-.1,.172,.188],[-.24,.158,.172],[-.32,.15,.165]];
const cuffRows=[[.09,.1,.11],[.05,.15,.164],[-.06,.148,.162],[-.15,.142,.155]];
const collar=(f,c,r=.02)=>f.skin(put(hoop(.222,r,22,7),0,1.283,0,PI/2,0,0,1,.95,1.2),c);
const tops=[
  {id:'home',name:'Home jersey',print:'number',trunk(f){f.skin(tube(snug(0),36,2.15),CLOTH);f.skin(band(.52,.545),EDGE);f.skin(band(.6,.665),EDGE);f.skin(band(.7,.722),EDGE);collar(f,EDGE,.024);
      f.skin(put(crate(.026,.5,.02),0,.955,-.4,.13),EDGE);for(let i=0;i<4;i++)f.skin(put(orb(.02,.02,.012,8,5),.03,.79+.115*i,-.425+.028*i),'#ffcf76')},
    sleeve(f){f.skin(tube(sleeveRows,16),CLOTH)},cuff(f){f.skin(tube(cuffRows,16),CLOTH);f.skin(tube([[-.02,.152,.166],[-.055,.153,.167]],24),EDGE);f.skin(tube([[-.095,.15,.164],[-.13,.148,.162]],24),EDGE)}},
  {id:'away',name:'Away jersey',print:'number',swap:true,as:'home'},
  {id:'tee',name:'T-shirt',print:'word',trunk(f){f.skin(tube(snug(-.006),36,2.15),CLOTH);collar(f,CLOTH2,.018)},sleeve(f){f.skin(tube([...sleeveRows.slice(0,4),[-.2,.186,.204],[-.21,.17,.185]],24),CLOTH);f.skin(tube([[-.182,.188,.206],[-.205,.19,.208]],24),CLOTH2)},cuff:null},
  {id:'hoodie',name:'Hoodie',print:'word',trunk(f){f.skin(tube(snug(.014),36,2.2),CLOTH);f.skin(tube([[.455,.44,.39],[.48,.468,.416],[.545,.47,.418],[.56,.45,.4]],36,2.2),CLOTH2);
      f.skin(put(orb(.33,.19,.17,18,10,(x,y,z)=>[x,y+.25*x*x,z]),0,1.24,.215,.5),CLOTH);f.skin(put(orb(.235,.12,.1,14,8),0,1.3,.17,.75),CLOTH2);
      f.skin(put(tube([[0,.23,.04],[.06,.235,.045],[.2,.15,.04]],10,4),0,.6,-.435,.02),CLOTH2);
      for(const s of [-1,1]){f.skin(cord([[s*.07,1.25,-.24],[s*.085,1.12,-.375],[s*.08,.98,-.425]],.0125,6),EDGE);f.skin(put(orb(.02,.028,.02,7,5),s*.08,.965,-.428),EDGE)}},
    sleeve(f){f.skin(tube(sleeveRows.map(([y,a,b])=>[y,a+.01,b+.01]),16),CLOTH)},cuff(f){f.skin(tube(cuffRows.map(([y,a,b])=>[y,a+.008,b+.008]).slice(0,3).concat([[-.09,.153,.167]]),16),CLOTH);f.skin(tube([[-.085,.14,.153],[-.1,.146,.16],[-.16,.143,.156],[-.17,.13,.14]],24),CLOTH2)}},
  {id:'varsity',name:'Varsity jacket',print:'patch',trunk(f){f.skin(tube(snug(.016),36,2.2),CLOTH);f.skin(tube([[.45,.44,.39],[.47,.475,.42],[.57,.48,.426],[.585,.46,.41]],36,2.2),CLOTH2);f.skin(band(.49,.51,.024),EDGE);f.skin(band(.535,.552,.024),EDGE);
      f.skin(tube([[1.245,.25,.235],[1.27,.262,.248],[1.335,.235,.222],[1.345,.21,.2]],22),CLOTH2);f.skin(tube([[1.295,.262,.249],[1.312,.256,.243]],22),EDGE);
      f.skin(put(crate(.022,.6,.02),0,.91,-.417,.13),CLOTH2);for(let i=0;i<5;i++)f.skin(put(orb(.021,.021,.012,8,5),.034,.68+.12*i,-.446+.02*i+.006*i*i),EDGE);
      for(const s of [-1,1])f.skin(put(crate(.16,.03,.02),s*.27,.74,-.378,0,s*-.62,s*.35),CLOTH2)},
    sleeve(f){f.skin(tube(sleeveRows.map(([y,a,b])=>[y,a+.008,b+.008]),16),EDGE)},cuff(f){f.skin(tube(cuffRows.map(([y,a,b])=>[y,a+.006,b+.006]).slice(0,3).concat([[-.09,.152,.166]]),16),EDGE);f.skin(tube([[-.085,.14,.153],[-.1,.147,.161],[-.16,.144,.157],[-.17,.13,.14]],24),CLOTH);f.skin(tube([[-.122,.149,.163],[-.138,.149,.163]],24),EDGE)}},
  {id:'coat',name:'Winter coat',print:null,trunk(f){
      for(let i=0;i<5;i++){const y=.44+i*.168,k=[.5,.5,.475,.435,.345][i];f.skin(tube([[y,k-.05,k-.1],[y+.03,k-.004,k-.054],[y+.085,k+.012,k-.036],[y+.14,k-.008,k-.056],[y+.172,k-.055,k-.1]],36,2.2),CLOTH)}
      f.skin(tube([[1.24,.27,.25],[1.27,.3,.28],[1.36,.29,.27],[1.38,.25,.24]],20),EDGE);f.skin(put(crate(.05,.74,.03),0,.84,-.452,.09),CLOTH2);
      for(const s of [-1,1])f.skin(put(crate(.15,.034,.03),s*.27,.7,-.41,0,s*-.62,s*.3),CLOTH2)},
    sleeve(f){for(const y of [.04,-.13])f.skin(tube([[y+.09,.1,.11],[y+.06,.17,.185],[y,.19,.206],[y-.06,.178,.193],[y-.1,.13,.142]],24),CLOTH);f.skin(put(orb(.15,.12,.165,14,8),0,-.3,0),CLOTH)},cuff(f){f.skin(tube([[.07,.1,.11],[.03,.165,.18],[-.03,.17,.185],[-.09,.155,.17],[-.11,.12,.13]],24),CLOTH);f.skin(tube([[-.1,.14,.153],[-.115,.152,.166],[-.165,.148,.162],[-.175,.12,.13]],24),EDGE)}},
  {id:'hockey',name:'Hockey sweater',print:'number',trunk(f){f.skin(tube(snug(.022),36,2.4),CLOTH);f.skin(band(.53,.63,.034,2.4),EDGE);f.skin(band(.56,.6,.04,2.4),CLOTH2);f.skin(band(.705,.735,.034,2.4),EDGE);f.skin(tube([[1.13,.402,.36],[1.18,.366,.33],[1.25,.302,.28]],36,2.3),EDGE);collar(f,CLOTH2,.022);
      for(const k of [0,1])for(const s of [-1,1])f.skin(bar([s*.045,1.21-k*.055,-.325-k*.018],[-s*.045,1.165-k*.055,-.35-k*.018],.009,.009,5),white)},
    sleeve(f){f.skin(tube(sleeveRows.map(([y,a,b])=>[y,a+.016,b+.016]),16),CLOTH);f.skin(tube([[-.19,.185,.2],[-.3,.172,.187]],24),EDGE);f.skin(tube([[-.225,.186,.201],[-.265,.182,.197]],24),CLOTH2)},cuff(f){f.skin(tube(cuffRows.map(([y,a,b])=>[y,a+.014,b+.014]),16),CLOTH);f.skin(tube([[-.105,.167,.181],[-.145,.164,.178]],24),EDGE)}},
  {id:'hoops',name:'Basketball kit',print:'number',trunk(f){const rows=[...chest.slice(0,5),[1.2,.32,.285]];f.skin(tube(snug(-.008,0,rows),36,2.15),CLOTH);f.skin(band(.5,.54,.002),EDGE);
      for(const s of [-1,1]){f.skin(cord([[s*.42,.52,0],[s*.455,.7,0],[s*.45,.9,0],[s*.41,1.06,0]],[.022,.024,.024,.02],7,2.6),EDGE);f.skin(cord([[s*.24,1.17,-.25],[s*.27,1.24,-.12],[s*.275,1.265,0],[s*.27,1.24,.12],[s*.24,1.17,.25]],.05,8,.5),CLOTH);f.skin(cord([[s*.3,1.17,-.24],[s*.325,1.225,-.12],[s*.33,1.25,0],[s*.325,1.225,.12],[s*.3,1.17,.24]],.016,6),EDGE)}
      f.skin(tube([[.33,.3,.27],[.36,.4,.35],[.44,.46,.405],[.52,.45,.4]],36,2.15),CLOTH)},sleeve:null,cuff:null,bare:true},
  {id:'rugby',name:'Rugby hoops',print:null,trunk(f){f.skin(tube(snug(.004),36,2.15),CLOTH);for(const y of [.55,.73,.91,1.08])f.skin(band(y,y+.09,.014),EDGE);
      f.skin(tube([[1.255,.24,.225],[1.29,.26,.25],[1.325,.225,.215]],20),white);for(const s of [-1,1])f.skin(put(crate(.1,.085,.02),s*.07,1.245,-.268,-.5,0,s*.5),white)},
    sleeve(f){f.skin(tube(sleeveRows.map(([y,a,b])=>[y,a+.004,b+.004]),16),CLOTH);f.skin(tube([[-.1,.182,.198],[-.21,.172,.187]],24),EDGE)},cuff(f){f.skin(tube(cuffRows,16),CLOTH);f.skin(tube([[.0,.156,.17],[-.07,.154,.168]],24),EDGE);f.skin(tube([[-.125,.15,.164],[-.16,.148,.162]],24),white)}},
  {id:'crew',name:'Rowing kit',print:'word',trunk(f){f.skin(tube(snug(-.012),36,2.15),CLOTH);f.skin(cord([[-.33,.56,-.31],[-.12,.8,-.41],[.12,1.03,-.36],[.27,1.2,-.19]],.07,8,.3),EDGE);f.skin(cord([[.33,.56,.31],[.12,.8,.41],[-.12,1.03,.36],[-.27,1.2,.19]],.07,8,.3),EDGE);collar(f,EDGE,.016);f.skin(tube([[.33,.3,.27],[.36,.4,.35],[.44,.455,.4],[.52,.45,.4]],36,2.15),CLOTH2)},sleeve(f){f.skin(tube([...sleeveRows.slice(0,3),[-.02,.178,.194],[-.03,.16,.174]],24),CLOTH)},cuff:null},
  {id:'none',name:'No jersey',print:null,trunk:null,sleeve:null,cuff:null,bare:true}
];
// The sheet for the letters lies just off the chest: the back on the left half of the picture, the front on the right.
const printSheet=()=>form('bearPrint',()=>{
  const pos=[],uv=[],ix=[],dir=[],at=y=>{let i=0;while(i<chest.length-2&&chest[i+1][0]<y)i++;const a=chest[i],b=chest[i+1],q=(y-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],q)+.013,lerp(a[2],b[2],q)+.013]};
  for(const side of [0,1])for(let j=0;j<=6;j++)for(let i=0;i<=10;i++){
    const y=.73+.44*j/6,a=(i/10-.5)*1.5,[rx,rz]=at(y),p=2/2.2,s=sin(a),c=cos(a),x=rx*Math.sign(s)*abs(s)**p,z=rz*abs(c)**p,k=side?-1:1;
    pos.push(x*k,y,z*k);dir.push(s*k*.97,.24,c*k*.97);uv.push(side*.5+.5*i/10,j/6);
    if(i<10&&j<6){const o=side*77+j*11+i;ix.push(o,o+1,o+12,o,o+12,o+11)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(dir,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g;
});
// Letters stay readable on any cloth: a trim too close to it gives way to cream or brown.
const lightness=c=>{tintLinear.set(c);return .2126*tintLinear.r+.7152*tintLinear.g+.0722*tintLinear.b+.05};
function legible(ink,on){const a=lightness(ink),b=lightness(on);return max(a,b)/min(a,b)>2.2?ink:b>.2?'#4d342c':cream}
function drawPrint(c,look){
  const top=tops[look.top],n=look.number,num=n?String(n-1):'B',ink=legible(look.edge,look.cloth),font=!n?'bold SIZEpx Georgia,serif':'800 SIZEpx '+lettering;
  c.clearRect(0,0,512,256);if(!top.print)return;
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.lineJoin='round';
  const text=(s,x,y,size,w=230,f=font)=>{c.font=f.replace('SIZE',size);c.fillText(s,x,y,w)};
  const word='800 SIZEpx '+lettering;
  if(top.print==='number'){
    if(!n)text('B',128,140,250);else{text('BRUNO',128,36,52,190,word);text(num,128,162,196)}
    if(top.id==='home'||top.id==='away')text(num,n?446:448,96,n?80:92,70);else text(num,384,150,n?160:190);
  }else if(top.print==='word'){
    if(!n){text('BROWN',128,118,84,226,word);text('BEARS',128,186,56,190,word)}else text(num,128,150,200);
    if(top.id!=='crew')text('BROWN',384,top.id==='hoodie'?96:118,72,216,word);
  }else{
    text('BRUNO',128,64,70,214,word);text(num,128,170,n?140:150);
    text('B',454,112,120,96,'bold SIZEpx Georgia,serif');
  }
}

const browShape=()=>cord([[-.09,-.012,.012],[-.03,.012,-.004],[.03,.014,-.004],[.09,-.01,.014]],[.014,.028,.03,.014],8,.7);
// The eyes (his own where there is no name) and the mouth of each mood.
const moods={calm:['','calm'],glad:['glad','grin'],grin:['','grin'],gasp:['wide','gasp'],dizzy:['dizzy','gasp'],cold:['','cold'],grim:['','grim'],shut:['shut','calm']};
// How far up the brows go for each mood, and how they slant.
const moodBrows={calm:[.012,.3],glad:[.055,.36],grin:[.05,.28],gasp:[.09,.56],dizzy:[.03,.55],cold:[.02,.62],grim:[-.03,-.06],shut:[-.01,.3]};
// ---------- One bear
// Everything that belongs to him, by name. `dress` puts a look on, and the moods set his face. The parts of
// the head are made a little larger than they are worn.
const HEADY=1.645,HEADS=.91;
class Rig{
  constructor(parent){
    this.suit=suit();this.sheet=null;this.key='';this.mood='';this.feeling='calm';this.has=new Map();
    const pivot=this.pivot=group(parent),body=this.body=group(pivot),head=this.head=group(body,0,HEADY,0);
    this.arms=[];this.fores=[];this.legs=[];this.shins=[];
    this.trunk=group(body);
    this.part(head,'head');
    this.tail=group(this.trunk,0,.5,.4);this.part(this.tail,'tail');
    this.mug=group(head);this.ears=group(head,0,.3,.02);
    for(let i=0;i<2;i++){
      const s=i?1:-1,arm=group(body,s*.413,1.187,0),fore=group(arm,0,-.3,0),leg=group(pivot,s*.215,.486,0),shin=group(leg,0,-.2,0);
      arm.rotation.z=.163*s;arm.name='arm'+i;fore.name='fore'+i;leg.name='leg'+i;shin.name='shin'+i;
      this.part(leg,'leg');
      this.arms.push(arm);this.fores.push(fore);this.legs.push(leg);this.shins.push(shin);
    }
    head.name='head';
    // What he holds stays upright, whatever the arm does.
    this.grip=group(this.fores[0],0,-.3,-.05);
    this.setMood('calm');
  }
  // The mesh of a part, made when it is first wanted.
  part(parent,id,make=bearParts[id],key='bear-'+id,name=key){
    const m=new T.Mesh(bearForm(key,make),this.suit);m.name=name;m.castShadow=false;m.receiveShadow=true;parent.add(m);return m;
  }
  // What is in a place: one of the choices for it, or nothing.
  only(parent,place,id,make,name){
    const on=id!==null&&id!==undefined&&id!==''&&!!make,key='bear-'+place.replace(/\d$/,'')+'-'+id;let m=this.has.get(place);
    if(!on){if(m)m.visible=false;return null}
    if(m)m.geometry=bearForm(key,make);else this.has.set(place,m=this.part(parent,id,make,key));
    m.visible=true;m.name=name??place+'-'+id;m.userData.is=id;return m;
  }
  dye(slot,color){this.suit.dye[slot].set(color)}
  // A face is one shape, eyes, brows and mouth together, for each mood and for a blink.
  setMood(mood,blink=false){
    const key=mood+(blink?'-blink':'');if(key===this.mood)return;this.mood=key;this.feeling=mood;
    const own=this.look?.eyes??0,style='eyes'+own,[eyes,mouth]=moods[mood]??moods.calm,at=blink?'shut':eyes||style,[lift,slant]=moodBrows[mood]??moodBrows.calm,turn=slant+(own===4?-.3:0);
    this.only(this.mug,'mug',[mood,at,own===4],f=>{
      const g=new BearShape();bearParts[at](g);f.join(g,0,.07,.022);bearParts[mouth](f);
      for(const s of [-1,1])f.skin(put(browShape(),s*.216,.215+lift,faceAt(.216,.215+lift)-.012,-.42,s*-.42,-s*turn),DEEP);
    });
  }
  // `look` is what readLook() in wardrobe.js returns. `cap` hides the hat under a mortarboard.
  dress(look,cap=false,jersey=null){
    const key=JSON.stringify(look)+cap+jersey;if(key===this.key)return;this.key=key;this.look=look;
    const fur=furs[look.fur],mark=marks[look.mark],top=tops[look.top],cut=top.as?tops.find(t=>t.id===top.as):top;
    let cloth=jersey??clothColors[look.cloth][1],edge=edgeColors[look.edge]?.[1]??(clothColors[look.cloth][2]&&!jersey?'#6d3a20':cream);
    if(edge===cloth||edge===cream&&clothColors[look.cloth][2]&&!jersey)edge=clothColors[look.cloth][2]?'#6d3a20':cream;
    if(top.swap)[cloth,edge]=[clothColors[look.cloth][2]?'#4d342c':'#fbf1d8',cloth];
    this.cloth=cloth;this.edge=edge;
    const dark=c=>'#'+tintLinear.set(c).multiplyScalar(.5).getHexString(),base=fur[1],pale=fur[2],deep=fur[3];
    [base,mark.limbs?deep:base,mark.ears?(mark.ears===2?pale:deep):base,mark.muzzle?base:pale,mark.paws?(mark.paws===2?deep:pale):mark.limbs?deep:fur[4]??deep,mark.ears===2?base:pale,mark.pale?pale:deep,eyeColors[look.iris][1],
      '#2a1a1b',cloth,edge,look.shoeColor?clothColors[look.shoeColor-1][1]:'#c00404',dark(cloth),dark(deep),look.accent?clothColors[look.accent-1][1]:cream].forEach((c,i)=>this.dye(i,c));
    this.suit.own.x=look.accent?1:0;
    this.dye(HUE,cream);
    // Under a jersey only the hips show; without one, all of him. What moves together is one shape.
    const skin=top.id==='none'?'trunk':top.bare?'vest':'',shoe=shoes[look.shoes],both=(...list)=>f=>{for(const make of list)make?.(f)};
    this.only(this.trunk,'top',cut.id,both(bearParts.hips,bearParts[skin],cut.trunk));
    for(let i=0;i<2;i++){
      this.only(this.arms[i],'sleeve'+i,(cut.sleeve?cut.id:'')+(cut.sleeve&&cut.cuff?'':'arm'),both(cut.sleeve&&cut.cuff?null:bearParts.arm,cut.sleeve));
      this.only(this.fores[i],'cuff'+i,cut.cuff?cut.id:'fore',both(bearParts.paw,cut.cuff??bearParts.fore));
      this.only(this.shins[i],'shoe'+i,shoe[0],both(bearParts.shin,shoe[2]??bearParts.foot));
    }
    this.only(this.head,'mark',mark.shape??null,bearParts[mark.shape]);
    this.only(this.ears,'ears',look.ears,f=>{
      const e=earShapes[look.ears];
      for(const s of [-1,1]){const g=new BearShape();bearParts.ear(g);f.join(g,s*e[3],e[4]-.3,0,e[6],s*-.12,-e[5]*s,e[1],e[2],1)}
    });
    for(const slot of [...wearSlots,'held']){
      const w=wearOf(slot,look[slot]),on=w&&!(cap&&slot==='hat')?w[0]:null,where={hat:this.head,face:this.head,neck:this.trunk,back:this.trunk,held:this.grip}[slot];
      const m=this.only(where,'wear'+slot,on,w?.[4],on&&'wear-'+on);if(m&&slot==='held')m.position.set(0,.3,.05);
    }
    const b=builds[look.build];this.trunk.scale.set(b[1],1,b[1]);this.head.scale.setScalar(b[2]*HEADS);this.wide=b[1];
    for(let i=0;i<2;i++){this.arms[i].position.x=(i?1:-1)*.413*(1+(b[1]-1)*.8);this.arms[i].scale.setScalar(1+(b[1]-1)*.5);this.legs[i].scale.set(1+(b[1]-1)*.5,1,1+(b[1]-1)*.5)}
    const mood=this.feeling;this.mood='';this.setMood(mood);this.print(look,{top:look.top,number:look.number,cloth,edge});
  }
  print(look,how){
    const shown=!!tops[look.top].print;
    if(!this.sheet){
      if(!shown)return;
      this.sheet=new T.Mesh(printSheet(),art(512,256,()=>{}));this.sheet.name='print';this.sheet.castShadow=false;this.sheet.receiveShadow=true;this.trunk.add(this.sheet);
    }
    this.sheet.visible=shown;if(!shown)return;
    const g=['hoodie','varsity','hockey'].includes(tops[look.top].id)?1.045:1;this.sheet.scale.set(g,1,g);
    const {map}=this.sheet.material;drawPrint(map.image.getContext('2d'),how);map.needsUpdate=true;
  }
  // Now and then he blinks and twitches his ears. `t` is a clock, `still` says that nothing moves.
  face(t,still=false){
    this.setMood(this.feeling,!still&&/calm|cold|grin|grim/.test(this.feeling)&&(t%3.7<.11||t%9.1>8.98));
    this.ears.rotation.x=still?0:.2*max(0,sin(t*1.3)-.93)*14*sin(t*31);
  }
  dispose(){this.suit.dispose();if(this.sheet){this.sheet.material.map.dispose();this.sheet.material.dispose()}this.pivot.removeFromParent()}
}

// ---------- Posing. Angles are for a bear who looks along -Z: a limb swings forward by turning up about x.
const limbTo=V(),limbDown=V(0,-1,0),limbQ=new T.Quaternion(),limbX=V(1,0,0);
// Bend an arm or a leg so that its end reaches a point given in the space of its parent. `way` is 1 for an elbow, -1 for a knee.
function reachFor(limb,end,x,y,z,upper,lower,way){
  limbTo.set(x,y,z).sub(limb.position);const d=clamp(limbTo.length(),abs(upper-lower)+.01,upper+lower-.002);limbTo.normalize();
  limb.quaternion.setFromUnitVectors(limbDown,limbTo);
  limb.quaternion.multiply(limbQ.setFromAxisAngle(limbX,-way*Math.acos(clamp((upper*upper+d*d-lower*lower)/(2*upper*d),-1,1))));
  end.rotation.set(way*(PI-Math.acos(clamp((upper*upper+lower*lower-d*d)/(2*upper*lower),-1,1))),0,0);
}
// Straight elbows and knees, for whoever poses the arms by hand.
const straighten=rig=>{for(const o of [...rig.fores,...rig.shins])o.rotation.set(0,0,0)};
// What a bear does at a moment: {mode, phase, speed, air, vY, wave, t, still, lean, push, idle, cheer, cold, swinging}
function poseBear(rig,p){
  const {body,head,arms,fores,legs,shins,trunk}=rig,{mode:m,t}=p,run=clamp((p.speed-6)/4,0,1),go=min(1,p.speed*.4),f=p.phase;
  const sw=sin(f),breath=p.still?0:sin(t*2.64);
  body.position.set(0,0,0);body.rotation.set(0,0,0);body.scale.set(1,1,1);trunk.rotation.set(0,0,0);head.position.set(0,HEADY,0);head.rotation.set(0,0,0);
  rig.tail.rotation.set(0,p.still?0:sin(t*9)*(p.cheer||p.wave?.5:.05+.2*go*abs(sw)),0);
  for(let i=0;i<2;i++){
    const s=i?1:-1,k=s*sw;
    // A step: the weight comes down on one foot while the other swings through with a bent knee.
    const through=max(0,s*cos(f));
    arms[i].rotation.set(k*(.62+.3*run)*go,0,s*(.163+.1*run*go));fores[i].rotation.set((.16+.12*max(0,k)+run*(.95+.25*k))*go+.12,0,0);
    legs[i].rotation.set(-k*(.6+.24*run)*go+.12*through*go,0,0);shins[i].rotation.set(-(.12+through*(.62+.55*run))*go,0,0);
  }
  if(!m||m===SWING){
    const bob=abs(cos(f));
    body.position.y=.012*breath+go*(.05+.035*run)*bob-.02*go;
    body.rotation.z=go*.055*(1-run*.4)*sin(f)*-1;body.rotation.y=go*.09*sw;trunk.rotation.z=go*.03*sw;
    body.rotation.x=-.035*go-.14*run*go;
    head.rotation.y=-go*.06*sw;head.rotation.z=go*.05*sw;head.rotation.x=.02*go*sin(f*2)+run*.08*go;
    if(p.air){
      // Up with the arms, knees in at the top, then reach for the ground.
      const up=clamp(p.vY/7,-1,1);
      body.scale.set(1-.05*abs(up),1+.07*abs(up),1-.05*abs(up));body.rotation.x=-.12*up;
      for(let i=0;i<2;i++){const s=i?1:-1;arms[i].rotation.set(.2+.35*max(0,up),0,s*(1.15+.9*abs(up)));fores[i].rotation.x=.35+.35*max(0,up);legs[i].rotation.x=s*.24+.5*(1-abs(up))-.16*up;shins[i].rotation.x=-.3-.75*(1-abs(up))-(i?.3:0)*max(0,up)}
      head.rotation.x=.14*up;
    }
  }
  if(m===1){
    for(let i=0;i<2;i++){
      const s=i?1:-1,a=f+(i?PI:0);
      reachFor(arms[i],fores[i],s*.36,.9,-.66,.3,.29,1);reachFor(legs[i],shins[i],s*.17,-.1+.13*cos(a),-.2-.13*sin(a),.2,.27,-1);
    }
    head.rotation.x=.16;body.position.y=.012*breath;body.rotation.z=.02*sin(f)*min(1,p.speed*.1);
  }else if(m===2){
    for(let i=0;i<2;i++){
      const s=i?1:-1,k=(p.lean||0)*1.6;
      reachFor(arms[i],fores[i],s*.27*cos(k),1.0+s*.27*sin(k),-.72,.3,.29,1);legs[i].rotation.set(1.31,0,0);shins[i].rotation.set(-.62,0,0);
    }
    body.position.y=.01*breath+(p.still?0:.006*sin(t*31)*min(1,p.speed*.2));head.rotation.y=-(p.lean||0)*.8;
  }else if(m===3){
    for(let i=0;i<2;i++){
      const s=i?1:-1;arms[i].rotation.set(.71,0,s*2.17);fores[i].rotation.set(.16,0,0);
      legs[i].rotation.set(-.5+(p.still?0:.12*sin(t*3+s)),0,s*.06);shins[i].rotation.set(-.42-(p.still?0:.12*sin(t*3+s+.8)),0,0);
    }
    head.rotation.x=.26;head.rotation.y=-(p.lean||0)*.7;body.rotation.z=(p.lean||0)*.25;
  }
  // Leaning into a turn and into a change of speed; the head turns first.
  if(m<2&&!p.air){body.rotation.z+=(p.lean||0)*(m?.2:.42);body.rotation.x-=(p.push||0)*(m?.5:1);head.rotation.y-=(p.lean||0)*.9}
  if(p.sit)poseSeated(rig,p.sit,p.still?0:t);
  if(p.idle&&!p.sit)p.idle(rig,t);
  if(p.cheer&&!m&&!p.air){
    const h=abs(sin(t*7.5));body.position.y=.17*h;for(let i=0;i<2;i++){const s=i?1:-1;arms[i].rotation.set(.25,0,s*(2.45+.25*sin(t*15)));fores[i].rotation.x=.3;legs[i].rotation.x=.12*(1-h);shins[i].rotation.x=-.2*(1-h)}head.rotation.x=.14;
  }
  // Something in the paw is carried in front of him, and put away on wheels and in the air.
  rig.grip.visible=!m||m===SWING&&!p.air;
  if(rig.look?.held&&!m&&!p.air&&!p.cheer){arms[0].rotation.set(.3+arms[0].rotation.x*.25,0,-.1);fores[0].rotation.set(1.05,0,0)}
  rig.grip.rotation.x=-(arms[0].rotation.x+fores[0].rotation.x+body.rotation.x);
  // The wave arm also lets go of the handlebars or the wheel.
  if(p.wave&&m!==3){arms[1].rotation.set(m===1||m===2?.25:0,0,2.32+sin(t*17)*.2);fores[1].rotation.set(.1,0,sin(t*17+.6)*.42);if(!m)head.rotation.z=-.1}
}
// Small habits for someone who stands about: a look round, a scratch, a stretch, a sniff, a belly pat, a hum.
const ease01=(x,a,b)=>easeIn((x-a)/(b-a));
function idleHabit(rig,t,since,winter){
  const {head,arms,fores,body,legs}=rig,n=floor(since/6.5),q=since%6.5,on=ease01(q,.4,1)*(1-ease01(q,4.6,5.3)),k=(n*5+floor(n/6))%6;
  head.rotation.y=.045*sin(t*1.5);
  if(since<4)return;
  if(winter&&n%2){
    for(let i=0;i<2;i++){const s=i?1:-1;arms[i].rotation.set(.75*on+.1*sin(t*19+i*3)*on,0,s*lerp(.163,-.42,on));fores[i].rotation.x=lerp(.12,1.55,on)}
    body.rotation.z=.012*sin(t*37)*on;head.rotation.x=-.12*on;return;
  }
  if(k===0){head.rotation.y=on*.85*sin((q-.6)*1.55);head.rotation.x=.05*on}
  else if(k===1){arms[1].rotation.set(lerp(0,.5,on),0,lerp(.163,2.35,on));fores[1].rotation.set(lerp(.12,1.5,on),0,on*(.28*sin(t*16)-.4));head.rotation.z=.12*on;head.rotation.y=-.15*on}
  else if(k===2){for(let i=0;i<2;i++){const s=i?1:-1;arms[i].rotation.set(.15*on,0,s*lerp(.163,2.7,on));fores[i].rotation.x=lerp(.12,.5,on)}body.scale.y=1+.045*on;head.rotation.x=.28*on}
  else if(k===3){head.rotation.x=on*(.16+.05*sin(t*14));head.rotation.y=-.5*on;body.rotation.x=-.06*on}
  else if(k===4){arms[0].rotation.set(lerp(0,.62,on),0,lerp(-.163,.3,on));fores[0].rotation.x=lerp(.12,1.25+.14*sin(t*9),on);head.rotation.x=-.16*on}
  else{const b=sin(t*3.4)*on;body.rotation.z=.055*b;head.rotation.z=-.09*b;for(let i=0;i<2;i++){arms[i].rotation.x=.3*b*(i?1:-1);legs[i].rotation.x=.1*max(0,(i?1:-1)*b)}}
}
