// WHO WANTS TO BE A MILLIONAIRE: the show's sound. Cues = assets/music/wm-<cue>.mp3 (liozon soundboard), Regis = his real
// clips wm-regis-<key> (src/data/regisLines.js) where one fits the moment (src/data/regisVoice.js REAL), else the fish.audio
// lines wm-v-<key>-<n> (REGIS_VOICE_LINES, random take) and names wm-v-nm-<slug>. Everything is <audio> from the build's
// files; with sound off (or a file missing) say() still waits about as long as the line would take, so the pacing stays.
const {store}=require('src/state.js');
const {REGIS_VOICE_LINES,REGIS_REAL}=require('src/data/regisVoice.js');
const {REGIS_LINES}=require('src/data/regisLines.js');
const {nameKey}=require('src/data/tpirVoice.js');
let USERP={};try{USERP=require('src/data/userPortraits.js').USER_PORTRAITS||{};}catch{}
const LINE=Object.fromEntries(REGIS_VOICE_LINES.map(l=>[l[0],l]));
const REALT=Object.fromEntries(REGIS_LINES.map(l=>[l[0],l]));
// question beds by rung (the show changes the music as the money climbs)
const BED=r=>r<5?'bed-100':r<10?'bed-2000':r===10?'bed-64000':r<13?'bed-125000':r===13?'bed-500000':'bed-1000000';
function createWmSound(rand=Math.random){
 const on=()=>!!store.profile?.settings?.sound,mus=()=>!!store.profile?.settings?.music||on();
 let bed=null,bedName='',voice=null,alive=true,hush=null;const live=new Set();
 const url=k=>USERP['music:'+k];
 function play(k,vol=1,loop=false){if(!alive||!url(k)||typeof Audio==='undefined')return null;const a=new Audio(url(k));a.volume=vol;a.loop=loop;live.add(a);a.addEventListener('ended',()=>live.delete(a));a.play().catch(()=>{});return a;}
 const ended=(a,ms)=>new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;clearTimeout(t);res();}};const t=setTimeout(fin,ms);
  hush=fin;if(a){a.addEventListener('ended',fin,{once:true});a.addEventListener('error',fin,{once:true});}});
 function fade(a,s=.6){if(!a)return;const v0=a.volume;let k=0;const n=Math.max(1,Math.round(s*16));const iv=setInterval(()=>{k++;a.volume=Math.max(0,v0*(1-k/n));if(k>=n){clearInterval(iv);a.pause();live.delete(a);}},1000/16);}
 return {
  // a cue (one shot). wait=true resolves when it ends
  cue(name,{vol=.8,wait=false,max=12}={}){const a=mus()?play('wm-'+name,vol):null;return wait?ended(a,a?max*1000:200):Promise.resolve();},
  // the question bed for rung r (kept running between questions of the same tier)
  bed(r){const n=r==null?'':BED(r);if(n===bedName&&bed)return;if(bed)fade(bed,.8);bed=null;bedName=n;if(n&&mus())bed=play('wm-'+n,.42,true);},
  bedOff(s=.8){if(bed)fade(bed,s);bed=null;bedName='';},
  duck(k=.35){if(bed)bed.volume=.42*k;},unduck(){if(bed)bed.volume=.42;},
  // Regis says a line: a real clip for `moment` when there is one (half the time when a generated one exists too), else
  // the generated line `key`. Resolves when he's done. text = what to show as the caption (returned as .text)
  say(key,{moment=key,real=.6,extra=0}={}){const L=LINE[key],reals=(REGIS_REAL[moment]||[]).filter(k=>url('wm-regis-'+k));
   let clip=null,text=L?L[2]:'';
   if(reals.length&&(!L||rand()<real)){const k=reals[Math.floor(rand()*reals.length)];clip='wm-regis-'+k;text=REALT[k]?.[2]||text;}
   else if(L){clip=`wm-v-${key}-${1+Math.floor(rand()*L[3])}`;}
   if(voice)voice.pause();const a=on()&&clip?play(clip,1):null;voice=a;
   const ms=(a?20000:Math.max(1200,text.length*62))+extra;if(a)this.duck(.4);
   const p=ended(a,ms).then(()=>{if(voice===a)voice=null;this.unduck();});p.text=text;return p;},
  // a contestant's name, said like "<name>," (wm-v-nm-<slug>)
  name(n){const k='wm-v-'+nameKey(n),a=on()?play(k,1):null;return ended(a,a?4000:600);},
  skip(){if(voice){voice.pause();voice=null;}hush?.();},
  get talking(){return !!voice;},
  stop(){alive=false;for(const a of live)try{a.pause();}catch{}live.clear();bed=null;voice=null;}};}
Object.assign(exports,{createWmSound,WM_BED:BED});
