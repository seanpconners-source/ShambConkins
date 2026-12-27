// City game businesses: a storefront and an inside screenshot per place (IDS=a,b HOUR=22 BACK=16 OUT=dir node tests/midwest-biz-shots.mjs [WxH]; needs SHAMB_URL)
import {launchBrowser,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'844x390').split('x').map(Number),OUT=process.env.OUT||'local-test-reports/mw/',IDS=(process.env.IDS||'cin-skyline,cin-goldstar,cin-graeters,cin-53,cin-kroger,cin-weed,ky-hofbrau,cin-japps').split(',');
const b=await launchBrowser();const page=await b.newPage({viewport:{width:W,height:H}});const errs=[];
page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|CORS|wikipedia/i.test(m.text()))errs.push(m.text());});
await page.goto(await appURL(),{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.ShambConkins?.requestGame,null,{timeout:60000});
await page.evaluate(()=>{localStorage.removeItem('sc-mw-v1');window.ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true});});
const D=f=>page.evaluate(f);const wait=ms=>page.waitForTimeout(ms);
for(let i=0;i<20;i++){const btn=await page.$('dialog[open] button');if(btn){const t=await btn.innerText();if(/start|play/i.test(t)){await btn.click();break;}}if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
for(let i=0;i<120;i++){if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
const ss='window.ShambConkins.store.session.debug';
for(let i=0;i<120;i++){if(await D(`${ss}.phase`)==='pick')break;await wait(500);}
await D(`${ss}.pick(0)`);await wait(2500);await D(`(()=>{const d=${ss};d.st.money=20000;d.st.mission=null;})()`);
const hr=+(process.env.HOUR||13);await D(`${ss}.hour(${hr})`);
for(const id of IDS){const q=await D(`(()=>{const q=${ss}.pois.find(o=>o.id==='${id}');return q&&{x:q.x,z:q.z,nx:q.nx,nz:q.nz};})()`);if(!q){console.log('no poi',id);continue;}
 const back=+(process.env.BACK||9);await D(`${ss}.walkTo(${q.x+q.nx*back},${q.z+q.nz*back},${Math.atan2(-q.nx,-q.nz)})`);await wait(2500);await D(`${ss}.hour(${hr})`);await wait(600);
 await page.screenshot({path:OUT+`biz-${id}-out-${W}x${H}.png`});
 const ins=await D(`${ss}.venue('${id}')`);await wait(2500);await page.screenshot({path:OUT+`biz-${id}-in-${W}x${H}.png`});console.log(id,'inside',ins);}
console.log('errors',errs.slice(0,8));await b.close();
