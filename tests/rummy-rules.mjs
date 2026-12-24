// Rummy's rules in Node (src/engines/rummyRules.js): what counts as a set or run, laying down, adding on, the take-and-throw-back
// ban, going out, a blocked deck, and 400 CPU-vs-CPU hands that must always end with all 52 cards accounted for.
// Usage: node tests/rummy-rules.mjs
import {req} from './load.mjs';
const R=req('src/engines/rummyRules.js');let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
const C=t=>({s:0,h:1,d:2,c:3})[t.at(-1)]*13+R.RANK.indexOf(t.slice(0,-1))-1,L=t=>t.split(' ').map(C);
check(R.label(C('10h'))==='10♥'&&R.points(C('Kd'))===10&&R.points(C('As'))===1,'card names and points');
check(R.kind(L('7s 7h 7d'))==='set'&&R.kind(L('7s 7h 7d 7c'))==='set'&&!R.kind(L('7s 7h')),'sets of three and four');
check(R.kind(L('As 2s 3s'))==='run'&&R.kind(L('Qh Kh Ah'))==='run'&&!R.kind(L('Kh Ah 2h'))&&!R.kind(L('4s 5s 6h'))&&!R.kind(L('4s 5s 7s')),'runs: ace low or high, never round the corner');
check(R.ordered(L('Ah Qh Kh')).map(R.label).join()==='Q♥,K♥,A♥'&&R.ordered(L('3s As 2s')).map(R.label).join()==='A♠,2♠,3♠','runs lie in order');
check(R.fits(L('4s 5s 6s'),C('7s'))&&R.fits(L('4s 5s 6s'),C('3s'))&&!R.fits(L('4s 5s 6s'),C('8s'))&&R.fits(L('9s 9h 9d'),C('9c')),'adding on to a meld');
{const b=R.best(L('4s 5s 6s 6h 6d 6c Kd'));check(b.melds.length===2&&b.value===10+0&&b.dead.length===1,'the best split shares the 6s (left over: '+b.dead.map(R.label)+')');}
{const h=R.newHand(()=>.5);h.hands=[L('4s 5s 6s 9d'),L('Kd Qd')];h.pile=L('2c');h.turn=0;h.laid=[true,false];R.draw(h,'p');check(!R.canDiscard(h,C('2c')),'a card taken from the pile can’t go straight back');check(R.lay(h,L('4s 5s 6s'))&&h.hands[0].length===2,'laying down a run');R.discard(h,C('9d'));check(h.turn===1&&h.phase==='draw','discarding ends the turn');}
{const h=R.newHand(()=>.5);h.hands=[L('4s 5s 9d'),L('Kd Qd 3c')];h.stock=L('6s');h.turn=0;R.draw(h,'s');R.lay(h,L('4s 5s 6s'));check(!h.over,'one card left: not out yet');R.discard(h,C('9d'));check(h.over?.winner===0&&h.over.rummy&&h.over.points===46,'out in one go = RUMMY, double points ('+h.over?.points+')');}
let turns=0,rummy=0,blocked=0,pts=0,wins=[0,0];const t0=Date.now();
for(let g=0;g<400;g++){let sd=g*7919+13;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,h=R.newHand(rnd,g%2);let n=0;while(!h.over&&n++<600){const p=h.turn,sk=p?.9:.35;if(h.phase==='draw')R.draw(h,R.cpuDraw(h,sk,rnd));else{const m=R.cpuPlay(h,sk,rnd),ok=m.m?R.lay(h,m.m):m.l?R.add(h,...m.l):R.discard(h,m.x);if(!ok){check(false,`game ${g}: illegal ${JSON.stringify(m)}`);break;}}
  const all=[...h.hands[0],...h.hands[1],...h.pile,...h.stock,...h.melds.flatMap(m=>m.cards)];if(all.length!==52||new Set(all).size!==52){check(false,`game ${g}: ${all.length} cards`);break;}}
 if(!h.over){check(false,`game ${g} never ended`);break;}turns+=n;if(h.over.rummy)rummy++;if(h.over.blocked)blocked++;pts+=h.over.points;if(h.over.winner>=0)wins[h.over.winner]++;}
console.log({avgSteps:turns/400,rummy,blocked,avgPoints:pts/400,easyWins:wins[0],hardWins:wins[1],ms:Date.now()-t0});check(wins[1]>wins[0]*1.15,'the hard CPU beats the easy one');
console.log(bad?`\n${bad} FAILED`:'\nALL OK');process.exit(bad?1:0);
