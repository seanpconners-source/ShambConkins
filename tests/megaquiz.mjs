// Dan Vega's Mega Money Quiz (engines/megaMoneyQuiz.js), the whole show to the result card through real taps: squares tapped on
// the canvas board, answers tapped (some wrong, so steals happen), steal/pass and the final wager buttons. Dan is hurried along.
// Usage: node tests/megaquiz.mjs [WxH] [vs|2p]   (SHAMB_URL=http://localhost:8123/ for a --pwa build); screenshots: dv-*.png
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
const [w,h]=(process.argv[2]||'390x780').split('x').map(Number),tag=`${w}x${h}`,mode=process.argv[3]||'2p';
const browser=await launchBrowser(),page=await (await browser.newContext({viewport:{width:w,height:h}})).newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
await page.goto((await appURL()),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:60000});await page.waitForFunction(()=>!document.getElementById('boot'));
const D=fn=>page.evaluate(fn);
await D(()=>{globalThis.__dvFast=3;globalThis.__cmForce='promo-wof';});
if(process.env.MODE==='auto')await D(()=>{globalThis.__dvAuto=1;});
if(mode==='vs')await D(()=>{const s=window.ShambConkins.store.profile.settings;s.solo={...(s.solo||{}),on:true};});
await D(()=>{window.ShambConkins.requestGame({id:'mega-money-quiz',origin:'arcade',quick:true,solo:undefined});});
await page.waitForFunction(()=>window.ShambConkins.store.session?.debug||[...document.querySelectorAll('button')].some(b=>b.offsetParent&&/^(Start game|Vs CPU)/.test(b.textContent.trim())),null,{timeout:20000});
await D(()=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Start game|Vs CPU)/.test(b.textContent.trim()))?.click());
const scenes=new Set(),shots=new Set(),did=new Set(),snap=new Set();const t0=Date.now();
while(Date.now()-t0<900000){
 const r=await D(()=>{const s=window.ShambConkins.store.session,d=s?.debug;if(!d)return {gone:true};
  const rd=document.querySelector('.pass-overlay [data-ready]');if(rd){rd.click();return {pass:true};}
  const st=d.st,out={shot:st.shot,mega:st.mega};
  const ans=[...document.querySelectorAll('.dv-q .qa button')].filter(b=>!b.disabled),btns=[...document.querySelectorAll('.dv-bar .dv-btn')];
  if(ans.length&&st.q){const right=ans.find(b=>+b.dataset.a===st.q.correct),wrong=ans.find(b=>+b.dataset.a!==st.q.correct);(Math.random()<.65?right:wrong||right).click();out.did='answer';return out;}
  const by=t=>btns.find(b=>b.textContent.startsWith(t));
  if(by('STEAL')){(Math.random()<.5?by('STEAL'):by('PASS')).click();out.did='steal';return out;}
  if(by('ALL')){(Math.random()<.5?by('ALL'):by('HALF')).click();out.did='wager';return out;}
  if(btns.length){btns[0].click();out.did='btn';return out;}
  if(/Tap a square/.test(document.querySelector('.dv-hint')?.textContent||'')){out.tap=true;return out;}
  if(st.game){if(Math.random()<.6){d.tapGame();out.did='chunky game';}return out;}if(st.shot==='chunky'&&st.scene)out.scene=st.scene;
  d.skip();return out;});
 if(r.gone)break;if(r.shot)shots.add(r.shot);if(r.did)did.add(r.did);if(r.scene)scenes.add(r.scene);
 if(r.tap){// a real tap on a square that's still there
  const pt=await page.evaluate(()=>{const s=window.ShambConkins.store.session,c=document.querySelector('.game-canvas'),cr=c.getBoundingClientRect(),d=s.debug,left=d.sq.filter(q=>!q.gone);const q=left[Math.floor(Math.random()*left.length)];
   // board rects are in canvas px: find this square's rect by drawing order (the engine keeps them on s.debug via sq index)
   return {k:q.k,cr:{x:cr.left,y:cr.top,w:cr.width,h:cr.height},W:s.W,H:s.H};});
  const rect=await page.evaluate(k=>{const s=window.ShambConkins.store.session;return s.debug.rect?s.debug.rect(k):null;},pt.k);
  if(rect){await page.mouse.click(pt.cr.x+(rect.x+rect.w/2)*pt.cr.w/pt.W,pt.cr.y+(rect.y+rect.h/2)*pt.cr.h/pt.H);did.add('tap');}
 }
 const key=r.shot+(r.mega?'-mega':'');if(r.shot&&!snap.has(key)){snap.add(key);await page.waitForTimeout(250);await page.screenshot({path:screenshotPath(`dv-${key}-${tag}.png`)});}
 await page.waitForTimeout(150);}
const end=await D(()=>document.getElementById('dialog').innerText?.slice(0,300)||'');
check(/\$|wins|win/i.test(end),'the result card: '+end.replace(/\s+/g,' ').slice(0,140));
for(const n of ['logo','host','player','board','chunky','podiums'])check(shots.has(n),'the show used the '+n+' shot');
check(scenes.size>=6,'Chunky did '+scenes.size+' different scenes: '+[...scenes].join(' '));for(const n of ['tap','answer','chunky game'])check(did.has(n),'a human '+n);
console.log('  shots:',[...shots].join(' '),' did:',[...did].join(' '));
check(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
await browser.close();console.log(bad?`${bad} problem(s)`:'MEGA MONEY QUIZ OK');process.exit(bad?1:0);
