// The city game's round 4 (Dec 24): tap a place on the big map and take a cab there; a bank (deposit, the ATM) and the
// bank staying safe through WASTED; loot pawned; the casino floor (a slot machine's own buttons, blackjack, roulette); a
// nightclub's cover charge + the dance floor; a cabaret's stage tip; the gym (day pass, the bench, strength goes up); a
// clothing store (buy, wear, the outfit saved); a house bought (sleep: bank interest); a jet ski rented at the Public Landing
// and driven on the Ohio (it floats, it can't drive onto land, you step off at the dock).
// node tests/midwest-round4.mjs [WxH]   (needs a served build: SHAMB_URL, see tests/lib.mjs; shots in local-test-reports/mw)
import {launchBrowser,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'844x390').split('x').map(Number),OUT='local-test-reports/mw/';
const b=await launchBrowser();const page=await b.newPage({viewport:{width:W,height:H}});const errs=[];
page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|CORS|wikipedia/i.test(m.text()))errs.push(m.text());});
await page.goto(await appURL(),{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.ShambConkins?.requestGame,null,{timeout:60000});
await page.evaluate(()=>{localStorage.removeItem('sc-mw-v1');window.ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true});});
const D=f=>page.evaluate(f);const wait=ms=>page.waitForTimeout(ms);
for(let i=0;i<20;i++){const btn=await page.$('dialog[open] button');if(btn){const t=await btn.innerText();if(/start|play/i.test(t)){await btn.click();break;}}if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
for(let i=0;i<120;i++){if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
const ss='window.ShambConkins.store.session.debug',L=ss+'.life';
for(let i=0;i<120;i++){if(await D(`${ss}.phase`)==='pick')break;await wait(500);}
await D(`${ss}.pick(0)`);await wait(2500);
const st=k=>D(`${ss}.st.${k}`);const game=async sec=>{const t0=await D(`${ss}.time`);for(let i=0;i<2000;i++){await wait(200);/* headless runs the city slowly */if(await D(`${ss}.time`)-t0>=sec)return;}};
const ok=(c,m)=>{if(!c){errs.push('FLOW: '+m);console.log('FLOW FAIL',m);}else console.log('ok',m);};
const shot=n=>page.screenshot({path:OUT+`r4-${n}-${W}x${H}.png`});
// a button press, then a frame or two so the screen redraws (its buttons switch on and off like a real phone's)
// (the overlay's buttons exist once it has been drawn: on a slow headless frame that can take a moment, so keep trying for 3 s)
const press=async id=>{for(let i=0;i<12;i++){if(await D(`${L}.debug.press('${id}')`))break;await wait(250);}await wait(450);};
const money=()=>st('money');const store=k=>D(`JSON.parse(localStorage.getItem('sc-mw-v1')||'{}').${k}`);
await D(`(()=>{const d=${ss};d.st.money=20000;d.st.mission=null;})()`);
// ---- the big map: tap a place, GO THERE by cab
await D(`${ss}.walkTo(30,-6,0)`);await game(.5);await D(`${ss}.openMap()`);await wait(800);
await D(`(()=>{const d=${ss},q=d.pois.find(p=>p.id==='chi-ballys');d.map.sel={name:q.name,kind:q.kind,x:q.x+q.nx*2.2,z:q.z+q.nz*2.2};})()`);await wait(1500);await shot('map-card');
const m0=await money();await D(`${ss}.mapButton('sel-go')`);await game(2.5);
const pl=await D(`[${ss}.player.x,${ss}.player.z]`);ok(Math.hypot(pl[0]+7737,pl[1]+10815)<60,`cab dropped us at Bally's Chicago (${pl.map(Math.round)})`);ok(m0-await money()>50,'the fare was charged');
// ---- the casino: walk up to a slot machine, its own menu; spin; blackjack; roulette
ok(await D(`${ss}.venue('chi-ballys')`)==='casino','into the casino');await game(1);await shot('casino');
await D(`${L}.act('slots')`);for(let i=0;i<4;i++){await press('spin');await game(2.2);}const sp=await D(`${ss}.st.money`);ok(sp>0,'played 4 spins (cash now '+sp+')');await shot('slots');await D(`${L}.close()`);
await D(`${L}.act('bj')`);await press('bet:100');await press('deal');await game(.2);
for(let i=0;i<3;i++){const ph=await D(`${L}.debug.ov.phase`);if(ph!=='play')break;await press('stand');}
const bjm=await D(`${L}.debug.ov.msg`);ok(!!bjm,'blackjack hand settled: '+bjm);await shot('blackjack');await D(`${L}.close()`);
await D(`${L}.act('roul')`);await press('chip:50');await press('b:red');await press('b:odd');await wait(600);await press('spin');
for(let i=0;i<40;i++){await game(.5);if(await D(`!!${L}.debug.ov.msg`))break;}const rm=await D(`${L}.debug.ov.msg`);ok(/RED|BLACK|GREEN/.test(rm||''),'roulette spun: '+rm);await shot('roulette');await D(`${L}.close()`);
// a station's own menu: stand at the blackjack table
await D(`${ss}.leaveRoom()`);await game(.5);
// ---- the bank: deposit; WASTED keeps it, cash drops
await D(`${ss}.walkTo(30,-6,0)`);await game(.5);ok(await D(`${ss}.venue('cin-53')`)==='bank-hall','into Fifth Third Bank');await game(1);await shot('bank-hall');
await D(`${L}.act('bank',{name:'Fifth Third Bank'})`);const c0=await money();await press('dep:1000');ok(c0-await money()===1000&&await store('bank')===1000,'deposited $1,000 (saved)');await shot('bank');await D(`${L}.close()`);
await D(`${ss}.leaveRoom()`);await game(.5);await D(`${ss}.walkTo(30,-6,0)`);await game(.3);
const before=await money();await D(`${ss}.hurt(500)`);await game(6);const bank1=await store('bank');ok(bank1===1000,'bank safe after WASTED');ok(await money()<before-100,'cash dropped + the hospital bill');
// ---- loot: the pawn shop buys it
await D(`${L}.gainLoot('Test')`);await D(`${L}.gainLoot('Test')`);ok((await store('loot')).length===2,'2 loot items saved');
ok(await D(`${ss}.venue('cin-pawn')`)==='pawn-shop','into Cash America Pawn');await game(1);await D(`${L}.act('sell',{name:'Cash America Pawn'})`);const p0=await money();await press('sellall');
ok(await money()>p0&&(await store('loot')).length===0,'pawned the loot');await shot('pawn');await D(`${L}.close()`);await D(`${ss}.leaveRoom()`);await game(.5);
// ---- the nightclub: cover charge, the dance floor
// (the area's NEW PLACE DISCOVERED reward is checked every 20 frames: let it land before reading the money, or it lands inside the cover)
await D(`${ss}.walkTo(385,676,0)`);await game(.5);{let m=await money();for(let i=0;i<14;i++){await game(.4);const n=await money();if(n!==m){m=n;i=0;}else if(i>=5)break;}}const k0=await money();ok(await D(`${ss}.venue('ky-southgate')`)==='nightclub','into Southgate House Revival');ok(k0-await money()===20,'paid the $20 cover');await game(1.5);await shot('club');
await D(`${L}.act('dance')`);await game(3);await shot('dance');ok(await D(`${L}.debug.ov&&${L}.debug.ov.kind==='dance'`),'dancing');await D(`${L}.close()`);await D(`${ss}.leaveRoom()`);await game(.5);
// ---- the cabaret: tip at the stage (no nudity: dancers in dresses)
await D(`${ss}.walkTo(392,770,0)`);await game(.5);ok(await D(`${ss}.venue('ky-velvet')`)==='cabaret','into The Velvet Room');await game(1.5);await shot('cabaret');
const t0=await money();await D(`${L}.act('tip20',null,20)`);ok(t0-await money()===20,'tipped $20');await D(`${ss}.leaveRoom()`);await game(.5);
// ---- the gym: no pass = no bench; day pass; strength goes up
await D(`${ss}.walkTo(-150,-436,0)`);await game(.5);ok(await D(`${ss}.venue('cin-ymca')`)==='gym','into Central Parkway YMCA');await game(1.5);await shot('gym');
await D(`${L}.act('lift',{id:'cin-ymca'})`);ok(!(await D(`${L}.active()`)),'the bench needs a pass');
await D(`${L}.act('pass',{id:'cin-ymca'},15)`);await D(`${L}.act('lift',{id:'cin-ymca'})`);ok(await D(`${L}.active()`),'bench press open');
for(let i=0;i<40;i++){await game(.25);if(await D(`${L}.debug.ov.go>0`))break;}for(let i=0;i<60;i++){await D(`${L}.debug.press('push')`);}await shot('lift');
for(let i=0;i<120;i++){await game(.5);if(!(await D(`${L}.active()`)))break;}ok((await store('skills')).str>0,'strength went up: '+(await store('skills')).str);await D(`${ss}.leaveRoom()`);await game(.5);
// ---- clothes: buy the business suit and wear it
await D(`${ss}.walkTo(6,-566,0)`);await game(.5);ok(await D(`${ss}.venue('cin-article')`)==='shop-clothes','into Article');await game(1);
await D(`${L}.act('shop',{name:'Article',stock:[6,9,8,11]})`);const s0=await money();await press('o:6');ok(s0-await money()===400&&(await store('closet')).includes(6)&&await store('outfit')===6,'bought + wearing the business suit');await game(1);await shot('shop');await D(`${L}.close()`);
await D(`${ss}.leaveRoom()`);await game(1.5);await shot('suit');
// ---- a house: buy the Pendleton rowhouse, sleep = bank interest
await D(`(()=>{const d=${ss};d.st.money=20000;})()`);await D(`${ss}.walkTo(262,-566,0)`);await game(.5);
const bought=await D(`(()=>{const d=${ss};const q=d.pois.find(p=>p.id==='cin-row');d.walkTo(q.x+q.nx*1.2,q.z+q.nz*1.2,0);return !!q;})()`);await game(1);
const bought2=await D(`${ss}.buyApt('cin-row')`);ok(bought2&&(await store('props')).includes('cin-row'),'bought the Pendleton rowhouse');ok(await D(`${ss}.venue('cin-row')`)==='house-row','inside the rowhouse');await game(1);await shot('house');const b0=await store('bank');await D(`${ss}.sleepHere()`);await game(2.5);ok(await store('bank')>b0,`slept: the bank paid interest (${b0} -> ${await store('bank')})`);await D(`${ss}.walkTo(30,-6,0)`);await game(.5);
// ---- a jet ski at the Public Landing: rent, ride the river, can't climb the bank, step off at the dock
await D(`${ss}.walkTo(268,345.4,Math.PI)`);await game(.8);const j0=await money();const got=await D(`${ss}.enterNearest()`);await game(1.5);
ok(got&&await D(`${ss}.st.mode`)==='car'&&await D(`${ss}.car&&!!${ss}.car.M.boat`),'on a boat: '+await D(`${ss}.car&&${ss}.car.kind`));ok(j0-await money()>=40,'paid the rental');
await page.keyboard.down('KeyS');await game(1.2);await page.keyboard.up('KeyS');await page.keyboard.down('KeyA');await game(1.5);await page.keyboard.up('KeyA');await page.keyboard.down('KeyW');await game(6);await page.keyboard.up('KeyW');await shot('jetski');
const bt=await D(`(()=>{const c=${ss}.car;return c?{x:c.x,z:c.z,y:c.y,v:Math.hypot(c.vx,c.vz),roll:c.roll}:null;})()`);ok(bt&&bt.z>346&&bt.z<610&&bt.y<-3,`floating on the Ohio (${bt&&[bt.x,bt.z,bt.y].map(v=>v.toFixed(1))}, v ${bt&&bt.v.toFixed(1)})`);
await D(`(()=>{const c=${ss}.car;c.vx=0;c.vz=0;c.x=290;c.z=347.6;c.yaw=Math.PI/2;})()`);await game(.5);await D(`${ss}.carButton()`);await game(1);const pf=await D(`[${ss}.st.mode,${ss}.player.z]`);ok(pf[0]==='foot'&&pf[1]<346.5,'stepped off at the dock: '+pf);
console.log('errors',errs);await b.close();process.exit(errs.length?1:0);
