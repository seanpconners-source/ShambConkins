// RUN AT THE SCREEN (Crash Bandicoot's chase levels): course, rules and a test bot, pure. The runner goes toward +z, the camera backs away in
// front of him, and something enormous is behind. x = -HW..HW across the path. Our own courses; every one is finished by the bot in
// tests/action-sims.mjs. Pieces are laid at fixed z, so both players of a duel meet exactly the same things.
const HW=2.3,DT=1/120,GR=21,JV=8.1,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const LEVELS=[
 {id:'jungle',name:'ROLLING STONES',chaser:'boulder',v:6.7,seed:11,say:'It was only a small stone when they started it.',
  seq:'start fruit crates pit fruit log crates2 pitL fruit pit cp log2 enemy crates tnt pitR pit fruit mask log pitI cp crates2 nitro pit log enemy2 fruit pit2 wall log2 pitI end'},
 {id:'temple',name:'TWO OF THEM',chaser:'boulder2',v:7,seed:23,say:'The second one is only there because you got away from the first.',
  seq:'start crates log pit gate fruit pit crates2 spikes pitL gateL cp nitro log enemy pit2 mask tnt gateR spikes fruit pitI log2 cp gate pit nitro2 crates spikes2 pitI enemy2 gateL pit2 wall log end'},
 {id:'snow',name:'BEAR WITH ME',chaser:'bear',v:7.3,seed:37,say:'He is not angry. He is hungry.',
  seq:'start fruit log pit ice crates pitI enemy cp log2 nitro pit2 ice gateR mask crates2 pitL pitR log cp ice spikes pit2 enemy2 tnt pitI nitro2 log2 wall pit gate pit2 end'},
 {id:'dino',name:'SIXTY FIVE MILLION YEARS',chaser:'trex',v:7.6,seed:51,say:'Do not stand still. That was a different film.',
  seq:'start enemy pit log crates2 pitI plant fruit pit2 cp plant log2 nitro pitL plant gate mask pit2 enemy2 log cp pitI plant2 tnt pit crates nitro2 pitR pit2 log2 plant2 wall pit3 end'},
 {id:'city',name:'THE BIG LEAGUE',chaser:'bowl',v:7.9,seed:67,say:'A strike is good. You are the pin.',
  seq:'start log fence crates pit fence2 nitro pitI gateL cp fence enemy2 pit2 tnt mask gate log2 fence2 pit3 cp nitro2 crates2 fence pitI spikes2 gateR fence2 pit2 wall pitL pit3 log2 end'},
 {id:'lava',name:'EVERYTHING IS ON FIRE',chaser:'fire',v:8.2,seed:83,say:'Last one. It is lit.',
  seq:'start log2 pit2 fence nitro2 pitI spikes2 cp plant2 pit3 gate fence2 mask tnt pit2 enemy2 gateL cp log2 pitI nitro2 pit3 fence2 spikes2 gateR plant2 pit2 crates2 wall pitI pit3 fence2 log2 pit3 end'}];
function rng(s){return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
// ---- laying the course
function course(n){const D=LEVELS[n],R=rng(D.seed*7919),C={n,D,box:[],fruit:[],pits:[],obs:[],foes:[],cps:[],len:0,boxes:0};let z=0,id=0;const V=D.v;
 const box=(x,zz,k='box',y=0)=>{C.box.push({id:id++,x,z:zz,y,k});},fr=(x,zz,y=.55)=>C.fruit.push({x,z:zz,y}),pit=(zz,w,x0=-HW-1,x1=HW+1)=>C.pits.push({z:zz,w,x0,x1}),arc=(zz,w,x=0)=>{for(let i=0;i<5;i++){const t=(i+.5)/5;fr(x,zz+w*t,.7+Math.sin(t*Math.PI)*1.25);}},ob=(k,zz,o={})=>C.obs.push({k,z:zz,...o}),foe=(k,x,zz,o={})=>C.foes.push({id:C.foes.length,k,x,z:zz,...o});
 const lane=()=>[-1.4,0,1.4][Math.floor(R()*3)];
 const P={start:()=>12,fruit:()=>{const x=lane(),y=lane();for(let i=0;i<7;i++)fr(x+(y-x)*i/6,z+i*1.1);return 9;},
  crates:()=>{const x=lane();box(x,z+2);box(x,z+2,'box',1);box(clamp(x+(R()<.5?-1:1)*1.05,-1.8,1.8),z+2,R()<.4?'what':'box');fr(0,z+4.5);return 8;},
  crates2:()=>{for(const x of [-1.6,-.55,.55,1.6])box(x,z+2,R()<.25?'what':'box');box(lane(),z+6.5,'bounce');return 10.5;},
  wall:()=>{for(const x of [-1.6,-.55,.55,1.6]){box(x,z+3,'box');box(x,z+3,x<0?'box':'what',1);}return 10;},
  tnt:()=>{const x=lane();box(x,z+2,'tnt');box(x<0?x+1.05:x-1.05,z+2);box(x<0?x+2.1:x-2.1,z+2,'what');return 9;},
  nitro:()=>{const g=lane();for(const x of [-1.6,-.55,.55,1.6])if(Math.abs(x-g)>.9)box(x,z+2.4,'nitro');for(let i=0;i<4;i++)fr(g,z+1+i);return 9.5;},
  nitro2:()=>{const g=R()<.5?-1.4:1.4;for(const x of [-1.6,-.55,.55,1.6])if(Math.abs(x-g)>.9)box(x,z+2,'nitro');for(const x of [-1.6,-.55,.55,1.6])if(Math.abs(x+g)>.9)box(x,z+8.6,'nitro');for(let i=0;i<8;i++)fr(g-g*2*clamp((i-1)/5.5,0,1),z+1+i*1.05);return 15;},
  mask:()=>{box(0,z+2,'mask');return 6.5;},cp:()=>{box(0,z+2.5,'cp');C.cps.push(z+2.5);return 9;},
  pit:()=>{const w=V*.32;pit(z+4,w);arc(z+3.4,w+1.2,lane());return 9.6;},pit2:()=>{const w=V*.38;pit(z+4,w);arc(z+3.4,w+1.2,lane());return 10.4;},pit3:()=>{const w=V*.43;pit(z+4.2,w);arc(z+3.4,w+1.4,lane());return 11.4;},
  pitL:()=>{pit(z+3,5,-HW-1,.35);for(let i=0;i<5;i++)fr(1.35,z+2.6+i*1.2);return 10.4;},pitR:()=>{pit(z+3,5,-.35,HW+1);for(let i=0;i<5;i++)fr(-1.35,z+2.6+i*1.2);return 10.4;},
  // two pits with a stone between
  pitI:()=>{const w=V*.31,L=V*.72;pit(z+4,w);pit(z+4+w+L,w);arc(z+3.5,w+1,0);arc(z+4+w+L-.5,w+1,lane());return 9.6+w*2+L;},
  log:()=>{ob('log',z+4);fr(lane(),z+4,1.6);return 9.4;},log2:()=>{ob('log',z+4);ob('log',z+10.4);return 15.6;},
  gate:()=>{ob('gate',z+3,{g:0});for(let i=0;i<4;i++)fr(0,z+1.6+i*.9);return 9;},gateL:()=>{ob('gate',z+3,{g:-1.45});for(let i=0;i<4;i++)fr(-1.45,z+1.6+i*.9);return 9.4;},gateR:()=>{ob('gate',z+3,{g:1.45});for(let i=0;i<4;i++)fr(1.45,z+1.6+i*.9);return 9.4;},
  spikes:()=>{const a=lane();ob('spk',z+3,{x0:a-.75,x1:a+.75});return 7.6;},spikes2:()=>{ob('spk',z+3,{x0:-HW,x1:.2});ob('spk',z+9,{x0:-.2,x1:HW});return 14;},
  ice:()=>{ob('ice',z+1,{w:12});for(let i=0;i<8;i++)fr(Math.sin(i*.9)*1.5,z+1.6+i*1.3);box(1.6,z+7,'nitro');box(-1.6,z+10.5,'nitro');return 15;},
  enemy:()=>{foe('crab',0,z+4,{a:1.5,s:1.6+R()});return 8.4;},enemy2:()=>{foe('crab',-1.2,z+3.6,{a:.9,s:2.2});foe('crab',1.2,z+6.4,{a:.9,s:2.2});return 11.4;},
  plant:()=>{const x=R()<.5?-1.25:1.25;foe('plant',x,z+4,{});fr(-x,z+4);return 8.6;},plant2:()=>{foe('plant',-1.3,z+3.4,{});foe('plant',1.3,z+7.6,{});box(1.4,z+3.4,'what');return 12.6;},
  fence:()=>{ob('fence',z+4,{ph:R()*2});return 9.6;},fence2:()=>{const p=R()*2;ob('fence',z+4,{ph:p});ob('fence',z+10,{ph:p+1.1});return 16;},
  end:()=>{C.len=z+9;return 24;}};
 for(const k of D.seq.split(' ')){if(!P[k])throw new Error('piece '+k);z+=P[k]();}C.boxes=C.box.filter(b=>b.k!=='nitro'&&b.k!=='cp').length;C.total=z;return C;}
const bendX=(n,z)=>Math.sin(z/27+n)*3.2+Math.sin(z/11.5+n*2)*.9-Math.sin(n)*3.2-Math.sin(n*2)*.9,bendY=(n,z)=>-z*.055+Math.sin(z/19+n)*.5-Math.sin(n)*.5;
// ---- one attempt
function runner(n,o={}){const C=o.course||course(n),r={C,x:0,y:0,z:0,vx:0,vy:0,v:0,on:true,spin:0,scd:0,t:0,lives:o.lives??4,fruit:0,score:0,dead:0,how:'',done:0,mask:0,inv:0,gap:7.5,cp:0,broken:new Set(),got:new Set(),gone:new Set(),ev:[],tnt:new Map(),slow:0,deaths:0,hold:.9,buf:0,coy:0,jt:0,cpb:null,boxes:0};return r;}
function respawn(r){Object.assign(r,{x:0,y:0,z:r.cp,vx:0,vy:0,v:0,on:true,spin:0,scd:0,dead:0,gap:7.5,slow:0,hold:1,inv:1.6,mask:0,tnt:new Map()});r.gone.clear();const keep=r.cpb;if(keep){r.broken=new Set(keep.b);r.boxes=keep.n;}else{r.broken.clear();r.boxes=0;}r.ev.push(['spawn']);}
function die(r,how){if(r.dead||r.done)return;r.dead=.001;r.how=how;r.deaths++;r.lives--;r.ev.push(['die',how]);}
function hurt(r,how){if(r.inv>0||r.dead)return;if(r.mask>0){r.mask--;r.inv=1.5;r.slow=.3;r.ev.push(['mask-']);return;}die(r,how);}
function breakBox(r,b,by){if(r.broken.has(b.id))return;r.broken.add(b.id);if(b.k==='nitro'){r.ev.push(['nitro',b]);boom(r,b,2.1);return;}if(b.k==='cp'){r.cp=b.z+.6;r.cpb={b:new Set(r.broken),n:r.boxes};r.ev.push(['cp',b]);return;}r.boxes++;r.score+=100;if(b.k==='mask'){r.mask=Math.min(2,r.mask+1);r.ev.push(['mask+',b]);}else if(b.k==='what'){fruitUp(r,8);r.ev.push(['what',b]);}else{fruitUp(r,b.k==='bounce'?6:3);r.ev.push(['box',b,by]);}}
function fruitUp(r,n){const a=Math.floor(r.fruit/100);r.fruit+=n;r.score+=n*10;if(Math.floor(r.fruit/100)>a){r.lives++;r.ev.push(['life']);}}
function boom(r,b,R0){r.ev.push(['boom',b.x,b.z,b.y]);for(const q of r.C.box)if(!r.broken.has(q.id)&&Math.hypot(q.x-b.x,q.z-b.z)<R0)breakBox(r,q,'boom');for(const f of r.C.foes)if(Math.hypot(foeX(f,r.t)-b.x,f.z-b.z)<R0+.4)r.gone.add(f.id);if(Math.hypot(r.x-b.x,r.z-b.z)<R0-.35&&r.y<2)hurt(r,'boom');}
const foeX=(f,t)=>f.k==='crab'?f.x+Math.sin(t*f.s)*f.a:f.x;
const fenceOn=(o,t)=>((t+o.ph)%2.2)<1.15;
const pitAt=(C,x,z)=>C.pits.find(p=>z>p.z&&z<p.z+p.w&&x>p.x0&&x<p.x1);
function step(r,I){// I {x -1..1, back 0..1, jump, spin} (jump / spin = pressed now; jumpHeld)
 const C=r.C,D=C.D,V=D.v;r.t+=DT;if(r.done){r.done+=DT;r.v+=(3-r.v)*DT*2;r.z+=r.v*DT;return;}if(r.dead){r.dead+=DT;if(r.how==='fall'){r.vy-=GR*DT;r.y+=r.vy*DT;r.z+=r.v*.4*DT;}return;}
 if(r.hold>0){r.hold-=DT;I={x:0,back:0};}r.inv=Math.max(0,r.inv-DT);r.scd=Math.max(0,r.scd-DT);r.slow=Math.max(0,r.slow-DT);r.spin=Math.max(0,r.spin-DT);
 const ice=C.obs.some(o=>o.k==='ice'&&r.z>o.z&&r.z<o.z+o.w),tv=r.hold>0?0:V*(1-.42*(I.back||0))*(r.slow>0?.45:1);r.v+=(tv-r.v)*DT*(r.on?7:3.2);r.vx+=((I.x||0)*4.9-r.vx)*DT*(ice?2.2:r.on?13:8);r.x=clamp(r.x+r.vx*DT,-HW+.28,HW-.28);
 const zp=r.z;r.z+=r.v*DT;
 if(I.jump)r.buf=.13;else r.buf=Math.max(0,r.buf-DT);r.coy=r.on?.09:Math.max(0,r.coy-DT);if(r.buf>0&&r.coy>0){r.vy=JV;r.on=false;r.buf=0;r.coy=0;r.jt=.17;r.ev.push(['jump']);}if(I.spin&&!r.scd){r.spin=.42;r.scd=.62;r.ev.push(['spin']);}
 if(!r.on){if(r.jt>0&&I.jumpHeld){r.jt-=DT;r.vy=Math.max(r.vy,JV*.93);}else r.jt=0;const y0=r.y;r.vy-=GR*DT;r.y+=r.vy*DT;
  // landing on crates
  for(const b of C.box){if(r.broken.has(b.id)||r.vy>0||Math.abs(b.x-r.x)>.72||Math.abs(b.z-r.z)>.72)continue;const top=b.y+1;if(y0>=top-.12&&r.y<=top){if(b.k==='tnt'){if(!r.tnt.has(b.id)){r.tnt.set(b.id,3);r.ev.push(['tnt',b]);}r.vy=JV*.86;}else{breakBox(r,b,'jump');r.vy=b.k==='bounce'?JV*1.12:JV*.8;}r.y=top;r.ev.push(['hop']);break;}}
  if(r.y<=0){if(pitAt(C,r.x,r.z)){if(r.y<-.35)return die(r,'fall');}else if(r.y<=0&&r.y>-.5){r.y=0;r.on=true;if(r.vy<-6)r.ev.push(['land']);r.vy=0;}else if(r.y<-.5)return die(r,'fall');}}
 else if(pitAt(C,r.x,r.z)){r.on=false;r.vy=0;}
 // crates from the front
 for(const b of C.box){if(r.broken.has(b.id)||Math.abs(b.z-r.z)>1.3||Math.abs(b.x-r.x)>1.25)continue;if(b.y>.5&&r.y<.35&&!C.box.some(q=>!r.broken.has(q.id)&&q!==b&&Math.abs(q.x-b.x)<.4&&Math.abs(q.z-b.z)<.4&&q.y<b.y))b.y=0;if(r.spin>0&&Math.hypot(b.x-r.x,b.z-r.z)<1.22&&r.y<b.y+1&&r.y+1.5>b.y){if(b.k==='tnt'){r.broken.add(b.id);r.boxes++;r.score+=100;boom(r,b,2);r.ev.push(['tntb',b]);}else breakBox(r,b,'spin');continue;}
  if(Math.abs(b.x-r.x)<.78&&Math.abs(b.z-r.z)<.74&&r.y<b.y+.85&&r.y+1.5>b.y){if(b.k==='nitro'){breakBox(r,b,'touch');continue;}if(b.k==='mask'||b.k==='cp'){breakBox(r,b,'touch');continue;}r.z=Math.min(r.z,b.z-.74);if(r.z<zp-.02)r.z=zp;r.v=0;if(!b.bump||r.t-b.bump>.4)r.ev.push(['bump']);b.bump=r.t;}}
 for(const [k,t] of r.tnt){const nt=t-DT;if(Math.ceil(nt)<Math.ceil(t))r.ev.push(['tick',Math.ceil(nt)]);if(nt<=0){r.tnt.delete(k);const b=C.box.find(q=>q.id===k);if(!r.broken.has(k)){r.broken.add(k);r.boxes++;boom(r,b,2);}}else r.tnt.set(k,nt);}
 for(const o of C.obs){if(Math.abs(o.z-r.z)>2.2)continue;if(o.k==='log'){if(Math.abs(o.z-r.z)<.42&&r.y<.52){r.slow=.55;r.v=Math.min(r.v,2);if(!o.hit||r.t-o.hit>.8){r.ev.push(['trip']);o.hit=r.t;}r.z=Math.min(r.z,o.z-.42);if(r.z<zp-.05)r.z=zp;}}
  else if(o.k==='gate'){if(Math.abs(o.z-r.z)<.4&&Math.abs(r.x-o.g)>.62&&r.y<2.6){const d=r.x-o.g;if(Math.abs(d)<.95){r.x=o.g+Math.sign(d)*.6;}else{r.z=Math.min(r.z,o.z-.4);if(r.z<zp-.05)r.z=zp;r.v=0;r.slow=.25;if(!o.hit||r.t-o.hit>.8){r.ev.push(['bump']);o.hit=r.t;}}}}
  else if(o.k==='spk'){if(Math.abs(o.z-r.z)<.55&&r.x>o.x0-.1&&r.x<o.x1+.1&&r.y<.5)hurt(r,'spikes');}else if(o.k==='fence'){if(Math.abs(o.z-r.z)<.22&&r.y<1.05&&fenceOn(o,r.t))hurt(r,'zap');}}
 for(const f of C.foes){if(r.gone.has(f.id)||Math.abs(f.z-r.z)>1.6)continue;const fx=foeX(f,r.t),d=Math.hypot(fx-r.x,f.z-r.z);if(r.spin>0&&d<1.35&&r.y<1.2){r.gone.add(f.id);r.score+=150;r.ev.push(['foe',fx,f.z,Math.sign(fx-r.x)||1]);continue;}if(d<.7&&r.y<(f.k==='plant'?1.15:.75)){if(r.vy<-1&&f.k!=='plant'){r.gone.add(f.id);r.score+=150;r.vy=JV*.8;r.ev.push(['foe',fx,f.z,1]);}else hurt(r,f.k==='plant'?'bite':'pinch');}}
 C.fruit.forEach((q,i)=>{if(!r.got.has(i)&&Math.abs(q.z-r.z)<.6&&Math.abs(q.x-r.x)<.72&&Math.abs(q.y-(r.y+.6))<.95){r.got.add(i);fruitUp(r,1);r.ev.push(['fruit',q]);}});
 // the thing behind: a little slower than a clean run, faster when you are far ahead
 if(r.hold<=0){const vb=V*(r.gap>9?1.04:r.gap>5?.985:r.gap>2.6?.955:.92);r.gap+=(r.v-vb)*DT;if(r.gap>10)r.gap=10;if(r.gap<.55)return die(r,'caught');}
 if(r.z>=C.len){r.done=.001;r.score+=1000+Math.max(0,Math.round((C.len/V*1.25-r.t)*20))+(r.boxes>=C.boxes?2000:0);r.ev.push(['done']);}}
// ---- a careful runner (tests and CPU); k = skill
function bot(r,k=1,m={}){const I={x:0,back:0,jump:false,spin:false,jumpHeld:!r.on};if(r.dead||r.done||r.hold>0)return I;const C=r.C,v=Math.max(3,r.v),T=.42/k;let tx=null,why=0;const near=(z,a,b)=>z-r.z>a&&z-r.z<b;
 for(const p of C.pits){if(!near(p.z,-p.w,v*1.2))continue;if(p.x0>-HW||p.x1<HW){if(near(p.z,-p.w,v*1.05))tx=p.x0>-HW?-1.4:1.4;}else if(near(p.z,-.05,.62)&&r.on)I.jump=true;}
 for(const o of C.obs){if(o.k==='log'&&near(o.z,.4,1.75)&&r.on)I.jump=true;if(o.k==='gate'&&near(o.z,-.4,v*1.1))tx=o.g;if(o.k==='spk'&&near(o.z,-.6,v*.9)){const mid=(o.x0+o.x1)/2;tx=mid>.3?-1.5:mid<-.3?1.5:1.7;if(tx===1.7&&o.x1>1)tx=-1.7;}if(o.k==='fence'&&near(o.z,.1,v*.62)){const t=(o.z-r.z)/v;let ok=true;for(let q=-.1;q<=.12;q+=.05)if(fenceOn(o,r.t+t+q))ok=false;if(!ok&&near(o.z,.3,v*.24)&&r.on)I.jump=true;}}
 for(const b of C.box){if(r.broken.has(b.id)||!near(b.z,-.4,v*1))continue;if(b.k==='nitro'){if(Math.abs(b.x-(tx??r.x))<1.05&&near(b.z,-.6,v*.95)){let best=null,bd=9;for(const c of [-1.75,-1.2,-.6,0,.6,1.2,1.75]){if(C.box.some(q=>q.k==='nitro'&&!r.broken.has(q.id)&&Math.abs(q.z-b.z)<1&&Math.abs(q.x-c)<1.0))continue;if(Math.abs(c-r.x)<bd){bd=Math.abs(c-r.x);best=c;}}if(best!==null)tx=best;}}
  else if(b.k==='tnt'){if(near(b.z,-.5,v*.8)&&Math.abs(b.x-r.x)<1.2&&tx===null)tx=b.x>0?-1.6:1.6;}else if(near(b.z,.2,1.5)&&Math.abs(b.x-r.x)<1.05&&!C.box.some(q=>(q.k==='nitro'||q.k==='tnt')&&!r.broken.has(q.id)&&Math.hypot(q.x-r.x,q.z-r.z)<1.9))I.spin=true;}
 for(const f of C.foes)if(!r.gone.has(f.id)&&near(f.z,.2,1.6)&&Math.abs(foeX(f,r.t)-r.x)<1.5)I.spin=true;
 if(tx===null&&!why){const q=C.fruit.find((q,i)=>!r.got.has(i)&&near(q.z,.3,v*.7));if(q)tx=q.x;}if(tx!==null)I.x=clamp((tx-r.x)*4,-1,1);void T;void m;return I;}
Object.assign(exports,{HW,DT,LEVELS,course,runner,respawn,step,bot,bendX,bendY,foeX,fenceOn,pitAt,rng});
