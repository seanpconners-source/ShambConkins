// DAN VEGA'S MEGA MONEY QUIZ (id mega-money-quiz, I Think You Should Leave; owner, Dec 21: "look exactly like the real show...
// basically a Jeopardy style board with trivia. They call the square and get a question or a Chunky, but Chunky didn't figure
// out what he does yet. He had all summer to figure it out... a real trivia game with good questions"). Launched from the Game
// Show Channel. Two contestants at the teal and yellow podiums (our players, or a player and a studio guest), the TROSPER CO.
// board: 5 x 4 squares worth $100-$400 by row. Call a square (tap it): a question (four answers, 20 seconds; right = the money
// and you call the next one, wrong = the other player can steal it) or CHUNKY (the mascot comes out and does... something:
// eleven long scenes, megaquiz/chunkyTime.js; Dan isn't sure either, and he's furious: megaquiz/danRage.js). Halfway there's a break, then the MEGA MONEY
// ROUND (what's left is worth double), then the final question with a wager. Questions = the Millionaire bank (2,692 checked
// questions, by difficulty). What's said: src/data/dvLines.js (Dan = the sketch's real recordings only; the booth announcer = the rest).
const {createPacer,onShowTap}=require('src/engines/gameshow/pacer.js');
const {faceKeys}=require('src/gameFiles.js');
const CM=require('src/engines/gameshow/commercials.js');
const {store}=require('src/state.js');
const {shuffle,escapeHTML:e}=require('src/utils.js');
const {holdMusic,releaseMusic,vibrate}=require('src/audio.js');
const {isCpu,cpuSkill,cpuTriviaPick}=require('src/engines/cpuKit.js');
const {fullBleed}=require('src/engines/fullBleed.js');
const {createShowSound}=require('src/engines/gameshow/showSound.js');
const {guestDeck}=require('src/engines/gameshow/guests.js');
const {quoteOf}=require('src/data/characterQuotes.js');
const {DV_LINES,CHUNKY_VOICE}=require('src/data/dvLines.js');
const {WM_QUESTIONS}=require('src/data/millionaireQuestions.js');
const DS=require('src/data/dvSprites.js');
const PEOPLE=require('src/engines/tpir/people.js');
const RAGE=require('src/engines/megaquiz/danRage.js');
const {lookOf}=require('src/data/castLooks.js');

const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),money=n=>(n<0?'-$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
const ROWV=[100,200,300,400],COLS=5,ROWS=4,CHUNKIES=8,ANSWER=20,STEAL=14,LAST=26;// seconds to answer / steal / answer the final question (owner, Dec 23: a little more time)
const SEAT=[{name:'teal',col:'#18b3b0',dark:'#0b5f5d',stripe:'#ffd23a'},{name:'yellow',col:'#ffd23a',dark:'#a07b06',stripe:'#18b3b0'}];
// question difficulty by row: row 0 = rungs 0-3, row 3 = rungs 9-12, the final = 12-14
const RUNGS=[[0,1,2,3],[4,5,6],[7,8,9],[9,10,11,12]],FINAL=[12,13,14];
const levelOf=r=>r<5?'easy':r<10?'medium':r<14?'hard':'impossible';
const CSS=`.dv-ui{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 max(8px,var(--sa-r)) calc(38px + env(safe-area-inset-bottom)) max(8px,var(--sa-l));pointer-events:none;font-family:"SC Nunito",system-ui,sans-serif}
 .dv-ui>*{pointer-events:auto}
 .dv-cap{max-width:min(94vw,720px);padding:6px 12px;border-radius:10px;background:#0a0a14e0;border:1px solid #ffd23a66;color:#fff;font:700 clamp(13px,3.6vmin,17px)/1.3 "SC Nunito",sans-serif;text-align:center}
 .dv-cap:empty{display:none}.dv-cap b{color:#ffd23a}
 .dv-q{width:min(96vw,640px);display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:14px;background:linear-gradient(#8fd3ff,#4aa6e8);border:4px solid #ffd23a;box-shadow:0 0 0 3px #e8741c,0 6px 18px #000a}
 .dv-q:empty{display:none}
 .dv-q .qt{color:#06224a;font:900 clamp(15px,4.2vmin,21px)/1.25 "SC Nunito",sans-serif;text-align:center;padding:2px 4px}
 .dv-q .qa{display:grid;grid-template-columns:1fr 1fr;gap:6px}
 .dv-q .who{color:#06224a;font:800 12px/1 "SC Nunito",sans-serif;text-align:center;opacity:.8}
 .dv-ui button.dv-btn{margin:0;min-height:42px;padding:6px 10px;border-radius:10px;border:2px solid #fff;background:#06224a;color:#fff;font:800 clamp(13px,3.6vmin,16px)/1.15 "SC Nunito",sans-serif;box-shadow:0 2px 0 #0008}
 .dv-ui button.dv-btn.gold{background:linear-gradient(#ffe56a,#e0a600);color:#2a1600}
 .dv-ui button.dv-btn.right{background:#1a9a3a}.dv-ui button.dv-btn.wrong{background:#b0141e}
 .dv-ui button.dv-btn:disabled{opacity:.5}
 .dv-bar{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
 .dv-timer{height:7px;border-radius:4px;background:#06224a44;overflow:hidden}.dv-timer i{display:block;height:100%;background:#e8741c;transform-origin:left}
 .dv-hint{color:#ffd23a;font:800 13px/1.2 "SC Nunito",sans-serif;text-shadow:0 1px 3px #000}`;

async function megaMoneyQuiz(s){
 const [,g]=s.canvas(720,780,{fill:true}),fb=fullBleed(s,{bg:'#05050c'});
 const cpu=isCpu(s),board=s.origin==='board';if(cpu)s.hotseat=true;
 const R=Math.random,snd=createShowSound('dv',DV_LINES,R);
 const FAST=globalThis.__dvFast||1,AUTO=()=>!!globalThis.__dvAuto;
 const css=document.createElement('style');css.textContent=CSS;document.head.append(css);
 s.body.style.position='relative';const ui=document.createElement('div');ui.className='dv-ui';s.body.append(ui);
 const cap=document.createElement('div');cap.className='dv-cap';const hint=document.createElement('div');hint.className='dv-hint';const qbox=document.createElement('div');qbox.className='dv-q';const panel=document.createElement('div');panel.className='dv-bar';
 ui.append(qbox,cap,hint,panel);
 holdMusic(6*3600);s.cleanup(()=>{css.remove();ui.remove();snd.stop();releaseMusic();});
 // the two contestants
 const deck=guestDeck(s.seed,s.players.map(p=>p.character),'dv-guests');
 const C=s.players.slice(0,2).map((p,i)=>({i,player:i,who:{p:i},name:p.name,short:p.name,human:!(cpu&&i===1),skill:cpu&&i===1?cpuSkill(s):.6,body:i%4,score:0}));
 while(C.length<2){const d=deck()||{id:s.players[0].character,name:'Guest',short:'Guest'};C.push({i:C.length,player:-1,who:{id:d.id},id:d.id,name:d.name,short:d.short,human:false,skill:.35+s.random()*.35,body:C.length%4,score:0});}
 const sk=c=>({solo:{kind:'cpu',skill:c.skill}});// cpuTriviaPick reads s.solo
 // the board: 20 squares, 8 of them hide Chunky (seeded)
 const chunkyAt=new Set(shuffle([...Array(COLS*ROWS).keys()],s.random).slice(0,CHUNKIES));
 const sq=[...Array(COLS*ROWS).keys()].map(k=>({k,r:Math.floor(k/COLS),c:k%COLS,v:ROWV[Math.floor(k/COLS)],chunky:chunkyAt.has(k),gone:false}));
 const seen=new Set(store.profile.recentTrivia||[]);
 const pickQ=rungs=>{const pool=shuffle(rungs.flatMap(r=>WM_QUESTIONS[r].map(q=>({...q,difficulty:levelOf(r)}))),s.random);const q=pool.find(x=>!seen.has(x.id))||pool[0];seen.add(q.id);
  /* the bank keeps the right answer first: deal the four in a random order (kept for a steal) */q.order=shuffle([0,1,2,3],s.random);return q;};
 // state the shots draw
 const st={shot:'logo',t0:0,cur:0,lit:-1,mega:false,lt:null,banner:null,danPose:'talk',chunky:'stand',focus:-1,ck:{x:0,dx:0,zoom:1},game:null};
 let time=0,adDraw=null,held=false;
 const cut=(shot,o={})=>{if(held&&!o.force)return;Object.assign(st,{lt:null,zoom:0,...o,shot,t0:time});};
 const pace=createPacer(s,{snd,fast:()=>FAST}),nap=pace.nap;
 const caption=html=>{cap.innerHTML=html||'';};
 // wait for whatever is being said; a tap hurries it along
 const heard=p=>pace.hear(p);
 // (owner, Dec 24: the booth announcer is called Dan Vega in the captions too: two different men, one name)
 // o.acts = [[seconds into the line, fn], ...]: what Dan does on which word; they stop when the line does (or a tap skips it)
 async function say(key,o={}){const p=snd.say(key,o);caption(`<b>Dan Vega:</b> ${e(o.text??p.text)}`);const acts=(o.acts||[]).map(([at,f])=>setTimeout(()=>{if(s.alive)f();},at*1000));await heard(p);acts.forEach(clearTimeout);}
 // a contestant (or Chunky, i = -1) says something: caption only
 async function quip(i,text){caption(`<b>${i<0?'Chunky':e(C[i].short)}:</b> ${e(text)}`);const ms=Math.min(3400,900+text.length*48),own=i<0?CHUNKY_VOICE.filter(k=>snd.hasClip(k)):[];
  if(own.length){const t0=performance.now();await heard(snd.clip(own[Math.floor(R()*own.length)],text));const left=Math.min(1600,ms)-(performance.now()-t0);if(left>0)await nap(left);}else await heard(snd.line(text,ms));}
 // the booth calls a contestant's name
 async function callName(c){caption(`<b>Dan Vega:</b> ${e(c.short)}!`);await heard(snd.name(c.name));}
 const busy=()=>!s.alive;
 const banner=(text,col,secs=1.8)=>{st.banner={text,col,t:time,until:time+secs};};
 // ---- input: tapping a square on the board (when it's a human's pick), else tapping hurries Dan along
 let pickWait=null,rects=[];
 onShowTap(s,ev=>{const cr=g.canvas.getBoundingClientRect(),x=(ev.clientX-cr.left)*s.W/cr.width,y=(ev.clientY-cr.top)*s.H/cr.height;
  if(tapHook){tapHook(x,y);return;}
  if(pickWait&&st.shot==='board'){const hit=rects.find(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h&&!sq[r.k].gone);if(hit){vibrate(10);const f=pickWait;pickWait=null;f(hit.k);return;}}
  if(!qbox.childElementCount&&!askDone)pace.tap();});
 // ---- bottom buttons
 let askDone=null;
 function clearPanel(){panel.innerHTML='';hint.textContent='';if(askDone){const d=askDone;askDone=null;d(null);}}
 function ask(buttons,hintText=''){clearPanel();hint.textContent=hintText;return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;askDone=null;panel.innerHTML='';hint.textContent='';res(v);};askDone=fin;
  for(const [label,val,cls] of buttons){const b=document.createElement('button');b.className='dv-btn '+(cls||'');b.textContent=label;b.onclick=()=>{vibrate(10);fin(val);};panel.append(b);}});}
 // ---- the question card: 4 answers, a timer; resolves with the answer index or -1 (time)
 function showQ(q,who,secs,{order=q.order||[0,1,2,3]}={}){return new Promise(res=>{let done=false;qbox.innerHTML=`<div class="who">${e(who)}</div><div class="qt">${e(q.q)}</div><div class="qa"></div><div class="dv-timer"><i></i></div>`;
  const qa=qbox.querySelector('.qa'),bar=qbox.querySelector('i');let t0=performance.now(),reading=false;
  // the booth reads the question out (owner, Dec 24), once: not again for a steal. The clock waits for him (tap an answer any time)
  if(!q.read){q.read=true;if(snd.hasClip('q-'+q.id)){caption('');reading=true;const p=snd.clip('q-'+q.id,q.q),r0=performance.now();showQ.read=Promise.race([p,new Promise(r=>setTimeout(r,14000))]).then(()=>{reading=false;t0+=performance.now()-r0;});}else showQ.read=null;}else showQ.read=null;
  const fin=v=>{if(done)return;done=true;if(reading)snd.skip();qa.querySelectorAll('button').forEach(b=>b.disabled=true);res(v);};
  order.filter(i=>q.answers[i]!==undefined).forEach((i,n)=>{const b=document.createElement('button');b.className='dv-btn';b.dataset.a=i;b.textContent=`${'ABCD'[n]}: ${q.answers[i]}`;b.onclick=()=>{vibrate(10);fin(i);};qa.append(b);});
  const tick=()=>{if(done)return;if(!s.alive){fin(-1);return;}const k=reading?0:(performance.now()-t0)/1000*FAST/secs;bar.style.transform=`scaleX(${Math.max(0,1-k)})`;if(k>=1){snd.sfx.buzz();fin(-1);return;}requestAnimationFrame(tick);};tick();
  showQ.fin=fin;});}
 function markQ(q,picked){qbox.querySelectorAll('button').forEach(b=>{const a=+b.dataset.a;if(a===q.correct)b.classList.add('right');else if(a===picked)b.classList.add('wrong');});}
 const hideQ=()=>{qbox.innerHTML='';};
 // ---- the free part of the screen
 function freeRect(W,H){const cr=g.canvas.getBoundingClientRect(),sy=H/(cr.height||H),top=Math.max(8,(fb.top||40)+4);
  const firstTop=[qbox,cap,hint,panel].filter(el=>el.offsetParent&&(el.textContent||el.childElementCount)).map(el=>el.getBoundingClientRect().top)[0];
  const bot=firstTop?Math.min(H-30,(firstTop-cr.top)*sy-6):H-34;return {x0:0,y0:top,x1:W,y1:Math.max(top+H*.25,bot),W,H};}
 // ================= DRAWING =================
 function txt(str,x,y,size,col,{w=900,align='center',max=0,font='"SC Nunito",sans-serif',stroke=null}={}){g.save();g.font=`${w} ${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';
  if(max){const m=g.measureText(str).width;if(m>max)g.font=`${w} ${size*max/m}px ${font}`;}if(stroke){g.lineWidth=size*.18;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(str,x,y);}g.fillStyle=col;g.fillText(str,x,y);g.restore();}
 const stars=[...Array(140)].map((_,i)=>[(Math.sin(i*12.9898)*43758.5453)%1,(Math.sin(i*78.233)*12345.678)%1,.6+((i*37)%10)/10]).map(([a,b,c])=>[Math.abs(a),Math.abs(b),c]);
 // set-board pictures: the painted board flat (fractions of the picture: x0,y0 top, x1, y1 = top of the orange base), measured
 const PANEL={wide:[.168,.26,.793,.76],tall:[.098,.307,.893,.523],fold:[.028,.325,.967,.666]};
 function boardBackdrop(W,H,fr){const bd=DS.backdrop('set-board',W,H),P=bd.im&&PANEL[bd.shape];if(!P)return backdrop(W,H,'set-board');
  const iw=bd.im.width,ih=bd.im.height,k=Math.max(W/iw,H/ih,fr[3]*1.04/((P[3]-P[1])*ih)),w=iw*k,h=ih*k;
  const ox=clamp(fr[0]+fr[2]/2-(P[0]+P[2])/2*w,W-w,0),oy=clamp(fr[1]+fr[3]-P[3]*h+fr[3]*.02,H-h,0);g.drawImage(bd.im,ox,oy,w,h);}
 function backdrop(W,H,base){const bd=DS.backdrop(base,W,H);if(bd.im){const k=Math.max(W/bd.im.width,H/bd.im.height),w=bd.im.width*k,h=bd.im.height*k;g.drawImage(bd.im,(W-w)/2,(H-h)/2,w,h);return;}
  g.fillStyle='#04040a';g.fillRect(0,0,W,H);for(const [x,y,k] of stars){const tw=.55+.45*Math.sin(time*2+x*40);g.fillStyle=`rgba(255,255,255,${.35+.5*tw})`;g.beginPath();g.arc(x*W,y*H,1.1*k*Math.max(1,W/700),0,TAU);g.fill();}
  const fl=g.createLinearGradient(0,H*.86,0,H);fl.addColorStop(0,'#1a1a28');fl.addColorStop(1,'#0a0a10');g.fillStyle=fl;g.fillRect(0,H*.86,W,H*.14);}
 // THE FLOOR: the curtain ends and the shiny floor starts at this fraction of each picture (measured). floorBackdrop puts that line at
 // `line` px on this screen, a little behind the feet (the floor below it is stretched down to the edge), so people stand on it on every
 // screen; onFloor = the soft shadow and the reflection under somebody standing at (x, fy)
 const FLOOR={'set-host':{wide:.853,tall:.9,fold:.877},'set-podiums':{wide:.745,tall:.665,fold:.72}};
 function floorBackdrop(W,H,base,line){const bd=DS.backdrop(base,W,H),f=bd.im&&FLOOR[base]?.[bd.shape];if(!f)return backdrop(W,H,base);line=Math.min(line,H*.94);
  const iw=bd.im.width,ih=bd.im.height,k=Math.max(W/iw,line/(f*ih)),w=iw*k,sy=f*ih-line/k,fh=Math.max(H-line,Math.min((1-f)*ih*k,(H-line)*1.6));
  g.drawImage(bd.im,(iw-W/k)/2,sy,W/k,line/k,0,0,W,line+.6);g.drawImage(bd.im,(iw-W/k)/2,f*ih,W/k,(1-f)*ih,0,line,W,fh);}
 function onFloor(x,fy,h,draw){g.save();g.beginPath();g.rect(0,fy-h*.02,s.W,s.H);g.clip();g.translate(0,2*fy);g.scale(1,-1);g.globalAlpha*=.13;draw();g.restore();
  g.save();g.translate(x,fy-h*.012);g.scale(1,.2);const r=h*.24,q=g.createRadialGradient(0,0,r*.1,0,0,r);q.addColorStop(0,'rgba(0,0,0,.85)');q.addColorStop(.6,'rgba(0,0,0,.45)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.restore();draw();}
 function bulbs(x,y,w,h,n,on,off,r,ph=0){for(let i=0;i<n;i++){const t=i/n,per=2*(w+h),d=t*per;let px,py;if(d<w){px=x+d;py=y;}else if(d<w+h){px=x+w;py=y+d-w;}else if(d<2*w+h){px=x+w-(d-w-h);py=y+h;}else{px=x;py=y+h-(d-2*w-h);}
  const lit=(Math.floor(time*6+ph)+i)%3!==0;g.fillStyle=lit?on:off;g.beginPath();g.arc(px,py,r,0,TAU);g.fill();}}
 // the board: TROSPER CO. header, orange bulb border, 5 x 4 light-blue squares with yellow dividers
 function drawBoard(cx,cy,maxW,maxH,measure){const S0=DS.SLOTS['board-frame'].win,ar=DS.picture('board-frame')?(S0[2]/COLS)/(S0[3]/ROWS):maxW<maxH*1.05?1.02:1.36,cw0=Math.min(maxW/(COLS+.9),maxH*.84/(ROWS+.6)*ar),ch0=cw0/ar,gw=cw0*COLS,gh=ch0*ROWS,head=ch0*.7,pad=cw0*.22;
  const x0=cx-gw/2,y0=cy-(gh+head)/2+head;
  const frame=DS.picture('board-frame'),S=DS.SLOTS['board-frame'],wn=S.win,fk=gw/wn[2],fr=frame?[x0-wn[0]*fk,y0-wn[1]*fk,S.w*fk,S.h*fk]:[x0-pad*2,y0-head-pad*2.2,gw+pad*4,gh+head+pad*4.2];
  if(measure)return {x0,y0,gw,gh,head,frame:fr};
  rects=[];
  if(frame)g.drawImage(frame,...fr);
  else{g.fillStyle='#d8d8e0';g.beginPath();g.roundRect(x0-pad*2,y0-head-pad*2.2,gw+pad*4,gh+head+pad*4.2,pad);g.fill();
   bulbs(x0-pad*1.6,y0-head-pad*1.8,gw+pad*3.2,gh+head+pad*3.4,48,'#fffbe6','#9a9aa6',pad*.16,1);
   g.fillStyle='#e8741c';g.beginPath();g.roundRect(x0-pad*1.1,y0-head-pad*1.2,gw+pad*2.2,gh+head+pad*2.3,pad*.6);g.fill();
   bulbs(x0-pad*.6,y0-pad*.6,gw+pad*1.2,gh+pad*1.2,40,'#fff2a0','#8a4a10',pad*.14);
   g.fillStyle='#0d1640';g.fillRect(x0-pad*.9,y0-head-pad*.9,gw+pad*1.8,head);txt('TROSPER CO.',cx,y0-head/2-pad*.9,head*.62,'#ffd23a',{stroke:'#3a1a00',max:gw});}
  for(const q of sq){const x=x0+q.c*cw0,y=y0+q.r*ch0;let pic;
   if(q.gone&&q.chunky)pic=DS.picture('square-chunky');else if(st.lit===q.k)pic=DS.picture('square-lit');else if(!q.gone)pic=DS.picture('square');
   if(pic)g.drawImage(pic,x,y,cw0,ch0);
   else{g.fillStyle=q.gone?(q.chunky?'#fff':'#122a5a'):st.lit===q.k?'#e8f7ff':'#7cc8f2';g.fillRect(x,y,cw0,ch0);if(!q.gone){const hl=g.createLinearGradient(0,y,0,y+ch0);hl.addColorStop(0,'rgba(255,255,255,.35)');hl.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=hl;g.fillRect(x,y,cw0,ch0);}
    if(q.gone&&q.chunky)chunkyFace(x+cw0/2,y+ch0/2,ch0*.4);}
   g.strokeStyle='#ffd23a';g.lineWidth=Math.max(2,cw0*.035);g.strokeRect(x,y,cw0,ch0);
   if(!q.gone)txt(money(q.v*(st.mega?2:1)),x+cw0/2,y+ch0*.53,ch0*.36,st.mega?'#ffd23a':'#fff',{stroke:'#0d3a7a',max:cw0*.86});
   rects.push({k:q.k,x,y,w:cw0,h:ch0});}
  return {x0,y0,gw,gh,head};}
 function chunkyFace(cx,cy,r){g.save();g.fillStyle='#d91f26';g.beginPath();for(let i=0;i<28;i++){const a=i/28*TAU,rr=r*(1+.08*Math.sin(i*5.3));g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}g.fill();
  for(const s2 of [-1,1]){g.fillStyle='#ffd23a';g.beginPath();g.arc(cx+s2*r*.38,cy-r*.2,r*.3,0,TAU);g.fill();g.fillStyle='#111';g.beginPath();g.arc(cx+s2*r*.36,cy-r*.16,r*.12,0,TAU);g.fill();}
  g.fillStyle='#fff';g.beginPath();g.roundRect(cx-r*.5,cy+r*.25,r,r*.3,r*.06);g.fill();g.strokeStyle='#999';g.lineWidth=1;for(let i=1;i<5;i++){g.beginPath();g.moveTo(cx-r*.5+i*r*.2,cy+r*.25);g.lineTo(cx-r*.5+i*r*.2,cy+r*.55);g.stroke();}g.restore();}
 // Chunky, full size (picture or drawn stand-in): big furry red body, the face on top
 function chunky(x,fy,h,pose='stand'){const pic=DS.picture('chunky-'+pose)||DS.picture('chunky-stand');if(pic){const k=h/1220;g.drawImage(pic,x-pic.width*k/2,fy-1250*k,pic.width*k,pic.height*k);return;}
  const bob=pose==='dance'?Math.sin(time*9)*h*.03:0,u=h/100;g.save();g.translate(x,fy+bob);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,0,u*22,u*4,0,0,TAU);g.fill();
  g.fillStyle='#b5161d';g.fillRect(-u*14,-u*22,u*10,u*22);g.fillRect(u*4,-u*22,u*10,u*22);
  g.fillStyle='#d91f26';g.beginPath();for(let i=0;i<40;i++){const a=i/40*TAU,rr=1+.06*Math.sin(i*7+time*3);g.lineTo(Math.cos(a)*u*24*rr,-u*44+Math.sin(a)*u*28*rr);}g.fill();
  const arm=pose==='wave'?Math.sin(time*8)*.6-1.2:pose==='point'?-1.4:pose==='dance'?Math.sin(time*9)*.8:.2;
  g.strokeStyle='#d91f26';g.lineCap='round';g.lineWidth=u*9;g.beginPath();g.moveTo(u*20,-u*52);g.lineTo(u*20+Math.cos(arm)*u*20,-u*52+Math.sin(arm)*u*20);g.stroke();g.beginPath();g.moveTo(-u*20,-u*52);g.lineTo(-u*28,-u*34);g.stroke();
  chunkyFace(0,-u*80,u*22);g.restore();}
 // Dan Vega (picture or drawn stand-in: maroon suit, grey shirt, the yellow zigzag card)
 let danWas={pose:'',t0:-1,at:-9};
 function dan(x,fy,h,pose='talk',rage=0){let pp=pose,pic=DS.picture('dan-'+pp);if(!pic){pp=RAGE.ALT[pose]||'talk';pic=DS.picture('dan-'+pp)||DS.picture('dan-talk');}
  // a new pose in the same shot: a small spring up instead of a hard swap
  if(danWas.pose!==pose||danWas.t0!==st.t0)danWas={pose,t0:st.t0,at:danWas.t0===st.t0?time:-9};const pop=time-danWas.at<.22?1+.022*Math.sin((time-danWas.at)/.22*Math.PI):1;h*=pop;
  if(rage>.05){x+=Math.sin(time*47)*h*.006*rage;fy+=Math.abs(Math.sin(time*31))*-h*.008*rage;}
  if(pic){const k=h/1220;g.drawImage(pic,x-320*k,fy-1250*k,640*k,1280*k);RAGE.danFace(g,pic,pp,x,fy,k,pic===DS.picture('dan-mad')||pic===DS.picture('dan-yell')?rage*.6:rage,time);return;}pose=pp;
  const u=h/100;g.save();g.translate(x,fy);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,0,u*15,u*3,0,0,TAU);g.fill();
  g.fillStyle='#4a1420';g.fillRect(-u*7,-u*44,u*6,u*44);g.fillRect(u,-u*44,u*6,u*44);g.fillStyle='#6e1a2c';g.beginPath();g.roundRect(-u*11,-u*80,u*22,u*40,u*5);g.fill();
  g.fillStyle='#b8b8c0';g.beginPath();g.moveTo(-u*3.5,-u*80);g.lineTo(u*3.5,-u*80);g.lineTo(0,-u*64);g.fill();g.fillStyle='#5a1022';g.fillRect(-u,-u*78,u*2,u*13);
  const up=pose==='hype',cardUp=pose==='card';g.strokeStyle='#6e1a2c';g.lineWidth=u*5;g.lineCap='round';g.beginPath();g.moveTo(u*9,-u*76);g.lineTo(up?u*18:u*14,up?-u*100:cardUp?-u*70:-u*56);g.stroke();
  g.beginPath();g.moveTo(-u*9,-u*76);g.lineTo(up?-u*18:-u*13,up?-u*100:-u*54);g.stroke();
  const cx=cardUp?u*12:u*15,cy=cardUp?-u*76:-u*58;g.fillStyle='#ffd23a';g.fillRect(cx-u*5,cy-u*7,u*10,u*14);g.strokeStyle='#c0392b';g.lineWidth=u*.8;g.beginPath();for(let i=0;i<6;i++)g.lineTo(cx-u*4+i*u*1.6,cy+(i%2?-u*2:u*2));g.stroke();
  g.fillStyle='#e7b48f';g.beginPath();g.ellipse(0,-u*89,u*7,u*9,0,0,TAU);g.fill();g.fillStyle='#2a1a12';g.beginPath();g.ellipse(0,-u*95,u*7.4,u*4,0,Math.PI,TAU);g.fill();g.restore();}
 function podiums(F,focus=-1){const W=F.x1-F.x0,Hh=F.y1-F.y0,wide=W>Hh*1.1,ph=Math.min(Hh*.92,W*(wide?.42:.66)),fy=F.y1-ph*.055,
   /* one contestant = close: the podium runs off the bottom of the screen */fh=focus>=0?Math.min((F.H-F.y0)*.95,W*1.35):ph,ff=focus>=0?F.H+fh*.03:fy;floorBackdrop(F.W,F.H,'set-podiums',ff-fh*(focus>=0?.3:.13));
  const list=focus>=0?[focus]:[0,1],xs=focus>=0?[.5]:[.5-Math.min(.235,ph*.5/W),.5+Math.min(.235,ph*.5/W)];
  list.forEach((i,k)=>{const c=C[i],x=F.x0+W*xs[k],h=fh,fy2=ff;onFloor(x,fy2+h*.05,h*1.5,()=>{});
   PEOPLE.contestant(g,s,c.who,x,fy2,h,{body:c.body,pose:c.pose||'stand',mood:c.mood||'normal',t:time,dir:i?-1:1,art:{img:DS.picture('body-'+(1+c.body%4)),mask:DS.picture('body-'+(1+c.body%4)+'-mask'),key:'dv'+(c.body%4),D:DS.bodyDef(1+c.body%4)}});
   const pw=h*.62,py=fy2+h*.05-pw*.86,phh=pw*.86,pp=DS.picture('podium-'+SEAT[i].name);
   if(pp){const S=DS.SLOTS['podium-'+SEAT[i].name],k2=pw/S.w,wn0=S.win;{const wx=x-pw/2+(wn0[0]-6)*k2,wy=py+(wn0[1]-6)*k2,ww=(wn0[2]+12)*k2,wh=(wn0[3]+12)*k2,gr=g.createLinearGradient(0,wy,0,wy+wh);gr.addColorStop(0,'#14262a');gr.addColorStop(1,'#04090b');g.fillStyle=gr;g.fillRect(wx,wy,ww,wh);}/* the score window is see-through in the picture: a dark display behind it */g.drawImage(pp,x-pw/2,py,pw,S.h*k2);const wn=S.win;txt(money(c.score),x-pw/2+(wn[0]+wn[2]/2)*k2,py+(wn[1]+wn[3]/2)*k2,wn[3]*k2*.7,'#fff',{max:wn[2]*k2*.9});}
   else{g.save();g.translate(x,py);g.transform(1,i?-.06:.06,0,1,0,0);g.fillStyle=SEAT[i].col;g.beginPath();g.roundRect(-pw/2,0,pw,phh,pw*.05);g.fill();g.fillStyle=SEAT[i].stripe;g.fillRect(-pw/2,phh*.62,pw,phh*.1);
    g.fillStyle='#08081a';g.beginPath();g.roundRect(-pw*.38,phh*.1,pw*.76,phh*.3,pw*.03);g.fill();txt(money(c.score),0,phh*.25,phh*.2,'#ffe680',{max:pw*.7,font:'"Helvetica Neue",Arial,sans-serif'});
    txt(c.short.toUpperCase(),0,phh*.5,phh*.13,i?'#3a2a00':'#fff',{max:pw*.86});g.restore();}
   if(st.cur===i&&focus<0){g.fillStyle='#ffd23a';const ay=py-h*.62+Math.sin(time*5)*4;g.beginPath();g.moveTo(x-10,ay-14);g.lineTo(x+10,ay-14);g.lineTo(x,ay);g.fill();}});}
 function lowerThird(F,name,sub){const w=Math.min((F.x1-F.x0)*.74,520),h=clamp((F.y1-F.y0)*.12,40,70),x=F.x0+12,y=F.y1-h-8;g.save();g.fillStyle='#e8741c';g.fillRect(x,y,w,h);g.fillStyle='#ffd23a';g.fillRect(x,y,6,h);
  txt(name,x+16,y+h*.36,h*.42,'#fff',{align:'left',max:w*.9});if(sub)txt(sub,x+16,y+h*.76,h*.24,'#fff3d6',{align:'left',w:700,max:w*.9});g.restore();}
 function chipsBottom(F){return F.y1-clamp((F.y1-F.y0)*.09,28,46);}
 function scoreChips(F){const h=clamp((F.y1-F.y0)*.09,28,46),w=Math.min((F.x1-F.x0)/2-10,220),y=F.y1-h;
  C.forEach((c,i)=>{const x=(F.x0+F.x1)/2+(i?6:-6-w);g.save();if(st.cur===i){g.shadowColor='#fff3a0';g.shadowBlur=14;}g.fillStyle=SEAT[i].col;g.beginPath();g.roundRect(x,y,w,h,h*.2);g.fill();g.restore();
   txt(`${c.short.toUpperCase()}  ${money(c.score)}`,x+w/2,y+h/2,h*.42,i?'#2a1a00':'#fff',{max:w*.9});});return y;}
 function logo(cx,cy,w){const pic=DS.picture('logo');if(pic){const h=w*pic.height/pic.width;g.drawImage(pic,cx-w/2,cy-h/2,w,h);return;}
  const h=w*.6;g.fillStyle='#0d1640';g.beginPath();g.roundRect(cx-w/2,cy-h/2,w,h,w*.04);g.fill();bulbs(cx-w/2+w*.03,cy-h/2+w*.03,w*.94,h-w*.06,40,'#fff3b0','#6a5010',w*.012);
  txt("DAN VEGA'S",cx,cy-h*.27,h*.13,'#fff',{max:w*.8});txt('MEGA MONEY',cx,cy-h*.02,h*.24,'#ffd23a',{stroke:'#8a2a00',max:w*.86});txt('QUIZ',cx,cy+h*.25,h*.24,'#7cc8f2',{stroke:'#06224a',max:w*.6});}
 function chunkySign(cx,cy,w){const pic=DS.picture('chunky-sign');if(pic){const h=w*pic.height/pic.width;g.drawImage(pic,cx-w/2,cy-h/2,w,h);return;}
  const n=6,d=w/n,h=d*1.1;bulbs(cx-w/2-d*.1,cy-h/2-d*.1,w+d*.2,h+d*.2,36,'#fff3b0','#6a5010',d*.05);
  [...'CHUNKY'].forEach((ch,i)=>{const x=cx-w/2+d*(i+.5);g.save();g.translate(x,cy);g.rotate(Math.PI/4);g.fillStyle='#ffd23a';g.fillRect(-d*.34,-d*.34,d*.68,d*.68);g.restore();txt(ch,x,cy+d*.03,d*.5,'#d91f26');});}
 function drawBanner(W,H,bot){if(st.banner){const b=st.banner,a=clamp((time-b.t)*4,0,1)*clamp((b.until-time)*3,0,1);if(a>0){g.save();g.globalAlpha=a;const fs=clamp(Math.min(W*.055,H*.06),18,44),by=bot-fs*1.5;g.fillStyle='rgba(5,5,20,.85)';g.fillRect(0,by-fs*.85,W,fs*1.7);txt(b.text,W/2,by,fs,b.col||'#ffd23a',{stroke:'#000',max:W*.94});g.restore();}}}
 function drawShot(W,H){const F=freeRect(W,H);
  if(st.shot==='ad'&&adDraw){adDraw(g,W,H,time);return;}
  if(st.shot==='logo'){backdrop(W,H,'title-bg');logo(W/2,(F.y0+F.y1)/2,Math.min(W*.86,(F.y1-F.y0)*1.4,640));return;}
  if(st.shot==='host'){const fy=F.y1-6,h=Math.min((fy-F.y0)*.95,W*1.15);
   /* st.zoom 1 = the camera pushes in to about his waist (2 = already there), so his face reads on a phone */const zp=st.zoom?(st.zoom>1?1:(q=>q*q*(3-2*q))(clamp((time-st.t0)/1.3,0,1))):0,Z=1+(clamp(W*.95/(h*640/1220),1.25,1.7)-1)*zp,top=fy-h*1.02;
   g.save();g.translate(W/2,top-Math.min(Math.max(0,top-F.y0-4),h*.25)*zp);g.scale(Z,Z);g.translate(-W/2,-top);floorBackdrop(W,H,'set-host',fy-h*.085);onFloor(W*.5,fy,h,()=>dan(W*.5,fy,h,st.danPose));g.restore();if(st.lt)lowerThird(F,st.lt[0],st.lt[1]);return;}
  if(st.shot==='chunky'){const ck=st.ck,G=st.game,chipY=chipsBottom(F),fy=chipY-8,sw=Math.min(W*.8,(fy-F.y0)*.62)*(G?.62:1),head=G?clamp(H*.13,64,120):sw*.36,h=Math.min((fy-F.y0)-head,W*.92),dh=h*.9,gap=Math.min(W*.3,h*.42);
   const gu=ck.guest!=null?C[ck.guest]:null,rg=ck.rage||0,since=ck.shoutAt!=null?time-ck.shoutAt:9,jolt=since<.5?(1-since/.5)*h*.018:0;if(jolt)g.translate(Math.sin(time*70)*jolt,Math.cos(time*83)*jolt);
   // he's yelling: the camera pushes in on the two of them (more where the people are small: a phone on its side)
   ck.cam=(ck.cam||0)+((rg>.4&&!G?1:0)-(ck.cam||0))*.13;const wideS=W>(fy-F.y0)*1.6,Z=1+ck.cam*(clamp((fy-F.y0)*(wideS?1.25:.8)/h,1.1,wideS?1.9:gu&&W<H?1.12:1.3)-1),fxX=gu?W*.5:W/2-gap*.12,fxY=fy-h*.62;
   g.save();const cam=()=>{if(ck.cam>.01){g.translate(fxX+(wideS?-W*(gu?.17:.1)*ck.cam:0),fxY+(wideS?h*.2:h*.14)*ck.cam);g.scale(Z,Z);g.translate(-fxX,-fxY);}};
   cam();floorBackdrop(W,H,'set-host',fy-h*.1);g.restore();/* the sign stays where it is */if(!G&&!ck.shout){g.save();g.globalAlpha=wideS?1-ck.cam:1;chunkySign(W/2,F.y0+sw*.24,sw);g.restore();}g.save();cam();
   // Chunky glides to where the scene wants him and moves the way it says
   ck.vx=ck.vx==null?ck.x:ck.vx+(ck.x-ck.vx)*Math.min(1,1/60*(ck.anim==='run'?9:5));ck.vd=ck.vd==null?ck.dx||0:ck.vd+((ck.dx||0)-ck.vd)*.1;
   const T=time,a=ck.anim,half=W/2-h*.2,cx0=clamp(W/2+gap*.55*(Math.abs(ck.vx)<1.2?1-Math.min(1,Math.abs(ck.vx)):0)+ck.vx*half,-h,W+h),up=a==='hop'||a==='run'?Math.abs(Math.sin(T*(a==='run'?11:8)))*h*.06:0;
   const rot=a==='lean'?Math.sin(T*1.4)*.07-.06:a==='shake'?Math.sin(T*26)*.035:a==='run'?Math.sin(T*11)*.09:a==='hop'?Math.sin(T*8)*.05:a==='chomp'?Math.sin(T*14)*.05:a==='pant'?Math.sin(T*5)*.02:a==='cower'?.09+Math.sin(T*33)*.012:0,sx=a==='spin'?Math.cos(T*7):1,sy=a==='chomp'?1+Math.sin(T*14)*.04:a==='pant'?1+Math.sin(T*5)*.03:a==='cower'?.93:1,z=ck.zoom||1;
   const cx=gu?clamp(W*.5+ck.vx*(ck.vx>1?half:Math.min(half,h*.9))*.7,-h,W+h):cx0,dx=gu?clamp(W*.5-Math.min(W*.36,h*.62)+(ck.vd||0)*Math.min(half,h*.9)*.5,h*.16,W):clamp(W/2-gap*.95+(ck.vd||0)*half,h*.2,W-h*.2);
   /* Dan a step behind him; closer to us when he's in Chunky's face */const near=rg>.4?1.04:1;onFloor(dx,fy-h*.03,dh,()=>dan(dx,fy-h*.03,dh*near,ck.dan||(G?'wince':'shrug'),rg));
   /* the contestant he's got hold of */if(gu){const gh=h*.86,gx=Math.min(W-h*.13,W*.5+Math.min(W*.36,h*.6))+(ck.tug?Math.sin(T*24)*h*.012:0),B2=1+gu.body%4;onFloor(gx,fy-h*.01,gh,()=>PEOPLE.contestant(g,s,gu.who,gx,fy-h*.01,gh,{body:gu.body,pose:gu.pose||'stand',mood:gu.pose==='sad'?'sad':gu.pose==='cheer'?'win':gu.mood||'normal',t:time,dir:-1,art:{img:DS.picture('body-'+B2),mask:DS.picture('body-'+B2+'-mask'),key:'dv'+(gu.body%4),D:DS.bodyDef(B2)}}));
    if(ck.tug){const hx=cx+h*.3,hy=fy-h*.7,sx1=gx-gh*.05,sy1=fy-gh*.6,j=Math.sin(T*26)*h*.008;g.save();g.fillStyle=['#b99b72','#a58a98','#2b3a63','#86bdb8'][gu.body%4];g.strokeStyle='#0006';g.lineWidth=1.5;g.beginPath();g.moveTo(hx,hy-h*.02+j);g.quadraticCurveTo((hx+sx1)/2,(hy+sy1)/2-h*.01,sx1,sy1-gh*.075);g.lineTo(sx1,sy1+gh*.09);g.quadraticCurveTo((hx+sx1)/2,(hy+sy1)/2+h*.03,hx,hy+h*.022+j);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(hx,hy+j);g.lineTo(sx1,sy1);g.stroke();g.restore();}
    if(ck.hat){const hs=gh*.2,q=ck.hat,hx=gx+(q.x||0)*h*.42,hy=fy-gh*(1.09-.17*(q.drop||0))+(q.on||(q.drop||0)<1||Math.abs(q.x)<.24?0:gh*.95);g.save();g.font=`${hs}px "Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#000a';g.shadowBlur=6;g.fillStyle='#fff';g.fillText('🧢',hx,hy);g.restore();}}
   onFloor(cx,fy,h,()=>{g.save();g.translate(cx,fy-up);g.rotate(rot);g.scale((Math.abs(sx)<.12?.12:sx)*z,sy*z);chunky(0,0,h,st.chunky);g.restore();});st.ckBox=[cx-h*.34,fy-h*1.02,cx+h*.34,fy+4];
   if(ck.prop){const ps=h*.2,px=clamp(cx+(ck.pd!=null?ck.pd*h:h*.3),ps*.6,W-ps*.6),py=fy-h*(ck.pd!=null?.12:.52+(ck.lift||0)*.46)-up+Math.sin(T*6)*h*.015;g.save();g.font=`${ps}px "Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#000a';g.shadowBlur=8;g.fillStyle='#fff';g.fillText(ck.prop,px,py);g.restore();}
   g.restore();if(ck.shout&&!G){const age=time-(ck.shoutAt||0);if(wideS)RAGE.shoutText(g,ck.shout,W*.6,F.y0+(fy-F.y0)*.02,W*.38,(fy-F.y0)*.8,time,age);else RAGE.shoutText(g,ck.shout,W*.02,F.y0,W*.96,Math.min((fy-F.y0)*.34,W*.44),time,age);}
   if(G){const y=F.y0+4,ts=clamp(Math.min(W*.06,H*.05),17,36);if(G.ring!=null){const r=h*(.2+G.ring*.42);g.save();g.lineWidth=Math.max(4,h*.02);g.strokeStyle=G.ring<.16||G.ring>.86?'#7dff5a':'#ffd23a';g.beginPath();g.arc(cx,fy-h*.5,r,0,TAU);g.stroke();g.strokeStyle='#ffffff88';g.lineWidth=2;g.beginPath();g.arc(cx,fy-h*.5,h*.2,0,TAU);g.stroke();g.restore();}
    g.fillStyle='rgba(5,5,20,.78)';g.beginPath();g.roundRect(W*.04,y,W*.92,ts*3.35,ts*.4);g.fill();txt(G.title,W/2,y+ts*.75,ts,'#ffd23a',{max:W*.86,stroke:'#000'});txt(G.sub,W/2,y+ts*1.65,ts*.55,'#fff',{max:W*.86,w:800});if(G.big)txt(G.big,W/2,y+ts*2.5,ts*.95,G.meter!=null&&G.meter<.34?'#ff6a4a':'#7dff5a',{max:W*.86,stroke:'#000'});
    if(G.meter!=null){const mw=W*.92,my=y+ts*3.45+12;g.fillStyle='#ffffff30';g.fillRect(W*.04,my,mw,12);g.fillStyle=G.meter<.34?'#ff4a3a':'#7dff5a';g.fillRect(W*.04,my,mw*clamp(G.meter,0,1),12);}
    g.fillStyle='#ffffff30';g.fillRect(W*.04,y+ts*3.45,W*.92,6);g.fillStyle='#e8741c';g.fillRect(W*.04,y+ts*3.45,W*.92*(G.left??1),6);}
   scoreChips(F);drawBanner(W,H,chipY);return;}
  if(st.shot==='podiums'||st.shot==='player'){podiums(F,st.shot==='player'?st.focus:-1);if(st.lt)lowerThird(F,st.lt[0],st.lt[1]);else drawBanner(W,H,F.y1);return;}
  // the board
  const bot=chipsBottom(F),wide=(F.x1-F.x0)>(bot-F.y0)*1.3;
  const bw=wide?(F.x1-F.x0)*.74:(F.x1-F.x0)*.96,bh=(bot-F.y0)*.94,cx=wide?F.x0+(F.x1-F.x0)*.44:(F.x0+F.x1)/2,cy=F.y0+(bot-F.y0)/2;
  boardBackdrop(W,H,drawBoard(cx,cy,bw,bh,true).frame);scoreChips(F);
  const B=drawBoard(cx,cy,bw,bh);
  if(wide){const dx=F.x0+(F.x1-F.x0)*.9,dy=F.y1-3,dh=Math.min((dy-F.y0)*.97,(F.x1-F.x0)*.32);onFloor(dx,dy,dh,()=>dan(dx,dy,dh,st.danPose));}
  if(st.mega)txt('MEGA MONEY ROUND',cx,B.y0+B.gh+ (bot-B.y0-B.gh)/2,clamp(W*.04,14,26),'#ffd23a',{stroke:'#000'});
  drawBanner(W,H,bot);}
 s.frame((dt,t)=>{if(!s.alive)return;time=t;const W=s.W,H=s.H;g.save();try{drawShot(W,H);}catch(err){console.error(err);}g.restore();});
 // ================= PLAY =================
 const poseAll=(p='stand')=>{for(const o of C)o.pose=p;};
 async function pickSquare(c){const left=sq.filter(q=>!q.gone);cut('board');poseAll();c.pose='point';
  if(c.human&&!AUTO()){caption(`<b>${e(c.short)}</b>, call a square.`);hint.textContent='Tap a square on the board';const k=await new Promise(res=>{pickWait=res;});hint.textContent='';return k;}
  await nap(800+R()*700);// the computer goes for the money (lower rows first when it's less sure)
  const want=left.slice().sort((a,b)=>(c.skill>.6?b.v-a.v:a.v-b.v)+(R()-.5)*250)[0];return want.k;}
 // one question: the caller answers, wrong -> the other can steal. Returns who got it (-1 none)
 async function question(caller,value){const q=st.q;let gotIt=-1;
  const answer=async(c,secs)=>{c.pose='think';if(c.human&&!AUTO()){return await showQ(q,`${c.short} · ${money(value)}`,secs);}
   showQ(q,`${c.short} · ${money(value)}`,secs);if(showQ.read&&FAST<2)await showQ.read;await nap(1600+R()*2200);const live=[0,1,2,3].filter(i=>q.answers[i]!==undefined).map(i=>({index:i}));
   const pick=live[cpuTriviaPick(sk(c),q,live)]?.index??0;showQ.fin(pick);return pick;};
  cut('host',{danPose:'card'});await nap(250);
  const a=await answer(C[caller],ANSWER);markQ(q,a);
  if(a===q.correct){snd.sfx.chime();snd.crowd(value>=400?'cheer':'applause',.45);C[caller].score+=value;C[caller].mood='win';C[caller].pose='cheer';C[1-caller].pose='clap';await say('r-right');if(R()<.35)await say('r-good');await nap(900);hideQ();C[caller].mood='normal';return caller;}
  C[caller].pose='sad';snd.sfx.buzz();snd.crowd('aww',.35);await say(a<0?'time':'r-wrong');hideQ();
  const o=1-caller;cut('podiums');await say('steal');
  // the other player: steal? (a human chooses; the computer tries when it's fairly sure)
  let go;if(C[o].human&&!AUTO())go=await ask([[`STEAL IT · ${C[o].short.toUpperCase()}`,1,'gold'],['PASS',0]],'Steal for the money?');else{await nap(700);go=R()<.45+C[o].skill*.4;}
  if(go){C[o].pose='buzz';cut('podiums');await nap(600);cut('host',{danPose:'card'});const b=await answer(C[o],STEAL);markQ(q,b);
   if(b===q.correct){snd.sfx.chime();snd.crowd('cheer',.45);C[o].score+=value;C[o].pose='cheer';await say('r-right');await nap(900);hideQ();gotIt=o;return gotIt;}
   snd.sfx.buzz();await say(b<0?'time':'r-wrong');}
  if(go)C[o].pose='sad';hideQ();await say('nobody');caption(`The answer: <b>${e(q.answers[q.correct])}</b>`);await nap(1500);return -1;}
 // CHUNKY (megaquiz/chunkyTime.js): a long scene with a tap game or a choice in it. Returns who calls next
 // a tap game on the Chunky shot: {who, title, sub, tick(t,G,dt), tap(t,x,y,onChunky) -> true = over, cpu(t) -> does it tap this frame}
 let tapHook=null;
 function game(secs,o){return new Promise(res=>{const G=st.game={title:o.title,sub:o.sub,big:'',done:false},human=C[o.who].human&&!AUTO();caption('');let t=0,last=performance.now(),over=false;
  const fin=()=>{if(over)return;over=true;tapHook=null;st.game=null;res();},tap=(x,y,on)=>{if(over||t<.25)return;if(human)vibrate(8);if(o.tap(t,x,y,on)===true)setTimeout(fin,250);};
  if(human)tapHook=(x,y)=>{const b=st.ckBox;tap(x,y,!!b&&x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);};
  const f=()=>{if(over)return;if(!s.alive)return fin();const now=performance.now();let dt=s.paused?0:Math.min(.05,(now-last)/1000)*FAST;last=now;if(dt){t+=dt;o.tick(t,G,dt);G.left=Math.max(0,1-t/secs);if(!human&&o.cpu?.(t))tap(0,0,true);if(t>=secs||G.done)return fin();}requestAnimationFrame(f);};f();});}
 const CHUNKY=require('src/engines/megaquiz/chunkyTime.js').createChunky({say:k=>s.alive?say(k):null,quip:(i,t)=>s.alive?quip(i,t):null,man:i=>{const c=C[i],id=c.who.id||s.players[c.who.p]?.character;return lookOf(id).build==='m';},now:()=>time,words:k=>snd.text(k),nap,cut,st,snd,C,game,poseAll:p=>poseAll(p),alive:()=>s.alive,money,R,isHuman:i=>C[i].human&&!AUTO(),
  banner,add:(i,v)=>{C[i].score+=v;},swap(){[C[0].score,C[1].score]=[C[1].score,C[0].score];},
  async ask(human,btns,hintText){caption('');if(human)return await ask(btns,hintText);await nap(1600);return btns[Math.floor(R()*btns.length)][1];}});
 async function chunkyTime(caller,value){await CHUNKY.play(caller,value,globalThis.__dvChunky||null);return 1-caller;}
 async function commercial(){if(board)return;cut('logo');await say('break');snd.musicOff(.3);
  const pick=BREAK||CM.pickBreak({airs:'dv',rand:R});const setDraw=fn=>{cut('ad');adDraw=fn;};
  await CM.playBreak(pick,{setDraw,wait:nap,alive:()=>s.alive});
  adDraw=null;if(busy())return;cut('logo');snd.cue('theme',{vol:.5});snd.crowd('applause',.35);await nap(1300);await say('back');}
 async function finalQuestion(){cut('host',{danPose:'hype'});snd.cue('sting',{vol:.6});await say('final');const q=lastQ;const wag=[0,0];
  for(const c of C){const max=Math.max(500,c.score);if(c.human&&!AUTO()){cut('player',{focus:c.i});const v=await ask([['NOTHING',0],['HALF · '+money(Math.round(max/2)),Math.round(max/2)],['ALL · '+money(max),max,'gold']],`${c.short}: how much do you wager?`);wag[c.i]=v??0;}
   else{await nap(700);wag[c.i]=Math.round(max*(c.skill>.55?.8:.4)/100)*100;}caption(`<b>${e(c.short)}</b> wagers.`);}
  const answers=[];st.q=q;
  for(const c of C){cut('host',{danPose:'card'});if(c.human&&!AUTO()&&humansBoth){await ask([[`${c.short.toUpperCase()}, ANSWER`,1,'gold']],`Pass the phone to ${c.short}`);}
   let a;if(c.human&&!AUTO())a=await showQ(q,`${c.short} · final question`,LAST);else{showQ(q,`${c.short} · final question`,LAST);if(showQ.read&&FAST<2)await showQ.read;await nap(1800);const live=[0,1,2,3].filter(i=>q.answers[i]!==undefined).map(i=>({index:i}));a=live[cpuTriviaPick(sk(c),q,live)]?.index??0;showQ.fin(a);}
   answers[c.i]=a;hideQ();}
  cut('podiums');caption(`The answer: <b>${e(q.answers[q.correct])}</b>`);await nap(1200);
  for(const c of C){const ok=answers[c.i]===q.correct;c.score+=ok?wag[c.i]:-wag[c.i];c.mood=ok?'win':'sad';c.pose=ok?'cheer':'sad';banner(`${c.short.toUpperCase()} ${ok?'+':'−'}${money(wag[c.i])}`,ok?'#7dff5a':'#ff8a8a',1.6);ok?snd.sfx.chime():snd.sfx.buzz();snd.crowd(ok?'cheer':'aww',.45);await nap(2300);}}
 const humansBoth=C.filter(c=>c.human).length>1;
 s.debug={pace,get st(){return st;},chunky:k=>CHUNKY.play(0,300,k),chunkyKeys:CHUNKY.KEYS,tapGame:()=>tapHook?.(st.ckBox?(st.ckBox[0]+st.ckBox[2])/2:0,st.ckBox?(st.ckBox[1]+st.ckBox[3])/2:0),C,sq,rect:k=>rects.find(r=>r.k===k)||null,cut:(n,o={})=>cut(n,{...o,force:true}),hold(v=true){held=v;},skip(){pace.tap();},answer(i){showQ.fin?.(i);},pick(k){if(pickWait){const f=pickWait;pickWait=null;f(k);}}};
 await DS.ready(['logo','title-bg','set-board','board-frame','square','chunky-sign','dan-talk','chunky-stand','chunky-wave','chunky-dance','chunky-point','dan-shrug','dan-wince','dan-card','dan-point','dan-laugh','chunky-sad','dan-hype','dan-mad','dan-yell','body-1','body-2','body-3','body-4'],6000);
 if(globalThis.__dvLab)return new Promise(()=>{});// tests: no show, only what debug.chunky(key) plays
 // every square's question and the last one are dealt now, so Dan's booth has them ready to read
 for(const q of sq)if(!q.chunky)q.q=pickQ(RUNGS[q.r]);const lastQ=pickQ(FINAL),BREAK=board?null:CM.pickBreak({airs:'dv',rand:R});
 // ---- the show
 if(!await s.getReady([...[...sq.filter(q=>q.q).map(q=>q.q),lastQ].map(q=>'music:dv-q-'+q.id),...C.flatMap(c=>{const k=require('src/data/tpirVoice.js').nameKey(c.name);return ['music:dv-'+k,'music:ann-'+k];}),...faceKeys(C.map(c=>c.id||s.players[c.player]?.character)),...CM.breakKeys(BREAK)]))return;
 cut('logo');snd.cue('theme',{vol:.7});snd.crowd('applause',.4);await nap(1400);if(busy())return;await say('ann-open');
 // Dan explains the game: a new face or gesture on nearly every phrase (owner, Dec 24), timed to the words in his recordings
 const face=p=>()=>{if(!held)st.danPose=p;},ckDan=(dan,rage=0)=>()=>{if(!held)st.ck={...st.ck,dan,rage};};
 cut('host',{danPose:'hype'});snd.crowd('applause',.5);await say('r-hi',{acts:[[.75,face('talk')],[1.6,face('laugh')],[2.35,face('hype')]]});if(busy())return;
 cut('host',{danPose:'talk',zoom:1});await say('r-rules',{acts:[[1.4,face('card')],[2.35,face('point')],[3.2,()=>cut('board',{danPose:'point'})],[4.75,()=>cut('host',{danPose:'talk',zoom:2})],[5.5,face('hype')]]});if(busy())return;
 cut('chunky',{chunky:'stand',ck:{x:0,dx:0,zoom:1,dan:'talk'}});await say('r-warn',{acts:[[1.15,ckDan('point')],[2.55,ckDan('shrug')],[3.5,ckDan('wince')],[4.35,ckDan('talk')],[4.85,ckDan('yell',.38)]]});st.ck={...st.ck,dan:'wince',rage:0};
 for(const c of C){c.pose='wave';cut('player',{focus:c.i,lt:[c.name,c.player>=0?`Player ${c.player+1}`:'Studio contestant']});snd.crowd('applause',.3);await callName(c);await nap(400);
  if(c.player<0){const q=quoteOf(c.id,R);if(q){caption(`<b>${e(c.short)}:</b> “${e(q)}”`);await nap(Math.min(3400,1200+q.length*40));if(/\b(hell|damn|ass|asshole|shit\w*|f\*+\w*|fuck\w*|bitch\w*|bastard|crap|dick)\b/i.test(q)){cut('host',{danPose:'wince'});await say('r-swear');}else await say('r-react');}}else await nap(700);c.pose='stand';if(busy())return;}
 snd.musicOff(.4);
 let cur=0,turns=0,prev=-1;const called=new Set();const total=board?8:sq.length;
 while(s.alive&&sq.some(q=>!q.gone)&&turns<total){st.cur=cur;
  if(!st.mega&&turns===Math.floor(total/2)){await commercial();if(busy())return;st.mega=true;cut('board');snd.cue('sting',{vol:.6});banner('MEGA MONEY ROUND','#ffd23a',2.2);await say('mega');}
  // whose board it is
  cut('board');if(!turns){await callName(C[cur]);await say('r-first');}else if(!called.has(cur)){await callName(C[cur]);await say('r-up');}else if(cur===prev){if(R()<.4)await say('r-again');}else if(R()<.6){await callName(C[cur]);await say('r-control');}
  called.add(cur);prev=cur;if(busy())return;
  const k=await pickSquare(C[cur]);if(busy())return;const q=sq[k],value=q.v*(st.mega?2:1);st.lit=k;snd.sfx.ding();await nap(500);const knew=q.chunky&&await CHUNKY.before(cur);if(busy())return;if(knew){cut('board');st.lit=k;await nap(300);}else if(R()<.55)await say('r-flip');q.gone=true;st.lit=-1;turns++;
  caption(`<b>${e(C[cur].short)}:</b> ${money(value)}`);
  if(q.chunky){snd.sfx.buzz();if(!knew)await say('r-found');else await nap(700);cur=await chunkyTime(cur,value);if(busy())return;}
  else{st.q=q.q;const w=await question(cur,value);if(w>=0)cur=w;else cur=1-cur;}
  s.setScores?.(s.players.map((_,i)=>C[i].score));}
 if(busy())return;
 await finalQuestion();if(busy())return;
 const top=C[0].score===C[1].score?null:C[0].score>C[1].score?C[0]:C[1];
 if(top){cut('player',{focus:top.i,lt:[top.short.toUpperCase(),'wins '+money(top.score)+'!']});snd.cue('win',{vol:.7});snd.crowd('cheer',.5);await say('winner');}
 cut('chunky',{chunky:'wave',ck:{x:0,dx:0,zoom:1}});await say('bye');st.chunky='stand';st.ck={...st.ck,dan:'yell',rage:1,dx:.15,anim:'cower',shoutAt:time};await say('r-summer');await nap(500);
 const scores=s.players.map((_,i)=>Math.max(0,C[i].score));
 if(s.solo?.alone&&C.every(c=>c===C[0]||c.score<C[0].score))s.solo.won=true;
 s.finish(scores,C.map(c=>`${c.short} ${money(c.score)}`).join(' · ')+'.');}
Object.assign(exports,{megaMoneyQuiz});
