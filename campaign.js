'use strict';
// Alternating horizontal and vertical waypoints. The first coordinate is the entry height.
const routes=[
 ['Bakır Sırtı',380,180,110,570,310,365,505],
 ['İkiz Tepeler',120,190,495,390,225,615,505,795,155],
 ['Sarp Liman',495,350,290,115,90,680,465],
 ['Kum Saati',100,565,285,250,500,760,285],
 ['Sisli Bataklık',300,155,88,455,488,715,210],
 ['Taş Köprü',495,230,105,595,307,408,493],
 ['Kartal Yuvası',95,130,400,340,145,560,510,785,235],
 ['Kuru Dere',245,235,90,525,485,735,310],
 ['Göl Kıyısı',130,300,490,595,295,452,93],
 ['Demir Kapı',460,140,215,385,510,640,93,810,345],
 ['Yitik Geçit',86,530,257,150,503,730,320],
 ['Şafak Ovası',500,315,310,135,100,572,457,795,212],
 ['Fırtına Burnu',255,158,513,396,92,615,490,810,180],
 ['Kül Vadisi',90,230,305,440,505,630,90],
 ['Kutup Hattı',465,555,290,150,105,725,340],
 ['Son Siper',125,145,505,400,105,660,510,815,270],
 ['Merkez Üs',505,130,95,536,300,316,505]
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
// Piyade, uçak, tank, komutan, izci, muhafız, onarım, fırtına, siper, yankı, bölücü.
const formations='putcimofsyb';
const fronts=[
 [7, 'p9 p11 u4p9 p10t3 u5p10t3 p12t4c', [0,1,2,3,4,7,10]],
 [8, 'p10 u4p7 p9t4 u7p8 p11t5 u6p9t4 u7p9t5c', [0,1,2,3,5,7,9,10]],
 [10,'p10 p8t3 u6p7 u4p8t3 p12c u9p8 p13t6 u8p9t5c'],
 [9, 'i4p6 i6p6 p10t3 u5i4p6 i8t5 p11t6c u7i6p7 i8p9t5c'],
 [10,'p10 i5p7 u6i7 p10t5 i7p7t3 u7p9c i9t7 u7i6p9 p11st4'],
 [9, 'u5p6 u8i4 i5p8t3 u9p7 u5i6t6 u10p8c i8p8t5 u10sp8t4'],
 [10,'p11 i6p6 p10m3 u6i8 i7p6m4 p12m6 u8p8t4 i8m6t6 p12sm6t5'],
 [9, 'i5p6 i7p6 p8m5 u5p8t3 i9p8 i7m6t5 p13t6c u8i8m6 i10sp7m6'],
 [11,'p11 u5p7 p10t4 m5t6 i9p8 u7i6m5 p11m6t3 i10p10c u9p8t6 p10sm7t7'],
 [10,'u6p5 u7i6 i9p6 u8p9 p10m6 u12i6 u7p9t5c i9m7t5 u10i8p6 u10yp9t6'],
 [11,'p11 p10o3 i8p7 u7p6o3 p10m4t3 i8o6t5 u8p9m4 i9p7o6c p10o7t6 i8so8t9'],
 [12,'u5p6 i6p7 u8p7 i5p8o4 p10m5t3 u9i7o4 i8p10t4 u10m7t5c p12o7t5 i10p8m7 u10yo8t8'],
 [11,'p11 p9m4 p10o5 u6p8t3 i8m6o4 p9m6t5 p10so6t5 u8m7o7 i8p8o8 m9o8t8 p10ym8t8'],
 [12,'i6p5 u7p7 i9p6 p11t6 i8m5o6 u9p7m4 i8p8t6c u8i8o7 p12m7t5 i10sp9o6 u10o9t7 p12bt8m6'],
 [11,'f4p7 u7p7 f5i9 p11m6 f7p8t4 i10p10 u8f7m7 f8p9o6 i9ym8t7 u10f8t8 f9bp10t7'],
 [12,'u6p6 f6p7 u8i7 f7p10 i9m6t4 u9f7o5 f8p9m5c i10p8o6 u10f8t6 p12so7m6 f10i10m6 u10yf9t8'],
 [13,'p12 i6p8 p10t6 p10m7 i8p7o5 u7m7t7 i9p9t5c p12m6o6 i10so8t7 p11m8t7 u9i9o9 p12bm8t8'],
 [12,'p12 i6p8 u7p9 i9p9 f6p9t4 p11m6t4 u9i8o6 f9p8m7 i10p8t7c u9yo8t9 f10i9m8 p12m8o8 i11bp10t8'],
 [13,'i6p6 p10m4 u8p8 p10o8 i9m6t5 f8p8o6 p10sm7t6 u9f8m7 i10p9o7 p11yo8t8 f9m9t9 u10i10o8 p12bm8t9 i11p10m8c'],
 [14,'p12 u7p8 i9p8 p11m7 u8p8t5 f8i8o6 p11sm7t6 u9m8t8 i10p9o7 f9ym9t9 p12o9t7 u10f9m9 i11bo9t9 p12m9t9c f8sp8yo7bt7']
].map(([slots,script,indices])=>({
 slots,indices,waves:script.split(' ').map(spec=>Array.from(spec.matchAll(/([a-z])(\d*)/g),
  ([,key,n])=>Array(Number(n||1)).fill(formations.indexOf(key))).flat())
}));
const boss=k=>k===3||k>=8;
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
 ['Piyade',1,68,1,7,16,18,10,'Kalabalık gruplar hâlinde ilerler. Kor alan hasarı verir.'],
 ['Uçak',.7,114,1,6,17,18,11,'Hızlıdır. Alan hasarından kaçar.'],
 ['Tank',2.1,48,2,12,21,16,11,'Zırhını Kor deler.'],
 ['Komutan',6,40,5,45,29,16,12,'Üsse ulaşırsa 5 can götürür.'],
 ['İzci',.78,89,1,8,15,15,10,'Her üç saniyede bir kısa bir hız patlaması yapar.'],
 ['Muhafız',1.55,55,2,13,22,15,11,'Canının %35’i kadar ek kalkanla başlar.'],
 ['Onarım aracı',1.45,59,2,14,20,15,12,'Hasar aldıktan sonra saniyede azami canının %3’ünü yeniler.'],
 ['Fırtına',1.08,103,2,11,19,17,11,'Kırağı yavaşlatamaz. Buzul durdurur.'],
 ['Siper',5,46,4,42,29,16,12,'Yakınındaki birliklere kalkan verir.'],
 ['Yankı',5.4,52,4,44,29,16,12,'Yakındaki bir kuleyi 2 sn susturur.'],
 ['Bölücü',5.8,44,4,46,29,16,12,'Yenilince iki İzci çıkar.']
];
const perks=[
 {name:'İkmal',stat:'Başlangıç altını',value:n=>225+20*n,shade:'#823705'},
 {name:'Güç',stat:'Kule hasarı',value:n=>'%'+(100+n*5),shade:'#991b13'},
 {name:'Gözcü',stat:'Ek menzil',value:n=>'+'+5*n,shade:'#006146'},
 {name:'Soğutma',stat:'Buzul aralığı',value:n=>(25-2*n)+' sn',shade:'#1349a0'}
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
 [['Define','Kırılan her sandıktan 4 ek altın'],['Acele','Erken çağrıya 10 ek altın']],
 [['Pusu','Tam canlı hedefe ilk vuruş %30 güçlü'],['İnfaz','Son %25 canda vuruşlar %30 güçlü']],
 [['Uçaksavar','Kor patlaması havayı da vurur'],['Delici','Tüm kuleler zırhı deler']],
 [['Çatlak','Buzul sürerken %25 ek kule hasarı'],['Ayaz','Buzul bitince yerde 2 sn %50 yavaşlama']]
];
function loadTactics(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem('kh-tactics-v1'))}catch{}
 return tactics.map((_,i)=>[0,1].includes(saved?.[i])?saved[i]:null)
}
const loadout=loadTactics();
const tactic=(i,j)=>!classicRun&&levels[i]>0&&loadout[i]===j;
function openPerk(i){
 effect('page');
 const n=levels[i],left=starsTotal()-starsUsed(),dialog=$('perkDialog'),options=$('perkOptions'),advance=$('perkAdvance');
 const {name,stat,value}=perks[i];
 $('perkTitle').textContent=name+' · '+n+'/5';
 $('perkStatus').textContent=n?'Taktik seç · Ücretsiz değiştir':left?'1 ★ ile birini aç · Sonra ücretsiz değiştir':'İlk seçim için 1 ★ gerekiyor';
 $('perkPower').textContent=stat+' '+value(n)+(n<5?' → '+value(n+1):'');
 options.replaceChildren();
 tactics[i].forEach(([label,effectText],j)=>{
  const button=document.createElement('button'),current=n>0&&loadout[i]===j;
  button.innerHTML='<strong>'+(current?'✓ ':'')+label+'</strong><span>'+effectText+'</span>';
  button.setAttribute('aria-pressed',String(current));
  button.disabled=!n&&left<1;
  button.onclick=()=>{
   try{localStorage.setItem('kh-tactics-v1',JSON.stringify(loadout.map((v,k)=>i===k?j:v)))}
   catch{$('perkStatus').textContent='Taktik kaydedilemedi';return}
   if(!n&&!buy(i)){$('perkStatus').textContent='Yükseltme kaydedilemedi';return}
   loadout[i]=j;
   const card=$('grid').children[i];
   card.innerHTML=perkContent(i);syncPerk(card,i,starsTotal()-starsUsed());
   dialog.close();if(n)effect('perk');glint(card);
   if(n)receipt(label+' etkin')
  };
  options.append(button)
 });
 advance.hidden=!n||n===5;
 advance.disabled=n===5||left<n+1;
 advance.textContent='Yükselt · '+(n+1)+' ★';
 advance.onclick=()=>{if(buy(i))dialog.close()};
 dialog.showModal()
}
function perkContent(i){
 const {name,stat,value}=perks[i],n=levels[i],max=n===5;
 const slots=Array.from({length:5},(_,j)=>'<i class="'+(j<n?'filled':'')+'"></i>').join('');
 return perkBadge(i,n)+
  '<span class="perkInfo"><strong>'+name+'</strong><span class="perkLevel">'+n+'/5</span>'+
  '<span class="perkStat">'+(n&&tactics[i][loadout[i]]?.[0]||stat)+' <span>'+value(n)+'</span>'+(max?'':' <em>→ '+value(n+1)+'</em>')+'</span>'+
  '<span class="perkTrack">'+slots+'</span></span>'+
  '<span class="perkPrice">'+(max?'✓ MAX':(n+1)+' ★')+'</span>'
}
function syncPerk(card,i,left){
 const n=levels[i],max=n===5;
 card.disabled=false;
 card.className=max?'mastered':n===0&&!left?'locked':'ready';
 card.setAttribute('aria-label',perks[i].name+' '+n+'/5, '+(tactics[i][loadout[i]]?.[0]||'Taktik seç')+', '+perks[i].stat+' '+perks[i].value(n)+(max?', tam seviye':', sonraki '+perks[i].value(n+1)+', '+(n+1)+' yıldız'))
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
function showBalance(left){
 const balance=$('notice');
 balance.className='shopBalance';
 balance.innerHTML='<span>'+starsUsed()+' ★ harcandı</span><strong>Kullanılabilir <b>'+left+' ★</b></strong>'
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
 $('wallet').textContent=left+' ★ kullanılabilir · '+starsUsed()+' ★ harcandı';
 updateBrief();showBalance(left);
 shower(card.querySelector?.('.perkBadge')||card,price===5?22:10);
 glint($('notice'));receipt(price+' yıldız harcandı · Kalan '+left);return true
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
   option.textContent=(i>limit?'🔒 ':'')+(compact?'Cephe '+(i+1):(i+1)+' · '+maps[i][0])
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
function updateBrief(){
 const run=readRun(picked),resume=run&&(run.wave||run.pads?.some?.(p=>p.type>=0));
 $('launch').textContent=resume?'Devam et':'Hattı savun';
 const count=usesClassic(run)?10:fronts[picked].waves.length;
 $('details').textContent=resume?'Dalga '+run.wave+'/'+count+'  ·  '+run.hp+' can  ·  '+run.coins+' altın':count+' dalga  ·  '+(usesClassic(run)?12:fronts[picked].slots)+' yuva  ·  '+(225+20*levels[0])+' altın';
}
function renderMenu(){
 let total=starsTotal(),left=total-starsUsed(),cleared=maps.filter((_,i)=>best(i)).length;
 $('progress').textContent=cleared+' / 20 cephe  ·  '+total+' / 60 ★';
 $('wallet').textContent=left+' ★ kullanılabilir · '+starsUsed()+' ★ harcandı';
 $('progressBar').style.width=cleared*5+'%';
 $('menuSound').textContent=muted?'Ses kapalı':'Ses açık';
 $('menuName').textContent=(nightStage(picked)?'☾ ':'')+maps[picked][0];
 $('episode').textContent='CEPHE '+String(picked+1).padStart(2,'0')+'   /   20';
 updateBrief();
 $('wallet').hidden=page===1;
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
   card.disabled=true;card.setAttribute('aria-label',(i+1)+' '+name+' · Kilitli');
   return
  }
  let n=best(i),r=readRun(i);
  let el=item(routeMark(i)+'<strong>'+String(i+1).padStart(2,'0')+'</strong><small>'+name+'</small><b>'+'★'.repeat(n)+'<span>'+'☆'.repeat(3-n)+'</span>'+'</b>'+(r?.wave?'<em>Ⅱ</em>':''),()=>{picked=i;effect('pin');renderMenu();animateUI($('preview'),[{opacity:.62,filter:'brightness(1.4)'},{opacity:1,filter:'none'}]);glint($('menuName'))},picked===i?'active':'');
  el.style.setProperty?.('--tone',scenes[i][3]);el.style.setProperty?.('--tint',scenes[i][3]+'21');el.setAttribute('aria-pressed',String(picked===i));el.style.borderTopColor=scenes[i][3]+'86';el.setAttribute('aria-label',(i+1)+' '+name+' · '+n+' yıldız')
 });
 if(page===1)perks.forEach((_,i)=>syncPerk(item(perkContent(i),()=>openPerk(i)),i,left));
 if(page===2)unitsDB.forEach(([name,,,,,,,,desc],i)=>{
  const tip='+%15 '+types[matchup.findIndex(row=>row[i]>0)][0]+' · −%15 '+types[matchup.findIndex(row=>row[i]<0)][0];
  const role=(boss(i)?'Patron · ':'')+(airborne(i)?'Hava':armored(i)?'Zırhlı':'Kara');
  const card=item(emblem(i,true)+'<span>'+(i===6?'Onarım<span class="longLabel"> aracı</span>':name)+'</span><small>'+role+' · '+desc+'</small>',()=>{
   const compact=Math.min(innerWidth,innerHeight)<=680||Math.max(innerWidth,innerHeight)<=1050;
   const short=['Kalabalık grup','Hava · Kor alanından kaçar','Zırhlı · Kor deler','Patron · 5 can','3 sn’de bir hızlanır','Zırhlı · %35 kalkan','%3 onarım/sn','Hava · Kırağı işlemez','Zırhlı · Kalkan yayar','2 sn kule susturur','İki İzci çıkarır'];
   $('notice').textContent=compact?short[i]+' · '+tip:role+' · '+tip;
   movementSound(i,480,true);
   for(const b of grid.children)b.className=b===card?'active':'';
   glint(card);glint($('notice'))
  });
  card.setAttribute('aria-label',name+' · '+role+' · '+desc+' · Alınan hasar '+tip)
 });
 preview(picked)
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
 $('homeBtn').onclick=goHome;
 $('launch').onclick=()=>enter(picked);
 $('menuSound').onclick=toggleAudio;
 for(let i=0;i<3;i++)$('tab'+i).onclick=()=>{page=i;effect('page');renderMenu();cascade($('grid'))};
 goHome()
}

