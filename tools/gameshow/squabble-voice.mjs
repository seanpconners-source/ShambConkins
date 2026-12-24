// Family Squabble's voices, FREE (fish.audio s2.1-pro-free, public stock voices; nobody on a real show is copied): Lucky Valentine
// (SQ_HOST_REF in src/data/squabbleLines.js) says his lines and reads every question, the game shows' announcer (ANNOUNCER_REF in
// patVoice.js) does the booth. -> assets/music/fam-v-<key>-1.mp3 and fam-q-<question id>.mp3; names are the shared ann-nm-* clips.
//   NODE_USE_ENV_PROXY=1 node tools/gameshow/squabble-voice.mjs [--only=<regex on file name>] [--force] [--dry] [--jobs=3]
// In the cloud the proxy puts the saved key in; else FISH_API_KEY. Run it again for new lines: it makes what's missing.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFile} from 'node:child_process';import {promisify} from 'node:util';
import {req} from '../../tests/load.mjs';
const run=promisify(execFile),{ANNOUNCER_REF}=req('src/data/patVoice.js'),{SQ_LINES,SQ_HOST_REF}=req('src/data/squabbleLines.js'),{BOARD,FIVE}=req('src/data/squabbleQuestions.js');
const arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,JOBS=+arg('jobs')||3,OUT='assets/music',KEY=process.env.FISH_API_KEY||'proxy-injected',tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fam-'));
const all=[...SQ_LINES.map(([k,t,,who])=>['fam-v-'+k+'-1',t,who==='ann'?ANNOUNCER_REF:SQ_HOST_REF]),...[...BOARD,...FIVE].map(q=>['fam-q-'+q.id,q.q,SQ_HOST_REF])];
const jobs=all.filter(([k])=>(!only||only.test(k))&&(arg('force')||!fs.existsSync(path.join(OUT,k+'.mp3'))));console.log(jobs.length,'of',all.length,'to make');if(arg('dry'))process.exit(0);
const dur=async f=>+(await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f])).stdout;
async function make([k,text,ref]){const out=path.join(OUT,k+'.mp3'),raw=path.join(tmp,k+'.mp3'),max=2.2+text.length*.115;let best=null;
 for(let n=0;n<4;n++){const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json',model:'s2.1-pro-free'},body:JSON.stringify({text,reference_id:ref,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal'})});
  if(r.status===429){await new Promise(r=>setTimeout(r,4000*(n+1)));continue;}if(!r.ok)throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0,200)}`);
  fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));const t=raw+'.t.mp3';
  await run('ffmpeg',['-v','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.14,areverse,loudnorm=I=-16:TP=-1.5:LRA=11','-ac','1','-ar','44100','-b:a','80k',t]);
  const d=await dur(t),bad=d<.3+text.length*.03?1:d>max?d-max:0;if(!best||bad<best.bad){best={bad,d};fs.copyFileSync(t,out);}if(!bad)break;}
 if(!best)throw new Error('rate limited');if(best.bad)console.log('check',k,text,best.d.toFixed(2)+'s');}
let done=0,stop=null;await Promise.all(Array.from({length:JOBS},async()=>{while(jobs.length&&!stop){const j=jobs.shift();try{await make(j);done++;}catch(e){stop=e;}}}));
if(stop){console.error('STOPPED:',stop.message);process.exit(1);}console.log('done',done);
