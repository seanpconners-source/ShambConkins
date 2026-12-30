// Mega Mylo: what makes the nine big machines different from each other, on top of their first moves in bosses.js (owner, Dec 30: "all bosses pretty much do the same thing... make them more
// varied so they are less expected... what the real megaman x games bosses would do"). What those bosses are remembered for is never a shot, it's what they do with the ROOM:
//   ED-209       counts you down and fills the room from the floor up; storms at the wall and falls on his back (Flame Mammoth's weight, and what the film's droid can't do: stairs)
//   the Killbot  drives up the wall and along the ceiling (Spark Mandrill); turns the lights off (Sting Chameleon)
//   the Master Program  is deleted here and comes back there (Cyber Peacock); three of it, one is real (Split Mushroom); the floor gets hot
//   Maximilian   gone, and right behind you (Magna Centipede); dives from off the screen along a line you see first (Storm Eagle); opens a hole that pulls (Gravity Beetle)
//   the truck    drives out of the room and comes back from either side (Overdrive Ostrich)
//   the Gunslinger  waits for the bell with you: be faster and he is wide open; bullets that come off the walls; hangs on the wall like you do (Vile)
//   HAL          goes into the wall and looks at you out of four eyes (Cyber Peacock's aim); no weight and a floor under current (Launch Octopus's water)
//   the T-800    is dead. Then half of him comes crawling (Morph Moth: a second body)
//   Skynet       strikes where you will be, not where you are (Blast Hornet's aim); burns the whole floor: up the wall
// A move = MOVES[k][state](w,b,p), LIST[k] = what it may do next [healthy, below half]. Everything warns first: a line, a mark, a sound, half a second or more.
const S=require('src/engines/mega/sim.js');const {T,ev,clamp,hurt}=S;const Fo=require('src/engines/mega/foes.js');const {bad,aim,sgn}=Fo;const PI=Math.PI;
const V=require('src/data/megaVoice.js');
const half=b=>b.hp<b.max/2,set=(b,s)=>{b.st=s;b.tt=0;b.n=0;},CEIL=150;
const idle=b=>{b.rot=0;b.wall=0;b.alpha=1;b.ghost=false;b.tell=null;b.clip=false;set(b,'idle');};
const fall=(w,b)=>{b.vy=(b.vy||0)+.27;b.y+=b.vy;b.x=clamp(b.x+(b.vx||0),b.L+b.w/2,b.R-b.w/2);if(b.y>=b.F){b.y=b.F;b.vy=0;b.vx=0;ev(w,'stomp',b.x,b.F);w.shake=Math.max(w.shake,10);return true;}return false;};
const wave=(w,b,sp=2.6)=>{for(const d of [-1,1])bad(w,'wave',b.x+d*b.w/2,b.F-6,d*sp,0,{r:7,d:4,ghost:true,life:90});};
const fade=(b,to,n=22)=>{b.alpha=clamp((b.alpha??1)+(to>(b.alpha??1)?1:-1)/n,0,1);b.ghost=b.alpha<.7;};
// a column of current out of the floor: x, half its width, how high; it glows for `wait` steps first
const pillar=(w,x,hw,h,wait=36,len=26,d=4)=>bad(w,'pillar',x,w.boss.F,0,0,{r:0,d,ghost:true,stay:true,life:wait+len,hw,ph:h,warn:wait,fn:(w,q)=>{if(q.t===q.warn&&!w.pz){ev(w,'zap',q.x,q.y);}if(q.t>q.warn&&Math.abs(w.p.x-q.x)<q.hw+3&&w.p.y>q.y-q.ph)hurt(w,q.d,q.x,'zap');}});
const other=(b,x)=>x<(b.L+b.R)/2?b.R:b.L;
const MOVES={
 ocp:{
  // the sentence everybody waits for: two seconds, then everything he has, low first, then up the wall. High up at first, down when it comes up; or get behind him
  comply(w,b,p){if(b.tt===1){b.dir=sgn(p.x-b.x);speak(w,b,'YOU HAVE TWO SECONDS TO COMPLY');}b.pose=b.tt<112?(b.tt%16<8?'intro':'attack1'):'attack1';const u=clamp((b.tt-112)/92,0,1),a=-u*1.15;b.tell=b.tt>20&&b.tt<112?{k:'aim',x:b.x+b.dir*28,y:b.F-14,a:b.dir>0?0:PI,s:b.dir,u:b.tt/112}:null;
   if(b.tt<112&&b.tt%28===26)ev(w,'reload',b.x,b.y);if(b.tt>=112&&b.tt<206&&b.tt%5===0){bad(w,'bullet',b.x+b.dir*30,b.F-9-u*16,b.dir*5*Math.cos(a),5*Math.sin(a),{r:3,d:3});ev(w,'bang',b.x,b.y);w.shake=2;}if(b.tt>206){b.tell=null;set(b,'steam');}},
  // his guns are hot: now
  steam(w,b){b.pose=b.tt%10<5?'hurt':'idle';if(b.tt%6===0)ev(w,'smoke',b.x+b.dir*24,b.y-30);if(b.tt>66)idle(b);},
  // he storms across the room, can't stop, and goes over on his back
  storm(w,b,p){if(b.tt<30){if(b.tt===1){b.dir=sgn(p.x-b.x);ev(w,'rev',b.x,b.y);}b.pose=b.tt%6<3?'move1':'intro';b.x-=b.dir*.3;}else{b.pose=b.tt%12<6?'move1':'move2';b.x+=b.dir*Math.min(4,.6+(b.tt-30)*.16);if(b.tt%12===0){ev(w,'stomp',b.x,b.F);w.shake=5;}if(b.dir<0?b.x<b.L+34:b.x>b.R-34){b.x=clamp(b.x,b.L+34,b.R-34);w.shake=16;ev(w,'crash',b.x+b.dir*26,b.F-30);set(b,'tip');}}},
  tip(w,b){const u=clamp(b.tt/14,0,1),up=clamp((b.tt-124)/20,0,1);b.soft=1.6;b.rot=-b.dir*PI/2*.92*(u*u-up);b.pose=b.tt%14<7?'hurt':'move2';if(b.tt===14){w.shake=12;ev(w,'stomp',b.x,b.F);}if(b.tt>144){b.soft=0;idle(b);}}},
 mall:{
  // up the wall, along the ceiling over your head, sparks down, then he lets go
  climb(w,b,p){const V0=half(b)?2.9:2.3,top=b.F-CEIL;b.pose=b.tt%8<4?'move1':'move2';if(b.n===0){if(b.tt===1){b.dir=sgn(b.x-(b.L+b.R)/2)||1;ev(w,'rev',b.x,b.y);}b.x+=b.dir*V0*1.2;if(b.dir>0?b.x>b.R-20:b.x<b.L+20){b.n=1;b.wall=b.dir;b.x=b.dir>0?b.R:b.L;b.y=b.F-20;}}
   else if(b.n===1){b.rot=-b.wall*PI/2;b.y-=V0;if(b.y<top+22){b.n=2;b.y=top;b.x-=b.wall*24;b.rot=PI;b.dir=-b.wall;b.wall=2;b.k0=b.tt;}}
   else if(b.n===2){const k=b.tt-b.k0,d=p.x-b.x;b.dir=Math.abs(d)>6?Math.sign(d):b.dir;if(Math.abs(d)>4)b.x=clamp(b.x+Math.sign(d)*V0*.75,b.L+24,b.R-24);if(k%42===30&&k<150){bad(w,'zig',b.x,top+44,sgn(d)*1.1,3,{r:4,d:4,bounce:half(b)?3:1,life:150});ev(w,'zapp',b.x,top+40);}if(k>100&&Math.abs(d)<16||k>160){b.n=3;b.k0=b.tt;ev(w,'spin',b.x,top);}}
   else if(b.n===3){b.pose='jump';if(b.tt-b.k0>16){b.rot=0;b.wall=0;b.n=4;b.y=top+46;b.vy=1;b.vx=0;}else b.x+=(w.t%2?.8:-.8);}
   else if(fall(w,b)){wave(w,b,half(b)?3.1:2.4);set(b,'daze');}},
  // the tracks have to find the floor again
  daze(w,b){b.pose=b.tt%12<6?'hurt':'idle';if(b.tt%9===0)ev(w,'smoke',b.x,b.y-30);if(b.tt>56)idle(b);},
  // the lights go out. His eye is all you see, and it comes at you twice
  dark(w,b,p){w.dim=b.tt<250;if(b.tt===1){ev(w,'dark',b.x,b.y);speak(w,b,'THE MALL IS NOW CLOSED');}b.pose=b.tt%8<4?'move1':'move2';if(b.tt<70){b.pose='idle';b.alpha=Math.max(0,1-b.tt/20);b.ghost=b.tt>12;if(b.tt===40){b.x=w.rand()<.5?b.L+26:b.R-26;b.dir=sgn(p.x-b.x);}}
   else if(b.tt<250){b.alpha=0;b.ghost=false;const k=(b.tt-70)%90;if(k===6){b.dir=sgn(p.x-b.x);ev(w,'rev',b.x,b.y);}if(k>34){b.x=clamp(b.x+b.dir*(half(b)?4.6:3.9),b.L+24,b.R-24);if(b.tt%5===0)ev(w,'tink',b.x-b.dir*18,b.F-3,1);}}
   else{fade(b,1,16);b.pose='hurt';if(b.tt>330)idle(b);}}},
 grid:{
  // deleted here, back there, and at once a ring along the floor or a hand above it
  swap(w,b,p){b.pose='move1';if(b.tt<24)fade(b,0);else if(b.tt===24){const L=[b.L+44,(b.L+b.R)/2,b.R-44].filter(x=>Math.abs(x-p.x)>52&&Math.abs(x-b.x)>30);b.x=b.tx=L[w.rand()*L.length|0]??other(b,p.x)+(p.x<(b.L+b.R)/2?-44:44);ev(w,'zapp',b.x,b.y);}else if(b.tt<50)fade(b,1);else if(b.tt===62){const hi=w.rand()<.5;for(const d of [-1,1])bad(w,'line',b.x+d*24,b.F-(hi?22:6),d*3.7,0,{r:5,d:4,ghost:true,life:110});ev(w,'zap',b.x,b.y);}else if(b.tt>84){b.n=(b.sw=(b.sw||0)+1);if(b.sw%(half(b)?3:2))set(b,'swap');else idle(b);}},
  // three of him. The two copies flicker; hit one and it is gone, hit the real one and all of it ends
  split(w,b,p){const X=[b.L+48,(b.L+b.R)/2,b.R-48];if(b.tt===1){ev(w,'zapp',b.x,b.y);b.pose='attack2';}if(b.tt<20)fade(b,0,18);if(b.tt===20){const i=w.rand()*3|0;b.x=b.tx=X[i];b.copies=X.filter((_,j)=>j!==i).map(x=>({x,t:0}));b.n0=b.hp;}if(b.tt>20){if(b.tt<44)fade(b,1,18);b.pose=b.tt%50<25?'attack1':'idle';const all=[b,...(b.copies||[])];if(b.tt>50&&b.tt%30===0){const q=all[(b.tt/30|0)%all.length],[vx,vy]=aim(w,q.x,b.F-40,3.2);bad(w,'disc',q.x,b.F-40,vx,vy,{r:6,d:4,bounce:2,life:190});ev(w,'zapp',q.x,b.y);}
    for(let i=(b.copies||[]).length-1;i>=0;i--){const c=b.copies[i];c.t++;for(const s of w.shots)if(s.life!==0&&Math.abs(s.x-c.x)<24&&s.y>b.F-96&&s.y<b.F){s.life=0;b.copies.splice(i,1);ev(w,'boom',c.x,b.F-50,1.2);break;}if(c&&Math.abs(p.x-c.x)<20&&p.y>b.F-70)hurt(w,4,c.x,'boss');}
    if(b.tt>60&&b.hp<b.n0-1.5||b.tt>330||!b.copies?.length&&b.tt>60){for(const c of b.copies||[])ev(w,'boom',c.x,b.F-50,1);b.copies=null;idle(b);}}},
  // the floor gets hot in stripes, then the other stripes
  floor(w,b){b.pose=b.tt%16<8?'attack2':'idle';if(b.tt===6||b.tt===96||b.tt===176&&half(b)){const o=(b.o=1-(b.o||0)),n=7,cw=(b.R-b.L)/n;w.pz=1;for(let i=0;i<n;i++)if(i%2===o)pillar(w,b.L+cw*(i+.5),cw/2-3,34,52,32);w.pz=0;ev(w,'charge2',b.x,b.y);}if(b.tt>(half(b)?270:190))idle(b);}},
 cygnus:{
  // gone, and right behind you
  vanish(w,b,p){const N=half(b)?3:2;if(b.tt<20){b.pose='move1';fade(b,0,14);if(b.tt===2)ev(w,'warp',b.x,b.y);}else if(b.tt===20){b.x=clamp(p.x-p.dir*48,b.L+20,b.R-20);if(Math.abs(b.x-p.x)<34)b.x=clamp(p.x+p.dir*48,b.L+20,b.R-20);b.y=b.F-1;b.dir=sgn(p.x-b.x);ev(w,'spin',b.x,b.y);}else if(b.tt<44){fade(b,1,12);b.pose=b.tt%6<3?'attack1':'move1';}else if(b.tt<64){b.pose=b.tt%4<2?'attack1':'attack2';b.x=clamp(b.x+b.dir*5,b.L+20,b.R-20);}else if(b.tt>76){b.v2=(b.v2||0)+1;if(b.v2%N)set(b,'vanish');else idle(b);}},
  // up and out; a line shows where he comes down
  dive(w,b,p){const N=half(b)?3:2,q=b.dv;if(b.n===0){b.pose='jump';b.y-=5+b.tt*.2;if(b.y<b.F-300){b.n=1;b.i=0;b.k0=b.tt;b.dv=null;}}
   else{const k=b.tt-b.k0;if(k===1){const s=w.rand()<.5?-1:1,px=clamp(p.x,b.L+40,b.R-40);b.dv={x:clamp(px-s*150,b.L-60,b.R+60),y:b.F-190,x1:px,s};const D=b.dv;D.a=Math.atan2(b.F-14-D.y,D.x1-D.x);b.tell={k:'line',x:D.x,y:D.y,a:D.a,u:0};ev(w,'mark',px,b.F);}
    if(b.tell)b.tell.u=k/38;if(q&&k===38){b.tell=null;b.x=q.x;b.y=q.y;b.dir=q.s;b.alpha=1;ev(w,'launch',b.x,b.y);}
    if(q&&k>38){b.pose=b.tt%4<2?'attack1':'attack2';b.x+=Math.cos(q.a)*8;b.y=Math.min(b.F,b.y+Math.sin(q.a)*8);if(b.y>=b.F||b.x<b.L-70||b.x>b.R+70){if(b.y>=b.F){w.shake=9;ev(w,'stomp',b.x,b.F);b.x=clamp(b.x,b.L+20,b.R-20);}if(++b.i<N){b.k0=b.tt+6;b.y=b.F-400;}else{b.x=clamp(b.x,b.L+20,b.R-20);wave(w,b,2.8);idle(b);}}}
    else if(k<=38)b.y=b.F-400;}},
  // what is outside comes in: a hole in the middle of the room. Run, dash, hold on to the wall; mind what flies in
  hole(w,b,p){const cx=(b.L+b.R)/2,on=b.tt>40&&b.tt<230;if(b.tt===1){ev(w,'inhale',cx,b.F-70);b.hole={x:cx,y:b.F-66,u:0};}if(b.hole)b.hole.u=clamp(b.hole.u+(b.tt<230?.03:-.05),0,1);b.pose=b.tt%20<10?'idle':'attack2';b.x+=((b.x<cx?b.L+26:b.R-26)-b.x)*.05;b.y+=(b.F-96-b.y)*.05;b.dir=sgn(cx-b.x);
   if(on){const d=cx-p.x,far=Math.min(1,Math.abs(d)/30);p.x=clamp(p.x+Math.sign(d)*(half(b)?1.15:.95)*far,b.L+9,b.R-9);if(!p.ground)p.vy-=.05*(Math.abs(d)<70);if(b.tt%22===0){const s=w.rand()<.5?-1:1,x=s<0?b.L+4:b.R-4,y=b.F-[8,26,60][w.rand()*3|0];bad(w,'junk',x,y,-s*2.6,0,{r:5,d:3,ghost:true,life:120,fn:(w,q)=>{if(Math.abs(q.x-cx)<60)q.vy+=(b.F-66-q.y)*.004;if(Math.hypot(q.x-cx,q.y-b.F+66)<12)q.life=0;}});}if(Math.hypot(p.x-cx,p.y-12-b.F+66)<17)hurt(w,6,cx,'mouth');if(b.tt%12===0)w.shake=Math.max(w.shake,3);}
   if(b.tt>260){b.hole=null;idle(b);}}},
 truckstop:{
  // out of the room, and the headlights come back from one side or the other
  off(w,b,p){const N=half(b)?3:2,W=b.R-b.L;b.clip=true;if(b.n===0){if(b.tt===1){b.dir=b.x>(b.L+b.R)/2?1:-1;ev(w,'rev',b.x,b.y);}b.pose=b.tt%6<3?'move1':'move2';b.x+=b.dir*Math.min(7,b.tt*.2);if(b.x<b.L-70||b.x>b.R+70){b.n=1;b.i=0;b.k0=b.tt;b.ghost=true;}}
   else{const k=b.tt-b.k0;if(k===20){b.dir=w.rand()<.5?1:-1;b.x=b.dir>0?b.L-80:b.R+80;b.hop=half(b)&&b.i===1;b.tell={k:'lights',s:b.dir,u:0};ev(w,'horn',b.dir>0?b.L:b.R,b.F);}if(b.tell)b.tell.u=Math.min(1,(k-20)/40);
    if(k>66){b.ghost=false;b.tell=null;b.pose=b.hop?'jump':b.tt%6<3?'move1':'move2';if(k===67&&b.hop){b.vy=-6.6;b.y=b.F-8;}if(b.hop){b.vy+=.22;b.y=Math.min(b.F,b.y+b.vy);b.x+=b.dir*5.4;if(b.y>=b.F&&b.vy>0){b.hop=false;b.vy=0;w.shake=12;ev(w,'crash',b.x,b.F);}}else{b.x+=b.dir*7.2;if(b.tt%3===0)ev(w,'smoke',b.x-b.dir*42,b.F);}w.shake=Math.max(w.shake,3);
     const out=b.dir>0?b.x>b.R+80:b.x<b.L-80,mid=b.i===N-1&&(b.dir>0?b.x>b.R-90:b.x<b.L+90);if(mid&&!b.hop){set(b,'skid');b.v=7;}else if(out){b.i++;b.k0=b.tt;b.ghost=true;b.y=b.F;}}}void W;},
  // the last time he brakes, and stands there boiling
  skid(w,b){b.clip=true;b.y=b.F;b.v*=.9;b.x=clamp(b.x+b.dir*b.v,b.L+46,b.R-46);b.pose=b.tt<16?'move1':'hurt';if(b.tt===2)ev(w,'scrape',b.x,b.F);if(b.tt%5===0)ev(w,'smoke',b.x+b.dir*20,b.y-30);if(b.tt>84)idle(b);}},
 saloon:{
  // both stand still. The bell: whoever is faster. Too early, and he shoots first
  duel(w,b,p){if(b.tt===1){b.dir=sgn(p.x-b.x);b.bell=86+w.rand()*100|0;b.fired=0;ev(w,'duel',b.x,b.y);}const late=half(b)?26:34,k=b.tt-b.bell;b.quiet=true;b.pose=k<0?'idle':k<late?'attack1':'attack2';if(k===0){ev(w,'bell',b.x,b.y);b.hp0=b.hp;}
   const early=k<0&&w.shots.some(s=>s.t<3&&s.k!=='eye');if(early&&!b.fired){b.bell=1e9;b.tt=2000;b.fired=1;}if(b.tt===2008)b.pose='attack2';
   if(k===late||b.tt===2010){for(const h of [7,20])bad(w,'bullet',b.x+b.dir*16,b.F-h,b.dir*9,0,{r:3.4,d:b.tt>1000?5:6});ev(w,'bang',b.x,b.y,1);w.shake=5;}
   if(k>=0&&k<late&&b.hp<b.hp0){b.quiet=false;set(b,'stun');ev(w,'crash',b.x,b.F-20);w.shake=12;return;}if(k>late+34&&k<1000||b.tt>2050){b.quiet=false;set(b,'load');}},
  stun(w,b){b.soft=1.7;b.pose='hurt';b.x=clamp(b.x-b.dir*Math.max(0,2-b.tt*.1),b.L+14,b.R-14);if(b.tt>104){b.soft=0;idle(b);}},
  // off the walls: slow enough to see where they go
  ricochet(w,b,p){b.pose=b.tt%16<8?'attack1':'attack2';if(b.tt===1)b.dir=sgn(p.x-b.x);const n=half(b)?5:3;if(b.tt>14&&b.tt%16===0&&b.tt<=16*n){const i=b.tt/16-1,a=[-.5,-.95,-.72,-1.15,-.3][i];bad(w,'bullet',b.x+b.dir*14,b.F-26,b.dir*3.5*Math.cos(a),3.5*Math.sin(a),{r:3.2,d:3,bounce:4,life:230});ev(w,'bang',b.x,b.y);}if(b.tt>16*n+44)set(b,'load');},
  // he hangs on the wall as well as you do
  perch(w,b,p){if(b.n===0){if(b.tt===1){b.dir=p.x<(b.L+b.R)/2?1:-1;b.vy=-5.6;}b.pose='jump';b.x=clamp(b.x+b.dir*5,b.L+12,b.R-12);b.vy+=.2;b.y+=b.vy;if(b.x<=b.L+12||b.x>=b.R-12){b.n=1;b.k0=b.tt;b.dir*=-1;b.vy=0;b.y=Math.min(b.y,b.F-70);}}
   else if(b.n===1){const k=b.tt-b.k0;b.pose=k%30<16?'attack1':'attack2';b.y=Math.min(b.F,b.y+.45);if(k%5===0)ev(w,'scrape',b.x-b.dir*10,b.y-6);if(k%30===16){const [vx,vy]=aim(w,b.x+b.dir*12,b.y-22,4.6);bad(w,'bullet',b.x+b.dir*12,b.y-22,vx,vy,{r:3,d:4});ev(w,'bang',b.x,b.y);}if(k>96||b.y>=b.F-4){b.pc=(b.pc||0)+1;if(b.pc%2){b.n=0;b.tt=1;b.vy=-4.6;b.dir=b.x<(b.L+b.R)/2?1:-1;}else b.n=2;}}
   else{b.pose='jump';if(fall(w,b))set(b,'load');}}},
 ship:{
  // into the wall. Four eyes, one after the other opens
  eyes(w,b,p){const N=half(b)?5:4,per=half(b)?50:62;if(b.tt===1){ev(w,'warp',b.x,b.y);b.eyes=[[b.L+26,b.F-118],[b.R-26,b.F-118],[b.L+22,b.F-34],[b.R-22,b.F-34]].map(([x,y])=>({x,y,o:0}));b.last=-1;}b.pose='attack1';if(b.tt<30)fade(b,0);const k=(b.tt-34)%per,i=Math.floor((b.tt-34)/per);
   if(b.tt>=34&&i<N){if(k===0){let j=w.rand()*4|0;if(j===b.last)j=(j+1)%4;b.last=j;ev(w,'mark',b.eyes[j].x,b.eyes[j].y);}const e=b.eyes[b.last];e.o=1;if(k<24)e.a=Math.atan2(p.y-12-e.y,p.x-e.x);b.ray={x:e.x,y:e.y,a:e.a,on:k>=36&&k<per-10};if(k===36){ev(w,'zap',e.x,e.y);w.shake=4;}if(b.ray.on){const px=p.x-e.x,py=p.y-12-e.y,al=px*Math.cos(e.a)+py*Math.sin(e.a),of=Math.abs(-px*Math.sin(e.a)+py*Math.cos(e.a));if(al>0&&of<8)hurt(w,4,e.x,'laser');}if(k>=per-10)b.ray=null;for(const q of b.eyes)if(q!==e)q.o=Math.max(0,q.o-.06);}
   else if(b.tt>=34){b.ray=null;b.eyes.forEach(e=>e.o=Math.max(0,e.o-.05));fade(b,1);if(b.alpha>=1&&b.tt>34+N*per+40){b.eyes=null;idle(b);}}},
  // no weight, and then the floor is under current: stay up
  float(w,b,p){const on=b.tt>50&&b.tt<300;w.gk=on?.32:1;if(b.tt===1){speak(w,b,'PLEASE SIT DOWN CALMLY');ev(w,'warp',p.x,p.y);}b.pose='attack2';b.ty=b.F-46;if(b.tt===70||b.tt===180){w.pz=1;const n=6,cw=(b.R-b.L)/n;for(let i=0;i<n;i++)pillar(w,b.L+cw*(i+.5),cw/2-1,20,60,40,4);w.pz=0;ev(w,'charge2',b.x,b.y);}if(b.tt%44===20&&b.tt<280){const a=w.rand()*PI*2;bad(w,'junk',b.L+20+w.rand()*(b.R-b.L-40),b.F-6,0,-1.1,{r:6,d:3,ghost:true,shoot:1,life:170});void a;}if(b.tt>310){w.gk=1;idle(b);}}},
 mill:{
  // shoulder first, and he doesn't stop at once
  rush(w,b,p){if(b.tt<22){if(b.tt===1)b.dir=sgn(p.x-b.x);b.pose='intro';if(b.tt===4)ev(w,'rev',b.x,b.y);}else{b.pose=b.tt%8<4?'move1':'move2';b.x+=b.dir*(half(b)?5:4.2);if(b.tt%8===0)ev(w,'stomp',b.x,b.F);if(b.dir<0?b.x<b.L+16:b.x>b.R-16){b.x=clamp(b.x,b.L+16,b.R-16);w.shake=9;ev(w,'crash',b.x+b.dir*12,b.F-24);b.ru=(b.ru||0)+1;if(half(b)&&b.ru%2){b.dir*=-1;b.tt=12;}else idle(b);}}},
  // he jumps where you stand, and the grate gives
  drop(w,b,p){if(b.tt<18)b.pose='move2';else if(b.tt===18){b.vy=-6.4;b.vx=clamp((p.x-b.x)/46,-3.4,3.4);ev(w,'boing',b.x,b.y);b.pose='jump';}else if(b.n===0){b.pose='jump';if(fall(w,b)){b.n=1;b.k0=b.tt;wave(w,b,half(b)?3.4:2.7);for(const d of [-34,34,68,-68])bad(w,'junk',clamp(b.x+d,b.L+10,b.R-10),b.F-150-Math.abs(d),0,.6,{g:.1,r:6,d:3,life:160});}}else{b.pose='attack1';if(b.tt-b.k0>26)idle(b);}},
  // dead. The music of the fight goes on. Then the eye comes on again
  dead(w,b,p){b.crawl=1;b.ghost=true;const u=clamp(b.tt/20,0,1);b.rot=-b.dir*PI/2*u*u;b.pose='hurt';if(b.tt<70&&b.tt%9===0)ev(w,'boom',b.x+(w.rand()-.5)*40,b.y-w.rand()*30,.9);if(b.tt===20){w.shake=14;ev(w,'stomp',b.x,b.F);}if(b.tt===170){speak(w,b,'THIS IS NOT... THE END','now');ev(w,'rebirth',b.x,b.y);}if(b.tt>170&&b.hp<b.max*.34){b.hp=Math.min(b.max*.34,b.hp+b.max/130);if(b.tt%3===0)ev(w,'fill',b.x,b.y);}if(b.tt>240){b.ghost=false;b.h=20;b.w=44;b.skin=true;set(b,'crawl');}void p;},
  // half of him, along the floor: aim low, or jump and shoot down on him
  crawl(w,b,p){b.y=b.F;b.rot=-b.dir0*PI/2;const k=b.tt%150;b.pose=b.tt%24<12?'move1':'move2';if(k===1||b.tt===1){b.dir=b.dir0=sgn(p.x-b.x);b.rot=-b.dir*PI/2;}if(k<88){b.x=clamp(b.x+b.dir*1.25,b.L+24,b.R-24);if(b.tt%24===0)ev(w,'tink',b.x,b.F-3,1);if(k%30===1)b.dir=b.dir0=sgn(p.x-b.x);}else if(k<112){b.pose='attack1';if(k===90)ev(w,'spin',b.x,b.y);b.x-=b.dir*.3;}else if(k<136){b.pose='attack2';if(k===112)ev(w,'launch',b.x,b.y);b.x=clamp(b.x+b.dir*5,b.L+24,b.R-24);}}},
 core:{
  // it has watched you for eight worlds: it strikes where you are going
  learn(w,b,p){b.pose=b.tt%14<7?'attack1':'intro';const N=half(b)?7:5;if(b.tt%26===6&&b.tt<26*N){const lead=clamp((p.x-(b.px??p.x))*1.9,-74,74);pillar(w,clamp(p.x+lead,b.L+14,b.R-14),13,130,34,16,5);ev(w,'mark',p.x+lead,b.F);}if(b.tt%26===20||b.tt===1)b.px=p.x;if(b.tt>26*N+40)idle(b);},
  // the whole floor: up the wall
  nuke(w,b){b.pose='intro';if(b.tt===1){ev(w,'inhale',b.x,b.y);w.shake=8;}if(b.tt===4){w.pz=1;const n=6,cw=(b.R-b.L)/n;for(let i=0;i<n;i++)pillar(w,b.L+cw*(i+.5),cw/2+1,38,96,54,6);w.pz=0;ev(w,'charge2',b.x,b.y);}if(b.tt===100){w.shake=20;ev(w,'boom',b.x,b.F,2.4);}if(b.tt>190)idle(b);}}};
// what may come next [healthy, below half]; the more often it is named the more often it comes
const LIST={
 ocp:[['guns','comply','rocket','walk','stamp'],['comply','storm','rocket','guns','stamp','storm']],
 mall:[['roll','climb','zig','claw','dark'],['climb','dark','claw','zig','roll','climb']],
 grid:[['discs','swap','rain','floor','sweep'],['swap','split','floor','rain','split','discs']],
 cygnus:[['vanish','dash','blades','dive','drop'],['hole','vanish','dive','blades','dash','vanish']],
 truckstop:[['charge','tyres','off','toys'],['off','toys','charge','off','tyres']],
 saloon:[['draw','duel','jump','ricochet','strut','fan'],['duel','perch','ricochet','draw','perch','fan']],
 ship:[['beam','eyes','pods','air'],['float','eyes','beam','air','pods','eyes']],
 mill:[['walk','gun','rush','steel','drop'],['rush','gun','drop','steel','rush']],
 core:[['arms','learn','scream','orbs'],['learn','nuke','scream','cross','arms','orbs','drones']]};
const list=(w,b)=>LIST[b.k]?.[half(b)?1:0];
// the state is one of ours: do it
const step=(w,b)=>{const m=MOVES[b.k]?.[b.st];if(!m)return false;m(w,b,w.p);return true;};
// the end of a move may leave something on (lights out, no weight): never past the fight
const clear=(w,b)=>{w.dim=false;w.gk=1;b.tell=b.ray=b.hole=b.eyes=b.copies=null;b.alpha=1;b.ghost=b.quiet=false;b.soft=0;b.clip=false;};
// where he can be hit and hurts [x0,y0,x1,y1]: on the wall and the ceiling he lies the other way
function box(b){const w=b.w/2,h=b.h;if(b.wall===2)return [b.x-w,b.y,b.x+w,b.y+h];if(b.wall)return [b.wall>0?b.x-h:b.x,b.y-w,b.wall>0?b.x:b.x+h,b.y+w];if(b.st==='tip')return [b.x-h*.6,b.y-b.w*.8,b.x+h*.6,b.y+3];return [b.x-w,b.y-h,b.x+w,b.y+3];}
// ---- what they say (data/megaVoice.js BOSS). MEM = what each has left to say, also after a new try, so nobody hears the same line twice in a row
const MEM={},pick=(w,b,kind)=>{const L=V.BOSS[b.k]?.[kind];if(!L?.length)return null;const id=b.k+kind;let q=MEM[id];if(!q?.length){const last=MEM[id+'!'];q=MEM[id]=L.slice().sort(()=>w.rand()-.5);if(q.length>1&&q[q.length-1]===last)q.unshift(q.pop());}return MEM[id+'!']=q.pop();};
// now = it has to come (the last words); wait = it comes as soon as there is room; otherwise it is left out when he has only just said something
function speak(w,b,t,how){if(!t)return;if(!how&&(b.t-(b.said??-999)<260||t===b.last$||b.sayQ))return;if(how==='wait'){b.sayQ=t;return;}b.said=b.t;b.last$=t;ev(w,'say',b.x,b.y-b.h-10,t);}
function speech(w,b){const p=w.p;if(!V.BOSS[b.k]||b.st==='enter'||'dying fake end stagger cut dead'.includes(b.st))return;b.sp??={};const q=b.sp,since=b.t-(b.said??-999);if(!w.bossOn)return;
 if(p.st==='dead'){if(!q.win){q.win=1;speak(w,b,pick(w,b,'win'),'now');}return;}
 if(b.sayQ&&since>=230){const t=b.sayQ;b.sayQ=null;q.next=Math.max(q.next||0,b.t+560);return speak(w,b,t,'now');}
 if(!q.start&&b.k!=='suck'&&b.k!=='king'){q.start=1;q.next=b.t+640+w.rand()*300;return speak(w,b,pick(w,b,'start'),'now');}
 q.next??=b.t+240+w.rand()*200;if(since<230)return;
 if(half(b)&&!q.half&&!q.low){q.half=1;const t=pick(w,b,'half');if(t&&!'mill core king'.includes(b.k)){q.next=b.t+640+w.rand()*300;return speak(w,b,t,'now');}}
 if(p.hp<=p.max*.3&&!q.low){q.low=1;const t=pick(w,b,'low');if(t){q.next=b.t+640+w.rand()*300;return speak(w,b,t,'now');}}
 if(b.t>=q.next&&since>=420){q.next=b.t+600+w.rand()*380;speak(w,b,pick(w,b,'mid'));}}
Object.assign(exports,{MOVES,LIST,list,step,clear,box,speak,speech,pick,pillar});
