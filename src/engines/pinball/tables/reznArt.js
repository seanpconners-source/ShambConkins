// REZN art, in table millimetres: a night by the sea in deep indigo, violet and teal, with the moon's cream and a little fire. Up top the
// moon pool (a still lake in a ring of black mountains), in the middle a stairway down to the monolith, below the black water and somebody
// with a moon for a head sitting on it. The SAX (overlay) is drawn every frame over its hidden carry rail and glows where the ball is in it;
// the MOON (toy) shows its phase; at HIGH TIDE the sea climbs over the whole table (overlay). Drop-in pictures (imgs) win everywhere.
const {seededRandom}=require("src/utils.js");
const {drawCover,drawToy}=require("src/engines/pinball/dropins.js");
const TAU=Math.PI*2,PI=Math.PI;
function playfieldPath(x){x.beginPath();x.moveTo(12,1067);x.lineTo(12,256);x.arc(256,256,244,PI,TAU);x.lineTo(500,1067);x.closePath();}
const lift=(p,k=.22)=>[p[0]-(p[2]||0)*k*.35,p[1]-(p[2]||0)*k];
const glow=(x,cx,cy,r,c,a=.6)=>{const g=x.createRadialGradient(cx,cy,1,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.globalAlpha=a;x.globalCompositeOperation='lighter';x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.restore();};
// the moon's face; k = how much of it is lit (0..1), waxing from the right
function moonFace(x,cx,cy,r,k=1){x.save();x.translate(cx,cy);const dark=x.createRadialGradient(-r*.3,-r*.3,1,0,0,r);dark.addColorStop(0,'#3a3560');dark.addColorStop(1,'#120e2a');x.fillStyle=dark;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();
 x.save();x.beginPath();x.arc(0,0,r,-PI/2,PI/2);const e=(1-2*k)*r;x.ellipse(0,0,Math.max(.01,Math.abs(e)),r,0,PI/2,-PI/2,e>0);x.closePath();x.clip();
 const g=x.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05);g.addColorStop(0,'#fffdf0');g.addColorStop(.55,'#f0e4bc');g.addColorStop(1,'#b39a72');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();
 for(const [a,b,c] of [[-.3,-.2,.24],[-.62,-.3,.07],[.1,.68,.09],[.66,.28,.08],[-.34,-.64,.07],[.14,-.2,.06],[.28,.1,.3],[-.1,.42,.18],[.42,-.42,.14],[-.55,.22,.13],[.05,-.6,.11]]){x.fillStyle='rgba(140,112,84,.42)';x.beginPath();x.arc(a*r,b*r,c*r,0,TAU);x.fill();x.fillStyle='rgba(255,250,230,.35)';x.beginPath();x.arc(a*r-c*r*.2,b*r-c*r*.25,c*r*.7,0,TAU);x.fill();}
 x.restore();x.strokeStyle='rgba(255,248,220,.5)';x.lineWidth=.8;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();x.restore();}
const stars=(x,x0,y0,w,h,n,seed)=>{const r=seededRandom(seed);for(let i=0;i<n;i++){const s=.5+r()*1.2;x.fillStyle=`rgba(${220+r()*35|0},${215+r()*30|0},255,${.25+r()*.7})`;x.beginPath();x.arc(x0+r()*w,y0+r()*h,s*.6,0,TAU);x.fill();}};
const ridge=(x,y,h,c,seed,x0=0,x1=514)=>{const r=seededRandom(seed);x.fillStyle=c;x.beginPath();x.moveTo(x0,y+80);x.lineTo(x0,y);let px=x0;while(px<x1){const w=16+r()*34,up=h*(.35+r()*.65);x.lineTo(px+w*.45,y-up);x.lineTo(px+w*.62,y-up*.72);x.lineTo(px+w,y-r()*h*.18);px+=w;}x.lineTo(x1,y+80);x.fill();};
// still water: bands of light under a light at lx
const water=(x,x0,y0,w,h,lx,c1,c2,seed)=>{const g=x.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(x0,y0,w,h);const r=seededRandom(seed);for(let i=0;i<h/2.1;i++){const y=y0+i*2.1+r()*1.5,k=i*2.1/h,ww=(6+r()*26)*(1+k*2.2),cx=lx+(r()-.5)*(26+k*110);x.fillStyle=`rgba(244,232,200,${(.34-k*.22)*r()})`;x.fillRect(cx-ww/2,y,ww,.9);x.fillStyle=`rgba(90,220,220,${.12*r()})`;x.fillRect(x0+r()*w,y,20+r()*46,.7);}};
// somebody with a moon for a head, sitting cross-legged on the water (feet at 0,0, about 104 tall)
function sitter(x,t=0){x.save();const bob=Math.sin(t*1.4)*1.6;x.translate(0,bob);x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.ellipse(0,5-bob,50,8,0,0,TAU);x.fill();for(let i=1;i<4;i++){x.strokeStyle=`rgba(244,232,200,${.4-i*.1})`;x.lineWidth=.9;x.beginPath();x.ellipse(0,5-bob,40+i*11+Math.sin(t*2)*2,6+i*2.4,0,0,TAU);x.stroke();}
 const g=x.createLinearGradient(-40,-60,44,0);g.addColorStop(0,'#8a6cff');g.addColorStop(.5,'#4a2fb0');g.addColorStop(1,'#1a0f4a');x.fillStyle=g;x.beginPath();x.moveTo(-46,0);x.quadraticCurveTo(-50,-12,-26,-16);x.quadraticCurveTo(-24,-44,-13,-56);x.quadraticCurveTo(0,-62,13,-56);x.quadraticCurveTo(24,-44,26,-16);x.quadraticCurveTo(50,-12,46,0);x.quadraticCurveTo(0,8,-46,0);x.fill();x.strokeStyle='rgba(200,184,255,.6)';x.lineWidth=1;x.stroke();
 x.strokeStyle='rgba(20,10,60,.75)';x.lineWidth=1.6;for(const s of [-1,1]){x.beginPath();x.moveTo(s*12,-52);x.quadraticCurveTo(s*24,-36,s*12,-20);x.quadraticCurveTo(s*4,-16,0,-17);x.stroke();x.beginPath();x.moveTo(s*26,-15);x.quadraticCurveTo(s*10,-6,s*-6,-3);x.stroke();}
 x.fillStyle='#e8c49a';x.beginPath();x.ellipse(0,-17,9,4.4,0,0,TAU);x.fill();x.fillStyle='#34e0d8';x.beginPath();x.arc(0,-22,3.2,0,TAU);x.fill();glow(x,0,-22,15,'rgba(52,224,216,.9)',.8);
 x.fillStyle='#e8c49a';x.fillRect(-4,-64,8,9);glow(x,0,-82,46,'rgba(255,240,200,.55)',.8);moonFace(x,0,-82,21,1);x.strokeStyle='rgba(90,66,44,.8)';x.lineWidth=1.3;for(const s of [-1,1]){x.beginPath();x.arc(s*7.5,-82,4.2,.25,PI-.25);x.stroke();}x.beginPath();x.arc(0,-75,4,.3,PI-.3);x.stroke();x.restore();}
function logo(x,cx,cy,size,imgs){if(imgs?.logo){const w=size*7,h=w*imgs.logo.height/imgs.logo.width;x.drawImage(imgs.logo,cx-w/2,cy-h/2,w,h);return;}
 x.save();x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const L=[...'REZN'],step=size*1.02,g=x.createLinearGradient(0,-size*.5,0,size*.5);g.addColorStop(0,'#fff6dc');g.addColorStop(.45,'#ffb46a');g.addColorStop(.75,'#d85cff');g.addColorStop(1,'#5a4bff');x.font=`900 ${size}px "Righteous","Arial Black",Impact,sans-serif`;
 L.forEach((c,i)=>{const X=cx+(i-1.5)*step,Y=cy+Math.sin(i*1.4)*size*.05;x.save();x.translate(X,Y);x.scale(1.14,1);x.lineWidth=size*.26;x.strokeStyle='#0a0722';x.strokeText(c,0,0);x.lineWidth=size*.1;x.strokeStyle='#34e0d8';x.strokeText(c,0,0);x.fillStyle=g;x.fillText(c,0,0);x.restore();});x.restore();}

// ---- the saxophone over its rail: a bell at the shot, a tapering brass body with keys, a bent neck, the mouthpiece over the pool
function drawSax(x,def,w,t){const r=def.rails.find(q=>q.id==='horn');if(!r)return;const P=r.pts.map(p=>lift(p)),N=P.length,rail=w?.rails.find(q=>q.id==='horn'),inside=(w?.balls||[]).filter(b=>b.state==='rail'&&b.rail.r===rail).map(b=>b.rail.s/rail.len),held=(w?.balls||[]).some(b=>b.state==='held'&&b.hold?.hole.id==='bell'),W=k=>17-13.4*Math.min(1,k*1.12);
 const L=[],Q=[];for(let i=0;i<N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,k=i/(N-1);let wd=W(k);for(const s of inside){const d=(k-s)*rail.len/22;wd+=3.4*Math.exp(-d*d);}L.push([P[i][0]+nx*wd,P[i][1]+ny*wd]);Q.push([P[i][0]-nx*wd,P[i][1]-ny*wd]);}
 const body=(dx=0,dy=0)=>{x.beginPath();L.forEach((p,i)=>i?x.lineTo(p[0]+dx,p[1]+dy):x.moveTo(p[0]+dx,p[1]+dy));for(let i=N-1;i>=0;i--)x.lineTo(Q[i][0]+dx,Q[i][1]+dy);x.closePath();};
 x.save();x.lineJoin='round';x.fillStyle='rgba(0,0,0,.42)';body(7,9);x.fill();const g=x.createLinearGradient(P[0][0]-22,0,P[0][0]+24,0);g.addColorStop(0,'#7a4a10');g.addColorStop(.28,'#ffe9a0');g.addColorStop(.5,'#f0a52a');g.addColorStop(.8,'#a8640e');g.addColorStop(1,'#5a3206');x.fillStyle=g;body();x.fill();x.strokeStyle='#4a2804';x.lineWidth=1.2;x.stroke();
 for(const s of inside){const q=P[Math.min(N-1,Math.round(s*(N-1)))];glow(x,q[0],q[1],40,'rgba(255,220,120,1)',.95);}
 // keys, rods, pads that hop as the ball goes by
 x.strokeStyle='#fff2c0';x.lineWidth=1.6;x.beginPath();for(let i=6;i<N-22;i++){const p=[P[i][0]*.42+Q[i][0]*.58,P[i][1]*.42+Q[i][1]*.58];i===6?x.moveTo(...p):x.lineTo(...p);}x.stroke();
 for(let j=0;j<7;j++){const i=Math.round(8+j*(N*.6-8)/7),q=P[i],k=i/(N-1),near=inside.some(s=>Math.abs(s-k)<.09),rr=5.6-j*.42;x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.arc(q[0]+1.6,q[1]+2,rr,0,TAU);x.fill();const kg=x.createRadialGradient(q[0]-2,q[1]-2-(near?3:0),.5,q[0],q[1]-(near?3:0),rr);kg.addColorStop(0,near?'#ffffff':'#fff8dc');kg.addColorStop(1,near?'#34e0d8':'#d08a1a');x.fillStyle=kg;x.beginPath();x.arc(q[0],q[1]-(near?3:0),rr,0,TAU);x.fill();x.strokeStyle='#6a3e08';x.lineWidth=.8;x.stroke();}
 // mouthpiece
 {const a=P[N-1],b=P[N-5],an=Math.atan2(a[1]-b[1],a[0]-b[0]);x.save();x.translate(a[0],a[1]);x.rotate(an);x.fillStyle='#14121c';x.beginPath();x.moveTo(-14,-4.6);x.lineTo(3,-3);x.quadraticCurveTo(8,0,3,3);x.lineTo(-14,4.6);x.fill();x.fillStyle='#c8d0dc';x.fillRect(-11,-5,2.4,10);x.fillRect(-6,-4.6,2.4,9.2);x.restore();if(inside.some(s=>s>.7))for(let i=0;i<5;i++){const k=(t*2.4+i*.2)%1;x.fillStyle=['#ffd87a','#34e0d8','#d85cff'][i%3];x.globalAlpha=1-k;x.font='bold 13px Georgia,serif';x.fillText(i%2?'♪':'♫',a[0]-6-k*44,a[1]-6-Math.sin(k*5+i)*12-k*14);x.globalAlpha=1;}}
 // the bell, wide open toward the player
 const by=552,open=held?1.12+.06*Math.sin(t*30):1;x.translate(386,by);x.scale(open,open);const bg=x.createRadialGradient(-8,-6,2,0,0,32);bg.addColorStop(0,'#fff6cc');bg.addColorStop(.5,'#f2ac34');bg.addColorStop(1,'#6a3c08');x.fillStyle=bg;x.beginPath();x.ellipse(0,0,25,19,0,0,TAU);x.fill();x.strokeStyle='#4a2804';x.lineWidth=1.2;x.stroke();const ig=x.createRadialGradient(0,-3,2,0,2,20);ig.addColorStop(0,'#0a0510');ig.addColorStop(.7,'#3a1c06');ig.addColorStop(1,'#a8640e');x.fillStyle=ig;x.beginPath();x.ellipse(0,2,19,14,0,0,TAU);x.fill();x.restore();}

const art={
 plastic:'#7a5cff',sling:'#2a1c7a',drop:'#ff8a4a',flipper:'#f4f1ea',flipperRubber:'#34e0d8',flipperText:'REZN',postGlow:'#8f74ff',
 base(x,def,imgs={}){
  x.fillStyle='#05030f';x.fillRect(0,0,def.W,def.H);x.save();playfieldPath(x);x.clip();
  if(imgs.playfield){drawCover(x,imgs.playfield,0,0,def.W,def.H,'stretch');x.restore();return;}
  // sky → the pool in its mountains
  const g=x.createLinearGradient(0,0,0,300);g.addColorStop(0,'#0a0628');g.addColorStop(.45,'#241466');g.addColorStop(.8,'#6a2f9c');g.addColorStop(1,'#d85c8a');x.fillStyle=g;x.fillRect(0,0,514,300);stars(x,10,6,490,190,240,11);
  for(let i=0;i<7;i++){x.strokeStyle=`rgba(190,170,255,${.2-i*.024})`;x.lineWidth=1.4;x.beginPath();x.arc(236,196,52+i*24,0,TAU);x.stroke();}
  // the moon's track, a dotted arc
  x.save();x.setLineDash([1.5,7]);x.lineCap='round';x.strokeStyle='rgba(244,236,207,.8)';x.lineWidth=2;x.beginPath();for(let i=0;i<=20;i++){const u=i/10-1;x.lineTo(236+u*80,196+u*u*14);}x.stroke();x.restore();
  ridge(x,268,74,'#3a1f78',5);ridge(x,280,46,'#1c0f48',9);
  water(x,0,276,514,170,236,'#4a2a86','#0c1a4a',3);
  // the shore, then the stair field down the middle
  {const s=x.createLinearGradient(0,430,0,700);s.addColorStop(0,'#12245e');s.addColorStop(.3,'#2a1c7c');s.addColorStop(1,'#120c44');x.fillStyle=s;x.fillRect(0,440,514,300);}
  const rr=seededRandom(33);for(let i=0;i<34;i++){const a=i/34*TAU;x.strokeStyle=`rgba(${i%2?'216,92,255':'52,224,216'},.13)`;x.lineWidth=3+rr()*7;x.beginPath();x.moveTo(260+Math.cos(a)*40,520+Math.sin(a)*46);x.lineTo(260+Math.cos(a)*300,520+Math.sin(a)*300);x.stroke();}
  // THE DESCENT: steps going down into the dark, the monolith's glow at the end
  x.save();x.beginPath();x.moveTo(238,604);x.lineTo(238,438);x.lineTo(260,416);x.lineTo(282,438);x.lineTo(282,604);x.closePath();x.clip();for(let i=0;i<9;i++){x.fillStyle=`rgb(${64-i*7},${44-i*5},${118-i*13})`;x.fillRect(230,604-i*20-20,60,20);x.fillStyle='rgba(200,190,255,.25)';x.fillRect(230,604-i*20-1.4,60,1.4);}glow(x,260,446,46,'rgba(255,138,74,1)',.9);x.restore();
  x.save();x.translate(260,398);x.fillStyle='#0a0718';x.beginPath();x.moveTo(-13,20);x.lineTo(-9,-20);x.lineTo(7,-24);x.lineTo(13,20);x.fill();x.strokeStyle='#ff8a4a';x.lineWidth=1.2;x.stroke();x.fillStyle='#ffb46a';x.beginPath();x.ellipse(0,-4,5,3,0,0,TAU);x.fill();x.fillStyle='#0a0718';x.beginPath();x.arc(0,-4,1.7,0,TAU);x.fill();x.restore();
  const lab=(s,X,Y,c,z=7,rot=0)=>{x.save();x.translate(X,Y);x.rotate(rot);x.fillStyle=c;x.font=`bold ${z}px "Arial Black",Arial`;x.textAlign='center';x.fillText(s,0,0);x.restore();};
  lab('T H E   D E S C E N T',226,520,'rgba(244,236,207,.8)',6.5,-PI/2);lab('M O O N   P O O L',236,264,'rgba(255,248,224,.75)',7.5);lab('UNDERTOW',39,420,'rgba(120,240,236,.8)',6,-PI/2);lab('ONE WAY DOWN',437,480,'rgba(190,176,255,.8)',6,PI/2);
  // lower sea: black water, the infinite dream
  water(x,0,668,514,400,236,'#141048','#03020a',21);
  for(let i=0;i<10;i++){x.strokeStyle=`rgba(${[216,92,255]},${.32-i*.026})`;x.lineWidth=2.4-i*.14;x.beginPath();for(let k=0;k<=72;k++){const a=k/72*TAU,R2=48+i*13+Math.sin(a*6+i*.7)*3.4;x.lineTo(236+Math.cos(a)*R2,716+Math.sin(a)*R2*.94);}x.closePath();x.stroke();}
  glow(x,236,716,64,'rgba(216,92,255,.8)',.55);glow(x,372,712,46,'rgba(255,194,74,1)',.55);
  // the temple by its saucer
  x.save();x.translate(372,712);for(let i=0;i<5;i++){x.strokeStyle=`rgba(255,194,74,${.7-i*.12})`;x.lineWidth=1.4;x.strokeRect(-19-i*5,-19-i*5,38+i*10,38+i*10);}x.restore();
  logo(x,250,112,imgs.logo?17:36,imgs);
  if(imgs.character){const w=112,h=w*imgs.character.height/imgs.character.width;x.drawImage(imgs.character,236-w/2,838-h*.5,w,h);}else drawCharacter(x);
  for(const [ax,ay,c] of [[72,700,'#34e0d8'],[400,752,'#34e0d8'],[31,760,'#ff5a3c'],[441,760,'#ff5a3c']]){x.fillStyle=c;x.globalAlpha=.3;x.beginPath();x.moveTo(ax,ay+30);x.lineTo(ax-9,ay);x.lineTo(ax+9,ay);x.fill();x.globalAlpha=1;}
  x.restore();x.save();x.strokeStyle='rgba(143,116,255,.6)';x.lineWidth=1.2;x.beginPath();x.moveTo(20,872);x.lineTo(20,256);x.arc(256,256,236,PI,TAU);x.lineTo(492,300);x.stroke();x.restore();},
 over(x,def,imgs={}){
  x.save();x.beginPath();x.moveTo(12,880);x.lineTo(110,976);x.lineTo(168,1004);x.lineTo(304,1004);x.lineTo(362,976);x.lineTo(460,880);x.lineTo(460,1067);x.lineTo(12,1067);x.closePath();
  if(imgs.apron){x.save();x.clip();drawCover(x,imgs.apron,12,880,448,187);x.restore();x.strokeStyle='#5d5a66';x.lineWidth=2;x.stroke();x.restore();}
  else{const g=x.createLinearGradient(0,900,0,1067);g.addColorStop(0,'#2a1c7a');g.addColorStop(1,'#07041a');x.fillStyle=g;x.fill();x.save();x.clip();for(let i=0;i<9;i++){x.strokeStyle=`rgba(52,224,216,${.4-i*.036})`;x.lineWidth=1.2;x.beginPath();for(let k=0;k<=60;k++)x.lineTo(12+k*7.5,962+i*13+Math.sin(k*.5+i*.9)*3.4);x.stroke();}x.restore();x.strokeStyle='#34e0d8';x.lineWidth=2;x.stroke();
   for(const [cx,title,l1,l2] of [[96,'REZN','3 BALLS PER GAME','R-E-Z-N OPENS THE MONOLITH'],[376,'8 HITS: FULL MOON','LET IT TAKE THE BALL','AND THE TIDE COMES IN']]){x.fillStyle='rgba(0,0,0,.5)';x.fillRect(cx-54,1014,112,40);x.fillStyle='#f6eedc';x.fillRect(cx-56,1012,112,40);x.fillStyle='#2a1c7a';x.fillRect(cx-56,1012,112,9);x.fillStyle='#fff';x.font='bold 6px Arial';x.textAlign='center';x.fillText(title,cx,1019);x.fillStyle='#1a1a1a';x.font='6px Arial';x.fillText(l1,cx,1032);x.fillText(l2,cx,1042);}
   logo(x,236,1030,17,null);x.restore();}
  x.fillStyle='#18161c';x.fillRect(460,1050,40,17);},
 // the water over everything at high tide, and the sax above the balls it carries
 overlay(x,def,w,t){drawSax(x,def,w,t);const k=w?.parts?.water?.angle||0;if(k>.01){const top=1067-k*1090;x.save();playfieldPath(x);x.clip();const g=x.createLinearGradient(0,top,0,1067);g.addColorStop(0,'rgba(60,210,226,.34)');g.addColorStop(.25,'rgba(28,110,190,.3)');g.addColorStop(1,'rgba(12,30,110,.42)');x.fillStyle=g;x.beginPath();x.moveTo(0,1067);for(let i=0;i<=26;i++)x.lineTo(i*20,top+Math.sin(i*.8+t*2.4)*5+Math.sin(i*.37-t*1.7)*4);x.lineTo(520,1067);x.fill();x.strokeStyle='rgba(220,255,255,.85)';x.lineWidth=2;x.beginPath();for(let i=0;i<=26;i++)x.lineTo(i*20,top+Math.sin(i*.8+t*2.4)*5+Math.sin(i*.37-t*1.7)*4);x.stroke();
   // light through the water and bubbles
   x.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const cx=40+i*72+Math.sin(t*.6+i)*22;x.fillStyle=`rgba(120,240,255,${.05*k})`;x.beginPath();x.moveTo(cx,top);x.lineTo(cx+26,top);x.lineTo(cx+90,1067);x.lineTo(cx-20,1067);x.fill();}for(let i=0;i<34;i++){const y=1067-((t*(50+i%5*16)+i*97)%1080),X=(i*61)%460+16+Math.sin(t*2+i)*6,r=1.4+i%4;if(y<top)continue;x.strokeStyle='rgba(220,255,255,.55)';x.lineWidth=.9;x.beginPath();x.arc(X,y,r,0,TAU);x.stroke();}x.restore();}},
 toy(x,p,t,imgs={},w){const cx=p.x+(p.ox||0),cy=p.y+(p.oy||0),ph=w?.parts?.phase||{},full=!!p.down,k=full||!w?1:Math.max(.06,(ph.spin||0)/8),r=full?27+Math.sin(t*4)*1.6:23;x.save();if(!full&&w){x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(cx+7,cy+10,r,r*.92,0,0,TAU);x.fill();}
  if(w)glow(x,cx,cy,full?96+Math.sin(t*5)*10:34+k*34,full?'rgba(255,238,190,1)':'rgba(255,238,200,.8)',full?.42:.35+k*.4);if(imgs.toy){drawToy(x,imgs.toy,cx-r,cy-r,r*2,r*2,{hit:p.flash>0});x.fillStyle='rgba(10,6,34,.72)';if(k<1){x.beginPath();x.arc(cx,cy,r,PI/2,-PI/2);const e=(1-2*k)*r;x.ellipse(cx,cy,Math.abs(e)+.01,r,0,-PI/2,PI/2,e<0);x.fill();}}else moonFace(x,cx,cy,r,k);
  if(p.flash>0&&!full){x.globalCompositeOperation='lighter';x.fillStyle='rgba(255,250,220,.55)';x.beginPath();x.arc(cx,cy,r+2,0,TAU);x.fill();}if(full)for(let i=0;i<3;i++){const q=(t*.9+i/3)%1;x.strokeStyle=`rgba(255,240,200,${q*.8})`;x.lineWidth=2;x.beginPath();x.arc(cx,cy,92*(1-q)+20,0,TAU);x.stroke();}x.restore();},
 // pop caps: concentric ripples round a drop
 bumperCap(x,p,r,lit,t,imgs={}){x.save();x.translate(p.x,p.y);if(imgs.bumper){x.beginPath();x.arc(0,0,r*.86,0,TAU);x.clip();x.drawImage(imgs.bumper,-r*.86,-r*.86,r*1.72,r*1.72);if(lit){x.fillStyle='rgba(200,255,255,.35)';x.fill();}x.restore();return;}
  const f=x.createRadialGradient(-r*.3,-r*.3,2,0,0,r*.86);f.addColorStop(0,lit?'#eaffff':'#7ce8ea');f.addColorStop(.6,lit?'#5ae0ea':'#1c6ab0');f.addColorStop(1,lit?'#8f74ff':'#1a1060');x.fillStyle=f;x.beginPath();x.arc(0,0,r*.86,0,TAU);x.fill();x.lineWidth=1.4;for(let i=0;i<3;i++){const k=((lit?t*3:t*.6)+i/3)%1;x.strokeStyle=`rgba(255,255,255,${(1-k)*.9})`;x.beginPath();x.arc(0,0,r*.8*k,0,TAU);x.stroke();}
  x.fillStyle=lit?'#ffffff':'#f4eccf';x.beginPath();x.moveTo(0,-r*.42);x.quadraticCurveTo(r*.3,0,0,r*.24);x.quadraticCurveTo(-r*.3,0,0,-r*.42);x.fill();x.restore();},
 slingArt(x,p){const [ax,ay]=p.a,[bx,by]=p.b,[cx,cy]=p.c;x.save();moonFace(x,(ax+bx+cx)/3,(ay+by+cy)/3,7,.5);x.restore();},
 backbox(x,W,H,dx,dw,t,imgs={}){const side=dx-8,g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a0628');g.addColorStop(1,'#3a1f78');x.fillStyle=g;x.fillRect(0,0,W,H);if(side<70){for(let i=0;i<9;i++){const on=(Math.floor(t*4)+i)%9;moonFace(x,dx+dw+16+i*((W-dx-dw-30)/8),H-6,2.6,on/8);}return;}
  if(imgs.logo){const w=Math.min(side-10,(H-14)*imgs.logo.width/imgs.logo.height),h=w*imgs.logo.height/imgs.logo.width;x.drawImage(imgs.logo,(dx-6-w)/2,(H-h)/2,w,h);}else logo(x,(dx-6)/2,H/2,Math.min(38,H*.46,side/4.6),null);
  const rx=dx+dw+6,rw=W-rx;x.save();x.beginPath();x.rect(rx,0,rw,H);x.clip();if(imgs.backglass)drawCover(x,imgs.backglass,rx,0,rw,H);else{stars(x,rx,0,rw,H*.7,50,4);water(x,rx,H*.72,rw,H*.3,rx+rw/2,'#2a1c7a','#05030f',8);x.translate(rx+rw*.5,H*.95);x.scale(H/124,H/124);sitter(x,t);}x.restore();},
 // the backglass: the moon as big as a house over a black sea, somebody sitting on the water, two rows of mountains, the name
 backglass(x,bx,by,bw,bh,t){x.save();x.translate(bx,by);x.beginPath();x.rect(0,0,bw,bh);x.clip();const g=x.createLinearGradient(0,0,0,bh*.66);g.addColorStop(0,'#070420');g.addColorStop(.5,'#2a1670');g.addColorStop(.85,'#8a3a9c');g.addColorStop(1,'#ff8a7a');x.fillStyle=g;x.fillRect(0,0,bw,bh);stars(x,0,0,bw,bh*.5,220,31);const u=Math.min(bw,bh*.75)/100,cx=bw/2,cy=bh*.42;
  for(let i=0;i<9;i++){x.strokeStyle=`rgba(200,180,255,${.24-i*.022})`;x.lineWidth=u*.5;x.beginPath();x.arc(cx,cy,u*(27+i*7+Math.sin(t+i*.6)*1.4),0,TAU);x.stroke();}glow(x,cx,cy,u*58,'rgba(255,236,190,.75)',.7);moonFace(x,cx,cy,u*25,1);
  x.save();const k=bw/514;x.scale(k,k);ridge(x,bh*.66/k,96,'#4a267e',5);ridge(x,bh*.68/k,54,'#1c0f48',9);x.restore();water(x,0,bh*.67,bw,bh*.33,cx,'#43207a','#04020e',12);
  x.save();x.translate(cx,bh*.9);x.scale(u*.42,u*.42);sitter(x,t);x.restore();const ly=bh*.13;logo(x,cx,ly,Math.min(u*20,bw/5),null);x.font=`bold ${Math.min(u*3.2,bw/28)}px Arial`;x.textAlign='center';x.fillStyle='#ffe9c0';x.fillText('A SHAMBCONKINS PINBALL TABLE',cx,ly+u*15);x.restore();},
};
// The hero art between the slings (also used by tools/pinball-art-templates.mjs to frame the character template).
function drawCharacter(x,t=0){x.save();x.translate(236,884);x.scale(.72,.72);sitter(x,t);x.restore();}
Object.assign(exports,{art,logo,drawCharacter,drawSax,moonFace});
