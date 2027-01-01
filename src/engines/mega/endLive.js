// Mega Mylo: the shots of the ending that MOVE, played in the arena at the bottom of the bag with the finished sheets, no controls. Pure rules, no drawing (engines/mega/endLook.js) and no words
// (data/megaStory.js {live:id,lines}): megaShamb.js stage('king',0,{live:id,lines}) runs step(w) instead of the game. Owner, Dec 31: "Dont make it happen too fast. We should see that breaks and he cries out
// something to mylo as he breaks... Mylo screams!! Then suckulon starts going to charge at mylo. It looks like it's all over... he's coming.... mylo is done for.... and... suddenly.... kc blasts in front".
//   crush   Bowlzo holds the machine up, three jolts, the cracks run over him; he turns round to the pup and calls to him; it rolls over him and he breaks. His ember rolls up to Mylo and goes out. Then it can't breathe in: his glass is stuck in its throat
//   (jam: you play, endPlay.js)
//   charge  the machine has coughed him up and takes its run-up; Mylo's cannon is empty; it comes, slower and slower, black; then something red
//   rage    all is grey, KC doesn't know her own name. He snaps and runs at the machine            (rage: you play, endPlay.js)
//   swat    it isn't enough
//   zap     the mouth opens over Mylo; the lightning: Loki
//   hold    the machine comes back, Loki drives his blade into the ground and holds it off
//   fade    "You are only a memory": the wall goes out, he looks round at the pup once; Mylo runs to him and through him. Nobody is left. He screams
//   stand   he gets up once more and steps in front of Amber
//   hold1..3  (`play`: the stick is yours) the wind pulls at him, what Sean, KC and Amber know about him flies past him into the machine, and with each of them something goes from the screen (w.gone = how much is gone, w.going 0..1 = it goes just now)
//   bottom  "What a beautiful dog. Whose is he?" Nobody's dog     snap  it breaks out of him, white and blue, and turns the wind round     found  quiet; white Mylo stands in front of her. "What are you?"
// A shot = {len, hold: [[tick, how much of the line has to be said: 1 = all, 1.25 = and a quarter of a second more]], rate(t) = slow motion, at(w,t,C)}; every place is a function of t, whatever happens once stands
// behind on(tick). w.live {id,t,line,said}, w.pals = KC and Bowlzo, w.hero = Loki, w.bolt = the lightning, w.wall = the wall he holds, w.glass = the pieces (bowlBreak.js), w.ember, w.grey, w.black, w.lamp, w.aura, w.cine.
const {ev,clamp}=require('src/engines/mega/sim.js');const GL=require('src/engines/mega/bowlBreak.js');
const E=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);},IN=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u;},OUT=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return 1-(1-u)*(1-u);},hop=(t,a,b)=>Math.sin(Math.PI*clamp((t-a)/(b-a),0,1));
const run=t=>'run'+(1+Math.floor(t/4)%4);
// where Mylo lies when Bowlzo breaks, how far his ember rolls: every later shot finds the pieces there
const PUP=m=>m-62,EMBER=m=>m-49;
// a pose that is only in `hero-end` once GPT has painted it, and what stands in for it until then
const STAND={growl:'idle',kneel:'scared',empty:'shoot'};
// KC without her colour, behind him
const grayKC=(w,m)=>{const [kc]=w.pals,X=m-88;Object.assign(kc,{a:1,x:X,y:w.live.F,dir:1,pose:'idle',grey:1});return X;};
// the bottom of the bag with everybody in it: the gray people, Amber and KC behind him, the machine in front. w.sc = what endLook.js needs for it: pull = the wind into its mouth, blow = away from him, white = white Mylo {pose,x,y,dir}, sparks, light, rings
const AX=m=>m-58,PX=m=>m-20,BX=m=>m+66;
const crowd=(w,m,F)=>{w.sc={m,F,amber:{x:AX(m),y:F},white:null,pull:0,light:0,rings:[]};grayKC(w,m);w.pals[0].x=m-84;w.hero=null;w.ember={a:0};w.grey=1;w.boss.big=1;delete w.p.k;};
const ring=(w,t,at,X,k=1)=>{const u=(t-at)/26;if(u>=0&&u<1)w.sc.rings.push([X,u,k]);};
// HOLDING ON, with your own thumb: the wind pulls him towards the mouth, push away from it and he stays. w.grip {x: how far it has dragged him, v}. Dragged too far the clock nearly stands still (nobody can lose this, but nobody gets
// through it by looking on either); what is left of the buttons helps: every press is a step back
const GRIP=11,FAR=27;
function grip(w,q,i){const g=w.grip||(w.grip={x:3,v:0}),n=w.live.n,wind=.05+.008*i+.035*Math.max(0,Math.sin(n*.06));let a=wind;if((q?.x||0)<-.25)a-=.125;if((q?.x||0)>.25)a+=.05;if(i<1&&q?.fireP||i<2&&(q?.jumpP||q?.slideP))g.v-=.95;g.v=(g.v+a)*.9;g.x=clamp(g.x+g.v,-9,FAR);if(g.x<=-9||g.x>=FAR)g.v=0;g.ok=g.x<GRIP;return g;}
// he stands in front of them; what they know about him goes past him, into the machine
const held=(i,len,at1)=>({len,play:1,gone:i,hold:[[at1,i>1?1.2:1.05]],rate:(t,w)=>w.grip&&!w.grip.ok?.35:1,at(w,t,{b,p,m,F,n,on,say,q}){crowd(w,m,F);const j=n%4<2?1:-1,X=PX(m)+i*3.2,u=t/len,g=grip(w,q,i);w.dark=.5+.08*i;b.x=BX(m)-i*2;b.pose='inhale';b.big=1.3+.05*i;w.sc.pull=1;
  p.dir=1;p.x=X+g.x+.55*j;p.force=i>1?'kneel':g.ok?'growl':'hurt';p.y=F;
  if(on(3)){ev(w,'inhale',b.x,F);w.shake=8;}if(on(20))say(0);if(n%(g.ok?8:3)===0){ev(w,'scrape',p.x+4,F);w.shake=Math.max(w.shake,(g.ok?2:5)+i*.8);}for(let k=36;k<len;k+=Math.round(34-i*3))if(on(k))ev(w,'beat',X,F);if(on(at1+6)){ev(w,'taken',p.x,F,i);ev(w,'maw',b.x,F);w.shake=16;}
  w.gone=i;w.going=clamp((t-at1-5)/32,0,1);p.hp=Math.max(1,Math.round(p.max*([.43,.29,.15][i]-.14*w.going)));w.white=IN(t,len-9,len);
  w.cine={...(i===0?{x:m-2,y:F-34,k:1.4,span:184}:{x:X+(i%2?2:-5),y:F-25,k:1.8+.2*i+.2*u,span:126-10*i-8*u}),bars:1,pad:true,cut:t<2};}});
const SHOT={
 crush:{len:366,hold:[[140,.8],[198,1],[352,1.1]],rate:t=>t>=150&&t<198?.25:1,at(w,t,{b,p,m,F,n,on,say}){const [bz]=w.pals,X=PUP(m),j=n%4<2?1:-1,push=4*(E(t,22,32)+E(t,54,64)+E(t,86,96)),B=m-8-push;
  p.x=X;p.dir=1;p.force=t<150?'scared':t<164?'hurt':t<206?'bark':'scared';w.dark=.35+.2*E(t,100,140);
  if(on(1)){ev(w,'inhale',m+40,F);w.shake=8;}
  // three jolts, a longer crack each time
  for(const [i,a] of [[0,22],[1,54],[2,86]])if(on(a)){ev(w,'crack',B,F-20,i);w.shake=9+i*4;}
  if(t<140){bz.crack=.36*E(t,22,28)+.3*E(t,54,60)+.34*E(t,86,94);if(on(10)||on(42)||on(74)||on(118))ev(w,'scrape',B-8,F);}
  if(t<149){bz.x=B-.7*j*(t>100?1:.6);bz.dir=t<102?1:-1;bz.pose='hurt';b.pose=t<106?'slam':t<142?'laugh':'slam';b.x=B+50+.8*j+7*E(t,108,136)-24*IN(t,140,149);b.rot=.24*E(t,108,136)*(1-IN(t,140,149));b.y=F-7*E(t,108,136)*(1-IN(t,140,149));}
  if(on(104))say(0);if(on(112))ev(w,'rear',b.x,F);
  if(on(149)){bz.a=0;b.rot=0;b.y=F;ev(w,'shatter',B,F-16);w.shake=30;GL.spawn(w,B,F,1);w.glass.L.find(q=>q.hat).to=EMBER(m);for(const q of w.glass.L)if(!q.hat&&q.x<B)q.vx-=.35;}
  if(on(166))say(1);
  // it rolls on over what is left of him
  if(t>=149){b.x=B+26+8*OUT(t,149,160)-(26+8+B-m-10)*E(t,204,250);b.pose=t<200?'slam':t<250?'move1':'idle';if(on(204))ev(w,'rev',b.x,F);for(const a of [214,226,238])if(on(a)){GL.hop(w,b.x-34,b.x+30,w.rand);ev(w,'crunch',b.x-10,F);w.shake=6;}if(on(250))ev(w,'thud2',b.x,F);}
  // the ember lies before Mylo and goes out
  w.ember=t>=149?{a:(1-E(t,268,322))*(t>262?.75+.25*Math.sin(n*.7):1)}:null;if(on(268)||on(300))ev(w,'beat',X,F);if(on(322))ev(w,'out',EMBER(m),F-5);
  /* something sticks in its throat */if(on(334)){say(2);ev(w,'gag',b.x,F,1);w.shake=10;}if(t>=334){b.pose=n%22<9?'inhale':'hurt';b.x+=(n%4<2?.7:-.7);b.rot=.05*Math.sin(n*.5);if(n%46===0){ev(w,'gag',b.x,F);w.shake=6;}if(n%5===0)ev(w,'smoke',b.x-26,F-34);}
  const c1=E(t,98,112);w.cine=t<150?{x:(B+14)*(1-c1)+(B+4)*c1,y:F-34+8*c1,k:1.4+.7*c1,span:176-72*c1,bars:1,cut:t<2}:t<204?{x:B-13,y:F-30,k:2,span:120,bars:1}:t<256?{x:m-22,y:F-34,k:1.35,span:180,bars:1}:t<330?{x:X+12,y:F-22,k:2.5,span:84,bars:1}:{x:m-2,y:F-46,k:1.9,span:112,bars:1,cut:on(330)};}},
 zap:{len:166,hold:[],rate:t=>t>=58&&t<70?.33:1,at(w,t,{b,p,m,F,n,on}){const X=PUP(m),x0=m+10;p.x=X+(t<72?7*IN(t,14,70):7);p.dir=1;p.force=t<72?'scared':t<112?'hurt':'idle';w.ember={a:0};
  if(t<72){b.x=x0+(t>30?(n%4<2?.6:-.6):0);b.pose=t<8?'idle':'inhale';b.big=1+.2*E(t,8,56);}if(on(8)){ev(w,'swell',b.x,F);w.shake=10;}w.dark=.4+.55*E(t,14,60);if(on(36))ev(w,'omen',X,F);if(on(20)||on(48))w.shake=7;
  if(on(72)){const x=X+36;w.hero={x,y:F,dir:1,pose:'land',a:1};w.bolt={x,t:0};w.shake=28;ev(w,'bolt',x,F);for(const q of w.glass?.L||[])if(!q.hat){q.still=false;q.vy=-1.4;q.vx+=q.x<x?-.7:.7;q.vr=.2;}}
  if(t>=72){b.big=1;b.pose=t<108?'hurt':'idle';b.x=x0+86*OUT(t,72,108);b.y=F-24*hop(t,72,102);if(on(102)){w.shake=12;ev(w,'thump',b.x,F);}w.hero.pose=t<112?'land':'guard';if(t>=124){w.hero.sheet='loki-stand';w.hero.pose='f5';}if(on(124)){ev(w,'draw',w.hero.x,F);ev(w,'saber',w.hero.x,F);}}
  const g=E(t,20,62),q=E(t,72,90);w.cine={x:(m-14)*(1-g)+(X+26)*g+24*q,y:F-34,k:1.35+.45*g-.35*q,span:176-52*g+66*q,bars:1,cut:t<2};}},
 hold:{len:150,hold:[],at(w,t,{b,p,m,F,n,on}){const L=w.hero,X=PUP(m)+4,j=n%4<2?1:-1,back=3*(E(t,34,42)+E(t,66,74)+E(t,98,106)),LX=m-20-back,A0=m+98;p.x=X;p.dir=1;p.force='idle';w.dark=.6;w.ember={a:0};
  if(on(1)){b.pose='move1';ev(w,'rev',A0,F);}if(on(10)){b.pose='move2';ev(w,'charge2',A0,F);w.shake=8;}
  L.x=LX+(t>34?.4*j:0);L.dir=1;if(t<16){L.sheet=null;L.pose='guard';}else{L.sheet='loki-hold';L.pose=Math.floor(n/5)%2?'f2':'f1';}
  if(on(16)){ev(w,'plant',LX+7,F);w.shake=16;}w.wall=t>=16?{x:LX+27,a:Math.min(1,(t-16)/8)*(1-.25*E(t,90,150)),t:n}:null;
  // it runs into the wall, digs in, pushes him back step by step
  b.x=t<34?A0-(A0-(LX+64))*IN(t,8,34):LX+64+.9*j;if(on(26))b.pose='inhale';if(on(34)){ev(w,'clash',LX+28,F-24);w.shake=20;}for(const a of [66,98])if(on(a)){ev(w,'clash2',LX+28,F-20);w.shake=11;}if(t>36&&n%6===0){ev(w,'scrape',LX+4,F);ev(w,'smoke',b.x+34,F-4);}
  if(t>70&&n%4===0)ev(w,'mote',LX+(w.rand()-.5)*18,F-6-w.rand()*32,1);if(on(118))ev(w,'quiet',LX,F);w.white=IN(t,122,150);
  const g=E(t,40,118);w.cine={x:(m+16)*(1-g)+(LX+2)*g,y:F-34,k:1.25+1.05*g,span:196-104*g,bars:1,cut:t<2};}},
 fade:{len:268,hold:[[40,.5],[86,1.2],[246,1.15]],at(w,t,{b,p,m,F,n,on,say}){const L=w.hero,X0=PUP(m)+4,LX=m-29,j=n%4<2?1:-1;w.dark=.6+.2*E(t,40,120);w.ember={a:0};
  if(on(6)){say(0);ev(w,'rev',m+31,F);}
  // the wall goes out, and he with it, from the edges in
  L.x=LX+(t<90?.4*j:0);if(t<90){L.sheet='loki-hold';L.pose=Math.floor(n/5)%2?'f2':'f1';}else{L.sheet=null;L.pose='idle';L.dir=t<108?1:-1;}
  if(on(44))ev(w,'fading',LX,F);if(on(90))ev(w,'wallout',LX+27,F-30);const left=1-.4*E(t,44,90)-.35*E(t,108,154)-.25*E(t,154,160);L.a=clamp(left*(t>44&&n%9<2?.6:1),0,1);w.wall=t<92?{x:LX+27,a:.75*(1-E(t,60,92))*(n%7<2&&t>44?.35:1),t:n}:null;
  if(t>=44&&t<160&&n%3===0)ev(w,'mote',LX+(w.rand()-.5)*20,F-4-w.rand()*34,left);
  b.x=t<100?LX+64+.9*j*(1-E(t,80,96)):LX+64+(m+98-LX-64)*E(t,100,176);b.pose=t<92?'inhale':t<186?'laugh':'idle';if(on(104))ev(w,'back',b.x,F);
  // he runs to him, and through him
  p.dir=1;p.x=t<128?X0:t<160?X0+(LX+3-X0)*IN(t,122,160):LX+3+12*OUT(t,160,180);p.force=t<128?'idle':t<152?run(t):t<160?'jump':t<184?'hurt':t<226?'scared':'bark';p.y=t>=152&&t<160?F-3:F;
  if(on(160)){ev(w,'gone',LX,F);for(let k=0;k<26;k++)ev(w,'mote',LX+(w.rand()-.5)*26,F-3-w.rand()*36,.6);}if(t>=160&&t<232&&n%5===0)ev(w,'mote',p.x+(w.rand()-.5)*30,F-2-w.rand()*10,.5);if(on(186)||on(208))ev(w,'beat',p.x,F);
  if(on(228)){say(1);ev(w,'scream',p.x,F);w.shake=22;}if(t>228&&n%5===0)w.shake=Math.max(w.shake,5);
  w.cine=t<41?{x:m+6,y:F-42,k:2,span:104,bars:1,cut:t<2}:t<98?{x:LX+4,y:F-32,k:2.2,span:92,bars:1,cut:on(41)}:t<184?{x:(X0+LX)/2+8,y:F-30,k:1.75,span:122,bars:1}:t<228?{x:p.x,y:F-24,k:2.5,span:84,bars:1}:{x:p.x+6,y:F-70,k:1.05,span:240,bars:1,low:.8,cut:on(228)};}},
 charge:{len:246,hold:[[32,1.2]],rate:t=>t<34?1:t<88?.55:t<164?.62:t<200?.3:t<214?.36:1,at(w,t,{b,p,m,F,n,on,say}){const X=m-14,[kc]=w.pals,j=n%4<2?1:-1,B0=m+98;w.hero=null;w.ember={a:0};p.x=X;p.y=F;p.dir=1;
  w.dark=.65+.35*E(t,90,190);if(on(5))say(0);
  // the run-up
  if(on(36)){ev(w,'rev',B0,F);}if(on(58))ev(w,'rev',B0,F);if(t>=36&&t<88){if(n%6===0){w.shake=Math.max(w.shake,4);ev(w,'smoke',B0+44,F-4);}}
  // he gets up once more; the cannon is empty
  p.force=t<42?'scared':t<54?'idle':t<78?'empty':t<188?'scared':'hurt';if(on(58)||on(66)||on(74))ev(w,'dry',X+18,F-15);
  // here it comes
  if(on(88)){ev(w,'charge2',B0,F);w.shake=14;}b.x=t<88?B0+(t<5?0:10*E(t,34,84))+(t>36?.9*j:0):B0+10-(B0+10-(X+37))*IN(t,88,204);b.pose=t<34?(t%30<15?'laugh':'idle'):t<88?'move1':t<134?'move2':'inhale';b.big=1+.42*E(t,134,204);if(on(134)){ev(w,'maw',b.x,F);w.shake=14;}if(t>88&&t<200&&n%5===0)w.shake=Math.max(w.shake,6);
  w.lamp=t>=112&&t<134?E(t,108,134):t>=134?.8:0;for(const a of [114,126,166,178,189])if(on(a))ev(w,'beat',X,F);if(on(196))ev(w,'silence',X,F);
  // black. And then
  w.black=t<196?0:t<214?E(t,196,201):0;if(kc){kc.pose='dash';kc.dir=1;kc.a=t>=214?1:0;kc.x=X-120+(120+17)*OUT(t,214,222);kc.y=F-1;}if(on(214)){ev(w,'streak',X,F);w.shake=16;}w.white=IN(t,236,246);
  w.cine=t<34?{x:b.x-14,y:F-44,k:2.1,span:100,bars:1,cut:t<2}:t<112?{x:m+38,y:F-34,k:1.2,span:206,bars:1,cut:on(34)}:t<134?{x:X+3,y:F-22,k:2.9,span:70,bars:1,cut:on(112)}:t<158?{x:b.x-30,y:F-38,k:2.3,span:88,bars:1,cut:on(134)}:{x:X+17,y:F-34,k:1.9,span:112,bars:1,cut:on(158)};}},
 rage:{len:252,hold:[[52,1.15],[96,1.15],[142,1.5],[212,.7]],at(w,t,{b,p,m,F,n,on,say}){const KX=grayKC(w,m),X=m-50,j=n%4<2?1:-1;w.hero=null;w.ember={a:0};w.dark=.5;
  w.grey=t<204?1:1-E(t,204,212);
  if(on(5))say(0);b.x=m+88-16*E(t,10,60);b.pose=t<54?(n%34<17?'laugh':'idle'):'idle';
  // he steps between them
  if(t<204){p.x=X-14+14*E(t,58,78);p.dir=1;p.force=t<58?'idle':t<78?run(t):t<112?'idle':'growl';}if(on(80))say(1);if(on(108))say(2);if(on(150)||on(172)||on(190))ev(w,'beat',X,F);if(t>150&&t<204){p.x+=.35*j*E(t,150,200);if(n%3===0)ev(w,'lift',X+(w.rand()-.5)*50,F);if(n%9===0)w.shake=Math.max(w.shake,3);}
  // everything he has: from here on it is your finger (endPlay.js)
  if(on(204)){say(3);ev(w,'snap2',X,F-18);w.shake=24;}if(on(214))ev(w,'storm',X,F);if(t>=204){p.force=t<214?'bark':run(t)+'s';p.x=X+(m-8-X)*IN(t,210,250);if(t>214&&on(214+8*Math.floor((t-214)/8)))ev(w,'pew',p.x+17,F-15);}w.white=IN(t,240,252);
  w.cine=t<54?{x:m+18,y:F-36,k:1.35,span:190,bars:1,cut:t<2}:t<146?{x:(KX+X)/2+4,y:F-26,k:2.1,span:96,bars:1,cut:on(54)}:t<204?{x:X+3,y:F-24-2*E(t,146,200),k:2.3+.6*E(t,146,200),span:86-18*E(t,146,200),bars:1}:{x:m-4,y:F-34,k:1.25,span:200,bars:1,cut:on(204)};}},
 // it isn't enough: the cannon is empty, the machine has not even felt it
 swat:{len:196,hold:[],at(w,t,{b,p,m,F,n,on}){grayKC(w,m);const HIT=36,X0=m+12,x1=PUP(m);w.hero=null;w.ember={a:0};w.dark=.5;if(on(3)||on(10)||on(17))ev(w,'dry',X0+18,F-15);if(on(20))ev(w,'rev',b.x,F);
  b.x=m+72-26*IN(t,22,HIT)+12*E(t,HIT+20,HIT+60);b.pose=t<22?(n%20<10?'laugh':'idle'):t<HIT?'move1':t<HIT+16?'slam':t<HIT+60?'idle':n%40<20?'laugh':'idle';
  if(t<HIT){p.x=X0;p.force='empty';}else{if(on(HIT)){ev(w,'swat',p.x+8,F-18);w.shake=26;}const u=clamp((t-HIT)/28,0,1);p.x=u<1?X0+(x1+10-X0)*u:x1+10-10*OUT(t,HIT+28,HIT+42);p.y=F-26*Math.sin(Math.PI*u);p.rot=u<1?-u*Math.PI*2:0;p.force=t<HIT+52?'hurt':t<HIT+112?'kneel':'scared';if(on(HIT+28)){ev(w,'thump',x1+10,F);w.shake=12;}if(on(HIT+66)||on(HIT+92)||on(HIT+118))ev(w,'beat',p.x,F);}p.dir=1;
  w.cine=t<HIT+46?{x:m-6,y:F-34,k:1.25,span:204,bars:1,cut:t<2}:{x:p.x+3,y:F-23,k:2.5,span:80,bars:1,cut:on(HIT+46)};}},
 // he gets up once more and steps between them. Amber and KC stand behind him, the machine in front
 stand:{len:590,hold:[[62,1.1],[130,1.15],[240,1.2],[296,1.5],[400,1.7],[570,1.15]],at(w,t0,C){const {b,p,m,F,n,on,say}=C,t=t0-70,S=a=>on(a+70);crowd(w,m,F);const j=n%4<2?1:-1,X=PX(m);w.dark=.5;if(on(6))say(0);if(S(8))say(1);
  b.x=BX(m)+44-20*E(t,20,60);b.pose=t<60?(n%34<17?'laugh':'idle'):t<118?'move1':'idle';if(S(66))ev(w,'rev',b.x,F);
  p.dir=1;const X0=m-112;p.x=t<84?X0:X0+(X-X0)*E(t,84,122);p.force=t<66?'kneel':t<84?'idle':t<122?run(t):'growl';if(S(122)){ev(w,'thump',X,F);w.shake=8;}if(t>122)p.x+=.3*j;
  if(S(134))say(2);if(S(180)||S(204))ev(w,'beat',X,F);if(S(196))say(3);if(S(262))say(4);
  if(t>=344){b.pose=t<430?'idle':'inhale';b.big=1+.3*E(t,430,500);w.sc.pull=E(t,436,500);if(S(352))say(5);if(S(431)){ev(w,'maw',b.x,F);w.shake=14;}if(S(470))ev(w,'inhale',b.x,F);if(t>430&&n%5===0)w.shake=Math.max(w.shake,4);}
  w.cine=t<2?{x:b.x-14,y:F-43,k:2,span:104,bars:1,cut:t0<2}:t<66?{x:m-22,y:F-38,k:1.02,span:268,bars:1,cut:S(2)}:t<134?{x:m-30,y:F-30,k:1.5,span:170,bars:1,cut:S(66)}:t<190?{x:b.x-16,y:F-44,k:2,span:104,bars:1,cut:S(134)}:t<340?{x:X-4-6*E(t,262,330),y:F-25,k:2.5-.35*E(t,262,330),span:82+22*E(t,262,330),bars:1,cut:S(190)}:t<428?{x:b.x-14,y:F-42,k:1.9,span:110,bars:1,cut:S(340)}:{x:m-4,y:F-38,k:1.2,span:214,bars:1,cut:S(428)};}},
 hold1:held(0,256,206),hold2:held(1,236,186),hold3:held(2,256,206),
 // the bottom: the wind stops. Nobody in the world knows him any more. Amber says both lines from the day he found her in here (bag-2) once more (owner, Jan 1: "so it is clear")
 bottom:{len:372,hold:[[108,1.2],[162,1.5],[246,1.45],[362,1.5]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F);const X=PX(m)-4;w.dark=.66;b.x=BX(m)+26-8*E(t,170,220);b.pose=t<256?'idle':n%40<20?'laugh':'idle';
  p.x=X;p.y=F;p.force='kneel';p.dir=t<38?1:t<258?-1:1;if(on(20))ev(w,'silence',X,F);for(const q of [52,84,134,200,280,312,344])if(on(q))ev(w,'beat',X,F);if(on(62))say(0);if(on(112))say(1);if(on(180)){say(2);ev(w,'back',b.x,F);}if(on(262))say(3);
  w.cine=t<176?{x:m-40,y:F-27,k:2.15,span:96,bars:1,cut:t<2}:t<256?{x:b.x-16,y:F-44,k:2,span:104,bars:1,cut:on(176)}:{x:X+2,y:F-21-3*E(t,262,360),k:2.5+.8*E(t,262,366),span:84-22*E(t,262,366),bars:1,cut:on(256)};}},
 // and it breaks out of him: stones rise, lightning, and it gets away from him: white, blue, white
 snap:{len:470,hold:[[150,1.25],[346,1.25]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F);const X=PX(m)-4,j=n%4<2?1:-1,pw=E(t,40,420);w.dark=.66+.1*E(t,0,200);p.y=F;p.dir=1;p.x=X+.5*j*E(t,20,120);
  p.force=t<128?'kneel':'growl';if(on(4)||on(60))ev(w,'low',X,F,t>30?.6:.4);if(on(128)){ev(w,'rise',X,F);w.shake=12;}
  if(t>20&&n%Math.max(1,Math.round(5-4*pw))===0)ev(w,'lift',X+(w.rand()-.5)*(60+220*pw),F);if(n%5===0)w.shake=Math.max(w.shake,1+9*pw);w.aura=.12*E(t,24,100)+.35*E(t,128,200)+.75*E(t,352,440)+.08*Math.sin(n*.9)*pw;
  if(on(84))say(0);
  const fl=t<176?0:t<352?(Math.sin(t*.16)+Math.sin(t*.43)>1.15?1:0):(n%(t<400?9:5)<(t<400?4:3)?1:0);if(fl){p.k=.001;p.force='idle';w.sc.white={pose:t<400?'idle1':'barkin',x:X+.6*j,y:F,dir:1};}w.sc.sparks=.62*E(t,150,420);
  for(const [a,k] of [[128,.7],[178,.9],[236,1.1],[290,1.2],[352,1.5],[392,1.7],[424,2]]){ring(w,t,a,X,k);if(on(a)){ev(w,'ring',X,F,a!==290&&a!==236?pw:-1);w.shake=Math.max(w.shake,10+10*pw);}}
  // the machine tries to hold on to him and can't: it is pushed away
  b.x=BX(m)+18-16*E(t,186,214)+52*OUT(t,226,330)+1.2*j*E(t,226,250);b.pose=t<186?'idle':t<226?'inhale':'hurt';b.big=1+.25*E(t,186,212)-.25*E(t,226,244);w.sc.pull=.8*E(t,186,206)*(1-E(t,222,232));w.sc.blow=E(t,224,240);if(on(187))ev(w,'inhale',b.x,F);if(on(227))ev(w,'shove',b.x,F);if(t>230&&t<340&&n%6===0)ev(w,'scrape',b.x-26,F);if(on(270))say(1);
  w.white=IN(t,444,470);
  w.cine=t<126?{x:X+2,y:F-22,k:3-.3*E(t,60,124),span:68+8*E(t,60,124),bars:1,cut:t<2}:t<184?{x:X+2,y:F-30,k:1.9,span:112,bars:1,cut:on(126)}:t<256?{x:m+4,y:F-38,k:1.2,span:214,bars:1,cut:on(184)}:t<350?{x:b.x-14,y:F-42,k:1.9,span:110,bars:1,cut:on(256)}:{x:X+2,y:F-32-6*E(t,350,460),k:2.5-.9*E(t,350,460),span:84+52*E(t,350,460),bars:1,cut:on(350)};}},
 // quiet. He stands in front of her, and says what she said to him when he hid
 found:{len:430,hold:[[170,1.9],[388,1.6]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F);const a=AX(m),X=m-32+E(t,206,222)*9+E(t,238,254)*9+E(t,270,286)*9;w.dark=.6;p.k=.001;p.x=X;p.y=F;p.force='idle';
  b.x=m+104+(X-m+32)*.9;b.pose=t<206?'idle':'hurt';
  w.aura=.42+.06*Math.sin(n*.13);w.sc.sparks=.28;w.sc.light=E(t,0,40)*.7;if(n%4===0)ev(w,'lift',X+(w.rand()-.5)*130,F);if(on(2)||n%64===0)ev(w,'hum',X,F,t<4);
  const mv=t>204&&t<288;w.sc.white={pose:mv?'walk'+(1+Math.floor(t/9)%4):'idle'+(1+Math.floor(n/26)%2),x:X,y:F,dir:t>70&&t<190?-1:1};for(const q of [220,252,284]){ring(w,t,q,X+4,.5);if(on(q)){ev(w,'tread',X,F);w.shake=9;}}
  if(on(96))say(0);if(on(306))say(1);if(t>300&&t<400)b.x+=.7*(n%4<2?1:-1);
  w.cine=t<62?{x:m+6,y:F-40,k:1.15,span:226,bars:1,cut:t<2}:t<196?{x:a+12,y:F-28,k:2.15,span:96,bars:1,cut:on(62)}:t<296?{x:X+30,y:F-36,k:1.35,span:190,bars:1,cut:on(196)}:{x:b.x-12,y:F-43,k:2.05+.25*E(t,300,420),span:102-10*E(t,300,420),bars:1,cut:on(296)};w.black=E(t,408,429);}}};
function begin(w,id,lines=[]){const g=w.things.find(q=>q.k==='gate'&&q.boss),b=require('src/engines/mega/bosses.js').begin(w,g),F=g.F,m=(g.L+g.R)/2,p=w.p;w.ev.length=0;w.foes.length=w.bad.length=0;
 Object.assign(b,{st:'live',hp:0,x:m+60,y:F,dir:-1,pose:'idle',big:1,pull:0,rot:0});Object.assign(p,{st:'script',x:m-60,y:F,vx:0,vy:0,dir:1,force:'idle',ground:true,inv:9999});w.god=true;
 w.pals=[id==='crush'?{who:'bowlzo',pose:'hurt',x:m-16,y:F,dir:1,rot:0,a:1,crack:0}:{who:'kc',pose:'idle',x:m-150,y:F,dir:1,a:0}];w.hero=id==='hold'||id==='fade'?{x:m-20,y:F,dir:1,pose:'guard',a:1}:null;w.glass=w.wall=w.ember=w.sc=w.grip=null;w.grey=w.black=w.white=w.lamp=w.aura=0;w.gone=w.going=0;if('zap hold fade'.includes(id))Object.assign(w.pals[0],{a:1,x:m-92,grey:1});if(id!=='crush')GL.rest(w,m-20,F,EMBER(m));
 w.live={id,lines,t:0,n:0,m,F,line:-1,said:9,fast:false};return w;}
// one tick. The line that is being said: live.line, live.said = 0..1 of it, then the seconds since (megaShamb.js fills it from the voice; without a voice it is the time it takes to read)
function step(w,q){const v=w.live,S=SHOT[v.id],b=w.boss;w.ev.length=0;w.t++;if(w.shake>0)w.shake--;if(w.bolt&&++w.bolt.t>20)w.bolt=null;if(w.over)return;v.n++;b.t++;b.tt++;
 const L=v.lines[v.line];if(L&&!v.voice)v.said+=v.said<1?1/(60*(.9+L[2].length*.055)):1/60;else if(L&&v.said>=1)v.said+=1/60;
 const t0=v.t;let d=v.fast?5:S.rate?S.rate(t0,w):1;if(!v.fast)for(const [at,k] of S.hold)if(t0<=at&&t0+d>at&&v.said<k)d=Math.max(0,at-t0);
 v.t=t0+d;const on=X=>t0<X&&v.t>=X,say=i=>{if(!v.lines[i])return;v.line=i;v.said=0;v.voice=null;v.fast=false;ev(w,'say',0,0,i);};
 // what he fires bounces off
 w.shots=w.shots.filter(q=>{q.t++;q.x+=q.vx*d;if(q.x<b.x-38)return true;ev(w,'ping',q.x,q.y);return false;});
 S.at(w,v.t,{b,p:w.p,m:v.m,F:v.F,n:v.n,on,say,q});if(w.cine?.cut)v.cut=true;GL.step(w,d,(n,x,y,a)=>ev(w,n,x,y,a));if(v.t>=S.len)w.over={won:true,warp:true};}
// a tap: the line is over, on to the next one (or to the end of the shot), quickly but nothing is left out
const hurry=w=>{const v=w.live;if(v.n<14)return;v.said=9;v.voice=null;v.fast=true;};
Object.assign(exports,{begin,step,hurry,SHOT,STAND,GRIP,FAR});
