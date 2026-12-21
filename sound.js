'use strict';
// gain, minimum interval (real seconds), alternate takes, mix group
const cues={
 tap:[.26,.045],page:[.32,.075],pin:[.34,.065],mission:[.32,.09],focus:[.26,.055],switch:[.27,.052],
 deny:[.31,.22],pause:[.32,.1],resume:[.32,.1],
 build:[.46,.09],upgrade:[.47,.14],perk:[.42,.12],sell:[.39,.11],
 chest:[.49,.15],connect:[.42,.12],unlink:[.38,.12],
 start:[.45,.46],wave:[.39,.32],early:[.39,.33],clear:[.41,.4],
 win:[.6,1],loss:[.59,1],boss:[.54,.9],breach:[.51,.23],frost:[.56,.45],thaw:[.28,.35],
 hit0:[.175,.115,3,'launch'],hit1:[.17,.124,3,'launch'],
 hit2:[.29,.173,3,'launch'],hit3:[.18,.176,3,'launch'],
 dust:[.103,.062,3,'contact'],casing:[.105,.062,3,'contact'],
 plate:[.106,.062,3,'contact'],deflect:[.114,.083,3,'contact'],
 down:[.17,.131,3,'impact'],fall:[.19,.23,0,'impact'],wreck:[.245,.192,0,'impact'],
 wood:[.15,.16,0,'impact'],iceHit:[.148,.158,0,'detonation'],ember:[.251,.163,0,'detonation'],
 burst:[.156,.043,0,'detonation'],break:[.225,.245,0,'impact'],
 link0:[.19,.205,0,'link'],link1:[.2,.24,0,'link'],link2:[.2,.24,0,'link'],link3:[.18,.23,0,'link'],
 shield:[.345,.55,0,'ability'],jam:[.32,.55,0,'ability'],split:[.39,.4,0,'ability'],crash:[.44,.5,0,'ability']
};
// A unit group shares a footprint. Indices match unitsDB, including the three commanders and Tabor.
const movement=[
 [.135,1.46],[.105,2.52],[.123,2.06],[.138,1.4],[.13,1.31],[.123,2.1],
 [.118,2.22],[.102,2.38],[.152,2.16],[.134,2.41],[.152,2.16],[.123,1.6],
 [.1,1.66],[.109,1.9],[.119,2.12]
];
const instruments=['drum','rim','lute','reed'];
const environments=['pine','shore','night','gale','forge'];
function environmentOf(id){
 const kind=scenes[id][4];
 if(['moon','crystal'].includes(kind))return 'night';
 if(['harbor','lake','marsh'].includes(kind))return 'shore';
 if(['storm','ice','sky','peaks','dunes','mesa','canyon'].includes(kind))return 'gale';
 if(['lava','ore','factory','core','trench'].includes(kind))return 'forge';
 return 'pine'
}
const voiceLimits={ambient:1,launch:12,contact:3,detonation:4,impact:5,link:3,motion:2,ability:3,ui:7,score:10};
let lastCue={},variant={},buffers={},mixContext,master,fieldFilter,musicGain,fieldGain,voices;
let scoreVolume=100;
let volume=70,musicEnabled=true,scoreBeat=0,nextBeat=0,underIce=false,lastIntensity=-1;
function initMix(){
 if(mixContext===audio)return;
 mixContext=audio;lastCue={};variant={};buffers={};voices=new Set();
 nextBeat=scoreBeat=0;underIce=false;lastIntensity=-1;
 master=audio.createGain();master.gain.value=muted?0:volume/100;
 const limiter=audio.createDynamicsCompressor();
 limiter.threshold.value=-10;limiter.ratio.value=8;limiter.knee.value=6;
 limiter.attack.value=.002;limiter.release.value=.14;
 master.connect(limiter).connect(audio.destination);
 fieldFilter=audio.createBiquadFilter();fieldFilter.type='lowpass';
 fieldFilter.frequency.value=10400;fieldFilter.Q.value=-4;
 fieldGain=audio.createGain();musicGain=audio.createGain();
 fieldFilter.connect(fieldGain).connect(master);
 musicGain.gain.value=scoreVolume/100;musicGain.connect(master)
}
function getClip(id){
 if(buffers[id])return buffers[id];
 const raw=atob(clips[id]);
 const buffer=audio.createBuffer(1,raw.length/2,24000),samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++){
  const v=raw.charCodeAt(2*i)|(raw.charCodeAt(2*i+1)<<8);
  samples[i]=(v>=32768?v-65536:v)/32768
 }
 return buffers[id]=buffer
}
function wakeAudio(){
 if(muted||typeof window==='undefined')return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  audio??=new Context();initMix();
  if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})
 }catch{muted=true;syncVolume()}
}
// Each source owns a short envelope. Prune by clock too, in case a frame delays onended.
function voiceCount(group){
 let count=0;
 for(const v of voices){
  if(v.end<=audio.currentTime)voices.delete(v);
  else if(v.group===group)count++
 }
 return count
}
function playVoice(id,group,gain,rate,x,when=audio.currentTime){
 if(voiceCount(group)>=voiceLimits[group])return;
 const source=audio.createBufferSource(),level=audio.createGain();
 source.buffer=getClip(id);source.playbackRate.value=rate;
 const bus=group==='ui'?master:group==='score'?musicGain:fieldFilter;
 source.connect(level);level.gain.value=gain;
 if(x!==480&&audio.createStereoPanner){
  const pan=audio.createStereoPanner();
  pan.pan.value=Math.min(.53,Math.max(-.53,(x-480)/880));
  level.connect(pan).connect(bus)
 }else level.connect(bus);
 const set=voices,voice={source,level,group,end:when+source.buffer.duration/rate};
 set.add(voice);source.onended=()=>set.delete(voice);
 source.start(when)
}
function quietVoices(scope='field'){
 const onlyScore=scope==='score';
 if(!audio||!voices)return;
 const t=audio.currentTime;
 for(const v of voices){
  if(onlyScore&&v.group!=='score')continue;
  if(scope!=='all'&&v.group==='ui')continue;
  if(scope==='end'&&['ability','impact','contact','detonation'].includes(v.group))continue;
  v.level.gain.setTargetAtTime(0,t,.009);v.source.stop(t+.055);
  voices.delete(v)
 }
 nextBeat=scoreBeat=0;lastIntensity=-1;
 if(!onlyScore){
  delete lastCue.ambient;underIce=false;fieldFilter.frequency.setTargetAtTime(10400,t,.04);
  fieldGain.gain.setTargetAtTime(1,t,.05)
 }
}
function iceMix(on){
 if(!audio||!fieldFilter||underIce===on)return;
 underIce=on;
 fieldFilter.frequency.setTargetAtTime(on?920:10400,audio.currentTime,on?.027:.11);
 fieldGain.gain.setTargetAtTime(on?.58:1,audio.currentTime,.05)
}
// A single admission decision for the whole volley keeps both pods and all three ticks audible.
const ranks={
 hit0:[-.037,'rim',1.32,.025],hit1:[.035,'iceHit',1.16,.041],
 hit2:[-.053,'drum',.83,.056],hit3:[.027,'burst',1.23,.038]
};
function effect(key,x=480,rank=1,burst=72){
 if(muted||!audio||!volume||typeof clips==='undefined')return;
 if(key==='barrage'){
  initMix();
  const now=audio.currentTime;
  playVoice('pin','ui',.23,.78,480,now);
  for(let i=0;i<3;i++)playVoice('hit2'+i,'launch',.35,.84+.07*i,x,now+i*.11/speed);
  return
 }
 if(key==='back'){
  initMix();
  const now=audio.currentTime;
  if(now-(lastCue.back??-1)<.14)return;
  lastCue.back=now;
  playVoice('switch','ui',.19,1.06,480,now);
  playVoice('tap','ui',.28,.72,480,now+.062);
  return
 }
 if(!cues[key])return;
 initMix();
 const now=audio.currentTime,[gain,spacing,count,group='ui']=cues[key];
 if(now-(lastCue[key]??-10)<spacing)return;
 if(group==='impact'&&now-(lastCue.impact??-10)<.046)return;
 if(group==='contact'&&now-(lastCue.contact??-10)<.031)return;
 const repeats=key==='hit0'?3:key==='hit3'?2:1;
 const busy=voiceCount('launch');
 if(group==='launch'&&busy+repeats>voiceLimits.launch)return;
 const combat=['launch','impact','contact','detonation'].includes(group);
 const scale=combat?1/Math.sqrt(1+busy*.1+voiceCount('detonation')*.16):1;
 if(group==='contact')lastCue.contact=now;
 if(group==='impact')lastCue.impact=now;
 lastCue[key]=now;
 const index=variant[key]||0,profile=ranks[key];
 const tier=profile?Math.max(0,Math.min(2,rank-1)):0;
 const rate=(count||group==='detonation' ? .975+Math.random()*.05:1)+(tier?profile[0]*tier:0);
 for(let i=0;i<repeats;i++){
  const id=count?key+(index+i)%count:key;
  const dt=i*(key==='hit3'?.055:burst/1000)/(speed===2?2:1);
  const pos=key==='hit3'?480+(x-480)*.79+(i?143:-143):x;
  const pitch=key==='hit3'?(i?1.075:.94):(i===1?.974:1);
  playVoice(id,group,gain*scale*(i ? .85:1),rate*pitch,pos,now+dt)
 }
 if(count)variant[key]=(index+1)%count;
 if(tier)playVoice(profile[1],'impact',gain*scale*tier*.15,profile[2],x,now+profile[3])
}
function movementSound(k,x,preview=false){
 if(muted||!audio||!volume||!movement[k])return;
 initMix();
 const now=audio.currentTime,key='move'+k,[gain,spacing]=movement[k];
 if(preview){
  for(const v of voices)if(v.group==='motion'){
   v.level.gain.setTargetAtTime(0,now,.01);v.source.stop(now+.05);voices.delete(v)
  }
  playVoice(key,'motion',gain*2.2,1,x);return
 }
 if(now-(lastCue.motion??-10)<.39||now-(lastCue[key]??-10)<spacing)return;
 lastCue.motion=lastCue[key]=now;
 playVoice(key,'motion',gain,.96+Math.random()*.08,x)
}
// Two four-bar phrases. The frame loop schedules a short lookahead on the audio clock.
// No timer, audio loop or background animation is needed between waves.
const phrases=[
 [0,null,7,12,14,null,12,7, -2,null,5,10,null,5,10,5],
 [-5,null,2,7,10,null,7,2, -3,null,4,9,7,null,4,null],
 [0,null,7,12,null,14,17,14, -2,5,null,10,12,null,10,5],
 [-5,2,7,null,10,7,2,null, -3,null,4,9,12,null,7,null]
];
function scoreStep(beat,at,intensity,night){
 const bar=beat>>3,step=beat%8,part=phrases[beat>>4],root=part[bar%2?8:0];
 const note=part[beat%16];
 const play=(id,gain,pitch,x)=>playVoice(id,'score',gain,2**(pitch/12),x,at);
 if(!step){
  play('reed',.103,root,393);
  play('drum',.13,night?-4:0,480)
 }
 if(step===4||intensity>0&&step===6||intensity===2&&step===3)
  play('drum',step===4?.093:.069,step===4?4:-3,501);
 if(intensity>0&&(step===2||step===6||intensity===2&&step===7))
  play('rim',.042,step===2?-3:0,bar%2?261:699);
 if(note!=null&&(intensity||step%2===0||step===3))
  play('lute',step===0?.092:.067,note+(night?0:-12),step%3?651:316)
}
function updateScore(){
 if(!audio||muted||!volume||!active||home||paused||over||!voices)return;
 iceMix(freeze>0);
 const now=audio.currentTime;
 if(!freeze&&now>=(lastCue.ambient??-10)+9){
  lastCue.ambient=now;
  playVoice(environmentOf(map),'ambient',.072,.95+Math.random()*.1,map%2?280:690)
 }
 if(!musicEnabled)return;
 const tension=enemies.some(e=>boss(e.k))||wave===waveCount()?2:wave>waveCount()/2||enemies.length>=6?1:0;
 const intensity=underIce?-1:tension;
 if(lastIntensity!==intensity){
  musicGain.gain.setTargetAtTime((underIce?.21:1)*scoreVolume/100,now,.11);
  lastIntensity=intensity
 }
 if(nextBeat<=0)nextBeat=now+.07;
 if(nextBeat<now)nextBeat=now+.012;
 const night=nightStage(map);
 while(nextBeat<now+.135){
  scoreStep(scoreBeat,nextBeat,tension,night);
  scoreBeat=(scoreBeat+1)%64;
  nextBeat+=30/((night?82:92)+tension*7)
 }
}
function syncVolume(){
 for(const id of ['menuSound','sound']){
  $(id).innerHTML=icon(muted?'mute':'sound');
  $(id).title=muted?'Ses kapalı':'Ses açık';$(id).setAttribute('aria-label',$(id).title);
  $(id).setAttribute('aria-pressed',String(!muted))
 }
 for(const id of ['menuVolume','gameVolume','titleVolume']){
  $(id).value=muted?0:volume;
  $(id+'Value').textContent='%'+(muted?0:volume)
 }
 if($('music')){
  $('music').innerHTML=icon(musicEnabled?'music':'musicOff');
  $('music').title=musicEnabled?'Müzik açık':'Müzik kapalı';$('music').setAttribute('aria-label',$('music').title);
  $('music').setAttribute('aria-pressed',String(musicEnabled))
 }
 for(const [id,active,label] of [['titleSound',!muted,'Ses'],['titleMusic',musicEnabled,'Müzik']]){
  const b=$(id);
  if(!b)continue;
  b.innerHTML=icon(id==='titleMusic'?(active?'music':'musicOff'):(active?'sound':'mute'))+label;
  b.setAttribute('aria-pressed',String(active))
 }
 if(typeof paintMixer==="function")paintMixer();
 if(muted)quietVoices('all');
 if(audio&&master)master.gain.setTargetAtTime(muted?0:volume/100,audio.currentTime,.012);
 try{localStorage.setItem('kh-sound',muted?'0':'1');localStorage.setItem('kh-volume',volume)}catch{}
}
function toggleAudio(){
 muted=!muted;wakeAudio();syncVolume();
 if(!muted)effect('tap')
}
function setupAudio(){
 try{
  muted=localStorage.getItem('kh-sound')==='0';
  musicEnabled=localStorage.getItem('kh-music')!=='0';
  const n=Number(localStorage.getItem('kh-volume'));
  if(n>0&&n<=100)volume=n
 }catch{}
 for(const id of ['menuVolume','gameVolume','titleVolume']){
  $(id).oninput=e=>{
   const v=Number(e.target.value);
   muted=v===0;if(v>0)volume=v;
   wakeAudio();syncVolume()
  };
  $(id).onchange=()=>effect('tap')
 }
 if($('music'))$('music').onclick=()=>{
  musicEnabled=!musicEnabled;
  if(!musicEnabled)quietVoices('score');
  try{localStorage.setItem('kh-music',musicEnabled?'1':'0')}catch{}
  syncVolume();effect('switch')
 };
 syncVolume();
 if(typeof window!=='undefined'){
  document.addEventListener('visibilitychange',()=>{if(document.hidden)quietVoices('all')});
  window.addEventListener('pagehide',()=>quietVoices('all'));
  window.addEventListener('click',wakeAudio,true);
  window.addEventListener('touchend',wakeAudio,true)
 }
}
