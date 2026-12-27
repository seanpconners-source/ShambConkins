// Pump It Up: every episode can be won by somebody who reads the signs, greed bursts things, timid photos don't pay the bills.
import {req} from './load.mjs';
const S=req('src/engines/pump/sim.js');let bad=0;const fail=m=>{bad++;console.log('FAIL',m);};
const play=(n,s,seed,fn)=>{const w=S.make(n,{seed}),m={};let g=0;while(!w.over&&g++<60*400){fn?fn(w):S.bot(w,s,m,1/60);S.step(w,1/60);if(!Number.isFinite(w.score))return fail('broken score'),w;}if(!w.over)fail(`episode ${n} never ends`);return w;};
const T=[];for(let n=0;n<S.EPISODES.length;n++){const r={ep:S.EPISODES[n].name};for(const s of [1,.7,.35]){let won=0,sc=0,pops=0,st=0;for(let k=1;k<=20;k++){const w=play(n,s,k);won+=w.over.won?1:0;sc+=w.score/w.goal;pops+=w.pops;st+=S.stars(w);}r['win '+s]=won;r['x goal '+s]=(sc/20).toFixed(2);r['pops '+s]=(pops/20).toFixed(1);r['stars '+s]=(st/20).toFixed(1);}T.push(r);if(r['win 1']<13)fail(`${r.ep}: a sharp player wins only ${r['win 1']}/20`);
 for(let k=1;k<4;k++){if(play(n,0,k,w=>{if(w.state==='chair'&&w.st>1)S.photo(w);}).over.won)fail(`${r.ep}: photos without pumping win`);const w=play(n,0,k,w=>{if(w.state==='chair')S.pump(w,1,1.6);});if(w.pops<1)fail(`${r.ep}: pumping like mad never bursts anything`);}}
console.table(T);if(+T[0]['win 0.35']<8)fail('the first episode is too hard for a beginner');
console.log(bad?`${bad} problems`:'pump ok');process.exit(bad?1:0);
