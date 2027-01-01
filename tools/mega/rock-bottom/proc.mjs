// proc.mjs id=take ... : the picked takes finished like the game's own clips -> voices.json
import fs from 'node:fs';import {promisify} from 'node:util';import {execFile} from 'node:child_process';import {LINES} from './lines.mjs';const run=promisify(execFile),PY=process.env.S+'/venv/bin/python3',R='/home/user/ShambConkins/';fs.mkdirSync('f',{recursive:true});
const CUT='silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.08,areverse,silenceremove=stop_periods=-1:stop_duration=0.75:stop_threshold=-44dB:stop_silence=0.65';
const pick=Object.fromEntries(process.argv.slice(2).map(a=>a.split('='))),out=[];
const ALL=[...LINES,{id:'g1',who:'mylo',mood:'cold',text:'A good boy.'}];
await Promise.all(ALL.map(async q=>{const p=pick[q.id];if(!p)return;const src=p.startsWith('/')?p:`v/${q.id}-${p}.mp3`,w1=`f/${q.id}.1.wav`,w2=`f/${q.id}.2.wav`,o=`f/${q.id}.mp3`;
 if(['m5','m6','g1'].includes(q.id))await run(PY,[R+'tools/mega/white_voice.py',src,w2,'2']);
 else{await run('ffmpeg',['-v','error','-y','-i',src,'-af',q.who==='tell'?CUT.replace(/,silenceremove=stop_periods.*/,''):CUT,'-ac','1','-ar','44100',w1]);
  if(q.who==='suck')await run(PY,[R+'tools/metal/hoover.py','2',w1,w2]);else await run('ffmpeg',['-v','error','-y','-i',w1,'-af',q.who==='tell'?'highpass=f=80,apad=pad_dur=0.2,aecho=0.95:0.5:61:0.06':'highpass=f=85,treble=g=2:f=3600','-ac','1','-ar','44100',w2]);}
 const pad=await run('ffmpeg',['-hide_banner','-nostats','-i',w2,'-af','apad=pad_dur=0.5,ebur128=framelog=info','-f','null','-'],{maxBuffer:1<<26}),ML=[...pad.stderr.matchAll(/ M:\s*(-?[\d.]+)/g)].map(m=>+m[1]).filter(v=>v>-90);if(!ML.length)throw Error('no loudness '+q.id);const g=Math.min(26,-13.5-(/^m[1-4]$/.test(q.id)?2.5:0)-Math.max(...ML));
 await run('ffmpeg',['-v','error','-y','-i',w2,'-af',`highpass=f=60,volume=${g.toFixed(2)}dB,alimiter=limit=0.89:level=0:attack=3:release=60,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,afade=t=in:d=0.004`,'-ar','44100','-c:a','libmp3lame','-b:a','128k',o]);
 const d=+(await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',o])).stdout;out.push({...q,d,b64:fs.readFileSync(o).toString('base64')});console.log(q.id,d.toFixed(2),q.text);}));
fs.writeFileSync('voices.json',JSON.stringify(ALL.map(q=>out.find(o=>o.id===q.id)||q)));
