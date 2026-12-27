// WHO WANTS TO BE A MILLIONAIRE: the show's sound. Cues = assets/music/wm-<cue>.mp3 (liozon soundboard), Regis = his real
// clips wm-regis-<key> (src/data/regisLines.js) where one fits the moment (src/data/regisVoice.js REAL), else the fish.audio
// lines wm-v-<key>-<n> (REGIS_VOICE_LINES, random take) and names wm-v-nm-<slug>. Everything is <audio> from the build's
// files; with sound off (or a file missing) say() still waits about as long as the line would take, so the pacing stays.
// THREE CHANNELS (owner, Dec 20: "sounds on top of sounds... one background song stops when another starts, the voice
// doesn't talk over itself"): MUSIC = the theme, the question beds, the stings (final answer, correct, wrong, lifelines):
// a new one fades the old one out first; CROWD = the applause; VOICE = Regis (lines and names): a new line stops the old one, and the music
// ducks under him.
const {Audio}=require('src/gameAudio.js');
const {store}=require('src/state.js');
const {REGIS_VOICE_LINES,REGIS_REAL}=require('src/data/regisVoice.js');
const {REGIS_LINES}=require('src/data/regisLines.js');
const {nameKey}=require('src/data/tpirVoice.js');
const {CLIPS}=require('src/data/regisQuestions.js');
const {crowdTake}=require('src/engines/gameshow/houseCrowd.js');
const {assetBytes}=require('src/data/userPortraits.js');
let USERP={};try{USERP=require('src/data/userPortraits.js').USER_PORTRAITS||{};}catch{}
const LINE=Object.fromEntries(REGIS_VOICE_LINES.map(l=>[l[0],l]));
const REALT=Object.fromEntries(REGIS_LINES.map(l=>[l[0],l]));
// question beds by rung (the show changes the music as the money climbs)
const BED=r=>r<5?'bed-100':r<10?'bed-2000':r===10?'bed-64000':r<13?'bed-125000':r===13?'bed-500000':'bed-1000000';
const DUCK=.32;
function createWmSound(rand=Math.random){
 const on=()=>!!store.profile?.settings?.sound,mus=()=>!!store.profile?.settings?.music||on();
 let alive=true;const live=new Set();
 // music: {a, name, vol, end(res)} ; voice: {a, done()}
 let music=null,voice=null,ducked=false,crowdA=null;
 const cuts=new Map();// Regis reading a question, cut out of its pack: id -> promise of {k,cues,end} (null = no voice for it)
 const own={},url=k=>own[k]||USERP['music:'+k];
 function make(k,vol,loop){if(!alive||!url(k)||typeof Audio==='undefined')return null;const a=new Audio(url(k));a.volume=vol;a.loop=loop;live.add(a);a.addEventListener('ended',()=>live.delete(a));a.play().catch(()=>{});return a;}
 function fadeOut(a,s=.25){if(!a)return;const v0=a.volume;let k=0;const n=Math.max(1,Math.round(s*30));const iv=setInterval(()=>{k++;try{a.volume=Math.max(0,v0*(1-k/n));}catch{}if(k>=n){clearInterval(iv);a.pause();live.delete(a);}},1000/30);}
 const level=m=>m?m.vol*(ducked?DUCK:1):0;
 function setLevel(){if(music?.a)try{music.a.volume=level(music);}catch{}}
 // start a music cue on the music channel (whatever was playing fades out first); resolves when it ends (or is replaced)
 function playMusic(name,vol,loop,fade=.25){const old=music;music=null;if(old){fadeOut(old.a,fade);old.end?.();}
  const m={name,vol,a:null,end:null};m.a=mus()?make('wm-'+name,vol*(ducked?DUCK:1),loop):null;music=m;
  m.done=new Promise(res=>{let fin=false;m.end=()=>{if(!fin){fin=true;res();}};if(m.a){m.a.addEventListener('ended',()=>{if(music===m)music=null;m.end();},{once:true});m.a.addEventListener('error',()=>m.end(),{once:true});}else setTimeout(m.end,200);});
  return m;}
 function stopMusic(s=.25){const old=music;music=null;if(old){fadeOut(old.a,s);old.end?.();}}
 function stopVoice(){const v=voice;voice=null;if(v){try{v.a?.pause();}catch{}live.delete(v.a);v.done();}if(ducked){ducked=false;setLevel();}}
 // one voice at a time: resolves when it ends, is cut by the next line, or skipped
 function speak(clip,ms,read=1500){stopVoice();const a=on()&&clip?make(clip,1,false):null;const v={a,done:null};
  const p=new Promise(res=>{let fin=false,t=a?0:setTimeout(()=>v.done(),Math.max(200,ms));v.done=()=>{if(fin)return;fin=true;clearTimeout(t);if(voice===v){voice=null;if(ducked){ducked=false;setLevel();}}res();};
   if(a){a.addEventListener('ended',()=>v.done(),{once:true});a.addEventListener('error',()=>{t=setTimeout(()=>v.done(),read);},{once:true});}});
  voice=v;if(a){ducked=true;setLevel();}return p;}
 let bedName='';
 return {
  // a music cue: replaces whatever music is playing. wait=true resolves when it ends (max seconds)
  cue(name,{vol=.8,wait=false,max=12,fade=.25}={}){bedName='';const m=playMusic(name,vol,false,fade);
   return wait?Promise.race([m.done,new Promise(r=>setTimeout(r,(m.a?max:.2)*1000))]):Promise.resolve();},
  // the question bed for rung r (kept running between questions of the same tier); null = stop
  bed(r){const n=r==null?'':BED(r);if(n&&n===bedName&&music?.name===n)return;bedName=n;if(!n){stopMusic(.6);return;}playMusic(n,.42,true,.4);},
  bedOff(s=.6){bedName='';stopMusic(s);},
  musicOff(s=.3){bedName='';stopMusic(s);},
  // the studio crowd: its own channel, one at a time, under the music and Regis. kind = applause | cheer | aww (houseCrowd.js)
  crowd(vol=.42,kind='applause'){if(crowdA)fadeOut(crowdA,.45);const t=mus()?crowdTake('wm',kind):null;crowdA=t?make(t.key,Math.min(1,vol*t.gain),false):null;},
  crowdOff(s=.6){if(crowdA)fadeOut(crowdA,s);crowdA=null;},
  get musicName(){return music?.name||'';},
  duck(){},unduck(){},
  // Regis says a line: a real clip for `moment` when there is one (60% of the time when a generated one exists too), else
  // the generated line `key`. Resolves when he's done. p.text = what to show as the caption
  say(key,{moment=key,real=.6,extra=0}={}){const L=LINE[key],reals=(REGIS_REAL[moment]||[]).filter(k=>url('wm-regis-'+k));
   let clip=null,text=L?L[2]:'';
   if(reals.length&&(!L||rand()<real)){const k=reals[Math.floor(rand()*reals.length)];clip='wm-regis-'+k;text=REALT[k]?.[2]||text;}
   else if(L){clip=`wm-v-${key}-${1+Math.floor(rand()*L[3])}`;}
   const has=on()&&clip&&url(clip);const p=speak(has?clip:null,Math.max(1200,text.length*62)+extra,Math.max(1200,text.length*62));p.text=text;return p;},
  // a contestant's name, said like "<name>," (wm-v-nm-<slug>), on the voice channel
  name(n){const k='wm-v-'+nameKey(n),has=on()&&url(k);return speak(has?k:null,600,600);},
  // Regis reading question `id` (src/data/regisQuestions.js, 8 to a file): load() gets it ready ahead of time, read() plays it.
  // {cues:[when he says A, B, C, D], end, t = seconds into it, done = resolves at the end or when it's cut}
  // the pack file question `id` is in
  keyOf:id=>CLIPS.has(id)?'music:wm-qp-'+CLIPS.get(id)[0]:'',
  load(id){const c=CLIPS.get(id),u=c&&USERP['music:wm-qp-'+c[0]];if(!u||!on())return Promise.resolve(null);
   if(!cuts.has(id))cuts.set(id,(async()=>{try{const b=await assetBytes(u);if(!alive)return null;const k='q:'+id;own[k]=URL.createObjectURL(new Blob([b.slice(c[1],c[1]+c[2])],{type:'audio/mpeg'}));return {k,cues:c.slice(4,-1).map(v=>v/100),end:c[c.length-1]/100};}catch{cuts.delete(id);return null;}})());
   return cuts.get(id);},
  async read(id,wait=2500){const q=await Promise.race([this.load(id),new Promise(r=>setTimeout(()=>r(null),wait))]);if(!q||!alive||!on())return null;
   const done=speak(q.k,0,1200),a=voice?.a;return a?{cues:q.cues,end:q.end,done,get t(){return a.currentTime;}}:null;},
  skip(){stopVoice();},
  get talking(){return !!voice?.a;},
  // the Pause card: everything that sounds waits, and goes on from there
  hold(on){for(const a of live){if(on){if(!a.paused){a._held=true;a.pause();}}else if(a._held){a._held=false;a.play().catch(()=>{});}}},
  stop(){alive=false;stopVoice();stopMusic(0);crowdA=null;for(const a of live)try{a.pause();}catch{}live.clear();for(const k in own)URL.revokeObjectURL(own[k]);}};}
Object.assign(exports,{createWmSound,WM_BED:BED});
