// Little Buff Boys (src/engines/buffBoys.js): vs CPU and 2P on one phone play the whole episode to the result with the
// autopilot, after a real swipe and real taps; a screenshot per segment (buff-<label>-<size>-<phase>.png).
// Usage: node tests/buffboys.mjs (SIZES=390x780,844x390,752x835; SHAMB_URL = a served --pwa build)
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
const browser=await launchBrowser();const ID='little-buff-boys';
async function open(w,h,req){const page=await (await browser.newContext({viewport:{width:w,height:h},hasTouch:true})).newPage();page.__e=[];page.on('pageerror',e=>page.__e.push(e.message));
 await page.goto(await appURL(),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:90000});await page.waitForFunction(()=>!document.getElementById('boot'),null,{timeout:90000});
 await page.evaluate(([r,id])=>{const S=window.ShambConkins;S.store.profile.settings.solo={on:true,who:0,level:'normal'};S.requestGame({id,origin:'arcade',solo:!!r.solo,quick:true});},[req,ID]);
 await page.waitForFunction(id=>window.ShambConkins.store.session?.game?.id===id||document.querySelector('#dialog.sct-on'),ID,{timeout:30000});
 await page.evaluate(()=>{if(!document.querySelector('#dialog.sct-on'))return;const b=[...document.querySelectorAll('#dialog[open] button')].find(b=>/^(vs cpu|start game)/i.test(b.textContent.trim()));b?.click();});
 await page.waitForFunction(id=>window.ShambConkins.store.session?.game?.id===id,ID,{timeout:30000});return page;}
const clickReady=page=>page.evaluate(()=>{const b=document.querySelector('.pass-overlay [data-ready]:not(:disabled)')||[...document.querySelectorAll('#dialog[open] button')].find(b=>/start|ready|showtime/i.test(b.textContent));b?.click();return !!b;});
const D=(page,code)=>page.evaluate(new Function('const d=window.ShambConkins.store.session?.debug;'+code));
const SIZES=(process.env.SIZES||'390x780,844x390,752x835').split(',').map(v=>v.split('x').map(Number));
for(const [w,h] of SIZES)for(const [label,req] of [['cpu',{solo:true}],['2p',{solo:false}]]){if(label==='2p'&&w===752)continue;const tag=`${label}-${w}x${h}`;
 const page=await open(w,h,req);let ready=false;for(let k=0;k<60&&!ready;k++){await page.waitForTimeout(500);ready=await clickReady(page);}check(ready,`${tag}: start card`);
 // the open: wait for the theme, take a picture, then skip it with a tap
 await page.waitForTimeout(5000);await page.screenshot({path:screenshotPath(`buff-${tag}-open.png`)});
 const tapAt=async(fx,fy)=>{const r=await page.evaluate(()=>{const b=document.querySelector('.game-canvas').getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height};});await page.mouse.click(r.x+r.w*fx,r.y+r.h*fy);};
 const lane=[.22,.55];
 // skip the open + the boss being dragged up; real taps clap him up
 let clapped=false;const tw=Date.now();
 while(Date.now()-tw<60000){const ph=await D(page,'return d.phase');if(ph==='flex')break;
  if(ph==='clap'){for(let k=0;k<8;k++){await tapAt(...lane);await page.waitForTimeout(60);}clapped=true;if(!(await page.evaluate(()=>0)))await page.screenshot({path:screenshotPath(`buff-${tag}-clap.png`)});await page.waitForTimeout(400);continue;}
  await D(page,'d.skip();');await page.waitForTimeout(300);}
 check(clapped&&await D(page,'return d.P[0].claps+d.P[1].claps>0'),`${tag}: real taps clap the boss up`);
 check(await D(page,"return d.cal.where==='stage'"),`${tag}: Cal is on stage as the body judge`);
 check(await D(page,'return d.phase')==='flex',`${tag}: flex call starts`);
 // a real swipe on P1's half of the stage (right after the first call lands)
 await page.waitForTimeout(2200);const r=await page.evaluate(()=>{const b=document.querySelector('.game-canvas').getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height};});
 const sx=r.x+r.w*lane[0],sy=r.y+r.h*lane[1];await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(sx,sy-80,{steps:4});await page.mouse.up();await page.waitForTimeout(200);
 const g=await D(page,'return d.P[0].lastGrade;');check(!!g,`${tag}: a real swipe is judged (${g})`);
 await page.screenshot({path:screenshotPath(`buff-${tag}-flex.png`)});
 await D(page,'d.auto(0);'+(label==='2p'?'d.auto(1);':''));
 const seen=new Set(['flex','clap']);const t0=Date.now();let result=null;
 while(Date.now()-t0<240000){const st=await page.evaluate(()=>{const s=window.ShambConkins.store.session,d=document.getElementById('dialog');return {ph:s?.debug?.phase,res:d.open&&!s?d.textContent.slice(0,160):null};});
  if(st.res){result=st.res;break;}if(st.ph&&!seen.has(st.ph)&&['clap','flex','pump','stop','eye','water','end'].includes(st.ph)){seen.add(st.ph);await page.waitForTimeout(1200);await page.screenshot({path:screenshotPath(`buff-${tag}-${st.ph}.png`)});}
  if(st.ph==='show'||st.ph==='between')await D(page,'d.skip();');await page.waitForTimeout(250);}
 check(['pump','stop','eye'].every(p=>seen.has(p)),`${tag}: every segment played (${[...seen]})`);check(!!result,`${tag}: the episode ends with a result (${(result||'').slice(0,90)})`);
 const sc=await page.evaluate(()=>window.ShambConkins.store.profile?.played?.length);void sc;
 check(!page.__e.length,`${tag}: no page errors ${page.__e.slice(0,2).join(' | ')}`);await page.context().close();}
await browser.close();console.log(bad?`buffboys: ${bad} FAILED`:'buffboys: OK');process.exit(bad?1:0);
