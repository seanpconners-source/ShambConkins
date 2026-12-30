// OUR OWN MP3 DECODER (owner, Dec 30: "No voices are heard on my friends iphone... be sure this works on all devices"). Every device decodes
// MP3 a little differently, and iPhones are the pickiest: one that refuses a clip, or never answers, left the game without a voice and without
// a word about it. gameAudio.js decode() asks the browser first and comes here when it says no, so a clip that is on the device can always be
// heard. minimp3 (CC0) as 20 KB of WebAssembly: tools/mp3. The test: tests/voices-ios.mjs + tests/mp3.mjs.
//   decodeMp3(ArrayBuffer | Uint8Array) -> Promise<{rate, channels:[Float32Array, ...]}>
const IN=65536;let lib=null;
const bytesOf=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u;};
const load=()=>lib||(lib=WebAssembly.instantiate(bytesOf(require("src/data/mp3Wasm.js").WASM),{}).then(r=>(r.instance||r).exports).catch(e=>{lib=null;throw e;}));
const word=(u,i)=>String.fromCharCode(u[i],u[i+1],u[i+2],u[i+3]);
// where the sound starts (behind an ID3 tag)
function startOf(u){return u.length>10&&word(u,0).startsWith('ID3')?10+((u[6]&127)<<21|(u[7]&127)<<14|(u[8]&127)<<7|u[9]&127):0;}
const isMp3=u=>u.length>16&&(word(u,0).startsWith('ID3')||u[0]===255&&(u[1]&0xe0)===0xe0&&(u[1]&6)===2);
// the first frame may be a note from the encoder (no sound in it): how many samples to leave out at both ends
function noteOf(u,i){const end=Math.min(u.length-160,i+44);for(let k=i+4;k<end;k++){const w=word(u,k);if(w!=='Xing'&&w!=='Info')continue;let p=k+8;const f=u[k+7];if(f&1)p+=4;if(f&2)p+=4;if(f&4)p+=100;if(f&8)p+=4;
  const tag=word(u,p)==='LAME'||word(u,p).startsWith('Lav');return tag?{head:(u[p+21]<<4|u[p+22]>>4)+529,tail:Math.max(0,((u[p+22]&15)<<8|u[p+23])-529)}:{head:0,tail:0};}return null;}
let busy=Promise.resolve();// one at a time: the decoder keeps the last frame's state
function decodeMp3(bytes){const job=busy.then(()=>run(bytes));busy=job.catch(()=>{});return job;}
async function run(bytes){const u=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),x=await load(),out=[];let i=startOf(u),rate=0,ch=0,n=0;const note=noteOf(u,i);x.reset();let t=performance.now(),first=!!note;
 while(i<u.length-4){const len=Math.min(4096,u.length-i);new Uint8Array(x.memory.buffer,x.input(),IN).set(u.subarray(i,i+len));const got=x.frame(len),used=x.used();if(!used)break;i+=used;if(!got)continue;
  if(first){first=false;continue;}if(!rate){rate=x.rate();ch=x.channels();}else if(x.rate()!==rate||x.channels()!==ch)continue;
  out.push(new Float32Array(x.memory.buffer,x.output(),got*ch).slice());n+=got;if(performance.now()-t>24){await new Promise(r=>setTimeout(r,0));t=performance.now();x.memory;}}
 if(!n)throw new Error('no MP3 sound in it');const a=Math.min(n,note?.head||0),b=Math.max(a+1,n-(note?.tail||0)),L=Array.from({length:ch},()=>new Float32Array(b-a));let at=0;
 for(const f of out){const m=f.length/ch;for(let k=0;k<m;k++,at++)if(at>=a&&at<b)for(let c=0;c<ch;c++)L[c][at-a]=f[k*ch+c];}return {rate,channels:L};}
Object.assign(exports,{decodeMp3,isMp3});
