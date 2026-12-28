// Legends of the Hidden Temple without a browser: the 12 legends and their voices, the moat, the Steps of Knowledge, the eight Temple Games, the Temple
// Run (every temple has a way in and out, nobody gets stuck), that every simulation runs the same twice (online = the same buttons on two phones), and
// that every picture the game asks for has a slot in the kit.   node tests/temple-rules.mjs [--quick]
import fs from 'node:fs';import {req} from './load.mjs';
const quick=process.argv.includes('--quick'),D='src/engines/temple/',M=req(D+'moat.js'),ST=req(D+'steps.js'),GM=req(D+'games.js'),T=req(D+'temple.js'),{LEGENDS,TEAMS,orderOf}=req('src/data/templeLegends.js'),{LINES}=req('src/data/templeLines.js'),{CLIPS}=req('src/data/templeVoice.js'),{SLOTS}=req('src/data/kits/temple.js');
let bad=0;const ok=(c,w)=>{if(!c){bad++;console.log('FAIL',w);}},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),part=s=>console.log(s,bad?'('+bad+' bad so far)':'ok');
// ---- the legends
ok(LEGENDS.length===12,'12 legends');ok(TEAMS.length===6,'6 teams');ok(new Set(LEGENDS.map(l=>l.relic)).size===12,'every artifact once');
for(const L of LEGENDS){ok(L.pages.length===5&&L.draw?.length===5,L.id+': 5 pages and drawings');ok(M.KINDS.includes(L.moat),L.id+': moat '+L.moat);ok(L.games.length===3&&L.games.every(g=>GM.KIND[g[0]]),L.id+': 3 games there are');ok(new Set(L.games.map(g=>g[0])).size===3,L.id+': three different games');ok(L.q.length>=8,L.id+': 8 questions or more ('+L.q.length+')');
 for(const [i,q] of L.q.entries()){ok(q.length===4&&new Set(q.slice(1)).size===3,`${L.id} question ${i}: three different answers`);ok(orderOf(L.id,i).slice().sort().join()==='0,1,2',`${L.id} question ${i}: order`);}}
// ---- every spoken line is on tape
const has=k=>CLIPS.has(k);for(const [k] of LINES)ok(has(k),'no voice: '+k);for(const L of LEGENDS){ok(has('T-'+L.id),'no voice: T-'+L.id);L.pages.forEach((_,i)=>ok(has(`L-${L.id}-${i}`),`no voice: L-${L.id}-${i}`));L.games.forEach((_,i)=>ok(has(`G-${L.id}-${i}`),`no voice: G-${L.id}-${i}`));L.q.forEach((_,i)=>ok(has(`Q-${L.id}-${i}`)&&has(`A-${L.id}-${i}`),`no voice: question ${L.id} ${i}`));}
for(const [k,[p,at,len]] of CLIPS){const f=`assets/music/loht-vp-${p}.mp3`;if(!fs.existsSync(f)||fs.statSync(f).size<at+len){ok(false,`voice pack ${p} is too short for ${k}`);break;}}
part(`${LEGENDS.length} legends, ${CLIPS.size} voices`);
// ---- the show's real sounds: every name the engine asks for is in the pack, every take is inside the file, both songs are there
{const {SOUNDS}=req('src/data/templeSounds.js'),src=fs.readFileSync(D+'sound.js','utf8'),used=new Set([...src.matchAll(/'(lh-[a-z]+)'/g)].map(m=>m[1])),size=fs.statSync('assets/music/loht-sfx.mp3').size;
 for(const n of used)ok(SOUNDS[n]?.length,'no real sound: '+n);for(const n in SOUNDS){ok(used.has(n),'plays nowhere: '+n);for(const [at,len] of SOUNDS[n])ok(len>800&&at+len<=size,n+': outside the pack');}
 const {SONGS}=req(D+'sound.js');const eng=fs.readFileSync('src/engines/hiddenTemple.js','utf8'),book=new Map([...eng.slice(eng.indexOf('const REAL={'),eng.indexOf('realOf=')).matchAll(/'?([\w-]+)'?:\['([\w-]+)',/g)].map(m=>[m[1],m[2]]));ok(book.size===12,'12 songs in the book: '+book.size);
 for(const [k,v] of Object.entries(SONGS))if(v.folder)ok(book.has(v.folder),`SONGS.${k}: no song for the slot ${v.folder}`);for(const f of book.values())ok(fs.existsSync(`assets/music/loht-${f}.mp3`),'song '+f);
 part(Object.keys(SOUNDS).length+' real sounds, '+book.size+' songs');}
// ---- a round played twice by the same bots, once through a copy in the middle: the same to the last number
function play(S,init,bot,max){const run=cut=>{let st=init();const m=[{s:3},{s:9}];let n=0;while(!st.over&&n<max){if(n===cut)st=JSON.parse(JSON.stringify(st));S.step(st,bot(st,m));n++;}return st;};const a=run(-1),b=run(200);return [a,same(a,b)];}
const N=quick?3:8;
for(const kind of M.KINDS){let got=0;for(let k=0;k<N;k++){const [a,eq]=play(M,()=>M.init(k*77+5,{kind,us:k%6,skill:.42}),(st,m)=>[M.bot(st,0,.7,m[0]),M.bot(st,1,.7,m[1])],9000);ok(a.over,`moat ${kind} ${k} ends`);ok(eq,`moat ${kind} ${k} the same twice`);ok(new Set(a.rank).size===a.rank.length&&a.rank.length>=4,`moat ${kind} ${k}: four teams across`);got+=a.rank.slice(0,4).includes(a.us);}ok(got>0,`moat ${kind}: a good player gets across`);}
part('moat');
for(let k=0;k<N*4;k++){const qs=Array.from({length:8},(_,i)=>({right:(k+i)%3,a:3,all:7}));const [a,eq]=play(ST,()=>ST.init(k*7+3,{qs,us:k%4,skill:.5}),(st,m)=>[ST.bot(st,0,.7,m[0]),{b:0}],30000);ok(a.over&&a.out.length===2&&a.out[0]!==a.out[1],`steps ${k}: two teams go on`);ok(eq,`steps ${k} the same twice`);}
part('steps');
for(const kind of Object.keys(GM.KIND))for(const solo of GM.KIND[kind].duo?[true,false]:[true]){const w=[0,0];for(let k=0;k<N*2;k++){const sk=k%2?.9:.2,[a,eq]=play(GM,()=>GM.init(k*77+5,{kind,who:GM.KIND[kind].duo?2:k%2,skill:k%2?.3:.7,solo}),(st,m)=>{if(solo||st.who<2){const b=GM.bot(st,st.who===2?0:st.who,sk,m[0]);return [b,b];}return [GM.bot(st,0,sk,m[0]),GM.bot(st,1,sk,m[1])];},14000);ok(a.over,`${kind} ${k} ends`);ok(eq,`${kind} ${k} the same twice`);if(a.win===0||a.win===1)w[a.win]++;}ok(w[0]>0,`${kind}${solo?'':' by two'}: a good player can win`);ok(w[1]>0,`${kind}${solo?'':' by two'}: a bad one can lose`);}
part('games');
// ---- the temple
{const n=quick?80:300,seen=new Set();let won=0,relic=0,guards=0,second=0;for(let s=1;s<=n;s++){const pend=[1,[0,.5,1][s%3]],mk=()=>T.makeTemple(s*7919,{pend}),t=mk();ok(same(t,mk()),`temple ${s}: the same twice`);t.rooms.forEach(R=>seen.add(R.id));ok(new Set(t.rooms.map(R=>R.id)).size===12,`temple ${s}: 12 different rooms`);ok(t.way.length>=4&&t.way.at(-1)===t.relicAt,`temple ${s}: a way to the artifact`);
  const m={s:s*31};let last=0;while(!t.over){T.step(t,T.botTap(t,.7,m));if(t.ev.some(e=>e[0]==='enter'||e[0]==='solved'))last=t.t;if(t.t-last>75*60&&t.state==='run'){ok(false,`temple ${s}: stuck in ${t.rooms[t.g.room]?.id}`);break;}}
  won+=!!t.won;relic+=!!t.gotRelic;guards+=t.caught;second+=!!t.got2nd;}
 ok(seen.size===18,'all 18 rooms come up ('+seen.size+')');ok(won/n>.6&&won/n<=1,'a good runner usually wins: '+won+' of '+n);console.log(`${n} temples: ${won} won, ${relic} got the artifact, ${(guards/n).toFixed(1)} guards each, ${second} times the partner had to go in`);}
part('temple');
// ---- pictures: every name the drawing code asks for is in the kit
{const src=['rooms','views','set','world','tv','people'].map(f=>fs.readFileSync(D+f+'.js','utf8')).join('\n'),want=new Set();for(const m of src.matchAll(/TH\([gx],'([a-z-]+)'/g))want.add('thing-'+m[1]);for(const m of src.matchAll(/ITEM=\{([^}]+)\}/g))for(const q of m[1].matchAll(/:'([a-z]+)'/g))want.add('item-'+q[1]);for(const m of src.matchAll(/own\('([a-z-]+)'/g))want.add('temple-'+m[1]);
 for(const w of want)ok(w.endsWith('-')?SLOTS[w+'1']||Object.keys(SLOTS).some(s=>s.startsWith(w)):SLOTS[w],'no slot in the kit: '+w);for(const L of LEGENDS){ok(SLOTS['relic-'+L.relic],'no slot: relic-'+L.relic);for(let i=1;i<6;i++)ok(SLOTS[`legend-${L.id}-${i}`],`no slot: legend-${L.id}-${i}`);if(L.games.some(g=>g[0]==='puzzle'))ok(SLOTS['puzzle-'+L.id],'no slot: puzzle-'+L.id);}for(const id of Object.keys(T.ROOMS))ok(SLOTS['room-'+id],'no slot: room-'+id);part(`${Object.keys(SLOTS).length} picture slots, ${want.size} names in the code`);}
console.log(bad?bad+' FAILED':'temple-rules OK');process.exit(bad?1:0);
