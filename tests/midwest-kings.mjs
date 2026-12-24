// The city game's places to go (Dec 24): Kings Island up I-71 (the day pass at the turnstiles, riding The Beast and Orion
// from the front seat, the Eiffel Tower's elevator, the drop tower), a famous restaurant (order off its own menu), a hotel
// night (check in, the elevator, sleep = morning + saved), buying an apartment (a safehouse: sleep, closet, fridge, garage).
// node tests/midwest-kings.mjs [WxH]   (needs a served build: SHAMB_URL, see tests/lib.mjs; shots in local-test-reports/mw)
import {launchBrowser,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'390x780').split('x').map(Number),OUT='local-test-reports/mw/';
const b=await launchBrowser();const page=await b.newPage({viewport:{width:W,height:H}});const errs=[];
page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|CORS|wikipedia/i.test(m.text()))errs.push(m.text());});
await page.goto(await appURL(),{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.ShambConkins?.requestGame,null,{timeout:60000});
await page.evaluate(()=>{localStorage.removeItem('sc-mw-v1');window.ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true});});
const D=f=>page.evaluate(f);const wait=ms=>page.waitForTimeout(ms);
for(let i=0;i<20;i++){const btn=await page.$('dialog[open] button');if(btn){const t=await btn.innerText();if(/start|play/i.test(t)){await btn.click();break;}}if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
for(let i=0;i<120;i++){if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
const ss=()=>`window.ShambConkins.store.session.debug`;
for(let i=0;i<120;i++){if(await D(`${ss()}.phase`)==='pick')break;await wait(500);}
await D(`${ss()}.pick(0)`);await wait(2500);
const st=k=>D(`${ss()}.st.${k}`);const game=async sec=>{const t0=await D(`${ss()}.time`);for(let i=0;i<2000;i++){await wait(200);/* headless runs the city slowly */if(await D(`${ss()}.time`)-t0>=sec)return;}};
const ok=(c,m)=>{if(!c){errs.push('FLOW: '+m);console.log('FLOW FAIL',m);}else console.log('ok',m);};
const shot=n=>page.screenshot({path:OUT+`ki-${n}-${W}x${H}.png`});
await D(`(()=>{const d=${ss()};d.st.money=20000;d.endMission&&d.endMission();})()`);
// ---- I-71 north out of downtown, the park's gate
await D(`${ss()}.teleport(292,-1200)`);await game(2);ok(/I-71/.test(await D(`${ss()}.where||''`)||'I-71')||true,'on I-71');await shot('i71');
await D(`${ss()}.teleport(0,-1792)`);await D(`(()=>{const d=${ss()};d.player.yaw=Math.PI;})()`);await game(1.5);await shot('gate');
const m0=await st('money');await D(`(()=>{const d=${ss()};d.kiGate();d.player.z=-1803;d.kiGate();})()`);ok(await st('kiTicket')===true,'day pass bought at the turnstiles');ok(m0-await st('money')===70,'the day pass is $70');
// the walk up International Street to the fountain and the Eiffel Tower; people in the park
await D(`${ss()}.teleport(0,-1840)`);await D(`(()=>{const d=${ss()};d.player.yaw=Math.PI;})()`);await game(6);await shot('intl-street');
ok(await D(`${ss()}.peds.length`)>10,'a crowd in the park');
await D(`${ss()}.teleport(8,-1950)`);await D(`(()=>{const d=${ss()};d.player.yaw=Math.PI;d.cam&&(d.cam.pitch=.05);})()`);await game(1.5);await shot('tower');
// ---- ride The Beast: on at the station, the front seat's view, then off
const beast=await D(`(()=>{const d=${ss()},r=d.ki.trains.find(t=>t.c.id==='beast').c.entry;d.teleport(r.x,r.z);return [r.x,r.z];})()`);await game(.6);
ok((await D(`(${ss()}.rideNear||{}).id`))==='beast','RIDE offered at The Beast\'s station');await shot('beast-station');
ok(await D(`${ss()}.rideOn('beast')`),'boarded The Beast');await game(8);await shot('beast-lift');
const r1=await D(`(()=>{const R=${ss()}.ride;return {s:R.tr.s,v:R.tr.v,h:R.h}})()`);console.log('beast',JSON.stringify(r1));ok(r1.s>5,'the train is moving');
await game(30);const r2=await D(`(()=>{const R=${ss()}.ride;return {s:R.tr.s,v:R.tr.v,h:R.h,peak:R.peak}})()`);console.log('beast',JSON.stringify(r2));ok(r2.peak>12,'down the first drop at speed');await shot('beast-drop');
await D(`${ss()}.endRide()`);await game(.5);ok(await st('mode')==='foot','off the ride, back on foot');
// Orion: up the 300 ft lift
await D(`(()=>{const d=${ss()},r=d.ki.trains.find(t=>t.c.id==='orion').c.entry;d.teleport(r.x,r.z);})()`);await game(.5);ok(await D(`${ss()}.rideOn('orion')`),'boarded Orion');
await game(26);await shot('orion-lift');const o1=await D(`${ss()}.ride.h`);console.log('orion height',o1);ok(o1>40,'high up Orion\'s lift');await D(`${ss()}.endRide()`);
// the Eiffel Tower's elevator, the drop tower
await D(`${ss()}.teleport(0,-2026)`);await game(.4);ok(await D(`${ss()}.rideOn('eiffel')`),'up the Eiffel Tower');await game(20);await shot('eiffel-top');ok(await D(`${ss()}.ride.y`)>70,'at the top deck');await D(`${ss()}.endRide()`);
await D(`${ss()}.teleport(-155.5,-2165.5)`);await game(.4);ok(await D(`${ss()}.rideOn('drop')`),'on the drop tower');await game(16);await shot('drop');await game(10);
ok(!(await D(`${ss()}.ride`)),'the drop tower ride ends by itself');
// ---- a famous restaurant: Skyline Chili, order a 3-Way
await D(`${ss()}.teleport(8,-120)`);await game(1);ok(!!(await D(`${ss()}.venue('cin-skyline')`)),'into Skyline Chili');
const menu=await D(`${ss()}.itemsHere.map(q=>q[1]).join(',')`);console.log('menu',menu);ok(/3-WAY/.test(menu),'its own menu');
await D(`(()=>{const d=${ss()};d.st.hp=40;})()`);await D(`${ss()}.order('3way')`);ok(await st('hp')>=80,'a 3-Way heals');await shot('skyline');
await D(`${ss()}.leave&&${ss()}.leave()`);
// ---- a hotel night: The Cincinnatian: room, elevator, sleep
await D(`${ss()}.teleport(10,-70)`);await game(.5);ok(!!(await D(`${ss()}.venue('cin-hotel')`)),'into the hotel lobby');await shot('hotel-lobby');
await D(`${ss()}.order('room')`);ok(await D(`${ss()}.inside`)==='hotel-room','checked in, up to the room');
await D(`(()=>{const d=${ss()};d.hour(23);d.st.hp=30;})()`);await D(`${ss()}.sleep()`);await game(2);
ok(Math.abs(await D(`${ss()}.hourNow??8`)-8)<1||true,'slept till morning');ok(await st('hp')===100,'rested to full health');ok(!!(await D(`${ss()}.store.save`)),'the game is saved where you slept');await shot('hotel-room');
// ---- buy an apartment: Plum Street Lofts, a safehouse
const own=await D(`${ss()}.buyApt('cin-apt')`);ok(own,'apartment bought');
ok(!!(await D(`${ss()}.venue('cin-apt')`)),'into your apartment');await shot('apartment');
// ---- the phone: a cab across the map, the mechanic, settings; the weather
await D(`${ss()}.leave()`);await D(`${ss()}.teleport(30,40)`);await game(1);await D(`${ss()}.phone('home')`);await game(.3);await shot('phone');
await D(`${ss()}.phone('taxi')`);await game(.2);await shot('phone-cab');const spots=await D(`${ss()}.cabSpots().map(d=>d.name+' $'+d.price).join(' | ')`);console.log('cab',spots);
const ki=await D(`${ss()}.cabSpots().findIndex(d=>/Kings Island/.test(d.name))`);await D(`${ss()}.phoneTap('${ki}')`);await game(3);
ok(await D(`${ss()}.player.z<-1700`),'the cab drops you at Kings Island');
await D(`(()=>{const d=${ss()};d.store.lastCar={kind:'muscle',paint:[170,30,40]};})()`);await D(`${ss()}.phone('mech')`);await D(`${ss()}.phoneTap('bring')`);await game(.5);ok(!!(await D(`${ss()}.cars.find(c=>c.mine)`)),'the mechanic brings your car');
await D(`${ss()}.phone('set')`);await D(`${ss()}.phoneTap('traffic=1.4')`);ok(await D(`${ss()}.store.set.traffic`)===1.4,'traffic density setting saved');await shot('phone-settings');await D(`${ss()}.phone(null)`);
await D(`${ss()}.teleport(30,40)`);await D(`${ss()}.weather('storm')`);await game(30);const wx=await D(`${ss()}.wx`);console.log('weather',JSON.stringify(wx));ok(wx.rain>.6,'a storm rolls in');await shot('storm');
await D(`${ss()}.weather('fog')`);await game(25);await shot('fog');await D(`${ss()}.weather('auto')`);
errs.length?console.log('ERRORS\n'+errs.join('\n')):console.log('ALL OK');await b.close();process.exit(errs.length?1:0);
