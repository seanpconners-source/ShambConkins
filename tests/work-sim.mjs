// Workaholics: Get Weird (Node): every episode can be won by a good player, a sleepy one has a harder time, nobody wins by doing nothing.
import {readFileSync} from 'node:fs';
const load=id=>{const m={exports:{}};new Function('exports','require',readFileSync(new URL('../'+id,import.meta.url),'utf8'))(m.exports,()=>({}));return m.exports;};
const S=load('src/engines/work/sim.js'),D=load('src/data/workDays.js');let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m);}};
for(const c of D.CALLS)ok(c.length===5&&c.every(q=>typeof q==='string'&&q.length&&q.length<78),'call '+c[0]);ok(new Set(D.EP.map(e=>e.key)).size===15,'15 episodes');
const data={calls:D.CALLS,script:D.SCRIPT},dt=1/60;
const run=(kind,cfg,seed,k)=>{const w=S.make(kind,cfg,seed,data),m={seed:seed*31+7};let n=0;while(!w.over&&n++<60*150)S.step(w,dt,k==null?{}:S.bot(w,k,dt,m));return w;};
for(const [i,e] of D.EP.entries()){const parts=e.kind==='gauntlet'?e.cfg.parts:[{kind:e.kind,cfg:e.cfg}];for(const p of parts){const N=24,rate=k=>{let win=0,sc=0,str=0,tm=0;for(let s=1;s<=N;s++){const w=run(p.kind,p.cfg,s+i*100,k);ok(w.over,`${e.key} ${p.kind} ends`);win+=w.over?.won?1:0;sc+=w.score;str+=w.strikes;tm+=w.t/(w.dur||60);}return [Math.round(win/N*100),Math.round(sc/N),(str/N).toFixed(1),Math.round(tm/N*100)+'%t'];};
 const hi=rate(.95),mid=rate(.6),lo=rate(.15),no=rate(null);console.log(`${String(i+1).padStart(2)} ${e.key.padEnd(10)} ${p.kind.padEnd(6)} good ${hi.join('/')}  normal ${mid.join('/')}  sleepy ${lo.join('/')}  nobody ${no[0]}%`);
 ok(hi[0]>=80,`${e.key} ${p.kind}: a good player wins (${hi[0]}%)`);ok(lo[0]<=hi[0]&&lo[1]<hi[1]*1.05,`${e.key} ${p.kind}: skill counts`);ok(no[0]===0,`${e.key} ${p.kind}: doing nothing never wins`);}}
console.log(fails?`work sim: ${fails} FAILED`:'work sim OK');process.exit(fails?1:0);
