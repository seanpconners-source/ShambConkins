// Family Squabble's POOLS OF ACCEPTABLE ANSWERS: puts hand-written lists into src/data/squabbleQuestions.js (the third field of an answer:
// say=people=other words|...). One line per question, the numbers = the answer's place on the board, 1 = the top one:
//   d6943 2 pull shades,pull the blinds down;4 sleeping pill,melatonin
//   node tools/gameshow/squabble-pools.mjs <file or folder> [--dry]
// Adds to what is there, never takes away. Says which words it left out because another answer on that board already owns them.
import fs from 'fs';import path from 'path';import {req} from '../../tests/load.mjs';
const FILE='src/data/squabbleQuestions.js',arg=process.argv[2],dry=process.argv.includes('--dry');if(!arg){console.log('usage: node tools/gameshow/squabble-pools.mjs <file or folder> [--dry]');process.exit(1);}
const files=fs.statSync(arg).isDirectory()?fs.readdirSync(arg).filter(f=>f.endsWith('.txt')).map(f=>path.join(arg,f)):[arg];
const R=req('src/engines/squabble/rules.js'),{QUESTIONS}=req(FILE);const by=new Map(QUESTIONS.map(q=>[q.id,q])),flat=t=>R.words(t).join('');
let added=0,left=0;const warn=[],hit=new Set();
for(const f of files)for(const line of fs.readFileSync(f,'utf8').split('\n')){const m=/^([td]\d+)\s*(.*)$/.exec(line.trim());if(!m)continue;const q=by.get(m[1]);if(!q){warn.push('no question '+m[1]);continue;}
 for(const part of m[2].split(';')){const p=/^\s*(\d+)\s+(.+)$/.exec(part);if(!p)continue;const a=q.a[p[1]-1];if(!a)continue;
  for(let w of p[2].split(',')){w=w.toLowerCase().replace(/[~;=|]/g,' ').replace(/\s+/g,' ').trim();if(!w)continue;const k=flat(w);if([a.say,...a.say.split('/'),...a.syn].some(x=>flat(x)===k))continue;
   const o=q.a.find(b=>b!==a&&[b.say,...b.say.split('/'),...b.syn].some(x=>flat(x)===k));if(o){left++;warn.push(`${q.id} "${w}" is "${o.say}", not "${a.say}"`);continue;}a.syn.push(w);added++;hit.add(q.id);}}}
console.log(`${added} words for ${hit.size} questions, ${left} left out`);if(warn.length)console.log(warn.join('\n'));
if(!dry){const src=fs.readFileSync(FILE,'utf8');fs.writeFileSync(FILE,src.replace(/(RAW=String\.raw`\n)[\s\S]*?(\n`;)/,(_,a,b)=>a+QUESTIONS.map(q=>`${q.id}~${q.q}~${q.a.map(x=>`${x.say}=${x.pts}${x.syn.length?'='+x.syn.join('|'):''}`).join(';')}`).join('\n')+b));}
