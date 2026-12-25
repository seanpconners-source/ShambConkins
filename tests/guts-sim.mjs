// GUTS!: every event can be played and is won by the better player; the Aggro Crag always has a way up; nights end with sensible points.
import {req} from './load.mjs';
const S=req('src/engines/guts/sim.js');let bad=0;const fail=m=>{bad++;console.log('FAIL',m);};
const play=(k,s,seed,lv=0)=>{const w=S.make(k,{seed,lv}),m={};let g=0;while(!w.over&&g++<60*130){S.bot(w,s,m,1/60);S.step(w,1/60);if(!Number.isFinite(S.result(w)))return fail(k+' broken number'),w;}if(!w.over)fail(`${k} never ends`);return w;};
const T=[];for(const k of [...S.ORDER,'crag'])for(const lv of [0,9]){const row={event:k,lv};let wins=0;const q={1:0,.6:0,.2:0};for(let i=1;i<=16;i++){const r={};for(const s of [1,.6,.2]){const w=play(k,s,i,lv);r[s]=S.result(w);q[s]+=S.timed(k)?S.time(w):w.score;if(k==='crag'&&s===1){if(w.y<S.CRAG.rows)fail(`crag seed ${i} lv ${lv}: stuck at row ${w.y}`);}}if(r[1]>=r[.2])wins++;}for(const s of [1,.6,.2])row['s '+s]=(q[s]/16).toFixed(1);row['best beats worst']=wins+'/16';T.push(row);if(wins<13)fail(`${k}: skill does not matter (${wins}/16)`);}
console.table(T);if(JSON.stringify(S.ranks([5,9,5]))!=='[1,0,1]')fail('ranks');for(const n of S.NIGHTS)if(new Set(n.events).size!==4||n.events.some(e=>!S.EVENTS[e]))fail(n.name);
// doing nothing scores nothing
for(const k of S.ORDER){const w=S.make(k,{seed:3});let g=0;while(!w.over&&g++<9000)S.step(w,1/60);if(!S.timed(k)&&w.score>30)fail(k+' plays itself: '+w.score);}
console.log(bad?`${bad} problems`:'guts ok');process.exit(bad?1:0);
