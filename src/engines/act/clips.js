// THE SPOKEN LINES OF A GAME, one file per voice (Mega Mylo, Louder Than Hell). clipStore('mega-vo-') -> file(voice) = the whole file, get(ctx,voice,[byte,
// length]) = that line, decoded; the last KEEP stay. Asking early (nobody waits for the answer) = the line is there the moment it is needed.
// A file that didn't come down or a line that wouldn't decode is asked for again the next time, and says so in the console (owner, Dec 30: the voices were
// silent on a friend's iPhone, and nothing in the game knew).
const {USER_PORTRAITS:UP}=require('src/data/userPortraits.js');
const {soundBytes,decode}=require('src/gameAudio.js');
const KEEP=28;
function clipStore(prefix){const raw=new Map(),bufs=new Map(),urlOf=v=>UP['music:'+prefix+v],oops=(v,e)=>console.warn(`voice ${prefix}${v}:`,e?.message||e);
 const file=v=>{if(!raw.has(v)){const u=urlOf(v);raw.set(v,u?soundBytes(u).catch(e=>{raw.delete(v);oops(v,e);return null;}):Promise.resolve(null));}return raw.get(v);};
 const get=(a,v,c)=>{const k=v+c[0],have=bufs.get(k);if(have){bufs.delete(k);bufs.set(k,have);return have;}
  const p=file(v).then(r=>r?decode(a,r.slice(c[0],c[0]+c[1])):null).then(b=>{if(!b)bufs.delete(k);return b;},e=>{bufs.delete(k);oops(v,e);return null;});bufs.set(k,p);while(bufs.size>KEEP)bufs.delete(bufs.keys().next().value);return p;};
 return {file,get,has:v=>!!urlOf(v)};}
Object.assign(exports,{clipStore});
