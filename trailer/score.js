(async()=>{
 const T=42, rate=48000,n=rate*T,left=new Float32Array(n),right=new Float32Array(n);
 const {sin,cos,exp,PI}=Math,tau=2*PI;
 let seed=1764;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**31-1}
 function voice(midi,start,len,level,kind,pan=0){
   const at=Math.round(start*rate),freq=440*Math.pow(2,(midi-69)/12),max=Math.min(n-at,Math.floor(len*rate));
   const a=Math.sqrt(.5-pan*.5)*level,b=Math.sqrt(.5+pan*.5)*level;
   let low=0,last=0;
   for(let i=0;i<max;i++){
     const t=i/rate,x=t/len,phase=t*freq*tau;
     let v;
     switch(kind){
       case 'piano':
         v=(sin(phase)+.46*exp(-t*4)*sin(phase*2.007)+.27*exp(-t*7)*sin(phase*3.01)+.17*sin(phase*1.002))*exp(-x*5.05)*Math.min(1,230*t);break;
       case 'bell':
         v=(sin(phase)+.48*sin(phase*2.007)*exp(-t*3)+.23*sin(phase*3.002)+.13*sin(phase*4.216))*exp(-x*4.3)*Math.min(1,230*t);break;
       case 'bass':
         v=(sin(phase)+.53*sin(phase*2)+.16*sin(phase*3))*Math.min(1,60*t)*exp(-x*2.68);break;
       case 'pad':
         v=(sin(phase)+.34*sin(phase*2)+.38*sin(phase*.997)+.27*sin(phase*1.007))*sin(PI*x)**1.16;break;
       case 'reed':
         v=(sin(phase+.023*sin(35*t))+.47*sin(phase*2)+.38*sin(phase*3)+.1*sin(phase*4))*Math.min(1,48*t)*exp(-x*1.29)*Math.min(1,(1-x)*5);break;
       case 'flute':
         v=(sin(phase+.09*sin(30*t))+.18*sin(phase*2)+.1*sin(phase*3))*sin(PI*x)**.66;break;
       case 'kick':
         v=Math.sin(tau*(51*t+2.85*(1-exp(-42*t))))*exp(-15*t);break;
       case 'snare':
         low+=.58*(random()-low);v=(low*1.9+.55*sin(t*tau*189)*exp(-28*t))*exp(-26*t);break;
       case 'hat':
         const r=random();v=(r-last)*exp(-66*t);last=r;break;
     }
     v*=Math.min(1,(max-i)/420);
     left[at+i]+=a*v;right[at+i]+=b*v;
   }
 }
 const B=[34,53,58,62,65],F=[29,53,57,60,65],G=[31,50,55,58,62],E=[39,51,55,58,65],D=[38,53,57,62,65],C=[36,51,55,60,63];
 const score=[B,F,G,E,C,F,B,E,F,D,G,E,F,B,G,C,E,F,G,E,B];
 const tune=[
    [70,,74,77,81,,77,74], [72,,69,,65,67,69,72],
    [74,77,79,,77,74,,70],[67,,70,74,77,,75,74],
    [72,67,63,,67,,70,72],[69,,72,77,81,79,77,72],
    [74,74,,77,70,,65,70],[75,74,70,,67,70,,75],[77,,76,77,81,,77,69],
    [74,,,69,65,,,],[79,74,70,,74,82,79,74],
    [75,,79,,82,,,79],[81,,77,,72,,69,72],[74,,77,81,82,,81,77],
    [79,77,74,70,67,,,],[67,,72,,75,,,],[79,,82,,79,75,,70],
    [77,,72,69,65,67,69,72],[74,77,79,,77,74,,70],[67,,70,74,75,,77,79],[82,,,,,,,]
 ];
 for(let i=0;i<score.length;i++){
   const chord=score[i],t=i*2,band=i>=6&&i<=8,slow=i===9||i===15||i===16||i===20;
   const play=i>=2&&i<=8||i===13||i===14||i===17||i===18;
   voice(chord[0],t,slow?1.85:1.23,.19,'bass');
   if(!slow)voice(chord[0]+7,t+1,.87,.109,'bass');
   for(let j=1;j<=4;j++)voice(chord[j],t,2.42,i===9?.053:.036,'pad',(j-2.5)*.41);
   for(let j=0;j<8;j++){
     const sec=t+.25*j,ar=[1,2,4,3,2,3,4,2][j];
     const note=tune[i][j],next=tune[i][j+1];
     if(!band&&(!slow||j%2===0))voice(chord[ar]+(i===15||i===16?12:0),sec+.013,1.18,.082,'piano',-.33);
     if(note){
       const duration=i===20?2:!next?.584:.322;
       const instrument=band?'reed':i===9||i===11||i===12?'flute':(i===0||i===10||slow||i===19?'bell':'piano');
       voice(note,sec,Math.max(duration,instrument==='bell'?1.28:instrument==='piano'?.83:0),band?.111:.153,instrument,.19);
       if(band||i===13||i===18)voice(note-12,sec+.011,duration,.083,'reed',-.39);
     }
     if(play){
       if(j===0||j===4)voice(0,sec,.285,.215,'kick');
       if(j===2||j===6)voice(0,sec,.23,band?.125:.079,'snare',-.19);
       if(j%2)voice(0,sec,.15,.052,'hat',.47);
       if(band&&j%2===1)for(let k=2;k<5;k++)voice(chord[k],sec,.225,.052,'reed',.37);
       if((i===8||i===18)&&j>4)voice(0,sec+.125,.16,.046,'snare',.08);
     }
   }
 }
 for(let [delay,amount] of [[.068,.123],[.092,.114],[.172,.086],[.259,.069],[.346,.057],[.429,.04]]){
   const d=Math.round(delay*rate);
   for(let i=d;i<n;i++){left[i]+=right[i-d]*amount;right[i]+=left[i-d]*amount}
 }
 let peak=0,rms=0;
 for(let i=0;i<n;i++){
   const envelope=Math.min(1,i/1650,(n-i)/(rate*1.23));
   left[i]=.91*Math.tanh(left[i]*1.8)*envelope;right[i]=.91*Math.tanh(right[i]*1.8)*envelope;
   peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));rms+=left[i]**2+right[i]**2;
 }
 const b64=bytes=>btoa(String.fromCharCode(...bytes));
 const packets=[],errors=[];
 let config='';
 const encoder=new AudioEncoder({
  output:(x,m)=>{
   const data=new Uint8Array(x.byteLength);x.copyTo(data);
   if(m?.decoderConfig?.description)config=b64(new Uint8Array(m.decoderConfig.description));
   packets.push([x.timestamp,b64(data)]);
  },error:e=>errors.push(e.message)
 });
 encoder.configure({codec:'opus',sampleRate:rate,numberOfChannels:2,bitrate:144000});
 for(let i=0;i<n;i+=960){
   const pair=new Float32Array(1920);
   pair.set(left.subarray(i,i+960));pair.set(right.subarray(i,i+960),960);
   const data=new AudioData({sampleRate:rate,numberOfChannels:2,numberOfFrames:960,format:'f32-planar',timestamp:Math.round(i*1e6/rate),data:pair});
   encoder.encode(data);data.close();
   if(encoder.encodeQueueSize>75)await new Promise(res=>encoder.addEventListener('dequeue',res,{once:true}));
 }
 await encoder.flush();encoder.close();
 return {packets,peak,rms:Math.sqrt(rms/2/n),errors,config};
})()
