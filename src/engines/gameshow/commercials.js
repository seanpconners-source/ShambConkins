// COMMERCIAL BREAKS for the game shows (owner, Dec 20): the break picks ONE spot (owner, Dec 9: one good spot per break) from
// a mix of fake movie trailers for other ShambConkins games (src/data/commercials.js), The Price Is Right's own goofy ads
// (src/data/tpirAds.js, shown by the show's own code) and the other show's promo. Spots seen lately come last (localStorage
// sc-cm-seen). A trailer = letterboxed Arcade art with a slow push, black title cards, the trailer voice (cm-<id>-<n>), a synth
// music bed in the trailer's style, the logo + tag line + a rating box at the end. Engine agnostic:
//   const brk=CM.pickSpot({airs:'tpir'|'wm',rand,used,adOK}) -> {kind:'trailer'|'promo'|'ad', spot}
//   await CM.playSpot(spot,{setDraw:fn=>..., wait:ms=>..., alive:()=>bool})   (fn = draw(g,W,H,t) for the show's own canvas)
const {Audio,audioContext}=require('src/gameAudio.js');
const {CM_TRAILERS,CM_PROMOS,spotById,bedCredit}=require("src/data/commercials.js");
let USERP={};try{USERP=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
const storeRef=()=>{try{return require("src/state.js").store;}catch{return null;}};
const soundOn=()=>{const st=storeRef();return st?!!st.profile?.settings?.sound:true;};
const SEEN='sc-cm-seen';
const seenList=()=>{try{return JSON.parse(localStorage.getItem(SEEN)||'[]');}catch{return [];}};
function markSeen(id){try{const l=seenList().filter(x=>x!==id);l.push(id);localStorage.setItem(SEEN,JSON.stringify(l.slice(-40)));}catch{}}
// unseen first, then oldest seen; a little randomness among the unseen
function freshest(list,rand,used=new Set()){const seen=seenList(),pool=list.filter(x=>!used.has(x.id));if(!pool.length)return list[Math.floor(rand()*list.length)];
 const un=pool.filter(x=>!seen.includes(x.id));if(un.length)return un[Math.floor(rand()*un.length)];return pool.slice().sort((a,b)=>seen.indexOf(a.id)-seen.indexOf(b.id))[0];}
// Which spot runs in this break. airs = the show we're in. adOK = that show has its own ads to offer (TPIR: tpirAds).
// Mix (owner: "a mix ... so it's not all just trailers"): TPIR = its ad 50%, trailer 35%, Millionaire promo 15% (once a show);
// Millionaire = trailer 50%, a TPIR ad 30%, TPIR promo 20% (once a show).
function pickSpot({airs='tpir',rand=Math.random,used=new Set(),adOK=true,fresh=true}={}){if(globalThis.__cmForce){const f=globalThis.__cmForce;return f==='ad'?{kind:'ad'}:{kind:spotById(f)?.kind||'trailer',spot:spotById(f)};}// tests
const r=rand(),airsOn=p=>Array.isArray(p.airs)?p.airs.includes(airs):p.airs===airs,promos=CM_PROMOS.filter(p=>airsOn(p)&&!used.has(p.id)),promo=promos.length?promos[Math.floor(rand()*promos.length)]:null;
 const [pAd,pTr]=airs==='tpir'?[.5,.85]:[.3,.8];
 if(r<pAd&&adOK)return {kind:'ad'};
 if(r>=pTr&&promo)return {kind:'promo',spot:promo};
 return {kind:'trailer',spot:fresh?freshest(CM_TRAILERS,rand,used):pickAny(CM_TRAILERS,rand,used)};}
const pickAny=(list,rand,used)=>{const p=list.filter(x=>!used.has(x.id));const l=p.length?p:list;return l[Math.floor(rand()*l.length)];};
// ---- pictures ----
const IMG={};
function pic(key){const url=USERP[key];if(!url||typeof Image==='undefined')return null;let e=IMG[key];if(!e){e=IMG[key]={img:new Image(),ok:false};e.img.onload=()=>{e.ok=true;};e.img.src=url;}return e.ok?e.img:null;}
// gameplay clips (assets/clips/<spot>-<n>.webm, tools/gameshow/record-clips.mjs): muted looping <video>s drawn into the canvas
const VID={};
function clip(key){const url=USERP[key];if(!url||typeof document==='undefined')return null;let v=VID[key];
 if(!v){v=VID[key]=document.createElement('video');v.muted=true;v.playsInline=true;v.loop=true;v.preload='auto';v.src=url;v.load?.();}return v;}
const clipsOf=spot=>[1,2,3].map(n=>'clip:'+spot.id+'-'+n).filter(k=>USERP[k]);
function showClip(g,key,x,y,w,h){const v=clip(key);if(!v)return false;if(v.paused)v.play?.().catch(()=>{});if(v.readyState<2||!v.videoWidth)return false;
 const k=Math.max(w/v.videoWidth,h/v.videoHeight),iw=v.videoWidth*k,ih=v.videoHeight*k;g.drawImage(v,x+(w-iw)/2,y+(h-ih)/2,iw,ih);return true;}
function want(spot){if(spot.scene){require("src/engines/gameshow/promoScenes.js").load(spot.scene,globalThis.innerWidth||800,globalThis.innerHeight||800);return;}pic('keyart:'+spot.art);pic('keyart:'+spot.art+'-logo');for(const k of clipsOf(spot))clip(k);}
// ---- sound: voice lines as <audio>, beds = a recording (shows) or a small synth (trailers) ----
const ctx=()=>audioContext();
function playFile(key,vol=1){if(!soundOn())return null;const url=USERP['music:'+key];if(!url||typeof Audio==='undefined')return null;const a=new Audio(url);a.volume=vol;a.play().catch(()=>{});return a;}
function lineAudio(spot,n){return playFile(`cm-${spot.id}-${n}`,1);}
function endOf(a,fallbackMs){return new Promise(res=>{if(!a){setTimeout(res,fallbackMs);return;}let done=false;const fin=()=>{if(!done){done=true;res();}};
 a.addEventListener('ended',fin,{once:true});a.addEventListener('error',()=>setTimeout(fin,fallbackMs),{once:true});});}
// the asset keys of one break ({spot} or {ad:id}): the show gets them on the phone before it starts (session.getReady)
function breakKeys(b){if(!b)return [];const all=Object.keys(USERP);if(b.ad){const {AD_BY}=require('src/data/tpirAds.js');return all.filter(k=>k==='show:ad-'+b.ad||k.startsWith(`music:tpir-v-ep-ad-${b.ad}-`));}
 const s=b.spot;if(!s)return [];return all.filter(k=>k.startsWith(`music:cm-${s.id}-`)||k==='keyart:'+s.art||k==='keyart:'+s.art+'-logo'||k===`music:${s.music}`||k.startsWith('clip:'+s.id+'-'));}
// a break picked ahead of time: {spot} or {ad:id}; and playing one
function pickBreak(opts){const b=pickSpot(opts);return b.spot?{spot:b.spot}:{ad:nextTpirAd(opts?.rand)};}
const playBreak=(b,o)=>b.spot?playSpot(b.spot,o):playTpirAd(b.ad,o);
// synth beds: action = low pulse + taiko hits + brass swell; family = bells + soft pad (major); horror = drone + heartbeat + shriek
function synthBed(style){const a=soundOn()?ctx():null;if(!a)return {stop(){}};const out=a.createGain();out.gain.value=0;out.connect(a.destination);const t0=a.currentTime;
 out.gain.linearRampToValueAtTime(.22,t0+.8);const nodes=[];let alive=true;const tm=[];
 const osc=(type,f,g0,at=0,dur=99,dest=out)=>{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.value=g0;o.connect(g);g.connect(dest);o.start(a.currentTime+at);o.stop(a.currentTime+at+dur);nodes.push(o);return {o,g};};
 const hit=(at,f=55,dec=.6,vol=1)=>{const {o,g}=osc('sine',f*2.2,0,at,dec+.1);const t=a.currentTime+at;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dec);o.frequency.setValueAtTime(f*2.2,t);o.frequency.exponentialRampToValueAtTime(f,t+.12);};
 if(style==='action'){const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(out);
  [55,82.4,110].forEach((f,i)=>osc('sawtooth',f,.08-i*.02,0,99,lp));
  const beat=()=>{if(!alive)return;for(let k=0;k<4;k++)hit(k*.5,48,.45,k===0?1:.6);tm.push(setTimeout(beat,2000));};beat();
  const sw=osc('sawtooth',220,0,0,99,lp);sw.g.gain.linearRampToValueAtTime(.06,a.currentTime+6);}
 else if(style==='family'){const notes=[523.3,659.3,784,1046.5,784,659.3];let k=0;
  [261.6,329.6,392].forEach(f=>osc('triangle',f,.05));
  const bell=()=>{if(!alive)return;const f=notes[k++%notes.length];const {g}=osc('sine',f,0,0,1.4);const t=a.currentTime;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+1.3);tm.push(setTimeout(bell,320));};bell();}
 else{[41.2,43.7].forEach(f=>osc('sawtooth',f,.07));const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800;bp.Q.value=8;bp.connect(out);
  const n=osc('sawtooth',1800,.0,0,99,bp);n.o.frequency.linearRampToValueAtTime(2600,a.currentTime+12);n.g.gain.linearRampToValueAtTime(.05,a.currentTime+10);
  const beat=()=>{if(!alive)return;hit(0,40,.25,.9);hit(.28,40,.25,.6);tm.push(setTimeout(beat,1300));};beat();}
 return {stop(at=.6){alive=false;tm.forEach(clearTimeout);const t=a.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(0,t+at);setTimeout(()=>{nodes.forEach(o=>{try{o.stop();}catch{}});out.disconnect();},at*1000+80);},
  sting(){hit(0,36,1.6,1.2);hit(.02,72,1.2,.6);}};}
// trailer beds: our own scores cm-bed-<style>-<n> (tools/gameshow/trailer-music.py), one picked per spot (same spot = same score)
function bedFor(spot){if(spot.music&&USERP['music:'+spot.music]){const a=playFile(spot.music,.55);return {credit:'',stop(){fade(a);},sting(){}};}
 // pieces pinned to another trailer are left out of the pick (Sean of a Gun owns "Volatile Reaction")
 const pinned=new Set(CM_TRAILERS.filter(t=>t.pin&&t!==spot).map(t=>t.pin.join('-')));
 const beds=[1,2,3,4,5,6,7,8].filter(n=>USERP[`music:cm-bed-${spot.bed}-${n}`]&&!pinned.has(spot.bed+'-'+n));
 if(spot.pin&&USERP[`music:cm-bed-${spot.pin[0]}-${spot.pin[1]}`]){const [st,n]=spot.pin,a=playFile(`cm-bed-${st}-${n}`,.55);return {credit:bedCredit(st,n),stop(){fade(a);},sting(){}};}
 if(beds.length){let h=0;for(const c of spot.id)h=(h*31+c.charCodeAt(0))>>>0;const n=beds[h%beds.length],a=playFile(`cm-bed-${spot.bed}-${n}`,.55);return {credit:bedCredit(spot.bed,n),stop(){fade(a);},sting(){}};}
 const file={tpir:['tpir-theme',.35],wm:['wm-theme',.4],wof:['wof-theme',.4]}[spot.bed];if(file&&USERP['music:'+file[0]]){const a=playFile(...file);return {stop(){fade(a);},sting(){}};}
 return synthBed(file?'family':spot.bed);}
function fade(a){if(!a)return;const v0=a.volume;let k=0;const iv=setInterval(()=>{k++;a.volume=Math.max(0,v0*(1-k/10));if(k>=10){clearInterval(iv);a.pause();}},60);}
// ---- drawing ----
const BIG='"SC Bangers",Impact,sans-serif',SERIF='"Trajan Pro",Georgia,"Times New Roman",serif';
function txt(g,str,x,y,size,col,{font='"SC Nunito",sans-serif',w=900,max=0,align='center',spacing=0}={}){g.save();g.font=`${w} ${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';
 if(max){const m=g.measureText(str).width;if(m>max){g.font=`${w} ${size*max/m}px ${font}`;}}if(spacing&&'letterSpacing' in g)g.letterSpacing=spacing+'px';g.fillStyle=col;g.fillText(str,x,y);g.restore();}
function cover(g,img,x,y,w,h,z=1,px=.5,py=.5){const k=Math.max(w/img.width,h/img.height)*z,iw=img.width*k,ih=img.height*k;g.drawImage(img,x+(w-iw)*px,y+(h-ih)*py,iw,ih);}
function grain(g,W,H,t,k=.06){g.save();g.globalAlpha=k;for(let i=0;i<60;i++){const x=(Math.sin(i*91.7+t*37.1)*.5+.5)*W,y=(Math.sin(i*53.3+t*71.9)*.5+.5)*H;g.fillStyle=i%2?'#fff':'#000';g.fillRect(x,y,1+(i%3),1);}g.restore();
 const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=v;g.fillRect(0,0,W,H);}
function hashHue(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return h;}
// a trailer: shots (picture or card) per line, then the logo end card
function trailerDraw(spot,st){return (g,W,H,t)=>{g.fillStyle='#000';g.fillRect(0,0,W,H);const bar=Math.max(0,(H-W/2.39)/2)*(W>H?1:.35),vh=H-bar*2,sh=st.shot,lt=t-st.at;
 const art=pic('keyart:'+spot.art),logo=pic('keyart:'+spot.art+'-logo');
 const fadeIn=Math.min(1,lt/.45);
 if(sh?.type==='card'){g.globalAlpha=fadeIn;const fz=Math.min(W*.085,H*.11);txt(g,sh.text,W/2,H/2,fz,'#f4efe2',{font:SERIF,w:700,max:W*.86,spacing:fz*.12});g.globalAlpha=1;}
 else if(sh?.type==='pic'||sh?.type==='montage'){g.save();g.beginPath();g.rect(0,bar,W,vh);g.clip();g.globalAlpha=fadeIn;const cl=clipsOf(spot);
  // the art first, then the game for real (a cut to the clip); a montage = fast cuts between clips and art
  const ck=sh.type==='montage'?(Math.floor(lt/.42)%2?null:cl[Math.floor(lt/.84)%Math.max(1,cl.length)]):cl.length&&lt>sh.cut?cl[sh.clip%cl.length]:null;
  if(ck&&showClip(g,ck,0,bar,W,vh)){g.globalAlpha=1;grain(g,W,H,t,.04);if(sh.type==='montage'&&lt%.42<.06){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(0,bar,W,vh);}g.restore();}else{
  if(art){const z=sh.z+lt*.035*(sh.zoomIn?1:-1);cover(g,art,0,bar,W,vh,Math.max(1.02,z),Math.min(1,Math.max(0,sh.px+sh.dx*lt*.012)),sh.py);}
  else{const h=hashHue(spot.id),gr=g.createLinearGradient(0,bar,W,H-bar);gr.addColorStop(0,`hsl(${h},60%,30%)`);gr.addColorStop(1,`hsl(${(h+40)%360},70%,10%)`);g.fillStyle=gr;g.fillRect(0,bar,W,vh);}
  g.globalAlpha=1;grain(g,W,H,t);g.restore();}}
 else if(sh?.type==='end'){g.globalAlpha=fadeIn;const lw=Math.min(W*.7,vh*1.3);
  if(logo){const k=Math.min(lw/logo.width,vh*.42/logo.height),w=logo.width*k,h=logo.height*k;g.drawImage(logo,(W-w)/2,H*.42-h/2,w,h);}
  else txt(g,(spot.lines[spot.lines.length-1][0]||'').replace(/[.!]+$/,''),W/2,H*.42,Math.min(W*.1,H*.14),'#fff',{font:BIG,w:400,max:W*.86});
  const fs=Math.min(W*.032,H*.045);txt(g,spot.tag,W/2,H*.66,fs,'#f4efe2',{font:SERIF,w:700,max:W*.86,spacing:fs*.15});
  if(!/ARCADE/.test(spot.tag))txt(g,'COMING SOON TO THE SHAMBCONKINS ARCADE',W/2,H*.74,fs*.7,'#c9c2ae',{max:W*.86,spacing:fs*.1});
  // a rating box, bottom left, like the end of a real trailer
  const [code,...rest]=(spot.rating||'RATED SC').replace(/^RATED /,'').split(' '),desc=rest.join(' '),rh=fs*2.3,bw=rh*1.1,rw=bw+fs*(desc?7.5:4),rx=W*.06,ry=H-bar-rh-fs*.8;
  g.strokeStyle='#f4efe2';g.lineWidth=2;g.strokeRect(rx,ry,rw,rh);g.fillStyle='#f4efe2';g.fillRect(rx,ry,bw,rh);
  txt(g,code,rx+bw/2,ry+rh/2,fs*1.25,'#000',{max:bw*.86,w:900});const tx=rx+bw+(rw-bw)/2;
  if(desc){txt(g,'RATED',tx,ry+rh*.32,fs*.8,'#f4efe2',{w:900});txt(g,desc,tx,ry+rh*.7,fs*.55,'#f4efe2',{w:800,max:rw-bw-8});}else txt(g,'RATED',tx,ry+rh/2,fs*.9,'#f4efe2',{w:900});
  if(st.credit)txt(g,st.credit,W-fs*.6,H-bar-fs*.9,fs*.42,'#8f8a7c',{align:'right',w:700,max:W*.5});
  g.globalAlpha=1;}
 // trailers open on the green "approved for all audiences" kind of card, ours is our own
 if(sh?.type==='open'){const fs=Math.min(W*.035,H*.05),bw=Math.min(W*.8,fs*22),bh=fs*6;g.fillStyle='#0d4d1f';g.fillRect(W/2-bw/2,H/2-bh/2,bw,bh);g.strokeStyle='#e7f5e1';g.lineWidth=2;g.strokeRect(W/2-bw/2+6,H/2-bh/2+6,bw-12,bh-12);
  txt(g,'THE FOLLOWING PREVIEW HAS BEEN APPROVED FOR',W/2,H/2-fs*1.4,fs*.62,'#e7f5e1',{max:bw*.9});txt(g,'TWO PEOPLE ON ONE PHONE',W/2,H/2,fs*1.05,'#fff',{max:bw*.9});txt(g,'BY THE SHAMBCONKINS RATINGS BOARD',W/2,H/2+fs*1.4,fs*.62,'#e7f5e1',{max:bw*.9});}};}
// a promo: bright TV spot; full art, logo slams in, channel tag in a lower bar
// a show with no Arcade art is staged from its own pictures (promoScenes.js): one shot per line
function sceneDraw(spot,st){const PS=require("src/engines/gameshow/promoScenes.js");return (g,W,H,t)=>{g.fillStyle='#05021a';g.fillRect(0,0,W,H);const lt=t-(st.at||0),i=st.i||0,last=i===spot.lines.length-1;
 const fs=Math.min(W,H)*.055;if(!PS.scene(g,spot.scene,Math.min(2,i),0,0,W,H,lt))txt(g,spot.title,W/2,H*.4,fs*1.8,'#ffd75a',{font:BIG,w:400,max:W*.9});/* pictures not on this phone yet and no signal */
 if(last){const y=H*.8;g.fillStyle=spot.scene==='wm'?'rgba(10,20,90,.88)':'rgba(60,16,140,.88)';g.fillRect(0,y-fs*1.2,W,fs*2.4);g.fillStyle='#ffd75a';g.fillRect(0,y-fs*1.2,W,2);g.fillRect(0,y+fs*1.2-2,W,2);txt(g,spot.tag,W/2,y,fs,'#fff',{font:BIG,w:400,max:W*.9});}
 if(lt<.12){g.fillStyle=`rgba(255,255,255,${.7*(1-lt/.12)})`;g.fillRect(0,0,W,H);}
 g.globalAlpha=.06;g.fillStyle='#000';for(let yy=0;yy<H;yy+=4)g.fillRect(0,yy,W,2);g.globalAlpha=1;};}
function promoDraw(spot,st){if(spot.scene)return sceneDraw(spot,st);return (g,W,H,t)=>{const art=pic('keyart:'+spot.art),logo=pic('keyart:'+spot.art+'-logo');g.fillStyle='#000';g.fillRect(0,0,W,H);
 if(art)cover(g,art,0,0,W,H,1.04+t*.01);else{const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,spot.bed==='wm'?'#0b1a6b':spot.bed==='wof'?'#3a1aa8':'#c2185b');gr.addColorStop(1,'#120428');g.fillStyle=gr;g.fillRect(0,0,W,H);}
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,W,H);
 const lk=Math.min(1,t/.5),bounce=1+Math.sin(Math.min(1,t/.5)*Math.PI)*.12;
 if(logo){const k=Math.min(W*.6/logo.width,H*.36/logo.height)*bounce,w=logo.width*k,h=logo.height*k;g.globalAlpha=lk;g.drawImage(logo,(W-w)/2,H*.36-h/2,w,h);g.globalAlpha=1;}
 else txt(g,spot.title||(spot.bed==='wm'?'WHO WANTS TO BE A MILLIONAIRE':'THE PRICE IS RIGHT'),W/2,H*.36,Math.min(W*.08,H*.12)*bounce,'#ffd75a',{font:BIG,w:400,max:W*.9});
 const fs=Math.min(W,H)*.055,y=H*.8;g.fillStyle=spot.bed==='wm'?'rgba(10,20,90,.88)':'rgba(120,10,60,.88)';g.fillRect(0,y-fs*1.2,W,fs*2.4);
 txt(g,spot.tag,W/2,y,fs,'#fff',{font:BIG,w:400,max:W*.9});
 if(st.line)txt(g,st.line,W/2,H*.62,fs*.62,'#fff',{max:W*.9});
 g.globalAlpha=.07;g.fillStyle='#000';for(let yy=0;yy<H;yy+=4)g.fillRect(0,yy,W,2);g.globalAlpha=1;}}
// Plays one trailer/promo spot. setDraw(fn) hands the show a draw(g,W,H,t) (t = seconds since this spot began);
// wait(ms) = the show's own wait (pauses with the game); alive() false = stop.
async function playSpot(spot,{setDraw,wait=ms=>new Promise(r=>setTimeout(r,ms)),alive=()=>true,now=()=>performance.now()/1000}={}){
 if(typeof spot==='string')spot=spotById(spot);if(!spot)return;want(spot);markSeen(spot.id);
 if(spot.scene){const PS=require("src/engines/gameshow/promoScenes.js"),a=now();while(alive()&&!PS.load(spot.scene,globalThis.innerWidth||800,globalThis.innerHeight||800)&&now()-a<5)await new Promise(r=>setTimeout(r,80));}
 const T0=now(),st={shot:null,at:0,line:''},tt=()=>now()-T0;
 const draw=spot.kind==='promo'?promoDraw(spot,st):trailerDraw(spot,st);setDraw((g,W,H)=>draw(g,W,H,tt()));
 const bed=bedFor(spot);st.credit=bed.credit||'';let cur=null;
 try{if(spot.kind==='trailer'){st.shot={type:'open'};st.at=tt();await wait(1700);if(!alive())return;st.shot=null;await wait(300);}
  let pics=0;
  for(let i=0;i<spot.lines.length&&alive();i++){const [say,card]=spot.lines[i],last=i===spot.lines.length-1;
   // before the title: a fast montage of the game itself (when we have clips), on the music's hit
   if(last&&spot.kind==='trailer'&&clipsOf(spot).length){st.shot={type:'montage'};st.at=tt();bed.sting?.();await wait(1700);if(!alive())return;}
   if(spot.kind==='trailer'){st.shot=last?{type:'end'}:card?{type:'card',text:card}:{type:'pic',px:[.5,.15,.85,.3][i%4],py:[.35,.25,.55,.7][i%4],dx:i%2?-1:1,zoomIn:i%2===0,z:[1.15,1.75,1.6,1.9][i%4],clip:pics++,cut:pics===1?1.3:.5};st.at=tt();if(last)bed.sting?.();}
   else{st.line=say;st.i=i;st.at=tt();}
   cur=lineAudio(spot,i+1);await endOf(cur,Math.max(1600,say.length*70));cur=null;if(!alive())return;
   // a card line holds a beat, then the next shot; the last line holds on the logo
   await wait(last?2200:spot.kind==='trailer'&&card?350:500);}}
 finally{bed.stop();if(cur){try{cur.pause();}catch{}}}}
// one of The Price Is Right's own goofy ads (src/data/tpirAds.js) anywhere else (Millionaire's breaks): its picture
// show:ad-<id> (contain-fit over a blurred copy on tall screens) or a loud drawn card, its own voice tpir-v-ep-ad-<id>-<n>
async function playTpirAd(id,{setDraw,wait=ms=>new Promise(r=>setTimeout(r,ms)),alive=()=>true,now=()=>performance.now()/1000}={}){
 const {AD_BY,ADS}=require("src/data/tpirAds.js"),SS=require("src/data/showSprites.js");const ad=AD_BY[id]||ADS[Math.floor(Math.random()*ADS.length)];if(!ad)return;
 markSeen('ad:'+ad[0]);const T0=now();SS.picture?.('ad-'+ad[0]);
 setDraw((g,W,H)=>{const t=now()-T0,pic=SS.picture?.('ad-'+ad[0]);g.fillStyle='#000';g.fillRect(0,0,W,H);
  if(pic){if(W>H*1.2)cover(g,pic,0,0,W,H,1.02+t*.012);else{g.save();g.filter='blur(14px) brightness(.45)';cover(g,pic,0,0,W,H);g.restore();const k=W/pic.width*(1.02+t*.01),w=pic.width*k,h=pic.height*k;g.drawImage(pic,(W-w)/2,(H-h)/2,w,h);}}
  else{const hh=hashHue(ad[0]),gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,`hsl(${hh},80%,45%)`);gr.addColorStop(1,`hsl(${(hh+60)%360},85%,25%)`);g.fillStyle=gr;g.fillRect(0,0,W,H);txt(g,ad[1],W/2,H*.42,Math.min(W*.11,H*.16),'#fff',{font:BIG,w:400,max:W*.86});}
  const fs=Math.min(W,H)*.06,y=H*.8;g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,y-fs*1.6,W,fs*3.4);txt(g,ad[1],W/2,y-fs*.5,fs*1.3,'#ffe23a',{font:BIG,w:400,max:W*.9});txt(g,ad[2],W/2,y+fs*.85,fs*.6,'#fff',{max:W*.9});
  g.globalAlpha=.08;g.fillStyle='#000';for(let yy=0;yy<H;yy+=4)g.fillRect(0,yy,W,2);g.globalAlpha=1;});
 const lines=ad[4]||[];for(let n=1;n<=lines.length&&alive();n++){const a=playFile(`tpir-v-ep-ad-${ad[0]}-${n}-1`,1);await endOf(a,Math.max(1600,lines[n-1].length*70));await wait(n===lines.length?1600:300);}}
// which TPIR ad to show next (not seen lately first)
function nextTpirAd(rand=Math.random){const {ADS}=require("src/data/tpirAds.js"),seen=seenList();const un=ADS.filter(a=>!seen.includes('ad:'+a[0]));const l=un.length?un:ADS;return l[Math.floor(rand()*l.length)][0];}
Object.assign(exports,{breakKeys,pickBreak,playBreak,pickSpot,playSpot,playTpirAd,nextTpirAd,markSeen,wantSpot:want});
