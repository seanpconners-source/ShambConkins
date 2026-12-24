// Family Squabble's surveys and its ear (src/engines/squabble/rules.js, src/data/squabbleQuestions.js). Node only.
import {req} from './load.mjs';
const R=req('src/engines/squabble/rules.js'),{BOARD,FIVE}=req('src/data/squabbleQuestions.js');let bad=0;const check=(ok,m)=>{if(!ok){console.log('FAIL '+m);bad++;}};
check(BOARD.length>=50,'50+ board questions');check(FIVE.length>=25,'25+ Quick Five questions');
for(const q of [...BOARD,...FIVE]){const sum=q.a.reduce((s,a)=>s+a.pts,0);check(sum>=80&&sum<=100,`${q.q} adds up to ${sum}`);check(q.a.length>=5&&q.a.length<=8,`${q.q} has ${q.a.length} answers`);check(q.a.every((a,i)=>!i||a.pts<=q.a[i-1].pts),'sorted '+q.q);
 q.a.forEach((a,i)=>{for(const t of [a.say,...a.syn]){const g=R.match(q,t);check(g===i,`"${t}" on "${q.q}" -> ${g<0?'nothing':q.a[g].say} (wanted ${a.say})`);}});for(const w of q.w||[])check(R.match(q,w)<0,`joke "${w}" on "${q.q}" counts as ${q.a[R.match(q,w)]?.say}`);}
check(new Set([...BOARD,...FIVE].map(q=>q.q)).size===BOARD.length+FIVE.length,'no question twice');
const q=t=>[...BOARD,...FIVE].find(x=>x.q.includes(t)),is=(t,said,want)=>{const Q=q(t),g=R.match(Q,said);check((g<0?'':Q.a[g].say)===want,`"${said}" -> "${g<0?'':Q.a[g].say}", wanted "${want}"`);};
is('leave the house','my car keys','Keys');is('leave the house','walet','Wallet');is('leave the house','elephant','');is('toolbox','a hamer','Hammer');is('toolbox','screw driver','Screwdriver');is('hot dog','mustrad','Mustard');is('Name a superhero','spidermen','Spider-Man');
is('Saturday','nine','9 AM');is('Saturday','10','10 AM');is('driver are you','ten','10');is('red light','texting','Look at their phone');is('dive bar','puking','Puke');is('pie','','');is('sky','zzz','');is('zombies','the dogs','The dog');
// computer families: about as often right as they should be, never an answer that's already up
{let s=1;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;let hit=0,n=0;for(let k=0;k<3000;k++){const Q=BOARD[k%BOARD.length],open=new Set([0,1].slice(0,k%3)),a=R.cpuAnswer(Q,open,.5,rnd);n++;if(a.i>=0){hit++;check(!open.has(a.i),'said an open one');}}check(hit/n>.5&&hit/n<.75,'computer hits '+(hit/n).toFixed(2));}
console.log(bad?`${bad} problem(s)`:`SQUABBLE RULES OK (${BOARD.length} boards, ${FIVE.length} quick)`);process.exit(bad?1:0);
