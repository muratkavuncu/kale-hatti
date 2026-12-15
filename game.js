"use strict";
const $=id=>document.getElementById(id),field=$('field'),ctx=field.getContext('2d');
const maps=[
['Çam Geçidi',[[-25,146],[260,146],[260,455],[515,455],[515,135],[760,135],[760,422],[914,422]],[[110,225],[185,73],[340,210],[177,370],[358,376],[446,525],[436,260],[605,212],[665,63],[838,256],[676,375],[838,505]],'#679951','#366840'],
['Kızıl Vadi',[[-25,450],[178,450],[178,125],[430,125],[430,450],[685,450],[685,160],[915,160]],[[85,369],[255,370],[97,196],[270,201],[350,62],[352,314],[509,207],[535,370],[600,518],[764,355],[602,222],[810,86]],'#bb814a','#814933'],
['Ay Ormanı',[[-25,112],[608,112],[608,302],[140,302],[140,498],[915,498]],[[123,193],[275,221],[410,187],[520,215],[693,157],[697,282],[65,350],[221,400],[363,380],[510,413],[654,380],[795,405]],'#498282','#28485d']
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
// Secondary routes join the main road. d measures progress to the same base on both routes.
const entries = {
 5:[-25,295], 9:[-25,330], 12:[-25,410],
 16:[158,-25], 19:[-25,360], 20:[-25,340]
};
function branch(id){
 const entry=entries[id+1];
 if(!entry)return null;
 const [[sx,sy],[x,y]]=maps[id][1], [u,v]=entry;
 const joinY=u===x?y:v,join=Math.abs(x-sx)+Math.abs(joinY-y);
 const span=Math.hypot(x-u,joinY-v);
 return {u,v,x,y:joinY,join,span,offset:join-span,line:[[u,v],[x,joinY]]}
}
const forks=maps.map((_,i)=>branch(i));
function routePoint(d,lane){
 const b=forks[map];
 if(!lane||!b||d>=b.join)return position(d);
 const t=(d-b.offset)/b.span;
 return {x:b.u+(b.x-b.u)*t,y:b.v+(b.y-b.v)*t}
}
function entrySigns(lane){
 const fork=forks[map];
 if(!fork||(lane!==0&&lane!==1))return;
 const p=routePoint((lane?fork.offset:0)+49,lane);
 c.save();c.translate(p.x,p.y);
 if(lane&&fork.u===fork.x)c.rotate(Math.PI/2);
 for(const x of [-10,2]){
  poly('#412a29',x-4,-16,x+3,-16,x+14,0,x+3,16,x-4,16,x+5,0);
  poly('#ffdb58',x,-13,x+2,-13,x+11,0,x+2,13,x,13,x+8,0)
 }
 c.restore()
}
const slot=()=> 'kh-save-v1-'+map;
let saveTime=0,storageOK=true;
function save(){
 if(home||demo||map===undefined)return;
 try{
  if(over)localStorage.removeItem(slot());
  else localStorage.setItem(slot(),JSON.stringify({map,pads,coins,hp,wave,enemies:enemies.map(({flash,...rest})=>rest),queue,gates,timer,active,speed,freeze,cool,siteVersion:2,focus:resources.findIndex(r=>r.focus),resources:resources.map(r=>r.h),paid:resources.map(r=>r.paid||0),flights:shots.map(v=>({...v,target:v.target.id!=null?-1-v.target.id:enemies.indexOf(v.target)}))}));
  localStorage.setItem('kh-last',map);
  storageOK=true;
 }catch{storageOK=false}
 saveTime=0;
 $('storage').textContent=storageOK?'':'Tarayıcıda kayıt yapılamıyor';
}
// Migrate the previous road layout once, retaining purchases and progress after the fork.
function adaptRoad(run){
 const oldLength={2:2686,3:2224,6:2424,8:2413,10:2854,11:2266,13:2968,16:2386,17:2945,19:2669}[map];
 if(!oldLength||!Array.isArray(run?.pads)||run.pads.length!==pads.length||
    !run.pads.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))||
    run.pads.every((p,i)=>!dist(p,pads[i])))return run;
 const next=pads.map(({x,y})=>({x,y,type:-1}));
 const built=run.pads.filter(p=>p.type>=0);
 while(built.length){
  let best=Infinity,from,to;
  for(const p of built)for(const q of next){
   if(q.type<0&&dist(p,q)<best){best=dist(p,q);from=p;to=q}
  }
  if(!from)return null;
  if(Array.isArray(run.flights))for(const shot of run.flights){
   if(shot?.fromX===from.x&&shot.fromY===from.y){shot.fromX=to.x;shot.fromY=to.y}
  }
  Object.assign(to,{...from,x:to.x,y:to.y});
  built.splice(built.indexOf(from),1)
 }
 run.pads=next;
 const join=forks[map]?.join||0;
 if(Array.isArray(run.enemies))for(const e of run.enemies){
  if(!Number.isFinite(e?.d))continue;
  if(e.d>join)e.d=join+(e.d-join)*(length-join)/(oldLength-join);
  Object.assign(e,routePoint(e.d,e.lane))
 }
 return run
}
function restore(){
 try{
  const r=adaptRoad(JSON.parse(localStorage.getItem(slot())));
  if(!r||r.map!==map||r.pads.length!==pads.length)return;
  const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  if(!valid(r.hp,15)||!r.hp||!valid(r.wave,10)||!valid(r.coins,100000)||!valid(r.speed,3)||!r.speed||
    typeof r.active!=='boolean'||(!r.active&&r.wave===10)||![r.timer,r.cool,r.freeze].every(Number.isFinite)||
    !r.queue.every(k=>valid(k,7))||!r.enemies.every(e=>valid(e.k,7)&&[e.x,e.y,e.h,e.max,e.v,e.d,e.slow].every(Number.isFinite))||
    !r.pads.every((p,i)=>p.x===pads[i].x&&p.y===pads[i].y&&(p.type===-1||valid(p.type,3)&&valid(p.level,3)&&p.level>0&&[p.spent,p.delay,p.angle].every(Number.isFinite))))return;
  ({pads,coins,hp,wave,enemies,queue,timer,active,speed,freeze,cool}=r);
  gates=forks[map]&&Array.isArray(r.gates)&&r.gates.length===queue.length&&r.gates.every(v=>v===0||v===1)?r.gates:queue.map(()=>0);
  speed=Math.min(speed,2);
  for(const e of enemies)delete e.flash;
  loadResources(r.resources,r.paid,r.siteVersion);
  const focus=r.siteVersion===2?r.focus:pads.find(p=>p.type>=0&&p.mine!=null)?.mine;
  if(r.resources?.length!==3&&valid(focus,resources.length-1)&&canTargetChest(resources[focus]))resources[focus].focus=true;
  for(const p of pads)delete p.mine;
  const resolveTarget=i=>i<0?(r.resources?.length===3?null:resources[-1-i]):enemies[i];
  // Older saves can contain chest shots launched without a range check.
  const inRange=v=>v.target>=0||(v.level>=1&&v.level<=3&&
   dist({x:v.fromX,y:v.fromY},resolveTarget(v.target))<=stats({type:v.kind,level:v.level}).radius);
  if(Array.isArray(r.flights))shots=r.flights.filter(v=>v&&valid(v.kind,3)&&Number.isInteger(v.target)&&resolveTarget(v.target)?.h>0&&[v.age,v.duration,v.damage,v.fromX,v.fromY,v.side,v.level].every(Number.isFinite)&&v.duration>0&&inRange(v)).map(v=>({...v,target:resolveTarget(v.target)}));
  paused=active;
 }catch{}
}
function openMap(){
 start();restore();lastStats=null;panel();hud();save()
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
 const limit=syncStageOptions();
 if(!maps[+$('map').value]||+$('map').value>limit)$('map').value=limit;
 lastStats=null;tracks=[];remains.length=0;sparks=[];demo=false;prepare(+$('map').value);
 coins=225+20*levels[0];hp=15;wave=0;time=timer=cool=freeze=0;speed=1;
 enemies=[];shots=[];queue=[];gates=[];selected=null;choice=-1;active=paused=over=false;
 terrain();panel();hud();
}
const sessionStars=[];
function best(id=map){
 let n=0;
 try{n=Number(localStorage.getItem('kale-v1-'+id))}catch{}
 return Math.max(sessionStars[id]||0,[1,2,3].includes(n)?n:0)
}
function finish(win){
 over=true;active=false;let stars=win?1+(hp>=8)+(hp===15):0;
 const gained=Math.max(0,stars-best());
 if(win&&!demo){
  sessionStars[map]=Math.max(best(),stars);
  try{localStorage.setItem('kale-v1-'+map,sessionStars[map])}catch{}
  syncStageOptions()
 }
 $('title').textContent=win?'Geçit korundu!':'Üs düştü';
 if(!win)$('score').textContent='Dalga '+wave+' / 10';
 if(win){
  $('score').innerHTML='<div class="awards">'+[0,1,2].map(i=>'<span class="'+(i<stars?'earned':'empty')+'">★</span>').join('')+'</div>'+hp+' can kaldı'+(gained&&!demo?' · +'+gained+' yıldız':'')
 }
 $('next').textContent=win?(map<maps.length-1?'Sonraki cephe':'Ana menü'):'Tekrar oyna';
 effect(win?'win':'loss');hud();if(win)shower($('veil'),36,true);save()
}
function hud(){
 const upgrade=$('cards').children[0];
 if(selected&&upgrade?.className==='action upgrade')upgrade.disabled=coins<stats(selected).cost;
 $('gold').textContent='● '+coins;$('life').textContent='♥ '+hp;$('wave').textContent='Dalga '+wave+'/10';
 $('speed').textContent=speed+'×';$('pause').textContent=paused?'▶ Devam':'Ⅱ Duraklat';
 $('veil').hidden=!paused&&!over;
 if(paused){$('title').textContent='Duraklatıldı';$('score').textContent='';$('next').textContent='Devam et'}
 $('go').disabled=active||paused||over;$('go').textContent=over?'Oyun bitti':active?'Kalan düşman · '+(queue.length+enemies.length):'▶  '+(wave+1)+'. dalgayı başlat';
 $('spell').disabled=!active||paused||over||cool>0;
 $('spell').textContent='❄ Buzul · '+(cool>0?Math.ceil(cool)+' sn':'3 sn dondur');
 $('record').textContent=maps[map][0]+'   '+ '★'.repeat(best())+'☆'.repeat(3);
 const units=active?queue.concat(enemies.map(e=>e.k)):roster(wave+1);
 $('intel').textContent=over?'':(active?'Kalan birlikler':'Sonraki dalga')+'  ·  '+[...new Set(units)].map(k=>{
  const name=unitsDB[k][0];
  let n=units.filter(i=>i===k).length;return n?n+' '+name:''
 }).filter(Boolean).join('  ·  ');
 $('pause').disabled=over;showStats();
}
function stats(t){
 let a=types[t.type];return {power:Math.round(a[3]*1.72**(t.level-1)*(1+.05*levels[1])),radius:a[5]+5*levels[2]+12*(t.level-1),cost:Math.round(a[2]*t.level*.8)}
}
const towerActions={
 upgrade:['Yükselt','M3 11 12 3 21 11 M3 20 12 12 21 20'],
 sell:['Sat','M4 8v12h16V8H4 M5 8V5l12-2v5 M20 12h-6v4h6'],
 cancel:['Vazgeç','M5 5 19 19 M19 5 5 19'],
 maxed:['Maksimum','M3 13 9 19 21 5']
};
function panel(){
 let box=$('cards'),p=selected;box.replaceChildren();towerPreview(p);
 function button(html,fn,highlight=false){
 let b=document.createElement('button');b.innerHTML=html;if(highlight)b.className='active';
 b.onclick=()=>{if(!paused&&!over){if(b.className==='action cancel'||html.includes('emblem'))effect('tap');fn();hud();save()}};box.append(b);return b
 }
 function action(kind,amount,fn){
  const [label,path]=towerActions[kind];
  const icon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const b=button('<span class="actLabel">'+icon+label+'</span>'+(amount?'<b>'+amount+' altın</b>':''),fn);
  b.className='action '+kind;b.disabled=kind==='maxed'||(kind==='upgrade'&&coins<amount)
 }
 function note(s){$('hint').className=s.includes('gerekiyor')?'warn':'';$('hint').textContent=s;if($('hint').className){glint($('hint'),'#ff8466');glint($('gold'),'#ff8466')}}
 if(p&&p.type>=0){
 let a=types[p.type],s=stats(p),refund=Math.floor(.7*p.spent);
 $('heading').textContent=a[0]+' · Seviye '+p.level;
 const future=p.level<3?stats({...p,level:p.level+1}):null;
 note('Hasar '+s.power+(future?' (+'+(future.power-s.power)+')':'')+' · Menzil '+s.radius+(future?' (+'+(future.radius-s.radius)+')':''));
 if(p.level<3)action('upgrade',s.cost,()=>{
 if(coins<s.cost)return note((s.cost-coins)+' altın daha gerekiyor.');
 coins-=s.cost;receipt(s.cost+' altın harcandı · Kalan '+coins);p.spent+=s.cost;p.level++;if(!reduced)rankUpAt.set(p,time);pulse(p.x,p.y,'#ffdd70','Sv. '+p.level,54);effect('upgrade');panel();shower($('ranks'));glint($('heading'))
 });else {action('maxed',null,()=>{})}
 action('sell','+'+refund,()=>{effect('sell');collectGold(p);pulse(p.x,p.y,'#ff827c','',36);coins+=refund;receipt('+'+refund+' altın · Kalan '+coins);p.type=-1;rankUpAt.delete(p);firing.delete(p);const target=resources.find(r=>r.focus);if(target&&!canTargetChest(target))clearFocus();selected=null;panel()});
 }else{
 $('heading').textContent=p?'KULE İNŞA ET':'KULELER';
 note('');
 types.forEach(([name,color,cost,,,,desc],i)=>button('<b>● '+cost+'</b>'+emblem(i)+name+'<small>'+desc+'</small>',()=>{
 if(coins<cost)return note((cost-coins)+' altın daha gerekiyor.');
 if(p){coins-=cost;receipt(cost+' altın harcandı · Kalan '+coins);Object.assign(p,{type:i,level:1,spent:cost,delay:0,angle:0});selected=null;choice=-1;pulse(p.x,p.y,types[i][1],'',50);effect('build')}
 else choice=choice===i?-1:i;
 panel()
 },choice===i))
 }
 if(p||choice>=0)action('cancel',null,()=>{choice=-1;selected=null;panel()});cascade(box)
}
field.onclick=e=>{
 if(paused||over)return;
 effect('tap');let r=field.getBoundingClientRect(),q={x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*600/r.height};
 const resource=resources.find(r=>r.h>0&&dist(r,q)<=36);
 if(resource)return orderResource(resource);
 const nearest=pads.reduce((a,b)=>dist(a,q)<dist(b,q)?a:b);
 selected=dist(nearest,q)<Math.max(39,19*960/r.width)?nearest:null;
 if(selected?.type===-1&&choice>=0){let i=choice;choice=-1;panel();$('cards').children[i].click();return}
 choice=-1;panel()
};
$('map').onchange=()=>{
 const id=+$('map').value;
 if(!maps[id]||id>lastUnlocked()){$('map').value=map;return}
 save();openMap()
};
$('reset').onclick=()=>{
 if(!demo&&!over&&(wave||pads.some(p=>p.type>=0))&&!confirm('Bu haritadaki ilerleme silinsin mi? Kazandığın yıldızlar korunacak.'))return;
 if(demo){openMap();return}
 start();save()
};
$('next').onclick=()=>{if(paused)return $('pause').click();if(demo)return openMap();if(hp>0&&map===maps.length-1)return goHome();if(hp>0&&map<maps.length-1){$('map').value=map+1;openMap()}else{start();save()}};
$('speed').onclick=()=>{speed=speed===1?2:1;effect('tap');hud();save()};
$('pause').onclick=()=>{paused=!paused;effect('tap');hud();save()};
$('sound').onclick=toggleAudio;
$('spell').onclick=()=>{freeze=3;cool=25-2*levels[3];effect('frost');animateUI(field,[{filter:'brightness(1.38) saturate(.5)'},{filter:'none'}],520);hud();save()};
function roster(n){
 const count=7+n*2+Math.floor(map/5);
 const special=map<3?0:4+(n+map)%Math.min(4,1+Math.floor((map-3)/4));
 const list=[];
 function group(k,size){for(let i=0;i<size;i++)list.push(k)}
 // Faster groups lead so they rarely catch slower groups on the road.
 const fast=n<2?0:Math.floor(count*.30);
 const heavy=n<3?0:Math.max(3,Math.floor(count*.20));
 const extra=special&&n>=2?Math.max(3,Math.floor(count*.20)):0;
 const regular=count-fast-heavy-extra;
 const escort=n===5||n===10?2:0;
 group(1,fast);
 if(special===4||special===7)group(special,extra);
 group(0,regular-escort);
 if(special===5||special===6)group(special,extra);
 group(2,heavy);
 if(escort)list.push(0,3,0);
 return list
}
let gates=[];
function assignGates(list,n){
 if(!forks[map])return list.map(()=>0);
 let gate=n%2;
 const end=list.includes(3)?list.length-3:list.length;
 const single=list.slice(0,end).every(k=>k===list[0]);
 return list.map((k,i)=>{
  if(i===end)gate=1-gate;
  else if(i<end&&i>0&&(single?i===Math.ceil(end/2):k!==list[i-1]))gate=1-gate;
  return gate
 })
}
$('go').onclick=()=>{
 active=true;wave++;timer=0;queue=roster(wave);gates=assignGates(queue,wave);effect('wave');hud();save()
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
 let earned=false;
 for(const s of shots){
  const e=s.target;
  if(s.age<=0&&s.age+dt>0&&e.h>0){
   effect('hit'+s.kind,s.fromX,s.level);
   if(!reduced){
    const pad=pads.find(p=>p.x===s.fromX&&p.y===s.fromY&&p.type===s.kind);
    if(pad)firing.set(pad,{at:time,side:s.side})
   }
  }
  s.age+=dt;
  if(e.h<=0||s.age<s.duration)continue;
  if(e.id!=null){
   e.h=Math.max(0,e.h-s.damage);
   if(!e.h){
    const gain=e.reward-(e.paid||0);coins+=gain;earned=true;
    delete e.focus;collectGold(e);
    pulse(e.x,e.y,'#ffdf69','+'+gain,48,true);effect('sell');hud()
   }
   continue
  }
  if(s.kind===1&&e.k!==7)e.slow=frostDuration;
  if(s.kind===2)pulse(e.x,e.y,'#ff8538','',78);
  if(s.kind===3)pulse(e.x,e.y,'#df9eff','',24);
  for(const v of enemies){
   if(v.h<=0||(v!==e&&(s.kind!==2||dist(e,v)>=78)))continue;
   const absorbed=Math.min(v.shield||0,s.damage);
   if(absorbed)v.shield-=absorbed;
   v.flash=time;v.h-=s.damage-absorbed;
   if(v.h<=0){
    leaveRemains(v);
    pulse(v.x,v.y,'#ffe379','+'+unitsDB[v.k][4]);
    coins+=unitsDB[v.k][4];effect('down',v.x)
   }
  }
 }
 shots=shots.filter(s=>s.age<s.duration&&s.target.h>0);return earned
}
function paintShot(s){
 if(s.age<0)return;
 const {target:e,kind:k,side,level}=s;
 const u=Math.min(1,s.age/s.duration),dx=e.x-s.fromX,dy=e.y-s.fromY;
 const d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
 const size=level===1?.84:level===2?.98:1.11;
 const start=Math.min(d,-towerTip(k,level-1)*size);
 const gap=(8+level)*size;
 const travel=start+(d-start)*u,bend=side*(gap*(1-u)+22*Math.sin(Math.PI*u));
 const lift=k===2?Math.sin(Math.PI*u)*Math.min(52,d*.34):0;
 const x=s.fromX+travel*dx/d-bend*dy/d,y=s.fromY+travel*dy/d+bend*dx/d;
 if(k===2)oval(x,y+4,10,6,'#1c142152');
 c.save();c.translate(x,y-lift);c.rotate(a+side*Math.atan2(69*Math.cos(Math.PI*u)-gap,d-start));
 c.scale(1+.09*(level-1),1+.09*(level-1));
 const tier=level-1;
 if(tier&&k!==0){
  const hue=['#ffbf40','#84f3ff','#ff873f','#da94ff'][k];
  if(!reduced){
   c.shadowColor=hue;c.shadowBlur=tier*3;
   for(let i=0;i<tier*2;i++){
    const offset=(i%2?1:-1)*(3+i)*Math.sin(6*u+i);
    const r=2.6-i*.38;
    oval(-14-i*4,offset,r,r,hue)
   }
   c.shadowBlur=0
  }
  if(k===1)for(let side of [-1,1])poly(hue,1,side*4,-9,side*(6+2*tier),-7,side*2);
  if(k===2)for(let side of [-1,1])poly(hue,-3,side*9,-11-tier*5,side*7,-8,side*2);
 }
 if(k===0){
  const tail=-7-tier;
  poly('#603820',tail-1,-2.4,3,-2.4,7,0,3,2.4,tail-1,2.4);
  rect(tail,-1.35,3-tail,2.7,'#ffae26');
  poly('#fff3a0',-3,-1.35,3,-1.35,5.5,0,3,1.35,-3,1.35);
  if(tier)rect(tail+1,-1.35,1.5,2.7,'#fff6d5')
 }else if(k===1){
  outlined('#43daff',15,0,-4,8,-13,0,-4,-8);
  poly('#efffff',11,0,-6,0,-4,-5);
  if(!reduced)for(let j=0;j<3;j++)oval(-14-j*6,j%2?5:-4,3-j*.7,3-j*.7,'#c1faff')
 }else if(k===2){
  oval(0,0,12,12,'#3b1923');oval(0,0,9,9,'#fc5427');
  oval(-2,-2,6,6,'#ffbe42');oval(-4,-4,3,3,'#fff6be')
 }else{
  c.rotate(Math.PI/2);
  if(!reduced){
   poly('#b564ff',-5,11,0,27+tier*2+3*Math.sin(u*24),5,11);
   poly('#fff2a7',-3,12,0,21,3,12)
  }
  prismRocket(tier)
 }
 if(level===3){
  if(k===1)poly('#ffffff',9,0,-4,-3,-8,0,-4,3);
  if(k===2){ring(0,0,10,'#ffc035',2);oval(-2,-2,4,4,'#ffffd1')}
 }
 c.restore();

}
function fireTowers(dt){
 const earned=advanceShots(dt),focus=resources.find(r=>r.focus);
 for(let p of pads){
 if(p.type<0||(p.delay-=dt)>0)continue;
 let s=stats(p),target=focus&&dist(p,focus)<=s.radius?focus:null;
 if(!target)for(let e of enemies)if(e.h>0&&(!target||e.d>target.d)&&dist(e,p)<=s.radius&&shots.reduce((n,v)=>n+(v.target===e?v.damage:0),0)<e.h+(e.shield||0))target=e;
 if(!target)continue;
 p.angle=Math.atan2(target.y-p.y,target.x-p.x)+Math.PI/2;p.delay=types[p.type][4];launchVolley(p,target,s.power)
 }
 return earned
}
const remains=[];
function leaveRemains({k,x,y}){
 const foot=k===0||k===4,air=k===1||k===7,heavy=k===2||k===3;
 const a=(x*.071+y*.13+time*2)%6.28;
 remains.push({x,y,a,at:time,foot,air,heavy,life:foot?4:heavy?6:5,size:k===3?1.23:1});
 if(remains.length>48)remains.shift()
}
function drawRemains(){
 for(const m of remains){
  const t=time-m.at;
  if(t<0||t>=m.life)continue;
  const fade=Math.min(1,(m.life-t)/(m.life*.62));
  c.save();c.translate(m.x,m.y);c.scale(m.size,m.size);
  c.save();c.rotate(m.a);c.globalAlpha=fade*.76;
  if(m.foot){
   oval(0,0,10,6,'#31232299');oval(-4,1,5,4,'#241a1ab0');
   oval(-11,5,2,2,'#372724');oval(8,-5,3,2,'#372724')
  }else{
   const r=m.heavy?21:15;
   oval(0,0,r+4,r*.83,'#3b282344');oval(0,0,r,r*.68,'#271f21ae');
   oval(-2,1,r*.64,r*.48,'#171923cc');
   if(m.heavy){
    for(const s of [-1,1]){
     rect(-11+s*4,s*9-3,20,6,'#181c23');
     for(let i=0;i<4;i++)rect(-10+s*4+i*5,s*9-2,3,3,'#535455')
    }
    poly('#353338',-9,-5,4,-7,10,0,5,6,-6,4);
    rect(-5,-3,7,2,'#897569')
   }
   const u=reduced?1:Math.min(1,t/.36);
   for(let i=0;i<(m.air?6:4);i++){
    c.save();c.rotate(i*2.4);
    c.translate((r+2+i%3*4)*(1-(1-u)**3),0);c.rotate(u*i);
    if(m.air&&i<2){
     poly('#262b34',-8,-5,10,1,-5,5);
     poly('#9b8072',-6,-3,6,1,-5,0)
    }else{
     rect(-4,-2,8,5,'#22242b');rect(-3,-2,5,2,'#99918b')
    }
    c.restore()
   }
   if(m.heavy&&!reduced&&t<1.5){
    c.globalAlpha=(1-t/1.5)*.9;
    oval(-4,2,3,2,'#ff9036');oval(5,-3,2,2,'#ffd672')
   }
  }
  c.restore();
  if(m.heavy&&!reduced&&t<1.8){
   for(let i=0;i<4;i++){
    const u=(t-i*.18)/1.25;
    if(u<0||u>=1)continue;
    c.globalAlpha=.48*(1-u);
    oval(10*u+4*Math.sin(i*3.8),-4-u*34,5+7*u,6+6*u,'#373842')
   }
  }
  c.restore()
 }
}
let tracks=[];
function leaveTrack(e,prev){
 const k=e.k,flight=k===1||k===7,foot=k===0||k===4;
 const pitch=flight?7:foot?13:10,step=Math.floor(e.d/pitch);
 if(step===Math.floor(prev/pitch))return;
 const origin=e.lane?forks[map].offset:0;
 if(e.d-origin>36&&(step%12===0||e.d-origin<36+pitch))movementSound(k,e.x);
 if(reduced)return;
 const d=step*pitch,p=routePoint(d,e.lane),q=routePoint(d+1,e.lane);
 tracks.push({x:p.x,y:p.y,k,step,a:Math.atan2(q.y-p.y,q.x-p.x),at:time,life:flight?.58:foot?.97:1.28});
 if(tracks.length>180)tracks.shift()
}
function drawTracks(){
 for(const t of tracks){
  const u=(time-t.at)/t.life;
  if(u>=1)continue;
  const k=t.k;
  c.save();c.translate(t.x,t.y);c.rotate(t.a);c.globalAlpha=(1-u)*.69;
  if(k===0||k===4){
   const y=t.step%2?6:-6;
   oval(0,y,4,2.6,'#372219');oval(-5,y,1.6,2,'#372219');
   if(k===4)oval(-5,y,4+6*u,3+3*u,'#ffde9380')
  }else if(k===1||k===7){
   for(const side of [-1,1]){
    const y=side*(10+u*5);
    oval(-3,y,8,2+2*u,k===1?'#fff2ca':'#dbadff');
    if(k===7)oval(-3,y,6,1,'#ffffff')
   }
  }else{
   const w=k===3?18:14;
   for(const side of [-1,1]){
    rect(-4,side*w-4,7,8,'#2d231fc9');
    rect(-3,side*w-3,2,6,'#120e19a6');
    if(k===5||k===6)rect(-3,side*(w-6)-1,5,2,k===5?'#579aff':'#49f9c0')
   }
   if(k===3)oval(-5,0,9+8*u,7+6*u,'#e5bf8488')
  }
  c.restore()
 }
}
function tick(dt){
 time+=dt;
 while(remains.length&&time-remains[0].at>=remains[0].life)remains.shift();
 while(tracks.length&&time-tracks[0].at>1.3)tracks.shift();if(sparks.length)sparks=sparks.filter(f=>time-f.at<.65);
 if(!active){
  if((shots.length||resources.some(r=>r.focus))&&fireTowers(dt))save();
  return
 }
 let old=Math.ceil(cool);cool=Math.max(0,cool-dt);freeze=Math.max(0,freeze-dt);if(old!==Math.ceil(cool))hud();
 timer-=dt;
 if(queue.length&&timer<=0){
 let k=queue.shift(),unit=unitsDB[k],max=Math.round((34+12*wave+2*wave*wave)*unit[1]*(1+.035*map)*(wave>2?1.04:1));
 const lane=gates.shift()||0,d=lane?forks[map].offset:0;
 if(k===3){const mark=routePoint(d+115,lane);effect('boss');pulse(mark.x,mark.y,'#ffe16b','Komutan',45)}
 enemies.push({...routePoint(d,lane),d,lane,k,max,h:max,v:unit[2]+wave*2,slow:0,age:0,shield:k===5?Math.round(max*.35):0});
 timer=.94-wave*.032-.004*map;
 if(queue.length&&(gates[0]!==lane||queue[0]!==k)&&k!==3&&queue[0]!==3){
  timer+=.65;
  if(gates[0]===1&&lane===0)timer+=Math.max(0,forks[map].offset)/(unit[2]+wave*2)
 }
 hud()
 }
 for(let e of enemies){
 e.age=(e.age||0)+(freeze?0:dt);
 if(!freeze&&e.k===6&&e.h>0)e.h=Math.min(e.max,e.h+e.max*.03*dt);
 const boost=e.k===4&&e.age%3<.7?1.7:1;
 const prev=e.d;
 e.slow-=dt;if(!freeze)e.d+=dt*e.v*boost*(e.slow>0&&e.k!==7?.40:1);
 Object.assign(e,routePoint(e.d,e.lane));
 if(e.d>prev)leaveTrack(e,prev);
 if(e.d>=length){pulse(e.x-18,e.y,'#ff7368','−'+unitsDB[e.k][3]+' ♥',44);e.h=0;hp=Math.max(0,hp-unitsDB[e.k][3]);effect('breach');if(!hp)return finish(false)}
 }
 const earned=fireTowers(dt);
 let count=enemies.length;enemies=enemies.filter(e=>e.h>0);if(count!==enemies.length)hud();
 if(earned)save();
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
// Low-frequency contours and smaller patches share a stable seed for each map.
function groundNoise(rand){
 const values=Float32Array.from({length:16384},rand);
 const at=(x,y)=>values[(x&127)+((y&127)<<7)];
 return (x,y)=>{
  const i=Math.floor(x),j=Math.floor(y);
  let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
  return (1-v)*(at(i,j)*(1-u)+at(i+1,j)*u)+v*(at(i,j+1)*(1-u)+at(i+1,j+1)*u)
 }
}
const terrainCache=new Map();
const palettes=[
 ['#264737','#638452','#9da763'],['#66392c','#b6633e','#d18b55'],
 ['#142b3e','#294957','#557571'],['#4c3831','#8b634b','#a79470'],
 ['#34524b','#799170','#b0b478'],['#164359','#236676','#458e91'],
 ['#b78047','#dfb674','#f6d798'],['#1e4038','#486246','#93914f'],
 ['#405849','#69856c','#b8b18a'],['#384853','#627580','#9eaaac'],
 ['#715441','#aa805c','#d4b07e'],['#245645','#729555','#b0b975'],
 ['#283439','#516067','#787f79'],['#3b3346','#605169','#948092'],
 ['#67743b','#b99852','#d8b472'],['#1a3749','#316274','#738d90'],
 ['#282a2e','#50423e','#805448'],['#719dab','#bad3d5','#eff5f1'],
 ['#3e432b','#77754b','#aba077'],['#162835','#334854','#516874']
].map(row=>row.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))));
// Decks follow the same centre lines as the units, including the second entrance.
function waterfront(kind,shore){
 const branch=forks[map],routes=[path];
 if(branch)routes.push([{x:branch.u,y:branch.v},{x:branch.x,y:branch.y}]);
 const masonry=kind==='ruins',steel=kind==='storm';
 const [frame,rail,deck,trim]=({
  harbor:['#503326','#f0c987','#b87b46','#ffdd86'],
  storm:['#20384b','#97c6c8','#648699','#ffc256'],
  lake:['#543721','#ebc789','#b77f50','#ffe197'],
  ruins:['#34404b','#ebe1c4','#999b91','#fff1cf'],
  marsh:['#41352a','#c7ad72','#927049','#e1c788']
 })[kind];
 const spans=[];
 for(const route of routes)for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],l=dist(a,b);
  spans.push({a,l,u:(b.x-a.x)/l,v:(b.y-a.y)/l})
 }
 function supports(){
  for(const p of pads){
   if(Math.max(shore(p.x,p.y),shore(p.x+27,p.y),shore(p.x-27,p.y),shore(p.x,p.y+27),shore(p.x,p.y-27))<0)continue;
   let near,d=Infinity;
   for(const {a,l,u,v} of spans){
    const k=Math.min(l,Math.max(0,(p.x-a.x)*u+(p.y-a.y)*v));
    const q={x:a.x+k*u,y:a.y+k*v};
    if(dist(q,p)<d){near=q;d=dist(q,p)}
   }
   c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(near.y-p.y,near.x-p.x));
   rect(0,-8,d,25,'#071e2d80');rect(0,-11,d,22,frame);rect(0,-8,d,16,deck);
   for(let x=35;x<d;x+=8)rect(x,-8,2,16,'#151d243d');
   c.restore();
   c.save();c.translate(p.x,p.y);
   oval(3,8,45,40,'#081e2970');
   for(const [size,color] of [[42,frame],[39,rail],[36,deck]]){
    c.beginPath();
    for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;c.lineTo(size*Math.cos(a),size*Math.sin(a))}
    c.closePath();c.fillStyle=color;c.fill()
   }
   for(const x of [-25,25])for(const y of [-25,25])oval(x,y,3,3,frame);
   c.restore()
  }
 }
 function crossings(){
  c.save();c.beginPath();
  const posts=[];
  for(const {a,l,u,v} of spans){
   const runs=[];
   for(let k=0;k<=l;k+=8){
    const x=a.x+k*u,y=a.y+k*v;
    if(Math.max(shore(x,y),shore(x+29*v,y-29*u),shore(x-29*v,y+29*u))<-.006)continue;
    const last=runs.at(-1);
    if(last&&k-last.end<112)last.end=k+40;
    else runs.push({start:k-40,end:k+40})
   }
   for(let {start,end} of runs){
    if(start<58)start=-46;
    if(end>l-58)end=l+46;
    const x=a.x+u*start,y=a.y+v*start,w=end-start;
    c.rect(u?Math.min(x,x+u*w):x-46,v?Math.min(y,y+v*w):y-46,u?w:92,v?w:92);
    for(let k=48;k<=l-46;k+=64)if(k>=start&&k<=end)posts.push({x:a.x+k*u,y:a.y+k*v,u,v})
   }
  }
  c.clip();c.lineCap='butt';c.lineJoin='round';
  function ribbon(w,color,dy=0,dash=[]){
   c.beginPath();
   for(const route of routes){
    c.moveTo(route[0].x,route[0].y+dy);
    for(const p of route.slice(1))c.lineTo(p.x,p.y+dy)
   }
   c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=w;c.stroke();c.setLineDash([])
  }
  ribbon(86,'#00172473',9);ribbon(82,frame,4);ribbon(80,frame);ribbon(75,rail);
  ribbon(68,frame);ribbon(62,deck);
  const pitch=masonry?32:steel?28:13;
  ribbon(62,'#311f1633',0,[pitch-1,2*pitch+1]);
  ribbon(62,'#fff4d633',0,[3,pitch-3]);
  ribbon(62,'#17182465',0,[1.6,pitch-1.6]);
  if(steel)ribbon(4,'#ffe6a798',0,[17,15]);
  if(masonry)ribbon(1.5,'#41455066');
  for(const {x,y,u,v} of posts)for(const side of [-1,1]){
   const px=x+side*36*v,py=y-side*36*u;
   oval(px+2,py+5,8,8,'#0d1e298c');
   rect(px-6,py-6,12,13,frame);rect(px-4,py-5,8,8,trim);
   rect(px-2,py-3,4,4,deck)
  }
  c.restore()
 }
 return {supports,crossings}
}
function landscape(rand){
 const [ground,edge,road,accent,kind]=scenes[map];
 const industrial=['factory','core','harbor','trench'].includes(kind);
 const n=groundNoise(rand),colors=palettes[map];
 const water=['harbor','storm','lake','marsh','ruins'].includes(kind);

 const ocean=kind==='storm'||kind==='harbor';
 const stone=['ruins','ore','harbor','trench','factory','core'].includes(kind);
 function relief(x,y){
  const a=n(x/170,y/148),b=n(x/65+12,y/66+9),v=n(x/24+18,y/23);
  return .55*a+.3*b+.15*v
 }
 function bank(x,y,h){
  if(kind==='lake')return y/600+.12*Math.sin(x/140)+.48*(h-.5)-.67;
  if(kind==='ruins')return .099-Math.abs(x/960-.48-.14*Math.sin(y/112)+.15*(h-.5));
  if(kind==='marsh')return .46-h;
  if(ocean)return y/600+.13*Math.sin(x/172)+.53*(h-.5)-(kind==='storm'?.24:.35);
  return -1
 }
 const shore=(x,y)=>bank(x,y,relief(x,y));
 const docks=water?waterfront(kind,shore):null;
 const sea={
  harbor:[[68,184,176],[13,68,98]],storm:[[89,154,168],[20,47,76]],
  marsh:[[75,108,72],[21,68,65]],lake:[[102,202,182],[18,89,126]],
  ruins:[[103,169,154],[32,87,101]]
 }[kind];
 if(atlas){
  const t=document.createElement('canvas');t.width=480;t.height=300;
  const g=t.getContext('2d'),im=g.createImageData(480,300);
  for(let y=0;y<300;y++)for(let x=0;x<480;x++){
   const h=relief(x*2,y*2),b=bank(2*x,2*y,h);
   const patch=n(x/75,y/60);
   let a=colors[1],z=colors[patch>.5?2:0],blend=patch>.69||patch<.31?.16:.035;
   if(ocean&&b<=0){a=[121,119,105];z=[164,153,124];blend=.35}
   if(water&&b>0){
    [a,z]=sea;
    blend=b<.016?.02:b<.06?.34:b<.13?.64:.83
   }else if(water&&kind!=='marsh'&&b>-.023){
    a=kind==='storm'?[109,124,124]:[227,199,139];z=colors[1];blend=.15
   }
   const off=(y*480+x)*4;
   for(let j=0;j<3;j++)im.data[off+j]=a[j]+(z[j]-a[j])*blend;
   im.data[off+3]=255
  }
  g.putImageData(im,0,0);c.drawImage(t,0,0,960,600)
 }else rect(0,0,960,600,ground);
 if(kind==='factory'||kind==='core'){
  for(let x=0;x<960;x+=128)for(let y=0;y<600;y+=96){
   rect(x,y,125,93,'#8fa3ac21');rect(x+2,y+2,122,1,'#dde2de33');
   if(rand()<.22)rect(x+4,y+6,26,3,accent+'88')
  }
 }
 for(let i=0;i<100;i++){
  const x=rand()*960,y=rand()*600;
  if(shore(x,y)>0)line(x,y,x+12,y,'#ccffff4a',2);
  else if(!industrial&&rand()<.52){
   line(x,y,x-3,y-4,'#19311740',2);line(x+2,y,x+4,y-6,'#19311740',2)
  }
 }
 docks?.supports();
 // The softened road stays centred on the original movement coordinates.
 const pts=[],built=industrial||kind==='ruins';
 for(let d=0;d<length;d+=8){
  const a=position(Math.max(0,d-32)),b=position(Math.min(length,d+32)),p=position(d);
  const wobble=0;
  pts.push({x:(a.x+b.x+2*p.x)/4+wobble,y:(a.y+b.y+2*p.y)/4+wobble})
 }
 pts.push(path.at(-1));
 c.lineJoin='round';c.lineCap='round';
 const roadTone=['#c9a576','#db9966','#82a5ac','#c99c6a','#d6c293','#ae8155','#edd093','#b0a57a','#aaa99a','#b8af91','#cdb08a','#e2c796','#959792','#b697bc','#d8bb8a','#9aa79f','#966f59','#c7dfeb','#b39768','#889aa6'][map];
 for(const [w,col,dy] of [[83,'#06161642',4],[76,edge+'a8',1],[69,({ice:'#517c9b',moon:'#426b7b',lava:'#e2763c',crystal:'#775e94',sky:'#736456'})[kind]||(built?'#dec690':'#a58967'),0],[62,roadTone,0]]){
  const b=forks[map];
  if(b)line(b.u,b.v+dy,b.x,b.y+dy,col,w);
  c.beginPath();for(const p of pts)c.lineTo(p.x,p.y+dy);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let i=1;i<pts.length-1;i++){
  const p=pts[i],q=pts[i+1];
  c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
  if(stone&&i%(kind==='harbor'?2:5)===0)line(0,-30,0,30,'#261b183b',2);
  for(const s of [-1,1]){
   if(built){if(i%4===0)rect(-5,s*26-1,10,2,edge+'a0')}

  }
  c.restore()
 }
 docks?.crossings();
 if(['moon','crystal','ice','lava'].includes(kind)){
  c.save();c.lineCap='round';
  for(let i=0;i<pts.length-1;i+=2){
   const p=pts[i],q=pts[i+1];
   c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
   for(const side of [-1,1]){
    if(kind==='ice')line(-7,side*22,9,side*18,'#ffffff78',2);
    else if(kind==='lava')oval(0,side*32,4,2,'#ffc353bb');
    else oval(0,side*29,2.6,2,kind==='moon'?'#b7ffff':'#f6ceff')
   }
   c.restore()
  }
  c.restore()
 }
 if(kind==='factory'||kind==='core'||kind==='trench'){
  c.save();c.lineCap='butt';
  for(const [w,color] of [[59,kind==='core'?'#4f7889':'#544d44'],[55,kind==='core'?'#799bad':'#9c907b']]){
   c.beginPath();
   const fork=forks[map];
   if(fork){c.moveTo(fork.u,fork.v);c.lineTo(fork.x,fork.y)}
   c.moveTo(pts[0].x,pts[0].y);for(const p of pts)c.lineTo(p.x,p.y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  c.setLineDash([14,16]);c.lineWidth=3;c.strokeStyle=accent+'bb';c.stroke();c.restore()
 }
 return shore
}
function rock(x,y,r,rand,kind){
 c.save();c.translate(x,y);c.scale(r,r*(.58+.24*rand()));c.rotate((rand()-.5)*.9);
 const tone=kind==='ice'||kind==='peaks'?['#728591','#a7b6bd','#e5eeed']:
 ['mesa','dunes','canyon','ore'].includes(kind)?['#7b4935','#b67b54','#dea772']:
 kind==='lava'?['#2e2527','#493e41','#74605a']:['#3d4540','#747b70','#a2a598'];
 const a=.4+rand()*.5,b=rand()*.45;
 oval(.13,.29,1.09,.94,'#091b205e');
 poly(tone[0],-1,-.2,-.57,-.82,.35,-1,1,-.25,.86,.64,-.39,1,-.95,.51);
 poly(tone[1],-1,-.2,-.57,-.82,.35,-1,a,-b,.36,.43,-.61,.6);
 poly(tone[2],-.92,-.29,-.57,-.82,.35,-1,.14,-.56,-.49,-.2);
 c.restore()
}
function crown(x,y,r,rand,kind){
 const tones=kind==='moon'?['#10282d','#214448','#497166']:kind==='meadow'?['#454c26','#74752d','#ae9c44']:
 kind==='marsh'?['#233927','#496439','#879251']:['#163d2d','#325e35','#689040'];
 c.save();c.translate(x,y);c.scale(r/24,r/24);
 oval(6,9,25,20,'#0b201960');
 for(let i=0;i<8;i++){
  const a=i*2.4,u=Math.cos(a)*12,v=Math.sin(a)*11,w=9+rand()*6;
  oval(u,v,w,w*.88,tones[0]);oval(u-1,v-3,w*.91,w*.74,tones[1])
 }
 for(let i=0;i<5;i++){
  const u=rand()*23-14,v=rand()*20-14;
  oval(u,v,9,8,tones[1]);oval(u-2,v-4,7,5,tones[2])
 }
 c.restore()
}
function conifer(x,y,r,rand,kind){
    c.save();c.translate(x,y);c.scale(r/24,r/24);
    oval(4,9,19,11,'#0c1c2680');rect(-3,5,6,12,'#503e2b');
    for(let i=0;i<3;i++){
     const w=20-i*4,h=10-i*10,tip=h-26+rand()*3;
     poly(['#123933','#195340','#317357'][i],-w,h,0,tip,w,h,6,h-1,0,h+4,-9,h);
     poly(kind==='peaks'?'#cedbd8':'#97b95b88',-w,h,0,tip,1,h-9,-7,h-4)
    }
    c.restore()
}
function habitats(rand,bank){
 const kind=scenes[map][4];
 const woods=['pine','moon','peaks','marsh','meadow','lake','ruins','trench','sky'].includes(kind);
 const objects=[];
 for(let j=0;j<46&&objects.length<28;j++){
  const x=rand()*960,y=rand()*600;
  const tree=woods&&rand()<(kind==='pine'?.9:.62);
  const radius=22+rand()*9;
  for(let i=0;i<4;i++){
   const u=x+(rand()-.5)*104,v=y+(rand()-.5)*80;
   const r=radius*(i===0?1:.48+.42*rand());
   if(u<r||u>960-r||v<r||v>600-r||resources.some(q=>Math.hypot(q.x-u,q.y-v)<40+r)||bank(u,v)>.01||(forks[map]&&roadDistance(u,v,forks[map].line)<47+r)||roadDistance(u,v,maps[map][1])<47+r||pads.some(p=>Math.hypot(p.x-u,p.y-v)<43+r))continue;
   if(objects.some(o=>Math.hypot(u-o.x,v-o.y)<(r+o.r)*.76))continue;
   objects.push({x:u,y:v,r,tree:tree&&rand()>.17})
  }
 }
 let special=0;
 for(const o of objects.sort((a,b)=>a.y-b.y)){
  const {x,y,r,tree}=o;
  if(tree){
   if(['pine','peaks','sky'].includes(kind)&&r>10&&rand()<.72){
    conifer(x,y,r,rand,kind)
   }else crown(x,y,r,rand,kind);
   if(kind==='meadow')for(let i=0;i<4;i++)oval(x+rand()*r,y-r*rand(),2,2,'#ffd485');
   if(kind==='moon')oval(x-4,y-3,2,2,'#c3fef6')
  }else if(r>17&&special<2&&['harbor','trench','factory','ruins','core','crystal','marsh'].includes(kind)){
   special++;landmark(x,y,r,rand)
  }else rock(x,y,r,rand,kind)
 }
}
function landmark(x,y,r,rand){
 const [ground,edge,road,color,kind]=scenes[map];
 c.save();c.translate(x,y);c.scale(r/24,r/24);
 oval(2,6,23,15,'#03142855');
 switch(kind){
 case 'harbor':c.rotate(rand()*.6);rect(-21,-15,42,30,edge);rect(-18,-12,36,24,rand()<.5?'#d55838':color);for(let j=-14;j<18;j+=7)rect(j,-10,3,20,'#08152855');break;
 case 'marsh':oval(0,0,25,16,'#1d5f5c');for(let j=0;j<3;j++){let u=j*12-12;line(u,8,u+4,-17,'#89b548',3);line(u+4,-16,u+5,-23,color,6)}break;
 case 'ruins':for(let i=-1;i<=1;i++){rect(14*i-6,-14,12,32,'#616974');rect(14*i-6,-14,12,23,color)}rect(-25,-18,50,8,'#fcf3cb');break;
 case 'factory':rect(-24,-20,48,40,'#192530');rect(-19,-17,38,34,'#617382');for(let j=-12;j<14;j+=8)rect(j,-12,4,24,edge);rect(-20,12,40,4,color);break;
 case 'crystal':for(let j=-1;j<2;j++){c.save();c.rotate(j*.6);poly(color,-8,9,-10,-13,0,-28,10,-13,7,9);poly('#8b32cc',0,-28,10,-13,7,9,0,9);c.restore()}break;
 case 'trench':c.rotate(.3);for(let i=0;i<3;i++){rect(-20,i*11-18,40,11,'#36311c');rect(-18,i*11-17,36,8,road);rect(-2,i*11-17,4,8,'#826038')}break;
 case 'core':for(let i=0;i<3;i++){c.rotate(Math.PI/4);rect(-19+i*5,-19+i*5,38-i*10,38-i*10,i===1?edge:color)}break;
 }
 c.restore()
}
let resources=[];
// Art direction per stage. Each pair of digits anchors a group in a 10 × 10 sketch.
// Original anchors and weights preserve chest positions and payouts in existing saves.
const sites={
 pine:'fir13 fir16 oak32 fir51 ridge63 oak86',
 mesa:'ridge04 rock20 ridge46 rock62 ridge88',
 moon:'oak13 oak23 rock48 oak78 oak93',
 ore:'vein01 vein24 rock42 vein64 ridge79 vein96',
 peaks:'fir01 ridge16 fir32 ridge54 fir70 ridge88',
 harbor:'cargo21 cargo51 raft46 raft85',
 dunes:'rock02 ridge24 rock58 ridge76',
 marsh:'reed04 oak23 reed34 oak51 reed66 reed85 oak91',
 ruins:'arch13 rock29 arch42 oak67 arch85',
 sky:'ridge06 fir14 ridge32 ridge59 fir72 rock85',
 canyon:'ridge08 rock24 ridge48 ridge60 rock75',
 lake:'oak03 oak22 rock34 oak62 oak81 rock94',
 factory:'cache12 cache36 cache61 cache84',
 crystal:'gem06 gem21 rock34 gem58 gem70 gem96',
 meadow:'oak00 oak13 oak35 rock48 oak61 oak75 oak87',
 storm:'raft15 raft39 cargo51 raft76 raft94',
 lava:'basalt14 basalt30 ridge48 basalt62 basalt87',
 ice:'frost07 frost24 ridge42 frost58 frost75 ridge90',
 trench:'oak13 supply22 supply46 oak58 supply73 oak91',
 core:'cell02 cell27 cell51 cell75 cell98'
};
function placeResources(bank){
 const candidates=[],kind=scenes[map][4];
 for(let y=52;y<=552;y+=10)for(let x=44;x<=916;x+=10){
  const q={x,y},d=Math.min(...pads.map(p=>dist(p,q)));
  if(d<85||d>137||roadDistance(x,y,maps[map][1])<73||
     (forks[map]&&roadDistance(x,y,forks[map].line)<73))continue;
  const shore=bank(x,y);
  candidates.push({x,y,shore})
 }
 resources=[];
 for(const token of sites[kind].split(' ')){
  const terrainHint=token.slice(0,-2),anchor={x:48+96*token.at(-2),y:30+60*token.at(-1)};
  let best,lowest=Infinity;
  for(const q of candidates){
   const separation=Math.min(155,...resources.map(r=>dist(q,r)));
   if(separation<102)continue;
   const unsuitable=terrainHint==='raft'?q.shore<.04:terrainHint==='reed'?false:q.shore>-.03;
   const cost=dist(q,anchor)-.38*separation+(unsuitable?900:0);
   if(cost<lowest){lowest=cost;best=q}
  }
  if(!best)continue;
  const id=resources.length;
  resources.push({...best,id,form:'chest',weight:({ridge:5,oak:3,fir:3,rock:3,reed:2})[terrainHint]||4})
 }
 const total=resources.reduce((n,r)=>n+r.weight,0);
 let remaining=75;
 for(const r of resources){
  r.reward=r===resources.at(-1)?remaining:Math.round(r.weight*75/total);
  remaining-=r.reward;r.h=r.max=r.reward*12
 }
}
function loadResources(health,paid,version){
 if(health?.length===3){
  // Preserve collected gold and partial damage from the old three-site layout.
  const old=[60,100,140];
  let credit=old.reduce((n,m,i)=>n+(health[i]===0?m/4:0),0);
  let damage=3*old.reduce((n,m,i)=>n+m-(health[i]??m),0);
  for(const r of resources){
   r.paid=Math.min(r.reward,credit);credit-=r.paid
  }
  for(const r of resources){r.h=Math.max(r.paid===r.reward?0:1,r.max-damage);damage=Math.max(0,damage-r.max)}
  return
 }
 for(const r of resources){
  const h=health?.[r.id]*(version===2?1:3);
  if(Number.isInteger(paid?.[r.id]))r.paid=Math.min(r.reward,Math.max(0,paid[r.id]));
  if(Number.isInteger(h)&&h>=0&&h<=r.max)r.h=h
 }
}
function clearFocus(){
 for(const r of resources)delete r.focus
}
function canTargetChest(r){
 return r.h>0&&pads.some(p=>p.type>=0&&dist(p,r)<=stats(p).radius)
}
function orderResource(r){
 if(r.focus){clearFocus();save();return}
 if(!canTargetChest(r)){
  receipt(pads.some(p=>p.type>=0)?'Menzil dışında':'Önce kule kur');return
 }
 clearFocus();
 r.focus=true;choice=-1;selected=null;
 pulse(r.x,r.y,'#ffda69','',42);panel();save()
}
function treasureChest(r){
 if(r.shore>0){
  oval(0,5,34,25,'#052b4188');
  for(let j=-2;j<=2;j++){
   rect(-28,j*9-3,56,9,'#462d22');rect(-27,j*9-3,54,7,'#ae8054')
  }
  for(const s of [-1,1])line(-16,s*26,14,s*26,'#b2f8f6a8',2)
 }
 oval(1,13,26,10,'#130f145e');
 if(!r.h){
  for(const [x,y,a] of [[-11,6,-.4],[7,13,.2],[12,2,.65]]){
   c.save();c.translate(x,y);c.rotate(a);
   rect(-7,-3,15,7,'#492616');rect(-6,-3,13,4,'#a3693d');c.restore()
  }
  return
 }
 // Curved wooden lid, two metal bands and a gold latch.
 poly('#382a27',-23,17,-23,-11,-17,-20,17,-20,23,-11,23,17,19,21,-19,21);
 rect(-20,1,40,16,'#864926');rect(-19,3,38,5,'#b86c35');rect(-19,10,38,5,'#a45c2e');
 poly('#c07837',-20,-3,-20,-10,-15,-17,15,-17,20,-10,20,-3);
 poly('#ddaa62',-20,-10,-15,-17,15,-17,20,-10);
 rect(-20,-4,40,3,'#e2b75e');
 for(const x of [-17,12]){
  rect(x,-12,5,29,'#68452b');rect(x,-10,4,26,'#d4a34b');
  rect(x,-10,2,25,'#e8c678');rect(x,-2,5,3,'#63341e');
  rect(x,10,3,3,'#9b571f');
  poly('#ecd18e',x,-10,x+5,-10,x+5-Math.sign(x)*3,-17,x-Math.sign(x)*3,-17)
 }
 rect(-7,-5,14,15,'#513424');rect(-5,-4,10,12,'#edc063');
 oval(0,0,2.6,2.6,'#40241b');rect(-1,1,2,4,'#40241b');
 if(r.h<r.max*.67)poly('#411e15',-10,2,-5,8,-9,8,-6,17,-13,7,-9,7);
 if(r.h<r.max*.34)poly('#411e15',5,-17,1,-10,6,-11,5,-4,11,-13,6,-13);
}
function drawResources(previewOnly=false){
 for(const r of resources){
  const {x,y,h,max}=r;
  c.save();c.translate(x,y);
  treasureChest(r);
  if(!h||previewOnly){c.restore();continue}
  const busy=r.focus;
  if(busy){
   for(let j=0;j<4;j++){
    c.rotate(Math.PI/2);
    for(const [color,w] of [['#342710aa',5],[busy?'#fff5ab':'#ffd362',2.5]]){
     line(19,29,29,29,color,w);line(29,29,29,19,color,w)
    }
   }
  }
  if(h<max||busy){
   rect(-25,-42,50,8,'#1b211e');rect(-23,-40,46*h/max,4,'#ffdc69')
  }
  c.restore()
 }
}
// All routes end on the right edge. The entry deck sits under the units.
function garageDeck(){
 const {x,y}=path.at(-1);
 c.save();c.translate(x,y);
 rect(-43,-44,92,94,'#08142169');
 rect(-43,-39,87,78,'#172532');
 rect(-40,-35,84,70,'#687784');
 rect(-40,-30,84,60,'#3d5060');
 for(let i=-36;i<0;i+=9)rect(i,-30,2,60,'#273d4c');
 rect(-26,-30,64,60,'#1c2c39');rect(-15,-30,52,60,'#0b1523');
 for(const side of [-1,1]){
  rect(-43,side*27-2,22,4,'#ffd474');
  rect(-39,side*37-8,81,16,'#0d1a27');
  rect(-36,side*37-5,74,10,'#6d8799');
  rect(-33,side*37-4,68,3,'#b1c9d2')
 }
 for(let i=-52;i<=-40;i+=12)poly('#ffefb3',i,-11,i+6,-11,i+14,0,i+6,11,i,11,i+8,0);
 c.restore()
}
function garageDoor(open,warning){
 const {x,y}=path.at(-1),edge=-28+open*22;
 c.save();c.translate(x,y);
 rect(edge-5,-30,36,60,'#00091577');
 for(let j=0;j<6;j++){
  const dx=edge+j*6;
  rect(dx,-30,6,60,'#2a4051');rect(dx,-29,4,58,'#668397');rect(dx,-29,1,58,'#b2ced9')
 }
 rect(edge,-31,5,62,'#162738');
 for(let i=-30;i<28;i+=12)poly('#ffbc44',edge,i+4,edge+5,i,edge+5,i+6,edge,i+10);
 rect(7,-45,39,90,'#112637');rect(10,-42,35,84,'#607c90');
 rect(13,-39,32,78,'#29465e');rect(16,-36,29,72,'#416786');
 for(const side of [-1,1]){
  for(let j=0;j<4;j++)rect(21,side*25+j*4-7,19,2,'#132e41');
  const lamp=warning?'#ff623f':'#6ef7ff';
  rect(-34,side*37-7,18,14,'#142638');rect(-31,side*37-4,12,8,lamp);
  rect(-30,side*37-3,10,3,'#ffffffaf');
  rect(8,side*34-6,5,12,lamp)
 }
 rect(19,-4,21,12,'#152f47');
 for(let i=0;i<3;i++)rect(19+i*8,-10,5,6,'#152f47');
 rect(21,-3,17,9,'#7feaff');
 for(let i=0;i<3;i++)rect(21+i*7,-8,3,6,'#7feaff');
 rect(27,1,5,6,'#152f47');
 c.restore()
}
function terrain(){
 if(atlas&&terrainCache.has(map)){const cached=terrainCache.get(map);back=cached.back;resources=cached.nodes.map(r=>({...r}));c=ctx;return}
 back=document.createElement('canvas');back.width=960;back.height=600;c=back.getContext('2d');
 let seed=345+map,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const bank=landscape(rand);placeResources(bank);
 for(let i=0;i<46;i++){
 let p=position(rand()*length);oval(p.x+rand()*45-22,p.y+rand()*45-22,1+rand()*4,2,rand()>.5?'#99462824':'#fff1be47')
 }
 for(let d=64;d<length-70;d+=145){
 if(forks[map]&&d<forks[map].join+40)continue;
 let p=position(d),q=position(d+1);c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
 poly('#fff0b973',-7,-10,0,-10,9,0,0,10,-7,10,2,0);c.restore()
 }
 habitats(rand,bank);
 garageDeck();
 let g=c.createRadialGradient(480,300,190,480,300,570);g.addColorStop(0,'transparent');g.addColorStop(1,'#08142955');rect(0,0,960,600,g);
 if(atlas){if(terrainCache.size>=4)terrainCache.delete(terrainCache.keys().next().value);terrainCache.set(map,{back,nodes:resources.map(r=>({...r}))})}
 c=ctx;c.lineCap='round'
}
// All ranks share the original sprite and pivot. The trim rotates in local coordinates.
const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let sparks=[];
function pulse(x,y,color,label='',size=32,wood=false){
 if(reduced||sparks.length>36)return;
 sparks.push({x,y,color,label,size,wood,at:time})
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
  if(f.wood)for(let i=0;i<7;i++){
   const a=i*2.4;
   c.save();c.translate(Math.cos(a)*(12+t*43),Math.sin(a)*t*28-87*t+112*t*t);
   c.rotate(a+t*7);rect(-6,-3,12,6,'#623215');rect(-5,-3,10,3,'#e89e49');c.restore()
  }
  if(f.label)badge(0,-25-t*37,f.label,f.color);
  c.restore()
 }
}
function outlined(fill,...coords){
 poly(fill,...coords);c.closePath();c.lineWidth=3;c.strokeStyle='#192434';c.stroke()
}
function unitArt(k,x,y,a,t=0){
 const ink='#192434',body=['#d4424e','#d64a36','#ac394c','#963b72','#e47a36','#426eb9','#21846f','#794ab2'][k];
 c.save();c.translate(x,y);c.rotate(a);c.lineJoin='round';
 if(k===0||k===4){
  let step=Math.sin(t*14)*3;
  for(let s of [-1,1]){
   oval(-7+s*step,s*7,10,6,ink);
   oval(s*step,s*12,8,6,ink);oval(s*step,s*12,5,3,body)
  }
  oval(0,0,14,14,ink);oval(0,0,11,11,body);
  poly('#ffb197',-8,-5,-3,-10,3,-10,-3,-6);
  rect(3,-8,8,16,ink);rect(6,-5,3,10,'#edd898');
  if(k===4)for(let u of [-19,-26])poly('#e6cd89',u,-8,u+6,0,u,8,u-4,8,u+1,0,u-4,-8)
 }else if(k===1||k===7){
  for(let s of [-1,1]){
   c.save();c.scale(1,s);
   outlined(body,12,3,-6,22,-13,21,-9,6,-20,11,-22,6,-16,1);
   poly('#edc584',2,9,-7,18,-9,17,-4,9);c.restore()
  }
  outlined(k===1?'#dc5646':'#986bcf',24,0,6,-7,-15,-6,-18,0,-15,6,6,7);
  oval(7,0,8,4,ink);oval(9,0,4,2,'#99dce2');
  poly('#e3a746',-17,-3,-27-Math.sin(t*20)*4,0,-17,3)
 }else{
  if(k===3)c.scale(1.21,1.21);
  for(let s of [-1,1]){
   rect(-21,s*15-6,41,12,ink);
   for(let j=-17;j<18;j+=8)rect(j,s*15-3,5,6,'#56637a')
  }
  outlined(body,-21,-8,-15,-14,14,-14,21,-8,21,8,14,14,-15,14,-21,8);
  rect(-13,-11,24,3,'#fffae845');rect(16,-7,3,4,'#e9d396');rect(16,3,3,4,'#e9d396');
  if(k===6){rect(-12,-3,20,6,'#deece6');rect(-5,-10,6,20,'#deece6')}
  else if(k===5){outlined('#77ccff',-12,0,-7,-9,7,-9,11,0,7,9,-7,9);oval(0,0,5,5,'#184393')}
  else{
   rect(2,-5,24,10,ink);rect(3,-2,21,4,'#f1d5a1');
   oval(-3,0,12,12,ink);oval(-3,0,9,9,k===3?'#e2ae4e':'#db5647');
   if(k===3)poly(ink,-9,-5,3,-6,-2,0,3,6,-9,5)
   else rect(-7,-5,4,10,'#ffb495')
  }
 }
 c.restore()
}
const frostDuration=1.8;
function drawFrost(x,y,r,left){
 const u=left/frostDuration;
 c.save();c.translate(x,y);
 c.globalAlpha*=Math.min(1,left*6);
 oval(0,0,r+2,r+2,'#70eaff45');
 const b=r+6;
 ring(0,0,b,'#10426ebd',5);
 c.beginPath();c.arc(0,0,b,-Math.PI/2,Math.PI*(2*u-.5));
 c.strokeStyle='#8ffaff';c.lineWidth=3;c.stroke();
 for(let i=0;i<3;i++){
  c.save();c.rotate(i*2*Math.PI/3);
  c.translate(0,b-1);
  poly('#1571ab',-6,0,0,-9,6,0,0,8);
  poly('#8defff',-4,0,0,-7,4,0,0,6);
  poly('#ffffff',-4,0,0,-7,0,4);
  c.restore()
 }
 if(!reduced&&u>.83){
  const p=(1-u)/.17;
  c.globalAlpha*=1-p;
  ring(0,0,b+p*13,'#d4ffff',3)
 }
 c.restore()
}
function drawUnit(e){
 const {k,x,y}=e,q=routePoint(e.d+1,e.lane),r=[18,23,22,28,18,23,22,23][k];
 oval(x+3,y+5,r+2,r*.85,'#25162968');
 if(freeze)ring(x,y,r+3,'#affaff',5);
 if(e.shield>0)ring(x,y,r+4,'#2874e6',4);
 unitArt(k,x,y,Math.atan2(q.y-y,q.x-x),k===0||k===4?e.d/76:time);
 if(e.slow>0&&k!==7)drawFrost(x,y,r,e.slow);
 if(time-e.flash<.075)ring(x,y,r+1,'#fff6bc',3);
 const v=y-r-11;
 rect(x-r-1,v-1,r*2+2,9,'#171727');
 rect(x-r+1,v+1,r*2-2,5,'#582639');
 rect(x-r+1,v+1,(r*2-2)*Math.max(0,e.h/e.max),5,k===3?'#ffc243':'#ff4343');
 if(e.shield>0)rect(x-r+1,v-3,(r*2-2)*Math.min(1,e.shield/(e.max*.35)),3,'#53e8ff')
}
// Each outline describes half of the rotating body, from front to rear.
const shells=[
 [[13,-5,18,0,18,12,11,19],[12,-9,21,-2,22,10,12,22],[10,-12,20,-5,24,7,19,15,10,23]],
 [[16,-10,16,5,8,14],[16,-11,21,-4,17,9,8,17],[13,-10,22,-3,19,10,10,17,0,21]],
 [[11,-6,18,1,18,12,11,18],[14,-9,22,-2,23,12,15,21],[16,-11,24,-3,25,10,18,19,10,22]],
 [[17,-11,17,10,11,16],[18,-15,22,-8,22,10,11,21],[18,-16,24,-7,22,13,10,22]]
];
const shellTones=[
 ['#19af74','#1bb37b','#20b983'],['#4b89b3','#468db9','#4292bd'],
 ['#de382b','#df4434','#e24e38'],['#7651ba','#8057bf','#895fc4']
];
const firing=new WeakMap();
function towerTip(k,tier){
 return [-31-2*tier,tier?-24-2*tier:-23,-26-3*tier,-24-3*tier][k]
}
function prismRocket(tier){
 const ink='#111d31',fin=['#a57cda','#b68ade','#c88ee1'][tier];
 poly(ink,-5,0,-10,8,-10,14,-3,11,3,11,10,14,10,8,5,0);
 for(const d of [-1,1])poly(fin,d*4,3,d*8,9,d*8,11,d*4,9);
 rect(-4,8,8,6,ink);rect(-2,11,4,2,'#94aec9');
 poly(ink,0,-18,-6,-8,-6,10,6,10,6,-8);
 rect(-4,-7,8,15,'#d4e3ed');rect(1,-7,3,15,'#a0c2df');
 poly('#e3533d',0,-15,-4,-7,4,-7);
 poly('#ffc680',0,-14,-3,-8,-1,-8);
 rect(-4,4,8,3,fin);
 if(tier)rect(-4,-4,8,2,ink);
 if(tier===2)rect(-2,-1,4,3,'#65389d')
}
function drawDischarge(k,level,age,side){
 const life=[.055,.16,.14,.085][k],u=age/life;
 if(u>=1)return;
 const tier=level-1,gap=[0,7+tier,0,9+tier][k];
 const tip=towerTip(k,tier);
 const hue=['#ffbf39','#80efff','#ff6327','#da8aff'][k];
 c.save();c.globalAlpha*=1-u*u;
 for(const x of k===3?[side*gap]:gap?[-gap,gap]:[0]){
  c.save();c.translate(x,tip);
  const r=(k===2?10:6)+tier+u*4;
  if(k===1){
   ring(0,-3,r,'#88efff',2);
   poly('#cdffff',0,1,-4,-4,0,-14,4,-4)
  }else if(k===2){
   oval(0,-4,r,r,hue+'88');oval(0,-5,6,7,'#ffdd76');
   ring(0,-5,r+4*u,'#ffb34c',2)
  }else{
   poly(hue,-3,1,-r,-9,-3,-7,0,-18,3,-7,r,-9,3,1);
   poly('#fff9d7',-3,0,0,-12,3,0)
  }
  c.restore()
 }
 c.restore()
}
function towerShell(k,level,col,metal){
 const tier=level-1,dark='#122131',tone=shellTones[k][tier];
 const half=shells[k][tier],shape=[...half];
 for(let i=half.length-2;i>=0;i-=2)if(half[i])shape.push(-half[i],half[i+1]);
 const tip=towerTip(k,tier);
 if(k===0){
  rect(-4,tip,8,-tip,dark);
  rect(-1.7,tip+2,3.4,-tip-2,'#95b5c9');
  rect(-5,tip,10,6,dark);rect(-3,tip+2,6,2,metal);
  const w=6+tier,y=tip+15-tier*2;
  rect(-w,y,w*2,-y,dark);rect(2-w,y+2,2*w-4,-y-2,'#49657a');
  for(let i=0;i<tier;i++)rect(2-w,y+3+i*4,2*w-4,2,metal)
 }else if(k===2){
  const w=11+tier;
  rect(-w,tip,2*w,-tip,dark);
  rect(3-w,tip+4,2*w-6,-tip-4,'#53657b');
  rect(3-w,tip+4,4,-tip-4,'#8297a5');
  rect(-w-2,tip,2*w+4,10,dark);
  rect(-w,tip+2,2*w,5,metal);
  rect(3-w,tip+1,2*w-6,4,'#202736');
  if(tier)rect(-w,tip+11,2*w,3,dark);
  if(tier===2)rect(3-w,tip+15,2*w-6,2,'#ffa379')
 }else if(k===1){
  for(const x of [-7-tier,7+tier]){
   rect(x-6,tip,12,-tip+2,dark);
   rect(x-3,tip+3,6,-tip-3,['#7193a8','#54819c','#386888'][tier]);
   if(tier)rect(x-3,tip+3,6,level+1,metal)
  }
 }
 c.lineJoin='round';
 outlined(tone,...shape);
 c.save();c.clip();
 const front=half[1],rear=half.at(-1);
 if(!tier){
  rect(-20,rear-6,40,7,'#0818284d');rect(-18,front+1,36,3,'#ffffff44')
 }else{
  poly('#15294138',-26,rear-11,0,rear-6,26,rear-11,26,26,-26,26);
  rect(-24,front+1,48,3,'#ffffff38');
  if(level===3)for(const side of [-1,1]){
   c.save();c.scale(side,1);
   poly('#10263745',15,front,26,front,26,24,11,rear,17,4);
   c.restore()
  }
 }
 c.restore();
 if(k===3){
  for(const side of [-1,1]){
   c.save();c.translate(side*(9+tier),tip+18);prismRocket(tier);c.restore()
  }
 }
}
const towerLights=['#64d6ae','#82cde6','#ef8b70','#c096e4'];
function towerBase(level,color){
 const dark='#0c1927',steel='#607b91',top='#9aafbd';
 c.save();c.lineJoin='round';
 // A fixed footing underneath the rotating shell. Keep the light on the upper edge.
 if(level===1){
  oval(0,2,31,31,dark);oval(0,0,28,28,'#8195a3');
  oval(0,0,24,24,'#304455');
  c.restore();return
 }else{
  const q=level===2?13:19;
  function plate(r,y,fill){
   poly(fill,-q,y-r,q,y-r,r,y-q,r,y+q,q,y+r,-q,y+r,-r,y+q,-r,y-q)
  }
  plate(32,2,dark);plate(30,0,level===2?'#8ca2b0':top);plate(27,0,'#304455');
  if(level===3)for(const sx of [-1,1])for(const sy of [-1,1]){
   c.save();c.scale(sx,sy);
   poly(dark,11,32,32,11,33,23,23,33);
   poly(steel,16,30,30,16,30,22,22,30);
   poly(color,19,30,30,19,30,23,23,30);
   c.restore()
  }
 }

 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  const x=25;
  poly(dark,x-2,-9,x+4,-6,x+4,6,x-2,9);
  rect(x,-5,3,10,color);

  c.restore()
 }
 c.restore()
}
function towerCore(k,level,color){
 const tier=level-1,ink='#102132';
 c.save();c.translate(0,[7,2,5,12][k]);
 if(k===0){
  poly(ink,-10,-4-3*tier,0,-1-3*tier,10,-4-3*tier,10,1+3*tier,0,4+3*tier,-10,1+3*tier);
  for(let i=0;i<level;i++){
   const y=6*i-3*tier;
   poly(color,-8,y-3,0,y,8,y-3,8,y,0,y+3,-8,y)
  }
 }else if(k===1){
  const r=6+2*tier;
  poly(ink,0,-r-2,r,0,0,r+2,-r,0);
  poly(color,0,-r+1,r-3,0,0,r-1,3-r,0);
  poly('#d2edf3',0,1-r,0,r-1,3-r,0);
  if(level===3)poly('#328dd3',0,-4,3,0,0,4,-3,0)
 }else if(k===2){
  const r=6+tier*2;
  poly(ink,-r,0,-r*.5,-r*.85,r*.5,-r*.85,r,0,r*.5,r*.85,-r*.5,r*.85);
  oval(0,0,r-3,r-3,'#9b3029');oval(-1,-1,r-4,r-4,color);
  oval(-2,-2,1+tier*.5,1+tier*.5,'#f1ded4')
 }else{
  const w=6+2*tier;
  poly(ink,-w,-3,w,-3,w-4,4,4-w,4);
  rect(3-w,-1,2*w-6,2,color)
 }
 c.restore()
}
const rankUpAt=new WeakMap();
function drawRank(level,x,y,age){
 const glow=age>=0&&age<.36?Math.sin(Math.PI*age/.36):0;
 c.save();c.translate(x,y);
 c.lineJoin='round';
 const h=5+(level-1)*2;
 c.beginPath();
 for(const [u,v] of [[-10,-h],[10,-h],[10,h-3],[7,h],[-7,h],[-10,h-3]])c.lineTo(u,v);
 c.closePath();c.fillStyle='#101c27';c.fill();
 c.lineWidth=1.6;c.strokeStyle='#08111a';c.stroke();
 c.beginPath();c.moveTo(-9,-h+.6);c.lineTo(9,-h+.6);
 c.lineWidth=1;c.strokeStyle='#516576';c.stroke();
 for(let i=0;i<level;i++){
  const lit=i===level-1?glow:0;
  c.save();c.translate(0,(level-1)*2-i*4+.5);
  c.globalAlpha=.84+.16*lit;
  if(lit){c.shadowColor='#ffce64';c.shadowBlur=5*lit}
  c.beginPath();c.moveTo(-7,1);c.lineTo(0,-2);c.lineTo(7,1);
  c.lineWidth=2.3;c.strokeStyle=lit>.35?'#fff1ac':'#edbd58';c.stroke();
  c.restore()
 }
 c.restore()
}
function paintTower(k,level,x,y,angle=0,focus=false,pad=null){
 const color=towerLights[k],metal=['','#a5bccb','#aac1cf','#b3c9d5'][level];
 c.save();c.translate(x,y);
 const size=level===1?.84:level===2?.98:1.11;
 c.scale(size,size);
 oval(0,4,33,32,'#10231e66');
 towerBase(level,color);
 c.save();c.rotate(angle);
 const shot=pad&&!reduced&&firing.get(pad);
 const age=shot?time-shot.at:Infinity;
 if(age>=0&&age<.28){
  const u=age/[.072,.2,.28,.135][k];
  if(u<1){
   const kick=Math.sin(Math.PI*Math.sqrt(u))*(1-u)*[5,5,11,6][k];
   c.translate(0,kick);
   if(k===3)c.rotate(shot.side*kick*.018)
  }
 }
 towerShell(k,level,color,metal);
 if(level>1)towerCore(k,level,color);
 if(age>=0&&age<.16)drawDischarge(k,level,age,shot.side);
 c.restore();
 if(focus){
  c.lineWidth=2.5;c.strokeStyle='#ebffff';c.beginPath();
  if(level===1)c.arc(0,0,34,0,2*Math.PI);
  else{
   const q=level===2?14:24;
   for(const [u,v] of [[-q,-35],[q,-35],[35,-q],[35,q],[q,35],[-q,35],[-35,q],[-35,-q]])c.lineTo(u,v);
   c.closePath()
  }
  c.stroke()
 }
 c.restore();
 if(pad!==false)drawRank(level,x,y+size*31,pad?time-rankUpAt.get(pad):Infinity)
}
const emblems=new Map();
function emblem(k,isUnit=false){
 if(!atlas)return '';
 const key=(isUnit?'unit':'tower')+k;
 if(!emblems.has(key)){
  const old=c,icon=document.createElement('canvas');icon.width=icon.height=112;
  c=icon.getContext('2d');c.translate(56,56);
  if(isUnit){c.scale(1.8,1.8);unitArt(k,0,0,-Math.PI/4)}
  else{c.scale(1.54,1.54);paintTower(k,1,0,0,0,false,false)}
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
  c.save();c.translate(x,42);c.scale(.84,.84);
  paintTower(p.type,i,0,0,0,i===p.level);c.restore();
  c.textAlign='center';c.font='bold 13px system-ui';
  c.fillStyle=i===p.level?'#ffda80':'#c0d0dc';
  c.fillText('Sv. '+i,x,102)
 }
 c.restore();c=old
}
function draw(){
 c.drawImage(back,0,0);drawRemains();drawResources();
 if(!over)entrySigns(active?gates[0]:(wave+1)%2);
 if(selected?.type>=0){
 let {x,y}=selected,r=stats(selected).radius;oval(x,y,r,r,'#a2efff24');c.strokeStyle='#cefaff';c.lineWidth=2;c.stroke()
 }
 for(let p of pads){
 let {x,y,type:k}=p;
 if(k>=0){paintTower(k,p.level,x,y,p.angle,p===selected,p);continue}
 let border=p===selected||choice>=0?'#ffcf62':'#eef6ea';
 oval(x,y+4,32,32,'#10231e66');oval(x,y,31,31,border);oval(x,y,28,28,'#344756');
 tile(13,12,x,y,44+Math.sin(time*3)*3)
 }
 const distance=length-enemies.reduce((d,e)=>Math.max(d,e.d),-Infinity);
 const opening=reduced?0:Math.max(0,Math.min(1,(120-distance)/65));
 drawTracks();

 for(const e of enemies){
  if(e.d<length-70){drawUnit(e);continue}
  c.save();c.beginPath();c.rect(0,0,path.at(-1).x-28+opening*22,600);c.clip();
  c.globalAlpha=Math.min(1,Math.max(0,(length-e.d)/18));drawUnit(e);c.restore()
 }
 garageDoor(opening,distance<120);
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
 if(reduced){node.animate([{opacity:1},{opacity:1}],{duration:1450});return}
 node.animate([{opacity:1,transform:'translate(-50%,4px)'},{opacity:1,offset:.75,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,0)'}],{duration:1550})
}
// UI motion is event-driven. Leave the layout and the canvas hit map untouched.
function animateUI(node,frames,ms=300,delay=0){
 if(reduced||!node?.animate||node.getAnimations().length>5)return;
 node.animate(frames,{duration:ms,delay,easing:'ease-out'})
}
function glint(node,color='#ffda76'){
 animateUI(node,[{filter:'brightness(1.55)',textShadow:'0 0 10px '+color},{filter:'brightness(1)',textShadow:'none'}],380)
}
function cascade(node){
 if(reduced||!node?.animate)return;
 Array.from(node.children).forEach((el,i)=>!(el.disabled&&el.classList?.contains('action'))&&animateUI(el,[
  {opacity:.58,filter:'brightness(1.45)'},{opacity:1,filter:'brightness(1)'}
 ],240,Math.min(9,i)*18))
}
function collectGold(site){
 if(reduced||!field.animate||home)return;
 const area=field.getBoundingClientRect(),bank=$('gold').getBoundingClientRect();
 const x=area.left+area.width*site.x/960,y=area.top+area.height*site.y/600;
 const dx=bank.left+bank.width/2-x,dy=bank.top+bank.height/2-y;
 for(let i=-1;i<=1;i++){
  const coin=document.createElement('i');
  coin.className='uiSpark';
  coin.style.cssText='left:'+x+'px;top:'+y+'px;color:#ffbf39;width:9px;height:9px;border-radius:50%;border:2px solid #ffef99';
  document.body.append(coin);
  const motion=coin.animate([
   {transform:'scale(.5)',opacity:0},
   {transform:'translate('+(dx*.32+i*25)+'px,'+(dy*.44-20)+'px)',opacity:1,offset:.45},
   {transform:'translate('+dx+'px,'+dy+'px) scale(.55)',opacity:.4}
  ],{duration:480,delay:(1+i)*65,fill:'both'});
  motion.onfinish=()=>{coin.remove();if(i===1&&!home)glint($('gold'))};
  motion.oncancel=()=>coin.remove()
 }
}
function shower(node,count=10,wide=false){
 if(reduced||!node?.animate||typeof document==='undefined'||!document.body)return;
 const box=node.getBoundingClientRect();
 if(!box.width)return;
 for(let j=0;j<count;j++){
  const chip=document.createElement('i'),a=j*2.4;
  const x=box.left+box.width*(wide?.12+.76*Math.random():.5);
  const y=box.top+box.height*(wide?.28:.5);
  const dx=Math.cos(a)*(wide?85:48),dy=16+Math.random()*(wide?70:30);
  chip.className='uiSpark';
  chip.style.cssText='left:'+x+'px;top:'+y+'px;color:'+['#ffcc5c','#fff6be','#78e4cf'][j%3];
  document.body.append(chip);
  const motion=chip.animate([
   {transform:'scale(.4)',opacity:0},
   {transform:'translate('+dx*.63+'px,-'+dy+'px) rotate(115deg)',opacity:1,offset:.35},
   {transform:'translate('+dx+'px,'+(wide?box.height*.56:dy*.75)+'px) rotate(350deg)',opacity:0}
  ],{duration:wide?1100:560,delay:wide?120+j*11:0,fill:'both'});
  motion.onfinish=motion.oncancel=()=>chip.remove()
 }
}
let lastStats;
function showStats(){
 const go=$('go'),ice=$('spell');
 if(!go.classList)return;
 const prev=lastStats;
 go.classList.toggle('running',active);
 go.style.setProperty('--fill',active?Math.max(0,100-100*(queue.length+enemies.length)/roster(wave).length)+'%':'0%');
 ice.classList.toggle('charging',active&&cool>0);
 ice.style.setProperty('--fill',100*(1-cool/(25-2*levels[3]))+'%');
 $('speed').setAttribute('aria-pressed',String(speed===2));
 $('veil').className=over?(hp?'victory':'defeat'):'';
 if(prev){
  if(prev.coins!==coins)glint($('gold'),coins>prev.coins?'#ffce4e':'#f39166');
  if(prev.hp>hp){
   glint($('life'),'#ff5040');
   animateUI(field,[{boxShadow:'0 0 0 4px #ff5b46,0 0 24px #ff513f'},{boxShadow:'0 0 0 2px #425364'}],420)
  }
  if(prev.wave!==wave)glint($('wave'),'#68dfff');
  if(prev.cool>0&&cool<=0&&active)glint(ice,'#82edff');
  if(prev.active&&!active&&!over){glint(go);shower($('gold'),7)}
 }
 lastStats={coins,hp,wave,cool,active}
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
  if(!reduced&&event.isTrusted){
   const box=b.getBoundingClientRect();
   const x=event.detail?event.clientX-box.left:box.width/2,y=event.detail?event.clientY-box.top:box.height/2;
   const ink=document.createElement('span');
   ink.style.cssText='position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:#fff0b951';
   // Cards are rebuilt synchronously. Attach feedback to the surviving control.
   const parent=b.parentElement,index=Array.prototype.indexOf.call(parent.children,b);
   const state=parent.className;
   queueMicrotask(()=>{
    const target=b.isConnected?b:(parent.id==='grid'&&parent.className===state?parent.children[index]:null);
    if(!target||!target.getClientRects().length)return;
    target.append(ink);
    const ripple=ink.animate([{clipPath:'circle(0 at '+x+'px '+y+'px)'},{clipPath:'circle(120% at '+x+'px '+y+'px)',opacity:0}],{duration:350,easing:'ease-out'});
    ripple.onfinish=ripple.oncancel=()=>ink.remove()
   })
  }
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
 atlas.onerror=()=>{$('notice').textContent='Görseller yüklenemedi.'};
 atlas.src='Tilesheet/towerDefense_tilesheet@2.png'
}else boot();


