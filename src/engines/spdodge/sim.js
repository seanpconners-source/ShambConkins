// SOUTH PARK · DODGEBALL rules, after the NES Super Dodge Ball: three on the court and one behind the other team's line. Side view with
// depth: x along the gym (team 0 left of the net line, team 1 right), y = depth (0 back wall .. D front), z = height. Pure and Node-testable;
// runs inside engines/act/rollback.js. Buttons: A = throw / catch (time it), B = pass / dodge. Full SUPER meter + a running or jumping
// throw = the character's own power shot (SHOTS). Knock out all three on the court to win.
const {rnd}=require('src/engines/act/rollback.js');
const DT=1/60,HX=520,D=190,OUT=600,B={A:1,B:2},clamp=(v,a,b)=>v<a?a:v>b?b:v,GR=900;
// kind of path: pierce (through everybody), wave, zig, multi (three balls), home (curves in), warp (vanishes, comes from behind), slam (drops from above)
const SHOTS={cartman:['BEEFCAKE!','pierce','#ff5a4a'],'sp-stan':['PUKE BALL','wave','#8ad04a'],'sp-kyle':['KICK THE BABY','zig','#ff8a5a'],'sp-kenny':['MMPH MMPH MMPH!','warp','#ff9a3a'],butters:['PROFESSOR CHAOS','zig','#9ad8ff'],'sp-craig':['PERU EYE BEAM','pierce','#5ab4ff'],'sp-tweek':['WAY TOO MUCH COFFEE','multi','#c98a4a'],'sp-token':['SICK BASS LINE','wave','#c08aff'],
 'sp-timmy':['TIMMAH!','pierce','#ffd23f'],'sp-jimmy':['WHAT A GREAT AUDIENCE','home','#7dff8a'],'sp-wendy':['DON’T MESS WITH WENDY','home','#ff8ad0'],'sp-pip':['BLOODY FRENCH!','slam','#ff3a3a'],'sp-chef':['SALTY CHOCOLATE BALLS','multi','#8a5a34'],'sp-mr-garrison':['MR. HAT SAYS HI','warp','#ff5a5a'],'sp-mr-mackey':['BALLS ARE BAD, MMKAY','wave','#7ae0c8'],'sp-pc-principal':['CHECK YOUR PRIVILEGE','pierce','#ffb03a'],
 randy:['I AM LORDE','wave','#d8a8ff'],'sp-jimbo':['IT’S COMING RIGHT FOR US','slam','#c8a04a'],'sp-barbrady':['NOTHING TO SEE HERE','warp','#8ab4ff'],'sp-sheila':['WHAT WHAT WHAT?!','multi','#ff6a4a'],'sp-terrance':['PULL MY FINGER','wave','#d8d84a'],'sp-phillip':['ASSISTED CROP DUSTING','multi','#c8d84a'],'sp-ike':['DON’T KICK THE BABY','zig','#7ab8ff'],'sp-scott-tenorman':['CHILI CON CARNAGE','home','#ff4a2a'],
 'sp-manbearpig':['SUPER CEREAL','slam','#a86a3a'],'sp-robert-smith':['DISINTEGRATION','home','#b88aff'],'sp-mr-hankey':['HOWDY HO!','zig','#a8743a'],towlie:['WANNA GET HIGH?','warp','#7ad8e8'],'sp-big-gay-al':['I’M SUPER!','multi','#ff8ae0']};
const TEAMS=[['cows','South Park Cows',['sp-stan','sp-kyle','cartman','sp-kenny'],'#3a7ad8'],['craig','Craig’s Gang',['sp-craig','sp-token','sp-tweek','sp-jimmy'],'#8a5ad8'],['wendy','Team Wendy',['sp-wendy','butters','sp-timmy','sp-pip'],'#d85a9a'],['staff','The Faculty',['sp-chef','sp-mr-garrison','sp-mr-mackey','sp-pc-principal'],'#3aa86a'],['adults','The Grown-Ups',['randy','sp-jimbo','sp-sheila','sp-barbrady'],'#c8862a'],['canada','O Canada',['sp-terrance','sp-phillip','sp-ike','sp-scott-tenorman'],'#d83a3a'],['freaks','The Freaks',['sp-manbearpig','sp-robert-smith','towlie','sp-mr-hankey'],'#5a5a6a']];
// strengths out of the roster: [hp, throw, speed]
const STAT={cartman:[78,1.2,.82],'sp-manbearpig':[84,1.25,.92],'sp-pc-principal':[76,1.15,.95],'sp-chef':[74,1.1,.9],'sp-kenny':[46,1.05,1.16],'sp-tweek':[50,.95,1.25],'sp-ike':[44,.95,1.3],'sp-pip':[56,1.3,1.05],'sp-timmy':[66,1,1.18],'sp-mr-hankey':[48,.95,1.22],towlie:[52,.9,1.1]};
const statOf=id=>STAT[id]||[60,1,1];
const HOME=[[-170,50],[-300,145],[-390,45]];
function init(seed,{teams=[0,1],mult=[1,1],time=120}={}){const st={rng:seed|0,t:0,n:0,time,P:[],balls:[],meter:[0,0],ctl:[0,4],pb:[0,0],phase:'tip',pt:0,win:-1,over:false,teams,ko:[0,0],cut:0,cutP:-1,ev:[]};
 for(let t=0;t<2;t++){const sd=t?1:-1;TEAMS[teams[t]][2].forEach((id,k)=>{const [hp,pw,sp]=statOf(id),q=k<3?[HOME[k][0]*-sd,HOME[k][1]]:[OUT*-sd,D/2];st.P.push({t,k,id,x:q[0],y:q[1],z:0,vx:0,vy:0,vz:0,hp:Math.round(hp*mult[t]),max:Math.round(hp*mult[t]),pw,sp,st:'idle',tm:0,f:-sd,run:0,ct:9,inv:0,hx:q[0],hy:q[1],out:k===3});});}
 // the tip-off: whoever got the coin toss starts with the ball
 st.balls=[newBall()];give(st,rnd(st)<.5?0:4);return st;}
const newBall=()=>({x:0,y:D/2,z:20,vx:0,vy:0,vz:0,h:-1,lt:-1,own:-1,pw:0,sup:'',t:0,m:0,tx:0,ty:0,pass:-1,sx:0,sy:0,ph:0,extra:0,by:-1});
function give(st,i){const b=st.balls[0];b.h=i;b.lt=-1;b.sup='';b.pass=-1;b.m=0;b.vx=b.vy=b.vz=0;st.ctl[st.P[i].t]=i;st.P[i].st='idle';st.P[i].run=0;}
const alive=(st,t)=>st.P.filter(p=>p.t===t&&!p.out&&p.hp>0);
const sideOf=p=>p.t?1:-1;
function pickTarget(st,p,iy){const L=st.P.map((q,i)=>[q,i]).filter(([q])=>q.t!==p.t&&!q.out&&q.hp>0);if(!L.length)return -1;let b=-1,bd=1e9;for(const [q,i] of L){const want=p.y+iy*110,d=Math.abs(q.y-want)*1.2+Math.abs(q.x-p.x)*(iy?.15:.45);if(d<bd){bd=d;b=i;}}return b;}
function launch(st,i,iy,sup){const p=st.P[i],b=st.balls[0],ti=pickTarget(st,p,iy);if(ti<0)return;const q=st.P[ti],run=clamp(p.run/.5,0,1),air=p.z>14?1:0,v=(560+150*run+90*air)*(.9+p.pw*.1)*(sup?1.22:1);
 Object.assign(b,{h:-1,lt:p.t,own:i,by:i,x:p.x+Math.sign(q.x-p.x)*22,y:p.y,z:p.z+44,t:0,m:1<<i,pass:-1,pw:(11+5*run+4*air)*p.pw*(sup?1.95:1),sup:sup?SHOTS[p.id]?.[1]||'pierce':'',extra:0});const dx=q.x-b.x,dy=q.y-b.y,d=Math.hypot(dx,dy)||1;b.vx=dx/d*v;b.vy=dy/d*v;const T=d/v;b.vz=(38-b.z)/T+.5*240*T;b.g=240;b.tx=ti;b.sx=b.x;b.sy=b.y;b.ph=0;b.v=v;
 st.ctl[q.t]=ti;p.st='throw';p.tm=.26;p.f=Math.sign(dx)||p.f;p.run=0;st.ev.push(['throw',i,sup?1:0]);
 if(sup){st.meter[p.t]=0;st.cut=.75;st.cutP=i;st.ev.push(['super',i]);if(b.sup==='multi'){for(const k of [-1,1]){const c={...newBall(),...b,extra:1,vy:b.vy+k*150,pw:b.pw*.55};st.balls.push(c);}b.pw*=.7;}if(b.sup==='slam'){b.vz=520;b.g=1150;const T2=(b.vz+Math.sqrt(b.vz*b.vz+2*b.g*(b.z-30)))/b.g;b.vx=dx/T2;b.vy=dy/T2;b.pw*=1.1;}}}
function pass(st,i,I){const p=st.P[i],b=st.balls[0];let best=-1,bs=-1e9;st.P.forEach((q,k)=>{if(q.t!==p.t||k===i||q.hp<=0)return;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,s=(Math.hypot(I.x,I.y)>.3?(dx*I.x+dy*I.y)/d*300:q.out?60:0)-d*.12;if(s>bs){bs=s;best=k;}});if(best<0)return;const q=st.P[best],d=Math.hypot(q.x-p.x,q.y-p.y),T=clamp(d/640,.32,1.0);Object.assign(b,{h:-1,lt:-1,own:i,by:i,x:p.x,y:p.y,z:p.z+50,vx:(q.x-p.x)/T,vy:(q.y-p.y)/T,g:GR,vz:(40-(p.z+50))/T+.5*GR*T,t:0,pass:best,sup:'',m:0,extra:0});p.st='throw';p.tm=.2;p.f=Math.sign(q.x-p.x)||p.f;st.ctl[p.t]=best;st.ev.push(['pass',i]);}
function hurt(st,i,b){const p=st.P[i],dmg=Math.max(4,Math.round(b.pw));p.hp-=dmg;const s=Math.sign(b.vx)||1;p.st='hurt';p.tm=.55;p.vx=s*(150+b.pw*7);p.vz=150+b.pw*6;p.z=Math.max(p.z,1);p.inv=.9;p.f=-s;const T=1-p.t;st.meter[T]=clamp(st.meter[T]+16,0,100);st.meter[p.t]=clamp(st.meter[p.t]+11,0,100);st.ev.push(['hit',i,dmg,b.sup?1:0,b.by]);
 if(p.hp<=0){p.hp=0;p.st='ko';p.tm=0;p.vx=s*330;p.vz=560;st.ko[T]++;st.ev.push(['ko',i,b.by]);if(!alive(st,p.t).length){st.phase='end';st.pt=0;st.win=T;st.ev.push(['win',T]);}}}
function step(st,inp){
 if(st.over)return;st.pt+=DT;if(st.cut>0){st.cut-=DT;for(let t=0;t<2;t++)st.pb[t]=inp[t]?.b||0;return;}
 if(st.phase==='tip'&&st.pt>.4)st.phase='play';if(st.phase==='end'&&st.pt>2.6){st.over=true;return;}
 if(st.phase==='play'){st.t+=DT;if(st.t>=st.time){const h=t=>st.P.reduce((a,p)=>a+(p.t===t&&!p.out?p.hp/p.max:0),0),a=h(0),b=h(1);st.phase='end';st.pt=0;st.win=Math.abs(a-b)<.01?-1:a>b?0:1;st.ev.push(['time',st.win]);}}
 const b=st.balls[0];
 for(let t=0;t<2;t++){const I=inp[t]||{x:0,y:0,b:0},pr=I.b&~st.pb[t];st.pb[t]=I.b;let ci=st.ctl[t],p=st.P[ci];
  if(p.hp<=0||p.out&&b.h!==ci&&b.pass!==ci){const L=st.P.map((q,i)=>[q,i]).filter(([q])=>q.t===t&&!q.out&&q.hp>0).sort((m,n)=>Math.abs(m[0].x-b.x)+Math.abs(m[0].y-b.y)-Math.abs(n[0].x-b.x)-Math.abs(n[0].y-b.y));if(L.length){ci=st.ctl[t]=L[0][1];p=st.P[ci];}}
  // a loose ball on our side: the closest of us runs for it
  if(b.h<0&&b.lt<0&&b.pass<0){const L=st.P.map((q,i)=>[q,i,Math.hypot(q.x-b.x,q.y-b.y)]).filter(([q])=>q.t===t&&q.hp>0&&(!q.out||Math.sign(b.x)!==sideOf(q)&&Math.abs(b.x)>HX-10)).sort((m,n)=>m[2]-n[2])[0];if(L&&L[1]!==ci&&L[2]<Math.hypot(p.x-b.x,p.y-b.y)-26){ci=st.ctl[t]=L[1];p=st.P[ci];}}
  if(st.phase!=='play'||p.st==='hurt'||p.st==='ko'||p.st==='dodge')continue;const has=b.h===ci;
  const mv=p.st==='throw'||p.st==='catch'?0:1,sp=(p.run>.28?265:178)*p.sp;p.vx+=((I.x*mv)*sp-p.vx)*DT*13;p.vy+=((I.y*mv)*sp*.72-p.vy)*DT*13;if(Math.abs(I.x)+Math.abs(I.y)>.6&&mv){p.run+=DT;}else p.run=0;if(Math.abs(I.x)>.2&&mv)p.f=Math.sign(I.x);
  if(p.st!=='throw'&&p.st!=='catch')p.st=Math.abs(p.vx)+Math.abs(p.vy)>30?'run':'idle';
  if(has){b.x=p.x+p.f*17;b.y=p.y;b.z=p.z+36;if(p.st!=='throw'){if(pr&B.A){const fwd=p.run>.24||p.z>10;launch(st,ci,Math.abs(I.y)>.3?Math.sign(I.y):0,st.meter[t]>=100&&fwd);}else if(pr&B.B)pass(st,ci,I);}}
  else if(mv){if(pr&B.A){p.st='catch';p.tm=.34;p.ct=0;p.vx=p.vy=0;p.f=b.h>=0||b.lt>=0?Math.sign(b.x-p.x)||p.f:p.f;st.ev.push(['try',ci]);}else if(pr&B.B){if(b.lt>=0&&b.lt!==t||Math.hypot(I.x,I.y)>.3){p.st='dodge';p.tm=.42;p.inv=.36;const l=Math.hypot(I.x,I.y);p.vx=l>.3?I.x/l*330:0;p.vy=l>.3?I.y/l*240:(p.y>D/2?-250:250);st.ev.push(['dodge',ci]);}else{p.vz=330;p.z=Math.max(p.z,.1);st.ev.push(['jump',ci]);}}}}
 // ---- bodies
 st.P.forEach((p,i)=>{p.ct+=DT;p.inv=Math.max(0,p.inv-DT);const con=st.ctl[p.t]===i&&!(p.out&&b.h!==i&&b.pass!==i);
  if(p.st==='ko'){p.tm+=DT;p.x+=p.vx*DT;p.z+=p.vz*DT;p.vz-=700*DT;return;}
  if(p.tm>0){p.tm-=DT;if(p.tm<=0&&p.st!=='run')p.st='idle';}
  if(!con&&p.st!=='hurt'&&p.st!=='dodge'&&p.st!=='throw'){// the others keep their spots, shuffle, and face the ball
   const T=st.t*.6+i*1.9;let tx=p.hx+Math.sin(T)*(p.out?6:34),ty=p.hy+Math.cos(T*1.3)*(p.out?60:26);if(p.out)ty=clamp(b.y,20,D-20);if(b.h>=0&&st.P[b.h].t!==p.t&&!p.out)tx-=Math.sign(-p.hx)*30*(st.P[b.h].out?-1:1);const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d>8){p.vx+=(dx/d*105*p.sp-p.vx)*DT*8;p.vy+=(dy/d*90*p.sp-p.vy)*DT*8;p.st='run';}else{p.vx*=.8;p.vy*=.8;p.st='idle';}p.f=Math.sign(b.x-p.x)||p.f;p.run=0;}
  if(p.st==='hurt'&&p.z<=0)p.vx*=1-5*DT;if(p.st==='dodge'){p.vx*=1-1.4*DT;p.vy*=1-1.4*DT;}
  p.x+=p.vx*DT;p.y=clamp(p.y+p.vy*DT,8,D-8);if(p.z>0||p.vz>0){p.vz-=980*DT;p.z+=p.vz*DT;if(p.z<=0){p.z=0;p.vz=0;}}
  const s=sideOf(p);if(p.out)p.x=clamp(p.x,s<0?HX+14:-OUT-40,s<0?OUT+40:-HX-14);else p.x=s<0?clamp(p.x,-HX+14,-16):clamp(p.x,16,HX-14);});
 // ---- the ball(s)
 for(const q of st.balls){if(q.h>=0||q.dead)continue;q.t+=DT;q.m|=0;const live=q.lt>=0;
  if(live&&q.sup){const L=Math.hypot(q.vx,q.vy)||1;q.ph+=DT;if(q.sup==='wave'){q.y=clamp(q.y+Math.cos(q.ph*11)*210*DT*1.4,6,D-6);}else if(q.sup==='zig'){if(Math.floor(q.ph/.13)!==Math.floor((q.ph-DT)/.13)){q.vy=(Math.floor(q.ph/.13)%2?1:-1)*330;}}else if(q.sup==='home'){const T=st.P[q.tx];if(T&&T.hp>0){const dx=T.x-q.x,dy=T.y-q.y,d=Math.hypot(dx,dy)||1;q.vx+=(dx/d*q.v-q.vx)*DT*4.4;q.vy+=(dy/d*q.v-q.vy)*DT*6;}}else if(q.sup==='warp'&&!q.wp&&q.ph>.2){const T=st.P[q.tx];q.wp=1;const s=Math.sign(q.vx)||1;q.x=T.x+s*190;q.y=T.y;q.vx=-s*q.v*.92;q.vy=0;st.ev.push(['warp',q.x,q.y]);}void L;}
  q.vz-=(q.g??GR)*DT;q.x+=q.vx*DT;q.y+=q.vy*DT;q.z+=q.vz*DT;if(q.sup&&q.sup!=='slam'&&q.z<30){q.z=30;q.vz=0;}
  if(q.y<4){q.y=4;q.vy=Math.abs(q.vy)*.7;}if(q.y>D-4){q.y=D-4;q.vy=-Math.abs(q.vy)*.7;}
  if(q.z<9){q.z=9;if(live&&!q.sup||q.sup==='slam'){q.lt=-1;q.sup='';if(q.extra)q.dead=1;}q.vz=Math.abs(q.vz)>90?-q.vz*.55:0;q.vx*=.72;q.vy*=.72;q.g=GR;if(q.pass>=0)q.pass=-1;if(Math.abs(q.vz)>0)st.ev.push(['bounce',q.x,q.y]);}
  if(q.z<=9.5){q.vx*=1-1.6*DT;q.vy*=1-1.6*DT;}
  const wall=OUT+70;if(Math.abs(q.x)>wall){q.x=Math.sign(q.x)*wall;q.vx=-q.vx*.42;q.lt=-1;if(q.sup){q.sup='';q.g=GR;}if(q.extra)q.dead=1;st.ev.push(['bounce',q.x,q.y]);}
  if(q.dead)continue;
  for(let i=0;i<st.P.length;i++){const p=st.P[i];if(p.hp<=0||p.st==='ko')continue;const r=live?30:34,hit=Math.abs(p.x-q.x)<r&&Math.abs(p.y-q.y)<(live?26:32)&&q.z>p.z-8&&q.z<p.z+74;if(!hit)continue;
   if(live&&p.t!==q.lt){if(p.out||q.m&1<<i)continue;const w=q.sup?.17:.3;if(p.st==='catch'&&p.ct<w+.0){st.ev.push(['catch',i,p.ct<.1?1:0,q.sup?1:0]);st.meter[p.t]=clamp(st.meter[p.t]+(p.ct<.1?42:28),0,100);if(q.extra){q.dead=1;}else{give(st,i);p.run=.3;}break;}
    if(p.inv>0||p.st==='dodge')continue;q.m|=1<<i;hurt(st,i,q);if(q.sup==='pierce'){q.pw*=.75;continue;}if(q.extra){q.dead=1;break;}q.lt=-1;q.sup='';q.g=GR;q.vx=-q.vx*.24;q.vz=210;q.vy*=.3;break;}
   if(q.extra)continue;
   if(!live||p.t===q.lt&&p.out&&!q.sup){if(q.by===i&&q.t<.3)continue;if(p.st==='hurt'||p.st==='dodge')continue;if(q.pass>=0&&p.t!==st.P[q.by].t&&q.z>62)continue;give(st,i);st.ev.push(['get',i]);break;}}}
 if(st.balls.length>1)st.balls=st.balls.filter((q,k)=>k===0||!q.dead&&q.t<2.4);
 // nobody can reach a ball that stopped behind a line with no outfielder there: the wall is close enough that somebody always can
 if(b.h>=0){const h=st.P[b.h];if(h.hp<=0||h.st==='hurt'&&h.tm<.5){b.h=-1;b.lt=-1;b.g=GR;b.vz=120;b.vx=h.vx*.3;}st.n++;if(st.n>60*9){launch(st,b.h,0,false);st.n=0;}}else st.n=0;}
// ---- CPU: input for team t
function bot(st,t,skill=.65,mem={}){const I={x:0,y:0,b:0},b=st.balls[0],p=st.P[st.ctl[t]],r=()=>{mem.s=(Math.imul((mem.s||7)|0,1103515245)+12345)&0x7fffffff;return mem.s/0x7fffffff;};if(st.phase!=='play'||st.cut>0)return I;mem.w=Math.max(0,(mem.w||0)-DT);
 if(b.h===st.ctl[t]){mem.plan??=.35+r()*(1.2-skill*.7);mem.ht=(mem.ht||0)+DT;const s=-sideOf(p);if(p.out){if(mem.ht>mem.plan){I.b=r()<.72?B.A:B.B;I.y=r()<.5?0:r()<.5?-1:1;mem.ht=0;mem.plan=null;}return I;}
  I.x=Math.abs(p.x)>70||mem.back<=0?s:0;if(mem.back===undefined)mem.back=r()<.6?.4:0;if(mem.back>0&&Math.abs(p.x)<150){I.x=-s;mem.back-=DT;}else mem.back=0;
  if(mem.ht>mem.plan&&(p.run>.3||Math.abs(p.x)<80)){I.b=B.A;I.y=[0,-1,1][Math.floor(r()*3)];mem.ht=0;mem.plan=null;mem.back=undefined;}else if(mem.ht>.2&&r()<.004){I.b=B.B;mem.ht=0;mem.plan=null;}return I;}
 mem.ht=0;mem.plan=null;
 let inc=null;for(const q of st.balls)if(q.h<0&&q.lt>=0&&q.lt!==t){const dx=p.x-q.x,tt=dx*q.vx>0?Math.abs(dx)/Math.max(90,Math.abs(q.vx)):9;if(tt<(inc?.tt??9)&&Math.abs(p.y-(q.y+q.vy*tt))<60)inc={tt,q};}
 if(inc){const at=inc.q.sup?.09:.13;if(mem.key!==inc.q.by+'|'+Math.round(inc.q.sx)){mem.key=inc.q.by+'|'+Math.round(inc.q.sx);const c=r();mem.do=c<.2+skill*(inc.q.sup?.22:.42)?'catch':c<.42+skill*.42?'dodge':'late';mem.err=(r()-.5)*(.22-skill*.16);}if(mem.do==='catch'&&inc.tt<at+mem.err)I.b=B.A;else if(mem.do==='dodge'&&inc.tt<.24){I.b=B.B;I.y=p.y>D/2?-1:1;}return I;}
 if(b.h<0&&b.lt<0&&b.pass<0){const dx=b.x-p.x,dy=b.y-p.y;I.x=clamp(dx/20,-1,1);I.y=clamp(dy/16,-1,1);return I;}
 // stay back from whoever holds it
 const h=b.h>=0?st.P[b.h]:null;if(h&&h.t!==t){const s=sideOf(p),far=s*(h.out?170:330);I.x=clamp((far-p.x)/80,-1,1);I.y=Math.sin(st.t*2.1+t)*.6;}return I;}
Object.assign(exports,{init,step,bot,TEAMS,SHOTS,HX,D,OUT,B,statOf,alive});
