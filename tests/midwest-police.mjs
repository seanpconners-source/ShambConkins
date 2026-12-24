// The city game's police and street life (Dec 24): a witness phones it in, a patrol car pulls you over for a red light
// (stop = ticket, drive off = a star), the search (stars flash, get away = they give up), a roadblock with a spike strip,
// the helicopter at 4 stars, hands up, an ambulance comes for a body, people cross at the crosswalks and wait for the bus.
// node tests/midwest-police.mjs [WxH]   (needs a served build: SHAMB_URL, see tests/lib.mjs; shots in local-test-reports/mw)
import {launchBrowser,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'390x780').split('x').map(Number),OUT='local-test-reports/mw/';
const b=await launchBrowser();const page=await b.newPage({viewport:{width:W,height:H}});const errs=[];
page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|CORS|wikipedia/i.test(m.text()))errs.push(m.text());});
await page.goto(await appURL(),{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.ShambConkins?.requestGame,null,{timeout:60000});
await page.evaluate(()=>{window.ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true});});
const D=f=>page.evaluate(f);const wait=ms=>page.waitForTimeout(ms);
for(let i=0;i<20;i++){const btn=await page.$('dialog[open] button');if(btn){const t=await btn.innerText();if(/start|play/i.test(t)){await btn.click();break;}}if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(300);}
for(let i=0;i<120;i++){if(await D(()=>!!window.ShambConkins.store.session?.debug))break;await wait(500);}
const ss=()=>`window.ShambConkins.store.session.debug`;
for(let i=0;i<120;i++){if(await D(`${ss()}.phase`)==='pick')break;await wait(500);}
await D(`${ss()}.pick(0)`);await wait(2500);
await D(`(()=>{const d=window.ShambConkins.store.session.debug;d.st.money=5000;})()`);
const st=k=>D(`${ss()}.st.${k}`);const game=async sec=>{const t0=await D(`${ss()}.time`);for(let i=0;i<1500;i++){await wait(200);/* headless runs the city slowly: up to 5 min */if(await D(`${ss()}.time`)-t0>=sec)return;}};
const ok=(c,m)=>{if(!c){errs.push('FLOW: '+m);console.log('FLOW FAIL',m);}else console.log('ok',m);};
const shot=n=>page.screenshot({path:OUT+`police-${n}-${W}x${H}.png`});
// ---- people: some cross at the crosswalks, some wait at the bus stops
await D(`${ss()}.teleport(30,40)`);await game(25);
const life=await D(`(()=>{const p=${ss()}.peds;return {n:p.length,cross:p.filter(q=>q.cross).length,crossed:p.filter(q=>q.cross&&q.cross.state==='go').length,bus:p.filter(q=>q.scen==='bus').length,chat:p.filter(q=>q.scen==='chat').length,jog:p.filter(q=>q.jog).length}})()`);
console.log('street life',JSON.stringify(life));ok(life.n>8,'people on the street');ok(life.cross+life.bus+life.chat+life.jog>0,'people doing things (crossing, bus stop, chatting, jogging)');
const tr=await D(`(()=>{const c=${ss()}.cars.filter(q=>q.ai);return {n:c.length,kinds:[...new Set(c.map(q=>q.kind))].join(','),blink:c.filter(q=>q.blink).length}})()`);console.log('traffic',JSON.stringify(tr));ok(tr.n>10,'traffic is busy');
await shot('street');
// ---- a witness: punch somebody with nobody in uniform around: a bystander calls 911
await D(`(()=>{const d=${ss()};for(const q of d.cops)q.gone=true;})()`);
const wit=await D(`(()=>{const d=${ss()};for(const q of d.peds){if(q.dead)continue;for(const o of d.peds)if(o!==q&&!o.dead&&Math.hypot(o.x-q.x,o.z-q.z)<25){d.teleport(q.x+.8,q.z);d.crime(1,{why:'assault',victim:q});return d.peds.filter(o=>o.calling).length;}}return -1;})()`);
console.log('witnesses calling',wit);ok(wit>0,'a witness gets out the phone');await game(1);await shot('witness');await game(6.5);
ok(await st('wanted')>=1,'the 911 call brings a star');
await D(`${ss()}.wanted(0)`);await D(`(()=>{const d=${ss()};d.st.wanted=0;})()`);await game(1);
// ---- traffic stop: a patrol car lights you up; stop and wait = a ticket
await D(`${ss()}.teleport(-100,3)`);await D(`${ss()}.spawnCar('sedan',-100,3,Math.PI/2)`);await wait(200);await D(`${ss()}.enterNearest()`);await game(1.2);
const m0=await st('money');await D(`(()=>{const c=${ss()}.st.car;if(c){c.vx=c.vz=0;c.vf=0;}})()`);ok(await D(`${ss()}.pullMeOver('red')`),'a patrol car pulls you over');await game(.5);await shot('pullover');
ok(!!(await D(`${ss()}.police.stop`)),'traffic stop under way');for(let i=0;i<14&&await D(`!!${ss()}.police.stop`);i++)await game(1);
ok(!(await D(`${ss()}.police.stop`))&&await st('wanted')===0,'stopped = no stars');ok(await st('money')<m0,'paid the ticket');
// drive off instead: one star for evading
await D(`${ss()}.pullMeOver('speed')`);await game(.3);await D(`${ss()}.teleport(150,-168)`);await game(1);ok(await st('wanted')>=1,'driving off from a stop = wanted');
// ---- the search: out of sight long enough and far enough = they give up
await D(`(()=>{const d=${ss()};d.wanted(1);d.police.lastSeen={x:-250,z:-300};d.police.unseenT=3;d.police.searching=true;for(const q of d.cops)q.gone=true;for(let i=d.traffic.cars.length-1;i>=0;i--)if(d.traffic.cars[i].cop)d.traffic.cars.splice(i,1);})()`);
await D(`(()=>{const d=${ss()};d.teleport(250,250);const c=d.st.car;if(c&&d.st.mode==='car'){c.x=250;c.z=250;c.vx=c.vz=0;}})()`);await game(10);ok(await st('wanted')===0,'lost the cops after a search');
// ---- 3 stars in a car: a roadblock + spike strip ahead; 4 stars: the helicopter
await D(`${ss()}.teleport(-100,3)`);await D(`(()=>{const d=${ss()};d.st.car.yaw=Math.PI/2;d.st.car.vx=18;d.st.car.vz=0;})()`);await D(`${ss()}.wanted(3)`);
await D(`${ss()}.roadblock()`);const nb=await D(`${ss()}.police.blocks.length`);ok(nb>0,'a roadblock goes up ahead');
await D(`${ss()}.wanted(4)`);await game(3);ok(!!(await D(`${ss()}.police.heli`)),'the helicopter comes at 4 stars');await D(`${ss()}.hour(22)`);await game(2);await shot('heli-night');
if(nb){const bl=await D(`(()=>{const b=${ss()}.police.blocks[0];return [b.sx,b.sz,b.ux,b.uz]})()`);await D(`(()=>{const d=${ss()},c=d.st.car;c.x=${bl[0]}-${bl[2]}*6;c.z=${bl[1]}-${bl[3]}*6;c.yaw=Math.atan2(${bl[2]},${bl[3]});c.vx=${bl[2]}*14;c.vz=${bl[3]}*14;})()`);await game(1.2);ok(await D(`${ss()}.st.car.popped`),'the spike strip shreds the tires');await shot('roadblock');}
await D(`${ss()}.hour(14)`);
// ---- hands up: on foot with a cop next to you at 1 star = arrested for a smaller fine
await D(`(()=>{const d=${ss()};d.wanted(0);})()`);await game(.5);
await D(`(()=>{const d=${ss()};if(d.st.mode==='car')d.st.car.vx=d.st.car.vz=0;})()`);await page.keyboard.press('f');await game(1.2);
await D(`(()=>{const d=${ss()};d.wanted(1);})()`);await game(4);
const cop=await D(`(()=>{const d=${ss()},p=d.player;const q=d.cops.find(o=>!o.dead);if(!q)return false;d.teleport(q.x+3,q.z);return true;})()`);
if(cop){await game(.3);ok(await D(`${ss()}.canSurrender()`),'HANDS UP offered');const m1=await st('money');await D(`${ss()}.surrender()`);await game(5);ok(await st('wanted')===0,'surrendered');console.log('fine',m1-(await st('money')));}
else ok(false,'a cop showed up for the hands-up check');
// ---- an ambulance for a body
await D(`(()=>{const d=${ss()},p=d.player;d.teleport(0,40);})()`);await game(2);
const body=await D(`(()=>{const d=${ss()};const q=d.peds.find(o=>!o.dead);if(!q)return false;q.dead=true;q.deadT=0;d.police;return true;})()`);
if(body){await D(`(()=>{const d=${ss()};const q=d.peds.find(o=>o.dead);window.__q=q;})()`);await D(`window.ShambConkins.store.session.debug.crime(0,{})`);}
await D(`(()=>{const d=${ss()};const q=d.peds.find(o=>o.dead);if(q&&d.policeOnDeath)d.policeOnDeath(q);})()`);await game(14);
const amb=await D(`${ss()}.cars.filter(c=>c.kind==='ambulance'&&c.siren).length`);console.log('ambulances with sirens',amb);ok(amb>0,'an ambulance is on its way');await shot('ambulance');
console.log('errors',errs.slice(0,8));await b.close();process.exit(errs.length?1:0);
