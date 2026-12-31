// EVERY VOICE ON EVERY PHONE (owner, Dec 30: "No voices are heard on my friends iphone. Can you be sure this works on all devices as intended").
// There is no Safari here, so Chromium gets its worst habits, one at a time, and each talking game must still be heard:
//   safari = the usual rules (sound only after a tap, no element volume), refuse = the browser won't decode any MP3, hang = it never answers,
//   mute = it hands back silence, old = an iPhone before iOS 14.1 (callbacks only, no promise; no audioSession, so the ring switch must be got round),
//   slow = every sound file takes 3 s to come down.
//   node tests/voices-ios.mjs [modes] [ids]      (JOBS=3 pages at once)
process.env.SHAMB_GATE='1';const {chromium,browserLaunchOptions,appURL}=await import('./lib.mjs');
const MODES=(process.argv[2]||'safari,refuse,hang,mute,old,slow').split(','),IDS=(process.argv[3]||'sound-test,mega-shamb,louder-than-hell,hidden-temple,wheel-of-fortune,family-squabble,little-buff-boys,clock-game,trivia-hardcore').split(',');
let bad=0;const RULES=mode=>{globalThis.__scApple=true;const P=HTMLMediaElement.prototype,play=P.play,I=globalThis.__v={refused:0,heard:[],mode,asked:0};let inTap=false;
 for(const e of ['touchend','pointerup','click','keydown'])addEventListener(e,()=>{inTap=true;setTimeout(()=>{inTap=false;},0);},true);
 P.play=function(){if(this.tagName==='AUDIO'&&!inTap&&!this.__ok){I.refused++;return Promise.reject(new DOMException('not allowed','NotAllowedError'));}this.__ok=true;return play.call(this);};
 Object.defineProperty(P,'volume',{get(){return 1;},set(){}});
 const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){const b=this.buffer;if(b?.duration>.55&&this.context.state==='running'){const d=b.getChannelData(0);let m=0;for(let i=0;i<d.length;i+=9)m=Math.max(m,Math.abs(d[i]));if(m>.02)I.heard.push(+b.duration.toFixed(2));}return st.apply(this,a);};
 const B=BaseAudioContext.prototype,D=B.decodeAudioData;B.decodeAudioData=function(b,ok,no){I.asked++;const u=new Uint8Array(b,0,4),mp3=u[0]===255&&(u[1]&0xe0)===0xe0||u[0]===73&&u[1]===68&&u[2]===51,p=D.call(this,b);
  const q=!mp3?p:mode==='refuse'?p.then(()=>{throw new DOMException('Decoding failed','EncodingError');}):mode==='hang'?new Promise(()=>{}):mode==='mute'?p.then(x=>this.createBuffer(1,x.length,x.sampleRate)):p;
  if(mode==='old'){if(!ok)throw new TypeError('Not enough arguments');q.then(ok,no);return undefined;}if(ok)q.then(ok,no||(()=>{}));return q;};
 if(mode==='old'){delete AudioContext.prototype.createStereoPanner;delete B.createStereoPanner;delete Navigator.prototype.audioSession;}
 if(mode==='slow'){const F=fetch;globalThis.fetch=(u,o)=>/\ba\/\w+\.(mp3|bin)/.test(String(u?.url||u))?new Promise(r=>setTimeout(r,3000)).then(()=>F(u,o)):F(u,o);}};
const browser=await chromium.launch({...browserLaunchOptions(),args:['--autoplay-policy=document-user-activation-required']}),URL0=await appURL(),W=390,H=780;
async function one(mode,id){const ctx=await browser.newContext({viewport:{width:W,height:H},hasTouch:true}),p=await ctx.newPage(),errs=[],out=[];const ok=(c,m)=>{if(!c)bad++;out.push((c?'  ok   ':'  FAIL ')+m);};p.on('pageerror',e=>errs.push(e.message));
 try{await p.addInitScript(RULES,mode);await p.route(/wikipedia|wikimedia|shambconkins\.loki/,r=>r.abort());await p.goto(URL0);await p.waitForSelector('.title-screen',{timeout:60000});
  await p.evaluate(()=>{const s=ShambConkins.store.profile.settings;s.sound=s.music=true;});await p.touchscreen.tap(W/2,6);
  if(id==='sound-test'){// Settings > Sound test, by hand
   await p.evaluate(()=>document.querySelector('[data-action="settings"]').click());await p.waitForSelector('[data-action="sound-test"]');await p.locator('[data-action="sound-test"]').tap();await p.waitForFunction(()=>/Sound test/.test(document.querySelector('#dialog')?.innerText||'')&&/The voice/.test(document.querySelector('#dialog').innerText),null,{timeout:20000});
   const T=await p.evaluate(()=>document.querySelector('#dialog').innerText.replace(/\s+/g,' '));await p.waitForTimeout(900);ok(/You should hear/.test(T)&&/awake/.test(T)&&await p.evaluate(()=>__v.heard.length>0),T.slice(0,420));await p.screenshot({path:`local-test-reports/screenshots/sound-test-${mode}.png`}).catch(()=>{});ok(!errs.length,'no errors '+errs.join(' | '));await ctx.close();console.log(`-- ${mode} ${id}\n${out.join('\n')}`);return;}
  await p.evaluate(id=>{void ShambConkins.requestGame({id,origin:'arcade',solo:true,alone:true,quick:true,guide:/mega-shamb|louder/.test(id)?undefined:{from:'guide'}});},id);await p.waitForFunction(()=>ShambConkins.store.session?.debug,null,{timeout:60000,polling:200});
  if(id==='mega-shamb'||id==='louder-than-hell'){// each voice says one line, through the game's own mouth
   await p.waitForFunction(()=>ShambConkins.store.session.debug.vo,null,{timeout:20000,polling:200});await p.waitForTimeout(1200);
   const r=await p.evaluate(async id=>{const s=ShambConkins.store.session,V=s.debug.vo,mod=ShambConkins.mod;let L;if(id==='mega-shamb'){const {CLIPS}=mod('src/data/megaVoiceClips.js'),{TALK,SCENES}=mod('src/data/megaStory.js'),{SHOUT,TAUNT,BOSS,keyOf}=mod('src/data/megaVoice.js'),seen={};
      const add=(w,t)=>{if(!seen[w]&&t&&CLIPS[w]?.[keyOf(t)])seen[w]=t;};for(const T of Object.values(TALK))for(const q of T)add(q[0],q[2]);for(const T of Object.values(SHOUT))for(const q of T)add(q[0],q[2]);for(const [w,T] of Object.entries(TAUNT))for(const t of T)add(w,t);for(const B of Object.values(BOSS))for(const t of B.start)add(B.v,t);/* every machine has its own voice */for(const P of Object.values(SCENES).flat())for(const q of P?.lines||P?.say||[])add(q[0],q[2]??q[1]);L=Object.entries(seen);}
     else{const {TALK,HAIL,LATER}=mod('src/data/metalStory.js');L=[...[0,1,2].map(i=>[String(i),TALK.help[i][0]]),['mc',Object.values(HAIL)[0]],['n',Object.values(LATER)[0]]].filter(([w,t])=>V.has(w,t));}
     const res=[];for(const [w,t,again=0] of L){const H=V.speak(w,t,{late:9});if(!H){res.push([w,'no clip']);continue;}const t0=performance.now();while(!H.src&&!H.over&&performance.now()-t0<9500)await new Promise(r=>setTimeout(r,20));if(!H.src&&H.dead&&again<4){L.push([w,t,again+1]);continue;}/* the game itself had something to say */res.push([w,H.src?Math.round(performance.now()-t0):'silent']);await new Promise(r=>setTimeout(r,60));}V.hush();return res;},id);
   ok(r.length>=(id==='mega-shamb'?9:3)&&r.every(q=>typeof q[1]==='number'),`${r.length} voices speak: ${r.map(q=>q.join(' ')).join(', ')} ms`);}
  else{const n0=0;let n=0;for(let k=0;k<(mode==='slow'?26:16)&&n<2;k++){await p.waitForTimeout(1000);if(id==='hidden-temple'&&n<1&&k%3===2)await p.touchscreen.tap(W/2,H*.915);/* LET'S GO */n=await p.evaluate(()=>__v.heard.length)-n0;}ok(n>=2,`the show is heard: ${n} long clips`);}
  const q=await p.evaluate(()=>({refused:__v.refused,h:ShambConkins.mod('src/gameAudio.js').health,loud:!!navigator.audioSession&&navigator.audioSession.type,hush:ShambConkins.mod('src/gameAudio.js').loudness?.()}));
  ok(q.h.failed===0,`nothing undecoded (browser ${q.h.browser}, our own ${q.h.own}${q.h.last?', last: '+q.h.last:''})`);if(/refuse|hang|mute/.test(mode))ok(q.h.own>0&&q.h.browser===0,'our own decoder did it');else ok(q.h.own===0,'the browser did it');
  if(mode==='old')ok(q.hush==='loop','the ring switch on silent is got round');ok(q.refused===0,'no sound was refused');ok(!errs.length,'no errors '+errs.slice(0,2).join(' | '));
 }catch(e){ok(false,String(e.message||e).slice(0,200));}await ctx.close().catch(()=>{});console.log(`-- ${mode} ${id}\n${out.join('\n')}`);}
const todo=MODES.flatMap(m=>IDS.map(id=>[m,id]));await Promise.all(Array.from({length:+(process.env.JOBS||3)},async()=>{for(let q;(q=todo.shift());)await one(...q);}));
await browser.close();console.log(bad?`VOICES: ${bad} problem(s)`:'VOICES OK ON EVERY PHONE');process.exit(bad?1:0);
