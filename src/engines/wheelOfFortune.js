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
const WA=require('src/engines/wof/wheelArt.js');
const {createWheelShot,spinTable,REACH,TOTOP}=require('src/engines/wof/wheelShot.js');
const WS=require('src/data/wofSprites.js');
const PEOPLE=require('src/engines/tpir/people.js');

const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),money=n=>'$'+Math.round(n).toLocaleString('en-US');
const SEAT=[{name:'red',col:'#d8262f',dark:'#7d0e14'},{name:'yellow',col:'#f2c230',dark:'#8a6408'},{name:'blue',col:'#1f6fd6',dark:'#0b3477'}];
const HOMES=['Burbank, California','Columbus, Ohio','Tampa, Florida','Scranton, Pennsylvania','Boise, Idaho','Tulsa, Oklahoma','Albany, New York','Reno, Nevada','Duluth, Minnesota','Mobile, Alabama','Tucson, Arizona','Akron, Ohio'];
const WEDGE_COL=['#e8452c','#f6c234','#2f9fe0','#8a4fd8','#f28a1c','#e94d9b','#38b85c','#f3efe4','#4fc3c9','#d43c6a','#f6d84a','#5a7be8'];
const PRIZE={name:'A TRIP TO MAUI',v:6420},PRIZE_PUZZLE={name:'A TRIP TO CANCUN',v:7850};

const CSS=`.wof-ui{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 max(8px,var(--sa-r)) calc(38px + env(safe-area-inset-bottom)) max(8px,var(--sa-l));pointer-events:none;font-family:"SC Nunito",system-ui,sans-serif}
 .wof-ui>*{pointer-events:auto}
 .wof-ui.side{right:51%;top:44px;justify-content:center;padding-bottom:28px}.wof-ui.side>*{max-width:100%;box-sizing:border-box}.wof-ui.side>div:last-child,.wof-ui.side .wof-keys,.wof-ui.side .wof-timer{width:100%}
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
 .wof-keys.qwerty button.wof-key{grid-column-end:span 2;min-height:42px}.wof-ui .wof-keys.qwerty button.wof-key.wide{grid-column-end:span 4;background:#ffd54a}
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
 const st={express:-1,bang:0,bspin:null,benv:-1,benvOpen:false,inRound:false,prizePuzzle:false,mysteryRound:false,tossNo:0,shot:'logo',t0:0,cat:'',lay:null,text:'',called:new Set(),lit:new Set(),turned:new Set(),cur:-1,fill:null,vanna:{x:.9,to:.9,pose:'stand'},lt:null,banner:null,
  wheel:RU.makeWheel(0),wo:{},myst:{wedges:[],win:0,flipped:true},angle:0,spin:null,pointer:-1,round:0,tossup:false,bonus:false,env:null,speed:false};
 let time=0,hurry=false,adDraw=null;
 let held=false;const cut=(shot,o={})=>{if(held&&!o.force)return;Object.assign(st,{lt:null,vannaPose:null,...o,shot,t0:time});};
 const nap=ms=>new Promise(res=>{const end=performance.now()+ms/FAST;const f=()=>{if(!s.alive)return res(false);if(s.paused){setTimeout(f,80);return;}if(hurry||performance.now()>=end){hurry=false;return res(true);}setTimeout(f,40);};f();});
 function caption(html){cap.innerHTML=html||'';}
 async function say(key,o={}){const p=snd.say(key,o);caption(`<b>${p.who==='ann'?'Announcer':'Pat'}:</b> ${e(o.text??p.text)}`);await Promise.race([p,new Promise(r=>{const f=()=>{if(!s.alive||hurry){hurry=false;snd.skip();return r();}setTimeout(f,40);};f();})]);if(FAST>1)snd.skip();}
 async function line(text,ms){const p=snd.line(text,ms?ms/FAST:undefined);caption(`<b>Pat:</b> ${e(text)}`);await Promise.race([p,new Promise(r=>{const f=()=>{if(!s.alive||hurry){hurry=false;snd.skip();return r();}setTimeout(f,40);};f();})]);}
 const busy=()=>!s.alive;
 g.canvas.addEventListener('pointerdown',ev=>{if(st.shot==='wheel'&&spinWait){{const r=g.canvas.getBoundingClientRect();spinDrag={x:ev.clientX,y:ev.clientY,t:performance.now(),p0:[(ev.clientX-r.left)*s.W/r.width,(ev.clientY-r.top)*s.H/r.height]};}return;}if(snd.talking)hurry=true;});
 // ---- the bottom panel: buttons / letter keys / a timer. ask() resolves with the value tapped (or null on time out)
 let askDone=null;
 function clearPanel(){panel.innerHTML='';hint.textContent='';if(askDone){const d=askDone;askDone=null;d(null);}}
 function ask({buttons=[],keys=null,timer=0,hintText=''}={}){clearPanel();hint.textContent=hintText;
  return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;askDone=null;panel.innerHTML='';hint.textContent='';res(v);};askDone=fin;
   if(keys){const wrap=document.createElement('div');wrap.className='wof-keys'+(keys.rows?' qwerty':'');wrap.style.setProperty('--n',keys.rows?20:keys.cols||9);
    // rows = a phone keyboard: every key two columns wide, each row starting a little further in
    for(const [k,col] of keys.rows?keys.rows.flatMap((r,ri)=>[...r].map((k,i)=>[k,i?0:1+ri])):keys.list.map(k=>[k,0])){const b=document.createElement('button');b.className='wof-key'+(k==='⌫'?' wide':'');b.textContent=k;b.dataset.key=k;if(k==='⌫')b.setAttribute('aria-label','Delete');if(col)b.style.gridColumnStart=col;b.disabled=keys.off?.has(k);b.onclick=()=>{vibrate(8);if(keys.onKey){keys.onKey(k);return;}fin(k);};wrap.append(b);}panel.append(wrap);}
   if(buttons.length){const bar=document.createElement('div');bar.className='wof-bar';for(const [label,val,off,cls] of buttons){const b=document.createElement('button');b.className='wof-btn '+(cls||'');b.textContent=label;b.disabled=!!off;b.onclick=()=>{vibrate(10);fin(val);};b.dataset.v=String(val);bar.append(b);}panel.append(bar);}
   ui.dataset.secs=timer;if(timer){const tb=document.createElement('div');tb.className='wof-timer';const i=document.createElement('i');tb.append(i);panel.append(tb);let last=performance.now(),el=0;
    const f=()=>{if(done||!s.alive){if(!s.alive)fin(null);return;}const n=performance.now();if(!s.paused)el+=n-last;last=n;const k=el/1000*FAST/timer;i.style.transform=`scaleX(${Math.max(0,1-k)})`;if(k>=1){fin(null);return;}requestAnimationFrame(f);};f();}});}
 // ---- the free part of the screen above the panel
 function freeRect(W,H){const cr=g.canvas.getBoundingClientRect(),sy=H/(cr.height||H),r=ui.getBoundingClientRect();const top=Math.max(8,(fb.top||40)+4);
  const used=panel.childElementCount||cap.textContent?(cr.bottom-r.top+0)*sy:36*sy;let bot=H-Math.max(36,used-(ui.getBoundingClientRect().height-(panel.getBoundingClientRect().top-r.top)>0?0:0));
  // the panel sits at the bottom of the canvas: everything above its first visible child is ours
  const firstTop=[cap,hint,panel].filter(el=>el.offsetParent&&(el.textContent||el.childElementCount)).map(el=>el.getBoundingClientRect().top)[0];
  bot=firstTop?Math.min(H-30,(firstTop-cr.top)*sy-6):H-34;return {x0:0,y0:top,x1:W,y1:Math.max(top+H*.3,bot),W,H};}
 // ================= DRAWING =================
 const wheelCache={};
 // what's under seat's flipper: {i,w,f,kind,label}. kind = BANKRUPT | LOSE A TURN | FREE PLAY | cash; w.piece = what sits on it
 function landedAt(seat){const sp=RU.spotAt(st.wheel,st.angle,seat),w=st.wheel[sp.i];let kind=w.k||'cash';
  if(w.piece==='MILLION'&&RU.millionPart(sp.f)==='BANKRUPT')kind='BANKRUPT';if(w.piece==='MYSTERY-BANKRUPT')kind='BANKRUPT';
  const label=kind!=='cash'?kind:w.piece&&!/MYSTERY-/.test(w.piece)?w.piece.replace('1/2','½'):money(w.v);return {i:sp.i,w,f:sp.f,kind,label};}
 function wedgeLabel(wd,i){const o=st.wo[i];return o||wd;}
 function wheelCanvas(){return WA.face(st.wheel,st.wo);}
 function studioFloor(W,H,base,floorY,spot='floor'){const bd=WS.backdrop(base,W,H),fl=bd.slot&&bd.slot.spots&&bd.slot.spots[spot];if(!bd.im||!fl)return studio(W,H,base);
  const iw=bd.im.width,ih=bd.im.height;let k=Math.max(W/iw,H/ih,floorY/(fl*ih),(H-floorY)/((1-fl)*ih));const w=iw*k,h=ih*k;g.drawImage(bd.im,(W-w)/2,floorY-fl*h,w,h);return true;}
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
 // VANNA: the palm of each touching picture (picture px of 640x1280, feet 1250), so the hand lands on the tile's middle
 // VANNA: where the palm of each touching picture is (picture px of 640x1280, feet at 1250), so her hand lands on the tile.
 // vanna-row0..3 (GPT, when in) = one picture per board row at the show's proportions (row r's tile middle at ROW_H[r] of her height)
 const VANNA_HAND={touch:[55,220],high:[205,80],low:[45,655]},ROW_H=[1.25,1,.75,.5];
 const vannaRows=()=>[0,1,2,3].every(r=>WS.has('vanna-row'+r));
 const rowPose=r=>vannaRows()?'row'+r:r===3?'low':r===2?'touch':'high';
 // the row pictures as delivered: feet on y 1610, hair top 455 (`tall`), so she is as big as in her other pictures
 const tallOf=(who,pose)=>(WS.SLOTS[`${who}-${pose}`]||{}).tall||1250-30;
 const handOf=pose=>/^row/.test(pose)?[60,1670-ROW_H[+pose[3]]*1220]:VANNA_HAND[pose]||VANNA_HAND.touch;
 function drawVanna(F,vh,fy){const v=st.vanna;v.seen=time;const k=vh/tallOf('vanna',v.tile?v.tile.pose:''),span=F.x1-F.x0,cur=F.x0+span*v.x;let target=F.x0+span*v.to;
  // not turning a letter: she stands BESIDE the board, never in front of the words (owner, Dec 23); with no room there she's off camera
  const aside=!v.tile&&!v.hold&&lastBoard;if(aside){const G=lastBoard.G,edge=lastBoard.x0+G.w*1.055,half=vh*.13;target=edge+half+half*.7<=F.x1?edge+half:F.x1+vh*.3;}
  if(v.tile&&lastBoard){const G=lastBoard.G,tx=lastBoard.x0+v.tile.c*(G.tw+G.gap)+G.tw/2,hand=handOf(v.tile.pose);target=tx+(320-hand[0])*k;}
  if(!aside)target=clamp(target,F.x0+vh*.12,F.x1-vh*.12);const now=performance.now(),el=Math.min(.12,Math.max(0,(now-(v.at||now))/1000));v.at=now;/* by the clock, not per frame: a slow phone must not leave her standing in front of the letters */const d=target-cur,step=Math.max(span*.62,vh*1.2)*(aside?1.7:1)*el;
  let pose=v.pose,flip=false;
  if(Math.abs(d)>Math.max(2,vh*.01)){v.x+=clamp(d,-step,step)/span;v.arrived=false;pose=(Math.floor(time*4.2)%2)?'walk2':'walk1';flip=d>0;if(v.pose!=='stand'&&!v.tile)v.pose='stand';}
  else{v.x=(target-F.x0)/span;if(v.tile&&!v.arrived)v.arrived=true;if(!aside)v.to=v.x;}
  v.px=F.x0+span*v.x;v.half=vh*.13;if(v.px>F.x1+vh*.25)return;
  const x=F.x0+span*v.x;g.save();const sg=g.createRadialGradient(x,fy,1,x,fy,vh*.2);sg.addColorStop(0,'rgba(0,0,0,.5)');sg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sg;g.beginPath();g.ellipse(x,fy,vh*.2,vh*.035,0,0,TAU);g.fill();g.restore();
  standIn('vanna',x,fy,vh,pose,flip);}
 function standIn(who,x,fy,h,pose='stand',flip=false){const pic=WS.picture(`${who}-${pose}`)||WS.picture(`${who}-${who==='pat'?'talk':'stand'}`);
  if(pic){const k=h/tallOf(who,pose),w=pic.width*k,ft=(WS.SLOTS[`${who}-${pose}`]&&WS.SLOTS[`${who}-${pose}`].feet)||1250;if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(pic,-w/2,fy-ft*k,w,pic.height*k);g.restore();}else g.drawImage(pic,x-w/2,fy-ft*k,w,pic.height*k);return;}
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
   txt(st.cat,cx,cy2,Math.min(ch*.56,G.tw*.7),'#fff',{max:cw*.9});
   const bug=st.express>=0?'EXPRESS':st.prizePuzzle?'PRIZE PUZZLE':st.mysteryRound?'MYSTERY ROUND':'';
   if(bug){g.save();g.font=`800 ${ch*.36}px "WOF Gothic",Montserrat,sans-serif`;const bw=g.measureText(bug).width+ch*.8,bx=cx-cw/2,byy=cy2-ch*.5-ch*.42;g.fillStyle=st.express>=0?'#c81414':'#1b2a8a';g.beginPath();g.roundRect(bx,byy-ch*.3,bw,ch*.6,ch*.3);g.fill();g.strokeStyle='#ffd54a';g.lineWidth=Math.max(1,ch*.05);g.stroke();g.restore();txt(bug,bx+bw/2,byy,ch*.34,'#ffe680',{font:'"WOF Gothic",Montserrat,sans-serif',w:800});}}
  return {x0,y0,G};}
 // tile -> screen x (for Vanna walking to it)
 let lastBoard=null;
 function scoreStrip(F){const n=3,h=clamp((F.y1-F.y0)*.13,34,62),w=Math.min((F.x1-F.x0)/n-8,240),y=F.y1-h;
  for(let i=0;i<n;i++){const c=C[i],x=(F.x0+F.x1)/2+(i-1)*(w+8)-w/2,on=st.cur===i;g.save();
   if(on){g.shadowColor='#fff6a0';g.shadowBlur=16+6*Math.sin(time*6);}g.fillStyle=SEAT[i].col;g.beginPath();g.roundRect(x,y,w,h,h*.18);g.fill();g.restore();
   g.fillStyle='#00000055';g.beginPath();g.roundRect(x+3,y+h*.42,w-6,h*.54,h*.14);g.fill();
   txt(c.short.toUpperCase(),x+w/2,y+h*.22,h*.26,i===1?'#2a1600':'#fff',{max:w*.9});txt(money(st.bonus?c.bank:c.round),x+w/2,y+h*.69,h*.38,'#fff',{max:w*.9,font:'"Helvetica Neue",Arial,sans-serif'});
   if(!st.bonus&&c.bank){g.fillStyle='rgba(8,5,36,.8)';g.beginPath();g.roundRect(x+w*.2,y-h*.31,w*.6,h*.27,h*.1);g.fill();txt('TOTAL '+money(c.bank),x+w/2,y-h*.17,h*.2,'#ffe9a0',{max:w*.56});}
   if(c.wild||c.prize||c.gift||c.million||c.halfCar){const tags=[c.wild?'WILD':'',c.million?'MILLION':'',c.halfCar?(c.halfCar>=2?'CAR':'½ CAR'):'',c.gift?'GIFT':'',c.prize?'TRIP':''].filter(Boolean).join(' · ');txt(tags,x+w/2,y-h*(c.bank&&!st.bonus?.42:.18),h*.19,'#9ff0ff',{max:w});}}
  return y;}
 function lowerThird(F,name,sub){const w=Math.min((F.x1-F.x0)*.74,520),h=clamp((F.y1-F.y0)*.12,40,70),x=F.x0+12,y=F.y1-h-8;g.save();const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#3b1aa8');gr.addColorStop(1,'rgba(20,10,80,0)');g.fillStyle=gr;g.fillRect(x,y,w,h);g.fillStyle='#ffd54a';g.fillRect(x,y,4,h);
  txt(name,x+16,y+h*.36,h*.42,'#fff',{align:'left',max:w*.9});if(sub)txt(sub,x+16,y+h*.76,h*.24,'#e3d8ff',{align:'left',w:700,max:w*.9});g.restore();}
 // ---- THE CONTESTANTS AT THEIR PODIUMS (GPT's photoreal red, yellow and blue ones with LED dot scores). R = the part of the canvas to paint; top/bot =
 // the part people may use (clear of the pills and the buttons); focus = one player close; pat = Pat beside them (the interview
 // two-shot); tight = the split screen's top band (chest up)
 const SA=require('src/engines/wof/setArt.js');
 // the photoreal podiums (owner, Dec 23: no more drawn desk): red, yellow, blue, one in front of each contestant, the chrome top at the
 // waist, the base on the floor a little in front of the feet. h = the contestant's height, fy = where the feet are. Picture px (600x520):
 // the podium itself is x 17-585, y 13-497, the score window is an opening (win)
 const POD=(x,fy,h)=>{const k=h*.53/484;return {k,x0:x-301*k,y0:fy+h*.045-497*k,base:fy+h*.045};};
 function podiumFloor(x,fy,h,i){const p=WS.picture('podium-'+SEAT[i].name),o=POD(x,fy,h),w=568*o.k;if(!p)return;
  // its reflection on the shiny floor (fading out before the edge of the stage), then the shadow it stands in
  const y0=o.base-h*.01,st1=h*.011;for(let j=0;j<7;j++){g.save();g.beginPath();g.rect(x-w,y0+j*st1,w*2,st1);g.clip();g.translate(0,2*y0);g.scale(1,-1);g.globalAlpha=.3*(1-j/7);g.drawImage(p,o.x0,o.y0,600*o.k,520*o.k);g.restore();}
  g.save();g.translate(x,o.base-h*.008);g.scale(1,.13);const r=w*.62,q=g.createRadialGradient(0,0,r*.55,0,0,r);q.addColorStop(0,'rgba(2,0,14,.8)');q.addColorStop(.7,'rgba(2,0,14,.4)');q.addColorStop(1,'rgba(2,0,14,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.restore();}
 function podium(x,fy,h,i,score,on){const name='podium-'+SEAT[i].name,p=WS.picture(name),o=POD(x,fy,h),k=o.k;if(!p){SA.desk(g,x-284*k,x+284*k,o.y0+13*k,470*k,[x],[score],{active:on?0:-1,t:time,bow:0,pw:560*k});return;}
  const [wx,wy,ww,wh]=WS.SLOTS[name].win,X=o.x0+(wx-6)*k,Y=o.y0+(wy-6)*k,Wd=(ww+12)*k,Hd=(wh+12)*k,gr=g.createLinearGradient(0,Y,0,Y+Hd);gr.addColorStop(0,'#05060c');gr.addColorStop(.5,'#0c1020');gr.addColorStop(1,'#04050a');g.fillStyle=gr;g.fillRect(X,Y,Wd,Hd);
  const n=score.length,lh=Math.min(wh*.62,ww*.88*7/(n*6-1))*k;SA.led(g,score,o.x0+(wx+ww/2)*k,o.y0+(wy+wh/2)*k,lh,on?{}:{col:'#cfe0f2',glow:'#5f86b8'});
  g.fillStyle='rgba(255,255,255,.05)';g.beginPath();g.moveTo(X,Y);g.lineTo(X+Wd*.55,Y);g.lineTo(X+Wd*.3,Y+Hd);g.lineTo(X,Y+Hd);g.fill();/* the glass */
  g.save();if(on){g.shadowColor='#fff3b0';g.shadowBlur=h*(.05+.015*Math.sin(time*5));}g.drawImage(p,o.x0,o.y0,600*k,520*k);g.restore();}
 const deskScore=c=>money(st.inRound&&!st.bonus?c.round:c.bank);
 function coverIn(R,base){const W=R.x1-R.x0,H=R.y1-R.y0,bd=WS.backdrop(base,W,H);if(!bd.im){g.save();g.translate(R.x0,R.y0);studio(W,H,base);g.restore();return;}
  const k=Math.max(W/bd.im.width,H/bd.im.height),w=bd.im.width*k,h=bd.im.height*k;g.drawImage(bd.im,R.x0+(W-w)/2,R.y0+(H-h)/2,w,h);}
 // the set picture placed so its floor (spots.desk) is at y fy, covering R
 function coverFloor(R,base,fy){const W=R.x1-R.x0,H=R.y1-R.y0,bd=WS.backdrop(base,W,H),fl=bd.slot&&bd.slot.spots&&bd.slot.spots.desk;if(!bd.im||!fl)return coverIn(R,base);
  const iw=bd.im.width,ih=bd.im.height,k=Math.max(W/iw,H/ih,(fy-R.y0)/(fl*ih),(R.y1-fy)/((1-fl)*ih));g.drawImage(bd.im,R.x0+(W-iw*k)/2,fy-fl*ih*k,iw*k,ih*k);}
 function deskScene(R,{focus=-1,pat=false,tight=false,top=R.y0,bot=R.y1}={}){const W=R.x1-R.x0,Hh=bot-top,mid=(R.x0+R.x1)/2;
  let h,fy,xs,pw,list;
  if(focus>=0){h=Math.min(Hh*(pat?1.05:1.2)*(W>Hh*2.2?1.15:1),W*(pat?.8:1.2));fy=top+Hh*.06+h;const x=pat?R.x0+W*.66:mid;xs=[0,1,2].map(j=>x+(j-focus)*Math.max(W*1.4,h*1.5));list=[focus];}
  else{h=Math.min(Hh*(tight?1.3:.9),W*.51);const sp=Math.min(W*.322,h*.74);fy=Math.max(top+Hh*.05+h,tight?0:top+Hh*.8);xs=[mid-sp,mid,mid+sp];list=[0,1,2];}
  g.save();g.beginPath();g.rect(R.x0,R.y0,W,R.y1-R.y0);g.clip();coverFloor(R,'set-podiums',fy);
  for(const i of list)podiumFloor(xs[i],fy,h,i);
  if(pat&&focus>=0)standIn('pat',xs[focus]-h*.62,fy,h*1.04,st.patPose||'talk');
  for(const i of list){const c=C[i];PEOPLE.contestant(g,s,c.who,xs[i],fy,h,{body:c.body,pose:c.pose||'stand',mood:c.mood||'normal',t:time,dir:pat?-1:xs[i]<mid-2?1:xs[i]>mid+2?-1:1,art:{img:WS.picture('body-'+(1+c.body%4)),mask:WS.picture('body-'+(1+c.body%4)+'-mask'),key:'wof'+(c.body%4),D:WS.bodyDef(1+c.body%4)},tag:c.short.toUpperCase()});}
  for(const i of list)podium(xs[i],fy,h,i,deskScore(C[i]),i===st.cur);
  g.restore();}
 // THE SPLIT SCREEN (the show's look for toss-ups, the speed-up and a player's turn): the contestants at the desk on top, the board
 // below; on a short wide screen (a phone on its side) the contestants on the left and the board on the right, so both stay big
 function splitShot(W,H,F){const FW=F.x1-F.x0,FH=F.y1-F.y0,side=FW>FH*2;let bx,by,bw,bh,sx,sy;
  if(side){const cx=Math.round(W*.4);deskScene({x0:0,y0:0,x1:cx,y1:H},{tight:true,top:F.y0,bot:F.y1});bx=cx;by=0;bw=W-cx;bh=H;}
  else{const cy=Math.round(F.y0+FH*.42);deskScene({x0:0,y0:0,x1:W,y1:cy},{tight:true,top:F.y0,bot:cy});bx=0;by=cy;bw=W;bh=H-cy;}
  g.save();g.beginPath();g.rect(bx,by,bw,bh);g.clip();coverIn({x0:bx,y0:by,x1:bx+bw,y1:by+bh},st.bonus?'set-bonus':'set-board');g.fillStyle='rgba(4,2,20,.25)';g.fillRect(bx,by,bw,bh);
  lastBoard=null;const y0=side?F.y0:by,y1=F.y1,band=y1-y0;drawBoard(bx+bw/2,y0+band*(side?.42:.44),bw*.94,band*(side?.62:.66));g.restore();
  g.fillStyle='#04020e';if(side){g.fillRect(bx-2,0,4,H);g.fillStyle='rgba(150,200,255,.6)';g.fillRect(bx+2,0,1,H);}else{g.fillRect(0,by-2,W,4);g.fillStyle='rgba(150,200,255,.6)';g.fillRect(0,by+2,W,1);}
  if(st.tossup){const ts=WS.picture('tossup-sign'),th=clamp(Math.min(H,W)*.07,22,46),tx=bx+bw/2,ty=side?F.y0+th*.6:by;if(ts){const tw=th*ts.width/ts.height;g.drawImage(ts,tx-tw/2,ty-th/2,tw,th);}else txt('TOSS-UP',tx,ty,th*.6,'#ffd54a',{stroke:'#2a0a5a'});}}
 // across the wheel at the three players (the spinner stirs it), then straight down on it (src/engines/wof/wheelShot.js)
 const WSH=createWheelShot({g,st,C,s,PEOPLE,coverFloor,podiumFloor,podium,score:deskScore,standIn});
 function drawWheelShot(W,H,F){// (no score bar here, like the show: the money is on the podiums)
  const bottom=F.y1,top=st.shot==='wheeltop',G=top?WSH.above(W,H,F,bottom,time):WSH.across(W,H,F,bottom),seat=clamp(st.cur,0,2),fs=clamp(Math.min(W*.06,H*.055),18,40);
  if(top&&(!st.spin||WSH.speed()<1.1)){const L=landedAt(seat),col=L.kind==='BANKRUPT'?'#ff6b6b':L.kind==='FREE PLAY'?'#d6ff38':'#ffe680',y=bottom-fs*1.2;g.save();g.font=`900 ${fs}px "SC Nunito",sans-serif`;const w=Math.min(W*.8,g.measureText(L.label).width+fs*1.6);g.fillStyle='rgba(8,5,36,.86)';g.strokeStyle=SEAT[seat].col;g.lineWidth=2.5;g.beginPath();g.roundRect(W/2-w/2,y-fs*.8,w,fs*1.6,fs*.8);g.fill();g.stroke();g.restore();txt(L.label,W/2,y+fs*.04,fs,col,{max:w*.86});}
  if(spinWait&&!st.grab&&!top){const y=G.cy+G.R*G.sq*.62,q=fs*.8;g.save();g.globalAlpha=.75+.25*Math.sin(time*4);txt('STIR IT! SWIPE THE WHEEL',G.cx,Math.min(y,bottom-q*2),q,'#fff',{stroke:'#120a40',max:W*.9});g.restore();}}
 function drawShot(W,H){const F=freeRect(W,H);shotOnly(W,H,F);
  if(st.banner&&st.shot!=='ad'&&st.shot!=='logo'){const b=st.banner,a=clamp((time-b.t)*4,0,1)*clamp((b.until-time)*3,0,1);if(a>0){g.save();g.globalAlpha=a;const fs=clamp(Math.min(W*.055,H*.06),18,44),by=F.y1-clamp((F.y1-F.y0)*.13,34,62)-fs*1.5;g.fillStyle='rgba(10,4,40,.82)';g.fillRect(0,by-fs*.85,W,fs*1.7);txt(b.text,W/2,by,fs,b.col||'#ffe680',{stroke:'#000',max:W*.94});g.restore();}}}
 function shotOnly(W,H,F){
  if(st.shot==='ad'&&adDraw){adDraw(g,W,H,time);return;}
  if(st.shot==='logo'){studio(W,H,'title-bg');logo(W/2,(F.y0+F.y1)/2,Math.min(W*.8,(F.y1-F.y0)*1.2,620));return;}
  if(st.shot==='wheel'||st.shot==='wheeltop'){drawWheelShot(W,H,F);return;}
  // a prize/envelope/car picture over the dimmed set (GPT's prize-trip has a plain cream band at the bottom for the name)
  if(st.shot==='show'){studio(W,H,'set-wide');g.fillStyle='rgba(8,4,30,.55)';g.fillRect(0,0,W,H);const pic=WS.picture(st.pic),S=WS.SLOTS[st.pic];const fs=clamp(Math.min(W*.06,H*.06),18,40);
   const bw=Math.min((F.x1-F.x0)*.92,(F.y1-F.y0-fs*3)*(S?S.w/S.h:1.6)),bh=S?bw*S.h/S.w:bw/1.6,bx=(F.x0+F.x1-bw)/2,by=F.y0+(F.y1-F.y0-bh-fs*2)/2;
   if(pic){const pp=clamp((time-st.t0)*3,0,1),sc=.9+.1*pp;g.save();g.globalAlpha=pp;g.translate(bx+bw/2,by+bh/2);g.scale(sc,sc);g.drawImage(pic,-bw/2,-bh/2,bw,bh);g.restore();}
   if(st.label){const band=st.pic==='prize-trip'&&pic;txt(st.label,W/2,band?by+bh*.89:by+bh+fs*1.1,band?bh*.08:fs,band?'#1a3a7a':'#ffe680',{stroke:band?null:'#2a0a5a',max:bw*.9});}return;}
  // Pat close-up (chest up) in front of the set
  if(st.shot==='patcu'){studio(W,H,'set-wide');const pic=WS.picture('pat-cu-'+(st.mood||'smile'));if(!pic){const h=Math.min((F.y1-F.y0)*.95,W*.8);standIn('pat',W*.5,F.y1+h*.25,h*1.3,'talk');return;}
   const sz=Math.min(H*.95,W*1.1);g.drawImage(pic,W/2-sz/2,H-sz,sz,sz);if(st.lt)lowerThird(F,st.lt[0],st.lt[1]);return;}
  if(st.shot==='host'){studio(W,H,'set-wide');const h=Math.min((F.y1-F.y0)*.86,W*.7),fy=F.y1-6;standIn('vanna',W*.62,fy,h*.98,st.vannaPose||'wave');standIn('pat',W*.4,fy,h,st.patPose||'welcome');if(st.lt)lowerThird(F,st.lt[0],st.lt[1]);return;}
  if(st.shot==='podiums'||st.shot==='player'||st.shot==='chat'){deskScene({x0:0,y0:0,x1:W,y1:H},{focus:st.shot==='podiums'?-1:st.focus,pat:st.shot==='chat',top:F.y0,bot:F.y1});if(st.lt)lowerThird(F,st.lt[0],st.lt[1]);return;}
  // a phone on its side while somebody types an answer: the keyboard on the left, the puzzle big on the right
  if(st.fill&&ui.classList.contains('side')){studio(W,H,st.bonus?'set-bonus':'set-board');g.fillStyle='rgba(4,2,20,.45)';g.fillRect(0,0,W,H);const x0=W*.5,y0=F.y0+6,y1=H-34;lastBoard=null;drawBoard((x0+W-10)/2,y0+(y1-y0)*.46,W-10-x0,(y1-y0)*.8);return;}
  if(st.shot==='split'){splitShot(W,H,F);return;}
  if(st.shot==='bonuswheel'){studio(W,H,'set-bonus');g.fillStyle='rgba(6,3,24,.4)';g.fillRect(0,0,W,H);const r=Math.min((F.x1-F.x0)*.42,(F.y1-F.y0)*.4);
   WA.drawBonusWheel(g,W/2,(F.y0+F.y1)/2+r*.08,r,st.bang||0,{labels:st.benvOpen?RU.BONUS_WHEEL:null,open:st.bspin?-1:(st.benv??-1)});return;}
  // board shot (+ Vanna, the scores). Laid out like the show: the board on the wall, Vanna standing on the stage floor in front of
  // it at the board's real size against her (bottom row at her waist, top row as high as she reaches), the floor of the picture
  // lined up with her feet; the scores over the bottom
  const sh=clamp((F.y1-F.y0)*.13,34,62),bot=F.y1-sh-6,top=F.y0+4,FW=F.x1-F.x0,ar=4/3,base=st.bonus?'set-bonus':'set-board';
  // her feet go on the top of the board's lit step in the picture (spots.vanna), kept above the scores
  const bd=WS.backdrop(base,W,H),vf=bd.slot&&bd.slot.spots&&bd.slot.spots.vanna;let feet=bot-4;
  if(bd.im&&vf){const k=Math.max(W/bd.im.width,H/bd.im.height);feet=Math.min(bot-4,(H-bd.im.height*k)/2+vf*bd.im.height*k);}
  const PITCH=vannaRows()?.25:.21,ROW3=.5,need=G=>{const p=G.th+G.gap;return G.h*.2+3*p+G.th/2+ROW3*p/PITCH;};
  const A=feet-top;let bw=FW*(FW>A*1.35?.84:.97),G0=boardGeom(null,bw,1e9,ar),n0=need(G0);if(n0>A){bw*=A/n0;G0=boardGeom(null,bw,1e9,ar);n0=need(G0);}
  const by0=feet-n0+G0.h*.2,cx=(F.x0+F.x1)/2,pitch=G0.th+G0.gap,vh=pitch/PITCH;
  if(bd.im&&vf)studioFloor(W,H,base,feet,'vanna');else studio(W,H,base);
  lastBoard=drawBoard(cx,by0+G0.h/2,bw,1e9,ar);lastBoard.cx=cx;lastBoard.y0=by0;lastBoard.vh=vh;
  if(vh>30)drawVanna(F,vh,feet);
  scoreStrip(F);
  if(st.tossup&&lastBoard){const ts=WS.picture('tossup-sign'),th=clamp(W*.05,20,44),ty=Math.max(top+th/2,lastBoard.y0-G0.tw*.6-th/2);if(ts){const tw=th*ts.width/ts.height;g.drawImage(ts,cx-tw/2,ty-th/2,tw,th);}else txt('TOSS-UP',cx,ty,th*.6,'#ffd54a',{stroke:'#2a0a5a'});}
  // riding the Express: the player in a square at the bottom right (like the show)
  if(st.express>=0){const q=Math.min(W*.3,(F.y1-F.y0)*.34),x1=F.x1-8,y1=bot-6,R2={x0:x1-q,y0:y1-q,x1,y1};deskScene(R2,{focus:st.express});g.strokeStyle='#ffd84a';g.lineWidth=3;g.strokeRect(R2.x0,R2.y0,q,q);}}
 s.frame((dt,t)=>{if(!s.alive)return;time=t;stepSpin(dt);stepBonus(dt);const W=s.W,H=s.H;g.save();try{drawShot(W,H);}catch(err){console.error(err);}g.restore();});
 const banner=(text,col,secs=1.6)=>{st.banner={text,col,t:time,until:time+secs};};
 // ================= THE WHEEL =================
 let spinWait=null,spinDrag=null;
 function stepSpin(dt){const gb=st.grab;if(gb)gb.k=Math.min(1,gb.k+(dt||1/60)*3.4);const sp=st.spin;if(!sp)return;const was=sp.t;sp.t+=(dt||1/60)*FAST;if(sp.t<0)return;if(was<=0)snd.sfx.whoosh();if(sp.t>TOTOP&&!sp.cut){sp.cut=true;if(st.shot==='wheel')cut('wheeltop');}
  const i=Math.min(sp.table.length-1,Math.floor(sp.t*120));st.angle=sp.table[i];
  const pt=RU.spotAt(st.wheel,st.angle,st.cur>=0?st.cur:0),peg=Math.floor(pt.i*3+pt.f*3);if(peg!==st.pointer){st.pointer=peg;snd.sfx.click(.8);}
  if(i>=sp.table.length-1){st.spin=null;sp.done();}}
 function stepBonus(dt){const b=st.bspin;if(!b)return;b.t+=(dt||1/60)*FAST;const i=Math.min(b.table.length-1,Math.floor(b.t*120));st.bang=b.table[i];const k=Math.floor(st.bang/(TAU/24));if(k!==b.k){b.k=k;snd.sfx.click(.5);}if(i>=b.table.length-1){st.bspin=null;b.done();}}
 const bonusTable=(a0,w0)=>{const out=[];let a=a0,w=w0;const dt=1/120;while(w>.02&&out.length<3000){w-=(.55+.06*w)*dt;a+=w*dt;out.push(a);}out.push(a);return out;};
 // the player (or Pat) leans over, takes the rim and sweeps it round; from = where the hands took hold (a finger already dragged it a bit)
 function spinWheel(w0,{seat=st.cur,pat=false}={}){return new Promise(res=>{const gb=st.grab;st.grab=null;st.patWheel=pat;st.spin={t:gb?0:-REACH,reach:REACH,from:gb?gb.from:st.angle,seat:pat?-1:seat,pat,table:spinTable(st.angle,w0),done:()=>{st.patWheel=false;res();}};});}
 // a human flicks the wheel (or taps SPIN); resolves with the start speed
 // the wheel follows the finger (and the player's hands follow the wheel) until it's let go
 function humanSpin(c){return new Promise(res=>{let fin=false;const cv=g.canvas,xy=ev=>{const r=cv.getBoundingClientRect();return [(ev.clientX-r.left)*s.W/r.width,(ev.clientY-r.top)*s.H/r.height];};
  const go=w=>{if(fin)return;fin=true;spinWait=null;spinDrag=null;for(const [n,f] of [['pointermove',move],['pointerup',up],['pointercancel',up]])cv.removeEventListener(n,f);clearPanel();res(w);};
  const move=ev=>{const d=spinDrag;if(!d)return;const [x,y]=xy(ev),a=WSH.fingerAngle(x,y);if(d.a==null){d.a=WSH.fingerAngle(...d.p0);d.from=st.angle;}let q=a-d.a;while(q>Math.PI)q-=TAU;while(q<-Math.PI)q+=TAU;d.a=a;d.sum=(d.sum||0)+q;if(!st.grab&&Math.abs(d.sum)>.03)st.grab={seat:c.i,from:d.from,k:0};if(st.grab)st.angle=d.from+clamp(d.sum,0,.8);};
  const up=ev=>{if(!spinDrag)return;const dx=ev.clientX-spinDrag.x,dy=ev.clientY-spinDrag.y,dtm=Math.max(40,performance.now()-spinDrag.t),d=Math.hypot(dx,dy);spinDrag=null;if(d<24||ev.type==='pointercancel'){if(st.grab)st.angle=st.grab.from;st.grab=null;return;}go(clamp(4.2+(d/dtm)*2.6,4.5,8.4));};
  spinWait={go};cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  ask({buttons:[['SPIN',1,false,'gold']],hintText:'Swipe the wheel, or tap SPIN'}).then(v=>{if(v)go(5+R()*3);});});}
 // ================= THE LETTERS =================
 const keyOf=c=>c.r*16+c.c;
 // light every tile with this letter, then Vanna turns them one by one
 async function reveal(ch,{quick=false}={}){const cells=st.lay.cells.filter(c=>c.ch===ch);st.called.add(ch);if(!cells.length)return 0;
  for(const c of cells){st.lit.add(keyOf(c));snd.sfx.ding();await nap(quick?160:420);}
  // Vanna walks over to each lit letter in turn and puts her palm on it; the letter turns under her hand (like the show)
  for(const c of cells){const v=st.vanna;v.tile={c:c.c,r:c.r,pose:rowPose(c.r)};v.arrived=false;
   const t0=time;while(!v.arrived&&time-t0<(quick?.9:2.2)&&time-(v.seen||0)<.25&&s.alive)await nap(40);
   v.pose=v.tile.pose;v.touchT=time;await nap(quick?140:300);st.lit.delete(keyOf(c));st.turned.add(keyOf(c));await nap(quick?60:160);}
  st.vanna.tile=null;
  st.vanna.pose='stand';return cells.length;}
 const letterCount=ch=>st.lay.cells.filter(c=>c.ch===ch).length;
 const consLeft=()=>[...RU.CONSONANTS].some(ch=>!st.called.has(ch)&&letterCount(ch));
 const vowelsLeft=()=>[...RU.VOWELS].some(ch=>!st.called.has(ch)&&letterCount(ch));
 const anyCon=()=>[...RU.CONSONANTS].some(ch=>!st.called.has(ch));
 const solvedNow=()=>RU.solved(st.lay.cells,st.called);
 function showAll(){for(const c of st.lay.cells)if(RU.isLetter(c.ch)){st.called.add(c.ch);st.turned.add(keyOf(c));}st.lit.clear();}
 // a human solves: tap the letters into the blanks in order (they show on the board in blue), then SOLVE
 async function humanSolve(timer=0,{cancel=true}={}){const blanks=st.lay.cells.filter(c=>RU.isLetter(c.ch)&&!st.turned.has(keyOf(c)));st.fill=new Map();ui.classList.toggle('side',s.W>s.H*1.6&&s.H<520);let k=0;
  const keys={rows:['QWERTYUIOP','ASDFGHJKL','ZXCVBNM⌫'],onKey:ch=>{if(ch==='⌫'){if(k>0){k--;st.fill.delete(keyOf(blanks[k]));}return;}if(k<blanks.length){st.fill.set(keyOf(blanks[k]),ch);k++;snd.sfx.tick();}}};
  const v=await ask({keys,buttons:[['SOLVE','go',false,'gold'],...(cancel?[['BACK','back']]:[])],timer,hintText:'Tap the letters into the blanks, then SOLVE'});
  const guess=blanks.map(b=>st.fill.get(keyOf(b))||'?').join('');st.fill=null;ui.classList.remove('side');if(v==='back')return null;
  return {ok:guess===blanks.map(b=>b.ch).join(''),timeout:v===null};}
 // the clock for typing an answer on a phone (owner, Dec 23: 10 seconds wasn't enough): time to think plus time for every blank
 const solveSecs=(base=20)=>base+Math.round(1.6*st.lay.cells.filter(c=>RU.isLetter(c.ch)&&!st.turned.has(keyOf(c))).length);
 // the contestants' poses (their own sheets: stand wave clap think point buzz spin1 spin2 cheer sad)
 const poseAll=(p='stand')=>{for(const o of C)o.pose=p;};
 const cheerFor=c=>{for(const o of C)o.pose=o===c?'cheer':'clap';};
 // ================= ONE TURN =================
 async function pickLetter(c,kind){if(c.human&&!AUTO()){const off=new Set(st.called);const list=kind==='vowel'?[...RU.VOWELS]:kind==='con'?[...RU.CONSONANTS]:[...RU.LETTERS];
   const v=await ask({keys:{list,off,cols:kind==='vowel'?5:9},hintText:kind==='vowel'?'Pick a vowel':'Call a consonant'});return v||list.find(x=>!off.has(x));}
  await nap(700+R()*700);return kind==='vowel'?RU.pickVowel(st.called,st.text,c.skill,R):RU.pickConsonant(st.called,st.text,c.skill,R);}
 async function cpuSolveRight(c){return R()<.75+c.skill*.24;}
 async function solveAttempt(c,{timer=0,cancel=true,shot='board'}={}){
  if(c.human&&!AUTO()){cut(shot);const r=await humanSolve(timer,{cancel});if(!r)return null;return r.ok;}
  c.pose='think';await nap(900);const ok=await cpuSolveRight(c);c.pose='point';caption(`<b>${e(c.short)}:</b> ${e(ok?st.text:wrongGuess())}`);await nap(1500);return ok;}
 function wrongGuess(){const w=st.text.split(' ');const i=Math.floor(R()*w.length);w[i]=w[i].split('').reverse().join('');return w.join(' ');}
 // money for a correct consonant
 async function wonLetter(c,n,value){const gain=value*n;c.round+=gain;if(gain)snd.sfx.ding();if(n>1||R()<.5)snd.crowd(n>=4?'cheer':'applause',.22+Math.min(4,n)*.06);await say(n>=4?'yes-4':n===3?'yes-3':n===2?'yes-2':'yes-1');if(R()<.22)await say('keep');}
 // the result of one turn: 'keep' | 'next' | 'won'
 async function takeTurn(c){st.cur=c.i;poseAll();
  while(s.alive){c.pose='stand';const canSpin=anyCon()&&consLeft()!==false&&[...RU.CONSONANTS].some(ch=>!st.called.has(ch)),canVowel=c.round>=250&&[...RU.VOWELS].some(v=>!st.called.has(v));
   if(solvedNow()){return await solveTurn(c,true);}
   let act;
   if(c.human&&!AUTO()){cut('split');caption(`<b>${e(c.short)}</b>, ${canSpin?'spin, buy a vowel or solve':'buy a vowel or solve'}.`);
    act=await ask({buttons:[['SPIN','spin',!canSpin,'gold'],['BUY A VOWEL $250','vowel',!canVowel,'blue'],['SOLVE','solve',false,'red']]});if(!act)return 'next';}
   else{cut(R()<.5?'player':'split',{focus:c.i});caption(`<b>${e(c.short)}</b> is thinking…`);c.pose='think';await nap(900+R()*600);const m=RU.cpuMove(st.text,st.lay.cells,st.called,c.round,c.skill,R);
    act=m.solve?'solve':m.vowel&&canVowel?'vowel':canSpin?'spin':canVowel?'vowel':'solve';}
   if(act==='solve')return await solveTurn(c,false);
   if(act==='vowel'){c.round-=250;caption(`<b>${e(c.short)}</b> buys a vowel.`);const v=await pickLetter(c,'vowel');c.pose='point';cut('board');caption(`<b>${e(c.short)}:</b> “${v}”`);
    const n=await reveal(v);if(!n){snd.sfx.buzz();await say('no');return await freeSave(c)?'keep':'next';}await nap(300);continue;}
   // SPIN
   caption(`<b>${e(c.short)}</b> spins.`);poseAll();let w0;cut('wheel');if(R()<.4)await say('spin');
   if(c.human&&!AUTO())w0=await humanSpin(c);else{await nap(500);w0=4.6+R()*3.4;}if(busy())return 'next';await spinWheel(w0);if(busy())return 'next';
   const L=landedAt(c.i),wi=L.i,wd=L.w;c.pose='stand';await nap(500);
   if(L.kind==='BANKRUPT'){await bankrupt(c);return 'next';}
   if(L.kind==='LOSE A TURN'){snd.sfx.buzz();snd.crowd('aww',.4);banner('LOSE A TURN','#fff');c.pose='sad';await say('lose');return await freeSave(c)?'keep':'next';}
   if(L.kind==='FREE PLAY'){await freePlay(c);continue;}
   const piece=wd.piece,mystery=piece==='MYSTERY'&&!st.myst.flipped,express=piece==='EXPRESS';
   let value=mystery||express||/MYSTERY-/.test(piece||'')?1000:wd.v||500;
   if(wd.top)await say('top');
   if(piece==='WILD CARD')await say('wild-land');
   if(piece==='GIFT TAG')await say('gift-land');
   if(piece==='PRIZE'){snd.cue('prize',{vol:.45});await say('prize');snd.musicOff(.8);}
   if(piece==='1/2 CAR')await say('car-land');
   if(piece==='MILLION')await say('million-land');
   if(mystery)await say('mystery-land');
   if(express)await say('express-land');
   // the letter is called looking at the puzzle, not at the wheel
   if(c.human&&!AUTO()){await nap(500);cut('board');caption(`<b>${e(c.short)}</b>, ${money(value)} a letter. Call a consonant.`);}
   const ch=await pickLetter(c,'con');if(busy())return 'next';c.pose='point';cut('board');caption(`<b>${e(c.short)}:</b> “${ch}”`);
   if(st.called.has(ch)){snd.sfx.buzz();await say('called');return 'next';}
   const n=await reveal(ch);
   if(!n){snd.sfx.buzz();await say(R()<.5?'no':'no-2');return await freeSave(c)?'keep':'next';}
   await wonLetter(c,n,value);
   if(piece&&await takePiece(c,wi,piece)==='next')return 'next';
   if(express&&consLeft()&&await hopAboard(c)){const r=await expressRide(c);if(r)return r;}}
  return 'next';}
 // BANKRUPT: the round's money, the trip, the gift tag, the wild card and the Million go
 async function bankrupt(c){const hadMillion=c.million;snd.sfx.bankrupt();snd.crowd('aww',.5);c.round=0;c.prize=null;c.gift=0;c.wild=false;c.million=false;c.mood='sad';c.pose='sad';banner('BANKRUPT','#ff6b6b');await nap(700);cut('patcu',{mood:'wince'});await say(hadMillion?'million-lost':'bankrupt');c.mood='normal';c.pose='stand';}
 // FREE PLAY: a consonant for $500 a letter, or a free vowel, or solve; a miss doesn't cost the turn
 async function freePlay(c){snd.sfx.ding();banner('FREE PLAY','#d6ff38');await say('free-play');
  const hasCon=[...RU.CONSONANTS].some(ch=>!st.called.has(ch)),hasVow=[...RU.VOWELS].some(ch=>!st.called.has(ch));let kind;
  if(c.human&&!AUTO()){cut('board');kind=await ask({buttons:[['CONSONANT $500','con',!hasCon,'gold'],['FREE VOWEL','vowel',!hasVow,'blue'],['SOLVE','solve',false,'red']]});}
  else kind=hasCon&&consLeft()?'con':hasVow&&vowelsLeft()?'vowel':hasCon?'con':'vowel';
  if(kind==='solve'){const r=await solveTurn(c,false);if(r==='won')st.freeWon=c.i;return;}
  const ch=await pickLetter(c,kind);if(busy())return;c.pose='point';cut('board');caption(`<b>${e(c.short)}:</b> “${ch}”`);if(st.called.has(ch))return;
  const n=await reveal(ch);if(!n){snd.sfx.buzz();await say('free-miss');return;}if(kind==='con')await wonLetter(c,n,500);}
 // a piece on the wedge the player called a right letter on
 async function takePiece(c,wi,piece){const w=st.wheel[wi];
  if(piece==='WILD CARD'){c.wild=true;w.piece=null;banner('WILD CARD','#ffd54a');await say('wild');}
  else if(piece==='GIFT TAG'){c.gift=1000;w.piece=null;banner('GIFT TAG $1,000','#9fd0ff');await say('gift-take');}
  else if(piece==='PRIZE'){c.prize=PRIZE;w.piece=null;banner(PRIZE.name,'#9ff0ff');}
  else if(piece==='1/2 CAR'){c.halfCar=(c.halfCar||0)+1;w.piece=null;banner(c.halfCar>=2?'BOTH HALVES OF THE CAR!':'½ CAR','#ff9a9a');await say(c.halfCar>=2?'car-both':'car-half');}
  else if(piece==='MILLION'){c.million=true;w.piece=null;snd.crowd('ooh',.5);banner('THE MILLION DOLLAR WEDGE','#b6ff5a',2.2);await say('million-take');}
  else if(piece==='MYSTERY'&&!st.myst.flipped){let flip;
   await say('mystery-ask');
   if(c.human&&!AUTO()){cut('wheeltop');caption('Flip the Mystery Wedge? $10,000 or BANKRUPT.');flip=await ask({buttons:[['FLIP IT',1,false,'red'],['NO THANKS',0,false,'blue']]});}
   else{await nap(900);flip=c.round<2500&&R()<.5;}
   if(flip){st.myst.flipped=true;const won=wi===st.myst.wedges[st.myst.win];snd.crowd('ooh',.5);cut('wheeltop');await nap(900);w.piece=won?'MYSTERY-10000':'MYSTERY-BANKRUPT';
    if(won){c.round+=10000;snd.sfx.ding();snd.crowd('cheer',.6);banner('$10,000!','#7dff5a',2.2);await say('mystery-win');}else{await bankrupt(c);return 'next';}}
   else await say('mystery-safe');}
  return 'keep';}
 // the Express: after a right consonant on it, ride: consonants $1,000 each, vowels $250, solve; one miss = BANKRUPT
 async function hopAboard(c){await say('express-ask');if(c.human&&!AUTO()){cut('board');caption('All aboard the Express? $1,000 a consonant, no spinning. One miss and it\'s BANKRUPT.');return !!await ask({buttons:[['ALL ABOARD',1,false,'red'],['NO, SPIN',0,false,'blue']]});}
  await nap(800);return c.skill>.5&&R()<.6;}
 async function expressRide(c){st.express=c.i;try{return await expressRun(c);}finally{st.express=-1;}}
 async function expressRun(c){banner('ALL ABOARD THE EXPRESS!','#ffd84a',2);snd.crowd('cheer',.4);await say('express-go');
  while(s.alive){if(solvedNow())return await solveTurn(c,true);const canCon=[...RU.CONSONANTS].some(ch=>!st.called.has(ch)),canVowel=c.round>=250&&[...RU.VOWELS].some(v=>!st.called.has(v));let act;
   if(c.human&&!AUTO()){cut('board');act=await ask({buttons:[['CONSONANT $1,000','con',!canCon,'gold'],['BUY A VOWEL $250','vowel',!canVowel,'blue'],['SOLVE','solve',false,'red']]});if(!act)return 'next';}
   else{const m=RU.cpuMove(st.text,st.lay.cells,st.called,c.round,c.skill,R);act=m.solve||!canCon&&!canVowel?'solve':m.vowel&&canVowel?'vowel':canCon&&consLeft()?'con':canVowel?'vowel':'solve';await nap(600);}
   if(act==='solve')return await solveTurn(c,false);
   if(act==='vowel')c.round-=250;
   const ch=await pickLetter(c,act);if(busy())return 'next';c.pose='point';cut('board');caption(`<b>${e(c.short)}:</b> “${ch}”`);
   const n=st.called.has(ch)?0:await reveal(ch);if(!n){snd.sfx.buzz();await say('express-off');await bankrupt(c);return 'next';}
   if(act==='con')await wonLetter(c,n,1000);}
  return 'next';}
 // a Free Spin keeps the turn after a miss
 async function freeSave(c){if(!c.free)return false;c.free--;await line('You have a free spin. Keep going.',1600);return true;}
 async function solveTurn(c,forced){if(forced){caption(`<b>${e(c.short)}</b> solves it.`);await nap(600);}else if(!(c.human&&!AUTO()))await say('solve');
  const ok=forced?true:await solveAttempt(c);if(ok===null)return 'keep';
  if(ok){showAll();return 'won';}snd.sfx.buzz();snd.crowd('aww',.45);c.pose='sad';cut('chat',{focus:c.i,patPose:'sorry'});await say('wrong');return 'next';}
 async function roundWon(c){snd.sfx.chime();snd.cue('solve',{vol:.8});snd.crowd('cheer',.55);c.mood='win';cheerFor(c);cut('player',{focus:c.i,lt:[c.short.toUpperCase(),'solves the puzzle!']});
  let amt=Math.max(1000,c.round);const min=c.round<1000;if(st.prizePuzzle&&!c.prize)c.prize=PRIZE_PUZZLE;if(c.prize){amt+=c.prize.v;c.wonPrize=true;}if(c.gift)amt+=c.gift;const car=(c.halfCar||0)>=2&&!c.wonCar;if(car){amt+=20000;c.wonCar=true;c.halfCar=0;}await say(R()<.5?'right':'right-2');if(min)await say('house-min');
  c.bank+=amt;if(c.prize){cut('show',{pic:'prize-trip',label:c.prize.name});await nap(600);}if(c.prize)await say('trip-win');else{cut('host',{patPose:'clap',vannaPose:'clap'});}banner(`${c.short.toUpperCase()} WINS ${money(amt)}`,'#7dff5a',2.2);
  if(car){banner('AND THE CAR!','#ffd54a',2.2);snd.crowd('cheer',.6);await say('car-win');}
  for(const o of C){o.round=0;o.prize=null;o.gift=0;o.mood='normal';}c.mood='normal';poseAll();await nap(1400);}
 // ================= TOSS-UP =================
 async function tossUp(value,{only=null}={}){const p=nextPuzzle(22);setPuzzle(p);st.tossup=true;st.cur=-1;st.inRound=false;cut('split');snd.cue('sting',{vol:.6});
  await say(only?'toss-tie':value>=3000?'toss-4':value>=2000?'toss-3':st.tossNo++?'toss-2':'toss-1');caption(`<b>Toss-up · ${money(value)}</b> · ${e(p.cat)}`);
  const order=shuffle(st.lay.cells.filter(c=>RU.isLetter(c.ch)),s.random),total=order.length,locked=new Set(only?C.filter(c=>!only.includes(c)).map(c=>c.i):[]);let i=0,winner=-1,buzz=null;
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
    const ok=await solveAttempt(c,{timer:c.human&&!AUTO()?solveSecs():0,cancel:false});cut('split');
    if(ok){showAll();snd.sfx.chime();snd.cue('solve',{vol:.8});snd.crowd('applause',.5);cheerFor(c);await say('toss-right');c.bank+=value;c.mood='win';banner(`${c.short.toUpperCase()} +${money(value)}`,'#7dff5a');await nap(1200);c.mood='normal';winner=who;break;}
    snd.sfx.buzz();snd.crowd('aww',.35);c.pose='sad';await say('toss-wrong');locked.add(who);if(locked.size>=3)break;cut('split');snd.bed('tossup',.35);continue;}
   if(i<total){const c=order[i];st.called.add(c.ch);st.turned.add(keyOf(c));snd.sfx.pop();}i++;
   if(i>total){break;}}
  clearPanel();snd.musicOff(.2);if(winner<0){showAll();await say('toss-none');await nap(1200);}poseAll();st.tossup=false;return winner;}
 function endRound(){st.inRound=false;st.mysteryRound=st.prizePuzzle=false;st.express=-1;}
 function setPuzzle(p){st.cat=p.cat;st.text=p.text;st.lay=RU.layout(p.text)||RU.layout('WHEEL OF FORTUNE');st.called=new Set();st.lit.clear();st.turned=new Set();st.fill=null;}
 // ================= A ROUND =================
 async function playRound(r,starter,{speedAt=0}={}){st.round=r;st.wheel=RU.makeWheel(r);st.wo={};{const ms=st.wheel.map((w,i)=>w.piece==='MYSTERY'?i:-1).filter(i=>i>=0);st.myst={wedges:ms,win:Math.floor(R()*Math.max(1,ms.length)),flipped:false};}wheelCache.key=null;const p=nextPuzzle();setPuzzle(p);
  st.inRound=true;st.mysteryRound=r===1;st.prizePuzzle=r===2;st.express=-1;
  st.cur=starter;if(r===0)cut('host',{patPose:'point'});else cut('board');snd.cue('sting',{vol:.6});if(st.prizePuzzle){snd.sfx.chime();await nap(250);snd.sfx.chime();}
  if(r===0){await say('vanna-trip');cut('board');}await say(r===1?'round-2':r===2?'round-3':r===3?'round-4':'round');
  if(r===1)await say('mystery-round');if(r===2){await say('prize-puzzle');await say('express-round');}caption(`<b>${e(p.cat)}</b>`);if(/^BEFORE/.test(p.cat))await say('cat-ba');await nap(800);
  let cur=starter,turns=0;
  while(s.alive){if(speedAt&&turns>=speedAt){return await speedUp(cur);}
   const res=await takeTurn(C[cur]);if(busy())return -1;
   if(res==='won'){await roundWon(C[cur]);endRound();return cur;}
   if(res==='next'){cur=(cur+1)%3;turns++;st.cur=cur;if(R()<.3&&!(C[cur].human&&!AUTO()))await say('your-turn');}}
  return -1;}
 // ================= THE SPEED-UP =================
 async function speedUp(cur){snd.musicOff(.2);snd.cue('sting',{vol:.6});snd.sfx.bell();cut('host',{patPose:'talk'});await say('bell');
  st.cur=0;st.patWheel=true;cut('wheel');await say('pat-spin');let wd;for(let k=0;k<6;k++){cut('wheel');await spinWheel(4.6+R()*2.5,{pat:true});const L=landedAt(0);wd=L.kind==='cash'?{v:L.w.v}:{};if(wd.v)break;await nap(400);}
  const value=(wd&&wd.v||1000)+1000;banner(`${money(value)} A LETTER`,'#ffe680',2);await nap(1200);cut('split');
  while(s.alive){const c=C[cur];st.cur=cur;
   if(solvedNow()){await roundWon(c);endRound();return cur;}
   const hasCon=[...RU.CONSONANTS].some(ch=>!st.called.has(ch)),hasVow=[...RU.VOWELS].some(ch=>!st.called.has(ch));
   let ch;if(c.human&&!AUTO()){caption(`<b>${e(c.short)}</b>, ${e(money(value))} a consonant. Call a letter.`);ch=await pickLetter(c,'any');}
   else{await nap(700);ch=hasCon&&(consLeft()||!vowelsLeft())?RU.pickConsonant(st.called,st.text,c.skill,R):RU.pickVowel(st.called,st.text,c.skill,R);}
   caption(`<b>${e(c.short)}:</b> “${ch}”`);poseAll();c.pose='point';
   if(st.called.has(ch)){snd.sfx.buzz();cur=(cur+1)%3;continue;}
   const n=await reveal(ch,{quick:true});const vow=RU.VOWELS.includes(ch);if(n&&!vow)c.round+=value*n;
   if(!n){snd.sfx.buzz();await say('no');cur=(cur+1)%3;continue;}
   if(vow&&!st.saidVowel){st.saidVowel=true;await say('speed-vowel');}
   if(solvedNow()){await roundWon(c);endRound();return cur;}
   // three seconds to solve
   let go=false;if(c.human&&!AUTO()){go=await ask({buttons:[['SOLVE','y',false,'red']],timer:6,hintText:'Know it? Solve it!'})==='y';}
   else{const m=RU.cpuMove(st.text,st.lay.cells,st.called,0,c.skill,R);go=!!m.solve;await nap(500);}
   if(go){const ok=await solveAttempt(c,{timer:c.human&&!AUTO()?solveSecs():0,cancel:false});cut('split');if(ok){showAll();await roundWon(c);endRound();return cur;}snd.sfx.buzz();await say('wrong');}
   cur=(cur+1)%3;}
  return -1;}
 // ================= THE BONUS ROUND =================
 async function bonusRound(c){st.bonus=true;st.cur=c.i;cut('host',{patPose:'welcome'});snd.cue('win',{vol:.7});snd.crowd('applause',.5);await say('bonus-intro');
  // the bonus wheel: 24 envelopes, the player spins it
  cut('bonuswheel');st.benv=-1;st.benvOpen=false;await say('bonus-wheel');if(c.million)await say('bonus-million');
  if(c.human&&!AUTO())await ask({buttons:[['SPIN THE BONUS WHEEL',1,false,'gold']]});else{await say('bonus-spin');await nap(500);}
  snd.sfx.whoosh();await new Promise(res=>{st.bspin={t:0,k:-1,table:bonusTable(st.bang||0,3+R()*2.4),done:res};});if(busy())return false;
  {const n=24,sw=TAU/n;st.benv=((Math.round(-st.bang/sw)%n)+n)%n;}const prize=RU.bonusPrize(RU.BONUS_WHEEL[st.benv],!!c.million);
  await nap(900);st.env=prize;cut('show',{pic:'bonus-envelope',label:'THE ENVELOPE'});await nap(1300);
  const bp=bonusP[0];setPuzzle({cat:bp[0],text:bp[1]});cut('board');snd.bed('think',.3);await say('bonus-rstlne');
  for(const ch of 'RSTLNE'){await reveal(ch,{quick:true});}
  await say('bonus-pick');const picks=[];const need=[['con',3+(c.wild?1:0)],['vowel',1]];
  if(c.wild)await say('bonus-wild');
  for(const [kind,n] of need)for(let k=0;k<n;k++){let ch;do{ch=await pickLetter(c,kind);}while(st.called.has(ch)&&s.alive&&(c.human&&!AUTO()));if(st.called.has(ch))continue;picks.push(ch);st.called.add(ch);caption(`<b>${e(c.short)}:</b> ${picks.join(' ')}`);}
  for(const ch of picks){st.called.delete(ch);await reveal(ch,{quick:true});}
  await say('bonus-go');snd.musicOff(.2);snd.cue('think',{vol:.35,loop:true});
  let ok;if(c.human&&!AUTO()){const r=await humanSolve(solveSecs(20),{cancel:false});ok=!!(r&&r.ok);}else{const left=RU.blanksLeft(st.lay.cells,st.called)/Math.max(1,st.lay.cells.length);await nap(2500);ok=R()<.9-left*1.2+c.skill*.2;}
  snd.musicOff(.1);showAll();
  c.pose=ok?'cheer':'sad';if(ok){snd.cue('win',{vol:.8});snd.crowd('cheer',.55);await say('bonus-win');}else{snd.sfx.buzz();snd.crowd('aww',.45);await say('bonus-lose');}
  cut('patcu',{mood:'talk'});await say('bonus-open');cut('show',{pic:prize.car?'bonus-car':'bonus-envelope',label:prize.label});banner(prize.label,ok?'#7dff5a':'#ffb0b0',3);caption(`The envelope: <b>${e(prize.label)}</b>${ok?'':' (it would have been)'}`);await nap(2600);
  if(ok)c.bank+=prize.v;st.bonus=false;return ok;}
 // ================= COMMERCIAL =================
 async function commercial(){if(board)return;cut('host',{patPose:'talk'});await say(R()<.5?'vanna-bumper':'break');cut('logo');snd.musicOff(.3);
  const CM=require('src/engines/gameshow/commercials.js'),pick=CM.pickSpot({airs:'wof',rand:R});const setDraw=fn=>{cut('ad');adDraw=fn;};
  if(pick.spot)await CM.playSpot(pick.spot,{setDraw,wait:nap,alive:()=>s.alive});else await CM.playTpirAd(CM.nextTpirAd(R),{setDraw,wait:nap,alive:()=>s.alive});
  adDraw=null;if(busy())return;snd.cue('back',{vol:.55});snd.crowd('applause',.35);
  st.lay=null;st.cat='';Object.assign(st.vanna,{x:.5,to:.5,tile:null,pose:'wave',hold:true});cut('board');await nap(2200);st.vanna.pose='stand';st.vanna.hold=false;cut('patcu',{mood:'smile'});await say('back');}
 // ================= THE INTERVIEWS (after the first toss-up: Pat chats with each player, the toss-up winner first) =================
 const ANSWERS=["I'm a teacher, and I've watched this show my whole life!","My whole family is here. Hi, everybody!","I'd take my mom somewhere warm.","I collect old lunch boxes. Over three hundred of them!","I'm getting married in June!","I'd pay off the car, then buy another car."];
 async function interviews(first){cut('host',{patPose:'talk'});await say('chat-1');const qs=shuffle(['chat-q1','chat-q2','chat-q3','chat-q4'],R);
  for(let k=0;k<3;k++){if(busy())return;const c=C[(first+k)%3];c.pose='stand';cut('chat',{focus:c.i,patPose:'talk',lt:[c.name,c.player>=0?`Player ${c.player+1}`:`from ${c.home}`]});await say(qs[k]);if(busy())return;
   const q=quoteOf(c.player>=0?s.players[c.player].character:c.id,R)||ANSWERS[Math.floor(R()*ANSWERS.length)];c.pose='point';st.patPose='hands';caption(`<b>${e(c.short)}:</b> “${e(q)}”`);await nap(Math.min(3600,1300+q.length*40));
   c.pose='clap';st.patPose='laugh';snd.crowd('applause',.3);await say(`react-${1+Math.floor(R()*4)}`);c.pose='stand';st.patPose='talk';}
  cut('host',{patPose:'talk'});await say('chat-end');}
 // ================= THE SHOW =================
 s.debug={get st(){return st;},C,cut:(n,o={})=>cut(n,{...o,force:true}),hold(v=true){held=v;},skip(){hurry=true;},get phase(){return st.shot;},/* is Vanna standing in front of the letters? */vannaBlocks(){const v=st.vanna,b=lastBoard;return st.shot==='board'&&!!b&&v.px!=null&&!v.tile&&v.px-v.half<b.x0+b.G.w&&v.px+v.half>b.x0;},solve(){showAll();}};
 await WS.ready(['podium-red','podium-yellow','podium-blue','logo','title-bg','set-board','board-frame','tile-blank','tile-empty','tile-lit','category','pat-welcome','vanna-stand','body-1','body-2','body-3','body-4'],6000);
 // THE OPEN (the real show): the chant over the logo, the theme, the announcer introduces the three contestants at the desk, then
 // "here are the stars of our show", Pat and Vanna walk out
 // (owner, Dec 24: the house goes wild the moment the chant is over; it used to go dead silent there)
 cut('logo');snd.crowd('chant-1',.85);await nap(3850);if(busy())return;snd.roar(1);await nap(300);if(busy())return;snd.cue('theme',{vol:.7,from:1.1});await nap(2900);if(busy())return;snd.crowdTo(.4,.8);await say('ann-intro');
 for(const [k,c] of C.entries()){if(busy())return;c.pose='wave';cut('player',{focus:c.i,lt:[c.name,c.player>=0?`Player ${c.player+1}`:`from ${c.home}`]});snd.crowd('applause',.3);await say('ann-c'+(k+1));if(busy())return;caption(`<b>Announcer:</b> ${e(c.name)}!`);await snd.name(c.name);await nap(500);c.pose='stand';}
 if(busy())return;cut('podiums');await say('ann-stars');if(busy())return;
 cut('host',{patPose:'welcome'});snd.crowd('applause',.5);await nap(900);await say('hello');if(busy())return;await say('welcome');if(busy())return;await say('open-1');if(busy())return;snd.musicOff(.4);
 // the episode: $1,000 toss-up, the interviews, $2,000 toss-up, Round 1, a break, the Mystery Round, the Prize Puzzle (+ Express),
 // $3,000 toss-up, Round 4 into the Speed-Up. On the board: one toss-up and a round
 const plan=board?[['toss',1000],['round',0,{speedAt:4}]]:[['toss',1000],['chat'],['toss',2000],['round',0],['ad'],['round',1],['round',2],['toss',3000],['round',3,{speedAt:3}]];
 let starter=0,first=-1;for(const [kind,v,o] of plan){if(busy())return;
  if(kind==='toss'){const w=await tossUp(v);if(first<0)first=Math.max(0,w);starter=w>=0?w:starter;}
  else if(kind==='chat')await interviews(Math.max(0,first));
  else if(kind==='ad')await commercial();
  else{await playRound(v,starter,o||{});endRound();starter=(starter+1)%3;}
  s.setScores?.(s.players.map((_,i)=>C[i].bank));}
 // a tie at the top: a $1,000 toss-up for the tied players only
 if(!busy()){const best=Math.max(...C.map(c=>c.bank)),tied=C.filter(c=>c.bank===best);if(tied.length>1&&best>0)await tossUp(1000,{only:tied});}
 if(busy())return;
 // the champion
 const top=C.reduce((a,b)=>b.bank>a.bank?b:a,C[0]);cheerFor(top);cut('player',{focus:top.i,lt:[top.short.toUpperCase(),'today\'s champion, '+money(top.bank)]});snd.cue('win',{vol:.75});snd.crowd('cheer',.5);await say(top.wonPrize?'total-prizes':'total');
 {const rest=C.filter(c=>c!==top).sort((a,b)=>b.bank-a.bank);for(const [k,c] of rest.entries()){if(busy())return;if(k===0&&!c.bank)continue;
  c.pose='wave';cut('player',{focus:c.i,lt:[c.short.toUpperCase(),money(c.bank)]});await say(k===0?'second':'thanks');}}
 if(!board&&top.player>=0&&s.alive)await bonusRound(top);
 if(busy())return;cut('host',{patPose:'bye'});snd.cue('theme',{vol:.6,from:1.1});snd.crowd('applause',.45);await say('bye');await nap(800);
 const scores=s.players.map((_,i)=>C[i].bank);
 if(s.solo?.alone&&top===C[0]&&top.bank>0)s.solo.won=true;
 s.finish(scores,s.players.map((p,i)=>`${p.name} ${money(C[i].bank)}`).join(' · ')+(top.player<0?` · ${top.short} took the show with ${money(top.bank)}.`:'.'));}
Object.assign(exports,{wheelOfFortune});
