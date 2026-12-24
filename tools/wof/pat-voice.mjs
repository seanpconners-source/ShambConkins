// Makes Pat Sajak's lines (src/data/patVoice.js) and the announcer's, FREE: fish.audio s2.1-pro-free, no saved model of ours.
// Pat = zero-shot from his REAL Wii clips (PAT_MOODS refs, msgpack body like Regis); the announcer = a public voice by reference_id.
// Writes assets/music/wof-v-<key>-<n>.mp3 (trimmed, loudnorm -16 LUFS, mono 96 kbps) and copies the real clips each line lists
// from assets/originals/music/wof-pat-wii/ to assets/music/wof-pat-<slug>.mp3 (same levelling).
//   NODE_USE_ENV_PROXY=1 node tools/wof/pat-voice.mjs [--only=<regex on key>] [--force] [--dry] [--jobs=3]
// In the cloud the network proxy puts the saved key in; elsewhere set FISH_API_KEY. Never commit a key. Stops at the first error.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFileSync} from 'node:child_process';
import {req} from '../../tests/load.mjs';
const {PAT_LINES,ANNOUNCER_REF,PAT_MOODS}=req('src/data/patVoice.js');
const OUT='assets/music',KEY=process.env.FISH_API_KEY||'proxy-injected',MODEL='s2.1-pro-free';
const arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,force=!!arg('force'),dry=!!arg('dry'),JOBS=+arg('jobs')||3;const WII='assets/originals/music/wof-pat-wii';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wof-'));
// tiny msgpack encoder (maps, arrays, strings, Buffers, small ints, booleans)
const enc=v=>{if(Buffer.isBuffer(v)){const h=Buffer.alloc(5);h[0]=0xc6;h.writeUInt32BE(v.length,1);return Buffer.concat([h,v]);}
 if(v===true)return Buffer.from([0xc3]);if(v===false)return Buffer.from([0xc2]);
 if(typeof v==='number'){const b=Buffer.alloc(5);b[0]=0xce;b.writeUInt32BE(v,1);return b;}
 if(typeof v==='string'){const s=Buffer.from(v,'utf8'),h=Buffer.alloc(5);h[0]=0xdb;h.writeUInt32BE(s.length,1);return Buffer.concat([h,s]);}
 if(Array.isArray(v)){const h=Buffer.alloc(5);h[0]=0xdd;h.writeUInt32BE(v.length,1);return Buffer.concat([h,...v.map(enc)]);}
 const ks=Object.keys(v),h=Buffer.alloc(5);h[0]=0xdf;h.writeUInt32BE(ks.length,1);return Buffer.concat([h,...ks.flatMap(k=>[enc(k),enc(v[k])])]);};
// how a name is SAID (owner, Dec 24: "say-jack", not "sah-jack"); the captions keep the real spelling
const spoken=t=>t.replace(/Sajak/g,'Say-jack');
async function speak(text0,j,out){const text=spoken(text0);const common={text,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal'};
 const ann=j.who==='ann',body=ann?JSON.stringify({...common,reference_id:ANNOUNCER_REF}):enc({...common,references:PAT_MOODS[j.mood].map(([slug,t])=>({audio:fs.readFileSync(path.join(WII,slug+'.mp3')),text:t}))});
 const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{'Authorization':'Bearer '+KEY,'Content-Type':ann?'application/json':'application/msgpack','model':MODEL},body});
 if(!r.ok)throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0,200)}`);
 const raw=path.join(tmp,path.basename(out));fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));
 execFileSync('ffmpeg',['-v','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,areverse,loudnorm=I=-16:TP=-1.5:LRA=11','-ac','1','-ar','44100','-b:a','96k',out]);}
const level=(src,out)=>execFileSync('ffmpeg',['-v','error','-y','-i',src,'-af','loudnorm=I=-16:TP=-1.5','-ac','1','-ar','44100','-b:a','96k',out]);
let copied=0;for(const l of PAT_LINES)for(const [key,,slug] of l[4]||[]){const out=path.join(OUT,key+'.mp3');if(fs.existsSync(out))continue;/* never over a clip that's there: those have the site's tag cut off */if(!dry)level(path.join(WII,slug+'.mp3'),out);copied++;}
console.log(copied,'real clips copied'+(copied?': cut the site tags off with tools/gameshow/trim-site-tags.py (all wof-pat-*.mp3 of a fresh copy at once)':''));
const jobs=[];
for(const [key,text,takes,who,,mood] of PAT_LINES){if(only&&!only.test(key))continue;for(let n=1;n<=takes;n++){const out=path.join(OUT,`wof-v-${key}-${n}.mp3`);
 if(!force&&fs.existsSync(out))continue;jobs.push({key:`${key}-${n}`,who,mood,text,out});}}
console.log(jobs.length,'clips to make');if(dry){jobs.forEach(j=>console.log(j.key,j.text));process.exit(0);}
let done=0,stop=null;
await Promise.all(Array.from({length:JOBS},async()=>{while(jobs.length&&!stop){const j=jobs.shift();
 try{await speak(j.text,j,j.out);done++;if(done%10===0)console.log(done,'made, last',j.key);}catch(e){stop=e;}}}));
if(stop){console.error('STOPPED:',stop.message);process.exit(1);}console.log('done',done);
