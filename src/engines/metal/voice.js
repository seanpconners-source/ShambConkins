// Louder Than Hell: everybody can talk. makeVoice(X) -> speak(who,text,{radio}) = that line in the right voice, or null (voices off, no clip): the
// caller then falls back to blips and reading time. One voice at a time, the music and the noise step back while it speaks, a paused game
// holds its breath. Clips: data/metalVoiceClips.js (made by tools/metal/voices.mjs), cast: data/metalVoice.js. The wingmates are anybody from
// the roster, so their three parts exist in a man's and a woman's voice and the face decides.
const {audioContext}=require('src/audio.js');
const {store}=require('src/state.js');
const {keyOf}=require('src/data/metalVoice.js'),{CLIPS}=require('src/data/metalVoiceClips.js');
const {clipStore}=require('src/engines/act/clips.js');
const DUCK=.36,QUIET=.6;
function makeVoice(X){const {G,sv,sfx}=X,s=G.s,C=clipStore('metal-vo-');let a=null,air=null,radio=null,cur=null,timer=0,shaped=false;const log=[];
 const on=()=>sv.v.opt.talk===2&&store.profile?.settings?.sound!==false&&!G.st.auto;
 const {lookOf}=require('src/data/castLooks.js'),sex=id=>{const l=id?lookOf(id).build:'any';if(l!=='any')return l==='f'?'w':'m';let n=0;for(const c of String(id||''))n+=c.charCodeAt(0);return n%2?'w':'m';};
 // whose voice: 0 1 2 a b gang g0..g3 orb kid n mc b:<show>
 const voice=who=>{const w=String(who);if(w==='0'||w==='1'||w==='2')return w+sex(X.mates[+w]?.id);if(w==='a'||w==='b')return 'a'+sex(X.who(w==='b'&&X.co?1:0));if(w==='gang'||/^g\d$/.test(w))return 'g'+sex(X.gang[0]?.id);if(w.startsWith('b:')){const k=w.slice(2);return k==='void'||k==='core'?'orb':k==='rivals'?voice('gang'):'b-'+k;}return w;};
 const wire=()=>{a=audioContext();if(!a)return false;if(!air){air=a.createDynamicsCompressor();air.threshold.value=-10;air.ratio.value=3;air.attack.value=.004;air.release.value=.16;air.connect(a.destination);
   // a helmet radio: thin at the bottom, a little rough, still every word
   const h=a.createBiquadFilter(),l=a.createBiquadFilter(),p=a.createBiquadFilter(),w=a.createWaveShaper();h.type='highpass';h.frequency.value=250;l.type='lowpass';l.frequency.value=5200;p.type='peaking';p.frequency.value=2300;p.Q.value=.8;p.gain.value=4;const q=new Float32Array(513);for(let i=0;i<513;i++){const x=i/256-1;q[i]=Math.tanh(x*1.9)/Math.tanh(1.9);}w.curve=q;h.connect(p).connect(w).connect(l).connect(air);radio=h;}return true;};
 const shape=q=>{if(q){G.musicLevel(DUCK);sfx.duck?.(QUIET);shaped=true;}else if(shaped){shaped=false;G.musicLevel(1);sfx.duck?.(1);}};
 const halt=(H,fade=.05)=>{const n=H.src;H.src=null;if(!n)return;n.onended=null;try{H.g.gain.setTargetAtTime(.0001,a.currentTime,fade/2);n.stop(a.currentTime+fade*2);}catch{}};
 const start=H=>{const n=a.createBufferSource(),g=a.createGain();n.buffer=H.buf;g.gain.value=H.v;n.connect(g).connect(H.radio?radio:air);H.src=n;H.g=g;H.t0=a.currentTime;n.onended=()=>{if(H.src===n){H.src=null;H.over=true;}};n.start(0,Math.min(H.at,H.buf.duration-.01));};
 // the voice isn't coming, or the phone took the sound away (a call): nobody waits for it
 const tick=()=>{const H=cur;if(H&&!H.over&&!s.paused&&(H.wait?performance.now()-H.asked>H.late*1000:H.src&&a.state!=='running'&&(H.stuck+=.06)>H.d+1))H.over=true;if(!s.alive||!H||H.over){clearInterval(timer);timer=0;cur=null;if(s.alive)shape(false);return;}
  if(s.paused){if(H.src){H.at+=a.currentTime-H.t0;halt(H,.02);}return;}if(H.buf&&!H.src&&!H.over)start(H);if(on())shape(true);else hush();};
 function hush(){const H=cur;cur=null;if(H){H.dead=true;halt(H);}}
 // ready = that line will be needed soon; one that comes in late is still said (up to `late` seconds, H.wait until then), over the radio it isn't
 const ready=(who,text)=>{if(!on())return;const vc=voice(who),c=CLIPS[vc]?.[keyOf(text)];if(c&&C.has(vc)&&wire())void C.get(a,vc,c);};
 function speak(who,text,{radio:r=false,v=1,late=r?1.5:6}={}){hush();if(!on())return null;const vc=voice(who),c=CLIPS[vc]?.[keyOf(text)];if(!c||!C.has(vc)||!wire())return null;const H=cur={d:c[2],who,radio:r,v:r?.95:v,at:0,src:null,buf:null,dead:false,over:false,wait:true,late,asked:performance.now(),stuck:0};
  void C.get(a,vc,c).then(b=>{H.wait=false;if(H.dead||H.over)return;if(!b){H.over=true;return;}H.buf=b;if(!s.paused)start(H);});shape(true);if(!timer)timer=setInterval(tick,60);log.push({who:vc,text,t:H.asked/1000,d:H.d,H});if(log.length>120)log.shift();return H;}
 // fetch ahead what the next minutes need
 const warm=(...who)=>{if(on())for(const w of who)void C.file(voice(w));};
 const has=(who,text)=>!!CLIPS[voice(who)]?.[keyOf(text)];
 s.cleanup(()=>{hush();clearInterval(timer);});
 // how far this one's mouth is open right now (0 = not talking)
 const talkOf=who=>{const H=cur,w=String(who);if(!H||H.over||!H.src||!(String(H.who)===w||H.who==='gang'&&/^g\d$/.test(w)))return 0;return .3+.7*Math.abs(Math.sin((H.at+a.currentTime-H.t0)*11));};
 return {speak,ready,hush,talkOf,warm,has,voice,log,get talking(){return !!cur&&!cur.over;},get on(){return on();}};}
Object.assign(exports,{makeVoice});
