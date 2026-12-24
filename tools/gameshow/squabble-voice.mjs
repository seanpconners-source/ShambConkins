// Family Squabble's voices, FREE (fish.audio s2.1-pro-free, public stock voices; nobody on a real show is copied): Lucky Valentine
// (SQ_HOST_REF in src/data/squabbleLines.js) says his lines and reads every question, the game shows' announcer (ANNOUNCER_REF in
// patVoice.js) does the booth. -> assets/music/fam-v-<key>-1.mp3; names are the shared ann-nm-* clips.
// The QUESTIONS are PACKED (the website may hold 20,000 files, and there are 2,666 of them): 16 clips one after the other in
// assets/music/fam-qp-<n>.mp3, and src/data/squabbleVoice.js says where each one starts. The single clips stay in
// local-test-reports/fam-q (not in git); when they're gone the tool cuts them back out of the packs first. --pack = only pack.
//   NODE_USE_ENV_PROXY=1 node tools/gameshow/squabble-voice.mjs [--only=<regex on file name>] [--force] [--dry] [--jobs=3]
// In the cloud the proxy puts the saved key in; else FISH_API_KEY. Run it again for new lines: it makes what's missing.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFile} from 'node:child_process';import {promisify} from 'node:util';
import {req} from '../../tests/load.mjs';
const run=promisify(execFile),{ANNOUNCER_REF}=req('src/data/patVoice.js'),{SQ_LINES,SQ_HOST_REF}=req('src/data/squabbleLines.js'),{QUESTIONS}=req('src/data/squabbleQuestions.js');
const arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,JOBS=+arg('jobs')||3,OUT='assets/music',RAWQ='local-test-reports/fam-q',INDEX='src/data/squabbleVoice.js',PER=16,KEY=process.env.FISH_API_KEY||'proxy-injected',tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fam-'));
const all=[...SQ_LINES.map(([k,t,,who])=>['fam-v-'+k+'-1',t,who==='ann'?ANNOUNCER_REF:SQ_HOST_REF]),...QUESTIONS.map(q=>['fam-q-'+q.id,q.q,SQ_HOST_REF])];
const fileOf=k=>path.join(k.startsWith('fam-q-')?RAWQ:OUT,k+'.mp3'),hash=t=>{let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36);};
fs.mkdirSync(RAWQ,{recursive:true});
// cut the clips back out of the packs; a question whose words changed since its clip was made is left out = made again
if(fs.existsSync(INDEX)){const {CLIPS}=req(INDEX),Q=new Map(QUESTIONS.map(q=>[q.id,q]));for(const [id,[pack,at,len,h]] of CLIPS){const f=fileOf('fam-q-'+id);if(!Q.has(id)||hash(Q.get(id).q)!==h){fs.rmSync(f,{force:true});continue;}if(!fs.existsSync(f))fs.writeFileSync(f,fs.readFileSync(path.join(OUT,`fam-qp-${pack}.mp3`)).subarray(at,at+len));}}
const jobs=all.filter(([k])=>(!only||only.test(k))&&(arg('force')||!fs.existsSync(fileOf(k))));console.log(jobs.length,'of',all.length,'to make');if(arg('dry'))process.exit(0);if(arg('pack')){pack();process.exit(0);}
const dur=async f=>+(await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f])).stdout;
// (--pack while some are missing packs what's there: a question without a clip is only a caption)
function pack(){const l=QUESTIONS.filter(q=>fs.existsSync(fileOf('fam-q-'+q.id))),rows=[];for(const f of fs.readdirSync(OUT))if(/^fam-qp-\d+\.mp3$/.test(f))fs.rmSync(path.join(OUT,f));
 for(let n=0;n*PER<l.length;n++){let at=0;const bufs=l.slice(n*PER,n*PER+PER).map(q=>{const b=fs.readFileSync(fileOf('fam-q-'+q.id));rows.push([q.id,n,at,b.length,hash(q.q)].join(' '));at+=b.length;return b;});fs.writeFileSync(path.join(OUT,`fam-qp-${n}.mp3`),Buffer.concat(bufs));}
 fs.writeFileSync(INDEX,`// Made by tools/gameshow/squabble-voice.mjs, don't edit: where each Family Squabble question's voice clip is. id, pack (assets/music/\n// fam-qp-<pack>.mp3), first byte, length, and a hash of the words it says (changed words = the tool makes the clip again).\nconst RAW=\`\n${rows.join('\n')}\n\`;\nconst CLIPS=new Map(RAW.trim().split('\\n').map(l=>{const [id,pack,at,len,h]=l.split(' ');return [id,[+pack,+at,+len,h]];}));\nObject.assign(exports,{CLIPS});\n`);
 console.log(l.length,'clips in',Math.ceil(l.length/PER),'packs');}
async function make([k,text,ref]){const out=fileOf(k),raw=path.join(tmp,k+'.mp3'),max=2.2+text.length*.115;let best=null;
 for(let n=0;n<4;n++){const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json',model:'s2.1-pro-free'},body:JSON.stringify({text,reference_id:ref,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal'})});
  if(r.status===429){await new Promise(r=>setTimeout(r,4000*(n+1)));continue;}if(!r.ok)throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0,200)}`);
  fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));const t=raw+'.t.mp3';
  await run('ffmpeg',['-v','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.14,areverse,loudnorm=I=-16:TP=-1.5:LRA=11','-ac','1','-ar','44100','-b:a',k.startsWith('fam-q-')?'56k':'80k','-write_xing','0','-id3v2_version','0',t]);
  const d=await dur(t),bad=d<.3+text.length*.03?1:d>max?d-max:0;if(!best||bad<best.bad){best={bad,d};fs.copyFileSync(t,out);}if(!bad)break;}
 if(!best)throw new Error('rate limited');if(best.bad)console.log('check',k,text,best.d.toFixed(2)+'s');}
let done=0,stop=null;await Promise.all(Array.from({length:JOBS},async()=>{while(jobs.length&&!stop){const j=jobs.shift();try{await make(j);done++;}catch(e){stop=e;}}}));
if(stop){console.error('STOPPED:',stop.message);process.exit(1);}console.log('done',done);if(QUESTIONS.length)pack();
