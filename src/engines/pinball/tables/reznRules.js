// REZN rules. Shots: the CYCLE ramp (left, winds round itself, home to the left inlane), THE SAX (right: into the bell, out of the
// mouthpiece into the pool), the UNDERTOW orbit (left), THE DESCENT (R-E-Z-N, four drops one behind the other, then the MONOLITH) and the
// drifting MOON (from the pops or the plunge).
// Ladder: every hit turns the moon one phase; on the eighth it is FULL: it swallows the ball, pays, and pulls up HIGH TIDE: 20 seconds
// under water (the ball is light and slow, pops and the moon pay triple, ball save on). R-E-Z-N opens the MONOLITH, which keeps a ball;
// two of them the first time, three after that, start BURDEN MULTIBALL (cycle + sax jackpots, the super at the monolith). Ramps and saxes
// light the TEMPLE: six records, six timed modes; play all six → CYCLES IN THE INFINITE DREAM is lit too as the wizard: THE INFINITE DREAM
// (4 balls, everything lit, the tide coming and going). GTR-BASS-DRUM-SAX: bonus X + kickback, every second time an extra ball.
// Skill shot: hit the moon before 7 seconds are up; the sax is the super skill shot.
const fmt=n=>Math.round(n).toLocaleString('en-US');
const BAND=['bGtr','bBass','bDrum','bSax'],BAND_NAME=['GUITAR','BASS','DRUMS','SAX'];
const SHOTS=['cycle','sax','orbit','mono','moon'];
const SHOT_NAME={cycle:'THE CYCLE',sax:'THE SAX',orbit:'UNDERTOW',mono:'THE MONOLITH',moon:'THE MOON'};
function shotOf(m,e){
 if(e.type==='junction'&&e.id==='cycle')return 'cycle';
 if(e.type==='hole')return e.id==='bell'?'sax':e.id==='monolith'?'mono':e.id==='temple'?'saucer':null;
 if(e.type==='trigger')return e.id==='orbit'&&e.dir<0?'orbit':null;
 if(e.type==='toy'||e.type==='magnet')return 'moon';
 if(e.type==='standup')return 'band';if(e.type==='spin')return 'spin';if(e.type==='bumper')return 'pop';if(e.type==='drop')return 'drop';
 if(e.type==='sling'||e.type==='rollover')return 'switch';
 return null;}
const ORDER=['orbit','cycle','mono','sax'];
function pick(m,not){const L=['cycle','sax','orbit','drop'].filter(s=>s!==not);return L[Math.floor(m.w.random()*L.length)];}
// Six records, in the order they came out. hit() returns points for a shot (0 = not part of this mode).
const ALBUMS=[
 {id:'burn',name:'LET IT BURN',short:'LET IT BURN',hint:'EVERY SHOT FEEDS THE FIRE',time:14,goal:6,anim:'fire',
  start(a){a.lit=['cycle','sax','orbit'];},hit(m,a,s){if(['cycle','sax','orbit','mono','moon'].includes(s)){a.count++;a.t=Math.min(18,a.t+7);return 200000+70000*a.count;}if(s==='pop'||s==='drop'){a.t=Math.min(18,a.t+.6);return 12000;}return 0;}},
 {id:'black',name:'CALM BLACK WATER',short:'BLACK WATER',hint:'UNDER WATER: THE BALL FLOATS',time:32,goal:26,anim:'wave',water:true,
  start(a,m){a.lit=['orbit','moon'];m.ballSave(20);},hit(m,a,s){if(['pop','switch','drop','spin','band'].includes(s)){a.count++;return 26000;}if(SHOTS.includes(s)){a.count+=4;return 160000;}return 0;}},
 {id:'chaotic',name:'CHAOTIC DIVINE',short:'CHAOTIC DIVINE',hint:'THE LIT SHOT WILL NOT SIT STILL',time:34,goal:4,anim:'eye',
  start(a,m){a.lit=[pick(m)];a.move=4;},tick(a,m,dt){a.move-=dt;if(a.move<=0){a.move=4;a.lit=[pick(m,a.lit[0])];}},
  hit(m,a,s){if(!a.lit.includes(s))return 0;a.count++;a.lit=[pick(m,s)];a.move=4;return 350000+60000*a.count;}},
 {id:'solace',name:'SOLACE',short:'SOLACE',hint:'IT GROWS WHILE YOU WAIT. TAKE IT AT THE SAX',time:28,goal:1,anim:'temple',
  start(a){a.lit=['sax'];a.value=500000;},tick(a,m,dt){a.value=Math.min(3500000,a.value+120000*dt);},hit(m,a,s){if(s!=='sax')return 0;a.count++;return a.value;}},
 {id:'burdenLp',name:'BURDEN',short:'BURDEN',hint:'THE BALL IS HEAVY. LIFT IT ANYWAY',time:36,goal:4,anim:'burden',heavy:true,
  start(a){a.lit=['cycle','sax','orbit'];},hit(m,a,s){if(!['cycle','sax','orbit','mono'].includes(s))return 0;a.count++;return 420000+80000*a.count;}},
 {id:'cycles',name:'CYCLES IN THE INFINITE DREAM',short:'CYCLES',hint:'ROUND AND ROUND: ORBIT, CYCLE, DROP, SAX',time:45,goal:6,anim:'cycle',
  start(a){a.at=0;a.lit=['orbit'];},hit(m,a,s){const want=['orbit','cycle','drop','sax'][a.at];if(s!==want&&!(want==='drop'&&s==='mono'))return 0;a.at=(a.at+1)%4;a.count++;a.lit=[['orbit','cycle','drop','sax'][a.at]];return 300000+90000*a.count;}},
];
const rules={
 balls:3,replay:{easy:2000000,normal:4500000,hard:9000000},ATTRACTIONS:ALBUMS,
 howTo:'Hit the drifting MOON eight times for HIGH TIDE, drop R-E-Z-N one behind the other and feed the MONOLITH for BURDEN MULTIBALL, blow THE SAX.',
 newPlayer:()=>({phase:0,fulls:0,band:[0,0,0,0],bandDone:0,locks:0,need:2,kickback:true,bonusX:1,extraLit:false,extraGiven:false,rampsToAlbum:3,albumLit:true,albums:[0,0,0,0,0,0],albumNext:0,wizardLit:false,wizards:0,skill:1,mystery:0,jackpot:750000,dropped:[0,0,0,0]}),
 startBall(m){const p=m.p;Object.assign(m.ball,{skillT:0,attr:null,tide:0,combo:0});m.ballSave(10);m.w.parts.kickback.lit=p.kickback;
  m.def.drops.rezn.forEach((id,i)=>{m.w.parts[id].down=!!p.dropped[i];});rules.moonUp(m);rules.weather(m,0,1);
  m.say(['SKILL SHOT','HIT THE MOON'],2.4,{anim:'skill'});},
 moonUp(m){const w=m.w;w.parts.moon.down=false;w.parts.moonPull.on=false;w.parts.moonPull.grab=false;w.parts.phase.on=false;m.ball.fullT=0;},
 event(m,e){const p=m.p,b=m.ball,shot=shotOf(m,e);
  if(shot&&b.attr)rules.albumShot(m,shot,e);
  if(shot&&m.mode==='dream')rules.wizardShot(m,shot);
  if(shot&&m.mode==='burden')rules.burdenShot(m,shot);
  switch(e.type){
   case 'plunge':if(m.inPlay<.2)b.skillT=7;break;
   case 'bumper':m.score(b.tide>0?9390:3130);m.bonus(1);if(m.mode==='burden')p.jackpot=Math.min(3000000,p.jackpot+25000);break;
   case 'sling':m.score(110);break;
   case 'spin':m.score(1500);break;
   case 'rollover':if(e.id==='inL'||e.id==='inR'){m.score(5000);m.bonus(1);}else m.score(5000);break;
   case 'kickback':m.score(5000);p.kickback=false;m.say(['KICKBACK!'],1.2,{anim:'save'});m.sfx('kick');break;
   case 'outlane':m.score(5000);break;
   case 'toy':if(e.id==='moon')rules.moon(m);break;
   case 'magnet':rules.fullMoon(m,e);break;
   case 'drop':{const i=e.index??m.def.drops.rezn.indexOf(e.id);p.dropped[i]=1;m.score(15000+10000*i);m.bonus(1);m.sfx('ramp');
     if(p.dropped.every(Boolean)){m.score(50000);if(!b.attr&&!m.mode)m.say(['R-E-Z-N','THE MONOLITH IS OPEN'],2,{anim:'descend'});m.sfx('award');}
     else if(!b.attr&&!m.mode)m.say(['THE DESCENT',[...'REZN'].map((c,j)=>p.dropped[j]?c:'-').join(' ')],1.1,{anim:'descend'});}break;
   case 'standup':rules.bandHit(m,e.id);break;
   case 'trigger':if(shot==='orbit'){b.orbitN=m.t-(b.orbitT??-9)<6?(b.orbitN||1)+1:1;b.orbitT=m.t;const v=40000*b.orbitN;m.score(v);m.bonus(2);m.sfx('ramp');if(!b.attr&&!m.mode)m.say(['THE UNDERTOW',b.orbitN>1?`x${b.orbitN}  ${fmt(v)}`:fmt(v)],1.2,{anim:'wave'});}else m.score(2000);break;
   case 'railEnter':m.sfx('ramp');break;
   case 'junction':if(e.id==='cycle')rules.ramp(m);break;
   case 'rail':if(e.id==='horn'){m.sfx('award');if(!b.attr&&!m.mode)m.say(['OUT OF THE MOUTHPIECE','INTO THE POOL'],1.3,{anim:'sax'});}break;
   case 'hole':
    if(e.id==='bell'){m.score(25000);m.sfx('kick');if(b.skillT>0)rules.skill(m,'sax');rules.lightAlbum(m);if(!b.attr&&!m.mode)m.say(['THE SAX','BREATHES IN'],1.2,{anim:'sax'});}
    if(e.id==='monolith')rules.monolith(m,e);
    if(e.id==='temple'){m.score(25000);
     if(p.extraLit){p.extraLit=false;p.extraGiven=true;m.extraBall();}
     else if(p.wizardLit&&!m.mode&&!b.attr){p.wizardLit=false;rules.startWizard(m);e.ball.hold.t=3;}
     else if(p.albumLit&&!b.attr&&!m.mode){p.albumLit=false;rules.startAlbum(m);e.ball.hold.t=3;}
     else{const A=[['500,000',()=>m.score(500000)],['KICKBACK LIT',()=>{p.kickback=m.w.parts.kickback.lit=true;}],['TWO MOON PHASES',()=>{if(!m.w.parts.phase.on)p.phase=Math.min(7,p.phase+2);}],['BONUS X UP',()=>{p.bonusX=Math.min(6,p.bonusX+1);}],['BALL SAVE',()=>m.ballSave(15)],['THE TIDE COMES IN',()=>rules.highTide(m,14)],['OPEN THE DESCENT',()=>{p.dropped=[1,1,1,1];m.def.drops.rezn.forEach(id=>{m.w.parts[id].down=true;});}]];
      const a=A[(p.mystery++*3+p.fulls)%A.length];a[1]();m.say(['THE TEMPLE',a[0]],2,{anim:'temple'});m.sfx('award');e.ball.hold.t=1.8;}}
    break;}},
 skill(m,which){const p=m.p,b=m.ball;b.skillT=0;const v=(which==='sax'?1000000:500000)*p.skill;p.skill++;m.score(v);m.say([which==='sax'?'SUPER SKILL SHOT':'SKILL SHOT',fmt(v)],2.4,{flash:true,anim:'jackpot'});m.sfx(which==='sax'?'super':'skill');},
 // ---- the moon
 moon(m){const p=m.p,b=m.ball;if(b.skillT>0)rules.skill(m,'moon');const v=(20000+5000*p.phase)*(b.tide>0?3:1);m.score(v);m.bonus(1);if(m.w.parts.phase.on)return;
  p.phase++;if(p.phase>=8){p.phase=8;m.w.parts.phase.on=true;m.w.parts.moon.down=true;m.w.parts.moonPull.on=true;m.w.parts.moonPull.grab=true;m.ball.fullT=22;m.say(['THE MOON IS FULL','LET IT TAKE THE BALL'],2.4,{flash:true,anim:'moon'});m.sfx('siren');return;}
  if(!b.attr&&!m.mode)m.say([['NEW MOON','CRESCENT','HALF MOON','GIBBOUS'][p.phase>>1],`${8-p.phase} TO GO  ${fmt(v)}`],1.1,{anim:'moon'});},
 fullMoon(m,e){const p=m.p;p.fulls++;p.phase=0;const v=500000+250000*(p.fulls-1);m.score(v);m.say(['FULL MOON',fmt(v)],2.6,{flash:true,anim:'full',mode:true});m.sfx('super');if(p.fulls%2===0&&!p.extraGiven&&!p.extraLit){p.extraLit=true;m.later(2.6,()=>m.say(['EXTRA BALL IS LIT','AT THE TEMPLE'],2,{anim:'temple'}));}
  m.w.parts.moonPull.on=false;m.w.parts.moonPull.grab=false;m.ball.fullT=0;m.later(3.2,()=>rules.moonUp(m));rules.highTide(m,20);void e;},
 highTide(m,sec){m.ball.tide=Math.max(m.ball.tide,sec);m.ballSave(Math.min(12,sec));m.say(['HIGH TIDE','POPS AND MOON x3'],2.2,{anim:'tide'});m.sfx('multiball');},
 // how the ball feels: water (0..1) and weight; both ease in and out
 weather(m,water,heavy){const w=m.w;m.ball.wat=water;w.parts.water.angle=water;w.gk=(1-.44*water)*heavy;w.drag=.6*water;},
 ramp(m){const b=m.ball;b.combo=m.t-(b.lastRampT??-9)<4.5?b.combo+1:0;b.lastRampT=m.t;const v=50000*(1+b.combo);m.score(v);m.bonus(3);rules.lightAlbum(m);if(!b.attr&&!m.mode)m.say(['THE CYCLE',b.combo?`COMBO x${b.combo+1} ${fmt(v)}`:fmt(v)],1.3,{anim:'cycle'});},
 lightAlbum(m){const p=m.p,b=m.ball;if(!p.albumLit&&!b.attr&&!p.wizardLit&&m.mode!=='dream'&&--p.rampsToAlbum<=0){p.rampsToAlbum=3;p.albumLit=true;m.later(1.4,()=>m.say(['A RECORD IS LIT','AT THE TEMPLE'],1.8,{anim:'temple'}));}},
 bandHit(m,id){const p=m.p,i=BAND.indexOf(id);if(i<0)return;m.score(10000);m.bonus(1);if(p.band[i])return;p.band[i]=1;
  if(p.band.every(Boolean)){p.band.fill(0);p.bandDone++;if(p.bonusX<6)p.bonusX++;p.kickback=m.w.parts.kickback.lit=true;m.score(75000);m.say(['THE WHOLE BAND',`BONUS ${p.bonusX}X · KICKBACK LIT`],2,{anim:'band'});m.sfx('award');if(p.bandDone===2&&!p.extraGiven)p.extraLit=true;}
  else if(!m.ball.attr&&!m.mode)m.say([BAND_NAME[i],BAND.map((_,j)=>p.band[j]?BAND_NAME[j][0]:'-').join(' ')],1.1,{anim:'band'});},
 // ---- THE DESCENT and its monolith
 monolith(m,e){const p=m.p,b=m.ball;m.score(50000);m.sfx('kick');const again=()=>{p.dropped=[0,0,0,0];m.later(1.5,()=>m.resetBank('rezn'));};
  if(m.mode==='burden'&&b.superLit){b.superLit=false;const v=p.jackpot*3;m.score(v);m.say(['SUPER JACKPOT',fmt(v)],3,{flash:true,anim:'jackpot'});m.sfx('super');b.jackC=b.jackS=true;return;}
  if(m.mode||b.attr){if(!m.mode)again();return;}
  p.locks++;m.score(100000);if(p.locks>=p.need){p.locks=0;p.need=3;rules.startBurden(m);e.ball.hold.t=2.6;return;}
  const left=p.need-p.locks;m.say([`BURDEN ${p.locks} OF ${p.need}`,left===1?'ONE MORE TO CARRY':`${left} MORE TO CARRY`],2,{anim:'lock'});e.ball.hold.t=1.8;again();},
 startBurden(m){m.mode='burden';const p=m.p;p.dropped=[0,0,0,0];for(const id of m.def.drops.rezn)m.w.parts[id].down=true;m.ball.jackC=m.ball.jackS=true;m.ball.superLit=false;m.say(['BURDEN','MULTIBALL'],3,{flash:true,anim:'burden',mode:true});m.sfx('siren');m.addBalls(2);m.ballSave(13);},
 burdenShot(m,shot){const b=m.ball;if(shot==='cycle'&&b.jackC){b.jackC=false;rules.jackpot(m,'CYCLE');}else if(shot==='sax'&&b.jackS){b.jackS=false;rules.jackpot(m,'SAX');}},
 jackpot(m,which){const v=m.p.jackpot;m.score(v);m.say([`${which} JACKPOT`,fmt(v)],2.2,{flash:true,anim:'jackpot'});m.sfx('jackpot');if(!m.ball.jackC&&!m.ball.jackS){m.ball.superLit=true;m.say(['SUPER JACKPOT','DOWN AT THE MONOLITH'],2.4,{anim:'descend'});}},
 // ---- records
 startAlbum(m){const p=m.p;let i=p.albumNext;for(let k=0;k<6&&p.albums[i];k++)i=(i+1)%6;const def=ALBUMS[i],a={i,def,t:def.time,count:0,total:0,lit:[]};def.start(a,m);m.ball.attr=a;p.albumNext=(i+1)%6;m.say([def.name,def.hint],3.4,{flash:true,anim:def.anim,mode:true});m.sfx('multiball');m.ballSave(7);},
 albumShot(m,shot,e){const a=m.ball.attr,v=a.def.hit(m,a,shot,e);if(!v)return;m.score(v);a.total+=v;if(a.count>=a.def.goal)rules.endAlbum(m,true);else m.say([a.def.short,fmt(v)],1.1,{anim:a.def.anim});},
 endAlbum(m,done){const p=m.p,a=m.ball.attr;if(!a)return;m.ball.attr=null;p.albums[a.i]=done?2:1;
  if(done){const v=500000*(1+p.albums.filter(x=>x===2).length);m.score(v);a.total+=v;m.say([`${a.def.short} COMPLETE`,fmt(a.total)],3,{flash:true,anim:'jackpot'});m.sfx('super');}else m.say([`${a.def.short} TOTAL`,fmt(a.total)],2.4,{anim:a.def.anim});
  if(p.albums.every(Boolean)){p.wizardLit=true;m.later(3,()=>m.say(['ALL SIX RECORDS PLAYED','THE INFINITE DREAM IS LIT'],3,{flash:true,anim:'dream'}));}},
 // ---- wizard
 startWizard(m){m.mode='dream';m.ball.wiz={round:1,lit:[...SHOTS],total:0};for(const id of m.def.drops.rezn)m.w.parts[id].down=true;m.say(['THE INFINITE','DREAM'],4,{flash:true,anim:'dream',mode:true});m.sfx('super');m.addBalls(3);m.ballSave(20);},
 wizardShot(m,shot){const wz=m.ball.wiz;if(!wz||!wz.lit.includes(shot))return;wz.lit=wz.lit.filter(s=>s!==shot);const v=1500000*wz.round;m.score(v);wz.total+=v;
  if(!wz.lit.length){const sv=7500000*wz.round;m.score(sv);wz.total+=sv;wz.round++;wz.lit=[...SHOTS];m.say(['THE INFINITE DREAM',`SUPER ${fmt(sv)}`],3,{flash:true,anim:'jackpot'});m.sfx('super');}else{m.say([SHOT_NAME[shot],fmt(v)],1.4,{anim:'dream'});m.sfx('jackpot');}},
 multiballEnd(m){const p=m.p;if(m.mode==='burden'){m.mode=null;m.ball.superLit=false;m.say(['YOU CAN PUT IT DOWN NOW'],1.6,{anim:'lock'});}
  else if(m.mode==='dream'){m.mode=null;const tot=m.ball.wiz?.total||0;m.ball.wiz=null;p.wizards++;p.albums=[0,0,0,0,0,0];p.albumLit=true;m.say(['THE INFINITE DREAM',fmt(tot)],3,{anim:'dream'});}
  p.dropped=[0,0,0,0];m.resetBank('rezn');},
 // ---- per frame: clocks, the moon's drift, the magnet under it, the water
 tick(m,dt){const p=m.p,b=m.ball,a=b.attr,w=m.w;if(b.skillT>0)b.skillT-=dt;if(b.tide>0)b.tide-=dt;
  if(a){a.t-=dt;a.def.tick?.(a,m,dt);if(a.t<=0)rules.endAlbum(m,false);}
  const mo=w.parts.moon,u=Math.sin(m.t*.42);if(!mo.down){mo.tx=u*80;mo.ty=u*u*14;}const mg=w.magnets.find(q=>q.id==='moonPull');if(mg){mg.x=236+(mo.ox||0);mg.y=196+(mo.oy||0);}
  // nobody came for the full moon: it lets go of the wait and calls the tide anyway, just for less
  if(b.fullT>0){b.fullT-=dt;if(b.fullT<=0){p.phase=0;m.score(100000);rules.moonUp(m);rules.highTide(m,10);}}
  w.parts.phase.spin=p.phase;
  const dreamy=m.mode==='dream'&&Math.sin(m.t*.5)>.2,want=a?.def.water||b.tide>0||dreamy?1:0,wat=(b.wat||0)+clampStep(want-(b.wat||0),dt*.9),hv=a?.def.heavy||m.mode==='burden'?1.14:1;rules.weather(m,wat,hv);w.flow=wat*Math.sin(m.t*.8)*120;},
 dmdMode(m){const b=m.ball,L=[];if(m.mode==='dream'&&b.wiz)L.push(`THE INFINITE DREAM · ${b.wiz.lit.length} LIT`);
  if(b.attr)L.push(b.attr.def.id==='solace'?`SAX ${fmt(b.attr.value)} · ${Math.ceil(b.attr.t)}`:`${b.attr.def.short} ${Math.min(b.attr.count,b.attr.def.goal)}/${b.attr.def.goal} · ${Math.ceil(b.attr.t)}`);
  if(m.mode==='burden')L.push(b.superLit?'SUPER AT THE MONOLITH':'BURDEN MULTIBALL');if(b.tide>0)L.push(`HIGH TIDE · ${Math.ceil(b.tide)}`);if(m.w.parts.phase.on)L.push('FULL MOON');return L.length?L[Math.floor(m.t/2)%L.length]:'';},
 music(m){if(m.mode==='dream')return 'dream';if(m.mode==='burden')return 'burden';if(m.ball.attr)return m.ball.attr.def.id;if(m.ball.tide>0)return 'tide';return 'main';},
 lamps(m,t){const p=m.p,b=m.ball,L={},blink=(f=4)=>Math.floor(t*f)%2?1:0,lit=new Set([...(b.attr?.lit||[]),...(m.mode==='dream'?b.wiz?.lit||[]:[])]),skill=m.phase==='plunge'||b.skillT>0;
  BAND.forEach((id,i)=>L[id]=p.band[i]?1:blink(1)*(Math.floor(t*2)%4===i?1:0));
  L.cycleArrow=lit.has('cycle')?blink(7):m.mode==='burden'?(b.jackC?blink(5):0):blink(1.2)*(t%3<1.5?1:0);L.cycleJ=m.mode==='burden'&&b.jackC?1:0;
  L.bellArrow=lit.has('sax')||skill?blink(7):m.mode==='burden'?(b.jackS?blink(5):0):blink(1.2)*(t%3<1.5?0:1);L.bellJ=m.mode==='burden'&&b.jackS?1:0;
  L.monoArrow=lit.has('mono')||lit.has('drop')||b.superLit?blink(7):p.dropped.every(Boolean)?blink(4):blink(1);for(let i=0;i<3;i++)L['lock'+i]=i<p.locks?1:i<p.need?blink(1.5)*.6:0;
  L.tideArrow=lit.has('orbit')?blink(7):blink(1)*(t%2<1?1:0);L.undertow=b.tide>0?blink(6):0;
  const full=m.w.parts.phase.on;for(let i=0;i<8;i++)L['ph'+i]=full||m.mode==='dream'?(Math.floor(t*10)%8===i?1:.45):i<p.phase?1:i===p.phase?blink(2):0;
  L.dream=m.mode==='dream'?blink(10):p.wizardLit?blink(4):m.mode==='burden'?blink(6):p.wizards?1:0;
  L.tmAlbum=p.wizardLit||(p.albumLit&&!b.attr&&!m.mode)?blink(4):blink(.6);L.tmEB=p.extraLit?blink(3):0;
  for(let i=0;i<6;i++)L['al'+i]=b.attr?.i===i?blink(6):p.albums[i]===2?1:p.albums[i]===1?blink(1):0;for(const n of [2,3,4,5,6])L['bx'+n]=p.bonusX>=n?1:0;
  L.kickback=m.w.parts.kickback.lit?1:0;L.outR=0;L.inL=L.inR=b.tide>0?blink(3):0;L.shootAgain=m.shootAgainLamp?blink(2):0;return L;},
 bonusLines(m){const p=m.p;return [['BONUS',m.ball.bonus*2500],['RECORDS',p.albums.filter(x=>x===2).length*100000],['FULL MOONS',p.fulls*50000],['BONUS X',p.bonusX]];},
 bonusTotal(m){const p=m.p;return (m.ball.bonus*2500+p.albums.filter(x=>x===2).length*100000+p.fulls*50000)*p.bonusX;},
 attract:['REZN','CHICAGO','HIT THE MOON','CARRY THE BURDEN'],
};
const clampStep=(d,s)=>Math.max(-s,Math.min(s,d));
Object.assign(exports,{rules,ALBUMS,shotOf,ORDER});
