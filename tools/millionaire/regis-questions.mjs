// REGIS READS EVERY QUESTION AND ITS FOUR ANSWERS (owner, Dec 24: "just like on the real show"), FREE: fish.audio's s2.1-pro-free with real
// Regis clips as the sample, like regis-voice.mjs. One clip per question ("<question> A: .. B: .. C: .. D: ..", answers in the fixed order of
// orderOf() in millionaireQuestions.js; the Fastest Finger ones only the question), and WHEN each letter starts, so the game shows an answer
// as he says it. PACKED (the website may hold 20,000 files): 8 clips one after the other in assets/music/wm-qp-<n>.mp3, listed in
// src/data/regisQuestions.js. Single clips stay in local-test-reports/wm-q (not in git); when they're gone they are cut out of the packs again.
//   NODE_USE_ENV_PROXY=1 node tools/millionaire/regis-questions.mjs [--only=<regex on id>] [--force] [--dry] [--cues] [--jobs=5] [--mins=<stop after>]
//   --pack = only pack what's there. Run it again for new or changed questions: it makes what's missing. FISH_API_KEY outside the cloud.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFile} from 'node:child_process';import {promisify} from 'node:util';
import {req} from '../../tests/load.mjs';
const run=promisify(execFile),{WM_QUESTIONS,WM_FASTEST,orderOf}=req('src/data/millionaireQuestions.js'),{REGIS_MOODS}=req('src/data/regisVoice.js');
const arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,JOBS=+arg('jobs')||5,MINS=+arg('mins')||1e9,PER=8,OUT='assets/music',RAW='local-test-reports/wm-q',INDEX='src/data/regisQuestions.js',KEY=process.env.FISH_API_KEY||'proxy-injected',tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wmq-'));
// words for the ear
const FIX=[[/(\w)`(\w)/g,"$1'$2"],[/°?([\d.]+)°? (Million|Billion) ([FC])\b/g,(m,n,u,s)=>`${n} ${u} degrees ${s==='F'?'Fahrenheit':'Celsius'}`],[/[\u200e\u200f\u200b]/g,''],[/AC\/DC/g,'A C D C'],[/M\*A\*S\*H/g,'MASH'],[/P!nk/g,'Pink'],[/\*NSYNC/g,'NSYNC'],[/f\*\*\*/gi,'fuck'],[/F\*\*kin[`']?/gi,"Fuckin'"],[/Q\*Bert/gi,'Cue Bert'],[/colou?r\/colou?r/gi,'color'],[/continent\/s/g,'continent'],
 [/Ctrl \+ (\w)/g,'Control $1'],[/Alt \+ (\w)/g,'Alt $1'],[/C\+\+/g,'C plus plus'],[/K\+/g,'K plus'],[/\(\+\) and \(-\)/g,'plus and minus'],[/(\d+)[′'] ?(\d+)[″"]/g,'$1 foot $2'],[/²/g,' squared'],[/³/g,' cubed'],[/\*(\w+)\*/g,'$1'],
 [/\b([A-Z]) = ([A-Z]) ?\* ?([A-Z])\b/g,'$1 equals $2 times $3'],[/\b([A-Z]) = ([A-Z]) ?\/ ?([A-Z])\b/g,'$1 equals $2 over $3'],[/ = /g,' equals '],[/(^|\s)[-−](\d)/g,'$1negative $2'],[/(^|\s)\+(\d)/g,'$1positive $2'],[/(\w)\+(\d)/g,'$1 plus $2'],
 [/\bthe (\d)\/(\d)\b/g,'the $1 $2'],[/^(\d{1,2})\/(\d{1,2})$/,'$1 $2'],[/(\d)\s*°\s*C\b/g,'$1 degrees Celsius'],[/(\d)\s*°\s*F\b/g,'$1 degrees Fahrenheit'],[/°C/g,'degrees Celsius'],[/°F/g,'degrees Fahrenheit'],[/°/g,' degrees'],
 [/_+/g,'blank'],[/#(\d)/g,'number $1'],[/\s*&\s*/g,' and '],[/([a-z])\s*\/\s*([A-Za-z])/g,(m,a,b)=>/[A-Z]/.test(b)?`${a}, ${b}`:`${a} or ${b}`],[/\s*\/\s*/g,', '],[/[“”"`]/g,'"'],[/[‘’ʻ]/g,"'"],[/\s+[–—]\s+/g,', '],[/\s+/g,' ']];
const say=t=>FIX.reduce((s,[a,b])=>s.replace(a,b),String(t)).trim();
const SIGN={'&':'ampersand','@':'the at sign','#':'the pound sign','%':'the percent sign','*':'the asterisk','!':'the exclamation point','?':'the question mark','$':'the dollar sign','+':'plus','-':'minus','=':'equals',';':'the semicolon',':':'the colon',',':'the comma','.':'the period'};
const ans=t=>SIGN[t]||say(t).replace(/([^A-Z.])[.]+$/,'$1').replace(/^"(.*)"$/,'$1');
const ALL=[...WM_QUESTIONS.flat().map(q=>{const o=orderOf(q);return {id:q.id,mood:q.rung>=10?'serious':'hype',q:say(q.q),a:o.map(i=>ans(q.answers[i]))};}),...WM_FASTEST.map(q=>({id:q.id,mood:'hype',q:say(q.q),a:[]}))];
const words=x=>x.q+x.a.map((a,i)=>`\n\n${'ABCD'[i]}: ${a}.`).join(''),hash=t=>{let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36);},fileOf=x=>path.join(RAW,x.id+'.mp3'),cueOf=x=>path.join(RAW,x.id+'.json');
fs.mkdirSync(RAW,{recursive:true});
if(fs.existsSync(INDEX)){const {CLIPS}=req(INDEX),Q=new Map(ALL.map(q=>[q.id,q]));for(const [id,[pack,at,len,h,...cues]] of CLIPS){const x=Q.get(id);if(!x||hash(words(x))!==h)continue;if(!fs.existsSync(fileOf(x))){fs.writeFileSync(fileOf(x),fs.readFileSync(path.join(OUT,`wm-qp-${pack}.mp3`)).subarray(at,at+len));fs.writeFileSync(cueOf(x),JSON.stringify({h,cues}));}}}
const made=x=>{try{return JSON.parse(fs.readFileSync(cueOf(x))).h===hash(words(x))&&fs.existsSync(fileOf(x));}catch{return false;}};
const jobs=ALL.filter(x=>(!only||only.test(x.id))&&(arg('force')||!made(x)));console.log(jobs.length,'of',ALL.length,'to make');if(arg('dry')){jobs.slice(0,40).forEach(x=>console.log(x.id,words(x).replace(/\n+/g,' ')));process.exit(0);}
function pack(){const l=ALL.filter(made),rows=[];for(const f of fs.readdirSync(OUT))if(/^wm-qp-\d+\.mp3$/.test(f))fs.rmSync(path.join(OUT,f));
 for(let n=0;n*PER<l.length;n++){let at=0;const bufs=l.slice(n*PER,n*PER+PER).map(x=>{const b=fs.readFileSync(fileOf(x)),{h,cues}=JSON.parse(fs.readFileSync(cueOf(x)));rows.push([x.id,n,at,b.length,h,...cues].join(' '));at+=b.length;return b;});fs.writeFileSync(path.join(OUT,`wm-qp-${n}.mp3`),Buffer.concat(bufs));}
 fs.writeFileSync(INDEX,`// Made by tools/millionaire/regis-questions.mjs, don't edit: where Regis reads each Millionaire question. id, pack (assets/music/wm-qp-<pack>.mp3),\n// first byte, length, a hash of the words he says (changed words = the tool makes the clip again), then the hundredths of a second where he\n// says A, B, C, D and where the clip ends (Fastest Finger questions: only the end).\nconst RAW=\`\n${rows.join('\n')}\n\`;\nconst CLIPS=new Map(RAW.trim().split('\\n').map(l=>{const [id,pack,at,len,h,...cues]=l.split(' ');return [id,[+pack,+at,+len,h,...cues.map(Number)]];}));\nObject.assign(exports,{CLIPS});\n`);
 console.log(l.length,'clips in',Math.ceil(l.length/PER),'packs');}
if(arg('pack')){pack();process.exit(0);}
// msgpack (JSON base64 samples are refused)
const enc=v=>{if(v===true)return Buffer.from([0xc3]);if(typeof v==='number'){const b=Buffer.alloc(5);b[0]=0xce;b.writeUInt32BE(v,1);return b;}
 const head=(t,n)=>{const h=Buffer.alloc(5);h[0]=t;h.writeUInt32BE(n,1);return h;};if(Buffer.isBuffer(v))return Buffer.concat([head(0xc6,v.length),v]);if(typeof v==='string'){const s=Buffer.from(v);return Buffer.concat([head(0xdb,s.length),s]);}
 if(Array.isArray(v))return Buffer.concat([head(0xdd,v.length),...v.map(enc)]);const ks=Object.keys(v);return Buffer.concat([head(0xdf,ks.length),...ks.flatMap(k=>[enc(k),enc(v[k])])]);};
const REFS=Object.fromEntries(['hype','serious'].map(m=>[m,REGIS_MOODS[m].refs.map(([k,text])=>({audio:fs.readFileSync(path.join(OUT,`wm-regis-${k}.mp3`)),text}))]));
// where he starts each letter: the four pauses that split the clip best into pieces as long as their words should take, long pauses first
const need=t=>.25+t.replace(/\d/g,'xxxx').length*.062;
function letters(sil,end,x){const want=[need(x.q),...x.a.map(a=>.75+need(a))],sum=want.reduce((a,b)=>a+b,0),k=end/sum,S=sil.filter(q=>q.to>.4&&q.to<end-.3);let best=null;
 // "[pause] B [pause] Taxi": the letter is a short sound between two pauses, so a cut is good when one follows and bad when it IS the second one
 const gap=(a,b)=>a&&b?b.to-a.to:9,after=S.map((q,n)=>{const g=gap(q,S[n+1]);return g>.22&&g<.95?-.45:.15;}),mid=S.map((q,n)=>{const g=gap(S[n-1],q);return g>.22&&g<.95&&S[n-1].d>.17?.45:0;});
 const go=(i,from,n0,cost,out)=>{if(best&&cost>=best.cost)return;if(i===4){const d=end-from;const c=cost+((d-want[4]*k)**2)/(want[4]*k);if(!best||c<best.cost)best={cost:c,out};return;}
  for(let n=n0;n<S.length;n++){const d=S[n].to-from;if(d>want[i]*k*2.6+1)break;go(i+1,S[n].to,n+1,cost+((d-want[i]*k)**2)/(want[i]*k)+Math.max(0,.45-S[n].d)*1.2+after[n]+mid[n],[...out,S[n].to]);}};go(0,0,0,0,[]);return best;}
async function listen(f,x){const {stderr}=await run('ffmpeg',['-hide_banner','-i',f,'-af','silencedetect=noise=-36dB:d=0.1','-f','null','-']),end=await dur(f),sil=[...stderr.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)].map(m=>({to:+m[1],d:+m[2]}));return {end,cut:x.a.length?letters(sil,end,x):{cost:0,out:[]}};}
const cuesFor=(cut,end,x)=>[...(cut?.out||x.a.map((_,i)=>end*(.45+i*.14))),end].map(v=>Math.round(v*100));
async function make(x){const text=words(x),raw=path.join(tmp,x.id+'.mp3'),t=path.join(tmp,x.id+'.t.mp3'),exp=need(x.q)+x.a.reduce((s,a)=>s+.75+need(a),0);let best=null;
 for(let n=0,busy=0;n<4;n++){const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/msgpack',model:'s2.1-pro-free'},body:enc({text,format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal',references:REFS[x.mood]})});
  if(r.status===429||r.status>=500){if(++busy>8)throw new Error(`fish.audio ${r.status}, still busy`);await new Promise(q=>setTimeout(q,2500*busy));n--;continue;}if(!r.ok)throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0,200)}`);
  fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));
  await run('ffmpeg',['-v','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5:LRA=11','-ac','1','-ar','32000','-b:a','48k','-write_xing','0','-id3v2_version','0',t]);
  const {end,cut}=await listen(t,x);let bad=Math.max(0,exp*.5-end)+Math.max(0,end-exp*1.75-1.5);if(!cut)bad+=5;else bad+=Math.max(0,cut.cost-2.2);
  if(!best||bad<best.bad){best={bad,end,cut};fs.copyFileSync(t,fileOf(x));}if(!bad)break;}
 fs.writeFileSync(cueOf(x),JSON.stringify({h:hash(text),cues:cuesFor(best.cut,best.end,x)}));if(best.bad)console.log('check',x.id,best.bad.toFixed(1),best.end.toFixed(1)+'s for',exp.toFixed(1),text.replace(/\n+/g,' ').slice(0,110));}
const dur=async f=>+(await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f])).stdout;
// --cues = listen to the clips that are there again (after changing letters())
if(arg('cues')){const l=ALL.filter(x=>x.a.length&&made(x));await Promise.all(Array.from({length:6},async()=>{while(l.length){const x=l.pop(),{end,cut}=await listen(fileOf(x),x);fs.writeFileSync(cueOf(x),JSON.stringify({h:hash(words(x)),cues:cuesFor(cut,end,x)}));}}));pack();process.exit(0);}
let done=0,stop=null;const t0=Date.now();await Promise.all(Array.from({length:JOBS},async()=>{while(jobs.length&&!stop&&Date.now()-t0<MINS*6e4){const j=jobs.shift();try{await make(j);if(++done%100===0)console.log(done,'made,',jobs.length,'to go,',((Date.now()-t0)/1000|0)+'s');}catch(e){stop=e;}}}));
if(stop){console.error('STOPPED:',stop.message);process.exit(1);}console.log('done',done);if(!jobs.length||arg('mins'))pack();
