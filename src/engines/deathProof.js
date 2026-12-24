// DEATH PROOF · SHIP'S MAST (id tarantino-chase): two muscle cars, one two-lane road, four acts. Rules and physics in dproof/sim.js,
// online = rollback (act/versus.js). This file is the picture and the sound: the road from above (upright phones: up the screen;
// sideways: left to right), Zoë on the hood, Mike's skull car, dents, smoke, a grindhouse print.
const {createAct,clamp,lerp,ease}=require('src/engines/act/kit.js');
const {versus}=require('src/engines/act/versus.js');
const {makeSong}=require('src/engines/act/songs.js');
const S=require('src/engines/dproof/sim.js');
const TA=require('src/engines/tchase/art.js');
const {filmOverlay,titleCard}=require('src/engines/tarantinoKit.js');
const {drawBody}=require('src/engines/dd/body.js');
const PCOL=['#ffd23f','#7ab8ff'];
const rr=TA.rr,shade=TA.shade;

// a muscle car from above, nose up, 44 x 98 units; dmg 0..1 dents it
function muscle(x,which,{dmg=0,t=0,brake=false,face=null,G=null,id='',mood='normal',nitro=0}={}){const w=44,h=98,wh=which==='white',col=wh?'#eceae2':'#17171b';
 x.fillStyle='rgba(0,0,0,.38)';rr(x,-w/2+5,-h/2+7,w,h,11);x.fill();x.fillStyle='#0b0b0d';for(const sy of [-.31,.31])for(const sx of [-1,1]){rr(x,sx*w/2-(sx>0?4:3),sy*h-9,7,18,3);x.fill();}
 const g=x.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,shade(col,-.4));g.addColorStop(.2,col);g.addColorStop(.5,shade(col,wh?.3:.16));g.addColorStop(.8,col);g.addColorStop(1,shade(col,-.45));x.fillStyle=g;
 // coke-bottle sides
 x.beginPath();x.moveTo(-w*.4,-h/2);x.lineTo(w*.4,-h/2);x.quadraticCurveTo(w/2,-h/2+2,w/2,-h*.38);x.quadraticCurveTo(w*.44,-h*.02,w/2,h*.2);x.lineTo(w*.47,h/2-3);x.quadraticCurveTo(w*.44,h/2,w*.36,h/2);x.lineTo(-w*.36,h/2);x.quadraticCurveTo(-w*.44,h/2,-w*.47,h/2-3);x.lineTo(-w/2,h*.2);x.quadraticCurveTo(-w*.44,-h*.02,-w/2,-h*.38);x.quadraticCurveTo(-w/2,-h/2+2,-w*.4,-h/2);x.fill();x.lineWidth=1.4;x.strokeStyle='rgba(0,0,0,.6)';x.stroke();
 // hood: scoop and, on Mike's, the skull
 if(wh){x.fillStyle='rgba(0,0,0,.14)';rr(x,-w*.2,-h*.42,w*.4,h*.2,4);x.fill();x.strokeStyle='rgba(0,0,0,.3)';x.stroke();x.fillStyle='#1b1b1f';x.fillRect(-w*.14,-h*.35,w*.09,h*.09);x.fillRect(w*.05,-h*.35,w*.09,h*.09);}
 else{x.fillStyle='#d8d4c6';x.save();x.translate(0,-h*.33);x.scale(1,1.1);x.beginPath();x.arc(0,-2,9,0,7);x.fill();x.fillRect(-5,4,10,6);x.fillStyle='#17171b';x.beginPath();x.arc(-3.6,-2,2.6,0,7);x.arc(3.6,-2,2.6,0,7);x.fill();for(let i=-1;i<2;i++)x.fillRect(i*3-.5,5,1,5);x.strokeStyle='#d8d4c6';x.lineWidth=2;x.beginPath();x.moveTo(-15,-12);x.lineTo(15,12);x.moveTo(15,-12);x.lineTo(-15,12);x.globalAlpha=.6;x.stroke();x.globalAlpha=1;x.restore();}
 // glass and roof (vinyl on the white car), the driver's head through the windshield
 x.fillStyle='#0d1522';x.beginPath();x.moveTo(-w*.36,-h*.17);x.lineTo(w*.36,-h*.17);x.lineTo(w*.4,h*.0);x.lineTo(-w*.4,h*.0);x.fill();x.beginPath();x.moveTo(-w*.36,h*.18);x.lineTo(w*.36,h*.18);x.lineTo(w*.32,h*.31);x.lineTo(-w*.32,h*.31);x.fill();
 if(face&&G)G.face(id,-w*.13,-h*.075,14,{mood,dir:0});x.fillStyle='rgba(255,255,255,.13)';x.beginPath();x.moveTo(-w*.3,-h*.17);x.lineTo(0,-h*.17);x.lineTo(-w*.12,0);x.lineTo(-w*.38,0);x.fill();
 const rg=x.createLinearGradient(0,0,0,h*.2);rg.addColorStop(0,wh?'#2a2a2e':'#26262c');rg.addColorStop(1,'#0f0f12');x.fillStyle=rg;rr(x,-w*.38,-h*.005,w*.76,h*.19,4);x.fill();
 if(!wh){x.strokeStyle='rgba(180,180,190,.5)';x.lineWidth=1.6;x.strokeRect(-w*.3,h*.02,w*.6,h*.14);x.beginPath();x.moveTo(-w*.3,h*.02);x.lineTo(w*.3,h*.16);x.moveTo(w*.3,h*.02);x.lineTo(-w*.3,h*.16);x.stroke();}
 else{x.fillStyle='#d8322a';x.fillRect(-w*.47,h*.3,3,h*.16);x.fillRect(w*.47-3,h*.3,3,h*.16);}
 x.fillStyle='#fff6cf';x.fillRect(-w*.38,-h/2,9,4);x.fillRect(w*.38-9,-h/2,9,4);x.fillStyle=brake?'#ff3a2a':'#8f1512';x.fillRect(-w*.36,h/2-4,13,4);x.fillRect(w*.36-13,h/2-4,13,4);
 if(dmg>.15){x.strokeStyle=wh?'rgba(60,50,40,.7)':'rgba(190,190,200,.5)';x.lineWidth=1.3;const n=Math.round(dmg*13);for(let i=0;i<n;i++){const a=(i*137.5)%w-w/2,b=((i*61)%h)-h/2;x.beginPath();x.moveTo(a*.85,b*.92);x.lineTo(a*.85+((i*7)%9)-4,b*.92+((i*11)%13)-6);x.lineTo(a*.85+((i*5)%11)-5,b*.92+((i*3)%9));x.stroke();}}
 if(dmg>.55){x.strokeStyle='rgba(255,255,255,.65)';x.lineWidth=.8;for(let i=0;i<7;i++){const a=i*.9;x.beginPath();x.moveTo(4,-h*.09);x.lineTo(4+Math.cos(a)*13,-h*.09+Math.sin(a)*8);x.stroke();}}
 if(nitro>0)for(const sx of [-.28,.28]){const l=16+Math.random()*16;const fg=x.createLinearGradient(0,h/2,0,h/2+l);fg.addColorStop(0,'#fff');fg.addColorStop(.3,'#6ad0ff');fg.addColorStop(1,'rgba(60,120,255,0)');x.fillStyle=fg;x.beginPath();x.moveTo(w*sx-5,h/2);x.lineTo(w*sx+5,h/2);x.lineTo(w*sx,h/2+l);x.fill();}
 void t;}

async function deathProof(s){
 const song=makeSong({id:'dproof',bpm:168,key:'E',prog:'i i VII i i i VI VII',style:'rock',seed:41,leadOct:5});
 const G=createAct(s,{bg:'#0d0a08',song,hint:'Stick = steer and throttle. RAM = shove sideways at the other car. NITRO = burn a bottle. Four acts, then the cars swap.'}),{x,sfx}=G;
 const eng=sfx.loop('engine',{f:62,v:.0001}),skid=sfx.loop('wind',{f:1400,v:.0001}),V={cy:0,cx:0,k:.6,shk:0},P={};let say=null,film=null;
 // the road as one tall strip painted per land, tiled; everything in units
 const T={};const tile=(key,w,h,fn)=>T[key]||=(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;})();
 const rough=(g,w,h,n,cols,a=.5,r=2.2)=>{let q=9;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){g.globalAlpha=a*rnd();g.fillStyle=cols[Math.floor(rnd()*cols.length)];const X=rnd()*w,Y=rnd()*h,R=r*(.4+rnd());g.beginPath();g.arc(X,Y,R,0,7);g.fill();}g.globalAlpha=1;};
 const grass=()=>tile('grass',256,256,(g,w,h)=>{g.fillStyle='#6f7a35';g.fillRect(0,0,w,h);rough(g,w,h,1500,['#5a672a','#87903f','#4d5a22','#a29a4c'],.7,3);let q=5;const rnd=()=>(q=(q*48271)%2147483647)/2147483647;for(let i=0;i<360;i++){const X=rnd()*w,Y=rnd()*h;g.strokeStyle=rnd()<.5?'rgba(60,72,28,.55)':'rgba(170,164,84,.45)';g.lineWidth=1.1;g.beginPath();g.moveTo(X,Y);g.lineTo(X+rnd()*5-2.5,Y-4-rnd()*6);g.stroke();}});
 const asph=()=>tile('asph',256,256,(g,w,h)=>{g.fillStyle='#4b4a4d';g.fillRect(0,0,w,h);rough(g,w,h,2600,['#3b3a3d','#67656a','#2e2d30','#7a787c'],.55,1.1);let q=3;const rnd=()=>(q=(q*48271)%2147483647)/2147483647;g.strokeStyle='rgba(24,23,25,.55)';for(let i=0;i<4;i++){g.lineWidth=1.4;g.beginPath();let X=rnd()*w,Y=rnd()*h;g.moveTo(X,Y);for(let j=0;j<7;j++){X+=rnd()*30-15;Y+=rnd()*30-6;g.lineTo(X,Y);}g.stroke();}});
 const hayT=()=>tile('hay',256,256,(g,w,h)=>{g.fillStyle='#b69a4c';g.fillRect(0,0,w,h);rough(g,w,h,1300,['#9b803a','#cfb464','#8a7030'],.6,2.6);for(let i=0;i<9;i++){g.fillStyle='rgba(110,86,34,.26)';g.fillRect(i*29,0,8,h);}});
 const water=()=>tile('water',256,256,(g,w,h)=>{g.fillStyle='#4a5f56';g.fillRect(0,0,w,h);rough(g,w,h,240,['#5f776b','#3a4c45'],.5,9);g.strokeStyle='rgba(200,220,205,.2)';for(let i=0;i<34;i++){g.beginPath();g.moveTo((i*53)%w,(i*37)%h);g.quadraticCurveTo((i*53)%w+14,(i*37)%h-4,(i*53)%w+28,(i*37)%h);g.stroke();}});
 const pat=(c,off)=>{const p=x.createPattern(c,'repeat');if(p.setTransform&&typeof DOMMatrix!=='undefined')p.setTransform(new DOMMatrix([1,0,0,1,off[0],off[1]]));return p;};
 const hash=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);};
 // everything drawn with up = up the road; X,Y = units, screen centre = (cx, cy)
 function world(st,uw,uh){const y0=V.cy-uh/2-60,y1=V.cy+uh/2+60,Y=y=>-(y-V.cy),X=(x0,y)=>x0+S.bend(y)-V.cx;
  // land in 60-unit slices so the road can bend
  const ST=40;for(let y=Math.floor(y0/ST)*ST;y<y1;y+=ST){const land=S.landAt(y),hw=S.halfW(y),hw2=S.halfW(y+ST),cx=X(0,y),cx2=X(0,y+ST),top=Y(y+ST)-1.4,bot=Y(y)+1.4,q=(a,b,c2,d,f)=>{x.fillStyle=f;x.beginPath();x.moveTo(a,bot);x.lineTo(b,bot);x.lineTo(d,top);x.lineTo(c2,top);x.closePath();x.fill();};
   const off=[-V.cx,V.cy%256];x.fillStyle=land==='bridge'?pat(water(),off):land==='field'?pat(hayT(),off):pat(grass(),off);x.fillRect(-uw/2-60,top,uw+120,bot-top);
   if(land==='field')continue;if(land==='town'){q(cx-hw-90,cx-hw,cx2-hw2-90,cx2-hw2,'#8f897c');q(cx+hw,cx+hw+90,cx2+hw2,cx2+hw2+90,'#8f897c');}else if(land!=='bridge'){q(cx-hw-30,cx+hw+30,cx2-hw2-30,cx2+hw2+30,'#9c8a62');q(cx-hw-14,cx+hw+14,cx2-hw2-14,cx2+hw2+14,'#7d7356');}
   q(cx-hw,cx+hw,cx2-hw2,cx2+hw2,pat(asph(),[S.bend(y)-V.cx,V.cy%256]));
   for(const sd of [-1,1])q(cx+sd*(hw-10)-2.5,cx+sd*(hw-10)+2.5,cx2+sd*(hw2-10)-2.5,cx2+sd*(hw2-10)+2.5,'#e8e4d4');if(land==='works'){if(Math.floor(y/ST)%2)q(cx-4,cx+4,cx2-4,cx2+4,'#ff8a1a');}else{q(cx-6,cx-2.5,cx2-6,cx2-2.5,'#e0b43a');if(Math.floor(y/ST)%3)q(cx+2.5,cx+6,cx2+2.5,cx2+6,'#e0b43a');}
   if(land==='bridge'||land==='works')for(const sd of [-1,1]){q(cx+sd*(hw+6)-7,cx+sd*(hw+6)+7,cx2+sd*(hw2+6)-7,cx2+sd*(hw2+6)+7,land==='bridge'?'#a8a298':(Math.floor(y/ST)%2?'#e8e4d4':'#d8472a'));}}
  // trees, poles, houses
  for(let i=Math.floor((y0-200)/120);i<(y1+200)/120;i++){const y=i*120,land=S.landAt(y);if(land==='bridge')continue;for(const sd of [-1,1]){const r=hash(i*2+(sd>0?1:0)),hw=S.halfW(y);const px=X(sd*(hw+(land==='town'?170:115)+r*190),y),py=Y(y+r*90);if(Math.abs(px)>uw/2+110)continue;
    if(land==='town'&&r<.6){const c=['#a9583f','#c9b28a','#7f8a8c','#b98d5c'][i%4<0?0:i%4],w=120,h=100;x.fillStyle='rgba(0,0,0,.3)';x.fillRect(px-w/2+8,py-h/2+10,w,h);x.fillStyle=shade(c,-.25);x.fillRect(px-w/2,py-h/2,w,h);x.fillStyle=c;x.fillRect(px-w/2+6,py-h/2+6,w-12,h/2-6);x.fillStyle=shade(c,-.1);x.fillRect(px-w/2+6,py,w-12,h/2-6);x.fillStyle='#55504a';x.fillRect(px+20,py-30,16,16);}
    else{const R=26+r*26;x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(px+9,py+12,R,0,7);x.fill();for(let k=0;k<3;k++){x.fillStyle=['#33461c','#46602a','#5c7a37'][k];for(let j=0;j<6;j++){const a=j*1.05+i+k,rr2=R*(.62-k*.12);x.beginPath();x.arc(px+Math.cos(a)*rr2-k*3,py+Math.sin(a)*rr2-k*4,R*(.44-k*.06),0,7);x.fill();}}}}}
  // skid marks and stains live in G.fx layer 0
  x.save();x.translate(-V.cx,V.cy);G.fx.draw(x,0);x.restore();
  for(const o of st.obs){if(o.y<y0-80||o.y>y1+80||o.hit&4)continue;x.save();x.translate(X(o.x,o.y),Y(o.y));const k=o.k;
   if(k==='oncoming'||k==='slow'||k==='parked'){if(o.v<0)x.rotate(Math.PI);TA.car(x,o.id%5===3?'pickup':'civ',{col:o.id,t:G.T});}
   else if(k==='truck'){if(o.v<0)x.rotate(Math.PI);TA.car(x,'truck',{t:G.T});}
   else if(k==='hay'){x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(4,6,27,24,0,0,7);x.fill();x.fillStyle='#c9a648';x.beginPath();x.arc(0,0,25,0,7);x.fill();x.strokeStyle='#8f7430';x.lineWidth=2;for(let r=5;r<25;r+=5){x.beginPath();x.arc(0,0,r,0,7);x.stroke();}}
   else if(k==='cow'){x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(4,5,17,27,0,0,7);x.fill();x.fillStyle='#f2eee2';x.beginPath();x.ellipse(0,0,15,25,0,0,7);x.fill();x.fillStyle='#2a211c';x.beginPath();x.ellipse(-5,-6,7,8,.4,0,7);x.ellipse(6,9,6,9,0,0,7);x.fill();x.fillStyle='#d9a894';x.beginPath();x.ellipse(0,-27,6,8,0,0,7);x.fill();}
   else if(k==='barrel'){x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.arc(3,4,14,0,7);x.fill();x.fillStyle='#ff7a1a';x.beginPath();x.arc(0,0,14,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(0,0,9,0,7);x.stroke();x.fillStyle='#c25a10';x.beginPath();x.arc(0,0,4,0,7);x.fill();}
   else if(k==='digger'){x.fillStyle='rgba(0,0,0,.3)';x.fillRect(-26,-32,60,74);x.fillStyle='#2b2a28';x.fillRect(-31,-34,12,68);x.fillRect(19,-34,12,68);x.fillStyle='#e8b21e';x.fillRect(-21,-24,42,52);x.fillStyle='#1b2430';x.fillRect(-14,-14,20,20);x.fillStyle='#b98a14';x.fillRect(6,-60,10,50);x.fillStyle='#55504a';x.fillRect(-1,-72,24,16);}
   else if(k==='oil'){x.fillStyle='rgba(12,10,16,.82)';for(const [a,b,r] of [[0,0,26],[18,9,16],[-17,12,14],[9,-16,13]]){x.beginPath();x.ellipse(a,b,r,r*.8,0,0,7);x.fill();}x.fillStyle='rgba(140,90,200,.25)';x.beginPath();x.ellipse(-6,-4,14,8,.5,0,7);x.fill();}
   else if(k==='ramp'){const g=x.createLinearGradient(0,26,0,-26);g.addColorStop(0,'#5a4028');g.addColorStop(1,'#c99a5c');x.fillStyle=g;x.fillRect(-42,-26,84,52);x.strokeStyle='#3a2817';x.lineWidth=2;for(let i=-3;i<4;i++){x.beginPath();x.moveTo(i*12,-26);x.lineTo(i*12,26);x.stroke();}x.fillStyle='#ffd23f';x.beginPath();x.moveTo(0,-15);x.lineTo(15,4);x.lineTo(-15,4);x.fill();}
   else if(k==='can'||k==='wrench'){const b=1+Math.sin(G.T*6)*.1;x.scale(b,b);x.fillStyle=k==='can'?'rgba(80,180,255,.3)':'rgba(120,255,140,.3)';x.beginPath();x.arc(0,0,25,0,7);x.fill();G.text(k==='can'?'🔵':'🔧',0,1,24);if(k==='can')G.text('N',0,2,17,{col:'#fff'});}
   else if(k==='sign'){x.fillStyle='rgba(0,0,0,.3)';x.fillRect(-46,-2,96,18);x.fillStyle='#6a5236';x.fillRect(-36,-3,6,8);x.fillRect(30,-3,6,8);x.fillStyle='#e8dcc0';x.fillRect(-48,-10,96,12);x.fillStyle=['#c0392b','#27607a','#c98a1e'][o.id%3];x.fillRect(-48,-10,96,4);G.text(['BIG KAHUNA','RED APPLE','TEXAS CHILI'][o.id%3],0,-2,9,{f:G.BODY,w:900,col:'#2a1a10'});}
   else if(k==='stand'){x.fillStyle='rgba(0,0,0,.3)';x.fillRect(-28,-18,68,50);for(let i=0;i<6;i++){x.fillStyle=i%2?'#fff':'#d8322a';x.fillRect(-34+i*11.4,-24,11.4,48);}}
   x.restore();}
  // the cars
  const w=S.white(st),mast=st.acts[st.k]==='mast',ord=[0,1].sort((a,b)=>(st.cars[a].air||0)-(st.cars[b].air||0));
  for(const i of ord){const c=st.cars[i],isW=i===w,hgt=c.air>0?Math.sin(Math.PI*(1-c.air/.85))*.32:0,px=X(c.x,c.y),py=Y(c.y);if(hgt){x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(px+hgt*60,py+hgt*90,24,46,0,0,7);x.fill();}
   x.save();x.translate(px,py);x.rotate(c.ang+Math.atan((S.bend(c.y+40)-S.bend(c.y-40))/80));x.scale(1+hgt,1+hgt);const own=s.players[i].character;
   muscle(x,isW?'white':'black',{dmg:1-c.hp/100,t:G.T,brake:c.vy<S.BASE-60,face:true,G,id:own,mood:c.spun>0?'horror':c.hit>0?'angry':'normal',nitro:c.burn});
   if(isW&&mast&&st.res!=='fall'){// Zoë on the hood, a belt in each hand
    const g=st.grip/100,sw=clamp(c.vx*.05,-11,11)*(1.3-g),yy=-33+(1-g)*4;x.strokeStyle='#caa24a';x.lineWidth=2;for(const sd of [-1,1]){x.beginPath();x.moveTo(sd*17,-16);x.lineTo(sw+sd*9,yy-1);x.stroke();}x.save();x.translate(sw,yy);x.rotate(sw*.045);x.strokeStyle='#2c4a86';x.lineWidth=6;x.lineCap='round';const kick=Math.sin(G.T*(14-10*g))*(1-g)*9;x.beginPath();x.moveTo(-3,3);x.lineTo(-6+kick,-17);x.moveTo(3,3);x.lineTo(6+kick*.7,-17);x.stroke();x.strokeStyle='#e6b690';x.lineWidth=4;x.beginPath();x.moveTo(-5,8);x.lineTo(-10,0);x.moveTo(5,8);x.lineTo(10,0);x.stroke();x.fillStyle='#8f2430';rr(x,-7,0,14,14,5);x.fill();x.rotate(Math.PI-c.ang*.5);G.face('dp-zoe-bell',0,-17,14,{mood:g<.35?'horror':g<.65?'think':'win'});x.restore();}
   x.restore();
   // whose car
   const col=PCOL[i];x.fillStyle=col;x.beginPath();x.moveTo(px,py-66);x.lineTo(px-7,py-78);x.lineTo(px+7,py-78);x.fill();
   if(c.hp<45&&Math.random()<.5)G.fx.smoke(c.x+S.bend(c.y)+Math.sin(c.ang)*40,-c.y-Math.cos(c.ang)*40,{n:1,col:c.hp<20?'rgba(30,28,28,.6)':'rgba(190,190,190,.45)',size:16,speed:20,life:.7,layer:1});}
  x.save();x.translate(-V.cx,V.cy);G.fx.draw(x,1);x.restore();
 }
 function draw(x,W,H,st){const side=W>H*1.12,long=side?W:H,cross=side?H:W;V.k=cross/660;const uh=long/V.k,uw=660,a=st.cars[0],b=st.cars[1],mid=(a.y+b.y)/2,sp=Math.abs(a.y-b.y),zoom=clamp((uh*.62)/Math.max(uh*.62,sp+190),.62,1);P.z=lerp(P.z??1,zoom,.06);const k=V.k*P.z,ty=mid+uh*.12/P.z;V.cy=Math.abs(ty-V.cy)>900?ty:lerp(V.cy,ty,.2);const tx=S.bend(V.cy);V.cx=lerp(V.cx,tx,.25);const [sx,sy]=G.shakeXY();
  x.save();x.translate(W/2+sx,H/2+sy);G.fx.rot=side?-Math.PI/2:0;if(side)x.rotate(Math.PI/2);x.scale(k,k);world(st,uw/P.z,uh/P.z);x.restore();
  filmOverlay(x,W,H,G.T,{grain:.35,vignette:.5});hud(x,W,H,st);}
 function hud(x,W,H,st){const w=S.white(st),mast=st.acts[st.k]==='mast',tall=H>W,bw=Math.min(W*.44,230),y0=tall?8:8;
  for(const i of [0,1]){const c=st.cars[i],X=i?W-bw-8:8,Y=i&&true?G.top+4:G.top+4;G.box(X,Y,bw,50,{r:12,fill:'rgba(12,9,8,.8)',line:PCOL[i]});G.face(s.players[i].character,X+(i?bw-24:24),Y+22,30,{mood:c.spun>0?'horror':'normal'});const tx=i?X+bw-48:X+48,al=i?'right':'left';G.text(G.NAMES[i],tx,Y+13,15,{al,col:PCOL[i],max:bw-120});G.text(String(st.score[i]),i?X+10:X+bw-10,Y+14,21,{al:i?'left':'right'});
   G.bar(i?X+8:X+48,Y+25,bw-56,9,c.hp/100,c.hp>50?'#7ddc6a':c.hp>25?'#ffb03a':'#ff4a3a',{rtl:!!i});for(let n=0;n<c.nit;n++){x.fillStyle='#5ab4ff';x.beginPath();x.arc(i?X+bw-54-n*12:X+54+n*12,Y+42,4.2,0,7);x.fill();}G.small(i===w?(mast?'CHALLENGER':'HUNTER'):(mast?'STUNTMAN MIKE':'MIKE, RUNNING'),i?X+10:X+bw-10,Y+42,9,{al:i?'left':'right'});}
  if(mast){const gw=Math.min(W*.6,300),gy=G.top+62;G.bar(W/2-gw/2,gy+12,gw,14,st.grip/100,st.grip>55?'#ffe27a':st.grip>28?'#ff9a3a':'#ff3a2a');G.text('ZOË’S GRIP',W/2,gy+4,15,{edge:'#000'});}
  else{const gy=G.top+62;G.text(`WRECK MIKE’S CAR`,W/2,gy+8,17,{edge:'#000',col:'#ff8a5a'});}
  const left=Math.max(0,Math.ceil(st.len-st.t));G.text(String(left),W/2,26,30,{edge:'#000',col:left<=5?'#ff5a4a':'#fff'});
  if(st.phase==='end'){const r=st.res,ti=r==='fall'?'ZOË’S OFF THE HOOD!':r==='wreck'?'DOWN GOES MIKE!':mast?'SHE HELD ON!':'MIKE GETS AWAY!',who=r==='fall'?1-w:r==='wreck'?w:mast?w:1-w;const k=ease(Math.min(1,st.pt*4));x.save();x.translate(W/2,H*.42);x.scale(2-k,2-k);x.globalAlpha=k;G.text(ti,0,0,Math.min(W*.1,64),{edge:'#000',col:'#ffe27a',max:W*.92});G.text(`${G.NAMES[who]} +400`,0,Math.min(W*.1,64)*.95,24,{edge:'#000',col:PCOL[who]});x.restore();}
  if(st.phase==='intro'||st.phase==='go'&&st.t<1.8){const t=st.phase==='intro'?st.pt:1.2+st.t;x.save();x.globalAlpha=Math.min(1,(3-t)*2);const iy=H*(H>W?.27:.36);G.text(`REEL ${st.k+1}`,W/2,iy,22,{edge:'#000',col:'#ffd23f'});G.text(mast?'SHIP’S MAST':'GOTCHA',W/2,iy+34,Math.min(W*.12,56),{edge:'#000'});G.small(mast?`${G.names[w]} keeps Zoë on the hood. ${G.names[1-w]} is Mike: shake her off.`:`${G.names[w]} hunts. ${G.names[1-w]} is Mike: stay alive.`,W/2,iy+70,15,{edge:'#000',max:W*.94});x.restore();}
  if(say&&(say.t-=G.real)>0){const c=st.cars[say.i];void c;G.text(say.text,W/2,H*.72,Math.min(W*.06,24),{edge:'#000',col:say.col||'#fff',max:W*.92});}void y0;}
 const LINES={hit:['Ladies... that was fun.','Lookit!','Whoa, Nelly!','You’re gonna have to start gettin’ scared. Immediately.'],w:['Get that bastard!','Hold on, Zoë!','I’m okay! I’M OKAY!','Now it’s our turn.']};
 const onEvent=e=>{const st=G.driver.state,[n,i]=e,at=(X,Y)=>[X+S.bend(Y),-Y],w=S.white(st);
  if(n==='hit'){const [,,d,X,Y,why]=e,[a,b]=at(X,Y);if(d>=1){sfx.play(d>12?'crash':'metal',{v:clamp(d/14,.35,1),p:.8+Math.random()*.4,gap:.05});G.fx.burst(a,b,{n:6+d,col:['#fff3c0','#ffb03a','#fff'],speed:260,size:3,shape:'spark',life:.4,layer:1});if(d>4){G.fx.burst(a,b,{n:4,col:['#888','#333',i===w?'#ece8dc':'#17171b'],speed:150,size:5,shape:'shard',life:.8,layer:1});G.fx.text(a+30,b,'-'+d,{size:26,col:PCOL[1-i],vy:-70,layer:1});G.shake(Math.min(14,d*.7));}if(d>8&&why==='ram'){G.stop(45);if(Math.random()<.3)say={i,text:'“'+(i===w?LINES.hit:LINES.w)[Math.floor(Math.random()*4)]+'”',t:1.7,col:'#ffe9b0'};}if(G.np>1||i===G.me)G.vib(Math.min(40,d*2));}}
  else if(n==='ram')sfx.play('whoosh',{p:.7});else if(n==='nitro'){sfx.play('rocket');sfx.play('flame');}else if(n==='scrape'){const [,,X,Y]=e,[a,b]=at(X,Y);G.fx.burst(a,b,{n:3,col:['#ffe27a','#ff9a3a'],speed:200,size:2.5,shape:'spark',life:.3,ang:Math.PI/2,spread:1.2,layer:1});sfx.play('skid',{v:.4,p:1.5,gap:.16});}
  else if(n==='spin'){sfx.play('skid');const [a,b]=at(e[2],e[3]);G.fx.text(a,b-60,'SPINOUT!',{size:34,col:'#ff8a5a',layer:1});G.fx.smoke(a,b,{n:10,size:26,layer:1});}else if(n==='smash'){const [,,k,X,Y]=e,[a,b]=at(X,Y);const M={hay:['#c9a648','#e8cc74'],barrel:['#ff7a1a','#fff'],sign:['#e8dcc0','#c0392b','#6a5236'],stand:['#d8322a','#fff'],cow:['#f2eee2','#2a211c']};if(M[k])G.fx.burst(a,b,{n:20,col:M[k],speed:260,size:7,shape:'shard',life:.9,layer:1});sfx.play(k==='hay'?'land':k==='cow'?'growl':k==='sign'||k==='stand'?'crate':'crash');}
  else if(n==='oil')sfx.play('squish');else if(n==='jump'){sfx.play('jump',{p:.6});const [a,b]=at(e[2],e[3]);G.fx.text(a,b-50,'+40 AIR!',{size:26,col:'#ffe27a',layer:1});}else if(n==='pick')sfx.play('power');else if(n==='blow'){sfx.play('boom');G.shake(12);const [a,b]=at(e[3],e[4]);G.fx.burst(a,b,{n:30,col:['#ffd23f','#ff7a1a','#fff'],speed:300,size:8,glow:true,layer:1});G.fx.text(a,b-60,'BLOWN! +150',{size:32,col:PCOL[1-i],layer:1});}
  else if(n==='fall'){sfx.play('screech');const [a,b]=at(e[2],e[3]);const t0=G.T;G.fx.draw1((g,k)=>{g.translate(a+k*120,b+k*160);g.rotate(k*11);drawBody(g,require('src/engines/dd/body.js').P.fall,{x:0,y:26,k:.55*(1+Math.sin(k*Math.PI)*.6),o:{shirt:'#8f2430',pants:'#2c4a86',skin:'#e6b690',shoe:'#222',belt:'#222'},shadow:false});G.face('dp-zoe-bell',0,-26,18,{mood:'horror'});},1.3,{layer:1});void t0;G.stop(140);G.slow(.3,.9);}
  else if(n==='act'){sfx.play(e[1]==='time'?'bell':'bigboom');G.shake(12);if(e[1]==='wreck'){const c=st.cars[1-w],[a,b]=at(c.x,c.y);for(let q=0;q<3;q++)G.fx.burst(a,b,{n:34,col:['#ffd23f','#ff7a1a','#fff','#333'],speed:380,size:10,glow:q<2,life:1,layer:1});G.fx.smoke(a,b,{n:16,size:50,col:'rgba(40,36,34,.7)',layer:1,life:1.6});G.stop(120);G.slow(.35,.9);}}};
 const step=st=>{const me=G.net?G.me:0,c=st.cars[me],o=st.cars[1-me];eng.set({f:44+c.vy*.085+(c.burn>0?26:0),v:.05,cut:520+c.vy*.9});skid.set({f:1300+Math.abs(c.vx),v:c.spun>0||Math.abs(c.vx)>330||o.spun>0?.07:.0001});if(st.phase==='go'&&Math.random()<.6)for(const i of [0,1]){const q=st.cars[i];if(q.dirt||q.spun>0||Math.abs(q.ang)>.3){const Y=-q.y+40,X0=q.x+S.bend(q.y);G.fx.smoke(X0,Y,{n:1,col:q.dirt?'rgba(196,170,110,.5)':'rgba(220,220,220,.4)',size:18,speed:30,life:.6,layer:1});}}};
 G.countY=.56;
 await G.run(async()=>{
  film=0;await G.play({pad:false,tap(){if(this.t>.6)this.end();},frame(){film=this.t;if(this.t>2.4||G.st.fast)this.end();},draw(x,W,H){x.fillStyle='#000';x.fillRect(0,0,W,H);titleCard(x,W,H,this.t,{chapter:1,title:'Ship’s Mast',sub:'Death Proof',life:2.4});}});
  const acts=G.board?['mast','mast']:['mast','gotcha','mast','gotcha'];
  const sim=G.board?{...S,init:(seed,o)=>{const st=S.init(seed,o);return st;}}:S;
  const side=()=>s.W>s.H*1.12;
  const st=await versus(G,{sim,opts:{acts:G.board?['mast','gotcha','mast','gotcha']:acts,act:G.board?16:35},pad:{stick:'on',buttons:[{id:'ram',label:'RAM',col:'#ff6a4a',keys:[['f',' '],['.','enter']],k:1.12},{id:'nitro',label:'NITRO',col:'#5ab4ff',keys:[['g'],['/']]}]},map:(i,o)=>side()&&!(G.cpu&&i===1)?{x:o.y,y:-o.x,b:o.b}:o,bot:S.bot,draw,onEvent,step,count:3,over:.4});
  eng.stop();skid.stop();const [a,b]=st.score;sfx.play('win');G.finish([a,b],`Death Proof · ${G.names[0]} ${a}, ${G.names[1]} ${b}`);});
}
Object.assign(exports,{deathProof,muscle});
