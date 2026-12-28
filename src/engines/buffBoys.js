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

// the sketch's theme song (lbb-theme clip): karaoke words timed by ear, seconds from the start of the clip
const THEME_LYRICS=[[7.4,'LITTLE BUFF BOYS! (BUFF BOYS!)',[0,.4,.75,1.4,1.75]],[9.9,'LITTLE BUFF BOYS! (BUFF BOYS!)',[0,.4,.75,1.4,1.75]],
 [12.6,"SWISHIN' AND SCRUNCHIN'",[0,.6,1]],[14.6,'WITH THEIR BUMPY OLD BODIES',[0,.3,.6,1,1.4]],[16.9,'BUFF LITTLE BODIES',[0,.4,.8]],
 [18.6,'LITTLE BODIES, HEADS OF BOYS',[0,.45,1.1,1.45,1.7]],[20.9,'BODIES OF BEARS!',[0,.5,.8]],[26.2,'LITTLE BUFF BOYS!!',[0,.4,.8]]]
 .map(([t,text,at])=>({t,syl:text.split(' ').map((w,k)=>({t:t+(at[k]??k*.4),d:.4,text:w}))}));
async function buffBoys(s){
 if(s.solo?.alone&&s.players.length<2)s.players=[s.players[0],require("src/engines/gameshow/guests.js").guestPlayer(s,'buff:rival')];// one player: the other boy is one of our characters
 const [c,x]=s.canvas(900,600,{fill:true});const fb=fullBleed(s,{bg:'#0b0510'});s.shared=true;s.updateScores();
 const on=!!s.online,me=on?s.online.me:0,them=1-me,alone=!on&&!!s.solo?.alone,cpu=alone||!on&&isCpu(s),board=s.origin==='board';
 const seed='buff:'+Math.floor(s.random()*1e9),Rn=seededRandom(seed+':lines'),Rc=seededRandom(seed+':cpu'),skill=cpu?.25+.7*cpuSkill(s):.6;
 const N={flex:board?14:22,sets:board?2:R.PUMP.sets,cuts:board?3:R.STOP.cuts,water:board?1:2};
 const fx=new Fx(),score=[0,0],rounds=[[],[]];let t=0,phase='load',banner=null,bubble=null;
 const P=[0,1].map(i=>({i,pose:'stand',poseT:0,pump:0,popped:false,banked:false,set:0,sets:[],combo:0,claps:0,eye:0,eyeT:0,
  hold:false,holdAcc:0,freeze:null,freezeT:0,x:0,tx:0,lastGrade:null,gradeT:0,react:0,water:null,early:false,hidden:true,done:false}));
 const host={x:-.2,tx:.2,pose:'walk-1',sweat:.2,flip:false};
 // Cal: 'seat' at a banquet table in front, 'walk' up (k 0..1), 'stage' standing at the judge spot
 const cal={where:'seat',k:0,pose:'sit'};
 // the back row: Little Goliath and Troll Boy (the pick needs them) at the ends, three more kids from the lineup between; they flex along
 const extras=[{who:'goliath',x:.26},{who:'troll',x:.78},{who:'boy-blond',x:.39,ph:.3},{who:'boy-dark',x:.52,ph:.75},{who:'boy-longhair',x:.65,ph:.5}].map(e=>({...e,pose:'stand',poseT:0}));let extrasOn=false;
 let curtain=0,crown=-1,cards=null,karaoke=null,round=null,gaze=-1;
 const human=i=>!(cpu&&i===1)&&!(on&&i===them);
 const local=i=>!on||i===me;
 // ---------------------------------------------------------------- layout
 let L=null;
 function layout(){
  // the whole screen is the stage (owner: no control box); each player plays on their own boy, P1 left half, P2 right half
  const W=s.W,H=s.H,top=Math.max(6,(fb.top||0)),wide=W>H*1.15,S={x:0,y:0,w:W,h:H},two=!on&&!cpu;
  const deck=A.stageFloor(S,H*(wide?.84:.78)),floorY=deck.back,frontY=deck.front,room=floorY-top;
  L={W,H,top,wide,S,two,floorY,frontY,boyH:Math.min(H*.42,W*(W<H*.78?.36:two?.26:.28),room*.6),hostH:Math.min(H*.64,W*.42,room*.92)};return L;
 }
 // ---------------------------------------------------------------- input: down = tap (at once), a move past the line = swipe, up = lift
 const ptrs=new Map();
 function ownerAt(px){if(on)return me;if(cpu)return 0;return px<L.W/2?0:1;}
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
 // a clip of the sketch's own audio with its captions: cues [[sec,who,text,{pose,calPose,shout,do}]]. Without the clip
 // (sound off, not downloaded) the captions still run on the clip's length and the synth voice mumbles each line.
 async function scene(key,cues,{band=false}={}){if(!s.alive)return;const real=SND.hasClip(key),d=SND.clipLen(key),t0=t;let n=0;
  if(real){SND.clip(key);if(band)SND.duck(true);}
  const cue=c=>{const [at,who,text,o={}]=c;if(o.pose)host.pose=o.pose;if(o.calPose)cal.pose=o.calPose;if(o.do)o.do();return {at,who,text,o};};
  phase='show';skipReq=false;
  while(t<t0+d&&s.alive){while(n<cues.length&&t-t0>=cues[n][0]){const {at,who,text,o}=cue(cues[n]);const next=n+1<cues.length?cues[n+1][0]:d;
     if(text){bubble={text,t:next-at+.3,who};if(!real)SND.say(text,{pitch:VOICE[who]?.pitch||150,shout:!!o.shout});}n++;}
   if(skipReq&&t>t0+.5)break;await sleep(.03);}
  for(;n<cues.length;n++){const o=cues[n][3];if(o?.do)o.do();}
  if(real&&t<t0+d-.05)SND.stopClip(.12);if(band)SND.duck(false);if(bubble)bubble.t=Math.min(bubble.t,.35);}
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
 s.debug={get phase(){return phase;},get clips(){return Object.keys(SND.CLIP_DUR).filter(SND.hasClip);},played:SND.played,P,score,rounds,seed,cal,extras,get round(){return round;},get gaze(){return gaze;},skip(){skipReq=true;},
  get bot(){if(!on)return '';P[me].bot=true;return 'drive';},auto(i=0){P[i].bot=true;}};
 // ---------------------------------------------------------------- the stage
 const deckY=k=>{const l=L||layout();return l.floorY+(l.frontY-l.floorY)*k;};
 const boyPos=i=>{const l=L||layout(),S=l.S;return {x:S.x+S.w*(l.two?.36+i*.28:.45+i*.17)+P[i].x*S.w,y:deckY(.8)};};
 // back row: against the curtain, a little smaller
 const extraPos=e=>{const l=L||layout(),S=l.S;return {x:S.x+S.w*e.x+(extrasOn?0:(e.x<.5?-1:1)*S.w*.7),y:deckY(.12),h:l.boyH*.8};};
 const calSpot=()=>{const S=L.S;return {x:S.x+S.w*.9,y:deckY(.6),h:L.hostH*.9};};
 const calSeat=()=>{const S=L.S,h=L.boyH*1.2;return {x:S.x+S.w*.3,y:S.y+S.h+h*.32,h};};
 function calPos(){if(cal.where==='seat')return calSeat();const a=calSeat(),b=calSpot();if(cal.where==='stage')return b;const k=cal.k,e=k*k*(3-2*k);
  return {x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e-Math.sin(k*Math.PI)*L.S.h*.04,h:a.h+(b.h-a.h)*e};}
 const face=i=>(g,fx_,fy,d,p)=>{const p_=P[i];const m=p_.popped||p==='popped'?'sad':p==='sad'?'sad':p==='win'?'win':p_.gradeT>0&&p_.lastGrade==='miss'?'sad':p==='pump'?'angry':p_.react>0?'win':'normal';
  HF.drawFace(s,g,i,fx_,fy,d,m,i===0?1:-1,.74);};
 function speakerPos(who){const S=L.S;if(who==='cal'){const c_=calPos();return {x:c_.x,y:c_.y-c_.h*1.02};}
  if(who==='troll'){const e=extraPos(extras[1]);return {x:e.x,y:e.y-e.h*1.08};}
  if(who==='crowd')return {x:S.x+S.w*.6,y:L.floorY+(S.y+S.h-L.floorY)*.3};
  return {x:S.x+S.w*Math.max(.05,Math.min(.95,host.x)),y:deckY(.45)-L.hostH*1.02};}
 function spotlight(px,py,w){x.save();x.globalCompositeOperation='lighter';const g=x.createLinearGradient(0,L.S.y,0,py);g.addColorStop(0,'rgba(255,245,200,.1)');g.addColorStop(1,'rgba(255,245,200,.6)');
  x.fillStyle=g;x.beginPath();x.moveTo(px-w*.15,L.S.y);x.lineTo(px+w*.15,L.S.y);x.lineTo(px+w*.6,py);x.lineTo(px-w*.6,py);x.closePath();x.fill();
  x.fillStyle='rgba(255,245,200,.5)';x.beginPath();x.ellipse(px,py,w*.6,w*.12,0,0,7);x.fill();x.restore();}
 function drawStage(){
  const S=L.S;x.save();x.beginPath();x.rect(S.x,S.y,S.w,S.h);x.clip();
  A.drawStage(x,S,t,{floorY:L.floorY});
  if(gaze>=0){x.fillStyle='rgba(0,0,0,.4)';x.fillRect(S.x,S.y,S.w,S.h);const tp=gaze<2?boyPos(gaze):extraPos(extras[gaze-2]);spotlight(tp.x,tp.y,L.boyH*.7);}
  // the other boys stand a step back
  for(const e of extras){const ep=extraPos(e);if(Math.abs(ep.x-S.x-S.w/2)>S.w*.75)continue;A.footShadow(x,ep.x,ep.y,ep.h);A.drawExtra(x,ep.x,ep.y,ep.h,e.who,e.poseT>0||e.pose==='sad'?e.pose:'stand',{t});}
  if(host.x>-.15&&host.x<1.15){A.footShadow(x,S.x+S.w*host.x,deckY(.45),L.hostH);A.drawHost(x,S.x+S.w*host.x,deckY(.45),L.hostH,host.pose,{t,sweat:host.sweat,flip:host.flip});}
  const calFront=cal.where==='seat'||(cal.where==='walk'&&cal.k<.5);
  if(!calFront){const cp=calPos();if(cal.where==='stage')A.footShadow(x,cp.x,cp.y,cp.h);A.drawCal(x,cp.x,cp.y,cp.h,cal.pose,{t,cards});}
  for(const i of [0,1]){const p=P[i];if(p.hidden)continue;const b=boyPos(i),h=L.boyH;
   const pp=p.popped?'popped':p.pose;A.footShadow(x,b.x,b.y,h);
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
  const minY=L.top+Math.max(13,Math.min(S.w*.032,20))*3+8,side=bubble.who==='cal'?-1:1;
  // no room above the speaker's head (a tall Cal on a short screen): the bubble goes beside the head instead of over it
  if(by<minY&&bubble.who!=='crowd'){bx=sp.x+side*(w/2+L.hostH*.16);by=Math.max(minY,sp.y-h*.2);if(bx-w/2<S.x+6||bx+w/2>S.x+S.w-6)bx=sp.x-side*(w/2+L.hostH*.16);}
  else bx=bx+side*w*.25;
  bx=Math.max(S.x+w/2+6,Math.min(S.x+S.w-w/2-6,bx));by=Math.max(minY,Math.min(L.floorY-h,by));
  const col=bubble.who==='cal'?'#e8eefc':bubble.who==='troll'?'#e6ffe8':bubble.who==='crowd'?'#fff0f6':'#fff';
  x.globalAlpha=Math.min(1,bubble.t*4);x.fillStyle=col;x.strokeStyle=INK;x.lineWidth=3;rr(x,bx-w/2,by,w,h,sz*.6);x.fill();x.stroke();
  if(tipY>by+h+4){const tx=Math.max(bx-w/2+sz,Math.min(bx+w/2-sz,tipX));x.beginPath();x.moveTo(tx-sz*.4,by+h-1);x.lineTo(tx+sz*.4,by+h-1);x.lineTo(tipX,Math.min(tipY,by+h+sz*1.4));x.closePath();x.fill();x.stroke();x.fillRect(tx-sz*.38,by+h-4,sz*.76,5);}
  x.fillStyle=INK;x.textAlign='center';x.textBaseline='middle';lines.forEach((l,k)=>x.fillText(l,bx,by+sz*.4+sz*1.25*(k+.5)));
  const nm={host:'',cal:'CAL',troll:'TROLL BOY',crowd:'MISS PAULSON'}[bubble.who];if(nm)outlined(x,nm,bx-w/2+sz*.4,by-1,{size:sz*.62,fill:bubble.who==='cal'?'#9fc0ff':bubble.who==='crowd'?'#ff9fc6':'#8f8',stroke:INK,align:'left'});
  x.globalAlpha=1;}
 function drawKaraoke(){const S=L.S,k=karaoke,el=t-k.t0,line=[...k.lines].reverse().find(l=>el>=l.t-.2)||k.lines[0];if(!line)return;
  let sz=Math.max(14,Math.min(S.w*.05,34));const y=L.floorY+(S.y+S.h-L.floorY)*.5;x.font=`900 ${sz}px ${A.FONT}`;const words=line.syl.map(q=>q.text);let tw=x.measureText(words.join(' ')).width;if(tw>S.w*.9){sz*=S.w*.9/tw;x.font=`900 ${sz}px ${A.FONT}`;tw=x.measureText(words.join(' ')).width;}
  x.fillStyle='rgba(0,0,0,.55)';rr(x,S.x+S.w/2-tw/2-sz*.6,y-sz*.85,tw+sz*1.2,sz*1.7,sz*.4);x.fill();let px=S.x+S.w/2-tw/2;
  line.syl.forEach(q=>{const w=x.measureText(q.text+' ').width,lit=el>=q.t;x.textAlign='left';x.textBaseline='middle';x.fillStyle=lit?GOLD:'#fff';x.fillText(q.text,px,y);
   if(el>=q.t&&el<q.t+q.d){x.fillStyle='#ff4a6a';x.beginPath();x.arc(px+x.measureText(q.text).width/2,y-sz*.85-Math.abs(Math.sin((el-q.t)/q.d*Math.PI))*sz*.5,sz*.18,0,7);x.fill();}px+=w;});}
 // ---------------------------------------------------------------- controls: drawn right on the stage, over each player's own boy
 const fitText=(text,px,py,maxW,o)=>{x.font=`900 ${o.size}px ${A.FONT}`;const w=x.measureText(text).width;outlined(x,text,px,py,w>maxW?{...o,size:o.size*maxW/w}:o);};
 const shown=i=>on?i===me:true;
 // a player's patch of stage: the room above their boy's head (two players on one phone: each in their own half)
 function zone(i){const b=boyPos(i),h=L.boyH,lo=L.two?(i?L.W/2:0):0,hi=L.two?(i?L.W:L.W/2):L.W,
   w=Math.min((hi-lo)*.94,Math.max(h*2.4,170)),x0=Math.max(lo+4,Math.min(hi-4-w,b.x-w/2)),
   top=L.top+Math.max(13,Math.min(L.W*.032,20))*2.9,head=b.y-h*1.06,sz=Math.max(11,Math.min((head-top)/4.2,h*.16,24));
  return {i,x:x0,w,cx:x0+w/2,bx:b.x,top,head,feet:b.y,h,sz,lo,hi,side:L.two?(i?1:-1):-1};}
 // line k above the head (0 = just above it)
 const above=(F,k)=>Math.max(F.top+F.sz*.6,F.head-F.sz*(.8+1.4*k));
 const ARROW={up:-Math.PI/2,down:Math.PI/2,left:Math.PI,right:0},DCOL={up:'#ff5a7a',down:'#ffc23f',left:'#4ad4ff',right:'#7dff6a'};
 function arrow(cx,cy,sz,dir,col,alpha=1){x.save();x.globalAlpha=alpha;x.translate(cx,cy);x.rotate(ARROW[dir]);x.fillStyle=col;x.strokeStyle=INK;x.lineWidth=Math.max(2,sz*.08);
  x.beginPath();x.moveTo(sz*.5,0);x.lineTo(0,-sz*.42);x.lineTo(0,-sz*.18);x.lineTo(-sz*.45,-sz*.18);x.lineTo(-sz*.45,sz*.18);x.lineTo(0,sz*.18);x.lineTo(0,sz*.42);x.closePath();x.fill();x.stroke();x.restore();}
 function timerBar(f){const w=Math.min(L.W*.5,320),y=Math.min(L.H-8,L.floorY+Math.max(10,(L.H-L.floorY)*.3)),x0=(L.W-w)/2;
  x.fillStyle='rgba(0,0,0,.5)';rr(x,x0-3,y-3,w+6,12,6);x.fill();x.fillStyle=f<.25?'#ff6060':GOLD;rr(x,x0,y,w*Math.max(0,Math.min(1,f)),6,3);x.fill();}
 function drawZones(){
  if(phase==='show'){const sz=Math.max(11,Math.min(L.W*.026,15));outlined(x,'TAP TO SKIP',L.W/2,L.H-sz*1.1,{size:sz,fill:'rgba(255,255,255,.55)',stroke:INK});return;}
  const R_=round;if(!R_)return;
  for(const i of [0,1])if(shown(i)&&!P[i].hidden)R_.draw?.(i,zone(i));
  const sz=Math.max(12,Math.min(L.W*.03,18));outlined(x,R_.name,L.W-10,L.top+sz*1.1,{size:sz,fill:'#fff',stroke:INK,align:'right'});
  if(R_.left&&phase!=='between')timerBar(R_.left());}
 // ---------------------------------------------------------------- ROUND 1: SHOW 'EM WHAT YOU GOT
 async function flexRound(){
  const chart=R.flexChart(seed,N.flex),LEAD=1.6;let t0=0;
  const st=[0,1].map(()=>({next:0,res:chart.map(()=>null)}));
  // the arrows fly in to a ring over the boy's head, or (short screens) from the side of the screen to a ring beside him
  const track=F=>{const sz=Math.max(26,Math.min(F.w*.3,F.h*.42,64)),vy=F.head-sz*.6,vLen=vy-(F.top+sz*.5);
   const hy=F.feet-F.h*.62,hx=F.bx+F.side*(F.h*.42+sz*.7),ex=F.side<0?F.lo+sz*.6:F.hi-sz*.6,hLen=Math.abs(hx-ex);
   return vLen>=hLen*.8||vLen>sz*3.2?{sz,hx:F.bx,hy:vy,sx:F.bx,sy:F.top+sz*.5}:{sz,hx,hy,sx:ex,sy:hy};};
  round={name:'SHOW \'EM',left:()=>1-(t-t0)/(chart[chart.length-1].t+1),draw(i,F){if(!human(i))return;const el=t-t0,T=track(F),sz=T.sz;
    x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=sz*.5;x.lineCap='round';x.beginPath();x.moveTo(T.sx,T.sy);x.lineTo(T.hx,T.hy);x.stroke();
    x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=3;x.beginPath();x.arc(T.hx,T.hy,sz*.62,0,7);x.stroke();
    chart.forEach((cl,k)=>{const f=(cl.t-el)/LEAD;if(f>1||f<-.25)return;const res=st[i].res[k];if(res&&res!=='miss')return;
     const q=Math.max(0,f),px=T.hx+(T.sx-T.hx)*q,py=T.hy+(T.sy-T.hy)*q;
     arrow(px,py,sz,cl.dir,DCOL[cl.dir],res==='miss'?.35:Math.min(1,(1-f)*4));
     if(sz>=40&&!res&&f>.15)outlined(x,R.POSES[cl.dir],px,py+sz*.58,{size:Math.max(9,sz*.2),fill:'#fff',stroke:INK});});
    if(P[i].combo>2)outlined(x,`COMBO ${P[i].combo}`,T.hx,T.hy+sz*.95,{size:Math.max(11,sz*.28),fill:GOLD,stroke:INK});
    if(el<chart[0].t)fitText('SWIPE THE ARROW AS IT HITS THE RING',F.cx,F.top+F.sz*.4,F.w,{size:F.sz,fill:'#fff',stroke:INK});}};
  const judge=(i,k,grade)=>{st[i].res[k]=grade;const p=P[i];if(grade==='miss'){p.combo=0;if(local(i))SND.SFX.flex('miss');}else{p.combo++;pose(i,chart[k].dir==='up'?'biceps':chart[k].dir==='down'?'crab':chart[k].dir==='left'?'side-left':'side-right',.7);if(local(i))SND.SFX.flex(grade);}
   p.lastGrade=grade;p.gradeT=.6;if(local(i))addScore(i,R.flexPoints(grade,p.combo));
   if(p.combo&&p.combo%6===0&&local(i)){say('praise',{shout:true});host.pose='point';hype=1;}};
  handlers.flex=(i,g,now)=>{if(g==='tap')return;const el=now-t0,s_=st[i];let k=s_.next;while(k<chart.length&&s_.res[k])k++;if(k>=chart.length)return;
   const cl=chart[k];if(el<cl.t-.35)return;judge(i,k,R.judgeFlex(el-cl.t,g,cl.dir));s_.next=k+1;};
  await roundCard('ROUND 1 · SHOW \'EM WHAT YOU GOT','The host calls the poses: swipe each arrow as it hits the line');
  await scene('showem',[[0,'host','All right, boys, show \'em what you got!',{shout:true,pose:'yell'}]]);
  if(on)await nf.start('flex');
  phase='flex';t0=t;const callTimes=chart.map(c=>c.t);let flexBand=SND.band(callTimes,0),bandHeld=false;
  // a pause stops the real band; it comes back in on the beat
  const bandWatch=setInterval(()=>{if(!s.alive){clearInterval(bandWatch);flexBand?.stop();return;}if(!flexBand?.real)return;if(s.paused&&!bandHeld){bandHeld=true;flexBand.stop();}else if(!s.paused&&bandHeld){bandHeld=false;flexBand=SND.band(callTimes,Math.max(.001,t-t0));}},50);
  // cpu boy: schedule its swipes
  const cpuJobs=cpu?chart.map((cl,k)=>{const r=R.cpuFlex(Rc,skill);const d=r.wrong?R.DIRS.find(d=>d!==cl.dir):cl.dir;return {at:cl.t+r.dt,k,d};}):[];
  let lastCall=-1,hk=0,hyUntil=0;const total=chart[chart.length-1].t,HYPE=[['hype1','What a crop!'],['hype2','That\'s a crop! Look at this guy\'s horse chest! Look at that!'],['hype3','Look at this little brick shithouse!'],['hype4','Look at the old meathead! Woo!']];
  while(s.alive){const el=t-t0;
   // the host hypes the boys in the sketch's own words, the band drops under him
   if(hk<HYPE.length&&el>=total*(.12+hk*.21)&&el<total-1){const [key,line]=HYPE[hk++];host.pose='yell';bubble={text:line,t:SND.clipLen(key)+.2,who:'host'};if(SND.hasClip(key)){SND.clip(key);SND.duck(true,.4);hyUntil=t+SND.clipLen(key);}else SND.say(line,{pitch:170,shout:true});}
   if(hyUntil&&t>=hyUntil){hyUntil=0;SND.duck(false);host.pose='point';}
   for(let k=lastCall+1;k<chart.length&&chart[k].t<=el;k++){lastCall=k;if(k%3===0&&t>=hyUntil&&!hyUntil){host.pose=host.pose==='sing'?'point':'sing';SND.say(R.POSES[chart[k].dir],{pitch:170,vol:.07});}}
   for(const j of cpuJobs)if(!j.done&&el>=j.at){j.done=true;handlers.flex(1,j.d,t0+j.at,true);}
   for(const i of [0,1])if(P[i].bot&&local(i)){const s_=st[i],k=s_.next;if(k<chart.length&&el>=chart[k].t-.02)handlers.flex(i,chart[k].dir,t);}
   for(const i of [0,1]){if(on&&i===them)continue;const s_=st[i];for(let k=s_.next;k<chart.length;k++){if(s_.res[k])continue;if(el>chart[k].t+R.FLEX.good){judge(i,k,'miss');s_.next=k+1;}else break;}}
   if(el>chart[chart.length-1].t+1)break;await sleep(0);}
  if(hyUntil)SND.duck(false);clearInterval(bandWatch);if(flexBand?.real)flexBand.stop();phase='between';
 }
 // the cpu calls handlers directly; let it bypass human() (handlers don't check)
 // ---------------------------------------------------------------- ROUND 2: GOOSE 'EM UP
 async function pumpRound(){
  round=null;
  const lead=score[0]===score[1]?0:score[0]>score[1]?0:1;
  await scene('goose',[[0,'host','What about three? You like the way his little muscles popped out?',{pose:'point',do:()=>pose(lead,'biceps',2.4)}],
   [2.9,'cal','It\'s not his muscles though.',{calPose:'stand'}],[4.35,'host','Yeah, sure, maybe we goose him a little bit.',{pose:'wipe'}],
   [7.15,'cal','You expect us to believe that they\'re real bodies?',{calPose:'point'}],[8.7,'host','What are you doing?',{pose:'mad'}],
   [9.6,'host','They\'re goosed, okay? They\'re in goose suits.',{pose:'mad'}],[12,'cal','What\'s a goose suit?',{calPose:'shrug'}],
   [13.2,'host','Oh my God. Goose suit. It\'s an old circus term.',{pose:'wipe'}],[16.7,'host','That\'s why we say goose suit, okay? That\'s why we say it.',{pose:'point'}],
   [20,'cal','Yeah, but why—',{calPose:'stand'}],[20.9,'host','BECAUSE IT\'S AN OLD CIRCUS TERM!',{shout:true,pose:'mad',do:()=>fx.shake(5)}]]);cal.pose='stand';
  await roundCard('ROUND 2 · GOOSE \'EM UP','TAP to goose up your goose suit · SWIPE UP to flex and bank it · don\'t let it POP!');
  for(let set=0;set<N.sets&&s.alive;set++){
   const pop=R.popPoint(seed,set);let t0=0,live=true;
   for(const p of P){p.pump=0;p.popped=false;p.banked=false;p.set=set;p.creak=0;}
   const end=i=>{const p=P[i];if(p.done)return;p.done=true;const pts=p.popped?0:R.pumpPoints(p.pump,p.banked);p.sets[set]=p.popped?'POP':pts;if(local(i)&&pts)addScore(i,pts,`+${pts}`);};
   for(const p of P)p.done=false;
   round={name:`GOOSE · SET ${set+1}/${N.sets}`,left:()=>1-(t-t0)/R.PUMP.secs,draw(i,F){const p=P[i],gw=Math.max(12,F.h*.13),gh=F.h*.9,gy=F.feet-F.h*.95,
     gx=Math.max(4,Math.min(L.W-gw-4,F.side<0?F.bx-F.h*.48-gw:F.bx+F.h*.48));
     x.fillStyle='rgba(20,20,20,.8)';rr(x,gx,gy,gw,gh,gw/2);x.fill();const lv=p.popped?0:p.pump,grd=x.createLinearGradient(0,gy+gh,0,gy);grd.addColorStop(0,'#3dff7a');grd.addColorStop(.6,'#ffd23f');grd.addColorStop(1,'#ff3a3a');
     x.fillStyle=grd;rr(x,gx+3,gy+3+(gh-6)*(1-lv),gw-6,(gh-6)*lv,gw/2-3);x.fill();
     if(p.creak>0){x.strokeStyle=`rgba(255,60,60,${p.creak})`;x.lineWidth=4;rr(x,gx-3,gy-3,gw+6,gh+6,gw/2+3);x.stroke();}
     const sz=F.sz;
     if(p.popped)fitText('POPPED!',F.cx,above(F,0),F.w,{size:sz*1.4,fill:'#ff5050',stroke:INK});
     else if(p.banked)fitText(`BANKED ${R.pumpPoints(p.pump,true)}`,F.cx,above(F,0),F.w,{size:sz*1.15,fill:'#3dff7a',stroke:INK});
     else if(human(i)){fitText('TAP TO GOOSE!',F.cx,above(F,2),F.w,{size:sz*1.15,fill:'#fff',stroke:INK});fitText('↑ SWIPE UP = FLEX & BANK',F.cx,above(F,1),F.w,{size:sz*.8,fill:GOLD,stroke:INK});
      fitText(`worth ${R.pumpPoints(p.pump,true)}`,F.cx,above(F,0),F.w,{size:sz*.75,fill:'#ddd',stroke:INK});}
}};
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
  round={get name(){return `STOP · ${Math.min(k+1,N.cuts)}/${N.cuts}`;},draw(i,F){const p=P[i],sz=F.sz;
    if(p.freezeT>0&&p.freeze)return;// the stage shows FROZE! / STILL FLEXING over the boy
    if(p.hold){x.save();x.globalCompositeOperation='lighter';x.fillStyle='rgba(61,255,122,.35)';x.beginPath();x.ellipse(F.bx,F.feet,F.h*.42,F.h*.09,0,0,7);x.fill();x.restore();}
    if(music){if(!human(i))return;fitText(p.hold?'FLEXING!':'HOLD TO FLEX',F.cx,above(F,1),F.w,{size:sz*1.25,fill:p.hold?'#3dff7a':'#fff',stroke:INK});
     fitText(p.hold?`+${R.STOP.holdPts}/s · let go on STOP!`:'press and hold anywhere',F.cx,above(F,0),F.w,{size:sz*.72,fill:GOLD,stroke:INK});}
    else if(human(i))fitText(t<cutAt+1.4&&cutAt<Infinity?'FREEZE!':'GET READY…',F.cx,above(F,0),F.w,{size:sz,fill:'#fff',stroke:INK});}};
  // a press = start holding, a lift = let go. After the cut the first lift is judged
  handlers.stop=(i,g,now)=>{const p=P[i];if(g==='tap'){if(!p.freeze&&now<cutAt)p.hold=true;return;}if(g!=='lift')return;
   if(p.hold&&now>=cutAt&&!p.freeze)judgeOne(i,now-cutAt);p.hold=false;};
  const judgeOne=(i,dt)=>{const p=P[i];if(p.freeze)return;const r=R.judgeFreeze(dt);p.freeze=r.grade;p.freezeT=1.3;pose(i,'stand',.2);
   if(local(i)){if(r.pts)addScore(i,r.pts,(r.pts>0?'+':'')+r.pts,r.pts<0?'#ff6060':GOLD);if(r.pts<0){host.pose='mad';say(null,{line:'I said STOP!',shout:true});}}};
  for(k=0;k<N.cuts&&s.alive;k++){const ch=chart[k];
   for(const p of P){p.freeze=null;p.freezeT=0;p.hold=false;p.cpuBack=0;}
   if(on)await nf.start('stop'+k);if(!s.alive)return;
   phase='stop';cutAt=Infinity;host.pose='point';say('music',{shout:true});t0=t+.6;await sleep(.6);
   music=true;const beat=60/(118+k*6),beats=[];for(let b=0;b*beat<ch.run+.5;b++)beats.push(b*beat);band=SND.band(beats,0);const stopWatch=setInterval(()=>{if(!s.alive||s.paused){band?.stop();if(!s.alive)clearInterval(stopWatch);}},50);
   const cr=cpu?R.cpuFreeze(Rc,skill):null;if(cpu)P[1].hold=true;let faked=false;
   while(s.alive){const el=t-t0;
    if(ch.fake!=null&&!faked&&el>=ch.fake){faked=true;host.pose='mad';bubble={text:'STOP THE… no, keep it going!',t:1.6,who:'host'};SND.say('stop the',{shout:true,pitch:190});
     if(cpu&&cr.fooled){P[1].hold=false;P[1].cpuBack=t+.7;}}
    if(cpu&&!P[1].hold&&P[1].cpuBack&&t>=P[1].cpuBack){P[1].hold=true;P[1].cpuBack=0;}
    for(const i of [0,1])if(P[i].bot&&local(i))P[i].hold=true;
    // flexing pays while the music plays
    for(const i of [0,1])if(local(i)&&P[i].hold){P[i].holdAcc+=1/60*R.STOP.holdPts;const n=Math.floor(P[i].holdAcc);if(n>0){P[i].holdAcc-=n;addScore(i,n);}if(P[i].poseT<=0)pose(i,(t*2|0)%2?'biceps':'crab',.5);}
    if(el>=ch.run)break;await sleep(0);}
   if(!s.alive){clearInterval(stopWatch);return;}
   // STOP THE MUSIC. HARD!
   music=false;clearInterval(stopWatch);band?.stop();SND.SFX.cut();cutAt=t;host.pose='mad';fx.shake(5);
   {const key=k%2?'stop-c':'stop-a',line=k%2?'All right, stop the music. Stop music!':'Okay, STOP THE MUSIC!';bubble={text:line,t:1.6,who:'host'};if(SND.hasClip(key))SND.clip(key);else SND.say('stop the music hard',{shout:true,pitch:200});}
   for(const i of [0,1])if(local(i)&&!P[i].hold)P[i].freeze='STILL';
   const cpuLet=cpu?cutAt+cr.react:0;
   while(s.alive&&t<cutAt+R.STOP.still+.1){
    if(cpu&&P[1].hold&&t>=cpuLet)handlers.stop(1,'lift',t);
    for(const i of [0,1])if(P[i].bot&&local(i)&&P[i].hold&&t>=cutAt+.14)handlers.stop(i,'lift',t);
    await sleep(0);}
   for(const i of [0,1])if(local(i)&&!P[i].freeze)judgeOne(i,null);
   for(const p of P)p.hold=false;
   phase='between';
   if(k===0)await scene('stop-b',[[0,'host','HARD! I want you to cut it out HARD!',{shout:true,pose:'mad'}]]);else await sleep(1.1);
   host.pose='point';
  }
  round=null;
 }
 // ---------------------------------------------------------------- HYDRATION BREAK (reaction duel)
 async function waterBreak(k){
  host.pose='wipe';host.sweat=Math.min(1,host.sweat+.35);say('water',{line:LINES.water[k%LINES.water.length]});
  setBanner('HYDRATION BREAK','first to tap when he yells WATER! hands him the jug',2.4);await show(2.4,false);
  for(const p of P){p.water=null;p.early=false;}
  let t0=0,go=Infinity;const delay=R.waterDelay(seed,k);
  round={name:'HYDRATE',draw(i,F){const p=P[i],sz=F.sz;
    if(p.early)fitText('TOO EAGER! −30',F.cx,above(F,0),F.w,{size:sz,fill:'#ff6060',stroke:INK});
    else if(p.water!=null)fitText(`${Math.round(p.water*1000)} ms`,F.cx,above(F,0),F.w,{size:sz*1.1,fill:'#8cf',stroke:INK});
    else if(t>=go){const r=Math.min(F.w*.3,(F.head-F.top)*.48,F.h*.45),cy=Math.max(F.top+r,F.head-r*1.05);x.fillStyle='#2a9cff';x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(F.cx,cy,r,0,7);x.fill();x.stroke();
     outlined(x,'TAP!',F.cx,cy,{size:r*.62,fill:'#fff',stroke:INK});}
    else if(human(i))fitText('WAIT FOR IT…',F.cx,above(F,0),F.w,{size:sz*.85,fill:'#fff',stroke:INK});}};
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
  await scene('bossup',[[0,'host','All right, let\'s get the boss up here. Stop the music.',{pose:'point'}]]);
  await scene('calvin',[[0,'host','Yeah, let\'s get the boss up here! Mr. Calvin Trempane!',{pose:'yell'}],[2.25,'host','Where\'s Cal?',{pose:'point'}]]);
  await scene('whereyou',[[0,'host','Where are you, Calvin?']]);
  await scene('cal-no',[[0,'cal','No, I don\'t want to.']]);
  await scene('shy',[[0,'host','Okay, he\'s being shy. Everybody clap so he\'s gotta come up!',{shout:true,pose:'yell'}]]);
  await roundCard('EVERYBODY CLAP','TAP AS FAST AS YOU CAN so the boss has gotta come up');
  for(const p of P)p.claps=0;let t0=0;
  round={name:'CLAP!',left:()=>1-(t-t0)/R.CLAP.secs,draw(i,F){const p=P[i],sz=F.sz,pop=1+.18*Math.max(0,1-(p.poseT||0)*4);
    outlined(x,String(p.claps),F.cx,above(F,0),{size:sz*1.8*pop,fill:PCOL[i],stroke:INK});
    outlined(x,'👏',F.cx,above(F,1.4),{size:sz*1.6,fill:'#fff',stroke:INK});
    if(human(i)&&p.claps<4)fitText('TAP TAP TAP!',F.cx,above(F,2.6),F.w,{size:sz,fill:'#fff',stroke:INK});}};
  handlers.clap=(i,g)=>{if(g!=='tap')return;P[i].claps++;pose(i,P[i].claps%2?'biceps':'crab',.25);if(local(i)&&P[i].claps%3===0)SND.applause(.25,.6);};
  if(on)await nf.start('clap');phase='clap';t0=t;const rate=cpu?R.cpuClapRate(Rc,skill):0;let cn=0,said=false;const bed=SND.hasClip('clapbed')&&SND.clip('clapbed');
  cal.where='walk';cal.k=0;cal.pose='walk-1';
  while(s.alive&&t-t0<R.CLAP.secs){const el=t-t0;hype=Math.min(1,(P[0].claps+P[1].claps)/50);
   cal.k=Math.min(.92,el/R.CLAP.secs*.55+(P[0].claps+P[1].claps)/120);cal.pose=(t*3|0)%2?'walk-1':'walk-2';
   if(!said&&el>R.CLAP.secs*.3){said=true;const line='See, that\'s happening! Yeah, come up! Hurry up! Come on!';if(bed)bubble={text:line,t:2.6,who:'host'};else say(null,{line,shout:true});}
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
  await scene('loves',[[0,'host','It\'s good! Everybody loves when the boss comes up.',{pose:'point'}],[2.3,'host','It\'s fun when the boss comes up. Everybody loves it.'],[4.45,'host','How you doing, Cal?']]);
  await scene('cal-good',[[0,'cal','I\'m doing good. I\'m just a little confused as to what this is?',{calPose:'shrug'}]]);
  await scene('helping',[[0,'host','Well, you\'re gonna be helping me out today.',{pose:'point',calPose:'stand'}]]);
  await scene('judge',[[0,'host','\'Cause you\'re gonna be the Little Buff Boys\' one and only…',{pose:'sing'}],[5.95,'host','BODY JUDGE!',{pose:'yell',do:()=>{fx.shake(4);hype=1;}}]]);
  await scene('cal-nojudge',[[0,'cal','I don\'t wanna do that.',{calPose:'shrug'}]]);
  await scene('noproblem',[[0,'host','No, no, that\'s okay. It\'s not a problem.',{pose:'point'}]]);cal.pose='stand';
 }
 // ---------------------------------------------------------------- THE PICK: who's the best little body?
 async function thePick(){
  round=null;for(const p of P){p.eye=0;p.eyeT=0;pose(p.i,'stand',.1);}
  await scene('pick',[[0,'host','Okay, wow, it\'s time to pick.',{pose:'point'}],[1.9,'host','And my friend, I do not envy you at all.',{pose:'wipe'}]]);
  await scene('number1',[[0,'host','Who\'s your number one pick?',{pose:'point'}],[1.55,'cal','I don\'t know.',{calPose:'shrug'}]]);
  // not a regular Tuesday (the sketch, word for word)
  await scene('tuesday',[[0,'host','So where are we, huh? What are we thinking?',{pose:'point'}],[2.6,'cal','I\'m thinking this is—',{calPose:'stand'}],
   [3.8,'host','Who\'s the best little boy?',{pose:'yell'}],[4.8,'cal','I\'m thinking—'],[6.75,'host','Who\'s the carved beef?',{pose:'point'}],
   [8.15,'cal','I\'m thinking this is—'],[9.7,'host','Who\'s your carved ham up here? Who\'s carved up?',{pose:'yell'}],
   [12.6,'host','What are we thinking?',{pose:'point'}],[13.75,'cal','I\'m thinking this is not a regular Tuesday for me.',{calPose:'shrug'}],
   [15.9,'host','…',{pose:'mad',do:()=>{host.sweat=Math.min(1,host.sweat+.4);}}],[18.4,'host','Nope.',{pose:'mad'}]]);
  SND.SFX.cut();fx.shake(6);host.pose='mad';
  await scene('stop-c',[[0,'host','All right, stop the music. Stop music.',{pose:'mad'}]]);host.pose='wipe';
  await scene('kill',[[0,'host','All right, look, you have to pick, all right? You\'re killing these kids!',{shout:true,pose:'mad'}]]);
  await roundCard('CATCH CAL\'S EYE','He can\'t pick: TAP to flex when he\'s looking at YOUR boy · flexing at nobody costs you');
  const path=R.gazePath(seed);let t0=0;
  round={name:'THE PICK',left:()=>1-(t-t0)/R.EYE.secs,draw(i,F){const p=P[i],sz=F.sz,mine=gaze===i;
    if(mine&&human(i))fitText('HE\'S LOOKING! FLEX!',F.cx,above(F,1),F.w,{size:sz*1.3,fill:GOLD,stroke:INK});
    else if(human(i))fitText(gaze<0?'wait for his eye…':`he's looking at ${gaze<2?(s.players[gaze]?.name||'them'):gaze===2?'Little Goliath':'Troll Boy'}`,F.cx,above(F,1),F.w,{size:sz*.75,fill:'#ddd',stroke:INK});
    if(human(i))fitText(`caught his eye ${p.eye}×`,F.cx,above(F,0),F.w,{size:sz*.8,fill:PCOL[i],stroke:INK});}};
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
  await scene('goliath',[[0,'host','Is it gonna be Little Goliath?',{pose:'point',do:()=>{extras[0].pose='flex';extras[0].poseT=1.6;}}],
   [1.8,'host','Is it gonna be Troll Boy?',{pose:'point',do:()=>{extras[1].pose='flex';extras[1].poseT=1.6;}}]]);
  await scene('cal-troll',[[0,'cal','Troll Boy.',{calPose:'point',do:()=>{extras[1].pose='cheer';extras[1].poseT=1.4;}}]]);
  await scene('trollboy',[[0,'host','Nah, no, not Troll Boy. It\'s not gonna be Troll Boy.',{pose:'mad'}],[1.75,'host','We\'re not doing Troll Boy, all right?'],
   [3.35,'host','I mean, you get that, right, Troll Boy?',{pose:'point'}],[4.7,'host','You get why it can\'t be you?'],
   [5.95,'troll','…yeah.',{do:()=>{extras[1].pose='sad';extras[1].poseT=99;}}],[6.45,'host','Okay, see? He gets it.',{pose:'point'}],
   [7.7,'host','This can\'t be Troll Boy.',{pose:'wipe'}]]);extras[1].pose='sad';extras[1].poseT=99;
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
  // the back-row kids flex along on their own beat (Goliath and Troll Boy only when the scene says so)
  for(const e of extras){e.poseT=Math.max(0,e.poseT-dt);if(e.poseT<=0)e.pose=e.ph!=null&&extrasOn&&phase!=='end'&&((t*.55+e.ph)%1)<.55?'flex':'stand';}
  if(bubble)bubble.t-=dt;if(banner)banner.t-=dt;hype=Math.max(0,hype-dt*.25);
  x.fillStyle='#0b0510';x.fillRect(0,0,s.W,s.H);fx.begin(x);drawStage();drawZones();fx.draw(x);fx.end(x);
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
 SND.loadClips();await BS.ready(BS.SLOT_NAMES,4000);if(!s.alive)return;layout();
 const intro=`Little Buff Boys (the I Think You Should Leave sketch): you're the boys. Each of you is a little buff boy in a goose suit${on?'':cpu?' (another little buff boy is up there with you)':' (P1 plays on the left half of the screen, P2 on the right)'}. EVERYBODY CLAP: tap like crazy so the boss, Cal, has gotta come up and be the body judge. SHOW 'EM: swipe each arrow the host calls as it hits the line. GOOSE 'EM UP: tap to goose your suit, swipe up to bank it before it pops. STOP THE MUSIC, HARD: hold to flex, let go the instant he yells stop. Between rounds, first to tap when he yells WATER! THE PICK: tap when Cal looks at your boy.`;
 s.hint(intro);
 if(!await s.pass(0,intro,on?'Ready':cpu?'Showtime':'Both ready'))return;
 await SND.clipsReady(8000);if(!s.alive)return;
 if(on){phase='sync';await nf.start('open');if(!s.alive)return;}
 // OPEN
 phase='show';host.x=-.2;host.tx=-.2;
 for(let k=0;k<=24&&s.alive;k++){curtain=k/24;await sleep(.04);}
 host.tx=.2;
 await sleep(1.5);// he walks out (owner, Dec 23: the Miss Paulson shout-out is another man's joke, gone)
 await scene('warm',[[0,'host','George X employees, please put your warm hands together for…',{shout:true,pose:'yell'}]]);
 setBanner('MASON\'S TRAVELING CORPORATE COMPETITIONS','presents THE LITTLE BUFF BOYS COMPETITION',SND.clipLen('presents'));
 if(SND.hasClip('presents'))await scene('presents',[[0,'host','',{pose:'yell'}]]);else{SND.applause(1.5,.8);await show(2.4,true);}banner=null;skipReq=false;
 if(s.alive){host.pose='sing';let end,real=SND.hasClip('theme');
  if(real){SND.clip('theme');karaoke={t0:t,lines:THEME_LYRICS};end=t+SND.clipLen('theme');}
  else{const th=SND.singTheme();karaoke={t0:t,lines:th.lines};end=t+th.dur;}skipReq=false;
  phase='show';while(t<end&&s.alive&&!(skipReq&&t>end-SND.clipLen('theme')+.5)){host.pose=(t*2|0)%3?'sing':'point';await sleep(.05);}if(skipReq){if(real)SND.stopClip(.3);else SND.hush();}karaoke=null;}
 if(!s.alive)return;
 for(const p of P){p.hidden=false;p.x=p.i?.5:-.6;p.tx=0;pose(p.i,'run-1',1.2);}extrasOn=true;const ro=SND.hasClip('runout')&&SND.clip('runout');if(!ro)SND.cheer(.8);
 for(let k=0;k<12&&s.alive;k++){for(const p of P)if(p.poseT>0)p.pose=k%2?'run-1':'run-2';await sleep(.1);}
 for(const p of P)pose(p.i,'biceps',1.2);extras[0].pose='flex';extras[0].poseT=1.2;
 if(ro){host.pose='yell';await show(Math.max(.5,SND.clipLen('runout')-1.2),true);}
 await scene('crop',[[0,'host','There they are, the George X boys!',{pose:'yell'}],[4.1,'host','What a crop. That\'s a big crop.',{pose:'point',do:()=>{for(const p of P)pose(p.i,'biceps',1.5);}}]]);
 await scene('year',[[0,'host','They\'ve been working on these little bodies all year long…',{pose:'point'}],[3.8,'host','…so we can bring you the Little Buff Boys Competition 2021!',{pose:'yell'}]]);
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
 if(alone&&w===0)s.solo.won=true;
 s.finish([score[0],score[1]],`Little Buff Boys: ${s.players[0].name} ${score[0]}, ${s.players[1].name} ${score[1]}.`);
}
Object.assign(exports,{buffBoys});
