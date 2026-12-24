// Yahtzee at a real table (ROADMAP G6 "more authentic play and presentation"): a purple velvet dice tray, a cup you hold to
// rattle and let go to throw, dice that really tumble (engines/table/dice3d.js), the dice you keep lined up on a gold rail, and
// the paper score sheet with both players' columns. Nathan Fielder keeps score. Two games share it: the classic five dice and
// Cheater's Yahtzee (six dice, best five count). Rules, scoring and the CPU live in engines/yahtzee.js.
// Online each phone plays its own turns: {h:held} on every change, {r:dice} with a roll's numbers, {c:box} when it scores.
const {createTable}=require("src/engines/table/tableGame.js");
const D=require("src/engines/table/dice3d.js");
const Y=require("src/engines/yahtzee.js");
const {vibrate}=require("src/audio.js");
const {cpuBlunder}=require("src/engines/cpuKit.js");

const SHORT=['Ones','Twos','Threes','Fours','Fives','Sixes','3 of a kind','4 of a kind','Full house','Sm. straight','Lg. straight','YAHTZEE','Chance'];
const WORTH=['','','','','','','add all','add all','25','30','40','50','add all'];
const LINES={hello:['I’ll be keeping score. I have a clipboard.','I’ve prepared a score sheet. It’s laminated.'],good:['That’s a good number.','The spreadsheet supports this.','I’ve written it down in pen.'],zero:['A zero. I’ll write it small.','Some people find zeros freeing.','That’s okay. It’s legal.'],yahtzee:['I didn’t plan for this.','That was not in the budget.'],turn:['Your move. No pressure. Some pressure.','Take your time. I have nowhere to be.'],end:['I’ve added it up twice.','The numbers are final.']};
const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};

async function playYahtzee(s){
 const N=s.game.diceCount===6?6:5,six=N===6,cards=[Array(13).fill(null),Array(13).fill(null)],bonus=[0,0],best=[null,null];
 let turn=0,p=0,rolls=0,sel=null,phase='roll',shaking=0,shakeT=0,throwing=null,wrote=null,confetti=0;
 const dice=Array.from({length:N},(_,i)=>({v:i%6+1,held:false,in:'cup',x:0,y:.5,z:0,...D.still(i%6+1),i}));
 const total=q=>Y.yahtzeeTotal(cards[q])+bonus[q],vals=()=>dice.map(d=>d.v),upper=q=>cards[q].slice(0,6).reduce((a,b)=>a+(b||0),0);
 const theme={title:six?'Cheater’s Table':'The Yahtzee Gala',source:'Yahtzee',felt:'#4a1c63',trim:'#e8bf5a',back:'#3a1450'};
 const G=createTable(s,{theme,tune:'rag',lines:LINES,host:'nathan',bg:'#1c0a28',spec:{key:six?'yahtzee-six':'yahtzee',title:six?'CHEATER’S YAHTZEE':'YAHTZEE',sub:six?'Six dice · your best five count':'Five dice · three rolls · thirteen boxes',dealerRole:'KEEPS SCORE',peopleTitle:'AT THE TABLE',tag:()=>'',
  goal:'Fill all 13 boxes on your score sheet. The higher total wins.',
  steps:[['ROLL','Hold the cup to rattle it, let go to throw. Three rolls a turn.'],['KEEP','Tap the dice you like. They wait on the rail while you roll the rest again.'],['WRITE IT DOWN','Pick one box on your column. Each box counts once, so sometimes you must take a zero.']],
  rules:[['THE TOP HALF',['Ones to Sixes: add up the dice of that number.',['63 or more up there','+35 bonus']]],['THE BOTTOM HALF',[['3 or 4 of a kind, Chance','all dice added'],['Full house (3 + 2)','25'],['Small straight (4 in a row)','30'],['Large straight (5 in a row)','40'],['YAHTZEE (all five the same)','50']]],['ANOTHER YAHTZEE?',['If your Yahtzee box has 50, every extra one is +100. It is also a joker: use its own top box if it’s open, else any bottom box at full value.']],...(six?[['SIX DICE',['Keep at most five and roll the rest. The best five of your six dice count.']]]:[])],
  rulesLabel:'RULES & SCORES',seatLabel:'LET’S ROLL',endTitle:()=>'FINAL SCORES',endPhase:'THE SHEETS ARE FULL',lead:()=>total(0)===total(1)?-1:total(0)>total(1)?0:1,
  endRow:q=>({line:`Top half ${upper(q)}${upper(q)>=63?' + 35 bonus':''}${bonus[q]?` · Yahtzee bonus ${bonus[q]}`:''}`,right:String(total(q)),good:total(q)>=total(1-q),note:best[q]?`Best box: ${SHORT[best[q].c]} for ${best[q].v}`:''}),endNote:()=>'Nathan has filed the paperwork.',
  coach:[{title:'THE CUP',text:'Press and hold ROLL to rattle the cup. Let go to throw the dice.',rect:()=>L.rollBtn,done:()=>rolls>0||turn>1,when:()=>st.ui&&!rolls},
   {title:'KEEP SOME',text:'Tap dice you want to keep. They slide onto the gold rail; the rest go back in the cup.',rect:()=>L.trayRect,done:()=>dice.some(d=>d.held)||turn>1||rolls>=3,when:()=>st.ui&&rolls>0&&!throwing},
   {title:'WRITE IT DOWN',text:'Green numbers show what each box is worth now. Tap one, then tap WRITE.',rect:()=>L.sheet,done:()=>turn>0,when:()=>st.ui&&rolls>0&&!throwing}]}});
 const {x,st}=G;let L={},cam=null;const mine=()=>st.ui?.mode==='turn'&&!throwing;

 G.layout=(W,H)=>{const A=G.split(W,H,{panelH:Math.max(300,Math.min(400,H*.425)),panelW:Math.max(360,Math.min(470,W*.44))}),{TW,B,wide,top}=A,py=wide?top-2:top+2,phH=wide?46:50,act=wide?48:54,rail=Math.min(62,B*.13),tt=py+phH+8,tb=B-act-rail-8;
  const unit=Math.min((TW-46)/8.4,(tb-tt)/4.6,64),mid=(tt+tb)/2;cam=D.camera({cx:TW/2,cy:mid+unit*.1,unit,pitch:1.06,dist:20});const hx=(TW/2-26)/unit*.93,f=Y0=>cam.floor(TW/2,Y0)[1],hz=Math.min(-f(tt+unit*.75),f(tb-unit*.25));
  const o={...A,py,phH,act,rail,tt,tb,unit,hx:Math.max(3,hx),hz:Math.max(1.6,hz),trayRect:{x:14,y:tt,w:TW-28,h:tb-tt},railY:tb+rail*.52,actY:B-act-2};
  o.sheet={x:A.panel.x+8,y:wide?top+2:A.panel.y+2,w:A.panel.w-16,h:wide?H-top-8:A.panel.h-8};return L=o;};
 G.onLayout=()=>{layer=null;for(const d of dice){if(d.in==='rail')Object.assign(d,railPos(slotOf(d)));else if(d.in==='tray'){d.x=Math.max(-L.hx+.6,Math.min(L.hx-.6,d.x));d.z=Math.max(-L.hz+.6,Math.min(L.hz-.6,d.z));}}};
 const railX=i=>L.TW/2+28+(i-(N-1)/2)*Math.min(L.unit*1.12,(L.TW-110)/N),railPos=i=>{const [X,Z]=cam.floor(railX(i),L.railY+L.unit*.18);return {x:X,y:.5,z:Z};};
 const slotOf=d=>dice.filter(o=>o.held&&(o.k??0)<=(d.k??0)&&o!==d).length;
 // ---- the room: velvet tray in a gold frame, soft gala lights
 let layer=null;function room(){if(layer)return layer;const {W,H,TW,B,tt,tb,rail,railY,unit}=L,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');let gr=g.createRadialGradient(TW/2,tt,20,TW/2,B*.5,Math.max(TW,H)*.9);gr.addColorStop(0,'#5c2380');gr.addColorStop(.5,'#2c1040');gr.addColorStop(1,'#120618');g.fillStyle=gr;g.fillRect(0,0,W,H);
  let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;for(let i=0;i<60;i++){const X=rnd()*W,Y0=rnd()*H,r=2+rnd()*12,q=g.createRadialGradient(X,Y0,0,X,Y0,r);q.addColorStop(0,'rgba(255,214,120,.22)');q.addColorStop(1,'rgba(255,214,120,0)');g.fillStyle=q;g.beginPath();g.arc(X,Y0,r,0,7);g.fill();}
  // curtains of light down the sides
  for(let i=0;i<7;i++){g.fillStyle=`rgba(${i%2?120:70},30,${i%2?150:100},.18)`;g.beginPath();g.moveTo(TW*i/7,0);g.quadraticCurveTo(TW*(i+.5)/7,tt*.8,TW*(i+1)/7,0);g.fill();}
  const R=(m,r)=>{G.V.rr(g,14-m,tt-m,TW-28+m*2,tb-tt+m*2,r+m);};
  g.save();g.shadowColor='#000';g.shadowBlur=22;g.shadowOffsetY=8;R(9,20);gr=g.createLinearGradient(0,tt-9,0,tb+9);gr.addColorStop(0,'#ffe9a4');gr.addColorStop(.25,'#c98f2a');gr.addColorStop(.6,'#8a5a14');gr.addColorStop(1,'#f0c864');g.fillStyle=gr;g.fill();g.restore();
  R(3,20);g.fillStyle='#3a1f06';g.fill();R(0,18);gr=g.createRadialGradient(TW/2,tt+(tb-tt)*.4,10,TW/2,(tt+tb)/2,TW*.7);gr.addColorStop(0,'#7c34a6');gr.addColorStop(.7,'#561f78');gr.addColorStop(1,'#35104d');g.fillStyle=gr;g.fill();g.save();R(0,18);g.clip();
  g.globalAlpha=.07;for(let i=0;i<2600;i++){g.fillStyle=i%2?'#fff':'#000';g.fillRect(14+rnd()*(TW-28),tt+rnd()*(tb-tt),1.4,1.4);}g.globalAlpha=1;g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=16;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=6;R(3,20);g.stroke();g.shadowBlur=0;
  g.globalAlpha=.16;G.V.suit(g,'s',TW/2,(tt+tb)/2,Math.min(60,(tb-tt)*.24));g.globalAlpha=1;g.restore();
  // the rail for kept dice
  const rx=railX(0)-unit*.62,rw=railX(N-1)-railX(0)+unit*1.24;g.save();g.shadowColor='#000';g.shadowBlur=10;g.shadowOffsetY=4;G.V.rr(g,rx,railY-rail*.44,rw,rail*.92,12);gr=g.createLinearGradient(0,railY-rail*.44,0,railY+rail*.48);gr.addColorStop(0,'#f6d27a');gr.addColorStop(.5,'#a8741e');gr.addColorStop(1,'#6b440c');g.fillStyle=gr;g.fill();g.restore();G.V.rr(g,rx+4,railY-rail*.44+4,rw-8,rail*.92-8,9);g.fillStyle='#2c1040';g.fill();
  for(let i=0;i<N;i++){g.strokeStyle='rgba(255,226,150,.28)';g.lineWidth=1.5;g.setLineDash([4,4]);G.V.rr(g,railX(i)-unit*.46,railY-rail*.34,unit*.92,rail*.7,8);g.stroke();}g.setLineDash([]);
  layer=c;return c;}
 function cup(X,Yy,w,ang,inside){const h=w*1.15;x.save();x.translate(X,Yy);x.rotate(ang);x.fillStyle='#240a08';x.beginPath();x.ellipse(0,-h*.5,w*.5,w*.17,0,0,7);x.fill();for(let i=0;i<inside;i++){const a=i*2.4+G.T*(shaking?17:0);x.save();x.translate(Math.cos(a)*w*.22,-h*.5+Math.sin(a*1.7)*w*.05-(shaking?Math.abs(Math.sin(G.T*24+i))*w*.12:0));x.rotate(a);x.fillStyle='#f6ead0';G.V.rr(x,-w*.13,-w*.13,w*.26,w*.26,w*.05);x.fill();x.fillStyle='#1b1414';x.beginPath();x.arc(0,0,w*.03,0,7);x.arc(w*.06,w*.06,w*.03,0,7);x.arc(-w*.06,-w*.06,w*.03,0,7);x.fill();x.restore();}
  const g=x.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#6b0f18');g.addColorStop(.35,'#d8323a');g.addColorStop(1,'#4a0810');x.fillStyle=g;x.beginPath();x.moveTo(-w*.5,-h*.5);x.ellipse(0,-h*.5,w*.5,w*.17,0,Math.PI,0,true);x.lineTo(w*.4,h*.42);x.quadraticCurveTo(0,h*.6,-w*.4,h*.42);x.closePath();x.fill();
  x.strokeStyle='#e8bf5a';x.lineWidth=w*.05;x.beginPath();x.ellipse(0,-h*.5,w*.5,w*.17,0,0,Math.PI);x.stroke();x.beginPath();x.ellipse(0,h*.3,w*.42,w*.13,0,.1,Math.PI-.1);x.stroke();x.fillStyle='#ffe9b0';x.font=`400 ${w*.26}px ${G.FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(six?'6':'5',0,h*.03);x.restore();}
 const miniDie=(v,X,Yy,z,col='#8c1b26')=>{x.save();G.V.rr(x,X-z/2,Yy-z/2,z,z,z*.2);x.fillStyle='#fff';x.fill();x.strokeStyle=col;x.lineWidth=1.3;x.stroke();x.fillStyle=col;for(const k of PIP[v]){x.beginPath();x.arc(X+(k%3-1)*z*.27,Yy+(Math.floor(k/3)-1)*z*.27,z*.1,0,7);x.fill();}x.restore();};
 function drawSheet(){const S=L.sheet,act=st.active??p,can=mine()&&rolls>0,legal=rolls&&!throwing&&phase!=='wrote'?Y.boxesFor(cards[act],vals()):[],hd=Math.min(24,S.h*.075),tot=Math.min(40,S.h*.12),rh=(S.h-hd-tot-4)/8,half=(S.w-8)/2,cw=Math.min(54,half*.25),fz=Math.min(rh*.5,half*.078);
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=14;G.V.rr(x,S.x,S.y,S.w,S.h,10);x.fillStyle='#fbf5e4';x.fill();x.restore();
  for(const [col,rows] of [[0,[0,1,2,3,4,5,'b','u']],[1,[6,7,8,9,10,11,12,'y']]]){const X=S.x+4+col*half,w=half-2;x.fillStyle='#8c1b26';x.fillRect(X,S.y+4,w,hd-4);G.fit(col?'BOTTOM HALF':'TOP HALF',X+6,S.y+4+(hd-4)/2+1,hd*.55,w-cw*2-8,'#fff','left');
   for(const q of [0,1]){const cx=X+w-cw*(2-q)+cw/2,hc=G.V.head(s.players[q].character,'normal');if(hc)x.drawImage(hc,cx-hd*.55,S.y+2,hd*1.1,hd*1.1);}
   rows.forEach((r,i)=>{const y=S.y+hd+2+i*rh,sum=typeof r==='string';x.fillStyle=sum?'#efe0bd':i%2?'#fbf5e4':'#f5ecd4';x.fillRect(X,y,w,rh);x.strokeStyle='rgba(140,27,38,.28)';x.lineWidth=1;x.strokeRect(X+.5,y+.5,w-1,rh-1);const nameW=w-cw*2;
    if(sum){const txt=r==='b'?'63+ = 35 bonus':r==='u'?'Top total':'Extra Yahtzees';G.fit(txt,X+6,y+rh/2,fz*.92,nameW-10,'#6b3c12','left',G.BODY,900);}
    else if(r<6){miniDie(r+1,X+4+rh*.36,y+rh/2,Math.min(rh*.62,20));G.fit(SHORT[r],X+8+rh*.8,y+rh/2,fz,nameW-rh*.8-10,'#2a1410','left',G.BODY,900);}
    else{G.fit(SHORT[r],X+6,y+rh*(rh>27?.38:.5),fz,nameW-10,r===11?'#8c1b26':'#2a1410','left',G.BODY,900);if(rh>27)G.fit(WORTH[r],X+6,y+rh*.74,fz*.72,nameW-10,'rgba(42,20,16,.6)','left',G.BODY,800);}
    for(const q of [0,1]){const bx=X+w-cw*(2-q),v=sum?null:cards[q][r];x.fillStyle=q===act?'rgba(255,200,60,.22)':'rgba(90,150,255,0)';x.fillRect(bx,y,cw,rh);x.strokeStyle='rgba(140,27,38,.35)';x.strokeRect(bx+.5,y+.5,cw-1,rh-1);const cx=bx+cw/2,cy=y+rh/2+1,z=Math.min(rh*.62,cw*.5);
     if(sum){const u=upper(q),t=r==='b'?(u>=63?'35':cards[q].slice(0,6).every(a=>a!==null)?'0':`${u}/63`):r==='u'?String(u+(u>=63?35:0)):bonus[q]?'+'+bonus[q]:'';G.fit(t,cx,cy,r==='b'&&u<63?z*.62:z*.8,cw-6,r==='b'&&u>=63?'#1c7a35':'#6b3c12','center',G.BODY,900);continue;}
     if(v!==null){const w0=wrote&&wrote.q===q&&wrote.c===r?Math.min(1,(G.T-wrote.t)*2.2):1;if(w0<1){x.fillStyle=`rgba(90,220,120,${.5*(1-w0)})`;x.fillRect(bx,y,cw,rh);}G.text(String(v),cx,cy,z*(1+(1-w0)*1.1),v?'#1a2c6b':'#b4554c');}
     else if(q===act&&legal.includes(r)){const val=Y.boxValue(cards[q],vals(),r).score,on=sel===r;if(on){x.fillStyle='#1f8a3e';x.fillRect(bx+1,y+1,cw-2,rh-2);}G.text(String(val),cx,cy,z*(on?1:.86),on?'#fff':val?'#1f8a3e':'rgba(60,40,30,.32)');if(can)G.hit('box'+r,X,y,w,rh);}}});}
  const ty=S.y+S.h-tot;x.fillStyle='#8c1b26';G.V.rr(x,S.x+4,ty,S.w-8,tot-4,7);x.fill();for(const q of [0,1]){const w=(S.w-8)/2,X=S.x+4+q*w,hc=G.V.head(s.players[q].character,G.moodOf(q)),z=tot*1.02;if(hc)x.drawImage(hc,X+4,ty-tot*.08,z,z);G.fit(G.NAMES[q],X+z+8,ty+(tot-4)/2+1,tot*.4,w-z-tot*1.7,G.PCOL[q],'left');G.text(String(total(q)),X+w-(q||wide()?10:26),ty+(tot-4)/2+1,tot*.62,'#fff','right');}}
 G.render=()=>{const {W,H,TW,B,wide,py,phH,actY,act,unit}=L;x.drawImage(room(),0,0);if(!wide)G.front.drawPhase(0,py,W,phH);else G.front.drawPhase(0,py,TW,phH);
  // Nathan watches over the far edge of the tray
  const nz=Math.min(58,L.rail*1.02),nx=10+nz*.5,ny=L.railY;G.headAt('nathan',st.hmoodT>G.T?st.hmood:'normal',nx,ny,nz,Math.sin(G.T*1.4)*1.2);
  const shown=dice.filter(d=>d.in!=='cup'),legal=mine()&&rolls>0&&rolls<3;for(const d of shown){const w=d.held?.8:1;d.size=(d.size||1)+(w-(d.size||1))*.25;d.look=d.held?{glow:'#ffd23f'}:{};}
  D.drawDice(x,cam,shown,{skin:'ivory'});if(legal)for(const d of shown){const [X,Yy,k]=cam.proj(d.x,d.y,d.z);G.hit('die'+d.i,X-k*.62,Yy-k*.62,k*1.24,k*1.24);}
  // the cup: resting by the tray's corner while there is something to throw
  const n=dice.filter(d=>d.in==='cup').length,cw=Math.min(unit*1.75,84);if(phase==='roll'&&!throwing&&(rolls<3)||shaking||throwing&&throwing.t<.35){const k=throwing?throwing.t/.35:0,a=shaking?Math.sin(G.T*38)*.22:0,X=TW*.5+Math.min(TW*.33,L.hx*unit*.75),Yy=L.tb-cw*.42-(shaking?Math.abs(Math.sin(G.T*19))*14:0);if(!rolls||shaking||throwing)cup(X-k*unit,Yy-k*unit*1.2,cw,a-k*1.9,throwing?0:Math.max(1,n));}
  if(!rolls&&!throwing&&!shaking&&phase==='roll')G.stroke(mine()?'HOLD TO RATTLE':'',TW*.42,L.tb-cw*.5,Math.min(20,TW*.05),'rgba(255,233,168,.9)');
  if(rolls&&!throwing&&legal&&!dice.some(d=>d.held)&&turn<2)G.small('TAP DICE TO KEEP THEM',TW/2,L.railY,12,'rgba(255,233,168,.85)');
  // actions: ROLL and WRITE
  const m=12,bw=TW-m*2;if(mine()){const canRoll=rolls<3&&!(dice.every(d=>d.held)),two=rolls>0,w1=two?(bw-8)*.5:bw,w2=bw-8-w1;const v=sel!=null?Y.boxValue(cards[p],vals(),sel):null;
   if(rolls<3||!two)G.btn({id:'roll',X:m,Y:actY,w:w1,h:act-6,label:shaking?'LET GO!':rolls?'ROLL AGAIN':'ROLL',sub:`${3-rolls} ${rolls===2?'roll':'rolls'} left`,tone:'red',on:canRoll});L.rollBtn={x:m,y:actY,w:w1,h:act-6};
   if(two){const full=rolls>=3,X=full?m:m+w1+8,w=full?bw:w2;G.btn({id:'write',X,Y:actY,w,h:act-6,label:sel!=null?`WRITE ${v.score+v.bonus}`:'PICK A BOX',sub:sel!=null?`in ${SHORT[sel]}${v.bonus?' (+100 bonus)':''}`:'on your score sheet',tone:sel!=null?'green':'dark',on:sel!=null});}}
  else if(st.active!=null&&!G.local(st.active))G.small(G.net?`${G.NAMES[st.active]} IS ROLLING ON THEIR PHONE`:`${G.NAMES[st.active]} IS THINKING…`,TW/2,actY+act*.4,13,'#ffe9a8');
  drawSheet();G.drawFx();G.speech(nx+nz*.2,ny-nz*.42,Math.max(12,Math.min(14,TW*.034)),Math.min(210,TW*.55),1);G.bannerDraw(TW/2,(L.tt+L.tb)/2,TW);G.front.topBar(six?'CHEATER’S YAHTZEE':'YAHTZEE',`TURN ${Math.min(13,Math.floor(turn/2)+1)} OF 13`);};
 // ---- playing
 const wide=()=>L.wide;
 const step=dt=>{for(const d of dice)if(d.tw){d.tw.t+=dt;const k=Math.min(1,d.tw.t/d.tw.secs),e=G.V.ease(k),a=d.tw.a,b=d.tw.b;d.x=a.x+(b.x-a.x)*e;d.z=a.z+(b.z-a.z)*e;d.y=.5+Math.sin(k*Math.PI)*d.tw.hop;d.q=D.qslerp(a.q,b.q,e);if(k>=1){const f=d.tw.done;d.tw=null;f?.();}}
  if(shaking){shakeT+=dt;if((shakeT*16|0)!==((shakeT-dt)*16|0)){G.snd.clack(.5+Math.random()*.3);vibrate(8);}}
  if(throwing){const T=throwing;T.t+=dt*T.speed*(st.fast?12:1);const t=Math.max(0,T.t-.12);for(const h of T.th.hits)if(!h.done&&h.t<=t){h.done=true;G.snd.clack(.25+h.v*.8);}T.dice.forEach((d,i)=>{const q=D.poseAt(T.th,i,t);Object.assign(d,{x:q.x,y:q.y,z:q.z,q:q.q,labels:q.labels,in:t>0?'tray':'cup'});});if(t>=T.th.secs){T.dice.forEach(d=>{d.y=.5;d.q=D.flat(d.q,Math.atan2(D.qrot(d.q,[0,0,1])[0],D.qrot(d.q,[0,0,1])[2]));});throwing=null;T.res();}}};
 s.frame(step);
 const send=(d,b,secs=.28,hop=.9,done=null)=>{d.tw={t:0,secs:secs*(st.fast?.1:1),a:{x:d.x,z:d.z,q:d.q},b,hop,done};};
 let kOrder=0;
 function hold(i,on=!dice[i].held){const d=dice[i];if(d.in==='cup'||on===d.held)return false;if(on&&dice.filter(o=>o.held).length>=5)return false;d.held=on;if(on){d.k=++kOrder;d.home={x:d.x,z:d.z};d.in='rail';}else{d.in='tray';const free=spot(d);send(d,{...free,q:D.flat(d.q,.3)});}
  for(const o of dice)if(o.held)send(o,{...railPos(slotOf(o)),q:D.flat(o.q,0)},.24,o===d?1:.1);G.snd.clack(.6);vibrate(10);return true;}
 const spot=d=>{const busy=dice.filter(o=>o!==d&&!o.held&&o.in==='tray'),ok=q=>busy.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>1.35);if(d.home&&ok(d.home))return d.home;for(let k=0;k<60;k++){const q={x:(k%9-4)/4*(L.hx-.8),z:((k*5%7)-3)/3*(L.hz-.8)};if(ok(q))return q;}return {x:0,z:0};};
 async function roll(values){const loose=dice.filter(d=>!d.held);loose.forEach(d=>{d.v=values[d.i];d.in='cup';d.tw=null;});rolls++;sel=null;const same=dice.filter(d=>d.held).map(d=>d.v),drama=same.length>=4&&new Set(same).size===1&&loose.length<=2;G.front.phase(drama?'FOR THE YAHTZEE…':'THE DICE ARE ROLLING',`Roll ${rolls} of 3`,{p});
  const th=D.throwDice({values:loose.map(d=>d.v),seed:`${s.seed}:${turn}:${rolls}`,hx:L.hx,hz:L.hz,from:{x:L.hx*.72,z:L.hz*.8},power:.92});G.snd.slide();await new Promise(res=>{throwing={t:0,th,dice:loose,res,speed:drama?.62:1.12};});if(!s.alive)throw G.STOP;
  const f=Y.isYahtzee(vals());if(f)await yahtzee();}
 async function yahtzee(){G.banner('YAHTZEE!','#ffd23f',2.6,cards[p][11]===50?'+100 BONUS':'');G.snd.win(true);G.snd.crowd(1);G.mood(p,'win',4);G.hmood('win',3);G.sayD('yahtzee',3);vibrate([60,40,60,40,120]);confetti=1;dice.forEach((d,i)=>{if(d.in!=='cup')send(d,{x:d.x,z:d.z,q:D.flat(D.qmul(D.qaxis([0,1,0],2),d.q),d.held?0:1)},.7+i*.08,2.2);});
  const cols=['#ffd23f','#ff6a9a','#7ab8ff','#7dff9a','#fff'];for(let i=0;i<90;i++){const X=Math.random()*L.TW,v=.5+Math.random()*.7,c=cols[i%5],r=4+Math.random()*5,sp=Math.random()*9;G.addFx(2.4+Math.random(),k=>{x.translate(X+Math.sin(k*8+sp)*22,-20+k*L.H*v*1.3);x.rotate(k*sp*2);x.fillStyle=c;x.fillRect(-r/2,-r/3,r,r*.66);},Math.random()*.5);}await G.W8(1900);}
 async function write(c){const v=Y.boxValue(cards[p],vals(),c);cards[p][c]=v.score;bonus[p]+=v.bonus;const had=upper(p)-(c<6?v.score:0);wrote={q:p,c,t:G.T};phase='wrote';sel=null;if(!best[p]||v.score>best[p].v)best[p]={c,v:v.score};G.snd[v.score?'win':'lose']();G.mood(p,v.score?'win':'sad',2);s.react?.(p,v.score?'happy':'sad');s.setScores([total(0),total(1)]);
  const spare=six&&v.score?` · spare die ${vals()[Y.bestYahtzeeHand(vals(),c).omit]} left out`:'';G.front.phase(`${v.score+v.bonus} IN ${SHORT[c].toUpperCase()}`,`${G.names[p]} has ${total(p)} now${spare}`,{p});if(c<6&&had<63&&upper(p)>=63)G.banner('+35 BONUS!','#7dff9a',1.8,'63 IN THE TOP HALF');G.sayD(v.score?'good':'zero',2.2);await G.W8(c<6&&had<63&&upper(p)>=63?1700:1000);
  for(const d of dice){d.held=false;const [X,Z]=cam.floor(L.TW*.5+Math.min(L.TW*.33,L.hx*L.unit*.75),L.tb-20);send(d,{x:X,z:Z,q:d.q},.3,1.2,()=>{d.in='cup';});}await G.W8(330);dice.forEach(d=>{d.in='cup';d.tw=null;});}
 const newVals=()=>dice.map(d=>d.held?d.v:1+Math.floor(s.random()*6));
 let down=null;
 const startShake=()=>{if(!mine()||rolls>=3||dice.every(d=>d.held)||shaking)return;shaking=1;shakeT=0;dice.forEach(d=>{if(!d.held){d.in='cup';d.tw=null;}});};
 const letGo=()=>{if(!shaking)return;const u=st.ui,fire=()=>{if(!s.alive)return;shaking=0;if(st.ui===u&&u)u.res({r:newVals()});};if(shakeT<.3)s.wait(300-shakeT*1000).then(fire);else fire();};
 G.act=(id,q,ev)=>{if(!mine())return;if(id==='roll'){if(ev){down=ev.pointerId;startShake();}else{startShake();letGo();}return;}if(shaking)return;
  if(id.startsWith('die')&&rolls<3){const i=+id.slice(3);if(hold(i))G.net?.send({h:dice.map(d=>d.held)});else if(dice.filter(o=>o.held).length>=5)G.front.phase('FIVE IS THE LIMIT','One die has to roll again.',{p});}
  else if(id.startsWith('box')){const c=+id.slice(3);if(sel===c)st.ui.res({c});else sel=c;}else if(id==='write'&&sel!=null)st.ui.res({c:sel});};
 for(const t of ['pointerup','pointercancel'])s.on(window,t,ev=>{if(down!==null&&ev.pointerId===down){down=null;letGo();}});s.resetOnPause?.(()=>{down=null;letGo();});
 G.key=(k,u)=>u?.mode!=='turn'?null:k===' '||k==='r'?'roll':k==='enter'&&sel!=null?'write':/^[1-6]$/.test(k)&&rolls&&rolls<3&&+k<=N?'die'+(+k-1):null;
 function cpuStep(){if(!rolls)return {r:newVals()};const boxes=Y.cpuYahtzeeBoxes(cards[p],vals()),b=boxes[0],sk=G.cpuSkill();
  const done=rolls>=3||b.v>=10||[8,9,10,11].includes(b.c)&&b.v>=(sk>.8?6:2)||Y.isYahtzee(vals());
  if(!done){const keep=Y.cpuYahtzeeKeep(cards[p],vals());if(keep.size<N){if(dice.some((d,i)=>d.held!==keep.has(i)))return {h:dice.map((_,i)=>keep.has(i))};return {r:newVals()};}}
  const pick=cpuBlunder(s)&&boxes.length>1?boxes[Math.floor(Math.random()*Math.min(3,boxes.length))]:b;return {c:pick.c};}
 // the test bot plays like the CPU; its holds go out the same way a finger's do
 G.bot=()=>{if(throwing||shaking)return null;const m=cpuStep();if(m.h){m.h.forEach((v,i)=>hold(i,v));G.net?.send({h:m.h});return true;}return m;};
 G.debug({cards,dice,bonus,diceCount:N,get rolls(){return rolls;},get turn(){return turn;},get player(){return p;},get rolling(){return !!throwing;},get sel(){return sel;},total,hold});
 s.howTo='Three rolls a turn. Tap dice to keep them, then write the score in one empty box.';

 await G.run(async()=>{G.sayD('hello',3);
  for(turn=0;turn<26;turn++){p=turn%2;st.active=p;st.nearP=p;rolls=0;phase='roll';sel=null;if(turn>1&&Math.random()<.2)G.sayD('turn');
   while(phase==='roll'){const me=G.local(p),who=me&&!G.shared()?'YOUR TURN':`${G.NAMES[p]}’S TURN`,joker=rolls&&Y.isYahtzee(vals())&&cards[p][11]!==null;
    G.front.phase(who,!rolls?'Three rolls. Hold the cup to rattle it, let go to throw.':joker?'A joker! Lit boxes can take it at full value.':rolls<3?'Tap dice to keep them and roll again, or pick a box.':'No rolls left. Pick a box on your sheet.',{p});
    const m=await G.ask(p,'turn',{think:G.cpu&&rolls?850:650,cpu:cpuStep},{none:1});if(m.none)return;
    if(Array.isArray(m.h)&&m.h.length===N){m.h.forEach((v,i)=>hold(i,!!v));await G.W8(260);}
    else if(Array.isArray(m.r)&&m.r.length===N&&m.r.every(v=>Number.isInteger(v)&&v>=1&&v<=6)){if(!G.local(p)){shaking=1;shakeT=0;dice.forEach(d=>{if(!d.held)d.in='cup';});await G.W8(420);shaking=0;}await roll(m.r);}
    else if(Number.isInteger(m.c)&&cards[p][m.c]===null&&rolls)await write(m.c);}}
  const t=[total(0),total(1)],w=t[0]===t[1]?-1:t[0]>t[1]?0:1;G.sayD('end',4);if(w>=0){G.mood(w,'win',9);G.banner(`${G.NAMES[w]} WINS!`,G.PCOL[w],2.2,`${Math.max(...t)} TO ${Math.min(...t)}`);G.snd.win(true);}await G.W8(2000);
  await G.end(t,`${six?'Cheater’s Yahtzee: best five of six':'Yahtzee: five dice'} · all thirteen boxes filled.`);});
}
Object.assign(exports,{playYahtzee});
