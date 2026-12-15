// LITTLE BUFF BOYS drawing. Every figure is drawn in its template's own pixel space (src/data/buffSprites.js KINDS),
// so a drop-in picture and the drawn stand-in put the face circle in exactly the same place.
const BS=require("src/data/buffSprites.js");
const SKIN='#e8a878',SKIN_D='#b9764c',SUIT='#d9925e',SUIT_D='#a8653a',SUIT_L='#f7c49a';
const TRUNKS=['#d42a2f','#2459d8'],TRUNKS_D=['#8e1418','#173a8f'];
const FONT='"Arial Black",Impact,system-ui,sans-serif';
const mirrorPose=p=>{const o={},sw={L:"R",R:"L"};for(const [k,v] of Object.entries(p))o[k.replace(/[LR]$/,m=>sw[m])]=[512-v[0],v[1]];return o;};
// where a figure's canvas lands: scale so the feet line is h px above the feet
function place(kind,cx,feetY,h){const K=BS.KINDS[kind],sc=h/K.feet;return {K,sc,x:cx-K.w/2*sc,y:feetY-K.feet*sc};}
function faceSpot(kind,cx,feetY,h){const {K,sc,x,y}=place(kind,cx,feetY,h);if(!K.face)return null;return {x:x+K.face[0]*sc,y:y+K.face[1]*sc,d:K.face[2]*sc};}
function pic(g,name,kind,cx,feetY,h,flip){const im=BS.picture(name);if(!im)return false;const {K,sc,x,y}=place(kind,cx,feetY,h);
 g.save();if(flip){g.translate(cx,0);g.scale(-1,1);g.translate(-cx,0);}g.drawImage(im,x,y,K.w*sc,K.h*sc);g.restore();return true;}
// a limb: thick capsule from a to b, optional bulge (circle) along it
function limb(g,a,b,w,col,dark){g.lineCap='round';g.strokeStyle=dark;g.lineWidth=w+6;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
 g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
function bulge(g,a,b,f,r,col,dark,light){const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;g.fillStyle=dark;g.beginPath();g.arc(x,y,r+3,0,7);g.fill();
 const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,light);gr.addColorStop(.55,col);gr.addColorStop(1,dark);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();}

// ---------------------------------------------------------------- the little buff boy
// joints in the 512x768 boy space: sh/el/ha = shoulder/elbow/hand, hi/kn/ft = hip/knee/foot; L = left of the picture
const BOY={
 stand:{shL:[176,292],elL:[126,384],haL:[184,452],shR:[336,292],elR:[386,384],haR:[328,452],hiL:[214,500],knL:[206,622],ftL:[198,740],hiR:[298,500],knR:[306,622],ftR:[314,740]},
 biceps:{shL:[176,292],elL:[86,292],haL:[118,186],shR:[336,292],elR:[426,292],haR:[394,186],hiL:[210,500],knL:[192,622],ftL:[180,740],hiR:[302,500],knR:[320,622],ftR:[332,740]},
 crab:{shL:[172,300],elL:[142,404],haL:[236,436],shR:[340,300],elR:[370,404],haR:[276,436],hiL:[206,502],knL:[182,620],ftL:[170,740],hiR:[306,502],knR:[330,620],ftR:[342,740]},
 'side-left':{shL:[196,296],elL:[134,370],haL:[220,356],shR:[318,288],elR:[300,372],haR:[236,372],hiL:[226,500],knL:[178,600],ftL:[180,740],hiR:[290,500],knR:[300,622],ftR:[306,740]},
 pump:{shL:[176,294],elL:[150,396],haL:[240,410],shR:[336,294],elR:[362,396],haR:[272,410],hiL:[212,500],knL:[196,622],ftL:[186,740],hiR:[300,500],knR:[316,622],ftR:[326,740]},
 popped:{shL:[176,292],elL:[96,330],haL:[40,290],shR:[336,292],elR:[416,330],haR:[472,290],hiL:[210,500],knL:[188,622],ftL:[176,740],hiR:[302,500],knR:[324,622],ftR:[336,740]},
 win:{shL:[176,292],elL:[118,212],haL:[140,96],shR:[336,292],elR:[394,212],haR:[372,96],hiL:[212,500],knL:[198,622],ftL:[186,740],hiR:[300,500],knR:[314,622],ftR:[326,740]},
 sad:{shL:[184,306],elL:[170,404],haL:[178,486],shR:[328,306],elR:[342,404],haR:[334,486],hiL:[216,504],knL:[214,624],ftL:[208,740],hiR:[296,504],knR:[298,624],ftR:[304,740]},
 'run-1':{shL:[180,296],elL:[118,330],haL:[110,250],shR:[332,296],elR:[372,388],haR:[420,350],hiL:[216,500],knL:[156,580],ftL:[118,700],hiR:[296,500],knR:[330,620],ftR:[388,740]},
 'run-2':{shL:[180,296],elL:[146,388],haL:[96,352],shR:[332,296],elR:[392,330],haR:[402,250],hiL:[216,500],knL:[186,620],ftL:[126,740],hiR:[296,500],knR:[356,580],ftR:[392,700]}};
BOY['side-right']=mirrorPose(BOY['side-left']);
// o: {side 0|1, pump 0..1, t, face(g,x,y,d)}
function drawBoy(g,cx,feetY,h,pose,o={}){
 const side=o.side|0,name=`boy-p${side+1}-${pose}`;
 if(!pic(g,name,'boy',cx,feetY,h,false)){const {sc,x,y}=place('boy',cx,feetY,h);g.save();g.translate(x,y);g.scale(sc,sc);boyBody(g,BOY[pose]||BOY.stand,pose,side,o);g.restore();}
 const f=faceSpot('boy',cx,feetY,h);if(f&&o.face){const sh=pose==='pump'&&o.pump>.5?(Math.random()-.5)*f.d*.05*o.pump:0;o.face(g,f.x+sh,f.y,f.d*1.02,pose);}
}
function boyBody(g,J,pose,side,o){
 const k=1+.5*(o.pump||0),pop=pose==='popped';
 // shadow
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(256,744,150,18,0,0,7);g.fill();
 // legs (skinny kid legs in the suit) + sneakers
 for(const s of ['L','R']){limb(g,J['hi'+s],J['kn'+s],46,SUIT,SUIT_D);limb(g,J['kn'+s],J['ft'+s],36,SUIT,SUIT_D);
  bulge(g,J['hi'+s],J['kn'+s],.45,30*Math.min(k,1.25),SUIT,SUIT_D,SUIT_L);
  const f=J['ft'+s];g.fillStyle='#f4f4f4';g.strokeStyle='#333';g.lineWidth=5;g.beginPath();g.ellipse(f[0]+(s==='L'?-8:8),f[1]-6,34,16,0,0,7);g.fill();g.stroke();}
 // back arm first when turned
 const arm=s=>{const sh=J['sh'+s],el=J['el'+s],ha=J['ha'+s];limb(g,sh,el,50,SUIT,SUIT_D);limb(g,el,ha,40,SUIT,SUIT_D);
  bulge(g,sh,el,.55,40*k,SUIT,SUIT_D,SUIT_L);bulge(g,el,ha,.35,27*k,SUIT,SUIT_D,SUIT_L);
  g.fillStyle=SKIN;g.strokeStyle=SKIN_D;g.lineWidth=5;g.beginPath();g.arc(ha[0],ha[1],22,0,7);g.fill();g.stroke();};
 const backR=pose==='side-left',backL=pose==='side-right';
 if(backR)arm('R');if(backL)arm('L');
 // torso: barrel chest, tiny waist
 const sy=(J.shL[1]+J.shR[1])/2,sl=J.shL[0],sr=J.shR[0],hl=J.hiL[0],hr=J.hiR[0],hy=(J.hiL[1]+J.hiR[1])/2;
 g.fillStyle=SUIT;g.strokeStyle=SUIT_D;g.lineWidth=7;g.beginPath();g.moveTo(sl-18*k,sy-6);g.quadraticCurveTo(256,sy-36,sr+18*k,sy-6);
 g.quadraticCurveTo(sr+14*k,sy+90,hr+10,hy-40);g.lineTo(hr+6,hy);g.lineTo(hl-6,hy);g.lineTo(hl-10,hy-40);g.quadraticCurveTo(sl-14*k,sy+90,sl-18*k,sy-6);g.closePath();g.fill();g.stroke();
 // traps + delts
 bulge(g,[sl,sy],[sl,sy],0,40*k,SUIT,SUIT_D,SUIT_L);bulge(g,[sr,sy],[sr,sy],0,40*k,SUIT,SUIT_D,SUIT_L);
 // pecs
 for(const s of [-1,1]){const px=256+s*44*Math.min(k,1.3),py=sy+38;const gr=g.createRadialGradient(px-s*10,py-16,6,px,py,60*k);gr.addColorStop(0,SUIT_L);gr.addColorStop(.7,SUIT);gr.addColorStop(1,SUIT_D);
  g.fillStyle=gr;g.beginPath();g.ellipse(px,py,56*Math.min(k,1.35),38*Math.min(k,1.3),s*.12,0,7);g.fill();g.strokeStyle=SUIT_D;g.lineWidth=4;g.stroke();}
 // abs (six pack, drawn on)
 g.strokeStyle=SUIT_D;g.lineWidth=4;for(let r=0;r<3;r++)for(const s of [-1,1]){g.beginPath();g.ellipse(256+s*22,sy+102+r*36,18,15,0,0,7);g.stroke();}
 g.beginPath();g.moveTo(256,sy+80);g.lineTo(256,hy-20);g.stroke();
 // costume seam (it's a muscle suit) + neck
 g.setLineDash([8,7]);g.strokeStyle='rgba(90,40,10,.55)';g.lineWidth=3;g.beginPath();g.moveTo(sl-8,sy+40);g.quadraticCurveTo(sl-2,sy+130,hl-4,hy-10);g.moveTo(sr+8,sy+40);g.quadraticCurveTo(sr+2,sy+130,hr+4,hy-10);g.stroke();g.setLineDash([]);
 g.fillStyle=SKIN;g.fillRect(232,222,48,50);
 // trunks
 g.fillStyle=TRUNKS[side];g.strokeStyle=TRUNKS_D[side];g.lineWidth=6;g.beginPath();g.moveTo(hl-14,hy-26);g.lineTo(hr+14,hy-26);g.lineTo(hr+22,hy+44);g.lineTo(272,hy+52);g.lineTo(256,hy+30);g.lineTo(240,hy+52);g.lineTo(hl-22,hy+44);g.closePath();g.fill();g.stroke();
 g.fillStyle='#fff';g.font=`900 26px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(side?'2':'1',256,hy+2);
 if(!backL)arm('L');if(!backR)arm('R');
 // shine
 g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(214,sy+28,16,40,-.5,0,7);g.fill();
 if(pop){ // burst seams: torn flaps + stuffing
  g.fillStyle='#fff8ec';g.strokeStyle='#d8cdbb';g.lineWidth=3;const puff=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();};
  for(const [x,y,r] of [[sl-10,sy+30,30],[sl-30,sy+70,22],[sr+12,sy+40,32],[sr+30,sy+86,20],[256,sy+70,26],[226,sy+140,18],[290,sy+150,22],[J.elL[0],J.elL[1],24],[J.elR[0],J.elR[1],26]])puff(x,y,r);
  g.fillStyle=SUIT_D;for(const s of [-1,1]){g.beginPath();g.moveTo(256+s*70,sy+60);g.lineTo(256+s*110,sy+170);g.lineTo(256+s*80,sy+150);g.closePath();g.fill();}}
}

// ---------------------------------------------------------------- the boy in the goose suit (512x768, face at 256,250)
function drawGoose(g,cx,feetY,h,pose,o={}){
 const side=o.side|0,name=`goose-p${side+1}-${pose}`;
 if(!pic(g,name,'goose',cx,feetY,h,false)){const {sc,x,y}=place('goose',cx,feetY,h);g.save();g.translate(x,y);g.scale(sc,sc);gooseBody(g,pose,side,o.t||0);g.restore();}
 const f=faceSpot('goose',cx,feetY,h);if(f&&o.face)o.face(g,f.x,f.y,f.d,pose==='honk'?'win':pose==='trip'?'sad':'normal');
}
function gooseBody(g,pose,side,t){
 const tr=pose==='trip',honk=pose==='honk',st=pose==='step-2'?1:-1,tilt=tr?.28:0;
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(256,744,160,18,0,0,7);g.fill();
 // feet
 g.fillStyle='#f39a1d';g.strokeStyle='#a85f08';g.lineWidth=5;for(const s of [-1,1]){const fx=256+s*70+(s===st?26:-10),fy=738-(s===st?12:0);g.beginPath();g.moveTo(fx-40,fy);g.lineTo(fx+46,fy);g.lineTo(fx,fy-34);g.closePath();g.fill();g.stroke();
  g.strokeStyle='#e88a10';g.lineWidth=14;g.beginPath();g.moveTo(256+s*50,640);g.lineTo(fx,fy-24);g.stroke();g.strokeStyle='#a85f08';g.lineWidth=5;}
 g.save();g.translate(256,560);g.rotate(tilt);g.translate(-256,-560);
 // body
 const gr=g.createRadialGradient(220,470,30,256,520,230);gr.addColorStop(0,'#ffffff');gr.addColorStop(.75,'#ecebe6');gr.addColorStop(1,'#bdbab2');
 g.fillStyle=gr;g.strokeStyle='#8f8b82';g.lineWidth=6;g.beginPath();g.ellipse(256,520,176,170,0,0,7);g.fill();g.stroke();
 // tail feathers
 g.beginPath();g.moveTo(420,470);g.lineTo(478,430);g.lineTo(458,490);g.lineTo(488,500);g.lineTo(430,540);g.closePath();g.fill();g.stroke();
 // wings
 const wu=honk||tr?-40:Math.sin(t*9)*6;for(const s of [-1,1]){g.beginPath();g.ellipse(256+s*150,500+wu*(s<0?1:.7),56,110,s*(honk?.9:.25),0,7);g.fillStyle='#f4f3ee';g.fill();g.stroke();
  g.strokeStyle='#c9c5bb';g.lineWidth=3;for(let q=0;q<3;q++){g.beginPath();g.arc(256+s*150,520+q*24+wu,40-q*6,s<0?.3:2.2,s<0?1.2:3.1);g.stroke();}g.strokeStyle='#8f8b82';g.lineWidth=6;}
 // sash
 g.strokeStyle=TRUNKS[side];g.lineWidth=26;g.beginPath();g.moveTo(130,430);g.lineTo(390,640);g.stroke();
 // neck hood round the face
 g.fillStyle='#f6f5f0';g.strokeStyle='#8f8b82';g.lineWidth=6;g.beginPath();g.moveTo(186,420);g.quadraticCurveTo(170,300,180,220);g.quadraticCurveTo(256,120,332,220);g.quadraticCurveTo(342,300,326,420);g.closePath();g.fill();g.stroke();
 g.fillStyle='#2b2b2b';g.beginPath();g.arc(256,250,66,0,7);g.fill();
 // beak on the hood above the face
 const op=honk?26:4;g.fillStyle='#f39a1d';g.strokeStyle='#a85f08';g.lineWidth=5;g.beginPath();g.moveTo(232,150);g.quadraticCurveTo(300,130,350,150-op*.3);g.lineTo(238,170);g.closePath();g.fill();g.stroke();
 g.beginPath();g.moveTo(238,172);g.lineTo(344,168+op);g.quadraticCurveTo(290,186+op,236,184);g.closePath();g.fill();g.stroke();
 g.fillStyle='#111';g.beginPath();g.arc(226,140,9,0,7);g.arc(286,140,9,0,7);g.fill();
 g.restore();
}

// ---------------------------------------------------------------- the host (640x1024, his own face)
const HOST={
 'walk-1':{arm:[[220,330,170,450,200,560],[420,330,470,440,440,540]],leg:[[280,620,250,800,220,990],[360,620,380,800,420,985]],mouth:.3},
 'walk-2':{arm:[[220,330,180,450,150,540],[420,330,460,450,470,560]],leg:[[280,620,300,800,330,985],[360,620,350,800,350,990]],mouth:.3},
 sing:{arm:[[220,330,190,250,250,190],[420,330,520,300,600,220]],leg:[[280,620,260,800,240,995],[360,620,380,800,400,995]],mouth:1,mic:1,eyes:0},
 point:{arm:[[220,330,180,450,210,560],[420,330,520,330,620,300]],leg:[[280,620,260,800,240,995],[360,620,380,800,400,995]],mouth:.8},
 chug:{arm:[[220,330,210,230,270,130],[420,330,420,230,370,130]],leg:[[280,620,260,800,240,995],[360,620,380,800,400,995]],mouth:.6,chug:1,eyes:0},
 yell:{arm:[[220,330,140,220,120,90],[420,330,500,220,520,90]],leg:[[280,620,240,800,210,995],[360,620,400,800,430,995]],mouth:1},
 wipe:{arm:[[220,330,170,450,200,560],[420,330,400,220,300,140]],leg:[[280,620,260,800,240,995],[360,620,380,800,400,995]],mouth:.2,eyes:0}};
function drawHost(g,cx,feetY,h,pose,o={}){
 if(pic(g,'host-'+pose,'host',cx,feetY,h,o.flip))return;
 const {sc,x,y}=place('host',cx,feetY,h);g.save();g.translate(x,y);g.scale(sc,sc);if(o.flip){g.translate(640,0);g.scale(-1,1);}
 const P=HOST[pose]||HOST.sing,t=o.t||0,wet=o.sweat||0;
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(320,1000,170,20,0,0,7);g.fill();
 // legs: shiny track pants + white sneakers
 for(const L of P.leg){limb(g,[L[0],L[1]],[L[2],L[3]],64,'#262a3a','#10121a');limb(g,[L[2],L[3]],[L[4],L[5]],54,'#262a3a','#10121a');
  g.fillStyle='#f2f2f2';g.strokeStyle='#444';g.lineWidth=5;g.beginPath();g.ellipse(L[4]+14,L[5]-6,44,18,0,0,7);g.fill();g.stroke();}
 g.strokeStyle='#e8e8f0';g.lineWidth=5;for(const L of P.leg){g.beginPath();g.moveTo(L[0]-26,L[1]);g.lineTo(L[2]-22,L[3]);g.lineTo(L[4]-20,L[5]-20);g.stroke();}
 // torso: too-tight sleeveless shirt, soaked
 g.fillStyle='#7a1e3b';g.strokeStyle='#3d0d1d';g.lineWidth=7;g.beginPath();g.moveTo(206,316);g.quadraticCurveTo(320,286,434,316);g.lineTo(410,630);g.lineTo(230,630);g.closePath();g.fill();g.stroke();
 g.fillStyle=`rgba(40,0,15,${.35+wet*.35})`;g.beginPath();g.ellipse(320,420,70,60+wet*40,0,0,7);g.fill();g.beginPath();g.ellipse(250,360,22,30,0,0,7);g.ellipse(390,360,22,30,0,0,7);g.fill();
 g.fillStyle='#1e2230';g.fillRect(228,600,184,34);g.fillStyle='#c9a227';g.fillRect(304,602,32,30);
 // arms
 for(const A of P.arm){limb(g,[A[0],A[1]],[A[2],A[3]],52,SKIN,SKIN_D);limb(g,[A[2],A[3]],[A[4],A[5]],44,SKIN,SKIN_D);bulge(g,[A[0],A[1]],[A[2],A[3]],.5,30,SKIN,SKIN_D,'#f6c7a2');
  g.fillStyle=SKIN;g.strokeStyle=SKIN_D;g.lineWidth=5;g.beginPath();g.arc(A[4],A[5],26,0,7);g.fill();g.stroke();}
 if(P.mic){const A=P.arm[0];g.fillStyle='#111';g.save();g.translate(A[4],A[5]);g.rotate(-.6);g.fillRect(-9,-10,18,70);g.fillStyle='#777';g.beginPath();g.arc(0,-18,18,0,7);g.fill();g.restore();}
 // neck + head
 g.fillStyle=SKIN;g.fillRect(292,240,56,64);
 const hx=320,hy=170+(P.chug?-14:0);g.save();if(P.chug){g.translate(hx,hy);g.rotate(-.35);g.translate(-hx,-hy);}
 g.fillStyle=SKIN;g.strokeStyle=SKIN_D;g.lineWidth=6;g.beginPath();g.ellipse(hx,hy,66,80,0,0,7);g.fill();g.stroke();
 g.fillStyle='#2a1a10';g.beginPath();g.moveTo(hx-68,hy-20);g.quadraticCurveTo(hx-60,hy-100,hx+10,hy-96);g.quadraticCurveTo(hx+78,hy-92,hx+66,hy-24);g.quadraticCurveTo(hx+30,hy-70,hx-68,hy-20);g.fill();
 g.fillStyle='#222';const blink=(t%3.7)<.12||P.eyes===0;for(const s of [-1,1]){if(blink){g.fillRect(hx+s*26-12,hy-12,24,5);}else{g.beginPath();g.arc(hx+s*26,hy-10,8,0,7);g.fill();}g.fillRect(hx+s*26-16,hy-32-(P.mouth>.7?6:0),32,7);}
 g.fillStyle='#3a1c12';g.fillRect(hx-30,hy+24,60,12);
 const m=P.mouth*(.7+.3*Math.abs(Math.sin(t*11)));g.fillStyle='#5a0d12';g.beginPath();g.ellipse(hx,hy+46,24,4+m*18,0,0,7);g.fill();
 g.restore();
 // sweat
 g.fillStyle='rgba(180,225,255,.85)';const n=3+Math.round(wet*6);for(let i=0;i<n;i++){const ph=(t*1.3+i*.37)%1,sx=hx-60+((i*53)%120);g.beginPath();g.ellipse(sx,hy-30+ph*120,5,8,0,0,7);g.fill();}
 if(P.chug)drawBottle(g,320,110,300,Math.PI*.82,o.t);
 g.restore();
}
function drawBottle(g,cx,cy,h,ang=0,t=0){
 const im=BS.picture('bottle');g.save();g.translate(cx,cy);g.rotate(ang);
 if(im){g.drawImage(im,-h*.25,-h*.5,h*.5,h);g.restore();return;}
 const w=h*.42;g.fillStyle='rgba(170,215,255,.45)';g.strokeStyle='rgba(220,240,255,.9)';g.lineWidth=h*.02;
 g.beginPath();g.moveTo(-w/2,-h*.25);g.quadraticCurveTo(-w/2,-h*.4,-w*.15,-h*.42);g.lineTo(-w*.15,-h*.5);g.lineTo(w*.15,-h*.5);g.lineTo(w*.15,-h*.42);g.quadraticCurveTo(w/2,-h*.4,w/2,-h*.25);g.lineTo(w/2,h*.45);g.quadraticCurveTo(0,h*.52,-w/2,h*.45);g.closePath();g.fill();g.stroke();
 g.fillStyle='rgba(90,170,255,.45)';g.fillRect(-w/2+3,-h*.05,w-6,h*.48);g.strokeStyle='rgba(255,255,255,.5)';for(let i=0;i<3;i++){g.beginPath();g.moveTo(-w/2,h*(-.1+i*.18));g.lineTo(w/2,h*(-.1+i*.18));g.stroke();}
 g.restore();
}

// ---------------------------------------------------------------- the body judge (640x640, behind the desk)
function drawJudge(g,cx,feetY,h,pose,o={}){
 const cards=o.cards,name=cards?'judge-cards':'judge-sit',{sc,x,y}=place('judge',cx,feetY,h);
 if(!pic(g,name,'judge',cx,feetY,h,false)){g.save();g.translate(x,y);g.scale(sc,sc);judgeBody(g,!!cards,o.t||0);g.restore();}
 if(cards){g.save();g.translate(x,y);g.scale(sc,sc);for(let i=0;i<2;i++){const [wx,wy,ww,wh]=BS.CARD_WINDOWS[i];
   if(!BS.picture('judge-cards')){g.fillStyle='#fff';g.strokeStyle='#888';g.lineWidth=5;g.fillRect(wx,wy,ww,wh);g.strokeRect(wx,wy,ww,wh);}
   g.fillStyle=i?TRUNKS[1]:TRUNKS[0];g.font=`900 ${ww*.48}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(cards[i]),wx+ww/2,wy+wh/2+4);}g.restore();}
}
function judgeBody(g,cards,t){
 // body
 g.fillStyle='#3b3f4c';g.strokeStyle='#1d1f27';g.lineWidth=7;g.beginPath();g.moveTo(190,300);g.quadraticCurveTo(320,262,450,300);g.lineTo(470,470);g.lineTo(170,470);g.closePath();g.fill();g.stroke();
 g.fillStyle='#fff';g.beginPath();g.moveTo(290,282);g.lineTo(320,340);g.lineTo(350,282);g.fill();g.fillStyle='#9a1b1b';g.fillRect(312,300,16,70);
 if(cards){for(const [sx,ex,ey] of [[200,170,226],[440,470,226]]){limb(g,[sx,310],[ex,ey+20],44,'#3b3f4c','#1d1f27');g.fillStyle='#8a6a44';g.fillRect(ex-5,ey,10,70);}}
 else{limb(g,[200,320],[260,420],44,'#3b3f4c','#1d1f27');limb(g,[440,320],[380,420],44,'#3b3f4c','#1d1f27');}
 // head: bald, glasses, frown
 g.fillStyle=SKIN;g.strokeStyle=SKIN_D;g.lineWidth=6;g.fillRect(296,226,48,50);g.beginPath();g.ellipse(320,180,58,70,0,0,7);g.fill();g.stroke();
 g.fillStyle='#9a8a7a';g.beginPath();g.ellipse(266,186,12,30,0,0,7);g.ellipse(374,186,12,30,0,0,7);g.fill();
 g.strokeStyle='#111';g.lineWidth=5;for(const s of [-1,1]){g.strokeRect(320+s*24-18,166,36,24);}g.beginPath();g.moveTo(314,176);g.lineTo(326,176);g.stroke();
 g.beginPath();g.arc(320,232,18,3.6,5.8);g.stroke();
 // desk
 const gr=g.createLinearGradient(0,430,0,640);gr.addColorStop(0,'#c9c3b8');gr.addColorStop(1,'#7a746a');g.fillStyle=gr;g.fillRect(60,440,520,190);g.fillStyle='#4a453e';g.fillRect(60,430,520,18);
 g.fillStyle='#14161f';g.fillRect(210,500,220,64);g.fillStyle='#ffd23f';g.font=`900 40px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('JUDGE',320,533);
}

// ---------------------------------------------------------------- the boss (512x896, face at 256,150)
function drawBoss(g,cx,feetY,h,pose,o={}){
 if(!pic(g,'boss-'+pose,'boss',cx,feetY,h,false)){const {sc,x,y}=place('boss',cx,feetY,h);g.save();g.translate(x,y);g.scale(sc,sc);bossBody(g,pose,o.t||0);g.restore();}
 const f=faceSpot('boss',cx,feetY,h);if(f&&o.face)o.face(g,f.x,f.y,f.d,pose==='sit'?'sad':pose==='point'?'win':'normal');
}
function bossBody(g,pose,t){
 const w=pose==='walk-1'?1:pose==='walk-2'?-1:0,pt=pose==='point';
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(256,876,140,18,0,0,7);g.fill();
 if(pose!=='sit')for(const s of [-1,1]){const fx=256+s*44+w*s*30;limb(g,[256+s*40,520],[fx,700],58,'#c8b089','#8a7550');limb(g,[fx,700],[fx-w*s*10,866],50,'#c8b089','#8a7550');g.fillStyle='#3b2a1a';g.beginPath();g.ellipse(fx-w*s*10+12,870,40,14,0,0,7);g.fill();}
 g.fillStyle='#2f6f8f';g.strokeStyle='#173a4c';g.lineWidth=7;g.beginPath();g.moveTo(140,268);g.quadraticCurveTo(256,232,372,268);g.lineTo(380,540);g.lineTo(132,540);g.closePath();g.fill();g.stroke();
 g.fillStyle='#1d4d66';g.beginPath();g.moveTo(222,244);g.lineTo(256,300);g.lineTo(290,244);g.fill();
 g.strokeStyle='#d33';g.lineWidth=6;g.beginPath();g.moveTo(222,250);g.lineTo(256,380);g.lineTo(290,250);g.stroke();g.fillStyle='#fff';g.fillRect(238,378,36,48);g.fillStyle='#333';g.fillRect(242,386,28,6);
 const arm=(a,b,c)=>{limb(g,a,b,46,'#2f6f8f','#173a4c');limb(g,b,c,38,SKIN,SKIN_D);g.fillStyle=SKIN;g.beginPath();g.arc(c[0],c[1],20,0,7);g.fill();};
 if(pose==='sit'){arm([150,290],[200,420],[330,400]);arm([362,290],[312,420],[190,410]);g.fillStyle='#555';g.fillRect(110,520,292,60);}
 else if(pt){arm([150,290],[150,420],[170,520]);arm([362,290],[450,260],[506,214]);}
 else{arm([150,290],[110,380],[80,300+w*20]);arm([362,290],[380,420],[370,520]);}
 g.fillStyle=SKIN;g.fillRect(232,200,48,52);
}

// ---------------------------------------------------------------- stage, crowd, curtain, cards, logo
const stageKey=(w,h)=>w>h*1.3?'stage-wide':w<h*.78?'stage-tall':'stage-fold';
function drawStage(g,S,t,o={}){
 const key=stageKey(S.w,S.h),im=BS.picture(key);
 if(im){const sc=Math.max(S.w/im.width,S.h/im.height),w=im.width*sc,h=im.height*sc,fl=BS.PICTURES[key].floor;
  // keep the floor line where the game wants it (o.floorY) as far as the cover crop allows
  let y=o.floorY!=null?o.floorY-fl*h:S.y+(S.h-h)/2;y=Math.min(S.y,Math.max(S.y+S.h-h,y));g.drawImage(im,S.x+(S.w-w)/2,y,w,h);lights(g,S,t,o,.5);return;}
 const fy=o.floorY??S.y+S.h*.72;
 const bg=g.createLinearGradient(0,S.y,0,fy);bg.addColorStop(0,'#14062a');bg.addColorStop(.6,'#3a0f5c');bg.addColorStop(1,'#62207a');g.fillStyle=bg;g.fillRect(S.x,S.y,S.w,fy-S.y);
 // back wall panels + big marquee sign
 g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=2;for(let i=0;i<=12;i++){const xx=S.x+S.w*i/12;g.beginPath();g.moveTo(xx,S.y);g.lineTo(xx,fy);g.stroke();}
 const sw=Math.min(S.w*.62,(fy-S.y)*2.2),sh=sw*.3,sx=S.x+S.w/2,sy=S.y+(fy-S.y)*.3;
 g.fillStyle='#1a0a10';g.strokeStyle='#ffcc33';g.lineWidth=Math.max(2,sw*.012);g.beginPath();g.roundRect(sx-sw/2,sy-sh/2,sw,sh,sh*.18);g.fill();g.stroke();
 const nb=24;for(let i=0;i<nb;i++){const a=i/nb,on=Math.floor(t*6+i)%3!==0;g.fillStyle=on?'#ffe9a0':'#6a5020';const px=sx-sw/2+sw*a+sw/nb/2;g.beginPath();g.arc(px,sy-sh/2,sw*.008+1,0,7);g.arc(px,sy+sh/2,sw*.008+1,0,7);g.fill();}
 drawLogo(g,sx,sy,sw*.86,t,true);
 // floor
 const fl=g.createLinearGradient(0,fy,0,S.y+S.h);fl.addColorStop(0,'#2a1830');fl.addColorStop(1,'#0c0610');g.fillStyle=fl;g.fillRect(S.x,fy,S.w,S.y+S.h-fy);
 g.strokeStyle='rgba(255,210,90,.6)';g.lineWidth=3;g.beginPath();g.moveTo(S.x,fy);g.lineTo(S.x+S.w,fy);g.stroke();
 g.strokeStyle='rgba(255,255,255,.06)';for(let i=-6;i<=6;i++){g.beginPath();g.moveTo(S.x+S.w/2+i*S.w*.05,fy);g.lineTo(S.x+S.w/2+i*S.w*.2,S.y+S.h);g.stroke();}
 lights(g,S,t,o,1);
}
function lights(g,S,t,o,k){
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<4;i++){const ax=S.x+S.w*(.1+.8*i/3),sway=Math.sin(t*.7+i*1.7)*S.w*.12,tx=(o.spot?.[i%o.spot.length])??ax+sway,ty=S.y+S.h;
  const gr=g.createLinearGradient(ax,S.y,tx,ty);const c=['255,90,200','90,170,255','255,220,90','150,255,170'][i];gr.addColorStop(0,`rgba(${c},${.22*k})`);gr.addColorStop(1,`rgba(${c},0)`);
  g.fillStyle=gr;g.beginPath();g.moveTo(ax-6,S.y);g.lineTo(ax+6,S.y);g.lineTo(tx+S.w*.08,ty);g.lineTo(tx-S.w*.08,ty);g.closePath();g.fill();}
 g.restore();
}
function drawCrowd(g,S,y0,t,o={}){
 const im=BS.picture('crowd'),h=S.y+S.h-y0;
 if(im){const sc=Math.max(h/im.height,.2),w=im.width*sc,off=Math.sin(t*2)*3;for(let x=S.x-((t*0)%w);x<S.x+S.w;x+=w)g.drawImage(im,x,S.y+S.h-im.height*sc+off,w,im.height*sc);}
 else{const n=Math.max(8,Math.round(S.w/34)),r=S.w/n*.55;
  for(let row=0;row<2;row++)for(let i=0;i<=n;i++){const x=S.x+(i+(row?.5:0))*S.w/n,b=Math.abs(Math.sin(t*(3+i%3)+i))*r*.25*(o.hype||0),y=S.y+S.h-r*.4-row*r*.7-b;
   g.fillStyle=row?'#1a1220':'#0b070e';g.beginPath();g.ellipse(x,y+r*1.2,r*1.1,r*.9,0,0,7);g.fill();g.beginPath();g.arc(x,y,r*.62,0,7);g.fill();
   if((o.hype||0)>.4&&(i+row)%3===0){const up=Math.abs(Math.sin(t*14+i))>.5;g.fillStyle='#120c16';g.beginPath();g.arc(x-r*.6,y-r*(up?1.1:.6),r*.22,0,7);g.arc(x+r*.6,y-r*(up?1.1:.6),r*.22,0,7);g.fill();}}}
}
function drawCurtain(g,S,open){
 if(open>=1)return;const im=BS.picture('curtain'),half=S.w/2*(1-open);
 for(const s of [0,1]){g.save();g.beginPath();g.rect(s?S.x+S.w-half:S.x,S.y,half,S.h);g.clip();
  if(im){const sc=Math.max(S.w/im.width,S.h/im.height);g.drawImage(im,S.x+(S.w-im.width*sc)/2+(s?1:-1)*(S.w/2-half),S.y,im.width*sc,im.height*sc);}
  else{const n=14;for(let i=0;i<n;i++){const x=(s?S.x+S.w-half:S.x)+half*i/n,gr=g.createLinearGradient(x,0,x+half/n,0);gr.addColorStop(0,'#a87a10');gr.addColorStop(.5,'#ffe27a');gr.addColorStop(1,'#a87a10');g.fillStyle=gr;g.fillRect(x,S.y,half/n+1,S.h);}}
  g.restore();}
}
function drawLogo(g,cx,cy,w,t=0,flat=false){
 const im=BS.picture('logo');if(im){const h=w*im.height/im.width;g.drawImage(im,cx-w/2,cy-h/2,w,h);return;}
 g.save();g.textAlign='center';g.textBaseline='middle';const s1=w*.13,s2=w*.21;
 g.font=`900 ${s1}px ${FONT}`;g.lineJoin='round';g.lineWidth=s1*.22;g.strokeStyle='#1b0710';g.strokeText('LITTLE',cx,cy-s2*.62);g.fillStyle='#ffd23f';g.fillText('LITTLE',cx,cy-s2*.62);
 g.font=`900 ${s2}px ${FONT}`;g.lineWidth=s2*.22;g.strokeText('BUFF BOYS',cx,cy+s1*.45);const gr=g.createLinearGradient(0,cy-s2*.3,0,cy+s2*.8);gr.addColorStop(0,'#ff6a4a');gr.addColorStop(1,'#c4101a');g.fillStyle=gr;g.fillText('BUFF BOYS',cx,cy+s1*.45);
 if(!flat){g.globalAlpha=.35+.25*Math.sin(t*4);g.fillStyle='#fff';g.fillText('BUFF BOYS',cx,cy+s1*.45);}
 g.restore();
}
function drawScorecard(g,cx,cy,h,n,col){
 const im=BS.picture('scorecard'),w=h*.8;if(im)g.drawImage(im,cx-w/2,cy-h/2,w,h);else{g.fillStyle='#8a6a44';g.fillRect(cx-h*.04,cy,h*.08,h*.5);g.fillStyle='#fff';g.strokeStyle='#999';g.lineWidth=2;g.fillRect(cx-w/2,cy-h/2,w,h*.7);g.strokeRect(cx-w/2,cy-h/2,w,h*.7);}
 g.fillStyle=col;g.font=`900 ${h*.36}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(n),cx,cy-h*.15);
}
Object.assign(exports,{BOY,TRUNKS,place,faceSpot,drawBoy,drawGoose,drawHost,drawBottle,drawJudge,drawBoss,drawStage,drawCrowd,drawCurtain,drawLogo,drawScorecard,stageKey,FONT});
