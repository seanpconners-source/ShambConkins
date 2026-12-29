// Mega Mylo: how LOKI fights (owner, Dec 29: "a sword and a blaster... swipe swipe blast while he spins and attacks front and back... acrobatic and fluid, like
// metal gear rising... so many moves and just tears through all... fast"). FIRE FIRE FIRE = an opening cut, a second cut, a BLAST; each comes out of a bag of
// moves, never the same one twice running, and what happens round him chooses too: somebody right in front of the muzzle = point blank, behind him = he turns,
// above him = he goes up. In the air the same three with moves of their own. UP + FIRE = rising cut, DOWN + FIRE in the air = the plunge, FIRE in a dash = straight through.
// Jump and dash break off every move at any time: that is what makes it flow.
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
 twirl:{b:'b',len:20,next:11,go:[[1,3.6],[8,2.4]],hit:[[2,8,RING,5],[9,16,RING,4]],arc:[[2,16,28,62,-.6,-.6-TAU*1.25,0,-18]],snd:'saber-spin',old:[['slash2',0],['spin',0],['slash2',0,-1],['spin',0,-1],['slash2',0],['slash3',0]]},
 flurry:{b:'b',len:22,next:13,go:[[1,2.4],[7,2.2],[13,3.6]],hit:[[2,6,[0,66,-46,2],3],[8,12,[0,70,-30,6],3],[14,19,[0,80,-40,4],5]],arc:[[2,7,20,58,-1.3,.2],[8,13,22,62,.8,-.5],[14,20,8,84,-.18,.18,0,-20]],snd:'saber',snd2:[[8,'saber'],[14,'saber-stab']],old:[['slash1',0],['slash2',-.12],['slash3',0],['slash2',.12],['slash2',.15],['slash2',0]]},
 leap:{b:'b',len:20,next:11,go:[[1,3.8]],up:[[1,-3.4]],hit:[[2,16,[-24,60,-44,20],5]],arc:[[4,14,24,60,-2.6,1.2]],snd:'saber-spin',old:[['jump',0],['jumps',.6],['spin',2.2],['spin',4.2],['slash3',.2],['slash3',0]]},
 // ---- and the blast
 spin:{b:'c',len:26,next:17,go:[[1,2.4]],hit:[[3,20,RING,4]],shot:[[6,1,0],[14,-1,0],[21,1,0]],arc:[[3,21,26,58,2.4,2.4-TAU*1.5,0,-18]],snd:'saber-spin',old:[['spin',0],['blast',0],['slash2',0,-1],['blast',0,-1],['spin',0],['blast',0]]},
 backflip:{b:'c',len:28,next:20,go:[[1,-3]],up:[[1,-3.9]],hit:[[2,20,[-40,44,-50,14],4]],shot:[[7,1,.12],[13,1,.3],[19,-1,.2]],arc:[[3,20,24,52,0,-TAU*1.2,0,-22]],snd:'saber-spin',old:[['jump',0],['jumps',-1.4],['jumps',-2.9],['jumps',-4.3],['jumps',-5.6],['land',0]]},
 point:{b:'p',len:24,next:15,go:[[1,5.6],[9,-3.4]],hit:[[7,11,[-6,76,-48,6],13]],shot:[[8,1,0]],snd:'saber-stab',big:1,old:[['slash3',0],['shoot',.1],['blast',.08],['blast',-.12],['blast',-.2],['shoot',0]]},
 both:{b:'c',len:25,next:17,go:[[1,2.6]],hit:[[3,16,[-66,40,-46,8],5]],shot:[[5,1,0],[13,1,0],[13,-1,0]],arc:[[3,14,26,62,2.2,4.4,0,-18]],snd:'saber',old:[['shoot',0],['blast',0],['slash2',0,-1],['blast',0],['blast',-.08],['shoot',0]]},
 lift:{b:'p',len:32,next:23,go:[[1,6]],hit:[[3,8,[-4,72,-36,4],5],[19,23,[-6,84,-70,8],14]],shot:[[19,1,-.35]],arc:[[3,9,8,78,-.16,.16,0,-18]],snd:'saber-stab',big:1,old:[['slash2',.12],['slash2',.12],['slash2',-.2],['up',0],['blast',-.3],['shoot',0]]},
 // ---- in the air
 wheel:{b:'x',len:22,next:10,air:1,go:[[1,3.4]],hit:[[1,10,[-46,46,-54,26],4],[11,20,[-46,46,-54,26],4]],arc:[[1,21,22,54,0,TAU*2.1,0,-22]],snd:'saber-spin',old:[['spin',.6],['spin',2],['spin',3.4],['spin',4.8],['spin',6.2],['spin',7.4]]},
 xcut:{b:'x',len:18,next:9,air:1,go:[[1,3.8]],up:[[1,-1.2]],hit:[[2,7,[-10,62,-56,16],4],[8,14,[-10,66,-56,20],4]],arc:[[2,8,24,60,-2,.9],[8,15,26,64,1.4,-1.7]],snd:'saber',snd2:[[8,'saber']],old:[['up',-.2],['slash1',.2],['slash2',.3],['jumps',0],['slash1',-.2],['jumps',0]]},
 rain:{b:'x',len:24,next:13,air:1,up:[[1,-1.8]],hit:[[2,20,[-44,44,-50,24],4]],shot:[[5,1,.55],[11,-1,.55],[17,1,1.1]],arc:[[2,20,22,50,1,1-TAU*1.4,0,-22]],snd:'saber-spin',old:[['jumps',2.6],['blast',2.9],['blast',3.3,-1],['spin',4.4],['blast',5.6],['jumps',6.28]]},
 // ---- on demand
 upper:{b:'-',len:24,next:12,go:[[1,1.6]],up:[[2,-5.4]],hit:[[2,16,[-18,44,-84,8],6]],arc:[[2,16,26,64,1.2,-2.6]],snd:'saber-spin',old:[['slash3',0],['jumps',-.3],['up',0],['spin',-2],['spin',-4.2],['jump',-6.28]]},
 through:{b:'-',len:16,next:8,go:[[1,8]],hit:[[1,13,[-30,62,-40,8],7]],arc:[[1,12,20,80,-.3,.3,-10,-16]],snd:'saber',iv:1,old:[['dash',0],['slash2',.15],['slash2',.15],['slash3',.1],['slash3',0],['slash1',0]]},
};
const SHEET=Object.keys(M);for(const k of SHEET){M[k].k=k;M[k].n=6;}
const pools={a:['down','cross','stab','low'],b:['rise','twirl','flurry','leap'],c:['spin','backflip','both'],x:['wheel','xcut'],p:['point','lift']};
// out of a bag: every move once before one comes again, and never twice in a row
function deal(w,b){const p=w.p,B=p.bags=p.bags||{};if(!B[b]?.length){B[b]=pools[b].slice();for(let i=B[b].length-1;i>0;i--){const j=Math.floor(w.rand()*(i+1));[B[b][i],B[b][j]]=[B[b][j],B[b][i]];}if(B[b].length>1&&B[b][B[b].length-1]===p.lastMv)B[b].unshift(B[b].pop());}return B[b].pop();}
// who is near, seen from him: dx > 0 = on the side he looks to
function near(w){const p=w.p,L=w.foes.filter(f=>!f.dead&&!f.hidden).map(f=>({o:f,x:f.x,y:f.y,w:f.w,h:f.h}));if(w.boss&&w.bossOn)L.push({o:w.boss,x:w.boss.x,y:w.boss.y,w:w.boss.w,h:w.boss.h});let a=null,b=null,u=null;for(const f of L){const dx=(f.x-p.x)*p.dir,e=Math.abs(dx)-f.w/2,mid=f.y-f.h/2-(p.y-20);if(e>150)continue;
  if(mid<-46&&mid>-120&&e<46){if(!u||e<u.e)u={e,f};}else if(Math.abs(mid)<60){if(dx>=-4){if(!a||e<a.e)a={e,f};}else if(!b||e<b.e)b={e,f};}}return {a,b,u};}
const ground=(w,x)=>{const c=Math.floor(x/T),r=Math.floor((w.p.y+3)/T);for(let i=0;i<4;i++)if(S.solidT(w,c,r+i)||S.at(w,c,r+i)==='=')return true;return false;};
function start(w,q){const p=w.p,N=near(w),s=p.sw;let k;if(p.sl||p.ads){k='through';p.sl=p.ads=0;}else{if(!q.x&&!N.a&&N.b&&N.b.e<70)p.dir*=-1;const step=p.cbT>0?p.cb||0:0,hop=s&&s.m.b==='b';
  if(q.y<-.5&&!p.up1){k='upper';p.up1=1;}else if(!p.ground&&!hop)k=N.u&&!p.up1&&p.d2&&!N.a?(p.up1=1,'upper'):step<2?deal(w,'x'):'rain';else if(step===0&&N.u&&!N.a&&!N.b){k='upper';p.up1=1;}
  else if(step<2)k=deal(w,'ab'[step]);else{const c=N.a&&N.a.e<34&&!(N.b&&N.b.e<60);k=deal(w,c?'p':'c');}
  p.cb=k==='upper'?1:(step+1)%3;p.cbT=44;}
 const m=M[k];p.lastMv=k;p.sw={k,m,t:0,still:!p.ground&&(p.wall||p.wc>0||p.kq>6)?1:0/* at a wall or kicked off one: he cuts, his way through the air stays */,seen:new Set(),part:-1,far:N.a?N.a.e:null,id:(s?.id||0)+1};p.airN=p.ground?0:(p.airN||0)+1;if(!p.ground&&!p.sw.still&&p.airN<5)p.vy=Math.min(p.vy,1.2);ev(w,'saber',p.x,p.y,m.snd,k);}
// everything of one step of a move
function run(w,q,cut){const p=w.p,s=p.sw,m=s.m;s.t++;const t=s.t;for(const [a,v] of m.go||[])if(a===t&&!s.still){let z=v;/* he goes to whoever is in front of him */if(a<4&&v>0&&s.far!=null&&s.far>18)z=clamp((s.far-10)/5.5,v,9.5);if(z>2.5&&p.ground&&!ground(w,p.x+p.dir*(z*6+8)))z=1.2;s.vx=z*p.dir;}
 const wl=S.hitWall(w,p.x+p.dir*9-1,p.y-17,p.x+p.dir*9+1,p.y-5);if(wl&&!p.ground&&!s.still){s.vx=null;p.kt=0;}if(s.vx!=null){const drag=p.ground?.8:.9;p.vx=Math.abs(s.vx)>.5?s.vx:q.x*1.6;s.vx*=drag;p.kt=Math.max(p.kt||0,2);}else if(p.ground&&!wl)p.vx*=.8;
 for(const [a,v] of m.up||[])if(a===t&&!s.still&&(!m.air||p.airN<5)){p.vy=v;p.ground=false;p.coy=0;p.cut=false;}if(p.airN<5&&!wl&&!s.still&&(m.air||m.up&&!p.ground))p.vy=Math.min(p.vy,m.air?1.1:2.6);
 for(let i=0;i<m.hit.length;i++){const [a,b,box,d]=m.hit[i];if(t<a||t>b)continue;if(i!==s.part){s.part=i;s.seen=new Set();}cut(w,box,d,s.seen,m.big&&d>9?'big':'sword');}
 for(const [a,n] of m.snd2||[])if(a===t)ev(w,'saber',p.x,p.y,n);for(const [a,side,v] of m.shot||[])if(a===t)orb(w,side,v,m.big);if(m.iv||m.b==='c'||m.b==='p')p.inv=Math.max(p.inv,3);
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
Object.assign(exports,{M,pools,start,run,stepOrbs,look,near});
