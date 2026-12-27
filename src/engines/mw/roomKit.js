"use strict";
// City game: a general room builder for the walk-in places that are made from room DATA (src/engines/mw/interiors.js):
// Mom & Dad's upstairs, basement, garage and deck, and any room after them. A room lists its textures (slots from
// src/data/cityTextures.js: a GPT picture replaces the painted stand-in of the same name), extra floor zones (tile in the
// baths), openings in the outer walls (windows, sliders, doors, a garage door), partition walls with door gaps and the
// furniture (items: [kind, lx0, lz0, lx1, lz1, solid, opts]). Everything is in the room's local coordinates (lx 0 = its
// west wall, or the east wall when r.mirror; lz 0 = the street side), like houseInterior.js.
const WB=require("src/engines/mw/world.js");
const IN=require("src/engines/mw/interiors.js");
const {geo,quad,boxP,walls,cyl,bake,canvas}=WB;
const BS=require("src/engines/mw/bizSigns.js");

// ---------------------------------------------------------------- painted stand-ins (what GPT's pictures replace)
const noise=(g,w,h,n,a,sz=2)=>{for(let i=0;i<n;i++){const v=(Math.random()-.5)*a;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(Math.random()*w,Math.random()*h,sz,sz);}};
const flatTex=(col,n=3000,a=.05,sz=2)=>()=>{const [c,g]=canvas(256);g.fillStyle=col;g.fillRect(0,0,256,256);noise(g,256,256,n,a,sz);return c;};
const carpet=col=>()=>{const [c,g]=canvas(256);g.fillStyle=col;g.fillRect(0,0,256,256);noise(g,256,256,16000,.14,1.5);return c;};
function tile(col,grout,n=4,{wood=false}={}){return ()=>{const [c,g]=canvas(512);g.fillStyle=grout;g.fillRect(0,0,512,512);const s=512/n;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const t=(Math.random()-.5)*14;g.fillStyle=shade(col,t);g.fillRect(i*s+3,j*s+3,s-6,s-6);}noise(g,512,512,5000,.05);if(wood)void 0;return c;};}
function planks(cols,w=512/8,{gap='rgba(0,0,0,.45)',grain=true}={}){return ()=>{const [c,g]=canvas(512);const n=Math.round(512/w);
 for(let i=0;i<n;i++){let y=-Math.random()*300;while(y<512){const l=140+Math.random()*240,col=cols[Math.floor(Math.random()*cols.length)];g.fillStyle=shade(col,(Math.random()-.5)*16);g.fillRect(i*w,y,w,l);
   if(grain)for(let k=0;k<6;k++){g.fillStyle='rgba(0,0,0,.06)';g.fillRect(i*w+Math.random()*w,y,1.5,l);}g.fillStyle=gap;g.fillRect(i*w,y,w,2);y+=l;}g.fillStyle=gap;g.fillRect(i*w,0,2,512);}return c;};}
function shade(hex,t){const n=parseInt(hex.slice(1),16),r=(n>>16)+t,gg=((n>>8)&255)+t,b=(n&255)+t;return `rgb(${r|0},${gg|0},${b|0})`;}
function siding(col){return ()=>{const [c,g]=canvas(256);g.fillStyle=col;g.fillRect(0,0,256,256);for(let y=0;y<256;y+=21){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,y+18,256,3);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y,256,2);}noise(g,256,256,1500,.05);return c;};}
function stoneWall(){const [c,g]=canvas(512);g.fillStyle='#6b6258';g.fillRect(0,0,512,512);for(let i=0;i<220;i++){const w=30+Math.random()*60,h=20+Math.random()*30,x=Math.random()*512,y=Math.random()*512;
  g.fillStyle=shade(['#9a8c7a','#8a7a66','#b0a28c','#7e6f5e','#a3927a'][i%5],(Math.random()-.5)*20);g.beginPath();g.ellipse(x,y,w/2,h/2,Math.random()*.6,0,7);g.fill();}noise(g,512,512,8000,.1);return c;}
function carpetTiles(){const [c,g]=canvas(256);g.fillStyle='#4a4d52';g.fillRect(0,0,256,256);noise(g,256,256,14000,.14,1.5);for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=`rgba(${(i+j)%2?255:0},${(i+j)%2?255:0},${(i+j)%2?255:0},.03)`;g.fillRect(i*128,j*128,128,128);}
  g.strokeStyle='rgba(0,0,0,.18)';g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);return c;}
function ceilTiles(){const [c,g]=canvas(256);g.fillStyle='#f0efea';g.fillRect(0,0,256,256);noise(g,256,256,6000,.08,1);g.fillStyle='#c9c9c4';for(const k of [0,127])g.fillRect(k,0,3,256),g.fillRect(0,k,256,3);return c;}
function concrete(){const [c,g]=canvas(512);g.fillStyle='#a4a39e';g.fillRect(0,0,512,512);noise(g,512,512,20000,.08,2);for(let i=0;i<14;i++){g.fillStyle='rgba(0,0,0,.05)';g.beginPath();g.ellipse(Math.random()*512,Math.random()*512,40+Math.random()*80,20+Math.random()*50,Math.random()*3,0,7);g.fill();}
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,512,2);g.fillRect(0,0,2,512);return c;}
function ribbed(){const [c,g]=canvas(256);g.fillStyle='#eeefee';g.fillRect(0,0,256,256);for(let x=0;x<256;x+=32){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x+22,0,10,256);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x+20,0,2,256);}return c;}
function roofDeck(){const [c,g]=canvas(256);g.fillStyle='#d7d8d6';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=16){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,y+10,256,6);}g.fillStyle='#6a6e74';g.fillRect(0,124,256,8);return c;}
function ussLogo(){const [c,g]=canvas(1024,256);g.fillStyle='#161b18';g.fillRect(0,0,1024,256);g.strokeStyle='#d8c896';g.lineWidth=5;
  for(const [x,y] of [[90,70],[125,95]]){g.beginPath();g.moveTo(x,y-40);g.quadraticCurveTo(x+22,y,x,y+22);g.quadraticCurveTo(x-22,y,x,y-40);g.stroke();}
  g.fillStyle='#efe6cc';g.textAlign='left';g.textBaseline='middle';g.font='italic 600 92px Georgia,serif';g.fillText('unlimited',190,110);g.font='600 40px sans-serif';g.fillText('S A V O R Y   S Y S T E M S',198,190);return c;}
// every painted stand-in this builder knows (slot id -> painter); houseInterior's home-* painters too
const HP=require("src/engines/mw/houseInterior.js").PAINTERS;
const PAINTERS={
 'home-floor':HP.oakTex,'home-wall':HP.wallTex,'home-accent':HP.accentTex,'home-ceil':HP.ceilTex,'home-carpet':HP.carpetTex,'home-door':HP.doorTex,'home-view':HP.viewTex,
 'md-carpet':carpet('#c4b8a4'),'md-tile':tile('#d9d6d0','#a7a39c',4),'md-lvp':planks(['#8b7b6a','#7c6d5e','#9a8a78'],512/6),'md-concrete':flatTex('#9c9a95',9000,.12),
 'ih-wood':planks(['#7d7468','#6e665c','#8a8174','#5f584f'],512/5),'ih-wall':flatTex('#e9e4da',1500,.04),'ih-darkwood':planks(['#4a3326','#553b2c','#3f2a1f'],512/6),'ih-carpet':carpet('#9c968c'),
 'ih-stone':stoneWall,'uss-carpet':carpetTiles,'uss-wall':flatTex('#d9dbdb',1500,.04),'uss-ceil':ceilTiles,'uss-lvt':planks(['#9a9894','#8e8c88','#a4a29d'],512/5,{gap:'rgba(0,0,0,.2)',grain:false}),
 'uss-concrete':concrete,'uss-panel':ribbed,'uss-roofdeck':roofDeck,'uss-logo':ussLogo,
 'ih-view':()=>{const [c,g]=canvas(1024,512);const sky=g.createLinearGradient(0,0,0,260);sky.addColorStop(0,'#86aedb');sky.addColorStop(1,'#dbe6ee');g.fillStyle=sky;g.fillRect(0,0,1024,512);
  for(let i=0;i<70;i++){const x=Math.random()*1024,h=150+Math.random()*120;g.fillStyle=['#3f6a34','#4f7a3c','#355a2c'][i%3];g.beginPath();g.ellipse(x,330-h/2,40+Math.random()*50,h/2,0,0,7);g.fill();g.fillStyle='#4a3a2a';g.fillRect(x-4,330-h*.2,8,h*.25);}
  g.fillStyle='#6f8f4a';g.fillRect(0,330,1024,182);g.fillStyle='#5a4636';g.fillRect(0,420,1024,92);for(let x=0;x<1024;x+=22){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,420,2,92);}
  g.fillStyle='#bfc4c6';g.beginPath();g.ellipse(700,392,160,26,0,0,7);g.fill();g.fillStyle='#3f8fb0';g.beginPath();g.ellipse(700,392,145,20,0,0,7);g.fill();return c;},
 'uss-view':()=>{const [c,g]=canvas(1024,512);const sky=g.createLinearGradient(0,0,0,240);sky.addColorStop(0,'#7fa8e0');sky.addColorStop(1,'#dfe8f2');g.fillStyle=sky;g.fillRect(0,0,1024,512);
  g.fillStyle='#d8c9a4';g.fillRect(80,190,420,60);g.fillStyle='#e8e8e4';g.fillRect(600,200,380,50);g.fillStyle='#6f9a4a';g.fillRect(0,250,1024,60);g.fillStyle='#4a4c50';g.fillRect(0,310,1024,202);
  for(let x=20;x<1024;x+=70){g.fillStyle='#e8e8e0';g.fillRect(x,330,4,120);g.fillStyle=['#1d1f24','#e6e6e6','#2a4fa8','#7a1f1f','#8a8c90'][Math.random()*5|0];g.fillRect(x+12,350,46,80);}return c;},
 // the shops (Dec 24)
 'shop-tile':tile('#e4e2dc','#b4b0a8',4),'shop-checker':()=>{const [c,g]=canvas(256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#141414':'#ecebe6';g.fillRect(i*64,j*64,64,64);}noise(g,256,256,4000,.06);return c;},
 'shop-wallW':flatTex('#ecebe4',1500,.04),'shop-wallD':()=>{const [c,g]=canvas(256);g.fillStyle='#f1e6c8';g.fillRect(0,0,256,256);g.fillStyle='#b8282c';g.fillRect(0,170,256,24);g.fillStyle='#e8e8e2';g.fillRect(0,194,256,62);noise(g,256,256,2000,.04);return c;},
 'shop-brick':()=>{const [c,g]=canvas(256);g.fillStyle='#5a2a20';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=21)for(let x=(y/21%2)*24;x<256+48;x+=48){g.fillStyle=shade('#8a3a2a',(Math.random()-.5)*30);g.fillRect(x-24+2,y+2,44,17);}noise(g,256,256,6000,.08);return c;},
 'shop-tin':()=>{const [c,g]=canvas(256);g.fillStyle='#8a7a5a';g.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.strokeStyle='rgba(255,240,200,.35)';g.lineWidth=3;g.strokeRect(i*64+8,j*64+8,48,48);g.beginPath();g.arc(i*64+32,j*64+32,12,0,7);g.stroke();}return c;},
 'shop-panel':planks(['#6e4a30','#7a5236','#5e3e28'],512/10,{gap:'rgba(0,0,0,.5)'}),
 'shop-guns':()=>{const [c,g]=canvas(512,256);g.fillStyle='#c9b48a';g.fillRect(0,0,512,256);g.fillStyle='rgba(0,0,0,.25)';for(let x=8;x<512;x+=16)for(let y=8;y<256;y+=16)g.fillRect(x,y,3,3);
  g.fillStyle='#1c1c1e';for(let i=0;i<3;i++){const y=40+i*80;g.fillRect(20,y,180,14);g.fillRect(40,y+14,24,30);g.fillRect(150,y-6,40,6);g.fillRect(260,y,210,12);g.fillRect(420,y+12,40,26);g.fillRect(300,y+12,18,24);}return c;},
 'shop-view':()=>{const [c,g]=canvas(1024,512);const sky=g.createLinearGradient(0,0,0,260);sky.addColorStop(0,'#8fb3dc');sky.addColorStop(1,'#d9e3ea');g.fillStyle=sky;g.fillRect(0,0,1024,512);
  for(let x=0;x<1024;){const w=90+Math.random()*120,h=160+Math.random()*190;g.fillStyle=['#8a5a44','#a8a49a','#6e6a66','#b89a7a','#5a5e66'][Math.random()*5|0];g.fillRect(x,330-h,w,h);g.fillStyle='rgba(30,40,55,.75)';
   for(let wy=330-h+14;wy<310;wy+=26)for(let wx=x+10;wx<x+w-14;wx+=22)g.fillRect(wx,wy,12,16);x+=w+4;}
  g.fillStyle='#9c9a94';g.fillRect(0,330,1024,40);g.fillStyle='#3c3e42';g.fillRect(0,370,1024,142);g.fillStyle='#e8e0c0';for(let x=0;x<1024;x+=80)g.fillRect(x,440,44,5);
  for(let x=60;x<1024;x+=240){g.fillStyle=['#b02020','#1d4f9b','#e0e0e0','#2a2a2a'][Math.random()*4|0];g.fillRect(x,385,130,40);g.fillStyle='rgba(20,30,40,.8)';g.fillRect(x+25,372,80,16);}return c;},
 'md-garagefloor':flatTex('#8f9396',12000,.1,1.5),'md-drywall':flatTex('#ece9e2',1500,.04),'md-deck':planks(['#6e4f3a','#7a5842','#65493a'],512/9,{gap:'rgba(20,10,5,.75)'}),'md-siding':siding('#5f6e4e'),
};

// ---------------------------------------------------------------- build
function buildRoom(R,r,art={}){
 const SL=require("src/data/cityTextures.js").SLOTS,per=k=>k.startsWith('wains:')?[2.4,r.H]:(SL[k]&&SL[k].m)||[2,2];
 const W=r.W,D=r.D,H=r.H,T=r.tex||{},MIR=!!r.mirror,X=lx=>r.x0+(MIR?W-lx:lx),Z=lz=>r.z0+D-lz,mn=n=>MIR?[-n[0],n[1],n[2]]:n,lo=(a,b)=>Math.min(X(a),X(b)),hi=(a,b)=>Math.max(X(a),X(b));
 const G={};const g=k=>G[k]||(G[k]=geo());const col=(a,b,c,d=255)=>[a,b,c,d];
 const wallK=T.wall||'home-wall',floorK=T.floor||'home-floor',ceilK=T.ceil||'home-ceil',viewK=r.view||'home-view';
 const box=(lx0,y0,lz0,lx1,y1,lz1,c)=>boxP(g('plain'),lo(lx0,lx1),y0,Z(Math.max(lz0,lz1)),hi(lx0,lx1),y1,Z(Math.min(lz0,lz1)),c);
 const tbox=(k,lx0,y0,lz0,lx1,y1,lz1,{top=null}={})=>{const [su,sv]=per(k);walls(g(k),lo(lx0,lx1),Z(lz1),hi(lx0,lx1),Z(lz0),y0,y1,su,sv,[255,255,255,255],{v0:0});
  if(top){const [tu,tv]=per(top),x0=lo(lx0,lx1),x1=hi(lx0,lx1),z0=Z(lz1),z1=Z(lz0);quad(g(top),[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[[x0/tu,z1/tv],[x1/tu,z1/tv],[x1/tu,z0/tv],[x0/tu,z0/tv]]);}};
 const cyl0=(lx,y0,lz,r0,r1,h,n,c,o)=>cyl(g('plain'),X(lx),y0,Z(lz),r0,r1,h,n,c,o);
 const glowC=(lx,y,lz,rr,c)=>cyl(g('glow'),X(lx),y,Z(lz),rr,rr,.01,12,c,{cap:true});
 // a quad facing n (world), whatever order its corners come in
 const quadN=(k,pts,n,uv,c=[255,255,255,255])=>{const [a,b,c2,d]=pts,e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  if(cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]>=0)quad(g(k),a,b,c2,d,n,uv,c);else quad(g(k),b,a,d,c2,n,[uv[1],uv[0],uv[3],uv[2]],c);};
 // a flat picture on a wall (one copy, or tiled by the slot's metres)
 const face=(k,lx,y,lz,w,h,n0,tile=false)=>{const n=mn(n0),p=[X(lx),y,Z(lz)],dx=n[2],dz=-n[0],[su,sv]=per(k),u=tile?w/su:1,v=tile?h/sv:1;
  quadN(k,[[p[0]-dx*w/2,p[1]-h/2,p[2]-dz*w/2],[p[0]+dx*w/2,p[1]-h/2,p[2]+dz*w/2],[p[0]+dx*w/2,p[1]+h/2,p[2]+dz*w/2],[p[0]-dx*w/2,p[1]+h/2,p[2]-dz*w/2]],n,[[0,v],[u,v],[u,0],[0,0]]);};
 const NN={l:[1,0,0],r:[-1,0,0],f:[0,0,-1],b:[0,0,1]};// inward normals (local, before mirroring)
 const wh=col(244,243,239),trim=col(236,235,230);
 // ---- floor (+ zones), ceiling
 const fl=(k,x0,z0,x1,z1,y)=>{const [fu,fv]=per(k),a=X(x0),b=X(x1),za=Z(z0),zb=Z(z1);quadN(k,[[a,y,za],[b,y,za],[b,y,zb],[a,y,zb]],[0,1,0],[[x0/fu,z0/fv],[x1/fu,z0/fv],[x1/fu,z1/fv],[x0/fu,z1/fv]]);};
 fl(floorK,0,0,W,D,0);for(const [x0,z0,x1,z1,k] of r.floors||[])fl(k,x0,z0,x1,z1,.004);
 if(!r.outdoor){const [cu,cv]=per(ceilK),a=X(0),b=X(W),za=Z(0),zb=Z(D);quadN(ceilK,[[a,H,za],[b,H,za],[b,H,zb],[a,H,zb]],[0,-1,0],[[0,0],[W/cu,0],[W/cu,D/cv],[0,D/cv]]);}
 // ---- outer walls: pieces round the holes (windows, sliders)
 const side={f:{p0:[0,0],p1:[W,0],len:W},b:{p0:[0,D],p1:[W,D],len:W},l:{p0:[0,0],p1:[0,D],len:D},r:{p0:[W,0],p1:[W,D],len:D}};
 const at=(s,t,y)=>{const S=side[s],k=t/S.len;return [X(S.p0[0]+(S.p1[0]-S.p0[0])*k),y,Z(S.p0[1]+(S.p1[1]-S.p0[1])*k)];};
 const [wu,wv]=per(wallK);
 const wallRun=(s,k,holes,hh=H)=>{const n=mn(NN[s]),piece=(t0,t1,y0,y1)=>{if(t1-t0<.001||y1-y0<.001)return;quadN(k,[at(s,t0,y0),at(s,t1,y0),at(s,t1,y1),at(s,t0,y1)],n,[[t0/wu,1-y0/wv],[t1/wu,1-y0/wv],[t1/wu,1-y1/wv],[t0/wu,1-y1/wv]]);};
  let t=0;for(const [a,b,y0,y1] of holes.slice().sort((p,q)=>p[0]-q[0])){piece(t,a,0,hh);piece(a,b,0,y0);piece(a,b,y1,hh);t=b;}piece(t,side[s].len,0,hh);};
 const ops=r.openings||[];
 for(const s of ['f','b','l','r']){const e=(r.edges&&r.edges[s])||'wall';if(e==='none')continue;
  if(e==='rail'){railing(s);continue;}
  const holes=ops.filter(o=>o[0]===s&&(o[5]==='win'||o[5]==='slider')).map(o=>[o[1],o[2],o[3],o[4]]);wallRun(s,wallK,holes,e==='house'?3.2:H);}
 // windows / sliders: the view picture just outside + white frames; doors: the door picture on the wall; garage door
 for(const [s,a,b,y0,y1,kind] of ops){const n=mn(NN[s]),out=[-n[0]*.04,0,-n[2]*.04],P=(t,y)=>{const p=at(s,t,y);return [p[0]+out[0],p[1],p[2]+out[2]];};
  const ow=r.outdoor&&r.edges&&r.edges[s]==='house';
  if(kind==='win'||kind==='slider'){
   if(!ow){const len=side[s].len,u0=(a/len)*.8+.1,u1=(b/len)*.8+.1;quadN('view',[P(a,y0),P(b,y0),P(b,y1),P(a,y1)],n,[[u0,1-y0/3.2],[u1,1-y0/3.2],[u1,1-y1/3.2],[u0,1-y1/3.2]]);}
   else quadN('plain',[P(a,y0),P(b,y0),P(b,y1),P(a,y1)],n,[[0,1],[1,1],[1,0],[0,0]],col(26,30,34));
   frame(s,a,b,y0,y1,kind==='slider'?2:(b-a>1.6?2:1));}
  else if(kind==='door'){const m=(a+b)/2,io={f:[m,.012],b:[m,D-.012],l:[.012,m],r:[W-.012,m]}[s];face('home-door',io[0],1.03,io[1],b-a,2.05,NN[s]);}
  else if(kind==='garage'){const L0=toL(at(s,a,0)),L1=toL(at(s,b,0)),alongX=s==='f'||s==='b',d=s==='f'||s==='l'?[0,.05]:[-.05,0],A=alongX?L0[0]:L0[1],B=alongX?L1[0]:L1[1],u0=Math.min(A,B),u1=Math.max(A,B);
   const gb=(v0,v1,y0,y2,c)=>{if(alongX)box(v0,y0,L0[1]+d[0],v1,y2,L0[1]+d[1],c);else box(L0[0]+d[0],y0,v0,L0[0]+d[1],y2,v1,c);};
   for(let i=0;i<4;i++){const y=i*y1/4;gb(u0,u1,y,y+y1/4-.03,col(232,231,226));}gb(u0-.08,u0,0,y1+.08,trim);gb(u1,u1+.08,0,y1+.08,trim);gb(u0,u1,y1,y1+.08,trim);}}
 function toL([x,,z]){const lx=x-r.x0;return [MIR?W-lx:lx,r.z0+D-z];}
 function frame(s,a,b,y0,y1,splits){const t=.05,L0=toL(at(s,a,0)),L1=toL(at(s,b,0)),alongX=s==='f'||s==='b',dep=s==='f'||s==='l'?[0,.07]:[-.07,0];
  const bx=(u0,v0,u1,v1)=>{if(alongX)box(Math.min(u0,u1),v0,L0[1]+dep[0],Math.max(u0,u1),v1,L0[1]+dep[1],wh);else box(L0[0]+dep[0],v0,Math.min(u0,u1),L0[0]+dep[1],v1,Math.max(u0,u1),wh);};
  const A=alongX?L0[0]:L0[1],B=alongX?L1[0]:L1[1];bx(A-t,y0-t,B+t,y0);bx(A-t,y1,B+t,y1+t);bx(A-t,y0,A,y1);bx(B,y0,B+t,y1);for(let i=1;i<splits;i++){const m=A+(B-A)*i/splits;bx(m-.025,y0,m+.025,y1);}}
 function railing(s){const S=side[s],n=Math.max(2,Math.round(S.len/.12));const L0=toL(at(s,0,0)),L1=toL(at(s,S.len,0)),alongX=s==='f'||s==='b';
  const bx=(u0,u1,y0,y1,w=.045)=>{if(alongX)box(u0,y0,L0[1]-w,u1,y1,L0[1]+w,wh);else box(L0[0]-w,y0,u0,L0[0]+w,y1,u1,wh);};
  const A=alongX?L0[0]:L0[1],B=alongX?L1[0]:L1[1];bx(Math.min(A,B),Math.max(A,B),.98,1.05,.06);bx(Math.min(A,B),Math.max(A,B),.08,.13);
  for(let i=0;i<=n;i++){const u=A+(B-A)*i/n;bx(u-.02,u+.02,.13,.98,.02);}for(let u=Math.min(A,B);u<=Math.max(A,B)+.01;u+=1.6)bx(u-.06,u+.06,0,1.12,.06);
  // posts under the deck edge + the boards' fascia
  if(r.outdoor){if(alongX)box(Math.min(A,B),-.25,L0[1]-.05,Math.max(A,B),0,L0[1]+.05,col(96,70,52));else box(L0[0]-.05,-.25,Math.min(A,B),L0[0]+.05,0,Math.max(A,B),col(96,70,52));}}
 // ---- partitions with door gaps: wall boxes, a header over each gap, white trim round it
 for(const p of r.parts||[]){for(const q of IN.partPieces(p))tbox(wallK,q[0],0,q[1],q[2],H,q[3]);
  const [x0,z0,x1,z1,gaps=[]]=p,alongX=x1-x0>=z1-z0;
  for(const [g0,g1] of gaps){if(alongX){tbox(wallK,g0,2.08,z0,g1,H,z1);box(g0-.06,0,z0-.02,g0,2.12,z1+.02,trim);box(g1,0,z0-.02,g1+.06,2.12,z1+.02,trim);box(g0-.06,2.06,z0-.02,g1+.06,2.12,z1+.02,trim);}
   else{tbox(wallK,x0,2.08,g0,x1,H,g1);box(x0-.02,0,g0-.06,x1+.02,2.12,g0,trim);box(x0-.02,0,g1,x1+.02,2.12,g1+.06,trim);box(x0-.02,2.06,g0-.06,x1+.02,2.12,g1+.06,trim);}}}
 // ---- skirting round the outer walls (indoors)
 if(!r.outdoor)for(const [a,b,c2,d] of [[0,0,.02,D],[W-.02,0,W,D],[0,D-.02,W,D],[0,0,W,.02]])box(a,0,b,c2,.1,d,trim);
 // ---- the outdoor backdrop: the view picture on three big panels round the deck + a lawn far below
 if(r.backdrop){const far=28,hh=16,yb=-6,cx=W/2,P=(lx,lz,y)=>[X(lx),y,Z(lz)];
  quadN('view',[P(cx-far,D+far*.6,yb),P(cx+far,D+far*.6,yb),P(cx+far,D+far*.6,yb+hh),P(cx-far,D+far*.6,yb+hh)],mn([0,0,1]),[[0,1],[1,1],[1,0],[0,0]]);
  quadN('view',[P(cx-far,-2,yb),P(cx-far,D+far*.6,yb),P(cx-far,D+far*.6,yb+hh),P(cx-far,-2,yb+hh)],mn([1,0,0]),[[.0,1],[.35,1],[.35,0],[.0,0]]);
  quadN('view',[P(cx+far,D+far*.6,yb),P(cx+far,-2,yb),P(cx+far,-2,yb+hh),P(cx+far,D+far*.6,yb+hh)],mn([-1,0,0]),[[.65,1],[1,1],[1,0],[.65,0]]);
  box(-30,-3.4,D,W+30,-3.3,D+30,col(92,118,70));}
 if(r.outdoor&&r.edges&&r.edges.f==='house'){// the house's back wall above the slider: siding + the soffit
  box(-.3,3.2,-.4,W+.3,3.3,.02,col(240,240,236));}
 // ---- lights: two recessed cans per 3 m of room
 if(!r.outdoor)for(let x=1.2;x<W;x+=2.6)for(let z=1.4;z<D;z+=3)glowC(x,H-.01,z,.08,col(255,248,232));
 // ---- furniture
 const F=FURN({box,tbox,cyl0,face,glowC,col,wh,H,D,W,X,Z,g,wallK});
 for(const it of r.items||[]){const f=F[it[0]];if(f)f(it[1],it[2],it[3],it[4],it[6]||{});}
 // ---- textures
 const tex={},need=new Set([...Object.keys(G)]);for(const k of need){if(k==='plain'||k==='glow')continue;
  const key=k==='view'?viewK:k,src=art[key]||(PAINTERS[key]?PAINTERS[key]():k.startsWith('txt:')||k.startsWith('neon:')?textTex(k):k.startsWith('biz:')?BS.signCanvas(k.slice(4)):k.startsWith('paint:')||k.startsWith('wains:')?BS.wallTex(k):null);tex[k]=src?R.texture(src,{repeat:k!=='view'&&key!=='home-door',mips:true}):R.white;}
 const meshes=[],glow=[];for(const [k,gg] of Object.entries(G)){const m=bake(R,gg);if(!m)continue;
  if(k==='view')glow.push({m,tex:tex.view,unlit:.9});else if(k==='glow')glow.push({m,tex:R.white,unlit:1});else if(k.startsWith('biz:')&&BS.lit(k.slice(4).replace(/^blade:/,'')))glow.push({m,tex:tex[k],unlit:.85,cut:.02});else if(k.startsWith('biz:'))meshes.push({m,tex:tex[k],key:k,cut:.02});else if(k.startsWith('neon:')||k.startsWith('txt:'))glow.push({m,tex:tex[k],unlit:k.startsWith('neon:')?1:.6,cut:.02});else meshes.push({m,tex:tex[k]||R.white,key:k});}
 return {meshes,glow,room:r};}

// a board's words: 'txt:<words>' = chalk/menu board, 'neon:<words>' = glowing tubes on black
function textTex(k){const neon=k.startsWith('neon:'),t=k.slice(neon?5:4),[c,g]=canvas(1024,neon?205:128);g.fillStyle=neon?'#05030a':'#1d1f22';g.fillRect(0,0,c.width,c.height);
 let fs=neon?120:74;g.font=`bold ${fs}px "Arial Narrow",Arial,sans-serif`;while(g.measureText(t).width>c.width-60&&fs>16){fs-=2;g.font=`bold ${fs}px "Arial Narrow",Arial,sans-serif`;}
 g.textAlign='center';g.textBaseline='middle';if(neon){g.shadowColor='#ff3fb4';g.shadowBlur=28;g.strokeStyle='#ff8ad8';g.lineWidth=5;g.strokeText(t,512,c.height/2);g.fillStyle='#fff0fa';g.fillText(t,512,c.height/2);}
 else{g.fillStyle='#f4ecd8';g.fillText(t,512,64);}return c;}
// ---------------------------------------------------------------- furniture: kind -> (lx0,lz0,lx1,lz1,opts) drawing
// boxes in local coords. opts: col, head/back side ('f' street side, 'b', 'l' lx0, 'r' lx1), y (wall things).
function FURN(K){const {box,cyl0,face,glowC,col,wh}=K,D=K.D,W=K.W,H=K.H;
 const sideBox=(x0,z0,x1,z1,s,th,y0,y1,c)=>{if(s==='f')box(x0,y0,z0,x1,y1,z0+th,c);else if(s==='b')box(x0,y0,z1-th,x1,y1,z1,c);else if(s==='l')box(x0,y0,z0,x0+th,y1,z1,c);else box(x1-th,y0,z0,x1,y1,z1,c);};
 const wood=col(110,78,52),dark=col(52,44,40),steel=col(178,180,182),white=col(236,236,232);
 return {
  bed(x0,z0,x1,z1,o){const c=o.col?col(...o.col):col(220,214,200),h=o.head||'r';box(x0,0,z0,x1,.32,z1,wood);box(x0+.03,.32,z0+.03,x1-.03,.55,z1-.03,white);box(x0+.02,.55,z0+.02,x1-.02,.6,z1-.02,c);
   sideBox(x0,z0,x1,z1,h,.08,0,1.15,wood);const pil=(a,b,c2,d)=>box(a,.6,b,c2,.72,d,white);
   if(h==='r'||h==='l'){const px=h==='r'?x1-.55:x0+.1,m=(z0+z1)/2;pil(px,z0+.12,px+.45,m-.05);pil(px,m+.05,px+.45,z1-.12);}else{const pz=h==='b'?z1-.55:z0+.1,m=(x0+x1)/2;pil(x0+.12,pz,m-.05,pz+.45);pil(m+.05,pz,x1-.12,pz+.45);}},
  nightstand(x0,z0,x1,z1){box(x0,0,z0,x1,.6,z1,wood);glowC((x0+x1)/2,.85,(z0+z1)/2,.12,col(255,232,190));cyl0((x0+x1)/2,.6,(z0+z1)/2,.05,.05,.25,6,dark);},
  dresser(x0,z0,x1,z1){box(x0,0,z0,x1,.9,z1,wood);for(let y=.2;y<.9;y+=.23)box(x0-.005,y,z0-.005,x1+.005,y+.012,z1+.005,col(80,56,38));},
  desk(x0,z0,x1,z1){box(x0,.72,z0,x1,.76,z1,wood);for(const [a,b] of [[x0,z0],[x1-.05,z0],[x0,z1-.05],[x1-.05,z1-.05]])box(a,0,b,a+.05,.72,b+.05,dark);box((x0+x1)/2-.25,.76,z0+.05,(x0+x1)/2+.25,1.1,z0+.08,col(30,30,34));},
  chair(x0,z0,x1,z1){box(x0,.42,z0,x1,.47,z1,dark);box(x0,.47,z0,x1,.95,z0+.05,dark);cyl0((x0+x1)/2,0,(z0+z1)/2,.03,.03,.42,6,dark);},
  armchair(x0,z0,x1,z1,o){const c=o.col?col(...o.col):col(110,92,78);box(x0,0,z0,x1,.42,z1,c);sideBox(x0,z0,x1,z1,o.back||'b',.2,.42,.9,c);box(x0,.42,z0,x0+.15,.62,z1,c);box(x1-.15,.42,z0,x1,.62,z1,c);},
  sofa(x0,z0,x1,z1,o){const c=o.col?col(...o.col):col(122,118,112);box(x0,0,z0,x1,.45,z1,c);sideBox(x0,z0,x1,z1,o.back||'l',.28,.45,.9,c);},
  sectional(x0,z0,x1,z1,o){const c=o.col?col(...o.col):col(90,86,82),b=o.back||'l';box(x0,0,z0,x1,.44,z1,c);sideBox(x0,z0,x1,z1,b,.3,.44,.88,c);sideBox(x0,z0,x1,z1,'b',.3,.44,.88,c);
   for(let z=z0+.4;z<z1-.6;z+=.75)box(x0+.32,.44,z,x0+.95,.56,z+.68,col(c[0]+12,c[1]+12,c[2]+12));},
  coffee(x0,z0,x1,z1){box(x0,.38,z0,x1,.44,z1,col(64,46,34));for(const [a,b] of [[x0,z0],[x1-.05,z0],[x0,z1-.05],[x1-.05,z1-.05]])box(a,0,b,a+.05,.38,b+.05,dark);},
  rug(x0,z0,x1,z1,o){box(x0,0,z0,x1,.012,z1,o.col?col(...o.col):col(160,140,120));},
  tv(x0,z0,x1,z1,o){const y=o.y||1.3,h=(Math.max(x1-x0,z1-z0))*.58;box(x0,y-h/2,z0,x1,y+h/2,z1,col(14,14,16));},
  tvWall(x0,z0,x1,z1,o){const y=o.y||1.4,h=Math.max(x1-x0,z1-z0)*.57;box(x0,y-h/2,z0,x1,y+h/2,z1,col(14,14,16));box(x0,.0,z0-.1,x1+.35,.5,z1+.1,dark);},
  art(x0,z0,x1,z1,o){const y=o.y||1.5;box(x0,y-.35,z0,x1,y+.35,z1,col(60,40,30));box(x0+(x1-x0>.2?.04:.006),y-.3,z0+(z1-z0>.2?.04:.006),x1-(x1-x0>.2?.04:0)+.004,y+.3,z1-(z1-z0>.2?.04:0)+.004,col(120,150,170));},
  bookcase(x0,z0,x1,z1){box(x0,0,z0,x1,1.9,z1,wood);for(let y=.35;y<1.9;y+=.38)for(let z=z0+.05;z<z1-.08;z+=.07)box(x0+.03,y,z,x1-.04,y+.22+Math.random()*.08,z+.05,col(60+Math.random()*140|0,50+Math.random()*90|0,40+Math.random()*80|0));},
  plant(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,0,cz,.15,.12,.35,8,col(180,120,80));for(let i=0;i<5;i++)box(cx-.25+Math.random()*.2,.35,cz-.25+Math.random()*.2,cx+Math.random()*.25,.8+Math.random()*.4,cz+Math.random()*.25,col(50,110+Math.random()*40|0,50));},
  lamp(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,0,cz,.12,.12,.03,8,dark);cyl0(cx,0,cz,.02,.02,1.5,6,dark);cyl0(cx,1.45,cz,.18,.2,.28,10,col(236,224,198),{cap:false});glowC(cx,1.46,cz,.17,col(255,236,196));},
  shelf(x0,z0,x1,z1){for(let y=.02;y<2;y+=.48)box(x0,y,z0,x1,y+.03,z1,col(150,150,150));for(const [a,b] of [[x0,z0],[x1-.04,z0],[x0,z1-.04],[x1-.04,z1-.04]])box(a,0,b,a+.04,2,b+.04,col(120,120,120));
   for(let y=.05;y<1.9;y+=.48)for(let k=0;k<3;k++){const a=x0+(x1-x0)*Math.random()*.6,b=z0+(z1-z0)*Math.random()*.6;box(a,y,b,a+Math.min(.4,(x1-x0)*.35),y+.2+Math.random()*.15,b+Math.min(.4,(z1-z0)*.35),col(150+Math.random()*80|0,120+Math.random()*60|0,80+Math.random()*40|0));}},
  hangRail(x0,z0,x1,z1){box(x0,1.75,z0,x1,1.78,z1,steel);for(let z=z0+.05;z<z1-.05;z+=.09)box(x0+.03,.9,z,x1-.03,1.72,z+.04,col(70+Math.random()*150|0,70+Math.random()*120|0,80+Math.random()*120|0));},
  vanity(x0,z0,x1,z1,o){box(x0,0,z0,x1,.82,z1,col(240,238,232));box(x0-.02,.82,z0-.02,x1+.02,.86,z1+.02,col(200,196,188));const n=o.double?2:1,lz=z1-z0>x1-x0;
   for(let i=0;i<n;i++){const f=(i+.5)/n;cyl0(lz?(x0+x1)/2:x0+(x1-x0)*f,.84,lz?z0+(z1-z0)*f:(z0+z1)/2,.17,.17,.03,12,white);}
   const mx=x1-x0<z1-z0;if(mx){const wx=x1>K.W-.2?x1-.01:x0;box(wx,1.15,z0+.1,wx+.01,1.95,z1-.1,col(190,205,215));}else{const wz=z1>K.D-.2?z1-.01:z0;box(x0+.1,1.15,wz,x1-.1,1.95,wz+.01,col(190,205,215));}},
  toilet(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,0,cz,.18,.2,.4,12,white);box(x0+.05,.4,z0+.05,x1-.05,.75,z0+.2,white);box(x0+.05,.4,z1-.2,x1-.05,.75,z1-.05,white);},
  tub(x0,z0,x1,z1){box(x0,0,z0,x1,.55,z1,white);box(x0+.08,.4,z0+.08,x1-.08,.56,z1-.08,col(210,214,216));box(x0-.02,0,z0-.01,x0+.02,2.0,z1+.01,col(220,220,226,200));},
  shower(x0,z0,x1,z1){box(x0,0,z0,x1,.06,z1,col(225,225,222));for(const s of ['f','l'])sideBox(x0,z0,x1,z1,s,.02,.06,2.0,col(190,210,220,150));cyl0(x1-.15,1.9,z1-.15,.08,.08,.02,10,steel);},
  washer(x0,z0,x1,z1){box(x0,0,z0,x1,.9,z1,white);cyl0((x0+x1)/2,.45,(z0+z1)/2,.2,.2,.01,14,col(80,90,100));},
  dryer(x0,z0,x1,z1){box(x0,0,z0,x1,.9,z1,white);box(x0,.8,z0,x1,.9,z1,col(200,200,200));},
  stairHole(x0,z0,x1,z1){box(x0,-.02,z0,x1,.004,z1,col(30,26,24));},
  railing(x0,z0,x1,z1,o){const y=o.y||.95,alongX=x1-x0>=z1-z0;box(x0,y,z0,x1,y+.06,z1,col(150,98,58));
   for(let u=alongX?x0:z0;u<(alongX?x1:z1);u+=.13){if(alongX)box(u,0,z0,u+.03,y,z1,wh);else box(x0,0,u,x1,y,u+.03,wh);}},
  stairs(x0,z0,x1,z1){const n=12;for(let i=0;i<n;i++){const a=z0+(z1-z0)*i/n;box(x0,0,a,x1,(i+1)*K.H/n,a+(z1-z0)/n,col(150+(i%2)*10,140,126));}},
  poolTable(x0,z0,x1,z1){box(x0,.62,z0,x1,.8,z1,col(70,40,24));box(x0+.1,.8,z0+.1,x1-.1,.81,z1-.1,col(30,110,60));for(const [a,b] of [[x0+.1,z0+.1],[x1-.25,z0+.1],[x0+.1,z1-.25],[x1-.25,z1-.25]])box(a,0,b,a+.15,.62,b+.15,col(60,34,20));
   glowC((x0+x1)/2,K.H-.45,(z0+z1)/2,.35,col(255,236,190));box((x0+x1)/2-.01,K.H-.45,(z0+z1)/2-.01,(x0+x1)/2+.01,K.H,(z0+z1)/2+.01,dark);},
  bar(x0,z0,x1,z1){box(x0,0,z0,x1,1.05,z1,col(64,40,28));box(x0-.05,1.05,z0-.05,x1+.05,1.1,z1+.05,col(36,30,28));for(let z=z0+.1;z<z1-.1;z+=.12)box(x1-.01,1.45,z,x1,1.75,z+.08,col(60+Math.random()*120|0,40+Math.random()*60|0,20));box(x1-.3,1.4,z0,x1,1.43,z1,wood);},
  stool(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,0,cz,.03,.03,.72,6,dark);cyl0(cx,.72,cz,.18,.18,.06,10,col(52,40,34));},
  dartboard(x0,z0,x1,z1,o){const y=o.y||1.7,cz=(z0+z1)/2;box(x0-.04,y-.3,cz-.3,x1,y+.3,cz+.3,col(20,20,20));box(x0-.06,y-.22,cz-.22,x1,y+.22,cz+.22,col(200,40,40));box(x0-.07,y-.1,cz-.1,x1,y+.1,cz+.1,col(30,120,50));},
  bengals(x0,z0,x1,z1,o){const y=o.y||1.5;for(let i=0;i<6;i++){const zz=z0+(z1-z0)*i/6;box(x0-.01,y-.4,zz,x1,y+.4,zz+(z1-z0)/6,i%2?col(20,20,20):col(251,79,20));}},
  fridge2(x0,z0,x1,z1){box(x0,0,z0,x1,1.75,z1,col(226,226,224));box(x0-.005,1.1,z0+.05,x1+.005,1.12,z1-.05,col(180,180,180));},
  furnace(x0,z0,x1,z1){box(x0,0,z0,x1,1.6,z1,col(190,190,186));box(x0+.2,1.6,z0+.2,x1-.2,2.4,z1-.2,col(170,170,170));},
  heater(x0,z0,x1,z1){cyl0((x0+x1)/2,0,(z0+z1)/2,(x1-x0)/2,(x1-x0)/2,1.5,14,col(200,200,196));},
  boxes(x0,z0,x1,z1){let y=0;for(let k=0;k<3;k++){const h=.3+Math.random()*.2;box(x0+Math.random()*.1,y,z0+Math.random()*.1,x1-Math.random()*.1,y+h,z1-Math.random()*.1,col(170,130,90));y+=h;}},
  xmas(x0,z0,x1,z1){box(x0,0,z0,x1,.6,z1,col(30,90,50));box(x0+.1,.6,z0+.1,x1-.1,1.1,z1-.1,col(190,40,40));},
  wbench(x0,z0,x1,z1){box(x0,.88,z0,x1,.93,z1,wood);for(const [a,b] of [[x0,z0],[x1-.06,z0],[x0,z1-.06],[x1-.06,z1-.06]])box(a,0,b,a+.06,.88,b+.06,dark);box(x1-.03,.93,z0,x1,1.8,z1,col(160,140,110));
   for(let z=z0+.1;z<z1-.1;z+=.18)box(x1-.07,1.2+Math.random()*.4,z,x1-.03,1.45+Math.random()*.2,z+.04,col(60,60,64));},
  bins(x0,z0,x1,z1){box(x0,0,z0,x1,1.0,(z0+z1)/2-.02,col(40,80,150));box(x0,0,(z0+z1)/2+.02,x1,1.0,z1,col(40,40,44));},
  bike(x0,z0,x1,z1){const cx=(x0+x1)/2;for(const z of [z0+.35,z1-.35])cyl0(cx,.35,z,.34,.34,.02,14,dark,{cap:false});box(cx-.02,.35,z0+.35,cx+.02,.8,z1-.35,col(30,90,160));},
  car(x0,z0,x1,z1,o){const c=o.paint?col(...o.paint):col(60,70,90);box(x0,.25,z0,x1,.9,z1,c);box(x0+.12,.9,z0+.9,x1-.12,1.38,z1-1.2,col(40,50,60));box(x0+.1,1.38,z0+1.0,x1-.1,1.45,z1-1.3,c);
   for(const [a,b] of [[x0-.02,z0+.65],[x1-.18,z0+.65],[x0-.02,z1-.95],[x1-.18,z1-.95]])box(a,0,b,a+.2,.62,b+.62,col(20,20,22));box(x0+.15,.55,z0-.01,x0+.45,.7,z0,col(240,240,220));box(x1-.45,.55,z0-.01,x1-.15,.7,z0,col(240,240,220));},
  grill(x0,z0,x1,z1){box(x0,0,z0,x1,.85,z1,col(40,40,42));box(x0+.05,.85,z0+.05,x1-.05,1.1,z1-.05,col(30,30,32));box(x1,.5,z0+.1,x1+.25,.85,z1-.1,steel);},
  patioTable(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,.72,cz,(x1-x0)/2,(x1-x0)/2,.04,16,col(40,40,40));cyl0(cx,0,cz,.04,.04,.72,6,dark);cyl0(cx,.76,cz,.02,.02,1.3,6,col(200,200,200));cyl0(cx,1.8,cz,.05,1.2,.4,16,col(30,90,120),{cap:false});},
  patioChair(x0,z0,x1,z1){box(x0,.42,z0,x1,.47,z1,col(40,40,40));box(x0,.47,z1-.05,x1,.9,z1,col(40,40,40));for(const [a,b] of [[x0,z0],[x1-.04,z0],[x0,z1-.04],[x1-.04,z1-.04]])box(a,0,b,a+.04,.42,b+.04,col(40,40,40));},
  planter(x0,z0,x1,z1){box(x0,0,z0,x1,.5,z1,col(120,80,60));for(let i=0;i<6;i++)box(x0+Math.random()*(x1-x0)*.6,.5,z0+Math.random()*(z1-z0)*.6,x0+(x1-x0)*(.4+Math.random()*.6),.8+Math.random()*.3,z0+(z1-z0)*(.4+Math.random()*.6),col(60,130+Math.random()*50|0,60));},
  fireplaceStone(x0,z0,x1,z1){K.tbox('ih-stone',x0,0,z0,x1,K.H,z1);const m=(z0+z1)/2;box(x1,.35,m-.7,x1+.02,1.05,m+.7,col(20,18,18));box(x1,1.15,z0+.2,x1+.18,1.22,z1-.2,col(70,52,40));box(x0,0,z0-.1,x1+.5,.3,z1+.1,col(120,110,100));glowC(x1+.05,.4,m,.25,col(255,150,60));},
  closetBox(x0,z0,x1,z1){K.tbox(K.wallK,x0,0,z0,x1,K.H,z1);},
  table(x0,z0,x1,z1){box(x0,.72,z0,x1,.77,z1,wood);for(const [a,b] of [[x0+.05,z0+.05],[x1-.1,z0+.05],[x0+.05,z1-.1],[x1-.1,z1-.1]])box(a,0,b,a+.05,.72,b+.05,dark);
   const n=Math.max(2,Math.round((Math.max(x1-x0,z1-z0))/.6));for(let i=0;i<n;i++){const f=(i+.5)/n;if(x1-x0>z1-z0){for(const zz of [z0-.35,z1+.05])box(x0+(x1-x0)*f-.2,.44,zz,x0+(x1-x0)*f+.2,.48,zz+.3,dark);}else for(const xx of [x0-.35,x1+.05])box(xx,.44,z0+(z1-z0)*f-.2,xx+.3,.48,z0+(z1-z0)*f+.2,dark);}},
  counter(x0,z0,x1,z1,o){box(x0,0,z0,x1,.88,z1,col(232,230,224));box(x0-.02,.88,z0-.02,x1+.02,.92,z1+.02,col(60,58,56));const lx=x1-x0>z1-z0;
   if(o.sink!=null){if(lx)box(o.sink-.3,.9,z0+.08,o.sink+.3,.925,z1-.08,col(150,152,154));else box(x0+.08,.9,o.sink-.3,x1-.08,.925,o.sink+.3,col(150,152,154));}
   if(o.range!=null){if(lx)box(o.range-.38,.92,z0+.02,o.range+.38,.95,z1-.02,col(25,25,26));else box(x0+.02,.92,o.range-.38,x1-.02,.95,o.range+.38,col(25,25,26));}},
  fridgeSS(x0,z0,x1,z1){box(x0,0,z0,x1,1.8,z1,steel);box((x0+x1)/2-.01,.65,z0-.01,(x0+x1)/2+.01,1.78,z1+.01,col(120,122,124));},
  djBooth(x0,z0,x1,z1){box(x0,0,z0,x1,.95,z1,col(28,28,30));box(x0+.05,.95,z0+.1,x1-.05,.99,z1-.1,col(18,18,20));for(const f of [.25,.75]){const zz=z0+(z1-z0)*f;cyl0((x0+x1)/2,.99,zz,.16,.16,.02,16,col(40,40,40));cyl0((x0+x1)/2,1.0,zz,.05,.05,.01,8,col(200,40,40));}
   box((x0+x1)/2-.15,.99,(z0+z1)/2-.15,(x0+x1)/2+.15,1.03,(z0+z1)/2+.15,col(60,60,70));},
  speaker(x0,z0,x1,z1){box(x0,0,z0,x1,1.1,z1,col(24,24,26));for(const y of [.35,.8])cyl0((x0+x1)/2,y,(z0+z1)/2,.1,.1,.01,10,col(60,60,64));},
  bench(x0,z0,x1,z1){box(x0,.42,z0,x1,.47,z1,wood);box(x0,0,z0,x1,.42,z1,col(90,64,44));for(let x=x0+.2;x<x1;x+=.35)box(x,1.5,z0,x+.05,1.6,z0+.12,col(60,60,60));},
  reception(x0,z0,x1,z1){box(x0,0,z0,x1,1.05,z1,col(70,52,40));box(x0-.05,1.05,z0-.05,x1+.05,1.1,z1+.05,col(230,226,216));box(x0+.3,.72,z1-.05,x1-.3,.76,z1+.35,col(230,226,216));
   box((x0+x1)/2-.25,.76,z1-.05,(x0+x1)/2+.25,1.1,z1,col(30,30,34));},
  logoWall(x0,z0,x1,z1,o){const y=o.y||1.7,m=(z0+z1)/2;face('uss-logo',x0+.07,y,m,Math.min(4.2,z1-z0),1.05,[1,0,0]);},
  confTable(x0,z0,x1,z1){box(x0,.72,z0,x1,.77,z1,col(48,40,36));box((x0+x1)/2-.3,0,z0+.3,(x0+x1)/2+.3,.72,z1-.3,dark);
   for(let x=x0+.4;x<x1-.2;x+=.8)for(const zz of [z0-.55,z1+.1])box(x,.44,zz,x+.45,.5,zz+.45,col(30,30,34));},
  officeDesk(x0,z0,x1,z1){box(x0,.72,z0,x1,.76,z1,col(200,196,186));box(x0,0,z0,x0+.05,.72,z1,col(80,80,84));box(x1-.05,0,z0,x1,.72,z1,col(80,80,84));
   box((x0+x1)/2-.3,.76,z0+.05,(x0+x1)/2+.3,1.15,z0+.08,col(20,20,24));box((x0+x1)/2-.2,.76,z0+.3,(x0+x1)/2+.2,.78,z0+.45,col(40,40,40));
   cyl0((x0+x1)/2,0,z1+.45,.04,.04,.45,6,dark);box((x0+x1)/2-.25,.45,z1+.2,(x0+x1)/2+.25,.52,z1+.7,col(30,30,34));box((x0+x1)/2-.25,.52,z1+.65,(x0+x1)/2+.25,1.05,z1+.72,col(30,30,34));},
  vending(x0,z0,x1,z1){box(x0,0,z0,x1,1.85,z1,col(170,30,30));box(x0+.08,.6,z1-.01,x1-.25,1.7,z1,col(180,200,210));},
  serverRack(x0,z0,x1,z1){box(x0,0,z0,x1,2.0,z1,col(20,22,24));for(let y=.2;y<1.9;y+=.12)box(x0+.05,y,z0-.01,x1-.05,y+.04,z0,col(40+Math.random()*40|0,200,80));},
  steelTable(x0,z0,x1,z1){box(x0,.88,z0,x1,.92,z1,steel);box(x0,.15,z0,x1,.18,z1,steel);for(const [a,b] of [[x0,z0],[x1-.04,z0],[x0,z1-.04],[x1-.04,z1-.04]])box(a,0,b,a+.04,.88,b+.04,steel);
   for(let i=0;i<4;i++){const a=x0+.3+Math.random()*(x1-x0-.6),b=z0+.2+Math.random()*(z1-z0-.4);cyl0(a,.92,b,.12,.12,.12,10,col(200+Math.random()*50|0,140+Math.random()*80|0,60));}},
  range(x0,z0,x1,z1){box(x0,0,z0,x1,.92,z1,steel);box(x0,.92,z0,x1,.95,z1,col(25,25,26));box(x0,.95,z1-.1,x1,1.6,z1,steel);},
  spiceRack(x0,z0,x1,z1){box(x0,0,z0,x1,2.1,z1,col(150,150,150));for(let y=.3;y<2.05;y+=.3)for(let z=z0+.05;z<z1-.08;z+=.11)cyl0((x0+x1)/2,y,z+.05,.04,.04,.14,6,col(150+Math.random()*100|0,60+Math.random()*120|0,30+Math.random()*60|0));},
  column(x0,z0,x1,z1){box(x0,0,z0,x1,K.H,z1,col(60,90,160));},
  palletRack(x0,z0,x1,z1){const lx=x1-x0>z1-z0,L=lx?x1-x0:z1-z0,n=Math.round(L/2.7);for(let i=0;i<=n;i++){const u=(lx?x0:z0)+L*i/n;if(lx)box(u,0,z0,u+.08,6,z1,col(40,80,170));else box(x0,0,u,x1,6,u+.08,col(40,80,170));}
   for(const y of [1.5,3,4.5]){if(lx)box(x0,y,z0,x1,y+.12,z1,col(230,110,30));else box(x0,y,z0,x1,y+.12,z1,col(230,110,30));
    for(let i=0;i<n;i++){const u=(lx?x0:z0)+L*(i+.1)/n,v=(lx?x0:z0)+L*(i+.9)/n;if(Math.random()<.85){if(lx)box(u,y+.12,z0+.05,v,y+.12+.9+Math.random()*.3,z1-.05,col(190,150,100));else box(x0+.05,y+.12,u,x1-.05,y+1+Math.random()*.3,v,col(190,150,100));}}}},
  tank(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2,r=Math.min(x1-x0,z1-z0)/2;cyl0(cx,1,cz,r,r,3.2,20,col(200,204,208));cyl0(cx,4.2,cz,r,r*.3,.8,20,col(200,204,208));cyl0(cx,0,cz,r*.4,.2,1,12,col(180,184,188));for(const [dx,dz] of [[r*.8,0],[-r*.8,0],[0,r*.8],[0,-r*.8]])box(cx+dx-.06,0,cz+dz-.06,cx+dx+.06,1.4,cz+dz+.06,steel);},
  mezzanine(x0,z0,x1,z1){box(x0,5.2,z0,x1,5.4,z1,col(120,124,128));for(const [a,b] of [[x0,z0],[x1-.2,z0],[x0,z1-.2],[x1-.2,z1-.2]])box(a,0,b,a+.2,5.2,b+.2,col(230,180,30));
   for(let x=x0;x<x1;x+=.4)box(x,5.4,z1-.05,x+.04,6.4,z1,col(230,180,30));box(x0,6.35,z1-.06,x1,6.45,z1,col(230,180,30));},
  conveyor(x0,z0,x1,z1){box(x0,.8,z0,x1,.9,z1,col(40,40,44));for(let x=x0;x<x1;x+=2)box(x,0,z0+.1,x+.08,.8,z1-.1,steel);for(let x=x0+.5;x<x1-1;x+=1.7)box(x,.9,z0+.15,x+.6,1.3,z1-.15,col(190,150,100));},
  tote(x0,z0,x1,z1){box(x0,0,z0,x1,.15,z1,col(150,110,70));box(x0+.05,.15,z0+.05,x1-.05,1.25,z1-.05,col(220,224,226));},
  palletStack(x0,z0,x1,z1){box(x0,0,z0,x1,.15,z1,col(150,110,70));let y=.15;for(let k=0;k<4;k++){box(x0+.05,y,z0+.05,x1-.05,y+.3,z1-.05,col(200,170,120));y+=.3;}box(x0+.02,.15,z0+.02,x1-.02,y,z1-.02,col(220,225,230,90));},
  forklift(x0,z0,x1,z1){box(x0,.3,z0,x1,1.2,z1-.6,col(240,190,20));box(x0+.1,1.2,z0+.3,x1-.1,2.2,z0+.9,col(30,30,30,160));box(x0+.1,2.2,z0+.2,x1-.1,2.28,z1-.9,col(40,40,40));box(x0+.25,0,z1-.6,x0+.35,.08,z1+.6,col(50,50,50));box(x1-.35,0,z1-.6,x1-.25,.08,z1+.6,col(50,50,50));box(x0+.2,0,z1-.65,x1-.2,2.4,z1-.55,col(60,60,60));
   for(const [a,b] of [[x0-.05,z0+.2],[x1-.15,z0+.2],[x0-.05,z1-1.1],[x1-.15,z1-1.1]])box(a,0,b,a+.2,.5,b+.5,col(20,20,22));},
  // ---- the shops (Dec 24): store aisles, coolers, the register, diner booths + counter, the bar's back bar, gun walls, signs
  aisle(x0,z0,x1,z1){const zc=(z0+z1)/2,gr=col(150,152,156),pc=()=>col(60+Math.random()*195|0,40+Math.random()*190|0,40+Math.random()*190|0);box(x0,0,z0,x1,.12,z1,gr);box(x0,.12,zc-.03,x1,1.62,zc+.03,col(200,202,206));
   for(const y of [.12,.5,.88,1.26]){box(x0,y,z0,x1,y+.03,z1,gr);for(const [za,zb] of [[z0+.04,zc-.05],[zc+.05,z1-.04]])for(let x=x0+.04;x<x1-.15;x+=.17+Math.random()*.05){const h=.12+Math.random()*.2;box(x,y+.03,za,x+.13,y+.03+h,zb,pc());}}
   box(x0,1.62,z0,x1,1.68,z1,col(220,40,40));},
  cooler(x0,z0,x1,z1){const alongX=x1-x0>z1-z0,body=col(206,210,214),glass=col(140,180,205),open=alongX?(z1>D-.3?'f':'b'):(x0<.3?'r':'l');box(x0,0,z0,x1,2.1,z1,body);
   const L=alongX?x1-x0:z1-z0,n=Math.max(1,Math.round(L/.85));for(let i=0;i<n;i++){const a=(alongX?x0:z0)+L*i/n+.04,b=(alongX?x0:z0)+L*(i+1)/n-.04;
    if(alongX){const z=open==='f'?z0-.01:z1-.03;box(a,.15,z,b,1.95,z+.04,glass);box(b-.08,.8,z-.03,b-.05,1.4,z,col(60,60,64));for(const y of [.5,.95,1.4])for(let x=a+.05;x<b-.1;x+=.12)box(x,y,z-.005,x+.08,y+.22,z,col(60+Math.random()*190|0,60+Math.random()*190|0,60+Math.random()*190|0));}
    else{const x=open==='r'?x1-.03:x0-.01;box(x,.15,a,x+.04,1.95,b,glass);box(x+.04,.8,b-.08,x+.07,1.4,b-.05,col(60,60,64));for(const y of [.5,.95,1.4])for(let z=a+.05;z<b-.1;z+=.12)box(x+.04,y,z,x+.045,y+.22,z+.08,col(60+Math.random()*190|0,60+Math.random()*190|0,60+Math.random()*190|0));}}
   glowC(alongX?(x0+x1)/2:(open==='r'?x1+.1:x0-.1),2.05,alongX?(open==='f'?z0-.1:z1+.1):(z0+z1)/2,.06,col(220,240,255));},
  register(x0,z0,x1,z1){box(x0,0,z0,x1,1.0,z1,col(96,72,56));box(x0-.03,1.0,z0-.03,x1+.03,1.04,z1+.03,col(44,42,40));const cx=x0+.55,cz=(z0+z1)/2;box(cx-.2,1.04,cz-.18,cx+.2,1.2,cz+.18,col(40,40,44));box(cx-.15,1.2,cz-.02,cx+.15,1.42,cz+.02,col(30,60,40));
   for(let x=x1-1.2;x<x1-.2;x+=.14)box(x,1.04,z0+.02,x+.1,1.04+.1+Math.random()*.08,z0+.14,col(200*Math.random()+55|0,180*Math.random()+40|0,60));},
  rack(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,0,cz,.05,.05,1.6,6,col(160,160,160));for(let y=.4;y<1.6;y+=.35)for(let k=0;k<4;k++){const a=k*Math.PI/2,dx=Math.cos(a)*.22,dz=Math.sin(a)*.22;box(cx+dx-.1,y,cz+dz-.1,cx+dx+.1,y+.28,cz+dz+.1,col(80+Math.random()*170|0,60+Math.random()*150|0,40+Math.random()*120|0));}},
  menuBoard(x0,z0,x1,z1,o){const y=o.y||2.3,w=Math.max(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2,n=z0<.2?[0,0,-1]:x0<.2?[1,0,0]:x1>W-.2?[-1,0,0]:[0,0,1];box(x0,y-.32,z0,x1,y+.32,z1,col(24,24,26));
   const off=Math.min(x1-x0,z1-z0)/2+.012,px=cx+n[0]*off,pz=cz-n[2]*off;/* the words sit just in front of the board, not inside it */face('txt:'+(o.text||'OPEN'),px,y,pz,w-.1,.55,n);},
  // beer hall tables: a long scrubbed wood top on trestles, plain benches either side
  longTable(x0,z0,x1,z1){const top=col(150,112,74);box(x0,.72,z0,x1,.78,z1,top);for(const x of [x0+.3,x1-.38])box(x,0,z0+.15,x+.08,.72,z1-.15,col(96,70,46));box(x0+.3,.25,(z0+z1)/2-.04,x1-.3,.31,(z0+z1)/2+.04,col(96,70,46));},
  plainBench(x0,z0,x1,z1){box(x0,.4,z0,x1,.45,z1,col(140,104,68));for(const x of [x0+.25,x1-.33])box(x,0,z0+.05,x+.08,.4,z1-.05,col(96,70,46));},
  // a place's own sign on the wall (mw/bizSigns.js skinRoom), and a band of its colour round the room at chair-rail height
  bizSign(x0,z0,x1,z1,o){const w=Math.max(x1-x0,z1-z0),h=o.h||w/4,cx=(x0+x1)/2,cz=(z0+z1)/2,n=z0>D-.2?[0,0,1]:x0<.2?[1,0,0]:x1>W-.2?[-1,0,0]:[0,0,-1];face('biz:'+o.key,cx+n[0]*.035,o.y||2.4,cz-n[2]*.035,w,h,n);},
  stripe(x0,z0,x1,z1,o){const c=parseInt(o.col.slice(1),16),cc=col(c>>16,(c>>8)&255,c&255),y=o.y||.8,t=.025;box(0,y,t,t,y+.12,D-t,cc);box(W-t,y,t,W,y+.12,D-t,cc);box(t,y,D-t,W-t,y+.12,D,cc);},
  neonSign(x0,z0,x1,z1,o){const y=o.y||2.3,w=Math.max(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2,n=z0<.2?[0,0,-1]:x0<.2?[1,0,0]:x1>W-.2?[-1,0,0]:[0,0,1];face('neon:'+(o.text||'OPEN'),cx+n[0]*.03,y,cz-n[2]*.03,w,w/5,n);},
  dinerCounter(x0,z0,x1,z1){box(x0,0,z0,x1,.95,z1,col(196,38,40));box(x0,.95,z0,x1,1.0,z1,col(232,232,226));box(x0,.86,z0-.01,x1,.9,z1+.01,col(210,212,216));for(let x=x0+.6;x<x1-.6;x+=1.6){cyl0(x,1.0,(z0+z1)/2,.12,.12,.02,10,col(230,230,230));cyl0(x,1.02,(z0+z1)/2,.05,.06,.3,8,col(200,200,210,150));}},
  booth(x0,z0,x1,z1){const red=col(176,30,36),c0=z0,c1=z1;box(x0,0,c0,x1,.45,c0+.5,red);box(x0,.45,c0,x1,1.1,c0+.15,red);box(x0,0,c1-.5,x1,.45,c1,red);box(x0,.45,c1-.15,x1,1.1,c1,red);
   box(x0+.05,.72,c0+.55,x1-.25,.77,c1-.55,col(232,230,224));box((x0+x1)/2-.04,0,(c0+c1)/2-.04,(x0+x1)/2+.04,.72,(c0+c1)/2+.04,col(160,160,164));},
  kitchen(x0,z0,x1,z1){box(x0,0,z0,x1,.92,z1,steel);box(x0+1,.92,z0+.1,x0+2.4,.97,z1-.1,col(30,30,32));box(x0+3,.92,z0+.1,x0+4.6,1.0,z1-.1,col(40,40,42));box(x0,2.0,z0,x1,2.5,z1,steel);box(x0,1.25,z0-.05,x1,1.29,z0+.25,steel);
   for(let x=x0+.5;x<x1-.5;x+=1.3)box(x,1.29,z0,x+.3,1.33,z0+.2,col(240,240,236));},
  jukebox(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;box(x0,0,z0,x1,1.35,z1,col(120,60,30));cyl0(cx,1.35,cz,(x1-x0)/2,(x1-x0)/2,.05,16,col(230,170,60));box(x0+.1,.5,z0-.01,x1-.1,1.25,z0+.02,col(255,200,120));glowC(cx,1.3,z0-.05,.1,col(255,120,220));},
  backBar(x0,z0,x1,z1){box(x0,0,z0,x1,.95,z1,col(64,40,28));box(x0+.25,1.25,z0,x1,1.9,z1,col(150,170,180));for(const y of [1.0,1.45])for(let z=z0+.08;z<z1-.08;z+=.13)box(x0+.05,y,z,x0+.15,y+.28+Math.random()*.06,z+.07,col(40+Math.random()*160|0,60+Math.random()*120|0,20+Math.random()*60|0,220));},
  glassCase(x0,z0,x1,z1){box(x0,0,z0,x1,.6,z1,col(60,44,34));box(x0,.6,z0,x1,1.0,z1,col(170,200,215,120));box(x0,1.0,z0,x1,1.03,z1,col(180,210,225));for(let x=x0+.3;x<x1-.5;x+=.7)box(x,1.03,(z0+z1)/2-.06,x+.45,1.09,(z0+z1)/2+.06,col(26,26,28));},
  gunWall(x0,z0,x1,z1,o){const y=o.y||1.8,w=Math.max(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2,n=o.side==='l'?[1,0,0]:z1>D-.2?[0,0,1]:[0,0,-1];face('shop-guns',cx+n[0]*.02,y,cz-n[2]*.02,w,1.7,n,true);},
  mirror(x0,z0,x1,z1){box(x0,.2,z0,x1,2.2,z1,col(60,50,40));box(x0+.05,.25,z0-.005,x1-.05,2.15,z1,col(190,205,215));},
  // Dec 24: the bank, casino, clubs and gym
  slot(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;box(x0,0,z0,x1,1.15,z1,col(40,20,60));box(x0+.03,1.15,z0+.03,x1-.03,1.75,z1-.03,col(30,30,36));box(x0,1.75,z0,x1,1.95,z1,col(200,40,70));glowC(cx,1.96,cz,.12,col(255,210,60));
   const front=z1-z0<x1-x0?(cz<D/2?z1:z0):null;if(front!=null)box(x0+.08,1.25,front-(front===z1?0:.01),x1-.08,1.65,front+(front===z1?.01:0),col(120,220,255));else box(x1,1.25,z0+.08,x1+.01,1.65,z1-.08,col(120,220,255));},
  cardTable(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2,rx=(x1-x0)/2,rz=(z1-z0)/2;cyl0(cx,0,cz,.12,.12,.74,8,dark);box(x0,.74,z0,x1,.8,z1,col(90,56,30));box(x0+.08,.8,z0+.08,x1-.08,.81,z1-.08,col(20,100,56));
   for(let i=0;i<5;i++)cyl0(x0+.3+i*(rx*2-.6)/4,.81,z1-.25,.04,.04,.03,8,col([220,40,40][i%3]||200,i%2?200:60,60));},
  roulette(x0,z0,x1,z1){const cz=(z0+z1)/2;box(x0,0,z0,x1,.8,z1,col(90,56,30));box(x0+.08,.8,z0+.08,x1-.08,.81,z1-.08,col(20,100,56));cyl0(x0+.55,.81,cz,.42,.42,.12,24,col(60,36,20));cyl0(x0+.55,.93,cz,.36,.36,.01,24,col(150,20,24));
   for(let i=0;i<12;i++)box(x0+1.1+(i%6)*.32,.815,z0+.25+Math.floor(i/6)*.42,x0+1.38+(i%6)*.32,.82,z0+.6+Math.floor(i/6)*.42,i%2?col(20,20,20):col(170,20,24));},
  stage(x0,z0,x1,z1,o){box(x0,0,z0,x1,o.h||.6,z1,col(30,24,30));box(x0-.03,(o.h||.6)-.04,z0-.03,x1+.03,o.h||.6,z1+.03,col(200,170,90));for(let x=x0+.3;x<x1;x+=.6)glowC(x,(o.h||.6)+.005,z1-.06,.05,col(255,80,200));
   if(o.pole){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,o.h||.6,cz,.035,.035,H-(o.h||.6),10,col(220,220,226));}},
  danceFloor(x0,z0,x1,z1){const n=Math.max(2,Math.round((x1-x0)/.9)),m=Math.max(2,Math.round((z1-z0)/.9)),cw=(x1-x0)/n,ch=(z1-z0)/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const c=[[255,60,200],[60,200,255],[255,220,60],[120,255,120]][(i*3+j*5)%4];
   box(x0+i*cw+.02,0,z0+j*ch+.02,x0+(i+1)*cw-.02,.03,z0+(j+1)*ch-.02,col(...c));}},
  discoBall(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,H-.6,cz,.01,.01,.6,4,dark);cyl0(cx,H-1.05,cz,.2,.3,.25,12,col(220,226,236));cyl0(cx,H-.8,cz,.3,.2,.25,12,col(220,226,236));},
  weightBench(x0,z0,x1,z1){const cx=(x0+x1)/2;box(cx-.17,0,z0+.2,cx+.17,.45,z1-.2,dark);box(cx-.18,.45,z0+.2,cx+.18,.52,z1-.3,col(30,30,34));for(const s of [-1,1])box(cx+s*.5-.03,0,z1-.35,cx+s*.5+.03,1.15,z1-.29,steel);
   cyl0(cx-.75,1.15,z1-.32,.02,.02,.01,6,steel);box(cx-.8,1.12,z1-.34,cx+.8,1.16,z1-.3,steel);for(const s of [-1,1])box(cx+s*.62-.04,.92,z1-.5,cx+s*.62+.04,1.38,z1-.14,col(30,30,30));},
  treadmill(x0,z0,x1,z1){box(x0,0,z0,x1,.18,z1,col(40,40,44));box(x0+.05,.18,z0+.05,x1-.05,.2,z1-.05,col(24,24,26));const fz=z0<D/2?z0:z1;box(x0,.18,fz-.05,x0+.06,1.3,fz+.05,steel);box(x1-.06,.18,fz-.05,x1,1.3,fz+.05,steel);
   box(x0,1.25,fz-.15,x1,1.4,fz+.15,col(30,30,34));box(x0+.2,1.32,fz-.16,x1-.2,1.38,fz-.15,col(80,200,255));},
  punchBag(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,H-.5,cz,.015,.015,.5,4,steel);cyl0(cx,.8,cz,.2,.2,H-1.35,12,col(140,30,24));cyl0(cx,H-.56,cz,.2,.12,.08,12,col(30,30,30));},
  dumbbells(x0,z0,x1,z1){box(x0,0,z0,x1,.75,z1,dark);for(let i=0;i<6;i++){const x=x0+.15+i*(x1-x0-.3)/5;for(const s of [-.12,.12])cyl0(x,.82,(z0+z1)/2+s,.06,.06,.06,8,col(30,30,30));}},
  mirrorWall(x0,z0,x1,z1){box(x0,.3,z0,x1,2.4,z1,col(185,200,212));},
  teller(x0,z0,x1,z1){box(x0,0,z0,x1,1.1,z1,col(110,80,56));box(x0-.03,1.1,z0-.03,x1+.03,1.15,z1+.03,col(220,214,200));for(let x=x0+.1;x<x1;x+=1.6)box(x,1.15,z0+.02,x+1.4,2.2,z0+.04,col(180,210,225,110));},
  vaultDoor(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;box(x0,0,z0,x1,2.6,z1,col(120,124,128));cyl0(cx,1.3,z1+.01,.95,.95,.02,24,col(160,164,170));cyl0(cx,1.3,z1+.03,.25,.25,.03,12,col(90,92,96));},
  atm(x0,z0,x1,z1){box(x0,0,z0,x1,1.6,z1,col(40,70,120));box(x0+.05,1.0,z1-.01,x1-.05,1.4,z1+.005,col(120,220,255));box(x0+.1,.8,z1-.02,x1-.1,.95,z1+.06,col(30,30,34));},
  velvetRope(x0,z0,x1,z1){const n=Math.max(2,Math.round((x1-x0)/1.1));for(let i=0;i<=n;i++){const x=x0+i*(x1-x0)/n;cyl0(x,0,z0,.04,.04,.95,8,col(220,180,80));}box(x0,.85,z0-.02,x1,.9,z0+.02,col(150,20,40));},
  cashier(x0,z0,x1,z1){box(x0,0,z0,x1,1.1,z1,col(70,40,60));for(let x=x0;x<x1;x+=.25)box(x,1.1,z0,x+.03,2.4,z0+.03,col(200,170,90));box(x0,2.4,z0,x1,2.5,z1,col(200,170,90));},
  bagger(x0,z0,x1,z1){box(x0,0,z0,x1,2.2,z1,steel);box(x0+.3,2.2,z0+.3,x1-.3,3.6,z1-.3,col(200,204,208));box(x0-.6,.9,z0+.6,x0,1.0,z1-.6,col(40,40,44));box(x0+.2,1.2,z1-.01,x0+.9,1.7,z1,col(30,40,60));},
 };}
Object.assign(exports,{buildRoom,PAINTERS,FURN});
