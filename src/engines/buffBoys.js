// LITTLE BUFF BOYS (I Think You Should Leave): the kids' bodybuilding show as a two-player party game.
// YOU ARE THE BOYS: each player is a little buff boy in a muscle suit wearing their own face; the show's host and the
// body judge run everything. The episode, in order:
//   OPEN          curtain, the host struts out and sings the theme (badly), chugs his giant water jug, the boys run out.
//   1 FLEX CALL   the host calls poses on the beat: swipe the pose's arrow as its card hits the line (combos!).
//   2 PUMP ROOM   tap to pump your muscle suit up, swipe UP to flex and bank it before it POPS (3 sets, hidden limit).
//   3 GOOSE WALK  the boys come back in goose suits: tap on the beat to waddle, swipe UP on HONK beats; first across wins.
//   HYDRATION     between rounds the host is drenched: first to tap when he yells WATER! hands him the jug.
//   FINALE        EVERYBODY CLAP: tap as fast as you can so the crowd claps for your boy. Everybody clapped, so the boss
//                 (a random audience member) has to come up, and he crowns the boy the crowd wanted.
// The judge holds up scorecards after each round; points decide the winner.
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
// the host's lines (our own; "brick shithouse" and "everybody clapped, so you gotta come up" are the owner's picks)
const LINES={
 open:['Welcome to LITTLE BUFF BOYS!','Are you ready to see some BOYS?!','It is hot under these lights!'],
 boys:['Here they come! Look at these little brick shithouses!','Bring out the BOYS!','Look at the SIZE of these boys!'],
 praise:['BRICK SHITHOUSE!','That boy is a little brick shithouse!','He\'s nine and he\'s got PYTHONS!','Look at those GUNS!','That is a STACKED little boy!','Somebody get this kid a protein shake!','Big boy! BIG BOY!'],
 miss:['Oh, he\'s shy!','Come on, little man!','Flex it! FLEX IT!'],
 pump:['Pump it! PUMP IT!','Get that suit nice and tight!','More air! He needs more air!'],
 pop:['OH! HE POPPED!','The suit\'s gone! The suit is GONE!','Somebody grab the stuffing!'],
 goose:['Get the goose suits on \'em!','Waddle, boys! WADDLE!','Honk if you\'re buff!'],
 water:['I\'m sweating like crazy up here!','Somebody gimme the water!','I gotta stay wet up here!'],
 clap:['Make some noise for your boy!','I wanna hear it! LOUDER!'],
 boss:['Everybody clapped, so you gotta come up!','The boss has gotta come up! Everybody clapped!','Come on up here, boss! Everybody clapped!']};
const pickL=(Rn,k)=>{const a=LINES[k];return a[Math.floor(Rn()*a.length)];};

async function buffBoys(s){
 const [c,x]=s.canvas(900,600,{fill:true});const fb=fullBleed(s,{bg:'#0b0510'});s.shared=true;s.updateScores();
 const on=!!s.online,me=on?s.online.me:0,them=1-me,cpu=!on&&isCpu(s),board=s.origin==='board';
 const seed='buff:'+Math.floor(s.random()*1e9),Rn=seededRandom(seed+':lines'),Rc=seededRandom(seed+':cpu'),skill=cpu?.25+.7*cpuSkill(s):.6;
 const N={flex:board?14:22,sets:board?2:R.PUMP.sets,steps:board?16:R.GOOSE.steps,water:board?1:2};
 const fx=new Fx(),score=[0,0],rounds=[[],[]];let t=0,phase='load',banner=null,bubble=null,showT=0;
 const P=[0,1].map(i=>({i,pose:'stand',poseT:0,mood:null,pump:0,popped:false,banked:false,set:0,sets:[],combo:0,goose:0,trip:0,honkOK:-1,claps:0,
  x:0,tx:0,lastGrade:null,gradeT:0,react:0,wet:0,water:null,early:false,outfit:'boy',hidden:true,done:false}));
 const host={x:-.2,tx:.2,pose:'walk-1',sweat:.2,flip:false,chug:0};
 let curtain=0,boss=null,crown=-1,cards=null,karaoke=null,round=null;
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
  L={W,H,top,wide,S,lanes,floorY,boyH:Math.min(S.h*.42,S.w*.3),hostH:Math.min(S.h*.64,S.w*.44),judgeH:Math.min(S.h*.3,S.w*.26)};return L;
 }
 // ---------------------------------------------------------------- input: down = tap (at once), a move past the line = swipe
 const ptrs=new Map();
 function ownerAt(px,py){if(on)return me;if(cpu)return 0;const ln=L.lanes;for(let i=0;i<2;i++){const r=ln[i];if(r&&px>=r.x&&px<r.x+r.w&&py>=r.y&&py<r.y+r.h)return i;}return px<L.W/2?0:1;}
 const pt=ev=>{const r=c.getBoundingClientRect();return {x:(ev.clientX-r.left)*s.W/r.width,y:(ev.clientY-r.top)*s.H/r.height};};
 s.on(c,'pointerdown',ev=>{if(s.paused||!L)return;const p=pt(ev),o=ownerAt(p.x,p.y);try{c.setPointerCapture(ev.pointerId);}catch(e){}ptrs.set(ev.pointerId,{o,x0:p.x,y0:p.y,sw:false});ev.preventDefault();input(o,'tap');});
 s.on(c,'pointermove',ev=>{const d=ptrs.get(ev.pointerId);if(!d||d.sw)return;const p=pt(ev),dx=p.x-d.x0,dy=p.y-d.y0,th=Math.max(20,Math.min(L.W,L.H)*.045);
  if(Math.hypot(dx,dy)>th){d.sw=true;input(d.o,Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'));}});
 const lift=ev=>ptrs.delete(ev.pointerId);s.on(c,'pointerup',lift);s.on(c,'pointercancel',lift);
 const KEYS={a:[0,'left'],d:[0,'right'],w:[0,'up'],s:[0,'down'],' ':[0,'tap'],arrowleft:[1,'left'],arrowright:[1,'right'],arrowup:[1,'up'],arrowdown:[1,'down'],enter:[1,'tap']};
 s.on(document,'keydown',ev=>{if(s.paused||!s.alive||ev.repeat)return;const k=KEYS[String(ev.key).toLowerCase()];if(!k)return;ev.preventDefault();const o=on?me:cpu?0:k[0];input(o,k[1]);});
 let skipReq=false;
 function input(i,g){if(!human(i))return;if(phase==='show'){skipReq=true;return;}const h=handlers[phase];if(h)h(i,g,t);}
 const handlers={};
 // ---------------------------------------------------------------- timing helpers (game clock, stops while paused)
 const timers=[];const sleep=sec=>new Promise(r=>timers.push({at:t+sec,r}));
 async function show(sec,skippable=true){phase='show';skipReq=false;const end=t+sec;while(t<end&&s.alive){if(skippable&&skipReq&&t>end-sec+.6)break;await sleep(.05);}}
 const say=(k,{who='host',shout=false,line=null}={})=>{const text=line||pickL(Rn,k);bubble={text,t:2.6,who};SND.say(text,{pitch:who==='host'?165:130,shout});return text;};
 const setBanner=(a,b,d=2.2)=>{banner={a,b,t:d,max:d};};
 const pose=(i,p,d=.6)=>{P[i].pose=p;P[i].poseT=d;};
 const addScore=(i,v,label,col)=>{score[i]+=v;rounds[i][rounds[i].length-1]=(rounds[i][rounds[i].length-1]||0)+v;s.setScores([score[0],score[1]]);
  if(label){const b=boyPos(i);fx.pop(b.x,b.y-L.boyH*.9,label,{color:col||PCOL[i],stroke:INK,size:Math.max(14,L.boyH*.13),life:1});}};
 // online: one value each per tag, both phones end up with both
 const xch=new Map();const xwait=new Map();
 function exchange(tag,v){nf?.event({x:[tag,v]});return new Promise(r=>{const got=()=>{const m=xch.get(tag);if(m!==undefined)return r(m);if(!nf||nf.gone)return r(null);xwait.set(tag,got);};got();});}
 const nf=on?netField(s,{hz:10,
  pack:i=>{const p=P[i];return {sc:score[i],po:p.pose,pu:+p.pump.toFixed(3),pp:p.popped?1:0,g:p.goose,tr:p.trip>0?1:0,cl:p.claps,o:p.outfit,gr:p.gradeT>0?p.lastGrade:0};},
  unpack:(i,d)=>{const p=P[i];score[i]=d.sc|0;s.setScores([score[0],score[1]]);if(d.po&&d.po!==p.pose)pose(i,d.po,.6);p.pump=+d.pu||0;if(d.pp&&!p.popped){p.popped=true;SND.SFX.pop();fx.shake(6);}if(!d.pp)p.popped=false;
   p.goose=d.g|0;p.trip=d.tr?.3:0;p.claps=d.cl|0;p.outfit=d.o==='goose'?'goose':'boy';if(d.gr&&d.gr!==p.lastGrade){p.lastGrade=d.gr;p.gradeT=.6;}},
  onEvent:e=>{if(Array.isArray(e?.x)){xch.set(e.x[0],e.x[1]);const w=xwait.get(e.x[0]);if(w){xwait.delete(e.x[0]);w();}}}}):null;
 s.debug={get phase(){return phase;},P,score,rounds,seed,get round(){return round;},skip(){skipReq=true;},
  get bot(){if(!on)return '';P[me].bot=true;return 'drive';},auto(i=0){P[i].bot=true;}};
 // ---------------------------------------------------------------- the stage
 const boyPos=i=>{const l=L||layout(),S=l.S;if(P[i].outfit==='goose'){const g=Math.min(1,P[i].goose/N.steps);return {x:S.x+S.w*(.2+.56*g)+(i?S.w*.07:0),y:l.floorY-(i===0?S.h*.07:-S.h*.02)};}
  return {x:S.x+S.w*(.46+i*.22)+P[i].x*S.w,y:l.floorY};};
 const face=i=>(g,fx_,fy,d,p)=>{const p_=P[i];const m=p_.popped||p==='popped'?'sad':p==='sad'?'sad':p==='win'?'win':p_.gradeT>0&&p_.lastGrade==='miss'?'sad':p==='pump'?'angry':p==='trip'?'sad':p_.react>0?'win':'normal';
  HF.drawFace(s,g,i,fx_,fy,d,m,i===0?1:-1,.74);};
 function drawStage(){
  const S=L.S;x.save();x.beginPath();x.rect(S.x,S.y,S.w,S.h);x.clip();
  A.drawStage(x,S,t,{floorY:L.floorY});
  // judge's desk (right front), host, boys back to front
  const jx=S.x+S.w*.9,jh=L.judgeH;A.drawJudge(x,jx,L.floorY+S.h*.04,jh,'sit',{cards,t});
  if(host.x>-.15&&host.x<1.15)A.drawHost(x,S.x+S.w*host.x,L.floorY-S.h*.02,L.hostH,host.pose,{t,sweat:host.sweat,flip:host.flip});
  for(const i of [0,1]){const p=P[i];if(p.hidden)continue;const b=boyPos(i),h=L.boyH*(p.outfit==='goose'?.95:1);
   const pp=p.outfit==='goose'?(p.trip>0?'trip':p.honkT>0?'honk':(p.goose%2?'step-2':'step-1')):(p.popped?'popped':p.poseT>0||p.pose==='pump'?p.pose:p.pose);
   if(p.outfit==='goose')A.drawGoose(x,b.x,b.y,h,pp,{side:i,face:face(i),t});else A.drawBoy(x,b.x,b.y,h,pp,{side:i,face:face(i),pump:p.pump,t});
   if(p.gradeT>0){const sz=Math.max(14,h*.12);outlined(x,p.lastGrade==='perfect'?'PERFECT!':p.lastGrade==='good'?'GOOD':'MISS',b.x,b.y-h*1.02,{size:sz,fill:p.lastGrade==='miss'?'#ff6060':p.lastGrade==='perfect'?GOLD:'#8cf',stroke:INK,alpha:Math.min(1,p.gradeT*3)});}
   if(crown===i){const cy=b.y-h*.98;x.font=`${h*.2}px serif`;x.textAlign='center';x.fillText('👑',b.x,cy);}}
  if(boss){const bx=S.x+S.w*boss.x;A.drawBoss(x,bx,L.floorY+(boss.y||0)*S.h,L.boyH*1.25,boss.pose,{t,face:(g,fx_,fy,d,m)=>{if(!boss.id||!HF.drawFaceById(g,boss.id,m,fx_,fy,d*.74,1)){g.fillStyle='#e8a878';g.beginPath();g.arc(fx_,fy,d*.48,0,7);g.fill();}}});}
  A.drawCrowd(x,S,S.y+S.h*.9,t,{hype:hype});
  A.drawCurtain(x,S,curtain);
  if(karaoke)drawKaraoke();
  if(bubble&&bubble.t>0)drawBubble();
  x.restore();
 }
 let hype=0;
 function drawBubble(){const S=L.S,sz=Math.max(13,Math.min(S.w*.034,22));x.font=`900 ${sz}px ${A.FONT}`;const words=bubble.text.split(' '),maxW=S.w*.46,lines=[];let cur='';
  for(const w of words){const tt=cur?cur+' '+w:w;if(x.measureText(tt).width>maxW&&cur){lines.push(cur);cur=w;}else cur=tt;}lines.push(cur);
  const w=Math.max(...lines.map(l=>x.measureText(l).width))+sz*1.2,h=lines.length*sz*1.25+sz*.8;
  let bx=bubble.who==='boss'&&boss?S.x+S.w*boss.x:S.x+S.w*Math.max(.05,Math.min(.95,host.x)),by=L.floorY-(bubble.who==='boss'?L.boyH*1.25:L.hostH)*1.02-h;
  bx=Math.max(S.x+w/2+6,Math.min(S.x+S.w-w/2-6,bx+w*.25));by=Math.max(L.top+Math.max(13,Math.min(S.w*.032,20))*3+8,by);
  x.globalAlpha=Math.min(1,bubble.t*4);x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=3;rr(x,bx-w/2,by,w,h,sz*.6);x.fill();x.stroke();
  x.fillStyle=INK;x.textAlign='center';x.textBaseline='middle';lines.forEach((l,k)=>x.fillText(l,bx,by+sz*.4+sz*1.25*(k+.5)));x.globalAlpha=1;}
 function drawKaraoke(){const S=L.S,k=karaoke,el=t-k.t0,line=[...k.lines].reverse().find(l=>el>=l.t-.2)||k.lines[0];if(!line)return;
  let sz=Math.max(14,Math.min(S.w*.05,34));const y=L.floorY+(S.y+S.h-L.floorY)*.5;x.font=`900 ${sz}px ${A.FONT}`;const words=line.syl.map(q=>q.text);let tw=x.measureText(words.join(' ')).width;if(tw>S.w*.9){sz*=S.w*.9/tw;x.font=`900 ${sz}px ${A.FONT}`;tw=x.measureText(words.join(' ')).width;}
  x.fillStyle='rgba(0,0,0,.55)';rr(x,S.x+S.w/2-tw/2-sz*.6,y-sz*.85,tw+sz*1.2,sz*1.7,sz*.4);x.fill();let px=S.x+S.w/2-tw/2;
  line.syl.forEach(q=>{const w=x.measureText(q.text+' ').width,lit=el>=q.t;x.textAlign='left';x.textBaseline='middle';x.fillStyle=lit?GOLD:'#fff';x.fillText(q.text,px,y);
   if(el>=q.t&&el<q.t+q.d){x.fillStyle='#ff4a6a';x.beginPath();x.arc(px+x.measureText(q.text).width/2,y-sz*.85-Math.abs(Math.sin((el-q.t)/q.d*Math.PI))*sz*.5,sz*.18,0,7);x.fill();}px+=w;});}
 // ---------------------------------------------------------------- lanes (controls)
 const fitText=(text,px,py,maxW,o)=>{x.font=`900 ${o.size}px ${A.FONT}`;const w=x.measureText(text).width;outlined(x,text,px,py,w>maxW?{...o,size:o.size*maxW/w}:o);};
 function laneFrame(i,title){const r=L.lanes[i];if(!r)return null;x.fillStyle='rgba(10,4,16,.92)';x.fillRect(r.x,r.y,r.w,r.h);x.strokeStyle=PCOL[i];x.lineWidth=3;x.strokeRect(r.x+2,r.y+2,r.w-4,r.h-4);
  const sz=Math.max(11,Math.min(r.w*.06,17));outlined(x,`${(s.players[i]?.name||'P'+(i+1)).toUpperCase()} · ${score[i]}`,r.x+10,r.y+sz*.9,{size:sz,fill:PCOL[i],stroke:INK,align:'left'});
  if(title)outlined(x,title,r.x+r.w-10,r.y+sz*.9,{size:sz*.85,fill:'#fff',stroke:INK,align:'right'});return {...r,sz};}
 const ARROW={up:-Math.PI/2,down:Math.PI/2,left:Math.PI,right:0},DCOL={up:'#ff5a7a',down:'#ffc23f',left:'#4ad4ff',right:'#7dff6a'};
 function arrow(cx,cy,sz,dir,col,alpha=1){x.save();x.globalAlpha=alpha;x.translate(cx,cy);x.rotate(ARROW[dir]);x.fillStyle=col;x.strokeStyle=INK;x.lineWidth=Math.max(2,sz*.08);
  x.beginPath();x.moveTo(sz*.5,0);x.lineTo(0,-sz*.42);x.lineTo(0,-sz*.18);x.lineTo(-sz*.45,-sz*.18);x.lineTo(-sz*.45,sz*.18);x.lineTo(0,sz*.18);x.lineTo(0,sz*.42);x.closePath();x.fill();x.stroke();x.restore();}
 function drawLane(i){if(!L.lanes[i])return;const R_=round,F=laneFrame(i,R_?.name||'');if(!F)return;if(R_&&phase!=='show')R_.draw?.(i,F);
  else outlined(x,phase==='show'?'TAP TO SKIP':'GET READY…',F.x+F.w/2,F.y+F.h*.55,{size:Math.max(11,F.sz),fill:'rgba(255,255,255,.55)',stroke:INK});}
 // ---------------------------------------------------------------- ROUND 1: FLEX CALL
 async function flexRound(){
  const chart=R.flexChart(seed,N.flex),speed=()=>L.lanes.find(Boolean).h*.5;let t0=0;
  const st=[0,1].map(()=>({next:0,res:chart.map(()=>null)}));
  round={name:'FLEX CALL',draw(i,F){const hy=F.y+F.h*.8,el=t-t0,sz=Math.min(F.w*.24,F.h*.26);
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
  await roundCard('ROUND 1 · FLEX CALL','The host calls the poses: swipe each arrow as it hits the line');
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
 // ---------------------------------------------------------------- ROUND 2: PUMP ROOM
 async function pumpRound(){
  round=null;
  await roundCard('ROUND 2 · PUMP ROOM','TAP to pump your suit up · SWIPE UP to flex and bank it · don\'t let it POP!');
  for(let set=0;set<N.sets&&s.alive;set++){
   const pop=R.popPoint(seed,set);let t0=0,live=true;
   for(const p of P){p.pump=0;p.popped=false;p.banked=false;p.set=set;p.creak=0;}
   const end=i=>{const p=P[i];if(p.done)return;p.done=true;const pts=p.popped?0:R.pumpPoints(p.pump,p.banked);p.sets[set]=p.popped?'POP':pts;if(local(i)&&pts)addScore(i,pts,`+${pts}`);};
   for(const p of P)p.done=false;
   round={name:`PUMP · SET ${set+1}/${N.sets}`,draw(i,F){const p=P[i],el=t-t0,gx=F.x+F.w*.18,gw=Math.min(F.w*.16,F.h*.18),gy=F.y+F.sz*2,gh=F.h-F.sz*4.2;
     x.fillStyle='#222';rr(x,gx,gy,gw,gh,gw/2);x.fill();const lv=p.popped?0:p.pump,grd=x.createLinearGradient(0,gy+gh,0,gy);grd.addColorStop(0,'#3dff7a');grd.addColorStop(.6,'#ffd23f');grd.addColorStop(1,'#ff3a3a');
     x.fillStyle=grd;rr(x,gx+3,gy+3+(gh-6)*(1-lv),gw-6,(gh-6)*lv,gw/2-3);x.fill();
     if(p.creak>0){x.strokeStyle=`rgba(255,60,60,${p.creak})`;x.lineWidth=4;rr(x,gx-3,gy-3,gw+6,gh+6,gw/2+3);x.stroke();}
     const mw=(F.x+F.w-gx-gw)*.9,tx=gx+gw+(F.w-gw-(gx-F.x))/2,big=Math.max(13,Math.min(F.w*.08,F.h*.11));
     if(p.popped)fitText('POPPED!',tx,F.y+F.h*.42,mw,{size:big*1.3,fill:'#ff5050',stroke:INK});
     else if(p.banked)fitText(`BANKED ${R.pumpPoints(p.pump,true)}`,tx,F.y+F.h*.42,mw,{size:big,fill:'#3dff7a',stroke:INK});
     else{fitText('TAP TAP TAP!',tx,F.y+F.h*.36,mw,{size:big,fill:'#fff',stroke:INK});fitText('↑ SWIPE UP = FLEX & BANK',tx,F.y+F.h*.52,mw,{size:big*.62,fill:GOLD,stroke:INK});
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
 // ---------------------------------------------------------------- ROUND 3: GOOSE WALK
 async function gooseRound(){
  round=null;
  host.pose='yell';say('goose',{line:LINES.goose[0],shout:true});
  await roundCard('ROUND 3 · GOOSE WALK','Goose suits on! TAP on the beat to waddle · SWIPE UP on HONK beats · off the beat = you trip');
  for(const p of P){p.outfit='goose';p.goose=0;p.trip=0;p.done=false;p.honkT=0;p.used=new Set();p.fin=null;}
  const beats=R.gooseBeats(seed);let t0=0,finishers=[];
  round={name:'GOOSE WALK',draw(i,F){const p=P[i],el=t-t0,cx=F.x+F.w*.24,cy=F.y+F.h*.5,sp=F.w*.55,rad=Math.min(F.w*.09,F.h*.16);
    x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(cx,cy,rad,0,7);x.stroke();
    for(const b of beats){const dx=(b.t-el)*sp;if(dx<-rad||dx>F.w)continue;const k=Math.max(0,1-Math.abs(dx)/(sp*.25));x.fillStyle=b.honk?'#ff9a1d':'#fff';x.globalAlpha=.5+.5*k;
     x.beginPath();x.arc(cx+dx,cy,rad*(b.honk?.75:.5),0,7);x.fill();x.globalAlpha=1;if(b.honk)outlined(x,'HONK↑',cx+dx,cy-rad*1.3,{size:Math.max(9,rad*.5),fill:'#ff9a1d',stroke:INK});}
    const prog=Math.min(1,p.goose/N.steps);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(F.x+12,F.y+F.h-F.sz*1.6,F.w-24,8);x.fillStyle=PCOL[i];x.fillRect(F.x+12,F.y+F.h-F.sz*1.6,(F.w-24)*prog,8);
    if(p.trip>0)fitText('TRIPPED!',F.x+F.w*.62,cy,F.w*.6,{size:Math.max(12,rad*.7),fill:'#ff6060',stroke:INK});
    else if(p.fin!=null)fitText(p.fin===0?'FIRST!':'ACROSS!',F.x+F.w*.62,cy,F.w*.6,{size:Math.max(12,rad*.7),fill:GOLD,stroke:INK});
    else if(el<beats[0].t+1)fitText('TAP ON THE BEAT',F.x+F.w*.5,F.y+F.h*.25,F.w*.9,{size:Math.max(9,Math.min(F.sz*.8,F.w*.035)),fill:'#fff',stroke:INK});}};
  const finish=i=>{const p=P[i];if(p.fin!=null)return;p.fin=finishers.length;finishers.push(i);p.done=true;if(local(i)){const v=R.GOOSE.finish[p.fin]||0;addScore(i,v,p.fin===0?`FIRST +${v}`:`+${v}`,GOLD);}};
  handlers.goose=(i,g,now)=>{const p=P[i];if(p.done||p.trip>0)return;const el=now-t0,{i:bi,dt}=R.nearestBeat(beats,el);if(bi<0)return;const b=beats[bi];
   if(g==='up'){if(b.honk&&p.used.has(bi)&&p.honkOK!==bi&&Math.abs(dt)<.45){p.honkOK=bi;p.honkT=.5;if(local(i)){SND.SFX.honk();addScore(i,R.GOOSE.honk,'HONK!','#ff9a1d');}}return;}
   if(g!=='tap')return;
   if(Math.abs(dt)>R.GOOSE.window||p.used.has(bi)){p.trip=R.GOOSE.trip;if(local(i))SND.SFX.trip();return;}
   p.used.add(bi);p.goose++;if(local(i)){SND.SFX.step();addScore(i,R.GOOSE.stepPts);}if(p.goose>=N.steps)finish(i);};
  await sleep(.4);if(on)await nf.start('goose');phase='goose';t0=t;SND.band(beats.map(b=>b.t),0);
  const cpuB=new Set();
  while(s.alive){const el=t-t0;
   for(const p of P){p.trip=Math.max(0,p.trip-1/60);p.honkT=Math.max(0,(p.honkT||0)-1/60);}
   if(cpu){const {i:bi,dt}=R.nearestBeat(beats,el);if(bi>=0&&!cpuB.has(bi)&&dt>=-.03){cpuB.add(bi);if(R.cpuGooseHit(Rc,skill)){handlers.goose(1,'tap',t);if(beats[bi].honk&&Rc()<skill)handlers.goose(1,'up',t);}else if(Rc()<.4)handlers.goose(1,'tap',t+.3);}}
   for(const i of [0,1])if(P[i].bot&&local(i)){const {i:bi,dt}=R.nearestBeat(beats,el);if(bi>=0&&!P[i].used.has(bi)&&dt>=0){handlers.goose(i,'tap',t);if(beats[bi].honk)handlers.goose(i,'up',t);}}
   if(on&&P[them].goose>=N.steps&&P[them].fin==null){P[them].fin=finishers.length;finishers.push(them);}
   const mine=on?[me]:[0,1];if(mine.every(i=>P[i].done)||el>beats[beats.length-1].t+.5)break;await sleep(0);}
  phase='between';
  if(on){const v=await exchange('goose',P[me].fin==null?-1:+(t-t0).toFixed(2));void v;}
  await sleep(.6);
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
 // ---------------------------------------------------------------- FINALE: everybody clap, the boss comes up
 async function finale(){
  round=null;
  for(const p of P){p.outfit='boy';p.claps=0;pose(p.i,'stand',.1);}
  host.pose='yell';say('clap',{shout:true});
  await roundCard('FINALE · EVERYBODY CLAP','TAP AS FAST AS YOU CAN so the crowd claps for YOUR boy');
  let t0=0;
  round={name:'CLAP!',draw(i,F){const p=P[i],big=Math.max(16,Math.min(F.w*.12,F.h*.2)),cx=F.x+F.w/2,el=t-t0,left=Math.max(0,R.CLAP.secs-el);
    outlined(x,'👏',cx,F.y+F.h*.42,{size:big*1.6,fill:'#fff',stroke:INK});outlined(x,String(p.claps),cx,F.y+F.h*.7,{size:big,fill:PCOL[i],stroke:INK});
    x.fillStyle='rgba(255,255,255,.2)';x.fillRect(F.x+F.w*.15,F.y+F.h-F.sz*1.6,F.w*.7,6);x.fillStyle=GOLD;x.fillRect(F.x+F.w*.15,F.y+F.h-F.sz*1.6,F.w*.7*left/R.CLAP.secs,6);}};
  handlers.clap=(i,g)=>{if(g!=='tap')return;P[i].claps++;pose(i,P[i].claps%2?'biceps':'crab',.25);if(local(i)&&P[i].claps%3===0)SND.applause(.25,.6);};
  if(on)await nf.start('clap');phase='clap';t0=t;const rate=cpu?R.cpuClapRate(Rc,skill):0;let cn=0;
  while(s.alive&&t-t0<R.CLAP.secs){const el=t-t0;hype=Math.min(1,(P[0].claps+P[1].claps)/60);
   if(cpu&&el>=cn){cn=el+1/rate;handlers.clap(1,'tap');}
   for(const i of [0,1])if(P[i].bot&&local(i)&&el>=(P[i].bn||0)){P[i].bn=el+.11;handlers.clap(i,'tap');}
   await sleep(0);}
  phase='between';let a=P[0].claps,b=P[1].claps;
  if(on){const v=await exchange('clap',P[me].claps);if(v!=null){P[them].claps=v|0;if(me===0)b=v|0;else a=v|0;}}
  const w=R.clapWinner(a,b);SND.cheer(1);hype=1;
  // the boss has to come up
  const pool=facePool();boss={x:.5,y:.2,pose:'sit',id:pool.length?pool[Math.floor(seededRandom(seed+':boss')()*pool.length)]:null};
  host.pose='point';say('boss',{line:LINES.boss[0],shout:true});await show(2.4,true);
  boss.pose='walk-1';const bx0=.5,bx1=.32;for(let k=0;k<=20&&s.alive;k++){boss.y=.2*(1-k/20);boss.x=bx0+(bx1-bx0)*k/20;boss.pose=k%6<3?'walk-1':'walk-2';await sleep(.07);}
  boss.pose='point';const name=w>=0?(s.players[w]?.name||''):'';
  bubble={text:w>=0?`It's gotta be ${name}'s boy.`:'I can\'t pick. They\'re both brick shithouses.',t:2.6,who:'boss'};SND.say(bubble.text,{pitch:120});
  if(w>=0){crown=w;if(local(w))addScore(w,R.CLAP.crown,`CROWNED +${R.CLAP.crown}`,GOLD);pose(w,'win',9);pose(1-w,'sad',9);}
  SND.SFX.drum();await show(3,true);
 }
 function facePool(){try{const hasArt=id=>require("src/data/userPortraits.js").isRasterArt(require("src/assets.js").portraitURL(id,'normal'));
  return require("src/contentPolicy.js").ACTIVE_CATALOG.characters.filter(c=>c.unlockBy!=='dogs'&&!s.players.some(p=>p.character===c.id)&&hasArt(c.id)&&HF.headFacts(c.id,'normal')).map(c=>c.id);}catch{return [];}}
 // ---------------------------------------------------------------- round cards + judge cards
 async function roundCard(a,b){setBanner(a,b,2.8);SND.SFX.ding();await show(2.8,true);}
 async function judgeCards(name){
  const r=rounds.map(rs=>rs[rs.length-1]||0);let a=r[0],b=r[1];
  if(on){const v=await exchange('r'+rounds[0].length,r[me]);if(v!=null){if(me===0)b=v;else a=v;rounds[them][rounds[them].length-1]=v;}}
  const good={flex:N.flex*130,pump:N.sets*320,goose:N.steps*R.GOOSE.stepPts+250}[name]||500;
  round=null;cards=[R.card(a,good),R.card(b,good)];SND.SFX.drum();setBanner('THE BODY JUDGE',`${cards[0]}  ·  ${cards[1]}`,2.4);
  const lead=a===b?-1:a>b?0:1;if(lead>=0){pose(lead,'biceps',2);P[lead].react=2;}await show(2.6,true);cards=null;
 }
 const newRound=()=>{rounds[0].push(0);rounds[1].push(0);};
 // ---------------------------------------------------------------- frame loop
 s.frame(dtRaw=>{const dt=Math.min(.05,dtRaw);t+=dt;fx.update(dt);nf?.tick(dt);layout();
  for(let k=timers.length-1;k>=0;k--)if(t>=timers[k].at){const r=timers[k].r;timers.splice(k,1);r();}
  host.x+=(host.tx-host.x)*Math.min(1,dt*2.5);if(Math.abs(host.tx-host.x)>.01)host.pose=(t*4|0)%2?'walk-1':'walk-2';
  for(const p of P){p.poseT=Math.max(0,p.poseT-dt);if(p.poseT<=0&&!['pump','popped'].includes(p.pose)&&phase!=='pump')p.pose=p.outfit==='boy'&&phase==='end'?p.pose:'stand';p.gradeT=Math.max(0,p.gradeT-dt);p.react=Math.max(0,p.react-dt);
   p.x+=(p.tx-p.x)*Math.min(1,dt*3);}
  if(bubble)bubble.t-=dt;if(banner)banner.t-=dt;hype=Math.max(0,hype-dt*.25);
  x.fillStyle='#0b0510';x.fillRect(0,0,s.W,s.H);fx.begin(x);drawStage();for(const i of [0,1])drawLane(i);fx.draw(x);fx.end(x);
  drawHud();
 });
 function drawHud(){
  const S=L.S,sz=Math.max(13,Math.min(S.w*.032,20)),y=L.top+sz*.2+(L.wide?0:4);
  outlined(x,`${(s.players[0]?.name||'P1').toUpperCase()} ${score[0]}`,S.x+10,y+sz,{size:sz,fill:PCOL[0],stroke:INK,align:'left'});
  outlined(x,`${(s.players[1]?.name||'P2').toUpperCase()} ${score[1]}`,S.x+10,y+sz*2.2,{size:sz,fill:PCOL[1],stroke:INK,align:'left'});
  if(banner&&banner.t>0){const a=Math.min(1,banner.t*3,(banner.max-banner.t)*4),cy=S.y+S.h*.42,bw=S.w*.92,bs=Math.max(18,Math.min(S.w*.06,40));
   x.globalAlpha=a*.85;x.fillStyle='#120612';rr(x,S.x+(S.w-bw)/2,cy-bs*1.1,bw,bs*2.6,bs*.4);x.fill();x.globalAlpha=1;
   outlined(x,banner.a,S.x+S.w/2,cy,{size:bs,fill:GOLD,stroke:INK,alpha:a});
   if(banner.b){x.font=`900 ${bs*.42}px ${A.FONT}`;const words=banner.b.split(' '),lines=[];let cur='';for(const w of words){const tt=cur?cur+' '+w:w;if(x.measureText(tt).width>bw*.92&&cur){lines.push(cur);cur=w;}else cur=tt;}lines.push(cur);
    lines.slice(0,2).forEach((l,k)=>outlined(x,l,S.x+S.w/2,cy+bs*(.85+k*.55),{size:bs*.42,fill:'#fff',stroke:INK,alpha:a}));}}
  if(phase==='end'){const bs=Math.max(18,Math.min(S.w*.06,38));outlined(x,endText,S.x+S.w/2,S.y+S.h*.2+L.top,{size:bs,fill:GOLD,stroke:INK});}
 }
 let endText='';
 // ---------------------------------------------------------------- the show
 await BS.ready(BS.SLOT_NAMES,4000);if(!s.alive)return;layout();
 const intro=`Little Buff Boys: you're the boys. Each of you is a little buff boy in a muscle suit${on?'':cpu?' (the CPU is the other boy)':' (P1 '+(L.wide?'left':'bottom left')+', P2 '+(L.wide?'right':'bottom right')+')'}. FLEX CALL: swipe the arrow the host calls as it hits the line. PUMP ROOM: tap to pump the suit, swipe up to flex and bank it before it pops. GOOSE WALK: tap on the beat to waddle, swipe up on HONK. Between rounds, first to tap when the host yells WATER! Finale: tap like crazy so the crowd claps for you, then the boss has to come up and crown a boy.`;
 s.hint(intro);
 if(!await s.pass(0,intro,on?'Ready':cpu?'Showtime':'Both ready'))return;
 if(on){phase='sync';await nf.start('open');if(!s.alive)return;}
 // OPEN
 phase='show';host.x=-.2;host.tx=-.2;
 for(let k=0;k<=24&&s.alive;k++){curtain=k/24;await sleep(.04);}
 host.tx=.22;say('open',{line:LINES.open[0],shout:true});SND.applause(1.5,.8);await show(2,true);skipReq=false;
 if(s.alive){host.pose='sing';const th=SND.singTheme();karaoke={t0:t,lines:th.lines};const end=t+th.dur;skipReq=false;
  phase='show';while(t<end&&s.alive&&!skipReq){host.pose=(t*2|0)%3?'sing':'point';await sleep(.05);}if(skipReq)SND.hush();karaoke=null;}
 if(!s.alive)return;
 host.pose='chug';SND.SFX.glug(5);await show(1.6,true);host.pose='point';
 say('boys',{line:LINES.boys[0],shout:true});for(const p of P){p.hidden=false;p.x=p.i?.5:-.6;p.tx=0;pose(p.i,'run-1',1.2);}SND.cheer(.8);
 for(let k=0;k<12&&s.alive;k++){for(const p of P)if(p.poseT>0)p.pose=k%2?'run-1':'run-2';await sleep(.1);}
 for(const p of P)pose(p.i,'biceps',1.2);await show(1.6,true);
 // ROUNDS
 newRound();await flexRound();if(!s.alive)return;await judgeCards('flex');
 await waterBreak(0);if(!s.alive)return;
 newRound();await pumpRound();if(!s.alive)return;await judgeCards('pump');
 if(N.water>1){await waterBreak(1);if(!s.alive)return;}
 newRound();await gooseRound();if(!s.alive)return;await judgeCards('goose');
 for(const p of P)p.outfit='boy';
 newRound();await finale();if(!s.alive)return;
 // END
 phase='end';const [a,b]=score;const w=a===b?-1:a>b?0:1;
 endText=w<0?'IT\'S A TIE, BOTH BRICK SHITHOUSES':`${(s.players[w]?.name||'').toUpperCase()} IS THE BUFFEST BOY`;
 if(w>=0){pose(w,'win',99);pose(1-w,'sad',99);}host.pose='yell';SND.cheer(1);if(on)nf.finish({sc:score[me]});
 await sleep(3.2);if(!s.alive)return;
 s.finish([score[0],score[1]],`Little Buff Boys: ${s.players[0].name} ${score[0]}, ${s.players[1].name} ${score[1]}.`);
}
Object.assign(exports,{buffBoys});
