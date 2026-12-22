// The studio audience chanting "WHEEL! OF! FORTUNE!" at the top of the show (owner, Dec 21: "the crowd needs to chant Wheel... of...
// Fortune!!! at the beginning exactly like the real show"). Free: fish.audio s2.1-pro-free with public everyday voices (the same
// crowd voices as tools/gameshow/tpir-crowd.mjs). Each voice shouts each WORD on its own, then ffmpeg puts every voice's word on
// the same beat (a few ms apart, spread left/right, a little room), so the whole room hits WHEEL, OF and FORTUNE together, with
// cheering after -> assets/music/wof-chant-<n>.mp3 (showSound crowd('chant')).
//   NODE_USE_ENV_PROXY=1 node tools/wof/wof-chant.mjs [--mix-only]
// Raw shouts are kept in local-test-reports/wof-chant-raw (not in the repo). The key comes from the network proxy; never commit one.
import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const mixOnly=process.argv.includes('--mix-only'),RAW='local-test-reports/wof-chant-raw',OUT='assets/music';
const KEY=process.env.FISH_API_KEY||'proxy-injected',MODEL='s2.1-pro-free';
const VOICES=['35a41c4c9e754e49a124a4bab5aa47e6','802e3bc2b27e49c2995d23ef70e6ac89','f48d143a59a946ab87c0130fd081f349','e9b134e4c0b547a3894793be502314f1',
 'a3b3f0a9c49340bd8fa722d83c81cb08','15742afadec44b82bf52f7bb62b83f83','9259a7392c454a1eb6436141abb5a558','52e0660e03fe4f9a8d2336f67cab5440',
 '711cf3ed00ab441a8f54a45058047b7a','536d3a5e000945adb7038665781a4aca','85d6a6c915f545b399b0bfb358244fb9','933563129e564b19a115bedd57b7406a'];
// the words and where each one lands (seconds): the show's chant is three even, punched beats, FORTUNE held a touch
const WORDS=[['wheel','(shouting) Wheel!',0],['of','(shouting) Of!',.62],['fortune','(shouting) Fortune!',1.24]];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function tts(text,ref){for(let i=0;i<8;i++){let r;
 try{r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{'Authorization':'Bearer '+KEY,'Content-Type':'application/json','model':MODEL},
  body:JSON.stringify({text,reference_id:ref,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal',temperature:.8,top_p:.8})});}
 catch(e){console.log('   network error, retrying:',e.cause?.code||e.message);await sleep(5000*(i+1));continue;}
 if(r.ok&&(r.headers.get('content-type')||'').includes('audio'))return Buffer.from(await r.arrayBuffer());
 const msg=await r.text().catch(()=>'');console.log('  ',r.status,msg.slice(0,120));if(r.status===401||r.status===402)throw new Error('fish.audio refused: '+r.status+' (stop: it must stay free)');await sleep(5000*(i+1));}
 throw new Error('gave up');}
fs.mkdirSync(RAW,{recursive:true});
for(const v of VOICES)for(const [w,text] of WORDS){const out=path.join(RAW,`${w}--${v.slice(0,6)}.wav`);if(fs.existsSync(out)||mixOnly)continue;
 console.log(w,v.slice(0,6));const raw=await tts(text,v),tmp=out+'.tmp.mp3';fs.writeFileSync(tmp,raw);
 // trim the silence both ends so the word starts at 0
 execFileSync('ffmpeg',['-v','error','-y','-i',tmp,'-af','silenceremove=start_periods=1:start_threshold=-38dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,loudnorm=I=-16:TP=-1.5','-ac','1','-ar','44100',out]);fs.unlinkSync(tmp);await sleep(400);}
let seed=11;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
for(let n=1;n<=2;n++){const ins=[],parts=[];let k=0;
 for(const v of VOICES)for(const [w,,at] of WORDS){const f=path.join(RAW,`${w}--${v.slice(0,6)}.wav`);if(!fs.existsSync(f))continue;ins.push(f);
  const d=Math.round((.15+at+(rnd()-.5)*.07)*1000),vol=(.5+rnd()*.4).toFixed(2),p=rnd(),rate=(.95+rnd()*.1).toFixed(3);
  parts.push(`[${k}:a]asetrate=44100*${rate},aresample=44100,adelay=${d}|${d},volume=${vol},pan=stereo|c0=${(1-p).toFixed(2)}*c0|c1=${p.toFixed(2)}*c0[a${k}]`);k++;}
 // the cheer that breaks out after FORTUNE (the show's own applause bed)
 ins.push(path.join(OUT,'wof-cheer.mp3'));parts.push(`[${k}:a]adelay=1900|1900,volume=0.8[a${k}]`);k++;
 const mix=`${parts.join(';')};${parts.map((_,i)=>`[a${i}]`).join('')}amix=inputs=${k}:normalize=0:duration=longest,aecho=0.8:0.6:38|71:0.25|0.16,highpass=f=120,lowpass=f=8000,atrim=0:5.2,afade=t=out:st=4.2:d=1,loudnorm=I=-16:TP=-1.5[o]`;
 const out=path.join(OUT,`wof-chant-${n}.mp3`);execFileSync('ffmpeg',['-v','error','-y',...ins.flatMap(f=>['-i',f]),'-filter_complex',mix,'-map','[o]','-ac','2','-ar','44100','-b:a','160k',out]);console.log('mixed',out);seed+=97;}
