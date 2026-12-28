// Louder Than Hell rules (pure, plain data, the same on every phone: act/rollback.js can rewind it): a flight on rails for one or two.
// The riders sit at z 0 and move in x (right) and y (up); everything else comes from far ahead (z negative). metal/rail.js bends that into
// the world. step(w,[in,in]) = one tick of 1/60 s; in = {x,y (-1..1, y + = up), b: FIRE|ROLL|DROP|BOOST|BRAKE}; w.ev = [[name,...]] of the tick.
//   ps riders · foes (K, paths in PATH) · orbs (their shots) · bolts (ours) · rocks (things in the way) · items · beams · mates (three wingmates) ·
//   acts (scripted things the view draws) · fl (something huge behind us) · boss (metal/bosses.js)
// Things point at each other by id, never by reference. Nothing in here may use Date or Math.random: rnd(w).
const RL=require('src/engines/metal/rail.js');const {LX,LO,HI}=RL,clamp=(v,a,b)=>v<a?a:v>b?b:v,PI=Math.PI,TAU=PI*2,DT=1/60;
const FIRE=1,ROLL=2,DROP=4,BOOST=8,BRAKE=16;
const rnd=w=>{let t=w.rng=(w.rng+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// foe kinds: r = how big (metres, half), hp, pts, gun = seconds between shots, body = damage when it flies into you, pic = whose picture, tn = tint
const K={bat:{r:1.1,hp:1,pts:50},skullbird:{r:1.3,hp:2,pts:80,gun:2.6},drone:{r:1.4,hp:2,pts:90,gun:2},serpent:{r:1.5,hp:3,pts:120},mine:{r:1.2,hp:1,pts:40,body:22},biker:{r:1.6,hp:4,pts:200,gun:1.5},witch:{r:1.7,hp:5,pts:250,gun:1.7},gargoyle:{r:1.6,hp:4,pts:180,gun:2.2},wasp:{r:1.2,hp:2,pts:110,gun:2.4},roller:{r:1.7,hp:4,pts:150},turret:{r:1.5,hp:3,pts:140,gun:1.6},ship:{r:1.7,hp:3,pts:160,gun:1.4},
 brute:{r:3,hp:16,pts:600,gun:1.5,body:26,pic:'gargoyle',big:1},queen:{r:3.4,hp:26,pts:1200,gun:1.3,body:26,pic:'wasp',big:1},mother:{r:5,hp:46,pts:2000,gun:1,body:30,pic:'drone',big:1},bomber:{r:6,hp:34,pts:1500,gun:1.1,body:30,pic:'ship',big:1},wyrm:{r:3.6,hp:40,pts:2500,gun:1.1,body:26,pic:'serpent',big:1},coil:{r:2.1,hp:999,pts:0,body:16,pic:'coil',hard:1},ghost:{r:1.7,hp:2,pts:180,gun:1.3,pic:'ship',tn:[.5,1,.7]},rival:{r:1.8,hp:14,pts:900,gun:.8,body:18,pic:'rival',big:1},pod:{r:1.5,hp:3,pts:130,body:20,pic:'mine'},shard:{r:1.3,hp:2,pts:120,body:20,pic:'mine'}};
const ev=(w,n,...a)=>{w.ev.push([n,...a]);};
// ---- the stage as the rules see it: pieces sorted by the metre they start at (things in the way are put down 200 m ahead of where you meet them)
const GEO=new Set('heart tower arch teeth wall bar doors mill fall swing piston punch fork stone ring rings gold heart mines pods check tunnelguns crates'.split(' ')),AHEAD=200;
const memo=new Map();
// never a dull stretch: where a show has no wave for three seconds, a light one comes in (the same one every time, so two phones agree)
const WAVES=new Set(['v','hold','cross','dive','snake','spin','behind','peel','swoop','pop','helix','stream','kami','leap','rollers','guns','big','chase','mines','pods','rivals']),LIGHT={skull:['bat','skullbird'],belt:['drone','skullbird'],swamp:['bat','wasp'],bomber:['ghost','bat'],chrome:['drone','ship'],ice:['skullbird','ghost'],forge:['bat','drone'],rivals:['drone','bat'],void:['skullbird','drone'],core:['wasp','skullbird']};
function busy(L,seg,evs,len){const K1=LIGHT[L.k]||['bat','skullbird'],at=evs.filter(e=>WAVES.has(e[1])).map(e=>e[0]).sort((a,b)=>a-b),end=Math.min(len,...evs.filter(e=>e[1]==='boss'||e[1]==='fork').map(e=>e[0]+(e[2]?-e[2]:0)))-70,step=L.v*2.5;let c=[...L.k+seg].reduce((h,q)=>h*31+q.charCodeAt(0)|0,7);const r=n=>{c=Math.imul(c^c>>>13,1274126177)+n|0;return (c>>>5)%n;},put=[];at.push(end);let last=seg==='main'?-50:-30;
 for(const a of at){for(let d=last+step;d<Math.min(a,end)-step*.55;d+=step)put.push(d);last=Math.max(last,a);}
 put.forEach((d,i)=>{const k=K1[r(2)],s=r(2)?1:-1,x=(r(3)-1)*5;evs.push([Math.round(d),...[['cross',null,k,4,s,5+r(4)],['v',null,k,3,x,5+r(3)],['swoop',null,k,3,5+r(3)],['spin',null,k,5,x,6],['kami',null,k,3],['peel',null,k,4,7],['dive',null,k,3],['stream',null,k,9,s,7]][(r(8)+i)%8]]);});}
function stage(k){if(memo.has(k))return memo.get(k);const L=require('src/data/metalStages.js').STAGES.find(q=>q.k===k);if(!L)throw new Error('no stage '+k);const o={L,segs:{}};for(const [n,g] of Object.entries(L.segs)){const evs=[];for(const e of g.ev){if(!e)continue;const at=e[0],geo=GEO.has(e[1]);evs.push([geo?Math.max(0,at-AHEAD):at,e[1],geo?-(at-Math.max(0,at-AHEAD)):null,...e.slice(2)]);}const fk=g.ev.find(e=>e&&e[1]==='fork');let rail=g.rail,len=RL.railLen(rail);/* the way ends exactly at its fork: a missing piece is put in, one too many cut off */if(fk){const D0=fk[0]-len;if(D0>0)rail=[...rail,[D0,0,0]];else if(D0<0){rail=rail.map(q=>[...q]);let d=-D0;while(d>0&&rail.length){const q=rail[rail.length-1],c=Math.min(d,q[0]);if(c>=q[0])rail.pop();else{q[1]*=(q[0]-c)/q[0];q[0]-=c;}d-=c;}}len=fk[0];}if(!L.extra)busy(L,n,evs,len);evs.sort((a,b)=>a[0]-b[0]);o.segs[n]={name:n,len,env:g.env,rail,evs,end:g.end||null};}memo.set(k,o);return o;}
const segOf=w=>stage(w.k).segs[w.seg],metre=w=>w.d-w.s0;
const rider=(i,np,o)=>({x:np>1?(i?3.4:-3.4):0,y:5.5,vx:0,vy:0,hp:o.hp||100,max:o.hp||100,roll:0,rd:1,loop:0,inv:1.5,cool:0,pw:o.power?.[i]||0,bm:o.bombs?.[i]??2,flash:0,dead:0,out:0,held:0,en:1,hot:0,bo:0,br:0,lk:[],pb:0,sc:0,kills:0,hits:0,dmg:0,combo:0,ct:0,best:0,rings:0,gold:0,zk:0,zt:0});
function make(k,o={}){const S=stage(k),np=o.np||1,c=o.from,L=S.L;
 const w={k,rng:(o.seed||1)|0,t:0,d:c?c.d:o.at||0,seg:c?c.seg:'main',s0:c?c.s0:0,v:L.v,vb:L.v,vT:L.v,ei:c?c.ei:0,nid:1,np,ps:[],foes:[],orbs:[],bolts:[],rocks:[],items:[],beams:[],acts:[],mates:[],boss:null,fl:null,bomb:0,bi:0,lives:o.lives??3,hard:o.hard||1,cut:o.cut||0,au:0,route:c?[...c.route]:[],gates:c?c.gates:0,gatesN:c?c.gatesN:0,spawned:c?c.spawned:0,saved:c?c.saved:0,lost:c?c.lost:0,flags:{...(c?c.flags:{}),...(o.flags||{})},cp:null,god:0,over:null,ev:[]};
 for(let i=0;i<np;i++){const p=rider(i,np,o);if(c?.ps?.[i])Object.assign(p,c.ps[i]);w.ps.push(p);}for(let i=0;i<3;i++)w.mates.push({i,hp:o.mates?.[i]??100,st:(o.mates?.[i]??100)>0?'off':'down',t:0,x:(i-1)*4,y:7,z:20,x0:(i-1)*5,y0:7,cool:0,f:0});
 return w;}
const spawn=(w,k,o)=>{const D=K[k],f={id:w.nid++,k,x:0,y:5,z:-150,r:D.r,hp:Math.ceil(D.hp*(D.big?(w.np>1?1.4:1)*w.hard:1)),pts:D.pts,t:0,i:0,n:1,gun:(D.gun||0)*(.5+rnd(w)*.6),flash:0,att:0,...o};f.mx=f.hp;f.x0=f.x;f.y0=f.y;w.foes.push(f);if(!D.hard)w.spawned++;return f;};
const byId=(w,id)=>{if(id<0)return w.boss?spots(w).find(q=>q.id===id):null;for(const f of w.foes)if(f.id===id)return f;return null;};
const spots=w=>require('src/engines/metal/bosses.js').spots(w.boss);
const alive=w=>w.ps.filter(p=>!p.dead&&!p.out),aim=(w,i=0)=>{const L=alive(w);return L.length?L[i%L.length]:w.ps[0];};
// ---- how foes fly. f.t = seconds since it appeared; they cross the fighting zone (z -70..-18), then leave
const PATH={
 v:(w,f)=>{f.z+=w.v*.62*DT;f.x=f.x0+Math.sin(f.t*1.3+f.i*.2)*2.4;f.y=f.y0+Math.sin(f.t*2+f.i)*.5;},
 hold:(w,f)=>{const st=f.stop||42;if(f.z<-st&&!f.go)f.z+=Math.max(w.v*1.5*clamp((-f.z-st)/40,.08,1),4)*DT;else{f.hold=(f.hold||0)+DT;if(f.hold>(f.stay||5)){f.go=1;f.y+=7*DT;f.x+=(f.x0>0?14:-14)*DT;f.z+=16*DT;}else{f.x=f.x0+Math.sin(f.t*1.1+f.i*2)*3;f.y=f.y0+Math.cos(f.t*1.4+f.i)*1.4;}}},
 cross:(w,f)=>{f.x+=f.vx*DT;f.z+=w.v*.34*DT;f.y=f.y0+Math.sin(f.t*2.4+f.i*.7)*1.3;},
 dive:(w,f)=>{const p=aim(w,f.i);f.z+=w.v*(f.t<1.4?.7:1.15)*DT;if(f.t<2.6){f.x+=(p.x-f.x)*.9*DT;f.y+=(p.y-f.y)*1.1*DT;}},
 snake:(w,f)=>{f.z+=w.v*.5*DT;const a=f.t*1.7-f.i*.42;f.x=f.x0+Math.sin(a)*6.4;f.y=f.y0+Math.sin(a*2)*2.2;},
 spin:(w,f)=>{f.z+=w.v*.44*DT;const a=f.t*1.5+f.i*TAU/f.n;f.x=f.x0+Math.cos(a)*4.4;f.y=f.y0+Math.sin(a)*3;},
 still:(w,f)=>{f.z+=w.v*DT;},ground:(w,f)=>{f.z+=w.v*1.2*DT;f.x+=(f.vx||0)*DT;if(Math.abs(f.x)>9)f.vx*=-1;},
 // they come past us from behind, fight ahead, then race off. A somersault puts them in front of the guns at once (shook)
 behind:(w,f)=>{if(!f.in){f.z=9;f.in=1;}if(f.t<2.4&&!f.shook){f.z+=((f.t<1.5?3.2:-30)-f.z)*(f.t<1.5?1.6:2.6)*DT;f.x+=(aim(w,f.i).x+(f.i-1)*3.4-f.x)*1.4*DT;f.y+=(aim(w,f.i).y+2-f.y)*1.4*DT;}else if(f.t<9){const k=f.shook?.5:1;f.x+=(f.x0*.6+Math.sin(f.t*1.8+f.i*2)*6*k-f.x)*3*DT;f.y+=(f.y0+Math.sin(f.t*2.6)*1.6*k-f.y)*3*DT;f.z+=((f.shook?-26:-38)-f.z)*(f.shook?3:.8)*DT;}else{f.z-=60*DT;f.y+=6*DT;if(f.z<-170)f.gone=1;}},
 // a wing of them flies ahead of us, backs turned, and peels off one by one
 peel:(w,f)=>{if(f.t<.8)f.z+=(-46-f.i*3-f.z)*2.4*DT;const q=f.t-2.2-f.i*.55;if(q<0){f.x=f.x0+Math.sin(f.t*1.2)*2;f.y=f.y0+Math.sin(f.t*2+f.i)*.4;}else{const s=f.i%2?1:-1;f.x+=s*(4+q*16)*DT;f.y+=(5-q*5)*DT;f.z+=q>1?26*DT:-6*DT;}},
 // over our heads from behind, turns round and comes at us
 swoop:(w,f)=>{if(!f.in){f.in=1;f.z=10+f.i*3;f.y=13+f.i%2;}if(f.t<1.8){f.z-=(46+f.i*3)*DT;f.y+=(f.y0+3-f.y)*1.4*DT;f.x+=(f.x0-f.x)*2*DT;}else{f.z+=w.v*.52*DT;f.y+=(f.y0-f.y)*1.6*DT;f.x=f.x+Math.cos(f.t*2.2+f.i)*4*DT;}},
 // up out of the ground (acid, lava, a street), hangs there, shoots
 pop:(w,f)=>{if(!f.in){f.in=1;f.y=-3;}if(f.z<-46)f.z+=w.v*DT;else f.z+=w.v*(f.t<7?.12:1.1)*DT;const k=clamp((f.z+110)/40,0,1);f.y+=((k>0?f.y0:-3)-f.y)*3.4*DT*(k>0?1:.1);f.x=f.x0+Math.sin(f.t*1.6)*1.4*k;},
 // stuck to the wall beside the way
 wall:(w,f)=>{f.z+=w.v*DT;},
 // two or more strands corkscrewing toward us
 helix:(w,f)=>{f.z+=w.v*.66*DT;const a=f.t*2.1-f.i*.5+(f.i%2?PI:0);f.x=f.x0+Math.cos(a)*5.4;f.y=f.y0+Math.sin(a)*3.6;},
 // an endless river of wings across the sky
 stream:(w,f)=>{f.z+=w.v*.55*DT;f.x+=f.vx*DT;f.y=f.y0+Math.sin(f.t*3+f.i*.6)*1.6+Math.sin(f.t*.8)*2;},
 // straight at your face, after a look
 kami:(w,f)=>{const p=aim(w,f.i);if(f.t<1.1){f.z+=w.v*.5*DT;f.x+=(p.x-f.x)*1.2*DT;f.y+=(p.y+1-f.y)*1.2*DT;f.att=.2;}else{if(!f.go){f.go=1;f.vx=(p.x-f.x)/Math.max(.4,-f.z/70);f.vy=(p.y-f.y)/Math.max(.4,-f.z/70);}f.x+=f.vx*DT;f.y+=f.vy*DT;f.z+=70*DT;}},
 // leaps in a high curve over the way (out of the slime, out of the lava)
 leap:(w,f)=>{f.z+=w.v*DT;const k=clamp((f.z+104)/78,0,1);f.x=f.x0*(1-2*k)*1.2;f.y=-3+Math.sin(k*PI)*(f.y0+6);if(k>0&&!f.sp){f.sp=1;ev(w,'splash',f.x,0,f.z,f.r);}if(k>=1&&f.sp<2){f.sp=2;ev(w,'splash',f.x,0,f.z,f.r);}},
 orbit:(w,f)=>{const m=byId(w,f.m);if(!m){f.p='dive';f.t=0;return;}const a=f.t*1.7+f.i*TAU/f.n,R=m.r+3;f.x=m.x+Math.cos(a)*R;f.y=m.y+Math.sin(a)*R*.7;f.z=m.z+Math.sin(a)*2;},
 // the big ones: come in, fight for a while, leave wounded
 big:(w,f)=>{const st=f.stop||44;if(f.z<-st&&!f.go)f.z+=Math.max((-f.z-st)*1.3,3)*DT;else if(!f.go){f.hold=(f.hold||0)+DT;f.x+=(f.x0+Math.sin(f.t*.7)*6-f.x)*1.3*DT;f.y+=(f.y0+Math.sin(f.t*1.1)*2-f.y)*1.6*DT;if(f.hold>(f.stay||15))f.go=1;}else{f.y+=9*DT;f.z-=20*DT;if(f.y>30)f.gone=1;}},
 fly:(w,f)=>{f.z+=(f.vz??w.v*.3)*DT;f.x+=(f.vx||0)*DT;f.y=f.y0+Math.sin(f.t*1.2+f.i)*.8;},
 // the body of a wyrm follows its head
 coil:(w,f)=>{const m=byId(w,f.m);if(!m){f.dead=1;ev(w,'kill',f.x,f.y,f.z,'coil',1,f.r,-1);return;}const a=m.t*1.5-f.i*.36;f.z=m.z-f.i*3.2;f.x=m.x+Math.sin(a)*Math.min(5,f.i*.9)-Math.sin(m.t*1.5)*0;f.y=m.y+Math.cos(a*1.1)*Math.min(3,f.i*.5);},
 // on a wingmate's tail
 tail:(w,f)=>{const m=w.mates[f.m];if(!m||m.st!=='chased'){f.p='dive';f.t=0;return;}const z=m.z+13+f.i*5;f.z+=(z-f.z)*2.4*DT;f.x+=(m.x+Math.sin(f.t*3+f.i*2)*2.2-f.x)*3*DT;f.y+=(m.y+1+Math.cos(f.t*2.4+f.i)*1.4-f.y)*3*DT;},
 // a rival rider: weaves ahead, drops behind, rolls out of the way
 rival:(w,f)=>{const p=aim(w,f.i);f.ph=(f.ph||0)-DT;if(f.ph<=0){f.ph=2.4+rnd(w)*1.6;f.md=f.z>-2?0:rnd(w)<.22&&f.t>8?2:rnd(w)<.5?1:0;f.gx=(rnd(w)-.5)*20;f.gy=3+rnd(w)*8;f.gz=f.md===2?7:-28-rnd(w)*24;}if(f.roll>0)f.roll-=DT;const k=f.md===1?p.x:f.gx,q=f.md===1?p.y+1:f.gy;f.x+=clamp((k-f.x)*2,-13,13)*DT;f.y+=clamp((q-f.y)*2,-10,10)*DT;f.z+=clamp((f.gz-f.z)*1.4,-30,30)*DT;f.vx=k-f.x;}};
// ---- the pieces a stage is written with. Every one gets (w, z, ...): z = where a thing in the way goes (GEO), null for flyers
const G2=(w,o)=>{const r={t:0,s:rnd(w),...o};w.rocks.push(r);return r;},IT=(w,k,x,y,z)=>w.items.push({k,x,y,z});
const PIECE={
 v:(w,_,k,n=5,x=0,y=6,z=-140)=>{for(let i=0;i<n;i++){const s=i-(n-1)/2;spawn(w,k,{p:'v',x:clamp(x+s*2.5,-LX,LX),y:y-Math.abs(s)*.3,z:z-Math.abs(s)*5,i});}},
 hold:(w,_,k,n=3,y=6,stay=5,stop=42)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'hold',x:(i-(n-1)/2)*(16/Math.max(1,n)),y:y+(i%2)*1.6,z:-150-i*7,i,stay,stop});},
 cross:(w,_,k,n=5,d=1,y=6)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'cross',x:-d*(17+i*4),vx:d*13,y:y+(i%2)*1.2,z:-62-i*4,i});},
 dive:(w,_,k,n=4)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'dive',x:(rnd(w)-.5)*18,y:9+rnd(w)*3,z:-120-i*26,i});},
 snake:(w,_,k='serpent',n=9,x=0,y=6)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'snake',x,y,z:-130-i*4.2,i});},
 spin:(w,_,k,n=6,x=0,y=6)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'spin',x,y,z:-140,i,n});},
 behind:(w,_,k='biker',n=3)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'behind',x:(i-(n-1)/2)*5,y:5+i%2*2,z:9,i});ev(w,'warn','BEHIND YOU');},
 peel:(w,_,k,n=5,y=7)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'peel',x:(i-(n-1)/2)*3,y:y+Math.abs(i-(n-1)/2)*.8,z:-90-i*3,i});},
 swoop:(w,_,k,n=4,y=6)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'swoop',x:(i-(n-1)/2)*4,y,z:12,i});},
 pop:(w,_,k,n=3,y=5)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'pop',x:(i-(n-1)/2)*(15/n)+(rnd(w)-.5)*2,y:y+rnd(w)*2,z:-150-i*9,i});},
 helix:(w,_,k,n=10,x=0,y=6.5)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'helix',x,y,z:-130-Math.floor(i/2)*7,i});},
 stream:(w,_,k,n=16,d=1,y=8)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'stream',x:-d*(20+i*2.6),vx:d*11,y:y+(rnd(w)-.5)*3,z:-80-i*3.4-rnd(w)*6,i});},
 kami:(w,_,k,n=3)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'kami',x:(rnd(w)-.5)*20,y:6+rnd(w)*6,z:-100-i*20,i});},
 leap:(w,_,k,n=4)=>{for(let i=0;i<n;i++)spawn(w,k,{p:'leap',x:(i%2?1:-1)*(5+rnd(w)*5),y:7+rnd(w)*4,z:-150-i*22,i});},
 rollers:(w,_,n=4)=>{for(let i=0;i<n;i++)spawn(w,'roller',{p:'ground',x:(rnd(w)-.5)*16,y:1.5,z:-130-i*18,vx:(rnd(w)-.5)*8,i});},
 guns:(w,_,n=4,k='turret')=>{for(let i=0;i<n;i++){const e=RL.room(segOf(w),metre(w)+140);spawn(w,k,{p:'wall',x:(i%2?1:-1)*(e.x+1.2),y:3+rnd(w)*7,z:-150-i*16,i});}},
 // the big ones, with company
 big:(w,_,k='brute',o={})=>{const f=spawn(w,k,{p:'big',x:o.x||0,y:o.y||7,z:-170,stay:o.stay||16,stop:o.stop||(k==='mother'||k==='bomber'?52:42)});if(k==='wyrm')for(let i=1;i<=(o.n||9);i++)spawn(w,'coil',{p:'coil',m:f.id,i,z:-170-i*3,r:2.3-i*.13,gun:0});if(o.orb)for(let i=0;i<o.orb;i++)spawn(w,o.ok||'pod',{p:'orbit',m:f.id,i,n:o.orb});ev(w,'bigone',k);},
 one:(w,_,k,o={})=>{spawn(w,k,{p:'fly',z:-150,...o});},rivals:(w,_,n=2)=>{for(let i=0;i<n;i++)spawn(w,'rival',{p:'rival',x:(i-(n-1)/2)*8,y:9,z:12,i,gz:-30,gx:(i-(n-1)/2)*8,gy:8,ph:1.6,who:i});ev(w,'rivals',n);},
 // ---- in the way
 tower:(w,z,x,h=14,wd=4,gun=0)=>{G2(w,{k:'tower',x,h,w:wd,z});if(gun)spawn(w,'turret',{p:'still',x,y:h+1.2,z:z+1,i:0});},
 arch:(w,z,x=0,y=4,gold=0)=>{G2(w,{k:'arch',x,y,w:9,z});w.gatesN++;if(gold)IT(w,'gold',x,y,z);},
 teeth:(w,z,x,tip=6,wd=3)=>{G2(w,{k:'teeth',x,y:tip,w:wd,z});},
 wall:(w,z,x=0,y=5,wd=7,hh=5)=>{G2(w,{k:'wall',x,y,w:wd,hh,z});IT(w,'ring',x,y,z);},
 bar:(w,z,y=6,h=2.2,x=0,wd=60)=>{G2(w,{k:'bar',x,y,h,w:wd,z});},
 doors:(w,z,x=0,sp=1.6,gap=15)=>{G2(w,{k:'doors',x,sp,gap,z,ph:rnd(w)*TAU});},
 mill:(w,z,x=0,y=6.5,n=2,L=11,sp=1.1)=>{G2(w,{k:'spin',x,y,n,L,sp,z,w:1.5});},
 fall:(w,z,side=1,h=26,wd=5,at=92)=>{G2(w,{k:'fall',x:side*(13+rnd(w)*2),h,w:wd,z,dir:-side,at,a:0});},
 swing:(w,z,x=0,L=11,R=2.3,sp=1.7)=>{G2(w,{k:'swing',x,y:17,L,r:R,sp,z,ph:rnd(w)*TAU,w:.5});},
 piston:(w,z,x=0,h0=2,h1=11,wd=4.4,sp=1.8,ph=0)=>{G2(w,{k:'piston',x,h0,h1,h:h0,w:wd,sp,z,ph});},
 punch:(w,z,side=1,y=6,reach=1)=>{G2(w,{k:'punch',x:side*17,side,y,reach,z,h:3.2,e:0});},
 stone:(w,z,n=6,wd=26,hh=18)=>{for(let i=0;i<n;i++){const r=1.6+rnd(w)*rnd(w)*3.6;G2(w,{k:'stone',x:(rnd(w)-.5)*wd,y:-1+rnd(w)*hh,r,z:z-i*13-rnd(w)*8,vx:(rnd(w)-.5)*3,vy:(rnd(w)-.5)*2,hp:Math.ceil(r*2.2),w:r*2});}},
 fork:(w,z,o={})=>{G2(w,{k:'fork',x:0,z,lx:-6.6,rx:6.6,y:6,w:8.4,hh:7.6,need:o.need||'',shut:o.need&&!need(w,o.need)?1:0,o:o.open||0});},
 // ---- to pick up
 ring:(w,z,x=0,y=5,k='ring')=>IT(w,k,x,y,z),gold:(w,z,x=0,y=5)=>IT(w,'gold',x,y,z),heart:(w,z,x=0,y=5)=>IT(w,'heart',x,y,z),
 rings:(w,z,n=5,x0=-6,x1=6,y0=3,y1=8)=>{for(let i=0;i<n;i++){const u=n>1?i/(n-1):0;IT(w,'ring',x0+(x1-x0)*u,y0+(y1-y0)*u,z-i*13);}},
 mines:(w,z,n=10,hole=0)=>{for(let i=0;i<n;i++){const x=-11+22*(i+.5)/n;for(const y of [2.5,5.6,8.7,11.8])if(Math.abs(x-hole)>3)spawn(w,'mine',{p:'still',x,y,z,i});}},
 pods:(w,z,n=6)=>{for(let i=0;i<n;i++)spawn(w,'pod',{p:'still',x:(rnd(w)-.5)*20,y:2+rnd(w)*10,z:z-i*12,i});},
 check:(w,z)=>IT(w,'check',0,6,z),
 // ---- wingmates
 chase:(w,_,i=0,k='bat',n=3)=>{let m=w.mates[i];if(m.st==='down')m=w.mates.find(q=>q.st!=='down');if(!m){PIECE.dive(w,null,k,n);return;}m.st='chased';m.t=0;m.z=8;m.x=m.x0;m.y=8;m.f=n;for(let j=0;j<n;j++)spawn(w,k,{p:'tail',m:m.i,i:j,x:m.x0+(j-1)*2,y:9,z:12+j*3});ev(w,'help',m.i);},
 squad:(w,_,secs=10)=>{for(const m of w.mates)if(m.st!=='down'&&m.st!=='chased'){m.st='squad';m.t=0;m.secs=secs;m.z=10;m.y=9;}ev(w,'squad');},
 // ---- the show
 say:(w,_,who,t)=>{ev(w,'say',who,t);},chat:(w,_,L)=>{ev(w,'chat',L);},speed:(w,_,v)=>{w.vT=v;},cue:(w,_,n,secs=2,o=null)=>{ev(w,'cue',n,secs,o);if(o?.auto){w.au=secs;}},// the King's daughter on her own beast: over our heads from behind, ahead of us, burns down whatever comes (o.k = the wave she brings), up and away
 royal:(w,_,o={})=>{const S=o.side||1;w.acts.push({k:'royal',t:-1.7,/* her name first, then she comes */x:S*13,y:14,z:15,vx:0,vy:0,fix:1,secs:9,side:S,cool:0,card:'stand',foe:'bat',...o});ev(w,'royal',S);},
 act:(w,_,k,o={})=>{w.acts.push({k,t:0,x:0,y:6,z:-120,...o});ev(w,'act',k);},
 flood:(w,_,secs=20,look='lava')=>{w.fl={g:46,t:0,secs,look};ev(w,'flood',look);},boss:(w,_,k)=>{require('src/engines/metal/bosses.js').begin(w,k);},end:w=>{w.over={won:true};},flag:(w,_,n)=>{w.flags[n]=1;}};
PIECE.crates=PIECE.pods;
// what a shut door at a fork wants: 'gates' = through every arch so far, 'mates' = nobody of yours lost, 'saved' = helped a wingmate, 'kills' = most of them shot down
const need=(w,n)=>n==='gates'?w.gatesN>0&&w.gates>=w.gatesN-(w.gatesN>7?1:0)/* a long row forgives one miss */:n==='mates'?w.mates.every(m=>m.st!=='down'):n==='saved'?w.saved>0:n==='kills'?w.ps.reduce((a,p)=>a+p.kills,0)>=w.spawned*.55:!!w.flags[n];
function royal(w,a,dt){if(a.t<0)return;if(!a.up){a.up=1;ev(w,'royalin',a.side);}const S=a.side,go=a.t>a.secs-2.1,inn=a.t<1.5,b=w.boss,out=go&&!a.low,tz=go?(a.low?-190:-40):-13;let tx=out?S*34:inn?S*5.6:S*(3.4+Math.sin(a.t*.85-1)*3.2),ty=out?30:(a.low?8.4:9.6)+Math.sin(a.t*1.5)*1.3;
 // she finds the gap in whatever comes, long before it's there
 if(!out){const near=w.rocks.filter(r=>r.z<a.z+3&&r.z>a.z-62);if(near.length)for(const [dx,dy] of [[0,0],[-3,1],[3,1],[-6,0],[6,0],[0,4],[-9,2],[9,2],[0,-4],[-5,-4],[5,-4],[-11,0],[11,0],[0,7]]){const X=clamp(tx+dx,-10,10),Y=clamp(ty+dy,3,a.low?11:16);if(near.every(r=>!inRock(r,X,Y,2.3))){tx=X;ty=Y;break;}}}
 // a flyer, not a picture on a stick: she steers with speed, so she swings out wide in every turn
 const ax=(tx-a.x)*(out?1.4:4)-a.vx*(out?1:2.9),ay=(ty-a.y)*(out?1.1:4)-a.vy*(out?1:2.9);a.vx+=ax*dt;a.vy+=ay*dt;/* x and y move with vx, vy below */a.z+=(tz-a.z)*(go?.8:inn?2.2:1.6)*dt;
 if(a.foe&&!a.w&&a.t>1){a.w=1;PIECE.v(w,null,a.foe,7,0,8,-150);PIECE.v(w,null,a.foe,5,-S*3,11,-176);}
 a.cool-=dt;if(a.t>1.9&&!go&&a.cool<=0&&!b){let f=null,d=1e9;for(const q of w.foes)if(!q.dead&&!K[q.k].hard&&q.z<-26&&q.z>-125&&!(a.on===q.id)&&-q.z<d&&!w.bolts.some(e=>e.h===q.id)){d=-q.z;f=q;}a.cool=f?.24:.3;if(f){w.bolts.push({x:a.x,y:a.y-.3,z:a.z-2.4,h:f.id,t:0,d:3,vx:a.vx,vy:a.vy,o:-1,u:5});a.fire=.2;ev(w,'flame',a.x,a.y,a.z);}}a.fire=Math.max(0,(a.fire||0)-dt);}
function hurt(w,p,n,why,x,y){if(p.inv>0||p.dead||p.out||p.loop>0||w.over||w.god||w.au>0)return false;p.hp-=n*w.hard;p.inv=1.15;p.flash=.3;p.combo=0;p.dmg++;const i=w.ps.indexOf(p);ev(w,'hurt',x??p.x,y??p.y,why,i);if(p.hp<=0){p.hp=0;p.dead=2.4;p.lk=[];w.lives--;ev(w,'dead',p.x,p.y,i);if(p.pw>0)p.pw--;}return true;}
const orb=(w,x,y,z,sp=26,spread=0,o={},to=0)=>{const p=aim(w,to),dx=p.x+p.vx*.25-x+(rnd(w)-.5)*spread,dy=p.y+p.vy*.25-y+(rnd(w)-.5)*spread,dz=-z,d=Math.hypot(dx,dy,dz)||1;w.orbs.push({x,y,z,vx:dx/d*sp,vy:dy/d*sp,vz:dz/d*sp,r:.62,d:10,t:0,...o});};
function wound(w,f,d,how,by=0){if(f.dead)return;if(K[f.k].hard){ev(w,'spark',f.x,f.y,f.z);return;}const p=w.ps[by]||w.ps[0];if(f.k==='rival'&&how!=='lock'&&how!=='bomb'&&!(f.roll>0)&&rnd(w)<.06){f.roll=.6;ev(w,'dodge',f.x,f.y,f.z);}if(f.roll>0&&how!=='bomb')return;f.hp-=d;f.flash=.09;
 if(f.hp<=0){f.dead=1;if(by>=0){p.kills++;p.combo++;p.ct=2.4;p.best=Math.max(p.best,p.combo);p.hits++;if(how==='lock'){p.zk++;if(p.zk>1)p.hits++;}const m=1+Math.min(7,Math.floor(p.combo/5));p.sc+=f.pts*m*(how==='lock'?1.5:1)|0;ev(w,'kill',f.x,f.y,f.z,f.k,m,f.r,by);if(how==='lock'&&p.zk>1)ev(w,'multi',f.x,f.y,f.z,p.zk);if(K[f.k].big)p.hits+=4;}else{w.spawned=Math.max(0,w.spawned-1);/* what a friend shoots down is nobody's miss */ev(w,'kill',f.x,f.y,f.z,f.k,1,f.r,-1);}
  if(K[f.k].big&&f.k!=='rival')IT(w,f.k==='brute'?'amp':'gold',clamp(f.x,-8,8),clamp(f.y,3,10),f.z);if(f.drop)IT(w,f.drop,f.x,f.y,f.z);}else ev(w,'hit',f.x,f.y,f.z,f.k);}
// what a thing in the way covers at (x,y), m = margin, a = seconds from now (the autopilot looks ahead)
function inRock(r,x,y,m,a=0){const t=r.t+a;switch(r.k){
 case 'tower':return Math.abs(x-r.x)<r.w/2+m&&y<r.h+m;case 'piston':return Math.abs(x-r.x)<r.w/2+m&&y<ph(r,t)+m;
 case 'teeth':return Math.abs(x-r.x)<r.w/2+m&&y>r.y-m;
 case 'arch':return Math.abs(Math.abs(x-r.x)-r.w/2-.9)<.9+m&&y<r.y+5.2||Math.abs(x-r.x)<r.w/2+1.8&&Math.abs(y-(r.y+5.2))<1+m;
 case 'wall':return !(Math.abs(x-r.x)<r.w/2-m&&Math.abs(y-r.y)<r.hh/2-m);
 case 'fork':return !((Math.abs(x-r.lx)<r.w/2-m&&!r.shut||Math.abs(x-r.rx)<r.w/2-m)&&Math.abs(y-r.y)<r.hh/2-m);
 case 'bar':return Math.abs(y-r.y)<r.h/2+m&&Math.abs(x-r.x)<r.w/2+m;case 'doors':return Math.abs(x-r.x)>dg(r,t)/2-m;
 case 'spin':{const dx=x-r.x,dy=y-r.y;for(let i=0;i<r.n;i++){const q=t*r.sp+r.s*TAU+i*PI/r.n,l=Math.abs(dx*Math.cos(q)+dy*Math.sin(q)),d=Math.abs(-dx*Math.sin(q)+dy*Math.cos(q));if(l<r.L+m&&d<r.w/2+m)return true;}return Math.hypot(dx,dy)<1.8+m;}
 case 'fall':{const q=fa(r,a),dx=x-r.x,dy=y,c=Math.sin(q)*r.dir,s=Math.cos(q),l=dx*c+dy*s,d=Math.abs(-dx*s+dy*c);return l>-1&&l<r.h+m&&d<r.w/2+m;}
 case 'swing':{const [X,Y]=sw(r,t);return Math.hypot(x-X,y-Y)<r.r+m;}
 case 'punch':{const X=r.x-r.side*pe(r,a)*18*r.reach;return Math.abs(y-r.y)<r.h/2+m&&(r.side>0?x>X-m:x<X+m);}
 case 'stone':return Math.hypot(x-r.x-r.vx*a,y-r.y-r.vy*a)<r.r*.86+m;}return false;}
const ph=(r,t)=>r.h0+(r.h1-r.h0)*(.5+.5*Math.sin(t*r.sp+r.ph)),dg=(r,t)=>2.4+(r.gap-2.4)*(.5+.5*Math.sin(t*r.sp+r.ph)),sw=(r,t)=>{const a=Math.sin(t*r.sp+r.ph)*1.05;return [r.x+Math.sin(a)*r.L,r.y-Math.cos(a)*r.L];},fa=(r,a=0)=>{const q=clamp(r.a+a*(r.a>0?.75:0),0,1.42);return q;},pe=(r,a=0)=>clamp(r.e+a*3*(r.e>0?1:0),0,1);
const boxes={ph,dg,sw,fa,pe};
function step(w,ins){w.ev=[];if(w.over)return;const B=require('src/engines/metal/bosses.js'),S=stage(w.k),seg=segOf(w),dt=DT;w.t+=dt;
 // ---- how fast we go: whoever boosts pulls the others along
 const live=alive(w);let bo=0,br=0;for(const p of live){bo=Math.max(bo,p.bo);br=Math.max(br,p.br);}w.vb+=clamp(w.vT-w.vb,-14*dt,14*dt);w.v+=(w.vb*(1+.8*bo-.5*br*(1-bo))-w.v)*Math.min(1,dt*5);if(w.au>0)w.au-=dt;
 w.d+=w.v*dt;
 if(!w.boss){const m=metre(w);while(w.ei<seg.evs.length&&seg.evs[w.ei][0]<=m&&!w.boss){const [,n,z,...a]=seg.evs[w.ei++];if(w.cut&&m>w.cut&&n!=='boss')continue;PIECE[n](w,z,...a);}if(w.cut&&m>w.cut+60&&!w.boss)B.begin(w,S.L.boss);}
 const R=RL.room(seg,metre(w),!!w.boss);w.R=R;
 // ---- us
 for(let i=0;i<w.np;i++){const p=w.ps[i],q=ins[i]||{x:0,y:0,b:0},pr=q.b&~p.pb;p.pb=q.b;if(p.ct>0){p.ct-=dt;if(p.ct<=0)p.combo=0;}if(p.out)continue;
  if(p.dead){p.dead-=dt;p.y=Math.max(LO,p.y-4*dt);p.bo=p.br=0;if(p.dead<=0){if(w.lives<0){p.dead=0;p.out=1;ev(w,'out',i);if(w.ps.every(o=>o.out)){w.over={won:false};return;}continue;}p.dead=0;p.hp=p.max;p.inv=3;p.en=1;p.hot=0;const o=w.ps[1-i];p.x=o&&!o.dead&&!o.out?clamp(o.x+(i?3:-3),-R.x,R.x):0;p.y=5.5;for(const b of w.orbs)if(b.z>-30)b.z=99;ev(w,'again',i);}continue;}
  let ix=clamp(q.x||0,-1,1),iy=clamp(q.y||0,-1,1);if(w.au>0){ix=clamp((w.np>1?(i?3:-3):0)-p.x,-1,1)*.6;iy=clamp(6-p.y,-1,1)*.6;}
  const want=p.hot?0:1,bO=want&&(q.b&BOOST)?1:0,bR=want&&!bO&&(q.b&BRAKE)?1:0;if(bO&&!p.wb)ev(w,'boost',i);if(bR&&!p.wr)ev(w,'brake',i);p.wb=bO;p.wr=bR;p.bo+=(bO-p.bo)*Math.min(1,dt*7);p.br+=(bR-p.br)*Math.min(1,dt*7);if(bO||bR){p.en-=dt*.42;if(p.en<=0){p.en=0;p.hot=1;}}else{p.en=Math.min(1,p.en+dt*(p.hot?.55:.4));if(p.en>=1)p.hot=0;}
  const sp=19*(1-.12*p.bo+.12*p.br),k=1-Math.exp(-dt*9.5);p.vx+=(ix*sp-p.vx)*k;p.vy+=(iy*sp*.84-p.vy)*k;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.x>R.x){p.x+=(R.x-p.x)*Math.min(1,dt*14);if(p.vx>0)p.vx*=.8;}else if(p.x<-R.x){p.x+=(-R.x-p.x)*Math.min(1,dt*14);if(p.vx<0)p.vx*=.8;}p.y=clamp(p.y,R.lo,Math.max(p.y>R.hi?p.y-8*dt:0,R.hi));if(p.y<=R.lo+.05&&w.v>10&&!(w.t*8%1>dt*8))ev(w,'skim',p.x,p.y,i);
  if(p.loop>0){p.loop-=dt;p.inv=Math.max(p.inv,.05);}else if(p.roll>0)p.roll-=dt;
  if(pr&ROLL&&p.loop<=0){if(iy>.6&&p.roll<=0){p.loop=1.05;ev(w,'loop',p.x,p.y,i);for(const f of w.foes)if(f.p==='behind'&&f.t<4||f.p==='rival'&&f.z>-4){f.shook=1;f.t=Math.max(f.t,2.5);f.md=0;f.gz=-26;f.ph=3;ev(w,'shook',i);}}else if(p.roll<.18){p.roll=.62;p.rd=(ix||p.vx)<-.1?-1:ix||p.vx?1:p.rd;p.inv=Math.max(p.inv,.1);p.vx+=ix?Math.sign(ix)*10:0;ev(w,'roll',p.x,p.y,i);}}
  if(pr&DROP&&p.bm>0&&w.bomb<=0){p.bm--;w.bomb=1.1;w.bi=i;ev(w,'bomb',p.x,p.y,i);}
  p.cool-=dt;p.zt-=dt;if(p.zt<=0)p.zk=0;
  if(q.b&FIRE&&!(w.au>0)){p.held+=dt;if(p.cool<=0){p.cool=.105;const n=p.pw>=2?5:p.pw>=1?3:2;for(let j=0;j<n;j++){const [a,b]=[[-.8,0],[.8,0],[0,.7],[-1.6,-.2],[1.6,-.2]][j];w.bolts.push({x:p.x+a*.7,y:p.y+b,z:-1.5,vx:p.vx*.06,vy:p.vy*.06,t:0,d:1,o:i,h:0,u:p.pw});}ev(w,'shot',p.x,p.y,i,p.pw);}
   // hold and sweep: whatever crosses the sight is marked; let go and lightning goes to all of them
   if(p.lk.length<8){const see=f=>{if(p.lk.length>=8||f.dead||f.z>-12||f.z<-100||K[f.k]?.hard||p.lk.includes(f.id))return;const u=-f.z/60;if(Math.hypot(f.x-(p.x+p.vx*.1*u),f.y-(p.y+p.vy*.1*u))<1.6+f.r*.7&&(f.id>0||p.lk.filter(l=>l<0).length<4)){p.lk.push(f.id);ev(w,'lock',f.x,f.y,f.z,p.lk.length,i);}};for(const f of w.foes)see(f);if(w.boss)for(const f of B.spots(w.boss))see(f);}}
  else{if(p.lk.length){let j=0;p.zk=0;p.zt=2.4;for(const id of p.lk){const f=byId(w,id);if(f&&!f.dead)w.bolts.push({x:p.x,y:p.y+.6,z:-1,h:id,t:-(j++)*.05,d:3,vx:(rnd(w)-.5)*30,vy:12+rnd(w)*14,o:i,u:3});}if(j)ev(w,'zap',p.x,p.y,j,i);}
   else if(p.held>.85){w.bolts.push({x:p.x,y:p.y+.4,z:-2,vx:p.vx*.08,vy:p.vy*.08,t:0,d:5,o:i,h:0,u:4});ev(w,'charge',p.x,p.y,i);}p.lk=[];p.held=0;}
  if(p.lk.length)p.lk=p.lk.filter(id=>{const f=byId(w,id);return f&&!f.dead&&!f.gone&&f.z<-3;});if(p.inv>0)p.inv-=dt;if(p.flash>0)p.flash-=dt;}
 if(w.bomb>0){w.bomb-=dt;for(const o of w.orbs)o.z=99;const Rr=(1.1-w.bomb)*170;for(const f of w.foes)if(!f.dead&&-f.z<Rr&&!f.bm&&f.z>-150){f.bm=1;wound(w,f,K[f.k].big?12:8,'bomb',w.bi);}for(const r of w.rocks)if(r.k==='stone'&&-r.z<Rr)r.hp=0;if(w.boss&&!w.boss.bm&&w.bomb<.7){w.boss.bm=1;B.wound(w,w.boss,16,null,w.bi);}}else if(w.boss)w.boss.bm=0;
 // ---- our bolts
 for(let i=w.bolts.length-1;i>=0;i--){const b=w.bolts[i];b.t+=dt;if(b.t<0)continue;if(b.h){const f=byId(w,b.h);if(!f||f.dead||f.gone){w.bolts.splice(i,1);continue;}const dx=f.x-b.x,dy=f.y-b.y,dz=f.z-b.z,d=Math.hypot(dx,dy,dz)||1,s=80+b.t*180,k=Math.min(1,b.t*3.2);b.vx+=(dx/d*s-b.vx)*k;b.vy+=(dy/d*s-b.vy)*k;b.z+=dz/d*s*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(d<3.4||b.t>1.8){if(f.id<0)B.wound(w,w.boss,3,f,b.o);else wound(w,f,b.d,'lock',b.o);w.bolts.splice(i,1);}continue;}
  const z1=b.z;b.z-=(b.u===4?120:165)*dt;b.x+=b.vx*dt*2;b.y+=b.vy*dt*2;
  // a kind hand on the aim: bends a little toward what's nearly in front
  let best=null,bd=b.u===4?5:1.9;for(const f of w.foes){if(f.dead||f.z>b.z||f.z<b.z-60)continue;const d=Math.hypot(f.x-b.x,f.y-b.y)-f.r*.5;if(d<bd){bd=d;best=f;}}if(best){b.x+=(best.x-b.x)*7*dt;b.y+=(best.y-b.y)*7*dt;}
  let gone=b.z<-185;if(!gone)for(const f of w.foes)if(!f.dead&&f.z<z1+1.6&&f.z>b.z-1.6&&Math.hypot(f.x-b.x,f.y-b.y)<f.r+.55){gone=true;if(b.u===4){ev(w,'burst',b.x,b.y,b.z);for(const g of w.foes)if(!g.dead&&Math.hypot(g.x-b.x,g.y-b.y,(g.z-b.z)*.6)<7+g.r)wound(w,g,b.d,'lock',b.o);}else wound(w,f,b.d,'',b.o);break;}
  if(!gone&&w.boss&&B.touch(w,w.boss,b))gone=true;if(!gone)for(const r of w.rocks)if(r.z<z1+1.4&&r.z>b.z-1.4&&inRock(r,b.x,b.y,.1)){gone=true;if(r.k==='stone'){r.hp-=b.d;ev(w,'hit',b.x,b.y,b.z,'stone');}else ev(w,'spark',b.x,b.y,b.z);break;}if(gone)w.bolts.splice(i,1);}
 // ---- foes
 for(let i=0;i<w.foes.length;i++){const f=w.foes[i],D=K[f.k];f.t+=dt;if(f.flash>0)f.flash-=dt;if(f.dead)continue;(PATH[f.p]||PATH.v)(w,f);if(f.dead)continue;
  if(D.gun&&f.z<-14&&f.z>-100&&live.length){f.gun-=dt;if(f.gun<=0){f.gun=D.gun*(.8+rnd(w)*.5)/w.hard;f.att=.35;if(f.p==='tail'){ev(w,'orb',f.x,f.y,f.z,f.k);}else if(f.k==='queen'||f.k==='mother'){f.c=(f.c||0)+1;if(f.c%3===0&&w.foes.length<40){const kid=f.k==='queen'?'wasp':'drone';for(let j=0;j<3;j++)spawn(w,kid,{p:'dive',x:f.x+(j-1)*4,y:f.y,z:f.z+2,i:j});}else for(let j=-1;j<=1;j++){orb(w,f.x+j*2,f.y,f.z,30,1,f.k==='queen'?{look:'acid'}:{look:'bolt'},j+1);w.orbs[w.orbs.length-1].vx+=j*4;}}else if(f.k==='bomber'){for(let j=-1;j<=1;j++)w.orbs.push({x:f.x+j*3.4,y:f.y-1,z:f.z,vx:0,vy:2,vz:w.v*.9,g:5,r:.9,d:14,t:0,look:'ember'});}else if(f.k==='wyrm'){f.c=(f.c||0)+1;for(let j=0;j<5;j++){orb(w,f.x,f.y-1,f.z,28+j*2,0,{look:'acid'},f.c);const o=w.orbs[w.orbs.length-1];o.vx+=(j-2)*2.4;}}else orb(w,f.x,f.y,f.z,f.k==='rival'?44:30,1.5,D.pic==='mine'?{look:'acid'}:f.k==='rival'?{look:'bolt'}:{},f.i);ev(w,'orb',f.x,f.y,f.z,f.k);}}if(f.att>0)f.att-=dt;
  if(f.z>-2.2&&f.z<2&&f.p!=='behind'&&!(f.k==='rival'))for(const p of live)if(!p.dead&&Math.hypot(f.x-p.x,f.y-p.y)<f.r+.8){if(p.roll>0&&D.pic!=='mine'&&!D.hard)wound(w,f,3,'',w.ps.indexOf(p));else if(hurt(w,p,D.body||14,f.k,f.x,f.y)&&!D.big&&!D.hard){f.dead=1;ev(w,'kill',f.x,f.y,f.z,f.k,1,f.r,-1);}}
  if(f.z>12&&f.p!=='behind'&&f.p!=='swoop'&&f.p!=='rival'&&f.p!=='tail'||f.x>70||f.x<-70||f.y>44)f.gone=1;}
 w.foes=w.foes.filter(f=>!f.dead&&!f.gone);
 // ---- their shots
 for(let i=w.orbs.length-1;i>=0;i--){const o=w.orbs[i];o.t+=dt;if(o.g)o.vy-=o.g*dt;if(o.hm&&o.z<-12){const p=aim(w,o.to||0);o.vx+=clamp((p.x-o.x)*o.hm,-20,20)*dt;o.vy+=clamp((p.y-o.y)*o.hm,-20,20)*dt;}o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;let gone=o.z>10||o.t>9||o.z<-190||o.y<-5;if(!gone&&o.z>-1.6&&o.z<1.6&&!o.back)for(const p of live)if(Math.hypot(o.x-p.x,o.y-p.y)<o.r+.55){if(p.roll>0){o.vz=-90;o.vx=(rnd(w)-.5)*30;o.back=1;p.sc+=10;ev(w,'deflect',o.x,o.y,w.ps.indexOf(p));o.z=-2;break;}if(hurt(w,p,o.d,'orb',o.x,o.y)){gone=true;break;}}
  if(o.back&&!gone){for(const f of w.foes)if(!K[f.k].hard&&Math.abs(f.z-o.z)<2&&Math.hypot(o.x-f.x,o.y-f.y)<f.r+1){wound(w,f,2,'',0);gone=true;break;}if(w.boss&&!gone&&o.z<w.boss.z+2&&Math.hypot(o.x-w.boss.x,o.y-w.boss.y)<w.boss.r*1.3){B.wound(w,w.boss,2);gone=true;}}if(gone)w.orbs.splice(i,1);}
 // ---- things in the way
 for(let i=w.rocks.length-1;i>=0;i--){const r=w.rocks[i],z0=r.z;r.z+=w.v*dt;r.t+=dt;if(r.k==='piston')r.h=ph(r,r.t);if(r.k==='fall'&&r.z>-r.at){if(!r.a)ev(w,'crack',r.x,6,r.z);r.a=Math.min(1.42,r.a+(.12+r.a*1.5)*dt*1.5);if(r.a>=1.42&&!r.dn){r.dn=1;ev(w,'slam',r.x+r.dir*r.h*.5,1,r.z);}}if(r.k==='punch'&&r.z>-78){if(!r.e)ev(w,'crack',r.x,r.y,r.z);r.e=Math.min(1,r.e+dt*(r.z>-52?3.4:.12));if(r.e>=1&&!r.dn){r.dn=1;ev(w,'slam',r.x-r.side*14,r.y,r.z);}}if(r.k==='stone'){r.x+=r.vx*dt;r.y+=r.vy*dt;if(r.hp<=0){ev(w,'shatter',r.x,r.y,r.z,r.r);w.ps[0].sc+=30;w.rocks.splice(i,1);continue;}}
  /* a secret door makes up its mind late: the last arch before it still counts */if(r.k==='fork'&&r.need&&r.z<-34){const q=need(w,r.need)?0:1;if(q!==r.shut){r.shut=q;ev(w,q?'doorshut':'door',r.lx,r.y,r.z);}}
  if(z0<1.2&&r.z>-1.2)for(let j=0;j<w.np;j++){const p=w.ps[j];if(p.dead||p.out||r['h'+j]||!inRock(r,p.x,p.y,.62))continue;r['h'+j]=1;if(hurt(w,p,18,'rock')){const c=r.k==='fork'?0:r.x;if(r.k==='fork'||r.k==='wall'){p.x+=(clamp(p.x,r.k==='fork'?(p.x<0&&!r.shut?r.lx:r.rx)-1:r.x-1,r.k==='fork'?(p.x<0&&!r.shut?r.lx:r.rx)+1:r.x+1)-p.x)*.7;p.y+=(r.y-p.y)*.7;p.vx=p.vy=0;}else p.vx=-Math.sign(c-p.x||1)*14;}}
  if(z0<-.5&&r.z>=-.5){if(r.k==='arch'){let in1=0;for(const p of w.ps)if(!p.dead&&!p.out&&Math.abs(p.x-r.x)<r.w/2&&p.y<r.y+5)in1=1;if(in1){w.gates++;ev(w,'gate',r.x,r.y,w.gates,w.gatesN);}else ev(w,'gatemiss',w.gates,w.gatesN);}for(let j=0;j<w.np;j++){const p=w.ps[j];if(p.dead||p.out||r['h'+j]||r.k==='wall'||r.k==='fork')continue;if(inRock(r,p.x,p.y,1.7)&&!inRock(r,p.x,p.y,.62)){p.sc+=60;ev(w,'close',p.x,p.y,j);}}if(r.k==='fork'){turn(w,r);w.rocks.splice(i,1);continue;}}if(r.z>16)w.rocks.splice(i,1);}
 // ---- things to pick up
 for(let i=w.items.length-1;i>=0;i--){const q=w.items[i];q.z+=w.v*(q.k==='ring'||q.k==='gold'||q.k==='check'?1:.7)*dt;const big=q.k==='check';if(big){if(q.z>-1){w.items.splice(i,1);w.cp={d:w.d,seg:w.seg,s0:w.s0,ei:w.ei,route:[...w.route],gates:w.gates,gatesN:w.gatesN,spawned:w.spawned,saved:w.saved,lost:w.lost,flags:{...w.flags},ps:w.ps.map(p=>({sc:p.sc,kills:p.kills,hits:p.hits,dmg:p.dmg,best:p.best,rings:p.rings,gold:p.gold,max:p.max,hp:p.max,pw:p.pw,bm:Math.max(1,p.bm)}))};ev(w,'check');}continue;}
  let done=false;for(let j=0;j<w.np&&!done;j++){const p=w.ps[j];if(p.dead||p.out)continue;const near=Math.hypot(q.x-p.x,q.y-p.y);if(q.z>-14&&near<4.2){q.x+=(p.x-q.x)*3.6*dt;q.y+=(p.y-q.y)*3.6*dt;}if(q.z>-1.4&&near<2){const k=q.k;ev(w,'take',q.x,q.y,k,j);if(k==='ring'){p.rings++;p.sc+=100;p.hp=Math.min(p.max,p.hp+6);if(w.fl)w.fl.g=Math.min(70,w.fl.g+5);}if(k==='gold'){p.gold++;p.sc+=500;p.hp=Math.min(p.max,p.hp+20);if(p.gold%3===0){p.max+=25;p.hp=p.max;ev(w,'more',j);}}if(k==='pick'){p.pw=Math.min(2,p.pw+1);p.sc+=200;}if(k==='bomb')p.bm=Math.min(6,p.bm+1);if(k==='amp')p.hp=Math.min(p.max,p.hp+40);if(k==='heart'){w.lives++;const o=w.ps[1-j];if(o?.out){o.out=0;o.hp=o.max;o.inv=3;w.lives--;ev(w,'again',1-j);}}done=true;}}if(done||q.z>6)w.items.splice(i,1);}
 // ---- beams: a line right across our plane
 for(let i=w.beams.length-1;i>=0;i--){const b=w.beams[i];b.t+=dt;if(b.move&&b.t>b.warn)b.at+=b.move*dt;if(b.t>b.warn&&!b.snd){b.snd=1;ev(w,'beam',b.look);}if(b.t>b.warn&&b.t<b.warn+b.on)for(const p of live)if(b.hz?Math.abs(p.y-b.at)<b.w:Math.abs(p.x-b.at)<b.w)hurt(w,p,b.d||16,'beam');if(b.t>b.warn+b.on)w.beams.splice(i,1);}
 // ---- wingmates
 for(const m of w.mates){m.t+=dt;if(m.st==='chased'){const z=-52+Math.sin(m.t*.8)*6;m.z+=clamp((z-m.z)*2,-44,30)*dt;m.x+=(m.x0*.4+Math.sin(m.t*1.9)*7-m.x)*2.4*dt;m.y+=(7+Math.sin(m.t*2.7)*3-m.y)*2.4*dt;const left=w.foes.filter(f=>f.p==='tail'&&f.m===m.i).length;if(!left&&m.t>.5){m.st='squad';m.t=0;m.secs=5;w.saved++;w.ps[0].sc+=1500;for(const p of w.ps)p.hits+=2;ev(w,'saved',m.i);IT(w,w.saved%3===1?'pick':w.saved%3===2?'bomb':'gold',clamp(m.x,-7,7),m.y,m.z);}else if(m.t>13){m.hp-=45;ev(w,'matehit',m.i,m.x,m.y,m.z);if(m.hp<=0){m.hp=0;m.st='down';w.lost++;ev(w,'matedown',m.i,m.x,m.y,m.z);}else{m.st='squad';m.secs=.5;m.t=0;}}}
  else if(m.st==='squad'){const s=[-1,0,1][m.i],go=m.t>m.secs;m.z+=((go?30:-9-(m.i===1?5:0))-m.z)*(go?.9:1.5)*dt;m.x+=(s*8+Math.sin(m.t*1.1+m.i)*1.6-m.x)*1.6*dt;m.y+=(8.4+(m.i===1?2.6:0)+Math.sin(m.t*1.6+m.i*2)*.8-m.y)*1.8*dt;if(go&&m.z>14)m.st='off';m.cool-=dt;if(!go&&m.cool<=0&&m.z<-4){const f=w.foes.find(q=>q.z<-20&&q.z>-90&&!K[q.k].hard);m.cool=f?.3:.7;if(f)w.bolts.push({x:m.x,y:m.y,z:m.z-1,vx:(f.x-m.x)*.5/Math.max(.2,(m.z-f.z)/165)*.5,vy:(f.y-m.y)*.5/Math.max(.2,(m.z-f.z)/165)*.5,t:0,d:1,o:-1,h:0,u:0});}}}
 // ---- something enormous behind us
 if(w.fl){const F=w.fl;F.t+=dt;F.g+=(w.v-w.vb*1.13)*dt;F.g=Math.min(70,F.g);if(F.g<2){for(const p of live)hurt(w,p,14,'flood');F.g=16;ev(w,'floodhit');}if(F.t>F.secs&&!w.boss){w.fl=null;for(const p of w.ps)p.sc+=2000;ev(w,'floodend');}}
 for(let i=w.acts.length-1;i>=0;i--){const a=w.acts[i];a.t+=dt;if(a.k==='royal')royal(w,a,dt);if(!a.fix)a.z+=w.v*dt*(a.k1??1);if(a.vx)a.x+=a.vx*dt;if(a.vy)a.y+=a.vy*dt;if(a.vz)a.z+=a.vz*dt;if(a.boom&&Math.floor(a.t/a.boom)!==Math.floor((a.t-dt)/a.boom)&&a.t<(a.bs||9))ev(w,'boom',a.x+(rnd(w)-.5)*(a.w||10),a.y+(rnd(w)-.5)*(a.h||6),a.z,a.br||2);if(a.z>30||a.t>(a.secs||14))w.acts.splice(i,1);}
 if(w.boss)B.stepBoss(w,w.boss,dt,orb);}
// through a fork: which side, and the way goes on from the middle of that hole
function turn(w,r){let x=0,n=0;for(const p of w.ps)if(!p.dead&&!p.out){x+=p.x;n++;}const left=!r.shut&&(n?x/n:1)<0,to=left?'l':'r',S=stage(w.k),g=S.segs[to]?to:S.segs.r?'r':'l',ox=left?r.lx:r.rx;w.s0+=segOf(w).len;w.fx=ox;w.route.push(g);w.seg=g;w.ei=0;for(const p of w.ps)p.x=clamp(p.x-ox,-6,6);for(const L of [w.foes,w.orbs,w.bolts,w.items,w.rocks])for(const o of L){o.x-=ox;if(o.x0!=null)o.x0-=ox;}w.gates=0;w.gatesN=0;ev(w,'turn',g,ox);}
// the headliner is down and there is more road (segment 'esc'): out the way we came
function onward(w){const S=stage(w.k);if(!S.segs.esc||w.seg==='esc')return false;w.s1=w.d-w.s0;w.s0=w.d;w.seg='esc';w.ei=0;w.boss=null;w.vT=S.L.v*1.1;w.route.push('esc');w.cp={...(w.cp||{}),d:w.d,seg:'esc',s0:w.d,s1:w.s1,ei:0,route:[...w.route],gates:0,gatesN:0,spawned:w.spawned,saved:w.saved,lost:w.lost,flags:{...w.flags,down:1},ps:w.ps.map(p=>({sc:p.sc,kills:p.kills,hits:p.hits,dmg:p.dmg,best:p.best,rings:p.rings,gold:p.gold,max:p.max,hp:p.max,pw:p.pw,bm:Math.max(1,p.bm)}))};for(const p of w.ps)if(!p.out&&!p.dead)p.hp=p.max;ev(w,'turn','esc',0,w.s1);ev(w,'check');return true;}
// a quick copy (online: one per tick); what never changes once it is there (cp, ev) is shared
const cp1=a=>{const o=new Array(a.length);for(let i=0;i<a.length;i++)o[i]={...a[i]};return o;},clone=w=>({...w,ps:w.ps.map(p=>({...p,lk:p.lk.slice()})),foes:cp1(w.foes),orbs:cp1(w.orbs),bolts:cp1(w.bolts),rocks:cp1(w.rocks),items:cp1(w.items),beams:cp1(w.beams),acts:cp1(w.acts),mates:cp1(w.mates),boss:w.boss&&{...w.boss,sp:cp1(w.boss.sp)},fl:w.fl&&{...w.fl},flags:{...w.flags},route:w.route.slice(),ev:[]});
const total=w=>{const o={score:0,kills:0,hits:0,dmg:0,best:0,rings:0,gold:0};for(const p of w.ps){o.score+=p.sc;o.kills+=p.kills;o.hits+=p.hits;o.dmg+=p.dmg;o.best=Math.max(o.best,p.best);o.rings+=p.rings;o.gold+=p.gold;}return o;};
Object.assign(exports,{onward,FIRE,ROLL,DROP,BOOST,BRAKE,DT,LX,LO,HI,K,PATH,PIECE,GEO,make,step,stage,segOf,metre,wound,hurt,orb,inRock,boxes,ev,clamp,rnd,spawn,byId,aim,alive,need,total,clone});
