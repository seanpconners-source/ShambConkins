// The open-world city game (id midwest): loads, pick screen, walk, get in a car, drive, crash, police, a mission step.
// node tests/midwest.mjs [WxH]  (screens in local-test-reports/mw)
import {launchBrowser,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'390x780').split('x').map(Number),OUT='local-test-reports/mw/';
const b=await launchBrowser();const page=await b.newPage({viewport:{width:W,height:H}});const errs=[];
page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|CORS|wikipedia/i.test(m.text()))errs.push(m.text());});
await page.goto(await appURL(),{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.ShambConkins?.requestGame,null,{timeout:60000});
await page.evaluate(()=>{window.ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true});});
const D=f=>page.evaluate(f);const wait=ms=>page.waitForTimeout(ms);
const dbg=async()=>{for(let i=0;i<120;i++){const ok=await D(()=>!!window.ShambConkins.store.session?.debug);if(ok)return;await wait(500);}throw new Error('no session');};
// a start card may come first
for(let i=0;i<20;i++){const btn=await page.$('dialog[open] button');if(btn){const t=await btn.innerText();if(/start|play/i.test(t)){await btn.click();break;}}if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(300);}
await dbg();const ss=()=>`window.ShambConkins.store.session.debug`;
for(let i=0;i<120;i++){const ph=await D(`${ss()}.phase`);if(ph==='pick')break;await wait(500);}
console.log('phase',await D(`${ss()}.phase`),'err',await D(`${ss()}.err()`));
await wait(1500);await page.screenshot({path:OUT+`pick-${W}x${H}.png`});
await D(`${ss()}.pick(0)`);await wait(2500);await page.screenshot({path:OUT+`start-${W}x${H}.png`});
// walk forward a bit
await page.keyboard.down('w');await wait(1500);await page.keyboard.up('w');await page.screenshot({path:OUT+`walk-${W}x${H}.png`});
const p0=await D(`(()=>{const p=${ss()}.player;return [p.x,p.z,p.anim]})()`);console.log('player',p0);
// get in a car
await D(`${ss()}.teleport(${process.env.CX||75.2},${process.env.CZ||-294})`);await wait(400);
console.log('enter',await D(`${ss()}.enterNearest()`));await wait(1200);console.log('mode',await D(`${ss()}.st.mode`));
await page.screenshot({path:OUT+`car-${W}x${H}.png`});
await page.keyboard.down('w');await wait(3500);await page.screenshot({path:OUT+`drive-${W}x${H}.png`});await page.keyboard.down('d');await wait(1200);await page.keyboard.up('d');await page.keyboard.up('w');
console.log('car',await D(`(()=>{const c=${ss()}.st.car;return c&&[c.x|0,c.z|0,c.vf.toFixed(1),c.health|0]})()`));
await page.screenshot({path:OUT+`drive2-${W}x${H}.png`});
// Fountain Square from the street
await D(`${ss()}.teleport(-4,-30)`);await D(`${ss()}.look(Math.PI,.15)`);await wait(1500);await page.screenshot({path:OUT+`square-${W}x${H}.png`});
await D(`${ss()}.teleport(72,330)`);await D(`${ss()}.look(0,.1)`);await wait(1500);await page.screenshot({path:OUT+`bridge-${W}x${H}.png`});
await D(`${ss()}.wanted(2)`);await wait(6000);await page.screenshot({path:OUT+`cops-${W}x${H}.png`});
console.log('cops',await D(`${ss()}.cops.length`),'cars',await D(`${ss()}.cars.length`),'peds',await D(`${ss()}.peds.length`));
for(const [i,k] of ['sedan','hatch','muscle','pickup','van','cruiser','taxi'].entries())await D(`${ss()}.spawnCar('${k}',${-40+i*7},-120,${i*.5})`);
for(const [n,a] of Object.entries({cars:[-14,5,-110,-20,.6,-120],aerial:[-260,190,-420,40,0,60],fountain:[40,6,-5,24,4,30],carside:[76,1.4,-290,70,.6,-290],river:[200,40,480,40,10,360],gat:[200,10,40,250,60,120]})){await D(`${ss()}.camAt(${a.join(',')})`);await wait(900);await page.screenshot({path:OUT+`v-${n}-${W}x${H}.png`});}
await D(`${ss()}.camAt()`);
const fps=await D(`new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else r(n/2)};requestAnimationFrame(f);})`);console.log('fps',fps);
console.log('err',await D(`${ss()}.err()`));console.log('errors',errs.slice(0,8));
await b.close();process.exit(errs.length?1:0);
