// Family Squabble (engines/familySquabble.js), the whole show to the result card, played by a person: buzzing in with real taps, typing
// answers in the box (good ones, typos, misses, a pass), play/pass, the steal, the Quick Five with the keyboard.
// Usage: node tests/squabble.mjs [WxH] [alone|vs|2p|board]   (SHAMB_URL=http://localhost:8123/ for a --pwa build); screenshots: sq-*.png
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
const [w,h]=(process.argv[2]||'390x780').split('x').map(Number),tag=`${w}x${h}`,mode=process.argv[3]||'alone';
const browser=await launchBrowser(),page=await (await browser.newContext({viewport:{width:w,height:h},serviceWorkers:'block'})).newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load|CORS|429|404/.test(m.text()))errors.push(m.text().slice(0,200));});
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
await page.goto(await appURL(),{timeout:180000});await page.waitForSelector('.title-screen',{timeout:60000});await page.waitForFunction(()=>!document.getElementById('boot'));
await page.evaluate(m=>{globalThis.__sqFast=4;if(m==='board')globalThis.__sqQuick=1;globalThis.__cmForce='promo-wof';const S=window.ShambConkins,o=S.store.profile.settings;o.solo={...(o.solo||{}),on:m!=='2p'&&m!=='board'};
 S.requestGame({id:'family-squabble',origin:'arcade',quick:true,solo:(m!=='2p'&&m!=='board')||undefined,...(m==='alone'?{alone:true,guide:{from:'guide'}}:m==='vs'?{alone:false,guide:{from:'guide'}}:{})});},mode);
await page.waitForFunction(()=>{if(window.ShambConkins.store.session?.debug?.T)return true;const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Start game|Vs CPU)/.test(b.textContent.trim()));b?.click();document.querySelector('.pass-overlay [data-ready]')?.click();return false;},null,{timeout:40000,polling:200});
const n=await page.evaluate(()=>{const d=window.ShambConkins.store.session.debug;return {fams:d.T.map(t=>t.m.map(m=>`${m.name}${m.rel?' ('+m.rel+')':''}`)),human:d.T.map(t=>t.human)};});
console.log('  families:',JSON.stringify(n.fams));check(n.fams.every(f=>f.length===5)&&new Set(n.fams.flat()).size===10,'two families of five, nobody twice');check(n.human.join()===(mode==='2p'||mode==='board'?'true,true':'true,false'),'who plays: '+n.human);
const shots=new Set(),did={},snap=new Set(),inc=k=>did[k]=(did[k]||0)+1;let maxScore=0,overlap='',end='';const t0=Date.now();
while(Date.now()-t0<420000){
 const r=await page.evaluate(()=>{const s=window.ShambConkins.store.session,d=s?.debug;if(!d?.T)return {gone:true};const st=d.st;return {shot:st.shot,wait:d.waiting,strikes:st.strikes,open:st.open.size,scores:d.T.map(t=>t.score),cash:d.T.map(t=>t.cash),total:st.total,q:st.q&&{a:st.q.a.map(a=>a.say),open:[...st.open]},five:st.shot==='quick'};});
 if(r.gone)break;shots.add(r.shot);maxScore=Math.max(maxScore,...r.scores);
 const key=r.shot+(r.wait?'-'+r.wait:'');if(!snap.has(key)){snap.add(key);await page.waitForTimeout(200);await page.screenshot({path:screenshotPath(`sq-${key}-${tag}.png`)});}
 if(r.wait==='buzz'){inc('buzz');await page.waitForTimeout(250);await page.mouse.click(w*((mode==='2p'||mode==='board')&&Math.random()<.5?.8:.2),h*.7);await page.waitForTimeout(120);continue;}
 if(r.wait==='type'){const box=page.locator('.sq-ask input');const bb=await page.locator('.sq-ask').boundingBox();if(bb&&(bb.x<0||bb.y<0||bb.x+bb.width>w+1||bb.y+bb.height>h*.62))overlap=JSON.stringify(bb);
  const txt=await page.evaluate(([mis,rnd])=>{const d=window.ShambConkins.store.session?.debug;if(!d)return '';const st=d.st;if(st.shot==='quick'){const q=d.fives.find(q=>q.q===document.querySelector('.sq-ask .qt')?.textContent);return rnd<.1?'banana phone':q.a[rnd<.6?0:1].say;}const left=st.q.a.map((a,i)=>i).filter(i=>!st.open.has(i));return mis||!left.length?'banana phone':st.q.a[left[Math.floor(rnd*left.length)]].say;},[Math.random()<.3,Math.random()]);
  try{if(Math.random()<.05){await page.locator('.sq-ask [data-pass]').click({timeout:1500});inc('pass');}else{await box.fill(txt,{timeout:1500});await page.keyboard.press('Enter');inc(r.five?'five':'type');}}catch{}await page.waitForTimeout(100);continue;}
 if(r.wait==='ask'){try{await page.locator('.sq-bar button').first().click({timeout:1500});inc('choice');}catch{}continue;}
 await page.evaluate(()=>window.ShambConkins.store.session?.debug?.skip?.());await page.waitForTimeout(90);}
end=await page.evaluate(()=>(document.getElementById('dialog')?.innerText||'')+' '+(document.querySelector('.toast')?.innerText||''));
console.log('  shots:',[...shots].join(' '),' did:',JSON.stringify(did),' best score:',maxScore,' secs:',Math.round((Date.now()-t0)/1000));console.log('  end:',end.replace(/\s+/g,' ').slice(0,160));
check(Date.now()-t0<420000,'the show came to its end');for(const k of mode==='board'?['family','member','faceoff','board']:['title','portrait','wide','host','crowd','family','member','faceoff','board','win'])check(shots.has(k)||(k==='win'&&!did.five),`the ${k} shot was used`);
for(const k of ['buzz','type'])check(did[k]>0,`a person: ${k}`);check(maxScore>0,'somebody scored');check(!overlap,'the answer box stays on the screen, above the keyboard '+overlap);check(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
await browser.close();console.log(bad?`${bad} problem(s)`:'SQUABBLE OK');process.exit(bad?1:0);
