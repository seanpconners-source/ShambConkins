// LEGENDS OF THE HIDDEN TEMPLE: the Temple Games as pure simulations (60 Hz, no pictures). Two teams, side 0 = yours, side 1 = the other team (played
// in here by brain()). sim = {init(seed,{kind,who,skill,solo}),step(st,[in0,in1]),bot} for act/rollback.js; who = 0|1 plays a game for one player,
// 2 = both of you (a game for two: each has a job, `solo` = one person does the lot). st.pts = the score, st.win = 0 | 1 | -1 (a tie) at the end.
//  climb: tap the lit side · puzzle: tap tiles to turn them · throw: tap a hole · slope: tap left or right of the runner · barrel: lean
//  bungee: tap fast, stop to grab · hoist: drag (one up/down, one left/right) · catapult: hold and let go, catch · tug: tap on the beat
const {rnd}=require('src/engines/act/rollback.js');
const {hands,robot,cl}=require('src/engines/temple/input.js');
const DT=1/60,HOLDS=9,COLS=4,ROWS=3,HOLES=6,SECS=60;
const KIND={climb:{duo:0},puzzle:{duo:0},throw:{duo:0},slope:{duo:0},barrel:{duo:0},bungee:{duo:0},hoist:{duo:1},catapult:{duo:1},tug:{duo:1}};
const R=m=>{m.s=(Math.imul(m.s||77,1103515245)+12345)&0x7fffffff;return m.s/0x7fffffff;};
const SHELF=[[.5,.2],[.68,.12],[.86,.2],[.58,.46],[.76,.4],[.92,.5]],BOAT=[.03,.29],FAR=[.5,.72,.94];
function init(seed,{kind='climb',who=0,skill=.5,solo=false,cat=false}={}){
 const st={sd:(seed&0xffff)||1,rng:(seed|0)||1,n:[0,0],t:0,left:SECS,kind,who:KIND[kind].duo?2:who,solo,sk:skill,cat,pts:[0,0],ev:[],over:false,win:-1,endT:0,mem:{s:(seed*7+13)&0xffff},round:1};const r=()=>rnd(st);
 const mk=()=>({stun:0,at:0});st.S=[mk(),mk()];
 if(kind==='climb'){for(const s of st.S)Object.assign(s,{h:0,mode:'up',next:r()<.5?-1:1,last:0});}
 if(kind==='puzzle'){const rot=Array.from({length:COLS*ROWS},()=>1+Math.floor(r()*3));st.S.forEach(s=>{s.rot=rot.slice();s.turns=0;});}
 if(kind==='throw'){st.S.forEach(s=>{s.up=Array(HOLES).fill(null);s.fly=[];s.cd=0;s.sp=.7;});}
 if(kind==='slope'){st.S.forEach(s=>{Object.assign(s,{lane:1,x:1,p:0,rocks:[],sp:.8,inv:0});});}
 if(kind==='barrel'){st.kick=[r()*7,r()*7,r()*7];reset(st);}
 if(kind==='bungee'){st.S.forEach(s=>{Object.assign(s,{x:0,v:0,idle:9,got:0,mode:'run'});});}
 if(kind==='hoist'){st.S.forEach(s=>{Object.assign(s,{x:.4,y:.5,vx:0,vy:0,tx:.4,ty:.5,item:-1,shelf:SHELF.map(()=>1),back:SHELF.map(()=>0)});});}
 if(kind==='catapult'){st.S.forEach(s=>{Object.assign(s,{x:.65,tx:.65,c:-1,cd:.4,fly:[],dir:1,goal:solo?0:.7});});}
 if(kind==='tug'){st.pos=0;st.beat=0;st.bt=1.2;st.gap=.86;st.S.forEach(s=>{s.hit=[0,0];s.heave=0;s.q=0;});}
 return st;}
function reset(st){st.S.forEach(s=>Object.assign(s,{a:(rnd(st)-.5)*.12,va:0,down:false,at:0}));st.rt=0;}
const fin=(st,w)=>{if(st.endT)return;st.win=w;st.endT=.001;st.ev.push(['end',w]);};
const point=(st,i,n=1)=>{st.pts[i]=Math.max(0,st.pts[i]+n);st.ev.push([n>0?'point':'minus',i,n]);};
// ---------- one side for one tick. c = {L,R,tap,x,y}; for a game for two c = [first player's, second player's]
const PLAY={
 climb(st,i,s,c){s.at+=DT;if(s.stun>0){s.stun-=DT;return;}
  if(s.mode==='up'){if(c.tap){const side=c.x<.5?-1:1;if(side===s.next){s.h++;s.last=side;s.at=0;s.next=rnd(st)<.68?-side:side;st.ev.push(['hold',i,side]);if(s.h>=HOLDS){s.mode='take';s.at=0;}}else{s.h=Math.max(0,s.h-1);s.stun=.28;st.ev.push(['slip',i]);}}}
  else if(s.mode==='take'){if(s.at>.3){s.mode='down';s.at=0;st.ev.push(['take',i]);}}
  else{s.h-=DT*(s.fast>0?15:7.5);if(c.tap)s.fast=.22;s.fast=(s.fast||0)-DT;if(s.h<=0){s.h=0;s.mode='up';s.at=0;s.next=rnd(st)<.5?-1:1;point(st,i);}}},
 puzzle(st,i,s,c){if(c.tap){const k=Math.min(ROWS-1,Math.floor(c.y*ROWS))*COLS+Math.min(COLS-1,Math.floor(c.x*COLS));s.rot[k]=(s.rot[k]+1)&3;s.turns++;st.ev.push(['turn',i,k,s.rot[k]===0]);st.pts[i]=s.rot.filter(v=>!v).length;if(st.pts[i]===COLS*ROWS)fin(st,i);}},
 throw(st,i,s,c){s.cd-=DT;s.sp-=DT;const k=1-st.left/SECS;if(s.sp<=0){s.sp=(1.85-.7*k)*(.75+rnd(st)*.5);const free=s.up.map((v,q)=>v?-1:q).filter(q=>q>=0);if(free.length){const h=free[Math.floor(rnd(st)*free.length)];s.up[h]={t:0,T:1.55-.45*k,no:rnd(st)<(st.cat?.3:.16),hit:0};st.ev.push(['peek',i,h]);}}
  s.up.forEach((u,h)=>{if(u){u.t+=DT;if(u.t>u.T||u.hit&&u.t>u.hit+.32)s.up[h]=null;}});
  if(c.tap&&s.cd<=0){const h=Math.min(1,Math.floor(c.y*2))*3+Math.min(2,Math.floor(c.x*3));s.cd=.3;s.fly.push({h,t:0});st.ev.push(['throw',i,h]);}
  for(const f of s.fly){f.t+=DT;if(f.t>=.3){f.done=1;const u=s.up[f.h];if(u&&!u.hit){u.hit=u.t;if(u.no){point(st,i,-1);st.ev.push(['bad',i,f.h]);}else{point(st,i);st.ev.push(['hit',i,f.h]);}}else st.ev.push(['miss',i,f.h]);}}s.fly=s.fly.filter(f=>!f.done);},
 slope(st,i,s,c){s.at+=DT;s.inv-=DT;const k=1-st.left/SECS;if(c.tap&&s.stun<=0&&s.p<1){const d=c.x<.5?-1:1;const n=Math.max(0,Math.min(2,s.lane+d));if(n!==s.lane){s.lane=n;st.ev.push(['step',i,d]);}}s.x+=(s.lane-s.x)*Math.min(1,DT*15);
  s.sp-=DT;if(s.sp<=0){s.sp=(.92-.26*k)*(.8+rnd(st)*.5);const a=Math.floor(rnd(st)*3),two=rnd(st)<.3+.3*k;s.rocks.push({l:a,y:1.12,v:.42+.16*k+rnd(st)*.08,r:rnd(st)*7});if(two)s.rocks.push({l:(a+1+Math.floor(rnd(st)*2))%3,y:1.14,v:s.rocks[s.rocks.length-1].v,r:rnd(st)*7});}
  for(const q of s.rocks)q.y-=q.v*DT;s.rocks=s.rocks.filter(q=>q.y>-.15);
  if(s.stun>0){s.stun-=DT;s.p=Math.max(0,s.p-.5*DT);return;}
  if(s.p>=1){if(s.at>.55){s.p=0;s.at=0;s.inv=.8;}return;}
  s.p+=DT/4.9;if(s.p>=1){s.p=1;s.at=0;point(st,i);return;}
  if(s.inv<=0)for(const q of s.rocks)if(Math.abs(q.y-s.p)<.045&&Math.abs(q.l-s.x)<.55){s.stun=.6;s.inv=1.5;st.ev.push(['ouch',i]);break;}},
 barrel(st,i,s,c){if(s.down){s.at+=DT;return;}const t=st.t,k=st.rt,e=(Math.sin(t*1.9+st.kick[0]+i)+.8*Math.sin(t*3.1+st.kick[1]+i*2)+.6*Math.sin(t*4.7+st.kick[2]))*(.8+k*.11);s.va+=((4.2+k*.22)*s.a+e+(c.R?6.8:0)-(c.L?6.8:0))*DT;s.va*=Math.exp(-1.05*DT);s.a+=s.va*DT;if(Math.abs(s.a)>=1){s.down=true;s.at=0;st.ev.push(['fall',i]);}},
 bungee(st,i,s,c){s.at+=DT;s.idle+=DT;if(s.mode==='run'){if(c.tap){s.v+=.25;s.idle=0;st.ev.push(['foot',i]);}s.v-=(.1+.8*s.x*s.x+.28*s.x)*DT;s.v*=Math.exp(-1.6*DT);s.x=Math.max(0,Math.min(1,s.x+s.v*DT));if(s.x<=0&&s.v<0)s.v=0;
   let g=0;for(const f of FAR)if(s.x>=f)g++;if(g>(s.seen||0)){s.seen=g;st.ev.push(['reach',i,g]);}if(g&&(s.idle>.32||s.x>=.985)){s.got=g;s.mode='grab';s.at=0;st.ev.push(['take',i,g]);}else if(g<(s.seen||0))s.seen=g;}
  else if(s.mode==='grab'){if(s.at>.16){s.mode='back';s.at=0;}}
  else{s.x-=DT*(1.15+s.at*2.4);if(s.x<=0){s.x=0;s.v=0;s.mode='run';s.at=0;s.idle=9;s.seen=0;point(st,i,s.got);s.got=0;}}},
 hoist(st,i,s,[a,b]){s.back.forEach((v,k)=>{if(!s.shelf[k]&&s.item!==k){s.back[k]+=DT;if(s.back[k]>2.2){s.shelf[k]=1;s.back[k]=0;}}});if(a.L||a.R)s.ty=a.y;if(b.L||b.R)s.tx=b.x;
  s.vx+=((s.tx-s.x)*11-s.vx*3.6)*DT;s.vy+=((s.ty-s.y)*13-s.vy*6.4)*DT;s.x+=s.vx*DT;s.y=cl(s.y+s.vy*DT);s.x=cl(s.x);
  if(s.item<0){for(let k=0;k<SHELF.length;k++)if(s.shelf[k]&&Math.hypot(SHELF[k][0]-s.x,(SHELF[k][1]-s.y)*.9)<.07){s.shelf[k]=0;s.item=k;st.ev.push(['take',i,k]);break;}}
  else if(s.x>BOAT[0]&&s.x<BOAT[1]&&s.y>.6){s.back[s.item]=0;s.item=-1;st.ev.push(['drop',i]);point(st,i);}},
 catapult(st,i,s,[a,b]){const auto=st.solo;s.cd-=DT;const k=1-st.left/SECS;if(b.L||b.R)s.tx=b.x;const d=s.tx-s.x;s.x+=Math.sign(d)*Math.min(Math.abs(d),1.35*DT);
  // two people: a spot on the floor lights up, a throw onto it counts double, then it moves. A throw without a swing just drops down
  const shoot=p=>{s.cd=auto?(1.85-.7*k)*(.85+rnd(st)*.3):1.05;const f={p,t:0,T:1.3+.5*p,x:.3+.68*p};if(!auto&&p<.12){f.x=.24;f.T=.7;f.low=1;}if(s.goal&&!f.low){f.g=Math.abs(f.x-s.goal)<.075?1:0;let q=.36+rnd(st)*.54;if(Math.abs(q-s.goal)<.16)q=q>.66?q-.24:q+.24;s.goal=q;}s.fly.push(f);st.ev.push(['shoot',i]);};
  if(auto){if(s.cd<=0)shoot(rnd(st));}else{const h=a.L||a.R;if(s.c<0){if(h&&s.cd<=0){s.c=0;s.dir=1;}}else if(h){s.c+=s.dir*DT*1.15;if(s.c>1){s.c=1;s.dir=-1;}if(s.c<0){s.c=.001;s.dir=1;}}else{shoot(s.c);s.c=-1;}}
  for(const f of s.fly){f.t+=DT;if(f.t>=f.T){f.done=1;if(!f.low&&Math.abs(f.x-s.x)<.085){point(st,i,f.g?2:1);st.ev.push(['catch',i,f.x]);}else st.ev.push(['splat',i,f.x]);}}s.fly=s.fly.filter(f=>!f.done);},
 tug(st,i,s,cs){s.heave=Math.max(0,s.heave-DT*2.4);const one=st.solo||i===1;cs.forEach((c,p)=>{if(one&&p)return;if(!c.tap)return;const e=Math.min(st.bt,Math.abs(st.gap-st.bt)),q=e<.17?1-e/.21:0;const id=st.beat+(st.gap-st.bt<st.bt?0:1);if(q>0&&s.hit[p]!==id){s.hit[p]=id;const o=!one&&s.hit[1-p]===id?1.4:1;s.heave=1;s.q=q;const pull=(one?.058:.025)*q*o;st.pos+=(i?1:-1)*pull;st.ev.push(['heave',i,q>.7?2:1,p]);}else if(!q){st.pos-=(i?1:-1)*.014;st.ev.push(['off',i,p]);}});}};
function step(st,ins){st.ev=[];const H=hands(st,ins);if(st.over)return;st.t+=DT;if(st.endT){st.endT+=DT;if(st.endT>1.5)st.over=true;return;}
 const duo=KIND[st.kind].duo,me=duo?H:H[st.who];
 if(st.kind==='barrel')st.rt+=DT;if(st.kind==='tug'){st.bt-=DT;if(st.bt<=0){st.beat++;st.gap=Math.max(.56,st.gap*.985);st.bt+=st.gap;st.ev.push(['beat']);}}
 if(st.kind!=='barrel'){const was=st.left;st.left=Math.max(0,st.left-DT);if(was>10&&st.left<=10)st.ev.push(['ten']);}
 PLAY[st.kind](st,0,st.S[0],me);const c=brain(st,1,st.sk,st.mem);PLAY[st.kind](st,1,st.S[1],duo?[c,st.kind==='catapult'?{...c,L:true}:c]:c);
 if(st.kind==='barrel'){const [a,b]=st.S;if((a.down||b.down)&&!st.pause){st.pause=1.7;if(!(a.down&&b.down)){const w=a.down?1:0;point(st,w);}}if(st.pause){st.pause-=DT;if(st.pause<=0){st.pause=0;if(Math.max(...st.pts)>=2)fin(st,st.pts[0]>st.pts[1]?0:1);else if(st.round>=5)fin(st,st.pts[0]===st.pts[1]?-1:st.pts[0]>st.pts[1]?0:1);else{st.round++;reset(st);st.ev.push(['round',st.round]);}}}return;}
 if(st.kind==='tug'){st.pos=Math.max(-1,Math.min(1,st.pos));if(st.pos<=-1)fin(st,0);else if(st.pos>=1)fin(st,1);else if(st.left<=0)fin(st,Math.abs(st.pos)<.03?-1:st.pos<0?0:1);return;}
 if(st.left<=0)fin(st,st.pts[0]===st.pts[1]?-1:st.pts[0]>st.pts[1]?0:1);}
// ---------- a computer player for either side
function brain(st,i,sk,m){const s=st.S[i],c={L:false,R:false,tap:false,x:.5,y:.5};m.w=(m.w??.5)-DT;const go=m.w<=0,again=(a,b)=>{m.w=(a-(a*.45)*sk)+R(m)*b;};
 switch(st.kind){
  case 'climb':if(go){again(.52,.12);c.tap=true;c.x=(s.next<0)!==(R(m)<(1-sk)*.16)?.2:.8;}return c;
  case 'puzzle':if(go){again(1.5,.5);const L=s.rot.map((v,k)=>v?k:-1).filter(k=>k>=0);if(!L.length)return c;if(m.k==null||!s.rot[m.k])m.k=L[Math.floor(R(m)*L.length)];c.tap=true;c.x=(m.k%COLS+.5)/COLS;c.y=(Math.floor(m.k/COLS)+.5)/ROWS;}return c;
  case 'throw':if(go){again(.46,.24);const h=s.up.findIndex((u,k)=>u&&!u.hit&&u.t>.2&&u.t<u.T-.3&&!s.fly.some(f=>f.h===k)&&(!u.no||R(m)<(1-sk)*.12));if(h>=0&&R(m)<.45+sk*.5){c.tap=true;c.x=(h%3+.5)/3;c.y=(Math.floor(h/3)+.5)/2;}}return c;
  case 'slope':{const near=l=>{let d=9;for(const q of s.rocks)if(q.l===l&&q.y>s.p-.06)d=Math.min(d,q.y-s.p);return d;};if(go){again(.22,.12);const here=near(s.lane);if(here<.12+.16*sk){const o=[s.lane-1,s.lane+1].filter(l=>l>=0&&l<3).sort((a,b)=>near(b)-near(a))[0];if(near(o)>here&&R(m)<.45+sk*.5){c.tap=true;c.x=o<s.lane?.2:.8;}}}return c;}
  case 'barrel':{if(go){m.w=.05+(1-sk)*.2*R(m)*2;const f=s.a+s.va*(.16+.18*sk);m.d=Math.abs(f)<.06?0:f>0?-1:1;if(R(m)<(1-sk)*.08)m.d=-m.d;}c.L=m.d<0;c.R=m.d>0;return c;}
  case 'bungee':if(s.mode==='run'){if(s.x<=0)m.aim=R(m)<.25+sk*.45?2:R(m)<.6?1:0;if(go&&s.x<FAR[m.aim??1]+.012){m.w=.17-sk*.06+R(m)*.05;c.tap=true;}}return c;
  case 'hoist':{c.L=true;if(s.item>=0){c.x=.16;c.y=s.x>.34?.34:.82;if(s.x<.3)c.y=.82;}else{if(m.k==null||!s.shelf[m.k]){const L=SHELF.map((_,k)=>k).filter(k=>s.shelf[k]);const z=Math.imul((st.pts[i]+1)*(st.sd+i*17),2654435761)>>>0;m.k=L.length?L[(z>>>9)%L.length]:0;m.rest=((z>>>14)%97)/97*(1.1-sk*.9);}m.rest=(m.rest||0)-DT;[c.x,c.y]=m.rest>0?[Math.max(.36,s.x),.42]:SHELF[m.k];if(s.x<.3)c.y=Math.min(c.y,.4);}const l=.014+sk*.045;m.x=(m.x??.4)+(c.x-(m.x??.4))*l;m.y=(m.y??.5)+(c.y-(m.y??.5))*l*1.2;c.x=cl(m.x);c.y=cl(m.y);if(sk<1){m.z=(m.z||0)+DT;c.x=cl(c.x+Math.sin(m.z*1.7)*(1-sk)*.05);}return c;}
  case 'catapult':{if(s.c<0&&go&&!(m.go<9))m.go=s.goal?Math.max(.14,(s.goal-.3)/.68+(R(m)-.5)*(.1+(1-sk)*.5)):.15+R(m)*.7;if(s.c>=0&&s.c>=m.go){m.w=.25+(1-sk)*.7+R(m)*.3;m.go=9;}c.L=s.c<0?go:s.c<m.go&&m.go<9;const f=s.fly[0];if(f){if(m.f!==f.x){m.f=f.x;m.e=(R(m)-.5)*(.1+(1-sk)*.38);}c.x=cl(f.x+m.e);}else c.x=s.x;if(!c.L&&s.c<0){const o=c.x;c.x=o;}return c;}
  case 'tug':{const e=st.gap-st.bt;if(m.b!==st.beat){m.b=st.beat;m.at=(R(m)-.5)*(1-sk)*.32;m.skip=R(m)<(1-sk)*.24;m.done=false;}if(!m.done&&!m.skip&&e>=Math.max(0,.02+m.at)){m.done=true;c.tap=true;}return c;}}
 return c;}
// the test player: seat i of side 0. In a game for two the first does a's job, the second b's (one person alone does both)
const bot=(st,i,sk,m)=>{if(!KIND[st.kind].duo&&st.who!==i&&!st.solo)return robot({},m);const c=brain(st,0,sk,m);if(st.kind==='catapult'){if(st.solo||i===1)c.L=true;}return robot(c,m);};
Object.assign(exports,{init,step,bot,KIND,SHELF,BOAT,FAR,HOLDS,COLS,ROWS,HOLES,SECS,DT});
