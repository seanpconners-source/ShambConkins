// Mega Mylo: the shots of the ending that MOVE, played in the arena at the bottom of the bag with the finished sheets, no controls (owner, Dec 31: "show loki zap down just before this slide...
// Let's show loki fade away when mylo yells his name. Suckulon starts charging towards mylo for the final blow.... it feels like its going to be the end for mylo.... then suddenly, the next slide").
// Pure rules, no drawing and no words: megaShamb.js stage('king',0,{live:id}) runs step(w) instead of the game and draws the result; data/megaStory.js {live:id} says where it stands in the story.
//   zap   Bowlzo holds the machine up as long as he can, it brushes him aside, rolls over Mylo and opens its mouth; then the lightning: Loki
//   fade  Loki stands in front of Mylo and grows thin; he turns round to the pup once; Mylo runs to him and through him. Nobody is left. The machine comes. The last thing one sees is something red
//   rush  the second half of `fade` alone (once the picture without Loki is there, he fades in the painting itself: scene.js `gone`)
// w.live {id,t}, w.pals = KC and Bowlzo {who,pose,x,y,dir,rot,a}, w.hero = Loki {x,y,dir,pose,a = how much of him is left, sheet = another of his sheets}, w.bolt {x,t} = the lightning, w.cine = where the picture looks
const {ev,clamp}=require('src/engines/mega/sim.js');
const E=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);},IN=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u;},OUT=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return 1-(1-u)*(1-u);};
const run=t=>'run'+(1+Math.floor(t/4)%4);
const SHOT={
 zap(w,t,{b,p,m,F}){const [bz]=w.pals,X=m-62;p.x=X;p.dir=1;p.force='scared';w.dark=Math.max(w.dark||0,.35);
  if(t===1){b.pose='slam';b.x=m+42;bz.x=m-16;bz.pose='hurt';ev(w,'inhale',b.x,F);w.shake=8;}
  // he holds it, and it pushes him back step by step
  if(t<46){b.x=m+42-9*E(t,8,46)+(t%4<2?.7:-.7);bz.x=m-16-9*E(t,8,46)+(t%4<2?-.6:.6);if(t%7===0)ev(w,'scrape',bz.x-6,F);if(t%15===14)w.shake=5;}
  if(t===46){ev(w,'crash',bz.x,F-20);ev(w,'boom',bz.x+12,F-16,.9);w.shake=14;b.pose='hose';}
  if(t>=46&&t<92){const u=(t-46)/46;bz.x=m-25-190*u;bz.y=F-Math.sin(Math.min(1,u*1.15)*Math.PI)*62+20*u;bz.rot=-u*9;}if(t>=92)bz.a=0;
  if(t===64){b.pose='move1';ev(w,'rev',b.x,F);}if(t>=64&&t<112){b.x=m+33-40*E(t,64,112);if(t%8===0)w.shake=Math.max(w.shake,4);}
  if(t===108){b.pose='inhale';ev(w,'swell',b.x,F);w.shake=10;}if(t>=108&&t<148)b.big=1+.16*E(t,108,140);if(t>112)w.dark=Math.min(1,w.dark+.03);if(t===126)ev(w,'omen',X,F);
  // the lightning
  if(t===150){const x=X+34;w.hero={x,y:F,dir:1,pose:'land',a:1};w.bolt={x,t:0};w.shake=26;ev(w,'bolt',x,F);b.pose='hurt';b.x0=b.x;b.big=1;p.force='hurt';}
  if(t>=150){b.x=b.x0+84*OUT(t,150,186);b.y=F-22*Math.sin(Math.PI*clamp((t-150)/30,0,1));if(t===180){w.shake=12;ev(w,'thump',b.x,F);}if(t===186)b.pose='idle';if(t>188)p.force='idle';}
  if(t===190)w.hero.pose='guard';if(t===202){w.hero.sheet='loki-stand';w.hero.pose='f5';ev(w,'draw',w.hero.x,F);ev(w,'saber',w.hero.x,F);}
  const g=E(t,96,140),q=E(t,150,166);w.cine={x:(m-8)*(1-g)+(X+26)*g+18*q,y:F-34,k:1.25+.42*g-.22*q,span:192-52*g+50*q,bars:1};return t>=240;},
 fade(w,t,c){if(t>164)return SHOT.rush(w,t-164,c);const {b,p,m,F}=c,L=w.hero,X0=m-54,LX=m-6;
  if(t===1){w.dark=.7;b.x=m+86;b.pose='idle';Object.assign(L,{x:LX,pose:'guard',a:1});p.x=X0;p.force='idle';p.dir=1;}
  if(t===14){b.pose='laugh';ev(w,'fading',LX,F);}
  // it takes him from the edges in; he lowers the blade and looks back at the pup
  if(t>=14&&t<118){const left=1-E(t,20,116);L.a=clamp(left*(t%9<2?.62:1),0,1);if(t%2===0)ev(w,'mote',LX+(w.rand()-.5)*20,F-4-w.rand()*32,left);}
  if(t===44)L.pose='idle';if(t===58)L.dir=-1;
  if(t===66)ev(w,'cry',p.x,F);if(t>=66&&t<100){p.x=X0+(LX+4-X0)*IN(t,60,100);p.force=t<92?run(t):'jump';p.y=t<92?F:F-3;}
  if(t===100){p.y=F;p.force='hurt';ev(w,'gone',LX,F);for(let j=0;j<16;j++)ev(w,'mote',LX+(w.rand()-.5)*22,F-3-w.rand()*34,.5);}if(t>=118)L.a=0;
  if(t>=100&&t<128)p.x=LX+4+9*OUT(t,100,118);if(t===128){p.force='idle';p.dir=-1;}if(t===150)p.dir=1;if(t===112||t===142)ev(w,'beat',p.x,F);
  const g=E(t,40,100);w.cine={x:(m+4)*(1-g)+(LX+4)*g,y:F-34,k:1.2+.42*g,span:216-76*g,bars:1};return false;},
 rush(w,t,{b,p,m,F}){const X=m+7,[kc]=w.pals;w.hero=null;
  if(t===1){w.dark=.7;b.x=m+86;b.y=F;b.dir=-1;b.pose='laugh';b.big=1;p.x=X;p.y=F;p.dir=1;p.force='idle';w.pull0=0;}
  if(t===24){b.pose='move1';ev(w,'rev',b.x,F);p.force='scared';}if(t>=24&&t<56){b.x=m+86+(t%4<2?.9:-.9)+10*E(t,24,54);if(t%6===0){w.shake=Math.max(w.shake,4);ev(w,'smoke',b.x+34,F-4);}}
  // full speed, the mouth wide open; for a moment nothing moves but him
  if(t===56){b.pose='move2';ev(w,'charge2',b.x,F);w.shake=12;}if(t>=56)b.x=m+96-62*IN(t,56,104);if(t===76){b.pose='inhale';ev(w,'maw',b.x,F);b.pull=-1;}if(t>=56){b.big=1+.5*E(t,60,104);w.dark=Math.min(1,w.dark+.02);if(t%5===0)w.shake=Math.max(w.shake,8);}
  if(t===84)p.force='hurt';if(t>=76)p.x=X+(b.x-X)*.05*IN(t,76,104);
  if(kc){kc.a=t>=92?1:0;kc.pose='dash';kc.dir=1;kc.x=m-150+140*OUT(t,92,104);kc.y=F-1;if(t===92)ev(w,'streak',kc.x,F);}
  const g=E(t,44,92);w.cine={x:(m+18)*(1-g)+(X+14)*g,y:F-34,k:1.35+.35*g,span:190-50*g,bars:1};return t>=104;}};
// slow motion: from here on only every n-th frame moves
const SLOW={zap:[136,150,3],fade:[164+88,1e9,3],rush:[88,1e9,3]};
function begin(w,id){const g=w.things.find(q=>q.k==='gate'&&q.boss),b=require('src/engines/mega/bosses.js').begin(w,g),F=g.F,m=(g.L+g.R)/2,p=w.p;w.ev.length=0;w.foes.length=w.bad.length=0;
 Object.assign(b,{st:'live',hp:0,x:m+60,y:F,dir:-1,pose:'idle',big:1,pull:0});Object.assign(p,{st:'script',x:m-60,y:F,vx:0,vy:0,dir:1,force:'idle',ground:true,inv:9999});w.god=true;
 w.pals=[id==='zap'?{who:'bowlzo',pose:'hurt',x:m-16,y:F,dir:1,rot:0,a:1}:{who:'kc',pose:'dash',x:m-150,y:F,dir:1,a:0}];w.hero=id==='fade'?{x:m-6,y:F,dir:1,pose:'guard',a:1}:null;w.live={id,t:0,n:0,m,F};return w;}
function step(w){const v=w.live;w.ev.length=0;w.t++;if(w.shake>0)w.shake--;if(w.over)return;const [a,z,n]=SLOW[v.id];if(v.t>=a&&v.t<z&&++v.n%n)return;v.t++;if(w.bolt&&++w.bolt.t>20)w.bolt=null;const b=w.boss;b.t++;b.tt++;if(SHOT[v.id](w,v.t,{b,p:w.p,m:v.m,F:v.F}))w.over={won:true,warp:true};}
Object.assign(exports,{begin,step,SHOT});
