// The city map: one drawing of the real data for the campus map, the tile under the minimap and the names of places.
// Metres as everywhere: x east along College Street, z south. That grid is turned 5.4 degrees from true north (see
// tools/make_map.py), so north on the map points a little to the right of straight up.
const gridTurn=5.4*PI/180;
// Brown University's grounds, from tools/campus_grounds.py: outer outlines, then holes. © OpenStreetMap contributors.
const grounds=[[[3384,4778,-5,360,-194,-2,3,-203,-124,12,2,-171],[2407,-2466,4,248,134,-2,-3,-248],[-5574,6185,139,346,434,-168,221,8,5,-134,39,2,7,-304,-207,-8,-3,66,-132,-5],[-4420,3875,-41,40,-25,1085,24,133,385,395,505,-501,3,-53,-144,-429],[5024,-13704,-949,-67,-8,-19,187,-396,58,-28,57,-3,697,67],[-3275,1831,-323,126,242,604,326,-197,-116,-205],[-1343,-4630,-123,-16,-573,2,1,421,308,-1,17,238,354,-7,-41,-267,1043,50,31,-446,-175,-5,-3,65],[2860,-5582,-280,-16,-15,247,280,16],[5147,-1512,358,1,0,114,90,9,-28,269,-359,-34],[544,4724,-116,13,-160,84,27,67,-344,203,230,411,396,-233,-133,-238,231,-107],[-760,3718,418,766,282,-147,572,19,-1,-507],[-2016,-855,12,351,-591,6,3,321,88,1,58,162,102,476,86,160,119,-9,9,-103,-71,-7,-35,-33,-4,-69,294,2,-22,24,-16,409,77,2,7,289,-86,3,22,136,233,-2,14,-426,346,9,-13,451,607,31,-11,428,-217,-13,-20,333,229,24,-35,449,965,85,162,42,452,22,17,-283,323,-8,-8,314,85,8,33,1013,389,28,-4,360,132,2,9,-365,665,-15,-19,146,6,465,53,2,1,40,952,6,-29,-666,71,-34,400,0,-39,-214,9,-267,572,7,-4,-224,112,-8,8,-215,224,6,5,288,-244,12,-10,161,-75,8,-14,444,382,-2,952,-74,-30,-562,537,-28,43,-726,-474,-39,36,-563,474,34,45,-394,-624,-44,-37,378,-88,127,-834,-62,-708,26,-5,-387,-716,54,-2,-559,173,-35,1308,-32,221,-1823,-54,-20,-1217,33,-80,-154,-6,-201,-226,5,5,202,-27,145,-1598,64,-10,-401,-408,13,-5,-154,513,-16,-19,-500,370,-12,-8,-378,-144,5,-19,-362,-77,-2,-10,-413,699,-5,-4,-190,-276,2,-155,-19,0,-156,-200,-2,-7,-485,213,2,-1,-357,289,-3,-3,204,270,1,41,1013,1594,-46,111,-84,468,-61,-49,-346,2444,-276,171,1521,1813,-301,-139,-923,-1149,-3645,-1113,154,-1343,748,-2101,746,489,1071,-162,50,-666,11,-2,-351,-3055,-75,109,2067,-449,3,3,141,-39,1,10,330,176,-6,6,179,-355,12,2,306,155,-4,2,506,128,-4,15,503,-246,9,-12,-466,-245,-3,2,-405,-490,11,1,893]],[[1855,869,-658,9,-8,-273,216,-9,-1,-56,269,2,0,-18,154,-20,25,24],[4894,3124,3,276,405,-28,-6,-276]]].map(l=>l.map(unpack));
const onGrounds=(x,z)=>grounds[0].some(p=>insidePolygon(p,x,z))&&!grounds[1].some(p=>insidePolygon(p,x,z));
const ink={land:'#f3ead4',grounds:'#f4e0bd',park:'#cfe0a4',wood:'#bdd592',pitch:'#b5d08b',track:'#dba285',parking:'#e6dcc9',plaza:'#ebdcc0',
  water:'#a3d1de',shore:'#7fb6c8',casing:'#d5c19c',lane:'#fffdf5',street:'#fff6dc',avenue:'#ffe7ad',main:'#ffd98a',house:'#e3d2b3',houseLine:'#cbb48f',
  hall:'#cb6a52',hallLine:'#96402f',path:'#c99d72',walk:'#dccbab',steps:'#a77a53',tree:'#8fb766',text:'#4d382a',streetText:'#75604a',hallText:'#7c281f',parkText:'#4a6a2b',waterText:'#33758c',halo:'#fffaee'};
// Streets from the narrowest up: [kinds, colour, least width on screen, least scale]. Scale is pixels per metre.
const streetStyles=[['v',ink.lane,.7,.75],['rul',ink.lane,1.1,0],['b',ink.lane,1.1,.75],['t',ink.street,1.9,0],['s',ink.avenue,2.3,0],['p',ink.avenue,2.6,0],['m',ink.main,3,0]];
const atlas={layers:null,tile:260,labels:new Map(),widths:new Map(),shade:null};
// Shapes of one kind, sorted into squares of the city so that drawing skips what is out of view.
function layer(){
  const squares=new Map();
  return {squares,add(p,close=true,l=Infinity,r=-Infinity,n=Infinity,s=-Infinity){
    for(let i=0;i<p.length;i+=2){l=min(l,p[i]);r=max(r,p[i]);n=min(n,p[i+1]);s=max(s,p[i+1])}
    const q=this.at(l,r,n,s);q.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);if(close)q.closePath();
  },at(l,r,n,s){
    const k=floor((l+r)/2/atlas.tile)*4096+floor((n+s)/2/atlas.tile);let q=squares.get(k);
    if(!q)squares.set(k,q={l,r,n,s,path:new Path2D()});
    q.l=min(q.l,l);q.r=max(q.r,r);q.n=min(q.n,n);q.s=max(q.s,s);return q.path;
  }};
}
const boxOutline=b=>[b.l,b.n,b.r,b.n,b.r,b.s,b.l,b.s];
function buildAtlas(){
  const L=atlas.layers={},on=name=>L[name]??=layer();
  for(const p of grounds[0])on('grounds').add(p);
  for(const a of covers){
    const name={g:'park',f:'wood',b:'wood',p:'pitch',t:'track',k:'parking',z:'plaza'}[a.k];if(!name)continue;
    on(name).add(a.p);for(const h of a.holes)on(name).add(h);
  }
  for(const w of waters)on('water').add(w.p);
  for(const d of decks){const {x,z,X,Z,ux,uz,left,right}=d;on('deck').add([x-uz*left,z+ux*left,X-uz*left,Z+ux*left,X-uz*right,Z+ux*right,x-uz*right,z+ux*right])}
  for(const w of walks)on(w.k==='f'?'path':w.k==='w'?'walk':w.k==='s'?'steps':'crossing').add(w.p,false);
  for(const p of passages)on('through').add([p.x,p.z,...p.at(p.l,0)],false);
  for(const r of roads)on('road'+(r.k==='u'||r.k==='l'?'r':r.k)+round(r.w)).add(r.p,false);
  atlas.halls=[];
  // Hand-made halls are drawn from their walls, all others from their outlines.
  for(const b of footprints)if(!b.map&&!b.surveyed){const brown=onGrounds(b.x,b.z);on(brown?'hall':'house').add(boxOutline(b))}
  for(const [kind,,packed,name,holes] of campusData.buildings){
    if(kind==='t')continue;
    const p=unpack(packed);let x=0,z=0,l=Infinity,r=-Infinity,n=Infinity,s=-Infinity,area=0;
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      x+=p[i];z+=p[i+1];l=min(l,p[i]);r=max(r,p[i]);n=min(n,p[i+1]);s=max(s,p[i+1]);area+=p[j]*p[i+1]-p[i]*p[j+1];
    }
    x/=p.length/2;z/=p.length/2;
    const brown=name&&brownBuilding(name)||onGrounds(x,z)&&!/ Bank$/.test(name),q=on(brown?'hall':'house');
    q.add(p);for(const h of holes||[])q.add(unpack(h));
    if(name)atlas.halls.push({name,x:(l+r)/2,z:(n+s)/2,l,r,n,s,area:abs(area)/2,brown,poly:p});
  }
  for(const [name,[l,r,n,s]] of Object.entries(campusData.models))atlas.halls.push({name,x:(l+r)/2,z:(n+s)/2,l,r,n,s,area:(r-l)*(s-n)*.8,brown:onGrounds((l+r)/2,(n+s)/2),model:true});
  for(const t of trees){const r=t.r*.62,q=on('tree').at(t.x-r,t.x+r,t.z-r,t.z+r);q.moveTo(t.x+r,t.z);q.arc(t.x,t.z,r,0,TAU)}
  // The lie of the land: slopes facing away from a light in the north-west are darker.
  atlas.shade=document.createElement('canvas');atlas.shade.width=groundX;atlas.shade.height=groundZ;
  const c=atlas.shade.getContext('2d'),img=c.createImageData(groundX,groundZ),up=V();
  for(let j=0;j<groundZ;j++)for(let i=0;i<groundX;i++){
    groundNormal(mapWest+i*groundCell,mapNorth+j*groundCell,groundCell,up);
    const light=clamp((up.x*-.72+up.z*-.6)*2.3,-1,1),k=(j*groundX+i)*4;
    img.data.set(light<0?[112,72,38,-light*105]:[255,252,226,light*150],k);
  }
  c.putImageData(img,0,0);
}
// Draw the city without names. `v` is the view: centre x, z, scale s, size w, h, all in CSS pixels, and `dpr`.
function paintCity(c,v,plain=false){
  if(!atlas.layers)buildAtlas();
  const {x,z,s,w,h,dpr}=v,L=atlas.layers,k=dpr*s,l=x-w/2/s,r=x+w/2/s,n=z-h/2/s,e=z+h/2/s;
  c.setTransform(1,0,0,1,0,0);c.fillStyle=ink.land;c.fillRect(0,0,Math.ceil(w*dpr),Math.ceil(h*dpr));
  c.setTransform(k,0,0,k,dpr*w/2-x*k,dpr*h/2-z*k);
  c.lineCap=c.lineJoin='round';
  const each=(name,pad,f)=>{const q=L[name];if(q)for(const t of q.squares.values())if(t.r>l-pad&&t.l<r+pad&&t.s>n-pad&&t.n<e+pad)f(t.path)};
  const fill=(name,color,line,width)=>{c.fillStyle=color;if(line){c.strokeStyle=line;c.lineWidth=width}each(name,2,p=>{c.fill(p,'evenodd');if(line)c.stroke(p)})};
  const stroke=(name,color,width)=>{c.strokeStyle=color;c.lineWidth=width;each(name,width,p=>c.stroke(p))};
  const px=1/s;
  fill('grounds',ink.grounds);fill('parking',ink.parking);fill('park',ink.park);fill('wood',ink.wood);fill('track',ink.track);fill('pitch',ink.pitch,s>1?'#ffffffa0':null,.4);fill('plaza',ink.plaza);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(atlas.shade,mapWest-groundCell/2,mapNorth-groundCell/2,groundX*groundCell,groundZ*groundCell);
  fill('water',ink.water,ink.shore,max(1,1.2*px));fill('deck',ink.plaza,ink.casing,px);
  if(s>.95)stroke('walk',ink.walk,max(2,.9*px));
  // All casings first, then the surfaces from the smallest street up, so that junctions flow together.
  const streets=[];
  for(const [kinds,color,least,from] of streetStyles)if(s>=from)for(const name in L)if(name.startsWith('road')&&kinds.includes(name[4]))streets.push([name,color,max(+name.slice(5),least*px)]);
  for(const [name,,width] of streets)stroke(name,ink.casing,width+min(1.5,2*px));
  for(const [name,color,width] of streets)stroke(name,color,width);
  if(s>.55)stroke('path',ink.path,max(s>1.6?1.7:1,1.1*px));
  if(s>.8){
    c.lineCap='butt';stroke('steps','#ead9bb',max(2.8,2*px));
    if(s>1.8){c.setLineDash([.42,.42]);stroke('steps',ink.steps,2.8);c.setLineDash([])}else stroke('steps',ink.steps,1.6*px);
    if(s>2){c.setLineDash([.7,.65]);stroke('crossing','#c9b48f',2.6);c.setLineDash([])}
    c.lineCap='round';
  }
  const line=s>.8?1:0;
  // A short shadow lifts the buildings off the page.
  if(s>1){const d=min(1.6,2.6*px);c.save();c.translate(d,d);fill('house','#6b452a2b');fill('hall','#6b452a3a');c.restore()}
  fill('house',ink.house,line?ink.houseLine:null,.8*px);fill('hall',ink.hall,line?ink.hallLine:null,.9*px);
  // Ways through buildings: their walks go on, narrower and dashed under the roof.
  if(s>1){c.lineCap='butt';c.setLineDash([1.5,.75]);stroke('through','#f6e8cd',max(1.5,1.5*px));c.setLineDash([]);c.lineCap='round'}
  // The iron fence of the front campus, open at its gates.
  if(s>.9){
    c.strokeStyle=ink.hallLine;c.lineWidth=max(.45,1.3*px);c.beginPath();
    for(const p of fenceLines)for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[0],p[1]);c.stroke();
  }
  if(s>1.15){c.globalAlpha=plain?.8:min(.72,(s-1)*.9);fill('tree',ink.tree);c.globalAlpha=1}
}

// ---------- Names
const shortNames={'164 Angel':'164 Angell Street','Perry and Marty Granoff Center for the Creative Arts':'Granoff Center','Watson Center for Information Technology':'Watson CIT',
  "Stephen Robert '62 Campus Center":'Faunce House','Watson Institute for International Studies':'Watson School','Brown University Department of Modern Culture and Media':'Modern Culture and Media',
  'Sarah Doyle Center for Women and Gender':'Sarah Doyle Center','The Center for the Study of Slavery and Justice (CSSJ)':'Center for the Study of Slavery and Justice',
  'Salomon Center for Teaching':'Salomon Center','John D. Rockefeller Jr. Library':'Rockefeller Library','Brown Fox Point Early Childhood Education Center':'Fox Point Early Childhood Center',
  'First Baptist Church in America':'First Baptist Church','Bayard Ewing Building, RISD Architecture Building':'Bayard Ewing Building','Soldiers Memorial Gate':'Soldiers Arch','John O. Pastore Federal Building and Post Office':'Pastore Federal Building',
  'United States Federal Building and Courthouse':'Federal Courthouse','Dr. Martin Luther King, Jr. Elementary School':'King Elementary School','Kennedy Plaza Intermodal Transportation Center':'Kennedy Plaza',
  // The map data has older or clipped names for these; the university's own list has the names in use.
  BERT:'Institute at Brown for Environment and Society','Prince Engineering Lab':'Lassonde Innovation and Design Hub','North House':'111 Brown Street','219 Bowen':'Plantations House','Theatre Arts Building':'50 John Street','Wellness Center & Residence Hall':'Sternlicht Commons',
  'German Department':'German and Italian Studies',Dyer:'Dyer House',Feinstein:'Feinstein House',Steinert:'Steinert Center','67 George':'67 George Street','180 George':'Center for Computation and Visualization','182 George':'Applied Mathematics',Goddard:'Goddard House',Wayland:'Wayland House',
  '86 Waterman':'86 Waterman Street','169 Angell':'169 Angell Street',Annex:'155 George Street Annex','BioMed Center ACF':'BioMed Center, 173 Meeting Street','Smith Buonanno Hall':'Smith-Buonanno Hall','GeoChem Building':'Geo-Chem Building','Wexford Innovation Complex':'Point225',
  // Houses the map has only by their address, by who is there: Brown's campus map, the departments' own pages, the Herald's.
  '25 George Street':'Center for Philosophy, Politics, and Economics','195 Angell Street':'Center for Language Studies','70 Brown Street':'English Department','68½ Brown Street':'Literary Arts',
  '59 Charlesfield Street':'Latin American and Caribbean Studies','133 Waterman Street':'The Leadership Alliance','51 Prospect Street':'Brown-RISD Catholic Center'};
const calledShort=n=>(shortNames[n]??n).replace(/'/g,'’');
// The landmarks that stand at one of the halls on the map, so a hall isn't named twice.
const hallOf={university:'University Hall',sayles:'Sayles Hall',faunce:"Stephen Robert '62 Campus Center",jcb:'John Carter Brown Library',slater:'Slater Hall',salomon:'Salomon Center for Teaching',
  manning:'Manning Hall',carrie:'Carrie Tower',hay:'John Hay Library',rock:'John D. Rockefeller Jr. Library',arch:'Soldiers Memorial Gate',scili:'Sciences Library',lindemann:'Lindemann Performing Arts Center',
  granoff:'Perry and Marty Granoff Center for the Creative Arts',engineering:'Engineering Research Center',
  ratty:'Sharpe Refectory',nelson:'Nelson Fitness Center',meeting:'First Baptist Church in America',ladd:'Ladd Observatory',
  bcsc:'Brown Center for Students of Color',museum:'Chace Center',waterman:'Waterman Street Building',collegebuilding:'College Building',markethouse:'Market House',fleet:'Hospital Trust Building'};
// Quads and greens by their real bounds, which stop short of the streets: [name, west, east, north, south, least scale].
const quads=[['Quiet Green',-104,-62,-90,86,.8],['Main Green',-62,50,-52,86,.6],['Simmons Quad',78,222,-48,62,.8],['The Walk',96,150,-182,-104,1.2],['Pembroke Campus',38,226,-484,-326,.42],['Wriston Quad',40,160,102,262,.7],
  ['Keeney Quad',-78,24,186,262,1.2],['Graduate Center',136,226,284,372,1.4],['Gregorian Quad',240,330,280,374,1.2],['Ittleson Quad',380,500,-512,-425,.8],['Athletic Complex',372,612,-612,-372,.55],['Prospect Terrace Park',-304,-268,-502,-386,.6],
  ['RISD Museum',-404,-325,-112,-19,.9],['RISD Quad',-306,-183,-171,-118,.9]];
const parksBig=['Memorial Park','Market Square','Burnside Park','Roger Williams National Monument','Mary Elizabeth Sharpe Park','RISD Beach','Brown Street Playground','Gaebe Commons','Riverwalk','Sciences Park','Pembroke Field','Campanella Field','Moran Softball Field','Berylson Family Fields','Goldberger Family Field','Varsity Courts'];
const shopKinds={restaurant:'Restaurant',cafe:'Café',bank:'Bank',fast_food:'Quick bites',bar:'Bar',pub:'Pub',library:'Library',theatre:'Theater',cinema:'Cinema',ice_cream:'Ice cream',pharmacy:'Pharmacy',hairdresser:'Hair salon',clothes:'Clothes',books:'Bookstore',convenience:'Convenience store',gift:'Gifts',post_office:'Post office'};
const shopList=()=>atlas.shops??=campusData.shops.map(([name,kind,x,z])=>({name:name.replace(/'/g,'’').replace(/;/g,' / '),kind:shopKinds[kind]??'Shop',x:x/10,z:z/10}));
const shortStreet=n=>n.replace(/ Street$/,' St').replace(/ Avenue$/,' Ave').replace(/ Boulevard$/,' Blvd').replace(/ Place$/,' Pl').replace(/ Court$/,' Ct').replace(/ Lane$/,' Ln').replace(/ Terrace$/,' Ter').replace(/ Parkway$/,' Pkwy');
// The pieces of each named street joined into long lines, [{name,k,w,p,l}], longest first.
function streetLines(){
  if(atlas.streets)return atlas.streets;
  const names=new Map(),out=[];
  for(const r of roads)if(r.name&&!/Tunnel/.test(r.name)){if(!names.has(r.name))names.set(r.name,[]);names.get(r.name).push(r)}
  for(const [name,list] of names){
    const left=list.map(r=>({k:r.k,w:r.w,p:[...r.p]})).sort((a,b)=>pathLength(b.p)-pathLength(a.p));
    while(left.length){
      const line=left.shift();let grown=true;
      // Add the piece that carries on most nearly straight at either end.
      while(grown){
        grown=false;
        for(const end of [0,1]){
          const p=line.p,n=p.length,x=end?p[n-2]:p[0],z=end?p[n-1]:p[1],dx=end?x-p[n-4]:x-p[2],dz=end?z-p[n-3]:z-p[3];let best=.5,at=-1,flip=false;
          left.forEach((q,i)=>{const m=q.p.length;for(const f of [false,true]){
            const a=f?m-2:0,b=f?m-4:2;if(hypot(q.p[a]-x,q.p[a+1]-z)>1.2)continue;
            const ex=q.p[b]-q.p[a],ez=q.p[b+1]-q.p[a+1],turn=(ex*dx+ez*dz)/(hypot(ex,ez)*hypot(dx,dz)||1);
            if(turn>best){best=turn;at=i;flip=f}
          }});
          if(at<0)continue;
          let q=left.splice(at,1)[0].p;if(flip){const r=[];for(let i=q.length-2;i>=0;i-=2)r.push(q[i],q[i+1]);q=r}
          if(end)line.p.push(...q.slice(2));else{const r=[];for(let i=q.length-2;i>=2;i-=2)r.push(q[i],q[i+1]);line.p.unshift(...r)}
          grown=true;
        }
      }
      out.push({name,k:line.k,w:line.w,p:line.p,l:pathLength(line.p)});
    }
  }
  return atlas.streets=out.sort((a,b)=>b.l-a.l);
}
// The point of a line at a distance from its start.
function pointAlong(p,d){
  for(let i=0;i<p.length-2;i+=2){
    const l=hypot(p[i+2]-p[i],p[i+3]-p[i+1]);
    if(d<=l||i===p.length-4){const t=l?clamp(d/l,0,1):0;return [lerp(p[i],p[i+2],t),lerp(p[i+1],p[i+3],t)]}
    d-=l;
  }
}
// Where to write a name on a building: its middle, or for an L or a ring the roomiest spot inside.
function writingSpot(h){
  if(!h.poly||insidePolygon(h.poly,h.x,h.z)&&h.area>(h.r-h.l)*(h.s-h.n)*.62)return [h.x,h.z];
  let best=-1,at=[h.x,h.z];
  for(let i=1;i<8;i++)for(let j=1;j<8;j++){
    const x=lerp(h.l,h.r,i/8),z=lerp(h.n,h.s,j/8);if(!insidePolygon(h.poly,x,z))continue;
    let d=Infinity;for(let a=0,b=h.poly.length-2;a<h.poly.length;b=a,a+=2)d=min(d,pointGap(x,z,h.poly[b],h.poly[b+1],h.poly[a],h.poly[a+1]));
    if(d>best){best=d;at=[x,z]}
  }
  return at;
}
const sans='"Avenir Next","Segoe UI",Arial,sans-serif',serif='Georgia,"Times New Roman",serif';
const labelStyle={
  hood:{font:'700 15px '+serif,size:15,color:'#8a7358',spacing:'3px'},place:{font:'700 12.5px '+sans,size:12.5,color:ink.text},quad:{font:'italic 700 13.5px '+serif,size:13.5,color:ink.parkText},park:{font:'italic 600 12px '+serif,size:12,color:ink.parkText},
  water:{font:'italic 600 13px '+serif,size:13,color:ink.waterText,spacing:'1px'},hall:{font:'650 11.5px '+sans,size:11.5,color:ink.hallText},house:{font:'600 11px '+sans,size:11,color:'#75604a'},
  shop:{font:'600 11px '+sans,size:11,color:'#9a5a1d'},big:{font:'650 12px '+sans,size:12,color:ink.streetText},small:{font:'600 11px '+sans,size:11,color:ink.streetText}};
let rulerPen;
function textWidth(text,style){
  const key=style+text;
  if(!atlas.widths.has(key)){
    rulerPen??=document.createElement('canvas').getContext('2d');const s=labelStyle[style];rulerPen.font=s.font;
    atlas.widths.set(key,rulerPen.measureText(text).width+(s.spacing?text.length*parseFloat(s.spacing):0));
  }
  return atlas.widths.get(key);
}
function wrap(text,style,limit){
  const lines=[];
  for(const word of text.split(' ')){const last=lines.at(-1);if(last!==undefined&&textWidth(last+' '+word,style)<=limit)lines[lines.length-1]+=' '+word;else lines.push(word)}
  return lines;
}
// Every name that could be written, the most important first. `from` and `to` are the scales it is meant for.
function allNames(){
  if(atlas.names)return atlas.names;
  if(!atlas.layers)buildAtlas();
  const out=[],add=(style,text,x,z,rank,from,to=99,more)=>out.push({style,text,x,z,rank,from,to,...more});
  for(const [t,x,z] of [['COLLEGE HILL',-190,-560],['RISD',-372,-88],['FOX POINT',330,520],['DOWNTOWN',-640,130],['MOUNT HOPE',-60,-1240]])add('hood',t,x,z,1,0,.95);
  const known=new Set(locations.map(p=>p.name));
  for(const [name,l,r,n,s,from] of quads)if(!known.has(name))add('quad',name,(l+r)/2,(n+s)/2,4,from);
  for(const a of covers)if(parksBig.includes(a.name)){let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;for(let i=0;i<a.p.length;i+=2){l=min(l,a.p[i]);r=max(r,a.p[i]);n=min(n,a.p[i+1]);s=max(s,a.p[i+1])}
    add('park',a.name==='Roger Williams National Monument'?'Roger Williams National Memorial':a.name,(max(l,mapWest)+min(r,mapEast))/2,(n+s)/2,5,(r-l)*(s-n)>9000?.7:1.3)}
  add('water','Providence River',0,0,3,.3,99,{line:[-588,-330,-560,-236,-505,-60,-462,60,-428,170,-372,330,-330,470]});
  const landmark=new Map(Object.entries(hallOf).filter(([id])=>placeById(id)).map(e=>e.reverse()));
  for(const h of atlas.halls){
    const [x,z]=writingSpot(h),from=h.brown?h.area>1500?1:h.area>750?1.35:h.area>380?1.7:2.4:h.area>2200?1.5:h.area>900?2:2.6;
    add(h.brown?'hall':'house',calledShort(h.name),x,z,(h.brown?6:8)-min(.9,h.area/6000),from,99,{place:landmark.get(h.name)});
  }
  for(const t of streetLines()){
    const main='psm'.includes(t.k);
    add(main?'big':'small',shortStreet(t.name),0,0,main?3.5:t.k==='t'?5.5:7,main?.36:t.k==='t'?.6:t.k==='v'?2:.85,99,{line:t.p,length:t.l,street:true});
  }
  const halls=new Set(atlas.halls.map(h=>h.name.replace(/'/g,'’')));
  for(const s of shopList())if(!halls.has(s.name)&&s.x>mapWest+20&&s.x<mapEast-20)add('shop',s.name,s.x,s.z,9,2.4,99,{dot:true});
  for(const [name,x,z] of gateNames)add('shop',name,x,z,5.6,1.7,99,{dot:true});
  return atlas.names=out.sort((a,b)=>a.rank-b.rank||(b.length??0)-(a.length??0));
}
// Names for one step of zoom. Each keeps a strip of small squares free of others; the strips are laid out at the
// step's smallest scale, where everything is closest together, so names stay apart at any scale in the step.
const zoomStep=s=>floor(Math.log2(s)*3+1e-6);
function namesAt(step,places,others,key){
  const id=step+key;if(atlas.labels.has(id))return atlas.labels.get(id);
  if(atlas.labels.size>40)atlas.labels.clear();
  const s=2**(step/3),out=[],taken=new Map(),cell=40;
  const strip=(x,y,w,h,a)=>{const n=max(1,Math.ceil(w/h)),r=h/2,list=[],ux=cos(a),uy=sin(a);for(let i=0;i<n;i++){const d=n>1?-w/2+r+(w-h)*i/(n-1):0;list.push([x+ux*d,y+uy*d,n>1?r:max(w,h)/2])}return list};
  const free=list=>list.every(([x,y,r])=>{
    for(let i=floor((x-r-20)/cell);i<=floor((x+r+20)/cell);i++)for(let j=floor((y-r-20)/cell);j<=floor((y+r+20)/cell);j++)
      for(const [X,Y,R] of taken.get(i*65536+j)??noWalls)if(abs(X-x)<r+R&&abs(Y-y)<r+R)return false;
    return true;
  });
  const take=list=>{for(const b of list){const k=floor(b[0]/cell)*65536+floor(b[1]/cell);if(!taken.has(k))taken.set(k,[]);taken.get(k).push(b)}};
  const dot=pinSize(s)+2;
  for(const p of [...places,...others])take([[p.x*s,p.z*s,dot]]);
  // Landmarks go beside their pins, on the first side with room.
  for(const p of [...places].sort((a,b)=>(pinRank[a.id]??5)-(pinRank[b.id]??5))){
    if(s<(pinRank[p.id]<2?.2:pinRank[p.id]<3?.5:.75))continue;
    const lines=wrap(p.name,'place',130),w=max(...lines.map(t=>textWidth(t,'place'))),h=lines.length*14+2;
    for(const [dx,dy,align] of [[dot+3+w/2,0,'left'],[-dot-3-w/2,0,'right'],[0,dot+2+h/2,'center'],[0,-dot-2-h/2,'center']]){
      const box=strip(p.x*s+dx,p.z*s+dy,w+4,h,0);if(!free(box))continue;
      take(box);out.push({id:p.id,style:'place',lines,x:p.x,z:p.z,dx,dy,w,h,a:0});break;
    }
  }
  const near=new Map();
  for(const n of allNames()){
    // A hall whose landmark is on the map now has its name from that.
    if(s<n.from*.99||s>n.to||n.place&&places.some(p=>p.id===n.place))continue;
    const size=labelStyle[n.style].size;
    if(n.line){
      const w=textWidth(n.text,n.style)+8,l=n.length??=pathLength(n.line),gap=n.street?430:900;if(l*s<w*1.05)continue;
      const count=max(1,round(l*s/gap)),list=near.get(n.text)??[];near.set(n.text,list);
      for(let i=0;i<count;i++)for(const shift of [0,.1,-.1,.2,-.2,.3,-.3,.42,-.42]){
        const d=(i+.5+shift)*l/count,half=w/2/s;if(d<half||d>l-half)continue;
        const [x,z]=pointAlong(n.line,d-half),[X,Z]=pointAlong(n.line,d+half),mx=(x+X)/2,mz=(z+Z)/2,c=hypot(X-x,Z-z)||1;let bend=0;
        for(const q of [-.5,-.25,0,.25,.5]){const [u,v]=pointAlong(n.line,d+half*q);bend=max(bend,abs((u-x)*(Z-z)-(v-z)*(X-x))/c)}
        if(bend*s>(n.street?3:9)||mx<mapWest+30||mx>mapEast-30||mz<mapNorth+20||mz>mapSouth-20)continue;
        let a=atan2(Z-z,X-x);if(a>PI/2+.02)a-=PI;if(a<=-PI/2+.02)a+=PI;
        const box=strip(mx*s,mz*s,w,size+3,a);
        if(list.some(([u,v])=>hypot(u-mx,v-mz)*s<gap*.55)||!free(box))continue;
        take(box);list.push([mx,mz]);out.push({id:n.text+i,style:n.style,lines:[n.text],x:mx,z:mz,dx:0,dy:0,w,h:size+3,a});break;
      }
      continue;
    }
    const lines=n.style==='hood'?[n.text]:wrap(n.text,n.style,n.style==='shop'?120:92),w=max(...lines.map(t=>textWidth(t,n.style)))+4,h=lines.length*(size+1.5)+2;
    const spots=n.dot?[[7+w/2,0],[-7-w/2,0],[0,6+h/2],[0,-6-h/2]]:n.style==='hall'||n.style==='house'?[[0,0]]:[[0,0],[0,18],[0,-18],[0,36],[0,-36]];
    if(n.dot&&!free([[n.x*s,n.z*s,4]]))continue;
    const X=n.dot?n.x:clamp(n.x,mapWest+(w/2+6)/s,mapEast-(w/2+6)/s);
    for(const [dx,dy] of spots){
      const box=strip(X*s+dx,n.z*s+dy,w,h,0);if(!free(box))continue;
      take(box);if(n.dot)take([[n.x*s,n.z*s,4]]);
      out.push({id:n.text,style:n.style,lines,x:X,z:n.z,dx,dy,w,h,a:0,dot:n.dot});break;
    }
  }
  atlas.labels.set(id,out);return out;
}
// Landmarks named first when the map is far out.
const pinRank={main:0,stadium:2,soccer:2,ladd:1,gates:1,riverwalk:1,ittleson:2,pembroke:1,thayer:2,wriston:2,university:2,meeting:2,sayles:3,rock:3,hay:3,lindemann:3,scili:3,ratty:3,nelson:4,museum:2};
const pinSize=s=>s<.55?4:s<1.2?6:s<2?8.5:10.5;
function writeNames(c,v,list,skip,alpha){
  const {s,w,h,dpr}=v;
  c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
  for(const n of list){
    const x=(n.x-v.x)*s+w/2+n.dx,y=(n.z-v.z)*s+h/2+n.dy,r=max(n.w,n.h)/2+8;
    if(x<-r||y<-r||x>w+r||y>h+r||skip?.(x,y,n))continue;
    const style=labelStyle[n.style],size=n.style==='place'?14:style.size+1.5,ca=cos(n.a),sa=sin(n.a);
    c.globalAlpha=alpha?alpha(n):1;c.setTransform(dpr*ca,dpr*sa,-dpr*sa,dpr*ca,dpr*x,dpr*y);
    c.font=style.font;if('letterSpacing' in c)c.letterSpacing=style.spacing??'0px';
    c.strokeStyle=ink.halo;c.lineWidth=n.style==='hood'?4:3.2;c.fillStyle=style.color;
    n.lines.forEach((t,i)=>{const o=(i-(n.lines.length-1)/2)*size+.5;c.strokeText(t,0,o);c.fillText(t,0,o)});
    if(n.dot){c.beginPath();c.arc(-n.dx,-n.dy,3,0,TAU);c.fillStyle='#c9752b';c.fill();c.lineWidth=1.2;c.stroke()}
  }
  c.globalAlpha=1;if('letterSpacing' in c)c.letterSpacing='0px';
}

// ---------- Where a point is
// Named streets in squares of 48 m, for the nearest one.
function nearestStreet(x,z,reach=60){
  if(!atlas.byStreet){
    atlas.byStreet=new Map();
    for(const r of roads)if(r.name&&!/Tunnel/.test(r.name))for(let i=0;i<r.p.length-2;i+=2){
      const s=[r.p[i],r.p[i+1],r.p[i+2],r.p[i+3],r],n=Math.ceil(hypot(s[2]-s[0],s[3]-s[1])/24)+1;let was;
      for(let k=0;k<=n;k++){const key=floor(lerp(s[0],s[2],k/n)/48)*4096+floor(lerp(s[1],s[3],k/n)/48);if(key!==was){was=key;if(!atlas.byStreet.has(key))atlas.byStreet.set(key,[]);atlas.byStreet.get(key).push(s)}}
    }
  }
  const i=floor(x/48),j=floor(z/48),R=Math.ceil(reach/48);let best=reach,road=null;
  for(let u=-R;u<=R;u++)for(let v=-R;v<=R;v++)for(const s of atlas.byStreet.get((i+u)*4096+j+v)??noWalls){
    const d=max(0,sqrt(pointGap(x,z,s[0],s[1],s[2],s[3]))-s[4].w/2);if(d<best){best=d;road=s[4]}
  }
  return road&&{name:road.name,d:best};
}
// The quad, park or street at a point, else the nearest street, else the neighborhood.
function areaAt(x,z){
  if(inRiver(x,z))return 'Providence River';
  const q=quads.find(([,l,r,n,s])=>x>=l&&x<=r&&z>=n&&z<=s);if(q)return q[0];
  const street=nearestStreet(x,z);
  if(street&&street.d<6)return street.name;
  const park=covers.find(a=>a.name&&a.k==='g'&&insidePolygon(a.p,x,z));if(park)return park.name;
  if(street)return street.name;
  // West of the river is downtown; Olney Street and Williams Street bound College Hill.
  for(let u=x;u<-300;u+=8)if(inRiver(u,z))return 'Downtown Providence';
  return z<-1062?'Mount Hope':z>445?'Fox Point':'College Hill';
}
