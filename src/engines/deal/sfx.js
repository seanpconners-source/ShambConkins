// DEAL OR NO DEAL's effects: small original WebAudio sounds (the Banker's phone, the heartbeat, case latches, the money board
// going dark, the glass lid, the button). A recording assets/music/deal-sfx-<name>.mp3 wins over the synth one (all in since Dec 22: the Wii game's and the show's own).
const {Audio}=require('src/gameAudio.js');
const {store}=require('src/state.js');
const {audioContext}=require('src/audio.js');
let USERP={};try{USERP=require('src/data/userPortraits.js').USER_PORTRAITS||{};}catch{}
function createDealSfx(){let alive=true,beat=null;const live=new Set(),on=()=>alive&&!!store.profile?.settings?.sound;
 const ctx=()=>{try{return on()?audioContext():null;}catch{return null;}};
 function tone(f,d,v,{type='sine',at=0,to=0}={}){const a=ctx();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.01,d/4));g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03);}
 function hiss(d,v,{hp=800,at=0}={}){const a=ctx();if(!a)return;const t=a.currentTime+at,n=Math.max(1,Math.floor(a.sampleRate*d)),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='highpass';f.frequency.value=hp;g.gain.value=v;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);}
 const synth={
  ring(){for(const at of [0,.9])for(let i=0;i<14;i++){tone(i%2?1180:940,.05,.06,{type:'square',at:at+i*.04});}},
  latch(){hiss(.03,.25,{hp:2500});tone(900,.04,.08,{type:'square'});hiss(.03,.25,{hp:2500,at:.12});tone(1100,.04,.08,{type:'square',at:.12});},
  good(){[523,659,784,1047].forEach((f,i)=>tone(f,.45,.07,{type:'triangle',at:i*.07}));},
  bad(){tone(196,.9,.13,{type:'sawtooth',to:92});tone(208,.9,.09,{type:'sawtooth',to:98});},
  million(){tone(130,1.8,.16,{type:'sawtooth',to:41});tone(55,1.8,.2,{to:30});hiss(.8,.1,{hp:300});},
  dark(){tone(420,.22,.07,{type:'square',to:90});hiss(.12,.08,{hp:1500,at:.04});},
  lit(){tone(620,.06,.06,{type:'triangle'});},
  pick(){tone(740,.08,.08,{type:'triangle'});tone(1110,.12,.06,{type:'triangle',at:.06});},
  lights(){tone(70,1.3,.2,{to:34});hiss(1,.05,{hp:400});},
  offer(){[110,165,220,330].forEach((f,i)=>tone(f,1.3,.07,{type:'sawtooth',at:i*.03}));tone(48,1.2,.2);},
  lid(){hiss(.05,.3,{hp:1800});tone(300,.12,.14,{to:120});tone(2400,.18,.03,{at:.01});},
  button(){tone(90,.35,.3,{to:45});[392,523,659,784,1047].forEach((f,i)=>tone(f,.9,.06,{type:'sawtooth',at:.1+i*.05}));},
  board(){for(let i=0;i<8;i++)tone(330+i*60,.09,.05,{type:'square',at:i*.05});},
  'offer-low'(){tone(147,.9,.1,{type:'sawtooth',to:110});tone(48,1,.18);},
  step(){hiss(.03,.05,{hp:2500});}};
 // the real recording(s): deal-sfx-<name>.mp3, more takes as -2, -3...
 const takes=n=>['','-2','-3','-4','-5'].map(k=>USERP['music:deal-sfx-'+n+k]).filter(Boolean);
 let endAt=0;const out={/* seconds until the effect playing now is over */left:()=>Math.max(0,(endAt-performance.now())/1000)};for(const n of Object.keys(synth))out[n]=()=>{if(!on())return;const urls=takes(n),url=urls[Math.floor(Math.random()*urls.length)];if(!url||typeof Audio==='undefined')return synth[n]();
  const a=new Audio(url);a.volume=.9;live.add(a);a.addEventListener('ended',()=>live.delete(a));endAt=Math.max(endAt,performance.now()+1500);a.addEventListener('loadedmetadata',()=>{if(a.duration<20)endAt=Math.max(endAt,performance.now()+a.duration*1000);});a.play().catch(()=>{});};
 // the heartbeat under a decision, faster as the money gets bigger (bpm)
 out.heart=(bpm=66)=>{out.heartOff();const go=()=>{if(!alive)return;tone(58,.16,.3,{to:38});tone(52,.2,.22,{to:34,at:.24});beat=setTimeout(go,60000/bpm);};go();};
 out.heartOff=()=>{clearTimeout(beat);beat=null;};
 out.stop=()=>{out.heartOff();alive=false;for(const a of live)try{a.pause();}catch{}live.clear();};return out;}
// synth music for gameshow/showSound.js (extra cues): original pulses and pads, used until assets/music/deal-<cue>.mp3 is in
const DEAL_CUES={
 theme:{bpm:138,loop:true,notes:[[0,1],[0,.5],[3,.5],[7,1],[12,1],[10,1],[7,1],[8,2],[-4,1],[-4,.5],[0,.5],[3,1],[8,1],[7,1],[3,1],[5,2],[0,1],[3,1],[7,1],[12,1],[15,2],[14,1],[12,1],[11,4]]},
 stairs:{bpm:118,loop:true,notes:[[0,.5],[7,.5],[12,.5],[7,.5],[3,.5],[7,.5],[12,.5],[7,.5],[-4,.5],[3,.5],[8,.5],[3,.5],[-2,.5],[5,.5],[10,.5],[5,.5]],soft:true},
 bed:{bpm:92,loop:true,notes:[[0,1],[0,1],[3,1],[2,1],[0,1],[0,1],[-4,1],[-1,1]],low:true,soft:true},
 'bed-mid':{bpm:106,loop:true,notes:[[0,1],[0,.5],[0,.5],[3,1],[1,1],[0,1],[0,.5],[0,.5],[-1,1],[-4,1]],low:true,soft:true},
 'bed-high':{bpm:120,loop:true,notes:[[0,.5],[0,.5],[1,.5],[0,.5],[3,.5],[0,.5],[1,.5],[-1,.5]],low:true,soft:true},
 call:{bpm:60,loop:true,notes:[[0,2],[1,2],[0,2],[-1,2]],low:true,soft:true},
 offer:{bpm:110,notes:[[0,.5],[3,.5],[7,.5],[12,2.5]]},
 nodeal:{bpm:140,notes:[[0,.5],[7,.5],[5,.5],[7,1.5]]},
 deal:{bpm:140,notes:[[7,.5],[12,.5],[16,.5],[19,.5],[24,1],[19,.5],[24,3]]},
 entrance:{bpm:138,loop:true,notes:[[0,1],[3,1],[7,1],[12,1],[10,1],[7,1],[8,2]]},
 bumper:{bpm:150,notes:[[0,.5],[7,.5],[12,.5],[15,2]]},
 picked:{bpm:84,loop:true,notes:[[0,1],[3,1],[7,1],[3,1]],low:true,soft:true},
 final:{bpm:72,loop:true,notes:[[0,1],[3,1],[6,1],[7,1],[6,1],[3,1],[1,1],[-1,1]],low:true},
 win:{bpm:144,notes:[[12,.5],[16,.5],[19,.5],[24,1],[19,.5],[24,.5],[28,1],[31,4]]},
 lose:{bpm:84,notes:[[7,1],[5,1],[3,1],[2,1],[0,3]],low:true}};
Object.assign(exports,{createDealSfx,DEAL_CUES});
