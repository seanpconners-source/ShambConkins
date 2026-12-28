// A recorded song in a slot of a game's song book (src/songFiles.js), with the same start/stop/level/pos as a composed tune
// (table/tunes.js), so G.music plays either. While the song is still on its way the composed one (`make`, may be null) plays; several songs
// in a slot take turns; at the end the next one fades in over the last beats. folders = the slot, then the ones to try when it's empty.
const {store}=require("src/state.js");
const {Audio}=require("src/gameAudio.js");
const FADE=.9;
function songTune(s,book,folders,make=null){folders=[].concat(folders);let alive=false,level=1,lv=1,synth=null,timer=0,t0=0,last=0,cur=null;const out=new Set(),bad=new Set();
 const on=()=>!!store.profile?.settings.music,pickOf=step=>{for(const f of folders){const v=book.pick(f);if(v==='tune')return null;const q=book.next(f,step);if(q&&!bad.has(q.id))return q;if(q&&bad.has(q.id)){const o=book.songs(f).find(e=>!bad.has(e.id));if(o)return o;}}return null;};
 const quiet=()=>{synth?.stop();synth=null;},hum=()=>{if(!synth&&make&&alive){synth=make();synth.level(level);synth.start();}};
 const end=v=>{out.delete(v);if(cur===v)cur=null;try{v.au.pause();v.au.removeAttribute('src');}catch{}};
 async function play(fade){/* songs picked on this phone are only known once the book is open: asking earlier gave the built-in tune until somebody went to the SONGS page (owner, Dec 28) */await Promise.race([book.open(),new Promise(r=>setTimeout(r,2500))]).catch?.(()=>{});if(!alive||!s.alive)return;const q=pickOf(true);if(!q){hum();return;}let f=null;const wait=setTimeout(hum,900);try{f=await book.file(q);}catch{bad.add(q.id);}clearTimeout(wait);if(!alive||!s.alive)return;if(!f){play(fade);return;}
  const au=new Audio(f.url,{stream:true}),v={au,f,q,k:0,to:1,rate:1/fade};au.addEventListener('error',()=>{if(!out.has(v))return;bad.add(q.id);end(v);if(alive)play(.3);});au.addEventListener('ended',()=>{const was=cur===v;end(v);if(was&&alive)play(.05);});
  if(cur){cur.to=0;cur.rate=1/fade;}cur=v;out.add(v);quiet();au.volume=0;au.currentTime=f.a||0;t0=performance.now();if(on()&&!s.paused)au.play()?.catch?.(()=>{});}
 function tick(){const now=performance.now(),dt=Math.min(.5,(now-last)/1000);last=now;if(!s.alive){M.stop();return;}const go=on()&&!s.paused;lv+=(level-lv)*Math.min(1,dt*7);
  for(const v of [...out]){if(!go){if(!v.au.paused)v.au.pause();continue;}if(v.au.paused&&!v.au.ended)v.au.play()?.catch?.(()=>{});v.k=Math.max(0,Math.min(1,v.k+Math.sign(v.to-v.k)*Math.min(Math.abs(v.to-v.k),v.rate*dt)));v.au.volume=v.f.g*v.k*Math.min(1,lv);if(!v.to&&v.k<=0){end(v);continue;}
   if(alive&&v===cur&&!v.next&&v.f.b>v.f.a+4&&v.au.currentTime>=v.f.b-FADE){v.next=true;play(FADE);}}
  if(!alive&&!out.size){clearInterval(timer);timer=0;}}
 // the built-in tune is playing and a song turns up after all (a slow phone, GitHub answered): it takes over
 let looking=false;const off=book.on(()=>{if(!alive||!synth||cur||looking||!pickOf(false))return;looking=true;setTimeout(()=>{looking=false;if(alive&&synth&&!cur)play(.8);},50);});
 const M={get playing(){return alive;},get song(){return cur?.q||null;},get at(){return cur?cur.au.currentTime:null;},start(){if(alive)return;alive=true;lv=level;last=performance.now();if(!timer)timer=setInterval(tick,60);play(.12);},
  stop(){alive=false;quiet();if(!s.alive){for(const v of [...out])end(v);clearInterval(timer);timer=0;return;}for(const v of out){v.to=0;v.rate=1/.35;}cur=null;},
  // seconds since the song began to be heard; null while the composed tune or nothing plays
  pos(){return cur?Math.max(0,cur.au.currentTime-(cur.f.a||0)):synth?.pos()??null;},level(v){level=v;synth?.level(v);}};
 void t0;s.cleanup(()=>{off();M.stop();});return M;}
Object.assign(exports,{songTune});
