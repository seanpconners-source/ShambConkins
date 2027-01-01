// Horde level 2, "Drop Zone Six": everything the space marine stage adds to the horde engine (src/engines/horde.js), which
// calls these hooks: six sectors with a jump between them, marine classes, the new weapons, about 25 enemy brains, seven
// bosses, missions (small jobs done by tapping while the horde keeps coming) and the dropship that takes you home.
// `H` = the engine's insides (see SXENV in horde.js). Online: player 1's phone (H.host) runs sectors, missions and the ship
// and tells the other with {sx:...}; weapons and taps belong to each phone.
const {clamp}=require("src/utils.js");
const {createSfx}=require("src/engines/act/sfx.js");
const {makeSong}=require("src/engines/act/songs.js");
const {createTune}=require("src/engines/table/tunes.js");
const {holdMusic,releaseMusic}=require("src/audio.js");
const HS=require("src/data/hordeSprites.js");
const D=require("src/engines/horde/spaceData.js"),A=require("src/engines/horde/spaceArt.js"),SP=require("src/engines/horde/spaceProps.js");
const TAU=Math.PI*2,{sin,cos,atan2,hypot,abs,min,max,floor,round,PI}=Math,PRAD=14;
const {box,ball,tube,glow,dot,line,plate,sh,OL}=A;
const wrapA=a=>atan2(sin(a),cos(a));
const SONGS=[['march',112,'D','i i VII VI i iv V V'],['spy',96,'E','i i iv i VI V i i'],['metal',134,'E','i i bII i iv i bII V'],['castle',92,'A','i VI III VII i iv V i'],['lounge',104,'F','i iv VII III VI iv V V'],['doom',88,'C','i i bII bII iv iv V V']];
function makeSpace(H){
 const {s,x,P,E,Z,PR,ES,K,rnd}=H,sfx=createSfx(s,{vol:.8});
 const S={sector:0,mx:0,my:0};let theme=D.SECTORS[0];
 const play=(n,o)=>sfx.play(n,o);
 // ---------- art ----------
 const enemyArt=A.bakeEnemies(D,HS),bodies={},propSets=[],ships=[],grounds=[];
 S.enemyArt=enemyArt;S.icon=(id,size,bg,accent)=>SP.bakeIcon(id,size,bg,accent,HS);
 S.props=i=>propSets[i]||=SP.bakeProps(i,HS);S.building=i=>ships[i]||=SP.bakeShip('SECTOR '+(i+1),HS);S.ground=i=>grounds[i]||=HS.picture('ground-s'+(i+1),'space')||SP.groundTile(i,H.wseed^(i*7919+77));
 const body=id=>bodies[id]||=SP.bakeMarine(id,HS);const shipArt=()=>S.building(0);
 // ---------- music ----------
 const songs=SONGS.map(([style,bpm,key,prog],i)=>makeSong({id:'dz6-'+i,bpm,key,minor:true,prog,style,seed:606+i*31}));let tune=null;
 function music(i){tune?.stop();tune=null;if(i<0)return;tune=createTune(s,songs[i]);tune.level(.8);tune.start();}
 holdMusic(6*3600);s.cleanup(()=>{tune?.stop();releaseMusic();});
 // ---------- world ----------
 S.amb=p=>{const t=theme,f=clamp((H.clock-S.sector*H.D/6)/(H.D/6),0,1);return t.amb[0]+(t.amb[1]-t.amb[0])*f;};S.light=()=>theme.light;S.theme=()=>theme;
 // one 480-unit chunk of the current sector (seeded, so both phones build the same)
 S.genChunk=(cx,cy,r,tools)=>{const {ch,x0,y0,spot,add,CS}=tools,q=r();
  const nBig=q<.3?1:q<.42?2:0;for(let i=0;i<nBig;i++){const p=spot(52);if(p){const v=floor(r()*2);add('big',v,p[0],p[1],{r:v&&S.sector!==5?18:24,sc:1.35+r()*.3});}}
  for(let i=0;i<2+floor(r()*2);i++){const p=spot(24);if(p)add('mid',floor(r()*2),p[0],p[1],{r:13,sc:1.15+r()*.2});}
  const nb=r()<.45?2+floor(r()*3):floor(r()*2);for(let i=0;i<nb;i++){const p=spot(14);if(!p)continue;const v=r()<.34?1:r()<.3?2:0;add('barrel',v,p[0],p[1],{r:11,hp:v?8:10,drop:true,expl:v>0});}
  if(r()<.5){const p=spot(16);if(p){add('crate',0,p[0],p[1],{r:13,hp:12,drop:true});if(r()<.5)add('crate',0,p[0]+30,p[1]+8,{r:13,hp:12,drop:true});}}
  if(r()<.55){const p=spot(10);if(p)add('lamp',0,p[0],p[1],{r:5,hp:16,drop:true,lit:true});}
  for(let i=0;i<2+floor(r()*3);i++){const p=spot(10,true);if(p)add('bush',0,p[0],p[1],{sc:.8+r()*.5});}
  for(let i=0;i<1+floor(r()*2);i++){const p=spot(8,true);if(p)add(r()<.5?'bones':'rubble',0,p[0],p[1]);}
  void x0;void y0;void CS;return ch;};
 // jump to sector n: a new world, the old horde stays behind (a living boss follows)
 let recallT=0;
 function enter(n,first){S.sector=n;theme=D.SECTORS[n];
  const boss=E.filter(e=>e.boss&&!e.dead);for(let i=E.length-1;i>=0;i--)if(!E[i].boss||E[i].dead)H.dropEnemy(i);
  ES.length=0;for(let i=Z.length-1;i>=0;i--)if(Z[i].k!==20)Z.splice(i,1);else Z.splice(i,1);PR.length=0;
  H.rehash();if(!first){H.gemsHome();H.flash(1);play('warp');play('boom',{v:.6});H.addShake(9);for(const p of P)if(!p.down)p.hp=min(p.maxHp,p.hp+p.maxHp*.2);else if(H.host)H.reviveFx(p,.4,'BACK ON YOUR FEET');}
  H.setWorld(n);for(const e of boss){H.edgePos(60);e.x=H.SPOT.x;e.y=H.SPOT.y;}
  M=null;for(const k in T)delete T[k];S.goalMission=null;
  if(!first)H.showBanner(`SECTOR ${n+1} · ${theme.name}`,theme.line,'#ffd23a',3.6);music(n);if(H.net&&H.host&&!first)H.send({sec:n});}
 S.start=()=>{enter(0,true);};
 S.step=dt=>{const L=H.D/6,n=min(5,floor(H.clock/L+1e-6));
  if(H.host&&H.state==='play'){if(n>S.sector)enter(n);
   const left=(S.sector+1)*L-H.clock;if(S.sector<5&&left<4.2&&recallT<=0){recallT=6;H.toast('Recall beam in 4 seconds. Hold on to something!','#8af0ff');play('sonar');}}
  recallT-=dt;stepMission(dt);stepShip(dt);for(let i=bub.length-1;i>=0;i--){bub[i].t-=dt;if(bub[i].t<=0||bub[i].e.dead)bub.splice(i,1);}
  for(let i=fires.length-1;i>=0;i--){fires[i].t+=dt;if(fires[i].t>fires[i].d)fires.splice(i,1);}};
 // ---------- who turns up ----------
 const typeAt=()=>{const L=H.D/6,f=clamp((H.clock-S.sector*L)/L,0,1);let tot=0;const w=theme.spawns.map(([,k,at])=>{const v=f<at?0:k*(.5+.5*min(1,(f-at)*4));tot+=v;return v;});let r=rnd()*tot;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return theme.spawns[i][0];}return theme.spawns[0][0];};
 S.spawnPack=()=>{const t=typeAt(),d=D.ENEMIES[t];H.edgePos(40+rnd()*60);if(t==='bunny'&&E.filter(e=>e.type==='bunny').length>26)return;
  const n=d.xp<=1?2+floor(rnd()*3):d.xp<=2?1+floor(rnd()*2):1,X=H.SPOT.x,Y=H.SPOT.y;for(let i=0;i<n;i++)H.spawnEnemy(t,X+(rnd()-.5)*60,Y+(rnd()-.5)*60);};
 const pick=a=>a[floor(rnd()*a.length)];
 const swarmText={needle:'Needlewings, a whole cloud of them!',clinger:'Clingers in the vents!',wisp:'Somebody lit all the lanterns!',puff:'Puffballs! Do not let them hug you!',chair:'The meeting room has emptied!',lampfish:'Lights in the dark. Many lights.'};
 S.event=ev=>{const L=P.filter(p=>!p.down),mid={x:L.reduce((a,p)=>a+p.x,0)/(L.length||1),y:L.reduce((a,p)=>a+p.y,0)/(L.length||1)};
  switch(ev.type){
   case 'elite':{const t=theme.elite||pick(['siege','matron','brute','giant','barista']);H.edgePos(60);const e=H.spawnEnemy(t,H.SPOT.x,H.SPOT.y);if(e){e.chest=1;H.toast(`${D.ENEMIES[t].n} incoming. It is sitting on a chest!`,'#ffb0a0');play('growl');}return true;}
   case 'mini':{const t=theme.boss;if(t===D.FINAL)return true;H.edgePos(90);const e=H.spawnEnemy(t,H.SPOT.x,H.SPOT.y);if(e){e.chest=1;H.announce(D.ENEMIES[t].n,D.ENEMIES[t].line,'#ff5a4a');play('roar');tune?.level(1.05);}return true;}
   case 'swarm':{const t=theme.swarm,a=rnd()*TAU,ex=cos(a),ey=sin(a),R=H.viewR()+60,n=round(12+H.curM*1.1),fly=D.ENEMIES[t].fly;H.toast(swarmText[t],'#c9e6ff');play('screech',{v:.5});for(let i=0;i<n;i++){const o=(i-n/2)*20,b=H.spawnEnemy(t,mid.x+ex*R-ey*o+ex*(i%3)*16,mid.y+ey*R+ex*o+ey*(i%3)*16);if(b){b.mode=1;const v=fly?165:120;b.vx=-ex*v;b.vy=-ey*v;b.life=fly?7:4;}}return true;}
   case 'ring':{const R=H.viewR()*.82+70,n=min(42,round(22+H.curM*2.2)),[a0,b0]=theme.ring;H.toast('They are all round you!','#ffb0a0');for(let i=0;i<n;i++){const a=i/n*TAU,e=H.spawnEnemy(i%4===0?b0:a0,mid.x+cos(a)*R,mid.y+sin(a)*R);if(e)e.mhp=e.hp=e.hp*.8;}return true;}
   case 'wall':{const a=rnd()*TAU,ex=cos(a),ey=sin(a),R=H.viewR()+50,span=max(H.viewHW(),H.viewHH())*1.8,n=min(30,Math.ceil(span/36)),[a0,b0]=theme.wall;H.toast('Here comes the whole line!','#ffb0a0');for(let i=0;i<n;i++){const o=(i-n/2)*36,e=H.spawnEnemy(i%5===2?b0:a0,mid.x+ex*R-ey*o,mid.y+ey*R+ex*o);if(e){e.mode=1;e.vx=-ex*112;e.vy=-ey*112;e.life=9;}}return true;}
   case 'hazard':{H.storm(16);const h=theme.hazard;H.announce(h.name,h.sub,h.col);play('alarm');return true;}
   case 'supply':{const a=rnd()*TAU;H.dropK('chest',mid.x+cos(a)*190,mid.y+sin(a)*190,0);H.toast('A supply pod landed nearby!','#ffe27a');play('land');return true;}
   case 'mission':newMission();return true;
   case 'boss':{H.edgePos(100);const e=H.spawnEnemy(D.FINAL,H.SPOT.x,H.SPOT.y);if(e){H.setFinal(e);H.announce('THE THINK TANK',D.ENEMIES[D.FINAL].line,'#ff3a6a');play('roar');tune?.level(1.1);}return true;}
   case 'evac':startShip();return true;}
  return false;};
 S.finalDown=()=>{H.showBanner('THE THINK TANK IS DOWN','Last thought: ouch. The dropship is on its way.','#ffd23a',3.4);play('bigboom');startShip();};
 // ---------- speech bubbles ----------
 const bub=[];const say=(e,t)=>{if(bub.length<4&&H.onScreen(e.x,e.y,-20))bub.push({e,txt:t,t:2.2});};
 // ---------- damage hooks ----------
 // what gets through to enemy e: energy shields, mirror wardens (front), auditors that have approved a counter to your weapon
 S.hit=(e,dmg,kx,ky,fromNet)=>{const d=e.def;
  if(e.sh>0&&H.host){e.sh-=dmg;e.sht=3.4;e.fl=.05;if(e.sh<=0){H.burst(e.x,e.y,10,'#9ae8ff',150,.4,2.6);play('glass',{v:.4});}return 0;}
  if(fromNet)return dmg;
  if(e.ai===32&&(kx||ky)&&kx*e.gx+ky*e.gy<0&&!e.elite){if(rnd()<.35)H.particle(e.x+e.gx*16,e.y+e.gy*12,-kx*.4,-ky*.4,.25,2.4,'#d8ffff',0);play('clink',{v:.18,gap:.09});return dmg*.12;}
  if(d.adapt){const w=H.curW;if(w){if(e.aw===w)return dmg*.12;e.ac=e.al===w?(e.ac||0)+1:1;e.al=w;if(e.ac>=7){e.aw=w;e.ac=0;H.text(e.x,e.y-34,'DENIED','#5ab8ff',13,.9);if(rnd()<.4)say(e,pick(d.say));}}}
  return dmg;};
 S.cheatDeath=e=>{if(e.def.again&&!e.re){e.re=1;e.alt=1;e.hp=e.mhp*.4;e.spd*=1.3;e.fl=.2;H.text(e.x,e.y-30,'STILL ON THE CLOCK',"#ffd23a",11,1);H.burst(e.x,e.y,8,'#ffd23a',130,.4,2.4);play('clang',{v:.4});return true;}return false;};
 S.onKill=(e,o)=>{const p=P[o];if(p?.st.brawl&&!p.down&&hypot(p.x-e.x,p.y-e.y)<100&&p.hp<p.maxHp)p.hp=min(p.maxHp,p.hp+.8);
  if((e.elite||e.boss)&&S.sector===3)for(const q of E)if(q.ai===31&&!q.dead&&hypot(q.x-e.x,q.y-e.y)<420){q.st=5;q.t2=4;if(rnd()<.4)say(q,pick(['Run!','He was load bearing!','Not in the face!','Choir is cancelled!']));}
  if(e.def.acid&&Z.length<60&&rnd()<.22)Z.push(H.zone(1,e.x,e.y,30,2.4,4,.5,0));
  if(e.boss&&!e.def.final){play('bigboom');tune?.level(.8);}else if(e.elite)play('boom',{v:.7});};
 S.hurt=(p,d)=>{if(p.sh>0){const k=min(p.sh,d);p.sh-=k;d-=k;p.shT=4;fires.push({k:'sh',p,t:0,d:.3});play('laser',{v:.2,p:.6});}else p.shT=4;return d;};
 S.deflect=(p,q)=>p.st.deflect&&rnd()<p.st.deflect&&(()=>{const v=hypot(q.vx,q.vy)||1;H.setW('arc');const b=H.spawnProj(10,p.i,p.x,p.y-8,-q.vx/v*620,-q.vy/v*620,14,.8,5,2,90);b.tx=1;play('clink',{v:.35});fires.push({k:'sh',p,t:0,d:.2});return true;})();
 // ---------- enemy brains (ai 20 and up; the first dozen live in horde.js) ----------
 const shot=(e,a,v,o={})=>H.enemyShot(e,a,v,o.k??e.def.shot??1,o.r||6,o.d||1);
 const warn=(px,py,r,t,dmg,st)=>{if(Z.length<70){const z=H.zone(3,px,py,r,t,dmg,0,0);z.a=st==='fall'?8:0;z.st=st==='push'?'push':null;Z.push(z);}};
 const fan=(e,a,n,sp,v,o)=>{for(let k=0;k<n;k++)shot(e,a+(k-(n-1)/2)*sp,v,o);};
 const ringShot=(e,n,v,o,off=rnd()*TAU)=>{for(let k=0;k<n;k++)shot(e,off+k*TAU/n,v*(k&1?1.18:1),o);};
 const around=(t,e,n,R)=>{if(E.length<H.MAXE-30)for(let k=0;k<n;k++){const a=k/n*TAU+rnd();H.spawnEnemy(t,e.x+cos(a)*R,e.y+sin(a)*R);}};
 S.tick=(e,dt)=>{const d=e.def;if(d.shield){if(e.msh===0){e.msh=d.shield*(1+H.curM*.25);e.sh=e.msh;}e.sht-=dt;if(e.sht<=0&&e.sh<e.msh)e.sh=min(e.msh,max(0,e.sh)+e.msh*.3*dt);}
  if(d.say){e.sayT-=dt;if(e.sayT<=0){e.sayT=10+rnd()*22;if(rnd()<.35)say(e,pick(d.say));}}};
 S.ai=(e,tp,d,nx,ny,sp,dt)=>{let mx=0,my=0;const a=atan2(ny,nx);e.t1-=dt;const slow=d>0;void slow;
  switch(e.ai){
   case 20:{if(e.st===1){mx=e.vx;my=e.vy;e.t2-=dt;e.hop=sin(clamp(e.t2/.42,0,1)*PI)*22;if(e.t2<=0){e.st=0;e.hop=0;e.t1=1.3+rnd();}}else{const w=sin(H.clock*5+e.ph)*.5;mx=(nx-ny*w)*sp;my=(ny+nx*w)*sp;if(d<150&&e.t1<=0){e.st=1;e.t2=.42;e.vx=nx*340;e.vy=ny*340;}}break;}
   case 21:{if(e.st===0){mx=nx*sp;my=ny*sp;if(d<100&&e.t1<=0){e.st=1;e.t2=.3;e.ang=a;}}else if(e.st===1){e.t2-=dt;mx=-cos(e.ang)*30;my=-sin(e.ang)*30;if(e.t2<=0){e.st=2;e.t2=.26;}}else{mx=cos(e.ang)*330;my=sin(e.ang)*330;e.t2-=dt;if(e.t2<=0){e.st=0;e.t1=2+rnd();}}break;}
   case 22:{const side=e.uid&1?1:-1,w=d>150?.95*side:.12*side,k=d<190?1.3:1;mx=(nx-ny*w)*sp*k*.85;my=(ny+nx*w)*sp*k*.85;break;}
   case 23:{if(e.st===0&&(d<170||e.t1<-9)){e.st=1;e.t2=.5;e.alt=1;}else if(e.st===1){e.t2-=dt;if(e.t2<=0){e.st=2;e.t2=6;around('clinger',e,1+floor(rnd()*2),14);play('squish',{v:.4});}}else if(e.st===2){e.t2-=dt;if(e.t2<=0){e.st=0;e.t1=2;e.alt=0;}}break;}
   case 24:{const w=d>340?1:d<230?-1:0,q=sin(H.clock*.8+e.ph);mx=(nx*w-ny*q*.5)*sp;my=(ny*w+nx*q*.5)*sp;if(e.t1<=0&&d<520){e.t1=3.2;for(let k=0;k<3;k++)warn(tp.x+(rnd()-.5)*150+tp.vx*.3,tp.y+(rnd()-.5)*150,46,1.1+k*.18,e.dmg,'fall');play('nade',{v:.4});}break;}
   case 25:{const low=e.hp<e.mhp*.45;if(e.st===0){mx=nx*sp;my=ny*sp;if(e.t1<=0){if(rnd()<.7){e.st=1;e.t2=.85;e.ang=a;}else{e.st=3;e.t2=.7;warn(e.x,e.y,170,.8,e.dmg*.8,'push');}}}
     else if(e.st===1){e.t2-=dt;if(e.t2>.25)e.ang=a;mx=-cos(e.ang)*26;my=-sin(e.ang)*26;if(e.t2<=0){e.st=2;e.t2=low?1.3:1;play('roar',{v:.6});}}
     else if(e.st===2){mx=cos(e.ang)*(low?470:410);my=sin(e.ang)*(low?470:410);e.t2-=dt;H.damageProps(e.x,e.y,40,60,0);if(rnd()<dt*30)H.particle(e.x-cos(e.ang)*30,e.y+20,(rnd()-.5)*60,-20,.5,4,'#c8a070',0);if(e.t2<=0){e.st=0;e.t1=low?.9:1.8;H.addShake(6);}}
     else{e.t2-=dt;if(e.t2<=0){e.st=0;e.t1=1.4;around('grub',e,low?9:5,60);}}break;}
   case 26:{const low=e.hp<e.mhp*.45;if(e.st===0){mx=nx*sp;my=ny*sp;if(e.t1<=0){const r=rnd();e.st=r<.3?1:r<.55?2:r<.8?3:4;e.t2=e.st===4?1:.6;if(e.st===4){e.vx=tp.x;e.vy=tp.y;warn(tp.x,tp.y,96,1,e.dmg,'push');}if(e.st===3)warn(e.x,e.y,190,.7,e.dmg*.6,'push');}}
     else{e.t2-=dt;if(e.st===4){const k=dt/max(.02,e.t2+dt);e.x+=(e.vx-e.x)*k;e.y+=(e.vy-e.y)*k;e.hop=sin(clamp(e.t2,0,1)*PI)*90;}
      if(e.t2<=0){e.hop=0;if(e.st===1)fan(e,a,low?9:6,.17,210,{k:0,d:.55});else if(e.st===2)around('pod',e,low?4:3,110);else if(e.st===3)around('clinger',e,low?8:5,60);e.st=0;e.t1=low?1.5:2.4;play('screech',{v:.5});}}break;}
   case 27:{const w=d>250?1:d<170?-1:0,q=sin(H.clock*1.3+e.ph);mx=(nx*w-ny*q*.6)*sp;my=(ny*w+nx*q*.6)*sp;if(e.st===0&&e.t1<=0&&d<380){e.st=1;e.t2=.42;}if(e.st===1){mx*=.1;my*=.1;e.t2-=dt;if(e.t2<=0){e.st=0;e.t1=1.9+rnd()*1.4;const off=e.def.miss?(rnd()<.5?-1:1)*(.22+rnd()*.4):(rnd()-.5)*.1;shot(e,a+off,e.def.miss?330:230,{d:.9});play(e.def.miss?'zap':'shot',{v:.22,gap:.09});}}break;}
   case 28:{const q=sin(H.clock*1.1+e.ph)*.5;mx=(nx-ny*q)*sp;my=(ny+nx*q)*sp;if(e.t1<=0&&d<400){e.t1=3;shot(e,a,150,{r:11,d:1.1});play('plasma',{v:.3});}break;}
   case 29:{if(e.st===0){const k=d>210?1:.25;mx=nx*sp*k;my=ny*sp*k;if(e.t1<=0&&d<360){e.st=1;e.t2=.55;}}else{e.t2-=dt;if(e.t2<=0){e.st=0;e.t1=2.4;fan(e,a,5,.19,235,{d:.6});play('plasma',{v:.4});if(e.def.say&&rnd()<.6)say(e,pick(e.def.say));}}break;}
   case 30:{const low=e.hp<e.mhp*.45;if(e.st===0){mx=nx*sp;my=ny*sp;if(e.t1<=0){const r=rnd();e.st=r<.36?1:r<.72?2:3;e.t2=e.st===1?.9:.6;e.ang=a;if(e.st===1)warn(e.x+cos(a)*70,e.y+sin(a)*70,120,.9,e.dmg,'push');}}
     else{e.t2-=dt;if(e.t2<=0){if(e.st===1){play('bigboom',{v:.7});if(low)ringShot(e,14,190,{k:1,d:.5});}else if(e.st===2){for(let r=0;r<(low?3:1);r++)for(let k=1;k<=8;k++){const b=e.ang+(r-(low?1:0))*.5,z=H.zone(10,e.x+cos(b)*k*46,e.y+sin(b)*k*46,30,2.6+k*.1,e.dmg*.45,.5,0);z.a=k*.07;if(Z.length<80)Z.push(z);}play('flame');}else around(low?'hog':'cinder',e,low?3:4,90);e.st=0;e.t1=low?1.3:2.2;}}break;}
   case 31:{if(e.st===5){e.t2-=dt;mx=-nx*sp*2.1;my=-ny*sp*2.1;if(e.t2<=0)e.st=0;break;}const w=d>230?1:d<140?-1:0,q=sin(H.clock*1.4+e.ph);mx=(nx*w-ny*q*.6)*sp;my=(ny*w+nx*q*.6)*sp;if(e.t1<=0&&d<340){e.t1=2.6+rnd()*1.4;shot(e,a,180,{r:5});play('zap',{v:.14,gap:.1});}break;}
   case 32:{e.gx+=(nx-e.gx)*min(1,dt*1.6);e.gy+=(ny-e.gy)*min(1,dt*1.6);mx=e.gx*sp;my=e.gy*sp;if(e.t1<=0&&d<300){e.t1=3.4+rnd();shot(e,a,200);}break;}
   case 33:{const w=sin(H.clock*6+e.ph)*.7;mx=(nx-ny*w)*sp;my=(ny+nx*w)*sp;e.hop=abs(sin(H.clock*7+e.ph))*9;if(d<e.r+PRAD+3){H.hurtPlayer(tp,e.dmg);H.fx(0,e.x,e.y,34,.3,'#ff9ae0');e.lh=tp.i;e.hp=0;e.xp=0;H.killEnemy(e);play('bubble',{v:.4});}break;}
   case 34:{const low=e.hp<e.mhp*.45;if(e.st===0){mx=nx*sp;my=ny*sp;if(e.t1<=0){const r=rnd();e.st=r<.42?1:r<.72?2:3;e.t2=e.st===1?(low?3.4:2.8):.7;if(e.st===1){const dir=rnd()<.5?1:-1;for(let k=0;k<(low?3:2);k++){const z=H.zone(11,e.x,e.y-20,420,e.t2,e.dmg*.55,dir*(low?.62:.48),0);z.a=a+(k?PI*(low?k*.667:1):0)-dir*.7;Z.push(z);}play('power');}}}
     else{e.t2-=dt;if(e.t2<=0){if(e.st===2)around(low?'husk':'acolyte',e,low?6:4,110);if(e.st===3)for(let k=0;k<(low?9:6);k++)warn(tp.x+(rnd()-.5)*340,tp.y+(rnd()-.5)*340,54,.9+k*.12,e.dmg*.8,'fall');e.st=0;e.t1=low?1.1:2;}}break;}
   case 35:{const w=sin(H.clock*.9+e.ph)*1.6;mx=(nx*.5-ny*w)*sp*.7;my=(ny*.5+nx*w)*sp*.7;e.hop=abs(sin(H.clock*5+e.ph))*10;if(e.t1<=0){e.t1=5+rnd()*4;if(E.length<H.MAXE*.6&&E.reduce((n,q)=>n+(q.type==='bunny'&&!q.dead),0)<34){const b=H.spawnEnemy('bunny',e.x+8,e.y+6);if(b){b.kx=(rnd()-.5)*200;b.ky=(rnd()-.5)*200;b.t1=6+rnd()*4;}}}break;}
   case 36:{const low=e.hp<e.mhp*.45;if(e.st===0){mx=nx*sp;my=ny*sp;if(e.t1<=0){const r=rnd();e.st=r<.34?1:r<.6?2:r<.8?3:4;e.t2=e.st===1?2.2:.6;e.ang=rnd()*TAU;e.bt2=0;if(e.st===4)say(e,pick(['Your call is important to us.','Please hold.','Your ticket has been closed.','Did you try restarting?']));}}
     else{e.t2-=dt;if(e.st===1){e.bt2=(e.bt2||0)-dt;if(e.bt2<=0){e.bt2=low?.1:.14;e.ang+=.42;for(let k=0;k<(low?3:2);k++)shot(e,e.ang+k*TAU/(low?3:2),190,{k:7,d:.45});}}
      if(e.t2<=0){if(e.st===2)around(pick(['guard','clerk']),e,low?7:5,110);if(e.st===3)for(let k=0;k<(low?10:6);k++)warn(tp.x+(rnd()-.5)*360,tp.y+(rnd()-.5)*360,50,.9+k*.1,e.dmg*.8,'fall');if(e.st===4){const z=H.zone(2,tp.x,tp.y,120,5,0,0,0);Z.push(z);e.sh=e.mhp*.03;}e.st=0;e.t1=low?1:1.9;}}break;}
   case 37:{e.cl=d>130&&e.st===0&&e.fl<=0?min(1,(e.cl||0)+dt*2):max(0,(e.cl||0)-dt*6);if(e.st===0){const w=.7*(e.uid&1?1:-1);mx=(nx-ny*w)*sp;my=(ny+nx*w)*sp;if(d<96&&e.t1<=0){e.st=1;e.t2=.34;e.ang=a;}}else if(e.st===1){e.t2-=dt;if(e.t2<=0){e.st=2;e.t2=.24;play('slash',{v:.3});}}else{mx=cos(e.ang)*380;my=sin(e.ang)*380;e.t2-=dt;if(e.t2<=0){e.st=0;e.t1=2.4;}}break;}
   case 38:{if(e.st===1){e.x=tp.x+cos(e.ang)*6;e.y=tp.y-22;e.t2-=dt;tp.slow=max(tp.slow,.2);e.bt2=(e.bt2||0)-dt;if(e.bt2<=0){e.bt2=.6;H.hurtPlayer(tp,e.dmg);}if(e.t2<=0||tp.down){e.st=0;e.t1=3;e.kx=cos(e.ang)*400;e.ky=sin(e.ang)*400;}}else{const q=sin(H.clock*2+e.ph)*.7;mx=(nx-ny*q)*sp;my=(ny+nx*q)*sp;if(e.t1<=0&&d<30){e.st=1;e.t2=3.2;e.ang=rnd()*TAU;play('squish',{v:.4});}}break;}
   case 39:{const low=e.hp<e.mhp*.4;if(e.st===0){mx=nx*sp;my=ny*sp;if(e.t1<=0){const r=rnd();e.st=r<.24?1:r<.46?2:r<.66?3:r<.84?4:5;e.t2=e.st===4?3:.9;if(e.st===1)warn(e.x,e.y,200,.9,e.dmg*.8,'push');if(e.st===4)for(let k=0;k<(low?4:3);k++){const z=H.zone(11,e.x,e.y-20,460,3,e.dmg*.5,(k&1?-1:1)*.5,0);z.a=a+k*TAU/(low?4:3)+.5;Z.push(z);}say(e,pick(['Hmm.','I have considered that.','Interesting.','You were predictable.','Thinking...']));}}
     else{e.t2-=dt;if(e.t2<=0){if(e.st===2)ringShot(e,low?26:18,170,{k:2,r:7,d:.45});if(e.st===3){const t=pick(['scythe','stalker','hog','husk','overtime','thresher']);around(t,e,low?8:5,130);}if(e.st===5)for(let k=0;k<(low?12:8);k++)warn(tp.x+(rnd()-.5)*400,tp.y+(rnd()-.5)*400,56,.9+k*.09,e.dmg*.8,'fall');e.st=0;e.t1=low?1.1:2;}}break;}
   default:mx=nx*sp;my=ny*sp;}
  S.mx=mx;S.my=my;};
 // ---------- weapons ----------
 const segHit=(px,py,a,len,w,cb)=>{const dx=cos(a),dy=sin(a);for(let i=0;i<E.length;i++){const e=E[i];if(e.dead)continue;const ex=e.x-px,ey=e.y-py,t=ex*dx+ey*dy;if(t<-e.r||t>len+e.r)continue;if(abs(ex*dy-ey*dx)<w+e.r)cb(e,dx,dy);}};
 S.weapon=(p,w,dt)=>{const st=w.st,cdm=p.st.cd,ps=p.st.pspeed;
  switch(w.kind){
   case 'rifle':{if(w.ammo===undefined)w.ammo=st.mag;if(w.rl>0){w.rl-=dt/cdm;if(w.rl<=0){w.ammo=round(st.mag);if(st.nade)for(let k=0;k<st.nade;k++){const t=H.randomEnemy(p.x,p.y,300);if(t){const q=H.lob(5,p,t.x,t.y,.5,26*p.st.might,60*p.st.area,0);q.b=.1;}}play('reload',{v:.3});}break;}
    if((w.cd-=dt)>0)break;const t=H.nearestEnemy(p.x,p.y,470);if(!t){w.cd=0;break;}const a=atan2(t.y-p.y,t.x-p.x)+(rnd()-.5)*st.spread*2;muzzle(p,a);H.spawnProj(10,p.i,p.x+cos(a)*14,p.y-6+sin(a)*10,cos(a)*st.speed*ps,sin(a)*st.speed*ps,st.dmg,st.life,4,st.pierce,st.kb);w.cd=st.cd*cdm;play('blaster',{v:.13,p:1.5,gap:.07});if(--w.ammo<=0)w.rl=st.reload;break;}
   case 'smart':{const t=H.nearestEnemy(p.x,p.y,480);if(st.gap>0){w.t+=dt;if(w.on&&w.t>=st.dur*p.st.dur){w.on=false;w.t=0;}else if(!w.on&&w.t>=st.gap*cdm&&t){w.on=true;w.t=0;}}else w.on=true;if(!w.on||!t)break;const ta=atan2(t.y-p.y,t.x-p.x);w.ang+=clamp(wrapA(ta-w.ang),-st.turn*dt,st.turn*dt);
    if((w.cd-=dt)>0)break;w.cd=st.cd*cdm;const n=round(st.count);for(let k=0;k<n;k++){const a=w.ang+(k-(n-1)/2)*.11+(rnd()-.5)*.05;const q=H.spawnProj(10,p.i,p.x+cos(a)*14,p.y-6+sin(a)*10,cos(a)*st.speed*ps,sin(a)*st.speed*ps,st.dmg,st.life,4,st.pierce,st.kb);q.tx=2;}muzzle(p,w.ang);play('shot',{v:.12,p:1.4,gap:.06});break;}
   case 'orb':{if((w.cd-=dt)>0)break;const t=H.nearestEnemy(p.x,p.y,460);if(!t){w.cd=0;break;}const a=atan2(t.y-p.y,t.x-p.x),n=round(st.count);for(let k=0;k<n;k++){const b=a+(n>1?(k-(n-1)/2)*.7:0),q=H.spawnProj(11,p.i,p.x,p.y-6,cos(b)*st.speed*ps,sin(b)*st.speed*ps,st.dmg,st.life*p.st.dur,st.range*p.st.area,0,20);q.st=st;}w.cd=st.cd*cdm;play('power',{v:.5,p:.6});play('plasma',{v:.6,p:.6});H.addShake(3);break;}
   case 'splinter':{if(w.bq>0){w.bt=(w.bt||0)-dt;if(w.bt<=0){w.bt=st.rate;w.bq--;const t=H.nearestEnemy(p.x,p.y,460),a=(t?atan2(t.y-p.y,t.x-p.x):p.aim||0)+(rnd()-.5)*.9,q=H.spawnProj(12,p.i,p.x+cos(a)*12,p.y-6,cos(a)*st.speed*ps,sin(a)*st.speed*ps,st.dmg,st.life,4,0,st.kb);q.st=st;play('gem',{v:.1,p:1.5,gap:.04});}break;}if((w.cd-=dt)>0)break;if(!H.nearestEnemy(p.x,p.y,460)){w.cd=0;break;}w.bq=round(st.burst);w.cd=st.cd*cdm;break;}
   case 'beam':{if(w.on&&w.t>0){w.t-=dt;w.ang+=w.sw*dt;w.tk=(w.tk||0)-dt;if(w.tk<=0){w.tk=st.tick;const n=round(st.count);for(let k=0;k<n;k++)segHit(p.x,p.y,w.ang+k*TAU/n,st.len*p.st.area,st.w*p.st.area,(e,dx,dy)=>H.hitW(e,p,st.dmg,dx*20,dy*20,true));H.damageProps(p.x+cos(w.ang)*st.len*.5,p.y+sin(w.ang)*st.len*.5,50,st.dmg*p.st.might,p.i);}if(w.t<=0)w.on=false;break;}
    w.on=false;if((w.cd-=dt)>0)break;const t=H.nearestEnemy(p.x,p.y,st.len*p.st.area+30);if(!t){w.cd=0;break;}const dir=rnd()<.5?1:-1,dur=st.dur*p.st.dur;w.on=true;w.t=dur;w.ang=atan2(t.y-p.y,t.x-p.x)-dir*st.sweep/2;w.sw=dir*st.sweep/dur;w.cd=st.cd*cdm;play('laser',{v:.35,p:.7});break;}
   case 'cone':{const R=st.range*p.st.area,t=H.nearestEnemy(p.x,p.y,R+70);if(st.gap>0){w.t+=dt;if(w.on&&w.t>=st.dur*p.st.dur){w.on=false;w.t=0;}else if(!w.on&&w.t>=st.gap*cdm&&t){w.on=true;w.t=0;w.ang=atan2(t.y-p.y,t.x-p.x);}}else w.on=!!t;if(!w.on)break;if(t)w.ang+=clamp(wrapA(atan2(t.y-p.y,t.x-p.x)-w.ang),-6*dt,6*dt);w.tk=(w.tk||0)-dt;if(w.tk>0)break;w.tk=st.tick;
    const hit=b=>H.forNear(p.x,p.y,R,e=>{const dx=e.x-p.x,dy=e.y-p.y,l=hypot(dx,dy)||1;if(abs(wrapA(atan2(dy,dx)-b))<st.arc/2+e.r/l){H.hitW(e,p,st.dmg,dx/l*14,dy/l*14,true);e.burn=max(e.burn,st.burn);e.lh=p.i;}});hit(w.ang);if(st.both)hit(w.ang+PI);H.damageProps(p.x+cos(w.ang)*R*.6,p.y+sin(w.ang)*R*.6,R*.4,st.dmg*p.st.might,p.i);
    if(st.pools&&rnd()<.12){const z=H.zone(0,p.x+cos(w.ang)*R*.8,p.y+sin(w.ang)*R*.8,40,2.4,st.dmg*p.st.might,.4,p.i);z.a=.1;if(Z.length<60)Z.push(z);}play('fire',{v:.14,gap:.3});break;}
   case 'sentry':{if((w.cd-=dt)>0)break;if(!E.length){w.cd=.2;break;}const mine=Z.filter(z=>z.k===20&&z.o===p.i);if(mine.length>=st.max){w.cd=.4;break;}for(let k=0;k<round(st.count);k++)sentryAt(p.x+(rnd()-.5)*50,p.y+(rnd()-.5)*36,p.i,st,p);w.cd=st.cd*cdm;play('land',{v:.4});break;}
   case 'junk':{if((w.cd-=dt)>0)break;const t=H.nearestEnemy(p.x,p.y,440);if(!t){w.cd=0;break;}const a=atan2(t.y-p.y,t.x-p.x),n=round(st.count);for(let k=0;k<n;k++){const b=a+(n>1?(k-(n-1)/2)*.26:0),q=H.spawnProj(13,p.i,p.x+cos(b)*16,p.y-6,cos(b)*st.speed*ps,sin(b)*st.speed*ps,st.dmg,st.life,st.size*p.st.area,st.pierce,st.kb);q.b=floor(rnd()*6);q.st=st;}muzzle(p,a);w.cd=st.cd*cdm;play('thud',{v:.5});play('clang',{v:.25});break;}
   case 'charge':{if((w.cd-=dt)>0)break;const t=H.nearestEnemy(p.x,p.y,470);if(!t){w.cd=0;break;}const a=atan2(t.y-p.y,t.x-p.x),n=round(st.count);for(let k=0;k<n;k++){const b=a+(n>1?(k-(n-1)/2)*.3:0),q=H.spawnProj(14,p.i,p.x+cos(b)*16,p.y-6,cos(b)*st.speed*ps,sin(b)*st.speed*ps,st.dmg,st.life,st.size*p.st.area,st.pierce,st.kb);q.st=st;q.fire=st.burn?3:0;}muzzle(p,a);w.cd=st.cd*cdm;play('plasma',{v:.4,p:.8});H.addShake(2);break;}
  }};
 function muzzle(p,a){p.mz=.06;p.aim=a;p.aimT=.4;}
 function sentryAt(px,py,o,st,p){const m=p?p.st.might:1,z=H.zone(20,px,py,st.range,st.dur*(p?p.st.dur:1),st.dmg*m,st.rate,o);z.a=rnd()*TAU;z.st=null;z.pc=st.pierce||0;z.bm=st.boom||0;Z.push(z);H.burst(px,py,8,'#c8d0a0',90,.4,2.4);return z;}
 // projectiles 10 bullet, 11 orb, 12 splinter, 13 junk, 14 charge shot
 S.proj=(q,p,dt)=>{switch(q.k){
   case 10:case 14:for(let k=0;k<2&&!q.dead;k++){q.x+=q.vx*dt*.5;q.y+=q.vy*dt*.5;H.forNear(q.x,q.y,q.r,H.projCb);}if((H.frameNo+q.uid)%4===0)H.damageProps(q.x,q.y,q.r+2,q.dmg*p.st.might*.6,q.o);break;
   case 11:{q.x+=q.vx*dt;q.y+=q.vy*dt;q.hh-=dt;const st=q.st;if(q.hh<=0&&st){q.hh=st.tick;let n=0;const lim=round(st.links);for(let t=0;t<14&&n<lim;t++){const e=H.randomEnemy(q.x,q.y,q.r);if(!e)break;n++;H.hitW(e,p,q.dmg,0,0,true);H.fx(20,q.x,q.y,0,.14,'#8aff6a',0,0,e.x,e.y);}if(n)play('zap',{v:.14,gap:.08});}if(q.life<=0&&st){H.explode(q.x,q.y,st.br*p.st.area,st.boom*p.st.might,0,q.o,'#8aff6a');q.dead=1;}break;}
   case 12:{q.hh-=dt;if(q.hh<=0){q.hh=.16;q.tg=H.nearestEnemy(q.x,q.y,300);}if(q.tg&&!q.tg.dead){const sp=hypot(q.vx,q.vy)||1;let a=atan2(q.vy,q.vx);a+=clamp(wrapA(atan2(q.tg.y-q.y,q.tg.x-q.x)-a),-(q.st?.turn||6)*dt,(q.st?.turn||6)*dt);q.vx=cos(a)*sp;q.vy=sin(a)*sp;}q.x+=q.vx*dt;q.y+=q.vy*dt;H.forNear(q.x,q.y,q.r,H.projCb);break;}
   case 13:{q.ang+=dt*9;q.x+=q.vx*dt;q.y+=q.vy*dt;H.forNear(q.x,q.y,q.r,H.projCb);H.damageProps(q.x,q.y,q.r+4,40,q.o);if(q.life<=0)H.burst(q.x,q.y,6,'#8a949c',90,.4,2.6);break;}}};
 S.projHit=(q,e,p)=>{switch(q.k){
   case 10:case 13:if(q.k===13&&q.st?.boom)H.explode(e.x,e.y,q.st.boom*p.st.area,q.dmg*.6*p.st.might,0,q.o,'#ffb040');if(q.pierce>0)q.pierce--;else q.dead=1;break;case 14:break;
   case 12:{q.dead=1;const st=q.st;if(!st||e.dead)break;e.nd=(e.nd||0)+1;if(e.nd>=max(2,round(st.need))){e.nd=0;H.explode(e.x,e.y,st.pr*p.st.area,st.pop*p.st.might,0,q.o,'#ff7ad0');play('glass',{v:.35});if(st.chain)for(let k=0;k<st.chain;k++){const a=k/st.chain*TAU+rnd(),b=H.spawnProj(12,q.o,e.x,e.y,cos(a)*st.speed,sin(a)*st.speed,st.dmg*.7,.9,4,0,10);b.st={...st,chain:0};b.hits.push(e.uid);}}break;}}};
 // zones 10 burning floor (hurts players), 11 sweeping beam (hurts players), 20 sentry turret
 S.stepZone=(z,dt)=>{switch(z.k){
   case 10:if(z.t<z.a)return false;z.cd=(z.cd||0)-dt;if(z.cd<=0){z.cd=z.tick;for(const p of P)if(!p.down&&(p.x-z.x)**2+((p.y-z.y)*1.3)**2<(z.r+6)**2)H.hurtPlayer(p,z.dmg);}return z.t>=z.dur;
   case 11:{const on=z.t>.8&&z.t<z.dur-.1,a=z.a+z.tick*max(0,z.t-.8);if(on)for(const p of P){if(p.down)continue;const dx=p.x-z.x,dy=p.y-z.y,t=dx*cos(a)+dy*sin(a);if(t>0&&t<z.r&&abs(dx*sin(a)-dy*cos(a))<15)H.hurtPlayer(p,z.dmg);}return z.t>=z.dur;}
   case 20:{z.cd=(z.cd||0)-dt;if(H.net&&z.o!==H.me){return z.t>=z.dur;}const t=H.nearestEnemy(z.x,z.y,z.r);if(t){z.a+=clamp(wrapA(atan2(t.y-z.y,t.x-z.x)-z.a),-9*dt,9*dt);if(z.cd<=0){z.cd=z.tick;H.setW('sentry');const q=H.spawnProj(10,z.o,z.x+cos(z.a)*16,z.y-14,cos(z.a)*760,sin(z.a)*760,z.dmg/(P[z.o]?.st.might||1),.45,4,z.pc||0,30);q.tx=3;z.mz=.05;play('blaster',{v:.08,p:1.2,gap:.09});}}z.mz=(z.mz||0)-dt;if(z.t>=z.dur){if(z.bm)H.explode(z.x,z.y,z.bm,z.dmg*8,0,z.o,'#ffb040');else H.burst(z.x,z.y,8,'#8a949c',90,.5,2.6);return true;}return false;}}
  return true;};
 // enemy shots: 3 red bolt, 4 crystal, 5 rocket, 6 big slow orb, 7 can / ticket
 S.drawShot=(q,t)=>{const a=atan2(q.vy,q.vx);if(q.k<3)return false;x.save();x.translate(q.x,q.y);if(q.k===3){x.rotate(a);x.fillStyle='rgba(255,60,50,.4)';x.fillRect(-12,-4,24,8);x.fillStyle='#ffd8d0';x.fillRect(-10,-1.6,20,3.2);}
  else if(q.k===4){x.rotate(a);x.fillStyle='#ff7ad0';x.beginPath();x.moveTo(12,0);x.lineTo(0,5);x.lineTo(-9,0);x.lineTo(0,-5);x.closePath();x.fill();x.fillStyle='#ffe8fa';x.fillRect(-4,-1,9,2);}
  else if(q.k===6){const r=q.r*(1+.12*sin(t*14));x.drawImage(H.glow.green,-r*2,-r*2,r*4,r*4);x.fillStyle='#e8ffd0';x.beginPath();x.arc(0,0,r*.6,0,TAU);x.fill();}
  else{x.rotate(t*9+q.x);x.fillStyle='#e8ecf0';x.strokeStyle=OL;x.lineWidth=1.4;x.beginPath();x.rect(-4,-6.5,8,13);x.fill();x.stroke();x.fillStyle='#d83a4a';x.fillRect(-4,-2.5,8,5);}x.restore();return true;};
 // ---------- marines ----------
 S.playerStep=(p,dt)=>{p.shMax=p.st.shield||0;if(p.sh===undefined)p.sh=p.shMax;if(p.shMax){p.shT=(p.shT||0)-dt;if(p.shT<=0&&p.sh<p.shMax)p.sh=min(p.shMax,p.sh+p.shMax*.34*dt);}p.mz=max(0,(p.mz||0)-dt);p.aimT=(p.aimT||0)-dt;
  p.tq=(p.tq||0)-dt;if(p.tq<=0){p.tq=.12;p.tgt=H.nearestEnemy(p.x,p.y,430);}const t=p.tgt&&!p.tgt.dead?p.tgt:null;if(p.aim===undefined)p.aim=0;const want=t?atan2(t.y-p.y,t.x-p.x):p.face<0?PI:0;if(p.aimT<=0)p.aim+=wrapA(want-p.aim)*min(1,dt*12);if(t)p.face=cos(p.aim)<0?-1:1;};
 S.drawBody=(p,t)=>{const b=body(p.cls||'rifleman'),row=p.down?'down':p.hurt>0?'hurt':p.moving?'walk':'idle',n=SP.FR.rows[row],f=row==='walk'?floor(((p.walk%TAU)+TAU)%TAU/TAU*6):floor(t*(row==='idle'?5:row==='hurt'?8:3))%n;
  x.save();x.translate(p.x,p.y+16);if(p.face<0)x.scale(-1,1);let nk;
  if(b.pic){const r=HS.frameRect({img:b.img,def:b.def,k:b.k},row,f),d=b.def;x.drawImage(b.img,r.sx,r.sy,r.sw,r.sh,-d.foot[0],-d.foot[1],d.frame[0],d.frame[1]);nk=HS.neckAt(d,row,f)||[56,80];}
  else{const S0=b.S,r=Object.keys(SP.FR.rows).indexOf(row);x.drawImage(b.img,f*112*S0,r*128*S0,112*S0,128*S0,-56,-124,112,128);nk=SP.neckOf(row,f);}x.restore();
  return {x:p.x+(nk[0]-56)*(p.face<0?-1:1),y:p.y+16+nk[1]-124};};
 S.drawGun=(p,t)=>{if(p.down)return;const w=p.weapons[0],a=p.aim||0,fl=cos(a)<0?-1:1,rec=p.mz>0?3:0,gx=p.x+cos(a)*(13-rec),gy=p.y-13+sin(a)*(9-rec)+(p.moving?abs(sin(p.walk))*-2:0),look=SP.LOOKS[p.cls]||SP.LOOKS.rifleman;
  const id=w?D.WEAPONS[w.id].icon:'rifle',ic=H.iconG[id==='drones'||id==='field'||id==='strike'?'rifle':id];
  x.save();x.translate(gx,gy);x.rotate(a);if(fl<0)x.scale(1,-1);if(ic)x.drawImage(ic,-15,-19,38,38);if(p.mz>0){x.drawImage(H.glow.orange,14,-12,24,24);}x.restore();
  for(const [ox,oy,k] of [[-9*fl,-22,.35],[10*fl,-22,-.1]]){const sx=p.x+ox,sy=p.y+oy,hx=gx+cos(a)*(k>0?-4:7),hy=gy+sin(a)*(k>0?-4:7)+3;tube(x,[sx,sy,(sx+hx)/2-fl*2,(sy+hy)/2+5,hx,hy],body(p.cls||'rifleman').pic?5.4:6,body(p.cls||'rifleman').pic?sh(look.robe?'#a87848':look.a,k>0?-.52:-.36):look.robe?'#c89a70':look.a);if(body(p.cls||'rifleman').pic){/* the painted bodies are darker and have folds: a plate over the forearm, its light from the upper left */const mx=(sx+hx)/2-fl*2,my=(sy+hy)/2+5,c=look.robe?'#8a5a34':look.a;line(x,[mx+(hx-mx)*.22,my+(hy-my)*.22,mx+(hx-mx)*.74,my+(hy-my)*.74],4.2,sh(c,k>0?-.42:-.2));line(x,[sx-.6,sy+.6,sx+(mx-sx)*.7-.6,sy+(my-sy)*.7-1],1.1,sh(c,k>0?-.25:.06));}x.fillStyle='#22262b';x.beginPath();x.arc(hx,hy,3.6,0,TAU);x.fill();}
  if(w&&w.kind==='rifle'&&w.ammo!==undefined){const rl=w.rl>0,s2=rl?'--':String(w.ammo).padStart(2,'0');H.panel(p.x+18*fl-11,p.y-46,22,12,3,'rgba(10,4,4,.85)','#3a1a16',1);H.txt(s2,p.x+18*fl,p.y-39.6,9,rl?'#ff8a2a':w.ammo<12&&(t*8|0)%2?'#ffffff':'#ff4a3a','center');}
  if(p.sh>0){x.globalAlpha=.16+.16*p.sh/p.shMax;x.strokeStyle='#8af0ff';x.lineWidth=2.4;x.beginPath();x.ellipse(p.x,p.y-16,30,38,0,0,TAU);x.stroke();x.fillStyle='#5ad0ff';x.globalAlpha*=.4;x.fill();x.globalAlpha=1;}};
 // ---------- drawing ----------
 const fires=[];
 S.enemyAlt=e=>e.alt?1:e.type==='chair'&&(e.st===2||e.st===1)?1:0;S.alpha=e=>e.cl?1-.86*e.cl:1;S.lift=e=>e.hop||0;
 S.overEnemy=(e,t)=>{if(e.sh>0&&e.msh){x.globalAlpha=.25+.3*e.sh/e.msh;x.strokeStyle='#9af4ff';x.lineWidth=2;x.beginPath();x.ellipse(e.x,e.y-8,e.r*1.9,e.r*2.3,0,0,TAU);x.stroke();x.globalAlpha*=.35;x.fillStyle='#6ad8ff';x.fill();x.globalAlpha=1;}
  if(e.aw){H.txt('✕ '+(D.WEAPONS[e.aw]?.name||''),e.x,e.y-e.r-30,8,'#8ac8ff','center',true);}
  if((e.st===1&&(e.ai===21||e.ai===25||e.ai===27||e.ai===29||e.ai===37))&&(t*14|0)&1){H.txt('!',e.x,e.y-e.r-24,18,'#ffde4a','center',true);}};
 const beam=(px,py,a,len,w,col,core)=>{x.save();x.translate(px,py);x.rotate(a);const g=x.createLinearGradient(0,-w*2,0,w*2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(12,-w*2,len-12,w*4);x.fillStyle=core;x.fillRect(12,-w*.3,len-12,w*.6);x.restore();};
 S.drawZone=(z,t)=>{if(z.k===10){const k=z.t<z.a?0:min(1,(z.dur-z.t)*2,(z.t-z.a)*5);if(k<=0){x.strokeStyle='rgba(255,90,40,.6)';x.lineWidth=2;x.beginPath();x.ellipse(z.x,z.y,z.r,z.r*.7,0,0,TAU);x.stroke();return;}x.globalAlpha=k*.75;x.fillStyle='#ff6a20';x.beginPath();x.ellipse(z.x,z.y,z.r,z.r*.68,0,0,TAU);x.fill();x.fillStyle='#ffd060';x.beginPath();x.ellipse(z.x,z.y,z.r*.6,z.r*.4,0,0,TAU);x.fill();for(let i=0;i<3;i++){const u=(t*1.6+i*.33+z.x)%1;x.globalAlpha=k*(1-u);x.drawImage(H.glow.orange,z.x-14+sin(i*4+z.y)*z.r*.5,z.y-18-u*26,28,28);}x.globalAlpha=1;H.addLight(z.x,z.y,z.r*2.4);return;}
  if(z.k===20){const l=z.dur-z.t;x.save();x.translate(z.x,z.y);if(l<1.5&&(t*10|0)&1)x.globalAlpha=.5;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(0,1,15,5,0,0,TAU);x.fill();for(const s2 of [-1,0,1])line(x,[0,-9,s2*12,1],4,OL),line(x,[0,-9,s2*12,1],2.2,'#8a96a2');x.translate(0,-15);const f=cos(z.a)<0?-1:1;x.rotate(z.a);x.scale(1,f);x.drawImage(H.iconG.turretHead,-20,-20,40,40);if(z.mz>0)x.drawImage(H.glow.orange,12,-11,22,22);x.restore();x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.5)';x.fillRect(z.x-12,z.y+5,24,3);x.fillStyle='#8af0a0';x.fillRect(z.x-12,z.y+5,24*clamp(l/z.dur,0,1),3);}};
 S.drawOver=t=>{   // beams, flames, the sweep of a boss beam, bubbles, the ship
  for(const z of Z)if(z.k===11){const a=z.a+z.tick*max(0,z.t-.8);if(z.t<.8){x.strokeStyle=`rgba(255,120,220,${.3+.4*(sin(t*30)*.5+.5)})`;x.lineWidth=2;x.setLineDash([10,8]);x.beginPath();x.moveTo(z.x,z.y);x.lineTo(z.x+cos(a)*z.r,z.y+sin(a)*z.r);x.stroke();x.setLineDash([]);}else{beam(z.x,z.y,a,z.r,13+sin(t*40)*2,S.sector===5?'rgba(120,255,200,.75)':'rgba(255,130,220,.75)','#ffffff');for(let k=1;k<6;k++)H.addLight(z.x+cos(a)*k*z.r/6,z.y+sin(a)*k*z.r/6,110);}}
  for(const p of P){if(p.down)continue;for(const w of p.weapons){if(!w.on)continue;if(w.kind==='beam'&&(w.t>0||H.net)){const n=round(w.st.count),L=w.st.len*p.st.area;for(let k=0;k<n;k++){const a=w.ang+k*TAU/n;beam(p.x,p.y-8,a,L,w.st.w*p.st.area*(.9+.15*sin(t*60)),'rgba(255,80,50,.8)','#fff4e0');x.drawImage(H.glow.orange,p.x+cos(a)*L-20,p.y-8+sin(a)*L-20,40,40);H.addLight(p.x+cos(a)*L*.6,p.y+sin(a)*L*.6,150);}}
   else if(w.kind==='cone'){const R=w.st.range*p.st.area;for(const b of w.st.both?[w.ang,w.ang+PI]:[w.ang])for(let k=0;k<13;k++){const u=(t*2.6+k/13)%1,q=b+sin(k*7.3+floor(t*2.6+k/13)*3.1)*w.st.arc*.5*u,r=8+u*24;x.globalAlpha=(1-u)*.85;x.drawImage(u<.45?H.glow.white:H.glow.orange,p.x+cos(q)*R*u-r,p.y-8+sin(q)*R*u-r,r*2,r*2);}x.globalAlpha=1;H.addLight(p.x+cos(w.ang)*R*.6,p.y+sin(w.ang)*R*.6,170);}}}
  for(const f of fires)if(f.k==='sh'){x.globalAlpha=1-f.t/f.d;x.strokeStyle='#d8fbff';x.lineWidth=4;x.beginPath();x.ellipse(f.p.x,f.p.y-16,30+f.t*40,38+f.t*40,0,0,TAU);x.stroke();x.globalAlpha=1;}
  drawShipNow(t);
  for(const b of bub){const e=b.e,w=min(190,b.txt.length*5.6+14),Y=e.y-e.r-(e.boss?70:34);x.globalAlpha=min(1,b.t*3);H.panel(e.x-w/2,Y-9,w,18,7,'#ffffff','#14181c',1.6);x.fillStyle='#fff';x.beginPath();x.moveTo(e.x-4,Y+8);x.lineTo(e.x+5,Y+8);x.lineTo(e.x,Y+15);x.fill();H.txt(b.txt,e.x,Y,10,'#14181c','center');x.globalAlpha=1;}};
 S.drawProj=(q,t)=>{switch(q.k){
   case 10:{const c=q.tx===2?'255,120,80':q.tx===3?'180,255,150':q.tx===1?'140,240,255':'255,220,110';x.strokeStyle=`rgba(${c},.45)`;x.lineWidth=4.6;x.lineCap='round';x.beginPath();x.moveTo(q.x,q.y);x.lineTo(q.x-q.vx*.022,q.y-q.vy*.022);x.stroke();x.strokeStyle='#fffbe8';x.lineWidth=1.8;x.beginPath();x.moveTo(q.x,q.y);x.lineTo(q.x-q.vx*.014,q.y-q.vy*.014);x.stroke();break;}
   case 11:{const r=26+sin(t*20)*3;x.drawImage(H.glow.green,q.x-r*2,q.y-r*2,r*4,r*4);x.fillStyle='#eaffd8';x.beginPath();x.arc(q.x,q.y,r*.5,0,TAU);x.fill();x.strokeStyle='#b8ff9a';x.lineWidth=2;for(let k=0;k<5;k++){const a=t*7+k*TAU/5;x.beginPath();x.moveTo(q.x+cos(a)*r*.5,q.y+sin(a)*r*.5);x.lineTo(q.x+cos(a+.3)*r*.9,q.y+sin(a+.3)*r*.9);x.lineTo(q.x+cos(a+.1)*r*1.3,q.y+sin(a+.1)*r*1.3);x.stroke();}H.addLight(q.x,q.y,190);break;}
   case 12:{x.save();x.translate(q.x,q.y);x.rotate(atan2(q.vy,q.vx));x.fillStyle='rgba(255,122,208,.4)';x.fillRect(-15,-2.4,16,4.8);x.fillStyle='#ffb0e8';x.beginPath();x.moveTo(9,0);x.lineTo(-3,3.4);x.lineTo(-7,0);x.lineTo(-3,-3.4);x.fill();x.restore();break;}
   case 13:{const r=q.r*1.25;x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(q.x,q.y+16,r*.8,r*.3,0,0,TAU);x.fill();x.save();x.translate(q.x,q.y);x.rotate(q.ang||t*9);x.drawImage(H.iconG['junk'+(q.b%6)],-r*1.3,-r*1.3,r*2.6,r*2.6);x.restore();break;}
   case 14:{const r=q.r;x.save();x.translate(q.x,q.y);x.rotate(atan2(q.vy,q.vx));x.drawImage(H.glow.orange,-r*4.2,-r*1.7,r*6,r*3.4);const g=x.createLinearGradient(-r*3,0,r,0);g.addColorStop(0,'rgba(255,120,30,0)');g.addColorStop(.7,'rgba(255,190,70,.9)');g.addColorStop(1,'#ffffff');x.fillStyle=g;x.beginPath();x.moveTo(-r*3,0);x.quadraticCurveTo(-r*.4,-r*.95,r*.6,-r*.55);x.quadraticCurveTo(r*1.15,0,r*.6,r*.55);x.quadraticCurveTo(-r*.4,r*.95,-r*3,0);x.fill();x.strokeStyle='rgba(255,240,190,.8)';x.lineWidth=2;for(let k=0;k<2;k++){const b=t*16+k*PI;x.beginPath();x.ellipse(-r*.2,0,r*.35,r*(.8+.2*sin(b)),0,0,TAU);x.stroke();}x.restore();H.addLight(q.x,q.y,130);break;}}};
 S.drawDrop=(px,py,f,t)=>{const n=S.sector;x.save();x.translate(px,py);x.strokeStyle='rgba(255,220,180,.35)';x.lineWidth=6;x.beginPath();x.moveTo(0,-14);x.lineTo(0,-64);x.stroke();if(n===2){x.drawImage(H.glow.orange,-26,-34,52,52);}
  if(n===3){x.rotate(sin(t*8+px)*.4);x.fillStyle=['#ff7ad0','#5ad8e8','#ffe07a'][floor(abs(px))%3];x.strokeStyle=OL;x.lineWidth=1.6;x.beginPath();x.moveTo(0,-34);x.lineTo(10,-14);x.lineTo(2,2);x.lineTo(-9,-12);x.closePath();x.fill();x.stroke();}
  else if(n===4){x.rotate(t*5+px);x.fillStyle='#e8ecec';x.strokeStyle=OL;x.lineWidth=1.6;x.fillRect(-14,-14,28,28);x.strokeRect(-14,-14,28,28);x.fillStyle='#b8c0c4';for(let i=0;i<5;i++)x.fillRect(-9+i*5,-6+(i*7)%13,2,2);}
  else ball(x,0,-12,12,13,n===2?'#4a2a22':n===5?'#c86aa8':n===1?'#8a949c':'#a87850');x.restore();};
 // ---------- missions ----------
 let M=null,mCount=0,doneCount=0;const T={};const ORDER=['blips','hold','wires','carry','code','dial'],COL4=['#ff5a4a','#5ad8ff','#ffd23a','#7aff6a'];
 S.missions=()=>doneCount;
 function newMission(){const L=P.filter(p=>!p.down),c=L[0]||P[0],a=rnd()*TAU,R=330+rnd()*130;begin({kind:ORDER[mCount%ORDER.length],x:round(c.x+cos(a)*R),y:round(c.y+sin(a)*R),seed:floor(rnd()*1e6),time:H.D>1000?70:45});if(H.net)H.send({m:M.src});}
 function begin(m){mCount++;const r=(n=>()=>{n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return((n^n>>>14)>>>0)/4294967296;})(m.seed+1);M={src:m,...m,left:m.time,prog:0,cells:[],r};for(const k in T)delete T[k];H.clearSpot(m.x,m.y,78);
  if(m.kind==='carry')for(let i=0;i<4;i++){const a=r()*TAU+i*TAU/4,R=120+r()*90;M.cells.push({x:m.x+cos(a)*R,y:m.y+sin(a)*R,got:0});}
  const q=D.MISSIONS[m.kind];H.showBanner(q.name,q.text,'#8af0ff',2.8);play('sonar');}
 const task=i=>{if(T[i])return T[i];const r=M.r,k=M.kind,t={n:0,bad:0,flash:0};if(k==='wires')t.seq=Array.from({length:6},()=>floor(r()*4));if(k==='code')t.code=Array.from({length:4},()=>1+floor(r()*9)),t.typed=[];if(k==='blips')t.b=Array.from({length:6},()=>({a:r()*TAU,d:.25+r()*.65,hit:0}));if(k==='dial')t.g=r()*TAU;return T[i]=t;};
 const myPlayers=()=>H.net?[P[H.me]]:P;
 function stepMission(dt){if(!M)return;M.left-=dt;if(M.left<=0&&H.host){H.toast('Too slow. The '+D.MISSIONS[M.kind].name.toLowerCase()+' job is off.','#ffb0a0');play('lose',{v:.4});if(H.net)H.send({mx:1});M=null;return;}
  const inside=P.filter(p=>!p.down&&hypot(p.x-M.x,(p.y-M.y)*1.15)<74);M.inside=inside.length;for(const t of Object.values(T))t.flash=max(0,t.flash-dt);
  if(M.kind==='hold'){if(H.host){M.prog=clamp(M.prog+(inside.length?dt/(13/(1+(inside.length-1)*.6)):-dt/40),0,1);if(M.prog>=1)done(inside[0]?.i||0);}else if(inside.length)M.prog=min(.99,M.prog+dt/13);}
  else if(M.kind==='carry'){for(const p of myPlayers())if(!p.down)M.cells.forEach((c,i)=>{if(!c.got&&hypot(p.x-c.x,p.y-c.y)<34){c.got=1;play('coin');H.text(p.x,p.y-50,`${M.cells.filter(q=>q.got).length} / 4`,'#8af0ff',14,1);if(H.net)H.send({mc:i});cells(p.i);}});}}
 const cells=i=>{if(M&&M.cells.length&&M.cells.every(c=>c.got))finish(i);};
 const finish=i=>{if(H.host)done(i);else H.send({md:i});};   // the other phone reports, player 1's phone pays out
 function done(i){if(!M)return;const q=D.MISSIONS[M.kind],mx=M.x,my=M.y,rw=D.REWARDS[doneCount%D.REWARDS.length];doneCount++;M=null;S.goalMission=null;play('win');H.score(i,25);if(H.net)H.send({mw:[i,mx,my,rw]});pay(i,mx,my,rw,q.name);}
 function pay(i,mx,my,rw,name){H.showBanner('JOB DONE',{chest:'A chest and a pile of data.',sentries:'Three turrets are on your side now.',airstrike:'Air support is overhead.',heal:'Everybody patched up.'}[rw],'#7dff9a',2.6);void name;
  if(H.host){H.dropK('chest',mx,my-10,rw==='chest'?1:0);for(let k=0;k<8;k++)H.dropGem(mx+(rnd()-.5)*70,my+(rnd()-.5)*50,5+floor(H.curM)*2);if(rw==='sentries')for(let k=0;k<3;k++){const a=k*TAU/3;sentryAt(mx+cos(a)*60,my+sin(a)*46,i,{range:300,dur:26,dmg:9+H.curM*2,rate:.16,pierce:1},null);}if(rw==='airstrike')H.airstrike(i);}
  if(rw==='heal')for(const p of P)if(!p.down)p.hp=p.maxHp;}
 // the job panel at the bottom of the screen (taps on it never move your marine)
 let rects=[],box0=null,active=-1;
 const panelFor=()=>{if(!M||H.state!=='play'||H.modal||M.kind==='hold'||M.kind==='carry')return -1;for(const p of myPlayers())if(!p.down&&hypot(p.x-M.x,(p.y-M.y)*1.15)<74)return p.i;return -1;};
 function drawPanel(t){active=panelFor();rects=[];box0=null;if(active<0)return;const u=H.ui,W=H.W,HH=H.H,w=min(W-24,330*u),h=150*u,X=W/2-w/2,Y=HH-h-34*u,k=M.kind,tk=task(active);box0={x:X,y:Y,w,h};
  x.fillStyle='rgba(6,14,18,.93)';H.panel(X,Y,w,h,14,'rgba(6,14,18,.93)',tk.flash>0?(tk.ok?'#7dff9a':'#ff5a4a'):'#8af0ff',3);H.txt(D.MISSIONS[k].name,X+w/2,Y+15*u,round(13*u),'#8af0ff','center');
  const cy=Y+86*u;
  if(k==='wires'){for(let i=0;i<4;i++){const cx=X+w*(i+.5)/4,on=tk.seq[tk.n]===i,r=26*u;x.fillStyle=on?COL4[i]:sh(COL4[i],-.62);x.beginPath();x.arc(cx,cy-4*u,r*(on?1+.08*sin(t*10):.9),0,TAU);x.fill();x.lineWidth=3;x.strokeStyle=on?'#fff':'#14181c';x.stroke();rects.push({x:cx-r*1.3,y:cy-r*1.4,w:r*2.6,h:r*2.8,v:i});}H.txt(`${tk.n} / ${tk.seq.length}`,X+w/2,Y+h-14*u,round(12*u),'#fff','center');}
  else if(k==='dial'){const R=46*u,cx=X+w/2,a=t*3.1;x.lineWidth=13*u;x.strokeStyle='#22303a';x.beginPath();x.arc(cx,cy,R,0,TAU);x.stroke();x.strokeStyle='#5aff8a';x.beginPath();x.arc(cx,cy,R,tk.g-.42,tk.g+.42);x.stroke();x.strokeStyle='#fff';x.lineWidth=4*u;x.beginPath();x.moveTo(cx+cos(a)*R*.45,cy+sin(a)*R*.45);x.lineTo(cx+cos(a)*R*1.18,cy+sin(a)*R*1.18);x.stroke();for(let i=0;i<3;i++){x.fillStyle=i<tk.n?'#5aff8a':'#33434d';x.beginPath();x.arc(X+w-26*u,cy-22*u+i*22*u,7*u,0,TAU);x.fill();}H.txt('TAP',cx,cy,round(15*u),'#fff','center');rects.push({x:X,y:Y,w,h,v:'dial',a});}
  else if(k==='blips'){const R=54*u,cx=X+w/2;x.fillStyle='#0a2a1c';x.beginPath();x.arc(cx,cy+2*u,R,0,TAU);x.fill();x.strokeStyle='#2a7a4a';x.lineWidth=1.6;for(const q of [.4,.7,1]){x.beginPath();x.arc(cx,cy+2*u,R*q,0,TAU);x.stroke();}x.strokeStyle='#5aff8a';x.beginPath();x.moveTo(cx,cy+2*u);x.lineTo(cx+cos(t*3)*R,cy+2*u+sin(t*3)*R);x.stroke();tk.b.forEach((b,i)=>{if(b.hit)return;const bx=cx+cos(b.a+sin(t+i)*.2)*b.d*R*1.55,by=cy+2*u+sin(b.a+sin(t+i)*.2)*b.d*R*.92;x.fillStyle=(t*4+i|0)%2?'#c8ffb0':'#5aff8a';x.beginPath();x.arc(bx,by,9*u,0,TAU);x.fill();rects.push({x:bx-22*u,y:by-22*u,w:44*u,h:44*u,v:i});});}
  else{H.panel(X+12*u,Y+34*u,w*.3,44*u,4,'#f4ecc0','#8a7a3a',2);H.txt(tk.code.join(' '),X+12*u+w*.15,Y+57*u,round(17*u),'#2a2418','center');H.txt([0,1,2,3].map(i=>tk.typed[i]??'_').join(' '),X+12*u+w*.15,Y+104*u,round(20*u),'#5aff8a','center');const gx=X+w*.38,gw=(w*.62-12*u)/5,gh=48*u;for(let i=0;i<9;i++){const bx=gx+(i%5)*gw,by=Y+32*u+floor(i/5)*(gh+6*u);H.panel(bx+2,by,gw-4,gh,7,'#22343e','#8af0ff',1.6);H.txt(String(i+1),bx+gw/2,by+gh/2,round(18*u),'#fff','center');rects.push({x:bx,y:by,w:gw,h:gh+4*u,v:i+1});}}}
 function press(v,a){const tk=task(active),k=M.kind;let ok=true,win=false;
  if(k==='wires'){ok=v===tk.seq[tk.n];if(ok)win=++tk.n>=tk.seq.length;}
  else if(k==='dial'){ok=abs(wrapA(a-tk.g))<.5;if(ok){tk.n++;tk.g=(tk.g+1.6+rnd()*3)%TAU;win=tk.n>=3;}}
  else if(k==='blips'){tk.b[v].hit=1;win=tk.b.every(b=>b.hit);}
  else if(k==='code'){tk.typed.push(v);const n=tk.typed.length;ok=tk.typed[n-1]===tk.code[n-1];if(!ok)tk.typed=[];win=ok&&n>=4;}
  tk.ok=ok;tk.flash=.22;play(ok?'coin':'buzz',{v:.6});if(win)finish(active);}
 S.tap=p=>{if(!box0||active<0||!M)return false;if(p.x<box0.x||p.x>box0.x+box0.w||p.y<box0.y||p.y>box0.y+box0.h)return false;let best=null,bd=1e9;for(const r of rects){const cx=r.x+r.w/2,cy=r.y+r.h/2;if(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h){const d=hypot(p.x-cx,p.y-cy);if(d<bd){bd=d;best=r;}}}if(best)press(best.v,best.a);return true;};
 S.key=k=>{if(!M||active<0)return false;if(M.kind==='code'&&k>='1'&&k<='9'){press(+k);return true;}if(M.kind==='wires'&&k>='1'&&k<='4'){press(+k-1);return true;}if(M.kind==='dial'&&(k===' '||k==='Enter')){press('dial',(performance.now()/1000)*3.1);return true;}return false;};
 S.drawUnder=t=>{if(M){const f=.5+.5*sin(t*5),q=M.inside;x.save();x.translate(M.x,M.y);x.fillStyle=q?'rgba(120,255,170,.16)':'rgba(110,230,255,.13)';x.strokeStyle=q?'#7dff9a':`rgba(140,240,255,${.55+.4*f})`;x.lineWidth=4;x.setLineDash([16,10]);x.lineDashOffset=-t*30;x.beginPath();x.ellipse(0,0,74,64,0,0,TAU);x.fill();x.stroke();x.setLineDash([]);if(M.kind==='hold'){x.strokeStyle='#7dff9a';x.lineWidth=9;x.beginPath();x.ellipse(0,0,64,55,0,-PI/2,-PI/2+TAU*M.prog);x.stroke();}
   x.restore();H.addLight(M.x,M.y,230);const ic=H.iconG[D.MISSIONS[M.kind].icon];if(M.kind!=='hold'){box(x,M.x-17,M.y-40,34,40,4,'#4a5a66',2);x.fillStyle='#0c2a34';x.fillRect(M.x-13,M.y-36,26,20);if(ic)x.drawImage(ic,M.x-10,M.y-36,20,20);for(let i=0;i<3;i++){x.fillStyle=(t*3+i|0)%3?'#22303a':'#7dff9a';x.fillRect(M.x-12+i*9,M.y-12,6,5);}}
   for(const c of M.cells)if(!c.got){const b=sin(t*4+c.x)*3;x.drawImage(H.glow.white,c.x-28,c.y-34+b,56,56);x.drawImage(H.iconG.battery,c.x-17,c.y-24+b,34,34);}}
  if(SH&&SH.t>2){const f=.5+.5*sin(t*6);x.fillStyle='rgba(120,255,170,.14)';x.strokeStyle=`rgba(140,255,170,${.5+.5*f})`;x.lineWidth=5;x.beginPath();x.ellipse(SH.x,SH.y+26,112,62,0,0,TAU);x.fill();x.stroke();H.addLight(SH.x,SH.y,320);}};
 // ---------- the dropship ----------
 let SH=null;
 function startShip(at){if(SH)return;if(at){SH={x:at[0],y:at[1],t:0,near:0};}else{if(!H.host)return;const L=P.filter(p=>!p.down),c=L[0]||P[0],a=rnd()*TAU,R=H.D>500?430:300;SH={x:round(c.x+cos(a)*R),y:round(c.y+sin(a)*R),t:0,near:0};if(H.net)H.send({ship:[SH.x,SH.y]});}
  H.clearSpot(SH.x,SH.y,150);H.showBanner('THE DROPSHIP IS HERE','Get in the green circle. All of you.','#7dff9a',3.4);play('alarm');M=null;S.goalMission=null;}
 S.inShip=()=>!!SH&&SH.t>6&&P.filter(p=>!p.down).some(p=>hypot(p.x-SH.x,(p.y-SH.y-26)*1.7)<112);
 function stepShip(dt){if(!SH)return;SH.t+=dt;if(SH.t>5&&SH.t-dt<=5){play('land');H.addShake(8);H.fx(0,SH.x,SH.y,150,.5,'#ffe0b0');}if(!H.host||H.state!=='play')return;const up=P.filter(p=>!p.down),all=SH.t>6&&up.length&&up.every(p=>hypot(p.x-SH.x,(p.y-SH.y-26)*1.7)<112);SH.near=all?SH.near+dt:0;if(SH.near>1.2)H.beginEnd('evac');}
 let late=0;S.timeUp=dt=>{if(S.inShip()){H.beginEnd('evac');return;}if(!SH)startShip();if(late===0)H.showBanner('LAST CALL','The engines are running. Move!','#ff5a4a',3);late+=dt;if(late>22)H.beginEnd('missed');};
 function drawShipNow(t){if(!SH)return;const a=shipArt(),up=H.state==='ending'&&H.endKind==='evac'?H.endT:0,h=SH.t<5?(1-SH.t/5)**2*900:up>.5?(up-.5)**2*260:0,Y=SH.y-h;x.globalAlpha=clamp(1-h/900,0,1)*.5;x.fillStyle='#000';x.beginPath();x.ellipse(SH.x,SH.y+4,130,30,0,0,TAU);x.fill();x.globalAlpha=1;if(h>4)for(const o of [-122,122])x.drawImage(H.glow.orange,SH.x+o-40,Y-60,80,130);x.drawImage(a.img,SH.x-a.w/2,Y-a.h+20,a.w,a.h);}
 S.hidePlayers=()=>H.state==='ending'&&H.endKind==='evac';
 S.arrows=mk=>{if(M){mk(M.x,M.y,'#8af0ff');}if(SH)mk(SH.x,SH.y,'#7dff9a');};
 S.goal=p=>{if(SH&&SH.t>3)return {x:SH.x,y:SH.y+26};if(M){if(M.kind==='carry'){const c=M.cells.filter(q=>!q.got).sort((a,b)=>hypot(a.x-p.x,a.y-p.y)-hypot(b.x-p.x,b.y-p.y))[0];return c||null;}return M;}return null;};
 let botT=0;S.botTask=dt=>{botT-=dt;if(botT>0||active<0||!M)return;botT=.5;const tk=task(active),k=M.kind;if(k==='wires')press(tk.seq[tk.n]);else if(k==='code')press(tk.code[tk.typed.length]);else if(k==='blips')press(tk.b.findIndex(b=>!b.hit));else if(k==='dial')press('dial',tk.g);};
 // ---------- HUD ----------
 S.hud=t=>{const u=H.ui,W=H.W;if(M){const q=D.MISSIONS[M.kind],y=H.H-(active>=0?200:58)*u,l=Math.ceil(M.left);x.globalAlpha=.92;const tx=`${q.name} · ${q.text}`,w=min(W-20,(tx.length*5.9+58)*u);H.panel(W/2-w/2,y-11*u,w,22*u,11*u,'rgba(6,20,26,.85)',l<12?'#ff5a4a':'#8af0ff',1.6);H.txt(tx,W/2-14*u,y,round(10.5*u),'#d8f8ff','center',false,'normal');H.txt(l+'s',W/2+w/2-10*u,y,round(11*u),l<12?'#ff8a7a':'#fff','right');x.globalAlpha=1;}
  if(SH&&H.state==='play'){const l=Math.ceil(H.D-H.clock),y=H.H-60*u;const tx=late>0?`LAST CALL · ${Math.ceil(22-late)}s`:`DROPSHIP LEAVES IN ${l}s`,w=210*u;H.panel(W/2-w/2,y-13*u,w,26*u,13*u,'rgba(6,26,14,.9)',l<12?'#ff5a4a':'#7dff9a',2);H.txt(tx,W/2,y,round(13*u),'#fff','center');}
  drawPanel(t);};
 S.hudBar=(bx,by,bw,bh)=>{for(let i=1;i<6;i++){x.fillStyle='rgba(10,14,20,.9)';x.fillRect(bx+bw*i/6-1,by-2,2,bh+4);}};
 S.sub=()=>`${S.sector+1}/6 ${theme.name}`;
 // ---------- choosing a marine ----------
 S.classCards=()=>D.CLASS_IDS.map(id=>{const c=D.CLASSES[id];return {k:'class',id,title:c.name,sub:c.perk,text:c.text,icon:H.iconUI[c.w],col:'#8af0ff'};});
 S.pickClass=(p,id)=>{p.cls=id;p.st=D.calcStats(p.passives,id);p.maxHp=round(100*p.st.maxHp);p.hp=p.maxHp;p.revLeft=p.st.revive;p.sh=p.st.shield;H.giveWeapon(p,D.CLASSES[id].w);play('reload');};
 S.drawClass=(m,t,cardRects)=>{const W=H.W,HH=H.H,u=H.ui,n=m.cards.length,wide=W>=HH*1.15,cols=wide?4:2,rows=Math.ceil(n/cols),top=round(60*u),gap=8,cw=min((W-20-gap*(cols-1))/cols,250*u),ch=min((HH-top-26*u-gap*(rows-1))/rows,wide?200*u:170*u),ox=W/2-(cw*cols+gap*(cols-1))/2,oy=top+max(0,(HH-top-26*u-(ch*rows+gap*(rows-1)))/2);cardRects.length=0;
  m.cards.forEach((c,i)=>{const X=ox+(i%cols)*(cw+gap),Y=oy+floor(i/cols)*(ch+gap),sel=i===m.sel;cardRects.push({x:X,y:Y,w:cw,h:ch});const g=x.createLinearGradient(0,Y,0,Y+ch);g.addColorStop(0,'#2c3a48');g.addColorStop(1,'#10161e');H.panel(X,Y,cw,ch,12,g,sel?'#ffd23a':'#5a7080',sel?4:2);
   const b=body(c.id),k=min(ch*.0115,cw*.0062),bx=X+cw*.22,by=Y+ch*.93;x.save();x.beginPath();x.rect(X,Y,cw,ch);x.clip();if(b.pic){const r=HS.frameRect({img:b.img,def:b.def,k:b.k},'idle',floor(t*5));x.drawImage(b.img,r.sx,r.sy,r.sw,r.sh,bx-56*k,by-124*k,112*k,128*k);}else x.drawImage(b.img,floor(t*5)%4*112*b.S,0,112*b.S,128*b.S,bx-56*k,by-124*k,112*k,128*k);x.restore();
   H.face(m.pi,bx+1.6*k,by-47*k-8*k,38*k);const tx=X+cw*.42,tw=cw*.56,is=min(26*u,ch*.24);x.drawImage(H.iconUI[D.CLASSES[c.id].w],X+cw-is-6,Y+ch-is-6,is,is);
   H.txt(c.title,tx,Y+ch*.2,round(min(15*u,cw/13)),'#fff','left',true);H.txt(c.sub,tx,Y+ch*.37,round(min(11*u,cw/17)),'#8af0ff','left');H.wrap(c.text,round(min(10.5*u,cw/18)),tw).slice(0,4).forEach((l,j)=>H.txt(l,tx,Y+ch*.53+j*round(min(12.5*u,ch*.115)),round(min(10.5*u,cw/18)),'#c8d4de','left',false,'normal'));});};
 // ---------- online ----------
 S.onNet=e=>{if(e.sec!=null&&!H.host)enter(e.sec);if(e.m&&!H.host)begin(e.m);if(e.mx&&!H.host){H.toast('Too slow. The job is off.','#ffb0a0');M=null;}if(e.mc!=null&&M?.cells[e.mc]){M.cells[e.mc].got=1;if(H.host)cells(H.them);}if(e.md!=null&&H.host)done(e.md);if(e.mw&&!H.host){doneCount++;M=null;play('win');pay(...e.mw);}if(e.ship&&!H.host)startShip(e.ship);};
 S.snap=()=>M&&M.kind==='hold'?+M.prog.toFixed(2):0;S.unsnap=v=>{if(M&&M.kind==='hold')M.prog=v;};
 S.stop=()=>music(-1);S.debug={get M(){return M;},get SH(){return SH;},newMission,startShip,enter,get T(){return T;},press,get active(){return active;}};
 return S;}
Object.assign(exports,{makeSpace});
