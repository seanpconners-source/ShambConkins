// One play, start to finish: the ball is in the field (a hit, a steal with the catcher throwing, a pick-off) and nine fielders and up to four runners sort it
// out by the real rules: forces, tags, tagging up, doubling a runner off, the run that doesn't count on a force for the third out. Pure and stepped at
// 60 Hz; the picture is src/engines/ballgame.js. Runners live on one line: s = 0 home, 1 first ... 4 home again.
const R=require('src/engines/baseballRules.js');
const {BASES,POSITIONS,clamp}=R,DT=1/60,THROW=119,COVER={1:[2,0,3],2:[4,3,2],3:[5,4,0],4:[1,0,2]};
const air=(d,arm)=>d/(THROW*(.8+.36*arm))*(1+d/820);
const baseXY=b=>BASES[b%4],along=s=>{const b=Math.max(0,Math.min(3,Math.floor(s))),k=s-b,A=BASES[b%4],C=BASES[(b+1)%4];return {x:A.x+(C.x-A.x)*k,y:A.y+(C.y-A.y)*k};};
const runV=r=>21.5+8.5*r.speed,fieldV=r=>20.5+8*r.speed;
// o: {hit | null, start:'hit'|'steal'|'pick', bases:[runner|null x3], lead:[s offset x3], going:[bool x3], batter, fielders:[{id,r}x9], outs, park, rand, humanField, skill}
function makePlay(o){const rand=o.rand||Math.random,park=o.park||{},f=o.hit?R.flight(o.hit,2.6,park):null,skill=o.skill??.6;
 const P={t:0,f,ended:false,outs:0,runs:0,ev:[],scorers:[],hr:false,robbed:false,caught:false,landed:false,steer:null,act:false,throwTo:null,cmd:null,humanField:!!o.humanField,start:o.start||'hit',last:0,bestDive:null};
 const say=(type,x)=>P.ev.push({t:P.t,type,...x});
 P.fielders=POSITIONS.map((q,i)=>({i,k:q.k,x:q.x,y:q.y,hx:q.x,hy:q.y,id:o.fielders[i].id,r:o.fielders[i].r,st:'stand',stT:0,face:q.x>0?-1:1,down:0,react:(i===0||i===1?.5:.32)-.16*o.fielders[i].r.glove*(P.humanField?1:.6+.6*skill)}));
 const F=P.fielders;
 P.runners=[];const mk=(who,from,s,o2={})=>({who,id:who.id,r:who.r,from,s,g:from,v:0,st:'safe',forced:false,must:false,out:false,scored:false,batter:false,hold:0,slide:0,...o2});
 const occ=[true,!!o.bases[0],!!o.bases[1],!!o.bases[2]];
 for(let b=3;b>=1;b--)if(o.bases[b-1])P.runners.push(mk(o.bases[b-1],b,b+(o.lead?.[b-1]||0),{going:!!o.going?.[b-1],v:o.going?.[b-1]?runV(o.bases[b-1].r):0}));
 if(P.start==='hit')P.runners.push(mk(o.batter,0,0,{batter:true,g:1,st:'run',hold:.42}));
 const alive=r=>!r.out&&!r.scored,B0=P.runners.find(r=>r.batter);
 // forced to go: everybody between him and the batter was on base and is still alive, nobody has caught it
 const isForced=r=>{if(P.caught||P.start!=='hit'||r.out||r.scored||r.batter&&r.s>=1)return false;if(r.batter)return true;if(r.s>=r.from+1)return false;if(!B0||B0.out)return false;for(let b=1;b<r.from;b++){if(!occ[b])return false;const q=P.runners.find(z=>z.from===b);if(q&&q.out)return false;}return true;};
 const secsTo=(r,g)=>Math.max(0,(g-r.s))*90/runV(r.r)+(r.v<8?.25:0);
 // ---- the ball
 P.ball=P.start==='hit'?{mode:'flight',x:0,y:0,z:2.6}:P.start==='steal'?{mode:'held',h:1,since:.16,x:0,y:-4,z:4}:{mode:'held',h:0,since:0,x:0,y:60,z:5};
 const flat=()=>P.ball;
 let chase=null,chT=-1;
 const pick=()=>{let best=null;for(const q of F){if(q.down>0||q.k==='C'&&f.dist>34)continue;const it=R.intercept(f,q.x,q.y,fieldV(q.r),4,P.t<q.react?q.react-P.t:.06,P.t);if(q.k==='P'&&it.air)it.t+=.5;if(!best||it.t<best.it.t-.04)best={q,it};}return best;};
 const cover=b=>{for(const i of COVER[b===0?4:b])if(F[i]!==chase?.q&&!(P.ball.mode==='held'&&P.ball.h===i)&&F[i].down<=0)return F[i];return F[COVER[b===0?4:b][0]];};
 const throwBall=(q,b)=>{const T=baseXY(b),c=cover(b),d=Math.hypot(q.x-T.x,q.y-T.y),rush=P.t-P.ball.since<.2,wild=d>50&&rand()<(rush?.05:.018)*(1.4-q.r.arm);
  q.st='throw';q.stT=P.t;q.face=T.x>q.x?1:-1;P.ball={mode:'throw',from:{x:q.x,y:q.y},to:{x:T.x+(wild?(rand()<.5?-1:1)*(8+rand()*8):0),y:T.y+(wild?8:0)},base:b===0?4:b,t0:P.t+.2,T:Math.max(.12,air(d,q.r.arm)),by:q.i,cov:c.i,wild,x:q.x,y:q.y,z:5,arc:Math.min(16,d*.06)};P.throws=(P.throws||0)+1;P.last=P.t;say('throw',{by:q.i,base:b===0?4:b});};
 P.reachBase=(q,b,extra=0)=>{const T=baseXY(b),d=Math.hypot(q.x-T.x,q.y-T.y);return d<14?d/fieldV(q.r)+extra:.42+extra+air(d,q.r.arm);};
 function bestThrow(q){let best=null;for(const r of P.runners){if(!alive(r))continue;let b=null;if(r.must)b=r.from;else if(r.g>r.s+.02)b=r.g;else if(r.g<r.s-.02)b=r.g;if(b==null||b<1)continue;const rt=secsTo(r,b)||Math.abs(r.s-b)*90/runV(r.r),bt=P.reachBase(q,b);if(b>=r.s?bt<rt-.02:bt<rt){const w=(isForced(r)?1:.6)+b*.25+(b===4?.8:0);if(!best||w>best.w)best={b,w};}}return best?best.b:null;}
 function putOut(r,how,by){if(r.out||r.scored)return;const forced=isForced(r);r.out=true;r.st='out';P.outs++;P.last=P.t;say('out',{id:r.id,how,by,base:Math.round(r.g)});if((forced||how==='fly'||r.batter&&r.s<1)&&o.outs+P.outs>=3)P.forceThird=true;if(o.outs+P.outs>=3)finish('three');}
 function finish(why){if(P.ended)return;P.ended=true;P.why=why;const third=o.outs+P.outs>=3;let runs=P.runs;if(third&&P.forceThird)runs=0;const bases=[null,null,null];if(!third)for(const r of P.runners)if(alive(r)){const b=clamp(Math.round(r.s),1,3);if(!bases[b-1])bases[b-1]=r.who.id;}
  let kind;if(P.start!=='hit')kind=P.outs?'caught':P.start;else{const b=B0;kind=P.hr?'hr':b.out?'out':b.scored?'inside':b.s>=2.9?'triple':b.s>=1.9?'double':'single';if(kind==='single'&&P.outs)kind='fc';if((kind==='single'||kind==='double')&&P.error)kind='error';}
  const dist=f?Math.round(f.dist):0,big=P.outs>2?'TRIPLE PLAY!':P.outs===2?'DOUBLE PLAY!':null;
  P.sum={outs:P.outs,runs:P.hr?P.runners.filter(alive).length:runs,bases:P.hr?[null,null,null]:bases,kind,dist,dp:P.outs>1,robbed:P.robbed,dive:!!P.dived,caught:P.caught,
   text:P.hr?(P.runners.length>=4?'GRAND SLAM!':'HOME RUN!'):big||(P.robbed?'ROBBED!':kind==='out'?(P.caught?(P.dived?'WHAT A CATCH!':P.caughtBy>=6?'FLY OUT':(f.path.some(p=>p[3]>30)?'POPPED UP':'LINED OUT')):'OUT AT '+(P.outBase||'FIRST')+'!'):{single:'BASE HIT!',double:'DOUBLE!',triple:'TRIPLE!',inside:'INSIDE THE PARK!',fc:'FIELDER’S CHOICE',error:'ERROR!',caught:P.start==='pick'?'PICKED OFF!':'CAUGHT STEALING!',steal:'STOLEN BASE!',pick:'SAFE'}[kind])};}
 P.finish=finish;
 function hold(q,air){P.ball={mode:'held',h:q.i,since:P.t,x:q.x,y:q.y,z:4};P.last=P.t;P.hold1??=P.t;q.st='hold';q.stT=P.t;
  if(air){P.caught=true;P.caughtBy=q.i;say('catch',{by:q.i,dive:!!P.dived,robbed:P.robbed});B0.forced=false;putOut(B0,'fly',q.i);if(P.ended)return;for(const r of P.runners)if(alive(r)){if(Math.abs(r.s-r.from)>.03){r.must=true;r.g=r.from;r.st='run';}else{r.s=r.from;r.must=false;r.tagUp=P.t;}}}
  else say('field',{by:q.i});}
 // ---- runners
 const taken=(r,nb)=>nb<4&&P.runners.some(q=>q!==r&&alive(q)&&Math.ceil(q.g-1e-6)===nb&&q.from>=r.from);
 function decide(r,b){// standing on (or just reached) base b: go on?
  if(b>=4||!alive(r))return false;const nb=b+1;if(taken(r,nb))return false;
  if(P.cmd==='back'||r.wish==='stay')return false;if(P.cmd==='go'||r.wish==='go')return true;
  if(P.start==='pick')return false;if(P.start==='steal')return P.ball.mode==='loose'&&secsTo(r,nb)<2.6;
  const T=baseXY(nb),rt=90/runV(r.r)+(r.v<8?.3:0);let bt;const bl=P.ball;
  if(bl.mode==='held')bt=P.reachBase(F[bl.h],nb,.12);else if(bl.mode==='throw')bt=Math.max(0,bl.t0+bl.T-P.t)+(bl.base===nb?0:.55+air(Math.hypot(bl.to.x-T.x,bl.to.y-T.y),.6))+(bl.wild?1.4:0);
  else if(bl.mode==='loose')bt=1.2;else{const it=chase?.it||{t:P.t+2,x:bl.x,y:bl.y};bt=Math.max(0,it.t-P.t)+.62+air(Math.hypot(it.x-T.x,it.y-T.y),.55);}
  const brave=(o.outs+P.outs===2?.0:nb===4?.12:.18)-(o.runBold||0);return rt+brave<bt;}
 // the catcher drops back, the ball lands: everybody re-thinks
 P.go=(id,dir)=>{for(const r of P.runners)if(alive(r)&&(id==null||r.id===id)){if(r.must)continue;if(dir>0){r.wish='go';if(Math.abs(r.g-r.s)<.02&&r.s<4&&!taken(r,Math.round(r.s)+1)){r.g=Math.round(r.s)+1;r.st='run';}else if(r.g<r.s)r.g=Math.ceil(r.s-1e-6);}
   else{r.wish='stay';if(r.g>r.s&&!isForced(r)&&!(r.batter&&r.s<1)){const b=Math.floor(r.s+1e-6);r.g=Math.max(r.from,b);}}}P.last=P.t;};
 function stepRunner(r){if(!alive(r))return;if(r.hold>0){r.hold-=DT;return;}
  const inAir=P.start==='hit'&&!P.landed&&!P.caught&&f&&!P.hr&&o.outs+P.outs<2&&chase?.it?.air;
  if(!r.batter&&P.start==='hit'&&r.st==='safe'&&r.g===r.from&&!r.init){// the first move: contact play
   r.init=true;}
  if(!r.batter&&!r.must&&!P.caught&&P.start==='hit'&&!P.landed&&!P.hr){if(o.outs===2||r.going)r.g=r.from+1;else if(inAir){const deep=chase&&Math.hypot(chase.it.x,chase.it.y)>230;r.g=r.from+(r.from===3||deep&&r.from===2?0:.26);}else r.g=isForced(r)||f.path[20]?.[3]<4&&(r.from<3||o.outs>0&&rand()<.0)?r.from+1:r.g;}
  if(!r.must&&P.landed&&!P.caught&&!r.started&&!r.batter&&P.start==='hit'){r.started=true;if(isForced(r)||decide(r,r.from))r.g=r.from+1;else r.g=r.from;}
  if(!r.batter&&!P.caught&&P.landed&&isForced(r)&&r.g<r.from+1)r.g=r.from+1;
  if(P.start==='steal'&&r.going&&!r.started){r.started=true;r.g=r.from+1;}
  // tagging up on a deep one
  if(P.caught&&!r.must&&r.tagUp!=null&&r.g===r.from&&!r.tagged){r.tagged=true;const h=F[P.ball.h??0],nb=r.from+1;if(P.ball.mode==='held'&&(r.wish==='go'||r.from===3&&90/runV(r.r)+.25<P.reachBase(h,nb,.2)||r.from===2&&90/runV(r.r)+.5<P.reachBase(h,nb,.1)))r.g=nb;}
  // caught between bases with the ball ahead of him: turn round (unless he has to go)
  if(!isForced(r)&&!r.must&&!(r.batter&&r.s<1)&&r.wish!=='go'){const nb=Math.ceil(r.s-1e-6),bl=P.ball;if(r.g>r.s&&nb<=4&&r.g-r.s>.32){const T=baseXY(nb);const there=bl.mode==='held'&&Math.hypot(F[bl.h].x-T.x,F[bl.h].y-T.y)<9||bl.mode==='throw'&&bl.base===nb&&bl.t0+bl.T-P.t<secsTo(r,nb)-.35;if(there&&!r.turned&&!P.runners.some(q=>q!==r&&alive(q)&&q.from<r.from&&q.g===nb-1)&&r.g-r.s>(P.start==='steal'?.8:.55)){r.turned=1;r.g=nb-1;}}
   else if(r.g<r.s&&r.turned){const b=r.g,T=baseXY(b),bl=P.ball;if(bl.mode==='throw'&&bl.base===(b||4)&&r.s-b>.45&&r.turned<3){r.turned++;r.g=b+1;}}}
  const dir=Math.sign(r.g-r.s);if(!dir){r.v=0;r.st='safe';if(P.last<P.t-.4&&P.ball.mode!=='held'&&decide(r,Math.round(r.s))&&P.landed)r.g=Math.round(r.s)+1;return;}
  const vm=runV(r.r);r.v=Math.min(vm,r.v+vm*DT/.45);r.st='run';r.dir=dir;const d=Math.abs(r.g-r.s)*90;if(d<13&&(r.g>=2||dir<0)&&Number.isInteger(r.g)&&P.ball.mode!=='flight'){if(!r.slide){r.slide=P.t;say('slide',{id:r.id});}}else r.slide=0;
  const mv=r.v*DT/90;if(Math.abs(r.g-r.s)<=mv){r.s=r.g;r.slide=0;const b=Math.round(r.s);if(b>=4){r.scored=true;r.st='scored';P.runs++;P.scorers.push(r.id);P.last=P.t;say('score',{id:r.id});return;}
   if(!Number.isInteger(r.g)){r.v=0;r.st='safe';return;}
   if(r.must){r.must=false;r.tagUp=P.t;r.v=0;r.st='safe';say('safe',{id:r.id,base:b});return;}
   if(dir>0&&decide(r,b)&&!(P.start==='steal'&&P.ball.mode!=='loose')){r.g=b+1;r.wish=null;return;}r.v=0;r.st='safe';r.turned=0;if(P.ball.mode!=='flight')say('safe',{id:r.id,base:b});P.last=P.t;}
  else r.s+=dir*mv;}
 // ---- fielders
 function move(q,tx,ty,k=1){const dx=tx-q.x,dy=ty-q.y,d=Math.hypot(dx,dy);if(d<.4){if(q.st==='run')q.st='stand';return true;}const mv=Math.min(d,fieldV(q.r)*k*DT);q.x+=dx/d*mv;q.y+=dy/d*mv;q.st='run';if(Math.abs(dx)>.5)q.face=dx>0?1:-1;return false;}
 function tryDive(q,bp,bh){// a lunge: 8 ft in a third of a second
  const d=Math.hypot(bp.x-q.x,bp.y-q.y);if(q.down>0)return;if(bh>6.2||d<3.2&&bh>5){q.st='jump';q.stT=P.t;q.jump=P.t;q.down=.55;return;}
  q.st='dive';q.stT=P.t;q.down=1.05;const L=Math.max(.01,d),n=Math.min(8.5,d);q.dv={x:(bp.x-q.x)/L*n/.3,y:(bp.y-q.y)/L*n/.3};q.face=q.dv.x>=0?1:-1;P.dives=(P.dives||0)+1;say('dive',{by:q.i});}
 P.step=()=>{if(P.ended)return;P.t+=DT;const t=P.t,bl=P.ball;
  // where the ball is
  if(bl.mode==='flight'){const q=R.ballAt(f,t);bl.x=q.x;bl.y=q.y;bl.z=q.z;if(!P.landed&&f.landed&&t>=f.landed.t){P.landed=true;P.last=t;say('land',{x:bl.x,y:bl.y});}
   if(t-chT>.22){chT=t;const c=pick();if(!P.steerHeld||!chase||c.q!==chase.q&&!P.steer)chase=c;P.chase=chase;}}
  else if(bl.mode==='throw'){const k=clamp((t-bl.t0)/bl.T,0,1);bl.x=bl.from.x+(bl.to.x-bl.from.x)*k;bl.y=bl.from.y+(bl.to.y-bl.from.y)*k;bl.z=5+Math.sin(k*Math.PI)*bl.arc;
   if(k>=1){const c=F[bl.cov];if(!bl.wild&&Math.hypot(c.x-bl.x,c.y-bl.y)<9){c.x+=(bl.x-c.x)*.6;c.y+=(bl.y-c.y)*.6;const b=bl.base;P.ball={mode:'held',h:c.i,since:t,at:b,x:c.x,y:c.y,z:4};c.st='hold';c.stT=t;P.last=t;say('arrive',{by:c.i,base:b});}
    else{const d=Math.hypot(bl.to.x-bl.from.x,bl.to.y-bl.from.y)||1;P.ball={mode:'loose',x:bl.x,y:bl.y,z:1,vx:(bl.to.x-bl.from.x)/d*(bl.wild?46:14),vy:(bl.to.y-bl.from.y)/d*(bl.wild?46:14)};if(bl.wild){P.error=true;say('error',{by:bl.by});}P.last=t;}}}
  else if(bl.mode==='loose'){bl.x+=bl.vx*DT;bl.y+=bl.vy*DT;bl.vx*=.972;bl.vy*=.972;bl.z=Math.max(.2,bl.z-DT*3);const r=Math.hypot(bl.x,bl.y);if(bl.y<-32||r>380){bl.vx*=-.3;bl.vy*=-.3;}
   let best=null;for(const q of F){if(q.down>0)continue;const d=Math.hypot(q.x-bl.x-bl.vx*.4,q.y-bl.y-bl.vy*.4);if(!best||d<best.d)best={q,d};}chase=best&&{q:best.q,it:{x:bl.x+bl.vx*.3,y:bl.y+bl.vy*.3,t:t+best.d/25}};P.chase=chase;}
  else{const h=F[bl.h];bl.x=h.x+h.face*1.2;bl.y=h.y;bl.z=4;}
  // over the wall?
  if(f?.hr&&!P.hr&&bl.mode==='flight'){const e=f.path[f.path.length-1],left=e[0]-t;for(const q of F){if(q.i<6)continue;const d=Math.hypot(q.x-e[1],q.y-e[2]);if(left<.12&&d<9&&e[3]<(park.wallH||10)+3.4&&!P.robTry){P.robTry=true;const ok=P.humanField?(q.jump&&t-q.jump<.5||P.act):rand()<.1+.35*q.r.glove*skill;if(ok){q.st='jump';q.stT=t;q.down=.6;P.robbed=true;hold(q,true);return;}}}
   if(t>=e[0]){P.hr=true;P.last=t;say('hr',{dist:Math.round(f.dist)});for(const r of P.runners)if(alive(r))r.st='trot';finish('hr');return;}}
  // the fielders
  const human=P.humanField;for(const q of F){if(q.down>0){q.down-=DT;if(q.st==='dive'&&t-q.stT<.3){q.x+=q.dv.x*DT;q.y+=q.dv.y*DT;}if(q.down<=0)q.st='stand';}
   else if(t<q.react&&P.start==='hit')continue;
   else if(bl.mode==='held'&&bl.h===q.i){if(q.st==='throw')continue;if(human&&P.steer)move(q,q.x+P.steer.x*40,q.y+P.steer.y*40,.96);else{// walk it to a base that ends something, or run down a runner who is close
      let tgt=null;for(const r of P.runners){if(!alive(r))continue;const b=isForced(r)?Math.floor(r.s+1e-6)+1:r.must?r.from:null;if(b!=null){const T=baseXY(b),d=Math.hypot(q.x-T.x,q.y-T.y);if(d<24&&d/fieldV(q.r)<secsTo(r,b)+(r.must?Math.abs(r.s-b)*90/runV(r.r):0)&&(!tgt||d<tgt.d))tgt={...T,d};}else if(Math.abs(r.s-Math.round(r.s))>.05){const p=along(r.s),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<26&&(!tgt||d<tgt.d))tgt={x:p.x,y:p.y,d};}}
      if(tgt)move(q,tgt.x,tgt.y);else if(t-bl.since>.35)q.st='hold';}}
   else if((bl.mode==='flight'||bl.mode==='loose')&&chase&&q===chase.q&&!P.hr){const it=chase.it;if(human&&P.steer)move(q,q.x+P.steer.x*50,q.y+P.steer.y*50);else move(q,it.x,it.y);}
   else{let b=null;for(const g of [1,2,3,4])if(cover(g)===q){b=g;break;}if(b!=null&&(P.landed||P.start!=='hit'||t>.5)){const T=baseXY(b);move(q,T.x,T.y+(b===4?-1:0));}else if(q.i>=6&&(bl.mode==='flight'||bl.mode==='loose')&&chase&&chase.q.i>=6){move(q,q.x+(chase.it.x-q.x)*.4,Math.min(q.y+10,chase.it.y+30),.7);}else if(q.st==='run')q.st='stand';}}
  // getting to it
  if(bl.mode==='flight'||bl.mode==='loose'){const sp=bl.mode==='flight'&&f.path[Math.min(f.path.length-1,Math.floor(t*60)+1)],v=sp?Math.hypot(sp[1]-bl.x,sp[2]-bl.y)*60:20;
   for(const q of F){if(t<q.react*.6)continue;const d=Math.hypot(q.x-bl.x,q.y-bl.y),dive=q.st==='dive'&&t-q.stT<.42,jump=q.st==='jump'&&t-q.stT<.42,reach=dive?4.6:jump?4.4:q===chase?.q?4.4:3,top=dive?4.2:jump?11.5:7.6;
    if(q.down>0&&!dive&&!jump)continue;
    if(d<reach&&bl.z<top){const air=!P.landed&&bl.mode==='flight',hard=air?(dive?.16:.012):clamp((v-70)/420,0,.2);if(!air&&bl.mode==='flight'&&!q.tried&&rand()<hard*(1.25-q.r.glove)*1.3){q.tried=t;q.down=.45;q.st='bobble';q.stT=t;P.ball={mode:'loose',x:bl.x,y:bl.y,z:1,vx:(rand()-.5)*30,vy:12+rand()*14};P.error=true;say('bobble',{by:q.i});return;}
     if(air&&dive&&rand()<.2*(1.2-q.r.glove)){q.tried=t;continue;}if(q.tried&&t-q.tried<.5)continue;if(dive)P.dived=true;hold(q,air);if(P.ended)return;break;}}
   // the dive
   if(P.ball===bl&&chase){const q=chase.q,d=Math.hypot(q.x-bl.x,q.y-bl.y);
    if(P.act){P.act=false;let who=q,bd=d;for(const w of F){if(w.down>0)continue;const e=Math.hypot(w.x-bl.x,w.y-bl.y);if(e<bd){who=w;bd=e;}}const n=bl.mode==='flight'?R.ballAt(f,t+.22):bl;tryDive(who,n,n.z);}
    else if(!human&&q.down<=0&&!q.dt&&bl.mode==='flight'){const n=R.ballAt(f,t+.26),e=Math.hypot(q.x-n.x,q.y-n.y);if(e>5.4&&e<10.5&&n.z<3.6&&Math.hypot(n.x-bl.x,n.y-bl.y)>9&&chase.it.t-t>.55){q.dt=1;if(rand()<.12+.5*skill*q.r.glove)tryDive(q,n,n.z);}}}}
  P.act=false;
  // the man with the ball: outs he makes by standing or touching, then the throw
  if(P.ball.mode==='held'){const h=F[P.ball.h];if(h.down<=0||P.ball.since<t-.05){for(const r of [...P.runners]){if(!alive(r))continue;for(const b of [1,2,3,4]){const T=baseXY(b);if(Math.hypot(h.x-T.x,h.y-T.y)>3.4)continue;if(isForced(r)&&Math.floor(r.s+1e-6)+1===b){P.outBase=['','FIRST','SECOND','THIRD','HOME'][b];putOut(r,'force',h.i);}else if(r.must&&r.from===b&&r.s>b+.005)putOut(r,'doubled',h.i);if(P.ended)return;}
     if(alive(r)&&!(r.batter&&r.s<.02)&&Math.abs(r.s-Math.round(r.s))>.012&&!(P.start==='steal'&&t<.05)){const p=along(r.s),fresh=t-P.ball.since<.14;if(Math.hypot(h.x-p.x,h.y-p.y)<(fresh?2.6:4.6)){P.outBase=['HOME','FIRST','SECOND','THIRD','HOME'][clamp(Math.round(r.g),1,4)];putOut(r,'tag',h.i);if(P.ended)return;}}}}
   if(P.throwTo!=null&&h.st!=='throw'&&h.down<=.2){const b=P.throwTo;P.throwTo=null;const T=baseXY(b);if(Math.hypot(h.x-T.x,h.y-T.y)>4)throwBall(h,b);}
   else if(h.st!=='throw'&&h.down<=0&&!P.runners.every(r=>!alive(r)||Math.abs(r.s-r.g)<.001)){const w=P.start==='steal'&&P.t<1.5?.12:human?1.35:.47-.16*skill;if(t-P.ball.since>w&&(P.throws||0)<7){const b=bestThrow(h);if(b!=null){const T=baseXY(b);if(Math.hypot(h.x-T.x,h.y-T.y)>14)throwBall(h,b);}else if(t-P.ball.since>w+.25&&h.i>=6){const lead=P.runners.filter(r=>alive(r)&&r.g>=r.s).sort((a,c)=>c.s-a.s)[0];throwBall(h,lead?clamp(Math.ceil(lead.s+.01),2,4):2);}}}
   else if(h.i>=6&&h.st!=='throw'&&t-P.ball.since>(human?1.3:.4)&&P.runners.some(alive))throwBall(h,2);}
  for(const r of [...P.runners].sort((a,b)=>b.s-a.s))stepRunner(r);P.cmd=null;
  if(P.ended)return;const live=P.runners.filter(alive),still=live.every(r=>Math.abs(r.s-r.g)<.001&&!r.must);
  if(!live.length&&P.ball.mode!=='flight')finish('empty');else if(still&&P.ball.mode==='held'&&t-P.last>(F[P.ball.h].i>=6?2:.65)&&!P.steer)finish('settled');
  else if(f?.foul&&t>=(f.landed?.t??f.T))finish('foul');else if(t>26){for(const r of live)r.s=Math.round(r.s);finish('time');}};
 // a small picture of the play for the other phone / the replay
 P.snap=()=>({t:Math.round(P.t*100)/100,b:[P.ball.x,P.ball.y,P.ball.z].map(v=>Math.round(v*10)/10),m:P.ball.mode[0],f:F.map(q=>[Math.round(q.x*10)/10,Math.round(q.y*10)/10,['stand','run','throw','hold','dive','jump','bobble'].indexOf(q.st),q.face]),r:P.runners.map(r=>[r.id,Math.round(r.s*1000)/1000,r.out?2:r.scored?3:r.slide?4:r.st==='run'?1:0,r.dir||1]),o:P.outs,c:chase?chase.q.i:-1,l:f&&!P.landed&&!P.caught&&f.landed?[Math.round(f.landed.x),Math.round(f.landed.y),Math.round((f.landed.t-P.t)*100)/100]:0});
 return P;}
const ST=['stand','run','throw','hold','dive','jump','bobble'];
Object.assign(exports,{makePlay,along,baseXY,runV,fieldV,ST,DT});
