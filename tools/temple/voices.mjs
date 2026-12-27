// LEGENDS OF THE HIDDEN TEMPLE: every spoken line, free with fish.audio (model s2.1-pro-free) and two of its own stock voices. Nobody's real voice is
// copied: Olmec = "Adrian", slowed down and put in a stone hall; the host = "Energetic Male". Words come from src/data/templeLines.js + templeLegends.js.
// PACKED (the website may hold 20,000 files): 16 clips one after the other in assets/music/loht-vp-<n>.mp3, listed in src/data/templeVoice.js.
//   NODE_USE_ENV_PROXY=1 node tools/temple/voices.mjs [--only=<regex>] [--force] [--dry] [--pack] [--jobs=5] [--mins=<stop after>]
// Run it again after changing a line: it makes what's missing or reworded (single clips stay in local-test-reports/loht-v, not in git; when they are
// gone they are cut out of the packs again). FISH_API_KEY outside the cloud; never commit a key.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFile} from 'node:child_process';import {promisify} from 'node:util';
import {req} from '../../tests/load.mjs';
const run=promisify(execFile),{LINES}=req('src/data/templeLines.js'),{LEGENDS,orderOf}=req('src/data/templeLegends.js');
const REF={o:'bf322df2096a46f18c579d0baa36f41d',k:'802e3bc2b27e49c2995d23ef70e6ac89'},arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,PER=16,OUT='assets/music',RAW='local-test-reports/loht-v',INDEX='src/data/templeVoice.js',KEY=process.env.FISH_API_KEY||'proxy-injected',MINS=+arg('mins')||1e9,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'loht-'));
const say=t=>t.replace(/Zheng He/g,'Jung Huh').replace(/qilin/g,'chee-lin').replace(/Nyame/g,'Nyah-may').replace(/Tycho Brahe/g,'Tie-ko Brah-hee').replace(/Tycho/g,'Tie-ko').replace(/Troffea/g,'Troff-ay-ah').replace(/Cambyses/g,'Cam-bye-seez').replace(/Pelusium/g,'Pell-oo-see-um').replace(/Peruggia/g,'Peh-roo-jah').replace(/Berthier/g,'Bear-tee-ay').replace(/\{.*?\}/g,'').replace(/\.\.\./g,'...').replace(/[’]/g,"'");
const list=[...LINES.map(([k,w,t])=>[k,w,t])];
for(const L of LEGENDS){list.push(['T-'+L.id,'o',L.title+'!']);L.pages.forEach((t,i)=>list.push([`L-${L.id}-${i}`,'o',t]));L.games.forEach((g,i)=>list.push([`G-${L.id}-${i}`,'o',g[3]]));
 L.q.forEach((q,i)=>{list.push([`Q-${L.id}-${i}`,'o',q[0]]);const o=orderOf(L.id,i).map(j=>q[1+j]);list.push([`A-${L.id}-${i}`,'o',`${o[0]}? ${o[1]}? Or, ${/^(A|An|The|It|They|He|She|Yes|No|On|In|To|With|When|Under|Behind|About|Having|Being|Because)\b/.test(o[2])?o[2][0].toLowerCase()+o[2].slice(1):o[2]}?`]);});}
const hash=t=>{let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36);},ALL=list.map(([k,w,t])=>({k,w,t,h:hash(w+say(t))})),fileOf=x=>path.join(RAW,`${x.k}.${x.h}.mp3`);
fs.mkdirSync(RAW,{recursive:true});
if(fs.existsSync(INDEX)){const {CLIPS}=req(INDEX),M=new Map(ALL.map(x=>[x.k,x]));for(const [k,[p,at,len,h]] of CLIPS){const x=M.get(k);if(x&&x.h===h&&!fs.existsSync(fileOf(x))&&fs.existsSync(path.join(OUT,`loht-vp-${p}.mp3`)))fs.writeFileSync(fileOf(x),fs.readFileSync(path.join(OUT,`loht-vp-${p}.mp3`)).subarray(at,at+len));}}
const made=x=>fs.existsSync(fileOf(x)),dur=async f=>+(await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f])).stdout;
async function pack(){const l=ALL.filter(made),rows=[];for(const f of fs.readdirSync(OUT))if(/^loht-vp-\d+\.mp3$/.test(f))fs.rmSync(path.join(OUT,f));const D=[];for(let i=0;i<l.length;i+=12)D.push(...await Promise.all(l.slice(i,i+12).map(x=>dur(fileOf(x)))));
 for(let n=0;n*PER<l.length;n++){let at=0;const bufs=l.slice(n*PER,n*PER+PER).map((x,i)=>{const b=fs.readFileSync(fileOf(x));rows.push([x.k,n,at,b.length,x.h,Math.round(D[n*PER+i]*100)].join(' '));at+=b.length;return b;});fs.writeFileSync(path.join(OUT,`loht-vp-${n}.mp3`),Buffer.concat(bufs));}
 fs.writeFileSync(INDEX,`// Made by tools/temple/voices.mjs, don't edit: where every spoken line of Legends of the Hidden Temple is. key, pack (assets/music/loht-vp-<pack>.mp3),\n// first byte, length, a hash of the words (changed words = the tool makes the clip again), hundredths of a second.\nconst RAW=\`\n${rows.join('\n')}\n\`;\nconst CLIPS=new Map(RAW.trim().split('\\n').filter(Boolean).map(l=>{const [k,p,at,len,h,d]=l.split(' ');return [k,[+p,+at,+len,h,+d]];}));\nObject.assign(exports,{CLIPS});\n`);
 console.log(l.length,'of',ALL.length,'clips in',Math.ceil(l.length/PER),'packs',(D.reduce((a,b)=>a+b,0)/60).toFixed(1),'minutes');}
if(arg('pack')){await pack();process.exit(0);}
const jobs=ALL.filter(x=>(!only||only.test(x.k))&&(arg('force')||!made(x)));console.log(jobs.length,'of',ALL.length,'to make');if(arg('dry')){jobs.slice(0,60).forEach(x=>console.log(x.k,x.w,say(x.t)));process.exit(0);}
const STONE='asetrate=44100*0.8,aresample=44100,atempo=1.13,bass=g=4:f=110,aecho=0.85:0.55:41|67|113:0.30|0.20|0.10,',TRIM='silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.08,areverse,';
async function make(x){const text=say(x.t),raw=path.join(tmp,x.k+'.mp3'),want=(x.w==='o'?.9:.5)+text.length*(x.w==='o'?.072:.056);let best=null;
 for(let n=0,busy=0;n<3;n++){const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json',model:'s2.1-pro-free'},body:JSON.stringify({text,reference_id:REF[x.w],format:'mp3',mp3_bitrate:128,normalize:true,latency:'normal'})});
  if(r.status===429||r.status>=500){if(++busy>8)throw new Error(`fish.audio ${r.status}, still busy`);await new Promise(q=>setTimeout(q,2500*busy));n--;continue;}if(!r.ok)throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0,200)}`);
  fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));const t=raw+'.t.mp3';
  await run('ffmpeg',['-v','error','-y','-i',raw,'-af','aresample=44100,'+TRIM+(x.w==='o'?STONE:'')+'loudnorm=I=-16:TP=-1.5:LRA=11','-ac','1','-ar','32000','-b:a','56k','-write_xing','0','-id3v2_version','0',t]);
  const d=await dur(t),off=Math.abs(Math.log(d/want));if(!best||off<best.off){best={off,d};fs.copyFileSync(t,fileOf(x));}if(off<.42)break;}
 if(best.off>.5)console.log('check',x.k,best.d.toFixed(1)+'s for',want.toFixed(1),x.t.slice(0,80));}
let done=0,stop=null;const t0=Date.now();await Promise.all(Array.from({length:+arg('jobs')||5},async()=>{while(jobs.length&&!stop&&Date.now()-t0<MINS*6e4){const j=jobs.shift();try{await make(j);if(++done%50===0)console.log(done,'made,',jobs.length,'to go,',((Date.now()-t0)/1000|0)+'s');}catch(e){stop=e;}}}));
await pack();if(stop){console.error('STOPPED:',stop.message);process.exit(1);}console.log('done',done);
