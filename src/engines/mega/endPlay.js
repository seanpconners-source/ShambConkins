// Mega Mylo: the two rounds of the ending you PLAY with the cannon, in the same arena as its moving shots (endLive.js has the third part: holding on). Pure rules; looks and sounds: endLook.js, megaShamb.js.
//   jam   Bowlzo's glass and resin are stuck in Suckulon's throat: he can't breathe in. He chokes, coughs the glass at you, staggers; his bar runs down, for a moment you're winning. Then he coughs it all out, breathes, and the bar is full again
//   rage  "GIVE THEM BACK!": five great shots and no more (owner, Jan 1, 2027: "less but bigger charged shots... take off like 20%... 5 of these that get bigger"). FIRE held = the cannon fills and goes off
//         by itself, each one bigger than the last, each a fifth of his bar; they throw him back, he comes on again. After the fifth the bar is as good as empty and it is quiet; then the cannon only clicks, and it wasn't enough
// Nobody can lose them (his health stops at 1): the story goes on, whatever you do. w.round {id, t, st, tt, hits}; bosses.js stepBoss / wound and sim.js hurt ask for it.
const S=require('src/engines/mega/sim.js'),{ev,clamp}=S;
const JAM={min:660,max:1380,low:.07},RAGE={load:[60,66,76,88,112]/* how long each one fills */,size:[1,1.3,1.7,2.15,2.75],top:[84,104,131,150,184]/* how far the glow of his charge goes */,slow:.5/* it fills without a finger too, only slower */,gap:76/* he stops this far from him: a shot that grows wants room to be seen */,quiet:72,end:136,low:.02};
const ORDER=['choke','cough','stagger','choke','cough','cough','stagger'];
const LV=()=>require('src/engines/mega/endLive.js');
function begin(w,id){LV().begin(w,id);const b=w.boss,p=w.p,m=w.live.m,F=w.live.F;
 w.round={id,t:0,st:id==='jam'?'choke':'press',tt:0,n:0,hits:0,cool:0,m,F};w.god=false;w.lock=0;w.bossOn=true;w.cine=null;w.ember={a:0};w.dark=.3;
 Object.assign(b,{max:40,hp:40,st:'round',tt:0,t:0,inv:0,flash:0,kx:0,x:id==='jam'?m+62:m+92,y:F,pose:'hurt',mad:1});Object.assign(p,{st:'play',force:null,x:id==='jam'?m-58:m-30,y:F,dir:1,inv:50,hurt:0,ch:0,hp:Math.max(6,Math.round(p.max*(id==='jam'?.5:.42)))});
 if(id==='rage'){w.dark=.45;Object.assign(w.pals[0],{a:1,x:m-96,grey:1});w.rage=1;}else w.pals.length=0;return w;}
const set=(q,st)=>{q.st=st;q.tt=0;},mouth=b=>[b.x+b.dir*30*b.big,b.y-26*b.big],face=(w,b)=>{b.dir=w.p.x<b.x?-1:1;};
const meets=(w,b,n)=>{const p=w.p;if(Math.abs(p.x-b.x)<b.w/2+3&&p.y>b.F-b.h)S.hurt(w,n,b.x,'boss');};
function spit(w,b,i,n,harmless){const [X,Y]=mouth(b),D=b.dir,dx=Math.abs(w.p.x-X),v=harmless?1.5+w.rand()*4.5:clamp(dx/52*(.75+i*.13),.9,4.4);require('src/engines/mega/foes.js').bad(w,'glass',X,Y,D*v,-2.2-w.rand()*1.3-(harmless?1:0),{g:.11,r:harmless?0:5,d:2,life:150,piece:'g'+(1+(i+n)%5),spin:(w.rand()-.5)*.5,ghost:true,fn:(w2,q)=>{q.rot=(q.rot||0)+q.spin;if(q.y>b.F-3&&q.vy>0){if(!q.down){q.down=1;ev(w2,'chink',q.x,b.F,.5);q.vy*=-.4;q.vx*=.5;}else{q.y=b.F-3;q.vy=0;q.g=0;q.vx=0;q.spin=0;q.r=0;q.life=Math.min(q.life,q.t+34);}}}});}
function jam(w,q,b){const F=q.F,n=q.t,p=w.p;
 if(q.st!=='clear'&&(b.hp<=b.max*JAM.low+.01&&q.t>=JAM.min||q.t>JAM.max)){set(q,'clear');b.pull=0;b.rot=0;w.bad.length=0;}
 if(q.t===1)ev(w,'round',b.x,F,'jam');if(n%7===0&&q.st!=='clear')ev(w,'smoke',mouth(b)[0],mouth(b)[1]-6);
 const next=()=>set(q,ORDER[++q.n%ORDER.length]);b.stuck=1;
 if(q.st==='choke'){if(q.tt===1)face(w,b);b.rot=.05*Math.sin(n*.5);b.x+=(n%4<2?.6:-.6);b.pose=n%20<10?'inhale':'hurt';/* he tries: the wind starts and dies */if(q.tt===20||q.tt===58){ev(w,'gag',b.x,F);w.shake=6;}b.pull=q.tt>20&&q.tt<32||q.tt>58&&q.tt<68?b.dir:0;if(q.tt>86)next();}
 else if(q.st==='cough'){b.pull=0;b.rot=0;if(q.tt===1)face(w,b);const u=clamp(q.tt/30,0,1);if(q.tt<30){b.pose='inhale';b.big=1+.14*u;b.x-=b.dir*.35;if(q.tt===6)ev(w,'heave',b.x,F);}else{b.big=1;b.pose='hose';if(q.tt>=30&&q.tt<52&&q.tt%5===0){spit(w,b,(q.tt-30)/5,q.n);ev(w,'cough',...mouth(b));b.x-=b.dir*1.5;w.shake=Math.max(w.shake,4);}}if(q.tt>82)next();}
 else if(q.st==='stagger'){if(q.tt===1){face(w,b);ev(w,'rev',b.x,F);}b.rot=.13*Math.sin(q.tt*.16);b.pose=q.tt%14<7?'move1':'move2';if(q.tt===1)q.x0=b.x;if(q.tt>24&&!q.stop){b.x+=b.dir*(1.9+.9*Math.sin(q.tt*.21));if(Math.abs(b.x-q.x0)>170){q.stop=q.tt;ev(w,'thump',b.x,F);ev(w,'gag',b.x,F);}else if(b.dir<0?b.x<b.L+36:b.x>b.R-36){b.x=clamp(b.x,b.L+36,b.R-36);q.stop=q.tt;ev(w,'crash',b.x+b.dir*28,F-20);ev(w,'chink',b.x,F,1);w.shake=10;}}if(q.stop)b.pose='hurt';if(q.stop&&q.tt>q.stop+34||q.tt>150){q.stop=0;b.rot=0;next();}}
 // all of it comes out at once, and he breathes
 else{const t=q.tt,m=q.m;b.x+=(clamp(b.x,m+20,m+80)-b.x)*.05;if(t===1){ev(w,'heave',b.x,F);face(w,b);}if(t<54){b.pose=t%8<4?'hurt':'inhale';b.big=1+.3*(t/54);b.x+=t%4<2?1:-1;w.shake=Math.max(w.shake,2+t/10);if(t%12===0)ev(w,'gag',b.x,F);}
  if(t===54){for(let i=0;i<12;i++)spit(w,b,i,q.n,true);ev(w,'spew',...mouth(b));w.shake=26;b.stuck=0;}if(t>=54)b.stuck=0;if(t>=54&&t<82){b.pose='hose';b.big=1.3-.3*clamp((t-54)/12,0,1);}
  if(t===82)ev(w,'inhale',b.x,F);if(t>=82&&t<150){b.pose='inhale';b.pull=b.dir;b.big=1+.2*clamp((t-82)/30,0,1);if(Math.sign(w.p.x-b.x)===b.dir&&Math.abs(w.p.x-b.x)>60)w.p.x-=b.dir*.7;if(t>92){b.hp=Math.min(b.max,b.hp+b.max/46);if(t%3===0&&b.hp<b.max)ev(w,'fill',b.x,F);}}
  if(t===150){b.pull=0;b.pose='laugh';ev(w,'swell',b.x,F);w.shake=12;}if(t>150)b.pose=t%24<12?'laugh':'idle';if(t>196)w.over={won:true,warp:true};}
 if(q.st!=='clear')meets(w,b,2);}
// one of the five: it flies to the middle of him, wherever the two stand
function great(w,q,b){const p=w.p,n=q.n,z=RAGE.size[n];p.dir=b.x<p.x?-1:1;const [gx,gy]=S.muzzle(p),x=p.x+p.dir*gx,y=p.y-gy,vx=p.dir*(5.2+n*.25),far=Math.max(1,(Math.abs(b.x-x)-b.w/2)/Math.abs(vx));
 w.shots.push({k:'buster',lv:3,z:z*.8,great:n+1,x,y,vx,vy:(b.y-b.h*.45-y)/far,w:26,h:16,d:20,t:0,life:60,dir:p.dir});Object.assign(p,{shootT:24,kick:3,klv:3,ch:0,vx:-p.dir*(.5+.3*n)});w.shake=Math.max(w.shake,4+n*2);ev(w,'great',x,y,n);set(q,'fly');}
function struck(w,q,b){const n=q.n++,d=Math.sign(b.x-w.p.x)||1;q.hits++;for(const s of w.shots)if(s.great)s.life=0;q.goal=b.max*Math.max(RAGE.low,1-.2*q.n);b.flash=12+n*2;b.kx=d*(3.2+1.15*n);q.reel=24+n*5;w.shake=Math.max(w.shake,8+n*4);ev(w,'boom',b.x-d*12,b.y-b.h*.45,1+n*.4);ev(w,'greathit',b.x-d*12,b.y-b.h*.45,n);set(q,q.n>=RAGE.load.length?'quiet':'load');}
function rage(w,q,b){const F=q.F,p=w.p,n=Math.min(q.n,RAGE.load.length-1);if(q.t===1){ev(w,'round',b.x,F,'rage');Object.assign(q,{st:'load',tt:1,c:0,goal:b.max,reel:0});w.puffs=[];}
 for(let i=w.puffs.length-1;i>=0;i--)if(++w.puffs[i].t>w.puffs[i].life)w.puffs.splice(i,1);
 b.hp+=(q.goal-b.hp)*.17;
 if(q.st==='load'){if(q.tt===1){q.c=0;ev(w,'gather',p.x,p.y-15,n);}if(p.hurt<=0&&p.st==='play'){q.c+=(q.want?1:RAGE.slow)/RAGE.load[n];p.ch=Math.round(21+(RAGE.top[n]-21)*Math.min(1,q.c));if(Math.abs(p.vx)<.5)p.dir=b.x<p.x?-1:1;}
  w.rage=.5+.5*(n+Math.min(1,q.c))/RAGE.load.length;if(n>2&&q.c>.3)w.shake=Math.max(w.shake,1+(n-2)*q.c*2);if(q.tt%Math.round(34-n*4)===12)ev(w,'beat',p.x,F);if(q.c>=1||q.c>.74&&!q.want&&q.had)great(w,q,b);}
 else if(q.st==='fly'){if(q.tt>46||!w.shots.some(s=>s.great))struck(w,q,b);}
 // all five are gone. Smoke, nothing moves. Then it laughs
 else{const t=q.tt;if(t===2)ev(w,'spent',b.x,F);w.rage=Math.max(0,1-t/50);if(t>3&&t<RAGE.quiet+8&&t%3===0)w.puffs.push({x:b.x+(w.rand()-.5)*b.w*1.1,y:F-4-w.rand()*b.h*.75,z:20+w.rand()*22,t:0,life:44+w.rand()*26});if(t===36||t===50||t>20&&q.click&&t<RAGE.quiet){const [mx,my]=S.muzzle(p);ev(w,'dry',p.x+p.dir*mx,p.y-my);}
  if(t===RAGE.quiet){ev(w,'swell',b.x,F);w.shake=12;q.goal=b.hp;}if(t>RAGE.quiet+4){q.goal=Math.min(b.max,q.goal+b.max/40);b.hp=q.goal;if(t%3===0&&b.hp<b.max)ev(w,'fill',b.x,F);}if(t>=RAGE.end)w.over={won:true,warp:true};}
 // the machine: thrown back, and it comes on again, a little faster every time
 b.y=F;b.dir=p.x<b.x?-1:1;if(q.reel>0){q.reel--;b.pose='hurt';b.rot=-b.dir*.1*Math.min(1,q.reel/12);}else{b.rot=0;if(q.st==='quiet'){b.pose=q.tt<RAGE.quiet?'hurt':q.tt%24<12?'laugh':'idle';if(q.tt>RAGE.quiet+12&&Math.abs(p.x-b.x)>b.w/2+RAGE.gap)b.x+=b.dir*.9;}else{const gap=Math.abs(p.x-b.x),near=b.w/2+RAGE.gap;if(gap>near){b.x+=b.dir*Math.min(gap-near,1+.28*q.n);b.pose=q.t%14<7?'move1':'move2';if(q.t%16===0)ev(w,'tread',b.x,F);}else b.pose='hose';}}
 b.x+=b.kx;b.kx*=.87;/* he never rolls over KC, she stands at the left */const k=w.pals[0];b.x=clamp(b.x,Math.max(b.L+58,k?k.x+66:0),b.R-58);if(q.st!=='quiet')meets(w,b,2);q.click=false;}
function step(w){const q=w.round,b=w.boss;q.t++;q.tt++;b.t++;if(b.flash>0)b.flash--;if(b.inv>0)b.inv--;if(w.over)return;(q.id==='jam'?jam:rage)(w,q,b);}
// what the finger does: in his rage FIRE only fills the cannon (a hammering thumb fills it too), everything else is done above
function input(w,i){const q=w.round;if(q.id!=='rage'||w.p.st!=='play')return i;q.want=!!(i.fire||i.fireP);if(q.want)q.had=true;if(i.fireP)q.click=true;w.p.ch=0;return {...i,fire:false,fireP:false,dash:true};}
// one of his shots arrives
function hit(w,b,d,k){const q=w.round;if(q.id==='rage'){if(q.st==='fly')struck(w,q,b);return;}if(b.inv>0||q.st==='clear')return;q.hits++;b.flash=9;ev(w,'hit',b.x,b.y-b.h/2,k);
 b.inv=8;/* the bar never runs faster than the story: after eleven seconds it may be empty */const floor=b.max*Math.max(JAM.low,1-q.t/JAM.min*(1-JAM.low));b.hp=Math.max(floor,b.hp-Math.min(d,3)*.95);b.x=clamp(b.x-b.dir*1.4,b.L+34,b.R-34);if(q.hits%3===0)ev(w,'chink',...mouth(b),.6);}
// somebody who plays it in a test, or the attract mode
function bot(w){const q=w.round;if(q.id==='rage')return {x:0,y:0,fire:true,fireP:q.t%40===0};const b=w.boss,p=w.p,d=b.x-p.x,near=Math.abs(d)<74,i={x:near?-Math.sign(d):Math.abs(d)>120?Math.sign(d):0,y:0,fire:q.t%9<5,fireP:q.t%9===0};if(!i.x&&Math.sign(d)!==p.dir)i.x=Math.sign(d)*.3;if(near&&(p.x<b.L+24||p.x>b.R-24)){i.x=Math.sign(d);i.jump=true;i.jumpP=q.t%30===0;}if(p.y<b.F-30&&p.vy===0)i.x=Math.sign(d)||1;/* on a ledge he would shoot over him */if(w.bad.some(s=>s.r>0&&Math.abs(s.x-p.x)<34&&Math.abs(s.y-p.y)<40)){i.jump=true;i.jumpP=q.t%24===0;}return i;}
Object.assign(exports,{begin,step,input,hit,bot,JAM,RAGE});
