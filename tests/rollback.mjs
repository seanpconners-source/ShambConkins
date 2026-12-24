// Online play for the real-time head-to-head games (engines/act/rollback.js) on paper: two phones with their own frame rates and a network
// delay play whole matches of Arrow Arena, Death Proof, Dodgeball and the fighter, bots on both. Every match has to END on both phones,
// with the same result, and the two games must never drift apart (resyncs 0), not even when a sound or picture effect throws. node tests/rollback.mjs [game regex]
import {req} from './load.mjs';
const nope=new Proxy(function(){},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:nope,apply:()=>nope,set:()=>true,construct:()=>nope});globalThis.document??={createElement:()=>({getContext:()=>nope,style:{},width:0,height:0}),addEventListener(){},querySelector:()=>null};globalThis.window??=globalThis;
console.error=()=>{};let bad=0;const odd=new Set(),check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;},only=process.argv[2]?new RegExp(process.argv[2]):null;
const {createDriver,hash}=req('src/engines/act/rollback.js');
const rng=s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};
const GAMES=[['arrow arena','src/engines/arrow/sim.js',k=>({map:k,n:2,goal:2})],['death proof','src/engines/dproof/sim.js',()=>({acts:['mast','gotcha','mast','gotcha'],act:12})],
 ['dodgeball','src/engines/spdodge/sim.js',k=>({teams:[k%7,(k+2)%7],mult:[1,1],time:60})],['fighter','src/engines/fight/sim.js',k=>({p:[{type:k%6},{type:(k+1)%6}],time:30})]];
async function match(S,opts,seed,lag,fps){
 const R=rng(seed+7),q=[[],[]],wait=[null,null],last=[0,0];let now=0;
 const net=me=>({me,send(m){const t=Math.max(last[me],now+lag[0]+R()*(lag[1]-lag[0]));last[me]=t;q[1-me].push([t,JSON.stringify(m)]);},next:()=>new Promise(r=>{wait[me]=r;})});
 const mk=me=>{const s={alive:true,online:net(me)},mem={s:me?29:11};return createDriver(s,{sim:S,seed,onEvent:e=>{if(e[0]==='hit'&&S.TYPES&&e[5]!==0&&e[5]!==1)odd.add(e.join());if(R()<.02)throw 0;},opts:JSON.parse(JSON.stringify(opts)),read:(i,st)=>S.bot(st,i,i?.6:.8,mem)});};
 const D=[mk(0),mk(1)],at=[0,fps?.009:.004],done=[0,0];
 while(now<600&&!(done[0]&&done[1])){const me=at[0]<=at[1]?0:1;now=at[me];const dt=1/(fps?.[me]||60)*(.9+R()*.2);at[me]+=dt;
  while(wait[me]&&q[me][0]?.[0]<=now){const r=wait[me];wait[me]=null;r(JSON.parse(q[me].shift()[1]));for(let i=0;i<4;i++)await null;}
  if(!done[me]){D[me].advance(dt);if(D[me].over){done[me]=now;D[me].stop();}}}
 return {D,done,now};}
for(const [name,file,opt] of GAMES){if(only&&!only.test(name))continue;const S=req(file);
 for(const [label,lag,fps] of [['no delay',[0,.002]],['80-150 ms',[.08,.15]],['200-350 ms, 60 against 25 frames a second',[.2,.35],[60,25]]]){
  let ends=0,same=0,rs=0,gap=0,n=4;for(let k=0;k<n;k++){const {D,done}=await match(S,opt(k),k*991+5,lag,fps),ok=done[0]&&done[1];ends+=!!ok;rs+=D[1].resyncs;if(ok){gap=Math.max(gap,Math.abs(done[0]-done[1]));const w=D.map(d=>JSON.stringify([d.state.win,d.state.f?.map(f=>f.wins),d.state.pts,d.state.score,d.state.sc]));same+=w[0]===w[1];}}
  check(ends===n&&same===n&&!rs,`${name}, ${label}: ${ends} of ${n} matches end on both phones (${gap.toFixed(2)} s apart), ${same} with the same result, ${rs} resyncs`);}}
check(!odd.size,'fighter: every hit says who took it '+[...odd].slice(0,2).join(' '));
console.log(bad?bad+' FAILED':'ROLLBACK OK');process.exit(bad?1:0);
