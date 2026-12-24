// ---------- The pen
// The look is an animator's rough: flat colour, black, and a nearly dry nib. A line is a hairline that swells where
// it lands or turns, gives out for a moment and is picked up again a little to one side; every side of a shape is its
// own pull and runs past its corner. Nothing wobbles. The same pen draws the sky, the textures and the paper of the
// interface; inkPass() below gives the world its contours.
const inkColor='#1d1512', paperColor='#fbf7ec';
// The lettering of the interface, for pictures and tags drawn on a canvas. It comes with the page and is ready in a moment.
const lettering="'League Spartan',Georgia,serif";
document.fonts?.load('800 20px '+lettering).then(()=>{if(typeof lettered==='function')lettered()},()=>{});
// Random numbers of its own, so that a drawing never shifts the campus's layout.
function penRandom(a){
  return()=>{a=a+0x6d2b79f5>>>0;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
}
const penNoise=seed=>{const r=penRandom(seed*2654435761+97>>>0),v=Array.from({length:64},()=>r()*2-1);return x=>{const i=floor(x),f=x-i;return lerp(v[i&63],v[i+1&63],f*f*(3-2*f))}};
const easeIn=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// A smooth curve through the points (Catmull-Rom), as close-set points.
function curve(p,closed=false,step=2){
  const n=p.length,out=[],at=i=>closed?p[(i%n+n)%n]:p[clamp(i,0,n-1)];
  for(let i=0;i<(closed?n:n-1);i++){
    const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],k=max(2,Math.ceil(hypot(c[0]-b[0],c[1]-b[1])/step));
    for(let j=0;j<k;j++){const t=j/k;out.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)))}
  }
  out.push(closed?out[0]:p[n-1]);return out;
}
// The points along straight sides, for shapes with corners.
function sides(p,closed=false,step=2){
  const out=[],n=p.length;
  for(let i=0;i<(closed?n:n-1);i++){
    const a=p[i],b=p[(i+1)%n],k=max(2,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/step));
    for(let j=0;j<k;j++)out.push([lerp(a[0],b[0],j/k),lerp(a[1],b[1],j/k)]);
  }
  out.push(closed?p[0]:p[n-1]);return out;
}
// One pull of the nib: the outline of a stroke along close-set points, as an array of points.
function pull(d,{w=1.4,from=1.25,to=.45,head=.05,tail=.16,press=.2,seed=0,swell=[]}={}){
  const n=d.length,len=[0],lean=penNoise(seed+11),l=[],r=[];
  for(let i=1;i<n;i++)len.push(len[i-1]+hypot(d[i][0]-d[i-1][0],d[i][1]-d[i-1][1]));
  const all=len[n-1]||1;
  for(let i=0;i<n;i++){
    const a=d[max(0,i-1)],b=d[min(n-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],m=hypot(x,y)||1;
    let k=(from+(1-from)*easeIn(len[i]/all/head))*(to+(1-to)*easeIn((all-len[i])/all/tail))*(1+press*lean(len[i]*.06));
    for(const [at,wide,more] of swell)k+=more*Math.exp(-(((len[i]-at)/wide)**2));
    const h=max(w*.04,w*k/2);l.push([d[i][0]-y/m*h,d[i][1]+x/m*h]);r.push([d[i][0]+y/m*h,d[i][1]-x/m*h]);
  }
  return l.concat(r.reverse());
}
// The dry nib along close-set points. It splits at corners, where each side runs past, and gives out along long
// stretches: the next pull starts beside the end of the last one or leaves a sliver of paper. `unit` is the size of
// its habits in pixels, `gaps` how often it gives out and `over` how far it overshoots.
function dryPulls(d,{w=1.4,seed=0,unit=1,gaps=1,over=1}={}){
  const n=d.length,r=penRandom(seed*6151+29),len=[0],u=unit;
  for(let i=1;i<n;i++)len.push(len[i-1]+hypot(d[i][0]-d[i-1][0],d[i][1]-d[i-1][1]));
  const turns=[],reach=2.6*u;let a=0,b=0;
  for(let i=1;i<n-1;i++){
    while(len[i]-len[a]>reach)a++;while(b<n-1&&len[b]-len[i]<reach)b++;
    const t=atan2(d[b][1]-d[i][1],d[b][0]-d[i][0])-atan2(d[i][1]-d[a][1],d[i][0]-d[a][0]),k=abs(atan2(sin(t),cos(t))),last=turns[turns.length-1];
    if(k<.62)continue;
    if(last&&len[i]-len[last[0]]<reach*1.6){if(k>last[1])turns[turns.length-1]=[i,k]}else turns.push([i,k]);
  }
  const runs=[];let from=0;
  for(const [i] of turns)if(len[i]-len[from]>=3*u&&len[n-1]-len[i]>=3*u){runs.push([from,i,from>0,true]);from=i}
  runs.push([from,n-1,from>0,false]);
  const near=l=>{let i=1;while(i<n-1&&len[i]<l)i++;return i},parts=[];
  for(const [s,e,first,end] of runs){
    const long=len[e]-len[s],count=long*gaps<44*u?0:min(6,round(long*gaps/((62+r()*70)*u)));let start=s,how=first;
    for(let k=1;k<=count;k++){
      const l=len[s]+long*(k+(r()-.5)*.7)/(count+1);
      if(r()<.55){parts.push([start,near(l+(2+r()*7)*u),how,false]);start=near(l-r()*4*u);how='beside'}
      else{parts.push([start,near(l-(.6+r()*2.2)*u),how,false]);start=near(l+(.5+r()*1.8)*u);how=false}
    }
    parts.push([start,e,how,end]);
  }
  return parts.flatMap(([s,e,how,end],i)=>{
    let p=d.slice(s,e+1);if(p.length<2)return [];
    const size=len[e]-len[s],slip=how==='beside'?(.7+r()*.9)*w*(r()<.5?-1:1):0,swell=[];
    if(slip)p=p.map((q,j)=>{
      const next=p[min(p.length-1,j+1)],was=next===q?p[j-1]:q,x=next[0]-was[0],y=next[1]-was[1],l=hypot(x,y)||1,f=slip*(1-.8*easeIn((len[s+j]-len[s])/min(size,26*u)));
      return [q[0]-y/l*f,q[1]+x/l*f];
    });
    const past=(p,q,far)=>{const l=hypot(p[0]-q[0],p[1]-q[1])||1;return [p[0]+(p[0]-q[0])/l*far,p[1]+(p[1]-q[1])/l*far]};
    if(how===true)p.unshift(past(p[0],p[min(3,p.length-1)],over*r()*2.4*u));
    if(end)p.push(past(p[p.length-1],p[max(0,p.length-4)],over*r()*3*u));
    if(how===true&&r()<.7)swell.push([r()*2*u,(1.4+r()*2.2)*u,.4+r()*.9]);
    if(end&&r()<.55)swell.push([size-r()*3*u,(1.6+r()*3)*u,.4+r()*1.1]);
    if(size>26*u&&r()<.42)swell.push([size*(.12+.76*r()),(3+r()*6)*u,.4+r()*.8]);
    const short=size<12*u;
    return [pull(p,{w:w*(.68+r()*.18),head:short?.25:min(.3,4*u/size),from:1.1+r()*.7,tail:short?.6:.1+r()*.16,to:.2+r()*.35,press:.24,swell,seed:seed*31+i*7})];
  });
}
function fillShape(c,p,color){c.beginPath();for(const q of p)c.lineTo(q[0],q[1]);c.closePath();c.fillStyle=color;c.fill()}
function dryLine(c,d,color,look){for(const p of dryPulls(d,look))fillShape(c,p,color)}
// A flat nib drawn along a shallow curve, with the pressure off at both ends.
// A frame of four pulls.
function inkFrame(c,x,y,w,h,color=inkColor,weight=3,seed=1){
  dryLine(c,sides([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],true,max(2,weight)),color,{w:weight*1.3,seed,unit:weight*1.4,gaps:.5});
}
function flick(c,x,y,dx,dy,weight,color,bow=0){
  const mid=y+dy*.53+bow;c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(x+dx*.53,mid-weight,x+dx,y+dy);c.quadraticCurveTo(x+dx*.53,mid+weight,x,y);
  if(color){c.fillStyle=color;c.fill()}
}
// A small patch of leaning strokes: how this hand draws shade.
function hatch(c,x,y,n,length,color,gap=3.7,weight=1.1){
  for(let i=0;i<n;i++){const h=length*(.7+.32*sin(i*7.7));flick(c,x+i*gap,y-.4*i,h*.72,-h,weight,color)}
}

// ---------- Ink on the world
// The scene is drawn into a picture with its depth, and inkPass() draws that on the screen with contours. 1/depth is
// a straight line across any flat surface, however steeply it is seen. So a jump in it is an outline and a bend in it
// a corner, and flat ground never fills with false lines. The lines change weight and break with noise that is fixed
// to the world, and shade is hatched on the surface itself, so nothing crawls when the camera moves. Low skips all of
// this and draws straight to the screen.
const inked=()=>detailLevel()!=='Low';
// Red: how hard the pen presses. Green: where it runs dry. Blue: patches of hatching.
const penMarks=(()=>{
  const n=256,data=new Uint8Array(n*n*4),r=penRandom(68),layer=(size)=>{
    const g=Array.from({length:size*size},r),q=n/size;
    return (x,y)=>{const u=x/q,v=y/q,i=floor(u),j=floor(v),f=easeIn(u-i),h=easeIn(v-j),at=(a,b)=>g[(a%size)+(b%size)*size];return lerp(lerp(at(i,j),at(i+1,j),f),lerp(at(i,j+1),at(i+1,j+1),f),h)};
  },a=layer(16),b=layer(32),c=layer(8),d=layer(16);
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){data[k]=255*(a(x,y)*.65+b(x,y)*.35);data[k+1]=255*b(x,y);data[k+2]=255*(c(x,y)*.6+d(x,y)*.4);data[k+3]=255}
  const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
})();
const hatchArt=texture(512,512,(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h);
  const r=penRandom(812);
  // Leaning pulls in loose rows, drawn again past each edge so that the tile repeats.
  for(let row=0;row<8;row++)for(let i=0;i<34;i++){
    const x=(i+r()*.5)*w/34,y=(row+.9+r()*.28)*h/8,l=34+r()*42,k=1.5+r()*2.1;
    if(r()<.12)continue;
    for(const X of [x-w,x,x+w])for(const Y of [y,y+h,y-h])if(X>-90&&X<w+20&&Y>-20&&Y<h+90)flick(c,X,Y,l*.66,-l,k,'#000');
  }
},true);
hatchArt.colorSpace=T.NoColorSpace;
const inkPass={
  target:null,scene:new T.Scene(),lens:new T.OrthographicCamera(-1,1,1,-1,0,1),size:new T.Vector2(),
  // How dark the ink and the hatching are now, and what the hatching is drawn with: applyWeather() sets them.
  look:{color:{value:null},depth:{value:null},marks:{value:penMarks},hatching:{value:hatchArt},pixel:{value:new T.Vector2()},near:{value:1},far:{value:2},
    turn:{value:new T.Matrix4()},ray:{value:new T.Vector4()},eye:{value:new T.Vector3()},wide:{value:1},grade:{value:.001},
    ink:{value:new T.Color(inkColor)},haze:{value:new T.Color()},air:{value:0},shade:{value:.72},...printLook}
};
{
  const u=inkPass.look;
  const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,
    vertexShader:'varying vec2 at;void main(){at=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D color,marks,hatching;uniform highp sampler2D depth;
uniform vec2 pixel;uniform vec4 ray;uniform mat4 turn;uniform vec3 eye,ink,haze;uniform float near,far,wide,grade,air,shade;
varying vec2 at;
${printCode}
// One over the distance ahead of the camera.
float q(vec2 o){return (1.-textureLod(depth,at+o*pixel,0.).r*(far-near)/far)/near;}
// A tile at the size for this distance, blended into the one of twice the size. Mostly only one of them shows.
vec4 blend(sampler2D tile,vec2 h,vec2 x,vec2 y,float k,float t){
  if(t<=0.)return textureGrad(tile,h*k,x*k,y*k);
  vec4 wide1=textureGrad(tile,h*.5*k,x*.5*k,y*.5*k);
  return t>=1.?wide1:mix(textureGrad(tile,h*k,x*k,y*k),wide1,t);
}
vec3 spot(float k){vec3 v=vec3((at*2.-1.)*ray.xy+ray.zw,-1.)/k;return (turn*vec4(v,1.)).xyz;}
// How much something stands above the plane through this point, far1 pixels away in the direction a.
float rises(vec2 g1,float o,float a,float far1,float reach,float facing){
  vec2 O=vec2(cos(a),sin(a))*far1;float rise=(1./max(o+dot(g1,O),1e-4)-1./max(q(O),1e-4))*facing;
  return smoothstep(.04*reach,.3*reach,rise)*(1.-smoothstep(1.6*reach,3.*reach,rise));
}
void main(){
  vec4 c=texture2D(color,at);
  float s=wide,o=q(vec2(0.)),l=q(vec2(-s,0.)),r=q(vec2(s,0.)),d=q(vec2(0.,-s)),u=q(vec2(0.,s));
  float a1=q(vec2(-s,-s)),a2=q(vec2(s,-s)),a3=q(vec2(-s,s)),a4=q(vec2(s,s));
  float l2=q(vec2(-2.*s,0.)),r2=q(vec2(2.*s,0.)),d2=q(vec2(0.,-2.*s)),u2=q(vec2(0.,2.*s));
  // The flat surface through this point. What the neighbours have beyond it lies nearer or farther.
  float gx=abs(r-o)<abs(o-l)?r-o:o-l,gy=abs(u-o)<abs(o-d)?u-o:o-d,g=grade*s;
  vec4 e1=vec4(l+gx,r-gx,d+gy,u-gy)-o,e2=vec4(a1+gx+gy,a2-gx+gy,a3+gx-gy,a4-gx-gy)-o,e3=vec4(l2+2.*gx,r2-2.*gx,d2+2.*gy,u2-2.*gy)-o;
  vec4 most=max(e1,e2),least=min(e1,e2);
  float hi=max(0.,max(max(most.x,most.y),max(most.z,most.w))),lo=min(0.,min(min(least.x,least.y),min(least.z,least.w)));
  float z=1./(o+hi),lean=length(vec2(gx,gy))/(o*g);
  // How far one is behind the other, square to the surface: slopes and far ground don't count.
  float gap=(1./max(o+lo,1./far)-z)/sqrt(1.+lean*lean);
  float outline=smoothstep(.04+z*.006,.1+z*.014,gap),bold=smoothstep(.5,2.5,gap)*(1.-smoothstep(40.,140.,z));
  // Blur which side of the jump each neighbour is on: a smooth line, however jagged the depth is.
  vec4 mid=vec4(.5*(hi+lo)),one=vec4(1.);
  float side=(4.*step(mid.x,0.)+2.*dot(step(mid,e1),one)+dot(step(mid,e2),one)+1.5*bold*dot(step(mid,e3),one))/(16.+6.*bold);
  outline*=1.-abs(side*2.-1.);
  // Railings and twigs are lines already.
  vec2 near1=max(vec2(e1.x,e1.z),vec2(e3.x,e3.z)),near2=max(vec2(e1.y,e1.w),vec2(e3.y,e3.w)),far2=-min(vec2(e1.x,e1.z),vec2(e3.x,e3.z)),far3=-min(vec2(e1.y,e1.w),vec2(e3.y,e3.w));
  vec2 slim=max(min(near1,near2),min(far2,far3));float thin=step(.45*(hi-lo),max(slim.x,slim.y));outline*=1.-.92*thin;
  // Where things crowd together in the distance, some nearer and some farther all around, the pen holds back.
  outline*=1.-.75*smoothstep(.12,.4,min(hi,-lo)/max(hi-lo,1e-6))*smoothstep(8.,24.,z);
  float loose=step(c.a,.42),moves=(1.-loose)*step(c.a,.58),lit=loose>.5?c.a/.4:moves>.5?(c.a-.44)/.12:(c.a-.6)/.4;
  // Where two flat sides meet, to a fraction of a pixel.
  vec2 s1=vec2(l-l2,d-d2),s2=vec2(r2-r,u2-u),turnBy=s2-s1,away=(vec2(l-r,d-u)+s1+s2)/(turnBy+vec2(equal(turnBy,vec2(0.))));
  vec2 sharp=smoothstep(.5,1.3,abs(turnBy)/(o*g))*step(abs(away),vec2(.85))*step(abs(vec2(gx,gy)-clamp(vec2(gx,gy),min(s1,s2),max(s1,s2)))/(o*g),vec2(.6));
  float corner=max(sharp.x*clamp((.9-abs(away.x)*s)*1.8,0.,1.),sharp.y*clamp((.9-abs(away.y)*s)*1.8,0.,1.));
  corner*=(1.-smoothstep(.02+z*.003,.05+z*.008,gap))*(1.-smoothstep(45.,150.,z))*(1.-loose)*step(2./far,o);
  // The same hand everywhere: marks fixed to the world, at a size that suits the distance.
  vec3 p=spot(o+hi);
  float level=log2(max(z,2.)/9.),f=floor(level),t=smoothstep(.25,.75,level-f);
  vec2 along=vec2(p.x+p.z,p.y*1.1+(p.x-p.z)*.41)*.075;
  vec2 alongX=dFdx(along),alongY=dFdy(along);
  float far1=exp(-z*air*1.4),line=0.;
  // Most of the picture has no line, and needs no look at the pen.
  if(max(outline-.004,corner)>0.){
    vec2 press=blend(marks,along,alongX,alongY,exp2(-f),t).rg;float nib=.42-.5*smoothstep(.3,.7,press.r);
    line=max(smoothstep(nib,nib+.62,outline)*step(.004,outline),corner*(.35+.6*press.r))*smoothstep(.22,.3,press.g+.3*bold);
    // Nothing is known past the edge of the page.
    line*=step(2.5*s,min(min(at.x,1.-at.x)/pixel.x,min(at.y,1.-at.y)/pixel.y));
  }
  vec3 e=c.rgb;
  float dist=1./o;
  if(o>.0025){
    // The way this surface faces, from its slope, and flat coordinates on it in metres.
    vec2 slope=vec2(gx,gy)/(s*2.*pixel*ray.xy),v=(at*2.-1.)*ray.xy+ray.zw;
    vec3 P=spot(o),N=normalize(vec3(-slope,o-dot(slope,v))),n=mat3(turn)*N,m=abs(n);
    vec2 h=m.y>.6?P.xz*vec2(1.,-1.):m.x>m.z?P.zy:P.xy,hx=dFdx(h),hy=dFdy(h);
    level=log2(max(dist,2.)/9.);f=floor(level);t=smoothstep(.3,.7,level-f);
    float k=exp2(-f),clear=exp(-air*1.6*dist),facing=abs(dot(N,normalize(vec3(v,-1.)))),still=1.-moves,dab=0.;
    if(rich>0.){
      float up=step(.6,n.y),px=grade*dist,open=smoothstep(.05,.2,facing);
      // Out of register, where a lens would blur. Faces stay clean, however near.
      float slip=(1.6*smoothstep(70.,260.,dist)+2.2*still*(1.-smoothstep(2.6,4.6,dist)))*s;
      if(slip>.05){e.r=texture2D(color,at+vec2(slip,-.4*slip)*pixel).r;e.b=texture2D(color,at-vec2(slip,-.4*slip)*pixel).b;}
      float lum=dot(e,vec3(.3,.59,.11)),green=smoothstep(.02,.1,e.g-max(e.r,e.b))*up;
      // The brush goes across the ground at a slant, and along a wall.
      mat2 slant=up>.5?mat2(.88,.47,-.47,.88):mat2(1.);vec2 g=slant*h,x=slant*hx*1.5,y=slant*hy*1.5;
      // Two paints on every large surface, the second laid on with a dry brush.
      vec3 brush=blend(print,g,x,y,.2*k,t).rgb;
      float pool=texture2D(marks,h*.013).b+(brush.r-.8)*.35,second=smoothstep(.49-.0006*dist,.52+.0012*dist,pool);
      float strong=rich*still*clear*open;
      e*=mix(vec3(1.),mix(vec3(1.02,1.01,.985),mix(vec3(.92,.94,.99),vec3(.955,.975,1.01),smoothstep(.7,.9,lum)),second),strong*(up>.5?1.:.65*step(-.6,n.y)*(1.-smoothstep(.55,.8,lum))));
      e*=1.-strong*(1.-brush.r)*(up>.5?mix(.34,.13,green):.26)*(1.-loose)*mix(vec3(1.),vec3(.95,.7,.38),smoothstep(.6,.9,lum))*(1.-.35*smoothstep(.75,.9,lum));
      dab=max((1.-brush.g)*up*(1.-green)*.6,(1.-brush.b)*max(green,loose*.55)*.5)*strong;
      // Where things meet it is darker: how much stands around this point, above its own plane.
      float around=0.;
      if(loose+moves<.5&&dist<160.){
        float R=clamp(.85/px,5.*s,46.*s),reach=R*px;
        vec2 g1=vec2(gx,gy)/s;
        // Four looks at the full reach, and four nearer by only if those met something: open ground is done sooner.
        for(int i=0;i<4;i++)around+=rises(g1,o,float(i)*1.5708+.39,R,reach,facing);
        if(around>0.)for(int i=0;i<4;i++)around+=rises(g1,o,float(i)*1.5708+1.1754,.55*R,reach,facing);
        around=smoothstep(.12,.7,around/8.)*(1.-smoothstep(90.,160.,dist));
      }
      // Dots: dark ones in corners and where shade begins, light ones where the light falls full.
      float apart=7.5*s*px/sqrt(max(facing,.2)),field=blend(marks,h,hx,hy,.021*k,t).b;
      float dim=max(around*.5,(1.-smoothstep(.55,.95,lit))*.34*smoothstep(.36,.5,field)*(1.-smoothstep(.5,.56,field))*still*(1.-.6*loose));
      float glow=smoothstep(.93,.99,lit)*.3*smoothstep(.52,.7,field)*still*(1.-loose)*up*(1.-.45*green);
      bool darker=dim>glow;float cover=max(dim,glow);
      if(cover>.01){
        float on=dots(h,apart,min(cover,.6),1.15*px/sqrt(max(facing,.2)))*open*rich*clear;
        e=mix(e,darker?e*.56+plum*.16:min(vec3(1.),e*1.1+.04),on*(darker?.72:.5));
      }
      // The edge that looks to the light.
      float edge=0.;
      // Bars and twigs are too thin for one: the page is behind them on the other side too.
      if(lit>.3&&dist<60.&&loose<.5&&1./max(min(q(-3.*s*sunward),q(-7.*s*sunward)),1./far)-dist<.5+.02*dist)for(int i=0;i<3;i++){
        vec2 toward=sunward*(1.7+.75*float(i))*s;float past=q(toward),flat1=o+dot(vec2(gx,gy)/s,toward);
        edge+=.333*smoothstep(.3,.9,(1./max(past,1./far)-1./max(flat1,1./far))*facing)*step(past,flat1);
      }
      edge*=smoothstep(.3,.8,lit)*max(moves,smoothstep(.16,.28,lum))*(1.-smoothstep(20.,60.,dist));
      e=mix(e,rim,edge*.6*rich*(1.-loose)*(1.-thin));
    }
    // Shade is drawn in patches of strokes, not toned.
    if(lit<.97){
      float strokes=blend(hatching,h,hx,hy,.22*k,t).r;
      float patchy=blend(marks,h,hx,hy,.021*k,t).b;
      float drawn=(1.-strokes)*smoothstep(.5,.56,patchy)*(1.-smoothstep(.55,.95,lit));
      e=mix(e,e*.42+ink*.12,drawn*shade*clear*(1.-.5*loose));
    }
    e=mix(e,e*.55+ink*.1,dab);
  }
  // Far things keep to one family of colour, and strong colours last longest.
  if(rich>0.&&o>1.5/far){
    float lum=dot(e,vec3(.3,.59,.11)),strong=max(e.r,max(e.g,e.b))-min(e.r,min(e.g,e.b));
    float plane=(.25*smoothstep(75.,130.,dist)+.55*smoothstep(150.,360.,dist))*(1.-.7*strong);
    e=mix(e,mix(mix(ink,cool,.6),mix(cool,haze,.66),smoothstep(0.,.85,lum)),plane);
  }
  e=mix(e,mix(haze,ink,far1),clamp(line,0.,1.)*mix(.35,.94,far1));
  gl_FragColor=vec4(e,1.);
}`});
  const page=new T.BufferGeometry();page.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const m=new T.Mesh(page,material);m.frustumCulled=false;inkPass.scene.add(m);
}
// `out` is a target to draw into instead of the page (the dressing room's mirror).
function drawScene(world,lens,out=null){
  if(world===scene&&!out)moveAccents(lens);
  if(world===scene){if(!crowd.away)crowd.cast?.sift(lens);state.activity?.cast?.sift(lens)}
  skyDots.value=printed()?1:0;
  if(!inked()){
    printLook.rich.value=0;
    renderer.setRenderTarget(out);try{renderer.render(world,lens)}finally{renderer.setRenderTarget(null)}if(out)return;
    // Materials leave their shade in the alpha channel. Without the pen to read it, the canvas has to be solid.
    const gl=renderer.getContext(),was=gl.getParameter(gl.COLOR_CLEAR_VALUE);
    gl.colorMask(false,false,false,true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.colorMask(true,true,true,true);gl.clearColor(...was);
    return;
  }
  const p=inkPass,u=p.look,size=out?p.size.set(out.width,out.height):renderer.getDrawingBufferSize(p.size);
  if(!p.target){
    p.target=new T.WebGLRenderTarget(size.x,size.y,{samples:4,internalFormat:'RGBA8',colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(size.x,size.y,T.UnsignedIntType)});
    // Colours are stored as the screen shows them, so that materials keep the shaders they have when they draw there.
    p.target.isXRRenderTarget=true;
    u.color.value=p.target.texture;u.depth.value=p.target.depthTexture;
  }
  if(p.target.width!==size.x||p.target.height!==size.y)p.target.setSize(size.x,size.y);
  renderer.setRenderTarget(p.target);
  try{renderer.render(world,lens)}finally{renderer.setRenderTarget(null)}
  const e=lens.projectionMatrix.elements;
  u.pixel.value.set(1/size.x,1/size.y);u.near.value=lens.near;u.far.value=lens.far;u.turn.value.copy(lens.matrixWorld);
  u.ray.value.set(1/e[0],1/e[5],e[8]/e[0],e[9]/e[5]);u.grade.value=2/(e[5]*size.y);
  // A line is about a pixel and a half of the page, on any screen and in prints.
  u.wide.value=out?1:max(1,size.y/max(innerHeight,620)*.95);
  aimPrint(lens);
  const fog=world.fog;u.air.value=fog?.density??0;if(fog)fog.color.getRGB(u.haze.value,T.SRGBColorSpace);
  // The page is not a scene of its own: keep the counts of the picture on it.
  const info=renderer.info,auto=info.autoReset;info.autoReset=false;
  renderer.setRenderTarget(out);
  try{renderer.render(p.scene,p.lens)}finally{info.autoReset=auto;renderer.setRenderTarget(null)}
}
