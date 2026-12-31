// Mega Mylo: everybody talks. makeVoice(G,isOn) -> speak(who,text) = that line in his voice ({d: seconds, over}) or null (voices off, no clip: the words stay on the
// screen anyway), hush(), shout(id,{p}) = a short line in the middle of the game (data/megaVoice.js SHOUT) with a caption, drawn by caption(x,W,H). One voice at a
// time; music and noise step back while it speaks; a paused game holds its breath. Clips: data/megaVoiceClips.js, cast: data/megaVoice.js.
// ready(who,text) = that line will be needed soon. A line that comes in late is still said (up to `late` seconds; H.wait until then), a shout isn't.
const {audioContext}=require('src/audio.js'),{store}=require('src/state.js');
const {keyOf,SHOUT,CAST}=require('src/data/megaVoice.js'),{CLIPS}=require('src/data/megaVoiceClips.js');
const {clipStore}=require('src/engines/act/clips.js');
const COL={mylo:'#7fd4ff',kc:'#ff8a7a',loki:'#ffd23f'};
const ECHO={memory:1.5,fading:1.1}; // seconds of tail (tools/metal/memory.py)
function makeVoice(G,isOn){const s=G.s,sfx=G.sfx,C=clipStore('mega-vo-'),last=new Map(),log=[];let a=null,air=null,cur=null,timer=0,shaped=false,cap=null,capT=0,quiet=0;
 const on=()=>isOn()&&store.profile?.settings?.sound!==false&&!G.st.auto;
 const wire=()=>{a=audioContext();if(!a)return false;if(!air){air=a.createDynamicsCompressor();air.threshold.value=-10;air.ratio.value=3;air.attack.value=.004;air.release.value=.16;air.connect(a.destination);}return true;};
 const shape=q=>{if(q===shaped)return;shaped=q;G.musicLevel(q?.42:1);sfx.duck?.(q?.62:1);};
 const halt=(H,f=.05)=>{const n=H.src;H.src=null;if(!n)return;n.onended=null;try{H.g.gain.setTargetAtTime(.0001,a.currentTime,f/2);n.stop(a.currentTime+f*2);}catch{}};
 const start=H=>{const n=a.createBufferSource(),g=a.createGain();n.buffer=H.buf;g.gain.value=H.v;n.connect(g).connect(air);H.src=n;H.g=g;H.t0=a.currentTime;n.onended=()=>{if(H.src===n){H.src=null;H.over=true;}};n.start(0,Math.min(H.at,H.buf.duration-.01));};
 const tick=()=>{const H=cur;/* the voice isn't coming, or the phone took the sound away (a call): nobody waits for it */if(H&&!H.over&&!s.paused&&(H.wait?performance.now()-H.asked>H.late*1000:H.src&&a.state!=='running'&&(H.stuck+=.06)>H.d+1))H.over=true;if(!s.alive||!H||H.over){clearInterval(timer);timer=0;cur=null;if(s.alive)shape(false);return;}if(s.paused){if(H.src){H.at+=a.currentTime-H.t0;halt(H,.02);}return;}if(H.buf&&!H.src&&!H.over)start(H);if(H.back&&H.src&&H.at+a.currentTime-H.t0>H.back)shape(false);/* the word is out: the music comes back under its echo */if(!on())hush();};
 function hush(){const H=cur;cur=null;if(H){H.dead=H.over=true;halt(H);}}
 const ready=(who,text)=>{const c=CLIPS[who]?.[keyOf(text)];if(c&&on()&&C.has(who)&&wire())void C.get(a,who,c);};
 function speak(who,text,{v=1,late=8}={}){hush();if(!on())return null;const c=CLIPS[who]?.[keyOf(text)];if(!c||!C.has(who)||!wire())return null;const fx=CAST[who]?.by?.[text],d=c[2]-(ECHO[fx]||0)/* the words are out here, the rest is their echo */,H=cur={d,back:fx==='epic'?1.7:ECHO[fx]?d:0,who,v,at:0,src:null,buf:null,dead:false,over:false,wait:true,late,asked:performance.now(),stuck:0};
  void C.get(a,who,c).then(b=>{H.wait=false;if(H.dead||H.over)return;if(!b){H.over=true;return;}H.buf=b;if(!s.paused)start(H);});shape(true);if(!timer)timer=setInterval(tick,60);log.push([who,text]);if(log.length>80)log.shift();return H;}
 // p = how likely, gap = seconds since the last shout, now = over whatever is being said
 let api=null;function shout(id,{p=1,gap=3.5,now=false}={}){const L=SHOUT[id];if(!L||api.mute||G.st.auto||Math.random()>p||!now&&(quiet>0||cur&&!cur.over))return;let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===last.get(id))i=(i+1)%L.length;last.set(id,i);const [who,,t]=L[i],H=speak(who,t,{late:1.2});cap={who,t};capT=H?H.d+.5:Math.min(2.6,1+t.length*.035);quiet=capT+gap;}
 const step=d=>{if(quiet>0)quiet-=d;if(cap&&(capT-=d)<=0)cap=null;};
 function caption(x,W,H){if(!cap)return;const tall=H>W,fs=Math.min(17,W*.04),L=G.wrap(cap.t,Math.min(W*.9,620)-30,fs),y=tall&&W<600?H*.665/* under the ground he stands on, over the stick */:H-16-L.length*fs*1.25,al=Math.min(1,capT*4);x.save();x.globalAlpha=al;const w=Math.max(...L.map(l=>{x.font=`800 ${fs}px sans-serif`;return x.measureText(l).width;}))+30;G.box(W/2-w/2,y-fs*.95,w,L.length*fs*1.25+fs*.6,{r:9,fill:'rgba(6,8,20,.74)',line:COL[cap.who]||'#fff'});L.forEach((l,j)=>G.small(l,W/2,y+j*fs*1.25,fs,{col:'#fff'}));x.restore();}
 const warm=(...who)=>{if(on())for(const w of who)void C.file(w);};
 s.cleanup(()=>{hush();clearInterval(timer);});
 /* how much of it has been said, 0..1 */const progress=H=>H.over?1:H.src?Math.min(.999,(H.at+a.currentTime-H.t0)/H.d):0;
 return api={speak,progress,ready,hush,shout,step,caption,warm,log,has:(w,t)=>!!CLIPS[w]?.[keyOf(t)],clear(){cap=null;hush();},get talking(){return !!cur&&!cur.over;},CAST};}
Object.assign(exports,{makeVoice});
