// The little people who stand in for pieces on the battle boards (Deadite Checkers, Kobayashi Maru Chess): full bodies posed with
// the Warriors' joint kit (engines/dd/body.js), oversized heads so faces read at piece size, and a few drawn from scratch
// (skeletons, Borg drones, a shapeshifter's goo). drawFigure(g, f) draws one:
//  f = {X,Y (feet on screen), k (px per body unit; a body is 100 tall), dir (1 right, -1 left), pose, look, id, mood, t, alpha,
//       flash, tint, weapon, crown, roll (whole-body turn, radians), shadow}
// and returns the head and hand spots (screen) for effects. Looks: LOOKS below.
const {P,blend,joints,drawBody,drawGangHead}=require("src/engines/dd/body.js");
const V=require("src/engines/vegasTable.js");
const HF=require("src/headFacts.js");

const hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const U=(shirt,extra={})=>({shirt,pants:'#15151b',skin:'#e0b08c',shoe:'#0c0c10',belt:shirt,...extra});
// who: 'face' = a character's or player's own head (f.id), else a drawn head style
const LOOKS={
 red:{o:U('#c02a2e'),head:'crew',badge:'#f2d24a'},gold:{o:U('#d8a02c'),head:'face',badge:'#f7f0cf'},blue:{o:U('#2f6fae'),head:'face',badge:'#f2d24a'},command:{o:U('#a52030'),head:'face',badge:'#f2d24a'},
 captain:{o:U('#c8932a',{belt:'#15151b',stripe:'#ffe7a0'}),head:'face',badge:'#fff'},
 klingon:{o:{shirt:'#3a3330',vest:'#5e5650',pants:'#26211f',skin:'#8c5c3c',shoe:'#1a1412',belt:'#8c8478',stripe:'#a8a098'},head:'face'},
 ds9:{o:{shirt:'#8a6a44',pants:'#6d5234',skin:'#d8b48c',shoe:'#3a2a1a',belt:'#4a361f'},head:'face',goo:true},ferengi:{o:{shirt:'#6b3f8c',vest:'#c9952b',pants:'#3c2450',skin:'#d79a68',shoe:'#2a1a34',belt:'#e8c84c'},head:'face'},
 borgqueen:{o:{shirt:'#6f7680',pants:'#6f7680',skin:'#e8c4a8',shoe:'#4a5058',belt:'#4a5058',stripe:'#a8b0ba'},head:'face'},qrobe:{o:{shirt:'#8c1420',vest:'#c22a34',pants:'#1a1014',skin:'#e8bc98',shoe:'#1a1014',belt:'#e8c84c',stripe:'#e8c84c'},head:'face'},
 drone:{o:{shirt:'#23272b',vest:'#33393f',pants:'#1a1d20',skin:'#a9b3ae',shoe:'#0e1012',belt:'#4a5258',glove:'#4a5258'},head:'drone',big:1.06},
 knight:{o:{shirt:'#7d858e',vest:'#a3262c',pants:'#4c535b',skin:'#e0b08c',shoe:'#3a2a1c',belt:'#5c3a1c',glove:'#5c636b'},head:'knight'},
 ash:{o:{shirt:'#3f6da0',pants:'#4a3b2c',skin:'#e0b08c',shoe:'#231a12',belt:'#5c3a1c',stripe:'#7a4a22',torn:1,glove:'#9aa0a8'},head:'face'},
 skeleton:{bones:true,head:'skull'},evil:{o:{shirt:'#39422f',vest:'#23291d',pants:'#2b2620',skin:'#9db08c',shoe:'#15120e',belt:'#7a6a34',torn:1,glove:'#9db08c'},head:'face',cape:'#5c1420',dead:true}};

// ---- drawn heads (cx,cy = middle of the face, w = its width)
function skull(g,cx,cy,w,{face=1,tilt=0,t=0,glow='#ff5a2a',helm=0,open=0}={}){g.save();g.translate(cx,cy);g.rotate(tilt);g.scale(face,1);const r=w*.5,bone='#e9e0c2',dk='#2a1d12';g.lineWidth=Math.max(1,w*.06);g.strokeStyle='#3a2c1a';
 g.fillStyle='#cfc39c';g.beginPath();g.roundRect(-r*.35,r*(.42+open*.35),r*1.15,r*.5,r*.18);g.fill();g.stroke();
 g.fillStyle=bone;g.beginPath();g.ellipse(-r*.05,-r*.22,r*1.02,r*.98,0,0,7);g.fill();g.stroke();g.fillRect(-r*.3,r*.35,r*1.08,r*.42);g.strokeRect(-r*.3,r*.35,r*1.08,r*.42);
 g.fillStyle=dk;for(const [x,s] of [[.42,.3],[-.28,.24]]){g.beginPath();g.ellipse(r*x,-r*.12,r*s,r*.3,0,0,7);g.fill();}g.beginPath();g.moveTo(r*.18,r*.18);g.lineTo(r*.02,r*.42);g.lineTo(r*.32,r*.42);g.fill();
 g.fillStyle=glow;g.shadowColor=glow;g.shadowBlur=w*.3;for(const x of [.44,-.26]){g.beginPath();g.arc(r*x,-r*.1,r*(.09+.03*Math.sin(t*5)),0,7);g.fill();}g.shadowBlur=0;
 g.strokeStyle=dk;g.lineWidth=Math.max(.8,w*.035);for(let i=0;i<5;i++){g.beginPath();g.moveTo(-r*.12+i*r*.21,r*.5);g.lineTo(-r*.12+i*r*.21,r*.76);g.stroke();}
 if(helm){g.fillStyle=helm===1?'#6d6a5a':'#8a5a2a';g.strokeStyle='#2a2418';g.lineWidth=Math.max(1,w*.06);g.beginPath();g.ellipse(-r*.05,-r*.46,r*1.12,r*.84,0,Math.PI,Math.PI*2);g.closePath();g.fill();g.stroke();g.fillRect(-r*1.2,-r*.52,r*2.3,r*.16);if(helm===2){g.fillStyle='#e9e0c2';for(const d of [-1,1]){g.beginPath();g.moveTo(d*r*.85,-r*.62);g.quadraticCurveTo(d*r*1.7,-r*.8,d*r*1.5,-r*1.5);g.quadraticCurveTo(d*r*1.2,-r,d*r*.6,-r*.95);g.fill();g.stroke();}}}
 g.restore();}
function knightHead(g,cx,cy,w,{face=1,tilt=0,mood='normal',id='x'}={}){drawGangHead(g,cx,cy,w,'bald',{face,tilt,mood,id});g.save();g.translate(cx,cy);g.rotate(tilt);g.scale(face,1);const r=w*.5;g.lineWidth=Math.max(1,w*.06);g.strokeStyle='#22262b';
 g.fillStyle='#6a727a';g.beginPath();g.moveTo(-r*1.08,-r*.15);g.lineTo(-r*1.12,r*1.15);g.lineTo(-r*.35,r*1.25);g.lineTo(-r*.3,-r*.2);g.closePath();g.fill();g.stroke();const gr=g.createLinearGradient(-r,-r,r,0);gr.addColorStop(0,'#7c848c');gr.addColorStop(.6,'#cfd6dc');gr.addColorStop(1,'#8a929a');g.fillStyle=gr;
 g.beginPath();g.ellipse(-r*.02,-r*.35,r*1.12,r*1.1,0,Math.PI,Math.PI*2);g.closePath();g.fill();g.stroke();g.fillRect(r*.5,-r*.42,r*.2,r*.72);g.strokeRect(r*.5,-r*.42,r*.2,r*.72);g.fillStyle='#c9a13a';g.fillRect(-r*1.14,-r*.44,r*2.26,r*.17);g.restore();}
function droneHead(g,cx,cy,w,{face=1,tilt=0,t=0}={}){g.save();g.translate(cx,cy);g.rotate(tilt);g.scale(face,1);const r=w*.5;g.lineWidth=Math.max(1,w*.06);g.strokeStyle='#0c0f11';g.fillStyle='#b4bfb8';g.beginPath();g.ellipse(0,0,r,r*1.22,0,0,7);g.fill();g.stroke();
 g.fillStyle='#20262a';g.beginPath();g.ellipse(-r*.18,-r*.38,r*1.02,r*.92,0,Math.PI*.86,Math.PI*1.86);g.closePath();g.fill();g.stroke();g.strokeStyle='#4a555c';g.lineWidth=Math.max(1.2,w*.09);g.beginPath();g.moveTo(-r*.9,-r*.1);g.quadraticCurveTo(-r*1.3,r*.7,-r*.4,r*1.2);g.stroke();
 g.fillStyle='#2f383d';g.beginPath();g.roundRect(r*.08,-r*.46,r*.86,r*.5,r*.12);g.fill();g.fillStyle='#ff2a1a';g.shadowColor='#ff2a1a';g.shadowBlur=w*.4;g.beginPath();g.arc(r*.62,-r*.2,r*(.12+.04*Math.sin(t*6)),0,7);g.fill();g.shadowBlur=0;g.strokeStyle='#3a4440';g.lineWidth=Math.max(1,w*.05);g.beginPath();g.moveTo(r*.25,r*.62);g.lineTo(r*.7,r*.6);g.stroke();g.restore();}
function crownOn(g,x,y,w,tilt=0,gold='#ffd23f'){g.save();g.translate(x,y);g.rotate(tilt);g.lineWidth=Math.max(1,w*.05);g.strokeStyle='#6b3c08';const gr=g.createLinearGradient(-w/2,0,w/2,0);gr.addColorStop(0,'#b87a14');gr.addColorStop(.45,'#fff0a8');gr.addColorStop(1,gold==='#ffd23f'?'#d79a1c':gold);g.fillStyle=gr;g.beginPath();g.moveTo(-w*.5,0);g.lineTo(-w*.56,-w*.42);g.lineTo(-w*.27,-w*.18);g.lineTo(0,-w*.52);g.lineTo(w*.27,-w*.18);g.lineTo(w*.56,-w*.42);g.lineTo(w*.5,0);g.closePath();g.fill();g.stroke();g.fillStyle='#c8202f';for(const d of [-.26,0,.26]){g.beginPath();g.arc(d*w,-w*.08,w*.055,0,7);g.fill();}g.restore();}

// ---- a skeleton from the same joints as a body
function bones(g,pose,{x,y,face,k,z=0,alpha=1,rot=0}){const J=joints(pose);g.save();g.globalAlpha*=alpha;g.translate(x,y-z*k);g.scale(face*k,k);if(pose.lie){g.translate(0,-6);g.rotate(-Math.PI/2*pose.lie);}if(pose.rot){g.translate(0,-48);g.rotate(pose.rot*Math.PI/180);g.translate(0,48);}
 const bone=(a,b,w,c='#e4dabb')=>{for(const [lw,col] of [[w+2,'#3a2c1a'],[w,c]]){g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}g.fillStyle=c;for(const q of [a,b]){g.beginPath();g.arc(q[0],q[1],w*.72,0,7);g.fill();}};
 const limb=(q,c)=>{bone(q[0],q[1],3.6,c);bone(q[1],q[2],3,c);g.fillStyle=c||'#e4dabb';g.beginPath();g.arc(q[2][0],q[2][1],3.6,0,7);g.fill();};limb(J.L,'#b9ae8c');limb(J.A,'#b9ae8c');bone(J.hip,J.top,3.4);
 // ribs along the spine, the pelvis
 const dx=J.top[0]-J.hip[0],dy=J.top[1]-J.hip[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;for(let i=0;i<5;i++){const f=.4+i*.13,cx=J.hip[0]+dx*f,cy=J.hip[1]+dy*f,w=6+i*1.3;for(const [lw,c] of [[4,'#3a2c1a'],[2.4,'#e4dabb']]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(cx-nx*w,cy-ny*w);g.quadraticCurveTo(cx+dx/l*-3,cy+dy/l*-3+3,cx+nx*w,cy+ny*w);g.stroke();}}
 g.fillStyle='#d8cda9';g.strokeStyle='#3a2c1a';g.lineWidth=1.4;g.beginPath();g.ellipse(J.hip[0],J.hip[1]+1,8.5,5,0,0,7);g.fill();g.stroke();
 // rags of an old tabard
 g.fillStyle='rgba(70,24,24,.85)';g.beginPath();g.moveTo(J.hip[0]-8,J.hip[1]-3);g.lineTo(J.hip[0]+8,J.hip[1]-3);g.lineTo(J.hip[0]+5,J.hip[1]+15);g.lineTo(J.hip[0]+1,J.hip[1]+9);g.lineTo(J.hip[0]-4,J.hip[1]+17);g.closePath();g.fill();
 limb(J.R);bone(J.top,J.neck,2.6);limb(J.B);g.restore();
 const D2=Math.PI/180,tr=p=>{let px=p[0],py=p[1];if(pose.rot){const a=pose.rot*D2,c=Math.cos(a),s=Math.sin(a),qy=py+48,rx=px*c-qy*s,ry=px*s+qy*c;px=rx;py=ry-48;}if(pose.lie){const a=-Math.PI/2*pose.lie,c=Math.cos(a),s=Math.sin(a),rx=px*c-py*s,ry=px*s+py*c;px=rx;py=ry-6;}return {x:x+px*face*k,y:y-z*k+py*k};};
 return {head:tr(J.head),hand:tr(J.B[2]),hand2:tr(J.A[2]),neck:tr(J.neck),wa:pose.wa,wl:pose.wl};}

// ---- weapons, held in the front hand; ang = the way it points (radians, 0 = right, on screen before mirroring)
const IMG=new Map();function itemImg(id){let im=IMG.get(id);if(!im){im=new Image();let u=null;try{const {ART}=require("src/data/art.js");u=ART['photo:item:'+id];}catch{}if(u)im.src=u;IMG.set(id,im);}return im.complete&&im.naturalWidth?im:null;}
const WEAPONS={
 sword(g,L){g.fillStyle='#d9dee4';g.strokeStyle='#4a525a';g.lineWidth=1.2;g.beginPath();g.moveTo(6,-2.4);g.lineTo(L-6,-1.8);g.lineTo(L,0);g.lineTo(L-6,1.8);g.lineTo(6,2.4);g.closePath();g.fill();g.stroke();g.fillStyle='#c9a13a';g.fillRect(3,-7,3.4,14);g.fillStyle='#5c3a1c';g.fillRect(-6,-1.8,9,3.6);},
 rusty(g,L){g.fillStyle='#8c7a5c';g.strokeStyle='#3a2c1a';g.lineWidth=1.2;g.beginPath();g.moveTo(5,-2);for(let i=1;i<=6;i++)g.lineTo(5+(L-5)*i/6,-2.6+(i%2)*1.6);g.lineTo(L,1.5);g.lineTo(5,3);g.closePath();g.fill();g.stroke();g.fillStyle='#5c4a2a';g.fillRect(2,-6,3,12);g.fillRect(-6,-1.6,8,3.2);},
 batleth(g,L){g.fillStyle='#ccd4da';g.strokeStyle='#3c444c';g.lineWidth=1.4;g.beginPath();g.moveTo(-L*.62,-10);g.quadraticCurveTo(-L*.3,16,0,15);g.quadraticCurveTo(L*.3,16,L*.62,-10);g.quadraticCurveTo(L*.4,2,L*.26,3);g.lineTo(L*.2,-7);g.quadraticCurveTo(0,5,-L*.2,-7);g.lineTo(-L*.26,3);g.quadraticCurveTo(-L*.4,2,-L*.62,-10);g.fill();g.stroke();g.strokeStyle='#5c3a1c';g.lineWidth=3;g.beginPath();g.moveTo(-9,12);g.lineTo(9,12);g.stroke();},
 phaser(g){g.fillStyle='#4a5058';g.strokeStyle='#14181c';g.lineWidth=1;g.beginPath();g.roundRect(0,-3.6,14,5.4,2);g.fill();g.stroke();g.beginPath();g.roundRect(0,0,4.6,8,1.6);g.fill();g.stroke();g.fillStyle='#ff9c3a';g.fillRect(12,-2.4,2.6,2.6);},
 mug(g){g.fillStyle='#d8dde2';g.strokeStyle='#4a525a';g.lineWidth=1;g.beginPath();g.roundRect(-3,-8,8,9,1.5);g.fill();g.stroke();g.beginPath();g.arc(6,-4,2.6,-1.4,1.4);g.stroke();}};
function weapon(g,kind,hand,ang,k,dir,len=1){if(kind==='chainsaw'||kind==='boomstick'){const im=itemImg(kind==='chainsaw'?'ash-chainsaw':'boomstick');if(!im)return;const w=(kind==='chainsaw'?52:58)*k*len,h=w*im.naturalHeight/im.naturalWidth,base=kind==='chainsaw'?.72:.34;g.save();g.translate(hand.x,hand.y);g.scale(dir,1);g.rotate(ang+base);g.drawImage(im,-w*(kind==='chainsaw'?.2:.3),-h*(kind==='chainsaw'?.72:.62),w,h);g.restore();return;}
 g.save();g.translate(hand.x,hand.y);g.scale(dir*k,k);g.rotate(ang);WEAPONS[kind]?.(g,(kind==='batleth'?52:kind==='rusty'?40:44)*len);g.restore();}

const poseOf=n=>typeof n==='string'?P[n]||P.stand:n;
function drawFigure(g,f){const L=LOOKS[f.look]||LOOKS.red,k=f.k,dir=f.dir||1,pose=poseOf(f.pose||'stand'),t=f.t||0,z=(f.z||0);let S;g.save();g.globalAlpha=f.alpha??1;
 if(f.roll){const cy=f.Y-z*k-46*k;g.translate(f.X,cy);g.rotate(f.roll);g.translate(-f.X,-cy);}if(f.squash){g.translate(f.X,f.Y);g.scale(1+f.squash*.5,1-f.squash);g.translate(-f.X,-f.Y);}
 if(L.cape&&!pose.lie){g.fillStyle=L.cape;g.beginPath();const sw=Math.sin(t*3)*4;g.moveTo(f.X-dir*2*k,f.Y-z*k-82*k);g.quadraticCurveTo(f.X-dir*(26+sw)*k,f.Y-z*k-45*k,f.X-dir*(24+sw*1.6)*k,f.Y-z*k-4*k);g.lineTo(f.X+dir*4*k,f.Y-z*k-8*k);g.closePath();g.fill();}
 const back=f.weapon&&f.weaponBack;
 if(L.bones)S=bones(g,pose,{x:f.X,y:f.Y,face:dir,k,z});
 else{const o=L.head==='face'&&f.id&&!L.dead?{...L.o,skin:skinHex(f.id),glove:L.o.glove||skinHex(f.id)}:L.o;S=drawBody(g,pose,{x:f.X,y:f.Y,face:dir,k,o,big:L.big||1,flash:f.flash||0,alpha:f.alpha??1,shadow:false,z});
  if(L.badge&&!pose.lie){const n=S.neck;g.fillStyle=L.badge;g.beginPath();g.moveTo(n.x+dir*5*k,n.y+7*k);g.lineTo(n.x+dir*8*k,n.y+15*k);g.lineTo(n.x+dir*5*k,n.y+13*k);g.lineTo(n.x+dir*2.4*k,n.y+15*k);g.fill();}}
 const neck=S.neck,hd=S.head,ux=hd.x-neck.x,uy=hd.y-neck.y,ul=Math.hypot(ux,uy)||1,hs=(f.hs||1)*46*k,hx=neck.x+ux/ul*hs*.36,hy=neck.y+uy/ul*hs*.36,tilt=Math.atan2(ux,-uy)*(pose.lie?1:.8)*1,mood=f.mood||'normal';
 if(f.weapon&&!f.weaponFront&&!back){const a=pose.wa!=null?Math.PI/2-pose.wa*Math.PI/180:f.wa??-.5;weapon(g,f.weapon,S.hand,f.wa??a,k,dir,f.wl||1);}
 if(L.head==='face'&&f.id){const hc=V.head(f.id,mood);if(hc){g.save();g.translate(hx,hy);g.rotate(tilt);let flip=false;try{flip=HF.flipFor(f.id,mood,dir);}catch{}if(flip)g.scale(-1,1);g.drawImage(hc,-hs*.62,-hs*.66,hs*1.24,hs*1.24);if(L.dead){g.globalCompositeOperation='source-atop';}g.restore();if(L.dead){g.save();g.globalAlpha*=.34;g.globalCompositeOperation='multiply';g.fillStyle='#7ea05a';g.beginPath();g.ellipse(hx,hy,hs*.36,hs*.48,tilt,0,7);g.fill();g.restore();}}}
 else if(L.head==='skull')skull(g,hx,hy,hs*.74,{face:dir,tilt,t:t+(f.seed||0),helm:(f.seed||0)%3,open:f.open||0});else if(L.head==='knight')knightHead(g,hx,hy,hs*.66,{face:dir,tilt,mood,id:'k'+(f.seed||0)});
 else if(L.head==='drone')droneHead(g,hx,hy,hs*.66,{face:dir,tilt,t:t+(f.seed||0)});else drawGangHead(g,hx,hy,hs*.68,['thug','rogue','thug','lizzie','bald'][(f.seed||0)%5],{face:dir,tilt,mood,id:'c'+(f.seed||0)});
 if(f.crown)crownOn(g,hx+Math.sin(tilt)*hs*.56,hy-Math.cos(tilt)*hs*.56,hs*.62,tilt);
 if(f.weapon&&f.weaponFront)weapon(g,f.weapon,S.hand,f.wa??0,k,dir,f.wl||1);g.restore();return {...S,face:{x:hx,y:hy,s:hs}};}
const SK=new Map();function skinHex(id){if(SK.has(id))return SK.get(id);if(!HF.skinReady(id))return '#e0b08c';const c=hex(HF.skinOf(id));SK.set(id,c);return c;}
Object.assign(exports,{LOOKS,drawFigure,drawSkull:skull,knightHead,droneHead,crownOn,weapon,itemImg,P,blend,poseOf,skinHex});
