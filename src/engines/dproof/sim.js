// DEATH PROOF · SHIP'S MAST rules (no drawing; runs in Node and inside engines/act/rollback.js). Two muscle cars side by side on a
// Tennessee two-lane at full speed. World: y = road distance (up the road), x = across (0 = centre line), units ~ 1/20 m.
// Acts (35 s): 'mast' = Zoë rides the hood of the white Challenger holding two belts; every hit, hard swerve and patch of dirt costs her
// grip. Stuntman Mike's black car tries to shake her off. 'gotcha' = the girls hunt him: wreck his car. Then the drivers swap cars.
// A car is two circles with weight, so WHERE you hit matters: ram the door and you shove it into whatever's coming; clip the back
// corner and it spins round (PIT). RAM lunges sideways (cooldown), NITRO burns a bottle.
const {rnd}=require('src/engines/act/rollback.js');
const DT=1/60,ACT=35,BASE=430,HW=210,CL=25,CR=22,B={RAM:1,NITRO:2},clamp=(v,a,b)=>v<a?a:v>b?b:v;
const bend=y=>Math.sin(y*.00042)*170+Math.sin(y*.00113+1.7)*70;            // how far the road's middle wanders left and right
// what's beside the road: open shoulders, a bridge with rails, a hay field (no road at all), a town with parked cars, road works
const LANDS=['highway','bridge','highway','town','highway','field','works','highway'];
const landAt=y=>LANDS[Math.floor(Math.max(0,y)/2600)%LANDS.length],halfW=y=>{const l=landAt(y);return l==='bridge'?172:l==='works'?150:l==='field'?330:HW;};
const newCar=(x,y)=>({x,y,vx:0,vy:BASE,ang:0,av:0,hp:100,cd:0,ram:0,rd:0,nit:2,burn:0,air:0,spun:0,hit:0,dirt:0,pb:0,dmg:0,pbt:0,imm:0});
function init(seed,{acts=['mast','gotcha','mast','gotcha'],act=ACT}={}){const st={rng:seed|0,t:0,n:0,acts,len:act,k:0,phase:'go',pt:0,score:[0,0],cars:null,grip:100,obs:[],oy:900,calm:0,res:'',log:[],over:false,ev:[]};setAct(st);return st;}
// who drives the white Challenger this act: player 0 in acts 0-1, player 1 in acts 2-3
const white=st=>st.k<2?0:1;
function setAct(st){const w=white(st),y=st.cars?Math.max(st.cars[0].y,st.cars[1].y)+800:0;st.cars=[null,null];st.cars[w]=newCar(st.acts[st.k]==='mast'?70:-70,y+(st.acts[st.k]==='mast'?120:0));st.cars[1-w]=newCar(st.acts[st.k]==='mast'?-70:70,y+(st.acts[st.k]==='mast'?0:120));st.grip=100;st.calm=0;st.phase='go';st.pt=0;st.t=0;st.res='';st.obs=[];st.oy=y+1100;}
function spawn(st){const far=Math.max(st.cars[0].y,st.cars[1].y)+1700;while(st.oy<far){const land=landAt(st.oy),r=rnd(st),hw=halfW(st.oy);let kind,x,v=0;
  if(land==='bridge')kind=r<.62?'oncoming':r<.85?'slow':'oil';else if(land==='field')kind=r<.62?'hay':r<.82?'cow':'ramp';else if(land==='works')kind=r<.6?'barrel':r<.8?'digger':'ramp';else if(land==='town')kind=r<.34?'parked':r<.6?'oncoming':r<.82?'slow':r<.93?'stand':'can';
  else kind=r<.3?'oncoming':r<.52?'slow':r<.62?'truck':r<.72?'sign':r<.8?'oil':r<.88?'can':r<.95?'wrench':'ramp';
  if(kind==='oncoming'){x=-hw*(.28+rnd(st)*.5);v=-250;}else if(kind==='slow'){x=hw*(.25+rnd(st)*.5);v=215;}else if(kind==='truck'){x=rnd(st)<.4?-hw*.5:hw*.5;v=x<0?-210:200;}else if(kind==='sign'||kind==='stand')x=(rnd(st)<.5?-1:1)*(hw+46+rnd(st)*30);else if(kind==='parked')x=(rnd(st)<.5?-1:1)*(hw-24);else x=(rnd(st)*2-1)*hw*.82;
  st.obs.push({id:st.n++,k:kind,x,y:st.oy+(v<0?700:0),v,hit:0});if(kind==='barrel')for(let i=1;i<4;i++)st.obs.push({id:st.n++,k:'barrel',x:x+i*34*(x>0?-1:1),y:st.oy+i*26,v:0,hit:0});
  st.oy+=(land==='highway'?300:240)+rnd(st)*230;}
 const back=Math.min(st.cars[0].y,st.cars[1].y)-900;if(st.obs.length&&st.n%7===0)st.obs=st.obs.filter(o=>o.y>back);}
const SIZE={oncoming:[17,30],slow:[17,30],truck:[24,54],parked:[17,30],hay:[23,23],cow:[18,26],barrel:[13,13],digger:[30,38],sign:[46,10],stand:[34,24]};
const circles=c=>{const s=Math.sin(c.ang),k=Math.cos(c.ang);return [[c.x+s*CL,c.y+k*CL,s*CL,k*CL],[c.x-s*CL,c.y-k*CL,-s*CL,-k*CL]];};
function damage(st,i,d,by,why,X,Y){const c=st.cars[i];if(st.phase!=='go'||d<=0)return;c.hp-=d;c.hit=.25;st.ev.push(['hit',i,Math.round(d),X??c.x,Y??c.y,why]);
 const w=white(st),mast=st.acts[st.k]==='mast';if(by===1-i||by===-1&&c.pb>0){const s=1-i;st.score[s]+=Math.round(d*5);c.dmg+=d;}
 if(mast&&i===w){st.grip-=d*1.25;st.calm=0;}
 if(c.hp<=0){c.hp=0;if(!mast&&i!==w){end(st,'wreck');return;}if(mast&&i===w){st.grip=0;return;}c.hp=55;c.spun=1.6;c.av=(rnd(st)<.5?-1:1)*7;st.score[1-i]+=150;st.ev.push(['blow',i,150,c.x,c.y]);}}
function end(st,res){const w=white(st),mast=st.acts[st.k]==='mast';st.phase='end';st.pt=0;st.res=res;if(mast){if(res==='time')st.score[w]+=400;else st.score[1-w]+=400;}else{if(res==='time')st.score[1-w]+=400;else st.score[w]+=400;}st.ev.push(['act',res,st.k]);st.log.push(res);}
function step(st,inp){
 if(st.over)return;st.pt+=DT;
 if(st.phase==='end'){for(const c of st.cars){c.vy+=((st.res==='wreck'?0:BASE*.6)-c.vy)*DT*1.4;c.vx*=.96;c.x+=c.vx*DT;c.y+=c.vy*DT;c.ang+=c.av*DT;c.av*=.95;}if(st.pt>2.6){st.k++;if(st.k>=st.acts.length){st.over=true;return;}setAct(st);st.phase='intro';}return;}
 if(st.phase==='intro'){for(const c of st.cars)c.y+=c.vy*DT;if(st.pt>1.2){st.phase='go';st.pt=0;st.t=0;}return;}
 st.t+=DT;spawn(st);const w=white(st),mast=st.acts[st.k]==='mast',C=st.cars;
 // ---- the drivers
 for(let i=0;i<2;i++){const c=C[i],I=inp[i]||{x:0,y:0,b:0},o=C[1-i],press=I.b&~c.pbt;c.pbt=I.b;
  c.cd=Math.max(0,c.cd-DT);c.ram=Math.max(0,c.ram-DT);c.burn=Math.max(0,c.burn-DT);c.hit=Math.max(0,c.hit-DT);c.pb=Math.max(0,c.pb-DT);c.air=Math.max(0,c.air-DT);
  if(c.spun>0){c.spun-=DT;c.vx*=1-2.2*DT;c.vy+=(BASE*.55-c.vy)*DT*2.2;if(c.spun<=0){c.av=0;c.ang=((c.ang+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;st.ev.push(['back',i]);}c.ang+=c.av*DT;c.av*=1-1.1*DT;}
  else{
   if(press&B.RAM&&c.cd<=0&&!c.air){const d=Math.abs(I.x)>.25?Math.sign(I.x):Math.sign(o.x-c.x)||1;c.ram=.24;c.rd=d;c.cd=1.15;st.ev.push(['ram',i,c.x,c.y]);}
   if(press&B.NITRO&&c.nit>0&&c.burn<=0){c.nit--;c.burn=1.1;st.ev.push(['nitro',i,c.x,c.y]);}
   const gap=o.y-c.y,band=clamp(gap/520,-1,1),dirt=c.dirt?.80:1,vT=(BASE+(I.y<0?-I.y*95:-I.y*190)+band*(band>0?170:60)+(c.burn>0?190:0))*dirt*(c.hp<35?.95:1);
   c.vy+=(vT-c.vy)*DT*(vT<c.vy?2.4:1.7);const gr=c.air?0.4:c.dirt?3.4:6.6,lat=I.x*250;c.vx+=(c.ram>0?(c.rd*560-c.vx)*DT*18:(lat-c.vx)*DT*gr);
   const want=clamp(Math.atan2(c.vx,Math.max(180,c.vy))*1.15,-.5,.5);c.av+=((want-c.ang)*70-c.av*13)*DT;c.ang+=c.av*DT;if(Math.abs(c.ang)>.95){c.spun=1.25;c.av=clamp(c.av*1.4,-9,9)||6;st.ev.push(['spin',i,c.x,c.y]);if(mast&&i===w)st.grip-=12;else if(c.pb>0)st.score[1-i]+=100;}}
  c.x+=c.vx*DT;c.y+=c.vy*DT;}
 // ---- metal on metal
 {const a=C[0],b=C[1];if(!(a.air>0)!==!(b.air>0)){}else for(const p of circles(a))for(const q of circles(b)){const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);if(d>=CR*2||d<.01)continue;const nx=dx/d,ny=dy/d,ov=(CR*2-d)/2;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;
   const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv>=0)continue;const ma=a.ram>0?1.7:1,mb=b.ram>0?1.7:1,j=-rv*1.35/(1/ma+1/mb),ia=j/ma,ib=j/mb;a.vx-=nx*ia;a.vy-=ny*ia*.7;b.vx+=nx*ib;b.vy+=ny*ib*.7;
   a.av-=(p[3]*nx-p[2]*ny)*ia*.00066;b.av+=(q[3]*nx-q[2]*ny)*ib*.00066;
   const f=-rv;a.pb=b.pb=1.1;if(f>70&&!(a.imm>st.t)&&!(b.imm>st.t)){a.imm=b.imm=st.t+.42;const push=(a.vx+nx*ia)*nx+(a.vy+ny*ia*.7)*ny,pull=-((b.vx-nx*ib)*nx+(b.vy-ny*ib*.7)*ny),al=a.ram>0||push>pull,dm=f*.0072;damage(st,al?1:0,dm*(al&&a.ram>0||!al&&b.ram>0?1.5:1),al?0:1,'ram',(p[0]+q[0])/2,(p[1]+q[1])/2);damage(st,al?0:1,dm*.3,-2,'ram',(p[0]+q[0])/2,(p[1]+q[1])/2);if(st.phase!=='go')return;}}}
 // ---- the road and everything on it
 for(let i=0;i<2;i++){const c=C[i],o=C[1-i],hw=halfW(c.y),land=landAt(c.y),hard=land==='bridge'||land==='works',ex=Math.abs(c.x)+18-hw,sd=Math.sign(c.x);c.dirt=land==='field'||ex>6?1:0;
  if(hard&&ex>0&&!c.air){c.x-=sd*ex;const v=c.vx*sd;if(v>0){c.vx=-c.vx*.45;c.av-=sd*v*.004;if(v>70){damage(st,i,v*.045,c.pb>0?1-i:-1,'rail',c.x+sd*18,c.y);if(st.phase!=='go')return;}}if(st.ev.length<20)st.ev.push(['scrape',i,c.x+sd*18,c.y]);}
  else if(ex>95){c.x=sd*(hw+77);if(c.vx*sd>60){damage(st,i,c.vx*sd*.05,c.pb>0?1-i:-1,'tree',c.x+sd*18,c.y);if(st.phase!=='go')return;}c.vx=-c.vx*.4;}
  if(c.air>0)continue;
  for(const q of st.obs){if(q.hit&1<<i||q.hit&4)continue;const dx=q.x-c.x,dy=q.y-c.y;if(Math.abs(dy)>120||Math.abs(dx)>110)continue;
   if(q.k==='oil'){if(Math.abs(dx)<34&&Math.abs(dy)<34){q.hit|=1<<i;c.av+=(rnd(st)<.5?-1:1)*7.5;st.ev.push(['oil',i,c.x,c.y]);}continue;}
   if(q.k==='ramp'){if(Math.abs(dx)<44&&Math.abs(dy)<26){q.hit|=1<<i;c.air=.85;st.ev.push(['jump',i,c.x,c.y]);st.score[i]+=40;}continue;}
   if(q.k==='can'||q.k==='wrench'){if(Math.hypot(dx,dy)<46){q.hit|=4;if(q.k==='can')c.nit=Math.min(3,c.nit+1);else c.hp=Math.min(100,c.hp+22);st.ev.push(['pick',i,q.k,c.x,c.y]);}continue;}
   const [w2,h2]=SIZE[q.k];let got=null;for(const p of circles(c)){const nx=clamp(p[0],q.x-w2,q.x+w2),ny=clamp(p[1],q.y-h2,q.y+h2),d=Math.hypot(p[0]-nx,p[1]-ny);if(d<CR-2){got=[nx,ny,p[0]-nx,p[1]-ny,d];break;}}
   if(!got)continue;const rel=Math.abs(c.vy-q.v),soft=q.k==='barrel'||q.k==='hay'||q.k==='sign'||q.k==='stand'||q.k==='cow';
   q.hit|=soft?4:1<<i;st.ev.push(['smash',i,q.k,q.x,q.y,q.id]);
   if(soft){damage(st,i,{barrel:4,hay:7,sign:9,stand:11,cow:12}[q.k],c.pb>0?1-i:-1,q.k,q.x,q.y);c.vy*={barrel:.93,hay:.8,sign:.82,stand:.76,cow:.72}[q.k];c.vx+=(got[2]>0?1:-1)*40;c.av+=(got[2]>0?1:-1)*1.2;}
   else{const side=Math.abs(got[2])>Math.abs(got[3]);damage(st,i,side?8:clamp(rel*.052,9,34),c.pb>0?1-i:-1,q.k,q.x,q.y);if(side){c.vx=Math.sign(got[2]||1)*190;}else{c.vy=Math.min(c.vy,Math.max(150,q.v+90));c.vx+=(c.x>q.x?1:-1)*170;c.av+=(c.x>q.x?1:-1)*3.5;}q.v*=.4;}
   if(st.phase!=='go')return;}
  void o;}
 for(const q of st.obs)if(q.v)q.y+=q.v*DT;
 // ---- the hood
 if(mast){const c=C[w],hard=Math.abs(c.vx)>165||c.dirt||c.burn>0;st.calm=hard||c.hit>0?0:st.calm+DT;if(!c.air){if(Math.abs(c.vx)>165)st.grip-=(Math.abs(c.vx)-120)*.055*DT*3;if(c.dirt)st.grip-=6*DT;if(c.burn>0)st.grip-=5*DT;}if(c.spun>0)st.grip-=10*DT;if(st.calm>.8)st.grip=Math.min(100,st.grip+8*DT);
  if(st.grip<=0){st.grip=0;st.ev.push(['fall',w,c.x,c.y]);end(st,'fall');return;}}
 if(st.n%2===0||true){const s=mast?w:1-w;st.tick=(st.tick||0)+DT;if(st.tick>=1){st.tick-=1;st.score[s]+=10;}}
 if(st.t>=st.len)end(st,'time');}
// ---- a driver for the CPU (and the tests): i's input from what it can see
function bot(st,i,skill=.65,mem={}){const c=st.cars[i],o=st.cars[1-i],w=white(st),mast=st.acts[st.k]==='mast',hunt=mast?i!==w:i===w,I={x:0,y:0,b:0};if(st.phase!=='go')return I;mem.t=(mem.t||0)+DT;const hw=halfW(c.y+200)-34;let tx=c.x,best=1e9;
 // look up the road: the clearest line, a little toward (or away from) the other car
 for(let k=-6;k<=6;k++){const X=clamp(k/6*hw,-hw,hw);let q=Math.abs(X-c.x)*.35;for(const b of st.obs){if(b.hit&4||b.hit&1<<i)continue;const dy=b.y-c.y,rel=c.vy-b.v,tt=dy/Math.max(120,rel);if(tt<-.05||tt>1.1+skill*.5)continue;const r=(SIZE[b.k]?.[0]||30)+30,d=Math.abs(b.x-X);if(b.k==='can'||b.k==='wrench'){if(d<30)q-=60;continue;}if(b.k==='ramp'){if(d<30)q-=20;continue;}if(d<r)q+=(r-d)*9*(1.6-tt);}
  const near=Math.abs(o.y-c.y)<130;if(hunt)q+=Math.abs(X-(o.x))*(near?.55:.3);else if(near)q-=Math.min(150,Math.abs(X-o.x))*.7;if(q<best){best=q;tx=X;}}
 I.x=clamp((tx-c.x)/60,-1,1);if(mast&&i===w)I.x=clamp(I.x,-.62,.62);
 const gap=o.y-c.y;if(hunt)I.y=clamp(-(gap-12)/90,-1,1);else{I.y=Math.abs(gap)<110?(Math.sin(mem.t*.9+i)>0?-1:1):gap>0?-.4:0;}
 if(hunt&&Math.abs(gap)<66&&Math.abs(o.x-c.x)<120&&c.cd<=0&&rnd2(mem)<.02+skill*.09){I.b|=B.RAM;I.x=Math.sign(o.x-c.x);}if(!hunt&&Math.abs(gap)<60&&Math.abs(o.x-c.x)<85&&rnd2(mem)<skill*.03){I.b|=B.RAM;I.x=Math.sign(o.x-c.x);}
 if(c.nit>0&&(hunt&&gap>240||!hunt&&Math.abs(gap)<80)&&rnd2(mem)<.012)I.b|=B.NITRO;return I;}
const rnd2=m=>{m.s=(Math.imul((m.s||7)|0,1103515245)+12345)&0x7fffffff;return m.s/0x7fffffff;};
Object.assign(exports,{init,step,bot,white,landAt,halfW,bend,SIZE,B,ACT,BASE,LANDS});
