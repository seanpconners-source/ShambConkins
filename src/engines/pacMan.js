// Pac-Maze (id pac-maze-duel, engine name 'pacmaze'): Pac-Man played like the arcade (ROADMAP R86). Rules and timing in
// src/engines/pac/sim.js (the 1980 game's speed tables, scatter/chase clock, fright times, ghost house, Elroy, the four
// ghost personalities, fruit, a bonus life at 10,000); three mazes of our own that change with the level, intermissions
// of our own after levels 2, 5 and 9 (and 13, 17), our own arcade-style sounds (siren that climbs as the dots go, waka,
// blue-ghost warble, eyes going home, death spiral; an original start jingle). Your head is the chomper, with a mouth.
// Modes:
//  * 1P Arcade, play alone (solo kind 'game'): the whole game, 3 lives, until it's over; beat your best (sc-pac-high).
//  * 1P vs CPU: you and a CPU chomper race through the same maze (the CPU plays player 2); ends when you're out.
//  * 2P one phone: both race through the same maze at once (P1 a finger on the left half, P2 the right; WASD / arrows),
//    every dot / ghost / fruit is points for whoever gets it, levels go on until both are out of lives.
//  * Board: the same race, 90 seconds.
//  * Online (s.online): the same race, each on their own phone. Player 1's phone (me 0) runs the ghosts, the fruit and
//    the level and streams them (~15/s); each phone moves only its own chomper and judges what touches it: dots
//    {d:[k,t]}, energizers (→ player 1's phone turns the ghosts blue), blue ghosts {ge:k}, fruit {fr}, its own deaths.
//    A dot both phones ate goes to the earlier time (rt() since nf.start, tie = player 1); the level ends when player 1's
//    phone has seen every dot go ({lv}); the game when both are out (finals swapped, like the other netField games).
const {clamp}=require("src/utils.js");
const {fullBleed}=require("src/engines/fullBleed.js");
const {directionGestures}=require("src/engines/directionGestures.js");
const {isCpu,cpuSkill}=require("src/engines/cpuKit.js");
const {netField}=require("src/engines/netField.js");
const {soloFinish,soloProgress}=require("src/solo.js");
const {audioContext,vibrate}=require("src/audio.js");
const {store}=require("src/state.js");
const P=require("src/engines/pac/sim.js");
const {W,H,DIRS}=P;
const GHOST_COL=['#ff2121','#ffb8ff','#21ffff','#ffb851'],PAC_COL=['#ffd21f','#ff8fd0'],WALL_COL={A:'#2b3bff',B:'#ff4a6a',C:'#21d0b0'};
const FRUIT_ICON={cherry:'🍒',strawberry:'🍓',orange:'🍊',apple:'🍎',melon:'🍈',rocket:'🚀',bell:'🔔',key:'🔑'};
const BOARD_SECS=90,HIGH_KEY='sc-pac-high';
const readHigh=()=>{try{return Math.max(0,+localStorage.getItem(HIGH_KEY)||0);}catch(e){return 0;}};
const saveHigh=v=>{try{if(v>readHigh())localStorage.setItem(HIGH_KEY,String(v));}catch(e){}};

// ---------------------------------------------------------------- sounds (all synthesized, our own)
function makeSound(){
 const on=()=>!!store.profile?.settings?.sound;let A=null,bus=null,loops={};
 const ctx=()=>{if(!on())return null;if(!A){A=audioContext();if(!A)return null;bus=A.createGain();bus.gain.value=.5;bus.connect(A.destination);}return A;};
 function blip(f,d,vol=.06,type='square',f2=null,at=0){const a=ctx();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.02);}
 // a looping voice: an oscillator whose pitch is swept by a second (LFO) oscillator
 function loop(name,{type='square',base=400,depth=120,rate=4,vol=.035}){const a=ctx();if(!a)return;const L=loops[name];
  if(L){L.o.frequency.setTargetAtTime(base,a.currentTime,.05);L.dg.gain.setTargetAtTime(depth,a.currentTime,.05);L.lfo.frequency.setTargetAtTime(rate,a.currentTime,.05);L.g.gain.setTargetAtTime(vol,a.currentTime,.03);return;}
  const o=a.createOscillator(),lfo=a.createOscillator(),dg=a.createGain(),g=a.createGain();o.type=type;o.frequency.value=base;lfo.type='triangle';lfo.frequency.value=rate;dg.gain.value=depth;
  lfo.connect(dg);dg.connect(o.frequency);g.gain.value=0;g.gain.setTargetAtTime(vol,a.currentTime,.03);o.connect(g);g.connect(bus);o.start();lfo.start();loops[name]={o,lfo,dg,g};}
 function stop(name){const L=loops[name];if(!L||!A)return;L.g.gain.setTargetAtTime(0,A.currentTime,.04);const t=A.currentTime+.3;try{L.o.stop(t);L.lfo.stop(t);}catch(e){}delete loops[name];}
 let waka=0;
 return {
  // the siren climbs in four steps as the maze empties (like the arcade, our own tones)
  siren(stage){loop('siren',{type:'triangle',base:[330,370,415,466][stage]||330,depth:[110,125,140,160][stage]||110,rate:[3.6,4.2,4.8,5.6][stage]||3.6,vol:.03});},
  blue(){loop('siren',{type:'square',base:180,depth:60,rate:9,vol:.022});},
  eyes(on){if(on)loop('eyes',{type:'sawtooth',base:900,depth:500,rate:14,vol:.018});else stop('eyes');},
  quiet(){stop('siren');stop('eyes');},
  waka(){waka^=1;blip(waka?260:480,.075,.05,'triangle',waka?480:260);},
  power(){blip(220,.18,.05,'square',660);},
  ghost(){blip(180,.32,.055,'sawtooth',1500);},
  fruit(){[660,880,1320].forEach((f,i)=>blip(f,.08,.045,'square',null,i*.06));},
  extra(){for(let i=0;i<6;i++)blip(i%2?1568:1175,.07,.04,'square',null,i*.09);},
  death(){for(let i=0;i<9;i++)blip(880-i*80,.12,.045,'square',440-i*40,i*.11);blip(120,.25,.06,'triangle',60,1.05);blip(120,.25,.06,'triangle',60,1.3);},
  // an original 4-second start tune (C-minor-ish arpeggios over a bass, square waves)
  intro(){const mel=[523,659,784,659,880,784,659,523,587,698,880,698,988,880,698,587,523,659,784,1046],bass=[131,131,175,175,147,147,196,196];
   mel.forEach((f,i)=>blip(f,.16,.04,'square',null,i*.2));bass.forEach((f,i)=>blip(f,.45,.05,'triangle',null,i*.5));},
  inter(){const m=[392,523,659,523,587,494,392,440,523,440];m.forEach((f,i)=>blip(f,.18,.035,'square',null,i*.24));},
  dispose(){for(const k of Object.keys(loops))stop(k);}};}

// ---------------------------------------------------------------- the engine
async function pacMan(s){
 const [c,x]=s.canvas(620,780,{fill:true});const fb=fullBleed(s,{bg:'#000'});
 const on=s.online||null,me=on?on.me:0,them=1-me,host=!on||me===0;
 const alone=!on&&!!s.solo&&(s.solo.kind==='game'||s.players.length<2),cpu=!on&&!alone&&isCpu(s),board=s.origin==='board';
 const nP=alone?1:2,names=s.players.map(p=>p.name||'Player'),best=Math.max(readHigh(),s.solo?.best||0);
 const snd=makeSound();s.cleanup(()=>snd.dispose());
 const g=P.makeGame({seed:s.seed+':pac',players:nP});
 let mode='intro',t=0,acc=0,inter=null,clock=0,ended=false,netBot=false,popups=[],flashT=0;
 s.shared=nP>1;s.updateScores?.();
 // ---- controls: swipe/drag (directionGestures), keys; online every touch steers this phone's chomper
 const controls=directionGestures(s,(i,dx,dy)=>{const d=dx<0?'l':dx>0?'r':dy<0?'u':'d',p=g.pacs[on?me:i];if(p)p.want=d;},{players:nP});
 s.resetOnPause?.(()=>{for(const p of g.pacs)p.want=p.dir;});
 // ---- online
 const claims=new Map(),ghostPts=[0,0];let remote=null,remoteSeen=0,theirOver=false;
 const rt=()=>on?(performance.now()-(t0||performance.now()))/1000:t;let t0=0;
 function claimDot(k,i,tm,pts=10){const prev=claims.get(k);if(!prev){claims.set(k,{i,tm,pts});return true;}
  if(prev.i!==i&&(tm<prev.tm||tm===prev.tm&&i===0)){claims.set(k,{i,tm,pts});return true;}return false;}
 const nf=on?netField(s,{hz:15,
  pack:()=>{const p=g.pacs[me],q={p:[+p.x.toFixed(2),+p.y.toFixed(2),p.dir,p.alive?1:0,+Math.max(0,p.dying).toFixed(2),g.lives[me],p.invuln>0?1:0],lv:g.level,sc:g.scores[me],ov:g.lives[me]<=0&&!p.alive?1:0};
   if(host){q.g=g.ghosts.map(gh=>[+gh.x.toFixed(2),+gh.y.toFixed(2),gh.dir,gh.state,gh.fright?1:0,gh.flash?1:0]);q.m=g.mode;q.ft=+g.frightT.toFixed(2);q.fr=g.fruit&&!g.fruit.taken?[g.fruit.kind,g.fruit.pts]:0;}return q;},
  unpack:(i,d)=>{if(!d||!Array.isArray(d.p))return;remote=d;remoteSeen=performance.now();const p=g.pacs[them];const [px,py,dir,alive,dying,lives]=d.p;
   if(Number.isFinite(px)&&Number.isFinite(py)){p.tx=px;p.ty=py;if(!p.seenOnce){p.x=px;p.y=py;p.seenOnce=true;}}if(DIRS[dir])p.dir=dir;p.alive=!!alive;p.dying=+dying||0;if(Number.isFinite(lives))g.lives[them]=lives;
   if(d.ov)theirOver=true;if(Number.isFinite(d.sc))g.scores[them]=d.sc;
   if(!host&&Array.isArray(d.g)){d.g.forEach((v,k)=>{const gh=g.ghosts[k];if(!gh||!Array.isArray(v))return;const [gx,gy,gd,st,fr,fl]=v;
     if(gh.localEyes&&performance.now()-gh.localEyes<1500&&st==='active'&&fr)return;   // just ate it here: wait for player 1's phone to agree
     gh.localEyes=0;gh.tx=gx;gh.ty=gy;if(Math.abs(gh.x-gx)>3)gh.x=gx;if(Math.abs(gh.y-gy)>3)gh.y=gy;gh.dir=gd;gh.state=st;gh.fright=!!fr;gh.flash=!!fl;});
    g.mode=d.m|0;g.frightT=+d.ft||0;g.fruit=d.fr?{kind:d.fr[0],pts:d.fr[1],t:5}:null;}},
  onEvent:e=>{
   if(Array.isArray(e.d)){const [k,tm]=e.d;if(!Number.isInteger(k))return;const mine=claims.get(k);if(claimDot(k,them,+tm||0)&&mine?.i===me)g.scores[me]-=mine.pts||10;
    if(g.dots.delete(k)){const big=g.power.delete(k);if(big&&host)P.energize(g,them);g.eaten++;P.dotEaten(g);
     if(host&&(g.eaten===70||g.eaten===170)){const [kind,pts]=P.fruitOf(g.level);g.fruit={kind,pts,t:9+g.rand()};}}}
   else if(Number.isInteger(e.ge)&&host){const gh=g.ghosts[e.ge];if(gh&&gh.fright&&gh.state==='active'){gh.fright=false;gh.flash=false;gh.state='eyes';gh.lastTile=-1;}}
   else if(e.fr&&host){if(g.fruit)g.fruit={...g.fruit,taken:true,t:1};}
   else if(Number.isInteger(e.lv)&&!host&&e.lv===g.level+1&&g.phase!=='clear'){g.phase='clear';g.phaseT=2.4;snd.quiet();}}}):null;
 // ---- layout: the maze fitted under the floating pills; HUD above/below when upright, in side columns when wide
 let L=null;function layout(){const Wd=s.W,Hd=s.H,top=(fb?.top||40)+4,wide=Wd>Hd*1.15;
  if(wide){const ts=Math.min((Hd-8)/H,(Wd-220)/W);const mw=ts*W,mh=ts*H;L={wide,ts,ox:(Wd-mw)/2,oy:Math.max(4,(Hd-mh)/2),hud:'side'};}
  else{const ts=Math.min(Wd/W,(Hd-top-70)/H);const mw=ts*W,mh=ts*H;L={wide,ts,ox:(Wd-mw)/2,oy:top+34+Math.max(0,(Hd-top-70-mh)/2),hud:'stack'};}
  L.key=[Wd,Hd,L.ts].join();return L;}
 // ---- maze picture (cached per maze, size and colour)
 let wallCv=null,wallKey='';
 function walls(white){const k=[g.M.id,L.key,white].join();if(wallKey===k)return wallCv;wallKey=k;const ts=L.ts,cv=document.createElement('canvas');cv.width=Math.ceil(ts*W)+2;cv.height=Math.ceil(ts*H)+2;const q=cv.getContext('2d');
  const isW=(r,cc)=>r>=0&&cc>=0&&r<H&&cc<W&&g.M.g[r][cc]==='#';const col=white?'#ffffff':WALL_COL[g.M.id]||'#2b3bff',lw=Math.max(1.5,ts*.14),pad=ts*.28;
  for(const [fill,sh] of [[col,0],['#000',lw]]){q.fillStyle=fill;q.beginPath();
   for(let r=0;r<H;r++)for(let cc=0;cc<W;cc++){if(!isW(r,cc))continue;const px=cc*ts,py=r*ts,p=pad+sh,rr=Math.max(1,ts*.32-sh);
    // edge of the picture: no inset where the wall runs off the maze (the outer border reads as one band)
    const l=cc===0?0:p,t2=r===0?0:p,rgt=cc===W-1?0:p,b=r===H-1?0:p;
    if(q.roundRect)q.roundRect(px+l,py+t2,ts-l-rgt,ts-t2-b,rr);else q.rect(px+l,py+t2,ts-l-rgt,ts-t2-b);
    if(isW(r,cc+1))q.rect(px+ts-p-rr-1,py+t2,2*(p+rr)+2,ts-t2-b);if(isW(r+1,cc))q.rect(px+l,py+ts-p-rr-1,ts-l-rgt,2*(p+rr)+2);
    if(isW(r,cc+1)&&isW(r+1,cc)&&isW(r+1,cc+1))q.rect(px+ts-p-1,py+ts-p-1,2*p+2,2*p+2);}
   q.fill();}
  // the house door
  q.fillStyle='#ffb8de';q.fillRect(13*ts,12*ts+ts*.38,2*ts,ts*.24);
  wallCv=cv;return cv;}
 const SX=v=>L.ox+v*L.ts,SY=v=>L.oy+v*L.ts;
 // ---- drawing pieces
 function drawGhost(gh,k,px,py,r){
  if(gh.state==='eyes'||gh.state==='entering'){eyes(px,py,r,gh.dir);return;}
  const blue=gh.fright,flash=blue&&gh.flash&&Math.floor(t*5)%2,body=blue?(flash?'#ffffff':'#2121ff'):GHOST_COL[k],wave=Math.floor(t*8)%2;
  x.fillStyle=body;x.beginPath();x.arc(px,py-r*.12,r,Math.PI,0);x.lineTo(px+r,py+r*.86);
  for(let q=0;q<4;q++){const xa=px+r-(q+.5)*r/2,xb=px+r-(q+1)*r/2;x.lineTo(xa,py+r*((wave^q%2)?.55:.86));x.lineTo(xb,py+r*.86);}x.closePath();x.fill();
  if(blue){x.fillStyle=flash?'#ff2121':'#ffd8c0';x.fillRect(px-r*.42,py-r*.32,r*.22,r*.22);x.fillRect(px+r*.2,py-r*.32,r*.22,r*.22);x.strokeStyle=x.fillStyle;x.lineWidth=Math.max(1.2,r*.1);x.beginPath();for(let q=0;q<=4;q++)x.lineTo(px-r*.6+q*r*.3,py+r*.28+(q%2?-1:1)*r*.1);x.stroke();}
  else eyes(px,py,r,gh.dir);}
 function eyes(px,py,r,dir){const d=DIRS[dir]||[0,0];for(const sd of [-1,1]){const ex=px+sd*r*.38,ey=py-r*.18;x.fillStyle='#fff';x.beginPath();x.ellipse(ex+d[0]*r*.06,ey+d[1]*r*.06,r*.25,r*.31,0,0,Math.PI*2);x.fill();x.fillStyle='#2121de';x.beginPath();x.arc(ex+d[0]*r*.15,ey+d[1]*r*.17,r*.13,0,Math.PI*2);x.fill();}}
 // your head is the chomper: the face is clipped by a Pac-Man mouth that opens and shuts as you move
 function drawPac(i,px,py,size,dir,open,{dying=0,alpha=1}={}){
  const a=Math.atan2((DIRS[dir]||[1,0])[1],(DIRS[dir]||[1,0])[0]),R=size/2;let m=open*.36*Math.PI;
  if(dying>0){m=Math.min(Math.PI*.999,.1+dying*Math.PI);}
  x.save();x.globalAlpha=alpha;x.beginPath();x.moveTo(px,py);x.arc(px,py,R*1.02,a+m,a-m+Math.PI*2);x.closePath();x.fillStyle=PAC_COL[i];x.fill();x.save();x.clip();
  s.sprite(x,i,px,py,size*1.08,{exact:true,still:true,noBadge:true,mood:dying>0?'sad':g.frightT>0?'win':undefined});x.restore();
  x.strokeStyle=PAC_COL[i];x.lineWidth=Math.max(1.5,size*.06);x.beginPath();x.moveTo(px,py);x.arc(px,py,R,a+m,a-m+Math.PI*2);x.closePath();x.stroke();x.restore();}
 function text(str,px,py,size,col,align='center',font='900'){x.font=`${font} ${Math.round(size)}px "Press Start 2P",ui-monospace,monospace`;x.textAlign=align;x.textBaseline='middle';x.fillStyle=col;x.fillText(str,px,py);}
 function draw(){
  const Wd=s.W,Hd=s.H;layout();x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,Wd,Hd);
  if(mode==='inter'&&inter){drawInter();return;}
  const ts=L.ts,clearFlash=g.phase==='clear'&&g.phaseT<1.8&&Math.floor(g.phaseT*5)%2===0;
  x.drawImage(walls(clearFlash),L.ox,L.oy);
  x.save();x.beginPath();x.rect(L.ox,L.oy,ts*W,ts*H);x.clip();
  // dots and energizers (energizers blink)
  x.fillStyle='#ffc8b0';const d=Math.max(2,ts*.22);
  for(const k of g.dots){const cc=k%W,r=Math.floor(k/W),px=SX(cc+.5),py=SY(r+.5);
   if(g.power.has(k)){if(Math.floor(t*4)%2===0||g.phase!=='play'){x.beginPath();x.arc(px,py,ts*.42,0,Math.PI*2);x.fill();}}else x.fillRect(px-d/2,py-d/2,d,d);}
  // fruit
  if(g.fruit&&!g.fruit.taken){x.font=`${Math.round(ts*1.6)}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(FRUIT_ICON[g.fruit.kind]||'🍒',SX(14),SY(17.5));}
  const showGhosts=g.phase==='play'||g.phase==='ready'||g.phase==='dying'&&g.phaseT>1.9;
  if(showGhosts)g.ghosts.forEach((gh,k)=>{const gx=gh.x,gy=gh.y;drawGhost(gh,k,SX(gx),SY(gy),ts*.82);if(gx>W-1)drawGhost(gh,k,SX(gx-W-1),SY(gy),ts*.82);});
  // chompers
  const size=ts*1.9;g.pacs.forEach((p,i)=>{if(!p.alive&&!(p.dying>0))return;if(g.phase==='dying'&&g.pacs.length===1&&g.phaseT>1.9){drawPac(i,SX(p.x),SY(p.y),size,p.dir,0);return;}
   const open=p.moved?Math.abs(Math.sin(p.mouth*Math.PI*1.4)):.15,dy=g.phase==='dying'?clamp(1-(g.phaseT-.3)/1.6,0,1):p.dying>0?clamp(1-p.dying/1.6,0,1):0,blink=p.invuln>0&&Math.floor(t*10)%2;
   if(dy>=1)return;drawPac(i,SX(p.x),SY(p.y),size,p.dir,open,{dying:dy,alpha:blink?.4:1});});
  for(const q of popups)text(String(q.pts),SX(q.x),SY(q.y),ts*.85,'#21ffff');
  x.restore();
  // centre messages (under the house, like the arcade)
  if(g.phase==='ready')text('READY!',SX(14),SY(17.5),ts*1.05,'#ffd21f');
  if(g.phase==='over'||mode==='over')text('GAME  OVER',SX(14),SY(17.5),ts*1.05,'#ff2121');
  if(g.phase==='ready'&&t<5&&g.level===1)text(g.M.name.toUpperCase(),SX(14),SY(11.5)-ts*2.2,ts*.7,'#21ffff');
  drawHud();}
 function drawHud(){const ts=L.ts,fs=Math.max(9,Math.min(16,ts*.95));
  const sc=g.scores,hi=Math.max(best,...sc);
  if(L.hud==='stack'){const y0=L.oy-26;text(nP>1?'1UP':'SCORE',L.ox+4,y0-12,fs*.8,PAC_COL[0],'left');text(String(sc[0]),L.ox+4,y0+4,fs,'#fff','left');
   text('HIGH SCORE',L.ox+ts*W/2,y0-12,fs*.8,'#fff');text(String(hi),L.ox+ts*W/2,y0+4,fs,'#fff');
   if(nP>1){text(on&&me===1?'YOU':'2UP',L.ox+ts*W-4,y0-12,fs*.8,PAC_COL[1],'right');text(String(sc[1]),L.ox+ts*W-4,y0+4,fs,'#fff','right');}
   const yb=L.oy+ts*H+16;livesRow(0,L.ox+4,yb,fs*1.4,'left');if(nP>1)livesRow(1,L.ox+ts*W-4,yb,fs*1.4,'right');fruitsRow(L.ox+ts*W/2,yb,fs*1.3);
   if(board)text(`${Math.max(0,Math.ceil(BOARD_SECS-clock))}s`,L.ox+ts*W/2,yb+fs*1.3,fs*.8,'#ffd21f');}
  else{const lx=L.ox/2,rx=L.ox+ts*W+(s.W-L.ox-ts*W)/2,y=L.oy+40;
   text(nP>1?'1UP':'SCORE',lx,y,fs*.8,PAC_COL[0]);text(String(sc[0]),lx,y+fs*1.3,fs,'#fff');livesRow(0,lx,y+fs*3,fs*1.4,'center');
   text('HIGH SCORE',lx,y+fs*5,fs*.7,'#fff');text(String(hi),lx,y+fs*6.2,fs*.9,'#fff');
   if(nP>1){text(on&&me===1?'YOU':'2UP',rx,y,fs*.8,PAC_COL[1]);text(String(sc[1]),rx,y+fs*1.3,fs,'#fff');livesRow(1,rx,y+fs*3,fs*1.4,'center');}
   fruitsRow(rx,s.H-30,fs*1.3);text(`LEVEL ${g.level}`,rx,s.H-30-fs*1.6,fs*.75,'#ffd21f');if(board)text(`${Math.max(0,Math.ceil(BOARD_SECS-clock))}s`,rx,s.H-30-fs*3,fs*.9,'#ffd21f');}}
 function livesRow(i,px,py,sz,align){const n=Math.max(0,g.lives[i]-(g.pacs[i]?.alive?1:0));const w=sz*1.1,x0=align==='left'?px+w/2:align==='right'?px-w/2-(n-1)*w:px-(n-1)*w/2;
  for(let k=0;k<Math.min(n,5);k++){x.save();x.beginPath();x.moveTo(x0+k*w,py);x.arc(x0+k*w,py,sz/2,Math.PI+.6,Math.PI-.6+Math.PI*2);x.closePath();x.fillStyle=PAC_COL[i];x.fill();x.restore();}}
 function fruitsRow(px,py,sz){const lv=g.level,list=[];for(let k=Math.max(1,lv-6);k<=lv;k++)list.push(P.fruitOf(k)[0]);x.font=`${Math.round(sz)}px Arial`;x.textAlign='center';x.textBaseline='middle';
  list.forEach((f,k)=>x.fillText(FRUIT_ICON[f],px+(k-(list.length-1)/2)*sz*1.05,py));}
 // ---- intermissions (our own little skits)
 function startInter(n){inter={n,t:0,len:n===2?7:6.5};mode='inter';snd.quiet();snd.inter();}
 function drawInter(){const Wd=s.W,Hd=s.H,ts=Math.min(Wd/22,Hd/30),y=Hd*.5,q=inter.t,n=inter.n,sz=ts*2.2,pac=(i,px,dir,big=1,op=1)=>drawPac(i,px,y,sz*big,dir,Math.abs(Math.sin(q*12))*op);
  text(`INTERMISSION ${n}`,Wd/2,Hd*.22,ts*.9,'#21ffff');
  if(n===1){// a ghost chases you off; then you come back the size of a house and it runs
   if(q<3.2){const px=Wd+sz-(q/3.2)*(Wd+sz*4);pac(0,px,'l');drawGhost({state:'active',dir:'l'},0,px+sz*1.6,y,ts*.95);}
   else{const k=(q-3.2)/3.2,px=-sz*3+k*(Wd+sz*6);drawGhost({state:'active',fright:true,dir:'r'},0,px+sz*2.4,y,ts*.95);pac(0,px,'r',2.2);}}
  else if(n===2){// the ghosts do a conga line through, the last one loses its sheet on a nail
   for(let k=0;k<4;k++){const px=Wd+sz-(q/5.6)*(Wd*1.6)+k*sz*1.3,bob=Math.sin(q*10+k)*ts*.4;if(k===3&&q>3.4){x.fillStyle='#ffb851';text('?!',px,y-ts*2,ts,'#fff');}drawGhost({state:'active',dir:'l'},k,px,y+bob,ts*.95);}
   x.fillStyle='#888';x.fillRect(Wd*.35,y+ts*.6,ts*.2,ts*.8);text('♪ ♫ ♪',Wd/2,y-ts*3,ts,'#ffd21f');}
  else{// a ghost sneaks past in a trench coat and hat; you spot it; it runs
   const px=Wd+sz-(q/6)*(Wd+sz*4),spot=q>2.8;drawGhost({state:'active',dir:'l'},0,px,y,ts*.95);
   x.fillStyle='#6b4a2a';x.fillRect(px-ts*1.05,y-ts*.15,ts*2.1,ts*1.1);x.fillStyle='#3a2a1a';x.fillRect(px-ts*.8,y-ts*1.35,ts*1.6,ts*.35);x.fillRect(px-ts*.5,y-ts*1.75,ts,ts*.45);
   pac(0,Wd*.2,spot?'r':'u');if(spot)text('!',Wd*.2,y-sz,ts*1.4,'#fff');}
  text('tap to skip',Wd/2,Hd*.86,ts*.5,'#ffffff80','center','700');}
 s.on(c,'pointerdown',()=>{if(mode==='inter'&&inter&&inter.t>.6)inter.t=inter.len;});
 // ---- events → sounds, popups, faces
 function onEvents(evs){for(const e of evs){
  if(e.type==='dot'){snd.waka();}
  else if(e.type==='power'){snd.power();s.react?.(e.p,'win',1.2);}
  else if(e.type==='ghost'){snd.ghost();popups.push({x:e.x,y:e.y,pts:e.pts,t:1});s.react?.(e.p,'win',1.2);}
  else if(e.type==='fruit'){snd.fruit();popups.push({x:14,y:17.5,pts:e.pts,t:1.6});}
  else if(e.type==='extra'){snd.extra();}
  else if(e.type==='death'){snd.quiet();snd.death();vibrate(25);s.react?.(e.p,'sad',2);}
  else if(e.type==='clear'){snd.quiet();}
  else if(e.type==='nextLevel'){claims.clear();if(e.inter&&!board&&!on)startInter(e.inter);}}}
 // ---- CPU / bots
 let botT=0;function bots(dt){botT-=dt;if(botT>0)return;botT=1/20;
  if(cpu){const sk=cpuSkill(s);if(Math.random()<.55+sk*.45)P.autopilot(g,1,sk);}
  if(netBot&&Math.random()<.6)P.autopilot(g,me,.35);if(s.debug?.autopilot)for(const p of g.pacs)if(!on||p.i===me)P.autopilot(g,p.i,.95);}
 // ---- the loop
 function tickOnce(){
  if(on){const p=g.pacs[them];if(Number.isFinite(p.tx)){if(Math.abs(p.tx-p.x)>3)p.x=p.tx;else p.x+=(p.tx-p.x)*.35;p.y+=(p.ty-p.y)*.35;p.moved=.1;p.mouth+=.05;}
   if(!host)for(const gh of g.ghosts){if(Number.isFinite(gh.tx)){gh.x+=(gh.tx-gh.x)*.3;gh.y+=(gh.ty-gh.y)*.3;}}}
  const evs=P.step(g,on?{remote:them+1,noGhosts:!host,noFreeze:true,noClear:true,only:me}:{});
  // online the game ends when both phones have sent their finals, never by this phone's copy of the other pac
  if(on&&g.phase==='over')g.phase='play';
  if(on){for(const e of evs){if((e.type==='dot'||e.type==='power')&&e.p===me){claimDot(e.k,me,rt(),e.type==='power'?50:10);nf.event({d:[e.k,+rt().toFixed(3)],big:e.type==='power'?1:0});}
    if(e.type==='ghost'&&e.p===me&&!host){const gh=g.ghosts[e.k];gh.localEyes=performance.now();nf.event({ge:e.k});}
    if(e.type==='fruit'&&e.p===me&&!host)nf.event({fr:1});}
   if(host&&g.phase==='play'&&!g.dots.size)nextNetLevel();}
  onEvents(evs);
  for(const q of popups)q.t-=1/60;popups=popups.filter(q=>q.t>0);}
 function nextNetLevel(){nf.event({lv:g.level+1});g.phase='clear';g.phaseT=2.4;snd.quiet();}
 function music(){if(mode!=='play'||g.phase!=='play'){if(g.phase!=='play')snd.quiet();return;}
  snd.eyes(g.ghosts.some(q=>q.state==='eyes'||q.state==='entering'));
  if(g.frightT>0)snd.blue();else{const left=g.dots.size/g.M.total;snd.siren(left>.66?0:left>.33?1:left>.15?2:3);}}
 s.frame(dt=>{dt=Math.min(dt,.1);t+=dt;
  if(mode==='inter'&&inter){inter.t+=dt;if(inter.t>=inter.len){inter=null;mode='play';}draw();return;}
  if(mode==='play'){bots(dt);acc+=dt;let n=0;while(acc>=1/60&&n<6){acc-=1/60;n++;tickOnce();if(mode!=='play')break;}if(g.phase==='play')clock+=dt;
   if(on&&nf&&g.phase!=='intro')nf.tick(dt);music();checkEnd();}
  draw();
  s.setScores(nP>1?g.scores.slice(0,2):[g.scores[0],0]);
  if(alone)soloProgress(s,g.scores[0],g.level-1,`Pac-Maze · level ${g.level} · ${g.scores[0].toLocaleString()}`);
  s.debug={engine:'pacmaze',game:g,mode,phase:g.phase,level:g.level,scores:g.scores,lives:g.lives,controls,autopilot:s.debug?.autopilot||false,
   skipLevel:()=>{g.dots.clear();g.power.clear();},die:i=>{const p=g.pacs[i|0];if(p&&p.alive)P.kill(g,p,null);},inter:k=>startInter(k||1),
   net:on?{host,remote:!!remote,claims:claims.size,level:g.level,ended,theirOver,fin:nf.fin!==undefined}:null,bot:on?()=>{netBot=true;return 'bot';}:null};});
 function checkEnd(){if(ended)return;
  const youOut=g.lives[me]<=0&&!g.pacs[me].alive;
  if(board&&clock>=BOARD_SECS){void finishGame('time');return;}
  if(on){if(youOut&&!(g.pacs[me].dying>0)){void finishGame('out');}return;}
  if(g.phase==='over'||cpu&&g.lives[0]<=0&&!g.pacs[0].alive)void finishGame('over');}
 async function finishGame(why){if(ended)return;ended=true;if(!on)mode='over';snd.quiet();
  for(const v of g.scores)saveHigh(v);
  if(on){nf.finish({sc:g.scores[me]});const r=await nf.remoteDone();if(!s.alive)return;if(r&&Number.isFinite(r.sc))g.scores[them]=r.sc;
   setTimeout(()=>{if(s.alive)s.finish(g.scores.slice(0,2),`Pac-Maze · ${g.scores[0].toLocaleString()} – ${g.scores[1].toLocaleString()}`);},1500);return;}
  await new Promise(r=>setTimeout(r,1800));if(!s.alive)return;
  if(alone){const sc=g.scores[0];soloFinish(s,sc,g.level-1,`Pac-Maze · level ${g.level} · ${sc.toLocaleString()}${sc>best?' · NEW HIGH SCORE':''}`,sc>best&&sc>0);return;}
  s.finish(g.scores.slice(0,2),`Pac-Maze · level ${g.level} · ${g.scores[0].toLocaleString()} – ${g.scores[1].toLocaleString()}`);}
 // ---- start
 const intro=alone?`Pac-Maze, played like the arcade. Swipe to steer (or arrows / WASD); eat every dot to clear the maze. Energizers turn the ghosts blue for a few seconds: eat them for 200, 400, 800, 1600. Three lives, a bonus life at 10,000. The ghosts get faster every level.${best?` High score: ${best.toLocaleString()}.`:''}`
  :on?`Race ${names[them]} through the same maze, each on your own phone. Every dot, blue ghost and fruit is points for whoever gets it first. Three lives each; the ghosts chase whoever is nearer.`
  :cpu?`Race ${names[1]} through the same maze. Every dot, blue ghost and fruit is points for whoever gets it first. Three lives each; the game ends when you're out.`
  :`Race through the same maze at once: ${names[0]} steers with a finger on the left half (or WASD), ${names[1]} on the right (or the arrows). Every dot, blue ghost and fruit is points for whoever gets it. Three lives each${board?`, ${BOARD_SECS} seconds`:'; levels go on until you are both out'}.`;
 draw();s.debug={engine:'pacmaze',game:g,mode,phase:g.phase,level:g.level};
 if(!await s.pass(0,intro,on?'Ready — chomp!':alone?'Insert coin':'Both ready — chomp!'))return;
 if(on){mode='sync';await nf.start('go');if(!s.alive)return;t0=performance.now();}
 mode='play';snd.intro();
}
Object.assign(exports,{pacMan});
