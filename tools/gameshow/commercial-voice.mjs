// Makes the commercial voice-overs (src/data/commercials.js), FREE: fish.audio s2.1-pro-free. Trailer/announcer voices are public
// fish.audio voices by reference_id (no saved model of ours); Regis = zero-shot with real Regis clips as the sample (msgpack body).
//   NODE_USE_ENV_PROXY=1 node tools/gameshow/commercial-voice.mjs [--only=<regex on spot id>] [--force] [--dry] [--jobs=3]
// Writes assets/music/cm-<spot>-<n>.mp3 (n = line number from 1; trimmed, loudnorm -16 LUFS, mono 44.1 kHz 96 kbps). Stops at the
// first API error. In the cloud the network proxy puts the saved key in; elsewhere set FISH_API_KEY. Never commit a key.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFileSync} from 'node:child_process';
import {req} from '../../tests/load.mjs';
const {CM_SPOTS,CM_VOICES}=req('src/data/commercials.js');const {REGIS_MOODS}=req('src/data/regisVoice.js');
const OUT='assets/music',KEY=process.env.FISH_API_KEY||'proxy-injected',MODEL='s2.1-pro-free';
const arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,force=!!arg('force'),dry=!!arg('dry'),JOBS=+arg('jobs')||3;
const enc=v=>{if(v===null)return Buffer.from([0xc0]);if(v===true)return Buffer.from([0xc3]);if(v===false)return Buffer.from([0xc2]);
 if(typeof v==='number'){if(Number.isInteger(v)&&v>=0&&v<128)return Buffer.from([v]);if(Number.isInteger(v)&&v>=0&&v<2**32){const b=Buffer.alloc(5);b[0]=0xce;b.writeUInt32BE(v,1);return b;}const b=Buffer.alloc(9);b[0]=0xcb;b.writeDoubleBE(v,1);return b;}
 if(Buffer.isBuffer(v)){const h=Buffer.alloc(5);h[0]=0xc6;h.writeUInt32BE(v.length,1);return Buffer.concat([h,v]);}
 if(typeof v==='string'){const s=Buffer.from(v,'utf8'),h=Buffer.alloc(5);h[0]=0xdb;h.writeUInt32BE(s.length,1);return Buffer.concat([h,s]);}
 if(Array.isArray(v)){const h=Buffer.alloc(5);h[0]=0xdd;h.writeUInt32BE(v.length,1);return Buffer.concat([h,...v.map(enc)]);}
 const ks=Object.keys(v),h=Buffer.alloc(5);h[0]=0xdf;h.writeUInt32BE(ks.length,1);return Buffer.concat([h,...ks.flatMap(k=>[enc(k),enc(v[k])])]);};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cm-'));
// how a name is SAID ("Say-jack"); the captions keep the real spelling
const spoken=t=>t.replace(/Sajak/g,'Say-jack');
async function speak(text0,voice,out){const text=spoken(text0);const V=CM_VOICES[voice];let body,type;
 if(V.regis){const m=REGIS_MOODS[V.regis],src=m.like?REGIS_MOODS[m.like]:m;
  body=enc({text:(m.tag||'')+text,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal',references:src.refs.map(([k,t])=>({audio:fs.readFileSync(path.join(OUT,`wm-regis-${k}.mp3`)),text:t}))});type='application/msgpack';}
 else{body=JSON.stringify({text,reference_id:V.ref,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal'});type='application/json';}
 const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{'Authorization':'Bearer '+KEY,'Content-Type':type,'model':MODEL},body});
 if(!r.ok)throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0,200)}`);
 const raw=path.join(tmp,path.basename(out));fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));
 execFileSync('ffmpeg',['-v','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,areverse,loudnorm=I=-16:TP=-1.5:LRA=11','-ac','1','-ar','44100','-b:a','96k',out]);}
const jobs=[];
for(const sp of CM_SPOTS){if(only&&!only.test(sp.id))continue;sp.lines.forEach(([text],i)=>{const out=path.join(OUT,`cm-${sp.id}-${i+1}.mp3`);
 if(!force&&fs.existsSync(out))return;jobs.push({key:`${sp.id}-${i+1}`,voice:sp.voice,text,out});});}
console.log(jobs.length,'clips to make');if(dry){jobs.forEach(j=>console.log(j.key,j.voice,j.text));process.exit(0);}
let done=0,stop=null;
await Promise.all(Array.from({length:JOBS},async()=>{while(jobs.length&&!stop){const j=jobs.shift();
 try{await speak(j.text,j.voice,j.out);done++;if(done%10===0)console.log(done,'made, last',j.key);}catch(e){stop=e;}}}));
if(stop){console.error('STOPPED:',stop.message);process.exit(1);}console.log('done',done);
