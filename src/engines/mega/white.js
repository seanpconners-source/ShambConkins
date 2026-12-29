// Mega Mylo, the very end (stage `white`, sim.make: L.white): you are what is left of Mylo after the last gate. Silent, and far too strong on purpose (owner, Dec 29: "super over
// powered"): no health, no way to lose. FIRE strikes with the bare paw, held FIRE is the torn cannon, DASH = he is simply further on and whatever stood between is gone, JUMP lifts
// him off the ground like something without weight. Suckulon is a storm of dust now (boss 'storm', sheet suck2). w.wh = {act}: 1 he builds the nine machines again, out of dust,
// and Loki's three giants (w.husks): each one takes ONE hit, crowds of small ones fall apart round him; his fists break on you · 2 he inhales the world, you walk into it · 3 the hand comes down and you hold it with one paw · 4 the cannon ·
// 5 he comes apart. w.fists, w.hand, w.prints (light where he trod), w.blink (where he was a moment ago), w.ask = the one word on the screen, w.beam.
const S=require('src/engines/mega/sim.js');const {T,ev,clamp}=S;
const REACH=92,NINE=['ocp','mall','grid','cygnus','truckstop','saloon','ship','mill','core','gvac','gwash','gblow'],WIDE={gvac:52,gwash:52,gblow:62,ocp:27,mall:21,grid:22,cygnus:18,truckstop:43,saloon:12,ship:22,mill:13,core:46};
function init(w){const L=w.L,F=L.F;w.wh={act:1,t:0};w.fists=[];w.husks=[];w.prints=[];w.blink=null;w.hand=null;w.beam=null;w.ask=null;w.dark=.35;const p=w.p;Object.assign(p,{x:L.x0+90,y:F,st:'play',dir:1,hp:99,max:99,sk:null,ch:0,stag:0,wx:0,fl:0});
 w.boss={k:'storm',L:L.x0,R:L.x1,F,x:p.x+190,y:F+4,w:110,h:96,dir:-1,hp:100,max:100,st:'storm',tt:0,t:0,pose:'idle',flash:0};w.bossOn=true;}
const say=(w,s)=>ev(w,'say',w.boss.x,w.boss.y-90,s);
const next=w=>{const h=w.wh;h.act++;h.t=0;w.fists.length=0;w.husks.length=0;w.foes.length=0;ev(w,'act',w.boss.x,w.boss.F,h.act);};
const wound=(w,n,min)=>{const b=w.boss;b.hp=Math.max(min,b.hp-n);b.flash=8;b.hurtT=26;w.shake=Math.max(w.shake,9);ev(w,'stormhit',b.x,b.F-46);};
function shatter(w,f,struck){f.dead=1;ev(w,'shatter',f.x,f.y,struck?1:0);w.shake=Math.max(w.shake,struck?10:5);if(struck)wound(w,2,72);else w.p.stag=16;}
// one of the nine again: one hit
function smash(w,m){m.dead=1;w.wh.n=(w.wh.n||0)+1;ev(w,'smash',m.x,w.L.F-34,m.k,w.wh.n);w.shake=Math.max(w.shake,20);wound(w,m.k[0]==='g'&&m.k!=='grid'?5:2,64);}
function hero(w,q){const p=w.p,h=w.wh,F=w.L.F;p.anim+=Math.abs(p.wx);if(p.stag>0)p.stag--;if(p.lock>0){p.lock--;q={x:0,y:0};}
 const busy=p.sk||p.stag>0||h.held||p.ch>26&&!p.fl,want=busy?0:Math.sign(q.x||0)*(h.act===2?.6:1.02);p.wx+=clamp(want-p.wx,-.09,.09);if(q.x&&!busy)p.dir=q.x>0?1:-1;const x0=p.x;p.x=clamp(p.x+p.wx,w.boss.L+20,Math.min(w.boss.R-20,w.boss.x-58));if(p.x===x0)p.wx*=.5;p.vx=p.wx;
 if(p.cd>0)p.cd--;if(w.blink&&++w.blink.t>22)w.blink=null;
 if(q.slideP&&!p.fl&&!h.held&&!(p.cd>0)&&h.act!==2){const x1=p.x,to=clamp(p.x+p.dir*104,w.boss.L+20,Math.max(p.x,Math.min(w.boss.R-20,w.boss.x-58)));if(Math.abs(to-x1)>12){p.x=to;p.cd=26;p.stag=0;w.blink={x0:x1,x1:to,d:p.dir,t:0};ev(w,'blink',to,F-24,x1);const a=Math.min(x1,to)-20,b=Math.max(x1,to)+20;for(const m of w.husks)if(!m.dead&&m.x>a-WIDE[m.k]&&m.x<b+WIDE[m.k])smash(w,m);for(const f of w.fists)if(f.x>a&&f.x<b)shatter(w,f,1);for(const f of w.foes)if(f.x>a&&f.x<b)f.dead=true;}}
 // a step is a step: light stays where he trod
 if(!p.fl&&Math.abs(p.wx)>.2){const k=Math.floor(p.anim/22);if(k!==p.foot){p.foot=k;w.prints.push({x:p.x+p.dir*8,t:0});if(w.prints.length>16)w.prints.shift();ev(w,'tread',p.x,F);w.shake=Math.max(w.shake,2);}}
 for(const s of w.prints)s.t++;
 if(q.jumpP&&!p.fl&&!busy){p.fl=1;p.vy=-2.5;ev(w,'lift',p.x,F);}if(p.fl){p.vy+=.045;p.y+=p.vy;if(p.y>=F){p.y=F;p.fl=0;p.land=26;w.shake=14;ev(w,'slam2',p.x,F);for(const f of w.foes)if(Math.abs(f.x-p.x)<150)f.dead=true;for(const m of w.husks)if(!m.dead&&Math.abs(m.x-p.x)<110)smash(w,m);for(const f of w.fists)if(Math.abs(f.x-p.x)<90)shatter(w,f,1);}}if(p.land>0)p.land--;
 if(h.held)return;
 if(q.fireP&&!p.sk&&!p.fl&&!w.beam){p.n=(p.n||0)+1;p.sk={t:0,n:p.n%2};ev(w,'wswing',p.x+p.dir*20,p.y-26);}
 if(p.sk&&++p.sk.t>24)p.sk=null;
 if(q.fire)p.ch++;else{if(p.ch>44&&!w.beam){w.beam={t:0,d:p.dir};p.sk=null;ev(w,'wbeam',p.x+p.dir*34,p.y-30);w.shake=18;}p.ch=0;}if(p.ch===45)ev(w,'charge',p.x,p.y,2);
 if(w.beam&&++w.beam.t>46)w.beam=null;}
const reach=(w,x)=>{const p=w.p;return p.sk&&p.sk.t>=5&&p.sk.t<=16&&(x-p.x)*p.dir>-10&&(x-p.x)*p.dir<REACH;};
const beamed=(w,x)=>w.beam&&w.beam.t>3&&w.beam.t<40&&(x-w.p.x)*w.beam.d>0;
function storm(w){const p=w.p,b=w.boss,h=w.wh,F=b.F,L=w.L;h.t++;b.t++;b.tt++;if(b.flash>0)b.flash--;if(b.hurtT>0)b.hurtT--;const wall=Math.min(p.x+(h.act<3?235:172),[0,L.x0+L.n*T*.36,L.x0+L.n*T*.66,b.R-80,b.R-80,b.R-80][h.act]);/* he never leaves the picture */b.y=F+4+Math.sin(b.t*.05)*3;b.pull=0;
 const go=(x,k=.03)=>{b.x+=(x-b.x)*k;},dist=b.x-p.x;
 if(h.act===1){b.pose=b.hurtT?'hurt':'idle';go(Math.min(wall,p.x+230));if(h.t===46)say(w,'STAY BACK');
  // the nine, one after the other, then two at a time; whoever stands in front of him runs into his paw
  const i=h.i||0,big=i>8;if(i<12&&h.t>70&&(h.gap=(h.gap??0)-1)<=0&&w.husks.filter(m=>!m.dead).length<(i<4||big?1:2)){h.i=i+1;h.gap=i>7?60:i<4?34:16;w.husks.push({k:NINE[i],x:b.x-(big?0:40),y:F,t:0,dir:-1,big});ev(w,'husk',b.x-40,F-30,NINE[i]);b.fistT=30;}
  if(b.fistT>0){b.fistT--;b.pose='fist';}if(h.t%170===150&&i>2){w.fists.push({x:b.x-60,y:F-26,vx:-3.4,t:0});ev(w,'launch',b.x-50,F-26);b.fistT=24;}
  if(h.t%150===100)for(let n=0;n<9;n++)w.foes.push({k:['sock','bunny','vacling','roomba'][n%4],x:b.x+60-n*17,y:F,w:20,h:20,dir:-1,fr:0,t:n*5,flash:0,vx:0,hp:1});
  if(i>=12&&!w.husks.some(m=>!m.dead)&&++h.done>50)next(w);h.done=h.done||0;}
 else if(h.act===2){if(h.t<80){b.pose='hurt';go(wall,.05);}else{go(h.t>1500?Math.min(b.x,p.x+66):wall);b.pose=b.hurtT?'hurt':'inhale';if(dist<76&&(h.near=(h.near||0)+1)>200){wound(w,60,34);next(w);return;}b.pull=-1;if(h.t===84)ev(w,'inhale',b.x,F);if(h.t===130)say(w,'WHAT DID YOU GIVE UP');if(h.t%90===0)ev(w,'howl',b.x,F);w.shake=Math.max(w.shake,2);
   if(reach(w,b.x-54)||beamed(w,b.x)&&w.beam.t===10&&dist<150){wound(w,60,34);next(w);}else if(beamed(w,b.x)&&w.beam.t===10)wound(w,6,44);}}
 else if(h.act===3){b.pose=h.t<60?'hurt':'rage';w.dark=Math.min(1,w.dark+.01);go(wall,.05);if(h.t===80)say(w,'THERE IS NO ONE LEFT IN YOU');
  if(h.t===120){w.hand={x:p.x+6,y:F-330,t:0};h.held='wait';p.wx=0;p.dir=1;p.ch=0;p.sk=null;ev(w,'shadow',p.x,F);}const H=w.hand;if(H){H.t++;p.fl=0;p.y=F;H.x=p.x+8;
   if(h.held==='wait'){H.y=Math.min(F-92,H.y+(H.y<F-150?4.4:.34));if(H.y>F-150)w.ask='FIRE';if((w.ask&&w.fp)||H.t>330||H.y>=F-92){h.held='grab';h.g=0;w.ask=null;H.y=F-70;w.shake=30;ev(w,'caught',p.x,F-60);}}
   else{h.g++;if(h.g===30)say(w,'STOP');if(h.g>64&&h.g%7===0)ev(w,'crack2',H.x+((h.g*31)%50)-25,H.y-20);if(h.g===118){w.hand=null;h.held=0;ev(w,'burst2',p.x+8,F-90);w.shake=30;wound(w,60,12);p.lock=20;next(w);}}}}
 else if(h.act===4){w.dark=Math.max(.45,w.dark-.01);b.pose=b.hurtT||h.t<50?'hurt':'inhale';go(Math.min(b.R-90,p.x+168));if(h.t===60)w.ask='HOLD FIRE, THEN LET GO';if(p.ch>44)w.ask='LET GO';if(h.t===200)say(w,'STOP');
  if(beamed(w,b.x)&&w.beam.t>=12||reach(w,b.x-54)&&h.t>60||h.t>1100){w.ask=null;b.hp=0;ev(w,'down',b.x,F-50);next(w);p.lock=1e9;}}
 else{b.pose='burst';b.x+=.12;if(h.t%6===0)ev(w,'boom',b.x+(w.rand()-.5)*130,F-20-w.rand()*90,1+w.rand());w.shake=Math.max(w.shake,8);if(h.t>120)w.over={won:true,warp:true};}
 for(let i=w.husks.length-1;i>=0;i--){const m=w.husks[i];m.t++;if(m.dead){if(++m.dead>30)w.husks.splice(i,1);continue;}const W=WIDE[m.k];if(m.t>34){m.x-=m.x-p.x>W+20?1.7:0;m.near=(m.near||0)+(m.x-p.x<W+30?1:0);}if(reach(w,m.x-W+12)||beamed(w,m.x))smash(w,m);else if(m.near===30){ev(w,'shatter',p.x+20,F-26,0);w.shake=8;m.near=-40;m.hits=(m.hits||0)+1;if(m.hits>1)smash(w,m);}/* it hits him; nothing happens, and then it breaks on him */}
 for(let i=w.fists.length-1;i>=0;i--){const f=w.fists[i];f.t++;f.x+=f.vx;if(!f.dead){if(reach(w,f.x)||beamed(w,f.x))shatter(w,f,1);else if(Math.abs(f.x-p.x)<24&&p.y>F-34)shatter(w,f,0);}if(f.dead||f.x<b.L-40)w.fists.splice(i,1);}
 for(let i=w.foes.length-1;i>=0;i--){const f=w.foes[i];f.t++;f.fr=Math.floor(f.t/7)%3;f.x-=1.5+(i%3)*.2;f.y=F-Math.abs(Math.sin(f.t*.1))*(f.k==='bunny'?12:0);if(Math.abs(f.x-p.x)<46||f.dead||beamed(w,f.x)){ev(w,'dissolve',f.x,f.y-10);w.foes.splice(i,1);}}}
function step(w,q){const p=w.p;w.fp=q.fireP;hero(w,q);storm(w);const h=w.wh;p.pose=h.held?(h.held==='grab'?'grab':'reach'):p.fl?'jump':p.land>12?'land':w.beam?'cannon':p.sk?(p.sk.n?'strike1':'strike2'):p.ch>26?'cannon':p.stag>0?'stand':Math.abs(p.wx)>.12?'walk'+(1+Math.floor(p.anim/11)%4):'idle';}
// tests and the autopilot: walks on, strikes, and in the end uses the cannon
const bot=w=>{const h=w.wh,b=w.boss,near=b.x-w.p.x<REACH+40||w.fists.some(f=>f.x-w.p.x<100)||w.husks.some(m=>!m.dead&&m.x-w.p.x<WIDE[m.k]+80);return {x:h.act===4?0:1,y:0,jumpP:false,fire:h.act===4&&w.t%80<60,fireP:h.held==='wait'?w.t%30===0:h.act===4?w.t%80===0:near&&w.t%30===0};};
Object.assign(exports,{init,step,bot});
