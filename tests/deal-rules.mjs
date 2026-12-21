// Deal or No Deal's rules without a screen (src/engines/deal/rules.js): the money, the rounds, the Banker, a computer contestant.
import {req} from './load.mjs';
const R=req('src/engines/deal/rules.js'),S=req('src/data/dealSprites.js'),L=req('src/data/dealLines.js'),{seededRandom}=req('src/utils.js');
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;};
ok(R.VALUES.length===26&&Math.abs(R.VALUES.reduce((a,b)=>a+b)-3418416.01)<.001,'26 amounts adding up to $3,418,416.01');
ok(R.ROUNDS.reduce((a,b)=>a+b)===24&&R.ROUNDS.length===9&&R.BANKER.length===9,'9 rounds open 24 cases, two are left');
for(const [k,v] of Object.entries(S.STEPS))ok(v.n.reduce((a,b)=>a+b)===26&&v.n.length===v.rows.length,`${k} steps hold 26 models`);
ok(L.MODELS.length===26&&new Set(L.MODELS).size===26,'26 different model names');
ok(new Set(L.DEAL_LINES.map(l=>l[0])).size===L.DEAL_LINES.length,'every line key is used once');
const rand=seededRandom('deal-test');let inRange=true,perm=true;const deals={low:0,high:0},won={low:0,high:0},pct=Array(9).fill(0),N=1500;
for(let g=0;g<N;g++){const at=R.dealCases(rand);if(at.length!==27||[...at.slice(1)].sort((a,b)=>a-b).some((v,i)=>v!==R.VALUES[i]))perm=false;
 for(const [who,nerve] of [['low',.1],['high',.95]]){let closed=Array.from({length:25},(_,i)=>i+2),res=null;
  for(let r=0;r<9&&res==null;r++){for(let k=0;k<R.ROUNDS[r];k++)closed.splice(Math.floor(rand()*closed.length),1);const left=[1,...closed].map(n=>at[n]),o=R.offerFor(left,r,rand);
   if(!(o>=1&&o<=Math.max(1,...left))||!Number.isInteger(o))inRange=false;if(who==='low')pct[r]+=o/R.mean(left);if(R.wouldDeal(left,o,r,nerve))res=o;}
  if(res!=null)deals[who]++;won[who]+=res??at[1];}}
ok(perm,'every deal holds each amount exactly once');ok(inRange,'every offer is whole dollars, at least $1 and never more than the best case left');
ok(deals.low>deals.high,`a careful contestant deals more often (${deals.low} vs ${deals.high} of ${N})`);
console.log('  average winnings: careful $'+Math.round(won.low/N).toLocaleString()+', fearless $'+Math.round(won.high/N).toLocaleString());
ok(R.money(.01)==='$.01'&&R.money(1000000)==='$1,000,000','money reads like the board');
console.log(bad?bad+' problem(s)':'DEAL RULES OK');process.exit(bad?1:0);
