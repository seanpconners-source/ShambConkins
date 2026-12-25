// Road to the Elite Four (src/engines/elite): the two-on-two rules, and whether two people who know what they do get there.
//   node tests/elite-sim.mjs [runs] [skill .3-1]
import {req} from './load.mjs';
const S=req('src/engines/elite/sim.js'),R=req('src/engines/elite/road.js'),D=req('src/pkmn/pkmnData.js'),{seededRandom}=req('src/utils.js');
let bad=0;const ok=(c,t)=>{if(!c){bad++;console.log('FAIL',t);}};
const runs=+process.argv[2]||12,K=process.argv[3]?+process.argv[3]:null;
for(const st of R.STOPS){const T=D.speciesFor(st.who).types;ok(!st.types||T.some(t=>st.types.includes(t)),`${st.who} fits the hall (${T})`);for(const p of [0,1]){const f=R.foesOf(R.STOPS.indexOf(st),p,7);ok(f.length>=2&&new Set(f.map(q=>q.id)).size===f.length,`${st.id} ${p}: ${f.length} foes`);}}
// the same seed and the same choices = the same battle (two phones)
{const mk=()=>S.make({teams:[[{id:'ash-ketchum',lvl:20},{id:'misty',lvl:18}],[{id:'mario',lvl:20},{id:'brock',lvl:18}]],foes:R.foesOf(1,1,3),seed:9}),A=mk(),B=mk(),r=seededRandom('x');for(let i=0;i<40&&!A.over;i++){const c=[S.bot(A,0,.6,r),S.bot(A,1,.6,r)],a=S.turn(A,c),b=S.turn(B,c);ok(JSON.stringify(a.map(e=>e.map(v=>v?.id&&v.lvl?v.id:v)))===JSON.stringify(b.map(e=>e.map(v=>v?.id&&v.lvl?v.id:v))),'both phones see the same turn');const n=S.need(A);if(n.length){S.replace(A,[1,1]);S.replace(B,[1,1]);}}ok(A.over,'the battle ends');}
function run(seed,skill,foeK){const r=seededRandom('run'+seed),bag={potion:3,cure:1,revive:1};let teams=[['mario','frank','dwight'],['amber','leia','mylo']].map((t,i)=>t.map(id=>{try{D.speciesFor(id);return {id,lvl:14};}catch{return {id:i?'misty':'brock',lvl:14};}}));let turns=0,fights=0,meter=0,lost=0;const tries=[];
 const copy=()=>JSON.stringify({teams,bag});let stop=0,part=0,eliteAt=copy();
 while(stop<R.STOPS.length&&lost<60){if(!part)eliteAt=R.STOPS[stop].elite&&R.STOPS[stop-1]?.elite?eliteAt:copy();
  const B=S.make({teams,foes:R.foesOf(stop,part,seed),seed:seed+':'+stop+part+':'+lost,skill:foeK(stop),bag,meter});let n=0;while(!B.over&&n++<90){const need=S.need(B);if(need.length)S.replace(B,[0,1].map(i=>{const T=B.teams[i];let b=-1;T.forEach((f,j)=>{if(f.hp>0&&(b<0||f.hp>T[b].hp))b=j;});return b;}));S.turn(B,[S.bot(B,0,skill,r),S.bot(B,1,skill,r)]);}ok(B.over,`battle ${stop}/${part} ends`);turns+=n;fights++;
  if(B.over!=='win'){lost++;tries[stop]=(tries[stop]||0)+1;const o=JSON.parse(eliteAt);teams=o.teams;for(const T of teams)for(const m of T)m.lvl++;Object.assign(bag,o.bag);meter=30;part=0;if(R.STOPS[stop].elite)stop=R.STOPS.findIndex(q=>q.elite);continue;}
  Object.assign(bag,B.bag);meter=B.meter;for(const i of [0,1]){teams[i]=B.teams[i].map(S.save);for(const m of teams[i]){R.grow(m,stop);R.rest(m,stop,part);}
   const o=R.offers(i,stop,part,seed,R.foesOf(stop,part,seed),teams[i]),c=o[Math.floor(r()*o.length)],C=R.CARDS[c.k];if(C.bag)for(const k in C.bag)bag[k]=(bag[k]||0)+C.bag[k];else C.f(teams[i],r,c.id,c.lvl);}
  if(part){stop++;part=0;}else part=1;}
 return {stop,turns,fights,lost,tries};}
const foeK=s=>.35+s*.045;
for(const k of K?[K]:[.5,.75,.95]){const res=[];for(let i=0;i<runs;i++)res.push(run(i,k,foeK));const m=res.map(r=>r.lost).sort((a,b)=>a-b),done=res.filter(r=>r.stop>=R.STOPS.length).length;console.log(`skill ${k}: champion ${done}/${runs}, battles lost on the way: median ${m[m.length>>1]} (${m[0]}..${m[m.length-1]}), ${(res.reduce((a,r)=>a+r.turns,0)/res.reduce((a,r)=>a+r.fights,0)).toFixed(1)} turns a battle; lost by stop ${R.STOPS.map((_,i)=>res.reduce((a,r)=>a+(r.tries[i]||0),0)).join(' ')}`);if(k===.95&&runs>=8)ok(done===runs,'two good players become champions');}
console.log(bad?`${bad} failed`:'elite ok');process.exit(bad?1:0);
