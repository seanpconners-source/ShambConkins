// Family Squabble's surveys and its ear (src/engines/squabble/rules.js, src/data/squabbleQuestions.js). Node only.
import {req} from './load.mjs';
const R=req('src/engines/squabble/rules.js'),{QUESTIONS}=req('src/data/squabbleQuestions.js'),{SAME}=req('src/data/squabbleWords.js'),{CLIPS}=req('src/data/squabbleVoice.js');const BOARD=QUESTIONS.map(q=>R.survey(q,SAME));let bad=0;const check=(ok,m)=>{if(!ok){console.log('FAIL '+m);bad++;}};
check(BOARD.length>=2500,'2,500+ questions');check(new Set(BOARD.map(q=>q.id)).size===BOARD.length,'no id twice');check(BOARD.every(q=>CLIPS.has(q.id)),'every question has a voice clip: '+BOARD.filter(q=>!CLIPS.has(q.id)).length+' missing');
check(BOARD.filter(q=>q.a.length>=6&&q.q.length<=78).length>500,'enough for the Quick Five');
for(const q of BOARD){const sum=q.a.reduce((s,a)=>s+a.pts,0);check(sum>=90&&sum<=100,`${q.q} adds up to ${sum}`);check(q.a.length>=5&&q.a.length<=8,`${q.q} has ${q.a.length} answers`);check(q.a.every((a,i)=>!i||a.pts<=q.a[i-1].pts),'sorted '+q.q);
 q.a.forEach((a,i)=>{for(const t of [a.say,...a.syn]){const g=R.match(q,t);check(g===i,`"${t}" on "${q.q}" -> ${g<0?'nothing':q.a[g].say} (wanted ${a.say})`);}});for(const w of q.w||[])check(R.match(q,w)<0,`joke "${w}" on "${q.q}" counts as ${q.a[R.match(q,w)]?.say}`);}
check(new Set(BOARD.map(q=>q.q)).size===BOARD.length,'no question twice');
const q=t=>BOARD.find(x=>x.q.includes(t)),is=(t,said,want)=>{const Q=q(t);if(!Q){if(want)check(false,'no question with '+t);return;}const g=R.match(Q,said);check((g<0?'':Q.a[g].say)===want,`"${said}" -> "${g<0?'':Q.a[g].say}", wanted "${want}"`);};
is('leave on a bus','my cell phone','cell phone');is('leave on a bus','walet','wallet');is('leave on a bus','elephant','');is('at the very last minute','a gohst','ghost');is('protect you from sun','sunblock','sunscreen');is('pizza and a taco','cheeze','cheese');
is('housewarming gift','a plant','plant');is('housewarming gift','wine','bottle of wine');is('buy by the roll','tp','toilet paper');is('buy by the roll','zzz','');
// computer families: about as often right as they should be, never an answer that's already up
{let s=1;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;let hit=0,n=0;for(let k=0;k<3000;k++){const Q=BOARD[k%BOARD.length],open=new Set([0,1].slice(0,k%3)),a=R.cpuAnswer(Q,open,.5,rnd);n++;if(a.i>=0){hit++;check(!open.has(a.i),'said an open one');}}check(hit/n>.5&&hit/n<.75,'computer hits '+(hit/n).toFixed(2));}
console.log(bad?`${bad} problem(s)`:`SQUABBLE RULES OK (${BOARD.length} questions)`);process.exit(bad?1:0);
