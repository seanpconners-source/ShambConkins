// Paper Route: every morning can be done by a good rider, a bad one gets fired later in the week, nothing throws itself.
import {req} from './load.mjs';
const S=req('src/engines/paper/sim.js');let bad=0;const fail=m=>{bad++;console.log('FAIL',m);};
const play=(n,s,seed,o={})=>{const w=S.make(n,{seed,ids:['a','b'],...o}),m={};let g=0;while(!w.over&&g++<60*200){if(s!=null)S.bot(w,s,m,1/60);S.step(w,1/60);if(!Number.isFinite(w.score+w.x+w.z))return fail('broken numbers'),w;}if(!w.over)fail(`day ${n} never ends`);return w;};
const T=[];for(let n=0;n<S.DAYS.length;n++){const row={day:S.DAYS[n].name};for(const s of [1,.6,.25]){let won=0,mk=0,sc=0,st=0,tm=0,lv=0;for(let k=1;k<=12;k++){const w=play(n,s,k);won+=w.over.won?1:0;mk+=w.made/w.subs;sc+=w.score;st+=S.stars(w);tm+=w.t;lv+=w.lives;}row['win '+s]=won;row['made '+s]=(mk/12*100).toFixed(0)+'%';if(s===1){row.score=Math.round(sc/12);row.stars=(st/12).toFixed(1);row.secs=(tm/12).toFixed(0);row.bikes=(lv/12).toFixed(1);}}T.push(row);if(row['win 1']<(n===9?6:9))fail(`${row.day}: a good rider makes only ${row['win 1']}/12`);}
console.table(T);for(let k=1;k<5;k++){const w=play(0,null,k);if(w.over.won||w.made)fail('riding without throwing wins');}if(!play(2,.8,3,{short:4}))fail('short route');
console.log(bad?`${bad} problems`:'paper ok');process.exit(bad?1:0);
