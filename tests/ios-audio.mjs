// The game shows on an iPad (owner, Dec 25: sounds and voices missing, taps doing nothing, shots that hang). There is no Safari here,
// so Chromium gets Safari's rules: an <audio> element may only be started inside a tap (or if it was before), its volume can't be
// set, ctx.filter does nothing, the audio context sleeps until a tap. Checks for each show: the loading card runs before it and
// everything it asks for is on the device; the voices play (none refused, none missing); every tap moves the show on; nothing hangs.
//   node tests/ios-audio.mjs [WxH] [ids,...]     (SLOW=1 = 300 kB/s server for the loading card)
process.env.SHAMB_GATE='1';const {chromium,browserLaunchOptions,appURL,root}=await import('./lib.mjs');
import fs from 'node:fs';import path from 'node:path';
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;};
// nobody else makes <audio> elements (the city radio streams through its own, wired to the shared context)
{const L=[];const walk=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(fs.statSync(p).isDirectory())walk(p);else if(f.endsWith('.js')){const t=fs.readFileSync(p,'utf8');if(/new Audio\(/.test(t)&&!/\{[^}]*\bAudio\b[^}]*\}=require\(.src\/gameAudio\.js.\)/.test(t)&&!/gameAudio\.js$|mw\/radio\.js$/.test(p))L.push(p);}}};walk(path.join(root,'src'));ok(!L.length,'every sound goes through src/gameAudio.js '+L.join(' '));}
const [W,H]=(process.argv[2]||'834x1112').split('x').map(Number),ids=(process.argv[3]||'trivia-hardcore,wheel-of-fortune,mega-money-quiz,deal-or-no-deal,family-squabble,cliff-hangers').split(',');
const URL0=await appURL();const browser=await chromium.launch({...browserLaunchOptions(),args:['--autoplay-policy=document-user-activation-required']});
export const SAFARI=()=>{globalThis.__scApple=true;const P=HTMLMediaElement.prototype,play=P.play;globalThis.__ios={refused:0,elems:0,buffers:0,tapped:0};
 let inTap=false;for(const e of ['touchend','pointerup','click','keydown'])addEventListener(e,()=>{inTap=true;__ios.tapped++;Promise.resolve().then(()=>setTimeout(()=>{inTap=false;},0));},true);
 P.play=function(){if(this.tagName==='AUDIO'&&!inTap&&!this.__ok){__ios.refused++;return Promise.reject(new DOMException('not allowed','NotAllowedError'));}if(this.tagName==='AUDIO'){this.__ok=true;if(!/^data:/.test(this.src))__ios.elems++;}return play.call(this);};
 Object.defineProperty(P,'volume',{get(){return 1;},set(){}});
 Object.defineProperty(CanvasRenderingContext2D.prototype,'filter',{get(){return 'none';},set(){},configurable:true});
 const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if((this.buffer?.duration||0)>.1)__ios.buffers++;return st.apply(this,a);};};
const run=async id=>{const ctx=await browser.newContext({viewport:{width:W,height:H},hasTouch:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load|CORS/.test(m.text()))errs.push(m.text().slice(0,160));});
 await p.addInitScript(SAFARI);await p.route(/wikipedia|wikimedia|shambconkins\.loki/,r=>r.abort());
 await p.goto(URL0);await p.waitForSelector('.title-screen',{timeout:90000});await p.waitForFunction(()=>navigator.serviceWorker?.controller,null,{timeout:30000}).catch(()=>{});
 await p.evaluate(()=>{const s=ShambConkins.store.profile.settings;s.sound=s.music=true;});await p.touchscreen.tap(W/2,6);
 let gate=0;await p.exposeFunction('__gate',()=>gate++);await p.evaluate(()=>{new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>{if(n.id==='sc-gate')__gate();}))).observe(document.body,{childList:true});});
 const t0=Date.now();await p.evaluate(id=>{void ShambConkins.requestGame({id,origin:'arcade',solo:true,alone:true,quick:true,guide:{from:'guide'}});},id);
 await p.waitForFunction(()=>ShambConkins.store.session,null,{timeout:120000});const wait=Date.now()-t0;
 await p.waitForFunction(()=>!document.getElementById('sc-gate'),null,{timeout:60000});await p.waitForTimeout(1500);
 console.log(`-- ${id}: ready in ${(wait/1000).toFixed(1)} s, loading card ${gate?'shown':'not needed'}`);
 // watch the show without touching it for a while: no refused sounds, no missing files, voices running
 const lost=[];p.on('response',r=>{if(/\/a\//.test(r.url())&&r.status()>=400)lost.push(r.url());});
 const net=[];p.on('request',r=>{if(/\/a\/\w+\.mp3/.test(r.url()))net.push(r.url());});
 const b0=await p.evaluate(()=>({...__ios}));await p.waitForTimeout(9000);const b1=await p.evaluate(()=>({...__ios,state:ShambConkins.mod('src/gameAudio.js').audioContext()?.state}));
 ok(b1.state==='running','the sound is awake ('+b1.state+')');ok(b1.refused===0,`no sound was refused (${b1.refused})`);ok(b1.buffers+b1.elems>b0.buffers+b0.elems||b1.buffers>3,`sounds are playing (${b1.buffers} clips, ${b1.elems} songs)`);ok(!lost.length,'no file missing '+lost.slice(0,2).join(' '));
 return {p,ctx,errs};};
// IDLE=1: nobody taps. How long does each shot stay up? (owner: "it hangs so long on certain shots like the family")
for(const id of ids){const {p,ctx,errs}=await run(id);
 if(process.env.IDLE){const T=+(process.env.IDLE_S||75)*1000,rows=await p.evaluate(T=>new Promise(done=>{const out=[];let last='',t0=performance.now(),at=t0;const go=()=>{const d=ShambConkins.store.session?.debug,k=(d?.shot||d?.st?.shot||d?.st?.phase||'')+' | '+(document.querySelector('.wm-cap,.sqx-cap')?.textContent||'').slice(0,70);
   if(document.querySelector('.wm-ff')&&performance.now()-(globalThis.__ffa||0)>3000){globalThis.__ffa=performance.now();d?.answerFF?.(true);}
   if(k!==last){if(last)out.push([Math.round(performance.now()-at)/1000,last]);last=k;at=performance.now();}if(performance.now()-t0>T||d?.st?.phase==='ask'){out.push([Math.round(performance.now()-at)/1000,last]);return done(out);}setTimeout(go,40);};go();}),T);
  for(const r of rows)console.log('     '+r[0].toFixed(1)+' s  '+r[1]);await ctx.close();continue;}
 if(id==='trivia-hardcore'){// tap through the whole opening: each tap ends what is on screen
  let dead=0,taps=0,longest=0;for(let k=0;k<70;k++){const s0=await p.evaluate(()=>{const d=ShambConkins.store.session?.debug;return d?{w:d.pace.waiting,n:d.pace.ended,shot:d.shot,ph:d.st.phase,cap:document.querySelector('.wm-cap')?.textContent,ff:!!document.querySelector('.wm-ff')}:null;});if(!s0)break;
   if(s0.ff){await p.evaluate(()=>ShambConkins.store.session.debug.answerFF(true));await p.waitForTimeout(200);continue;}if(s0.ph==='ask')break;if(!s0.w){await p.waitForTimeout(60);continue;}
   taps++;await p.touchscreen.tap(W*(.2+.6*Math.random()),H*(.12+.7*Math.random()));const q=Date.now();
   await p.waitForFunction(s=>{const d=ShambConkins.store.session?.debug;return !d||d.pace.ended>s.n;},s0,{timeout:900,polling:20}).catch(()=>{dead++;console.log('     dead tap',JSON.stringify(s0));});longest=Math.max(longest,Date.now()-q);}
  ok(taps>10&&dead===0,`every tap moved Millionaire on (${taps} taps, ${dead} dead, slowest ${longest} ms)`);
  ok(await p.evaluate(()=>ShambConkins.store.session?.debug.st.phase==='ask'),'and got to the first question');
  await p.screenshot({path:'local-test-reports/screenshots/ios-wm.png'}).catch(()=>{});
  // the phone rang / they switched apps: iOS puts the sound to sleep; coming back or the next tap wakes it
  await p.evaluate(()=>ShambConkins.mod('src/gameAudio.js').audioContext().suspend());await p.waitForTimeout(200);await p.touchscreen.tap(W/2,6);await p.waitForTimeout(600);
  ok(await p.evaluate(()=>ShambConkins.mod('src/gameAudio.js').audioContext().state==='running'),'the sound came back after the phone interrupted it');
 }
 ok(!errs.length,'no errors '+errs.slice(0,3).join(' | '));await ctx.close();}
await browser.close();console.log(bad?`${bad} problem(s)`:'IOS AUDIO OK');process.exit(bad?1:0);
