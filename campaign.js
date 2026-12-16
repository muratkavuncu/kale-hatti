'use strict';
// Interface icons share one 24 x 24 grid and inherit the surrounding text color.
const glyphs={
 power:'M12 2l2.5 6L21 6l-3 6 3 6-6.5-2L12 22l-2.5-6L3 18l3-6-3-6 6.5 2z',
 dps:'M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-3 2-6 1-10z',
 radius:'M12 1v5M12 18v5M1 12h5M18 12h5M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
 rate:'M4 5l7 7-7 7M12 5l7 7-7 7',
 burst:'M5 12h.01M12 12h.01M19 12h.01',
 chill:'M12 2v20M3.5 7l17 10M3.5 17l17-10M9 3l3 3 3-3M9 21l3-3 3 3',
 blast:'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
 flight:'M12 2c4 3 5 8 4 13H8C7 10 8 5 12 2zM8 12l-4 5 4-1M16 12l4 5-4-1M12 18v4',
 coin:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l1.2 2.8L16 12l-2.8 1.2L12 16l-1.2-2.8L8 12l2.8-1.2z',
 heart:'M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20z',
 wave:'M5 22V3h14l-4 4.5 4 4.5H5',
 slot:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M8 12h8',
 play:'M7 4l13 8-13 8z',
 pause:'M8 4v16M16 4v16',
 early:'M3 5l8 7-8 7zM12 5l8 7-8 7z',
 foe:'M4 20v-8a8 8 0 0 1 16 0v8M2 20h7v-6h6v6h7M12 4v7',
 link:'M9 15l6-6M10 6l2-2a5 5 0 0 1 7 7l-2 2M14 18l-2 2a5 5 0 0 1-7-7l2-2',
 point:'M12 2l7 10-7 10-7-10z',
 first:'M2 12h13M10 6l6 6-6 6M21 4v16',
 strong:'M3 7l4.5 5L12 4l4.5 8L21 7l-2 12H5z',
 near:'M3 3l6 6M9 4v5H4M21 21l-6-6M15 20v-5h5',
 sound:'M3 9v6h4l5 4V5L7 9zM16 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12',
 mute:'M3 9v6h4l5 4V5L7 9zM16 9l6 6M22 9l-6 6',
 music:'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
 musicOff:'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM3 3l18 18',
 shield:'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z',
 crack:'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM13 3l-3 7 4 2-3 8',
 air:'M12 2v20M12 8L2 15M12 8l10 7M8 21h8',
 repair:'M12 4v16M4 12h16',
 split:'M12 21v-8M12 13L5 4M12 13l7-9M5 10V4h5M14 4h5v6',
 turn:'M4 20V10a5 5 0 0 1 5-5h10M14 1l5 4-5 4',
 group:'M7 8h.01M17 8h.01M12 16h.01',
 check:'M4 13l5 6L20 5',
 to:'M3 12h17M14 6l6 6-6 6',
 no:'M5 5l14 14M19 5L5 19',
 chest:'M3 20V9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v11zM3 12h18M12 10v5',
 fork:'M2 5h6l6 7h8M2 19h6l6-7M18 8l4 4-4 4',
 swap:'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',
 home:'M3 11l9-8 9 8M6 10v10h12V10',
 retry:'M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5',
 full:'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6',
 slow:'M5 5l7 7-7 7M13 5v14M19 5v14',
 up:'M6 15l6-7 6 7',
 down:'M6 9l6 7 6-7'
};
const icon=name=>'<svg class="ico i-'+name+'" aria-hidden="true" viewBox="0 0 24 24"><path d="'+glyphs[name]+'"/></svg>';
const chip=(name,value)=>'<span class="chip">'+icon(name)+value+'</span>';
// Dates and names are thematic. Keep the original front indices for saved games.
const chronicle=[
 {place:'Orhun',year:732,caption:'Kül Tigin Yazıtı'},
 {place:'Talas',year:751,caption:'Talas Muharebesi'},
 {place:'Dandanakan',year:1040,caption:'Tuğrul ve Çağrı Bey'},
 {place:'Ani',year:1064,caption:'Ani’nin Fethi'},
 {place:'Malazgirt',year:1071,caption:'Sultan Alparslan'},
 {place:'İznik',year:1097,caption:'İznik Kuşatması'},
 {place:'Miryokefalon',year:1176,caption:'II. Kılıç Arslan'},
 {place:'Koyunhisar',year:1302,caption:'Osman Bey'},
 {place:'Bursa',year:1326,caption:'Orhan Bey'},
 {place:'Kosova',year:1389,caption:'I. Murad'},
 {place:'Niğbolu',year:1396,caption:'Yıldırım Bayezid'},
 {place:'İstanbul',year:1453,caption:'Fatih Sultan Mehmed'},
 {place:'Otlukbeli',year:1473,caption:'Otlukbeli Muharebesi'},
 {place:'Çaldıran',year:1514,caption:'Yavuz Sultan Selim'},
 {place:'Mohaç',year:1526,caption:'Kanuni Sultan Süleyman'},
 {place:'Preveze',year:1538,caption:'Barbaros Hayreddin Paşa'},
 {place:'Plevne',year:1877,caption:'Gazi Osman Paşa'},
 {place:'Aziziye',year:1877,caption:'Nene Hatun'},
 {place:'Çanakkale',year:1915,caption:'Mustafa Kemal · Anafartalar'},
 {place:'Dumlupınar',year:1922,caption:'Büyük Taarruz'}
];
// Alternating horizontal and vertical waypoints. The first coordinate is the entry height.
const routes=[
 [chronicle[3].place,380,180,110,570,310,365,505],
 [chronicle[4].place,120,190,495,390,225,615,505,795,155],
 [chronicle[5].place,495,350,290,115,90,680,465],
 [chronicle[6].place,100,565,285,250,500,760,285],
 [chronicle[7].place,300,155,88,455,488,715,210],
 [chronicle[8].place,495,230,105,595,307,408,493],
 [chronicle[9].place,95,130,400,340,145,560,510,785,235],
 [chronicle[10].place,245,235,90,525,485,735,310],
 [chronicle[11].place,130,300,490,595,295,452,93],
 [chronicle[12].place,460,140,215,385,510,640,93,810,345],
 [chronicle[13].place,86,530,257,150,503,730,320],
 [chronicle[14].place,500,315,310,135,100,572,457,795,212],
 [chronicle[15].place,255,158,513,396,92,615,490,810,180],
 [chronicle[16].place,90,230,305,440,505,630,90],
 [chronicle[17].place,465,555,290,150,105,725,340],
 [chronicle[18].place,125,145,505,400,105,660,510,815,270],
 [chronicle[19].place,505,130,95,536,300,316,505]
];
// Return the closest point distance to an orthogonal road.
function roadDistance(x,y,points){
 let d=Infinity;
 for(let i=1;i<points.length;i++){
  let [a,b]=points[i-1],[u,v]=points[i];
  d=Math.min(d,Math.hypot(Math.max(0,Math.min(a,u)-x,x-Math.max(a,u)),Math.max(0,Math.min(b,v)-y,y-Math.max(b,v))));
 }
 return d
}
// One authored sequence per front. Each token is a wave, each letter a formation.
// Formation letters are stable IDs, in unitsDB order.
const formations='putcimofsybr';
const fronts=[
 [7, 'p9 p11 u4p9 p10t3 u5p10t3 p12t4c', [0,1,2,3,4,7,10]],
 [8, 'p10 u4p7 p9t4 u7p8 p11t5 u6p9t4 u7p9t5c', [0,1,2,3,5,7,9,10]],
 [10,'p10 p8t3 u6p7 u4p8t3 p12c u9p8 p13t6 u8p9t5c'],
 [9, 'i4p6 i6p6 p10t3 u5i4p6 i8t5 p11t6c u7i6p7 i8p9t5c'],
 [10,'p10 i5p7 u6i7 p10t5 i7p7t3 u7p9c i9t7 u7i6p9 p11st4'],
 [9, 'u5p6 u8i4 i5p8t3 u9p7 u5i6t6 u10p8c i8p8t5 u10sp8t4'],
 [10,'p11 i6p6 p10m3 u6i8 i7p6m4 p12m6 u8p8t4 i8m6t6 p12sm6t5'],
 [9, 'i5p6 r6p6 p8m5 u5p8t3 i9p8 i7m6t5 p13t6c u8i8m6 i10sp7m6'],
 [11,'p11 u5p7 p10t4 m5t6 r8p8 u7i6m5 p11m6t3 i10p10c u9p8t6 p10sm7t7'],
 [10,'u6p5 u7i6 i9p6 u8p9 p10m6 u12i6 u7p9t5c r8m7t5 u10i8p6 u10yp9t6'],
 [11,'p11 p10o3 i8p7 u7p6o3 p10m4t3 i8o6t5 u8p9m4 i9p7o6c p10o7t6 i8so8t9'],
 [12,'u5p6 r6p7 u8p7 i5p8o4 p10m5t3 u9i7o4 i8p10t4 u10m7t5c p12o7t5 i10p8m7 u10yo8t8'],
 [11,'p11 p9m4 p10o5 u6p8t3 i8m6o4 p9m6t5 p10so6t5 u8m7o7 r7p8o8 m9o8t8 p10ym8t8'],
 [12,'i6p5 u7p7 i9p6 p11t6 i8m5o6 u9p7m4 r7p8t6c u8i8o7 p12m7t5 i10sp9o6 u10o9t7 p12bt8m6'],
 [11,'f4p7 u7p7 f5i9 p11m6 f7p8t4 i10p10 u8f7m7 f8p9o6 i9ym8t7 u10f8t8 f9bp10t7'],
 [12,'u6p6 f6p7 u8r6 f7p10 i9m6t4 u9f7o5 f8p9m5c i10p8o6 u10f8t6 p12so7m6 f10i10m6 u10yf9t8'],
 [13,'p12 i6p8 p10t6 p10m7 r7p7o5 u7m7t7 i9p9t5c p12m6o6 i10so8t7 p11m8t7 u9i9o9 p12bm8t8'],
 [12,'p12 i6p8 u7p9 i9p9 f6p9t4 p11m6t4 u9i8o6 f9p8m7 r9p8t7c u9yo8t9 f10i9m8 p12m8o8 i11bp10t8'],
 [13,'i6p6 p10m4 u8p8 p10o8 r8m6t5 f8p8o6 p10sm7t6 u9f8m7 i10p9o7 p11yo8t8 f9m9t9 u10i10o8 p12bm8t9 i11p10m8c'],
 [14,'p12 u7p8 i9p8 p11m7 u8p8t5 f8i8o6 p11sm7t6 u9m8t8 r9p9o7 f9ym9t9 p12o9t7 u10f9m9 i11bo9t9 p12m9t9c f8sp8yo7bt7']
].map(([slots,script,indices])=>({
 slots,indices,waves:script.split(' ').map(spec=>Array.from(spec.matchAll(/([a-z])(\d*)/g),
  ([,key,n])=>Array(Number(n||1)).fill(formations.indexOf(key))).flat())
}));
const boss=k=>k===3||k===8||k===9||k===10;
const airborne=k=>k===1||k===7;
const armored=k=>k===2||k===5||k===8;
const usesClassic=r=>r?.pads?.length===12&&r.contentVersion!==3;
function expandMaps(maps){
 for(let [name,y,...coords] of routes){
  let x=-25,points=[[x,y]],spots=[];
  coords.forEach((value,i)=>{if(i%2)y=value;else x=value;points.push([x,y])});
  points.push([914,y]);
  // Prefer bends and distribute build sites over the whole map.
  let candidates=[];
  for(let u=54;u<916;u+=18)for(let v=48;v<560;v+=18){
   const d=roadDistance(u,v,points);
   const forkY=({8:330,11:410,19:340})[maps.length];
   if(forkY&&roadDistance(u,v,[[-25,forkY],[points[1][0],forkY]])<65)continue;
   if(d>=75&&d<115&&Math.hypot(u-914,v-y)>100){
    let score=points.slice(1,-1).reduce((n,[a,b])=>n+Math.max(0,200-Math.hypot(a-u,b-v)),0);
    candidates.push({u,v,weight:score*.36-d})
   }
  }
  while(spots.length<Math.max(12,fronts[maps.length].slots)){
   let best=-Infinity,winner;
   for(let {u,v,weight} of candidates){
    let sep=Math.min(245,...spots.map(([a,b])=>Math.hypot(u-a,v-b)));
    if(sep>=(spots.length<12?100:84)&&sep+weight>best){winner=[u,v];best=sep+weight}
   }
   if(!winner)throw Error(name);
   spots.push(winner)
  }
  const biome=[1,0,2,1,0,2,0,1,0,2,0,1,2,1,2,0,2][maps.length-3];
  maps.push([name,points,spots,...maps[biome].slice(3,5),biome])
 }
}
const unitsDB=[
 // label, relative health, speed, base damage, bounty, radius, atlas column/row, description
 ['Lejyoner',1,68,1,7,16,18,10,'Kalabalık gruplar hâlinde ilerler. Fatih alan hasarı verir.'],
 ['Nieuport',.7,114,1,6,17,18,11,'Hızlıdır. Alan hasarından kaçar.'],
 ['Katafrakt',2.1,48,2,12,21,16,11,'Zırhını Fatih deler.'],
 ['Diyojen',6,40,5,45,29,16,12,'Kaleye ulaşırsa 5 can götürür.'],
 ['Stradiot',.78,89,1,8,15,15,10,'Her üç saniyede bir kısa bir hız patlaması yapar.'],
 ['Varyag',1.55,55,2,13,22,15,11,'Canının %35’i kadar ek kalkanla başlar.'],
 ['Hospitalier',1.45,59,2,14,20,15,12,'Hasar aldıktan sonra saniyede azami canının %3’ünü yeniler.'],
 ['Sopwith',1.08,103,2,11,19,17,11,'Tuna yavaşlatamaz. Altay durdurur.'],
 ['Konstantin',5,46,4,42,29,16,12,'Yakınındaki birliklere kalkan verir.'],
 ['Doria',5.4,52,4,44,29,16,12,'Yakındaki bir kuleyi 2 sn susturur.'],
 ['Bohemond',5.8,44,4,46,29,16,12,'Yenilince iki Stradiot çıkar.'],
 ['Tabor',.9,81,1,8,20,0,0,'Her virajdan sonra kısa süreliğine %35 hızlanır.']
];
// Icon and value pairs in unitsDB order. The full sentence stays in the accessible label.
const unitTraits=[
 [['group','']],[['air','']],[['shield','']],[['strong',''],['heart','−5']],
 [['rate','3 sn']],[['shield','%35']],[['repair','%3']],[['air',''],['chill','✕']],
 [['strong',''],['shield','+']],[['strong',''],['mute','2 sn']],[['strong',''],['split','2']],[['turn','%35']]
];
function unitBrief(i){
 const better=matchup.findIndex(row=>row[i]>0),worse=matchup.findIndex(row=>row[i]<0);
 return '<span class="traits">'+unitTraits[i].map(t=>chip(...t)).join('')+'</span>'+
  '<span class="duel good">'+icon('up')+emblem(better)+'</span><span class="duel bad">'+icon('down')+emblem(worse)+'</span>'
}
const perks=[
 {name:'Darphane',stat:'Başlangıç altını',glyph:'coin',value:n=>225+20*n,shade:'#823705'},
 {name:'Alparslan',stat:'Kule hasarı',glyph:'power',value:n=>'%'+(100+n*5),shade:'#991b13'},
 {name:'Pîrî Reis',stat:'Ek menzil',glyph:'radius',value:n=>'+'+5*n,shade:'#006146'},
 {name:'Uluğ Bey',stat:'Atış hızı',glyph:'rate',value:n=>'%'+(100+2*n),shade:'#1349a0'}
];
function perkArt(i){
 switch(i){
 case 0:return [46,37,28].map(y=>`
  <g transform="translate(0 ${y})">
   <path d="M12 0v8a16 6 0 0 0 32 0V0" fill="#d67818" stroke="#592606" stroke-width="2"/>
   <path d="M17 3v7m6-6v8" stroke="#ffd65c" stroke-width="3"/>
   <ellipse cx="28" cy="0" rx="16" ry="6" fill="#ffbc2b" stroke="#fff29b" stroke-width="2.5"/>
  </g>`).join('')+`
  <g class="coinFlip">
   <circle cx="47" cy="44" r="21" fill="#8e430c" stroke="#542804" stroke-width="2"/>
   <circle cx="47" cy="41" r="20" fill="url(#metal0)"/>
   <circle cx="47" cy="41" r="15.5" fill="#e68c0b" stroke="#a95600" stroke-width="2"/>
   <path fill="#fff7b8" d="m47 27 4 9 10 1-7.5 7 2 10-8.5-5-9 5 2-10-7-7 10-1Z"/>
  </g>`;
 case 1:return `
  <path d="m13 43 10-18-2 13 6 2-12 13 4-10ZM63 31l-6 10 7 1-13 15 4-11-5-1Z" fill="#ff6733"/>
  <g class="boltJump" stroke-linejoin="round">
   <path d="M39 13 19 45h17l-9 25 35-37H46l12-20Z" fill="#b62e13" stroke="#5c1914" stroke-width="4"/>
   <path d="M37 11 18 42h17l-8 25 34-37H45l12-19Z" fill="#ff9c21" stroke="#ffdb74" stroke-width="2"/>
   <path d="M37 11 18 42l23-6 16-25Z" fill="#fff2ae"/>
   <path d="m41 36 20-6-34 37Z" fill="#ffcc44"/>
   <path d="M37 11 18 42l8-6 14-21 17-4Z" fill="white"/>
  </g>`;
 case 2:return `
  <circle cx="40" cy="39" r="26" fill="#061b28" stroke="url(#metal2)" stroke-width="4"/>
  <g stroke="#4ed5ac" fill="none" stroke-width="1.7" opacity=".68">
   <circle cx="40" cy="39" r="16"/><path d="M40 14v50M15 39h50"/>
  </g>
  <g class="radarSweep">
   <path fill="#0ea775" d="M40 39V15a24 24 0 0 1 24 24Z"/>
   <path fill="#6bffc8" d="m40 39 21-12 3 12Z"/>
   <path d="M40 39h24" stroke="white" stroke-width="3"/>
  </g>
  <circle cx="40" cy="39" r="4" fill="#ecfff3"/>
  <circle cx="29" cy="48" r="3.5" fill="#8bffd6"/>
  <circle cx="52" cy="26" r="4" stroke="#116449" stroke-width="2" fill="#ffffbd"/>
  <path d="M40 10v8m0 42v8M11 39h8m42 0h8" stroke="#ecfff5" stroke-width="3"/>`;
 case 3:return '<g class="iceBloom">'+Array.from({length:6},(_,j)=>`
  <g transform="rotate(${60*j} 40 39)">
   <path d="M40 9 45 17 43 21 51 18 50 24 43 28 43 36H37V28L30 24 29 18 37 21 35 17Z" fill="#60caff"/>
   <path d="M40 9v26h-3v-7l-7-4-1-6 8 4-2-5Z" fill="#efffff"/>
  </g>`).join('')+`
  <path d="m40 28 10 6v11l-10 6-10-6V34Z" fill="#208cdb" stroke="#ddffff" stroke-width="3"/>
  <path d="m40 32 6 7-6 7-6-7Z" fill="white"/></g>`
 }
}
function perkBadge(i,n){
 const shade=perks[i].shade;
 return `<svg class="perkBadge" viewBox="0 0 80 80" aria-hidden="true">
 <defs>
  <linearGradient id="metal${i}" x2="28%" y2="100%">
   <stop stop-color="#fffce1"/><stop offset=".32" stop-color="currentColor"/>
   <stop offset=".57" stop-color="${shade}"/><stop offset=".84" stop-color="currentColor"/><stop offset="1" stop-color="#fff6d9"/>
  </linearGradient>
  <radialGradient id="well${i}"><stop stop-color="${shade}"/><stop offset="1" stop-color="#081626"/></radialGradient>
 </defs>
 <path d="M40 1 72 13 77 35Q76 64 40 79 4 64 3 35L8 13Z" fill="url(#metal${i})" stroke="#071621" stroke-width="2"/>
 <path d="M40 7 68 17 71 36Q70 60 40 73 10 60 9 36L12 17Z" fill="url(#well${i})" stroke="#091728" stroke-width="2"/>
 <path d="M13 37 16 19 40 10 64 19 67 37 40 27Z" fill="#fff" opacity=".09"/>
 ${perkArt(i)}
 ${n===5?'<path d="m24 62 10 4 6-7 6 7 10-4-4 10-12 6-12-6Z" fill="#ffcf57" stroke="#794019" stroke-width="1.5"/><path d="m40 63 4 6-4 5-4-5Z" fill="#fff5a2"/>':''}
 </svg>`
}
const tactics=[
 [['Surre','Kırılan her sandıktan 4 ek altın',()=>chip('chest','')+chip('coin','+4')],['Menzilhane','Erken çağrıya 10 ek altın',()=>chip('early','')+chip('coin','+10')]],
 [['Turan','Tam canlı hedefe ilk vuruş %30 güçlü',()=>chip('heart','%100')+chip('power','+%30')],['Hilal','Son %25 canda vuruşlar %30 güçlü',()=>chip('heart','%25')+chip('power','+%30')]],
 [['Hürkuş','Fatih patlaması havayı da vurur',()=>emblem(2)+chip('blast','')+icon('to')+chip('air','')],['Şahi','Tüm kuleler zırhı deler',()=>[0,1,2,3].map(k=>emblem(k)).join('')+chip('crack','')]],
 [['Taarruz','Altay sürerken %25 ek kule hasarı',()=>chip('chill','')+chip('power','+%25')],['Sakarya','Altay bitince yerde 2 sn %50 yavaşlama',()=>chip('chill','')+icon('to')+chip('slow','%50 · 2 sn')]]
];
function loadTactics(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem('kh-tactics-v1'))}catch{}
 return tactics.map((_,i)=>[0,1].includes(saved?.[i])?saved[i]:null)
}
// A previously unlocked tactic stays first, even on an old level-one profile.
const firstTactics=loadTactics().map(side=>side??0);
const tacticLevel=(i,j)=>firstTactics[i]===j?1:4;
const tactic=(i,j)=>!classicRun&&levels[i]>=tacticLevel(i,j);
function progressStep(box,i,n,label,value,locked=''){
 const step=document.createElement('div');
 const done=i<n,next=i===n;
 step.className=done?'earned':next?'upNext':'upcoming';
 step.innerHTML='<b>'+(i+1)+'</b><strong>'+label+'</strong><span>'+value+'</span><small>'+(done?'✓':locked)+'</small>';
 if(next)step.setAttribute('aria-current','step');
 box.append(step)
}
function openPerk(i){
 effect('page');
 const n=levels[i],left=starsTotal()-starsUsed(),dialog=$('perkDialog'),box=$('perkSteps'),advance=$('perkAdvance');
 const {name,stat,glyph,value}=perks[i];
 $('perkTitle').innerHTML=name+' '+icon(glyph);$('perkTitle').setAttribute('aria-label',name+', '+stat);
 
 $('perkPower').innerHTML=(i===3?chip('chill',(25-2*n)+(n<5?' → '+(23-2*n):'')+' sn')+' ':'')+(n===5?icon('check'):left+' ★');
 $('perkPower').setAttribute('aria-label',(i===3?'Altay bekleme süresi '+(25-2*n)+(n<5?', sonraki '+(23-2*n):'')+' saniye, ':'')+(n===5?'tam seviye':left+' yıldız kullanılabilir'));
 box.replaceChildren();
 for(let j=0;j<5;j++){
  const extra=tactics[i].find((_,side)=>tacticLevel(i,side)===j+1);
  progressStep(box,j,n,value(j+1),extra?'<span class="traits" role="img" aria-label="'+extra[1]+'">'+extra[2]()+'</span>':'',(j+1)+' ★');
  if(extra)box.children[j].title=extra[0]+' · '+extra[1]
 }
 advance.hidden=n===5;
 advance.disabled=n===5||left<n+1;
 advance.innerHTML=icon('up')+(n+1)+' ★';advance.setAttribute('aria-label','Yükselt, '+(n+1)+' yıldız');
 advance.onclick=()=>{
  if(levels[i]!==n||advance.disabled)return;
  if(buy(i))dialog.close();
  else $('perkPower').textContent='Kaydedilemedi'
 };
 dialog.showModal()
}
function perkContent(i){
 const {name,glyph,value}=perks[i],n=levels[i],max=n===5;
 const slots=Array.from({length:5},(_,j)=>'<i class="'+(j<n?'filled':'')+'"></i>').join('');
 return perkBadge(i,n)+
  '<span class="perkInfo"><strong>'+name+'</strong><span class="perkLevel">'+n+'/5</span>'+
  '<span class="perkStat">'+icon(glyph)+' <span>'+value(n)+'</span>'+(max?'':' <em>→ '+value(n+1)+'</em>')+'</span>'+
  '<span class="perkTrack">'+slots+'</span></span>'+
  '<span class="perkPrice">'+(max?'✓ MAX':(n+1)+' ★')+'</span>'
}
function syncPerk(card,i,left){
 const n=levels[i],max=n===5;
 card.disabled=false;
 card.className=max?'mastered':left<n+1?'locked':'ready';
 card.setAttribute('aria-label',perks[i].name+' '+n+'/5, '+perks[i].stat+' '+perks[i].value(n)+(max?', tam seviye':', sonraki '+perks[i].value(n+1)+', '+(n+1)+' yıldız'))
}
function loadLevels(){
 try{
  const a=JSON.parse(localStorage.getItem('kh-perks'));
  if(Array.isArray(a)&&a.length===4&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=5))return a
 }catch{}
 return [0,0,0,0]
}
let levels=loadLevels();
const starsUsed=()=>levels.reduce((sum,n)=>sum+n*(n+1)/2,0);
const starsTotal=()=>maps.reduce((n,_,i)=>n+best(i),0);
// Legacy bonus indices are kept for saves from the two-choice system.
const weaponTrees=[
 [ // Yıldırım
  [['rate',4],['radius',6]],
  [['power',1],['rate',6]],
  [['power',2],['radius',14]]
 ],[ // Tuna
  [['duration',.2],['radius',6]],
  [['chill',3],['rate',5]],
  [['power',3],['duration',.4]]
 ],[ // Fatih
  [['blast',5],['radius',6]],
  [['power',3],['rate',5]],
  [['blast',10],['power',5]]
 ],[ // Barbaros
  [['flight',15],['radius',8]],
  [['power',5],['rate',5]],
  [['power',10],['radius',16]]
 ]
];
// A family earns its own pool. Points are independent of the 60 general stars.
// Numeric tokens in old saves still grant the exact bonus originally chosen.
const weaponKey='kh-weapon-stats-v2';
const weaponCapacity=stars=>Math.min(12,1+Math.floor(stars/5));
const statLabels={power:'Hasar',radius:'Menzil',rate:'Atış hızı',burst:'Seri aralığı',chill:'Yavaşlatma',blast:'Patlama yarıçapı',flight:'Roket hızı'};
const statSteps=[
 {power:1,radius:5,rate:4,burst:6},
 {power:1,radius:5,rate:4,chill:2},
 {power:2,radius:5,rate:4,blast:6},
 {power:4,radius:5,rate:4,flight:12}
];
function statKey(k,token,i,battle){
 if(typeof token==='string')return token;
 const key=battle?branches[k][i][token][0]:weaponTrees[k][i][token][0];
 return key==='duration'?'chill':key
}
function statCount(k,picks,key,battle){
 return picks.reduce((count,token,i)=>count+(statKey(k,token,i,battle)===key),0)
}
function validPicks(k,row,limit,battle=false){
 const picks=[];
 if(Array.isArray(row))for(const token of row){
  if(picks.length>=limit)break;
  if((token===0||token===1)&&picks.length<3)picks.push(token);
  else if(typeof token==='string'&&Object.hasOwn(statSteps[k],token)&&statCount(k,picks,token,battle)<3)picks.push(token);
  else break
 }
 return picks
}
function loadWeaponPicks(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(weaponKey)??localStorage.getItem('kh-weapon-trees-v1'))}catch{}
 const cap=weaponCapacity(starsTotal());
 return weaponTrees.map((_,k)=>validPicks(k,Array.isArray(saved)&&saved[k],cap))
}
let weaponPicks=weaponTrees.map(()=>[]);
function syncWeaponCard(k){
 const b=$('weaponList').children[k],name=types[k][0],color=towerLights[k];
 const left=weaponCapacity(starsTotal())-weaponPicks[k].length;
 b.style.setProperty?.('--tone',color);
 b.innerHTML=emblem(k)+'<span class="familyName">'+name+'</span><span class="skillBalance">'+
  (weaponPicks[k].length===12?icon('check'):icon('point')+left)+'</span>';
 b.setAttribute('aria-label',name+' gelişimi · '+left+' puan')
}
function renderWeapons(){
 const list=$('weaponList');
 list.replaceChildren();
 types.forEach((_,k)=>{
  const b=document.createElement('button');
  b.onclick=()=>openWeaponTree(k);
  list.append(b);syncWeaponCard(k)
 })
}
function statValue(s,key){
 const fmt=n=>String(Math.round(n*100)/100).replace('.',',');
 switch(key){
  case 'rate':return fmt(1/s.delay)+'/sn';
  case 'chill':return '%'+Math.round(100*(1-s.slowFactor));
  case 'flight':return '%'+Math.round(s.flight*100);
  case 'burst':return s.burst+' ms';
  default:return fmt(s[key])
 }
}
// Both sheets preview the actual resulting stats, including previously earned bonuses.
function statPanel(k,pad=null){
 const battle=!!pad,picks=battle?pad.picks||[]:weaponPicks[k];
 const cap=battle?pad.level:weaponCapacity(starsTotal()),left=cap-picks.length;
 const box=$(battle?'branchRows':'weaponRows'),points=$(battle?'treePoints':'weaponStars');
 const reset=$(battle?'treeReset':'weaponReset');
 const preview=list=>battle?stats({...pad,picks:list}):stats({type:k,level:1},list,true);
 const current=preview(picks);
 const root=$(battle?'branchRoot':'weaponRoot');
 const keys=Object.keys(statSteps[k]);
 $(battle?'towerTree':'weaponTree').style.setProperty?.('--tone',towerLights[k]);
 // Each path ends at the centre of a row. No branch depends on another.
 const paths=[],lit=[];
 keys.forEach((key,i)=>{
  const y=(i+.5)*100/keys.length;
  const path='M45 50H76V'+y+'H100';
  // Draw powered lines last so a shared section always stays lit.
  (statCount(k,picks,key,battle)?lit:paths).push(path)
 });
 root.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+paths.join('')+'"/><path class="lit" d="'+lit.join('')+'"/></svg><span>'+emblem(k,false,pad?.level||1)+'</span>';
 function apply(list,key){
  if(battle){
   if(selected!==pad||pad.type!==k||over)return;
   pad.picks=list;panel();hud();save()
  }else{
   const updated=weaponPicks.map((row,i)=>i===k?list:row);
   try{localStorage.setItem(weaponKey,JSON.stringify(updated))}
   catch{$('weaponTip').textContent='Kaydedilemedi';effect('deny');return}
   weaponPicks=updated;syncWeaponCard(k)
  }
  statPanel(k,pad);
  effect(key?'perk':'switch');
  glint(points,types[k][1])
 }
 points.innerHTML=icon('point')+left;points.setAttribute('aria-label',left+' puan');
 reset.disabled=!picks.length;
 reset.onclick=()=>{if(picks.length)apply([])};
 box.replaceChildren();
 for(const key of keys){
  const count=statCount(k,picks,key,battle),max=count===3;
  const row=document.createElement('button'),next=picks.concat(key);
  const after=max?'':statValue(preview(next),key);
  const slots=[0,1,2].map(i=>'<i class="'+(i<count?'filled':i===count&&left?'available':'')+'"></i>').join('');
  row.disabled=!left||max;
  if(max)row.className='complete';
  row.innerHTML='<strong>'+icon(key)+'<span>'+statLabels[key]+'</span></strong><span class="statTrack">'+slots+'</span><span class="statValue">'+statValue(current,key)+
    (max?'':' <em>→ '+after+'</em>')+'</span><b>'+(max?icon('check'):icon('up')+'1'+icon('point'))+'</b>';
  row.setAttribute('aria-label',statLabels[key]+', '+count+'/3, '+statValue(current,key)+(max?', tam seviye':', sonraki '+after+', 1 puan'));
  row.onclick=()=>{if(!row.disabled)apply(next,key)};
  box.append(row)
 }
}
function openWeaponTree(k){
 const dialog=$('weaponTree'),total=starsTotal();
 $('weaponTitle').textContent=types[k][0];
 $('weaponTip').innerHTML=total>=55?'':icon('point')+total+' / '+(weaponCapacity(total)*5)+' ★';
 statPanel(k);effect('page');dialog.showModal()
}
function showBalance(left){
 const balance=$('notice');
 balance.className='shopBalance';
 balance.innerHTML='<strong><b>'+left+' ★</b></strong>';
 balance.setAttribute('aria-label',left+' yıldız kullanılabilir, '+starsUsed()+' yıldız harcandı')
}
function buy(i){
 let price=levels[i]+1;
 if(price>5||price>starsTotal()-starsUsed())return;
 levels[i]++;
 try{localStorage.setItem('kh-perks',JSON.stringify(levels))}
 catch{levels[i]--;$('notice').className='';$('notice').textContent='Yükseltme kaydedilemedi.';return}
 const left=starsTotal()-starsUsed(),cards=$('grid').children;
 effect('upgrade');
 const card=cards[i];
 card.innerHTML=perkContent(i);
 perks.forEach((_,j)=>syncPerk(cards[j],j,left));
 card.className+=' bought';
 syncWallet(left);
 updateBrief();showBalance(left);
 shower(card.querySelector?.('.perkBadge')||card,price===5?22:10);
 glint($('notice'));receipt('−'+price+' ★');return true
}
let picked=0,page=0,home=true;
function readRun(i){
 try{return JSON.parse(localStorage.getItem('kh-save-v1-'+i))}catch{return null}
}
function lastUnlocked(){
 const first=maps.findIndex((_,i)=>!best(i));
 return first<0?maps.length-1:first
}
function syncStageOptions(){
 const limit=lastUnlocked();
 for(const [i,option] of Array.from($('map').options||[]).entries()){
  option.disabled=i>limit;
  const compact=typeof window!=='undefined'&&Math.max(innerWidth,innerHeight)<=660;
   option.textContent=(i>limit?'🔒 ':'')+(compact?maps[i][0]:(i+1)+' · '+maps[i][0]);
   option.title=frontLabel(i)
 }
 return limit
}
function goHome(){
 if(!home){save();paused=true;quietVoices('all');effect('page')}
 home=true;page=0;
 let lastId=0;
 try{lastId=Number(localStorage.getItem('kh-last'))}catch{}
 const limit=syncStageOptions();
 picked=maps[lastId]&&lastId<=limit?lastId:limit;
 if(best(picked)&&!readRun(picked)&&!best(limit))picked=limit;
 $('game').hidden=true;$('home').hidden=false;
 renderMenu()
}
function enter(i){
 if(!maps[i]||i>lastUnlocked())return;
 home=false;$('home').hidden=true;$('game').hidden=false;
 $('map').value=i;openMap();effect('start');animateUI(field,[{opacity:.55,filter:'brightness(1.3)'},{opacity:1,filter:'none'}],380)
}
function routeMark(i){
 const b=forks[i],line='M'+maps[i][1].map(p=>p.join(' ')).join(' L')+(b?' M'+b.u+' '+b.v+' L'+b.x+' '+b.y:'');
 const [x,y]=maps[i][1].at(-1);
 return '<svg aria-hidden="true" class="routeMark" viewBox="-60 -30 1080 680"><path pathLength="1" d="'+line+'"/><circle cx="'+x+'" cy="'+y+'" r="65"/></svg>'
}
function syncWallet(left){
 $('wallet').textContent=left+' ★';
 $('wallet').setAttribute('aria-label',left+' yıldız kullanılabilir, '+starsUsed()+' yıldız harcandı')
}
function updateBrief(){
 const run=readRun(picked),resume=run&&(run.wave||run.pads?.some?.(p=>p.type>=0));
 $('launch').textContent=resume?'Devam':'Savun';
 const count=usesClassic(run)?10:fronts[picked].waves.length;
 const slots=usesClassic(run)?12:fronts[picked].slots,money=resume?run.coins:225+20*levels[0];
 const waves=resume?run.wave+'/'+count:count;
 $('details').innerHTML=chip('wave',waves)+(resume?chip('heart',run.hp):chip('slot',slots))+chip('coin',money);
 $('details').setAttribute('aria-label',waves+' dalga, '+(resume?run.hp+' can':slots+' kule yeri')+', '+money+' altın')
}
function frontLabel(i){
 const {place,year,caption}=chronicle[i];
 return place+' · '+year+' · '+caption
}
function renderMenu(){
 let total=starsTotal(),left=total-starsUsed(),cleared=maps.filter((_,i)=>best(i)).length;
 $('progress').innerHTML=chip('wave',cleared+'/20')+total+'/60 ★';
 syncWallet(left);
 $('progressBar').style.width=cleared*5+'%';
 $('menuName').textContent=(nightStage(picked)?'☾ ':'')+maps[picked][0];
 $('frontYear').textContent=chronicle[picked].year;
 $('menuName').title=frontLabel(picked);
 $('episode').textContent=String(picked+1).padStart(2,'0')+' · '+chronicle[picked].caption;
 updateBrief();
 $('wallet').hidden=page===1;
 $('preview').hidden=page===1;
 $('weaponShelf').hidden=page!==1;
 if(page===1)showBalance(left);
 else{$('notice').className='';$('notice').textContent=''}
 for(let i=0;i<3;i++){const tab=$('tab'+i);tab.className=i===page?'active':'';tab.setAttribute('aria-pressed',String(i===page))}
 const grid=$('grid');grid.className=['stages','shop','guide'][page];grid.replaceChildren();
 function item(label,action,cls=''){
  let el=document.createElement(action?'button':'div');el.innerHTML=label;el.className=cls;
  if(action)el.onclick=action;
  grid.append(el);return el
 }
 const limit=lastUnlocked();
 if(page===0)maps.forEach(([name],i)=>{
  if(i>limit){
   const lock='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 10V8a6 6 0 0 1 12 0v2" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="9" width="18" height="14" rx="3" fill="currentColor"/><path d="M12 14v4" stroke="#162532" stroke-width="3" stroke-linecap="round"/></svg>';
   const card=item('<strong>'+String(i+1).padStart(2,'0')+'</strong><small>'+name+'</small>'+lock,()=>{},'stageLocked');
   card.disabled=true;card.title=frontLabel(i);card.setAttribute('aria-label',(i+1)+' '+card.title+' · Kilitli');
   return
  }
  let n=best(i),r=readRun(i);
  let el=item(routeMark(i)+'<strong>'+String(i+1).padStart(2,'0')+'</strong><small>'+name+'</small><b>'+'★'.repeat(n)+'<span>'+'☆'.repeat(3-n)+'</span>'+'</b>'+(r?.wave?'<em>Ⅱ</em>':''),()=>{picked=i;effect('pin');renderMenu();animateUI($('preview'),[{opacity:.62,filter:'brightness(1.4)'},{opacity:1,filter:'none'}]);glint($('menuName'))},picked===i?'active':'');
  el.style.setProperty?.('--tone',scenes[i][3]);el.style.setProperty?.('--tint',scenes[i][3]+'21');el.setAttribute('aria-pressed',String(picked===i));el.style.borderTopColor=scenes[i][3]+'86';el.title=frontLabel(i);el.setAttribute('aria-label',(i+1)+' '+el.title+' · '+n+' yıldız')
 });
 if(page===1)perks.forEach((_,i)=>syncPerk(item(perkContent(i),()=>openPerk(i)),i,left));
 if(page===2)unitsDB.forEach(([name,,,,,,,,desc],i)=>{
  const tip='+%15 '+types[matchup.findIndex(row=>row[i]>0)][0]+' · −%15 '+types[matchup.findIndex(row=>row[i]<0)][0];
  const role=(boss(i)?'Komutan · ':'')+(airborne(i)?'Hava':armored(i)?'Zırhlı':'Kara');
  const card=item(emblem(i,true)+'<span>'+name+'</span><small>'+unitBrief(i)+'</small>',()=>{
   const compact=Math.min(innerWidth,innerHeight)<=680||Math.max(innerWidth,innerHeight)<=1050;
   $('notice').innerHTML=compact?unitBrief(i):'';
   movementSound(i,480,true);
   for(const b of grid.children)b.className=b===card?'active':'';
   glint(card);glint($('notice'))
  });
  if(boss(i))card.style.borderColor='#b3935c';
  card.title=desc;
  card.setAttribute('aria-label',name+' · '+role+' · '+desc+' · Alınan hasar '+tip)
 });
 if(page===1)renderWeapons();else preview(picked)
}
function preview(i){
 // Use the actual battlefield at reduced resolution, without mutating the saved run.
 const canvas=$('preview'),p=canvas.getContext('2d');
 const prior={map,path,pads,length,back,resources,classicRun};
 prepare(i,usesClassic(readRun(i)));terrain();p.drawImage(back,0,0,canvas.width,canvas.height);
 p.save();p.scale(canvas.width/960,canvas.height/600);
 const r=adaptRoad(readRun(i));c=p;garageDoor(0,false);loadResources(r?.resources,r?.paid,r?.siteVersion);drawResources(true);
 paintRunLighting(r);
 entrySigns(r?.active?r.gates?.[0]:((r?.wave||0)+1)%2);
 pads.forEach(({x,y},id)=>{
  let k=r?.pads?.[id]?.type;
  if(types[k]&&[1,2,3].includes(r.pads[id].level)){
   paintTower(k,r.pads[id].level,x,y,r.pads[id].angle);return
  }
  oval(x,y,30,30,'#10222acc');tile(13,12,x,y,45)
 });
 p.restore();c=ctx;({map,path,pads,length,back,resources,classicRun}=prior)
}
function setupMenu(){
 weaponPicks=loadWeaponPicks();
 $('homeBtn').onclick=goHome;
 $('launch').onclick=()=>enter(picked);
 $('menuSound').onclick=toggleAudio;
 for(let i=0;i<3;i++)$('tab'+i).onclick=()=>{page=i;effect('page');renderMenu();cascade($('grid'))};
 goHome()
}

