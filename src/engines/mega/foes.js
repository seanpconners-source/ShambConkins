// Mega Shamb: the small machines. Each: size, health, touch damage, points, and what it does (f.st/f.tt = state and its clock). Pictures: foe-<k>
// frames a1 a2 a3 shoot (f.fr picks one). A block(w,f,shot) that returns true turns a shot away.
const S=require('src/engines/mega/sim.js');const {T,ev,move,hitWall,floorAt,hurt}=S;
const PI=Math.PI,sgn=v=>v<0?-1:1;
const bad=(w,k,x,y,vx,vy,o={})=>{w.bad.push({k,x,y,vx,vy,g:0,r:3,d:3,t:0,life:180,...o});};
const aim=(w,x,y,sp)=>{const p=w.p,a=Math.atan2(p.y-11-y,p.x-x);return [Math.cos(a)*sp,Math.sin(a)*sp,a];};
const set=(f,s)=>{f.st=s;f.tt=0;};
const near=(w,f,d)=>Math.abs(w.p.x-f.x)<d&&Math.abs(w.p.y-f.y)<90;
// walks along its floor, turns at walls and edges
function walk(w,f,v){const m=move(w,f,f.w/2-1,f.h-2,f.dir*v,f.vy=Math.min(6,(f.vy||0)+.26));if(m.floor){f.vy=0;const c=Math.floor((f.x+f.dir*(f.w/2+1))/T),r=Math.floor((f.y+3)/T);if(!S.solidT(w,c,r)&&S.at(w,c,r)!=='='&&!m.floor.q?.k)f.dir*=-1;}if(m.side)f.dir*=-1;return m;}
const fall=(w,f)=>{const m=move(w,f,f.w/2-1,f.h-2,f.vx||0,f.vy=Math.min(6,(f.vy||0)+.26));if(m.floor){f.vy=0;f.vx=0;}if(m.side)f.vx=0;return m;};
const K={
 walker:{w:22,h:26,hp:3,d:3,pts:120,step(w,f){if(f.st==='walk'){walk(w,f,.55);f.fr=Math.floor(f.t/10)%3;if(f.tt>70&&near(w,f,170)){f.dir=sgn(w.p.x-f.x);set(f,'aim');}}else{f.fr=f.tt>18?3:0;fall(w,f);if(f.tt===22||f.tt===32||f.tt===42){bad(w,'pellet',f.x+f.dir*12,f.y-16,f.dir*2.6,0);ev(w,'pew',f.x,f.y);}if(f.tt>62)set(f,'walk');}}},
 drone:{w:18,h:16,hp:1,d:3,pts:100,fly:1,step(w,f){f.fr=Math.floor(f.t/6)%3;f.dir=sgn(w.p.x-f.x);if(f.st==='walk'){f.x+=f.dir*.7;f.y=f.y0+Math.sin(f.t*.05)*14;if(f.tt>80&&near(w,f,110)){set(f,'dive');const [vx,vy]=aim(w,f.x,f.y,2.7);f.vx=vx;f.vy=vy;}}else{f.fr=3;f.x+=f.vx;f.y+=f.vy;f.vy-=.045;if(f.tt>85||f.y<f.y0){f.y0=f.y;set(f,'walk');}}}},
 hopper:{w:18,h:20,hp:2,d:3,pts:100,step(w,f){const m=fall(w,f);if(m.floor){f.fr=f.tt>26?1:0;if(f.tt>34){f.dir=sgn(w.p.x-f.x);f.vx=f.dir*(w.rand()<.4?1.7:1.1);f.vy=w.rand()<.4?-5.2:-3.7;f.tt=0;f.y-=1;ev(w,'boing',f.x,f.y);}}else{f.fr=2;f.tt=0;f.vx=f.dir*Math.max(.9,Math.abs(f.vx));}}},
 shield:{w:20,h:26,hp:3,d:4,pts:160,block:(w,f,s)=>f.st==='walk'&&Math.sign(s.vx||s.dir)===-f.dir&&s.k!=='molten'&&!s.orb&&s.k!=='eye',step(w,f){if(f.st==='walk'){f.dir=sgn(w.p.x-f.x);const m=move(w,f,9,24,f.dir*.8,f.vy=Math.min(6,(f.vy||0)+.26));if(m.floor)f.vy=0;f.fr=Math.floor(f.t/8)%3;if(f.tt>95)set(f,'open');}else{f.fr=3;fall(w,f);if(f.tt===26){for(const a of [-.35,0,.35])bad(w,'pellet',f.x+f.dir*10,f.y-14,f.dir*2.5*Math.cos(a),2.5*Math.sin(a));ev(w,'pew',f.x,f.y);}if(f.tt>66)set(f,'walk');}}},
 turret:{w:18,h:18,hp:2,d:3,pts:120,fix:1,block:(w,f)=>f.st==='walk',step(w,f){f.dir=sgn(w.p.x-f.x);if(f.st==='walk'){f.fr=0;if(f.tt>62&&near(w,f,190))set(f,'open');}else{f.fr=f.tt<10?1:f.tt<54?3:1;if(f.tt===20||f.tt===32||f.tt===44){const [vx,vy]=aim(w,f.x,f.y-9,2.3);bad(w,'pellet',f.x+f.dir*8,f.y-9,vx,vy);ev(w,'pew',f.x,f.y);}if(f.tt>66)set(f,'walk');}}},
 crawler:{w:20,h:13,hp:1,d:3,pts:90,step(w,f){const fast=near(w,f,150)&&Math.abs(w.p.y-f.y)<20;if(fast&&f.tt>40){f.dir=sgn(w.p.x-f.x);f.tt=0;}walk(w,f,fast?1.9:.7);f.fr=Math.floor(f.t/(fast?3:7))%3;}},
 gunner:{w:18,h:30,hp:4,d:4,pts:220,step(w,f){const m=fall(w,f);if(m.floor)f.dir=sgn(w.p.x-f.x);if(f.st==='walk'){f.fr=0;if(m.floor&&f.tt>42){const r=w.rand();if(r<.55)set(f,'shoot');else{f.vy=-4.4;f.vx=f.dir*(Math.abs(w.p.x-f.x)<70?-1.6:1.4);f.y-=1;set(f,'hop');}}}else if(f.st==='hop'){f.fr=2;if(m.floor&&f.tt>4)set(f,'walk');}else{f.fr=f.tt<16?1:3;if(f.tt>=18&&f.tt<=42&&f.tt%8===2){bad(w,'bolt',f.x+f.dir*13,f.y-(f.lo?9:18),f.dir*3.5,0);ev(w,'pew',f.x,f.y);}if(f.tt>56){f.lo=!f.lo;set(f,'walk');}}}},
 bomber:{w:26,h:18,hp:2,d:3,pts:150,fly:1,step(w,f){f.fr=f.held?0:1;if(f.t%6<3)f.fr=f.held?0:2;f.x+=f.dir*1.35;f.y=f.y0+Math.sin(f.t*.06)*5;f.held=f.tt>46;if(f.held&&Math.abs(w.p.x-f.x)<20&&w.p.y>f.y){bad(w,'bomb',f.x,f.y,f.dir*.5,.6,{g:.14,r:6,d:4,blast:26,life:300});f.tt=0;f.fr=3;ev(w,'drop',f.x,f.y);}if(Math.abs(w.p.x-f.x)>210)f.dir=sgn(w.p.x-f.x);}},
 mine:{w:20,h:20,hp:2,d:6,pts:80,fly:1,step(w,f){f.y=f.y0+Math.sin(f.t*.04+f.x)*8;f.fr=near(w,f,70)?(f.t%10<5?3:1):Math.floor(f.t/24)%2;},touch(w,f){f.dead=true;S.boom(w,f.x,f.y-10,1.4);}},
 cowbot:{w:18,h:30,hp:3,d:4,pts:200,step(w,f){fall(w,f);f.dir=sgn(w.p.x-f.x);if(f.st==='walk'){f.fr=0;if(f.tt>50&&near(w,f,200)){set(f,'draw');}}else{f.fr=f.tt<26?1:f.tt<44?3:2;if(f.tt===1)ev(w,'spin',f.x,f.y);if(f.tt===28||f.tt===38&&w.hard>1){bad(w,'bullet',f.x+f.dir*13,f.y-17,f.dir*5,0,{r:2});ev(w,'bang',f.x,f.y);}if(f.tt>70)set(f,'walk');}}},
 tracker:{w:24,h:24,hp:4,d:4,pts:200,step(w,f){if(f.st==='walk'){walk(w,f,.9);f.fr=Math.floor(f.t/7)%3;if(f.tt>80&&near(w,f,180)){f.dir=sgn(w.p.x-f.x);set(f,'laser');}}else{fall(w,f);f.fr=f.tt<30?(f.tt%6<3?3:0):3;if(f.tt===30){bad(w,'zig',f.x+f.dir*8,f.y-20,f.dir*3,2.4,{bounce:4,life:170});ev(w,'zapp',f.x,f.y);}if(f.tt>60)set(f,'walk');}}},
 disc:{w:18,h:30,hp:3,d:4,pts:220,step(w,f){fall(w,f);f.dir=sgn(w.p.x-f.x);if(f.st==='walk'){f.fr=Math.floor(f.t/12)%2;if(f.tt>46&&near(w,f,190)){set(f,'throw');}}else if(f.tt===16){f.fr=3;bad(w,'disc',f.x+f.dir*12,f.y-17,f.dir*3.6,0,{r:5,home:f,life:220});ev(w,'zapp',f.x,f.y);}else if(f.tt<16)f.fr=1;else{f.fr=2;if(f.tt>150)set(f,'walk');}}}};
function spawn(w,k,x,y,o={}){const D=K[k];return {k,x,y,y0:y,w:D.w,h:D.h,hp:D.hp*(w.hard>1?1.25:1),d:D.d,pts:D.pts,dir:x>w.p.x?-1:1,t:Math.floor(w.rand()*30),tt:o.now?60:0,st:'walk',fr:0,fly:D.fly,block:D.block,drop:o.drop||null,vx:0,vy:0,flash:0};}
function stepFoes(w){const p=w.p;for(let i=w.foes.length-1;i>=0;i--){const f=w.foes[i];if(f.flash>0)f.flash--;if(!f.dead){f.t++;f.tt++;K[f.k].step(w,f);if(f.y>w.H*T+60)f.dead=true;
   if(!f.dead&&Math.abs(f.x-p.x)<f.w/2+5&&p.y>f.y-f.h+2&&p.y-(p.sl?11:20)<f.y-2){if(hurt(w,f.d,f.x,f.k)||p.inv>0)K[f.k].touch?.(w,f);}}
  const far=Math.abs(f.x-p.x)>330||Math.abs(f.y-p.y)>300;if(f.dead||far&&f.src){if(f.src){f.src.live=false;f.src.gone=w.t;if(!f.dead)f.src.gone-=300;}w.foes.splice(i,1);}}}
// their shots and bombs
function stepBad(w){const p=w.p;for(let i=w.bad.length-1;i>=0;i--){const b=w.bad[i];b.t++;if(b.wait>0){b.wait--;continue;}
  if(b.home){if(b.t>34){const f=b.home,gone=f.dead,dx=(gone?p.x:f.x)-b.x,dy=(gone?p.y-12:f.y-(f.h||30)*.55)-b.y,d=Math.hypot(dx,dy)||1;b.vx+=(dx/d*3.8-b.vx)*.09;b.vy+=(dy/d*3.8-b.vy)*.09;if(d<12&&b.t>50){w.bad.splice(i,1);continue;}}}
  if(b.seek&&b.t<b.seek){const [vx,vy]=aim(w,b.x,b.y,Math.hypot(b.vx,b.vy));b.vx+=(vx-b.vx)*.045;b.vy+=(vy-b.vy)*.045;}
  if(b.fn)b.fn(w,b);b.vy+=b.g;b.x+=b.vx;b.y+=b.vy;let gone=b.t>b.life||b.y>w.H*T+40;
  if(!b.ghost&&!gone){const q=hitWall(w,b.x-2,b.y-2,b.x+2,b.y+2);if(q){if(b.bounce>0){b.bounce--;if(hitWall(w,b.x-2,b.y-b.vy-2,b.x+2,b.y-b.vy+2))b.vx*=-1;else{b.vy*=-(b.damp??1);if(b.roll)b.vy=-Math.max(2.2,Math.abs(b.vy)*.8);}b.x+=b.vx;b.y+=b.vy;ev(w,'tink',b.x,b.y);}else gone=true;}}
  const hy0=p.y-(p.sl?12:21),nx=Math.max(p.x-5,Math.min(b.x,p.x+5)),ny=Math.max(hy0,Math.min(b.y,p.y-1));
  if(!gone||b.blast){const hit=Math.hypot(b.x-nx,b.y-ny)<b.r;if(hit&&(p.ram>0||w.shots.some(s=>s.orb)&&!b.big)){gone=true;ev(w,'tink',b.x,b.y,1);for(const s of w.shots)if(s.orb&&p.ram<=0){s.pierce--;if(s.pierce<=0)s.life=0;break;}}else if(hit&&hurt(w,b.d,b.x-b.vx*4,b.k)){if(!b.stay)gone=true;}
   if(b.shoot){for(const s of w.shots)if(!s.back&&Math.hypot(s.x-b.x,s.y-b.y)<b.r+4){s.life=0;b.shoot-=s.d;if(b.shoot<=0){gone=true;ev(w,'boom',b.x,b.y,.6);break;}}}}
  if(gone){if(b.blast){S.boom(w,b.x,b.y,b.blast/20);if(Math.hypot(b.x-p.x,b.y-(p.y-11))<b.blast)hurt(w,b.d,b.x,b.k);}if(b.end)b.end(w,b);w.bad.splice(i,1);}}}
Object.assign(exports,{K,spawn,stepFoes,stepBad,bad,aim,floorAt,fall,walk,set,sgn});
