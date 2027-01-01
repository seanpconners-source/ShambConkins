import fs from 'node:fs';import {req} from '/home/user/ShambConkins/tests/load.mjs';const {CAST}=req('src/data/megaVoice.js'),O=process.env.S+'/rb/v/',only=process.argv[2]&&new RegExp(process.argv[2]),N=+process.argv[3]||3;
const mpk=v=>{const L=(t,n)=>{const b=Buffer.alloc(5);b[0]=t;b.writeUInt32BE(n,1);return b;};if(Buffer.isBuffer(v))return Buffer.concat([L(0xc6,v.length),v]);if(typeof v==='number')return L(0xce,v);if(typeof v==='string'){const s=Buffer.from(v);return Buffer.concat([L(0xdb,s.length),s]);}if(Array.isArray(v))return Buffer.concat([L(0xdd,v.length),...v.map(mpk)]);const e=Object.entries(v);return Buffer.concat([L(0xdf,e.length),...e.flatMap(([k,q])=>[mpk(k),mpk(q)])]);};
const P={
 s1:['suck',"[very calm, gentle, slow, terrifying] It's almost morning. [pause] One more breath, and she belongs to me."],
 s2:['suck',"[very calm, gentle, slow, satisfied] Morning. [pause] Now nobody remembers. [pause] Not even you."],
 s3:['suck',"[calm, impatient, cold] Move. [pause] You don't even know her name."],
 s4:['suck',"[low, disturbed, uneasy, quiet] Then what are you?"],
 m1:['mylo',"[whispering, straining, holding on with all his strength] Sean. [short pause] KC. [short pause] Loki. [short pause] Amber."],
 m2:['mylo',"[whispering, straining, in pain, trembling] KC. [short pause] Loki. [short pause] Amber."],
 m3:['mylo',"[whispering, weak, desperate, trembling] Loki. [pause] Amber."],
 m4:['mylo',"[whispering, almost gone, breath trembling] Amber. [pause] Amber."],
 m5:['mylo','[deep, slow, completely calm, cold certainty] Get behind me.'],
 m6:['mylo','[deep, slow, completely calm, cold certainty] No.'],
 n1:['tell',"[grave, slow, quiet, sad] Mylo doesn't know where he is. [pause] He doesn't know his own name."],
 n2:['tell',"[grave, slow, quiet, sad] He promised somebody something. [pause] He doesn't remember who. [pause] He doesn't remember what."],
 n3:['tell',"[quiet, slow, moved, warm] But he gets up."],
 n4:['tell',"[grave, slow, quiet, awed] Lord Suckulon has taken everything from him. [long pause] Even his fear."]};
const jobs=[];for(const [k,[v,t]] of Object.entries(P))if(!only||only.test(k))for(let n=0;n<N;n++)if(!fs.existsSync(O+k+'-'+n+'.mp3'))jobs.push([k+'-'+n,v,t]);console.log(jobs.length);let ok=0;
await Promise.all(Array.from({length:4},async()=>{while(jobs.length){const [f,v,text]=jobs.shift(),c=CAST[v];for(let i=0;i<5;i++){try{const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',signal:AbortSignal.timeout(240000),headers:{Authorization:'Bearer x','Content-Type':'application/msgpack',model:'s3-pro-free'},body:mpk({text,format:'mp3',mp3_bitrate:192,latency:'normal',language:'en',references:[{audio:fs.readFileSync(c.seed),text:c.said}]})});if(!r.ok){console.log(f,r.status,(await r.text()).slice(0,160));if(r.status===402||r.status===401)process.exit(1);await new Promise(q=>setTimeout(q,4000));continue;}fs.writeFileSync(O+f+'.mp3',Buffer.from(await r.arrayBuffer()));ok++;console.log(f,'ok');break;}catch(e){console.log(f,e.message);}}}}));console.log('made',ok);
