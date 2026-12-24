// The table games on engines/table/tableGame.js (Liar's Dice, Yahtzee, Deadite Checkers, Kobayashi Maru Chess, Tri-D, Rummy,
// Egyptian Rat Screw): real taps through the opening of each game, then the test bots play it to the result.
// Usage: node tests/tables.mjs [WxH] [id-regex] [solo]   (screenshots table-<id>-<step>.png; run several sizes at the same time)
import {launchBrowser,screenshotPath,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'390x780').split('x').map(Number),RE=new RegExp(process.argv[3]||'.'),solo=process.argv[4]==='solo',tag=`${W}x${H}${solo?'-cpu':''}`;
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
const url=await appURL(),browser=await launchBrowser();
const S=(p,code)=>p.evaluate(c=>{const s=window.ShambConkins.store.session,d=s?.debug,G=d?.G,st=d?.st;return eval(c);},code);
const at=async(p,x,y)=>{const r=await p.evaluate(()=>{const r=document.querySelector('.game-canvas').getBoundingClientRect();return [r.left,r.top];});await p.touchscreen.tap(r[0]+x,r[1]+y);await p.waitForTimeout(110);};
const tap=async(p,id)=>{for(let i=0;i<40;i++){const h=await S(p,`(()=>{const h=d.hits().find(h=>h.id==='${id}'&&h.on!==false);return h&&[h.X+h.w/2,h.Y+h.h/2];})()`);if(h){await at(p,...h);return true;}await p.waitForTimeout(100);}return false;};
const ui=(p,mode,ms=20000)=>p.waitForFunction(m=>{const u=window.ShambConkins.store.session?.debug?.st?.ui;return !!u&&(!m||u.mode===m);},mode,{timeout:ms});
const shot=(p,id,n)=>p.screenshot({path:screenshotPath(`table-${id}-${tag}-${n}.png`)});
// the cards have stopped sliding (a person taps what they see)
const still=p=>p.waitForFunction(()=>[...window.ShambConkins.store.session.debug.cards.values()].every(k=>k.tx===undefined||Math.hypot(k.x-k.tx,k.y-k.ty)<2),null,{timeout:9000}).catch(()=>{});
// what a person does first in each game; returns a line to print
const OPEN={
 'liars-dice':async p=>{await ui(p);const m=await S(p,'st.ui.mode');return 'first choice: '+m;},
 'full-shambyahtzee':async p=>{await ui(p);return 'first choice: '+await S(p,'st.ui.mode');},
 'deadite-checkers':async p=>{await ui(p,'move');const a=await S(p,'(()=>{const m=d.A.moves()[0];return [d.screen(m.from),d.screen(m.to)];})()').catch(()=>null);return a?'board ready':'board ready (no move list hook)';},
 'ten-forward-chess':async p=>{await ui(p,'move');await p.waitForTimeout(500);const [a,b]=await S(p,'[d.screen(52),d.screen(36)]');await at(p,a.x,a.y);await at(p,b.x,b.y);await p.waitForFunction(()=>{const B=window.ShambConkins.store.session.debug.B;return B.of(36)&&!B.of(52);},null,{timeout:9000}).catch(()=>{});check(await S(p,'!!d.B.of(36)&&!d.B.of(52)'),'chess: e2-e4 with two taps');return 'moved';},
 'trek-mini-chess':async p=>{await ui(p,'move');return 'board ready';},
 'goldfinger-rummy':async p=>{await ui(p,'len');await tap(p,'len0');if(!solo){await ui(p,'show');check(await S(p,"(()=>{const h=d.h,c=h.hands[h.turn][0];return d.cards.get(c).tf===0;})()"),'rummy: hands are face down until asked for');await tap(p,'show');}
   if(solo&&await S(p,'d.h.turn')===1)await p.waitForFunction(()=>window.ShambConkins.store.session.debug.h.turn===0,null,{timeout:20000});await ui(p,'draw');const q=await S(p,'({x:d.layout().stock.x,y:d.layout().stock.y})');await at(p,q.x,q.y);await ui(p,'play');const n=await S(p,'d.h.hands[d.h.turn].length');check(n===11,'rummy: tapping the deck draws a card ('+n+')');
   // give the hand a run and lay it down with real taps
   await S(p,"(()=>{const h=d.h,p=h.turn,want=[3,4,5];for(const c of want){for(const l of [h.hands[1-p],h.stock,h.pile])if(l.includes(c)){const i=h.hands[p].findIndex(q=>!want.includes(q)&&q!==h.took);l[l.indexOf(c)]=h.hands[p][i];h.hands[p][i]=c;}}})()");await p.waitForTimeout(150);await still(p);
   for(const c of [3,4,5]){await still(p);const k=await S(p,`(()=>{const k=d.cards.get(${c});return [k.x-k.w*.3,k.y-k.w*.3];})()`);await at(p,...k);}await shot(p,'goldfinger-rummy','picked');await tap(p,'lay');await p.waitForTimeout(500);check(await S(p,'d.h.melds.length')===1,'rummy: 4♠ 5♠ 6♠ laid down with taps');
   await ui(p,'play');await still(p);const c=await S(p,"d.h.hands[d.h.turn].find(c=>d.R.canDiscard(d.h,c))"),k=await S(p,`(()=>{const k=d.cards.get(${c});return [k.x-k.w*.3,k.y-k.w*.3];})()`),t=await S(p,'d.h.turn');await at(p,...k);await at(p,...await S(p,'[d.layout().pile.x,d.layout().pile.y]'));await p.waitForTimeout(300);check(await S(p,'d.h.turn')!==t,'rummy: a card and then the pile throws it away');return 'one turn by hand';},
 'egyptian-rat-screw':async p=>{await ui(p,'mode');await tap(p,'m-classic');await p.waitForFunction(()=>window.ShambConkins.store.session.debug.playing,null,{timeout:12000});await p.waitForFunction(()=>window.ShambConkins.store.session.debug.S.pile.length>=1&&!window.ShambConkins.store.session.debug.S.why,null,{timeout:9000});
   await at(p,W>H*1.12?W*.2:W*.4,H*.72);await p.waitForTimeout(120);const l=await S(p,'d.S.log.filter(e=>e.k!=="flip").map(e=>e.k+e.p)');check(l.some(e=>/0$/.test(e)),'rat screw: a tap on player 1’s side is player 1’s slap ('+l+')');if(!solo){await at(p,W>H*1.12?W*.8:W*.6,H*.3);check(await S(p,'d.slaps.some(q=>q.p===1)'),'rat screw: the other side is player 2’s');}
   await S(p,'d.spec.limit=Math.min(d.spec.limit,d.now+22);0');return 'slapping';}};
await Promise.all(Object.keys(OPEN).filter(id=>RE.test(id)).map(async id=>{const ctx=await browser.newContext({viewport:{width:W,height:H},hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];await p.route(u=>!/localhost|127\.0\.0\.1/.test(u.host),r=>r.abort());p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load|CORS|blocked|Ignored attempt/.test(m.text()))errors.push(m.text().slice(0,300));});
 try{await p.goto(url,{timeout:90000});await p.waitForSelector('.title-screen',{timeout:60000});await p.waitForFunction(()=>!document.getElementById('boot'),null,{timeout:60000});
  await p.evaluate(([id,solo])=>{const S=window.ShambConkins;S.store.profile.settings.casinoTips={};if(solo)S.store.profile.settings.solo={on:true,who:0,level:'normal'};S.requestGame({id,origin:'arcade',solo,quick:true});},[id,solo]);
  await p.waitForFunction(()=>{if(window.ShambConkins.store.session?.debug?.st)return true;const b=[...document.querySelectorAll('#dialog[open] button')].find(b=>!b.disabled&&/^(Start game|START|Play)/i.test(b.textContent.trim()));if(b&&!b.__t){b.__t=1;b.click();}return false;},null,{timeout:20000});
  await ui(p,'front-intro');await p.waitForTimeout(300);await shot(p,id,'intro');check(await tap(p,'front:seat'),`${id}: the welcome card's button`);const note=await OPEN[id](p);await shot(p,id,'play');console.log(`     ${id}: ${note}`);
  await S(p,"st.auto=true;st.fast=true;0");let r=null;const t0=Date.now();while(!r&&Date.now()-t0<75000){r=await p.evaluate(()=>{const d=document.getElementById('dialog');return d.open&&!window.ShambConkins.store.session?d.innerText.replace(/\s+/g,' ').slice(0,120):null;});await p.waitForTimeout(250);}
  check(!!r,`${id} ${tag}: played to the result (${r||'stuck'})`);}catch(e){check(false,`${id} ${tag}: ${e.message.slice(0,260)}`);await shot(p,id,'error').catch(()=>{});}
 check(!errors.length,`${id} ${tag}: no page errors ${errors.slice(0,2).join(' | ')}`);await ctx.close();}));
await browser.close();console.log(bad?`\n${bad} FAILED`:'\nTABLES OK');process.exit(bad?1:0);
