// Behind the bar at SUR: steady hands make the tips on every night, shaky ones struggle later on; nobody gets stuck.
import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),cache=new Map();
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Object,Array,Number,JSON,Infinity,NaN,Set,Map,String,Boolean},{filename:id});return mod.exports;}
const S=load('src/engines/sur/sim.js');let ok=true;
for(let n=0;n<S.NIGHTS.length;n++){const go=sk=>{let win=0,tips=0,secs=0,walk=0,perf=0,st=0;for(let g=0;g<8;g++){const w=S.make(n,{seed:g+1}),m={};let i=0;while(!w.over&&i++<60*300){S.step(w,1/60);S.bot(w,sk,m,1/60);}if(!w.over)ok=false;win+=w.over?.won?1:0;st+=S.stars(w);tips+=w.tips;secs+=w.t;walk+=w.walked;perf+=w.perfect;}return {win,tips:tips/8|0,secs:secs/8|0,walk:(walk/8).toFixed(1),perf:(perf/8).toFixed(1),st:(st/8).toFixed(1)};},a=go(.95),b=go(.5),c=go(.1),good=a.win>=6&&(n>2||b.win>=6);if(!good)ok=false;
 console.log(`${good?'ok ':'BAD'} ${String(n+1).padStart(2)} ${S.NIGHTS[n].name.padEnd(22)} goal $${S.goal(n)} · steady ${a.win}/8 $${a.tips} ${a.st}★ (${a.secs} s, ${a.perf} flawless, ${a.walk} walked) · average ${b.win}/8 $${b.tips} (${b.walk} walked) · shaky ${c.win}/8 $${c.tips}`);}
console.log(ok?'SUR OK':'SUR FAILED');process.exit(ok?0:1);
