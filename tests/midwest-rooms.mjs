// The city game's rooms (Dec 21): every walk-in room's links (doors, stairs) take you where they say, every street
// entrance takes you in, and a few screenshots of the Indianapolis side and the rooms. node tests/midwest-rooms.mjs [WxH]
// (screens in local-test-reports/mw, OUT= to change; ROOMS=id,id to test only those rooms)
import {launchBrowser,appURL} from './lib.mjs';
import {req} from './load.mjs';
const IN=req('src/engines/mw/interiors.js');
const [W,H]=(process.argv[2]||'844x390').split('x').map(Number),OUT=process.env.OUT||'local-test-reports/mw/';
const only=(process.env.ROOMS||'').split(',').filter(Boolean),ids=Object.keys(IN.ROOMS).filter(id=>!only.length||only.includes(id));
const b=await launchBrowser();const page=await b.newPage({viewport:{width:W,height:H}});const errs=[];
page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|CORS|wikipedia/i.test(m.text()))errs.push(m.text());});
await page.goto(await appURL(),{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.ShambConkins?.requestGame,null,{timeout:60000});
await page.evaluate(()=>{window.ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true});});
const D=f=>page.evaluate(f);const wait=ms=>page.waitForTimeout(ms);const ss='window.ShambConkins.store.session.debug';
for(let i=0;i<20;i++){const btn=await page.$('dialog[open] button');if(btn){const t=await btn.innerText();if(/start|play/i.test(t)){await btn.click();break;}}if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(300);}
for(let i=0;i<200;i++){const ph=await D(`${ss}?.phase`).catch(()=>null);if(ph==='pick')break;await wait(500);}
await D(`${ss}.pick(0)`);await wait(2500);await D(`${ss}.hour(13)`);
const fails=[];
// headless frames are slow and game time is capped per frame, so wait for things instead of fixed times
const until=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){if(await D(f))return true;await wait(250);}return false;};
for(const id of ids){const r=IN.ROOMS[id];for(const L of r.links||[]){await D(`${ss}.goRoom('${id}')`);await wait(1100);const [a,bz,c,d]=L.box;const [x,z]=IN.toWorld(r,(a+c)/2,(bz+d)/2);
  await D(`${ss}.teleport(${x},${z})`);const want=L.to==='out'?null:L.to;await until(`${ss}.inside===${JSON.stringify(want)}`);const now=await D(`${ss}.inside`);if(now!==want)fails.push(`${id} -> ${L.to} ended in ${now}`);}}
for(const e of IN.ENTRANCES.filter(e=>ids.includes(e.room))){if(await D(`${ss}.inside`)){await D(`${ss}.leaveShop()`);await wait(1500);}const sp=await D(`${ss}.entrance('${e.id}')`);
 await D(`${ss}.teleport(${sp.x+sp.n[0]*4},${sp.z+sp.n[1]*4})`);await until(`!${ss}.st.noEnter&&${ss}.st.doorCD<=0`);await D(`${ss}.teleport(${sp.x},${sp.z})`);await until(`${ss}.inside==='${e.room}'`);const now=await D(`${ss}.inside`);if(now!==e.room)fails.push(`entrance ${e.id} ended in ${now} at ${JSON.stringify(await D(`[${ss}.player.x,${ss}.player.z,${ss}.st.noEnter,${ss}.st.doorCD,${ss}.st.mode,${ss}.st.wanted]`))} spot ${sp.x},${sp.z}`);}
if(await D(`${ss}.inside`)){await D(`${ss}.leaveShop()`);await wait(1500);}
const shot=async(n,p,a)=>{await D(`${ss}.teleport(${p[0]},${p[1]})`);await wait(700);await D(`${ss}.camAt(${a.join(',')})`);await wait(1100);await page.screenshot({path:OUT+`indy-${n}-${W}x${H}.png`});await D(`${ss}.camAt()`);};
await shot('i74',[-596,-1700],[-610,4,-1610,-596,4,-1720]);await shot('circle',[-600,-4560],[-600,30,-4560,-600,20,-4636]);
await shot('home',[-300,-5964],[-318,6,-5958,-280,3,-5964]);await shot('uss',[-2262,-5180],[-2268,5,-5168,-2226,4,-5250]);await shot('home-back',[-262,-5958],[-245,10,-5950,-276,0,-5962]);
await shot('solana',[-403,-5097],[-418,3.5,-5104,-400,5,-5080]);await shot('lakeclearwater',[325,-6505],[312,4,-6500,325,5,-6518]);await shot('lakeclearwater-air',[330,-6495],[380,55,-6470,310,0,-6520]);
await shot('riverpointe',[1080,885],[1095,8,895,1066,4,874]);
console.log('rooms',ids.length,'errors',errs);await b.close();if(errs.length||fails.length){console.log('FAIL',fails);process.exit(1);}console.log('midwest-rooms OK');
