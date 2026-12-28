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
// older Safari only knows the callback form of decodeAudioData
function decode(a,bytes){return new Promise((ok,no)=>{try{const p=a.decodeAudioData(bytes,ok,no);p?.then?.(ok,no);}catch(e){no(e);}});}
function audioContext(){const st=store.profile?.settings;if(!st?.sound&&!st?.music)return null;
 try{if(!context||context.state==='closed'){context=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
   // play with the ring switch on silent too, like any game or video app (iOS 16.4+)
   try{if(NAV.audioSession)NAV.audioSession.type='playback';}catch{}}
  if(context.state!=='running')void wakeAudio();return context;}catch{return null;}}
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
async function bytesOf(url){let err=null;for(let k=0;k<3;k++){if(k)await new Promise(r=>setTimeout(r,250*k*k));
  try{return await clipBytes(url);}catch(e){err=e;if(url.startsWith('blob:'))break;}}throw err;}
function bufferOf(url){const have=BUF.get(url);if(have){BUF.delete(url);BUF.set(url,have);return have;}
 const a=audioContext();if(!a)return Promise.reject(new Error('sound is off'));
 return keep(url,bytesOf(url).then(b=>decode(a,b)));}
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
function unlockAudio(){const a=audioContext();if(!a)return;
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
Object.assign(exports,{Audio:Player,audioContext,wakeAudio,unlockAudio,preloadAudio,decode,APPLE_AUDIO:APPLE});
