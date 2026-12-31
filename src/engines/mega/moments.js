// Mega Mylo: THE BIG MOMENTS, one in each of the nine worlds (owner, Dec 30, about the hornet and the hose of the first level: "Can we make cool cinematic things like this in the other stages. Look at
// megaman x games"). Pure rules, no drawing (momentsLook.js) and no words (megaVoice.js SHOUT, megaShamb.js onEv 'moment'). A thing {k:'moment', m, st, t, x, y, F}; build.js lays the room for each.
//   plunge  ocp        the lift goes up, the cable snaps, and it falls ninety floors: stand on the side without the laser
//   wheel   mall       the prize wheel breaks off and rolls after you; where the road ends you lie down in a gap, and it breaks the wall for you
//   cycle   grid       a light bike that can't stop: jump, duck, and off the broken bridge
//   breach  cygnus     the hull tears open: between the gusts from block to block, then the bulkhead slams
//   convoy  truckstop  five trucks at full speed, the Goblin rams the one you stand on: on to the next before it burns
//   duel    saloon     wait for the bell; and then the tower comes down
//   airlock ship       blown out into space: no weight, little air, find the hatch
//   tanker  mill       a tank of frost bursts over the molten steel: run over it while it holds
//   hunter  core       a machine with a searchlight hunts you from cover to cover, until you find its engine
// Those whose picture isn't painted yet (NEEDS) are left out of the stage by build.js, the old piece stands there instead.
const S=require('src/engines/mega/sim.js');const {T,ev,clamp,hurt,boom}=S;const sgn=v=>v<0?-1:1;
const NEEDS={wheel:'wheel',cycle:'bike',tanker:'tanker',hunter:'foe-hunter',tower:'tower'};
const say=(w,q,n,x=q.x,y=q.F)=>ev(w,'moment',x,y,q.m,n);
const start=(w,q,x,far=1e9)=>!q.got&&w.p.x>x&&w.p.x<x+far&&w.p.st==='play'&&w.p.ground&&!w.boss;
const clear=(w,c0,c1,r0,r1,k=' ')=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(r>=0&&r<w.H&&c>=0&&c<w.W)w.T[r][c]=k;w.bx=null;ev(w,'tiles',c0*T,r0*T,c1,r1);};
const spawn=(w,k,x,y,o={})=>{const f=require('src/engines/mega/foes.js').spawn(w,k,x,y,{now:1,high:1,...o});w.foes.push(f);return f;};
const ride=(w,l,vx,vy)=>{const p=w.p,on=p.stand?.q===l&&p.ground;l.x+=vx;l.y+=vy;l.dx=vx;l.dy=vy;if(on&&vy)p.y+=vy;w.bx=null;return on;};
const M={
 plunge(w,q){const p=w.p,l=q.l||(q.l=w.things.find(t=>t.id==='plunge')),on=p.stand?.q===l&&p.ground;l.dx=l.dy=0;
  if(!q.st){if(on&&p.x>q.x+34&&p.x<q.x+q.w-34){if((q.wt=(q.wt||0)+1)>16){q.st=1;q.t=0;say(w,q,'up',p.x);}}else q.wt=0;return;}
  if(q.st===1){if(q.t<62)ride(w,l,0,-.95*Math.min(1,q.t/14));else if(q.t===62){say(w,q,'snap',q.x+q.w/2,l.y);w.shake=14;}else if(q.t<104){l.dx=0;if(q.t%9===0)w.shake=5;}else{q.st=2;q.t=0;q.v=0;say(w,q,'fall',p.x,p.y);w.foes.length=w.bad.length=0;}w.stick=q.t<62?0:1;return;}
  if(q.st===2){const left=q.y1-l.y;q.v=left<150?Math.max(2.3,q.v-.07):Math.min(4.2,q.v+.09);if(left<150&&!q.br){q.br=1;say(w,q,'brake',q.x+q.w/2,l.y);}ride(w,l,0,Math.min(q.v,left));w.stick=1;w.lookY=Math.min(46,(w.lookY||0)+1.4);if(q.t%7===0)ev(w,'spark',q.t%14?q.x+6:q.x+q.w-6,l.y,q.br?6:2);
   /* who jumps stays with it; the next laser on its way up: which side */if(!p.ground&&p.vy<q.v-3.2)p.vy=q.v-3.2;const nx=q.b.find(b=>b.y>p.y-4);w.side=nx&&nx.y-p.y<330?{x0:nx.x0,x1:nx.x1,u:1-(nx.y-p.y)/330}:null;
   for(const b of q.b)if(p.y>b.y-3&&p.y-21<b.y+4&&p.x>b.x0-4&&p.x<b.x1+4)hurt(w,5,null,'laser');
   if(l.y>=q.y1-.5){q.st=3;q.t=0;q.got=1;l.dy=0;w.side=null;w.shake=26;p.ground=false;p.vy=-3.4;for(const d of [-46,0,46])boom(w,q.x+q.w/2+d,q.y1-6,1.6);say(w,q,'crash',q.x+q.w/2,q.y1);S.drop(w,'hp-big',q.x+q.w/2,q.y1-30);}return;}
  if(w.lookY>0){w.lookY=Math.max(0,w.lookY-1);if(!w.lookY)w.stick=0;}},
 wheel(w,q){const p=w.p,R=q.R;
  if(!q.st){q.wx=q.x+20;q.wy=q.F-122;if(start(w,q,q.x+92,300)){q.st=1;q.t=0;say(w,q,'creak',q.wx,q.wy);w.foes.length=0;}return;}
  if(q.st===1){q.rot=(q.rot||0)+Math.sin(q.t*.5)*.012;if(q.t===46){say(w,q,'loose',q.wx,q.wy);q.vy=0;w.shake=8;}if(q.t>46){q.vy+=.34;q.wy+=q.vy;if(q.wy>=q.F-R){q.wy=q.F-R;q.st=2;q.t=0;q.vy=-2.4;w.shake=20;say(w,q,'roll',q.wx,q.F);}}return;}
  w.lead=q.st>=1&&q.st<3?Math.max(-44,(w.lead||0)-1):Math.min(0,(w.lead||0)+1.5);
  if(q.st===2){const d=p.x-q.wx,v=w.D.chase*(q.t<30?1.1:d>210?2.7:d>130?2.05:d<74?1.4:1.72),sv=(q.v||0)+clamp(v-(q.v||0),-.05,.05);q.v=sv;q.wx+=sv;q.rot+=sv/R;/* what lies under it lifts it, a gap doesn't stop it */let top=1e9;for(const k of [-.55,0,.55]){const c=Math.floor((q.wx+R*k)/T);for(let r=Math.round(q.F/T)-4;r<=Math.round(q.F/T);r++)if(S.solidT(w,c,r)){top=Math.min(top,r*T+(k?R*.16:0));break;}}
   q.vy+=.3;q.wy+=q.vy;if(top<1e9&&q.wy+R>top){if(q.vy>1.6){w.shake=Math.max(w.shake,Math.min(12,q.vy*3));ev(w,'slam',q.wx,top);}q.wy=top-R;q.vy=q.vy>2.6?-q.vy*.42:-.2;}if(top===1e9&&q.wy>q.F-R+8)q.wy=q.F-R+8;
   for(const f of w.foes)if(!f.dead&&Math.hypot(f.x-q.wx,f.y-10-q.wy)<R+8){f.dead=true;boom(w,f.x,f.y-10,1);}
   if(!q.near&&d<R+34&&q.t>60){q.near=1;say(w,q,'near',q.wx,q.wy);}const dx=p.x-q.wx,dy=p.y-11-q.wy;if(p.y<q.F+T&&Math.hypot(dx,dy)<R+5&&p.st==='play'){if(hurt(w,5,q.wx,'wheel')||p.inv>0){p.vx=3.6;p.vy=-4.4;p.ground=false;p.x=Math.max(p.x,q.wx+R*.8);}}
   if(q.wx+R>q.x1){clear(w,q.c1,q.c1+q.cw-1,Math.round(q.F/T)-q.ch,Math.round(q.F/T)-1);q.st=3;q.t=0;q.got=1;w.shake=26;boom(w,q.x1+10,q.F-40,2.6);boom(w,q.x1+20,q.F-14,1.8);say(w,q,'smash',q.x1,q.F-30);}return;}
  if(q.st===3){q.v*=.985;q.wx+=q.v;q.rot+=q.v/R;q.wy+=(q.F-R-q.wy)*.2;if(q.t%12===0)boom(w,q.wx+(w.rand()-.5)*40,q.wy+(w.rand()-.5)*40,.8);if(q.t===58){boom(w,q.wx,q.wy,3);w.shake=20;say(w,q,'done',q.wx,q.wy);for(const d of [-22,0,22])S.drop(w,d?'bolt':'hp-big',q.wx+d,q.F-30);q.st=4;}}},
 cycle(w,q){const p=w.p;if(!q.st){if(!q.seen&&p.x>q.x-80&&p.ground){q.seen=1;say(w,q,'see',p.x);}if(!q.got&&Math.abs(p.x-q.x)<12&&Math.abs(p.y-q.F)<10&&p.ground&&p.st==='play'){q.st=1;q.t=0;q.got=1;p.mode='bike';p.vx=0;p.dir=1;p.lad=false;p.sl=p.ads=0;p.x=q.x;w.bike=q;say(w,q,'on',p.x);}return;}
  if(q.st===1){w.lead=Math.min(56,(w.lead||0)+1);if(q.t===150)say(w,q,'fast',p.x);if(q.t%7===0&&p.ground)ev(w,'skid',p.x-14,p.y);for(const k of q.karts||[])if(!k.d&&k.x-p.x<230){k.d=1;const f=spawn(w,'kart',k.x,q.F);f.dir=-1;f.st='go';f.hp=1;/* one good shot throws it off the road */}
   if(!q.warned&&p.x>q.x1-190){q.warned=1;say(w,q,'bridge',p.x);}if(p.x>=q.x1&&p.y<q.F+6){q.st=2;q.t=0;p.ground=false;p.vy=-7.3;p.y-=2;say(w,q,'jump',p.x);}if(p.st!=='play'){q.st=3;w.bike=null;}return;}
  if(q.st===2){if(q.t===20)q.by=p.y;if(q.t>20&&!q.off){q.off=1;q.bx=p.x;q.bv=2.2;q.bvy=p.vy+.4;p.mode=0;p.dj=true;p.vx=3.3;w.bike=null;}if(q.off){q.bx+=q.bv;q.bvy+=.26;q.by+=q.bvy;if(!q.boomed&&(q.by>q.F+30||q.t>70)){q.boomed=1;boom(w,q.bx,Math.min(q.by,q.F+30),2.8);w.shake=18;say(w,q,'done',q.bx,q.F);}}if(q.off&&!p.ground)p.vx=Math.max(p.vx,3);if(q.t>50&&(p.ground||q.t>120)){q.st=3;w.lead=0;}return;}
  if(w.lead>0)w.lead=Math.max(0,w.lead-2);},
 breach(w,q){const p=w.p;if(!q.st){if(start(w,q,q.x+70,200)){q.st=1;q.t=0;w.foes.length=0;w.shake=22;boom(w,q.x+6,q.F-40,2.6);say(w,q,'tear',q.x,q.F-40);}return;}
  if(q.st===1){const k=q.t%186,g=k<84?.12:k<110?.12+(k-84)/26*.4:k<174?1:1-(k-174)/12*.88;w.wind=-2.35*g*w.D.chase;w.gust=g;if(k===84)say(w,q,'gust',p.x,p.y);if(k===110&&q.t>200&&!q.said){q.said=1;say(w,q,'hold',p.x,p.y);}if(g>.9&&q.t%5===0)w.shake=Math.max(w.shake,2);
   if(g>.9&&q.t%24===0)require('src/engines/mega/foes.js').bad(w,'junk',p.x+190,q.F-32-w.rand()*52,-4.6,0,{r:5,d:2,life:120,ghost:true});for(const f of w.foes)f.x+=w.wind;
   if(p.x<q.x+22&&p.st==='play'){hurt(w,6,q.x-30,'void');p.vx=4;p.vy=-4;p.kt=14;p.ground=false;p.x=q.x+26;}
   if(p.x>q.x1){q.st=2;q.t=0;q.got=1;w.wind=0;w.gust=0;const c=Math.round(q.x1/T)-2,r=Math.round(q.F/T);p.x=Math.max(p.x,(c+1)*T+12);clear(w,c,c,r-q.h,r-1,'#');w.shake=20;w.bad.length=0;say(w,q,'shut',q.x1-24,q.F-30);}return;}},
 convoy(w,q){const p=w.p,L=q.L||(q.L=w.things.filter(t=>t.id==='convoy')),v=q.v||0,on=L.find(t=>!t.gone&&p.stand?.q===t&&p.ground);for(const t of L)t.dx=t.dy=0;
  if(!q.st){if(on){q.st=1;q.t=0;q.last=on;q.gx=on.x-330;say(w,q,'go',p.x);w.foes.length=0;}return;}
  w.lead=q.st<3?Math.max(-64,(w.lead||0)-1.2):Math.min(0,(w.lead||0)+2);/* look back at what is coming */
  if(q.st<3){q.v=Math.min(2.4,v+.03);const end=L[L.length-1],stop=end.x+end.w+q.v>=q.x1;if(stop&&q.st===1){q.st=2;q.t=0;q.v=0;say(w,q,'there',p.x);}for(const [i,t] of L.entries())if(!t.gone){const sw=q.st===1?Math.sin(q.t*.021+i*1.9)*.32:0;ride(w,t,stop?0:q.v+sw*(i<L.length-1?1:0),0);}
   if(on)q.last=on;/* the Goblin hangs behind the truck he stands on, comes, and rams it */const l=q.last,i=L.indexOf(l),to=l.x-(l.burn?46:80)+Math.sin(q.t*.05)*8;q.gx+=clamp(to-q.gx,-2,q.t<60?3.4:4.6);
   if(on&&!on.burn&&i<L.length-1&&q.st===1){on.wt=(on.wt||0)+1;if(on.wt===62){say(w,q,'horn',q.gx);}if(on.wt>84){on.burn=1;q.gx=on.x-46;w.shake=16;p.vx+=.6;boom(w,on.x+4,on.y+12,1.6);say(w,q,'ram',on.x,on.y,i);}}
   for(const t of L)if(t.burn&&!t.gone){t.burn++;if(t.burn%10===0)ev(w,'smoke',t.x+w.rand()*t.w,t.y-2);if(t.burn>128/Math.max(1,w.D.chase)){t.gone=1;w.bx=null;for(const d of [.2,.5,.8])boom(w,t.x+t.w*d,t.y+8,2);w.shake=18;say(w,q,'blow',t.x+t.w/2,t.y);if(p.stand?.q===t&&p.ground){hurt(w,5,t.x,'fire');p.vy=-6.4;p.ground=false;}}}
   if(q.t%170===120&&q.st===1&&i<L.length-1)spawn(w,'drone',p.x+190,q.F-58);
   /* the road: it throws you up again onto the next one */if(p.y>q.F+q.deep-6&&p.st==='play'&&p.x<q.x1){hurt(w,4,null,'road');const n=L.find(t=>!t.gone&&t.x+t.w>p.x+6)||end;p.ground=false;p.vy=-8.4;p.kt=30;p.vx=clamp((n.x+n.w*.45-p.x)/44+q.v*.4,-3,5);ev(w,'jet',p.x,p.y);}
   if(p.x>q.x1+26&&p.ground&&q.st===2){q.st=3;q.t=0;q.got=1;}return;}
  if(q.st===3){q.gx+=5;if(q.gx>q.x1-60&&!q.end){q.end=1;for(const d of [-30,0,30])boom(w,q.x1-24+d,q.F+10,2.6);w.shake=26;say(w,q,'done',q.x1-20,q.F);for(const t of L)t.gone=1;w.bx=null;q.st=4;}}},
 duel(w,q){const p=w.p,F=q.F;
  if(!q.st){if(start(w,q,q.x+58,120)){q.st=1;q.t=0;q.n=0;w.hold={L:q.x,R:q.x1,F,x:q.x1-60};w.foes.length=w.bad.length=0;p.mode='duel';p.vx=0;p.dir=1;q.gx=q.x1+30;say(w,q,'enter',p.x);q.at=150+Math.floor(w.rand()*150);}return;}
  if(q.st===1){p.x+=(q.x+64-p.x)*.06;q.gx+=(q.x1-52-q.gx)*.04;w.cine={x:(q.x+q.x1)/2-8,y:F-34,k:1.08,span:q.x1-q.x+34,bars:Math.min(1,q.t/40),pad:'fire'};q.pose=q.t<70?'idle':'aim';if(q.t===q.at-40)say(w,q,'wind',p.x);
   if(q.pull&&q.t<q.at){/* too early */q.pull=0;q.st=2;q.t=0;q.how='early';}else if(q.t===q.at){say(w,q,'bell',(q.x+q.x1)/2,F-60);q.pull=0;}else if(q.t>q.at){const win=w.D.slow?46:w.D.fast?20:30;if(q.pull){q.st=2;q.t=0;q.how='won';}else if(q.t>q.at+win){q.st=2;q.t=0;q.how='late';}}return;}
  if(q.st===2){if(q.how==='won'){if(q.t===1){say(w,q,'won',p.x);w.shots.push({k:'buster',lv:2,x:p.x+16,y:p.y-14,vx:9,vy:0,w:16,h:14,d:0,t:0,life:60,dir:1,ghost:1});p.shootT=30;w.shake=8;}if(q.t===10){q.pose='hit';boom(w,q.gx,F-18,1.4);}if(q.t>10&&q.t<52)q.gx+=.5;if(q.t===52){boom(w,q.gx,F-16,2.2);q.dead=1;S.drop(w,'hp-big',q.gx-10,F-26);S.drop(w,'en-big',q.gx+10,F-26);}if(q.t===78){p.mode=0;w.hold=null;w.cine=null;if(q.tower){q.st=3;q.t=0;q.a=0;q.av=0;say(w,q,'tower',q.x,F);}else{q.st=5;q.got=1;}}}
   else{if(q.t===6){say(w,q,q.how,q.gx);q.pose='shoot';p.mode=0;hurt(w,5,q.gx,'bullet');p.vx=-1;p.mode='duel';}if(q.t===70){q.n++;q.st=1;q.t=60;q.at=170+Math.floor(w.rand()*150);q.pose='aim';p.hurt=0;q.pull=0;if(p.st!=='play'){q.st=5;p.mode=0;}}}return;}
  if(q.st===3){/* the bell tower behind you: it leans, it falls to the right */w.cine={x:clamp(p.x-26,q.x+40,q.x1),y:F-58,k:.86,span:150,bars:Math.max(0,.6-q.t/60),pad:'all'};if(q.t>34){q.av+=.00058+q.a*.0021;q.a=Math.min(1,q.a+q.av);}if(q.t%8===0)w.shake=Math.max(w.shake,3+q.a*6);if(q.a>=1){q.st=4;q.t=0;q.got=1;w.shake=28;w.cine=null;for(let i=0;i<5;i++)boom(w,q.x+36+i*q.len/5,F-8,1.8);say(w,q,'down',q.x+q.len/2,F);if(p.x<q.x+q.len+24&&p.y>F-60)hurt(w,8,q.x,'tower');}}},
 airlock(w,q){const p=w.p;if(!q.st){if(start(w,q,q.x+76,200)){q.st=1;q.t=0;w.foes.length=0;const r=Math.round(q.F/T);clear(w,q.c0,q.c0,r-q.h,r-1,'#');say(w,q,'alarm',q.x,q.F-30);}return;}
  if(q.st===1){if(q.t%22===0)w.shake=3;if(q.t===96){const r=Math.round(q.F/T);clear(w,q.c1,q.c1+1,r-q.h,r-1);q.st=2;q.t=0;w.shake=24;boom(w,q.c1*T+16,q.F-30,2.4);p.mode='float';p.vx=5;p.vy=-1.4;p.ground=false;p.lad=false;p.sl=p.ads=0;q.air=1;w.out=1;say(w,q,'out',p.x,p.y);}return;}
  if(q.st===2){q.air=Math.max(0,q.air-1/(60*(w.D.slow?30:w.D.fast?17:22)));w.air=q.air;if(q.t<60)p.vx=Math.max(p.vx,2.2);if(q.t===130)say(w,q,'air',p.x,p.y);if(!q.air&&q.t%50===0){hurt(w,3,null,'air');p.inv=Math.min(p.inv,40);}
   p.y=clamp(p.y,q.top+26,q.bot-4);if(p.x>q.x1+14&&p.y>q.F2-q.h*T&&p.y<=q.F2+4){q.st=3;q.t=0;q.got=1;p.mode=0;w.air=null;w.out=0;p.x=Math.max(p.x,q.x1+30);p.vx=0;p.vy=0;const r=Math.round(q.F2/T),c=Math.round(q.x1/T);clear(w,c,c,r-q.h,r-1,'#');w.shake=14;w.bad.length=0;say(w,q,'in',p.x,p.y);}if(p.st!=='play'){p.mode=0;w.air=null;}return;}},
 tanker(w,q){const p=w.p;if(!q.st){if(start(w,q,q.x+96,160)){q.st=1;q.t=0;q.tx=q.x-190;q.ty=q.F-30;w.foes.length=0;say(w,q,'horn',q.x,q.F-50);}return;}
  const c0=Math.round(q.x0r/T),c1=Math.round(q.x1/T),r=Math.round(q.F/T);
  if(q.st===1){if(q.t===50){w.shake=20;boom(w,q.x+8,q.F-50,2.4);say(w,q,'through',q.x,q.F-50);}if(q.t>40){q.tx+=6.4;q.ty=q.F-30+Math.max(0,(q.tx-(q.x0r-90))*.375);q.rot=(q.ty-q.F+30)*.006;if(Math.abs(p.x-q.tx)<62&&p.y<q.ty-2&&p.st==='play')hurt(w,5,q.tx,'tanker');if(q.tx>=q.x0r-10){q.st=2;q.t=0;w.shake=28;for(const d of [-40,0,40])boom(w,q.tx+d,q.F-14,2.2);say(w,q,'burst',q.tx,q.F);}}return;}
  if(q.st===2){/* the frost runs out over the steel */const f=c0+Math.floor(q.t*.62);for(;(q.fc??c0)<=Math.min(f,c1-1);q.fc=(q.fc??c0)+1)for(let i=0;i<3;i++)if(w.T[r+i]?.[q.fc]==='~')w.T[r+i][q.fc]='I';w.bx=null;if(q.t%6===0)ev(w,'frost',Math.min(f,c1)*T,q.F);if(f>=c1){q.st=3;q.t=0;q.mc=c0;say(w,q,'frozen',p.x,q.F);}return;}
  if(q.st===3){/* and lets go again from the left: never before he has stepped on it, then a little slower than he runs */if(p.x>q.x0r+20)q.go=(q.go||0)+1;if(q.go>50||q.t>420){q.mx=(q.mx??q.x0r)+Math.max(1.12*w.D.chase,(p.x-q.mx)/150);if(q.mc*T<q.mx-10&&q.mc<c1){for(let i=0;i<3;i++)if(w.T[r+i]?.[q.mc]==='I')w.T[r+i][q.mc]='~';ev(w,'melt',(q.mc+.5)*T,q.F);q.mc++;w.bx=null;}}if(p.x>q.x1+8&&p.ground){q.st=4;q.got=1;say(w,q,'done',p.x,q.F);}return;}
  if(q.st===4){if(q.mc<c1&&q.t%2===0){for(let i=0;i<3;i++)if(w.T[r+i]?.[q.mc]==='I')w.T[r+i][q.mc]='~';q.mc++;}}},
 hunter(w,q){const p=w.p;if(!q.st){if(start(w,q,q.x+20,200)){q.st=1;q.t=0;q.hx=p.x+190;q.hy=q.F-118;q.lx=q.hx;q.see=0;w.foes.length=0;say(w,q,'come',q.hx,q.hy);}return;}
  if(q.st===1){/* it drifts over you and its light swings; a roof between you and it = you aren't there */const to=clamp(p.x+Math.sin(q.t*.011)*70,q.x+60,q.x1);q.hx+=clamp(to-q.hx,-1.25,1.25);q.hy=q.F-118+Math.sin(q.t*.04)*4;q.lx=q.hx+Math.sin(q.t*.026)*78;let roof=0;const c=Math.floor(p.x/T);for(let r=Math.floor(p.y/T)-2;r>Math.floor(q.hy/T)+1;r--)if(S.solidT(w,c,r))roof=1;q.roof=roof;const lit=!roof&&Math.abs(p.x-q.lx)<27;q.see=clamp(q.see+(lit?1:-1.4),0,40);if(q.see===24)say(w,q,'seen',p.x,p.y);
   if(q.see>=38){q.see=6;const a=Math.atan2(p.y-10-q.hy,p.x-q.hx);for(const d of [-.13,0,.13])require('src/engines/mega/foes.js').bad(w,'bolt',q.hx,q.hy+8,Math.cos(a+d)*3.4,Math.sin(a+d)*3.4,{r:4,d:4});ev(w,'zapp',q.hx,q.hy);w.shake=6;}
   if(p.x>q.x1+40&&p.ground){q.st=2;q.t=0;w.hold={L:q.x1,R:q.x2,F:q.F,x:q.x2-70};const f=spawn(w,'hunter',q.hx,q.hy);f.H=q;q.f=f;w.bad.length=0;say(w,q,'fight',p.x,p.y);}return;}
  if(q.st===2){const f=q.f;q.hx=f.x;q.hy=f.y-20;w.hold.x=f.x;if(f.st==='open'&&!q.told){q.told=1;say(w,q,'engine',f.x,f.y);}if(f.hp<=0||f.dead){f.dead=true;q.st=3;q.t=0;q.got=1;q.vy=-1;w.hold=null;w.bad.length=0;say(w,q,'hit',q.hx,q.hy);}return;}
  if(q.st===3){q.vy+=.1;q.hy+=q.vy;q.hx+=.7;if(q.t%5===0)boom(w,q.hx+(w.rand()-.5)*70,q.hy+(w.rand()-.5)*30,1);if(q.hy>=q.F-20){q.st=4;w.shake=30;for(const d of [-50,-18,18,50])boom(w,q.hx+d,q.F-12,2.6);say(w,q,'done',q.hx,q.F);for(const d of [-24,0,24])S.drop(w,d?'en-big':'hp-big',clamp(q.hx+d,q.x1+20,q.x2-20),q.F-40);}}}};
const step=(w,q)=>{M[q.m](w,q);if(q.m==='hunter'&&q.st)w.lookUp=q.st===1?Math.max(-46,(w.lookUp||0)-1.5):Math.min(0,(w.lookUp||0)+2);if(q.st>0&&!q.got)w.busy=w.t;/* no sniffing about now (sim.js dogs) */};
// ---- how he moves while something carries him. true = this step was his (sim.js stepHero)
function hero(w,q,g){const p=w.p;
 if(p.mode==='duel'){const d=w.things.find(t=>t.m==='duel'&&(t.st===1||t.st===2));if(q.fireP&&d)d.pull=1;p.vx=0;p.vy=Math.min(6,p.vy+g);const m=S.move(w,p,7,22,0,p.vy,{});if(m.floor){p.ground=true;p.vy=0;}p.pose=p.shootT>0?'shoot':p.hurt>0?'hurt':'idle';return true;}
 if(p.mode==='float'){/* no weight: the stick pushes, nothing brakes, JUMP and DASH are one hard push */const l=Math.hypot(q.x,q.y)||1;if(p.hurt<=0){p.vx+=q.x/l*.075*Math.min(1,l);p.vy+=q.y/l*.075*Math.min(1,l);if(q.x)p.dir=q.x>0?1:-1;}if(p.puff>0)p.puff--;if((q.jumpP||q.slideP)&&!(p.puff>0)){const dx=q.x||q.y?q.x/l:p.dir,dy=q.x||q.y?q.y/l:q.jumpP?-1:0;p.vx+=dx*1.7;p.vy+=dy*1.7;p.puff=34;ev(w,'airdash',p.x,p.y);}
  const s=Math.hypot(p.vx,p.vy);if(s>2.7){p.vx*=.96;p.vy*=.96;}p.vx*=.988;p.vy*=.988;const m=S.move(w,p,7,22,p.vx,p.vy,{thin:false});if(m.side)p.vx*=-.45;if(m.floor||m.ceil)p.vy*=-.45;p.ground=false;p.wall=0;p.anim+=1;p.rot0=(p.rot0||0)+p.vx*.006;p.pose=p.hurt>0?'hurt':p.shootT>0?'jumps':p.puff>18?'dash':'fall';return true;}
 // the light bike: always forward, JUMP, DOWN = flat behind the shield
 if(p.mode==='bike'){const v=3.25;p.vx+=clamp(v-p.vx,-.2,p.hurt>0?.05:.09);p.dir=1;if(p.buf>0&&(p.ground||p.coy>0)){p.vy=-5.5;p.ground=false;p.coy=0;p.buf=0;p.cut=true;ev(w,'jump',p.x,p.y);}if(p.cut&&!q.jump&&p.vy<-1.8){p.vy=-1.8;p.cut=false;}p.sl=q.y>.5||q.dash?2:0;p.vy=Math.min(7,p.vy+g*.98);const was=p.ground,m=S.move(w,p,9,p.sl?12:22,p.vx,p.vy,{});
  if(m.side){/* into a wall: up and over, it costs */if(!hurt(w,3,p.x+20,'wall'))w.shake=Math.max(w.shake,5);p.vy=-5.9;p.y-=2;p.ground=false;p.vx=1.6;p.hurt=0;}else if(m.floor){if(!was&&p.vy>2)ev(w,'land',p.x,p.y);p.ground=true;p.vy=0;p.coy=5;p.stand=m.floor;}else{p.ground=false;p.stand=null;if(p.coy>0)p.coy--;}p.wall=0;p.pose=p.hurt>0?'hurt':p.sl?(p.shootT>0?'dashs':'dash'):p.shootT>0?'jumps':'jump';
  if(p.y>w.H*T+30)S.die(w,'pit');return true;}
 return false;}
Object.assign(exports,{step,hero,NEEDS,M});void sgn;
