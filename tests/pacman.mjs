// Pac-Maze (pac-maze-duel, src/engines/pacMan.js): play alone to game over (autopilot), vs CPU to the result, 2P on one
// phone, and a forced intermission, at phone / landscape / Fold sizes; real swipe steering checked once.
// Usage: node tests/pacman.mjs   (SHAMB_URL = a served --pwa build); screenshots pac-*.png
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
const browser=await launchBrowser();
async function open(w,h,req){const page=await (await browser.newContext({viewport:{width:w,height:h}})).newPage();page.__e=[];page.on('pageerror',e=>page.__e.push(e.message));
 await page.goto(await appURL(),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:90000});await page.waitForFunction(()=>!document.getElementById('boot'),null,{timeout:90000});
 await page.evaluate(r=>{const S=window.ShambConkins;S.store.profile.settings.solo={on:true,who:0,level:'normal'};S.requestGame({id:'pac-maze-duel',origin:r.origin||'arcade',solo:!!r.solo,alone:r.alone,quick:true});},req);
 await page.waitForFunction(()=>window.ShambConkins.store.session?.game?.id==='pac-maze-duel',null,{timeout:30000});return page;}
const clickReady=page=>page.evaluate(()=>{const b=document.querySelector('.pass-overlay [data-ready]:not(:disabled)')||[...document.querySelectorAll('#dialog[open] button')].find(b=>/start|ready|coin|chomp/i.test(b.textContent));b?.click();return !!b;});
const D=(page,code)=>page.evaluate(new Function('const d=window.ShambConkins.store.session?.debug;'+code));
async function untilResult(page,ms){const t0=Date.now();while(Date.now()-t0<ms){const r=await page.evaluate(()=>{const d=document.getElementById('dialog');return d.open&&!window.ShambConkins.store.session?d.textContent.slice(0,200):null;});if(r)return r;await page.waitForTimeout(500);}return null;}
for(const [w,h] of [[390,780],[844,390],[752,835]]){const tag=`${w}x${h}`;
 // ---- alone: steer with a real swipe, then autopilot to game over
 const page=await open(w,h,{solo:true,alone:true});await page.waitForTimeout(600);check(await clickReady(page),`${tag}: start card`);
 await page.waitForFunction(()=>window.ShambConkins.store.session?.debug?.phase==='play',null,{timeout:15000});
 if(w===390){const b=await page.evaluate(()=>{const r=document.querySelector('.game-canvas').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});
  await page.mouse.move(b.x,b.y);await page.mouse.down();await page.mouse.move(b.x+60,b.y,{steps:4});await page.mouse.up();
  const want=await D(page,'return d.game.pacs[0].want;');check(want==='r',`${tag}: a swipe right steers right (${want})`);}
 await page.waitForTimeout(1500);await page.screenshot({path:screenshotPath(`pac-play-${tag}.png`)});
 await D(page,'d.autopilot=true;');await page.waitForTimeout(8000);
 const sc=await D(page,'return {s:d.scores[0],lv:d.level,ph:d.phase};');check(sc.s>200,`${tag}: autopilot scores (${JSON.stringify(sc)})`);
 await D(page,'d.skipLevel();');await page.waitForFunction(()=>window.ShambConkins.store.session?.debug?.level===2,null,{timeout:12000}).then(()=>check(true,`${tag}: level 2 after clearing`)).catch(()=>check(false,`${tag}: no level 2`));
 await D(page,'d.skipLevel();');await page.waitForFunction(()=>window.ShambConkins.store.session?.debug?.mode==='inter',null,{timeout:12000}).then(()=>check(true,`${tag}: intermission after level 2`)).catch(()=>check(false,`${tag}: no intermission`));
 await page.waitForTimeout(1800);await page.screenshot({path:screenshotPath(`pac-inter-${tag}.png`)});
 await page.waitForFunction(()=>window.ShambConkins.store.session?.debug?.level===3&&window.ShambConkins.store.session.debug.mode==='play',null,{timeout:15000}).catch(()=>{});
 await page.waitForTimeout(2600);await page.screenshot({path:screenshotPath(`pac-maze3-${tag}.png`)});
 for(let i=0;i<4;i++){await D(page,'d?.die(0);');await page.waitForTimeout(3200);}
 const res=await untilResult(page,20000);check(!!res,`${tag}: alone ends with a result (${(res||'').slice(0,80)})`);
 check(!page.__e.length,`${tag}: no page errors ${page.__e.slice(0,2).join(' | ')}`);await page.context().close();
 if(w!==390)continue;
 // ---- vs CPU and 2P on one phone
 for(const [label,req] of [['vs CPU',{solo:true,alone:false}],['2P',{solo:false}]]){const q=await open(w,h,req);await q.waitForTimeout(600);await clickReady(q);
  await q.waitForFunction(()=>window.ShambConkins.store.session?.debug?.phase==='play',null,{timeout:15000});await D(q,'d.autopilot=true;');await q.waitForTimeout(9000);
  const s2=await D(q,'return d.scores.slice(0,2);');check(s2[0]>0&&s2[1]>0,`${label}: both chompers score (${s2})`);
  await q.screenshot({path:screenshotPath(`pac-${label==='2P'?'2p':'cpu'}-${tag}.png`)});
  for(let i=0;i<8;i++){await D(q,'if(!d)return;if(d.game.pacs[0].alive)d.die(0);if(d.game.pacs[1].alive)d.die(1);');await q.waitForTimeout(1900);}
  const r=await untilResult(q,20000);check(!!r,`${label}: ends with a result (${(r||'').slice(0,80)})`);check(!q.__e.length,`${label}: no page errors ${q.__e.slice(0,2).join(' | ')}`);await q.context().close();}}
await browser.close();console.log(bad?`pacman: ${bad} FAILED`:'pacman: OK');process.exit(bad?1:0);
