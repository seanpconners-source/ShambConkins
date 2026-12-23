// Wheel of Fortune (engines/wheelOfFortune.js), the whole show to the result card, played through the real buttons: toss-ups
// (BUZZ, tap the answer into the blanks), rounds (SPIN on the wheel, call consonants, buy vowels, solve), the speed-up, the
// commercial break and the Bonus Round. Pat is hurried along. MODE=auto lets the game play the humans too.
// Usage: node tests/wof.mjs [WxH] [vs|2p]   (SHAMB_URL=http://localhost:8123/ for a --pwa build); screenshots: wof-*.png
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
const [w,h]=(process.argv[2]||'390x780').split('x').map(Number),tag=`${w}x${h}`,mode=process.argv[3]||'2p';
const browser=await launchBrowser(),page=await (await browser.newContext({viewport:{width:w,height:h}})).newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
await page.goto((await appURL()),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:60000});await page.waitForFunction(()=>!document.getElementById('boot'));
const D=fn=>page.evaluate(fn);
await D(()=>{globalThis.__wofFast=3;globalThis.__cmForce='promo-wof';});
if(process.env.MODE==='auto')await D(()=>{globalThis.__wofAuto=1;});
if(mode==='vs')await D(()=>{const s=window.ShambConkins.store.profile.settings;s.solo={...(s.solo||{}),on:true};});
await D(()=>{window.ShambConkins.requestGame({id:'wheel-of-fortune',origin:'arcade',quick:true,solo:undefined});});
await page.waitForFunction(()=>window.ShambConkins.store.session?.debug||[...document.querySelectorAll('button')].some(b=>b.offsetParent&&/^(Start game|Vs CPU)/.test(b.textContent.trim())),null,{timeout:20000});
await D(()=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Start game|Vs CPU)/.test(b.textContent.trim()))?.click());
const kbBad=new Set(),secsSeen=[];let vannaBad=0,stirred=0;let kbSeen=0;const shots=new Set(),did=new Set();const snap=new Set();const t0=Date.now();
while(Date.now()-t0<900000){
 const r=await D(()=>{const s=window.ShambConkins.store.session,d=s?.debug;if(!d){return {gone:true,dlg:document.getElementById('dialog').open};}
  const rd=document.querySelector('.pass-overlay [data-ready]');if(rd){rd.click();return {pass:true};}
  const st=d.st,secs=+(document.querySelector('.wof-ui')?.dataset.secs||0),out={shot:st.shot,spin:st.spin?{t:st.spin.t,seat:st.spin.seat}:null,round:st.round,bonus:st.bonus,toss:st.tossup};
  const hint=document.querySelector('.wof-hint')?.textContent||'',keys=[...document.querySelectorAll('.wof-key')],btns=[...document.querySelectorAll('.wof-btn')].filter(b=>!b.disabled);
  // solve mode: type the answer into the blanks
  // typing an answer (owner, Dec 23): Vanna is not in front of the words (she gets two seconds to walk off), and there's time to type it
  if(/Tap the letters/.test(hint)){if(!globalThis.__typeT)globalThis.__typeT=performance.now();if(st.shot==='board'&&d.vannaBlocks()){if(performance.now()-globalThis.__typeT<2500){out.wait=true;return out;}out.vanna=true;}globalThis.__typeT=0;out.secs=secs;const blanks=st.lay.cells.filter(c=>/[A-Z]/.test(c.ch)&&!st.turned.has(c.r*16+c.c));
   // the solve keyboard (owner, Dec 23: whole rows on one key): every letter once, one letter per key, on the screen, big enough for a thumb
   const ls=keys.map(k=>k.textContent),R=keys.map(k=>k.getBoundingClientRect()),kb=[];if(ls.join('')!=='QWERTYUIOPASDFGHJKLZXCVBNM⌫'||keys.some(k=>[...k.textContent].length!==1))kb.push('keys '+ls.join(','));
   if(R.some(r=>r.width<26||r.height<36||r.left<0||r.right>innerWidth||r.bottom>innerHeight+1))kb.push('a key is too small or off the screen');
   keys[0].click();keys[keys.length-1].click();if(st.fill.size)kb.push('delete did not delete');for(const c of blanks)keys.find(k=>k.textContent===c.ch)?.click();
   if(blanks.some(c=>st.fill.get(c.r*16+c.c)!==c.ch))kb.push('typing the answer did not fill it in');out.kb=kb;btns.find(b=>b.textContent==='SOLVE')?.click();out.did='solve';return out;}
  if(keys.length){const on=keys.filter(k=>!k.disabled&&k.textContent.length===1);const good=on.find(k=>st.text.includes(k.textContent)&&!st.called.has(k.textContent));(good||on[0])?.click();out.did='letter';return out;}
  const by=t=>btns.find(b=>b.textContent.startsWith(t));
  if(by('BUZZ')){const total=st.lay.cells.filter(c=>/[A-Z]/.test(c.ch)).length,up=st.lay.cells.filter(c=>st.turned.has(c.r*16+c.c)).length;if(up/total>.45){by('BUZZ').click();out.did='buzz';}return out;}
  // the new wedges' questions: Mystery flip, the Express, Free Play
  if(by('FLIP IT')){(Math.random()<.5?by('FLIP IT'):by('NO THANKS')).click();out.did='mystery';return out;}
  if(by('ALL ABOARD')){(Math.random()<.5?by('ALL ABOARD'):by('NO, SPIN')).click();out.did='express';return out;}
  if(by('CONSONANT')&&!by('BUY A VOWEL')){(by('CONSONANT')||by('FREE VOWEL')).click();out.did='freeplay';return out;}
  if(by('SPIN THE BONUS')){by('SPIN THE BONUS').click();out.did='bonus-spin';return out;}
  if(by('SOLVE')&&btns.length===1){by('SOLVE').click();out.did='speed-solve';return out;}
  const left=st.lay?st.lay.cells.filter(c=>/[A-Z]/.test(c.ch)&&!st.turned.has(c.r*16+c.c)).length:9;
  if(by('SOLVE')&&left<=3){by('SOLVE').click();out.did='solve-btn';return out;}
  if(by('BUY A VOWEL')&&Math.random()<.25){by('BUY A VOWEL').click();out.did='vowel';return out;}
  if(by('SPIN')){by('SPIN').click();out.did='spin';return out;}
  if(by('SOLVE')){by('SOLVE').click();out.did='solve-btn';return out;}
  d.skip();return out;});
 if(r.gone)break;if(r.vanna)vannaBad++;if(r.secs)secsSeen.push(r.secs);if(r.shot==='wheel'&&r.spin&&r.spin.t<1.2)stirred++;if(r.shot)shots.add(r.shot);if(r.did)did.add(r.did);if(r.kb){kbSeen++;r.kb.forEach(q=>kbBad.add(q));}
 const key=r.shot+(r.bonus?'-bonus':'')+(r.toss?'-toss':'');if(r.shot&&!snap.has(key)){snap.add(key);await page.waitForTimeout(250);await page.screenshot({path:screenshotPath(`wof-${key}-${tag}.png`)});}
 await page.waitForTimeout(150);}
const end=await D(()=>document.getElementById('dialog').innerText?.slice(0,300)||'');
check(/\$/.test(end),'the result card shows the totals: '+end.replace(/\s+/g,' ').slice(0,140));
for(const n of ['logo','host','player','board','wheel','ad','split','podiums','chat','wheeltop'])check(shots.has(n),'the show used the '+n+' shot');
if(process.env.MODE!=='auto')for(const n of ['letter','spin','solve'])check(did.has(n),'a human '+n);
if(process.env.MODE!=='auto')check(kbSeen>0&&!kbBad.size,`the solve keyboard: one letter per key, all 26, typing the answer fills it in (${kbSeen}x) `+[...kbBad].join('; '));
if(process.env.MODE!=='auto'){check(!vannaBad,'Vanna is beside the board while somebody types the answer');check(secsSeen.length>0&&secsSeen.every(n=>n>=18),'at least 18 seconds to type an answer: '+secsSeen.join(' '));}
check(stirred>0,'the players are seen spinning the wheel ('+stirred+'x)');
console.log('  shots:',[...shots].join(' '),' did:',[...did].join(' '));
check(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
await browser.close();console.log(bad?`${bad} problem(s)`:'WHEEL OK');process.exit(bad?1:0);
