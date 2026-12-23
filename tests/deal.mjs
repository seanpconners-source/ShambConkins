// Deal or No Deal (engines/dealOrNoDeal.js), the whole show to the result card with real taps: cases tapped on the steps, the red
// button and its glass lid, keep/swap. Usage: node tests/deal.mjs [WxH] [2p|vs|alone|board] [deal|nodeal]   (SHAMB_URL = a
// served --pwa build; REAL=1 = real speed). Screenshots: deal-<shot>-<size>.png
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
const [w,h]=(process.argv[2]||'390x780').split('x').map(Number),mode=process.argv[3]||'2p',style=process.argv[4]||(mode==='2p'?'mix':'nodeal'),tag=`${w}x${h}`;
const browser=await launchBrowser(),page=await (await browser.newContext({viewport:{width:w,height:h},serviceWorkers:'block'})).newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load|CORS|429/.test(m.text()))errors.push(m.text());});
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
await page.goto(await appURL(),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:60000});await page.waitForFunction(()=>!document.getElementById('boot'));
await page.evaluate(([m,real])=>{globalThis.__dealFast=real?1:3;const s=window.ShambConkins.store.profile.settings;s.solo={...(s.solo||{}),on:m==='vs'||m==='alone'};
 window.ShambConkins.requestGame({id:'deal-or-no-deal',origin:'arcade',quick:true,solo:m==='vs'||m==='alone'||undefined,...(m==='alone'?{alone:true,guide:{from:'guide'}}:m==='vs'?{alone:false,guide:{from:'guide'}}:{})});},[mode,!!process.env.REAL]);
await page.waitForFunction(()=>{const S=window.ShambConkins.store;if(S.session?.debug)return true;const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Start game|Vs CPU|START)/i.test(b.textContent.trim()));b?.click();return false;},null,{timeout:30000,polling:300});
const shots=new Set(),did={pick:0,decide:0,ask:0},snap=new Set();let last=[],offers=[],small=1e9,maxCases=0,wrong=new Set(),missed=[],litShot=false;const twice=[];const t0=Date.now();
while(Date.now()-t0<900000){
 const r=await page.evaluate(()=>{const s=window.ShambConkins.store.session,d=s?.debug;if(s?.game.id!=='deal-or-no-deal')return {gone:true};if(!d?.st)return {load:true};document.querySelector('.pass-overlay [data-ready]')?.click();
  const c=document.querySelector('.game-canvas').getBoundingClientRect(),k=c.width/s.W,m=b=>b&&{n:b.n,x:c.left+b.x*k,y:c.top+b.y*k,w:b.w*k,h:b.h*k,face:b.mh&&{x:c.left+b.cx*k,y:c.top+(b.fy-b.mh*.91)*k}},st=d.st;
  // every case on the steps: its middle, its corners and the woman's face must all answer to that case
  const wrong=[];if(d.waiting==='pick')for(const b of d.hits)for(const [q,x,y] of [['case',b.x+b.w/2,b.y+b.h/2],['left edge',b.x+3,b.y+b.h/2],['right edge',b.x+b.w-3,b.y+b.h/2],['top',b.x+b.w/2,b.y+3],['bottom',b.x+b.w/2,b.y+b.h-3],['face',b.cx,b.fy-b.mh*.91],['chest',b.cx,b.fy-b.mh*.76]]){const got=d.caseAt(x,y);if(got!==b.n)wrong.push(`${b.n} ${q} -> ${got}`);}
  return {wrong,last:d.lastPick,shot:st.shot,wait:d.waiting,ready:d.ready,hits:d.hits.map(m),btn:d.btn&&{deal:m(d.btn.deal),no:m(d.btn.no)},offer:st.offer,round:st.round,left:st.left.length,who:st.c.i,open:!!st.reveal,res:d.P.map(c=>({name:c.name,won:c.won,own:c.own,had:c.had,deal:c.deal}))};});
 if(r.gone)break;if(r.load){await page.waitForTimeout(150);continue;}last=r.res;if(r.shot)shots.add(r.shot);
 const key=r.shot+(r.shot==='stairs'&&r.left<15?'-late':'')+(r.shot==='model'&&r.open?'-open':'');
 if(r.shot&&!snap.has(key)&&(r.shot!=='stairs'||r.wait==='pick')&&(r.shot!=='decision'||r.wait==='decide')){snap.add(key);await page.waitForTimeout(r.wait?450:250);await page.screenshot({path:screenshotPath(`deal-${key}-${tag}.png`)});continue;}
 if(r.wait&&r.wait!=='ask'&&!r.ready){await page.waitForTimeout(120);continue;}
 if(r.wait==='pick'){maxCases=Math.max(maxCases,r.hits.length);const b=r.hits[Math.floor(Math.random()*r.hits.length)];small=Math.min(small,b.w,b.h);r.wrong.forEach(q=>wrong.add(q));
  const at=did.pick%2?b.face:{x:b.x+b.w/2,y:b.y+b.h/2};
  // the first tap only lights a case up; another case takes the light over; the second tap on the lit one picks it
  const S=()=>page.evaluate(()=>{const d=window.ShambConkins.store.session?.debug;return {sel:d?.st?.sel,wait:d?.waiting,last:d?.lastPick};});
  if(did.pick%3===0&&r.hits.length>1){const o=r.hits.find(q=>q.n!==b.n);await page.mouse.click(o.x+o.w/2,o.y+o.h/2);const a=await S();if(a.sel!==o.n||a.wait!=='pick'||a.last===o.n&&r.last!==o.n)twice.push(`first tap on ${o.n}: ${JSON.stringify(a)}`);}
  await page.mouse.click(at.x,at.y);{const a=await S();if(a.sel!==b.n||a.wait!=='pick')twice.push(`light on ${b.n}: ${JSON.stringify(a)}`);if(!litShot){litShot=true;await page.waitForTimeout(200);await page.screenshot({path:screenshotPath(`deal-lit-${tag}.png`)});}}
  await page.waitForTimeout(260);await page.mouse.click(at.x,at.y);const got=await page.evaluate(()=>window.ShambConkins.store.session?.debug?.lastPick);if(got!==b.n)missed.push(`${b.n} -> ${got}`);did.pick++;}
 else if(r.wait==='decide'){offers.push(r.offer);const yes=style==='deal'?r.round>=2:style==='mix'?r.who===1&&r.round>=4:false,b=yes?r.btn.deal:r.btn.no;await page.mouse.click(b.x+b.w/2,b.y+b.h/2);did.decide++;}
 else if(r.wait==='ask'){await page.locator('.dl-bar button').nth(Math.random()<.5?0:1).click();did.ask++;}
 else if(!process.env.REAL)await page.evaluate(()=>window.ShambConkins.store.session?.debug?.skip());
 await page.waitForTimeout(90);}
check(!twice.length,'one tap lights a case, the light moves, the second tap picks '+twice.slice(0,4).join(' | '));
const end=await page.evaluate(()=>document.getElementById('dialog').innerText?.slice(0,400)||'');
await page.waitForTimeout(1500);console.log('  results:',JSON.stringify(last));
check(last.every(c=>c.won>0&&c.own>=1&&(c.deal||c.won===c.had)),'every contestant went home with their deal or their case');
check(await page.evaluate(()=>window.ShambConkins.store.session?.game.id==='game-show-guide')||/new face|joins|play again|arcade/i.test(end),'back at the TV guide (or a new character first): '+end.replace(/\s+/g,' ').slice(0,220));
if(mode==='alone')check(last.length===1,'alone = one contestant');
check(!wrong.size,'every case, face and chest answers to its own number '+[...wrong].slice(0,6).join(', '));check(!missed.length,'every real tap picked the case it was on '+missed.slice(0,6).join(', '));
check(maxCases===26,'26 cases to choose from');check(small>=(h<480?12:24),'smallest metal case '+Math.round(small)+' px (the model holding it can be tapped too)');
for(const n of ['title','wide','host','stairs','center','con','model','bench','booth','offer','decision','own','win','crowd'])check(shots.has(n),'the show used the '+n+' shot');
check(did.pick>=8&&did.decide>=3,`taps: ${JSON.stringify(did)}`);console.log('  offers:',offers.join(' '),' time',Math.round((Date.now()-t0)/1000)+'s');
check(!errors.length,'no page errors '+[...new Set(errors)].slice(0,3).join(' | '));
await browser.close();console.log(bad?`${bad} problem(s)`:'DEAL OR NO DEAL OK');process.exit(bad?1:0);
