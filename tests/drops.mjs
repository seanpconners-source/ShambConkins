// Timed drops (src/drops.js + cloudflare/worker.js /gifts/<id>; owner, Dec 24: Derrick). Needs a fresh local Worker
// (`npx --yes wrangler@3 dev --local --port 8787 --persist-to <empty dir>` in cloudflare/) and a build in dist/pwa. Checks: a phone
// with the starting names gets nothing and doesn't start the window; the owner's phone gets Derrick and starts it, once;
// then every phone that opens gets him, once; offline the owner still gets him and the site hears later; after the window
// nobody new gets him; a private build (no site) never asks.
import {chromium,browserLaunchOptions,appURL} from './lib.mjs';
const URL0=await appURL(),API=process.env.API||'http://localhost:8787',HOST=API.replace(/^http/,'ws');
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
const get=()=>fetch(API+'/gifts/derrick').then(r=>r.json());
const browser=await chromium.launch(browserLaunchOptions());
const errors=[];
// opens the game on a new phone. o: {owner} = dev mode on, {site:false} = no site set, {down} = the site can't be reached, {over} = window over
async function phone(o={}){const ctx=await browser.newContext({viewport:{width:390,height:780}}),calls=[];
 const st={down:!!o.down};
 await ctx.route('**/gifts/derrick',async r=>{calls.push(r.request().method());if(st.down)return r.abort();
  if(o.over)return r.fulfill({json:{start:1,until:2,open:false},headers:{'Access-Control-Allow-Origin':'*'}});return r.continue();});
 await ctx.addInitScript(({h,owner})=>{try{if(h)localStorage.setItem('sc-net-host',h);if(owner)localStorage.setItem('sc-mw-v1','{}');}catch{}},{h:o.site===false?null:HOST,owner:!!o.owner});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 const p={page,ctx,calls,st,open:async()=>{await page.goto(URL0);await page.waitForSelector('.title-screen',{timeout:120000});await page.waitForTimeout(2500);},
  dialog:()=>page.evaluate(()=>document.querySelector('#dialog[open]')?.innerText||''),
  has:()=>page.evaluate(()=>{const q=window.ShambConkins.store.profile;return {in:q.shared.includes('derrick'),st:q.gifts?.['drop-derrick']||null,saved:JSON.parse(localStorage.getItem('shambconkins-profile-v20')||'{}').shared?.includes('derrick')||false};}),
  close:()=>ctx.close()};
 await p.open();return p;}
const shot=async(p,n)=>{if(process.env.SHAMB_SHOTS_DIR)await p.page.screenshot({path:`${process.env.SHAMB_SHOTS_DIR}/drops-${n}.png`});};
check((await get()).start===null,'the window has not started (a fresh Worker)');
const early=await phone();let h=await early.has();
check(!h.in&&h.st===null&&!(await early.dialog())&&early.calls.join()==='GET','a new phone with the starting names: nothing, and it only asks');
check((await get()).start===null,'and it did not start the window');
const priv=await phone({owner:true,site:false});h=await priv.has();check(!h.in&&!priv.calls.length,'a private build never asks the site');await priv.close();
// the owner's phone, first with no connection
const off=await phone({owner:true,down:true});h=await off.has();
check(h.in&&h.saved&&h.st==='given'&&/as soon as this phone is online/.test(await off.dialog()),'owner offline: Derrick joins, the 24 hours wait');
check((await get()).start===null,'the site has not heard yet');
off.st.down=false;await off.open();h=await off.has();const w=await get();
check(h.in&&h.st==='done'&&w.open===true&&w.until-w.start===24*3600000,'back online: the 24 hours start');await off.close();
// a second owner opening does not move it
const own=await phone({owner:true});h=await own.has();const t=await own.dialog();
check(h.in&&h.st==='done'&&/Derrick is in the game/.test(t)&&/Everyone who opens ShambConkins before/.test(t),'owner online: "'+t.replace(/\s+/g,' ').slice(0,170)+'"');await shot(own,'owner');
check((await get()).start===w.start,'the window starts once and never moves');
await own.page.click('#dialog[open] button:has-text("Show me")');await own.page.waitForSelector('.unlock-card');await own.page.waitForTimeout(900);await shot(own,'card');
check(/Derrick/.test(await own.dialog()),'the unlock card shows him');await own.close();
// the phone from before opens again: now it gets him, and only once
await early.open();h=await early.has();check(h.in&&h.saved&&h.st==='done'&&/right time/.test(await early.dialog()),'inside the 24 hours a phone that opens gets Derrick');await shot(early,'guest');
const n=early.calls.length;await early.open();check(!(await early.dialog())&&early.calls.length===n,'only once; it does not ask again');
check((await early.page.evaluate(()=>window.ShambConkins.store.profile.shared.filter(c=>c==='derrick').length))===1,'and he stays');
await early.page.evaluate(()=>document.querySelector('[data-action="players"]').click());await early.page.waitForTimeout(1200);
check(await early.page.evaluate(()=>!!document.querySelector('[data-id="derrick"]')),'he can be picked on Characters');await early.page.evaluate(()=>document.querySelector('[data-id="derrick"]').click());await early.page.waitForTimeout(1200);await shot(early,'pick');await early.close();
const late=await phone({over:true});h=await late.has();check(!h.in&&h.st==='done'&&!(await late.dialog()),'after the 24 hours: nothing, and it stops asking');await late.close();
check((await fetch(API+'/gifts/nobody')).status===404,'an unknown drop is a 404');
check((await fetch(API+'/scores/plinko-show').then(r=>r.json())).top instanceof Array,'the score tables still answer');
check(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
await browser.close();console.log(bad?`${bad} problem(s)`:'drops OK');process.exit(bad?1:0);
