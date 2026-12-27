// A GAME SHOW's sound, the way the Millionaire learned it (owner, Dec 20: "sounds on top of sounds... one background song stops
// when another starts, the voice doesn't talk over itself"): THREE CHANNELS.
//  MUSIC  = the theme, beds and stings (assets/music/<prefix>-<cue>.mp3 when it's in, else an original synth cue): a new one
//           fades the old one out first.
//  VOICE  = the host's lines (<prefix>-v-<key>-<n>.mp3, made free with fish.audio): a new line stops the old one, the music ducks
//           under him, and with no file the line still takes about as long as it would (captions keep the pacing).
//  CROWD  = applause / aww / cheer / ooh (<prefix>-applause ...), one at a time, under the rest.
// Short effects (wheel clicks, dings, buzzers) are synth blips through WebAudio and never stop anything.
// Used by Wheel of Fortune (prefix 'wof') and Dan Vega's Mega Money Quiz (prefix 'dv').
const {Audio}=require('src/gameAudio.js');
const {store}=require('src/state.js');
const {audioContext}=require('src/audio.js');
const {crowdTake}=require('src/engines/gameshow/houseCrowd.js');
let USERP={};try{USERP=require('src/data/userPortraits.js').USER_PORTRAITS||{};}catch{}
const DUCK=.3;
// lines = [[key,text,takes,who]]
function createShowSound(prefix,lines=[],rand=Math.random,cues=null){
 const on=()=>!!store.profile?.settings?.sound,mus=()=>!!store.profile?.settings?.music||on();
 const LINE=Object.fromEntries(lines.map(l=>[l[0],l]));
 let alive=true;const live=new Set();let music=null,voice=null,ducked=false,crowdA=[],synthStop=null;
 const added=new Map(),url=k=>added.get(k)||USERP['music:'+k];// added = clips cut out of a pack (add())
 function make(k,vol,loop){if(!alive||!url(k)||typeof Audio==='undefined')return null;const a=new Audio(url(k));a.volume=vol;a.loop=loop;live.add(a);a.addEventListener('ended',()=>live.delete(a));a.play().catch(()=>{});return a;}
 function fadeOut(a,s=.25){if(!a)return;const v0=a.volume;let k=0;const n=Math.max(1,Math.round(s*30));const iv=setInterval(()=>{k++;try{a.volume=Math.max(0,v0*(1-k/n));}catch{}if(k>=n){clearInterval(iv);a.pause();live.delete(a);}},1000/30);}
 const setLevel=()=>{if(music?.a)try{music.a.volume=music.vol*(ducked?DUCK:1);}catch{}if(music?.g)try{music.g.gain.value=music.vol*.5*(ducked?DUCK:1);}catch{}};
 // ---- synth: tiny original cues when the real file isn't in (an organ-ish brass stab, a bright jingle) ----
 const ctx=()=>{try{return audioContext();}catch{return null;}};
 function blip(f,d=.06,v=.08,type='square',when=0,bend=0,dest=null){const a=ctx();if(!a||!on())return;const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(bend)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*bend),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(dest||a.destination);o.start(t);o.stop(t+d+.02);}
 function noise(d=.2,v=.1,hp=800,when=0){const a=ctx();if(!a||!on())return;const t=a.currentTime+when,n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*(1-i/n);
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='highpass';f.frequency.value=hp;g.gain.value=v;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);}
 // a synth music cue: notes [[semitone from A3, beats]] at bpm, looped or once. Lives on the music channel like a file would
 const SYN={
  theme:{bpm:132,loop:true,notes:[[7,1],[12,1],[16,1],[19,2],[16,1],[19,1],[24,3],[0,1],[5,1],[9,1],[12,1],[17,2],[14,1],[12,1],[14,3],[0,1],[7,1],[12,1],[16,1],[19,2],[21,1],[19,1],[16,2],[14,1],[12,1],[11,1],[12,4]]},
  bed:{bpm:96,loop:true,notes:[[0,2],[4,2],[7,2],[4,2],[5,2],[9,2],[12,2],[9,2],[7,2],[11,2],[14,2],[11,2],[5,2],[4,2],[2,2],[-1,2]],soft:true},
  solve:{bpm:150,notes:[[12,.5],[16,.5],[19,.5],[24,1.5],[19,.5],[24,2.5]]},
  win:{bpm:140,notes:[[7,.5],[12,.5],[16,.5],[19,.5],[24,.5],[28,.5],[31,2],[24,.5],[31,3]]},
  bankrupt:{bpm:120,notes:[[12,.5],[11,.5],[10,.5],[9,.5],[8,2.5]],low:true},
  tossup:{bpm:150,notes:[[0,.25],[12,.25],[0,.25],[12,.25]],loop:true,soft:true},
  sting:{bpm:150,notes:[[7,.5],[12,.5],[16,1.5]]},
  think:{bpm:120,notes:[[0,.5],[7,.5],[12,.5],[7,.5]],loop:true,soft:true},
  chunky:{bpm:110,notes:[[0,.75],[3,.25],[5,.75],[6,.25],[7,1],[5,1],[3,.5],[0,1.5]],low:true,loop:true}};
 if(cues)Object.assign(SYN,cues);// a show's own synth cues (Deal or No Deal)
 function synthCue(name,vol){const a=ctx(),c=SYN[name];if(!a||!c||!mus())return null;const g=a.createGain();g.gain.value=vol*.5*(ducked?DUCK:1);g.connect(a.destination);
  const beat=60/c.bpm,len=c.notes.reduce((s,n)=>s+n[1],0)*beat;let stopped=false,timer=null;const start=a.currentTime+.05;
  const play=t0=>{let t=t0;for(const [st,b] of c.notes){const f=220*Math.pow(2,(st+(c.low?-12:0))/12),d=b*beat;
   for(const [m,type,v] of [[1,'sawtooth',.06],[2,'square',.025],[.5,'triangle',.08]]){const o=a.createOscillator(),gg=a.createGain();o.type=type;o.frequency.value=f*m;const vv=v*(c.soft?.5:1);
    gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(vv,t+.02);gg.gain.setValueAtTime(vv*.7,t+d*.6);gg.gain.exponentialRampToValueAtTime(.0005,t+d*.98);o.connect(gg);gg.connect(g);o.start(t);o.stop(t+d);}t+=d;}};
  play(start);if(c.loop){let next=start+len;const tick=()=>{if(stopped)return;if(next-a.currentTime<1){play(next);next+=len;}timer=setTimeout(tick,300);};tick();}
  return {g,len:c.loop?Infinity:len+.1,stop(s=.25){stopped=true;clearTimeout(timer);try{g.gain.setTargetAtTime(0,a.currentTime,Math.max(.02,s/3));setTimeout(()=>g.disconnect(),s*1000+200);}catch{}}};}
 function playMusic(name,vol,loop,fade=.25,from=0){stopMusic(fade);
  const m={name,vol,a:null,g:null,end:null};const real=url(`${prefix}-${name}`);
  if(mus()&&real){m.a=make(`${prefix}-${name}`,vol*(ducked?DUCK:1),loop);if(m.a&&from){const a=m.a,go=()=>{try{if(a.currentTime<from)a.currentTime=from;}catch{}};go();a.addEventListener('loadedmetadata',go,{once:true});}}else if(mus()){const s=synthCue(name,vol);if(s){m.g=s.g;m.syn=s;}}
  music=m;m.done=new Promise(res=>{let fin=false;m.end=()=>{if(!fin){fin=true;res();}};
   if(m.a){m.a.addEventListener('ended',()=>{if(music===m)music=null;m.end();},{once:true});m.a.addEventListener('error',()=>m.end(),{once:true});}
   else if(m.syn&&m.syn.len<Infinity)setTimeout(()=>{if(music===m)music=null;m.end();},m.syn.len*1000);else if(!m.syn)setTimeout(m.end,200);});
  return m;}
 function stopMusic(s=.25){const old=music;music=null;if(old){fadeOut(old.a,s);old.syn?.stop(s);old.end?.();}}
 function stopVoice(){const v=voice;voice=null;if(v){try{v.a?.pause();}catch{}live.delete(v.a);v.done();}if(ducked){ducked=false;setLevel();}}
 function speak(clip,ms,read=1500){stopVoice();const a=on()&&clip?make(clip,1,false):null;const v={a,done:null};
  const p=new Promise(res=>{let fin=false,t=a?0:setTimeout(()=>v.done(),Math.max(200,ms));v.done=()=>{if(fin)return;fin=true;clearTimeout(t);if(voice===v){voice=null;if(ducked){ducked=false;setLevel();}}res();};
   if(a){a.addEventListener('ended',()=>v.done(),{once:true});a.addEventListener('error',()=>{t=setTimeout(()=>v.done(),read);},{once:true});}});
  voice=v;if(a){ducked=true;setLevel();}return p;}
 const sfx={
  click(k=1){blip(1700+Math.random()*300,.022,.05*k,'square');noise(.03,.05*k,3000);},
  ding(i=0){blip(1568,.5,.07,'sine',i*.0);blip(2093,.6,.05,'sine',.02);},
  buzz(){blip(110,.55,.12,'sawtooth');blip(116,.55,.1,'square');},
  bankrupt(){blip(330,.18,.1,'sawtooth',0,.5);blip(220,.5,.1,'sawtooth',.18,.4);},
  buzzer(){blip(880,.12,.09,'square');blip(1320,.18,.07,'square',.1);},
  tick(){blip(1200,.03,.05,'square');},
  bell(){for(let i=0;i<6;i++)blip(2400,.08,.06,'triangle',i*.07);},
  chime(){[1047,1319,1568,2093].forEach((f,i)=>blip(f,.5,.06,'sine',i*.09));},
  spin(){for(let i=0;i<30;i++)blip(1800,.02,.04,'square',i*(.05+i*.006));},
  pop(){blip(660,.08,.08,'triangle',0,1.6);},
  whoosh(){noise(.35,.08,600);},
  rip(){for(let i=0;i<7;i++)noise(.05,.12,1500+i*300,i*.035);},
  crash(){noise(.5,.2,900);blip(140,.3,.16,'square',0,.4);for(let i=0;i<6;i++)blip(1800+Math.random()*2400,.12,.05,'triangle',.05+i*.06);},
  thud(){blip(70,.25,.18,'sine',0,.5);},
  // Family Squabble's own moments: the number one answer, points on the Quick Five board, a zero there, the clock running out,
  // an answer that was already said, an answer appearing, nobody said a word
  top(){sfx.ding();},points(){sfx.ding();},zero(){sfx.buzz();},timeup(){sfx.buzz();},dup(){blip(140,.16,.12,'sawtooth');blip(140,.16,.12,'sawtooth',.2);},said(){sfx.click();},nobody(){sfx.buzz();}};
 // the real recordings win: <prefix>-sfx-<name>(-2...) when the build has them (random take), else the synth blip
 const takesOf=n=>{const out=[];for(const k of [`${prefix}-sfx-${n}`,`${prefix}-sfx-${n}-2`,`${prefix}-sfx-${n}-3`])if(url(k))out.push(k);return out;};
 const fileSfx={};for(const n of Object.keys(sfx)){const takes=takesOf(n);if(!takes.length)continue;const synth=sfx[n];
  sfx[n]=(...a)=>{if(!on())return;const a2=make(takes[Math.floor(rand()*takes.length)],.9,false);if(!a2)synth(...a);fileSfx[n]=a2;};}
 sfx.stop=n=>{const a=fileSfx[n];if(a){fadeOut(a,.15);fileSfx[n]=null;}};
 let bedName='';
 return {
  cue(name,{vol=.75,wait=false,max=12,fade=.25,loop=false,from=0}={}){bedName='';const m=playMusic(name,vol,loop,fade,from);// from = skip that many seconds (a recording that starts with silence)
   return wait?Promise.race([m.done,new Promise(r=>setTimeout(r,max*1000))]):Promise.resolve();},
  bed(name='bed',vol=.36){if(name===bedName&&music?.name===name)return;bedName=name;playMusic(name,vol,true,.4);},
  musicOff(s=.3){bedName='';stopMusic(s);},
  get musicName(){return music?.name||'';},
  // (the show's own takes + the house crowd every show shares, houseCrowd.js; a big cheer gets clapping under it)
  crowd(kind='applause',vol=.45){for(const a of crowdA)fadeOut(a,.45);crowdA=[];if(!mus())return;const add=(k,v)=>{const t=crowdTake(prefix,k),a=t&&make(t.key,Math.min(1,v*t.gain),false);if(a)crowdA.push(a);};
   add(kind,vol);if(kind==='cheer'&&vol>=.5&&prefix!=='deal')add('applause',vol*.6);},
  // the whole house on its feet: two different cheers and clapping at once, over whatever the crowd was still doing
  roar(vol=1){if(!mus())return;for(const [k,v] of [['cheer',1],['applause',.95],['cheer',.8],['applause',.6]]){const t=crowdTake(prefix,k),a=t&&make(t.key,Math.min(1,vol*v*t.gain),false);if(a)crowdA.push(a);}},
  // the crowd comes down (or up) to k of what it is now, over s seconds, and keeps going
  crowdTo(k=.4,s=.6){for(const a of crowdA){const v0=a.volume,n=Math.max(1,Math.round(s*20));let i=0;const iv=setInterval(()=>{i++;try{a.volume=Math.max(0,Math.min(1,v0*(1+(k-1)*Math.min(1,i/n))));}catch{}if(i>=n||a.ended||a.paused)clearInterval(iv);},50);}},
  crowdOff(s=.6){for(const a of crowdA)fadeOut(a,s);crowdA=[];},
  // seconds of the audience's reaction still to come (0 = quiet): a shot can wait for it instead of cutting it off
  crowdLeft(){let m=0;for(const a of crowdA)if(!a.paused&&!a.ended)m=Math.max(m,(a.duration||4)-a.currentTime);return m;},
  // the host (or announcer) says line `key` (random take); p.text = the caption
  // a line can also list REAL recordings (L[4] = [[asset key, their words]..]): played most of the time when the build has them
  say(key,{extra=0,text=null}={}){const L=LINE[key];const real=text==null&&L&&L[4]?L[4].filter(r=>url(r[0])):[];
   const useReal=real.length&&(!(L[2]>0)||rand()<.65),r=useReal?real[Math.floor(rand()*real.length)]:null;
   const t=r?r[1]:text??(L?L[1]:'');const clip=r?r[0]:L&&L[2]>0?`${prefix}-v-${key}-${1+Math.floor(rand()*L[2])}`:null;
   const has=on()&&clip&&url(clip);const p=speak(has?clip:null,Math.max(1100,t.length*60)+extra,Math.max(1100,t.length*60));p.text=t;p.who=L?L[3]:'host';return p;},
  // the announcer says a contestant's name: the show's own (<prefix>-nm-<slug>: Mega Money Quiz) or the game shows' shared one
  // (ann-nm-<slug>), both by tools/gameshow/announcer.mjs; an unknown name = a short beat
  name(n){const nk=require('src/data/tpirVoice.js').nameKey(n),k=url(prefix+'-'+nk)?prefix+'-'+nk:'ann-'+nk,has=on()&&url(k);return speak(has?k:null,700,700);},
  // a recording by its file name after the prefix (a question read out, Chunky's mumble); the caption's reading time when it isn't in
  clip(k,text='',ms=null){const has=on()&&url(`${prefix}-${k}`),p=speak(has?`${prefix}-${k}`:null,ms??Math.max(900,text.length*48),ms??Math.max(900,text.length*48));p.text=text;p.has=!!has;return p;},
  hasClip:k=>!!url(`${prefix}-${k}`),
  // a clip that isn't a file of its own (Family Squabble's questions come 16 to a file): its mp3 bytes
  add(k,bytes){if(!alive||typeof Blob==='undefined')return;added.set(`${prefix}-${k}`,URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})));},
  // a line with no recording: caption only, timed to reading speed
  line(text,ms){const p=speak(null,ms??Math.max(1100,text.length*60));p.text=text;return p;},
  hasLine:k=>!!LINE[k],text:k=>LINE[k]?.[1]||'',
  skip(){stopVoice();},
  get talking(){return !!voice;},
  sfx,
  // the Pause card: everything that sounds waits, and goes on from there
  hold(on){for(const a of live){if(on){if(!a.paused){a._held=true;a.pause();}}else if(a._held){a._held=false;a.play().catch(()=>{});}}},
  stop(){alive=false;stopVoice();stopMusic(0);crowdA=[];for(const a of live)try{a.pause();}catch{}live.clear();for(const u of added.values())URL.revokeObjectURL(u);added.clear();}};}
Object.assign(exports,{createShowSound});
