// Mega Mylo: the shots of the ending that MOVE, played in the arena at the bottom of the bag with the finished sheets, no controls. Pure rules, no drawing (engines/mega/endLook.js) and no words
// (data/megaStory.js {live:id,lines}): megaShamb.js stage('king',0,{live:id,lines}) runs step(w) instead of the game. Owner, Dec 31: "Dont make it happen too fast. We should see that breaks and he cries out
// something to mylo as he breaks... Mylo screams!! Then suckulon starts going to charge at mylo. It looks like it's all over... he's coming.... mylo is done for.... and... suddenly.... kc blasts in front".
//   crush   Bowlzo holds the machine up, three jolts, the cracks run over him; he turns round to the pup and calls to him; it rolls over him and he breaks. His ember rolls up to Mylo and goes out
//   zap     the mouth opens over Mylo; the lightning: Loki
//   hold    the machine comes back, Loki drives his blade into the ground and holds it off
//   fade    "You are only a memory": the wall goes out, he looks round at the pup once; Mylo runs to him and through him. Nobody is left. He screams
//   charge  the machine takes its run-up; Mylo's cannon is empty; it comes, slower and slower, black; then something red
//   rage    all is grey, KC doesn't know her own name. He snaps, throws everything he has at the machine, and it isn't enough. Then he stops running from his fear
// A shot = {len, hold: [[tick, how much of the line has to be said: 1 = all, 1.25 = and a quarter of a second more]], rate(t) = slow motion, at(w,t,C)}; every place is a function of t, whatever happens once stands
// behind on(tick). w.live {id,t,line,said}, w.pals = KC and Bowlzo, w.hero = Loki, w.bolt = the lightning, w.wall = the wall he holds, w.glass = the pieces (bowlBreak.js), w.ember, w.grey, w.black, w.lamp, w.aura, w.cine.
const {ev,clamp}=require('src/engines/mega/sim.js');const GL=require('src/engines/mega/bowlBreak.js');
const E=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);},IN=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u;},OUT=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return 1-(1-u)*(1-u);},hop=(t,a,b)=>Math.sin(Math.PI*clamp((t-a)/(b-a),0,1));
const run=t=>'run'+(1+Math.floor(t/4)%4);
// where Mylo lies when Bowlzo breaks, how far his ember rolls: every later shot finds the pieces there
const PUP=m=>m-62,EMBER=m=>m-49;
// a pose that is only in `hero-end` once GPT has painted it, and what stands in for it until then
const STAND={growl:'idle',kneel:'scared',empty:'shoot'};
const SHOT={
 crush:{len:366,hold:[[140,.8],[198,1],[352,1.25]],rate:t=>t>=150&&t<198?.25:1,at(w,t,{b,p,m,F,n,on,say}){const [bz]=w.pals,X=PUP(m),j=n%4<2?1:-1,push=4*(E(t,22,32)+E(t,54,64)+E(t,86,96)),B=m-8-push;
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
  if(on(334))say(2);if(t>=334)b.pose=t%40<20?'laugh':'idle';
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
 rage:{len:500,hold:[[52,1.15],[96,1.15],[142,1.5],[212,.7],[336,1.15],[372,1.4],[414,1.3]],at(w,t,{b,p,m,F,n,on,say}){const [kc]=w.pals,KX=m-88,X=m-50,j=n%4<2?1:-1;w.hero=null;w.ember={a:0};w.dark=.5;kc.a=1;kc.x=KX;kc.y=F;kc.dir=1;kc.pose='idle';kc.grey=1;
  w.grey=t<204?1:1-E(t,204,212);
  if(on(5))say(0);b.x=m+88-16*E(t,10,60)-(t>=300?10*E(t,300,340):0);b.pose=t<54?(t%34<17?'laugh':'idle'):t>=258&&t<290?'hose':t>=304&&t<340?(t%34<17?'laugh':'idle'):'idle';
  // he steps between them
  if(t<204){p.x=X-14+14*E(t,58,78);p.dir=1;p.force=t<58?'idle':t<78?run(t):t<112?'idle':'growl';}if(on(80))say(1);if(on(108))say(2);if(on(150)||on(172)||on(190))ev(w,'beat',X,F);if(t>150&&t<204){p.x+=.35*j*E(t,150,200);if(n%3===0)ev(w,'lift',X+(w.rand()-.5)*50,F);if(n%9===0)w.shake=Math.max(w.shake,3);}
  // everything he has
  if(on(204)){say(3);ev(w,'snap2',X,F-18);w.shake=24;}if(on(214))ev(w,'storm',X,F);const HIT=262;if(t>=204&&t<HIT){p.force=t<214?'bark':run(t)+'s';p.x=X+(m+22-X)*IN(t,210,HIT-6);if(t<248&&t>214&&on(214+8*Math.floor((t-214)/8)))ev(w,'pew',p.x+17,F-15);if(on(250)||on(256))ev(w,'dry',p.x+18,F-15);}
  if(on(HIT)){ev(w,'swat',p.x+8,F-18);w.shake=26;}if(t>=HIT){const u=clamp((t-HIT)/28,0,1),x1=m-46;p.x=u<1?m+22+(x1+10-m-22)*u:x1+10-10*OUT(t,HIT+28,HIT+42);p.y=F-26*Math.sin(Math.PI*u);p.rot=u<1?-u*Math.PI*2:0;p.force=t<HIT+42?'hurt':t<424?'kneel':'idle';p.dir=1;if(on(HIT+28)){ev(w,'thump',x1+10,F);w.shake=12;}}
  if(on(312))say(4);if(on(346))say(5);if(on(350))ev(w,'beat',p.x,F);
  // he stops shaking, and gets up
  if(on(384))say(6);w.aura=E(t,400,470);if(t>400&&n%2===0)ev(w,'lift',p.x+(w.rand()-.5)*120,F);if(on(424))ev(w,'rise',p.x,F);if(t>424&&n%7===0)w.shake=Math.max(w.shake,4+5*E(t,424,480));if(t>=430)b.pose='hurt';w.black=E(t,470,496);
  w.cine=t<54?{x:m+18,y:F-36,k:1.35,span:190,bars:1,cut:t<2}:t<146?{x:(KX+X)/2+4,y:F-26,k:2.1,span:96,bars:1,cut:on(54)}:t<204?{x:X+3,y:F-24-2*E(t,146,200),k:2.3+.6*E(t,146,200),span:86-18*E(t,146,200),bars:1}:t<306?{x:m-4,y:F-34,k:1.25,span:200,bars:1,cut:on(204)}:t<342?{x:b.x-14,y:F-44,k:2,span:104,bars:1,cut:on(306)}:{x:p.x+3,y:F-24-8*E(t,424,480),k:2.7-1.1*E(t,424,480),span:74+60*E(t,424,480),bars:1,cut:on(342)};}}};
function begin(w,id,lines=[]){const g=w.things.find(q=>q.k==='gate'&&q.boss),b=require('src/engines/mega/bosses.js').begin(w,g),F=g.F,m=(g.L+g.R)/2,p=w.p;w.ev.length=0;w.foes.length=w.bad.length=0;
 Object.assign(b,{st:'live',hp:0,x:m+60,y:F,dir:-1,pose:'idle',big:1,pull:0,rot:0});Object.assign(p,{st:'script',x:m-60,y:F,vx:0,vy:0,dir:1,force:'idle',ground:true,inv:9999});w.god=true;
 w.pals=[id==='crush'?{who:'bowlzo',pose:'hurt',x:m-16,y:F,dir:1,rot:0,a:1,crack:0}:{who:'kc',pose:'idle',x:m-150,y:F,dir:1,a:0}];w.hero=id==='hold'||id==='fade'?{x:m-20,y:F,dir:1,pose:'guard',a:1}:null;w.glass=w.wall=w.ember=null;w.grey=w.black=w.white=w.lamp=w.aura=0;if(id!=='crush')GL.rest(w,m-20,F,EMBER(m));
 w.live={id,lines,t:0,n:0,m,F,line:-1,said:9,fast:false};return w;}
// one tick. The line that is being said: live.line, live.said = 0..1 of it, then the seconds since (megaShamb.js fills it from the voice; without a voice it is the time it takes to read)
function step(w){const v=w.live,S=SHOT[v.id],b=w.boss;w.ev.length=0;w.t++;if(w.shake>0)w.shake--;if(w.bolt&&++w.bolt.t>20)w.bolt=null;if(w.over)return;v.n++;b.t++;b.tt++;
 const L=v.lines[v.line];if(L&&!v.voice)v.said+=v.said<1?1/(60*(.9+L[2].length*.055)):1/60;else if(L&&v.said>=1)v.said+=1/60;
 const t0=v.t;let d=v.fast?5:S.rate?S.rate(t0):1;if(!v.fast)for(const [at,k] of S.hold)if(t0<=at&&t0+d>at&&v.said<k)d=Math.max(0,at-t0);
 v.t=t0+d;const on=X=>t0<X&&v.t>=X,say=i=>{if(!v.lines[i])return;v.line=i;v.said=0;v.voice=null;v.fast=false;ev(w,'say',0,0,i);};
 // what he fires bounces off
 w.shots=w.shots.filter(q=>{q.t++;q.x+=q.vx*d;if(q.x<b.x-38)return true;ev(w,'ping',q.x,q.y);return false;});
 S.at(w,v.t,{b,p:w.p,m:v.m,F:v.F,n:v.n,on,say});if(w.cine?.cut)v.cut=true;GL.step(w,d,(n,x,y,a)=>ev(w,n,x,y,a));if(v.t>=S.len)w.over={won:true,warp:true};}
// a tap: the line is over, on to the next one (or to the end of the shot), quickly but nothing is left out
const hurry=w=>{const v=w.live;if(v.n<14)return;v.said=9;v.voice=null;v.fast=true;};
Object.assign(exports,{begin,step,hurry,SHOT,STAND});
