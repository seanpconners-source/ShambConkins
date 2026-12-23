// THE WHEEL, drawn like the real one (Dec 21, owner: "it needs to look exactly the same"; docs/WOF-REAL-SHOW.md): flat bright
// wedges, big black slab-serif digits stacked down each wedge from the rim with a thin white edge, glittering top values, BANKRUPT
// in white on black, LOSE A TURN on cream, the lit FREE PLAY and EXPRESS wedges, the cardboard pieces, a chrome rim with three
// pegs a wedge, a green centre, and the three flippers (red, yellow, blue) at the contestants. Two views: straight down (the
// overhead shot) and tilted (the shot across the wheel to the contestants). Angles: the wheel turned by `a` puts wedge i centred
// at -PI/2 + i*s + a (wedge 0 at the top at a=0), like rules.js.
const RU=require("src/engines/wof/rules.js");
const TAU=Math.PI*2,S=typeof navigator!=='undefined'&&navigator.deviceMemory&&navigator.deviceMemory<=3?1400:2048;// the face is shown close up while it slows down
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
 const key=(base?'P':'D')+JSON.stringify(wheel.map((w,i)=>[w.label,w.piece||'',wo[i]?JSON.stringify(wo[i]):'']))+[...Object.values(PIECE_PIC),'wheel-hub'].map(n=>pic(n)?1:0).join('');
 if(cache.has(key))return cache.get(key);if(cache.size>2){for(const c of cache.values())c.width=c.height=0;cache.clear();}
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
 // the chrome hub with the WHEEL OF FORTUNE badge in the middle of the green centre (GPT's wheel-hub, content 571 of 600 px)
 const hub=pic('wheel-hub');if(hub){const hr=R*.2;x.save();const sh=x.createRadialGradient(0,0,hr*.9,0,0,hr*1.25);sh.addColorStop(0,'rgba(0,20,8,.6)');sh.addColorStop(1,'rgba(0,20,8,0)');x.fillStyle=sh;x.beginPath();x.arc(0,0,hr*1.25,0,TAU);x.fill();x.drawImage(hub,-hr*1.05,-hr*1.05,hr*2.1,hr*2.1);x.restore();}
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
// GPT's wheel-pointer (a chrome post with a leather flapper, 200x260: post middle 100,67, tip 100,248), the leather dyed in the seat's
// colour: red, yellow, blue, like the arrows on the show
const ptr={};
function pointerPic(k){const im=pic('wheel-pointer');if(!im)return null;if(ptr[k])return ptr[k];const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
 const C=[[226,30,38],[255,205,30],[36,110,235]][k],d=x.getImageData(0,0,cv.width,cv.height),a=d.data;
 for(let i=0;i<a.length;i+=4){if(a[i+3]<8)continue;const r=a[i],mx=Math.max(a[i+1],a[i+2]),q=Math.min(1,Math.max(0,(r-mx*1.18)/24));if(q<=0)continue;const L=Math.min(1.35,r/118);for(let c=0;c<3;c++)a[i+c]=a[i+c]*(1-q)+Math.min(255,C[c]*L)*q;}
 x.putImageData(d,0,0);return ptr[k]=cv;}
// the three flippers over the far side of the wheel. active = the spinner's seat; sway(k) = how far the pegs push flipper k (0..1);
// drawn in the wheel's own flat frame (centre 0,0), so the tilted shot squashes them with the wheel
function flippers(g,R,{active=-1,sway=()=>0}={}){for(let k=0;k<3;k++){const ang=-Math.PI/2+RU.SEAT_OFF[k],lit=k===active;
  g.save();g.rotate(ang+Math.PI/2);g.translate(0,-R*1.105);
  // the arrow plate under it, lit in the seat's colour, brighter for whoever is spinning
  const w=R*.075,y0=-R*.045,y1=R*.085;g.save();if(lit){g.shadowColor=SEAT_COL[k];g.shadowBlur=R*.09;}const ag=g.createLinearGradient(0,y0,0,y1);ag.addColorStop(0,['#ff5a5a','#fff08a','#6db4ff'][k]);ag.addColorStop(1,['#8c0d16','#c78a00','#0c3aa0'][k]);
  g.fillStyle=ag;g.beginPath();g.moveTo(-w,y0);g.lineTo(w,y0);g.lineTo(w*.92,y0+R*.045);g.lineTo(0,y1);g.lineTo(-w*.92,y0+R*.045);g.closePath();g.globalAlpha=lit?1:.82;g.fill();g.globalAlpha=1;g.shadowBlur=0;g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=Math.max(1,R*.006);g.stroke();g.restore();
  // the leather flapper: its tip between the pegs, bent the way the wheel turns
  const p=pointerPic(k),q=R*.135/181;g.rotate(-sway(k)*.3);
  if(p){g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=R*.02;g.shadowOffsetY=R*.008;g.drawImage(p,-100*q,-67*q,200*q,260*q);g.restore();}
  else{g.fillStyle='#f7f7f2';g.beginPath();g.arc(0,0,R*.028,Math.PI,0);g.lineTo(0,R*.165);g.closePath();g.fill();}
  g.restore();}}
// the ring the wheel turns in: dark metal with a blue light strip and a brass edge (flat frame, centre 0,0)
function baseRing(g,R){const o=R*1.15,m=g.createRadialGradient(0,0,R*1.03,0,0,o);m.addColorStop(0,'#05060f');m.addColorStop(.18,'#0d1330');m.addColorStop(.3,'#1d2b63');m.addColorStop(.52,'#2a3b7c');m.addColorStop(.75,'#131b42');m.addColorStop(.93,'#0b0f2a');m.addColorStop(1,'#070918');
 g.fillStyle=m;g.beginPath();g.arc(0,0,o,0,TAU);g.fill();
 g.save();g.strokeStyle='rgba(70,150,255,.35)';g.lineWidth=R*.05;g.beginPath();g.arc(0,0,R*1.07,0,TAU);g.stroke();g.strokeStyle='#cfe6ff';g.lineWidth=R*.012;g.beginPath();g.arc(0,0,R*1.07,0,TAU);g.stroke();
 const br=g.createLinearGradient(-o,-o,o,o);br.addColorStop(0,'#f6d9a0');br.addColorStop(.3,'#8a5a24');br.addColorStop(.5,'#ffe9b8');br.addColorStop(.72,'#7a4c1c');br.addColorStop(1,'#f0c988');g.strokeStyle=br;g.lineWidth=R*.028;g.beginPath();g.arc(0,0,o-R*.014,0,TAU);g.stroke();g.restore();}
const putFace=(g,R,a,wheel,wo)=>{g.save();g.rotate(a);const f=face(wheel,wo),k=R/(S/2*.9);g.drawImage(f,-S/2*k,-S/2*k,S*k,S*k);g.restore();
 // the studio lights stay still while the wheel turns under them
 const gl=g.createLinearGradient(-R*.7,-R,R*.6,R);gl.addColorStop(0,'rgba(255,255,255,.16)');gl.addColorStop(.35,'rgba(255,255,255,0)');gl.addColorStop(.7,'rgba(255,255,255,0)');gl.addColorStop(1,'rgba(0,0,20,.24)');g.fillStyle=gl;g.beginPath();g.arc(0,0,R*1.05,0,TAU);g.fill();};
// straight down (turn = the camera turned round the middle)
function drawTop(g,cx,cy,R,a,wheel,wo,opt={}){g.save();g.translate(cx,cy);g.rotate(opt.turn||0);
 const sh=g.createRadialGradient(0,0,R*1.15,0,0,R*1.34);sh.addColorStop(0,'rgba(0,0,10,.75)');sh.addColorStop(1,'rgba(0,0,10,0)');g.fillStyle=sh;g.beginPath();g.arc(0,0,R*1.34,0,TAU);g.fill();
 baseRing(g,R);putFace(g,R,a,wheel,wo);flippers(g,R,opt);g.restore();}
// tilted (the camera across the wheel): squash = vertical scale; the wheel stands on a round metal drum with lights in it
function drawTilt(g,cx,cy,R,a,wheel,wo,{squash=.42,active=-1,sway=()=>0}={}){const th=R*.17*Math.sqrt(1-squash*squash),o=R*1.15;
 g.save();const fl=g.createRadialGradient(0,0,o*.8,0,0,o*1.22);fl.addColorStop(0,'rgba(0,0,8,.85)');fl.addColorStop(1,'rgba(0,0,8,0)');g.translate(cx,cy+th);g.scale(1,squash);g.fillStyle=fl;g.beginPath();g.arc(0,0,o*1.22,0,TAU);g.fill();g.restore();
 // the drum's side
 const side=(rr,y0,y1,fill)=>{g.beginPath();g.ellipse(cx,cy+y0,rr,rr*squash,0,0,Math.PI);g.ellipse(cx,cy+y1,rr,rr*squash,0,Math.PI,0,true);g.closePath();g.fillStyle=fill;g.fill();};
 const mg=g.createLinearGradient(cx-o,0,cx+o,0);[[0,'#04050d'],[.08,'#2c3a78'],[.2,'#0d1233'],[.36,'#3a4a96'],[.5,'#161d4a'],[.64,'#4254a4'],[.8,'#0e1436'],[.93,'#2a3672'],[1,'#04050d']].forEach(q=>mg.addColorStop(...q));side(o,0,th,mg);
 const bg=g.createLinearGradient(cx-o,0,cx+o,0);[[0,'#5a3510'],[.15,'#f3cf8e'],[.3,'#8a5a24'],[.5,'#ffe7b0'],[.7,'#8a5a24'],[.86,'#f3cf8e'],[1,'#5a3510']].forEach(q=>bg.addColorStop(...q));side(o,th*.82,th,bg);
 side(o*1.001,th*.26,th*.6,'rgba(74,156,255,.35)');side(o*1.001,th*.36,th*.5,'#bfe0ff');
 g.save();g.translate(cx,cy);g.scale(1,squash);baseRing(g,R);putFace(g,R,a,wheel,wo);flippers(g,R,{active,sway});g.restore();}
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
Object.assign(exports,{WEDGE,PIECE_PIC,plainFace,wedgeTemplate,face,drawTop,drawTilt,flippers,pointerPic,drawBonusWheel,SEAT_COL,SLAB,COND});
