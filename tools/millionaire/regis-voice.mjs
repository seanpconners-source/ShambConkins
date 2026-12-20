// Makes the generated Regis lines for Who Wants to Be a Millionaire (src/data/regisVoice.js), FREE: fish.audio's s2.1-pro-free
// model, no saved voice; every request sends real Regis clips (MOODS refs) as the sample, msgpack body (JSON base64 refs are refused).
//   NODE_USE_ENV_PROXY=1 node tools/millionaire/regis-voice.mjs [--only=<regex on key>] [--force] [--dry] [--names] [--jobs=3]
// Writes assets/music/wm-v-<key>-<n>.mp3 (trimmed, loudnorm -16 LUFS, mono 44.1 kHz 96 kbps). --names also makes wm-v-nm-<slug>.mp3
// for every character with its own picture (said as "<name>," in the hype voice). Stops at the first API error (never retries a
// refusal over and over). In the cloud the network proxy puts the saved key in; elsewhere set FISH_API_KEY. Never commit a key.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFileSync} from 'node:child_process';
import {req} from '../../tests/load.mjs';
const {REGIS_MOODS,REGIS_VOICE_LINES}=req('src/data/regisVoice.js');
const OUT='assets/music',KEY=process.env.FISH_API_KEY||'proxy-injected',MODEL='s2.1-pro-free';
const arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,force=!!arg('force'),dry=!!arg('dry'),JOBS=+arg('jobs')||3;
// tiny msgpack encoder: maps, arrays, strings, Buffers, numbers, booleans
const enc=v=>{if(v===null)return Buffer.from([0xc0]);if(v===true)return Buffer.from([0xc3]);if(v===false)return Buffer.from([0xc2]);
 if(typeof v==='number'){if(Number.isInteger(v)&&v>=0&&v<128)return Buffer.from([v]);if(Number.isInteger(v)&&v>=0&&v<2**32){const b=Buffer.alloc(5);b[0]=0xce;b.writeUInt32BE(v,1);return b;}const b=Buffer.alloc(9);b[0]=0xcb;b.writeDoubleBE(v,1);return b;}
 if(Buffer.isBuffer(v)){const h=Buffer.alloc(5);h[0]=0xc6;h.writeUInt32BE(v.length,1);return Buffer.concat([h,v]);}
 if(typeof v==='string'){const s=Buffer.from(v,'utf8'),h=Buffer.alloc(5);h[0]=0xdb;h.writeUInt32BE(s.length,1);return Buffer.concat([h,s]);}
 if(Array.isArray(v)){const h=Buffer.alloc(5);h[0]=0xdd;h.writeUInt32BE(v.length,1);return Buffer.concat([h,...v.map(enc)]);}
 const ks=Object.keys(v),h=Buffer.alloc(5);h[0]=0xdf;h.writeUInt32BE(ks.length,1);return Buffer.concat([h,...ks.flatMap(k=>[enc(k),enc(v[k])])]);};
const refsOf=mood=>{const m=REGIS_MOODS[mood],src=m.like?REGIS_MOODS[m.like]:m;return {tag:m.tag||'',refs:src.refs.map(([k,text])=>({audio:fs.readFileSync(path.join(OUT,`wm-regis-${k}.mp3`)),text}))};};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'regis-'));
async function speak(text,mood,out){const {tag,refs}=refsOf(mood);
 const body=enc({text:tag+text,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal',references:refs});
 const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{'Authorization':'Bearer '+KEY,'Content-Type':'application/msgpack','model':MODEL},body});
 if(!r.ok)throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0,200)}`);
 const raw=path.join(tmp,path.basename(out));fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));
 execFileSync('ffmpeg',['-v','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5:LRA=11','-ac','1','-ar','44100','-b:a','96k',out]);}
const jobs=[];
for(const [key,mood,text,takes] of REGIS_VOICE_LINES){if(only&&!only.test(key))continue;
 for(let n=1;n<=takes;n++){const out=path.join(OUT,`wm-v-${key}-${n}.mp3`);if(!force&&fs.existsSync(out))continue;jobs.push({key:`${key}-${n}`,mood,text,out});}}
if(arg('names')){const {regisNames}=await import('./regis-names.mjs');for(const [slug,name] of regisNames()){const out=path.join(OUT,`wm-v-nm-${slug}.mp3`);
 if(only&&!only.test('nm-'+slug))continue;if(!force&&fs.existsSync(out))continue;jobs.push({key:'nm-'+slug,mood:'hype',text:name+',',out});}}
console.log(jobs.length,'clips to make');if(dry){jobs.forEach(j=>console.log(j.key,j.mood,j.text));process.exit(0);}
let done=0,stop=null;
await Promise.all(Array.from({length:JOBS},async()=>{while(jobs.length&&!stop){const j=jobs.shift();
 try{await speak(j.text,j.mood,j.out);done++;if(done%10===0)console.log(done,'made, last',j.key);}catch(e){stop=e;}}}));
if(stop){console.error('STOPPED:',stop.message);process.exit(1);}console.log('done',done);
