'use strict';
// Original Web Audio effects. All frequencies and durations are local game parameters.
const cues={
 tap:['sine',440,620,.07,.038], build:['triangle',300,660,.15,.065],
 upgrade:['sine',523,523,.14,.065,659,784], sell:['triangle',680,360,.12,.055],
 start:['triangle',220,330,.18,.07,440], wave:['sine',330,494,.19,.073,660],
 frost:['sine',1400,360,.49,.055,1120], breach:['sawtooth',160,74,.22,.03],
 clear:['triangle',440,440,.15,.07,554,659], win:['triangle',392,392,.3,.09,494,587,784],
 loss:['triangle',330,260,.4,.11,247,165,110], down:['triangle',140,48,.13,.044],
 hit0:['triangle',460,110,.062,.021],hit1:['sine',950,560,.11,.025],
 hit2:['sawtooth',105,26,.16,.014],hit3:['sine',640,88,.17,.038],
 boss:['square',128,74,.29,.019,110]
};
let lastCue={};
function wakeAudio(){
 if(muted||typeof AudioContext==='undefined')return;
 try{
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{muted=true}
}
function effect(key){
 if(muted||!audio||!cues[key])return;
 let now=audio.currentTime;
 if(now-(lastCue[key]??-1)<.075)return;
 lastCue[key]=now;
 const [waveform,from,to,duration,volume,...tail]=cues[key];
 [from,...tail].forEach((freq,i)=>{
  let t=now+i*duration*.77,o=audio.createOscillator(),g=audio.createGain();
  o.type=waveform;o.frequency.setValueAtTime(freq,t);
  o.frequency.exponentialRampToValueAtTime(i?freq:to,t+duration);
  g.gain.setValueAtTime(.0001,t);
  g.gain.linearRampToValueAtTime(volume,t+.006);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+duration+.01)
 })
}
function toggleAudio(){
 muted=!muted;wakeAudio();
 if(muted&&audio){audio.close().catch(()=>{});audio=null;lastCue={}}
 try{localStorage.setItem('kh-sound',muted?'0':'1')}catch{}
 $('menuSound').textContent=$('sound').textContent=muted?'Ses kapalı':'Ses açık';effect('upgrade')
}
function setupAudio(){
 try{muted=localStorage.getItem('kh-sound')==='0'}catch{}
 $('sound').textContent=muted?'Ses kapalı':'Ses açık';
 if(typeof window!=='undefined')window.addEventListener('click',wakeAudio,true)
}
