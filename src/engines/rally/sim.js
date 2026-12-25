// Thunder Rally rules (pure, 60 steps a second, plain data: runs under act/rollback.js on two phones). Four trucks; the first `humans` are driven by
// the inputs {x,y = where you want to go on the screen, b&1 = nitro}, the rest by drive().
const {rnd}=require('src/engines/act/rollback.js'),{TRACKS}=require('src/data/rallyTracks.js'),{lay,find}=require('src/engines/rally/track.js');
const DT=1/60,PI=Math.PI,G=29,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;};
// a truck's feel: engine, tyres, shocks, nitro, armour, ram 0..5, on top of the rig's own character
const RIGS={buggy:{top:0,acc:1.5,grip:.3,mass:.85,hp:-10},ute:{top:.4,acc:.5,grip:0,mass:1,hp:0},muscle:{top:1.3,acc:.6,grip:-.4,mass:1.05,hp:0},hauler:{top:-.3,acc:-1,grip:.2,mass:1.6,hp:50},bug:{top:-.2,acc:2,grip:.6,mass:.75,hp:-15},war:{top:-.2,acc:0,grip:.4,mass:1.4,hp:30},hearse:{top:.9,acc:-.2,grip:-.1,mass:1.2,hp:10},sled:{top:2,acc:.4,grip:-.6,mass:.95,hp:-10}};
const NOUP={engine:0,tyres:0,shocks:0,nitro:0,armour:0,ram:0};
const T=k=>lay(TRACKS.find(q=>q.k===k)||TRACKS[0]);
function init(seed,o={}){const t=T(o.track),st={rng:seed|0,t:0,track:o.track,humans:o.humans??2,laps:o.laps||t.D.laps,ev:[],over:null,first:0,cans:t.cans.map(()=>0),scrap:t.scrap.map(()=>0),bolt:null,cars:[]};
 for(let i=0;i<4;i++){const u={...NOUP,...(o.up?.[i]||{})},rig=o.rigs?.[i]||'ute',R=RIGS[rig],slot=(o.grid||[0,1,2,3])[i],q=t.pt(-3-Math.floor(slot/2)*3.4,(slot%2?1:-1)*t.w*.42);st.cars.push({x:q.x,z:q.z,y:q.h,vy:0,a:Math.atan2(q.tx,q.tz),vf:0,vl:0,i:((t.N-3-Math.floor(slot/2)*3.4)%t.N+t.N)%t.N,d:0,lap:-1,pr:-3-Math.floor(slot/2)*3.4,air:0,nt:0,nit:2+Math.ceil(u.nitro/2),nb:0,hp:100+R.hp+u.armour*18,max:100+R.hp+u.armour*18,dead:0,inv:0,spin:0,scrap:0,done:0,place:0,wreck:0,kills:0,best:0,lapT:0,lane:(slot%2?1:-1)*.35,mood:0,slow:0,
   top:21.5+R.top+u.engine*1.05,acc:14+R.acc+u.engine*.9,grip:3+R.grip+u.tyres*.42,sh:u.shocks,ns:u.nitro,mass:R.mass*(1+u.armour*.05),ram:1+u.ram*.28,sk:o.skill?.[i]??.6,rig});}return st;}
const ev=(st,...e)=>{st.ev.push(e);};
// the computer drivers (also the test bot): look ahead on the middle line, keep a lane, dodge what burns
function drive(st,n,sk=st.cars[n].sk){const t=T(st.track),c=st.cars[n],v=Math.max(6,c.vf),look=3+v*.24,q=t.pt(c.i+look,0);let k=0;for(let j=2;j<9;j++)k+=t.pt(c.i+j*1.6).k;k/=7;let d=clamp(-k*52,-.62,.62)*t.w*.75+c.lane*t.w*.45*(1-Math.min(1,Math.abs(k)*20));
 for(const z of t.zones){let e=z.i-c.i;if(e<-t.N/2)e+=t.N;if(e>-z.l&&e<11&&Math.abs(d-z.d)<z.w+1.3&&sk>.3)d=z.d+(z.d>0?-1:1)*(z.w+1.8);}for(const f of t.fires){let e=f.i-c.i;if(e<-t.N/2)e+=t.N;if(e>0&&e<9&&Math.abs(d-f.d)<2.6&&(sk>.45||f.ph%2))d=f.d>0?f.d-3.4:f.d+3.4;}
 for(let m=0;m<4;m++){const o=st.cars[m];if(m===n||o.dead)continue;let e=o.i-c.i;if(e<-t.N/2)e+=t.N;if(e>0&&e<5&&Math.abs(o.d-c.d)<2.2&&o.vf<c.vf)d+=o.d>c.d?-2.6:2.6;}
 d=clamp(d,-t.w+2,t.w-2);const g=t.pt(c.i+look,d),dx=g.x-c.x,dz=g.z-c.z,l=Math.hypot(dx,dz)||1;let kk=0;for(let j=0;j<14;j++)kk=Math.max(kk,Math.abs(t.pt(c.i+j).k));void q;
 // pace: leaders ease off a little, stragglers push (humans never feel more than a nudge)
 const lead=Math.max(...st.cars.slice(0,Math.max(1,st.humans)).map(o=>o.pr)),gap=c.pr-lead,pace=clamp(.8+sk*.21-clamp(gap*.0032,-.07,.1),.6,1.05);const m=pace;return {x:dx/l*m,y:dz/l*m,b:c.nit>0&&kk<.022&&!c.air&&c.nb<=0&&(sk>.75?st.t%90<3:rnd(st)<.006+.01*sk)?1:0};}
function hurt(st,n,dmg,by=-1){const c=st.cars[n];if(c.dead||c.inv>0||c.done)return;c.hp-=dmg;c.mood=40;if(c.hp<=0){c.hp=0;c.dead=105;c.vf=c.vl=0;c.wreck++;ev(st,'wreck',n,c.x,c.z,c.y,by);if(by>=0){st.cars[by].kills++;st.cars[by].scrap+=5;}}}
function step(st,inp){const t=T(st.track);st.t++;if(st.over)return;
 // lightning: a ring on the ground first
 if(t.D.bolts){if(!st.bolt&&st.t%150===0){const tg=st.cars[Math.floor(rnd(st)*4)],q=t.pt(tg.i+4+tg.vf*.75*rnd(st)+2,(rnd(st)-.5)*t.w*1.3);st.bolt={x:q.x,z:q.z,y:q.h,t:66};ev(st,'mark',q.x,q.z);}else if(st.bolt&&--st.bolt.t<=0){const b=st.bolt;st.bolt=null;ev(st,'bolt',b.x,b.z,b.y);st.cars.forEach((c,n)=>{if(Math.hypot(c.x-b.x,c.z-b.z)<4.4&&!c.air){c.spin=50;c.vf*=.35;hurt(st,n,28);}});}}
 for(let n=0;n<4;n++){const c=st.cars[n];if(c.dead){if(--c.dead<=0){const q=t.pt(c.i,0);c.x=q.x;c.z=q.z;c.y=q.h+4;c.vy=0;c.a=Math.atan2(q.tx,q.tz);c.vf=c.vl=0;c.hp=c.max;c.inv=110;c.air=1;ev(st,'back',n,c.x,c.z);}continue;}
  if(c.inv>0)c.inv--;if(c.mood>0)c.mood--;c.lapT++;const q=c.done?drive(st,n,.3):n<st.humans?inp[n]||{x:0,y:0,b:0}:drive(st,n),mag=Math.min(1,Math.hypot(q.x,q.y)),g0=t.pt(c.i,c.d);
  // ground under us
  let mud=0,oil=0;if(!c.air)for(const z of t.zones){let e=c.i-z.i;if(e>t.N/2)e-=t.N;if(e<-t.N/2)e+=t.N;if(Math.abs(e)<z.l&&Math.abs(c.d-z.d)<z.w){if(z.t==='oil'){if(!c.slow)ev(st,'oil',n,c.x,c.z);oil=1;}else mud=z.t==='water'?.7:.52;if(!c.slow)ev(st,z.t,n,c.x,c.z);c.slow=12;}}if(c.slow>0)c.slow--;
  if((q.b&1)&&!c.nb&&c.nit>0&&c.nt<=8&&!c.done){c.nit--;c.nt=74+c.ns*6;ev(st,'nitro',n,c.x,c.z);}c.nb=q.b&1;if(c.nt>0)c.nt--;const boost=c.nt>0;
  if(!c.air){if(c.spin>0){c.spin--;c.a+=.17;c.vf*=.985;}else if(mag>.2){const da=wrap(Math.atan2(q.x,q.y)-c.a),sp=Math.max(0,c.vf),tr=(oil?1.1:2.5+c.grip*.22)*clamp(sp/5+.35,0,1)*(1-.22*clamp(sp/30,0,1));const st1=clamp(da,-tr*DT*1.5,tr*DT*1.5);c.a=wrap(c.a+st1);const sl=Math.sin(st1)*c.vf;c.vl-=sl;c.vf*=Math.cos(st1);const want=Math.abs(da)>2.2?.2:mag;const top=c.top*(boost?1.42:1)*(mud||1)*(Math.abs(c.d)>t.w-1?.72:1)*Math.min(1,want*1.04);if(c.vf<top)c.vf=Math.min(top,c.vf+c.acc*(boost?2.4:1)*(1-.72*Math.max(0,c.vf)/(c.top*1.12))*want*DT);else c.vf-=(c.vf-top)*(mud?4.5:2)*DT;}else c.vf-=c.vf*1.1*DT;
   c.vl*=Math.exp(-(oil?.5:c.grip+(boost?-.5:0))*DT*(1+Math.abs(c.vl)*.02));}
  else if(mag>.2&&c.spin<=0){const da=clamp(wrap(Math.atan2(q.x,q.y)-c.a),-1.3*DT,1.3*DT);c.a=wrap(c.a+da);}// a little say in the air
  const s=Math.sin(c.a),k=Math.cos(c.a);c.x+=(s*c.vf+k*c.vl)*DT;c.z+=(k*c.vf-s*c.vl)*DT;const f=find(t,c.x,c.z,c.i);let di=f.i-c.i;if(di>t.N/2)di-=t.N;if(di<-t.N/2)di+=t.N;c.i=f.i;c.d=f.d;c.pr+=di;
  // walls
  const lim=t.w-.9;if(Math.abs(c.d)>lim){const sd=Math.sign(c.d),p=t.pt(c.i,0),nx=-p.tz*sd,nz=p.tx*sd;const over=Math.abs(c.d)-lim;c.x-=nx*over;c.z-=nz*over;c.d=sd*lim;let vx=s*c.vf+k*c.vl,vz=k*c.vf-s*c.vl;const vn=vx*nx+vz*nz;if(vn>0){vx-=nx*vn*1.4;vz-=nz*vn*1.4;const fr=c.air?1:1-Math.min(.28,vn*.018);c.vf=(vx*s+vz*k)*fr;c.vl=(vx*k-vz*s)*fr;if(vn>4){ev(st,'wall',n,c.x,c.z,vn);if(vn>8)hurt(st,n,(vn-7)*1.6);}
    // nose slides round to follow the wall
    const wa=Math.atan2(p.tx,p.tz),dw=wrap(wa-c.a);if(Math.abs(dw)<1.6){const v0=Math.hypot(c.vf,c.vl);c.a=wrap(c.a+dw*(c.air?.3:.12));if(c.air){c.vl*=.8;c.vf=Math.max(c.vf,v0*.985);}}}}
  // up and down
  const g=t.pt(c.i,c.d),dy=(g.h-g0.h)/DT;if(c.air){c.vy-=G*DT;c.y+=c.vy*DT;if(c.y<=g.h){const hit=dy-c.vy;c.y=g.h;c.air=0;ev(st,'land',n,c.x,c.z,hit);if(hit>9){const l=(hit-9)*.032*(1-c.sh*.17);c.vf*=clamp(1-l,.55,1);if(hit>15)hurt(st,n,(hit-15)*2*(1-c.sh*.15));if(hit>12&&c.sh<4){c.vy=hit*.16*(1-c.sh*.2);c.y+=.02;c.air=1;}}c.gv=0;}else c.airT=(c.airT||0)+1;}
  else{const up=c.gv||0;if(c.y+(up-G*DT)*DT>g.h+.015&&c.vf>9){c.air=1;c.airT=0;c.vy=up;c.y+=up*DT;if(up>4)ev(st,'jump',n,c.x,c.z,up);}else{c.y=g.h;c.gv=clamp(dy,-14,11);}}
  // fire, cans, scrap
  for(const q2 of t.fires){const on=(st.t+q2.ph)%150<62,p=t.pt(q2.i,q2.d);if(on&&!c.air&&Math.hypot(c.x-p.x,c.z-p.z)<2.3&&st.t%6===0){hurt(st,n,7);ev(st,'burn',n,c.x,c.z);}}
  t.cans.forEach((q2,j)=>{if(st.cans[j]>0)return;const p=t.pt(q2.i,q2.d);if(Math.hypot(c.x-p.x,c.z-p.z)<2.4&&c.y<p.h+2){st.cans[j]=460;c.nit=Math.min(6+c.ns,c.nit+1);ev(st,'can',n,p.x,p.z);}});t.scrap.forEach((q2,j)=>{if(st.scrap[j]>0)return;const p=t.pt(q2.i,q2.d);if(Math.hypot(c.x-p.x,c.z-p.z)<2.2&&c.y<p.h+2){st.scrap[j]=700;c.scrap++;c.hp=Math.min(c.max,c.hp+3);ev(st,'scrap',n,p.x,p.z);}});
  // laps
  const lap=Math.floor(c.pr/t.N);if(lap>c.lap){c.lap=lap;if(lap>0){if(!c.best||c.lapT<c.best)c.best=c.lapT;ev(st,'lap',n,lap,c.lapT);if(lap>=st.laps&&!c.done){c.done=st.t;c.place=st.cars.filter(o=>o.done&&o!==c&&(o.done<c.done||o.done===c.done&&st.cars.indexOf(o)<n)).length+1;ev(st,'finish',n,c.place);if(n<st.humans&&!st.first)st.first=st.t;}}c.lapT=0;}}
 for(let j=0;j<st.cans.length;j++)if(st.cans[j]>0)st.cans[j]--;for(let j=0;j<st.scrap.length;j++)if(st.scrap[j]>0)st.scrap[j]--;
 // trucks against trucks
 for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){const p=st.cars[a],q=st.cars[b];if(p.dead||q.dead||Math.abs(p.y-q.y)>2.2)continue;const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||.01,R=3.1;if(d<R){const nx=dx/d,nz=dz/d,m=p.mass/(p.mass+q.mass),o=(R-d);p.x-=nx*o*(1-m);p.z-=nz*o*(1-m);q.x+=nx*o*m;q.z+=nz*o*m;const V=c=>[Math.sin(c.a)*c.vf+Math.cos(c.a)*c.vl,Math.cos(c.a)*c.vf-Math.sin(c.a)*c.vl],v=V(p),u=V(q),rel=(v[0]-u[0])*nx+(v[1]-u[1])*nz;if(rel>0){const j=rel*1.25,A=[v[0]-nx*j*(1-m),v[1]-nz*j*(1-m)],B=[u[0]+nx*j*m,u[1]+nz*j*m];const S=(c,w)=>{c.vf=w[0]*Math.sin(c.a)+w[1]*Math.cos(c.a);c.vl=w[0]*Math.cos(c.a)-w[1]*Math.sin(c.a);};S(p,A);S(q,B);if(rel>3){ev(st,'bump',a,(p.x+q.x)/2,(p.z+q.z)/2,rel);
    // whoever drives nose first into the other does the damage
    const na=(Math.sin(p.a)*nx+Math.cos(p.a)*nz),nb=-(Math.sin(q.a)*nx+Math.cos(q.a)*nz);if(rel>4.5){if(na>.6)hurt(st,b,(rel-3)*2.2*p.ram,a);if(nb>.6)hurt(st,a,(rel-3)*2.2*q.ram,b);}}}}}
 // the end: everybody who matters is home, or the crowd has waited long enough
 const hu=st.cars.slice(0,st.humans),all=hu.every(c=>c.done);if((all&&st.t-Math.max(...hu.map(c=>c.done))>70)||(st.first&&st.t-st.first>60*16)||st.t>60*240){const L=[...st.cars.keys()].sort((a,b)=>{const p=st.cars[a],q=st.cars[b];return p.done&&q.done?p.done-q.done:p.done?-1:q.done?1:q.pr-p.pr;});L.forEach((n,i)=>{st.cars[n].place=i+1;});st.over={order:L};}}
const order=st=>[0,1,2,3].sort((a,b)=>{const p=st.cars[a],q=st.cars[b];return p.done&&q.done?p.done-q.done:p.done?-1:q.done?1:q.pr-p.pr;});
Object.assign(exports,{init,step,drive,order,RIGS,NOUP,T,DT});
