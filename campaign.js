'use strict';
// Alternating horizontal and vertical waypoints. The first coordinate is the entry height.
const routes=[
 ['Bakır Sırtı',380,180,110,720,310,410,505],
 ['İkiz Tepeler',120,190,495,390,225,615,505,795,155],
 ['Sarp Liman',495,350,290,115,90,680,465],
 ['Kum Saati',100,690,285,250,500,789,295],
 ['Sisli Bataklık',300,155,88,455,488,715,210],
 ['Taş Köprü',495,230,105,800,307,452,493],
 ['Kartal Yuvası',95,130,400,340,145,560,510,785,235],
 ['Kuru Dere',245,365,90,780,490,175,340],
 ['Göl Kıyısı',130,300,490,785,295,500,93],
 ['Demir Kapı',460,140,215,385,510,640,93,810,345],
 ['Yitik Geçit',86,820,510,180,293,605,185],
 ['Şafak Ovası',500,315,310,135,100,572,457,795,212],
 ['Fırtına Burnu',255,158,513,396,92,615,490,810,180],
 ['Kül Vadisi',90,230,305,440,505,805,88,606,305],
 ['Kutup Hattı',465,820,115,125,285,630,381],
 ['Son Siper',125,145,505,400,105,660,510,815,270],
 ['Merkez Üs',505,130,95,820,300,365,505]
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
 ['İkmal','Başlangıç altını +20',19,11],
 ['Güç','Tüm kulelere +%5 hasar',18,0],
 ['Gözcü','Tüm kulelere +5 menzil',19,7],
 ['Soğutma','Buzul bekleme süresine −2 saniye',22,0]
];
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
function buy(i){
 let price=levels[i]+1;
 if(price>5||price>starsTotal()-starsUsed())return;
 levels[i]++;
 try{localStorage.setItem('kh-perks',JSON.stringify(levels))}
 catch{levels[i]--;$('notice').textContent='Yükseltme kaydedilemedi.';return}
 effect('upgrade');renderMenu();shower($('grid').children[i]);glint($('wallet'));receipt('−'+price+' yıldız · Kalan '+(starsTotal()-starsUsed()))
}
let picked=0,page=0,home=true;
function readRun(i){
 try{return JSON.parse(localStorage.getItem('kh-save-v1-'+i))}catch{return null}
}
function goHome(){
 if(!home){save();paused=true}
 home=true;page=0;
 let lastId=0;
 try{lastId=Number(localStorage.getItem('kh-last'))}catch{}
 picked=maps[lastId]?lastId:0;
 if(best(picked)&&!readRun(picked)&&maps.some((_,i)=>!best(i)))picked=maps.findIndex((_,i)=>!best(i));
 $('game').hidden=true;$('home').hidden=false;
 renderMenu()
}
function enter(i){
 if(!maps[i])return;
 home=false;$('home').hidden=true;$('game').hidden=false;
 $('map').value=i;openMap();effect('start');animateUI(field,[{opacity:.55,filter:'brightness(1.3)'},{opacity:1,filter:'none'}],380)
}
function menuIcon(col,row){
 return '<span class="gem" style="background-position:-'+col*40+'px -'+row*40+'px"></span>'
}
function routeMark(i){
 const b=forks[i],line='M'+maps[i][1].map(p=>p.join(' ')).join(' L')+(b?' M'+b.u+' '+b.v+' L'+b.x+' '+b.y:'');
 const [x,y]=maps[i][1].at(-1);
 return '<svg aria-hidden="true" class="routeMark" viewBox="-60 -30 1080 680"><path pathLength="1" d="'+line+'"/><circle cx="'+x+'" cy="'+y+'" r="65"/></svg>'
}
function renderMenu(){
 let total=starsTotal(),left=total-starsUsed(),cleared=maps.filter((_,i)=>best(i)).length;
 $('progress').textContent=cleared+' / 20 bölüm  ·  '+total+' / 60 ★';
 $('wallet').textContent=left+' ★ kullanılabilir · '+starsUsed()+' ★ harcandı';
 $('progressBar').style.width=cleared*5+'%';
 $('menuSound').textContent=muted?'Ses kapalı':'Ses açık';
 $('menuName').textContent=maps[picked][0];
 $('episode').textContent='BÖLÜM '+String(picked+1).padStart(2,'0')+'   /   20';
 const run=readRun(picked),resume=run&&(run.wave||run.pads?.some?.(p=>p.type>=0));
 $('launch').textContent=resume?'▶  Devam et':'▶  Bölümü başlat';
 $('details').textContent=resume?'Dalga '+run.wave+'/10  ·  '+run.hp+' can  ·  '+run.coins+' altın':'10 dalga  ·  15 can  ·  '+(225+20*levels[0])+' altın';
 $('notice').textContent=page===1&&typeof window!=='undefined'&&window.innerHeight<=300?$('wallet').textContent:'';
 for(let i=0;i<3;i++)$('tab'+i).className=i===page?'active':'';
 const grid=$('grid');grid.className=['stages','shop','guide'][page];grid.replaceChildren();
 function item(label,action,cls=''){
  let el=document.createElement(action?'button':'div');el.innerHTML=label;el.className=cls;
  if(action)el.onclick=action;
  grid.append(el);return el
 }
 if(page===0)maps.forEach(([name],i)=>{
  let n=best(i),r=readRun(i);
  let el=item(routeMark(i)+'<strong>'+String(i+1).padStart(2,'0')+'</strong><small>'+name+'</small><b>'+'★'.repeat(n)+'<span>'+'☆'.repeat(3-n)+'</span>'+'</b>'+(r?.wave?'<em>Ⅱ</em>':''),()=>{picked=i;effect('tap');renderMenu();animateUI($('preview'),[{opacity:.62,filter:'brightness(1.4)'},{opacity:1,filter:'none'}]);glint($('menuName'))},picked===i?'active':'');
  el.style.setProperty?.('--tone',scenes[i][3]);el.style.setProperty?.('--tint',scenes[i][3]+'21');el.setAttribute('aria-pressed',String(picked===i));el.style.borderTopColor=scenes[i][3]+'86';el.setAttribute('aria-label',(i+1)+' '+name+' · '+n+' yıldız')
 });
 if(page===1)perks.forEach(([name,desc,col,row],i)=>{
  let n=levels[i];
  const card=item(menuIcon(col,row)+'<b>'+(n===5?'Tamam':'−'+(n+1)+' yıldız')+'</b>'+name+' · '+n+'/5<small>'+desc+'</small>',()=>buy(i));card.disabled=n===5||n+1>left;card.style.setProperty?.('--fill',n*20+'%')
 });
 if(page===2)unitsDB.forEach(([name,,,,,,,,desc],i)=>item(emblem(i,true)+name+'<small>'+desc+'</small>',()=>{if(matchMedia('(max-height:570px)').matches)$('notice').textContent=name+' · '+desc;effect('tap');for(const b of grid.children)b.className=b.textContent.startsWith(name)?'active':'';glint(grid.children[i]);glint($('notice'))}));
 preview(picked)
}
function preview(i){
 // Use the actual battlefield at reduced resolution, without mutating the saved run.
 const canvas=$('preview'),p=canvas.getContext('2d');
 const prior={map,path,pads,length,back,resources};
 prepare(i);terrain();p.drawImage(back,0,0,canvas.width,canvas.height);
 p.save();p.scale(canvas.width/960,canvas.height/600);
 const r=readRun(i);c=p;loadResources(r?.resources,r?.paid,r?.siteVersion);drawResources(true);entrySigns();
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

