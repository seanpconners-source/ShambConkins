// The ballpark's sound: a crowd that is always there and swells with the game (recorded loop when the file is in, else noise), the crack of the bat by how well it was
// hit, the mitt, slides, the organ (our own licks), vendors-and-stomp claps, fireworks. createBallSound(s) -> {...}. Recordings: CC0/CC BY, docs/CREDITS.md.
const {audioContext}=require('src/audio.js');const {decode}=require('src/gameAudio.js');
const {store}=require('src/state.js');
let U={};try{U=require('src/data/userPortraits.js').USER_PORTRAITS||{};}catch{}
const n2=m=>440*Math.pow(2,(m-69)/12);
const LICK={charge:[[60,.14],[65,.14],[69,.14],[72,.3],[69,.14],[72,.6]],up:[[55,.12],[60,.12],[64,.12],[67,.24]],out:[[67,.2],[64,.2],[60,.2],[55,.5]],vamp:[[60,.2],[64,.2],[67,.2],[69,.2],[70,.2],[69,.2],[67,.2],[64,.4]],
 stretch:[[67,.3],[64,.3],[67,.3],[72,.6],[69,.3],[67,.3],[64,.6]],win:[[60,.16],[64,.16],[67,.16],[72,.32],[67,.16],[72,.16],[76,.7]],walk1:[[45,.18],[45,.18],[48,.18],[50,.36],[48,.18],[45,.36]],walk2:[[52,.12],[55,.12],[57,.24],[52,.12],[55,.12],[58,.12],[57,.36]],walk3:[[40,.24],[47,.12],[45,.12],[43,.24],[40,.24],[38,.24]]};
function createBallSound(s){let a=null,out=null,nb=null,bed=null,bg=null,lvl=.2,dead=false;const bufs=new Map(),on=()=>store.profile?.settings?.sound!==false&&!dead;
 const ok=()=>{if(!on())return false;a=audioContext();if(!a)return false;if(!out){out=a.createGain();out.gain.value=.8;const c=a.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=4;out.connect(c).connect(a.destination);}return true;};
 const noise=()=>nb||=(()=>{const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;p=p*.2+w*.8;d[i]=p;}return b;})();
 const file=async k=>{if(bufs.has(k))return bufs.get(k);bufs.set(k,null);const u=U['music:'+k];if(!u||!ok())return null;try{const b=await decode(a,await require('src/data/userPortraits.js').clipBytes(u));bufs.set(k,b);return b;}catch{return null;}};
 const N=(ty,f0,f1,d,v,at=0,q=.8)=>{const t=a.currentTime+at,n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();n.buffer=noise();f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f).connect(g).connect(out);n.start(t,Math.random());n.stop(t+d+.05);};
 const O=(ty,f0,f1,d,v,at=0)=>{const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.05);};
 const play=(k,v,rate=1,at=0)=>{const b=bufs.get(k);if(!b||!ok())return false;const n=a.createBufferSource(),g=a.createGain();n.buffer=b;n.playbackRate.value=rate;g.gain.value=v;n.connect(g).connect(out);n.start(a.currentTime+at);return true;};
 const X={
  start(){if(!ok()||bed)return;bg=a.createGain();bg.gain.value=.0001;bg.connect(out);const go=(b,f)=>{if(dead||bed)return;bed=a.createBufferSource();bed.buffer=b;bed.loop=true;if(f){const q=a.createBiquadFilter();q.type='bandpass';q.frequency.value=720;q.Q.value=.35;bed.connect(q).connect(bg);}else bed.connect(bg);bed.start();X.swell(lvl);};
   file('mws-crowd').then(b=>go(b||noise(),!b));for(const k of ['mws-cheer-1','mws-cheer-2','tpir-crowd-aww-1','tpir-crowd-ooh-1'])file(k);},
  // how loud the place is, 0..1
  swell(v){lvl=v;if(bg)bg.gain.setTargetAtTime((on()?.05+.42*v:.0001),a.currentTime,.5);},
  crack(q){if(!ok())return;N('bandpass',2600+q*900,900,.05,.9,0,1.1);O('triangle',820+q*260,300,.07,.5);O('sine',240,90,.12,.35*q+.1);N('highpass',4200,2600,.03,.35);if(q>.7){O('sine',1650,1500,.22,.09,.01);}},
  tip(){if(!ok())return;N('highpass',3600,2200,.05,.4);O('square',900,500,.04,.12);},mitt(v=1){if(!ok())return;N('lowpass',1500,240,.09,.8*v);O('sine',170,70,.09,.5*v);N('bandpass',2600,1400,.02,.35*v);},
  whoosh(v=1){if(!ok())return;N('bandpass',420,2300,.16,.24*v);},pitch(mph){if(!ok())return;N('bandpass',500+mph*3,1500,.4,.06);},slide(){if(!ok())return;N('bandpass',900,340,.42,.3,0,.6);},wall(){if(!ok())return;O('sine',120,46,.3,.6);N('lowpass',700,120,.2,.4);},
  cheer(v=1){if(!ok())return;if(!play(Math.random()<.5?'mws-cheer-1':'mws-cheer-2',.62*v,.95+Math.random()*.1)){N('bandpass',760,1100,1.8*v+.4,.2*v);N('bandpass',1500,1900,1.4*v+.3,.1*v,.08);}},
  ooh(){if(!ok())return;if(!play('tpir-crowd-ooh-1',.4))N('bandpass',420,700,.9,.16,0,1.4);},aww(){if(!ok())return;if(!play('tpir-crowd-aww-1',.4))N('bandpass',520,260,1,.16,0,1.4);},
  organ(k='charge',v=1){if(!ok())return;let t=.02;for(const [m,d] of LICK[k]||LICK.vamp){for(const [q,w] of [[1,.075],[2,.045],[3,.02],[.5,.05]])O('sine',n2(m)*q,n2(m)*q,d*1.1,w*v,t);O('square',n2(m),n2(m),d,.014*v,t);t+=d;}},
  claps(n=4){if(!ok())return;for(let i=0;i<n;i++)for(let j=0;j<3;j++)N('bandpass',1300+j*300,900,.05,.16,i*.36+j*.012+(i%4===3?.0:0));},
  ump(){if(!ok())return;O('sawtooth',210,150,.16,.12);N('bandpass',700,500,.18,.18,0,2);},
  boom(at=0){if(!ok())return;N('lowpass',900,60,1.1,.5,at);O('sine',90,30,.7,.4,at);N('highpass',3000,6000,.8,.05,at+.12);},
  tick(){if(!ok())return;O('square',1500,1300,.02,.06);},good(){if(!ok())return;O('sine',1320,1320,.12,.16);O('sine',1980,1980,.2,.1,.05);},bad(){if(!ok())return;O('triangle',200,140,.14,.2);},tap(){if(!ok())return;O('triangle',620,520,.05,.2);},
  stop(){dead=true;try{bed?.stop();}catch{}if(out)try{out.gain.setTargetAtTime(.0001,a.currentTime,.1);}catch{}}};
 // ---- the booth: one voice at a time (a new call cuts the old one short), the crowd steps back a little under it. voice(key) -> seconds (0 = no clip or not loaded yet)
 let vo=null,vg=null;const cut=()=>{if(!vo)return;try{vg.gain.setTargetAtTime(.0001,a.currentTime,.03);vo.stop(a.currentTime+.15);}catch{}vo=null;};
 const speak=(b,at=0)=>{const n=a.createBufferSource();vg=a.createGain();n.buffer=b;vg.gain.value=.95;n.connect(vg).connect(out);n.start(a.currentTime+at);vo=n;n.onended=()=>{if(vo===n)vo=null;};if(bg){bg.gain.setTargetAtTime((.05+.42*lvl)*.6,a.currentTime,.1);bg.gain.setTargetAtTime(.05+.42*lvl,a.currentTime+at+b.duration,.5);}};
 X.voice=k=>{if(!U['music:'+k]||!ok())return 0;const b=bufs.get(k);if(!b){file(k);return 0;}cut();speak(b);return b.duration;};
 X.preload=L=>{if(!ok())return;let i=0;const go=async()=>{while(i<L.length&&!dead)await file(L[i++]);};go();go();};
 // "Now batting... SEAN!": the stadium announcer, then the name (ann-nm-*, shared with the game shows)
 X.intro=async(n,name)=>{if(!ok())return;try{const nk='ann-'+require('src/data/tpirVoice.js').nameKey(name),k='bb-v-now-'+n;if(!U['music:'+k]||!U['music:'+nk])return;const [p,q]=await Promise.all([file(k),file(nk)]);if(!p||!q||dead||vo)return;speak(p);const v=vo;setTimeout(()=>{if(!dead&&(vo===v||!vo)&&on())speak(q);},p.duration*1000+40);}catch{}};
 s.cleanup(()=>X.stop());return X;}
Object.assign(exports,{createBallSound,LICK});
