// Who Wants to Be a Millionaire question bank: format, counts per rung, no duplicate ids/answers, Fastest Finger shape.
import {req} from './load.mjs';
const {WM_QUESTIONS,WM_FASTEST}=req('src/data/millionaireQuestions.js');
let bad=0;const ids=new Set(),fail=m=>{bad++;console.log('FAIL',m);};
WM_QUESTIONS.forEach((rung,r)=>{if(rung.length<12)fail(`rung ${r+1} has only ${rung.length}`);
 for(const q of rung){if(ids.has(q.id))fail('duplicate '+q.q);ids.add(q.id);
  if(q.answers.length!==4)fail(`rung ${r+1}: ${q.answers.length} answers: ${q.q}`);
  if(new Set(q.answers.map(a=>a.toLowerCase())).size!==4)fail('repeated answer: '+q.q);
  if(q.answers.some(a=>!a)||!q.q.trim())fail('empty: '+q.q);}});
for(const f of WM_FASTEST){if(f.order.length!==4||new Set(f.order).size!==4)fail('fastest: '+f.q);if(ids.has(f.id))fail('dup '+f.q);ids.add(f.id);}
console.log(WM_QUESTIONS.map((r,i)=>`${i+1}:${r.length}`).join(' '),'| total',WM_QUESTIONS.flat().length,'| fastest',WM_FASTEST.length);
console.log(bad?`${bad} problems`:'OK');process.exit(bad?1:0);
