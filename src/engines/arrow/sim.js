// TOWERFALL rules (after TowerFall Ascension): 16x14 tiles that wrap at the open edges, 3 arrows you have to pick up again, 8-way aim (hold SHOOT,
// let go to fire), wall jumps, stomps, and a DODGE that catches arrows. Versus = rounds, last archer standing, a skull per kill, first to `goal`.
// Quest = waves of monsters out of the portals. Pure + Node-testable, runs inside act/rollback.js. Units: px, T = 16 a tile, 60 steps a second.
const {rnd}=require('src/engines/act/rollback.js');
const T=16,CW=16,CH=14,WW=CW*T,WH=CH*T,B={A:1,S:2,D:4},clamp=(v,a,b)=>v<a?a:v>b?b:v;
// # wall, = jump-through ledge, P archer, C chest, o portal, ^ spikes
const MAPS=[
 {id:'keep',name:'The Old Keep',m:['######....######','#..............#','#..o........o..#','#.P..........P.#','###...====...###','......C..C......','......####......','...............','.===........===.','.......CC.......','##...######...##','#P............P#','#....o....o....#','######....######']},
 {id:'moon',name:'Moonwell Abbey',m:['####........####','#..o........o..#','#......##......#','#P....####....P#','####..........##','.......CC.......','....========....','................','##............##','#..C........C..#','#.###..==..###.#','#P............P#','#......o.......#','#####..##..#####']},
 {id:'forge',name:'Ember Foundry',m:['#######..#######','#P............P#','#.....o..o.....#','####........####','.......##.......','..C....##....C..','.====......====.','.......CC.......','#.....####.....#','##............##','#....==..==....#','#P............P#','#..^^......^^..#','#######..#######']},
 {id:'dock',name:'The Sky Dock',m:['................','..P..........P..','.####......####.','.......oo.......','.....======.....','................','###..........###','..C....CC....C..','......####......','..==........==..','................','.P............P.','####........####','..####....####..']},
 {id:'thorn',name:'Thorn Cloister',m:['###..######..###','#P............P#','#..==......==..#','#......oo......#','...#...##...#...','...#...CC...#...','...####..####...','................','##...C....C...##','#...====.===...#','#..............#','#P............P#','##.o..^^^^..o.##','###..######..###']},
 {id:'vault',name:'The Drowned Vault',m:['######....######','#......CC......#','#P....====....P#','###..........###','#......##......#','#..o...##...o..#','....========....','................','#.===......===.#','#......CC......#','#....######....#','#P............P#','###....o.....###','######....######']},
 {id:'crown',name:'The Crown Room',m:['####..####..####','#P............P#','#...o......o...#','#.====.##.====.#','.......##.......','.......CC.......','###..======..###','................','...C........C...','.======..======.','................','#P............P#','#..==......==..#','####..####..####']}];
for(const q of MAPS)q.m=q.m.map(r=>(r+'................').slice(0,CW));
const tile=(M,c,r)=>M[(r%CH+CH)%CH][(c%CW+CW)%CW];
const solid=(M,x,y)=>tile(M,Math.floor(x/T),Math.floor(y/T))==='#';
const spots=(M,ch)=>{const L=[];M.forEach((r,j)=>[...r].forEach((c,i)=>c===ch&&L.push([i*T+T/2,j*T+T])));return L;};
const wrapD=(d,S)=>d>S/2?d-S:d<-S/2?d+S:d;const dx=(a,b)=>wrapD(b.x-a.x,WW),dy=(a,b)=>wrapD(b.y-a.y,WH);
const KIND={n:{v:5.2,g:.11,gt:12},b:{v:4.7,g:.12,gt:12},l:{v:7.5,g:0,gt:0},d:{v:4.6,g:0,gt:0},s:{v:3.3,g:0,gt:0}};
const FOE={slime:{w:6,h:9,hp:1,v:.55,pts:100},bat:{w:6,h:8,hp:1,v:.95,pts:150},ghost:{w:7,h:12,hp:1,v:.5,pts:200},cult:{w:5,h:13,hp:1,v:.4,pts:200},knight:{w:6,h:14,hp:2,v:.55,pts:300},imp:{w:5,h:9,hp:1,v:1.5,pts:200},warden:{w:20,h:34,hp:14,v:.9,pts:3000}};
const WAVES=[['slime slime','bat bat slime','slime slime bat bat'],['cult slime slime','ghost bat bat','cult cult slime bat','knight slime slime'],['imp imp','ghost ghost cult','knight bat bat bat','imp cult knight','warden']];
const archer=(t,x,y,ai)=>({t,x,y,vx:0,vy:0,f:x<WW/2?1:-1,arr:['n','n','n'],on:0,wall:0,coy:0,buf:0,jt:0,dg:0,dc:0,aim:0,ax:1,ay:0,dead:0,inv:0,sh:0,wing:0,rt:0,rsp:0,pb:0,ai:ai||0,m:{s:t*77+3},k:0});
function init(seed,{map=0,n=2,goal=5,mode='vs',skill=.6,lives=3,waves=null,time=0,duo=1}={}){const st={rng:seed|0,t:0,mode,map,goal,skill,n:mode==='q'?duo?2:1:n,P:[],A:[],E:[],C:[],X:[],sk:[0,0,0,0],score:[0,0],lives:mode==='q'?duo?[lives,lives]:[lives,0]:[0,0],round:0,phase:'ready',pt:0,win:-1,over:false,wave:0,won:0,waves:waves||WAVES.flat(),time,ids:1,ev:[],combo:0,ct:0};setup(st);return st;}
const M=st=>MAPS[st.map].m;
function setup(st){st.round++;const S=spots(M(st),'P'),o=st.round%2;st.P=[];const order=st.mode==='q'?[S.length-2,S.length-1]:o?[0,S.length-1,1,S.length-2]:[S.length-1,0,S.length-2,1];for(let i=0;i<st.n;i++){const [x,y]=S[(order[i]+S.length)%S.length];st.P.push(archer(i,x,y,i>1?1:0));}
 st.A=[];st.X=[];if(st.mode!=='q'||st.round===1)st.C=[];st.phase='ready';st.pt=0;st.ch=60*4+Math.floor(rnd(st)*120);}
const box=(p,w=4.5,h=13)=>[p.x-w,p.y-h,p.x+w,p.y];
function hitB(st,x,y,w,h){const m=M(st);for(let yy=y-h+.01;;yy+=T){const e=yy>=y-.01;for(let xx=x-w;;xx+=T){const f=xx>=x+w;if(solid(m,Math.min(xx,x+w-.01),Math.min(yy,y-.01)))return true;if(f)break;}if(e)break;}return false;}
function moveX(st,p,d,w,h){const n=Math.ceil(Math.abs(d)/3),s=d/n;for(let i=0;i<n;i++){if(hitB(st,p.x+s,p.y,w,h)){return true;}p.x+=s;}return false;}
function moveY(st,p,d,w,h,drop){const n=Math.ceil(Math.abs(d)/3),s=d/n,m=M(st);for(let i=0;i<n;i++){if(hitB(st,p.x,p.y+s,w,h)){if(s>0)p.y=Math.floor((p.y+s)/T)*T;return true;}if(s>0&&!drop){const r0=Math.floor((p.y-.01)/T),r1=Math.floor((p.y+s-.01)/T);if(r1!==r0)for(const X of [p.x-w+.5,p.x+w-.5])if(tile(m,Math.floor(X/T),r1)==='='){p.y=r1*T;return true;}}p.y+=s;}return false;}
const ground=(st,p,w,drop)=>{const m=M(st),r=Math.floor((p.y+.5)/T);if(Math.abs(p.y-r*T)>.6)return false;for(const X of [p.x-w+.5,p.x+w-.5]){const c=tile(m,Math.floor(X/T),r);if(c==='#'||c==='='&&!drop)return true;}return false;};
const wrap=p=>{p.x=(p.x%WW+WW)%WW;p.y=(p.y%WH+WH)%WH;};
const spike=(st,p)=>tile(M(st),Math.floor(p.x/T),Math.floor((p.y-2)/T))==='^'&&(p.y-2)%T>7;
function los(st,a,b){const X=dx(a,b),Y=dy(a,b),d=Math.hypot(X,Y),n=Math.ceil(d/6);for(let i=1;i<n;i++)if(solid(M(st),a.x+X*i/n,a.y-7+Y*i/n))return false;return true;}
function fire(st,p,own){const k=p.arr.shift();if(!k)return;const K=KIND[k];let a=Math.atan2(p.ay,p.ax),best=.36,bt=null;const L=st.P.filter(q=>q!==p&&!q.dead&&(st.mode!=='q')).concat(st.E.filter(e=>e.hp>0));for(const q of L){const X=dx(p,q),Y=dy(p,q)+(q.h?-q.h/2+6:0),d=Math.hypot(X,Y);if(d>150||!los(st,p,q))continue;let e=Math.atan2(Y,X)-a;e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)<best){best=Math.abs(e);bt=e-(K.g?Math.min(.12,Math.max(0,d-55)*.0011)*Math.sign(X)*-1*-1:0);}}if(bt!==null)a+=bt;
 st.A.push({id:st.ids++,x:p.x+Math.cos(a)*6,y:p.y-7+Math.sin(a)*4,vx:Math.cos(a)*K.v,vy:Math.sin(a)*K.v,k,own,t:0,st:0,bn:0,a});p.f=Math.cos(a)<-.1?-1:Math.cos(a)>.1?1:p.f;p.rt=14;if(!p.on&&p.ay>0)p.vy=Math.min(p.vy,-1.2);st.ev.push(['shoot',p.t,k]);}
function boom(st,x,y,own){st.X.push({x,y,t:0,own});st.ev.push(['boom',x,y]);}
function kill(st,p,by,how){if(p.dead||p.inv>0)return;if(p.sh){p.sh=0;p.inv=40;st.ev.push(['shield',p.t]);return;}p.dead=1;p.dt=0;p.vx=(p.vx||0)*.4;p.vy=-2.6;for(const k of p.arr.slice(0,3)){st.A.push({id:st.ids++,x:p.x,y:p.y-8,vx:(rnd(st)-.5)*2.4,vy:-1.5-rnd(st),k,own:-1,t:0,st:2,bn:0,a:0});}p.arr=[];st.ev.push(['kill',p.t,by,how]);
 if(st.mode==='q'){st.lives[p.t]--;p.rsp=100;st.combo=0;return;}
 if(by>=0&&by!==p.t){st.sk[by]++;st.P[by].k++;}else if(st.sk[p.t]>0)st.sk[p.t]--;}
function foeHit(st,e,by,x,how){if(e.hp<=0||e.st<30)return;if(e.k==='knight'&&how==='arrow'&&Math.sign(x)===-e.f){st.ev.push(['clank',e.x,e.y]);e.f*=1;return 'clank';}e.hp--;e.fl=8;if(e.hp<=0){st.combo=Math.min(9,st.combo+1);st.ct=150;const pts=FOE[e.k].pts*Math.max(1,st.combo);if(by>=0&&by<2)st.score[by]+=pts;st.ev.push(['foe',e.x,e.y,e.k,pts,by]);}else st.ev.push(['foehit',e.x,e.y,e.k]);return 'ok';}
function step(st,inp){
 st.pt++;if(st.phase==='ready'){if(st.pt>50)st.phase='play';}
 if(st.phase==='end'){if(st.pt>95){if(st.over2){st.over=true;return;}setup(st);}}
 if(st.over)return;if(st.phase==='play')st.t++;if(st.ct>0&&--st.ct===0)st.combo=0;
 const slow=st.phase==='end'&&st.pt<40?.35:1;if(slow<1&&st.pt%3)return;
 st.P.forEach((p,i)=>{if(p.dead){p.dt++;p.vy=Math.min(p.vy+.18,4);moveX(st,p,p.vx,4,8);if(moveY(st,p,p.vy,4,8))p.vy=0;wrap(p);if(st.mode==='q'&&st.lives[p.t]>0&&--p.rsp<=0){const S=spots(M(st),'P'),q=S[Math.floor(rnd(st)*S.length)],n=archer(p.t,q[0],q[1],p.ai);n.inv=110;st.P[i]=n;st.ev.push(['respawn',i]);}return;}
  const I=st.phase!=='play'&&st.phase!=='end'?{x:0,y:0,b:0}:p.ai?bot(st,i,st.skill,p.m):inp[i]||{x:0,y:0,b:0},pr=I.b&~p.pb,rel=p.pb&~I.b;p.pb=I.b;p.inv=Math.max(0,p.inv-1);p.dc=Math.max(0,p.dc-1);p.rt=Math.max(0,p.rt-1);const ix=Math.abs(I.x)>.35?Math.sign(I.x):0,iy=Math.abs(I.y)>.42?Math.sign(I.y):0,drop=iy>0&&!ix;
  p.on=p.vy>=0&&ground(st,p,4.5,drop)?1:0;if(p.on){p.coy=7;}else p.coy=Math.max(0,p.coy-1);p.wall=0;if(!p.on)for(const s of [-1,1])if(hitB(st,p.x+s*1.6,p.y-2,4.5,8))p.wall=s;
  if(p.dg>0){p.dg--;p.vx=p.dx*3.5;p.vy=p.dy*3.2;if(p.dg===0){p.vx*=.45;p.vy*=.4;}}
  else{if(pr&B.S&&p.arr.length)p.aim=1;if(p.aim){if(ix||iy){p.ax=ix;p.ay=iy;if(ix)p.f=ix;}else{p.ax=p.f;p.ay=0;}if(rel&B.S||!(I.b&B.S)){p.aim=0;fire(st,p,i);}}
   const go=p.aim&&p.on?0:ix,mx=1.62;p.vx+=clamp(go*mx-p.vx,-(p.on?.22:.13),p.on?.22:.13);if(go&&!p.aim)p.f=go;
   if(pr&B.A)p.buf=7;else p.buf=Math.max(0,p.buf-1);
   if(p.buf&&(p.coy||p.wall||p.wing)){if(p.coy){p.vy=-3.55;}else if(p.wall){p.vy=-3.3;p.vx=-p.wall*2.3;p.f=-p.wall;}else p.vy=-2.7;p.jt=11;p.buf=0;p.coy=0;p.on=0;st.ev.push(['jump',i]);}
   if(p.jt>0&&I.b&B.A){p.jt--;p.vy=Math.min(p.vy,-2.9);}else p.jt=0;
   if(pr&B.D&&!p.dc){p.dg=15;p.dc=42;const l=Math.hypot(ix,iy)||1;p.dx=ix||iy?ix/l:0;p.dy=ix||iy?iy/l:0;p.aim=0;st.ev.push(['dodge',i]);}
   const sl=p.wall&&ix===p.wall&&p.vy>0;p.vy=Math.min(p.vy+(p.vy<0?.17:.2),sl?.9:iy>0?4.6:3.4);if(p.wing&&I.b&B.A&&p.vy>1)p.vy=1;p.sl=sl?1:0;}
  if(p.vx&&moveX(st,p,p.vx,4.5,p.dg?8:13))p.vx=0;if(p.vy&&moveY(st,p,p.vy,4.5,p.dg?8:13,drop)){if(p.vy>2.6)st.ev.push(['land',i]);if(p.vy<0)p.jt=0;p.vy=0;}if(p.dg===0&&hitB(st,p.x,p.y,4.5,13)&&!hitB(st,p.x,p.y+5,4.5,13))p.y+=.01;wrap(p);if(spike(st,p))kill(st,p,-1,'spikes');
  // stomps
  for(const q of st.P)if(st.mode!=='q'&&q!==p&&!q.dead&&!p.dead&&p.vy>.4&&p.y-3<q.y-7&&Math.abs(dx(p,q))<8&&Math.abs(dy(p,q)-13+p.vy)<6){if(q.dg>0)continue;kill(st,q,i,'stomp');p.vy=-3.3;p.dg=0;st.ev.push(['stomp',i]);}});
 // ---- arrows
 for(const a of st.A){a.t++;if(a.st===0){const K=KIND[a.k]||KIND.n;if(a.k==='s'&&a.t>6){let b=null,bd=170;for(const q of a.foe?st.P:st.mode==='q'?st.E:st.P){if(q.dead||q.hp<=0||q===st.P[a.own])continue;const d=Math.hypot(dx(a,q),dy(a,q));if(d<bd){bd=d;b=q;}}if(b){let e=Math.atan2(dy(a,b)-7,dx(a,b))-a.a;e=Math.atan2(Math.sin(e),Math.cos(e));a.a+=clamp(e,-.075,.075);a.vx=Math.cos(a.a)*K.v;a.vy=Math.sin(a.a)*K.v;}if(a.t>240)a.st=2;}
   if(a.t>K.gt&&K.g)a.vy=Math.min(a.vy+K.g,4.8);const n=3;for(let i=0;i<n&&a.st===0;i++){const nx=a.x+a.vx/n,ny=a.y+a.vy/n;if(solid(M(st),nx,ny)){if(a.k==='l'&&a.bn<4){a.bn++;if(solid(M(st),nx,a.y))a.vx*=-1;else a.vy*=-1;st.ev.push(['ping',a.x,a.y]);continue;}if(a.k==='d'&&a.t<150){a.x=nx;a.y=ny;a.in=1;continue;}a.st=1;a.sx=0;a.t=0;st.ev.push(['stick',a.x,a.y]);if(a.k==='l')a.dead=1;break;}a.in=0;a.x=nx;a.y=ny;}if(a.k!=='s')a.a=Math.atan2(a.vy,a.vx);if(a.k==='l'&&a.t>130)a.dead=1;if(a.k==='d'&&a.t>170&&!a.in)a.st=2;wrap(a);}
  else if(a.st===2){a.vy=Math.min(a.vy+.16,3.4);a.vx*=.97;a.a+=.2;if(solid(M(st),a.x+a.vx,a.y))a.vx*=-.5;a.x+=a.vx;if(solid(M(st),a.x,a.y+a.vy+2)||a.vy>0&&tile(M(st),Math.floor(a.x/T),Math.floor((a.y+a.vy+2)/T))==='='&&(a.y+2)%T>9){a.vy=0;a.vx*=.6;a.a=.35;if(a.t>3)a.st=3;}else a.y+=a.vy;wrap(a);}
  if(a.k==='b'&&a.st===1&&a.t>24){boom(st,a.x,a.y,a.own);a.dead=1;}if(a.dead)continue;
  if(a.foe&&a.st>0){a.dead=1;continue;}
  for(const p of st.P){if(p.dead||a.dead)continue;const X=dx(p,a),Y=dy(p,a)+7,near=Math.abs(X)<(a.st?9:p.dg?12:6.5)&&Math.abs(Y)<(a.st?12:p.dg?12:8.5);if(!near)continue;
   if(a.st===0){if(p.dg>0){if(a.foe||a.k==='l'){a.dead=1;}else{p.arr.push(a.k);if(p.arr.length>6)p.arr.length=6;a.dead=1;}st.ev.push(['catch',p.t]);continue;}if(a.own===p.t&&a.t<16)continue;if(st.mode==='q'&&!a.foe&&a.own!==p.t)continue;if(st.mode==='q'&&!a.foe&&a.t<60)continue;if(p.inv>0)continue;kill(st,p,a.foe?-1:a.own,'arrow');if(a.k==='b')boom(st,a.x,a.y,a.own);a.st=2;a.vx*=-.15;a.vy=-1;a.t=0;if(a.k==='l'||a.foe)a.dead=1;}
   else if(a.t>6&&p.arr.length<6){p.arr.push(a.k);a.dead=1;st.ev.push(['pick',p.t]);}}
  if(a.st===0&&!a.foe)for(const e of st.E){if(e.hp<=0||a.dead||a.hit===e.id)continue;const F=FOE[e.k];if(Math.abs(dx(e,a))<F.w+3&&Math.abs(dy(e,a)+F.h/2)<F.h/2+3){a.hit=e.id;const r=foeHit(st,e,a.own,a.vx,'arrow');if(!r)continue;if(a.k==='b'){boom(st,a.x,a.y,a.own);a.dead=1;}else if(a.k==='n'){a.st=2;a.vx*=-.25;a.vy=-1.5;a.t=0;}}}}
 st.A=st.A.filter(a=>!a.dead);if(st.A.length>40)st.A.splice(0,st.A.length-40);
 for(const X of st.X){X.t++;if(X.t<8){for(const p of st.P)if(!p.dead&&Math.hypot(dx(X,p),dy(X,p)-6)<30&&!(p.dg>0))kill(st,p,X.own,'bomb');for(const e of st.E)if(e.hp>0&&X.t===2&&Math.hypot(dx(X,e),dy(X,e)-6)<34)foeHit(st,e,X.own,0,'bomb');}}st.X=st.X.filter(x=>x.t<26);
 // ---- chests
 if(st.phase==='play'&&--st.ch<=0){st.ch=60*7+Math.floor(rnd(st)*200);const S=spots(M(st),'C').filter(s=>!st.C.some(c=>c.x===s[0]&&c.y===s[1]));if(S.length&&st.C.length<3){const s=S[Math.floor(rnd(st)*S.length)],r=rnd(st);st.C.push({x:s[0],y:s[1],t:0,k:r<.22?'n':r<.4?'b':r<.55?'l':r<.68?'d':r<.8?'s':r<.91?'shield':'wing'});st.ev.push(['chest',s[0],s[1]]);}}
 for(const c of st.C){c.t++;for(const p of st.P)if(!p.dead&&!c.got&&c.t>30&&Math.abs(dx(p,c))<11&&Math.abs(dy(p,c))<13){c.got=1;if(c.k==='shield')p.sh=1;else if(c.k==='wing')p.wing=1;else{p.arr.unshift(c.k,c.k);if(c.k==='n')p.arr.push('n');p.arr.length=Math.min(6,p.arr.length);}st.ev.push(['open',p.t,c.k]);}}st.C=st.C.filter(c=>!c.got);
 if(st.mode==='q')quest(st);
 else if(st.phase==='play'){const L=st.P.filter(p=>!p.dead);if(L.length<=1){st.phase='end';st.pt=0;st.win=L[0]?.t??-1;const mx=Math.max(...st.sk.slice(0,st.n)),lead=st.sk.slice(0,st.n).filter(v=>v===mx).length;if(mx>=st.goal&&lead===1||st.time&&st.t>st.time*60&&lead===1||st.round>30)st.over2=1;st.ev.push(['round',st.win,st.over2||0]);}
  else if(st.pt>60*34&&st.pt%50===0){const p=L[Math.floor(rnd(st)*L.length)];boom(st,(p.x+(rnd(st)-.5)*110+WW)%WW,(p.y+(rnd(st)-.5)*80+WH)%WH,-1);}}}
function quest(st){if(st.phase==='ready')return;if(!st.P.some((p,i)=>!p.dead||st.lives[p.t]>0)&&st.phase==='play'){st.phase='end';st.pt=0;st.over2=1;st.won=0;st.ev.push(['lost']);return;}
 if(st.phase!=='play')return;if(!st.E.length){if(!st.wt){st.wt=1;if(st.wave>0)st.ev.push(['clear',st.wave]);}if(++st.wt>(st.wave?110:20)){st.wt=0;if(st.wave>=st.waves.length){st.phase='end';st.pt=0;st.over2=1;st.won=1;st.ev.push(['won']);return;}const S=spots(M(st),'o');st.waves[st.wave].split(' ').forEach((k,i)=>{const s=S[i%S.length],F=FOE[k];st.E.push({id:st.ids++,k,x:s[0]+(i>=S.length?8:0),y:s[1],vx:0,vy:0,f:s[0]<WW/2?1:-1,hp:F.hp,w:F.w,h:F.h,st:-i*22,cd:90+Math.floor(rnd(st)*80),fl:0,ph:rnd(st)*6});});st.wave++;st.ev.push(['wave',st.wave,st.waves.length]);}}
 for(const e of st.E){e.st++;e.fl=Math.max(0,e.fl-1);if(e.st<30||e.hp<=0)continue;const F=FOE[e.k];let q=null,bd=1e9;for(const p of st.P)if(!p.dead){const d=Math.hypot(dx(e,p),dy(e,p));if(d<bd){bd=d;q=p;}}const X=q?dx(e,q):0,Y=q?dy(e,q):0;
  if(e.k==='bat'||e.k==='imp'){e.ph+=.09;const v=F.v*(e.k==='imp'&&e.st%150>105?1.9:1),l=Math.hypot(X,Y)||1;e.vx+=(X/l*v+Math.cos(e.ph)*.4-e.vx)*.05;e.vy+=((Y-5)/l*v+Math.sin(e.ph*1.7)*.8-e.vy)*.05;if(moveX(st,e,e.vx,F.w,F.h))e.vx*=-1;if(moveY(st,e,e.vy,F.w,F.h,1))e.vy*=-1;e.f=Math.sign(e.vx)||1;}
  else if(e.k==='ghost'){const l=Math.hypot(X,Y)||1;e.vx+=(X/l*F.v-e.vx)*.04;e.vy+=(Y/l*F.v-e.vy)*.04;e.x+=e.vx;e.y+=e.vy;e.f=Math.sign(X)||1;}
  else if(e.k==='warden'){e.ph+=.016;const tx=WW/2+Math.sin(e.ph)*86,ty=WH*.5+Math.sin(e.ph*2)*52;e.x+=(tx-e.x)*.05;e.y+=(ty-e.y)*.05;e.f=Math.sign(X)||1;if(--e.cd<=0){const ph=e.hp<6?2:1;e.cd=ph===2?70:110;const n=ph===2?8:5,a0=Math.atan2(Y-6,X);for(let i=0;i<n;i++){const a=ph===2&&e.st%2?i/n*6.283:a0+(i-(n-1)/2)*.3;st.A.push({id:st.ids++,x:e.x,y:e.y-17,vx:Math.cos(a)*1.7,vy:Math.sin(a)*1.7,k:'o',own:-1,foe:1,t:13,st:0,bn:0,a});}st.ev.push(['bolt',e.x,e.y]);}}
  else{e.vy=Math.min(e.vy+.2,3.4);const on=ground(st,e,F.w,0);if(e.k==='slime'){if(on&&--e.cd<=0){e.vy=-2.9-rnd(st);e.vx=Math.sign(X||1)*1.05;e.cd=50+Math.floor(rnd(st)*50);e.f=Math.sign(X)||1;}else if(on)e.vx*=.8;}
   else{if(on){const ahead=ground(st,{x:e.x+e.f*9,y:e.y},1,0);if(!ahead||hitB(st,e.x+e.f*2,e.y,F.w,F.h-2)){if(Math.abs(Y)>20&&rnd(st)<.5&&!hitB(st,e.x+e.f*2,e.y,F.w,F.h-2)){}else e.f*=-1;}if(e.k==='knight'&&Math.abs(Y)<20&&e.st%70===0)e.f=Math.sign(X)||e.f;}e.vx=e.k==='cult'&&e.cd<40?0:F.v*e.f;if(e.k==='cult'&&--e.cd<=0){e.cd=130;if(q&&bd<170){const l=Math.hypot(X,Y-1)||1;e.f=Math.sign(X)||1;st.A.push({id:st.ids++,x:e.x,y:e.y-8,vx:X/l*2.1,vy:(Y-1)/l*2.1,k:'o',own:-1,foe:1,t:13,st:0,bn:0,a:Math.atan2(Y,X)});st.ev.push(['bolt',e.x,e.y]);}}}
   if(moveX(st,e,e.vx,F.w,F.h)&&e.k==='slime')e.vx*=-.5;if(moveY(st,e,e.vy,F.w,F.h))e.vy=0;}
  wrap(e);
  for(const p of st.P){if(p.dead||p.inv>0)continue;const px=dx(e,p),py=dy(e,p);if(Math.abs(px)<F.w+3.5&&py>-F.h-1&&py<12){if(p.vy>.3&&py<-F.h+7&&e.k!=='warden'&&e.k!=='ghost'){foeHit(st,e,p.t,0,'stomp');p.vy=-3.4;p.dg=0;st.ev.push(['stomp',p.t]);}else if(p.dg<=0)kill(st,p,-1,e.k);}}}
 st.E=st.E.filter(e=>e.hp>0);}
// ---- CPU archer
function bot(st,i,skill=.6,mem={}){const I={x:0,y:0,b:0},p=st.P[i];if(!p||p.dead||st.phase!=='play')return I;const r=()=>{mem.s=(Math.imul((mem.s||9)|0,1103515245)+12345)&0x7fffffff;return mem.s/0x7fffffff;};mem.n=(mem.n||0)+1;
 for(const a of st.A){if(a.st!==0||a.own===p.t&&a.t<20)continue;const X=dx(a,p),Y=dy(a,p)-7,l=Math.hypot(a.vx,a.vy)||1,al=(X*a.vx+Y*a.vy)/l,off=Math.abs(X*a.vy-Y*a.vx)/l;if(al>0&&al<34+l*4&&off<10){if(mem.see!==a.id){mem.see=a.id;mem.ok=r()<.25+skill*.62;}if(mem.ok&&!p.dc){I.b|=B.D;return I;}}}
 let q=null,bd=1e9;for(const e of st.mode==='q'?st.E:st.P){if(e===p||e.dead||e.hp<=0)continue;const d=Math.hypot(dx(p,e),dy(p,e));if(d<bd){bd=d;q=e;}}let tx=null;
 if(p.arr.length<2){let a=null,ad=1e9;for(const o of st.A)if(o.st&&o.k!=='o'){const d=Math.hypot(dx(p,o),dy(p,o)*1.4);if(d<ad){ad=d;a=o;}}if(a)tx=a;}
 for(const c of st.C)if(Math.hypot(dx(p,c),dy(p,c))<70)tx=c;const g=tx||q;if(!g)return I;
 const X=dx(p,g),Y=dy(p,g);if(q&&!tx&&p.arr.length&&bd<150){const QX=dx(p,q),QY=dy(p,q),a=Math.atan2(QY,QX),oc=Math.round(a/(Math.PI/4)),e=Math.abs(Math.atan2(Math.sin(a-oc*Math.PI/4),Math.cos(a-oc*Math.PI/4)));mem.cd=Math.max(0,(mem.cd||0)-1);
  if(p.aim){mem.h=(mem.h||0)+1;I.x=Math.cos(oc*Math.PI/4);I.y=Math.sin(oc*Math.PI/4);if(mem.h<4+(1-skill)*20||e>.3&&mem.h<40)I.b|=B.S;else{mem.h=0;mem.cd=20+Math.floor((1-skill)*70*r());}return I;}
  if(!mem.cd&&e<.3&&los(st,p,q)){I.b|=B.S;I.x=Math.cos(oc*Math.PI/4);I.y=Math.sin(oc*Math.PI/4);return I;}}
 if(p.aim)return I;
 // walk toward it, but keep a little distance from the other archer when armed
 let want=Math.sign(X)||1;if(q&&!tx&&p.arr.length&&bd<46&&Math.abs(Y)<20)want=-want;if(mem.turn>0){mem.turn--;want=mem.td;}else if(mem.n%90===0&&Math.abs(p.x-(mem.px??0))+Math.abs(p.y-(mem.py??0))<14){mem.turn=50;mem.td=r()<.5?-1:1;}if(mem.n%90===0){mem.px=p.x;mem.py=p.y;}
 I.x=Math.abs(X)>5||want!==Math.sign(X)?want:0;const block=hitB(st,p.x+want*5,p.y,4.5,10),up=Y<-14,sp=tile(M(st),Math.floor((p.x+want*11)/T),Math.floor((p.y-2)/T))==='^',gap=p.on&&(sp||!ground(st,{x:p.x+want*9,y:p.y},1,0)&&Y<6);if(!p.on&&tile(M(st),Math.floor(p.x/T),Math.floor((p.y+10)/T))==='^')I.x=want;if(Y>18&&p.on&&Math.abs(X)<40&&r()<.2){I.y=1;I.x=0;}
 mem.j=Math.max(0,(mem.j||0)-1);if(mem.jh>0){mem.jh--;I.b|=B.A;}else if(!mem.j&&(p.on&&(block||gap||up&&r()<.12)||p.wall&&(up||block))){mem.jh=10;mem.j=16;I.b|=B.A;}return I;}
Object.assign(exports,{init,step,bot,MAPS,T,CW,CH,WW,WH,B,FOE,WAVES,tile});
