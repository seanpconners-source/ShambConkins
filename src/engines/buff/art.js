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
 const k=1+.5*(o.pump||0),pop=pose==='popped',TR=o.trunk||TRUNKS[side],TRD=o.trunkD||TRUNKS_D[side];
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
 g.fillStyle=TR;g.strokeStyle=TRD;g.lineWidth=6;g.beginPath();g.moveTo(hl-14,hy-26);g.lineTo(hr+14,hy-26);g.lineTo(hr+22,hy+44);g.lineTo(272,hy+52);g.lineTo(256,hy+30);g.lineTo(240,hy+52);g.lineTo(hl-22,hy+44);g.closePath();g.fill();g.stroke();
 g.fillStyle='#fff';g.font=`900 26px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(o.label??(side?'2':'1'),256,hy+2);
 if(!backL)arm('L');if(!backR)arm('R');
 // shine
 g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(214,sy+28,16,40,-.5,0,7);g.fill();
 if(pop){ // burst seams: torn flaps + stuffing
  g.fillStyle='#fff8ec';g.strokeStyle='#d8cdbb';g.lineWidth=3;const puff=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();};
  for(const [x,y,r] of [[sl-10,sy+30,30],[sl-30,sy+70,22],[sr+12,sy+40,32],[sr+30,sy+86,20],[256,sy+70,26],[226,sy+140,18],[290,sy+150,22],[J.elL[0],J.elL[1],24],[J.elR[0],J.elR[1],26]])puff(x,y,r);
  g.fillStyle=SUIT_D;for(const s of [-1,1]){g.beginPath();g.moveTo(256+s*70,sy+60);g.lineTo(256+s*110,sy+170);g.lineTo(256+s*80,sy+150);g.closePath();g.fill();}}
}

// ---------------------------------------------------------------- the other boys on stage (512x768, painted heads)
const EXTRA_LOOK={goliath:{trunk:'#2a2a2a',trunkD:'#000',label:'G',k:1.18},troll:{trunk:'#2f9e44',trunkD:'#185c26',label:'T',k:.93},
 'boy-blond':{trunk:'#d4a72a',trunkD:'#8a6a14',label:'',k:1},'boy-dark':{trunk:'#d4a72a',trunkD:'#8a6a14',label:'',k:.96},'boy-longhair':{trunk:'#d4a72a',trunkD:'#8a6a14',label:'',k:1.02}};
const EXTRA_BOY={stand:'stand',flex:'biceps',cheer:'win',sad:'sad'};
function drawExtra(g,cx,feetY,h,who,pose,o={}){
 const L=EXTRA_LOOK[who]||EXTRA_LOOK.troll,hh=h*L.k;
 if(pic(g,`${who}-${pose}`,'extra',cx,feetY,hh,false))return;
 const {sc,x,y}=place('extra',cx,feetY,hh),bp=EXTRA_BOY[pose]||'stand';g.save();g.translate(x,y);g.scale(sc,sc);
 boyBody(g,BOY[bp]||BOY.stand,bp,0,{...L,pump:who==='troll'?0:.25});kidHead(g,who,pose,o.t||0);g.restore();
}
function kidHead(g,who,pose,t){
 const hx=256,hy=168+(pose==='sad'?18:0),sad=pose==='sad';
 g.save();if(sad){g.translate(hx,hy);g.rotate(.05*Math.sin(t*3));g.translate(-hx,-hy);}
 if(who==='troll'){ // the troll-doll tuft
  g.fillStyle='#ff5ab1';g.strokeStyle='#a3216a';g.lineWidth=5;g.beginPath();g.moveTo(hx-40,hy-50);
  for(let i=0;i<=8;i++){const a=-Math.PI*.85+Math.PI*.7*i/8,r=150+(i%2?-30:0);g.lineTo(hx+Math.cos(a)*r*.45,hy-40+Math.sin(a)*r);}g.lineTo(hx+40,hy-50);g.closePath();g.fill();g.stroke();}
 g.fillStyle=SKIN;g.strokeStyle=SKIN_D;g.lineWidth=6;g.beginPath();g.ellipse(hx,hy,62,72,0,0,7);g.fill();g.stroke();
 g.beginPath();g.ellipse(hx-64,hy+4,who==='troll'?20:13,who==='troll'?28:20,0,0,7);g.ellipse(hx+64,hy+4,who==='troll'?20:13,who==='troll'?28:20,0,0,7);g.fill();g.stroke();
 if(who==='goliath'){g.fillStyle='rgba(60,40,25,.75)';g.beginPath();g.ellipse(hx,hy-40,60,36,0,Math.PI,0);g.fill();}
 g.fillStyle='#222';for(const s of [-1,1]){g.beginPath();g.arc(hx+s*22,hy-8+(sad?6:0),7,0,7);g.fill();}
 g.strokeStyle='#3a2414';g.lineWidth=6;for(const s of [-1,1]){g.beginPath();if(who==='goliath'){g.moveTo(hx+s*36,hy-34);g.lineTo(hx+s*10,hy-24);}else{g.moveTo(hx+s*34,hy-28-(sad?-6:4));g.lineTo(hx+s*12,hy-30);}g.stroke();}
 g.fillStyle='#5a0d12';if(sad){g.lineWidth=5;g.strokeStyle='#5a0d12';g.beginPath();g.arc(hx,hy+44,16,3.5,5.9);g.stroke();}
 else if(who==='troll'){g.beginPath();g.ellipse(hx,hy+30,26,16,0,0,Math.PI);g.fill();g.fillStyle='#fff';g.fillRect(hx-16,hy+30,12,10);g.fillRect(hx+4,hy+30,12,10);}
 else{g.fillRect(hx-20,hy+34,40,8);}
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
 wipe:{arm:[[220,330,170,450,200,560],[420,330,400,220,300,140]],leg:[[280,620,260,800,240,995],[360,620,380,800,400,995]],mouth:.2,eyes:0},
 mad:{arm:[[220,330,120,380,70,470],[420,330,520,380,570,470]],leg:[[280,620,240,800,210,995],[360,620,400,800,430,995]],mouth:1,mad:1}};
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
 g.fillStyle=P.mad?'#e0705a':SKIN;g.strokeStyle=SKIN_D;g.lineWidth=6;g.beginPath();g.ellipse(hx,hy,66,80,0,0,7);g.fill();g.stroke();
 g.fillStyle='#2a1a10';g.beginPath();g.moveTo(hx-68,hy-20);g.quadraticCurveTo(hx-60,hy-100,hx+10,hy-96);g.quadraticCurveTo(hx+78,hy-92,hx+66,hy-24);g.quadraticCurveTo(hx+30,hy-70,hx-68,hy-20);g.fill();
 g.fillStyle='#222';const blink=(t%3.7)<.12||P.eyes===0;for(const s of [-1,1]){if(blink){g.fillRect(hx+s*26-12,hy-12,24,5);}else{g.beginPath();g.arc(hx+s*26,hy-10,8,0,7);g.fill();}if(P.mad){g.save();g.translate(hx+s*26,hy-30);g.rotate(s*.45);g.fillRect(-18,-4,36,9);g.restore();}else g.fillRect(hx+s*26-16,hy-32-(P.mouth>.7?6:0),32,7);}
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

// ---------------------------------------------------------------- Cal, the boss and body judge (640x1024, his own face)
// arm = [shoulder, elbow, hand] x2 (picture-left arm first), leg = [hip, knee, foot] x2
const CAL={
 stand:{arm:[[226,330,190,450,200,560],[414,330,450,450,440,560]],leg:[[280,600,276,800,270,990],[360,600,364,800,370,990]],face:'confused'},
 'walk-1':{arm:[[226,330,170,400,120,330],[414,330,470,400,520,330]],leg:[[280,600,250,800,220,990],[360,600,390,800,420,985]],face:'no'},
 'walk-2':{arm:[[226,330,170,400,130,340],[414,330,470,400,510,320]],leg:[[280,600,310,800,330,985],[360,600,350,800,350,990]],face:'no'},
 cards:{arm:[[226,330,150,380,145,330],[414,330,490,380,495,330]],leg:[[280,600,276,800,270,990],[360,600,364,800,370,990]],face:'wince'},
 shrug:{arm:[[226,330,150,420,110,360],[414,330,490,420,530,360]],leg:[[280,600,276,800,270,990],[360,600,364,800,370,990]],face:'pained'},
 point:{arm:[[226,330,190,450,200,560],[414,330,520,320,610,300]],leg:[[280,600,276,800,270,990],[360,600,364,800,370,990]],face:'away'},
 sit:{arm:[[226,330,250,450,380,440],[414,330,390,450,260,450]],leg:[],face:'no'}};
function drawCal(g,cx,feetY,h,pose,o={}){
 // owner (Dec 16): every Cal picture is mirrored except sitting at his table and the walk frames (they already face
 // right, the way he walks from his seat to the stage); the drawn stand-in only mirrors 'point'
 const flip=pose!=='sit'&&!pose.startsWith('walk'),name='cal-'+pose,{sc,x,y}=place('cal',cx,feetY,h),hasPic=pic(g,name,'cal',cx,feetY,h,flip);
 if(!hasPic){g.save();g.translate(x,y);g.scale(sc,sc);if(pose==='point'){g.translate(640,0);g.scale(-1,1);}calBody(g,pose,o.t||0);g.restore();}
 // the score cards: P1's number on the card on the screen's left, P2's on the right (a mirrored picture swaps the cards)
 if(pose==='cards'&&o.cards){g.save();g.translate(x,y);g.scale(sc,sc);for(let i=0;i<2;i++){let [wx,wy,ww,wh]=BS.CARD_WINDOWS[hasPic&&flip?1-i:i];if(hasPic&&flip)wx=640-wx-ww;
   if(!hasPic){g.fillStyle='#8a6a44';g.fillRect(wx+ww/2-6,wy+wh,12,70);g.fillStyle='#fff';g.strokeStyle='#888';g.lineWidth=5;g.fillRect(wx,wy,ww,wh);g.strokeRect(wx,wy,ww,wh);}
   g.fillStyle=TRUNKS[i];g.font=`900 ${ww*.46}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(o.cards[i]),wx+ww/2,wy+wh/2+4);}g.restore();}
}
function calBody(g,pose,t){
 const P=CAL[pose]||CAL.stand,SUITC='#2b2f3c',SUITD='#14161e';
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(320,1000,160,20,0,0,7);g.fill();
 if(pose==='sit'){ // banquet table and chair
  g.fillStyle='#3a2a20';g.fillRect(150,520,340,40);
  for(const L of [[270,600,220,760,230,990],[370,600,420,760,410,990]]){limb(g,[L[0],L[1]],[L[2],L[3]],60,SUITC,SUITD);limb(g,[L[2],L[3]],[L[4],L[5]],52,SUITC,SUITD);}}
 for(const L of P.leg){limb(g,[L[0],L[1]],[L[2],L[3]],62,SUITC,SUITD);limb(g,[L[2],L[3]],[L[4],L[5]],54,SUITC,SUITD);g.fillStyle='#1a120c';g.beginPath();g.ellipse(L[4]+10,L[5]-6,42,15,0,0,7);g.fill();}
 // torso: suit jacket, white shirt, tie, lanyard
 g.fillStyle=SUITC;g.strokeStyle=SUITD;g.lineWidth=7;g.beginPath();g.moveTo(212,318);g.quadraticCurveTo(320,292,428,318);g.lineTo(436,640);g.lineTo(204,640);g.closePath();g.fill();g.stroke();
 g.fillStyle='#f2f2f2';g.beginPath();g.moveTo(282,304);g.lineTo(320,420);g.lineTo(358,304);g.fill();g.fillStyle='#5a1d6e';g.beginPath();g.moveTo(312,312);g.lineTo(328,312);g.lineTo(334,420);g.lineTo(320,440);g.lineTo(306,420);g.closePath();g.fill();
 g.strokeStyle='#1d6fd8';g.lineWidth=6;g.beginPath();g.moveTo(286,310);g.lineTo(300,470);g.moveTo(354,310);g.lineTo(340,470);g.stroke();g.fillStyle='#fff';g.fillRect(290,466,60,76);g.fillStyle='#1d6fd8';g.fillRect(290,466,60,16);g.fillStyle='#333';g.fillRect(298,496,44,6);g.fillRect(298,510,32,6);
 for(const A of P.arm){limb(g,[A[0],A[1]],[A[2],A[3]],50,SUITC,SUITD);limb(g,[A[2],A[3]],[A[4],A[5]],42,SUITC,SUITD);g.fillStyle=SKIN;g.strokeStyle=SKIN_D;g.lineWidth=5;g.beginPath();g.arc(A[4],A[5],24,0,7);g.fill();g.stroke();}
 if(pose==='sit'){g.fillStyle='#f4f1ea';g.fillRect(100,560,440,300);g.strokeStyle='#d6d0c2';g.lineWidth=4;g.strokeRect(100,560,440,300);g.fillStyle='rgba(180,220,255,.7)';g.fillRect(150,500,30,60);}
 // head: greying side part, glasses
 g.fillStyle=SKIN;g.fillRect(294,234,52,70);const hx=320,hy=172,tilt=P.face==='away'?-.18:P.face==='pained'?.1:0;g.save();g.translate(hx,hy);g.rotate(tilt);g.translate(-hx,-hy);
 g.fillStyle=SKIN;g.strokeStyle=SKIN_D;g.lineWidth=6;g.beginPath();g.ellipse(hx,hy,60,74,0,0,7);g.fill();g.stroke();
 g.fillStyle='#8e8a84';g.beginPath();g.moveTo(hx-62,hy-6);g.quadraticCurveTo(hx-64,hy-84,hx-4,hy-84);g.quadraticCurveTo(hx+66,hy-86,hx+62,hy-6);g.quadraticCurveTo(hx+46,hy-60,hx-20,hy-60);g.quadraticCurveTo(hx-48,hy-56,hx-62,hy-6);g.fill();
 g.strokeStyle='#222';g.lineWidth=5;for(const s of [-1,1])g.strokeRect(hx+s*24-17,hy-20,34,24);g.beginPath();g.moveTo(hx-7,hy-10);g.lineTo(hx+7,hy-10);g.stroke();
 g.fillStyle='#222';const blink=(t%4.1)<.12;for(const s of [-1,1]){if(blink)g.fillRect(hx+s*24-8,hy-9,16,4);else{g.beginPath();g.arc(hx+s*24+(P.face==='away'?-6:0),hy-8,5,0,7);g.fill();}}
 g.strokeStyle='#5a3a2a';g.lineWidth=5;for(const s of [-1,1]){g.beginPath();const up=P.face==='confused'||P.face==='pained'?8:0;g.moveTo(hx+s*38,hy-30-(P.face==='pained'?-up:up));g.lineTo(hx+s*10,hy-32-(P.face==='pained'?up:0));g.stroke();}
 g.strokeStyle='#5a0d12';g.lineWidth=5;g.beginPath();if(P.face==='wince'||P.face==='pained'){g.moveTo(hx-20,hy+36);g.lineTo(hx-6,hy+30);g.lineTo(hx+8,hy+36);g.lineTo(hx+20,hy+30);}else if(P.face==='confused'){g.ellipse(hx,hy+36,10,8,0,0,7);}else{g.moveTo(hx-18,hy+38);g.quadraticCurveTo(hx,hy+30,hx+18,hy+38);}g.stroke();
 g.restore();
}

// ---------------------------------------------------------------- stage, crowd, curtain, cards, logo
const stageKey=(w,h)=>w>h*1.3?'stage-wide':w<h*.78?'stage-tall':'stage-fold';
// where the picture's floor line really lands when drawStage covers S and tries to put it at `want`
// {back: where the riser meets the curtain, front: the riser's front lip}; people stand between the two
function stageFloor(S,want){const key=stageKey(S.w,S.h),im=BS.picture(key);if(!im)return {back:want,front:want+S.h*.04};const sc=Math.max(S.w/im.width,S.h/im.height),h=im.height*sc,P=BS.PICTURES[key],fl=P.floor;
 let y=want-fl*h;y=Math.min(S.y,Math.max(S.y+S.h-h,y));return {back:y+fl*h,front:y+(P.lip||fl+.04)*h};}
// soft contact shadow so a figure stands on the floor instead of floating over it
function footShadow(g,cx,y,h){const rx=h*.2,ry=Math.max(2,h*.035);g.save();g.translate(cx,y);g.scale(1,ry/rx);const gr=g.createRadialGradient(0,0,0,0,0,rx);
 gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(.6,'rgba(0,0,0,.28)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,7);g.fill();g.restore();}
function drawStage(g,S,t,o={}){
 const key=stageKey(S.w,S.h),im=BS.picture(key);
 if(im){const sc=Math.max(S.w/im.width,S.h/im.height),w=im.width*sc,h=im.height*sc,fl=BS.PICTURES[key].floor;
  // keep the floor line where the game wants it (o.floorY) as far as the cover crop allows
  let y=o.floorY!=null?o.floorY-fl*h:S.y+(S.h-h)/2;y=Math.min(S.y,Math.max(S.y+S.h-h,y));g.drawImage(im,S.x+(S.w-w)/2,y,w,h);lights(g,S,t,o,.5);return;}
 const fy=o.floorY??S.y+S.h*.72;
 // hotel ballroom: burgundy walls, wainscot, chandeliers; the act's tinsel backdrop + banner on a low riser
 const bg=g.createLinearGradient(0,S.y,0,fy);bg.addColorStop(0,'#2a0e16');bg.addColorStop(1,'#5a1e2a');g.fillStyle=bg;g.fillRect(S.x,S.y,S.w,fy-S.y);
 g.fillStyle='rgba(255,230,190,.06)';for(let i=0;i<10;i++){const xx=S.x+S.w*(i+.5)/10;g.fillRect(xx-1,S.y,2,fy-S.y);}
 for(let i=0;i<3;i++){const cx=S.x+S.w*(.2+.3*i),cy=S.y+(fy-S.y)*.1,r=Math.min(S.w*.05,(fy-S.y)*.12);const gl=g.createRadialGradient(cx,cy,1,cx,cy,r*2.4);gl.addColorStop(0,'rgba(255,240,200,.55)');gl.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gl;g.fillRect(cx-r*2.4,cy-r*2.4,r*4.8,r*4.8);
  g.fillStyle='#ffe9b0';for(let k=0;k<7;k++){g.beginPath();g.arc(cx+(k-3)*r*.32,cy+Math.abs(k-3)*-r*.1+r*.2,r*.09,0,7);g.fill();}}
 const tw=S.w*.86,tx=S.x+(S.w-tw)/2,ty=S.y+(fy-S.y)*.2;const n=Math.max(18,Math.round(tw/14));
 for(let i=0;i<n;i++){const xx=tx+tw*i/n,sh=Math.sin(t*2.5+i*1.3)*.5+.5;g.fillStyle=`rgb(${190+sh*65|0},${150+sh*60|0},${40+sh*40|0})`;g.fillRect(xx,ty,tw/n+1,fy-ty);}
 const sw=Math.min(S.w*.66,(fy-S.y)*2.3),sh=sw*.34,sx=S.x+S.w/2,sy=ty+(fy-ty)*.38;
 g.fillStyle='#14080c';g.strokeStyle='#ffcc33';g.lineWidth=Math.max(2,sw*.012);g.beginPath();g.roundRect(sx-sw/2,sy-sh/2,sw,sh,sh*.14);g.fill();g.stroke();
 const nb=24;for(let i=0;i<nb;i++){const a=i/nb,on=Math.floor(t*6+i)%3!==0;g.fillStyle=on?'#ffe9a0':'#6a5020';const px=sx-sw/2+sw*a+sw/nb/2;g.beginPath();g.arc(px,sy-sh/2,sw*.008+1,0,7);g.arc(px,sy+sh/2,sw*.008+1,0,7);g.fill();}
 drawLogo(g,sx,sy+sh*.08,sw*.8,t,true);
 g.font=`900 ${Math.max(7,sw*.032)}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff3c4';g.fillText("MASON'S TRAVELING CORPORATE COMPETITIONS PRESENTS",sx,sy-sh*.5-Math.max(7,sw*.032)*.9);
 // company banner over it all
 const bw=Math.min(S.w*.5,sw*.8),bh=Math.max(12,bw*.08),by=S.y+(fy-S.y)*.08;g.fillStyle='#e9edf5';g.fillRect(sx-bw/2,by,bw,bh);g.fillStyle='#1d3f8f';g.font=`900 ${bh*.62}px ${FONT}`;g.fillText('GEORGE X · ANNUAL EMPLOYEE EVENT',sx,by+bh*.55);
 // the riser + carpet
 const fl=g.createLinearGradient(0,fy,0,S.y+S.h);fl.addColorStop(0,'#3a1a22');fl.addColorStop(1,'#120609');g.fillStyle=fl;g.fillRect(S.x,fy,S.w,S.y+S.h-fy);
 g.fillStyle='#1a0a0e';g.fillRect(S.x,fy,S.w,Math.max(4,(S.y+S.h-fy)*.12));g.strokeStyle='rgba(255,210,90,.55)';g.lineWidth=3;g.beginPath();g.moveTo(S.x,fy);g.lineTo(S.x+S.w,fy);g.stroke();
 lights(g,S,t,o,.8);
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
 else{const n=Math.max(3,Math.round(S.w/150)),tw=S.w/n,r=Math.min(tw*.11,h*.22);
  for(let i=0;i<n;i++){const tx=S.x+tw*(i+.5),ty=S.y+S.h-h*.35;
   for(let k=0;k<5;k++){const hx=tx+(k-2)*tw*.17,b=Math.abs(Math.sin(t*(3+k%3)+i+k))*r*.3*(o.hype||0),hy=ty-h*.25-Math.abs(k-2)*-r*.2-b;
    const q=(i*5+k*3)%5;g.fillStyle=['#46506a','#6a3440','#9a9aa4','#3a5246','#5a4a6a'][q];g.beginPath();g.ellipse(hx,hy+r*1.3,r*1.15,r*.9,0,0,7);g.fill();
    g.fillStyle=['#2a1c14','#5a3a22','#141414','#7a5a3a','#a8885a'][(q+2)%5];g.beginPath();g.arc(hx,hy,r*.62,0,7);g.fill();
    if((o.hype||0)>.4&&(i+k)%2===0){const up=Math.abs(Math.sin(t*14+i+k))>.5;g.fillStyle='#d9a37a';g.beginPath();g.arc(hx-r*.55,hy-r*(up?1.1:.6),r*.2,0,7);g.arc(hx+r*.55,hy-r*(up?1.1:.6),r*.2,0,7);g.fill();}}
   g.fillStyle='#efeae0';g.beginPath();g.ellipse(tx,ty+h*.12,tw*.42,h*.3,0,0,7);g.fill();g.fillStyle='#cfc8b8';g.fillRect(tx-tw*.42,ty+h*.12,tw*.84,h*.4);
   g.fillStyle='rgba(180,220,255,.7)';for(const dx of [-.2,.05,.25])g.fillRect(tx+tw*dx,ty-h*.02,r*.25,r*.6);g.fillStyle='#b23a5a';g.beginPath();g.arc(tx,ty+h*.02,r*.45,0,7);g.fill();}}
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
Object.assign(exports,{BOY,TRUNKS,place,faceSpot,drawBoy,drawExtra,drawHost,drawBottle,drawCal,drawStage,drawCrowd,drawCurtain,drawLogo,drawScorecard,stageKey,stageFloor,footShadow,FONT});
