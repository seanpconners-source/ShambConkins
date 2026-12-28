// Background tunes for the table games (rummy, liar's dice, checkers, chess...): short public-domain melodies and a few of our
// own, played by a tiny WebAudio band (no recordings). A tune = {bpm, voices:[{inst, vol, notes}]}; notes = "A4/1 D3+A3/2 -/1":
// name + octave, "+" for chords, "/" beats, "-" rest, "|" is ignored. Every voice loops on its own length (keep them equal).
// (Recordings replace them where src/data/gameMusic.js names some.) createTune(s,name) -> {start,stop,level(v),playing}: follows Settings (music) and pauses with the game.
const {store}=require('src/state.js');
const {audioContext}=require('src/audio.js');

const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=n=>{const m=/^([A-G])([#b]?)(-?\d)$/.exec(n);return m?12*(+m[3]+1)+SEMI[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0):null;};
const hz=m=>440*Math.pow(2,(m-69)/12);
function parse(str){const out=[];let at=0;for(const tok of str.split(/\s+/)){if(!tok||tok==='|')continue;const [n,d='1']=tok.split('/'),beats=+d;if(n!=='-')out.push({at,beats,notes:n.split('+').map(midi).filter(v=>v!=null),drum:/^[kshtrco]$/.test(n)?n:null});at+=beats;}return {ev:out,len:at};}
const rep=(t,n)=>Array(n).fill(t).join(' ');

const TUNES={
 // "Drunken Sailor" (traditional sea shanty): concertina, plucked bass, a stomp on the deck
 shanty:{bpm:104,voices:[
  {inst:'squeeze',vol:.13,notes:'A4/1 A4/.75 A4/.25 A4/.5 D4/.5 F4/.5 A4/.5 G4/1 G4/.75 G4/.25 G4/.5 C4/.5 E4/.5 G4/.5 A4/1 A4/.75 A4/.25 A4/.5 B4/.5 C5/.5 D5/.5 C5/.5 A4/.5 G4/.5 E4/.5 D4/1 D4/1 '+
   'A4/1.5 A4/.5 A4/.5 D4/.5 F4/.5 A4/.5 G4/1.5 G4/.5 G4/.5 C4/.5 E4/.5 G4/.5 A4/1.5 A4/.5 A4/.5 B4/.5 C5/.5 D5/.5 C5/.5 A4/.5 G4/.5 E4/.5 D4/2'},
  {inst:'bass',vol:.26,notes:rep('D3/1 A2/1 D3/1 A2/1 C3/1 G2/1 C3/1 G2/1 D3/1 A2/1 D3/1 A2/1 C3/1 A2/1 D3/1 D3/1',2)},
  {inst:'drum',vol:.2,notes:rep('k/1 s/1',16)}]},
 // "In the Hall of the Mountain King" (Grieg, 1875)
 mountain:{bpm:118,voices:[
  {inst:'pluck',vol:.2,notes:'B2/.5 C#3/.5 D3/.5 E3/.5 F#3/.5 D3/.5 F#3/1 F3/.5 C#3/.5 F3/1 E3/.5 C3/.5 E3/1 B2/.5 C#3/.5 D3/.5 E3/.5 F#3/.5 D3/.5 F#3/.5 B3/.5 A3/.5 F#3/.5 D3/.5 F#3/.5 A3/2 '+
   'B3/.5 C#4/.5 D4/.5 E4/.5 F#4/.5 D4/.5 F#4/1 F4/.5 C#4/.5 F4/1 E4/.5 C4/.5 E4/1 B3/.5 C#4/.5 D4/.5 E4/.5 F#4/.5 D4/.5 F#4/.5 B4/.5 A4/.5 F#4/.5 D4/.5 F#4/.5 A4/2'},
  {inst:'bass',vol:.22,notes:rep('B1/1 F#2/1 B1/1 F#2/1 C#2/1 F2/1 C2/1 E2/1 B1/1 F#2/1 B1/1 F#2/1 D2/1 A2/1 D2/1 A2/1',2)},
  {inst:'drum',vol:.1,notes:rep('k/1 h/1',16)}]},
 // "The Streets of Cairo" (1893), the snake charmer's tune
 cairo:{bpm:112,voices:[
  {inst:'reed',vol:.1,notes:'D4/.5 E4/.5 F4/1 E4/.5 D4/.5 -/1 D4/.5 E4/.5 F4/.5 A4/.5 E4/.5 F4/.5 D4/1 F4/.5 G4/.5 A4/1 A4/.5 Bb4/.5 A4/.5 G4/.5 E4/.5 F4/.5 G4/1 G4/.5 A4/.5 G4/.5 F4/.5 '+
   'D4/.5 E4/.5 F4/1 E4/.5 D4/.5 -/1 D4/.5 E4/.5 F4/.5 A4/.5 E4/.5 F4/.5 D4/1 A4/.5 A4/.5 G4/.5 F4/.5 E4/.5 F4/.5 E4/1 D4/2 -/2'},
  {inst:'bass',vol:.22,notes:rep('D3/1 A2/.5 A2/.5 D3/1 A2/1',8)},
  {inst:'drum',vol:.17,notes:rep('k/.75 s/.25 h/.5 s/.5 k/.5 h/.5 s/1',8)}]},
 // "The Entertainer" (Scott Joplin, 1902)
 rag:{bpm:148,voices:[
  {inst:'keys',vol:.13,notes:'D4/.5 D#4/.5 | E4/.5 C5/1 E4/.5 C5/1 E4/.5 C5/.5 | C5/2 C5/.5 D5/.5 D#5/.5 E5/.5 | C5/.5 D5/.5 E5/1 B4/.5 D5/1 C5/.5 | C5/2 -/1 D4/.5 D#4/.5 | E4/.5 C5/1 E4/.5 C5/1 E4/.5 C5/.5 | C5/2.5 A4/.5 G4/.5 F#4/.5 | A4/.5 C5/.5 E5/1 D5/.5 C5/.5 A4/.5 D5/.5 | D5/2 -/1'},
  {inst:'bass',vol:.24,notes:'-/1 | C3/1 G2/1 C3/1 G2/1 | F2/1 C3/1 E2/1 C3/1 | G2/1 C3/1 G2/1 B2/1 | C3/1 G2/1 C3/1 -/1 | C3/1 G2/1 C3/1 G2/1 | F2/1 C3/1 E2/1 C3/1 | D3/1 A2/1 D3/1 F#2/1 | G2/1 A2/1 B2/1'},
  {inst:'keys',vol:.05,notes:'-/1 | -/1 E3+G3+C4/1 -/1 E3+G3+C4/1 | -/1 F3+A3+C4/1 -/1 G3+C4/1 | -/1 G3+C4+E4/1 -/1 F3+G3+B3/1 | -/1 E3+G3+C4/1 E3+G3+C4/1 -/1 | -/1 E3+G3+C4/1 -/1 E3+G3+C4/1 | -/1 F3+A3+C4/1 -/1 G3+C4/1 | -/1 F#3+A3+C4/1 -/1 F#3+A3+C4/1 | -/1 G3+B3+D4/1 G3+B3+D4/1'}]},
 // our own: a slow starship lounge (warm pads, a far bell)
 stars:{bpm:66,voices:[
  {inst:'pad',vol:.07,notes:'D3+A3+F#4/4 B2+F#3+D4/4 G2+D3+B3/4 A2+E3+C#4/4 D3+A3+E4/4 B2+F#3+C#4/4 G2+D3+A3/4 A2+E3+B3/4'},
  {inst:'bell',vol:.06,notes:'-/1 A5/1 F#5/2 -/2 E5/2 -/1 D5/1 B4/2 -/3 C#5/1 -/1 E5/1 A5/2 -/2 F#5/2 -/1 D5/1 A4/2 E5/4'}]},
 // our own: a poolside bossa for Miami Beach
 bossa:{bpm:126,voices:[
  {inst:'keys',vol:.055,notes:rep('F3+A3+C4+E4/1.5 F3+A3+C4+E4/1 F3+A3+C4+E4/1.5 F3+A3+C4+E4/1 F3+A3+C4/1.5 F3+A3+C4/1.5 E3+G3+Bb3+D4/1.5 E3+G3+Bb3+D4/1 E3+G3+Bb3+D4/1.5 E3+G3+C4/1 E3+G3+Bb3/1.5 E3+G3+Bb3/1.5',2)},
  {inst:'bass',vol:.24,notes:rep('F2/1.5 C3/.5 C3/1.5 F2/.5 F2/1.5 C3/.5 C3/1.5 F2/.5 C2/1.5 G2/.5 G2/1.5 C2/.5 C2/1.5 G2/.5 G2/1.5 C2/.5',2)},
  {inst:'bell',vol:.05,notes:'-/1 C5/.5 E5/.5 G5/1.5 E5/.5 D5/3 -/1 -/1 Bb4/.5 D5/.5 G5/1 F5/1 E5/3 -/1 -/1 C5/.5 E5/.5 A5/1.5 G5/.5 E5/3 -/1 D5/1 E5/.5 D5/.5 Bb4/1 G4/1 C5/4'},
  {inst:'drum',vol:.06,notes:rep('h/.5 h/.5 s/.5 h/.5 h/.5 s/.5 h/.5 h/.5',8)}]}};

function createTune(s,name){
 // real recordings first (src/realMusic.js): a tune with songs of its own never plays the little band below
 const real=require('src/realMusic.js').realTune(s,typeof name==='string'?'table-'+name:String(name?.id||''),{on:()=>store.profile?.settings.casinoMusic!==false||!(typeof name==='string')});if(real)return real;
 let T=typeof name==='string'?TUNES[name]:name,a=null,out=null,id=null,lp=null,nb=null,level=1;const on=()=>!!store.profile?.settings.music&&store.profile?.settings.casinoMusic!==false;
 const V=T.voices.map(v=>({...v,...parse(v.notes)}));
 const setup=()=>{a=audioContext();if(!a)return false;if(!out){out=a.createGain();out.gain.value=.55*level;lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6200;out.connect(lp).connect(a.destination);}return true;};
 const env=(t,d,v,att=.01,hold=.6)=>{const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,t+Math.max(att,d*hold));g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(out);return g;};
 const osc=(type,f,t,d,to,det=0)=>{const o=a.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d+.05);return o;};
 const noise=()=>nb||=(()=>{const b=a.createBuffer(1,a.sampleRate*.5,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;})();
 const hit=(t,d,v,f,type='bandpass',q=1)=>{const n=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();n.buffer=noise();fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(fl).connect(g).connect(out);n.start(t,Math.random()*.2);n.stop(t+d+.02);};
 let curve=null;const drive=()=>{const w=a.createWaveShaper();if(!curve){curve=new Float32Array(1024);for(let i=0;i<1024;i++){const q=i/512-1;curve[i]=Math.tanh(q*9)*.8;}}w.curve=curve;return w;};
 const I={squeeze(f,t,d,v){const g=env(t,d*.96,v*.5,.03,.8),fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=2100;fl.connect(g);osc('sawtooth',f,t,d,fl,-6);osc('sawtooth',f,t,d,fl,7);osc('square',f*2,t,d,(()=>{const q=a.createGain();q.gain.value=.12;q.connect(fl);return q;})());},
  pluck(f,t,d,v){const g=a.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+Math.min(.5,d*1.4));g.connect(out);osc('triangle',f,t,.55,g);osc('sine',f*2,t,.3,(()=>{const q=a.createGain();q.gain.value=.3;q.connect(g);return q;})());},
  keys(f,t,d,v){const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(v*.25,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.35,d*.9)+.12);g.connect(out);const L=Math.max(.35,d)+.2;osc('triangle',f,t,L,g);osc('sine',f*2,t,L,(()=>{const q=a.createGain();q.gain.value=.35;q.connect(g);return q;})());osc('sine',f*4.01,t,.12,(()=>{const q=a.createGain();q.gain.value=.12;q.connect(g);return q;})());},
  reed(f,t,d,v){const g=env(t,d*.94,v*.45,.04,.75),fl=a.createBiquadFilter();fl.type='bandpass';fl.frequency.value=1500;fl.Q.value=.9;fl.connect(g);const o=osc('sawtooth',f,t,d,fl),l=a.createOscillator(),lg=a.createGain();l.frequency.value=6;lg.gain.value=f*.012;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+d);osc('square',f,t,d,(()=>{const q=a.createGain();q.gain.value=.5;q.connect(fl);return q;})());},
  pad(f,t,d,v){const g=env(t,d*1.15,v*.5,.7,.6),fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=900;fl.connect(g);osc('sawtooth',f,t,d*1.15,fl,-5);osc('sawtooth',f,t,d*1.15,fl,6);},
  bell(f,t,d,v){for(const [m,k,l] of [[1,1,1.6],[2.76,.3,.7],[5.4,.1,.3]]){const g=a.createGain();g.gain.setValueAtTime(v*k,t);g.gain.exponentialRampToValueAtTime(.0001,t+l);g.connect(out);osc('sine',f*m,t,l,g);}},
  // the action games' band (engines/act/songs.js): square, triangle and saw leads, a sub bass, distorted guitar, palm-muted chugs, brass
  sq(f,t,d,v){const g=env(t,d*.92,v*.8,.006,.7);osc('square',f,t,d,g);},
  tri(f,t,d,v){const g=env(t,d*.94,v,.006,.75);osc('triangle',f,t,d,g);},
  saw(f,t,d,v){const g=env(t,d*.94,v*.7,.008,.65),fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(2600,t);fl.frequency.exponentialRampToValueAtTime(700,t+d);fl.Q.value=3;fl.connect(g);osc('sawtooth',f,t,d,fl,-7);osc('sawtooth',f,t,d,fl,7);},
  sub(f,t,d,v){const g=env(t,d*.95,v,.006,.7),fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=520;fl.connect(g);osc('sawtooth',f,t,d,fl);osc('sine',f,t,d,g);},
  dist(f,t,d,v){const g=env(t,d*.97,v*.55,.006,.8),fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=2700;fl.connect(g);const w=drive();w.connect(fl);const p=a.createGain();p.gain.value=.5;p.connect(w);const o=osc('sawtooth',f,t,d,p,-4);osc('sawtooth',f*1.5,t,d,p,3);if(d>.8){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=5.5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.011,t+d*.6);l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+d);}},
  chug(f,t,d,v){const g=a.createGain();g.gain.setValueAtTime(v*.9,t);g.gain.exponentialRampToValueAtTime(.0001,t+Math.min(.2,d));const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=1500;fl.connect(g);g.connect(out);const w=drive();w.connect(fl);const p=a.createGain();p.gain.value=.7;p.connect(w);osc('sawtooth',f,t,.22,p);},
  brass(f,t,d,v){const g=env(t,d*.92,v*.6,.03,.7),fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(500,t);fl.frequency.linearRampToValueAtTime(2200,t+.07);fl.connect(g);osc('sawtooth',f,t,d,fl,-5);osc('sawtooth',f,t,d,fl,5);},
  bass(f,t,d,v){const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(v*.3,t+Math.min(.5,d*.6));g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.2,d*.95));g.connect(out);osc('sine',f,t,d,g);osc('triangle',f,t,d,(()=>{const q=a.createGain();q.gain.value=.4;q.connect(g);return q;})());}};
 const drum=(k,t,v)=>{if(k==='k'){const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(48,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g).connect(out);o.start(t);o.stop(t+.2);}else if(k==='s')hit(t,.09,v*.55,1900,'bandpass',.8);else if(k==='r')hit(t,.05,v*.28,2300,'bandpass',.7);else if(k==='c')hit(t,.7,v*.35,5200,'highpass');else if(k==='o')hit(t,.2,v*.35,6200,'highpass');else if(k==='t'){const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(230,t);o.frequency.exponentialRampToValueAtTime(110,t+.12);g.gain.setValueAtTime(v*.6,t);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g).connect(out);o.start(t);o.stop(t+.2);}else hit(t,.035,v*.4,6500,'highpass');};
 let t0=0;const beat=60/T.bpm;
 const M={get playing(){return !!id;},start(){if(id||!on()||!setup())return;t0=a.currentTime+.15;V.forEach(v=>{v.i=0;v.lap=0;});
   id=setInterval(()=>{if(!s.alive)return M.stop();const now=a.currentTime;if(s.paused){if(!M._p)M._p=now;return;}if(M._p){t0+=now-M._p;M._p=0;}
    for(const v of V)for(let n=0;n<40;n++){const e=v.ev[v.i],at=t0+(v.lap*v.len+e.at)*beat;if(at>now+.35)break;const t=Math.max(at,now+.005);if(at>now-.1){if(v.inst==='drum')drum(e.drum,t,v.vol);else for(const m of e.notes)I[v.inst](hz(m),t,e.beats*beat,v.vol);}if(++v.i>=v.ev.length){v.i=0;v.lap++;}}},90);},
  stop(){if(id)clearInterval(id);id=null;M._p=0;if(out&&a){try{out.gain.setTargetAtTime(.0001,a.currentTime,.12);const o=out;setTimeout(()=>{try{o.disconnect();}catch{}},900);}catch{}out=null;}},
  // seconds since the first note (what the ear hears now), so a rhythm game can follow the band; null while silent
  pos(){return id&&a&&!M._p?a.currentTime-t0:null;},
  // 1 = normal; lower while a scene has the floor
  level(v){level=v;if(out)out.gain.setTargetAtTime(Math.max(.0001,.55*v),a.currentTime,.15);}};
 s.cleanup(()=>M.stop());return M;}
Object.assign(exports,{TUNES,createTune,parse});
