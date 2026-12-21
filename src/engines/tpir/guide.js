// THE PRICE IS RIGHT start screen (owner, Nov 26): an old 90s TV set showing the cable channel guide, exactly like the scrolling
// listings channel of the time: the promo window top left with yellow text, the clock / local forecast / "Available TODAY at your
// local store!" panel top right, the blue grid crawling up underneath (maroon movie rows, the highlighted light-blue row), slow
// monotonous lounge music, a CRT over it all. The Price Is Right is on at 9:00 AM: tap it and the set flickers to static, the green
// channel number comes up in the corner and the episode starts. "Pick a game" (channel 3) is the old menu of single pricing games.
// Pictures: tv-frame(-tall/-fold) = the set with a see-through screen (SS.TV_GEOM.screen), guide-promo-1..4 promo stills,
// ad-fightmilk/-brawndo/-rumham; all optional (drawn stand-ins).
//   runGuide(s,{onePlayer}) -> Promise<{pick:'episode'|'menu', alone:boolean}|null>
const SS=require("src/data/showSprites.js");
const {clamp}=require("src/utils.js");
const {audioContext,vibrate}=require("src/audio.js");
const {store}=require("src/state.js");
const {fullBleed}=require("src/engines/fullBleed.js");
const TAU=Math.PI*2,GW=720,GH=540;
// the listings (fictional stations, real shows and films from the game's universe); a slot = half an hour from 9:00 AM
const ROWS=[
 ['2','KCBS',[['THE PRICE IS RIGHT',2,'tpir'],['THE YOUNG AND THE RESTLESS',2]]],
 ['3','GAME',[['THE PRICE IS RIGHT: PICK A GAME',4,'menu']]],
 ['7','KABC',[['WHO WANTS TO BE A MILLIONAIRE',2,'wm'],['REGIS & KATHIE LEE',2]]],
 ['4','KNBC',[['SEINFELD',1],['SAVED BY THE BELL',1],['DEAL OR NO DEAL',2,'deal']]],
 ['9','KCAL',[['WHEEL OF FORTUNE',2,'wheel'],['THE PEOPLE\'S COURT',2]]],
 // owner (Dec 17): Corncob TV with Coffin Flop, and The Capital Room (both I Think You Should Leave)
 ['69','CORN',[['COFFIN FLOP',1,'corncob'],['COFFIN FLOP',1,'corncob'],['LITTLE BUFF BOYS',2,'buff']]],
 ['5','KTLA',[['MARRIED... WITH CHILDREN',1],['CHEERS',1],['THE PRICE IS RIGHT',2,'tpir']]],
 ['47','TRSP',[['DAN VEGA\'S MEGA MONEY QUIZ',2,'dv'],['TROSPER CO. INFOMERCIAL',2]]],
 ['24','FNN',[['THE CAPITAL ROOM',2,'capital'],['THE CAPITAL ROOM',2,'capital']]],
 ['11','KTTV',[['THE OFFICE',1],['THE OFFICE',1],['IT\'S ALWAYS SUNNY',1],['IT\'S ALWAYS SUNNY',1]]],
 ['13','KCOP',[['THE NEWLYWED GAME',2,'newly'],['QUANTUM LEAP',2]]],
 ['28','KCET',[['SESAME STREET',2],['MISTER ROGERS',1],['READING RAINBOW',1]]],
 ['33','HBO',[['MOVIE: CADDYSHACK (1980)',4,'movie']]],
 ['36','TNT',[['MOVIE: THE WARRIORS (1979)',4,'movie']]],
 ['40','SHOW',[['MOVIE: IDIOCRACY (2006)',4,'movie']]],
 ['44','USA',[['MOVIE: HAPPY GILMORE (1996)',2,'movie'],['SILK STALKINGS',2]]],
 ['52','NICK',[['DOUG',1],['RUGRATS',1],['PICTIONARY',2,'draw']]],
 ['56','COMEDY',[['SOUTH PARK',1],['SOUTH PARK',1],['ROAST BATTLE',2,'roast']]],
 ['60','CINE',[['MOVIE: KINGPIN (1996)',4,'movie']]],
 ['64','SCI',[['MOVIE: TERMINATOR 2 (1991)',4,'movie']]]];
// THE GAME SHOW CHANNEL (owner, Dec 20): the guide is the main screen for every game show. A lit listing = a show you can watch:
// game = the Arcade game it starts, guide = what that game is told (The Price Is Right: the episode or the pick-a-game menu),
// alone = 1 player gets PLAY ALONE / VS CPU first, two = needs two players.
const SHOWS={
 tpir:{title:'THE PRICE IS RIGHT',slot:'9:00 AM  ·  CH 2  ·  KCBS',ch:'CH 02',game:'price-bid-off',guide:{pick:'episode'},alone:['You and the studio audience','A computer contestant on the row']},
 menu:{title:'THE PRICE IS RIGHT: PICK A GAME',slot:'ALL MORNING  ·  CH 3',ch:'CH 03',game:'price-bid-off',guide:{pick:'menu'}},
 wm:{title:'WHO WANTS TO BE A MILLIONAIRE',slot:'9:00 AM  ·  CH 7  ·  KABC',ch:'CH 07',game:'trivia-hardcore',alone:['Just you and Regis','A computer contestant plays too']},
 wheel:{title:'WHEEL OF FORTUNE',slot:'7:00 PM  ·  CH 9  ·  KCAL',ch:'CH 09',game:'wheel-of-fortune',alone:['You and two studio contestants','A computer contestant plays too']},
 deal:{title:'DEAL OR NO DEAL',slot:'10:00 AM  ·  CH 4  ·  KNBC',ch:'CH 04',game:'deal-or-no-deal',alone:['Just you against the Banker','A computer contestant plays too']},
 dv:{title:'MEGA MONEY QUIZ',slot:'7:00 PM  ·  CH 47  ·  TRSP',ch:'CH 47',game:'mega-money-quiz',alone:['You and a studio contestant','A computer contestant plays too']},
 buff:{title:'LITTLE BUFF BOYS',slot:'10:00 AM  ·  CH 69  ·  CORN',ch:'CH 69',game:'little-buff-boys'},
 newly:{title:'THE NEWLYWED GAME',slot:'9:00 AM  ·  CH 13  ·  KCOP',ch:'CH 13',game:'newlywed-spirit',two:true},
 roast:{title:'ROAST BATTLE',slot:'10:00 AM  ·  CH 56  ·  COMEDY',ch:'CH 56',game:'roast-battle',two:true},
 draw:{title:'PICTIONARY',slot:'10:00 AM  ·  CH 52  ·  NICK',ch:'CH 52',game:'draw-it',two:true}};
const showOf=pick=>SHOWS[pick==='episode'?'tpir':pick]||null;
// the "Available TODAY at your local store!" ads in the top right panel: a few of the episode's commercials (src/data/tpirAds.js)
// per visit, mostly ones with a picture, plus one or two without (drawn card) so new products show up too
const {ADS:AD_ROWS}=require("src/data/tpirAds.js");
function pickAds(){const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const rows=AD_ROWS.map(a=>['ad-'+a[0],a[1],a[2]]),pic=sh(rows.filter(a=>SS.has(a[0]))),none=sh(rows.filter(a=>!SS.has(a[0])));
 const out=pic.slice(0,4);none.slice(0,out.length<4?6-out.length:2).forEach((a,i)=>out.splice(Math.min(out.length,1+i*2),0,a));return out;}
// the promo window (top left): Price Is Right promos take turns with the other channels' shows
const COFFIN_LINES=[['COFFIN FLOP','NEW TONIGHT · CORNCOB TV · CH 69'],['THE BODIES FLOP RIGHT OUT!','COFFIN FLOP · CORNCOB TV · CH 69'],['SPECTRUM WANTS IT GONE.','COFFIN FLOP · ONLY ON CORNCOB TV'],['REAL FUNERALS. REAL FLOPS.','COFFIN FLOP · CORNCOB TV · CH 69']];
const CAPITAL_LINES=[['THE CAPITAL ROOM','ALL MORNING · CH 24'],['THE CAPITAL ROOM','PITCH IT TO THE INVESTORS · CH 24']];
const NOTES={corncob:['CORNCOB TV IS NOT IN YOUR PACKAGE','Spectrum dropped it. Call and complain!'],capital:['THE CAPITAL ROOM · CH 24','Could it be you? Tap a game show to watch'],
 wheel:['WHEEL OF FORTUNE · CH 9','Coming soon to The Game Show Channel!'],two:['NEEDS TWO PLAYERS','Switch the Arcade to 2 players to watch this one']};
const WM_LINES=[['WHO WANTS TO BE A MILLIONAIRE','TODAY 9:00 AM · CHANNEL 7'],['IS THAT YOUR FINAL ANSWER?','MILLIONAIRE · 9:00 AM · CH 7'],['REGIS IS IN THE HOT SEAT','WHO WANTS TO BE A MILLIONAIRE · CH 7']];
const DEAL_LINES=[['DEAL OR NO DEAL','TODAY 10:00 AM · CHANNEL 4'],['26 CASES. ONE MILLION DOLLARS.','DEAL OR NO DEAL · CH 4'],['THE BANKER IS CALLING','DEAL OR NO DEAL · CHANNEL 4']];
const EXTRA_PROMOS={newly:['guide-promo-newlywed','keyart:newlywed-spirit',[['THE NEWLYWED GAME','9:00 AM · CHANNEL 13']]],roast:['guide-promo-roast','keyart:roast-battle',[['ROAST BATTLE','10:00 AM · COMEDY · CH 56']]],
 draw:['guide-promo-pictionary','keyart:draw-it',[['PICTIONARY','10:00 AM · CHANNEL 52']]]};
const BUFF_LINES=[['LITTLE BUFF BOYS','10:00 AM · CORNCOB TV · CH 69'],['GOOSE \'EM UP!','LITTLE BUFF BOYS · CORNCOB TV · CH 69']];
const WEATHER=[['TODAY','sun',74,58],['THU','part',69,55],['FRI','rain',62,51]];
// ---- the lounge music: a slow electric piano over a soft walking bass and brushes (original; plays until the guide closes)
function guideMusic(){const on=()=>!!store.profile?.settings?.music;const A=on()?audioContext():null;if(!A)return {stop(){},hiss(){}};
 const out=A.createGain();out.gain.value=.0001;out.gain.linearRampToValueAtTime(.32,A.currentTime+1.5);const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.connect(out);out.connect(A.destination);
 const note=(f,at,len,{type='sine',vol=.1,fm=0}={})=>{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;
  if(fm){const m=A.createOscillator(),mg=A.createGain();m.frequency.value=f*2;mg.gain.setValueAtTime(f*fm,at);mg.gain.exponentialRampToValueAtTime(f*.05+1,at+len*.6);m.connect(mg);mg.connect(o.frequency);m.start(at);m.stop(at+len+.1);}
  g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(vol,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(g);g.connect(lp);o.start(at);o.stop(at+len+.05);};
 const hz=m=>440*Math.pow(2,(m-69)/12);
 // ii9 - V13 - Imaj9 - vi9 in F, two bars each; the bass walks
 const CH=[[50,53,57,60,64],[43,53,57,59,64],[41,52,55,57,60],[50,52,55,57,60]],BASS=[[38,41,45,48,43,47,50,53],[43,47,50,48,41,45,48,52],[41,45,48,47,45,48,52,50],[38,42,45,48,43,47,50,49]];
 const B=60/74;let bar=0,t0=A.currentTime+.2,stopped=false;
 function sched(){if(stopped)return;while(t0<A.currentTime+1.2){const c=CH[(bar>>1)%4],bs=BASS[(bar>>1)%4];
   if(bar%2===0){c.forEach((m,k)=>note(hz(m+12),t0+k*.012,B*3.6,{vol:.05,fm:1.2}));note(hz(c[4]+24),t0+B*2.5,B*1.2,{vol:.025,fm:.8});}
   else{c.slice(1).forEach((m,k)=>note(hz(m+12),t0+B*1.5+k*.01,B*2.2,{vol:.04,fm:1}));}
   for(let k=0;k<4;k++){note(hz(bs[(bar%2)*4+k]),t0+k*B,B*.95,{type:'triangle',vol:.13});
    const n=A.createBufferSource(),buf=A.createBuffer(1,A.sampleRate*.12,A.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
    const ng=A.createGain(),hp=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=5000;ng.gain.value=k%2?.045:.025;n.buffer=buf;n.connect(hp);hp.connect(ng);ng.connect(lp);n.start(t0+k*B+(k%2?B*.66:0));}
   t0+=B*4;bar++;}}
 sched();const id=setInterval(sched,250);
 return {stop(){stopped=true;clearInterval(id);try{out.gain.cancelScheduledValues(A.currentTime);out.gain.setValueAtTime(out.gain.value,A.currentTime);out.gain.linearRampToValueAtTime(.0001,A.currentTime+.15);setTimeout(()=>out.disconnect(),400);}catch{}},
  // the channel change: a burst of TV static
  hiss(){if(!store.profile?.settings?.sound)return;const n=A.createBufferSource(),buf=A.createBuffer(1,A.sampleRate*.9,A.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1);
   const g=A.createGain();g.gain.setValueAtTime(.18,A.currentTime);g.gain.setValueAtTime(.18,A.currentTime+.7);g.gain.linearRampToValueAtTime(.0001,A.currentTime+.9);n.buffer=buf;n.connect(g);g.connect(A.destination);n.start();}};}
// ---- the guide picture (drawn into a 720 x 540 TV-size canvas, then put on the set's screen)
function makeGuide(ADS=pickAds(),onePlayer=false){const cv=document.createElement('canvas');cv.width=GW;cv.height=GH;const g=cv.getContext('2d');
 const ROW_H=46,TOP=282,HEAD=26,CHW=112,SLOT=(GW-CHW-8)/4;
 const font=(px,w=900)=>`${w} ${px}px "Arial Narrow","Helvetica Neue",Arial,sans-serif`;
 const label=(str,x,y,px,col,{align='left',max=0,w=900}={})=>{g.font=font(px,w);if(max){const m=g.measureText(str).width;if(m>max)g.font=font(px*max/m,w);}g.textAlign=align;g.textBaseline='middle';g.fillStyle='rgba(0,0,0,.55)';g.fillText(str,x+2,y+2);g.fillStyle=col;g.fillText(str,x,y);};
 const box=(x,y,w,h,c1,c2,edge='#9ab8ff')=>{const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(x,y,w,h);g.strokeStyle=edge;g.lineWidth=2;g.strokeRect(x+1,y+1,w-2,h-2);};
 const hits=[];
 function cover(img,x,y,w,h,z=1,px=.5,py=.5){const k=Math.max(w/img.width,h/img.height)*z,iw=img.width*k,ih=img.height*k;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(img,x+(w-iw)*px,y+(h-ih)*py,iw,ih);g.restore();}
 function promo(t){const x=14,y=12,w=356,h=258;g.fillStyle='#000';g.fillRect(x,y,w,h);const slots=['guide-promo-1','guide-promo-2','guide-promo-3','guide-promo-4'].filter(n=>SS.picture(n));
  const per=5.5,k=Math.floor(t/per),f=(t%per)/per,SEQ=['tpir','deal','wm','coffin','tpir','buff','capital','wm','wheel',...Object.keys(EXTRA_PROMOS).filter(k=>SS.picture(EXTRA_PROMOS[k][0])||SS.picture(EXTRA_PROMOS[k][1]))],kind=SEQ[k%SEQ.length],n=Math.floor(k/SEQ.length),tk=n*2+(k%SEQ.length>2?1:0);
  let lines,top=false;
  if(kind==='coffin'){const pic=SS.picture('guide-promo-coffinflop');top=!!pic;if(pic)cover(pic,x,y,w,h,1+.05*f,1,1);else drawCoffinFlop(x,y,w,h,f,t);lines=COFFIN_LINES[n%COFFIN_LINES.length];}
  else if(kind==='capital'){const pic=SS.picture('guide-promo-capitalroom');if(pic)cover(pic,x,y,w,h,1.04+.05*f,.5,.4);else drawCapitalRoom(x,y,w,h,f,t);couldItBe(x,y,w,h,f);lines=CAPITAL_LINES[n%CAPITAL_LINES.length];}
  else if(kind==='wm'){const pic=SS.picture('guide-promo-millionaire')||SS.picture('keyart:trivia-hardcore');if(pic)cover(pic,x,y,w,h,1.04+.06*f,.5,.45);else drawMillionaire(x,y,w,h,f,t);lines=WM_LINES[n%WM_LINES.length];}
  else if(kind==='buff'){const pic=SS.picture('guide-promo-buffboys')||SS.picture('keyart:little-buff-boys');if(pic)cover(pic,x,y,w,h,1.04+.06*f,.5,.4);else drawMillionaire(x,y,w,h,f,t,'#7a0a3a');lines=BUFF_LINES[n%BUFF_LINES.length];}
  else if(kind==='deal'){const pic=SS.picture('guide-promo-deal');if(pic)cover(pic,x,y,w,h,1.04+.06*f,.5,.45);else drawDeal(x,y,w,h,f,t);lines=DEAL_LINES[n%DEAL_LINES.length];}
  else if(EXTRA_PROMOS[kind]){const [slot,key,L]=EXTRA_PROMOS[kind],pic=SS.picture(slot)||SS.picture(key);if(pic)cover(pic,x,y,w,h,1.04+.05*f,.5,.45);lines=L[n%L.length];}
  else if(kind==='wheel'){const pic=SS.picture('guide-promo-wheel');if(pic)cover(pic,x,y,w,h,1.04+.05*f,.5,.5);else drawWheel(x,y,w,h,f,t);lines=['WHEEL OF FORTUNE','AMERICA\'S GAME · CHANNEL 9'];}
  else{let pic=slots.length?SS.picture(slots[tk%slots.length]):null;
   if(pic)cover(pic,x,y,w,h,1.06+.08*f,.3+.4*f,.5);
   else{const logo=SS.picture('keyart:price-bid-off-logo');const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#2a0a5a');gr.addColorStop(1,'#c8102e');g.fillStyle=gr;g.fillRect(x,y,w,h);if(logo){const kk=Math.min(w*.8/logo.width,h*.6/logo.height);g.drawImage(logo,x+w/2-logo.width*kk/2,y+h*.42-logo.height*kk/2,logo.width*kk,logo.height*kk);}}
   lines=[['THE PRICE IS RIGHT','TODAY 9:00 AM · CHANNEL 2'],['COME ON DOWN!','THE PRICE IS RIGHT · 9:00 AM'],['A NEW CAR!','THE PRICE IS RIGHT · CH 2 · 9 AM'],['SHOWCASE SHOWDOWN','TODAY 9:00 AM · CHANNEL 2']][tk%4];}
  // the promo text: yellow, like the guide's
  // Coffin Flop's picture has the flop and the corncob tv logo at the bottom: its text goes at the top
  if(top){const sh=g.createLinearGradient(0,y,0,y+h*.4);sh.addColorStop(0,'rgba(0,0,10,.85)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(x,y,w,h*.4);
   label(lines[0],x+w/2,y+34,30,'#fff23a',{align:'center',max:w-20});label(lines[1],x+w/2,y+62,18,'#fff23a',{align:'center',max:w-20,w:800});}
  else{const sh=g.createLinearGradient(0,y+h*.55,0,y+h);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,10,.85)');g.fillStyle=sh;g.fillRect(x,y+h*.55,w,h*.45);
  label(lines[0],x+w/2,y+h-50,30,'#fff23a',{align:'center',max:w-20});label(lines[1],x+w/2,y+h-20,18,'#fff23a',{align:'center',max:w-20,w:800});}
  g.strokeStyle='#cfd8ff';g.lineWidth=3;g.strokeRect(x,y,w,h);if(SHOWS[kind]&&SHOWS[kind].two&&onePlayer)hits.push({x,y,w,h,note:'two'});else if(SHOWS[kind])hits.push({x,y,w,h,pick:kind==='tpir'?'episode':kind});else if(kind==='wheel')hits.push({x,y,w,h,note:'wheel'});}
 // MILLIONAIRE stand-in (until guide-promo-millionaire is in): the dark studio, purple-blue light beams, the round gold badge
 function drawMillionaire(x,y,w,h,f,t,col='#2a0a6a'){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const bg=g.createRadialGradient(x+w/2,y+h*.45,8,x+w/2,y+h*.45,w*.75);bg.addColorStop(0,col);bg.addColorStop(1,'#02031a');g.fillStyle=bg;g.fillRect(x,y,w,h);
  g.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.32+Math.sin(t*.7+i)*.08;g.fillStyle=`hsla(${235+i*9},90%,60%,.12)`;g.beginPath();g.moveTo(x+w/2,y-10);g.lineTo(x+w/2+Math.cos(a-.06)*w*1.3,y+Math.sin(a-.06)*-h*1.3+h);g.lineTo(x+w/2+Math.cos(a+.06)*w*1.3,y+Math.sin(a+.06)*-h*1.3+h);g.closePath();g.fill();}
  g.globalCompositeOperation='source-over';const r=Math.min(w,h)*.3*(1+.03*Math.sin(t*2)),cx=x+w/2,cy=y+h*.42;const ring=g.createRadialGradient(cx,cy,r*.6,cx,cy,r);ring.addColorStop(0,'#1a1060');ring.addColorStop(.85,'#3a2aa8');ring.addColorStop(1,'#e8c060');
  g.fillStyle=ring;g.beginPath();g.arc(cx,cy,r,0,TAU);g.fill();g.strokeStyle='#ffe28a';g.lineWidth=3;g.stroke();label('$',cx,cy,r*1.1,'#ffe28a',{align:'center'});g.restore();}
 // DEAL OR NO DEAL stand-in (until guide-promo-deal is in): three models on the lit steps, the middle case opening on the million
 function drawDeal(x,y,w,h,f,t){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);const D=require("src/engines/deal/draw.js");D.backdrop(g,w,h,t,'title-bg');[[.2,7],[.8,19],[.5,26]].forEach(([k,n])=>{const mid=n===26,op=mid?clamp((f-.45)*6,0,1):0;D.model(g,w*k,h*(mid?1.12:1.02),h*(mid?1.05:.86),n,{n,pose:op>0?'open':'stand',v:op>0?1000000:null,open:op,t});});g.restore();}
 // WHEEL OF FORTUNE stand-in: the wheel turning slowly
 function drawWheel(x,y,w,h,f,t){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#0a1a50';g.fillRect(x,y,w,h);const cx=x+w/2,cy=y+h*.48,r=Math.min(w,h)*.42,a0=t*.6,C=['#e83a3a','#f0d030','#3a8ae8','#3ac85a','#e8883a','#b03ae8'];
  for(let i=0;i<24;i++){g.fillStyle=C[i%6];g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r,a0+i*TAU/24,a0+(i+1)*TAU/24);g.closePath();g.fill();}g.fillStyle='#e8e8f0';g.beginPath();g.arc(cx,cy,r*.18,0,TAU);g.fill();g.restore();}
 // COFFIN FLOP stand-in (until guide-promo-coffinflop is in): a funeral parlour, the coffin's stand gives way and the body flops out
 function drawCoffinFlop(x,y,w,h,f,t){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  const bg=g.createLinearGradient(0,y,0,y+h);bg.addColorStop(0,'#3a1420');bg.addColorStop(1,'#140608');g.fillStyle=bg;g.fillRect(x,y,w,h);
  for(let i=0;i<9;i++){g.fillStyle=i%2?'rgba(0,0,0,.18)':'rgba(255,255,255,.04)';g.fillRect(x+i*w/9,y,w/18,h*.62);}
  g.fillStyle='#2a1a12';g.fillRect(x,y+h*.62,w,h*.38);
  // flower wreaths
  for(const cx of [x+w*.14,x+w*.86]){g.fillStyle='#2f5a24';g.beginPath();g.arc(cx,y+h*.4,30,0,TAU);g.fill();g.fillStyle='#2a1a12';g.beginPath();g.arc(cx,y+h*.4,15,0,TAU);g.fill();
   for(let r=0;r<10;r++){const a=r/10*TAU;g.fillStyle=r%2?'#f4f0f0':'#d83a5a';g.beginPath();g.arc(cx+Math.cos(a)*24,y+h*.4+Math.sin(a)*24,6,0,TAU);g.fill();}
   g.fillStyle='#4a3020';g.fillRect(cx-2,y+h*.4+28,4,h*.24);}
  // the coffin tips forward from .35, the body slides out from .5, lands at .7
  const tip=clamp((f-.35)/.15,0,1),ang=tip*tip*.55,cx=x+w*.5,base=y+h*.58,cw=w*.5,ch=h*.13;
  g.fillStyle='#6a6a70';g.fillRect(cx-cw*.42,base,8,h*.1*(1-tip*.6));g.fillRect(cx+cw*.42-8,base,8,h*.1);
  const slide=clamp((f-.5)/.2,0,1),land=f>.7;
  if(slide>0){const bx=cx-cw*.35-slide*w*.22,by=land?y+h*.76:base-ch*.2+slide*slide*h*.2;g.save();g.translate(bx,by);g.rotate(land?0:-ang*.8);
   g.fillStyle='#24262e';g.fillRect(-cw*.3,-ch*.25,cw*.56,ch*.5);g.fillStyle='#f0f0f0';g.fillRect(-cw*.1,-ch*.25,cw*.08,ch*.5);g.fillStyle='#d8c8b8';g.beginPath();g.arc(-cw*.38,0,ch*.3,0,TAU);g.fill();g.restore();
   if(land&&f<.85){g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=2;for(let i=0;i<5;i++){const a=Math.PI+i/4*Math.PI;g.beginPath();g.moveTo(bx-cw*.1+Math.cos(a)*30,y+h*.79+Math.sin(a)*10);g.lineTo(bx-cw*.1+Math.cos(a)*44,y+h*.79+Math.sin(a)*16);g.stroke();}}}
  g.save();g.translate(cx-cw*.45,base);g.rotate(-ang);g.fillStyle='#5a2e14';g.beginPath();g.moveTo(0,0);g.lineTo(cw*.15,-ch);g.lineTo(cw*.9,-ch);g.lineTo(cw,-ch*.5);g.lineTo(cw*.9,0);g.closePath();g.fill();
  g.strokeStyle='#d8b060';g.lineWidth=3;g.stroke();g.fillStyle='#d8b060';g.fillRect(cw*.3,-ch*.55,cw*.06,ch*.15);g.fillRect(cw*.6,-ch*.55,cw*.06,ch*.15);g.restore();
  // mourners gasp (silhouettes)
  g.fillStyle='rgba(0,0,0,.75)';for(let i=0;i<4;i++){const mx=x+w*(.18+i*.21),my=y+h*.98,j=f>.55?Math.sin(t*20+i)*1.5:0;g.beginPath();g.arc(mx+j,my-h*.2,13,0,TAU);g.fill();g.fillRect(mx-17+j,my-h*.17,34,h*.2);}
  // the channel bug
  g.fillStyle='rgba(255,210,60,.85)';g.font=font(15);g.textAlign='right';g.textBaseline='top';g.fillText('CORNCOB TV',x+w-8,y+8);g.restore();}
 // THE CAPITAL ROOM stand-in: the investors' dark set with the money, one investor in the light
 function drawCapitalRoom(x,y,w,h,f,t){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const bg=g.createRadialGradient(x+w*.3,y+h*.4,10,x+w*.5,y+h*.5,w*.8);bg.addColorStop(0,'#2a3a4a');bg.addColorStop(1,'#05080c');g.fillStyle=bg;g.fillRect(x,y,w,h);
  g.fillStyle='rgba(220,180,80,.18)';for(let i=0;i<6;i++)g.fillRect(x+w*(.08+i*.16),y,3,h*.6);
  g.fillStyle='#e8c060';g.font=font(14);g.textAlign='left';g.textBaseline='top';g.fillText('THE CAPITAL ROOM',x+10,y+8);
  // the other investors in their chairs on the right, in the dark
  for(let i=0;i<3;i++){const cx=x+w*(.58+i*.15),cy=y+h*.55;g.fillStyle='#1a1410';g.fillRect(cx-22,cy-10,44,70);g.fillStyle='#0c0a0a';g.beginPath();g.arc(cx,cy-22,14,0,TAU);g.fill();g.fillRect(cx-18,cy-8,36,48);}
  // the investor in the light, on the left
  const sp=g.createRadialGradient(x+w*.27,y+h*.45,5,x+w*.27,y+h*.45,h*.5);sp.addColorStop(0,'rgba(255,240,200,.35)');sp.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=sp;g.fillRect(x,y,w,h);
  const px=x+w*.27,py=y+h*.5;g.fillStyle='#5a1830';g.fillRect(px-30,py-6,60,80);g.fillStyle='#e8c0a0';g.beginPath();g.arc(px,py-26,20,0,TAU);g.fill();g.fillStyle='#1a1010';g.beginPath();g.arc(px,py-32,21,Math.PI,TAU);g.fill();g.fillRect(px-21,py-32,7,34);g.fillRect(px+14,py-32,7,34);
  // the table with stacks of cash
  g.fillStyle='#3a2a1a';g.fillRect(x,y+h*.72,w,h*.28);for(let i=0;i<7;i++){g.fillStyle='#4a8a3a';g.fillRect(x+w*.1+i*w*.11,y+h*.68-(i%3)*6,w*.08,10+(i%3)*6);g.fillStyle='#2a5a20';g.fillRect(x+w*.1+i*w*.11,y+h*.68-(i%3)*6+4,w*.08,2);}
  g.restore();}
 // the investor asks: "Could it be you?" (speech bubble, top right)
 function couldItBe(x,y,w,h,f){if(f<.12)return;const a=Math.min(1,(f-.12)*6),bx=x+w*.56,by=y+h*.1,bw=w*.4,bh=h*.2;g.save();g.globalAlpha=a;g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=3;
  g.beginPath();g.roundRect(bx,by,bw,bh,14);g.fill();g.stroke();g.beginPath();g.moveTo(bx+bw*.18,by+bh-2);g.lineTo(bx-w*.12,by+bh+h*.1);g.lineTo(bx+bw*.36,by+bh-2);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(bx+bw*.17,by+bh-5,bw*.21,6);
  g.font=font(Math.round(bh*.32));g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';const s2='Could it be you?';const m=g.measureText(s2).width;if(m>bw-14)g.font=font(Math.round(bh*.32*(bw-14)/m));g.fillText(s2,bx+bw/2,by+bh/2);g.restore();}
 // an ad with no picture yet: a loud 90s title card
 function adCard(ad,x,y,w,h,t){let hv=0;for(const c of ad[0])hv=(hv*31+c.charCodeAt(0))%360;const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,`hsl(${hv},80%,45%)`);gr.addColorStop(1,`hsl(${(hv+60)%360},85%,25%)`);g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x+w/2,y+h*.4);g.rotate(t*.3);g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(0,0);g.lineTo(w,-w*.12);g.lineTo(w,w*.12);g.closePath();g.fill();}g.restore();
  label(ad[1],x+w/2,y+h*.38,30,'#fff',{align:'center',max:w-16});}
 function sidePanel(t,clock){const x=382,y=12,w=GW-x-12,h=258;box(x,y,w,h,'#1c2f9e','#0a1250');const k=Math.floor(t/7)%3;
  // the clock bar is always on top
  box(x+8,y+8,w-16,52,'#3a54d8','#1a2a90','#cfe0ff');label(clock,x+20,y+34,30,'#fff');label('TUE · NOV 26',x+w-20,y+34,17,'#fff23a',{align:'right',w:800});
  const by=y+70,bh=h-78;
  if(k===0){const wm=Math.floor(t/21)%2===1;label('NOW SHOWING',x+w/2,by+20,18,'#9fd0ff',{align:'center'});label(wm?'WHO WANTS TO BE':'THE PRICE',x+w/2,by+62,wm?28:34,'#fff23a',{align:'center',max:w-24});label(wm?'A MILLIONAIRE':'IS RIGHT',x+w/2,by+100,wm?28:34,'#fff23a',{align:'center',max:w-24});
   label(wm?SHOWS.wm.slot:SHOWS.tpir.slot,x+w/2,by+140,17,'#fff',{align:'center',w:800});label('TAP IT TO WATCH',x+w/2,by+168,15,'#9fd0ff',{align:'center',w:800});}
  else if(k===1){label('LOCAL FORECAST',x+w/2,by+18,18,'#9fd0ff',{align:'center'});const cw=(w-24)/3;
   WEATHER.forEach(([d,ic,hi,lo],i)=>{const cx=x+12+cw*(i+.5),cy=by+80;box(x+12+cw*i+3,by+34,cw-6,bh-44,'#2440c0','#10206a','#7aa0ff');label(d,cx,by+50,16,'#fff',{align:'center'});
    if(ic!=='rain'){g.fillStyle='#ffd23a';g.beginPath();g.arc(cx-(ic==='part'?8:0),cy,16,0,TAU);g.fill();for(let r=0;r<8;r++){const a=r/8*TAU+t*.4;g.strokeStyle='#ffd23a';g.lineWidth=3;g.beginPath();g.moveTo(cx-(ic==='part'?8:0)+Math.cos(a)*21,cy+Math.sin(a)*21);g.lineTo(cx-(ic==='part'?8:0)+Math.cos(a)*26,cy+Math.sin(a)*26);g.stroke();}}
    if(ic!=='sun'){g.fillStyle='#e8eef8';[[0,6,16],[14,4,13],[-14,8,12]].forEach(([dx,dy,r])=>{g.beginPath();g.arc(cx+dx+(ic==='part'?8:0),cy+dy,r,0,TAU);g.fill();});}
    if(ic==='rain'){g.strokeStyle='#7ac8ff';g.lineWidth=2;for(let r=0;r<5;r++){const yy=(t*60+r*13)%22;g.beginPath();g.moveTo(cx-16+r*8,cy+20+yy);g.lineTo(cx-19+r*8,cy+26+yy);g.stroke();}}
    label(`${hi}°`,cx,by+130,26,'#fff23a',{align:'center'});label(`${lo}°`,cx,by+158,17,'#9fd0ff',{align:'center'});});}
  else{// the ad: the whole 16:9 picture (owner, Dec 17: the old strip cut most of it off on phones), name and slogan over its calm bottom
   const ad=ADS.length?ADS[Math.floor(t/21)%ADS.length]:null;label('Available TODAY at your local store!',x+w/2,by+12,15,'#fff',{align:'center',w:800,max:w-16});
   if(ad){const pic=SS.picture(ad[0]),aw=Math.min(w-16,(bh-28)*16/9),ah=aw*9/16,ax=x+(w-aw)/2,ay=by+24+(bh-28-ah)/2;
    if(pic){g.save();g.beginPath();g.rect(ax,ay,aw,ah);g.clip();const kk=Math.max(aw/pic.width,ah/pic.height);g.drawImage(pic,ax+(aw-pic.width*kk)/2,ay+(ah-pic.height*kk)/2,pic.width*kk,pic.height*kk);g.restore();}
    else adCard(ad,ax,ay,aw,ah,t);
    const sh=g.createLinearGradient(0,ay+ah*.55,0,ay+ah);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,10,.85)');g.fillStyle=sh;g.fillRect(ax,ay+ah*.55,aw,ah*.45);
    label(ad[1],ax+aw/2,ay+ah-30,21,'#fff23a',{align:'center',max:aw-12});label(ad[2],ax+aw/2,ay+ah-11,12,'#fff',{align:'center',w:800,max:aw-12});
    g.strokeStyle='#cfe0ff';g.lineWidth=2;g.strokeRect(ax,ay,aw,ah);}}}
 function grid(t){const top=TOP;// header: the time slots
  g.fillStyle='#0a1250';g.fillRect(0,top-4,GW,GH-top+4);box(4,top,CHW,HEAD,'#3a54d8','#1a2a90');label('TUE',4+CHW/2,top+HEAD/2,15,'#fff23a',{align:'center'});
  ['9:00 AM','9:30 AM','10:00 AM','10:30 AM'].forEach((s2,i)=>{box(CHW+4+i*SLOT,top,SLOT,HEAD,'#3a54d8','#1a2a90');label(s2,CHW+12+i*SLOT,top+HEAD/2,15,'#fff');});
  // the rows crawl up and wrap round
  const y0=top+HEAD+2,area=GH-y0,speed=15,total=ROWS.length*ROW_H,off=(t*speed)%total;g.save();g.beginPath();g.rect(0,y0,GW,area);g.clip();
  for(let r=0;r<ROWS.length+Math.ceil(area/ROW_H)+1;r++){const row=ROWS[r%ROWS.length],y=y0+r*ROW_H-off;if(y>GH||y+ROW_H<y0)continue;
   box(4,y+1,CHW,ROW_H-2,'#2238b8','#0e1a78','#6f8cff');label(row[0],12,y+ROW_H/2,24,'#fff');label(row[1],CHW-4,y+ROW_H/2,16,'#fff23a',{align:'right'});
   let sx=0;for(const [title,len,kind] of row[2]){const x=CHW+4+sx*SLOT,w=len*SLOT;sx+=len;
    const show=SHOWS[kind],need2=show?.two&&onePlayer,lit=!!show&&!need2,pulse=.5+.5*Math.sin(t*4);
    if(kind==='movie')box(x,y+1,w,ROW_H-2,'#8a1e3a','#4a0c1e','#d87a98');else if(kind==='corncob')box(x,y+1,w,ROW_H-2,'#d8a018','#7a5008','#ffe27a');else if(lit)box(x,y+1,w,ROW_H-2,`rgb(${120+40*pulse},${200+30*pulse},255)`,'#3a8ad8','#ffffff');else box(x,y+1,w,ROW_H-2,'#2a44c8','#132290','#7a96ff');
    const tag=need2?'2P':'';label(title,x+8,y+ROW_H/2,19,lit||kind==='corncob'?'#06124a':'#fff',{max:w-14-(tag?44:0)});if(tag)label(tag,x+w-8,y+ROW_H/2,13,'#fff23a',{align:'right'});
    if(need2)hits.push({x,y,w,h:ROW_H,note:'two'});else if(NOTES[kind])hits.push({x,y,w,h:ROW_H,note:kind});if(lit)hits.push({x,y,w,h:ROW_H,pick:kind==='tpir'?'episode':kind});}}
  g.restore();}
 // 1 PLAYER (owner, Nov 26: "the TV guide should just scroll down a bit after you've selected and have these options on that screen"):
 // the guide slides up and a listing box comes in under it: PLAY ALONE / VS CPU, in the guide's own look
 function chooser(t,y0){const h=GH-y0,x=4,w=GW-8;box(x,y0+2,w,h-4,'#1c2f9e','#0a1250','#cfe0ff');
  const sh=showOf(choosing)||SHOWS.tpir,[aSub,cSub]=sh.alone||SHOWS.tpir.alone;label(`${sh.title}  ·  ${sh.slot}`,x+w/2,y0+26,22,'#fff23a',{align:'center',max:w-20});label('HOW DO YOU WANT TO PLAY?',x+w/2,y0+54,17,'#fff',{align:'center',w:800});
  const pulse=.5+.5*Math.sin(t*4),bw=(w-36)/2,bh=Math.min(70,h-92),by=y0+76;
  [['PLAY ALONE',aSub,'alone'],['VS CPU',cSub,'cpu']].forEach(([l,sub,pick],i)=>{const bx=x+12+i*(bw+12);
   box(bx,by,bw,bh,`rgb(${120+40*pulse},${200+30*pulse},255)`,'#3a8ad8','#ffffff');label(l,bx+bw/2,by+bh*.4,26,'#06124a',{align:'center',max:bw-16});label(sub,bx+bw/2,by+bh*.78,13,'#06124a',{align:'center',max:bw-16,w:800});
   hits.push({x:bx,y:by,w:bw,h:bh,pick});});}
 // a tapped Corncob TV / Capital Room listing: a guide message box for a few seconds
 let note=null,noteT=-9,choosing='tpir';function drawNote(t){if(!note||t-noteT>3.2)return;const a=Math.min(1,(t-noteT)*6,(3.2-(t-noteT))*4),[l1,l2]=NOTES[note],w=560,h=96,x=(GW-w)/2,y=GH*.42;
  g.save();g.globalAlpha=a;box(x,y,w,h,note==='corncob'?'#d8a018':'#1c2f9e','#0a1250','#ffffff');label(l1,GW/2,y+36,24,note==='corncob'?'#06124a':'#fff23a',{align:'center',max:w-24});label(l2,GW/2,y+70,16,note==='corncob'?'#06124a':'#fff',{align:'center',max:w-24,w:800});g.restore();}
 return {cv,hits,note(k,t){note=k;noteT=t;},choosing(k){choosing=k;},draw(t,clock,pk=0){hits.length=0;g.setTransform(1,0,0,1,0,0);g.fillStyle='#08104a';g.fillRect(0,0,GW,GH);const off=GH*.4*pk;
  g.save();g.translate(0,-off);promo(t);sidePanel(t,clock);grid(t);g.restore();if(off>0){for(const h of hits)h.y-=off;if(pk>=1){hits.length=0;}chooser(t,GH-off);}else drawNote(t);}};}
// ---- TV static frames (made once)
let STATIC=null;function staticFrames(){if(STATIC)return STATIC;STATIC=[0,1,2,3].map(()=>{const c=document.createElement('canvas');c.width=180;c.height=135;const g=c.getContext('2d'),im=g.createImageData(180,135);
 for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}g.putImageData(im,0,0);return c;});return STATIC;}
async function runGuide(s,{onePlayer=false}={}){
 const [c,x]=s.canvas(900,560,{fill:true});fullBleed(s,{bg:'#120c08'});
 const ADS=pickAds();await SS.ready(['tv-frame','tv-frame-tall','tv-frame-fold','guide-promo-1','guide-promo-2','guide-promo-3','guide-promo-4','guide-promo-coffinflop','guide-promo-capitalroom','guide-promo-millionaire','guide-promo-buffboys','guide-promo-wheel','guide-promo-deal','guide-promo-newlywed','guide-promo-roast','guide-promo-pictionary','keyart:newlywed-spirit','keyart:roast-battle','keyart:draw-it','keyart:trivia-hardcore','keyart:little-buff-boys',...ADS.map(a=>a[0]),'keyart:price-bid-off-logo'],3500);if(!s.alive)return null;
 const G=makeGuide(ADS,onePlayer),mus=guideMusic();s.cleanup(()=>mus.stop());
 let t=0,phase='guide',phT=0,pick=null,alone=false,pk=0,screen={x:0,y:0,w:0,h:0},osd=null,choice=[];
 const clockAt=()=>{const sec=Math.floor(t)%60;return `8:59:${String(sec).padStart(2,'0')}`;};
 // the set for this screen shape, laid to cover the screen; the guide goes on its screen hole
 function layout(){const W=s.W,H=s.H,sh=require("src/bgShape.js").shape(W,H),slot=sh==='tall'?'tv-frame-tall':sh==='fold'?'tv-frame-fold':'tv-frame',pic=SS.picture(slot)||SS.picture('tv-frame'),geo=SS.TV_GEOM[pic===SS.picture(slot)?slot:'tv-frame'];
  if(!pic){const w=Math.min(W*.9,(H-60)*4/3),h=w*.75;return {pic:null,screen:{x:(W-w)/2,y:(H-h)/2,w,h}};}
  // cover, but never cut the screen: zoom out until the whole screen hole fits on the phone, screen centred across
  const [sx,sy,sw,shh]=geo.screen,k0=Math.max(W/pic.width,H/pic.height),k=Math.min(k0,(W-12)/sw,(H-56)/shh);
  const fx=W/2-(sx+sw/2)*k;let fy=(H-pic.height*k)/2;if(fy+sy*k<46)fy=46-sy*k;if(fy+(sy+shh)*k>H-6)fy=H-6-(sy+shh)*k;
  return {pic,k,fx,fy,screen:{x:fx+sx*k,y:fy+sy*k,w:sw*k,h:shh*k}};}
 function draw(){const g=x,W=s.W,H=s.H;g.setTransform(s.dpr||1,0,0,s.dpr||1,0,0);g.fillStyle='#120c08';g.fillRect(0,0,W,H);const L=layout();screen=L.screen;const S=screen;
  // the room round the set: the same picture, bigger and darker, where the set doesn't reach the phone's edges
  if(L.pic){const k0=Math.max(W/L.pic.width,H/L.pic.height)*1.15;g.globalAlpha=.45;g.drawImage(L.pic,(W-L.pic.width*k0)/2,(H-L.pic.height*k0)/2,L.pic.width*k0,L.pic.height*k0);g.globalAlpha=1;g.fillStyle='rgba(10,6,4,.45)';g.fillRect(0,0,W,H);}
  // what the TV shows
  g.save();g.beginPath();g.roundRect(S.x,S.y,S.w,S.h,S.w*.05);g.clip();
  if(phase==='guide'||phase==='pick'||phase==='tune'&&phT<.25){G.draw(t,clockAt(),pk);g.imageSmoothingEnabled=true;g.drawImage(G.cv,S.x,S.y,S.w,S.h);}
  else{// static, then the blue screen with the channel number while the show comes on
   if(phase==='tune'&&phT<1.15){const fr=staticFrames()[Math.floor(t*30)%4];g.imageSmoothingEnabled=false;g.drawImage(fr,S.x,S.y,S.w,S.h);g.fillStyle=`rgba(0,0,0,${.15+.15*Math.sin(t*50)})`;g.fillRect(S.x,S.y+((t*400)%S.h),S.w,S.h*.08);}
   else{g.fillStyle='#000';g.fillRect(S.x,S.y,S.w,S.h);}}
  // CRT: scanlines, a curved-glass vignette and the reflection of the room
  g.globalAlpha=.16;g.fillStyle='#000';const step=Math.max(2,S.h/240);for(let yy=S.y;yy<S.y+S.h;yy+=step*2)g.fillRect(S.x,yy,S.w,step*.9);g.globalAlpha=1;
  const vg=g.createRadialGradient(S.x+S.w/2,S.y+S.h/2,Math.min(S.w,S.h)*.35,S.x+S.w/2,S.y+S.h/2,Math.max(S.w,S.h)*.72);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(S.x,S.y,S.w,S.h);
  const rf=g.createLinearGradient(S.x,S.y,S.x+S.w*.6,S.y+S.h*.5);rf.addColorStop(0,'rgba(255,255,255,.10)');rf.addColorStop(.4,'rgba(255,255,255,.03)');rf.addColorStop(.41,'rgba(255,255,255,0)');g.fillStyle=rf;g.fillRect(S.x,S.y,S.w,S.h);
  g.globalAlpha=.04+.02*Math.sin(t*60);g.fillStyle='#fff';g.fillRect(S.x,S.y,S.w,S.h);g.globalAlpha=1;
  // the channel OSD, green, in the corner
  if(osd){const fs=S.h*.11;g.font=`900 ${fs}px "Courier New",monospace`;g.textAlign='right';g.textBaseline='top';g.fillStyle='rgba(0,0,0,.6)';g.fillText(osd,S.x+S.w*.94+3,S.y+S.h*.07+3);g.fillStyle='#3cff4a';g.shadowColor='#3cff4a';g.shadowBlur=fs*.3;g.fillText(osd,S.x+S.w*.94,S.y+S.h*.07);g.shadowBlur=0;}
  choice=[];
  g.restore();
  // the set over it
  if(L.pic)g.drawImage(L.pic,L.fx,L.fy,L.pic.width*L.k,L.pic.height*L.k);else{g.strokeStyle='#5a3a1a';g.lineWidth=S.w*.05;g.strokeRect(S.x-S.w*.03,S.y-S.w*.03,S.w*1.06,S.h+S.w*.06);}
  if(phase==='guide'||phase==='pick'){const fs=clamp(Math.min(W,H)*.035,12,20);g.font=`800 ${fs}px "SC Nunito",sans-serif`;g.textAlign='center';g.textBaseline='bottom';g.fillStyle=`rgba(255,240,170,${.6+.4*Math.sin(t*3)})`;
   g.fillText(phase==='pick'?'Play alone, or against the computer?':'Tap a game show to watch',W/2,Math.min(H-8,S.y+S.h+fs*2.6));}}
 let done=null;const finished=new Promise(r=>{done=r;});
 function tune(p){if(phase!=='guide'&&phase!=='pick')return;pick=p;phase='tune';phT=0;mus.stop();mus.hiss();vibrate(15);}
 s.on(c,'pointerdown',ev=>{if(s.paused)return;ev.preventDefault();const pt=s.pointer(ev);
  if(phase!=='guide'&&phase!=='pick')return;const S=screen;if(pt.x<S.x||pt.x>S.x+S.w||pt.y<S.y||pt.y>S.y+S.h)return;const gx=(pt.x-S.x)/S.w*GW,gy=(pt.y-S.y)/S.h*GH;
  for(const h of G.hits)if(gx>=h.x&&gx<=h.x+h.w&&gy>=h.y&&gy<=h.y+h.h){if(h.note){if(phase==='guide'){G.note(h.note,t);vibrate(8);}continue;}choose(h.pick);return;}});
 // a tap on the show in 1 player opens the chooser; a pick there tunes in
 function choose(p){if(p==='alone'||p==='cpu'){if(phase!=='pick'||pk<.95)return;alone=p==='alone';vibrate(10);tune(pick);return;}const sh=showOf(p);if(phase==='guide'&&sh?.alone&&onePlayer){pick=p;G.choosing(p);phase='pick';vibrate(10);return;}if(phase==='guide')tune(p);}
 s.frame(dt=>{dt=Math.min(dt,.05);t+=dt;phT+=dt;if(phase==='pick')pk=Math.min(1,pk+dt*2.2);
  if(phase==='tune'){if(phT>.25)osd=showOf(pick)?.ch||'CH 02';if(phT>1.9){osd=null;phase='done';done({pick,alone:showOf(pick)?.alone&&onePlayer?alone:false});}}
  if(phase!=='done')draw();});
 s.debug={guide:true,get screen(){return screen;},get phase(){return phase;},get hits(){return G.hits;},tune:p=>{p=p||'episode';if(onePlayer&&showOf(p)?.alone){choose(p);pk=1;return;}tune(p);},players:v=>{if(phase!=='pick'){pick='episode';phase='pick';}pk=1;choose(v?'alone':'cpu');}};
 return finished;}
// The show picked in the guide, started as its own Arcade game (gameLauncher switchGame). Returns true when it switched.
function goToShow(s,pick){const sh=showOf(pick.pick);if(!sh||!s.switchTo)return false;
 s.switchTo({id:sh.game,alone:sh.alone?!!pick.alone:null,guide:{...(sh.guide||{}),alone:!!pick.alone,from:'guide'}});return true;}
Object.assign(exports,{runGuide,goToShow,ROWS,SHOWS});
