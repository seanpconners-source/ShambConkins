// THE GAME'S SOUND PLAYER (owner, Dec 25: "on iPad and iPhone sometimes the sounds don't play in the gameshows and voices").
// iPhones and iPads refuse to start an <audio> element the person didn't just tap for, ignore its volume, and never say so to a
// game that swallowed the error: the shows then waited 20 s for a voice that was never going to end. GameAudio looks like an
// Audio element (play, pause, volume, loop, currentTime, duration, ended/error/loadedmetadata, onended, playbackRate...) but
//  - a clip up to BIG bytes is decoded and played through the one shared AudioContext, which the first tap unlocks for good;
//  - a longer song streams through a real <audio> element from a small pool whose elements were all started once inside a tap
//    (after that iOS lets us start them whenever we like), with its volume done by a gain node where the element ignores it;
//  - it ALWAYS reports the end: 'ended' when it's over (by the clock, if the sound output is stuck), 'error' when it can't load.
// Every engine that wants a sound file uses this instead of `new Audio` (tests/ios-audio.mjs checks that nobody else does).
const {store}=require("src/state.js");
const {clipBytes,packOf}=require("src/data/userPortraits.js");
const BIG=1e6,LOAD_MS=9000,CACHE_MB=()=>APPLE?40:90;
const NAV=globalThis.navigator||{},APPLE=/iPad|iPhone|iPod/.test(NAV.userAgent||'')||NAV.platform==='MacIntel'&&NAV.maxTouchPoints>1||!!globalThis.__scApple;
const nowMs=()=>performance.now();
let context=null;
// EVERY SOUND FILE IS DECODED HERE (owner, Dec 30: "No voices are heard on my friends iphone... be sure this works on all devices"): decode(ctx,
// ArrayBuffer) -> AudioBuffer. The browser goes first (older Safari only knows the callback form). When it refuses an MP3, never answers or hands
// back silence, our own decoder (src/mp3.js) does it; a browser that let us down twice isn't asked again. `health` = who did what (Settings > Sound test).
// `bytes` is kept whole: Safari empties the buffer it gets.
const {isMp3,decodeMp3}=require("src/mp3.js");
const health={browser:0,own:0,failed:0,last:'',refused:0,done:0},SMALL=8e6;
const native=(a,bytes)=>new Promise((ok,no)=>{let over=false;const end=f=>v=>{if(!over)health.done++;over=true;f(v);},y=end(ok),n=end(no);try{const p=a.decodeAudioData(bytes,y,n);p?.then?.(y,n);}catch(e){n(e);}});
// no answer = nothing at all came out of the browser's decoder for that long (many clips wait in one line, and a busy page doesn't count)
const silentFor=ms=>new Promise((_,no)=>{let left=ms/100,seen=health.done;const go=()=>{if(health.done!==seen){seen=health.done;left=ms/100;}else if(--left<=0)return no(new Error('no answer'));setTimeout(go,100);};go();});
function heard(b){if(!(b?.length>0))return false;for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c),st=b.length>4e5?37:3;for(let i=0;i<d.length;i+=st)if(d[i]>1e-4||d[i]<-1e-4)return true;}return false;}
async function own(a,bytes){let {rate,channels:L}=await decodeMp3(bytes);const make=()=>a.createBuffer(L.length,L[0].length,rate);let b;
 try{b=make();}catch{/* an old one only takes 22 kHz and more */while(rate<22050){L=L.map(d=>{const o=new Float32Array(d.length*2);for(let i=0;i<d.length;i++){o[i*2]=d[i];o[i*2+1]=(d[i]+(d[i+1]??d[i]))/2;}return o;});rate*=2;}b=make();}
 L.forEach((d,c)=>{if(b.copyToChannel)b.copyToChannel(d,c);else b.getChannelData(c).set(d);});return b;}
async function decode(a,bytes){const mp3=isMp3(new Uint8Array(bytes,0,Math.min(32,bytes.byteLength))),ask=health.refused<2||!mp3;let why=null;
 if(ask)try{const job=native(a,mp3?bytes.slice(0):bytes);/* a long song may take its time */const b=await(mp3&&bytes.byteLength<SMALL?Promise.race([job,silentFor(1500+bytes.byteLength/400)]):job);if(!mp3||heard(b)){health.browser++;return b;}why=new Error('silence');}catch(e){why=e||new Error('refused');}
 if(why)health.last=String(why.message||why);
 try{if(!mp3)throw why;const b=await own(a,bytes);health.own++;if(ask&&heard(b))health.refused++;return b;}catch(e){health.failed++;health.last=String(e?.message||e);console.warn('sound:',health.last);throw e;}}
function audioContext(){const st=store.profile?.settings;if(!st?.sound&&!st?.music)return null;
 try{if(!context||context.state==='closed'){context=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
   outLoud();}
  if(context.state!=='running')void wakeAudio();return context;}catch{return null;}}
// An iPhone with its ring switch on silent mutes everything but <audio> elements: voices and effects are gone while a song still plays. Newer ones
// (16.4+) let us say that this is a game; on the older ones a silent <audio> on a loop, started inside a tap, has the same effect.
let hush=null;
function outLoud(){try{if(NAV.audioSession&&NAV.audioSession.type!=='playback')NAV.audioSession.type='playback';}catch{}}
function keepLoud(){if(!APPLE||NAV.audioSession)return;if(!hush){hush=new globalThis.Audio();hush.loop=true;hush.preload='auto';try{hush.disableRemotePlayback=true;}catch{}hush.setAttribute?.('x-webkit-airplay','deny');const n=8000,u=new Uint8Array(44+n).fill(128),d=new DataView(u.buffer);
  for(const [at,w] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']])for(let i=0;i<4;i++)u[at+i]=w.charCodeAt(i);d.setUint32(4,36+n,true);d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,n,true);d.setUint32(28,n,true);d.setUint16(32,1,true);d.setUint16(34,8,true);d.setUint32(40,n,true);
  let b='';for(const v of u)b+=String.fromCharCode(v);hush.src='data:audio/wav;base64,'+btoa(b);document.addEventListener('visibilitychange',()=>{if(document.hidden)hush.pause();else hush.play()?.catch?.(()=>{});});}
 if(hush.paused)hush.play()?.catch?.(()=>{});}
const loudness=()=>NAV.audioSession?.type||(hush?hush.paused?'off':'loop':'as it is');
// 'suspended' = nobody tapped yet; 'interrupted' (iOS) = a call, Siri or another app took the sound. The second kind sometimes
// needs a suspend() before it listens to resume().
let waking=0;
async function wakeAudio(){const a=context;if(!a||a.state==='running')return true;const n=++waking;
 try{const p=a.resume();p?.catch?.(()=>{});await Promise.race([p,new Promise(r=>setTimeout(r,350))]);}catch{}
 if(a.state!=='running'&&a.state!=='suspended'&&n===waking)try{await a.suspend();await a.resume();}catch{}
 return a.state==='running';}

// ---- decoded clips, the newest kept (a clip is asked for again and again: dings, applause)
const BUF=new Map();let bufBytes=0;
const sizeOf=b=>b.length*b.numberOfChannels*4;
function keep(url,p){BUF.set(url,p);p.then(b=>{bufBytes+=sizeOf(b);for(const [u,q] of BUF){if(bufBytes<=CACHE_MB()*1048576||u===url)break;if(q.buf){bufBytes-=sizeOf(q.buf);BUF.delete(u);}}p.buf=b;},()=>BUF.delete(url));return p;}
function bufferOf(url){const have=BUF.get(url);if(have){BUF.delete(url);BUF.set(url,have);return have;}
 const a=audioContext();if(!a)return Promise.reject(new Error('sound is off'));
 return keep(url,clipBytes(url).then(b=>decode(a,b)));}
// a clip fetched and decoded ahead of time (nothing happens for a long song); never throws
function preloadAudio(url){return !url||isBig(url)||typeof fetch==='undefined'?Promise.resolve(false):bufferOf(url).then(()=>true,()=>false);}
function isBig(url){if(packOf(url))return false;if(url.startsWith('blob:'))return false;if(url.startsWith('data:'))return url.length*.75>BIG;try{return require("src/pwa.js").fileBytes(url)>BIG;}catch{return false;}}

// ---- <audio> elements for long songs. blessed = it has played inside a tap, so iOS lets us start it any time
const POOL=[],MAX=APPLE?5:12,SILENT='data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACA'+'gICA'.repeat(266);
let VOLUME_OK=null;
function newEl(){const el=new globalThis.Audio(),p={el,owner:null,blessed:!APPLE,gain:null,used:0};el.preload='auto';
 if(VOLUME_OK===null){el.volume=.5;VOLUME_OK=Math.abs(el.volume-.5)<.01;}
 for(const ev of ['ended','error','loadedmetadata','durationchange'])el.addEventListener(ev,()=>p.owner?._from(p,ev));POOL.push(p);return p;}
function takeEl(owner){let p=POOL.filter(x=>!x.owner&&x.blessed)[0]||(POOL.length<MAX?newEl():null)||POOL.filter(x=>!x.owner)[0];
 if(!p){p=POOL.filter(x=>x.owner.paused).sort((a,b)=>a.used-b.used)[0]||POOL.slice().sort((a,b)=>a.used-b.used)[0];p.owner._lost();}
 p.owner=owner;p.used=nowMs();return p;}
function setElVolume(p,v){if(VOLUME_OK){p.el.volume=v;return;}
 if(!p.gain){const a=audioContext();if(!a)return;try{const src=a.createMediaElementSource(p.el);p.gain=a.createGain();src.connect(p.gain);p.gain.connect(a.destination);}catch{return;}}
 p.gain.gain.value=v;}
const waitingForTap=new Set();
// inside a tap: wake the context, start everything iOS held back, and bless the pool's idle elements
function unlockAudio(){const a=audioContext();if(!a)return;outLoud();keepLoud();
 if(a.state!=='running'){void wakeAudio();try{const b=a.createBufferSource();b.buffer=a.createBuffer(1,1,22050);b.connect(a.destination);b.start(0);}catch{}}
 for(const g of [...waitingForTap]){waitingForTap.delete(g);if(!g.paused)g._elPlay(true);}
 if(!APPLE)return;while(POOL.length<3)newEl();
 for(const p of POOL)if(!p.blessed&&!p.owner){p.el.src=SILENT;const q=p.el.play();p.blessed=true;q?.then?.(()=>{if(!p.owner)p.el.pause();},()=>{p.blessed=false;});}}

class GameAudio{
 constructor(url='',{stream=false}={}){/* stream = play it through an <audio> element however small or local it is (a picked song) */this._stream=stream;this._url=url;this._vol=1;this._loop=false;this._rate=1;this._at=0;this._t0=0;this._dur=NaN;this._ls={};this._play=0;this.paused=true;this.ended=false;this.error=null;this.preload='auto';this.preservesPitch=false;this.onended=null;this.onerror=null;this._big=!!url&&!packOf(url)&&(stream||isBig(url));if(url&&!this._big)this._ready().catch(()=>{});}
 get src(){return this._url;}set src(u){this.pause();this._url=u;this._p=null;this._dur=NaN;this._at=0;this._big=!!u&&!packOf(u)&&(this._stream||isBig(u));}
 removeAttribute(n){if(n==='src'){this.pause();this._url='';this._free();}}load(){}
 addEventListener(ev,fn,o){(this._ls[ev]=this._ls[ev]||[]).push([fn,!!o?.once]);}
 removeEventListener(ev,fn){this._ls[ev]=(this._ls[ev]||[]).filter(l=>l[0]!==fn);}
 _emit(ev){const l=this._ls[ev]||[];this._ls[ev]=l.filter(x=>!x[1]);for(const [fn] of l)try{fn({type:ev,target:this});}catch(e){console.error(e);}try{this['on'+ev]?.({type:ev,target:this});}catch(e){console.error(e);}}
 _ready(){return this._p||(this._p=bufferOf(this._url).then(b=>{this._buf=b;if(!(this._dur>0)){this._dur=b.duration;this._emit('loadedmetadata');}return b;},e=>{this._p=null;throw e;}));}
 get readyState(){return this._dur>0?4:0;}get duration(){return this._dur;}
 get volume(){return this._vol;}
 set volume(v){this._vol=Math.max(0,Math.min(1,+v||0));if(this._g)try{this._g.gain.setTargetAtTime(this._vol,context.currentTime,.012);}catch{}if(this._el)setElVolume(this._el,this._vol);}
 get loop(){return this._loop;}set loop(v){this._loop=!!v;if(this._src)this._src.loop=this._loop;if(this._el)this._el.el.loop=this._loop;if(!this.paused&&this._buf)this._arm();}
 get playbackRate(){return this._rate;}set playbackRate(r){const at=this.currentTime;this._rate=r;if(this._src){this._at=at;this._t0=nowMs();this._src.playbackRate.value=r;this._arm();}if(this._el){this._el.el.preservesPitch=this._el.el.webkitPreservesPitch=!!this.preservesPitch;this._el.el.playbackRate=r;}}
 get currentTime(){if(this._el)return this._el.el.readyState>=1&&this._seekTo==null?this._el.el.currentTime:this._at;let t=this._at+(this._src?(nowMs()-this._t0)/1000*this._rate:0);if(this._dur>0)t=this._loop?t%this._dur:Math.min(t,this._dur);return t;}
 set currentTime(t){this._at=Math.max(0,+t||0);this.ended=false;if(this._el){this._seek();return;}if(this._src){this._stop();this._start();}}
 play(){if(this.ended){this._at=0;this.ended=false;}if(!this.paused)return Promise.resolve();this.paused=false;const id=++this._play;
  if(!this._url){this.paused=true;return Promise.reject(new Error('no sound'));}
  if(this._big){this._elPlay();return Promise.resolve();}
  const late=setTimeout(()=>{if(id===this._play&&!this.paused&&!this._src)this._fail(new Error('too slow to load'));},LOAD_MS);
  return this._ready().then(()=>{clearTimeout(late);if(id===this._play&&!this.paused&&!this._src)this._start();},e=>{clearTimeout(late);if(id===this._play&&!this.paused)this._fail(e);});}
 pause(){if(this._el){this._at=this.currentTime;try{this._el.el.pause();}catch{}}else if(this._src){this._at=this.currentTime;this._stop();}this.paused=true;this._play++;waitingForTap.delete(this);}
 // ---- a decoded clip
 _start(){const a=audioContext();if(!a||!this._buf){this._t0=nowMs();return this._arm();}
  const s=a.createBufferSource(),g=a.createGain();s.buffer=this._buf;s.loop=this._loop;s.playbackRate.value=this._rate;g.gain.value=this._vol;s.connect(g);g.connect(a.destination);
  this._src=s;this._g=g;this._t0=nowMs();if(this._at>=this._dur)this._at=0;s.onended=()=>{if(this._src===s&&!this._loop)this._over();};s.start(0,this._at);this._arm();}
 // the end by the clock too: a stuck output (a call came in) must not hold up a show
 _arm(){clearTimeout(this._end);if(this._loop||this.paused)return;const left=(this._dur-this.currentTime)/this._rate*1000;this._end=setTimeout(()=>{if(!this.paused&&!this._loop)this._over();},Math.max(0,left)+450);}
 _stop(){clearTimeout(this._end);const s=this._src;this._src=null;if(s){s.onended=null;try{s.stop();}catch{}try{s.disconnect();this._g?.disconnect();}catch{}}this._g=null;}
 _over(){this._stop();this._at=this._dur;this.paused=true;this.ended=true;this._emit('ended');}
 _fail(e){this._stop();this.paused=true;this.error=e||new Error('sound');this._emit('error');}
 // ---- a long song on a pooled element
 _elPlay(tapped=false){let p=this._el;if(!p){p=this._el=takeEl(this);p.el.loop=this._loop;p.el.src=this._url;this._seek();if(this._rate!==1)this.playbackRate=this._rate;}
  // before the first tap (the title song) an iPhone refuses anyway: wait for it
  if(APPLE&&!tapped&&!p.blessed&&context?.state!=='running'){waitingForTap.add(this);return;}
  p.used=nowMs();setElVolume(p,this._vol);const q=p.el.play();q?.then?.(()=>{p.blessed=true;},e=>{if(this.paused||this._el!==p)return;if(e?.name==='NotAllowedError')waitingForTap.add(this);else if(e?.name!=='AbortError')this._from(p,'error');});}
 _seek(){const p=this._el,at=this._at;this._seekTo=at;if(p.el.readyState>=1){this._seekTo=null;if(Math.abs(p.el.currentTime-at)>.05)try{p.el.currentTime=at;}catch{}}}
 _from(p,ev){if(this._el!==p)return;const d=p.el.duration;if(d>0&&d<1e6)this._dur=d;
  if(ev==='loadedmetadata'){if(this._seekTo!=null){const t=this._seekTo;this._seekTo=null;if(t>.05)try{p.el.currentTime=t;}catch{}}this._emit(ev);}
  else if(ev==='ended'){this._at=d;this._free();this.paused=true;this.ended=true;this._emit('ended');}
  else if(ev==='error'){this._free();this._fail(p.el.error);}}
 // another song needs the element: remember the place
 _lost(){this._at=this.currentTime;const p=this._el;this._el=null;this._seekTo=null;try{p.el.pause();}catch{}if(!this.paused){this.paused=true;this._play++;}}
 _free(){const p=this._el;if(!p)return;this._el=null;this._seekTo=null;p.owner=null;try{p.el.pause();}catch{}}
}
// under Node (the rule tests) there is no sound at all, as before
const Player=typeof globalThis.Audio==='undefined'?undefined:GameAudio;
Object.assign(exports,{Audio:Player,audioContext,wakeAudio,unlockAudio,preloadAudio,decode,soundBytes:clipBytes,health,loudness,APPLE_AUDIO:APPLE});
