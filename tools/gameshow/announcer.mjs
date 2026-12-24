// The game shows' announcer (ANNOUNCER_REF in src/data/patVoice.js: a public stock voice on fish.audio, no copy of anybody on the
// show) says every contestant's name -> assets/music/ann-nm-<slug>.mp3 (the names of tpirVoice nameOnlyLines: Sean, Amber + every
// character's short name; played by showSound name()), and Deal or No Deal's opening -> deal-v-ann-open-1.mp3, and the booth on
// Dan Vega's Mega Money Quiz (dvLines.js who 'ann') -> dv-v-<key>-1.mp3 + the same names again as dv-nm-<slug>.mp3, both in that
// show's own voice (DV_ANNOUNCER_REF). FREE model only.
//   NODE_USE_ENV_PROXY=1 node tools/gameshow/announcer.mjs [--only=<regex on key>] [--force] [--dry] [--jobs=4]
// New characters: just run it again, it makes what's missing. In the cloud the proxy puts the saved key in; else FISH_API_KEY.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFile} from 'node:child_process';import {promisify} from 'node:util';
import {req} from '../../tests/load.mjs';
const run=promisify(execFile),{ANNOUNCER_REF}=req('src/data/patVoice.js'),{nameOnlyLines}=req('src/data/tpirVoice.js'),{DEAL_LINES}=req('src/data/dealLines.js'),{DV_LINES,DV_ANNOUNCER_REF}=req('src/data/dvLines.js');
const arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,force=!!arg('force'),JOBS=+arg('jobs')||4,OUT='assets/music',KEY=process.env.FISH_API_KEY||'proxy-injected';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ann-'));
const names=(p,ref)=>nameOnlyLines().map(([k,,t])=>[p+k,t.replace(/,$/,'')+'!',2.6,ref]);
// Dan Vega's booth reads every question (owner, Dec 24): dv-q-<question id>, the question only, smaller files (2,692 of them)
const say=t=>t.replace(/_{2,}/g,'blank').replace(/\s*&\s*/g,' and ');
const questions=()=>req('src/data/millionaireQuestions.js').WM_QUESTIONS.flat().map(q=>['dv-q-'+q.id,say(q.q),3+q.q.length*.13,DV_ANNOUNCER_REF,'48k']);
const all=[...names('ann-',ANNOUNCER_REF),...names('dv-',DV_ANNOUNCER_REF),...(DEAL_LINES||[]).filter(l=>l[3]==='ann').map(l=>['deal-v-'+l[0]+'-1',l[1],15,ANNOUNCER_REF]),
 ...questions(),
 ...DV_LINES.filter(l=>l[3]==='ann'&&l[2]>0).map(l=>['dv-v-'+l[0]+'-1',l[1],2+l[1].length*.11,DV_ANNOUNCER_REF])];// Dan Vega's Mega Money Quiz: the booth
const jobs=all.filter(([k])=>(!only||only.test(k))&&(force||!fs.existsSync(path.join(OUT,k+'.mp3'))));
console.log(jobs.length,'of',all.length,'to make');if(arg('dry'))process.exit(0);
const dur=async f=>+(await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f])).stdout;
async function make([k,text,max,ref,rate='80k']){const out=path.join(OUT,k+'.mp3'),raw=path.join(tmp,k+'.mp3');let best=null;
 for(let n=0;n<3;n++){const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json',model:'s2.1-pro-free'},body:JSON.stringify({text,reference_id:ref,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal'})});
  if(r.status===429){await new Promise(r=>setTimeout(r,4000*(n+1)));continue;}if(!r.ok)throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0,200)}`);
  fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));const t=raw+'.t.mp3';
  await run('ffmpeg',['-v','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5:LRA=11','-ac','1','-ar','44100','-b:a',rate,t]);
  const d=await dur(t),bad=d<.3||d>max?Math.abs(d-1):0;if(!best||bad<best.bad){best={bad,d};fs.copyFileSync(t,out);}if(!bad)break;}
 if(!best)throw new Error('rate limited');if(best.bad)console.log('check',k,text,best.d.toFixed(2)+'s');}
let done=0,stop=null;await Promise.all(Array.from({length:JOBS},async()=>{while(jobs.length&&!stop){const j=jobs.shift();try{await make(j);if(++done%50===0)console.log(done,'made');}catch(e){stop=e;}}}));
if(stop){console.error('STOPPED:',stop.message);process.exit(1);}console.log('done',done);
