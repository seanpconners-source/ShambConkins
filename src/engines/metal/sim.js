// Louder Than Hell rules (pure): a flight on rails. The rider sits at z 0 and moves in x (-LX..LX) and y (LO..HI); everything else comes from far
// ahead (z negative) toward us. step(w,{x,y,fire,rollP,bombP},dt); w.ev = [[name,...]] of the step.
//   things: foes (K below), orbs (their shots), bolts (ours), rocks (towers, arches, teeth from the ceiling), items (rings, picks...), boss
const LX=9.5,LO=1.1,HI=11.5,clamp=(v,a,b)=>v<a?a:v>b?b:v,PI=Math.PI,TAU=PI*2;
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// foe kinds: r = how big (metres, half), hp, pts, gun = seconds between shots (0 = none), body = damage when it flies into you
const K={bat:{r:1.1,hp:1,pts:50},skullbird:{r:1.3,hp:2,pts:80,gun:2.6},drone:{r:1.4,hp:2,pts:90,gun:2},serpent:{r:1.5,hp:3,pts:120},mine:{r:1.2,hp:1,pts:40,body:22},biker:{r:1.5,hp:4,pts:200,gun:1.5},witch:{r:1.6,hp:5,pts:250,gun:1.7},gargoyle:{r:1.6,hp:4,pts:180,gun:2.2},wasp:{r:1.2,hp:2,pts:110,gun:2.4},roller:{r:1.7,hp:4,pts:150},turret:{r:1.4,hp:3,pts:140,gun:1.6},ship:{r:1.5,hp:3,pts:160,gun:1.4}};
const ev=(w,n,...a)=>{w.ev.push([n,...a]);};
function make(L,{seed=1,hp=100,hard=1,lives=3,power=0,bombs=2}={}){return {L,t:0,dist:0,v:L.v||34,ev:[],rand:rng(seed),foes:[],orbs:[],bolts:[],rocks:[],items:[],beams:[],q:L.events.slice(),boss:null,over:null,hard,score:0,kills:0,spawned:0,combo:0,comboT:0,best:0,rings:0,gold:0,hits:0,locks:[],p:{x:0,y:5,vx:0,vy:0,hp,max:hp,roll:0,rollDir:1,inv:0,cool:0,power,bombs,lives,flash:0,dead:0,held:0},bomb:0,cam:0};}
const spawn=(w,k,o)=>{const D=K[k],f={k,x:0,y:5,z:-150,r:D.r,hp:D.hp,pts:D.pts,t:0,gun:(D.gun||0)*(.5+w.rand()*.6),flash:0,...o};f.x0=f.x;f.y0=f.y;w.foes.push(f);w.spawned++;return f;};
const pathOf={// how a foe flies: f.t seconds since it appeared. They cross the fighting zone (z -70..-18), then leave
 v:(w,f,dt)=>{f.z+=(w.v*.62)*dt;f.x=f.x0+Math.sin(f.t*1.3+f.i*.2)*2.4;f.y=f.y0+Math.sin(f.t*2+f.i)*.5;},
 hold:(w,f,dt)=>{if(f.z<-(f.stop||42)&&!f.go)f.z+=Math.max(w.v*1.5*clamp((-f.z-(f.stop||42))/40,.08,1),4)*dt;else{f.hold=(f.hold||0)+dt;if(f.hold>(f.stay||5)){f.go=1;f.y+=7*dt;f.x+=f.x0>0?14*dt:-14*dt;f.z+=16*dt;}else{f.x=f.x0+Math.sin(f.t*1.1+f.i*2)*3;f.y=f.y0+Math.cos(f.t*1.4+f.i)*1.4;}}},
 cross:(w,f,dt)=>{f.x+=f.vx*dt;f.z+=w.v*.34*dt;f.y=f.y0+Math.sin(f.t*2.4+f.i*.7)*1.3;},
 dive:(w,f,dt)=>{f.z+=w.v*(f.t<1.4?.7:1.15)*dt;if(f.t<2.6){f.x+=(w.p.x-f.x)*.9*dt;f.y+=(w.p.y-f.y)*1.1*dt;}},
 snake:(w,f,dt)=>{f.z+=w.v*.5*dt;const a=f.t*1.7-f.i*.42;f.x=f.x0+Math.sin(a)*6.4;f.y=f.y0+Math.sin(a*2)*2.2;},
 spin:(w,f,dt)=>{f.z+=w.v*.44*dt;const a=f.t*1.5+f.i*TAU/f.n;f.x=f.x0+Math.cos(a)*4.4;f.y=f.y0+Math.sin(a)*3;},
 still:(w,f,dt)=>{f.z+=w.v*dt;},ground:(w,f,dt)=>{f.z+=w.v*1.2*dt;f.x+=(f.vx||0)*dt;if(Math.abs(f.x)>8)f.vx*=-1;},
 behind:(w,f,dt)=>{if(!f.in){f.z=8;f.in=1;}if(f.t<2)f.z-=26*dt;else if(f.t<8){f.x=f.x0+Math.sin(f.t*1.8+f.i*2)*6;f.y=f.y0+Math.sin(f.t*2.6)*1.6;f.z+=(-38-f.z)*.8*dt;}else{f.z-=60*dt;f.y+=6*dt;if(f.z<-170)f.gone=1;}}};
// the pieces a stage is written with: [at second, piece, ...]
const PIECE={
 v:(w,k,n=5,x=0,y=6,z=-140)=>{for(let i=0;i<n;i++){const s=i-(n-1)/2;spawn(w,k,{path:'v',x:clamp(x+s*2.5,-LX,LX),y:y-Math.abs(s)*.3,z:z-Math.abs(s)*5,i});}},
 hold:(w,k,n=3,y=6,stay=5,stop=42)=>{for(let i=0;i<n;i++)spawn(w,k,{path:'hold',x:(i-(n-1)/2)*(14/Math.max(1,n)),y:y+(i%2)*1.6,z:-150-i*7,i,stay,stop});},
 cross:(w,k,n=5,d=1,y=6)=>{for(let i=0;i<n;i++)spawn(w,k,{path:'cross',x:-d*(17+i*4),vx:d*13,y:y+(i%2)*1.2,z:-62-i*4,i});},
 dive:(w,k,n=4)=>{for(let i=0;i<n;i++)spawn(w,k,{path:'dive',x:(w.rand()-.5)*16,y:9+w.rand()*3,z:-120-i*26,i});},
 snake:(w,k='serpent',n=9,x=0,y=6)=>{for(let i=0;i<n;i++)spawn(w,k,{path:'snake',x,y,z:-130-i*4.2,i});},
 spin:(w,k,n=6,x=0,y=6)=>{for(let i=0;i<n;i++)spawn(w,k,{path:'spin',x,y,z:-140,i,n});},
 behind:(w,k='biker',n=3)=>{for(let i=0;i<n;i++)spawn(w,k,{path:'behind',x:(i-(n-1)/2)*5,y:4+i%2*2,z:8,i});ev(w,'warn','BEHIND YOU');},
 rollers:(w,n=4)=>{for(let i=0;i<n;i++)spawn(w,'roller',{path:'ground',x:(w.rand()-.5)*14,y:1.5,z:-130-i*18,vx:(w.rand()-.5)*8,i});},
 mines:(w,n=10,hole=0)=>{for(let i=0;i<n;i++){const x=-9+18*(i+.5)/n;for(const y of [2.5,5.6,8.7])if(Math.abs(x-hole)>2.6)spawn(w,'mine',{path:'still',x,y,z:-150,i});}},
 tower:(w,x,h=14,wd=4,gun=0)=>{w.rocks.push({k:'tower',x,h,w:wd,z:-190,s:w.rand()});if(gun)spawn(w,'turret',{path:'still',x,y:h+1.1,z:-189,i:0});},
 arch:(w,x=0,y=4,gold=0)=>{w.rocks.push({k:'arch',x,y,w:9,z:-190,s:w.rand()});if(gold)w.items.push({k:'gold',x,y,z:-190});},
 teeth:(w,x,h=7,wd=3)=>{w.rocks.push({k:'teeth',x,h,w:wd,z:-190,s:w.rand()});},
 wall:(w,gx=0,gy=5)=>{w.rocks.push({k:'wall',x:gx,y:gy,w:6.4,hh:4.6,z:-190,s:w.rand()});w.items.push({k:'ring',x:gx,y:gy,z:-190});},
 ring:(w,x=0,y=5,k='ring',z=-150)=>{w.items.push({k,x,y,z});},
 rings:(w,n=5,x0=-6,x1=6,y0=3,y1=8)=>{for(let i=0;i<n;i++){const u=n>1?i/(n-1):0;w.items.push({k:'ring',x:x0+(x1-x0)*u,y:y0+(y1-y0)*u,z:-150-i*13});}},
 say:(w,t)=>{ev(w,'say',t);},speed:(w,v)=>{w.vTo=v;},boss:(w,k)=>{begin(w,k);}};
function hurt(w,n,why,x,y){const p=w.p;if(p.inv>0||p.dead||w.over||w.god)return false;p.hp-=n*w.hard;p.inv=1.15;p.flash=.3;w.combo=0;w.hits++;ev(w,'hurt',x??p.x,y??p.y,why);if(p.hp<=0){p.hp=0;p.dead=2.2;p.lives--;ev(w,'dead',p.x,p.y);if(p.power>0)p.power--;}return true;}
const orb=(w,x,y,z,sp=26,spread=0,o={})=>{const p=w.p,dx=p.x+p.vx*.25-x+(w.rand()-.5)*spread,dy=p.y+p.vy*.25-y+(w.rand()-.5)*spread,dz=-z,d=Math.hypot(dx,dy,dz)||1;w.orbs.push({x,y,z,vx:dx/d*sp,vy:dy/d*sp,vz:dz/d*sp,r:.62,d:10,t:0,...o});};
function wound(w,f,d,how){f.hp-=d;f.flash=.09;if(f.hp<=0){f.dead=1;w.kills++;w.combo++;w.comboT=2.4;w.best=Math.max(w.best,w.combo);const m=1+Math.min(7,Math.floor(w.combo/5));w.score+=f.pts*m*(how==='lock'?1.5:1)|0;ev(w,'kill',f.x,f.y,f.z,f.k,m,f.r);if(f.drop)w.items.push({k:f.drop,x:f.x,y:f.y,z:f.z});}else ev(w,'hit',f.x,f.y,f.z);}
function step(w,q,dt){w.ev.length=0;if(w.over)return;const p=w.p,B=require('src/engines/metal/bosses.js');w.t+=dt;if(!w.boss&&!p.dead)w.st=(w.st||0)+dt;if(w.vTo)w.v+=clamp(w.vTo-w.v,-14*dt,14*dt);w.dist+=w.v*dt;if(w.comboT>0){w.comboT-=dt;if(w.comboT<=0)w.combo=0;}
 while(w.q.length&&w.q[0][0]<=(w.st||0)){const [,n,...a]=w.q.shift();PIECE[n](w,...a);}
 // ---- us
 if(p.dead){p.dead-=dt;p.y=Math.max(LO,p.y-3*dt);if(p.dead<=0){if(p.lives<0||p.lives===0&&w.last){p.dead=0;w.over={won:false};return;}p.dead=0;p.hp=p.max;p.inv=2.6;p.x=0;p.y=5;w.orbs.length=0;ev(w,'again');}}
 else{const sp=17,ax=clamp(q.x||0,-1,1)*sp,ay=clamp(q.y||0,-1,1)*sp*.82,k=1-Math.exp(-dt*9);p.vx+=(ax-p.vx)*k;p.vy+=(ay-p.vy)*k;p.x=clamp(p.x+p.vx*dt,-LX,LX);p.y=clamp(p.y+p.vy*dt,LO,HI);if(p.x===LX||p.x===-LX)p.vx=0;
  if(p.roll>0)p.roll-=dt;else if(q.rollP){p.roll=.62;p.rollDir=(q.x||p.vx)<-.1?-1:1;p.inv=Math.max(p.inv,.1);ev(w,'roll',p.x,p.y);}
  if(q.bombP&&p.bombs>0&&w.bomb<=0){p.bombs--;w.bomb=1.1;ev(w,'bomb',p.x,p.y);}
  p.cool-=dt;if(q.fire){p.held+=dt;if(p.cool<=0){p.cool=.105;const L=[[-.8,0],[.8,0],[0,.7],[-1.6,-.2],[1.6,-.2]].slice(0,p.power>=2?5:p.power>=1?3:2);for(const [a,b] of L)w.bolts.push({x:p.x+a*.7,y:p.y+b,z:-1.5,vx:p.vx*.06,vy:p.vy*.06,t:0,d:1});ev(w,'shot',p.x,p.y);}
   // hold and sweep: whatever crosses the sight is marked; let go and lightning goes to all of them
   for(const f of w.foes.concat(w.boss?B.spots(w.boss):[])){if(w.locks.length>=8||f.dead||w.locks.includes(f)||f.z>-12||f.z<-95)continue;const u=-f.z/60;if(Math.hypot(f.x-(p.x+p.vx*.1*u),f.y-(p.y+p.vy*.1*u))<1.4+f.r*.7&&(f.k!=='bosspot'||w.locks.filter(l=>l.k==='bosspot').length<4)){w.locks.push(f);ev(w,'lock',f.x,f.y,f.z,w.locks.length);}}}
  else{if(w.locks.length){let i=0;for(const f of w.locks)if(!f.dead)w.bolts.push({x:p.x,y:p.y+.6,z:-1,home:f,t:-(i++)*.05,d:3,vx:(w.rand()-.5)*30,vy:12+w.rand()*14});ev(w,'zap',p.x,p.y,w.locks.length);}w.locks=[];p.held=0;}}
 w.locks=w.locks.filter(f=>!f.dead&&!f.gone&&f.z<-3);if(p.inv>0)p.inv-=dt;if(p.flash>0)p.flash-=dt;
 if(w.bomb>0){w.bomb-=dt;w.orbs.length=0;const R=(1.1-w.bomb)*150;for(const f of w.foes)if(!f.dead&&-f.z<R&&!f.bm){f.bm=1;wound(w,f,8,'bomb');}if(w.boss&&!w.boss.bm&&w.bomb<.7){w.boss.bm=1;B.wound(w,w.boss,16);}}else if(w.boss)w.boss.bm=0;
 // ---- our bolts
 for(let i=w.bolts.length-1;i>=0;i--){const b=w.bolts[i];b.t+=dt;if(b.t<0)continue;if(b.home){const f=b.home;if(f.dead||f.gone){w.bolts.splice(i,1);continue;}const dx=f.x-b.x,dy=f.y-b.y,dz=f.z-b.z,d=Math.hypot(dx,dy,dz)||1,s=70+b.t*160,k=Math.min(1,b.t*3.2);b.vx+=(dx/d*s-b.vx)*k;b.vy+=(dy/d*s-b.vy)*k;b.z+=dz/d*s*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(d<3.2||b.t>1.6){if(f.k==='bosspot')B.wound(w,w.boss,3,f);else wound(w,f,b.d,'lock');w.bolts.splice(i,1);}continue;}
  b.z-=165*dt;b.x+=b.vx*dt*2;b.y+=b.vy*dt*2;
  // a kind hand on the aim: bends a little toward what's nearly in front
  let best=null,bd=1.9;for(const f of w.foes){if(f.dead||f.z>b.z||f.z<b.z-60)continue;const d=Math.hypot(f.x-b.x,f.y-b.y)-f.r*.5;if(d<bd){bd=d;best=f;}}if(best){b.x+=(best.x-b.x)*7*dt;b.y+=(best.y-b.y)*7*dt;}
  let gone=b.z<-175;if(!gone)for(const f of w.foes)if(!f.dead&&Math.abs(f.z-b.z)<3.2&&Math.hypot(f.x-b.x,f.y-b.y)<f.r+.55){wound(w,f,b.d);gone=true;break;}
  if(!gone&&w.boss&&B.touch(w,w.boss,b))gone=true;if(!gone)for(const r of w.rocks)if(Math.abs(r.z-b.z)<3&&inRock(r,b.x,b.y,.1)){gone=true;ev(w,'spark',b.x,b.y,b.z);break;}if(gone)w.bolts.splice(i,1);}
 // ---- foes
 for(let i=w.foes.length-1;i>=0;i--){const f=w.foes[i];f.t+=dt;if(f.flash>0)f.flash-=dt;if(!f.dead){(pathOf[f.path]||pathOf.v)(w,f,dt);const D=K[f.k];if(D.gun&&f.z<-14&&f.z>-95&&!p.dead){f.gun-=dt;if(f.gun<=0){f.gun=D.gun*(.8+w.rand()*.5)/w.hard;orb(w,f.x,f.y,f.z,30,1.5);f.att=.35;ev(w,'orb',f.x,f.y,f.z,f.k);}}if(f.att>0)f.att-=dt;
   if(f.z>-2.2&&f.z<2&&f.path!=='behind'&&Math.hypot(f.x-p.x,f.y-p.y)<f.r+.8){if(p.roll>0&&f.k!=='mine')wound(w,f,3);else if(hurt(w,D.body||14,f.k,f.x,f.y))f.dead=1;}}
  if(f.dead||f.gone||f.z>12&&f.path!=='behind'||f.x>60||f.x<-60||f.y>40){if(!f.dead)f.gone=1;w.foes.splice(i,1);}}
 // ---- their shots
 for(let i=w.orbs.length-1;i>=0;i--){const o=w.orbs[i];o.t+=dt;if(o.g)o.vy-=o.g*dt;if(o.fn)o.fn(w,o,dt);o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.z>-1.6&&o.z<1.6&&Math.hypot(o.x-p.x,o.y-p.y)<o.r+.55){if(p.roll>0){o.vz=-90;o.vx=(w.rand()-.5)*30;o.back=1;w.score+=10;ev(w,'deflect',o.x,o.y);o.z=-2;continue;}if(hurt(w,o.d,'orb',o.x,o.y)){w.orbs.splice(i,1);continue;}}
  if(o.back&&w.boss&&o.z<w.boss.z+2&&Math.hypot(o.x-w.boss.x,o.y-w.boss.y)<w.boss.r*1.3){B.wound(w,w.boss,2);w.orbs.splice(i,1);continue;}if(o.z>10||o.t>9||o.z<-180||o.y<-4)w.orbs.splice(i,1);}
 // ---- rocks
 for(let i=w.rocks.length-1;i>=0;i--){const r=w.rocks[i],z0=r.z;r.z+=w.v*dt;if(z0<1.2&&r.z>-1.2&&!r.hit&&inRock(r,p.x,p.y,.62)){r.hit=1;if(hurt(w,18,'rock')){p.vx=-Math.sign(r.x-p.x||1)*14;}}else if(z0<-1&&r.z>=-1&&r.k!=='wall'){const d=nearRock(r,p.x,p.y);if(d<1.3&&d>0&&!r.hit){w.score+=60;ev(w,'close',p.x,p.y);}}if(r.z>16)w.rocks.splice(i,1);}
 // ---- things to pick up
 for(let i=w.items.length-1;i>=0;i--){const q2=w.items[i];q2.z+=w.v*(q2.k==='ring'||q2.k==='gold'?1:.7)*dt;const near=Math.hypot(q2.x-p.x,q2.y-p.y);if(q2.z>-14&&near<4&&!p.dead){q2.x+=(p.x-q2.x)*3.4*dt;q2.y+=(p.y-q2.y)*3.4*dt;}if(q2.z>-1.4&&near<1.9&&!p.dead){const k=q2.k;ev(w,'take',q2.x,q2.y,k);if(k==='ring'){w.rings++;w.score+=100;p.hp=Math.min(p.max,p.hp+6);}if(k==='gold'){w.gold++;w.score+=500;p.hp=Math.min(p.max,p.hp+20);if(w.gold%3===0){p.max+=25;p.hp=p.max;ev(w,'more');}}if(k==='pick'){p.power=Math.min(2,p.power+1);w.score+=200;}if(k==='bomb')p.bombs=Math.min(5,p.bombs+1);if(k==='amp')p.hp=Math.min(p.max,p.hp+35);if(k==='heart')p.lives++;w.items.splice(i,1);}else if(q2.z>6)w.items.splice(i,1);}
 // ---- beams: {hz|x/y, warn, on}: a line right across our plane
 for(let i=w.beams.length-1;i>=0;i--){const b=w.beams[i];b.t+=dt;if(b.move&&b.t>b.warn){b.at+=b.move*dt;}if(b.t>b.warn&&!b.snd){b.snd=1;ev(w,'beam',b.look);}if(b.t>b.warn&&b.t<b.warn+b.on&&!p.dead&&(b.hz?Math.abs(p.y-b.at)<b.w:Math.abs(p.x-b.at)<b.w))hurt(w,b.d||16,'beam');if(b.t>b.warn+b.on)w.beams.splice(i,1);}
 if(w.boss)B.stepBoss(w,w.boss,dt,orb);}
const inRock=(r,x,y,m)=>r.k==='tower'?Math.abs(x-r.x)<r.w/2+m&&y<r.h+m:r.k==='teeth'?Math.abs(x-r.x)<r.w/2+m&&y>13-r.h-m:r.k==='arch'?(Math.abs(Math.abs(x-r.x)-r.w/2-.9)<.9+m&&y<r.y+5.2)||(Math.abs(x-r.x)<r.w/2+1.8&&Math.abs(y-(r.y+5.2))<1+m):r.k==='wall'?!(Math.abs(x-r.x)<r.w/2-m&&Math.abs(y-r.y)<r.hh/2-m):false;
const nearRock=(r,x,y)=>r.k==='tower'?Math.max(Math.abs(x-r.x)-r.w/2,y-r.h):r.k==='teeth'?Math.max(Math.abs(x-r.x)-r.w/2,13-r.h-y):r.k==='arch'?Math.abs(x-r.x)<r.w/2?r.w/2-Math.abs(x-r.x):9:9;
function begin(w,k){const B=require('src/engines/metal/bosses.js');B.begin(w,k);}
Object.assign(exports,{LX,LO,HI,K,make,step,PIECE,wound,hurt,orb,inRock,ev,clamp,rng,spawn});
