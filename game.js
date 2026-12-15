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
['Kıvılcım','#ffbd52',65,9,.38,143,'Üçlü seri atış'],
['Kırağı','#65eaff',85,13,.8,138,'Yavaşlatan buz kristali'],
['Kor','#ff705e',115,26,1.25,144,'Patlayan kor küresi'],
['Prizma','#de9aff',135,62,1.48,219,'Çift güdümlü atış']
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
  else localStorage.setItem(slot(),JSON.stringify({map,pads,coins,hp,wave,enemies:enemies.map(({flash,...rest})=>rest),queue,timer,active,speed,freeze,cool,flights:shots.map(v=>({...v,target:enemies.indexOf(v.target)}))}));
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
  speed=Math.min(speed,2);
  for(const e of enemies)delete e.flash;
  if(Array.isArray(r.flights))shots=r.flights.filter(v=>v&&valid(v.kind,3)&&valid(v.target,enemies.length-1)&&[v.age,v.duration,v.damage,v.fromX,v.fromY,v.side,v.level].every(Number.isFinite)&&v.duration>0).map(v=>({...v,target:enemies[v.target]}));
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
 sparks=[];demo=false;prepare(+$('map').value);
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
 if(!win)$('score').textContent='Dalga '+wave+' / 10';
 if(win){
  $('score').innerHTML='<div class="awards">'+[0,1,2].map(i=>'<span class="'+(i<stars?'earned':'empty')+'">★</span>').join('')+'</div>'+hp+' can kaldı'+(gained&&!demo?' · +'+gained+' yıldız':'')
 }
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
 b.onclick=()=>{if(!paused&&!over){if(html==='Vazgeç'||html.includes('emblem'))effect('tap');fn();hud();save()}};box.append(b)
 }
 function note(s){$('hint').className=s.includes('gerekiyor')?'warn':'';$('hint').textContent=s}
 if(p&&p.type>=0){
 let a=types[p.type],s=stats(p),refund=Math.floor(.7*p.spent);
 $('heading').textContent=a[0]+' · Seviye '+p.level;
 const future=p.level<3?stats({...p,level:p.level+1}):null;
 note('Hasar '+s.power+(future?' (+'+(future.power-s.power)+')':'')+' · Menzil '+s.radius+(future?' (+'+(future.radius-s.radius)+')':'')+' · '+a[6]);
 if(p.level<3)button('Yükselt <b>−'+s.cost+' altın</b>',()=>{
 if(coins<s.cost)return note((s.cost-coins)+' altın daha gerekiyor.');
 coins-=s.cost;receipt('−'+s.cost+' altın · Kalan '+coins);p.spent+=s.cost;p.level++;pulse(p.x,p.y,'#ffdd70','Sv. '+p.level,54);effect('upgrade');panel()
 });else {button('Maksimum',()=>{});box.children[0].disabled=true}
 button('Sat <b>+'+refund+' altın</b>',()=>{effect('sell');coins+=refund;receipt('+'+refund+' altın · Kalan '+coins);p.type=-1;selected=null;panel()});
 }else{
 $('heading').textContent=p?'KULE İNŞA ET':'KULELER';
 note(p?'Bu alana kurmak için kule seç.':choice<0?'+ işaretine dokun ve kule seç.':'Kuleyi kurmak için + işaretine dokun.');
 types.forEach(([name,color,cost,,,,desc],i)=>button('<b>● '+cost+'</b>'+emblem(i)+name+'<small>'+desc+'</small>',()=>{
 if(coins<cost)return note((cost-coins)+' altın daha gerekiyor.');
 if(p){coins-=cost;receipt('−'+cost+' altın · Kalan '+coins);Object.assign(p,{type:i,level:1,spent:cost,delay:0,angle:0});selected=null;choice=-1;pulse(p.x,p.y,types[i][1],'',50);effect('build')}
 else choice=choice===i?-1:i;
 panel()
 },choice===i))
 }
 if(p||choice>=0)button('Vazgeç',()=>{choice=-1;selected=null;panel()})
}
field.onclick=e=>{
 if(paused||over)return;
 effect('tap');let r=field.getBoundingClientRect(),q={x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*600/r.height};
 const nearest=pads.reduce((a,b)=>dist(a,q)<dist(b,q)?a:b);
 selected=dist(nearest,q)<Math.max(39,19*960/r.width)?nearest:null;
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
$('speed').onclick=()=>{speed=speed===1?2:1;effect('tap');hud();save()};
$('pause').onclick=()=>{paused=!paused;effect('tap');hud();save()};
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
// A volley shares one cooldown. Damage is applied separately at each arrival.
function launchVolley(p,target,power){
 const kind=p.type,n=[3,1,1,2][kind],travel=[.135,.21,.29,.23][kind];
 const size=dist(p,target);
 for(let i=0;i<n;i++){
  const side=kind===3?(i?1:-1):0;
  const damage=Math.floor(power*(i+1)/n)-Math.floor(power*i/n);
  shots.push({kind,level:p.level,fromX:p.x,fromY:p.y,target,side,damage,
    duration:travel*(.78+.22*size/types[kind][5]),age:-i*(kind===3?.055:.072)})
 }
}
function advanceShots(dt){
 for(const s of shots){
  const e=s.target;
  if(s.age<=0&&s.age+dt>0&&e.h>0)effect('hit'+s.kind,s.fromX);
  s.age+=dt;
  if(e.h<=0||s.age<s.duration)continue;
  if(s.kind===1&&e.k!==7)e.slow=1.8;
  if(s.kind===2)pulse(e.x,e.y,'#ff8538','',78);
  if(s.kind===3)pulse(e.x,e.y,'#df9eff','',24);
  for(const v of enemies){
   if(v.h<=0||(v!==e&&(s.kind!==2||dist(e,v)>=78)))continue;
   const absorbed=Math.min(v.shield||0,s.damage);
   if(absorbed)v.shield-=absorbed;
   v.flash=time;v.h-=s.damage-absorbed;
   if(v.h<=0){
    pulse(v.x,v.y,'#ffe379','+'+unitsDB[v.k][4]);
    coins+=unitsDB[v.k][4];effect('down',v.x)
   }
  }
 }
 shots=shots.filter(s=>s.age<s.duration&&s.target.h>0)
}
function paintShot(s){
 if(s.age<0)return;
 const {target:e,kind:k,side,level}=s;
 const u=Math.min(1,s.age/s.duration),dx=e.x-s.fromX,dy=e.y-s.fromY;
 const d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
 const travel=26+(d-26)*u,bend=side*(9*(1-u)+22*Math.sin(Math.PI*u));
 const lift=k===2?Math.sin(Math.PI*u)*Math.min(52,d*.34):0;
 const x=s.fromX+travel*dx/d-bend*dy/d,y=s.fromY+travel*dy/d+bend*dx/d;
 if(k===2)oval(x,y+4,10,6,'#1c142152');
 c.save();c.translate(x,y-lift);c.rotate(a+side*Math.atan2(69*Math.cos(Math.PI*u)-9,d-26));
 c.scale(1+.09*(level-1),1+.09*(level-1));
 if(k===0){
  // Three discrete, high-contrast dots with short tails.
  oval(-2,0,9,5,'#432721');rect(-10,-3,10,6,'#ff8d16');
  oval(1,0,5,3.5,'#ffe04f');oval(3,0,2.5,2.5,'#fffff4')
 }else if(k===1){
  outlined('#43daff',15,0,-4,8,-13,0,-4,-8);
  poly('#efffff',11,0,-6,0,-4,-5);
  if(!reduced)for(let j=0;j<3;j++)oval(-14-j*6,j%2?5:-4,3-j*.7,3-j*.7,'#c1faff')
 }else if(k===2){
  oval(0,0,12,12,'#3b1923');oval(0,0,9,9,'#fc5427');
  oval(-2,-2,6,6,'#ffbe42');oval(-4,-4,3,3,'#fff6be')
 }else{
  if(!reduced)poly('#f897ff',-8,-4,-24-u*4,0,-8,4);
  outlined('#b86dff',15,0,4,-6,-10,-6,-7,0,-10,6,4,6);
  poly('#fff7ff',12,0,2,-3,-6,0,2,3)
 }
 c.restore();
 if(u<.29&&!reduced)oval(s.fromX+dx/d*28,s.fromY+dy/d*28,7,7,'#fff3bb')
}
function tick(dt){
 time+=dt;if(sparks.length)sparks=sparks.filter(f=>time-f.at<.65);
 if(!active)return;
 let old=Math.ceil(cool);cool=Math.max(0,cool-dt);freeze=Math.max(0,freeze-dt);if(old!==Math.ceil(cool))hud();
 timer-=dt;
 if(queue.length&&timer<=0){
 let k=queue.shift(),unit=unitsDB[k],max=Math.round((34+12*wave+2*wave*wave)*unit[1]*(1+.035*map));
 if(k===3){effect('boss');pulse(115,path[0].y,'#ffe16b','Komutan',45)}
 enemies.push({...position(0),d:0,k,max,h:max,v:unit[2]+wave*2,slow:0,age:0,shield:k===5?Math.round(max*.35):0});
 timer=.94-wave*.032-.004*map;hud()
 }
 for(let e of enemies){
 e.age=(e.age||0)+(freeze?0:dt);
 if(!freeze&&e.k===6&&e.h>0)e.h=Math.min(e.max,e.h+e.max*.03*dt);
 const boost=e.k===4&&e.age%3<.7?1.7:1;
 e.slow-=dt;if(!freeze)e.d+=dt*e.v*boost*(e.slow>0&&e.k!==7?.48:1);
 Object.assign(e,position(e.d));
 if(e.d>=length){pulse(e.x-18,e.y,'#ff7368','−'+unitsDB[e.k][3]+' ♥',44);e.h=0;hp=Math.max(0,hp-unitsDB[e.k][3]);effect('breach');if(!hp)return finish(false)}
 }
 advanceShots(dt);
 for(let p of pads){
 if(p.type<0||(p.delay-=dt)>0)continue;
 let s=stats(p),target;
 for(let e of enemies)if(e.h>0&&(!target||e.d>target.d)&&dist(e,p)<=s.radius&&shots.reduce((n,v)=>n+(v.target===e?v.damage:0),0)<e.h+(e.shield||0))target=e;
 if(!target)continue;
 p.angle=Math.atan2(target.y-p.y,target.x-p.x)+Math.PI/2;p.delay=types[p.type][4];launchVolley(p,target,s.power)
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
// Ground, road edge, road, highlight and landscape motif for each chapter.
const scenes=[
 ['#317458','#564d38','#e5c18b','#86c75e','pine'],
 ['#a74426','#642a29','#ffb168','#eb7534','mesa'],
 ['#243365','#1c234f','#b2a9dd','#71eded','moon'],
 ['#865039','#452e28','#e6ae74','#68d9bf','ore'],
 ['#728e58','#334c3f','#efe4b4','#f7fbdf','peaks'],
 ['#116281','#393844','#c58c59','#ffda70','harbor'],
 ['#e3ad52','#97602b','#fff1ad','#17877a','dunes'],
 ['#294d45','#142e34','#b9be76','#c6e853','marsh'],
 ['#497f89','#263d55','#b5c2ba','#e1d8b1','ruins'],
 ['#49558d','#312a59','#f1ccaf','#f9eeff','sky'],
 ['#94673e','#4a362c','#ddd5b0','#e0a34a','canyon'],
 ['#327666','#1e4c50','#f6db92','#54dbea','lake'],
 ['#374252','#131c2c','#919ca7','#ffc032','factory'],
 ['#532e67','#291846','#daa5d4','#fa95fd','crystal'],
 ['#b75764','#733e45','#ffdc9b','#ffac39','meadow'],
 ['#164059','#071e39','#84bbb9','#a2fbff','storm'],
 ['#462d36','#1f1528','#b79681','#ff5b20','lava'],
 ['#9bcde3','#396087','#edfaff','#4aaff4','ice'],
 ['#605e37','#292c25','#c6a678','#dce285','trench'],
 ['#132542','#030f2a','#6c88ab','#3df3ff','core']
];
function landscape(rand){
 const [ground,edge,road,accent,kind]=scenes[map];
 const ink='#10233470';
 rect(0,0,960,600,ground);
 const pick=n=>Math.floor(rand()*n);
 const dots=(n,shade,w,h)=>{for(let i=0;i<n;i++)oval(pick(960),pick(600),w*(.3+rand()),h*(.3+rand()),shade)};
 const bands=(color,width,freq,slope)=>{
  for(let i=-7;i<14;i++){
   c.beginPath();
   for(let x=-15;x<990;x+=10)c.lineTo(x,80*i+x*slope+Math.sin(x*freq+i)*30);
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
 };
 const industrial=['core','factory','harbor','trench'].includes(kind);
 if(industrial){
  const n=kind==='core'?60:100;
  for(let x=0;x<960;x+=n)for(let y=0;y<600;y+=n){
   rect(x,y,n-3,n-3,'#020e2338');rect(x+4,y+4,n-11,2,'#ffffff26');
   oval(x+9,y+10,2,2,accent);if(kind==='core'&&rand()<.34)line(x,y,x+n,y,accent+'66',3)
  }
 }else{dots(160,'#14204312',46,29);dots(210,'#fafabc12',23,15)}
 switch(kind){
 case 'pine':dots(95,'#88cf493c',37,30);break;
 case 'mesa':bands('#f8753c70',29,.009,.42);bands('#501c3440',6,.009,.42);break;
 case 'moon':dots(450,'#bcefffad',1.8,1.8);for(let j=0;j<8;j++)ring(490,310,50+j*67,'#aeacff35',2);break;
 case 'ore':bands('#43283c6a',48,.024,-.4);bands('#52d9bc77',5,.024,-.4);break;
 case 'peaks':bands('#243e3f50',32,.012,-.12);break;
 case 'harbor':bands('#1284ac88',48,.008,.03);dots(230,'#c1fcff66',10,1.7);break;
 case 'dunes':bands('#ffd98580',44,.007,.13);bands('#fff3ab80',4,.007,.13);break;
 case 'marsh':dots(65,'#122d35a0',76,31);dots(90,'#a8fa6444',5,3);break;
 case 'ruins':for(let x=100;x<960;x+=340){rect(x,0,110,600,'#106c9d');rect(x,0,9,600,'#64ddee');rect(x+99,0,11,600,'#64ddee')}break;
 case 'sky':dots(36,'#ffecff33',100,29);bands('#b895ff45',23,.005,.1);break;
 case 'canyon':bands('#533a26a6',32,.016,.48);bands('#dac59970',17,.016,.48);break;
 case 'lake':for(let i=0;i<4;i++){oval(i*315,300+Math.cos(i*3)*234,205,153,'#dcd886');oval(i*315,300+Math.cos(i*3)*234,191,138,'#28abc7')}break;
 case 'factory':for(let i=0;i<6;i++){rect(i*200,0,11,600,ink);rect(i*200+4,0,4,600,'#c2d0d250')}break;
 case 'crystal':for(let i=0;i<25;i++){let x=pick(960),y=pick(600);for(let j=0;j<4;j++)ring(x,y,j*12+12,'#ee76ff44',3)}break;
 case 'meadow':bands('#ff9c4d78',38,.005,-.23);dots(600,'#ffd38085',3,3);break;
 case 'storm':bands('#068bb0aa',40,.03,.07);bands('#90eafc66',4,.03,.07);break;
 case 'lava':bands('#250e27',32,.027,-.4);bands('#fd421d',16,.027,-.4);bands('#ffad34',5,.027,-.4);dots(260,'#ff9939ac',2,2);break;
 case 'ice':for(let i=0;i<60;i++){let x=pick(960),y=pick(600);poly('#e1fcff60',x,y,x+84,y-75,x+128,y+42,x+16,y+52)}break;
 case 'trench':for(let x=0;x<960;x+=150)line(x,0,x-240,600,'#18180f45',42);break;
 case 'core':for(let x=0;x<960;x+=240)for(let y=0;y<600;y+=180){ring(x,y,35,'#3df3ff50',4);ring(x,y,45,'#3df3ff40',1)}break;
 }
 c.lineJoin='round';c.lineCap='round';
 for(const [w,col,dy] of [[83,'#08172b55',4],[77,edge,0],[69,industrial?accent:'#fff1d799',0],[61,road,0]]){
  c.beginPath();for(let p of path)c.lineTo(p.x,p.y+dy);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 const stone=['ruins','ice','ore','harbor','trench'].includes(kind);
 if(stone||industrial)for(let d=30;d<length-56;d+=kind==='harbor'?17:40){
  const p=position(d),q=position(d+1);c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
  if(stone)line(0,-30,0,30,'#0b17283d',3);
  if(industrial)for(const side of [-1,1])rect(-5,side*26-2,13,4,edge);
  c.restore()
 }
}
function landmark(x,y,r,rand){
 const [ground,edge,road,color,kind]=scenes[map];
 c.save();c.translate(x,y);c.scale(r/24,r/24);
 oval(2,6,23,15,'#03142855');
 switch(kind){
 case 'pine':
  if(rand()<.34)tile(15,5,0,0,52);
  else{rect(-4,4,8,18,'#422e29');for(let j=0;j<3;j++){const w=23-j*4,h=12-j*11;poly(['#104733','#228051',color][j],-w,h,0,h-27,w,h);poly('#08273540',0,h,0,h-27,w,h)}}break;
 case 'mesa':for(let i=0;i<3;i++){rect(-22+i*4,2-i*9,44-8*i,12,'#713029');oval(0,2-i*9,22-i*4,9,i===2?'#ffa25d':color)}break;
 case 'moon':oval(0,0,21,21,'#6957ac');oval(0,-4,17,17,color);oval(6,-9,14,14,'#372f71');break;
 case 'ore':tile(21,5,0,0,51);for(let i=0;i<4;i++){let u=rand()*23-12;poly(color,u,-9,u+6,-16,u+10,-4,u+3,6)}break;
 case 'peaks':poly('#253c49',-27,17,1,-27,25,17);poly('#829d99',1,-27,25,17,1,17);poly(color,-12,-6,1,-27,13,-5,5,-9,0,-3,-4,-10);break;
 case 'harbor':c.rotate(rand()*.6);rect(-21,-15,42,30,edge);rect(-18,-12,36,24,rand()<.5?'#d55838':color);for(let j=-14;j<18;j+=7)rect(j,-10,3,20,'#08152855');break;
 case 'dunes':oval(0,0,27,23,'#ffeaa1');oval(0,0,19,14,color);tile(19,5,-9,-10,40,rand()*5);break;
 case 'marsh':oval(0,0,25,16,'#1d5f5c');for(let j=0;j<3;j++){let u=j*12-12;line(u,8,u+4,-17,'#89b548',3);line(u+4,-16,u+5,-23,color,6)}break;
 case 'ruins':for(let i=-1;i<=1;i++){rect(14*i-6,-14,12,32,'#616974');rect(14*i-6,-14,12,23,color)}rect(-25,-18,50,8,'#fcf3cb');break;
 case 'sky':for(let j=0;j<4;j++)oval(j*11-16,-Math.sin(j)*8,15,12,color);break;
 case 'canyon':tile(20+Math.floor(rand()*3),5,-7,3,43);tile(21,5,10,-8,27);break;
 case 'lake':oval(0,0,23,20,'#105e7a');oval(0,0,21,16,color);tile(17,5,0,0,37,rand()*6);oval(0,0,5,5,'#fff1bc');break;
 case 'factory':rect(-24,-20,48,40,'#192530');rect(-19,-17,38,34,'#617382');for(let j=-12;j<14;j+=8)rect(j,-12,4,24,edge);rect(-20,12,40,4,color);break;
 case 'crystal':for(let j=-1;j<2;j++){c.save();c.rotate(j*.6);poly(color,-8,9,-10,-13,0,-28,10,-13,7,9);poly('#8b32cc',0,-28,10,-13,7,9,0,9);c.restore()}break;
 case 'meadow':tile(15,5,0,0,53);for(let j=0;j<9;j++)oval(rand()*34-17,rand()*25-13,5,5,j%2?'#fff5a6':color);break;
 case 'storm':for(let j=0;j<3;j++){let v=j*11-12;poly(color,-23,v+7,0,v-5,23,v+7,0,v+2)}break;
 case 'lava':oval(0,0,22,21,'#201e29');oval(0,0,15,13,color);oval(0,0,9,7,'#ffcc55');oval(0,0,6,4,'#bc2818');break;
 case 'ice':for(let i=0;i<6;i++){c.rotate(Math.PI/3);line(0,0,0,23,'#faffff',5);line(-6,11,0,16,'#fff',3);line(6,11,0,16,'#fff',3)}break;
 case 'trench':c.rotate(.3);for(let i=0;i<3;i++){rect(-20,i*11-18,40,11,'#36311c');rect(-18,i*11-17,36,8,road);rect(-2,i*11-17,4,8,'#826038')}break;
 case 'core':for(let i=0;i<3;i++){c.rotate(Math.PI/4);rect(-19+i*5,-19+i*5,38-i*10,38-i*10,i===1?edge:color)}break;
 }
 c.restore()
}
function terrain(){
 back=document.createElement('canvas');back.width=960;back.height=600;c=back.getContext('2d');
 let seed=345+map,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 landscape(rand);
 for(let i=0;i<220;i++){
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
 if(pads.some(p=>dist(p,{x,y})<75)||path.some((b,i)=>{let a=path[i-1];return i&&x>=Math.min(a.x,b.x)-72&&x<=Math.max(a.x,b.x)+72&&y>=Math.min(a.y,b.y)-70&&y<=Math.max(a.y,b.y)+90}))continue;
 let r=15+rand()*16;if(trees.every(t=>dist(t,{x,y})>t.r+r+4))trees.push({x,y,r})
 }
 for(let {x,y,r} of trees.sort((a,b)=>a.y-b.y)){
 landmark(x,y,r,rand)
 }
 let {x,y}=path.at(-1);
 oval(x,y+4,40,40,'#16293288');tile(19,7,x,y,94);
 outlined('#0c385b',x-25,y-21,x,y-30,x+25,y-21,x+22,y+10,x,y+30,x-22,y+10);
 poly('#4fe1ec',x-18,y-16,x,y-23,x+18,y-16,x+15,y+7,x,y+22,x-15,y+7);
 rect(x-10,y-9,20,18,'#164067');rect(x-4,y,8,10,'#a8ffff');
 for(let j=-1;j<=1;j++)rect(x+8*j-2,y-13,4,6,'#164067');
 let g=c.createRadialGradient(480,300,190,480,300,570);g.addColorStop(0,'transparent');g.addColorStop(1,'#08142955');rect(0,0,960,600,g);
 c=ctx;c.lineCap='round'
}
// All ranks share the original sprite and pivot. The trim rotates in local coordinates.
const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let sparks=[];
function pulse(x,y,color,label='',size=32){
 if(reduced||sparks.length>36)return;
 sparks.push({x,y,color,label,size,at:time})
}
function ring(x,y,r,color,w){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
}
function badge(x,y,str,color){
 c.textAlign='center';c.font='900 22px system-ui';c.strokeStyle='#071421';c.lineWidth=5;
 c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
}
function feedback(){
 for(const f of sparks){
  let t=(time-f.at)/.65;if(t<0||t>=1)continue;
  c.save();c.translate(f.x,f.y);c.globalAlpha=1-t*t;
  if(t<.55)ring(0,0,f.size*(.45+t),f.color,4-6*t);
  for(let j=0;j<7;j++){
   c.rotate(2*Math.PI/7);
   let r=f.size*(.48+Math.sqrt(t)*(.45+j%3*.26));
   line(r,0,r+(1-t)*9,0,f.color,4*(1-t))
  }
  if(f.label)badge(0,-25-t*37,f.label,f.color);
  c.restore()
 }
}
function outlined(fill,...coords){
 poly(fill,...coords);c.closePath();c.lineWidth=3;c.strokeStyle='#101725';c.stroke()
}
function unitArt(k,x,y,a,t=0){
 const ink='#101725',body=['#eb3545','#ef3829','#a52841','#91216b','#ff7124','#3269d4','#007d6a','#7732c5'][k];
 c.save();c.translate(x,y);c.rotate(a);c.lineJoin='round';
 if(k===0||k===4){
  let step=Math.sin(t*14)*3;
  for(let s of [-1,1]){
   oval(-7+s*step,s*7,10,6,ink);
   oval(s*step,s*12,8,6,ink);oval(s*step,s*12,5,3,body)
  }
  oval(0,0,14,14,ink);oval(0,0,11,11,body);
  poly('#ffb197',-8,-5,-3,-10,3,-10,-3,-6);
  rect(3,-8,8,16,ink);rect(6,-5,3,10,'#fff8b2');
  if(k===4)for(let u of [-19,-26])poly('#fff1b1',u,-8,u+6,0,u,8,u-4,8,u+1,0,u-4,-8)
 }else if(k===1||k===7){
  for(let s of [-1,1]){
   c.save();c.scale(1,s);
   outlined(body,12,3,-6,22,-13,21,-9,6,-20,11,-22,6,-16,1);
   poly('#ffdf8c',2,9,-7,18,-9,17,-4,9);c.restore()
  }
  outlined(k===1?'#f84e38':'#a977ff',24,0,6,-7,-15,-6,-18,0,-15,6,6,7);
  oval(7,0,8,4,ink);oval(9,0,4,2,'#acffff');
  poly('#ffbe38',-17,-3,-27-Math.sin(t*20)*4,0,-17,3)
 }else{
  if(k===3)c.scale(1.21,1.21);
  for(let s of [-1,1]){
   rect(-21,s*15-6,41,12,ink);
   for(let j=-17;j<18;j+=8)rect(j,s*15-3,5,6,'#56637a')
  }
  outlined(body,-21,-8,-15,-14,14,-14,21,-8,21,8,14,14,-15,14,-21,8);
  rect(-13,-11,24,3,'#fffae877');rect(16,-7,3,4,'#fff7ba');rect(16,3,3,4,'#fff7ba');
  if(k===6){rect(-12,-3,20,6,'white');rect(-5,-10,6,20,'white')}
  else if(k===5){outlined('#77ccff',-12,0,-7,-9,7,-9,11,0,7,9,-7,9);oval(0,0,5,5,'#184393')}
  else{
   rect(2,-5,24,10,ink);rect(3,-2,21,4,'#f1d5a1');
   oval(-3,0,12,12,ink);oval(-3,0,9,9,k===3?'#ffbd34':'#ff4b3b');
   if(k===3)poly(ink,-9,-5,3,-6,-2,0,3,6,-9,5)
   else rect(-7,-5,4,10,'#ffb495')
  }
 }
 c.restore()
}
function drawUnit(e){
 const {k,x,y}=e,q=position(e.d+1),r=[18,23,22,28,18,23,22,23][k];
 oval(x+3,y+5,r+2,r*.85,'#25162968');
 if(freeze||e.slow>0)ring(x,y,r+3,'#affaff',5);
 if(e.shield>0)ring(x,y,r+4,'#2874e6',4);
 unitArt(k,x,y,Math.atan2(q.y-y,q.x-x),time);
 if(time-e.flash<.075)ring(x,y,r+1,'#fff6bc',3);
 const v=y-r-11;
 rect(x-r-1,v-1,r*2+2,9,'#171727');
 rect(x-r+1,v+1,r*2-2,5,'#582639');
 rect(x-r+1,v+1,(r*2-2)*Math.max(0,e.h/e.max),5,k===3?'#ffc243':'#ff4343');
 if(e.shield>0)rect(x-r+1,v-3,(r*2-2)*Math.min(1,e.shield/(e.max*.35)),3,'#53e8ff')
}
function towerShell(k,level,col,metal){
 const dark='#122131',tone=['#19af74','#4b89b3','#de382b','#7651ba'][k];
 const trim=level===1?'#a3bac7':metal;
 // Preserve each family’s profile while the crest and side panels grow.
 const shape=[
 [-20,-1,-15,-6,15,-6,20,-1,20,13,10,22,-10,22,-20,13],
 [-18,-13,18,-13,18,4,9,14,-9,14,-18,4],
 [-21,1,-12,-7,12,-7,21,1,21,14,13,21,-13,21,-21,14],
 [-21,-13,21,-13,21,12,13,19,-13,19,-21,12]
 ][k];
 if(k!==3){
  const gap=[0,7,6][k],w=k===0?7:5;
  for(const x of gap?[-gap,gap]:[0]){
   const y=k===1?-24:-28;
   rect(x-w-1,y,2*w+2,27,dark);rect(x-w+2,y+3,2*w-4,22,'#7193a8');
   rect(x-w+2,y+3,3,21,'#dceaf0');rect(x-w+1,y+4,2*w-2,level+1,trim)
  }
 }
 outlined(tone,...shape);
 c.save();c.clip();rect(-24,11,48,14,'#091b3344');
 rect(-20,k===1||k===3?-11:-4,40,3,'#ffffff44');c.restore();
 if(k===3){
  for(let x of [-9,9]){
   outlined('#ff5743',x,-23,x+6,-14,x+5,8,x-5,8,x-6,-14);
   rect(x-4,-11,8,14,'#e9f4ff');rect(x-3,3,6,3,col)
  }
 }
 if(level>=2){
  for(let s of [-1,1]){
   c.save();c.scale(s,1);
   const offset=k===1||k===3?-7:0;
   c.translate(0,offset);
   if(level===3){
    outlined(trim,16,-4,24,-1,27,9,19,18,13,12);
    poly(col,19,0,23,2,24,9,20,13);
    rect(19,3,4,5,'#fff8c4')
   }else{
    outlined(trim,15,-2,22,2,21,12,14,16,13,9)
   }
   c.restore()
  }
 }
}
function paintTower(k,level,x,y,angle=0,focus=false){
 const color=types[k][1],metal=['','#b1c8d0','#dfedfa','#ffd165'][level];
 c.save();c.translate(x,y);
 c.scale(1+(level-1)*.055,1+(level-1)*.055);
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
 towerShell(k,level,color,metal);
 if(level>1){
  const dark='#233444',gold=level===3;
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
const emblems=new Map();
function emblem(k,isUnit=false){
 if(!atlas)return '';
 const key=(isUnit?'unit':'tower')+k;
 if(!emblems.has(key)){
  const old=c,icon=document.createElement('canvas');icon.width=icon.height=112;
  c=icon.getContext('2d');c.translate(56,56);
  if(isUnit){c.scale(1.8,1.8);unitArt(k,0,0,-Math.PI/4)}
  else{c.scale(1.54,1.54);paintTower(k,1,0,0)}
  c=old;emblems.set(key,icon.toDataURL())
 }
 return '<img class="gem emblem" alt="" src="'+emblems.get(key)+'">'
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
 let {x,y}=selected,r=stats(selected).radius;oval(x,y,r,r,'#a2efff24');c.strokeStyle='#cefaff';c.lineWidth=2;c.stroke()
 }
 for(let p of pads){
 let {x,y,type:k}=p;
 if(k>=0){paintTower(k,p.level,x,y,p.angle,p===selected);continue}
 let border=p===selected||choice>=0?'#ffcf62':'#eef6ea';
 oval(x,y+4,32,32,'#10231e66');oval(x,y,31,31,border);oval(x,y,28,28,'#344756');
 tile(13,12,x,y,44+Math.sin(time*3)*3)
 }
 for(let e of enemies)drawUnit(e);
 for(const s of shots)paintShot(s);
 feedback();
 if(freeze){c.strokeStyle='#93f6ff';c.lineWidth=10;c.strokeRect(0,0,960,600);badge(480,36,'❄ '+Math.ceil(freeze),'#bcffff')}
}
let last=0;
function frame(now){
 if(home){last=now;requestAnimationFrame(frame);return}
 let dt=Math.min(.1,(now-last)/1000);last=now;
 if(!paused&&!over)for(let i=0;i<speed*4&&!over;i++)tick(dt/4);
 if(active&&!paused&&(saveTime+=dt)>=2)save();
 draw();requestAnimationFrame(frame)
}
function receipt(label){
 const node=$('receipt');node.textContent=label;
 if(!node.animate)return;
 node.getAnimations().forEach(a=>a.cancel());
 node.animate([{opacity:1,transform:'translate(-50%,4px)'},{opacity:1,offset:.75,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,0)'}],{duration:1550})
}
function setupDisplay(){
 if(typeof window==='undefined')return;
 if(window.ResizeObserver){
  const fit=new ResizeObserver(()=>{
   const w=field.getBoundingClientRect().width;
   if(!w)return;
   const width=Math.min(2400,8*Math.round(w*window.devicePixelRatio/8));
   if(width===field.width)return;
   field.width=width;field.height=width*5/8;
   ctx.setTransform(width/960,0,0,width/960,0,0);ctx.lineCap='round';
   ctx.imageSmoothingQuality='high';
   if(!home&&back)draw()
  });
  fit.observe(field)
 }
 document.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b||b.disabled)return;
  if(!reduced)b.animate([{filter:'brightness(1.45)'},{filter:'brightness(1)'}],{duration:220});
  if(['settings','dismiss','full','expand','homeBtn','reset'].includes(b.id))effect('tap')
 },true);
 const dialog=$('options');
 let resume=false;
 $('settings').onclick=()=>{
  resume=active&&!paused;
  if(resume)$('pause').click();
  dialog.showModal()
 };
 dialog.onclose=()=>{if(resume&&paused&&active&&!document.hidden&&!portrait.matches)$('pause').click();resume=false};
 $('dismiss').onclick=()=>dialog.close();
 $('reset').addEventListener('click',()=>dialog.close());
 if(document.fullscreenEnabled){
  for(const id of ['full','expand']){
   $(id).hidden=false;
   $(id).onclick=async()=>{
    try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else{
      await document.documentElement.requestFullscreen();
      if(matchMedia('(pointer:coarse)').matches)await screen.orientation?.lock?.('landscape')
     }
    }catch{}
   }
  }
  document.addEventListener('fullscreenchange',()=>{$('expand').textContent=document.fullscreenElement?'Tam ekrandan çık':'Tam ekran'})
 }
 const portrait=matchMedia('(orientation:portrait) and (max-width:960px)');
 portrait.addEventListener('change',()=>{if(portrait.matches&&!home&&active&&!paused)$('pause').click()});
}
function boot(){
 setupDisplay();
 field.width=1920;field.height=1200;ctx.scale(2,2);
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


