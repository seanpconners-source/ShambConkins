// LITTLE BUFF BOYS sounds, all synthesized: the host's off-key singing voice (sawtooth through two vowel formants with
// a wobble, pitch slips and the odd voice crack), his babble, a cheesy studio band, the crowd and the effects.
// The theme song is our own (words in THEME, tune in TUNE).
const {Audio}=require('src/gameAudio.js');
const {audioContext}=require("src/audio.js");
const {store}=require("src/state.js");
const on=()=>!!store.profile?.settings?.sound;
let bus=null,noiseBuf=null,dest=null,bandGain=null;
function ctx(){if(!on())return null;const a=audioContext();if(!a)return null;if(!bus||bus.context!==a){bus=a.createGain();bus.gain.value=.9;bus.connect(a.destination);}return a;}
function nbuf(a){if(!noiseBuf||noiseBuf.sampleRate!==a.sampleRate){noiseBuf=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}return noiseBuf;}
const VOWEL={a:[800,1200],e:[500,1900],i:[330,2300],o:[520,880],u:[340,800],m:[280,1100]};
function vowelOf(s){const m=(s||'').toLowerCase().match(/[aeiouy]/);return m?(m[0]==='y'?'i':m[0]):'m';}
// one sung/spoken syllable: f Hz from t0 for dur, vowel, glide to f2
function syl(a,t0,f,dur,v='a',{vol=.12,f2=null,wob=5.5,dep=.025,crack=false}={}){
 try{const o=a.createOscillator(),o2=a.createOscillator(),lfo=a.createOscillator(),lg=a.createGain(),m=a.createGain(),g=a.createGain();
  o.type='sawtooth';o2.type='square';o2.detune.value=8;lfo.frequency.value=wob;lg.gain.value=f*dep;lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
  o.frequency.setValueAtTime(f*.94,t0);o.frequency.linearRampToValueAtTime(f,t0+.06);o2.frequency.setValueAtTime(f*.94,t0);o2.frequency.linearRampToValueAtTime(f,t0+.06);
  if(f2){o.frequency.linearRampToValueAtTime(f2,t0+dur);o2.frequency.linearRampToValueAtTime(f2,t0+dur);}
  if(crack){o.frequency.setValueAtTime(f*2.02,t0+dur*.55);o2.frequency.setValueAtTime(f*2.02,t0+dur*.55);o.frequency.setValueAtTime(f,t0+dur*.7);o2.frequency.setValueAtTime(f,t0+dur*.7);}
  const [F1,F2]=VOWEL[v]||VOWEL.a,b1=a.createBiquadFilter(),b2=a.createBiquadFilter();b1.type=b2.type='bandpass';b1.frequency.value=F1;b2.frequency.value=F2;b1.Q.value=6;b2.Q.value=9;
  const s2=a.createGain();s2.gain.value=.4;o.connect(m);o2.connect(s2);s2.connect(m);m.connect(b1);m.connect(b2);b1.connect(g);b2.connect(g);g.connect(bus);
  g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.04);g.gain.setValueAtTime(vol,t0+Math.max(.05,dur-.06));g.gain.exponentialRampToValueAtTime(.0001,t0+dur+.04);
  o.start(t0);o2.start(t0);lfo.start(t0);o.stop(t0+dur+.08);o2.stop(t0+dur+.08);lfo.stop(t0+dur+.08);}catch(e){}
}
function tone(a,t0,f,dur,{type='square',vol=.04,to=null}={}){try{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+dur);
 g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(dest||bus);o.start(t0);o.stop(t0+dur+.02);}catch(e){}}
function hiss(a,t0,dur,{vol=.08,freq=2000,q=.8,type='bandpass',to=null}={}){try{const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=nbuf(a);s.loop=true;f.type=type;f.frequency.setValueAtTime(freq,t0);if(to)f.frequency.exponentialRampToValueAtTime(to,t0+dur);f.Q.value=q;
 g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f);f.connect(g);g.connect(dest||bus);s.start(t0,Math.random()*.5);s.stop(t0+dur+.02);}catch(e){}}

// THE THEME (our own words + tune). Lines are shown karaoke-style; each syllable is [text, semitone above C4, beats].
const THEME=[
 [['Lit',7,1],['tle',7,1],['buff',9,1],['boys!',4,2],['Buff',12,1],['boys!',12,2],['Lit',7,1],['tle',7,1],['buff',9,1],['boys!',4,2],['Buff',14,1],['boys!',14,2]],
 [['Tee',12,1],['ny',11,1],['lit',9,1],['tle',7,1],['legs',9,2],['and',7,1],['big',5,1],['old',4,2],['toys!',2,2]],
 [['Oil',7,1],['\'em',7,1],['up',9,1],['and',7,1],['watch',12,2],['\'em',11,1],['flex,',9,3]],
 [['Lit',7,1],['tle',7,1],['buff',9,1],['boys,',4,1],['who\'s',2,1],['gon',4,1],['na',5,1],['be',7,2],['next?!',14,4]]];
const BPM=118;
// sings the theme from now; returns {lines:[{t,syl:[{t,d,text}]}], dur} for the karaoke text
function singTheme(){
 const a=ctx(),beat=60/BPM,lines=[];let t=.35;const t0=a?a.currentTime:0;
 for(const line of THEME){const L={t,syl:[]};for(const [text,st,b] of line){const d=b*beat*.92,miss=(Math.random()-.5)*1.4+(Math.random()<.18?(Math.random()<.5?-1.6:1.4):0);
   const f=261.6*Math.pow(2,(st+miss)/12);L.syl.push({t,d,text});
   if(a){syl(a,t0+t+(Math.random()-.4)*.05,f,d,vowelOf(text),{vol:.13,crack:b>=3&&Math.random()<.45,wob:5+Math.random()*2,dep:.03,f2:b>=3?f*(Math.random()<.5?.97:1.03):null});
    // the band: a bass note + snare/kick per beat under him
    for(let q=0;q<b;q++){const tt=t0+t+q*beat;tone(a,tt,65.4*Math.pow(2,([0,0,5,7][Math.floor((t/beat+q)/4)%4])/12),beat*.8,{type:'triangle',vol:.06});
     tone(a,tt,110,.12,{type:'sine',vol:.09,to:40});if(q%2)hiss(a,tt,.09,{vol:.05,freq:3500});}}
   t+=b*beat;}
  lines.push(L);t+=beat*.6;}
 return {lines,dur:t+.3};
}
// spoken babble for a host line (one syllable per vowel group), excited and rising
function say(text,{pitch=150,vol=.1,shout=false}={}){
 const a=ctx();if(!a)return;const parts=(text.match(/[a-z']+|[!?]/gi)||[]).filter(p=>/[a-z]/i.test(p)).slice(0,14);let t=a.currentTime+.02;
 parts.forEach((w,i)=>{const n=Math.max(1,(w.match(/[aeiouy]+/gi)||[]).length);for(let k=0;k<n;k++){const d=shout?.14:.1,f=pitch*(1+.18*Math.sin(i*1.7+k)+(shout?.35:0)+(i===parts.length-1?.25:0));syl(a,t,f,d,vowelOf(w),{vol,wob:7,dep:.05});t+=d+.025;}t+=.04;});
}
// the real studio audience (gameshow/houseCrowd.js) for dur s, faded out; false = not in this build (the synth one plays)
function house(kind,vol,dur){const t=require('src/engines/gameshow/houseCrowd.js').crowdTake('lbb',kind);if(!t||typeof Audio==='undefined')return false;let url;try{url=require('src/data/userPortraits.js').USER_PORTRAITS['music:'+t.key];}catch{}if(!url)return false;
 const a=new Audio(url),v=Math.min(1,vol*t.gain);a.volume=v;houseLive.add(a);a.addEventListener('ended',()=>houseLive.delete(a));a.play().catch(()=>{});const end=performance.now()+dur*1000;
 const iv=setInterval(()=>{if(!houseLive.has(a))return clearInterval(iv);const left=(end+500-performance.now())/500;if(left<1)a.volume=Math.max(0,v*left);if(left<=0){a.pause();houseLive.delete(a);clearInterval(iv);}},50);return true;}
const houseLive=new Set();
// a crowd clapping for dur s (k = how hard)
function applause(dur=1.6,k=1){const a=ctx();if(!a||house('applause',.3+.25*k,dur))return;const t0=a.currentTime,n=Math.round(dur*28*k);for(let i=0;i<n;i++){hiss(a,t0+Math.random()*dur,.05+Math.random()*.04,{vol:.035+.03*Math.random(),freq:1100+Math.random()*1800,q:1.6});}hiss(a,t0,dur,{vol:.025*k,freq:1600,q:.4});}
function cheer(k=1){const a=ctx();if(!a)return;if(house('cheer',.45+.2*k,5)){house('applause',.3*k,4);return;}const t0=a.currentTime;for(let i=0;i<6;i++)syl(a,t0+Math.random()*.2,180+Math.random()*260,.6+Math.random()*.4,['a','o','e'][i%3],{vol:.03*k,wob:4,dep:.06,f2:300+Math.random()*200});applause(1.4,k);}
function aww(){const a=ctx();if(!a||house('aww',.55,6))return;const t0=a.currentTime;for(let i=0;i<5;i++)syl(a,t0+Math.random()*.1,220+Math.random()*120,.9,'a',{vol:.03,f2:140+Math.random()*40,wob:3});}
const SFX={
 click(acc){const a=ctx();if(a)tone(a,a.currentTime,acc?1500:1000,.04,{type:'square',vol:acc?.05:.03});},
 swish(){const a=ctx();if(a)hiss(a,a.currentTime,.16,{vol:.08,freq:900,to:3500});},
 flex(grade){const a=ctx();if(!a)return;const t=a.currentTime;if(grade==='perfect'){tone(a,t,880,.12,{vol:.05});tone(a,t+.07,1320,.18,{vol:.05});}else if(grade==='good')tone(a,t,660,.12,{vol:.05});else tone(a,t,180,.2,{type:'sawtooth',vol:.05,to:90});},
 pump(level){const a=ctx();if(a){hiss(a,a.currentTime,.09,{vol:.07,freq:500+level*900,q:2});tone(a,a.currentTime,90+level*120,.08,{type:'sine',vol:.05});}},
 creak(){const a=ctx();if(!a)return;const t=a.currentTime;for(let i=0;i<5;i++)tone(a,t+i*.03,120+Math.random()*60,.03,{type:'sawtooth',vol:.04});},
 pop(){const a=ctx();if(!a)return;const t=a.currentTime;hiss(a,t,.5,{vol:.35,freq:600,q:.5,type:'lowpass',to:150});tone(a,t,80,.3,{type:'sine',vol:.3,to:30});hiss(a,t+.05,.9,{vol:.08,freq:3000,to:600});},
 bank(){const a=ctx();if(!a)return;const t=a.currentTime;[523,659,784,1047].forEach((f,i)=>tone(a,t+i*.06,f,.16,{type:'triangle',vol:.05}));},
 honk(){const a=ctx();if(!a)return;const t=a.currentTime;syl(a,t,330,.22,'a',{vol:.16,f2:250,wob:22,dep:.08});syl(a,t+.24,300,.18,'a',{vol:.13,f2:220,wob:22,dep:.08});},
 step(){const a=ctx();if(a)tone(a,a.currentTime,160,.06,{type:'sine',vol:.08,to:80});},
 trip(){const a=ctx();if(!a)return;const t=a.currentTime;tone(a,t,400,.35,{type:'square',vol:.05,to:90});hiss(a,t+.2,.2,{vol:.12,freq:300,type:'lowpass'});},
 glug(n=6){const a=ctx();if(!a)return;const t=a.currentTime;for(let i=0;i<n;i++){tone(a,t+i*.22,200+Math.random()*80,.12,{type:'sine',vol:.1,to:90});hiss(a,t+i*.22,.1,{vol:.04,freq:700,q:3});}},
 drum(){const a=ctx();if(!a)return;const t=a.currentTime;for(let i=0;i<16;i++)hiss(a,t+i*.05,.05,{vol:.04+i*.004,freq:2500});tone(a,t+.85,90,.4,{type:'sine',vol:.2,to:40});hiss(a,t+.85,.6,{vol:.12,freq:5000});},
 ding(){const a=ctx();if(a){tone(a,a.currentTime,1568,.6,{type:'sine',vol:.07});tone(a,a.currentTime,2093,.5,{type:'sine',vol:.04});}},
 buzz(){const a=ctx();if(a)tone(a,a.currentTime,110,.35,{type:'sawtooth',vol:.06});},
 cut(){const a=ctx();if(!a)return;const t=a.currentTime;hiss(a,t,.18,{vol:.25,freq:1800,q:.6,to:300});tone(a,t,60,.12,{type:'sine',vol:.25,to:30});},
 water(){const a=ctx();if(!a)return;const t=a.currentTime;tone(a,t,880,.1,{vol:.06});tone(a,t+.1,880,.1,{vol:.06});}};
// a beat loop for the rounds: kick on each beat, hats between (call with the beat times relative to now).
// Returns {stop()} that cuts the band dead (STOP THE MUSIC, HARD!).
// With the recording in (a real party band, src/data/rhythmSongs.js) that plays instead, sped up and slowed down so that its beat lands on every one of ours.
const BAND=()=>{try{return require("src/engines/beatSong.js").songsFor('buff')[0]||null;}catch{return null;}};
let bandBuf=null,bandLoad=null;
function loadBand(){const q=BAND(),a=q&&ctx();if(!a||bandLoad||store.profile?.settings?.music===false)return;bandLoad=fetch(USERP['music:jb-'+q.slug]).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(b=>{bandBuf=b;},()=>{bandLoad=null;});}
function realBand(a,gn,beats,again){const q=BAND();if(!q||!bandBuf||!beats.length)return false;const sb=60/q.bpm,bar=4*sb,len=Math.min(bandBuf.duration,q.bars*bar),t0=a.currentTime;
 if(!again)bandBar=(bandBar+8)%Math.max(1,q.bars-14);
 // so many of the song's beats per interval that the speed stays close to its own; the first call lands on a bar line
 const R=[],P=[bandBar*bar+bar];for(let i=0;i<beats.length;i++){const d=i+1<beats.length?beats[i+1]-beats[i]:sb,n=Math.max(1,Math.round(d/sb));R.push(n*sb/d);P.push(P[i]+n*sb);}
 let i=beats.findIndex(b=>b>0);i=i<0?beats.length-1:i-1;const r=R[Math.max(0,i)],at=i<0?P[0]-beats[0]*r:P[i]-beats[i]*r;
 const s=a.createBufferSource(),g=a.createGain();s.buffer=bandBuf;g.gain.value=.5;s.connect(g);g.connect(gn);s.loop=true;s.loopStart=0;s.loopEnd=len;
 s.playbackRate.setValueAtTime(r,t0);for(let k=Math.max(0,i+1);k<beats.length;k++)s.playbackRate.setValueAtTime(R[k],t0+beats[k]);
 s.start(t0,((at%len)+len)%len);gn._src=s;return true;}
let bandBar=-8;
function band(beats,from=0){const a=ctx();if(!a)return {stop(){}};const t0=a.currentTime,gn=a.createGain();gn.connect(bus);dest=gn;bandGain=gn;
 if(realBand(a,gn,from?beats.map(b=>b-from):beats,from>0)){dest=null;return {real:true,stop(){try{const n=a.currentTime;gn.gain.cancelScheduledValues(n);gn.gain.setValueAtTime(gn.gain.value,n);gn.gain.linearRampToValueAtTime(0,n+.015);setTimeout(()=>{try{gn._src.stop();gn.disconnect();}catch(e){}},80);}catch(e){}}};}
 try{beats.forEach((b,i)=>{const t=t0+b-from;if(t<t0)return;tone(a,t,100,.14,{type:'sine',vol:.1,to:40});
  tone(a,t,65.4*Math.pow(2,[0,0,3,5,7,5,3,0][i%8]/12),.22,{type:'triangle',vol:.05});if(i%2)tone(a,t,261.6*Math.pow(2,[7,9,7,4][(i>>1)%4]/12),.16,{type:'square',vol:.025});
  const nb=beats[i+1];if(nb)hiss(a,t+(nb-b)/2,.05,{vol:.04,freq:6000});});}finally{dest=null;}
 return {stop(){try{const n=a.currentTime;gn.gain.cancelScheduledValues(n);gn.gain.setValueAtTime(gn.gain.value,n);gn.gain.linearRampToValueAtTime(0,n+.015);setTimeout(()=>{try{gn.disconnect();}catch(e){}},80);}catch(e){}}};}
function hush(){stopClip(.02);try{bus?.disconnect();}catch(e){}bus=null;}
Object.assign(exports,{hush,THEME,BPM,singTheme,say,applause,cheer,aww,SFX,band});
// THE SKETCH'S OWN AUDIO (owner, Dec 16: "use as much of the audio as you can"): clips cut from the owner's recording of
// the sketch, assets/music/lbb-<key>.mp3 (music:lbb-<key>, fetched the first time the game opens). One voice at a time:
// a new clip cuts the one before. DUR = clip lengths, so the show keeps its timing with the sound off or a clip missing.
const DUR={warm:4.45,presents:5.6,theme:28.7,runout:9.12,crop:7,year:9.28,bossup:2.35,calvin:3.1,whereyou:1,'cal-no':1.02,shy:2.76,
 clapbed:6.78,loves:5.57,'cal-good':4.38,helping:2.64,judge:6.88,'cal-nojudge':1.55,noproblem:1.56,showem:1.29,hype1:2,hype2:4.2,hype3:2.1,hype4:3.15,
 'stop-a':1.55,'stop-b':4.2,pick:5.06,number1:2.42,goose:23.2,tuesday:19.15,'stop-c':1.7,kill:2.75,goliath:3.75,'cal-troll':1.07,trollboy:9.16};
let USERP={};try{USERP=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
const bufs={},loading={},played=[];let voice=null;
const clipURL=k=>USERP['music:lbb-'+k];
function loadClips(){const a=ctx();if(!a||typeof fetch==='undefined')return;loadBand();for(const k of Object.keys(DUR)){const u=clipURL(k);if(!u||bufs[k]||loading[k])continue;loading[k]=1;
 fetch(u).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(buf=>{bufs[k]=buf;}).catch(()=>{loading[k]=0;});}}
// waits (up to ms) until every clip that exists is decoded
async function clipsReady(ms=6000){loadClips();const end=Date.now()+ms;while(Date.now()<end){if(!on())return;const miss=Object.keys(DUR).filter(k=>clipURL(k)&&!bufs[k]&&loading[k]);if(!miss.length)return;await new Promise(r=>setTimeout(r,100));}}
const hasClip=k=>!!(on()&&bufs[k]);
const clipLen=k=>bufs[k]?.duration||DUR[k]||0;
function stopClip(fade=.08){if(!voice)return;const v=voice;voice=null;try{const a=v.g.context,t=a.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setValueAtTime(v.g.gain.value,t);v.g.gain.linearRampToValueAtTime(.0001,t+fade);v.s.stop(t+fade+.02);}catch(e){}}
// plays clip k; returns true when it plays
function clip(k,{vol=1}={}){const a=ctx();if(!a||!bufs[k])return false;stopClip(.05);try{const s=a.createBufferSource(),g=a.createGain();s.buffer=bufs[k];g.gain.value=vol;s.connect(g);g.connect(bus);s.start();voice={s,g};played.push(k);if(played.length>80)played.shift();s.onended=()=>{if(voice&&voice.s===s)voice=null;};return true;}catch(e){return false;}}
// the band ducks under the sketch's voices
function duck(on_,k=.25){if(!bandGain)return;try{const g=bandGain,a=g.context,t=a.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(on_?k:1,t+.15);}catch(e){}}
Object.assign(exports,{bandReady:()=>!!bandBuf,loadClips,clipsReady,hasClip,clipLen,clip,stopClip,duck,CLIP_DUR:DUR,played});
