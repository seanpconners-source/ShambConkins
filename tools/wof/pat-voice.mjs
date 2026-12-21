// Makes Pat Sajak's lines (src/data/patVoice.js) and the announcer's, FREE: fish.audio s2.1-pro-free with a public voice by
// reference_id (no saved model of ours). Writes assets/music/wof-v-<key>-<n>.mp3 (trimmed, loudnorm -16 LUFS, mono 96 kbps).
//   NODE_USE_ENV_PROXY=1 node tools/wof/pat-voice.mjs [--only=<regex on key>] [--force] [--dry] [--jobs=3] [--ref=<voice id>]
// In the cloud the network proxy puts the saved key in; elsewhere set FISH_API_KEY. Never commit a key. Stops at the first error.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFileSync} from 'node:child_process';
import {req} from '../../tests/load.mjs';
const {PAT_LINES,VOICE_REF,ANNOUNCER_REF}=req('src/data/patVoice.js');
const OUT='assets/music',KEY=process.env.FISH_API_KEY||'proxy-injected',MODEL='s2.1-pro-free';
const arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,force=!!arg('force'),dry=!!arg('dry'),JOBS=+arg('jobs')||3,REF=arg('ref')||VOICE_REF;
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wof-'));
async function speak(text,ref,out){const body=JSON.stringify({text,reference_id:ref,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal'});
 const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{'Authorization':'Bearer '+KEY,'Content-Type':'application/json','model':MODEL},body});
 if(!r.ok)throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0,200)}`);
 const raw=path.join(tmp,path.basename(out));fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));
 execFileSync('ffmpeg',['-v','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,areverse,loudnorm=I=-16:TP=-1.5:LRA=11','-ac','1','-ar','44100','-b:a','96k',out]);}
const jobs=[];
for(const [key,text,takes,who] of PAT_LINES){if(only&&!only.test(key))continue;for(let n=1;n<=takes;n++){const out=path.join(OUT,`wof-v-${key}-${n}.mp3`);
 if(!force&&fs.existsSync(out))continue;jobs.push({key:`${key}-${n}`,ref:who==='ann'?ANNOUNCER_REF:REF,text,out});}}
console.log(jobs.length,'clips to make');if(dry){jobs.forEach(j=>console.log(j.key,j.text));process.exit(0);}
let done=0,stop=null;
await Promise.all(Array.from({length:JOBS},async()=>{while(jobs.length&&!stop){const j=jobs.shift();
 try{await speak(j.text,j.ref,j.out);done++;if(done%10===0)console.log(done,'made, last',j.key);}catch(e){stop=e;}}}));
if(stop){console.error('STOPPED:',stop.message);process.exit(1);}console.log('done',done);
