// Entrapment · The Laser Gallery (id bond-laser-vault, engine 'entrapment'; ROADMAP R88). The 1999 heist film: a cat
// burglar in a black catsuit bends, limbos, crawls and dives through red laser beams to reach the prize at the end of
// each room. Seen from the side. The rules, the rooms, the body poses and the CPU live in src/engines/trap/sim.js
// (Node-tested by tests/entrapment-sim.mjs); this file draws it, reads the controls and runs the modes.
// Controls (touch first): drag sideways to walk, drag down to bend lower (stand > sneak > limbo > crawl), drag up to
// rise, a quick tap to dive forward (only from standing or sneaking). Keys: P1 A/D walk, W/S rise/bend, Space dive;
// P2 arrows + Enter. Online, alone or vs CPU both key sets steer your own thief.
// Modes:
//  * 1P Arcade, play alone (the start card asks): room after room, three alarms and the job's over. Beat your best.
//  * 1P vs CPU / 2P one phone / board: a race through the same rooms, 90 seconds (board 75). Points for every room
//    (more for a quick one), close shaves (+5) and the gems (+25). An alarm sends you back to the room's door.
//  * Online: the same race, each on their own phone (your gallery wide, theirs narrow), netField snapshots.
const {clamp}=require("src/utils.js");
const {fullBleed}=require("src/engines/fullBleed.js");
const {Fx,snd,noise,jingle,outlined,rr,PCOL,settle}=require("src/engines/arenaKit.js");
const {isCpu,cpuSkill}=require("src/engines/cpuKit.js");
const {netField}=require("src/engines/netField.js");
const {soloFinish,soloProgress}=require("src/solo.js");
const {vibrate}=require("src/audio.js");
const HF=require("src/headFacts.js");
const T=require("src/engines/trap/sim.js");

const INK='#07070a',RED='#ff2436',GOLD='#f0c95a',RACE=90,BOARD_RACE=75,LIVES=3,BEST_KEY='sc-trap-best',CARD=1.9;
const TIPS={under:'DRAG ↓ A LITTLE: SNEAK',limbo:'FURTHER ↓: LIMBO',hurdle:'STAND, THEN TAP: DIVE',crawl:'ALL THE WAY ↓: CRAWL'};
const readBest=()=>{try{return Math.max(0,+localStorage.getItem(BEST_KEY)||0);}catch(e){return 0;}};
const saveBest=v=>{try{if(v>readBest())localStorage.setItem(BEST_KEY,String(v));}catch(e){}};
// room looks: wall, trim, floor, accent, far details
const LOOK={
 castle:{wall:['#1d1915','#2b241c'],trim:'#5a4a36',floor:['#2a2219','#120e0a'],acc:'#c89a54',haze:'rgba(255,190,140,.05)'},
 tower:{wall:['#0b1424','#13213a'],trim:'#2c3f5f',floor:['#10151e','#05070b'],acc:'#8fb7ff',haze:'rgba(150,190,255,.05)'},
 palace:{wall:['#2a0a0c','#3b1013'],trim:'#7a1e1e',floor:['#22100c','#0c0504'],acc:'#e8c45a',haze:'rgba(255,200,120,.05)'},
 vault:{wall:['#071214','#0c1d22'],trim:'#1f4048',floor:['#0a1214','#030606'],acc:'#5ff2ff',haze:'rgba(120,255,255,.05)'}};

async function entrapment(s){
 const [c,x]=s.canvas(900,600,{fill:true});const fb=fullBleed(s,{bg:'#050507'});s.shared=true;s.updateScores();
 if(!await settle(s))return;
 const on=!!s.online,me=on?s.online.me:0,them=1-me;
 const alone=!on&&!!s.solo&&(s.solo.kind==='game'||s.players.length<2),cpu=!on&&!alone&&isCpu(s),board=s.origin==='board';
 const nP=alone?1:2,raceLen=board?BOARD_RACE:RACE,best=Math.max(readBest(),s.solo?.best||0);
 const seed='trap:'+Math.floor(s.random()*1e9);
 const fx=new Fx(),score=[0,0];let phase='intro',t=0,clock=0,endT=0,endText='',slowT=0;
 // ---- the two thieves (online the other one is drawn from snapshots)
 const P=[0,1].slice(0,nP).map(i=>({i,R:T.makeRunner(),room:T.buildRoom(seed,0),card:CARD,inp:{move:0,pose:0,leap:false},alarm:0,flash:0,
  bot:null,beat:0,cam:0,done:false,best:0,gone:false}));
 if(cpu)P[1].bot=T.makeBot(.5+.45*cpuSkill(s));
 const roomOf=(p,n)=>{if(p.room.n!==n)p.room=T.buildRoom(seed,n);return p.room;};
 // plans for the CPU (and the test autopilot) are worked out a few ms a frame during the room card
 const jobs=[];function wantPlan(room){if(room._plan||room._job)return;room._job=T.planGen(room,T.PLAN_M);jobs.push(room);}
 function workPlans(ms=6){const t0=performance.now();while(jobs.length&&performance.now()-t0<ms){const r=jobs[0],o=r._job.next();if(o.done){r._plan=o.value;r._job=null;jobs.shift();}}}
 const needsPlan=p=>!!p.bot;
 // ---- views
 const SPLIT=.64;
 function vp(i){if(nP===1)return {x:0,y:0,w:s.W,h:s.H};
  if(on||cpu){const mine=on?me:0;return i===mine?{x:0,y:0,w:s.W*SPLIT-2,h:s.H}:{x:s.W*SPLIT+2,y:0,w:s.W*(1-SPLIT)-2,h:s.H};}
  return s.W>s.H*1.05?{x:i?s.W/2+2:0,y:0,w:s.W/2-2,h:s.H}:{x:0,y:i?s.H/2+2:0,w:s.W,h:s.H/2-2};}
 // metres -> pixels: the 2.4 m ceiling and the floor fit the height, and at least ~4.5 m of gallery shows across
 function lay(i){const v=vp(i),top=v.y+(v.y<fb.top?fb.top:0)+26,avail=v.y+v.h-top,k=Math.max(18,Math.min(avail/3.05,v.w/4.6)),bandH=k*3.05,
   floorY=top+Math.min(avail-k*.42,Math.max(bandH-k*.42,avail*.5+bandH*.42));return {v,k,floorY,top,viewM:v.w/k};}
 const owner=pt=>{if(nP===1||on)return me;if(cpu)return 0;for(let i=0;i<2;i++){const v=vp(i);if(pt.x>=v.x&&pt.x<=v.x+v.w&&pt.y>=v.y&&pt.y<=v.y+v.h)return i;}return 0;};
 // ---- touch: one finger per thief. Sideways = walk, up/down = pose (relative), quick tap = dive
 const fingers=new Map(),drag=[null,null];
 s.on(c,'pointerdown',ev=>{if(s.paused)return;const r=c.getBoundingClientRect(),pt={x:(ev.clientX-r.left)*s.W/r.width,y:(ev.clientY-r.top)*s.H/r.height};
  const o=owner(pt),p=P[o];if(!p||p.bot&&!autoMe)return;if(drag[o])return;try{c.setPointerCapture(ev.pointerId);}catch(e){}
  const d={id:ev.pointerId,x0:pt.x,y0:pt.y,x:pt.x,y:pt.y,p0:p.R.pt,t0:performance.now(),moved:false};drag[o]=d;fingers.set(ev.pointerId,o);ev.preventDefault();});
 s.on(c,'pointermove',ev=>{const o=fingers.get(ev.pointerId);if(o==null)return;const d=drag[o];if(!d)return;const r=c.getBoundingClientRect();
  d.x=(ev.clientX-r.left)*s.W/r.width;d.y=(ev.clientY-r.top)*s.H/r.height;if(Math.hypot(d.x-d.x0,d.y-d.y0)>12)d.moved=true;});
 const lift=ev=>{const o=fingers.get(ev.pointerId);if(o==null)return;fingers.delete(ev.pointerId);const d=drag[o];drag[o]=null;
  if(d&&!d.moved&&performance.now()-d.t0<260)dive(o);};
 s.on(c,'pointerup',lift);s.on(c,'pointercancel',lift);
 const keys={};
 s.on(document,'keydown',ev=>{if(s.paused||!s.alive)return;const k=String(ev.key).toLowerCase();if(['a','d','w','s',' ','arrowleft','arrowright','arrowup','arrowdown','enter'].includes(k)){ev.preventDefault();
  if(!ev.repeat&&(k===' '||k==='enter'))dive(nP===1||on||cpu?me:(k===' '?0:1));keys[k]=1;}});
 s.on(document,'keyup',ev=>{keys[String(ev.key).toLowerCase()]=0;});
 function dive(i){const p=P[i];if(!p||phase!=='play'||p.card>0||p.done)return;if(p.R.p>=1.4){p.hintT=1.4;return;}p.inp.leap=true;}
 // what each thief is told to do this frame
 function readInput(i,dt){const p=P[i],R=p.R,d=drag[i];let move=0,pose=R.pt;
  if(d&&d.moved){const L=lay(i),dx=d.x-d.x0,dy=d.y-d.y0;move=Math.abs(dx)<10?0:clamp((dx-Math.sign(dx)*10)/Math.max(36,L.k*.45),-1,1);pose=clamp(d.p0+dy/Math.max(34,L.k*.36),0,3);}
  const ks=nP===1||on||cpu?[['a','d','w','s'],['arrowleft','arrowright','arrowup','arrowdown']]:[[['a','d','w','s'],['arrowleft','arrowright','arrowup','arrowdown']][i]];
  for(const [l,r,u,dn] of ks){if(keys[l]||keys[r])move=(keys[r]?1:0)-(keys[l]?1:0);if(keys[u])pose=clamp(R.pt-dt*2.6,0,3);if(keys[dn])pose=clamp(R.pt+dt*2.6,0,3);}
  return {move,pose,leap:p.inp.leap};}
 // ---- sound (all synthesized)
 const SFX={
  alarm(){for(let k=0;k<4;k++){snd(980,.22,{type:'square',vol:.05,to:640,delay:k*.24});}noise(.25,{vol:.05,freq:1800});vibrate([90,60,90]);},
  close(){snd(1560,.06,{type:'sine',vol:.03});snd(2340,.08,{type:'sine',vol:.02,delay:.05});},
  beat(){snd(62,.12,{type:'sine',vol:.08,to:40});snd(58,.1,{type:'sine',vol:.06,to:38,delay:.16});},
  dive(){noise(.32,{vol:.05,freq:700});snd(300,.25,{type:'triangle',vol:.025,to:90});},
  land(){snd(110,.08,{type:'triangle',vol:.05,to:60});},
  gem(){jingle([1318,1760,2093],{step:.05,type:'triangle',vol:.035});},
  clear(){jingle([523,659,784,1047,1319],{step:.08,type:'triangle',vol:.04});},
  card(){snd(98,.9,{type:'sawtooth',vol:.02,to:92});snd(147,.9,{type:'sine',vol:.025});}};
 // ---- rules each frame
 function stepThief(i,dt){const p=P[i],R=p.R;
  if(p.done)return;if(p.card>0){p.card-=dt;if(needsPlan(p))wantPlan(p.room);if(p.card<=0&&p.bot&&!p.room._plan){p.card=.05;}return;}
  const inp=p.bot?T.botInput(p.bot,R,p.room,clock):readInput(i,dt);p.inp.leap=false;
  const ev=T.step(R,p.room,inp,clock,dt);p.alarm=Math.max(0,p.alarm-dt);p.flash=Math.max(0,p.flash-dt);if(p.hintT)p.hintT=Math.max(0,p.hintT-dt);
  if(inp.move>.05)p.face=1;else if(inp.move<-.05)p.face=-1;
  const L=lay(i),sx=wx=>L.v.x+(wx-p.cam)*L.k,sy=wy=>L.floorY-wy*L.k;
  for(const e of ev){
   if(e.k==='alarm'){p.alarm=R.caught;SFX.alarm();fx.shake(9);fx.pop(sx(e.x),sy(e.y)-20,'ALARM!',{color:'#ff6a6a',stroke:INK,size:Math.max(18,L.k*.28)});s.react(i,'sad');
    if(alone&&R.alarms>=LIVES){p.done=true;}}
   else if(e.k==='reset'){p.cam=0;}
   else if(e.k==='close'){score[i]+=5;SFX.close();fx.pop(sx(R.x),sy(1.9),'CLOSE SHAVE +5',{color:'#ffd0d0',stroke:INK,size:Math.max(13,L.k*.17)});if(!on&&nP===1)slowT=.45;}
   else if(e.k==='leap'){SFX.dive();}
   else if(e.k==='land'){SFX.land();fx.burst(sx(R.x),sy(0),{n:8,color:'#888',speed:90,life:.35,size:2});}
   else if(e.k==='loot'){score[i]+=25;SFX.gem();fx.pop(sx(e.x),sy(e.y)-12,'+25',{color:GOLD,stroke:INK,size:Math.max(16,L.k*.22)});fx.burst(sx(e.x),sy(e.y),{n:16,colors:['#bff6ff','#fff',GOLD],speed:200,life:.5,size:3,shape:'star'});s.react(i,'happy');}
   else if(e.k==='clear'){const pts=100+Math.max(0,Math.round(40-e.time*2));score[i]+=pts;SFX.clear();p.flash=1;s.react(i,'happy');
    fx.pop(L.v.x+L.v.w/2,L.floorY-L.k*2,`${p.room.theme.lootName}  +${pts}`,{color:GOLD,stroke:INK,size:Math.max(16,L.k*.24),life:1.4});
    roomOf(p,R.room);p.card=CARD;p.cam=0;SFX.card();if(alone)soloProgress(s,score[0],R.room,`Entrapment · room ${R.room+1} · ${score[0]}`);}}
  // R.score keeps the sim's own tally; ours is score[] (same events)
  const near=T.hitsAt(R,p.room,clock);p.near=near;if(near<.12&&!R.caught&&!R.leap){p.beat-=dt;if(p.beat<=0){p.beat=.5+near*3;if(!p.bot||nP===1)SFX.beat();}}
 }
 // ---- online: snapshots of this phone's thief, the other one drawn from theirs
 const nf=on?netField(s,{hz:12,pack:i=>{const p=P[i],R=p.R;return {x:+R.x.toFixed(3),p:+R.p.toFixed(3),ph:+R.ph.toFixed(2),mv:+R.mv.toFixed(2),d:R.dir,
   l:R.leap?[+R.leap.x0.toFixed(3),+R.leap.t.toFixed(3),R.leap.dir]:0,c:R.caught>0?1:0,r:R.room,sc:score[i],al:R.alarms,cd:p.card>0?1:0};},
  unpack:(i,d)=>{const p=P[i],R=p.R;const n=d.r|0;if(n>R.room){roomOf(p,n);p.card=CARD;p.flash=1;}R.room=n;roomOf(p,n);
   p.tx=+d.x||0;R.p=+d.p||0;R.ph=+d.ph||0;R.mv=+d.mv||0;R.dir=d.d===-1?-1:1;R.leap=Array.isArray(d.l)?{x0:+d.l[0],t:+d.l[1],dir:d.l[2]===-1?-1:1}:null;
   if(d.c&&!R.caught){p.alarm=.95;fx.shake(4);}R.caught=d.c?.95:0;score[i]=d.sc|0;R.alarms=d.al|0;if(!d.cd)p.card=0;}}):null;
 let autoMe=false;
 s.debug={get phase(){return phase;},P,score,T,get clock(){return clock;},seed,
  auto(i=me){autoMe=true;P[i].bot=T.makeBot(1);return 'auto';},
  get bot(){if(!on)return '';if(!autoMe)this.auto();return 'drive';},
  room(i=me,n){const p=P[i];p.R.room=n;roomOf(p,n);p.R.x=.9;p.card=.1;},skip(sec){clock+=sec;},out(){P[0].R.alarms=LIVES;P[0].done=true;}};
 // ---- intro
 const intro=alone?`Entrapment. You're the thief in the catsuit; the gallery is full of red laser beams. Drag sideways to walk, drag DOWN to bend lower (sneak, limbo, crawl) and UP to rise. Tap for a dive roll over low beams (from standing or sneaking). Reach the prize at the end of each room. Close shaves +5, gems +25, a quick room scores more. Three alarms and the job's over. Keys: A/D walk, W/S rise/bend, Space dive.`
  :`Entrapment: a race through the same laser galleries${on?'':nP===2&&!cpu?' (P1 '+(s.W>s.H*1.05?'left':'top')+', P2 '+(s.W>s.H*1.05?'right':'bottom')+')':''}. Drag sideways to walk, down to bend lower, up to rise; tap to dive over low beams. An alarm sends you back to the room's door. Points for every room (more when quick), close shaves and gems. Most points after ${raceLen} seconds wins. Keys: P1 A/D W/S Space, P2 arrows + Enter.`;
 s.hint(intro);
 if(!await s.pass(0,intro,on?'Ready':alone?'Start the job':'Both ready'))return;
 if(on){phase='sync';await nf.start('go');if(!s.alive)return;}
 phase='play';SFX.card();for(const p of P)if(needsPlan(p))wantPlan(p.room);
 // ---- drawing
 const lookOf=room=>LOOK[room.theme.id]||LOOK.castle;
 function drawRoom(i){const p=P[i],L=lay(i),{v,k,floorY}=L,room=p.room,lk=lookOf(room),R=p.R;
  const hip=R.leap?R.leap.x0+R.leap.dir*T.LEAP_D*Math.min(1,R.leap.t/T.LEAP_T):on&&i===them&&p.tx!=null?p.tx:R.x;
  const want=clamp(hip-L.viewM*.38,-.4,Math.max(-.4,room.len-L.viewM+.4));p.cam+=(want-p.cam)*Math.min(1,(R.caught?2:7)*dtNow);if(Math.abs(want-p.cam)>L.viewM)p.cam=want;
  const sx=wx=>v.x+(wx-p.cam)*k,sy=wy=>floorY-wy*k,ceil=sy(T.CEIL);
  // wall
  let g=x.createLinearGradient(0,v.y,0,floorY);g.addColorStop(0,lk.wall[0]);g.addColorStop(1,lk.wall[1]);x.fillStyle=g;x.fillRect(v.x,v.y,v.w,floorY-v.y);
  drawDecor(room,lk,L,sx,sy,p.cam);
  // ceiling slab + emitter rail
  if(ceil>v.y){x.fillStyle='rgba(0,0,0,.55)';x.fillRect(v.x,v.y,v.w,ceil-v.y);
   // the gallery goes on up: coffered ceiling panels with soft lamps
   const cw=1.5;for(let wx=Math.floor(p.cam/cw)*cw;wx<p.cam+L.viewM+cw;wx+=cw){const cx0=sx(wx);for(let ry=ceil-k*.12;ry>v.y-k;ry-=k*.75){x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=2;x.strokeRect(cx0+k*.08,ry-k*.6,cw*k-k*.16,k*.6);
    const lg=x.createRadialGradient(cx0+cw*k/2,ry-k*.3,0,cx0+cw*k/2,ry-k*.3,k*.5);lg.addColorStop(0,lk.haze.replace(/[\d.]+\)$/,'.22)'));lg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=lg;x.fillRect(cx0,ry-k*.8,cw*k,k);}}}
  x.fillStyle='#0b0b0e';x.fillRect(v.x,ceil-k*.1,v.w,k*.1);x.fillStyle=lk.trim;x.fillRect(v.x,ceil-k*.03,v.w,k*.03);
  // floor: polished, beams reflected
  g=x.createLinearGradient(0,floorY,0,v.y+v.h);g.addColorStop(0,lk.floor[0]);g.addColorStop(1,lk.floor[1]);x.fillStyle=g;x.fillRect(v.x,floorY,v.w,v.y+v.h-floorY);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(v.x,floorY,v.w,2);
  const tile=1.2;for(let wx=Math.floor(p.cam/tile)*tile;wx<p.cam+L.viewM+tile;wx+=tile){x.fillStyle='rgba(255,255,255,.035)';x.fillRect(sx(wx),floorY,1,v.y+v.h-floorY);}
  // the prize and the gems
  drawPrize(room,lk,sx,sy,k);
  for(const l of room.loot){if(R.got[l.id])continue;const gx=sx(l.x),gy=sy(l.y);if(gx<v.x-40||gx>v.x+v.w+40)continue;
   x.strokeStyle='rgba(200,200,220,.35)';x.lineWidth=1;x.beginPath();x.moveTo(gx,ceil);x.lineTo(gx,gy-k*.08);x.stroke();drawGem(gx,gy+Math.sin(t*2+l.id)*k*.02,k*.09);}
  // beams: reflections first, then the beams with their emitters, then the haze
  const beams=room.beams.map(b=>[b,T.beamAt(b,clock)]).filter(([b])=>{const sp=T.beamSpan(b);return sp[1]>p.cam-1&&sp[0]<p.cam+L.viewM+1;});
  x.save();x.beginPath();x.rect(v.x,floorY,v.w,v.y+v.h-floorY);x.clip();x.globalAlpha=.22;for(const [b,Lb] of beams)if(Lb.on)beamLine(sx(Lb.ax),floorY+(floorY-sy(Lb.ay)),sx(Lb.bx),floorY+(floorY-sy(Lb.by)),k,1);x.restore();
  for(const [b,Lb] of beams)drawEmitters(b,Lb,sx,sy,k,ceil,floorY);
  // room 1 teaches the moves: a tip over each gate
  if(room.n===0)for(const gt of room.gates){const tip=TIPS[gt.name];if(!tip)continue;const gx=sx(gt.x+.35);if(gx<v.x-80||gx>v.x+v.w+80)continue;
   outlined(x,tip,gx,sy(2.12),{size:Math.max(11,Math.min(k*.15,18)),fill:'#fff3c4',stroke:INK});}
  drawBody(i,p,sx,sy,k);
  x.save();x.globalCompositeOperation='lighter';for(const [b,Lb] of beams){if(Lb.on)beamLine(sx(Lb.ax),sy(Lb.ay),sx(Lb.bx),sy(Lb.by),k,1);else if(Lb.warn&&Math.floor(t*14)%2)beamLine(sx(Lb.ax),sy(Lb.ay),sx(Lb.bx),sy(Lb.by),k,.3);}
  // dust drifting through the beams
  x.fillStyle=lk.haze;for(let n=0;n<18;n++){const hx=v.x+((n*97.3+t*9*(n%3+1))%v.w),hy=ceil+((n*53.1+Math.sin(t*.5+n)*20)%(floorY-ceil));x.fillRect(hx,hy,2,2);}x.restore();
  // alarm wash
  if(p.alarm>0){x.fillStyle=`rgba(255,20,30,${.18+.16*Math.sin(t*28)})`;x.fillRect(v.x,v.y,v.w,v.h);}
  if(p.flash>0){x.fillStyle=`rgba(255,240,200,${p.flash*.25})`;x.fillRect(v.x,v.y,v.w,v.h);}
  // card for a new room
  if(p.card>0&&phase==='play')drawCard(i,L,room);
  drawHud(i,L,p,room,sx);}
 let dtNow=1/60;
 function beamLine(ax,ay,bx,by,k,a){x.lineCap='round';x.strokeStyle='#ff1a2e';x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.globalAlpha=a*.1;x.lineWidth=Math.max(12,k*.3);x.stroke();x.globalAlpha=a*.25;x.lineWidth=Math.max(5,k*.12);x.stroke();
  x.globalAlpha=a*.6;x.lineWidth=Math.max(2.5,k*.045);x.stroke();x.globalAlpha=a;x.strokeStyle='#ffd6da';x.lineWidth=Math.max(1,k*.012);x.stroke();x.globalAlpha=1;}
 function drawEmitters(b,L,sx,sy,k,ceil,floorY){const box=(px,py)=>{x.fillStyle='#1a1b20';rr(x,px-k*.05,py-k*.04,k*.1,k*.08,2);x.fill();x.fillStyle=L.on?'#ff5a66':'#5a1a1f';x.beginPath();x.arc(px,py,k*.022,0,7);x.fill();};
  const stand=(px,py)=>{x.strokeStyle='#2a2c33';x.lineWidth=Math.max(2,k*.03);x.beginPath();if(py<sy(1.25)){x.moveTo(px,ceil);x.lineTo(px,py);}else{x.moveTo(px,floorY);x.lineTo(px,py);}x.stroke();box(px,py);};
  if(b.kind==='h'||b.kind==='seg'||b.kind==='blink'){stand(sx(L.ax)-k*.04,sy(L.ay));stand(sx(L.bx)+k*.04,sy(L.by));}
  else if(b.kind==='lift'){for(const xx of [b.x0,b.x1]){x.strokeStyle='#30323a';x.lineWidth=Math.max(3,k*.04);x.beginPath();x.moveTo(sx(xx),sy(.15));x.lineTo(sx(xx),sy(2.05));x.stroke();}box(sx(L.ax)-k*.04,sy(L.ay));box(sx(L.bx)+k*.04,sy(L.by));}
  else if(b.kind==='slide'){for(const px of [sx(L.ax)-k*.06,sx(L.bx)+k*.06]){const py=sy(L.ay);x.fillStyle='#22242b';x.beginPath();x.ellipse(px,py,k*.08,k*.035,0,0,7);x.fill();x.fillStyle='rgba(120,200,255,.35)';x.fillRect(px-k*.06,py+k*.03,k*.12,k*.012);box(px,py);}}
  else if(b.kind==='sweep'){const px=sx(b.px);x.fillStyle='#23252c';rr(x,px-k*.12,ceil,k*.24,k*.09,3);x.fill();box(px,ceil+k*.1);}}
 function drawGem(gx,gy,r){x.fillStyle='#bff6ff';x.beginPath();x.moveTo(gx,gy+r);x.lineTo(gx-r,gy-r*.2);x.lineTo(gx-r*.5,gy-r*.8);x.lineTo(gx+r*.5,gy-r*.8);x.lineTo(gx+r,gy-r*.2);x.closePath();x.fill();
  x.strokeStyle='#4fa7c0';x.lineWidth=1.2;x.stroke();x.globalAlpha=.6+.4*Math.sin(t*7+gx);x.fillStyle='#fff';x.fillRect(gx+r*.3,gy-r*1.2,2,r*.7);x.fillRect(gx+r*.3-r*.25,gy-r*.95,r*.5+2,2);x.globalAlpha=1;}
 function drawPrize(room,lk,sx,sy,k){const px=sx(room.prize.x),base=sy(0),top=sy(.95),w=k*.42;
  x.fillStyle='#16171c';x.fillRect(px-w/2,top,w,base-top);x.fillStyle=lk.acc;x.fillRect(px-w/2-k*.04,top-k*.04,w+k*.08,k*.05);
  const cy=sy(room.prize.y)-k*.05,glow=x.createRadialGradient(px,cy,0,px,cy,k*.5);glow.addColorStop(0,'rgba(255,230,160,.35)');glow.addColorStop(1,'rgba(255,230,160,0)');x.fillStyle=glow;x.fillRect(px-k*.5,cy-k*.5,k,k);
  const id=room.theme.id,r=k*.15;x.save();x.translate(px,cy+Math.sin(t*1.6)*k*.015);
  if(id==='castle'){x.fillStyle='#d8a94a';x.beginPath();x.moveTo(-r*.7,r*.6);x.quadraticCurveTo(-r*.6,-r*.9,0,-r);x.quadraticCurveTo(r*.6,-r*.9,r*.7,r*.6);x.closePath();x.fill();x.fillStyle='#8a6420';x.beginPath();x.arc(0,r*.72,r*.16,0,7);x.fill();}
  else if(id==='tower'){x.fillStyle='#6b4a1f';x.fillRect(-r*1.1,-r*.85,r*2.2,r*1.7);x.fillStyle='#2a2014';x.fillRect(-r*.9,-r*.65,r*1.8,r*1.3);x.fillStyle='#c79a5a';x.beginPath();x.arc(-r*.1,-r*.1,r*.32,0,7);x.fill();x.fillStyle='#3a2a18';x.fillRect(-r*.5,r*.25,r*.9,r*.35);}
  else if(id==='palace'){x.fillStyle=GOLD;x.beginPath();x.ellipse(0,0,r*.75,r,0,0,7);x.fill();x.fillStyle='#6a4a10';x.fillRect(-r*.42,-r*.2,r*.28,r*.12);x.fillRect(r*.14,-r*.2,r*.28,r*.12);x.fillRect(-r*.2,r*.4,r*.4,r*.08);}
  else{x.fillStyle='#0d2a30';rr(x,-r*1.1,-r*.7,r*2.2,r*1.4,4);x.fill();x.strokeStyle='#5ff2ff';x.lineWidth=2;x.stroke();x.fillStyle='#5ff2ff';x.font=`900 ${Math.max(7,r*.36)}px system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('$8,000,000,000',0,0);}
  x.restore();}
 function drawDecor(room,lk,L,sx,sy,cam){const {v,k,floorY}=L,id=room.theme.id,ceil=sy(T.CEIL);
  // pillars every 3 m, the room's look between them
  for(let wx=Math.floor((cam-3)/3)*3;wx<cam+L.viewM+3;wx+=3){const px=sx(wx);x.fillStyle=lk.trim;x.fillRect(px-k*.09,ceil,k*.18,floorY-ceil);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(px+k*.05,ceil,k*.04,floorY-ceil);
   const mx=sx(wx+1.5),my=sy(1.55);
   if(id==='castle'){x.fillStyle='#3a2f22';rr(x,mx-k*.28,my-k*.42,k*.56,k*.7,k*.28);x.fill();x.fillStyle='rgba(255,170,90,.08)';x.beginPath();x.arc(mx,my-k*.1,k*.6,0,7);x.fill();
    x.strokeStyle='rgba(220,60,40,.5)';x.lineWidth=1;x.beginPath();x.moveTo(mx-k*.9,sy(2.2));x.quadraticCurveTo(mx,sy(2.05),mx+k*.9,sy(2.2));x.stroke();x.fillStyle='#b08a40';x.beginPath();x.arc(mx,sy(2.1),k*.035,0,7);x.fill();}
   else if(id==='tower'){x.fillStyle='#081020';x.fillRect(mx-k*.9,sy(2.15),k*1.8,k*1.6);for(let n=0;n<14;n++){const wx2=mx-k*.85+((n*37)%17)/17*k*1.7,wy2=sy(2.1)+((n*53)%13)/13*k*1.45;x.fillStyle=n%3?'rgba(255,220,140,.55)':'rgba(140,190,255,.4)';x.fillRect(wx2,wy2,k*.05,k*.07);}
    x.strokeStyle=lk.trim;x.lineWidth=2;x.strokeRect(mx-k*.9,sy(2.15),k*1.8,k*1.6);x.beginPath();x.moveTo(mx,sy(2.15));x.lineTo(mx,sy(.55));x.stroke();}
   else if(id==='palace'){x.fillStyle='rgba(232,196,90,.18)';x.beginPath();x.moveTo(mx,sy(2.1));x.lineTo(mx+k*.35,sy(1.6));x.lineTo(mx,sy(1.1));x.lineTo(mx-k*.35,sy(1.6));x.closePath();x.fill();x.fillStyle='#5a0d10';x.fillRect(mx-k*.6,sy(.55),k*1.2,k*.06);}
   else{x.strokeStyle='rgba(95,242,255,.18)';x.lineWidth=1;for(let n=0;n<5;n++){x.beginPath();x.moveTo(mx-k*.8,sy(.5+n*.35));x.lineTo(mx+k*.8,sy(.5+n*.35));x.stroke();}
    x.fillStyle='rgba(95,242,255,.5)';for(let n=0;n<6;n++){if((Math.floor(t*3)+n+wx)%3===0)x.fillRect(mx-k*.7+n*k*.28,sy(2.05),k*.06,k*.03);}}}}
 // ---- the thief: a black catsuit built from the pose joints, the player's face on the head
 function drawBody(i,p,sx,sy,k){const R=p.R,js=T.jointsOf(R,clock).map(([wx,wy])=>[sx(wx),sy(wy)]),I=T.IDX,caught=R.caught>0;
  const bone=(a,b,w,col)=>{x.strokeStyle=col;x.lineWidth=w*k*2;x.lineCap='round';x.beginPath();x.moveTo(js[I[a]][0],js[I[a]][1]);x.lineTo(js[I[b]][0],js[I[b]][1]);x.stroke();};
  // shadow on the floor
  const hx=js[I.hip][0];x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(hx,sy(0)+2,k*.45,k*.05,0,0,7);x.fill();
  const suit=caught?'#3a0a10':'#121218',back=caught?'#2a0609':'#0a0a0e',sheen=PCOL[i]||'#8fb7ff';
  bone('hip','k2',.085,back);bone('k2','f2',.06,back);bone('neck','e2',.05,back);bone('e2','h2',.045,back);
  bone('neck','hip',.115,suit);
  bone('hip','k1',.085,suit);bone('k1','f1',.06,suit);bone('neck','e1',.05,suit);bone('e1','h1',.045,suit);
  // sheen along the near side (the player's colour, so two thieves can be told apart)
  x.globalAlpha=.55;bone('neck','hip',.03,sheen);bone('hip','k1',.02,sheen);bone('neck','e1',.014,sheen);x.globalAlpha=1;
  // gloves and boots
  x.fillStyle='#000';for(const j of ['h1','h2']){x.beginPath();x.arc(js[I[j]][0],js[I[j]][1],k*.05,0,7);x.fill();}
  // the head: the face turned with the neck
  const hd=js[I.head],nk=js[I.neck],ang=Math.atan2(hd[0]-nk[0],-(hd[1]-nk[1])),size=k*.36;
  x.save();x.translate(hd[0],hd[1]);x.rotate(ang);x.fillStyle=suit;x.beginPath();x.arc(0,k*.02,k*.1,0,7);x.fill();
  if(on&&i===them||i>=s.players.length){x.fillStyle='#d9b08c';x.beginPath();x.arc(0,0,k*.1,0,7);x.fill();}
  else HF.drawFace(s,x,i,0,0,size,caught?'sad':p.flash>0?'happy':(p.near<.1?'think':undefined),R.leap?R.leap.dir:R.dir,.6);
  x.restore();}
 function drawCard(i,L,room){const {v,k}=L,a=Math.min(1,p0(i)*3),w=v.w,h=Math.min(v.h*.42,k*1.3),y=v.y+v.h*.3;
  x.globalAlpha=a;x.fillStyle='rgba(5,5,8,.82)';x.fillRect(v.x,y,w,h);x.fillStyle=RED;x.fillRect(v.x,y,w,3);x.fillRect(v.x,y+h-3,w,3);
  const sz=Math.max(16,Math.min(w*.075,h*.3));outlined(x,`ROOM ${room.n+1} · ${room.theme.name}`,v.x+w/2,y+h*.38,{size:sz,fill:GOLD,stroke:INK});
  outlined(x,room.theme.sub+(room.n===0&&alone?' · drag ↓ to bend, tap to dive':''),v.x+w/2,y+h*.72,{size:sz*.5,fill:'#e8e8f0',stroke:INK});x.globalAlpha=1;}
 const p0=i=>Math.min(1,P[i].card/.3,(CARD-P[i].card)/.25+.2);
 function drawHud(i,L,p,room,sx){const {v,k}=L,size=Math.max(13,Math.min(v.w*.045,22)),top=v.y+(v.y<fb.top?fb.top:0)+size*.9+4,R=p.R;
  const name=(s.players[i]?.name||(i?'CPU':'P1')).toUpperCase();
  outlined(x,`${name}  ${score[i]}`,v.x+10,top,{size,fill:PCOL[i]||'#fff',stroke:INK,align:'left'});
  const right=alone?`ROOM ${R.room+1}`:`${Math.ceil(Math.max(0,raceLen-clock))}s`;
  if(!(fb.top&&v.x+v.w>s.W-160&&v.y<fb.top))outlined(x,right,v.x+v.w-12,top,{size:size*.9,fill:'#fff',stroke:INK,align:'right'});
  else outlined(x,right,v.x+10,top+size*1.1,{size:size*.8,fill:'#fff',stroke:INK,align:'left'});
  if(alone){for(let n=0;n<LIVES;n++){const lx=v.x+16+n*18,ly=top+size*(fb.top?2.1:1.1);x.fillStyle=n<LIVES-R.alarms?RED:'#3a1a1d';x.beginPath();x.arc(lx,ly,6,0,7);x.fill();}}
  // room progress strip along the bottom: gates, the prize, you
  const by=v.y+v.h-10,bx0=v.x+12,bw=v.w-24;x.fillStyle='rgba(255,255,255,.12)';x.fillRect(bx0,by,bw,3);
  for(const gt of room.gates){x.fillStyle='rgba(255,60,70,.7)';x.fillRect(bx0+bw*gt.x/room.len,by-3,2,9);}
  x.fillStyle=GOLD;x.fillRect(bx0+bw*room.prize.x/room.len-2,by-4,5,11);
  const hx=R.leap?R.leap.x0:(on&&i===them&&p.tx!=null?p.tx:R.x);x.fillStyle=PCOL[i]||'#fff';x.beginPath();x.arc(bx0+bw*clamp(hx/room.len,0,1),by+1,5,0,7);x.fill();
  if(p.hintT>0)outlined(x,'STAND UP TO DIVE',v.x+v.w/2,v.y+v.h*.82,{size:size*.8,fill:'#fff',stroke:INK});
  // the finger's drag: anchor ring and the pose ladder
  const d=drag[i];if(d){x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();x.arc(d.x0,d.y0,22,0,7);x.stroke();x.beginPath();x.moveTo(d.x0,d.y0);x.lineTo(d.x,d.y);x.stroke();}
  if(i===me||!on){const lx=v.x+v.w-16,ly0=v.y+v.h*.34,lh=Math.min(v.h*.36,k*1.3);x.fillStyle='rgba(255,255,255,.1)';x.fillRect(lx-2,ly0,4,lh);
   ['STAND','SNEAK','LIMBO','CRAWL'].forEach((n,q)=>{const yy=ly0+lh*q/3;x.fillStyle=Math.abs(R.p-q)<.5?GOLD:'rgba(255,255,255,.3)';x.beginPath();x.arc(lx,yy,4,0,7);x.fill();if(v.w>300)outlined(x,n,lx-9,yy,{size:Math.max(9,size*.5),fill:Math.abs(R.p-q)<.5?GOLD:'rgba(255,255,255,.45)',stroke:INK,align:'right'});});
   x.fillStyle='#fff';x.beginPath();x.arc(lx,ly0+lh*R.p/3,6,0,7);x.fill();}}
 // ---- the race / the job ends
 function finish(){if(phase!=='play')return;phase='wait';
  const done=()=>{phase='end';endT=0;
   if(alone){endText=`${score[0]} · ${P[0].R.cleared} ROOM${P[0].R.cleared===1?'':'S'}${score[0]>best&&score[0]>0?' · NEW BEST':''}`;}
   else{const [a,b]=score;endText=a===b?'A DEAD HEAT':`${(s.players[a>b?0:1]?.name||'').toUpperCase()} GETS AWAY WITH IT`;}
   jingle([392,523,659,784,1047],{step:.11,type:'triangle',vol:.04});};
  if(on){nf.finish(score[me]);nf.remoteDone().then(v=>{if(v!=null)score[them]=v|0;done();});}else done();}
 // ---- frame
 s.frame(dtRaw=>{const dt=Math.min(.05,dtRaw),k=slowT>0?.4:1;slowT=Math.max(0,slowT-dt);dtNow=dt;t+=dt;fx.update(dt);nf?.tick(dt);workPlans(jobs.length?7:0);
  if(phase==='play'){const sd=dt*k;clock+=sd;
   for(const p of P){if(on&&p.i===them){const R=p.R;if(p.tx!=null&&!R.leap)R.x+=(p.tx-R.x)*Math.min(1,dt*12);if(R.leap)R.leap.t+=sd;if(p.card>0)p.card-=dt;R.caught=Math.max(0,R.caught-dt);p.alarm=Math.max(0,p.alarm-dt);continue;}stepThief(p.i,sd);}
   if(alone){if(P[0].done&&P[0].R.caught<=0)finish();}
   else if(clock>=raceLen)finish();}
  else if(phase==='end'){endT+=dt;if(endT>2.8){
   if(alone){const sc=score[0];saveBest(sc);soloFinish(s,sc,P[0].R.cleared,`Entrapment · ${P[0].R.cleared} rooms · ${sc}${sc>best&&sc>0?' · NEW BEST':''}`,sc>best&&sc>0);return;}
   s.finish(score.slice(0,2),`Entrapment: ${s.players[0].name} ${score[0]}, ${s.players[1].name} ${score[1]}.`);return;}}
  s.setScores(alone?[score[0]]:score);x.fillStyle='#050507';x.fillRect(0,0,s.W,s.H);fx.begin(x);
  for(let i=0;i<nP;i++){const v=vp(i);x.save();x.beginPath();x.rect(v.x,v.y,v.w,v.h);x.clip();drawRoom(i);x.restore();}
  if(nP===2){x.fillStyle=GOLD;const v=vp(1);if(v.x>0)x.fillRect(v.x-3,0,2,s.H);else x.fillRect(0,v.y-3,s.W,2);}
  fx.draw(x);fx.end(x);
  if(phase==='wait'||phase==='sync'||phase==='end'){const size=Math.min(s.W*.06,s.H*.06,40);x.fillStyle='rgba(5,5,8,.8)';x.fillRect(0,s.H/2-size,s.W,size*2);
   outlined(x,phase==='end'?endText:`Waiting for ${s.players[them]?.name||'them'}…`,s.W/2,s.H/2,{size,fill:GOLD,stroke:INK});}
 });
}
Object.assign(exports,{entrapment});
