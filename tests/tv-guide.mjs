// The Game Show Channel (owner, Dec 23): one tap on a show starts it (1 player = always on your own among the show's own contestants: no CPU player 2, no question), and
// leaving or finishing a show goes straight back to the TV guide, no result card or title screen in between.
// Usage: node tests/tv-guide.mjs [WxH]   (SHAMB_URL=...)
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
const [w,h]=(process.argv[2]||'390x780').split('x').map(Number);const browser=await launchBrowser(),page=await (await browser.newContext({viewport:{width:w,height:h}})).newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
await page.goto(await appURL(),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:60000});await page.waitForFunction(()=>!document.getElementById('boot'));
const S=f=>page.waitForFunction(f,null,{timeout:20000,polling:100}).then(()=>true,()=>false);
const guide=()=>S(()=>{const s=window.ShambConkins.store.session;return s?.debug?.guide&&s.debug.phase==='guide'&&s.debug.hits.length>0&&!document.getElementById('dialog').open;});
// a real tap on a listing (it scrolls: wait until it's well inside the screen)
async function tap(pick){for(let k=0;k<200;k++){const p=await page.evaluate(q=>{const D=window.ShambConkins.store.session?.debug;if(!D?.hits)return null;const h=D.hits.filter(h=>h.pick===q&&h.w<700).find(h=>h.y>330&&h.y+h.h<520);const sc=D.screen,b=document.getElementById('game-canvas').getBoundingClientRect();return h&&[b.x+sc.x+(h.x+h.w/2)/720*sc.w,b.y+sc.y+(h.y+h.h/2)/540*sc.h];},pick);if(p){await page.mouse.click(...p);return true;}await page.waitForTimeout(150);}return false;}
for(const solo of [true,false]){const who=solo?'1 player':'2 players';
 await page.evaluate(on=>{window.ShambConkins.store.profile.settings.solo={on,who:0,level:'normal'};window.ShambConkins.requestGame({id:'game-show-guide',origin:'arcade',solo:on,quick:true});},solo);
 check(await guide(),who+': the TV guide opens');
 for(const [pick,id,end] of [['wheel','wheel-of-fortune','exit'],['deal','deal-or-no-deal','finish'],['buff','little-buff-boys','finish'],['dv','mega-money-quiz','finish'],['squabble','family-squabble','exit'],['wm','trivia-hardcore','finish']]){
  check(await tap(pick),`${who}: a tap on ${id}`);await page.waitForTimeout(300);
  check(await page.evaluate(()=>window.ShambConkins.store.session?.debug?.phase!=='pick'),`${who}: no PLAY ALONE / VS CPU question`);
  await page.waitForFunction(i=>{return window.ShambConkins.store.session?.game.id===i;},id,{timeout:20000}).catch(()=>{});
  const st=await page.evaluate(()=>{const s=window.ShambConkins.store.session;return s&&{id:s.game.id,kind:s.solo?.kind,alone:s.solo?.alone,n:s.players.length,names:s.players.map(p=>p.name).join('+'),dlg:document.getElementById('dialog').open||!!document.querySelector('.pass-overlay')};});
  check(st?.id===id&&!st.dlg&&(solo?st.alone&&st.kind!=='cpu'&&!/\(CPU\)/.test(st.names):st.n===2),`${who}: ${id} starts right away${solo?' on your own':''} ${JSON.stringify(st)}`);await page.waitForTimeout(pick==='buff'?5200:1200);check(await page.evaluate(()=>!document.querySelector('.pass-overlay')),`${who}: no card before ${id}`);
  if(end==='exit'){await page.evaluate(()=>document.querySelector('#game-layer [data-action="exit-game"]').click());await S(()=>document.getElementById('dialog').open);await page.screenshot({path:screenshotPath(`tv-leave-${w}x${h}.png`)});await page.evaluate(()=>[...document.querySelectorAll('#dialog button')].find(b=>/Leave the show/.test(b.textContent)&&b.offsetParent)?.click());}
  else await page.evaluate(()=>window.ShambConkins.store.session.finish([1200,300],'test'));
  // a new character may join first: that card stays
  await page.waitForTimeout(600);await page.evaluate(()=>{const d=document.getElementById('dialog');globalThis.__dlg=d.open?d.innerText.slice(0,120):'';if(d.open&&/unlock|joins|new character|roster/i.test(d.innerText))[...d.querySelectorAll('button')].filter(b=>b.offsetParent).pop()?.click();});
  check(await guide(),`${who}: ${end==='exit'?'leaving':'the end of'} ${id} goes back to the TV guide ${await page.evaluate(()=>globalThis.__dlg.replace(/\s+/g,' '))}`);}
 // THE PRICE IS RIGHT: PICK A GAME: a finished pricing game goes back to its own menu of games, Exit there to the guide
 if(solo){await page.evaluate(()=>window.ShambConkins.store.session.debug.tune('menu'));check(await S(()=>window.ShambConkins.store.session?.debug?.menu&&window.ShambConkins.store.session.solo?.alone&&window.ShambConkins.store.session.players.length===1),who+': channel 3 opens the menu of pricing games, on your own');
  await page.evaluate(()=>{globalThis.__was=window.ShambConkins.store.session;window.ShambConkins.store.session.finish([500,200],'test');});await page.waitForTimeout(600);await page.evaluate(()=>{const d=document.getElementById('dialog');if(d.open)[...d.querySelectorAll('button')].filter(b=>b.offsetParent).pop()?.click();});
  check(await S(()=>{const s=window.ShambConkins.store.session;return s&&s!==globalThis.__was&&s.debug?.menu&&!document.getElementById('dialog').open;}),who+': a finished pricing game goes back to that menu');
  await page.evaluate(()=>document.querySelector('#game-layer [data-action="exit-game"]').click());await S(()=>document.getElementById('dialog').open);await page.evaluate(()=>[...document.querySelectorAll('#dialog button')].find(b=>/Leave the show/.test(b.textContent)&&b.offsetParent)?.click());check(await guide(),who+': Exit there goes to the guide');}
 await page.screenshot({path:screenshotPath(`tv-back-${solo?1:2}-${w}x${h}.png`)});
 await page.evaluate(()=>document.querySelector('#game-layer [data-action="exit-game"]').click());await S(()=>document.getElementById('dialog').open);await page.evaluate(()=>[...document.querySelectorAll('#dialog button')].find(b=>/End challenge/.test(b.textContent)&&b.offsetParent)?.click());
 check(await S(()=>!window.ShambConkins.store.session&&!!document.querySelector('.arcade-console')&&!document.getElementById('dialog').open),who+': Exit on the guide goes to the Arcade');}
check(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));await browser.close();console.log(bad?`${bad} problem(s)`:'TV GUIDE OK');process.exit(bad?1:0);
