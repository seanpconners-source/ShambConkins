// WHEEL OF FORTUNE (id wheel-of-fortune, launched from the Game Show Channel; owner, Dec 21: "Pat Sajak and Vanna White, the
// contestants, the themes they do, the same prizes and all of it... look exactly like the real show"), the early 2000s show:
// the open (Charlie's "Wheel... of... Fortune!", Pat and Vanna walk out), meet the three players (our players + characters as
// guests, faces on the show's own contestant bodies (wofSprites body-N; the Price Is Right bodies until they're in)), toss-ups ($1,000 / $1,000 / $2,000: letters pop up one by one, buzz
// in and solve), rounds on the big wheel (spin = flick the wheel, call a consonant, buy a vowel for $250, solve; BANKRUPT, LOSE A
// TURN, FREE SPIN, WILD CARD, the PRIZE trip, the house minimum), Vanna turning the letters, a commercial break, the bell and
// the speed-up round (Pat spins, consonants + $1,000, vowels free, three seconds to solve), then the Bonus Round for the
// champion (RSTLNE, three consonants and a vowel (+1 with the wild card), ten seconds, the envelope). Highest total wins.
// Pat = free fish.audio lines (src/data/patVoice.js), the shots draw GPT's pictures when they're in (src/data/wofSprites.js),
// else drawn stand-ins. Rules: src/engines/wof/rules.js. Not online (it lives in the guide).
const {store}=require('src/state.js');
const {shuffle,escapeHTML:e}=require('src/utils.js');
const {holdMusic,releaseMusic,vibrate}=require('src/audio.js');
const {isCpu,cpuSkill}=require('src/engines/cpuKit.js');
const {fullBleed}=require('src/engines/fullBleed.js');
const {createShowSound}=require('src/engines/gameshow/showSound.js');
const {guestDeck}=require('src/engines/gameshow/guests.js');
const {quoteOf}=require('src/data/characterQuotes.js');
const {PAT_LINES}=require('src/data/patVoice.js');
const {WOF_PUZZLES,WOF_BONUS}=require('src/data/wofPuzzles.js');
const RU=require('src/engines/wof/rules.js');
const WS=require('src/data/wofSprites.js');
const PEOPLE=require('src/engines/tpir/people.js');

const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),money=n=>'$'+Math.round(n).toLocaleString('en-US');
const SEAT=[{name:'red',col:'#d8262f',dark:'#7d0e14'},{name:'yellow',col:'#f2c230',dark:'#8a6408'},{name:'blue',col:'#1f6fd6',dark:'#0b3477'}];
const HOMES=['Burbank, California','Columbus, Ohio','Tampa, Florida','Scranton, Pennsylvania','Boise, Idaho','Tulsa, Oklahoma','Albany, New York','Reno, Nevada','Duluth, Minnesota','Mobile, Alabama','Tucson, Arizona','Akron, Ohio'];
const WEDGE_COL=['#e8452c','#f6c234','#2f9fe0','#8a4fd8','#f28a1c','#e94d9b','#38b85c','#f3efe4','#4fc3c9','#d43c6a','#f6d84a','#5a7be8'];
const PRIZE={name:'A TRIP TO MAUI',v:6420};

const CSS=`.wof-ui{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 max(8px,var(--sa-r)) calc(38px + env(safe-area-inset-bottom)) max(8px,var(--sa-l));pointer-events:none;font-family:"SC Nunito",system-ui,sans-serif}
 .wof-ui>*{pointer-events:auto}
 .wof-cap{max-width:min(94vw,720px);padding:6px 12px;border-radius:10px;background:#0b0630d9;border:1px solid #ffffff2a;color:#fff;font:700 clamp(13px,3.6vmin,17px)/1.3 "SC Nunito",sans-serif;text-align:center}
 .wof-cap:empty{display:none}.wof-cap b{color:#ffd54a}
 .wof-bar{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
 .wof-ui button.wof-btn{margin:0;min-height:44px;padding:6px 16px;border-radius:12px;border:2px solid #fff6;background:linear-gradient(#3c2fb8,#1c1270);color:#fff;font:900 clamp(13px,3.6vmin,17px)/1 "SC Nunito",sans-serif;letter-spacing:.04em;box-shadow:0 3px 0 #0008}
 .wof-ui button.wof-btn.gold{background:linear-gradient(#ffe27a,#d79b12);color:#2a1600;border-color:#fff8}
 .wof-ui button.wof-btn.red{background:linear-gradient(#ff5a5a,#b0141e)}
 .wof-ui button.wof-btn.yellow{background:linear-gradient(#ffe36a,#c99400);color:#2a1600}
 .wof-ui button.wof-btn.blue{background:linear-gradient(#5aa8ff,#1446a8)}
 .wof-ui button.wof-btn:disabled{opacity:.35}
 .wof-keys{display:grid;grid-template-columns:repeat(var(--n,9),minmax(0,1fr));gap:4px;width:min(96vw,560px)}
 .wof-ui button.wof-key{margin:0;min-height:38px;min-width:0;padding:0;border-radius:7px;border:1px solid #fff5;background:#f3f1ea;color:#16124a;font:900 clamp(15px,4.4vmin,20px)/1 "SC Nunito",sans-serif;box-shadow:0 2px 0 #0006}
 .wof-ui button.wof-key:disabled{background:#6b6790;color:#3d3a5c;box-shadow:none}
 .wof-ui button.wof-key.wide{grid-column:span 2;background:#ffd54a}
 .wof-timer{width:min(80vw,420px);height:8px;border-radius:4px;background:#ffffff26;overflow:hidden}.wof-timer i{display:block;height:100%;background:#ffd54a;transform-origin:left}
 .wof-hint{color:#ffd54a;font:800 13px/1.2 "SC Nunito",sans-serif;text-shadow:0 1px 3px #000}`;

async function wheelOfFortune(s){
 const [,g]=s.canvas(720,780,{fill:true}),fb=fullBleed(s,{bg:'#0c0530'});
 const cpu=isCpu(s),board=s.origin==='board';if(cpu)s.hotseat=true;
 const R=Math.random,snd=createShowSound('wof',PAT_LINES,R);
 const FAST=globalThis.__wofFast||1,AUTO=()=>!!globalThis.__wofAuto;
 const css=document.createElement('style');css.textContent=CSS;document.head.append(css);
 s.body.style.position='relative';const ui=document.createElement('div');ui.className='wof-ui';s.body.append(ui);
 const cap=document.createElement('div');cap.className='wof-cap';const hint=document.createElement('div');hint.className='wof-hint';const panel=document.createElement('div');panel.style.cssText='display:flex;flex-direction:column;align-items:center;gap:6px';
 ui.append(cap,hint,panel);
 holdMusic(6*3600);s.cleanup(()=>{css.remove();ui.remove();snd.stop();releaseMusic();});
 // ---- the three contestants: the players first (red, yellow), studio guests fill the rest
 const deck=guestDeck(s.seed,s.players.map(p=>p.character),'wof-guests');
 const C=s.players.slice(0,3).map((p,i)=>({i,player:i,who:{p:i},name:p.name,short:p.name,human:!(cpu&&i===1),skill:cpu&&i===1?.35+.55*cpuSkill(s):.6,body:i%4,round:0,bank:0,wild:false,free:0,prize:null,home:''}));
 while(C.length<3){const d=deck()||{id:s.players[0].character,name:'Guest',short:'Guest'};C.push({i:C.length,player:-1,who:{id:d.id},id:d.id,name:d.name,short:d.short,human:false,skill:.3+s.random()*.35,body:C.length%4,round:0,bank:0,wild:false,free:0,prize:null,home:HOMES[Math.floor(s.random()*HOMES.length)]});}
 const humans=()=>C.filter(c=>c.human);
 // puzzles: seeded, no repeats in a game
 const puzzles=shuffle(WOF_PUZZLES.slice(),s.random),bonusP=shuffle(WOF_BONUS.slice(),s.random);let pk=0;
 const nextPuzzle=(maxLen=99)=>{for(let k=0;k<puzzles.length;k++){const p=puzzles[(pk+k)%puzzles.length];if(p[1].replace(/[^A-Z]/g,'').length<=maxLen){pk=(pk+k+1)%puzzles.length;return {cat:p[0],text:p[1]};}}return {cat:puzzles[0][0],text:puzzles[0][1]};};
 // ---- state the shots draw
 const st={tossNo:0,shot:'logo',t0:0,cat:'',lay:null,text:'',called:new Set(),lit:new Set(),turned:new Set(),cur:-1,fill:null,vanna:{x:.9,to:.9,pose:'stand'},lt:null,banner:null,
  wheel:RU.wheelFor(0),wo:{},angle:0,spin:null,pointer:-1,round:0,tossup:false,bonus:false,env:null,speed:false};
 let time=0,hurry=false,adDraw=null;
 let held=false;const cut=(shot,o={})=>{if(held&&!o.force)return;Object.assign(st,{lt:null,...o,shot,t0:time});};
 const nap=ms=>new Promise(res=>{const end=performance.now()+ms/FAST;const f=()=>{if(!s.alive)return res(false);if(s.paused){setTimeout(f,80);return;}if(hurry||performance.now()>=end){hurry=false;return res(true);}setTimeout(f,40);};f();});
 function caption(html){cap.innerHTML=html||'';}
 async function say(key,o={}){const p=snd.say(key,o);caption(`<b>${p.who==='ann'?'Announcer':'Pat'}:</b> ${e(o.text??p.text)}`);await Promise.race([p,new Promise(r=>{const f=()=>{if(!s.alive||hurry){hurry=false;snd.skip();return r();}setTimeout(f,40);};f();})]);if(FAST>1)snd.skip();}
 async function line(text,ms){const p=snd.line(text,ms?ms/FAST:undefined);caption(`<b>Pat:</b> ${e(text)}`);await Promise.race([p,new Promise(r=>{const f=()=>{if(!s.alive||hurry){hurry=false;snd.skip();return r();}setTimeout(f,40);};f();})]);}
 const busy=()=>!s.alive;
 g.canvas.addEventListener('pointerdown',ev=>{if(st.shot==='wheel'&&spinWait){spinDrag={x:ev.clientX,y:ev.clientY,t:performance.now(),pts:[]};return;}if(snd.talking)hurry=true;});
 // ---- the bottom panel: buttons / letter keys / a timer. ask() resolves with the value tapped (or null on time out)
 let askDone=null;
 function clearPanel(){panel.innerHTML='';hint.textContent='';if(askDone){const d=askDone;askDone=null;d(null);}}
 function ask({buttons=[],keys=null,timer=0,hintText=''}={}){clearPanel();hint.textContent=hintText;
  return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;askDone=null;panel.innerHTML='';hint.textContent='';res(v);};askDone=fin;
   if(keys){const wrap=document.createElement('div');wrap.className='wof-keys';wrap.style.setProperty('--n',keys.cols||9);
    for(const k of keys.list){const b=document.createElement('button');b.className='wof-key'+(k.length>1?' wide':'');b.textContent=k;b.disabled=keys.off?.has(k);b.onclick=()=>{vibrate(8);if(keys.onKey){keys.onKey(k);return;}fin(k);};wrap.append(b);}panel.append(wrap);}
   if(buttons.length){const bar=document.createElement('div');bar.className='wof-bar';for(const [label,val,off,cls] of buttons){const b=document.createElement('button');b.className='wof-btn '+(cls||'');b.textContent=label;b.disabled=!!off;b.onclick=()=>{vibrate(10);fin(val);};b.dataset.v=String(val);bar.append(b);}panel.append(bar);}
   if(timer){const tb=document.createElement('div');tb.className='wof-timer';const i=document.createElement('i');tb.append(i);panel.append(tb);const t0=performance.now();
    const f=()=>{if(done||!s.alive){if(!s.alive)fin(null);return;}const k=(performance.now()-t0)/1000*FAST/timer;i.style.transform=`scaleX(${Math.max(0,1-k)})`;if(k>=1){fin(null);return;}if(s.paused){}requestAnimationFrame(f);};f();}});}
 // ---- the free part of the screen above the panel
 function freeRect(W,H){const cr=g.canvas.getBoundingClientRect(),sy=H/(cr.height||H),r=ui.getBoundingClientRect();const top=Math.max(8,(fb.top||40)+4);
  const used=panel.childElementCount||cap.textContent?(cr.bottom-r.top+0)*sy:36*sy;let bot=H-Math.max(36,used-(ui.getBoundingClientRect().height-(panel.getBoundingClientRect().top-r.top)>0?0:0));
  // the panel sits at the bottom of the canvas: everything above its first visible child is ours
  const firstTop=[cap,hint,panel].filter(el=>el.offsetParent&&(el.textContent||el.childElementCount)).map(el=>el.getBoundingClientRect().top)[0];
  bot=firstTop?Math.min(H-30,(firstTop-cr.top)*sy-6):H-34;return {x0:0,y0:top,x1:W,y1:Math.max(top+H*.3,bot),W,H};}
 // ================= DRAWING =================
 const wheelCache={};
 function wedgeLabel(wd,i){const o=st.wo[i];return o||wd;}
 function wheelCanvas(){const key=st.round+':'+Object.keys(st.wo).join(',');if(wheelCache.key===key)return wheelCache.cv;
  const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),r=S/2,n=st.wheel.length,a=TAU/n;x.translate(r,r);
  for(let i=0;i<n;i++){const wd=wedgeLabel(st.wheel[i],i),c=-Math.PI/2+i*a;let fill=WEDGE_COL[i%WEDGE_COL.length],ink='#fff';
   if(wd.k==='BANKRUPT'){fill='#0b0b0b';ink='#fff';}else if(wd.k==='LOSE A TURN'){fill='#fbfbf5';ink='#111';}else if(wd.k==='FREE SPIN'){fill='#1f9a3c';}else if(wd.k==='WILD CARD'){fill='#5b1fa8';}else if(wd.k==='PRIZE'){fill='#ff4fa0';}else if(wd.v>=2500){fill='#c9a227';}
   if(['#f6c234','#f3efe4','#f6d84a','#fbfbf5'].includes(fill)&&wd.k!=='LOSE A TURN')ink='#1a1060';
   x.beginPath();x.moveTo(0,0);x.arc(0,0,r*.97,c-a/2,c+a/2);x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle='#d8c27a';x.lineWidth=5;x.stroke();
   x.save();x.rotate(c);x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';const lab=wd.k?wd.k:String(wd.v);
   // the real wheel stacks the characters along the wedge, reading from the rim in
   const chars=wd.k?lab.replace('LOSE A TURN','LOSE A TURN').split(' '):[...lab];
   if(wd.k){x.font=`900 ${r*.06}px "SC Nunito",sans-serif`;chars.forEach((w,k)=>{x.save();x.translate(r*(.84-k*.16),0);x.rotate(Math.PI/2);x.fillText(w,0,0);x.restore();});}
   else{x.font=`900 ${r*.085}px "SC Nunito",sans-serif`;const ch=['$',...chars];ch.forEach((cc,k)=>{x.save();x.translate(r*(.88-k*.1),0);x.rotate(Math.PI/2);x.fillText(cc,0,0);x.restore();});}
   x.restore();}
  // pegs and the hub
  for(let i=0;i<n;i++){const c=-Math.PI/2+i*a+a/2;x.fillStyle='#f4e3a1';x.beginPath();x.arc(Math.cos(c)*r*.94,Math.sin(c)*r*.94,r*.016,0,TAU);x.fill();}
  const rim=WS.picture('wheel-rim');if(rim)x.drawImage(rim,-r,-r,S,S);else{x.strokeStyle='#e8d27c';x.lineWidth=r*.03;x.beginPath();x.arc(0,0,r*.975,0,TAU);x.stroke();}
  const hub=WS.picture('wheel-hub');if(hub)x.drawImage(hub,-r*.3,-r*.3,r*.6,r*.6);else{const hg=x.createRadialGradient(0,-r*.05,r*.02,0,0,r*.28);hg.addColorStop(0,'#fff8d0');hg.addColorStop(.5,'#c8b26a');hg.addColorStop(1,'#5b4a1a');x.fillStyle=hg;x.beginPath();x.arc(0,0,r*.27,0,TAU);x.fill();
   x.fillStyle='#2a1a6a';x.font=`900 ${r*.06}px "SC Nunito",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('WHEEL OF',0,-r*.04);x.fillText('FORTUNE',0,r*.05);}
  wheelCache.key=key;wheelCache.cv=cv;return cv;}
 function studio(W,H,base){const bd=WS.backdrop(base,W,H);if(bd.im){const k=Math.max(W/bd.im.width,H/bd.im.height),w=bd.im.width*k,h=bd.im.height*k;g.drawImage(bd.im,(W-w)/2,(H-h)/2,w,h);return true;}
  const gr=g.createRadialGradient(W/2,H*.35,10,W/2,H*.45,Math.max(W,H)*.8);gr.addColorStop(0,'#3a2aa8');gr.addColorStop(.5,'#1c1170');gr.addColorStop(1,'#07031f');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.save();g.globalAlpha=.18;for(let i=0;i<7;i++){const x=W*(i+.5)/7+Math.sin(time*.4+i)*W*.03;const lg=g.createLinearGradient(x,0,x,H*.8);lg.addColorStop(0,i%2?'#ffd36a':'#9fb6ff');lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.beginPath();g.moveTo(x-8,0);g.lineTo(x+8,0);g.lineTo(x+W*.09,H*.8);g.lineTo(x-W*.09,H*.8);g.fill();}g.restore();
  // marquee bulbs along the top
  for(let i=0;i<24;i++){const on=(Math.floor(time*6)+i)%3===0;g.fillStyle=on?'#fff4b0':'#8a6a20';g.beginPath();g.arc(W*(i+.5)/24,Math.max(6,H*.012),Math.max(2,W*.006),0,TAU);g.fill();}return false;}
 function txt(str,x,y,size,col,{w=900,align='center',max=0,font='"SC Nunito",sans-serif',stroke=null}={}){g.save();g.font=`${w} ${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';
  if(max){const m=g.measureText(str).width;if(m>max){g.font=`${w} ${size*max/m}px ${font}`;}}if(stroke){g.lineWidth=size*.18;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(str,x,y);}g.fillStyle=col;g.fillText(str,x,y);g.restore();}
 function logo(cx,cy,w){const pic=WS.picture('logo');if(pic){const h=w*pic.height/pic.width;g.drawImage(pic,cx-w/2,cy-h/2,w,h);return;}
  g.save();g.translate(cx,cy);const r=w*.22;g.rotate(time*.15);const cv=wheelCanvas();g.drawImage(cv,-r,-r,r*2,r*2);g.restore();
  txt('WHEEL',cx,cy-w*.1,w*.16,'#ffd54a',{stroke:'#4a1a00'});txt('OF',cx,cy+w*.01,w*.08,'#fff',{stroke:'#4a1a00'});txt('FORTUNE',cx,cy+w*.12,w*.16,'#ffd54a',{stroke:'#4a1a00'});}
 // a drawn stand-in for Pat or Vanna (no faces drawn: the real ones are GPT's pictures)
 function standIn(who,x,fy,h,pose='stand'){const pic=WS.picture(`${who}-${pose}`)||WS.picture(`${who}-${who==='pat'?'talk':'stand'}`);
  if(pic){const k=h/(1250-30),w=pic.width*k;g.drawImage(pic,x-w/2,fy-1250*k,w,pic.height*k);return;}
  g.save();g.translate(x,fy);const u=h/100;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,0,u*16,u*3,0,0,TAU);g.fill();
  if(who==='pat'){g.fillStyle='#1d2236';g.fillRect(-u*7,-u*44,u*6,u*44);g.fillRect(u,-u*44,u*6,u*44);g.fillStyle='#232a44';g.beginPath();g.roundRect(-u*11,-u*80,u*22,u*40,u*5);g.fill();
   g.fillStyle='#f2f2f2';g.beginPath();g.moveTo(-u*3,-u*80);g.lineTo(u*3,-u*80);g.lineTo(0,-u*66);g.fill();g.fillStyle='#8a1a2a';g.fillRect(-u*1,-u*78,u*2,u*12);
   const arm=pose==='point'?-.9:pose==='welcome'?-.5:.15;g.strokeStyle='#232a44';g.lineWidth=u*5;g.lineCap='round';g.beginPath();g.moveTo(-u*9,-u*76);g.lineTo(-u*9-Math.cos(arm)*u*20,-u*76-Math.sin(-arm)*u*-20);g.stroke();
   g.beginPath();g.moveTo(u*9,-u*76);g.lineTo(u*14,-u*52);g.stroke();
   g.fillStyle='#e6b996';g.beginPath();g.ellipse(0,-u*89,u*7,u*9,0,0,TAU);g.fill();g.fillStyle='#5a3a22';g.beginPath();g.ellipse(0,-u*95,u*7.4,u*4.2,0,Math.PI,TAU);g.fill();}
  else{const sw=Math.sin(time*3)*u;g.fillStyle='#c9a0ff';g.beginPath();g.moveTo(-u*7,-u*72);g.lineTo(u*7,-u*72);g.lineTo(u*14+sw,0);g.lineTo(-u*14+sw,0);g.closePath();g.fill();
   g.fillStyle='#ffffff55';for(let i=0;i<14;i++){g.fillRect(-u*10+((i*37)%20)*u,-u*((i*23)%70),u,u);}
   g.fillStyle='#e9c3a2';const up=pose==='touch'||pose==='high';g.strokeStyle='#e9c3a2';g.lineWidth=u*3;g.lineCap='round';g.beginPath();g.moveTo(-u*6,-u*70);g.lineTo(up?-u*20:-u*10,up?-u*92:-u*48);g.stroke();g.beginPath();g.moveTo(u*6,-u*70);g.lineTo(u*9,-u*48);g.stroke();
   g.beginPath();g.ellipse(0,-u*80,u*5.5,u*7,0,0,TAU);g.fill();g.fillStyle='#f3d27a';g.beginPath();g.ellipse(0,-u*84,u*7,u*7,0,Math.PI*.9,TAU*1.05);g.fill();g.fillRect(-u*7,-u*84,u*3,u*14);g.fillRect(u*4,-u*84,u*3,u*14);}
  g.restore();}
 // ---- the board: 4 rows x 14 (corners out), tiles 3:4
 function boardGeom(F,maxW,maxH,ar=4/3){const cols=14,rows=4,gap=.08,tw=Math.min(maxW/(cols+(cols-1)*gap+.9),maxH/((rows+(rows-1)*gap)*ar+.9)),th=tw*ar;const w=tw*(cols+(cols-1)*gap),h=th*(rows+(rows-1)*gap);return {tw,th,gap:tw*gap,w,h};}
 function drawBoard(cx,cy,maxW,maxH,ar=4/3){const G=boardGeom(null,maxW,maxH,ar),x0=cx-G.w/2,y0=cy-G.h/2,pad=G.tw*.45;
  const frame=WS.picture('board-frame');
  if(frame){const S=WS.SLOTS['board-frame'],wn=S.win,k=G.w/ (wn[2]-0)*1;g.drawImage(frame,x0-wn[0]*G.w/wn[2],y0-wn[1]*G.h/wn[3],frame.width*G.w/wn[2],frame.height*G.h/wn[3]);}
  else{g.save();const fr=g.createLinearGradient(0,y0-pad,0,y0+G.h+pad);fr.addColorStop(0,'#fff1b0');fr.addColorStop(.5,'#c99a2a');fr.addColorStop(1,'#fff1b0');g.fillStyle=fr;g.beginPath();g.roundRect(x0-pad,y0-pad,G.w+pad*2,G.h+pad*2,pad*.6);g.fill();
   g.fillStyle='#0d0a3a';g.beginPath();g.roundRect(x0-pad*.55,y0-pad*.55,G.w+pad*1.1,G.h+pad*1.1,pad*.4);g.fill();
   const n=Math.round((G.w+G.h)*2/(G.tw*.9));for(let i=0;i<n;i++){const t=i/n,per=(G.w+G.h)*2+pad*8,d=t*per;let px,py;const W2=G.w+pad*1.6,H2=G.h+pad*1.6,ax=x0-pad*.8,ay=y0-pad*.8;
    if(d<W2){px=ax+d;py=ay;}else if(d<W2+H2){px=ax+W2;py=ay+d-W2;}else if(d<W2*2+H2){px=ax+W2-(d-W2-H2);py=ay+H2;}else{px=ax;py=ay+H2-(d-W2*2-H2);}
    const on=(Math.floor(time*8)+i)%4<2;g.fillStyle=on?'#fffbe0':'#b08020';g.beginPath();g.arc(px,py,pad*.13,0,TAU);g.fill();}g.restore();}
  const cells=st.lay?st.lay.cells:[],at=new Map(cells.map(c=>[c.r*16+c.c,c]));
  for(let r=0;r<4;r++)for(let c=0;c<14;c++){if((r===0||r===3)&&(c===0||c===13))continue;const x=x0+c*(G.tw+G.gap),y=y0+r*(G.th+G.gap),cell=at.get(r*16+c);
   let kind='empty',ch='';if(cell){const key=r*16+c;ch=cell.ch;if(!RU.isLetter(ch)||st.turned.has(key))kind='letter';else if(st.lit.has(key))kind='lit';else if(st.fill&&st.fill.has(key)){kind='fill';ch=st.fill.get(key);}else kind='blank';}
   const pic=WS.picture(kind==='empty'?'tile-empty':kind==='lit'?'tile-lit':'tile-blank');
   if(pic)g.drawImage(pic,x,y,G.tw,G.th);else{g.fillStyle=kind==='empty'?'#1d8a4b':kind==='lit'?'#2f7cf0':'#fbfaf4';g.fillRect(x,y,G.tw,G.th);
    if(kind==='empty'){g.fillStyle='#ffffff18';g.fillRect(x+G.tw*.1,y+G.th*.08,G.tw*.8,G.th*.06);}else{g.fillStyle='#00000018';g.fillRect(x,y+G.th*.9,G.tw,G.th*.1);}
    if(kind==='lit'){g.save();g.globalAlpha=.4+.3*Math.sin(time*10);g.fillStyle='#9fd0ff';g.fillRect(x,y,G.tw,G.th);g.restore();}}
   if(kind==='letter'||kind==='fill')txt(ch,x+G.tw/2,y+G.th*.54,Math.min(G.th*.72,G.tw*1.05),kind==='fill'?'#3a5bd8':'#111',{font:'"Helvetica Neue",Arial,sans-serif'});}
  // the category strip under the board
  if(st.cat){const cw=Math.min(G.w*.7,G.tw*10),ch=G.th*.62,cy2=y0+G.h+pad+ch*.65;const cp=WS.picture('category');
   if(cp)g.drawImage(cp,cx-cw/2,cy2-ch/2,cw,ch);else{g.fillStyle='#16107a';g.beginPath();g.roundRect(cx-cw/2,cy2-ch/2,cw,ch,ch*.2);g.fill();g.strokeStyle='#cfd6ff';g.lineWidth=2;g.stroke();}
   txt(st.cat,cx,cy2,Math.min(ch*.56,G.tw*.7),'#fff',{max:cw*.9});}
  return {x0,y0,G};}
 // tile -> screen x (for Vanna walking to it)
 let lastBoard=null;
 function scoreStrip(F){const n=3,h=clamp((F.y1-F.y0)*.13,34,62),w=Math.min((F.x1-F.x0)/n-8,240),y=F.y1-h;
  for(let i=0;i<n;i++){const c=C[i],x=(F.x0+F.x1)/2+(i-1)*(w+8)-w/2,on=st.cur===i;g.save();
   if(on){g.shadowColor='#fff6a0';g.shadowBlur=16+6*Math.sin(time*6);}g.fillStyle=SEAT[i].col;g.beginPath();g.roundRect(x,y,w,h,h*.18);g.fill();g.restore();
   g.fillStyle='#00000055';g.beginPath();g.roundRect(x+3,y+h*.42,w-6,h*.54,h*.14);g.fill();
   txt(c.short.toUpperCase(),x+w/2,y+h*.22,h*.26,i===1?'#2a1600':'#fff',{max:w*.9});txt(money(st.bonus?c.bank:c.round),x+w/2,y+h*.69,h*.38,'#fff',{max:w*.9,font:'"Helvetica Neue",Arial,sans-serif'});
   if(!st.bonus&&c.bank)txt('TOTAL '+money(c.bank),x+w/2,y-h*.18,h*.2,'#ffe9a0',{max:w});
   if(c.wild||c.free||c.prize){const tags=[c.wild?'WILD':'',c.free?'FREE SPIN':'',c.prize?'TRIP':''].filter(Boolean).join(' · ');txt(tags,x+w/2,y-h*(c.bank&&!st.bonus?.42:.18),h*.19,'#9ff0ff',{max:w});}}
  return y;}
 function lowerThird(F,name,sub){const w=Math.min((F.x1-F.x0)*.74,520),h=clamp((F.y1-F.y0)*.12,40,70),x=F.x0+12,y=F.y1-h-8;g.save();const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#3b1aa8');gr.addColorStop(1,'rgba(20,10,80,0)');g.fillStyle=gr;g.fillRect(x,y,w,h);g.fillStyle='#ffd54a';g.fillRect(x,y,4,h);
  txt(name,x+16,y+h*.36,h*.42,'#fff',{align:'left',max:w*.9});if(sub)txt(sub,x+16,y+h*.76,h*.24,'#e3d8ff',{align:'left',w:700,max:w*.9});g.restore();}
 // the three contestants behind their podiums
 function podiums(F,{focus=-1}={}){const W=F.x1-F.x0,Hh=F.y1-F.y0,wide=W>Hh*1.1;const ph=Math.min(Hh*.92,W*(wide?.34:.46)),fy=F.y1-Hh*.02;
  const xs=focus>=0?[.5]:[.2,.5,.8];const list=focus>=0?[focus]:[0,1,2];
  list.forEach((i,k)=>{const c=C[i],x=F.x0+W*xs[k],h=focus>=0?Math.min(Hh*1.25,W*.9):ph,pose=c.pose||'stand';
   PEOPLE.contestant(g,s,c.who,x,fy+(focus>=0?h*.28:0),h,{body:c.body,pose,mood:c.mood||'normal',t:time,dir:x<(F.x0+F.x1)/2?1:-1,art:{img:WS.picture('body-'+(1+c.body%4)),D:WS.bodyDef(1+c.body%4)},tag:c.short.toUpperCase()});
   const pw=h*.5,phh=h*.44,py=fy-h*.47+(focus>=0?h*.28:0);const pp=WS.picture('podium-'+SEAT[i].name);
   if(pp){const S=WS.SLOTS['podium-'+SEAT[i].name],k2=pw/S.w,wn0=S.win;{const wx=x-pw/2+(wn0[0]-6)*k2,wy=py+(wn0[1]-6)*k2,ww=(wn0[2]+12)*k2,wh=(wn0[3]+12)*k2,gr=g.createLinearGradient(0,wy,0,wy+wh);gr.addColorStop(0,'#1a1f3a');gr.addColorStop(1,'#05070f');g.fillStyle=gr;g.fillRect(wx,wy,ww,wh);}/* the score window is see-through in the picture: a dark display behind it */g.drawImage(pp,x-pw/2,py,pw,S.h*k2);const wn=S.win;txt(money(c.round),x-pw/2+(wn[0]+wn[2]/2)*k2,py+(wn[1]+wn[3]/2)*k2,wn[3]*k2*.7,'#fff',{max:wn[2]*k2*.9});}
   else{const gr=g.createLinearGradient(0,py,0,py+phh);gr.addColorStop(0,SEAT[i].col);gr.addColorStop(1,SEAT[i].dark);g.fillStyle=gr;g.beginPath();g.roundRect(x-pw/2,py,pw,phh*1.1,pw*.06);g.fill();
    g.fillStyle='#0a0a2a';g.beginPath();g.roundRect(x-pw*.38,py+phh*.12,pw*.76,phh*.34,pw*.03);g.fill();txt(money(c.round),x,py+phh*.29,phh*.24,'#ffe680',{max:pw*.7,font:'"Helvetica Neue",Arial,sans-serif'});
    txt(c.short.toUpperCase(),x,py+phh*.68,phh*.17,'#fff',{max:pw*.86});}
   if(st.cur===i&&focus<0){g.fillStyle='#ffd54a';const ay=py-h*.95+Math.sin(time*5)*4;g.beginPath();g.moveTo(x-10,ay-14);g.lineTo(x+10,ay-14);g.lineTo(x,ay);g.fill();}});}
 function drawWheelShot(W,H,F){studio(W,H,'set-wheel');const cx=(F.x0+F.x1)/2,Rw=Math.min((F.x1-F.x0)*.46,(F.y1-F.y0)*.78),tilt=.55,cy=F.y0+(F.y1-F.y0)*.58;
  g.save();g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(cx,cy+Rw*tilt*.12,Rw*1.04,Rw*tilt*1.06,0,0,TAU);g.fill();g.restore();
  // the wheel's thickness
  g.save();g.fillStyle='#6a4a12';g.beginPath();g.ellipse(cx,cy+Rw*.05,Rw,Rw*tilt,0,0,TAU);g.fill();g.restore();
  g.save();g.translate(cx,cy);g.scale(1,tilt);g.rotate(st.angle);g.drawImage(wheelCanvas(),-Rw,-Rw,Rw*2,Rw*2);g.restore();
  // the pointer (the spinning contestant's flipper, at the far side = top)
  const px=cx,py=cy-Rw*tilt;const pp=WS.picture('wheel-pointer');if(pp){const pw=Rw*.12;g.drawImage(pp,px-pw/2,py-pw*1.3*.8,pw,pw*1.3);}
  else{g.fillStyle=st.cur>=0?SEAT[st.cur].col:'#fff';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(px-Rw*.04,py-Rw*.1);g.lineTo(px+Rw*.04,py-Rw*.1);g.lineTo(px,py+Rw*.03);g.closePath();g.fill();g.stroke();}
  const wd=wedgeLabel(st.wheel[RU.wedgeAt(st.wheel,st.angle)],RU.wedgeAt(st.wheel,st.angle));
  txt(wd.k||money(wd.v),cx,F.y0+(F.y1-F.y0)*.08,clamp(W*.06,18,40),wd.k==='BANKRUPT'?'#ff6b6b':'#ffe680',{stroke:'#120a40'});
  if(spinWait)txt('FLICK THE WHEEL TO SPIN',cx,cy+Rw*tilt+clamp(H*.04,16,30),clamp(W*.035,13,22),'#fff',{stroke:'#120a40'});}
 function drawShot(W,H){const F=freeRect(W,H),k=time-st.t0;
  if(st.shot==='ad'&&adDraw){adDraw(g,W,H,time);return;}
  if(st.shot==='logo'){studio(W,H,'title-bg');logo(W/2,(F.y0+F.y1)/2,Math.min(W*.8,(F.y1-F.y0)*1.2,620));return;}
  if(st.shot==='wheel'){drawWheelShot(W,H,F);scoreStrip(F);return;}
  // a prize/envelope/car picture over the dimmed set (GPT's prize-trip has a plain cream band at the bottom for the name)
  if(st.shot==='show'){studio(W,H,'set-wide');g.fillStyle='rgba(8,4,30,.55)';g.fillRect(0,0,W,H);const pic=WS.picture(st.pic),S=WS.SLOTS[st.pic];const fs=clamp(Math.min(W*.06,H*.06),18,40);
   const bw=Math.min((F.x1-F.x0)*.92,(F.y1-F.y0-fs*3)*(S?S.w/S.h:1.6)),bh=S?bw*S.h/S.w:bw/1.6,bx=(F.x0+F.x1-bw)/2,by=F.y0+(F.y1-F.y0-bh-fs*2)/2;
   if(pic){const pp=clamp((time-st.t0)*3,0,1),sc=.9+.1*pp;g.save();g.globalAlpha=pp;g.translate(bx+bw/2,by+bh/2);g.scale(sc,sc);g.drawImage(pic,-bw/2,-bh/2,bw,bh);g.restore();}
   if(st.label){const band=st.pic==='prize-trip'&&pic;txt(st.label,W/2,band?by+bh*.89:by+bh+fs*1.1,band?bh*.08:fs,band?'#1a3a7a':'#ffe680',{stroke:band?null:'#2a0a5a',max:bw*.9});}return;}
  // Pat close-up (chest up) in front of the set
  if(st.shot==='patcu'){studio(W,H,'set-wide');const pic=WS.picture('pat-cu-'+(st.mood||'smile'));if(!pic){const h=Math.min((F.y1-F.y0)*.95,W*.8);standIn('pat',W*.5,F.y1+h*.25,h*1.3,'talk');return;}
   const sz=Math.min(H*.95,W*1.1);g.drawImage(pic,W/2-sz/2,H-sz,sz,sz);if(st.lt)lowerThird(F,st.lt[0],st.lt[1]);return;}
  if(st.shot==='host'){studio(W,H,'set-wide');const h=Math.min((F.y1-F.y0)*.86,W*.7),fy=F.y1-6;standIn('vanna',W*.62,fy,h*.98,'wave');standIn('pat',W*.4,fy,h,st.patPose||'welcome');if(st.lt)lowerThird(F,st.lt[0],st.lt[1]);return;}
  if(st.shot==='podiums'||st.shot==='player'){studio(W,H,'set-podiums');podiums(F,{focus:st.shot==='player'?st.focus:-1});if(st.lt)lowerThird(F,st.lt[0],st.lt[1]);return;}
  // board shot (+ Vanna, the scores)
  studio(W,H,st.bonus?'set-bonus':'set-board');const bot=scoreStrip(F);const wide=(F.x1-F.x0)>(bot-F.y0)*1.35;const top=F.y0+4;
  const tall=(F.x1-F.x0)<(bot-F.y0)*.8,ar=tall?1.75:4/3;const bw=wide?(F.x1-F.x0)*.8:(F.x1-F.x0)*.96,bh=(bot-top)*(wide?.8:tall?.5:.62);const cx=wide?F.x0+(F.x1-F.x0)*.44:(F.x0+F.x1)/2,cy=top+bh/2+(tall?(bot-top)*.06:4);
  lastBoard=drawBoard(cx,cy,bw,bh,ar);lastBoard.cx=cx;
  // Vanna stands beside the board on wide screens, in front of it (smaller) on tall ones, walks to the tile she turns
  const vh=wide?Math.min(bot-top,(bot-top)*.95):Math.min((bot-cy)*.9,(F.x1-F.x0)*.5);st.vanna.x+=(st.vanna.to-st.vanna.x)*Math.min(1,(1/60)*5);
  const vx=wide?F.x0+(F.x1-F.x0)*st.vanna.x:F.x0+(F.x1-F.x0)*st.vanna.x;const vfy=wide?bot-6:bot-6;if(vh>40)standIn('vanna',vx,vfy,vh,st.vanna.pose);
  if(st.tossup){const ts=WS.picture('tossup-sign'),room=cy-bh/2-top;if(ts&&room>14){const th=Math.min(room*.9,clamp(W*.07,24,54)),tw=th*ts.width/ts.height;g.drawImage(ts,cx-tw/2,top+(room-th)/2,tw,th);}
   else txt('TOSS-UP',cx,top+Math.max(12,room)*.5+4,clamp(W*.04,14,26),'#ffd54a',{stroke:'#2a0a5a'});}
  if(st.banner){const b=st.banner,a=clamp((time-b.t)*4,0,1)*clamp((b.until-time)*3,0,1);if(a>0){g.save();g.globalAlpha=a;const fs=clamp(Math.min(W*.055,H*.06),18,44),by=bot-fs*1.5;g.fillStyle='rgba(10,4,40,.82)';g.fillRect(0,by-fs*.85,W,fs*1.7);txt(b.text,W/2,by,fs,b.col||'#ffe680',{stroke:'#000',max:W*.94});g.restore();}}}
 s.frame((dt,t)=>{if(!s.alive)return;time=t;stepSpin(dt);const W=s.W,H=s.H;g.save();try{drawShot(W,H);}catch(err){console.error(err);}g.restore();});
 const banner=(text,col,secs=1.6)=>{st.banner={text,col,t:time,until:time+secs};};
 // ================= THE WHEEL =================
 let spinWait=null,spinDrag=null;
 function stepSpin(dt){const sp=st.spin;if(!sp)return;sp.t+=(dt||1/60)*FAST;const i=Math.min(sp.table.length-1,Math.floor(sp.t*120));st.angle=sp.table[i];
  const wi=RU.wedgeAt(st.wheel,st.angle);if(wi!==st.pointer){st.pointer=wi;snd.sfx.click(.8);}
  if(i>=sp.table.length-1){st.spin=null;sp.done();}}
 function spinTable(a0,w0){const out=[];let a=a0,w=w0;const dt=1/120;while(w>.02&&out.length<3000){w-=(.55+.06*w)*dt;a+=w*dt;out.push(a);}out.push(a);return out;}
 function spinWheel(w0){return new Promise(res=>{st.spin={t:0,table:spinTable(st.angle,w0),done:res};});}
 // a human flicks the wheel (or taps SPIN); resolves with the start speed
 function humanSpin(){return new Promise(res=>{let fin=false;const go=w=>{if(fin)return;fin=true;spinWait=null;g.canvas.removeEventListener('pointerup',up);clearPanel();res(w);};
  const up=ev=>{if(!spinDrag)return;const dx=ev.clientX-spinDrag.x,dy=ev.clientY-spinDrag.y,dtm=Math.max(40,performance.now()-spinDrag.t),d=Math.hypot(dx,dy);spinDrag=null;if(d<24)return;go(clamp(4.2+(d/dtm)*2.6,4.5,8.4));};
  spinWait={go};g.canvas.addEventListener('pointerup',up);
  ask({buttons:[['SPIN',1,false,'gold']],hintText:'Flick the wheel, or tap SPIN'}).then(v=>{if(v)go(5+R()*3);});});}
 // ================= THE LETTERS =================
 const keyOf=c=>c.r*16+c.c;
 // light every tile with this letter, then Vanna turns them one by one
 async function reveal(ch,{quick=false}={}){const cells=st.lay.cells.filter(c=>c.ch===ch);st.called.add(ch);if(!cells.length)return 0;
  for(const c of cells){st.lit.add(keyOf(c));snd.sfx.ding();await nap(quick?160:420);}
  for(const c of cells){if(lastBoard){const G=lastBoard.G,x=lastBoard.x0+c.c*(G.tw+G.gap)+G.tw/2,W=s.W;st.vanna.to=clamp(x/W+.03,.06,.94);}st.vanna.pose=c.r===0?'high':c.r===3?'low':'touch';await nap(quick?180:440);st.lit.delete(keyOf(c));st.turned.add(keyOf(c));}
  st.vanna.pose='stand';return cells.length;}
 const letterCount=ch=>st.lay.cells.filter(c=>c.ch===ch).length;
 const consLeft=()=>[...RU.CONSONANTS].some(ch=>!st.called.has(ch)&&letterCount(ch));
 const vowelsLeft=()=>[...RU.VOWELS].some(ch=>!st.called.has(ch)&&letterCount(ch));
 const anyCon=()=>[...RU.CONSONANTS].some(ch=>!st.called.has(ch));
 const solvedNow=()=>RU.solved(st.lay.cells,st.called);
 function showAll(){for(const c of st.lay.cells)if(RU.isLetter(c.ch)){st.called.add(c.ch);st.turned.add(keyOf(c));}st.lit.clear();}
 // a human solves: tap the letters into the blanks in order (they show on the board in blue), then SOLVE
 async function humanSolve(timer=0,{cancel=true}={}){const blanks=st.lay.cells.filter(c=>RU.isLetter(c.ch)&&!st.turned.has(keyOf(c)));st.fill=new Map();let k=0;
  const keys={list:[...'QWERTYUIOP','ASDFGHJKL','ZXCVBNM','⌫'],cols:10,onKey:ch=>{if(ch==='⌫'){if(k>0){k--;st.fill.delete(keyOf(blanks[k]));}return;}if(k<blanks.length){st.fill.set(keyOf(blanks[k]),ch);k++;snd.sfx.tick();}}};
  const v=await ask({keys,buttons:[['SOLVE','go',false,'gold'],...(cancel?[['BACK','back']]:[])],timer,hintText:'Tap the letters into the blanks, then SOLVE'});
  const guess=blanks.map(b=>st.fill.get(keyOf(b))||'?').join('');st.fill=null;if(v==='back')return null;
  return {ok:guess===blanks.map(b=>b.ch).join(''),timeout:v===null};}
 // the contestants' poses (their own sheets: stand wave clap think point buzz spin1 spin2 cheer sad)
 const poseAll=(p='stand')=>{for(const o of C)o.pose=p;};
 const cheerFor=c=>{for(const o of C)o.pose=o===c?'cheer':'clap';};
 // ================= ONE TURN =================
 async function pickLetter(c,kind){if(c.human&&!AUTO()){const off=new Set(st.called);const list=kind==='vowel'?[...RU.VOWELS]:kind==='con'?[...RU.CONSONANTS]:[...RU.LETTERS];
   const v=await ask({keys:{list,off,cols:kind==='vowel'?5:9},hintText:kind==='vowel'?'Pick a vowel':'Call a consonant'});return v||list.find(x=>!off.has(x));}
  await nap(700+R()*700);return kind==='vowel'?RU.pickVowel(st.called,st.text,c.skill,R):RU.pickConsonant(st.called,st.text,c.skill,R);}
 async function cpuSolveRight(c){return R()<.75+c.skill*.24;}
 async function solveAttempt(c,{timer=0,cancel=true}={}){
  if(c.human&&!AUTO()){cut('board');const r=await humanSolve(timer,{cancel});if(!r)return null;return r.ok;}
  c.pose='think';await nap(900);const ok=await cpuSolveRight(c);c.pose='point';caption(`<b>${e(c.short)}:</b> ${e(ok?st.text:wrongGuess())}`);await nap(1500);return ok;}
 function wrongGuess(){const w=st.text.split(' ');const i=Math.floor(R()*w.length);w[i]=w[i].split('').reverse().join('');return w.join(' ');}
 // money for a correct consonant
 async function wonLetter(c,n,value){const gain=value*n;c.round+=gain;if(gain)snd.sfx.ding();await say(n>=4?'yes-4':n===3?'yes-3':n===2?'yes-2':'yes-1');if(R()<.22)await say('keep');}
 // the result of one turn: 'keep' | 'next' | 'won'
 async function takeTurn(c){st.cur=c.i;poseAll();
  while(s.alive){c.pose='stand';const canSpin=anyCon()&&consLeft()!==false&&[...RU.CONSONANTS].some(ch=>!st.called.has(ch)),canVowel=c.round>=250&&[...RU.VOWELS].some(v=>!st.called.has(v));
   if(solvedNow()){return await solveTurn(c,true);}
   let act;
   if(c.human&&!AUTO()){cut('board');caption(`<b>${e(c.short)}</b>, ${canSpin?'spin, buy a vowel or solve':'buy a vowel or solve'}.`);
    act=await ask({buttons:[['SPIN','spin',!canSpin,'gold'],['BUY A VOWEL $250','vowel',!canVowel,'blue'],['SOLVE','solve',false,'red']]});if(!act)return 'next';}
   else{cut(R()<.5?'player':'board',{focus:c.i});caption(`<b>${e(c.short)}</b> is thinking…`);c.pose='think';await nap(900+R()*600);const m=RU.cpuMove(st.text,st.lay.cells,st.called,c.round,c.skill,R);
    act=m.solve?'solve':m.vowel&&canVowel?'vowel':canSpin?'spin':canVowel?'vowel':'solve';}
   if(act==='solve')return await solveTurn(c,false);
   if(act==='vowel'){c.round-=250;caption(`<b>${e(c.short)}</b> buys a vowel.`);const v=await pickLetter(c,'vowel');c.pose='point';cut('board');caption(`<b>${e(c.short)}:</b> “${v}”`);
    const n=await reveal(v);if(!n){snd.sfx.buzz();await say('no');return await freeSave(c)?'keep':'next';}await nap(300);continue;}
   // SPIN
   caption(`<b>${e(c.short)}</b> spins.`);c.pose='spin1';let w0;
   if(c.human&&!AUTO()){cut('wheel');if(R()<.4)await say('spin');w0=await humanSpin();c.pose='spin2';}
   else{cut('player',{focus:c.i});if(R()<.4)await say('spin');await nap(650);c.pose='spin2';snd.sfx.whoosh();await nap(380);cut('wheel');w0=4.6+R()*3.4;}if(busy())return 'next';snd.sfx.whoosh();await spinWheel(w0);if(busy())return 'next';
   const wi=RU.wedgeAt(st.wheel,st.angle),wd=wedgeLabel(st.wheel[wi],wi);c.pose='stand';await nap(500);
   if(wd.k==='BANKRUPT'){snd.sfx.bankrupt();snd.crowd('aww',.5);c.round=0;c.prize=null;c.mood='sad';c.pose='sad';banner('BANKRUPT','#ff6b6b');await nap(700);cut('patcu',{mood:'wince'});await say('bankrupt');c.mood='normal';c.pose='stand';return 'next';}
   if(wd.k==='LOSE A TURN'){snd.sfx.buzz();snd.crowd('aww',.4);banner('LOSE A TURN','#fff');c.pose='sad';await say('lose');return await freeSave(c)?'keep':'next';}
   let value=wd.v||500;
   if(wd.k==='FREE SPIN'){c.free++;st.wo[wi]={v:500,label:'$500'};await say('free-spin');}
   if(wd.k==='WILD CARD'){c.wild=true;st.wo[wi]={v:500,label:'$500'};await say('wild');}
   if(wd.k==='PRIZE'){st.pendingPrize=c.i;snd.cue('prize',{vol:.45});await say('prize');snd.musicOff(.8);}
   if(wd.v>=2500)await say('top');
   const ch=await pickLetter(c,'con');if(busy())return 'next';c.pose='point';cut('board');caption(`<b>${e(c.short)}:</b> “${ch}”`);
   if(st.called.has(ch)){snd.sfx.buzz();await say('called');return 'next';}
   const n=await reveal(ch);
   if(!n){snd.sfx.buzz();await say(R()<.5?'no':'no-2');if(wd.k==='PRIZE')st.pendingPrize=-1;return await freeSave(c)?'keep':'next';}
   if(wd.k==='PRIZE'){c.prize=PRIZE;st.wo[wi]={v:500,label:'$500'};}
   await wonLetter(c,n,value);}
  return 'next';}
 // a Free Spin keeps the turn after a miss
 async function freeSave(c){if(!c.free)return false;c.free--;await line('You have a free spin. Keep going.',1600);return true;}
 async function solveTurn(c,forced){if(forced){caption(`<b>${e(c.short)}</b> solves it.`);await nap(600);}else if(!(c.human&&!AUTO()))await say('solve');
  const ok=forced?true:await solveAttempt(c);if(ok===null)return 'keep';
  if(ok){showAll();return 'won';}snd.sfx.buzz();c.pose='sad';await say('wrong');return 'next';}
 async function roundWon(c){snd.sfx.chime();snd.cue('solve',{vol:.8});snd.crowd('applause',.5);c.mood='win';cheerFor(c);cut('player',{focus:c.i,lt:[c.short.toUpperCase(),'solves the puzzle!']});
  let amt=Math.max(1000,c.round);const min=c.round<1000;if(c.prize){amt+=c.prize.v;c.wonPrize=true;}await say(R()<.5?'right':'right-2');if(min)await say('house-min');
  c.bank+=amt;if(c.prize){cut('show',{pic:'prize-trip',label:c.prize.name});await nap(600);}if(c.prize)await line(`And you win ${c.prize.name.toLowerCase().replace('a trip','a trip')}!`,2000);banner(`${c.short.toUpperCase()} WINS ${money(amt)}`,'#7dff5a',2.2);
  for(const o of C){o.round=0;o.prize=null;o.mood='normal';}c.mood='normal';poseAll();await nap(1400);}
 // ================= TOSS-UP =================
 async function tossUp(value){const p=nextPuzzle(22);setPuzzle(p);st.tossup=true;st.cur=-1;cut('board');snd.cue('sting',{vol:.6});
  await say(value>=2000?'toss-3':st.tossNo++?'toss-2':'toss-1');caption(`<b>Toss-up · ${money(value)}</b> · ${e(p.cat)}`);
  const order=shuffle(st.lay.cells.filter(c=>RU.isLetter(c.ch)),s.random),total=order.length,locked=new Set();let i=0,winner=-1,buzz=null;
  const thresholds=C.map(c=>c.human?2:RU.cpuBuzzAt(c.skill,R));
  const hs=C.filter(c=>c.human&&!AUTO());
  const buttons=hs.map(c=>[`BUZZ · ${c.short.toUpperCase()}`,c.i,false,SEAT[c.i].name]);
  snd.bed('tossup',.35);
  while(i<=total&&s.alive){if(buttons.length&&!buzz){buzz=ask({buttons:buttons.map(b=>[b[0],b[1],locked.has(b[1]),b[3]])});}
   const frac=i/total;let who=-1;
   const step=await Promise.race([nap(900),buzz?buzz.then(v=>v===null?null:{v}):new Promise(()=>{})]);
   if(step&&typeof step==='object'&&step.v!=null&&!locked.has(step.v))who=step.v;
   if(who<0){for(const c of C)if(!c.human||AUTO()){if(!locked.has(c.i)&&frac>=thresholds[c.i]+(AUTO()&&c.human?-.1:0)){who=c.i;break;}}}
   if(who>=0){clearPanel();buzz=null;snd.musicOff(.1);snd.sfx.buzzer();st.cur=who;const c=C[who];c.pose='buzz';cut('player',{focus:who});caption(`<b>${e(c.short)}</b> buzzes in!`);await nap(500);
    const ok=await solveAttempt(c,{timer:c.human&&!AUTO()?10:0,cancel:false});
    if(ok){showAll();snd.sfx.chime();snd.cue('solve',{vol:.8});snd.crowd('applause',.5);cheerFor(c);await say('toss-right');c.bank+=value;c.mood='win';banner(`${c.short.toUpperCase()} +${money(value)}`,'#7dff5a');await nap(1200);c.mood='normal';winner=who;break;}
    snd.sfx.buzz();c.pose='sad';await say('toss-wrong');locked.add(who);if(locked.size>=3)break;cut('board');snd.bed('tossup',.35);continue;}
   if(i<total){const c=order[i];st.called.add(c.ch);st.turned.add(keyOf(c));snd.sfx.pop();}i++;
   if(i>total){break;}}
  clearPanel();snd.musicOff(.2);if(winner<0){showAll();await say('toss-none');await nap(1200);}poseAll();st.tossup=false;return winner;}
 function setPuzzle(p){st.cat=p.cat;st.text=p.text;st.lay=RU.layout(p.text)||RU.layout('WHEEL OF FORTUNE');st.called=new Set();st.lit.clear();st.turned=new Set();st.fill=null;}
 // ================= A ROUND =================
 async function playRound(r,starter,{speedAt=0}={}){st.round=r;st.wheel=RU.wheelFor(r);st.wo={};wheelCache.key=null;const p=nextPuzzle();setPuzzle(p);
  st.cur=starter;cut('board');snd.cue('sting',{vol:.6});if(r===0)await say('vanna-trip');await say(r===1?'round-2':r===2?'round-3':'round');caption(`<b>${e(p.cat)}</b>`);if(/^BEFORE/.test(p.cat))await say('cat-ba');await nap(800);
  let cur=starter,turns=0;
  while(s.alive){if(speedAt&&turns>=speedAt){return await speedUp(cur);}
   const res=await takeTurn(C[cur]);if(busy())return -1;
   if(res==='won'){await roundWon(C[cur]);return cur;}
   if(res==='next'){cur=(cur+1)%3;turns++;st.cur=cur;if(R()<.3&&!(C[cur].human&&!AUTO()))await say('your-turn');}}
  return -1;}
 // ================= THE SPEED-UP =================
 async function speedUp(cur){snd.musicOff(.2);snd.cue('sting',{vol:.6});snd.sfx.bell();cut('host',{patPose:'talk'});await say('bell');
  cut('wheel');st.cur=-1;await say('pat-spin');let wd;for(let k=0;k<6;k++){snd.sfx.whoosh();await spinWheel(4.6+R()*2.5);const wi=RU.wedgeAt(st.wheel,st.angle);wd=wedgeLabel(st.wheel[wi],wi);if(wd.v)break;await nap(400);}
  const value=(wd&&wd.v||1000)+1000;banner(`${money(value)} A LETTER`,'#ffe680',2);await nap(1200);cut('board');
  while(s.alive){const c=C[cur];st.cur=cur;
   if(solvedNow()){c.round+=0;await roundWon(c);return cur;}
   const hasCon=[...RU.CONSONANTS].some(ch=>!st.called.has(ch)),hasVow=[...RU.VOWELS].some(ch=>!st.called.has(ch));
   let ch;if(c.human&&!AUTO()){caption(`<b>${e(c.short)}</b>, ${e(money(value))} a consonant. Call a letter.`);ch=await pickLetter(c,'any');}
   else{await nap(700);ch=hasCon&&(consLeft()||!vowelsLeft())?RU.pickConsonant(st.called,st.text,c.skill,R):RU.pickVowel(st.called,st.text,c.skill,R);}
   caption(`<b>${e(c.short)}:</b> “${ch}”`);poseAll();c.pose='point';
   if(st.called.has(ch)){snd.sfx.buzz();cur=(cur+1)%3;continue;}
   const n=await reveal(ch,{quick:true});const vow=RU.VOWELS.includes(ch);if(n&&!vow)c.round+=value*n;
   if(!n){snd.sfx.buzz();await say('no');cur=(cur+1)%3;continue;}
   if(vow&&!st.saidVowel){st.saidVowel=true;await say('speed-vowel');}
   if(solvedNow()){await roundWon(c);return cur;}
   // three seconds to solve
   let go=false;if(c.human&&!AUTO()){go=await ask({buttons:[['SOLVE','y',false,'red']],timer:3,hintText:'Three seconds!'})==='y';}
   else{const m=RU.cpuMove(st.text,st.lay.cells,st.called,0,c.skill,R);go=!!m.solve;await nap(500);}
   if(go){const ok=await solveAttempt(c,{timer:c.human&&!AUTO()?10:0,cancel:false});if(ok){showAll();await roundWon(c);return cur;}snd.sfx.buzz();await say('wrong');}
   cur=(cur+1)%3;}
  return -1;}
 // ================= THE BONUS ROUND =================
 async function bonusRound(c){st.bonus=true;st.cur=c.i;cut('host',{patPose:'welcome'});snd.cue('win',{vol:.7});snd.crowd('applause',.5);await say('bonus-intro');
  // the bonus wheel: 24 envelopes, the player spins it
  const prize=RU.BONUS_PRIZES[Math.floor(R()*RU.BONUS_PRIZES.length)];await say('bonus-wheel');
  if(c.human&&!AUTO())await ask({buttons:[['SPIN THE BONUS WHEEL',1,false,'gold']]});snd.sfx.spin();await nap(2600);snd.sfx.stop('spin');st.env=prize;cut('show',{pic:'bonus-envelope',label:'THE ENVELOPE'});await nap(1300);
  const bp=bonusP[0];setPuzzle({cat:bp[0],text:bp[1]});cut('board');snd.bed('think',.3);await say('bonus-rstlne');
  for(const ch of 'RSTLNE'){await reveal(ch,{quick:true});}
  await say('bonus-pick');const picks=[];const need=[['con',3+(c.wild?1:0)],['vowel',1]];
  if(c.wild)await say('bonus-wild');
  for(const [kind,n] of need)for(let k=0;k<n;k++){let ch;do{ch=await pickLetter(c,kind);}while(st.called.has(ch)&&s.alive&&(c.human&&!AUTO()));if(st.called.has(ch))continue;picks.push(ch);st.called.add(ch);caption(`<b>${e(c.short)}:</b> ${picks.join(' ')}`);}
  for(const ch of picks){st.called.delete(ch);await reveal(ch,{quick:true});}
  await say('bonus-go');snd.musicOff(.2);snd.cue('think',{vol:.35,loop:true});
  let ok;if(c.human&&!AUTO()){const r=await humanSolve(10,{cancel:false});ok=!!(r&&r.ok);}else{const left=RU.blanksLeft(st.lay.cells,st.called)/Math.max(1,st.lay.cells.length);await nap(2500);ok=R()<.9-left*1.2+c.skill*.2;}
  snd.musicOff(.1);showAll();
  c.pose=ok?'cheer':'sad';if(ok){snd.cue('win',{vol:.8});snd.crowd('cheer',.55);await say('bonus-win');}else{snd.sfx.buzz();snd.crowd('aww',.45);await say('bonus-lose');}
  cut('patcu',{mood:'talk'});await say('bonus-open');cut('show',{pic:prize.car?'bonus-car':'bonus-envelope',label:prize.label});banner(prize.label,ok?'#7dff5a':'#ffb0b0',3);caption(`The envelope: <b>${e(prize.label)}</b>${ok?'':' (it would have been)'}`);await nap(2600);
  if(ok)c.bank+=prize.v;st.bonus=false;return ok;}
 // ================= COMMERCIAL =================
 async function commercial(){if(board)return;cut('logo');await say('break');snd.musicOff(.3);
  const CM=require('src/engines/gameshow/commercials.js'),pick=CM.pickSpot({airs:'wof',rand:R});const setDraw=fn=>{cut('ad');adDraw=fn;};
  if(pick.spot)await CM.playSpot(pick.spot,{setDraw,wait:nap,alive:()=>s.alive});else await CM.playTpirAd(CM.nextTpirAd(R),{setDraw,wait:nap,alive:()=>s.alive});
  adDraw=null;if(busy())return;cut('logo');snd.cue('back',{vol:.55});snd.crowd('applause',.35);await nap(1400);cut('patcu',{mood:'smile'});await say('back');}
 // ================= THE SHOW =================
 s.debug={get st(){return st;},C,cut:(n,o={})=>cut(n,{...o,force:true}),hold(v=true){held=v;},skip(){hurry=true;},get phase(){return st.shot;},solve(){showAll();}};
 await WS.ready(['logo','title-bg','set-board','board-frame','tile-blank','tile-empty','tile-lit','category','pat-welcome','vanna-stand','body-1','body-2','body-3','body-4'],6000);
 // the open
 cut('logo');snd.cue('theme',{vol:.7});snd.crowd('applause',.4);await nap(1500);if(busy())return;await say('ann-open');
 cut('host',{patPose:'welcome'});snd.crowd('applause',.5);await nap(900);await say('hello');if(busy())return;await say('welcome');if(busy())return;await say('open-1');if(busy())return;
 // meet the players
 await say('meet-1');for(const c of C){c.pose='wave';cut('player',{focus:c.i,lt:[c.name,c.player>=0?`Player ${c.player+1}`:`from ${c.home}`]});
  if(c.player<0){const q=quoteOf(c.id,R);await nap(1100);if(q&&R()<.7){caption(`<b>${e(c.short)}:</b> “${e(q)}”`);await nap(Math.min(3400,1200+q.length*40));await say(`react-${1+Math.floor(R()*4)}`);}else await nap(800);}else await nap(1500);
  c.pose='stand';if(busy())return;}
 cut('host',{patPose:'talk'});await say('open-2');snd.musicOff(.4);
 const plan=board?[['toss',1000],['round',0,{speedAt:4}]]:[['toss',1000],['round',0],['toss',1000],['round',1],['ad'],['toss',2000],['round',2,{speedAt:6}]];
 let starter=0;for(const [kind,v,o] of plan){if(busy())return;
  if(kind==='toss'){const w=await tossUp(v);starter=w>=0?w:starter;}
  else if(kind==='ad')await commercial();
  else{const w=await playRound(v,starter,o||{});starter=w>=0?(w+1)%3:(starter+1)%3;}
  s.setScores?.(s.players.map((_,i)=>C[i].bank));}
 if(busy())return;
 // the champion
 const top=C.reduce((a,b)=>b.bank>a.bank?b:a,C[0]);cheerFor(top);cut('player',{focus:top.i,lt:[top.short.toUpperCase(),'today\'s champion, '+money(top.bank)]});snd.cue('win',{vol:.75});snd.crowd('cheer',.5);await say(top.wonPrize?'total-prizes':'total');
 {const rest=C.filter(c=>c!==top).sort((a,b)=>b.bank-a.bank);for(const [k,c] of rest.entries()){if(busy())return;if(k===0&&!c.bank)continue;
  c.pose='wave';cut('player',{focus:c.i,lt:[c.short.toUpperCase(),money(c.bank)]});await say(k===0?'second':'thanks');}}
 if(!board&&top.player>=0&&s.alive)await bonusRound(top);
 if(busy())return;cut('host',{patPose:'bye'});snd.cue('theme',{vol:.6});snd.crowd('applause',.45);await say('bye');await nap(800);
 const scores=s.players.map((_,i)=>C[i].bank);
 s.finish(scores,s.players.map((p,i)=>`${p.name} ${money(C[i].bank)}`).join(' · ')+(top.player<0?` · ${top.short} took the show with ${money(top.bank)}.`:'.'));}
Object.assign(exports,{wheelOfFortune});
