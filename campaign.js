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
  while(spots.length<12){
   let best=-Infinity,winner;
   for(let {u,v,weight} of candidates){
    let sep=Math.min(245,...spots.map(([a,b])=>Math.hypot(u-a,v-b)));
    if(sep>=100&&sep+weight>best){winner=[u,v];best=sep+weight}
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
 ['Uçak',.7,114,1,6,17,18,11,'Hızlıdır. Kırağı ile yavaşlatılabilir.'],
 ['Tank',2.1,48,2,12,21,16,11,'Dayanıklıdır. Prizma uzun süre menzilde tutar.'],
 ['Komutan',6,40,5,45,29,16,12,'5. ve 10. dalgada gelir. Üsse ulaşırsa 5 can götürür.'],
 ['İzci',.78,89,1,8,15,15,10,'Her üç saniyede bir kısa bir hız patlaması yapar.'],
 ['Muhafız',1.55,55,2,13,22,15,11,'Canının %35’i kadar ek kalkanla başlar.'],
 ['Onarım aracı',1.45,59,2,14,20,15,12,'Hasar aldıktan sonra saniyede azami canının %3’ünü yeniler.'],
 ['Fırtına',1.08,103,2,11,19,17,11,'Kırağı yavaşlatmasına dirençlidir. Buzul yine de çalışır.']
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
function perkContent(i){
 const {name,stat,value}=perks[i],n=levels[i],max=n===5;
 const slots=Array.from({length:5},(_,j)=>'<i class="'+(j<n?'filled':'')+'"></i>').join('');
 return perkBadge(i,n)+
  '<span class="perkInfo"><strong>'+name+'</strong><span class="perkLevel">'+n+'/5</span>'+
  '<span class="perkStat">'+stat+' <span>'+value(n)+'</span>'+(max?'':' <em>→ '+value(n+1)+'</em>')+'</span>'+
  '<span class="perkTrack">'+slots+'</span></span>'+
  '<span class="perkPrice">'+(max?'✓ MAX':(n+1)+' ★')+'</span>'
}
function syncPerk(card,i,left){
 const n=levels[i],max=n===5;
 card.disabled=max||n+1>left;
 card.className=max?'mastered':card.disabled?'locked':'ready';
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
 glint($('notice'));receipt(price+' yıldız harcandı · Kalan '+left)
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
  option.textContent=(i>limit?'🔒 ':'')+(i+1)+' · '+maps[i][0]
 }
 return limit
}
function goHome(){
 if(!home){save();paused=true}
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
 $('details').textContent=resume?'Dalga '+run.wave+'/10  ·  '+run.hp+' can  ·  '+run.coins+' altın':'10 dalga  ·  15 can  ·  '+(225+20*levels[0])+' altın';
}
function renderMenu(){
 let total=starsTotal(),left=total-starsUsed(),cleared=maps.filter((_,i)=>best(i)).length;
 $('progress').textContent=cleared+' / 20 cephe  ·  '+total+' / 60 ★';
 $('wallet').textContent=left+' ★ kullanılabilir · '+starsUsed()+' ★ harcandı';
 $('progressBar').style.width=cleared*5+'%';
 $('menuSound').textContent=muted?'Ses kapalı':'Ses açık';
 $('menuName').textContent=maps[picked][0];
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
  let el=item(routeMark(i)+'<strong>'+String(i+1).padStart(2,'0')+'</strong><small>'+name+'</small><b>'+'★'.repeat(n)+'<span>'+'☆'.repeat(3-n)+'</span>'+'</b>'+(r?.wave?'<em>Ⅱ</em>':''),()=>{picked=i;effect('tap');renderMenu();animateUI($('preview'),[{opacity:.62,filter:'brightness(1.4)'},{opacity:1,filter:'none'}]);glint($('menuName'))},picked===i?'active':'');
  el.style.setProperty?.('--tone',scenes[i][3]);el.style.setProperty?.('--tint',scenes[i][3]+'21');el.setAttribute('aria-pressed',String(picked===i));el.style.borderTopColor=scenes[i][3]+'86';el.setAttribute('aria-label',(i+1)+' '+name+' · '+n+' yıldız')
 });
 if(page===1)perks.forEach((_,i)=>syncPerk(item(perkContent(i),()=>buy(i)),i,left));
 if(page===2)unitsDB.forEach(([name,,,,,,,,desc],i)=>item(emblem(i,true)+name+'<small>'+desc+'</small>',()=>{if(matchMedia('(max-height:570px)').matches)$('notice').textContent=name+' · '+desc;effect('tap');for(const b of grid.children)b.className=b.textContent.startsWith(name)?'active':'';glint(grid.children[i]);glint($('notice'))}));
 preview(picked)
}
function preview(i){
 // Use the actual battlefield at reduced resolution, without mutating the saved run.
 const canvas=$('preview'),p=canvas.getContext('2d');
 const prior={map,path,pads,length,back,resources};
 prepare(i);terrain();p.drawImage(back,0,0,canvas.width,canvas.height);
 p.save();p.scale(canvas.width/960,canvas.height/600);
 const r=adaptRoad(readRun(i));c=p;garageDoor(0,false);loadResources(r?.resources,r?.paid,r?.siteVersion);drawResources(true);
 entrySigns(r?.active?r.gates?.[0]:((r?.wave||0)+1)%2);
 pads.forEach(({x,y},id)=>{
  let k=r?.pads?.[id]?.type;
  if(types[k]&&[1,2,3].includes(r.pads[id].level)){
   paintTower(k,r.pads[id].level,x,y,r.pads[id].angle);return
  }
  oval(x,y,30,30,'#10222acc');tile(13,12,x,y,45)
 });
 p.restore();c=ctx;({map,path,pads,length,back,resources}=prior)
}
function setupMenu(){
 $('homeBtn').onclick=goHome;
 $('launch').onclick=()=>enter(picked);
 $('menuSound').onclick=toggleAudio;
 for(let i=0;i<3;i++)$('tab'+i).onclick=()=>{page=i;effect('tap');renderMenu();cascade($('grid'))};
 goHome()
}

