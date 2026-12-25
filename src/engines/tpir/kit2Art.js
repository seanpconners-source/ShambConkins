// Drawn stand-ins for the next pricing games' props (slots + geometry in src/data/tpirKit2.js): every board, chip, shell, tile...
// in its picture's own pixels, the way GPT is asked to paint it. Used as the template references (tools/gameshow-templates.mjs calls
// drawRef) and by the games until the pictures come (prop(g,slot,x,y,w,h) = the picture if it's in, else this drawing, scaled).
const K=require("src/data/tpirKit2.js");
const TAU=Math.PI*2;
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);};
function grad(g,y0,y1,stops){const l=g.createLinearGradient(0,y0,0,y1);stops.forEach((c,i)=>l.addColorStop(i/(stops.length-1),c));return l;}
// a lit game-show frame: coloured body, chrome rim and a ring of bulbs
function frame(g,x,y,w,h,{body=['#c2361e','#7a1608'],rim='#f6d36a',bulbs=true,r}={}){r=r??Math.min(w,h)*.06;
 g.fillStyle=grad(g,y,y+h,body);rr(g,x,y,w,h,r);g.fill();g.lineWidth=Math.max(4,Math.min(w,h)*.02);g.strokeStyle=rim;rr(g,x,y,w,h,r);g.stroke();
 if(!bulbs)return;const s=Math.max(26,Math.min(w,h)*.07),pad=s*.5,b=Math.max(3,s*.18);
 for(let px=x+pad;px<=x+w-pad+1;px+=s)for(const py of [y+pad*.7,y+h-pad*.7])bulb(g,px,py,b);
 for(let py=y+pad+s;py<=y+h-pad-s+1;py+=s)for(const px of [x+pad*.7,x+w-pad*.7])bulb(g,px,py,b);}
function bulb(g,x,y,r){const l=g.createRadialGradient(x,y,0,x,y,r*2.2);l.addColorStop(0,'#fffbe0');l.addColorStop(.45,'#ffe27a');l.addColorStop(1,'rgba(255,200,60,0)');g.fillStyle=l;g.beginPath();g.arc(x,y,r*2.2,0,TAU);g.fill();}
// a dark window the game prints into
function win(g,[x,y,w,h],col='#0a0d14'){g.fillStyle=col;rr(g,x,y,w,h,Math.min(w,h)*.08);g.fill();g.strokeStyle='#e7e9ee';g.lineWidth=Math.max(3,Math.min(w,h)*.035);rr(g,x,y,w,h,Math.min(w,h)*.08);g.stroke();
 g.fillStyle='rgba(255,255,255,.06)';rr(g,x+w*.06,y+h*.06,w*.88,h*.3,Math.min(w,h)*.06);g.fill();}
// a gold tile with a cream face (blank)
function tile(g,[x,y,w,h]){g.fillStyle=grad(g,y,y+h,['#ffe39a','#c98c1c']);rr(g,x,y,w,h,w*.1);g.fill();g.fillStyle=grad(g,y,y+h,['#fffdf3','#efe5c8']);rr(g,x+w*.1,y+h*.08,w*.8,h*.84,w*.06);g.fill();}
function words(g,t,x,y,size,col='#fff',{w=800,font='"SC Bangers",Impact,sans-serif',stroke='#000'}={}){g.font=`${size}px ${font}`;g.textAlign='center';g.textBaseline='middle';
 const k=Math.min(1,(w)/Math.max(1,g.measureText(t).width));g.save();g.translate(x,y);g.scale(k,1);g.lineWidth=size*.12;g.strokeStyle=stroke;g.strokeText(t,0,0);g.fillStyle=col;g.fillText(t,0,0);g.restore();}
function shelf(g,x,y,w){g.fillStyle=grad(g,y,y+28,['#f1f3f6','#8b929e']);g.fillRect(x,y,w,28);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y+28,w,12);}
function disc(g,cx,cy,r,a,b,rim){const l=g.createRadialGradient(cx-r*.3,cy-r*.35,r*.1,cx,cy,r);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.beginPath();g.arc(cx,cy,r,0,TAU);g.fill();g.lineWidth=r*.09;g.strokeStyle=rim;g.beginPath();g.arc(cx,cy,r*.9,0,TAU);g.stroke();}
const DRAW={
 'hilo-board'(g){const G=K.HILO_GEOM;frame(g,10,10,G.w-20,G.h-20,{body:['#1d3fa8','#0c1f63']});
  for(const [k,r] of Object.entries(G.label)){frame(g,r[0],r[1],r[2],r[3],{body:k==='hi'?['#ff6a2a','#b02a00']:['#2ad0ff','#0070b0'],bulbs:false});words(g,k.toUpperCase(),r[0]+r[2]/2,r[1]+r[3]/2,r[3]*.5,'#fff',{w:r[2]*.85});}
  for(const set of [G.hi,G.lo]){const y=set[0].item[1]+set[0].item[3];shelf(g,set[0].item[0]-30,y-6,set[set.length-1].item[0]+set[0].item[2]-set[0].item[0]+60);for(const s of set){g.fillStyle='rgba(255,255,255,.06)';rr(g,...s.item,16);g.fill();win(g,s.price);}}},
 'hole-shelf'(g){const G=K.HOLE_GEOM;frame(g,10,10,G.w-20,G.h-20,{body:['#1b7a3a','#0b3d1c']});const s0=G.spots[0];shelf(g,40,s0.item[1]+s0.item[3]-6,G.w-80);
  G.spots.forEach(s=>{g.fillStyle='rgba(255,255,255,.07)';rr(g,...s.item,16);g.fill();win(g,s.price);});},
 'strikes-board'(g){const G=K.STRIKES_GEOM;frame(g,10,10,G.w-20,G.h-20,{body:['#24242c','#0b0b10']});win(g,G.name,'#1a1f2e');G.windows.forEach(r=>win(g,r));
  G.strikes.forEach(([x,y,r])=>{disc(g,x,y,r,'#5a1a1a','#2a0606','#9aa0aa');g.strokeStyle='#7a2a2a';g.lineWidth=r*.18;g.beginPath();g.moveTo(x-r*.45,y-r*.45);g.lineTo(x+r*.45,y+r*.45);g.moveTo(x+r*.45,y-r*.45);g.lineTo(x-r*.45,y+r*.45);g.stroke();});},
 'strikes-chip'(g){const [x,y,r]=K.CHIP_GEOM.disc;disc(g,x,y,r,'#ffffff','#c9cdd6','#2a5ad8');},
 'strikes-strike'(g){const [x,y,r]=K.CHIP_GEOM.disc;disc(g,x,y,r,'#ff5a4a','#a5120a','#ffffff');g.strokeStyle='#fff';g.lineWidth=r*.2;g.lineCap='round';g.beginPath();g.moveTo(x-r*.45,y-r*.45);g.lineTo(x+r*.45,y+r*.45);g.moveTo(x+r*.45,y-r*.45);g.lineTo(x-r*.45,y+r*.45);g.stroke();},
 'strikes-bag'(g){const W=700,H=800,[mx,my,mw,mh]=K.BAG_GEOM.mouth;g.fillStyle=grad(g,my,H,['#7a1830','#3a0614']);g.beginPath();g.moveTo(mx,my+mh*.5);g.bezierCurveTo(40,300,20,700,W*.5,H-20);g.bezierCurveTo(W-20,700,W-40,300,mx+mw,my+mh*.5);g.closePath();g.fill();
  g.fillStyle='#14040a';g.beginPath();g.ellipse(mx+mw/2,my+mh/2,mw/2,mh/2,0,0,TAU);g.fill();g.strokeStyle='#f6d36a';g.lineWidth=14;g.beginPath();g.ellipse(mx+mw/2,my+mh/2,mw/2,mh/2,0,0,TAU);g.stroke();},
 'shell-table'(g){const G=K.SHELL_GEOM;g.fillStyle=grad(g,500,880,['#d94a1a','#7a1a06']);rr(g,60,520,G.w-120,340,30);g.fill();g.fillStyle=grad(g,420,560,['#4ad0ff','#1060a8']);rr(g,30,440,G.w-60,130,40);g.fill();
  g.strokeStyle='#f6d36a';g.lineWidth=10;rr(g,30,440,G.w-60,130,40);g.stroke();G.spots.forEach(s=>{g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.ellipse(s.base[0],s.base[1]-50,170,34,0,0,TAU);g.fill();});},
 'shell-shell'(g){const [bx,by]=K.SHELL_ONE.base;g.fillStyle=grad(g,60,by,['#fff6d8','#e3b04a']);g.beginPath();g.moveTo(bx-250,by);g.bezierCurveTo(bx-260,120,bx+260,120,bx+250,by);g.closePath();g.fill();
  g.strokeStyle='rgba(150,90,20,.5)';g.lineWidth=8;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(bx+i*20,140);g.quadraticCurveTo(bx+i*55,300,bx+i*70,by);g.stroke();}g.fillStyle='#c98c1c';rr(g,bx-260,by-16,520,32,16);g.fill();},
 'shell-ball'(g){disc(g,100,100,88,'#ffffff','#d0d4dc','#e0314a');},
 'shell-chip'(g){disc(g,130,130,115,'#ffe27a','#c98c1c','#fff7c2');words(g,'★',130,134,120,'#fff7c2',{stroke:'#8a5a0a'});},
 'squeeze-board'(g){const G=K.SQUEEZE_GEOM;frame(g,320,10,G.w-640,G.h-20,{body:['#7a2ad8','#3a0a78']});win(g,G.name,'#1a0f2e');G.tiles.forEach(r=>{g.fillStyle='rgba(0,0,0,.4)';rr(g,...r,20);g.fill();});
  for(const s of [-1,1]){const cx=s<0?170:G.w-170;g.fillStyle=grad(g,250,700,['#ffd2a8','#d98a5a']);g.beginPath();g.ellipse(cx,470,150,210,0,0,TAU);g.fill();g.fillStyle='#ffd2a8';for(let i=0;i<4;i++){rr(g,cx+s*90,330+i*70,s*120,56,28);g.fill();}}},
 'squeeze-tile'(g){tile(g,[10,10,280,360]);},
 'lucky-board'(g){const G=K.LUCKY_GEOM;frame(g,10,10,G.w-20,G.h-20,{body:['#0f8a4a','#05401f']});win(g,G.name,'#0a2414');G.windows.forEach(r=>win(g,r));},
 'lucky-bill'(g){g.fillStyle=grad(g,0,340,['#dfe9d2','#b9cfa6']);rr(g,6,6,788,328,14);g.fill();g.strokeStyle='#3e6a3a';g.lineWidth=10;rr(g,26,26,748,288,10);g.stroke();
  for(const x of [90,710])words(g,'1',x,90,90,'#3e6a3a',{stroke:'#dfe9d2'});g.fillStyle='#c9dcc0';g.beginPath();g.ellipse(400,170,110,120,0,0,TAU);g.fill();g.strokeStyle='#3e6a3a';g.lineWidth=6;g.stroke();words(g,'PLAY MONEY',400,290,40,'#3e6a3a',{w:420,stroke:'#dfe9d2'});},
 'grocery-counter'(g){const G=K.GROCERY_GEOM,[x,y,w,h]=G.belt;g.fillStyle=grad(g,y+h,G.h-20,['#d8dce4','#7d8494']);rr(g,60,y+h-10,G.w-120,G.h-y-h-10,24);g.fill();
  g.fillStyle='#1c1e24';rr(g,x,y,w,h,20);g.fill();g.strokeStyle='#3a3e48';g.lineWidth=4;for(let i=x+40;i<x+w;i+=60){g.beginPath();g.moveTo(i,y+10);g.lineTo(i,y+h-10);g.stroke();}g.fillStyle='#e04a3a';g.fillRect(60,y+h-10,G.w-120,26);},
 'grocery-register'(g){const G=K.REGISTER_GEOM;g.fillStyle=grad(g,240,780,['#c9cdd6','#6e7480']);rr(g,60,260,580,520,40);g.fill();g.fillStyle=grad(g,40,260,['#9aa0aa','#5a606c']);rr(g,140,40,420,240,24);g.fill();win(g,G.display,'#071a0c');
  for(let r=0;r<4;r++)for(let c=0;c<5;c++){g.fillStyle=['#fff','#ffe27a','#ff8a7a'][(r+c)%3];g.beginPath();g.arc(160+c*95,360+r*90,32,0,TAU);g.fill();}},
 'path-floor'(g){const G=K.PATH_GEOM,[a,b,c,d]=G.corners,n=G.n,lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],at=(u,v)=>lerp(lerp(a,b,u),lerp(d,c,u),v);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=[at(i/n,j/n),at((i+1)/n,j/n),at((i+1)/n,(j+1)/n),at(i/n,(j+1)/n)],m=.06;const q=p.map(pt=>{const cx=(p[0][0]+p[2][0])/2,cy=(p[0][1]+p[2][1])/2;return [pt[0]+(cx-pt[0])*m,pt[1]+(cy-pt[1])*m];});
   g.fillStyle=(i+j)%2?'#2a4ad8':'#1a2a8a';g.beginPath();g.moveTo(...q[0]);q.slice(1).forEach(pt=>g.lineTo(...pt));g.closePath();g.fill();g.strokeStyle='#bfe4ff';g.lineWidth=4;g.stroke();}},
 'path-board'(g){const G=K.PATH_BOARD;frame(g,10,10,G.w-20,G.h-20,{body:['#2a4ad8','#0c1a6a']});win(g,G.name,'#0a1030');G.windows.forEach(r=>win(g,r));},
 'ten-board'(g){const G=K.TEN_GEOM;frame(g,10,60,G.w-20,G.h-70,{body:['#d82a6a','#6a0a2e']});win(g,G.chances,'#1a0610');G.panels.forEach(p=>{g.fillStyle='rgba(0,0,0,.28)';rr(g,...p.panel,24);g.fill();g.fillStyle='rgba(255,255,255,.07)';rr(g,...p.item,16);g.fill();p.windows.forEach(r=>win(g,r));p.digits.forEach(r=>tile(g,r));});},
 'bonkers-board'(g){const G=K.BONKERS_GEOM;frame(g,10,10,G.w-20,G.h-20,{body:['#ff9a1a','#b04a00']});G.windows.forEach(r=>win(g,r));for(const r of [...G.up,...G.down]){g.fillStyle='rgba(0,0,0,.25)';rr(g,...r,16);g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=4;g.setLineDash([16,10]);rr(g,...r,16);g.stroke();g.setLineDash([]);}},
 'bonkers-paddle'(g){g.fillStyle=grad(g,10,200,['#ff4a3a','#a01206']);rr(g,20,10,260,150,26);g.fill();g.fillStyle='#c9cdd6';g.fillRect(135,150,30,64);g.fillStyle='#fff';g.beginPath();g.moveTo(150,30);g.lineTo(220,110);g.lineTo(80,110);g.closePath();g.fill();},
 'bonkers-button'(g){disc(g,200,200,170,'#ff7a6a','#b0120a','#c9cdd6');},
 'switch-board'(g){const G=K.SWITCH_GEOM;frame(g,10,10,G.w-20,G.h-20,{body:['#14a8a0','#065450']});G.windows.forEach(r=>win(g,r));const [x,y,r]=G.arrow;disc(g,x,y,r,'#ffe27a','#c98c1c','#fff7c2');}};
// later sets bring their own drawings (kit3Art.js)
const MORE={},add=(draw,slots)=>{Object.assign(DRAW,draw);Object.assign(MORE,slots);};
function drawRef(g,W,H,slot){const f=DRAW[slot];if(f){g.save();f(g);g.restore();}}
// a prop picture (show:<slot>) if it's in, else the drawing, scaled into (x,y,w,h) of the screen
function prop(g,slot,x,y,w,h){const SS=require("src/data/showSprites.js"),img=SS.picture(slot),S=K.SLOTS[slot]||MORE[slot];if(img){g.drawImage(img,x,y,w,h);return;}
 if(!DRAW[slot]||!S)return;g.save();g.translate(x,y);g.scale(w/S.w,h/S.h);DRAW[slot](g);g.restore();}
Object.assign(exports,{add,drawRef,prop,frame,win,tile,words,disc,bulb});
