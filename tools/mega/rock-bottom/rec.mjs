// rec.mjs [regex] [takes] : draft takes, free model, 4 at a time, from the project root
import fs from 'node:fs';import {req} from '/home/user/ShambConkins/tests/load.mjs';const {CAST}=req('src/data/megaVoice.js'),O=process.env.S+'/rc/v/',only=process.argv[2]&&new RegExp(process.argv[2]),N=+process.argv[3]||3;
const mpk=v=>{const L=(t,n)=>{const b=Buffer.alloc(5);b[0]=t;b.writeUInt32BE(n,1);return b;};if(Buffer.isBuffer(v))return Buffer.concat([L(0xc6,v.length),v]);if(typeof v==='number')return L(0xce,v);if(typeof v==='string'){const s=Buffer.from(v);return Buffer.concat([L(0xdb,s.length),s]);}if(Array.isArray(v))return Buffer.concat([L(0xdd,v.length),...v.map(mpk)]);const e=Object.entries(v);return Buffer.concat([L(0xdf,e.length),...e.flatMap(([k,q])=>[mpk(k),mpk(q)])]);};
const W="I've got you. [pause] A good boy. [pause] I know. [pause] You missed a spot. [pause] Behind the couch.";
const P={
 // white Mylo: all his lines in one breath, so it stays one person
 wa:['mylo','[calm, quiet, steady, completely sure of himself] '+W],
 wb:['mylo','[calm, controlled, quiet fury held back, every word certain] '+W],
 wc:['mylo','[low, calm, intense, unafraid, staring him down] '+W],
 wd:['mylo',"I'm not shaking anymore. [pause] "+W],
 gb:['mylo','[quiet, through clenched teeth, shaking with rage, not shouting] Give them back. [pause] Give them back.'],
 s10:['suck',"[terrified, stunned, backing away, barely a whisper] What... [pause] What are you?"],
 s9:['suck',"[alarmed, losing control, afraid] All that power... [pause] Where is it coming from?"],
 s8:['suck',"[very calm, gentle, slow, cruel] They all stood in front of you. [pause] And now they are gone. [pause] Because you were too afraid."],
 s5:['suck',"[very calm, gentle, slow, terrifying] Everything they ever knew about you. [pause] I will swallow it myself. [pause] And you will watch."],
 s6:['suck',"[very calm, gentle, slow, satisfied] There. [pause] Now nobody in the world knows you. [pause] As if you had never been born."],
 s7:['suck',"[very calm, gentle, quiet, cruel] Nobody's. [pause] He is nobody's dog."],
 h1:['mylo','[straining, holding on with all his strength, quiet, trembling] Sean. [pause] KC. [pause] Amber.'],
 h2:['mylo','[straining harder, in pain, quiet, trembling] KC. [pause] Amber.'],
 h3:['mylo','[begging, voice breaking, quiet, almost crying] Please. [pause] Not her.'],
 s11:['suck',"[frightened, shocked, voice trembling, retreating] What... [pause] What ARE you?"],
 n5:['tell',"[grave, slow, quiet, rising] Everything he ever felt comes up at once. [pause] The fear. [pause] The love. [pause] The rage. [pause] And he can't hold it back anymore."]};
const jobs=[];for(let n=0;n<N;n++)for(const [k,[v,t]] of Object.entries(P))if(!only||only.test(k))if(!fs.existsSync(O+k+'-'+n+'.mp3'))jobs.push([k+'-'+n,v,t]);console.log(jobs.length);let ok=0;
await Promise.all(Array.from({length:4},async()=>{while(jobs.length){const [f,v,text]=jobs.shift(),c=CAST[v];for(let i=0;i<5;i++){try{const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',signal:AbortSignal.timeout(240000),headers:{Authorization:'Bearer x','Content-Type':'application/msgpack',model:'s3-pro-free'},body:mpk({text,format:'mp3',mp3_bitrate:192,latency:'normal',language:'en',references:[{audio:fs.readFileSync(c.seed),text:c.said}]})});if(!r.ok){console.log(f,r.status,(await r.text()).slice(0,160));if(r.status===402||r.status===401)process.exit(1);await new Promise(q=>setTimeout(q,4000));continue;}fs.writeFileSync(O+f+'.mp3',Buffer.from(await r.arrayBuffer()));ok++;console.log(f,'ok',new Date().toISOString().slice(14,19));break;}catch(e){console.log(f,e.message);}}}}));console.log('made',ok);
