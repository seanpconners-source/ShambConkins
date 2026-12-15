// LITTLE BUFF BOYS (I Think You Should Leave, S2E1): the Little Buff Boys Competition as a two-player party game.
// The sketch: a corporate event (George X employees at banquet tables); Mason's Traveling Corporate Competitions puts
// on the Little Buff Boys Competition. The sweaty MC sings the theme, the boys run out in their "goose suits" (fake
// muscles: "it's an old circus term"), he drags the boss, Calvin Trempane, up on stage ("everybody clap, so he's gotta
// come up") and makes him the one and only body judge. Cal doesn't want to, can't pick ("this is not a regular
// Tuesday"), the host loses it ("stop the music, HARD!") and Cal's pick, Troll Boy, can't be it (he knows why).
// YOU ARE THE BOYS: each player is a little buff boy wearing their own face; the host, Cal, Little Goliath and Troll
// Boy are the show's. The show, in order:
//   OPEN          curtain, the host sings the theme (badly, karaoke words), the boys run out: "What a crop!"
//   CLAP HIM UP   Cal won't come up: tap like crazy, everybody clap so he's gotta come up (claps = points).
//   1 SHOW 'EM    "show 'em what you got": the host calls poses on the beat, swipe each arrow as it hits the line.
//   2 GOOSE 'EM   "we goose them a little bit": tap to pump your goose suit up, swipe UP to flex and bank it before
//                 it POPS (hidden limit per set).
//   3 STOP THE MUSIC. HARD!  HOLD to flex while the band plays; when he yells STOP THE MUSIC, let go AT ONCE (fakes!).
//   HYDRATION     between rounds the drenched host wants his giant jug: first to tap when he yells WATER! wins.
//   THE PICK      Cal can't pick: his eyes wander over the line-up; flex (tap) while he looks at YOUR boy. He says
//                 Troll Boy (it can't be Troll Boy), then points at the boy who caught his eye most.
// Cal holds up score cards (reluctantly) after each round; points decide the winner.
// Play: two on one phone (P1 left/bottom-left half, P2 right), vs CPU, board (short show), online (each on their own
// phone: the same show from the shared seed, each phone judges its own boy, netField snapshots for the other boy).
// Art: src/data/buffSprites.js slots (photoreal drop-ins), drawn stand-ins in src/engines/buff/art.js.
const {fullBleed}=require("src/engines/fullBleed.js");
const {Fx,outlined,rr,PCOL}=require("src/engines/arenaKit.js");
const {isCpu,cpuSkill}=require("src/engines/cpuKit.js");
const {netField}=require("src/engines/netField.js");
const {seededRandom}=require("src/utils.js");
const HF=require("src/headFacts.js");
const R=require("src/engines/buff/rules.js");
const A=require("src/engines/buff/art.js");
const SND=require("src/engines/buff/sound.js");
const BS=require("src/data/buffSprites.js");
const INK='#14060e',GOLD='#ffd23f';
// Lines. Short catchphrases from the sketch, the rest our own in the same spirit.
const LINES={
 crop:['What a crop! That\'s a big crop!','They\'ve been working on these little bodies all year long!'],
 praise:['Look at this guy\'s horse chest!','Look at this little brick shithouse!','Looking at the old meathead!','You\'re dumb as bricks, ain\'t you?!','What a crop! That\'s the crop!','Big boy! BIG BOY!','Look at those GUNS!'],
 pump:['Goose him! GOOSE HIM!','A little more goose!','That\'s why we say goose suit!','Get that suit nice and goosed!'],
 pop:['OH! HE\'S UN-GOOSED!','The suit\'s gone! The suit is GONE!','Somebody grab the stuffing!'],
 water:['I\'m sweating like crazy up here!','Somebody gimme the water!','I gotta stay wet up here!'],
 music:['Hit it!','Music!','And flex!','Show \'em!'],
 calCard:['I really don\'t want to do this.','Is… that good?','I guess… those?','Are these kids okay?','Can I sit down now?','I don\'t know what I\'m looking at.'],
 pick:['Who\'s the best little body?','Who\'s the carved ham up here?','Who\'s the carve of beef, hmm?']};
const pickL=(Rn,k)=>{const a=LINES[k];return a[Math.floor(Rn()*a.length)];};

async function buffBoys(s){
 const [c,x]=s.canvas(900,600,{fill:true});const fb=fullBleed(s,{bg:'#0b0510'});s.shared=true;s.updateScores();
 const on=!!s.online,me=on?s.online.me:0,them=1-me,cpu=!on&&isCpu(s),board=s.origin==='board';
 const seed='buff:'+Math.floor(s.random()*1e9),Rn=seededRandom(seed+':lines'),Rc=seededRandom(seed+':cpu'),skill=cpu?.25+.7*cpuSkill(s):.6;
 const N={flex:board?14:22,sets:board?2:R.PUMP.sets,cuts:board?3:R.STOP.cuts,water:board?1:2};
 const fx=new Fx(),score=[0,0],rounds=[[],[]];let t=0,phase='load',banner=null,bubble=null;
 const P=[0,1].map(i=>({i,pose:'stand',poseT:0,pump:0,popped:false,banked:false,set:0,sets:[],combo:0,claps:0,eye:0,eyeT:0,
  hold:false,holdAcc:0,freeze:null,freezeT:0,x:0,tx:0,lastGrade:null,gradeT:0,react:0,water:null,early:false,hidden:true,done:false}));
 const host={x:-.2,tx:.2,pose:'walk-1',sweat:.2,flip:false};
 // Cal: 'seat' at a banquet table in front, 'walk' up (k 0..1), 'stage' standing at the judge spot
 const cal={where:'seat',k:0,pose:'sit'};
 const extras=[{who:'goliath',x:.33,pose:'stand',poseT:0},{who:'troll',x:.75,pose:'stand',poseT:0}];let extrasOn=false;
 let curtain=0,crown=-1,cards=null,karaoke=null,round=null,gaze=-1;
 const human=i=>!(cpu&&i===1)&&!(on&&i===them);
 const local=i=>!on||i===me;
 // ---------------------------------------------------------------- layout
 let L=null;
 function layout(){
  const W=s.W,H=s.H,top=Math.max(6,(fb.top||0)),wide=W>H*1.15;
  let S,lanes;
  const solo=on||cpu;// one lane for the one local player
  if(wide){const lw=solo?W*.34:W*.27;if(solo){S={x:0,y:0,w:W-lw,h:H};lanes=[null,null];lanes[on?me:0]={x:W-lw,y:top+34,w:lw,h:H-top-34};}
   else{S={x:lw,y:0,w:W-2*lw,h:H};lanes=[{x:0,y:top+34,w:lw,h:H-top-34},{x:W-lw,y:top+34,w:lw,h:H-top-34}];}}
  else{const sh=Math.round(H*(solo?.6:.56));S={x:0,y:0,w:W,h:sh};const ly=sh,lh=H-sh;
   if(solo){lanes=[null,null];lanes[on?me:0]={x:0,y:ly,w:W,h:lh};}else lanes=[{x:0,y:ly,w:W/2,h:lh},{x:W/2,y:ly,w:W/2,h:lh}];}
  const floorY=S.y+S.h*(wide?.84:.86);
  L={W,H,top,wide,S,lanes,floorY,boyH:Math.min(S.h*.42,S.w*.28),hostH:Math.min(S.h*.64,S.w*.42)};return L;
 }
 // ---------------------------------------------------------------- input: down = tap (at once), a move past the line = swipe, up = lift
 const ptrs=new Map();
 function ownerAt(px,py){if(on)return me;if(cpu)return 0;const ln=L.lanes;for(let i=0;i<2;i++){const r=ln[i];if(r&&px>=r.x&&px<r.x+r.w&&py>=r.y&&py<r.y+r.h)return i;}return px<L.W/2?0:1;}
 const pt=ev=>{const r=c.getBoundingClientRect();return {x:(ev.clientX-r.left)*s.W/r.width,y:(ev.clientY-r.top)*s.H/r.height};};
 s.on(c,'pointerdown',ev=>{if(s.paused||!L)return;const p=pt(ev),o=ownerAt(p.x,p.y);try{c.setPointerCapture(ev.pointerId);}catch(e){}ptrs.set(ev.pointerId,{o,x0:p.x,y0:p.y,sw:false});ev.preventDefault();input(o,'tap');});
 s.on(c,'pointermove',ev=>{const d=ptrs.get(ev.pointerId);if(!d||d.sw)return;const p=pt(ev),dx=p.x-d.x0,dy=p.y-d.y0,th=Math.max(20,Math.min(L.W,L.H)*.045);
  if(Math.hypot(dx,dy)>th){d.sw=true;input(d.o,Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'));}});
 const lift=ev=>{const d=ptrs.get(ev.pointerId);ptrs.delete(ev.pointerId);if(d&&![...ptrs.values()].some(q=>q.o===d.o))input(d.o,'lift');};s.on(c,'pointerup',lift);s.on(c,'pointercancel',lift);
 const KEYS={a:[0,'left'],d:[0,'right'],w:[0,'up'],s:[0,'down'],' ':[0,'tap'],arrowleft:[1,'left'],arrowright:[1,'right'],arrowup:[1,'up'],arrowdown:[1,'down'],enter:[1,'tap']};
 s.on(document,'keydown',ev=>{if(s.paused||!s.alive||ev.repeat)return;const k=KEYS[String(ev.key).toLowerCase()];if(!k)return;ev.preventDefault();const o=on?me:cpu?0:k[0];input(o,k[1]);});
 s.on(document,'keyup',ev=>{const k=KEYS[String(ev.key).toLowerCase()];if(!k||k[1]!=='tap')return;const o=on?me:cpu?0:k[0];input(o,'lift');});
 let skipReq=false;
 function input(i,g){if(!human(i))return;if(g==='lift'&&phase!=='stop')return;if(phase==='show'){skipReq=true;return;}const h=handlers[phase];if(h)h(i,g,t);}
 const handlers={};
 // ---------------------------------------------------------------- timing helpers (game clock, stops while paused)
 const timers=[];const sleep=sec=>new Promise(r=>timers.push({at:t+sec,r}));
 async function show(sec,skippable=true){phase='show';skipReq=false;const end=t+sec;while(t<end&&s.alive){if(skippable&&skipReq&&t>end-sec+.5)break;await sleep(.05);}}
 const VOICE={host:{pitch:165},cal:{pitch:118},troll:{pitch:260}};
 const say=(k,{who='host',shout=false,line=null}={})=>{const text=line||pickL(Rn,k);bubble={text,t:2.6,who};SND.say(text,{pitch:VOICE[who]?.pitch||150,shout});return text;};
 // one line of the scene: who says it, then wait (tap hurries it)
 async function talk(who,line,{shout=false,pose=null,calPose=null,sec=null}={}){if(!s.alive)return;if(pose)host.pose=pose;if(calPose)cal.pose=calPose;
  const d=sec??Math.min(3.2,1.1+line.length*.045);say(null,{who,line,shout});bubble.t=d+.2;await show(d,true);}
 const setBanner=(a,b,d=2.2)=>{banner={a,b,t:d,max:d};};
 const pose=(i,p,d=.6)=>{P[i].pose=p;P[i].poseT=d;};
 const addScore=(i,v,label,col)=>{score[i]+=v;rounds[i][rounds[i].length-1]=(rounds[i][rounds[i].length-1]||0)+v;s.setScores([score[0],score[1]]);
  if(label){const b=boyPos(i);fx.pop(b.x,b.y-L.boyH*.9,label,{color:col||PCOL[i],stroke:INK,size:Math.max(14,L.boyH*.13),life:1});}};
 // online: one value each per tag, both phones end up with both
 const xch=new Map();const xwait=new Map();
 function exchange(tag,v){nf?.event({x:[tag,v]});return new Promise(r=>{const got=()=>{const m=xch.get(tag);if(m!==undefined)return r(m);if(!nf||nf.gone)return r(null);xwait.set(tag,got);};got();});}
 const nf=on?netField(s,{hz:10,
  pack:i=>{const p=P[i];return {sc:score[i],po:p.pose,pu:+p.pump.toFixed(3),pp:p.popped?1:0,cl:p.claps,ey:p.eye,h:p.hold?1:0,fz:p.freezeT>0?p.freeze:0,gr:p.gradeT>0?p.lastGrade:0};},
  unpack:(i,d)=>{const p=P[i];score[i]=d.sc|0;s.setScores([score[0],score[1]]);if(d.po&&d.po!==p.pose)pose(i,d.po,.6);p.pump=+d.pu||0;if(d.pp&&!p.popped){p.popped=true;SND.SFX.pop();fx.shake(6);}if(!d.pp)p.popped=false;
   p.claps=d.cl|0;p.eye=d.ey|0;p.hold=!!d.h;if(d.fz&&d.fz!==p.freeze){p.freeze=d.fz;p.freezeT=1.2;}if(d.gr&&d.gr!==p.lastGrade){p.lastGrade=d.gr;p.gradeT=.6;}},
  onEvent:e=>{if(Array.isArray(e?.x)){xch.set(e.x[0],e.x[1]);const w=xwait.get(e.x[0]);if(w){xwait.delete(e.x[0]);w();}}}}):null;
 s.debug={get phase(){return phase;},P,score,rounds,seed,cal,extras,get round(){return round;},get gaze(){return gaze;},skip(){skipReq=true;},
  get bot(){if(!on)return '';P[me].bot=true;return 'drive';},auto(i=0){P[i].bot=true;}};
 // ---------------------------------------------------------------- the stage
 const boyPos=i=>{const l=L||layout(),S=l.S;return {x:S.x+S.w*(.45+i*.17)+P[i].x*S.w,y:l.floorY};};
 const extraPos=e=>{const l=L||layout(),S=l.S;return {x:S.x+S.w*e.x+(extrasOn?0:(e.x<.5?-1:1)*S.w*.6),y:l.floorY-S.h*.045};};
 const calSpot=()=>{const S=L.S;return {x:S.x+S.w*.9,y:L.floorY+S.h*.02,h:L.hostH*.9};};
 const calSeat=()=>{const S=L.S,h=L.boyH*1.2;return {x:S.x+S.w*.3,y:S.y+S.h+h*.32,h};};
 function calPos(){if(cal.where==='seat')return calSeat();const a=calSeat(),b=calSpot();if(cal.where==='stage')return b;const k=cal.k,e=k*k*(3-2*k);
  return {x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e-Math.sin(k*Math.PI)*L.S.h*.04,h:a.h+(b.h-a.h)*e};}
 const face=i=>(g,fx_,fy,d,p)=>{const p_=P[i];const m=p_.popped||p==='popped'?'sad':p==='sad'?'sad':p==='win'?'win':p_.gradeT>0&&p_.lastGrade==='miss'?'sad':p==='pump'?'angry':p_.react>0?'win':'normal';
  HF.drawFace(s,g,i,fx_,fy,d,m,i===0?1:-1,.74);};
 function speakerPos(who){const S=L.S;if(who==='cal'){const c_=calPos();return {x:c_.x,y:c_.y-c_.h*1.02};}
  if(who==='troll'){const e=extraPos(extras[1]);return {x:e.x,y:e.y-L.boyH*1.15};}
  return {x:S.x+S.w*Math.max(.05,Math.min(.95,host.x)),y:L.floorY-L.hostH*1.02};}
 function spotlight(px,py,w){x.save();x.globalCompositeOperation='lighter';const g=x.createLinearGradient(0,L.S.y,0,py);g.addColorStop(0,'rgba(255,245,200,.1)');g.addColorStop(1,'rgba(255,245,200,.6)');
  x.fillStyle=g;x.beginPath();x.moveTo(px-w*.15,L.S.y);x.lineTo(px+w*.15,L.S.y);x.lineTo(px+w*.6,py);x.lineTo(px-w*.6,py);x.closePath();x.fill();
  x.fillStyle='rgba(255,245,200,.5)';x.beginPath();x.ellipse(px,py,w*.6,w*.12,0,0,7);x.fill();x.restore();}
 function drawStage(){
  const S=L.S;x.save();x.beginPath();x.rect(S.x,S.y,S.w,S.h);x.clip();
  A.drawStage(x,S,t,{floorY:L.floorY});
  if(gaze>=0){x.fillStyle='rgba(0,0,0,.4)';x.fillRect(S.x,S.y,S.w,S.h);const tp=gaze<2?boyPos(gaze):extraPos(extras[gaze-2]);spotlight(tp.x,tp.y,L.boyH*.7);}
  // the other boys stand a step back
  for(const e of extras){const ep=extraPos(e);if(Math.abs(ep.x-S.x-S.w/2)>S.w*.75)continue;A.drawExtra(x,ep.x,ep.y,L.boyH*.94,e.who,e.poseT>0||e.pose==='sad'?e.pose:'stand',{t});}
  if(host.x>-.15&&host.x<1.15)A.drawHost(x,S.x+S.w*host.x,L.floorY-S.h*.02,L.hostH,host.pose,{t,sweat:host.sweat,flip:host.flip});
  const calFront=cal.where==='seat'||(cal.where==='walk'&&cal.k<.5);
  if(!calFront){const cp=calPos();A.drawCal(x,cp.x,cp.y,cp.h,cal.pose,{t,cards,flip:cal.pose==='point'});}
  for(const i of [0,1]){const p=P[i];if(p.hidden)continue;const b=boyPos(i),h=L.boyH;
   const pp=p.popped?'popped':p.pose;
   A.drawBoy(x,b.x,b.y,h,pp,{side:i,face:face(i),pump:p.pump,t});
   const lab=p.freezeT>0?p.freeze:p.gradeT>0?(p.lastGrade==='perfect'?'PERFECT!':p.lastGrade==='good'?'GOOD':'MISS'):null;
   if(lab){const sz=Math.max(14,h*.12),bad=/MISS|STILL FLEX|LATE/.test(lab);outlined(x,lab,b.x,b.y-h*1.02,{size:sz,fill:bad?'#ff6060':/PERFECT|FROZE/.test(lab)?GOLD:'#8cf',stroke:INK,alpha:Math.min(1,(p.freezeT||p.gradeT)*3)});}
   if(crown===i){const cy=b.y-h*.98;x.font=`${h*.2}px serif`;x.textAlign='center';x.fillText('👑',b.x,cy);}}
  A.drawCrowd(x,S,S.y+S.h*.9,t,{hype:hype});
  if(calFront){const cp=calPos();A.drawCal(x,cp.x,cp.y,cp.h,cal.where==='seat'?'sit':cal.pose,{t});}
  A.drawCurtain(x,S,curtain);
  if(karaoke)drawKaraoke();
  if(bubble&&bubble.t>0)drawBubble();
  x.restore();
 }
 let hype=0;
 function drawBubble(){const S=L.S,sz=Math.max(13,Math.min(S.w*.034,22));x.font=`900 ${sz}px ${A.FONT}`;const words=bubble.text.split(' '),maxW=S.w*.46,lines=[];let cur='';
  for(const w of words){const tt=cur?cur+' '+w:w;if(x.measureText(tt).width>maxW&&cur){lines.push(cur);cur=w;}else cur=tt;}lines.push(cur);
  const w=Math.max(...lines.map(l=>x.measureText(l).width))+sz*1.2,h=lines.length*sz*1.25+sz*.8;const sp=speakerPos(bubble.who);
  let bx=sp.x,by=sp.y-h;const tipX=bx,tipY=sp.y;
  bx=Math.max(S.x+w/2+6,Math.min(S.x+S.w-w/2-6,bx+(bubble.who==='cal'?-w*.25:w*.25)));by=Math.max(L.top+Math.max(13,Math.min(S.w*.032,20))*3+8,Math.min(L.floorY-h,by));
  const col=bubble.who==='cal'?'#e8eefc':bubble.who==='troll'?'#e6ffe8':'#fff';
  x.globalAlpha=Math.min(1,bubble.t*4);x.fillStyle=col;x.strokeStyle=INK;x.lineWidth=3;rr(x,bx-w/2,by,w,h,sz*.6);x.fill();x.stroke();
  if(tipY>by+h+4){const tx=Math.max(bx-w/2+sz,Math.min(bx+w/2-sz,tipX));x.beginPath();x.moveTo(tx-sz*.4,by+h-1);x.lineTo(tx+sz*.4,by+h-1);x.lineTo(tipX,Math.min(tipY,by+h+sz*1.4));x.closePath();x.fill();x.stroke();x.fillRect(tx-sz*.38,by+h-4,sz*.76,5);}
  x.fillStyle=INK;x.textAlign='center';x.textBaseline='middle';lines.forEach((l,k)=>x.fillText(l,bx,by+sz*.4+sz*1.25*(k+.5)));
  const nm={host:'',cal:'CAL',troll:'TROLL BOY'}[bubble.who];if(nm)outlined(x,nm,bx-w/2+sz*.4,by-1,{size:sz*.62,fill:bubble.who==='cal'?'#9fc0ff':'#8f8',stroke:INK,align:'left'});
  x.globalAlpha=1;}
 function drawKaraoke(){const S=L.S,k=karaoke,el=t-k.t0,line=[...k.lines].reverse().find(l=>el>=l.t-.2)||k.lines[0];if(!line)return;
  let sz=Math.max(14,Math.min(S.w*.05,34));const y=L.floorY+(S.y+S.h-L.floorY)*.5;x.font=`900 ${sz}px ${A.FONT}`;const words=line.syl.map(q=>q.text);let tw=x.measureText(words.join(' ')).width;if(tw>S.w*.9){sz*=S.w*.9/tw;x.font=`900 ${sz}px ${A.FONT}`;tw=x.measureText(words.join(' ')).width;}
  x.fillStyle='rgba(0,0,0,.55)';rr(x,S.x+S.w/2-tw/2-sz*.6,y-sz*.85,tw+sz*1.2,sz*1.7,sz*.4);x.fill();let px=S.x+S.w/2-tw/2;
  line.syl.forEach(q=>{const w=x.measureText(q.text+' ').width,lit=el>=q.t;x.textAlign='left';x.textBaseline='middle';x.fillStyle=lit?GOLD:'#fff';x.fillText(q.text,px,y);
   if(el>=q.t&&el<q.t+q.d){x.fillStyle='#ff4a6a';x.beginPath();x.arc(px+x.measureText(q.text).width/2,y-sz*.85-Math.abs(Math.sin((el-q.t)/q.d*Math.PI))*sz*.5,sz*.18,0,7);x.fill();}px+=w;});}
 // ---------------------------------------------------------------- lanes (controls)
 const fitText=(text,px,py,maxW,o)=>{x.font=`900 ${o.size}px ${A.FONT}`;const w=x.measureText(text).width;outlined(x,text,px,py,w>maxW?{...o,size:o.size*maxW/w}:o);};
 function laneFrame(i,title){const r=L.lanes[i];if(!r)return null;x.fillStyle='rgba(10,4,16,.92)';x.fillRect(r.x,r.y,r.w,r.h);x.strokeStyle=PCOL[i];x.lineWidth=3;x.strokeRect(r.x+2,r.y+2,r.w-4,r.h-4);
  const sz=Math.max(11,Math.min(r.w*.06,17));outlined(x,`${(s.players[i]?.name||'P'+(i+1)).toUpperCase()} · ${score[i]}`,r.x+10,r.y+sz*.9,{size:sz,fill:PCOL[i],stroke:INK,align:'left'});
  if(title){x.font=`900 ${sz*.85}px ${A.FONT}`;const tw=x.measureText(title).width,mw=r.w*.44;outlined(x,title,r.x+r.w-10,r.y+sz*.9,{size:sz*.85*Math.min(1,mw/tw),fill:'#fff',stroke:INK,align:'right'});}return {...r,sz};}
 const ARROW={up:-Math.PI/2,down:Math.PI/2,left:Math.PI,right:0},DCOL={up:'#ff5a7a',down:'#ffc23f',left:'#4ad4ff',right:'#7dff6a'};
 function arrow(cx,cy,sz,dir,col,alpha=1){x.save();x.globalAlpha=alpha;x.translate(cx,cy);x.rotate(ARROW[dir]);x.fillStyle=col;x.strokeStyle=INK;x.lineWidth=Math.max(2,sz*.08);
  x.beginPath();x.moveTo(sz*.5,0);x.lineTo(0,-sz*.42);x.lineTo(0,-sz*.18);x.lineTo(-sz*.45,-sz*.18);x.lineTo(-sz*.45,sz*.18);x.lineTo(0,sz*.18);x.lineTo(0,sz*.42);x.closePath();x.fill();x.stroke();x.restore();}
 function drawLane(i){if(!L.lanes[i])return;const R_=round,F=laneFrame(i,R_?.name||'');if(!F)return;if(R_&&phase!=='show')R_.draw?.(i,F);
  else outlined(x,phase==='show'?'TAP TO SKIP':'GET READY…',F.x+F.w/2,F.y+F.h*.55,{size:Math.max(11,F.sz),fill:'rgba(255,255,255,.55)',stroke:INK});}
 // ---------------------------------------------------------------- ROUND 1: SHOW 'EM WHAT YOU GOT
 async function flexRound(){
  const chart=R.flexChart(seed,N.flex),speed=()=>L.lanes.find(Boolean).h*.5;let t0=0;
  const st=[0,1].map(()=>({next:0,res:chart.map(()=>null)}));
  round={name:'SHOW \'EM',draw(i,F){const hy=F.y+F.h*.8,el=t-t0,sz=Math.min(F.w*.24,F.h*.26);
    x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=3;x.beginPath();x.moveTo(F.x+8,hy);x.lineTo(F.x+F.w-8,hy);x.stroke();
    arrow(F.x+F.w/2,hy,sz*1.05,'up','rgba(255,255,255,.08)');
    chart.forEach((cl,k)=>{const dy=(cl.t-el)*speed(),y=hy-dy;if(y<F.y+F.sz*1.6-sz/2||y>F.y+F.h+sz)return;const res=st[i].res[k];
     if(res){if(el-cl.t>.6)return;outlined(x,res==='perfect'?'PERFECT':res==='good'?'GOOD':'MISS',F.x+F.w/2,hy-sz*.75,{size:F.sz*1.1,fill:res==='miss'?'#ff6060':res==='perfect'?GOLD:'#8cf',stroke:INK,alpha:1-(el-cl.t)/.6});if(res!=='miss')return;}
     arrow(F.x+F.w/2,y,sz,cl.dir,DCOL[cl.dir],res==='miss'?.35:1);
     if(F.w>150&&!res)outlined(x,R.POSES[cl.dir],F.x+F.w/2,y+sz*.5,{size:Math.max(9,F.sz*.7),fill:'#fff',stroke:INK});});
    if(P[i].combo>2)outlined(x,`COMBO ${P[i].combo}`,F.x+F.w/2,F.y+F.h-F.sz,{size:F.sz,fill:GOLD,stroke:INK});
    if(el<chart[0].t)fitText('SWIPE THE ARROW AS IT HITS THE LINE',F.x+F.w/2,F.y+F.h*.45,F.w*.92,{size:Math.max(10,Math.min(F.sz,F.w*.045)),fill:'#fff',stroke:INK});}};
  const judge=(i,k,grade)=>{st[i].res[k]=grade;const p=P[i];if(grade==='miss'){p.combo=0;if(local(i))SND.SFX.flex('miss');}else{p.combo++;pose(i,chart[k].dir==='up'?'biceps':chart[k].dir==='down'?'crab':chart[k].dir==='left'?'side-left':'side-right',.7);if(local(i))SND.SFX.flex(grade);}
   p.lastGrade=grade;p.gradeT=.6;if(local(i))addScore(i,R.flexPoints(grade,p.combo));
   if(p.combo&&p.combo%6===0&&local(i)){say('praise',{shout:true});host.pose='point';hype=1;}};
  handlers.flex=(i,g,now)=>{if(g==='tap')return;const el=now-t0,s_=st[i];let k=s_.next;while(k<chart.length&&s_.res[k])k++;if(k>=chart.length)return;
   const cl=chart[k];if(el<cl.t-.35)return;judge(i,k,R.judgeFlex(el-cl.t,g,cl.dir));s_.next=k+1;};
  await talk('host','All right, boys, show \'em what you got!',{shout:true,pose:'yell',sec:1.6});
  await roundCard('ROUND 1 · SHOW \'EM WHAT YOU GOT','The host calls the poses: swipe each arrow as it hits the line');
  if(on)await nf.start('flex');
  phase='flex';t0=t;SND.band(chart.map(c=>c.t),0);
  // cpu boy: schedule its swipes
  const cpuJobs=cpu?chart.map((cl,k)=>{const r=R.cpuFlex(Rc,skill);const d=r.wrong?R.DIRS.find(d=>d!==cl.dir):cl.dir;return {at:cl.t+r.dt,k,d};}):[];
  let lastCall=-1;
  while(s.alive){const el=t-t0;
   for(let k=lastCall+1;k<chart.length&&chart[k].t<=el;k++){lastCall=k;if(k%3===0){host.pose=host.pose==='sing'?'point':'sing';SND.say(R.POSES[chart[k].dir],{pitch:170,vol:.07});}}
   for(const j of cpuJobs)if(!j.done&&el>=j.at){j.done=true;handlers.flex(1,j.d,t0+j.at,true);}
   for(const i of [0,1])if(P[i].bot&&local(i)){const s_=st[i],k=s_.next;if(k<chart.length&&el>=chart[k].t-.02)handlers.flex(i,chart[k].dir,t);}
   for(const i of [0,1]){if(on&&i===them)continue;const s_=st[i];for(let k=s_.next;k<chart.length;k++){if(s_.res[k])continue;if(el>chart[k].t+R.FLEX.good){judge(i,k,'miss');s_.next=k+1;}else break;}}
   if(el>chart[chart.length-1].t+1)break;await sleep(0);}
  phase='between';
 }
 // the cpu calls handlers directly; let it bypass human() (handlers don't check)
 // ---------------------------------------------------------------- ROUND 2: GOOSE 'EM UP
 async function pumpRound(){
  round=null;
  await talk('cal','It\'s not his muscles, though.',{calPose:'stand'});
  await talk('host','Sure. We goose them a little bit.',{pose:'point'});
  await talk('host','They\'re goosed, okay? They\'re in goose suits, you happy?',{pose:'mad'});
  await talk('cal','What\'s a goose suit?',{calPose:'shrug'});
  await talk('host','Goose suit. It\'s an old circus term.',{pose:'wipe'});
  await talk('cal','Yeah, but why…',{calPose:'stand',sec:1.2});
  await talk('host','Because it\'s an old circus term!',{shout:true,pose:'mad'});cal.pose='stand';
  await roundCard('ROUND 2 · GOOSE \'EM UP','TAP to goose up your goose suit · SWIPE UP to flex and bank it · don\'t let it POP!');
  for(let set=0;set<N.sets&&s.alive;set++){
   const pop=R.popPoint(seed,set);let t0=0,live=true;
   for(const p of P){p.pump=0;p.popped=false;p.banked=false;p.set=set;p.creak=0;}
   const end=i=>{const p=P[i];if(p.done)return;p.done=true;const pts=p.popped?0:R.pumpPoints(p.pump,p.banked);p.sets[set]=p.popped?'POP':pts;if(local(i)&&pts)addScore(i,pts,`+${pts}`);};
   for(const p of P)p.done=false;
   round={name:`GOOSE · SET ${set+1}/${N.sets}`,draw(i,F){const p=P[i],el=t-t0,gx=F.x+F.w*.18,gw=Math.min(F.w*.16,F.h*.18),gy=F.y+F.sz*2,gh=F.h-F.sz*4.2;
     x.fillStyle='#222';rr(x,gx,gy,gw,gh,gw/2);x.fill();const lv=p.popped?0:p.pump,grd=x.createLinearGradient(0,gy+gh,0,gy);grd.addColorStop(0,'#3dff7a');grd.addColorStop(.6,'#ffd23f');grd.addColorStop(1,'#ff3a3a');
     x.fillStyle=grd;rr(x,gx+3,gy+3+(gh-6)*(1-lv),gw-6,(gh-6)*lv,gw/2-3);x.fill();
     if(p.creak>0){x.strokeStyle=`rgba(255,60,60,${p.creak})`;x.lineWidth=4;rr(x,gx-3,gy-3,gw+6,gh+6,gw/2+3);x.stroke();}
     const mw=(F.x+F.w-gx-gw)*.9,tx=gx+gw+(F.w-gw-(gx-F.x))/2,big=Math.max(13,Math.min(F.w*.08,F.h*.11));
     if(p.popped)fitText('POPPED!',tx,F.y+F.h*.42,mw,{size:big*1.3,fill:'#ff5050',stroke:INK});
     else if(p.banked)fitText(`BANKED ${R.pumpPoints(p.pump,true)}`,tx,F.y+F.h*.42,mw,{size:big,fill:'#3dff7a',stroke:INK});
     else{fitText('TAP TO GOOSE!',tx,F.y+F.h*.36,mw,{size:big,fill:'#fff',stroke:INK});fitText('↑ SWIPE UP = FLEX & BANK',tx,F.y+F.h*.52,mw,{size:big*.62,fill:GOLD,stroke:INK});
      fitText(`worth ${R.pumpPoints(p.pump,true)}`,tx,F.y+F.h*.64,mw,{size:big*.6,fill:'#ccc',stroke:INK});}
     const left=Math.max(0,R.PUMP.secs-el);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(tx-F.w*.25,F.y+F.h-F.sz*1.9,F.w*.5,6);x.fillStyle=GOLD;x.fillRect(tx-F.w*.25,F.y+F.h-F.sz*1.9,F.w*.5*left/R.PUMP.secs,6);
     p.sets.forEach((v,k)=>fitText(String(v),tx-mw*.33+k*mw*.33,F.y+F.h*.8,mw*.3,{size:big*.6,fill:v==='POP'?'#ff5050':'#fff',stroke:INK}));}};
   handlers.pump=(i,g)=>{const p=P[i];if(p.done||p.popped||p.banked)return;
    if(g==='up'){if(p.pump>.05){p.banked=true;pose(i,'biceps',3);SND.SFX.bank();say('praise');hype=.8;end(i);}return;}
    if(g!=='tap')return;p.pump=Math.min(1,p.pump+R.pumpTap(p.pump));pose(i,'pump',.4);if(local(i))SND.SFX.pump(p.pump);
    if(p.pump>=pop){p.popped=true;p.pump=0;pose(i,'popped',3);SND.SFX.pop();fx.shake(8);const b=boyPos(i);fx.burst(b.x,b.y-L.boyH*.6,{n:30,colors:['#fff8ec','#f0e6d0','#d9925e'],speed:260,life:.9,size:6,gravity:300});if(local(i))say('pop',{shout:true});end(i);}
    else if(p.pump>=pop-R.PUMP.creak&&Math.random()<.5){p.creak=1;if(local(i))SND.SFX.creak();}};
   await sleep(.3);if(on)await nf.start('pump'+set);
   phase='pump';t0=t;if(set===0)say('pump');const cpuStop=cpu?R.cpuPumpStop(Rc,skill,pop):0;let cpuNext=0;
   while(s.alive){const el=t-t0;
    for(const p of P){p.creak=Math.max(0,p.creak-.05);if(!p.done&&!p.banked&&!p.popped&&p.pump>0)p.pump=Math.max(0,p.pump-R.PUMP.leak*(1/60));}
    if(cpu&&!P[1].done&&el>=cpuNext){cpuNext=el+1/(6+3*skill);if(P[1].pump>=cpuStop)handlers.pump(1,'up');else handlers.pump(1,'tap');}
    for(const i of [0,1])if(P[i].bot&&local(i)&&!P[i].done&&el>=(P[i].bn||0)){P[i].bn=el+.13;handlers.pump(i,P[i].pump>.6?'up':'tap');}
    if(el>=R.PUMP.secs){for(const i of [0,1])if(local(i)&&!P[i].done){if(P[i].pump>.05)P[i].banked=false;end(i);}}
    const mine=on?[me]:[0,1];if(mine.every(i=>P[i].done))break;await sleep(0);}
   phase='between';
   if(on){const v=await exchange('pump'+set,P[me].sets[set]);if(v!=null)P[them].sets[set]=v;}
   await sleep(1.1);for(const p of P){p.popped=false;p.pump=0;pose(p.i,'stand',.1);}
  }
 }
 // ---------------------------------------------------------------- ROUND 3: STOP THE MUSIC. HARD!
 async function stopRound(){
  round=null;
  await roundCard('ROUND 3 · STOP THE MUSIC. HARD!','HOLD to flex while the band plays · when he yells STOP THE MUSIC, let go AT ONCE · watch for fake-outs');
  const chart=R.stopChart(seed,N.cuts);let k=0,t0=0,music=false,cutAt=Infinity,stopped=0,band=null;
  round={get name(){return `STOP · ${Math.min(k+1,N.cuts)}/${N.cuts}`;},draw(i,F){const p=P[i],big=Math.max(15,Math.min(F.w*.11,F.h*.18)),cx=F.x+F.w/2,cy=F.y+F.h*.5;
    if(p.freezeT>0&&p.freeze){fitText(p.freeze,cx,cy,F.w*.9,{size:big,fill:/STILL FLEX|LATE/.test(p.freeze)?'#ff6060':p.freeze==='FROZE!'?GOLD:'#8cf',stroke:INK});return;}
    if(music){x.fillStyle=p.hold?'rgba(61,255,122,.22)':'rgba(255,255,255,.06)';rr(x,F.x+F.w*.08,F.y+F.h*.2,F.w*.84,F.h*.62,16);x.fill();
     fitText(p.hold?'FLEXING!':'HOLD TO FLEX',cx,cy-big*.2,F.w*.85,{size:big,fill:p.hold?'#3dff7a':'#fff',stroke:INK});
     fitText(p.hold?`+${R.STOP.holdPts}/s · let go on STOP!`:'press and hold',cx,cy+big*.75,F.w*.85,{size:big*.42,fill:GOLD,stroke:INK});}
    else fitText(t<cutAt+1.4&&cutAt<Infinity?'FREEZE!':'GET READY…',cx,cy,F.w*.9,{size:big*.8,fill:'#fff',stroke:INK});}};
  // a press = start holding, a lift = let go. After the cut the first lift is judged
  handlers.stop=(i,g,now)=>{const p=P[i];if(g==='tap'){if(!p.freeze&&now<cutAt)p.hold=true;return;}if(g!=='lift')return;
   if(p.hold&&now>=cutAt&&!p.freeze)judgeOne(i,now-cutAt);p.hold=false;};
  const judgeOne=(i,dt)=>{const p=P[i];if(p.freeze)return;const r=R.judgeFreeze(dt);p.freeze=r.grade;p.freezeT=1.3;pose(i,'stand',.2);
   if(local(i)){if(r.pts)addScore(i,r.pts,(r.pts>0?'+':'')+r.pts,r.pts<0?'#ff6060':GOLD);if(r.pts<0){host.pose='mad';say(null,{line:'I said STOP!',shout:true});}}};
  for(k=0;k<N.cuts&&s.alive;k++){const ch=chart[k];
   for(const p of P){p.freeze=null;p.freezeT=0;p.hold=false;p.cpuBack=0;}
   if(on)await nf.start('stop'+k);if(!s.alive)return;
   phase='stop';cutAt=Infinity;host.pose='point';say('music',{shout:true});t0=t+.6;await sleep(.6);
   music=true;const beat=60/(118+k*6),beats=[];for(let b=0;b*beat<ch.run+.5;b++)beats.push(b*beat);band=SND.band(beats,0);
   const cr=cpu?R.cpuFreeze(Rc,skill):null;if(cpu)P[1].hold=true;let faked=false;
   while(s.alive){const el=t-t0;
    if(ch.fake!=null&&!faked&&el>=ch.fake){faked=true;host.pose='mad';bubble={text:'STOP THE… no, keep it going!',t:1.6,who:'host'};SND.say('stop the',{shout:true,pitch:190});
     if(cpu&&cr.fooled){P[1].hold=false;P[1].cpuBack=t+.7;}}
    if(cpu&&!P[1].hold&&P[1].cpuBack&&t>=P[1].cpuBack){P[1].hold=true;P[1].cpuBack=0;}
    for(const i of [0,1])if(P[i].bot&&local(i))P[i].hold=true;
    // flexing pays while the music plays
    for(const i of [0,1])if(local(i)&&P[i].hold){P[i].holdAcc+=1/60*R.STOP.holdPts;const n=Math.floor(P[i].holdAcc);if(n>0){P[i].holdAcc-=n;addScore(i,n);}if(P[i].poseT<=0)pose(i,(t*2|0)%2?'biceps':'crab',.5);}
    if(el>=ch.run)break;await sleep(0);}
   if(!s.alive)return;
   // STOP THE MUSIC. HARD!
   music=false;band?.stop();SND.SFX.cut();cutAt=t;host.pose='mad';bubble={text:'STOP THE MUSIC! HARD!',t:1.6,who:'host'};SND.say('stop the music hard',{shout:true,pitch:200});fx.shake(5);
   for(const i of [0,1])if(local(i)&&!P[i].hold)P[i].freeze='STILL';
   const cpuLet=cpu?cutAt+cr.react:0;
   while(s.alive&&t<cutAt+R.STOP.still+.1){
    if(cpu&&P[1].hold&&t>=cpuLet)handlers.stop(1,'lift',t);
    for(const i of [0,1])if(P[i].bot&&local(i)&&P[i].hold&&t>=cutAt+.14)handlers.stop(i,'lift',t);
    await sleep(0);}
   for(const i of [0,1])if(local(i)&&!P[i].freeze)judgeOne(i,null);
   for(const p of P)p.hold=false;
   phase='between';await sleep(1.1);host.pose='point';
  }
  round=null;
 }
 // ---------------------------------------------------------------- HYDRATION BREAK (reaction duel)
 async function waterBreak(k){
  host.pose='wipe';host.sweat=Math.min(1,host.sweat+.35);say('water',{line:LINES.water[k%LINES.water.length]});
  setBanner('HYDRATION BREAK','first to tap when he yells WATER! hands him the jug',2.4);await show(2.4,false);
  for(const p of P){p.water=null;p.early=false;}
  let t0=0,go=Infinity;const delay=R.waterDelay(seed,k);
  round={name:'HYDRATE',draw(i,F){const p=P[i],big=Math.max(16,Math.min(F.w*.12,F.h*.2)),cx=F.x+F.w/2,cy=F.y+F.h*.52;
    if(p.early)fitText('TOO EAGER! −30',cx,cy,F.w*.9,{size:big*.7,fill:'#ff6060',stroke:INK});
    else if(p.water!=null)outlined(x,`${Math.round(p.water*1000)} ms`,cx,cy,{size:big*.8,fill:'#8cf',stroke:INK});
    else if(t>=go){x.fillStyle='#2a9cff';rr(x,F.x+F.w*.1,F.y+F.h*.22,F.w*.8,F.h*.6,18);x.fill();outlined(x,'TAP!',cx,cy,{size:big*1.2,fill:'#fff',stroke:INK});}
    else fitText('WAIT FOR IT…',cx,cy,F.w*.9,{size:big*.6,fill:'#fff',stroke:INK});}};
  handlers.water=(i,g,now)=>{if(g!=='tap')return;const p=P[i];if(p.water!=null||p.early)return;if(now<go){p.early=true;if(local(i)){SND.SFX.buzz();addScore(i,R.WATER.early,'−30','#ff6060');}return;}p.water=now-go;};
  if(on)await nf.start('water'+k);phase='water';t0=t;go=t0+delay;let yelled=false;const cpuR=cpu?R.cpuReaction(Rc,skill):0;
  while(s.alive){if(!yelled&&t>=go){yelled=true;host.pose='yell';bubble={text:'WATER!!',t:1.4,who:'host'};SND.say('water',{shout:true,pitch:190});SND.SFX.water();}
   if(cpu&&P[1].water==null&&!P[1].early){if(cpuR<0&&t>=t0+delay*.6)handlers.water(1,'tap',t);else if(cpuR>=0&&t>=go+cpuR)handlers.water(1,'tap',t);}
   for(const i of [0,1])if(P[i].bot&&local(i)&&t>=go+.3)handlers.water(i,'tap',t);
   const mine=on?[me]:[0,1];if(mine.every(i=>P[i].water!=null||P[i].early)&&t>go+.2||t>go+3)break;await sleep(0);}
  phase='between';
  const ms=i=>P[i].early?-1:P[i].water==null?null:Math.round(P[i].water*1000);let a=ms(0),b=ms(1);
  if(on){const v=await exchange('water'+k,ms(me));if(me===0)b=v;else a=v;}
  const w=R.waterWinner(a,b);
  if(w>=0){if(local(w))addScore(w,R.WATER.win,`+${R.WATER.win}`);
   setBanner(`${(s.players[w]?.name||'').toUpperCase()} HYDRATES THE HOST`,`+${R.WATER.win}`,2);}
  else setBanner('NOBODY GOT HIM WATER','he\'s getting it himself',2);
  host.pose='chug';SND.SFX.glug(7);host.sweat=Math.max(.1,host.sweat-.3);await show(2.2,true);host.pose='point';
 }
 // ---------------------------------------------------------------- EVERYBODY CLAP, SO HE'S GOTTA COME UP
 async function clapUp(){
  round=null;host.tx=.2;
  await talk('host','All right, let\'s get the boss up here! Stop the music.',{pose:'point'});
  await talk('host','Mr. Calvin Trempane! Where\'s Cal?',{pose:'yell'});
  await talk('cal','No, I don\'t want to.',{sec:1.5});
  await talk('host','Okay, he\'s being shy. Everybody clap, so he\'s gotta come up!',{shout:true,pose:'yell'});
  await roundCard('EVERYBODY CLAP','TAP AS FAST AS YOU CAN so the boss has gotta come up');
  for(const p of P)p.claps=0;let t0=0;
  round={name:'CLAP!',draw(i,F){const p=P[i],big=Math.max(16,Math.min(F.w*.12,F.h*.2)),cx=F.x+F.w/2,el=t-t0,left=Math.max(0,R.CLAP.secs-el);
    outlined(x,'👏',cx,F.y+F.h*.42,{size:big*1.6,fill:'#fff',stroke:INK});outlined(x,String(p.claps),cx,F.y+F.h*.7,{size:big,fill:PCOL[i],stroke:INK});
    x.fillStyle='rgba(255,255,255,.2)';x.fillRect(F.x+F.w*.15,F.y+F.h-F.sz*1.6,F.w*.7,6);x.fillStyle=GOLD;x.fillRect(F.x+F.w*.15,F.y+F.h-F.sz*1.6,F.w*.7*left/R.CLAP.secs,6);}};
  handlers.clap=(i,g)=>{if(g!=='tap')return;P[i].claps++;pose(i,P[i].claps%2?'biceps':'crab',.25);if(local(i)&&P[i].claps%3===0)SND.applause(.25,.6);};
  if(on)await nf.start('clap');phase='clap';t0=t;const rate=cpu?R.cpuClapRate(Rc,skill):0;let cn=0,said=false;
  cal.where='walk';cal.k=0;cal.pose='walk-1';
  while(s.alive&&t-t0<R.CLAP.secs){const el=t-t0;hype=Math.min(1,(P[0].claps+P[1].claps)/50);
   cal.k=Math.min(.92,el/R.CLAP.secs*.55+(P[0].claps+P[1].claps)/120);cal.pose=(t*3|0)%2?'walk-1':'walk-2';
   if(!said&&el>R.CLAP.secs*.45){said=true;say(null,{line:'See, they\'re clapping! Gotta come up! Hurry up!',shout:true});}
   if(cpu&&el>=cn){cn=el+1/rate;handlers.clap(1,'tap');}
   for(const i of [0,1])if(P[i].bot&&local(i)&&el>=(P[i].bn||0)){P[i].bn=el+.11;handlers.clap(i,'tap');}
   await sleep(0);}
  phase='between';let a=P[0].claps,b=P[1].claps;
  if(on){const v=await exchange('clap',P[me].claps);if(v!=null){P[them].claps=v|0;if(me===0)b=v|0;else a=v|0;}}
  for(const i of [0,1])if(local(i)&&P[i].claps)addScore(i,P[i].claps*R.CLAP.perClap,`+${P[i].claps*R.CLAP.perClap}`);
  const w=R.clapWinner(a,b);if(w>=0&&local(w))addScore(w,R.CLAP.bonus,`LOUDEST +${R.CLAP.bonus}`,GOLD);
  SND.cheer(1);hype=1;
  while(cal.k<1&&s.alive){cal.k=Math.min(1,cal.k+.04);cal.pose=(t*3|0)%2?'walk-1':'walk-2';await sleep(.03);}
  cal.where='stage';cal.pose='stand';round=null;
  await talk('host','Everybody loves it when the boss comes up! How you doing, Cal?',{pose:'point'});
  await talk('cal','I\'m a little confused as to what this is.');
  await talk('host','You\'re gonna be the Little Buff Boys\' one and only BODY JUDGE!',{shout:true,pose:'yell'});
  await talk('cal','No, I don\'t want to do that.',{calPose:'shrug'});
  await talk('host','It\'s okay. It\'s not a problem.',{pose:'point'});cal.pose='stand';
 }
 // ---------------------------------------------------------------- THE PICK: who's the best little body?
 async function thePick(){
  round=null;for(const p of P){p.eye=0;p.eyeT=0;pose(p.i,'stand',.1);}
  await talk('host','Okay, wow. It\'s time to pick. And my friend, I do not envy you.',{pose:'point'});
  await talk('host',pickL(Rn,'pick'),{pose:'yell'});
  await talk('cal','I\'m thinking this is not a regular Tuesday.',{calPose:'shrug'});
  await talk('host','No? All right, STOP THE MUSIC.',{pose:'mad'});
  await talk('host','Look, you have to pick, all right? You\'re killing these kids!',{shout:true,pose:'mad'});
  await roundCard('CATCH CAL\'S EYE','He can\'t pick: TAP to flex when he\'s looking at YOUR boy · flexing at nobody costs you');
  const path=R.gazePath(seed);let t0=0;
  round={name:'THE PICK',draw(i,F){const p=P[i],big=Math.max(14,Math.min(F.w*.1,F.h*.17)),cx=F.x+F.w/2,el=t-t0,mine=gaze===i;
    x.fillStyle=mine?'rgba(255,235,120,.25)':'rgba(255,255,255,.05)';rr(x,F.x+F.w*.08,F.y+F.h*.18,F.w*.84,F.h*.56,16);x.fill();
    fitText('CAL IS LOOKING AT',cx,F.y+F.h*.3,F.w*.85,{size:big*.45,fill:'#ccc',stroke:INK});
    fitText(mine?'YOU! FLEX!':gaze<0?'…':gaze<2?(s.players[gaze]?.name||'').toUpperCase():gaze===2?'LITTLE GOLIATH':'TROLL BOY',cx,F.y+F.h*.5,F.w*.85,{size:big,fill:mine?GOLD:'#fff',stroke:INK});
    fitText(`caught his eye ${p.eye}×`,cx,F.y+F.h*.68,F.w*.85,{size:big*.42,fill:PCOL[i],stroke:INK});
    const left=Math.max(0,R.EYE.secs-el);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(F.x+F.w*.15,F.y+F.h-F.sz*1.6,F.w*.7,6);x.fillStyle=GOLD;x.fillRect(F.x+F.w*.15,F.y+F.h-F.sz*1.6,F.w*.7*left/R.EYE.secs,6);}};
  handlers.eye=(i,g,now)=>{if(g!=='tap')return;const p=P[i];if(now-p.eyeT<R.EYE.gap)return;p.eyeT=now;const w=R.gazeAt(path,now-t0);
   if(w===i){p.eye++;pose(i,p.eye%2?'biceps':'crab',.35);if(local(i))addScore(i,R.EYE.lit,`+${R.EYE.lit}`);}else if(local(i)){pose(i,'side-left',.3);addScore(i,R.EYE.wrong,`${R.EYE.wrong}`,'#ff6060');}};
  if(on)await nf.start('eye');phase='eye';t0=t;cal.pose='stand';let cn=0,lastG=-2;
  while(s.alive&&t-t0<R.EYE.secs){const el=t-t0;gaze=R.gazeAt(path,el);
   if(gaze!==lastG){lastG=gaze;if(gaze>=2){const e=extras[gaze-2];e.pose=gaze===2?'flex':'cheer';e.poseT=.8;}cal.pose=gaze<0?'stand':'point';}
   if(cpu&&el>=cn){cn=el+1/(5+4*skill);if(gaze===1){if(R.cpuEyeTap(Rc,skill))handlers.eye(1,'tap',t);}else if(gaze>=0&&Rc()<.08*(1-skill))handlers.eye(1,'tap',t);}
   for(const i of [0,1])if(P[i].bot&&local(i)&&gaze===i)handlers.eye(i,'tap',t);
   await sleep(0);}
  gaze=-1;phase='between';cal.pose='stand';let a=P[0].eye,b=P[1].eye;
  if(on){const v=await exchange('eye',P[me].eye);if(v!=null){P[them].eye=v|0;if(me===0)b=v|0;else a=v|0;}}
  // Troll Boy. It can't be Troll Boy.
  await talk('host','Is it gonna be Little Goliath?',{pose:'point'});extras[0].pose='flex';extras[0].poseT=1.4;
  await talk('host','Is it gonna be Troll Boy?',{pose:'point'});
  await talk('cal','Troll Boy.',{calPose:'point',sec:1.3});extras[1].pose='cheer';extras[1].poseT=1.2;SND.cheer(.4);
  await talk('host','No, no. Not Troll Boy. It\'s not gonna be Troll Boy.',{pose:'mad'});
  await talk('host','You get that, right, Troll Boy? You get why it can\'t be you?',{pose:'point'});
  extras[1].pose='sad';extras[1].poseT=99;SND.aww();await talk('troll','…yeah.',{sec:1.4});
  await talk('host','It can\'t be him. This can\'t be Troll Boy.',{pose:'wipe'});
  const w=R.clapWinner(a,b);cal.pose='point';
  await talk('cal',w>=0?`Fine. ${(s.players[w]?.name||'That one')}'s boy. Can I sit down now?`:'I… they\'re both… can I sit down now?',{calPose:'point'});
  if(w>=0){crown=w;if(local(w))addScore(w,R.EYE.crown,`CAL'S PICK +${R.EYE.crown}`,GOLD);pose(w,'win',9);pose(1-w,'sad',9);}
  round=null;SND.SFX.drum();SND.cheer(1);await show(2.4,true);
 }
 // ---------------------------------------------------------------- round cards + Cal's score cards
 async function roundCard(a,b){bubble=null;setBanner(a,b,2.8);SND.SFX.ding();await show(2.8,true);banner=null;}
 async function judgeCards(name){
  const r=rounds.map(rs=>rs[rs.length-1]||0);let a=r[0],b=r[1];
  if(on){const v=await exchange('r'+rounds[0].length,r[me]);if(v!=null){if(me===0)b=v;else a=v;rounds[them][rounds[them].length-1]=v;}}
  const good={flex:N.flex*130,pump:N.sets*320,stop:N.cuts*260}[name]||500;
  round=null;cards=[R.card(a,good),R.card(b,good)];cal.pose='cards';SND.SFX.drum();setBanner('THE BODY JUDGE',`${cards[0]}  ·  ${cards[1]}`,2.4);
  say('calCard',{who:'cal'});
  const lead=a===b?-1:a>b?0:1;if(lead>=0){pose(lead,'biceps',2);P[lead].react=2;}await show(2.6,true);cards=null;cal.pose='stand';
 }
 const newRound=()=>{rounds[0].push(0);rounds[1].push(0);};
 // ---------------------------------------------------------------- frame loop
 s.frame(dtRaw=>{const dt=Math.min(.05,dtRaw);t+=dt;fx.update(dt);nf?.tick(dt);layout();
  for(let k=timers.length-1;k>=0;k--)if(t>=timers[k].at){const r=timers[k].r;timers.splice(k,1);r();}
  host.x+=(host.tx-host.x)*Math.min(1,dt*2.5);if(Math.abs(host.tx-host.x)>.01)host.pose=(t*4|0)%2?'walk-1':'walk-2';
  for(const p of P){p.poseT=Math.max(0,p.poseT-dt);if(p.poseT<=0&&!['pump','popped'].includes(p.pose)&&phase!=='pump')p.pose=phase==='end'?p.pose:'stand';p.gradeT=Math.max(0,p.gradeT-dt);p.react=Math.max(0,p.react-dt);p.freezeT=Math.max(0,p.freezeT-dt);
   p.x+=(p.tx-p.x)*Math.min(1,dt*3);}
  for(const e of extras){e.poseT=Math.max(0,e.poseT-dt);if(e.poseT<=0)e.pose='stand';}
  if(bubble)bubble.t-=dt;if(banner)banner.t-=dt;hype=Math.max(0,hype-dt*.25);
  x.fillStyle='#0b0510';x.fillRect(0,0,s.W,s.H);fx.begin(x);drawStage();for(const i of [0,1])drawLane(i);fx.draw(x);fx.end(x);
  drawHud();
 });
 function drawHud(){
  const S=L.S,sz=Math.max(13,Math.min(S.w*.032,20)),y=L.top+sz*.2+(L.wide?0:4);
  outlined(x,`${(s.players[0]?.name||'P1').toUpperCase()} ${score[0]}`,S.x+10,y+sz,{size:sz,fill:PCOL[0],stroke:INK,align:'left'});
  outlined(x,`${(s.players[1]?.name||'P2').toUpperCase()} ${score[1]}`,S.x+10,y+sz*2.2,{size:sz,fill:PCOL[1],stroke:INK,align:'left'});
  if(banner&&banner.t>0){const a=Math.min(1,banner.t*3,(banner.max-banner.t)*4),cy=S.y+S.h*.42,bw=S.w*.92;let bs=Math.max(18,Math.min(S.w*.06,40));
   x.font=`900 ${bs}px ${A.FONT}`;const tw=x.measureText(banner.a).width;if(tw>bw*.94)bs*=bw*.94/tw;
   x.globalAlpha=a*.85;x.fillStyle='#120612';rr(x,S.x+(S.w-bw)/2,cy-bs*1.1,bw,bs*2.6,bs*.4);x.fill();x.globalAlpha=1;
   outlined(x,banner.a,S.x+S.w/2,cy,{size:bs,fill:GOLD,stroke:INK,alpha:a});
   if(banner.b){const bsz=Math.max(11,bs*.42);x.font=`900 ${bsz}px ${A.FONT}`;const words=banner.b.split(' '),lines=[];let cur='';for(const w of words){const tt=cur?cur+' '+w:w;if(x.measureText(tt).width>bw*.92&&cur){lines.push(cur);cur=w;}else cur=tt;}lines.push(cur);
    lines.slice(0,3).forEach((l,k)=>outlined(x,l,S.x+S.w/2,cy+bs*.85+k*bsz*1.25,{size:bsz,fill:'#fff',stroke:INK,alpha:a}));}}
  if(phase==='end'){let bs=Math.max(18,Math.min(S.w*.06,38));x.font=`900 ${bs}px ${A.FONT}`;const tw=x.measureText(endText).width;if(tw>S.w*.94)bs*=S.w*.94/tw;outlined(x,endText,S.x+S.w/2,S.y+S.h*.2+L.top,{size:bs,fill:GOLD,stroke:INK});}
 }
 let endText='';
 // ---------------------------------------------------------------- the show
 await BS.ready(BS.SLOT_NAMES,4000);if(!s.alive)return;layout();
 const intro=`Little Buff Boys (the I Think You Should Leave sketch): you're the boys. Each of you is a little buff boy in a goose suit${on?'':cpu?' (the CPU is the other boy)':' (P1 '+(L.wide?'left':'bottom left')+', P2 '+(L.wide?'right':'bottom right')+')'}. EVERYBODY CLAP: tap like crazy so the boss, Cal, has gotta come up and be the body judge. SHOW 'EM: swipe each arrow the host calls as it hits the line. GOOSE 'EM UP: tap to goose your suit, swipe up to bank it before it pops. STOP THE MUSIC, HARD: hold to flex, let go the instant he yells stop. Between rounds, first to tap when he yells WATER! THE PICK: tap when Cal looks at your boy.`;
 s.hint(intro);
 if(!await s.pass(0,intro,on?'Ready':cpu?'Showtime':'Both ready'))return;
 if(on){phase='sync';await nf.start('open');if(!s.alive)return;}
 // OPEN
 phase='show';host.x=-.2;host.tx=-.2;
 for(let k=0;k<=24&&s.alive;k++){curtain=k/24;await sleep(.04);}
 host.tx=.2;await talk('host','George X employees, please put your warm hands together for…',{shout:true});
 setBanner('MASON\'S TRAVELING CORPORATE COMPETITIONS','presents THE LITTLE BUFF BOYS COMPETITION',2.4);SND.applause(1.5,.8);await show(2.4,true);skipReq=false;
 if(s.alive){host.pose='sing';const th=SND.singTheme();karaoke={t0:t,lines:th.lines};const end=t+th.dur;skipReq=false;
  phase='show';while(t<end&&s.alive&&!skipReq){host.pose=(t*2|0)%3?'sing':'point';await sleep(.05);}if(skipReq)SND.hush();karaoke=null;}
 if(!s.alive)return;
 for(const p of P){p.hidden=false;p.x=p.i?.5:-.6;p.tx=0;pose(p.i,'run-1',1.2);}extrasOn=true;SND.cheer(.8);
 for(let k=0;k<12&&s.alive;k++){for(const p of P)if(p.poseT>0)p.pose=k%2?'run-1':'run-2';await sleep(.1);}
 for(const p of P)pose(p.i,'biceps',1.2);extras[0].pose='flex';extras[0].poseT=1.2;
 await talk('host',LINES.crop[0],{shout:true,pose:'yell'});
 host.pose='chug';SND.SFX.glug(5);await show(1.4,true);host.pose='point';
 // THE BOSS COMES UP
 newRound();await clapUp();if(!s.alive)return;
 // ROUNDS
 newRound();await flexRound();if(!s.alive)return;await judgeCards('flex');
 await waterBreak(0);if(!s.alive)return;
 newRound();await pumpRound();if(!s.alive)return;await judgeCards('pump');
 if(N.water>1){await waterBreak(1);if(!s.alive)return;}
 newRound();await stopRound();if(!s.alive)return;await judgeCards('stop');
 newRound();await thePick();if(!s.alive)return;
 // END
 phase='end';const [a,b]=score;const w=a===b?-1:a>b?0:1;
 endText=w<0?'IT\'S A TIE, BOTH BRICK SHITHOUSES':`${(s.players[w]?.name||'').toUpperCase()} IS THE BUFFEST BOY`;
 if(w>=0){pose(w,'win',99);pose(1-w,'sad',99);}host.pose='yell';SND.cheer(1);if(on)nf.finish({sc:score[me]});
 await sleep(3.2);if(!s.alive)return;
 s.finish([score[0],score[1]],`Little Buff Boys: ${s.players[0].name} ${score[0]}, ${s.players[1].name} ${score[1]}.`);
}
Object.assign(exports,{buffBoys});
