// Entrapment · The Laser Gallery (bond-laser-vault, src/engines/entrapment.js): play alone with a real drag (walk,
// bend), the autopilot through rooms, three alarms end it; vs CPU and 2P on one phone race to the result; at phone /
// landscape / Fold sizes. Usage: node tests/entrapment.mjs (SHAMB_URL = a served --pwa build); screenshots trap-*.png
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
const browser=await launchBrowser();const ID='bond-laser-vault';
async function open(w,h,req){const page=await (await browser.newContext({viewport:{width:w,height:h}})).newPage();page.__e=[];page.on('pageerror',e=>page.__e.push(e.message));
 await page.goto(await appURL(),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:90000});await page.waitForFunction(()=>!document.getElementById('boot'),null,{timeout:90000});
 await page.evaluate(([r,id])=>{const S=window.ShambConkins;S.store.profile.settings.solo={on:true,who:0,level:'normal'};S.requestGame({id,origin:'arcade',solo:!!r.solo,alone:r.alone,quick:true});},[req,ID]);
 // 1P Arcade games open on their title screen first (v0.99.84): press Play alone / Vs CPU there
 await page.waitForFunction(id=>window.ShambConkins.store.session?.game?.id===id||document.querySelector('#dialog.sct-on'),ID,{timeout:30000});
 await page.evaluate(alone=>{if(!document.querySelector('#dialog.sct-on'))return;const b=[...document.querySelectorAll('#dialog[open] button')].find(b=>alone===false?/vs cpu/i.test(b.textContent):/play alone|start game/i.test(b.textContent));b?.click();},req.alone);
 await page.waitForFunction(id=>window.ShambConkins.store.session?.game?.id===id,ID,{timeout:30000});return page;}
const clickReady=page=>page.evaluate(()=>{const b=document.querySelector('.pass-overlay [data-ready]:not(:disabled)')||[...document.querySelectorAll('#dialog[open] button')].find(b=>/start|ready/i.test(b.textContent));b?.click();return !!b;});
const D=(page,code)=>page.evaluate(new Function('const d=window.ShambConkins.store.session?.debug;'+code));
async function untilResult(page,ms){const t0=Date.now();while(Date.now()-t0<ms){const r=await page.evaluate(()=>{const d=document.getElementById('dialog');return d.open&&!window.ShambConkins.store.session?d.textContent.slice(0,200):null;});if(r)return r;await page.waitForTimeout(500);}return null;}
const SIZES=(process.env.SIZES||'390x780,844x390,752x835').split(',').map(v=>v.split('x').map(Number));
for(const [w,h] of SIZES){const tag=`${w}x${h}`;
 const page=await open(w,h,{solo:true,alone:true});await page.waitForTimeout(600);check(await clickReady(page),`${tag}: start card`);
 await page.waitForFunction(()=>window.ShambConkins.store.session?.debug?.phase==='play',null,{timeout:15000});await page.waitForTimeout(2200);
 await page.screenshot({path:screenshotPath(`trap-card-${tag}.png`)});
 const b=await page.evaluate(()=>{const r=document.querySelector('.game-canvas').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height*.6};});
 const x0=await D(page,'return d.P[0].R.x;');await page.mouse.move(b.x,b.y);await page.mouse.down();await page.mouse.move(b.x+70,b.y,{steps:5});await page.waitForTimeout(350);
 const x1=await D(page,'return d.P[0].R.x;');check(x1>x0+.2,`${tag}: dragging right walks (${x0.toFixed(2)} -> ${x1.toFixed(2)})`);
 await page.mouse.up();await page.mouse.move(b.x,b.y);await page.mouse.down();await page.mouse.move(b.x,b.y+90,{steps:5});await page.waitForTimeout(800);const pz=await D(page,"return d.P[0].R.p;");check(pz>1.2,`${tag}: dragging down bends lower (pose ${pz.toFixed(2)})`);
 await page.screenshot({path:screenshotPath(`trap-drag-${tag}.png`)});await page.mouse.up();
 await D(page,'d.auto();');await page.waitForTimeout(12000);await page.screenshot({path:screenshotPath(`trap-play-${tag}.png`)});
 const st=await D(page,'return {x:d.P[0].R.x,room:d.P[0].R.room,score:d.score[0]};');check(st.room>=1||st.x>6,`${tag}: autopilot gets on (${JSON.stringify(st)})`);
 await D(page,'d.out();');const res=await untilResult(page,15000);check(!!res,`${tag}: three alarms end the job (${(res||'').slice(0,80)})`);
 check(!page.__e.length,`${tag}: no page errors ${page.__e.slice(0,2).join(' | ')}`);await page.context().close();
 if(w===752)continue;
 for(const [label,req] of [['cpu',{solo:true,alone:false}],['2p',{solo:false}]]){const q=await open(w,h,req);await q.waitForTimeout(600);await clickReady(q);
  await q.waitForFunction(()=>window.ShambConkins.store.session?.debug?.phase==='play',null,{timeout:15000});await D(q,'d.auto();'+(label==='2p'?'d.auto(1);':''));await q.waitForTimeout(9000);
  await q.screenshot({path:screenshotPath(`trap-${label}-${tag}.png`)});const xs=await D(q,'return d.P.map(p=>p.R.x+p.R.room*100);');check(xs[1]>1.5,`${label} ${tag}: the other thief moves (${xs.map(v=>v.toFixed(1))})`);
  await D(q,'d.skip(200);');const r=await untilResult(q,15000);check(!!r,`${label} ${tag}: race ends with a result (${(r||'').slice(0,80)})`);check(!q.__e.length,`${label}: no page errors ${q.__e.slice(0,2).join(' | ')}`);await q.context().close();}}
await browser.close();console.log(bad?`entrapment: ${bad} FAILED`:'entrapment: OK');process.exit(bad?1:0);
