// Shambtal Kombat (engines/shambFighter.js) alone on THE LADDER: the rival has its own brain (owner, Dec 24: "whatever I pressed they both did").
// Hands off = the rival comes over and hits; PUNCH held on the real button = only player 1 swings; both faces are pictures, not stand-ins.
// Usage: node tests/shamb-fighter.mjs [WxH]    (SHAMB_URL = a served --pwa build); screenshots: sk-*.png
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
const [w,h]=(process.argv[2]||'752x835').split('x').map(Number),tag=`${w}x${h}`,browser=await launchBrowser(),page=await (await browser.newContext({viewport:{width:w,height:h}})).newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
await page.goto(await appURL(),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:60000});await page.waitForFunction(()=>!document.getElementById('boot'));
await page.evaluate(()=>{window.ShambConkins.requestGame({id:'shamb-fighter',origin:'arcade',quick:true,solo:true});});
// menus: THE LADDER, then FIGHT (the game's own buttons, by id), then the cards run out by themselves
const until=async(fn,ms=90000)=>{const t=Date.now();while(Date.now()-t<ms){const v=await page.evaluate(fn);if(v)return v;await page.waitForTimeout(150);}return null;};
const inFight=await until(()=>{const s=window.ShambConkins.store.session,d=s?.debug;document.querySelector('.pass-overlay [data-ready]')?.click();[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Start game|START|Play)/i.test(b.textContent.trim()))?.click();if(!d)return false;
 const st=d.driver?.state;if(st&&st.ph==='fight')return true;const G=d.G||d.kit;const hit=(G?.hits||[]).find(q=>q.id==='ladder'||q.id==='ok');if(hit&&G.scene?.act)G.scene.act(hit.id);return false;});
check(!!inFight,'THE LADDER leads to a fight');
const look=()=>page.evaluate(()=>{const s=window.ShambConkins.store.session.debug.driver.state;return {ph:s.ph,f:s.f.map(q=>({x:q.x,st:q.st,mv:q.mv,hp:q.hp,aid:q.aid}))};});
// 1: hands off
{const a=await look();let foe=0,me=0,hurt=0,last=null;const t=Date.now();while(Date.now()-t<22000){const q=await look();if(q.ph!=='fight')break;if(last){if(q.f[1].x!==last.f[1].x||q.f[1].st==='mv')foe++;if(q.f[0].st==='mv'||q.f[0].st==='walk'||q.f[0].st==='jump')me++;}if(q.f[0].hp<a.f[0].hp)hurt=1;last=q;if(foe>12&&hurt)break;await page.waitForTimeout(90);}
 check(foe>5,`the rival moves by itself (${foe} looks)`);check(me===0,'player 1 stands still with nobody on the buttons');check(!!hurt,'the rival lands a hit');await page.screenshot({path:screenshotPath(`sk-idle-${tag}.png`)});}
// 2: PUNCH on the real button, over and over: the rival must not punch in step
{await until(()=>window.ShambConkins.store.session.debug.driver.state.ph==='fight',30000);let mine=0,same=0,n=0;const t=Date.now();while(Date.now()-t<9000){await page.keyboard.down('f');await page.waitForTimeout(60);await page.keyboard.up('f');const q=await look();if(q.ph!=='fight')break;n++;const a=q.f[0].st==='mv'&&/^p/.test(q.f[0].mv),b=q.f[1].st==='mv'&&/^p/.test(q.f[1].mv);if(a)mine++;if(a&&b)same++;}
 check(mine>=3,`PUNCH punches (${mine} of ${n} looks)`);check(same<=Math.max(2,mine*.5),`the rival isn't copying the buttons (${same} together)`);await page.screenshot({path:screenshotPath(`sk-punch-${tag}.png`)});}
check(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));await browser.close();console.log(bad?`${bad} problem(s)`:'SHAMBTAL KOMBAT OK');process.exit(bad?1:0);
