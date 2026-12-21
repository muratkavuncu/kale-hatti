// Campaign navigation and the steel command console.
let workshop=false,family=0,trackIndex=0,rankIndex=0;
const pins=[[10,54],[19,40],[27,24],[32,48],[23,67],[15,81],[33,72],[43,54],[48,27],[55,53],[61,24],[63.5,49],[77,27],[86,33],[94,49],[83,57],[82,81],[64,77],[55,82],[46,87]];
// The campaign trail shares its coordinates with the mission pins.
const waypoints=[[12,41],[25,39],[35,27],[31,66],[16,69],[25,88],[40,70],[43,36],[56,31],[55,33],[67,31],[68,29],[82,20],[94,36],[91,62],[80,69],[72,87],[58,75],[50,92]];
function drawCampaignRoute(){
 const limit=lastUnlocked();
 $('marchRoute').innerHTML=pins.slice(1).map(([x,y],i)=>{
  const [a,b]=pins[i],[u,v]=waypoints[i];
  const path='M'+a+' '+b+' Q'+u+' '+v+' '+x+' '+y;
  const stage=i>=limit?'future':best(i+1)?'passed':'current';
  return '<g class="'+stage+'"><path class="bed" d="'+path+'"/><path class="trail" d="'+path+'"/></g>'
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
   b.style.left=pins[i][0]+'%';b.style.top=pins[i][1]+'%';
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
 const market=$('market'),buyFinish=$('getBronze');
 function drawMarket(){
  $('marketBalance').innerHTML=chip('akce',akce+' Akçe');
  buyFinish.disabled=bronze==='locked'&&akce<bronzePrice;
  buyFinish.innerHTML=bronze==='locked'?chip('akce',bronzePrice+' Akçe'):bronze==='on'?'Çıkar':'Kuşan';
  const previous=c;
  c=$('finishPreview').getContext('2d');
  c.save();
  try{
   c.clearRect(0,0,200,180);c.translate(100,99);c.scale(2.6,2.6);
   towerBase(28,true);turret(0,2,0,0,.54,null)
  }finally{c.restore();c=previous}
 }
 $('treasury').onclick=()=>{drawMarket();market.showModal();effect('page')};
 buyFinish.onclick=()=>{
  if(!switchBronze()){effect('deny');buyFinish.textContent='Kaydedilemedi';return}
  drawMarket();syncWallet(starsTotal()-starsUsed());effect(bronze==='on'?'perk':'switch')
 };
 market.addEventListener('close',()=>effect('back'));
 // Only the bundled game has a native channel. No advertising scripts on the web.
 const ads=window.KaleAds;
 if(ads){
  const offer=$('videoOffer'),watch=offer.querySelector('button'),status=offer.querySelector('small');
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
   if(waiting)return;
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
