// Horde level 2: the six sectors' ground, props, the dropship, the marine bodies and the icons, all drawn in code (each one
// is a slot GPT art can replace, see src/data/hordeSprites.js).
const TAU=Math.PI*2,{sin,cos,PI,abs,floor}=Math;
const HD=require("src/engines/hordeData.js"),A=require("src/engines/horde/spaceArt.js");
const {mk,rr,ell,poly,seg}=HD,{sh,ball,tube,plate,box,glow,dot,line,OL}=A;
// ---------- seamless noise ----------
function noise(S,n,seed){let h=seed>>>0||1;const R=()=>{h=Math.imul(h^h>>>15,h|1);h^=h+Math.imul(h^h>>>7,h|61);return((h^h>>>14)>>>0)/4294967296;};const g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=R();
 const f=t=>t*t*(3-2*t);return (x,y)=>{const u=x/S*n,v=y/S*n,i=floor(u),j=floor(v),a=f(u-i),b=f(v-j),I=(i%n+n)%n,J=(j%n+n)%n,I2=(I+1)%n,J2=(J+1)%n;return (g[J*n+I]*(1-a)+g[J*n+I2]*a)*(1-b)+(g[J2*n+I]*(1-a)+g[J2*n+I2]*a)*b;};}
const mix=(a,b,t)=>a+(b-a)*t;
// kind of ground per sector: base colours + a pattern painted over
const GROUND=[
 {a:[92,66,46],b:[134,98,62],c:[60,44,36],pat:'dunes'},{a:[40,50,60],b:[62,74,84],c:[24,30,38],pat:'deck'},{a:[52,34,32],b:[84,54,44],c:[24,16,18],pat:'lava'},
 {a:[56,48,84],b:[86,74,122],c:[34,28,56],pat:'mosaic'},{a:[62,74,92],b:[80,94,112],c:[44,54,70],pat:'carpet'},{a:[66,38,62],b:[104,58,86],c:[36,20,40],pat:'flesh'}];
function groundTile(sec,seed){const G=GROUND[sec],S=512,cv=mk(S,S),c=cv.getContext('2d'),im=c.createImageData(S,S),d=im.data,n1=noise(S,5,seed+1),n2=noise(S,14,seed+2),n3=noise(S,48,seed+3),n4=noise(S,150,seed+4),n5=noise(S,9,seed+9);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){let t=n1(x,y)*.45+n2(x,y)*.3+n3(x,y)*.17+n4(x,y)*.08,k=1,r2=0,g2=0,b2=0;
  if(G.pat==='dunes'){const w=sin((y*2+n1(x,y)*150+n5(x,y)*60)/S*TAU*9)*.5+.5;t=t*.7+w*.3;k=.9+n4(x,y)*.22;}
  else if(G.pat==='deck'){const gx=x%128,gy=(y+(floor(x/128)%2)*64)%128,e=Math.min(gx,gy,127-gx,127-gy);k=e<2?.42:e<4?1.32:.94+n4(x,y)*.12;if((gx-14)**2+(gy-14)**2<12||(gx-114)**2+(gy-114)**2<12)k=.5;t=t*.7+.12;}
  else if(G.pat==='lava'){const v=abs(n5(x,y)-.5)+abs(n2(x,y)-.5)*.3;k=.82+n4(x,y)*.36;if(v<.045){const h=1-v/.045;r2=230*h;g2=96*h*h;b2=20*h*h;}else if(v<.09)k*=.62;}
  else if(G.pat==='mosaic'){const gx=(x+y)%64,gy=((x-y)%64+64)%64,e=Math.min(gx,gy,63-gx,63-gy);k=.86+((floor((x+y)/64)*7+floor((x-y+S)/64)*13)%5)*.07;if(e<1.6){k=.4;r2=52;g2=42;b2=10;}}
  else if(G.pat==='carpet'){const q=(floor(x/64)+floor(y/64))%2,e=Math.min(x%64,y%64);k=(q?.95:1.06)+(((q?x:y)%4<2)?.05:-.05)+n4(x,y)*.1;if(e<1)k*=.72;t=t*.5+.2;}
  else{const v=abs(n2(x,y)-.5);k=.8+n3(x,y)*.4;if(v<.05){k*=1.35;r2=26*(1-v/.05);}}
  const i=(y*S+x)*4,u=t<.5?t*2:1,v=t<.5?0:(t-.5)*2;d[i]=mix(mix(G.c[0],G.a[0],u),G.b[0],v)*k+r2;d[i+1]=mix(mix(G.c[1],G.a[1],u),G.b[1],v)*k+g2;d[i+2]=mix(mix(G.c[2],G.a[2],u),G.b[2],v)*k+b2;d[i+3]=255;}
 c.putImageData(im,0,0);
 // little things scattered on top
 let h=seed*7+3>>>0;const R=()=>{h=Math.imul(h^h>>>15,h|1);h^=h+Math.imul(h^h>>>7,h|61);return((h^h>>>14)>>>0)/4294967296;};
 const wrap=(x,y,m,fn)=>{for(const dx of [-S,0,S])for(const dy of [-S,0,S])if(x+dx>-m&&x+dx<S+m&&y+dy>-m&&y+dy<S+m){c.save();c.translate(x+dx,y+dy);fn();c.restore();}};
 for(let i=0;i<(G.pat==='dunes'?46:G.pat==='lava'?40:G.pat==='flesh'?30:12);i++){const x=R()*S,y=R()*S,r=2+R()*5,q=R();wrap(x,y,20,()=>{if(G.pat==='dunes'||G.pat==='lava'){ell(c,1,2,r,r*.6,'rgba(0,0,0,.3)');ball(c,0,0,r,r*.7,G.pat==='lava'?'#4a3634':'#a87e54',0,.8);}
  else if(G.pat==='flesh'){ball(c,0,0,r*1.3,r,'#8a4a74',q,.8);}
  else if(G.pat==='carpet'){c.rotate(q*6);if(q<.5){c.fillStyle='#e4e4da';c.fillRect(-7,-9,14,18);c.fillStyle='#8a94a0';for(let k=0;k<4;k++)c.fillRect(-5,-6+k*4,10-k,1.2);}else ell(c,0,0,11,8,'rgba(60,36,20,.4)');}
  else if(G.pat==='deck'){c.rotate(floor(q*4)*PI/2);for(let k=0;k<4;k++){c.fillStyle='#c8a02a';c.globalAlpha=.5;c.fillRect(k*12-24,-3,7,6);}}
  else{c.rotate(q*6);poly(c,[0,-r*1.6,r,0,0,r*1.6,-r,0],q<.5?'rgba(120,230,240,.6)':'rgba(255,130,215,.55)');}});}
 return cv;}
// ---------- props: feet on y 0, drawn up (negative y), in world units ----------
const shd=(c,w)=>ell(c,0,1,w,w*.3,'rgba(0,0,0,.35)');
const crate=(col,mark,tx='#fff')=>c=>{shd(c,17);box(c,-15,-27,30,28,2.4,col,2);line(c,[-13,-18,13,-18],1.3,sh(col,-.45));line(c,[-13,-8,13,-8],1.3,sh(col,-.45));c.fillStyle=tx;c.font='bold 9px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(mark,0,-13);};
const barrel=(col,band,mark)=>c=>{shd(c,14);box(c,-12,-27,24,28,4,col,2);line(c,[-12,-19,12,-19],1.6,sh(col,-.5));line(c,[-12,-7,12,-7],1.6,sh(col,-.5));if(band){c.fillStyle=band;c.fillRect(-11,-17,22,8.6);}if(mark){c.fillStyle=OL;c.font='bold 8px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(mark,0,-12.4);}ell(c,0,-27,12,3.8,sh(col,.18),OL);};
const lamp=(col,lt,style)=>[1,0].map(on=>c=>{shd(c,9);if(style==='tripod'){for(const s of [-1,0,1])line(c,[0,-34,s*9,0],3.4,OL),line(c,[0,-34,s*9,0],1.8,col);}else{box(c,-3,-46,6,47,2,col,1.8);box(c,-7,-3,14,4,1,col,1.6);}
 if(style==='crystal'){poly(c,[0,-66,8,-54,0,-42,-8,-54],on?lt:sh(lt,-.6),OL);}else if(style==='brazier'){box(c,-10,-52,20,8,2.4,sh(col,-.2),1.8);if(on)for(let i=0;i<4;i++)glow(c,-6+i*4,-55-i%2*4,7,lt,.9);}else if(style==='bulb'){ball(c,0,-52,9,9,on?lt:'#4a3a4a');}else{box(c,-12,-58,24,14,3,sh(col,-.2),1.8);c.fillStyle=on?lt:'#2a2f36';c.fillRect(-9,-55,18,8);}
 if(on)glow(c,0,-52,15,lt,.55);else line(c,[-5,-56,4,-47],1.4,OL);});
const PROPS=[
 { // the Dust Sea
  big:[c=>{shd(c,30);plate(c,[-28,2,-24,-30,-14,-62,-4,-66,2,-40,12,-54,20,-50,27,-20,30,2],'#a06a42',2);line(c,[-14,-58,-10,-30,-16,-8],1.4,'#5a3820');line(c,[16,-46,14,-24,19,-8],1.4,'#5a3820');for(let i=0;i<4;i++)line(c,[-24+i*3,-14-i*12,-8+i*3,-16-i*12],1.1,'rgba(255,220,170,.35)');},
   c=>{shd(c,34);tube(c,[-34,-6,-10,-10,14,-9,34,-4],7,'#e0d2b0',4);for(let i=0;i<5;i++){const x=-24+i*12,h=40-abs(i-2)*7;tube(c,[x,-8,x-6,-h*.7,x+3,-h],4,'#d8c8a4',2);}}],
  mid:[c=>{shd(c,17);plate(c,[-17,2,-14,-14,-4,-21,9,-17,17,-5,18,2],'#8a5c3a',2);line(c,[-4,-18,0,-8,-4,0],1.2,'#4a2e1a');},c=>{shd(c,11);for(const [x,h,r] of [[-7,22,5],[6,28,5.4],[0,38,6.4]]){tube(c,[x*.4,0,x,-h],r,'#3f8a6a',r*.8);ball(c,x,-h-2,r*.8,r*.7,'#f06a8a');}}],
  crate:[crate('#6a7a4a','RATIONS')],barrel:[barrel('#8a7048'),barrel('#d2402c','#ffd23a','BOOM'),barrel('#3f9a5a','#d8f04a','GOO')],lamp:lamp('#5a6068','#fff0b0','tripod'),
  bush:[c=>{shd(c,12);for(let i=0;i<9;i++){const a=PI+i/8*PI;line(c,[0,0,cos(a)*13,sin(a)*(10+i%3*4)],2,i%2?'#b8a050':'#8a7434');}}],
  bones:[c=>{line(c,[-13,-2,9,3],3.4,OL);line(c,[-13,-2,9,3],2,'#e4d8bc');ball(c,10,-3,7,5.6,'#e4d8bc');dot(c,12,-4,1.6,'#2a1a10');dot(c,8,-4,1.4,'#2a1a10');}],rubble:[c=>{for(const [x,y,r] of [[-9,-2,6],[4,-3,7],[12,1,4]])ball(c,x,y,r,r*.7,'#8a6040');}]},
 { // Colony 9
  big:[c=>{shd(c,40);box(c,-40,-40,80,41,3,'#c8cdd2',2);for(let i=0;i<9;i++)line(c,[-36+i*9,-36,-36+i*9,-3],1.2,'#8a949c');box(c,-14,-28,22,28,2,'#3a4650',1.6);dot(c,4,-14,1.6,'#ff4a3a');c.fillStyle='#e8882a';c.fillRect(-39,-39,78,6);c.fillStyle='#14181c';c.font='bold 9px Arial';c.textAlign='center';c.fillText('COLONY 9',0,-30.6+0);},
   c=>{shd(c,20);tube(c,[-10,0,-6,-30,-12,-66],14,'#b8a898',8);tube(c,[8,0,4,-34,12,-60],12,'#d8ccc0',6);for(let i=0;i<5;i++)line(c,[-14+i*3,-8-i*12,14-i*2,-14-i*11],2,'#c84a5a');ball(c,0,-30,9,12,'#e8dcd0');glow(c,0,-30,9,'#ff4a5a',.6);}],
  mid:[c=>{shd(c,15);box(c,-14,-20,28,21,3,'#7a868f',2);for(let i=0;i<4;i++)line(c,[-10,-16+i*4,10,-16+i*4],1.6,'#2a3238');for(let i=0;i<3;i++)glow(c,-6+i*6,-25-i%2*4,7,'#ffffff',.3);},c=>{shd(c,12);line(c,[0,0,0,-22],5,OL);line(c,[0,0,0,-22],3,'#7a868f');c.save();c.translate(2,-28);c.rotate(-.5);ball(c,0,0,16,10,'#d8dde2');ell(c,1,-1,10,5.4,'#8a949c');line(c,[0,-1,2,-14],1.6,OL);dot(c,2,-15,2.2,'#ff4a3a');c.restore();}],
  crate:[crate('#4a6a8a','TOOLS')],barrel:[barrel('#7a868f'),barrel('#e0572a','#fff','FUEL'),barrel('#8a9a3a','#d8f04a','ACID')],lamp:lamp('#4a545c','#ff8a4a','box'),
  bush:[c=>{shd(c,10);for(let i=0;i<6;i++)tube(c,[0,0,-9+i*3.6,-8-i%2*5,-13+i*5,-14-i%3*4],2,i%2?'#d8ccc0':'#c84a5a',.8);}],
  bones:[c=>{box(c,-12,-5,24,7,2,'#e8882a',1.6);line(c,[-8,-5,-8,2],2,'#14181c');line(c,[0,-5,0,2],2,'#14181c');line(c,[8,-5,8,2],2,'#14181c');}],rubble:[c=>{plate(c,[-14,2,-8,-8,2,-4,4,3],'#8a949c');plate(c,[2,3,8,-9,15,-1,13,4],'#6a747c');line(c,[-4,-3,3,-10],1.4,'#ff5a4a');}]},
 { // the Furnace Moon
  big:[c=>{shd(c,24);plate(c,[-22,2,-15,-66,13,-66,22,2],'#7a4a3a',2);for(let i=0;i<7;i++)line(c,[-20+i*.9,-6-i*9,20-i*.9,-6-i*9],1.2,'#4a2a20');box(c,-18,-73,34,9,2,'#5a5a64',1.8);glow(c,-1,-78,14,'#ff9a50',.6);c.fillStyle='#ffb040';rr(c,-7,-15,14,15,3);c.fill();glow(c,0,-8,13,'#ff9a30',.7);},
   c=>{shd(c,30);for(const [x,y,r,q] of [[-14,-16,17,0],[15,-13,14,.3],[2,-36,13,.1]]){c.save();c.translate(x,y);c.rotate(q);for(let i=0;i<9;i++){c.rotate(TAU/9);box(c,-3,-r-4,6,7,1,'#7a7a86',1.4);}ball(c,0,0,r,r,'#8a8a96');dot(c,0,0,r*.36,'#2a2428');c.restore();}}],
  mid:[c=>{shd(c,18);for(const [x,y,r] of [[-10,-5,8],[8,-5,9],[-1,-13,9],[2,-3,7]])ball(c,x,y,r,r*.8,'#3a3238');glow(c,0,-8,8,'#ff7a2a',.5);},c=>{shd(c,15);plate(c,[-10,0,-5,-9,-5,-14,-17,-17,-12,-22,14,-22,17,-19,7,-14,7,-9,11,0],'#6a6a76',2);}],
  crate:[crate('#6a4632','COAL','#ffb060')],barrel:[barrel('#5a4a46'),barrel('#c8321e','#ffb030','HOT'),barrel('#7a5a2a','#ff8a2a','SLAG')],lamp:lamp('#4a4048','#ff9a30','brazier'),
  bush:[c=>{for(let i=0;i<4;i++){glow(c,-9+i*6,-5-i%2*4,8,'#ff8a2a',.7);}ball(c,0,0,9,4,'#2a2024');}],
  bones:[c=>{line(c,[-12,2,10,-6],5,OL);line(c,[-12,2,10,-6],3,'#8a6a4a');box(c,7,-12,8,11,1.4,'#7a7a86',1.6);}],rubble:[c=>{for(const [x,y,r] of [[-9,-2,6],[4,-4,7],[12,1,4]]){ball(c,x,y,r,r*.7,'#3a3036');}glow(c,2,-3,6,'#ff6a20',.6);}]},
 { // the Glass Cathedral
  big:[c=>{shd(c,20);box(c,-18,-7,36,8,1.4,'#c8c4dc',2);plate(c,[-13,-7,-12,-58,-5,-66,-2,-58,5,-70,11,-60,13,-7],'#b0aacc',2);for(const x of [-7,0,7])line(c,[x,-56,x,-9],1.4,'#7a7498');line(c,[-12,-30,12,-34],2.4,'#e8c860');},
   c=>{shd(c,24);for(const [x,h,w,q] of [[-13,40,8,'#5ad8e8'],[13,46,9,'#ff7ad0'],[0,66,11,'#a88af0']]){const g=c.createLinearGradient(x-w,-h,x+w,0);g.addColorStop(0,sh(q,.6));g.addColorStop(.5,q);g.addColorStop(1,sh(q,-.5));poly(c,[x-w*.5,-h+9,x+w*.2,-h,x+w,-h+12,x+w*.7,1,x-w*.8,1],null,null);c.fillStyle=g;c.fill();c.lineWidth=1.8;c.strokeStyle=OL;c.stroke();line(c,[x+w*.2,-h,x,1],1.1,'rgba(255,255,255,.65)');}glow(c,0,-30,24,'#c8a0ff',.3);}],
  mid:[c=>{shd(c,22);box(c,-22,-11,44,6,1.6,'#8a5a34',2);box(c,-22,-24,44,6,1.6,'#a06a3e',2);for(const x of [-19,15])box(c,x,-24,4.4,25,1,'#6a4424',1.6);},c=>{shd(c,11);line(c,[0,0,0,-20],3.6,OL);line(c,[0,0,0,-20],2,'#e8c860');for(const x of [-9,0,9]){line(c,[0,-14,x,-20],2.4,'#e8c860');box(c,x-1.8,-29,3.6,9,.8,'#f8f0e0',1);glow(c,x,-31,6,'#ffd070',.9);}}],
  crate:[crate('#7a4a8a','HYMNS','#ffe07a')],barrel:[barrel('#8a7aa8'),barrel('#d84a9a','#ffe07a','INCENSE'),barrel('#3a98a8','#b0ffff','ICHOR')],lamp:lamp('#c8a848','#8af0ff','crystal'),
  bush:[c=>{for(let i=0;i<5;i++){const x=-10+i*5;poly(c,[x-2.4,0,x,-9-i%2*7,x+2.6,0],i%2?'#ff9ae0':'#7ae8f4',OL);}}],
  bones:[c=>{c.save();c.rotate(-.2);box(c,-11,-4,22,7,1,'#5a3a6a',1.6);c.fillStyle='#f4ecd8';c.fillRect(-9,-5.4,18,3);c.restore();}],rubble:[c=>{for(const [x,y,q] of [[-9,0,'#5ad8e8'],[1,-3,'#ff7ad0'],[11,1,'#ffe07a']])poly(c,[x-5,y+2,x,y-6,x+5,y+1],q,OL);}]},
 { // Station 404
  big:[c=>{shd(c,44);box(c,-44,-42,88,8,1.4,'#8a94a0',2);box(c,-43,-36,86,36,1,'#a8b4c0',2);for(const x of [-43,-1,40])box(c,x-1,-42,5,43,.8,'#5a6470',1.4);box(c,-34,-30,15,19,1,'#f4f0dc',1.2);c.fillStyle='#c84a3a';c.font='bold 5px Arial';c.textAlign='center';c.fillText('HANG IN',-26.6,-22);c.fillText('THERE',-26.6,-16);box(c,9,-28,22,14,1,'#e8dcb8',1.2);for(let i=0;i<3;i++)line(c,[12,-24+i*4,27-i*3,-24+i*4],1,'#6a747c');},
   c=>{shd(c,18);box(c,-17,-62,34,63,2,'#2a3036',2);for(let i=0;i<7;i++){box(c,-14,-58+i*8,28,6,.8,'#3a4249',1);for(let k=0;k<4;k++)dot(c,-10+k*4,-55+i*8,1.1,(i*3+k)%4?'#5aff8a':'#ff5a4a');}}],
  mid:[c=>{shd(c,19);box(c,-18,-22,36,23,2,'#d8d4c4',2);box(c,-20,-28,40,7,2,'#b8b4a4',1.8);box(c,-10,-18,20,7,.8,'#3a4249',1.2);box(c,6,-27,10,3,.4,'#5aff8a',.6);c.fillStyle='#fff';c.fillRect(-9,-15,17,7);},c=>{shd(c,9);box(c,-8,-20,16,21,2,'#e4e8ec',2);const g=c.createLinearGradient(-8,0,8,0);g.addColorStop(0,'rgba(150,220,255,.95)');g.addColorStop(1,'rgba(60,140,210,.9)');rr(c,-7.4,-40,14.8,21,5);c.fillStyle=g;c.fill();c.lineWidth=1.8;c.strokeStyle=OL;c.stroke();dot(c,-3,-16,1.6,'#3a8ae0');dot(c,3,-16,1.6,'#e04a3a');}],
  crate:[crate('#b88a54','PAPER','#3a2a1a')],barrel:[barrel('#8a94a0'),barrel('#e0a02a','#14181c','')
   ,barrel('#5a3a2a','#e8d8c0','DECAF')],lamp:lamp('#c8ced4','#d8f4ff','box'),
  bush:[c=>{shd(c,9);box(c,-7,-8,14,9,1.6,'#c86a3a',1.6);for(let i=0;i<7;i++)tube(c,[0,-8,-9+i*3,-16-i%2*6],2.4,i%2?'#4a9a4a':'#357a3a',1);}],
  bones:[c=>{box(c,-10,-5,18,8,1.4,'#d8cfb8',1.4);for(let r=0;r<2;r++)for(let i=0;i<5;i++)c.fillStyle='#5a5648',c.fillRect(-8+i*3.2,-3.4+r*3,2.2,2);line(c,[8,-1,15,3],1.2,'#2a2f36');}],rubble:[c=>{for(let i=0;i<5;i++){c.save();c.translate(-10+i*5,-1-i%2*3);c.rotate(i*1.3);c.fillStyle=i%2?'#f0f0e8':'#d8dcd4';c.fillRect(-5,-6,10,12);c.strokeStyle='rgba(20,24,28,.5)';c.lineWidth=.8;c.strokeRect(-5,-6,10,12);c.restore();}}]},
 { // the Hive Mind
  big:[c=>{shd(c,34);for(const [x,y,rx,ry] of [[-16,-14,20,18],[15,-12,19,16],[0,-30,19,19]])ball(c,x,y,rx,ry,'#a85a86');c.lineWidth=1.8;c.strokeStyle='#5a2448';for(let i=0;i<7;i++){c.beginPath();c.moveTo(-26+i*8,-6);c.bezierCurveTo(-30+i*8,-18,-18+i*7,-20,-22+i*7,-34+abs(i-3)*4);c.stroke();}},
   c=>{shd(c,26);c.save();c.rotate(.24);box(c,-17,-60,34,60,12,'#8a949c',2);box(c,-10,-46,20,26,3,'#14181c',1.8);glow(c,0,-33,10,'#5affc0',.5);c.fillStyle='#f2c23a';c.fillRect(-16,-14,32,5);c.restore();for(let i=0;i<5;i++)tube(c,[-24+i*12,2,-20+i*10,-9,-16+i*8,-17-i%2*6],4,'#a85a86',1.6);}],
  mid:[c=>{shd(c,16);for(const [x,y,r] of [[-9,-8,9],[9,-7,8],[0,-17,9]]){ball(c,x,y,r,r*1.1,'#c8d86a');glow(c,x,y,r*.8,'#f4ff9a',.5);}},c=>{shd(c,13);for(let i=0;i<5;i++){const h=12+i*5;tube(c,[-10+i*5,0,-13+i*6,-h*.6,-8+i*5,-h-6],4.4,'#d8a0b8',1);}}],
  crate:[crate('#5a6a4a','AMMO')],barrel:[barrel('#7a5a7a'),barrel('#e0402c','#ffd23a','BOOM'),barrel('#4a9a6a','#d8f04a','GOO')],lamp:lamp('#8a4a70','#7affc0','bulb'),
  bush:[c=>{for(let i=0;i<7;i++)tube(c,[-10+i*3.4,0,-12+i*4,-9-i%3*5],2.4,i%2?'#e89ab8':'#a85a86',1);}],
  bones:[c=>{line(c,[-13,-2,9,3],3.4,OL);line(c,[-13,-2,9,3],2,'#e4d8bc');ball(c,10,-3,7,5.6,'#8a949c');}],rubble:[c=>{for(const [x,y,r] of [[-9,-2,6],[4,-3,7],[12,1,4]])ball(c,x,y,r,r*.7,'#8a4a74');}]}
];
function bakeProps(sec,HS){const out={},P=PROPS[sec];for(const key in P)out[key]=P[key].map((fn,v)=>{const pic=HS&&HS.picture(`s${sec+1}-${key}-${v+1}`,'space'),S=2,w=130*S,h=140*S;if(pic)return {img:pic,w:130,h:140,ax:65,ay:130};const cv=mk(w,h),c=cv.getContext('2d');c.translate(w/2,h-10*S);c.scale(S,S);fn(c);return {img:cv,w:w/S,h:h/S,ax:w/2/S,ay:(h-10*S)/S};});return out;}
// ---------- the dropship (landing spot of every sector, and the way out) ----------
function drawShip(c,sign,open=1){ell(c,150,176,140,16,'rgba(0,0,0,.4)');
 for(const x of [52,232]){line(c,[x+8,132,x+2,172],9,OL);line(c,[x+8,132,x+2,172],5,'#6a747c');box(c,x-14,168,32,8,2,'#3a4249',2);}
 plate(c,[8,60,70,40,72,108,18,112],'#5f6d58',2.4);plate(c,[292,60,230,40,228,108,282,112],'#5f6d58',2.4);for(const x of [8,254]){box(c,x,52,38,44,9,'#7a8a70',2.4);ell(c,x+19,98,15,6,'#2a1a14',OL);glow(c,x+19,100,13,'#ff9a4a',.6);for(let i=0;i<4;i++)line(c,[x+6,60+i*8,x+32,60+i*8],1.4,'#4a5644');}
 plate(c,[66,34,108,12,192,12,234,34,240,120,214,148,86,148,60,120],'#7f8f72',2.6);plate(c,[92,20,150,8,208,20,216,46,84,46],'#3a5a6a',2.4);line(c,[150,9,150,46],2.4,OL);line(c,[98,24,146,14],3,'rgba(220,250,255,.55)');line(c,[70,64,230,64],2,'#4a5644');line(c,[64,112,236,112],2,'#4a5644');
 for(let i=0;i<8;i++){c.fillStyle=i%2?'#14181c':'#f2c23a';c.fillRect(86+i*16,113,16,6);}
 c.fillStyle='#1a1f24';c.beginPath();c.moveTo(110,148);c.lineTo(112,82);c.lineTo(188,82);c.lineTo(190,148);c.closePath();c.fill();c.lineWidth=2.4;c.strokeStyle=OL;c.stroke();glow(c,150,104,34,'#ffb060',.45);if(open){plate(c,[110,146,190,146,204,182,96,182],'#8a949c',2.4);for(let i=0;i<4;i++)line(c,[107-i*3,152+i*8,193+i*3,152+i*8],2,'#5a656e');}
 dot(c,78,126,4,'#ff4a3a');dot(c,222,126,4,'#5aff8a');c.fillStyle='#f4f4e8';c.font='bold 13px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(sign||'',150,74);}
function bakeShip(sign,HS){const pic=HS&&HS.picture('ship','space');const S=1.5,cv=mk(300*S,190*S),c=cv.getContext('2d');if(pic)return {img:pic,w:300,h:190};c.scale(S,S);drawShip(c,sign);return {img:cv,w:300,h:190};}
// ---------- marine bodies: 112x128 frames (idle 4, walk 6, hurt 2, down 2), feet (56,124), collar y about 80, no head, no arms
// (the game adds the face, the arms and the gun). One look per class.
const LOOKS={rifleman:{a:'#5f7048',b:'#3f4a30',t:'#d8c890',pad:1},shield:{a:'#3f7a5a',b:'#28503c',t:'#f2b23a',pad:2,glow:'#6af0ff'},brawler:{a:'#6a7a3a',b:'#4a3a2a',t:'#c84a2a',pad:2,spike:1},nuker:{a:'#8a8f98',b:'#4a5058',t:'#f2c23a',pad:1,pack:'#d8402c'},
 newguy:{a:'#c8382e',b:'#1c2026',t:'#f4e4b0',pad:0},monk:{a:'#c8a878',b:'#7a5a3a',t:'#5ad8ff',pad:0,robe:1},scientist:{a:'#e87a2a',b:'#8a4a1c',t:'#2a2f36',pad:1,glow:'#ffd060'},freelancer:{a:'#7a5ac8',b:'#3a2a6a',t:'#ff7ad0',pad:2,glow:'#5affc0'}};
const FR={w:112,h:128,rows:{idle:4,walk:6,hurt:2,down:2}},neckOf=(row,f)=>row==='walk'?[56,79+abs(sin(f/6*TAU))*-2]:row==='idle'?[56,81+sin(f/4*TAU)]:row==='hurt'?[54,80]:[56,90];
function marine(c,o,row,f){c.save();c.translate(56,124);let lean=0,by=0,ph=0,walk=row==='walk';if(walk){ph=f/6*TAU;by=-abs(sin(ph))*2;lean=.05;}else if(row==='idle')by=sin(f/4*TAU)*.8;else if(row==='hurt'){lean=-.14;by=1;}else by=9;
 const dn=row==='down';ell(c,0,0,24,6,'rgba(0,0,0,0)');
 for(const k of [1,0]){const a=ph+(k?PI:0),x0=k?-6:6,fx=x0+(walk?cos(a)*10:k?-3:3)+(dn?(k?-6:8):0),u=walk?Math.max(0,sin(a))*6:0,col=k?sh(o.b,-.3):o.b;tube(c,[x0*.8,-19+by,(x0+fx)/2+(walk?sin(a)*3+2:dn?5:1),-10-u*.5+(dn?2:0),fx,-4-u],8,col);box(c,(x0+fx)/2-3,-13-u*.5,8,6,2,k?sh(o.a,-.3):o.a,1.4);box(c,fx-6,-6-u,14,7,2.4,k?'#1a1d22':'#2a2f36',1.6);}
 c.translate(0,by);c.rotate(lean);if(o.pack!==undefined){box(c,-23,-42,12,22,3,o.pack,1.8);dot(c,-17,-37,2.4,'#ffe07a');}else box(c,-20,-40,9,18,3,sh(o.b,-.1),1.6);
 if(o.robe){plate(c,[-14,-42,14,-42,18,-8,8,-4,0,-7,-9,-4,-18,-8],o.a,2);plate(c,[-12,-42,2,-42,-2,-20,-8,-8],sh(o.a,-.2),1.2);box(c,-15,-22,30,5,1.4,o.b,1.6);}
 else{plate(c,[-14,-42,14,-42,16,-30,12,-16,-12,-16,-16,-30],o.a,2);plate(c,[-11,-40,11,-40,12,-30,0,-26,-12,-30],sh(o.a,.16),1.4);line(c,[0,-39,0,-27],1.3,sh(o.a,-.4));for(let i=0;i<2;i++)line(c,[-8,-23+i*3.4,8,-23+i*3.4],1.2,sh(o.a,-.4));box(c,-13,-19,26,5,1.4,o.b,1.5);box(c,-3,-19.6,6,6,1,o.t,1.2);for(const x of [-11,7])box(c,x,-17,5,6,1,sh(o.b,.12),1.2);}
 if(o.pad)for(const x of [-15,15]){ball(c,x,-39,o.pad>1?8:6.4,o.pad>1?7:5.4,o.a,0,1.8);line(c,[x-4,-39,x+4,-39],1.6,o.t);if(o.spike)poly(c,[x-3,-44,x,-53,x+3,-44],'#e4d8bc',OL);}
 if(o.glow){glow(c,0,-33,5,o.glow,.95);}else if(!o.robe){line(c,[-8,-35,-3,-35],2,o.t);}
 box(c,-8,-46,16,5,2.4,o.b,1.6);c.restore();}
function bakeMarine(id,HS){const o=LOOKS[id]||LOOKS.rifleman,S=1.5,cols=6,pic=HS&&HS.sheet('marine-'+id,'space');if(pic)return {img:pic.img,def:pic.def,k:pic.k,pic:1};
 const cv=mk(cols*FR.w*S,4*FR.h*S),c=cv.getContext('2d');c.scale(S,S);Object.entries(FR.rows).forEach(([row,n],r)=>{for(let f=0;f<n;f++){c.save();c.translate(f*FR.w,r*FR.h);marine(c,o,row,f);c.restore();}});
 return {img:cv,S};}
// ---------- icons (64-unit box, guns point right; they are also the guns in the marines' hands) ----------
const metal='#8a96a2',dark='#3a424a';
const ICONS={
 rifle(c){box(c,-26,-6,34,12,3,'#59684a',2);box(c,8,-3,20,5,1,dark,1.8);box(c,-14,6,8,14,2,dark,2);box(c,2,5,9,11,2,'#6a7a58',2);box(c,-8,-13,20,7,2,dark,1.8);c.fillStyle='#ff3a2a';c.font='bold 8px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('60',2,-9.6);},
 smart(c){box(c,-24,-8,30,16,4,metal,2);box(c,6,-6,24,4,1,dark,1.6);box(c,6,1,24,4,1,dark,1.6);box(c,-20,8,16,14,3,'#c8a02a',2);line(c,[-12,-8,-4,-20,8,-18],4,OL);line(c,[-12,-8,-4,-20,8,-18],2.2,metal);ball(c,10,-17,5,5,'#ff4a3a');},
 knocker(c){box(c,-4,-8,32,7,2,dark,2);box(c,-4,0,32,7,2,dark,2);box(c,-18,-9,15,17,3,metal,2);plate(c,[-16,2,-30,10,-28,20,-20,18,-8,8],'#8a5230',2);line(c,[-8,-5,-4,-5],2,'#ffd23a');},
 bigone(c){ball(c,2,0,18,17,'#5a6a7a');box(c,-28,-8,16,16,3,dark,2);box(c,16,-9,14,18,4,metal,2);glow(c,2,0,16,'#7aff5a',1);ell(c,30,0,3,7,'#c8ffb0',OL);box(c,-20,8,9,14,2,dark,2);},
 arc(c){box(c,-28,-4,18,9,3,dark,2);dot(c,-19,0,2.6,'#5ad8ff');plate(c,[-10,-3,20,-14,31,-4,20,2,-10,3],'#a8f0ff',1.8);line(c,[-8,0,26,-5],2,'#fff');glow(c,8,-4,17,'#5ad8ff',.35);},
 splinter(c){box(c,-24,-2,30,11,4,'#7a4a9a',2);for(let i=0;i<6;i++){poly(c,[-18+i*7,-2,-14+i*7,-18+i%2*4,-11+i*7,-2],i%2?'#ff7ad0':'#ffb0e8',OL);}box(c,-20,8,8,12,2,dark,2);box(c,6,1,18,5,2,dark,1.8);},
 disc(c){c.save();c.rotate(-.3);ball(c,0,0,25,25,'#3a424a');ell(c,0,0,20,20,'#5ad8ff',OL);ell(c,0,0,14,14,'#1a2f3a',OL);for(let i=0;i<6;i++){c.rotate(TAU/6);poly(c,[-4,-22,0,-31,4,-22],'#c8f4ff',OL);}dot(c,0,0,5,'#fff');c.restore();},
 laser(c){box(c,-26,-8,30,15,3,'#e0a02a',2);for(let i=0;i<3;i++)poly(c,[-22+i*9,7,-17+i*9,-8,-13+i*9,-8,-18+i*9,7],'#14181c');box(c,4,-5,12,9,2,metal,2);line(c,[16,-.5,31,-.5],5,'#ff5a4a');line(c,[16,-.5,31,-.5],2,'#fff');box(c,-18,7,8,12,2,dark,2);},
 flame(c){box(c,-28,-14,12,28,5,'#c8402c',2);box(c,-14,-5,24,9,3,dark,2);box(c,-8,4,7,12,2,dark,2);for(const [x,y,r,q] of [[16,-1,9,'#ffd060'],[23,-4,8,'#ff9a30'],[25,4,7,'#ff6a20']])glow(c,x,y,r*1.4,q,.95);},
 sentry(c){for(const s of [-1,0,1]){line(c,[0,6,s*17,26],5,OL);line(c,[0,6,s*17,26],3,metal);}box(c,-15,-14,24,20,4,'#6a7a58',2);box(c,9,-11,19,5,1,dark,1.8);box(c,9,-3,19,5,1,dark,1.8);dot(c,-3,-5,4,'#ff3a2a');box(c,-8,-22,14,8,2,dark,1.8);},
 junk(c){box(c,-28,-9,32,18,5,'#e07a2a',2);box(c,-22,9,9,12,2,dark,2);plate(c,[4,-8,20,-18,24,-10,14,-2],metal,2);plate(c,[4,8,20,18,24,10,14,2],metal,2);glow(c,20,0,12,'#ffb040',.9);dot(c,-10,0,5,'#ffd23a');},
 nuke(c){c.save();c.rotate(.5);plate(c,[-9,16,-16,26,-6,22,6,22,16,26,9,16],'#c8402c',2);box(c,-10,-14,20,32,8,'#d8dce0',2);plate(c,[-10,-10,-7,-22,0,-28,7,-22,10,-10],'#c8402c',2);ell(c,0,4,7.6,7.6,'#ffd23a',OL);for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,4);c.arc(0,4,6.4,i*TAU/3-.5,i*TAU/3+.5);c.closePath();c.fillStyle='#14181c';c.fill();}c.restore();},
 strike(c){const g=c.createLinearGradient(-9,0,9,0);g.addColorStop(0,'rgba(90,200,255,0)');g.addColorStop(.5,'#eaffff');g.addColorStop(1,'rgba(90,200,255,0)');c.fillStyle=g;c.fillRect(-11,-30,22,46);ell(c,0,17,22,8,'#5ad0ff',OL);ell(c,0,17,12,4,'#fff');box(c,-9,-32,18,9,2,metal,2);box(c,-27,-31,15,6,1,'#3a6aa0',1.6);box(c,12,-31,15,6,1,'#3a6aa0',1.6);},
 drones(c){ball(c,0,-2,16,14,'#e8ecf0');ell(c,3,-3,8,8,'#14181c',OL);glow(c,4,-3,8,'#5ad8ff',1);for(const s of [-1,1]){line(c,[s*12,-12,s*21,-20],4,OL);line(c,[s*12,-12,s*21,-20],2,metal);ell(c,s*21,-21,10,3,'rgba(200,220,240,.8)',OL);}line(c,[-7,11,-10,19],3,OL);line(c,[7,11,10,19],3,OL);},
 field(c){for(const r of [28,21,14]){c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=r===21?'#b8f4ff':'#4ab0ff';c.lineWidth=2.4;c.stroke();}glow(c,0,0,14,'#7ae0ff',1);for(let i=0;i<5;i++){const a=i*TAU/5;line(c,[cos(a)*8,sin(a)*8,cos(a+.4)*15,sin(a+.4)*15,cos(a)*20,sin(a)*20,cos(a+.3)*28,sin(a+.3)*28],2,'#eaffff');}},
 charge(c){box(c,-26,-10,34,20,9,'#c8702a',2);box(c,-10,-12,8,24,2,'#f0b040',2);ell(c,10,0,7,11,'#2a1a10',OL);glow(c,20,0,14,'#ffe060',1);dot(c,20,0,5,'#fff');line(c,[-20,-3,-14,-3],2,'#5affc0');},
 stim(c){c.save();c.rotate(-.7);box(c,-7,-14,14,30,3,'#e8f4f8',2);c.fillStyle='#5aff8a';c.fillRect(-5,-4,10,18);line(c,[0,-14,0,-28],2.4,OL);line(c,[0,-14,0,-28],1.2,'#c8d0d8');box(c,-10,16,20,5,2,metal,2);line(c,[0,20,0,27],4,OL);c.restore();},
 plate(c){plate(c,[0,-26,22,-18,20,6,0,26,-20,6,-22,-18],'#7a8aa0',2.4);plate(c,[0,-18,14,-12,12,4,0,17,-12,4,-14,-12],'#a8b8cc',1.8);line(c,[-7,-2,-1,5,9,-8],3.6,'#5aff8a');},
 battery(c){box(c,-13,-20,26,42,5,'#e87a2a',2.4);box(c,-6,-26,12,7,2,metal,2);poly(c,[2,-14,-8,4,-1,4,-3,17,8,-3,1,-3],'#ffe060',OL);},
 patch(c){c.save();c.rotate(-.5);box(c,-28,-10,56,20,9,'#e8b890',2.2);box(c,-10,-10,20,20,2,'#f8e4d0',1.4);c.fillStyle='#e03a3a';c.fillRect(-3,-7,6,14);c.fillRect(-7,-3,14,6);c.restore();},
 coolant(c){box(c,-10,-24,20,46,6,'#5ab8f0',2.2);line(c,[-10,-12,10,-12],2,OL);line(c,[-10,10,10,10],2,OL);for(let i=0;i<3;i++){c.save();c.translate(0,-1);c.rotate(i*PI/3);line(c,[-7,0,7,0],2,'#fff');c.restore();}glow(c,0,-1,14,'#c8f4ff',.4);},
 crystal(c){poly(c,[0,-28,13,-10,8,24,-8,24,-13,-10],'#c86af0',OL);poly(c,[0,-28,4,-8,0,24,-6,-8],'#f0c8ff');line(c,[-13,-10,-4,-7,4,-8,13,-10],1.4,'rgba(255,255,255,.8)');glow(c,0,-4,20,'#e09aff',.3);},
 driver(c){for(let i=0;i<4;i++)box(c,-24+i*11,-14,7,28,3,i%2?'#c8702a':metal,2);line(c,[-28,0,28,0],5,OL);line(c,[-28,0,24,0],3,'#5ad8ff');poly(c,[20,-7,31,0,20,7],'#c8f4ff',OL);},
 core(c){box(c,-9,-28,18,12,3,metal,2);box(c,-9,16,18,12,3,metal,2);const g=c.createLinearGradient(0,-16,0,16);g.addColorStop(0,'#5a8aff');g.addColorStop(.5,'#fff');g.addColorStop(1,'#5a8aff');rr(c,-7,-16,14,32,3);c.fillStyle=g;c.fill();c.lineWidth=2;c.strokeStyle=OL;c.stroke();glow(c,0,0,18,'#7aa8ff',.6);},
 tractor(c){plate(c,[-6,-20,6,-20,24,24,-24,24],'#5affc0',0);c.globalAlpha=.55;plate(c,[-6,-20,6,-20,24,24,-24,24],'#c8fff0',0);c.globalAlpha=1;box(c,-16,-29,32,10,4,metal,2);dot(c,0,-24,3,'#5affc0');ball(c,0,8,8,8,'#e8b040');},
 dice(c){for(const [x,y,q,n] of [[-9,5,-.3,5],[11,-7,.35,3]]){c.save();c.translate(x,y);c.rotate(q);box(c,-12,-12,24,24,5,'#e8463a',2.2);const P={5:[[-6,-6],[6,-6],[0,0],[-6,6],[6,6]],3:[[-6,-6],[0,0],[6,6]]}[n];for(const [a,b] of P)dot(c,a,b,2.4,'#fff');c.restore();}},
 intel(c){box(c,-22,-26,44,52,4,'#2a3a4a',2.4);c.fillStyle='#0c2a1c';c.fillRect(-18,-21,36,34);c.strokeStyle='#5aff8a';c.lineWidth=1.6;for(const r of [6,12]){c.beginPath();c.arc(0,-4,r,0,TAU);c.stroke();}line(c,[0,-4,11,-13],2,'#5aff8a');dot(c,7,2,2.4,'#ffe060');dot(c,-8,-9,2.4,'#ff5a4a');dot(c,0,19,3,'#c8d0d8');},
 wallet(c){box(c,-26,-14,52,34,5,'#7a5230',2.4);box(c,-26,-6,52,6,0,'#5a3a20',0);box(c,8,-4,18,14,4,'#a8763e',2);dot(c,16,3,3,'#ffd23a');box(c,-18,-24,30,12,2,'#5ad88a',1.8);},
 beacon(c){for(const r of [27,19,11]){c.beginPath();c.arc(0,-12,r,PI*1.15,PI*1.85);c.strokeStyle='#5affc0';c.lineWidth=3;c.stroke();}dot(c,0,-10,4,'#fff');plate(c,[-3,-8,3,-8,12,26,-12,26],metal,2);line(c,[-7,10,7,10],2,OL);},
 boots(c){for(const x of [-13,9]){box(c,x-6,-24,14,30,3,'#7a5ac8',2);plate(c,[x-6,4,x+8,4,x+17,14,x+17,18,x-6,18],'#5a3a9a',2);glow(c,x+3,25,9,'#5affff',.95);}},
 ration(c){box(c,-24,-14,48,30,4,'#8a7a4a',2.4);c.fillStyle='#14181c';c.font='bold 13px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('M.R.E.',0,-3);line(c,[-18,7,18,7],2,'#5a4e2a');c.fillStyle='#e03a3a';c.fillRect(-3,8,6,6);},
 over(c){plate(c,[0,-28,20,-4,9,-4,9,10,-9,10,-9,-4,-20,-4],'#ffd23a',2.2);box(c,-9,14,18,9,2,'#ff8a2a',2);}
};
const PASS={ration:'chicken'};
function bakeIcon(id,size,bg,accent,HS){if(!ICONS[id])return HD.bakeIcon(id,size,bg,accent,'dead');const cv=mk(size,size),c=cv.getContext('2d'),k=size/64;c.translate(size/2,size/2);c.scale(k,k);
 if(bg){rr(c,-30,-30,60,60,12);const g=c.createLinearGradient(0,-30,0,30);g.addColorStop(0,'#34404e');g.addColorStop(1,'#141a24');c.fillStyle=g;c.fill();c.lineWidth=3;c.strokeStyle=accent||'#d9b24a';c.stroke();c.scale(.76,.76);}else c.scale(.95,.95);
 const pic=HS&&HS.picture('icon-'+id,'space');if(pic)c.drawImage(pic,-32,-32,64,64);else ICONS[id](c);return cv;}
// what the Junk Cannon fires, and the head of a sentry turret (points right)
const JUNK=[c=>{ball(c,0,0,24,24,'#2a2f36');dot(c,0,0,12,'#8a949c');for(let i=0;i<5;i++)dot(c,cos(i*TAU/5)*7,sin(i*TAU/5)*7,2,'#2a2f36');},c=>{box(c,-15,-20,30,20,3,'#f0f0ea',2);ell(c,0,4,17,11,'#f8f8f4',OL);ell(c,0,3,11,6,'#9ad0e8',OL);box(c,-8,12,16,11,2,'#e4e4dc',2);},c=>{for(let i=0;i<8;i++){c.rotate(TAU/8);poly(c,[-5,-20,0,-29,5,-20],'#c8d0d8',OL);}ball(c,0,0,21,21,'#a8b2bc');dot(c,0,0,5,'#14181c');},
 c=>{box(c,-24,-16,48,32,3,'#3a2a20',2);box(c,-20,-3,40,12,1,'#f8f8f0',1.4);for(let i=0;i<7;i++)if(i%7!==2)box(c,-17+i*5.4,-3,3,7,.4,'#14181c',0);line(c,[-20,-10,20,-10],2,'#8a6a4a');},c=>{box(c,-20,-22,40,40,4,'#d8dce0',2);ell(c,0,0,14,14,'#3a4a56',OL);ell(c,-4,-4,5,4,'rgba(255,255,255,.5)');dot(c,-12,-17,2,'#ff4a3a');dot(c,-5,-17,2,'#5ad8ff');},c=>{box(c,-26,-7,52,14,3,'#7a8a9a',2);for(let i=0;i<4;i++)box(c,-22+i*12,-17,8,34,2,'#5a6a7a',1.6);dot(c,24,0,4,'#ffb040');}];
const small=(fn,size)=>{const cv=mk(size,size),c=cv.getContext('2d');c.translate(size/2,size/2);c.scale(size/64,size/64);fn(c);return cv;};
const junkIcons=()=>JUNK.map(f=>small(f,80));
const turretHead=()=>small(c=>{box(c,-17,-13,26,24,5,'#6a7a58',2.4);box(c,8,-10,22,6,1,'#3a424a',2);box(c,8,1,22,6,1,'#3a424a',2);dot(c,-4,-1,5,'#ff3a2a');dot(c,-5.4,-2.6,1.6,'#ffd0c8');box(c,-12,11,12,9,2,'#c8a02a',2);},80);
Object.assign(exports,{junkIcons,turretHead,GROUND,PROPS,LOOKS,ICONS,FR,neckOf,groundTile,bakeProps,bakeShip,drawShip,bakeMarine,marine,bakeIcon,noise});
