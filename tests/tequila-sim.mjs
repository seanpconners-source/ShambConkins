// Big Shoes, Small Bar: every night can be won by a good dancer, a poor one struggles later on, nobody who stands still survives.
import {req} from './load.mjs';
const S=req('src/engines/tequila/sim.js');let bad=0;const fail=m=>{bad++;console.log('FAIL',m);};
const play=(n,s,seed)=>{const w=S.make(n,{seed}),m={};let g=0;while(!w.over&&g++<60*200){if(s!==null)S.bot(w,s,m,1/60);S.step(w,1/60);if(!Number.isFinite(w.th)||!Number.isFinite(w.score))return fail(`night ${n}: broken numbers`),w;}if(!w.over)fail(`night ${n} never ends`);return w;};
const table=[];
for(let n=0;n<S.NIGHTS.length;n++){const row={night:S.NIGHTS[n].name};for(const s of [1,.75,.45]){let won=0,st=0,fl=0;for(let k=1;k<=12;k++){const w=play(n,s,k);won+=w.over?.won?1:0;st+=S.stars(w);fl+=w.falls;}row['win '+s]=won;row['stars '+s]=(st/12).toFixed(1);row['falls '+s]=(fl/12).toFixed(1);}
 table.push(row);if(row['win 1']<11)fail(`${row.night}: a perfect dancer wins only ${row['win 1']}/12`);
 for(let k=1;k<=4;k++){const w=play(n,null,k);if(w.over?.won)fail(`${row.night}: standing still wins`);}
 const w=S.make(n,{seed:3});for(const q of w.bad)for(const e of w.notes)if(Math.abs(q.t-e.t)<w.beat*.85)fail(`${row.night}: a danger on top of a step`);}
console.table(table);if(+table[0]['win 0.45']<6)fail('the first night is too hard for a beginner');if(+table[9]['win 0.45']>9)fail('the last night is too easy');
console.log(bad?`${bad} problems`:'tequila ok');process.exit(bad?1:0);
