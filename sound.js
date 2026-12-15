'use strict';
// Gain, minimum spacing in seconds, alternate recording count.
const cues={
 tap:[.43,.06],build:[.56,.09],upgrade:[.55,.14],sell:[.48,.09],
 start:[.53,.2],wave:[.56,.2],frost:[.56,.3],breach:[.58,.26],
 clear:[.54,.3],win:[.69,1],loss:[.67,1],boss:[.65,.8],
 down:[.31,.14,2],hit0:[.18,.06,2],hit1:[.23,.15,2],
 hit2:[.29,.20,2],hit3:[.27,.19,2]
};
let lastCue={},variant={},buffers={},mixContext,master,volume=70;
function initMix(){
 if(mixContext===audio)return;
 mixContext=audio;lastCue={};variant={};buffers={};
 master=audio.createGain();master.gain.value=muted?0:volume/100;
 const limiter=audio.createDynamicsCompressor();
 limiter.threshold.value=-12;limiter.ratio.value=6;limiter.knee.value=8;
 limiter.attack.value=.003;limiter.release.value=.18;
 master.connect(limiter).connect(audio.destination)
}
function getClip(id){
 if(buffers[id])return buffers[id];
 const raw=atob(clips[id]);
 const buffer=audio.createBuffer(1,raw.length/2,24000),samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++){
  let v=raw.charCodeAt(2*i)|(raw.charCodeAt(2*i+1)<<8);
  samples[i]=(v>=32768?v-65536:v)/32768
 }
 buffers[id]=buffer;return buffer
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
// Pitch and a quiet second layer keep the original cue recognizable.
const rankSound={
 hit0:[-.039,.83,.012], hit1:[.041,1.49,.029],
 hit2:[-.048,.67,.018], hit3:[.032,1.26,.034]
};
function effect(key,x=480,rank=1){
 if(muted||!audio||!cues[key]||typeof clips==='undefined'||!volume)return;
 initMix();
 const now=audio.currentTime,[gain,spacing,count]=cues[key];
 if(now-(lastCue[key]??-10)<spacing)return;
 const combat=!!count;
 const profile=rankSound[key],tier=profile?Math.max(0,Math.min(2,rank-1)):0;
 if(combat&&now-(lastCue.impact??-10)<.042)return;
 if(combat)lastCue.impact=now;
 lastCue[key]=now;
 const index=variant[key]||0;
 const source=audio.createBufferSource(),level=audio.createGain();
 source.buffer=getClip(count?key+index:key);
 if(combat){
  variant[key]=(index+1)%count;
  source.playbackRate.value=.988+Math.random()*.024+(tier?profile[0]*tier:0)
 }
 if(tier){
  const accent=audio.createBufferSource(),env=audio.createGain();
  accent.buffer=source.buffer;accent.playbackRate.value=profile[1];
  const start=now+profile[2],end=start+(key==='hit0'?.065:.17);
  env.gain.setValueAtTime(.085*tier,start);
  env.gain.exponentialRampToValueAtTime(.0001,end);
  accent.connect(env).connect(level);accent.start(start);accent.stop(end)
 }
 level.gain.value=gain;
 source.connect(level);
 if(combat&&audio.createStereoPanner){
  const pan=audio.createStereoPanner();
  pan.pan.value=Math.min(.48,Math.max(-.48,(x-480)/1000));
  level.connect(pan).connect(master)
 }else level.connect(master);
 source.start(now)
}
function syncVolume(){
 for(const id of ['menuSound','sound']){
  $(id).textContent=muted?'Ses kapalı':'Ses açık';
  $(id).setAttribute('aria-pressed',String(!muted))
 }
 for(const id of ['menuVolume','gameVolume']){
  $(id).value=muted?0:volume;
  $(id+'Value').textContent='%'+(muted?0:volume)
 }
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
  const n=Number(localStorage.getItem('kh-volume'));
  if(n>0&&n<=100)volume=n
 }catch{}
 for(const id of ['menuVolume','gameVolume']){
  $(id).oninput=e=>{
   const v=Number(e.target.value);
   muted=v===0;if(v>0)volume=v;
   wakeAudio();syncVolume()
  };
  $(id).onchange=()=>effect('tap')
 }
 syncVolume();
 if(typeof window!=='undefined'){
  window.addEventListener('click',wakeAudio,true);
  window.addEventListener('touchend',wakeAudio,true)
 }
}
