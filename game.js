"use strict";
const $=id=>document.getElementById(id),field=$('field'),ctx=field.getContext('2d');
const maps=[
['Çam Geçidi',[[-25,146],[260,146],[260,455],[515,455],[515,135],[760,135],[760,422],[914,422]],[[110,225],[185,73],[340,210],[177,370],[358,376],[446,525],[436,260],[605,212],[665,63],[838,256],[676,375],[838,505]],'#679951','#366840'],
['Kızıl Vadi',[[-25,450],[178,450],[178,125],[430,125],[430,450],[685,450],[685,160],[915,160]],[[85,369],[255,370],[97,196],[270,201],[350,62],[352,314],[509,207],[535,370],[600,518],[764,355],[602,222],[810,86]],'#bb814a','#814933'],
['Ay Ormanı',[[-25,112],[820,112],[820,302],[140,302],[140,498],[915,498]],[[123,193],[275,221],[410,187],[560,215],[718,192],[898,219],[65,350],[221,400],[363,380],[510,413],[654,380],[795,405]],'#498282','#28485d']
];
expandMaps(maps);
const icons=[[19,10],[19,8],[20,10],[21,8]];
const types=[
// name, color, cost, damage, delay, radius, description
['Kıvılcım','#ffbd52',65,9,.38,143,'Hızlı tek hedef'],
['Kırağı','#65eaff',85,13,.8,138,'Hedefi yavaşlatır'],
['Kor','#ff705e',115,26,1.25,144,'Çevreye hasar verir'],
['Prizma','#de9aff',135,62,1.48,219,'Uzun menzil']
];
maps.forEach((m,i)=>$('map').add(new Option((i+1)+' · '+m[0],i)));
let demo=false; let map,path,pads,length,coins,hp,wave,enemies,shots,queue,timer,selected,choice,active,paused,over,speed,freeze,cool,time,back,audio,muted=true;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function position(d){
 for(let i=1;i<path.length;i++){
 let a=path[i-1],b=path[i],l=dist(a,b);
 if(d<=l)return {x:a.x+(b.x-a.x)*d/l,y:a.y+(b.y-a.y)*d/l};
 d-=l;
 }
 return path.at(-1)
}
const slot=()=> 'kh-save-v1-'+map;
let saveTime=0,storageOK=true;
function save(){
 if(home||demo||map===undefined)return;
 try{
  if(over)localStorage.removeItem(slot());
  else localStorage.setItem(slot(),JSON.stringify({map,pads,coins,hp,wave,enemies,queue,timer,active,speed,freeze,cool}));
  localStorage.setItem('kh-last',map);
  storageOK=true;
 }catch{storageOK=false}
 saveTime=0;
 $('storage').textContent=storageOK?'Her harita ayrı kaydedilir':'Tarayıcıda kayıt yapılamıyor';
}
function restore(){
 try{
  const r=JSON.parse(localStorage.getItem(slot()));
  if(!r||r.map!==map||r.pads.length!==pads.length)return;
  const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  if(!valid(r.hp,15)||!r.hp||!valid(r.wave,10)||!valid(r.coins,100000)||!valid(r.speed,3)||!r.speed||
    typeof r.active!=='boolean'||(!r.active&&r.wave===10)||![r.timer,r.cool,r.freeze].every(Number.isFinite)||
    !r.queue.every(k=>valid(k,7))||!r.enemies.every(e=>valid(e.k,7)&&[e.x,e.y,e.h,e.max,e.v,e.d,e.slow].every(Number.isFinite))||
    !r.pads.every((p,i)=>p.x===pads[i].x&&p.y===pads[i].y&&(p.type===-1||valid(p.type,3)&&valid(p.level,3)&&p.level>0&&[p.spent,p.delay,p.angle].every(Number.isFinite))))return;
  ({pads,coins,hp,wave,enemies,queue,timer,active,speed,freeze,cool}=r);
  paused=active;
 }catch{}
}
function openMap(){
 start();restore();panel();hud();save()
}
if(typeof window!=='undefined'){
 window.addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{
  if(!home&&document.hidden&&map!==undefined){
   if(active){paused=true;hud()}
   save()
  }
 });
}
function prepare(id){
 map=id;path=maps[map][1].map(([x,y])=>({x,y}));
 pads=maps[map][2].map(([x,y])=>({x,y,type:-1}));
 length=path.slice(1).reduce((n,b,i)=>n+dist(b,path[i]),0);
 }
function start(){
 demo=false;prepare(+$('map').value);
 coins=225+20*levels[0];hp=15;wave=0;time=timer=cool=freeze=0;speed=1;
 enemies=[];shots=[];queue=[];selected=null;choice=-1;active=paused=over=false;
 terrain();panel();hud();
}
function best(id=map){
 try{const n=Number(localStorage.getItem('kale-v1-'+id));return [1,2,3].includes(n)?n:0}catch{return 0}
}
function finish(win){
 over=true;active=false;let stars=win?1+(hp>=8)+(hp===15):0;
 const gained=Math.max(0,stars-best());
 try{if(!demo)localStorage.setItem('kale-v1-'+map,Math.max(best(),stars))}catch{}
 $('title').textContent=win?'Geçit korundu!':'Üs düştü';
 $('score').textContent=win?'★'.repeat(stars)+'☆'.repeat(3)+'  ·  '+hp+' can kaldı'+(gained&&!demo?' · +'+gained+' ★':''):'Dalga '+wave+' / 10';
 $('next').textContent=win?(map<maps.length-1?'Sonraki bölüm':'Ana menü'):'Tekrar oyna';
 effect(win?'win':'loss');hud();save()
}
function hud(){
 $('gold').textContent='● '+coins;$('life').textContent='♥ '+hp;$('wave').textContent='Dalga '+wave+'/10';
 $('speed').textContent=speed+'×';$('pause').textContent=paused?'▶ Devam':'Ⅱ Duraklat';
 $('veil').hidden=!paused&&!over;
 if(paused){$('title').textContent='Duraklatıldı';$('score').textContent='';$('next').textContent='Devam et'}
 $('go').disabled=active||paused||over;$('go').textContent=over?'Oyun bitti':active?'Kalan düşman · '+(queue.length+enemies.length):'▶  '+(wave+1)+'. dalgayı başlat';
 $('spell').disabled=!active||paused||over||cool>0;
 $('spell').textContent='❄ Buzul · '+(cool>0?Math.ceil(cool)+' sn':'3 sn dondur');
 $('record').textContent=maps[map][0]+'   '+ '★'.repeat(best())+'☆'.repeat(3);
 const units=active?queue.concat(enemies.map(e=>e.k)):roster(wave+1);
 $('intel').textContent=over?'':(active?'Kalan birlikler':'Sonraki dalga')+'  ·  '+unitsDB.map(([name],k)=>{
  let n=units.filter(i=>i===k).length;return n?n+' '+name:''
 }).filter(Boolean).join('  ·  ');
 $('pause').disabled=over;
}
function stats(t){
 let a=types[t.type];return {power:Math.round(a[3]*1.72**(t.level-1)*(1+.05*levels[1])),radius:a[5]+5*levels[2]+12*(t.level-1),cost:Math.round(a[2]*t.level*.8)}
}
function panel(){
 let box=$('cards'),p=selected;box.replaceChildren();towerPreview(p);
 function button(html,fn,highlight=false){
 let b=document.createElement('button');b.innerHTML=html;if(highlight)b.className='active';
 b.onclick=()=>{if(!paused&&!over){fn();hud();save()}};box.append(b)
 }
 function note(s){$('hint').textContent=s}
 if(p&&p.type>=0){
 let a=types[p.type],s=stats(p),refund=Math.floor(.7*p.spent);
 $('heading').textContent=a[0]+' · Seviye '+p.level;
 const future=p.level<3?stats({...p,level:p.level+1}):null;
 note('Hasar '+s.power+(future?' (+'+(future.power-s.power)+')':'')+' · Menzil '+s.radius+(future?' (+'+(future.radius-s.radius)+')':'')+' · '+a[6]);
 if(p.level<3)button('Yükselt <b>● '+s.cost+'</b>',()=>{
 if(coins<s.cost)return note('Yükseltmek için '+(s.cost-coins)+' altın daha gerekiyor.');
 coins-=s.cost;p.spent+=s.cost;p.level++;effect('upgrade');panel()
 });else note($('hint').textContent+' · En yüksek seviye');
 button('Sat <b>+ '+refund+'</b>',()=>{effect('sell');coins+=refund;p.type=-1;selected=null;panel()});
 }else{
 $('heading').textContent=p?'KULE İNŞA ET':'KULELER';
 note(p?'Bu alana kurmak için kule seç.':choice<0?'Haritadaki + işaretine dokun ve bir kule seç. Düşman birliklerinin üsse ulaşmasını engelle.':'Kuleyi kurmak için + işaretine dokun.');
 types.forEach(([name,color,cost,,,,desc],i)=>button('<b>● '+cost+'</b><span class="gem" style="background-position:-'+icons[i][0]*40+'px -'+icons[i][1]*40+'px;border-color:'+color+'"></span>'+name+'<small>'+desc+'</small>',()=>{
 if(coins<cost)return note((cost-coins)+' altın daha gerekiyor.');
 if(p){coins-=cost;Object.assign(p,{type:i,level:1,spent:cost,delay:0,angle:0});selected=null;choice=-1;effect('build')}
 else choice=choice===i?-1:i;
 panel()
 },choice===i))
 }
 if(p||choice>=0)button('Vazgeç',()=>{choice=-1;selected=null;panel()})
}
field.onclick=e=>{
 if(paused||over)return;
 let r=field.getBoundingClientRect(),q={x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*600/r.height};
 selected=pads.find(p=>dist(p,q)<39)||null;
 if(selected?.type===-1&&choice>=0){let i=choice;choice=-1;panel();$('cards').children[i].click();return}
 choice=-1;panel()
};
$('map').onchange=()=>{save();openMap()};
$('reset').onclick=()=>{
 if(!demo&&!over&&(wave||pads.some(p=>p.type>=0))&&!confirm('Bu haritadaki ilerleme silinsin mi? Kazandığın yıldızlar korunacak.'))return;
 if(demo){openMap();return}
 start();save()
};
$('next').onclick=()=>{if(paused)return $('pause').click();if(demo)return openMap();if(hp>0&&map===maps.length-1)return goHome();if(hp>0&&map<maps.length-1){$('map').value=map+1;openMap()}else{start();save()}};
$('speed').onclick=()=>{speed=speed%3+1;hud();save()};
$('pause').onclick=()=>{paused=!paused;hud();save()};
$('sound').onclick=toggleAudio;
$('spell').onclick=()=>{freeze=3;cool=25-2*levels[3];effect('frost');hud();save()};
function roster(n){
 let list=[];
 for(let i=0;i<7+n*2+Math.floor(map/5);i++){
  let k=n>=3&&i%5===3?2:n>=2&&i%3===1?1:0;
  if(map>=3&&i%5===2){
   const count=Math.min(4,1+Math.floor((map-3)/4));
   k=4+((Math.floor(i/5)+n+map)%count)
  }
  list.push(k)
 }
 if(n%5===0)list.push(3);
 return list
}
$('go').onclick=()=>{
 active=true;wave++;timer=0;queue=roster(wave);effect('wave');hud();save()
};
function tick(dt){
 time+=dt;shots=shots.filter(s=>(s.ttl-=dt)>0);
 if(!active)return;
 let old=Math.ceil(cool);cool=Math.max(0,cool-dt);freeze=Math.max(0,freeze-dt);if(old!==Math.ceil(cool))hud();
 timer-=dt;
 if(queue.length&&timer<=0){
 let k=queue.shift(),unit=unitsDB[k],max=Math.round((34+12*wave+2*wave*wave)*unit[1]*(1+.035*map));
 if(k===3)effect('boss');
 enemies.push({...position(0),d:0,k,max,h:max,v:unit[2]+wave*2,slow:0,age:0,shield:k===5?Math.round(max*.35):0});
 timer=.94-wave*.032-.004*map;hud()
 }
 for(let e of enemies){
 e.age=(e.age||0)+(freeze?0:dt);
 if(!freeze&&e.k===6&&e.h>0)e.h=Math.min(e.max,e.h+e.max*.03*dt);
 const boost=e.k===4&&e.age%3<.7?1.7:1;
 e.slow-=dt;if(!freeze)e.d+=dt*e.v*boost*(e.slow>0&&e.k!==7?.48:1);
 Object.assign(e,position(e.d));
 if(e.d>=length){e.h=0;hp=Math.max(0,hp-unitsDB[e.k][3]);effect('breach');if(!hp)return finish(false)}
 }
 for(let p of pads){
 if(p.type<0||(p.delay-=dt)>0)continue;
 let s=stats(p),target;
 for(let e of enemies)if(e.h>0&&dist(e,p)<=s.radius&&(!target||e.d>target.d))target=e;
 if(!target)continue;
 p.angle=Math.atan2(target.y-p.y,target.x-p.x)+Math.PI/2;p.delay=types[p.type][4];shots.push({p,x:target.x,y:target.y,color:types[p.type][1],ttl:.15,area:p.type===2});
 effect('hit'+p.type,p.x);
 if(p.type===1&&target.k!==7)target.slow=1.8;
 for(let e of enemies)if(e.h>0&&(e===target||(p.type===2&&dist(target,e)<78))){
 const absorbed=Math.min(e.shield||0,s.power);
 if(absorbed)e.shield-=absorbed;
 e.h-=s.power-absorbed;if(e.h<=0){coins+=unitsDB[e.k][4];effect('down',e.x)}
 }
 }
 let count=enemies.length;enemies=enemies.filter(e=>e.h>0);if(count!==enemies.length)hud();
 if(!queue.length&&!enemies.length){
 if(wave===10)return finish(true);
 active=false;coins+=35;freeze=0;effect('clear');hud();save()
 }
}
let c=ctx;
function oval(x,y,r,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()
}
function poly(color,...v){
 c.fillStyle=color;c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fill()
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(x,y,u,v,color,w){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
const atlas=typeof Image==='undefined'?null:new Image();
function tile(col,row,x,y,size,angle=0){
 if(!atlas)return;
 c.save();c.translate(x,y);c.rotate(angle);
 c.drawImage(atlas,col*128+1,row*128+1,126,126,-size/2,-size/2,size,size);c.restore()
}
function texture(col,row){
 if(!atlas)return '#749765';
 let t=document.createElement('canvas');t.width=t.height=64;
 t.getContext('2d').drawImage(atlas,col*128,row*128,128,128,0,0,64,64);
 return c.createPattern(t,'repeat')
}
function terrain(){
 back=document.createElement('canvas');back.width=960;back.height=600;c=back.getContext('2d');
 let seed=345+map,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 let dark=maps[map][4],biome=maps[map][5]??map;
 rect(0,0,960,600,texture([1,6,11][biome],1));
 rect(0,0,960,600,['#253e3490','#975b3455','#22385966'][biome]);
 for(let i=0;i<850;i++)oval(rand()*960,rand()*600,rand()*39,rand()*26,rand()>.5?'#fff9940a':'#05213c0d');
 c.lineJoin='round';c.lineCap='round';
 for(let [w,col,dy] of [[82,'#15292e44',3],[74,dark,2],[68,'#ecd4a0',0],[62,texture(biome===1?1:6,biome===1?4:1),0]]){
 c.beginPath();for(let p of path)c.lineTo(p.x,p.y+dy);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let i=0;i<850;i++){
 let p=position(rand()*length);oval(p.x+rand()*45-22,p.y+rand()*45-22,1+rand()*4,2,rand()>.5?'#99462824':'#fff1be47')
 }
 for(let d=64;d<length-70;d+=145){
 let p=position(d),q=position(d+1);c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
 poly('#fff0b973',-7,-10,0,-10,9,0,0,10,-7,10,2,0);c.restore()
 }
 let trees=[];
 for(let i=0;i<700;i++){
 let x=rand()*990-15,y=rand()*665-10;
 if(x>65&&x<895&&y>55&&y<555&&rand()<.76)continue;
 if(pads.some(p=>dist(p,{x,y:y-22})<68)||path.some((b,i)=>{let a=path[i-1];return i&&x>=Math.min(a.x,b.x)-58&&x<=Math.max(a.x,b.x)+58&&y>=Math.min(a.y,b.y)-40&&y<=Math.max(a.y,b.y)+90}))continue;
 trees.push({x,y,r:13+rand()*17})
 }
 for(let {x,y,r} of trees.sort((a,b)=>a.y-b.y)){
 let rock=rand()<(biome===0?.16:.52);
 let index=rock?20+Math.floor(rand()*3):[15,15,17,18,19][Math.floor(rand()*5)];
 oval(x+2,y+4,r,r,'#0a203333');tile(index,5,x,y,2.35*r,rand()*6)
 }
 let {x,y}=path.at(-1);
 oval(x,y+4,41,41,'#16293288');tile(19,7,x,y,94);tile(18,0,x,y,55);
 let g=c.createRadialGradient(480,300,190,480,300,570);g.addColorStop(0,'transparent');g.addColorStop(1,'#08142955');rect(0,0,960,600,g);
 c=ctx;c.lineCap='round'
}
// All ranks share the original sprite and pivot. The trim rotates in local coordinates.
function paintTower(k,level,x,y,angle=0,focus=false){
 const color=types[k][1],metal=['','#b1c8d0','#dfedfa','#ffd165'][level];
 c.save();c.translate(x,y);
 oval(0,4,33,32,'#10231e66');
 oval(0,0,32,32,focus?'#fff09a':'#263b48');
 oval(0,0,29,29,metal);
 oval(0,0,26,26,'#344756');
 if(level>1){
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);
   poly('#152730',-9,-30,9,-30,6,-23,-6,-23);
   rect(-5,-29,10,3,color)
  }
 }
 oval(0,0,23,23,color);
 oval(0,0,20,20,'#233545');
 c.save();c.rotate(angle);
 tile(...icons[k],0,0,62);
 if(level>1){
  const dark='#233444',gold=level===3;
  // Each family has a different coloured crest and matching edge pattern.
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   if(k===0){
    poly(dark,11,0,20,0,20,14,12,21,9,17,13,12);
    poly(metal,14,2,19,2,19,13,12,19,11,17,15,12);
    rect(15,4,3,6,color)
   }else if(k===1){
    poly(dark,10,-13,18,-13,18,4,10,12,8,9,13,2);
    poly(metal,12,-11,17,-11,17,3,11,9,10,8,14,2);
    rect(13,-9,3,8,color)
   }else if(k===2){
    poly(dark,11,-4,21,2,21,14,14,14,14,6,9,2);
    poly(metal,12,-2,20,3,20,12,16,12,16,5,11,1);
    rect(16,5,3,5,color)
   }else{
    poly(dark,15,-14,21,-14,21,12,13,19,9,16,15,10);
    poly(metal,16,-12,20,-12,20,11,13,17,12,16,17,10);
    rect(17,-7,2,13,color)
   }
   if(gold){
    const [u,v]=[[6,-12],[7,-18],[7,-13],[10,13]][k];
    rect(u-3,v,6,5,dark);rect(u-2,v+1,4,2,metal)
   }
   c.restore()
  }
  const cy=[9,-3,6,11][k];
  c.translate(0,cy);
  if(gold){c.shadowColor=color;c.shadowBlur=7}
  if(k===0||k===2){
   oval(0,0,gold?8:6,gold?8:6,dark);
   oval(0,0,gold?6:4,gold?6:4,metal);
   oval(0,0,gold?4:3,gold?4:3,color);
   oval(-1,-1,1.6,1.6,'#fff')
  }else{
   const r=gold?8:6;
   poly(dark,0,-r,r,0,0,r,-r,0);
   poly(metal,0,2-r,r-2,0,0,r-2,2-r,0);
   poly(color,0,4-r,r-4,0,0,r-4,4-r,0)
  }
 }
 c.restore();
 if(focus){
  c.lineWidth=2.5;c.strokeStyle='#fff3a0';c.beginPath();c.arc(0,0,34,0,2*Math.PI);c.stroke()
 }
 const w=level*8+6;
 rect(-w/2,23,w,10,'#152633');
 for(let i=0;i<level;i++)rect(8*i-w/2+4,25,6,6,metal);
 c.restore()
}
function towerPreview(p){
 const canvas=$('ranks');canvas.hidden=!p||p.type<0;
 if(canvas.hidden)return;
 const old=c;c=canvas.getContext('2d');
 c.save();c.scale(2,2);rect(0,0,252,110,'#101c28');
 for(let i=1;i<=3;i++){
  const x=84*i-42;
  if(i===p.level)rect(x-40,2,80,106,'#344452');
  paintTower(p.type,i,x,44,0,i===p.level);
  c.textAlign='center';c.font='bold 13px system-ui';
  c.fillStyle=i===p.level?'#ffda80':'#c0d0dc';
  c.fillText('Sv. '+i,x,98)
 }
 c.restore();c=old
}
function draw(){
 c.drawImage(back,0,0);
 if(selected?.type>=0){
 let {x,y}=selected,r=stats(selected).radius;oval(x,y,r,r,'#a2efff34');c.strokeStyle='#cefaff';c.lineWidth=2;c.stroke()
 }
 for(let p of pads){
 let {x,y,type:k}=p;
 if(k>=0){paintTower(k,p.level,x,y,p.angle,p===selected);continue}
 let border=p===selected||choice>=0?'#ffcf62':'#eef6ea';
 oval(x,y+4,32,32,'#10231e66');oval(x,y,31,31,border);oval(x,y,28,28,'#344756');
 tile(13,12,x,y,44+Math.sin(time*3)*3)
 }
 for(let e of enemies){
 let {x,y,k}=e,r=unitsDB[k][5],q=position(e.d+1),a=Math.atan2(q.y-y,q.x-x);
 oval(x+1,y+3,r,r*.76,'#211f3755');
 if(freeze||e.slow>0)oval(x,y,r+4,r+4,'#71edffcc');
 if(k===0)tile(18,10,x,y,65,a);
 if(k===1)tile(18,11,x,y,43,a);
 if(k===2||k===3){tile(16,11,x,y,r*2.35,a);tile(16,12,x+Math.cos(a)*5,y+Math.sin(a)*5,r*2.2,a)}
 if(k===3)tile(18,0,x,y,22);
 if(k===4)tile(15,10,x,y,66,a);
 if(k===5){tile(15,11,x,y,51,a);if(e.shield>0){oval(x,y,r+3,r+3,'#58c4ff66');c.strokeStyle='#aceaff';c.lineWidth=2;c.stroke()}}
 if(k===6){tile(15,11,x,y,49,a);tile(16,0,x,y,21)}
 if(k===7)tile(17,11,x,y,50,a);
 rect(x-r,y-r-9,r*2,5,'#342638');rect(x-r,y-r-9,r*2*e.h/e.max,4,'#ff6955')
 }
 for(let s of shots){
 c.globalAlpha=s.ttl/.15;line(s.p.x,s.p.y,s.x,s.y-6,s.color,7);line(s.p.x,s.p.y,s.x,s.y-6,'white',2);
 if(s.area)oval(s.x,s.y,78,70,'#ff803b99');c.globalAlpha=1
 }
 if(freeze)rect(0,0,960,600,'#83ecff30')
}
let last=0;
function frame(now){
 if(home){last=now;requestAnimationFrame(frame);return}
 let dt=Math.min(.1,(now-last)/1000);last=now;
 if(!paused&&!over)for(let i=0;i<speed*4&&!over;i++)tick(dt/4);
 if(active&&!paused&&(saveTime+=dt)>=2)save();
 draw();requestAnimationFrame(frame)
}
function boot(){
 setupAudio();
 if(typeof location!=='undefined'&&location.hash==='#demo'){
  home=false;$('game').hidden=false;$('home').hidden=true;start();
  for(let [id,type] of [[0,0],[2,1],[4,2],[6,3]])Object.assign(pads[id],{type,level:1,spent:types[type][2],delay:0,angle:0});
  demo=true;coins=65;wave=3;$('go').click();
  for(let i=0;i<510;i++)tick(1/60);
  draw()
 }else{
  setupMenu()
 }
 requestAnimationFrame(frame)
}
if(atlas){
 atlas.onload=boot;
 atlas.onerror=()=>{$('notice').textContent='Görsel dosyası yüklenemedi. Tilesheet klasörünü kontrol et.'};
 atlas.src='Tilesheet/towerDefense_tilesheet@2.png'
}else boot();


