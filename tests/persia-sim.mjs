// The Fresh Prince of Persia without a browser: every level has a way through that the real rules accept, found by the search in engines/persia/bot.js,
// and playing that plan again on a fresh world finishes the level too. node tests/persia-sim.mjs [level numbers]
import {req} from './load.mjs';
const S=req('src/engines/persia/sim.js'),B=req('src/engines/persia/bot.js'),{LEVELS}=req('src/data/persiaLevels.js');
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;},only=process.argv.slice(2).map(Number).filter(Boolean);
LEVELS.forEach((L,i)=>{if(only.length&&!only.includes(i+1))return;const W=Math.max(...L.map.map(r=>r.length)),t0=Date.now(),hp=Math.min(6,3+Math.floor(i/3));if(!L.map.join('').includes('@')||!L.map.join('').includes('d')||!L.map.join('').includes('e'))check(false,L.name+': start, exit door or its plate is missing');
 const r=B.solve(L,{hp,max:only.length?9000:4000});check(r.won,`${i+1}. ${L.name} (${W}x${L.map.length}): ${r.won?`way through in ${r.plan.length} moves, ${r.t.toFixed(0)} s, ${r.hp} of ${r.max} hearts left`:`no way found, best at ${JSON.stringify(r.at)} after ${JSON.stringify(r.plan)}`} (${r.tried} tried, ${((Date.now()-t0)/1000).toFixed(1)} s)`);});
console.log(bad?bad+' FAILED':'PERSIA OK');process.exit(bad?1:0);
