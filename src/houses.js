// Houses with no name on the map. They are private homes, so they stay unnamed; only their shape comes from a source.
// `register`: x, z inside the house, then storeys, roof, wall, style, the side with the door, and extras, read from the
// College Hill Historic District register form (National Park Service, 1976 and 2013). The form names no paint colours, so those are chosen here.
// Roof: g gable, e gable to the street, x cross gable, h hip, m mansard, b gambrel, n gambrel to the street, f flat. Wall: c clapboard, s shingle, b brick, t stucco, a stone.
// Style: F Federal, G Greek Revival, I Italianate, S Second Empire, Q Queen Anne, C Colonial Revival, O colonial, T Tudor, M modern, V other.
// Extras: d dormers, p porch, P portico, o hood, f fanlight, q quoins, k brackets, y bay window, M monitor, w tower, r roof railing.
const register=`
-216 121 3hbIwdp;-207 72 2gcOs;-196 237 2mcSepw;-207 204 3hcIeqk;-175 250 2gcGeM;-230 104 2gcGwdP;-253 132 2hbVey;-259 109 3hcFef;-308 124 2ebOw;-236 159 2mcSeqy;-209 342 2hbFw;-241 145 2gbFef;-508 -241 3fbMe;-519 -186 2gbVs;
-429 -493 2ecGe;-384 -374 4fcIwky;-473 -760 2gcGe;-217 -323 2esGsp;-403 -556 2hbIwdpqr;-375 -325 4fbVw;-426 -457 2hcIedpqk;-437 -709 2hcFwdpqr;-425 -473 2gbFefy;-144 -379 1gcGe;-428 -621 2gcFwo;-169 -375 3ecInpk;-335 -372 2ecGs;
-377 -222 2hcIedpq;-450 -603 2ecGe;-421 -600 2gcOw;-282 -298 2mcSepk;-328 -346 3fcVnp;-438 -512 3hbIep;-388 -443 2ecFwy;-444 -587 2gcOep;-192 -331 2hsVsd;-326 -493 3ecVnp;-437 -541 2gcOe;-470 -746 2gcVeo;-247 -570 2ecGwP;
-246 -554 2gcCwp;-395 -457 2ecGwP;-433 -525 2gcFef;-463 -710 2gcOe;-392 -473 2mbSwq;-358 -350 2gcFnpy;-375 -521 2nsVsdpy;-453 -645 2ecGef;-280 -539 2hcFepM;-452 -629 2ecGe;-356 -367 3bcOs;-422 -438 1xcIepk;-390 -490 3xcVwpy;
-106 -378 2mcIwPky;-444 -776 2bcOwd;-107 -413 3hbIwP;-89 -490 2hcInPr;-437 -749 2ecFwP;-281 -346 2gcGe;-213 -526 2xcGspy;-183 -412 2ecGsPy;-420 -412 2ecGed;-203 -410 1ecGsdpy;-422 -424 2esGep;-435 -728 3hcVwpw;-431 -689 1ecGwdp;
-413 -581 2gcIwp;-387 -429 2ecOw;-242 -413 2hcFspq;-440 -569 2gcOe;-425 -662 2ecGwp;-338 -323 2ecIsy;-420 -213 3gcOs;-431 -213 2ecTs;-478 -294 3hcFw;-441 -296 3hcOn;-299 -324 1ecFs;-284 -323 2ecFePy;-243 -462 3mcSwpy;
-152 -719 3hcIwpkM;-214 -819 2hbFedPr;-205 -686 2xcQedp;-243 -526 3fbIsp;-491 -811 2hcIedp;-100 -637 2mcSnpky;-465 -559 2gcVnpk;-108 -764 2gcQsdpy;-113 -684 2hcIsdpq;-89 -684 2xcIsPk;-59 -762 2ecIspk;-203 -741 2ecGePk;
-60 -724 2ecInpk;-447 -828 3hcIwdpqkr;-88 -727 2htIndpky;-126 -766 2xsMsp;-155 -836 1hcSwdp;-395 -743 3ecVnp;-119 -728 1mcSnoky;-151 -763 2esVsdp;-88 -764 2ecIsok;-403 -777 2ecGsf;-480 -778 2gcGe;-411 -745 3ecVnpy;-73 -728 2fcMn;
-380 -740 2xcMn;-489 -566 2mcSn;-388 -773 2gcGs;-464 -248 4fbVw;-281 -287 2ecGeo;-242 -914 2mcSwoy;-280 -916 2mcSsp;-197 -882 2ecIeo;-194 -866 2hcVedy;-364 -886 2hcVsdpr;-160 -862 2xcVwpyw;-278 -1027 3fcVnp;-279 -991 1esQepy;
-165 -879 2hcVwdp;-103 609 2gcOe;193 536 2hcFnM;189 500 2gcFs;-122 239 2gcIspk;-144 237 2mbSwpk;-143 303 2gcFeP;-133 321 2mcSek;-90 398 3hbIe;-61 447 1bcOe;-44 472 2gcOe;-24 525 3hsVep;-13 538 3fcCep;23 600 2gbFeo;51 563 3hcIwq;
-2 485 2ecVwp;-6 460 2mcFwpqk;66 579 2fbVs;83 578 2gcFsP;-37 569 2gcFs;197 609 2ecGn;126 356 2gcFsd;-14 591 2hbFnfM;99 606 3hcIn;-37 594 2hbFnfM;125 578 2gcFspy;111 579 3hcIs;355 608 2ecGn;241 580 2gcGs;452 460 1ecVno;
434 465 2ecIno;420 433 2hcFsfM;418 112 2gbCndp;361 131 2gcFwdfq;261 -519 2xcQsdp;276 -214 2hcCsdpy;24 -613 2ecVwpy;276 -514 2mcSsp;-70 -486 2hcCndpyw;-18 -643 2gsVndp;223 -638 2hcVndpwr;-7 -402 2hcCspywr;23 -564 2xsVwp;
25 -596 2xcVwpy;216 -690 2ecVepky;27 -626 2xsVwdpy;28 -480 2mbSwp;213 -676 2ecVey;297 -513 2gbCsdp;48 -720 2xsCndpy;60 -523 2hcVsdp;90 -523 2hsCsy;73 -522 2ncCsdp;255 -618 2hcQwdpy;184 -518 2xcQs;115 -522 2xcCs;249 -515 2gcQsp;
317 -515 1bcCs;138 -724 2mcSnPk;157 -519 2mcIsk;253 -634 2hcVwdpy;217 -541 2bcCedp;26 -642 2xsVwdpy;219 -518 2mcSsPk;-22 -527 2mcSspy;94 -722 2ecCndpkyr;77 -721 2ncMndp;-15 -630 2ecVep;-36 -485 2xcCnfy;-68 -373 2gbVnd;
141 -519 2mcIsp;-15 -599 2hsVepyr;290 -215 3ncCsp;-13 -615 2hbVePyr;304 -214 2hsVsdp;-13 -489 2xtQep;219 -262 1fbMe;249 -297 2hcVwd;217 -362 2fbVe;256 -326 1fbVw;128 -754 2esVsP;97 -757 2mcSsPk;433 -129 2mcSsP;406 -129 2mcIsPky;
305 -610 2hsVedp;349 -470 2xcQnp;33 -527 3hcIsPk;-64 -252 2ecGsP;-43 -725 2ecGndP;-13 -764 2gsVsdp;-32 -679 2hcVspw;-52 -680 2hcIsdpqkr;-10 -329 2xcVspw;-53 -292 2xbCn;-45 -762 2ecGsp;0 -297 2hsVep;-14 -727 2mcInPky;
-27 -762 2xcMsdp;-38 -295 2hcCndpyr;-59 -640 2xsVndpk;-24 -292 2gbCn;320 -130 2hcVsdp;472 -130 2mcSs;544 581 2ecGwP;533 549 2hcFwfqM;614 457 2ecInoky`;
// The other houses around the campus, which the form lists without a description or not at all: x, z and the side to the street.
// No source gives their shape. They get one at random, in the mix of the houses above.
const undescribed=`
-277 -29 s;-201 103 n;-236 73 s;-218 71 s;-215 46 s;-165 265 e;-160 279 n;-250 260 w;-167 414 w;-175 399 w;-182 384 w;-234 206 e;-199 281 s;-158 300 n;-300 177 w;-297 186 w;-283 176 w;-237 252 w;-180 282 s;-215 206 e;-217 322 n;
-258 187 e;-124 -485 w;-324 -322 s;-239 -447 w;-110 -473 w;-195 -486 n;-168 -491 n;-220 -485 n;-78 -563 n;-133 -570 n;-208 -487 n;-141 -342 e;-246 -490 n;-168 -526 e;-313 -385 w;-278 -376 e;-211 -376 n;-247 -362 w;-387 -396 w;
-441 -210 s;-458 -276 n;-476 -274 w;-175 -346 s;-239 -269 w;-181 -471 n;-208 -345 s;-163 -351 s;-222 -464 w;-90 -526 s;-412 -115 n;-279 -278 e;-439 -332 s;335 462 e;219 537 e;215 561 e;132 500 e;203 466 n;300 507 s;323 463 n;
219 462 e;293 464 n;280 463 n;140 459 e;204 506 s;264 507 s;306 463 n;130 466 e;285 506 s;276 505 s;164 466 w;242 458 n;191 463 w;158 499 w;261 464 n;-95 186 n;-92 243 s;85 261 s;101 263 s;414 186 n;401 191 n;386 188 n;-111 350 e;
-36 487 e;-35 501 e;-32 515 e;-4 554 e;7 495 w;-35 310 n;45 312 w;37 286 n;81 390 n;-81 573 w;-90 558 w;-98 543 w;-106 528 w;-75 541 w;-68 550 w;-65 561 w;-61 571 w;-72 484 n;-121 508 w;-130 481 s;-135 466 w;-139 455 w;-151 444 w;
-159 428 w;-133 403 n;373 364 s;388 358 s;408 360 s;426 360 s;194 577 w;137 578 s;191 562 w;21 480 n;273 483 n;96 579 s;163 582 s;98 558 s;3 598 n;196 410 n;213 575 e;157 536 n;76 545 n;95 536 n;176 579 e;112 536 n;174 535 e;
135 534 n;68 403 n;-130 555 e;273 543 n;239 561 w;244 548 w;286 535 n;303 535 n;360 501 s;422 464 n;377 466 n;362 467 n;396 466 n;393 397 n;420 396 n;430 397 n;448 420 s;435 432 s;462 393 n;405 433 s;408 160 s;424 151 s;463 146 e;
461 111 n;394 115 n;370 111 n;355 112 n;374 187 n;327 202 e;316 208 e;199 427 s;411 135 s;85 245 s;-25 552 s;-117 213 s;64 462 n;76 501 s;-29 -403 s;85 -597 s;-6 -415 e;-6 -525 e;194 -554 n;66 -561 n;39 -563 n;-11 -440 e;79 -564 n;
295 -547 n;-50 -529 s;100 -596 s;261 -235 n;249 -549 n;275 -237 n;47 -432 s;-60 -405 s;317 -214 e;112 -558 n;-49 -560 n;146 -556 n;129 -555 n;249 -209 w;-79 -407 s;-12 -565 n;96 -559 n;170 -556 n;-54 -484 n;260 -296 n;-43 -407 s;
183 -554 n;114 -596 s;65 -597 s;248 -426 w;-30 -166 n;-37 -148 s;-50 -163 n;247 -175 w;220 -292 e;249 -288 w;525 -315 n;514 -349 s;432 -146 n;369 -473 n;351 -515 e;211 -554 n;120 -535 s;95 -535 s;44 -549 n;-72 -282 n;-28 -257 s;
-9 -258 s;-44 -208 s;-14 -371 n;-26 -333 s;-61 -218 n;3 -363 e;-46 -376 n;-44 -253 s;-31 -370 n;5 -332 e;-52 -331 s;-35 -560 n;-92 -268 w;-77 -357 n;-81 -471 n;-28 -417 s;-30 -436 e;302 -124 s;259 -173 n;270 -175 n;-23 -464 e;
309 -122 s;44 -481 n;-70 -409 s;217 -379 e;569 191 n;562 114 n;546 150 s;519 66 w;514 105 n;628 -19 s;624 20 n;515 18 w;534 15 n;591 76 s;622 80 s;623 58 e;610 205 e;586 194 n;525 318 w;542 49 s;560 156 s;503 149 w;561 16 n;
543 130 n;536 137 s;581 116 n;571 221 s;556 -311 n;560 -232 s;533 -79 w;561 -51 s;530 -34 w;615 -41 e;610 -143 s;620 -135 s;565 -151 s;571 -131 s;571 -288 n;548 -253 s`;
const anyHouse=side=>{
  const [roof,styles]=from([['e','GVI'],['e','GVQ'],['g','VOF'],['x','QVI'],['h','VCI'],['m','S'],['b','CV']]);
  return (roof==='m'||roll()<.72?2:3)+roof+(roll()<.68?'c':roll()<.7?'s':'b')+from(styles)+side+(roll()<.55?'p':'o')+(roll()<.35?'d':'')+(roll()<.35?'y':'')+('IS'.includes(styles)?'k':'');
};
const housePaint={
  F:['#e4d8b4','#d9c48e','#e6e2d4','#c9b27f','#a9b3ad','#b98a5e'],G:['#e8e4d6','#d8cfb8','#c4c8bd','#a9b3ad','#d9d2a8','#8fa0a6'],I:['#b9a37a','#8f8468','#c6b9a0','#7f8b77','#a87f5c','#9aa79f'],
  S:['#a59a82','#8a9490','#c2ab7c','#77848c','#b08a72'],Q:['#7c8a6c','#a5654d','#8a7a5e','#5f7480','#b39a5c','#6e5c50'],C:['#d6cbb0','#e2ddcf','#a7b0a4','#93a0a8','#c9b88f'],O:['#7b3a30','#8c9a92','#6f7f88','#c2a66b','#5f6b5c','#d8d0ba'],
  V:['#d2c4a2','#a8b5b0','#bfb7a6','#8d9b8a','#cdb58a','#93877a','#b9a9a0','#7f909b'],
  shingle:['#8a7a62','#6f6a5e','#7d6a55','#948872','#66706a'],brick:['#96452f','#a3563f','#8a4335','#9f5f4a'],stucco:['#d9cfb8','#cbb99a','#d6d2c4'],stone:['#9a8f7e','#8b8378']
};
// The look of one house from its line, with a door and a bay window only where its front is wide enough for them.
function houseLook(code,p){
  const [f,roof,wall,style,side]=code,has=c=>code.indexOf(c,5)>0,brick=wall==='b',old='FGO'.includes(style),facing=compass[side];
  let l=0;for(let i=0,n=p.length;i<n;i+=2){const dx=p[(i+2)%n]-p[i],dz=p[(i+3)%n]-p[i+1],k=hypot(dx,dz);if(facing(dz/k,-dx/k))l=max(l,k)}
  const c='#'+new T.Color(from(brick?housePaint.brick:wall==='s'?housePaint.shingle:wall==='t'?housePaint.stucco:wall==='a'?housePaint.stone:housePaint[style]||housePaint.V)).multiplyScalar(roll(.93,1.06)).getHexString();
  const bay=has('y')&&l>7.4,door=has('P')?{kind:'portico',w:2.4,top:'flat'}:has('p')&&l>5?{kind:'porch',w:min(l*.55,l>10?5.4:3.4),n:3}:has('f')?{kind:'fan'}:has('o')||style==='I'||style==='S'?{kind:'hood',pair:l>8}:{kind:'surround',top:style==='G'?'flat':'ped'};
  const flat=roof==='f',end=roof==='e'||roof==='n',look={f:+f,H:roll(2.95,3.2)+(f==='1'?.45:0),base:roll(.24,.5),front:side,least:3,w:{b:'brick',s:'shingle',t:'plain',a:'ashlar'}[wall]||'clap',c,t:from(['#efe9db','#e6dcc4','#f3efe4','#ddd2ba']),
    win:old||style==='C'?'sash':style==='I'||style==='S'?'two':'one',bay:roll(2.5,3),rc:from(['#5a5552','#64615e','#55595c','#6b5f55']),rw:roof==='m'||brick?'slate':'shingle',
    roof:flat?'flat':roof==='m'?'mansard':roof==='h'?'hip':roof==='b'||roof==='n'?'gambrel':'gable',pitch:roof==='h'?roll(.38,.55):style==='G'?.6:roll(.7,.95),rise:2.7,par:.5,cor:has('k')||style==='S'?'bracket':'plain',gwin:style==='O'||style==='F'?'sash':'pair',
    chim:brick&&old?2:1,quoin:has('q')||null,at:bay?l*.24:end&&f<3&&l>6.5&&l<10?-l*.28:0,door};
  if(roof==='m')look.dorm={gap:3.4,kind:style==='S'?'arch':'gable'};else if(has('d')&&!flat)look.dorm={gap:end?4.6:3.6,kind:old||style==='C'?'ped':'gable',front:!end};
  if(roof==='x'&&l>8)look.ped={w:min(5.4,l*.5),pitch:.8,win:'pair',at:bay?[-l*.46]:undefined};
  if(bay)look.bows=[{u:-l*.46,w:2.7,d:.9,n:min(+f,2)}];
  if(has('w')&&l>7)look.tower={u:l/2-.9-look.at,v:-.7,r:1.7,n:8,up:.5,capH:3};
  if(has('r'))look.bal=true;if(has('M'))look.extra=hall=>roofMonitor(hall,{w:3.6,d:2.8,c});
  return look;
}
// Unnamed buildings a student walks past that photographs show clearly: a point inside, then the look.
const photographed=[
  [-1,-280,()=>({f:2,H:3,base:.7,front:'e',w:'shingle',c:'#4b3f38',t:'#eae4d6',win:'one',bay:2.8,roof:'gable',pitch:.9,rc:'#4d4a49',rw:'shingle',cor:'plain',gwin:'pair',chim:1,tower:{u:-4,v:-.6,r:1.9,n:10,up:.6,capH:2.8,c:'#eae4d6'},door:{kind:'porch',w:3.4,n:3}})],
  [37,-336,()=>({f:2,H:3.1,base:.8,front:'w',w:'clap',c:'#b5b06a',t:'#efeadb',win:'one',bay:2.9,roof:'hip',pitch:.6,rc:'#5b5856',rw:'shingle',dorm:{gap:7,w:2.4,kind:'hip',win:'pair'},chim:1,door:{kind:'porch',w:6}})],
  [33,-347,()=>({f:2,H:3.1,base:.8,front:'w',w:'clap',c:'#8f9c8a',t:'#3f5a48',win:'one',bay:2.9,roof:'hip',pitch:.65,rc:'#565a5a',rw:'shingle',dorm:{gap:6,w:2.2,kind:'gable',win:'pair'},chim:1,door:{kind:'porch',w:5}})],
  [35,-400,()=>({f:2,H:3.1,base:1,front:'w',w:'shingle',cs:['#c9a855','#5f7355'],c:'#5f7355',t:'#efeadb',baseWall:'brick',baseColor:'#8f4a38',win:'one',bay:2.9,roof:'hip',pitch:.6,rc:'#57534f',rw:'shingle',dorm:{gap:6,w:2.2,kind:'hip',win:'pair'},chim:1,door:{kind:'porch',w:5.4,top:'rail'}})],
  [40,-449,()=>({f:1,H:3.2,base:.8,front:'w',w:'shingle',c:'#7c7060',t:'#e9e2d2',win:'pair',bay:3.2,roof:'gambrel',pitch:.95,rc:'#5c564f',rw:'shingle',dorm:{gap:4.4,kind:'gable'},chim:2,door:{kind:'porch',w:4.6}})],
  [356,229,()=>({f:2,H:3,base:.6,front:'w',w:'clap',c:'#cfaea0',t:'#efe8da',win:'one',bay:2.7,roof:'gable',pitch:.9,rc:'#5e5957',rw:'shingle',gwin:'pair',chim:1,door:{kind:'hood'}})],
  [287,163,()=>({f:2,H:3,base:.6,front:'s',w:'clap',c:'#b9c9ae',t:'#efeadd',win:'one',bay:2.7,roof:'gable',pitch:.85,rc:'#5c5a58',rw:'shingle',gwin:'pair',chim:1,door:{kind:'hood',pair:true}})],
  [303,161,()=>({f:2,H:3,base:.6,front:'s',ws:['clap','shingle'],cs:['#9aa0a0','#61705c'],w:'shingle',c:'#61705c',t:'#e6dfd0',win:'one',bay:2.9,roof:'gable',pitch:.85,rc:'#56585a',rw:'shingle',gwin:'pair',chim:1,door:{kind:'hood',pair:true,leaf:'#6b2b30'}})],
  [463,289,()=>({f:2,H:3.2,base:.8,front:'e',ws:['brick','shingle'],cs:['#8f4e3f','#736a5e'],w:'shingle',c:'#736a5e',t:'#ddd3bb',win:'sash',shut:'#26282a',bay:4.1,cor:'mod',roof:'hip',pitch:.62,rc:'#808188',extra:h=>frontDormer(h,{w:3.4,h:2.3,win:'palladian'}),chim:2,at:0,door:{kind:'portico',w:4,d:2,top:'ped',n:4,r:.16}})],
  // The apartments at 21 Euclid Avenue.
  // Between Thayer and Brook Streets, from the photograph of August 2024 off the roof of the Sciences Library.
  [249,-297,()=>({f:2,H:3,base:.3,front:'n',w:'shingle',c:'#75665a',t:'#5c5047',wt:'#2f383d',win:'pair',bay:3.6,cor:'plain',roof:'mansard',rise:2.6,deep:1.5,rc:'#7a6c60',rw:'shingle',dorm:{gap:4.6,w:1.6,kind:'shed',win:'one',wall:'#6d5e53'}})],
  [260,-296,()=>({f:4,H:[3.5,3.3,3,3],base:.05,front:'n',w:'clap',c:'#98938a',cs:['#77756f','#98938a','#98938a','#98938a'],ws:['plain','clap','clap','clap'],t:'#4b4e51',wt:'#e9ebea',win:'none',cor:'none',roof:'flat',par:.4,rc:'#55585c',cope:'#4b4e51',baseBand:0,door:null,extra:meetingFlats})], // Finished in 2024.
  [250,-155,()=>({f:2,H:[3.7,3.6],base:.1,front:'s',w:'brick',cs:['#8a5d42','#eceae4'],c:'#eceae4',t:'#eceae4',wt:'#393635',win:['none','one'],pane:{one:{w:1.1,h:1.9,sill:.8}},bay:3,belt:[1],beltColor:'#2f2d2d',cor:'plain',roof:'hip',pitch:.3,rc:'#4d4e52',rw:'deck',ped:{w:8,pitch:.3,win:0},baseBand:0,at:-1,door:null,extra:bajaWall})],
  [267,-156,()=>({f:1,H:3.9,base:.1,front:'s',w:'plain',c:'#8f9396',t:'#e6e4de',win:'none',roof:'flat',par:.1,cor:'none',baseBand:0,door:null,extra:creperieRoof})],
  [270,-175,()=>({f:4,H:3,base:.4,front:'s',w:'clap',cs:['#969b9f','#969b9f','#969b9f','#84a9bf'],c:'#969b9f',t:'#e4e5e3',wt:'#2f3235',win:'one',pane:{one:{w:1.15,h:1.5,sill:.9}},side:({nz})=>nz>.7?{count:2,bay:4,pane:{w:1.15,h:1.5,sill:.9}}:null,bay:4.4,cor:'none',roof:'hip',pitch:.42,rc:'#85878b',rw:'shingle',chim:0})],
  [282,-158,()=>({f:4,H:[3,3,3,2.2],base:.3,front:'s',w:'clap',c:'#756c60',t:'#f0efeb',wt:'#f0efeb',win:['one','one','none'],pane:{one:{w:1.3,h:1.9,sill:.7}},bay:4,side:({nz,l})=>nz>.7&&l>10?{count:4,bay:4,pane:{w:1.4,h:1.9,sill:.7}}:null,cor:'plain',ct:'#f0efeb',corDeep:.18,roof:'flat',par:.4,cope:'#f0efeb',rc:'#46474b',extra:cornerBoards})],
  [255,-127,()=>small({H:4.3,c:'#4b4e52',w:'plain',par:.25,rc:'#6d6f72',cor:'none',front:'w',win:'none',cope:'#8d9092',door:null,extra:metroRow})],
  [220,-290,()=>small({H:4.7,c:'#d9c08c',w:'brick',par:.7,rc:'#8a8578',cor:'none',front:'e',win:'none',cope:'#e9e1cc',door:null,side:()=>({win:null}),extra:navyFront})],
  [218,-262,()=>small({H:4.3,c:'#c99f62',w:'brick',par:.7,rc:'#8a8578',cor:'none',front:'e',win:'none',cope:'#a9a79f',door:null,side:()=>({win:null}),extra:oliveCorner})],
  [217,-379,()=>small({H:4.15,c:'#e6e4de',w:'brick',par:.85,rc:'#4a4b4f',cor:'none',front:'e',win:'none',cope:'#f1efe9',door:null,side:()=>({win:null}),extra:gooseLamps})],
  [217,-362,()=>({f:2,H:[4.1,3.5],base:.1,front:'e',w:'brick',c:'#7a3f36',t:'#a9a79f',wt:'#2b2d31',win:['none','one'],pane:{one:{w:1.25,h:2.15,sill:.75}},bay:3.7,side:({nx})=>nx>.7?null:{win:null},belt:[1],beltColor:'#a9a79f',cor:'mod',ct:'#e9dfc6',corDeep:.75,corDrop:.95,roof:'flat',par:1,rc:'#e4e3de',cope:'#a9a79f',baseBand:0,door:null,extra:tiledEave})],
  [252,-374,()=>({f:2,H:[4.3,4.1],base:.15,front:'w',w:'plain',c:'#e9e2cf',t:'#f3ecdc',win:'none',cor:'none',roof:'flat',par:2.3,parColor:'#e9e2cf',cope:'#f3ecdc',rc:'#46474b',baseBand:0,door:null,extra:urbanFront})],
  [255,-342,()=>small({H:4.6,c:'#a9a493',w:'ashlar',par:.5,rc:'#55534f',cor:'none',front:'w',win:'none',cope:'#8d8a80',door:null,side:({nx})=>nx<-.7?{win:null,c:'#4b3f3a',w:'plain'}:{win:null},extra:lowShops})],
  [255,-326,()=>({f:2,H:[4.3,4.7],base:.1,front:'w',w:'brick',cs:['#3a3d41','#c06a50'],c:'#c06a50',t:'#3f4347',wt:'#2f3236',win:['none','two'],bay:3,side:({nx,nz,l})=>nx<-.7?{win:['none','plate'],count:4,pane:{w:.85,h:3,sill:.75}}:nz<-.7?{win:null,c:'#6d3f50',w:'ashlar'}:null,cor:'none',roof:'flat',par:.5,cope:'#33363a',rc:'#c9cccd',baseBand:0,door:null,extra:curvedCornice})],
  [247,-175,()=>small({H:4.4,c:'#85503d',par:.5,rc:'#46474b'})],
  [258,-172,()=>({f:2,H:3,base:.5,w:'clap',c:'#efe7d2',t:'#f4f1e8',win:'one',bay:2.8,cor:'plain',roof:'gable',pitch:.6,rc:'#8a8d8f',rw:'shingle',gwin:'one',chim:1})],
  [249,-209,()=>({f:2,H:[3.6,2.9],base:.2,w:'clap',c:'#d3c7ba',t:'#8d3038',win:['shop','one'],bay:3,roof:'gable',pitch:1.05,limit:1,rc:'#76787c',rw:'shingle',cor:'none',gwin:'pair'})],
  [276,-212,()=>({f:3,H:2.9,base:.4,w:'clap',c:'#c0b8a5',t:'#f0eee7',win:'one',bay:3,cor:'plain',roof:'gable',pitch:.75,limit:4,rc:'#85878b',rw:'shingle',chim:1})],
  [274,-237,()=>({f:3,H:2.9,base:.4,w:'clap',c:'#c9c4b4',t:'#f0eee7',win:'one',bay:3,cor:'plain',ct:'#f0eee7',roof:'flat',par:.4,rc:'#46474b',cope:'#f0eee7',extra:cornerBoards})],
  [290,-215,()=>({f:3,H:3.1,base:.4,w:'clap',c:'#535a62',t:'#f0eee7',win:'one',bay:3.2,cor:'plain',ct:'#f0eee7',corDeep:.2,roof:'flat',par:.4,rc:'#46474b',cope:'#f0eee7',extra:h=>{cornerBoards(h);const f=wallsLike(h,(l,nx,nz)=>nz>.7&&l>8)[0];if(f)for(const u of [.28,.72])wallPatch(h,f.at,f.l*u-1.5,f.l*u+1.5,h.floor+.4,h.floor+3.7,{win:'pair',n:1,c:'#f0eee7',wall:'plain',t:'#f0eee7',v:.35})}})],
  [303,-214,()=>({f:4,H:[2.9,2.9,2.9,3],base:.4,w:'clap',cs:['#c9c2b0','#c9c2b0','#c9c2b0','#96613a'],c:'#c9c2b0',t:'#f0eee7',win:['one','one','triple'],wt:'#f0eee7',ts:[null,null,null,'#5a3a26'],bay:3.1,belt:[3],cor:'plain',ct:'#f0eee7',roof:'flat',par:.3,rc:'#55585e',cope:'#f0eee7'})],
  [317,-214,()=>({f:3,H:2.9,base:.9,w:'clap',c:'#eceae4',t:'#f4f3ee',wt:'#c9ccd0',win:'one',bay:2.9,baseWall:'brick',baseColor:'#8a4537',cor:'plain',roof:'gable',pitch:.8,rc:'#93969a',rw:'shingle',gwin:'pair',chim:1})],
  [261,-235,()=>({f:2,H:3.1,base:.6,w:'clap',c:'#6f6863',t:'#8a837c',win:'one',bay:3,cor:'plain',roof:'hip',pitch:.75,rc:'#55575c',rw:'shingle',dorm:{gap:4.4,w:1.9,kind:'hip',win:'pair',wall:'#6f6863'},chim:1})],
  [295,-240,()=>({f:4,H:[4.1,3.1,3.1,3.1],base:.35,front:'n',w:'panel',cs:['#b4bcb3','#474c55','#474c55','#474c55'],c:'#474c55',t:'#26282b',wt:'#26282b',win:['none','triple'],pane:{triple:{w:2,h:1.7,sill:.8}},bay:3.9,side:({nz,l,a})=>nz>.7||l<9?{win:['one','one'],pane:{w:1.3,h:1.7,sill:.8}}:nz<-.7&&a[0]<308?{win:['triple','triple'],pane:{w:1.9,h:1.8,sill:.8}}:null,cor:'plain',ct:'#26282b',corDeep:.55,roof:'flat',par:.5,rc:'#46474b',cope:'#26282b',baseBand:0,door:null,extra:brookPanels})],
  [280,-122,()=>({f:2,H:[3.7,3.4],base:.9,front:'s',w:'clap',c:'#5b554f',t:'#3b3735',wt:'#2f2d2d',win:'two',bay:3.4,cor:'plain',roof:'deck',rise:3.6,deep:3.4,rc:'#4d5058',top:'#55575c',dorm:{gap:6.4,w:2.6,kind:'gable',win:'pair',wall:'#5b554f'},chim:[[-.36,.2,2.6],[.36,.2,2.6]],chimW:1.3,door:{kind:'porch',w:4.6}})],
  [301,-123,()=>({f:2,H:3.2,base:.8,front:'s',w:'clap',c:'#ece4c8',t:'#6d584a',wt:'#6d584a',win:'two',bay:3,cor:'plain',roof:'gable',pitch:1.15,limit:3,rc:'#7a6152',rw:'shingle',gw:'clap',gwin:'pair',chim:0,bows:[{u:2.6,w:3,from:1}],door:{kind:'porch',w:3.4}})],
  [309.5,-122,()=>small({H:4,c:'#9a5a44',par:.5,rc:'#d9dad8',cor:'none',front:'s',win:'none',door:null,side:({nz,l})=>nz>.7&&l>5?null:{win:null},extra:greenShop})],
  [320,-130,()=>({f:5,H:[4.4,3.25,3.25,3.25,3.25],base:.1,front:'s',ws:['rubble','clap','clap','clap','clap'],w:'clap',cs:['#a3917f','#3a3e47','#3a3e47','#3a3e47','#3a3e47'],c:'#3a3e47',t:'#26282c',wt:'#26282c',win:['two','hopper'],pane:{hopper:{w:1.5,h:2.2,sill:.55},two:{w:1.5,h:1.7,sill:1.2}},bay:4.2,belt:[1],beltColor:'#3a3e47',cor:'none',roof:'flat',par:.7,cope:'#3a3e47',rc:'#b9bab8',baseBand:0,door:null,extra:watermanFlats})]
];
const houseLines=[...downtownLooks,...thomasStreet,...georgeStreet,...photographed,...(register+';'+undescribed).trim().split(/;\s*/).map(s=>{const [x,z,code]=s.split(' ');return [+x,+z,code]})];
function unnamedLook(p,wall,kind){
  const line=houseLines.find(([x,z])=>x>wall.l&&x<wall.r&&z>wall.n&&z<wall.s&&insidePolygon(p,x,z));
  if(!line)return kind==='h'?quarterHouse(p,wall):null; // See quarter.js.
  if(typeof line[2]!=='string')return line[2]();
  const code=line[2][1]?line[2]:anyHouse(line[2]);return quarterPaint(houseLook(code,p),code,wall);
}
