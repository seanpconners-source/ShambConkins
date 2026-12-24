// Goldfinger's Rummy (ROADMAP H23): straight rummy by the Fontainebleau pool in Miami Beach, 1964, where Auric Goldfinger wins at
// cards with a girl, a pair of binoculars and an "ear piece". Rules and CPU: engines/rummyRules.js. Table kit: engines/table/tableGame.js.
// Every card is one object that glides to wherever the rules say it is now. Tap cards to pick them, LAY DOWN a set or run, tap a
// meld on the table to add to it, tap or drag to the pile to throw one away.
// Two on one phone: hands stay face down until SHOW MY CARDS. Online both phones deal the same deck from the seed; moves:
// {len} (player 1 picks the length), {d:'s'|'p'}, {m:[cards]}, {l:[card,meld]}, {x:card}.
const {createTable,gild}=require("src/engines/table/tableGame.js");
const V=require("src/engines/vegasTable.js");
const R=require("src/engines/rummyRules.js");

const LINES={hello:['Call me Auric. Five dollars a point?','I always win by the pool.'],draw:['Interesting choice.','My ear itches. Go on.','I adore a warm afternoon.'],meld:['Hm. My informant missed that.','Very shiny.','I have loved gold all my life. That is almost gold.'],good:['Man has climbed Mount Everest. You laid down three sevens.'],win:['You expect me to talk?','No, I expect you to pay.'],rummy:['A golden finish!'],gold:['He had the Midas touch. You have the paint.']};
const LEN=[['ONE HAND',1,'about 3 minutes'],['FIRST TO 25',25,'a few hands'],['FIRST TO 50',50,'a proper game']];

async function rummy(s){
 let h=null,hand=0,goal=1,score=[0,0],sel=[],order=[[],[]],shown=false,drag=null,sortBy=0,reveal=false,paint=null,took=null,hint='',lastLay=null;const stats=[{hands:0,best:0,rummies:0},{hands:0,best:0,rummies:0}],cards=new Map();
 const board=s.session?.origin==='board'||s.origin==='board';
 const theme={title:'Miami Beach, 1964',source:'Goldfinger',felt:'#0f5a52',felt2:'#08332f',trim:'#e8bf5a',back:'#8a5a10',rail:'#7a5a2a'};
 const G=createTable(s,{theme,tune:'bossa',lines:LINES,host:'goldfinger',watchers:['oddjob'],bg:'#06211f',spec:{key:'rummy',title:'RUMMY',sub:'Goldfinger’s table · ten cards each',dealerRole:'KEEPS THE BANK',peopleTitle:'BY THE POOL',tag:()=>'',
  goal:'Get rid of all your cards. You score the cards left in the other hand.',
  steps:[['DRAW ONE','From the deck, or the top card of the pile.'],['LAY DOWN','Three or more alike (7 7 7) or in a row of one suit (4♠ 5♠ 6♠). You can also add cards to anything on the table, even theirs.'],['THROW ONE','End your turn by putting one card on the pile.']],
  rules:[['SETS AND RUNS',[['Set: 3 or 4 of the same rank','K K K'],['Run: 3 or more in a row, one suit','5♥ 6♥ 7♥'],'The ace is low (A 2 3) or high (Q K A), never both.']],['YOUR TURN',['Draw one, lay down or add as much as you like, throw one away. You can’t throw back the card you just took from the pile.']],['GOING OUT',['First with no cards wins the hand. The other pays: aces 1, pictures 10, the rest their number.',['RUMMY: all ten in one turn','double']]],['THE DECK RUNS OUT',['The pile is turned over once. The second time, the lower hand wins the difference.']]],
  rulesLabel:'RULES',seatLabel:'DEAL ME IN',endTitle:()=>'GAME, SET, MATCHING GOLD',endPhase:'THE BANK IS CLOSED',lead:()=>score[0]===score[1]?-1:score[0]>score[1]?0:1,
  endRow:p=>({line:`${stats[p].hands} ${stats[p].hands===1?'hand':'hands'} won`,right:String(score[p]),good:score[p]>score[1-p],note:stats[p].best?`Best hand: ${stats[p].best} points${stats[p].rummies?` · ${stats[p].rummies} RUMMY!`:''}`:'Painted gold',tag:'★ THE MIDAS TOUCH'}),endNote:()=>'“This is gold, Mr. Bond.”',
  coach:[{title:'DRAW A CARD',text:'Tap the deck for a surprise, or the pile if its top card helps you.',rect:()=>({x:L.stock.x-L.pw*.6,y:L.stock.y-L.pw*.8,w:L.pile.x-L.stock.x+L.pw*1.2,h:L.pw*1.6}),done:()=>h?.phase!=='draw'||turns>1,when:()=>st.ui?.mode==='draw'&&seen()},
   {title:'YOUR CARDS',text:'Tap cards to pick them. Gold bars mark cards that already belong together: pick them all and LAY DOWN.',rect:()=>({x:6,y:L.handY-L.cw*.95,w:L.TW-12,h:L.cw*1.75}),done:()=>sel.length>0||turns>1,when:()=>st.ui?.mode==='play'&&seen()},
   {title:'THROW ONE AWAY',text:'Pick one card and tap the pile (or drag it there). That ends your turn.',rect:()=>({x:L.pile.x-L.pw*.62,y:L.pile.y-L.pw*.82,w:L.pw*1.24,h:L.pw*1.64}),done:()=>turns>0,when:()=>st.ui?.mode==='play'&&seen()&&sel.length>0}]}});
 const {x,st}=G;let L={},turns=0;const near=()=>G.near(),seen=()=>!G.shared()||shown,lbl=l=>l.map(R.label).join(' ');

 G.layout=(W,H)=>{const A=G.split(W,H,{panelH:Math.max(150,Math.min(186,H*.215)),panelW:290}),{TW,B,wide,top}=A,cw=Math.round(Math.min(wide?70:86,TW*(wide?.115:.158),(B-top)*.15)),pw=Math.round(cw*.94),fw=Math.round(cw*.56),ty=wide?B*.2:Math.max(top+58,B*.2),handY=B-cw*.74-(wide?11:10);
  const o={...A,cw,pw,fw,ty,handY,farY:ty+fw*.5+(wide?2:6)};if(wide){o.stock={x:TW*.1,y:ty+(handY-ty)*.44};o.pile={x:TW*.1+pw*1.16,y:o.stock.y};o.zone={x:o.pile.x+pw*.72,y:ty+fw*1.35,w:TW-o.pile.x-pw*.72-10,h:handY-cw*.95-ty-fw*1.35};}
  else{const y=o.farY+fw*.8+pw*.82;o.stock={x:TW/2-pw*.62,y};o.pile={x:TW/2+pw*.62,y};o.zone={x:10,y:y+pw*.86,w:TW-20,h:handY-cw*1.02-(y+pw*.86)};}return L=o;};
 G.onLayout=()=>{layer=null;};
 // ---- the scene: hotel, palms, pool and sky behind a green baize card table with a brass rim
 let layer=null;function room(){if(layer)return layer;const {W,H,TW,ty}=L,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');let gr=g.createLinearGradient(0,0,0,ty*1.05);gr.addColorStop(0,'#2f8fd0');gr.addColorStop(.7,'#8fd3ea');gr.addColorStop(1,'#d9f2ee');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,246,200,.9)';g.beginPath();g.arc(TW*.9,ty*.16,ty*.1,0,7);g.fill();for(const [a,b,w] of [[.2,.16,.12],[.62,.1,.1],[.45,.3,.08]]){g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<4;i++){g.beginPath();g.ellipse(TW*(a+i*w*.25),ty*(b+(i%2)*.03),TW*w*.24,ty*.05,0,0,7);g.fill();}}
  // the curved white hotel
  const bx=TW*.02,bw=TW*.62,by=ty*.2,bh=ty*.62;g.fillStyle='#f4efe2';g.beginPath();g.moveTo(bx,by+bh);g.lineTo(bx,by+ty*.05);g.quadraticCurveTo(bx+bw/2,by-ty*.09,bx+bw,by+ty*.05);g.lineTo(bx+bw,by+bh);g.fill();const fl=6;for(let r=0;r<fl;r++){const y=by+ty*.08+r*bh/fl*.9;g.fillStyle='rgba(70,110,130,.55)';for(let i=0;i<16;i++){const k=(i+.5)/16,dy=-Math.sin(k*Math.PI)*ty*.06;g.fillRect(bx+bw*k-bw*.022,y+dy,bw*.044,bh/fl*.42);}g.fillStyle='rgba(0,0,0,.08)';g.fillRect(bx,y+bh/fl*.52,bw,1.5);}
  // the pool terrace: umbrellas, water
  gr=g.createLinearGradient(0,ty*.8,0,ty);gr.addColorStop(0,'#38c4d8');gr.addColorStop(1,'#1690ac');g.fillStyle='#e9dcc0';g.fillRect(0,ty*.74,W,ty*.3);g.fillStyle=gr;g.beginPath();g.ellipse(TW*.42,ty*.9,TW*.4,ty*.1,0,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();
  for(const [a,col] of [[.08,'#e8463c'],[.7,'#f2b632'],[.93,'#e8463c']]){const X=TW*a,Y=ty*.66,w=TW*.075;g.strokeStyle='#8a6a3a';g.lineWidth=2;g.beginPath();g.moveTo(X,Y);g.lineTo(X,ty*.9);g.stroke();for(let i=0;i<4;i++){g.fillStyle=i%2?'#fff':col;g.beginPath();g.moveTo(X,Y-ty*.07);g.lineTo(X-w+i*w/2,Y+ty*.02);g.lineTo(X-w+(i+1)*w/2,Y+ty*.02);g.fill();}}
  for(const [a,k] of [[.67,1],[.985,1.15]]){const X=TW*a,Y=ty*(.72),hh=ty*.6*k;g.strokeStyle='#7a5a34';g.lineWidth=ty*.03;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X-ty*.05,Y-hh*.5,X+ty*.03,Y-hh);g.stroke();for(let i=0;i<8;i++){const an=-Math.PI*.05+i*-Math.PI*.9/7;g.strokeStyle=i%2?'#2f7a3a':'#3f9a4a';g.lineWidth=ty*.024;g.beginPath();g.moveTo(X+ty*.03,Y-hh);g.quadraticCurveTo(X+ty*.03+Math.cos(an)*ty*.14,Y-hh+Math.sin(an)*ty*.16,X+ty*.03+Math.cos(an)*ty*.24,Y-hh+Math.sin(an)*ty*.05+ty*.07);g.stroke();}}
  // the table
  const rim=Math.max(7,TW*.016),shape=m=>{g.beginPath();g.moveTo(TW*.03-m,ty-m*.6);g.lineTo(TW*.97+m,ty-m*.6);g.lineTo(TW*1.12+m,H);g.lineTo(-TW*.12-m,H);g.closePath();};g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=20;shape(rim);gr=g.createLinearGradient(0,ty-rim,0,H);gr.addColorStop(0,'#ffe9a4');gr.addColorStop(.1,'#c98f2a');gr.addColorStop(1,'#7a4a10');g.fillStyle=gr;g.fill();g.restore();shape(0);gr=g.createRadialGradient(TW/2,ty+(H-ty)*.3,10,TW/2,ty+(H-ty)*.4,Math.max(TW,H-ty)*.75);gr.addColorStop(0,'#1d8a78');gr.addColorStop(.6,'#0f5f54');gr.addColorStop(1,'#073530');g.fillStyle=gr;g.fill();g.save();shape(0);g.clip();let sd=3;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;g.globalAlpha=.07;for(let i=0;i<3200;i++){g.fillStyle=i%2?'#fff':'#000';g.fillRect(rnd()*TW,ty+rnd()*(H-ty),1.3,1.3);}
  g.globalAlpha=.5;g.strokeStyle='#e8bf5a';g.lineWidth=1.5;const z=L.zone;V.rr(g,z.x-2,z.y-2,z.w+4,z.h+4,12);g.setLineDash([7,6]);g.stroke();g.setLineDash([]);g.globalAlpha=1;for(const p of [L.stock,L.pile]){V.rr(g,p.x-L.pw/2-3,p.y-L.pw*.7-3,L.pw+6,L.pw*1.4+6,8);g.fillStyle='rgba(0,0,0,.2)';g.fill();}g.restore();layer=c;return c;}

 // ---- every card has a place; it glides there. face 0 = back, 1 = front
 const place=(c,X,Y,w,rot,face,z)=>{let k=cards.get(c);if(!k){k={x:L.stock.x,y:L.stock.y,w:L.pw,rot:0,face:0};cards.set(c,k);}k.tx=X;k.ty=Y;k.tw=w;k.trot=rot;k.tf=face;k.z=z;return k;};
 function fan(list,cx,y,w,maxW,raise){const n=list.length,step=n<2?0:Math.min(w*.8,(maxW-w)/(n-1));return list.map((c,i)=>({c,x:cx+(i-(n-1)/2)*step,y:y-(raise?.(c)||0)+Math.abs(i-(n-1)/2)**1.6*.42,rot:(i-(n-1)/2)*.012,step}));}
 function meldSpots(){const z=L.zone,ms=h.melds;if(!ms.length)return [];let w=Math.min(L.cw*.72,z.h*.62);for(let t=0;t<30;t++){const st0=w*.42,gap=w*.34,rowH=w*1.4+6,rows=[[]];let X=0;ms.forEach((m,i)=>{const mw=w+(m.cards.length-1)*st0;if(X&&X+mw>z.w-8){rows.push([]);X=0;}rows[rows.length-1].push({i,mw,x:X});X+=mw+gap;});if(rows.length*rowH<=z.h||w<20){const out=[];rows.forEach((r,ri)=>{const last=r[r.length-1],tot=last.x+last.mw,x0=z.x+(z.w-tot)/2,y=z.y+z.h/2+(ri-(rows.length-1)/2)*rowH;for(const q of r)out[q.i]={x:x0+q.x,y,w,step:st0,mw:q.mw};});return out;}w*=.93;}return [];}
 let spots=[];const handShown=p=>reveal||(p===near()&&seen()&&!paint);
 function arrange(){if(!h)return;const n=near(),f=1-n;spots=meldSpots();h.stock.forEach((c,i)=>place(c,L.stock.x-Math.min(8,i*.16),L.stock.y-Math.min(9,i*.18),L.pw,0,0,i));h.pile.forEach((c,i)=>place(c,L.pile.x+((c*37)%7-3),L.pile.y+((c*53)%7-3),L.pw,((c*29)%11-5)*.018,1,100+i));
  h.melds.forEach((m,i)=>{const q=spots[i];if(q)m.cards.forEach((c,j)=>place(c,q.x+q.w/2+j*q.step,q.y,q.w,0,1,200+i*20+j));});
  for(const p of [f,n]){const own=h.hands[p];order[p]=order[p].filter(c=>own.includes(c));for(const c of own)if(!order[p].includes(c))order[p].push(c);}
  fan(order[f],L.TW/2+(L.wide?0:0),L.farY,reveal?L.fw*1.15:L.fw,L.TW*.62).forEach((q,i)=>place(q.c,q.x,q.y,reveal?L.fw*1.15:L.fw,-q.rot,handShown(f)?1:0,300+i));
  const up=handShown(n);fan(order[n],L.TW/2,L.handY,L.cw,L.TW-14,c=>sel.includes(c)?L.cw*.3:c===took&&up?L.cw*.1:0).forEach((q,i)=>{const k=place(q.c,q.x,q.y,L.cw,q.rot,up?1:0,400+i);k.step=q.step;if(drag?.moved&&drag.c===q.c){k.x=k.tx=drag.x;k.y=k.ty=drag.y-L.cw*.3;k.z=900;}});}
 const glide=dt=>{const e=1-Math.exp(-dt*(st.fast?60:12));for(const k of cards.values()){if(k.tx===undefined)continue;k.x+=(k.tx-k.x)*e;k.y+=(k.ty-k.y)*e;k.w+=(k.tw-k.w)*e;k.rot+=(k.trot-k.rot)*e;k.face+=(k.tf-k.face)*Math.min(1,dt*(st.fast?60:9));}};
 function drawCard(c,k){const f=k.face,sx=Math.abs(1-2*f),front=f>.5,w=Math.round(k.w),hh=w*1.4;x.save();x.translate(k.x,k.y);x.rotate(k.rot);x.scale(Math.max(.03,sx),1);if(k.z>=400||Math.hypot(k.tx-k.x,k.ty-k.y)>4){x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=7;x.shadowOffsetY=3;}x.drawImage(front?V.cardImg(R.rank(c),R.suit(c),w):V.backImg(w,theme),-w/2,-hh/2,w,hh);x.restore();}
 const canTap=m=>st.ui?.mode===m&&seen(),ring=(X,Y,w,col='#ffd23f')=>{x.save();x.strokeStyle=col;x.shadowColor=col;x.shadowBlur=12;x.globalAlpha=.65+.35*Math.sin(G.T*5);x.lineWidth=3;V.rr(x,X-w/2-3,Y-w*.7-3,w+6,w*1.4+6,8);x.stroke();x.restore();};

 G.render=()=>{const {TW,B,ty,wide,H}=L;x.drawImage(room(),0,0);
  // light on the pool
  for(let i=0;i<7;i++){x.fillStyle='rgba(255,255,255,.4)';x.fillRect(TW*(.14+.08*i)+Math.sin(G.T*1.3+i*2)*8,ty*(.86+(i%3)*.035),TW*.045,1.6);}
  // Goldfinger (with his ear piece) and Oddjob look on from behind the table
  {const z=Math.min(ty*.62,TW*.2),gx=TW*(wide?.86:.84),gy=ty-z*.34;const bust=(X,Y,s0,coat,shirt)=>{x.fillStyle=coat;x.beginPath();x.moveTo(X-s0*.72,ty+2);x.quadraticCurveTo(X-s0*.66,Y+s0*.34,X,Y+s0*.32);x.quadraticCurveTo(X+s0*.66,Y+s0*.34,X+s0*.72,ty+2);x.fill();x.fillStyle=shirt;x.beginPath();x.moveTo(X-s0*.16,Y+s0*.32);x.lineTo(X,ty);x.lineTo(X+s0*.16,Y+s0*.32);x.fill();};
   const oz=z*.78,ox=TW*(wide?.72:.66),oy=ty-oz*.36;bust(ox,oy,oz,'#23252b','#e8e8e8');G.headAt('oddjob','normal',ox,oy-oz*.08,oz,Math.sin(G.T*1.1)*.8);bust(gx,gy,z,'#e8c84c','#fff3c8');G.headAt('goldfinger',st.hmoodT>G.T?st.hmood:'normal',gx,gy-z*.08,z,Math.sin(G.T*1.6)*1.2);x.strokeStyle='#f0e0c0';x.lineWidth=2;x.beginPath();x.moveTo(gx-z*.3,gy);x.quadraticCurveTo(gx-z*.42,gy+z*.2,gx-z*.16,gy+z*.44);x.stroke();
   x.save();x.beginPath();x.rect(0,ty-Math.max(7,TW*.016)*.6,TW,H);x.clip();x.drawImage(room(),0,0);x.restore();L.gold={x:gx-z*.36,y:Math.max(gy+z*.05,L.top+18)};const sh=x.createLinearGradient(0,0,0,Math.max(60,ty*.62));sh.addColorStop(0,'rgba(3,18,24,.82)');sh.addColorStop(1,'rgba(3,18,24,0)');x.fillStyle=sh;x.fillRect(0,0,TW,Math.max(60,ty*.62));}
  arrange();const n=near(),f=1-n,ph=wide?34:40,pw=Math.min(TW*.42,180);
  if(h){const loose=st.ui&&canTap('play')&&sel.length===1?sel[0]:null;if(canTap('draw')){ring(L.stock.x-4,L.stock.y-4,L.pw);if(h.pile.length)ring(L.pile.x,L.pile.y,L.pw,'#7dff9a');}
   const all=[...cards.entries()].filter(([c,k])=>k.z!==undefined).sort((a,b)=>a[1].z-b[1].z);const stock=h.stock.length,skip=new Set(h.stock.slice(0,Math.max(0,stock-6)));h.pile.slice(0,-4).forEach(c=>skip.add(c));for(const [c,k] of all)if(!skip.has(c)||Math.hypot(k.x-k.tx,k.y-k.ty)>6)drawCard(c,k);
   G.small(`${stock} left`,L.stock.x,L.stock.y+L.pw*.88,11);G.small('pile',L.pile.x,L.pile.y+L.pw*.88,11);if(!h.melds.length&&!reveal)G.small('SETS AND RUNS GO HERE',L.zone.x+L.zone.w/2,L.zone.y+L.zone.h/2,13,'rgba(255,233,168,.5)');
   if(loose!=null)h.melds.forEach((m,i)=>{if(!R.fits(m.cards,loose))return;const q=spots[i];x.save();x.strokeStyle='#7dff9a';x.shadowColor='#7dff9a';x.shadowBlur=12;x.lineWidth=3;x.globalAlpha=.6+.4*Math.sin(G.T*6);V.rr(x,q.x-4,q.y-q.w*.7-4,q.mw+8,q.w*1.4+8,8);x.stroke();x.restore();});
   if(lastLay&&G.T-lastLay.t<1.1){const q=spots[lastLay.i];if(q){x.save();x.globalAlpha=1-(G.T-lastLay.t)/1.1;x.strokeStyle='#ffd23f';x.lineWidth=5;V.rr(x,q.x-6,q.y-q.w*.7-6,q.mw+12,q.w*1.4+12,10);x.stroke();x.restore();}}
   // gold bars under cards that already belong together
   if(handShown(n)&&!reveal&&h.hands[n].length){const b=R.best(h.hands[n]);b.melds.forEach((m,i)=>m.forEach(c=>{const k=cards.get(c);x.fillStyle=['#ffd23f','#7dff9a','#ff9ad0'][i%3];V.rr(x,k.x-k.w*.42,k.y+k.w*.735,Math.min(k.w*.84,(k.step||k.w)*.86),4.5,2);x.fill();}));}
   if(loose!=null&&R.canDiscard(h,loose))ring(L.pile.x,L.pile.y,L.pw,'#ff8a6a');}
  G.plate(f,8,(wide?L.top+2:ty-ph*.5),pw,ph,h?`${h.hands[f].length} cards · ${score[f]} pts`:`${score[f]} pts`);if(!wide||true)G.plate(n,8,L.handY-L.cw*1.02-ph-(sel.length&&!wide?6:0)+(wide?ph*.2:0),pw*(wide?.8:1),ph,h?`${h.hands[n].length} cards · ${score[n]} pts`:`${score[n]} pts`);
  G.drawFx();if(L.gold)G.speechSide(L.gold.x,L.gold.y,Math.max(12,Math.min(14,TW*.034)),Math.min(200,TW*.4));drawPanel();G.bannerDraw(TW/2,ty+(B-ty)*.42,TW);G.front.topBar('RUMMY',hand?`HAND ${hand}${goal>1?` · FIRST TO ${goal}`:''}`:'');if(paint)drawPaint();};
 function drawPanel(){const A=G.panel(),u=st.ui,gap=8,bh=Math.min(56,A.h*(A.wide?.2:.62));const row=(list,y=A.y+(A.h-bh)/2)=>{if(A.wide){list.forEach((b,i)=>G.btn({...b,X:A.x,Y:A.y+10+i*(bh+gap),w:A.w,h:bh}));return;}const tot=list.reduce((a,b)=>a+(b.k||1),0);let X=A.x;for(const b of list){const w=(A.w-gap*(list.length-1))*(b.k||1)/tot;G.btn({...b,X,Y:y,w,h:bh});X+=w+gap;}};
  if(!u){if(st.active!=null&&!G.local(st.active))G.small(G.net?'They’re playing on their phone.':'Goldfinger’s ear piece is buzzing…',A.cx,A.y+A.h*.35,13,'#ffe9a8');return;}
  if(u.mode==='len')return row(LEN.map(([l,g2,sub],i)=>({id:'len'+i,label:l,sub,tone:i===1?'gold':'dark'})));
  if(u.mode==='show')return row([{id:'show',label:`I’M ${G.NAMES[u.p]}: SHOW MY CARDS`,tone:'gold'}]);if(u.mode==='go')return row([{id:'go',label:u.opts.label,tone:'gold'}]);
  if(u.mode==='draw')return row([{id:'ds',label:'FROM THE DECK',sub:'a surprise',tone:'gold'},{id:'dp',label:h.pile.length?`TAKE ${R.label(h.pile.at(-1))}`:'NO PILE',sub:'top of the pile',tone:'green',on:!!h.pile.length}]);
  if(u.mode==='play'){const k=R.kind(sel),one=sel.length===1?sel[0]:null,fit=one!=null?R.addable(h,one):-1,b=[];if(k)b.push({id:'lay',label:'LAY DOWN',sub:k==='set'?`${sel.length} of a kind`:`a run of ${sel.length}`,tone:'green',k:1.5});else if(fit>=0)b.push({id:'add',label:`ADD ${R.label(one)}`,sub:'to the table',tone:'green',k:1.3});
   if(one!=null)b.push({id:'throw',label:`THROW ${R.label(one)}`,sub:R.canDiscard(h,one)?'ends your turn':'you just took it',tone:'red',on:R.canDiscard(h,one),k:1.3});if(!b.length)b.push({id:'none',label:sel.length?'NOT A SET OR RUN':'PICK CARDS',sub:sel.length?'yet':'tap them',tone:'dark',on:false,k:1.6});b.push({id:'sort',label:'SORT',sub:sortBy?'by suit':'by rank',tone:'dark',k:.9});row(b);}}
 // ---- the loser gets the Jill Masterson treatment: gold paint from the top down
 function drawPaint(){const {W,H}=L,t=paint.k*4.6,z=Math.min(W,H)*.42,X=W/2,Y=H*.46;x.fillStyle=`rgba(10,6,2,${Math.min(.82,t*1.4)})`;x.fillRect(0,0,W,H);const hc=V.head(s.players[paint.p].character,'sad');if(!hc)return;x.save();x.globalAlpha=Math.min(1,t*2);x.drawImage(hc,X-z/2,Y-z/2,z,z);const k=Math.max(0,Math.min(1,(t-.8)/2));
  if(k>0){const c=gild(hc),cut=z*k;x.save();x.beginPath();x.moveTo(X-z,Y-z);x.lineTo(X+z,Y-z);x.lineTo(X+z,Y-z/2+cut);for(let i=10;i>=0;i--){const px=X-z*.5+z*i/10;x.lineTo(px,Y-z/2+cut+(k<1?Math.abs(Math.sin(i*2.1+1))*z*.13*(1-k*.4):z));}x.closePath();x.clip();x.drawImage(c,X-z/2,Y-z/2,z,z);const sh=((t*.7)%1.6-.3)*z*1.6-z*.6;x.restore();void sh;
   if(k<1){x.fillStyle='#ffd23f';for(let i=0;i<7;i++){const px=X-z*.32+z*.64*i/6,py=Y-z*.95+((t*z*1.7+i*41)%(z*.5+cut*.5));x.beginPath();x.ellipse(px,py,z*.014,z*.05,0,0,7);x.fill();}x.fillStyle='#e8a820';V.rr(x,X-z*.34,Y-z*1.02,z*.68,z*.16,z*.05);x.fill();x.strokeStyle='#8a5a14';x.lineWidth=2;x.stroke();G.fit('24K GOLD',X,Y-z*.94,z*.1,z*.6,'#4a2c04');}
   else for(let i=0;i<8;i++){const a=i*2.4,p=(G.T*1.6+i*.37)%1,r=z*.05*Math.sin(p*Math.PI),px=X+Math.cos(a)*z*.32,py=Y+Math.sin(a*1.7)*z*.36;x.fillStyle='#fff';x.beginPath();for(let j=0;j<8;j++){const q=j%2?r*.28:r;x.lineTo(px+Math.cos(j*Math.PI/4)*q,py+Math.sin(j*Math.PI/4)*q);}x.fill();}}
  x.restore();G.stroke(k>=1?'GOLDFINGERED!':'',W/2,Y+z*.72,Math.min(56,W*.12),'#ffd23f');if(k>=1)G.stroke(`${G.NAMES[1-paint.p]} WINS ${score[1-paint.p]} TO ${score[paint.p]}`,W/2,Y+z*.72+Math.min(46,W*.1),Math.min(24,W*.055),'#fff');}

 // ---- hands on the cards
 const cardAt=q=>{const n=near();for(let i=order[n].length-1;i>=0;i--){const c=order[n][i],k=cards.get(c);if(k&&Math.abs(q.x-k.x)<k.w/2&&Math.abs(q.y-k.y)<k.w*.74)return c;}return null;},onPile=q=>Math.abs(q.x-L.pile.x)<L.pw*.75&&Math.abs(q.y-L.pile.y)<L.pw*.95,onStock=q=>Math.abs(q.x-L.stock.x)<L.pw*.62&&Math.abs(q.y-L.stock.y)<L.pw*.85,meldAt=q=>spots.findIndex(p=>p&&q.x>p.x-8&&q.x<p.x+p.mw+8&&Math.abs(q.y-p.y)<p.w*.78);
 const play=m=>{const u=st.ui;if(u?.mode!=='play'||!seen())return false;const ok=m.m?R.kind(m.m):m.l?R.fits(h.melds[m.l[1]]?.cards||[],m.l[0]):R.canDiscard(h,m.x);if(!ok)return false;sel=[];u.res(m);return true;};
 G.onDown=q=>{if(!seen())return;const c=cardAt(q);if(c!=null&&(st.ui?.mode==='play'||st.ui?.mode==='draw')){drag={c,x:q.x,y:q.y,x0:q.x,y0:q.y,moved:false};}};
 G.onDrag=q=>{if(!drag)return;drag.x=q.x;drag.y=q.y;if(Math.hypot(q.x-drag.x0,q.y-drag.y0)>12)drag.moved=true;if(drag.moved&&Math.abs(q.y-L.handY)<L.cw){const n=near(),o=order[n],i=o.indexOf(drag.c),others=o.filter(c=>c!==drag.c);let at=others.findIndex(c=>cards.get(c).tx>q.x);if(at<0)at=others.length;if(at!==i){others.splice(at,0,drag.c);order[n]=others;}}};
 G.onUp=(q,d,moved)=>{const g=drag;drag=null;if(!q)return;if(g&&g.moved){if(onPile(q))play({x:g.c});else{const i=meldAt(q);if(i>=0)play({l:[g.c,i]});}return;}
  if(g){const i=sel.indexOf(g.c);if(st.ui?.mode==='play'){if(i>=0)sel.splice(i,1);else sel.push(g.c);G.snd.tap();}else if(st.ui?.mode==='draw')G.front.phase('DRAW FIRST','Take a card from the deck or the pile.',{p:st.active});return;}
  if(moved>14)return;if(canTap('draw')){if(onPile(q)&&h.pile.length)st.ui.res({d:'p'});else if(onStock(q))st.ui.res({d:'s'});return;}
  if(canTap('play')){if(onPile(q)&&sel.length===1)play({x:sel[0]});else if(sel.length===1){const i=meldAt(q);if(i>=0)play({l:[sel[0],i]});}else sel=[];}};
 const sort=()=>{const n=near();sortBy=1-sortBy;order[n]=[...h.hands[n]].sort(sortBy?(a,b)=>R.rank(a)-R.rank(b)||a-b:(a,b)=>a-b);G.snd.slide();};
 G.act=id=>{const u=st.ui;if(!u)return;if(id.startsWith('len'))return u.res({len:+id[3]});if(id==='show'||id==='go')return u.res({go:1});if(id==='ds')return u.res({d:'s'});if(id==='dp')return u.res({d:'p'});if(id==='lay')play({m:[...sel]});else if(id==='add')play({l:[sel[0],R.addable(h,sel[0])]});else if(id==='throw')play({x:sel[0]});else if(id==='sort')sort();};
 G.key=(k,u)=>u?.mode==='draw'?({d:'ds',p:'dp'})[k]||null:u?.mode==='play'?(k==='s'?'sort':k==='enter'?(R.kind(sel)?'lay':sel.length===1?'throw':null):null):k==='enter'&&u?(u.mode==='show'?'show':u.mode==='go'?'go':null):null;
 G.bot=u=>u.mode==='len'?{len:0}:u.mode==='show'||u.mode==='go'?{go:1}:u.mode==='draw'?{d:R.cpuDraw(h,.65)}:u.mode==='play'?R.cpuPlay(h,.65):null;
 s.frame(dt=>glide(dt));G.debug({R,get h(){return h;},get score(){return score;},get sel(){return sel;},set sel(v){sel=v;},cards,get goal(){return goal;}});s.setScores([0,0]);s.howTo='Draw one, lay down sets (7 7 7) and runs (4♠ 5♠ 6♠), throw one away. First with no cards wins the hand.';

 await G.run(async()=>{G.sayD('hello',3);
  // how long a game (not on the board: one hand there)
  if(s.origin!=='board'&&!board){st.active=0;st.nearP=0;G.front.phase('HOW LONG?','One hand, or play to a score.',{p:0});const m=await G.ask(0,'len',{cpu:()=>({len:0})},{len:0});goal=LEN[m.len]?.[1]||1;}
  let first=Math.floor(s.random()*2);
  while(goal===1?hand<1:Math.max(...score)<goal){hand++;h=R.newHand(()=>s.random(),first);first=1-first;reveal=false;sel=[];order=[[],[]];shown=false;took=null;cards.clear();st.active=null;st.nearP=h.turn;
   // the deal: everything starts in the deck
   const real=h;h={...real,hands:[[],[]],pile:[],stock:[...real.stock,...real.pile,...[...real.hands[0],...real.hands[1]].reverse()],melds:[]};G.front.phase(`HAND ${hand}`,'Ten cards each.');G.snd.riffle();await G.W8(900);for(let i=0;i<R.HAND;i++)for(const p of [real.turn,1-real.turn]){const c=real.hands[p][i];h.stock=h.stock.filter(q=>q!==c);h.hands[p].push(c);G.snd.card();await G.W8(75);}
   h=real;for(const p of [0,1])order[p]=[...h.hands[p]].sort((a,b)=>a-b);await G.W8(350);
   while(!h.over){const p=h.turn,me=G.local(p),who=me&&!G.shared()?'YOUR TURN':`${G.NAMES[p]}’S TURN`;st.active=p;st.nearP=p;sel=[];took=null;shown=false;
    if(G.shared()){G.front.phase(`PASS TO ${G.NAMES[p]}`,`${G.names[1-p]}, no peeking.`,{p});await G.ask(p,'show',{quiet:true},{go:1});shown=true;G.snd.flip();}
    G.front.phase(who,me?'Draw a card: the deck, or the top of the pile.':'Drawing…',{p});const d=await G.ask(p,'draw',{think:700,cpu:()=>({d:R.cpuDraw(h,G.cpuSkill())})},{none:1});if(d.none)return;
    const c=R.draw(h,d.d==='p'?'p':'s');if(h.over)break;if(c==null)continue;took=c;G.snd.card();if(!me)await G.W8(550);if(Math.random()<.12)G.sayD('draw');
    while(!h.over&&h.turn===p&&h.phase==='play'){G.front.phase(who,me?(R.best(h.hands[p]).melds.length?'Gold bars belong together: pick them and LAY DOWN.':'Lay down or add what you can, then throw one on the pile.'):'Playing…',{p});
     const m=await G.ask(p,'play',{think:750,cpu:()=>R.cpuPlay(h,G.cpuSkill())},{none:1});if(m.none)return;
     if(Array.isArray(m.m)&&R.lay(h,m.m)){lastLay={i:h.melds.length-1,t:G.T};G.snd.slide();G.snd.chips(2);G.sayD('meld',2);G.mood(p,'win',1.4);if(!me)G.banner(R.kind(h.melds.at(-1).cards)==='set'?'A SET':'A RUN',G.PCOL[p],.9);await G.W8(me?260:700);}
     else if(Array.isArray(m.l)&&R.add(h,m.l[0],m.l[1])){lastLay={i:m.l[1],t:G.T};G.snd.slide();await G.W8(me?220:600);}
     else if(Number.isInteger(m.x)&&R.discard(h,m.x)){G.snd.card();await G.W8(me?300:450);}sel=[];}
    turns++;}
   // the count
   const o=h.over;st.active=null;reveal=true;shown=true;took=null;G.snd.flip();if(o.winner<0)G.front.phase('DEAD EVEN','The deck ran out and the hands are worth the same.');else{const w=o.winner,left=h.hands[1-w];G.mood(w,'win',5);G.mood(1-w,'sad',5);s.react?.(w,'happy');stats[w].hands++;stats[w].best=Math.max(stats[w].best,o.points);if(o.rummy)stats[w].rummies++;G.front.phase(o.blocked?`${G.NAMES[w]} HAS THE LOWER HAND`:`${G.NAMES[w]} GOES OUT`,o.blocked?`The deck ran out twice: ${o.points} points difference.`:`${left.length?lbl(left):'nothing'} = ${R.worth(left)}${o.rummy?' × 2':''}`,{p:w});
    G.banner(o.rummy?'RUMMY!':'OUT!','#ffd23f',1.8,o.rummy?'ALL IN ONE GO: DOUBLE':'');G.snd.win(o.rummy);G.sayD(o.rummy?'rummy':'win',2.6);G.hmood('win',2.5);await G.W8(1100);const from=score[w];for(const c of left){const k=cards.get(c);if(k){const X=k.x,Y=k.y,v=R.points(c);G.addFx(.8,q=>G.stroke('+'+v,X,Y-q*46,20,'#ffd23f'));}G.snd.chips(1);await G.W8(170);}score[w]=from+o.points;s.setScores([...score]);}
   await G.W8(500);const over=goal===1||Math.max(...score)>=goal;await G.ask(G.net?G.net.me:0,'go',{label:over?'SETTLE UP':'NEXT HAND',quiet:true},{go:1});}
  const w=score[0]===score[1]?-1:score[0]>score[1]?0:1;if(w>=0){G.sayD('gold',4);G.front.phaseInfo=null;paint={p:1-w,k:0};G.snd.slide();await G.play(4.6,k=>{paint.k=k;},{skip:true});G.snd.crowd(1);paint=null;}
  await G.end(score,w<0?'Rummy: all square.':`Goldfinger’s Rummy: ${G.names[w]} won ${score[w]} to ${score[1-w]}.`);});
}
Object.assign(exports,{rummy});
