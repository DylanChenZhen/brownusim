// Sidney E. Frank Hall for Life Sciences, by Ballinger, 2006. After photographs from Meeting Street: a brick base with the
// name on it, glass bays that lean out under tilted roofs with a steel column between them, a brick stair tower at the
// corner of The Walk, and a glass bridge over it. The sides away from the street are plainer guesses.
function sidneyFrank(hall){
  const {set,trimSet,floor:F,top,wall,name,color}=hall,steel='#8d969b',dark='#4c545a',lead='#676f75',silver='#c3cacd',cap='#d9cbb6';
  // A wall from a to b, seen from outside with a on its left: t runs along it, o out of it.
  const face=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;return {l,P:(t,o=0)=>[a[0]+ux*t+uz*o,a[1]+uz*t-ux*o]}};
  const quad=(pts,c,k=1)=>{skyTint.set(c).multiplyScalar(k);roofFace(trimSet,pts,skyTint)};
  const block3=(f,t,T_,o,O,low,high,c)=>prism(trimSet,[f.P(t,O),f.P(T_,O),f.P(T_,o),f.P(t,o)],low,high,c);
  const sky=['#3f6878','#5f8c9d','#83b0c0','#a9cfda'],leaves=['#7a7a5c','#5f7466','#3f6878'];
  // Glass between two storeys' heights, `o` metres out at its foot and `O` at its head: panes with grey rails between.
  const glazing=(f,t,T_,o,O,low,high,cols,floors,turn=0)=>{
    const at=(u,k,out=0)=>{const [x,z]=f.P(u,lerp(o,O,k)+out);return [x,lerp(low,high,k),z]},pane=(u,U,k,K,c,out)=>quad([at(u,k,out),at(U,k,out),at(U,K,out),at(u,K,out)],c);
    pane(t,T_,0,1,steel,0);const w=(T_-t)/cols;
    for(let j=0;j<floors;j++)for(let i=0;i<cols;i++){
      const u=t+i*w+.07,U=t+(i+1)*w-.07,k=(j+.02)/floors,m=v=>(j+v)/floors,wave=(sin(i*1.7+turn*2.1+j)+sin(j*2.3+turn))*.25+.5;
      pane(u,U,m(.03),m(.17),lead,.03);pane(u,U,m(.2),m(.55),j===0&&(i+turn)%3===0?leaves[(i+turn+j)%3]:sky[floor(wave*1.99)],.03);
      pane(u,U,m(.58),m(.97),sky[1+min(2,floor(wave*2.99))],.03);
    }
  };
  // One leaning bay with its fins, its underside and its own roof.
  const bay=(f,t,T_,low,high,turn)=>{
    const o=.62,O=1.55;glazing(f,t,T_,o,O,low,high,4,3,turn);
    for(const [u,s] of [[t,-1],[T_,1]]){const a=f.P(u,-.05),b=f.P(u,o+.12),c=f.P(u,O+.12),q=[[...a.slice(0,1),low,a[1]],[b[0],low,b[1]],[c[0],high,c[1]],[a[0],high,a[1]]];quad(s<0?q:q.reverse(),lead,s<0?.86:1);
      const e=f.P(u-.09,o+.12),g=f.P(u+.09,o+.12),h=f.P(u+.09,O+.12),i=f.P(u-.09,O+.12);quad([[e[0],low,e[1]],[g[0],low,g[1]],[h[0],high,h[1]],[i[0],high,i[1]]],silver)}
    const l=t-.35,r=T_+.35,p=(u,v,y)=>{const [x,z]=f.P(u,v);return [x,y,z]},back=-2.6,front=2.35,y=high+.12,Y=high+.85;
    quad([p(l,front,Y),p(r,front,Y),p(r,front,Y+.3),p(l,front,Y+.3)],dark);quad([p(l,front,Y+.3),p(r,front,Y+.3),p(r,back,y+.3),p(l,back,y+.3)],'#8b9194');
    quad([p(r,front,Y),p(l,front,Y),p(l,back,y),p(r,back,y)],'#5c6469');quad([p(r,front,Y),p(r,back,y),p(r,back,y+.3),p(r,front,Y+.3)],dark);quad([p(l,back,y),p(l,front,Y),p(l,front,Y+.3),p(l,back,y+.3)],dark);
  };
  const column=(f,t,low,high)=>{const [x,z]=f.P(t,1.05);prism(trimSet,ringOf(x,z,.2,8),low,high,silver)};
  // ---------- Meeting Street
  const north=face([73.1,-299.9],[127.4,-301.2]),head=top+.35,sill=F+4.35,first=8.4,wide=6.55;
  const base=(f,t,T_,o,high)=>{const q=[f.P(t,0),f.P(t,o),f.P(T_,o),f.P(T_,0)],low=min(...q.map(a=>elevation(...a)))-.6;
    for(let i=0;i<3;i++)hallWall(set,q[i+1],q[i],low,high,color,1,null);prism(trimSet,[f.P(t-.1,o+.1),f.P(T_+.1,o+.1),f.P(T_+.1,0),f.P(t-.1,0)],high-.02,high+.2,cap);const w=solidPart(q,low,high-low);w.name=name};
  base(north,first-.1,first+6*wide+.05,.6,sill-.2);
  for(let i=0;i<6;i++){const t=first+i*wide;bay(north,t+.3,t+wide-.3,sill,head,i);if(i)column(north,t,sill,head+.3)}
  // The brick piece beside the bridge, with one tall window under a roof of its own.
  const glassIn=(f,t,T_,low,high,cols,floors,turn)=>{block3(f,t-.16,T_+.16,0,.12,low-.16,high+.16,steel);glazing(f,t,T_,.13,.13,low,high,cols,floors,turn)};
  glassIn(north,49.4,53.2,F+4.6,F+15.4,3,3,2);block3(north,48.2,54.6,-2.2,.7,top+.45,top+.75,dark);
  for(const t of [2.2,5.4])for(let j=1;j<4;j++)glassIn(north,t-.8,t+.8,hall.levels[j]+.9,hall.levels[j]+3,2,1,j);
  {const [x,z]=north.P(29,.64),[X,Z]=north.P(29,1),g=group(campus,x,0,z,atan2(X-x,Z-z));g.userData.base=0;sheetPlane(g,sheetFace(1024,56,letter('SIDNEY E FRANK HALL FOR LIFE SCIENCES','#e9e3d6','#7f3525','Arial,sans-serif',36)),0,sill-.75,.02,13.5,.62)}
  glassIn({...north,P:(t,o)=>north.P(t,o+.6)},43.4,46.4,F+1.5,F+2.6,3,1,1);
  // ---------- The bridge: fused glass, blue and green, held in thin rails
  for(const f of [face([130.4,-288.1],[139,-288.4]),face([139.1,-284.5],[130.6,-284.3])]){
    const n=7,low=5.75,high=top-.1,w=f.l/n;block3(f,0,f.l,0,.2,low-.35,low,dark);block3(f,0,f.l,0,.2,high-.3,high+.7,steel);
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){const y=low+j*(high-.3-low)/4,h=(high-.3-low)/4,c=['#8fc3bd','#a8d3d2','#79aeb4','#b8dcd4','#8bbccb'][(i*3+j*2)%5];const [x,z]=f.P(i*w+.05,.23),[X,Z]=f.P((i+1)*w-.05,.23);quad([[x,y+.1,z],[X,y+.1,Z],[X,y+h-.06,Z],[x,y+h-.06,z]],c)}
  }
  // ---------- The east wing is a storey higher, with the stair tower at its street end
  const upper=[[139,-298.7],[157.6,-299.8],[158.9,-271.6],[152.7,-271.4],[152.7,-253.1],[139.7,-252.6]],high=top+4.6;
  eachEdge(upper,(a,b)=>hallWall(set,a,b,top-.1,high,color,1,{...paneOf('office',4.2,4.4,steel,{}),count:max(1,round(hypot(b[0]-a[0],b[1]-a[1])/4.4))},top+.1));
  capRoof(set,upper,high-.05,'#a7a39b');moulding(trimSet,upper,high-.1,high+.16,.2,dark);skyWall(upper,wall.base,high,name);
  const tower=[[140.8,-302.7],[148.8,-302.9],[149,-294.5],[140.8,-294.5]],up=high+2.6,low=min(...tower.map(a=>elevation(...a)))-.6;
  eachEdge(tower,(a,b)=>hallWall(set,a,b,low,up,color,1,null));capRoof(set,tower,up-.05,'#a7a39b');skyWall(tower,low,up,name);
  const t1=face(tower[0],tower[1]),t2=face(tower[1],tower[2]),t3=face(tower[3],tower[0]);
  glassIn(t1,.9,4.3,F+4.4,up-1.6,3,5,3);glassIn(t1,.9,4.3,F+1,F+3,3,1,0);glassIn(t1,6.1,6.9,F+4.4,up-2.6,1,5,1);glassIn(t2,1.2,2.1,F+4.4,up-2.6,1,5,2);glassIn(t3,5.4,6.4,F+4.4,up-2.6,1,5,4);
  block3(t1,-.5,t1.l+.5,-8.6,.8,up+.05,up+.38,dark);
  // Its long side has the leaning bays too.
  const east=face([157.7,-300],[159.1,-271.2]);base(east,3,27.3,.6,sill-.2);
  for(let i=0;i<4;i++){const t=3.1+i*6.05;bay(east,t+.3,t+5.75,sill,head,i+3);if(i)column(east,t,sill,head+.3)}
  // Plant behind louvres.
  for(const [x,z,w,d,y] of [[149,-279,11,22,high],[100,-291.5,34,8,top+.4],[185,-262,26,11,top+.4]])roofBox(hall,{at:[x,z],w,d,h:3.6,c:'#a3abae',wall:'seam',y});
}
// The stairs of The Walk between Sidney Frank Hall and the Biomedical Center: two flights with a landing, rails on both sides.
const lifeStairsAt=(x,z)=>abs(x-120.5)<8&&abs(z+282.6)<1.5;
function lifeStairs(){
  const set=surface(chunkAt(120,-282.5),'roof'),N=-284,S=-281,rise=.15,run=.36,foot=127,G=x=>elevation(x,-282.5),stone=i=>i%2?'#cfc5b4':'#c0b6a5';
  const tile=(x,X,y,c)=>tread(set,[[x,N],[X,N],[X,S],[x,S]],min(G(x),G(X))-.5,y,c).ride=true,low=G(foot),flight=6*run;
  // From the bottom: six steps, a landing out to where the slope reaches it, six more, and level to the top of the slope.
  const level=y=>{let x=foot;while(x>112&&G(x)<y-.02)x-=.1;return x};
  const mid=low+6*rise,edge=foot-flight,turn=level(mid),high=mid+6*rise,start=max(112.6,level(high));
  for(let i=0;i<5;i++)tile(edge+i*run,edge+(i+1)*run,mid-(i+1)*rise,stone(i));tile(turn-run,edge,mid,'#c9bfae');
  for(let i=0;i<5;i++)tile(turn-flight+i*run,turn-flight+(i+1)*run,high-(i+1)*rise,stone(i));tile(start,turn-flight,high,'#c9bfae');
  // Pale edges on the steps, so the flight reads from above.
  for(const [x,y] of [[edge,mid],[turn-flight,high]])for(let i=0;i<6;i++)prism(set,[[x+i*run-.07,N],[x+i*run+.02,N],[x+i*run+.02,S],[x+i*run-.07,S]],y-i*rise-.05,y-i*rise+.012,'#efe7d6');
  for(const z of [N+.14,S-.14]){const f=(u,v)=>[v,z+u];handrail(set,f,0,edge-.3,mid,foot-.2,low+.1);handrail(set,f,0,turn-flight-.3,high,turn-.1,mid);handrail(set,f,0,turn-.1,mid,edge-.3,mid)}
}
