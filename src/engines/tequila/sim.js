// Big Shoes, Small Bar (id tequila-bar): the rules. One dancer on a bar top, a song, a room full of angry bikers. No drawing, no clock of its own.
//   w=make(n,{seed,bars}) · lean(w,u -1..1) · tap(w,t?) a step on the beat · hop(w) · duck(w) · step(w,dt) · w.ev = what happened this step
// Balance: the body is a stick on its end; leaning speeds itself up, every step you dance knocks you a little, |th| past FALL = over the back of the bar.
// Notes land on beats; dangers land on beats too, never next to a note: low = hop, high = duck, cue = lean away from it. Every eighth bar the band
// stops and everybody waits for you to shout the word.
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),FALL=1.12,PERFECT=.075,GOOD=.15,HOP=.52,DUCK=.56,LIVES=3;
const NIGHTS=[
 {name:'The Wrong Door',say:'You only came in to use the phone. Something outside fell over. There were eleven of them.',room:'road',bpm:100,bars:20,g:2.5,wob:.35,th:['low'],every:3,goal:33},
 {name:'Borrowed Shoes',say:'The cook lent you his shoes. The cook is six foot eight.',room:'road',bpm:106,bars:20,g:2.8,wob:.45,th:['low','high'],every:2.5,goal:41},
 {name:'Under the Dinosaur',say:'A quiet cup of coffee inside a very large concrete lizard. Then somebody put a coin in the machine.',room:'dino',bpm:110,bars:24,g:3,wob:.5,th:['low','high'],every:2,goal:54},
 {name:'Night Shift',say:'Eighteen truckers, no sleep, one song. They did not ask for a show.',room:'dino',bpm:114,bars:24,g:3.2,wob:.6,th:['low','high','cue'],every:2,goal:57},
 {name:'Rodeo Boots',say:'The bar is on springs. Nobody will say why the bar is on springs.',room:'rodeo',bpm:118,bars:24,g:3.4,wob:1.25,th:['low','cue'],every:2,goal:58},
 {name:'Boxcar Social',say:'A moving train, one plank and forty miles of bad track.',room:'train',bpm:122,bars:24,g:3.5,wob:1.05,th:['low','high','cue'],every:1.75,goal:60},
 {name:'No Basement',say:'The guided tour ends here. There is no basement. There is a gift shop with a bar.',room:'fort',bpm:126,bars:28,g:3.7,wob:.8,th:['low','high','cue'],every:1.6,goal:63},
 {name:'Back Lot',say:'You are dancing through somebody else’s film. The monster wants its scene back.',room:'lot',bpm:130,bars:28,g:3.9,wob:.95,th:['low','high','cue'],every:1.5,goal:65},
 {name:'They Remember You',say:'Same bar. New windows. They bought the windows with your phone money.',room:'road',bpm:136,bars:28,g:4.1,wob:1,th:['low','high','cue'],every:1.35,goal:68},
 {name:'One More Time',say:'Every biker, every trucker, one bar. Last song. Make it the loud one.',room:'road',bpm:142,bars:32,g:4.3,wob:1.15,th:['low','high','cue'],every:1.25,goal:72}];
// steps in one bar (beats from 0): busier later on
const PAT=[[0,1,2,3],[0,2],[0,1,2],[0,2,3],[0,1,3]],PAT2=[[0,1,1.5,2,3],[0,.5,1,2,3],[0,1,2,2.5,3],[0,1,2,3,3.5]];
function chart(N,r,bars){const notes=[],bad=[];let next=1.5+N.every,side=1;
 for(let b=1;b<bars;b++){const base=b*4;if(b%8===7){notes.push({b:base+2,k:'shout'});continue;}
  let bar=(r()<(N.bpm-106)/70?PAT2:PAT);bar=bar[Math.floor(r()*bar.length)].map(q=>base+q);
  if(b>=next&&b%8!==0){const at=base+[1,3,2][Math.floor(r()*3)],k=N.th[Math.floor(r()*N.th.length)];side=r()<.5?-1:1;bad.push({b:at,k,s:side});bar=bar.filter(q=>Math.abs(q-at)>.9);next=b+N.every*(.8+r()*.4);}
  for(const q of bar)notes.push({b:q,k:'step'});}
 return {notes,bad};}
function make(n,{seed=1,bars=0}={}){const N=NIGHTS[n%NIGHTS.length],r=rng(seed*7919+n*131+7),B=bars||N.bars,c=chart(N,r,B),sec=60/N.bpm;
 return {n,N,r,beat:sec,bars:B,t:0,len:(B*4+1)*sec,th:0,om:.12*(r()<.5?-1:1),u:0,hop:0,duck:0,foot:1,pose:'stand',poseT:0,lives:LIVES,falls:0,cheer:14,goal:N.goal,score:0,combo:0,best:0,hits:0,perfect:0,shouts:0,safe:0,down:0,edge:0,
  notes:c.notes.map((q,i)=>({...q,i,t:q.b*sec})),bad:c.bad.map((q,i)=>({...q,i,t:q.b*sec})),ev:[],over:null};}
const say=(w,...e)=>w.ev.push(e),cheer=(w,v)=>{w.cheer=clamp(w.cheer+v,0,100);},mult=w=>1+Math.min(3,Math.floor(w.combo/8)*.5);
const lean=(w,u)=>{w.u=clamp(u,-1,1);};
function pose(w,p,t){w.pose=p;w.poseT=t;}
function tap(w,at=w.t){if(w.over||w.down>0)return null;let q=null,bd=GOOD+.02;for(const e of w.notes){if(e.done)continue;const d=Math.abs(e.t-at);if(d<bd){bd=d;q=e;}if(e.t>at+.4)break;}
 if(!q){w.combo=0;w.om+=(w.r()-.5)*.9;pose(w,w.foot>0?'step-l':'step-r',.2);w.foot*=-1;say(w,'off');return 'off';}
 q.done=1;const k=bd<=PERFECT?'perfect':'good';
 if(q.k==='shout'){w.shouts++;w.combo++;const v=k==='perfect'?600:400;w.score+=v;cheer(w,k==='perfect'?13:10);pose(w,'shout',w.beat*1.6);w.om*=.3;w.th*=.5;say(w,'shout',k,v);return k;}
 w.combo++;w.best=Math.max(w.best,w.combo);w.hits++;if(k==='perfect')w.perfect++;const v=Math.round((k==='perfect'?100:60)*mult(w));w.score+=v;cheer(w,k==='perfect'?1.25:.7);
 w.foot*=-1;const big=w.combo%8===0;pose(w,big?'arms':w.combo%8>4?(w.foot>0?'knee-l':'knee-r'):w.foot>0?'step-l':'step-r',big?w.beat*1.2:w.beat*.8);w.om+=w.foot*(.26+w.N.g*.05)+(w.r()-.5)*.2;say(w,'step',k,v,w.combo,big);return k;}
function hop(w){if(w.over||w.down>0||w.hop>0)return false;w.hop=HOP;w.duck=0;pose(w,'hop',HOP);say(w,'hop');return true;}
function duck(w){if(w.over||w.down>0||w.hop>.2)return false;w.duck=DUCK;w.hop=0;pose(w,'duck',DUCK);say(w,'duck');return true;}
const airborne=w=>w.hop>.06&&w.hop<HOP-.05;
function impact(w,q){q.done=1;const away=w.th*q.s<-.13||w.u*q.s<-.45,ok=w.down>0||w.safe>0||(q.k==='low'?airborne(w):q.k==='high'?w.duck>.04:away);
 if(ok){if(w.down<=0&&w.safe<=0){w.combo++;w.score+=Math.round(120*mult(w));cheer(w,1.8);say(w,'dodge',q);}return;}
 w.combo=0;cheer(w,-7.5-w.n*.3);w.om+=(q.k==='low'?-1:1)*-q.s*(1.5+w.N.g*.12);w.th+=-q.s*.12;pose(w,'hurt',.35);say(w,'hit',q);}
function step(w,dt){w.ev.length=0;if(w.over)return;w.t+=dt;w.poseT-=dt;if(w.poseT<=0&&w.down<=0)w.pose='stand';if(w.hop>0)w.hop=Math.max(0,w.hop-dt);if(w.duck>0)w.duck=Math.max(0,w.duck-dt);if(w.safe>0)w.safe-=dt;cheer(w,-(.3+w.n*.055)*dt);
 for(const q of w.notes){if(q.t>w.t)break;if(!q.done&&w.t>q.t+GOOD+.02){q.done=2;if(w.down<=0){w.combo=0;cheer(w,q.k==='shout'?-7:-1.6-w.n*.08);say(w,'miss',q);}}}
 for(const q of w.bad)if(!q.done&&w.t>=q.t)impact(w,q);
 if(w.down>0){w.down-=dt;w.th*=Math.pow(.05,dt);w.om=0;if(w.down<=0){w.th=0;w.om=.1*(w.r()<.5?-1:1);w.safe=w.beat*3;pose(w,'stand',0);say(w,'up');}}
 else{const f=w.t*2.1,wob=w.N.wob*(Math.sin(f)*.6+Math.sin(f*1.73+1)*.5+Math.sin(f*.41+2)*.7),air=w.hop>0?.4:1;
  w.om+=(w.N.g*Math.sin(w.th)+7.4*w.u*air+wob*.55-.95*w.om)*dt;w.th+=w.om*dt;
  const a=Math.abs(w.th);if(a>.74&&!w.edge){w.edge=1;say(w,'edge');}else if(w.edge&&a<.26){w.edge=0;w.score+=80;cheer(w,3);say(w,'save');}
  if(a>FALL){w.falls++;w.lives--;w.combo=0;w.edge=0;cheer(w,-15);w.side=Math.sign(w.th);w.down=2.1;w.hop=w.duck=0;pose(w,'fall',9);say(w,'fall',w.lives);if(w.lives<=0){w.over={won:false,why:'out'};say(w,'out');}}}
 if(!w.over&&w.t>=w.len){const won=w.cheer>=w.goal;w.over={won,why:won?'love':'boo'};w.score+=Math.round(w.cheer*10)+(won?w.lives*250:0);say(w,won?'won':'boo');}}
const stars=w=>!w.over?.won?0:1+(w.falls<=1&&w.cheer>=w.goal+14?1:0)+(!w.falls&&w.cheer>=w.goal+26?1:0);
// a player that plays: s = 0..1; mem holds its plans
function bot(w,s,mem,dt){mem.j??={};mem.n=(mem.n||0)+dt;const see=.05+.26*(1-s);mem.th=(mem.th??0)+(w.th-(mem.th??0))*Math.min(1,dt/see);mem.om=(mem.om??0)+(w.om-(mem.om??0))*Math.min(1,dt/see);
 let u=-(mem.th*2.3+mem.om*1.05)*(.45+.6*s)+Math.sin(mem.n*3.1)*(1-s)*.5;const q=w.bad.find(e=>!e.done&&e.t>w.t);
 if(q){const d=q.t-w.t;if(q.k==='cue'&&d<.42)u=-q.s*.62;if(d<.27&&mem.did!==q.i){mem.did=q.i;if(w.r()<.4+.6*s){if(q.k==='low')hop(w);else if(q.k==='high')duck(w);}}}
 lean(w,u);for(const e of w.notes){if(e.done||e.t>w.t+.02)continue;mem.j[e.i]??=(w.r()<.6+.39*s?(w.r()*2-1)*(.015+.1*(1-s)):9);if(w.t>=e.t+Math.max(0,mem.j[e.i]))tap(w,e.t+mem.j[e.i]);break;}}
Object.assign(exports,{NIGHTS,make,lean,tap,hop,duck,step,stars,bot,airborne,FALL,GOOD,PERFECT,HOP,DUCK,LIVES});
