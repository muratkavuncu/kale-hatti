// Campaign navigation and the steel command console.
let workshop=false,family=0,trackIndex=0,rankIndex=0,drilling=false;
const pins=[[10,54],[19,40],[27,24],[32,49],[23,67],[15,81],[35,81],[43,54],[48,27],[55,53],[61,24],[68,49],[77,27],[86,33],[94,49],[83,63],[75,79],[64,77],[55,82],[46,87]];
function briefing(){
 const m=$('mission');
 $('missionTitle').textContent='Görev '+(picked+1);
 $('medals').innerHTML=[1,2,3].map(n=>'<span class="'+(best(picked)>=n?'won':'')+'">★</span>').join('');
 $('objective').textContent=needsTraining(picked)?'Silah gelişimi '+learned()+' / '+requiredSteps[picked]:'Karargâhı savun';
 $('bounty').innerHTML=chip('akce','+'+rewardFor(picked,3)+' Akçe');
 if(!m.open)m.showModal()
}
function renderCommand(){
 const root=$('home');
 $('shutters').hidden=true;
 root.dataset.page=page;
 root.dataset.arms=page===1&&!workshop?'on':'off';
 $('wallet').hidden=false;
 $('bench').hidden=page!==1;
 $('lesson').hidden=true;
 drilling=false;
 if(page===0){
  $('missionGo').textContent=(picked+1)+' · '+maps[picked][0];
  [...$('grid').children].forEach((b,i)=>{
   b.style.left=pins[i][0]+'%';b.style.top=pins[i][1]+'%';
   b.dataset.stars=best(i)||0
  });
  $('honors').innerHTML=$('progress').innerHTML
 }
 if(page===1){
  $('arms').classList.toggle('red',!workshop);
  $('general').classList.toggle('red',workshop);
  if(!workshop)renderBranches()
 }
}
function renderBranches(){
 syncWallet(starsTotal()-starsUsed());
 const k=family,keys=Object.keys(statSteps[k]),picks=weaponPicks[k];
 statPanel(k);
 [...$('weaponList').children].forEach((b,i)=>{
  b.setAttribute('aria-pressed',i===k);
  b.onclick=()=>{family=i;trackIndex=rankIndex=0;effect('page');renderBranches()}
 });
 const board=$('branches');
 board.innerHTML='<svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M0 150H350 M50 150L75 50H375 M50 150L75 250H375 M150 150L175 50M150 150L175 250M250 150L275 50M250 150L275 250M350 150L375 50M350 150L375 250"/></svg>';
 keys.forEach((key,i)=>{
  const count=statCount(k,picks,key,false);
  for(let j=0;j<3;j++){
   const button=document.createElement('button'),done=j<count,locked=j>count;
   button.className='plate node'+(done?' done':locked?' shut':'')+(trackIndex===i&&rankIndex===j?' chosen':'');
   button.style.left=(i*25+(j===1?12.5:18.75))+'%';
   button.style.top=(j+.5)*100/3+'%';
   button.innerHTML=icon(key)+'<b>'+(done?'✓':prices[j]+icon('akce'))+'</b>';
   button.title=statLabels[key]+' '+(j+1);
   button.setAttribute('aria-label',button.title+(done?' tamamlandı':locked?' kilitli':' · '+prices[j]+' Akçe'));
   button.onclick=()=>{trackIndex=i;rankIndex=j;effect('pin');renderBranches()};
   board.append(button)
  }
 });
 const key=keys[trackIndex],n=statCount(k,picks,key,false),row=$('weaponRows').children[trackIndex];
 const blocked=rankIndex>n,done=rankIndex<n;
 const message=blocked?'Önce '+statLabels[key]+' '+(n+1):done?'Tamamlandı':prices[n]+ ' Akçe';
 $('readout').innerHTML='<h3>'+types[k][0]+'</h3>'+emblem(k)+'<strong>'+statLabels[key]+' '+(rankIndex+1)+'</strong><div>'+row.querySelector('.statValue').innerHTML+'</div><button class="flat blue" id="research">'+message+'</button>';
 $('research').disabled=blocked||done||row.disabled;
 $('research').onclick=()=>{
  row.click();
  if($('weaponTip').textContent){$('research').textContent=$('weaponTip').textContent;return}
  rankIndex=Math.min(2,n+1);renderBranches();glint($('wallet'))
 };
 if(blocked){
  const lock=document.createElement('button');
  lock.className='blocker';lock.innerHTML='<span>'+message+'</span><i></i>';
  lock.onclick=()=>{rankIndex=n;renderBranches()};
  board.append(lock)
 }
 $('refund').disabled=$('weaponReset').disabled;
 $('refund').title=$('weaponReset').title;
 $('refund').onclick=()=>{$('weaponReset').click();rankIndex=0;renderBranches()}
}
function setupSteel(){
 const campaign=$('campaignScreen'),mission=$('mission');
 const open=$('begin').onclick,back=$('titleBack').onclick,launch=$('launch').onclick;
 function choose(){campaign.hidden=false;$('home').hidden=true;$('campaignContinue').focus()}
 $('begin').onclick=()=>{open();choose()};
 $('campaignBack').onclick=()=>{campaign.hidden=true;back()};
 $('campaignContinue').onclick=()=>{campaign.hidden=true;$('home').hidden=false;effect('page')};
 $('firstFront').onclick=()=>{$('campaignContinue').click();$('grid').children[0].click()};
 $('titleBack').className='plate back';
 for(const button of document.querySelectorAll('.plate.back'))button.innerHTML='<svg aria-hidden="true" viewBox="0 0 60 26"><path d="M1 13L15 1H26L18 9H57V17H18L26 25H15Z" fill="white" stroke="#151515" stroke-width="1.5"/></svg>';
 $('titleBack').onclick=()=>{if(page)$('tab0').click();else choose()};
 const book='<svg viewBox="0 0 60 46"><path fill="#cab899" d="M2 9Q15 4 30 9Q44 4 58 9V43Q44 38 30 43Q15 38 2 43Z M30 9V43"/><path fill="none" d="M7 15Q15 12 25 15M7 23Q15 20 25 23M7 31Q15 28 25 31M35 15Q45 12 53 15M35 23Q45 20 53 23M35 31Q45 28 53 31"/></svg>';
 const wrench='<svg viewBox="0 0 60 46"><path fill="#aba9a4" d="M5 37L28 18Q28 -1 49 4L39 13L47 20L56 11Q58 29 38 28L15 46Z"/></svg>';
 $('tab1').innerHTML=wrench+'<span>Yükselt</span>';
 $('tab2').innerHTML=book+'<span>Rehber</span>';
 $('titleBack').setAttribute('aria-label','Geri');
 const brief=document.querySelector('.brief');
 mission.append($('preview'),brief);
 brief.firstElementChild.insertAdjacentHTML('beforeend','<strong id="objective"></strong><div id="bounty"></div>');
 $('grid').addEventListener('click',e=>{if(!page&&e.target.closest('button'))briefing()});
 $('missionGo').onclick=briefing;
 $('launch').onclick=()=>{mission.close();workshop=false;launch()};
 $('arms').onclick=()=>{workshop=false;renderMenu();effect('page')};
 $('general').onclick=()=>{workshop=true;renderMenu();effect('page')};
 const info=$('information');
 function explain(title,text){
  info.querySelector('h3').textContent=title;info.querySelector('p').innerHTML=text;info.showModal()
 }
 $('treasury').onclick=()=>explain('Hazine',akce+' Akçe · '+(starsTotal()-starsUsed())+' ★<br>Her zaferde Akçe kazanırsın. Aynı cepheyi tekrar oynayabilirsin.');
 $('showCredits').onclick=()=>explain('Kale Hattı','<a href="License.txt">Kenney · CC0</a><br><a href="ChakraPetch-OFL.txt">Chakra Petch · OFL</a>');
 $('showPrivacy').onclick=()=>explain('Gizlilik','İlerleme ve ses ayarların bu tarayıcıda saklanır.');
 $('settingsReturn').onclick=()=>$('titleSettings').close();
 $('titleSettings').addEventListener('click',e=>{if(e.target===$('titleSettings'))$('titleSettings').close()});
 for(const dialog of [mission,info])dismissOnBackdrop(dialog);
 try{const v=Number(localStorage.getItem('kh-score-level'));if(v>0&&v<=100)scoreVolume=v}catch{}
 $('scoreVolume').oninput=e=>{
  const v=+e.target.value;
  if(v)scoreVolume=v;
  if(!!v!==musicEnabled)$('music').click();
  if(musicGain)musicGain.gain.setTargetAtTime((underIce?.21:1)*scoreVolume/100,audio.currentTime,.02);
  try{localStorage.setItem('kh-score-level',scoreVolume)}catch{}
  paintMixer()
 };
 paintMixer();
 $('drill').onclick=()=>{
  campaign.hidden=true;home=false;$('game').hidden=false;$('map').value=0;
  start();demo=true;drilling=true;lessonStep(0);invalidate()
 };
 $('skipLesson').onclick=()=>goHome();
 $('game').addEventListener('click',()=>{
  if(!drilling||home)return;
  if(active){drilling=false;$('lesson').hidden=true;return}
  if(pads.some(p=>p.type>=0))lessonStep(3);
  else if(selected)lessonStep(2);
  else if($('lesson').dataset.step!=='0'||speed===2)lessonStep(1)
 });
 window.addEventListener('resize',positionWheel);
 new ResizeObserver(positionWheel).observe(field);
 renderCommand()
}
function paintMixer(){
 for(const input of [$('scoreVolume'),$('titleVolume')]){
  if(input.id==='scoreVolume')input.value=musicEnabled?scoreVolume:0;
  input.style.setProperty('--value',input.value+'%')
 }
}
function lessonStep(i){
 const el=$('lesson'),b=$('advice');
 el.hidden=false;el.dataset.step=i;
 b.querySelector('span').textContent=['Sağ üstten hızı değiştir veya duraklat.  ›','Kule kurmak için boş bir kareye dokun.','Silahı seç. Kurmak için tekrar dokun.','Sağ alttan ilk dalgayı başlat.'][i];
 b.onclick=()=>{if(!i)lessonStep(1)}
}
function positionWheel(){
 const box=$('cards'),game=$('game');
 if(game.hidden)return;
 paintVerge();
 game.dataset.focus=selected?'yes':'no';
 if(!selected)return;
 const f=gameBox(field),a=gameBox(game),d=Math.max(44,Math.min(82,a.height*.13)),radius=d*1.32;
 let x=f.left-a.left+selected.x*f.width/960,y=f.top-a.top+selected.y*f.height/600;
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 const margin=radius+d*.55;
 x=clamp(x,margin,a.width-margin);y=clamp(y,margin,a.height-margin);
 box.style.left=x+'px';box.style.top=y+'px';box.style.setProperty('--size',d+'px');
 game.dataset.side=x>a.width/2?'left':'right';
 game.dataset.lower=y>a.height*.54?'yes':'no';
 const count=box.children.length;
 [...box.children].forEach((btn,i)=>{
  if(btn.matches('button:not(.action)')){
   const name=[...btn.childNodes].find(n=>n.nodeType===3);
   if(name){btn.title=name.textContent;btn.setAttribute('aria-label',btn.title+' · '+btn.querySelector('b').textContent+' altın');name.remove()}
  }
  const angle=2*Math.PI*i/count-Math.PI/2-(count%2?Math.PI/count:Math.PI/6);
  btn.style.setProperty('--x',Math.cos(angle)*radius+'px');
  btn.style.setProperty('--y',Math.sin(angle)*radius+'px')
 })
}

// Continue the landscape underneath the HUD without stretching the playable grid.
function paintVerge(){
 const canvas=$('verge'),area=gameBox($('game')),f=gameBox(field);
 if(!canvas||!back||!f.width)return;
 const width=Math.round(960*area.width/f.width),height=Math.round(600*area.height/f.height);
 if(canvas.source===back&&canvas.width===width&&canvas.height===height)return;
 canvas.source=back;canvas.width=width;canvas.height=height;
 const prior=c,kind=scenes[map][4],offX=(width-960)/2,offY=(height-600)/2;
 let seed=3415+map;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 c=canvas.getContext('2d');
 try{
  c.translate(offX,offY);
  c.drawImage(back,0,0,960,600,-offX,-offY,width,height);
  // Continue the outer soil and coastline, with a dense tree/rock border.
  for(const right of [false,true]){
   const x=right?960:-offX;
   c.drawImage(back,right?955:1,0,4,600,x,0,offX,600);
   c.drawImage(back,0,right?595:1,960,4,0,right?600:-offY,960,offY)
  }
  const wooded=['pine','moon','peaks','marsh','meadow','lake','ruins','trench','sky'].includes(kind);
  for(let y=-offY-18;y<600+offY+45;y+=40){
   for(let x=-offX-18;x<960+offX+45;x+=43){
    if(x>-20&&x<980&&y>-20&&y<620)continue;
    const a=x+rand()*24-12,b=y+rand()*18-9;
    if([path[0],path.at(-1),forks[map]?.line[0]].some(p=>p&&(p.x<35&&a<0||p.x>925&&a>960?Math.abs(p.y-b)<64:p.y<35&&b<0||p.y>565&&b>600?Math.abs(p.x-a)<64:false)))continue;
    const paint=wooded&&rand()<.8?(rand()>.32?crown:conifer):rock;
    paint(a,b,19+rand()*20,rand,kind)
   }
  }
  rect(-offX,-offY,width,height,nightStage(map)?'#040920c9':'#1417113a')
 }finally{c=prior}
}
