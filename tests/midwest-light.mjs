// City game lighting: the same street at different hours (sun shadows, sunset, night with lit windows, lamps and
// headlights). node tests/midwest-light.mjs [WxH]  (screens in local-test-reports/mw, OUT= to change)
import {launchBrowser,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'844x390').split('x').map(Number),OUT=process.env.OUT||'local-test-reports/mw/';
const b=await launchBrowser();const page=await b.newPage({viewport:{width:W,height:H}});const errs=[];
page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|CORS|wikipedia|403/i.test(m.text()))errs.push(m.text());});
await page.goto(await appURL(),{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.ShambConkins?.requestGame,null,{timeout:60000});
await page.evaluate(()=>{window.ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true});});
const D=f=>page.evaluate(f);const wait=ms=>page.waitForTimeout(ms);const ss='window.ShambConkins.store.session.debug';
for(let i=0;i<20;i++){const btn=await page.$('dialog[open] button');if(btn){const t=await btn.innerText();if(/start|play/i.test(t)){await btn.click();break;}}if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
for(let i=0;i<160;i++){const ph=await D(`${ss}?.phase`).catch(()=>null);if(ph==='pick')break;await wait(500);}
await D(`${ss}.pick(0)`);await wait(2500);await D(`${ss}.timeScale(0)`);
console.log('window masks',JSON.stringify(await D(`${ss}.masks()`)));
const views={street:[-60,3,-150,10,6,-120],aerial:[-140,70,-260,0,0,-120],fountain:[-30,12,-60,20,4,-115]};
const door=await D(`${ss}.door()`);views.bellevue=[door.x,2.5,door.z+18,door.x,7,door.z-6];
let fails=0;const hours=(process.env.HOURS||'9,13,17.5,19.4,20.4,23').split(',').map(Number);
for(const h of hours){await D(`${ss}.hour(${h})`);for(const [n,a] of Object.entries(views)){await D(`${ss}.camAt(${a.join(',')})`);await wait(900);
  await page.screenshot({path:OUT+`light-${n}-${String(h).replace('.','_')}-${W}x${H}.png`});}
 const d=await D(`(()=>{const d=${ss}.day;return {night:d.night,shadowK:d.shadowK,lamps:d.lamps}})()`);console.log('hour',h,JSON.stringify(d),'shadow renders',await D(`${ss}.shadows`));}
await D(`${ss}.camAt()`);
if(errs.length){console.log('errors',errs);fails++;}
console.log(fails?'midwest-light FAIL':'midwest-light OK');await b.close();process.exit(fails?1:0);
