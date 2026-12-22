"use strict";
const $=id=>document.getElementById(id),field=$('field'),ctx=field.getContext('2d');
const maps=[
[chronicle[0].place,[[-25,146],[260,146],[260,455],[515,455],[515,135],[760,135],[760,422],[914,422]],[[110,225],[185,73],[340,210],[177,370],[358,376],[446,525],[436,260],[605,212],[665,63],[838,256],[676,375],[838,505]],'#679951','#366840'],
[chronicle[1].place,[[-25,450],[178,450],[178,125],[430,125],[430,450],[685,450],[685,160],[915,160]],[[85,369],[255,370],[97,196],[270,201],[350,62],[352,314],[509,207],[535,370],[600,518],[764,355],[602,222],[810,86]],'#bb814a','#814933'],
[chronicle[2].place,[[-25,112],[608,112],[608,302],[140,302],[140,498],[915,498]],[[123,193],[275,221],[410,187],[520,215],[693,157],[697,282],[65,350],[221,400],[363,380],[510,413],[654,380],[795,405]],'#498282','#28485d']
];
expandMaps(maps);
const cellSize=60,turnRadius=cellSize*.6;
const gridCenter=value=>Math.floor(value/cellSize)*cellSize+cellSize/2;
// Coordinates before changing the approach are also the anchors for older saves.
const previousRoads=maps.map(([,points])=>points);
const fromRight=new Set([2,5,7,10,13,16,19]);
const topOrBottom={3:[80,-25],6:[100,625],11:[80,-25],15:[80,625],17:[90,-25],18:[90,625]};
const verticalExit={3:[860,554],11:[870,46],18:[860,554]};
maps.forEach((m,id)=>{
 const n=id+1,road=m[1].map(([x,y])=>[fromRight.has(n)?960-x:x,y]);
 const start=topOrBottom[n],exit=verticalExit[n];
 if(start)road.splice(0,1,start,[start[0],road[0][1]]);
 if(exit)road.splice(-1,1,[exit[0],road.at(-1)[1]],exit);
 m[1]=road
});
const preGridRoads=maps.map(([,road])=>road);
maps.forEach((m,id)=>{
 const points=m[1].map(([x,y])=>[gridCenter(x),gridCenter(y)]);
 // Allow a full straight approach for the gate after the last bend.
 if(id===2)points[5][1]=points[6][1]=450;
 m[1]=points
});
// Grid coordinates follow each road from the entrance to the garage. Keep
// 16-column routes as a separate edition so active saves retain their geometry.
const narrowRoads=maps.map(m=>m[1]);
const originalOrhun=narrowRoads[0];
const foldedOrhun=[[-30,90],[330,90],[330,270],[90,270],[90,450],[570,450],[570,90],[810,90],[810,450],[930,450]];
const routes30=[
 // Orhun — the original wide pilot
 [[-1,5],[2,5],[2,1],[7,1],[7,7],[13,7],[13,2],[20,2],[20,5],[17,5],[17,8],[24,8],[24,2],[26,2],[26,6],[29,6]],
 // Talas — two mesas and a narrow pass
 [[30,7],[26,7],[26,2],[20,2],[20,6],[16,6],[16,1],[10,1],[10,7],[4,7],[4,3],[0,3]],
 // Dandanakan — switchbacks between the lamps
 [[2,-1],[2,2],[11,2],[11,5],[5,5],[5,8],[17,8],[17,1],[26,1],[26,5],[22,5],[22,9]],
 // Ani — circle the inner walls
 [[-1,6],[4,6],[4,1],[13,1],[13,5],[9,5],[9,8],[19,8],[19,2],[25,2],[25,7],[29,7]],
 // Malazgirt — keep the middle of row 3 clear for the bridge
 [[30,2],[25,2],[25,8],[19,8],[19,3],[11,3],[11,7],[6,7],[6,1],[0,1]],
 // İznik — wharf
 [[2,10],[2,8],[8,8],[8,4],[3,4],[3,1],[15,1],[15,6],[21,6],[21,2],[26,2],[26,7],[29,7]],
 // Miryokefalon — long northern ridge
 [[30,1],[17,1],[17,4],[24,4],[24,8],[11,8],[11,2],[5,2],[5,6],[0,6]],
 // Koyunhisar — stepping stones
 [[-1,5],[3,5],[3,1],[9,1],[9,7],[14,7],[14,4],[19,4],[19,8],[25,8],[25,2],[29,2]],
 // Bursa — two gates and three crossings
 [[-1,8],[4,8],[4,1],[20,1],[20,5],[10,5],[10,8],[25,8],[25,3],[29,3]],
 // Kosova — high plateau
 [[30,2],[26,2],[26,7],[21,7],[21,1],[13,1],[13,4],[17,4],[17,8],[5,8],[5,3],[0,3]],
 // Niğbolu — canyon
 [[1,-1],[1,6],[6,6],[6,2],[12,2],[12,8],[22,8],[22,5],[17,5],[17,1],[26,1],[26,5],[29,5]],
 // İstanbul — harbour causeway
 [[-1,2],[6,2],[6,8],[14,8],[14,5],[10,5],[10,1],[21,1],[21,7],[26,7],[26,3],[29,3]],
 // Otlukbeli — foundry
 [[30,7],[24,7],[24,3],[19,3],[19,8],[14,8],[14,1],[5,1],[5,4],[9,4],[9,7],[0,7]],
 // Çaldıran — crystal basin
 [[-1,1],[12,1],[12,4],[5,4],[5,8],[19,8],[19,2],[25,2],[25,6],[29,6]],
 // Mohaç — field boundaries
 [[1,10],[1,7],[8,7],[8,4],[4,4],[4,1],[17,1],[17,4],[12,4],[12,8],[23,8],[23,3],[28,3],[28,9]],
 // Preveze — intersecting piers
 [[30,4],[27,4],[27,8],[13,8],[13,5],[23,5],[23,2],[6,2],[6,5],[10,5],[10,8],[3,8],[3,5],[0,5]],
 // Plevne — across the rift
 [[3,-1],[3,1],[9,1],[9,5],[4,5],[4,8],[16,8],[16,2],[23,2],[23,6],[29,6]],
 // Aziziye — ice shelves
 [[1,10],[1,7],[13,7],[13,4],[6,4],[6,1],[21,1],[21,7],[26,7],[26,0]],
 // Çanakkale — trench lines
 [[30,2],[26,2],[26,8],[18,8],[18,1],[11,1],[11,5],[14,5],[14,8],[5,8],[5,3],[0,3]],
 // Dumlupınar — perimeter and inner keep
 [[-1,8],[3,8],[3,1],[13,1],[13,5],[8,5],[8,8],[22,8],[22,4],[18,4],[18,1],[26,1],[26,6],[29,6]]
];
maps.forEach((m,i)=>{m[1]=routes30[i].map(pair=>pair.map(v=>cellSize*(v+.5)))});
const wideRoads=new Set(maps.map(m=>m[1]));
let activeRoad;
const wideField=(road=activeRoad)=>wideRoads.has(road);
const orhunPilot=()=>map===0&&(activeRoad===foldedOrhun||wideField());
const boardWidth=(road=activeRoad)=>wideField(road)?1800:960;
const routeKey=road=>wideField(road)?':wide':road===foldedOrhun?':folded':':original';
function battleRoad(id,run){
 if(run&&run.roadEdition!==3&&(run.wave||run.pads?.some?.(p=>p?.type>=0))){
  return id===0&&run.roadEdition===2?foldedOrhun:narrowRoads[id]
 }
 return maps[id][1]
}
const icons=[[19,10],[19,8],[20,10],[21,8]];
const types=[
// name, color, cost, damage, delay, radius, description
['Yıldırım','#ffbd52',65,9,.38,143,'Üçlü seri atış'],
['Tuna','#65eaff',85,13,.8,138,'Yavaşlamamış düşmana buz atar'],
['Fatih','#ff705e',115,26,1.25,144,'Patlayan kor küresi'],
['Barbaros','#de9aff',135,62,1.48,219,'İki hedefe roket']
];
maps.forEach((m,i)=>$('map').add(new Option((i+1)+' · '+m[0],i)));
let demo=false; let map,path,pads,length,coins,hp,wave,enemies,shots,queue,timer,selected,choice,active,paused,over,speed,freeze,cool,time,back,audio,muted=true;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// Parameterise the painted quarter turn by the original distance along the road.
function bendPoint(a,p,b,r,t){
 const u=r*(1-Math.sin(t*Math.PI/2)),v=r*(1-Math.cos(t*Math.PI/2));
 return {x:p.x+Math.sign(a.x-p.x)*u+Math.sign(b.x-p.x)*v,
         y:p.y+Math.sign(a.y-p.y)*u+Math.sign(b.y-p.y)*v}
}
function position(d){
 for(let i=1;i<path.length;i++){
 let a=path[i-1],b=path[i],l=dist(a,b);
 if(d<=l){
  const r=turnRadius;
  if(i>1&&d<r)return bendPoint(path[i-2],a,b,r,(r+d)/(2*r));
  if(i<path.length-1&&l-d<r)return bendPoint(a,b,path[i+1],r,(r+d-l)/(2*r));
  return {x:a.x+(b.x-a.x)*d/l,y:a.y+(b.y-a.y)*d/l}
 }
 d-=l;
 }
 return path.at(-1)
}
// Secondary routes join the main road. d measures progress to the same base on both routes.
const entries = {
 5:[-25,295], 9:[-25,330], 12:[-25,410],
 16:[158,-25], 19:[-25,360], 20:[-25,340]
};
function branch(id,old=false,road=maps[id][1]){
 const entry=entries[id+1];
 if(!entry)return null;
 const [[sx,sy],[x,y]]=old?preGridRoads[id]:road;
 const [ex,v]=old?entry:entry.map(gridCenter),u=fromRight.has(id+1)?(old?960:boardWidth(road))-ex:ex;
 const joinY=u===x?y:v,join=Math.abs(x-sx)+Math.abs(joinY-y);
 const span=Math.hypot(x-u,joinY-v);
 return {u,v,x,y:joinY,join,span,offset:join-span,line:[[u,v],[x,joinY]]}
}
const forks=maps.map((_,i)=>branch(i)),narrowForks=narrowRoads.map((r,i)=>branch(i,false,r));
const forkFor=(id,road)=>(wideField(road)?forks:narrowForks)[id];
const currentFork=()=>forkFor(map,activeRoad);
// Keep turns in the same distance coordinates as routePoint, including side entrances.
function turnsFor(points,id){
 const turns=[],b=forkFor(id,points);
 let d=0;
 for(let i=1;i<points.length-1;i++){
  const [x,y]=points[i],[u,v]=points[i-1],[a,h]=points[i+1];
  d+=Math.hypot(x-u,y-v);
  if((x-u)*(h-y)!==(y-v)*(a-x))turns.push(d)
 }
 if(!b)return [turns];
 const side=turns.filter(p=>p>b.join);
 // Only a horizontal side road turns when it joins the first vertical stretch.
 if(b.u!==b.x)side.unshift(b.join);
 return [turns,side]
}
const wheelTurns=maps.map((m,i)=>turnsFor(m[1],i)),narrowTurns=narrowRoads.map(turnsFor);
function wheelRush(e){
 return e.k===11&&(wideField()?wheelTurns:narrowTurns)[map][e.lane||0].some(d=>e.d>=d&&e.d<d+78)
}
function routePoint(d,lane){
 const b=currentFork();
 if(lane&&b&&b.u===b.x&&d<b.join+turnRadius)return {x:b.x,y:b.y+d-b.join};
 if(lane&&b&&b.u!==b.x&&Math.abs(d-b.join)<turnRadius){
  return bendPoint({x:b.u,y:b.v},b,path[2],turnRadius,(d-b.join+turnRadius)/(2*turnRadius))
 }
 if(!lane||!b||d>=b.join)return position(d);
 const t=(d-b.offset)/b.span;
 return {x:b.u+(b.x-b.u)*t,y:b.v+(b.y-b.v)*t}
}
function entrySigns(lane){
 const fork=currentFork();
 if(!fork||(lane!==0&&lane!==1))return;
 const p=routePoint((lane?fork.offset:0)+49,lane);
 c.save();c.translate(p.x,p.y);
 const ahead=routePoint((lane?fork.offset:0)+50,lane);
 c.rotate(Math.atan2(ahead.y-p.y,ahead.x-p.x));
 for(const x of [-10,2]){
  poly('#412a2980',x-4,-16,x+3,-16,x+14,0,x+3,16,x-4,16,x+5,0);
  poly('#f8d67ebf',x,-13,x+2,-13,x+11,0,x+2,13,x,13,x+8,0)
 }
 c.restore()
}
const slot=()=> 'kh-save-v1-'+map;
let saveTime=0,storageOK=true;
function save(){
 if(home||demo||map===undefined)return;
 try{
  if(over)campaignStore.removeItem(slot());
  else campaignStore.setItem(slot(),JSON.stringify({map,roadEdition:wideField()?3:activeRoad===foldedOrhun?2:undefined,gridVersion:1,unitVersion:2,contentVersion:classicRun?2:3,waveEdition:shortCampaign?1:previousCampaign?2:3,waveTime,nextWaveIn,pads,coins,hp,wave,enemies:enemies.map(({flash,...rest})=>rest),queue,gates,timer,active,speed,freeze,cool,salvoWait,salvo,siteVersion:3,focus:breakables.findIndex(r=>r.focus),resources:breakables.map(r=>r.h),paid:resources.map(r=>r.paid||0),flights:shots.map(v=>({...v,target:v.target.id!=null?-1-v.target.id:enemies.indexOf(v.target)}))}));
  campaignStore.setItem('kh-last',map);
  storageOK=true;
 }catch{storageOK=false}
 saveTime=0;
 $('storage').textContent=storageOK?'':'Tarayıcıda kayıt yapılamıyor';
}
// Migrate the previous road layout once, retaining purchases and progress after the fork.
// The former board used the same cells, but roads and obstacles occupied different ones.
// Keep numbered sockets stable, then remap any extra placements to the closest free cell.
function alignRun(run){
 if(run.gridVersion||!Array.isArray(run.pads)||run.pads.length<pads.length||
    !run.pads.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p.y)))return run;
 const free=buildCells.filter(p=>!breakables.some(r=>r.x===p.x&&r.y===p.y&&run.resources?.[r.id]!==0));
 const moved=new Map();
 const key=p=>p.x+','+p.y;
 const extras=run.pads.slice(pads.length);
 const remaining=new Map(free.map(p=>[key(p),p]));
 const targets=new Map();
 // Reserve unchanged positions first so a displaced tower never takes its neighbour's site.
 for(const p of extras)if(remaining.has(key(p))){
  targets.set(p,remaining.get(key(p)));remaining.delete(key(p))
 }
 for(const p of extras)if(!targets.has(p)){
  let nearest;
  for(const q of remaining.values())if(!nearest||dist(q,p)<dist(nearest,p))nearest=q;
  if(!nearest)return null;
  targets.set(p,nearest);remaining.delete(key(nearest))
 }
 run.pads.forEach((p,i)=>{
  const q=pads[i]||targets.get(p);
  moved.set(key(p),q);p.x=q.x;p.y=q.y;p.water=!!q.water
 });
 for(const shot of Array.isArray(run.flights)?run.flights:[]){
  const source=moved.get(shot?.fromX+','+shot?.fromY);
  if(source){shot.fromX=source.x;shot.fromY=source.y}
 }
 const old=preGridRoads[map],fork=branch(map,true);
 const span=old.slice(1).reduce((sum,[x,y],i)=>sum+Math.hypot(x-old[i][0],y-old[i][1]),0);
 for(const e of Array.isArray(run.enemies)?run.enemies:[]){
  if(!Number.isFinite(e?.d))continue;
  const a=e.lane&&fork?fork.offset:0,b=e.lane&&fork?currentFork().offset:0;
  e.d=b+(e.d-a)*(length-b)/(span-a);
  Object.assign(e,routePoint(e.d,e.lane))
 }
 run.gridVersion=1;
 return run
}
function adaptRoad(run){
 const prior=padLayout(map,classicRun);
 if(run?.unitVersion===2&&run.contentVersion)return alignRun(run);
 if(run?.pads?.length===prior.length&&prior.every(([x,y],i)=>run.pads[i]?.x===x&&run.pads[i].y===y)){
  for(const shot of Array.isArray(run.flights)?run.flights:[]){
   const i=prior.findIndex(([x,y])=>shot?.fromX===x&&shot.fromY===y);
   if(i>=0){shot.fromX=pads[i].x;shot.fromY=pads[i].y}
  }
  run.pads.forEach((p,i)=>{p.x=pads[i].x;p.y=pads[i].y});
  const previous=previousRoads[map];
  const join=currentFork()?.join||0;
  const span=previous.slice(1).reduce((sum,[x,y],i)=>sum+Math.hypot(x-previous[i][0],y-previous[i][1]),0);
  for(const e of Array.isArray(run.enemies)?run.enemies:[]){
   if(!Number.isFinite(e?.d))continue;
   if(e.d>join)e.d=join+(e.d-join)*(length-join)/(span-join);
   Object.assign(e,routePoint(e.d,e.lane))
  }
  return run
 }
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
 const join=currentFork()?.join||0;
 if(Array.isArray(run.enemies))for(const e of run.enemies){
  if(!Number.isFinite(e?.d))continue;
  if(e.d>join)e.d=join+(e.d-join)*(length-join)/(oldLength-join);
  Object.assign(e,routePoint(e.d,e.lane))
 }
 return run
}
function restore(){
 try{
  const r=adaptRoad(JSON.parse(campaignStore.getItem(slot())));
  if(!r||r.map!==map||!Array.isArray(r.pads))return;
  const sites=savedSites(r);if(r.pads.length!==sites.length)return;
  const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  if(!valid(r.hp,15)||!r.hp||!valid(r.wave,waveCount())||!valid(r.coins,100000)||!valid(r.speed,3)||!r.speed||
    typeof r.active!=='boolean'||(!r.active&&r.wave===waveCount())||![r.timer,r.cool,r.freeze].every(Number.isFinite)||
    !r.queue.every(k=>valid(k,unitsDB.length-1))||!r.enemies.every(e=>valid(e.k,unitsDB.length-1)&&[e.x,e.y,e.h,e.max,e.v,e.d,e.slow].every(Number.isFinite))||
    !r.pads.every((p,i)=>p.x===sites[i].x&&p.y===sites[i].y&&(p.type===-1||valid(p.type,3)&&valid(p.level,3)&&p.level>0&&[p.spent,p.delay,p.angle].every(Number.isFinite))))return;
  ({pads,coins,hp,wave,enemies,queue,timer,active,speed,freeze,cool}=r);
  pads.forEach((p,i)=>{p.boost=!!sites[i].boost;if((map===0||map===4)&&sites[i].water!==undefined)p.water=sites[i].water});
  // Old ID 3 was the retired commander. Preserve progress and in-flight targets.
  if(!r.unitVersion){
   queue=queue.map(k=>k===3?8:k);
   for(const e of enemies)if(e.k===3)e.k=8
  }
  gates=currentFork()&&Array.isArray(r.gates)&&r.gates.length===queue.length&&r.gates.every(v=>v===0||v===1)?r.gates:queue.map(()=>0);
  salvoWait=Number.isFinite(r.salvoWait)?Math.max(0,Math.min(salvoDelay,r.salvoWait)):0;
  const strike=r.salvo;
  if(active&&salvoWait>0&&strike&&valid(strike.next,rounds.length-1)&&
     [strike.x,strike.y,strike.age].every(Number.isFinite)&&strike.x>=0&&strike.x<=boardWidth()&&strike.y>=0&&strike.y<=600&&
     strike.age>=0&&strike.age<rounds[strike.next].at&&(!strike.next||strike.age>=rounds[strike.next-1].at))salvo=strike;
  speed=Math.min(speed,2);waveTime=Number.isFinite(r.waveTime)?r.waveTime:0;
  nextWaveIn=active||!wave?0:
   Number.isFinite(r.nextWaveIn)&&r.nextWaveIn>0?Math.min(waveBreak,r.nextWaveIn):waveBreak;
  // Strip transient effects from saved battles that used energy links.
  for(const e of enemies){
   delete e.flash;delete e.exposed;delete e.thaw;
   delete e.burnTicks;delete e.burnPower;delete e.burnDelay
  }
  loadResources(r.resources,r.paid,r.siteVersion);
  const focus=r.siteVersion>=2?r.focus:pads.find(p=>p.type>=0&&p.mine!=null)?.mine;
  if(r.resources?.length!==3&&valid(focus,breakables.length-1)&&canTargetResource(breakables[focus]))breakables[focus].focus=true;
  for(const p of pads){
   delete p.mine;
   if(!trialStage(map)||p.type<0||![1,2].includes(p.priority))delete p.priority;
   if(!Array.isArray(p.picks)||p.type<0)delete p.picks;
   else p.picks=validPicks(p.type,p.picks,p.level,true)
  }
  // Discard pre-start chest shots from older saves without resetting earned gold or damage.
  const resolveTarget=i=>i<0?(!wave||r.resources?.length===3?null:breakables[-1-i]):enemies[i];
  // Older saves can contain chest shots launched without a range check.
  const inRange=v=>v.target>=0||(v.level>=1&&v.level<=3&&
   dist({x:v.fromX,y:v.fromY},resolveTarget(v.target))<=stats({type:v.kind,level:v.level,picks:pads.find(p=>p.x===v.fromX&&p.y===v.fromY&&p.type===v.kind)?.picks}).radius);
  if(Array.isArray(r.flights))shots=r.flights.filter(v=>v&&valid(v.kind,3)&&Number.isInteger(v.target)&&resolveTarget(v.target)?.h>0&&[v.age,v.duration,v.damage,v.fromX,v.fromY,v.side,v.level].every(Number.isFinite)&&v.duration>0&&inRange(v)).map(v=>({...v,target:resolveTarget(v.target)}));
  if(!active)shots=shots.filter(s=>s.target.id!=null);
  paused=active;
 }catch{}
}
function openMap(){
 const run=readRun(+$('map').value);start(usesClassic(run),shortRun(run),run);restore();lastStats=null;panel();hud();save();showFrontRule();
 if(typeof firstWeapon==='function')firstWeapon()
}
if(typeof window!=='undefined'){
 window.addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{
  if(!home&&document.hidden&&map!==undefined){
   if(inProgress()){paused=true;hud()}
   save()
  }
 });
}
// Hints follow the player's actions. A dismissed hint never blocks the wave.
const lessons=new Set();
try{
 const saved=JSON.parse(campaignStore.getItem('kh-lessons-v1'));
 if(Array.isArray(saved))for(const id of saved)lessons.add(id)
}catch{}
let guideTarget=null,hinted=new Set();
function completeLesson(id){
 if(demo||classicRun||lessons.has(id))return;
 lessons.add(id);
 try{campaignStore.setItem('kh-lessons-v1',JSON.stringify([...lessons]))}catch{}
 if(id==='chest')guideTarget=null;
 if(id==='ice')$('spell').classList?.remove('lesson')
}
const biomeHint={
 storm:['Preveze fırtınası · Menzil %15 azalır',()=>chip('radius','−%15')],
 lava:['Plevne ateşi · İşaretli yuva 6 sn kapanır',()=>chip('dps','')+chip('slot','')+chip('no','6 sn')],
 ice:['Aziziye ayazı · Kara birlikleri %15 hızlanır',()=>emblem(0,true)+chip('rate','+%15')]
};
function showFrontRule(){
 const rule=!classicRun&&!demo&&biomeHint[scenes[map][4]];
 if(rule)receipt(rule[0],3000,rule[1]())
}
function teachWave(lane){
 if(demo||classicRun||lessons.has('skip'))return;
 if(currentFork()&&!lessons.has('fork')){
  if(!hinted.has('fork')){
   hinted.add('fork');if(typeof fieldTip==='function')fieldTip('fork')
  }else if(lane!==wave%2){
   if(typeof fieldTip==='function')fieldTip('change',2600);
   completeLesson('fork')
  }
  return
 }
 if(wave===2&&!lessons.has('barrage')&&!hinted.has('barrage')&&!salvoWait&&enemies.length>=3&&typeof fieldTip==='function'){
  hinted.add('barrage');fieldTip('barrage',4000);return
 }
 if(!lessons.has('chest')&&!hinted.has('chest')&&waveTime>=1){
  const target=resources.find(r=>canTargetResource(r)&&(!camera.w||Math.abs(camera.x+camera.w*(r.x/boardWidth()-.5))<camera.w/2-camera.dx-60));
  if(target){
   guideTarget=target;hinted.add('chest');
   if(typeof fieldTip==='function')fieldTip('chest');return
  }
 }
 if(!lessons.has('ice')&&!hinted.has('ice')&&cool<=0&&enemies.length>=4&&waveTime>=5){
  hinted.add('ice');guideTarget=null;
  $('spell').classList?.add('lesson');
  if(typeof fieldTip==='function')fieldTip('ice',4500)
 }
}
let markedCell=null;
const waveBreak=3;
let classicRun=false,waveTime=0,nextWaveIn=0;
let shortCampaign=false,previousCampaign=false;
const waveList=()=>shortCampaign?fronts[map].original:previousCampaign?fronts[map].previous:fronts[map].waves;
const waveCount=()=>classicRun?10:waveList().length;
// Keep the original slot order for saved campaigns.

// Field dimensions are in map units. Keep the heaviest base inside one cell.
const fieldBase=[25,26.5,28],fieldGun=[.93,.97,1.01];
const buildRadius=cellSize/2-1.5;
const gridCells=cols=>Array.from({length:cols*10},(_,i)=>({x:(i%cols+.5)*cellSize,y:(Math.floor(i/cols)+.5)*cellSize}));
const cellCenters=gridCells(16),valleyCells=gridCells(30);
const fieldCells=(road=activeRoad)=>wideField(road)?valleyCells:cellCenters;
const valleySites=[[210,270],[330,150],[390,390],[870,210],[1170,270],[1530,330],[1110,390],
 [270,390],[750,390],[930,330],[1410,210],[1350,450]];
const boards=new Map();
let buildCells=[];
function vacant(p){
 return !breakables.some(r=>r.h>0&&r.x===p.x&&r.y===p.y)
}
function savedSites(run){
 const sites=pads.slice();
 if(!Array.isArray(run?.pads)||run.pads.length>sites.length+buildCells.length)return sites;
 for(const p of run.pads.slice(sites.length)){
  const cell=buildCells.find(q=>q.x===p?.x&&q.y===p?.y);
  if(!cell||sites.some(q=>q.x===cell.x&&q.y===cell.y))break;
  const obstacle=breakables.findIndex(r=>r.x===p.x&&r.y===p.y);
  if(obstacle>=0&&run.resources?.[obstacle]!==0)break;
  sites.push({...cell,type:-1})
 }
 return sites
}
function padLayout(id,classic){
 const positions=maps[id][2],{slots,indices}=fronts[id];
 return classic?positions.slice(0,12):indices?indices.map(i=>positions[i]):positions.slice(0,slots)
}
// Each row identifies the reinforced sockets in the fixed map layout.
const strongpoints=[
 [2,6],[1,7],[2,7],[1,7],[2,6],[0,5,8],[0,5],[0,3,6],[0,1,5,8],[0,6,8],
 [1,5,9],[0,5,9],[2,3,5],[0,4,7],[0,2,5],[2,5,6],[0,5,7],[0,3,5],[1,6,8],[1,4,7,9]
];
const boostPercent=20;
function boostStar(x,y,r){
 c.save();c.translate(x,y);c.lineJoin='round';
 c.beginPath();
 for(let i=0;i<10;i++){
  const a=(i-2.5)*Math.PI/5,d=r*(i%2?.48:1);
  c.lineTo(d*Math.cos(a),d*Math.sin(a))
 }
 c.closePath();c.strokeStyle='#25252570';c.lineWidth=2;c.stroke();
 c.fillStyle='#eeeeee9c';c.fill();c.restore()
}
function strongpoint(p){
 const {x,y}=p;
 c.save();c.translate(x,y);
 function rim(r,fill,offset=0){
  const a=r*.44;
  c.save();c.translate(0,offset);
  poly(fill,-a,-r,a,-r,r,-a,r,a,a,r,-a,r,-r,a,-r,-a);c.restore()
 }
 rim(29,'#12222d59',2);rim(29,'#293337');rim(27,'#dccfb1');
 rim(24,'#666254');rim(22,'#918c7b');
 poly('#ffffff16',-20,-9,-9,-20,9,-20,20,-9,20,-5,-20,8);
 for(const x of [-16,16])for(const y of [-16,16]){
  oval(x,y,2.2,2.2,'#45463e');oval(x,y-.6,1.3,1.3,'#e8dfc8')
 }
 boostStar(0,0,11);
 c.restore()
}
// Distribute sockets along the whole approach. Prefer inside bends so a
// tower can cover both sides of a turn without blocking either lane.
function frontSites(road,candidates,count){
 const samples=[];
 for(let j=1;j<road.length;j++){
  const [x,y]=road[j-1],[u,v]=road[j],steps=(Math.abs(x-u)+Math.abs(y-v))/30;
  for(let i=0;i<steps;i++)samples.push({x:x+(u-x)*i/steps,y:y+(v-y)*i/steps})
 }
 const sites=[];
 const choices=candidates.filter(p=>p.x>=90&&p.x<=1710&&p.y>=90&&p.y<=510).map(p=>{
  const covered=[];
  samples.forEach((s,i)=>{if(dist(s,p)<=138)covered.push(i)});
  return {p,mid:((covered[0]+covered.at(-1))/2),hits:covered.length}
 }).filter(q=>q.hits>0);
 for(let j=0;j<count;j++){
  const target=(j+.5)*samples.length/count;
  let best,value=-Infinity;
  for(const {p,mid,hits} of choices){
   const gap=Math.min(210,...sites.map(s=>dist(p,s)));
   if(gap<120)continue;
   const score=hits*1.5-Math.abs(mid-target)+gap*.025;
   if(score>value){best=p;value=score}
  }
  sites.push(best)
 }
 return sites.map(p=>[p.x,p.y])
}
function boardPads(id,classic,road=maps[id][1]){
 const key=id+':'+classic+routeKey(road);
 if(!boards.has(key)){
  const fork=forkFor(id,road);
  const candidates=fieldCells(road).filter(({x,y})=>dist({x,y},{x:road.at(-1)[0],y:road.at(-1)[1]})>=88&&
   roadDistance(x,y,road)>=cellSize&&(!fork||roadDistance(x,y,fork.line)>=cellSize));
  const result=[],layout=padLayout(id,classic);
  const anchors=wideField(road)&&id!==0?frontSites(road,candidates,layout.length):null;
  for(const [x,y] of layout){
   // Two platforms flank the river bridge at equal distances on Taş Köprü.
   let anchor={x:fromRight.has(id+1)?960-x:x,y};
   if(id===8&&result.length===8)anchor={x:630,y:210};
   if(road===foldedOrhun&&result.length===2)anchor={x:270,y:210};
   if(wideField(road)){
    const [x,y]=id===0?valleySites[result.length]:anchors[result.length];anchor={x,y}
   }
   const best=candidates.filter(q=>result.every(p=>dist(p,q)>=80)).sort((a,b)=>dist(a,anchor)-dist(b,anchor))[0];
   if(!best)throw Error('Kule alanı eksik '+id);
   result.push(best)
  }
  boards.set(key,result)
 }
 return boards.get(key).map(({x,y},i)=>({x,y,type:-1,boost:strongpoints[id].includes(i)}))
}
function prepare(id,classic=false,run=null){
 classicRun=classic;
 map=id;activeRoad=battleRoad(id,run);path=activeRoad.map(([x,y])=>({x,y}));
 pads=boardPads(id,classic,activeRoad);
 length=path.slice(1).reduce((n,b,i)=>n+dist(b,path[i]),0);
 }
let waveScale;
// Per-stage pressure at a reference path of 2100. Split gates share the distance correction.
const pressure=[0.758,0.815,0.947,1.053,1.146,1.084,1.173,1.079,1.37,1.09,1.249,1.277,1.242,1.142,1.141,1.318,1.377,1.371,1.43,2.024];
// Health rises by front. On shorter routes space the formations out instead
// of giving the same enemy less health than it had on the preceding front.
const campaignHealth=[.60,.69,.78,.85,.90,.96,1.02,1.07,1.12,1.17,1.22,1.27,1.32,1.37,1.42,1.47,1.52,1.57,1.62,1.68];
const combatDistance=()=>length-(currentFork()?.offset||0)/2;
function routeDifficulty(){
 return classicRun?Math.round(100*pressure[map]*combatDistance()/2100)/100:campaignHealth[map]*(shortCampaign?1:1.035+.002*map)
}
function start(classic=false,short=false,run=null){
 shortCampaign=!classic&&short;
 previousCampaign=!!(!classic&&run?.wave&&run.waveEdition===2);
 quietVoices('all');
 if(typeof clearCoach==='function')clearCoach();
 const limit=syncStageOptions();
 if(!maps[+$('map').value]||+$('map').value>limit)$('map').value=limit;
 nightMask=null;
 guideTarget=null;hinted=new Set();$('spell').classList?.remove('lesson');
 lastStats=null;tracks=[];remains.length=contacts.length=0;sparks=[];demo=false;prepare(+$('map').value,classic,run);resetCamera();waveTime=nextWaveIn=0;childrenPending=[];waveScale=routeDifficulty();
 coins=225+20*levels[0];hp=15;wave=0;time=timer=cool=freeze=salvoWait=0;salvo=null;speed=1;
 enemies=[];shots=[];queue=[];gates=[];markedCell=selected=null;choice=-1;active=paused=over=false;
 terrain();panel();hud();
}
const sessionStars=[];
function best(id=map){
 let n=0;
 try{n=Number(campaignStore.getItem('kale-v1-'+id))}catch{}
 return Math.max(sessionStars[id]||0,[1,2,3].includes(n)?n:0)
}
function finish(win){
 if(over)return;
 let payout=0;
 salvo=null;over=true;active=false;nextWaveIn=0;let stars=win?1+(hp>=8)+(hp===15):0;
 const unlock=win&&!demo&&!best()&&map<3&&!weaponOpen(map+1);
 if(win&&!demo){
  payout=rewardFor(map,stars);
  if(!commitArmory(akce+payout))payout=-1;
  sessionStars[map]=Math.max(best(),stars);
  try{campaignStore.setItem('kale-v1-'+map,sessionStars[map])}catch{}
  syncStageOptions()
 }
 $('title').textContent=win?'Cephe korundu!':'Kale düştü';
 if(!win)$('score').innerHTML=chip('wave',wave+'/'+waveCount());
 if(win){
  const medals=[0,1,2].map(i=>typeof missionStar==='function'?missionStar(i<stars):'<span class="'+(i<stars?'earned':'empty')+'">★</span>').join('');
  $('score').innerHTML='<div class="awards" role="img" aria-label="Kazanılan yıldız '+stars+' / 3">'+medals+'</div>'+
   chip('heart',hp)+(payout>0?' '+chip('akce','+'+payout+' Akçe'):payout<0?' Kaydedilemedi':'')
 }
 if(unlock&&typeof weaponReveal==='function')$('score').innerHTML+=weaponReveal(map+1);
 if(!win)setIcon($('next'),'retry','Tekrar oyna');
 else setIcon($('next'),'home','Sefer haritası','Harita');
 if(win&&!demo&&typeof returnToCampaign==='function')returnToCampaign(unlock);
 quietVoices('end');effect(win?'win':'loss');hud();if(win)shower($('veil'),36,true);save()
}
// Repeated updates keep the existing nodes while the visible state is unchanged.
function setIcon(el,name,label,value=''){
 const html=icon(name)+(value===''?'':'<span>'+value+'</span>');
 if(el.shown===html&&el.spoken===label)return;
 el.shown=html;el.spoken=label;el.innerHTML=html;
 el.setAttribute('aria-label',label);el.title=label
}
// Remaining units first, then the waves that follow, all drawn with their field art.
function showWaves(){
 const rows=[];
 if(!over){
  if(active)rows.push(['foe','Kalan',queue.concat(enemies.map(e=>e.k))]);
  for(let n=wave+1;n<=waveCount()&&rows.length<2;n++)rows.push([n,n+'. dalga',roster(n)])
 }
 const html=[],spoken=[];
 for(const [mark,label,units] of rows){
  const counts=new Map();
  for(const k of units)counts.set(k,(counts.get(k)||0)+1);
  html.push('<div class="waveRow"><b class="waveMark">'+(mark==='foe'?icon('foe'):icon('wave')+mark)+'</b>'+[...counts].map(([k,n])=>
   '<span class="foe'+(boss(k)?' chief':'')+'" title="'+unitsDB[k][0]+'">'+emblem(k,true)+'<i>'+n+'</i></span>').join('')+'</div>');
  spoken.push(label+': '+[...counts].map(([k,n])=>n+' '+unitsDB[k][0]).join(', '))
 }
 const el=$('intel'),next=html.join('');
 if(el.shown===next)return;
 el.shown=next;el.innerHTML=next;el.setAttribute('aria-label',spoken.join('. '))
}
function waveButton(){
 const bonus=earlyBonus();
 $('go').hidden=paused;
 $('go').disabled=(active&&!bonus)||paused||over;
 if(over)setIcon($('go'),hp?'check':'foe','Oyun bitti');
 else if(bonus)setIcon($('go'),'early','Sonraki dalgayı erken çağır, '+bonus+' ek altın','+'+bonus);
 else if(active)setIcon($('go'),'foe','Kalan düşman '+(queue.length+enemies.length),queue.length+enemies.length);
 else if(nextWaveIn>0){
  const seconds=Math.ceil(nextWaveIn);
  setIcon($('go'),'play',(wave+1)+'. dalgaya '+seconds+' saniye kaldı, şimdi başlat',seconds+' sn')
 }
 else setIcon($('go'),'play',(wave+1)+'. dalgayı başlat',wave+1);
}
function hud(){
 invalidate();
 const upgrade=$('cards').children[0];
 if(selected&&upgrade?.className==='action upgrade')upgrade.disabled=coins<stats(selected).cost;
 $('goldAmount').textContent=coins;$('gold').toggleAttribute?.('data-long',coins>=10000);$('gold').setAttribute('aria-label',coins+' altın');
 $('life').innerHTML=icon('heart')+hp;$('life').setAttribute('aria-label',hp+' can');$('wave').innerHTML=icon('wave')+wave+'/'+waveCount();$('wave').setAttribute('aria-label','Dalga '+wave+' / '+waveCount());
 $('speed').textContent=speed+'×';setIcon($('pause'),'pause','Duraklat');
 $('pause').hidden=paused;
 $('veil').hidden=!paused&&!over;
 if(paused){
  $('title').textContent='Duraklatıldı';
  $('score').textContent=(map+1)+' · '+maps[map][0];
  setIcon($('next'),'play','Devam et','Devam et')
 }
 waveButton();
 $('spell').disabled=!active||paused||over||cool>0;
 setIcon($('spell'),'chill',cool>0?'Altay, '+Math.ceil(cool)+' saniye sonra hazır':'Altay, birlikleri 3 saniye durdur',(cool>0?Math.ceil(cool):3)+' sn');
 const gun=$('barrage'),seconds=Math.ceil(salvoWait);
 gun.disabled=!active||paused||over||seconds>0||!enemies.some(e=>e.h>0);
 setIcon(gun,'barrage',seconds?'Meteor, '+seconds+' saniye sonra hazır':'Meteor, en yoğun düşman grubuna üç atış',seconds?seconds+' sn':'×3');
 $('record').textContent=maps[map][0]+' · '+chronicle[map].year+'   '+ '★'.repeat(best())+'☆'.repeat(3);
 showWaves();
 $('pause').disabled=over;showStats();
 if(typeof syncCoach==='function')syncCoach();
}
const blastRadius=78,frostSpeed=.4;
function buildPreview(){
 return selected?.type===-1&&choice>=0?{...selected,type:choice,level:1}:null
}
function towerInfo(t,next){
 const a=stats(t),b=next?stats({...t,level:t.level+1}):null;
 const fmt=n=>String(Math.round(n*100)/100).replace('.',',');
 const compare=fn=>fmt(fn(a))+(b?' → '+fmt(fn(b)):'');
 const special=[['burst','×3'],['chill','%'+Math.round((1-a.slowFactor)*100)+' · '+fmt(a.duration)+' sn'],['blast',a.blast],['flight','×2']][t.type];
 const rows=[['power',compare(v=>v.power),'Hasar'],['radius',compare(v=>v.radius),'Menzil'],['rate',fmt(1/a.delay)+'/sn','Atış hızı'],
  ['dps',compare(v=>Math.round(10*v.power/v.delay)/10),'Saniyede hasar'],[...special,'Özel etki']];
 return rows.map(([name,value,label])=>'<span class="chip" role="img" title="'+label+'" aria-label="'+label+' '+value+'">'+icon(name)+value+'</span>').join('')
}
// The original bonus indices also occur in saved games.
const branches=[
 [
  [['power',1],['radius',12]],
  [['rate',10],['power',2]],
  [['rate',13],['radius',25]]
 ],[
  [['chill',4],['duration',.3]],
  [['radius',17],['power',3]],
  [['chill',6],['duration',.6]]
 ],[
  [['blast',9],['power',3]],
  [['radius',16],['rate',10]],
  [['blast',16],['power',10]]
 ],[
  [['flight',20],['power',6]],
  [['radius',22],['rate',9]],
  [['power',20],['rate',15]]
 ]
];
const rankName=['','I','II','III'];
function applyStats(out,k,picks,battle){
 if(!picks)return;
 for(let i=0;i<picks.length;i++){
  const token=picks[i];
  if(typeof token==='string')out[token]+=statSteps[k][token];
  else if(token===0||token===1){
   const bonus=battle?branches[k][i][token]:weaponTrees[k][i][token];
   out[bonus[0]]+=bonus[1]
  }
 }
}
function stats(t,family=towerKit(t.type,t.level).bonuses,baseRange=false){
 const a=types[t.type],perks={power:0,radius:0,rate:2*levels[3],flight:0,duration:0,chill:0,blast:0,burst:0};
 applyStats(perks,t.type,family,false);
 applyStats(perks,t.type,t.picks,true);
 const power=Math.round((Math.round(a[3]*1.72**(t.level-1)*(1+.05*levels[1]))+perks.power)*(t.boost?1+boostPercent/100:1));
 return {
  delay:a[4]/(1+perks.rate/100),burst:72-perks.burst,
  basePower:power,power:power*(100+(storeItems[activeFinish()]?.bonus||0))/100,
  radius:Math.round((a[5]+5*levels[2]+12*(t.level-1)+perks.radius)*(!baseRange&&biomeIs('storm')?.85:1)),
  cost:Math.round(a[2]*t.level*.8),
  blast:blastRadius+perks.blast,duration:frostDuration+perks.duration,
  slowFactor:frostSpeed-perks.chill/100,flight:1+perks.flight/100
 }
}
// Same order as types.
const towerTraits=[['burst','×3'],['chill','%60'],['blast','78'],['flight','×2']];
const towerActions={
 upgrade:['Yükselt','M3 11 12 3 21 11 M3 20 12 12 21 20'],
 sell:['Sat','M4 8v12h16V8H4 M5 8V5l12-2v5 M20 12h-6v4h6'],
 cancel:['Vazgeç','M5 5 19 19 M19 5 5 19'],
 locked:['Rütbe kilitli','M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3'],
 maxed:['Maksimum','M3 13 9 19 21 5']
};
const glyphButton=kind=>'<span class="actLabel"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="'+towerActions[kind][1]+'"/></svg></span>';
const coinShort=n=>'<span class="chip short" aria-label="'+n+' altın daha gerekiyor">'+icon('coin')+'−'+n+'</span>';
function addTactics(p,button){
 const label=()=>icon(['first','strong','near'][p.priority||0]);
 const change=button(label(),()=>{
  p.priority=((p.priority||0)+1)%3;
  const next=priorityNames[p.priority];
  change.innerHTML=label();
  change.setAttribute('aria-label','Hedef önceliği · '+next);change.title=next;
  effect('switch');glint(change,'#94eaff');
  receipt(next,1550,label()+icon('foe'))
 },false,true);
 change.className='action priority';change.title=priorityNames[p.priority||0];
 change.setAttribute('aria-label','Hedef önceliği · '+priorityNames[p.priority||0]);

}
function closeTowerPanel(){
 choice=-1;selected=null;panel()
}
function panel(){
 invalidate();
 if(selected&&typeof hideFirstWeapon==='function')hideFirstWeapon();
 let box=$('cards'),p=selected;box.replaceChildren();box.className='';towerPreview(p?.type>=0?p:buildPreview());
 function button(html,fn,highlight=false,allowPaused=false,sealed=false){
 let b=document.createElement('button');
 if(sealed){b.className='sealed';b.disabled=true}
 b.innerHTML=html;if(highlight)b.className='active';
 b.onclick=()=>{if(!over&&(!paused||allowPaused)){if(b.className==='action cancel')effect('tap');fn();hud();save()}};box.append(b);return b
 }
 function action(kind,amount,fn){
  const [label]=towerActions[kind];
  const b=button(glyphButton(kind)+(amount?'<b>'+amount+icon('coin')+'</b>':''),fn,false,kind==='cancel');
  b.title=label;b.setAttribute('aria-label',label+(amount?' '+amount+' altın':''));
  b.className='action '+kind;b.disabled=kind==='maxed'||kind==='locked'||(kind==='upgrade'&&coins<amount)
 }
 function note(s){$('hint').className=s.includes('gerekiyor')?'warn':'';$('hint').innerHTML=s;if($('hint').className){glint($('hint'),'#ff8466');glint($('gold'),'#ff8466')}}
 if(p&&p.type>=0){
 let a=types[p.type],s=stats(p),refund=Math.floor(.7*p.spent);
 $('heading').textContent=a[0]+' '+rankName[p.level];
 const locked=p.level<3&&p.level>=racks[p.type].rank;
 note(towerInfo(p,p.level<3&&!locked));
 if(locked){
  action('locked',null,()=>{});
  const b=box.children[0];
  $('hint').innerHTML+='<span class="chip">'+glyphButton('locked')+' Silahlar '+rankName[p.level+1]+'</span>';
  b.title='Silahlar · '+a[0]+' '+rankName[p.level+1];
  b.setAttribute('aria-label',b.title+' kilitli');
  b.innerHTML+='<b>'+rankName[p.level+1]+'</b>'
 }else if(p.level<3)action('upgrade',s.cost,()=>{
 if(p.level>=racks[p.type].rank)return;
 if(coins<s.cost)return note(coinShort(s.cost-coins));
 coins-=s.cost;p.spent+=s.cost;p.level++;if(!reduced)rankUpAt.set(p,time);pulse(p.x,p.y,'#ffdd70',rankName[p.level],54);effect('upgrade',p.x);closeTowerPanel()
 });else {action('maxed',null,()=>{})}
 action('sell','+'+refund,()=>{effect('sell',p.x);clearTower(p);collectGold(p);pulse(p.x,p.y,'#ff827c','',36);coins+=refund;p.type=-1;delete p.picks;rankUpAt.delete(p);firing.delete(p);const target=breakables.find(r=>r.focus);if(target&&!canTargetResource(target))clearFocus();selected=null;panel()});
 }else{
 $('heading').innerHTML='';
 const preview=buildPreview();
 note(preview?towerInfo(preview,false):'');
 if(preview)$('heading').textContent=types[choice][0];
 types.forEach(([name,color,cost,,,,desc],i)=>{
 if(!weaponOpen(i)&&!pads.some(t=>t.type===i)){
  const b=button(icon('locked')+'<b>'+weaponFront[i]+'</b>',()=>{},false,false,true);
  b.title=name+' · '+weaponFront[i]+'. bölümde açılır';
  b.setAttribute('aria-label',b.title);return
 }
 button('<b>'+icon(p&&choice===i?'check':'coin')+cost+'</b>'+emblem(i)+name+'<small title="'+desc+'">'+chip(...towerTraits[i])+'</small>',()=>{
 if(p&&choice!==i){choice=i;effect('focus',p.x);panel();return}
 if(coins<cost){effect('deny');return receipt((cost-coins)+' altın daha gerekiyor.',1550,coinShort(cost-coins))}
 if(p){
  if(closedPad(p)){effect('deny');return receipt('Lav soğuyunca kurabilirsin',1550,icon('dps')+icon('slot')+icon('no'))}
  if(!pads.includes(p))pads.push(p);
  coins-=cost;nightMask=null;
  Object.assign(p,{type:i,level:1,spent:cost,delay:0,angle:initialAim(p)});
  pulse(p.x,p.y,types[i][1],'',50);effect('build',p.x);
  selected=null;choice=-1
 }
 else{choice=choice===i?-1:i;effect('focus')}
 panel()
 },choice===i,!p||choice!==i)})
 }
 if(p||choice>=0)action('cancel',null,closeTowerPanel);
 if(p&&p.type>=0){
  if(trialStage(map)){box.className='tactics';addTactics(p,button)}
 }
 if(p?.boost)$('heading').innerHTML+='<span class="boostLabel"> ★ +%'+boostPercent+' '+(p.type<0&&choice<0?'Hasar':'')+'</span>';
 cascade(box)
 if(typeof positionWheel==='function')positionWheel()
}
// Keep pointer input, canvas resolution and UI effects in the same landscape coordinates.
const portraitView=typeof window!=='undefined'&&window.matchMedia('(orientation:portrait)');
function gameBox(el){
 const r=el.getBoundingClientRect();
 if(!portraitView?.matches)return r;
 return {left:r.top,top:innerWidth-r.right,width:r.height,height:r.width}
}
function gamePoint(e){
 return portraitView?.matches?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY}
}
// Camera offsets are CSS pixels. Keep the visible part of the valley on resize.
const camera={x:0,y:0,dx:0,dy:0,wide:false,drag:null,block:false};
function moveField(x,y){
 const limit=(n,max)=>Math.min(max,Math.max(-max,n));
 camera.x=limit(x,camera.dx);camera.y=limit(y,camera.dy);
 field.style.left='calc(50% + '+camera.x+'px)';
 field.style.top='calc(50% + '+camera.y+'px)';
 paintLocator();
 if(typeof syncCoach==='function'&&!$('lesson').hidden)syncCoach()
}
function syncCamera(view,area){
 const fraction=camera.dx&&camera.w?camera.x/camera.dx:path[0].x>boardWidth()/2?-1:1;
 camera.dx=Math.max(0,(area.width-view.width)/2);
 camera.dy=Math.max(0,(area.height-view.height)/2);
 camera.w=area.width;camera.h=area.height;
 camera.drag=null;
 moveField(wideField()?fraction*camera.dx:camera.x,camera.y)
}
function paintLocator(){
 if((camera.wide&&map===0)||!camera.w||home||!back)return;
 const m=$('locator'),g=m.getContext('2d');
 if(camera.ground!==back){
  camera.ground=back;m.width=boardWidth()/6;
  const tile=document.createElement('canvas');tile.width=m.width;tile.height=m.height;
  tile.getContext('2d').drawImage(back,0,0,tile.width,tile.height);
  camera.tile=tile
 }
 g.drawImage(camera.tile,0,0);
 g.fillStyle='#06131978';g.fillRect(0,0,m.width,100);
 for(const p of pads)if(p.type>=0){g.fillStyle='#9dffdc';g.fillRect(p.x/6-3,p.y/6-3,6,6)}
 for(const e of enemies){g.fillStyle='#ff7958';g.fillRect(e.x/6-3,e.y/6-3,6,6)}
 if(salvo){
  g.beginPath();g.arc(salvo.x/6,salvo.y/6,salvoRadius/6,0,Math.PI*2);
  g.strokeStyle='#ffbf64';g.lineWidth=6;g.stroke()
 }
 const door=path.at(-1);
 g.fillStyle='#a9d9ff';g.fillRect(door.x/6-5,door.y/6-5,10,10);
 const {dx,dy,x,y,w,h}=camera;
 g.strokeStyle='#fff9de';g.lineWidth=4;
 g.strokeRect((dx-x)*m.width/w+2,(dy-y)*100/h+2,m.width*(1-2*dx/w)-4,96-200*dy/h)
}
function resetCamera(){
 camera.w=0;camera.x=camera.y=0;camera.drag=null;camera.block=false;camera.wide=map===0&&!wideField();
 if(!atlas||typeof window==='undefined')return;
 $('game').toggleAttribute('data-overview',camera.wide);
 $('game').toggleAttribute('data-valley',wideField());
 $('game').removeAttribute('data-clear');
 $('hideHud').hidden=!wideField();$('hideHud').setAttribute('aria-pressed','false');
 $('overview').hidden=camera.wide;$('overview').setAttribute('aria-pressed',String(camera.wide));
 field.style.left=field.style.top='';framedTerrain=null;sizeField()
}
function setupCamera(){
 const toggle=$('overview');
 $('hideHud').onclick=()=>{
  if(!wideField()||over)return;
  const clear=$('game').toggleAttribute('data-clear');
  $('hideHud').setAttribute('aria-pressed',String(clear));
  effect('switch')
 };
 toggle.onclick=e=>{
  if(over)return;
  if(wideField()){
   const r=gameBox($('locator'));
   const next=e.detail?(.5-(gamePoint(e).x-r.left)/r.width)*camera.w:camera.x>0?-camera.dx:camera.dx;
   moveField(next,0);coachPan();return
  }
  if(map===0)return;
  if(selected)closeTowerPanel();
  camera.wide=!camera.wide;
  $('game').toggleAttribute('data-overview',camera.wide);
  toggle.setAttribute('aria-pressed',String(camera.wide));
  camera.x=camera.y=0;fitTerrain();invalidate();effect('switch')
 };
 field.addEventListener('wheel',e=>{
  if(!wideField()||over)return;
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  e.preventDefault();
  if(selected)closeTowerPanel();
  moveField(camera.x-delta*(e.deltaMode===1?18:1),0);coachPan()
 },{passive:false});
 field.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||over)return;
  camera.block=false;
  if(camera.wide)return;
  camera.drag={id:e.pointerId,point:gamePoint(e),x:camera.x,y:camera.y};
  field.setPointerCapture(e.pointerId)
 });
 field.addEventListener('pointermove',e=>{
  const drag=camera.drag;
  if(!drag||e.pointerId!==drag.id||over)return;
  const p=gamePoint(e),dx=p.x-drag.point.x,dy=p.y-drag.point.y;
  if(!camera.block){
   if(Math.hypot(dx,dy)<7)return;
   camera.block=true;
   if(selected)closeTowerPanel()
  }
  moveField(drag.x+dx,wideField()?0:drag.y+dy);if(Math.abs(camera.x-drag.x)>24)coachPan()
 });
 field.addEventListener('lostpointercapture',e=>{
  if(camera.drag?.id===e.pointerId)camera.drag=null
 });
 field.addEventListener('click',e=>{
  if(camera.block){camera.block=false;e.stopImmediatePropagation();e.preventDefault()}
 },true);
}
field.onclick=e=>{
 if(over)return;
 if(paused)$('veil').classList?.add('compact');
 const r=gameBox(field),point=gamePoint(e);
 const q={x:(point.x-r.left)*600/r.height,y:(point.y-r.top)*600/r.height};
 // A direct cell hit takes precedence over neighbouring touch targets.
 const x=gridCenter(q.x),y=gridCenter(q.y);
 const matches=p=>p.x===x&&p.y===y;
 const obstacle=breakables.find(t=>t.h>0&&matches(t));
 if(obstacle){
  if(markedCell){markedCell=null;invalidate()}
  return paused?undefined:orderResource(obstacle)
 }
 const cell=buildCells.find(matches);
 const site=pads.find(matches)||(cell?{...cell,type:-1}:null);
 if(site?.type===-1&&!(markedCell&&matches(markedCell))){
  markedCell=site;effect('focus',site.x);closeTowerPanel();return
 }
 markedCell=null;
 selected=site;
 if(selected)effect('focus',selected.x);
 if(selected?.type===-1&&choice>=0){panel();return}
 choice=-1;panel()
};
$('map').onchange=()=>{
 const id=+$('map').value;
 if(!maps[id]||id>lastUnlocked()||needsTraining(id)){$('map').value=map;return}
 save();openMap()
};
function restartStage(){
 $('options').close();
 if(demo){openMap();return}
 start();save();showFrontRule()
}
$('reset').onclick=()=>{
 if(!demo&&!over&&(wave||pads.some(p=>p.type>=0)))$('restartPrompt').showModal();
 else restartStage()
};
$('keepRun').onclick=()=>$('restartPrompt').close();
$('restartRun').onclick=()=>{$('restartPrompt').close();restartStage()};
$('next').onclick=()=>{
 if(paused)return $('pause').click();
 if(demo)return openMap();
 if(hp>0)return goHome();
 start();save()
};
$('speed').onclick=()=>{speed=speed===1?2:1;effect('switch');hud();save()};
$('pause').onclick=()=>{paused=!paused;if(paused)quietVoices();effect(paused?'pause':'resume');hud();save()};
$('sound').onclick=toggleAudio;
$('spell').onclick=()=>{completeLesson('ice');freeze=3;cool=25-2*levels[3];effect('frost');hud();save()};
// Three staggered airbursts strike one fixed area. Predict the middle impact
// using route distance so the reticle follows turns and both entrance lanes.
const salvoDelay=30,salvoRadius=106;
const rounds=[
 {at:.48,x:-21,y:9},{at:.71,x:19,y:-15},{at:.94,x:4,y:12}
];
let salvo=null,salvoWait=0;
function salvoTarget(){
 const points=enemies.filter(e=>e.h>0).map(e=>{
  const travel=Math.max(0,rounds[1].at-freeze);
  const slow=Math.min(travel,Math.max(0,(e.slow||0)-freeze));
  const d=Math.min(length,e.d+e.v*movementBoost(e)*(travel-slow*(1-(e.slowFactor??frostSpeed))));
  return {...routePoint(d,e.lane),d}
 }).sort((a,b)=>b.d-a.d);
 let best=null,score=-1;
 for(let i=0;i<points.length;i++){
  const p=points[i];
  for(let j=i;j<points.length;j++){
   const q=points[j];
   if(dist(p,q)>salvoRadius*2)continue;
   const x=Math.max(12,Math.min(boardWidth()-12,(p.x+q.x)/2));
   const y=Math.max(12,Math.min(588,(p.y+q.y)/2));
   let value=0;
   for(const v of points)for(const r of rounds){
    const dx=x+r.x-v.x,dy=y+r.y-v.y,d2=dx*dx+dy*dy;
    if(d2<=salvoRadius*salvoRadius)value+=1-d2*.000006
   }
   if(value>score){score=value;best={x,y}}
  }
 }
 return best
}
$('barrage').onclick=()=>{
 if(!active||paused||over||salvoWait>0||salvo)return;
 const target=salvoTarget();
 if(!target)return;
 salvo={...target,age:0,next:0};salvoWait=salvoDelay;
 completeLesson('barrage');effect('barrage',salvo.x);hud();save()
};
function advanceSalvo(dt){
 if(!salvo)return;
 salvo.age+=dt;
 while(salvo.next<rounds.length&&salvo.age>=rounds[salvo.next].at){
  const round=rounds[salvo.next++],x=salvo.x+round.x,y=salvo.y+round.y;
  effect('ember',x);
  if(!reduced)contacts.push({x,y,a:1.9,k:2,at:time,seed:salvo.next*2,size:1.35,radius:salvoRadius,life:.43});
  for(const e of enemies){
   if(e.h<=0||Math.hypot(e.x-x,e.y-y)>salvoRadius)continue;
   // One normal infantry health pool per volley. Armour and boss health still matter.
   const power=Math.ceil(.37*e.max/unitsDB[e.k][1]*(1+.1*(levels[4]||0)));
   hitUnit(e,power)
  }
 }
 if(salvo.next===rounds.length)salvo=null
}
function drawSalvo(){
 if(!salvo)return;
 const {x,y,age}=salvo;
 c.save();c.translate(x,y);
 oval(0,0,salvoRadius,salvoRadius,'#e7762826');
 ring(0,0,salvoRadius,'#4026179c',6);
 ring(0,0,salvoRadius,'#ffb36a',2.6);
 for(let i=0;i<4;i++){
  line(0,89,0,116,'#54271f',8);line(0,89,0,116,'#ffe5a9',4);
  c.rotate(Math.PI/2)
 }
 if(!reduced){
  ring(0,0,Math.max(10,90-175*age),'#ffdc9aac',2);
  for(const r of rounds){
   const t=(r.at-age)/.41;
   if(t<0||t>1)continue;
   c.save();c.translate(r.x+112*t,r.y-330*t);c.rotate(.33);
   poly('#f872278c',-7,0,0,-86,7,0);poly('#ffdf89',-4,0,0,-58,4,0);
   oval(0,0,7,14,'#34251f');oval(0,1,5,11,'#ffbc54');rect(-4,-6,8,6,'#70503c');
   c.restore()
  }
 }
 c.restore()
}
function roster(n){
 if(!classicRun)return [...(waveList()[n-1]||[])];
 return classicRoster(n)
}
function classicRoster(n){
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
 if(escort)list.push(0,8,0);
 return list
}
let gates=[];
function assignGates(list,n){
 if(!currentFork())return list.map(()=>0);
 let gate=n%2;
 const end=classicRun&&list.includes(8)?list.length-3:list.length;
 const single=list.slice(0,end).every(k=>k===list[0]);
 return list.map((k,i)=>{
  if(i===end)gate=1-gate;
  else if(i<end&&i>0&&(single?i===Math.ceil(end/2):k!==list[i-1]))gate=1-gate;
  return gate
 })
}
function earlyBonus(){
 if(classicRun||!active||queue.length||!enemies.length||wave>=waveCount())return 0;
 return 5+Math.min(20,enemies.length*2)+(tactic(0,1)?10:0)
}
$('go').onclick=startWave;
function startWave(){
 if(typeof hideFirstWeapon==='function')hideFirstWeapon();
 const bonus=earlyBonus();
 if(paused||over||wave>=waveCount()||active&&!bonus)return;
 if(bonus){
  coins+=35+bonus;
  receipt('+'+(35+bonus)+' altın',1550,chip('coin','+'+(35+bonus)))
 }
 active=true;nextWaveIn=waveTime=0;wave++;timer=0;queue=roster(wave);gates=assignGates(queue,wave);effect(bonus?'early':'wave');hud();save()
}
// A volley shares one cooldown. Damage is applied separately at each arrival.
function launchVolley(p,target,power,info=stats(p)){
 const kind=p.type,n=[3,1,1,2][kind],travel=[.135,.21,.29,.23][kind];
 // An explicit chest order keeps both rockets on the chest.
 const second=kind===3&&target.id==null?chooseEnemy(p,info.radius,target):null;
 const heading=second?Math.atan2(target.y-p.y,target.x-p.x):undefined;
 // Use the pod closest to the second target so the paths fan out.
 const swap=second&&(target.x-p.x)*(second.y-p.y)<(target.y-p.y)*(second.x-p.x);
 for(let i=0;i<n;i++){
  const aim=i===1&&second?second:target;
  const size=dist(p,aim);
  const side=kind===3?(i?1:-1)*(swap?-1:1):0;
  // Split the original volley first so each individual round receives the full bonus.
  const base=info.power===power?info.basePower??power:power;
  const share=Math.floor(base*(i+1)/n)-Math.floor(base*i/n);
  const damage=base===power?share:Math.round(share*100*power/base)/100;
  shots.push({kind,level:p.level,fromX:p.x,fromY:p.y,target:aim,side,heading,round:i,damage,
    blast:info.blast,chill:info.slowFactor,slowTime:info.duration,burst:info.burst,
    duration:travel*(.78+.22*size/types[kind][5])/info.flight,age:-i*(kind===3?.055:info.burst/1000)})
 }
}
// Strong and weak target classes for each weapon. Commanders have no class modifier.
const weaponClasses=[
 [0,2], // Yıldırım
 [1,0], // Tuna
 [2,3], // Fatih
 [3,1]  // Barbaros
];
const classByUnit=[];
unitClasses.forEach(([, ,ids],group)=>ids.forEach(id=>classByUnit[id]=group));
function classBonus(kind,group){
 const [strong,weak]=weaponClasses[kind];
 if(group===strong)return 15;
 if(group!==weak)return 0;
 // Şahi removes the armour penalty. It must never stack with a second reduction.
 return group===2&&tactic(2,1)?0:-15
}
function classCounters(id){
 const group=classByUnit[id];
 return [15,-15].map(v=>weaponClasses.findIndex((_,kind)=>classBonus(kind,group)===v))
}
function damageAgainst(kind,unit,base){
 return base*(100+classBonus(kind,classByUnit[unit]))/100
}
// Manual targeting is available on the first three fronts.
const trialStage=id=>id>=0&&id<3;
const nightStage=id=>id===2;
const priorityNames=['İlk','En güçlü','En yakın'];
let nightMask=null;
function clearTower(p){
 delete p.priority;delete p.jam;tracking.delete(p);nightMask=null
}
// Child units enter after all impacts in this tick, outside the splash loop.
let childrenPending=[];
function splitBoss(e){
 const lane=e.lane||0,max=Math.ceil(e.max*.16);
 for(const offset of [0,42]){
  const d=Math.max(lane?currentFork().offset:0,e.d-offset);
  childrenPending.push({...routePoint(d,lane),lane,d,k:4,max,h:max,v:unitsDB[4][2]+wave*2,slow:0,age:0})
 }
}
function bossAction(e){
 if((e.k!==8&&e.k!==9)||freeze||e.age<(e.nextCast??1.5))return;
 if(e.k===8){
  const allies=enemies.filter(v=>v!==e&&v.h>0&&dist(e,v)<=175);
  if(!allies.length)return;
  for(const v of allies)v.shield=Math.max(v.shield||0,Math.round(v.max*.25));
  effect('shield',e.x);pulse(e.x,e.y,'#7beaff','Kalkan',85)
 }else{
  let nearest=null,r=195;
  for(const p of pads){
   if(p.type<0||closedPad(p)||p.jam>0)continue;
   const d=dist(p,e);
   if(d<r){nearest=p;r=d}
  }
  if(!nearest)return;
  nearest.jam=2;effect('jam',nearest.x);pulse(nearest.x,nearest.y,'#eba2ff','Sessiz',44)
 }
 e.nextCast=e.age+5
}
// A reaction belongs to the sprite only. Path, targeting and saved positions never move.
const reactions=new WeakMap(),contacts=[];
const unitRadii=[20,23,22,21,20,23,22,23,29,29,29,21,19,22,24];
function impactAt(s,e,origin){
 const direct=e===origin,k=s.kind,blocked=e.shield>0;
 if(direct){
  if(k)effect(['','iceHit','ember','burst'][k],e.x);
  if(!k||blocked)effect(blocked?'deflect':['dust','casing','plate','casing','plate'][classByUnit[e.k]],e.x)
 }
 if(reduced)return;
 const a=direct?projectilePose(s,1).angle:Math.atan2(e.y-origin.y,e.x-origin.x);
 const dx=Math.cos(a),dy=Math.sin(a);
 const force=(blocked?1.4:[2.8,2.1,5.4,4.4][k])*(boss(e.k)?.42:infantry(e.k)?1:.72)*(direct?1:.6);
 reactions.set(e,{at:time,dx:dx*force,dy:dy*force,blocked,a});
 // One explosion per shell. Secondary targets react to its pressure front.
 if(!direct)return;
 const setback=blocked?unitRadii[e.k]+3:k===2?0:9;
 const bias=k===0?((s.round||0)-1)*4:0;
 const x=e.x-dx*setback-dy*bias,y=e.y-dy*setback+dx*bias;
 if(contacts.length>=40)contacts.shift();
 contacts.push({x,y,a,k,at:time,blocked,soft:infantry(e.k),seed:(x*.17+y*.07+time*19)%6.28,
  size:1+.075*((s.level||1)-1),radius:s.blast??blastRadius,life:[.16,.29,.43,.26][k]})
}
function drawPressure(){
 for(const f of contacts){
  if(f.k!==2)continue;
  const u=(time-f.at)/.31;
  if(u<0||u>=1)continue;
  const r=f.radius*(1-(1-u)**3);
  c.save();c.globalAlpha=.7*(1-u);
  oval(f.x,f.y,r,r,'#bd683745');
  ring(f.x,f.y,r,'#75422980',8-5*u);
  ring(f.x,f.y,Math.max(0,r-1),'#ffdc91',3);
  c.restore()
 }
}
function drawContacts(){
 for(const f of contacts){
  const u=(time-f.at)/f.life;
  if(u<0||u>=1)continue;
  const {k,blocked,soft}=f,ice=k===1,shell=k===2,rocket=k===3;
  const t=1-(1-u)**2,fade=1-u*u;
  c.save();c.translate(f.x,f.y);c.scale(f.size,f.size);
  // Low smoke drifts after the fireball. Rocket exhaust forms a much narrower wake.
  if(shell||rocket||(!k&&soft&&!blocked)){
   const count=shell?6:rocket?3:2;
   for(let j=0;j<count;j++){
    const a=f.seed+j*2.4,w=(shell?30:rocket?20:12)*t;
    const x=Math.cos(a)*w+u*6,y=Math.sin(a)*w-u*10;
    const r=(shell?12:rocket?7:5)*(.45+u)*(1+.22*(j%2));
    c.globalAlpha=(shell?.68:.49)*(1-u);
    oval(x+1,y+2,r,r*.9,k?'#493e40':'#986641');
    oval(x-1,y-1,r*.88,r*.75,k?'#918076':'#efc68a')
   }
  }
  c.rotate(f.a);
  const bright=blocked?'#95ddff':ice?'#8defff':rocket?'#daaeff':shell?'#ff9f39':'#ffce62';
  const edge=blocked?'#327de5':ice?'#269abb':rocket?'#9949cf':shell?'#c95021':'#b7612e';
  const count=shell?9:ice?7:rocket?8:soft?3:5;
  // Shards fan out from the point of contact, back toward the attacker on metal.
  for(let j=0;j<count;j++){
   const angle=k&&!blocked?f.seed+j*2.4+.19*Math.sin(j*4+f.seed):Math.PI+(j-(count-1)/2)*.71+Math.sin(f.seed+j)*.34;
   const reach=(shell?58:ice?38:rocket?37:soft?18:28)*(.61+.19*(j%3));
   const len=(ice?13:rocket?15:shell?11:12)*(1-u)+1,w=(ice?4:rocket?3:2.6)*(1-u*.7);
   c.save();c.rotate(angle);c.translate(4+reach*t,0);c.globalAlpha=fade;
   if(ice)c.rotate(u*(j%2?2:-2));
   poly(edge,-len*.65,0,0,-w,len,0,0,w);
   poly(bright,-len*.35,0,0,-w*.84,len,0,0,w*.45);
   poly('#fffbe4',0,0,0,-w*.8,len,0);c.restore()
  }
  const heat=Math.max(0,1-u*1.83);
  if(heat){
   const r=(shell?22:rocket?16:ice?11:9)*Math.sqrt(heat);
   c.globalAlpha=heat;
   if(shell)for(let j=0;j<5;j++){
    c.rotate(1.257);
    const z=r*(.86+.23*Math.sin(f.seed+j*4));
    oval(z*.62,0,z*.71,z*.56,edge);oval(z*.58,0,z*.56,z*.45,bright);
    poly('#ffcb50',0,-z*.63,z*1.6,0,z*.38,z*.29)
   }
   if(rocket)poly(edge,-r*2,0,-r*.45,-r*.45,r*1.2,0,-r*.45,r*.45);
   oval(0,0,r*.9,r*.86,bright);
   poly('#fffbe1',-r*.94,0,-r*.31,-r*.31,0,-r*.87,r*.38,-r*.33,r*.87,0,r*.28,r*.21,0,r*.78,-r*.23,r*.28);
   oval(-1,-1,r*.43,r*.46,'#fffbe1')
  }
  c.restore()
 }
}
function hitUnit(e,damage){
 if(e.h<=0)return;
 const before=e.h,absorbed=Math.min(e.shield||0,damage);
 if(absorbed){e.shield-=absorbed;if(!e.shield&&e.h>damage-absorbed)effect('break',e.x)}
 e.h=Math.round((e.h-damage+absorbed)*1e6)/1e6;
 if(!reduced&&e.h<before&&e.max>0)trackHealth(e,before);
 if(e.h>0)return;
 if(e.k===10)splitBoss(e);
 leaveRemains(e);pulse(e.x,e.y,'#ffe379','+'+unitsDB[e.k][4],32,null,true);
 coins+=unitsDB[e.k][4];effect(e.k===10?'split':boss(e.k)?'crash':airborne(e.k)?'fall':infantry(e.k)?'down':'wreck',e.x)
}
// Tuna saves its shot for units it can still slow. Sopwith cannot be slowed, so it stays a target.
// Altay freezes the field without slowing anyone, so frozen units count as fresh targets.
function alreadySlowed(e){
 return e.k!==7&&(e.slow>0||shots.some(s=>s.kind===1&&s.target===e))
}
function chooseEnemy(p,radius,exclude=null){
 let target=null,score=-Infinity;
 const priority=trialStage(map)?p.priority:0;
 for(const e of enemies){
  if(e===exclude||e.h<=0||(p.type===1&&alreadySlowed(e)))continue;
  const d=dist(e,p);
  if(d>radius)continue;
  const life=e.h+(e.shield||0);
  const value=priority===1?life:priority===2?-d:e.d;
  if(target&&(value<score||(value===score&&e.d<=target.d)))continue;
  if(shots.reduce((n,v)=>n+(v.target===e?v.damage:0),0)>=life)continue;
  score=value;target=e
 }
 return target
}
function advanceShots(dt){
 let earned=false;
 for(const s of shots){
  const e=s.target;
  if(s.age<=0&&s.age+dt>0&&e.h>0){
   if(!s.round)effect('hit'+s.kind,s.fromX,s.level,s.burst);
   if(!reduced){
    const pad=pads.find(p=>p.x===s.fromX&&p.y===s.fromY&&p.type===s.kind);
    if(pad){
     const shot={at:time,side:s.side,burst:s.burst};
     if(s.kind===3){
      const last=firing.get(pad);
      if(last?.side===-s.side)shot.other=last.at
     }
     firing.set(pad,shot)
    }
   }
  }
  s.age+=dt;
  if(e.h<=0||s.age<s.duration)continue;
  if(e.id!=null){
   if(!wave)continue;
   e.h=Math.max(0,Math.round((e.h-s.damage)*100)/100);
   if(e.h&&(!s.round||s.kind===3))effect(e.form==='rock'?'casing':'wood',e.x);
   if(!e.h){
    const chest=e.form==='chest';
    const gain=e.reward-(e.paid||0)+(chest&&tactic(0,0)?4:0);coins+=gain;earned=true;
    delete e.focus;collectGold(e);
    pulse(e.x,e.y,'#ffdf69','+'+gain,chest?48:27,e.form);
    effect(chest?'chest':e.form==='rock'?'wreck':'wood',e.x);hud()
   }
   continue
  }
  if(s.kind===1&&e.k!==7){
   e.slow=e.slowTime=s.slowTime??frostDuration;
   e.slowFactor=s.chill??frostSpeed
  }
  const area=s.blast??blastRadius;
  for(const v of enemies){
   if(v.h<=0||(v!==e&&(s.kind!==2||dist(e,v)>=area)))continue;
   if(v!==e&&!classicRun&&airborne(v.k)&&!tactic(2,0))continue;
   let impact=damageAgainst(s.kind,v.k,s.damage);
   if((tactic(1,0)&&v.h===v.max)||(tactic(1,1)&&v.h<=v.max*.25))impact*=1.3;
   if(tactic(3,0)&&freeze)impact*=1.25;
   impactAt(s,v,e);hitUnit(v,impact)
  }
 }
 shots=shots.filter(s=>s.age<s.duration&&s.target.h>0);return earned
}
// Both rockets leave their own pod on the same launcher, then turn toward moving targets.
function splitRocketPose(s,u,start,gap){
 const dx=Math.cos(s.heading),dy=Math.sin(s.heading),offset=s.side*gap;
 const x=s.fromX+dx*start-dy*offset,y=s.fromY+dy*start+dx*offset;
 const cx=x+dx*38-dy*s.side*42,cy=y+dy*38+dx*s.side*42;
 const v=1-u,ax=v*x+u*cx,ay=v*y+u*cy,bx=v*cx+u*s.target.x,by=v*cy+u*s.target.y;
 return {x:v*ax+u*bx,y:v*ay+u*by,angle:Math.atan2(by-ay,bx-ax)}
}
function rocketGap(tier){return [9,10,13][tier]}
function projectilePose(s,u){
 const {target:e,kind:k,side=0,level=1}=s;
 const dx=e.x-s.fromX,dy=e.y-s.fromY;
 const d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
 const size=fieldGun[level-1];
 const start=Math.min(d,-towerTip(k,level-1,towerKit(k,level).modules[2])*size);
 const gap=k===3?rocketGap(level-1)*size:0;
 const travel=start+(d-start)*u,bend=side*(gap*(1-u)+22*Math.sin(Math.PI*u));
 const lift=k===2?Math.sin(Math.PI*u)*Math.min(52,d*.34):0;
 return k===3&&Number.isFinite(s.heading)?splitRocketPose(s,u,start,gap):{
  x:s.fromX+travel*dx/d-bend*dy/d,y:s.fromY+travel*dy/d+bend*dx/d,
  angle:a+side*Math.atan2(69*Math.cos(Math.PI*u)-gap,d-start),lift
 };
}
function paintShot(s){
 if(s.age<0)return;
 const {kind:k,level}=s,u=Math.min(1,s.age/s.duration);
 const {x,y,angle,lift=0}=projectilePose(s,u);
 if(k===2)oval(x,y+4,10,6,'#1c142152');
 c.save();c.translate(x,y-lift);c.rotate(angle);
 c.scale(1+.09*(level-1),1+.09*(level-1));
 const tier=level-1;
 if(tier&&k!==0&&k!==3){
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
   const plume=22+2*tier+1.6*Math.sin(u*24);
   poly('#b078f9ad',-2.7,10,0,plume+6,2.7,10);
   poly('#edd4ff',-1.8,11,0,plume,1.8,11);
   poly('#fff9d6',-1,11,0,16,1,11)
  }
  barbarosMissile(tier)
 }
 if(level===3){
  if(k===1)poly('#ffffff',9,0,-4,-3,-8,0,-4,3);
  if(k===2){ring(0,0,10,'#ffc035',2);oval(-2,-2,4,4,'#ffffd1')}
 }
 c.restore();

}
// Chest attacks can continue in the break after a wave.
function inProgress(){
 return nextWaveIn>0||combatRunning()
}
function combatRunning(){
 return active||shots.length>0||breakables.some(r=>r.focus&&r.h>0)
}
// Keep visual tracking out of saved runs. Recheck moving targets during the cooldown.
const tracking=new WeakMap();
function trackTarget(p,focus){
 let sight=tracking.get(p);
 if(!sight||time>=sight.until||sight.focus!==focus||sight.target?.h<=0){
  const radius=stats(p).radius;
  // Aim a little ahead of the range boundary. Only the real range can fire.
  const target=focus&&dist(p,focus)<=radius?focus:active?
   (chooseEnemy(p,radius)||chooseEnemy(p,radius+34)):null;
  sight={until:time+.08,focus,target};tracking.set(p,sight)
 }
 return sight.target
}
function turnToTarget(p,focus,dt){
 const aim=trackTarget(p,focus);
 if(!aim)return;
 const targetAngle=Math.atan2(aim.y-p.y,aim.x-p.x)+Math.PI/2;
 const delta=targetAngle-p.angle,turn=Math.atan2(Math.sin(delta),Math.cos(delta));
 p.angle+=reduced?turn:Math.max(-dt*10,Math.min(dt*10,turn))
}
function fireTowers(dt){
 const earned=advanceShots(dt),focus=breakables.find(r=>r.focus&&r.h>0);
 for(let p of pads){
 if(p.jam>0){p.jam=Math.max(0,p.jam-dt);if(!p.jam)delete p.jam}
 if(p.type<0||p.jam>0||closedPad(p))continue;
 if((p.delay-=dt)>0){turnToTarget(p,focus,dt);continue}
 let s=stats(p),target=focus&&dist(p,focus)<=s.radius?focus:null;
 if(!target&&active)target=chooseEnemy(p,s.radius);
 if(!target){if(active&&enemies.length)turnToTarget(p,focus,dt);continue}
 p.angle=Math.atan2(target.y-p.y,target.x-p.x)+Math.PI/2;p.delay=s.delay;
 // Keep the barrel on this target until every round has left the turret.
 tracking.set(p,{target,focus,until:time+Math.max(.16,2*s.burst/1000)});
 launchVolley(p,target,s.power,s)
 }
 return earned
}
const remains=[];
function leaveRemains(e){
 const {k,x,y}=e;
 const foot=infantry(k),air=airborne(k),heavy=k===2||boss(k);
 const a=(x*.071+y*.13+time*2)%6.28;
 remains.push({x,y,k,bar:healthBars.get(e),a,at:time,foot,air,heavy,life:foot?4:heavy?6:5,size:boss(k)?1.23:1});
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
 const k=e.k,flight=airborne(k),foot=infantry(k);
 const pitch=flight?7:foot?13:10,step=Math.floor(e.d/pitch);
 if(step===Math.floor(prev/pitch))return;
 const origin=e.lane?currentFork().offset:0;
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
  if(infantry(k)){
   const y=t.step%2?6:-6;
   oval(0,y,4,2.6,'#372219');oval(-5,y,1.6,2,'#372219');
  }else if(airborne(k)){
   for(const side of [-1,1]){
    const y=side*(10+u*5);
    oval(-3,y,8,2+2*u,k===1?'#fff2ca':'#dbadff');
    if(k===7)oval(-3,y,6,1,'#ffffff')
   }
  }else if(k===11){
   for(const s of [-1,1])line(-3,s*6,1,0,'#544129',3)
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
const biomeIs=kind=>!classicRun&&scenes[map]?.[4]===kind;
function lavaPad(){
 return active&&biomeIs('lava')?pads[(wave*5+1)%(classicRun?12:fronts[map].slots)]:null
}
function closedPad(p){
 return waveTime>=4&&waveTime<10&&p===lavaPad()
}
const scoutRush=e=>e.k===4&&e.age%3<.7;
const movementBoost=e=>(scoutRush(e)?1.7:wheelRush(e)?1.35:1)*(biomeIs('ice')&&!airborne(e.k)?1.15:1);
function tick(dt){
 time+=dt;healthClock+=dt/speed;
 for(let i=contacts.length-1;i>=0;i--){
  if(time-contacts[i].at>=contacts[i].life)contacts.splice(i,1)
 }
 while(remains.length&&time-remains[0].at>=remains[0].life)remains.shift();
 while(tracks.length&&time-tracks[0].at>1.3)tracks.shift();if(sparks.length)sparks=sparks.filter(f=>time-f.at<.65);
 if(!active){
  if(paused||over)return;
  if(combatRunning()){
   const earned=fireTowers(dt);
   if(earned||!combatRunning())save()
  }
  if(nextWaveIn>0){
   const before=Math.ceil(nextWaveIn);
   // Preparation time stays the same at both game speeds.
   nextWaveIn-=dt/speed;
   if(nextWaveIn<=1e-8)startWave();
   else if(Math.ceil(nextWaveIn)!==before)waveButton()
  }
  return
 }
 waveTime+=dt;
 if(freeze>0&&freeze<=dt)effect('thaw');
 if(freeze>0&&freeze<=dt&&tactic(3,1)){
  for(const e of enemies)if(!airborne(e.k)&&e.slow<2){
   e.slow=e.slowTime=2;e.slowFactor=.5
  }
 }
 const old=Math.ceil(cool),oldSalvo=Math.ceil(salvoWait);
 cool=Math.max(0,cool-dt);freeze=Math.max(0,freeze-dt);
 salvoWait=Math.max(0,salvoWait-dt);
 if(old!==Math.ceil(cool)||oldSalvo!==Math.ceil(salvoWait))hud();
 timer-=dt;
 if(queue.length&&timer<=0){
 // Space added waves along the late-game curve without an abrupt jump in HP.
 const step=classicRun||shortCampaign?wave:wave-Math.max(0,wave-fronts[map].original.length)*.63;
 const difficulty=step<=10?step:10+.25*(step-10);
 let k=queue.shift(),unit=unitsDB[k],max=Math.round((34+12*difficulty+2*difficulty*difficulty)*unit[1]*waveScale*(wave>2?1.04:1));
 // Late reinforcements absorb some of the extra gold earned from longer runs.
 if(!classicRun&&!shortCampaign&&map>=4&&wave>=fronts[map].original.length){
  const pressure=(wave-fronts[map].original.length+1)/(waveCount()-fronts[map].original.length+1);
  max=Math.round(max*(1+pressure*(map===15?.04:map===19?.35:.12)))
 }
 // Hold the opening tutorial steady, then raise pressure as the lines fill up.
 if(!classicRun&&!shortCampaign&&!previousCampaign&&wave>2){
  const ramp=(wave-2)/(waveCount()-2);
  max=Math.round(max*(1+ramp*(.09+.005*map)))
 }
 const lane=gates.shift()||0,d=lane?currentFork().offset:0;
 if(boss(k)){const mark=routePoint(d+115,lane);effect('boss',mark.x);pulse(mark.x,mark.y,'#ffe16b',unit[0],45)}
 enemies.push({...routePoint(d,lane),d,lane,k,max,h:max,v:unit[2]+wave*2,slow:0,age:0,shield:k===5?Math.round(max*.35):0});
 teachWave(lane);
 timer=.94-difficulty*.032-.004*map;
 if(!classicRun)timer*=Math.max(.92,Math.min(1.14,Math.sqrt(2100/combatDistance())));
 // The Preveze gates share a storm penalty and converge at the first bend.
 if(!classicRun&&!shortCampaign&&map===15)timer*=1.20;
 if(!classicRun&&!shortCampaign&&!previousCampaign&&wave>2)timer*=1-.065*(wave-2)/(waveCount()-2);
 if(!classicRun&&queue.length&&boss(k)&&boss(queue[0]))timer+=2.6;
 if(queue.length&&(gates[0]!==lane||queue[0]!==k)&&!boss(k)&&!boss(queue[0])){
  timer+=.65;
  if(gates[0]===1&&lane===0)timer+=Math.max(0,currentFork().offset)/(unit[2]+wave*2)
 }
 hud()
 }
 for(let e of enemies){
 if(e.h<=0)continue;
 e.age=(e.age||0)+(freeze?0:dt);
 if(!freeze&&e.k===6&&e.h>0)e.h=Math.min(e.max,e.h+e.max*.03*dt);
 if(boss(e.k))bossAction(e);
 const boost=movementBoost(e);
 const prev=e.d;
 e.slow-=dt;if(!freeze)e.d+=dt*e.v*boost*(e.slow>0&&e.k!==7?(e.slowFactor??frostSpeed):1);
 Object.assign(e,routePoint(e.d,e.lane));
 if(e.d>prev)leaveTrack(e,prev);
 if(e.d>=length){pulse(e.x-18,e.y,'#ff7368','−'+unitsDB[e.k][3]+' ♥',44);e.h=0;hp=Math.max(0,hp-unitsDB[e.k][3]);showBreach();if(hp)effect('breach',e.x);if(!hp)return finish(false)}
 }
 advanceSalvo(dt);
 const earned=fireTowers(dt);
 let count=enemies.length;enemies=enemies.filter(e=>e.h>0);
 if(childrenPending.length){enemies.push(...childrenPending);childrenPending=[];hud()}
 else if(count!==enemies.length)hud();
 if(earned)save();
 if(!queue.length&&!enemies.length){
 guideTarget=null;$('spell').classList?.remove('lesson');
 if(wave===waveCount()){shots=[];clearFocus();return finish(true)}
 shots=shots.filter(s=>s.target.id!=null);
 salvo=null;active=false;nextWaveIn=waveBreak;coins+=35;freeze=0;quietVoices('end');effect('clear');hud();save()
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
// Round only the painted route. Keep movement distances and saved coordinates unchanged.
// Quarter-circle tangents leave room for the full width of the road and bridge rails.
function roadCurve(points){
 const out=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],p=points[i],b=points[i+1],l=dist(a,p),d=dist(p,b);
  const r=Math.min(turnRadius,l*.48,d*.48);
  if(!r)continue;
  for(let j=0;j<=24;j++)out.push(bendPoint(a,p,b,r,j/24))
 }
 out.push(points.at(-1));
 return out
}
function traceRoad(points,dy=0){
 c.moveTo(points[0].x,points[0].y+dy);
 for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y+dy)
}
function roadMarks(points){
 const samples=[];
 let next=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],d=dist(a,b);
  for(;next<d;next+=8)samples.push({x:a.x+(b.x-a.x)*next/d,y:a.y+(b.y-a.y)*next/d});
  next-=d
 }
 return samples
}
// Decks follow the same centre lines as the units, including the second entrance.
function waterfront(kind,shore,curve){
 const branch=currentFork(),routes=[path];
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
   if(!p.boost)continue;
   if(Math.max(shore(p.x,p.y),shore(p.x+27,p.y),shore(p.x-27,p.y),shore(p.x,p.y+27),shore(p.x,p.y-27))<0)continue;
   let near,d=Infinity;
   for(const {a,l,u,v} of spans){
    const k=Math.min(l,Math.max(0,(p.x-a.x)*u+(p.y-a.y)*v));
    const q={x:a.x+k*u,y:a.y+k*v};
    if(dist(q,p)<d){near=q;d=dist(q,p)}
   }
   if(d>cellSize)continue;
   c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(near.y-p.y,near.x-p.x));
   rect(0,-8,d,25,'#071e2d80');rect(0,-11,d,22,frame);rect(0,-8,d,16,deck);
   for(let x=35;x<d;x+=8)rect(x,-8,2,16,'#151d243d');
   c.restore();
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
    // Cover the full tangent on both legs when a bridge ends at a bend.
    if(start<62){c.rect(a.x-56,a.y-56,112,112);start=-46}
    if(end>l-62){c.rect(a.x+u*l-56,a.y+v*l-56,112,112);end=l+46}
    const x=a.x+u*start,y=a.y+v*start,w=end-start;
    c.rect(u?Math.min(x,x+u*w):x-46,v?Math.min(y,y+v*w):y-46,u?w:92,v?w:92);
    for(let k=cellSize;k<=l-cellSize;k+=cellSize)if(k>=start&&k<=end)posts.push({x:a.x+k*u,y:a.y+k*v,u,v})
   }
  }
  c.clip();c.lineCap='butt';c.lineJoin='round';
  function ribbon(w,color,dy=0,dash=[]){
   c.beginPath();
   traceRoad(curve,dy);
   if(branch)traceRoad(routes[1],dy);
   c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=w;c.stroke();c.setLineDash([])
  }
  ribbon(62,'#00172473',3);ribbon(60,frame);ribbon(56,rail);
  ribbon(52,frame);ribbon(48,deck);
  const pitch=masonry||steel?cellSize/2:cellSize/5;
  ribbon(48,'#311f1633',0,[pitch-1,2*pitch+1]);
  ribbon(48,'#fff4d633',0,[3,pitch-3]);
  ribbon(48,'#17182465',0,[1.6,pitch-1.6]);
  if(steel)ribbon(4,'#ffe6a798',0,[17,15]);
  if(masonry)ribbon(1.5,'#41455066');
  for(const {x,y,u,v} of posts)for(const side of [-1,1]){
   const px=x+side*25*v,py=y-side*25*u;
   oval(px+1,py+2,5,5,'#0d1e298c');
   rect(px-5,py-5,10,10,frame);rect(px-3,py-3,6,6,trim);
   rect(px-1,py-1,2,2,deck)
  }
  c.restore()
 }
 return {supports,crossings}
}
// Orhun. A single stream meanders through the open centre of the first bend.
// Keep all decoration independent of the random sequence used by saved build sites.
const streamBanks=[485,480,466,459,475,438,384,369,412,436,408,410,452,508,528,540];
const pilotBanks=[485,480,466,451,474,459,432,421,445,453,418,410,452,508,528,540];
function streamX(y){
 const t=(y+90)/60,i=Math.floor(t),u=t-i;
 const [a,b,d,e]=(orhunPilot()?pilotBanks:streamBanks).slice(i,i+4);
 return (wideField()?210:0)+b+.5*u*((d-a)+u*(2*a-5*b+4*d-e+u*(3*(b-d)+e-a)))
}
function orhunGround(curve,n){
 const rolls=[],width=boardWidth(),cols=Math.ceil(width/94)+1;
 for(let i=0;i<9;i++){
  const row=[];
  for(let j=0;j<=cols;j++)row.push([j*94-70+n(j+24,i)*62,i*100-88+n(i+2,j+14)*62]);
  rolls.push(row)
 }
 rect(0,0,width,600,'#709657');
 for(let y=0;y<8;y++)for(let x=0;x<cols;x++){
  const [a,b]=rolls[y].slice(x,x+2),[d,e]=rolls[y+1].slice(x,x+2);
  poly(n(x,y)>.45?'#d7cb5313':'#15594a14',...a,...b,...d);
  poly(n(x+7,y+21)>.45?'#b5d35515':'#29654715',...b,...d,...e)
 }
 // Low pasture tufts, small flowers and exposed patches of dry grass.
 for(let i=0;i<410*width/960;i++){
  const x=n(i%100,31+Math.floor(i/100))*width,y=n(i%100,51+Math.floor(i/100))*600;
  const w=2+n(i%100,73)*3;
  if(i%7===0){
   oval(x,y,w*4,w*1.7,'#c4c86b28');oval(x+8,y+5,w*2,w,'#c4c86b26')
  }else{
   poly('#345a393f',x-w,y-2,x-1,y,x+1,y-w,x+2,y,x+w,y-2,x+2,y+2,x-2,y+2);
   if(i%6===0){
    oval(x-2,y-1,1.8,1.7,'#efd57eac');oval(x+3,y+2,1.4,1.5,'#fcf1bcad')
   }
  }
 }
 if(wideField()){
  // Short pasture furrows on the east bank, clear of the bridge.
  for(const [x,y,a] of [[964,68,-.18],[1324,290,.22],[836,536,.07],[375,529,-.12],[269,402,.24],[1429,70,-.12]]){
   c.save();c.translate(x,y);c.rotate(a);
   for(let i=0;i<9;i++){
    const d=44+n(i,x)*22;
    line(-d,i*7-28,d,i*7-28,'#d6d06840',4)
   }
   c.restore()
  }
 }
 const stream=[];
 for(let y=-45;y<=646;y+=4)stream.push({x:streamX(y),y});
 c.save();c.lineCap='round';c.lineJoin='round';
 function band(points,width,color,dy=0){
  c.beginPath();traceRoad(points,dy);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 for(const [w,tint,dy] of [[83,'#446d44',0],[77,'#9aa856',0],[70,'#d5b97d',0],[59,'#c3a467',0],[55,'#78c5ad',0],[45,'#4cae9f',0],[33,'#318f90',0],[18,'#267e8a',0]]){
  band(stream,w,tint,dy)
 }
 for(let i=1;i<stream.length-6;i+=3){
  const {x,y}=stream[i],side=i%2?1:-1;
  const dx=side*(2+19*n(i,8));
  const glint=stream.slice(i,i+3+(i%4)).map(p=>({x:p.x+dx,y:p.y}));
  band(glint,1+i%3,'#cefff747');
  if(i%4===1){
   const u=x+side*33*Math.hypot(1,(stream[i+1].x-x)/4);
   oval(u+1,y+2,5,4,'#29534880');oval(u,y,4.5,3.5,'#868a72');oval(u-1,y-1,3,2,'#d2c49d')
  }
 }
 // Grass lip, cut earth and the two soft tracks of the wagon road.
 for(const [w,tint,dy] of [[69,'#1c412c38',3],[65,'#496236',1],[61,'#625034',0],[57,'#b58454',0],[53,'#daa86f',1],[44,'#e4b77c',1],[30,'#edc88f',1],[16,'#dfb47a',1]]){
  band(curve,w,tint,dy)
 }
 const pts=roadMarks(curve);
 for(let i=1;i<pts.length-1;i++){
  const p=pts[i],q=pts[i+1],side=i%2?1:-1;
  c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
  const y=side*(28+n(i,7)*6);
  if(i%3===1){
   oval(0,y+1,3.5,2.6,'#52442fa8');oval(-.5,y-1,3,2,'#c2af89')
  }else if(n(i,9)>.4){
   poly('#5c803c',-5,y,0,y-4*side,4,y,2,y+3*side);
   line(-2,y,1,y-1,'#acc069',1.8)
  }
  const v=side*(9+6*n(i,5));
  line(-3,v,2,v,'#9c60352c',1.5);
  c.restore()
 }
 c.restore()
}
function orhunBridge(){
 c.save();c.translate(streamX(450),450);
 // Abutments are on dry ground. The deck is flush with the road.
 rect(-64,-28,128,70,'#142f3199');
 rect(-63,-34,126,68,'#3e3026');
 for(let i=0;i<12;i++){
  const x=i*10-60;
  rect(x,-30,9.4,60,['#ae7649','#bf8a53','#b5804d'][i%3]);
  rect(x,-28,2,56,'#e6b676');
  rect(x+5,(i%3)*12-21,1,16,'#63463265')
 }
 for(const side of [-1,1]){
  const y=side*32;
  rect(-64,y-5,128,11,'#332c26');rect(-63,y-3,126,6,'#87573a');
  rect(-63,y-3,125,2,'#f1ce92');
  for(const x of [-58,-20,20,58]){
   oval(x+1,y+2,7,7,'#382d26');oval(x,y,6,6,'#d1a26b');
   oval(x,y,3.5,3.5,'#825d41');oval(x-1,y-1,2,2,'#f3c783')
  }
 }
 c.restore()
}
// Overhead, layered sprays. A shared light direction ties the foliage to the vehicles.
function orhunFir(x,y,r,spin,palette=null){
 c.save();c.translate(x,y);c.scale(r/25,r/25);
 oval(5,9,23,21,'#1d342c54');oval(2,4,22,21,'#10272785');
 for(let i=0;i<3;i++){
  const reach=[26,20,12][i],points=[];
  const tones=(palette||[['#24543c','#367348','#153e35'],['#397d4c','#67984c','#255b41'],['#75a04f','#aec759','#477f4c']])[i];
  for(let j=0;j<18;j++){
   const a=spin+i*.4+j*Math.PI/9,radius=reach*(j%2?.61:(.93+.07*Math.sin(j*5+spin)));
   points.push([Math.cos(a)*radius,Math.sin(a)*radius])
  }
  c.translate(-1,-1.4);
  const flat=points.flat();
  poly(tones[2],...flat);c.lineWidth=i===0?2.8:1.6;c.lineJoin='round';c.strokeStyle=i===0?'#18372e':'#15402e';c.stroke();
  for(let j=0;j<18;j+=2){
   const p=points[j],lit=p[0]+p[1]<1;
   poly(tones[lit?1:0],0,0,...points[(j+17)%18],...p);
   poly(tones[lit?0:2],0,0,...p,...points[j+1])
  }
 }
 c.restore()
}
function orhunMarker(x,y){
 if(wideField())return x===330&&y===330||x===1410&&y===390;
 return orhunPilot()?x===270&&y===150||x===870&&y===330:x===210&&y===210||x===810&&y===330
}
function orhunObject(o){
 const {x,y}=o;
 const v=Math.sin(x*.7+y)*.5+.5;
 const nearStream=Math.abs(x-streamX(y))<39;
 if(orhunMarker(x,y)){
  // Twin carved markers beside the approach and the last turn.
  c.save();c.translate(x,y);c.rotate(x<480?-.12:.15);
  oval(4,7,25,20,'#13281f65');
  armorPlate(0,3,46,38,7,'#647369','#a5ab8c');
  armorPlate(0,-2,34,38,6,'#90988c','#d6ceb0');
  armorPlate(0,-6,24,32,5,'#4e5c58','#b3b5a4');
  for(const s of [-1,1]){
   line(0,-6,s*6,-12,'#cdd4b4',2.6);
   line(s*6,-12,s*6,-16,'#cdd4b4',2.6)
  }
  line(0,-6,0,2,'#cdd4b4',2.6);c.restore();return
 }
 const rockSite=wideField()?Math.sin(x*.46+y*.17)>.54:
  (x===150||x===570||x===870)&&y!==330||nearStream||x===330&&y===90||orhunPilot()&&x===210&&y===390;
 if(rockSite){
  const seed=()=>v;
  rock(x-3,y,23,seed,'pine');rock(x+15,y+10,9,seed,'pine');rock(x-10,y+17,6,seed,'pine');return 'rock'
 }
 orhunFir(x,y,23+3*v,v*5);return 'tree'
}
// Talas: paint the ground and the recessed track once. All raised objects use
// separate sprites. Sampling n never advances the saved layout's random stream.
// Spread landmark anchors, never their artwork, across the wider landscape.
function landmarks(rows){
 return wideField()?rows.map(([x,...rest])=>[x*boardWidth()/960,...rest]):rows
}
function talasGround(n){
 const width=boardWidth();
 rect(0,0,width,600,'#c98551');
 // Wind-blown patches over a warmer, darker clay floor.
 for(let j=0;j<7;j++){
  const rim=[];
  for(let x=-20;x<=width+40;x+=17){
   const y=35+96*j+45*Math.sin(x*.008+j*.92)+48*(n(x/180,13+j)-.5);
   rim.push(x,y)
  }
  poly(j%2?'#f6bc7623':'#7d3f3023',...rim,width+40,620,-20,620)
 }
 // Eroded shelves. Extrude the same silhouette on each level so the
 // shaded wall follows the lip rather than looking like a second trail.
 function shelf(points,depth){
  if(wideField()&&points[0][0]>500)points=points.map(([x,y])=>[x+840,y]);
  const edge=points.slice(0,-2),foreground=points.at(-1)[1]>600;
  function top(dx,dy,tint){
   poly(tint,...points.flatMap(([x,y])=>[x+dx,y+dy]))
  }
  top(8,depth+6,'#612e2630');top(5,depth+2,'#753c2b60');
  top(3,depth,'#723d32');
  for(let i=1;i<edge.length;i++){
   const [x,y]=edge[i-1],[a,b]=edge[i];
   const fill=['#985032','#ad603c','#844432','#9e5638'][i%4];
   poly(fill,x,y,a,b,a+3,b+depth-2,x+3,y+depth-2)
  }
  if(foreground){
   top(-2,-2,'#834730');top(0,0,'#e8a25c');top(1,4,'#c57340');
   top(4,9,'#e09754');top(5,12,'#ca7842')
  }else{
   top(0,3,'#cf7440');top(0,0,'#f3b56a');top(-1,-3,'#b96a41');top(-6,-10,'#d1834a')
  }
  for(let i=1;i<edge.length;i+=2){
   const [x,y]=edge[i];
   if(foreground){
    poly('#86432c90',x,y,x+2,y+8,x-3,y+16,x-2,y+6,x-8,y+8);
    continue
   }
   poly('#86432c90',x,y-2,x-7,y-14,x-2,y-9,x-2,y-19,x+2,y-5)
  }
 }
 shelf([[-18,72],[67,84],[85,64],[108,61],[122,38],[174,30],[189,14],[236,8],[254,-16],[256,-60],[-24,-60]],15);
 shelf([[550,-22],[604,18],[664,23],[691,50],[742,47],[759,73],[845,90],[871,73],[917,81],[990,66],[995,-50],[550,-50]],18);
 shelf([[-20,357],[45,371],[57,393],[87,403],[83,451],[115,462],[130,482],[197,493],[211,516],[236,525],[259,573],[310,590],[349,637],[355,688],[-40,688]],13);
 shelf([[728,633],[737,577],[771,568],[791,552],[851,561],[870,526],[919,517],[938,499],[990,504],[996,660],[720,651]],12);
 if(wideField()){
  shelf([[528,-16],[580,27],[664,24],[699,41],[773,25],[812,6],[852,-18],[850,-56],[512,-56]],14);
  shelf([[884,625],[969,572],[1058,569],[1112,535],[1171,550],[1208,532],[1260,570],[1324,625],[1342,660],[870,660]],14)
 }
 // Faint lee-side ripples, hairline cracks, gravel and tufts of dry grass.
 c.save();c.lineCap='round';
 for(let i=0;i<(wideField()?126:68);i++){
  const x=width*n(i,34),y=600*n(i,35);
  c.save();c.translate(x,y);c.rotate(-.21+n(i,36)*.4);
  if(i%4===0){
   poly('#7d3c2a4a',-17,8,-3,-2,-10,-12,-1,-4,9,-11,1,-2,9,1,21,-3,9,3,-2,0);
   poly('#ffd19850',-14,8,-1,0,9,3,6,4,-2,2)
  }else for(let j=0;j<3;j++){
   const w=9+n(i+j,37)*14;
   c.translate(-2,5);
   poly('#9c4d2f33',-w,2,-w*.3,-1,w*.34,-1,w,-4,w*.35,.4,-w*.26,.5);
   poly('#ffda8b54',-w,1,-w*.36,-2,w*.25,-1.5,w,-4,w*.3,-1,-w*.26,-1)
  }
  c.restore()
 }
 for(let i=0;i<(wideField()?470:255);i++){
  const x=n(i%85,55+Math.floor(i/85))*width,y=n(i%85,58+Math.floor(i/85))*600;
  for(let j=0;j<3;j++){
   const a=x+14*n(i,62+j),b=y+10*n(i,67+j),r=.65+1.6*n(i+j,72);
   oval(a+1,b+1,r*1.2,r*.86,'#77372750');oval(a,b,r,r*.68,j===2?'#95533388':'#ffd38b90')
  }
  if(i%8===0){
   oval(x+3,y+2,7,2.6,'#73362054');
   poly('#91502b',x-4,y+2,x-9,y-5,x-3,y-2,x-2,y-10,x+2,y-2,x+6,y-7,x+4,y+2);
   poly('#f2c56c',x-4,y,x-9,y-6,x-2,y-3,x-2,y-11,x+1,y-3,x+6,y-8,x+2,y)
  }
 }
 c.restore()
}
function talasRoad(curve,n){
 c.save();c.lineCap='round';c.lineJoin='round';
 // Cut sandstone, inner shade and two lighter wheel runs.
 for(const [w,tint,dy] of [[74,'#9b502d4c',2],[67,'#efb572',2],[64,'#743d2d',0],[60,'#9d5c36',1],[56,'#bf7d48',2],[53,'#d79a5c',2],[48,'#e5b170',2],[35,'#f3ca89',2],[18,'#e5b06c',2]]){
  c.beginPath();traceRoad(curve,dy);c.lineWidth=w;c.strokeStyle=tint;c.stroke()
 }
 const points=roadMarks(curve);
 for(let i=1;i<points.length-1;i++){
  const p=points[i],q=points[i+1],side=i%2?1:-1;
  c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
  for(const k of [-1,1]){
   const lane=13*k;
   if(n(i,15)>.42){
    line(-1,lane-3,0,lane+3,'#9e582c2b',2);
    line(1,lane-2,2,lane+3,'#fff1b844',1)
   }
   if(n(i,20+k)>.7){
    const y=(25+n(i,24)*5)*k;
    oval(1,y+1,3,2.3,'#773b2c85');oval(0,y,2.8,1.85,'#edb875')
   }
  }
  if(n(i,12)>.52){
   const y=side*(32+4*n(i,13));
   poly('#8f482e',-6,y,-1,y-3,4,y-2,6,y+2,-2,y+4);
   poly('#bf7344',-6,y,-1,y-3,4,y-2,2,y+1,-3,y+2);
   poly('#f2b36e',-6,y,-1,y-3,4,y-2,-1,y-1)
  }
  c.restore()
 }
 c.restore()
}
// A faceted cap and a lower skirt give each boulder its own lit and shaded sides.
function stoneCluster(x,y,r,tones=["#522f28","#683b35","#904f3b","#bd7453","#efad72","#c8845e","#e5a36c","#95573f","#ffca8e"]){
 c.save();c.translate(x,y);
 const seed=x*.063+y*.15;
 function stone(cx,cy,size,spin){
  const base=[],lip=[],cap=[];
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4+spin,d=size*(.9+.12*Math.sin(7.8*i+spin*3));
   const u=Math.cos(a)*d,v=Math.sin(a)*d*.86;
   base.push([cx+u+1,cy+v+3]);lip.push([cx+u*.91,cy+v*.92]);
   cap.push([cx+u*.67-2,cy+v*.66-3])
  }
  poly(tones[0],...base.flat());poly(map===1?'#894636':tones[1],...lip.flat());
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   const light=Math.cos(spin+(i+.5)*Math.PI/4+2.26);
   const tint=light>.6?tones[4]:light>0?tones[3]:light>-.65?tones[2]:tones[1];
   poly(tint,...lip[i],...lip[j],...cap[j],...cap[i])
  }
  poly(tones[5],...cap.flat());
  poly(tones[6],...cap[3],...cap[4],...cap[5],...cap[6],...cap[7],cx,cy-1);
  if(size>12){
   poly(tones[7],cx-10,cy-11,cx-3,cy-7,cx-2,cy-2,cx+6,cy+2,cx-4,cy-1,cx-5,cy-6);
   poly(tones[8],cx-8,cy-12,cx-3,cy-10,cx+4,cy-12,cx-3,cy-8)
  }
 }
 const flip=Math.sin(seed)>0?1:-1;
 oval(5,8,r+6,r*.81,map===1?'#64302565':'#11223555');oval(2,4,r+3,r*.81,map===1?'#55241e60':'#09162666');
 stone(17*flip,-7,9,seed+.3);stone(-3*flip,0,r*1.08,seed);
 stone(11*flip,13,8.5,seed-.7);stone(-15*flip,15,5,seed+.8);
 c.restore()
}
function talasCactus(x,y){
 c.save();c.translate(x,y);
 const spin=Math.cos(x+y*.2)*2.5;
 oval(5,9,22,19,'#61282859');oval(4,5,17,15,'#55211a6b');
 // Lobed barrel cacti. Ribs converge on the crown facing the camera.
 function barrel(dx,dy,size,phase,flower){
  c.save();c.translate(dx,dy);c.scale(size/18,size/18);
  oval(4,6,18,16,'#4f2b2550');oval(1,2,18,17,'#233e32');
  for(let i=0;i<9;i++){
   const a=phase+i*2*Math.PI/9,lit=Math.cos(a+2.3);
   c.save();c.rotate(a);
   const green=lit>.36?'#83ab4e':lit>-.44?'#54904d':'#367557';
   poly('#245b43',-1,0,12,-6,17,-5,19,0,17,5,12,6);
   poly(green,-1,0,12,-5,17,-4,18,0,15,3,10,3);
   poly(lit>0?'#c2cb68':'#7ab355',1,0,11,-3,16,-3,17,0,11,-1);
   poly('#f2daa0',12,-1.6,15,-.1,12,1.5,10,0);
   poly('#ffedb3',17,-1.5,21,0,17,1.4);
   c.restore()
  }
  oval(-1,-1,5,5,'#3e763d');
  if(flower){
   c.translate(-4,-4);oval(1,2,7,6,'#702c20aa');
   for(let i=0;i<5;i++){
    c.rotate(Math.PI*.4);oval(4,0,3.7,2.7,'#c83f37');oval(4,-.7,2.9,1.5,'#ff7953')
   }
   oval(0,0,2.6,2.6,'#ffd766')
  }else oval(-2,-2,3,3,'#c8cf6a');
  c.restore()
 }
 const a=spin+.65;
 barrel(18*Math.cos(a),18*Math.sin(a),9.8,a,false);
 barrel(-16*Math.cos(spin),-16*Math.sin(spin),8,spin,false);
 barrel(-2,-2,17+Math.sin(y),spin,x%120===30||y%180===90);
 c.restore()
}
// Preserve the original obstacle cells, IDs and durability in existing Talas saves.
const talasPlants=new Set(['210,90','870,150','750,210','150,210','390,270','570,330','630,390','210,390','690,450']);
function fieldChest(){
 const [lid,edge,strap,shine]=[
  ['#ae6535','#f0af56','#606364','#b3b8ac'],
  ['#46558a','#899ccd','#ae7636','#ffcf72'],
  ['#81412a','#d58c4c','#34766a','#82c4a5'],
  ['#985736','#d19b67','#607780','#d0ded7']
 ][map-1]||({
  iron:['#a75d35','#eba35e','#495768','#9bbcc7'],
  sand:['#815035','#d8965c','#53646a','#accac9'],
  moss:['#a65d33','#e29b57','#545552','#c2bd96'],
  quartz:['#916148','#dea370','#475066','#b5bad8'],
  basalt:['#9e623b','#eaa265','#474553','#bdb3a2'],
  frost:['#905335','#e69e52','#466274','#c2dce4'],
  slate:['#985736','#d19b67','#607780','#d0ded7']
 })[lateFronts[scenes[map][4]][5]];
 // Walnut lid with a raised bevel, blued-iron bands and a brass clasp.
 poly('#4d281c73',-15,-12,21,-12,28,-5,28,17,22,24,-11,24,-18,18,-18,-7);
 armorPlate(0,1,45,36,5,'#69412c','#98673c');
 armorPlate(-1,-2,43,33,5,lid,edge);
 for(const y of [-7,2]){
  line(-19,y,17,y,'#633820',1.8);line(-19,y+1.6,17,y+1.6,'#d68a42',1.3)
 }
 rect(-6,-13,9,1.4,'#834225');rect(-3,-3,9,1.3,'#da8740');
 for(const x of [-14,12]){
  armorPlate(x,-1,9,36,2,strap,shine);
  for(const y of [-13,10]){
   oval(x,y+1,1.8,1.8,'#2e3535');oval(x-.3,y,1.4,1.4,'#e4c479')
  }
 }
 armorPlate(0,9,16,15,3,'#bf7b26','#ffe394');
 rect(-4,4,8,2,'#f7c05a');oval(0,9,2.4,2.4,'#432a21');rect(-1,9,2,4,'#432a21')
}
// Fronts 3–20 share the board geometry, but have separate ground, route and
// prop passes. The noise sampler is read-only so existing obstacle IDs stay stable.
function fieldBand(points,width,paint,dy=0){
 c.beginPath();traceRoad(points,dy);c.lineWidth=width;c.strokeStyle=paint;c.stroke()
}
function meadow(n,night){
 const width=boardWidth();
 rect(0,0,width,600,night?'#31566b':'#8faa69');
 for(let j=0;j<10;j++){
  const rim=[];
  for(let i=0;i<width/60+4;i++){
   rim.push(i*60-50,j*78-65+90*(n(i/3,j+65)-.5)+30*Math.sin(i*.61+j*.3))
  }
  poly((night?['#47397838','#317b752e']:['#396b5821','#bcd66429'])[j%2],...rim,width+100,720,-80,720)
 }
 for(let i=0;i<width/2;i++){
  const x=n(i%128,33+(i>>7))*width,y=n(i%128,43+(i>>7))*600,r=2+4*n(i,11);
  if(i%8===0){
   oval(x,y,r*4,r*1.8,night?'#1c3a5738':'#526e442f');
   oval(x+10,y-6,r*3,r,night?'#519e9230':'#dfdb743f')
  }else{
   poly(night?'#1029386b':'#3d624553',x-r,y-1,x-1,y,x-1,y-r,x+2,y-1,x+r,y-3,x+2,y+2,x-3,y+2);
   if(i%7===1){
    oval(x-3,y,1.9,1.9,night?'#9ccdec':'#fff1be');
    oval(x+2,y-1,1.7,1.7,night?'#78e7e5':'#f1b249')
   }
  }
 }
}
function dandanakan(n){
 meadow(n,true);
 // Drifts of blue wildflowers and broken, silver-lit slate ledges.
 for(const [x,y,spin] of landmarks([[832,80,.17],[22,389,1.36],[399,565,-.14],[770,577,.23],[16,179,-1.3]])){
  c.save();c.translate(x,y);c.rotate(spin);
  for(let i=-3;i<=3;i++){
   const dx=i*28,dy=10*Math.sin(i*1.31+x);
   poly('#18273e99',dx-17,dy+7,dx-20,dy-10,dx+6,dy-18,dx+22,dy,dx+20,dy+17,dx-4,dy+20);
   poly('#475478',dx-18,dy-10,dx+6,dy-18,dx+18,dy,dx+9,dy+6,dx-14,dy+8);
   poly('#7588a6',dx-18,dy-10,dx+6,dy-18,dx+13,dy-9,dx+3,dy-12,dx-11,dy-5)
  }
  c.restore()
 }
}
function aniGround(n){
 const width=boardWidth();
 rect(0,0,width,600,'#a05b42');
 // Exposed courses of red tuff and worn paving in the citadel.
 for(let j=0;j<29;j++)for(let i=0;i<Math.ceil(width/44)+2;i++){
  const x=i*44-(j%2)*22,y=j*22;
  if(n(i*.32,j*.29)<.54)continue;
  const tint=n(i,j+8);
  rect(x,y,43,21,tint<.4?'#c9885c61':'#713d3540');
  rect(x+1,y+1,40,2,'#e6b57a38');rect(x+2,y+19,40,1,'#55302452')
 }
 for(let i=0;i<width/4;i++){
  const x=n(i,19+(i>>7))*width,y=n(i,29+(i>>7))*600;
  oval(x,y,7,3,'#602b2542');
  poly('#ce8c61',x-5,y,x-3,y-3,x+3,y-3,x+5,y,x,y+1);
  if(i%5===0)poly('#65403291',x-7,y-13,x-4,y-5,x-10,y,x-7,y+9,x-7,y+1,x,y-3,x+10,y+3,x-2,y-6)
 }
 // Partly buried walls, with offsets at the corners to show thickness.
 for(const [x,y,turn,count] of landmarks([[-5,114,0,5],[34,240,1,3],[325,156,0,3],[660,21,0,6],[892,36,1,5],[38,536,0,7],[630,431,0,3],[766,275,0,4]])){
  c.save();c.translate(x,y);c.rotate(turn*Math.PI/2);
  for(let i=0;i<count;i++){
   const v=i*28,w=i===count-1?17:27;
   const h=i===1?12:19;
   rect(v+3,6,w+3,h+3,'#50252c77');rect(v,0,w,h+4,'#643333');
   rect(v,-2,w,h,'#ca7952');rect(v+1,-2,w-2,3,'#edac73');
   rect(v+2,1,2,h-3,'#e79864');rect(v+3,h-4,w-4,2,'#95432f')
  }
  c.restore()
 }
}
function mountainWater(y){
 return (wideField()?882:462)+23*Math.sin((y-47)/39)-45*Math.exp(-((y-35)**2)/5000)+16*Math.cos(y/61)
}
function malazgirt(n){
 meadow(n,false);
 // Snow shelves along the high ground to the north.
 for(const [x,y,w] of landmarks([[12,23,96],[112,12,84],[253,-9,125],[356,14,104],[546,6,114],[669,-18,96],[871,5,163]])){
  c.save();c.translate(x,y);c.scale(w/100,w/100);
  poly('#39545570',-100,-31,102,-22,81,34,26,46,-3,39,-47,52,-79,28);
  poly('#485e65',-100,-30,100,-30,75,26,25,39,-6,31,-50,46,-84,23);
  poly('#7e9291',-100,-30,94,-30,66,13,22,27,-6,19,-47,35,-85,10);
  poly('#bccdc5',-100,-30,92,-30,50,8,36,4,-5,18,-47,25,-72,4);
  poly('#edf1dd',-100,-30,80,-30,38,4,15,-6,-2,7,-25,1,-53,17,-80,-1);
  poly('#536f74',-45,36,-20,7,-24,23,-11,17,-7,24);
  c.restore()
 }
 const river=[];
 for(let y=-40;y<650;y+=4)river.push({x:mountainWater(y),y});
 c.save();c.lineCap='round';c.lineJoin='round';
 for(const [w,tint] of [[55,'#577854'],[50,'#b6b889'],[44,'#ced4b0'],[41,'#73ccbd'],[33,'#42a8ac'],[20,'#3385a1']])fieldBand(river,w,tint);
 for(let i=2;i<river.length-7;i+=3){
  const dx=(i%2?1:-1)*(3+12*n(i,13));
  fieldBand(river.slice(i,i+3+i%4).map(p=>({x:p.x+dx,y:p.y})),1.6,'#b0fff594');
  const p=river[i],a=Math.atan2(river[i+1].x-p.x,4),side=i%2?1:-1;
  const x=p.x+side*23*Math.cos(a),y=p.y-side*23*Math.sin(a);
  oval(x+1,y+2,5,4,'#365b56');oval(x,y,4.5,3.8,'#8b9b89');oval(x-1,y-1,3,2,'#d9e0c6')
 }
 c.restore()
}
function mountainBridge(){
 c.save();c.translate(wideField()?867:447,210);
 rect(-72,-28,150,73,'#192e38a3');rect(-72,-34,144,68,'#394748');
 for(let i=0;i<6;i++){
  const x=-71+i*24;
  rect(x,-30,23,60,i%2?'#baa88c':'#cdb994');rect(x,-30,2,60,'#e8d5ac');
  rect(x+2,0,21,1.5,'#786d5a')
 }
 for(const side of [-1,1]){
  const y=side*32;
  for(let j=0;j<8;j++){
   const x=j*18-72;
   rect(x,y-4,18,11,'#324242');rect(x+1,y-5,16.5,8,'#9daba3');rect(x+1,y-5,16.5,2,'#e3e7d4')
  }
  for(const x of [-68,0,68])armorPlate(x,y,15,15,3,'#687875','#e3e5cd')
 }
 c.restore()
}
const guideLights=[[298,60],[530,120],[660,206],[343,301],[118,383],[298,479],[620,420],[899,518]];
function pathLights(){
 if(!wideField())return guideLights;
 const lamps=[];
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i],d=dist(p,q);
  const count=Math.floor(d/165);
  for(let j=0;j<count;j++){
   const f=(j+.5)/count,side=lamps.length%2?30:-30;
   const x=p.x+(q.x-p.x)*f+Math.sign(q.y-p.y)*side;
   const y=p.y+(q.y-p.y)*f-Math.sign(q.x-p.x)*side;
   if(x>0&&x<boardWidth()&&y>0&&y<600)lamps.push([x,y])
  }
 }
 return lamps
}
function frontRoad(curve,n){
 const night=map===2,ani=map===3,branch=currentFork()?.line?.map(([x,y])=>({x,y}));
 const bands=night?
  [[69,'#091c365c',4],[64,'#15253a',0],[60,'#6ba0ac',0],[56,'#384f71',0],[51,'#8298af',1],[43,'#99b5c5',1],[18,'#839eb3',1]]:
  ani?[[69,'#491e2070',4],[64,'#4c2928',0],[61,'#e5ad75',0],[53,'#704332',0],[50,'#c69062',0],[45,'#ddb17a',0]]:
  [[69,'#33523966',3],[64,'#52693a',0],[60,'#82633d',0],[56,'#b69058',0],[51,'#e1bd80',1],[40,'#ebd298',1],[20,'#dfbb81',1]];
 c.save();c.lineCap='round';c.lineJoin='round';
 for(const [width,color,dy] of bands){
  c.beginPath();traceRoad(curve,dy);if(branch)traceRoad(branch,dy);
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function details(points,spur){
  for(let i=1;i<points.length-1;i++){
   const p=points[i],q=points[i+1],side=i%2?-1:1;
   if(branch&&(spur?p.x<branch[1].x+36:Math.abs(p.y-branch[1].y)<37&&Math.abs(p.x-branch[1].x)<35))continue;
   c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
   if(ani){
    // Offset the joints on alternate sides, following the local normal at turns.
    if(i%2===0){
     const k=i%4?1:-1;
     line(0,0,0,23*k,'#976549',1.5);line(1.6,1*k,1.6,22*k,'#f5d498',1.2);
     for(const edge of [-28,28])line(0,edge-2,0,edge+2,'#734331',1.7)
    }
    if(i%11===1)poly('#bb8054',-2,-18,2,-9,1,-16,8,-15,1,-19)
   }else{
    const y=side*(28+n(i,14)*5);
    if(i%3===0){
     oval(1,y+2,4.6,2.9,night?'#132239':'#555843');
     oval(0,y,4,2.7,night?'#7e929f':'#afaa85');
     oval(-1,y-1,2.6,1,night?'#bbc9df':'#dfd9aa')
    }else if(n(i,70)>.42){
     poly(night?'#254758':'#5f843e',-4,y,1,y-5,2,y,6,y-2,3,y+3,-2,y+3)
    }
    if(n(i,6)>.4)line(-2,13*side,4,14*side,night?'#d3efff5c':'#b18e567d',1.7)
   }
   c.restore()
  }
 }
 const pts=roadMarks(curve);
 details(pts,false);
 if(branch)details(roadMarks(branch),true);
 if(ani)fieldBand(curve,1.4,'#996446');
 if(night){
  // Guide lights mark straight stretches without sitting on tower cells.
  for(const [x,y] of pathLights()){
   const glow=c.createRadialGradient(x,y,1,x,y,40);
   glow.addColorStop(0,'#ffce6fa8');glow.addColorStop(1,'#ffc25800');
   oval(x,y,40,40,glow);
   oval(x+2,y+3,8,8,'#102038ab');oval(x,y,7,7,'#212836');
   oval(x,y,5,5,'#d68c38');oval(x-1,y-1,3.4,3.4,'#fff3aa')
  }
 }
 c.restore()
}
// Moonlit canopies and snow-covered pines use the same top-left key light.
function moonCanopy(x,y,r){
 c.save();c.translate(x,y);c.scale(r/19,r/19);
 oval(4,7,24,21,'#10223ab0');oval(1,2,22,21,'#102734');
 for(let i=0;i<9;i++){
  const a=i*2.4+x*.06,d=i<6?14:6,dx=Math.cos(a)*d,dy=Math.sin(a)*d-2;
  const lit=dx+dy<0;
  oval(dx,dy,11,10,'#102f40');
  oval(dx-1,dy-2,10,8.5,lit?'#248380':'#1c5c66');
  oval(dx-3,dy-5,6,4,lit?'#58b998':'#2f837a');
  poly('#97d4a0a6',dx-8,dy-5,dx-3,dy-9,dx+1,dy-8,dx-4,dy-6)
 }
 oval(-5,0,2,2,'#b3facb');oval(10,-9,1.5,1.5,'#9ee2cd');c.restore()
}
function frostedPine(x,y,r){
 const snow=[['#325454','#567b6d','#203f47'],['#4e8175','#93b5a5','#335e5a'],['#bacfbf','#eff3dd','#658e82']];
 orhunFir(x,y,r+4,Math.sin(x+y)*3,snow)
}
function mineralCluster(x,y,r){
 const metal=map===2?['#283451','#35466b','#556989','#7d90af','#9fb2d2','#607792','#96b1cf','#36466d','#cdeeff']:
  map===3?['#482d31','#5a3738','#72463e','#a4634d','#e19b66','#986350','#c18a5f','#654039','#f2bb84']:
  ['#293f4a','#455967','#657980','#98a6a5','#c8d3ca','#96aaa7','#d8e1d8','#6a807f','#eff5e2'];
 stoneCluster(x,y,r,metal);
 if(map===3){
  c.save();c.translate(x-3,y-3);c.rotate(Math.sin(y*.5+x)*.7);
  poly('#294845',-12,3,-3,-6,5,-5,11,-11,8,-2,1,0,-5,6);
  poly('#4fa995',-10,2,-3,-5,6,-4,-2,1,-5,4);
  poly('#9bd3ad',-8,1,-3,-5,5,-4,-2,-3);
  poly('#367a70',6,6,9,1,13,1,9,7);
  c.restore()
 }
}
// Material swatches for the later fronts. The view, the briefing and the battle
// all use this same layered terrain. Art only samples n, never the placement RNG.
const lateFronts={
 //            ground    road rim   shoulder    surface   tracks     masonry   terrain
 harbor:  ['#84937b','#423329','#946341','#d69556','#e7b16e','slate','wharf'],
 dunes:   ['#dcaa65','#82502d','#b97442','#efc888','#ffe1a6','sand','sand'],
 marsh:   ['#60805b','#383f2d','#785835','#bda377','#d0bc8b','moss','reed'],
 ruins:   ['#7d9b67','#484938','#90907b','#c1b697','#dbceae','slate','wall'],
 sky:     ['#638783','#344943','#826b52','#b99f76','#dec496','slate','moor'],
 canyon:  ['#af6849','#613933','#995937','#db9f68','#ffd193','sand','shelf'],
 lake:    ['#779b54','#504331','#96713e','#d8b880','#efd79e','moss','grove'],
 factory: ['#52636b','#23333c','#798886','#9b9f91','#cac6a1','iron','works'],
 crystal: ['#6c587b','#3a2d50','#765486','#b196ad','#dac6d2','quartz','geode'],
 meadow:  ['#ac9b4d','#66502e','#a07440','#ddae70','#f2d594','sand','wheat'],
 storm:   ['#556772','#243541','#627e84','#8da7ae','#bccaca','iron','pier'],
 lava:    ['#51403d','#2e222a','#9a5131','#a47458','#ce9972','basalt','rift'],
 ice:     ['#a4c6d0','#456778','#719fae','#d1e6e4','#f3f7ee','frost','snow'],
 trench:  ['#7c794a','#3d3726','#755737','#ad8d56','#d1b176','moss','redoubt'],
 core:    ['#384d5a','#182b35','#547484','#859da6','#adc4c3','iron','citadel']
};
const rockPaint={
 slate:['#233440','#394954','#556570','#8998a0','#b8c3bc','#7b8889','#a4b1ae','#536972','#d6dace'],
 sand:['#68362e','#854531','#a85f3c','#c47b45','#f8bc6e','#d38a51','#e9a75f','#a05b37','#ffda85'],
 moss:['#27372b','#455240','#636d58','#8c9971','#bbbe8e','#899671','#a5b081','#526448','#d4d89c'],
 iron:['#1d2b35','#2f4151','#526274','#7a8e96','#b8cbd0','#758994','#9eafb4','#445368','#cbdce3'],
 quartz:['#372d48','#4a355f','#614777','#906399','#d299c5','#93679a','#b58cb4','#6d4e81','#efb9de'],
 basalt:['#25181e','#352430','#553a3c','#75524b','#c67849','#79524a','#a86d51','#49363c','#ffa85b'],
 frost:['#354d6a','#53788e','#7098aa','#c2dadc','#edf8fd','#c0dadf','#e2edf0','#84aab6','#f5ffff']
};
// Stone courses, embankments and fracture lines are positioned in the open
// spaces of each route. Roads and the removable objects sit above these.
function frontRelief(n,style){
 const runs={
  wharf:[[1,18,0,6],[438,24,0,7],[770,60,1,4]],
  wall:[[8,38,0,5],[266,162,0,4],[838,12,1,5],[920,412,2,6]],
  moor:[[16,66,0,7],[527,285,1,5],[942,477,2,6]],
  shelf:[[10,394,0,9],[292,257,1,4],[593,17,0,6],[920,455,1,5],[378,590,2,6]],
  geode:[[28,203,0,4],[593,28,1,5],[831,417,0,5]],
  redoubt:[[10,58,0,6],[232,203,1,6],[384,380,0,5],[678,33,1,5],[634,584,0,8]],
  citadel:[[40,8,1,5],[221,258,0,5],[656,195,0,7],[869,233,1,6],[60,576,0,6]]
 }[style]||[];
 const colors={
  wharf:['#514733','#af9671','#d3be89'],wall:['#504936','#ae9866','#decb97'],
  moor:['#354951','#60737a','#899b99'],shelf:['#68332b','#bd6644','#ef975c'],
  geode:['#372747','#735581','#ad84b8'],redoubt:['#483721','#886539','#c29b5e'],
  citadel:['#1b2d3c','#496573','#8597a0']
 }[style];
 for(const [x,y,dir,count] of landmarks(runs)){
  c.save();c.translate(x,y);c.rotate(dir*Math.PI/2);
  const ridge=['moor','shelf','geode'].includes(style);
  if(style==='redoubt'){
   rect(-5,-7,28*count+8,34,'#a48a51');
   rect(-3,-3,28*count+4,27,'#44351ebd');rect(0,0,28*count,20,'#3d3021');
   for(let j=0;j<count*3;j++)rect(j*9.3,2,7.5,16,'#9067388c')
  }
  for(let i=0;i<count;i++){
   const dx=i*28,dy=ridge?Math.sin(i*1.3+x)*9:0;
   const [edge,face,lit]=colors;
   if(ridge){
    const h=16+n(x,i)*11;
    poly('#16132655',dx-9,dy-3,dx+23,dy-12,dx+28,dy+16,dx+14,dy+h+9,dx-13,dy+h);
    poly(edge,dx-12,dy-6,dx+13,dy-17,dx+22,dy+4,dx+16,dy+h,dx-7,dy+h-4);
    poly(face,dx-12,dy-6,dx+13,dy-17,dx+22,dy+4,dx+12,dy+11,dx-7,dy+7);
    poly(lit,dx-12,dy-6,dx+13,dy-17,dx+16,dy-11,dx-2,dy-4,dx-7,dy+7)
   }else{
    const trench=style==='redoubt',h=trench?9:18;
    for(const v of trench?[-7,20]:[0]){
     rect(dx+2,v+4,28,h+4,'#0f141751');rect(dx,v,28,h+4,edge);
     rect(dx+1,v,26,h,face);rect(dx+1,v,26,3,lit);
     rect(dx+1,v+3,2,h-3,lit);rect(dx+5,v+h-3,21,2,'#201c1845')
    }
   }
  }
  c.restore()
 }
 if(style==='rift'||style==='snow'||style==='geode'){
  const lava=style==='rift',ice=style==='snow';
  const splits=lava?[[0,201,12],[285,0,110],[792,600,200],[950,307,162],[472,582,218]]:
   ice?[[550,0,40],[0,304,6],[306,600,-38],[928,100,156]]:[[920,80,157],[325,600,-66],[44,204,36]];
  for(const [x,y,a] of landmarks(splits)){
   c.save();c.translate(x,y);c.rotate(a*Math.PI/180);
   const seam=Array.from({length:10},(_,j)=>({x:j*27,y:(n(j,x+y)-.5)*63}));
   c.lineJoin='bevel';
   for(const [w,ink] of lava?[[24,'#ee5a2029'],[13,'#281d28'],[7,'#d4512b'],[2.5,'#ffac48']]:
    ice?[[11,'#aed9e2'],[5,'#6493a8'],[2,'#d7f5f6']]:[[13,'#412e55'],[5,'#a463aa'],[2,'#e3a3d8']])fieldBand(seam,w,ink);
   for(const p of seam.slice(2,9,2)){
    const d=p.y>0?1:-1;
    poly(lava?'#ab432e':ice?'#60889f':'#473652',p.x-6,p.y,p.x-3,p.y+19*d,p.x+25,p.y+45*d,p.x+3,p.y+17*d,p.x+6,p.y)
   }
   c.restore()
  }
 }
}
function lateGround(n,kind,shore){
 const width=boardWidth();
 const [ground,,,,,,style]=lateFronts[kind];
 const sea={
  harbor:['#e5c38c','#5ebcac','#349c9c','#237b89','#165d77'],
  lake:['#d7c584','#81cab6','#48afb1','#2c8e9b','#1d697e'],
  ruins:['#d7bd83','#67bbb1','#439e9c','#34808c','#275f71'],
  marsh:['#73844c','#668863','#487765','#31655e','#285155'],
  storm:['#929c8d','#75a9b0','#508ca0','#326a85','#244b66']
 }[kind];
 rect(0,0,width,600,ground);
 const metal=style==='works'||style==='citadel',dry=style==='sand'||style==='shelf';
 if(metal||style==='wall'){
  const w=metal?96:48,h=metal?72:24;
  for(let y=0;y<600;y+=h)for(let x=-w/2*((y/h)%2);x<width;x+=w){
   const t=n(x/w+24,y/h);
   if(!metal&&n(x/104,y/124)>.55)continue;
   rect(x,y,w,h,metal?'#08151d53':'#53433230');
   rect(x+1,y+1,w-2,h-2,metal?(t>.46?'#b4c9c327':'#8da6ab30'):'#e8ce9c44');
   rect(x+1,y+1,w-2,2,'#e8faff35');rect(x+1,y+1,1,h-2,'#efffff26');
   if(metal)for(const u of [6,w-6])for(const v of [6,h-6]){
    oval(x+u,y+v+1,2.6,2.6,'#101b2790');oval(x+u-1,y+v-1,1.6,1.6,'#9db1af81')
   }
  }
  if(style==='works')for(const [x,y,vertical] of landmarks([[65,143,0],[245,360,1],[434,64,0],[760,38,1],[736,572,0]])){
   c.save();c.translate(x,y);c.rotate(vertical*Math.PI/2);
   for(const dy of [-7,7]){
    rect(0,dy-6,192,14,'#233340');rect(0,dy-4,192,9,'#758484');rect(0,dy-3,192,2,'#b0bab2')
   }
   for(let j=0;j<4;j++){rect(j*60,-15,8,30,'#303e43');rect(j*60+2,-15,4,30,'#a48655')}
   c.restore()
  }
 }else{
  let previous;
  for(let j=0;j<11;j++){
   const edge=[];
   for(let i=-1;i<width/60+3;i++)edge.push(i*60,j*68-52+(n(i/3,j)-.5)*90+Math.sin(i*.6+j*.42)*42);
   if(previous){
    const back=[];
    for(let k=edge.length-2;k>=0;k-=2)back.push(edge[k],edge[k+1]);
    poly(j%2?'#191d3315':'#ffefad12',...previous,...back)
   }
   previous=edge
  }
  if(dry||style==='wheat'||style==='snow'){
   for(let j=0;j<(wideField()?65:36);j++){
    const x=n(j,10)*(width+120)-80,y=n(j,40)*660-30,d=55+100*n(j,22);
    if(style==='wheat'){
     c.save();c.translate(x,y);c.rotate(-.23);
     for(let k=0;k<9;k++)rect(0,k*8,d-5*(k%3),5,'#edcf6f49');
     c.restore()
    }else{
     c.save();c.translate(x,y);c.rotate(.45*(n(j,16)-.5));c.scale(d/100,.48+n(j,13)*.55);
     c.beginPath();c.moveTo(-100,22);c.quadraticCurveTo(-12,-34,100,2);
     c.quadraticCurveTo(0,-14,-100,22);c.fillStyle=dry?'#91462723':'#638eb62d';c.fill();
     c.beginPath();c.moveTo(-100,22);c.quadraticCurveTo(-12,-34,100,2);
     c.quadraticCurveTo(-18,-46,-100,22);c.fillStyle=dry?'#ffe59963':'#e1f4f584';c.fill();
     c.restore()
    }
   }
  }
 }
 // Coast contours use the very same function as build sites and rafts.
 if(sea&&atlas){
  const t=document.createElement('canvas');t.width=width;t.height=600;
  const g=t.getContext('2d'),im=g.createImageData(width,600);
  const rgb=sea.map(color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)));
  for(let y=0;y<600;y++)for(let x=0;x<width;x++){
   const d=shore(x,y);
   if(d<-.023)continue;
   const tone=rgb[d<0?0:d<.016?1:d<.047?2:d<.106?3:4];
   const light=4*Math.sin(.055*y+.015*x)+3*Math.sin(.097*y-.023*x);
   const i=(y*width+x)*4;
   for(let k=0;k<3;k++)im.data[i+k]=tone[k]+light;
   im.data[i+3]=255
  }
  g.putImageData(im,0,0);c.drawImage(t,0,0)
 }
 for(let i=0;i<(wideField()?790:430);i++){
  const x=n(i,21+(i>>7))*width,y=n(i,33+(i>>7))*600,s=2+n(i,47)*4;
  const bank=sea?shore(x,y):-1;
  if(bank>0){
   if(style==='reed'&&bank<.07&&i%5===0){
    oval(x,y+2,9,6,'#193f458f');oval(x,y,8,5,'#84a859');oval(x+7,y+4,4,3,'#99b06a')
   }else if(i%4){
    line(x-s*1.5,y,x+s,y-1,'#b7faff55',1.6);
    if(i%3===0)line(x+2,y+4,x+s*2,y+4,'#d2f1ef4d',1.4)
   }
  }else if(metal||dry||style==='rift'||style==='geode'||style==='snow'){
   oval(x,y,s,2,'#1c1d2d30');oval(x-1,y-1,s*.65,1.4,'#fff5c742');
   if(!metal&&i%5===0)oval(x+6,y-4,1.8,1.3,style==='rift'?'#eb7c40':'#fff8cf88')
  }else{
   if(i%7===0)oval(x,y,s*3,s*1.4,'#233e3120');
   poly('#293e3366',x-s,y-3,x-1,y,x-2,y-s,x+2,y-1,x+s,y-4,x+3,y+2,x-2,y+2);
   if(i%6===0){oval(x+2,y-3,2,2,style==='wheat'?'#cd572f':'#efdf88');oval(x-3,y-1,1.7,1.7,'#eee0b8')}
  }
 }
 frontRelief(n,style)
}
function lateRoad(curve,n,kind){
 const [,rim,shoulder,surface,tracks,,style]=lateFronts[kind];
 const panels=['wall','works','wharf','citadel','pier'].includes(style);
 const fork=currentFork(),spur=fork&&[{x:fork.u,y:fork.v},fork];
 const routes=[curve];
 if(fork){
  if(style==='wall'){
   for(const end of [path[1],path[2]])routes.push(roadCurve([spur[0],fork,end]).slice(0,-1))
  }else routes.push(spur)
 }
 c.save();c.lineCap='round';c.lineJoin='round';
 function band(width,ink,dy=0){
  c.beginPath();for(const points of routes)traceRoad(points,dy);
  c.lineWidth=width;c.strokeStyle=ink;c.stroke()
 }
 band(69,'#121b285c',4);band(64,rim);band(60,shoulder);
 if(panels){
  band(57,tracks);band(52,rim);band(49,surface)
 }else{
  band(55,surface);band(42,tracks);band(25,surface);
  band(22,tracks+'55')
 }
 for(const points of spur?[curve,spur]:[curve]){
  const marks=roadMarks(points);
  for(let i=1;i<marks.length-1;i++){
   const p=marks[i],q=marks[i+1];
   if(fork&&dist(fork,p)<36)continue;
   c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
   const side=i%2?1:-1;
   if(panels){
    if(i%(style==='wharf'?2:4)===0){
     line(0,-24,0,24,rim+'99',1.55);line(1.7,-23,1.7,23,tracks,1.35);
     for(const y of [-19,19])oval(5,y,1.55,1.55,rim+'bd')
    }
    if(style==='citadel'||style==='works'){
     if(i%4===1)rect(-6,-1.5,13,3,style==='citadel'?'#c0eeee':'#f2cd78');
     if(i%5===0)for(const y of [-27,27])rect(-4,y-2,9,4,rim)
    }else if(style==='wall')line(-5,0,5,0,'#826e5c88',1.2)
   }else{
    if(i%3===0){
     const y=side*(28+n(i,23)*4);
     oval(0,y+1.6,4.2,2.8,rim);oval(-.5,y,3.9,2.4,shoulder);oval(-1.5,y-1,2,1,tracks)
    }
    if(n(i,5)>.37)line(-4,side*14,5,side*13,rim+'52',1.2);
    if(style==='snow'&&i%3===1)poly('#ffffffaa',-8,16,1,13,8,19,2,17,3,24,0,16);
    if(style==='redoubt'&&i%2===0)for(const y of [-22,22])rect(0,y-2,4,4,'#67432c88');
    if((style==='rift'||style==='geode')&&i%4===2)for(const y of [-27,27]){
     oval(0,y,4,3,rim);oval(-.5,y-.5,2.7,1.9,style==='rift'?'#ffac55':'#f3caee')
    }
   }
   c.restore()
  }
 }
 c.restore()
}
function landscape(rand,curve=roadCurve(path)){
 const kind=scenes[map][4];
 const industrial=['factory','core','harbor','trench'].includes(kind);
 const n=groundNoise(rand);
 if(map===0){orhunGround(curve,n);return ()=>-1}
 if(map===1){talasGround(n);talasRoad(curve,n);return ()=>-1}
 if(map>=2&&map<=4){
  [dandanakan,aniGround,malazgirt][map-2](n);frontRoad(curve,n);return ()=>-1
 }
 const water=['harbor','storm','lake','marsh','ruins'].includes(kind);

 const ocean=kind==='storm'||kind==='harbor';
 function relief(x,y){
  const a=n(x/170,y/148),b=n(x/65+12,y/66+9),v=n(x/24+18,y/23);
  return .55*a+.3*b+.15*v
 }
 function bank(x,y,h){
  if(kind==='lake')return y/600+.12*Math.sin(x/140)+.48*(h-.5)-.67;
  if(kind==='ruins')return .099-Math.abs(x/boardWidth()-.48-.14*Math.sin(y/112)+.15*(h-.5));
  if(kind==='marsh')return .46-h;
  if(ocean)return y/600+.13*Math.sin(x/172)+.53*(h-.5)-(kind==='storm'?.24:.35);
  return -1
 }
 const shore=(x,y)=>bank(x,y,relief(x,y));
 const docks=water?waterfront(kind,shore,curve):null;
 lateGround(n,kind,shore);
 // Preserve the placement sequence for previously saved obstacles and chests.
 if(industrial)for(const {x,y} of fieldCells())if(shore(x,y)<=0)rand();
 docks?.supports();
 lateRoad(curve,n,kind);
 docks?.crossings();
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
function lateTree(x,y,r,kind){
 if(kind==='sky'||kind==='trench'){
  const tones=kind==='sky'?[['#244453','#365f66','#153641'],['#3d756b','#669482','#1f5051'],['#83a996','#b5caa6','#487e69']]:null;
  orhunFir(x,y,r+4,Math.sin(x+y)*3,tones);return
 }
 const leaves={
  meadow:['#493921','#88502a','#c17832','#ebaa45','#ffcc61'],
  marsh:['#173936','#2d5140','#457851','#75a455','#a8bc6d'],
  ruins:['#23382a','#385b33','#5a813a','#8fa449','#bcca6a'],
  lake:['#1d3f31','#29563a','#488048','#79a84d','#afc86b']
 }[kind];
 c.save();c.translate(x,y);c.scale(r/21,r/21);
 oval(5,7,24,22,'#12232d6b');oval(1,2,21,21,leaves[0]);
 for(let j=0;j<9;j++){
  const a=j*2.4+y*.02,d=j<6?13:5,u=Math.cos(a)*d,v=Math.sin(a)*d-2;
  const bright=u+v<1;
  oval(u,v+1,11,10,leaves[0]);oval(u,v,10,9,leaves[1]);
  oval(u-1,v-2,9,8,leaves[bright?3:2]);oval(u-3,v-5,5,3.7,leaves[bright?4:3])
 }
 if(kind==='marsh')for(let i=0;i<3;i++)line(11+i*4,15,10+i*3,3-i*2,'#9eb969',2.6);
 c.restore()
}
function lateRock(x,y,r,kind){
 const palette=lateFronts[kind][5],spin=Math.sin(x*.12+y*.07);
 c.save();c.translate(x,y);c.rotate(.58*spin);c.scale(.94+spin*.08,.94-spin*.1);
 c.translate(-x,-y);stoneCluster(x,y,r,rockPaint[palette]);c.translate(x,y);
 if(kind==='lava'||kind==='crystal'){
  poly(kind==='lava'?'#f68942':'#c591dc',-15,4,-6,-5,-3,-3,8,-13,0,-2,4,6,-3,1,-6,-2);
  if(kind==='crystal'){
   poly('#5f477d',4,10,6,-4,10,-9,16,-3,13,9);
   poly('#c7a4db',4,8,6,-4,10,-9,9,1)
  }
 }else if(kind==='ice'){
  poly('#ecf5ec',-16,-4,-11,-14,-1,-18,12,-14,13,-8,6,-6,1,-2,-8,-4);
  poly('#c8e0e5',-16,-4,-8,-4,1,-2,-6,0,-15,-1)
 }else if(kind==='dunes'&&(x+y)%180===0){
  for(const [dx,dy] of [[-11,12],[11,6]]){
   for(let i=-1;i<=1;i++)poly(i===1?'#45694b':'#6e9252',dx-2,dy,dx+6*i,dy-9,dx+2,dy+2)
  }
 }
 c.restore()
}
function habitats(rand,bank){
 const kind=scenes[map][4];
 const woods=['pine','moon','peaks','marsh','meadow','lake','ruins','trench','sky'].includes(kind);
 const objects=[];
 const free=fieldCells().filter(({x,y})=>roadDistance(x,y,activeRoad)>=60&&
  (!currentFork()||roadDistance(x,y,currentFork().line)>=60)&&dist({x,y},path.at(-1))>=81&&!pads.some(q=>q.x===x&&q.y===y));
 const slots=free.filter(q=>(map!==4||!wideField()||Math.abs(q.x-mountainWater(q.y))>=50)&&(!orhunPilot()||Math.abs(q.x-streamX(q.y))>=57)&&bank(q.x,q.y)<=0&&!resources.some(r=>dist(r,q)<55));
 for(let i=slots.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]
 }
 if(map===0&&wideField()){
  for(const q of slots)if(orhunMarker(q.x,q.y))objects.push({...q,r:20,tree:false})
 }
 // Leave a neighbouring firing position even for short-range towers.
 const open=wideField()&&map!==0?new Set([...pads,...free.filter(vacantCell)].map(p=>p.x+p.y*1800)):null;
 function vacantCell(p){return !resources.some(r=>dist(r,p)<55)}
 const accessible=p=>[-60,0,60].some(dx=>p.x+dx>=0&&p.x+dx<1800&&
  [-60,0,60].some(dy=>open.has(p.x+dx+(p.y+dy)*1800)));
 for(const {x,y} of slots){
  if(objects.length>=Math.min(wideField()?40:20,Math.ceil(free.length*.34)))break;
  const edge=x===30||y===30||x===boardWidth()-30||y===570;
  if(edge&&rand()<.62)continue;
  const r=edge?14:17+rand()*4;
  if(objects.some(o=>dist(o,{x,y})<r+o.r+1))continue;
  if(open){
   const key=x+y*1800;
   open.delete(key);
   if(!accessible({x,y})||objects.some(o=>dist(o,{x,y})<86&&!accessible(o))){
    open.add(key);continue
   }
  }
  objects.push({x,y,r,tree:woods&&rand()<(kind==='pine'?.83:.58)})
 }
 // Keep chests first so saved target indices from older campaigns remain valid.
 breakables=resources.slice();
 buildCells=free.filter(q=>!objects.some(o=>o.x===q.x&&o.y===q.y)).map(q=>({...q,water:bank(q.x,q.y)>0}));
 const riverX=map===0?streamX:map===4?mountainWater:null;
 if(riverX){
  for(const q of buildCells)q.water=Math.abs(q.x-riverX(q.y))<31;
  for(const r of resources)if(Math.abs(r.x-riverX(r.y))<35)r.shore=1
 }
 let special=0;
 for(const o of objects.sort((a,b)=>a.y-b.y)){
  const {x,y,r,tree}=o;
  if(map===0&&orhunMarker(x,y)){orhunObject(o);continue}
  if(map!==0&&!tree&&r>17&&special<2&&['harbor','trench','factory','ruins','core','crystal','marsh'].includes(kind)){
   special++;landmark(x,y,r,rand);continue
  }
  // Draw once, off the ground layer. Reuse the artwork without sharing HP between runs.
  const ground=c,sprite=document.createElement('canvas');
  sprite.width=sprite.height=144;c=sprite.getContext('2d');c.scale(2,2);c.translate(36-x,36-y);
  let form=tree?'tree':'rock';
  if(map===0)form=orhunObject(o);
  else if(map===1){
   if(wideField()?Math.sin(x*.157+y*.281)>0:talasPlants.has(x+','+y)){form='cactus';talasCactus(x,y)}
   else stoneCluster(x,y,r)
  }else if(map>=2&&map<=4){
   if(!tree)mineralCluster(x,y,r);
   else if(map===2)moonCanopy(x,y,r);
   else frostedPine(x,y,r)
  }
  else if(tree)lateTree(x,y,r,kind);
  else lateRock(x,y,r,kind);
  c=ground;
  const water=!!riverX&&Math.abs(x-riverX(y))<31;
  if(map===4&&water){
   oval(x,y+2,26,23,"#426863");oval(x,y,24,22,"#b5b887");oval(x,y,21,19,"#84986b")
  }
  const reward=form==='rock'?2:1,max=form==='tree'?36:54;
  breakables.push({x,y,form,reward,max,h:max,sprite,id:breakables.length,water});
  buildCells.push({x,y,water})
 }
}
function landmark(x,y,r,rand){
 const [,,,color,kind]=scenes[map];
 c.save();c.translate(x,y);c.scale(r/24,r/24);
 oval(2,6,23,15,'#03142855');
 switch(kind){
 case 'harbor':
  c.rotate(rand()*.6);
  armorPlate(0,4,45,33,4,'#654536','#a7835e');armorPlate(0,-2,45,31,4,rand()<.5?'#b75c42':'#bb9656','#efd699');
  for(let j=-14;j<18;j+=7){rect(j,-13,4,21,'#372f316e');rect(j+3,-13,1,21,'#ffdfacaf')}
  break;
 case 'marsh':oval(0,0,25,16,'#1d5f5c');for(let j=0;j<3;j++){let u=j*12-12;line(u,8,u+4,-17,'#89b548',3);line(u+4,-16,u+5,-23,color,6)}break;
 case 'ruins':
  for(let i=-1;i<=1;i++){
   armorPlate(15*i,4,15,30,4,'#93836b','#efcf93');armorPlate(15*i,1,14,23,3,'#bfa886','#ffe6b4')
  }
  armorPlate(0,-13,51,13,4,'#d7bf92','#f9eac0');break;
 case 'factory':
  armorPlate(0,3,47,45,5,'#334351','#809193');armorPlate(0,-2,47,42,5,'#647780','#acb7ac');
  rect(-16,-16,32,24,'#172633');
  for(let j=-15;j<8;j+=6){rect(-15,j,30,3,'#405660');rect(-15,j,30,1,'#98acad')}
  for(let j=-15;j<15;j+=7)rect(j,11,5,3,'#e6a85c');break;
 case 'crystal':for(let j=-1;j<2;j++){c.save();c.rotate(j*.6);poly(color,-8,9,-10,-13,0,-28,10,-13,7,9);poly('#8b32cc',0,-28,10,-13,7,9,0,9);c.restore()}break;
 case 'trench':
  c.rotate(.3);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const dx=-13+j*22+(i%2)*5,dy=i*11-11;
   armorPlate(dx,dy,23,15,5,'#af8e5a','#e4c78a');rect(dx-1,dy-5,2,9,'#786345')
  }
  break;
 case 'core':
  armorPlate(0,3,46,45,10,'#344556','#84969e');armorPlate(0,-2,42,41,9,'#5d7886','#b0c8c4');
  oval(0,-1,16,16,'#203442');
  for(let i=0;i<8;i++){
   c.rotate(Math.PI/4);rect(-2,-19,4,8,'#263c4d');rect(-1,-18,2,5,'#6dcec9')
  }
  oval(0,-1,11,11,'#30758b');oval(0,-3,9,9,'#67cfcd');oval(-2,-5,6,5,'#b7eee2');break;
 }
 c.restore()
}
let resources=[],breakables=[];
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
 for(const {x,y} of fieldCells()){
  if(dist({x,y},path.at(-1))<81)continue;
  const q={x,y},d=Math.min(...pads.map(p=>dist(p,q)));
  if(d<80||d>(biomeIs('storm')?116:137)||roadDistance(x,y,activeRoad)<cellSize||
     (currentFork()&&roadDistance(x,y,currentFork().line)<cellSize))continue;
  if(orhunPilot()&&Math.abs(x-streamX(y))<57||map===4&&wideField()&&Math.abs(x-mountainWater(y))<47)continue;
  const shore=bank(x,y);
  candidates.push({x,y,shore})
 }
 resources=[];
 const anchors=sites[kind].split(' ');
 const extras=['rock11','oak86','rock51','oak38'];
 const count=anchors.length+extras.length-([2,13,19].includes(map)?1:0);
 for(const token of anchors.concat(extras).slice(0,count)){
  const terrainHint=token.slice(0,-2),anchor={x:(boardWidth()/20)*(1+2*token.at(-2)),y:30+60*token.at(-1)};
  let best,lowest=Infinity;
  for(const q of candidates){
   const separation=Math.min(155,...resources.map(r=>dist(q,r)));
   if(separation<83)continue;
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
  remaining-=r.reward;r.h=r.max=r.reward*chestStrength
 }
}
const chestStrength=18; // HP per gold, previously 12 (v2) and 4 (v1).
function loadResources(health,paid,version){
 if(health?.length===3){
  // Preserve collected gold and partial damage from the old three-site layout.
  const old=[60,100,140];
  let credit=old.reduce((n,m,i)=>n+(health[i]===0?m/4:0),0);
  let damage=Math.round(chestStrength/4*old.reduce((n,m,i)=>n+m-(health[i]??m),0));
  for(const r of resources){
   r.paid=Math.min(r.reward,credit);credit-=r.paid
  }
  for(const r of resources){r.h=Math.max(r.paid===r.reward?0:1,r.max-damage);damage=Math.max(0,damage-r.max)}
  return
 }
 for(const r of breakables){
  const saved=health?.[r.id],prior=version===3?chestStrength:version===2?12:4;
  const h=version===3?saved:Number.isInteger(saved)?Math.round(saved*chestStrength/prior):NaN;
  if(r.form==='chest'&&Number.isInteger(paid?.[r.id]))r.paid=Math.min(r.reward,Math.max(0,paid[r.id]));
  if(Number.isFinite(h)&&h>=0&&h<=r.max)r.h=h
 }
}
function clearFocus(){
 for(const r of breakables)delete r.focus
}
function canTargetResource(r){
 return wave>0&&r.h>0&&pads.some(p=>p.type>=0&&dist(p,r)<=stats(p).radius)
}
function orderResource(r){
 if(!wave){effect('deny');receipt('Önce dalgayı başlat',1250);return}
 if(r.focus){effect('tap');clearFocus();invalidate();save();return}
 if(!canTargetResource(r)){
  effect('deny');const armed=pads.some(p=>p.type>=0);
  if(r.form!=='chest'){receipt(armed?'Menzil dışında':'Önce kule kur');return}
  receipt(armed?'Menzil dışında':'Önce kule kur',1550,armed?icon('chest')+icon('radius')+icon('no'):icon('slot')+icon('to')+icon('chest'));return
 }
 clearFocus();
 if(r.form==='chest')completeLesson('chest');
 effect('pin',r.x);r.focus=true;choice=-1;selected=null;
 pulse(r.x,r.y,'#ffda69','',42);panel();save()
}
function chestLid(){
 function lid(w,h,d,color,y=0){
  poly(color,-w+d,y-h,w-d,y-h,w,y-h+d,w,y+h-d,w-d,y+h,-w+d,y+h,-w,y+h-d,-w,y-h+d)
 }
 lid(23,18,5,'#14262147',3);
 lid(22,17,4,'#393832');
 lid(20,15,3,'#8b6747');
 lid(19,14,3,'#c39968');
 // Short bevels on the rim, no vertical side faces.
 poly('#dfbd89',-19,-11,-16,-14,16,-14,19,-11);
 poly('#a47b52',-19,11,19,11,16,14,-16,14);
 for(const y of [-5,4]){
  rect(-19,y,38,1.6,'#815f43');
  rect(-19,y+1.6,38,1,'#e2bf8b')
 }
 rect(-7,-10,9,1.5,'#ab815a');rect(1,-1,7,1.5,'#af855d');
 for(const x of [-13,13]){
  rect(x-4,-16,8,32,'#4d4940');
  rect(x-2.5,-15,5,30,'#8a9287');
  rect(x-2.5,-14,1.5,27,'#b2b6a0');
  for(const y of [-11,11])oval(x,y,1.45,1.45,'#575851')
 }
 // Brass latch lies across the lower edge of the lid.
 lid(6.5,6.5,1.8,'#514331',10);
 lid(4.5,4.5,1,'#dfb46b',10);
 rect(-3.5,6,7,1.5,'#fae0a5');
 oval(0,9,1.9,1.9,'#514331');rect(-1.2,9,2.4,4,'#514331');
}
function treasureChest(r){
 if(r.shore>0){
  oval(0,5,30,23,'#183f505c');
  for(let j=-2;j<=2;j++){
   rect(-26,j*8-2,52,8,'#554c40');rect(-25,j*8-2,50,6,'#998569')
  }
  for(const x of [-20,18])rect(x,-18,2,39,'#6c6352')
 }
 // Orthographic lid. The frame and the straps follow the board axes.
 if(map)fieldChest();else chestLid();
 const cracked=r.h<r.max*.67,broken=r.h<r.max*.34;
 if(cracked){
  poly('#5c422f',-8,-15,-2,-8,-5,-7,-1,1,-9,-8,-6,-9,-12,-15);
  poly('#705038',-21,-4,-16,1,-19,2,-16,8,-22,3)
 }
 if(broken){
  poly('#514031',2,-14,7,-10,11,-13,9,-3,3,2,4,-4,-1,-6);
  poly('#342e28',3,-10,8,-8,6,-3,1,-6);
  poly('#624634',8,13,15,5,14,9,21,8,16,15,10,16);
  poly('#d0a474',10,15,17,11,15,15,12,17)
 }
}
// The stamp is anchored to the cell, so it does not flicker or change on reload.
function exposedSoil(r){
 c.save();c.rotate(Math.sin(r.x*.39+r.y)*.38);
 if(r.water)oval(0,0,26,20,'#d8b179');
 oval(1,2,23,15,'#34291649');
 poly('#745033',-23,-3,-16,-12,-7,-12,0,-16,15,-12,23,-3,21,7,11,14,1,13,-8,16,-19,10);
 poly('#a1744f',-21,0,-15,-9,-6,-10,0,-13,13,-10,21,-2,18,7,9,13,0,11,-8,14,-18,8);
 poly('#c59562',-19,5,-10,10,-4,9,-9,13,-16,9);
 oval(0,-1,13,8,'#68432380');
 for(let j=0;j<9;j++){
  const a=j*2.4+r.x,d=15+j%4*3;
  const x=Math.cos(a)*d,y=Math.sin(a)*d*.7;
  oval(x,y,2.1,1.5,'#60422d');oval(x,y-.9,1.65,1,j%2?'#d2a36b':'#b08454')
 }
 if(r.form==='cactus'){
  oval(0,0,6,5,'#3d6038');oval(-1,-1,4,3,'#9ca95b');
  oval(-9,4,3,2,'#577f42');oval(8,-6,2,2,'#928034')
 }else if(r.form==='tree'){
  oval(-1,0,7,6,'#513722');oval(-1,-2,6,5,'#c5935f');ring(-1,-2,3,'#94613f',1.2);
  line(-2,-2,-5,-6,'#70422e',1.3)
 }else{
  for(const [x,y] of [[-9,2],[6,-4],[11,3]]){
   poly('#544b3d',x-4,y,x,y-3,x+4,y,x+2,y+3,x-3,y+2);
   poly('#a69a82',x-4,y,x,y-3,x+3,y,x-1,y+1)
  }
 }
 c.restore()
}
function drawObstacle(r){
 const scale=r.h<r.max*.35?.79:r.h<r.max*.7?.9:1;
 c.save();c.scale(scale,scale);c.drawImage(r.sprite,-36,-36,72,72);
 if(r.h<r.max*.7){
  if(r.form==='rock'){
   poly('#322e28',-5,-12,3,-4,0,0,7,8,-4,1,-1,-4);
   if(scale<.9)poly('#39352e',0,1,-7,2,-13,7,-6,-1)
  }else{
   for(const side of [-1,1]){
    oval(side*17,10,4,2,'#4f522c');oval(side*19,8,3,2,'#a9a04a')
   }
  }
 }
 c.restore()
}
function drawResources(previewOnly=false){
 for(const r of breakables){
  const {x,y,h,max}=r;
  c.save();c.translate(x,y);
  if(!h){
   if(r.form!=='chest')exposedSoil(r);
   c.restore();continue
  }
  if(r.form==='chest')treasureChest(r);
  else drawObstacle(r);
  if(previewOnly){c.restore();continue}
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
function garageAngle(){
 const end=path.at(-1),before=path.at(-2);
 return Math.atan2(end.y-before.y,end.x-before.x)
}
function garageDeck(){
 const {x,y}=path.at(-1);
 c.save();c.translate(x,y);c.rotate(garageAngle());c.scale(.65,.82);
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
 c.save();c.translate(x,y);c.rotate(garageAngle());c.scale(.65,.82);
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
// Keep a clean edge sample before the garage, platforms or props go down.
// The full-screen layer only repaints when the board or viewport changes.
const terrainEdges=new WeakMap();
let framedTerrain=null;
function sampleTerrain(){
 if(!atlas||typeof window==='undefined'||wideField())return;
 const source=document.createElement('canvas');
 source.width=960;source.height=600;
 const g=source.getContext('2d');
 g.drawImage(back,0,0,960,600);
 // The road stops inside the garage. Sample adjacent soil behind its rear wall.
 const end=path.at(-1);
 if(end.x<=30||end.x>=930){
  const x=end.x<480?0:924,y=end.y-40;
  g.drawImage(source,x,y+(end.y>300?-82:82),36,80,x,y,36,80)
 }else if(end.y<=30||end.y>=570){
  const x=end.x-40,y=end.y<300?0:564;
  g.drawImage(source,x+(end.x>480?-82:82),y,80,36,x,y,80,36)
 }
 terrainEdges.set(back,source)
}
function fitTerrain(){
 const ground=terrainEdges.get(back);
 if(home||!atlas||(!ground&&!wideField()))return;
 const canvas=$('surround'),box=gameBox(canvas),area=gameBox(field);
 if(!box.width||!area.width)return;
 framedTerrain=back;
 const scale=Math.min(1,1920/box.width);
 canvas.width=Math.round(box.width*scale);canvas.height=Math.round(box.height*scale);
 const art=$('iceArt'),density=Math.min(window.devicePixelRatio||1,1440/box.width);
 art.width=Math.round(box.width*density);art.height=Math.round(box.height*density);
 syncCamera(box,area);
 if(!camera.wide)return;
 const g=canvas.getContext('2d');
 g.scale(canvas.width/box.width,canvas.height/box.height);
 const w=area.width,h=area.height,x=area.left-box.left,y=area.top-box.top;
 // Continue the terrain and road ends under the HUD. Never mirror game objects.
 const axis=(offset,size,total,sourceSize)=>{
  const span=n=>Math.max(1,Math.min(32,n*sourceSize/size));
  const far=total-offset-size;
  return [[offset,-offset,0,span(offset)],[offset,size,0,sourceSize],
   [total,-far,sourceSize-span(far),span(far)]]
 };
 const xs=axis(x,w,box.width,960),ys=axis(y,h,box.height,600);
 for(const [left,width,sx,sw] of xs)for(const [top,height,sy,sh] of ys){
  if(!width||!height)continue;
  g.save();g.translate(left,top);
  g.scale(Math.sign(width),Math.sign(height));
  g.drawImage(ground,sx,sy,sw,sh,-.5,-.5,Math.abs(width)+1,Math.abs(height)+1);
  g.restore()
 }
 if(nightStage(map)){g.fillStyle='#030d346d';g.fillRect(0,0,box.width,box.height)}
 const shade=g.createRadialGradient(480,300,190,480,300,570);
 shade.addColorStop(0,'transparent');shade.addColorStop(1,'#08142955');
 g.save();g.translate(x,y);g.scale(w/960,h/600);
 g.fillStyle=shade;g.fillRect(-x*960/w,-y*600/h,box.width*960/w,box.height*600/h);g.restore();
 for(const [ax,ay,bx,by] of [[x,0,0,0],[x+w,0,box.width,0],[0,y,0,0],[0,y+h,0,box.height]]){
  const depth=Math.hypot(bx-ax,by-ay);
  if(depth<1)continue;
  g.globalAlpha=Math.min(1,depth/90);
  const tint=g.createLinearGradient(ax,ay,bx,by);
  tint.addColorStop(0,'transparent');tint.addColorStop(1,'#071a2780');
  g.fillStyle=tint;g.fillRect(0,0,box.width,box.height)
 }
}
function terrain(){
 const cacheKey=map+':'+classicRun+routeKey(activeRoad);
 if(atlas&&terrainCache.has(cacheKey)){const cached=terrainCache.get(cacheKey);back=cached.back;buildCells=cached.buildCells;breakables=cached.nodes.map(r=>({...r}));resources=breakables.filter(r=>r.form==='chest');c=ctx;return}
 const scale=2;
 back=document.createElement('canvas');back.width=boardWidth()*scale;back.height=600*scale;c=back.getContext('2d');
 c.scale(scale,scale);
 let seed=345+map,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const curve=roadCurve(path),bank=landscape(rand,curve);placeResources(bank);
 const marks=roadMarks(curve);
 for(let i=0;i<46;i++){
 let p=marks[Math.floor(rand()*marks.length)];oval(p.x+rand()*45-22,p.y+rand()*45-22,1+rand()*4,2,rand()>.5?'#99462824':'#fff1be47')
 }
 for(let i=10;i<marks.length-9;i+=26){
 if(currentFork()&&i*8<currentFork().join+40)continue;
 let p=marks[i],q=marks[i+1];c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
 poly('#fff3d333',-6,-8,-1,-8,6,0,-1,8,-6,8,1,0);c.restore()
 }
 if(map===0)orhunBridge();
 if(map===4)mountainBridge();
 sampleTerrain();
 habitats(rand,bank);
 for(const p of pads)if(p.boost)strongpoint(p);
 garageDeck();
 const mid=boardWidth()/2;
 let g=c.createRadialGradient(mid,300,mid*.4,mid,300,mid+90);g.addColorStop(0,'transparent');g.addColorStop(1,'#08142955');rect(0,0,boardWidth(),600,g);
 if(atlas){if(terrainCache.size>=4)terrainCache.delete(terrainCache.keys().next().value);terrainCache.set(cacheKey,{back,buildCells,nodes:breakables.map(r=>({...r}))})}
 c=ctx;c.lineCap='round'
}
// All ranks share the original sprite and pivot. The trim rotates in local coordinates.
const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let sparks=[];
function pulse(x,y,color,label='',size=32,debris=null,bounty=false){
 if(reduced||sparks.length>36)return;
 sparks.push({x,y,color,label,size,debris,bounty,at:time})
}
function ring(x,y,r,color,w){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
}
function badge(x,y,str,color){
 if(typeof languageUI!=='undefined')str=languageUI.text(str);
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
  if(f.debris)for(let i=0;i<7;i++){
   const a=i*2.4;
   c.save();c.translate(Math.cos(a)*(12+t*43),Math.sin(a)*t*28-87*t+112*t*t);
   c.rotate(a+t*7);
   if(f.debris==='rock'){
    poly('#474038',-5,-2,0,-5,6,0,3,4,-4,3);poly('#ada58e',-5,-2,0,-5,5,0,-2,1)
   }else if((f.debris==='tree'||f.debris==='cactus')&&i%2){
    poly('#3f622b',-7,0,1,-4,7,0,-1,4);poly('#92aa51',-7,0,1,-4,7,0)
   }else{rect(-6,-3,12,6,'#623215');rect(-5,-3,10,3,'#e89e49')}
   c.restore()
  }
  if(f.label)badge(0,f.bounty?4-t*16:-25-t*37,f.label,f.color);
  c.restore()
 }
}
function outlined(fill,...coords){
 poly(fill,...coords);c.closePath();c.lineWidth=3;c.strokeStyle='#192434';c.stroke()
}
// Upright silhouettes stay legible on vertical stretches. Feet follow distance.
function drawInfantry(k,a,t,rush){
 // Local +x follows the road. The gait is driven by distance, so frozen feet stop.
 const [coat,light]=unitPalette[k],ink='#222c2c',elite=k===3,scout=k===4;
 const step=reduced?0:Math.sin(t*14),swing=step*1.4;
 c.save();c.rotate(a);c.lineCap='round';
 if(elite)c.scale(1.07,1.07);
 if(scout)c.scale(.94,.94);
 for(const side of [-1,1]){
  const foot=step*side*12;
  line(-3,side*5,foot,side*6,ink,8);
  oval(foot+2,side*6,5,3.4,'#343a37');
  line(-4,side*5,foot-1,side*5,coat,5)
 }
 // Backpack, padded shoulders and the forward hand on the fore-end.
 oval(-2,0,10,14,ink);oval(-2,0,8,12,coat);
 if(scout){
  armorPlate(-11,0,10,20,3,'#76583c','#cb9b60');
  line(-14,-7,-19,-10,ink,2)
 }else if(elite){
  armorPlate(-12,0,13,24,4,'#64383a','#c78368');
  for(const v of [-1,1])armorPlate(-14,7*v,8,9,2,'#6c7470','#b7b5a1')
 }
 for(const side of [-1,1]){
  const y=side*12,elbow=5+side*swing;
  line(-2,y,elbow,y,ink,10);line(-2,y,elbow,y,coat,6);
  line(-3,y-1,0,y-1,light,2);
  const grip=side===1?6:13;
  line(elbow,y,grip,side===1?8:4,ink,6);
  line(elbow,y,grip,side===1?8:4,coat,3)
 }
 // Tapered rifle, stock and barrel. A short carbine distinguishes the scout.
 if(elite)for(const v of [-1,1])armorPlate(-2,14*v,14,11,4,'#833434',light);
 const muzzle=scout?20:elite?27:22;
 line(0,10,muzzle,3,ink,3.6);
 line(1,10,15,6,ink,6);line(2,9,14,6,'#616868',2);
 oval(13,5,2.5,2.5,'#d8af82');
 rect(muzzle-3,1,4,4,ink);
 if(elite){
  line(10,7,23,3,ink,8);line(10,6,22,2,'#899aa3',3);
  oval(14,10,4,4,'#323e48');rect(22,-1,5,7,ink)
 }
 // The rim at the front and a single side highlight keep the helmet readable.
 c.translate(1.2+.45*step,0);
 oval(6,0,6,8,ink);oval(8,0,3,5,scout?'#33464c':'#cdab84');
 oval(0,0,10.7,11.2,ink);oval(0,0,8.7,9.2,coat);
 poly('#12243340',-7,4,2,6,8,1,7,6,1,9,-5,7);
 oval(-2,-3,5.6,4.5,'#ffffff30');
 line(-4,-6,1,-7,light,1.6);
 if(scout){
  rect(-7,-1.5,14,3,rush?'#fff4c7':light);rect(5,-8,5,16,ink);
  for(const v of [-1,1])oval(8,4*v,2.5,3,'#95c2c0')
 }else if(elite){
  poly('#f3dcc0',-2,-4,3,0,-2,4,0,0);
  rect(-5,-2,2,4,'#702e31');
  armorPlate(8,0,7,18,3,'#243343','#758fa2');
  for(const v of [-1,1])oval(-2,10*v,4,3,ink)
 }
 c.restore()
}
// Body, contrasting panel and highlight. Shared by the field and the enemy guide.
const unitPalette=[
 ['#889956','#cdd9a4','#fff0bf'], // Lejyoner
 ['#3485ad','#79c2dd','#d9f4f7'], // Nieuport
 ['#61788a','#9eb3bd','#f2c478'], // Katafrakt
 ['#b74745','#f0937f','#ffdfa4'], // Kızıl Er
 ['#cb8847','#f1d398','#fff0c1'], // Stradiot
 ['#405ca5','#87bcf3','#253f84'], // Varyag
 ['#298568','#d6f3df','#aff0c4'], // Zeplin
 ['#7457b6','#ac93e1','#f3d584'], // Sopwith
 ['#247e86','#7ce3da','#185560'], // Konstantin
 ['#955284','#eface1','#ffe4f6'], // Doria
 ['#97632f','#ffd069','#ffe4a1'], // Bohemond
 ['#218d91','#83e1ce','#f4be57'], // Tabor
 ['#769056','#cbd799','#e7cca0'],
 ['#b87a49','#f2c389','#e8ce8d'],
 ['#7a716c','#bdb4a1','#d5a05d']
];
// Raised, chamfered metal with a top-left light. Vehicles face local +x.
function armorPlate(x,y,w,h,d,paint,trim){
 const l=x-w/2,r=x+w/2,t=y-h/2,b=y+h/2;
 poly('#1d2730',l,t+d,l+d,t,r-d,t,r,t+d,r,b-d,r-d,b,l+d,b,l,b-d);
 poly(paint,l+1.5,t+d,l+d,t+1.5,r-d,t+1.5,r-1.5,t+d,r-1.5,b-d,r-d,b-2,l+d,b-2,l+1.5,b-d);
 poly(trim,l+1.5,t+d,l+d,t+1.5,r-d,t+1.5,r-d-2,t+4,l+d+1,t+4,l+3.5,t+d+2,l+3.5,b-d,l+1.5,b-d);
 poly('#10212f54',r-1.5,t+d,r-1.5,b-d,r-d,b-1.5,l+d,b-1.5,l+d+2,b-5,r-d-2,b-5,r-4,t+d+1)
}
function motorArt(k){
 const [paint,trim,accent]=unitPalette[k],scout=k===12,heavy=k===14;
 const ink='#202a2c',wide=heavy?14:12;
 if(scout)c.scale(.88,.89);
 // Chassis, axle pairs and a second rear axle on the armoured carrier.
 for(const side of [-1,1]){
  for(const x of (heavy?[-18,-8,13]:[-14,13])){
   rect(x-5,side*wide-4,10,8,ink);
   rect(x-4,side*wide-3,8,2,'#606767');
   rect(x-2,side*wide-4,1.5,7,'#0d151950')
  }
 }
 armorPlate(-1,2,46,wide*2,4,'#384042','#6a7472');
 armorPlate(10,-1,25,wide*2-1,4,paint,trim);
 rect(19,-8,3,14,'#273031');
 for(const side of [-1,1])rect(18,side*7-3,4,4,'#ffe6a2');
 // Raked windshield along the front of the cab.
 poly('#182e37',3,-12,12,-10,14,7,3,9);
 poly('#78a7b1',5,-10,10,-9,12,5,5,7);
 poly('#bad8d5',5,-10,9,-9,11,-5,5,-2);
 rect(5,-2,7,2,ink);
 armorPlate(2,-2,12,wide*2-2,3,paint,trim);
 if(scout){
  armorPlate(-13,-1,19,22,3,'#48514b',trim);
  for(let x=-17;x<=-9;x+=4)rect(x,-8,2,13,'#2a3431');
  oval(-16,-2,6,6,ink);oval(-17,-3,3,3,'#8a9584')
 }else if(!heavy){
  // Canvas over the cargo hoops.
  armorPlate(-13,-2,23,26,3,'#a18053','#e2c295');
  rect(-22,-11,18,12,'#cfa978');
  for(const x of [-19,-9]){
   rect(x,-13,3,22,'#695e49');rect(x,-12,2,13,'#f0d6ac')
  }
 }else{
  armorPlate(-13,-2,23,29,4,paint,trim);
  for(const y of [-12,6])rect(-21,y,15,3,accent);
  oval(-11,0,9,9,'#172329b0');
  armorPlate(-12,-3,16,15,5,'#58676e','#a5b6b8');
  rect(-11,-6,16,6,ink);rect(-11,-5,15,2,'#acb8b7')
 }
}
function trackedArt(k,phase){
 const [paint,trim,accent]=unitPalette[k],ink='#1b2732';
 if(boss(k))c.scale(1.18,1.18);
 // Separate tread blocks move with the hull, including during slow effects.
 const roll=reduced?0:phase%6;
 for(const side of [-1,1]){
  const y=side*15;
  armorPlate(0,y,45,13,4,'#3f484c','#747d7f');
  for(let j=-20+roll;j<19;j+=6){
   rect(j,y-4,3.5,8,'#222a30');rect(j,y-4,1,7,'#8a918e')
  }
 }
 armorPlate(0,0,43,31,7,'#344049','#6e808e');
 armorPlate(-1,-2,42,29,6,paint,trim);
 for(const y of [-17,10]){
  rect(-13,y,23,4,paint);rect(-12,y,21,1.6,trim);
  rect(13,y,5,4,'#36424a')
 }
 for(let i=0;i<4;i++)rect(-19,-9+i*4,6,2,'#1d2b36');
 for(const s of [-1,1])rect(16,s*7-3,3,4,'#ffdb97');
 oval(1,1,15,13,'#111b2899');
 if(k===2||k===5){
  const twin=k===5;
  for(const y of twin?[-8,2]:[-3]){
   const tip=twin?24:29;
   rect(4,y-4,tip-4,9,ink);
   rect(5,y-2,tip-7,5,'#64798a');rect(6,y-2,tip-8,2,'#c4d2cf');
   rect(tip-5,y-5,7,11,ink);rect(tip-4,y-3,4,6,'#94a6ae')
  }
  armorPlate(-2,-4,26,24,7,paint,trim);
  oval(-4,-4,8,8,ink);oval(-5,-5,6,6,trim);oval(-4,-4,4,4,paint);
  rect(-8,-9,6,2,'#ffffff85');
  rect(4,-9,3,10,accent)
 }else{
  armorPlate(-2,-3,28,24,6,paint,trim);
  c.save();c.translate(-2,-3);
  if(k===8){
   outlined(trim,-9,-8,3,-8,11,0,3,8,-9,8);
   poly(accent,-5,-5,2,-5,7,0,2,5,-5,5);
   poly('#ffffff40',-5,-5,2,-5,7,0,-5,0)
  }else if(k===9){
   for(const side of [-1,1])line(-8,side*8,10,side*11,trim,3);
   oval(0,0,9,9,ink);oval(-1,-1,7,7,trim);oval(0,0,4,4,paint);oval(-1,-1,2,2,accent)
  }else{
   for(const side of [-1,1]){
    armorPlate(1,side*7,25,12,3,trim,accent);
    for(let j=0;j<3;j++)rect(-8+j*5,side*7-3,3,5,ink)
   }
  }
  c.restore()
 }
}
function unitArt(k,x,y,a,t=0,rush=0){
 const ink='#192434',[body,panelColor,accent]=unitPalette[k];
 c.save();c.translate(x,y);c.lineJoin='round';
 if(infantry(k)){drawInfantry(k,a,t,rush);c.restore();return}
 c.rotate(a);
 if(k===6){
  for(const sign of [-1,1])outlined(body,-9,sign*6,-20,sign*16,-22,sign*5,-17,0);
  oval(0,0,24,15,ink);oval(0,0,21,12,body);
  oval(0,3,20,9,'#0f303d50');
  oval(-1,-2,20,9,body);
  oval(2,-6,14,3,'#ffffff40');
  poly('#d1eee748',-18,-2,-5,-5,12,-4,19,-1,2,-2);
  rect(-10,-10,2,20,'#18293988');rect(11,-10,2,20,'#18293988');
  rect(-6,-2,13,4,panelColor);rect(-1.5,-7,4,14,panelColor)
 }else if(k===11){
  // A single tread, rotating brass hub and a fixed nose pointing down the road.
  for(const side of [-1,1]){
   if(rush)line(-14,side*9,-28,side*9,'#ffe697',3);
   outlined(body,-18,side*7,-11,side*19,7,side*17,14,side*7);
   poly(side<0?'#c7ffee6b':'#11253266',-15,side*9,-10,side*17,6,side*15,9,side*12)
  }
  outlined(rush?'#fff2a0':panelColor,10,-11,23,0,10,11);
  oval(-1,0,17,17,ink);oval(-1,0,14,14,body);
  oval(-2,-3,12,10,'#164c50');
  oval(-2,-4,10,8,body);
  poly('#ffffff40',-14,-4,-9,-12,2,-14,8,-10,-5,-8);
  ring(-1,0,12,rush?'#ffe38a':panelColor,3);
  c.save();c.translate(-1,0);
  if(!reduced)c.rotate(t);
  for(let i=0;i<3;i++){
   c.rotate(Math.PI*2/3);
   poly(accent,0,-3,11,-2,11,3,0,3)
  }
  oval(0,0,7,7,ink);oval(0,0,4,4,rush?'#fff2a0':accent);
  c.restore()
 }else if(airborne(k)){
  for(let s of [-1,1]){
   c.save();c.scale(1,s);
   outlined(body,12,3,-6,22,-13,21,-9,6,-20,11,-22,6,-16,1);
   poly(s===1?'#10243150':'#ffffff42',10,3,-6,20,-11,19,-8,5);
   poly(accent,2,9,-7,18,-9,17,-4,9);
   if(k===7)armorPlate(-2,11,12,5,2,body,panelColor);
   c.restore()
  }
  outlined(panelColor,24,0,6,-7,-15,-6,-18,0,-15,6,6,7);
  poly('#23335652',-15,1,20,0,5,5,-14,4);
  poly('#ffffff72',-13,-4,6,-5,15,-2,-5,-2);
  oval(6,0,8,4.5,ink);oval(7,-.8,5,2.8,'#41819d');oval(8,-1.7,3,1.2,'#c8f5fa');
  poly('#e3a746',-17,-3,-27-Math.sin(t*20)*4,0,-17,3)
 }else if(k>=12)motorArt(k);
 else trackedArt(k,t);
 c.restore()
}
const frostDuration=1.8;
function drawFrost(x,y,r,left,duration=frostDuration){
 const u=left/duration;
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
 const {k,x,y}=e,q=routePoint(e.d+1,e.lane),r=unitRadii[k];
 oval(x+3,y+5,infantry(k)?16:r+2,r*.85,infantry(k)?'#1d271d54':'#25162968');
 if(freeze)iceFooting(x,y,r);
 if(e.shield>0)ring(x,y,r+4,'#2874e6',4);
 const rush=k===11?wheelRush(e)&&!freeze&&!(e.slow>0):
  !reduced&&scoutRush(e)&&!(e.slow>0)?Math.sin(Math.PI*(e.age%3)/.7):0;
 const phase=k===11?e.d/16:infantry(k)?e.d/76:airborne(k)?time:e.d;
 const hit=reactions.get(e),age=hit?time-hit.at:Infinity;
 const kick=age<.16?Math.sin(Math.PI*Math.sqrt(age/.16)):0;
 unitArt(k,x+(kick?hit.dx*kick:0),y+(kick?hit.dy*kick:0),Math.atan2(q.y-y,q.x-x),phase,rush);
 if(e.slow>0&&k!==7)drawFrost(x,y,r,e.slow,e.slowTime);
 if(age<.18&&hit.blocked){
  c.save();c.globalAlpha*=1-age/.18;
  c.beginPath();c.arc(x,y,r+4,hit.a+Math.PI-.92,hit.a+Math.PI+.92);
  c.strokeStyle='#cbfaff';c.lineWidth=5;c.stroke();c.restore()
 }
}
// Interpolate only the display. Combat and bounties always use the actual HP.
const healthBars=new WeakMap();
let healthClock=0;
function barValue(bar,target,trail=false){
 if(!bar)return target;
 const u=Math.min(1,(healthClock-bar.at)/(bar.span+(trail?.105:0)));
 const from=trail?bar.trail:bar.front;
 return target+Math.max(0,from-target)*(1-u)*(1-.42*u)
}
function trackHealth(e,before){
 const last=healthBars.get(e),value=before/e.max;
 const front=barValue(last,value);
 healthBars.set(e,{at:healthClock,front,trail:barValue(last,value,true),
  span:.085+.215*(front-Math.max(0,e.h/e.max))})
}
function paintHealth(k,x,y,target,shield,bar){
 const r=unitRadii[k],v=y-r-11,w=r*2-2,left=x-r+1;
 const health=barValue(bar,target),trail=barValue(bar,target,true);
 const fill=health<=.25?'#ff7565':health<=.5?'#edb567':boss(k)?'#ffc654':'#e5e5ca';
 rect(left-2,v-1,w+4,8,'#182332');
 rect(left,v+1,w,4,'#465260');
 // Only the receding edge carries the orange damage tint.
 if(trail>health)rect(left+w*health,v+1,w*(trail-health),4,'#bd764c');
 if(health>0)rect(left,v+1,w*health,4,fill);
 if(shield>0)rect(left,v-3,w*Math.min(1,shield),3,'#53e8ff')
}
function drawHealth(e){
 if(infantry(e.k)&&e.h>=e.max&&!(e.shield>0))return;
 paintHealth(e.k,e.x,e.y,Math.max(0,Math.min(1,e.h/e.max)),e.shield/(e.max*.35),healthBars.get(e))
}
function drawFallenHealth(){
 for(const m of remains){
  const bar=m.bar;
  if(!bar)continue;
  const left=bar.span+.15-(healthClock-bar.at);
  if(left<=0)continue;
  c.save();c.globalAlpha*=Math.min(1,left/.13);
  paintHealth(m.k,m.x,m.y,0,0,bar);c.restore()
 }
}
// Each outline describes half of the rotating body, from front to rear.
// Right half of the rotating hull. The loader, cooling fins and trunnions
// occupy the space beside the narrower central hull at the higher ranks.
const shells=[
 [[13,-5,18,0,18,12,11,19],[8,-10,14,-5,14,11,9,19],[8,-16,14,-8,14,11,8,20]],
 [[16,-10,16,5,8,14],[10,-10,15,-3,13,10,5,17],[9,-13,17,-6,15,9,0,20]],
 [[11,-6,18,1,18,12,11,18],[12,-9,17,-2,17,9,10,19],[12,-11,17,-5,17,12,10,20]]
];
const shellTones=[
 ['#19af74','#1bb37b','#20b983'],['#4b89b3','#468db9','#4292bd'],
 ['#de382b','#df4434','#e24e38'],['#7651ba','#8057bf','#895fc4']
];
const firing=new WeakMap();
// Leave space for a fully extended barrel on the top row.
function initialAim(p){
 return p.y<44?(p.x<boardWidth()/2?1:-1)*Math.PI*.72:0
}
function moduleRank(mask){
 return mask>=4?3:mask>=2?2:mask?1:0
}
function moduleCount(mask){
 return (mask&1)+((mask>>1)&1)+((mask>>2)&1)
}
// Local coordinates shared by the launcher, discharge, projectiles and thumbnails.
const barrelLength=[[31,35,39],[23,28,33],[26,31,36],[24,30,36]];
function towerTip(k,tier,mask=0){
 // The last column extends the actual barrel. Extra stages lengthen the same part.
 const extra=mask?3+2*moduleRank(mask)+moduleCount(mask):0;
 return -barrelLength[k][tier]-extra
}
function muzzlePart(k,rank,tier=rank-1){
 const ink='#122131',light='#bfd0d8',steel='#6b8193';
 if(k===0){
  const h=7+rank*2;
  rect(-5,0,10,h,ink);rect(-3,2,6,h-4,steel);
  rect(-4,h-2,8,1.5,light);
  rect(-3,2,2,h-4,light);
  for(let i=0;i<rank;i++)rect(-.5,3+3*i,3.5,1.6,ink);
  rect(-3,h,6,2,steel)
 }else if(k===1){
  for(const x of [-7-tier,7+tier]){
   rect(x-5,0,10,10+rank,ink);
   rect(x-3,2,6,6+rank,'#62bad4');rect(x-3,2,2,6+rank,'#c7f6ff');
   for(let i=0;i<rank;i++)rect(x-4,5+3*i,8,1.6,'#254a63')
  }
 }else if(k===2){
  const w=12+tier;
  outlined(steel,-w,2,3-w,0,w-3,0,w,2,w,11,-w,11);
  rect(2-w,1,2*w-4,4,ink);rect(2-w,6,2*w-4,1.8,light);
  for(let i=0;i<rank;i++)rect(4*i-2*rank,8,2,3,ink)
 }else{
  for(const d of [-1,1]){
   const x=d*rocketGap(tier),h=13+rank*2;
   armorPlate(x,h/2,15,h,3,'#746390','#d2c5ea');
   rect(x-4,2,8,h-3,ink);
   for(let i=0;i<rank;i++)rect(x+d*5.5-1,4+4*i,2,2,'#dfaaff')
  }
 }
}
// Same missile on the launch rails and in flight. The nose is 17 units forward.
function barbarosMissile(tier){
 const fin=['#8d74c7','#a78be2','#c29af1'][tier];
 const ink='#172238';
 // Short swept fins sit behind the cylindrical body.
 for(const d of [-1,1]){
  poly(ink,d*2,1,d*5.8,7,d*5.8,11.5,d*2,9);
  poly(fin,d*2.6,4,d*4.8,7.6,d*4.8,9.5,d*2.6,8)
 }
 rect(-2.5,8,5,4,ink);rect(-1.6,10,3.2,1.2,'#8c9db5');
 poly(ink,0,-17,-2.7,-10,-3.5,-6,-3.5,8,-2.6,10,2.6,10,3.5,8,3.5,-6,2.7,-10);
 rect(-2.4,-6.5,4.8,14.5,'#d3e2ec');
 rect(.7,-6.5,1.7,14.5,'#8da7c6');
 rect(-1.9,-6,1.4,13,'#fffcf4');
 poly('#ec6555',0,-14.5,-1.9,-9,-2.4,-6,2.4,-6,1.9,-9);
 poly('#ffba89',0,-14,-1.9,-7,-.7,-7);
 rect(-2.5,5,5,2.3,fin);
 if(tier)rect(-2.4,-4,4.8,1.6,'#515b89');
 if(tier===2)rect(-2.4,-1,4.8,1.4,'#8868c0')
}
function barbarosLauncher(tier,tip,extension,shot,travel){
 const gap=rocketGap(tier),w=[18,21,24][tier],back=16+tier;
 const paint=shellTones[3][tier],rim=['#af9ade','#b9a3ed','#d0b5fb'][tier];
 // Recessed turntable, stepped rear armour and a raised spine between the rails.
 oval(2,4,w+1,17+tier,'#0b14278c');
 armorPlate(0,4,2*w,2*back-4,6+tier,'#473379','#8871b9');
 const top=[-10,-13,-16][tier];
 armorPlate(0,(top+back)/2,2*w-2,back-top,6,paint,rim);
 poly('#513982',1-w,6,7-w,10,w-7,10,w-1,6,w-2,10,w-7,back-1,7-w,back-1,2-w,10);
 poly('#ac90ec',2-w,5,8-w,9,w-8,9,w-2,5,w-7,12,7-w,12);
 // A paired cradle at II becomes two independently armoured pods at III.
 if(tier){
  for(const side of [-1,1]){
   const x=side*(gap+travel);
   if(tier===2){
    armorPlate(x,0,22,38,5,'#534282','#9a85ca');
    armorPlate(side*(21+travel),-5,8,26,3,paint,rim);
    rect(side*(21+travel)-2,-9,4,8,'#4b396f')
   }else{
    armorPlate(x,0,23,32,6,paint,rim);
    armorPlate(x+side*9,-2,8,17,3,'#7660a9',rim)
   }
  }
  if(tier===2){
   armorPlate(0,-3,14,32,5,'#664699','#bba5db');
   armorPlate(0,-7,10,15,3,'#314960','#b7cbde');
   rect(-2.6,-11,5.2,8,'#71dbe5');
  }else{
   armorPlate(0,1,8,22,3,'#7961aa',rim);
   rect(-1.5,-6,3,8,'#86dce5')
  }
 }else{
  for(const d of [-1,1])poly('#261e42',d*15,top,d*17,top+4,d*17,7,d*15,11)
 }
 // Grooved steel launch beds. The extension carries the actual missile forward.
 for(const d of [-1,1]){
  const x=d*gap,y=tip+9,h=8-y;
  armorPlate(x,(8+y)/2,tier===2?16:14,h,3,'#7774a1','#d3d1ed');
  if(tier===2)for(const edge of [-1,1])rect(x+edge*6-1,y+3,2,h-8,'#b498e7');
  rect(x-4,y+3,8,h-6,'#232a43');
  rect(x-2,y+3,1.5,h-6,'#505674');
  for(let i=0;i<tier;i++)rect(x-3,3-i*4,6,1.6,'#8e85be')
 }
 if(extension){
  c.save();c.translate(0,tip+7);muzzlePart(3,moduleRank(extension),tier);c.restore()
 }
 for(const d of [-1,1]){
  const fired=d===shot?.side?shot.at:shot?.other;
  const age=fired==null?Infinity:time-fired;
  if(age<.17)continue;
  const load=Math.min(1,(age-.17)/.18);
  c.save();c.translate(d*gap,tip+17+6*(1-load)**2);
  c.globalAlpha*=load;
  poly('#080b1f78',2,-14,-3,-3,-3,10,5,12,5,-3);
  barbarosMissile(tier);c.restore()
 }
}
function drawDischarge(k,level,age,side,tip){
 const life=[.055,.16,.14,.085][k],u=age/life;
 if(u>=1)return;
 const tier=level-1,gap=[0,7+tier,0,rocketGap(tier)][k];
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
  }else if(k===3){
   oval(0,2,5,7,'#c698ff77');
   poly('#ffefcc',-2,3,0,-9,2,3)
  }else{
   poly(hue,-3,1,-r,-9,-3,-7,0,-18,3,-7,r,-9,3,1);
   poly('#fff9d7',-3,0,0,-12,3,0)
  }
  c.restore()
 }
 c.restore()
}
// Mechanical upgrades turn and recoil with the receiver, inside the existing mount.
function rankHardware(kind,tier,travel){
 const heavy=tier===2;
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(travel,0);
  if(kind===0){
   if(heavy){
    // A cylindrical feed drum on either side, linked into the breech.
    armorPlate(17,1,16,25,5,'#17634e','#7abdaf');
    armorPlate(18,-1,13,18,3,'#2a9c74','#90dbb8');
    rect(14,-5,3,9,'#195541');
    rect(18,-5,3,9,'#205e4d');
    rect(13,7,10,3,'#87a1a2')
   }else{
    armorPlate(17,4,12,21,4,'#426677','#adc5c8');
    rect(16,-1,3,9,'#142f39');rect(16,0,3,5,'#68d5a1')
   }
  }else if(kind===1){
   // Swept heat sinks grow into a wide ice fork.
   if(heavy){
    outlined('#30659b',9,10,12,-6,23,-21,24,-4,18,8,9,15);
    poly('#85d6e9',14,1,22,-17,21,-5,16,5,11,10);
    poly('#d9f7ff',14,1,22,-17,18,-5);
    poly('#1e4878',18,9,21,7,26,0,23,11,12,15)
   }else{
    outlined('#326d9a',9,10,13,-8,21,-13,22,0,17,10);
    poly('#84c6db',14,-3,20,-10,20,0,15,7)
   }
  }else if(kind===2){
   if(heavy){
    // Two recoil cylinders clasp the one heavy cannon barrel.
    armorPlate(16,-9,9,25,3,'#536779','#aebdc3');
    rect(14,-18,4,10,'#9bafb4');
    armorPlate(19,3,13,24,4,'#9d362d','#f69b75');
    rect(17,-4,5,13,'#622f30');
    rect(18,-2,3,8,'#e0784e')
   }else{
    armorPlate(17,-2,12,23,4,'#a9372a','#ff9b76');
    rect(18,-7,2.5,10,'#71302a')
   }
  }
  c.restore()
 }
}
function towerShell(k,level,metal,tip,extension,travel){
 const tier=level-1,dark='#122131',tone=shellTones[k][tier];
 const half=shells[k][tier],shape=[...half];
 for(let i=half.length-2;i>=0;i-=2)if(half[i])shape.push(-half[i],half[i+1]);
 // Offset the hull shadow in the same local coordinates as the weapon.
 c.save();c.translate(1.5,3.5);poly('#081926a6',...shape);
 if(k===1)for(const x of [-7-tier,7+tier])rect(x-5,tip,11,-tip,'#07132870');
 else{const w=k===0?4:11+tier;rect(-w,tip,2*w,-tip,'#07132870')}
 c.restore();
 if(k===0){
  rect(-4,tip,8,-tip,dark);
  rect(-1.7,tip+2,3.4,-tip-2,'#829db4');rect(-1.7,tip+2,1.4,-tip-2,'#d4e5ea');
  if(!extension){rect(-5,tip,10,6,dark);rect(-3,tip+2,6,2,metal)}
  const w=6+tier,y=tip+15-tier*2;
  rect(-w,y,w*2,-y,dark);rect(2-w,y+2,2*w-4,-y-2,'#49657a');
  if(tier){
   rect(3-w,y+2,3,-y-2,metal);
   rect(3,y+2,2,-y-2,'#294453');
   if(tier===2){
    for(const side of [-1,1]){
     rect(side*5-1,tip+6,2,10,'#41575f');
     rect(side*5-1,tip+6,1,10,'#a2bbbf')
    }
    rect(-9,y,18,5,dark);rect(-7,y+1,14,2,'#92adb9')
   }
  }
 }else if(k===2){
  const w=[11,12,14][tier];
  rect(-w,tip,2*w,-tip,dark);
  rect(3-w,tip+4,2*w-6,-tip-4,'#53657b');
  rect(3-w,tip+4,4,-tip-4,'#94aebd');rect(w-6,tip+4,3,-tip-4,'#334559');
  if(!extension){
   rect(-w-2,tip,2*w+4,10,dark);
   rect(-w,tip+2,2*w,5,metal);
   rect(3-w,tip+1,2*w-6,4,'#202736')
  }
  if(tier){
   const band=tip+12;
   rect(-w,band,w*2,4,dark);
   rect(3-w,band,2*w-6,2,tier===2?'#e79064':metal);
   if(tier===2){
    armorPlate(0,band+8,30,11,3,'#823630','#f0805c');
    rect(-8,band+7,16,2,'#50282b')
   }
  }
 }else if(k===1){
  for(const x of [-7-tier,7+tier]){
   rect(x-6,tip,12,-tip+2,dark);
   rect(x-3,tip+3,6,-tip-3,['#7193a8','#54819c','#386888'][tier]);
   rect(x-3,tip+3,2,-tip-3,'#bbe0ee');
   if(tier){
    rect(x-3,tip+4,6,-tip-8,'#439bbe');
    rect(x-2,tip+4,2.7,-tip-8,'#aef4ff');
    if(!extension){
     armorPlate(x,tip+4,14,9,3,'#3f75a0','#a3d8e9');
     rect(x-4,tip+2,8,3,'#a5f4ff')
    }
    if(tier===2)rect(x-5,tip+11,10,3,dark)
   }
  }
 }
 c.lineJoin='round';
 if(tier)rankHardware(k,tier,travel);
 outlined(tone,...shape);
 c.save();c.clip();
 // A single inset roof, with a bright leading bevel and a deeper rear face.
 const roof=shape.map((v,i)=>i%2?v*.75-1.6:v*.79);
 for(let i=0;i<shape.length;i+=2){
  const j=(i+2)%shape.length,dx=shape[j]-shape[i],dy=shape[j+1]-shape[i+1];
  const light=(dx-dy*.75)/Math.hypot(dx,dy);
  poly(light>.55?'#ebffff62':light>0?'#b2e7ef34':light<-.85?'#05162e72':'#06192c48',
    shape[i],shape[i+1],shape[j],shape[j+1],roof[j],roof[j+1],roof[i],roof[i+1])
 }
 poly(tone,...roof);
 line(roof.at(-2),roof.at(-1),roof[0],roof[1],'#eaffff6b',1.5);
 c.restore();
 if(extension){
  c.save();c.translate(0,tip);muzzlePart(k,moduleRank(extension),tier);c.restore()
 }
}
const towerLights=['#64d6ae','#82cde6','#ef8b70','#c096e4'];
const mountMetals={
 kh_bronze:['#fff1c4','#d49a5c','#82432c','#603727','#9a6b49'],
 kh_gold:['#fffbd0','#ffce52','#b46514','#744116','#bf8b2d'],
 steel:['#edf5ed','#9eb4bf','#435769','#415466','#506574']
};
function towerBase(radius,finish=activeFinish()){
 // Grow the footprint while keeping the rim width and shading constant.
 oval(0,3,radius+2,radius+1,'#10231e66');
 oval(0,1.7,radius,radius,'#0c1927');
 const steel=c.createRadialGradient(-radius*.42,-radius*.56,1,0,0,radius);
 const metal=mountMetals[finish]||mountMetals.steel;
 steel.addColorStop(0,metal[0]);steel.addColorStop(.56,metal[1]);steel.addColorStop(1,metal[2]);
 oval(0,0,radius-2.5,radius-2.5,metal[3]);
 oval(0,-1,radius-3,radius-3,steel);
 if(finish==='kh_gold')ring(0,0,radius-2.5,'#ffe69a',1);
 oval(0,0,radius-5,radius-5,'#1b2c3e');
 oval(0,1.6,radius-6,radius-6,'#344a58');
 oval(1,3,radius-9,radius-9,'#172a37');oval(-1,0,radius-10,radius-10,metal[4]);
 if(finish==='kh_gold')ring(0,0,radius-8,'#f0b54b',1.6)
}
function towerCore(k,level,color){
 const heavy=level===3,ink='#112635';
 if(k===0){
  // Armoured hatch over the feed. Tier III has a raised central cooling spine.
  if(heavy){
   armorPlate(0,-3,19,26,5,'#197a60','#7ad6b0');
   for(let i=0;i<3;i++)rect(-5,-10+5*i,10,2.8,'#113d3e');
   poly(color,-6,4,0,6,6,4,0,10)
  }else{
   armorPlate(0,3,19,15,4,'#1e785c','#8ce1ba');
   rect(-5,0,10,4,ink);rect(-4,0,8,2,color)
  }
 }else if(k===1){
  const r=heavy?12:8;
  c.save();c.translate(0,heavy?0:2);
  poly(ink,0,-r-2,r,0,0,r+2,-r,0);
  poly('#5dc0e1',0,-r+1,r-3,0,0,r-1,3-r,0);
  poly('#caf1ff',0,1-r,0,r-1,3-r,0);
  if(heavy){
   poly('#287bb8',3-r,0,0,4,r-3,0,0,r-1);
   poly('#f1ffff',0,-6,4,0,0,5,-4,0)
  }
  c.restore()
 }else if(k===2){
  if(heavy){
   armorPlate(0,2,26,20,6,'#a33c30','#ec906f');
   oval(0,2,8,8,ink);oval(0,2,5.8,5.8,'#ec8055');oval(-1,1,3.6,3.6,'#ffca86');
  }else{
   oval(0,3,8,8,ink);oval(0,3,5.6,5.6,'#943530');
   oval(-.6,2,4.6,4.6,color);oval(-2,.5,2,2,'#f4c2a3')
  }
 }else{
  const w=heavy?10:7;
  poly(ink,-w,9,w,9,w-3,15,3-w,15);
  rect(3-w,10.5,2*w-6,2,color)
 }
}
// A single component drawing is shared by its research tile and the rotating turret.
const partNames=[
 ['Refleks nişangâh','Şarjör','Soğutmalı namlu'],
 ['Kristal mercek','Enerji hücresi','Çift buz namlusu'],
 ['Top dürbünü','Yükleyici','Şarapnel namlusu'],
 ['Güdüm radarı','Besleme ünitesi','Füze kızağı']
];
const kits=new Map();
function towerKit(k,level){
 const rack=racks[k],row=weaponPicks[k],id=3*k+level;
 const cached=kits.get(id);
 if(cached&&cached.row===row&&cached.rack===rack)return cached;
 const modules=[0,0,0];
 row.forEach((token,i)=>{
  const rank=slotRank(k,i);
  if(rank<=level)modules[researchKeys.indexOf(researchKey(k,statKey(k,token,i,false)))]|=1<<(rank-1)
 });
 const kit={row,rack,modules,bonuses:partsFor(k,level)};
 kits.set(id,kit);return kit
}
// The lens faces forward (-y) in the same frame as the barrel.
function drawOptic(k,rank){
 const ink='#101e2d',steel='#566e80',rim='#b8cfda',glass='#207c98';
 const n=rank-1;
 if(k===3){
  // Recessed guidance display on the bridge between the launch rails.
  oval(0,1,10,10,ink);oval(0,-.5,8,8,rim);
  oval(0,0,7,7,'#263556');
  poly('#a185cc',0,0,-2,-6,2,-6,5,-4,6,-1);
  if(n)ring(0,0,4,'#bda6ef',1);
  oval(-2,2,1.8,1.8,'#e4fcff')
 }else if(k===1){
  armorPlate(0,0,17,20,5,steel,rim);
  outlined('#2981ad',0,-10,8,0,0,10,-8,0);
  poly('#98eeff',0,-8,5,0,0,6,-5,0);
  poly('#eefeff',0,-8,0,2,-5,0)
 }else{
  // Short reflex hood or longer telescopic tube with a separate eyepiece.
  const scope=k===2,w=scope?9:10;
  if(scope){
   rect(-6,-3,12,13,ink);rect(-3,-2,6,10,steel);rect(-3,0,2,7,rim);
   rect(-7,5,14,6,ink);rect(-5,7,10,2,'#ed9a6f')
  }
  const y=scope?-4:0;
  armorPlate(0,y,2*w,14,4,steel,rim);
  rect(2-w,y-4,2*w-4,9,ink);
  rect(3.5-w,y-3,2*w-7,6.5,glass);
  rect(3.5-w,y-3,2*w-7,2.5,'#a6f1fb');
  if(!scope)oval(0,1.5,2,2,'#ffae62')
 }
 if(n){
  for(const d of [-1,1]){
   rect(d*10-2,-4,4,9,ink);rect(d*10-1,-2,2,5,rim)
  }
  if(n===2){
   const y=k===2?-3:0;
   line(-4,y,4,y,'#f7ffff',1.2);line(0,y-4,0,y+4,'#f7ffff',1.2)
  }
 }
}
function drawModule(k,index,rank){
 const edge='#cbdae1',accent=['#e8b764','#8adff5','#f1996e','#c39ce7'][k];
 const n=rank-1;
 c.save();c.lineJoin='round';c.lineCap='round';
 if(index===0){
  drawOptic(k,rank)
 }else if(index===1){
  const w=10+n;
  outlined('#445768',-w,-5,w,-5,w,4,w-3,7,3-w,7,-w,4);
  for(let j=0;j<rank+2;j++){
   const x=(j-(rank+1)/2)*4.2;
   if(k===0||k===2){
    poly(accent,x-1.65,4,x-1.65,-2,x,-5,x+1.65,-2,x+1.65,4);
    rect(x-1.65,2,3.3,1.7,'#f6dc9c')
   }else{
    rect(x-1.4,-3,2.8,7,accent);rect(x-1.4,-3,2.8,2,edge)
   }
  }
 }else{
  c.translate(0,-[7,6,5,9][k]);muzzlePart(k,rank)
 }
 c.restore()
}
// Seat each optic on the receiver or the bridge, clear of the side assemblies.
const opticMountY=[[-2,-9,-15],[-6,-14,-18],[-4,-10,-12],[5,4,1]];
function drawKit(k,level,modules){
 for(let i=0;i<2;i++){
  const mask=modules[i];if(!mask)continue;
  const rank=moduleRank(mask);
  c.save();
  c.translate(0,i===0?opticMountY[k][level-1]:k===3?17:14);
  const scale=(i===0&&k===3?.46:.56)+(moduleCount(mask)-1)*.04;
  c.scale(scale,scale);
  drawModule(k,i,rank);
  c.restore()
 }
}
function partImage(k,index,rank){
 const key='part-'+k+'-'+index+'-'+rank;
 if(!emblems.has(key)){
  const old=c,canvas=document.createElement('canvas');
  canvas.width=120;canvas.height=88;c=canvas.getContext('2d');
  try{
   c.translate(60,44);const scale=index===1?4:index===2?[5.5,3.6,3.4,3][k]:3.6;
   c.scale(scale,scale);drawModule(k,index,rank);
   emblems.set(key,canvas.toDataURL())
  }finally{c=old}
 }
 return '<img class="component" alt="" src="'+emblems.get(key)+'">'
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
// The badge stays inside the same corner of its 60 px cell at every rank.
// Keep the metal backing below all guns and only the fine insignia above them.
const rankX=-23.25,rankY=24;
function rankPlate(){
 c.save();c.translate(rankX,rankY);
 poly('#091522',-6.75,-5.7,6.75,-5.7,6.75,3.6,4,6,-4,6,-6.75,3.6);
 poly('#1c3040',-5.6,-4.7,5.6,-4.7,5.6,3,3.5,4.7,-3.5,4.7,-5.6,3);
 rect(-5.6,-4.7,11.2,.85,'#526677');
 c.restore()
}
function fieldRank(pad,level,x,y){
 const age=time-rankUpAt.get(pad);
 const glow=age>=0&&age<.36?Math.sin(Math.PI*age/.36):0;
 c.save();c.translate(x+rankX,y+rankY);
 c.lineJoin='round';c.lineCap='round';
 for(let i=0;i<level;i++){
  const row=(level-1-2*i)*1.45,lit=i===level-1?glow:0;
  c.beginPath();c.moveTo(-4.4,row+1);c.lineTo(0,row-.85);c.lineTo(4.4,row+1);
  c.strokeStyle='#08131e75';c.lineWidth=2.55;c.stroke();
  if(lit){c.shadowColor='#ffce64';c.shadowBlur=4*lit}
  c.strokeStyle=lit>.35?'#fff1ac':'#efc164ce';c.lineWidth=1.55;c.stroke()
 }
 c.restore()
}
function towerMount(level,x,y,focus,pad){
 const radius=pad?fieldBase[level-1]:26+4*(level-1);
 c.save();c.translate(x,y);
 towerBase(radius);
 if(pad?.boost)boostStar(26,-26,7);
 if(focus)ring(0,0,pad?buildRadius:radius+3,'#b5fff5',2);
 if(pad)rankPlate();
 else if(pad===null)drawRank(level,0,radius+2,Infinity);
 c.restore()
}
function fieldTowers(sites,selection){
 for(const p of sites){
  if(p.type<0)continue;
  if(p.water)oval(p.x,p.y,28,28,'#435562');
  towerMount(p.level,p.x,p.y,p===selection,p)
 }
 for(const p of sites)if(p.type>=0)turret(p.type,p.level,p.x,p.y,p.angle,p)
 for(const p of sites)if(p.type>=0)fieldRank(p,p.level,p.x,p.y)
}
function paintTower(k,level,x,y,angle=0,focus=false,pad=null,preview=null){
 towerMount(level,x,y,focus,pad);
 turret(k,level,x,y,angle,pad,preview)
 if(pad)fieldRank(pad,level,x,y)
}
const previewGun=[.84,.98,1.11];
function turret(k,level,x,y,angle,pad,preview=null){
 const modules=pad?towerKit(k,level).modules:preview;
 const color=towerLights[k],metal=['','#a5bccb','#aac1cf','#b3c9d5'][level];
 const size=(pad?fieldGun:previewGun)[level-1];
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
 const shot=pad&&!reduced?firing.get(pad):null;
 const age=shot?time-shot.at:Infinity;
 if(age>=0&&age<.28){
  const u=age/[(shot.burst??72)/1000,.2,.28,.135][k];
  if(u<1){
   const kick=Math.sin(Math.PI*Math.sqrt(u))*(1-u)*[5,5,11,6][k];
   c.translate(0,kick);
   if(k===3)c.rotate(shot.side*kick*.018)
  }
 }
 const extension=modules?.[2]??0,tip=towerTip(k,level-1,extension);
 // Seat the new side assemblies without moving the muzzle, aim or rank badge.
 const since=pad&&!reduced?time-rankUpAt.get(pad):Infinity;
 const travel=since>=0&&since<.3?5*(1-since/.3)**2:0;
 if(k===3)barbarosLauncher(level-1,tip,extension,shot,travel);
 else towerShell(k,level,metal,tip,extension,travel);
 if(level>1)towerCore(k,level,color);
 if(modules)drawKit(k,level,modules);
 if(age>=0&&age<.16)drawDischarge(k,level,age,shot.side,tip);
 c.restore()
}
const emblems=new Map();
function emblem(k,isUnit=false,level=1,modules=null){
 if(!atlas)return '';
 const key=isUnit?'unit'+k:'tower'+activeFinish()+level+'-'+k+(modules?'-'+modules.join('.'):'');
 if(!emblems.has(key)){
  const old=c,icon=document.createElement('canvas');icon.width=icon.height=isUnit?112:224;
  c=icon.getContext('2d');
  // Treat the longest fitted barrel as the frame limit, even before it is selected.
  const pivot=modules?130:[114,120,130][level-1];
  if(isUnit)c.translate(56,56);else c.translate(112,pivot);
  if(isUnit){const zoom=boss(k)?1.61:infantry(k)?2.33:airborne(k)?2.05:1.93;c.scale(zoom,zoom);unitArt(k,0,0,-Math.PI/4)}
  else{
   const size=[3,2.72,2.42][level-1],mask=modules?(1<<level)-1:0;
   const tip=-towerTip(k,level-1,mask)*previewGun[level-1];
   const scale=Math.min(size,(pivot-5)/tip);
   c.scale(scale,scale);paintTower(k,level,0,0,0,false,false,modules)
  }
  c=old;emblems.set(key,icon.toDataURL())
 }
 return '<img class="gem emblem" alt="" src="'+emblems.get(key)+'">'
}
function towerPreview(p){
 const box=$('ranks');
 box.hidden=!p||p.type<0;
 if(box.hidden)return;
 const names=[];
 box.innerHTML=weaponClasses[p.type].map(group=>{
  const [name,,members]=unitClasses[group],bonus=classBonus(p.type,group);
  const [style,arrow,label]=bonus>0?['good','up','Güçlü']:bonus<0?['bad','down','Zayıf']:['even','shield','Normal'];
  names.push(label+' · '+name);
  return '<span class="versus '+style+'"><b>'+icon(arrow)+(bonus?'%15':'Şahi')+'</b>'+
   emblem(members[0],true)+'<span>'+name+'</span></span>'
 }).join('');
 box.setAttribute('aria-label',names.join('. '))
}
// Thin ice tiles anchor frozen units without obscuring their outline or health.
function iceFooting(x,y,r){
 c.save();c.translate(x,y);
 const size=r+4;
 const growth=reduced?1:Math.min(1,(3-freeze)*6);
 c.scale(size/26,size/26);
 c.globalAlpha*=reduced?1:Math.min(1,freeze*5);
 poly('#183a50be',-25,-10,-11,-25,11,-25,25,-10,25,12,10,27,-10,27,-25,12);
 poly('#87bfd4b8',-24,-9,-10,-23,10,-23,24,-9,24,10,10,24,-10,24,-24,10);
 for(let i=0;i<8;i++){
  c.rotate(Math.PI/4);
  const l=21+(i%2?7:4)*growth;
  poly('#4985a0',-8,19,1,l,8,20,0,16);
  poly('#cce8ea',-8,19,1,l,0,16);
  line(-9,23,6,23,'#e3f8fd',1.65)
 }
 c.restore()
}
// The frost layer spans the viewport and follows the simulation clock, including pause.
function glacialOverlay(){
 if(!atlas)return;
 const veil=$('iceVeil');
 if(!freeze){if(!veil.hidden)veil.hidden=true;return}
 const canvas=$('iceArt'),timer=$('iceTimer');
 const age=Math.max(0,3-freeze),fade=reduced?1:Math.min(1,.18+age*5,freeze*3.8);
 if(veil.hidden)veil.hidden=false;
 veil.style.opacity=fade;
 const seconds=Math.ceil(freeze);
 if(timer.shown!==seconds){timer.innerHTML=icon('chill')+'<span>'+seconds+'</span>';timer.shown=seconds}
 timer.style.setProperty('--remaining',reduced?seconds/3:freeze/3);
 const main=c;
 c=canvas.getContext('2d');
 const w=canvas.width,h=canvas.height;
 c.clearRect(0,0,w,h);
 c.save();
 const grow=reduced?1:Math.min(1,.2+age*2.6,freeze*3);
 // Two broken bands of faceted ice. Vary the teeth rather than repeating a sprite.
 function rim(length,side,seed){
  // Use a stable pattern so nearby crystals grow together without flicker.
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let x=0;x<length;){
   const width=h*(.017+.05*rand()),z=x+width;
   const edge=Math.pow(Math.abs(2*x/length-1),4),v=rand();
   const group=.5+.5*Math.sin(x/h*15+side);
   const y=h*(.003+(.011+.025*group)*v*v+.055*edge*v)*grow*side;
   const tip=x+width*(.14+.72*rand());
   poly('#41779288',x-1,0,tip,1.16*y,z+1,0);
   poly('#94c4d39a',x,0,tip,y,z,0);
   poly('#d0ebeeb0',x,0,tip,y,tip-.12*width,0);
   if(v>.76)line(tip,y,z,0,'#d2f0edbb',h*.0024);
   x=z
  }
 }
 rim(w,1,31);c.translate(0,h);rim(w,-1,12);
 c.rotate(-Math.PI/2);rim(h,1,9);c.translate(0,w);rim(h,-1,27);
 c.restore();
 if(!reduced){
  if(age<.56){
   const u=age/.56,r=Math.hypot(w,h)*.5*(1-(1-u)**2);
   const front=c.createRadialGradient(w/2,h/2,Math.max(0,r-h*.17),w/2,h/2,r+h*.02);
   front.addColorStop(0,'#8cbcd400');front.addColorStop(.79,'#86cce838');
   front.addColorStop(.89,'#ddf8f96b');front.addColorStop(1,'#d1f3ff00');
   c.save();c.globalAlpha=1-u*u;rect(0,0,w,h,front);c.restore()
  }
  for(let i=0;i<36;i++){
   const x=((.618*i+.05+age*.018)%1)*w+Math.sin(i+age*2)*h*.016;
   const y=(.371*i+age*(.067+.024*(i%3)))%1*h;
   const r=h*(.0016+.0013*(i%3));
   c.save();c.globalAlpha=.48+.26*Math.sin(i+age*3);
   poly('#dcf4fa',x-r,y,x,y-r*1.45,x+r,y,x,y+r*1.45);
   c.restore()
  }
 }
 c=main
}
// A single transparent stencil is reused until construction or sale.
function makeNightMask(sites){
 const layer=document.createElement('canvas');layer.width=boardWidth();layer.height=600;
 const g=layer.getContext('2d');
 g.fillStyle='#030d346d';g.fillRect(0,0,layer.width,600);
 g.globalCompositeOperation='destination-out';
 for(const [x,y] of pathLights()){
  const glow=g.createRadialGradient(x,y,6,x,y,38);
  glow.addColorStop(0,'#000');glow.addColorStop(1,'#0000');
  g.fillStyle=glow;g.fillRect(x-38,y-38,76,76)
 }
 for(const p of sites)if(p.type>=0||p.boost){
  const light=g.createRadialGradient(p.x,p.y,18,p.x,p.y,p.type<0?54:147);
  light.addColorStop(0,'#000');light.addColorStop(.42,'#000e');
  light.addColorStop(.78,'#0004');light.addColorStop(1,'#0000');
  g.fillStyle=light;g.fillRect(p.x-147,p.y-147,294,294)
 }
 return layer
}
function paintRunLighting(run){
 if(!nightStage(map))return;
 const sites=savedSites(run).map((p,i)=>({...p,type:types[run?.pads?.[i]?.type]?run.pads[i].type:-1}));
 c.drawImage(makeNightMask(sites),0,0)
}
function drawUnitLayer(opening,paint){
 for(const e of enemies){
  if(e.d<length-70){paint(e);continue}
  const door=path.at(-1),a=garageAngle();
  c.save();c.translate(door.x,door.y);c.rotate(a);
  c.beginPath();c.rect(-1200,-1200,1172+opening*22,2400);c.clip();
  c.rotate(-a);c.translate(-door.x,-door.y);
  c.globalAlpha=Math.min(1,Math.max(0,(length-e.d)/18));paint(e);c.restore()
 }
}
function draw(){
 if(framedTerrain!==back)fitTerrain();
 c.drawImage(back,0,0,boardWidth(),600);drawRemains();drawResources();
 if(nightStage(map)){
  nightMask??=makeNightMask(pads);
  c.drawImage(nightMask,0,0)
 }
 if(guideTarget?.h>0&&active&&canTargetResource(guideTarget)){
  const {x,y}=guideTarget;
  ring(x,y,37,'#352514',6);ring(x,y,37,'#ffe183',3);
  const y0=y-44+(reduced?0:Math.sin(time*5)*3);
  outlined('#ffe183',x-11,y0-7,x+11,y0-7,x,y0+4)
 }
 if(markedCell){
  c.save();c.translate(markedCell.x,markedCell.y);
  rect(-28,-28,56,56,'#b7ffe530');
  for(let j=0;j<4;j++){
   c.rotate(Math.PI/2);
   for(const [tone,w] of [['#1a3333a0',6],['#dbfff2',3]]){
    line(10,26,26,26,tone,w);line(26,26,26,10,tone,w)
   }
  }
  if(!markedCell.boost){
   rect(-8,-2,16,4,'#e7fff3');rect(-2,-8,4,16,'#e7fff3')
  }
  c.restore()
 }
 if(!over)entrySigns(active?gates[0]:(wave+1)%2);
 const view=selected?.type>=0?selected:buildPreview();
 if(view){
 let {x,y}=view,r=stats(view).radius;oval(x,y,r,r,'#a2efff24');c.strokeStyle='#cefaff';c.lineWidth=2;c.stroke()
 }
 if(selected?.type===-1){
  const {x,y}=selected;
  oval(x,y,buildRadius,buildRadius,'#60efd749');
  ring(x,y,buildRadius-1,'#163e3c85',4);
  if(view){
   c.save();c.globalAlpha=.82;
   paintTower(view.type,1,x,y,initialAim(view),false,view);
   c.restore()
  }
  ring(x,y,buildRadius,'#c0ffe8',2.8)
 }
 fieldTowers(pads,selected);
 for(const p of pads){
  const hot=p===lavaPad()&&waveTime<10,locked=closedPad(p);
  if(!hot&&!(p.jam>0))continue;
  const color=hot?'#ff9c49':'#f3afff';
  ring(p.x,p.y,36,color,4);
  if(locked||p.jam>0)oval(p.x,p.y,33,33,'#221427b0');
  badge(p.x,p.y,hot?(locked?'Lav ':'! ')+Math.ceil((locked?10:4)-waveTime):'× '+Math.ceil(p.jam),color)
 }
 const distance=length-enemies.reduce((d,e)=>Math.max(d,e.d),-Infinity);
 const opening=reduced?0:Math.max(0,Math.min(1,(120-distance)/65));
 drawTracks();drawPressure();

 drawFallenHealth();
 drawUnitLayer(opening,drawUnit);
 drawSalvo();drawContacts();
 drawUnitLayer(opening,drawHealth);
 garageDoor(opening,distance<120);
 for(const s of shots)paintShot(s);
 feedback();
 glacialOverlay();paintLocator();
}
let last=null,pendingFrame=false,needsDraw=true;
function invalidate(repaint=true){
 if(repaint)needsDraw=true;
 if(home||pendingFrame)return;
 pendingFrame=true;
 requestAnimationFrame(frame)
}
function frame(now){
 pendingFrame=false;
 if(home){last=null;return}
 const dt=last===null?0:Math.min(.1,(now-last)/1000);
 last=now;
 const encounter=$('encounter');
 if(!paused&&!over&&!encounter?.open){
  for(let i=0;i<speed*4&&!over;i++){
   // Stop before dequeuing the new unit. A reload can resume from the same gate.
   if(active&&queue.length&&timer<=dt/4&&typeof introduceUnit==='function'&&introduceUnit(queue[0]))break;
   tick(dt/4)
  }
  if(active)updateScore();
  if(inProgress()&&(saveTime+=dt)>=2)save()
 }
 // A countdown by itself only updates the button, not the canvas.
 if(needsDraw){needsDraw=false;draw()}
 const motion=combatRunning()||contacts.length||sparks.length||tracks.length||remains.length;
 if(!encounter?.open&&!paused&&!over&&(motion||nextWaveIn>0))invalidate(!!motion);
 else last=null
}
// Icons are for sight; the sentence is announced to screen readers.
function receipt(label,ms=1550,html=''){
 const node=$('receipt');node.textContent=label;
 if(html)node.innerHTML='<span class="toast" aria-hidden="true">'+html+'</span><span class="spoken">'+label+'</span>';
 if(!home){
  const box=gameBox($('game'));
  node.style.left=box.left+box.width*.5+'px';
  node.style.maxWidth=box.width+'px'
 }else{node.style.left='';node.style.maxWidth=''}
 if(!node.animate)return;
 node.getAnimations().forEach(a=>a.cancel());
 if(reduced){node.animate([{opacity:1},{opacity:1}],{duration:ms});return}
 node.animate([{opacity:1,transform:'translate(-50%,4px)'},{opacity:1,offset:.75,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,0)'}],{duration:ms})
}
// UI motion is event-driven. Leave the layout and the canvas hit map untouched.
function animateUI(node,frames,ms=300,delay=0){
 if(reduced||!node?.animate||node.getAnimations().length>5)return;
 node.animate(frames,{duration:ms,delay,easing:'ease-out'})
}
// Keep the warning anchored to the viewport even when the gate is offscreen.
function showBreach(){
 const shade=$('breachShade');
 if(!shade?.animate)return;
 const running=shade.getAnimations()[0];
 if(running){
  // Refresh a single pulse without flashing the screen between hits.
  running.currentTime=Math.min(running.currentTime,110);
  return
 }
 const peak=reduced?.38:1;
 shade.animate([{opacity:0},{opacity:peak,offset:.12},{opacity:peak,offset:.23,easing:'ease-out'},{opacity:0}],620)
}
function glint(node,color='#ffda76'){
 animateUI(node,[{filter:'brightness(1.55)',textShadow:'0 0 10px '+color},{filter:'brightness(1)',textShadow:'none'}],380)
}
function cascade(node){
 if(reduced||!node?.animate)return;
 Array.from(node.children).forEach((el,i)=>!el.disabled&&animateUI(el,[
  {opacity:.58,filter:'brightness(1.45)'},{opacity:1,filter:'brightness(1)'}
 ],240,Math.min(9,i)*18))
}
function collectGold(site){
 if(reduced||!field.animate||home)return;
 const area=gameBox(field),bank=gameBox($('gold'));
 const x=area.left+area.width*site.x/boardWidth(),y=area.top+area.height*site.y/600;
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
 const box=gameBox(node);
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
 const go=$('go'),ice=$('spell'),gun=$('barrage');
 if(!go.classList)return;
 const prev=lastStats;
 go.classList.toggle('running',active&&!earlyBonus());
 go.style.setProperty('--fill',active?Math.max(0,100-100*(queue.length+enemies.length)/Math.max(1,roster(wave).length))+'%':'0%');
 gun.classList.toggle('charging',salvoWait>0);
 gun.style.setProperty('--fill',100*(1-salvoWait/salvoDelay)+'%');
 ice.classList.toggle('charging',active&&cool>0);
 ice.style.setProperty('--fill',100*(1-cool/(25-2*levels[3]))+'%');
 $('speed').setAttribute('aria-pressed',String(speed===2));
 const compact=paused&&(selected||markedCell||$('veil').classList.contains('compact'));
 $('veil').className=over?(hp?'victory':'defeat'):paused?(compact?'paused compact':'paused'):'';
 $('pause').setAttribute('aria-pressed',String(paused));
 if(prev){
  if(prev.coins!==coins)glint($('gold'),coins>prev.coins?'#ffce4e':'#f39166');
  if(prev.hp>hp){
   glint($('life'),'#ff5040');
  }
  if(prev.wave!==wave)glint($('wave'),'#68dfff');
  if(prev.salvoWait>0&&!salvoWait&&active)glint(gun,'#ffbe72');
  if(prev.cool>0&&cool<=0&&active)glint(ice,'#82edff');
  if(prev.active&&!active&&!over){glint(go);shower($('gold'),7)}
 }
 lastStats={coins,hp,wave,cool,salvoWait,active}
}
function setupFullscreen(){
 const root=document.documentElement,help=$('screenHelp');
 const controls=[$('full'),$('expand'),$('titleFull')];
 const appleTouch=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const installed=navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
 function current(){return document.fullscreenElement||document.webkitFullscreenElement}
 function sync(){
  const on=!!current(),label=on?'Tam ekrandan çık':'Tam ekran';
  for(const button of controls){
   button.title=label;
   button.setAttribute('aria-label',label);
   button.setAttribute('aria-pressed',String(on))
  }
  $('expand').innerHTML=icon('full')
 }
 function showHelp(){
  if(help.open)return;
  const resume=!home&&inProgress()&&!paused;
  if(resume)$('pause').click();
  $('screenHint').textContent=current()?'Tam ekrandan çıkmak için tarayıcının çıkış düğmesini kullan.':
   installed?'Oyun zaten uygulama görünümünde açık.':
   appleTouch?'Safari’de Paylaş → Ana Ekrana Ekle’yi seç. Web Uygulaması Olarak Aç’ı etkinleştirip oyunu ana ekrandan başlat.':
   'Tarayıcı tam ekrana izin vermedi. Bağlantıyı doğrudan tarayıcıda açıp yeniden dene.';
  help.onclose=()=>{if(resume&&paused&&inProgress()&&!home&&!document.hidden)$('pause').click()};
  help.showModal()
 }
 async function toggle(automatic=false){
  try{
   if(current()){
    if(document.exitFullscreen)await document.exitFullscreen();
    else await document.webkitExitFullscreen()
   }else{
    if(root.requestFullscreen&&document.fullscreenEnabled!==false)await root.requestFullscreen({navigationUI:'hide'});
    else if(root.webkitRequestFullscreen&&document.webkitFullscreenEnabled!==false)await root.webkitRequestFullscreen();
    else return automatic?undefined:showHelp();
    // The orientation lock is optional, even when fullscreen succeeds.
    if(matchMedia('(pointer:coarse)').matches){
     try{await screen.orientation?.lock?.('landscape')}catch{}
    }
   }
  }catch{if(!automatic)showHelp()}
 }
 for(const button of controls)button.onclick=()=>{attempted=true;toggle()};
 // Ask inside the original gesture, before the shutter transition replays the click.
 // Honour a manual exit for the rest of this visit.
 let attempted=installed||!!current();
 document.addEventListener('click',e=>{
  if(!e.isTrusted||attempted||!e.target.closest)return;
  const button=e.target.closest('#launch,#confirmFresh');
  if(!button||button.disabled||button.id==='launch'&&needsTraining(picked))return;
  attempted=true;
  if(!current())toggle(true)
 },true);
 for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,sync);

 sync()
}
function dismissOnBackdrop(dialog){
 // The backdrop and the panel padding both target the dialog.
 function onBackdrop(e){
  if(e.target!==dialog)return false;
  const r=dialog.getBoundingClientRect();
  return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
 }
 let backdropPress=false;
 dialog.addEventListener('pointerdown',e=>{backdropPress=e.isPrimary&&e.button===0&&onBackdrop(e)});
 dialog.addEventListener('pointercancel',()=>{backdropPress=false});
 dialog.addEventListener('click',e=>{
  if(backdropPress&&onBackdrop(e))dialog.close();
  backdropPress=false
 });
}
// Size the backing store before the first frame, even before ResizeObserver runs.
function sizeField(){
 const w=gameBox(field).width;
 if(!w)return false;
 const unit=wideField()?3:8,limit=wideField()?3600:2400;
 const width=Math.min(limit,unit*Math.round(w*(window.devicePixelRatio||1)/unit));
 const height=width*600/boardWidth();
 if(width===field.width&&height===field.height)return false;
 field.width=width;field.height=height;
 ctx.setTransform(width/boardWidth(),0,0,height/600,0,0);ctx.lineCap='round';
 ctx.imageSmoothingQuality='high';
 return true
}
function setupDisplay(){
 if(typeof window==='undefined')return;
 if(window.ResizeObserver){
  const fit=new ResizeObserver(()=>{
   fitTerrain();
   if(!home&&(sizeField()||freeze))invalidate()
  });
  fit.observe(field);fit.observe($('game'))
 }
 document.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b||b.disabled)return;
  if(!reduced&&event.isTrusted){
   const box=gameBox(b);
   const point=gamePoint(event);
   const x=event.detail?point.x-box.left:box.width/2,y=event.detail?point.y-box.top:box.height/2;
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
  if(['full','expand','reset','keepRun'].includes(b.id))effect('tap')
 },true);
 const dialog=$('options');
 let resume=false;
 $('settings').onclick=()=>{
  resume=inProgress()&&!paused;
  if(resume)$('pause').click();
  if(typeof paintMixer==='function')paintMixer();
  dialog.showModal()
 };
 dialog.onclose=()=>{if(resume&&paused&&inProgress()&&!document.hidden)$('pause').click();resume=false};
 $('dismiss').onclick=()=>dialog.close();
 dismissOnBackdrop(dialog);
 dismissOnBackdrop($('weaponTree'));
 dismissOnBackdrop($('perkDialog'));

 setupCamera();setupFullscreen();
 matchMedia('(max-width:660px) and (max-height:660px)').addEventListener('change',syncStageOptions);
 portraitView.addEventListener('change',invalidate);
}
function setupTitle(){
 const screen=$('titleScreen'),settings=$('titleSettings'),back=$('titleBack');
 if(!screen)return;
 function toggleTitle(on){
  screen.hidden=!on;
  $('home').hidden=on;
 }
 $('begin').disabled=false;
 $('begin').onclick=()=>{
  if(screen.hidden)return;
  toggleTitle(false);effect('page');
  $('tab'+page).focus({preventScroll:true})
 };
 back.onclick=()=>{toggleTitle(true);effect('back')};
 back.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();back.click()}};
 $('titleGear').onclick=()=>{settings.showModal();effect('page')};
 $('titleSound').onclick=toggleAudio;
 $('titleMusic').onclick=()=>$('music').click();
 dismissOnBackdrop(settings);
 toggleTitle(true)
}
function boot(){
 setupDisplay();
 field.width=1920;field.height=1200;ctx.scale(2,2);
 setupAudio();
 if(typeof location!=='undefined'&&location.hash==='#demo'){
  $('titleScreen').hidden=true;home=false;$('game').hidden=false;$('home').hidden=true;start();
  for(let [id,type] of [[0,0],[2,1],[4,2],[6,3]])Object.assign(pads[id],{type,level:1,spent:types[type][2],delay:0,angle:0});
  if(typeof positionWheel==='function'){$('shutters').hidden=true;positionWheel()}
  demo=true;coins=65;wave=3;$('go').click();
  for(let i=0;i<510;i++)tick(1/60);
  draw()
 }else{
  setupMenu();
  if(typeof window!=='undefined'){
   setupTitle();
   if(typeof setupSteel==='function')setupSteel();
   if(orhunTrial){
    $('titleScreen').hidden=true;
    enter(0)
   }
  }
 }
 invalidate()
}
if(atlas){
 atlas.onload=boot;
 atlas.onerror=()=>{$('notice').textContent='Görseller yüklenemedi.'};
 atlas.src='Tilesheet/towerDefense_tilesheet@2.png'
}else boot();


