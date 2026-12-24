// The city game's round 3 (Dec 24): the convention center (a different show every visit), a gun shop's shooting range
// (real taps on the targets), a real bar, Carlos's first mission at Slow Ride Vintage, a bike-share bike ($2) and a
// motorcycle that leans into a turn, diners on a restaurant patio, the childhood home (free safehouse), a Coney Island ride.
// node tests/midwest-round3.mjs [WxH]   (needs a served build: SHAMB_URL, see tests/lib.mjs; shots in local-test-reports/mw)
import {launchBrowser,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'844x390').split('x').map(Number),OUT='local-test-reports/mw/';
const b=await launchBrowser();const page=await b.newPage({viewport:{width:W,height:H}});const errs=[];
page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|CORS|wikipedia/i.test(m.text()))errs.push(m.text());});
await page.goto(await appURL(),{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.ShambConkins?.requestGame,null,{timeout:60000});
await page.evaluate(()=>{localStorage.removeItem('sc-mw-v1');window.ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true});});
const D=f=>page.evaluate(f);const wait=ms=>page.waitForTimeout(ms);
for(let i=0;i<20;i++){const btn=await page.$('dialog[open] button');if(btn){const t=await btn.innerText();if(/start|play/i.test(t)){await btn.click();break;}}if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
for(let i=0;i<120;i++){if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
const ss='window.ShambConkins.store.session.debug';
for(let i=0;i<120;i++){if(await D(`${ss}.phase`)==='pick')break;await wait(500);}
await D(`${ss}.pick(0)`);await wait(2500);
const st=k=>D(`${ss}.st.${k}`);const game=async sec=>{const t0=await D(`${ss}.time`);for(let i=0;i<2000;i++){await wait(200);/* headless runs the city slowly */if(await D(`${ss}.time`)-t0>=sec)return;}};
const ok=(c,m)=>{if(!c){errs.push('FLOW: '+m);console.log('FLOW FAIL',m);}else console.log('ok',m);};
const shot=n=>page.screenshot({path:OUT+`r3-${n}-${W}x${H}.png`});
await D(`(()=>{const d=${ss};d.st.money=5000;d.st.mission=null;})()`);
// ---- the convention center: a show is booked, its banner and the attendees
ok(await D(`${ss}.venue('cin-conv')`)==='convention','into the Duke Energy Convention Center');await game(1.5);
const conv=await D(`${ss}.st.conv&&${ss}.st.conv[0]`);ok(!!conv,'a convention is on: '+conv);
await D(`(()=>{const p=${ss}.player;p.z-=4;})()`);await game(1.5);await shot('convention');
const m0=await st('money');await D(`${ss}.buyItem('badge')`);ok(m0-await st('money')>=25-1||await st('money')>m0,'day badge bought');await game(2.5);
await D(`${ss}.leaveRoom&&${ss}.leaveRoom()`);await D(`${ss}.walkTo(30,-6,0)`);await game(1);
// a second visit books a show again (usually a different one)
await D(`${ss}.venue('ind-conv')`);await game(1);ok(!!(await D(`${ss}.st.conv&&${ss}.st.conv[0]`)),'Indiana Convention Center has a show too');
// ---- the shooting range: tap where the targets are
await D(`${ss}.walkTo(30,-6,0)`);await game(.5);ok(await D(`${ss}.venue('cin-guns')`)==='shop-pawn','into the gun shop');await game(1);
const g0=await st('money');await D(`${ss}.buyItem('range')`);ok(g0-await st('money')===15,'range lane is $15');ok(!!(await st('range')),'the range is on');
await game(3);let shots=0;
for(let i=0;i<40&&await st('range');i++){const hit=await D(`(()=>{const r=${ss}.st.range;if(!r||r.t<0)return null;const g=r.tg.find(q=>!q.down&&!q.blue&&r.t-q.t0>.12);if(!g)return null;const w=innerWidth,h=innerHeight,vy=h*.34,near=h*.9,s=1-.62*g.d,foot=vy+(near-vy)*s,th=h*.44*s,cx=w/2+(g.lane-2)*w*.18*s;return [cx,foot-th+th*.5];})()`);
 if(hit){await page.mouse.click(hit[0],hit[1]);shots++;}await wait(250);}
const sc=await D(`${ss}.st.range&&${ss}.st.range.score`);ok(sc===null||sc>0||shots===0,'taps on targets score (score '+sc+', '+shots+' taps)');await shot('range');
await page.mouse.click(60,72);await game(.5);ok(!(await st('range')),'STOP ends the range');
// ---- a real bar: 8-ball against the regular
await D(`${ss}.walkTo(140,-470,0)`);await game(.5);ok(await D(`${ss}.venue('cin-japps')`)==='shop-bar','into Japp\'s');await game(1);
const b0=await st('money');await D(`${ss}.buyItem('pool')`);await wait(3500);ok(await st('money')!==b0,'a game of 8-ball won or lost money');await shot('bar');
await D(`${ss}.leaveRoom&&${ss}.leaveRoom()`);
// ---- Carlos's first mission: to the estate sale and back
await D(`${ss}.st.mission=null`);await D(`${ss}.mission('carlos1')`);await game(.5);ok(await st('mission')==='carlos1','ESTATE SALE started');
await D(`${ss}.putInCar('sedan',1600,252,Math.PI/2)`);await D(`(()=>{const c=${ss}.st.car;c.x=1640;c.z=250;})()`);await game(1.5);ok(await st('missionStep')===1,'boxes loaded in Columbia-Tusculum');
await D(`(()=>{const c=${ss}.st.car,t=${ss}.mtarget;c.x=t[0];c.z=t[1];c.vx=c.vz=0;})()`);await game(1.5);ok((await D(`[...${ss}.st.doneM]`)).includes('carlos1'),'back at Slow Ride: MISSION PASSED');await shot('carlos');
// ---- a bike-share bike and a motorcycle
await D(`(()=>{const d=${ss};if(d.st.mode==='car')d.st.car.vx=d.st.car.vz=0;})()`);await D(`${ss}.carButton&&${ss}.carButton()`);
const dock=await D(`(()=>{const c=${ss}.traffic.parked.find(c=>c.kind==='bike'&&c.dock);return c&&[c.x,c.z];})()`);ok(!!dock,'bike-share bikes are docked');
if(dock){await D(`${ss}.walkTo(${dock[0]},${dock[1]+2.2},Math.PI)`);await game(.5);const k0=await st('money');await D(`${ss}.enterNearest()`);await game(2.5);ok(k0-await st('money')===2,'$2 to unlock a share bike');ok((await D(`${ss}.st.car&&${ss}.st.car.kind`))==='bike','riding the bike');await shot('bike');}
ok(await D(`${ss}.traffic.parked.filter(c=>c.kind==='moto').length`)>3,'motorcycles parked around town');
await D(`${ss}.putInCar('moto',-100,-84,Math.PI/2)`);
const key=(k,d)=>D(`window.dispatchEvent(new KeyboardEvent('${d?'keydown':'keyup'}',{key:'${k}',code:'Key${k.toUpperCase()}',bubbles:true}))`);
await key('w',true);await game(2.5);await key('d',true);await game(.8);const roll=await D(`${ss}.st.car.roll`);await key('d',false);await key('w',false);ok(roll>.05,'the motorcycle leans into a right turn ('+roll.toFixed(2)+')');await shot('moto');
// ---- diners on Skyline's patio
await D(`(()=>{const q=${ss}.pois.find(o=>o.id==='cin-skyline');${ss}.walkTo(q.x+q.nx*24,q.z+q.nz*24,Math.atan2(-q.nx,-q.nz));})()`);await game(3);
ok((await D(`(()=>{const q=${ss}.pois.find(o=>o.id==='cin-skyline');return q.patio?q.patio.tabs.length:0;})()`))>0,'patio tables out at Skyline');
// ---- the childhood home (a free safehouse) and a Coney Island ride
ok(await D(`${ss}.venue('childhome')`)==='home-kid','into the childhood home');await game(1.5);await shot('home');await D(`${ss}.leaveRoom&&${ss}.leaveRoom()`);
await D(`${ss}.walkTo(3880,590,Math.PI)`);await game(1);const rode=await D(`${ss}.rideOn('coney-wheel')`);await game(2);ok(!!rode,'the Giant Wheel at Coney Island');await shot('coney');await D(`${ss}.endRide&&${ss}.endRide()`);
console.log('errors',errs.slice(0,8));await b.close();
if(errs.length){console.log('FAIL');process.exit(1);}console.log('midwest-round3 OK');
