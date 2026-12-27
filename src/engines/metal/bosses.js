// Louder Than Hell: the headliners (named after the pictures: characters of the 1981 film Heavy Metal, owner, Dec 27). Each stands at z -42 or so
// and plays a set list of attacks; under half its strength it plays faster, under a fifth it stops resting (b.mad 0, 1, 2).
// s = how tall its picture (1024 px cell) is in metres, w = half its body; idle/attack1/attack2 = the weak spots, [x,y] on that pose of the
// picture (assets/art/metal/boss-*), rr = how big they are. pic = another picture than its own ('foe:ship' = a foe's sheet).
// Plain data and rnd(w) only: the same on both phones.
const S=require('src/engines/metal/sim.js');const {ev,clamp,rnd}=S;const PI=Math.PI,TAU=PI*2;
const D={
 skull:{name:'HANOVER FISTE',hp:230,r:9,y:8.4,s:24.8,w:6,rr:[2.6,2.2,2.2],idle:[[530,300],[244,560],[779,570]],attack1:[[476,315],[842,435],[330,640]],attack2:[[510,340],[330,650],[690,650]],set:['roll','sticks','quake','skulls','boulder','sticks']},
 cab:{name:'THE LAST CAB',hp:230,r:9,y:7.4,s:27,w:9,pic:'foe:biker',air:1,rr:[2,2,2.2],idle:[[250,560],[774,560],[512,330]],attack1:[[250,560],[774,560],[512,330]],attack2:[[250,560],[774,560],[512,330]],set:['lights','fares','lunge','rings','boulder']},
 swamp:{name:'THE BARBARIAN LEADER',hp:260,r:10,y:7,s:27.6,w:6,rr:[3,1.7,1.7],idle:[[608,456],[595,300],[372,575]],attack1:[[471,588],[440,400],[668,395]],attack2:[[588,500],[545,330],[400,690]],set:['spit','tongue','flies','geyser','spit','cross']},
 chrome:{name:'CAPTAIN STERNN',hp:240,r:8,y:8.4,s:23.5,w:5,rr:[2.8],idle:[[525,300]],attack1:[[439,350]],attack2:[[424,350]],set:['lights','lunge','rings','fares','lights','tracer']},
 bomber:{name:'THE LAST BOMBER',hp:300,r:15,y:9,s:46,w:19,pic:'foe:ship',air:1,rr:[1.9,1.9,1.9,1.9,2.2],idle:[[165,520],[330,525],[694,525],[859,520],[512,540]],attack1:[[165,520],[330,525],[694,525],[859,520],[512,540]],attack2:[[165,520],[330,525],[694,525],[859,520],[512,540]],set:['tracer','carpet','squadron','hail','carpet']},
 ice:{name:'THE UNDEAD AVIATOR',hp:280,r:9,y:8.4,s:25,w:6,rr:[2.4,2,2],idle:[[600,350],[482,700],[747,625]],attack1:[[555,370],[300,270],[842,488]],attack2:[[555,360],[212,300],[827,300]],set:['chord','hail','choir','squadron','chord','cross']},
 forge:{name:'DEN',hp:320,r:10,y:8.8,s:27,w:6,rr:[2.6,2.4],idle:[[525,330],[535,560]],attack1:[[430,370],[455,590]],attack2:[[500,340],[510,540]],set:['hammer','sparks','geyser','hammer','chain','quake']},
 rivals:{name:'THE NIGHT SHIFT',hp:1,gang:4,r:1,y:8,s:1,w:1,rr:[],idle:[],set:[]},
 void:{name:'THE LOC-NAR',hp:430,r:11,y:8.2,s:25,w:7.6,round:1,air:1,rr:[2.8,2.2,2.2],idle:[[500,430],[360,590],[650,600]],attack1:[[640,500],[400,430],[470,640]],attack2:[[510,520],[370,640],[650,420]],set:['solo','amps','lights','roll','meteor','shards','solo']},
 core:{name:'THE SUM OF ALL EVILS',hp:520,r:11,y:8,s:27,w:8,pic:'void',round:1,air:1,rr:[3,2,2,2],idle:[[512,512],[360,400],[660,420],[520,690]],attack1:[[512,512],[350,400],[663,415],[518,695]],attack2:[[512,512],[352,405],[665,435],[520,700]],set:['solo','sticks','amps','spit','chord','hammer','shards','cross','meteor']}};
// a mark on the picture -> metres from the middle of the boss
const off=(q,pose,i)=>{const [x,y]=(q[pose]||q.idle)[i];return {dx:(x-512)/1024*q.s,dy:(512-y)/1024*q.s};};
function begin(w,k){const q=D[k],hp=Math.round(q.hp*(w.hard>1?1.15:w.hard<1?.85:1)*(w.np>1?1.45:1));w.boss={k,hp,max:hp,r:q.r*1.2,x:0,y:q.y+24,z:-42,y0:q.y,t:0,st:'enter',tt:0,flash:0,pose:'idle',i:0,c:-1,nx:0,did:0,mad:0,tx:0,zz:-42};w.boss.sp=q.rr.map((r,i)=>({k:'bosspot',id:-1-i,i,r:r*1.2,...off(q,'idle',i),x:0,y:0,z:-42}));for(const f of w.foes)if(f.z<-8)f.gone=1;w.foes=w.foes.filter(f=>!f.gone);w.fl=null;w.vT=Math.max(20,S.stage(w.k).L.v*.75);ev(w,'boss',k,q.name);
 if(q.gang){w.vT=S.stage(w.k).L.v;for(let i=0;i<q.gang;i++)S.spawn(w,'rival',{p:'rival',x:(i-1.5)*7,y:10+i%2*2,z:14+i*3,i,gx:(i-1.5)*6,gy:7+i%2*3,gz:-34-i*4,ph:3.4,who:i,boss:1,hp:Math.round(34*(w.np>1?1.4:1)*w.hard)});w.boss.max=w.boss.hp=w.foes.filter(f=>f.boss).reduce((a,f)=>a+f.hp,0);}}
// weak spots as things a sight can mark
const spots=b=>b.st==='enter'||b.st==='dying'?[]:b.sp.map(s=>{s.x=b.x+s.dx;s.y=b.y+s.dy;s.z=b.z;return s;});
function touch(w,b,s){const q0=D[b.k];if(b.st==='enter'||b.st==='dying'||q0.gang)return false;if(Math.abs(s.z-b.z)>3.4)return false;for(const q of spots(b))if(Math.hypot(s.x-q.x,s.y-q.y)<q.r+.5){wound(w,b,s.d,q,s.o);return true;}if(Math.hypot((s.x-b.x)/q0.w,(s.y-b.y)/(q0.round?q0.w:q0.pic?q0.s*.16:q0.s*.44))<1){ev(w,'spark',s.x,s.y,s.z);b.hp-=.12;return true;}return false;}
function wound(w,b,d,q,by=0){if(!b||b.st==='enter'||b.st==='dying'||D[b.k].gang)return;b.hp-=d;b.flash=.08;(w.ps[by]||w.ps[0]).sc+=10*d|0;ev(w,'bosshit',q?.x??b.x,q?.y??b.y,b.z,d);if(b.hp<=0)die(w,b);}
function die(w,b){b.hp=0;b.st='dying';b.tt=0;b.pose='hurt';w.orbs.length=0;w.beams.length=0;for(const f of w.foes)if(!f.dead)ev(w,'kill',f.x,f.y,f.z,f.k,1,f.r,-1);w.foes.length=0;for(const p of w.ps){p.sc+=5000;p.hits+=10;}ev(w,'down',b.k);}
const lineV=(w,x,o={})=>w.beams.push({x:1,at:x,t:0,warn:1,on:.7,w:1.5,...o}),lineH=(w,y,o={})=>w.beams.push({hz:1,at:y,t:0,warn:1,on:.7,w:1.25,...o});
const push=(w,o)=>w.orbs.push({t:0,...o});
const A={
 // rings of skulls spreading out, a gap to sit in
 roll(w,b,t,orb,n){if(n(.55)){const N=10+Math.min(1,b.mad)*2,a0=rnd(w)*TAU;b.pose=b.c%2?'attack1':'attack2';for(let i=0;i<N;i++){const a=a0+i/N*TAU,R=3.4;push(w,{x:b.x+Math.cos(a)*2,y:b.y+Math.sin(a)*2,z:b.z,vx:Math.cos(a)*R*(1.6+b.c%2*.8),vy:Math.sin(a)*R*(1.6+b.c%2*.8)-1.4,vz:25,r:.7,d:9});}ev(w,'drum',b.c);}return t>4.4;},
 // his fists come down where you are
 sticks(w,b,t,orb,n){if(n(1.25)){b.pose=b.c%2?'attack1':'attack2';const x=clamp(S.aim(w,b.c).x,-8,8);lineV(w,x,{warn:.85,on:.5,w:1.7,look:'stick'});if(b.mad)lineV(w,x+(x>0?-6:6),{warn:.95,on:.5,w:1.4,look:'stick'});}return t>5.2;},
 // he stamps: the floor jumps, be up high; then low under his swing
 quake(w,b,t,orb,n){if(n(1.7)){b.pose=b.c%2?'attack1':'attack2';if(b.c%2)lineH(w,9.8,{warn:1,on:.55,w:2.9,look:'chain'});else{lineH(w,2.6,{warn:1,on:.6,w:2.8,look:'quake'});ev(w,'stamp');}}return t>5.4;},
 boulder(w,b,t,orb,n){if(n(.95-.2*Math.min(1,b.mad))){b.pose=b.c%2?'attack1':'attack2';for(const s of b.mad?[-1,1]:[0]){orb(w,b.x+s*4,b.y+4,b.z,31,0,{look:'rock',r:1.5,d:15,hm:1.1,to:b.c},b.c);}ev(w,'throw',b.x,b.y,b.z);}return t>5;},
 skulls(w,b,t){if(t<.1&&!b.did){b.did=1;S.PIECE.spin(w,null,'skullbird',5+b.mad*2,0,6);}b.pose='attack1';return t>4.6;},
 // whoever still works for him comes from behind
 fares(w,b,t){if(!b.did){b.did=1;S.PIECE.behind(w,null,b.k==='cab'?'biker':'drone',3+Math.min(1,b.mad));}b.pose='attack2';return t>5.4;},
 squadron(w,b,t){if(!b.did){b.did=1;S.PIECE.cross(w,null,'ghost',4+b.mad,1,7);S.PIECE.cross(w,null,'ghost',4+b.mad,-1,5);}b.pose='attack1';return t>5;},
 shards(w,b,t){if(!b.did){b.did=1;S.PIECE.helix(w,null,'shard',8+b.mad*2,0,6);}b.pose='attack2';return t>5;},
 lights(w,b,t,orb,n){if(n(1.5)){b.pose='attack1';const L=b.c%2;lineV(w,L?-10:10,{warn:.8,on:1.5,w:1.1,move:L?13.5:-13.5,look:'light'});if(b.mad)lineH(w,L?2:10,{warn:1.1,on:1,w:1,look:'light'});ev(w,'hum');}return t>5.6;},
 lunge(w,b,t){b.pose=t<1?'attack2':'attack1';if(t<1)b.tx=S.aim(w,b.i).x;if(t>1&&t<1.7)b.zz=-42+(t-1)/.7*38;else if(t>=1.7)b.zz=Math.max(-42,b.zz-50/60);if(t>1.5&&t<1.75)for(const p of w.ps)if(!p.dead&&!p.out&&Math.abs(p.x-b.x)<5.4&&p.y<b.y+5)S.hurt(w,p,20,'boss');if(t>1&&t<1.02)ev(w,'roar');return t>3.1;},
 rings(w,b,t,orb,n){if(n(.24-.05*b.mad)){b.pose='attack2';const a=t*2.4;for(const s of [0,PI])push(w,{x:b.x+Math.cos(a+s)*6,y:b.y+Math.sin(a+s)*4,z:b.z,vx:-Math.cos(a+s)*1.6,vy:-Math.sin(a+s)*1.2,vz:28,r:.6,d:9});ev(w,'orb',b.x,b.y,b.z);}return t>4.8;},
 // a stream that follows you: keep moving
 tracer(w,b,t,orb,n){if(n(.13)&&t%1.9<1.35){b.pose='attack1';const s=b.k==='bomber'?[-7,0,7][Math.floor(t/1.9)%3]:3;orb(w,b.x+s,b.y+(b.k==='bomber'?-1:3),b.z,40,.8,{r:.5,d:8,look:b.k==='bomber'?'ember':'bolt'},Math.floor(t/1.9));if(b.c%3===0)ev(w,'orb',b.x,b.y,b.z,'turret');}return t>5.7;},
 // bombs walk across the sky from one side to the other
 carpet(w,b,t,orb,n){if(n(.42)&&b.c<9){b.pose='attack2';const d=b.i%2?1:-1,x=d*(-8.6+b.c*2.15);lineV(w,x,{warn:.9,on:.35,w:1.15,look:'hammer',d:16});}return t>5.4;},
 spit(w,b,t,orb,n){if(n(.8-.16*Math.min(2,b.mad))){b.pose='attack1';const p=S.aim(w,b.c);for(let i=-1;i<=1;i++)push(w,{x:b.x,y:b.y-2,z:b.z,vx:(p.x-b.x)/1.7+i*3.2,vy:7.5,vz:30,g:9,r:1,d:12,look:'acid'});ev(w,'spit');}return t>4.4;},
 tongue(w,b,t,orb,n){if(n(1.3)){b.pose='attack2';const p=S.aim(w,b.c);lineH(w,clamp(p.y,2,10),{warn:.8,on:.55,w:1.3,look:'tongue'});if(b.mad)lineV(w,clamp(p.x,-8,8),{warn:1.1,on:.5,w:1.3,look:'tongue'});}return t>4.6;},
 // two blades crossing: find the quarter that is left
 cross(w,b,t,orb,n){if(n(1.8)){b.pose=b.c%2?'attack2':'attack1';const qx=rnd(w)<.5?-1:1,qy=rnd(w)<.5?0:1;for(const x of qx<0?[2,5,8]:[-8,-5,-2])lineV(w,x,{warn:1.2,on:.5,w:1.5,look:b.k==='ice'?'note':'tongue'});lineH(w,qy?3:9.4,{warn:1.2,on:.5,w:2.4,look:b.k==='ice'?'note':'tongue'});}return t>5.6;},
 geyser(w,b,t,orb,n){if(n(.55)&&b.c<8){b.pose=b.c%2?'attack1':'attack2';const x=b.c%2?clamp(S.aim(w,b.c).x,-8,8):-8+((b.c*5)%17);lineV(w,x,{warn:.95,on:.6,w:1.5,look:'geyser',d:14});}return t>5.4;},
 flies(w,b,t){if(!b.did){b.did=1;S.PIECE.dive(w,null,'wasp',5+b.mad*2);}b.pose='idle';return t>4.4;},
 chord(w,b,t,orb,n){if(n(1.35)){b.pose='attack1';const g=rnd(w)*3|0;[2.4,5.8,9.2].forEach((y,i)=>{if(i!==g)lineH(w,y,{warn:1.05,on:.55,w:1.35,look:'note'});});}return t>5.6;},
 hail(w,b,t,orb,n){if(n(.17)){b.pose='attack2';push(w,{x:(rnd(w)-.5)*22,y:15,z:-34-rnd(w)*20,vx:0,vy:-6.4,vz:27,r:.7,d:9,look:b.k==='bomber'?'ember':'ice'});}return t>4.6;},
 choir(w,b,t,orb,n){if(n(.5)){b.pose='attack1';const s=[-6.4,0,6.4][b.c%3];for(let i=-1-b.mad;i<=1+b.mad;i++){orb(w,b.x+s,b.y+3,b.z,27,0,{look:'ice'},b.c);w.orbs[w.orbs.length-1].vx+=i*3.4;}ev(w,'orb',b.x,b.y,b.z);}return t>4.4;},
 hammer(w,b,t,orb,n){if(n(1.6)){b.pose='attack1';const x=S.aim(w,b.c).x,L=x<-3?-6:x>3?6:0;lineV(w,L,{warn:.95,on:.45,w:3.3,look:'hammer',d:22});if(b.mad)lineV(w,L===6?-6:6,{warn:1.5,on:.45,w:3.3,look:'hammer',d:22});}if(t%1.6>1)b.pose='attack2';return t>5;},
 sparks(w,b,t,orb,n){if(n(.14)){b.pose='attack2';const a=Math.sin(t*2.2);push(w,{x:b.x+a*7,y:b.y+3,z:b.z,vx:a*5+(rnd(w)-.5)*3,vy:3,vz:27,g:4.6,r:.6,d:9,look:'ember'});}return t>4.4;},
 chain(w,b,t,orb,n){if(n(1.2)){b.pose='attack1';lineH(w,b.c%2?3:8.4,{warn:.8,on:.8,w:1.9,look:'chain'});}return t>4.6;},
 solo(w,b,t,orb,n){if(n(.11)){b.pose=Math.floor(t*4)%2?'attack1':'attack2';const a=t*3.1,m=b.mad?3:2;for(let i=0;i<m;i++){const q=a+i*TAU/m;push(w,{x:b.x,y:b.y,z:b.z,vx:Math.cos(q)*5.4,vy:Math.sin(q)*4.2,vz:30,r:.6,d:9,look:'bolt'});}if(b.c%3===0)ev(w,'orb',b.x,b.y,b.z);}return t>5;},
 amps(w,b,t,orb,n){if(n(1.15)){b.pose='attack1';const g=(rnd(w)*4|0);[-7.5,-2.5,2.5,7.5].forEach((x,i)=>{if(i!==g)lineV(w,x,{warn:1,on:.5,w:2.2,look:'amp'});});}return t>4.8;},
 meteor(w,b,t,orb,n){if(n(.42)){b.pose='attack2';push(w,{x:clamp(S.aim(w,b.c).x+(rnd(w)-.5)*9,-9,9),y:22,z:-46,vx:0,vy:-9.6,vz:27,r:1.4,d:15,look:'rock'});}return t>4.6;}};
function stepBoss(w,b,dt,orb){const q=D[b.k];b.t+=dt;b.tt+=dt;if(b.flash>0)b.flash-=dt;
 if(q.gang&&b.st!=='dying'){const L=w.foes.filter(f=>f.boss);b.hp=L.reduce((a,f)=>a+f.hp,0);if(b.st==='enter'){if(b.tt>3){b.st='rest';ev(w,'fight');}return;}if(!L.length){die(w,b);b.quick=1;}if(L.length&&L.length<3&&!b.did){b.did=1;S.PIECE.behind(w,null,'biker',3);}return;}
 const mad=b.hp<b.max*.22?2:b.hp<b.max*.5?1:0;if(mad>b.mad){b.mad=mad;ev(w,'mad',mad,b.k);}
 if(b.st==='enter'){b.y+=(b.y0-b.y)*2*dt;if(b.tt>3){b.st='rest';b.tt=0;ev(w,'fight');}return;}
 if(b.st==='dying'){b.pose='hurt';if(!b.quick){b.y-=2.2*dt*Math.min(3,b.tt);if(Math.floor(b.tt*8)!==Math.floor((b.tt-dt)*8)&&b.tt<2.6)ev(w,'boom',b.x+(rnd(w)-.5)*b.r*2,b.y+(rnd(w)-.5)*b.r*1.4,b.z,1.6+rnd(w));if(b.tt>2.6&&!b.big){b.big=1;ev(w,'boom',b.x,b.y,b.z,7);b.gone=1;}}else b.gone=1;if(b.tt>(b.quick?2.2:4.4)&&!S.onward(w))w.over={won:true};return;}
 b.x+=((b.st==='lunge'?b.tx:Math.sin(b.t*.55)*5)-b.x)*(b.st==='lunge'?3:1.2)*dt;b.y+=(b.y0+Math.sin(b.t*1.1)*.9-b.y)*2*dt;b.z=b.st==='lunge'?b.zz:b.z+(-42-b.z)*Math.min(1,dt*4);
 for(const s of b.sp){const o=off(q,b.pose,s.i),k=Math.min(1,dt*9);s.dx+=(o.dx-s.dx)*k;s.dy+=(o.dy-s.dy)*k;}
 if(b.st==='rest'){b.pose='idle';if(b.tt>[1.4,.9,.35][b.mad]){b.st=q.set[b.i++%q.set.length];b.tt=0;b.c=-1;b.did=0;b.nx=0;b.zz=-42;}return;}
 const n=per=>{if(b.tt>=b.nx){b.nx=b.nx+per;b.c++;return true;}return false;};if(!S.alive(w).length)return;if(A[b.st](w,b,b.tt,orb,n)){b.st='rest';b.tt=0;}}
// which picture shows a headliner: its own sheet when it is painted, else what stands in for it
const picOf=(A,n,p='idle')=>{const pc=D[n]?.pic;if(A.pic('boss-'+n)||!pc)return ['boss-'+n,p];return pc.startsWith('foe:')?['foe-'+pc.slice(4),({idle:'a1',attack1:'a2',attack2:'attack',hurt:'a2'})[p]||'a1']:['boss-'+pc,p];};
Object.assign(exports,{picOf,D,begin,spots,touch,wound,stepBoss});
