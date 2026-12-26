// The city game's round 8 (Dec 26): the map's KEY (filters), strangers waiting with a ? (a part starts), the carjack
// struggle (tap to rip them out) + the driver's door, a car trunk (a gun in and out), the airport terminal (TSA turns you
// back with a gun, a ticket flies you to the other airport), Greyhound (a bus ticket), a grocery store and a dispensary.
// node tests/midwest-round8.mjs [WxH]   (needs a served build: SHAMB_URL, see tests/lib.mjs; shots in local-test-reports/mw)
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
const game=async sec=>{const t0=await D(`${ss}.time`);for(let i=0;i<2000;i++){await wait(200);if(await D(`${ss}.time`)-t0>=sec)return;}};
const ok=(c,m)=>{if(!c){errs.push('FLOW: '+m);console.log('FLOW FAIL',m);}else console.log('ok',m);};
const shot=n=>page.screenshot({path:OUT+`r8-${n}-${W}x${H}.png`});
await D(`(()=>{const d=${ss};d.st.money=20000;d.markDone('welcome');d.failNow('test');d.hour(13);})()`);await game(.5);
// ---- the map key: counts, a filter hides a kind and survives in the save
await D(`${ss}.openMapNow()`);await wait(600);await D(`${ss}.mapBtn('legend')`);await wait(600);await shot('map-key');
await D(`${ss}.mapBtn('key:hospital')`);await wait(300);
ok(JSON.parse(await D(`localStorage.getItem('sc-mw-v1')`)).set.mapHide.hospital===1,'the key hid hospitals (saved)');
await D(`${ss}.mapBtn('key:all')`);await D(`${ss}.mapBtn('close')`);await game(.3);
// ---- strangers: they wait with a ?, walking up starts their part
const starts=await D(`${ss}.enc.starts().map(s=>[s.kind,s.x,s.z])`);ok(starts.length>=10,`${starts.length} strangers waiting`);
const doc=starts.find(s=>s[0]==='start:enc:docbrown');ok(!!doc,'Doc Brown waits at Union Terminal');
if(doc){await D(`${ss}.walkTo(${doc[1]},${doc[2]},0)`);await game(1.5);ok(await D(`${ss}.missionNow`)==='enc:docbrown','walking up to Doc Brown started GREAT SCOTT!');await shot('stranger');await D(`${ss}.failNow('test')`);await game(.3);}
ok((await D(`${ss}.enc.events().length`))>0,'something is happening (white ? events)');
// ---- the carjack struggle: a stubborn driver holds on, taps rip them out; the door opens and shuts
await D(`${ss}.teleport(100,90)`);await game(1);
const kind=await D(`${ss}.jackTest(1.6)`);ok(!!kind,'walked up to a '+kind+' in traffic');
let str=null;for(let i=0;i<40&&!str;i++){await game(.1);const e=await D(`${ss}.enter`);str=e&&e.str;}
ok(!!str,'the driver holds on (TAP! TAP! TAP!)');await shot('struggle');
for(let i=0;i<12;i++){await D(`${ss}.rip()`);await wait(40);}
for(let i=0;i<40;i++){await game(.1);if(await D(`${ss}.st.mode`)==='car')break;}
ok(await D(`${ss}.st.mode`)==='car','ripped them out and got in');
await page.keyboard.down('f');await wait(60);await page.keyboard.up('f');await game(.3);
ok((await D(`${ss}.doorA`))>.3,'getting out swings the driver\'s door open');await shot('door');
// ---- the trunk: a pistol goes in, comes back out
await D(`(()=>{const d=${ss};d.st.own.add('pistol');d.st.ammoOf.pistol=30;})()`);
ok(await D(`${ss}.goTrunk()`),'walked round to the trunk');await game(.4);const opened=await D(`${ss}.trunkNow()`);ok(opened,'the trunk opens');
if(opened){await shot('trunk');await D(`${ss}.trunkTap('pw:pistol')`);ok(!(await D(`${ss}.st.own.has('pistol')`)),'the pistol went into the trunk');
 await D(`${ss}.trunkTap('tw:pistol')`);ok(await D(`${ss}.st.own.has('pistol')`),'and came back out');await D(`${ss}.trunkTap('close')`);}
// ---- the airport: TSA with a gun, then a flight CVG -> IND
await D(`(()=>{const d=${ss};d.st.own.add('pistol');d.st.ammoOf.pistol=30;})()`);
ok(await D(`${ss}.venue('cvg-term')`)==='terminal','into the CVG terminal');await game(1);await shot('terminal');
await D(`${ss}.standAt(28,14.2)`);await game(.4);
const lz=await D(`(()=>{const d=${ss};return window.ShambConkins.store.session.debug.player.z;})()`);
await D(`${ss}.standAt(13,7.1)`);await game(.5);ok(await D(`${ss}.stationKey`)==='checkin','at the check-in counter');
ok((await D(`${ss}.items()`)).includes('fly-ind'),'tickets to IND on sale');
await D(`${ss}.buyKey('fly-ind')`);await game(3);ok(await D(`${ss}.insideNow`)==='terminal','TSA: no flying with a gun (still in the terminal)');
await D(`(()=>{const d=${ss};d.st.own.delete('pistol');})()`);const m0=await D(`${ss}.st.money`);
await D(`${ss}.buyKey('fly-ind')`);for(let i=0;i<30;i++){await game(.3);if(!(await D(`${ss}.insideNow`)))break;}
const pi=await D(`[${ss}.player.x,${ss}.player.z]`);ok(Math.hypot(pi[0]+5095,pi[1]+1477)<40,`landed at IND (${pi.map(Math.round)})`);ok(m0-await D(`${ss}.st.money`)>=129,'the ticket was charged');
// ---- Greyhound: IND -> Chicago
ok(await D(`${ss}.venue('ind-bus')`)==='busdepot','into the Greyhound station');await game(1);await shot('greyhound');
await D(`${ss}.standAt(8,11)`);await game(.5);await D(`${ss}.buyKey('bus-chi')`);for(let i=0;i<30;i++){await game(.3);if(!(await D(`${ss}.insideNow`)))break;}
const pc=await D(`[${ss}.player.x,${ss}.player.z]`);ok(pc[1]<-9000,`the bus got us to Chicago (${pc.map(Math.round)})`);
// ---- a grocery store and a dispensary
ok(await D(`${ss}.venue('chi-jewel')`)==='grocery','into Jewel-Osco');await game(1);await shot('grocery');
await D(`${ss}.standAt(27,5.6)`);await game(.5);const g0=await D(`${ss}.st.money`);await D(`${ss}.buyKey('groceries')`);await game(.5);ok(g0-await D(`${ss}.st.money`)===38,'bought a week of groceries');
await D(`${ss}.leaveRoom()`);await game(.5);
ok(await D(`${ss}.venue('chi-weed')`)==='dispensary','into the dispensary');await game(1);await shot('dispensary');
await D(`${ss}.standAt(7,6.2)`);await game(.5);const w0=await D(`${ss}.st.money`);await D(`${ss}.buyKey('preroll')`);await game(.5);ok(w0-await D(`${ss}.st.money`)===12,'bought a pre-roll');
console.log('errors',JSON.stringify(errs.slice(0,8)));await b.close();process.exit(errs.length?1:0);
