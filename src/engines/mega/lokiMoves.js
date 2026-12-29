// Mega Mylo: how LOKI fights. FORMS, like a Jedi (owner, Dec 29: "too manic. Make it more intentional. One time is like spin slice blast. The other is like strike jump
// slash blast. Like combos... think like star wars jedis how they move. And every once in a while headshot an enemy point blank while looking at the camera"): every press
// of FIRE is the next beat of ONE combo (FORMS), written down here, never thrown together; a beat is wound up, struck and HELD for a moment before the next may
// come, and after the blast he stands for a breath. A form never comes twice running. Only its last beat looks round: somebody at the muzzle = point blank, else an aimed shot.
// Now and then the last beat is a FINISHER (fin): the world stands still (w.frz), the camera goes in (w.cine): `nolook` = blaster at the head, he looks at YOU;
// `behind` = over the shoulder, never turns round; `quiet` = one cut through all of them, he stands up, and only then they fall apart.
// UP + FIRE = rising cut, DOWN + FIRE in the air = the plunge, FIRE in a dash = straight through. Jump and dash break off every beat (never a finisher).
// A move: len = steps of 1/60 s · next = from here the next one may start · go [[step, speed]] · up [[step, speed]] · hit [[from, to, [behind, front, top, bottom],
// damage]] · shot [[step, side (1 ahead, -1 behind), up/down]] · turn [[step]] = he faces the other way · arc = the light of the blade [from, to, r0, r1, a0, a1, dx, dy]
// (side -1 = behind him) · n = painted steps in the sheet loki-<name> · old = what is shown until that sheet is painted: [pose of hero-loki, turned by, dx, dy].
const S=require('src/engines/mega/sim.js');const {T,ev,clamp,strike}=S;
const TAU=Math.PI*2,AR=[-1.9,.8],RING=[-54,58,-46,8];
const M={
 // ---- the first cut
 down:{b:'a',len:16,next:7,go:[[1,3.6]],hit:[[2,10,[-14,60,-56,10],4]],arc:[[2,10,24,58,-2.1,.9]],snd:'saber',old:[['up',0],['slash1',0],['slash2',.1],['slash3',.1],['slash3',0],['slash2',0]]},
 cross:{b:'a',len:15,next:7,go:[[1,3.2]],hit:[[2,10,[-18,64,-36,8],4]],arc:[[2,9,28,62,1.3,-1.2]],snd:'saber',old:[['slash3',-.1],['slash2',0],['slash2',0],['slash1',0],['slash1',0],['idle',0]]},
 stab:{b:'a',len:15,next:8,go:[[2,7.4]],hit:[[2,12,[-4,78,-32,2],5]],arc:[[3,12,8,84,-.16,.16,0,-20]],snd:'saber-stab',old:[['slash1',-.1],['slash2',.12],['slash2',.16],['slash2',.16],['slash2',.08],['slash2',0]]},
 low:{b:'a',len:18,next:9,go:[[1,6.4]],hit:[[2,14,[-16,64,-24,8],4]],arc:[[3,12,24,64,.75,-.5,4,-8]],snd:'saber',old:[['slash3',0],['dash',0],['slash3',.12],['slash3',.12],['slash3',0],['slash2',0]]},
 // ---- the second one
 rise:{b:'b',len:18,next:9,go:[[1,2.8]],up:[[2,-2.8]],hit:[[2,11,[-12,56,-72,8],5]],arc:[[2,11,26,62,1.1,-2]],snd:'saber',old:[['slash3',0],['slash2',-.3],['jumps',-.3],['up',-.2],['up',-.1],['idle',0]]},
 twirl:{b:'b',len:20,next:11,go:[[1,3.6],[8,2.4]],hit:[[2,8,RING,5],[9,16,RING,4]],arc:[[2,14,28,62,-.6,-.6-TAU,0,-18]],snd:'saber-spin',old:[['slash2',0],['spin',0],['slash2',0,-1],['spin',0,-1],['slash2',0],['slash3',0]]},
 flurry:{b:'b',len:22,next:13,go:[[1,2.4],[7,2.2],[13,3.6]],hit:[[2,6,[0,66,-46,2],3],[8,12,[0,70,-30,6],3],[14,19,[0,80,-40,4],5]],arc:[[2,7,20,58,-1.3,.2],[8,13,22,62,.8,-.5],[14,20,8,84,-.18,.18,0,-20]],snd:'saber',snd2:[[8,'saber'],[14,'saber-stab']],old:[['slash1',0],['slash2',-.12],['slash3',0],['slash2',.12],['slash2',.15],['slash2',0]]},
 leap:{b:'b',len:20,next:11,go:[[1,3.8]],up:[[1,-3.4]],hit:[[2,16,[-24,60,-44,20],5]],arc:[[4,14,24,60,-2.6,1.2]],snd:'saber-spin',old:[['jump',0],['jumps',.6],['spin',2.2],['spin',4.2],['slash3',.2],['slash3',0]]},
 // ---- and the blast
 spin:{b:'c',len:26,next:17,go:[[1,2.4]],hit:[[3,20,RING,4]],shot:[[7,1,0],[17,-1,0]],arc:[[3,20,26,58,2.4,2.4-TAU,0,-18]],snd:'saber-spin',old:[['spin',0],['blast',0],['slash2',0,-1],['blast',0,-1],['spin',0],['blast',0]]},
 backflip:{b:'c',len:28,next:20,go:[[1,-3]],up:[[1,-3.9]],hit:[[2,20,[-40,44,-50,14],4]],shot:[[7,1,.12],[14,1,.3]],arc:[[3,20,24,52,0,-TAU*1.2,0,-22]],snd:'saber-spin',old:[['jump',0],['jumps',-1.4],['jumps',-2.9],['jumps',-4.3],['jumps',-5.6],['land',0]]},
 point:{b:'p',len:24,next:15,go:[[1,5.6],[9,-3.4]],hit:[[7,11,[-6,76,-48,6],13]],shot:[[8,1,0]],snd:'saber-stab',big:1,old:[['slash3',0],['shoot',.1],['blast',.08],['blast',-.12],['blast',-.2],['shoot',0]]},
 both:{b:'c',len:25,next:17,go:[[1,2.6]],hit:[[3,16,[-66,40,-46,8],5]],shot:[[12,1,0],[12,-1,0]],arc:[[3,14,26,62,2.2,4.4,0,-18]],snd:'saber',old:[['shoot',0],['blast',0],['slash2',0,-1],['blast',0],['blast',-.08],['shoot',0]]},
 lift:{b:'p',len:32,next:23,go:[[1,6]],hit:[[3,8,[-4,72,-36,4],5],[19,23,[-6,84,-70,8],14]],shot:[[19,1,-.35]],arc:[[3,9,8,78,-.16,.16,0,-18]],snd:'saber-stab',big:1,old:[['slash2',.12],['slash2',.12],['slash2',-.2],['up',0],['blast',-.3],['shoot',0]]},
 // feet planted, one aimed shot
 aim:{b:'c',len:26,next:20,go:[[1,1.2],[11,-2.6]],shot:[[10,1,0]],snd:'saber',big:1,old:[['slash3',0],['shoot',0],['shoot',0],['blast',0],['blast',-.08],['shoot',0]]},
 // ---- finishers
 nolook:{b:'f',fin:1,len:92,next:88,at:44,snd:'saber',old:[['slash3',0],['idle',0],['shoot~',0],['blast~',-.06],['shoot~',0],['idle~',0]]},
 behind:{b:'f',fin:1,len:86,next:82,at:38,snd:'saber',old:[['slash2',0],['idle',0],['shoot~',0,-1],['blast~',.05,-1],['shoot~',0,-1],['idle',0]]},
 quiet:{b:'f',fin:1,len:96,next:92,at:64,snd:'saber-stab',old:[['dash',0],['slash2',.1],['slash3',0],['land',0],['guard',0],['idle~',0]]},
 // ---- in the air
 wheel:{b:'x',len:22,next:10,air:1,go:[[1,3.4]],hit:[[1,10,[-46,46,-54,26],4],[11,20,[-46,46,-54,26],4]],arc:[[1,20,22,54,0,TAU*1.1,0,-22]],snd:'saber-spin',old:[['spin',.4],['spin',1.5],['spin',2.7],['spin',3.9],['spin',5.1],['jumps',6.28]]},
 xcut:{b:'x',len:18,next:9,air:1,go:[[1,3.8]],up:[[1,-1.2]],hit:[[2,7,[-10,62,-56,16],4],[8,14,[-10,66,-56,20],4]],arc:[[2,8,24,60,-2,.9],[8,15,26,64,1.4,-1.7]],snd:'saber',snd2:[[8,'saber']],old:[['up',-.2],['slash1',.2],['slash2',.3],['jumps',0],['slash1',-.2],['jumps',0]]},
 rain:{b:'x',len:24,next:13,air:1,up:[[1,-1.8]],hit:[[2,20,[-44,44,-50,24],4]],shot:[[5,1,.55],[11,-1,.55],[17,1,1.1]],arc:[[2,20,22,50,1,1-TAU*1.4,0,-22]],snd:'saber-spin',old:[['jumps',2.6],['blast',2.9],['blast',3.3,-1],['spin',4.4],['blast',5.6],['jumps',6.28]]},
 // ---- on demand
 upper:{b:'-',len:24,next:12,go:[[1,1.6]],up:[[2,-5.4]],hit:[[2,16,[-18,44,-84,8],6]],arc:[[2,16,26,64,1.2,-2.6]],snd:'saber-spin',old:[['slash3',0],['jumps',-.3],['up',0],['spin',-2],['spin',-4.2],['jump',-6.28]]},
 through:{b:'-',len:16,next:8,go:[[1,8]],hit:[[1,13,[-30,62,-40,8],7]],arc:[[1,12,20,80,-.3,.3,-10,-16]],snd:'saber',iv:1,old:[['dash',0],['slash2',.15],['slash2',.15],['slash3',.1],['slash3',0],['slash1',0]]},
};
const SHEET=Object.keys(M);for(const k of SHEET){const m=M[k];m.k=k;m.n=6;
 // the beat: everything takes longer than it needs, and the end of it is held. (at = the step of a finisher that kills)
 const z=m.fin||k==='through'?1:m.air?1.25:m.b==='c'||m.b==='p'?1.4:1.45,f=v=>Math.max(1,Math.round(v*z));if(z>1){m.len=f(m.len);m.next=f(m.next);for(const n of ['go','up','shot','snd2'])for(const q of m[n]||[])q[0]=f(q[0]);for(const q of m.hit||[]){q[0]=f(q[0]);q[1]=f(q[1]);q[3]*=1.5;}for(const q of m.arc||[]){q[0]=f(q[0]);q[1]=f(q[1]);}}m.hit=m.hit||[];}
// the forms. The last beat = [somebody at the muzzle, nobody there]
const FORMS=[['twirl','cross',['point','aim']],['down','leap','cross',['lift','aim']],['stab','twirl',['point','both']],['low','rise','down',['lift','backflip']],['cross','down',['point','spin']],['down','stab','flurry',['lift','aim']],['low','cross','twirl',['point','both']]];
const AIR=[['xcut','wheel','rain'],['wheel','xcut','rain']];
const pools={a:['down','cross','stab','low'],b:['rise','twirl','flurry','leap'],c:['spin','backflip','both','aim'],x:['wheel','xcut'],p:['point','lift'],f:['nolook','behind','quiet']};
// the next form out of a bag: every one of them once before one comes again, and never the same twice in a row
function deal(w,L,n){const p=w.p,B=p.bags=p.bags||{};if(!B[n]?.length){B[n]=L.map((_,i)=>i);for(let i=L.length-1;i>0;i--){const j=Math.floor(w.rand()*(i+1));[B[n][i],B[n][j]]=[B[n][j],B[n][i]];}if(B[n][L.length-1]===p['last'+n])B[n].unshift(B[n].pop());}return L[p['last'+n]=B[n].pop()];}
// who is near, seen from him: dx > 0 = on the side he looks to
function near(w){const p=w.p,L=w.foes.filter(f=>!f.dead&&!f.hidden).map(f=>({o:f,x:f.x,y:f.y,w:f.w,h:f.h}));if(w.boss&&w.bossOn)L.push({o:w.boss,x:w.boss.x,y:w.boss.y,w:w.boss.w,h:w.boss.h});let a=null,b=null,u=null;for(const f of L){const dx=(f.x-p.x)*p.dir,e=Math.abs(dx)-f.w/2,mid=f.y-f.h/2-(p.y-20);if(e>150)continue;
  if(mid<-46&&mid>-120&&e<46){if(!u||e<u.e)u={e,f};}else if(Math.abs(mid)<60){if(dx>=-4){if(!a||e<a.e)a={e,f};}else if(!b||e<b.e)b={e,f};}}return {a,b,u};}
const ground=(w,x)=>{const c=Math.floor(x/T),r=Math.floor((w.p.y+3)/T);for(let i=0;i<4;i++)if(S.solidT(w,c,r+i)||S.at(w,c,r+i)==='=')return true;return false;};
const FIN=600;// at least ten seconds between two finishers
function start(w,q){const p=w.p,N=near(w),s=p.sw,hop=!p.ground&&p.hop/* a beat of the form took him off the ground: the form goes on */;let k,tg=null;if(p.sl||p.ads){k='through';p.sl=p.ads=0;p.form=null;}else{const last=()=>p.fi===p.form.length-1;
  if(!(p.cbT>0)||p.fair!==!(p.ground||hop))p.form=null;
  if(q.y<-.5&&!p.up1){k='upper';p.up1=1;p.form=null;}
  else if(!p.ground&&!hop){if(!p.form){p.form=deal(w,AIR,'air');p.fi=0;p.fair=true;}if(N.u&&!p.up1&&p.d2&&!N.a){k='upper';p.up1=1;}else k=p.form[p.fi];}
  else{if(!p.form){p.form=deal(w,FORMS,'form');p.fi=0;p.fair=false;}const end=last(),f=end&&finisher(w,N);
   if(f){k=f[0];tg=f[1];}else{if(!q.x&&!N.a&&N.b&&N.b.e<70)p.dir*=-1;if(p.fi===0&&N.u&&!N.a&&!N.b&&!p.up1){k='upper';p.up1=1;}else{k=p.form[p.fi];if(Array.isArray(k))k=N.a&&N.a.e<40&&!(N.b&&N.b.e<60)?k[0]:N.b&&N.b.e<90&&N.a&&k[1]==='aim'?'both':k[1];}}}
  if(k!=='upper'||p.form){if(p.form&&++p.fi>=p.form.length)p.form=null;}p.cbT=M[k].len+30;}
 const m=M[k];p.hop=!p.ground&&!p.hop?0:m.up&&!m.air&&k!=='upper'||hop?1:0;p.lastMv=k;p.sw={k,m,t:0,tg,still:!p.ground&&(p.wall||p.wc>0||p.kq>6)?1:0/* at a wall or kicked off one: he cuts, his way through the air stays */,seen:new Set(),part:-1,far:N.a?N.a.e:null,id:(s?.id||0)+1};p.airN=p.ground?0:(p.airN||0)+1;if(!p.ground&&!p.sw.still&&p.airN<5)p.vy=Math.min(p.vy,1.2);ev(w,'saber',p.x,p.y,m.snd,k);
 if(m.fin){p.finT=FIN+Math.floor(w.rand()*240);w.frz=m.len;p.sw.x0=p.x;p.sw.y=p.y;w.bad=w.bad.filter(b=>b.stay||b.big);ev(w,'fin',p.x,p.y,k);}}
// is this the moment for one? Only a machine that stands on his own ground, near, and nobody of the giants
function finisher(w,N){const p=w.p;if(p.finT>0||w.boss||w.chase||!p.ground||p.hurt>0)return null;const L=w.foes.filter(f=>!f.dead&&!f.hidden&&f.st!=='fall'&&!f.fly&&f.k!=='turret'&&f.h>=20&&f.w<40&&Math.abs(f.y-p.y)<8).map(f=>({f,d:(f.x-p.x)*p.dir})),ok=d=>{for(const v of [.3,.6,1])if(!ground(w,p.x+p.dir*d*v)||S.hitWall(w,p.x+p.dir*d*v-8,p.y-24,p.x+p.dir*d*v+8,p.y-4))return false;return true;};
 const A=L.filter(q=>q.d>=0&&q.d<110).sort((a,b)=>a.d-b.d),B=L.filter(q=>q.d<0&&q.d>-100).sort((a,b)=>b.d-a.d),C=[];if(A[0]&&ok(Math.max(10,A[0].d)))C.push(['nolook',[A[0].f]]);if(B[0]&&ok(B[0].d))C.push(['behind',[B[0].f]]);if(A.length>2&&ok(A[A.length-1].d+44))C.push(['quiet',A.map(q=>q.f)]);if(!C.length)return null;const D=C.filter(q=>q[0]!==p.lastFin),q=(D.length?D:C)[Math.floor(w.rand()*(D.length||C.length))];p.lastFin=q[0];return q;}
// one step of a finisher. s.tg = who it is for
function fin(w){const p=w.p,s=p.sw,m=s.m,t=s.t,f=s.tg[0],E=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);};p.inv=Math.max(p.inv,20);p.vx=p.vy=0;p.y=s.y;let to=s.x0,cx=(p.x+f.x)/2;
 if(s.k==='quiet'){const e=s.tg[s.tg.length-1];to=e.x+p.dir*(e.w/2+34);p.x=s.x0+(to-s.x0)*E(3,14);cx=(s.x0+to)/2+(p.x-(s.x0+to)/2)*E(20,60)*.4;if(t===6)ev(w,'saber',p.x,p.y,'saber-big');if(t===8)w.marks=s.tg.map((q,i)=>({f:q,x:q.x,y:q.y-q.h/2,t:-i*2,a:(i%2?1:-1)*(.3+.2*w.rand())}));if(t===52)ev(w,'saber',p.x,p.y,'saber-stab');}
 else{const side=s.k==='behind'?-1:1;to=f.x-side*p.dir*(f.w/2+21);p.x=s.x0+(to-s.x0)*E(2,16);if(t===18)ev(w,'saber',p.x,p.y,'select');}
 if(t===m.at){for(const q of s.tg)if(!q.dead&&q.st!=='fall')strike(w,q,99,Math.sign(q.x-p.x)||1);w.foes=w.foes.filter(q=>!q.dead);w.shake=s.k==='quiet'?14:18;const side=s.k==='behind'?-1:1;ev(w,'finhit',f.x,f.y-f.h+4,s.k,side*p.dir);w.marks=null;}
 const g=E(4,24)*(1-E(m.len-14,m.len)),K=s.k==='quiet'?.5:1.05;w.cine={x:cx,y:p.y-26,k:1+K*g,span:120,bars:g};
 if(t>=m.len-1){w.cine=null;w.marks=null;w.frz=0;p.sw=null;p.form=null;p.cbT=0;}}
// everything of one step of a move
function run(w,q,cut){const p=w.p,s=p.sw,m=s.m;s.t++;if(m.fin){fin(w);return;}const t=s.t;for(const [a,v] of m.go||[])if(a===t&&!s.still){let z=v;/* he goes to whoever is in front of him */if(a<4&&v>0&&s.far!=null&&s.far>18)z=clamp((s.far-10)/5.5,v,9.5);if(z>2.5&&p.ground&&!ground(w,p.x+p.dir*(z*6+8)))z=1.2;s.vx=z*p.dir;}
 const wl=S.hitWall(w,p.x+p.dir*9-1,p.y-17,p.x+p.dir*9+1,p.y-5);if(wl&&!p.ground&&!s.still){s.vx=null;p.kt=0;}if(s.vx!=null){const drag=p.ground?.8:.9;p.vx=Math.abs(s.vx)>.5?s.vx:q.x*1.6;s.vx*=drag;p.kt=Math.max(p.kt||0,2);}else if(p.ground&&!wl)p.vx*=.8;
 for(const [a,v] of m.up||[])if(a===t&&!s.still&&(!m.air||p.airN<5)){p.vy=v;p.ground=false;p.coy=0;p.cut=false;}if(p.airN<5&&!wl&&!s.still&&(m.air||m.up&&!p.ground))p.vy=Math.min(p.vy,m.air?1.1:2.6);
 for(let i=0;i<m.hit.length;i++){const [a,b,box,d]=m.hit[i];if(t<a||t>b)continue;if(i!==s.part){s.part=i;s.seen=new Set();}cut(w,box,d,s.seen,m.big&&d>9?'big':'sword');}
 for(const [a,n] of m.snd2||[])if(a===t)ev(w,'saber',p.x,p.y,n);for(const [a,side,v] of m.shot||[])if(a===t)orb(w,side,v,m.big);if(m.iv||m.b==='c'||m.b==='p'||m.b==='f')p.inv=Math.max(p.inv,3);
 if(t>=m.next&&s.next){start(w,{...q,fireP:true});return;}if(t>=m.len||(m.air||k2(m))&&p.ground&&t>6)p.sw=null;}
const k2=m=>m.k==='upper';
// a ball of violet light, thrown ahead or behind; it goes through the small ones
function orb(w,side,v=0,big=0){const p=w.p,d=side*p.dir,a=v*.9;(w.orbs=w.orbs||[]).push({x:p.x+d*22,y:p.y-22,vx:Math.cos(a)*7.6*d,vy:Math.sin(a)*7.6,r:big?15:11,big,d:big?9:6,t:0,seen:new Set()});if(big)w.shake=Math.max(w.shake,6);ev(w,'orbgo',p.x+d*22,p.y-22,big?1:0,d);}
function stepOrbs(w,wound){for(let i=(w.orbs||[]).length-1;i>=0;i--){const o=w.orbs[i];o.t++;o.x+=o.vx;o.y+=o.vy;let end=o.t>52?1:0;const near=(x,y,hw,h)=>Math.abs(o.x-x)<hw+o.r&&o.y+o.r>y-h&&o.y-o.r<y;
  for(const f of w.foes)if(!f.dead&&!f.hidden&&!o.seen.has(f)&&near(f.x,f.y,f.w/2,f.h)){o.seen.add(f);strike(w,f,o.d,Math.sign(o.vx));ev(w,'orbhit',o.x,o.y,0);}for(const b of w.bad)if(!b.big&&!b.stay&&Math.hypot(b.x-o.x,b.y-o.y)<b.r+o.r){b.life=0;b.blast=0;b.end=null;}
  const B=w.boss;if(B&&w.bossOn&&!o.seen.has(B)&&near(B.x,B.y,B.w/2,B.h)){o.seen.add(B);wound(w,B,o.d);end=2;}const c=Math.floor(o.x/T),r=Math.floor(o.y/T);if(S.at(w,c,r)==='%'){w.T[r][c]=' ';ev(w,'break',(c+.5)*T,(r+.5)*T);end=2;}else if(S.solidT(w,c,r))end=2;
  if(end){if(end===2)ev(w,'orbhit',o.x,o.y,1);w.orbs.splice(i,1);}}}
// what he looks like now: {n: his sheet loki-<n>, f: its cell, old: [pose of hero-loki, turned, mirrored]}. Pure: the picture side only draws it
function look(w){const p=w.p,s=p.sw,A=(n,f,...old)=>({n,f:'f'+f,old});if(s){const i=Math.min(s.m.n-1,Math.floor(s.t/s.m.len*s.m.n)),o=s.m.old[i];return {n:s.k,f:'f'+(i+1),old:o};}
 if(p.pl)return A('plunge',1+Math.floor(w.t/4)%2,'down',0);if(p.lad)return A('climb',1+Math.floor(p.anim/9)%4,p.pose==='climbs'?'climbs':'climb'+(p.pose==='climb'?'':''),0);
 if(p.fl>0){const u=1-p.fl/20;return A('flip',1+Math.min(5,Math.floor(u*6)),'jump',u*TAU);}if(p.roll>0){const u=1-p.roll/18;return A('roll',1+Math.min(5,Math.floor(u*6)),'dash',u*TAU*.98,1,13);}
 if(p.sl||p.ads)return A('dash',1+Math.min(3,Math.floor(w.t/3)%4),'dash',0);if(p.wall)return A('wall',1,'wall',0);if(!p.ground)return A('jump',p.vy<-2.4?1:p.vy<0?2:p.vy<2.4?3:4,'jump',0);
 if(p.ldT>0)return A('stand',6,'land',0);if(Math.abs(p.vx)>.4)return A('run',1+Math.floor(p.anim/8)%8,'run'+(1+Math.floor(p.anim/11)%4),0);return A('stand',1+Math.floor(w.t/14)%4,'idle',0);}
Object.assign(exports,{M,pools,FORMS,AIR,start,run,stepOrbs,look,near});
