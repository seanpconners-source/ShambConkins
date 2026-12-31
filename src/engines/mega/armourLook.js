// Mega Mylo: how Loki's armour (armour.js) looks: the pod and what happens in it, the pieces that fly in, the plate's shield, the helmet's mark and the trail of scent, the big shot.
// makeArmourLook(G,A,{SK,sheet,PC,tinted,drawLoki,pawMark,AR}). The loose pieces are `armour-bits`, the pose in the light
// is `hero-rise`, the shield `plate`: all three come from GPT (kit 18), until then there is only light
const {AT}=require('src/engines/mega/armour.js');const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u);},POD=1.15;
function makeArmourLook(G,A,{SK,sheet,drawLoki,pawMark,AR}){const {x}=G;
 // the new piece comes in two parts, one from each side: painted loose in `armour-bits` (kit 18), two balls of light until then. Where they snap on, from his feet
 const AT_={boots:[4.6,-4],arms:[7,-12.5],chest:[3.4,-14.5],helmet:[3.6,-22],back:[4.5,-15]},NAMES=['boots','arms','chest','helmet','back'];
 const glow=(X,Y,r,c,al)=>{if(al<=0)return;const g=x.createRadialGradient(X,Y,1,X,Y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,255,255,0)');x.save();x.globalAlpha*=al;x.globalCompositeOperation='lighter';x.fillStyle=g;x.fillRect(X-r,Y-r,r*2,r*2);x.restore();};
 const beam=(X,Y0,Y1,w,c,al)=>{const g=x.createLinearGradient(X-w,0,X+w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,c);g.addColorStop(1,'rgba(255,255,255,0)');x.save();x.globalAlpha*=al;x.globalCompositeOperation='lighter';x.fillStyle=g;x.fillRect(X-w,Y0,w*2,Y1-Y0);x.restore();};
 // light that winds up round him: the half behind him first
 function spiral(X,F,t,al,front){for(let j=0;j<18;j++){const u=(t*.55+j/18)%1,a=u*9+j*2.2,z=Math.sin(a);if(z>0!==front)continue;const im=A.tinted?.('bits','spark1',j%2?'#ffe9a8':'#ffffff');if(!im)return;const s=(j%3?5:8)*(.7+.3*z)*Math.sin(u*Math.PI);x.globalAlpha=al*(.5+.5*Math.sin(u*Math.PI));x.drawImage(im,X+Math.cos(a)*(15+5*Math.sin(j))-s/2,F-18-u*46-s/2,s,s);}x.globalAlpha=1;}
 // the pod itself. side = where he stands beside it (hidden ones: into the room)
 function pod(q,w,t){if(w.T[Math.floor(q.y/16)-1]?.[Math.floor(q.x/16)]==='#')return;/* its room is still shut */const c=w.cap?.q===q?w.cap:null,ox=q.x,oy=q.y,old=q.got&&!c&&!q.done,away=q.done?clamp(q.t/50,0,1):0,st=!q.got?'shut':c&&c.t<AT.down?'open':'empty',side=q.side||(q.side=q.hid&&w.T[Math.floor(oy/16)-1]?.[Math.floor(ox/16)+4]==='#'?-1:1);
  if(st==='shut'){glow(ox,oy-34,46,'rgba(110,220,255,.55)',.55+.25*Math.sin(t*2.6));}
  sheet('capsule',st,ox,oy,1,{k:POD});if(st==='empty'&&c){const u=1-clamp((c.t-AT.down)/20,0,1);if(u>0)sheet('capsule','open',ox,oy,1,{k:POD,alpha:u});}if(st==='open'&&c.t<14)sheet('capsule','shut',ox,oy,1,{k:POD,alpha:1-c.t/14});
  if(!old&&away<1)drawLoki(ox+side*54,oy,q.got?'proud':'point',t,1-away);
  if(c&&c.t<AT.down+20){const u=ease((c.t-AT.shut)/30)*(1-clamp((c.t-AT.down)/20,0,1));beam(ox,oy-400,oy-16,15+3*Math.sin(t*9),'rgba(255,236,170,.9)',.55*u);beam(ox,oy-400,oy-16,5,'#fff',.7*u);spiral(ox,oy,t,u,false);}}
 // everything that stands before him
 // the armour breaks off him (armour.js shatter): the plate flares up once more, the pieces fly, fall and go dark
 function broken(w,t){const q=w.brk;if(!q)return;const p=w.p,u=q.t/26;if(u<1){glow(p.x,p.y-14,34+80*u,'rgba(255,246,214,1)',1-u);if(A.pic('plate'))A.mid(x,'plate',p.x,p.y-14,58+74*u,{pose:'hit'+(1+Math.min(2,Math.floor(u*3))),alpha:1-u*u});}
  for(const b of q.bits){const li=clamp(1-(q.t-30)/110,0,1);if(li>0)glow(b.x,b.y,11,'rgba(255,214,120,.8)',.42*li);A.mid(x,'armour-bits',b.x,b.y,192*SK*1.25,{pose:b.pose,rot:b.r});}}
 function over(w,t){broken(w,t);const c=w.cap;if(!c)return;const {q}=c,p=w.p,ox=q.x,oy=q.y,u=ease((c.t-AT.shut)/30)*(1-clamp((c.t-AT.down)/20,0,1));if(u>0){spiral(ox,oy,t,u,true);beam(ox,oy-54,oy-17,17,'rgba(255,240,190,.7)',.32*u);}
  if(c.fly>0&&c.fly<1){const v=c.fly,far=1-v*v*v,nm=NAMES[c.n-1],[ax,ay]=AT_[nm];for(const d of [-1,1])for(let j=3;j>=0;j--){const f2=Math.min(1,far+j*.05*(v>.1?1:0)),X=p.x+d*ax+d*f2*78,Y=p.y+ay-f2*22*Math.sin(v*2.4+d),al=Math.min(1,v*5)*(j?.3-.07*j:1);if(!j)glow(X,Y,18,'rgba(255,236,170,.9)',.7*Math.min(1,v*5));if(A.pic('armour-bits')&&A.mid(x,'armour-bits',X,Y,192*SK*(1+1.2*f2),{pose:nm+(d<0?1:2),alpha:al,rot:d*f2*2.6}))continue;glow(X,Y,(13-j*2.4)*(1+.5*f2),j?'rgba(255,233,168,1)':'rgba(255,255,255,1)',al);if(!j)glow(X,Y,7,'#fff',al);}}
  /* what is coming hangs over him for a moment: the painted thing itself, then it breaks in two */const N=['boots','cannon','chest','helmet',null][c.n-1],i0=AT.up+16,i1=AT.fly+4;if(N&&c.t>i0&&c.t<i1&&A.cell('parts',N)){const a=clamp((c.t-i0)/22,0,1)*clamp((i1-c.t)/8,0,1),Y=oy-66+Math.sin(t*3)*1.2;glow(ox,Y,30,'rgba(255,246,214,1)',a);A.mid(x,'parts',ox,Y,40,{pose:N,alpha:a});}
  if(c.glow>0){const g=c.glow;glow(p.x,p.y-14,30+70*(1-g),'rgba(255,255,255,1)',g*g);x.save();x.globalAlpha=g;x.strokeStyle='rgba(255,246,214,.9)';x.lineWidth=1+3*g;x.beginPath();x.arc(p.x,p.y-14,12+58*(1-g),0,TAU);x.stroke();x.restore();}}
 // ---- worn: plate, nose, mark
 let burst=9;function hit(){burst=0;}
 function worn(w,t){const p=w.p,P=w.parts;if(w.loki||w.L.white||w.cap||p.st!=='play')return;burst+=G.real||.016;const cx=p.x,cy=p.y-(p.sl||p.ads?8:14);
  if(P.body){const r=18;if(p.sh){const u=.5+.5*Math.sin(t*2.2);if(!(A.pic('plate')&&A.mid(x,'plate',cx,cy,44,{pose:'hold'+(1+Math.floor(t*6)%2),alpha:.34+.12*u}))){const g=x.createRadialGradient(cx,cy,r*.62,cx,cy,r);g.addColorStop(0,'rgba(140,210,255,0)');g.addColorStop(.82,`rgba(110,190,255,${.12+.07*u})`);g.addColorStop(1,'rgba(160,220,255,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);}}
   if(burst<.36){const u=burst/.36;if(!(A.pic('plate')&&A.mid(x,'plate',cx,cy,52+20*u,{pose:'hit'+(1+Math.min(2,Math.floor(u*3))),alpha:1-u*.5})))glow(cx,cy,24+26*u,'rgba(170,225,255,1)',1-u);}}
  if(P.head){const f=w.aim;if(f&&!f.dead){const on=p.ch>10&&w.weps[w.wep]==='buster';A.mid(x,'mark',f.x,f.y-(f.h||20)*.5,(on?30:22)+2*Math.sin(t*9),{pose:on&&w.t%10<5?'m2':'m1',alpha:on?.95:.42,rot:t*(on?1.6:.5)});}
   const n=w.nose;if(n){const dx=n.q.x-p.x,dy=n.q.y-10-(p.y-12),d=Math.hypot(dx,dy)||1,m=Math.min(d-14,92);for(let j=0;j<5;j++){const s=22+j*15;if(s>m)break;const al=clamp(Math.min((n.t-j*9)/10,(170-n.t)/24),0,1);if(al>0)pawMark(p.x+dx/d*s-dy/d*(j%2?3:-3),p.y-12+dy/d*s+dx/d*(j%2?3:-3),AR.SUIT[0].b,al*(.65+.35*Math.sin(t*6-j)));}}}}
 return {pod,over,worn,hit};}
Object.assign(exports,{makeArmourLook,POD});
