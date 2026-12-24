// Egyptian Rat Screw's rules in Node (src/engines/ratScrewRules.js): what may be slapped, face-card challenges, burns, going out,
// and that the same slaps always give the same game however late they arrive (what online play rests on).
// Usage: node tests/ratscrew-rules.mjs
import {req} from './load.mjs';
const R=req('src/engines/ratScrewRules.js');let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
const c=(r,s=0)=>s*13+r-1,P=(...r)=>r.map((v,i)=>c(v,i%4));
check(R.why(P(4,4))==='double'&&R.why(P(4,9,4))==='sandwich'&&!R.why(P(4,9))&&!R.why(P(4)),'doubles and sandwiches');
check(!R.why(P(12,13))&&R.why(P(12,13),'tomb')==='marriage'&&R.why(P(13,12),'tomb')==='marriage','marriage only with the whole tomb');
check(R.why(P(5,2,9,5),'tomb')==='bookends'&&R.why(P(2,3,4,5),'tomb')==='run'&&R.why(P(9,8,7,6),'tomb')==='run'&&R.why(P(3,7),'tomb')==='tens','bookends, runs and tens');
const spec=(a,b,o={})=>{const d=[...a,...b];return {deck:d,first:0,mode:'classic',limit:180,...o,half:a.length};};
// (simulate splits the deck 26/26, so build full decks with the cards we want on top)
const full=(a,b)=>{const used=new Set([...a,...b]),rest=Array.from({length:52},(_,i)=>i).filter(i=>!used.has(i)&&!R.TRIES[R.rank(i)]),faces=Array.from({length:52},(_,i)=>i).filter(i=>!used.has(i)&&R.TRIES[R.rank(i)]);const pool=[...rest,...faces],h0=[...a],h1=[...b];while(h0.length<26)h0.push(pool.shift());while(h1.length<26)h1.push(pool.shift());return [...h0,...h1];};
{const s={deck:full([c(11)],[c(4),c(6)]),first:0,mode:'classic',limit:180},S=R.simulate(s,[],4);const t=S.log.find(e=>e.k==='take');check(t?.p===0&&t.cards.length===2&&S.hands[0].length>=26,'a jack gives one try, then takes the pile');}
{const s={deck:full([c(12)],[c(4),c(13)]),first:0,mode:'classic',limit:180},S=R.simulate(s,[],4.2);check(S.chal?.by===1&&S.chal.of===3,'a face card inside the tries turns the challenge round');}
{const s={deck:full([c(4)],[c(4,1)]),first:0,mode:'classic',limit:180},t=R.START+R.gap(R.START,180);const S=R.simulate(s,[{p:1,t:t+.4},{p:0,t:t+.45}],t+.6);const w=S.log.find(e=>e.k==='slap'),l=S.log.find(e=>e.k==='late');check(w?.p===1&&w.why==='double'&&Math.abs(w.ms-400)<3&&l?.p===0&&S.hands[1].length===27,'first slap wins the pile, the second is late but free');
 const S2=R.simulate(s,[{p:0,t:R.START+.3}],t-.05);check(S2.log.at(-1).k==='bad'&&S2.hands[0].length===24&&S2.pile.length===2&&S2.pile[1]===c(4),'a wrong slap burns a card under the pile');}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,play=(spec,skills)=>{const slaps=[],seen=new Set();let T=0,S;for(;T<=spec.limit+1;T+=.05){S=R.simulate(spec,slaps,T);for(const e of S.log)if(e.k==='flip'&&!seen.has(e.t)&&e.t>T-.2){seen.add(e.t);const w=R.simulate(spec,slaps,e.t).why;for(const p of [0,1]){const d=R.cpuPlan(w,skills[p],rnd);if(d!=null)slaps.push({p,t:Math.round((e.t+d)*1000)/1000});}}if(S.over)break;}return {S,slaps};};
let ko=0,secs=0,wins=[0,0,0],taken=0,badN=0;const N=60,t0=Date.now();
for(let g=0;g<N;g++){const spec=R.newGame(rnd,{mode:g%2?'tomb':'classic',limit:g%5?180:75}),{S,slaps}=play(spec,[.35,.85]);const n=S.hands[0].length+S.hands[1].length+S.pile.length,all=new Set([...S.hands[0],...S.hands[1],...S.pile]);if(n!==52||all.size!==52){check(false,`game ${g}: ${n} cards`);break;}if(!S.over){check(false,`game ${g} never ended`);break;}
 const mixed=[...slaps].sort(()=>rnd()-.5),A=R.simulate(spec,mixed,S.over.t+.01);if(JSON.stringify(A.hands)!==JSON.stringify(S.hands)||A.over?.winner!==S.over.winner){check(false,`game ${g}: the replay differs`);break;}
 if(S.over.ko)ko++;secs+=S.over.t;wins[S.over.winner<0?2:S.over.winner]++;taken+=S.log.filter(e=>e.k==='slap').length;badN+=S.log.filter(e=>e.k==='bad').length;}
{const spec=R.newGame(rnd,{}),{slaps}=play(spec,[.5,.5]);const a=performance.now();for(let i=0;i<200;i++)R.simulate(spec,slaps,180);console.log('one full replay takes',((performance.now()-a)/200).toFixed(2),'ms');}
console.log({games:N,ko,avgSeconds:Math.round(secs/N),easyWins:wins[0],hardWins:wins[1],draws:wins[2],slapsPerGame:taken/N,badPerGame:badN/N,ms:Date.now()-t0});check(wins[1]>wins[0],'the hard CPU beats the easy one');
console.log(bad?`\n${bad} FAILED`:'\nALL OK');process.exit(bad?1:0);
