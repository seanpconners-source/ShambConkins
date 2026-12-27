// Runs a real-time head-to-head game as a pure simulation, the same way on one phone, against the CPU and online.
// sim = {init(seed,opts) -> plain-data state, step(state,[in0,in1])} : step() is pure (state.rng for luck, no Date/Math.random), pushes
// what happened this tick into state.ev ([name,...args]) and sets state.over once it's finished.
// An input = {x,y (-1..1), b (button bits)}; it's rounded to a small integer so both phones feed the sim the same numbers.
// Online = ROLLBACK: this phone never waits. It plays its own finger at once, guesses the other player keeps doing what they did,
// and when their real input arrives and differs it rewinds to that tick and replays up to now. Seat 1's phone sends a checksum of
// the settled state twice a second; if the two ever disagree (different maths on two browsers) the other phone takes its copy.
const enc=i=>{const q=v=>Math.max(-8,Math.min(8,Math.round((v||0)*8)))+8;return q(i.x)|q(i.y)<<5|(i.b|0)<<10;},dec=n=>({x:((n&31)-8)/8,y:((n>>5&31)-8)/8,b:n>>10}),IDLE=enc({x:0,y:0,b:0});
const clone=o=>{if(o===null||typeof o!=='object')return o;if(Array.isArray(o)){const a=new Array(o.length);for(let i=0;i<o.length;i++)a[i]=clone(o[i]);return a;}const r={};for(const k in o)r[k]=clone(o[k]);return r;};
const hash=o=>{let h=2166136261;const f=v=>{if(typeof v==='number')v=Math.round(v*200);const s=String(v);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}},w=q=>{if(q===null||typeof q!=='object')f(q);else for(const k in q)if(k!=='ev')w(q[k]);};w(o);return h>>>0;};
// next random number of a state: rnd(state) in 0..1
const rnd=st=>{let t=st.rng=(st.rng+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
function createDriver(s,{sim,seed,opts={},read,onEvent=()=>{},hz=60,delay=2,window:win=24}){
 const copy=sim.clone||clone;/* a game with a big state brings its own quick copy */const net=s.online||null,me=net?net.me:0,them=1-me,D={state:sim.init(seed,opts),tick:0,hz,gone:false,stalls:0,rolls:0,resyncs:0,over:false};
 const h=1/hz;let acc=0;const emitted=new Map();
 const emit=(evs,t,again)=>{for(const e of evs){const k=e[0]+'|'+(e[1]??'')+'|'+(typeof e[2]==='number'?Math.round(e[2]/40):e[2]??''),l=emitted.get(k);if(again&&l!==undefined&&Math.abs(l-t)<=9)continue;emitted.set(k,t);
  try{onEvent(e,t);}catch(x){console.error('effect '+e[0],x);}}}; // a sound or a splash that fails must not cost this phone a step of the match
 const run=(t,a,b,again)=>{D.state.ev=[];sim.step(D.state,me===0||!net?[dec(a),dec(b)]:[dec(b),dec(a)]);if(!D.quiet)emit(D.state.ev,t,again);};
 if(!net){D.advance=dt=>{acc=Math.min(acc+dt,h*8);let n=0;while(acc>=h&&!D.over){acc-=h;run(D.tick,enc(read(0,D.state)),enc(read(1,D.state)),false);D.tick++;n++;if(D.state.over)D.over=true;}D.alpha=acc/h;return n;};D.stop=()=>{};return D;}
 // ---- online
 const mine=new Map(),theirs=new Map(),used=new Map(),snaps=new Map(),settled=new Map();for(let i=0;i<delay;i++){mine.set(i,IDLE);theirs.set(i,IDLE);}
 let got=delay-1,sent=delay-1,theirTick=0,lead=0,theirLead=0,stopped=false,need=0,overAt=-1; // overAt = the tick this phone's game ended on (-1 = still going)
 const guess=t=>theirs.get(t)??theirs.get(got)??IDLE;
 const step1=again=>{const t=D.tick;snaps.set(t,copy(D.state));if(snaps.size>win*2+140)snaps.delete(snaps.keys().next().value);const g=guess(t);used.set(t,g);run(t,mine.get(t)??IDLE,g,again);D.tick++;if(overAt<0&&D.state.over)overAt=D.tick;};
 const rewind=t0=>{const sn=snaps.get(t0);if(!sn)return;const T=D.tick;D.rolls++;D.state=copy(sn);D.tick=t0;if(overAt>t0)overAt=-1;while(D.tick<T)step1(true);};
 const settle=()=>{// ticks both phones know for sure
  const t=Math.min(got,D.tick-1);if(t%30===0&&!settled.has(t)&&snaps.has(t)){settled.set(t,hash(snaps.get(t)));if(settled.size>24)settled.delete(settled.keys().next().value);if(me===0)net.send({h:[t,settled.get(t)]});}};
 const recv=m=>{if(m.i){const [t0,a,tk,ld]=m.i;theirTick=tk;theirLead=ld;let bad=-1;a.forEach((v,k)=>{const t=t0+k;if(t<=got)return;theirs.set(t,v);got=t;if(t<D.tick&&used.get(t)!==v&&bad<0)bad=t;});if(bad>=0)rewind(bad);for(let t=Math.max(0,got-29);t<=got;t++)if(t%30===0&&!settled.has(t)&&snaps.has(t)&&t<=got){settled.set(t,hash(snaps.get(t)));if(me===0)net.send({h:[t,settled.get(t)]});}}
  else if(m.h&&me===1){const [t,v]=m.h,mineH=settled.get(t);if(mineH!==undefined&&mineH!==v&&!need){need=t;net.send({rq:t});}}
  else if(m.rq!==undefined&&me===0){const t=Math.min(got,D.tick-1),sn=snaps.get(t);if(sn)net.send({S:[t,{...copy(sn),ev:[]}]});}
  else if(m.S&&me===1){const [t,st]=m.S;need=0;D.resyncs++;if(t<D.tick&&snaps.has(t)){snaps.set(t,copy(st));settled.delete(t);rewind(t);}}
  else D.onMessage?.(m);};
 void (async()=>{for(;;){const m=await net.next();if(!m||!s.alive){D.gone=true;return;}if(stopped){D.late?.(m);if(D.passOn)return;continue;}recv(m);}})();
 let sendT=0;
 D.advance=dt=>{if(D.over)return 0;
  // whoever runs ahead of the other slows a touch, so neither has to guess far
  lead=D.tick-theirTick;const adv=(lead-theirLead)/2;let d=dt;if(adv>1.5)d*=.94;else if(adv>5)d*=.8;acc=Math.min(acc+d,h*8);let n=0;
  // It's over: play no further (or both phones run on for ever, each a few ticks ahead of what it knows of the other). It counts once
  // the other player's buttons are in up to that tick; until then a late button may still rewind it and the game goes on.
  while(acc>=h&&overAt<0){if(D.tick-got>win&&!D.gone){D.stalls++;acc=0;break;}acc-=h;const t=D.tick+delay;if(!mine.has(t))mine.set(t,enc(read(me,D.state)));
   if(D.gone)for(let q=got+1;q<=D.tick+delay;q++){theirs.set(q,IDLE);got=q;}
   step1(false);n++;for(const q of [mine,theirs,used])if(q.size>win*2+160)q.delete(q.keys().next().value);}
  if(overAt>=0){acc=0;flush();if(got>=overAt-1||D.gone)D.over=true;}
  settle();sendT-=dt;if(sendT<=0&&n){sendT=1/32;flush();}D.alpha=acc/h;return n;};
 const flush=()=>{const last=D.tick+delay-1;if(last<=sent)return;const a=[];for(let t=sent+1;t<=last;t++)a.push(mine.get(t)??IDLE);net.send({i:[sent+1,a,D.tick,lead]});sent=last;};
 D.stop=()=>{flush();stopped=true;};D.net={get got(){return got;}};
 return D;}
Object.assign(exports,{createDriver,enc,dec,clone,hash,rnd});
