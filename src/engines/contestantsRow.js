// CONTESTANTS' ROW (game id contestants-row, engine 'contestantsrow'; in The Price Is Right's menu, tpirShow.js). Played like the
// show's One Bid (owner, Nov 25: "i want to see the crowd going nuts. i want to see the people get called down! the whole thing!!"):
// four contestants are called down from the audience one at a time (the name in lights, the house on its feet, they jump up and run
// down the aisle to a podium), a prize comes out, everybody bids once in turn (no two bids alike, $1 is allowed), closest to the actual
// retail price without going over wins it (+$500 for a PERFECT BID); everybody over = they all bid again under the lowest bid.
// A studio guest who wins goes up on stage and the next guest is called down to the empty podium; the newest contestant bids first.
// Players: the two players + two studio guests (characters from the game under their own names, gameshow/guests.js, never the same one
// twice in a game; played by the game on every phone);
// vs CPU the second player is the CPU. Arcade 4 prizes, board 2. Score = what you won. Online: the bidder's phone sends {b:bid}.
// Pictures (all optional, drawn fallback): cr-audience(-tall/-fold) the bleachers, stage-row(-tall/-fold) the studio, cr-podium (one
// podium, the game prints the bid in its BID window), cr-body-1..4 (headless contestant sheets, the face goes on the FACE spot),
// the studio audience (gameshow/audience.js: cr-fan-1..8, cr-seat, cr-audience + cr-audience-front), cr-comeondown (the COME ON DOWN! lettering), cr-logo; the prize on clock-platform.
const {prizeKeys}=require('src/gameFiles.js');
const ST=require("src/engines/gameshow/stage.js");
const SS=require("src/data/showSprites.js");
const SP=require("src/data/showPrizes.js");
const {createKit,txt,money}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom,clamp}=require("src/utils.js");
const {faceSprite,headFacts,drawFace}=require("src/headFacts.js");
const AUD=require("src/engines/gameshow/audience.js"),{drawnBody}=AUD;
const {guestDeck}=require("src/engines/gameshow/guests.js");
const TV=require("src/data/tpirVoice.js");
const TAU=Math.PI*2,ease=v=>1-Math.pow(1-clamp(v,0,1),3);
const SHIRTS=['#e63946','#3a86ff','#ffbe0b','#8338ec','#06d6a0','#fb5607','#ff006e','#4cc9f0','#80b918','#f15bb5'];
// One Bid items like the show's: TVs, furniture, appliances, gear, instruments, now and then a trip (showCatalog BID) + the dearer MID items
const ITEMS=[...SP.BID_PRIZES,...SP.MID_PRIZES.filter(p=>p[2]>=300)];
function nice(v,R){v=Math.max(1,v);const r=R();if(v<100)return Math.round(v);if(r<.35)return Math.round(v/50)*50||50;if(r<.6)return Math.max(1,Math.round(v/100)*100-1);if(r<.8)return Math.round(v/10)*10;return Math.round(v);}
// a studio guest's / the CPU's bid: a guess near the price (better with skill), the last bidder plays the show's tricks ($1 over
// the top bid, or $1 when it thinks everybody else is over); never a bid that's taken or (rebid) not under the limit
function cpuBid(price,bids,limit,skill,R,last){const taken=bids.filter(b=>b!=null);let est=price*(1+(R()*2-1)*(.42-.28*skill)+(R()-.5)*.12);let b=nice(est,R);
 if(last&&taken.length){const hi=Math.max(...taken),lo=Math.min(...taken);if(R()<.55&&hi<est*1.05)b=hi+1;else if(R()<.25&&lo>est*1.1)b=1;}
 if(limit)b=Math.min(b,Math.max(1,limit-1-Math.floor(R()*limit*.2)));b=Math.max(1,Math.round(b));let k=0;while(taken.includes(b)&&k++<500)b=b+1<(limit||1e9)?b+1:Math.max(1,b-k);return b;}
// the drawn podium (until cr-podium art): orange front, a bulb strip, the dark BID window
function drawnPodium(g,b,t,i){const PG=SS.CR_PODIUM,k=b.w/PG.w,[a,bb,c,d]=PG.bid;const gr=g.createLinearGradient(0,b.y,0,b.y+b.h);gr.addColorStop(0,'#e8902a');gr.addColorStop(1,'#8a3a10');g.fillStyle=gr;g.beginPath();g.roundRect(b.x,b.y,b.w,b.h,b.w*.05);g.fill();
   g.fillStyle='#ffd23f';g.fillRect(b.x,b.y+b.h*.88,b.w,b.h*.05);for(let q=0;q<8;q++){const on=(q+Math.floor(t*6)+i)%3===0;g.fillStyle=on?'#fff6c0':'#7a5a20';g.beginPath();g.arc(b.x+b.w*(q+.5)/8,b.y+b.h*.94,Math.max(1.5,b.w*.022),0,TAU);g.fill();}
   g.fillStyle='#120804';g.beginPath();g.roundRect(b.x+a*k,b.y+bb*k,(c-a)*k,(d-bb)*k,6);g.fill();}
// template references (tools/gameshow-templates.mjs): the drawn versions of the slots this game owns
function drawRef(g,W,H,slot){const CB=SS.CR_BODY;
 if(slot.startsWith('cr-body')){const col=SHIRTS[(Number(slot.slice(-1))*3)%SHIRTS.length];CB.frames.forEach((f,i)=>{const p=f.startsWith('run')?'run':f;drawnBody(g,col,i*CB.w+CB.feet[0],CB.feet[1],CB.unit,p,p==='run'?(Number(f.slice(3))-1)*.14:.3);});return;}
 if(slot==='cr-podium'){drawnPodium(g,{x:0,y:0,w:W,h:H},0,0);return;}
 if(slot==='cr-comeondown'){g.font=`900 ${H*.5}px Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=H*.05;g.strokeStyle='#c8102e';g.strokeText('COME ON DOWN!',W/2,H/2,W*.94);g.fillStyle='#ffe23a';g.fillText('COME ON DOWN!',W/2,H/2,W*.94);return;}
 if(slot.startsWith('cr-fan')){const D=SS.CR_FAN,col=SHIRTS[(Number(slot.slice(-1))*7)%SHIRTS.length];D.frames.forEach((f,i)=>drawnBody(g,col,i*D.w+D.feet[0],D.feet[1],D.unit,f,f.endsWith('2')?.18:.05));return;}
 if(slot.startsWith('cr-audience')||slot==='cr-seat')AUD.drawRef(g,slot);}
async function contestantsRow(s){
 const K=createKit(s,{kind:'row',clips:['come-on-down','perfect-bid','buzzer-overbid','buzzer-overbid-2','ding','bell'],song:null});
 const {x,net,me,cpu,board,names,snd,sfx}=K;const R=seededRandom(`${s.seed}:crow`);
 const aud=AUD.createAudience({seed:s.seed,exclude:s.players.map(p=>p.character)});
 // the guests: characters from the game under their own names, one deck per game (nobody comes down twice)
 // THE EPISODE (tpir/episode.js): one row per pricing game; the seats, bodies and guest deck stay from row to row (ep.row)
 const ep=s.episode||null,row=ep?(ep.row=ep.row||{}):null;
 const dealGuest=row?.deal||guestDeck(s.seed,[...s.players.map(p=>p.character),...(ep?.exclude||[])],'crow:guests');if(row)row.deal=dealGuest;
 // the seats left to right: the two players in the middle, a guest at each end
 // bodies: any of the 12 show bodies (cr-body-1..4 contestants, cr-fan-1..8 audience members), dealt from a shuffled deck so nobody
 // on the row matches; now and then (CAMEO_K) a body from one of our other games instead
 const CAMEO_K=1/50,deck=[];let cameos=null;
 const nextBody=()=>{if(!deck.length){const d=[...Array(12).keys()];for(let i=d.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[d[i],d[j]]=[d[j],d[i]];}deck.push(...d.filter(b=>!seats_?.some(o=>o.body===b)));}
  const body=deck.shift();let cameo=null;if(R()<CAMEO_K){cameos=cameos||aud.cameoList();if(cameos.length)cameo=cameos[Math.floor(R()*cameos.length)];}return {body,cameo};};
 let seats_=null;const newGuest=()=>{const g=dealGuest()||{name:'Guest',short:'Guest',col:'#e86a92',id:null};return {name:g.short,full:g.name,col:g.col,face:g.id,guest:true,...nextBody()};};
 const short=n=>String(n).replace(/\s*\(CPU\)\s*$/i,'');
 const seats=row?.seats||[newGuest(),{p:0,name:short(names[0]),col:'#e63946',...nextBody()},ep?.alone||s.solo?.alone?newGuest():{p:1,name:short(names[1]),col:'#3a86ff',...nextBody()},newGuest()].map(o=>({...o,bid:null,won:[],score:0,in:0,here:false,pose:'stand',poseT:0,mood:'normal',lit:0}));seats_=seats;
 if(row){row.seats=seats;seats.forEach(o=>{o.bid=null;o.over=false;o.lit=0;o.pose='stand';o.score=0;o.in=o.here?1:0;});}
 const N=ep?1:board?2:4,items=[];{const bag=ITEMS.slice();for(let i=0;i<N;i++)items.push(bag.splice(Math.floor(R()*bag.length),1)[0]);}
 snd.prepare(items.map(it=>`It's ${TV.art(it[1])}!`));if(ep?.want)snd.want(ep.want);
 items.forEach(it=>SP.prizePhoto(it[0]));
 let scene='row',call=null,item=null,itemT=0,priceShown=false,limit=0,cur=-1,typed='',warn=null,warnT=0,hype=0,keys=[],quick=[],tries=0,actual=null;
 const human=ci=>{const st=seats[ci];return st.p!=null&&(net?st.p===me:!(cpu&&st.p===1));};
 const remote=ci=>{const st=seats[ci];return st.p!=null&&net&&st.p!==me;};
 let resolveBid=null;
 // ---- people
 const CB=SS.CR_BODY;
 // the sheet for body k: 0-3 = cr-body-N (contestants, run frames), 4-11 = cr-fan-N (audience: no run/sad frames)
 function sheetOf(k){if(k<4){const p=SS.picture('cr-body-'+(k+1));return p?{img:p,D:SS.CR_BODY}:null;}const p=SS.picture('cr-fan-'+(k-3));return p?{img:p,D:SS.CR_FAN}:null;}
 // the frame for a pose on a sheet with nf frames: runs on an audience sheet are fists-up cheering steps, sad = stand
 function frameFor(D,nf,pose,t){const fr=D.frames.slice(0,nf),b=Math.floor(t*6)%2,has=f=>fr.includes(f);
  const want=pose==='run'?(has('run1')?'run'+(1+Math.floor(t*11)%4):(b?'cheer1':'cheer2')):pose==='cheer'?(has('cheer')?'cheer':(b?'cheer1':'cheer2')):pose==='clap'?(has('clap')?'clap':(b?'clap1':'clap2')):pose==='sad'&&!has('sad')?'stand':pose;
  const i=fr.indexOf(want);return i>=0?i:0;}
 // a contestant standing with feet on (fx,fy), h tall; pose stand/run/jump/cheer/clap/sad; the face from the player or the guest
 function person(g,o,fx,fy,h,pose,t,dir=1){const u=h/100;let jump=0;if(pose==='jump')jump=Math.abs(Math.sin(t*7))*14*u;
  if(o.cameo){const id=o.p!=null?s.players[o.p]?.character:o.face;aud.person(g,{face:id,cameo:o.cameo,dir,ph:0,beat:1,row:99},fx,fy,h,pose==='stand'?0:1,t,pose);return;}
  fy-=jump;const sh=sheetOf(o.body);let face={x:fx,y:fy-CB.face[1]*h};
  if(sh){const D=sh.D,nf=Math.max(1,Math.round(sh.img.width/D.w)),fi=frameFor(D,nf,pose,t),fw=sh.img.width/nf,k=h/D.unit,sp=(D.spots&&D.spots[fi])||D.spot;
   // the photo bodies face the camera and their shirts carry writing: never mirrored (only the face turns)
   g.save();g.translate(fx,fy);g.drawImage(sh.img,fi*fw,0,fw,sh.img.height,-D.feet[0]*k,-D.feet[1]*k,fw*k,sh.img.height*k);g.restore();
   face={x:fx+(sp[0]-D.feet[0])*k,y:fy+(sp[1]-D.feet[1])*k+h*AUD.FACE_DROP};}
  else{drawnBody(g,o.col,fx,fy,h,pose,t);face={x:fx,y:fy-CB.face[1]*h};}
  // the face (width CB.faceW x h): the player's own, else the guest's character picture, else a drawn head
  const fw=CB.faceW*h,mood=pose==='sad'?'sad':(pose==='jump'||pose==='cheer')?'win':o.mood||'normal';
  if(o.p!=null){drawFace(s,g,o.p,face.x,face.y,fw/.6,mood,dir,.6);return face;}
  const sp=o.face?faceSprite(o.face,headFacts(o.face,mood)?mood:'normal',fw,dir):null;
  if(sp)g.drawImage(sp.cv,face.x+sp.x,face.y+sp.y);else{g.fillStyle='#f1c7a3';g.beginPath();g.ellipse(face.x,face.y,fw*.55,fw*.68,0,0,TAU);g.fill();g.fillStyle='#4a2c18';g.beginPath();g.ellipse(face.x,face.y-fw*.42,fw*.6,fw*.36,0,Math.PI,TAU);g.fill();
   g.fillStyle='#222';g.beginPath();g.arc(face.x-fw*.2,face.y-fw*.05,fw*.07,0,TAU);g.arc(face.x+fw*.2,face.y-fw*.05,fw*.07,0,TAU);g.fill();g.strokeStyle='#222';g.lineWidth=fw*.06;g.beginPath();g.arc(face.x,face.y+fw*.15,fw*.2,.2,Math.PI-.2);g.stroke();}
  return face;}
 // ---- the audience (call-down scene): gameshow/audience.js = rows of show-audience bodies with faces from the game (+ a rare cameo
 // body from another of our games), all cheering with the house
 // ---- the camera (owner, Dec 9: "3 camera shots... separately like the real show"). STAGE = the studio with the host, the model and
 // the prize on the turntable; MODEL = pushed in on the model and the prize; CROWD = the call-down (scene 'crowd'); ROW = the four
 // contestants at their podiums with another part of the house behind them (its own crowd, aud2, so the studio seems bigger) and the
 // prize in a box; PLAYER = pushed in on the one bidding, the keypad beside. The show cuts between them as the host talks, the model
 // presents, the players bid; when the host talks off camera his words are a caption
 const aud2=AUD.createAudience({seed:`${s.seed}:row-crowd`,noAisle:true,exclude:s.players.map(p=>p.character)});
 let shot='stage',shotSeat=-1,shotT=0;
 const cut=(name,seat=-1)=>{if(shot===name&&shotSeat===seat)return;shot=name;shotSeat=seat;shotT=0;};
 const PR=()=>SS.CR_PODIUM.h/SS.CR_PODIUM.w;
 // the contestants stand behind their podiums with the podium top at the waist, like the show (owner, Nov 25): feet near the podium foot
 const feetY=(b,bh)=>b.y+Math.min(b.h*.96,bh*.54);
 // STAGE: the turntable in the middle of the floor, the host left of it, the model right of it, all standing on the same floor line
 function stageLay(){const W=K.W,H=K.H,wide=K.wide,foot=wide?H*.95:H*.84,ch=ST.personH(W,H),pw=wide?Math.min(W*.3,H*.62):Math.min(W*.56,H*.3);
  return {foot,ch,pw,cx:W/2,host:{x:wide?W*.11:W*.17,y:foot,h:ch,side:-1},model:{x:wide?W*.82:W*.84,y:foot,h:ch*.97,side:1}};}
 // ROW: the four podiums across the bottom of the screen, the prize box where it covers no head
 function rowLay(){const W=K.W,H=K.H,wide=K.wide,sw=W/4,pw=wide?Math.min(sw*.9,H*.36/PR()):W*.29,ph=pw*PR(),py=H-ph-(wide?4:12),bodyH=ph*1.8;
  const pod=seats.map((o,i)=>({x:sw*(i+.5)-pw/2,y:py,w:pw,h:ph})),headTop=feetY(pod[0],bodyH)-bodyH*1.02;
  const houseY=py+ph*.6-W*1.3*9/16,bh=wide?clamp(headTop-14,60,H*.34):Math.min(W*.7,houseY-K.top-K.fs*4.5),bw=wide?bh*1.3:Math.min(W*.8,bh*1.5);
  const box=wide?{x:10,y:8,w:bw,h:bh}:{x:(W-bw)/2,y:K.top+6,w:bw,h:bh};
  const cap=wide?{x:box.x+box.w+14,y:K.top+4,w:W-box.w-38}:{x:12,y:box.y+box.h+10,w:W-24};
  return {pod,bodyH,box,cap,houseY};}
 // PLAYER: the bidder big behind their podium on one side (top on upright phones), the keypad on the other
 function playerLay(){const W=K.W,H=K.H,wide=K.wide,A=wide?{x:0,y:0,w:W*.6,h:H}:{x:0,y:0,w:W,h:H*.54};
  const pw=Math.min(A.w*.6,A.h*.62/PR()),ph=pw*PR(),bodyH=ph*1.8,cx=A.x+A.w*(wide?.62:.64),b={x:cx-pw/2,y:A.y+A.h-ph*.72,w:pw,h:ph};
  const panel=wide?{x:W*.61,y:K.top,w:W*.39-8,h:H-K.top-8}:{x:8,y:A.h+6,w:W-16,h:H-A.h-14};
  const bw=wide?A.w*.32:W*.36,box={x:10,y:wide?8:K.top+4,w:bw,h:bw*.82};
  return {A,b,bodyH,panel,box};}
 // the house behind the podiums is on its feet the whole time (on the show the crowd stands and yells bids during Contestants' Row)
 const ROWHYPE=()=>Math.max(.65,hype);
 // the house at an exact scale c (screen px per picture px), its corner (x0,y0) of the whole house at the screen's top left; the whole
 // house is drawn (its crowd cache is the whole house), so whatever part shows has all its people
 function houseAt(g,t,c,x0,y0,minRow=0){const G=aud2.viewOf(1000,500).G,Wv=G.W*c,Hv=G.H*c;g.save();g.translate(-x0,-y0);aud2.draw(g,Wv,Hv,t,{hype:ROWHYPE(),dpr:Math.min(s.dpr||1,2),minRow});g.restore();return {G,Wv,Hv};}
 // the house behind people standing at podiums, in the area A: ONE continuous piece of the house at one scale, the row whose people
 // are about as tall as the contestants (bodyH) standing on their feet line, the rows in front of it left out (they'd tower over
 // them); above the house's top the studio ceiling and its lights carry on; fx = which part of the house (0 left .. 1 right)
 function houseBehind(g,t,A,feet,bodyH,fx,dark,size=.82){const G=houseG(),R=G.rows;let c=Math.max(A.w/G.W,bodyH/R[2].h),r=1;
  while(r<R.length-2&&R[r].h*c>bodyH*size)r++;
  const Wv=G.W*c,Hv=G.H*c,y0=R[r].y*c-(feet-A.y),top=-y0;g.save();g.beginPath();g.rect(A.x,A.y,A.w,A.h);g.clip();g.translate(A.x,A.y);
  if(top>0){const cg=g.createLinearGradient(0,0,0,top);cg.addColorStop(0,'#030109');cg.addColorStop(1,'#120720');g.fillStyle=cg;g.fillRect(0,0,A.w,top+2);
   // the light rig over the house: a truss line and spotlights, their beams down onto the crowd
   const ty=top*.35;g.fillStyle='rgba(120,110,140,.35)';g.fillRect(0,ty-1.5,A.w,3);g.save();g.globalCompositeOperation='lighter';const n=Math.max(3,Math.round(A.w/150));
   for(let j=0;j<n;j++){const lx=A.w*(j+.5)/n,ly=ty+4,bot=top+Hv*.35,bm=g.createLinearGradient(0,ly,0,bot);bm.addColorStop(0,'rgba(255,236,190,.14)');bm.addColorStop(1,'rgba(255,236,190,0)');
    g.fillStyle=bm;g.beginPath();g.moveTo(lx-6,ly);g.lineTo(lx+6,ly);g.lineTo(lx+A.w*.11,bot);g.lineTo(lx-A.w*.11,bot);g.fill();
    const r0=Math.max(10,Math.min(A.w,top)*.12),gl=g.createRadialGradient(lx,ly,0,lx,ly,r0);gl.addColorStop(0,'rgba(255,246,214,.9)');gl.addColorStop(.3,'rgba(255,236,190,.3)');gl.addColorStop(1,'rgba(255,236,190,0)');g.fillStyle=gl;g.fillRect(lx-r0,ly-r0,r0*2,r0*2);}g.restore();}
  houseAt(g,t,c,(Wv-A.w)*fx,y0,r);
  // the house's top edge melts into the ceiling
  if(top>-4){const e=Math.max(0,top),fg=g.createLinearGradient(0,e-2,0,e+Hv*.12);fg.addColorStop(0,'rgba(18,7,32,1)');fg.addColorStop(1,'rgba(18,7,32,0)');g.fillStyle=fg;g.fillRect(0,e-2,A.w,Hv*.12+2);}
  // under the feet line: the contestants' riser (the empty seats of the rows left out would show between the podiums)
  const fy=feet-A.y,fl=g.createLinearGradient(0,fy-bodyH*.05,0,A.h);fl.addColorStop(0,'rgba(10,4,20,0)');fl.addColorStop(.12,'#150a26');fl.addColorStop(1,'#0a0414');g.fillStyle=fl;g.fillRect(0,fy-bodyH*.05,A.w,A.h-fy+bodyH*.05);
  g.restore();shade(g,A.x+A.w,A.y+A.h,dark);}
 const houseG=()=>aud2.viewOf(1000,500).G;
 function shade(g,W,H,dark){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,`rgba(6,2,18,${dark+.18})`);gr.addColorStop(1,`rgba(6,2,18,${dark})`);g.fillStyle=gr;g.fillRect(0,0,W,H);}
 // ---- podium: the picture (bid printed in its window) or a drawn one; the bid in orange LED figures
 function podium(g,b,o,i,t){const PG=SS.CR_PODIUM,pic=SS.picture('cr-podium'),k=b.w/PG.w,[a,bb,c,d]=PG.bid;
  if(o.lit>0){g.save();g.globalAlpha=Math.min(1,o.lit)*(.6+.4*Math.sin(t*14));g.fillStyle='#fff3a0';g.beginPath();g.roundRect(b.x-6,b.y-6,b.w+12,b.h+12,12);g.fill();g.restore();}
  if(pic)g.drawImage(pic,b.x,b.y,b.w,b.h);
  else drawnPodium(g,b,t,i);
  const fs=(d-bb)*k*.72,cx=b.x+(a+c)/2*k,cy=b.y+(bb+d)/2*k;g.save();g.font=`900 ${fs}px "Courier New",monospace`;g.textAlign='center';g.textBaseline='middle';
  // while you type your bid it lights up on your own podium, digit by digit with a blinking cursor (Dec 14, owner: "you can't tell you're typing")
  const typing=o.bid==null&&cur===i&&resolveBid&&human(i)&&!remote(i),str=o.bid==null?(typing?('$'+typed+(Math.floor(t*3)%2?'_':' ')).slice(-7):cur===i?'_'.repeat(1+Math.floor(t*2)%3):''):money(o.bid).slice(0,7);g.fillStyle='rgba(255,120,20,.25)';g.fillText('8888'.slice(0,Math.max(4,str.length)),cx,cy);
  g.shadowColor='#ff7a1a';g.shadowBlur=fs*.35;g.fillStyle=o.over?'#ff3a2a':'#ffb03a';g.fillText(str,cx,cy);g.restore();
  // the name under the window, once they've been called down to it
  if(o.here)txt(g,o.name.toUpperCase(),cx,b.y+b.h*.62,Math.min(b.w*.15,K.fs*1.05),cur===i?'#ffe23a':'#fff',{font:'"SC Bangers",Impact,sans-serif',w:400,max:b.w*.9});
  if(o.here&&o.p!=null&&o.score>0)txt(g,money(o.score),cx,b.y+b.h*.8,Math.min(b.w*.12,K.fs*.9),'#7dff5a',{max:b.w*.9});}
 // ---- the prize on the turntable (cx, foot = its foot on the floor, pw = turntable width); returns the prize's top
 function turntable(g,cx,foot,pw,maxH){if(!item)return null;const a=ease(itemT*1.6),pk=SS.PLATFORM_GEOM,plat=SS.picture('clock-platform'),ph=pw*pk.h/pk.w,k=pw/pk.w,dy=(1-a)*pw*.3;
  ST.floorShadow(g,cx,foot-ph*.06,pw*.95,.4*a);g.save();g.globalAlpha=a;g.translate(cx,foot-ph+dy);
  if(plat)g.drawImage(plat,-pw/2,0,pw,ph);else{g.fillStyle='#c8c8d8';g.beginPath();g.ellipse(0,ph*.68,pw*.48,ph*.16,0,0,TAU);g.fill();g.fillStyle='#8a8aa0';g.fillRect(-pw*.48,ph*.68,pw*.96,ph*.18);}
  const ty=pk.top[1]*k,bh=Math.min(maxH,pw*1.05);
  // the prize itself stands on the turntable (owner, Nov 26: no white box, just the item)
  ST.drawPrizeOn(g,SP.prizePhoto(item[0]),0,ty+bh*.02,pw*.98,bh,{emoji:item[3]});g.restore();return foot-ph+dy+ty-bh;}
 // the ACTUAL RETAIL PRICE card (centred on cx, top y)
 function priceCard(g,cx,y,w){const h=K.fs*3.2;g.fillStyle='rgba(20,6,46,.92)';g.beginPath();g.roundRect(cx-w/2,y,w,h,10);g.fill();g.strokeStyle='#ffd75a';g.lineWidth=3;g.stroke();
  txt(g,'ACTUAL RETAIL PRICE',cx,y+h*.27,K.fs*.75,'#ffd75a',{max:w*.9});txt(g,money(item[2]),cx,y+h*.66,K.fs*1.7,'#7dff5a',{font:'"SC Bangers",Impact,sans-serif',w:400});}
 // the prize box on the podium shots, so the bidders still see what they're bidding on (owner, Dec 9)
 function prizeBox(g,B){if(!item)return;const fs=K.fs,lab=fs*1.25,arp=priceShown?fs*2.3:0,nm=fs*1.5;g.save();
  g.fillStyle='rgba(20,6,46,.9)';g.beginPath();g.roundRect(B.x,B.y,B.w,B.h,12);g.fill();g.strokeStyle='#ffd75a';g.lineWidth=3;g.stroke();
  txt(g,'UP FOR BIDS',B.x+B.w/2,B.y+lab*.55,fs*.72,'#ffd75a',{max:B.w*.9});
  const ph=B.h-lab-nm-arp-6;if(ph>12){g.save();g.beginPath();g.rect(B.x+4,B.y+lab,B.w-8,ph);g.clip();ST.drawPrizeOn(g,SP.prizePhoto(item[0]),B.x+B.w/2,B.y+lab+ph,(B.w-16),ph*.96,{emoji:item[3]});g.restore();}
  txt(g,item[1],B.x+B.w/2,B.y+lab+ph+nm*.5,fs*.85,'#fff',{max:B.w*.92});
  if(priceShown)txt(g,'ARP '+money(item[2]),B.x+B.w/2,B.y+B.h-arp*.52,fs*1.3,'#7dff5a',{font:'"SC Bangers",Impact,sans-serif',w:400,max:B.w*.92});g.restore();}
 // the other bids so far (the close-up shows only the bidder)
 function bidsList(g,x,y,w){const fs=K.fs,lh=fs*1.35,ls=seats.map((o,i)=>[o,i]).filter(([o,i])=>o.here&&i!==cur&&o.bid!=null);if(!ls.length)return;
  g.fillStyle='rgba(20,6,46,.8)';g.beginPath();g.roundRect(x,y,w,lh*ls.length+fs*.6,10);g.fill();
  ls.forEach(([o],j)=>{const yy=y+fs*.3+lh*(j+.5);txt(g,o.name.slice(0,10),x+fs*.6,yy,fs*.82,'#fff',{align:'left',max:w*.55});txt(g,money(o.bid),x+w-fs*.6,yy,fs*.95,o.over?'#ff6a5a':'#ffb03a',{align:'right'});});}
 // the host's words while he's off camera: a caption with his name
 function caption(g,C){if(!K.hostSay)return;const fs=K.fs*.88;g.save();g.font=`800 ${fs}px "SC Nunito",sans-serif`;const words=K.hostSay.text.split(' '),lines=[];let l='';
  for(const w of words){const tr=l?l+' '+w:w;if(g.measureText(tr).width>C.w-fs*4.6&&l){lines.push(l);l=w;}else l=tr;}if(l)lines.push(l);
  const lh=fs*1.25,h=lines.length*lh+fs*.7,w=Math.min(C.w,Math.max(...lines.map(s=>g.measureText(s).width))+fs*5),x=C.x+(C.w-w)/2;
  g.fillStyle='rgba(10,4,28,.86)';g.beginPath();g.roundRect(x,C.y,w,h,10);g.fill();g.fillStyle='#c8102e';g.beginPath();g.roundRect(x+fs*.35,C.y+fs*.35,fs*3.4,fs*1.3,6);g.fill();
  txt(g,'BOB',x+fs*2.05,C.y+fs*1.02,fs*1.05,'#fff',{font:'"SC Bangers",Impact,sans-serif',w:400});
  g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';lines.forEach((s,j)=>g.fillText(s,x+fs*4.2,C.y+fs*.35+lh*(j+.5)));g.restore();}
 // ---- the side / bottom panel: the bids so far, or the keypad while you bid
 function drawPanel(g,P,t){g.fillStyle='rgba(20,6,46,.78)';g.beginPath();g.roundRect(P.x,P.y,P.w,P.h,12);g.fill();keys=[];quick=[];const fs=K.fs;
  if(cur>=0&&human(cur)&&resolveBid){const o=seats[cur],hdr=fs*2.2;txt(g,`${o.name.toUpperCase()}, YOUR BID${limit?' (under '+money(limit)+')':''}`,P.x+P.w/2,P.y+hdr*.32,fs*.8,'#ffe23a',{max:P.w*.92});
   const dh=fs*2.1;g.fillStyle='#120804';g.beginPath();g.roundRect(P.x+P.w*.08,P.y+hdr*.62,P.w*.84,dh,8);g.fill();
   g.save();g.font=`900 ${dh*.7}px "Courier New",monospace`;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ff7a1a';g.shadowBlur=8;g.fillStyle='#ffb03a';g.fillText(typed?'$'+Number(typed).toLocaleString('en-US'):'$',P.x+P.w/2,P.y+hdr*.62+dh/2);g.restore();
   const ky=P.y+hdr*.62+dh+6,kh=P.y+P.h-ky-6,side=P.w>kh*1.5;
   // wide panels: digits left, quick buttons right; else quick buttons as a 5th row
   const gw=side?P.w*.66:P.w*.92,gx=P.x+(side?P.w*.03:P.w*.04),rows=side?4:5,cw=gw/3,ch=kh/rows;const labels=['1','2','3','4','5','6','7','8','9','⌫','0','BID'];
   labels.forEach((l,j)=>{const b={x:gx+(j%3)*cw+2,y:ky+Math.floor(j/3)*ch+2,w:cw-4,h:ch-4,l};keys.push(b);K.button(g,b,l,()=>press(l),{col:l==='BID'?'#1a9a3a':l==='⌫'?'#7a2a2a':'#c8102e',size:Math.min(ch*.5,fs*1.4)});});
   const hi=Math.max(0,...seats.map(o=>o.bid||0)),qs=[['$1',1]];if(hi&&(!limit||hi+1<limit))qs.push([`+$1 (${money(hi+1)})`,hi+1]);
   qs.forEach(([l,v],j)=>{const b=side?{x:P.x+P.w*.71,y:ky+j*ch+2,w:P.w*.26,h:ch-4,l}:{x:gx+j*gw/2+2,y:ky+4*ch+2,w:gw/2-4,h:ch-4,l};quick.push({...b,v});K.button(g,b,l,()=>{typed=String(v);press('BID');},{col:'#2a6ad0',size:Math.min(ch*.36,fs)});});
   if(warn&&warnT>0)txt(g,warn,P.x+P.w/2,P.y+P.h-fs*.8,fs*.85,'#ff6a5a',{max:P.w*.92});return;}
  // the bids board
  txt(g,limit?`REBID: UNDER ${money(limit)}`:'THE BIDS',P.x+P.w/2,P.y+fs*1.2,fs*1.1,'#ffd75a',{font:'"SC Bangers",Impact,sans-serif',w:400});
  const lh=Math.min(fs*2.2,(P.h-fs*3)/6);seats.forEach((o,i)=>{if(!o.here)return;const y=P.y+fs*2.6+i*lh+lh/2;txt(g,o.name.slice(0,10),P.x+fs*.8,y,fs*.9,cur===i?'#ffe23a':'#fff',{align:'left',max:P.w*.5});
   txt(g,o.bid==null?'—':money(o.bid),P.x+P.w-fs*.8,y,fs*1.05,o.over?'#ff6a5a':'#ffb03a',{align:'right'});});
  if(seats.some(o=>o.p!=null)){const y=P.y+fs*2.6+4.4*lh;g.fillStyle='rgba(255,255,255,.15)';g.fillRect(P.x+fs*.6,y-lh*.5,P.w-fs*1.2,1);
   seats.filter(o=>o.p!=null&&o.here).forEach((o,j)=>txt(g,`${o.name.slice(0,9)}: ${money(o.score)}`,P.x+P.w/2,y+lh*.25+j*lh*.62,fs*.8,'#7dff5a',{max:P.w*.92}));}}
 function press(l){if(!resolveBid)return;snd.hush();if(l==='⌫'){typed=typed.slice(0,-1);return;}if(l==='BID'){const v=Number(typed);const err=bad(v);if(err){warn=err;warnT=2.2;snd.sfx.wrong?.();return;}const r=resolveBid;resolveBid=null;r(v);return;}
  if(typed.length<5&&!(typed===''&&l==='0'))typed+=l;}
 function bad(v){if(!v||v<1)return'Type a bid first';if(limit&&v>=limit)return`It has to be under ${money(limit)}`;if(seats.some((o,i)=>i!==cur&&o.bid===v))return'That bid is taken!';return null;}
 // ---- drawing: one camera shot at a time
 const OFF={host:{x:-9999,y:0,h:1,side:-1,hide:true},model:{x:-9999,y:0,h:1,side:1,hide:true},focus:0};
 function contestants(g,pod,bodyH,t,only=-1){seats.forEach((o,i)=>{if(!o.here||(only>=0&&i!==only))return;const b=pod[i],slide=(1-ease(o.in))*(i<2?-1:1)*K.W*.6,fx=b.x+b.w/2+slide,fy=feetY(b,bodyH);
  person(g,o,fx,fy,bodyH,o.in<.98?'run':o.pose,t+i,i<2?1:-1);});seats.forEach((o,i)=>{if(only<0||i===only)podium(g,pod[i],o,i,t);});}
 K.frame(dt=>{K.base();const t=K.t;hype=Math.max(0,hype-dt*.25);warnT-=dt;if(item)itemT+=dt;shotT+=dt;
  seats.forEach(o=>{if(o.here)o.in=Math.min(1,o.in+dt*1.6);o.lit=Math.max(0,o.lit-dt*.5);o.poseT-=dt;if(o.poseT<=0&&o.pose!=='stand'){o.pose='stand';}});
  const W=K.W,H=K.H;
  if(scene==='crowd'&&call){const g=K.begin();const c=call;c.t+=dt;aud.draw(g,W,H,t,{hype:Math.max(hype,c.t>.3?1:0),skipCalled:true,dpr:s.dpr||1});
   // the called contestant: gets up cheering at their seat, steps into the red aisle and runs down the stairs toward the camera
   const st=c.t,at=aud.calledAt(W,H,st),xx=at.x,yy=at.y,hh=at.h;
   // the house darkens round a spotlight that follows the contestant down the aisle
   g.save();const sr=hh*.75,sx=xx,sy=yy-hh*.55,vg=g.createRadialGradient(sx,sy,sr*.55,sx,sy,sr*1.6);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=vg;g.fillRect(0,0,W,H);
   g.globalCompositeOperation='lighter';g.globalAlpha=.22+.08*Math.sin(t*5);const sg=g.createRadialGradient(sx,sy,sr*.1,sx,sy,sr);sg.addColorStop(0,'#fff8c0');sg.addColorStop(1,'rgba(255,248,192,0)');g.fillStyle=sg;g.fillRect(0,0,W,H);g.restore();
   person(g,c.o,xx,yy,hh,at.pose,st,1);
   // COME ON DOWN! and then the name under it, at the top (owner, Nov 26: "COME ON DOWN, CATWOMAN", not over the face): small enough
   // to stay in the top band; where it still crosses the runner's face it fades back
   const nm=(c.o.full||c.o.name).toUpperCase()+'!',big=Math.min(W*.11,H*.085),cod=SS.picture('cr-comeondown'),cw=Math.min(W*.62,H*.62),ch=cod?cw*cod.height/cod.width:big*1.1,y0=K.top+4,
    ny=y0+ch+big*.62,fy=yy-hh*.8,clash=fy-hh*.18<ny+big*.6?.35:1,pop=ease(st*2.5);
   if(st>.2){const a=ease((st-.2)*3)*clash;g.save();g.globalAlpha=a;if(cod)g.drawImage(cod,W/2-cw/2,y0,cw,ch);else txt(g,'COME ON DOWN!',W/2,y0+ch/2,big*.9,'#fff',{font:'"SC Bangers",Impact,sans-serif',w:400,max:W*.9});g.restore();}
   g.save();g.globalAlpha=clash;g.translate(W/2,ny);g.scale(pop,pop);txt(g,nm,0,0,big*Math.min(1,9/Math.max(5,nm.length)),'#ffe23a',{font:'"SC Bangers",Impact,sans-serif',w:400,max:W*.92});g.restore();
   K.spots=OFF;K.overlay(g,null,{noCast:true});return;}
  // STAGE / MODEL: the studio, the turntable, the host and the model
  if(shot==='stage'||shot==='model'){const S=stageLay();K.floorY=S.foot-S.ch*.4;K.spots={host:S.host,model:S.model,focus:S.cx};const g=K.begin();
   let z=1,tx=0,ty=0;if(shot==='model'){z=1.55+Math.min(.12,shotT*.025);const fx=(S.cx+S.model.x)/2,fy=S.foot-S.ch*.5;tx=clamp(W/2-fx*z,W-W*z,0);ty=clamp(H*.5-fy*z,H-H*z,0);
    g.save();g.translate(tx,ty);g.scale(z,z);ST.drawStage(g,W,H,'row',t,{floorY:K.floorY});}
   // the second model on the other side of the prize, where there's room for her (owner, Dec 9: "the stage with Bob, the girls and
   // the prizes"); she comes and goes with the first
   if(K.wide&&K.cast.mv>.01){const x2=W*.29,a=Math.min(1,K.cast.mv*1.6);g.save();g.globalAlpha=a;ST.floorShadow(g,x2,S.foot,S.ch*.34,.32*a);
    ST.drawModel(g,x2,S.foot,S.ch*.95,K.cast.joy>0?'clap':'present',t,1-(K.cast.variant||0),S.cx>x2);g.restore();}
   const top=turntable(g,S.cx,S.foot,S.pw,S.ch*.62);
   if(shot==='model'){K.cast.draw(g,W,H,t,K.spots,!!K.hostSay);g.restore();}
   if(priceShown&&top!=null){const cw=Math.min(W*.6,K.fs*16),cy=Math.max(K.top+K.fs*2.2,(top*z+ty)-K.fs*3.6);priceCard(g,S.cx*z+tx,cy,cw);}
   if(item)txt(g,item[1],W/2,K.top+K.fs*.6,K.fs*1.15,'#fff',{max:W*.62});
   K.noBubble=shot==='model';K.overlay(g,null,{noCast:shot==='model'});K.noBubble=false;
   if(shot==='model')caption(g,{x:W*.04,y:K.top+K.fs*1.6,w:W*.92});return;}
  // PLAYER: pushed in on the bidder, the keypad beside
  if(shot==='player'&&shotSeat>=0){const P=playerLay(),i=shotSeat,g=K.begin();
   // behind the bidder: the front rows of another part of the house, a step up and back (heads about level with the bidder's), the
   // rows behind rising to the curtains; which part follows the seat
   houseBehind(g,t,P.A,feetY(P.b,P.bodyH),P.bodyH,[.06,.36,.64,.94][i],.18,.62);
   g.save();g.beginPath();g.rect(P.A.x,P.A.y,P.A.w,P.A.h);g.clip();const pod=seats.map((o,j)=>j===i?P.b:{x:-9999,y:0,w:1,h:1});
   const lg=g.createRadialGradient(P.b.x+P.b.w/2,P.b.y,P.b.w*.2,P.b.x+P.b.w/2,P.b.y,P.b.w*1.1);lg.addColorStop(0,'rgba(255,240,200,.16)');lg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=lg;g.fillRect(P.A.x,P.A.y,P.A.w,P.A.h);
   contestants(g,pod,P.bodyH,t,i);g.restore();
   drawPanel(g,P.panel,t);prizeBox(g,P.box);bidsList(g,P.box.x,P.box.y+P.box.h+8,P.box.w);
   K.spots=OFF;K.overlay(g,null,{noCast:true});return;}
  // ROW: the four contestants at their podiums, another part of the house behind them, the prize in a box
  {const R=rowLay(),g=K.begin();
   // upright phones: the four podiums are small across the width, so the house behind them is the far end of the room (the wide
   // view, smaller), under a dark studio ceiling; wide screens: a higher part of the house zoomed a little, off to one side
   houseBehind(g,t,{x:0,y:0,w:W,h:H},feetY(R.pod[0],R.bodyH),R.bodyH,K.wide?.5:.3,.26);
   if(cur>=0&&seats[cur]?.here){const b=R.pod[cur],lg=g.createRadialGradient(b.x+b.w/2,b.y,b.w*.1,b.x+b.w/2,b.y,b.w*1.1);lg.addColorStop(0,'rgba(255,240,200,.22)');lg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=lg;g.fillRect(0,0,W,H);}
   contestants(g,R.pod,R.bodyH,t);prizeBox(g,R.box);caption(g,R.cap);
   K.spots=OFF;K.overlay(g,null,{noCast:true});}});
 // ---- the flow
 let cueUntil=0;
 async function callDown(i){const o=seats[i];o.in=0;o.here=false;scene='crowd';call={o,t:0};hype=1;K.mode='play';
  if(performance.now()>cueUntil){sfx.comeOn();cueUntil=performance.now()+(snd.loaded('come-on-down')?17000:0);}{const id=o.p!=null?s.players[o.p]?.character:o.face;if(id){snd.want(['v-dn-'+id]);for(let w=0;w<40&&!snd.loaded('v-dn-'+id+'-1')&&s.alive;w++)await K.sleep(60);}if(!(id&&snd.voice('v-dn-'+id,{at:.05})))snd.voice('say-come-on-down',{at:.2,alt:o.p!=null&&TV.NAMED.includes(o.name)?'v-down-'+o.name.toLowerCase():null});}sfx.cheer(3.2,.22);sfx.applause(3.4,.9);await K.wait(3300);
  scene='row';call=null;cut('row');o.in=0;o.here=true;o.pose='jump';o.poseT=1.4;sfx.applause(1.6,.6);await K.wait(1300);}
 async function getBid(i,tr){const o=seats[i];cur=i;typed='';warn=null;if(o.p!=null&&human(i)&&!remote(i))cut('player',i);else cut('row');
  if(o.p==null||(!human(i)&&!remote(i))){K.say(`${o.name}?`,1400);await K.sleep(900+R()*900);
   const sk=o.p!=null?K.skill():.22+((i*7+tr*3)%5)*.07,rr=seededRandom(`${s.seed}:crow:bid:${itemIdx}:${tr}:${i}`);return cpuBid(item[2],seats.map(q=>q.bid),limit,sk,rr,seats.filter(q=>q.bid==null).length===1);}
  if(remote(i)){K.say(`${o.name}, what's your bid?`,2400);K.mode='input';const m=await K.recv();K.mode='play';return m&&m.b?m.b:1;}
  K.say(`${o.name}, what's your bid?`,2400);K.mode='input';const v=await new Promise(r=>{resolveBid=r;});K.mode='play';if(net)net.send({b:v});return v;}
 let itemIdx=0;
 async function playItem(n,startSeat){item=items[n];itemIdx=n;itemT=0;priceShown=false;limit=0;tries=0;seats.forEach(o=>{o.bid=null;o.over=false;});
  cut('stage');K.say(n===0?'Here\'s the first item up for bids!':'Here\'s the next item up for bids!',2200);K.cast.present(6,'present');sfx.applause(1.4,.5);await K.wait(1800);
  cut('model');K.say(`It's ${TV.art(item[1])}!`,2200);await K.wait(2000);
  for(;;){const order=[0,1,2,3].map(k=>(startSeat+k)%4);for(const i of order){if(!s.alive)return null;const v=await getBid(i,tries);seats[i].bid=v;cut('row');sfx.click?.();K.say(`${seats[i].name}: ${money(v)}`,1200);if(seats[i].p==null||!human(i))await K.wait(500);}
   // everybody over = buzzer straight away, the price stays secret for the rebid (owner, Dec 9: it was revealed first, then he bid it dead on)
   cur=-1;{const SCR=require("src/data/tpirScript.js"),pick=a=>a[Math.floor(R()*a.length)];if(seats.some(o=>o.bid===1)){K.say(pick(SCR.ROW_DOLLAR),2000);await K.wait(1900);}else if(R()<.4){K.say(pick(SCR.ROW_SPREAD),2000);await K.wait(1900);}if(!s.alive)return null;}
   const price=item[2],ok=seats.map((o,i)=>[o.bid,i]).filter(([b])=>b<=price).sort((a,b)=>b[0]-a[0]);
   if(ok.length){cut('model');K.cast.present(4,'present');K.say('The actual retail price is...',1800);snd.voice('say-actual-retail-price');await K.sleep(1500);priceShown=true;actual=price;await K.wait(1500);cut('row');seats.forEach(o=>{o.over=o.bid>actual;});}
   else{seats.forEach(o=>{o.over=true;});}
   if(!ok.length){(snd.clip('buzzer-overbid')||sfx.over());K.show('EVERYBODY\'S OVER!','Bid again, under '+money(Math.min(...seats.map(o=>o.bid))),2.4,'#ff6a5a');snd.voice('v-row-over',{at:.9});seats.forEach(o=>{o.pose='sad';o.poseT=1.6;});await K.wait(2600);
    limit=Math.min(...seats.map(o=>o.bid));priceShown=false;tries++;seats.forEach(o=>{o.bid=null;o.over=false;});continue;}
   const [wb,wi]=ok[0],o=seats[wi],perfect=wb===actual,gain=actual+(perfect?500:0);o.lit=3;o.pose='jump';o.poseT=3;hype=1;
   if(perfect){K.show('PERFECT BID!',`${o.name.toUpperCase()} WINS ${money(actual)} + $500!`,3,'#7dff5a');if(!snd.clip('perfect-bid'))sfx.fanfare();snd.voice('v-row-perfect',{at:1.4});}
   else{K.show(`${o.name.toUpperCase()} WINS!`,`${item[1]} · ${money(actual)}`,2.6,'#ffe23a');sfx.ding();}
   sfx.cheer(2.4,.2);if(!perfect&&R()<.5)K.say(require("src/data/tpirScript.js").ROW_WON[Math.floor(R()*4)],1800);o.score+=gain;o.won.push(item[1]);if(o.p!=null)s.react?.(o.p,'win');await K.wait(3000);return wi;}}
 // the show
 s.debug={get scene(){return scene;},get audience2(){return aud2;},get shot(){return scene==='crowd'?'crowd':shot;},cut,get seats(){return seats;},get cur(){return cur;},get keys(){return keys;},get quick(){return quick;},get item(){return item;},get limit(){return limit;},get mode(){return K.mode;},get audience(){return aud;},
  bid(v){typed=String(v);press('BID');},get waiting(){return !!resolveBid;},set hurry(v){K.hurry=v;},
  // online test bot: bids for this phone's player when asked, hurries the rest
  bot:net?()=>{if(resolveBid){s.debug.autoBid();return 'bid';}K.hurry=true;return '';}:null,
  autoBid(){if(!resolveBid||!item)return;let v=Math.max(1,Math.round(item[2]*(globalThis.__tpirSharp?.985+Math.random()*.014:.7+Math.random()*.5)));if(limit)v=Math.min(v,limit-1);while(bad(v)&&v>1)v--;if(bad(v))v=limit?1:item[2];typed=String(v);press('BID');}};
 if(!s.fromMenu&&!await s.pass(0,'Contestants\' Row: four contestants, one bid each. Closest to the actual retail price without going over wins!','Come on down!'))return;
 seats.forEach(o=>snd.wantName(o.name));snd.want(seats.map(o=>'v-dn-'+(o.p!=null?s.players[o.p]?.character:o.face)));if(!await s.getReady([...snd.files(),...prizeKeys(items)]))return;
 await SS.ready(['cr-audience','cr-audience-tall','cr-audience-fold','stage-row','stage-row-tall','stage-row-fold','stage-wheel','stage-wheel-tall','stage-wheel-fold','cr-podium','cr-body-1','cr-body-2','cr-body-3','cr-body-4',...[1,2,3,4,5,6,7,8].map(n=>'cr-fan-'+n),'cr-comeondown','clock-platform','curtain','host','model','model-2'],5000);if(!s.alive)return;
 cut('stage');const opening=ep&&ep.first;
 // the episode's first row: the curtain opens on the stage, the host comes out, says hello and banters with the announcer, THEN the
 // first four are called down (owner, Dec 9); a later row: the curtain is up already
 if(opening){K.mode='intro';K.introT=0;await K.wait(1900);if(!s.alive)return;K.mode='play';await ep.first(K,seats);if(!s.alive)return;}
 else if(ep){K.mode='play';}
 else{if(!s.fromMenu)snd.title(true);K.mode='intro';K.introT=0;K.show('CONTESTANTS\' ROW!','Four bidders, one bid each',2.4,'#ffe23a');snd.voice('say-lets-play',{at:.6,alt:'v-lets-row'});await K.wait(2600);snd.title(false);}
 // the first four, called down one at a time
 await aud.ready(K.W,K.H,3000);await aud2.ready(K.W*1.5,K.H*1.5,1500);if(!s.alive)return;
 snd.want([...seats.map(o=>'v-dn-'+(o.p!=null?s.players[o.p]?.character:o.face)),...(dealGuest.peek?dealGuest.peek(4).map(g=>'v-dn-'+g.id):[])]);seats.forEach(o=>snd.wantName(o.name));if(dealGuest.peek)dealGuest.peek(4).forEach(g=>snd.wantName(g.short));
 for(const i of [0,1,2,3]){if(!s.alive)return;if(!seats[i].here)await callDown(i);}
 if(ep){if(opening&&ep.firstFour){cut('row');await ep.firstFour(K,seats);if(!s.alive)return;}
  const wi=await playItem(0,ep.start||0);if(wi==null||!s.alive)return;const o=seats[wi];
  cut('stage');K.say(`${o.name}, come on up here!`,1800);await K.wait(1700);if(!s.alive)return;
  ep.out={seat:wi,p:o.p,body:o.body,guest:o.guest?{name:o.full||o.name,short:o.name,id:o.face,col:o.col}:null,won:o.score,prize:item};
  // the winner leaves the row like the show (players too, owner Nov 26): the podium gets the next guest, called down at the next row
  {const old=o.body;seats[wi]={...newGuest(),bid:null,won:[],score:0,in:0,here:false,pose:'stand',poseT:0,mood:'normal',lit:0};deck.push(old);}
  ep.start=(wi+1)%4;item=null;s.finish(seats.filter(q=>q.p!=null).map(q=>q.score),'');return;}
 let start=0;for(let n=0;n<N;n++){if(!s.alive)return;const wi=await playItem(n,start);if(wi==null)return;start=(start+1)%4;
  // a guest winner goes up on stage; the next guest is called down to that podium and bids first
  if(seats[wi].guest&&n<N-1){const o=seats[wi];cut('stage');K.say(`${o.name}, come on up here!`,1800);await K.wait(1600);{const old=seats[wi].body;seats[wi]={...newGuest(),bid:null,won:[],score:0,in:0,here:false,pose:'stand',poseT:0,mood:'normal',lit:0};deck.push(old);}await callDown(wi);start=wi;}
  item=null;}
 if(!s.alive)return;K.mode='over';cur=-1;cut('row');const a=seats.find(o=>o.p===0).score,b=seats.find(o=>o.p===1)?.score||0,w=a===b?-1:a>b?0:1;
 if(s.solo?.alone&&a>0)s.solo.won=true;
 if(w>=0){K.show(`${names[w].toUpperCase()} WINS!`,money([a,b][w])+' in prizes',3,'#ffe23a');sfx.winner();s.react?.(w,'win');}else K.show(a?'IT\'S A TIE!':'NO PRIZES TODAY',names[1]?'Both '+money(a):'Thanks for playing',3,'#fff');
 await K.wait(3000);s.finish([a,b],names[1]?`${names[0]} ${money(a)} · ${names[1]} ${money(b)}`:`${names[0]} ${money(a)}`);}
Object.assign(exports,{contestantsRow,cpuBid,drawRef});
