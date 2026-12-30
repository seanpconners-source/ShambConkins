// Mega Mylo, the level where you ARE LOKI (stage `works`, sim.make({loki:1})): far too strong on purpose. How he fights = mega/lokiMoves.js: cut, cut, blast.
// Hold FIRE and let go = the ray, DASH goes through machines and cuts them, JUMP works twice (a somersault). w.cuts counts, w.arena = shut in
// with a swarm. Giants (B gvac gwash gblow): hp 0 = 'stagger' (the game shows TAP!), then 'cut': one stroke, w.halves slide apart.
// Scenes: intro (roof, lightning), outro (cages); w.cg = the two cages, w.pals = Mylo and KC on the ground. bot(w) plays it (tests, autopilot).
const S=require('src/engines/mega/sim.js');const {T,PH,ev,clamp,hitWall,hurt,strike}=S;const Fo=require('src/engines/mega/foes.js');const {bad,sgn}=Fo;
const LM=require('src/engines/mega/lokiMoves.js');
const inBox=(p,b,x,y,hw,h)=>{const x0=p.x+(p.dir>0?b[0]:-b[1]),x1=p.x+(p.dir>0?b[1]:-b[0]);return x+hw>x0&&x-hw<x1&&y>p.y+b[2]&&y-h<p.y+b[3];};
// everything inside a box round him: machines, the giant, their shots
function cut(w,b,d,seen,k='sword'){const p=w.p;let n=0;for(const f of w.foes)if(!f.dead&&!f.hidden&&!seen.has(f)&&inBox(p,b,f.x,f.y,f.w/2,f.h)){seen.add(f);strike(w,f,d,p.dir);n++;}
 for(const q of w.bad)if(!q.big&&!q.stay&&inBox(p,b,q.x,q.y+q.r,q.r,q.r*2)){q.life=0;q.blast=0;q.end=null;ev(w,'tink',q.x,q.y,1);}
 const B=w.boss;if(B&&w.bossOn&&!seen.has(B)&&inBox(p,b,B.x,B.y,B.w/2,B.h)){seen.add(B);wound(w,B,d*.9);n++;}for(const q of w.things)if(q.k==='cage'&&!q.got&&inBox(p,b,q.x,q.y,14,34)){q.got=true;q.t=0;w.freed=1;w.score+=1000;ev(w,'free',q.x,q.y);S.boom(w,q.x,q.y-16,1);}
 if(k!=='quake'){const x0=p.x+(p.dir>0?b[0]:-b[1]),x1=p.x+(p.dir>0?b[1]:-b[0]);for(let c=Math.floor(x0/T);c<=Math.floor(x1/T);c++)for(let r=Math.floor((p.y-60)/T);r<=Math.floor((p.y-2)/T);r++)if(S.at(w,c,r)==='%'){w.T[r][c]=' ';ev(w,'break',(c+.5)*T,(r+.5)*T);}}
 if(n)ev(w,'slice',p.x+p.dir*34,p.y-20,n,k);return n;}
function attack(w,q){const p=w.p;if(p.hurt>0)p.hurt--;if(w.cutT>0&&--w.cutT===0)w.run=0;
 if(w.boss?.st==='stagger'&&(q.fireP||w.boss.tt>240)){w.boss.st='cut';w.boss.tt=0;p.sw=null;return;}
 // twice up
 if(p.ground||p.wall||p.lad)p.d2=0;else if(q.jumpP&&p.coy<=0&&!p.d2&&!p.ads&&![1,-1].some(d=>hitWall(w,p.x+d*9-1,p.y-17,p.x+d*9+1,p.y-5))){p.d2=1;p.fl=20;p.sw=null;p.hop=0;p.vy=-PH.jump*.98;p.buf=0;p.cut=true;ev(w,'jump2',p.x,p.y);}
 if(p.ground||p.lad||p.wall)p.up1=0;if(p.ground&&q.jumpP)p.hop=0;for(const k of ['fl','roll','ldT','cbT','finT'])if(p[k]>0)p[k]--;if(p.lad||p.pl)p.sw=null;
 /* jump and dash break off everything */if(p.sw?.m.fin){p.ch=0;p.d2=0;LM.run(w,q,cut);return;}if(p.sw&&p.sw.t>2&&(q.jumpP&&(p.ground||!p.d2)||q.slideP)){p.sw=null;p.kt=0;}if(p.hurt>0)p.sw=null;
 if(q.fireP){const s=p.sw;if(!p.ground&&q.y>.5&&!p.pl){p.pl=1;p.sw=null;p.vx=0;ev(w,'plunge',p.x,p.y);}else if(!p.pl&&!p.lad&&(!s||s.t>=s.m.next)&&w.beamT<=0)LM.start(w,q);else if(s)s.next=1;}
 if(p.sw)LM.run(w,q,cut);
 if(p.pl){p.vy=Math.max(p.vy,7.4);p.inv=Math.max(p.inv,3);cut(w,[-16,16,-30,26],5,p.pls=p.pls||new Set());if(p.ground){p.pl=0;p.pls=null;p.ldT=12;w.shake=12;ev(w,'quake',p.x,p.y);cut(w,[-92,92,-34,8],7,new Set(),'quake');}}
 if(p.sl||p.ads){p.inv=Math.max(p.inv,4);p.ds=p.ds||new Set();cut(w,[-14,30,-32,6],3,p.ds,'dash');}else p.ds=null;
 // the ray: hold and let go
 if(q.fire)p.ch++;else{if(p.ch>34&&!w.beamT){w.beamT=30;p.sw=null;p.dir0=p.dir;ev(w,'ray',p.x,p.y);}p.ch=0;}if(p.ch===34)ev(w,'charge',p.x,p.y,2);
 if(w.beamT>0){w.beamT--;p.dir=p.dir0;p.shootT=8;if(p.ground)p.vx*=.6;w.shake=Math.max(w.shake,4);if(w.beamT%6===0)cut(w,[10,360,-40,2],3,new Set(),'ray');}}
function wound(w,b,d){if(b.inv>0||!w.bossOn||'stagger cut'.includes(b.st))return;b.hp-=d;b.inv=6;b.flash=11;if(b.hp<=0){b.hp=0;b.st='stagger';b.tt=0;b.beam=0;w.bad.length=w.foes.length=0;w.shake=14;ev(w,'stagger',b.x,b.y-b.h/2);}}
// ---- the giants
const wave=(w,b,sp)=>{for(const d of [-1,1])bad(w,'wave',b.x+d*b.w/2,b.F-6,d*sp,0,{r:8,d:4,ghost:true,life:110});};
const pick=(w,b,L)=>{b.bag=b.bag?.length?b.bag:L.slice().sort(()=>w.rand()-.5);b.st=b.bag.pop();b.tt=0;b.n=0;};
function giant(D){return {...D,giant:1,step(w,b){const p=w.p;if(b.st==='stagger'){b.pose='hurt';if(b.tt%9===0)ev(w,'spark',b.x+(w.rand()-.5)*b.w,b.y-w.rand()*b.h);if(D.fly)b.y+=(b.F-b.y)*.06;return;}if(b.st==='cut')return finish(w,b);if(b.st==='idle'){b.dir=sgn(p.x-b.x);b.pose='idle';if(b.tt>D.rest)pick(w,b,D.moves);return;}D.go(w,b,p);}};}
function finish(w,b){const p=w.p,t=b.tt;if(t===1){p.st='script';p.vx=p.vy=0;p.sw=null;p.pl=p.sl=p.ads=0;w.beamT=0;p.force='raise';p.y=b.F;p.rot=0;b.side=sgn(p.x-b.x)||1;p.x=clamp(b.x+b.side*(b.w/2+26),b.L+12,b.R-12);p.dir=-b.side;w.dark=.8;ev(w,'draw',p.x,p.y);}
 if(t===24){p.force='slash';p.x=clamp(b.x-b.side*(b.w/2+34),b.L+14,b.R-14);w.slash={t:0,x:b.x,y:b.F-b.h*.5,d:-b.side};ev(w,'cut',b.x,b.F-b.h*.5);}if(w.slash)w.slash.t++;if(t===50)p.force='guard';
 if(t===62){w.halves={k:b.k,x:b.x,y:b.y,t:0,dir:b.dir,s:-b.side,h:b.h};b.gone=true;w.shake=10;ev(w,'split',b.x,b.y);}if(w.halves){const h=w.halves;h.t++;if(h.t%8===0&&h.t<70)ev(w,'boom',b.x+(w.rand()-.5)*b.w*1.3,b.y-w.rand()*b.h,1+w.rand());}
 w.dark=t>90?Math.max(0,w.dark-.03):w.dark;if(t===134){ev(w,'boom',b.x,b.y-b.h/2,3);w.shake=20;w.halves=null;}
 if(t>150){w.boss=null;w.bossOn=false;w.lock=0;w.mid=true;w.dark=0;w.slash=null;p.st='play';p.force=null;p.inv=60;p.hp=Math.min(p.max,p.hp+20);w.cuts=(w.cuts||0)+1;w.score+=4000;w.check=[Math.floor(b.R/T)+5,Math.round(b.F/T)-1];ev(w,'midwon',b.x,b.y,'giant');}}
const GI={
 // a tower of vacuum cleaners: stamps, sweeps with a hose, shakes small ones out of its bags
 gvac:giant({w:74,h:132,hp:330,rest:34,moves:['stomp','sweep','drop','stomp'],go(w,b,p){
  if(b.st==='stomp'){b.pose=b.tt%44<22?'walk1':'walk2';if(b.tt%44===30){w.shake=9;ev(w,'stomp',b.x,b.F);wave(w,b,2.8);}b.x=clamp(b.x+b.dir*.6,b.L+46,b.R-46);if(b.tt>132)b.st='idle',b.tt=0;}
  if(b.st==='sweep'){b.pose=b.tt<30?'attack1':'attack2';if(b.tt===32||b.tt===66){const hi=b.tt>40;bad(w,'nozzle',b.x+b.dir*30,b.F-(hi?30:9),b.dir*6,0,{r:10,d:5,life:60,ghost:true,fn:(w,q)=>{q.vx=q.t<30?q.vx:-b.dir*6;}});ev(w,'launch',b.x,b.y);}if(b.tt>110)b.st='idle',b.tt=0;}
  if(b.st==='drop'){b.pose='attack1';if(b.tt%16===8&&b.tt<70&&w.foes.length<6){const f=Fo.spawn(w,'vacling',b.x+(w.rand()-.5)*60,b.y-70,{now:1});w.foes.push(f);ev(w,'boing',b.x,b.y);}if(b.tt>90)b.st='idle',b.tt=0;}}}),
 // washing machines with steel fists: punches high and low, foam that floats
 gwash:giant({w:82,h:126,hp:380,rest:28,moves:['punch','foam','slam','punch'],go(w,b,p){
  if(b.st==='punch'){const k=b.tt%46;if(k===1)b.dir=sgn(p.x-b.x);b.pose=k<20?'walk1':'attack1';if(k===22){bad(w,'fist',b.x+b.dir*34,b.F-(b.tt>46&&b.tt<92?32:12),b.dir*6.4,0,{r:12,d:6,life:44,ghost:true,big:1,fn:(w,q)=>{if(q.t===22)q.vx*=-1;}});ev(w,'launch',b.x,b.y);}if(b.tt>138)b.st='idle',b.tt=0;}
  if(b.st==='foam'){b.pose='attack2';if(b.tt%9===4&&b.tt<80)bad(w,'bubble',b.x+b.dir*20,b.y-60,b.dir*(.8+w.rand()*2),-1.2-w.rand(),{g:.018,r:9,d:3,ghost:true,life:240,shoot:1,fn:(w,q)=>{q.vx+=Math.sin(q.t*.1)*.05;if(q.y>b.F-10)q.vy=-Math.abs(q.vy)*.7;}});if(b.tt>104)b.st='idle',b.tt=0;}
  if(b.st==='slam'){b.pose=b.tt<34?'attack2':'walk2';if(b.tt===34||b.tt===64){w.shake=14;ev(w,'stomp',b.x,b.F);wave(w,b,b.tt===34?2.6:3.8);}if(b.tt>96)b.st='idle',b.tt=0;}}}),
 // the dragon of leaf blowers: fire along the floor, a dive, sparks from above
 gblow:giant({w:104,h:84,hp:400,rest:30,fly:1,moves:['fire','dive','rain','fire'],go(w,b,p){
  if(b.st==='fire'){if(b.tt===1){b.dir=sgn(p.x-b.x);b.bd=b.dir;}b.y+=(b.F-22-b.y)*.08;b.pose=b.tt<40?'attack1':'attack2';b.beam=b.tt<40?1:b.tt<96?2:0;if(b.tt===40){ev(w,'flamer',b.x,b.y);w.shake=8;}if(b.beam===2&&p.y>b.F-24&&sgn(p.x-b.x)===b.bd)hurt(w,6,b.x,'fire');if(b.tt>110){b.beam=0;b.st='idle';b.tt=0;}}
  if(b.st==='dive'){if(b.tt<36){b.pose='walk1';b.y+=(b.F-74-b.y)*.09;b.x+=((b.x>(b.L+b.R)/2?b.R-56:b.L+56)-b.x)*.08;b.dir=b.x>(b.L+b.R)/2?-1:1;}else{b.pose='walk2';b.x+=b.dir*5.2;b.y+=((b.tt<52?b.F-6:b.F-60)-b.y)*.12;if(b.tt===37)ev(w,'rev',b.x,b.y);if(b.x<b.L+56||b.x>b.R-56){b.x=clamp(b.x,b.L+56,b.R-56);b.st='idle';b.tt=0;}}}
  if(b.st==='rain'){b.pose='attack1';b.y+=(b.F-86-b.y)*.06;if(b.tt%9===3&&b.tt<100)bad(w,'molten',b.L+14+w.rand()*(b.R-b.L-28),b.F-170,0,1.4,{g:.05,r:6,d:4,life:180});if(b.tt>120)b.st='idle',b.tt=0;}}})};
// ---- things of this stage
function thing(w,q){const p=w.p;
 if(q.k==='swarm'){if(q.done)return;if(!q.act){if(p.x>q.x+44&&p.x<q.x+q.w&&p.st==='play'&&p.ground){q.act=1;q.n=0;q.t=0;w.arena={x0:q.x,x1:q.x+q.w};ev(w,'swarm',p.x,p.y,q.count);}return;}
  const live=w.foes.filter(f=>f.sw).length;if(q.n<q.count&&live<(q.max||9)&&q.t%9===0){const k=q.kinds[Math.floor(w.rand()*q.kinds.length)],l=w.rand()<.5,f=Fo.spawn(w,k,l?q.x+12:q.x+q.w-12,q.F-(Fo.K[k].fly?80+w.rand()*40:q.n%3===2?120:1),{now:1});if(!Fo.K[k].fly&&q.n%3===2)f.x=q.x+30+w.rand()*(q.w-60);f.sw=1;f.dir=l?1:-1;w.foes.push(f);q.n++;}
  if(q.n>=q.count&&!live){q.done=1;w.arena=null;p.hp=Math.min(p.max,p.hp+12);ev(w,'go',p.x,p.y);}}
 else if(q.k==='chase'){if(q.done)return;if(!q.act){if(p.x>q.x+30&&p.st==='play'){q.act=1;w.chase={x:p.x-260,y:q.y-34,t:0};ev(w,'chase',p.x,p.y);}return;}
  const c=w.chase;if(!c)return;c.t++;c.x=Math.max(c.x+(c.t<50?3:1.75),p.x-190);c.y+=(p.y-44-c.y)*.05;if(c.t%5===0)ev(w,'burn',c.x+56,p.y);if(p.x<c.x+58&&p.st==='play'&&hurt(w,6,c.x,'fire')){p.vx=4;p.dir=1;c.x-=60;}if(p.x>q.x1){q.done=1;w.chase=null;ev(w,'crash',p.x-90,p.y-30);w.shake=16;}}
 else if(q.k==='outro'){if(!q.act){if(p.x>q.x&&p.ground&&p.st==='play'){q.act=1;w.end={t:0,x:q.cx,F:q.y};p.st='script';p.vx=p.vy=0;p.sw=null;w.beamT=0;p.force='guard';}else if(!w.cg&&p.x>q.x-400)w.cg={x:q.cx,y:q.y-96,v:0,n:0};return;}outro(w);}}
function intro(w){const p=w.p,I=w.intro;I.t++;const t=I.t,F=I.F;if(t===1){p.st='script';p.k=0;p.x=I.x;p.y=F;w.cg={x:I.x+86,y:F-66,v:0,n:0};w.shred={x:I.x+86};ev(w,'hum',p.x,p.y);}
 if(t===40)ev(w,'talk',p.x,p.y,'loki-a');if(t>44)w.cg.y=Math.min(F-44,w.cg.y+.3);if(t===70)ev(w,'omen',p.x,p.y);if(t>60&&t<230)w.dark=Math.min(1,(w.dark||0)+.04);
 if(t===112){p.k=1;p.force='land';p.dir=1;w.shake=22;ev(w,'roof',p.x,F);ev(w,'bolt',p.x,F);w.foes=[];}if(t===120)ev(w,'title',p.x,p.y);if(t===190)p.force='guard';
 if(t===206)ev(w,'talk',p.x,p.y,'loki-b');if(t>210&&t<330){w.cg.v=Math.min(4,w.cg.v+.09);w.cg.x+=w.cg.v;if(t===212)ev(w,'rev',w.cg.x,F);w.dark=Math.max(0,w.dark-.02);}
 if(t>290){w.intro=null;w.cg=null;p.st='play';p.force=null;p.k=1;w.dark=0;w.check=[Math.floor(p.x/T),Math.round(F/T)-1];ev(w,'fight',p.x,p.y);}}
function outro(w){const p=w.p,e=w.end,F=e.F;e.t++;const t=e.t,c=w.cg||(w.pals?{}:w.cg={x:e.x,y:F-96,v:0,n:0});if(t<40)p.x+=(e.x-70-p.x)*.1,p.dir=1;if(t===50){p.force='raise';w.dark=.7;ev(w,'draw',p.x,p.y);}
 if(t===74){p.force='slash';p.x=e.x+64;w.slash={t:0,x:e.x,y:F-120,d:1};ev(w,'cut',e.x,F-110);c.v=-1;}if(w.slash)w.slash.t++;if(t===100)p.force='guard',p.dir=-1;if(t>104&&c.v<0&&!w.pals){c.n=1;c.y+=c.d=(c.d||0)+.3;if(c.y>=F){ev(w,'boom',c.x,F-10,1.4);w.shake=10;w.pals=[{p:0,x:e.x-16,y:F,dir:1,pose:'idle'},{p:1,x:e.x+12,y:F,dir:1,pose:'idle'}];w.cg=null;}}
 if(t>120)w.dark=Math.max(0,w.dark-.02);if(t===178)ev(w,'talk',p.x,p.y,'loki-end');if(t>190){p.dir=1;p.force='run'+(1+Math.floor(t/9)%4);p.x+=.95;if(t%26===0){ev(w,'boom',e.x-120-w.rand()*120,F-20-w.rand()*110,1.2+w.rand());w.shake=8;}if(t===210&&w.pals)w.pals[0].pose='win';}
 if(t>350)w.over={won:true};}
const init=w=>{w.loki=1;w.cuts=w.run=0;w.orbs=[];w.beamT=0;const p=w.p;p.hp=p.max=56;p.sw=null;p.d2=0;const q=w.things.find(q=>q.k==='intro');if(q&&!w.L.noIntro&&w.check===w.L.start)w.intro={t:0,x:q.x,F:q.y};};
function step(w){const p=w.p;if(w.intro){intro(w);}if(w.arena&&p.st==='play')p.x=clamp(p.x,w.arena.x0+8,w.arena.x1-8);LM.stepOrbs(w,wound);/* down from high up: he rolls it off */if(p.ground&&w.air>5&&Math.abs(p.vx)>.8&&!p.sw)p.roll=18;if(p.ground&&w.air>5&&!p.roll&&!p.sw)p.ldT=8;w.air=p.ground?0:p.vy;}
function killed(w){w.cuts++;w.run++;w.cutT=80;w.p.hp=Math.min(w.p.max,w.p.hp+.5);}
// plays it: runs right, cuts all the time, jumps what is in the way
function bot(w){const p=w.p,t=w.t;if(w.boss){const b=w.boss,dx=b.x-p.x,D=Math.abs(dx);if(b.st==='stagger')return {x:0,y:0,fireP:t%20===0};const low=w.bad.some(q=>Math.abs(q.x-p.x)<60&&q.y>p.y-20)||b.beam===1&&b.tt>30||b.beam===2;return {x:D>b.w/2+18?Math.sign(dx):p.dir!==Math.sign(dx)?Math.sign(dx):0,y:0,fireP:t%10===0,jumpP:low&&(p.ground&&t%4===0||p.vy>1&&!p.d2),jump:p.vy<0};}
 const f=w.foes.filter(f=>!f.dead).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0],go=w.arena&&f?(Math.abs(f.x-p.x)>30?Math.sign(f.x-p.x):p.dir===Math.sign(f.x-p.x)?0:Math.sign(f.x-p.x)):1;
 const c=Math.floor((p.x+go*20)/T),r=Math.floor((p.y+3)/T),hole=!(p.ground?[0,1,2]:[0,1,2,3,4,5]).some(i=>S.solidT(w,c,r+i)||S.at(w,c,r+i)==='='),wall=!!hitWall(w,p.x+go*14-2,p.y-18,p.x+go*14+2,p.y-3)&&!w.things.some(q=>q.k==='gate'&&!q.shut&&Math.abs(q.x-p.x)<40);const up=go&&(hole&&(p.ground||!wall&&p.wc<=0)||wall&&![0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18].some(i=>r+i<w.H-1&&S.solidT(w,Math.floor(p.x/T),r+i+1)&&!S.solidT(w,Math.floor((p.x+go*14)/T),r+i)&&!S.solidT(w,Math.floor((p.x+go*14)/T),r+i-1))/* the way on is not below him */)||f&&f.y<p.y-46&&Math.abs(f.x-p.x)<40;return {x:go,y:0,fireP:t%9===0,jumpP:!!up&&(p.ground?t%3===0:p.vy>.5&&!p.d2),jump:true};}
const look=LM.look;Object.assign(exports,{look,attack,thing,step,init,killed,bot,giants:GI,wound});
