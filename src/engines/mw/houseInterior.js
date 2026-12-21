"use strict";
// Draws the main floor of Mom & Dad's townhome (room data + what it's made from in interiors.js MOMDAD). Every big
// surface has a painted texture that a GPT picture can replace (slots home-* in src/data/cityTextures.js, made from the
// listing photos): oak floor, gray walls, the navy accent wall, ceiling, carpet, espresso cabinets (base + upper),
// granite, the subway backsplash, white doors, the fireplace and the river view through the glass. Small things
// (appliances, lights, furniture) are vertex-coloured boxes.
const WB=require("src/engines/mw/world.js");
const IN=require("src/engines/mw/interiors.js");
const {geo,quad,boxP,walls,cyl,blob,bake,canvas}=WB;

// ---------------------------------------------------------------- painted stand-ins (what GPT's pictures replace)
const noise=(g,w,h,n,a)=>{for(let i=0;i<n;i++){const v=(Math.random()-.5)*a;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}};
// natural oak strip floor, boards run along the house (street to river)
function oakTex(){const [c,g]=canvas(512);const bw=512/26;for(let i=0;i<26;i++){const x=i*bw;let y=-Math.random()*300;while(y<512){const l=120+Math.random()*260,t=(Math.random()-.5)*28;
  g.fillStyle=`rgb(${190+t|0},${135+t*.8|0},${80+t*.5|0})`;g.fillRect(x,y,bw,l);for(let k=0;k<4;k++){g.fillStyle=`rgba(110,60,25,${.05+Math.random()*.07})`;g.fillRect(x+Math.random()*bw,y,1+Math.random(),l);}
  g.fillStyle='rgba(60,32,12,.55)';g.fillRect(x,y,bw,2);y+=l;}g.fillStyle='rgba(60,32,12,.5)';g.fillRect(x,0,2,512);}return c;}
function paintTex(col,n=2500){return ()=>{const [c,g]=canvas(256);g.fillStyle=col;g.fillRect(0,0,256,256);noise(g,256,256,n,.04);return c;};}
const wallTex=paintTex('#aeb2b5'),accentTex=paintTex('#2e3c5e',1800),ceilTex=paintTex('#f2f1ee',1200);
function carpetTex(){const [c,g]=canvas(256);g.fillStyle='#b9ad9b';g.fillRect(0,0,256,256);noise(g,256,256,14000,.12);return c;}
// espresso shaker cabinets: one copy = two doors side by side (base: a drawer row on top)
function cabTex(base){return ()=>{const [c,g]=canvas(512,base?384:362);const w=512,h=c.height;g.fillStyle='#2b1d17';g.fillRect(0,0,w,h);
  const panel=(x,y,pw,ph)=>{g.fillStyle='#3a2820';g.fillRect(x,y,pw,ph);g.fillStyle='#24180f';g.fillRect(x+pw*.16,y+ph*.12,pw*.68,ph*.76);g.strokeStyle='#4a3328';g.lineWidth=3;g.strokeRect(x+pw*.16,y+ph*.12,pw*.68,ph*.76);};
  const pull=(x,y,len,hz)=>{g.fillStyle='#b9bcbe';if(hz)g.fillRect(x-len/2,y-3,len,6);else g.fillRect(x-3,y-len/2,6,len);};
  if(base){panel(8,8,w/2-12,h*.2);panel(w/2+4,8,w/2-12,h*.2);pull(w/4,h*.11,70,true);pull(w*.75,h*.11,70,true);panel(8,h*.25,w/2-12,h*.72);panel(w/2+4,h*.25,w/2-12,h*.72);pull(w/2-30,h*.42,80);pull(w/2+30,h*.42,80);}
  else{panel(8,8,w/2-12,h-16);panel(w/2+4,8,w/2-12,h-16);pull(w/2-30,h*.8,80);pull(w/2+30,h*.8,80);}
  noise(g,w,h,2500,.05);return c;};}
// speckled tan/brown/black granite
function graniteTex(){const [c,g]=canvas(512);g.fillStyle='#bdb2a2';g.fillRect(0,0,512,512);const cols=['#7a6a5a','#3b3029','#d8cfc2','#9a8670','#5b4c40','#efe8dd'];
 for(let i=0;i<26000;i++){g.fillStyle=cols[i%cols.length];const r=Math.random()*2.6+.4;g.beginPath();g.arc(Math.random()*512,Math.random()*512,r,0,7);g.fill();}return c;}
// white subway tile with a glass mosaic strip
function backsplashTex(){const [c,g]=canvas(512,213);g.fillStyle='#c9cbca';g.fillRect(0,0,512,213);const th=26,tw=64;
 for(let r=0;r*th<213;r++){const y=r*th;if(y>=120&&y<146)continue;for(let x=(r%2)*-tw/2;x<512;x+=tw){g.fillStyle=`rgb(${236+Math.random()*10|0},${237+Math.random()*10|0},${236+Math.random()*10|0})`;g.fillRect(x+1,y+1,tw-2,th-2);}}
 for(let x=0;x<512;x+=13){const v=Math.random();g.fillStyle=v<.33?'#8a8d8e':v<.66?'#5d6063':'#b8b2a5';g.fillRect(x+1,121,11,11);g.fillStyle=v<.5?'#6f7375':'#a39c90';g.fillRect(x+1,133,11,11);}return c;}
// white six-panel door
function doorTex(){const [c,g]=canvas(256,584);g.fillStyle='#f1f0ec';g.fillRect(0,0,256,584);g.strokeStyle='#cfcdc6';g.lineWidth=4;
 for(const [x,y,w,h] of [[30,30,85,90],[141,30,85,90],[30,150,85,190],[141,150,85,190],[30,370,85,180],[141,370,85,180]])g.strokeRect(x,y,w,h);
 g.fillStyle='#a9abad';g.beginPath();g.arc(220,300,9,0,7);g.fill();return c;}
// the fireplace: white mantel surround, black glass gas insert with logs
function fireplaceTex(){const [c,g]=canvas(512,400);g.fillStyle='#f3f2ee';g.fillRect(0,0,512,400);g.fillStyle='#e3e1da';g.fillRect(0,0,512,40);g.fillRect(0,0,50,400);g.fillRect(462,0,50,400);
 g.fillStyle='#d9d6cf';g.fillRect(80,90,352,310);g.fillStyle='#141414';g.fillRect(105,115,302,285);g.fillStyle='#2a2a2a';g.fillRect(125,135,262,245);
 g.fillStyle='#5a3a22';g.fillRect(160,320,190,22);g.fillRect(185,300,150,20);return c;}
// out the back: the white deck railing, the Ohio river and the far shore
function viewTex(){const [c,g]=canvas(1024,512);const sky=g.createLinearGradient(0,0,0,230);sky.addColorStop(0,'#8db4d8');sky.addColorStop(1,'#d8e3ea');g.fillStyle=sky;g.fillRect(0,0,1024,512);
 g.fillStyle='#6f7e6a';g.beginPath();g.moveTo(0,215);for(let x=0;x<=1024;x+=32)g.lineTo(x,200-Math.sin(x*.01)*10-Math.random()*8);g.lineTo(1024,240);g.lineTo(0,240);g.fill();
 for(let i=0;i<40;i++){g.fillStyle=['#e8e0d0','#b9b2a6','#8e5e48'][i%3];g.fillRect(Math.random()*1024,205+Math.random()*20,6+Math.random()*8,5+Math.random()*6);}
 const river=g.createLinearGradient(0,240,0,400);river.addColorStop(0,'#7a8a86');river.addColorStop(1,'#5b6c69');g.fillStyle=river;g.fillRect(0,236,1024,170);
 g.fillStyle='#7d8c5a';g.fillRect(0,395,1024,40);g.fillStyle='#f4f3ef';g.fillRect(0,410,1024,12);for(let x=0;x<1024;x+=26)g.fillRect(x,410,7,102);g.fillRect(0,490,1024,10);
 g.fillStyle='#8a7d70';g.fillRect(0,500,1024,12);return c;}

// ---------------------------------------------------------------- build
function buildHouse(R,room=IN.MOMDAD,art={}){
 const SL=require("src/data/cityTextures.js").SLOTS,per=k=>SL['home-'+k]?SL['home-'+k].m:[1,1];
 const r=room,W=r.W,D=r.D,H=r.H;
 // r.mirror: the room is built side to side reversed (lx 0 = the EAST wall in the world). Mom & Dad's: the listing photos
 // were the other end unit; the real house is their mirror image (owner, Dec 20-21).
 const MIR=!!r.mirror,X=lx=>r.x0+(MIR?W-lx:lx),Z=lz=>r.z0+D-lz,mn=n=>MIR?[-n[0],n[1],n[2]]:n,lo=(a,b)=>Math.min(X(a),X(b)),hi=(a,b)=>Math.max(X(a),X(b));
 const G={};const g=k=>G[k]||(G[k]=geo());
 const col=(r0,g0,b0)=>[r0,g0,b0,255];
 // plain box in local coords
 const box=(lx0,y0,lz0,lx1,y1,lz1,c)=>boxP(g('plain'),lo(lx0,lx1),y0,Z(lz1),hi(lx0,lx1),y1,Z(lz0),c);
 // textured box: its sides at the slot's metres per copy, its top in another texture (or plain)
 const tbox=(k,lx0,y0,lz0,lx1,y1,lz1,{top=null,v0=0}={})=>{const [su,sv]=per(k);walls(g(k),lo(lx0,lx1),Z(lz1),hi(lx0,lx1),Z(lz0),y0,y1,su,sv,[255,255,255,255],{v0});
  if(top){const [tu,tv]=per(top);const T=g(top),x0=lo(lx0,lx1),x1=hi(lx0,lx1),z0=Z(lz1),z1=Z(lz0);quad(T,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[[x0/tu,z1/tv],[x1/tu,z1/tv],[x1/tu,z0/tv],[x0/tu,z0/tv]]);}};
 // a flat picture on a wall: n = the inward normal (world), centred (lx,y,lz), w x h, uv one copy (or tiled by metres)
 const face=(k,lx,y,lz,w,h,n0,tile=false)=>{const n=mn(n0),p=[X(lx),y,Z(lz)],dx=n[2],dz=-n[0],[su,sv]=per(k),u=tile?w/su:1,v=tile?h/sv:1;
  quad(g(k),[p[0]-dx*w/2,p[1]-h/2,p[2]-dz*w/2],[p[0]+dx*w/2,p[1]-h/2,p[2]+dz*w/2],[p[0]+dx*w/2,p[1]+h/2,p[2]+dz*w/2],[p[0]-dx*w/2,p[1]+h/2,p[2]-dz*w/2],n,[[0,v],[u,v],[u,0],[0,0]]);};
 const N={west:[1,0,0],east:[-1,0,0],front:[0,0,-1],back:[0,0,1]};// inward normals (front wall = street, world z0+D)
 // ---- floor (oak; carpet on the stairs), ceiling
 const x0=X(0),x1=X(W),zb=Z(D),zf=Z(0),[fu,fv]=per('floor');
 quad(g('floor'),[x0,0,zf],[x1,0,zf],[x1,0,zb],[x0,0,zb],[0,1,0],[[0,0],[W/fu,0],[W/fu,D/fv],[0,D/fv]]);
 const [cu,cv]=per('ceil');quad(g('ceil'),[x0,H,zb],[x1,H,zb],[x1,H,zf],[x0,H,zf],[0,-1,0],[[0,0],[W/cu,0],[W/cu,D/cv],[0,D/cv]]);
 // ---- walls with openings: a wall is cut into pieces round its holes [a,b,y0,y1] (a,b along the wall in local metres)
 const [wu,wv]=per('wall');
 const wallRun=(k,along,len,holes,n)=>{// along(t,y) -> world point; pieces between holes, below and above each
  const piece=(t0,t1,y0,y1)=>{if(t1-t0<.001||y1-y0<.001)return;const a=along(t0,y0),b=along(t1,y0),c2=along(t1,y1),d=along(t0,y1);quad(g(k),a,b,c2,d,mn(n),[[t0/wu,1-y0/wv],[t1/wu,1-y0/wv],[t1/wu,1-y1/wv],[t0/wu,1-y1/wv]]);};
  const hs=holes.slice().sort((p,q)=>p[0]-q[0]);let t=0;for(const [a,b,y0,y1] of hs){piece(t,a,0,H);piece(a,b,0,y0);piece(a,b,y1,H);t=b;}piece(t,len,0,H);};
 // west (end) wall, lz along: the dining window + the navy accent section round the fireplace (drawn over it)
 wallRun('wall',(t,y)=>[X(0),y,Z(t)],D,[[7.6,9.2,.9,2.15]],N.west);
 face('accent',.004,H/2,11.95,2.6,H,N.west,true);
 // river (back) wall, lx along (from the east corner so it faces in): picture window + sliders
 wallRun('wall',(t,y)=>[X(W-t),y,Z(D)],W,[[W-3.1,W-.5,.55,2.2],[W-7.6,W-4.0,0,2.15]],N.back);
 // street (front) wall: the front door with two sidelights + a transom
 wallRun('wall',(t,y)=>[X(t),y,Z(0)],W,[[r.door[0]-.4,r.door[1]+.4,0,2.45]],N.front);
 // east (party) wall
 wallRun('wall',(t,y)=>[X(W),y,Z(D-t)],D,[],N.east);
 // ---- glass: the view out back, through the dining window and the front sidelights
 const V=g('view');const vq=(a,b,c2,d,n,u0,u1,v0=0,v1=1)=>quad(V,a,b,c2,d,mn(n),[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]);
 const bz=Z(D)+.03;vq([X(.5),.55,bz],[X(3.1),.55,bz],[X(3.1),2.2,bz],[X(.5),2.2,bz],N.back,.02,.3,.15,.95);
 vq([X(4.0),0,bz],[X(7.6),0,bz],[X(7.6),2.15,bz],[X(4.0),2.15,bz],N.back,.38,.98,.05,1);
 vq([X(-.03),.9,Z(9.2)],[X(-.03),.9,Z(7.6)],[X(-.03),2.15,Z(7.6)],[X(-.03),2.15,Z(9.2)],N.west,.6,.8,.2,.75);
 const fz=Z(0)-.03;for(const [a,b] of [[r.door[0]-.38,r.door[0]-.06],[r.door[1]+.06,r.door[1]+.38]])vq([X(a),.1,fz],[X(b),.1,fz],[X(b),2.05,fz],[X(a),2.05,fz],N.front,.1,.14,.2,.9);
 // window/slider frames + grids (white), the shade over the picture window (beige, a quarter down)
 const wh=col(244,243,239),trim=col(236,235,230);
 const frameBack=(a,b,y0,y1,splits,grid)=>{const z0=D-.06,z1=D;box(a-.05,y0-.05,z0,b+.05,y0,z1,wh);box(a-.05,y1,z0,b+.05,y1+.06,z1,wh);box(a-.06,y0,z0,a,y1,z1,wh);box(b,y0,z0,b+.06,y1,z1,wh);
  for(let i=1;i<splits;i++){const x=a+(b-a)*i/splits;box(x-.03,y0,z0,x+.03,y1,z1,wh);}
  if(grid)for(let i=0;i<splits;i++){const xa=a+(b-a)*i/splits,xb=a+(b-a)*(i+1)/splits;box(xa,y1-.42,z0-.01,xb,y1-.4,z1,wh);for(const f of [.33,.67])box(xa+(xb-xa)*f-.01,y1-.42,z0-.01,xa+(xb-xa)*f+.01,y1,z1,wh);}};
 frameBack(.5,3.1,.55,2.2,2,false);frameBack(4.0,7.6,0,2.15,3,true);box(.45,1.78,D-.12,3.15,2.24,D-.06,col(222,214,196));box(.45,2.24,D-.16,3.15,2.42,D-.04,wh);
 box(-0,.85,7.55,.06,.9,9.25,wh);box(0,2.15,7.55,.06,2.21,9.25,wh);box(0,.9,7.55,.06,2.15,7.61,wh);box(0,.9,9.19,.06,2.15,9.25,wh);
 // ---- skirting all round (white)
 for(const [a,b,c2,d] of [[0,0,.02,D],[W-.02,0,W,D],[0,D-.02,W,D],[0,0,W,.02]])box(a,0,b,c2,.11,d,trim);
 // ---- front door: dark stained wood with a little arched light, sidelights framed white, transom over all three
 const dz=.02;box(r.door[0],0,0,r.door[1],2.05,dz+.03,col(62,36,26));box(r.door[0]+.25,1.55,dz+.03,r.door[1]-.25,1.9,dz+.035,col(150,170,185));box(r.door[1]-.14,1.0,dz+.03,r.door[1]-.1,1.08,dz+.09,col(40,40,42));
 for(const x of [r.door[0]-.42,r.door[0]-.06,r.door[1]+.02,r.door[1]+.38])box(x,0,0,x+.06,2.45,.05,wh);box(r.door[0]-.42,2.05,0,r.door[1]+.42,2.11,.05,wh);box(r.door[0]-.42,2.39,0,r.door[1]+.42,2.45,.05,wh);
 box(r.door[0]-.36,2.11,0,r.door[1]+.36,2.39,.02,col(160,180,195));
 // ---- coat closet: two white doors on its north face; the closet box itself is wall
 tbox('wall',3.0,0,0,4.45,H,.62);face('door',3.38,1.03,.625,.72,2.05,N.back);face('door',4.08,1.03,.625,.72,2.05,N.back);
 // ---- stairs up (carpet, white risers, oak handrail on white balusters) and the stairwell down behind a half wall
 const steps=13,run=(4.45-.35)/steps,rise=H/steps;
 for(let i=0;i<steps;i++){const lz0=.35+i*run;tbox('carpet',6.95,0,lz0,8.1,rise*(i+1),lz0+run,{top:'carpet'});box(6.95,rise*i,lz0-.005,8.1,rise*(i+1),lz0,wh);}
 for(let i=0;i<=steps;i+=1){const lz=.4+i*run,y=rise*i;box(6.9,y,lz-.02,6.94,y+.9,lz+.02,wh);}
 {const a=[X(6.92),.92,Z(.35)],b=[X(6.92),H+.9-.2,Z(4.45)];const L=Math.hypot(b[1]-a[1],b[2]-a[2]),ang=Math.atan2(b[1]-a[1],-(b[2]-a[2]));void L;void ang;
  for(let i=0;i<24;i++){const t0=i/24,t1=(i+1)/24,za=Z(.35+(4.1)*t0),zb2=Z(.35+4.1*t1),ya=.92+(H-.2)*t0,yb=.92+(H-.2)*t1;boxP(g('plain'),lo(6.88,6.96),Math.min(ya,yb),Math.min(za,zb2),hi(6.88,6.96),Math.max(ya,yb)+.05,Math.max(za,zb2),col(150,98,58));}}
 tbox('wall',5.55,0,.35,5.65,1.0,3.4);box(5.5,1.0,.3,5.7,1.05,3.45,trim);tbox('wall',5.55,0,3.35,6.95,1.0,3.45);box(5.5,1.0,3.3,6.95,1.05,3.5,trim);
 box(5.65,-.02,.35,6.95,.002,3.35,col(46,40,36));// the dark well going down
 for(let i=1;i<5;i++)box(5.65,-.01,.35+i*.6,6.95,.004,.35+i*.6+.05,col(70,62,56));
 // ---- powder room (a wall box) with its door facing the hall, a light switch
 tbox('wall',5.0,0,4.5,8.1,H,6.3);face('door',4.995,1.03,5.4,.8,2.05,[-1,0,0]);box(4.98,1.2,6.0,5.0,1.3,6.08,wh);
 // ---- kitchen: soffit over it, base cabinets + granite, uppers, backsplash, appliances, island, stools, pendants
 box(4.2,2.45,6.3,8.1,H,9.75,col(240,239,235));
 const steel=col(178,180,182),steelD=col(120,122,124),blk=col(25,25,26);
 const base=(lx0,lz0,lx1,lz1)=>{tbox('cabinet',lx0,0,lz0,lx1,.9,lz1);tbox('granite',lx0-.02,.9,lz0-.02,lx1+.02,.94,lz1+.02,{top:'granite'});};
 base(5.92,6.3,7.48,6.92);base(7.48,6.3,8.1,7.62);base(7.48,8.38,8.1,9.7);
 // range (stainless, black grates) + microwave over it
 box(7.48,0,7.62,8.1,.92,8.38,steel);box(7.48,.92,7.62,8.1,.95,8.38,blk);for(const [a,b] of [[7.64,7.98],[8.0,8.36]])box(7.55,.95,a,8.0,.97,b,col(40,40,40));box(7.47,.2,7.68,7.49,.7,8.32,col(30,30,30));
 box(7.75,1.55,7.62,8.1,1.95,8.38,steel);box(7.74,1.6,7.66,7.76,1.9,8.2,blk);
 // sink + faucet, dishwasher front
 box(7.62,.925,8.75,8.02,.945,9.25,col(150,152,154));box(7.95,.94,8.98,8.0,1.25,9.02,steel);box(7.82,1.22,8.98,8.0,1.25,9.02,steel);
 box(7.46,.05,9.1,7.48,.88,9.68,steel);
 // uppers along both runs + over the fridge; backsplash on the walls behind the counters
 const upper=(lx0,lz0,lx1,lz1,y0=1.45,y1=2.45)=>tbox('upper',lx0,y0,lz0,lx1,y1,lz1);
 upper(7.77,6.3,8.1,7.62);upper(7.77,8.38,8.1,9.7);upper(5.92,6.3,7.77,6.63);upper(5.0,6.3,5.92,6.65,1.85,2.45);
 face('backsplash',8.095,1.17,8.0,3.4,.47,N.east,true);face('backsplash',6.7,1.17,6.305,1.56,.47,N.back,true);
 // fridge: French doors, freezer drawer, ice/water panel
 box(5.0,0,6.3,5.92,1.8,7.08,steel);box(5.45,.65,7.06,5.47,1.78,7.1,steelD);box(5.02,.62,7.06,5.9,.65,7.1,steelD);box(5.55,1.0,7.07,5.75,1.35,7.1,blk);
 for(const x of [5.4,5.52])box(x,.8,7.1,x+.02,1.6,7.15,col(205,206,208));
 // island: cabinets, granite with the breakfast-bar overhang to the west, corbels, three bar stools
 tbox('cabinet',4.7,0,7.6,6.2,.9,9.05);tbox('granite',4.25,.9,7.5,6.28,.94,9.15,{top:'granite'});for(const lz of [7.8,8.85])box(4.55,.7,lz,4.7,.9,lz+.06,col(40,28,22));
 for(const lz of [7.9,8.35,8.8]){cyl(g('plain'),X(4.05),0,Z(lz),.03,.03,.72,6,col(30,30,30),{cap:false});cyl(g('plain'),X(4.05),.72,Z(lz),.2,.19,.06,10,col(52,40,34));}
 // pendants (3 over the island, glass shades) + the bowl pendant over the dining table + recessed cans
 const lightsG=g('glow');
 for(const lz of [7.85,8.35,8.85]){box(5.44,1.95,lz-.005,5.46,2.45,lz+.005,blk);cyl(lightsG,X(5.45),1.75,Z(lz),.09,.05,.2,8,col(255,244,220));}
 // drum shade over the dining table (owner's photos of the same model unit: a tan fabric drum on a long rod)
 box(2.09,2.12,8.49,2.11,H,8.51,col(130,120,90));cyl(g('plain'),X(2.1),1.88,Z(8.5),.34,.34,.26,16,col(214,184,138),{cap:false});cyl(lightsG,X(2.1),1.9,Z(8.5),.32,.32,.01,16,col(255,236,200));
 // the square column at the kitchen's corner + the drop beam from it to the river-side soffit edge (owner's photos)
 tbox('wall',3.95,0,9.75,4.3,H,10.1);box(3.95,2.45,9.75,4.3,H,10.1,col(240,239,235));box(4.2,2.45,9.75,8.1,H,9.95,col(240,239,235));
 // vertical blinds on the sliders, pulled to both sides (white slats + a head rail)
 for(const [a,b] of [[4.0,4.55],[7.05,7.6]])for(let x=a;x<b;x+=.085)box(x,.04,D-.2,x+.075,2.2,D-.19,col(238,236,230));box(3.95,2.2,D-.22,7.65,2.27,D-.16,wh);
 for(const [lx,lz] of [[1.7,1.6],[4.6,1.7],[2.2,5.2],[6.0,8.0],[6.8,9.2],[1.5,12],[6.0,11.5],[6.2,13.2]])cyl(lightsG,X(lx),H-.01,Z(lz),.08,.08,.01,10,col(255,248,232),{cap:true});
 // ceiling fan over the great room
 {const fx=4.3,fzl=11.9;box(fx-.02,2.35,fzl-.02,fx+.02,H,fzl+.02,col(60,60,62));cyl(g('plain'),X(fx),2.25,Z(fzl),.14,.12,.12,10,col(70,70,72));
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.3,c0=Math.cos(a),s0=Math.sin(a);WB.obox(g('plain'),X(fx)+c0*.42,2.3,Z(fzl)+s0*.42,.38,.01,.07,-a,col(80,70,60));}}
 // ---- fireplace: navy wall behind (above), white mantel surround with the insert (texture), a hearth; the TV mount above (GUESS: TV)
 tbox('wall',0,0,11.05,.18,1.3,12.85);face('fireplace',.182,.65,11.95,1.8,1.3,N.west);box(0,1.3,10.98,.26,1.36,12.92,wh);box(0,0,11.0,.42,.03,12.9,col(70,70,72));
 box(.02,1.62,11.35,.08,2.25,12.55,col(18,18,20));box(.081,1.66,11.4,.082,2.21,12.5,col(28,32,40));
 // ---- living room + dining (GUESS: the house was empty in the photos)
 box(1.15,0,10.3,3.65,.01,13.4,col(176,160,138));// rug
 const sofaC=col(122,118,112);box(3.35,0,10.5,4.25,.45,13.2,sofaC);box(3.95,.45,10.5,4.25,.92,13.2,sofaC);box(3.35,.45,10.5,4.25,.68,10.72,sofaC);box(3.35,.45,12.98,4.25,.68,13.2,sofaC);
 for(const lz of [11.0,11.85,12.7])box(3.45,.45,lz-.38,3.94,.58,lz+.38,col(132,128,121));
 box(1.75,0,11.3,2.6,.42,12.5,col(64,46,34));box(1.0,0,13.0,1.9,.42,13.85,col(110,92,78));box(1.0,.42,13.65,1.9,.9,13.85,col(110,92,78));
 box(1.2,.72,7.7,3.0,.76,9.3,col(86,58,40));for(const [a,b] of [[1.25,7.75],[2.9,7.75],[1.25,9.2],[2.9,9.2]])box(a,0,b,a+.06,.72,b+.06,col(70,48,34));
 for(const [lx,lz,fx] of [[.95,8.1,0],[.95,8.9,0],[3.25,8.1,1],[3.25,8.9,1],[2.1,7.35,2],[2.1,9.65,2]]){box(lx-.2,.44,lz-.2,lx+.2,.48,lz+.2,col(96,66,46));
  if(fx===0)box(lx-.2,.48,lz-.2,lx-.16,.95,lz+.2,col(96,66,46));else if(fx===1)box(lx+.16,.48,lz-.2,lx+.2,.95,lz+.2,col(96,66,46));}
 // ---- textures: GPT's pictures (home-* slots) or the painted stand-ins
 const P={floor:oakTex,wall:wallTex,accent:accentTex,ceil:ceilTex,carpet:carpetTex,cabinet:cabTex(true),upper:cabTex(false),granite:graniteTex,backsplash:backsplashTex,door:doorTex,fireplace:fireplaceTex,view:viewTex};
 const tex={};for(const [k,f] of Object.entries(P))tex[k]=R.texture(art['home-'+k]||f(),{repeat:k!=='view'&&k!=='fireplace'&&k!=='door',mips:true});
 const meshes=[],glow=[];for(const [k,gg] of Object.entries(G)){const m=bake(R,gg);if(!m)continue;if(k==='view')glow.push({m,tex:tex.view,unlit:.9});else if(k==='glow')glow.push({m,tex:R.white,unlit:1});else meshes.push({m,tex:tex[k]||R.white,key:k});}
 return {meshes,glow,room:r};}
Object.assign(exports,{buildHouse,PAINTERS:{oakTex,wallTex,accentTex,ceilTex,carpetTex,cabTex,graniteTex,backsplashTex,doorTex,fireplaceTex,viewTex}});
