// Who Wants to Be a Millionaire (engines/millionaire.js), the whole show 2P: the open, Fastest Finger (P1 gets it right
// fastest), the walk-on + family + chat, P1 climbs past the first safe haven (a commercial break on the way), uses all three
// lifelines, answers wrong and drops to $1,000, the check; Fastest Finger again (P2), P2 takes one question and walks away
// with $100; the sign-off; the higher bank wins. Scenes are hurried along (a tap skips them).
// Usage: node tests/millionaire.mjs [WxH]   (SHAMB_URL=http://localhost:8123/ for a --pwa build); screenshots: wm-*.png
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
const [w,h]=(process.argv[2]||'390x780').split('x').map(Number),tag=`${w}x${h}`;
const browser=await launchBrowser(),page=await (await browser.newContext({viewport:{width:w,height:h}})).newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
await page.goto((await appURL()),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:60000});await page.waitForFunction(()=>!document.getElementById('boot'));
const D=fn=>page.evaluate(fn);const shots=new Set();
// drive the show until a question is up: tap through pass cards, answer Fastest Finger (ok = right order), hurry the scenes
async function toQuestion(ffOk=[true,false],max=180000){const t0=Date.now();let ffN=0;
 while(Date.now()-t0<max){const st=await D(()=>{const s=window.ShambConkins.store.session,d=s?.debug;if(!d)return {gone:true};
   const rd=document.querySelector('.pass-overlay [data-ready]');if(rd){rd.click();return {pass:true};}
   if(document.querySelector('.wm-ff'))return {ff:true};if(d.st.phase==='ask'&&!document.querySelector('.wm-ui.hide'))return {ask:true,shot:d.shot};d.hurry();return {shot:d.shot};});
  if(st.gone)return false;if(st.shot)shots.add(st.shot);if(st.ask)return true;
  if(st.ff){await page.waitForTimeout(150);if(ffN===0)await page.screenshot({path:screenshotPath(`wm-ff-${tag}.png`)});await page.evaluate(ok=>window.ShambConkins.store.session.debug.answerFF(ok),ffOk[ffN++%ffOk.length]);}
  await page.waitForTimeout(120);}
 return false;}
await D(()=>{window.ShambConkins.requestGame({id:'trivia-hardcore',origin:'arcade',quick:true});});
await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.offsetParent&&(b.textContent.trim()==='Start game'||b.matches('.pass-overlay [data-ready]'))),null,{timeout:20000});
await D(()=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Start game')?.click());
check(await toQuestion([true,false]),'the open + Fastest Finger + walk-on lead to question 1');
console.log('  ff:',JSON.stringify(await D(()=>window.ShambConkins.store.session.debug.ff)));check((await D(()=>window.ShambConkins.store.session.debug.st.player))===0,'P1 won Fastest Finger and sits in the hot seat');
for(let r=0;r<6;r++){if(r)check(await toQuestion(),'question '+(r+1)+' comes up');
 if(r===0){check((await D(()=>document.querySelectorAll('.wm-a').length))===4,'four answers');check((await D(()=>document.querySelectorAll('.wm-tree li').length))===15,'a 15-rung ladder');await page.screenshot({path:screenshotPath(`wm-q1-${tag}.png`)});}
 await D(()=>window.ShambConkins.store.session.debug.answerRight());await page.waitForTimeout(300);}
check(await toQuestion(),'question 7 comes up (after the $1,000 safe haven and a commercial break)');
check((await D(()=>window.ShambConkins.store.session.debug.scores[0]))===2000,'six right answers show $2,000');
// the three lifelines on question 7
await page.click('[data-life="fifty"]');await toQuestion();check((await D(()=>document.querySelectorAll('.wm-a.gone').length))===2,'50:50 takes away two answers');
check(await D(()=>{const q=window.ShambConkins.store.session.debug.st;return !q.gone.has(q.q.correct);}),'50:50 never removes the right answer');
await page.click('[data-life="aud"]');await page.waitForTimeout(400);await page.screenshot({path:screenshotPath(`wm-audience-${tag}.png`)});await toQuestion();
check((await D(()=>document.querySelectorAll('.wm-aud div').length))===4,'Ask the Audience shows a bar per answer');
await page.click('[data-life="tel"]');await page.waitForTimeout(600);await D(()=>window.ShambConkins.store.session.debug.hurry());await page.waitForTimeout(500);await page.screenshot({path:screenshotPath(`wm-phone-${tag}.png`)});
await toQuestion();check((await D(()=>/sure it/.test(document.querySelector('.wm-host').textContent))),'Phone a Friend gives an answer');
check((await D(()=>document.querySelectorAll('[data-life]:disabled').length))===3,'each lifeline works once');
const over=await D(()=>{const pills=document.querySelector('.game-actions')?.getBoundingClientRect(),tree=document.querySelector('.wm-tree').getBoundingClientRect(),top=document.querySelector('.wm-top').getBoundingClientRect(),q=document.querySelector('.wm-q').getBoundingClientRect();
 return {sideways:document.documentElement.scrollWidth>innerWidth+1,off:q.bottom>innerHeight+1,under:!!pills&&pills.bottom>top.top+2&&pills.left<top.right,row:tree.height/15,chip:!!document.querySelector('.wm-chip')?.offsetParent};});
check(!over.sideways&&!over.off,'the screen fits '+tag+' '+JSON.stringify(over));if(over.row)check(over.row>=13,'ladder rows are readable '+Math.round(over.row)+' px');else check(over.chip,'upright phone: the money tree steps aside for the question and the Q# / money chip shows');
// wrong answer: back to the last safe haven
await D(()=>{const S=window.ShambConkins.store.session.debug.st,w=S.order.find(i=>i!==S.q.correct&&!S.gone.has(i));document.querySelector(`[data-a="${w}"]`).click();});
await page.waitForTimeout(100);check((await D(()=>/final answer/.test(document.querySelector('.wm-host').textContent))),'the host asks "is that your final answer?"');await page.screenshot({path:screenshotPath(`wm-final-${tag}.png`)});
await page.click('[data-final]');
// P2: Fastest Finger again (P1 sits it out), one question, walks away
check(await toQuestion([true]),'P2 wins the next Fastest Finger and gets to question 1');
check((await D(()=>window.ShambConkins.store.session.debug.scores[0]))===1000,'a wrong answer on question 7 dropped P1 to $1,000');
check((await D(()=>window.ShambConkins.store.session.debug.st.player))===1,'P2 is in the hot seat');
await D(()=>window.ShambConkins.store.session.debug.answerRight());await toQuestion();await page.click('[data-walk]');
const t0=Date.now();while(Date.now()-t0<90000){const done=await D(()=>{const s=window.ShambConkins.store.session;if(!s||document.getElementById('dialog').open)return true;s.debug?.hurry?.();return false;});if(done)break;await page.waitForTimeout(150);}
const end=await D(()=>document.getElementById('dialog').innerText?.slice(0,300)||'');check(/1,000|1000/.test(end)&&/100/.test(end),'the result card shows both banks: '+end.replace(/\s+/g,' ').slice(0,120));
for(const n of ['crane','ff','two','con','regis','family','audience','chart','phone','ad','check'])check(shots.has(n),'the show used the '+n+' shot');console.log('  shots:',[...shots].join(' '));
check(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
await browser.close();console.log(bad?`${bad} problem(s)`:'MILLIONAIRE OK');process.exit(bad?1:0);
