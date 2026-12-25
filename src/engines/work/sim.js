// Workaholics: Get Weird, the rules (no drawing, no sound; runs in Node: tests/work-sim.mjs). One factory per stage kind:
//   const w=make(kind,cfg,seed); step(w,dt,input); w.ev = what just happened ([name,...]); w.over = null | {won,why}; w.score
//   bot(w,skill,dt,mem) -> the input a player of that skill would give (CPU opponents, tests)
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,PI=Math.PI;
const base=(kind,cfg,seed)=>({kind,cfg,r:rng(seed*7919+13),t:0,score:0,strikes:0,ev:[],over:null});
const end=(w,won,why)=>{if(w.over)return;w.over={won,why};w.ev.push(['over',won,why]);};
const strike=(w,why,...a)=>{w.strikes++;w.ev.push(['strike',why,...a]);if(w.strikes>=3)end(w,false,'fired');};

// ---- DESK: input.weird=[b,b,b] who is goofing off right now. Goofing fills w.weird, working fills w.sales. The boss walks by.
const RATE=1.95,COMBO=[0,1,1.3,1.75],CALLT=6.6;
function desk(cfg,seed){const w=base('desk',cfg,seed);w.dur=cfg.dur;w.weird=0;w.sales=0;w.g=[0,1,2].map(i=>({on:false,act:i,t:0,call:w.r()*3,ring:0,bust:0}));w.boss={st:'away',t:0,next:cfg.gap[0]+1.5,who:'boss',side:1};w.vipT=6+w.r()*5;return w;}
const WALKERS=['waymond','bill','jillian'];
function stepDesk(w,dt,I){const c=w.cfg,B=w.boss;w.t+=dt;B.t+=dt;
 const look=B.st==='look'&&B.who==='boss';let n=0;
 w.g.forEach((g,i)=>{if(g.bust>0){g.bust-=dt;g.on=false;return;}const on=!!I.weird?.[i];if(on&&!g.on){g.act=Math.floor(w.r()*4);g.t=0;w.ev.push(['goof',i,g.act]);}g.on=on;g.t+=dt;if(on)n++;});
 const rate=RATE*COMBO[n];w.g.forEach((g,i)=>{if(g.bust>0)return;if(g.on){w.weird=Math.min(c.weird,w.weird+rate*dt);w.score+=rate*dt*10*COMBO[n];if(g.ring>0){g.ring-=dt;if(g.ring<=0){g.ring=0;w.ev.push(['hangup',i]);}}}
  else{g.call+=dt*(g.ring>0?2.6:1);if(g.ring>0&&(g.ringOk=(g.ringOk||0)+dt)>1.1){g.ring=0;g.ringOk=0;w.sales+=1;w.score+=300;w.ev.push(['vip',i]);}if(g.call>=CALLT){g.call=0;w.sales++;w.score+=120;w.ev.push(['sale',i]);}}});
 if(n===3&&w.combo!==3)w.ev.push(['triple']);w.combo=n;
 if(c.vip&&(w.vipT-=dt)<=0){w.vipT=(1/c.vip)*(1.4+w.r()*1.4);const i=Math.floor(w.r()*3);if(!w.g[i].ring&&!w.g[i].bust){w.g[i].ring=3.6;w.g[i].ringOk=0;w.ev.push(['ring',i]);}}
 if(B.st==='away'&&B.t>=B.next){const f=w.r()<(c.fake||0);B.st='coming';B.t=0;B.who=f?WALKERS[Math.floor(w.r()*3)]:'boss';B.side=w.r()<.5?-1:1;B.warn=(f?1.5:1.35)+w.r()*.5;w.ev.push(['coming',B.who,B.side]);}
 else if(B.st==='coming'&&B.t>=B.warn){B.st='look';B.t=0;B.len=B.who==='boss'?1.3+w.r()*1.1:.9;w.ev.push(['look',B.who]);}
 else if(B.st==='look'){if(look&&B.t>.12&&!B.hit){const bad=w.g.map((g,i)=>g.on?i:-1).filter(i=>i>=0);if(bad.length){B.hit=true;for(const i of bad){w.g[i].bust=2.4;w.g[i].on=false;}w.weird=Math.max(0,w.weird-9);strike(w,'caught',bad);}}
  if(B.t>=B.len+(B.hit?.8:0)){if(look&&!B.hit){w.score+=60;w.ev.push(['clear']);}const again=B.who==='boss'&&!B.back&&w.r()<(c.back||0);B.st='away';B.t=0;B.hit=false;B.back=again;B.next=again?.75:lerp(c.gap[0],c.gap[1],w.r());w.ev.push(['gone',B.who]);}}
 if(w.weird>=c.weird&&w.sales>=c.sales){const left=Math.max(0,w.dur-w.t);w.score+=Math.round(left*25);end(w,true,'early');}
 else if(w.t>=w.dur)end(w,false,w.weird<c.weird?w.sales<c.sales?'nothing':'boring':'broke');}

// ---- CALL: input.pick = index of the button. w.cur = {id,line,opts,ok,light,t}
function call(cfg,seed,data){const w=base('call',cfg,seed);w.data=data;w.sales=0;w.n=0;w.pool=data.calls.map((_,i)=>i);for(let i=w.pool.length-1;i>0;i--){const j=Math.floor(w.r()*(i+1));[w.pool[i],w.pool[j]]=[w.pool[j],w.pool[i]];}w.row=0;w.gapT=.9;w.dur=cfg.n*cfg.time;return w;}
function nextCall(w){const c=w.data.calls[w.pool[w.n%w.pool.length]],red=w.r()<(w.cfg.listen||0)&&w.n>0,s=w.data.script[Math.floor(w.r()*w.data.script.length)],o=[{k:'ok',t:c[2]},{k:'no',t:c[3]},{k:'no',t:c[4]}];if(w.cfg.listen)o[1+Math.floor(w.r()*2)]={k:'script',t:s};for(let i=2;i>0;i--){const j=Math.floor(w.r()*(i+1));[o[i],o[j]]=[o[j],o[i]];}
 w.cur={who:c[0],line:c[1],opts:o.map(q=>q.t),kinds:o.map(q=>q.k),red,good:o.findIndex(q=>q.k===(red?'script':'ok')),t:0,time:w.cfg.time+Math.min(1.4,(c[1].length+c[2].length)*.012),pick:-1};w.n++;w.ev.push(['call',c[0],red]);}
function stepCall(w,dt,I){w.t+=dt;if(!w.cur){w.gapT-=dt;if(w.gapT<=0){if(w.n>=w.cfg.n)return end(w,w.sales>=w.cfg.need,w.sales>=w.cfg.need?'sold':'broke');nextCall(w);}return;}
 const c=w.cur;c.t+=dt;if(c.pick<0){let p=I.pick;if(p==null&&c.t>=c.time)p=9;if(p!=null&&c.t>.25){c.pick=p;c.at=c.t;const ok=p===c.good;if(ok){w.row++;w.sales++;const q=Math.round(100+160*clamp(1-c.t/c.time,0,1))*(1+Math.min(4,w.row-1)*.25);w.score+=Math.round(q);w.ev.push(['sold',Math.round(q),w.row]);}else{w.row=0;w.ev.push(['lost',p===9?'slow':c.red?'red':'no']);if(c.red&&p!==9)strike(w,'corporate');}}}
 else if(c.t>c.at+1.15){w.cur=null;w.gapT=.35;}}

// ---- SNEAK: input.go = keep moving, input.hop = one hop. The guard looks round; anything moving then is seen. Toys squeak underfoot.
function sneak(cfg,seed){const w=base('sneak',cfg,seed);w.dur=cfg.dur;w.x=0;w.v=0;w.hop=0;w.g={st:'away',t:0,next:1.6};w.toys=[];for(let i=0;i<cfg.toys;i++)w.toys.push({x:8+(cfg.len-14)*(i+.25+w.r()*.5)/cfg.toys,done:false});w.loot=[];for(let i=0;i<cfg.catch;i++)w.loot.push({x:6+(cfg.len-10)*(i+.5+w.r()*.3)/cfg.catch,k:Math.floor(w.r()*8),got:false});w.got=0;w.freeze=0;return w;}
const HOPT=.52;
function stepSneak(w,dt,I){const c=w.cfg,g=w.g;w.t+=dt;g.t+=dt;if(w.freeze>0){w.freeze-=dt;w.v=0;if(w.freeze<=0)w.ev.push(['up']);}
 else{if(I.hop&&w.hop<=0){w.hop=HOPT;w.ev.push(['hop']);}if(w.hop>0){w.hop-=dt;w.v=3.1;if(w.hop<=0){w.ev.push(['land']);w.v=I.go?2:0;}}else w.v+=((I.go?2.75:0)-w.v)*Math.min(1,dt*(I.go?5:13));if(w.v<.05&&!I.go)w.v=0;w.x+=w.v*dt;}
 for(const q of w.toys)if(!q.done&&Math.abs(q.x-w.x)<.42&&w.hop<=.06){q.done=true;w.ev.push(['squeak',q.x]);if(g.st!=='look'){g.st='turn';g.t=0;g.warn=.42;}}else if(!q.done&&w.x>q.x+.5){q.done=true;w.score+=60;w.ev.push(['over',null,'toy']);w.ev.pop();w.ev.push(['past']);}
 for(const q of w.loot)if(!q.got&&Math.abs(q.x-w.x)<.8){q.got=true;w.got++;w.score+=200;w.ev.push(['loot',q.k]);}
 if(g.st==='away'&&g.t>=g.next){if(w.r()<(c.fakeTurn||0)){g.st='twitch';g.t=0;w.ev.push(['twitch']);}else{g.st='turn';g.t=0;g.warn=c.warn||.72;w.ev.push(['turn']);}}
 else if(g.st==='twitch'&&g.t>.45){g.st='away';g.t=0;g.next=.35+w.r()*.8;}
 else if(g.st==='turn'&&g.t>=g.warn){g.st='look';g.t=0;g.len=lerp(c.look[0],c.look[1],w.r());g.hit=false;w.ev.push(['look']);}
 else if(g.st==='look'){if(!g.hit&&g.t>.1&&(w.v>.35||w.hop>0)){g.hit=true;w.freeze=1.3;w.x=Math.max(0,w.x-5);w.hop=0;strike(w,'seen');}if(g.t>=g.len){g.st='away';g.t=0;g.next=lerp(c.guard[0],c.guard[1],w.r());w.ev.push(['back']);if(!g.hit){w.score+=40;}}}
 if(w.x>=c.len){w.score+=600+Math.round(Math.max(0,w.dur-w.t)*30);end(w,true,'there');}else if(w.t>=w.dur)end(w,false,'slow');}

// ---- TOSS: input.throw={x,y} = where in the 0..1 picture it should land. Heads pop up on three rows; the boss must not be hit.
const ROWS=[{y:.3,s:.62,pts:200},{y:.47,s:.8,pts:140},{y:.65,s:1,pts:100}],TW=['bill','waymond','montez','jillian','karl'];
function toss(cfg,seed){const w=base('toss',cfg,seed);w.dur=cfg.dur;w.tg=[];w.shots=[];w.id=0;w.sp=.7;w.row=0;w.cool=0;w.n=0;return w;}
function stepToss(w,dt,I){const c=w.cfg;w.t+=dt;w.cool-=dt;w.sp-=dt*c.rate*(1+.35*w.t/w.dur);
 if(w.sp<=0&&w.tg.length<6){w.sp=.55+w.r()*.5;const R=Math.floor(w.r()*3),free=[0,1,2,3,4].filter(k=>!w.tg.some(q=>q.R===R&&Math.abs(q.k-k)<1));if(free.length){const k=free[Math.floor(w.r()*free.length)],bos=w.r()<c.boss,gold=!bos&&w.r()<.1,mv=!gold&&w.r()<.3?(k<2?1:k>2?-1:w.r()<.5?1:-1):0;w.tg.push({id:++w.id,R,k,x:.12+k*.19,who:bos?'boss':gold?'gold':TW[Math.floor(w.r()*TW.length)],t:0,life:(bos?1.7:gold?1.25:2.1+w.r()*.8)/Math.sqrt(c.rate),mv,hit:0});w.ev.push(['pop',w.id]);}}
 for(const q of w.tg){q.t+=dt;if(q.hit){q.hit+=dt;}else if(q.mv)q.x=clamp(q.x+q.mv*dt*.09*c.rate,.06,.94);}
 w.tg=w.tg.filter(q=>q.hit?q.hit<.75:q.t<q.life);
 if(I.throw&&w.cool<=0){w.cool=.24;w.shots.push({x:I.throw.x,y:I.throw.y,t:0,dur:.42,k:w.n%8,id:++w.id});w.n++;w.ev.push(['throw']);}
 for(const q of w.shots){q.t+=dt;if(q.t>=q.dur&&!q.done){q.done=true;let best=null,bd=1;for(const g of w.tg){if(g.hit)continue;const R=ROWS[g.R],up=Math.min(1,g.t*5,(g.life-g.t)*5);if(up<.4)continue;const d=Math.hypot((g.x-q.x)/(.085*R.s+.022),(R.y-.03*R.s-q.y)/(.12*R.s+.02));if(d<bd){bd=d;best=g;}}
   if(!best){w.row=0;w.ev.push(['miss',q.x,q.y]);}else{best.hit=.001;if(best.who==='boss'){w.row=0;w.score=Math.max(0,w.score-250);w.ev.push(['oops',best.x,best.R]);strike(w,'boss');}else{w.row++;const m=1+Math.min(4,Math.floor(w.row/4))*.25,p=Math.round((best.who==='gold'?400:ROWS[best.R].pts)*m);w.score+=p;w.ev.push(['hit',best.x,best.R,p,best.who,w.row]);}}}}
 w.shots=w.shots.filter(q=>q.t<q.dur+.25);
 if(w.score>=c.need&&!w.made){w.made=true;w.ev.push(['made']);}if(w.t>=w.dur)end(w,w.score>=c.need,w.score>=c.need?'won':'short');}

// ---- JUMP: tap = legs, input.leap = off the edge, input.tuck = held: spin. Three jumpers, one jump each. metres and seconds.
const ROOF=4.6,EDGE=9;
function jump(cfg,seed){const w=base('jump',cfg,seed);w.k=0;w.res=[];w.dur=60;setJump(w);return w;}
function setJump(w){const c=w.cfg;w.j={st:'run',x:0,y:0,vx:1.2,vy:0,a:0,va:0,t:0,leg:0,flips:0,tuck:0};w.d=c.dist[w.k];w.size=c.size;w.windV=(c.wind||0)*(w.r()*2-1);w.ev.push(['ready',w.k]);}
function stepJump(w,dt,I){w.t+=dt;const j=w.j,c=w.cfg;j.t+=dt;
 if(j.st==='run'){if(I.tap){j.vx=Math.min(8.6,j.vx+.95);j.leg^=1;w.ev.push(['step',j.vx]);}j.vx=Math.max(1,j.vx-dt*(1.1+j.vx*.16));j.x+=j.vx*dt;const near=EDGE-j.x;
  if(I.leap&&j.x>2){const good=clamp(1-Math.max(0,near)/1.6,0,1);j.st='air';j.good=good;j.vy=4.6+2.4*good;j.vx*=.86+.18*good;j.t=0;w.ev.push(['leap',good]);}
  else if(j.x>=EDGE){j.st='air';j.vy=.6;j.good=0;j.trip=true;j.va=2.2;j.t=0;w.ev.push(['trip']);}}
 else if(j.st==='air'){const g=9.6,want=I.tuck?8.6:1.15;j.va+=(want-j.va)*Math.min(1,dt*(I.tuck?7:9));j.tuck+=((I.tuck?1:0)-j.tuck)*Math.min(1,dt*12);j.a+=j.va*dt;const f=Math.floor((j.a+.5)/(2*PI));if(f>j.flips){j.flips=f;w.ev.push(['flip',f]);}j.vx+=w.windV*dt;j.vy-=g*dt;j.x+=j.vx*dt;j.y+=j.vy*dt;
  if(j.y<=-ROOF){j.y=-ROOF;const off=j.x-(EDGE+w.d),q=Math.abs(off)/(w.size/2),a=((j.a%(2*PI))+3*PI)%(2*PI)-PI,feet=Math.cos(a),inn=q<=1,clean=Math.abs(feet);// feet or head first is clean, flat is a belly flop
   let p=0,name='MISSED THE POOL';if(inn){const dive=feet<-.7,st=clean>.93?'PERFECT':clean>.7?'CLEAN':clean>.35?'SPLASHY':'BELLY FLOP';p=Math.round((300+400*(1-q)+j.flips*320+(dive?160:0)+(j.good>.75?150:0))*(clean>.93?1.3:clean>.7?1.1:clean>.35?.85:.55));name=st+(dive&&clean>.7?' DIVE':'');}else{p=q<1.5?80:0;w.miss=(w.miss||0)+1;}
   w.score+=p;j.st='down';j.t=0;j.p=p;j.name=name;j.inn=inn;j.off=off;w.res.push({p,name,flips:j.flips,inn});w.ev.push([inn?'splash':'crash',p,name,clean]);}}
 else if(j.t>2.1){if(w.k<2){w.k++;setJump(w);}else end(w,w.score>=c.need,w.score>=c.need?'won':'short');}}

// ---- RIDE: input.lean -1..1, input.show = one arm up (double points, wobblier). The dragon bucks to the beat; tip past the edge = off.
function ride(cfg,seed){const w=base('ride',cfg,seed);w.dur=cfg.dur;w.a=0;w.va=0;w.bt=1.4;w.beat=0;w.down=0;w.tele=0;w.streak=0;return w;}
const TIP=1.02;
function stepRide(w,dt,I){const c=w.cfg;w.t+=dt;if(w.down>0){w.down-=dt;if(w.down<=0){w.a=0;w.va=0;w.bt=1.2;w.ev.push(['mount']);}}
 else{const k=c.buck*(1+.45*w.t/w.dur),show=!!I.show;w.bt-=dt;if(w.bt<=.5&&!w.tele){w.tele=(w.r()<.5?-1:1);if(Math.abs(w.a)>.45)w.tele=-Math.sign(w.a)*(w.r()<.25?-1:1);w.ev.push(['tele',w.tele]);}
  if(w.bt<=0){w.va+=w.tele*(1.15+w.r()*.55)*k;w.ev.push(['buck',w.tele,k]);w.tele=0;w.beat++;w.bt=Math.max(.78,1.65-.5*w.t/w.dur-(w.r()<.2?.35:0));}
  const lean=clamp(I.lean||0,-1,1);w.va+=(w.a*(show?5.2:3.4)+lean*7.4*(show?.82:1)-w.va*1.5)*dt;w.a+=w.va*dt;w.streak+=dt;const st=clamp(1-Math.abs(w.a)/TIP,0,1),m=(show?2.3:1)*(1+Math.min(1,w.streak/14));w.mult=m;w.score+=dt*46*m*(.6+.4*st);
  if(Math.abs(w.a)>TIP){w.down=1.9;w.side=Math.sign(w.a);w.streak=0;w.ev.push(['fall',w.side]);strike(w,'fell');}}
 if(w.score>=c.need&&!w.made){w.made=true;w.ev.push(['made']);}if(w.t>=w.dur)end(w,w.score>=c.need,w.score>=c.need?'won':'short');}

const MAKE={desk,call,sneak,toss,jump,ride},STEP={desk:stepDesk,call:stepCall,sneak:stepSneak,toss:stepToss,jump:stepJump,ride:stepRide};
const make=(kind,cfg,seed,data)=>MAKE[kind](cfg,seed,data);
function step(w,dt,I={}){w.ev.length=0;if(!w.over)STEP[w.kind](w,dt,I);return w;}
const stars=w=>w.over?.won?clamp(3-w.strikes-(w.kind==='jump'?(w.miss||0):0)+(w.cfg.need&&w.score>w.cfg.need*1.35?1:0),1,3):0;

// ---- players of a given skill (0..1)
function bot(w,k,dt,m={}){const R=m.r||(m.r=rng(m.seed||77)),slow=1-k;m.t=(m.t||0)-dt;
 if(w.kind==='desk'){const B=w.boss,danger=B.st==='look'&&B.who==='boss'||B.st==='coming'&&(B.who==='boss'||R()<.004+slow*.02);if(danger){if(m.late==null)m.late=(B.st==='coming'?.25:.05)+R()*(.3+slow*1.5);m.late-=dt;}else m.late=null;const safe=danger&&m.late<=0||B.st==='coming'&&B.who==='boss'&&B.t>B.warn-.25*k;
  if(m.t<=0){m.t=1+R()*1.2;const needS=w.sales<w.cfg.sales*(w.t/w.dur)*1.05;m.n=w.weird>=w.cfg.weird?0:needS?(R()<.5?1:0):(R()<.25+.6*k?3:2);m.o=[0,1,2].sort(()=>R()-.5);}
  return {weird:[0,1,2].map(i=>!safe&&!(w.g[i].ring>0&&R()<.95)&&(m.o||[]).indexOf(i)<(m.n||0)&&(m.o||[]).indexOf(i)>=0)};}
 if(w.kind==='call'){const c=w.cur;if(!c||c.pick>=0){m.at=null;return {};}if(m.at==null)m.at=1.4+R()*(1.2+slow*4);return c.t>=m.at?{pick:R()<.55+.43*k?c.good:(c.good+1)%3}:{};}
 if(w.kind==='sneak'){const g=w.g,see=g.st==='look'||g.st==='turn';if(see){if(m.late==null)m.late=.08+R()*(.18+slow*.55);m.late-=dt;}else m.late=null;const toy=w.toys.find(q=>!q.done&&q.x-w.x>0&&q.x-w.x<.95),stop=see&&m.late<=0;return {go:!stop,hop:!stop&&!see&&!!toy&&R()<.3+.7*k&&g.next-g.t>.3};}
 if(w.kind==='toss'){if(m.t>0)return {};m.t=.42+R()*(.3+slow*.9);const L=w.tg.filter(q=>!q.hit&&q.t>.2&&q.life-q.t>.45&&(q.who!=='boss'||R()<slow*.06)&&!w.shots.some(s=>Math.hypot(s.x-q.x,s.y-ROWS[q.R].y)<.09));if(!L.length)return {};const q=L[Math.floor(R()*L.length)],e=slow*.12+.03;return {throw:{x:q.x+q.mv*.04+(R()-.5)*2*e,y:ROWS[q.R].y-.03*ROWS[q.R].s+(R()-.5)*2*e}};}
 if(w.kind==='jump'){const j=w.j;if(j.st==='run'){m.f=null;const T=EDGE+w.d,g=9.6,vy=6.8,tf=(vy+Math.sqrt(vy*vy+2*g*ROOF))/g,need=(T-EDGE+.3)/tf/1.03;m.tap=(m.tap||0)-dt;const tap=m.tap<=0&&j.vx<need+(R()-.5)*slow*2;if(tap)m.tap=.09;if(m.edge==null)m.edge=.12+R()*(.15+slow*1.1);return {tap,leap:EDGE-j.x<m.edge+j.vx*.01};}
  if(j.st==='air'){m.edge=null;const left=(j.vy+Math.sqrt(Math.max(0,j.vy*j.vy+2*9.6*(j.y+ROOF))))/9.6,end2=j.a+1.6*left,near=Math.abs(((end2%(2*PI))+3*PI)%(2*PI)-PI);if(m.f==null)m.f=R()<.25+.7*k?1:0;const can=left>.42;return {tuck:!!m.f&&can&&(left>.62||near>.5)};}return {};}
 if(w.kind==='ride'){if(m.q==null)m.q=[];m.q.push([w.a,w.va,w.tele]);const lag=Math.round((.09+slow*.24)/dt),s=m.q[Math.max(0,m.q.length-1-lag)];if(m.q.length>200)m.q.splice(0,100);return {lean:clamp(-(s[0]*2.6+s[1]*.95+s[2]*.35*k),-1,1),show:Math.abs(s[0])<.2+.25*k&&R()<.96&&k>.35};}
 return {};}
Object.assign(exports,{make,step,bot,stars,rng,clamp,lerp,ROWS,ROOF,EDGE,TIP,HOPT,CALLT,COMBO});
