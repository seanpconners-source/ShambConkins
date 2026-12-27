// Louder Than Hell: the six headliners (named after the pictures: characters of the 1981 film Heavy Metal, owner, Dec 27). Each stands at z -42 or so and has a set list of attacks. s = how tall its picture (1024 px cell) is in metres,
// w = half its body; idle/attack1/attack2 = the weak spots, [x,y] on that pose of the picture (assets/art/metal/boss-*), rr = how big they are.
const S=require('src/engines/metal/sim.js');const {ev,clamp}=S;const PI=Math.PI,TAU=PI*2;
const D={
 skull:{name:'HANOVER FISTE',hp:120,r:9,y:8.4,s:24.8,w:6,rr:[2.6,2.2,2.2],idle:[[530,300],[244,560],[779,570]],attack1:[[476,315],[842,435],[330,640]],attack2:[[510,340],[330,650],[690,650]],set:['roll','sticks','skulls','roll']},
 chrome:{name:'CAPTAIN STERNN',hp:130,r:8,y:8.4,s:23.5,w:5,rr:[2.8],idle:[[525,300]],attack1:[[439,350]],attack2:[[424,350]],set:['lights','lunge','rings','lights']},
 swamp:{name:'THE BARBARIAN LEADER',hp:140,r:10,y:7,s:27.6,w:6,rr:[3,1.7,1.7],idle:[[608,456],[595,300],[372,575]],attack1:[[471,588],[440,400],[668,395]],attack2:[[588,500],[545,330],[400,690]],set:['spit','tongue','flies','spit']},
 ice:{name:'THE UNDEAD AVIATOR',hp:140,r:9,y:8.4,s:25,w:6,rr:[2.4,2,2],idle:[[600,350],[482,700],[747,625]],attack1:[[555,370],[300,270],[842,488]],attack2:[[555,360],[212,300],[827,300]],set:['chord','hail','choir','chord']},
 forge:{name:'DEN',hp:160,r:10,y:8.8,s:27,w:6,rr:[2.6,2.4],idle:[[525,330],[535,560]],attack1:[[430,370],[455,590]],attack2:[[500,340],[510,540]],set:['hammer','sparks','hammer','chain']},
 void:{name:'THE LOC-NAR',hp:220,r:11,y:8.2,s:25,w:7.6,rr:[2.8,2.2,2.2],idle:[[500,430],[360,590],[650,600]],attack1:[[640,500],[400,430],[470,640]],attack2:[[510,520],[370,640],[650,420]],set:['solo','amps','lights','roll','meteor','solo']}};
// a mark on the picture -> metres from the middle of the boss
const off=(q,pose,i)=>{const [x,y]=(q[pose]||q.idle)[i];return {dx:(x-512)/1024*q.s,dy:(512-y)/1024*q.s};};
function begin(w,k){const q=D[k];w.boss={k,name:q.name,hp:Math.round(q.hp*(w.hard>1?1.15:w.hard<1?.85:1)),max:Math.round(q.hp*(w.hard>1?1.15:w.hard<1?.85:1)),r:q.r*1.2,x:0,y:q.y+22,z:-42,y0:q.y,t:0,st:'enter',tt:0,flash:0,pose:'idle',i:0,q};w.boss.sp=q.rr.map((r,i)=>({k:'bosspot',i,r:r*1.2,...off(q,'idle',i)}));w.foes.length=0;w.vTo=Math.max(20,w.v*.75);ev(w,'boss',k,q.name);}
// weak spots as things a sight can mark
const spots=b=>b.st==='enter'||b.st==='dying'?[]:b.sp.map(s=>{s.x=b.x+s.dx;s.y=b.y+s.dy;s.z=b.z;return s;});
function touch(w,b,s){if(b.st==='enter'||b.st==='dying')return false;if(Math.abs(s.z-b.z)>3.4)return false;for(const q of spots(b))if(Math.hypot(s.x-q.x,s.y-q.y)<q.r+.5){wound(w,b,s.d,q);return true;}if(Math.hypot((s.x-b.x)/b.q.w,(s.y-b.y)/(b.k==='void'?b.q.w:b.q.s*.44))<1){ev(w,'spark',s.x,s.y,s.z);b.hp-=.12;return true;}return false;}
function wound(w,b,d,q){if(!b||b.st==='enter'||b.st==='dying')return;b.hp-=d;b.flash=.08;w.score+=10*d|0;ev(w,'bosshit',q?.x??b.x,q?.y??b.y,b.z);if(b.hp<=0){b.hp=0;b.st='dying';b.tt=0;b.pose='hurt';w.orbs.length=0;w.beams.length=0;w.foes.length=0;w.score+=5000;ev(w,'down',b.k);}}
const lineV=(w,x,o={})=>w.beams.push({x:1,at:x,t:0,warn:1,on:.7,w:1.5,...o}),lineH=(w,y,o={})=>w.beams.push({hz:1,at:y,t:0,warn:1,on:.7,w:1.25,...o});
const A={
 // a drum roll: rings of skulls spreading out, a gap to sit in
 roll(w,b,t,orb,n){if(n(.55)){const N=10+b.mad*2,a0=w.rand()*TAU;b.pose=b.c%2?'attack1':'attack2';for(let i=0;i<N;i++){const a=a0+i/N*TAU,R=3.4;w.orbs.push({x:b.x+Math.cos(a)*2,y:b.y+Math.sin(a)*2,z:b.z,vx:Math.cos(a)*R*(1.6+b.c%2*.8),vy:Math.sin(a)*R*(1.6+b.c%2*.8)-1.4,vz:25,r:.7,d:9,t:0});}ev(w,'drum',b.c);}return t>4.4;},
 sticks(w,b,t,orb,n){if(n(1.25)){b.pose=b.c%2?'attack1':'attack2';const x=clamp(w.p.x,-8,8);lineV(w,x,{warn:.85,on:.5,w:1.7,look:'stick'});if(b.mad)lineV(w,x+(x>0?-6:6),{warn:.95,on:.5,w:1.4,look:'stick'});}return t>5.2;},
 skulls(w,b,t,orb,n){if(t<.1&&!b.did){b.did=1;S.PIECE.spin(w,'skullbird',5+b.mad*2,0,6);}b.pose='attack1';return t>4.6;},
 lights(w,b,t,orb,n){if(n(1.5)){b.pose='attack1';const L=b.c%2;lineV(w,L?-10:10,{warn:.8,on:1.5,w:1.1,move:L?13.5:-13.5,look:'light'});if(b.mad)lineH(w,L?2:10,{warn:1.1,on:1,w:1,look:'light'});ev(w,'hum');}return t>5.6;},
 lunge(w,b,t,orb){b.pose=t<1?'attack2':'attack1';if(t<1)b.tx=w.p.x;if(t>1&&t<1.7)b.zz=-42+(t-1)/.7*38;else if(t>=1.7)b.zz=Math.max(-42,(b.zz??-42)-50*(1/60));if(t>1.5&&t<1.75&&!b.did&&Math.abs(w.p.x-b.x)<5.4&&w.p.y<b.y+5){b.did=1;S.hurt(w,20,'boss');}if(t>1&&t<1.02)ev(w,'roar');return t>3.1;},
 rings(w,b,t,orb,n){if(n(.24-.05*b.mad)){b.pose='attack2';const a=t*2.4;for(const s of [0,PI])w.orbs.push({x:b.x+Math.cos(a+s)*6,y:b.y+Math.sin(a+s)*4,z:b.z,vx:-Math.cos(a+s)*1.6,vy:-Math.sin(a+s)*1.2,vz:28,r:.6,d:9,t:0});ev(w,'orb',b.x,b.y,b.z);}return t>4.8;},
 spit(w,b,t,orb,n){if(n(.8-.16*b.mad)){b.pose='attack1';for(let i=-1;i<=1;i++)w.orbs.push({x:b.x,y:b.y-2,z:b.z,vx:(w.p.x-b.x)/1.7+i*3.2,vy:7.5,vz:30,g:9,r:1,d:12,t:0,look:'acid'});ev(w,'spit');}return t>4.4;},
 tongue(w,b,t,orb,n){if(n(1.3)){b.pose='attack2';lineH(w,clamp(w.p.y,2,10),{warn:.8,on:.55,w:1.3,look:'tongue'});if(b.mad)lineV(w,clamp(w.p.x,-8,8),{warn:1.1,on:.5,w:1.3,look:'tongue'});}return t>4.6;},
 flies(w,b,t){if(!b.did){b.did=1;S.PIECE.dive(w,'wasp',5+b.mad*2);}b.pose='idle';return t>4.4;},
 chord(w,b,t,orb,n){if(n(1.35)){b.pose='attack1';const g=w.rand()*3|0;[2.4,5.8,9.2].forEach((y,i)=>{if(i!==g)lineH(w,y,{warn:1.05,on:.55,w:1.35,look:'note'});});}return t>5.6;},
 hail(w,b,t,orb,n){if(n(.17)){b.pose='attack2';w.orbs.push({x:(w.rand()-.5)*22,y:15,z:-34-w.rand()*20,vx:0,vy:-6.4,vz:27,r:.7,d:9,t:0,look:'ice'});}return t>4.6;},
 choir(w,b,t,orb,n){if(n(.5)){b.pose='attack1';const s=[-6.4,0,6.4][b.c%3];for(let i=-1-b.mad;i<=1+b.mad;i++)orb(w,b.x+s,b.y+3,b.z,27,0,{look:'ice'}),w.orbs.at(-1).vx+=i*3.4;ev(w,'orb',b.x,b.y,b.z);}return t>4.4;},
 hammer(w,b,t,orb,n){if(n(1.6)){b.pose='attack1';const L=w.p.x<-3?-6:w.p.x>3?6:0;lineV(w,L,{warn:.95,on:.45,w:3.3,look:'hammer',d:22});if(b.mad)lineV(w,L===6?-6:6,{warn:1.5,on:.45,w:3.3,look:'hammer',d:22});}if(t%1.6>1)b.pose='attack2';return t>5;},
 sparks(w,b,t,orb,n){if(n(.14)){b.pose='attack2';const a=Math.sin(t*2.2);w.orbs.push({x:b.x+a*7,y:b.y+3,z:b.z,vx:a*5+(w.rand()-.5)*3,vy:3,vz:27,g:4.6,r:.6,d:9,t:0,look:'ember'});}return t>4.4;},
 chain(w,b,t,orb,n){if(n(1.2)){b.pose='attack1';lineH(w,b.c%2?3:8.4,{warn:.8,on:.8,w:1.9,look:'chain'});}return t>4.6;},
 solo(w,b,t,orb,n){if(n(.11)){b.pose=Math.floor(t*4)%2?'attack1':'attack2';const a=t*3.1;for(let i=0;i<(b.mad?3:2);i++){const q=a+i*TAU/(b.mad?3:2);w.orbs.push({x:b.x,y:b.y,z:b.z,vx:Math.cos(q)*5.4,vy:Math.sin(q)*4.2,vz:30,r:.6,d:9,t:0,look:'bolt'});}if(b.c%3===0)ev(w,'orb',b.x,b.y,b.z);}return t>5;},
 amps(w,b,t,orb,n){if(n(1.15)){b.pose='attack1';const g=(w.rand()*4|0);[-7.5,-2.5,2.5,7.5].forEach((x,i)=>{if(i!==g)lineV(w,x,{warn:1,on:.5,w:2.2,look:'amp'});});}return t>4.8;},
 meteor(w,b,t,orb,n){if(n(.42)){b.pose='attack2';w.orbs.push({x:clamp(w.p.x+(w.rand()-.5)*9,-9,9),y:22,z:-46,vx:0,vy:-9.6,vz:27,r:1.4,d:15,t:0,look:'rock'});}return t>4.6;}};
function stepBoss(w,b,dt,orb){b.t+=dt;b.tt+=dt;if(b.flash>0)b.flash-=dt;b.mad=b.hp<b.max*.5?1:0;if(b.st==='enter'){b.y+=(b.y0-b.y)*2*dt;if(b.tt>3){b.st='rest';b.tt=0;ev(w,'fight');}return;}
 if(b.st==='dying'){b.pose='hurt';b.y-=2.2*dt*Math.min(3,b.tt);if(Math.floor(b.tt*8)!==Math.floor((b.tt-dt)*8)&&b.tt<2.6)ev(w,'boom',b.x+(w.rand()-.5)*b.r*2,b.y+(w.rand()-.5)*b.r*1.4,b.z,1.6);if(b.tt>2.6&&!b.big){b.big=1;ev(w,'boom',b.x,b.y,b.z,6);b.gone=1;}if(b.tt>4.4)w.over={won:true};return;}
 b.x+=((b.st==='lunge'?b.tx??b.x:Math.sin(b.t*.55)*5)-b.x)*(b.st==='lunge'?3:1.2)*dt;b.y+=(b.y0+Math.sin(b.t*1.1)*.9-b.y)*2*dt;b.z=b.st==='lunge'?(b.zz??-42):-42;
 for(const s of b.sp){const o=off(b.q,b.pose,s.i),k=Math.min(1,dt*9);s.dx+=(o.dx-s.dx)*k;s.dy+=(o.dy-s.dy)*k;}
 if(b.st==='rest'){b.pose='idle';if(b.tt>(b.mad?.9:1.4)){b.st=b.q.set[b.i++%b.q.set.length];b.tt=0;b.c=-1;b.did=0;b.nx=0;b.zz=null;}return;}
 const n=per=>{if(b.tt>=b.nx){b.nx=b.nx+per;b.c++;return true;}return false;};if(w.p.dead)return;if(A[b.st](w,b,b.tt,orb,n)){b.st='rest';b.tt=0;}}
Object.assign(exports,{D,begin,spots,touch,wound,stepBoss});
