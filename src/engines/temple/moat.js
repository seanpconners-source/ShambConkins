// LEGENDS OF THE HIDDEN TEMPLE: the moat as a pure simulation (60 Hz, no pictures). Six teams of two cross side by side, one after the other; when both
// are over they run to the gong. The first four are in. sim = {init(seed,{kind,us,skill}),step(st,[in0,in1]),bot} for act/rollback.js.
//  swing: ropes, a tap jumps or lets go · pads: hold and let go to leap, the stones sink · raft: pull left, right, left, right · beam: hold a side to lean
// Units: a person is 100 tall, the near bank ends at x 0, y is down, the water is at WATER. lane = {m: who's crossing 0|1, st, x, y, ...}
const {rnd}=require('src/engines/act/rollback.js');
const {hands,robot}=require('src/engines/temple/input.js');
const DT=1/60,WATER=72,KINDS=['swing','pads','raft','beam'],G=900,CAP=100;
const ROPE={y:-360,l:270,a:.72,gap:230,x0:150,n:3},LEN={swing:760,pads:760,raft:760,beam:640};
const rope=(st,i)=>{const r=st.ropes[i],a=ROPE.a*Math.sin(r.w*st.t+r.p),x0=ROPE.x0+ROPE.gap*i;return {a,x0,x:x0+ROPE.l*Math.sin(a),y:ROPE.y+ROPE.l*Math.cos(a),va:ROPE.a*r.w*Math.cos(r.w*st.t+r.p)};};
function init(seed,{kind='swing',us=0,skill=.5,teams=6}={}){
 const st={rng:(seed|0)||1,n:[0,0],t:0,kind,us,len:LEN[kind],ev:[],over:false,rank:[],endT:0,ropes:[],pads:[]};const r=()=>rnd(st);
 if(kind==='swing')for(let i=0;i<ROPE.n;i++)st.ropes.push({w:2.15+r()*.4,p:i*Math.PI+(r()-.5)*1.1});
 if(kind==='pads'){let x=0;const gaps=[];for(let i=0;i<6;i++)gaps.push(92+r()*78);const k=(st.len-20)/gaps.reduce((a,b)=>a+b,0);for(let i=0;i<5;i++){x+=gaps[i]*k;st.pads.push(Math.round(x));}}
 st.kick=[r()*7,r()*7,r()*7];
 st.lanes=Array.from({length:teams},(_,i)=>{const l={i,m:0,sk:Math.max(.08,Math.min(.95,skill+(r()-.5)*.44)),mem:{s:Math.floor(r()*1e9)},wet:0,fin:-1,off:r()*9};put(st,l,.5+r()*.6);return l;});return st;}
// back to (or first onto) the near bank
function put(st,l,wait=0){Object.assign(l,{st:'bank',x:-34,y:0,vx:0,vy:0,at:0,wait,r:-1,c:-1,sink:0,v:0,w:0,last:0,since:9,a:0,va:0,q:0});if(st.kind==='raft'||st.kind==='beam'){l.st=st.kind;l.x=0;l.a=st.kind==='beam'?(rnd(st)-.5)*.1:0;}}
const splash=(st,l)=>{l.st='wet';l.at=0;l.wet++;st.ev.push(['splash',l.i,l.m]);};
function landed(st,l){st.ev.push(['across',l.i,l.m]);if(l.m===0){l.m=1;put(st,l,.35);}else{l.st='gong';l.at=0;l.x=st.len+30;l.y=0;}}
const jump=(st,l,vx,vy)=>{l.st='air';l.at=0;l.vx=vx;l.vy=vy;l.c=-1;st.ev.push(['jump',l.i]);};
const catchAt=(st,x,y,not)=>{for(let i=0;i<st.ropes.length;i++){if(i===not)continue;const q=rope(st,i),hx=x+8,hy=y-92;// the lower half of the rope counts
 const ux=Math.sin(q.a),uy=Math.cos(q.a),d=Math.max(ROPE.l*.55,Math.min(ROPE.l*1.08,(hx-q.x0)*ux+(hy-ROPE.y)*uy));if(Math.hypot(hx-q.x0-ux*d,hy-ROPE.y-uy*d)<44)return i;}return -1;};
function lane(st,l,c){l.at+=DT;if(l.wait>0){l.wait-=DT;return;}const E=st.ev;
 if(l.st==='wet'){if(l.at>1.15)put(st,l,.1);return;}
 if(l.st==='gong'){if(l.at>.62){l.st='in';l.at=0;l.fin=st.t;st.rank.push(l.i);E.push(['gong',l.i,st.rank.length]);}return;}
 if(l.st==='in')return;
 if(st.kind==='swing'){
  if(l.st==='bank'){if(c.tap)jump(st,l,205,-305);}
  else if(l.st==='rope'){const q=rope(st,l.r);l.x=q.x-8;l.y=q.y+92;if(c.tap&&l.at>.12){const v=ROPE.l*q.va;l.q=l.r;l.r=-1;jump(st,l,v*Math.cos(q.a)*.95+95,-v*Math.sin(q.a)*.6-190);}}
  else{l.x+=l.vx*DT;l.y+=l.vy*DT;l.vy+=G*DT;if(l.at>.08){const i=catchAt(st,l.x,l.y,l.at<.5?(l.q??-1):-1);if(i>=0){l.st='rope';l.r=i;l.at=0;l.q=-1;E.push(['grab',l.i]);return;}}
   if(l.x>st.len-16&&l.vy>0&&l.y>-6&&l.y<58){landed(st,l);return;}if(l.x<4&&l.y>0&&l.vy>0&&l.x<0){put(st,l);return;}if(l.y>WATER+40)splash(st,l);}
  return;}
 if(st.kind==='pads'){const hold=c.L||c.R;
  if(l.st==='bank'||l.st==='pad'){if(l.st==='pad'){l.sink+=DT/2.1;l.y=l.sink*l.sink*58;if(l.sink>=1){splash(st,l);return;}}
   if(l.c<0){if(hold&&l.at>.05)l.c=0;}else if(hold)l.c=Math.min(1,l.c+DT/.85);else{const d=leap(l.c),T=.42+.2*l.c;l.T=T;l.x0=l.x;l.y0=l.y;l.d=d;l.st='air';l.at=0;l.c=-1;E.push(['jump',l.i]);}}
  else{const k=Math.min(1,l.at/l.T);l.x=l.x0+l.d*k;l.y=l.y0*(1-k)-Math.sin(k*Math.PI)*(40+l.d*.28);if(k>=1){if(l.x>=st.len-14){landed(st,l);return;}const i=st.pads.findIndex(p=>Math.abs(p-l.x)<42);if(i<0){splash(st,l);return;}l.st='pad';l.r=i;l.at=0;l.sink=0;l.y=0;l.x=Math.max(st.pads[i]-26,Math.min(st.pads[i]+26,l.x));E.push(['hop',l.i]);}}
  return;}
 if(st.kind==='raft'){l.since+=DT;if(c.tap){const side=c.x<.5?-1:1;if(side!==l.last){l.v=Math.min(225,l.v+52);if(l.since<.13)l.w+=(.13-l.since)*2.6;E.push(['pull',l.i,side]);}else{l.w+=.36;l.v*=.6;E.push(['slip',l.i]);}l.last=side;l.since=0;l.at=0;}
  l.v*=Math.exp(-1.15*DT);l.w=Math.max(0,l.w-.5*DT);l.x+=l.v*DT;if(l.w>=1){splash(st,l);return;}if(l.x>=st.len){landed(st,l);}return;}
 // the log: it rolls under your feet; lean against it
 {const t=st.t+l.off,e=(Math.sin(t*1.7+st.kick[0])+.8*Math.sin(t*2.9+st.kick[1])+.6*Math.sin(t*4.3+st.kick[2]))*1.05;l.va+=(4.6*l.a+e+(c.R?6.4:0)-(c.L?6.4:0))*DT;l.va*=Math.exp(-1.1*DT);l.a+=l.va*DT;l.x+=(96-46*Math.min(1,Math.abs(l.a)))*DT;if(Math.abs(l.a)>=1){splash(st,l);return;}if(l.x>=st.len)landed(st,l);}}
const leap=c=>55+195*c;
// ---------- a computer crosser: looks a little ahead, and is sometimes wrong about it
const R=m=>{m.s=(Math.imul(m.s||77,1103515245)+12345)&0x7fffffff;return m.s/0x7fffffff;};
function brain(st,l,sk,m){const c={L:false,R:false,tap:false,x:.5,y:.5};if(l.wait>0||l.st==='wet'||l.st==='gong'||l.st==='in'){m.go=null;return c;}
 if(st.kind==='swing'){if(l.st==='air')return c;m.w=(m.w||0)-DT;if(m.w>0)return c;m.w=.1+R(m)*.16;const ok=flies(st,l);if(ok?R(m)<.25+sk*.6:R(m)<(1-sk)*.045){c.tap=true;m.w=.35;}return c;}
 if(st.kind==='pads'){if(l.st==='air'){m.go=null;return c;}if(m.go==null){const to=l.st==='bank'?st.pads[0]:l.r+1<st.pads.length?st.pads[l.r+1]:st.len+22;m.go=Math.max(.02,Math.min(1,(to-l.x-55)/195+(R(m)-.5)*(1-sk)*.34+(R(m)<(1-sk)*.26?(R(m)<.5?-.34:.34):0)));m.lag=.1+R(m)*1.1*(1.15-sk);}if(l.at<m.lag)return c;c.L=l.c<m.go;return c;}
 if(st.kind==='raft'){m.w=(m.w??.3)-DT;if(m.w<=0){m.w=.44-sk*.22+R(m)*.1;c.tap=true;if(m.pan>0)m.pan--;else if(R(m)<(1-sk)*.035)m.pan=3;const bad=m.pan>0||R(m)<(1-sk)*.06;c.x=(l.last<0)!==bad?.9:.1;}return c;}
 m.w=(m.w||0)-DT;if(m.w<=0){m.w=.05+(1-sk)*.17*R(m)*2;const f=l.a+l.va*(.18+.16*sk);m.d=Math.abs(f)<.07?0:f>0?-1:1;if(m.bad>0){m.bad--;m.d=-m.d;}else if(R(m)<(1-sk)*.05)m.bad=2;}c.L=m.d<0;c.R=m.d>0;return c;}
// would a jump right now reach something?
function flies(st,l){let x=l.x,y=l.y,vx=205,vy=-305,q=-1;if(l.st==='rope'){const p=rope(st,l.r),v=ROPE.l*p.va;q=l.r;vx=v*Math.cos(p.a)*.95+95;vy=-v*Math.sin(p.a)*.6-190;}const t0=st.t;let hit=false;for(let i=0;i<66&&!hit;i++){st.t+=DT;x+=vx*DT;y+=vy*DT;vy+=G*DT;if(i>5){const k=catchAt(st,x,y,i<30?q:-1);if(k>=0){hit=k>q||q<0;break;}}if(x>st.len-10&&vy>0&&y>-4&&y<50)hit=true;if(y>WATER+30)break;}st.t=t0;return hit;}
function step(st,ins){st.ev=[];const H=hands(st,ins);if(st.over)return;st.t+=DT;
 for(const l of st.lanes)lane(st,l,l.i===st.us?H[l.m]:brain(st,l,l.sk,l.mem));
 const inn=st.rank.includes(st.us);if(st.rank.length>=4||st.t>CAP)st.endT+=DT;if(st.endT>(inn?1.6:.9)||st.t>CAP+1){for(const l of [...st.lanes].sort((a,b)=>b.m*2000+b.x-a.m*2000-a.x))if(!st.rank.includes(l.i)&&st.rank.length<4)st.rank.push(l.i);st.over=true;}}
const bot=(st,i,sk,m)=>{const l=st.lanes[st.us];return robot(l.m===i?brain(st,l,sk,m):{},m);};
Object.assign(exports,{init,step,bot,KINDS,LEN,WATER,ROPE,rope,leap,DT});
