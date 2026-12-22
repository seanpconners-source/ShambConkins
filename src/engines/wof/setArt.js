// THE SET of the 2010s show (Dec 21, owner: "exactly like the real show"; docs/WOF-REAL-SHOW.md), drawn so the game looks right
// before any picture arrives, and drawn UNDER / ROUND the pictures when they do:
//  board()    the puzzle board: 52 spaces in rows of 12/14/14/12 (corners cut away), the cyan/blue LED frame, green spaces with
//             the white wheel emblem, white spaces for hidden letters, a called letter lights the space BLUE, black condensed
//             letters (Helvetica Condensed on the show)
//  strip()    the black category strip under the board ("America's Game" bug on the left, PRIZE PUZZLE / EXPRESS bugs)
//  desk()     the contestants' long curved desk seen from across the wheel: light grey top with a blue light line, the red,
//             yellow and blue panels with the LED dot score displays
//  led()      LED dot-matrix figures ($1,200) like the score displays
//  videoWall()the big video wall behind the contestants (the beach on most weeks)
const TAU=Math.PI*2;
const COND='"WOF Cond","Roboto Condensed","Arial Narrow",Arial,sans-serif',GOTH='"WOF Gothic",Montserrat,"Gotham","Arial Black",sans-serif';
const ROWS=[[1,12],[0,14],[0,14],[1,12]];
const SEAT=[{col:'#d8262c',dark:'#7a0f14'},{col:'#f2c21c',dark:'#8a6a00'},{col:'#1f6fe0',dark:'#0b2f78'}];
// ---- the board ---------------------------------------------------------------------------------------------------------------
// geometry: the space size so the board fits maxW x maxH (tiles 3:4)
function boardGeom(maxW,maxH){const gap=.07,ar=1.32,pad=.75;const tw=Math.min(maxW/(14+13*gap+pad*2),maxH/((4+3*gap)*ar+pad*2*ar*.8)),th=tw*ar;
 return {tw,th,gap:tw*gap,w:tw*(14+13*gap),h:th*(4+3*gap)+tw*gap*3,pad:tw*pad};}
const emblems=new Map();
function emblem(size){const k=Math.round(size);if(emblems.has(k))return emblems.get(k);const cv=document.createElement('canvas');cv.width=cv.height=k;const x=cv.getContext('2d'),r=k/2;
 x.translate(r,r);x.strokeStyle='rgba(255,255,255,.82)';x.fillStyle='rgba(255,255,255,.82)';x.lineWidth=Math.max(1,k*.035);
 x.beginPath();x.arc(0,0,r*.78,0,TAU);x.stroke();for(let i=0;i<16;i++){const a=i*TAU/16;x.beginPath();x.moveTo(Math.cos(a)*r*.22,Math.sin(a)*r*.22);x.lineTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);x.stroke();
  x.beginPath();x.arc(Math.cos(a+TAU/32)*r*.9,Math.sin(a+TAU/32)*r*.9,k*.03,0,TAU);x.fill();}
 x.beginPath();x.arc(0,0,r*.2,0,TAU);x.fill();emblems.set(k,cv);return cv;}
// the stepped outline of the board (rows 0 and 3 are one space shorter at each end)
function outline(g,x0,y0,G,grow){const cw=G.tw+G.gap,rh=G.th+G.gap,e=grow;const L=x0-e,R2=x0+G.w+e,T=y0-e,B=y0+4*rh-G.gap+e,iL=x0+cw-e,iR=x0+13*cw-G.gap+e,y1=y0+rh-G.gap/2,y3=y0+3*rh-G.gap/2;
 g.beginPath();g.moveTo(iL,T);g.lineTo(iR,T);g.lineTo(iR,y1);g.lineTo(R2,y1);g.lineTo(R2,y3);g.lineTo(iR,y3);g.lineTo(iR,B);g.lineTo(iL,B);g.lineTo(iL,y3);g.lineTo(L,y3);g.lineTo(L,y1);g.lineTo(iL,y1);g.closePath();}
// state: {cells:[{r,c,ch}], isLetter, turned:Set, lit:Set, fill:Map|null, key(c)}, t = time (for the lit glow)
function board(g,cx,cy,maxW,maxH,state,t=0){const G=boardGeom(maxW,maxH),x0=cx-G.w/2,y0=cy-G.h/2+G.gap;
 // the frame: a deep blue backing, the inner blue LED line and the outer cyan one, both glowing
 g.save();outline(g,x0,y0,G,G.pad*.95);g.fillStyle='#050a2a';g.fill();
 g.shadowColor='#36c8ff';g.shadowBlur=G.tw*.5;g.lineWidth=G.tw*.11;g.strokeStyle='#5fe3ff';outline(g,x0,y0,G,G.pad*.9);g.stroke();
 g.shadowColor='#2a5bff';g.shadowBlur=G.tw*.35;g.lineWidth=G.tw*.09;g.strokeStyle='#3c6bff';outline(g,x0,y0,G,G.pad*.48);g.stroke();g.restore();
 g.save();outline(g,x0,y0,G,G.pad*.3);g.fillStyle='#06240f';g.fill();g.restore();
 const at=new Map((state.cells||[]).map(c=>[c.r*16+c.c,c]));const em=emblem(G.tw*.78);
 for(let r=0;r<4;r++){const [c0,n]=ROWS[r];for(let c=c0;c<c0+n;c++){const x=x0+c*(G.tw+G.gap),y=y0+r*(G.th+G.gap),key=r*16+c,cell=at.get(key);
  let kind='empty',ch='';if(cell){ch=cell.ch;if(!state.isLetter(ch)||state.turned.has(key))kind='letter';else if(state.lit.has(key))kind='lit';else if(state.fill&&state.fill.has(key)){kind='fill';ch=state.fill.get(key);}else kind='blank';}
  if(kind==='empty'){const gr=g.createLinearGradient(x,y,x+G.tw,y+G.th);gr.addColorStop(0,'#2ea85a');gr.addColorStop(1,'#137a3a');g.fillStyle=gr;g.fillRect(x,y,G.tw,G.th);g.drawImage(em,x+G.tw*.11,y+(G.th-G.tw*.78)/2);}
  else if(kind==='lit'){g.save();g.shadowColor='#5aa8ff';g.shadowBlur=G.tw*.5*(.7+.3*Math.sin(t*10));const lg=g.createLinearGradient(0,y,0,y+G.th);lg.addColorStop(0,'#4f9bff');lg.addColorStop(1,'#1a4fe0');g.fillStyle=lg;g.fillRect(x,y,G.tw,G.th);g.restore();}
  else{const wg=g.createLinearGradient(0,y,0,y+G.th);wg.addColorStop(0,'#ffffff');wg.addColorStop(1,'#e6e6e0');g.fillStyle=wg;g.fillRect(x,y,G.tw,G.th);}
  g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=Math.max(1,G.tw*.04);g.strokeRect(x,y,G.tw,G.th);
  if(kind==='letter'||kind==='fill'){g.fillStyle=kind==='fill'?'#2a4fd0':'#0d0d0d';g.font=`700 ${G.th*.74}px ${COND}`;g.textAlign='center';g.textBaseline='middle';g.fillText(ch,x+G.tw/2,y+G.th*.54);}}}
 return {x0,y0,G,cx,cy,bottom:y0+G.h+G.pad,top:y0-G.pad,left:x0-G.pad,right:x0+G.w+G.pad};}
// ---- the category strip ------------------------------------------------------------------------------------------------------
function strip(g,cx,cy,w,h,text,{bug='AMERICA\'S GAME',prize=false,express=false,ripple=-1}={}){g.save();
 const gr=g.createLinearGradient(0,cy-h/2,0,cy+h/2);gr.addColorStop(0,'#1a1f2e');gr.addColorStop(.5,'#05070d');gr.addColorStop(1,'#141826');g.fillStyle=gr;g.beginPath();g.roundRect(cx-w/2,cy-h/2,w,h,h*.5);g.fill();
 g.strokeStyle='rgba(120,170,255,.55)';g.lineWidth=Math.max(1,h*.05);g.stroke();
 if(ripple>=0&&ripple<1){const rw=w*ripple;g.save();g.beginPath();g.roundRect(cx-w/2,cy-h/2,w,h,h*.5);g.clip();const rg=g.createLinearGradient(cx-rw/2,0,cx+rw/2,0);rg.addColorStop(0,'rgba(255,255,255,0)');rg.addColorStop(.5,'rgba(255,255,255,.75)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(cx-rw/2,cy-h/2,rw,h);g.restore();}
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let fs=h*.56;g.font=`800 ${fs}px ${GOTH}`;const mw=w*.62;const tw=g.measureText(text).width;if(tw>mw){fs*=mw/tw;g.font=`800 ${fs}px ${GOTH}`;}g.fillText(text,cx,cy+h*.03);
 if(bug&&w>h*9){g.font=`800 ${h*.2}px ${GOTH}`;g.fillStyle='#ffd54a';g.textAlign='left';g.fillText('AMERICA\'S',cx-w/2+h*.55,cy-h*.13);g.fillStyle='#9fd4ff';g.fillText('GAME',cx-w/2+h*.55,cy+h*.15);}
 if(prize||express){const lab=express?'EXPRESS':'PRIZE PUZZLE';g.font=`800 ${h*.36}px ${GOTH}`;const lw=g.measureText(lab).width+h*.8,lx=cx-w/2+h*.3,ly=cy-h*1.02;
  g.fillStyle=express?'#c81414':'#1b2a8a';g.beginPath();g.roundRect(lx,ly-h*.3,lw,h*.6,h*.3);g.fill();g.strokeStyle=express?'#ffd84a':'#ffd54a';g.lineWidth=h*.05;g.stroke();g.fillStyle=express?'#fff4c0':'#ffd54a';g.textAlign='left';g.fillText(lab,lx+h*.4,ly+h*.02);}
 g.restore();}
// ---- LED dot-matrix figures --------------------------------------------------------------------------------------------------
const FONT5={'0':'01110100011000110001100011000101110','1':'00100011000010000100001000010001110','2':'01110100010000100010001000100011111','3':'11110000010000101110000010000111110',
 '4':'00010001100101010010111110001000010','5':'11111100001111000001000011000101110','6':'00110010001000011110100011000101110','7':'11111000010001000100010000100001000',
 '8':'01110100011000101110100011000101110','9':'01110100011000101111000010001001100','$':'00100011111010001110001011111000100',',':'00000000000000000000000000110001000',' ':'00000000000000000000000000000000000'};
function led(g,str,x,y,h,{col='#eaf4ff',glow='#9fd0ff',align='center',bg=null}={}){const d=h/7,cw=d*6,w=str.length*cw-d;let x0=align==='center'?x-w/2:align==='right'?x-w:x;
 if(bg){g.fillStyle=bg;g.fillRect(x0-d*1.4,y-h/2-d*1.2,w+d*2.8,h+d*2.4);}
 g.save();g.shadowColor=glow;g.shadowBlur=d*1.6;g.fillStyle=col;
 for(const ch of str){const f=FONT5[ch]||FONT5[' '];for(let i=0;i<35;i++)if(f[i]==='1'){g.beginPath();g.arc(x0+(i%5)*d+d/2,y-h/2+Math.floor(i/5)*d+d/2,d*.4,0,TAU);g.fill();}x0+=cw;}g.restore();}
// ---- the contestants' desk ---------------------------------------------------------------------------------------------------
// seen from across the wheel. x0..x1 = its ends on screen, top = the y of its top surface (where hands rest), h = its height;
// xs = the three contestants' x; scores = [str,str,str]; active = the seat to light; patX = where Pat's end of the desk is
function desk(g,x0,x1,top,h,xs,scores,{active=-1,t=0,bow=.06,pw:PW=0}={}){const w=x1-x0,curve=x=>top+Math.pow((x-(x0+x1)/2)/(w/2),2)*h*bow*-1+h*bow;
 g.save();
 // the body under the top: dark navy with the three coloured panels
 const by=top+h*.1;g.beginPath();g.moveTo(x0,curve(x0)+h*.08);for(let x=x0;x<=x1;x+=w/40)g.lineTo(x,curve(x)+h*.08);g.lineTo(x1,top+h*1.2);g.lineTo(x0,top+h*1.2);g.closePath();
 const bg=g.createLinearGradient(0,by,0,top+h);bg.addColorStop(0,'#1a2a6a');bg.addColorStop(1,'#070c2a');g.fillStyle=bg;g.fill();
 // blue light line under the top
 g.shadowColor='#3fb0ff';g.shadowBlur=h*.2;g.strokeStyle='#6fd0ff';g.lineWidth=Math.max(2,h*.035);g.beginPath();for(let x=x0;x<=x1;x+=w/40){const y=curve(x)+h*.12;x===x0?g.moveTo(x,y):g.lineTo(x,y);}g.stroke();g.shadowBlur=0;
 const pw=PW||Math.min(w/3.4,(xs[1]-xs[0])*.92);
 xs.forEach((x,i)=>{const s=SEAT[i],py=curve(x)+h*.2,ph=h*.85;const pg=g.createLinearGradient(0,py,0,py+ph);pg.addColorStop(0,s.col);pg.addColorStop(1,s.dark);g.fillStyle=pg;g.fillRect(x-pw/2,py,pw,ph);
  // texture: the panels have a speckled finish
  g.globalAlpha=.12;g.fillStyle='#fff';for(let k=0;k<40;k++){g.fillRect(x-pw/2+((k*37)%100)/100*pw,py+((k*61)%100)/100*ph,2,2);}g.globalAlpha=1;
  // a chrome frame round the panel (like the set picture's desk)
  {const cg=g.createLinearGradient(0,py,0,py+ph);cg.addColorStop(0,'#fff6d8');cg.addColorStop(.5,'#9a8a62');cg.addColorStop(1,'#e8dcb8');g.strokeStyle=cg;g.lineWidth=Math.max(1.5,pw*.035);g.strokeRect(x-pw/2,py,pw,ph);
   const sh=g.createLinearGradient(0,py,0,py+ph*.45);sh.addColorStop(0,'rgba(255,255,255,.28)');sh.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sh;g.fillRect(x-pw/2,py,pw,ph*.45);}
  // the LED score window
  const lh=Math.min(ph*.3,pw*.16),ly=py+ph*.26;g.fillStyle='#05081a';g.beginPath();g.roundRect(x-pw*.38,ly-lh*.75,pw*.76,lh*1.5,lh*.15);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1;g.stroke();
  if(scores&&scores[i]!=null)led(g,scores[i],x,ly,lh,{});
  if(i===active){g.save();g.globalAlpha=.35+.25*Math.sin(t*6);g.strokeStyle='#fff6a0';g.lineWidth=Math.max(2,h*.04);g.strokeRect(x-pw/2,py,pw,ph);g.restore();}});
 // the light grey top with its rounded front edge
 g.beginPath();for(let x=x0;x<=x1;x+=w/40){const y=curve(x);x===x0?g.moveTo(x,y):g.lineTo(x,y);}for(let x=x1;x>=x0;x-=w/40)g.lineTo(x,curve(x)+h*.11);g.closePath();
 const tg=g.createLinearGradient(0,top,0,top+h*.12);tg.addColorStop(0,'#f2f4f8');tg.addColorStop(.6,'#c7ccd6');tg.addColorStop(1,'#8a90a0');g.fillStyle=tg;g.fill();
 g.restore();return {pw};}
// ---- the video wall behind the contestants (a beach, like most weeks) ---------------------------------------------------------
const walls=new Map();
function videoWall(g,x,y,w,h){const key=Math.round(w)+'x'+Math.round(h);let cv=walls.get(key);
 if(!cv){cv=document.createElement('canvas');cv.width=Math.max(2,Math.round(w));cv.height=Math.max(2,Math.round(h));const c=cv.getContext('2d'),W=cv.width,H=cv.height;
  const sky=c.createLinearGradient(0,0,0,H*.55);sky.addColorStop(0,'#5ea8e6');sky.addColorStop(1,'#cfe8f7');c.fillStyle=sky;c.fillRect(0,0,W,H*.55);
  c.globalAlpha=.6;c.fillStyle='#fff';for(let i=0;i<9;i++){const cx=(i*0.137+.05)%1*W,cy=H*(.12+(i%3)*.08);c.beginPath();c.ellipse(cx,cy,W*.06,H*.02,0,0,TAU);c.fill();}c.globalAlpha=1;
  const sea=c.createLinearGradient(0,H*.5,0,H*.72);sea.addColorStop(0,'#1d7fb8');sea.addColorStop(1,'#46b9d6');c.fillStyle=sea;c.fillRect(0,H*.5,W,H*.22);
  c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<6;i++){c.fillRect(0,H*(.66+i*.012),W,1);}
  const sand=c.createLinearGradient(0,H*.7,0,H);sand.addColorStop(0,'#f3e6c4');sand.addColorStop(1,'#e2cb98');c.fillStyle=sand;c.fillRect(0,H*.7,W,H*.3);
  // the wall's panel seams
  c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1;for(let i=1;i<6;i++){c.beginPath();c.moveTo(W*i/6,0);c.lineTo(W*i/6,H);c.stroke();}
  walls.set(key,cv);if(walls.size>8)walls.delete(walls.keys().next().value);}
 g.drawImage(cv,x,y,w,h);}
Object.assign(exports,{board,boardGeom,strip,led,desk,videoWall,SEAT,ROWS,COND,GOTH});
