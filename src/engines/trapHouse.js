// HOME ALONE · BATTLE PLAN (id home-alone-paint-can, engine 'slingshot'): the McCallister staircase from the inside. The Wet Bandits come
// through the front door in waves and climb to your room. Paint cans hang on ropes in the stairwell: grab one, haul it back, FLING it.
// A burglar who gets hit goes backwards down the stairs and takes everybody behind him along. Tap a burglar = BB gun. Tap a ready
// trap (ice, micro machines, the iron, the doorknob, the tarantula) while they're on it. Every injury is money on their hospital bill
// = your score; three burglars at your door and it's over. A full FILTHY ANIMAL meter plays the gangster movie: everybody runs.
// 1P = night after night until they get you; two on one phone = three waves each on the same night.
const {createAct,clamp,lerp,ease}=require('src/engines/act/kit.js');
const {makeSong}=require('src/engines/act/songs.js');
const {P,blend,drawBody,drawGangHead}=require('src/engines/dd/body.js');

// ---- the house: a path from the front door to your room, stairs in between; the taller the screen the more flights
function buildHouse(W,H){const wide=W>H*1.15,h={};
 if(wide){const ww=clamp(820*W/H,1300,1900);Object.assign(h,{w:ww,h:820,wide});const x1=ww-60;h.path=[[x1,748],[ww*.70,748],[ww*.30,356],[ww*.155,356]];h.stairs=[[ww*.70,748,ww*.30,356]];h.floors=[[ww*.66,748,ww,1],[0,356,ww*.305,1]];h.kevin=[ww*.085,356];h.door=[x1,748];h.face=1;
  h.cans=[{ax:ww*.36,ay:-30,len:395},{ax:ww*.555,ay:-30,len:560}];h.spots={door:[ww*.955,748],hall:[ww*.80,748],stairs:[ww*.5,552],landing:[ww*.24,356],iron:[ww*.80,330]};}
 else{const hh=clamp(1000*H/W,1060,1950),n=hh>1420?3:2;Object.assign(h,{w:1000,h:hh});const top=Math.max(hh*.235+40,100000/W+210),bot=hh-62,fy=[];for(let i=0;i<=n;i++)fy.push(bot-(bot-top)*i/n);
  h.path=[[40,fy[0]]];h.stairs=[];h.floors=[[0,fy[0],1000,1]];let side=1;for(let i=0;i<n;i++){const a=side>0?760:240,b=side>0?270:730;h.path.push([a,fy[i]],[b,fy[i+1]]);h.stairs.push([a,fy[i],b,fy[i+1]]);h.floors.push(side>0?[0,fy[i+1],b+8,1]:[b-8,fy[i+1],1000,1]);side=-side;if(i<n-1)h.path.push([side>0?120:880,fy[i+1]]);}
  const e=side>0?-1:1;h.path.push([e<0?190:810,fy[n]]);h.kevin=[e<0?92:908,fy[n]];h.door=[40,fy[0]];h.face=e<0?1:-1;
  h.cans=[{ax:300,ay:-40,len:top+(bot-top)/n*.42+40},{ax:690,ay:-40,len:top+(bot-top)*(n>2?1.55/n:.78)+40}];
  const st=h.stairs[0];h.spots={door:[86,fy[0]],hall:[430,fy[0]],stairs:[(st[0]+st[2])/2,(st[1]+st[3])/2],landing:[side>0?(n%2?130:140):870,fy[1]],iron:[430,fy[1]+60]};if(n>=2)h.spots.landing=[150,fy[1]];}
 let L=0;h.seg=[];for(let i=1;i<h.path.length;i++){const [ax,ay]=h.path[i-1],[bx,by]=h.path[i],l=Math.hypot(bx-ax,by-ay);h.seg.push({ax,ay,bx,by,l,s0:L,stair:Math.abs(by-ay)>8});L+=l;}h.L=L;
 h.at=s=>{s=clamp(s,0,L);for(const g of h.seg)if(s<=g.s0+g.l+.01){const k=(s-g.s0)/g.l;return {x:lerp(g.ax,g.bx,k),y:lerp(g.ay,g.by,k),dir:Math.sign(g.bx-g.ax)||1,stair:g.stair,g};}const g=h.seg[h.seg.length-1];return {x:g.bx,y:g.by,dir:1,stair:false,g};};
 h.near=(x,y)=>{let best=0,bd=1e9;for(let s=0;s<=L;s+=20){const p=h.at(s),d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=s;}}return best;};
 return h;}
const TRAPS={ice:{icon:'🧊',name:'ICY STEPS',at:'stairs',cd:11,wave:2,say:'Hose down the steps. Tap it while they’re on the bottom flight.'},cars:{icon:'🚗',name:'MICRO MACHINES',at:'landing',cd:10,wave:3,say:'Toy cars all over the landing. Tap when somebody steps on it.'},
 iron:{icon:'🧺',name:'THE IRON',at:'hall',cd:9,wave:4,say:'It comes down the laundry chute into the hall. Face first.'},knob:{icon:'🚪',name:'THE DOORKNOB',at:'door',cd:13,wave:5,say:'Red hot. Tap when they come through the door.'},spider:{icon:'🕷️',name:'BUZZ’S TARANTULA',at:null,cd:18,wave:6,say:'Let him out: the burglar nearest your room runs all the way back.'}};
const HURT={can:['PAINT CAN TO THE FACE','BROKEN NOSE','LOST A TOOTH','CONCUSSION'],stairs:['DOWN THE STAIRS','BRUISED TAILBONE','TWISTED ANKLE','SPINE'],ice:['SLIPPED ON ICE','CRACKED HIP'],cars:['MICRO MACHINES','FLAT ON HIS BACK'],iron:['IRON MARK, FOREHEAD','FACIAL FRACTURE'],knob:['THE LETTER M, BURNED IN','THIRD-DEGREE HAND'],spider:['HEART PALPITATIONS'],bb:['BB TO THE FOREHEAD','BB SOMEWHERE WORSE'],pile:['LANDED ON HIS PARTNER']};
const KINDS={harry:{hp:3.4,v:62,k:1.6,big:1.12,o:{shirt:'#3c3a34',vest:'#5a5146',pants:'#2b2a2c',skin:'#e6b690',shoe:'#15120f',belt:'#15120f'}},marv:{hp:4.2,v:55,k:1.92,big:.94,o:{shirt:'#5b4a34',vest:'#7a5f3c',pants:'#33302e',skin:'#eabf9c',shoe:'#1a1512',belt:'#1a1512',stripe:'#a88652'}},goon:{hp:2.2,v:76,k:1.68,big:1,o:{shirt:'#2f3338',pants:'#1c1d22',skin:'#d9a883',shoe:'#0f0f12',belt:'#0f0f12'}},crow:{hp:3,v:66,k:1.74,big:1.08,bar:true,o:{shirt:'#4a2f2a',vest:'#2b1c18',pants:'#26262b',skin:'#c99470',shoe:'#0f0f12',belt:'#3a2a1c'}},runner:{hp:1.4,v:122,k:1.5,big:.88,o:{shirt:'#7a2a2a',pants:'#26262b',skin:'#e6b690',shoe:'#eee',belt:'#111'}}};
const SAY={in:['Kids are scared of the dark.','He’s only a kid!','I’m gonna get you!','Did you get him?','We’re the Wet Bandits!'],hurt:['AAAAARGH!','My HEAD!','Merry Christmas, little fella!','I’m up, I’m up...','WHY?!']};

// Harry and Marv's own drawn heads (cx,cy = face middle, w = face width)
function burglarHead(g,kind,cx,cy,w,dir,tilt,hurt,t){const st=kind==='harry'?'bald':kind==='marv'?'none':kind==='crow'?'scruffy':'bald';
 drawGangHead(g,cx,cy,w,st,{face:dir,tilt,mood:hurt?'hurt':'angry',id:kind,skin:KINDS[kind]?.o.skin});
 g.save();g.translate(cx,cy);g.rotate(tilt);g.scale(dir,1);const r=w*.5;g.lineWidth=Math.max(1,w*.06);g.strokeStyle='rgba(0,0,0,.65)';
 if(kind==='harry'||kind==='goon'||kind==='runner'){g.fillStyle=kind==='harry'?'#23262b':kind==='goon'?'#1b2c4a':'#6c1f1f';g.beginPath();g.ellipse(-r*.04,-r*.42,r*1.08,r*.82,0,Math.PI*.98,Math.PI*2.02);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.12)';g.fillRect(-r*1.08,-r*.56,r*2.1,r*.2);
  if(kind==='harry'){g.fillStyle='#3b2a20';g.beginPath();g.ellipse(r*.55,r*.62,r*.5,r*.18,.1,0,7);g.fill();if(hurt||Math.sin(t*2)>.6){g.fillStyle='#ffd23f';g.fillRect(r*.55,r*.44,r*.13,r*.12);}}}
 if(kind==='marv'){g.fillStyle='#4a2e1c';for(let i=0;i<11;i++){const a=Math.PI*(.86+i*.118);g.beginPath();g.arc(Math.cos(a)*r*1.0,-r*.12+Math.sin(a)*r*1.12,r*.33,0,7);g.fill();}g.beginPath();g.arc(-r*.95,r*.18,r*.3,0,7);g.fill();g.beginPath();g.ellipse(r*.42,r*.72,r*.55,r*.26,0,0,7);g.fill();}
 g.restore();}

async function trapHouse(s){
 const song=makeSong({id:'homealone',bpm:148,key:'G',minor:true,prog:'i i iv V i VI iv V',style:'castle',seed:24});
 const G=createAct(s,{bg:'#1a0f12',song,hint:'Drag a paint can back and fling it. Tap a burglar to shoot BBs. Tap a trap’s button when they are standing on it. Don’t let three of them reach your room.'}),{x,sfx,fx}=G;
 let house=null,bgc=null,key='';
 let kk=.4;const tz=n=>n*Math.max(1,.62/kk);
 const view=()=>{const W=s.W,H=s.H,k0=W+'x'+H;if(k0!==key){key=k0;house=buildHouse(W,H);bgc=null;}const k=Math.min(W/house.w,H/house.h);kk=k;return {k,ox:(W-house.w*k)/2,oy:H-house.h*k};};
 function backdrop(){if(bgc)return bgc;const h=house,q=Math.min(1.4,Math.max(.6,(s.W*(devicePixelRatio||1))/h.w)),c=document.createElement('canvas');c.width=Math.ceil(h.w*q);c.height=Math.ceil(h.h*q);const g=c.getContext('2d');g.scale(q,q);const T=(a,b)=>{const l=g.createLinearGradient(0,0,0,h.h);l.addColorStop(0,a);l.addColorStop(1,b);return l;};
  // wallpaper: deep red with a damask stripe, wainscot, picture rail
  g.fillStyle=T('#7c2230','#5a1722');g.fillRect(0,0,h.w,h.h);for(let X=0;X<h.w;X+=54){g.fillStyle=X%108?'rgba(255,214,150,.05)':'rgba(0,0,0,.07)';g.fillRect(X,0,27,h.h);for(let Y=20;Y<h.h;Y+=74){g.fillStyle='rgba(255,214,160,.085)';g.beginPath();g.ellipse(X+13,Y+(X%108?37:0),7,13,0,0,7);g.fill();g.beginPath();g.ellipse(X+13,Y+(X%108?37:0),15,4,0,0,7);g.fill();}}
  // windows with snow at night
  const win=(X,Y,w,H2)=>{g.fillStyle='#f0e6d4';g.fillRect(X-10,Y-10,w+20,H2+20);const n=g.createLinearGradient(0,Y,0,Y+H2);n.addColorStop(0,'#0c1a3a');n.addColorStop(1,'#33527f');g.fillStyle=n;g.fillRect(X,Y,w,H2);g.fillStyle='#fff';for(let i=0;i<46;i++)g.fillRect(X+(i*37)%w,Y+(i*53)%H2,2,2);g.fillStyle='#e8f0ff';g.beginPath();g.moveTo(X,Y+H2);g.quadraticCurveTo(X+w*.4,Y+H2-34,X+w,Y+H2-14);g.lineTo(X+w,Y+H2);g.fill();g.strokeStyle='#f0e6d4';g.lineWidth=7;g.beginPath();g.moveTo(X+w/2,Y);g.lineTo(X+w/2,Y+H2);g.moveTo(X,Y+H2/2);g.lineTo(X+w,Y+H2/2);g.stroke();g.fillStyle='#1f5a34';g.fillRect(X-26,Y-14,24,H2+34);g.fillRect(X+w+2,Y-14,24,H2+34);g.fillRect(X-30,Y-26,w+60,20);};
  if(h.wide){win(h.w*.44,70,120,170);win(h.w*.86,120,110,180);}else{win(440,h.floors[h.floors.length-1][1]-300,120,150);for(let i=1;i<h.floors.length-1;i++)win(i%2?800:90,h.floors[i][1]-250,96,130);}
  // family portraits in gold frames
  const pics=h.wide?[[h.w*.62,150],[h.w*.70,260],[h.w*.20,150]]:h.floors.map((f,i)=>[i%2?560:380,f[1]-250]).slice(0,-1);pics.forEach(([X,Y],i)=>{g.fillStyle='#b98a34';g.fillRect(X-34,Y-42,68,84);g.fillStyle='#3a2a20';g.fillRect(X-27,Y-35,54,70);g.fillStyle=['#e6b690','#d9a07c','#eec6a4'][i%3];g.beginPath();g.ellipse(X,Y-4,13,17,0,0,7);g.fill();g.fillStyle='#5a3a24';g.beginPath();g.ellipse(X,Y-14,15,11,0,Math.PI,0);g.fill();g.fillStyle=['#2f5a8a','#8a2f3a','#2f7a4a'][i%3];g.fillRect(X-18,Y+14,36,21);});
  // floors (slabs) and stairs with a runner
  for(const [X0,Y,X1] of h.floors){const w=X1-X0;g.fillStyle='#3a2116';g.fillRect(X0,Y,w,30);g.fillStyle='#a8703c';g.fillRect(X0,Y,w,9);g.fillStyle='#e9dcc4';g.fillRect(X0,Y+30,w,10);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(X0,Y+40,w,16);g.fillStyle='rgba(240,226,200,.9)';g.fillRect(X0,Y-46,w,46);g.fillStyle='rgba(0,0,0,.12)';for(let X=X0;X<X1;X+=44)g.fillRect(X+38,Y-42,3,38);g.fillStyle='#cdb892';g.fillRect(X0,Y-50,w,5);}
  for(const [ax,ay,bx,by] of h.stairs){const n=Math.max(8,Math.round(Math.abs(by-ay)/27)),dx=(bx-ax)/n,dy=(by-ay)/n;g.fillStyle='#2c1810';g.beginPath();g.moveTo(ax,ay+6);for(let i=0;i<n;i++){g.lineTo(ax+dx*i,ay+dy*(i+1));g.lineTo(ax+dx*(i+1),ay+dy*(i+1));}g.lineTo(bx,by+46);g.lineTo(ax+dx*1.2,ay+30);g.closePath();g.fill();
   for(let i=0;i<n;i++){const X=ax+dx*i,Y=ay+dy*(i+1),w=dx;g.fillStyle='#b77c44';g.fillRect(Math.min(X,X+w)-5,Y,Math.abs(w)+10,8);g.fillStyle='#8f1f2c';g.fillRect(Math.min(X,X+w)+Math.abs(w)*.1,Y,Math.abs(w)*.8,5);g.fillStyle='#ead9b8';g.fillRect(X+(w>0?0:-3),Y+8,3,-dy-8);}}
  // the tree in the hall
  const [tx,ty]=h.wide?[h.w*.90,748]:[905,h.floors[0][1]];g.fillStyle='#4a2c18';g.fillRect(tx-9,ty-26,18,26);for(let i=0;i<4;i++){g.fillStyle=['#14432a','#185233','#1c603b','#227046'][i];g.beginPath();g.moveTo(tx,ty-300+i*46);g.lineTo(tx+42+i*18,ty-196+i*56);g.lineTo(tx-42-i*18,ty-196+i*56);g.fill();}for(let i=0;i<26;i++){const yy=ty-270+i*9.4,ww=(yy-(ty-300))*.36;g.fillStyle=['#ffd23f','#ff5a4a','#5ab4ff','#fff'][i%4];g.beginPath();g.arc(tx+Math.sin(i*2.4)*ww,yy,4.5,0,7);g.fill();}g.fillStyle='#ffe27a';g.save();g.translate(tx,ty-306);g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?7:17;g.lineTo(Math.cos(a)*q,Math.sin(a)*q);}g.fill();g.restore();
  // the front door with a wreath, your bedroom door
  const door=(X,Y,c1,wr)=>{g.fillStyle='#f3ead8';g.fillRect(X-52,Y-196,104,196);g.fillStyle=c1;g.fillRect(X-42,Y-186,84,186);g.fillStyle='rgba(0,0,0,.2)';for(const [a,b] of [[-32,-172],[4,-172],[-32,-88],[4,-88]])g.fillRect(X+a,Y+b,28,70);if(wr){g.strokeStyle='#1c603b';g.lineWidth=11;g.beginPath();g.arc(X,Y-128,23,0,7);g.stroke();g.fillStyle='#d8322a';g.beginPath();g.arc(X,Y-104,7,0,7);g.fill();}};
  door(h.door[0]+(h.wide?-4:12),h.door[1],'#7a1c20',true);door(h.kevin[0]+(h.face>0?-44:44),h.kevin[1],'#2c5a8c',false);
  g.fillStyle='rgba(20,6,10,.16)';g.fillRect(0,0,h.w,h.h);bgc=c;return c;}
 const lightsOn=(g,t)=>{const h=house;for(const [ax,ay,bx,by] of h.stairs){// banister with garland and lights, in front of the climbers
   const n=Math.max(6,Math.round(Math.abs(bx-ax)/46));g.strokeStyle='#5a3118';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(ax,ay-6);g.lineTo(bx,by-6);g.stroke();g.strokeStyle='#e9dcc4';g.lineWidth=5;g.globalAlpha=.0;g.globalAlpha=1;
   for(let i=0;i<n*2;i++){const k=(i+.5)/(n*2),X=lerp(ax,bx,k),Y=lerp(ay,by,k);g.fillStyle='#1c603b';g.beginPath();g.ellipse(X,Y-6+Math.sin(k*n*Math.PI)*7,14,8,0,0,7);g.fill();const on=Math.sin(t*3+i*1.7)>-.2;g.fillStyle=on?['#ff5a4a','#ffd23f','#5ab4ff','#7dff8a'][i%4]:'#4a4a4a';g.beginPath();g.arc(X,Y+Math.sin(k*n*Math.PI)*7,4.6,0,7);g.fill();}}};

 // ---- one player's night
 const night=async(p,{waves=Infinity}={})=>{view();let h=house;const meId=s.players[p].character,rnd=G.rand;
  const st={bill:0,lives:3,wave:0,foes:[],spawn:[],cans:[],ammo:8,ammoT:0,meter:0,combo:0,comboT:0,traps:{},movie:0,shake:0,over:false,mood:'normal',moodT:0,ice:0,gun:null,say:null,best:0,ko:0};
  // the phone was turned: same burglars, same distance climbed, in the house that fits the new screen
  const refit=()=>{view();if(house!==h){const q=house.L/h.L;h=house;for(const f of st.foes)f.s*=q;setCans();}};
  const setCans=()=>{st.cans=house.cans.map(a=>({...a,x:a.ax+a.len*.3,y:a.ay+a.len*.95,vx:0,vy:0,held:null,hot:0,lx:0,ly:0}));};setCans();
  const mood=(m,t=1.2)=>{st.mood=m;st.moodT=t;},money=(v,X,Y,why)=>{st.combo++;st.comboT=2.2;st.best=Math.max(st.best,st.combo);const mul=1+Math.min(9,st.combo-1)*.25;v=Math.round(v*mul/50)*50;st.bill+=v;G.live.score=st.bill;st.meter=Math.min(1,st.meter+v/16000);fx.text(X,Y-30,'$'+v.toLocaleString('en-US'),{col:'#7dff8a',size:tz(34),life:1.1,vy:-70});if(why)fx.text(X,Y+6,why,{col:'#fff',size:tz(19),life:1.2,vy:-46});if(st.combo>1)fx.text(X,Y-68,'x'+mul.toFixed(2).replace(/0$/,''),{col:'#ffd23f',size:tz(24),life:.9,vy:-70});};
  const why=k=>HURT[k][Math.floor(rnd()*HURT[k].length)];
  function foe(kind){const K=KINDS[kind];return {kind,K,s:-30-rnd()*30,v:K.v*(1+Math.min(.5,st.wave*.035))*(.92+rnd()*.16),hp:K.hp*(1+st.wave*.06),max:K.hp*(1+st.wave*.06),st:'walk',t:rnd()*3,tv:0,roll:0,z:0,vz:0,face:null,burn:0,cool:0,hurt:0,bar:K.bar?1:0,say:0};}
  const fall=(f,v,cause)=>{f.st='fall';f.tv=Math.max(f.tv,v);f.roll=f.roll%6.28;f.vz=90+rnd()*60;f.t=0;f.cause=cause;};
  const hurt=(f,d,cash,cause,push=0)=>{if(f.st==='out')return;f.hp-=d;f.hurt=.35;const q=h.at(f.s),k=f.K.k;money(cash,q.x,q.y-110*k,why(cause));fx.burst(q.x,q.y-95*k,{n:14,col:['#fff','#ffe27a','#ff8a5a'],speed:320,size:7,shape:'star',life:.55});if(push)fall(f,push,cause);if(f.hp<=0&&f.st!=='fall')fall(f,260,cause);if(rnd()<.35)st.say={f,text:SAY.hurt[Math.floor(rnd()*SAY.hurt.length)],t:1.3};mood('win',1.2);};
  const trapOn=id=>TRAPS[id].wave<=st.wave+(waves<9?1:0)||st.traps[id]?.own;
  function trigger(id){const T=TRAPS[id],q=st.traps[id]||={cd:0};if(q.cd>0||!trapOn(id)||st.over){sfx.play('empty');return;}
   const sp=T.at&&h.spots[T.at],R=T.at==='stairs'?250:T.at==='door'?150:190,at=sp?st.foes.filter(f=>f.st!=='out'&&f.st!=='fall'&&(()=>{const c=h.at(f.s);return Math.hypot(c.x-sp[0],(c.y-sp[1])*.8)<R;})()):[];
   if(id==='spider'){const f=st.foes.filter(f=>f.st==='walk').sort((a,b)=>b.s-a.s)[0];if(!f){sfx.play('buzz');return;}f.st='panic';f.t=0;f.pt=3.4;sfx.play('screech',{p:1.3});const c=h.at(f.s);money(2500,c.x,c.y-150,why('spider'));fx.text(c.x,c.y-230,'AAAAAAAH!',{size:tz(44),col:'#fff',life:1.4});q.cd=T.cd;return;}
   if(id==='ice'){st.ice=3.4;sfx.play('splash');sfx.play('glass',{p:1.4,v:.5});}
   if(id==='cars'){sfx.play('clack');sfx.play('chitter',{p:.6});q.show=2.4;}
   if(id==='iron'){q.drop={x:h.spots.iron[0],y:h.spots.iron[1],vy:0,hit:false};sfx.play('whoosh',{p:.7});}
   if(id==='knob'){q.show=1.6;sfx.play('fire');}
   if(id==='cars')for(const f of at)hurt(f,1.5,2200,'cars',210);
   if(id==='knob')for(const f of at){hurt(f,1.6,2600,'knob');f.burn=2;if(f.st==='walk'){f.st='panic';f.pt=1.6;}sfx.play('flame',{v:1.5});}
   q.cd=T.cd;G.vib(12);}
  function shoot(f,X,Y){if(st.ammo<1){sfx.play('empty');return;}st.ammo--;st.gun={x:X,y:Y,t:.09};sfx.play('shot',{v:.4,p:2.1});const c=h.at(f.s);if(f.st==='walk'&&f.imm>G.T){fx.text(X,Y-20,'...',{size:tz(16),col:'#cfe8ff',life:.4});f.hurt=.1;return;}if(f.st==='walk'&&!(f.imm>G.T)){f.hp-=.26;f.st='stun';f.t=.42;f.imm=G.T+1.9;f.hurt=.2;st.bill+=150;G.live.score=st.bill;fx.text(X,Y-20,'$150',{size:tz(20),col:'#cfe8ff',life:.6});if(rnd()<.25)fx.text(X,Y-46,why('bb'),{size:tz(16),life:1});if(f.hp<=0)fall(f,170,'bb');}void c;}
  const wave=n=>{st.wave=n;const c=Math.min(16,2+Math.round(n*1.35)),L=[];for(let i=0;i<c;i++){const r=rnd();L.push(i===0&&n%2===1?'harry':i===1&&n>=1?'marv':n>=4&&r<.2?'crow':n>=3&&r<.42?'runner':r<.6?'goon':r<.8?'harry':'marv');}let at=1.1;st.spawn=L.map(kind=>{const o={kind,at};at+=Math.max(.75,(2.7-n*.13))*(.6+rnd()*.8);return o;});st.wt=0;};
  const scene={hz:120,
   step(dt){refit();if(st.over)return;st.wt=(st.wt||0)+dt;st.moodT-=dt;if(st.moodT<=0)st.mood=st.foes.some(f=>f.s>h.L*.72&&f.st==='walk')?'horror':'normal';if(st.comboT>0&&(st.comboT-=dt)<=0)st.combo=0;st.ammoT+=dt;if(st.ammoT>.75&&st.ammo<8){st.ammo++;st.ammoT=0;}if(st.ice>0)st.ice-=dt;if(st.movie>0)st.movie-=dt;if(st.say&&(st.say.t-=dt)<=0)st.say=null;
    while(st.spawn.length&&st.spawn[0].at<=st.wt){const f=foe(st.spawn.shift().kind);st.foes.push(f);sfx.play('door',{v:.6});if(rnd()<.4)st.say={f,text:SAY.in[Math.floor(rnd()*SAY.in.length)],t:1.8};}
    // cans: a weight on a rope, or in your hand
    for(const c of st.cans){c.lx=c.x;c.ly=c.y;if(c.held){const o=c.held,tx=o.wx,ty=o.wy;let dx=tx-c.ax,dy=ty-c.ay;const d=Math.hypot(dx,dy);if(d>c.len){dx*=c.len/d;dy*=c.len/d;}const nx=c.ax+dx,ny=c.ay+dy;c.vx=lerp(c.vx,(nx-c.x)/dt*.5,.25);c.vy=lerp(c.vy,(ny-c.y)/dt*.5,.25);const m=Math.hypot(c.vx,c.vy),cap=2300;if(m>cap){c.vx*=cap/m;c.vy*=cap/m;}c.x+=(nx-c.x)*Math.min(1,dt*26);c.y+=(ny-c.y)*Math.min(1,dt*26);}
     else{c.vy+=2600*dt;c.vx*=1-.24*dt;c.vy*=1-.24*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;const dx=c.x-c.ax,dy=c.y-c.ay,d=Math.hypot(dx,dy)||1;if(d>c.len){const nx=dx/d,ny=dy/d;c.x=c.ax+nx*c.len;c.y=c.ay+ny*c.len;const vr=c.vx*nx+c.vy*ny;if(vr>0){c.vx-=vr*nx;c.vy-=vr*ny;}}}
     c.hot=Math.max(0,c.hot-dt);const v=Math.hypot(c.vx,c.vy);if(v>520)for(const f of st.foes){if(f.st==='out'||f.cool>0)continue;const q=h.at(f.s),k=f.K.k,hx=q.x,hy=q.y-84*k-f.z,dd=Math.hypot(c.x-hx,c.y-hy),body=Math.abs(c.x-hx)<44*k*.6&&c.y>hy&&c.y<q.y-20;
      if(dd<30*k+22||body){f.cool=.5;const head=dd<30*k+24;if(f.bar&&!head){f.bar=0;sfx.play('clang');fx.text(hx,hy-30,'CROWBAR GONE',{size:tz(22)});c.vx*=-.5;continue;}const pow=clamp(v/1300,.5,1.7);hurt(f,(head?2.1:1.3)*pow,Math.round((head?3200:1700)*pow),'can',(150+v*.17)*(c.held?.7:1));sfx.play('clang',{v:Math.min(1.3,pow)});sfx.play('heavy');if(head){G.stop(70);G.shake(9);G.vib(24);}c.vx*=.62;c.vy*=.62;}}}
    // the iron
    const ir=st.traps.iron;if(ir?.drop){const d=ir.drop;d.vy+=2600*dt;d.y+=d.vy*dt;const fl=h.spots.hall[1];if(!d.hit)for(const f of st.foes){if(f.st==='out')continue;const q=h.at(f.s);if(Math.abs(q.x-d.x)<62&&Math.abs(q.y-fl)<30&&d.y>q.y-100*f.K.k){d.hit=true;hurt(f,3.2,4200,'iron',150);sfx.play('clang',{p:.7});sfx.play('heavy');G.stop(80);G.shake(8);d.vy=-300;break;}}if(d.y>fl-14){if(!d.land){d.land=1;sfx.play('thud');G.shake(4);}d.y=fl-14;d.vy=0;d.t=(d.t||0)+dt;if(d.t>.9)ir.drop=null;}}
    for(const q of Object.values(st.traps)){q.cd=Math.max(0,q.cd-dt);if(q.show)q.show=Math.max(0,q.show-dt);}
    // burglars
    for(const f of st.foes){f.t+=dt;f.cool=Math.max(0,f.cool-dt);f.hurt=Math.max(0,f.hurt-dt);f.burn=Math.max(0,f.burn-dt);const q=h.at(f.s);
     if(f.st==='walk'){let v=f.v*(q.stair?.78:1);if(st.movie>0)v=-f.v*2.1;if(st.ice>0&&q.stair&&q.g===h.seg.find(g=>g.stair)){hurt(f,.9,1500,'ice',230);sfx.play('swish');}f.s+=v*dt;if(f.s<-60&&st.movie>0)f.s=-60;if(f.s>=h.L-6){f.st='grab';f.t=0;st.lives--;st.combo=0;mood('sad',2);sfx.play('lose');G.shake(14);G.flash('#ff2a2a',.25);fx.text(h.kevin[0],h.kevin[1]-210,'GOTCHA!',{size:tz(52),col:'#ff5a4a',life:1.4});if(st.lives<=0){st.over=true;setTimeout(()=>scene.end&&scene.end('out'),1300);}}}
     else if(f.st==='stun'){f.t-=dt*2;if(f.t<=0){f.st='walk';f.t=0;}}
     else if(f.st==='panic'){f.pt-=dt;f.s-=f.v*2.9*dt;for(const o of st.foes)if(o!==f&&o.st==='walk'&&Math.abs(o.s-f.s)<34&&o.s<f.s){hurt(o,.7,1200,'pile',170);sfx.play('heavy');}if(f.pt<=0||f.s<0){f.st='walk';f.s=Math.max(0,f.s);}}
     else if(f.st==='fall'){const dn=q.stair;f.tv+=(dn?230:-420)*dt;f.tv=clamp(f.tv,0,620);f.s-=f.tv*dt;f.roll-=f.tv*dt*.024;f.vz-=900*dt;f.z+=f.vz*dt;if(f.z<=0){f.z=0;if(f.tv>90){f.vz=60+f.tv*.18;sfx.play('thud',{v:clamp(f.tv/500,.2,.8),gap:.07});fx.smoke(q.x,q.y,{n:2,col:'rgba(230,210,180,.4)'});f.tum=(f.tum||0)+1;if(dn&&f.tum%3===0){f.hp-=.35;money(700,q.x,q.y-60,why('stairs'));}}else f.vz=0;}
      for(const o of st.foes)if(o!==f&&o.st==='walk'&&o.cool<=0&&o.s<f.s+10&&f.s-o.s<46&&f.tv>120){o.cool=.4;hurt(o,.8,1600,'pile',f.tv*.85);sfx.play('heavy');G.shake(5);}
      if(f.s<=0){f.s=0;f.tv=0;}if(f.tv<=4&&f.z<=0){f.tum=0;if(f.hp<=0){f.st='out';f.t=0;st.ko++;const b=2000+st.wave*300;money(b,q.x,q.y-50,'KNOCKED OUT');sfx.play('bell',{p:1.5,v:.6});}else{f.st='down';f.t=0;}}}
     else if(f.st==='down'){if(f.t>.85){f.st='walk';f.t=0;}}
     else if(f.st==='out'){if(f.t>1.3){f.s-=170*dt;f.gone=f.s<-70||f.t>9;}}
     else if(f.st==='grab'&&f.t>.9)f.gone=true;}
    st.foes=st.foes.filter(f=>!f.gone);
    if(st.wt>1.2&&!st.spawn.length&&!st.foes.some(f=>f.st!=='out')&&!st.over){st.over=true;setTimeout(()=>scene.end&&scene.end('clear'),700);}},
   down(o){const v=view();o.wx=(o.x-v.ox)/v.k;o.wy=(o.y-v.oy)/v.k;let best=null,bd=95/Math.max(.35,v.k*1.6);for(const c of st.cans){const d=Math.hypot(o.wx-c.x,o.wy-c.y);if(!c.held&&d<bd+30){best=c;bd=d;}}const f=st.foes.filter(f=>f.st!=='out').map(f=>{const q=h.at(f.s);return {f,d:Math.hypot(o.wx-q.x,o.wy-(q.y-62*f.K.k))};}).sort((a,b)=>a.d-b.d)[0];
     if(f&&f.d<62&&(!best||f.d<bd*.6)){shoot(f.f,o.wx,o.wy);return;}if(best){best.held=o;o.can=best;sfx.play('metal',{v:.5});G.vib(8);return;}if(f&&f.d<110)shoot(f.f,o.wx,o.wy);else{st.gun={x:o.wx,y:o.wy,t:.07};if(st.ammo>=1){st.ammo--;sfx.play('shot',{v:.25,p:2.2});}}},
   move(o){const v=view();o.wx=(o.x-v.ox)/v.k;o.wy=(o.y-v.oy)/v.k;},
   up(o){if(o.can){const c=o.can,v=view();c.held=null;const m=Math.hypot(o.vx||0,o.vy||0)/v.k;if(m>500){const k=Math.min(1,2300/m);c.vx=(o.vx/v.k)*k*.8;c.vy=(o.vy/v.k)*k*.8;}sfx.play('whoosh',{v:clamp(m/1500,.4,1)});}},
   act(id){if(id==='movie'){if(st.meter<1)return;st.meter=0;st.movie=2.6;for(let i=0;i<14;i++)setTimeout(()=>s.alive&&sfx.play('mg',{gap:0}),i*75);G.flash('#fff',.15);st.say={f:null,text:'KEEP THE CHANGE, YA FILTHY ANIMAL!',t:2.4};for(const f of st.foes)if(f.st==='walk'){const q=h.at(f.s);money(900,q.x,q.y-140,'SCARED STIFF');}return;}trigger(id);},
   key(k){const L=Object.keys(TRAPS),i='12345'.indexOf(k);if(i>=0&&L[i]){trigger(L[i]);return 1;}if(k==='m'){this.act('movie');return 1;}},
   draw(x,W,H){refit();const [sx,sy]=G.shakeXY();x.fillStyle='#160b0f';x.fillRect(0,0,W,H);const hs=h,k=Math.min(W/hs.w,H/hs.h),ox=(W-hs.w*k)/2,oy=H-hs.h*k;
    if(oy>1){x.fillStyle='#4a131d';x.fillRect(0,0,W,oy+2);}if(ox>1){x.fillStyle='#4a131d';x.fillRect(0,0,W,H);}
    x.save();x.translate(ox+sx,oy+sy);x.scale(k,k);x.drawImage(backdrop(),0,0,hs.w,hs.h);
    // ice on the bottom flight, toy cars, the hot knob
    if(st.ice>0){const [ax,ay,bx,by]=hs.stairs[0];x.save();x.globalAlpha=Math.min(1,st.ice);x.strokeStyle='rgba(190,235,255,.85)';x.lineWidth=16;x.lineCap='round';x.beginPath();x.moveTo(ax,ay-2);x.lineTo(bx,by-2);x.stroke();for(let i=0;i<9;i++){const q=i/9,X=lerp(ax,bx,q),Y=lerp(ay,by,q);x.fillStyle='#e8faff';x.beginPath();x.moveTo(X-7,Y+4);x.lineTo(X+7,Y+4);x.lineTo(X,Y+26+i%3*8);x.fill();}x.restore();}
    const cr=st.traps.cars;if(trapOn('cars')){const [X,Y]=hs.spots.landing;for(let i=0;i<9;i++){const a=cr?.show>0?Math.sin(G.T*20+i)*12:0;x.fillStyle=['#d8322a','#2f7ad8','#ffd23f','#2fa85a'][i%4];x.fillRect(X-80+i*19+a,Y-10-(i%3)*2,14,7);x.fillStyle='#111';x.beginPath();x.arc(X-77+i*19+a,Y-2,3,0,7);x.arc(X-69+i*19+a,Y-2,3,0,7);x.fill();}}
    const kn=st.traps.knob;if(trapOn('knob')){const [X,Y]=hs.door,q=kn?.show>0?1:kn?.cd>0?.15:.55;x.save();x.shadowColor='#ff5a1a';x.shadowBlur=40*q;x.fillStyle=`rgba(255,${140-q*70},40,${.35+q*.6})`;x.beginPath();x.arc(X+(hs.wide?-38:44),Y-92,8,0,7);x.fill();x.restore();}
    const drawF=f=>{const q=hs.at(f.s),K=f.K,run=f.st==='panic'||st.movie>0;let dir=q.dir*(run?-1:1),pose;const cyc=f.t*(run?13:q.stair?6.4:7.4)*(K.v/62);
     if(f.st==='fall'){pose={...P.fall,rot:0};}else if(f.st==='down'||f.st==='out'&&f.t<1.3)pose={...P.down};else if(f.st==='out')pose=P.dizzy;else if(f.st==='stun')pose=P.hurt;else if(f.st==='grab')pose=P.win;
     else{const a=['walk1','walk2','walk3','walk2'],R=['run1','run2'];if(run)pose=blend(P[R[Math.floor(cyc/2)%2]],P[R[(Math.floor(cyc/2)+1)%2]],ease((cyc/2)%1));else pose=blend(P[a[Math.floor(cyc)%4]],P[a[(Math.floor(cyc)+1)%4]],ease(cyc%1));}
     x.save();let X=q.x,Y=q.y;if(f.st==='fall'){x.translate(X,Y-f.z-46*K.k);x.rotate(f.roll*dir);X=0;Y=46*K.k;}
     const b=drawBody(x,pose,{x:X,y:Y,face:f.st==='out'&&f.t>=1.3?-q.dir:dir,k:K.k,o:K.o,big:K.big,flash:f.hurt*2,shadow:f.st!=='fall'});
     burglarHead(x,f.kind,b.head.x,b.head.y-6*K.k,26*K.k*.92,f.st==='out'&&f.t>=1.3?-q.dir:dir,f.st==='down'||f.st==='out'&&f.t<1.3?-Math.PI/2*dir:0,f.hurt>0||f.st!=='walk',f.t);
     if(f.bar&&f.st==='walk'){x.strokeStyle='#4a5058';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(b.hand.x,b.hand.y);x.lineTo(b.hand.x+dir*26,b.hand.y-64);x.stroke();}
     if(f.burn>0)for(let i=0;i<3;i++){x.fillStyle=['#ffd23f','#ff8a1a','#ff4a1a'][i];x.beginPath();x.ellipse(b.head.x+(i-1)*12,b.head.y-34*K.k-Math.random()*16,9,20-i*3,0,0,7);x.fill();}
     x.restore();if((f.st==='down'||f.st==='stun'||f.st==='out'&&f.t<1.3))for(let i=0;i<4;i++){const a=G.T*5+i*1.57;x.fillStyle='#ffe27a';G.star(q.x+Math.cos(a)*34,q.y-(f.st==='stun'?120:46)*K.k*.9+Math.sin(a)*9,8,4);x.fill();}
     if(f.st!=='out'&&f.hp<f.max&&f.st!=='fall'){x.fillStyle='rgba(0,0,0,.55)';x.fillRect(q.x-30,q.y-128*K.k,60,8);x.fillStyle='#ff6a4a';x.fillRect(q.x-29,q.y-128*K.k+1,58*clamp(f.hp/f.max,0,1),6);}};
    for(const f of [...st.foes].sort((a,b)=>a.s-b.s))drawF(f);
    // you, with the BB gun
    {const [X,Y]=hs.kevin,b=drawBody(x,P.aim,{x:X,y:Y,face:hs.face,k:1.35,o:{shirt:'#b3282c',pants:'#3a4a68',skin:'#eec6a4',shoe:'#f0f0f0',belt:'#5a3a24',stripe:'#1f5a34'}});G.face(meId,b.head.x,b.head.y-18,58,{mood:st.mood,dir:hs.face});x.strokeStyle='#5a3a20';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(b.hand.x-hs.face*20,b.hand.y+4);x.lineTo(b.hand.x+hs.face*22,b.hand.y-2);x.stroke();x.strokeStyle='#23262b';x.lineWidth=5;x.beginPath();x.moveTo(b.hand.x+hs.face*18,b.hand.y-3);x.lineTo(b.hand.x+hs.face*62,b.hand.y-7);x.stroke();
     if(st.gun&&(st.gun.t-=G.real)>0){x.strokeStyle='rgba(255,240,190,.9)';x.lineWidth=3;x.beginPath();x.moveTo(b.hand.x+hs.face*62,b.hand.y-7);x.lineTo(st.gun.x,st.gun.y);x.stroke();}}
    lightsOn(x,G.T);
    if(ir()&&ir().drop){const d=ir().drop;x.save();x.translate(d.x,d.y);x.rotate(d.land?0:Math.sin(d.y*.02)*.5);x.fillStyle='#c9ced6';x.beginPath();x.moveTo(-34,12);x.lineTo(30,12);x.quadraticCurveTo(34,-6,0,-10);x.lineTo(-34,-10);x.fill();x.fillStyle='#23262b';x.fillRect(-26,-24,40,9);x.restore();}
    // ropes and cans in front of everything
    for(const c of st.cans){x.strokeStyle='#d8bf92';x.lineWidth=5;x.beginPath();x.moveTo(c.ax,c.ay);const sl=c.held?Math.max(0,c.len-Math.hypot(c.x-c.ax,c.y-c.ay)):0;x.quadraticCurveTo((c.ax+c.x)/2+sl*.12,(c.ay+c.y)/2+sl*.45,c.x,c.y-30);x.stroke();const v2=Math.hypot(c.vx,c.vy);if(v2>650){x.globalAlpha=.25;x.fillStyle='#fff';for(let i=1;i<4;i++){x.beginPath();x.arc(c.x-c.vx*.011*i,c.y-c.vy*.011*i,30-i*5,0,7);x.fill();}x.globalAlpha=1;}
     x.save();x.translate(c.x,c.y);x.rotate(Math.atan2(c.x-c.ax,c.y-c.ay)*-1);x.strokeStyle='#8a9099';x.lineWidth=4;x.beginPath();x.arc(0,-22,24,Math.PI,0);x.stroke();const m=x.createLinearGradient(-30,0,30,0);m.addColorStop(0,'#737a84');m.addColorStop(.35,'#eef2f6');m.addColorStop(1,'#666c76');x.fillStyle=m;x.beginPath();x.roundRect(-29,-24,58,62,6);x.fill();x.fillStyle=c===st.cans[0]?'#d8322a':'#2f7ad8';x.fillRect(-29,-6,58,28);x.fillStyle='#fff';x.font='900 13px sans-serif';x.textAlign='center';x.fillText('PAINT',0,13);x.fillStyle='#b9c0c8';x.fillRect(-31,-27,62,7);x.restore();
     if(!c.held&&st.wt<4&&st.wave<=1&&Math.hypot(c.vx,c.vy)<300){x.strokeStyle=`rgba(255,210,63,${.5+.5*Math.sin(G.T*6)})`;x.lineWidth=5;x.beginPath();x.arc(c.x,c.y,56,0,7);x.stroke();}}
    fx.draw(x);if(st.say?.f){const q=hs.at(st.say.f.s);x.font='900 24px "SC Nunito",sans-serif';const w=x.measureText(st.say.text).width+28,X=clamp(q.x,w/2+10,hs.w-w/2-10),Y=Math.max(40,q.y-150*st.say.f.K.k);x.fillStyle='#fff';x.beginPath();x.roundRect(X-w/2,Y-22,w,42,18);x.fill();x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';x.fillText(st.say.text,X,Y);}
    x.restore();
    // HUD
    const fs=clamp(W*.045,15,24);G.box(8,6,Math.min(W*.52,250),fs*3.75,{r:12});G.text('$'+st.bill.toLocaleString('en-US'),18,6+fs*.95,fs*1.25,{al:'left',col:'#7dff8a',max:Math.min(W*.48,232)});G.small(`NIGHT ${st.wave}  ·  HOSPITAL BILL`,18,6+fs*2.05,fs*.56,{al:'left'});
    for(let i=0;i<3;i++){x.globalAlpha=i<st.lives?1:.2;G.text('🍕',18+fs*.55+i*fs*1.2,6+fs*3.05,fs*.95,{al:'center'});}x.globalAlpha=1;for(let i=0;i<8;i++){x.fillStyle=i<st.ammo?'#ffb03a':'rgba(255,255,255,.2)';x.beginPath();x.arc(24+fs*4.1+i*11,6+fs*3.05,4,0,7);x.fill();}
    if(G.rival)G.small(`${G.names[1-G.me]}: $${(G.rival.score||0).toLocaleString('en-US')}`,W-10,G.top+14,13,{al:'right'});
    if(st.movie>0){x.save();x.globalAlpha=.75;x.fillStyle='#000';x.fillRect(0,0,W,H*.07);x.fillRect(0,H*.93,W,H*.07);x.globalAlpha=1;G.text('KEEP THE CHANGE, YA FILTHY ANIMAL!',W/2,H*.3,Math.min(W*.08,46),{edge:'#000',max:W*.94,rot:Math.sin(G.T*40)*.02});x.restore();}
    // trap buttons down the side that has no stairs traffic: a row under the bill on tall screens, a column on wide ones
    const L=Object.keys(TRAPS).filter(trapOn),bs=clamp(Math.min(W,H)*.115,42,60);L.forEach((id,i)=>{const T=TRAPS[id],q=st.traps[id]||={cd:0},wide=W>H*1.15,X=wide?W-bs-10-(G.top+8+i*(bs+6)+bs>H-8?bs+8:0):10+i*(bs+8),Y=wide?G.top+8+i*(bs+6):fs*3.75+16;const rd=q.cd<=0;x.save();x.globalAlpha=rd?1:.75;G.rr(X,Y,bs,bs,14);x.fillStyle=rd?'rgba(180,40,36,.92)':'rgba(20,16,20,.8)';x.fill();x.strokeStyle=rd?'#ffd23f':'rgba(255,255,255,.3)';x.lineWidth=rd?3:1.5;x.stroke();if(!rd){x.fillStyle='rgba(255,210,63,.28)';x.save();G.rr(X,Y,bs,bs,14);x.clip();x.fillRect(X,Y+bs*(q.cd/T.cd),bs,bs);x.restore();}G.text(T.icon,X+bs/2,Y+bs*.46,bs*.5);x.restore();G.small(T.name.split(' ').slice(-1)[0],X+bs/2,Y+bs*.86,bs*.15,{col:'#fff',max:bs-6});G.hit(id,X,Y,bs,bs,true);
     // point out the trap while it would hit somebody
     if(rd&&T.at){const sp=hs.spots[T.at];if(st.foes.some(f=>f.st==='walk'&&(()=>{const c=hs.at(f.s);return Math.hypot(c.x-sp[0],c.y-sp[1])<150;})())){x.strokeStyle=`rgba(255,255,255,${.5+.5*Math.sin(G.T*14)})`;x.lineWidth=4;G.rr(X-3,Y-3,bs+6,bs+6,16);x.stroke();}}});
    {const bw=clamp(W*.36,130,220),X=W/2-bw/2,Y=H-52,full=st.meter>=1;if(full){G.btn({id:'movie',X,Y:Y-6,w:bw,h:46,label:'FILTHY ANIMAL!',tone:'red'});}else{G.bar(X,Y+14,bw,12,st.meter,'#ff5a4a');G.small('FILTHY ANIMAL',W/2,Y+4,11);}}}};
  const ir=()=>st.traps.iron;scene.st=st;s.debug.game=st;s.debug.scene2=scene;
  // the test bot: flings cans at whoever is near, springs traps
  {const iv=()=>{if(!s.alive||G.scene!==scene||!G.st.auto)return;const c=st.cans[Math.floor(Math.random()*st.cans.length)],t=st.foes.filter(f=>f.st==='walk').map(f=>({f,q:h.at(f.s)})).filter(o=>Math.hypot(o.q.x-c.ax,o.q.y-90*o.f.K.k-c.ay)<c.len+60).sort((a,b)=>b.f.s-a.f.s)[0];if(t&&!c.held){const a=Math.atan2(t.q.y-120-c.y,t.q.x-c.x);c.vx=Math.cos(a)*1500;c.vy=Math.sin(a)*1500;}else{const f=st.foes.find(f=>f.st==='walk');if(f)shoot(f,h.at(f.s).x,h.at(f.s).y-90);}for(const id of Object.keys(TRAPS))if(trapOn(id)&&!(st.traps[id]?.cd>0)){const T=TRAPS[id];if(!T.at&&st.foes.length>2||T.at&&st.foes.some(f=>f.st==='walk'&&Math.hypot(h.at(f.s).x-h.spots[T.at][0],h.at(f.s).y-h.spots[T.at][1])<110))trigger(id);}if(st.meter>=1)scene.act('movie');};const tm=setInterval(iv,450);s.cleanup(()=>clearInterval(tm));}
  for(let n=1;n<=waves;n++){const nt=Object.keys(TRAPS).find(k=>TRAPS[k].wave===n+(waves<9?1:0));if(waves<9&&n>1)for(const k of Object.keys(TRAPS))if(TRAPS[k].wave<=n*2)(st.traps[k]||={cd:0}).own=true;
   st.foes=[];st.over=false;st.ammo=8;st.wave=n;const T=nt&&TRAPS[nt];await G.card({title:n===1?'BATTLE PLAN':`NIGHT ${n}`,sub:n===1?'This is my house. I have to defend it.':T?`NEW TRAP: ${T.name}`:'They’re coming back.',lines:n===1?['Grab a paint can, pull it back and FLING it at their heads. Tap a burglar to shoot BBs.','Every injury goes on their hospital bill. Three of them at your door and it’s over.']:T?[T.say]:[`Hospital bill so far: $${st.bill.toLocaleString('en-US')}.`],btn:'LET THEM COME',draw:(x,W,H)=>scene.draw(x,W,H)});
   wave(n);const r=await G.play(scene);if(r==='out')break;st.bill+=n*1000;sfx.play('win');await G.wait(300);}
  return {score:st.bill,cleared:Math.max(1,st.wave-(st.lives<=0?1:0)),label:`${st.wave-(st.lives<=0?1:0)} night${st.wave-(st.lives<=0?1:0)===1?'':'s'} survived · ${st.ko} knockouts · hospital bill $${st.bill.toLocaleString('en-US')}`};};
 s.debug.night=night;
 await G.run(()=>G.turns(p=>night(p,{waves:s.solo?Infinity:G.board?2:3}),{fmt:v=>'$'+Number(v).toLocaleString('en-US'),name:'Home Alone',text:(p,a)=>p?`${s.players[0].name} ran up a $${a.toLocaleString('en-US')} hospital bill. Your turn to defend the house.`:'The Wet Bandits are at the front door. Defend the stairs; the bigger their hospital bill, the better.'}));
}
Object.assign(exports,{trapHouse,buildHouse});
