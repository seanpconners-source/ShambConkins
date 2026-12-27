// Karts, drivers and items for the 3D kart game: smooth toy shapes (Hole.it's rounded primitives) in kart units (1 unit = 10 cm; x forward,
// y up, z right). A driver wears an open-face helmet in the kart's colour with a number on the back; the face inside is the character's own
// picture, so you see it when the head turns round to look at you.
const HM=require('src/engines/holeIt/meshes.js'),{add,lathe,sphere,cyl,rbox,torus,extrude,geo,C:RGB}=HM;
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const W=RGB('#ffffff'),BK=RGB('#17181f'),DK=RGB('#2a2d38'),CH=RGB('#c4ccd8'),GOLD=RGB('#ffd23f'),RED=RGB('#e8322b');
function toMesh(R,fn){const g=geo();fn(g);const n=g.p.length/3,c=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let k=0;k<3;k++)c[i*4+k]=clamp(Math.round(g.c[i*3+k]*255),0,255);c[i*4+3]=255;}return R.mesh({pos:new Float32Array(g.p),nrm:new Float32Array(g.n),col:c});}
// a straight round bar between two points
function bar(g,a,b,r,c,seg=9){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),yaw=Math.atan2(d[0],d[2]),pitch=Math.acos(clamp(d[1]/l,-1,1));add(g,cyl(r,l,seg),{at:a,r:[pitch,yaw,0]},c);}
const HEAD=[-1.9,19.6,0],HR=6.7,OPEN=.98;// where the head sits, how big the helmet is, how wide its window opens (radians from straight ahead)
function kartMeshes(R){
 const M={},t=(k,f)=>{M[k]=toMesh(R,f);};
 // everything painted in the kart's colour
 t('paint',g=>{add(g,rbox(19,2.6,11,1),{at:[-1,2.6,0]},W);
  add(g,sphere(20,12),{at:[8.4,5.2,0],s:[7,3.3,5.6]},W);add(g,rbox(5,1.2,15,.6),{at:[11.6,2.4,0]},W);
  for(const s of [-1,1]){add(g,sphere(18,10),{at:[-.6,5.4,s*7.2],s:[7.6,2.9,2.7]},W);add(g,rbox(2.2,3.4,1.1,.5),{at:[-12.8,9.4,s*6.2]},W);}
  add(g,rbox(3.6,1.1,14,.5),{at:[-12.8,12.4,0],r:[0,0,-.16]},W);
  add(g,rbox(3.2,8.6,9.4,1.5),{at:[-6.9,5.2,0],r:[0,0,.12]},W);});
 t('trim',g=>{add(g,rbox(21,1.4,8.4,.6),{at:[-1,1.6,0]},DK);// floor
  add(g,sphere(14,9),{at:[-2.2,6,0],s:[5.4,2.4,4.2]},BK);// the seat
  for(const s of [-1,1]){add(g,rbox(8.4,.9,.5,.2),{at:[-.4,7.2,s*9.2]},CH);
   bar(g,[-8.6,6.2,s*3.1],[-14.6,8.6,s*3.6],1.15,CH,12);add(g,cyl(1.55,1.5,14),{at:[-14.4,8.5,s*3.6],r:[0,0,1.19]},DK);
   bar(g,[8.4,3.6,s*2],[8.4,3.6,s*7.4],.6,DK);bar(g,[-8.2,4.2,s*2],[-8.2,4.2,s*7.6],.75,DK);
   add(g,sphere(10,8),{at:[13.6,4.8,s*4.6],s:[1.1,1.25,1.5]},RGB('#fff6c8'));add(g,sphere(9,7),{at:[-13.6,5.4,s*5.4],s:[.6,1,1.6]},RGB('#ff3a3a'));}
  add(g,rbox(5.4,4.6,7,1),{at:[-10,3.8,0]},DK);for(let i=0;i<4;i++)add(g,rbox(5.8,.5,7.4,.2),{at:[-10,4.6+i*1.05,0]},CH);// engine
  add(g,cyl(2.2,1.6,14),{at:[-10,8.4,0]},CH);add(g,cyl(1.5,1.4,14),{at:[-10,9.7,0]},RED);
  bar(g,[7.4,6.6,0],[3.8,10.2,0],.5,DK);// steering column
  add(g,cyl(2.7,.5,20),{at:[10.9,8,0],r:[0,0,-.62]},W);});
 t('wheel',g=>{add(g,torus(.74,.3,20,8),{r:[PI/2,0,0]},BK);// unit radius, axis z
  add(g,cyl(.62,.5,20),{at:[0,0,-.25],r:[PI/2,0,0]},RGB('#e8edf5'));add(g,cyl(.5,.54,20),{at:[0,0,-.27],r:[PI/2,0,0]},DK);
  for(let i=0;i<5;i++){const a=i/5*TAU;add(g,rbox(.5,.13,.58,.04),{at:[Math.cos(a)*.27,Math.sin(a)*.27-.065,0],r:[0,0,a]},CH);}add(g,cyl(.16,.62,12),{at:[0,0,-.31],r:[PI/2,0,0]},GOLD);
  for(let i=0;i<16;i++){const a=i/16*TAU;add(g,cyl(.09,.5,4),{at:[Math.cos(a)*1.0,Math.sin(a)*1.0,-.25],r:[PI/2,0,0]},DK);}});
 // far away and in the shadows a kart is drawn with far fewer triangles (mesh.lo)
 t('wheelLo',g=>{add(g,cyl(1.02,.56,14),{at:[0,0,-.28],r:[PI/2,0,0]},BK);add(g,cyl(.62,.6,10),{at:[0,0,-.3],r:[PI/2,0,0]},RGB('#e8edf5'));add(g,cyl(.44,.64,8),{at:[0,0,-.32],r:[PI/2,0,0]},DK);});M.wheel.lo=M.wheelLo;
 t('bodyLo',g=>{add(g,rbox(20,4.4,13,1.6),{at:[-1,2.2,0]},W);add(g,rbox(5,8,9,1),{at:[-6.4,5.2,0]},W);});M.paint.shade=M.bodyLo;
 t('steer',g=>{add(g,torus(2.5,.42,22,8),{r:[0,0,0]},BK);add(g,rbox(4.4,.4,.8,.2),{at:[0,-.2,0]},CH);add(g,cyl(.7,.6,12),{at:[0,-.2,0]},GOLD);});
 // the suit (painted) and what isn't painted on the driver
 t('body',g=>{add(g,lathe([[0,0],[3.4,0],[3.7,1.6],[3.5,4.4],[2.9,6.6],[1.6,7.6],[0,7.8]],18),{at:[-2.6,6.6,0],s:[.86,1,1.06]},W);});
 t('armsWheel',g=>{for(const s of [-1,1]){bar(g,[-2,12.4,s*3.3],[1.1,9.9,s*4.5],1.05,W,10);add(g,sphere(9,7),{at:[1.1,9.9,s*4.5],s:1.05},W);bar(g,[1.1,9.9,s*4.5],[4.2,10.9,s*2.5],.95,W,10);add(g,sphere(9,7),{at:[-2,12.4,s*3.3],s:1.25},W);}});
 t('handsWheel',g=>{for(const s of [-1,1])add(g,sphere(10,8),{at:[4.3,11,s*2.45],s:[1.35,1.25,1.35]},DK);});
 t('armsUp',g=>{for(const s of [-1,1]){bar(g,[-2,12.4,s*3.3],[-1.2,15.6,s*7.4],1.05,W,10);add(g,sphere(9,7),{at:[-1.2,15.6,s*7.4],s:1.05},W);bar(g,[-1.2,15.6,s*7.4],[-.6,21,s*8.6],.95,W,10);add(g,sphere(9,7),{at:[-2,12.4,s*3.3],s:1.25},W);}});
 t('handsUp',g=>{for(const s of [-1,1])add(g,sphere(10,8),{at:[-.5,22,s*8.7],s:1.5},DK);});
 t('neck',g=>{add(g,cyl(1.7,2.4,12),{at:[-2.4,13.4,0]},DK);add(g,torus(2.1,.6,16,7),{at:[-2.5,14,0]},CH);});
 // helmet: a ball with a window at the front; uv runs once round so the number sits at the back
 {const pos=[],nrm=[],uv=[],idx=[],A=44,B=26,at=(i,j)=>{const th=j/B*PI,ph=(i/A-.5)*TAU;return [-Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];};// the seam is at the front, u = .5 at the back
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const n=at(i,j);pos.push(n[0]*HR,n[1]*HR*1.02,n[2]*HR*.98);nrm.push(...n);uv.push(i/A,j/B);}
  const V=(i,j)=>j*(A+1)+i;for(let j=0;j<B;j++)for(let i=0;i<A;i++){const n=at(i+.5,j+.5);if(Math.acos(clamp(n[0]*Math.cos(.1)-n[1]*Math.sin(.1),-1,1))<OPEN)continue;idx.push(V(i,j),V(i+1,j),V(i+1,j+1),V(i,j),V(i+1,j+1),V(i,j+1));}
  M.helmet=R.mesh({pos:new Float32Array(pos),nrm:new Float32Array(nrm),uv:new Float32Array(uv),idx:new Uint16Array(idx)});}
 t('rim',g=>{add(g,torus(Math.sin(OPEN+.03)*HR,.5,34,8),{r:[0,0,-PI/2-.1],at:[Math.cos(OPEN)*HR*.98,-.5,0]},BK);add(g,sphere(16,10),{s:[HR*.9,HR*.92,HR*.88],at:[-.7,0,0]},RGB('#241a18'));
  // visor pushed up
  for(let i=-4;i<=4;i++){const a=i/4*.95;add(g,rbox(1,.5,1.8,.2),{at:[Math.cos(a)*HR*.62,HR*.86,Math.sin(a)*HR*.86],r:[0,-a,.55]},RGB('#3a4458'));}});
 // the face: a piece of ball just inside the window, looking forward
 {const pos=[],nrm=[],uv=[],idx=[],n=14,r=HR*.955,s=Math.sin(OPEN+.05);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=(i/n*2-1)*s,b=(j/n*2-1)*s,q=Math.sqrt(Math.max(.02,1-a*a-b*b));pos.push(q*r,b*r-.3,-a*r);nrm.push(q,b,-a);uv.push(i/n,1-j/n);}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;idx.push(a,a+1,a+n+2,a,a+n+2,a+n+1);}M.face=R.mesh({pos:new Float32Array(pos),nrm:new Float32Array(nrm),uv:new Float32Array(uv),idx:new Uint16Array(idx)});}
 // ---- extras on the kart
 t('glider',g=>{const n=12;for(let i=0;i<n;i++){const a=(i+.5)/n*PI,b0=i/n*PI;void b0;add(g,rbox(13,.7,7.2,.3),{at:[-2+Math.abs(Math.cos(a))*-2.4,30+Math.sin(a)*11,Math.cos(a)*25],r:[a-PI/2,0,.06]},i%2?W:RGB('#ff5a4a'));}for(const s of [-1,1])for(const x of [-6,5])bar(g,[x*.5,9,s*5],[x,34,s*19],.22,CH,6);});
 // the kart turned into a rocket
 t('bullet',g=>{const r=RGB('#ff4a3a'),w=RGB('#f4f6fc');add(g,lathe([[0,-18],[5.4,-18],[7.6,-15],[9.2,-6],[9.2,3],[7.6,11],[4.6,17],[1.2,21],[0,21.6]],26),{at:[0,10,0],r:[0,0,-PI/2]},(p)=>p[0]>9?r:p[0]>-4&&p[0]<-1.6?r:w);add(g,cyl(5.6,3,22,7),{at:[-21,10,0],r:[0,0,-PI/2]},CH);add(g,torus(3.5,.8,20,8),{at:[5,16.6,0],r:[0,0,-.42]},CH);add(g,sphere(14,9),{at:[5,16.3,0],s:[3,1.6,3]},RGB('#7ad8ff'));for(let i=0;i<4;i++){const a=PI/4+i*PI/2;add(g,extrude([[0,0],[-9,0],[-13,8],[-8,8]],1.2),{at:[-8,10+Math.cos(a)*7,Math.sin(a)*7],r:[a,0,0]},r);}});
 t('balloon',g=>{add(g,lathe([[0,-6],[.7,-5.8],[1.6,-4.6],[4.4,-1],[5.2,1.8],[4,4.6],[1.8,5.8],[0,6]],18),{},W);add(g,cyl(.9,1.1,8,.3),{at:[0,-7,0]},W);bar(g,[0,-7,0],[2,-19,0],.12,CH,5);});
 t('drone',g=>{add(g,sphere(18,10),{s:[8,4.4,8]},GOLD);add(g,cyl(6.8,1.4,20),{at:[0,-1,0]},BK);for(let i=0;i<4;i++){const a=PI/4+i*PI/2,x=Math.cos(a)*14,z=Math.sin(a)*14;bar(g,[0,.6,0],[x,2,z],.9,CH,8);add(g,cyl(1.6,2,12),{at:[x,1.6,z]},BK);add(g,cyl(6.4,.3,18),{at:[x,4,z]},RGB('#e8f0ff'));}add(g,sphere(12,8),{at:[7,-.5,0],s:[2,2.2,2.2]},RGB('#5ad0ff'));for(const z of [-7,7])bar(g,[0,-3,z*.6],[0,-22,z],.24,CH,6);});
 // ---- items
 // what you throw: a bouncing puck, a homing hornet and the crown chaser that goes for whoever leads
 t('green',g=>{const a=RGB('#38d85a'),b=RGB('#12602a');add(g,cyl(8,4.4,30),{at:[0,.4,0]},b);add(g,torus(8,1.15,30,9),{at:[0,2.6,0]},a);add(g,cyl(6,.7,26),{at:[0,4.6,0]},a);for(let i=0;i<3;i++){const q=i/3*TAU;bar(g,[0,5.6,0],[Math.cos(q)*5,5.6,Math.sin(q)*5],.8,W,7);}add(g,sphere(12,7),{at:[0,5.6,0],s:[1.8,1,1.8]},W);});
 t('red',g=>{const y=RGB('#ffb81c'),r=RGB('#e8322b');add(g,lathe([[0,-9],[1.4,-8],[4.4,-4],[5,0],[3.8,4.6],[0,7]],20),{at:[-1,7,0],r:[0,0,-PI/2]},(p)=>Math.floor((p[0]+20)/2.5)%2?r:BK);add(g,sphere(14,9),{at:[7.6,7.6,0],s:[3.4,3.2,3.2]},r);for(const s of [-1,1]){add(g,sphere(10,7),{at:[9.4,8.6,s*1.8],s:[1.5,1.8,1.2]},y);add(g,extrude([[0,0],[-3,6.5],[-8,8],[-7,3],[-2,0]],.35),{at:[1,11,s*1.6],r:[s*.95,0,0]},RGB('#d8f0ff'));bar(g,[8.6,10.4,s*1],[11.4,13.4,s*2.4],.3,BK,5);}add(g,cyl(1,4,9,.05),{at:[-9,7,0],r:[0,0,PI/2]},BK);});
 t('blue',g=>{const a=RGB('#3a6aff'),y=RGB('#ffd23f');add(g,lathe([[0,0],[3,.2],[9.6,2.6],[10.4,3.6],[9.6,4.6],[4.6,6],[0,6.2]],30),{},a);add(g,sphere(18,10),{at:[0,5.8,0],s:[4.6,4,4.6]},RGB('#9ae8ff'));for(let i=0;i<8;i++){const q=i/8*TAU;add(g,sphere(8,6),{at:[Math.cos(q)*8.4,4.7,Math.sin(q)*8.4],s:1},y);}add(g,cyl(3.4,1.4,18),{at:[0,9.4,0]},y);for(let i=0;i<5;i++){const q=i/5*TAU;add(g,cyl(1.1,3,8,.05),{at:[Math.cos(q)*2.7,10.6,Math.sin(q)*2.7]},y);}});
 t('banana',g=>{const y=RGB('#ffdc3a'),d=RGB('#7a5a1a');for(let i=0;i<4;i++){const a=i*PI/2+.5;for(let j=0;j<5;j++){const u=j/4,r=1.6+u*6.2,h=7.4*(1-u)*(1-u)+.7;add(g,sphere(9,7),{at:[Math.cos(a)*r,h,Math.sin(a)*r],s:[1.8-u*.7,1.4-u*.5,1.8-u*.7]},j===4?d:y);}}add(g,cyl(1.5,3.4,10,.7),{at:[0,7.2,0]},y);add(g,cyl(.75,1,8),{at:[0,10.4,0]},d);});
 t('bomb',g=>{add(g,sphere(24,15),{at:[0,7.4,0],s:7.2},(p)=>Math.abs(p[1]-7.4)<1.4?RGB('#ff4ad8'):RGB('#2c2350'));for(let i=0;i<6;i++){const q=i/6*TAU;add(g,sphere(8,5),{at:[Math.cos(q)*6.2,10.8,Math.sin(q)*6.2],s:[1,1,1]},RGB('#ffd23f'));}add(g,cyl(2.2,1.8,14),{at:[0,14,0]},CH);bar(g,[0,15.6,0],[1.8,18.8,0],.5,RGB('#e8d8b0'),6);});
 t('spark',g=>{add(g,sphere(10,7),{s:1.6},RGB('#fff2a0'));});
 t('coin',g=>{add(g,cyl(5,1.3,26),{at:[-.65,0,0],r:[0,0,-PI/2]},GOLD);add(g,cyl(3.7,1.7,22),{at:[-.85,0,0],r:[0,0,-PI/2]},RGB('#ffb81c'));for(const s of [-1,1])add(g,extrude(Array.from({length:10},(_,i)=>{const a=i/10*TAU,r=i%2?1.2:2.7;return [Math.sin(a)*r,Math.cos(a)*r];}),.4),{at:[s*.9,0,0],r:[PI/2,0,s*PI/2]},RGB('#fff3b0'));});
 t('boxEdge',g=>{const s=7,r=.75,c=W;for(const a of [-1,1])for(const b of [-1,1]){bar(g,[-s,a*s,b*s],[s,a*s,b*s],r,c,8);bar(g,[a*s,-s,b*s],[a*s,s,b*s],r,c,8);bar(g,[a*s,b*s,-s],[a*s,b*s,s],r,c,8);for(const d of [-1,1])add(g,sphere(8,6),{at:[a*s,b*s,d*s],s:r*1.25},c);}});
 {const s=6.9,P=[],N=[],U=[],I=[];for(const [n,a,b] of [[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]]){const o=P.length/3;for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){for(let k=0;k<3;k++)P.push((n[k]+a[k]*u+b[k]*v)*s);N.push(...n);U.push((u+1)/2,1-(v+1)/2);}I.push(o,o+1,o+2,o,o+2,o+3);}M.boxFace=R.mesh({pos:new Float32Array(P),nrm:new Float32Array(N),uv:new Float32Array(U),idx:new Uint16Array(I)});}
 t('puff',g=>{add(g,sphere(8,6),{},W);});
 return M;
}
// the helmet's picture: the kart's colour, a stripe over the top, a number (or a badge) on the back
function helmetArt(col,label,pic=null){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),dark=mixHex(col,'#000000',.45),lite=mixHex(col,'#ffffff',.5);
 if(pic){g.drawImage(pic,0,0,512,256);return c;}
 const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,lite);q.addColorStop(.22,col);q.addColorStop(.75,col);q.addColorStop(1,dark);g.fillStyle=q;g.fillRect(0,0,512,256);
 // stripes from the back over the top
 g.fillStyle='#fff';g.fillRect(228,0,56,72);g.fillStyle=dark;g.fillRect(240,0,32,72);g.fillStyle='#fff';g.fillRect(0,176,512,9);g.fillStyle=dark;g.fillRect(0,190,512,66);
 // flames of colour on the sides
 for(const s of [-1,1]){g.fillStyle='#fff';g.beginPath();g.moveTo(256+s*62,150);g.quadraticCurveTo(256+s*120,96,256+s*190,110);g.quadraticCurveTo(256+s*140,120,256+s*170,142);g.quadraticCurveTo(256+s*110,130,256+s*62,172);g.fill();}
 g.fillStyle='#fff';g.beginPath();g.ellipse(256,118,46,44,0,0,7);g.fill();g.lineWidth=5;g.strokeStyle=dark;g.stroke();g.fillStyle='#14151d';g.textAlign='center';g.textBaseline='middle';const big=label.length>1?48:66;g.font=`900 ${big}px "Arial Black",Impact,sans-serif`;g.fillText(label,256,121);
 return c;}
const hx=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16));};
function mixHex(a,b,t){const p=hx(a),q=hx(b);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('');}
Object.assign(exports,{kartMeshes,helmetArt,mixHex,toMesh,bar,HEAD,HR,HM,W,BK,DK,CH,GOLD,RED,RGB});
