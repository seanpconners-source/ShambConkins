// DEAL OR NO DEAL (id deal-or-no-deal, engine 'dealshow'; owner, Dec 21: "make the complete game exactly like the television show...
// the same shots and cuts and banter and contestants and crowd and studio"). Launched from the Game Show Channel. The NBC
// primetime hour: the open, the 26 models down the steps, the contestant and their three supporters, pick your case, then rounds
// of 6, 5, 4, 3, 2, 1, 1, 1, 1 cases, the phone, the Banker's booth, the offer, the red button under its glass lid, a break on the
// cliffhanger, the "let's see how good a deal you made" play-out, the last two cases and the swap. Each player is a contestant with
// a whole game of their own (the other one sits with their supporters); most money wins. Alone = one game for a best.
// The board game and the computer's game go quicker (cases open on the steps, no meeting, no break).
// Rules src/engines/deal/rules.js, drawing deal/draw.js, sounds deal/sfx.js, lines src/data/dealLines.js, art src/data/dealSprites.js.
const {escapeHTML:e}=require('src/utils.js');
const {holdMusic,releaseMusic,vibrate}=require('src/audio.js');
const {isCpu,cpuSkill}=require('src/engines/cpuKit.js');
const {fullBleed}=require('src/engines/fullBleed.js');
const {createShowSound}=require('src/engines/gameshow/showSound.js');
const HOUSE=require('src/engines/gameshow/bodies.js');
const {guestDeck,facePool}=require('src/engines/gameshow/guests.js');
const {quoteOf}=require('src/data/characterQuotes.js');
const {DEAL_LINES,MODELS,CON}=require('src/data/dealLines.js');
const {createDealSfx,DEAL_CUES}=require('src/engines/deal/sfx.js');
const RU=require('src/engines/deal/rules.js');
const D=require('src/engines/deal/draw.js');
const DS=require('src/data/dealSprites.js');
const {money,VALUES,ROUNDS}=RU,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const WHO={host:'Howie',ann:'Announcer',models:'The models'};
const CSS=`.dl-ui{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;padding:0 max(8px,var(--sa-r)) calc(36px + env(safe-area-inset-bottom)) max(8px,var(--sa-l));pointer-events:none;font-family:"SC Nunito",system-ui,sans-serif}
 .dl-cap{max-width:min(94vw,760px);padding:6px 12px;border-radius:10px;background:#06071ae6;border:1px solid #ffcf6a66;color:#fff;font:700 clamp(13px,3.6vmin,22px)/1.28 "SC Nunito",sans-serif;text-align:center}
 .dl-cap:empty{display:none}.dl-cap b{color:#ffcf6a}
 .dl-bar{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.dl-bar:empty{display:none}
 .dl-ui button.dl-btn{pointer-events:auto;margin:0;min-height:44px;padding:8px 16px;border-radius:12px;border:2px solid #ffcf6a;background:#141a52;color:#fff;font:900 clamp(14px,3.8vmin,18px)/1.1 "SC Nunito",sans-serif;box-shadow:0 2px 0 #000a}
 .dl-ui button.dl-btn.gold{background:linear-gradient(#ffe08a,#d8890c);color:#2a1600}.dl-ui button.dl-btn.small{min-height:34px;padding:4px 12px;font-size:13px}`;

async function dealOrNoDeal(s){
 const [,g]=s.canvas(720,780,{fill:true}),fb=fullBleed(s,{bg:'#05050f'});
 const cpu=isCpu(s),quick=s.origin==='board';if(cpu)s.hotseat=true;
 const R=Math.random,rnd=s.random,snd=createShowSound('deal',DEAL_LINES,R,DEAL_CUES),fx=createDealSfx();
 const FAST=()=>(globalThis.__dealFast||1)*st.turbo,AUTO=()=>!!globalThis.__dealAuto,pick=l=>l[Math.floor(R()*l.length)];
 const css=document.createElement('style');css.textContent=CSS;document.head.append(css);
 s.body.style.position='relative';const ui=document.createElement('div');ui.className='dl-ui';const bar=document.createElement('div');bar.className='dl-bar';const cap=document.createElement('div');cap.className='dl-cap';ui.append(bar,cap);s.body.append(ui);
 holdMusic(6*3600);s.cleanup(()=>{css.remove();ui.remove();snd.stop();fx.stop();releaseMusic();});
 // ---- the contestants (the players) and everybody's supporters
 const deck=guestDeck(s.seed,s.players.map(p=>p.character),'deal-guests'),usedBodies=new Map(),guest=()=>{const d=deck()||{id:s.players[0].character,short:'Friend',name:'Friend'};return {who:{id:d.id},id:d.id,short:d.short,name:d.name,body:HOUSE.contestantBody(d.id,usedBodies),nerve:.15+rnd()*.8,pose:'stand',mood:'normal'};};
 const P=s.players.slice(0,2).map((p,i)=>({i,who:{p:i},id:p.character,name:p.name,short:p.name,human:!(cpu&&i===1),body:HOUSE.contestantBody(p.character,usedBodies),nerve:cpu&&i===1?.35+.5*cpuSkill(s)*rnd()+.1:.5,pose:'stand',mood:'normal',won:0,own:0,had:0,deal:false}));
 const crowdIds=(()=>{const l=facePool().slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]];}return HOUSE.makeCrowd(l.slice(0,32),s.seed);})();
 // ---- what the shots draw
 const st={shot:'title',t0:0,turbo:1,c:P[0],bench:[],gone:new Set(),left:VALUES.slice(),own:0,at:null,board:false,hot:0,sel:0,reveal:null,enter:1,wave:false,hp:'talk',call:false,offer:0,round:0,lid:0,lidTo:0,press:0,flash:null,shout:null,lt:null,banner:null,offerK:1,label:'',two:null,walk:1,hypo:false};
 let time=0,hurry=false,waiting=0,calm=0,adDraw=null,held=false,hits=[],btn=null,pickWait=null,lastPick=0,selAt=0,decWait=null,readyAt=0,asking=null;
 const cut=(shot,o={})=>{if(held&&!o.force)return;Object.assign(st,{lt:null,shout:null,...o,shot,t0:time});};
 const nap=ms=>new Promise(res=>{waiting++;let left=ms,last=performance.now();const f=()=>{const now=performance.now(),dt=now-last;last=now;if(!s.alive){waiting--;return res(false);}if(!s.paused)left-=dt*FAST();if(hurry||left<=0){hurry=false;waiting--;return res(true);}setTimeout(f,30);};f();});
 // HOLDS (owner, Dec 24: "hold longer on the pacing so it flows a little better"): a line stays up long enough to read it, and a case's
 // sound is heard out before the camera leaves it. The fast games (board, CPU) keep shorter ones
 const readMs=(t,min=2100)=>Math.max(min,1100+String(t).length*62);
 const hearOut=async(min,max)=>{await nap(min);const more=Math.min(max-min,Math.max(fx.left(),snd.crowdLeft()-1.6)*1000);if(more>60&&s.alive)await nap(more);};
 const caption=h=>{cap.innerHTML=h||'';};
 const hostSays=(t,who='host')=>caption(`<b>${WHO[who]}:</b> ${e(t)}`);
 async function say(key,o={}){if(!s.alive)return;const p=snd.say(key,o);hostSays(o.text??p.text,p.who);st.talk=p.who==='host';let done=false;p.then(()=>{done=true;});
  await new Promise(r=>{waiting++;const f=()=>{if(done||!s.alive||hurry||FAST()>2.5){hurry=false;waiting--;snd.skip();return r();}setTimeout(f,30);};f();});st.talk=false;if(FAST()>2.5)await nap(500);else if(!quick&&s.alive)await nap(280);/* a breath before the next cut */}
 const shout=(text,x=.5)=>{st.shout={text,x};};
 const banner=(text,col='#ffd76a',secs=2)=>{st.banner={text,col,t:time,until:time+secs/Math.min(4,FAST())};};
 // ---- touch: a case on the steps, the button or its lid; any other tap hurries things along
 g.canvas.addEventListener('pointerdown',ev=>{const r=g.canvas.getBoundingClientRect(),x=(ev.clientX-r.left)*s.W/r.width,y=(ev.clientY-r.top)*s.H/r.height,inB=b=>b&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;if(s.paused)return;
  if(pickWait){if(time<readyAt)return;const h=D.caseAt(hits,x,y);if(!h||st.picked?.has(h.n))return;
   // the first tap lights her up, a tap on another one moves the light, a second tap on the lit one picks her (owner, Dec 23)
   if(st.sel!==h.n){st.sel=h.n;selAt=time;vibrate(8);fx.lit();caption(`Case <b>${h.n}</b>? Tap it again to pick it.`);return;}
   if(time-selAt<.15)return;vibrate(12);fx.pick();const f=pickWait;pickWait=null;lastPick=h.n;st.sel=0;calm=time+1;f(h.n);return;}
  if(decWait){if(time<readyAt||!btn)return;const v=inB(btn.deal)?1:inB(btn.no)?0:null;if(v!=null){const f=decWait;decWait=null;calm=time+1;f(v);}return;}
  /* a stray extra tap right after picking a case (or answering) must not skip what the contestant says */if(waiting&&!asking&&time>calm)hurry=true;});
 const onKey=ev=>{if(!decWait||s.paused||time<readyAt)return;const k=ev.key.toLowerCase();if(k==='d'||k==='n'){const f=decWait;decWait=null;f(k==='d'?1:0);}};window.addEventListener('keydown',onKey);s.cleanup(()=>window.removeEventListener('keydown',onKey));
 function buttons(list){bar.innerHTML='';return new Promise(res=>{asking=v=>{asking=null;bar.innerHTML='';res(v);};for(const [label,val,cls] of list){const b=document.createElement('button');b.className='dl-btn '+(cls||'');b.textContent=label;b.onclick=()=>{vibrate(10);asking?.(val);};bar.append(b);}});}
 function skipButton(){bar.innerHTML='';const b=document.createElement('button');b.className='dl-btn small';b.textContent='SKIP AHEAD ▸▸';b.onclick=()=>{st.turbo=14;b.remove();};bar.append(b);}
 // ================= DRAWING =================
 function boxes(){const W=s.W,H=s.H,wide=W>=700||W>H*1.15,band=clamp(H*.12,58,112),bot=H-band-26,top=(fb.top||44)+2;
  const side=clamp(W*.15,92,220)+16;if(!st.board)return {W,H,bot,top,sh:bot,x0:W>H*1.15&&st.shot==='stairs'?side:0,x1:W>H*1.15&&st.shot==='stairs'?W-side:W,cols:null};
  if(wide){const bw=clamp(W*.15,92,220),h=Math.min(bot-top,13*clamp(bw*.36,22,64)),y=top+(bot-top-h)/2;return {W,H,bot,top,sh:bot,x0:bw+16,x1:W-bw-16,cols:[[8,y,bw,h],[W-bw-8,y,bw,h]]};}
  const bh=clamp(H*.27,150,330),cw=Math.min(W/2-10,300);return {W,H,bot,top,sh:bot-bh-6,x0:0,x1:W,cols:[[W/2-cw-3,bot-bh,cw,bh],[W/2+3,bot-bh,cw,bh]]};}
 const sideTalk=B=>st.shot==='con'&&B.x1-B.x0>B.sh*1.25;
 function speech(text,x,y,maxW,fs,right){g.save();g.font=`900 ${fs}px "SC Nunito",sans-serif`;const words=text.split(' '),lines=[];let ln='';for(const w of words){if(ln&&g.measureText(ln+' '+w).width>maxW-fs*1.4){lines.push(ln);ln=w;}else ln=ln?ln+' '+w:w;}lines.push(ln);
  const w=Math.min(maxW,Math.max(...lines.map(l=>g.measureText(l).width))+fs*1.4),h=lines.length*fs*1.15+fs*.8;if(right!=null)x=right-w/2;x=clamp(x,w/2+6,s.W-w/2-6);g.fillStyle='#fff';g.strokeStyle='#10134a';g.lineWidth=3;g.beginPath();g.roundRect(x-w/2,y,w,h,fs*.7);g.fill();g.stroke();lines.forEach((l,i)=>D.txt(g,l,x,y+fs*.98+i*fs*1.15,fs,'#10134a'));g.restore();return h;}
 function crowd(W,H){const WM=require('src/engines/wm/stage.js'),pw=.84,px=(1-pw)*clamp((time-st.t0)/7,0,1),/* the camera drifts along the rows */bd=WM.backdrop(g,W,H,time,'set-audience',quick?{}:{focus:[px,.04,px+pw,.96],maxZoom:1.2});const m=st.mood||'win',ps=m==='win'?'cheer':m==='sad'?'gasp':'clap';
  if(bd)HOUSE.house(g,crowdIds,WM.SEATS['set-audience'][bd.shape],bd,st.call?'tense':m==='win'?'win':m==='sad'?'sad':'good',time);else WM.crowd(g,crowdIds.slice(0,W>H?9:5).map(c=>c.id),0,W,H*.92,H*.5,{t:time,mood:()=>m,arms:()=>m==='win'?'cheer':'down'});}
 // name plates under the supporters: the name, and who they are to the contestant
 function benchTags(cx,span,H){const f=st.c.short.replace(/\s*\(CPU\)$/,''),poss=(f+(/s$/i.test(f)?'’':'’s')).toUpperCase(),w=Math.min(span*.29,300),h=clamp(Math.min(w*.3,H*.15),30,62);
  st.bench.forEach((p,i)=>{const x=cx+(i-1)*span*.3,on=st.lit===i||st.lit===-1,y=H-h-5;g.save();g.globalAlpha=on?1:.62;g.fillStyle='rgba(8,10,40,.94)';g.beginPath();g.roundRect(x-w/2,y,w,h,8);g.fill();g.strokeStyle=on?'#ffd76a':'#7f8bc0';g.lineWidth=on?2.5:1.4;g.stroke();
   g.textAlign='center';g.textBaseline='middle';const line=(t,yy,sz,col)=>{g.font=`900 ${sz}px "SC Nunito",sans-serif`;const m=g.measureText(t).width;if(m>w*.92)g.font=`900 ${sz*w*.92/m}px "SC Nunito",sans-serif`;g.fillStyle=col;g.fillText(t,x,yy);};line(p.name,y+h*.33,h*.4,'#fff');line(`${poss} ${p.rel.toUpperCase()}`,y+h*.73,h*.32,'#ffd76a');g.restore();});}
 function stage(B){const W=B.W,H=B.sh,t=time,lt=t-st.t0,cx=(B.x0+B.x1)/2,span=B.x1-B.x0,c=st.c,fs=clamp(Math.min(span*.05,H*.07),14,44);
  switch(st.shot){
  case 'title':D.backdrop(g,W,H,t,'title-bg');D.logo(g,W/2,H*.52,Math.min(W*.84,H*(DS.has('logo')?1.9:1.05))*(1+.02*Math.min(lt,4)),t);break;
  case 'wide':{/* he stands on the round stage in the picture (its floor per shape), not on the crowd in front of it */const bd=D.backdrop(g,W,H,t,'set-wide'),fy=bd.pic?bd.y({wide:.745,tall:.64,fold:.735}[bd.shape]):H*.93,h=Math.min(H*.36,W*.72);D.host(g,W*(.3+.2*Math.min(1,lt/2.4)),fy,h,lt<2.4?(Math.floor(t*4)%2?'walk1':'walk2'):'arms',t,st.talk);break;}
  case 'stairs':hits=D.stairs(g,W,H,t,{x0:B.x0,x1:B.x1,top:B.top,gone:st.gone,own:st.own,hot:st.hot,sel:st.sel,picked:st.picked,reveal:st.reveal,enter:st.entering?lt/1.7:1,wave:st.wave});break;
  case 'model':{D.backdrop(g,W,H,t,'set-stairs');g.fillStyle='rgba(5,5,24,.45)';g.fillRect(0,0,W,H);const h=Math.min(H*1.2,span*1.9),n=st.hot,rv=st.reveal;D.model(g,cx,H*.1+h,h,n*5,{pose:rv?(rv.good?'open':'sorry'):st.carry?(Math.floor(t*4)%2?'walk1':'walk2'):'stand',n,v:rv?rv.v:null,open:rv?rv.k:0,t});break;}
  case 'center':{D.backdrop(g,W,H,t,'set-podium',{call:st.call});const h=Math.min(H*.86,span*1.12),fy=H*.98,hx=cx-span*.24,px=cx+span*.2,wx=px+(1-Math.min(1,lt/1.6))*span*.5*(st.walk?1:0);D.person(g,s,c,wx,fy,h,{t,dir:-1});if(st.own||st.podium)D.podium(g,px,fy+h*.04,h*.52,st.own);D.host(g,hx,fy,h,st.hp,t,st.talk);break;}
  case 'host':{D.backdrop(g,W,H,t,'set-podium',{call:st.call});const h=Math.min(H*1.35,span*1.7);D.host(g,cx,H*.13+h,h,st.hp,t,st.talk);break;}
  case 'con':{D.backdrop(g,W,H,t,'set-podium',{call:st.call});const h=Math.min(H*1.35,span*1.7);D.person(g,s,c,cx,Math.max(H*.2,st.shout&&!sideTalk(B)?B.top+(st.shoutH||0)+h*.03:0)+h,h,{t});break;}
  case 'bench':{D.backdrop(g,W,H,t,'set-bench',{call:st.call});const h=Math.min(H*.84,span*.95,(H-B.top-fs*1.9)*.96);st.bench.forEach((p,i)=>{const x=cx+(i-1)*span*.3;if(st.tags&&st.lit===i){const q=g.createRadialGradient(x,H-h*.6,h*.1,x,H-h*.6,h*.62);q.addColorStop(0,'rgba(255,226,140,.5)');q.addColorStop(1,'rgba(255,226,140,0)');g.fillStyle=q;g.fillRect(x-h,0,h*2,H);}D.person(g,s,p,x,H*.99,h,{t,dir:i<1?1:-1});});if(st.tags)benchTags(cx,span,H);if(st.votes)st.bench.forEach((p,i)=>{if(lt>.25+i*.3)speech(p.vote,cx+(i-1)*span*.3,Math.max(B.top,H*.98-h*1.24+(i%2)*fs*.8),span*.32,fs*.8);});break;}
  case 'crowd':crowd(W,H);break;
  case 'booth':D.booth(g,W,H,t,{});break;
  case 'offer':{D.backdrop(g,W,H,t,'set-podium',{call:true});D.offerBoard(g,cx,H*.5,Math.min(span*.94,H*1.9),st.label,money(st.offer),t,clamp((lt-.5)*3,0,1));break;}
  case 'decision':{D.backdrop(g,W,H,t,'set-podium',{call:true});const ow=Math.min(span*.72,H*.75),oh=D.offerBoard(g,cx,B.top+ow*.17,ow,st.label,money(st.offer),t,1),y0=B.top+oh+4,size=Math.min(span*.86,(H-y0)*.98);btn=D.button(g,cx,y0+(H-y0)/2,size,st.lid,t,st.press);
   if(decWait){const a=.75+.25*Math.sin(t*5),z=clamp(size*.075,13,24);/* on the glass itself */D.txt(g,'NO DEAL',cx,btn.no.y+size*.245,Math.max(z,size*.105),`rgba(255,255,255,${a})`,{stroke:'#10134a',max:size*.5});D.txt(g,'CLOSE THE LID',cx,btn.no.y+size*.35,Math.max(9,size*.045),`rgba(205,220,255,${a})`,{stroke:'#10134a',max:size*.46});D.txt(g,'DEAL',cx,btn.deal.y+size*.2,z*1.3,'#fff',{stroke:'#5a0006'});}break;}
  case 'own':{D.backdrop(g,W,H,t,'set-podium');const w=Math.min(span*.7,H*.9);if(st.reveal)D.caseOpen(g,cx,H*.62,w,st.reveal.v,st.reveal.k);else D.caseClosed(g,cx,H*.55,w,st.own);break;}
  case 'two':{D.backdrop(g,W,H,t,'set-podium');const low=H<420,w=Math.min(span*.42,H*(low?.54:.62)),y=H*(low?.42:.55);/* a short screen: the buttons reach up into the picture */[[st.own,c.short.toUpperCase()+'\'S CASE'],[st.two,'THE LAST CASE']].forEach(([n,l],i)=>{const x=cx+(i?1:-1)*span*.24;D.caseClosed(g,x,y,w,n);D.txt(g,l,x,y+w*.54,clamp(w*.12,12,40),'#ffd76a',{max:span*.46,stroke:'#05051a'});});break;}
  case 'win':{D.backdrop(g,W,H,t,'set-podium');const h=Math.min(H*.84,span*.98),fy=H*.99;st.bench.forEach((p,i)=>D.person(g,s,p,cx+[-.38,.4,-.19][i]*span,fy-h*.03,h*.86,{t,pose:st.mood==='win'?(i%2?'cheer':'clap'):'clap',mood:st.mood}));D.person(g,s,c,cx-span*.02,fy-h*.01,h,{t});/* the host in front: a raised arm must not hide his face */D.host(g,cx+span*.21,fy,h*.97,st.mood==='win'?'clap':'talk',t,st.talk);
   if(st.mood==='win')for(let i=0;i<70;i++){const x=(i*97.3%1)*W+((i*53)%W),yy=((i*71)%H+t*(60+i%5*22))%H;g.save();g.translate(x%W,yy);g.rotate(t*3+i);g.fillStyle=['#ffd76a','#fff','#3a8aff','#ff5a7a'][i%4];g.fillRect(-4,-2,8,4);g.restore();}break;}}
  // the bubble: over their head, or beside it when the screen is wide (never on the face)
  if(st.shout){if(sideTalk(B)){const h=Math.min(H*1.35,span*1.7);speech(st.shout.text,0,H*.24,span/2-h*.2-8,fs,cx-h*.2);}else st.shoutH=speech(st.shout.text,cx+(st.shout.x-.5)*span,B.top,span*.8,fs);}
  if(st.lt){const w=Math.min(span*.76,460),h=clamp(H*.12,38,62),x=B.x0+10,y=H-h-10;g.save();g.fillStyle='rgba(10,14,60,.92)';g.fillRect(x,y,w,h);g.fillStyle='#ffcf6a';g.fillRect(x,y,5,h);D.txt(g,st.lt[0],x+15,y+h*.36,h*.42,'#fff',{align:'left',max:w*.9});D.txt(g,st.lt[1],x+15,y+h*.76,h*.25,'#ffe3a0',{align:'left',w:700,max:w*.9});g.restore();}
  if(st.banner){const b=st.banner,a=clamp((time-b.t)*5,0,1)*clamp((b.until-time)*4,0,1);if(a>0){const z=clamp(Math.min(W*.075,H*.12),20,54);g.save();g.globalAlpha=a;g.fillStyle='rgba(4,5,26,.86)';g.fillRect(0,H*.8-z*.8,W,z*1.6);D.txt(g,b.text,cx,H*.8,z,b.col,{max:span*.94});g.restore();}}}
 s.frame((dt,t)=>{if(!s.alive)return;time=t;const W=s.W,H=s.H;st.lid+=(st.lidTo-st.lid)*Math.min(1,dt*13);if(st.reveal&&st.reveal.k<1)st.reveal.k=Math.min(1,st.reveal.k+dt*3.4*Math.min(3,FAST()));
  g.save();try{if(st.shot==='ad'&&adDraw)adDraw(g,W,H,t);else{const B=boxes();g.fillStyle='#04040e';g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(0,0,W,B.sh);g.clip();stage(B);g.restore();if(B.cols)D.board(g,B.cols,VALUES,st.left,st.flash,t);}}catch(err){console.error(err);}g.restore();});
 // ================= THE SHOW =================
 const gone=()=>!s.alive,poses=(l,pose,mood='normal')=>l.forEach(p=>{p.pose=pose;p.mood=mood;});
 const fillIn=(t,n)=>t.replace('{n}',n).replace('{name}',n?MODELS[n-1]:'');
 const remaining=()=>Array.from({length:26},(_,i)=>i+1).filter(n=>!st.gone.has(n)&&n!==st.own);
 async function choose(c,label,auto=false,not=[]){st.label=label;st.sel=0;cut('stairs',{hot:0,reveal:null});if(c.human&&!auto&&!AUTO()){snd.skip();caption(`<b>${label}</b>`);readyAt=time+.35;return new Promise(res=>{pickWait=res;});}await nap(auto?160:quick?260:650);return pick(remaining().filter(n=>!not.includes(n)));}
 // one case: she opens it, the amount goes dark on the board, everybody reacts
 async function openCase(c,n,{fast=false,mute=false}={}){const v=st.at[n],good=v<1000,awful=v>=100000,name=MODELS[n-1];st.hot=n;
  if(fast){caption(`<b>${e(c.short)}:</b> ${e(fillIn(pick(CON.pick),n))}`);await nap(mute?120:650);}
  else{c.pose='point';c.mood='normal';cut('con');const line=fillIn(pick(CON.pick),n);shout(line);caption(`<b>${e(c.short)}:</b> ${e(line)}`);await nap(readMs(line));if(gone())return;cut('model',{hot:n,lt:[name,'Case '+n]});await say('open');if(gone())return;await nap(v>=200000||st.left.length<9?1200:500);}
  if(gone())return;fx.latch();await nap(fast?(mute?60:200):520);if(gone())return;st.reveal={n,v,k:0,good};await nap(fast?(mute?240:520):750);if(gone())return;
  st.left=st.left.filter(x=>x!==v);st.flash={vs:[v],t0:time,until:time+1.1};fx.dark();caption(`Case <b>${n}</b>: <b>${money(v)}</b>`);
  if(v===1000000)fx.million();else if(awful)fx.bad();else if(good)fx.good();if(!mute)snd.crowd(awful?'aww':good?'cheer':'applause',.4);
  if(fast)await nap(mute?200:1000);else await hearOut(awful?2600:2000,awful?4200:3200);st.gone.add(n);if(gone())return;
  if(!fast){const m=awful?'sad':good?'win':'normal';st.mood=m;const roll=R();
   if(awful||good){if(roll<.55){c.pose=awful?'sad':'cheer';c.mood=m;cut('con');const w=pick(awful?CON.high:CON.low);shout(w);caption(`<b>${e(c.short)}:</b> ${e(w)}`);}else if(roll<.8){poses(st.bench,awful?'nervous':'cheer',m);caption('');cut('bench',{votes:false});}else{caption('');cut('crowd');}await nap(st.shot==='con'?2300:st.shot==='bench'?2900:3300);if(gone())return;}
   if(v===1000000){cut('host',{hp:'wince'});await say('million');}else if(R()<.42||awful){cut('host',{hp:awful?'wince':good?'laugh':'talk'});await say(awful?pick(['high-1','high-2','high-3']):good?'low':pick(['mid-1','mid-2']));}
   c.pose='stand';c.mood='normal';poses(st.bench,'stand');}
  st.reveal=null;st.hot=0;}
 async function commercial(){st.board=false;cut('center',{call:true,hp:'arms'});await say('break');if(gone())return;snd.musicOff(.3);fx.heartOff();caption('');cut('title');snd.cue('bumper',{vol:.6});snd.crowd('applause',.4);await nap(2400);if(gone())return;
  const CM=require('src/engines/gameshow/commercials.js'),{CM_PROMOS}=require('src/data/commercials.js'),o={setDraw:f=>{cut('ad');adDraw=f;},wait:nap,alive:()=>s.alive};
  // a trailer, one of the goofy ads, or another show on the channel (any show's promo but our own)
  const k=R(),others=CM_PROMOS.filter(p=>p.id!=='promo-deal'),b=globalThis.__cmForce?CM.pickSpot({airs:'deal',rand:R}):null;
  if(b?.spot)await CM.playSpot(b.spot,o);else if(k<.4)await CM.playSpot(pick(others),o);else if(k<.7)await CM.playSpot(CM.pickSpot({airs:'deal',rand:R,adOK:false}).spot,o);else await CM.playTpirAd(CM.nextTpirAd(R),o);
  adDraw=null;if(gone())return;cut('title');snd.cue('bumper',{vol:.6});await nap(2400);if(gone())return;cut('host',{hp:'talk',call:true});await say('back');snd.bed('call',.4);}
 // the phone, the booth, the offer
 async function theCall(c,r,before,{fast=false}={}){const sw=RU.swing(before,st.left);st.offer=RU.offerFor(st.left,r,rnd);st.round=r;st.lid=st.lidTo=0;st.press=0;st.label=st.hypo?'THE OFFER WOULD HAVE BEEN':"THE BANKER'S OFFER";
  if(st.hypo){cut('offer',{board:false});fx.offer();caption(`The offer would have been <b>${money(st.offer)}</b>`);await nap(1300);return;}
  st.board=false;fx.lights();snd.bed('call',.4);c.pose='nervous';cut('center',{call:true,hp:'talk'});fx.ring();
  if(!fast){if(r===0&&!st.met){st.met=true;cut('booth');await say('banker-2');if(gone())return;cut('center',{call:true,hp:'talk'});fx.ring();}await say('ring');if(gone())return;await nap(900);cut('host',{call:true,hp:'phone'});await say('hello');if(gone())return;await nap(500);await say('mm-hm');if(gone())return;cut('booth');caption('');await nap(2600);if(gone())return;cut('host',{call:true,hp:'phone'});await say('mm-hm');if(gone())return;await nap(300);if(gone())return;
   cut('center',{call:true,hp:'hangup'});await say(r>=6?'bank-late':sw==='good'?pick(['bank-good','bank-good-2','bank-spite']):sw==='bad'?pick(['bank-bad','bank-bad-2']):pick(['bank-even','bank-even-2']));if(gone())return;if(R()<.4){await say('think-happens');if(gone())return;}await say('offer');}
  else{await nap(700);cut('booth');await nap(700);}
  if(gone())return;const avg=st.left.reduce((a,b)=>a+b,0)/st.left.length,big=st.offer>=100000||st.offer>=avg*.85;cut('offer');await nap(450);big?fx.offer():fx['offer-low']();snd.crowd(big?'cheer':'aww',.4);const c1=`<b>The Banker offers ${money(st.offer)}</b>`;caption(c1);await nap(fast?1300:2400);if(gone())return;
  if(!fast){await say(!st.prev?'offer-first':big&&R()<.5?'offer-great':st.offer>st.prev?'offer-up':'offer-down');caption(c1);}st.prev=st.offer;}
 async function decide(c,r,{fast=false,breakNow=false}={}){
  if(breakNow){await commercial();if(gone())return 0;}
  if(!fast){cut('center',{call:true,hp:'arms'});c.pose='think';c.mood='think';if(r%3===1){await say('decision');if(gone())return 0;}await say('deal-q');if(gone())return 0;
   st.bench.forEach(p=>{p.vote=RU.advice(st.left,st.offer,r,p.nerve)+'!';p.pose=p.vote==='DEAL!'?'cheer':'nodeal';});if(r%2===0||r>4){await say('ask-them');if(gone())return 0;}cut('bench',{call:true,votes:true});snd.crowd('shout',.5);caption(st.bench.map(p=>`<b>${e(p.short)}:</b> ${p.vote}`).join('  '));await nap(4200);if(gone())return 0;}
  fx.heart(clamp(62+r*6+(st.offer>100000?14:0),60,130));st.lid=st.lidTo=0;st.press=0;btn=null;
  let v;if(c.human&&!AUTO()){cut('decision',{board:true});caption(`<b>${money(st.offer)}</b> · ${st.left.length} amounts left · Deal, or no deal?`);readyAt=time+.7;
   // Speed Deal: 20 seconds, and running out is NO DEAL
   let tick=null,sec=20;const show=()=>caption(`<b>${money(st.offer)}</b> · Deal, or no deal? <b>0:${String(sec).padStart(2,'0')}</b>`);if(quick){show();tick=setInterval(()=>{if(gone())return clearInterval(tick);if(s.paused)return;if(--sec<=0){clearInterval(tick);const f=decWait;decWait=null;f?.(0);}else show();},1000);}
   v=await new Promise(res=>{decWait=res;});clearInterval(tick);}
  else{cut('decision',{board:true});caption(`${e(c.short)} is thinking about <b>${money(st.offer)}</b>...`);await nap(1300);v=RU.wouldDeal(st.left,st.offer,r,c.nerve)?1:0;}
  if(gone())return 0;fx.heartOff();vibrate(v?[40,40,120]:25);
  if(v){st.press=1;fx.button();}else{st.lidTo=1;fx.lid();}await nap(650);if(gone())return v;const w=pick(v?CON.yes:CON.no);caption(`<b>${e(c.short)}:</b> ${e(w)}`);
  if(v){c.pose='press';c.mood='happy';snd.cue('deal',{vol:.65});snd.crowd('cheer',.55);banner('DEAL · '+money(st.offer),'#7dff8a',3.2);await nap(quick?1700:2900);}
  else{c.pose='nodeal';c.mood='mad';snd.cue('nodeal',{vol:.55});snd.crowd('cheer',.45);if(!fast){cut('con',{board:false});shout(w);await nap(readMs(w,2400));if(gone())return v;cut('host',{hp:'talk'});await say(pick(['no-deal','no-deal-2']));}else banner('NO DEAL','#ff7a7a',1.2);}
  c.pose='stand';c.mood='normal';st.call=false;return v;}
 // SPEED DEAL (the board game; the show did it on its 200th): pick all of the round's cases, then they open together
 async function speedRound(c,need){const picked=[];st.picked=new Set();
  for(let k=need;k>0;k--){const n=await choose(c,k===1?'PICK ONE MORE CASE':`SPEED DEAL · PICK ${k} CASES`,false,picked);if(gone())return;picked.push(n);st.picked.add(n);}
  caption(`<b>Open them!</b>`);await nap(450);if(gone())return;fx.latch();const vs=picked.map(n=>st.at[n]);st.reveal={many:new Map(picked.map(n=>[n,st.at[n]])),k:0};await nap(500);if(gone())return;
  st.left=st.left.filter(v=>!vs.includes(v));const top=Math.max(...vs);st.flash={vs,t0:time,until:time+1.1};fx.dark();top>=100000?fx.bad():fx.good();snd.crowd(top>=100000?'aww':'cheer',.4);caption(picked.map(n=>`<b>${money(st.at[n])}</b>`).join(' · '));await nap(1500);picked.forEach(n=>st.gone.add(n));st.reveal=null;st.picked=new Set();}
 async function rounds(c,from,{fast,auto=false,first=false}){
  for(let r=from;r<ROUNDS.length;r++){const before=st.left.slice(),need=ROUNDS[r];snd.bed(r>4?'bed-high':r>2?'bed-mid':'bed',.34);st.board=true;st.call=false;
   if(r>0&&!fast&&!auto){cut('host',{hp:'point'});await say('round-'+Math.min(r,5));if(gone())return false;if(st.left.includes(1000000)&&r>=3&&R()<.5){await say('still-in');if(gone())return false;}}
   if(quick){await speedRound(c,need);if(gone())return false;}else for(let k=need;k>0;k--){if(gone())return false;const n=await choose(c,k===1?(st.hypo?'':'PICK ONE MORE CASE'):`PICK ${k} CASES TO OPEN`,auto);if(gone())return false;
    await openCase(c,n,{fast:fast||auto,mute:auto});if(gone())return false;st.board=true;if(k===2&&!fast&&!auto){cut('host',{hp:'point'});await say(r===0?'one-more-long':'one-more');if(gone())return false;}}
   await theCall(c,r,before,{fast});if(gone())return false;if(st.hypo)continue;
   if(await decide(c,r,{fast,breakNow:first&&r===3})){c.deal=true;c.won=st.offer;return r+1;}if(gone())return false;}
  return true;}
 async function reveal(c,n){const v=st.at[n];st.reveal=null;st.board=false;snd.bed('final',.4);fx.heart(100);cut('own');await nap(2300);if(gone())return v;fx.heartOff();snd.musicOff(.1);fx.latch();st.reveal={n,v,k:0,good:true};caption(`Case <b>${n}</b>: <b>${money(v)}</b>`);await nap(3000);return v;}
 // ---- one contestant's whole game
 async function playFor(c,idx){const fast=quick||!c.human,first=idx===0&&!quick;
  const other=P.find(p=>p!==c);st.c=c;const FAM=require('src/data/family.js').familyOf(c.id,3,{rand:rnd,prefer:new Set(facePool()),fill:()=>guest().id});while(FAM.length<3)FAM.push({id:guest().id,rel:'friend'});
  // their three supporters = their family (src/data/family.js), the closest one in the middle; the other player when that's who it is
  st.bench=[FAM[1],FAM[0],FAM[2]].map(f=>{const GS=require('src/engines/gameshow/guests.js'),me=other&&other.id===f.id,fn=require('src/data/family.js').famName(f.id,f.rel),name=me?other.name.replace(/\s*\(CPU\)$/,''):fn.name;return {who:me?{p:other.i}:{id:f.id},id:f.id,rel:f.rel,name,say:me?name:fn.say,short:me?other.short:GS.shortName(name),body:me?other.body:HOUSE.contestantBody(f.id,usedBodies),nerve:.15+rnd()*.8,pose:'stand',mood:'normal'};});
  void DS.ready(st.bench.map(p=>'body-'+p.body),4000);void HOUSE.warmFaces(st.bench.map(p=>p.id));Object.assign(st,{gone:new Set(),left:VALUES.slice(),own:0,at:RU.dealCases(rnd),board:false,hot:0,reveal:null,call:false,hypo:false,turbo:1,two:null,podium:false,votes:false,prev:0});if(!c.human)skipButton();
  c.pose='wave';c.mood='win';
  // the host brings them out of the audience, like the show; the name comes up on the screen while he says it
  cut('host',{hp:'point',call:false,board:false});await say('come-out');if(gone())return;snd.cue('entrance',{vol:.5});snd.crowd('applause',.5);cut('crowd',{mood:'win'});banner(c.name.toUpperCase(),'#ffd76a',fast?2:4.4);caption(`<b>Announcer:</b> ${e(c.name)}!`);await snd.name(c.name);await nap(fast?900:4200);if(gone())return;
  cut('center',{hp:'clap',walk:1,lt:[c.name,c.human?`Contestant ${idx+1}`:'The computer\'s turn']});await nap(fast?1300:3000);if(gone())return;
  if(!fast){cut('center',{hp:'fist',walk:0});await say('fist');if(gone())return;const m=1+Math.floor(R()*3);await say('meet-'+m);if(gone())return;cut('con');c.pose='cheer';const q=m===3?pick(CON.want):quoteOf(c.id,R)||pick(CON.want);shout(q);caption(`<b>${e(c.short)}:</b> ${e(q)}`);await nap(readMs(q,2600));if(gone())return;cut('host',{hp:'laugh'});await say('react-'+(1+Math.floor(R()*3)));if(gone())return;
   await say('supporters');if(gone())return;snd.crowd('applause',.4);// one by one, the closest first: name plate, who they are to the contestant, a wave; then all three together
   for(const [k,i] of [1,0,2].entries()){const p=st.bench[i];poses(st.bench,'stand','normal');p.pose='wave';p.mood='win';if(k)st.lit=i;else cut('bench',{tags:true,lit:i});caption(`<b>${e(c.short)}:</b> ${k===0?'This is':k===1?'That’s':'And'} my ${e(p.rel)}${p.name.toLowerCase()===p.rel?'':', '+e(p.name)}!`);await snd.name(p.say);await nap(2500);if(gone())return;}
   st.lit=-1;poses(st.bench,'cheer','win');snd.crowd('cheer',.4);await nap(4000);poses(st.bench,'stand','normal');st.tags=false;if(gone())return;cut('center',{hp:'talk',walk:0});await say('chance');if(gone())return;await say('ready-to-play');if(gone())return;}
  // the case that stays
  snd.bed('stairs',.34);cut('host',{hp:'point'});await say(fast?'pick-own-2':'pick-own');if(gone())return;const own=await choose(c,'PICK YOUR CASE');if(gone())return;st.hot=own;const l=fillIn(pick(CON.own),own);fx.pick();snd.cue('picked',{vol:.45});caption('');await nap(fast?200:900);if(gone())return;c.pose='point';if(!quick)cut('con');shout(l);caption(`<b>${e(c.short)}:</b> ${e(l)}`);await nap(quick?900:fast?1500:readMs(l,2900));c.pose='stand';if(gone())return;
  cut('model',{hot:own,lt:[MODELS[own-1],'Case '+own]});st.carry=true;caption(`${e(MODELS[own-1])} brings case <b>${own}</b> down.`);await nap(fast?900:2800);st.carry=false;if(gone())return;st.own=c.own=own;st.hot=0;cut('center',{hp:'talk',walk:0});if(!fast)await say('own-1');if(gone())return;if(!fast)await say('own-2');if(gone())return;st.board=true;fx.board();cut('host',{hp:'point'});await say('round-0');if(gone())return;
  const res=await rounds(c,0,{fast,first});if(gone())return;
  if(c.deal){// the play-out: what would have happened
   st.board=false;cut('win',{mood:'win'});c.pose='cheer';c.mood='win';caption(`<b>${e(c.short)}</b> takes home <b>${money(c.won)}</b>!`);await nap(quick?1800:3400);if(gone())return;const t0=st.turbo;
   if(!quick){st.hypo=true;cut('host',{hp:'talk'});await say('proveout');if(gone())return;if(res<ROUNDS.length)await rounds(c,res,{fast:true,auto:true});if(gone())return;st.hypo=false;}
   st.turbo=t0;cut('host',{hp:'point'});await say('your-case');if(gone())return;c.had=await reveal(c,own);if(gone())return;const good=c.won>=c.had;good?fx.good():fx.bad();snd.crowd(good?'cheer':'aww',.5);banner(good?'GREAT DEAL!':'IT WAS IN THERE!',good?'#7dff8a':'#ff7a7a');cut('host',{hp:good?'clap':'wince',reveal:null});await say(good?'good-deal':'bad-deal');}
  else{// all the way: the last two cases
   const last=remaining()[0];st.two=last;st.board=true;cut('two');snd.bed('final',.4);await say('two-left');if(gone())return;let swap=0;
   await say('swap');if(gone())return;if(c.human&&!AUTO()){cut('two');swap=await buttons([[`KEEP CASE ${own}`,0,'gold'],[`SWAP FOR ${last}`,1]]);}else{await nap(900);swap=R()<.35?1:0;}if(gone())return;await say(swap?'swapped':'kept');if(gone())return;
   if(swap){st.own=c.own=last;st.two=own;}c.won=c.had=await reveal(c,st.own);if(gone())return;const big=c.won>=100000;
   if(c.won===1000000)snd.cue('win',{vol:.8});else if(big)snd.cue('win',{vol:.6});snd.crowd(big?'cheer':'aww',.6);cut('host',{hp:big?'clap':'wince',reveal:null});await say(c.won===1000000?'won-million':big?'won-big':'won-small');}
  if(gone())return;const nice=c.won>=10000;c.pose=nice?'cheer':'wave';c.mood=nice?'win':'sad';if(snd.musicName!=='win')snd.cue(nice?'win':'theme',{vol:nice?.6:.4});cut('win',{mood:nice?'win':'sad',board:false,reveal:null,lt:[c.name,'wins '+money(c.won)]});caption(`<b>${e(c.name)}</b> goes home with <b>${money(c.won)}</b>`);await nap(fast?2200:5200);bar.innerHTML='';st.turbo=1;}
 s.debug={st,P,rules:RU,get waiting(){return pickWait?'pick':decWait?'decide':asking?'ask':'';},get hits(){return hits;},get lastPick(){return lastPick;},caseAt:(x,y)=>D.caseAt(hits,x,y)?.n||0,get btn(){return btn;},get ready(){return time>=readyAt;},skip(){hurry=true;},cut:(n,o={})=>cut(n,{...o,force:true}),hold(v=true){held=v;},draw:D};
 const W0=require('src/data/wmSprites.js');void W0.ready(['set-audience','set-audience-tall','set-audience-fold'],3000);void HOUSE.readyCrowd(crowdIds);const faces=HOUSE.warmFaces([...P.map(c=>c.id),...crowdIds.map(c=>c.id)],5000);
 await DS.ready([...DS.SLOT_NAMES.filter(n=>DS.tierOf(n)<3&&!n.startsWith('body-')),...P.map(c=>'body-'+c.body)],6000);await faces;if(gone())return;
 // ---- the open
 cut('title');snd.cue('theme',{vol:.7,loop:true});snd.crowd('applause',.4);await nap(900);await say('ann-open');if(gone())return;
 if(!quick){cut('crowd',{mood:'win'});snd.crowd('cheer',.5);await nap(6400);if(gone())return;cut('wide');snd.crowd('applause',.5);await nap(3200);await say('welcome');if(gone())return;cut('host',{hp:'talk'});await say('ready');if(gone())return;await say('gorgeous');if(gone())return;
  cut('host',{hp:'point'});await say('ladies');if(gone())return;snd.bed('stairs',.4);st.entering=true;cut('stairs');caption('');await nap(4600);st.entering=false;if(gone())return;cut('host',{hp:'laugh'});await say('hi-models');if(gone())return;cut('stairs',{wave:true});await say('hi-howie');st.wave=false;if(gone())return;cut('host',{hp:'laugh'});await say('love-that');if(gone())return;
  cut('stairs');await say('rules-1');if(gone())return;st.board=true;fx.board();cut('stairs');await say('rules-2');if(gone())return;snd.crowd('cheer',.5);await nap(1800);if(gone())return;st.board=false;cut('booth');await say('banker');if(gone())return;}
 for(const [i,c] of P.entries()){await playFor(c,i);if(gone())return;}
 cut('crowd',{mood:'win'});snd.crowd('applause',.5);caption('');await nap(quick?1300:4200);if(gone())return;cut('wide');await say('bye');if(gone())return;
 s.finish(s.players.map((_,i)=>Math.round(P[i]?.won||0)),P.map(c=>`${c.short} ${c.deal?'made a deal for':'went all the way for'} ${money(c.won)}${c.deal?` (case ${c.own} had ${money(c.had)})`:''}`).join(' · ')+'.');}
Object.assign(exports,{dealOrNoDeal});
