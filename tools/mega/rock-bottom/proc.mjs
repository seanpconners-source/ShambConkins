// the picked takes, finished like the game's own clips -> voices.json + f/<id>.mp3. id: [take, from, to (secs), loudness change]
import fs from 'node:fs';import {promisify} from 'node:util';import {execFile} from 'node:child_process';import {LINES} from './lines.mjs';const run=promisify(execFile),S=process.env.S,PY=S+'/venv/bin/python3',R='/home/user/ShambConkins/';
const CUT='silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.08,areverse';
const WB=(a,b)=>['v/wb-1.mp3',a,b],WD=(a,b)=>['v/wd-0.mp3',a,b];
const PICK={g0:[R+'local-test-reports/own-voices/recording-amber.m4a',40.02,41.01],s1:[S+'/rb/v/s1-1.mp3'],s5:['v/s5-1.mp3'],s6:['v/s6-0.mp3'],s7:['v/s7-0.mp3'],s8:['v/s8-0.mp3'],s9:['v/s9-2.mp3'],s10:['v/s11-1.mp3'],h1:['v/h1-2.mp3',0,9,-2],h2:['v/h2-2.mp3',0,9,-2],h3:['v/h3-3.mp3',0,9,-2],gb:['v/gb-2.mp3',0,1.36,-1],n5:['v/n5-0.mp3'],
 w1:WB(0,1.0),g1:WB(1.7,2.95),w3:WB(3.55,4.4),w4:WB(4.95,6.3),w5:WB(6.6,7.9),
 B1:WD(2.28,3.12),Bg:WD(3.9,4.95),B3:WD(5.6,6.35),B4:WD(6.9,8),B5:WD(8.3,9.6)};
// white Mylo: his own voice, untouched in pitch and throat; only close to the microphone and in a big dark room
const WHITE='highpass=f=70,bass=g=2:f=130,treble=g=2:f=3600,acompressor=threshold=-24dB:ratio=3:attack=4:release=120:makeup=2,apad=pad_dur=0.9,aecho=0.97:0.6:97:0.06';
const AF={mylo:'highpass=f=85,treble=g=2:f=3600',suck:null,tell:'highpass=f=80,apad=pad_dur=0.2,aecho=0.95:0.5:61:0.06',amber:'highpass=f=65'};
const ALL=[...LINES,...[['B1','I’ve got you.'],['Bg','A good boy.'],['B3','I know.'],['B4','You missed a spot.'],['B5','Behind the couch.']].map(([id,text])=>({id,who:'mylo',mood:'cold',text,opt:1}))],out={};
const one=async q=>{const [src,a=0,b=99,dv=0]=PICK[q.id],w1=`f/${q.id}.1.wav`,w2=`f/${q.id}.2.wav`,o=`f/${q.id}.mp3`;
 await run('ffmpeg',['-v','error','-y','-ss',''+a,'-t',''+(b-a),'-i',src,'-af',CUT+(q.who==='tell'?'':',silenceremove=stop_periods=-1:stop_duration=0.75:stop_threshold=-44dB:stop_silence=0.65')+',afade=t=in:d=0.006','-ac','1','-ar','44100',w1]);
 if(q.who==='suck')await run(PY,[R+'tools/metal/hoover.py','2',w1,w2]);else await run('ffmpeg',['-v','error','-y','-i',w1,'-af',/^[wgB]/.test(q.id)&&q.who==='mylo'&&q.id!=='gb'?WHITE:AF[q.who],'-ac','1','-ar','44100',w2]);
 const pad=await run('ffmpeg',['-hide_banner','-nostats','-i',w2,'-af','apad=pad_dur=0.5,ebur128=framelog=info','-f','null','-'],{maxBuffer:1<<26}),ML=[...pad.stderr.matchAll(/ M:\s*(-?[\d.]+)/g)].map(m=>+m[1]).filter(v=>v>-90);if(!ML.length)throw Error('no loudness '+q.id);const g=Math.min(30,-13.5+dv-Math.max(...ML));
 await run('ffmpeg',['-v','error','-y','-i',w2,'-af',`highpass=f=60,volume=${g.toFixed(2)}dB,alimiter=limit=0.89:level=0:attack=3:release=60,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,afade=t=in:d=0.004`,'-ar','44100','-c:a','libmp3lame','-b:a','128k',o]);
 const d=+(await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',o])).stdout;out[q.id]={...q,d,b64:fs.readFileSync(o).toString('base64')};console.log(q.id,d.toFixed(2),'gain',g.toFixed(1),q.text);};
const J=ALL.slice();await Promise.all(Array.from({length:4},async()=>{while(J.length)await one(J.shift());}));fs.writeFileSync('voices.json',JSON.stringify(ALL.filter(q=>!q.opt).map(q=>out[q.id])));
