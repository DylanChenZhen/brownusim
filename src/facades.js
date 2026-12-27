// Fronts, roofs and doorways for the buildings with names. halls.js says what each one looks like; this file draws it
// from the outline on the map. All walls and roofs of all of them share one surface: a wall is a single quad, and the
// shader lays its bricks or boards in metres and sets a window in the middle of every bay, so none is cut by a corner.
// Red of the window art is trim, green is glass (it lights up at night), blue is how much of the wall is covered.
const windowKinds=['sash','two','one','many','arch','segment','pair','triple','tudor','lancet','punched','ribbon','curtain','slit','factory','office',
  'shop','round','blind','louvre','door','doors','garage','chicago','palladian','pediment','deep','lunette','attic','open','grille','balcony','blindarch','stacked','barred','plate','hopper'];
const windowCell=Object.fromEntries(windowKinds.map((k,i)=>[k,i]));
const wallKinds={plain:0,brick:1,clap:2,shingle:3,ashlar:4,rubble:5,panel:6,seam:7,concrete:8,slate:9,roman:10,deck:11};
const windowArt=texture(1024,1024,(c,W)=>{
  c.fillStyle='#000';c.fillRect(0,0,W,W);
  const T=(x,y,w,h,k=1)=>{c.fillStyle='rgb('+round(255*k)+',0,255)';c.fillRect(x,y,w,h)},G=(x,y,w,h,k=1)=>{c.fillStyle='rgb(0,'+round(255*k)+',255)';c.fillRect(x,y,w,h)};
  const dark=(x,y,w,h)=>{c.fillStyle='#0000ff';c.fillRect(x,y,w,h)};
  // Glass behind bars: nx by ny panes, with bars t thick.
  const panes=(x,y,w,h,nx,ny,t=3)=>{G(x,y,w,h);for(let i=1;i<nx;i++)T(x+w*i/nx-t/2,y,t,h);for(let i=1;i<ny;i++)T(x,y+h*i/ny-t/2,w,t)};
  const sash=(nx,ny,x=12,w=76,lintel=true)=>{
    if(lintel){T(x-8,3,w+16,9,.93);T(x-3,12,w+6,2,.5)}
    T(x-3,14,w+6,78);panes(x+4,18,w-8,34,nx,ny);T(x,51,w,5,.9);panes(x+4,56,w-8,33,nx,ny);T(x-9,92,w+18,6,.97);T(x-6,90,w+12,2,.6);
  };
  const round_=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,PI,TAU);c.lineTo(x+r,96);c.lineTo(x-r,96);c.fill()};
  const art={
    sash:()=>sash(3,2),two:()=>sash(2,1),one:()=>sash(1,1),many:()=>sash(4,3),
    arch(){round_(50,44,41,'#eb00ff');round_(50,46,34,'#00ffff');for(const x of [38,61])T(x-1.5,14,3,82);for(const y of [46,62,79])T(16,y-1.5,68,3);T(5,93,90,5)},
    segment(){c.fillStyle='#e600ff';c.beginPath();c.moveTo(6,22);c.quadraticCurveTo(50,-8,94,22);c.lineTo(88,30);c.quadraticCurveTo(50,6,12,30);c.fill();
      c.fillStyle='#ff00ff';c.beginPath();c.moveTo(14,26);c.quadraticCurveTo(50,8,86,26);c.lineTo(86,92);c.lineTo(14,92);c.fill();panes(20,26,60,27,2,1);panes(20,57,60,32,2,1);T(8,92,84,6)},
    pair(){T(2,3,96,9,.93);for(const x of [6,52]){T(x,13,42,79);panes(x+5,18,32,34,2,1);panes(x+5,56,32,33,2,1)}T(1,92,98,6)},
    triple(){T(1,3,98,9,.93);for(const [x,w] of [[3,24],[30,40],[73,24]]){T(x,13,w,79);panes(x+4,18,w-8,34,w>30?3:1,2);panes(x+4,56,w-8,33,w>30?3:1,2)}T(1,92,98,6)},
    tudor(){T(3,3,94,94,.93);for(const x of [9,37,65]){for(const [y,h] of [[10,26],[41,50]]){G(x,y,26,h);c.strokeStyle='#5000ff';c.lineWidth=1.3;for(let k=1;k<3;k++){c.beginPath();c.moveTo(x+k*8.7,y);c.lineTo(x+k*8.7,y+h);c.stroke()}for(let q=y+9;q<y+h;q+=9){c.beginPath();c.moveTo(x,q);c.lineTo(x+26,q);c.stroke()}}}},
    lancet(){for(const [r,f] of [[40,'#e600ff'],[31,'#00ffff']]){c.fillStyle=f;c.beginPath();c.moveTo(50-r,96);c.lineTo(50-r,46);c.quadraticCurveTo(50-r,16+(40-r),50,3+(40-r));c.quadraticCurveTo(50+r,16+(40-r),50+r,46);c.lineTo(50+r,96);c.fill()}T(48,14,4,82);for(const y of [46,70])T(20,y,60,3);T(6,93,88,5)},
    punched(){T(6,5,88,90);panes(11,10,78,80,1,1);T(48,10,4,80);T(52,66,37,4)},
    ribbon(){T(0,8,100,84,.8);for(let i=0;i<3;i++)G(2+i*33.3,14,29.5,72,i===1?.92:1)},
    curtain(){T(0,0,100,100);for(let i=0;i<2;i++)for(let j=0;j<3;j++)G(3+i*49.5,[3,37,82][j],45,[31,42,15][j],[1,.94,.6][j])},
    slit(){T(20,2,60,96,.9);G(28,6,44,88)},
    factory(){T(3,5,94,90);panes(7,9,86,82,5,5,2.4);T(35,40,30,3)},
    office(){T(3,4,94,92,.9);G(8,9,40,60);G(52,9,40,60,.95);T(8,72,84,20,.62)},
    shop(){T(1,3,98,94);G(5,20,56,62,1);G(65,20,30,72,.9);panes(5,6,90,11,4,1);T(5,82,56,10,.75)},
    round(){c.fillStyle='#ee00ff';c.beginPath();c.arc(50,50,46,0,TAU);c.fill();c.fillStyle='#00ffff';c.beginPath();c.arc(50,50,35,0,TAU);c.fill();T(48,14,4,72);T(14,48,72,4)},
    blind(){T(4,4,92,92,.85);T(10,10,80,80,.72)},
    louvre(){T(6,4,88,92);dark(11,9,78,82);for(let y=11;y<90;y+=8)T(11,y,78,4.4,.8)},
    door(){T(4,3,92,95);G(14,9,72,13);T(16,26,68,72,.35);for(const x of [22,54])for(const [y,h] of [[31,26],[63,28]])T(x,y,24,h,.5)},
    doors(){T(3,3,94,95);G(9,8,82,13);for(const x of [9,51.5])panes(x,25,39.5,73,1,2,5);T(48.5,25,3,73)},
    garage(){T(3,3,94,95);for(let j=0;j<5;j++)for(let i=0;i<4;i++)j===1?G(9+i*21,8+j*17.6,18,13):T(9+i*21,8+j*17.6,18,13,.75)},
    chicago(){T(1,4,98,92,.95);panes(5,9,18,82,1,2);G(27,9,46,82);panes(77,9,18,82,1,2)},
    palladian(){T(1,34,98,64);round_(50,34,24,'#ff00ff');round_(50,35,18,'#00ffff');panes(32,36,36,58,3,4);panes(6,42,18,52,2,4);panes(76,42,18,52,2,4);T(1,93,98,5)},
    pediment(){c.fillStyle='#ef00ff';c.beginPath();c.moveTo(3,20);c.lineTo(50,2);c.lineTo(97,20);c.fill();T(6,20,88,4,.8);T(12,24,76,69);panes(18,28,64,29,3,2);panes(18,61,64,28,3,2);T(6,92,88,6)},
    deep(){T(0,0,100,100,.9);dark(9,9,82,82);G(9,34,82,57);T(9,9,82,10,.45);T(48,34,4,57,.6)},
    lunette(){c.fillStyle='#f200ff';c.beginPath();c.arc(50,94,48,PI,TAU);c.fill();c.fillStyle='#00ffff';c.beginPath();c.arc(50,92,40,PI,TAU);c.fill();c.strokeStyle='#ff00ff';c.lineWidth=3;for(let i=1;i<6;i++){c.beginPath();c.moveTo(50,92);c.lineTo(50-41*cos(i*PI/6),92-41*sin(i*PI/6));c.stroke()}c.beginPath();c.arc(50,92,20,PI,TAU);c.stroke()},
    attic(){T(4,8,92,84);panes(10,15,80,70,3,1)},
    open(){dark(2,4,96,92);T(2,4,96,7,.5);T(20,15,60,2.4,.85);T(8,50,30,12,.42);T(3,58,42,15,.42);T(62,48,26,13,.3);T(56,58,40,15,.3);T(2,72,96,5,.75);T(2,77,96,17,.55)},
    grille(){dark(3,3,94,94);for(let i=0;i<9;i++)T(5+i*10.4,3,4.6,94,.9)},
    balcony(){T(5,3,90,95);panes(10,8,80,64,2,1);T(3,60,94,4);for(let i=0;i<9;i++)T(7+i*10.4,64,3.4,32,.9);T(3,94,94,4)},
    // A sash under a blind arch of stone; a pair of windows over panels; a sash behind bars.
    blindarch(){round_(50,42,38,'#e800ff');T(45,0,10,11);for(const x of [4,86])T(x,38,10,7);T(17,41,66,54);T(17,39,66,2,.5);panes(22,45,56,22,3,2);panes(22,70,56,22,3,2);T(8,94,84,6)},
    stacked(){T(0,0,100,100,.3);for(const x of [2,54]){G(x+3,4,38,56);T(x+3,31,38,3,.34);T(x+1,64,42,34,.5)}T(46,0,8,100,.97)},
    barred(){sash(3,2);for(let x=15;x<88;x+=11.6)dark(x,9,2.6,86);for(const y of [20,83])dark(7,y,86,2.8)},
    // One sheet of glass in a thin frame.
    plate(){T(0,0,100,100);G(3,3,94,94);G(3,3,94,20,.8)},
    // A big pane over a low one that tilts, in a slim metal frame.
    hopper(){T(0,0,100,100);G(5,4,90,66);G(5,4,90,12,.8);T(0,70,100,5);G(6,75,88,18,.9);T(0,94,100,6)}
  };
  windowKinds.forEach((k,i)=>{c.save();c.setTransform(1.28,0,0,1.28,i%8*128,(7-floor(i/8))*128);c.beginPath();c.rect(0,0,100,100);c.clip();art[k]();c.restore()});
});
windowArt.colorSpace=T.NoColorSpace;windowArt.anisotropy=4;
const hallMat=persistent('#ffffff',{vertexColors:true,side:T.DoubleSide,emissive:'#ff9d45',emissiveIntensity:0});wallNight.push(hallMat);
hallMat.onBeforeCompile=s=>{
  s.uniforms.windowArt={value:windowArt};s.uniforms.snowCover=snowCover;
  const pass='varying vec2 vFace;varying vec4 vPane;varying vec4 vGrid;varying vec3 vTrim;\n';
  s.vertexShader='attribute vec4 pane;attribute vec4 grid;attribute vec3 trim;\n'+pass+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=uv;vPane=pane;vGrid=grid;vTrim=trim;');
  s.fragmentShader=pass+`uniform sampler2D windowArt;uniform float snowCover;
float speck(vec2 p){p=fract(p*vec2(.1031,.1137)+.31);p+=dot(p,p.yx+23.7);return fract((p.x+p.y)*p.x*7.13);}
// Courses of h metres with pieces l long, every other one shifted. x: the shade of a piece, y: the joint around it.
vec2 courses(vec2 m,float l,float h,float shift,float joint,vec2 w){
  float j=floor(m.y/h);vec2 p=vec2(m.x/l+shift*mod(j,2.),m.y/h),i=vec2(floor(p.x),j),q=(p-i)*vec2(l,h),e=min(q,vec2(l,h)-q);
  vec2 d=smoothstep(vec2(joint),vec2(joint)+w,e);return vec2(speck(i),1.-d.x*d.y);
}
vec3 wallColor(vec3 c,vec2 m,float kind,vec2 w){
  float s=max(w.x,w.y);vec2 k;
  if(kind<.5)return c;
  if(kind<1.5){c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.7)*vec3(1.1,1.08,1.04);k=courses(m,.58,.2,.5,.012,w)*(1.-smoothstep(.07,.3,s));return c*(1.+(k.x-.5)*.3)+k.y*.09*vec3(.9,.75,.62);}
  if(kind<2.5){float y=fract(m.y/.2),f=1.-smoothstep(.06,.2,w.y);return c*(1.-f*(.3*smoothstep(.8,1.,y)-.07*y));}
  if(kind<3.5){k=courses(m,.24,.26,.37,.008,w)*(1.-smoothstep(.07,.26,s));return c*(1.+(k.x-.5)*.26-k.y*.24);}
  if(kind<4.5){k=courses(m,1.15,.52,.5,.012,w)*(1.-smoothstep(.2,.7,s));return c*(1.+(k.x-.5)*.13-k.y*.22);}
  if(kind<5.5){float r=floor(m.y/.42);k=courses(m+vec2(speck(vec2(r,3.))*2.,0.),.5+.5*speck(vec2(r,9.)),.42,.5,.02,w)*(1.-smoothstep(.15,.5,s));return c*(1.+(k.x-.5)*.44-k.y*.2);}
  if(kind<6.5){k=courses(m,1.6,1.3,0.,.02,w)*(1.-smoothstep(.4,1.2,s));return c*(1.+(k.x-.5)*.06-k.y*.28);}
  if(kind<7.5){float x=fract(m.x/.46),f=1.-smoothstep(.1,.34,w.x);return c*(1.-f*(.24*smoothstep(.82,.95,x)-.1*(1.-smoothstep(.0,.12,x))));}
  if(kind<8.5){k=courses(m,2.4,1.2,0.,.014,w)*(1.-smoothstep(.3,1.,s));return c*(1.+(k.x-.5)*.08-k.y*.14);}
  if(kind<9.5){k=courses(m,.34,.3,.5,.01,w)*(1.-smoothstep(.1,.32,s));return c*(1.+(k.x-.5)*.34-k.y*.26);}
  if(kind>10.5){
    // A flat roof: felt in long strips, mended here and there.
    k=courses(m,8.6,1.9,.37,.035,w);float seen=1.-smoothstep(.5,1.5,s);
    c*=1.+((k.x-.5)*.13-k.y*.2)*seen;
    vec2 at=m/9.5,i=floor(at),r=vec2(speck(i+3.7),speck(i.yx+8.1)),q=abs(at-i-.3-.4*r)*9.5-vec2(.7,.45)-1.3*r.yx,p=smoothstep(w,-w,q);
    float patch1=p.x*p.y*step(.42,speck(i+1.3)),rim=patch1*smoothstep(-.13,-.06,max(q.x,q.y));
    return c*(1.+patch1*(r.x>.5?.09:-.14)-rim*.2*seen);
  }
  k=courses(m,1.,.13,.5,.008,w)*(1.-smoothstep(.05,.2,s));return c*(1.+(k.x-.5)*.2-k.y*.12);
}
float paneGlow;
`+s.fragmentShader.replace('#include <color_fragment>',`
vec2 wide=fwidth(vFace);float kind=floor(vGrid.z+.05),tone=floor(fract(vGrid.z+.05)*10.),luck=floor(vGrid.w+.5),eave=floor(luck/100.)*.1;luck-=eave*1000.;
vec3 face=wallColor(vColor.rgb,vFace,kind,wide);paneGlow=0.;
if(vPane.x>-.5){
  vec2 g=vFace/vGrid.xy,id=floor(g),size=vec2(vPane.y,vPane.w),r=(fract(g)-vec2(.5-vPane.y*.5,vPane.z))/size;
  float cell=floor(vPane.x+.5);vec2 from=vec2(mod(cell,8.),floor(cell/8.));
  vec3 a=textureGrad(windowArt,(from+clamp(r,.004,.996))/8.,dFdx(vFace)/vGrid.xy/size/8.,dFdy(vFace)/vGrid.xy/size/8.).rgb;
  a*=step(0.,r.x)*step(r.x,1.)*step(0.,r.y)*step(r.y,1.);
  // The light comes from the upper left: what stands there throws a flat shadow on the wall and into the glass.
  vec2 up=r+vec2(-.075,.13)/(size*vGrid.xy);
  vec3 over=textureGrad(windowArt,(from+clamp(up,.004,.996))/8.,dFdx(vFace)/vGrid.xy/size/8.,dFdy(vFace)/vGrid.xy/size/8.).rgb*step(0.,up.x)*step(up.y,1.);
  float near=1.-smoothstep(.05,.16,max(wide.x,wide.y));
  over*=step(up.x,1.)*step(0.,up.y);
  vec2 far=fwidth(g);a=mix(a,textureLod(windowArt,(from+.5)/8.,6.).rgb*size.x*size.y,smoothstep(.35,.9,max(far.x,far.y)));
  luck=speck(id+floor(luck+.5));
  vec3 glass=tone<.5?vec3(.028,.052,.082):tone<1.5?vec3(.075,.15,.19):tone<2.5?vec3(.05,.13,.12):tone<3.5?vec3(.05,.036,.026):vec3(.2,.3,.36);
  glass*=.75+.5*luck;glass+=vec3(.05,.085,.11)*smoothstep(.45,1.,r.y)*(1.+tone*.35);
  // Some have a blind pulled part of the way down, others curtains at the sides.
  if(cell<8.5||cell>23.5&&cell<25.5){
    float own=fract(luck*17.3),drawn=own<.3?step(1.-.2-own,r.y):own<.52?step(.27,abs(r.x-.5)):0.;
    glass=mix(glass,vec3(.52,.44,.33)*(.7+.5*luck),drawn*.8);
  }
  glass*=1.-.45*near*over.r;
  face*=1.-.4*near*max(0.,over.b-a.b);
  face=face*(1.-a.b)+vTrim*a.r+glass*a.g+vec3(.019,.016,.021)*max(0.,a.b-a.r-a.g);paneGlow=a.g*step(luck,.44);
}
// The flat shadow under the eaves.
if(eave>0.){float d=eave-vFace.y,s=max(wide.y,.01);face*=1.-.34*smoothstep(-s,s,d)*(1.-smoothstep(.55-s,.55+s,d));}
diffuseColor.rgb*=face;`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+snowLook).replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=paneGlow;');
};
const hallParts=[['pane',4],['grid',4],['trim',3]];

// ---------- Drawing into the shared surface
const hallSurface=(x,z)=>{const set=surface(chunkAt(x,z),'hall');for(const [k] of hallParts)set[k]??=[];return set};
const tintOf=(()=>{const known=new Map();return c=>{if(!known.has(c))known.set(c,new T.Color(c));return known.get(c)}})();
// A flat face of three or four corners, each [x, y, z, u, v] with u and v in metres.
function hallFace(set,pts,color,kind,win,eave=0){
  const [a,b,c]=pts,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const tint=tintOf(color),trim=win?tintOf(win.trim):tint,pane=win?[windowCell[win.kind],win.w,win.sill,win.h]:[-1,0,0,0],grid=win?[win.bay,win.floor,kind+(win.tone||0)/10,(win.seed||0)+eave*100]:[1,1,kind,eave*100];
  for(let i=1;i<pts.length-1;i++)for(const p of [a,pts[i],pts[i+1]]){
    set.pos.push(p[0],p[1],p[2]);set.nor.push(nx,ny,nz);set.uv.push(p[3],p[4]);set.col.push(tint.r,tint.g,tint.b);
    set.pane.push(...pane);set.grid.push(...grid);set.trim.push(trim.r,trim.g,trim.b);
  }
}
// An upright wall from a to b, clockwise from above. `zero` is the floor that its windows count from.
let wallSeed=0;
// Where the cornice of the building being drawn meets its walls. They are in shadow just below it.
let eaveLine=null;
function hallWall(set,a,b,low,high,color,kind,win,zero=low){
  const l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.02||high-low<.02)return;
  const put=win&&l>.55?(()=>{
    const n=win.count??max(1,round(l/win.bay)),bay=l/n,full=win.w>=win.bay*.97;
    return {...win,bay,w:full?1:min(win.w/bay,.86),sill:win.sill/win.floor,h:win.h/win.floor,seed:(wallSeed=(wallSeed+7)%97)};
  })():null;
  hallFace(set,[[b[0],low,b[1],l,low-zero],[a[0],low,a[1],0,low-zero],[a[0],high,a[1],0,high-zero],[b[0],high,b[1],l,high-zero]],color,kind,put,eaveLine===null||high<eaveLine-.6?0:clamp(round((eaveLine-zero)*10),0,999));
}
const pairsOf=p=>Array.from({length:p.length/2},(_,i)=>[p[i*2],p[i*2+1]]);
const eachEdge=(q,f)=>q.forEach((a,i)=>f(a,q[(i+1)%q.length],i));
// A pitched face of a roof, its courses level along the eave from a to b.
function slopeFace(set,pts,color,kind=9){
  const [a,b]=pts,l=hypot(b[0]-a[0],b[2]-a[2])||1,ux=(b[0]-a[0])/l,uz=(b[2]-a[2])/l;
  const flat=pts.map(([x,y,z])=>{const u=(x-a[0])*ux+(z-a[2])*uz,v=(x-a[0])*-uz+(z-a[2])*ux;return [x,y,z,u+50,hypot(v,y-a[1])+50]});
  // Seen from above, its corners run anticlockwise.
  let turn=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];turn+=p[0]*q[2]-q[0]*p[2]});
  hallFace(set,turn>0?flat.reverse():flat,color,kind);
}
// An outline without its smallest steps, and one moved outwards by d. Both are lists of [x, z] pairs.
const smoothed=(q,least)=>{const o=q.filter((a,i)=>{const b=q[(i+1)%q.length];return hypot(b[0]-a[0],b[1]-a[1])>least});return o.length>2?o:q};
const widen=(q,d)=>{const out=inset(q.flat(),-d);return out?pairsOf(out):null};
// A band round a building: a cornice, a belt course or a water table.
function moulding(set,q,low,high,out,color,under=true){
  let o=null;for(const least of [.02,.5,1.2]){const p=smoothed(q,least);if(o=widen(p,out)){q=p;break}}if(!o)return;skyTint.set(color);
  if(high-low<.7)set=set.trim??set;const ledge=out<.1&&set.fine||set; // Nobody sees from afar that a band stands out by a hand.
  eachEdge(q,(a,b,i)=>{
    const c=o[i],d=o[(i+1)%o.length];
    roofFace(set,[[d[0],low,d[1]],[c[0],low,c[1]],[c[0],high,c[1]],[d[0],high,d[1]]],skyTint);
    roofFace(ledge,[[c[0],high,c[1]],[a[0],high,a[1]],[b[0],high,b[1]],[d[0],high,d[1]]],skyTint);
    if(under)roofFace(set.fine??set,[[c[0],low,c[1]],[d[0],low,d[1]],[b[0],low,b[1]],[a[0],low,a[1]]],skyTint);
  });
}
// Blocks under a cornice: dentils, modillions or brackets.
function brackets(set,q,y,gap,w,h,out,color){
  set=set.fine??set;
  skyTint.set(color);
  eachEdge(q,(a,b)=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),n=floor(l/gap);if(n<1||l<1.2)return;
    const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,at=axes(a[0],a[1],ux,uz);
    for(let i=0;i<=n;i++){
      const u=lerp(w,l-w,i/n),[x,z]=at(u-w/2,-out),[X,Z]=at(u+w/2,-out),[s,t]=at(u-w/2,0),[S,U]=at(u+w/2,0);
      roofFace(set,[[X,y-h*.35,Z],[x,y-h*.35,z],[x,y,z],[X,y,Z]],skyTint);roofFace(set,[[s,y-h,t],[S,y-h,U],[X,y-h*.35,Z],[x,y-h*.35,z]],skyTint);
      roofFace(set,[[s,y-h,t],[x,y-h*.35,z],[x,y,z],[s,y,t]],skyTint);roofFace(set,[[X,y-h*.35,Z],[S,y-h,U],[S,y,U],[X,y,Z]],skyTint);
    }
  });
}
// Posts under a rail, along open lines of [x, z] points.
function railings(set,line,y,h,color,gap=.42,post=2.6){
  set=set.trim??set;
  for(let i=0;i<line.length-1;i++){
    const [x,z]=line[i],l=hypot(line[i+1][0]-x,line[i+1][1]-z);if(l<.3)continue;
    const at=axes(x,z,(line[i+1][0]-x)/l,(line[i+1][1]-z)/l),n=max(1,round(l/gap)),m=max(1,round(l/post));
    prism(set,oblong(at,0,l,-.09,.09),y+h-.12,y+h,color);prism(set,oblong(at,0,l,-.07,.07),y,y+.1,color,false);
    for(let k=0;k<n;k++){const u=(k+.5)*l/n;skyTint.set(color);const [a,b]=at(u-.05,0),[c,d]=at(u+.05,0);roofFace(set,[[a,y+.1,b],[c,y+.1,d],[c,y+h-.1,d],[a,y+h-.1,b]],skyTint)}
    for(let k=0;k<=m;k++)prism(set,oblong(at,k*l/m-.14,k*l/m+.14,-.14,.14),y,y+h+.1,color);
  }
}
// Corner stones, at every corner that sticks out.
function quoins(set,q,low,high,color,h=.44){
  set=set.trim??set;skyTint.set(color);
  q.forEach((b,i)=>{
    const a=q[(i+q.length-1)%q.length],c=q[(i+1)%q.length],l=hypot(b[0]-a[0],b[1]-a[1]),m=hypot(c[0]-b[0],c[1]-b[1]);
    if(l<1.8||m<1.8)return;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,vx=(c[0]-b[0])/m,vz=(c[1]-b[1])/m;if(ux*vz-uz*vx<.5)return;
    for(let y=low,k=0;y<high-.2;y+=h*1.16,k++){
      const s=k%2?.62:.38,t=k%2?.38:.62,top=min(high,y+h);
      wallPanel(set,[b[0]-ux*s,b[1]-uz*s],[b[0]+uz*0,b[1]],y,top,color,.05);wallPanel(set,b,[b[0]+vx*t,b[1]+vz*t],y,top,color,.05);
    }
  });
}
// A low wall that blocks a walker and is found by the grid, but is no part of the map's outlines.
const hallSolids=[]; // Porches, steps and bays.
// Tall parts can be swung from; low ones are only solid.
const partWall=(q,low,top,name)=>top-low<5||min(...[0,1].map(i=>max(...q.map(p=>p[i]))-min(...q.map(p=>p[i]))))<2?solidPart(q,low,top-low):skyWall(q,low,top,name);
// The lowest ground under a part of a building.
function lowestAt(q){
  const xs=q.map(a=>a[0]),zs=q.map(a=>a[1]);let low=Infinity;for(const x of [min(...xs),max(...xs)])for(const z of [min(...zs),max(...zs)])low=min(low,elevation(x,z));return low;
}
function solidPart(q,low,h){
  const p=new Float32Array(q.flat()),xs=q.map(a=>a[0]),zs=q.map(a=>a[1]),l=min(...xs),r=max(...xs),n=min(...zs),s=max(...zs);
  const wall={x:(l+r)/2,z:(n+s)/2,l,r,n,s,w:r-l,d:s-n,h,base:low,poly:p,placed:true,name:''};barriers.push(wall);addWall(wall);hallSolids.push(wall);return wall;
}

// ---------- Roofs
// The few largest rectangles that cover an outline, in the frame of its longest side: [u0, u1, v0, v1]. Pitched roofs
// over them, all at one slope, meet in the right valleys.
function wingsOf(q,box,limit=6){
  const cell=max(.7,sqrt((box.b-box.a)*(box.d-box.c))/44),nu=max(1,round((box.b-box.a)/cell)),nv=max(1,round((box.d-box.c)/cell)),du=(box.b-box.a)/nu,dv=(box.d-box.c)/nv,p=q.flat(),inside=new Uint8Array(nu*nv),left=new Uint8Array(nu*nv);let todo=0;
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    const u=box.a+(i+.5)*du,v=box.c+(j+.5)*dv;if(insidePolygon(p,u*box.cx-v*box.cz,u*box.cz+v*box.cx)){inside[j*nu+i]=left[j*nu+i]=1;todo++}
  }
  const wings=[],all=todo,m=nu+1,sum=new Int32Array(m*(nv+1));
  while(wings.length<limit&&todo>all*.05){
    // The largest full rectangle, by how much of it is still open.
    let best=null;const run=new Int32Array(nu);
    for(let j=0;j<nv;j++)for(let i=0,row=0;i<nu;i++){row+=left[j*nu+i];sum[(j+1)*m+i+1]=sum[j*m+i+1]+row}
    for(let j=0;j<nv;j++){
      for(let i=0;i<nu;i++)run[i]=inside[j*nu+i]?run[i]+1:0;
      for(let i=0;i<nu;i++)if(run[i])for(let k=i,h=run[i];k<nu&&run[k];k++){
        h=min(h,run[k]);const size=h*(k-i+1);if(best&&size<=best.gain)continue;
        const y=(j-h+1)*m,Y=(j+1)*m,gain=sum[Y+k+1]-sum[y+k+1]-sum[Y+i]+sum[y+i];
        if(!best||gain>best.gain+.5||gain===best.gain&&size>best.size)best={gain,size,i,k,y:j-h+1,j};
      }
    }
    if(!best||best.gain<all*.03)break;
    for(let y=best.y;y<=best.j;y++)for(let x=best.i;x<=best.k;x++)if(left[y*nu+x]){left[y*nu+x]=0;todo--}
    const w=[box.a+best.i*du,box.a+(best.k+1)*du,box.c+best.y*dv,box.c+(best.j+1)*dv];if(min(w[1]-w[0],w[3]-w[2])>2.2)wings.push(w);
  }
  return wings;
}
// One wing's roof, its ridge along the longer side: 'gable', 'hip', 'gambrel' or 'jerkin' (a gable with clipped ends).
// The part of an outline inside a rectangle, so that a roof's wall stays off the walks beside the house.
function withinPlan(q,plan){
  if(!plan)return q;let out=plan;const turn=Math.sign((q[1][0]-q[0][0])*(q[2][1]-q[1][1])-(q[1][1]-q[0][1])*(q[2][0]-q[1][0]));
  eachEdge(q,(a,b)=>{
    const side=([x,z])=>turn*((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])),from=out;out=[];
    from.forEach((p,i)=>{const n=from[(i+1)%from.length],s=side(p),t=side(n);if(s>=0)out.push(p);if(s*t<0){const k=s/(s-t);out.push([lerp(p[0],n[0],k),lerp(p[1],n[1],k)])}});
  });
  const xs=out.map(a=>a[0]),zs=out.map(a=>a[1]);
  return out.length>2&&max(...xs)-min(...xs)>=2&&max(...zs)-min(...zs)>=2?out:q;
}
function wingRoof(set,at,[u0,u1,v0,v1],y,pitch,{kind='hip',color,slate=9,gable,gableKind=1,gableWin,over=.45,foot,keep,plan}){
  if(!keep&&v1-v0>u1-u0){const old=at;at=(u,v)=>old(-v,u);[u0,u1,v0,v1]=[v0,v1,-u1,-u0]}
  const half=(v1-v0)/2,mid=(v0+v1)/2,rise=half*pitch,P=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]},e=y-over*pitch,run=kind==='hip'?min(half,(u1-u0)/2):kind==='jerkin'?half*.42:0,o=over;
  if(kind==='gambrel'){
    const k=half*.34,h=rise*.68;
    for(const s of [-1,1]){
      const v=t=>mid+s*t,ends=s<0?[u0-o*.6,u1+o*.6]:[u1+o*.6,u0-o*.6];
      slopeFace(set,[P(ends[0],v(half+o*.5),y-.1),P(ends[1],v(half+o*.5),y-.1),P(ends[1],v(half-k),y+h),P(ends[0],v(half-k),y+h)],color,slate);
      slopeFace(set,[P(ends[0],v(half-k),y+h),P(ends[1],v(half-k),y+h),P(ends[1],mid,y+rise),P(ends[0],mid,y+rise)],color,slate);
    }
    for(const [u,s] of [[u0,1],[u1,-1]]){const a=P(u,mid+s*half,y),b=P(u,mid-s*half,y),c=P(u,mid-s*(half-k),y+h),d=P(u,mid+s*(half-k),y+h),t=P(u,mid,y+rise);endFace([a,b,c,t,d])}
  }else{
    for(const s of [-1,1]){
      const g=run?0:o*.7,ends=s<0?[u0-o,u1+o]:[u1+o,u0-o],in0=s<0?u0:u1,sg=s<0?1:-1;
      if(kind==='jerkin'){
        const cut=y+rise*(1-run/half),w=half*(run/half);
        slopeFace(set,[P(ends[0],mid+s*(half+o),e),P(ends[1],mid+s*(half+o),e),P(ends[1],mid+s*w,cut),P((s<0?u1-run:u0+run),mid,y+rise),P((s<0?u0+run:u1-run),mid,y+rise),P(ends[0],mid+s*w,cut)],color,slate);
      }else slopeFace(set,run?[P(in0-sg*o,mid+s*(half+o),e),P((s<0?u1:u0)+sg*o,mid+s*(half+o),e),P((s<0?u1:u0)-sg*run,mid,y+rise),P(in0+sg*run,mid,y+rise)]:
        [P(in0-sg*g,mid+s*(half+o),e),P((s<0?u1:u0)+sg*g,mid+s*(half+o),e),P((s<0?u1:u0)+sg*g,mid,y+rise),P(in0-sg*g,mid,y+rise)],color,slate);
    }
    for(const [u,s] of [[u0,1],[u1,-1]]){
      if(kind==='hip')slopeFace(set,[P(u-s*o,mid+s*(half+o),e),P(u-s*o,mid-s*(half+o),e),P(u+s*run,mid,y+rise)],color,slate);
      else if(kind==='jerkin'){const cut=y+rise*(1-run/half),w=run;slopeFace(set,[P(u-s*o,mid+s*w,cut),P(u-s*o,mid-s*w,cut),P(u+s*run,mid,y+rise)],color,slate);endFace([P(u,mid+s*half,y),P(u,mid-s*half,y),P(u,mid-s*w,cut),P(u,mid+s*w,cut)])}
      else endFace([P(u,mid+s*half,y),P(u,mid-s*half,y),P(u,mid,y+rise)]);
    }
  }
  function endFace(q){
    const a=q[0],b=q[1],l=hypot(b[0]-a[0],b[2]-a[2]),f=([x,h,z])=>[x,h,z,((x-a[0])*(b[0]-a[0])+(z-a[2])*(b[2]-a[2]))/l,h-y];
    const win=gableWin&&l>4?{...gableWin,bay:l,w:min(gableWin.w/l,.6),floor:rise+2,sill:gableWin.sill/(rise+2),h:min(gableWin.h,rise*.55)/(rise+2),seed:3}:null;
    hallFace(set,q.map(f),gable,gableKind,win);
  }
  // Something to land on that knows its slope. It reaches down to the ground, so it is tall enough to swing from.
  const under=withinPlan(oblong(at,u0,u1,v0,v1),plan),low=min(foot===null?lowestAt(under):foot??y,y-5),b=partWall(under,low,y+rise*.5,''),[ax,az]=at(0,0),[bx,bz]=at(1,0),[cx,cz]=at((u0+u1)/2,mid);
  b.roof={x:cx-b.x,z:cz-b.z,ux:bx-ax,uz:bz-az,half,span:(u1-u0)/2,hipped:kind==='hip'?run:0,h:y-low,rise};b.placed=true;b.map=false;
  return {at,u0,u1,mid,half,rise,y,pitch,kind,run};
}
// A steep lower slope all round under a low top. Null if the outline is too jagged for it.
function mansard(set,q,y,rise,color,slate=9,deep=1.1,top='#6d6a6c'){
  let up=null;for(const d of [deep,deep*.6,deep*.3])if(up=inset(q.flat(),d))break;
  up=up?pairsOf(up):q;
  eachEdge(q,(a,b,i)=>{const c=up[i],d=up[(i+1)%up.length];slopeFace(set,[[a[0],y,a[1]],[b[0],y,b[1]],[d[0],y+rise,d[1]],[c[0],y+rise,c[1]]],color,slate)});
  capRoof(set,up,y+rise,top);return up;
}
// Its strips run along the longest side.
function capRoof(set,q,y,color,holes=[],kind=wallKinds.deck){
  let long=0,ux=1,uz=0;eachEdge(q,(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);if(l>long){long=l;ux=(b[0]-a[0])/l;uz=(b[1]-a[1])/l}});
  triangles(new Float32Array(q.flat()),holes,t=>hallFace(set,(()=>{const f=t.map(([x,z])=>[x,y,z,x*ux+z*uz,z*ux-x*uz]),[a,b,c]=t;return (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>0?f.reverse():f})(),color,kind));
}
// A dormer whose window stands at x, z and looks along nx, nz; its sides run back into the roof.
function dormer(set,trimSet,x,z,nx,nz,y,{w=1.4,h=1.7,back=2.4,kind='gable',wall='#f1ece0',roof='#55525a',win='sash',trim='#f4efe4',tone=0}){
  const at=axes(x,z,nz,-nx),q=oblong(at,-w/2,w/2,-back,0),pane={kind:win,trim,bay:w,count:1,w:w*.72,h:h*.84,sill:h*.08,floor:h,tone};
  if(kind==='cant'){
    // Three windows round a canted front, under a low hipped roof.
    const c=w*.27,e=.14,t=y+h,ring=k=>[at(-w/2-k,-back),at(-w/2-k,-c-k*.4),at(-w/2+c-k*.4,k),at(w/2-c+k*.4,k),at(w/2+k,-c-k*.4),at(w/2+k,-back)],p=ring(0),o=ring(e);
    for(let i=0;i<5;i++){const [a,b]=[p[i],p[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]);hallWall(set,a,b,y,t,wall,0,i>0&&i<4?{...pane,bay:l,w:l*.8}:null)}
    const r=ring(-w*.3).map(([X,Z])=>[X,t+.5,Z]);skyTint.set(trim);for(let i=0;i<5;i++)roofFace(trimSet,[[o[i][0],t-.05,o[i][1]],[o[i+1][0],t-.05,o[i+1][1]],[o[i+1][0],t+.14,o[i+1][1]],[o[i][0],t+.14,o[i][1]]],skyTint);
    skyTint.set(roof);for(let i=0;i<5;i++)roofFace(trimSet,[[o[i][0],t+.14,o[i][1]],[o[i+1][0],t+.14,o[i+1][1]],r[i+1],r[i]],skyTint);roofFace(trimSet,r,skyTint);return;
  }
  hallWall(set,q[2],q[3],y,y+h,wall,0,pane);hallWall(set,q[1],q[2],y,y+h,roof,3);hallWall(set,q[3],q[0],y,y+h,roof,3);
  const P=(u,v,k)=>{const [a,b]=at(u,v);return [a,k,b]},e=.16,t=y+h;skyTint.set(roof);
  if(kind==='gable'||kind==='ped'){
    const r=t+w*(kind==='ped'?.36:.52);
    roofFace(trimSet,[P(w/2+e,e,t-.06),P(w/2+e,-back,t-.06),P(0,-back-.4,r),P(0,e,r)],skyTint);roofFace(trimSet,[P(-w/2-e,-back,t-.06),P(-w/2-e,e,t-.06),P(0,e,r),P(0,-back-.4,r)],skyTint);
    skyTint.set(kind==='ped'?trim:wall);roofFace(trimSet,[P(-w/2,.02,t),P(w/2,.02,t),P(0,.02,r-.05)],skyTint);
  }else if(kind==='arch'){
    let last=[w/2+e,t];for(let i=1;i<=6;i++){const a=i*PI/6,p=[(w/2+e)*cos(a),t+w*.42*sin(a)];roofFace(trimSet,[P(last[0],e,last[1]),P(last[0],-back,last[1]),P(p[0],-back,p[1]),P(p[0],e,p[1])],skyTint);last=p}
    skyTint.set(trim);const face=[];for(let i=0;i<=6;i++){const a=i*PI/6;face.push(P((w/2+e*.4)*cos(a),.03,t+w*.36*sin(a)))}roofFace(trimSet,face,skyTint);
  }else if(kind==='hip'){
    const r=t+w*.42;roofFace(trimSet,[P(w/2+e,e,t),P(w/2+e,-back,t),P(0,-back,r),P(0,-w*.45,r)],skyTint);roofFace(trimSet,[P(-w/2-e,-back,t),P(-w/2-e,e,t),P(0,-w*.45,r),P(0,-back,r)],skyTint);roofFace(trimSet,[P(-w/2-e,e,t),P(w/2+e,e,t),P(0,-w*.45,r)],skyTint);
  }else roofFace(trimSet,[P(-w/2-e,e,t),P(w/2+e,e,t),P(w/2+e,-back,t+(kind==='shed'?.5:.05)),P(-w/2-e,-back,t+(kind==='shed'?.5:.05))],skyTint);
}
function chimney(set,trimSet,x,z,ux,uz,low,high,w=1.1,d=.7,color='#8d4334',cap='#c9bfae'){
  const at=axes(x,z,ux,uz),q=oblong(at,-w/2,w/2,-d/2,d/2);eachEdge(q,(a,b)=>hallWall(set,a,b,low,high,color,1));
  // A corbelled head, a stone cap and clay pots.
  const fine=trimSet.fine??trimSet;skyTint.set(color).multiplyScalar(.8);prism(fine,oblong(at,-w/2-.1,w/2+.1,-d/2-.1,d/2+.1),high-.42,high-.05,'#'+skyTint.getHexString());prism(fine,oblong(at,-w/2-.16,w/2+.16,-d/2-.16,d/2+.16),high-.05,high+.14,cap);
  if(w<2.6)for(const s of w>.9?[-1,1]:[0]){const [px,pz]=at(s*w*.24,0);prism(fine,ringOf(px,pz,.15,6),high+.14,high+.58,'#a8694c')}
}
// A little tower on a roof: 'square' or 'octagon', with a dome, a hipped cap or a spire.
function cupola(set,trimSet,x,z,y,{r=1.5,h=2.4,base=1,n=8,cap='dome',color='#f4efe4',roof='#d3a83f',win='arch',spike=1.6,turn=PI/8,ux=1,uz=0}){
  const ringAt=k=>n===4?oblong(axes(x,z,ux,uz),-k,k,-k,k):ringOf(x,z,k,n,turn);
  if(base)prism(trimSet,ringAt(r*1.22),y-1.2,y+base,color);
  eachEdge(ringAt(r),(a,b)=>hallWall(set,a,b,y+base,y+base+h,color,0,{kind:win,trim:color,bay:9,count:1,w:r*(n===4?1.25:.62),h:h*.82,sill:h*.06,floor:h}));
  prism(trimSet,ringAt(r*1.18),y+base+h,y+base+h+.28,color);
  const t=y+base+h+.28;
  if(cap==='dome')lathe(trimSet,x,z,domeOf(r*1.02,t,r*1.05,5,.97),max(8,n*2),[roof]);
  else if(cap==='bell')lathe(trimSet,x,z,[[r*1.1,t],[r*.95,t+r*.35],[r*.5,t+r*.8],[r*.2,t+r*1.5]],max(8,n),[roof]);
  else taper(trimSet,ringAt(r*1.2),t,t+r*(cap==='spire'?4:.8),cap==='spire'?.02:.12,roof);
  if(spike)lathe(trimSet,x,z,[[.09,t+r*(cap==='spire'?3.7:.7)],[.05,t+r*(cap==='spire'?3.9:1)+spike],[0,t+r*(cap==='spire'?4:1)+spike+.1]],5,['#c9a24a']);
}

// ---------- Doorways. Each stands at x, z on a wall with its ground at y; `f` runs along the wall (u) and out of it (v).
// Posts stand clear of the way to the door.
const midway=u=>abs(u)<.86?(u<0?-.86:.86):u;
const porchParts={
  // Columns under a flat entablature or a pediment, on a floor one or more steps up.
  portico(o,{w=3.2,d=1.7,h=3.1,n=2,top='ped',r=.17,color,roof,few}){
    const half=w/2,row=[];for(let i=0;i<n;i++)if(n<3||i*2!==n-1)row.push(o.f(midway(lerp(-half+.28,half-.28,n>1?i/(n-1):.5)),d-.3));
    o.steps(half,d);columns(few?o.trimSet.fine:o.trimSet,row,o.floor,o.floor+h,r,color);for(const s of [-1,1])prism(o.trimSet,oblong(o.at,s*(half-.28)-.15,s*(half-.28)+.15,0,.16),o.floor,o.floor+h,color,false);
    for(const [x,z] of row)solidPart(ringOf(x,z,r*1.3,4,PI/4),o.floor-.5,h+.5);
    prism(o.trimSet,oblong(o.at,-half,half,-.05,d),o.floor+h,o.floor+h+.42,color);prism(o.trimSet,oblong(o.at,-half-.14,half+.14,-.05,d+.14),o.floor+h+.42,o.floor+h+.56,color);
    if(top==='ped')o.pediment(half+.14,d+.14,o.floor+h+.56,w*.2,color,roof);
    if(top==='arch'){
      // A barrel roof, its front filled in.
      const y=o.floor+h+.56,R=half+.14,H=w*.2,P=(a,v)=>{const [x,z]=o.f(-R*cos(a),v);return [x,y+sin(a)*H,z]},n=8,face=[];
      for(let i=0;i<=n;i++)face.push(P(i*PI/n,d+.14));skyTint.set(color);roofFace(o.trimSet,face,skyTint);
      skyTint.set(roof??color);for(let i=0;i<n;i++)roofFace(o.trimSet,[P(i*PI/n,d+.2),P((i+1)*PI/n,d+.2),P((i+1)*PI/n,-.05),P(i*PI/n,-.05)],skyTint);
    }
    if(top==='rail')railings(o.trimSet,[o.f(-half+.1,.1),o.f(-half+.1,d-.05),o.f(half-.1,d-.05),o.f(half-.1,.1)],o.floor+h+.56,.75,color);
  },
  // A house porch: posts, a rail either side of the steps and a low roof.
  porch(o,{w=6,d=2.1,h=2.7,n=4,color,roof='#5c5a5c',rail=true,off=0,go=off}){ // `go`: where the steps are, if not in the middle.
    const half=w/2,row=[];for(let i=0;i<n;i++)if(n<3||i*2!==n-1)row.push(midway(lerp(-half+.15,half-.15,i/(n-1))+off));
    o.steps(half,d,off,1.1,go);for(const u of row){const [x,z]=o.f(u,d-.2);prism(o.trimSet,ringOf(x,z,.14,4,PI/4),o.floor,o.floor+h,color,false);solidPart(ringOf(x,z,.2,4,PI/4),o.floor-.5,h+.5)}
    prism(o.trimSet,oblong(o.at,off-half,off+half,d-.32,d-.06),o.floor+h-.3,o.floor+h,color);
    if(rail)for(let i=0;i<n-1;i++)if(row[i]>1||row[i+1]<-1)railings(o.trimSet.fine,[o.f(row[i],d-.2),o.f(row[i+1],d-.2)],o.floor+.1,.75,color,.3,99);
    const P=(u,v,y)=>{const [x,z]=o.f(u,v);return [x,y,z]},a=o.floor+h,e=.3;skyTint.set(roof);
    roofFace(o.trimSet,[P(off-half-e,d+e,a),P(off+half+e,d+e,a),P(off+half-.3,0,a+.75),P(off-half+.3,0,a+.75)],skyTint);
    for(const s of [-1,1])roofFace(o.trimSet,[P(off+s*(half+e),d+e,a),P(off+s*(half+e),0,a),P(off+s*(half-.3),0,a+.75)],skyTint);
    skyTint.set(color);roofFace(o.trimSet,[P(off-half-e,d+e,a),P(off+half+e,d+e,a),P(off+half+e,0,a),P(off-half-e,0,a)],skyTint);
  },
  // A roof on brackets.
  hood(o,{w=2,d=.95,h=2.75,color,roof}){
    o.steps(w/2,.95);prism(o.trimSet,oblong(o.at,-w/2,w/2,-.05,d),o.floor+h,o.floor+h+.22,color);for(const s of [-1,1])prism(o.trimSet,oblong(o.at,s*(w/2-.12)-.09,s*(w/2-.12)+.09,0,d*.7),o.floor+h-.55,o.floor+h,color,false);
    o.pediment(w/2+.05,d+.05,o.floor+h+.22,w*.24,color,roof);
  },
  // Flat stone round the door, with a pediment on pilasters.
  surround(o,{w=2.1,h=2.9,color,top='ped',roof}){
    o.steps(w/2,1);for(const s of [-1,1])prism(o.trimSet,oblong(o.at,s*(w/2-.17)-.17,s*(w/2-.17)+.17,0,.2),o.floor-.1,o.floor+h,color,false);
    prism(o.trimSet,oblong(o.at,-w/2-.06,w/2+.06,-.02,.28),o.floor+h,o.floor+h+.4,color);
    if(top==='ped')o.pediment(w/2+.12,.34,o.floor+h+.4,w*.26,color,roof??color);
    else if(top==='arch'){skyTint.set(color);const p=[];for(let i=0;i<=8;i++){const a=i*PI/8,[x,z]=o.f((w/2+.05)*cos(a),.2);p.push([x,o.floor+h+.4+sin(a)*w*.3,z])}roofFace(o.trimSet,p,skyTint)}
  },
  // Only the steps.
  stoop(o,{w=1.9}){o.steps(w/2,1)},
  fan(o,{w=1.9,color}){o.steps(w/2+.1,1);archPanel(o.trimSet,o.f,0,.05,w/2,o.floor-.1,o.floor+2.25+w/2,color);archPanel(o.trimSet,o.f,0,.09,w/2-.2,o.floor+1,o.floor+2.05+w/2,'#31475a')},
  // A deep round arch of rough stone, dark inside.
  arch(o,{w=3.4,h=3.6,color}){
    o.steps(w/2,1.1);const n=9;for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n,r=w/2,R=w/2+.62,y=o.floor+h-w/2;skyTint.set(color).multiplyScalar(i%2?1:.86);
      const p=(k,t,v)=>{const [x,z]=o.f(k*cos(t),v);return [x,y+k*sin(t),z]};roofFace(o.trimSet,[p(r,a,.22),p(R,a,.22),p(R,b,.22),p(r,b,.22)],skyTint);roofFace(o.trimSet,[p(R,a,.22),p(R,a,0),p(R,b,0),p(R,b,.22)],skyTint)}
    for(const s of [-1,1])prism(o.trimSet,oblong(o.at,s*(w/2+.31)-.31,s*(w/2+.31)+.31,0,.22),o.floor-.5,o.floor+h-w/2,color,false);
    archPanel(o.trimSet,o.f,0,.06,w/2,o.floor-.3,o.floor+h,'#1d1a1c');
  },
  // Glass doors under a thin canopy.
  glass(o,{w=5,d=1.8,h=2.9,color='#53585c',canopy=true}){
    const win={kind:'doors',trim:color,bay:1.9,w:1.9,h:h-.08,sill:0,floor:h,tone:1};hallWall(o.set,o.f(-w/2,.12),o.f(w/2,.12),o.y-.05,o.y+h,color,0,win,o.y);
    if(canopy)prism(o.trimSet,oblong(o.at,-w/2-.3,w/2+.3,-.05,d),o.y+h,o.y+h+.24,color);
  }
};
// An iron lantern on a wall, u metres from the door.
function wallLantern({trimSet,spot:p,floor},u,y=1.95){
  if(abs(u-p.mid)>p.l/2-.35)return;trimSet=trimSet.trim??trimSet;
  const o=(k,a,b)=>oblong((s,t)=>[p.x+p.ux*(u+s)+p.nx*t,p.z+p.uz*(u+s)+p.nz*t],-k,k,a,b);
  prism(trimSet,o(.05,-.02,.2),floor+y+.42,floor+y+.48,'#26262a');prism(trimSet,o(.11,.1,.32),floor+y,floor+y+.34,'#f0c766');
  prism(trimSet,o(.15,.06,.36),floor+y+.34,floor+y+.42,'#26262a');prism(trimSet,o(.13,.08,.34),floor+y-.05,floor+y,'#26262a');
}
// Iron handrails down a flight, from v0 at height y0 to v1 at y1.
function handrail(set,f,u,v0,y0,v1,y1){
  set=set.fine??set;
  const P=(a,v,y)=>{const [x,z]=f(u+a,v);return [x,y,z]},iron='#2b2a2e',h=.88;skyTint.set(iron);
  roofFace(set,[P(-.04,v0,y0+h),P(.04,v0,y0+h),P(.04,v1,y1+h),P(-.04,v1,y1+h)],skyTint);
  for(const s of [-.04,.04])roofFace(set,s<0?[P(s,v0,y0+h),P(s,v1,y1+h),P(s,v1,y1+h-.07),P(s,v0,y0+h-.07)]:[P(s,v1,y1+h),P(s,v0,y0+h),P(s,v0,y0+h-.07),P(s,v1,y1+h-.07)],skyTint);
  for(const [v,y] of [[v0,y0],[v1,y1]])prism(set,oblong(f,u-.035,u+.035,v-.035,v+.035),y-.1,y+h,iron);
}
// How many steps lead from a landing at height `floor` before a door down to the ground: `n` treads, each `rise` high and
// `run` deep, from `room` metres out. They get steeper where the street or a walk along the front leaves less room for
// them, and at last a landing with no posts on it (`slim`) gets shorter.
const flightKinds=[[.172,.3],[.182,.28],[.2,.26],[.23,.26],[.2,.26,.55],[.24,.24,.5]];
function doorFlight(ground,spot,floor,room,slim){
  const [x,z]=spot(0),[X,Z]=spot(1),nx=X-x,nz=Z-z,near=streetsNear(x,z,14),kinds=slim?flightKinds:flightKinds.slice(0,4);
  const passing=(a,b)=>(wayGrid.get(floor0(a/16)*4096+floor0(b/16))??noWalls).some(s=>{const dx=s[2]-s[0],dz=s[3]-s[1];return (s[5]==='w'||s[5]==='f')&&abs(dx*nx+dz*nz)<.5*hypot(dx,dz)&&segmentGap(a,b,s)<0});
  const lay=(r,run,n)=>({n,run,room:r,rise:(floor-ground(r+n*run+.15))/(n+1)});
  for(const strict of [true,false])for(const k of kinds){
    const [most,run,r=room]=k;let n=0;while(n<30&&lay(r,run,n).rise>most)n++;
    const open=m=>{const [a,b]=spot(r+m*run+.1);return gapTo(a,b,near)>(strict?.15:.02)&&!(strict&&passing(a,b))};
    if(!n||open(n))return lay(r,run,n);
    if(strict||k!==kinds.at(-1))continue;
    while(n>1&&!open(n))n--;return lay(r,run,n);
  }
}
// A landing or step: drawn down to the ground, but as a wall low enough to stand on (see standCap in play.js).
function tread(set,q,low,top,color){prism(set.fine??set,q,low,top,color);const b=solidPart(q,top-1,1);b.step=true;return b}
// Every doorway that raisePorch() made, for checks that its steps can be climbed.
const porches=[];
function raisePorch(set,trimSet,spot,o){
  porches.push({spot,o});
  const {x,z,ux,uz,nx,nz}=spot,f=(u,v)=>[x+ux*u+nx*v,z+uz*u+nz*v],at=f,y=spot.y,floor=spot.floor;
  // From inside the building a front runs right to left, so what `oblong` makes of `f` is turned over: put it right.
  const flip=(u,v)=>f(u,v),tool={set,trimSet,f,at:flip,y,floor,
    steps(half,d,off=0,open=half,go=off){
      // The landing, then steps down to the ground, wherever it lies at their foot.
      if(o.flat)return;if(o.wide)half=open=o.wide/2; // A flight broader than the doorway.
      let room=onWayTools(x,z,nx,nz,ux,uz,half,d)?d:min(d,.9),stone=o.step||'#b9ad9c',lie=(u,v)=>elevation(...f(go+u,v)),deep=min(y,lie(-half,room),lie(half,room))-.3;
      const plan=doorFlight(v=>lie(0,v),v=>f(go,v),floor,room,d<=1.2),{n,rise,run}=plan;room=plan.room;
      tread(trimSet,oblong(f,off-half,off+half,-.1,room),deep,floor,stone);skyTint.set(stone).multiplyScalar(.93);const shade='#'+skyTint.getHexString();
      for(let i=1;i<=n;i++){
        const a=room+(i-1)*run,b=a+run,t=floor-i*rise,low=min(lie(-open,b),lie(open,b),lie(0,b),t);
        tread(trimSet,oblong(f,go-open-.1,go+open+.1,a,b),low-.3,t,i%2?shade:stone);
      }
      if(n*rise>.4&&o.rails!==0)for(const s of o.wide?[0]:[-1,1])handrail(trimSet,f,go+s*(open-.02),room-.06,floor,room+n*run-.12,floor-n*rise);
    },
    pediment(half,d,low,h,color,roof){
      const P=(u,v,k)=>{const [a,b]=f(u,v);return [a,k,b]};skyTint.set(roof??color);roofFace(trimSet,[P(-half-.08,d+.08,low),P(-half-.08,-.05,low),P(0,-.05,low+h),P(0,d+.08,low+h)],skyTint);roofFace(trimSet,[P(half+.08,-.05,low),P(half+.08,d+.08,low),P(0,d+.08,low+h),P(0,-.05,low+h)],skyTint);
      skyTint.set(color);roofFace(trimSet,[P(-half,d,low),P(half,d,low),P(0,d,low+h-.04)],skyTint);
    }};
  if(o.leaf!==null&&o.kind!=='glass'){
    const fine=trimSet.fine??trimSet;
    const pair=o.pair,half=pair?.95:.54,leaf=o.leaf||'#2f4a43',tall=o.tall||2.15,v=o.kind==='arch'?.1:.07;
    if(!['fan','arch'].includes(o.kind)){wallPanel(fine,f(-half-.16,v),f(half+.16,v),floor-.05,floor+tall+.55,o.color,0);wallPanel(fine,f(-half,v+.03),f(half,v+.03),floor+tall+.1,floor+tall+.42,'#31475a',0)}
    for(const s of pair?[-1,1]:[0]){const c=s*.48,w=pair?.45:.5;wallPanel(fine,f(c-w,v+.05),f(c+w,v+.05),floor,floor+tall,leaf,0);skyTint.set(leaf).multiplyScalar(.72);const shade='#'+skyTint.getHexString();for(const [a,b] of [[.16,.9],[1.05,tall-.18]])wallPanel(fine,f(c-w+.13,v+.07),f(c+w-.13,v+.07),floor+a,floor+b,shade,0)}
    const [kx,kz]=f(pair?.12:.36,v+.13);prism(fine,ringOf(kx,kz,.05,4),floor+1,floor+1.1,'#d9b260');
  }
  porchParts[o.kind]?.(tool,o);
}
// Whether a landing `d` deep leaves the streets and walks beside it free. A walk that ends at the door may touch it.
function onWayTools(x,z,nx,nz,ux,uz,half,d){
  for(const s of [-1,1])for(const v of [.5,1]){
    const X=x+ux*s*half+nx*(d*v+.9),Z=z+uz*s*half+nz*(d*v+.9);
    if((wayGrid.get(floor0(X/16)*4096+floor0(Z/16))??noWalls).some(w=>(w[5]==='v'||typeof w[5]==='object')&&segmentGap(X,Z,w)<.2))return false;
  }
  return true;
}
