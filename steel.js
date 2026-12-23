// Campaign navigation and the steel command console.
let workshop=false,family=0,trackIndex=0,rankIndex=0;
// Relief chart. All artwork, roads and targets share a 1280 x 500 frame.
const pins=[[101,215],[210,126],[327,95],[376,201],[249,236],[150,348],[310,361],
 [452,312],[561,192],[562,77],[682,108],[711,226],
 [832,163],[952,117],[1072,119],[1179,211],[1062,282],[914,307],[763,362],[583,366]];
const waypoints=[[144,131],[265,70],[350,140],[319,246],[165,258],[218,390],[391,332],
 [474,222],[602,127],[636,53],[656,186],[786,186],[913,164],[1016,72],
 [1164,129],[1126,280],[1004,322],[839,334],[684,331]];

function drawAtlas(){
 const sea=$('atlasBlue');
 if(sea.firstElementChild)return;
 const land=`M38 238 Q17 193 56 173 C101 147 110 177 139 151 S133 103 175 82 Q191 71 226 73
 Q245 75 252 52 T296 36 Q322 47 336 36 T399 52 Q430 79 414 108 C406 127 454 134 433 154
 Q422 163 435 186 T416 230 Q413 262 375 262 Q333 261 326 298 C322 312 351 302 355 330
 Q371 374 323 405 Q285 426 265 417 Q248 408 235 419 T172 405 Q165 397 141 399
 C96 400 96 335 117 321 Q148 300 114 282 Q109 277 88 278 Q51 282 38 238Z
 M399 301 C410 250 456 270 468 227 Q472 213 492 212 Q520 209 502 180
 C487 156 474 151 488 131 Q501 119 483 99 Q465 77 490 50 Q504 37 518 40
 Q539 44 544 24 Q550 5 597 17 C633 27 633 40 664 30 Q711 17 718 65
 C723 97 771 81 758 128 Q755 142 742 148 Q726 157 752 173 C778 190 799 242 752 254
 Q707 264 704 293 C701 325 752 320 777 302 Q803 282 823 317 T812 387
 Q796 417 743 398 C710 385 702 438 668 419 Q657 408 625 423 Q557 447 535 403
 C515 365 479 394 453 364 Q444 352 424 357 Q384 362 399 301Z
 M792 157 Q794 113 830 107 C846 102 831 69 884 55 Q893 53 907 62 Q924 71 933 50
 Q944 18 987 46 C1015 81 1022 61 1048 53 Q1058 49 1073 65 C1090 80 1110 42 1134 83
 Q1145 142 1184 123 C1228 104 1248 157 1233 179 Q1227 188 1240 196 Q1267 218 1229 252
 Q1207 271 1182 253 Q1152 233 1138 289 Q1117 371 1018 335 C983 320 966 392 917 379
 Q851 361 869 293 C880 271 904 249 858 236 Q840 229 835 212 C826 193 786 204 792 157Z
 M26 332Q34 298 59 311T78 335Q56 368 26 332Z M385 411Q375 385 401 391T422 419Q398 434 385 411Z
 M451 62l-13-14 12-20 18 4-1 21Z M605 475l22-27 32 10-1 19-40 9Z
 M762 30l20-17 26 9 3 24-31 5Z M783 75l12-12 21 9-10 15-18 2Z
 M1167 69l22-18 29 14-9 24-31-3Z M1194 322l-2-24 19-10 15 16-4 21Z
 M1124 390Q1142 348 1171 365T1152 404Q1136 410 1124 390Z`;
 const use=(id,x,y,s=1,rot=0)=>`<use href="#cart-${id}" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"/>`;
 const place=(id,spots)=>spots.map(p=>use(id,...p)).join('');
 const grad=(id,colors)=>`<linearGradient id="cart-${id}" x2="0" y2="1">${colors.map((ink,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${ink}"/>`).join('')}</linearGradient>`;
 const p=(d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
 const ink=(d,color,width)=>p(d,'none',color,width);
 const glow=(id,ink)=>`<radialGradient id="cart-${id}"><stop stop-color="${ink}"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient>`;
 const halo=(id,x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#cart-${id})"/>`;
 const river=d=>ink(d,'#43674b',18)+ink(d,'#c3bf7b',14)+ink(d,'#307b8a',11)+ink(d,'#69c6c2',7)+ink(d,'#b2e6d6',1.3);
 const rock=(name,colors,snow)=>`<g id="cart-${name}">
   <path fill="#112929" opacity=".32" d="M-43 0l26 11 47 2 31-12-44-24Z"/>
   ${p('M-45 0 -32-18 -23-24 -8-54 0-62 14-43 21-39 43-2 18 6 -8 3 -29 7Z',colors[0],colors[3],2)}
   ${p('M0-61 12-43 20-38 42-2 19 5 1-5 -10 2 -5-24Z',colors[1])}
   ${p('M-43-1 -24-23 -9-53 -2-59 -10-30 -21-14 -27-14Z M-27 6 -15-17 -6-30 -13-7Z',colors[2])}
   ${p('M-3-22 5-40 14-29 19-15 18-24 25-12 20 1 11-4Z M27-15 36-4 26-5Z',colors[3])}
   ${snow?p('M-21-27 -8-54 0-61 13-42 20-38 24-29 10-35 7-28 0-41 -6-26 -10-34Z','#f8f6da')+p('M0-61 13-42 20-38 24-29 10-35 7-28 0-41Z','#aed3db'):''}
 </g>`;
 const pine=(name,face,light,dark)=>`<g id="cart-${name}">
  <ellipse cx="4" cy="0" rx="10" ry="4.6" fill="#112c30" opacity=".34"/>
  ${p('M-2-9H2V1H-2Z','#573e28')}
  ${p('M-11-5 -6-13 -9-12 -4-21 -6-20 0-32 7-20 4-21 10-12 6-13 12-5 1-1Z',dark,'#273e37',1.2)}
  ${p('M0-31 5-21 2-22 8-14 3-15 9-7 1-5 -9-7 -3-15 -7-14 -2-22 -5-21Z',face)}
  ${p('M0-31 -1-23 -5-21Z M0-26 -1-17 -7-14Z M0-18 -1-10 -9-7Z',light)}
 </g>`;
 let seed=732;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 // Irregular groves with a clear lane around each mission.
 const woods=(id,x,y,cols,rows,size=.8)=>{
  let result='';
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const u=x+(i+.55*(j%2)+random()*.3)*17*size,v=y+(j+random()*.37)*14*size;
   if(random()>.14&&!pins.some(([a,b])=>Math.hypot(a-u,b-v+8)<39))
    result+=use(id,u.toFixed(1),v.toFixed(1),(size*(.68+.5*random())).toFixed(2))
  }
  return result
 };
 const bridge=(x,y,angle,n)=>`<g transform="translate(${x} ${y}) rotate(${angle}) translate(${-n*5} 0)">
  <rect width="${n*10}" y="-6" height="27" rx="3" opacity=".5" fill="#12343e"/>
  ${Array.from({length:n},(_,i)=>`<rect x="${10*i}" y="-13" width="10" height="26" fill="${i%2?'#b7834f':'#ce995e'}" stroke="#593d29" stroke-width="1.5"/>`).join('')}
  ${[-12,12].map(v=>`<path d="M0 ${v}h${n*10}" stroke="#4e3426" stroke-width="6"/><path d="M0 ${v-1}h${n*10}" stroke="#ecbb73" stroke-width="2"/>`+[0,n*5,n*10].map(u=>`<circle cx="${u}" cy="${v}" r="4" fill="#f6ce87" stroke="#533828" stroke-width="2.4"/>`).join('')).join('')}
 </g>`;
 const crops=(x,y,w,h,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle})" opacity=".6">
   <rect width="${w}" height="${h}" rx="2" fill="#aa823e" stroke="#677339" stroke-width="3"/>
   ${Array.from({length:Math.floor(w/6)},(_,i)=>ink('M'+(i*6+3)+' 2v'+(h-4),'#f5ce6a',3)).join('')}
  </g>`;
 const art=`<svg viewBox="0 0 1280 500" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
 <defs>
  <path id="cart-land" d="${land}"/>
  <clipPath id="cart-coast"><use href="#cart-land"/></clipPath>
  ${grad('ocean',['#14384c','#226179','#256579','#153c52'])}
  ${grad('field',['#749a5e','#94ad5c','#73964a','#487650'])}
  ${glow('sand','#f1c571')+glow('mesa','#d98847')+glow('shade','#295549')+glow('ice','#cbefeb')+glow('volcano','#793e35')+glow('twilight','#365184')}
  ${rock('peak',['#83908a','#56636a','#c1b79b','#394c52'],true)}
  ${rock('ridge',['#a68763','#83624e','#e2ba78','#604737'],false)}
  ${pine('pine','#2b7052','#8fb84f','#1c4c40')+pine('snow','#4b8686','#d2eee2','#295561')+pine('fall','#af5834','#f4b744','#6a422d')}
  <g id="cart-oak">
   <ellipse rx="14" ry="7" cx="5" fill="#224734" opacity=".42"/>
   <path d="M-8-4Q-18-6-13-16Q-13-24-6-24Q2-33 10-24Q16-23 14-13Q19-5 7-3Q2 2-8-4" fill="#3b683d" stroke="#284934" stroke-width="1.7"/>
   <path d="M-11-12Q-14-21-6-22Q2-30 8-23Q14-21 10-14Q6-10 3-11Q0-5-5-10Z" fill="#75a53c"/>
   <path d="M-10-16Q-13-22-5-22Q-1-27 5-23L-2-17Z" fill="#c4cf5b"/>
  </g>
  <g id="cart-mesa">
   <path d="M-37 2L-8 13 49 4 32-10Z" fill="#613f2c" opacity=".4"/>
   ${p('M-36 0 -26-19 -23-35 -10-41 17-39 26-33 28-20 36-10 39 1 22 7 -18 6Z','#a35232','#6e412d',2)}
   ${p('M-34 0 -26-20 -22-34 -15-28 -20-8 -9-19 -6-31 1-28 -8 2Z','#df8d48')}
   ${p('M5 5 12-31 24-34 28-20 35-10 38 0 16 6 27-7 16-16Z','#843f2d')}
   ${p('M-24-34 -12-41 17-39 25-33 14-28 -13-29Z','#df9553','#f6bc67',2)}
   ${ink('M-23-19 -10-15 12-16 27-20','#f6ad5b',2)}
  </g>
  <g id="cart-house">
   <ellipse cx="3" cy="1" rx="15" ry="5" fill="#253c2f" opacity=".42"/>
   ${p('M-10-13H10V0H-10Z','#f3d896','#513626',2)}
   ${p('M1-12H10V0H1Z M-7-6H-3V0H-7Z','#7a5139')}
   ${p('M-14-11 -5-23H6L14-11Z','#a54328','#552b21',2)}
   ${p('M-12-12 -5-22 4-22 -2-12Z','#f47a40')}
  </g>
  <g id="cart-tower">
   ${p('M-13-2 -11-36 10-36 14-2 0 3Z','#d6b97d','#3d3632',3)}
   ${p('M0-35H10L13-3 0 1Z','#806c55')}
   ${p('M-14-36 0-63 15-36 1-31Z','#a62f22','#422d27',3)}
   ${p('M-11-37 0-60 -2-35Z','#fc7942')}
   ${p('M-7-24h4v10h-4Z M3-23h4v9H3Z','#252f33')}
   ${ink('M-12-9 0-6 13-9','#504537',2)}
  </g>
  <g id="cart-keep">
   <ellipse cx="5" cy="3" rx="46" ry="13" fill="#142c2e" opacity=".45"/>
   ${use('tower',0,-17,1.25)}
   ${p('M-28-2V-29H-18V-23H-10V-29H-2V-23H6V-29H14V-23H23V-29H29V2Z','#d5ae71','#4a3a2a',3)}
   ${ink('M-21-17H24','#9a734d',3)}
   ${p('M-8 2V-8Q0-21 8-8V2Z','#322c28','#ffe3a5',2)}
   ${use('tower',-28,3,.88)+use('tower',28,3,.88)}
  </g>
  <g id="cart-sail">
   <path d="M-33 3Q-4 18 26 4 M-28 11Q0 22 16 14" stroke="#9be2df" fill="none" stroke-width="2.5"/>
   ${p('M-26-7 28-11 13 5 -12 5Z','#6a422d','#163542',3)}
   ${ink('M-22-4 21-7 M-2-7 -2-53','#daa566',3)}
   ${p('M-6-48 -7-12 -24-15Q-10-27-6-48 M2-51Q24-38 22-15L2-12Q12-25 2-51','#ffeabb','#514536',2)}
   ${p('M3-47Q15-28 4-15L14-17Q18-33 3-47','#cf5531')}
  </g>
  <g id="cart-rose" fill="none" stroke="#95cec6" stroke-width="2">
   <circle r="39"/><circle r="32" stroke-dasharray="1 6"/>
   ${[0,90,180,270].map(a=>`<g transform="rotate(${a})"><path d="M0-49 8-8 0 0 -8-8Z" fill="#b7e2ce"/><path d="M0-45V0L-7-8Z" fill="#438a93" stroke="none"/><path d="M9-9 26-26 16-7Z"/></g>`).join('')}
   <circle r="6" fill="#255967"/>
  </g>
  <pattern id="cart-grass" width="103" height="72" patternUnits="userSpaceOnUse">
   <path fill="#2f6030" d="m11 14 5 4 1-7 2 7 6-4-4 7h-6ZM59 49l4 2 1-6 2 6 4-3-3 6h-5Z"/>
   <path d="M44 13h6m-12 3h3M83 23h3m4 4h6M15 52h4m3 4h7" stroke="#fff89e" stroke-width="2"/>
  </pattern>
  <g id="cart-wave"><path d="M0 0q4 4 8 0 4 4 8 0 m-10 6h6" stroke="#a3eee1" stroke-width="1.7" fill="none"/></g>
  <pattern id="cart-glints" width="187" height="87" patternUnits="userSpaceOnUse">
   <path d="M16 15h22m4 0h4m-24 6h8m61 30h22m-12-6h4m58 22h8" fill="none" stroke="#8bd2d0" stroke-width="2"/>
  </pattern>
 </defs>
 <rect width="1280" height="500" fill="url(#cart-ocean)"/>
 <g opacity=".35">${use('rose',81,88,1.07,-12)}</g>
 ${[ [64,'#226879'],[41,'#2c8791'],[25,'#50aeab'],[16,'#b6ddc1'] ].map(([w,color])=>`<use href="#cart-land" stroke="${color}" stroke-width="${w}"/>`).join('')}
 <rect width="1280" height="500" fill="url(#cart-glints)" opacity=".32"/>
 <g opacity=".6">${Array.from({length:85},()=>use('wave',Math.floor(random()*1280),Math.floor(random()*500),(.5+random()*.65).toFixed(2))).join('')}</g>
 <use href="#cart-land" y="10" fill="#563d35" stroke="#1a4650" stroke-width="9"/>
 <use href="#cart-land" y="6" fill="#99724b" stroke="#90653d" stroke-width="10"/>
 <use href="#cart-land" fill="url(#cart-field)" stroke="#f1cf88" stroke-width="10"/>
 <g clip-path="url(#cart-coast)">
 ${halo('mesa',246,87,184,151)+halo('sand',305,354,193,152)+halo('shade',454,320,164,85)+halo('twilight',336,63,107,100)+halo('sand',683,88,92,92)+halo('twilight',970,70,127,120)+halo('ice',900,340,162,135)+halo('volcano',1097,313,126,125)}
 ${ink(land,'#6a8348',4)}
 <g opacity=".09" fill="#344f32">
  ${Array.from({length:124},()=>`<ellipse cx="${Math.floor(random()*1280)}" cy="${Math.floor(random()*470)}" rx="${4+Math.floor(random()*45)}" ry="${6+Math.floor(random()*16)}"/>`).join('')}
 </g>
 <rect width="1280" height="500" fill="url(#cart-grass)" opacity=".23"/>
 ${crops(242,286,35,20,-9)+crops(264,308,22,14,-8)+crops(494,279,24,37,18)+crops(526,329,32,18,-19)+crops(657,308,31,16,12)+crops(988,238,23,22,-8)+crops(1121,113,23,33,-26)}
 ${river('M152 197Q183 201 175 222T192 261Q214 275 208 302T237 338Q275 353 250 374L206 415')}
 ${river('M649 177Q609 177 639 207T645 246Q606 268 641 295T687 340Q686 373 710 386L758 421')}
 ${river('M1033 158Q1010 164 1034 195T1004 232Q962 235 975 269T953 315L974 367')}
 ${p('M684 294Q673 272 695 263T720 238Q729 265 769 239L764 290Z','#449da8','#e7cd84',4)}
 ${p('M224 349Q221 330 238 332T255 315Q271 314 271 332T251 353Z','#63bdb5','#9ccd90',3)}
 </g>
 ${place('sail',[[55,400,.83,-7],[456,192,.56,7],[827,457,.94,-6],[1216,394,.75,8],[816,271,.69,-12]])}
 ${place('mesa',[[186,104,.57],[249,100,.77],[228,93,.88],[282,73,.55],[317,168,.63],[329,166,.44],[310,306,.52],[678,77,.61],[641,71,.44],[709,98,.39]])}
 ${place('peak',[[287,227,.65],[314,223,.49],[289,194,.84],[307,221,.56],[282,201,.73],[402,127,.65],[372,107,.8],[391,130,.58],
  [515,161,.48],[532,161,.86],[505,170,.47],[593,203,.63],[642,175,.6],[616,184,.88],
  [865,118,.67],[897,112,.92],[915,110,.5],[1028,203,1.04],[1062,194,.79],[1035,215,.47],
  [915,264,.69],[945,274,.96],[974,270,.49],[921,280,.52],[789,348,.58],[806,361,.39]])}
 ${place('ridge',[[408,212,.58],[407,168,.72],[395,157,.54],[332,382,.34],[117,247,.5],[676,283,.5],[756,142,.52],[718,147,.8],
  [1136,202,.7],[951,205,.64],[1198,168,.54],[1104,315,.41],[1096,248,.98],[1063,255,.55],[1125,239,.56],[765,337,.47]])}
 ${ink('M1096 188l-6 20 10 5-4 19 11 6-2 9 M1090 208l-10 6-4 12','#fa8c42',3)}
 ${[woods('pine',56,207,4,3,.83),woods('pine',86,263,4,1,.72),woods('oak',136,225,3,4,.7),
  woods('pine',187,175,6,4,.8),woods('pine',250,157,3,2,.85),woods('pine',370,83,4,2,.59),
  woods('oak',350,258,4,1,.53),woods('pine',226,299,4,2,.68),woods('pine',156,324,3,1,.66),
  woods('oak',130,365,4,2,.58),woods('pine',393,409,2,1,.57),woods('pine',428,278,3,2,.76),
  woods('oak',479,338,4,3,.72),woods('pine',523,281,3,5,.67),woods('pine',546,386,4,2,.76),
  woods('pine',512,111,4,2,.67),woods('pine',598,96,4,2,.65),woods('oak',663,210,3,3,.66),
  woods('pine',700,350,3,2,.73),woods('pine',640,408,3,1,.59),woods('oak',669,390,4,2,.53),
  woods('pine',836,143,3,2,.66),woods('pine',906,183,3,3,.69),woods('fall',972,152,3,2,.63),
  woods('oak',1042,95,6,2,.68),woods('fall',1097,148,3,4,.87),woods('oak',1155,178,3,3,.67),
  woods('fall',1181,235,5,2,.65),woods('fall',950,241,3,1,.65),woods('snow',894,330,4,2,.74),
  woods('snow',957,303,2,2,.75),woods('pine',1166,380,2,1,.57)].join('')}
 ${place('house',[[232,328,.71],[256,335,.65],[151,266,.55],[302,275,.68],[277,268,.55],[483,313,.62],[495,321,.57],[700,183,.74],[684,175,.58],[709,199,.55],[879,214,.7],[893,207,.63],[998,154,.62],[1097,178,.63],[1192,252,.65],[646,389,.69],[628,394,.58]])}
 ${place('keep',[[590,298,.88],[130,274,.37],[984,206,.54]])}
 ${place('tower',[[201,403,.51],[385,258,.47],[796,391,.46],[1211,182,.51]])}
 ${bridge(194,262,-35,4)+bridge(249,376,4,4)+bridge(686,347,-4,4)+bridge(964,310,-6,4)}
 ${bridge(383,334,-19,8)+bridge(778,191,-28,7)+bridge(841,333,-20,8)}
 </svg>`;
 sea.innerHTML=art
}

// Keep waypoints aligned with the bridges, including the three straits.
function drawCampaignRoute(){
 drawAtlas();
 const limit=lastUnlocked();
 $('marchRoute').innerHTML=pins.slice(1).map(([x,y],i)=>{
  const [a,b]=pins[i],[u,v]=waypoints[i];
  const d='M'+a+' '+b+' Q'+u+' '+v+' '+x+' '+y;
  const stage=i>=limit?'future':best(i+1)?'passed':'current';
  return '<g class="'+stage+'"><path class="bed" d="'+d+'"/><path class="trail" d="'+d+'"/></g>'
 }).join('')
}
// Each point folds toward the centre. Empty slots only show the recessed stamp.
function missionStar(won){
 const rim='M32 4 40.6 21.9 60 24.6 46 38.4 49.3 58 32 48.7 14.7 58 18 38.4 4 24.6 23.4 21.9Z';
 return `<span class="${won?'won':''}"><svg viewBox="0 0 64 66" aria-hidden="true" stroke-linejoin="round">
  <path d="${rim}" transform="translate(0 2.5)" fill="#141719" stroke="#77726b" stroke-width="4"/>
  <path d="${rim}" stroke="#111317" stroke-width="5" fill="#191d21"/>
  ${won?`<path d="${rim}" fill="#f9b232" stroke="#ad591b" stroke-width="2" transform="translate(0 1.6)"/>
    <path d="M32 4V33L23.4 21.9Z M4 24.6 32 33 18 38.4Z" fill="#fff7bd"/>
    <path d="M4 24.6 23.4 21.9 32 33Z M32 4 40.6 21.9 32 33Z" fill="#ffda59"/>
    <path d="M60 24.6 32 33 40.6 21.9Z M14.7 58 18 38.4 32 33Z" fill="#ffe783"/>
    <path d="M60 24.6 46 38.4 32 33Z M32 33 49.3 58 32 48.7Z" fill="#e97e18"/>
    <path d="${rim}" fill="none" stroke="#ffdf74" stroke-width="1.4"/>`
    :`<path d="${rim}" fill="#25272b" stroke="#101114" stroke-width="1.5"/>
    <path d="M14.7 58 32 33 49.3 58 32 48.7Z M4 24.6 32 33 60 24.6 46 38.4 32 33 18 38.4Z" fill="#34363a"/>`}
 </svg></span>`
}
function briefing(){
 const m=$('mission'),stars=best(picked),locked=needsTraining(picked);
 $('missionTitle').textContent='Görev '+String(picked+1).padStart(2,'0');
 $('episode').textContent=chronicle[picked].caption;
 $('medals').setAttribute('aria-label','Kazanılan yıldız '+stars+' / 3');
 $('medals').innerHTML=[1,2,3].map(n=>missionStar(stars>=n)).join('');
 m.classList.toggle('panorama',$('preview').width>2*$('preview').height);
 m.classList.toggle('training',locked);
 $('objective').hidden=!locked;
 $('objective').innerHTML=locked?trainingLabel(picked)+' '+icon('akce'):'';
 $('bounty').innerHTML='<span>En yüksek ödül</span>'+chip('akce','+'+rewardFor(picked,3)+' Akçe');
 if(!m.open){effect('mission');m.showModal()}
}
function renderCommand(){
 if(home)hideFirstWeapon();
 const root=$('home');
 root.dataset.page=page;
 root.dataset.arms=page===1&&!workshop?'on':'off';
 $('wallet').hidden=false;
 $('bench').hidden=page!==1;
 clearCoach();
 if(page===0){
  drawCampaignRoute();
  $('missionGo').textContent=(picked+1)+' · '+maps[picked][0];
  [...$('grid').children].forEach((b,i)=>{
   b.style.left=pins[i][0]/12.8+'%';b.style.top=pins[i][1]/5+'%';
   b.dataset.stars=best(i)||0
  });
  $('honors').innerHTML=$('progress').innerHTML
 }
 if(page===1){
  coachBench();
  $('arms').classList.toggle('red',!workshop);
  $('general').classList.toggle('red',workshop);
  if(!workshop)renderBranches()
 }
}
function coachBench(){
 const hint=$('benchGuide');
 const done=workshop?starsUsed()>0:weaponInvestment()>0||needsTraining(lastUnlocked());
 hint.hidden=lessons.has('skip')||done;
 if(hint.hidden)return;
 if(workshop)hint.textContent=starsTotal()?'Yıldız harcamak için karta dokun.':'Yıldız için bir görev tamamla.';
 else hint.textContent=akce>=prices[0]?'Parçayı seç, Akçe ile tak.':'Akçe için bir görev tamamla.'
}
const padlock='<svg class="padlock" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 11V8a6 6 0 1 1 12 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="10" width="18" height="13" rx="3" fill="currentColor"/><path d="M12 14v5" stroke="#252425" stroke-width="3"/></svg>';
function renderBranches(){
 syncWallet(starsTotal()-starsUsed());
 const target=lastUnlocked(),lockedMission=needsTraining(target);
 const status=$('weaponProgress');
 status.hidden=!lockedMission;
 if(lockedMission)status.innerHTML='Görev '+(target+1)+' · '+trainingLabel(target)+' '+icon('akce');
 const k=family,keys=researchKeys,rack=racks[k],rank=rankIndex+1;
 const board=$('branches'),sealed=!weaponOpen(k);
 [...$('weaponList').children].forEach((b,i)=>{
  b.setAttribute('aria-pressed',i===k);
  b.onclick=()=>{family=i;trackIndex=rankIndex=0;effect('page');renderBranches()}
 });
 board.replaceChildren();
 const next=[null,...[1,2,3].map(r=>nextRankPart(k,r))];
 const lines=['<svg viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true">'];
 for(let r=1;r<=3;r++){
  const y=r*100-50,x=r===2?60:74;
  for(const [i,key] of keys.entries()){
   const lit=!sealed&&r<=rack.rank&&(key===next[r]||partOwned(k,key,r));
   lines.push('<path class="'+(lit?'lit':'')+'" d="M'+(x+i*120)+' '+y+'h120"/>')
  }
  if(r<3)lines.push('<path class="'+(r<rack.rank?'lit':'')+'" d="M'+x+' '+y+'L'+(134-x)+' '+(y+100)+'"/>')
 }
 board.innerHTML=lines.join('')+'</svg>';
 for(let r=1;r<=3;r++)for(let i=-1;i<keys.length;i++){
  const gate=i===-1,key=keys[i],owns=!sealed&&(gate?r<=rack.rank:partOwned(k,key,r));
  const locked=sealed||(!owns&&(gate?r>rack.rank+1:key!==next[r])),price=(gate?rankCosts:prices)[r-1];
  const selected=r===rank&&trackIndex===i;
  const b=document.createElement('button');
  b.className='plate '+(gate?'rankGate':'node')+(owns?' done':locked?' shut':'')+(selected?' chosen':'');
  b.dataset.rank=r;b.dataset.step=gate?'rank':key;
  b.style.left=((r===2?60:74)+(i+1)*120)/5+'%';
  b.style.top=(r-.5)*100/3+'%';
  const label=gate?'Rütbe '+rankName[r]:partNames[k][i]+' '+rankName[r]+' · '+partBonuses(k,key).map(id=>statLabels[id]).join(' + ');
  const cost=owns?'✓':locked?padlock:price+icon('akce');
  b.innerHTML=(gate?emblem(k,false,r):partImage(k,i,r))+'<b>'+cost+'</b>';
  b.title=label;b.setAttribute('aria-pressed',selected);
  b.setAttribute('aria-label',label+(owns?' · Açık':locked?' · Kilitli':' · '+price+' Akçe'));
  b.onclick=()=>{trackIndex=i;rankIndex=r-1;effect('pin');renderBranches()};
  board.append(b)
 }
 const gate=trackIndex<0,key=keys[trackIndex];
 const owned=gate?rank<=rack.rank:partOwned(k,key,rank);
 const needsRank=gate?rank>rack.rank+1:rank>rack.rank;
 const required=!gate&&!owned&&!needsRank&&key!==next[rank]?next[rank]:null;
 const blocked=needsRank||!!required;
 const prerequisite=required?statLabels[required]:'Rütbe '+rankName[rack.rank+1];
 const price=(gate?rankCosts:prices)[rank-1];
 const base=partsFor(k,rank),tower={type:k,level:rank};
 const before=stats(tower,base,true);
 let label,value;
 if(gate){
  label='Rütbe '+rankName[rank];
  value=chip('power',before.power)+' '+chip('radius',before.radius)
 }else{
  label=partNames[k][trackIndex];
  const traits=partBonuses(k,key),after=stats(tower,base.concat(traits),true);
  value=traits.map(id=>{
   const title=traits.length>1?icon(id):'<span>'+statLabels[id]+'</span>';
   return title+statValue(before,id)+(owned?'':' <em>→ '+statValue(after,id)+'</em>')
  }).join('<br>')
 }
 const message=sealed?padlock+' '+weaponFront[k]+'. bölüm':owned?'✓ '+(gate?'Açık':'Takılı'):blocked?padlock+' '+prerequisite:price+icon('akce');
 const previewModules=towerKit(k,rank).modules.slice();
 if(!gate)previewModules[trackIndex]|=1<<(rank-1);
 $('readout').innerHTML='<h3>'+types[k][0]+' '+rankName[rank]+'</h3>'+emblem(k,false,rank,previewModules)+'<strong>'+label+'</strong><div class="partValue">'+value+'</div><button class="flat blue" id="research">'+message+'</button>';
 const buyButton=$('research');
 buyButton.disabled=sealed||owned||(!blocked&&akce<price);
 buyButton.setAttribute('aria-label',sealed?types[k][0]+' '+weaponFront[k]+'. bölümde açılır':owned?label+' açık':blocked?prerequisite+' seç':label+' · '+price+' Akçe');
 buyButton.onclick=()=>{
  if(blocked){
   trackIndex=required?keys.indexOf(required):-1;
   rankIndex=required?rank-1:rack.rank;
   renderBranches();effect('pin');return
  }
  if(!buyWeaponStep(k,rank,gate?null:key)){buyButton.textContent='Kaydedilemedi';effect('deny');return}
  syncStageOptions();syncWeaponCard(k);updateBrief();renderBranches();coachBench();effect('perk');
  if(lockedMission&&!needsTraining(target))receipt((target+1)+'. görev açıldı')
  const unlocked=board.querySelector('.node[data-rank="'+rank+'"]:not(.shut):not(.done)');
  if(unlocked)glint(unlocked,towerLights[k]);
  glint($('wallet'));glint($('readout').querySelector('.gem'),towerLights[k])
 };
}
// Announce actual encounters, not enemies seen in the briefing or field guide.
const seenUnitKey='kh-encounters-v1',seenUnits=new Set();
try{
 const ids=JSON.parse(campaignStore.getItem(seenUnitKey));
 if(Array.isArray(ids))for(const id of ids)if(Number.isInteger(id)&&unitsDB[id])seenUnits.add(id)
}catch{}
function introduceUnit(k){
 const dialog=$('encounter');
 if(!dialog||seenUnits.has(k)||demo)return false;
 const [name,,,damage,bounty,,,,description]=unitsDB[k];
 const [group,,members,tint]=unitClasses.find(row=>row[2].includes(k));
 const [counter]=classCounters(k);
 dialog.style.setProperty('--team',tint);
 $('enemyPortrait').innerHTML=emblem(k,true);
 $('enemyName').textContent=name;
 $('enemyClass').textContent=group+' '+rankName[members.indexOf(k)+1];
 $('enemyNote').textContent=description;
 $('enemyFacts').innerHTML=chip('heart','−'+damage)+chip('coin','+'+bounty)+
  (counter>=0&&weaponOpen(counter)?'<span class="counter" aria-label="Etkili silah '+types[counter][0]+'">'+icon('up')+emblem(counter)+types[counter][0]+'</span>':'');
 dialog.onclose=()=>{
  seenUnits.add(k);
  try{campaignStore.setItem(seenUnitKey,JSON.stringify([...seenUnits]))}catch{}
  last=null;invalidate()
 };
 dialog.showModal();
 return true
}
function setupShutters(){
 const doors=$('shutters'),settings=$('titleSettings');
 doors.hidden=true;
 if(!doors.animate||!doors.showPopover)return action=>action();
 doors.setAttribute('popover','manual');
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const travel=['translateY(-110%)','translateY(110%)'];
 let busy=false;
 async function slide(opening){
  const animations=Array.from(doors.children,(panel,i)=>{
   const frames=[{transform:travel[i]},{transform:'translateY(0)'}];
   return panel.animate(opening?frames.reverse():frames,{
    duration:opening?210:175,easing:opening?'cubic-bezier(.55,0,.7,.4)':'cubic-bezier(.3,.6,.45,1)'
   })
  });
  await Promise.all(animations.map(a=>a.finished.catch(()=>{})))
 }
 async function changePage(navigate){
  if(busy)return;
  if(reducedMotion.matches||document.hidden)return navigate();
  busy=true;
  doors.hidden=false;
  try{
   try{
    doors.showPopover();
    await slide(false)
   }catch{ return navigate() }
   navigate();
   // Settings or a briefing can become the newest item in the browser's top layer.
   if(document.querySelector('dialog:modal')){
    doors.hidePopover();doors.showPopover()
   }
   await new Promise(resolve=>setTimeout(resolve,85));
   await slide(true)
  }finally{
   if(doors.matches(':popover-open'))doors.hidePopover();
   doors.hidden=true;busy=false
  }
 }
 const routes='#begin,#titleGear,#campaignBack,#campaignContinue,#confirmFresh,#titleBack,#tab0,#tab1,#tab2,#launch,#homeBtn,#next,#settingsReturn,#titleSettings form button';
 // Replay just the original control once closed. Internal navigation stays synchronous.
 document.addEventListener('click',e=>{
  if(!e.isTrusted)return;
  const button=e.target.closest(routes);
  if(!busy&&(!button||button.id==='next'&&paused||button.id==='tab'+page))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!busy)changePage(()=>button.click())
 },true);
 document.addEventListener('keydown',e=>{
  if(busy){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 $('titleBack').onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();changePage(()=>$('titleBack').click())}
 };
 settings.addEventListener('cancel',e=>{e.preventDefault();changePage(()=>settings.close())});
 return changePage
}
function weaponReveal(k){
 const lock='<svg class="gunLock" viewBox="0 0 40 44" aria-hidden="true">'+
  '<path d="M10 22V15a10 10 0 0 1 20 0v7" fill="none" stroke="#d3e2ed" stroke-width="5"/>'+
  '<rect x="3" y="19" width="34" height="23" rx="5" stroke="#171b1f" stroke-width="2" fill="#dfb775"/>'+
  '<path d="M18 31a4 4 0 1 1 4 0l1 6h-6z" fill="#3b3131"/></svg>';
 return '<span class="newGun"><span class="unlockedArt">'+emblem(k)+lock+'</span><span>'+types[k][0]+' açıldı</span></span>'
}
function hideFirstWeapon(){
 const el=$('receipt');
 if(el.querySelector('.newGun'))el.getAnimations?.().forEach(a=>a.cancel())
}
function firstWeapon(){
 if(map!==0||demo||wave||best(0))return;
 try{
  if(campaignStore.getItem('kh-first-weapon'))return;
  campaignStore.setItem('kh-first-weapon','1')
 }catch{return}
 receipt(types[0][0]+' açıldı',2350,weaponReveal(0))
}
function returnToCampaign(unlock){
 hideFirstWeapon();
 const run=pads;
 // Do not leave a different fight if the player already used the map button.
 setTimeout(()=>{
  if(home||pads!==run||!over||!hp||document.querySelector('dialog:modal'))return;
  $('next').click()
 },unlock?3150:2200)
}
// Embossed silver Akçe, in the same denominations as the Play catalog.
function akceStacks(index){
 const piles=[[[30,2]],[[21,3],[40,2]],[[15,3],[43,4],[29,2]]][index];
 let art='';
 for(const [x,count] of piles)for(let j=0;j<count;j++){
  const y=31-j*6;
  art+='<g transform="translate('+x+' '+y+')"><path d="M-12 0v5c0 7 24 7 24 0V0" fill="#7596ac" stroke="#172430" stroke-width="2"/>'+
   '<path d="M-7 4v4m4-3v4m9-5v4" stroke="#b9e6ed" stroke-width="2"/><ellipse rx="12" ry="5" fill="#c3dce2" stroke="#1a303d" stroke-width="2"/>'+
   '<ellipse rx="8" ry="3" fill="#7998aa"/><path d="M-5 0 0-2.5 5 0 0 2.5Z" fill="#efffff"/></g>'
 }
 return '<svg viewBox="0 0 60 44" aria-hidden="true">'+art+'</svg>'
}
function setupSteel(){
 const campaign=$('campaignScreen'),mission=$('mission');
 const open=$('begin').onclick,back=$('titleBack').onclick,launch=$('launch').onclick;
 function choose(){campaign.hidden=false;$('home').hidden=true;$('campaignContinue').focus()}
 $('begin').onclick=()=>{open();choose()};
 $('campaignBack').onclick=()=>{campaign.hidden=true;back()};
 $('campaignContinue').onclick=()=>{campaign.hidden=true;$('home').hidden=false;effect('page')};
 const prompt=$('freshPrompt');
 $('firstFront').onclick=()=>{effect('tap');prompt.showModal()};
 $('cancelFresh').onclick=()=>prompt.close();
 dismissOnBackdrop(prompt);
 $('confirmFresh').onclick=()=>{
  prompt.close();
  if(!newCampaign()){effect('deny');receipt('Yeni kayıt açılamadı');return}
  campaign.hidden=true;enter(0)
 };
 $('titleBack').className='plate back';
 for(const button of document.querySelectorAll('.plate.back'))button.innerHTML='<svg aria-hidden="true" viewBox="0 0 60 26"><path d="M1 13L15 1H26L18 9H57V17H18L26 25H15Z" fill="white" stroke="#151515" stroke-width="1.5"/></svg>';
 $('titleBack').onclick=()=>{if(page)$('tab0').click();else{effect('back');choose()}};
 const book='<svg viewBox="0 0 60 46"><path fill="#cab899" d="M2 9Q15 4 30 9Q44 4 58 9V43Q44 38 30 43Q15 38 2 43Z M30 9V43"/><path fill="none" d="M7 15Q15 12 25 15M7 23Q15 20 25 23M7 31Q15 28 25 31M35 15Q45 12 53 15M35 23Q45 20 53 23M35 31Q45 28 53 31"/></svg>';
 const wrench='<svg viewBox="0 0 60 46"><path fill="#aba9a4" d="M5 37L28 18Q28 -1 49 4L39 13L47 20L56 11Q58 29 38 28L15 46Z"/></svg>';
 $('tab1').innerHTML=wrench+'<span>Yükselt</span>';
 $('tab2').innerHTML=book+'<span>Rehber</span>';
 $('titleBack').setAttribute('aria-label','Geri');
 const brief=document.querySelector('.brief');
 mission.append($('preview'),brief);
 brief.firstElementChild.insertAdjacentHTML('beforeend','<strong id="objective"></strong><div id="bounty"></div>');
 $('grid').addEventListener('click',e=>{if(page===1&&workshop)coachBench();if(!page&&e.target.closest('button'))briefing()});
 $('missionGo').onclick=briefing;
 $('launch').onclick=()=>{mission.close();workshop=false;launch()};
 $('arms').onclick=()=>{workshop=false;renderMenu();effect('page')};
 $('general').onclick=()=>{workshop=true;renderMenu();effect('page')};
 const info=$('information');
 function explain(title,text){
  info.querySelector('h3').textContent=title;info.querySelector('p').innerHTML=text;info.showModal()
 }
 const market=$('market');
 const ads=window.KaleAds;
 const play=window.KaleStore,storeStatus=$('storeStatus');
 let offers={},purchasing=false,midnightTimer;
 function scheduleDailyReset(){
  clearTimeout(midnightTimer);
  if(!market.open||!storeWallet.adFree)return;
  const now=new Date(),next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  midnightTimer=setTimeout(refreshDailyOffer,next-now+100)
 }
 function refreshDailyOffer(){
  if(market.open){showOffers();scheduleDailyReset()}
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDailyOffer()});
 $('bronzeBuff').textContent='+%'+storeItems.kh_bronze.bonus+' Hasar';
 $('goldBuff').textContent='+%'+storeItems.kh_gold.bonus+' Hasar';
 $('packs').innerHTML=Object.entries(storeItems).filter(([,p])=>p.amount).map(([id,p],i)=>
  '<div>'+akceStacks(i)+'<strong>'+p.amount+' Akçe</strong><button class="flat blue" data-sku="'+id+'" disabled></button></div>').join('');
 const itemButtons=market.querySelectorAll('[data-sku]');
 const hasFinish=id=>id==='kh_bronze'?bronze!=='locked':id==='kh_gold'&&ownsGold();
 function showOffers(){
  $('videoOffer').hidden=!ads||storeWallet.adFree;
  const {reward,limit,left}=dailyReward();
  $('adFreeDetail').textContent=storeWallet.adFree?'Bugün kalan '+left+'/'+limit:'Günde '+limit+' × '+reward+' Akçe';
  const goldSku=storeWallet.plated&&!ownsGold()?'kh_gold_upgrade':'kh_gold';
  $('getGold').dataset.sku=goldSku;
  $('goldTitle').textContent=storeItems[goldSku].label;
  for(const button of itemButtons){
   const id=button.dataset.sku,item=storeItems[id],owned=hasFinish(id),equipped=activeFinish()===id;
   const permanent=id==='kh_ad_free'&&storeWallet.adFree;
   button.disabled=purchasing||(permanent?!left:!owned&&(!play||!offers[id]));
   button.textContent=permanent?(left?'+'+reward+' Akçe':'Yarın'):owned?(equipped?'Çıkar':'Kuşan'):play?(offers[id]||'—'):'$'+item.usd;
   if(item.flag)button.parentElement.classList.toggle('equipped',equipped||permanent);
   button.setAttribute('aria-label',(item.label||item.amount+' Akçe')+' · '+button.textContent)
  }
 }
 function drawMarket(){
  $('marketBalance').innerHTML=chip('akce',akce+' Akçe');
  showOffers();
  const previous=c;
  for(const [canvas,metal] of [['finishPreview','kh_bronze'],['goldPreview','kh_gold']]){
   c=$(canvas).getContext('2d');
   c.save();
   try{
    c.clearRect(0,0,200,180);c.translate(100,99);c.scale(2.6,2.6);
    towerBase(28,metal);turret(0,2,0,0,.54,null)
   }finally{c.restore();c=previous}
  }
 }
 function updateStore(){
  syncWallet(starsTotal()-starsUsed());
  if(home&&page===0)updateBrief();
  if(market.open)drawMarket();
  if(home&&page===1&&!workshop){armoryHeading();renderBranches();coachBench()}
  invalidate()
 }
 $('treasury').onclick=()=>{
  storeStatus.textContent=play?'Google Play…':'Google Play · Önizleme';
  drawMarket();market.showModal();scheduleDailyReset();effect('page');
  if(play)play.postMessage('refresh')
 };
 for(const button of itemButtons)button.onclick=()=>{
  if(button.disabled)return;
  const id=button.dataset.sku;
  if(id==='kh_ad_free'&&storeWallet.adFree){
   if(!dailyReward().left){showOffers();return}
   if(!collectDailyReward()){effect('deny');storeStatus.textContent='Kaydedilemedi';return}
   updateStore();effect('perk');glint($('marketBalance'));
   storeStatus.textContent='Ödül alındı';return
  }
  if(hasFinish(id)){
   if(!switchFinish(id)){effect('deny');storeStatus.textContent='Kaydedilemedi';return}
   updateStore();effect(activeFinish()?'perk':'switch');return
  }
  if(!play||!offers[id]||purchasing)return;
  purchasing=true;showOffers();storeStatus.textContent='Google Play…';
  play.postMessage('buy:'+id)
 };
 if(play){
  play.onmessage=event=>{
   let msg;
   try{msg=JSON.parse(event.data)}catch{return}
   if(!msg)return;
   if(msg.type==='catalog'){
    offers=msg.prices||{};
    if(storeStatus.textContent==='Google Play…')storeStatus.textContent=Object.keys(offers).length?'Google Play':'Mağaza kullanılamıyor'
   }else if(msg.type==='grant'){
    purchasing=false;
    const prior=akce,old=activeFinish(),wasAdFree=storeWallet.adFree;
    if(!applyPlayOrder(msg.id,msg.receipt,msg.quantity)){
     storeStatus.textContent='Kaydedilemedi';showOffers();return
    }
    if(storeItems[msg.id].amount)play.postMessage('saved:'+msg.receipt);
    if(prior!==akce||old!==activeFinish()||wasAdFree!==storeWallet.adFree){
     updateStore();storeStatus.textContent=akce>prior?'+'+(akce-prior)+' Akçe':storeItems[msg.id].label;
     if(market.open)effect('perk')
    }
   }else if(msg.type==='unowned'){
    const id=msg.id||'kh_bronze';
    if(storeWallet[storeItems[id]?.flag]&&setStoreOwnership(id,false))updateStore()
   }else if(msg.type==='status'){
    purchasing=false;
    if(msg.state==='unavailable')offers={};
    storeStatus.textContent=({pending:'Ödeme bekleniyor',cancelled:'Google Play',unavailable:'Mağaza kullanılamıyor'})[msg.state]||'İşlem tamamlanamadı'
   }
   showOffers();scheduleDailyReset()
  };
  play.postMessage('refresh')
 }
 market.addEventListener('close',()=>{clearTimeout(midnightTimer);effect('back')});
 // Only the bundled game has a native channel. No advertising scripts on the web.
 if(ads){
  const offer=$('videoOffer'),watch=offer.querySelector('button'),status=offer.querySelector('small');
  offer.hidden=storeWallet.adFree;
  offer.querySelector('h4').textContent='Ödüllü reklam';
  offer.querySelector('svg').innerHTML='<rect x="9" y="13" width="82" height="60" rx="9" fill="#344b55" stroke="#151a1d" stroke-width="5"/><path d="M41 26 67 43 41 60Z" fill="#a8dfd3"/><path d="M17 77h66" stroke="#979085" stroke-width="5"/>';
  let waiting=false;
  function offerState(label){
   status.textContent=label;
   watch.disabled=waiting;
   watch.textContent=waiting?'Video yükleniyor':'Video izle';
   if(!waiting&&label!=='+15 Akçe')status.textContent=label+' · +15 Akçe'
  }
  watch.classList.add('blue');
  offerState('+15 Akçe');
  watch.onclick=()=>{
   if(waiting||storeWallet.adFree||purchasing)return;
   waiting=true;offerState('+15 Akçe');ads.postMessage('watch')
  };
  ads.onmessage=event=>{
   if(!waiting)return;
   if(event.data==='earned'){
    waiting=false;
    if(!commitArmory(akce+15)){offerState('Kaydedilemedi');return}
    drawMarket();syncWallet(starsTotal()-starsUsed());effect('perk');
    offerState('Ödül alındı');
   }else if(event.data==='closed'||event.data==='failed'){
    waiting=false;offerState(event.data==='closed'?'Reklamı tamamla':'Video hazır değil')
   }
  };
  market.addEventListener('close',()=>{if(!waiting)offerState('+15 Akçe')})
 }
 dismissOnBackdrop(market);
 $('showCredits').onclick=()=>explain('Kale Hattı','<a href="License.txt">Kenney · CC0</a><br><a href="ChakraPetch-OFL.txt">Chakra Petch · OFL</a>');
 $('showPrivacy').onclick=()=>{
  if(!ads)return explain('Gizlilik','İlerleme ve ses ayarların bu tarayıcıda saklanır.');
  explain('Gizlilik','İlerlemen cihazında saklanır. Ödüllü videolar Google AdMob tarafından sunulur.<br><button class="flat" id="privacyAds">Reklam tercihleri</button>');
  $('privacyAds').hidden=!window.adPrivacyRequired;
  $('privacyAds').onclick=()=>ads.postMessage('privacy')
 };
 $('titleSettings').addEventListener('close',()=>effect('back'));
 $('settingsReturn').onclick=()=>$('titleSettings').close();
 const changePage=setupShutters();
 $('titleSettings').addEventListener('click',e=>{if(e.target===$('titleSettings'))changePage(()=>$('titleSettings').close())});
 for(const dialog of [mission,info])dismissOnBackdrop(dialog);
 try{const v=Number(localStorage.getItem('kh-score-level'));if(v>0&&v<=100)scoreVolume=v}catch{}
 $('battleMusic').oninput=$('scoreVolume').oninput=e=>{
  const v=+e.target.value;
  if(v)scoreVolume=v;
  if(!!v!==musicEnabled)$('music').click();
  if(musicGain)musicGain.gain.setTargetAtTime((underIce?.21:1)*scoreVolume/100,audio.currentTime,.02);
  try{localStorage.setItem('kh-score-level',scoreVolume)}catch{}
  paintMixer()
 };
 paintMixer();
 $('skipLesson').onclick=()=>{
  completeLesson('skip');clearCoach();guideTarget=null;
  $('spell').classList.remove('lesson');effect('back');invalidate()
 };
 window.addEventListener('resize',positionWheel);
 new ResizeObserver(positionWheel).observe(field);
 renderCommand()
}
function paintMixer(){
 for(const input of [$('scoreVolume'),$('titleVolume'),$('battleMusic'),$('gameVolume')]){
  if(input.id==='scoreVolume'||input.id==='battleMusic')input.value=musicEnabled?scoreVolume:0;
  input.style.setProperty('--value',input.value+'%')
 }
}
// The first battle follows real selection and purchase state, so cancelling a
// purchase or building on a different tile never strands the player in a step.
const orders={
 site:'Yol kenarında boş bir kareye dokun.',
 boost:'Yıldızlı kareye dokun. Hasar %20 artar.',
 mark:'Aynı kareye tekrar dokun.',
 aim:'Menzili görmek için Yıldırım’a dokun.',
 buy:'Kurmak için Yıldırım’a tekrar dokun.',
 pan:'Haritayı sürükle veya mini haritaya dokun.',
 go:'İlk dalgayı başlat.',
 chest:'Altın için işaretli sandığa dokun.',
 barrage:'Meteor’a dokun. Kalabalık grubu vur.',
 ice:'Altay’a dokun. Düşmanlar 3 sn donar.',
 fork:'İki giriş var. Ok, saldırı yönünü gösterir.',
 change:'Giriş değişti. Yeni oku takip et.',
 rank:'Yeşil oka dokunarak kuleyi yükselt.',
 locked:'Rütbeyi Silahlar sekmesinde aç.',
 tuna:'Tuna yavaşlatır. Viraja yakın kur.',
 fatih:'Fatih toplu düşmanları vurur.',
 barbaros:'Barbaros iki ayrı hedefe füze atar.'
};
let coachTip='',coachTimer=0;
function clearCoach(){
 clearTimeout(coachTimer);coachTip='';
 $('lesson').hidden=true
}
function fieldTip(id,ms=3800){
 if(lessons.has('skip')||home||demo||classicRun)return;
 clearTimeout(coachTimer);coachTip=id;
 syncCoach();
 coachTimer=setTimeout(()=>{
  coachTip='';
  if(id==='pan')completeLesson('pan');
  if(id==='chest'){guideTarget=null;invalidate()}
  if(id==='ice')$('spell').classList.remove('lesson');
  syncCoach()
 },ms)
}
function visibleSite(){
 // Map pixels follow the camera, never the page or the phone orientation.
 const x=p=>camera.x+camera.w*(p.x/boardWidth()-.5);
 const margin=Math.max(0,camera.w/2-camera.dx-82);
 const spots=pads.filter(p=>p.type===-1&&Math.abs(x(p))<margin&&p.y>=110&&p.y<=440);
 return spots.find(p=>p.boost)||spots[0]
}
function syncCoach(){
 const el=$('lesson');
 if(home||demo||classicRun||paused||over||lessons.has('skip')){if(!el.hidden)el.hidden=true;return}
 const intro=map===0&&!lessons.has('deploy')&&!best(0);
 const armed=intro&&pads.some(p=>p.type>=0);
 const weapon=['','tuna','fatih','barbaros'][choice];
 let step='',point=null,stage=0;
 if(intro&&armed&&wave)completeLesson('deploy');
 if(intro&&!armed){
  if(selected){step=choice<0?'aim':'buy';stage=choice<0?3:4}
  else{
   point=markedCell||visibleSite();
   step=markedCell?'mark':point?.boost?'boost':'site';stage=markedCell?2:1
  }
 }else if(intro&&!wave&&!selected&&!markedCell){
  if(!coachTip&&wideField()&&!lessons.has('pan'))return fieldTip('pan',3200);
  step=coachTip==='pan'?'pan':'go';stage=5
 }else if(selected?.type===-1&&weapon&&choice===map&&!best(map)){
  if(!lessons.has(weapon)){completeLesson(weapon);return fieldTip(weapon,4700)}
  if(coachTip===weapon)step=weapon
 }else if(selected?.type>=0&&map<4){
  const kind=$('cards').firstElementChild?.classList;
  if(kind?.contains('locked')||kind?.contains('upgrade')&&!$('cards').firstElementChild.disabled){
   const tip=kind.contains('locked')?'locked':'rank';
   if(!lessons.has(tip)){completeLesson(tip);return fieldTip(tip,4400)}
   if(coachTip===tip)step=tip
  }
 }
 else if(!selected&&!markedCell&&active&&['chest','ice','barrage','fork','change'].includes(coachTip)&&!lessons.has(coachTip))step=coachTip;
 if(step==='chest'&&(!guideTarget||!canTargetResource(guideTarget)||Math.abs(camera.x+camera.w*(guideTarget.x/boardWidth()-.5))>camera.w/2-camera.dx-24))step='';
 if(!step){if(!el.hidden)el.hidden=true;return}
 const changed=el.hidden||el.dataset.step!==step;
 if(changed){
  el.hidden=false;el.dataset.step=step;
  $('orderText').textContent=orders[step];
  $('orderSteps').innerHTML=stage?Array.from({length:5},(_,i)=>'<i'+(i<stage?' class="lit"':'')+'></i>').join(''):'';
  if(!reduced)$('advice').animate?.([{opacity:.45},{opacity:1}],{duration:170})
 }
 const marker=$('orderSpot');
 if(step==='chest')point=guideTarget;
 marker.hidden=!point||step==='chest';
 if(point){
  marker.style.left='calc(50% + '+(camera.x+camera.w*(point.x/boardWidth()-.5))+'px)';
  marker.style.top='calc(50% + '+(camera.y+camera.h*(point.y/600-.5))+'px)';
  marker.style.width=Math.max(38,camera.h*.119)+'px'
 }
 el.toggleAttribute('data-top',!!point&&point.y>440||!!selected&&$('game').dataset.lower==='yes')
}
function coachPan(){
 if(map!==0||home||demo||classicRun||lessons.has('pan')||lessons.has('skip')||lessons.has('deploy'))return;
 completeLesson('pan');
 if(coachTip==='pan')clearCoach();
 syncCoach()
}
function positionWheel(){
 const box=$('cards'),game=$('game');
 if(game.hidden)return;
 game.dataset.focus=selected?'yes':'no';
 if(!selected)return syncCoach();
 const f=gameBox(field),a=gameBox(game),d=Math.max(44,Math.min(90,a.height*.145)),radius=d*1.32;
 let x=f.left-a.left+selected.x*f.width/boardWidth(),y=f.top-a.top+selected.y*f.height/600;
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 const margin=radius+d*.55;
 const left=Math.max(0,f.left-a.left),top=Math.max(0,f.top-a.top);
 const inset=Math.min((a.width-2*margin)/2,Math.max(left,parseFloat(getComputedStyle($('spell')).width)+10));
 x=clamp(x,inset+margin,a.width-inset-margin);
 const skills=gameBox($('barrage'));
 const lowerEdge=x-margin<skills.left-a.left+skills.width+4?skills.top-a.top-4:a.height-top;
 y=clamp(y,top+margin,lowerEdge-margin);
 box.style.left=x+'px';box.style.top=y+'px';box.style.setProperty('--size',d+'px');
 game.dataset.side=x>a.width/2?'left':'right';
 game.dataset.lower=y>a.height*.5?'yes':'no';
 syncCoach();
 // Keep the DOM order for tower selection. Only move the visual slots.
 const buttons=[...box.children],count=buttons.length;
 const cancel=buttons.findIndex(b=>b.classList.contains('cancel'));
 const bottom=Math.ceil(count/2);
 if(cancel>=0)[buttons[cancel],buttons[bottom]]=[buttons[bottom],buttons[cancel]];
 buttons.forEach((btn,i)=>{
  if(btn.matches('button:not(.action)')){
   const name=[...btn.childNodes].find(n=>n.nodeType===3);
   if(name){btn.title=name.textContent;btn.setAttribute('aria-label',btn.title+' · '+btn.querySelector('b').textContent+' altın');name.remove()}
  }
  const angle=Math.PI/2+(i-bottom)*2*Math.PI/count;
  btn.style.setProperty('--x',Math.cos(angle)*radius+'px');
  btn.style.setProperty('--y',Math.sin(angle)*radius+'px')
 })
}

if(window.KaleAds){
 window.kaleSuspend=()=>{
  if(!home&&!over&&map!==undefined){
   if(!paused&&inProgress()){paused=true;quietVoices();hud()}
   save()
  }
 };
 window.kaleBack=()=>{
  const dlg=document.activeElement?.closest('dialog[open]')||Array.from(document.querySelectorAll('dialog[open]')).at(-1);
  if(dlg){
   if(dlg.id==='options')$('dismiss').click();
   else if(dlg.id==='encounter')dlg.querySelector('button').click();
   else if(dlg.id==='restartPrompt')$('keepRun').click();
   else dlg.close();
   return true
  }
  if($('titleScreen').offsetWidth)return false;
  if(!$('campaignScreen').hidden)$('campaignBack').click();
  else if(home)$('titleBack').click();
  else if(selected)closeTowerPanel();
  else if(!over)$('settings').click();
  else return false;
  return true
 }
}
