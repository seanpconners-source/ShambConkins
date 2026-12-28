// A recorded song with the same start/stop/level/pos as a composed tune (table/tunes.js), so G.music plays either. Two kinds of book:
//  - a game's song book (src/songFiles.js): the owner's own songs in slots; while the song is still on its way the composed one (`make`, may be null) plays;
//  - the game-wide recordings (src/realMusic.js).
// Several songs in a slot take turns; at the end the next one fades in over the last beats. folders = the slot, then the ones to try when it's empty.
// A song may carry loop:[at, back] = when it reaches `at` it goes on `back` seconds earlier, on the beat (act/ownSongs.js), and once:true = it plays once, then silence.
// opts: {vol, on() (extra switch), onSong(song) when one starts, retry: seconds after which a song that wouldn't load is tried again}
const {store}=require("src/state.js");
const {Audio}=require("src/gameAudio.js");
const FADE=.9,GATE=.22;
function songTune(s,book,folders,make=null,opts={}){folders=[].concat(folders);let alive=false,level=1,lv=1,gate=1,rate=1,synth=null,timer=0,last=0,cur=null,again=0;const out=new Set(),bad=new Set(),vol=opts.vol??1;
 const on=()=>!!store.profile?.settings.music&&(!opts.on||opts.on()),pickOf=step=>{for(const f of folders){const v=book.pick(f);if(v==='tune')return null;const q=book.next(f,step);if(q&&!bad.has(q.id))return q;if(q&&bad.has(q.id)){const o=book.songs(f).find(e=>!bad.has(e.id));if(o)return o;}}return null;};
 const quiet=()=>{synth?.stop();synth=null;},hum=()=>{if(!synth&&make&&alive){synth=make();synth.level(level);synth.start();}else if(opts.retry&&alive)again=performance.now()+opts.retry*1000;};
 const end=v=>{out.delete(v);if(cur===v)cur=null;try{v.au.pause();v.au.removeAttribute('src');}catch{}};
 const speed=v=>{if(v.au.playbackRate!==rate)try{v.au.playbackRate=rate;}catch{}};
 async function play(fade){/* songs picked on this phone are only known once the book is open: asking earlier gave the built-in tune until somebody went to the SONGS page (owner, Dec 28) */if(book.open){await Promise.race([book.open(),new Promise(r=>setTimeout(r,2500))]).catch?.(()=>{});if(!alive||!s.alive)return;}const q=pickOf(true);if(!q){hum();return;}let f=null;const wait=make?setTimeout(hum,900):0;try{f=await book.file(q);}catch{bad.add(q.id);}clearTimeout(wait);if(!alive||!s.alive)return;if(!f){play(fade);return;}
  const au=new Audio(f.url,{stream:true}),v={au,f,q,k:0,to:1,rate:1/fade};au.addEventListener('error',()=>{if(!out.has(v))return;bad.add(q.id);end(v);if(alive)play(.3);});au.addEventListener('ended',()=>{const was=cur===v;end(v);if(was&&alive&&!f.once)play(.05);});
  if(cur){cur.to=0;cur.rate=1/fade;}cur=v;out.add(v);quiet();au.volume=0;au.currentTime=f.a||0;speed(v);if(on()&&!s.paused)au.play()?.catch?.(()=>{});try{opts.onSong?.(q);}catch{}}
 // the loop: a second player starts the earlier place 2.4 s ahead, silent, and is pulled exactly into step (a little faster or slower: nobody hears it);
 // at the jump the two change places within a tenth of a second
 function ahead(v){const [T,B]=v.f.loop,at=v.au.currentTime;if(at<T-2.4)return;let n=v.nx;
  if(!n){const au=new Audio(v.f.url,{stream:true});n=v.nx={au,f:v.f,q:v.q,k:0,to:1,rate:10,pre:v};out.add(n);au.addEventListener('error',()=>{if(!out.has(n))return;end(n);if(cur===n&&alive)play(.05);});au.addEventListener('ended',()=>{const was=cur===n;end(n);if(was&&alive)play(.05);});au.volume=0;au.currentTime=Math.max(0,at-B+.03);au.play()?.catch?.(()=>{});return;}
  const off=at-B-.03-n.au.currentTime;/* .03: after a jump into an MP3 the browser plays about a frame further on than it says (measured: 20-45 ms) */if(at<T){try{if(Math.abs(off)>.4&&!n.fix){n.fix=1;n.au.currentTime=Math.max(0,at-B+.05);}n.au.playbackRate=rate*Math.max(.7,Math.min(1.4,1+off*4));}catch{}return;}
  if(n.au.paused||Math.abs(off)>.4)return;/* it isn't there yet: the song just goes on (there is more of it) and the jump comes a moment later */n.pre=null;v.to=0;v.rate=10;cur=n;speed(n);}
 function tick(){const now=performance.now(),dt=Math.min(.5,(now-last)/1000);last=now;if(!s.alive){M.stop();return;}const go=on()&&!s.paused,hid=typeof document!=='undefined'&&document.hidden;lv+=(level-lv)*Math.min(1,dt*7);
  // a pause fades out for a moment before it holds the song, and the song comes back the same way
  gate=go?Math.min(1,gate+dt/GATE):hid?0:Math.max(0,gate-dt/GATE);
  for(const v of [...out]){if(!go&&gate<=0){if(!v.au.paused)v.au.pause();continue;}if(go&&v.au.paused&&!v.au.ended)v.au.play()?.catch?.(()=>{});if(v.pre){if(v.pre!==cur)end(v);else v.au.volume=0;continue;}speed(v);v.k=Math.max(0,Math.min(1,v.k+Math.sign(v.to-v.k)*Math.min(Math.abs(v.to-v.k),v.rate*dt)));v.au.volume=Math.min(1,v.f.g*vol*v.k*gate*Math.min(1.4,lv));if(!v.to&&v.k<=0){end(v);continue;}
   if(alive&&v===cur&&v.f.loop){if(go)ahead(v);continue;}
   if(alive&&v===cur&&!v.next&&v.f.b>(v.f.a||0)+4&&v.au.currentTime>=v.f.b-FADE*rate){v.next=true;play(FADE);}}
  if(again&&alive&&go&&now>again){again=0;bad.clear();if(!cur)play(.4);}
  if(!alive&&!out.size){clearInterval(timer);timer=0;}}
 // the built-in tune is playing and a song turns up after all (a slow phone, GitHub answered): it takes over
 let looking=false;const off=book.on?.(()=>{if(!alive||!synth||cur||looking||!pickOf(false))return;looking=true;setTimeout(()=>{looking=false;if(alive&&synth&&!cur)play(.8);},50);});
 const M={real:true,get playing(){return alive;},get song(){return cur?.q||null;},get at(){return cur?cur.au.currentTime:null;},start(){if(alive)return;alive=true;lv=level;last=performance.now();if(!timer)timer=setInterval(tick,60);play(.12);},
  stop(){alive=false;again=0;quiet();if(!s.alive){for(const v of [...out])end(v);clearInterval(timer);timer=0;return;}for(const v of out){v.to=0;v.rate=1/.35;}cur=null;},
  // the next song of the slot, now
  skip(){if(alive)play(.5);},
  // faster (a last lap); the pitch goes up with it like a tape
  rate(v){rate=v||1;},
  // seconds since the song began to be heard; null while the composed tune or nothing plays
  pos(){return cur?Math.max(0,cur.au.currentTime-(cur.f.a||0)):synth?.pos()??null;},level(v){level=v;synth?.level(v);}};
 s.cleanup?.(()=>{off?.();M.stop();});return M;}
Object.assign(exports,{songTune});
