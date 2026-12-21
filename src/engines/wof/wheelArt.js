// THE WHEEL, drawn like the real one (Dec 21, owner: "it needs to look exactly the same"; docs/WOF-REAL-SHOW.md): flat bright
// wedges, big black slab-serif digits stacked down each wedge from the rim with a thin white edge, glittering top values, BANKRUPT
// in white on black, LOSE A TURN on cream, the lit FREE PLAY and EXPRESS wedges, the cardboard pieces, a chrome rim with three
// pegs a wedge, a green centre, and the three flippers (red, yellow, blue) at the contestants. Two views: straight down (the
// overhead shot) and tilted (the shot across the wheel to the contestants). Angles: the wheel turned by `a` puts wedge i centred
// at -PI/2 + i*s + a (wedge 0 at the top at a=0), like rules.js.
const RU=require("src/engines/wof/rules.js");
const TAU=Math.PI*2,S=1400;
const SLAB='"WOF Slab","Rockwell Extra Bold","Clarendon",Georgia,serif',COND='"WOF Cond","Roboto Condensed","Arial Narrow",Arial,sans-serif';
const cache=new Map();
// a few seeded sparkles (the same every time)
function sparkles(x,n,r0,r1,a0,a1,seed,col='#fff'){let h=seed*9301+49297;const rnd=()=>((h=(h*233280+49297)%2147483647)/2147483647);
 for(let k=0;k<n;k++){const rr=r0+(r1-r0)*rnd(),aa=a0+(a1-a0)*rnd(),sz=1+rnd()*3.2;x.globalAlpha=.35+rnd()*.6;x.fillStyle=col;x.beginPath();x.arc(Math.cos(aa)*rr,Math.sin(aa)*rr,sz,0,TAU);x.fill();}x.globalAlpha=1;}
// characters stacked along the wedge (top of each letter toward the rim), from radius r0 inward; size h each (or `sizes`)
function stack(x,chars,r0,h,{fill='#111',edge='#fff',font=SLAB,gap=.04,sizes=null,glow=null}={}){let rr=r0;
 chars.forEach((ch,k)=>{const hh=sizes?sizes[k]:h;rr-=hh*.5;x.save();x.translate(rr,0);x.rotate(Math.PI/2);x.font=`${hh}px ${font}`;x.textAlign='center';x.textBaseline='middle';
  if(glow){x.shadowColor=glow;x.shadowBlur=hh*.5;}if(edge){x.lineJoin='round';x.lineWidth=hh*.11;x.strokeStyle=edge;x.strokeText(ch,0,hh*.04);}x.fillStyle=fill;x.fillText(ch,0,hh*.04);x.restore();rr-=hh*(.5+gap);});}
function wedgePath(x,a0,a1,r0,r1){x.beginPath();x.arc(0,0,r1,a0,a1);x.arc(0,0,r0,a1,a0,true);x.closePath();}
// the cash figure: "$" smaller at the rim, then the digits, filling the wedge down toward the centre
function cash(x,v,R,sw){const d=String(v).split(''),avail=R*.55,unit=Math.min(avail/(.62+d.length*1.04),R*.155);stack(x,['$',...d],R*.955,unit,{sizes:[unit*.62,...d.map(()=>unit)]});}
const SEAT_COL=['#ff2d2d','#ffe033','#2f8bff'];
// one wedge, drawn in the wheel's centre frame (centre at 0,0; the wedge's middle at angle c; radius R = the inner edge of the rim)
function drawWedge(x,w,i,R,sw,c,{piece=w.piece,noCash=false,noCard=false}={}){const a0=c-sw/2,a1=c+sw/2;let col=RU.COLS[w.col]||'#888';
 wedgePath(x,a0,a1,R*.33,R);x.fillStyle=col;x.fill();
 if(w.top){const gr=x.createRadialGradient(0,0,R*.3,0,0,R);gr.addColorStop(0,w.col==='silver'?'#8d939c':'#9a6f12');gr.addColorStop(.6,col);gr.addColorStop(1,w.col==='silver'?'#f4f6fa':'#ffe08a');x.fillStyle=gr;x.fill();
  x.save();wedgePath(x,a0,a1,R*.33,R);x.clip();sparkles(x,260,R*.34,R,a0,a1,i+7);x.restore();}
 x.strokeStyle='rgba(30,20,10,.55)';x.lineWidth=2;x.beginPath();x.moveTo(Math.cos(a0)*R*.33,Math.sin(a0)*R*.33);x.lineTo(Math.cos(a0)*R,Math.sin(a0)*R);x.stroke();
 x.save();x.rotate(c);
 if(w.k==='BANKRUPT'){x.save();x.rotate(-c);wedgePath(x,a0,a1,R*.33,R);x.clip();sparkles(x,60,R*.34,R,a0,a1,i+3,'#bfc6ff');x.restore();stack(x,[...'BANKRUPT'],R*.95,R*.074,{fill:'#fff',edge:null});}
 else if(w.k==='LOSE A TURN'){stack(x,[...'LOSE'],R*.95,R*.05,{fill:'#111',edge:null,gap:.02});stack(x,['A'],R*.73,R*.05,{fill:'#111',edge:null});stack(x,[...'TURN'],R*.66,R*.085,{fill:'#111',edge:null,gap:.02});}
 else if(w.k==='FREE PLAY'){x.save();x.rotate(-c);wedgePath(x,a0,a1,R*.33,R);const fg=x.createRadialGradient(0,0,R*.35,0,0,R);fg.addColorStop(0,'#1b3a12');fg.addColorStop(1,'#3c7a18');x.fillStyle=fg;x.fill();x.restore();
  stack(x,[...'FREE'],R*.95,R*.075,{fill:'#f4ff7a',edge:null,font:COND,glow:'#d6ff38',gap:.02});stack(x,[...'PLAY'],R*.62,R*.075,{fill:'#f4ff7a',edge:null,font:COND,glow:'#d6ff38',gap:.02});}
 else if(piece==='MYSTERY'||piece==='MYSTERY-10000'||piece==='MYSTERY-BANKRUPT'){x.save();x.rotate(-c);wedgePath(x,a0,a1,R*.33,R);const mg=x.createLinearGradient(Math.cos(c)*R*.3,Math.sin(c)*R*.3,Math.cos(c)*R,Math.sin(c)*R);
   if(piece==='MYSTERY-10000'){mg.addColorStop(0,'#3f9a1a');mg.addColorStop(1,'#a8f04a');}else{mg.addColorStop(0,'#3a1d9a');mg.addColorStop(1,'#5f7bff');}x.fillStyle=mg;x.fill();x.restore();
  if(piece==='MYSTERY'){x.fillStyle='#7c3cc8';x.strokeStyle='#e7dcff';x.lineWidth=4;x.beginPath();x.arc(R*.86,0,R*.065,0,TAU);x.fill();x.stroke();stack(x,['?'],R*.92,R*.09,{fill:'#fff',edge:null});
   stack(x,['$','1','0','0','0'],R*.77,R*.075,{fill:'#fff',edge:'#1a0a50',sizes:[R*.05,R*.075,R*.075,R*.075,R*.075]});}
  else if(piece==='MYSTERY-10000')stack(x,['$','1','0','0','0','0'],R*.95,R*.08,{fill:'#0b2a0b',edge:'#e9ffb0',sizes:[R*.055,R*.08,R*.08,R*.08,R*.08,R*.08]});
  else stack(x,[...'BANKRUPT'],R*.95,R*.07,{fill:'#fff',edge:null,font:COND});}
 else if(piece==='EXPRESS'){x.save();x.rotate(-c);wedgePath(x,a0,a1,R*.33,R);const eg=x.createRadialGradient(0,0,R*.35,0,0,R);eg.addColorStop(0,'#5a0a0a');eg.addColorStop(1,'#c81414');x.fillStyle=eg;x.fill();x.restore();
  stack(x,[...'EXPRESS'],R*.95,R*.07,{fill:'#fff4c0',edge:null,font:COND,glow:'#ffd84a',gap:.02});}
 else if(piece==='MILLION'&&!noCard){// one-peg BANKRUPT | ONE MILLION | BANKRUPT
  const t=sw/3;for(const [k,colr] of [[-1,'#0b0b0c'],[1,'#0b0b0c'],[0,'#6edc2a']]){x.save();x.rotate(-c);wedgePath(x,c+k*t-t/2,c+k*t+t/2,R*.33,R);x.fillStyle=colr;x.fill();x.restore();}
  x.save();x.rotate(-c);wedgePath(x,c-t/2,c+t/2,R*.33,R);x.clip();sparkles(x,220,R*.34,R,c-t/2,c+t/2,i+11,'#e9ffb0');x.restore();
  for(const k of [-1,1]){x.save();x.rotate(k*t);stack(x,[...'BANKRUPT'],R*.955,R*.043,{fill:'#fff',edge:null,gap:.0,font:COND});x.restore();}
  stack(x,[...'ONE'],R*.955,R*.034,{fill:'#0b3a0b',edge:null,gap:.0,font:COND});stack(x,[...'MILLION'],R*.83,R*.05,{fill:'#0b3a0b',edge:null,gap:.0,font:COND});}
 else{if(!noCash){if(piece)stack(x,['$',...String(w.v)],R*.56,R*.05,{sizes:[R*.034,...String(w.v).split('').map(()=>R*.05)]});else cash(x,w.v,R,sw);}
  if(piece&&!noCard)cardboard(x,piece,R);}
 x.restore();}
// the cardboard sits on the outer half of the wedge (in the wedge's own frame: +x = outward)
function cardboard(x,piece,R){const pw=R*.22,ph=R*.36,px=R*.77;x.save();x.translate(px,0);x.rotate(Math.PI/2);
 if(piece==='WILD CARD'){x.fillStyle='#fff';x.strokeStyle='#7a2bd0';x.lineWidth=6;x.beginPath();x.roundRect(-pw*.42,-ph*.5,pw*.84,ph,pw*.1);x.fill();x.stroke();
  const wg=x.createLinearGradient(0,-ph*.5,0,ph*.5);wg.addColorStop(0,'#ff3fa4');wg.addColorStop(.5,'#ffd23a');wg.addColorStop(1,'#33c7ff');x.fillStyle=wg;x.beginPath();x.roundRect(-pw*.34,-ph*.42,pw*.68,ph*.84,pw*.06);x.fill();
  x.fillStyle='#111';x.font=`${pw*.2}px ${SLAB}`;x.textAlign='center';x.textBaseline='middle';x.fillText('WILD',0,-ph*.12);x.fillText('CARD',0,ph*.12);}
 else if(piece==='GIFT TAG'){x.fillStyle='#fff';x.strokeStyle='#1a5fd0';x.lineWidth=5;x.beginPath();x.ellipse(0,0,pw*.42,ph*.46,0,0,TAU);x.fill();x.stroke();x.fillStyle='#1a3a9a';x.textAlign='center';x.textBaseline='middle';
  x.font=`${ph*.13}px ${COND}`;x.fillText('GIFT',0,-ph*.17);x.fillText('TAG',0,-ph*.03);x.font=`${ph*.15}px ${SLAB}`;x.fillStyle='#0a7a2a';x.fillText('$1,000',0,ph*.17);}
 else if(piece==='PRIZE'){const pg=x.createLinearGradient(0,-ph*.5,0,ph*.5);pg.addColorStop(0,'#5fd0ff');pg.addColorStop(.55,'#1aa3d8');pg.addColorStop(.56,'#f4d99a');pg.addColorStop(1,'#e6c27a');x.fillStyle=pg;x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.roundRect(-pw*.44,-ph*.5,pw*.88,ph,pw*.08);x.fill();x.stroke();
  x.fillStyle='#2a6a1a';x.beginPath();x.moveTo(pw*.12,ph*.3);x.quadraticCurveTo(pw*.18,-ph*.05,pw*.05,-ph*.22);x.lineTo(pw*.09,-ph*.22);x.quadraticCurveTo(pw*.24,-ph*.05,pw*.17,ph*.3);x.fill();
  x.fillStyle='#fff';x.font=`${ph*.15}px ${COND}`;x.textAlign='center';x.textBaseline='middle';x.fillText('TRIP',-pw*.08,-ph*.32);}
 else if(piece==='1/2 CAR'){x.fillStyle='#fff';x.strokeStyle='#c81414';x.lineWidth=5;x.beginPath();x.ellipse(0,0,pw*.4,ph*.42,0,0,TAU);x.fill();x.stroke();x.fillStyle='#c81414';x.textAlign='center';x.textBaseline='middle';
  x.font=`${ph*.18}px ${SLAB}`;x.fillText('½',0,-ph*.16);x.font=`${ph*.15}px ${COND}`;x.fillText('CAR',0,ph*.08);}
 x.restore();}
// GPT's photoreal pictures (wofSprites): the whole face per round without any pieces (wheel-r1..r4), and each piece as a wedge
// overlay in the WEDGE template frame (rim at the top, the wedge's middle on x = WEDGE.cx, radius WEDGE.R)
const WEDGE={w:420,h:1080,cx:210,R:1600};
const PIECE_PIC={'WILD CARD':'wedge-wild','GIFT TAG':'wedge-gift','PRIZE':'wedge-prize','1/2 CAR':'wedge-halfcar','MILLION':'wedge-million','MYSTERY-10000':'wedge-mystery-10000','MYSTERY-BANKRUPT':'wedge-mystery-bankrupt'};
const CARDS=new Set(['WILD CARD','GIFT TAG','PRIZE','1/2 CAR']),IN_FACE=new Set(['MYSTERY','EXPRESS']);// in the round's face photo
let WS=null;const pic=n=>{try{WS=WS||require("src/data/wofSprites.js");return WS.picture(n);}catch{return null;}};
const roundOf=wheel=>{const t=wheel[0].v;return t===5000?4:t===3500?(wheel[2].v===900?3:2):1;};
// put a wedge-template picture onto wedge angle c (centre frame, wheel radius R)
function wedgePic(x,im,c,R){const k=R/WEDGE.R;x.save();x.rotate(c);x.scale(k,k);x.transform(0,1,-1,0,WEDGE.R,-WEDGE.cx);x.drawImage(im,0,0,WEDGE.w,WEDGE.h);x.restore();}
function face(wheel,wo={}){const rn=roundOf(wheel),base=pic('wheel-r'+rn),plain=RU.makeWheel(rn-1);
 const key=(base?'P':'D')+JSON.stringify(wheel.map((w,i)=>[w.label,w.piece||'',wo[i]?JSON.stringify(wo[i]):'']))+Object.values(PIECE_PIC).map(n=>pic(n)?1:0).join('');
 if(cache.has(key))return cache.get(key);if(cache.size>12)cache.clear();
 const cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),r=S/2,R=r*.9,n=wheel.length,sw=TAU/n;x.translate(r,r);
 if(base)x.drawImage(base,-r,-r,S,S);
 for(let i=0;i<n;i++){const w0=wheel[i],ov=wo[i],w=ov?{...w0,...ov}:w0,c=-Math.PI/2+i*sw,piece=w.piece,p0=plain[i]&&plain[i].piece;
  if(!base){drawWedge(x,w,i,R,sw,c,{piece});continue;}
  // over the photo: only what differs from the round's plain face (a piece still on it, a flipped mystery, a changed value)
  const same=piece===p0&&w.v===plain[i].v;
  if(piece&&CARDS.has(piece)){const pp=pic(PIECE_PIC[piece]);if(pp)wedgePic(x,pp,c,R);else{x.save();x.rotate(c);cardboard(x,piece,R);x.restore();}continue;}
  if(piece&&IN_FACE.has(piece)&&same)continue;
  if(piece&&PIECE_PIC[piece]&&pic(PIECE_PIC[piece])){wedgePic(x,pic(PIECE_PIC[piece]),c,R);continue;}
  if(piece||!same){x.save();wedgePath(x,c-sw/2,c+sw/2,R*.33,R);x.clip();drawWedge(x,w,i,R,sw,c,{piece});x.restore();}}
 if(!base){// the green centre and the chrome rim with three pegs a wedge (all in the photo when it's there)
  const cg=x.createRadialGradient(0,-R*.06,R*.04,0,0,R*.34);cg.addColorStop(0,'#3fbf74');cg.addColorStop(1,'#1d7a45');x.fillStyle=cg;x.beginPath();x.arc(0,0,R*.335,0,TAU);x.fill();
  x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;x.stroke();rimAndPegs(x,R,n,sw,r);}
 cache.set(key,cv);return cv;}
function rimAndPegs(x,R,n,sw,r){const rg=x.createLinearGradient(-r,-r,r,r);rg.addColorStop(0,'#f8fbff');rg.addColorStop(.3,'#8c939e');rg.addColorStop(.5,'#eef2f6');rg.addColorStop(.75,'#7d8591');rg.addColorStop(1,'#f2f5f9');
 x.strokeStyle=rg;x.lineWidth=R*.05;x.beginPath();x.arc(0,0,R*1.025,0,TAU);x.stroke();x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.beginPath();x.arc(0,0,R*1.0,0,TAU);x.stroke();
 for(let k=0;k<n*3;k++){const aa=-Math.PI/2-sw/2+k*sw/3,px=Math.cos(aa)*R*1.025,py=Math.sin(aa)*R*1.025;const pg=x.createRadialGradient(px-2,py-2,1,px,py,R*.018);pg.addColorStop(0,'#fff');pg.addColorStop(1,'#7a808a');x.fillStyle=pg;x.beginPath();x.arc(px,py,R*.016,0,TAU);x.fill();}}
// TEMPLATES for GPT (tools/wof/wheel-kit.mjs): the round's face as it stands before anything is picked up, WITHOUT the removable
// pieces (wedges that carry one show their value small near the hub, like the real wheel; Mystery and Express are part of it)
function plainFace(round,size){const wheel=RU.makeWheel(round-1);const cv=document.createElement('canvas');cv.width=cv.height=size;const x=cv.getContext('2d'),r=size/2,R=r*.9,sw=TAU/24;x.translate(r,r);
 wheel.forEach((w,i)=>{const pc=w.piece&&(CARDS.has(w.piece)||w.piece==='MILLION');drawWedge(x,w,i,R,sw,-Math.PI/2+i*sw,{piece:w.piece,noCard:pc});});
 const cg=x.createRadialGradient(0,-R*.06,R*.04,0,0,R*.34);cg.addColorStop(0,'#3fbf74');cg.addColorStop(1,'#1d7a45');x.fillStyle=cg;x.beginPath();x.arc(0,0,R*.335,0,TAU);x.fill();rimAndPegs(x,R,24,sw,r);return cv;}
// one piece in the WEDGE frame: a cardboard piece alone (transparent round it), a whole wedge for Million / the flipped Mystery
function wedgeTemplate(piece,{v=500,col='blue'}={}){const cv=document.createElement('canvas');cv.width=WEDGE.w;cv.height=WEDGE.h;const x=cv.getContext('2d');
 x.setTransform(0,-1,1,0,WEDGE.cx,WEDGE.R);const sw=TAU/24;
 if(CARDS.has(piece)){x.rotate(0);cardboard(x,piece,WEDGE.R);return cv;}
 x.save();wedgePath(x,-sw/2,sw/2,WEDGE.R*.33,WEDGE.R);x.clip();drawWedge(x,{v,col,piece,label:'$'+v},0,WEDGE.R,sw,0,{piece});x.restore();return cv;}
// the three flippers over the far side of the wheel (the overhead shot: at the top). active = the spinner's seat; tick = how far
// the current peg has pushed the flipper (0..1)
function flippers(g,cx,cy,R,{active=-1,tick=0,squash=1}={}){for(let k=0;k<3;k++){const ang=-Math.PI/2+RU.SEAT_OFF[k];const bx=cx+Math.cos(ang)*R*1.085,by=cy+Math.sin(ang)*R*1.085*squash;
  // the light box behind each flipper (it glows in the seat colour)
  g.save();g.translate(bx,by);g.rotate(ang+Math.PI/2);const lit=k===active;g.globalAlpha=lit?.95:.55;const lg=g.createLinearGradient(0,-R*.16,0,R*.02);lg.addColorStop(0,SEAT_COL[k]);lg.addColorStop(1,'rgba(255,255,255,.2)');
  g.fillStyle=lg;g.beginPath();g.moveTo(-R*.075,-R*.12);g.lineTo(R*.075,-R*.12);g.lineTo(0,-R*.015);g.closePath();g.fill();g.globalAlpha=1;
  // the white teardrop flipper, pivot just outside the rim, tip between the pegs
  const sway=k===active?Math.sin(tick*Math.PI)*.35:0;g.rotate(sway);g.fillStyle='#f7f7f2';g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=Math.max(1,R*.006);
  g.beginPath();g.arc(0,-R*.03,R*.028,Math.PI,0);g.lineTo(0,R*.045);g.closePath();g.fill();g.stroke();g.fillStyle='#d98a3a';g.fillRect(-R*.006,-R*.06,R*.012,R*.03);g.restore();}}
// straight down
function drawTop(g,cx,cy,R,a,wheel,wo,opt={}){g.save();g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(cx,cy+R*.02,R*1.13,0,TAU);g.fill();
 // the blue-lit base ring under the rim
 const bl=g.createRadialGradient(cx,cy,R*1.0,cx,cy,R*1.16);bl.addColorStop(0,'rgba(40,110,255,.0)');bl.addColorStop(.6,'rgba(70,160,255,.75)');bl.addColorStop(1,'rgba(20,40,120,0)');g.fillStyle=bl;g.beginPath();g.arc(cx,cy,R*1.16,0,TAU);g.fill();
 g.translate(cx,cy);g.rotate(a);const f=face(wheel,wo);const k=R/(S/2*.9);g.drawImage(f,-S/2*k,-S/2*k,S*k,S*k);g.restore();
 flippers(g,cx,cy,R,opt);}
// tilted (the camera across the wheel): squash = vertical scale, with the wheel's thickness and its blue skirt
function drawTilt(g,cx,cy,R,a,wheel,wo,{squash=.42,active=-1,tick=0}={}){const th=R*.07;
 g.save();g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.ellipse(cx,cy+th*1.6,R*1.2,R*1.2*squash,0,0,TAU);g.fill();
 // skirt: a band of blue light, then the chrome edge
 for(let k=0;k<3;k++){g.fillStyle=k===0?'#1b2f7a':k===1?'#3a8cff':'#a8c8ff';g.globalAlpha=k===1?.85:1;g.beginPath();g.ellipse(cx,cy+th*(1.4-k*.4),R*(1.14-k*.03),R*(1.14-k*.03)*squash,0,0,TAU);g.fill();}g.globalAlpha=1;
 g.translate(cx,cy);g.scale(1,squash);
 // flippers behind the far rim (drawn first so the wheel's top edge overlaps their tips)
 g.restore();g.save();flippers(g,cx,cy,R,{active,tick,squash});g.restore();
 g.save();g.translate(cx,cy);g.scale(1,squash);g.rotate(a);const f=face(wheel,wo);const k=R/(S/2*.9);g.drawImage(f,-S/2*k,-S/2*k,S*k,S*k);g.restore();
 // a sheen across the near half
 g.save();g.translate(cx,cy);g.scale(1,squash);const sh=g.createLinearGradient(0,-R,0,R);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(.75,'rgba(255,255,255,.08)');sh.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=sh;g.beginPath();g.arc(0,0,R*1.05,0,TAU);g.fill();g.restore();}
// the BONUS WHEEL (the small purple/blue wheel of 24 envelopes, seen from above)
function drawBonusWheel(g,cx,cy,R,a,{labels=null,open=-1}={}){const n=24,sw=TAU/n;g.save();g.translate(cx,cy);g.rotate(a);
 for(let i=0;i<n;i++){const c=-Math.PI/2+i*sw;wedgePathG(g,c-sw/2,c+sw/2,R*.3,R);g.fillStyle=i%2?'#3b2bb8':'#5a3fe0';g.fill();g.strokeStyle='rgba(200,220,255,.35)';g.lineWidth=1;g.stroke();
  // an envelope on each wedge
  g.save();g.rotate(c);g.translate(R*.72,0);g.rotate(Math.PI/2);const ew=R*.13,eh=R*.2;g.fillStyle=i===open?'#fff9d8':'#f4f1e6';g.fillRect(-ew/2,-eh/2,ew,eh);g.strokeStyle='#c9b98a';g.lineWidth=1;g.strokeRect(-ew/2,-eh/2,ew,eh);
  g.beginPath();g.moveTo(-ew/2,-eh/2);g.lineTo(0,-eh*.15);g.lineTo(ew/2,-eh/2);g.stroke();if(labels&&i===open){g.fillStyle='#1a3a9a';g.font=`${eh*.22}px ${COND}`;g.textAlign='center';g.textBaseline='middle';g.fillText(labels[i],0,eh*.18);}g.restore();}
 g.restore();const hg=g.createRadialGradient(cx,cy-R*.05,R*.03,cx,cy,R*.3);hg.addColorStop(0,'#f4f8ff');hg.addColorStop(1,'#7a8cc8');g.fillStyle=hg;g.beginPath();g.arc(cx,cy,R*.28,0,TAU);g.fill();
 g.strokeStyle='#d8dde6';g.lineWidth=R*.035;g.beginPath();g.arc(cx,cy,R*1.01,0,TAU);g.stroke();
 g.fillStyle='#f7f7f2';g.beginPath();g.moveTo(cx-R*.04,cy-R*1.12);g.lineTo(cx+R*.04,cy-R*1.12);g.lineTo(cx,cy-R*.96);g.closePath();g.fill();}
function wedgePathG(g,a0,a1,r0,r1){g.beginPath();g.arc(0,0,r1,a0,a1);g.arc(0,0,r0,a1,a0,true);g.closePath();}
Object.assign(exports,{WEDGE,PIECE_PIC,plainFace,wedgeTemplate,face,drawTop,drawTilt,flippers,drawBonusWheel,SEAT_COL,SLAB,COND});
