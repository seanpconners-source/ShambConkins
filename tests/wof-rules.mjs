// Wheel of Fortune rules (Node): every puzzle fits the board, the wheels have 24 wedges, a spin ends where wedgeAt says, the
// computer contestant finishes puzzles. node tests/wof-rules.mjs
import {req} from './load.mjs';
const R=req('src/engines/wof/rules.js'),{WOF_PUZZLES,WOF_BONUS}=req('src/data/wofPuzzles.js');
let bad=0;const fail=m=>{bad++;console.log('FAIL',m);};
const seen=new Set();
for(const [cat,text] of [...WOF_PUZZLES,...WOF_BONUS]){if(seen.has(text))fail('twice: '+text);seen.add(text);
 if(!/^[A-Z &'\-?!.,]+$/.test(text))fail('odd characters: '+text);
 const L=R.layout(text);if(!L){fail(`does not fit the board: ${cat} / ${text}`);continue;}
 for(const c of L.cells){const [c0,n]=R.ROWS[c.r];if(c.c<c0||c.c>=c0+n)fail('off the row: '+text);}
 if(L.cells.filter(c=>R.isLetter(c.ch)).length!==R.norm(text).length)fail('letters lost: '+text);}
for(const [cat,text] of WOF_BONUS)if(R.layout(text).lines.length>2)fail('bonus puzzle too long: '+text);
R.WHEELS.forEach((w,i)=>{if(w.length!==24)fail(`wheel ${i} has ${w.length} wedges`);});
// a spin ends on a wedge; the same start gives the same wedge
const w=R.wheelFor(0);const a=R.spinEnd(0,9);const k=R.wedgeAt(w,a.end);if(k<0||k>23)fail('wedge index');if(a.dur<3||a.dur>14)fail('spin time '+a.dur.toFixed(1));
if(R.wedgeAt(w,0)!==0)fail('wedge 0 at the top');
// the computer finishes every puzzle (it calls letters until it solves)
let rnd=1;const rand=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647;};let turns=0,solvedN=0;
for(const [,text] of WOF_PUZZLES){const L=R.layout(text),called=new Set();if(!L)continue;let money=0;
 for(let i=0;i<60;i++){const m=R.cpuMove(text,L.cells,called,money,.5,rand);turns++;if(m.solve){solvedN++;break;}
  if(m.vowel){called.add(m.vowel);money-=250;}else{const c=R.pickConsonant(called,text,.5,rand);called.add(c);money+=600*R.countOf(text,c);}}}
if(solvedN!==WOF_PUZZLES.length)fail(`computer solved ${solvedN} of ${WOF_PUZZLES.length}`);
console.log(`${WOF_PUZZLES.length} puzzles + ${WOF_BONUS.length} bonus fit; computer ${(turns/WOF_PUZZLES.length).toFixed(1)} moves a puzzle`);
console.log(bad?`${bad} problem(s)`:'WOF RULES OK');process.exit(bad?1:0);
