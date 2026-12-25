// The casino city's machines (Seanic Zone 2, src/engines/s3/zone2.js), our own versions of the classic casino-zone kinds. Pure logic like
// objects.js, which hands every unknown object type to this file. While a machine holds a runner, p.ride = {o,k,...} replaces the physics:
//   bumper   {x,y,r,look:'chip'|'star'|'dice'}  throws you off along the line between you: 10 points, ten times
//   flipper  {x,y,dir:1|-1,len}                 pivot at x,y; you roll toward its tip as a ball; jump = it fires you up and across
//   plunger  {x,y,dir:'up'|'ur'|'ul'}           stand on it: hold jump (or down) to pull it back, let go to fly; left alone it fires itself
//   wheel    {x,y,r,sp}                         a turning roulette wheel: land on the rim and ride round it, jump = thrown straight out
//   slots    {x,y}                              a cage with three reels: it catches you, spins, pays rings (three skulls take some) and spits you out
//   platform move:'card'                        a playing card that turns over: solid for `on` frames, edge-on for `off`
//   boss kind:'house'                           THE HOUSE, the slot machine that runs the city: its reels pick what it throws at you
const REELS=['skull','ring','ring','bell','ring','bar','bell','star','ring','bar','seven','bell'],PAY={ring:20,bell:25,bar:30,star:50,seven:77};
const HOUSE={hp:8,hiY:-176,loY:-46,w:40,h:44};
function make({P,C,box,hit,attacking,hurt,gain}){
 const ball=p=>{if(!p.rolling)p.y+=C.hr-C.hrRoll;p.ground=false;p.rolling=true;p.jumping=false;p.spindash=false;p.crouch=false;p.onObj=null;p.fly=0;p.glide=0;p.climb=0;p.home=null;},
  let_=(p,vx,vy,cool=16)=>{p.ride=null;p.rideCool=cool;p.xsp=vx;p.ysp=vy;p.gsp=vx;p.ground=false;p.rolling=true;p.jumping=false;p.ang=0;p.chain=0;if(vx)p.facing=Math.sign(vx);};
 const flipAng=o=>(o.fire>0?-.5:.42)*1,flipAt=(o,u)=>{const a=flipAng(o);return [o.x+o.dir*Math.cos(a)*u,o.y+Math.sin(a)*u];};
 function init(o){
  if(o.type==='bumper'){o.r=o.r||18;o.look=o.look||'chip';o.hits=0;o.pop=0;}
  if(o.type==='flipper'){o.len=o.len||74;o.fire=0;}
  if(o.type==='plunger'){o.dir=o.dir||'up';o.pull=0;o.kick=0;}
  if(o.type==='wheel'){o.r=o.r||58;o.sp=o.sp||.035;o.a=o.a||0;}
  if(o.type==='slots'){o.spin=0;o.reel=[1,3,5];o.uses=0;o.cool=0;o.won=0;}
  if(o.type==='platform'&&o.move==='card'){o.on=o.on||120;o.off=o.off||70;o.t=o.phase||0;o.face=1;}}
 function tick(o,w){
  if(o.type==='bumper'){if(o.pop>0)o.pop--;}
  else if(o.type==='flipper'){if(o.fire>0)o.fire--;}
  else if(o.type==='plunger'){if(o.kick>0)o.kick--;if(!o.who)o.pull=Math.max(0,o.pull-.12);}
  else if(o.type==='wheel')o.a+=o.sp;
  else if(o.type==='slots'){if(o.cool>0)o.cool--;if(o.won>0)o.won--;}void w;}
 // the turning card: a platform that is only there part of the time (objects.js platform() calls this first)
 function card(o){const n=o.on+o.off,k=(o.t+(o.phase||0))%n;o.solid=k<o.on;o.face=k<o.on?Math.min(1,k/10,(o.on-k)/10+.02):0;o.warn=k>o.on-34&&k<o.on;}
 function touch(o,p,w,i){if(p.dead||p.cpu&&o.type!=='bumper'||p.ride||p.rideCool>0||p.tube||p.cork||p.hang)return;const dx=p.x-o.x,dy=p.y-o.y;
  if(o.type==='bumper'){const d=Math.hypot(dx,dy)||1;if(d>o.r+13||o.pop>6)return;const nx=dx/d,ny=dy/d,v=o.v||7.6;if(p.ground&&Math.abs(ny)<.72){p.gsp=(nx>=0?1:-1)*v;p.facing=Math.sign(p.gsp);}else P.launch(p,nx*v,ny*v-(ny>0?0:.6),{roll:p.rolling||p.jumping||!p.ground});o.pop=10;if(o.hits<10){o.hits++;p.score=(p.score|0)+10;}w.ev.push({k:'bump',p:i,x:o.x,y:o.y,pts:o.hits<=10?10:0});return;}
  if(o.type==='flipper'){if(p.ysp<0&&!p.ground)return;const u=dx*o.dir;if(u<-6||u>o.len+6)return;const [,sy]=flipAt(o,Math.max(0,Math.min(o.len,u))),feet=p.y+P.radii(p)[1];if(feet<sy-8||feet>sy+22)return;ball(p);p.ride={o,k:'flip',u:Math.max(4,u),v:Math.abs(p.xsp)*.25*(Math.sign(p.xsp)===o.dir?1:-1)};w.ev.push({k:'roll',p:i});return;}
  if(o.type==='plunger'){if(Math.abs(dx)>17||o.who&&o.who!==p)return;const feet=p.y+P.radii(p)[1];if(feet<o.y-9||feet>o.y+16||p.ysp<0&&!p.ground)return;ball(p);o.who=p;o.pull=0;p.ride={o,k:'plunger',t:0,held:false};p.xsp=p.ysp=0;return;}
  if(o.type==='wheel'){const d=Math.hypot(dx,dy)||1;if(Math.abs(d-(o.r+13))>12)return;ball(p);p.ride={o,k:'wheel',a:Math.atan2(dy,dx),t:0};w.ev.push({k:'grab',p:i});return;}
  if(o.type==='slots'){if(o.cool>0||o.uses>=3||Math.abs(dx)>26||Math.abs(dy)>30)return;ball(p);o.uses++;o.cool=260;let r=((w.frame*2654435761>>>0)^(o.x*7919|0))>>>0;const n=()=>{r=(r*1664525+1013904223)>>>0;return r/4294967296;};o.stop=[0,1,2].map(()=>Math.floor(n()*REELS.length));if(n()<.3)o.stop[1]=o.stop[2]=REELS.indexOf(REELS[o.stop[0]]);p.ride={o,k:'slots',t:0};w.ev.push({k:'slots-spin',p:i,x:o.x,y:o.y});}}
 // one frame held by a machine
 function ride(p,inp,w,i){const R=p.ride,o=R.o;p.frames=(p.frames||0)+1;R.t=(R.t||0)+1;p.ground=false;p.rolling=true;p.xsp=p.ysp=0;
  if(R.k==='flip'){R.v=Math.max(-1.2,Math.min(2.6,(R.v||0)+.09+(inp.r?.05:0)*o.dir-(inp.l?.05:0)*o.dir));R.u=Math.max(4,R.u+R.v);const [X,Y]=flipAt(o,R.u);p.x=X;p.y=Y-C.hrRoll-3;
   if(inp.jumpPress){o.fire=12;const k=R.u/o.len;w.ev.push({k:'flip',p:i,x:o.x,y:o.y});let_(p,o.dir*(5.4-4.6*k)+(inp.r?3.2:0)-(inp.l?3.2:0),-(9.4+4.4*k),10);return;}if(R.u>o.len)let_(p,o.dir*1.3,1,26);return;}
  if(R.k==='plunger'){const h=inp.jump||inp.d;if(h&&(R.held||inp.jumpPress||inp.d)){R.held=true;o.pull=Math.min(1,o.pull+.022);if(R.t%7===0&&o.pull<1)w.ev.push({k:'rev',p:i});}p.x=o.x;p.y=o.y+o.pull*22-C.hrRoll;const auto=!R.held&&R.t>70;if(auto)o.pull=Math.min(.8,o.pull+.03);
   if(R.held&&!h||auto&&o.pull>=.8||R.t>420){const v=8.5+10*o.pull;o.kick=10;o.who=null;o.pull=0;const c=o.dir==='up'?[0,-1]:[o.dir==='ur'?.72:-.72,-.72];w.ev.push({k:'spring',p:i});p.y=o.y-C.hrRoll-4;let_(p,c[0]*v,c[1]*v,20);}return;}
  if(R.k==='wheel'){R.a+=o.sp;const d=o.r+13;p.x=o.x+Math.cos(R.a)*d;p.y=o.y+Math.sin(R.a)*d;p.ang=0;if(inp.jumpPress){const v=8.6;w.ev.push({k:'jump',p:i});let_(p,Math.cos(R.a)*v-Math.sin(R.a)*o.sp*o.r*.8,Math.sin(R.a)*v+Math.cos(R.a)*o.sp*o.r*.8,26);p.jumping=true;}return;}
  if(R.k==='slots'){p.x+=(o.x-p.x)*.3;p.y+=(o.y-p.y)*.3;const t=R.t,ST=[46,78,112];for(let k=0;k<3;k++){if(t<ST[k])o.reel[k]=(o.reel[k]+(t%2))%REELS.length;else if(t===ST[k]){o.reel[k]=o.stop[k];w.ev.push({k:'reel',p:i});}}
   if(t===126){const a=o.reel.map(q=>REELS[q]),sk=a.filter(q=>q==='skull').length;let n=0;if(a[0]===a[1]&&a[1]===a[2])n=a[0]==='skull'?-1:PAY[a[0]];else if(a[0]===a[1]||a[1]===a[2]||a[0]===a[2])n=sk>1?0:8;else n=a.filter(q=>q==='ring').length?3:1;o.won=80;o.paid=n<0?-20:n;if(n<0){p.rings=Math.max(0,(p.rings|0)-20);w.ev.push({k:'ring-loss',p:i,why:'slots'});}else if(n)gain(p,w,i,n);w.ev.push({k:'slots-win',p:i,n:o.paid,x:o.x,y:o.y});}
   if(t>150){const d=o.out||'up';let_(p,d==='right'?6.5:d==='left'?-6.5:p.facing*1.6,d==='up'?-7:-3.5,40);}}}
 // ---------------- THE HOUSE: hovers over you, spins its own reels, and does what they say. Dice drop where you stand, chips roll along the floor,
 // cards fan out. Then the coin door hangs open and it sinks low: that is when it can be hit. Below half health it does two at a time.
 function houseInit(o){o.maxHp=o.maxHp||HOUSE.hp;o.hp=o.maxHp;o.state='wait';o.t=0;o.k=0;o.inv=0;o.x=o.x||(o.x0+o.x1)/2;o.y=o.gy+HOUSE.hiY;o.vx=0;o.w=76;o.h=88;o.done=false;o.active=false;o.reel=[0,1,2];o.pick=null;o.n=0;o.mx=null;}
 // the machine pays: rings fall out of it when you hit it and while its door hangs open (never leaves you with nothing for long)
 const spill=(w,o,n)=>{for(let k=0;k<n;k++)w.loose.push({x:o.x+(k-1)*14,y:o.y+10,vx:(k-(n-1)/2)*1.6+(o.k%2?.5:-.5),vy:-3.4,t:40,life:300});};
 const ATT=['dice','chips','cards'];
 function houseTouch(o,p,w,i){if(o.done||!o.active||p.dead||o.state==='wreck'||o.state==='flee')return;const b=box(p);if(!hit(b,{x:o.x,y:o.y},HOUSE.w-6,HOUSE.h-8))return;
  if(attacking(p)&&o.inv<=0){o.hp--;o.inv=44;w.ev.push({k:'boss-hit',p:i,x:o.x,y:o.y,hp:o.hp});spill(w,o,3);p.xsp=(p.x<o.x?-1:1)*Math.max(3,Math.abs(p.xsp)*.6);p.gsp=p.xsp;if(!p.ground)p.ysp=p.y<o.y?-5:Math.max(2,p.ysp);if(o.hp<=0){o.state='wreck';o.t=0;p.score=(p.score||0)+1000;w.ev.push({k:'boss-wreck',p:i,x:o.x,y:o.y});}}else if(!attacking(p)&&o.inv<=0)hurt(p,w,i,o.x,'boss');}
 function houseTick(o,w,runners){if(o.maxHp===undefined)houseInit(o);if(o.done)return;if(o.inv>0)o.inv--;const inside=runners.filter(p=>!p.dead&&p.x>o.x0&&p.x<o.x1);
  if(!o.active){if(inside.some(p=>p.x>o.x0+48)){o.active=true;o.state='hover';o.t=o.k=0;w.ev.push({k:'boss-start',x0:o.x0,x1:o.x1,kind:'big'});}return;}
  const flee=o.state==='flee';for(const p of runners){if(p.dead)continue;if(p.x<o.x0+12){p.x=o.x0+12;p.xsp=Math.max(0,p.xsp);p.gsp=Math.max(0,p.gsp);}if(p.x>o.x1-12&&!flee){p.x=o.x1-12;p.xsp=Math.min(0,p.xsp);p.gsp=Math.min(0,p.gsp);}}
  if(!inside.length&&o.state!=='wreck'&&!flee){o.active=false;houseInit(o);w.ev.push({k:'boss-reset'});return;}
  o.t++;o.k++;const p=inside[0]||runners[0],hi=o.gy+HOUSE.hiY,lo=o.gy+HOUSE.loY,mid=(o.x0+o.x1)/2,fast=o.hp<=o.maxHp/2,to=s=>{o.state=s;o.k=0;};
  if(o.state==='wreck'){o.y=Math.min(o.gy-40,o.y+Math.min(3,o.t*.05));if(o.t%6===0)w.ev.push({k:'boss-boom',x:o.x+(Math.random()-.5)*70,y:o.y+(Math.random()-.5)*70});if(o.t%5===0)w.loose.push({x:o.x,y:o.y,vx:(Math.random()-.5)*6,vy:-3-Math.random()*4,t:0,life:200});if(o.t>=150)to('flee'),o.t=0;return;}
  if(flee){o.y-=Math.min(5,1+o.t*.08);o.x+=1+o.t*.03;if(o.t%10===0)w.ev.push({k:'boss-boom',x:o.x,y:o.y+20});if(o.t>=110){o.done=true;o.state='down';o.gone=true;w.ev.push({k:'boss-down',x:mid,y:o.gy-120});}return;}
  const goal=Math.max(o.x0+80,Math.min(o.x1-80,o.state==='hover'||o.state==='reels'?p.x:o.state==='open'?o.x:mid));o.x+=Math.max(-2.4,Math.min(2.4,(goal-o.x)*.035));
  if(o.state==='hover'){o.y+=(hi+Math.sin(o.t*.07)*7-o.y)*.08;if(o.k>=(fast?50:80)){to('reels');const r=(o.n*5+Math.floor(w.frame/7))%3;o.pick=[ATT[r],fast?ATT[(r+1+o.n%2)%3]:null];w.ev.push({k:'slots-spin',x:o.x,y:o.y});}}
  else if(o.state==='reels'){o.y+=(hi-o.y)*.08;for(let k=0;k<3;k++)o.reel[k]=o.k<18+k*13?(o.reel[k]+(o.k&1))%3:ATT.indexOf(o.pick[0]);if([18,31,44].includes(o.k))w.ev.push({k:'reel',x:o.x,y:o.y});if(o.k>=62)to('throw');}
  else if(o.state==='throw'){o.y+=(hi-o.y)*.06;const go=(a,k)=>{if(a==='dice'&&[1,24,47,70].includes(k)){const X=Math.max(o.x0+20,Math.min(o.x1-20,p.x+(k===1?0:(Math.random()-.5)*150)));w.shots.push({x:X,y:o.gy-330,vx:0,vy:1.5,g:.14,r:12,life:240,kind:'dice',bounce:1});w.ev.push({k:'throw',x:X,y:o.y});}
    if(a==='chips'&&(o.hp<=o.maxHp/2?[1,40,79]:[1,46]).includes(k)){const s=p.x<o.x?-1:1;w.shots.push({x:o.x,y:o.y+30,vx:s*2.4,vy:2,g:.2,r:10,life:260,kind:'chip',roll:o.gy});w.ev.push({k:'shoot',x:o.x,y:o.y});}
    if(a==='cards'&&k===14){const a0=Math.atan2(p.y-o.y,p.x-o.x);for(let j=-2;j<=2;j++)w.shots.push({x:o.x,y:o.y,vx:Math.cos(a0+j*.3)*2.7,vy:Math.sin(a0+j*.3)*2.7,g:0,r:7,life:200,kind:'card'});w.ev.push({k:'shoot',x:o.x,y:o.y});}};go(o.pick[0],o.k);if(o.pick[1])go(o.pick[1],o.k-30);if(o.k>=(fast?125:112)){to('open');o.n++;w.ev.push({k:'house-open',x:o.x,y:o.y});}}
  else if(o.state==='open'){o.y+=(lo-o.y)*.09;if(o.k===20)w.ev.push({k:'boss-thud',x:o.x,y:o.gy});if(o.k===34||o.k===64)spill(w,o,1);if(o.k%9===0)w.ev.push({k:'coin-spill',x:o.x,y:o.y+20});if(o.k>=(fast?100:130))to('rise');}
  else{o.y+=(hi-o.y)*.08;if(o.k>=40)to('hover');}}
 // dice bounce once, chips roll along the floor (called from stepShots; true = handled)
 function shot(s,w){if(s.roll!=null){s.x+=s.vx;s.vy+=s.g;s.y+=s.vy;if(s.y>s.roll-s.r){s.y=s.roll-s.r;s.vy=0;}s.a=(s.a||0)+s.vx/s.r;return --s.life<=0;}
  if(s.bounce!=null){s.a=(s.a||0)+.12;s.x+=s.vx;s.y+=s.vy;s.vy+=s.g;if(s.vy>0&&w.T.solid(s.x,s.y+s.r,'a',true)){if(s.bounce-->0){s.vy=-3.2;s.vx=(s.x*7%2<1?-1:1)*1.6;w.ev.push({k:'boss-thud',x:s.x,y:s.y});}else return true;}return --s.life<=0;}return null;}
 // bots: what to press while a machine holds you, and in the fight
 function rideBot(p){const R=p.ride;if(!R)return null;const o={l:false,r:true,u:false,d:false,jump:false,jumpPress:false};if(R.k==='flip'&&(R.u>R.o.len*((R.o.dir>0?.4:.62)+(p.frames%5)*.08)))o.jump=o.jumpPress=true;if(R.k==='wheel'&&R.t>8){const a=Math.atan2(Math.sin(R.a),Math.cos(R.a));if(a>-.95&&a<-.45)o.jump=o.jumpPress=true;}if(R.k==='plunger'){const h=R.t>4&&R.t<60;o.jump=h;o.jumpPress=R.t===5;}return o;}
 function houseBot(o,w,p){const i={l:false,r:false,u:false,d:false,jump:false,jumpPress:false};if(!p.ground&&p.ysp<0)i.jump=true;const dx=o.x-p.x,ad=Math.abs(dx);if(o.state==='open'&&o.k>14||o.state==='rise'&&o.y>o.gy-90){if(dx>0)i.r=true;else i.l=true;if(ad<78&&p.ground)i.jump=i.jumpPress=true;return i;}
  let away=0;for(const s of w.shots){const sx=s.x-p.x;if(s.kind==='chip'&&Math.abs(sx)<46&&Math.sign(s.vx)===-Math.sign(sx)&&p.ground)i.jump=i.jumpPress=true;if(s.kind==='dice'&&Math.abs(sx)<34&&s.y<p.y)away=sx>0?-1:1;if(s.kind==='card'&&Math.hypot(sx,s.y-p.y)<54&&p.ground)i.jump=i.jumpPress=true;}
  const side=p.x<(o.x0+o.x1)/2?-1:1,tx=away?p.x+away*60:Math.max(o.x0+40,Math.min(o.x1-40,(o.x0+o.x1)/2+side*130));if(tx>p.x+8)i.r=true;else if(tx<p.x-8)i.l=true;return i;}
 return {init,tick,touch,ride,card,shot,rideBot,houseInit,houseTouch,houseTick,houseBot};}
Object.assign(exports,{make,REELS,PAY,HOUSE});
