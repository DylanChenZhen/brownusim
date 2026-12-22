// Original, idealized views for Ladd's public night. Calculate the disk
// on a sphere once per object, then keep it for quick changes of eyepiece.
// Nothing here consumes the campus random sequence.
function observingRandom(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}
const observationDisks=new Map();
function celestialDisk(kind){
  if(observationDisks.has(kind))return observationDisks.get(kind);
  const moon=kind===0,jupiter=kind===1,n=624,half=n/2;
  const random=observingRandom(1891+kind),sheet=document.createElement('canvas');
  sheet.width=sheet.height=n;
  const c=sheet.getContext('2d'),image=c.createImageData(n,n),rgba=image.data;
  const tile=Float32Array.from({length:256*256},()=>random()-.5);
  function noise(x,y){
    const xx=floor(x),yy=floor(y),i=xx&255,j=(xx+1)&255;
    const a=(yy&255)<<8,b=((yy+1)&255)<<8;
    const t=x-xx,u=y-yy,l=t*t*(3-2*t);
    return lerp(lerp(tile[a+i],tile[a+j],l),lerp(tile[b+i],tile[b+j],l),u*u*(3-2*u));
  }
  // Crater rims rise above their surroundings. The normal of the
  // resulting surface makes the relief strongest near the day/night line.
  let terrain;
  if(moon){
    terrain=new Float32Array(n*n);
    for(let k=0;k<1320;k++){
      const i=random()*n,j=random()*n,rad=1.4+24*random()**11;
      const flatten=sqrt(max(.09,1-((i-half)**2+(j-half)**2)/half**2));
      if(flatten<.31)continue;
      const tilt=atan2(j-half,i-half),a=cos(tilt),b=sin(tilt);
      for(let y=max(0,floor(j-rad*1.22));y<min(n,j+rad*1.22);y++){
        for(let x=max(0,floor(i-rad*1.22));x<min(n,i+rad*1.22);x++){
          const u=x-i,v=y-j;
          const d=sqrt(((u*a+v*b)/flatten)**2+(v*a-u*b)**2)/rad;
          if(d>=1.22)continue;
          const rim=max(0,1-abs(d-.93)*5.2);
          terrain[y*n+x]+=rad*(.061*rim-.116*max(0,1-d*d)+.064*max(0,1-d*7));
        }
      }
    }
  }
  for(let j=0,i=0;j<n;j++)for(let k=0;k<n;k++,i++){
    const x=(k+.5)/half-1,y=(j+.5)/half-1,d2=x*x+y*y;
    if(d2>=1)continue;
    const z=sqrt(1-d2);
    let red,green,blue,light;
    if(moon){
      const maria=noise(x*2.78,y*2.78)+.44*noise(x*7,y*7)+.2*noise(x*16,y*16);
      const grains=noise(x*74,y*74)+.63*noise(x*183,y*183)+.62*(random()-.5);
      const shade=211-77*clamp((maria-.073)*8,0,1)+grains*25;
      red=shade*1.035;green=shade*1.013;blue=shade;
      const slopeX=(terrain[i+1]||0)-(terrain[i-1]||0);
      const slopeY=(terrain[i+n]||0)-(terrain[i-n]||0);
      const angle=.66*x-.284*y+.71*z;
      light=.073+.98*clamp(angle-.39*slopeX+.18*slopeY,0,1.28)**.61*clamp(5*angle+.06,0,1);
    }else{
      const lat=Math.asin(y),lon=atan2(x,z);
      const eddy=noise(lon*6.3,lat*14.2)+.5*noise(lon*17.5,lat*45)+.25*noise(lon*36,lat*91);
      let v=lat+eddy*(jupiter?.061:.011);
      const lightBand=sin(v*87+eddy*2.28)*.042+sin(v*172)*.019+eddy*.093;
      if(jupiter){
        const spot=hypot((x-.36)/.236,(y-.327)/.124);
        v-=.029*Math.exp(-3*abs(spot-1));
        const darkBand=clamp(.33-.35*cos(v*17+.23)+.23*sin(v*28)+.14*sin(v*48)-lightBand+v*v*.18,0,1);
        red=248-68*darkBand;green=227-113*darkBand;blue=194-108*darkBand;
        const swath=clamp((1.02-spot+.11*eddy)*14,0,1);
        if(spot<1.28){
          const whirl=sin(29*spot+atan2(y-.327,x-.36)+3*eddy);
          red=lerp(247,210+11*whirl,swath);green=lerp(226,83+14*whirl,swath);blue=lerp(196,53+8*whirl,swath);
        }
      }else{
        const band=clamp(.16+y*y*.71+.086*sin(v*27)+.38*lightBand+.08*cos(11*v),0,1);
        red=255-band*108;green=230-band*96;blue=176-band*47;
      }
      light=.45+.57*max(0,.93*z-.315*x-.152*y)**.55;
      if(!jupiter&&y>0&&abs(y-.24*z)<.066)light*=.67;
    }
    rgba[i*4]=red*light;rgba[i*4+1]=green*light;rgba[i*4+2]=blue*light;rgba[i*4+3]=255;
  }
  c.putImageData(image,0,0);observationDisks.set(kind,sheet);
  return sheet;
}
function skyDot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function skySpark(c,x,y,size,bright=false){
  c.save();c.translate(x,y);
  const r=size*4.6;
  const glow=c.createRadialGradient(0,0,1,0,0,r);
  glow.addColorStop(0,bright?'#ffe483c9':'#b5cbffbf');glow.addColorStop(1,'#556cb200');
  skyDot(c,0,0,r,glow);
  skyDot(c,0,0,size,bright?'#fff2c8':'#e4eeff');
  if(size>2){
    c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);
    c.lineWidth=size*.27;c.strokeStyle=bright?'#ffe696':'#e0edffa8';c.stroke();
  }
  c.restore();
}
function eyepieceBackdrop(c,offset=0){
  const wash=c.createRadialGradient(404,335,0,450,450,429);
  wash.addColorStop(0,'#1b2540');wash.addColorStop(.76,'#0d162c');wash.addColorStop(1,'#040916');
  c.fillStyle=wash;c.fillRect(0,0,900,900);
  const random=observingRandom(1764);
  for(let i=0;i<442;i++){
    const x=(random()*1000+offset+4000)%1000-50,y=random()*922;
    if(i%41===0)skySpark(c,x,y,2.2);
    else skyDot(c,x,y,.58+1.58*random(),i%4?'#c4d5ffb3':'#eece9dcc');
  }
}
function skyLens(c,draw){
  c.clearRect(0,0,900,900);
  skyDot(c,450,450,448,'#8d6836');
  skyDot(c,450,450,443,'#f6d18c');
  skyDot(c,450,450,435,'#151f35');
  c.save();c.beginPath();c.arc(450,450,410,0,TAU);c.clip();
  draw();
  c.restore();
  c.save();c.translate(450,450);
  for(let i=0;i<120;i++){
    c.rotate(TAU/120);
    c.fillStyle=i%5?'#aa8d60':'#ffe4af';
    c.fillRect(-1,-430,i%5?2:3.4,i%5?6:14);
  }
  c.restore();
}
function paintPlanet(canvas,kind,scale){
  const c=canvas.getContext('2d'),rad=[266,130,144][kind]*scale;
  skyLens(c,()=>{
    eyepieceBackdrop(c);
    c.save();c.translate(450,450);c.rotate([-.14,.097,-.37][kind]);
    const rings=front=>{
      const random=observingRandom(1610);
      for(let i=0;i<=190;i++){
        const u=i/190,b=i<42?0:i<133?1:2;
        if(i>=131&&i<142)continue;
        const r=rad*(1.19+u*1.14);
        const tone=[122,214,166][b]+17*sin(i*.132)+26*(random()-.5);
        c.beginPath();c.ellipse(0,0,r,r*.257,0,front?0:PI,front?PI:TAU);
        c.strokeStyle='rgb('+tone+','+tone*.914+','+tone*.784+')';c.lineWidth=rad*.007+.87;c.stroke();
      }
    };
    if(kind===2)rings(false);
    const flatten=[1,.936,.9][kind];
    c.drawImage(celestialDisk(kind),-rad,-rad*flatten,rad*2,rad*2*flatten);
    if(kind===2)rings(true);
    if(kind===1){
      for(const [x,y,d] of [[-2.78,-.084,4.1],[-1.54,-.056,3.1],[1.67,.041,4.5],[2.48,.1,4.9]]){
        skySpark(c,rad*x,rad*y,d*scale,true);
      }
    }
    c.restore();
  });
}

