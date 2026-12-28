// The city game's walk-in places: Bellevue's Fairfield Ave block, Slow Ride Vintage (enter, Carlos's racks: buy the leather jacket, leave),
// the riverside townhomes. node tests/midwest-places.mjs [WxH]  (screens in local-test-reports/mw, OUT= to change)
import {launchBrowser,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'844x390').split('x').map(Number),OUT=process.env.OUT||'local-test-reports/mw/';
const b=await launchBrowser();const page=await b.newPage({viewport:{width:W,height:H}});const errs=[];
page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|CORS|wikipedia/i.test(m.text()))errs.push(m.text());});
await page.goto(await appURL(),{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.ShambConkins?.requestGame,null,{timeout:60000});
await page.evaluate(()=>{window.ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true});});
const D=f=>page.evaluate(f);const wait=ms=>page.waitForTimeout(ms);const ss='window.ShambConkins.store.session.debug';
for(let i=0;i<20;i++){const btn=await page.$('dialog[open] button');if(btn){const t=await btn.innerText();if(/start|play/i.test(t)){await btn.click();break;}}if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(300);}
for(let i=0;i<160;i++){const ph=await D(`${ss}?.phase`).catch(()=>null);if(ph==='pick')break;await wait(500);}
await D(`${ss}.pick(0)`);await wait(2500);await D(`${ss}.cash(1000)`);
const door=await D(`${ss}.door()`);console.log('door',door);
console.log('city art',JSON.stringify(await D(`${ss}.art()`)));
const shot=async(n,a)=>{await D(`${ss}.camAt(${a.join(',')})`);await wait(1200);await page.screenshot({path:OUT+`bv-${n}-${W}x${H}.png`});};
await D(`${ss}.teleport(${door.x},${door.z+8})`);await wait(800);
await shot('block',[door.x,2.5,door.z+18,door.x,7,door.z-6]);
await shot('front',[door.x,1.7,door.z+7,door.x,3.2,door.z-2]);
await shot('strip',[door.x-60,14,door.z+30,door.x+40,4,door.z-10]);
const md=await D(`(()=>{const b=${ss}.city.blds.find(b=>b.lm==='momdad');return [b.x0,b.z0,b.x1,b.z1]})()`);console.log('momdad',md);
await shot('momdad',[md[0]+30,10,md[1]-30,md[0]+10,5,md[3]]);
await shot('licking',[300,20,560,345,0,660]);
await D(`${ss}.camAt()`);
await D(`${ss}.teleport(${door.x},${door.z+.3})`);await wait(1500);console.log('inside',await D(`${ss}.inside`));
await page.screenshot({path:OUT+`bv-in0-${W}x${H}.png`});
const R='window.ShambConkins.store.session.debug';
// interior views from the photo's spot (back west looking toward the east window) and others
for(const [n,a] of Object.entries({photo:[2000.8,1.7,2.0,2006.6,1.2,12.2],back:[2003.7,2.2,12.3,2003.7,1.2,2],counter:[2006,1.8,6,2001.5,1.2,2.5],window:[2003,1.7,7,2006.5,1.2,12.6]}))await shot('in-'+n,a);
await D(`${ss}.camAt()`);
const c=await D(`(()=>{const c=${ss}.carlos;return [c.x,c.z]})()`);await D(`${ss}.teleport(${c[0]},${c[1]-1.6})`);await wait(800);
console.log('near',await D(`${ss}.st.nearCarlos`));const o0=await D(`${ss}.player.outfit`);const m0=await D(`${ss}.st.money`);await D(`${ss}.buy()`);/* Carlos's racks (Slow Ride Vintage): the leather jacket, $350 */const racks=await D(`${ss}.life.debug.ov&&${ss}.life.debug.ov.kind`);for(let i=0;i<50&&!await D(`${ss}.life.debug.rects().some(q=>q.id==='o:9')`);i++)await page.waitForTimeout(100);/* the button is there once the screen was drawn */await D(`${ss}.life.debug.press('o:9')`);const m1=await D(`${ss}.st.money`);await D(`${ss}.life.close()`);console.log('racks',racks);console.log('outfit',o0,'->',await D(`${ss}.player.outfit`),'money',await D(`${ss}.st.money`));
await wait(600);await page.screenshot({path:OUT+`bv-carlos-${W}x${H}.png`});
await D(`${ss}.leaveShop()`);await wait(1200);console.log('inside after leave',await D(`${ss}.inside`));await page.screenshot({path:OUT+`bv-out-${W}x${H}.png`});
const fails=[];const outside=await D(`${ss}.inside`);if(outside)fails.push('still inside after leaving');
// Mom & Dad's: walk up to the front door, in, every part of the main floor, Mom and Dad there, out again
const hd=await D(`${ss}.homeDoor()`);console.log('home door',hd);const hn=hd.n||[0,1];await D(`${ss}.teleport(${hd.x+hn[0]*5},${hd.z+hn[1]*5})`);await wait(600);
await shot('home-door',[hd.x+hn[0]*9-hn[1]*4,2.2,hd.z+hn[1]*9+hn[0]*4,hd.x-hn[0]*1.4,2.4,hd.z-hn[1]*1.4]);await D(`${ss}.camAt()`);
await D(`${ss}.teleport(${hd.x+hn[0]*.2},${hd.z+hn[1]*.2})`);await wait(1500);const hin=await D(`${ss}.inside`);console.log('home inside',hin);if(hin!=='momdad')fails.push('did not go into the house');
const folks=await D(`(${ss}.folks||[]).map(f=>f.who)`);console.log('folks',folks);if(folks.length!==2)fails.push('Mom and Dad missing');
const L=(lx,y,lz)=>[2100+8.1-lx,y,14-lz];// the house is built mirrored (lx from the east wall)
for(const [n,e,t] of [['entry',L(1.7,1.7,1.0),L(4,1.2,9)],['fireplace',L(6.5,1.7,10),L(0,1.1,12)],['kitchen',L(2.5,1.7,12.8),L(7,1.1,7.5)],['river',L(4,1.7,6.5),L(4,1.2,14)],['island',L(3,1.7,8.3),L(8,1,8)],['front',L(4,1.7,6),L(4,1.1,0)]])
 await shot('home-'+n,[...e,...t]);
await D(`${ss}.camAt()`);await D(`${ss}.teleport(2107.8,13.1)`);await wait(1500);console.log('home after leave',await D(`${ss}.inside`));if(await D(`${ss}.inside`))fails.push('still in the house after the door');
if(await D(`${ss}.player.outfit`)===o0)fails.push('outfit did not change');if(m0-m1!==350)fails.push('outfit cost wrong');if(racks!=='shop')fails.push("Carlos's racks didn't open");// (new places you walk past pay a discovery bonus, so only the buy itself is checked)
console.log('errors',errs,await D(`${ss}.err()`));await b.close();if(errs.length||fails.length){console.log('FAIL',fails);process.exit(1);}console.log('midwest-places OK');
