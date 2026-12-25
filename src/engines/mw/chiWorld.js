"use strict";
// City game: what the road on north, Gary and Chicago look like (the map is mw/chicago.js). Called by world.js buildWorld
// for the 'h' zone (I-65 north of the Indy map) and the 'k' zone (Gary + Chicago) with its helpers (ctx), like
// indyWorld.js. Every big surface is a texture in TEX (a GPT picture in assets/city/<slot> replaces it once a slot exists).
const CHI=require("src/engines/mw/chicago.js");
const IW=require("src/engines/mw/indyWorld.js");
const {CX,CZ,HX,ZT,XR,LAKE_X,BR,SKY,CORE}=CHI;

// ---------------------------------------------------------------- textures (merged into world.js TEX)
function cv(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
function speck(g,w,h,n,a,sz=2){for(let i=0;i<n;i++){const v=(Math.random()-.5)*a;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(Math.random()*w,Math.random()*h,sz,sz);}}
function bricks(g,w,h,col,y0=0,dirt=0){g.fillStyle=col;g.fillRect(0,y0,w,h);for(let y=0;y<h;y+=8)for(let x=((y/8)%2)*11;x<w;x+=22){const v=(Math.random()-.5)*.2;g.fillStyle=v>0?`rgba(255,220,200,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(x,y0+y,21,7);}
 g.fillStyle='rgba(200,190,180,.3)';for(let y=7;y<h;y+=8)g.fillRect(0,y0+y,w,1);if(dirt){const gr=g.createLinearGradient(0,y0,0,y0+h);gr.addColorStop(0,`rgba(0,0,0,${dirt})`);gr.addColorStop(.5,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(20,10,0,${dirt*.8})`);g.fillStyle=gr;g.fillRect(0,y0,w,h);}}
function pane(g,x,y,w,h,glass='#232a31',frame='#d8d4ca'){g.fillStyle=frame;g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle=glass;g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x,y,w*.4,h);}
function boarded(g,x,y,w,h){g.fillStyle='#8a6e48';g.fillRect(x,y,w,h);for(let i=0;i<w;i+=14){g.fillStyle=`rgba(0,0,0,${.1+Math.random()*.15})`;g.fillRect(x+i,y,1.5,h);}g.strokeStyle='rgba(60,40,20,.6)';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y+h);g.moveTo(x+w,y);g.lineTo(x,y+h);g.stroke();}
function broken(g,x,y,w,h){g.fillStyle='#0d0d0f';g.fillRect(x,y,w,h);g.fillStyle='rgba(170,190,200,.35)';g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.5,y);g.lineTo(x+w*.15,y+h*.4);g.lineTo(x,y+h*.6);g.fill();g.beginPath();g.moveTo(x+w,y+h);g.lineTo(x+w*.6,y+h);g.lineTo(x+w,y+h*.5);g.fill();}
function tags(g,w,y0,y1,n=5){const cols=['#e0402a','#3a7ae0','#f0c020','#30c060','#c040d0','#f0f0f0','#101010'];for(let i=0;i<n;i++){g.strokeStyle=cols[(Math.random()*cols.length)|0];g.lineWidth=3+Math.random()*4;g.beginPath();let x=Math.random()*w,y=y0+Math.random()*(y1-y0);g.moveTo(x,y);
  for(let k=0;k<6;k++){x+=10+Math.random()*16;y+=(Math.random()-.5)*26;g.quadraticCurveTo(x-8,y-14,x,y);}g.stroke();}}
function curtain(g,w,h,base,mull,cols,rows,shine=.1){g.fillStyle=base;g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,`rgba(255,255,255,${shine})`);gr.addColorStop(.6,'rgba(255,255,255,0)');gr.addColorStop(1,`rgba(255,255,255,${shine*.6})`);g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.fillStyle=mull;for(let i=0;i<=cols;i++)g.fillRect(i*w/cols-2,0,4,h);for(let j=0;j<=rows;j++)g.fillRect(0,j*h/rows-3,w,6);}
const TEX={
 // Willis / Hancock: black anodised aluminium and bronze-tinted glass
 blackglass(){const [c,g]=cv(512);curtain(g,512,512,'#16181c','#2c2a26',8,4,.06);for(let j=0;j<4;j++){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,j*128+96,512,26);}for(let i=0;i<40;i++){if(Math.random()<.6)continue;g.fillStyle='rgba(255,220,160,.05)';g.fillRect(((Math.random()*8)|0)*64+3,((Math.random()*4)|0)*128+4,58,90);}return c;},
 chiglass(){const [c,g]=cv(512);const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#7d96ad');gr.addColorStop(.5,'#4d6680');gr.addColorStop(1,'#8aa3b8');g.fillStyle=gr;g.fillRect(0,0,512,512);g.fillStyle='rgba(220,232,242,.5)';for(let x=0;x<512;x+=32)g.fillRect(x,0,2,512);for(let y=0;y<512;y+=128)g.fillRect(0,y,512,4);return c;},
 aon(){const [c,g]=cv(512);g.fillStyle='#e9e7e1';g.fillRect(0,0,512,512);speck(g,512,512,4000,.05);for(let x=8;x<512;x+=32){g.fillStyle='#2b3138';g.fillRect(x,0,14,512);}return c;},
 terracotta(){const [c,g]=cv(512,632);g.fillStyle='#efeadc';g.fillRect(0,0,512,632);speck(g,512,632,3000,.04);for(let k=0;k<2;k++)for(const x of [40,150,290,400]){pane(g,x,k*316+60,70,190,'#2a3036','#e6dfcc');}
  g.fillStyle='#d9d0ba';for(let k=0;k<2;k++){g.fillRect(0,k*316+270,512,14);g.fillRect(0,k*316+20,512,8);}return c;},
 limestone(){const [c,g]=cv(512);g.fillStyle='#cfc6b3';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=32){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,y,512,2);}speck(g,512,512,5000,.06);
  for(const x of [56,312])for(const y of [40,296]){g.fillStyle='#b8ae98';g.fillRect(x-10,y-10,164,232);g.fillStyle='#262a2e';g.fillRect(x,y+40,144,172);g.beginPath();g.arc(x+72,y+40,72,Math.PI,0);g.fill();g.fillStyle='#b8ae98';g.fillRect(x+68,y,8,212);}return c;},
 brownstone(){const [c,g]=cv(384,528);g.fillStyle='#8a7560';g.fillRect(0,0,384,528);speck(g,384,528,5000,.08);const fl=150;
  for(let k=0;k<3;k++){g.fillStyle='#7a6450';g.fillRect(20,k*fl+60,180,fl-30);for(const x of [36,120])pane(g,x,k*fl+76,64,fl-62,'#232628','#efe8d8');pane(g,260,k*fl+76,80,fl-62,'#232628','#efe8d8');}
  g.fillStyle='#5e4c3c';g.fillRect(0,0,384,40);g.fillStyle='#3a2a20';g.fillRect(250,3*fl+20,100,58);return c;},
 // Gary: sooty brick, boarded and broken windows, tags
 garybrick(){const [c,g]=cv(512,474);bricks(g,512,474,'#7a4434',0,.35);for(let k=0;k<2;k++)for(const x of [60,190,320,440]){const y=k*237+50,r=Math.random();if(r<.45)boarded(g,x,y,70,140);else if(r<.8)broken(g,x,y,70,140);else pane(g,x,y,70,140,'#1a1d20','#a89a88');
   g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-4,y+140,78,60);}tags(g,512,380,470,6);return c;},
 garystore(){const [c,g]=cv(512,294);bricks(g,512,294,'#6e3e30',0,.3);g.fillStyle='#4a4038';g.fillRect(0,0,512,46);g.fillStyle='rgba(230,220,200,.25)';g.font='bold 30px Arial';g.fillText(['LIQUOR','CHECKS CASHED','WIGS','FURNITURE','BAR-B-Q','PAWN'][(Math.random()*6)|0],40,34);
  boarded(g,30,70,200,170);const gate=g.createLinearGradient(0,70,0,240);gate.addColorStop(0,'#7a6a5a');gate.addColorStop(1,'#5a4a3e');g.fillStyle=gate;g.fillRect(280,70,200,200);for(let y=74;y<270;y+=7){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(280,y,200,2);}g.fillStyle='rgba(140,60,20,.35)';g.fillRect(300,180,60,90);tags(g,512,150,290,8);return c;},
 garysiding(){const [c,g]=cv(512,352);g.fillStyle='#b8b2a4';g.fillRect(0,0,512,352);for(let y=0;y<352;y+=10){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(0,y+8,512,2);}speck(g,512,352,6000,.12,3);
  const gr=g.createLinearGradient(0,0,0,352);gr.addColorStop(0,'rgba(60,50,40,.1)');gr.addColorStop(1,'rgba(60,50,30,.45)');g.fillStyle=gr;g.fillRect(0,0,512,352);for(const x of [90,330]){if(Math.random()<.6)boarded(g,x,90,90,120);else broken(g,x,90,90,120);}return c;},
 burnt(){const [c,g]=cv(512,352);g.fillStyle='#3a3430';g.fillRect(0,0,512,352);for(let y=0;y<352;y+=10){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y+8,512,2);}for(let i=0;i<30;i++){g.fillStyle=`rgba(0,0,0,${.2+Math.random()*.4})`;const x=Math.random()*512;g.fillRect(x,0,8+Math.random()*30,352*Math.random());}
  for(const x of [90,330]){g.fillStyle='#050505';g.fillRect(x,90,90,120);g.fillStyle='rgba(0,0,0,.7)';g.beginPath();g.moveTo(x-10,90);g.lineTo(x+100,90);g.lineTo(x+60,0);g.lineTo(x+20,0);g.fill();}return c;},
 garystone(){const [c,g]=cv(512);g.fillStyle='#8f8878';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=28){g.fillStyle='rgba(0,0,0,.1)';g.fillRect(0,y,512,2);}speck(g,512,512,8000,.14,3);const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'rgba(20,20,20,.5)');gr.addColorStop(1,'rgba(30,40,20,.3)');g.fillStyle=gr;g.fillRect(0,0,512,512);
  for(const x of [80,330]){g.fillStyle='#0c0c0c';g.beginPath();g.moveTo(x,460);g.lineTo(x,150);g.quadraticCurveTo(x+50,40,x+100,150);g.lineTo(x+100,460);g.fill();}for(let i=0;i<40;i++){g.fillStyle=`rgba(${60+Math.random()*30|0},${90+Math.random()*40|0},40,.5)`;g.beginPath();g.arc(Math.random()*512,300+Math.random()*212,6+Math.random()*16,0,7);g.fill();}return c;},
 garyunion(){const [c,g]=cv(512,832);g.fillStyle='#a8a090';g.fillRect(0,0,512,832);speck(g,512,832,9000,.12,3);for(const x of [40,200,360]){g.fillStyle='#141414';g.fillRect(x,160,110,520);g.beginPath();g.arc(x+55,160,55,Math.PI,0);g.fill();for(let y=200;y<680;y+=60){g.fillStyle='rgba(140,150,150,.25)';g.fillRect(x+4,y,48,50);}}
  g.fillStyle='#8a8272';g.fillRect(0,0,512,60);tags(g,512,620,820,12);return c;},
 j5(){const [c,g]=cv(512,218);g.fillStyle='#f2f0ea';g.fillRect(0,0,512,218);for(let y=0;y<218;y+=10){g.fillStyle='rgba(0,0,0,.1)';g.fillRect(0,y+8,512,2);}pane(g,80,60,110,90,'#2a3036','#ffffff');g.fillStyle='#5a3a26';g.fillRect(300,50,70,168);return c;},
 rust(){const [c,g]=cv(512);g.fillStyle='#7a4a30';g.fillRect(0,0,512,512);for(let x=0;x<512;x+=16){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+10,0,6,512);g.fillStyle='rgba(255,180,120,.12)';g.fillRect(x+6,0,3,512);}
  for(let i=0;i<60;i++){g.fillStyle=`rgba(${110+Math.random()*60|0},${50+Math.random()*30|0},20,.35)`;g.fillRect(Math.random()*512,Math.random()*512,4+Math.random()*10,40+Math.random()*200);}speck(g,512,512,6000,.12,3);return c;},
 sand(){const [c,g]=cv(256);g.fillStyle='#dccb9e';g.fillRect(0,0,256,256);speck(g,256,256,9000,.16,2);return c;},
 ivy(){const [c,g]=cv(256);g.fillStyle='#2f5a25';g.fillRect(0,0,256,256);for(let i=0;i<900;i++){g.fillStyle=`rgba(${40+Math.random()*60|0},${90+Math.random()*70|0},${30+Math.random()*30|0},.8)`;g.beginPath();g.arc(Math.random()*256,Math.random()*256,3+Math.random()*4,0,7);g.fill();}return c;},
 weeds(){const [c,g]=cv(256);g.fillStyle='#6b6a3a';g.fillRect(0,0,256,256);for(let i=0;i<1500;i++){g.strokeStyle=`rgba(${80+Math.random()*80|0},${90+Math.random()*60|0},${30+Math.random()*30|0},.8)`;g.lineWidth=1.5;const x=Math.random()*256,y=Math.random()*256;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*8,y-6-Math.random()*8);g.stroke();}speck(g,256,256,1500,.2,3);return c;},
};
const FACADE={blackglass:[6,8],chiglass:[7,8],aon:[6,8],terracotta:[6,7.4],limestone:[8,8],brownstone:[6,8.25],garybrick:[8,7.4],garystore:[8,4.6],garysiding:[8,5.5],burnt:[8,5.5],garystone:[8,8],garyunion:[8,13],j5:[8,3.4],rust:[8,8],sand:[6,6],ivy:[4,4],weeds:[6,6]};
const LABELS=[['lm:gary','WELCOME TO GARY','#2a3a52','#ffffff'],['lm:illinois','WELCOME TO ILLINOIS','#1c3e7a','#ffffff'],['lm:skyway','CHICAGO SKYWAY  TOLL','#1d6b3a','#ffffff'],['lm:danryan','DAN RYAN EXPWY  CHICAGO LOOP','#1d6b3a','#ffffff'],
 ['lm:congress','CONGRESS PKWY  LOOP  EXIT','#1d6b3a','#ffffff'],['lm:chicago','CHICAGO','#203a6a','#ffffff'],['lm:wrigley','WRIGLEY FIELD','#b01e24','#ffffff'],['lm:cubs','HOME OF CHICAGO CUBS','#b01e24','#ffffff'],['lm:navypier','NAVY PIER','#203a6a','#ffd23a'],
 ['lm:artinst','THE ART INSTITUTE OF CHICAGO','#2a2a2a','#e8dcb8'],['lm:field','FIELD MUSEUM','#2a2a2a','#e8dcb8'],['lm:soldier','SOLDIER FIELD','#1d2a4a','#ffffff'],['lm:unionchi','UNION STATION','#2a2018','#f0e0c0'],['lm:cbot','BOARD OF TRADE','#2a2018','#f0e0c0'],
 ['lm:shedd','SHEDD AQUARIUM','#203a5a','#ffffff'],['lm:firehouse','FIREHOUSE 51','#8a1a14','#ffe9a8'],['lm:beef','THE ORIGINAL BEEF OF CHICAGOLAND','#1a3a2a','#ffffff'],['lm:palace','PAL CE','#141414','#d8b860'],['lm:hotelgary','HOTEL GARY','#3a2a20','#a89070'],
 ['lm:j5','JACKSON 5 HOUSE','#3a2a20','#ffd27a'],['lm:garyworks','GARY WORKS','#3a3a3a','#ffffff'],['lm:saul','BETTER CALL SAUL!  1-800-SAUL','#f2e600','#1a1a1a'],['lm:fairoaks','FAIR OAKS FARMS','#1a4a8a','#ffffff'],['lm:adult','ADULT SUPERSTORE  EXIT 201','#141414','#ff3a8a'],
 ['lm:purdue','PURDUE','#1a1a1a','#cfb991'],['lm:indy150','INDIANAPOLIS 150','#1d6b3a','#ffffff'],['lm:truckstop','FLYIN\' JAY TRUCK STOP','#b01e24','#ffffff'],['lm:sox','SOX PARK','#1a1a1a','#ffffff'],['lm:chinatown','CHINATOWN','#b01e24','#ffd23a'],
 ['lm:billygoat','BILLY GOAT TAVERN  CHEEZBORGER','#1a3a6a','#ffffff'],['lm:oakbeach','OAK STREET BEACH','#1a5a8a','#ffffff'],['lm:lpzoo','LINCOLN PARK ZOO','#2a4a2a','#ffffff'],['lm:millennium','MILLENNIUM PARK','#2a2a2a','#ffffff'],['lm:lakecounty','LAKE COUNTY','#1d6b3a','#ffffff'],
 ...'CHIAGO'.split('').map(ch=>['chl:'+ch,ch,'#b01e24','#fff2c0']),...CHI.EXITS.map(([,t],i)=>['cx:'+i,t,'#1d6b3a','#ffffff'])];

// polygon helpers (from indyWorld)
const {earcut,area}=IW;

// ---------------------------------------------------------------- the dressing
function dress(x){const {snapG,rotG,bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,addBoard,tree,rnd,city,CURB,ads,T={},zone,spin,mover}=x,gray=v=>[v,v,v,255],W=[255,255,255,255];
 const ga=bk('asphalt'),gG=bk('grass');
 const IND_inRegion=(px,pz,m)=>CHI.REGIONS.some(r=>px>r.x0-m&&px<r.x1+m&&pz>r.z0-m&&pz<r.z1+m);
 const steel=[46,70,58,255],dkSteel=[34,40,40,255],rustC=[120,64,38,255];
 // land (grass) in z bands with the water polygons cut out exactly
 function land(g,X0,X1,Z0,Z1,y,col,waters){const WB=waters.map(w=>({z0:Math.min(...w.pts.map(p=>p[1])),z1:Math.max(...w.pts.map(p=>p[1]))}));
  const ivs=z=>{const out=[];waters.forEach((w,i)=>{if(z<WB[i].z0||z>WB[i].z1)return;out.push(...scan(w.pts,z));});out.sort((a,b)=>a[0]-b[0]);const m=[];for(const q of out){if(m.length&&q[0]<=m[m.length-1][1])m[m.length-1][1]=Math.max(m[m.length-1][1],q[1]);else m.push([...q]);}return m;};
  let z=Z0;while(z<Z1){const wet=WB.some(b=>b.z1>z&&b.z0<z+60);const st=wet?Math.min(4,Z1-z):Math.min(60,Z1-z),zb=z+st;
   if(!wet){flat(g,X0,z,X1,zb,y,10,col);z=zb;continue;}
   const M=[...ivs(z+.01),...ivs(zb-.01)].sort((a,b)=>a[0]-b[0]);let px=X0;for(const [a,b] of M){if(a>px)flat(g,px,z,Math.min(a,X1),zb,y,10,col);px=Math.max(px,b);}if(px<X1)flat(g,px,z,X1,zb,y,10,col);z=zb;}}
 function scan(P,z){const xs=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z))xs.push(xi+(xj-xi)*(z-zi)/(zj-zi));}xs.sort((a,b)=>a-b);const out=[];for(let i=0;i+1<xs.length;i+=2)out.push([xs[i],xs[i+1]]);return out;}
 // highway markings (as indyWorld's I-74)
 function hwyMarks(a,b,dir,x0c,x1c){const Y=.025,mk=(x0,z0,x1,z1,c)=>quad(Gp,[x0,Y,z1],[x1,Y,z1],[x1,Y,z0],[x0,Y,z0],[0,1,0],undefined,c),white=[236,236,230,255],yel=[230,190,40,255];
  if(dir==='ns'){const z0=Math.min(a.z,b.z)+8,z1=Math.max(a.z,b.z)-8,x=a.x;boxP(Gp,x-.25,0,z0,x+.25,.8,z1,gray(185));for(const sx of [-1,1]){mk(x+sx*.5-.08,z0,x+sx*.5+.08,z1,yel);mk(x+sx*6-.08,z0,x+sx*6+.08,z1,white);for(let z=z0;z<z1;z+=12)mk(x+sx*3-.07,z,x+sx*3+.07,z+3,white);}}
  else{const xa=x0c??Math.min(a.x,b.x)+8,xb=x1c??Math.max(a.x,b.x)-8,z=a.z;if(xb<=xa)return;boxP(Gp,xa,0,z-.25,xb,.8,z+.25,gray(185));for(const sz of [-1,1]){mk(xa,z+sz*.5-.08,xb,z+sz*.5+.08,yel);mk(xa,z+sz*6-.08,xb,z+sz*6+.08,white);for(let xx=xa;xx<xb;xx+=12)mk(xx,z+sz*3-.07,xx+3,z+sz*3+.07,white);}}}
 // ---- roads: asphalt per segment (Chicago's core and Gary sit on one paved sheet), highway markings
 const CORE_BOX=[{x0:-8433,x1:BR.x0,z0:-10410,z1:CZ.south},{x0:BR.x1,x1:LAKE_X,z0:CZ.riverS,z1:CZ.south},{x0:-8132,x1:LAKE_X,z0:-10940,z1:CZ.riverN},{x0:-7982,x1:LAKE_X,z0:-11570,z1:-10940},{x0:-6542,x1:HX-9,z0:-8410,z1:-7910}];
 const inCore=(px,pz)=>CORE_BOX.some(b=>px>b.x0&&px<b.x1&&pz>b.z0&&pz<b.z1);
 for(const s of city.segs){const a=city.nodes[s.a],b=city.nodes[s.b],mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(s.dir==='d'||s.bridge||inCore(mx,mz))continue;const hw=s.hwy?9:6.5;/* curves: world.js draws them */
  if(s.dir==='ns')flat(ga,a.x-hw,Math.min(a.z,b.z)-hw,a.x+hw,Math.max(a.z,b.z)+hw,0,8);
  else if(s.name==='I-90'){const xa=Math.min(a.x,b.x)-hw,xb=Math.max(a.x,b.x)+hw;flat(ga,xa,a.z-hw,SKY.x0,a.z+hw,0,8);flat(ga,SKY.x1,a.z-hw,xb,a.z+hw,0,8);}
  else flat(ga,Math.min(a.x,b.x)-hw,a.z-hw,Math.max(a.x,b.x)+hw,a.z+hw,0,8);
  if(s.hwy){if(s.name==='I-90'){hwyMarks(a,b,'ew',Math.min(a.x,b.x)+8,SKY.x0);hwyMarks(a,b,'ew',SKY.x1,Math.max(a.x,b.x)-8);}else hwyMarks(a,b,s.dir);}}
 if(zone==='h')highway();else chicago();
 IW.dressSites(x);

 // ================================================================ I-65 north: farm country, the wind farms, exits, Gary ahead
 function highway(){const X=HX,ZA=-3130,ZB=-7830;
  flat(gG,-7342,ZB,-4942,-4430,-.03,10,gray(225));
  // the towns at their exits (Dec 25, real order up I-65): Lebanon, Lafayette / West Lafayette (Purdue), Rensselaer, and
  // Merrillville's sprawl before Gary; [z0,z1,side] (side +1 = east of the road); the fields and farms stand back from them
  const T65=[[-3300,-3020,-1,'Lebanon'],[-3900,-3540,1,'Lafayette'],[-3820,-3600,-1,'West Lafayette'],[-6040,-5820,1,'Rensselaer'],[-7760,-7330,-1,'Merrillville'],[-7760,-7330,1,'Merrillville']];
  const inT=(z0,z1,sx)=>T65.some(([a,b,sd])=>sd===sx&&z1>a-30&&z0<b+30);
  for(const sx of [-1,1]){const fx=X+sx*68;
   for(let z=ZB;z<ZA;z+=4)boxP(Gp,fx-.06,0,z,fx+.06,1.3,z+.12,[110,90,70,255]);for(const y of [.6,1.1])boxP(Gp,fx-.02,y,ZB,fx+.02,y+.03,ZA,gray(150));
   let z=ZB;while(z<ZA){const len=180+rnd()*280,k=rnd()<.55?'corn':'beans';if(!inT(z,z+len,sx))flat(bk(k),sx<0?X-760:fx+1,z,sx<0?fx-1:X+760,Math.min(ZA,z+len-6),.015,8);z+=len;}
   for(let z=ZB+100;z<ZA;z+=340+rnd()*240)for(let d=0;d<640;d+=14+rnd()*10)tree(fx+sx*(10+d),z+rnd()*6,0);
   for(let z=ZB;z<ZA;z+=70+rnd()*150)if(rnd()<.35)tree(X+sx*(26+rnd()*36),z,0);}
  for(let z=ZB+180,i=0;z<ZA-150;z+=380+rnd()*300,i++){if(z>-5330&&z<-3730)continue;const sx=i%2?1:-1;if(inT(z-40,z+40,sx))continue;farm(X+sx*(150+rnd()*220),z,sx);}
  if(x.fill){const F=x.fill;for(const [z0,z1,sd,nm] of T65){const R=sd>0?{x0:X+262,z0,x1:X+(nm==='Lafayette'?900:680),z1}:{x0:X-(nm==='Merrillville'?820:680),z0,x1:X-262,z1};F.town(R,nm==='Lafayette'||nm==='West Lafayette'?'urban':'suburb',x.keep);
    // the exit's own row: a gas station and a strip of shops by the road
    const gz=(z0+z1)/2;F.gas(X+sd*128,gz-60,sd>0?'fl:speedway':'fl:marathon');F.strip(sd>0?{x0:X+96,z0:gz+10,x1:X+250,z1:gz+80}:{x0:X-250,z0:gz+10,x1:X-96,z1:gz+80},sd>0?'w':'e',['fl:meijer','fl:target','fl:steaknshake','fl:dollar'].slice(0,2+(nm.length%3)));}}
  // the wind farms round Remington / Fowler Ridge: rows of white turbines either side of the road, blades turning
  for(let z=-5280;z<-3780;z+=190)for(const sx of [-1,1])for(let d=170+rnd()*40;d<1150;d+=230+rnd()*60){const tx=X+sx*d,tz=z+rnd()*60;turbine(tx,tz);}
  // overpasses
  for(const z of CHI.OVERPASSES){boxP(Gp,X-160,6,z-5,X+160,6.9,z+5,gray(175));for(const sz of [-1,1])boxP(Gp,X-160,6.9,z+sz*4.8-.2,X+160,7.9,z+sz*4.8+.2,gray(195));
   for(const px of [X-12,X+12,X-40,X+40])for(const pz of [z-3,z+3])cyl(Gp,px,0,pz,.7,.7,6,8,gray(165));boxP(Gp,X-160,4.9,z-4,X+160,6,z+4,gray(150));
   quad(ga,[X-160,7,z+5],[X+160,7,z+5],[X+160,7,z-5],[X-160,7,z-5],[0,1,0],[[0,0],[40,0],[40,1.2],[0,1.2]]);}
  // exits for northbound drivers (on the right = +x), Indianapolis for southbound
  CHI.EXITS.forEach(([z],i)=>{const sx=X+13;cyl(Gp,sx-3.6,0,z,.12,.12,6.4,6,gray(150));cyl(Gp,sx+3.6,0,z,.12,.12,6.4,6,gray(150));boxP(Gp,sx-4.4,3.6,z-.08,sx+4.4,6.6,z,[30,100,58,255]);sign(Gs,'cx:'+i,[sx,3.75,z+.01],1,0,8.4,2.7,[0,0,1]);});
  {const z=-7230,sx=X-13;cyl(Gp,sx,0,z,.15,.15,6,6,gray(150));boxP(Gp,sx-3.5,3.8,z,sx+3.5,5.9,z+.08,[30,100,58,255]);sign(Gs,'lm:indy150',[sx,3.95,z-.01],-1,0,6.6,1.8,[0,0,-1]);}
  {const z=-6530,sx=X+13;cyl(Gp,sx,0,z,.15,.15,5,6,gray(150));boxP(Gp,sx-2.6,3,z-.08,sx+2.6,4.6,z,[30,100,58,255]);sign(Gs,'lm:lakecounty',[sx,3.1,z+.01],1,0,5,1.4,[0,0,1]);}
  // billboards facing the northbound lanes (the show's ads), an adult superstore, a lawyer
  for(let i=0;i<9&&ads.length;i++){const z=ZA-300-i*480,bx=X+(i%2?62:-62),w=12,h=6.75;cyl(Gp,bx-3,0,z,.25,.25,8,6,gray(90));cyl(Gp,bx+3,0,z,.25,.25,8,6,gray(90));addBoard([bx,8,z],[0,0,1],w,h,ads[(i*5+2)%ads.length]);}
  textBoard(X+64,-4880,'lm:adult');textBoard(X-64,-6830,'lm:saul');textBoard(X+64,-7580,'lm:saul');
  // Purdue's water tower off the Lafayette exit
  {const wx=X+240,wz=-3680;for(const [dx,dz] of [[-3,-3],[3,-3],[-3,3],[3,3]])cyl(Gp,wx+dx,0,wz+dz,.3,.3,24,6,gray(170));cyl(Gp,wx,24,wz,6.5,6.5,6,16,[30,30,30,255]);blob(Gp,wx,30,wz,6.5,[30,30,30,255],.6);sign(Gs,'lm:purdue',[wx,25.5,wz+6.6],1,0,9,2.4,[0,0,1]);}
  // Fair Oaks Farms: the big dairy barns + its cow by the road
  {const fx=X-220,fz=-6230;for(let k=0;k<3;k++){boxP(Gp,fx-60+k*42,0,fz-30,fx-24+k*42,8,fz+10,[236,234,226,255]);gableRoof(fx-61+k*42,fz-31,fx-23+k*42,fz+11,8,4,[50,60,90,255]);}
   cow(X-90,fz+20,3.2);boxP(Gp,X-100,0,fz+40,X-86,3.4,fz+40.4,[26,74,138,255]);sign(Gs,'lm:fairoaks',[X-93,.9,fz+40.42],1,0,13,2.2,[0,0,1]);}
  // a truck stop off Merrillville: the canopy, pumps, the store, parked semis
  {const tx=X+190,tz=-6780;flat(ga,tx-70,tz-60,tx+70,tz+60,.02,8);boxP(Gp,tx-40,6,tz-20,tx+40,7.2,tz+20,[236,236,232,255]);boxP(Gp,tx-40,6.6,tz-20.2,tx+40,7.2,tz-19.8,[176,30,36,255]);
   for(let i=-3;i<=3;i++){cyl(Gp,tx+i*11,0,tz-10,.35,.35,6,6,gray(200));cyl(Gp,tx+i*11,0,tz+10,.35,.35,6,6,gray(200));boxP(Gp,tx+i*11-.6,0,tz-.6,tx+i*11+.6,1.8,tz+.6,[200,40,40,255]);}
   boxP(Gp,tx-30,0,tz+30,tx+30,6,tz+52,[220,210,190,255]);sign(Gs,'lm:truckstop',[tx,6.2,tz+29.9],1,0,24,3,[0,0,-1]);for(let k=0;k<5;k++)semi(tx-60+k*9,tz-45);}
  // GARY ahead: the welcome sign, the mill's stacks over the trees
  {const z=-7910,sx=X+16;boxP(Gp,sx-5,0,z-.5,sx+5,3.2,z+.5,[90,90,96,255]);sign(Gs,'lm:gary',[sx,1.6,z+.52],1,0,9,1.4,[0,0,1]);}}
 function farm(fx,z,sx){const house=[238,236,228,255],red=[150,32,28,255],roof=[60,58,56,255];walls(bk('house'),fx-5,z-4,fx+5,z+4,0,6,8,7,W,{});gableRoof(fx-5.4,z-4.4,fx+5.4,z+4.4,6,3,roof);
  const bx=fx+sx*30;boxP(Gp,bx-9,0,z-6,bx+9,6,z+6,red);gableRoof(bx-9.4,z-6.4,bx+9.4,z+6.4,6,4.5,roof);for(const k of [0,1]){const sxp=bx+sx*(14+k*7);cyl(Gp,sxp,0,z-2,2.6,2.6,16+k*3,12,gray(200));blob(Gp,sxp,16+k*3,z-2,2.6,[120,124,128,255],.5);}
  cyl(Gp,bx-sx*16,0,z+10,4,4,6,14,gray(190));for(let i=0;i<6;i++)tree(fx+(rnd()-.5)*40,z+12+rnd()*16,0);}
 function gableRoof(x0,z0,x1,z1,y,h,col){const zm=(z0+z1)/2;quad(Gp,[x0,y,z1],[x1,y,z1],[x1,y+h,zm],[x0,y+h,zm],[0,.7,.7],undefined,col);quad(Gp,[x1,y,z0],[x0,y,z0],[x0,y+h,zm],[x1,y+h,zm],[0,.7,-.7],undefined,col);tri(Gp,[x0,y,z0],[x0,y,z1],[x0,y+h,zm],col);tri(Gp,[x1,y,z1],[x1,y,z0],[x1,y+h,zm],col);}
 function textBoard(bx,z,key){cyl(Gp,bx-3,0,z,.25,.25,8,6,gray(90));cyl(Gp,bx+3,0,z,.25,.25,8,6,gray(90));boxP(Gp,bx-6.3,7.8,z-.3,bx+6.3,14.8,z,gray(50));sign(Gs,key,[bx,8.3,z+.01],1,0,12,6,[0,0,1]);}
 function cow(x0,z0,k){const wh=[240,240,236,255],bl=[30,30,30,255];boxP(Gp,x0-1.6*k,1*k,z0-.7*k,x0+1.6*k,2.2*k,z0+.7*k,wh);boxP(Gp,x0-1*k,1.6*k,z0-.72*k,x0,2.1*k,z0+.72*k,bl);boxP(Gp,x0+1.5*k,1.7*k,z0-.4*k,x0+2.4*k,2.5*k,z0+.4*k,wh);
  for(const [dx,dz] of [[-1.2,-.5],[-1.2,.5],[1.1,-.5],[1.1,.5]])boxP(Gp,x0+dx*k-.15*k,0,z0+dz*k-.15*k,x0+dx*k+.15*k,1*k,z0+dz*k+.15*k,bl);boxP(Gp,x0+2.3*k,2.4*k,z0-.5*k,x0+2.45*k,2.6*k,z0+.5*k,bl);}
 function semi(x0,z0){const c=[[180,30,30,255],[30,80,160,255],[230,230,230,255],[40,120,60,255]][(rnd()*4)|0];boxP(Gp,x0-1.3,1.2,z0,x0+1.3,4.1,z0+15,gray(225));boxP(Gp,x0-1.3,.5,z0+15.5,x0+1.3,3.6,z0+21,c);for(const zz of [z0+2,z0+12,z0+19.5])for(const s of [-1,1])cyl(Gp,x0+s*1.2,0,zz,.55,.55,.3,8,gray(30));}
 // a wind turbine: tower + nacelle (static), the three blades on a spinner (turn in the game)
 function turbine(tx,tz){const H=80,col=[238,240,240,255];cyl(Gp,tx,0,tz,2.2,1.3,H,10,col,{cap:false});const yaw=-.6;obox(Gp,tx+Math.sin(yaw)*1.2,H+1.4,tz+Math.cos(yaw)*1.2,1.4,1.5,4,yaw,col);
  spin&&spin('turbine',g=>{blob(g,0,0,0,1.4,col,1);for(let k=0;k<3;k++)blade(g,k*Math.PI*2/3,38,1.6,col);},{x:tx+Math.sin(yaw)*5.6,y:H+1.4,z:tz+Math.cos(yaw)*5.6,yaw,w:.9+rnd()*.5,a0:rnd()*6.3});}
 function blade(g,th,len,w,col){const c=Math.cos(th),s=Math.sin(th),P=(r,q,z)=>[r*c-q*s,r*s+q*c,z];const t=1-.7;// tapered
  for(const z of [-.15,.15]){const n=[0,0,z<0?-1:1];const a=P(1,-w/2,z),b=P(len,-w*t/2,z),cc=P(len,w*t/2,z),d=P(1,w/2,z);if(z<0)quad(g,a,d,cc,b,n,undefined,col);else quad(g,a,b,cc,d,n,undefined,col);}}

 // ================================================================ Gary + I-90 + Chicago
 function chicago(){
  const X0=-9342,X1=-4842,Z0=-13130,Z1=-7830;
  land(gG,X0,X1,Z0,Z1,-.03,gray(222),CHI.WATER);
  for(const b of CORE_BOX)flat(ga,b.x0,b.z0,b.x1,b.z1,0,8);
  flat(bk('gravel'),-6542,-8630,-5842,-8445,.01,4,[150,130,110,255]);
  water();bridges();skyway();lTracks();i90();danRyan();landmarks();lakefront();filler();
  for(const p of city.plazas){if(p.kind==='lawn'&&p.trees)for(let i=0;i<(p.x1-p.x0)*(p.z1-p.z0)/220;i++)tree(p.x0+3+rnd()*(p.x1-p.x0-6),p.z0+3+rnd()*(p.z1-p.z0-6),CURB);
   if(p.zoo)zoo(p);if(p.kind==='weeds')weeds(p);}}
 // ---- water: the river between concrete walls (green), the lake (blue) with a stepped stone revetment
 function water(){for(const w of CHI.WATER){const P=w.pts,y=w.y,col=w.lake?[150,186,222,255]:[120,158,128,255];
   for(const [a,b,c] of earcut(P))quad(bk('water'),[P[a][0],y,P[a][1]],[P[b][0],y,P[b][1]],[P[c][0],y,P[c][1]],[P[c][0],y,P[c][1]],[0,1,0],[[P[a][0]/30,P[a][1]/30],[P[b][0]/30,P[b][1]/30],[P[c][0]/30,P[c][1]/30],[P[c][0]/30,P[c][1]/30]],col);
   flat(bk('dirt'),Math.min(...P.map(p=>p[0]))-4,Math.min(...P.map(p=>p[1]))-4,Math.max(...P.map(p=>p[0]))+4,Math.max(...P.map(p=>p[1]))+4,y-.6,6,[80,74,64,255]);
   const ccw=area(P)>0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1,n=ccw?[dz/l,0,-dx/l]:[-dz/l,0,dx/l];
    quad(Gp,[p[0],.02,p[1]],[q[0],.02,q[1]],[q[0],y-.7,q[1]],[p[0],y-.7,p[1]],n.map(v=>-v),undefined,w.lake?[176,170,156,255]:[150,148,140,255]);
    if(w.river&&l>20)for(let t=4;t<l;t+=3){const k=t/l;boxP(Gp,p[0]+dx*k-.06,0,p[1]+dz*k-.06,p[0]+dx*k+.06,1.05,p[1]+dz*k+.06,gray(40));}}}}
 // ---- the bascule bridges: steel girders along both sides, the bridge houses on the corners, the deck
 function bridges(){for(const b of CHI.BRIDGES){if(b.kind!=='bascule')continue;const ns=b.x1-b.x0<b.z1-b.z0;flat(ga,b.x0,b.z0,b.x1,b.z1,.012,8);
   if(ns){for(const x of [b.x0,b.x1-.6]){boxP(Gp,x,-1.6,b.z0+3,x+.6,1.4,b.z1-3,[90,104,96,255]);for(let z=b.z0+4;z<b.z1-4;z+=2.2)boxP(Gp,x+.1,1.4,z,x+.5,2.3,z+.25,[90,104,96,255]);boxP(Gp,x,2.3,b.z0+3,x+.6,2.5,b.z1-3,[90,104,96,255]);}
    boxP(Gp,b.x0,-2,b.z0+3,b.x1,0,b.z1-3,gray(70));for(const z of [b.z0-1,b.z1-5])for(const x of [b.x0-5,b.x1])bridgeHouse(x,z);}
   else{for(const z of [b.z0,b.z1-.6]){boxP(Gp,b.x0+3,-1.6,z,b.x1-3,1.4,z+.6,[90,104,96,255]);for(let xx=b.x0+4;xx<b.x1-4;xx+=2.2)boxP(Gp,xx,1.4,z+.1,xx+.25,2.3,z+.5,[90,104,96,255]);}
    boxP(Gp,b.x0+3,-2,b.z0,b.x1-3,0,b.z1,gray(70));}}}
 function bridgeHouse(x,z){boxP(Gp,x,0,z,x+5,6,z+6,[196,186,164,255]);boxP(Gp,x-.3,6,z-.3,x+5.3,6.6,z+6.3,[120,110,96,255]);}
 // ---- the Chicago Skyway: a steel hump over the Calumet River (the deck follows heightAt)
 function skyway(){const z=ZT,hw=9,n=40;for(let i=0;i<n;i++){const xa=SKY.x0+(SKY.x1-SKY.x0)*i/n,xb=SKY.x0+(SKY.x1-SKY.x0)*(i+1)/n,ya=CHI.heightAt(xa+.01,z),yb=CHI.heightAt(xb-.01,z);
   quad(ga,[xa,ya,z+hw],[xb,yb,z+hw],[xb,yb,z-hw],[xa,ya,z-hw],[0,1,0],[[xa/8,(z+hw)/8],[xb/8,(z+hw)/8],[xb/8,(z-hw)/8],[xa/8,(z-hw)/8]]);
   quad(Gp,[xa,ya-1.4,z+hw],[xb,yb-1.4,z+hw],[xb,yb,z+hw],[xa,ya,z+hw],[0,0,1],undefined,gray(110));quad(Gp,[xb,yb-1.4,z-hw],[xa,ya-1.4,z-hw],[xa,ya,z-hw],[xb,yb,z-hw],[0,0,-1],undefined,gray(110));
   quad(Gp,[xa,ya-1.4,z-hw],[xb,yb-1.4,z-hw],[xb,yb-1.4,z+hw],[xa,ya-1.4,z+hw],[0,-1,0],undefined,gray(60));
   for(const sz of [-1,1])obox(Gp,(xa+xb)/2,(ya+yb)/2+.55,z+sz*(hw-.2),(xb-xa)/2,.55,.15,0,gray(190));
   if(i%4===0&&ya>2)for(const sz of [-1,1])boxP(Gp,xa-.8,-3,z+sz*(hw-2)-.8,xa+.8,ya-1.4,z+sz*(hw-2)+.8,gray(150));
   // the truss over the main span
   if(xa>-7832&&xb<-7682){const top=ya+9;for(const sz of [-1,1]){boxP(Gp,xa,top,z+sz*hw-.25,xb,top+.5,z+sz*hw+.25,[50,80,120,255]);obox(Gp,xa,(ya+top)/2,z+sz*hw,.2,(top-ya)/2,.2,0,[50,80,120,255]);}}}}
 // ---- the L round the Loop: green steel on columns over the street, two tracks, stations; trains go round
 function lTracks(){const L=CHI.LOOP_L,Y=CHI.L_Y;for(let i=0;i<4;i++){const [ax,az]=L[i],[bx,bz]=L[(i+1)%4],alongX=az===bz,a=alongX?Math.min(ax,bx):Math.min(az,bz),b=alongX?Math.max(ax,bx):Math.max(az,bz);
   const span=(a0,b0,off0,off1,y0,y1,col)=>alongX?boxP(Gp,a0,y0,az+off0,b0,y1,az+off1,col):boxP(Gp,ax+off0,y0,a0,ax+off1,y1,b0,col);
   span(a-4.6,b+4.6,-4.6,-3.9,Y-1.6,Y,steel);span(a-4.6,b+4.6,3.9,4.6,Y-1.6,Y,steel);span(a-4.6,b+4.6,-.35,.35,Y-1.4,Y,steel);// girders
   for(let t=a-4;t<b+4;t+=1.2)alongX?boxP(Gp,t,Y,az-4.3,t+.35,Y+.18,az+4.3,[60,48,40,255]):boxP(Gp,ax-4.3,Y,t,ax+4.3,Y+.18,t+.35,[60,48,40,255]);// ties
   for(const o of [-2.95,-1.55,1.55,2.95])span(a-4.6,b+4.6,o-.06,o+.06,Y+.18,Y+.32,gray(150));// rails
   for(let t=a+12;t<b-10;t+=18){for(const s of [-1,1]){const x=alongX?t:ax+s*6.1,z=alongX?az+s*6.1:t;boxP(Gp,x-.25,0,z-.25,x+.25,Y-1.6,z+.25,steel);}alongX?boxP(Gp,t-.3,Y-2.2,az-6.3,t+.3,Y-1.6,az+6.3,steel):boxP(Gp,ax-6.3,Y-2.2,t-.3,ax+6.3,Y-1.6,t+.3,steel);}}
  // stations: platforms + canopies on both sides (Clark/Lake, State/Lake, Adams/Wabash, Library, Washington/Wells)
  const st=[[CX.clark+36,CZ.lake,true],[CX.state+36,CZ.lake,true],[CX.wabash,CZ.adams+30,false],[CX.dearborn+36,CZ.vanburen,true],[CX.wells,CZ.washington+30,false]];
  for(const [sx,sz,alongX] of st)for(const s of [-1,1]){const o=s*5.6;if(alongX){boxP(Gp,sx-28,Y-.2,sz+o-1.4,sx+28,Y+.9,sz+o+1.4,gray(120));boxP(Gp,sx-26,Y+3.8,sz+o-1.8,sx+26,Y+4.1,sz+o+1.8,[60,90,70,255]);for(let k=-24;k<=24;k+=8)boxP(Gp,sx+k-.1,Y+.9,sz+o-.1,sx+k+.1,Y+3.8,sz+o+.1,steel);}
   else{boxP(Gp,sx+o-1.4,Y-.2,sz-28,sx+o+1.4,Y+.9,sz+28,gray(120));boxP(Gp,sx+o-1.8,Y+3.8,sz-26,sx+o+1.8,Y+4.1,sz+26,[60,90,70,255]);for(let k=-24;k<=24;k+=8)boxP(Gp,sx+o-.1,Y+.9,sz+k-.1,sx+o+.1,Y+3.8,sz+k+.1,steel);}}
  // the trains: two four-car trains going round (the outer track clockwise, the inner one the other way)
  if(mover){const ring=(o)=>{const r=7,P=[],C=[[CX.wells-o,CZ.lake-o],[CX.wabash+o,CZ.lake-o],[CX.wabash+o,CZ.vanburen+o],[CX.wells-o,CZ.vanburen+o]];
     for(let i=0;i<4;i++){const c=C[i],p=C[(i+3)%4],n=C[(i+1)%4],u=[Math.sign(c[0]-p[0]),Math.sign(c[1]-p[1])],v=[Math.sign(n[0]-c[0]),Math.sign(n[1]-c[1])],A=[c[0]-u[0]*r,c[1]-u[1]*r],B=[c[0]+v[0]*r,c[1]+v[1]*r];
      for(let k=0;k<=4;k++){const t=k/4;P.push([(1-t)*(1-t)*A[0]+2*(1-t)*t*c[0]+t*t*B[0],(1-t)*(1-t)*A[1]+2*(1-t)*t*c[1]+t*t*B[1]]);}}return P;};
   const car=g=>{const silver=[196,200,204,255];boxP(g,-1.4,.7,-7.1,1.4,3.6,7.1,silver);boxP(g,-1.42,2,-6.8,1.42,2.9,6.8,[40,50,62,255]);boxP(g,-1.43,1.1,-7.1,1.43,1.45,7.1,[176,30,36,255]);boxP(g,-1.2,0,-5.5,1.2,.7,-3.5,gray(40));boxP(g,-1.2,0,3.5,1.2,.7,5.5,gray(40));};
   mover('lcar',car,{path:ring(2.25),y:Y+.32,speed:11,cars:4,gap:15,off:0});mover('lcar',car,{path:ring(2.25),y:Y+.32,speed:11,cars:4,gap:15,off:800});
   mover('lcar',car,{path:ring(.85).reverse(),y:Y+.32,speed:10,cars:4,gap:15,off:300});}}
 // ---- I-90 through north-west Indiana: sound walls, the refinery by the lake, the state line, the toll gantry
 function i90(){const z=ZT;for(const sz of [-1,1])for(let xx=-7442;xx<-6242;xx+=6)boxP(Gp,xx,0,z+sz*24-.2,xx+5.8,4.5,z+sz*24+.2,[150,146,138,255]);
  // the refinery tanks + a flare stack between the road and the lake (Whiting)
  for(let xx=-7302;xx<-6692;xx+=46)for(const zz of [-8535,-8590]){if(rnd()<.2)continue;const r=12+rnd()*6;cyl(Gp,xx,0,zz,r,r,10+rnd()*6,18,gray(226));}
  for(const xx of [-6842,-7042]){cyl(Gp,xx,0,-8490,1.2,1,48,8,gray(160));blob(Gp,xx,49.5,-8490,1.8,[255,150,40,255],1.6);}
  for(let xx=-7192;xx<-6742;xx+=30){cyl(Gp,xx,0,-8475,2,2,30,10,gray(170));}
  // the Illinois line + the Skyway's toll gantry + the green signs
  {const xx=-6942,zz=z+14;boxP(Gp,xx-.5,0,zz-5,xx+.5,3.2,zz+5,[90,90,96,255]);sign(Gs,'lm:illinois',[xx-.52,1.6,zz],0,-1,9,1.4,[-1,0,0]);}
  {const xx=-7242;for(const sz of [-1,1])cyl(Gp,xx,0,z+sz*10,.4,.4,8,8,gray(170));boxP(Gp,xx-.6,7,z-10,xx+.6,8.2,z+10,gray(160));boxP(Gp,xx-.9,8.2,z-9,xx-.6,10.4,z+9,[30,100,58,255]);sign(Gs,'lm:skyway',[xx-.92,8.3,z],0,-1,17,2,[-1,0,0]);}
  {const xx=-8142;cyl(Gp,xx,0,z+13,.15,.15,6.4,6,gray(150));boxP(Gp,xx-.08,3.6,z+8,xx,6.6,z+18,[30,100,58,255]);sign(Gs,'lm:danryan',[xx-.09,3.75,z+13],0,-1,9.6,2.7,[-1,0,0]);}
  // north-west Indiana's industry south of the road (warehouses, rusty sheds, rail cars)
  for(let xx=-7642;xx<-6242;xx+=90+rnd()*40){if(Math.abs(xx+6942)<40)continue;const st=rnd()<.5?'rust':'warehouse';walls(bk(st),xx,z+40,xx+40+rnd()*30,z+80+rnd()*40,0,9+rnd()*8,8,8,W,{top:true,topG:bk('roof')});}}
 // ---- the Dan Ryan: walls, the Sox park beside it, Chinatown's gate, the skyline ahead
 function danRyan(){for(const sx of [-1,1])for(let zz=-9990;zz<-8460;zz+=6)boxP(Gp,XR+sx*22-.2,0,zz,XR+sx*22+.2,3.6,zz+5.8,[150,146,138,255]);
  // the Sox park: a modern bowl, light towers
  {const cx=-8272,cz=-9050,r=70;for(let k=0;k<4;k++)cyl(Gp,cx,k*6,cz,r-k*6,r-k*6-2,6,28,k%2?gray(80):gray(200),{cap:false});cyl(Gp,cx,0,cz,r-26,r-26,.3,28,[60,120,50,255]);
   for(const a of [.6,2.2,3.8,5.4]){const lx=cx+Math.cos(a)*(r+4),lz=cz+Math.sin(a)*(r+4);cyl(Gp,lx,0,lz,.6,.5,46,8,gray(170));boxP(Gp,lx-4,46,lz-.5,lx+4,50,lz+.5,gray(230));}
   boxP(Gp,cx-10,24,cz-r-2,cx+10,30,cz-r+1,gray(20));sign(Gs,'lm:sox',[cx,25,cz-r-2.05],-1,0,18,4,[0,0,-1]);}
  // Chinatown's gate (Wentworth & Cermak) just off the expressway
  {const gx=-8342,gz=-9490;for(const s of [-1,1])boxP(Gp,gx+s*8-.6,0,gz-.6,gx+s*8+.6,9,gz+.6,[176,30,36,255]);boxP(Gp,gx-11,9,gz-1.4,gx+11,10,gz+1.4,[40,120,70,255]);boxP(Gp,gx-9,10,gz-1,gx+9,11.4,gz+1,[176,30,36,255]);sign(Gs,'lm:chinatown',[gx,7.2,gz+.62],1,0,10,1.6,[0,0,1]);}
  {const xx=XR+13,zz=-9910;cyl(Gp,xx,0,zz,.15,.15,6.4,6,gray(150));boxP(Gp,xx-4.4,3.6,zz-.08,xx+4.4,6.6,zz,[30,100,58,255]);sign(Gs,'lm:congress',[xx,3.75,zz+.01],1,0,8.4,2.7,[0,0,1]);}}
 // ---- landmarks (by building lm / plaza kind)
 function landmarks(){const byLm=new Map();for(const b of city.blds)if(b.lm){if(!byLm.has(b.lm))byLm.set(b.lm,[]);byLm.get(b.lm).push(b);}const one=k=>(byLm.get(k)||[])[0];
  // Willis Tower: the two white antennas, the Skydeck's glass ledges
  {const tops=(byLm.get('willis')||[]).concat(byLm.get('willis-tube')||[]).filter(b=>b.h>230);
   for(const b of tops){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;cyl(Gp,cx,b.h,cz,.9,.5,48,8,gray(236));cyl(Gp,cx,b.h+48,cz,.45,.2,6,6,[220,40,30,255]);boxP(Gp,b.x0+2,b.h,b.z0+2,b.x1-2,b.h+3,b.z1-2,dkSteel);}
   const w=one('willis');if(w)for(let k=0;k<3;k++)boxP(Gp,w.x0-1.3,226,w.z0+2+k*4,w.x0,229,w.z0+5+k*4,[150,200,230,255]);}
  {const b=one('cbot');if(b){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,top=(b.y0||0)+b.h+14;cyl(Gp,cx,top,cz,.8,.6,5,8,[200,170,80,255]);blob(Gp,cx,top+5.6,cz,.8,[200,170,80,255],1);sign(Gs,'lm:cbot',[cx,32,b.z0-.05],-1,0,16,2,[0,0,-1]);}}
  for(const p of city.plazas)if(p.picasso){const cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2,r=rustC;boxP(Gp,cx-3,0,cz-3,cx+3,1,cz+3,gray(140));
   obox(Gp,cx,8,cz,2.6,7,.3,0,r);obox(Gp,cx-2.6,6,cz+2.4,.3,6,2.4,0,r);obox(Gp,cx+2.6,6,cz+2.4,.3,6,2.4,0,r);blob(Gp,cx,14.5,cz+1.2,3.2,r,1.2);for(let k=-2;k<=2;k++)obox(Gp,cx+k*.9,9,cz+.4,.06,4,.06,0,gray(60));}
  {const b=one('chitheatre');if(b){const x=b.x0,zc=(b.z0+b.z1)/2;boxP(Gp,x-4,4.2,zc-8,x,6.2,zc+8,[240,220,150,255]);boxP(Gp,x-4.05,4.4,zc-7.6,x-3.95,6,zc+7.6,[176,30,36,255]);
   boxP(Gp,x-2.4,6.4,zc-.5,x,24.6,zc+.5,[176,30,36,255]);'CHICAGO'.split('').forEach((ch,i)=>{const y=22-i*2.4;sign(Gs,'chl:'+ch,[x-1.2,y,zc-.52],1,0,2,2.1,[0,0,-1]);sign(Gs,'chl:'+ch,[x-1.2,y,zc+.52],1,0,2,2.1,[0,0,1]);});}}
  {const b=one('unionchi');if(b){for(let z=b.z0+2;z<b.z1-1;z+=3.2)cyl(Gp,b.x1+1.2,0,z,.7,.7,18,8,[214,206,190,255]);boxP(Gp,b.x1,18,b.z0,b.x1+2.4,20,b.z1,[200,192,176,255]);sign(Gs,'lm:unionchi',[b.x1+2.42,18.2,(b.z0+b.z1)/2],0,-1,14,1.6,[1,0,0]);}}
  {const b=one('firehouse');if(b)sign(Gs,'lm:firehouse',[b.x1+.06,5,(b.z0+b.z1)/2],0,-1,10,1.4,[1,0,0]);}
  {const b=one('beef');if(b){sign(Gs,'lm:beef',[(b.x0+b.x1)/2,4.9,b.z1+.08],1,0,15,1.4,[0,0,1]);}}
  {const b=one('artinst');if(b){const zc=(b.z0+b.z1)/2;for(const s of [-1,1]){boxP(Gp,b.x0-6,0,zc+s*9-1.2,b.x0-3,1.6,zc+s*9+1.2,gray(190));lion(b.x0-4.5,1.6,zc+s*9);}for(let z=b.z0+4;z<b.z1-3;z+=3)cyl(Gp,b.x0-.8,0,z,.5,.5,12,8,[214,206,190,255]);
   boxP(Gp,b.x0-3,0,zc-6,b.x0,.6,zc+6,gray(200));sign(Gs,'lm:artinst',[b.x0-.05,12.4,zc],0,1,16,1.6,[-1,0,0]);}}
  {const b=one('field');if(b){const xc=(b.x0+b.x1)/2;for(let x=b.x0+4;x<b.x1-3;x+=3)cyl(Gp,x,0,b.z0-1.2,.6,.6,16,8,[226,220,206,255]);tri(Gp,[b.x0+2,16,b.z0-1.5],[b.x1-2,16,b.z0-1.5],[xc,22,b.z0-1.5],[220,214,200,255]);boxP(Gp,b.x0+2,15.5,b.z0-2.6,b.x1-2,16.2,b.z0,[214,206,190,255]);sign(Gs,'lm:field',[xc,17,b.z0-1.55],-1,0,16,2,[0,0,-1]);}}
  for(const b of byLm.get('shedd')||[]){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;cyl(Gp,cx,b.h,cz,10,10,4,8,[214,206,190,255]);cyl(Gp,cx,b.h+4,cz,10,2,7,8,[170,180,170,255]);sign(Gs,'lm:shedd',[cx,b.h-3,b.z0-.06],-1,0,16,1.8,[0,0,-1]);}
  for(const b of byLm.get('adler')||[]){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;blob(Gp,cx,b.h,cz,9,[140,150,150,255],.6);}
  for(const p of city.plazas)if(p.kind==='soldier')soldierField(p);
  for(const b of byLm.get('marina-core')||[])marinaTower((b.x0+b.x1)/2,(b.z0+b.z1)/2);
  {const b=one('trump3');if(b){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;cyl(Gp,cx,b.y0+b.h,cz,1.2,.2,58,8,gray(200));}}
  {const b=one('wrigleybldg');if(b){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,c0=[239,234,220,255];walls(bk('terracotta'),cx-6,cz-6,cx+6,cz+6,b.h,b.h+16,6,7.4,W,{top:true});boxP(Gp,cx-4.5,b.h+16,cz-4.5,cx+4.5,b.h+24,cz+4.5,c0);cyl(Gp,cx,b.h+24,cz,3.4,.4,8,8,c0);
   for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){const fx=cx+nx*6.05,fz=cz+nz*6.05;boxP(Gp,fx-(nz?2:.05),b.h+9,fz-(nx?2:.05),fx+(nz?2:.05),b.h+13,fz+(nx?2:.05),[250,250,244,255]);boxP(Gp,fx-(nz?.08:.07),b.h+10.9,fz-(nx?.08:.07),fx+(nz?.08:.07),b.h+12.6,fz+(nx?.08:.07),gray(20));}}}
  {const b=one('tribune');if(b){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,c0=[206,198,180,255];walls(bk('limestone'),cx-8,cz-8,cx+8,cz+8,b.h,b.h+14,8,8,W,{top:true});for(let k=0;k<8;k++){const a=k/8*Math.PI*2;const px=cx+Math.cos(a)*9.5,pz=cz+Math.sin(a)*9.5;cyl(Gp,px,b.h,pz,.8,.1,22,6,c0);obox(Gp,(px+cx)/2,b.h+12,(pz+cz)/2,Math.abs(Math.cos(a))*4+.3,.3,Math.abs(Math.sin(a))*4+.3,0,c0);}
   sign(Gs,'lm:billygoat',[(b.x0+b.x1)/2,.3,b.z1+.06],1,0,10,1,[0,0,1]);}}
  {const b=one('watertower');if(b){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,c0=[214,204,176,255];walls(bk('limestone'),cx-4,cz-4,cx+4,cz+4,b.h,b.h+22,8,8,W,{top:true});walls(bk('limestone'),cx-2.4,cz-2.4,cx+2.4,cz+2.4,b.h+22,b.h+30,8,8,W,{top:true});cyl(Gp,cx,b.h+30,cz,2,.2,6,8,[80,90,90,255]);
   for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){cyl(Gp,b.x0+(dx<0?1:b.x1-b.x0-1),0,b.z0+(dz<0?1:b.z1-b.z0-1),1.2,1.2,b.h+4,8,c0);cyl(Gp,b.x0+(dx<0?1:b.x1-b.x0-1),b.h+4,b.z0+(dz<0?1:b.z1-b.z0-1),1.3,.2,3,8,c0);}}}
  {const b=one('hancock-base');if(b)hancock(b);}
  for(const p of city.plazas){if(p.kind==='millennium')millennium(p);if(p.kind==='buckingham')buckingham(p);if(p.kind==='wrigley')wrigleyField(p);if(p.kind==='navypier')navyPier(p);if(p.kind==='beach')beach(p);if(p.kind==='mill')millKit(p);if(p.kind==='marina')flat(bk('plaza'),p.x0,p.z0,p.x1,p.z1,CURB+.01,6);}
  {const b=one('ballroom');if(b){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;blob(Gp,cx,b.h,cz,13,[170,178,170,255],.5);}}
  // Gary: City Methodist Church's roofless nave (pointed window bays, trees growing inside), the stations and theatre falling apart
  for(const b of byLm.get('methodist')||[])methodistRuin(b);
  {const b=one('palace');if(b){const zc=(b.z0+b.z1)/2;boxP(Gp,b.x0-4,4.4,zc-7,b.x0,6.6,zc+7,[60,50,40,255]);sign(Gs,'lm:palace',[b.x0-4.05,4.6,zc],0,1,11,1.8,[-1,0,0]);boxP(Gp,b.x0-1.6,6.6,zc-.4,b.x0,13,zc+.4,[90,30,30,255]);}}
  {const b=one('hotelgary');if(b)sign(Gs,'lm:hotelgary',[(b.x0+b.x1)/2,b.h-4,b.z0-.06],-1,0,14,2.2,[0,0,-1]);}
  // the Jackson 5 house: flowers + the fence
  {const b=one('jackson5');if(b){for(let k=0;k<12;k++)blob(Gp,b.x0-1+rnd()*10,CURB+.3,b.z1+1+rnd()*2,.35,[[220,60,80,255],[250,200,60,255],[240,240,240,255]][k%3],.8);for(let x=b.x0-3;x<b.x1+3;x+=.4)boxP(Gp,x,CURB,b.z1+4,x+.08,CURB+1,b.z1+4.08,[240,240,240,255]);}}
  // town signs + the WELCOME TO CHICAGO sign where the Dan Ryan comes in
  {const xx=XR+16,zz=-9630;boxP(Gp,xx-5,0,zz-.5,xx+5,3.2,zz+.5,[60,70,90,255]);sign(Gs,'lm:chicago',[xx,1.4,zz+.52],1,0,9,1.6,[0,0,1]);}
  {const c=city.cells.find(c=>c.lm==='navypier');if(c){const x=c.x0+12,zz=(c.z0+c.z1)/2;for(const s of [-1,1])cyl(Gp,x,0,zz+s*14,.5,.5,9,8,[40,60,120,255]);boxP(Gp,x-.6,9,zz-15,x+.6,10.8,zz+15,[40,60,120,255]);sign(Gs,'lm:navypier',[x-.65,9.1,zz],0,1,12,1.6,[-1,0,0]);}}
  {const c=city.cells.find(c=>c.lm==='millennium');if(c)sign(Gs,'lm:millennium',[c.x0+10.6,.4,c.cz],0,1,8,1,[-1,0,0]);}
  {const c=city.cells.find(c=>c.lm==='lpzoo');if(c){const x=c.x0+10.6;boxP(Gp,x-.3,0,c.cz-3,x+.3,2.2,c.cz+3,[60,80,60,255]);sign(Gs,'lm:lpzoo',[x-.32,.6,c.cz],0,1,5.6,1.2,[-1,0,0]);}}
  {const c=city.cells.find(c=>c.lm==='oakbeach');if(c){const x=c.x0+4;boxP(Gp,x-.3,0,c.z1-40,x+.3,2.2,c.z1-34,[40,80,120,255]);sign(Gs,'lm:oakbeach',[x-.32,.6,c.z1-37],0,1,5.6,1.2,[-1,0,0]);}}
  {const c=city.cells.find(c=>c.lm==='garyworks');if(c){const x=-6322,zz=c.z1-2;for(let xx=c.x0;xx<c.x1;xx+=3){if(Math.abs(xx-x)<6)continue;boxP(Gp,xx,0,zz,xx+.08,2.4,zz+.08,gray(120));}boxP(Gp,c.x0,2.2,zz,c.x1,2.3,zz+.08,gray(130));sign(Gs,'lm:garyworks',[x,2.6,zz+.1],1,0,8,1.4,[0,0,1]);}}}
 function lion(x,y,z){const c=[80,96,72,255];boxP(Gp,x-1,y,z-.5,x+1,y+1,z+.5,c);boxP(Gp,x-1.1,y+.6,z-.55,x-.2,y+1.7,z+.55,c);blob(Gp,x-.8,y+1.6,z,.6,c,1);}
 function hancock(b){const x0=b.x0,x1=b.x1,z0=b.z0,z1=b.z1,cx=(x0+x1)/2,cz=(z0+z1)/2,H=200,k=.6,G=bk('blackglass');
  const P=(t,sx,sz)=>{const f=1-(1-k)*t;return [cx+sx*(x1-x0)/2*f,t*H,cz+sz*(z1-z0)/2*f];};
  const faces=[[[-1,1],[1,1],[0,0,1]],[[1,1],[1,-1],[1,0,0]],[[1,-1],[-1,-1],[0,0,-1]],[[-1,-1],[-1,1],[-1,0,0]]];
  for(const [[ax,az],[bx2,bz],n] of faces){const A0=P(0,ax,az),B0=P(0,bx2,bz),A1=P(1,ax,az),B1=P(1,bx2,bz),w=Math.hypot(B0[0]-A0[0],B0[2]-A0[2]);quad(G,A0,B0,B1,A1,n,[[0,H/8],[w/6,H/8],[w/6,0],[0,0]]);
   for(let tier=0;tier<5;tier++){const t0=tier/5,t1=(tier+1)/5,a0=P(t0,ax,az),b0=P(t0,bx2,bz),a1=P(t1,ax,az),b1=P(t1,bx2,bz),o=n.map(v=>v*.25);
    for(const [p,q] of [[a0,b1],[b0,a1]]){const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d),u=[d[0]/l,d[1]/l,d[2]/l],side=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]].map(v=>v*.6);
     quad(Gp,[p[0]+o[0]-side[0],p[1]-side[1],p[2]+o[2]-side[2]],[p[0]+o[0]+side[0],p[1]+side[1],p[2]+o[2]+side[2]],[q[0]+o[0]+side[0],q[1]+side[1],q[2]+o[2]+side[2]],[q[0]+o[0]-side[0],q[1]-side[1],q[2]+o[2]-side[2]],n,undefined,dkSteel);}
    boxP(Gp,Math.min(a1[0],b1[0])-.1+o[0],a1[1]-.4,Math.min(a1[2],b1[2])-.1+o[2],Math.max(a1[0],b1[0])+.1+o[0],a1[1]+.4,Math.max(a1[2],b1[2])+.1+o[2],dkSteel);}}
  const T0=P(1,-1,-1),T1=P(1,1,1);boxP(Gp,T0[0],H,T0[2],T1[0],H+3,T1[2],dkSteel);for(const s of [-1,1])cyl(Gp,cx+s*4,H+3,cz,.8,.3,54,8,gray(40));}
 function marinaTower(cx,cz){const core=[200,198,190,255],pet=[226,224,216,255];cyl(Gp,cx,0,cz,8,8,106,16,core);
  for(let y=1;y<56;y+=3.2){cyl(Gp,cx,y,cz,11,11,.4,16,gray(150));cyl(Gp,cx,y+.4,cz,10.6,10.6,.15,16,gray(60),{cap:false});}
  for(let y=58;y<104;y+=3){for(let i=0;i<16;i++){const a=i/16*Math.PI*2,b=(i+1)/16*Math.PI*2,m=(a+b)/2,P=(t,r)=>[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r];quad(Gp,P(a,8),P(b,8),[cx+Math.cos(m)*12,y,cz+Math.sin(m)*12],P(a,8),[0,1,0],undefined,pet);tri(Gp,P(a,8),[cx+Math.cos(m)*12,y,cz+Math.sin(m)*12],P(b,8),pet);
    obox(Gp,cx+Math.cos(m)*11.4,y+.5,cz+Math.sin(m)*11.4,.15,.5,1.4,-m,pet);}}
  cyl(Gp,cx,106,cz,8.4,8.4,1.2,16,gray(150));}
 function millennium(p){const cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;flat(bk('grass'),p.x0,p.z0,p.x1,p.z1,CURB+.01,10);
  // Cloud Gate ("the Bean") on its plaza, the Pritzker Pavilion's steel ribbons + trellis, the Crown Fountain's two glass towers
  const bx=p.x0+22,bz=p.z0+20,sil=[214,220,226,255];flat(bk('plaza'),bx-12,bz-10,bx+12,bz+10,CURB+.02,6);blob(Gp,bx-2.4,CURB+3.2,bz,5,sil,.62);blob(Gp,bx+2.4,CURB+3.2,bz,5,sil,.62);blob(Gp,bx,CURB+3.8,bz,4.6,sil,.6);
  const px=p.x1-14,pz=p.z0+18;for(let k=0;k<6;k++){const a=-1+k*.4,r=10+k*.8;quad(Gp,[px+Math.cos(a)*r,CURB,pz+Math.sin(a)*r],[px+Math.cos(a+.5)*r,CURB,pz+Math.sin(a+.5)*r],[px+Math.cos(a+.5)*(r+2),18-k,pz+Math.sin(a+.5)*(r+2)],[px+Math.cos(a)*(r+2),16+k,pz+Math.sin(a)*(r+2)],[1,0,0],undefined,sil);
   quad(Gp,[px+Math.cos(a)*(r+2),16+k,pz+Math.sin(a)*(r+2)],[px+Math.cos(a+.5)*(r+2),18-k,pz+Math.sin(a+.5)*(r+2)],[px+Math.cos(a+.5)*r,CURB,pz+Math.sin(a+.5)*r],[px+Math.cos(a)*r,CURB,pz+Math.sin(a)*r],[-1,0,0],undefined,sil);}
  for(let x=p.x0+30;x<p.x1-6;x+=7)boxP(Gp,x,11,p.z0+24,x+.25,11.3,p.z1-30,gray(176));for(let z=p.z0+24;z<p.z1-30;z+=7)boxP(Gp,p.x0+30,11,z,p.x1-6,11.3,z+.25,gray(176));
  for(const [x,z] of [[p.x0+30,p.z0+24],[p.x1-6,p.z0+24],[p.x0+30,p.z1-30],[p.x1-6,p.z1-30]])cyl(Gp,x,0,z,.5,.5,11,8,gray(176));
  for(const s of [0,1]){const fx=p.x0+8+s*22,fz=p.z1-10;boxP(Gp,fx-2.4,CURB,fz-1.6,fx+2.4,CURB+15,fz+1.6,[196,220,236,255]);}flat(bk('water'),p.x0+5,p.z1-14,p.x0+35,p.z1-6,CURB+.04,4,[150,186,222,255]);}
 function buckingham(p){const cx=p.x,cz=p.z,pink=[214,170,160,255];flat(bk('plaza'),p.x0,p.z0,p.x1,p.z1,CURB+.01,6);
  cyl(Gp,cx,CURB,cz,22,22,.8,32,pink);cyl(Gp,cx,CURB+.81,cz,21,21,.01,32,[110,160,210,255]);cyl(Gp,cx,CURB,cz,9,8,2.4,24,pink);cyl(Gp,cx,CURB+2.4,cz,6,5,2,20,pink);cyl(Gp,cx,CURB+4.4,cz,3.4,2.6,1.8,16,pink);cyl(Gp,cx,CURB+6.2,cz,1,.6,2.4,10,pink);
  cyl(Gp,cx,CURB+8.6,cz,.6,.2,10,8,[230,240,250,255]);blob(Gp,cx,CURB+18,cz,1.6,[230,240,250,255],1.3);for(let k=0;k<4;k++){const a=k*Math.PI/2+.78;blob(Gp,cx+Math.cos(a)*15,CURB+1.6,cz+Math.sin(a)*15,1.2,[90,140,110,255],1.1);}}
 function soldierField(p){const cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2,W2=(p.x1-p.x0)/2,D2=(p.z1-p.z0)/2,c0=[214,206,190,255];
  for(const s of [-1,1]){const x=cx+s*(W2-2);for(let z=p.z0+8;z<p.z1-8;z+=3.2)cyl(Gp,x,0,z,.8,.8,17,8,c0);boxP(Gp,x-1.2,17,p.z0+6,x+1.2,19,p.z1-6,c0);}
  // the "spaceship": the new bowl rising out of the old colonnades
  for(let k=0;k<5;k++){const y=14+k*3.4,ix=W2-14-k*.5,iz=D2-16-k*.5;walls(bk('chiglass'),cx-ix,cz-iz,cx+ix,cz+iz,y,y+3.4,7,8,W,{});}flat(bk('grass'),cx-W2+28,cz-D2+30,cx+W2-28,cz+D2-30,14.3,10);sign(Gs,'lm:soldier',[cx,20,p.z0+3.9],-1,0,18,2.2,[0,0,-1]);}
 function wrigleyField(p){const W2=p.x1-p.x0,D2=p.z1-p.z0;flat(bk('grass'),p.x0+10,p.z0+10,p.x1-8,p.z1-8,CURB+.02,10);
  const hx=p.x0+22,hz=p.z0+22;for(let k=0;k<12;k++){const a=k/12*Math.PI/2;quad(Gp,[hx,CURB+.03,hz],[hx+Math.cos(a)*40,CURB+.03,hz+Math.sin(a)*40],[hx+Math.cos(a+Math.PI/24)*40,CURB+.03,hz+Math.sin(a+Math.PI/24)*40],[hx,CURB+.03,hz],[0,1,0],undefined,[170,120,80,255]);}
  flat(bk('grass'),hx+8,hz+8,hx+24,hz+24,CURB+.04,10);
  // the ivy on the outfield walls, the hand-turned scoreboard over the bleachers, the red marquee on the corner
  quad(bk('ivy'),[p.x1-8,CURB,p.z0+D2*.25],[p.x1-8,CURB,p.z1-8],[p.x1-8,4,p.z1-8],[p.x1-8,4,p.z0+D2*.25],[-1,0,0],[[0,1],[D2/4,1],[D2/4,0],[0,0]]);
  quad(bk('ivy'),[p.x0+W2*.35,CURB,p.z1-8],[p.x1-8,CURB,p.z1-8],[p.x1-8,4,p.z1-8],[p.x0+W2*.35,4,p.z1-8],[0,0,-1],[[0,1],[W2/4,1],[W2/4,0],[0,0]]);
  boxP(Gp,p.x1-30,9,p.z1-6,p.x1-4,19,p.z1-3,[30,80,40,255]);for(let i=0;i<10;i++)boxP(Gp,p.x1-28+i*2.4,11,p.z1-6.05,p.x1-27+i*2.4,13,p.z1-6,gray(240));
  const mx=p.x0-3,mz=p.z0-3;for(const s of [-1,1])cyl(Gp,mx+s*3,0,mz,.25,.25,6,8,gray(40));boxP(Gp,mx-5,4,mz-.4,mx+5,7.6,mz+.4,[176,30,36,255]);sign(Gs,'lm:wrigley',[mx,5.8,mz-.42],-1,0,9,1.6,[0,0,-1]);sign(Gs,'lm:cubs',[mx,4.2,mz-.42],-1,0,9,1.4,[0,0,-1]);
  for(let x=p.x0+30;x<p.x1-30;x+=12)if(rnd()<.6)boxP(Gp,x,0,p.z1+18,x+10,8,p.z1+26,gray(120));}
 function navyPier(p){flat(bk('plaza'),p.x0,p.z0,p.x1,p.z1,CURB,6);boxP(Gp,p.x0,-1.8,p.z0,p.x1,CURB,p.z0+.3,gray(130));boxP(Gp,p.x0,-1.8,p.z1-.3,p.x1,CURB,p.z1,gray(130));boxP(Gp,p.x1-.3,-1.8,p.z0,p.x1,CURB,p.z1,gray(130));
  for(let x=p.x0;x<p.x1;x+=2.5){boxP(Gp,x,CURB,p.z0,x+.08,CURB+1.1,p.z0+.08,gray(40));boxP(Gp,x,CURB,p.z1-.08,x+.08,CURB+1.1,p.z1,gray(40));}
  // the Centennial Wheel (turns), its legs, a carousel
  const wx=p.x0+250,wz=(p.z0+p.z1)/2,R=28,cy=R+5;for(const s of [-1,1]){obox(Gp,wx-8,cy/2,wz+s*4,.5,cy/2,.5,0,gray(200));obox(Gp,wx+8,cy/2,wz+s*4,.5,cy/2,.5,0,gray(200));}boxP(Gp,wx-.6,cy-.6,wz-4.5,wx+.6,cy+.6,wz+4.5,gray(200));
  spin&&spin('wheel',g=>{const n=42,wh=[236,238,240,255];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,A=[Math.cos(a)*R,Math.sin(a)*R],B=[Math.cos(b)*R,Math.sin(b)*R];for(const z of [-1.4,1.4])quad(g,[A[0],A[1],z],[B[0],B[1],z],[B[0]*.97,B[1]*.97,z],[A[0]*.97,A[1]*.97,z],[0,0,Math.sign(z)],undefined,wh);
    if(i%2===0){blade(g,a,R,.2,wh);const gx=Math.cos(a)*R,gy=Math.sin(a)*R;boxP(g,gx-1,gy-1.6,-1,gx+1,gy,1,[30,80,160,255]);}}},{x:wx,y:cy,z:wz,yaw:0,w:.06,a0:0});
  cyl(Gp,p.x0+150,CURB,wz,6,6,.6,16,[220,200,140,255]);cyl(Gp,p.x0+150,CURB+.6,wz,.4,.4,4,8,gray(200));cyl(Gp,p.x0+150,CURB+4.6,wz,6.4,1,2,16,[200,40,40,255]);}
 function beach(p){flat(bk('sand'),p.x0,p.z0,p.x1,p.z1,CURB-.1,6);for(let i=0;i<26;i++){const x=p.x0+6+rnd()*(p.x1-p.x0-10),z=p.z0+6+rnd()*(p.z1-p.z0-12),c=[[220,60,60,255],[60,120,220,255],[250,210,60,255],[60,180,120,255]][i%4];
   cyl(Gp,x,CURB-.1,z,.05,.05,2.2,6,gray(220));cyl(Gp,x,CURB+1.6,z,1.4,.05,.6,10,c);boxP(Gp,x+.6,CURB-.08,z-.5,x+2.4,CURB-.06,z+.5,c);}
  {const x=p.x0+20,z=(p.z0+p.z1)/2;for(const [dx,dz] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]])cyl(Gp,x+dx,0,z+dz,.08,.08,2.4,6,[240,240,236,255]);boxP(Gp,x-1,2.4,z-1,x+1,2.6,z+1,[240,240,236,255]);boxP(Gp,x-1,2.6,z-1,x-.9,3.6,z+1,[220,60,60,255]);}}
 function millKit(p){const ore=[140,70,50,255];
  // blast furnaces with their four stoves, stacks (smoke + the odd flame), ore piles, rail cars, pipes
  for(const fx of [p.x0+320,p.x0+470,p.x0+620]){const fz=p.z0+40;cyl(Gp,fx,0,fz,7,5,34,14,rustC);cyl(Gp,fx,34,fz,3,2,12,10,gray(90));for(let k=0;k<4;k++){cyl(Gp,fx-30+k*9,0,fz+22,3.4,3.4,30,12,gray(120));blob(Gp,fx-30+k*9,30,fz+22,3.4,gray(120),.6);}
   obox(Gp,fx-14,26,fz+11,14,1,1,0,gray(80));}
  for(let k=0;k<6;k++){const sx=p.x0+80+k*90,sz=p.z0+150;cyl(Gp,sx,0,sz,3,2.2,62,10,k%2?[180,50,40,255]:gray(150));for(let j=0;j<4;j++)blob(Gp,sx+j*4,64+j*7,sz-j*2,3+j*2.4,[110+j*12,108+j*12,104+j*12,255],.8);if(k%3===0)blob(Gp,sx,62,sz,1.8,[255,140,40,255],1.6);}
  for(let k=0;k<5;k++){const ox=p.x0+60+k*70,oz=p.z0+20;cyl(Gp,ox,0,oz,16,.5,12,14,ore);}
  for(let k=0;k<10;k++){const rx=p.x0+40+k*16;boxP(Gp,rx,.9,p.z1-24,rx+14,3.6,p.z1-21,[90,60,40,255]);}
  for(let x=p.x0+10;x<p.x1-10;x+=40)boxP(Gp,x,6,p.z0+120,x+40,7,p.z0+121,gray(110));}
 function methodistRuin(b){const st=[118,112,100,255],H=17,x0=b.x0,x1=b.x1,z0=b.z0,z1=b.z1;
  const wallRun=(alongX,fix,a0,a1,o)=>{for(let a=a0;a<a1;a+=4){const pierEnd=Math.min(a1,a+1.4);alongX?boxP(Gp,a,0,fix,pierEnd,H,fix+o,st):boxP(Gp,fix,0,a,fix+o,H,pierEnd,st);
    if(pierEnd<a1){const e=Math.min(a1,a+4);alongX?(boxP(Gp,pierEnd,0,fix,e,3,fix+o,st),boxP(Gp,pierEnd,13.5,fix,e,H,fix+o,st)):(boxP(Gp,fix,0,pierEnd,fix+o,3,e,st),boxP(Gp,fix,13.5,pierEnd,fix+o,H,e,st));}}};
  wallRun(true,z0,x0,x1,.9);wallRun(true,z1-.9,x0,x1,.9);wallRun(false,x0,z0,z1,.9);wallRun(false,x1-.9,z0,z1,.9);
  for(let i=0;i<7;i++)tree(x0+3+rnd()*(x1-x0-6),z0+3+rnd()*(z1-z0-6),0);flat(bk('weeds'),x0+.9,z0+.9,x1-.9,z1-.9,.05,6);}
 function weeds(p){flat(bk('weeds'),p.x0,p.z0,p.x1,p.z1,CURB+.012,6);const n=Math.max(2,(p.x1-p.x0)*(p.z1-p.z0)/40|0);
  for(let i=0;i<n;i++){const x=p.x0+1+rnd()*(p.x1-p.x0-2),z=p.z0+1+rnd()*(p.z1-p.z0-2),r=rnd();if(r<.6)blob(Gp,x,CURB+.4,z,.6+rnd()*.6,[90+rnd()*40|0,96+rnd()*40|0,40,255],1.1);
   else if(r<.75)cyl(Gp,x,CURB,z,.38,.38,.25,8,gray(25));else if(r<.86)blob(Gp,x,CURB+.25,z,.4,gray(20),.8);else if(r<.92){boxP(Gp,x-1,CURB+.3,z-2.2,x+1,CURB+1.3,z+2.2,[[110,60,40,255],[60,60,64,255],[40,40,44,255]][(rnd()*3)|0]);}else boxP(Gp,x-.3,CURB,z-.4,x+.3,CURB+1.1,z+.4,[60,60,100,255]);}
  if(rnd()<.6){const z=p.z0+.3;for(let x=p.x0;x<p.x1;x+=2.5)boxP(Gp,x,CURB,z,x+.06,CURB+1.8,z+.06,gray(130));boxP(Gp,p.x0,CURB+1.7,z,p.x1,CURB+1.78,z+.05,gray(140));}}
 function zoo(p){for(let k=0;k<5;k++){const x=p.x0+30+k*60,z=p.z0+40+rnd()*60;boxP(Gp,x,CURB,z,x+14,CURB+5,z+10,[160,140,110,255]);gableRoof(x-.3,z-.3,x+14.3,z+10.3,CURB+5,2,[90,70,60,255]);}
  {const x=p.x1-60,z=p.z0+40;walls(bk('glass'),x,z,x+30,z+16,CURB,CURB+8,7,8,W,{});blob(Gp,x+15,CURB+8,z+8,8,[170,200,190,255],.6);}}
 // the lakefront: Lake Shore Dr's park strip, trees, the path along the water
 function lakefront(){for(let z=-11530;z<-9550;z+=9){if(z>-10795&&z<-10745)continue;if(z>-11435&&z<-10945)continue;if(z>-9868&&z<-9712)continue;flat(bk('plaza'),-7474,z,LAKE_X,z+9,.02,6);if(rnd()<.55)tree(-7468,z+4,0);}}
 // ---- beyond the playable streets: more city (towers near the Loop, three-flats north, two-flats south), Gary's rot, industry
 function filler(){const st=['brick','brickTan','concrete','stone','glass','chiglass','limestone'];
  for(let gx=-80;gx<=-18;gx++)for(let gz=-186;gz<=-123;gz++){const x0=gx*72-3542,z0=gz*84+2470,x1=x0+72,z1=z0+84,cx=(x0+x1)/2,cz=(z0+z1)/2;
   if(IND_inRegion(cx,cz,46)||[[x0,z0],[x1,z0],[x0,z1],[x1,z1],[cx,cz]].some(([a,b])=>CHI.inWater(a,b)||IND_inRegion(a,b,8)))continue;
   if(Math.abs(cz-ZT)<120||Math.abs(cx-XR)<40&&cz>-10010&&cz<-8330||Math.abs(cx-HX)<90&&cz>-8430)continue;
   if(Math.hypot(cx+8272,cz+9050)<110||Math.abs(cx+8342)<30&&Math.abs(cz+9490)<20)continue;
   if(cz>-7830||cx<-9342)continue;
   const L={x0:x0+10.5,x1:x1-10.5,z0:z0+10.5,z1:z1-10.5},d=Math.hypot(cx-CORE.x,cz-CORE.z);flat(ga,x0,z0,x1,z1,.005,8);
   if(cx>-6962&&cz>-8650){// Gary's neighbourhoods: burned and boarded houses, weeds
    flat(bk('weeds'),L.x0,L.z0,L.x1,L.z1,.01,6);for(let k=0;k<4;k++)if(rnd()<.6){const hx=L.x0+rnd()*40,hz=L.z0+rnd()*50;walls(bk(rnd()<.4?'burnt':'garysiding'),hx,hz,hx+9,hz+8,0,5.5,8,5.5,W,{});gableRoof(hx-.3,hz-.3,hx+9.3,hz+8.3,5.5,2.2,[60,54,50,255]);}continue;}
   if(cz>-8650&&cx>-8342){if(rnd()<.6)walls(bk(rnd()<.5?'rust':'warehouse'),L.x0,L.z0,L.x1,L.z1,0,8+rnd()*8,8,8,W,{top:true,topG:bk('roof')});continue;}
   if(d<1100){const tall=d<700?(rnd()<.35?70+rnd()*110:24+rnd()*50):14+rnd()*30;const xm=(L.x0+L.x1)/2;for(const [a,b2] of [[L.x0,xm],[xm,L.x1]]){const h=tall*(.6+rnd()*.6),s=st[Math.floor(rnd()*st.length)],[su,sv]=x.FACADE[s]||[8,8];
     walls(bk(s),a,L.z0,b2,L.z1,0,h,su,sv,[230+rnd()*25|0,225+rnd()*30|0,220+rnd()*35|0,255],{top:true,topG:bk('roof')});}flat(bk('walk'),x0+6,z0+6,x1-6,z1-6,.15,4);continue;}
   // the neighbourhoods: three-flats and two-flats, trees
   for(const sd of [0,1])for(let xx=L.x0;xx<L.x1-8;xx+=9){if(rnd()<.2)continue;const z=sd?L.z1-14:L.z0;walls(bk(cz<-10930?'brownstone':rnd()<.6?'brick':'brickTan'),xx,z,xx+8,z+14,0,9+rnd()*3,8,cz<-10930?11:7.2,W,{top:true,topG:bk('roof')});}
   for(let k=0;k<4;k++)tree(x0+rnd()*72,z0+40+rnd()*6,0);}}
}
Object.assign(exports,{TEX,FACADE,LABELS,dress});
