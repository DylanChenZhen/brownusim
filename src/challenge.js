// What the games share: a verdict on every move, medals with a tier above gold, best results and grades for studies.
const luck=(a=0,b=1)=>a+(b-a)*Math.random();
function shuffle(list){
  const out=[...list];
  for(let i=out.length-1;i>0;i--){const j=floor(luck(0,i+1));[out[i],out[j]]=[out[j],out[i]]}
  return out;
}
// The verdict stands in the upper middle for a moment. A mark, words and a sound tell a hit from a miss, not just a colour.
let cueTimer;
function cue(text,kind='good',ms=850){
  const e=$('cue');if(!e)return;
  e.className=kind;e.innerHTML=icon({good:'check',great:'star',bad:'close',info:'flag'}[kind],20);e.append(text);
  e.hidden=false;clearTimeout(cueTimer);cueTimer=setTimeout(hushCue,ms);
  if(prefs.motion&&e.animate)e.animate([{scale:1.22,opacity:.5},{scale:1,opacity:1}],{duration:140,easing:'ease-out'});
}
function hushCue(){const e=$('cue');if(e)e.hidden=true}
// A rising chime for a streak, so that it can be heard growing.
const chime=n=>note(523.25*2**(min(n,12)/12),.3,0,'sine',.06);
const seconds=v=>v.toFixed(1)+' s',percent=v=>round(v)+'%',pointsOf=v=>v+(v===1?' point':' points');
const medals=['Gold','Silver','Bronze'];
// A record is [save key, higher is better, format, gold / silver / bronze, summa]. Summa is the tier above gold.
const rank=([,high,,cuts],v)=>v===undefined?-1:cuts.findIndex(c=>high?v>=c:v<=c);
const summa=([,high,,,top],v)=>v!==undefined&&top!==undefined&&(high?v>=top:v<=top);
const medalIcon=(m,n=20,top=false)=>m<0?'':`<i class="medal m${m}${top?' summa':''}" title="${medals[m]} medal${top?', summa cum laude':''}">${icon('medal',n)}</i>`;
// The medal line of a result: what was won and what comes next.
function medalLine(rec,v){
  const m=rank(rec,v),top=summa(rec,v),[,,fmt,cuts,best]=rec;
  const next=top?'Summa cum laude · Nothing higher on the Hill':m===0?best===undefined?'Top of the class':'Next · Summa at '+fmt(best):'Next · '+(m<0?'Bronze':medals[m-1])+' at '+fmt(cuts[m<0?2:m-1]);
  return `<div class="medalLine" id="medal">${m<0?'<i class="medal none">'+icon('medal',30)+'</i><span>No medal this time':medalIcon(m,30,top)+'<span>'+medals[m]+' medal'}<small>${next}</small></span></div>`;
}
// Keep a result if it is the best yet. Returns whether it beat an earlier one.
function keepBest([key,high],v){
  const old=prefs.best[key],better=old===undefined||(high?v>old:v<old);
  if(better)prefs.best[key]=v;
  return better&&old!==undefined;
}
// Games outside the six traditions and the runs.
const passes=v=>v+(v===1?' catch':' catches');
// The late shift at Jo's has new rules, so its results are kept apart from the earlier ones.
const studyId=id=>id==='jos'?'study2-jos':'study-'+id;
const feats=Object.fromEntries([
  ['waterfire',true,percent,[95,87,58],99],
  ['catch',true,passes,[24,12,4],32],
  ['magic',true,v=>v+(v===1?' card':' cards'),[15,10,6],18],
  ['sketch',true,percent,[90,75,50],96],
  // The three orders are of different lengths, and their medals allow for it.
  ...[[68,60,25,72],[66,57,25,70],[63,53,25,68]].map(([g,s,b,top],i)=>['drop-'+i,true,v=>percent(v)+' hot',[g,s,b],top]),
  ...['rock','jos','carrie','amphi','ladd'].map(id=>[studyId(id),true,percent,[90,75,50],98])
].map(r=>[r[0],r]));
// Records from before the games became harder. They can't be compared with new ones, so new results have new keys.
// The old ones stay in the save: they say which medals and unlocks were already earned.
const oldRecords=[['convocation',false,seconds,[6.5,10,15]],['organ',false,v=>v+' wrong',[0,2,5]],['snow',false,v=>v+' throws',[5,7,10]],
  ['concert',true,v=>'streak of '+v,[8,5,3]],['dance',false,seconds,[17,22,30]],['commencement',false,seconds,[11.5,18,26]],['study-jos',true,percent,[90,75,50]]];
const earlier=rec=>{const v=prefs.best[rec[0]],m=rank(rec,v);return v===undefined?'':'Under the earlier rules · '+(m<0?'':medals[m]+' · ')+rec[2](v)};
// Field studies are graded like courses at Brown: A, B, C, or no credit.
const gradeNames=['A','B','C'],gradeOf=v=>{const m=rank(feats['study-rock'],v);return m<0?'NC':gradeNames[m]};
const studyBest=id=>prefs.best[studyId(id)];
