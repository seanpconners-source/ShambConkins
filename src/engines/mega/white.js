// Mega Mylo, the very end (stage `white`, sim.make: L.white): you are what is left of Mylo after the last gate. Silent, and far too strong on purpose (owner, Dec 29: "super over
// powered"; Dec 30 after playing it: "guys keep coming from all sides for a while until you eventually punch the ground and they all fly away. Then you start really pounding on the
// vacuum... more clear he's getting stomped... Make the player feel absolutely op as hell!!"): no health, no way to lose. FIRE strikes with the bare paw, as fast as you tap; held FIRE is
// the torn cannon; DASH = he is simply further on and whatever stood between is gone, in every act; JUMP lifts him off the ground like something without weight. Suckulon is a storm of dust
// now (boss 'storm', sheet suck2). w.wh = {act}:
// 1 CROWD everything he ever built comes at once, from both sides and from above (w.foes small ones, w.husks the nine machines and Loki's three giants out of dust: ONE hit each), until they
//   bury him (h.pile) and he punches the ground (h.punch) · 2 BEAT you reach him and beat him across the whole room with five blows, each greater than the last (GREAT, blow()) · 3 BREATH he inhales the
//   world, you walk or dash into it · 4 HAND it comes down and you hold it with one paw · 5 CANNON · 6 END he comes apart.
// w.flung = what flies off, w.fists, w.hand, w.prints (light where he trod), w.blink (where he was a moment ago), w.ask = the one word on the screen, w.beam. b.kx b.sq b.tilt = what a blow does to him.
const S=require('src/engines/mega/sim.js');const {T,ev,clamp}=S;
const REACH=92,NINE=['ocp','mall','grid','cygnus','truckstop','saloon','ship','mill','core','gvac','gwash','gblow'],WIDE={gvac:52,gwash:52,gblow:62,ocp:27,mall:21,grid:22,cygnus:18,truckstop:43,saloon:12,ship:22,mill:13,core:46};
const GROUND=['vacling','roomba','sock','walker','bunny','mailbot','crawler','gunner','roomba','hopper','cowbot','tracker','catcher','vacling','shield','frame','kart','cabinet'],AIR=['drone','bomber','squeaky','hornet','glassbat','ghostbit','drone'];
const CROWD=1,BEAT=2,BREATH=3,HAND=4,CANNON=5,END=6,LEAST=1500/* steps the crowd keeps coming at least */;
// BEAT: five great blows and no more (owner, Jan 1, 2027: "less hits are more impactful. just like the earlier powered up blasts... instead of a rapid barage, just like increasingly powerfull hits"): each one is
// drawn back longer, throws him further and takes more of him than the one before; then he reels, and Mylo walks up to him again. A tap while he reels is kept, and FIRE alone is enough: he goes there by himself
const GREAT={wind:[7,9,12,15,20],kick:[6.4,7.6,9,10.6,13],shake:[22,27,33,40,50],take:[5,6.5,8,9.5,11],rest:[44,48,52,58,0],low:24},BLOWS=GREAT.take.length;
function init(w){const L=w.L,F=L.F;w.wh={act:1,t:0,n:0,blows:0};w.fists=[];w.husks=[];w.flung=[];w.prints=[];w.blink=null;w.hand=null;w.beam=null;w.ask=null;w.dark=.35;const p=w.p;Object.assign(p,{x:L.x0+330,y:F,st:'play',dir:1,hp:99,max:99,sk:null,ch:0,stag:0,wx:0,fl:0});
 w.boss={k:'storm',L:L.x0,R:L.x1,F,x:p.x+210,y:F+4,w:110,h:96,dir:-1,hp:100,max:100,st:'storm',tt:0,t:0,pose:'idle',flash:0,kx:0,sq:0,tilt:0};w.bossOn=true;}
const say=(w,s)=>ev(w,'say',w.boss.x,w.boss.y-90,s);
const next=w=>{const h=w.wh;h.act++;h.t=0;w.fists.length=0;w.husks.length=0;w.foes.length=0;w.ask=null;ev(w,'act',w.boss.x,w.boss.F,h.act);};
const wound=(w,n,min)=>{const b=w.boss;b.hp=Math.max(min,b.hp-n);b.flash=11;b.hurtT=26;w.shake=Math.max(w.shake,9);ev(w,'stormhit',b.x,b.F-46);};
// a small one is struck: it flies, turning over and over, away from him
function fling(w,f,d,k=1){f.dead=true;const r=w.rand();w.flung.push({k:f.k,x:f.x,y:f.y,fr:f.fr||0,dir:f.dir,vx:(d||(f.x<w.p.x?-1:1))*(3.4+r*5)*k,vy:-(2+w.rand()*5.4)*k,rot:0,vr:(w.rand()-.5)*.7,t:0,z:w.rand()<.07*k?1:0});ev(w,'fling',f.x,f.y-12,k);}
function shatter(w,f,struck){f.dead=1;ev(w,'shatter',f.x,f.y,struck?1:0);w.shake=Math.max(w.shake,struck?10:5);if(struck)wound(w,2,72);else w.p.stag=16;}
// one of the nine again: one hit
function smash(w,m){m.dead=1;w.wh.n++;ev(w,'smash',m.x,w.L.F-34,m.k,w.wh.n,m.x<w.p.x?-1:1);w.shake=Math.max(w.shake,20);wound(w,m.k[0]==='g'&&m.k!=='grid'?4:1.5,66);}
// one of the five on the storm itself: he is thrown back and folds up round it. w.ev 'blow' carries which one it is (1..5)
function blow(w){const b=w.boss,h=w.wh,n=h.blows++;b.hp=Math.max(GREAT.low,b.hp-GREAT.take[n]);b.flash=11+n*2;b.hurtT=GREAT.rest[n]+20;b.kx=GREAT.kick[n];b.sq=1+n*.16;b.tilt=.2+n*.045;h.rest=GREAT.rest[n];h.want=0;h.fly=n+1;w.shake=Math.max(w.shake,GREAT.shake[n]);ev(w,'blow',b.x-54,b.F-46,n+1,h.blows);}
function hero(w,q){const p=w.p,h=w.wh,F=w.L.F,b=w.boss;p.anim+=Math.abs(p.wx);if(p.stag>0)p.stag--;if(p.lock>0){p.lock--;q={x:0,y:0};}if(h.act===BEAT)q=beatInput(w,q);
 const busy=p.sk&&p.sk.t<12||p.stag>0||h.held||p.ch>26&&!p.fl,want=busy?0:Math.sign(q.x||0)*(h.act===BREATH?.85:1.3);p.wx+=clamp(want-p.wx,-.12,.12);if(q.x&&!busy)p.dir=q.x>0?1:-1;const x0=p.x,most=Math.min(b.R-20,b.x-58);p.x=clamp(p.x+p.wx,b.L+20,Math.max(x0-4,most));if(p.x===x0)p.wx*=.5;p.vx=p.wx;
 if(p.cd>0)p.cd--;if(w.blink&&++w.blink.t>22)w.blink=null;
 // DASH: in every act, even against his breath. What stood in between is gone; if he stood there, he is rammed
 if(q.slideP&&!p.fl&&!h.held&&!(p.cd>0)&&!w.beam){if(q.x)p.dir=q.x>0?1:-1;const x1=p.x,to=clamp(p.x+p.dir*(h.act===BREATH?74:124),b.L+20,Math.max(p.x,most));p.ch=0;if(Math.abs(to-x1)>8){p.x=to;p.cd=13;p.stag=0;p.sk=null;w.blink={x0:x1,x1:to,d:p.dir,t:0};ev(w,'blink',to,F-24,x1);const A=Math.min(x1,to)-24,B=Math.max(x1,to)+24;for(const m of w.husks)if(!m.dead&&m.x>A-WIDE[m.k]&&m.x<B+WIDE[m.k])smash(w,m);for(const f of w.fists)if(f.x>A&&f.x<B)shatter(w,f,1);for(const f of w.foes)if(f.x>A&&f.x<B&&f.y>F-90)fling(w,f,p.dir,1.2);}
  if(p.dir>0&&b.x-p.x<68&&Math.abs(to-x1)>8)h.ram=1;}
 // a step is a step: light stays where he trod
 if(!p.fl&&Math.abs(p.wx)>.2){const k=Math.floor(p.anim/22);if(k!==p.foot){p.foot=k;w.prints.push({x:p.x+p.dir*8,t:0});if(w.prints.length>16)w.prints.shift();ev(w,'tread',p.x,F);w.shake=Math.max(w.shake,2);}}
 for(const s of w.prints)s.t++;
 if(q.jumpP&&!p.fl&&!busy){p.fl=1;p.vy=-2.9;ev(w,'lift',p.x,F);}if(p.fl){p.vy+=p.vy>0?.1:.05;p.y+=p.vy;if(p.y>=F){p.y=F;p.fl=0;p.land=26;w.shake=14;ev(w,'slam2',p.x,F);for(const f of w.foes)if(Math.abs(f.x-p.x)<170)fling(w,f,0,1.1);for(const m of w.husks)if(!m.dead&&Math.abs(m.x-p.x)<110)smash(w,m);for(const f of w.fists)if(Math.abs(f.x-p.x)<90)shatter(w,f,1);if(h.act===BEAT&&b.x-p.x<130)h.ram=1;}}if(p.land>0)p.land--;
 if(h.held)return;
 // the paw: the next blow may start as soon as this one has landed
 if(q.fireP&&(!p.sk||p.sk.t>9)&&!p.fl&&!w.beam){p.n=(p.n||0)+1;if(q.x)p.dir=q.x>0?1:-1;/* one of the five is drawn back first, longer every time */const back=h.act===BEAT?GREAT.wind[h.blows]:0;p.sk={t:-back,n:p.n%2,hit:0};if(back)ev(w,'wdraw',p.x+p.dir*16,p.y-28,h.blows+1);else{if(!(b.x-p.x<64&&p.dir>0))p.wx=p.dir*1.6;ev(w,'wswing',p.x+p.dir*20,p.y-26);}}
 if(p.sk){p.sk.t++;if(!p.sk.t){p.wx=p.dir*(1.6+h.blows*.5);ev(w,'wswing',p.x+p.dir*20,p.y-26,h.blows+1);}if(p.sk.t>22){if(h.act===BEAT&&!p.sk.hit)h.want=1;p.sk=null;}}
 if(q.fire)p.ch++;else{if(p.ch>44&&!w.beam){w.beam={t:0,d:p.dir};p.sk=null;ev(w,'wbeam',p.x+p.dir*34,p.y-30);w.shake=18;}p.ch=0;}if(p.ch===45)ev(w,'charge',p.x,p.y,2);
 if(w.beam&&++w.beam.t>46)w.beam=null;}
const reach=(w,x)=>{const p=w.p;return p.sk&&p.sk.t>=3&&p.sk.t<=15&&(x-p.x)*p.dir>-14&&(x-p.x)*p.dir<REACH;};
const beamed=(w,x)=>w.beam&&w.beam.t>3&&w.beam.t<40&&(x-w.p.x)*w.beam.d>0;
const add=(w,k,x,y,dir,o={})=>w.foes.push({k,x,y,w:20,h:20,dir,fr:0,t:Math.floor(w.rand()*40),flash:0,vx:0,vy:0,hp:1,sp:1.5+w.rand()*1.3,...o});
// ---- 1: from both sides and from above, more and more of them
function crowd(w){const p=w.p,b=w.boss,h=w.wh,F=b.F,L=w.L;b.pose=b.hurtT?'hurt':b.fistT>0?'fist':'idle';if(b.fistT>0)b.fistT--;
 const px=clamp(p.x,L.x0+210,b.R-270);if(!h.punch)b.x+=(Math.max(p.x+150,px+225)-b.x)*.03;if(h.t===46)say(w,'STAY BACK');
 if(!h.pile){const i=h.i||0,big=i>8,most=13+Math.min(20,h.t/50),gap=Math.max(7,21-h.t/70);
  if(h.t>50&&h.t%Math.floor(gap)===0&&w.foes.length<most){h.s=-(h.s||1);const x=h.s<0?p.x-215-w.rand()*30:p.x+215+w.rand()*30;add(w,GROUND[Math.floor(w.rand()*GROUND.length)],x,F,-h.s);}
  if(h.t>260&&h.t%64===0&&w.foes.length<most+4)for(let n=0;n<3;n++)add(w,AIR[Math.floor(w.rand()*AIR.length)],p.x-90+n*90+(w.rand()-.5)*50,F-215-n*24,n===2?-1:1,{air:1});
  if(i<12&&h.t>90&&(h.gap=(h.gap??0)-1)<=0&&w.husks.filter(m=>!m.dead).length<(i<3?1:2)){h.i=i+1;h.gap=i>7?84:i<4?92:70;const d=i%2?-1:1;w.husks.push({k:NINE[i],x:p.x+d*(big?200:176),y:F,t:0,dir:-d,big});ev(w,'husk',p.x+d*170,F-30,NINE[i]);b.fistT=30;}
  if(h.t%210===190&&i>2){w.fists.push({x:b.x-60,y:F-26,vx:-3.8,t:0});ev(w,'launch',b.x-50,F-26);b.fistT=24;}
  if(i>=12&&!w.husks.some(m=>!m.dead)&&h.t>LEAST){h.pile=1;h.held='pile';p.wx=0;p.ch=0;p.sk=null;w.beam=null;w.fists.length=0;say(w,'BURY HIM');ev(w,'pile',p.x,F);}}
 else if(!h.punch){/* they bury him, and shove him clear of the edge (on a phone held sideways the stick lies over it) */h.pile++;if(p.x<140&&h.pile<90){const d=Math.min(1.5,140-p.x);p.x+=d;for(const f of w.foes)if(f.pile)f.tx+=d;}p.fl=0;p.y=F;w.dark=Math.min(.95,w.dark+.008);if(h.pile<112&&h.pile%2===0){const n=h.pile/2,s=n%2?1:-1,row=Math.floor(n/9),tx=p.x+((n*37)%(100-row*13))-(50-row*6.5),ty=F-row*13;add(w,n%5===4?AIR[n%7]:GROUND[(n*5)%GROUND.length],p.x+s*(200+n%4*16),n%5===4?F-190:F,-s,{pile:1,tx,ty,q:n});}
  if(h.pile>96)w.shake=Math.max(w.shake,Math.min(12,(h.pile-90)/16));if(h.pile===130)w.ask='FIRE';if(h.pile>130&&(w.fp||h.pile>330)){h.punch=1;w.ask=null;p.land=0;ev(w,'groundpunch',p.x,F);w.shake=46;w.dark=.3;for(const f of w.foes)fling(w,f,0,1.7);for(const d of [-1,1])for(const [n,x] of [[0,120],[1,185]])ev(w,'smash',p.x+d*x,F-34,NINE[(n*3+(d>0?5:0))%9],0,d);b.kx=11;b.sq=1;b.tilt=.3;wound(w,8,64);}}
 else{h.punch++;b.pose='hurt';if(h.punch>86){h.held=0;p.lock=0;next(w);}}}
// ---- 2: nobody left between you and him
function beat(w){const p=w.p,b=w.boss,h=w.wh;b.pose=b.hurtT||h.t<70?'hurt':'idle';if(!b.hurtT&&b.x<b.R-120)b.x+=.28;/* he backs away */if(h.rest>0)h.rest--;/* the picture stands still for the blow; the moment it moves again, what came loose flies */if(h.fly){ev(w,'blowfly',b.x-50,b.F-46,h.fly);h.fly=0;}
 if(b.x-p.x>235)b.x-=(b.x-p.x-235)*.05;
 if(!h.done&&(p.sk&&!p.sk.hit&&p.sk.t>=3&&p.dir>0&&b.x-p.x<REACH+58||h.ram&&!(h.rest>0)||beamed(w,b.x)&&w.beam.t===10)){if(p.sk)p.sk.hit=1;blow(w);if(h.blows>=BLOWS)h.done=1;}h.ram=0;
 /* somebody who doesn't know: the word, and in the end he does it himself */if(h.rest>0||h.want||p.sk||h.done||h.t<70)h.idle=0;else if(++h.idle===150)w.ask='FIRE';else if(h.idle>300)h.want=1;if(!h.idle)w.ask=null;
 for(const [n,s] of [[2,'GET OFF ME'],[4,'NOOO']])if(h.blows===n&&h.rest===16&&(h.said||0)<n){h.said=n;say(w,s);}
 if(h.done&&++h.done>96)next(w);}
// what the thumb says while he beats him: a tap is one blow, as soon as the other one can take it, and he walks up to him for it
function beatInput(w,q){const p=w.p,b=w.boss,h=w.wh;if(q.fireP)h.want=1;if(h.done){h.want=0;return {...q,fireP:false};}const near=b.x-p.x<REACH+46,go=h.want&&near&&!(h.rest>0)&&!p.sk&&!p.fl&&!w.beam&&!(p.stag>0);if(go){h.want=0;p.dir=1;return {...q,x:0,fireP:true};}return {...q,x:q.x||(h.want&&!near?1:0),fireP:false};}
function storm(w){const p=w.p,b=w.boss,h=w.wh,F=b.F,L=w.L;h.t++;b.t++;b.tt++;if(b.flash>0)b.flash--;if(b.hurtT>0)b.hurtT--;b.y=F+4+Math.sin(b.t*.05)*3;b.pull=0;
 if(b.kx){b.x+=b.kx;b.kx*=.86;if(b.kx<.12)b.kx=0;if(b.x>b.R-80){b.x=b.R-80;if(b.kx>2){b.kx=0;w.shake=20;ev(w,'crash',b.x+40,F-40);}}}b.sq*=.84;b.tilt*=.88;
 const wall=Math.min(p.x+172,b.R-80),go=(x,k=.03)=>{b.x+=(x-b.x)*k;},dist=b.x-p.x;/* he never leaves the picture */
 if(h.act===CROWD)crowd(w);else if(h.act===BEAT)beat(w);
 else if(h.act===BREATH){const hit=(n,m)=>{wound(w,n,m);b.kx=9;b.sq=1;b.tilt=.26;ev(w,'blow',b.x-54,F-44,4,99);next(w);};if(h.t<80){b.pose='hurt';go(wall,.05);h.ram=0;/* with his back to the wall there is no room to walk against it: his howl shoves Mylo back first */if(b.x>=b.R-92&&dist<150){p.x-=1.9;p.stag=2;p.wx=0;p.sk=null;p.ch=0;}}else{go(h.t>1500?Math.min(b.x,p.x+66):wall);b.pose=b.hurtT?'hurt':'inhale';if(dist<76&&(h.near=(h.near||0)+1)>200){hit(60,16);return;}b.pull=-1;if(h.t===84)ev(w,'inhale',b.x,F);if(h.t===130)say(w,'WHY WON’T YOU FALL');if(h.t%90===0)ev(w,'howl',b.x,F);w.shake=Math.max(w.shake,2);
   const near=(reach(w,b.x-58)&&!p.sk.hit)||h.ram||beamed(w,b.x)&&w.beam.t===10&&dist<150;if(near&&h.t>170)hit(60,16);else if(near){/* too early: he breathes on, and the blow lands as soon as it may */if(p.sk)p.sk.hit=1;h.soon=1;}else if(h.soon&&h.t>170&&dist<REACH+58&&!p.sk&&!p.fl)p.sk={t:0,n:p.n%2,hit:0};else if(beamed(w,b.x)&&w.beam.t===10)wound(w,3,18);}h.ram=0;}
 else if(h.act===HAND){b.pose=h.t<60?'hurt':'rage';w.dark=Math.min(1,w.dark+.01);go(wall,.05);if(h.t===80)say(w,'YOU ARE NOBODY’S DOG');
  if(h.t===120){w.hand={x:p.x+6,y:F-330,t:0};h.held='wait';p.wx=0;p.dir=1;p.ch=0;p.sk=null;ev(w,'shadow',p.x,F);}const H=w.hand;if(H){H.t++;p.fl=0;p.y=F;H.x=p.x+8;
   if(h.held==='wait'){H.y=Math.min(F-92,H.y+(H.y<F-150?4.4:.34));if(H.y>F-150)w.ask='FIRE';if((w.ask&&w.fp)||H.t>330||H.y>=F-92){h.held='grab';h.g=0;w.ask=null;H.y=F-70;w.shake=30;ev(w,'caught',p.x,F-60);}}
   else{h.g++;if(h.g===30)say(w,'STOP');if(h.g>64&&h.g%7===0)ev(w,'crack2',H.x+((h.g*31)%50)-25,H.y-20);if(h.g===118){w.hand=null;h.held=0;ev(w,'burst2',p.x+8,F-90);w.shake=30;wound(w,60,7);b.kx=7;b.sq=1;p.lock=20;next(w);}}}}
 else if(h.act===CANNON){w.dark=Math.max(.45,w.dark-.01);b.pose=b.hurtT||h.t<50?'hurt':'inhale';go(Math.min(b.R-90,p.x+168));if(h.t===60)w.ask='HOLD FIRE, THEN LET GO';if(p.ch>44)w.ask='LET GO';if(h.t===200)say(w,'STOP');
  if(beamed(w,b.x)&&w.beam.t>=12||reach(w,b.x-58)&&h.t>60||h.ram&&h.t>60||h.t>1100){w.ask=null;b.hp=0;ev(w,'down',b.x,F-50);next(w);p.lock=1e9;}h.ram=0;}
 else{b.pose='burst';b.x+=.12;if(h.t%6===0)ev(w,'boom',b.x+(w.rand()-.5)*130,F-20-w.rand()*90,1+w.rand());w.shake=Math.max(w.shake,8);if(h.t>120)w.over={won:true,warp:true};}
 for(let i=w.husks.length-1;i>=0;i--){const m=w.husks[i];m.t++;if(m.dead){if(++m.dead>30)w.husks.splice(i,1);continue;}const W=WIDE[m.k],d=m.dir||-1,far=(p.x-m.x)*d;if(m.t>34){m.x+=far>W+20?1.9*d:0;m.near=(m.near||0)+(far<W+30?1:0);if(far<0)m.dir=-d;}if(reach(w,m.x+d*(W-12))||beamed(w,m.x))smash(w,m);else if(m.near===30){ev(w,'shatter',p.x-d*20,F-26,0);w.shake=8;m.near=-40;m.hits=(m.hits||0)+1;if(m.hits>1)smash(w,m);}/* it hits him; nothing happens, and then it breaks on him */}
 for(let i=w.fists.length-1;i>=0;i--){const f=w.fists[i];f.t++;f.x+=f.vx;if(!f.dead){if(reach(w,f.x)||beamed(w,f.x))shatter(w,f,1);else if(Math.abs(f.x-p.x)<24&&p.y>F-34)shatter(w,f,0);}if(f.dead||f.x<b.L-40)w.fists.splice(i,1);}
 for(let i=w.foes.length-1;i>=0;i--){const f=w.foes[i];f.t++;f.fr=Math.floor(f.t/7)%3;
  if(f.pile){const u=clamp((h.pile-f.q*2)/34,0,1);f.x+=(f.tx-f.x)*(.04+u*.12);const up=f.ty-Math.abs(Math.sin(f.t*.2))*3-Math.sin(Math.min(1,u*1.2)*Math.PI)*26;f.y+=(up-f.y)*.2;f.dir=f.x<p.x?1:-1;if(h.punch)w.foes.splice(i,1);continue;}
  if(f.air){f.vy=Math.min(3.2,f.vy+.06);const dx=p.x-f.x,dy=p.y-26-f.y,l=Math.hypot(dx,dy)||1;f.x+=dx/l*f.sp*1.2;f.y=Math.min(F-6,f.y+dy/l*f.sp*1.2);f.dir=dx>0?1:-1;}else{f.dir=f.x<p.x?1:-1;f.x+=f.dir*f.sp;f.y=F-Math.abs(Math.sin(f.t*.13))*(f.k==='bunny'||f.k==='hopper'?16:2);}
  const near=Math.abs(f.x-p.x)<(f.air?26:22)&&Math.abs(f.y-p.y+(f.air?26:0))<44;if(!f.dead&&((reach(w,f.x)&&f.y>F-80)||beamed(w,f.x)))fling(w,f,w.beam?w.beam.d:p.dir,w.beam?1.6:1);else if(!f.dead&&near)fling(w,f,0,.7);/* nobody gets through the light round him */
  if(f.dead)w.foes.splice(i,1);}
 for(let i=w.flung.length-1;i>=0;i--){const f=w.flung[i];f.t++;f.x+=f.vx;f.y+=f.vy;f.vy+=.17;f.rot+=f.vr;if(f.z)f.z*=1.045;if(f.y>F-4&&f.vy>0&&!f.z){f.y=F-4;f.vy*=-.5;f.vx*=.8;}if(f.t>(f.z?52:80))w.flung.splice(i,1);}}
function step(w,q){const p=w.p;w.fp=q.fireP;hero(w,q);storm(w);const h=w.wh;p.pose=h.held==='pile'?(h.punch?'land':'stand'):h.held?(h.held==='grab'?'grab':'reach'):p.fl?'jump':p.land>12?'land':w.beam?'cannon':p.sk?(p.sk.n?'strike1':'strike2'):p.ch>26?'cannon':p.stag>0?'stand':Math.abs(p.wx)>.12?'walk'+(1+Math.floor(p.anim/11)%4):'idle';}
// tests and the autopilot: turns to whoever is nearest, strikes, goes after him, and in the end uses the cannon
const bot=w=>{const h=w.wh,b=w.boss,p=w.p,L=[...w.foes.filter(f=>!f.pile).map(f=>[f.x,24]),...w.husks.filter(m=>!m.dead).map(m=>[m.x,WIDE[m.k]]),...w.fists.map(f=>[f.x,10])].sort((A,B)=>Math.abs(A[0]-p.x)-A[1]-Math.abs(B[0]-p.x)+B[1]),n=L[0],hit=n&&Math.abs(n[0]-p.x)<REACH+n[1]-20;
 if(h.act===CROWD)return {x:n&&hit?Math.sign(n[0]-p.x):0,y:0,jumpP:w.t%400===399,fire:false,slideP:w.t%130===129,fireP:h.pile>150?w.t%20===0:!!hit&&w.t%14===0};
 return {x:h.act===CANNON?0:1,y:0,jumpP:false,slideP:false,fire:h.act===CANNON&&w.t%80<60,fireP:h.held==='wait'?w.t%30===0:h.act===CANNON?w.t%80===0:b.x-p.x<REACH+60&&w.t%12===0};};
Object.assign(exports,{init,step,bot,BLOWS,GREAT});
