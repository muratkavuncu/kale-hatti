'use strict';
// The first campaign keeps its original keys. New campaigns get isolated saves.
// Direct Orhun playtests always start fresh, independently of the player's campaign.
const orhunTrial=typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('pilot')==='orhun';
const trialSave=orhunTrial?new Map():null;
let campaignPrefix='';
try{campaignPrefix=localStorage.getItem('kh-active-campaign')||''}catch{}
const campaignStore=orhunTrial?{
 getItem:key=>trialSave.get(key)??null,
 setItem:(key,value)=>trialSave.set(key,String(value)),
 removeItem:key=>trialSave.delete(key)
}:{
 getItem:key=>localStorage.getItem(campaignPrefix+key),
 setItem:(key,value)=>localStorage.setItem(campaignPrefix+key,value),
 removeItem:key=>localStorage.removeItem(campaignPrefix+key)
};
function newCampaign(){
 const prefix='kh-run-'+Date.now()+'-';
 // Seed the new save before changing the active pointer. Earned coins stay in the old run.
 try{
  if(storeWallet.paid||storeWallet.plated||storeWallet.gold||storeWallet.upgrade||storeWallet.adFree||storeWallet.claimDay||storeWallet.receipts.length){
   localStorage.setItem(prefix+armoryKey,JSON.stringify({balance:storeWallet.paid,picks:[],
    finish:storeWallet.plated||storeWallet.gold?bronze:'locked',storeWallet:{...storeWallet,legacy:false}}))
  }
  localStorage.setItem('kh-active-campaign',prefix)
 }catch{return false}
 campaignPrefix=prefix;
 sessionStars.length=0;levels=loadLevels();firstTactics.fill(0);
 invested.fill(0);weaponPicks=loadWeaponPicks();
 lessons.clear();seenUnits.clear();guideClass=0;guideTab=guideGun=0;
 family=trackIndex=rankIndex=0;workshop=false;
 goHome();return true
}

// Interface icons share one 24 x 24 grid and inherit the surrounding text color.
const glyphs={
 locked:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 akce:'M3 7a9 4 0 1 0 18 0 9 4 0 1 0-18 0M3 7v5a9 4 0 0 0 18 0V7M3 12v5a9 4 0 0 0 18 0v-5',
 power:'M12 2l2.5 6L21 6l-3 6 3 6-6.5-2L12 22l-2.5-6L3 18l3-6-3-6 6.5 2z',
 dps:'M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-3 2-6 1-10z',
 radius:'M12 1v5M12 18v5M1 12h5M18 12h5M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
 rate:'M4 5l7 7-7 7M12 5l7 7-7 7',
 burst:'M5 12h.01M12 12h.01M19 12h.01',
 barrage:'M7 2 4 5m4 1-5 5-1 4 4-1 5-5ZM16 1l-3 3m5 0-5 5-1 4 4-1 5-5ZM20 12l-3 3m-3-1-5 5-1 4 4-1 5-5Z',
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
// Introduce at most one new unit per front. Letters are stable IDs in unitsDB order.
const formations='putcimofsybrvkn';
// Reinforcements enter before the final escort. Keep the original order for saved battles.
const reinforcements=[
 'p17 p18','p16 v13p4','u15 v12p7','r16 v11u8','i17 v14r6 u12i9',
 'u21 i16r6 r14u9','m9 i15m5 v12r9','k15 m8r8 k13i7','t11 r15m5 k13t7',
 'c19 i15u8 v15t6','f14 k13i8 t9f8','c20 f14r8 k13t7 c16m6',
 'n13 m12 f14t7 n12m6','i24 c16r8 t13 i17m6','o21 n12o6 t10f9 o16c8',
 'u22 o13f6 k14m6 i17o7','c22 n13t5 f16i9 c17t8','o23 u19n7 f14m8 p17t9',
 'f18 n14o7 t13m6 i19f10 o17c11','c23 n14o8 m14t7 f17c10 o19t10'
];
// Keep both previously published wave orders intact for games already underway.
const lastGuard=[
 'p20 p22','v16 p15v7','u18 v15u7','r19 u13r9','i21 r16i7',
 'u23 r17i8 i22','m11 v19 i18m6','k17 r18 k13m8','t12 k19 r16t8','c22 i20 t14v8',
 'f16 k22 f13t9','c24 f17 k16c9','n16 m13 n15f9','i25 t14 c18i9','o23 n16 o17n10',
 'u24 o19 f17 i18o10','c24 n16 t16 c17f11','o25 u24 f18 o19m9','f20 n18 i24 f18n12','c25 m16 f19 c19o12'
];
const shortRun=run=>!!(run?.wave&&![2,3].includes(run.waveEdition));
const waveSet=(id,run)=>shortRun(run)?fronts[id].original:run?.wave&&run.waveEdition===2?fronts[id].previous:fronts[id].waves;
const fronts=[
 [7, 'p8 p10 p12 p14 p16 p19', [0,1,2,3,4,7,10]],
 [8, 'p10 p11 v9 p13 v13 p12v5 v11p7', [0,1,2,3,5,7,9,10]],
 [10,'p10 u8 v11 u12 p15 v15 u12p6 p13v8'],
 [9, 'p11 r9 u12 r13 v15 p17 r12p6 r14v7'],
 [10,'p11 i10 u13 v14 i15 r15 p18 i12p8 i14r8'],
 [9, 'u11 u13 v14 r14 u20 i16 u22 u16r8s'],
 [10,'p11 i12 m5 v15 m7 r15 p14m5 m9 p10m6s'],
 [9, 'i11 r12 k9 m8 r17 k13 r20 i10r12 k12m6s'],
 [11,'p11 u12 t7 m7 r16 t9 k11t5 t11 u12t8 t10m6s'],
 [10,'u11 i13 c12 v17 i19 c16 u14p8 r11m6 i24 u17t6s'],
 [11,'p11 u10 i15 f9 k11 f12 p16f5 f13 i11f8 f10t5s'],
 [12,'p11 r13 u15 c13 m9 c16 k12t6 c18 r13c9 f12m6 c15t6y'],
 [11,'p11 m7 f10 r15 n9 t11 p12m7 m12 f11t6 m10t6 m10t7y'],
 [12,'i11 u14 i15 v17 t10 i22 r12c8 i23 m11 i15f8 u14t7 i14m7y'],
 [11,'o10 u14 o13 n9 o16 i20 u12o9 o19 f12t6 o14t7 o14c8s'],
 [12,'u12 o12 k12 u18 m9 u23 o14m5 f14 u16o8 o15f7 i15m8 u16o10b'],
 [13,'p12 i14 t8 c15 r13m5 n10 p14t6 c20 t12 p14m8 f14c9 c15t7b'],
 [12,'p12 i14 u16 i18 o17 n11 u15f7 o20 r15t7 c14f8 o14m8 m10f9 p16t8b'],
 [13,'i12 m7 u16 f12 r12t5 o13f7 n11 u14o8 f16 p15t8 o14t8 f12m8 m10t9 i16c12b'],
 [14,'p12 u15 i17 n9 u14t5 o14f7 c19 m12 r16t7 o14m9 f13t8 u17o11 c15t9 m11t9 c14t8syb']
].map(([slots,script,indices],i)=>{
 const parse=line=>line.split(' ').map(spec=>Array.from(spec.matchAll(/([a-z])(\d*)/g),
  ([,key,n])=>Array(Number(n||1)).fill(formations.indexOf(key))).flat());
 const original=parse(script),previous=[...original.slice(0,-1),...parse(reinforcements[i]),original.at(-1)];
 const waves=[...previous.slice(0,-1),...parse(lastGuard[i]),previous.at(-1)];
 return {slots,indices,waves,previous,original}
});
// Stable save IDs, ordered by rank within each branch of the field guide.
const unitClasses=[
 ['Piyade','group',[0,4,3],'#a2dc95'],
 ['Motorlu','rate',[12,13,14],'#dbbd86'],
 ['Zırhlı','shield',[11,5,2],'#8dc7ef'],
 ['Hava','air',[1,7,6],'#bfadff'],
 ['Komutanlar','strong',[8,9,10],'#efb599']
];
const infantry=k=>unitClasses[0][2].includes(k);
const airborne=k=>unitClasses[3][2].includes(k);
const boss=k=>unitClasses[4][2].includes(k);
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
 ['Lejyoner',1,68,1,7,16,18,10,'Kalabalık gruplar hâlinde ilerler. Yıldırım seri atışla etkilidir.'],
 ['Nieuport',.7,114,1,6,17,18,11,'Hızlıdır. Alan hasarından kaçar.'],
 ['Katafrakt',2.1,48,2,12,21,16,11,'Zırhını Fatih deler.'],
 ['Kızıl Er',1.35,76,2,10,18,0,0,'Dayanıklı piyade. Kaleye ulaşırsa 2 can götürür.'],
 ['Stradiot',.88,89,1,8,15,15,10,'Her üç saniyede bir kısa bir hız patlaması yapar.'],
 ['Varyag',1.55,55,2,13,22,15,11,'Canının %35’i kadar ek kalkanla başlar.'],
 ['Zeplin',1.45,59,2,14,20,15,12,'Hasar aldıktan sonra saniyede azami canının %3’ünü yeniler.'],
 ['Sopwith',1.08,103,2,11,19,17,11,'Tuna yavaşlatamaz. Altay durdurur.'],
 ['Konstantin',5,46,4,42,29,16,12,'Yakınındaki birliklere kalkan verir.'],
 ['Doria',5.4,52,4,44,29,16,12,'Yakındaki bir kuleyi 2 sn susturur.'],
 ['Bohemond',5.8,44,4,46,29,16,12,'Yenilince iki Stradiot çıkar.'],
 ['Tabor',.9,81,1,8,20,0,0,'Her virajdan sonra kısa süreliğine %35 hızlanır.'],
 ['Keşif Arabası',.94,83,1,7,18,0,0,'Hızlı ve hafif. Tuna ile yavaşlat.'],
 ['İkmal Kamyonu',1.26,65,1,9,20,0,0,'Motorlu konvoyun ikmal aracı.'],
 ['Zırhlı Kamyon',1.69,54,2,11,22,0,0,'Motorlu birliğin en dayanıklı aracı.']
];
// Icon and value pairs in unitsDB order. The full sentence stays in the accessible label.
const unitTraits=[
 [['group','']],[['air','']],[['shield','']],[['group',''],['heart','−2']],
 [['rate','3 sn']],[['shield','%35']],[['air',''],['repair','%3']],[['air',''],['chill','✕']],
 [['strong',''],['shield','+']],[['strong',''],['mute','2 sn']],[['strong',''],['split','2']],[['turn','%35']],
 [['rate','83']],[['group',''],['rate','65']],[['shield',''],['heart','−2']]
];
function unitBrief(i){
 const [better,worse]=classCounters(i);
 return '<span class="traits">'+unitTraits[i].map(t=>chip(...t)).join('')+'</span>'+
  (better<0?'':'<span class="duel good">'+icon('up')+emblem(better)+'</span>')+
  (worse<0?'':'<span class="duel bad">'+icon('down')+emblem(worse)+'</span>')
}
const perks=[
 {name:'Darphane',stat:'Başlangıç altını',glyph:'coin',value:n=>225+20*n,shade:'#65533b'},
 {name:'Alparslan',stat:'Kule hasarı',glyph:'power',value:n=>'%'+(100+n*5),shade:'#70423a'},
 {name:'Pîrî Reis',stat:'Ek menzil',glyph:'radius',value:n=>'+'+5*n,shade:'#375950'},
 {name:'Uluğ Bey',stat:'Atış hızı',glyph:'rate',value:n=>'%'+(100+2*n),shade:'#385369'},
 {name:'Meteor',stat:'Meteor hasarı',glyph:'blast',value:n=>'%'+(100+10*n),shade:'#824736'}
];
function perkArt(i){
 switch(i){
 case 4:return `<path fill="#a64426" stroke="#4a2722" stroke-width="3" d="M15 46 37 18l-2 10 25-14-8 16 11-5-18 31Z"/>
 <path fill="#efa950" d="m18 44 17-15-3 9 21-16-10 18 9-3-14 17Z"/>
 <circle cx="31" cy="49" r="16" fill="#ed753b" stroke="#ffda87" stroke-width="3"/>
 <path fill="#713e35" d="m19 47 7-10 10 1 7 8-3 11-12 4-9-6Z"/>
 <path fill="#b87550" d="m19 47 7-10 10 1-7 9Zm13 2 9-6-1 12-7 2Z"/>`;
 case 0:return [46,37,28].map(y=>`
  <g transform="translate(0 ${y})">
   <path d="M12 0v8a16 6 0 0 0 32 0V0" fill="#a47741" stroke="#50402e" stroke-width="2"/>
   <path d="M17 3v7m6-6v8" stroke="#d3b477" stroke-width="3"/>
   <ellipse cx="28" cy="0" rx="16" ry="6" fill="#c79b59" stroke="#e0c58e" stroke-width="2.5"/>
  </g>`).join('')+`
  <g class="coinFlip">
   <circle cx="47" cy="44" r="21" fill="#785330" stroke="#4b3828" stroke-width="2"/>
   <circle cx="47" cy="41" r="20" fill="url(#metal0)"/>
   <circle cx="47" cy="41" r="15.5" fill="#bb8440" stroke="#80592e" stroke-width="2"/>
   <path fill="#f0daaa" d="m47 27 4 9 10 1-7.5 7 2 10-8.5-5-9 5 2-10-7-7 10-1Z"/>
  </g>`;
 case 1:return `
  <path d="m13 43 10-18-2 13 6 2-12 13 4-10ZM63 31l-6 10 7 1-13 15 4-11-5-1Z" fill="#b55c42"/>
  <g class="boltJump" stroke-linejoin="round">
   <path d="M39 13 19 45h17l-9 25 35-37H46l12-20Z" fill="#944332" stroke="#502d29" stroke-width="4"/>
   <path d="M37 11 18 42h17l-8 25 34-37H45l12-19Z" fill="#cc7347" stroke="#dea474" stroke-width="2"/>
   <path d="M37 11 18 42l23-6 16-25Z" fill="#ecc290"/>
   <path d="m41 36 20-6-34 37Z" fill="#db9055"/>
   <path d="M37 11 18 42l8-6 14-21 17-4Z" fill="#f0d4ac"/>
  </g>`;
 case 2:return `
  <circle cx="40" cy="39" r="26" fill="#233131" stroke="url(#metal2)" stroke-width="4"/>
  <g stroke="#76bca5" fill="none" stroke-width="1.7" opacity=".68">
   <circle cx="40" cy="39" r="16"/><path d="M40 14v50M15 39h50"/>
  </g>
  <g class="radarSweep">
   <path fill="#329575" d="M40 39V15a24 24 0 0 1 24 24Z"/>
   <path fill="#84ceb1" d="m40 39 21-12 3 12Z"/>
   <path d="M40 39h24" stroke="#c6e1d5" stroke-width="3"/>
  </g>
  <circle cx="40" cy="39" r="4" fill="#d0e5d6"/>
  <circle cx="29" cy="48" r="3.5" fill="#9ad8ba"/>
  <circle cx="52" cy="26" r="4" stroke="#356252" stroke-width="2" fill="#e5ddaf"/>
  <path d="M40 10v8m0 42v8M11 39h8m42 0h8" stroke="#bedacf" stroke-width="3"/>`;
 case 3:return '<g class="iceBloom">'+Array.from({length:6},(_,j)=>`
  <g transform="rotate(${60*j} 40 39)">
   <path d="M40 9 45 17 43 21 51 18 50 24 43 28 43 36H37V28L30 24 29 18 37 21 35 17Z" fill="#73a6c6"/>
   <path d="M40 9v26h-3v-7l-7-4-1-6 8 4-2-5Z" fill="#c5dce3"/>
  </g>`).join('')+`
  <path d="m40 28 10 6v11l-10 6-10-6V34Z" fill="#467fa6" stroke="#b9d3dd" stroke-width="3"/>
  <path d="m40 32 6 7-6 7-6-7Z" fill="#d3e6ed"/></g>`
 }
}
function perkBadge(i,n){
 const shade=perks[i].shade;
 return `<svg class="perkBadge" viewBox="0 0 80 80" aria-hidden="true">
 <defs>
  <linearGradient id="metal${i}" x2="28%" y2="100%">
   <stop stop-color="#b7b4ac"/><stop offset=".32" stop-color="currentColor"/>
   <stop offset=".57" stop-color="${shade}"/><stop offset=".84" stop-color="currentColor"/><stop offset="1" stop-color="#928f86"/>
  </linearGradient>
  <radialGradient id="well${i}"><stop stop-color="${shade}"/><stop offset="1" stop-color="#252627"/></radialGradient>
 </defs>
 <path d="M40 1 72 13 77 35Q76 64 40 79 4 64 3 35L8 13Z" fill="url(#metal${i})" stroke="#21201e" stroke-width="2"/>
 <path d="M40 7 68 17 71 36Q70 60 40 73 10 60 9 36L12 17Z" fill="url(#well${i})" stroke="#222321" stroke-width="2"/>
 <path d="M13 37 16 19 40 10 64 19 67 37 40 27Z" fill="#fff" opacity=".055"/>
 ${perkArt(i)}
 ${n===5?'<path d="m24 62 10 4 6-7 6 7 10-4-4 10-12 6-12-6Z" fill="#c7a15c" stroke="#5d472b" stroke-width="1.5"/><path d="m40 63 4 6-4 5-4-5Z" fill="#e7d19a"/>':''}
 </svg>`
}
const tactics=[
 [['Surre','Kırılan her sandıktan 4 ek altın',()=>chip('chest','')+chip('coin','+4')],['Menzilhane','Erken çağrıya 10 ek altın',()=>chip('early','')+chip('coin','+10')]],
 [['Turan','Tam canlı hedefe ilk vuruş %30 güçlü',()=>chip('heart','%100')+chip('power','+%30')],['Hilal','Son %25 canda vuruşlar %30 güçlü',()=>chip('heart','%25')+chip('power','+%30')]],
 [['Hürkuş','Fatih patlaması havayı da vurur',()=>emblem(2)+chip('blast','')+icon('to')+chip('air','')],['Şahi','Yıldırım zırhlılara tam hasar verir',()=>emblem(0)+chip('crack','')]],
 [['Taarruz','Altay sürerken %25 ek kule hasarı',()=>chip('chill','')+chip('power','+%25')],['Sakarya','Altay bitince yerde 2 sn %50 yavaşlama',()=>chip('chill','')+icon('to')+chip('slow','%50 · 2 sn')]]
];
function loadTactics(){
 let saved;
 try{saved=JSON.parse(campaignStore.getItem('kh-tactics-v1'))}catch{}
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
  const extra=tactics[i]?.find((_,side)=>tacticLevel(i,side)===j+1);
  progressStep(box,j,n,value(j+1),extra?'<span class="traits" role="img" aria-label="'+extra[1]+'">'+extra[2]()+'</span>':'',perkPrices[j]+' ★');
  if(extra)box.children[j].title=extra[0]+' · '+extra[1]
 }
 advance.hidden=n===5;
 advance.disabled=n===5||left<perkPrices[n];
 advance.innerHTML=icon('up')+(perkPrices[n]||0)+' ★';advance.setAttribute('aria-label','Yükselt, '+(perkPrices[n]||0)+' yıldız');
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
  '<span class="perkPrice">'+(max?'✓ MAX':(perkPrices[n]||0)+' ★')+'</span>'
}
function syncPerk(card,i,left){
 const n=levels[i],max=n===5;
 card.disabled=max||left<perkPrices[n];
 card.className=max?'mastered':left<perkPrices[n]?'locked':'ready';
 card.setAttribute('aria-label',perks[i].name+' '+n+'/5, '+perks[i].stat+' '+perks[i].value(n)+(max?', tam seviye':', sonraki '+perks[i].value(n+1)+', '+(perkPrices[n]||0)+' yıldız'))
}
function loadLevels(){
 try{
  const a=JSON.parse(campaignStore.getItem('kh-perks'));
  if(Array.isArray(a)&&[4,5].includes(a.length)&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=5))return perks.map((_,i)=>a[i]||0)
 }catch{}
 return perks.map(()=>0)
}
let levels=loadLevels();
// Five full paths share the existing sixty campaign stars.
const perkPrices=[1,2,2,3,4];
const starsUsed=()=>levels.reduce((sum,n)=>sum+perkPrices.slice(0,n).reduce((a,b)=>a+b,0),0);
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
const legacyCapacity=stars=>Math.min(12,1+Math.floor(stars/5));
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
const armoryKey='kh-armory-v1',prices=[60,100,150];
const rewardFor=(id,stars)=>45+id*2+5*stars;
const rankCosts=[0,60,100];
const storeItems={
 kh_bronze:{usd:'1.99',flag:'plated',label:'Bronz kaplama',bonus:15},
 kh_gold:{usd:'2.99',flag:'gold',label:'Altın kaplama',bonus:22},
 kh_gold_upgrade:{usd:'1.00',flag:'upgrade',label:'Altına yükselt'},
 kh_ad_free:{usd:'1.00',flag:'adFree',label:'Reklamsız oyun',reward:15,limit:5},
 kh_akce_300:{amount:300,usd:'0.99'},
 kh_akce_1000:{amount:1000,usd:'2.99'},kh_akce_2000:{amount:2000,usd:'4.99'}
};
let storeWallet={paid:0,plated:false,gold:false,upgrade:false,goldOn:false,adFree:false,claimDay:0,claims:0,legacy:false,receipts:[]};
function dailyReward(now=new Date()){
 const day=now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate();
 const {limit,reward}=storeItems.kh_ad_free;
 // A backwards clock change cannot refill the same day's allowance.
 const used=day>storeWallet.claimDay?0:storeWallet.claims;
 return {day:Math.max(day,storeWallet.claimDay),used,left:storeWallet.adFree?limit-used:0,reward,limit}
}
function collectDailyReward(){
 const {day,used,left,reward}=dailyReward();
 if(orhunTrial||left<=0)return false;
 // A failed write must neither spend a claim nor grant currency.
 return commitArmory(akce+reward,weaponPicks,invested,racks,bronze,{...storeWallet,claimDay:day,claims:used+1})
}
let bronze='locked';
const ownsGold=(w=storeWallet)=>w.gold||(w.plated&&w.upgrade);
const activeFinish=()=>storeWallet.goldOn?'kh_gold':bronze==='on'?'kh_bronze':'';
function switchFinish(id){
 if(id==='kh_gold'){
  if(!ownsGold())return false;
  return commitArmory(akce,weaponPicks,invested,racks,'off',{...storeWallet,goldOn:!storeWallet.goldOn})
 }
 if(id!=='kh_bronze'||bronze==='locked')return false;
 return commitArmory(akce,weaponPicks,invested,racks,bronze==='on'?'off':'on',{...storeWallet,goldOn:false})
}
function setStoreOwnership(id,owned){
 const flag=storeItems[id]?.flag;
 if(!flag)return false;
 if(storeWallet[flag]===owned)return true;
 const next={...storeWallet,[flag]:owned};
 if(id==='kh_ad_free')return commitArmory(akce,weaponPicks,invested,racks,bronze,next);
 const hasBronze=next.plated||next.gold||next.legacy;
 // Play may restore the upgrade before the base product. Never add their damage.
 const wasGold=ownsGold(),hasGold=ownsGold(next);
 next.goldOn=hasGold&&(!wasGold||storeWallet.goldOn);
 const equip=!next.goldOn&&(bronze==='on'||bronze==='locked'||storeWallet.goldOn);
 const finish=hasBronze?(equip?'on':'off'):'locked';
 return commitArmory(akce,weaponPicks,invested,racks,finish,next)
}
let akce=0,invested=[0,0,0,0];
const newRack=()=>({rank:1,floor:1,slots:[],free:0});
let racks=weaponTrees.map(newRack);
let weaponPicks=weaponTrees.map(()=>[]);
// Family research has three parts. In-battle stat points remain independent.
const researchKeys=['radius','rate','power'];
const specialKey=k=>['burst','chill','blast','flight'][k];
const researchKey=(k,key)=>key===specialKey(k)?'power':key;
const partBonuses=(k,key)=>key==='power'?['power',specialKey(k)]:[key];
const rawRank=(k,row,i)=>statCount(k,row.slice(0,i+1),statKey(k,row[i],i,false),false);
const slotRank=(k,i)=>racks[k].slots[i]||rawRank(k,weaponPicks[k],i);
// Campaign access persists on replays. Keep previously purchased equipment usable.
const weaponFront=[1,2,3,4];
function weaponOpen(k){
 return k===0||lastUnlocked()+1>=weaponFront[k]||racks[k].rank>1||weaponPicks[k].length>0
}
function partOwned(k,key,rank){
 return weaponPicks[k].some((token,i)=>researchKey(k,statKey(k,token,i,false))===key&&slotRank(k,i)===rank)
}
function researchCount(k,key){
 return [1,2,3].filter(rank=>partOwned(k,key,rank)).length
}
// Preserve legacy numeric bonus values and their order. Each barrel supplies both
// effects once, even when an older save contains two purchases for this rank.
function partsFor(k,rank){
 const row=weaponPicks[k],list=[],barrels=[0,0,0,0];
 row.forEach((token,i)=>{
  if(racks[k].slots[i]>rank)return;
  list.push(token);
  const key=statKey(k,token,i,false);
  if(key==='power'||key===specialKey(k))barrels[slotRank(k,i)]|=key==='power'?1:2
 });
 for(const pair of barrels){
  if(pair===1)list.push(specialKey(k));
  if(pair===2)list.push('power')
 }
 return list
}
// Fill the first gap in each rank. Legacy purchases beyond a gap stay equipped.
function nextRankPart(k,rank){
 if(rank>racks[k].rank)return null;
 return researchKeys.find(key=>!partOwned(k,key,rank))??null
}
function nextPart(k,key){
 for(let rank=1;rank<=racks[k].rank;rank++)if(nextRankPart(k,rank)===key)return rank;
 return 0
}
function commitArmory(balance,picks=weaponPicks,spent=invested,gear=racks,finish=bronze,wallet=storeWallet){
 if(!Number.isSafeInteger(balance)||balance<0)return false;
 // Spend earned currency first. A credited transaction and its receipt must persist together.
 const next={...wallet,paid:Math.min(wallet.paid,balance)};
 try{campaignStore.setItem(armoryKey,JSON.stringify({balance,picks,spent,gear,finish,storeWallet:next}))}catch{return false}
 storeWallet=next;
 bronze=finish;akce=balance;weaponPicks=picks;invested=spent;racks=gear;return true
}
function applyPlayOrder(id,receipt,quantity){
 if(orhunTrial||!Object.hasOwn(storeItems,id))return false;
 if(storeItems[id].flag)return setStoreOwnership(id,true);
 if(!/^[a-f0-9]{64}$/.test(receipt)||!Number.isSafeInteger(quantity)||quantity<1)return false;
 if(storeWallet.receipts.includes(receipt))return true;
 const credit=storeItems[id].amount*quantity;
 return commitArmory(akce+credit,weaponPicks,invested,racks,bronze,
  {...storeWallet,paid:storeWallet.paid+credit,receipts:[...storeWallet.receipts,receipt]})
}
function buyWeaponStep(k,rank,key=null){
 const rack=racks[k];
 if(!rack||!weaponOpen(k)||![1,2,3].includes(rank))return false;
 if(key===null){
  if(rank!==rack.rank+1)return false
 }else if(key!==nextRankPart(k,rank))return false;
 const cost=(key===null?rankCosts:prices)[rank-1];
 if(akce<cost)return false;
 const updated=key===null?{...rack,rank}:{...rack,slots:rack.slots.concat(rank)};
 const picks=weaponPicks.map((row,i)=>i===k&&key!==null?row.concat(key):row);
 return commitArmory(akce-cost,picks,invested.map((n,i)=>i===k?n+cost:n),racks.map((r,i)=>i===k?updated:r))
}
function rackTotal(k,row,rack){
 const used=new Set();
 let total=rankCosts.slice(rack.floor,rack.rank).reduce((a,b)=>a+b,0);
 row.forEach((token,i)=>{
  const rank=rack.slots[i]||rawRank(k,row,i);
  const part=researchKey(k,statKey(k,token,i,false))+rank;
  if(i>=rack.free&&!used.has(part))total+=prices[rank-1];
  used.add(part)
 });
 return total
}
function restoreRack(k,row,data){
 const saved=data?.gear?.[k],spent=data?.spent?.[k];
 if(saved&&[1,2,3].includes(saved.rank)&&[1,2,3].includes(saved.floor)&&saved.floor<=saved.rank&&
    Number.isInteger(saved.free)&&saved.free>=0&&saved.free<=row.length&&
    Array.isArray(saved.slots)&&saved.slots.length===row.length){
  const used=new Set();
  let paid=rankCosts.slice(saved.floor,saved.rank).reduce((sum,n)=>sum+n,0);
  const valid=saved.slots.every((v,i)=>{
   if(!Number.isInteger(v)||v<0||v>saved.rank||i<saved.free&&v!==0)return false;
   const key=statKey(k,row[i],i,false);
   const rank=v||statCount(k,row.slice(0,i+1),key,false);
   if(rank>saved.rank||used.has(key+rank))return false;
   used.add(key+rank);
   if(i>=saved.free)paid+=prices[rank-1];
   return true
  });
  if(valid&&(spent===paid||spent===rackTotal(k,row,saved))){
   invested[k]=spent;
   return saved
  }
 }
 // Existing purchases occupied successive rows of the old tree.
 const floor=Math.max(1,...Object.keys(statSteps[k]).map(key=>statCount(k,row,key,false)));
 invested[k]=Number.isSafeInteger(spent)&&spent>0&&spent<=row.length*150?spent:0;
 let budget=invested[k],free=row.length;
 while(free&&budget>0){
  const key=statKey(k,row[free-1],free-1,false);
  budget-=prices[statCount(k,row.slice(0,free),key,false)-1];free--
 }
 if(budget!==0){free=row.length;invested[k]=0}
 return {rank:floor,floor,slots:row.map(()=>0),free}
}
function loadWeaponPicks(){
 let saved,data;
 try{data=JSON.parse(campaignStore.getItem(armoryKey))}catch{}
 if(!data||!Number.isSafeInteger(data.balance)||data.balance<0||!Array.isArray(data.picks))data=null;
 akce=data?.balance||0;
 const wallet=data?.storeWallet;
 bronze=['on','off'].includes(data?.finish)?data.finish:'locked';
 storeWallet={paid:Number.isSafeInteger(wallet?.paid)?Math.min(akce,Math.max(0,wallet.paid)):0,
  plated:wallet?.plated===true,gold:wallet?.gold===true,upgrade:wallet?.upgrade===true,adFree:wallet?.adFree===true,
  claimDay:Number.isSafeInteger(wallet?.claimDay)?wallet.claimDay:0,
  claims:Number.isInteger(wallet?.claims)?Math.min(storeItems.kh_ad_free.limit,Math.max(0,wallet.claims)):0,
  legacy:wallet?.legacy===true||(bronze!=='locked'&&!wallet?.plated&&!wallet?.gold),
  receipts:Array.isArray(wallet?.receipts)?wallet.receipts:[]};
 storeWallet.goldOn=ownsGold()&&wallet?.goldOn===true;
 if(storeWallet.goldOn)bronze='off';
 if(!data)try{saved=JSON.parse(campaignStore.getItem(weaponKey)??campaignStore.getItem('kh-weapon-trees-v1'))}catch{}
 const cap=data?12:legacyCapacity(starsTotal());
 const rows=weaponTrees.map((_,k)=>validPicks(k,data?data.picks[k]:Array.isArray(saved)&&saved[k],cap));
 racks=rows.map((row,k)=>restoreRack(k,row,data));
 // Credit a duplicate legacy purchase once. The next save stores the new net cost.
 rows.forEach((row,k)=>{
  const total=rackTotal(k,row,racks[k]);
  if(total<invested[k]){akce+=invested[k]-total;invested[k]=total}
 });
 return rows
}
function syncWeaponCard(k){
 const b=$('weaponList').children[k],name=types[k][0],color=towerLights[k];
 const counts=researchKeys.map(key=>researchCount(k,key));
 b.style.setProperty?.('--tone',color);
 const paths=counts.map(count=>'<i style="--fill:'+count*100/3+'%"></i>').join('');
 b.innerHTML=emblem(k)+'<span class="familyName">'+name+'</span><span class="skillBalance">'+paths+'</span>';
 const locked=!weaponOpen(k);
 b.classList?.toggle('sealed',locked);
 if(locked)b.innerHTML+='<b class="unseal">'+icon('locked')+' '+weaponFront[k]+'</b>';
 b.setAttribute('aria-label',locked?name+' · '+weaponFront[k]+'. bölümde açılır':name+' gelişimi · '+counts.reduce((sum,n)=>sum+n,0)+'/9')
}
function armoryHeading(){
 $('shelfTitle').innerHTML=icon('up')+'Silahlar <b>'+icon('akce')+akce+' Akçe</b>'
}
function renderWeapons(){
 armoryHeading();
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
function statPanel(k){
 const picks=weaponPicks[k],left=akce;
 const box=$('weaponRows'),points=$('weaponStars'),root=$('weaponRoot');
 const preview=list=>stats({type:k,level:1},list,true);
 const current=preview(partsFor(k,3)),keys=researchKeys;
 const countFor=key=>researchCount(k,key);
 $('weaponTree').style.setProperty?.('--tone',towerLights[k]);
 // Each path ends at the centre of its stat row.
 const paths=[],lit=[];
 keys.forEach((key,i)=>{
  const y=(i+.5)*100/keys.length;
  const path='M45 50H76V'+y+'H100';
  // Draw powered lines last so a shared section always stays lit.
  (countFor(key)?lit:paths).push(path)
 });
 root.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+paths.join('')+'"/><path class="lit" d="'+lit.join('')+'"/></svg><span>'+emblem(k,false,1,towerKit(k,1).modules)+'</span>';
 function apply(key){
  if(weaponPicks[k]!==picks)return;
  if(!buyWeaponStep(k,nextPart(k,key),key)){$('weaponTip').textContent='Kaydedilemedi';effect('deny');return}
  syncWeaponCard(k);armoryHeading();updateBrief();statPanel(k);
  effect('perk');glint(points,types[k][1])
 }
 points.innerHTML=icon('akce')+left;points.setAttribute('aria-label',left+' Akçe');
 $('weaponTip').textContent='';
 box.replaceChildren();
 for(const key of keys){
  const count=countFor(key),max=count===3;
  const row=document.createElement('button'),next=partsFor(k,3).concat(partBonuses(k,key));
  const after=max?'':statValue(preview(next),key);
  const price=prices[nextPart(k,key)-1],available=weaponOpen(k)&&!max&&Number.isFinite(price)&&left>=price;
  const slots=[0,1,2].map(i=>'<i class="'+(i<count?'filled':i===count&&available?'available':'')+'"></i>').join('');
  row.disabled=!available;
  if(max)row.className='complete';
  row.innerHTML='<strong>'+icon(key)+'<span>'+statLabels[key]+'</span></strong><span class="statTrack">'+slots+'</span><span class="statValue">'+statValue(current,key)+
    (max?'':' <em>→ '+after+'</em>')+'</span><b>'+(max?icon('check'):price?price+icon('akce'):'🔒')+'</b>';
  row.setAttribute('aria-label',statLabels[key]+', '+count+'/3, '+statValue(current,key)+(max?', tam seviye':!price?', kilitli':', sonraki '+after+', '+price+' Akçe'));
  row.onclick=()=>{if(!row.disabled)apply(key)};
  box.append(row)
 }
}
function openWeaponTree(k){
 const dialog=$('weaponTree');
 $('weaponTitle').textContent=types[k][0];
 statPanel(k);effect('page');dialog.showModal()
}
function showBalance(left){
 const balance=$('notice');
 balance.className='shopBalance';
 balance.innerHTML='<strong>'+icon('shield')+'Genel</strong><b>'+left+' ★</b>';
 balance.setAttribute('aria-label',left+' yıldız kullanılabilir, '+starsUsed()+' yıldız harcandı')
}
function buy(i){
 const price=perkPrices[levels[i]];
 if(!price||price>starsTotal()-starsUsed())return;
 levels[i]++;
 try{campaignStore.setItem('kh-perks',JSON.stringify(levels))}
 catch{levels[i]--;$('notice').className='';$('notice').textContent='Yükseltme kaydedilemedi.';return}
 const left=starsTotal()-starsUsed(),cards=$('grid').children;
 effect('upgrade');
 const card=cards[i];
 card.innerHTML=perkContent(i);
 perks.forEach((_,j)=>syncPerk(cards[j],j,left));
 card.className+=' bought';
 syncWallet(left);
 updateBrief();showBalance(left);
 shower(card.querySelector?.('.perkBadge')||card,levels[i]===5?22:10);
 glint($('notice'));receipt(perks[i].name+' · '+levels[i]+'/5');return true
}
let picked=0,page=0,home=true;
function readRun(i){
 try{return JSON.parse(campaignStore.getItem('kh-save-v1-'+i))}catch{return null}
}
function lastUnlocked(){
 const first=maps.findIndex((_,i)=>!best(i));
 return first<0?maps.length-1:first
}
// Cleared fronts and existing runs can always be replayed or resumed.
// Compare the value of purchased ranks and parts, not the number of clicks.
// Legacy grants count at the base price. A mission never deducts Akçe.
const requiredInvestment=[0,0,0,0,60,120,180,240,300,360,440,520,600,700,800,900,1020,1140,1300,1500];
function weaponInvestment(){
 return racks.reduce((sum,rack,k)=>sum+invested[k]+rack.free*prices[0],0)
}
function needsTraining(id){
 if(!requiredInvestment[id]||best(id)||weaponInvestment()>=requiredInvestment[id])return false;
 return !readRun(id)?.pads?.length
}
function trainingLabel(id){
 return 'Silah yatırımı '+weaponInvestment()+'/'+requiredInvestment[id]
}
function syncStageOptions(){
 const limit=lastUnlocked();
 for(const [i,option] of Array.from($('map').options||[]).entries()){
  option.disabled=i>limit||needsTraining(i);
  const compact=typeof window!=='undefined'&&Math.max(innerWidth,innerHeight)<=660;
   option.textContent=(option.disabled?'🔒 ':'')+(compact?maps[i][0]:(i+1)+' · '+maps[i][0]);
   option.title=frontLabel(i)
 }
 return limit
}
function goHome(){
 if(orhunTrial&&!home){
  const url=new URL(location.href);
  url.searchParams.delete('pilot');
  location.replace(url.href);return
 }
 if(!home){save();paused=true;quietVoices('all');effect('back')}
 home=true;page=0;
 let lastId=0;
 try{lastId=Number(campaignStore.getItem('kh-last'))}catch{}
 const limit=syncStageOptions();
 picked=maps[lastId]&&lastId<=limit?lastId:limit;
 if(best(picked)&&!readRun(picked)&&!best(limit))picked=limit;
 $('game').hidden=true;$('home').hidden=false;
 renderMenu()
}
function enter(i){
 if(!maps[i]||i>lastUnlocked())return;
 if(needsTraining(i)){picked=i;page=1;effect('page');renderMenu();return}
 home=false;$('home').hidden=true;$('game').hidden=false;
 $('map').value=i;openMap();effect('start');animateUI(field,[{opacity:.55,filter:'brightness(1.3)'},{opacity:1,filter:'none'}],380)
}
function routeMark(i){
 const road=battleRoad(i,readRun(i)),b=forkFor(i,road),line='M'+road.map(p=>p.join(' ')).join(' L')+(b?' M'+b.u+' '+b.v+' L'+b.x+' '+b.y:'');
 const [x,y]=road.at(-1);
 return '<svg aria-hidden="true" class="routeMark" viewBox="-60 -30 '+(boardWidth(road)+120)+' 680"><path pathLength="1" d="'+line+'"/><circle cx="'+x+'" cy="'+y+'" r="65"/></svg>'
}
function syncWallet(left){
 $('wallet').innerHTML=left+' ★　'+chip('akce',akce);
 $('wallet').setAttribute('aria-label',akce+' Akçe, '+left+' yıldız kullanılabilir, '+starsUsed()+' yıldız harcandı')
}
function updateBrief(){
 const run=readRun(picked),resume=run&&(run.wave||run.pads?.some?.(p=>p.type>=0));
 const locked=needsTraining(picked);
 $('launch').textContent=locked?'Yükselt':resume?'Devam':'Savun';
 $('launch').setAttribute('aria-label',locked?trainingLabel(picked)+' Akçe · Yükselt':$('launch').textContent);
 const count=usesClassic(run)?10:waveSet(picked,run).length;
 const bounty=rewardFor(picked,3),money=resume?run.coins:225+20*levels[0];
 const waves=resume?run.wave+'/'+count:count;
 $('details').innerHTML=chip('wave',waves)+(resume?chip('heart',run.hp):chip('akce','+'+bounty))+chip('coin',money);
 $('details').setAttribute('aria-label',waves+' dalga, '+(resume?run.hp+' can':'En fazla '+bounty+' Akçe')+', '+money+' altın')
}
function frontLabel(i){
 const {place,year,caption}=chronicle[i];
 return place+' · '+year+' · '+caption
}
let guideClass=0,guideTab=0,guideGun=0;
function guideRow(item,art,label,caption,details,extra,rank=''){
 const row=item('<span class="unitRank">'+rank+'</span>'+art+
  '<span class="guideCaption">'+label+'<small>'+caption+'</small></span><small>'+details+'</small>',()=>{
   const open=row.classList.toggle('active');
   row.setAttribute('aria-pressed',String(open));
   row.querySelector('.guideCaption small').textContent=open?extra:caption;
   effect('page')
  });
 row.setAttribute('aria-pressed','false');
 row.title=extra
}
function guideWeapons(item,list){
 $('shelfTitle').textContent='Silahlar';
 types.forEach(([name],k)=>{
  const button=document.createElement('button');
  button.innerHTML=emblem(k);button.title=name;
  button.setAttribute('aria-label',name);button.setAttribute('aria-pressed',String(k===guideGun));
  button.onclick=()=>{guideGun=k;effect('page');renderMenu()};
  list.append(button)
 });
 const k=guideGun,[name,,,,,,note]=types[k];
 const match=unitClasses.map(([group],id)=>[group,classBonus(k,id)]).filter(([,n])=>n)
  .map(([group,n])=>(n>0?'+':'−')+'%15 '+group).join(' · ')||'Normal hasar';
 $('grid').setAttribute('aria-label',name);
 for(let rank=1;rank<=3;rank++){
  const kit=towerKit(k,rank),s=stats({type:k,level:rank},kit.bonuses,true);
  guideRow(item,emblem(k,false,rank,kit.modules),name,note,
   chip('power',s.power)+chip('radius',s.radius)+chip('rate',s.delay.toFixed(2)+' sn'),match,rankName[rank])
 }
}
function guideSupport(item){
 $('grid').setAttribute('aria-label','Destek');
 const badge=g=>'<span class="supportArt">'+icon(g)+'</span>';
 guideRow(item,badge('chill'),'Altay','Altay, birlikleri 3 saniye durdur',chip('rate',(25-2*levels[3])+' sn'),'Uluğ Bey · Altay bekleme süresi');
 guideRow(item,badge('barrage'),'Meteor','Meteor, en yoğun düşman grubuna üç atış',chip('rate',salvoDelay+' sn')+chip('power',perks[4].value(levels[4])),'Genel · Meteor hasarı');
 guideRow(item,badge('power'),'Yıldızlı kare','Yıldızlı kareye dokun. Hasar %20 artar.',chip('power','+%'+boostPercent),'Kule hasarı +%'+boostPercent)
}
function renderGuide(item){
 const list=$('weaponList');
 list.replaceChildren();
 const tabs=$('guideTabs');
 Array.from(tabs.children).forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(i===guideTab));
  b.onclick=()=>{guideTab=i;effect('page');renderMenu()}
 });
 $('grid').className='guide'+['',' guns',' support'][guideTab];
 if(guideTab===1)return guideWeapons(item,list);
 if(guideTab===2)return guideSupport(item);
 $('shelfTitle').innerHTML=icon('group')+'Birlikler';
 unitClasses.forEach(([name,glyph,members,color],index)=>{
  const b=document.createElement('button');
  b.style.setProperty?.('--tone',color);
  b.innerHTML=emblem(members[0],true)+'<span class="familyName">'+name+'</span><span class="classRank">'+icon(glyph)+' I · II · III</span>';
  b.setAttribute('aria-pressed',String(index===guideClass));
  b.onclick=()=>{guideClass=index;effect('page');renderMenu()};
  list.append(b)
 });
 const [label,glyph,members,tone]=unitClasses[guideClass];
 const grid=$('grid');
 grid.style.setProperty?.('--classTone',tone);
 grid.setAttribute('aria-label',label);
 members.forEach((i,index)=>{
  const [name,,,damage,bounty,,,,desc]=unitsDB[i];
  const tip=classCounters(i).map((k,j)=>k<0?'':(j?'−%15 ':'+%15 ')+types[k][0]).filter(Boolean).join(' · ')||'Normal hasar';
  const rank=rankName[index+1];
  const card=item('<span class="unitRank">'+rank+'</span>'+emblem(i,true)+'<span class="unitName">'+name+'</span><small>'+unitBrief(i)+'</small>',()=>{
   const expand=card.className!=='active';
   for(const [idx,b] of Array.from(grid.children).entries()){
    const open=b===card&&expand;
    b.className=open?'active':'';
    b.setAttribute('aria-pressed',String(open));
    const info=b.querySelector?.('small');
    if(info)info.innerHTML=open?desc:unitBrief(members[idx])
   }
   movementSound(i,480,true);
   glint(card)
  });
  card.title=desc;
  card.setAttribute('aria-label',label+' '+rank+' · '+name+' · '+desc+' · '+damage+' can · '+bounty+' altın · '+tip)
 })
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
 $('preview').hidden=page!==0;
 $('guideTabs').hidden=page!==2;
 $('weaponShelf').hidden=page===0||page===2&&guideTab===2;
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
  let el=item(routeMark(i)+'<strong>'+String(i+1).padStart(2,'0')+'</strong><small>'+name+'</small><b>'+'★'.repeat(n)+'<span>'+'☆'.repeat(3-n)+'</span>'+'</b>'+(r?.wave?'<em>Ⅱ</em>':''),()=>{picked=i;renderMenu()},picked===i?'active':'');
  el.style.setProperty?.('--tone',scenes[i][3]);el.style.setProperty?.('--tint',scenes[i][3]+'21');el.setAttribute('aria-pressed',String(picked===i));el.style.borderTopColor=scenes[i][3]+'86';el.title=frontLabel(i);el.setAttribute('aria-label',(i+1)+' '+el.title+' · '+n+' yıldız')
 });
 if(page===1)perks.forEach((_,i)=>syncPerk(item(perkContent(i),()=>buy(i)),i,left));
 if(page===2)renderGuide(item);
 else{
  grid.setAttribute('aria-label',page?'Genel':'Cepheler');
  if(page===1)renderWeapons();else preview(picked)
 }
 if(typeof renderCommand==="function")renderCommand()
}
function previewGates(lane){
 // Mark only the next approach, including when the second entrance is in use.
 const fork=currentFork();
 if(!fork||lane===0||lane===1){
  const branch=fork&&lane===1,offset=branch?fork.offset:0;
  const a=routePoint(offset,branch),b=routePoint(offset+78,branch);
  c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
  oval(0,3,35,35,'#10192166');
  oval(0,0,32,32,'#512a23');ring(0,0,30,'#ffd39a',4);
  for(const x of [-18,-1])poly('#ffb154',x,-16,x+10,-16,x+22,0,x+10,16,x,16,x+11,0);
  c.restore()
 }
 const end=path.at(-1);
 c.save();c.translate(end.x,end.y);c.rotate(garageAngle());
 for(const side of [-1,1]){
  for(const [ink,w] of [['#102e40',12],['#86f7ff',6]]){
   line(-32,side*22,-32,side*44,ink,w);
   line(-32,side*44,-8,side*44,ink,w)
  }
 }
 c.restore()
}
function preview(i){
 const canvas=$('preview'),p=canvas.getContext('2d');
 const prior={map,path,activeRoad,pads,length,back,resources,breakables,classicRun,buildCells,c};
 const run=readRun(i);
 try{
  prepare(i,usesClassic(run),run);terrain();
  // Match the bitmap to the real field, including older 960-wide saves.
  if(canvas.width!==boardWidth())canvas.width=boardWidth();
  canvas.style.aspectRatio=canvas.width+' / '+canvas.height;
  p.save();
  try{
   p.imageSmoothingQuality='high';
   p.drawImage(back,0,0,canvas.width,canvas.height);
   const r=adaptRoad(run);c=p;
   garageDoor(0,false);loadResources(r?.resources,r?.paid,r?.siteVersion);drawResources(true);
   p.save();p.globalAlpha=.7;paintRunLighting(r);p.restore();
   const deployed=[];
   savedSites(r).forEach(({x,y,boost},id)=>{
    const tower=r?.pads?.[id];
    if(types[tower?.type]&&[1,2,3].includes(tower.level)){
     deployed.push({...tower,x,y,boost,angle:Number.isFinite(tower.angle)?tower.angle:0})
    }
   });
   fieldTowers(deployed,null);
   previewGates(r?.active?r.gates?.[0]:((r?.wave||0)+1)%2)
  }finally{p.restore()}
 }finally{({map,path,activeRoad,pads,length,back,resources,breakables,classicRun,buildCells,c}=prior)}
}
function setupMenu(){
 weaponPicks=loadWeaponPicks();
 $('homeBtn').onclick=goHome;
 $('launch').onclick=()=>{if(needsTraining(picked)&&page===1){page=0;renderMenu();return}enter(picked)};
 $('menuSound').onclick=toggleAudio;
 for(let i=0;i<3;i++)$('tab'+i).onclick=()=>{page=i;effect(i?'page':'back');renderMenu();cascade($('grid'))};
 goHome()
}

