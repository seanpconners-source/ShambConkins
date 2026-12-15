// Entrapment drawing helpers that don't need the game session (also used by tools/trap-templates.mjs):
// the thief in the leather catsuit (drawn, or the cut-out part pictures from src/data/trapSprites.js), her ponytail, the
// entrance handspring, and the Bond-style bomb timer with seven-segment digits.
const T=require("src/engines/trap/sim.js");
const SP=require("src/data/trapSprites.js");
const I=T.IDX;
// bone -> [joint A, joint B, half width in metres, part picture]
const LIMBS={
 torso:['neck','hip',.115,'torso'],
 upper1:['neck','e1',.05,'upper-arm'],fore1:['e1','h1',.045,'forearm'],thigh1:['hip','k1',.085,'thigh'],shin1:['k1','f1',.062,'shin'],
 upper2:['neck','e2',.05,'upper-arm'],fore2:['e2','h2',.045,'forearm'],thigh2:['hip','k2',.085,'thigh'],shin2:['k2','f2',.062,'shin']};
// owner (Dec 15): the first drawn thief was a tiny head on long thin sticks ('leather Slenderman'): limbs drawn BULK x thicker,
// a shaped torso and a HEAD_K x bigger head (the collision skeleton is unchanged; the bigger head is only forgiving)
const BULK=1.45,HEAD_K=1.55;
const SUIT='#14141a',SUIT_FAR='#08080b',CAUGHT='#3a0a10',CAUGHT_FAR='#22060a';
// a darker copy of a part picture for the far-side limbs
const darkCache=new Map();
function darkOf(img){let c=darkCache.get(img);if(c)return c;if(typeof document==='undefined')return img;c=document.createElement('canvas');c.width=img.naturalWidth||img.width;c.height=img.naturalHeight||img.height;
 const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,0,c.width,c.height);darkCache.set(img,c);return c;}
// GPT's suit pieces are slim: drawn at their own shape they made the thief a leather Slenderman again (owner, Dec 15), each piece
// 40-60% as wide as the drawn suit. They are stretched sideways (wide) to the drawn suit's bulk (shins/forearms a little less:
// they carry the boots and gloves)
const PART_WIDE={torso:1.85,'upper-arm':1.55,forearm:1.65,thigh:1.6,shin:1.6};
function drawPart(g,img,spec,A,B,mirror,wide=1){const [w,h,pa,pb]=spec,dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1,sc=len/(pb-pa),ang=Math.atan2(dy,dx)-Math.PI/2;
 g.save();g.translate(A[0],A[1]);g.rotate(ang);if(mirror)g.scale(-1,1);g.drawImage(img,-w/2*sc*wide,-pa*sc,w*sc*wide,h*sc);g.restore();}
// one drawn leather limb: a round-capped stroke with a glossy highlight on its upper side and a red rim from the lasers
function drawBone(g,A,B,w,col,gloss,rim){g.lineCap='round';g.strokeStyle=col;g.lineWidth=w*2;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();
 if(!gloss&&!rim)return;const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1;let nx=-dy/l,ny=dx/l;if(nx*-.35+ny*-1<0){nx=-nx;ny=-ny;}
 if(gloss){g.strokeStyle=`rgba(255,255,255,${gloss})`;g.lineWidth=Math.max(1,w*.32);const o=w*.42,sh=.18;g.beginPath();g.moveTo(A[0]+nx*o+dx*sh,A[1]+ny*o+dy*sh);g.lineTo(B[0]+nx*o-dx*sh,B[1]+ny*o-dy*sh);g.stroke();
  g.strokeStyle=`rgba(255,255,255,${gloss*1.6})`;g.lineWidth=Math.max(.8,w*.1);g.beginPath();g.moveTo(A[0]+nx*o*1.05+dx*.32,A[1]+ny*o*1.05+dy*.32);g.lineTo(B[0]+nx*o*1.05-dx*.38,B[1]+ny*o*1.05-dy*.38);g.stroke();}
 if(rim){g.strokeStyle=`rgba(255,40,60,${rim})`;g.lineWidth=Math.max(1,w*.16);const o=-w*.62;g.beginPath();g.moveTo(A[0]+nx*o,A[1]+ny*o);g.lineTo(B[0]+nx*o,B[1]+ny*o);g.stroke();}}
// js = the 11 joints in SCREEN px, k = px per metre. o: {dir, twist (radians of the barrel roll, or 0), caught, rim (0..1
// laser glow), hair (screen points from the head back), face(g,x,y,ang,size) draws the face, alpha, flat (a single colour:
// afterimages)}
function drawThief(g,js,k,o={}){const dir=o.dir||1,tw=o.twist||0,c=Math.cos(tw),near=c>=0?1:2,far=3-near,caught=!!o.caught,flat=o.flat;
 const col=flat||(caught?CAUGHT:SUIT),colFar=flat||(caught?CAUGHT_FAR:SUIT_FAR),gloss=flat?0:.2+.22*Math.abs(c),rim=flat?0:.15+.45*(o.rim||0);
 const mirror=(dir<0)!==(c<0);
 const parts=o.noParts?null:{};if(parts)for(const n of Object.keys(SP.PARTS)){const im=SP.picture('suit-'+n);if(im)parts[n]=im;}
 g.save();if(o.alpha!=null)g.globalAlpha*=o.alpha;
 const limb=(name,farSide)=>{const [a,b,hw,part]=LIMBS[name],A=js[I[a]],B=js[I[b]],im=parts&&parts[part];
  if(im&&!flat){drawPart(g,farSide?darkOf(im):im,SP.PARTS[part],A,B,mirror,PART_WIDE[part]||1);return;}
  if(name==='torso'&&!flat){drawTorso(g,A,B,k,col,gloss,rim,dir);return;}
  drawBone(g,A,B,hw*k*(flat?1.2:BULK),farSide?colFar:col,farSide?gloss*.35:gloss,farSide?0:rim);};
 const side=n=>n===1?['upper1','fore1','thigh1','shin1']:['upper2','fore2','thigh2','shin2'];
 const [fu,ff,ft,fs]=side(far),[nu,nf,nt,ns]=side(near);
 // far side, then the ponytail, the torso, the near side
 limb(ft,1);limb(fs,1);limb(fu,1);limb(ff,1);
 if(o.hair&&o.hair.length>1)drawHair(g,o.hair,k,flat);
 limb('torso',0);
 if(!flat&&!(parts&&parts.torso)){// zip and belt details on the drawn suit
  const N=js[I.neck],H=js[I.hip],dx=H[0]-N[0],dy=H[1]-N[1],l=Math.hypot(dx,dy)||1,nx=dy/l*dir,ny=-dx/l*dir;
  g.strokeStyle='rgba(200,200,215,.45)';g.lineWidth=Math.max(1,k*.012);g.beginPath();g.moveTo(N[0]+nx*k*.08,N[1]+ny*k*.08);g.lineTo(H[0]+nx*k*.08,H[1]+ny*k*.08);g.stroke();
  g.strokeStyle='rgba(160,160,175,.7)';g.lineWidth=Math.max(1.5,k*.025);g.beginPath();g.moveTo(H[0]-nx*k*.1+dx/l*-k*.04,H[1]-ny*k*.1+dy/l*-k*.04);g.lineTo(H[0]+nx*k*.1+dx/l*-k*.04,H[1]+ny*k*.1+dy/l*-k*.04);g.stroke();}
 limb(nt,0);limb(ns,0);
 // boots: a heel block at each foot, along the shin
 if(!flat&&!(parts&&parts.shin))for(const [kn,ft2] of [['k1','f1'],['k2','f2']]){const K=js[I[kn]],F=js[I[ft2]],dx=F[0]-K[0],dy=F[1]-K[1],l=Math.hypot(dx,dy)||1;
  g.save();g.translate(F[0],F[1]);g.rotate(Math.atan2(dy,dx)-Math.PI/2);if(mirror)g.scale(-1,1);g.fillStyle='#050507';g.beginPath();g.moveTo(-k*.05,-k*.06);g.lineTo(k*.15,-k*.01);g.lineTo(k*.16,k*.04);g.lineTo(-k*.06,k*.04);g.closePath();g.fill();g.restore();}
 limb(nu,0);limb(nf,0);
 // gloves
 if(!flat&&!(parts&&parts.forearm)){g.fillStyle='#000';for(const j of ['h1','h2']){g.beginPath();g.arc(js[I[j]][0],js[I[j]][1],k*.07,0,7);g.fill();}}
 // the head: hood-dark back of the head, then the face (turned with the neck)
 const hd0=js[I.head],nk=js[I.neck],ang=Math.atan2(hd0[0]-nk[0],-(hd0[1]-nk[1])),hr=k*.112*HEAD_K,ux=hd0[0]-nk[0],uy=hd0[1]-nk[1],ul=Math.hypot(ux,uy)||1;
 // the bigger head sits on the shoulders: its centre moved out along the neck so the chin meets the collar
 const hd=[hd0[0]+ux/ul*(hr-k*.112)*.55,hd0[1]+uy/ul*(hr-k*.112)*.55];
 if(!flat){g.strokeStyle=col;g.lineCap='round';g.lineWidth=k*.1;g.beginPath();g.moveTo(nk[0],nk[1]);g.lineTo(hd[0]-ux/ul*hr*.6,hd[1]-uy/ul*hr*.6);g.stroke();}
 g.save();g.translate(hd[0],hd[1]);g.rotate(ang);g.fillStyle=flat||'#1c1310';g.beginPath();g.arc(-dir*hr*.12,-hr*.04,hr,0,7);g.fill();
 if(!flat&&o.face)o.face(g,0,0,ang,k*.36*HEAD_K);g.restore();
 g.restore();}
// the torso: shoulders, a nipped-in waist and hips along the neck->hip line (dir = which way the chest faces)
function drawTorso(g,N,H,k,col,gloss,rim,dir){const dx=H[0]-N[0],dy=H[1]-N[1],l=Math.hypot(dx,dy)||1,ax=dx/l,ay=dy/l,nx=-ay,ny=ax;
 // [t along the body, half width at the back, half width at the front] (front = the chest side)
 const prof=[[-.06,.1,.12],[.08,.15,.17],[.3,.13,.16],[.58,.1,.11],[.86,.14,.13],[1.04,.12,.11]];
 const s=dir>0?-1:1,pt=(t,w)=>[N[0]+dx*t+nx*w*k*s,N[1]+dy*t+ny*w*k*s];
 g.fillStyle=col;g.beginPath();prof.forEach(([t,b,f],i)=>{const q=pt(t,f);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});
 for(let i=prof.length-1;i>=0;i--){const [t,b]=prof[i],q=pt(t,-b);g.lineTo(q[0],q[1]);}g.closePath();g.fill();
 if(gloss){// leather shine down the front, a highlight across the shoulder
  g.strokeStyle=`rgba(255,255,255,${gloss})`;g.lineWidth=Math.max(1,k*.035);g.lineCap='round';g.beginPath();[[.12,.12],[.3,.12],[.55,.07],[.8,.09]].forEach(([t,w],i)=>{const q=pt(t,w);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.stroke();
  g.strokeStyle=`rgba(255,255,255,${gloss*1.5})`;g.lineWidth=Math.max(.8,k*.012);g.beginPath();const a=pt(.04,-.05),b=pt(.1,.1);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
 if(rim){g.strokeStyle=`rgba(255,40,60,${rim})`;g.lineWidth=Math.max(1,k*.02);g.beginPath();[[.1,-.14],[.35,-.12],[.6,-.09],[.9,-.13]].forEach(([t,w],i)=>{const q=pt(t,w);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.stroke();}}
function drawHair(g,pts,k,flat){const im=!flat&&SP.picture('suit-ponytail');
 if(im){const spec=SP.PARTS.ponytail,n=pts.length-1,seg=(spec[3]-spec[2])/n;
  for(let q=0;q<n;q++){const A=pts[q],B=pts[q+1];drawPart(g,im,[spec[0],spec[1],spec[2]+seg*q,spec[2]+seg*(q+1)],A,B,false);}return;}
 g.lineCap='round';g.lineJoin='round';for(let q=0;q<pts.length-1;q++){const w=k*(.1-.016*q);g.strokeStyle=flat||'#2b1a12';g.lineWidth=Math.max(1,w);g.beginPath();g.moveTo(pts[q][0],pts[q][1]);g.lineTo(pts[q+1][0],pts[q+1][1]);g.stroke();}
 if(flat)return;g.strokeStyle='rgba(255,210,170,.22)';g.lineWidth=Math.max(1,k*.015);g.beginPath();g.moveTo(pts[0][0],pts[0][1]-k*.01);for(let q=1;q<pts.length-1;q++)g.lineTo(pts[q][0],pts[q][1]-k*.01);g.stroke();}
// ponytail: a chain of points hanging off the back of the head, pulled back by the wind of running (screen px)
function stepHair(h,anchor,dt,k,wind){const n=6,seg=k*.085;if(!h.pts||h.pts.length!==n||Math.hypot(h.pts[0][0]-anchor[0],h.pts[0][1]-anchor[1])>k*2){h.pts=[];for(let q=0;q<n;q++)h.pts.push([anchor[0],anchor[1]+q*seg]);h.prev=h.pts.map(p=>p.slice());}
 const P=h.pts,Q=h.prev;P[0]=[anchor[0],anchor[1]];Q[0]=P[0].slice();const g=k*9.8*.7,damp=Math.pow(.02,dt);
 for(let q=1;q<n;q++){const vx=(P[q][0]-Q[q][0])*damp,vy=(P[q][1]-Q[q][1])*damp;Q[q]=P[q].slice();P[q][0]+=vx+wind*k*dt*dt*60*(q/n);P[q][1]+=vy+g*dt*dt;}
 for(let it=0;it<3;it++)for(let q=1;q<n;q++){const a=P[q-1],b=P[q],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,d=(l-seg)/l;b[0]-=dx*d;b[1]-=dy*d;}
 return P;}
// the back of the head in screen px (where the ponytail starts)
function hairAnchor(js,k,dir){const hd=js[I.head],nk=js[I.neck],ux=hd[0]-nk[0],uy=hd[1]-nk[1],l=Math.hypot(ux,uy)||1;let px=-uy/l,py=ux/l;if(px*dir>0){px=-px;py=-py;}
 return [hd[0]+px*k*.15+ux/l*k*.08,hd[1]+py*k*.15+uy/l*k*.08];}

// the entrance: she sprints in from off screen and throws a round-off handspring onto her mark (x0). u = 0..1. World joints.
const ARMS_UP=(()=>{const q=T.KEY[0].map(p=>p.slice());q[I.e1]=[.06,1.78];q[I.h1]=[.08,2.08];q[I.e2]=[-.02,1.76];q[I.h2]=[.0,2.05];return q;})();
function entranceJoints(u,x0=.9,dir=1){const start=x0-dir*2.6;
 if(u<.36){const v=u/.36,x=start+dir*1.7*v;return T.bodyAt(x,0,v*14,1,dir);}
 if(u<.84){const v=(u-.36)/.48,hx=start+dir*(1.7+.9*v)+0,hy=.95+.5*Math.sin(Math.PI*v),th=-2*Math.PI*v*dir,ca=Math.cos(th),sa=Math.sin(th);
  return ARMS_UP.map(([px,py])=>{px*=dir;py-=.95;return [hx+px*ca-py*sa,hy+px*sa+py*ca];});}
 const v=(u-.84)/.16,w=v*v*(3-2*v),A=ARMS_UP.map(([px,py])=>[x0+px*dir,py]),B=T.bodyAt(x0,0,0,0,dir);return A.map((q,i)=>[q[0]+(B[i][0]-q[0])*w,q[1]+(B[i][1]-q[1])*w]);}

// ---- the bomb timer
const SEG=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f];// abcdefg bits
function seg7(g,x,y,w,h,mask,on,off){const t=Math.max(1.5,w*.17),m=t*.6,hw=h/2;
 const bars=[[x+m,y,x+w-m,y,0],[x+w,y+m,x+w,y+hw-m,1],[x+w,y+hw+m,x+w,y+h-m,1],[x+m,y+h,x+w-m,y+h,0],[x,y+hw+m,x,y+h-m,1],[x,y+m,x,y+hw-m,1],[x+m,y+hw,x+w-m,y+hw,0]];
 bars.forEach(([x0,y0,x1,y1,v],i)=>{const lit=mask>>i&1;if(!lit&&!off)return;g.fillStyle=lit?on:off;g.beginPath();const s=-.18;// slant
  const X=(px,py)=>px+(y+h-py)*-s*.3;
  if(v){g.moveTo(X(x0,y0),y0);g.lineTo(X(x0+t/2,y0+t/2),y0+t/2);g.lineTo(X(x1+t/2,y1-t/2),y1-t/2);g.lineTo(X(x1,y1),y1);g.lineTo(X(x1-t/2,y1-t/2),y1-t/2);g.lineTo(X(x0-t/2,y0+t/2),y0+t/2);}
  else{g.moveTo(X(x0,y0),y0);g.lineTo(X(x0+t/2,y0-t/2),y0-t/2);g.lineTo(X(x1-t/2,y1-t/2),y1-t/2);g.lineTo(X(x1,y1),y1);g.lineTo(X(x1-t/2,y1+t/2),y1+t/2);g.lineTo(X(x0+t/2,y0+t/2),y0+t/2);}
  g.closePath();g.fill();});}
// text like "1:07.32" in seven-segment digits inside the box (x,y,w,h)
function segText(g,str,x,y,w,h,on,off,glow){const chars=[...str],dig=chars.filter(c=>/\d/.test(c)).length,sep=chars.length-dig,cw=w/(dig+sep*.42),dw=cw*.62,dh=h*.78,top=y+(h-dh)/2;
 let px=x;g.save();if(glow){g.shadowColor=on;g.shadowBlur=glow;}
 for(const ch of chars){if(/\d/.test(ch)){seg7(g,px+cw*.18,top,dw,dh,SEG[+ch],on,off);px+=cw;}
  else{const r=Math.max(1.5,dw*.12);g.fillStyle=on;if(ch===':'){g.beginPath();g.arc(px+cw*.21,top+dh*.3,r,0,7);g.arc(px+cw*.21,top+dh*.72,r,0,7);g.fill();}else{g.beginPath();g.arc(px+cw*.21,top+dh,r,0,7);g.fill();}px+=cw*.42;}}
 g.restore();}
function fmtTime(s){s=Math.max(0,s);const m=Math.floor(s/60),r=s-m*60,ss=Math.floor(r),cs=Math.floor((r-ss)*100);return `${m}:${String(ss).padStart(2,'0')}.${String(cs).padStart(2,'0')}`;}
// the device. cx = centre x, top = top y, w = width. o: {secs, state 'armed'|'defused'|'boom', t (clock for blinking),
// label}. Returns the height used.
function drawBomb(g,cx,top,w,o){const h=w*.4,x=cx-w/2,pic=SP.picture('timer'),state=o.state||'armed',secs=o.secs,low=state==='armed'&&secs<10,t=o.t||0;
 const shake=state==='armed'&&secs<3?Math.sin(t*90)*w*.006:0;g.save();g.translate(shake,0);
 let win;
 if(pic){g.drawImage(pic,x,top,w,h);const [wx,wy,ww,wh]=SP.BOMB_WINDOW,s=w/1000;win=[x+wx*s,top+wy*s,ww*s,wh*s];}
 else{// drawn casing: wires, a putty brick, the metal box, bolts
  const wire=(c,a,b,d)=>{g.strokeStyle=c;g.lineWidth=Math.max(2,w*.018);g.beginPath();g.moveTo(x+w*a,top+h*.7);g.bezierCurveTo(x+w*a-w*.08*d,top+h*1.18,x+w*b+w*.1*d,top+h*1.12,x+w*b,top+h*.82);g.stroke();};
  g.fillStyle='#b9a98a';g.fillRect(x+w*.02,top+h*.32,w*.16,h*.5);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+w*.02,top+h*.5,w*.16,h*.04);
  g.fillStyle='#d8d2c4';g.font=`900 ${Math.max(6,h*.09)}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('C-4',x+w*.1,top+h*.42);
  let gr=g.createLinearGradient(0,top,0,top+h);gr.addColorStop(0,'#3a3d44');gr.addColorStop(.5,'#1d1f24');gr.addColorStop(1,'#101114');g.fillStyle=gr;
  const bx=x+w*.15,bw=w*.83;g.beginPath();g.roundRect?g.roundRect(bx,top+h*.08,bw,h*.86,h*.08):g.rect(bx,top+h*.08,bw,h*.86);g.fill();
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1.5;g.stroke();
  wire('#c4161c',.1,.3,1);wire('#1f5fd6',.9,.7,-1);wire('#e6c21a',.16,.84,.2);
  g.fillStyle='#55585f';for(const [px,py] of [[.05,.16],[.95,.16],[.05,.86],[.95,.86]]){g.beginPath();g.arc(bx+bw*px,top+h*py,Math.max(1.5,h*.035),0,7);g.fill();}
  win=[bx+bw*.13,top+h*.24,bw*.76,h*.52];}
 const [wx,wy,ww,wh]=win;g.fillStyle='#050203';g.fillRect(wx,wy,ww,wh);
 const col=state==='defused'?'#3dff7a':state==='boom'?(Math.floor(t*8)%2?'#ff2a2a':'#5a0a0a'):(low&&Math.floor(t*4)%2?'#ff6a6a':'#ff2436'),off=state==='defused'?'rgba(60,255,120,.07)':'rgba(255,40,50,.07)';
 const txt=state==='boom'?'0:00.00':fmtTime(secs);
 segText(g,txt,wx+ww*.05,wy+wh*.08,ww*.9,wh*.84,col,off,Math.max(4,wh*.25));
 // the status LED and the label
 const ledOn=state==='defused'||state==='armed'&&(t%1)<(low?.5:.15)||state==='boom';g.fillStyle=ledOn?(state==='defused'?'#3dff7a':'#ff3040'):'#3a0b10';
 g.beginPath();g.arc(wx+ww+(pic?0:w*.035),wy-(pic?wh*.12:0)+(pic?0:h*.02),Math.max(2,h*.04),0,7);g.fill();
 if(!pic){g.fillStyle=state==='defused'?'#3dff7a':'rgba(255,90,100,.85)';g.font=`800 ${Math.max(6,h*.1)}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';
  g.fillText(o.label||(state==='defused'?'DISARMED':state==='boom'?'DETONATED':'ARMED'),wx+ww/2,top+h*.86);}
 g.restore();return h;}
Object.assign(exports,{drawThief,drawHair,stepHair,hairAnchor,entranceJoints,drawBomb,segText,seg7,fmtTime,drawPart,LIMBS,ARMS_UP});
