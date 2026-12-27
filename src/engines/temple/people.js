// LEGENDS OF THE HIDDEN TEMPLE: the people. A contestant = a drawn body in the team shirt (or a cell of the owner's sheet body-<team>, when it's in)
// with the character's own face under a gold helmet. Bodies are bones: pose(name,phase) gives the angles, so running and climbing are smooth.
//   const P=makePeople(G,art);  P.person(g,X,Y,k,{pose,ph,dir,team,id,mood,helmet,rot,lean}) -> {hand,hand2,head}   feet on (X,Y), 100 units tall x k
//   P.guard(g,X,Y,k,{pose,ph,dir})  P.host(g,X,Y,k,{pose,ph,dir,mood})  P.beast(g,team,x,y,r) = the animal on the shirt
const HF=require('src/headFacts.js');
const {TEAMS}=require('src/data/templeLegends.js');
const D2R=Math.PI/180,PI=Math.PI,TEAM=Object.fromEntries(TEAMS.map(t=>[t.id,t]));
const lerp=(a,b,k)=>a+(b-a)*k,S=Math.sin,C=Math.cos,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// angles in degrees from straight down, + = the way the body faces: t torso, h head, A back arm, B front arm, L back leg, R front leg, y = hip lower, rot = whole body
const w=(a,b,p)=>lerp(a,b,.5+.5*S(p*PI*2));
const POSE={
 stand:p=>({y:.4*S(p*6.28),t:0,A:[-15,-8+2*S(p*6.28)],B:[15,8],L:[-7,-4],R:[7,4]}),
 hips:p=>({y:.4*S(p*6.28),t:0,A:[-52,28],B:[52,-28],L:[-9,-5],R:[9,5]}),
 cheer:p=>({y:-3*Math.abs(S(p*PI*2)),t:0,A:[-152,-166+10*S(p*12)],B:[152,166-10*S(p*12)],L:[-11,-6],R:[11,6]}),
 clap:p=>({y:0,t:2,A:[24,96+10*S(p*20)],B:[34,104-10*S(p*20)],L:[-7,-4],R:[7,4]}),
 wave:p=>({y:0,t:0,A:[-16,-8],B:[140,160+22*S(p*13)],L:[-7,-4],R:[7,4]}),
 talk:p=>({y:0,t:0,A:[-15,-4],B:[34,96+10*S(p*5)],L:[-7,-4],R:[7,4]}),
 point:p=>({y:0,t:3,A:[-15,-6],B:[88+3*S(p*6),92],L:[-8,-5],R:[9,5]}),
 sad:p=>({y:1,t:12,h:22,A:[6,2],B:[14,8],L:[-6,-3],R:[6,3]}),
 ready:p=>({y:9+S(p*6.28),t:30,h:-14,A:[-30,50],B:[56,112],L:[-46,-10],R:[44,-22]}),
 run:p=>{const s=S(p*6.283),c=C(p*6.283);return {y:1.5-2.5*Math.abs(c),t:15,h:-6,A:[-46*s,34-30*s+30],B:[46*s,34+30*s+30],L:[44*s,44*s-34-38*Math.max(0,-c*1)],R:[-44*s,-44*s-34-38*Math.max(0,c*1)]};},
 wade:p=>{const s=S(p*6.283);return {y:10,t:24,h:-8,A:[60+60*s,90+50*s],B:[60-60*s,90-50*s],L:[22*s,22*s-10],R:[-22*s,-22*s-10]};},
 climb:p=>{const s=S(p*6.283);return {y:0,t:4,h:-12,A:[-150-22*s,-172-8*s],B:[150-22*s,172-8*s],L:[-34+22*s,-8+30*s-10],R:[34+22*s,8+30*s-24]};},
 hang:p=>({y:0,t:0,h:0,A:[-168,-178],B:[168,178],L:[-10+8*S(p*6.28),-16+10*S(p*6.28)],R:[12+8*S(p*6.28),4+10*S(p*6.28)]}),
 swing:p=>({y:-2,t:-16,h:10,A:[172,176],B:[176,180],L:[52,40],R:[64,48]}),
 jump:p=>({y:-4,t:10,h:-6,A:[-120,-90],B:[128,150],L:[-38,-72],R:[60,-6]}),
 fall:p=>({y:0,t:-14,h:-16,A:[-126+20*S(p*18),-150],B:[126-20*S(p*18),150],L:[-30+16*S(p*17),-50],R:[44-16*S(p*17),10]}),
 balance:p=>({y:3,t:0,h:0,A:[-92+9*S(p*7),-98],B:[92+9*S(p*7),98],L:[-13,-3],R:[15,-12]}),
 pull:p=>{const s=S(p*6.283);return {y:4,t:6,h:-10,A:[128+34*s,150+22*s],B:[128-34*s,150-22*s],L:[-16,-8],R:[18,2]};},
 bend:p=>({y:14,t:62,h:-20,A:[30,14],B:[44,26],L:[-24,-6],R:[30,-26]}),
 reach:p=>({y:0,t:8,h:-6,A:[-14,-4],B:[108,112],L:[-12,-8],R:[14,4]}),
 push:p=>({y:7,t:42,h:-18,A:[80,84],B:[86,88],L:[-52,-30],R:[34,-10]}),
 smash:p=>{const k=p<.5?p*2:1-(p-.5)*2;return {y:2,t:lerp(-10,34,1-k),h:0,A:[lerp(60,150,k),lerp(50,176,k)],B:[lerp(66,156,k),lerp(56,180,k)],L:[-22,-10],R:[26,4]};},
 sit:p=>({y:21,t:-4,h:0,A:[24,78],B:[30,82],L:[86,4],R:[92,8]}),
 lift:p=>({y:2,t:-6,h:-4,A:[92,100],B:[98,106],L:[-14,-6],R:[14,4]}),
 stomp:p=>{const k=clamp(p,0,1);return {y:0,t:6,h:0,A:[-40,20],B:[46,96],L:[-8,-5],R:[lerp(74,14,k),lerp(-20,4,k)]};},
 wind:p=>({y:2,t:-20,h:0,A:[70,96],B:[-150,-196],L:[-20,-10],R:[26,0]}),
 toss:p=>({y:2,t:24,h:-6,A:[-30,10],B:[104,92],L:[-30,-26],R:[30,8]}),
 catch:p=>({y:5,t:4,h:-14,A:[62,118],B:[70,126],L:[-20,-6],R:[20,2]}),
 crank:p=>{const a=p*6.283;return {y:4,t:20+7*S(a),h:-8,A:[64+18*S(a),92+22*C(a)],B:[70+18*S(a),96+22*C(a)],L:[-22,-10],R:[24,2]};},
 tug:p=>({y:10,t:-34+6*S(p*6.283),h:12,A:[74,82],B:[82,88],L:[34,14],R:[50,24]}),
 held:p=>({y:-6,t:6*S(p*9),h:-8,A:[-120+30*S(p*16),-140],B:[120+30*S(p*15),140],L:[-24+22*S(p*14),-40],R:[24+22*S(p*13),-8]}),
 swim:p=>{const s=S(p*6.283);return {y:0,t:0,h:-50,rot:72,A:[-160*(.5+.5*s),-176*(.5+.5*s)],B:[170*(.5-.5*s),178*(.5-.5*s)],L:[14*s,10*s],R:[-14*s,-10*s]};},
 dance:p=>{const s=S(p*6.283);return {y:2-2*Math.abs(s),t:8*s,h:-6*s,A:[-70-60*s,-120-40*s],B:[70-60*s,120-40*s],L:[-14-8*s,-4],R:[14-8*s,4]};}};
const SHEET=['stand','cheer','clap','wave','talk','sad','ready','run1','run2','run3','run4','climb1','climb2','hang','swing','jump','fall','balance','pull1','pull2','bend','reach','push','sit','lift','stomp','wind','toss','catch','tug','held','swim'];
const cellOf=(pose,p)=>pose==='run'||pose==='wade'?'run'+(1+Math.floor(((p%1)+1)%1*4)):pose==='climb'||pose==='pull'?pose+(((p%1)+1)%1<.5?1:2):pose==='crank'?'reach':pose==='point'?'talk':pose==='hips'?'stand':pose==='smash'?'wind':pose==='dance'?'cheer':pose;
const SEG={torso:27,neck:4.5,ua:14.5,fa:14,th:21.5,sh:22,hip:46};
const v=(a,l)=>[S(a*D2R)*l,C(a*D2R)*l];
function bones(q,wide=7.5){const hip=[0,-SEG.hip+(q.y||0)],tl=q.t||0,up=[S(tl*D2R),-C(tl*D2R)],top=[hip[0]+up[0]*SEG.torso,hip[1]+up[1]*SEG.torso],neck=[top[0]+up[0]*SEG.neck,top[1]+up[1]*SEG.neck],ha=(tl*.5+(q.h||0))*D2R,head=[neck[0]+S(ha)*12.2,neck[1]-C(ha)*12.2],nx=C(tl*D2R),ny=S(tl*D2R);
 const limb=(o,a,l1,l2)=>{const e=v(a[0],l1),f=v(a[1],l2);return [o,[o[0]+e[0],o[1]+e[1]],[o[0]+e[0]+f[0],o[1]+e[1]+f[1]]];};
 return {hip,top,neck,head,ha,nx,ny,A:limb([top[0]-wide*nx,top[1]-wide*ny+3],q.A,SEG.ua,SEG.fa),B:limb([top[0]+wide*nx,top[1]+wide*ny+3],q.B,SEG.ua,SEG.fa),L:limb([hip[0]-4,hip[1]],q.L,SEG.th,SEG.sh),R:limb([hip[0]+4,hip[1]],q.R,SEG.th,SEG.sh)};}
const tint=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=c=>Math.round(k<0?c*(1+k):c+(255-c)*k);return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;};

function makePeople(G,art){
 const SK=new Map(),skin=id=>{if(SK.has(id))return SK.get(id);if(id&&!HF.skinReady(id)){HF.skinOf(id);return '#d9a784';}let c=id?HF.skinOf(id):[214,164,128],t=0;try{t=require('src/data/castLooks.js').lookOf(id).tone;}catch{}const m=Math.max(...c),want=[214,176,120][t]||205,up=m<want?want/Math.max(20,m):1,o='#'+[0,1,2].map(i=>Math.round(clamp(c[i]*up,24,246)).toString(16).padStart(2,'0')).join('');if(id)SK.set(id,o);return o;};
 const line=(g,a,b,W,c)=>{g.strokeStyle=c;g.lineWidth=W;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();},mid=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];
 const OL='rgba(18,10,6,.85)';
 // one tube with an outline, a shadow side and a light side
 const tube=(g,a,b,W,c,o=OL)=>{if(o)line(g,a,b,W+1.8,o);line(g,a,b,W,tint(c,-.28));const n=[b[1]-a[1],a[0]-b[0]],l=Math.hypot(n[0],n[1])||1,d=W*.13,e=[-n[0]/l*d,-n[1]/l*d],s=e[0]+e[1]>0?-1:1;line(g,[a[0]+e[0]*s,a[1]+e[1]*s],[b[0]+e[0]*s,b[1]+e[1]*s],W*.72,c);line(g,[a[0]+e[0]*s*2,a[1]+e[1]*s*2],[b[0]+e[0]*s*2,b[1]+e[1]*s*2],W*.2,tint(c,.34));};
 const dot=(g,p,r,c)=>{g.fillStyle=OL;g.beginPath();g.arc(p[0],p[1],r+.9,0,7);g.fill();g.fillStyle=tint(c,-.12);g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();g.fillStyle=tint(c,.25);g.beginPath();g.arc(p[0]-r*.25,p[1]-r*.3,r*.45,0,7);g.fill();};
 function leg(g,J,o,back){const c=back?tint(o.sk,-.16):o.sk,k=mid(J[0],J[1],o.long?1:.78);if(!o.long){tube(g,J[0],J[1],8,hex(c));tube(g,J[1],J[2],6.6,hex(c));line(g,mid(J[1],J[2],.7),J[2],7.4,OL);line(g,mid(J[1],J[2],.72),J[2],6,back?'#c9c9c9':'#f2f2f2');}tube(g,J[0],o.long?J[1]:k,10.5,back?hex(tint(o.pants,-.2)):o.pants);if(o.long)tube(g,J[1],J[2],8.4,back?hex(tint(o.pants,-.2)):o.pants);else if(o.pad)dot(g,J[1],5,o.pad);
  const f=J[2],a=Math.atan2(J[2][1]-J[1][1],J[2][0]-J[1][0]);g.save();g.translate(f[0],f[1]);g.rotate(a-PI/2);g.fillStyle=OL;g.beginPath();g.roundRect(-4.6,-2.6,13,7,3.4);g.fill();g.fillStyle=back?hex(tint(o.shoe,-.2)):o.shoe;g.beginPath();g.roundRect(-3.8,-1.8,11.4,4,2.6);g.fill();g.fillStyle='#f4f0e6';g.fillRect(-3.6,1.7,11,1.7);g.restore();}
 function armOf(g,J,o,back){const c=back?hex(tint(o.sk,-.16)):o.sk,sh=back?hex(tint(o.shirt,-.18)):o.shirt;if(o.sleeve==='long'){tube(g,J[1],J[2],6.4,sh);tube(g,J[0],J[1],7.6,sh);line(g,mid(J[1],J[2],.86),J[2],7,tint(sh,-.35));}else{tube(g,J[0],J[1],6.4,c);tube(g,J[1],J[2],5.6,c);tube(g,J[0],mid(J[0],J[1],.62),8.8,sh);if(o.pad)dot(g,J[1],3.9,o.pad);if(o.band)line(g,mid(J[1],J[2],.74),mid(J[1],J[2],.92),6.6,o.band);}dot(g,J[2],3.5,c);}
 const HX=new Map(),hex=c=>{if(c[0]==='#')return c;let h=HX.get(c);if(!h){h='#'+c.match(/\d+/g).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join('');HX.set(c,h);}return h;};
 function torso(g,J,o){const {hip,top,nx,ny}=J,q=(p,s,w2)=>[p[0]+s*w2*nx,p[1]+s*w2*ny],W=o.w||11.5,a=q(top,-1,W),b=q(top,1,W),c=q(hip,1,W*.74),d=q(hip,-1,W*.74),gx=g.createLinearGradient(a[0],a[1],b[0],b[1]);gx.addColorStop(0,tint(o.shirt,.24));gx.addColorStop(.45,o.shirt);gx.addColorStop(1,tint(o.shirt,-.36));
  g.beginPath();g.moveTo(...a);g.quadraticCurveTo(top[0]+J.ny*4,top[1]-4*nx,...b);g.quadraticCurveTo((b[0]+c[0])/2-1*nx,(b[1]+c[1])/2,c[0],c[1]+2);g.quadraticCurveTo(hip[0],hip[1]+5,d[0],d[1]+2);g.quadraticCurveTo((a[0]+d[0])/2+1*nx,(a[1]+d[1])/2,...a);g.closePath();g.fillStyle=gx;g.fill();g.lineWidth=1.8;g.strokeStyle=OL;g.stroke();}
 // the animal on the shirt: white in a dark ring
 const EM=new Map();function beast(g,team,X,Y,r){const k=team+(r>9?'b':'s');let c=EM.get(k);if(!c){const z=r>9?160:64;c=document.createElement('canvas');c.width=c.height=z;const q=c.getContext('2d');q.scale(z/100,z/100);drawBeast(q,TEAM[team]);EM.set(k,c);}g.drawImage(c,X-r,Y-r,r*2,r*2);}
 // the head: the character's face; the helmet sits on the brow and covers the crown
 function head(g,J,o){const [hx,hy]=J.head,fw=o.fw||19,dir=o.look??1,tl=J.ha;g.save();g.translate(hx,hy);g.rotate(tl*.55);if(o.id)G.face(o.id,0,0,fw,{mood:o.mood||'normal',dir:dir*(o.flip||1)*(o.dir0||1),g});
  if(o.helmet){let top=-fw*.62,wd=fw*.66;try{const q=HF.faceGeom(o.id,HF.headFacts(o.id,o.mood||'normal')?o.mood||'normal':'normal',fw,0,0);if(q){top=q.face.y+q.face.h*.06;wd=Math.max(q.face.w*.6,fw*.6);}}catch{}const by=top+fw*.13;
   const gr=g.createRadialGradient(-wd*.45,by-wd*.95,1,0,by-wd*.3,wd*1.7);gr.addColorStop(0,'#fff0a8');gr.addColorStop(.35,'#e7b53a');gr.addColorStop(1,'#7a4c0c');g.beginPath();g.moveTo(-wd*1.1,by+fw*.16);g.bezierCurveTo(-wd*1.24,by-wd*1.72,wd*1.24,by-wd*1.72,wd*1.1,by+fw*.16);g.quadraticCurveTo(0,by-fw*.16,-wd*1.1,by+fw*.16);g.closePath();g.fillStyle=gr;g.fill();g.lineWidth=1.6;g.strokeStyle='#4a2c06';g.stroke();
   g.lineWidth=1.7;g.strokeStyle='rgba(90,52,6,.75)';for(const s of [-.42,0,.42]){g.beginPath();g.moveTo(wd*s*1.1,by-fw*.02);g.quadraticCurveTo(wd*s*1.2,by-wd*.9,wd*s*.5,by-wd*1.22);g.stroke();}g.strokeStyle='#2a1a0a';g.lineWidth=1.3;g.beginPath();g.moveTo(-wd*1.02,by+fw*.14);g.lineTo(-wd*.82,by+fw*.78);g.moveTo(wd*1.02,by+fw*.14);g.lineTo(wd*.82,by+fw*.78);g.stroke();}
  g.restore();}
 function person(g,X,Y,k,o={}){const {pose='stand',ph=G.T*.45,dir=1,team='red',id=null,rot=0,alpha=1,shadow=true,sheet='body-'+team}=o;let q=POSE[pose](ph);if(o.lean)q={...q,t:(q.t||0)+o.lean};const T=TEAM[team]||TEAM.red;
  const J=bones(q,o.big?9.5:7.5),R=(q.rot||0)*D2R+rot,out=p=>{let [a,b]=p;b+=SEG.hip;const ca=C(R),sa=S(R);[a,b]=[a*ca-b*sa,a*sa+b*ca];b-=SEG.hip;return [X+a*k*dir,Y+b*k];};
  g.save();g.globalAlpha*=alpha;if(shadow&&!o.air){g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(X,Y+1.5*k,17*k,4*k,0,0,7);g.fill();}
  g.translate(X,Y);g.scale(k*dir,k);if(R){g.translate(0,-SEG.hip);g.rotate(R);g.translate(0,SEG.hip);}g.lineCap='round';g.lineJoin='round';
  const cell=art?.cell(sheet,cellOf(pose,ph));
  if(cell){const f=cell.face||[cell.w/2,cell.h*.2,cell.h*.17],u=100/(cell.foot[1]-(f[1]-f[2]*.9));g.drawImage(cell.im,cell.sx,cell.sy,cell.sw,cell.sh,-cell.foot[0]*u,-cell.foot[1]*u,cell.w*u,cell.h*u);J.head=[(f[0]-cell.foot[0])*u,(f[1]-cell.foot[1])*u];J.ha=0;head(g,J,{id,mood:o.mood,helmet:o.helmet!==false,dir0:dir,look:1,fw:f[2]*u*.8});}
  else{const O={sk:skin(id),shirt:T.col,pants:'#33384a',shoe:'#3a3f4c',pad:'#1d2027',...o.wear};leg(g,J.L,O,true);armOf(g,J.A,O,true);leg(g,J.R,O,false);if(id)G.neck(id,J.neck[0],J.neck[1]-1,11,g);torso(g,J,O);if(!o.wear?.plain){g.save();g.translate(lerp(J.top[0],J.hip[0],.42),lerp(J.top[1],J.hip[1],.42));g.rotate((q.t||0)*D2R);g.scale(dir,1);beast(g,team,0,0,k>1.6?6.6:7);g.restore();}
   g.lineWidth=2;g.strokeStyle='#1a1208';head(g,J,{id,mood:o.mood,helmet:o.helmet!==false,dir0:dir,look:1,fw:o.fw});armOf(g,J.B,O,false);}
  g.restore();return {hand:out(J.B[2]),hand2:out(J.A[2]),head:out(J.head)};}
 const host=(g,X,Y,k,o={})=>person(g,X,Y,k,{id:'kirk-fogg',helmet:false,mood:'silly',fw:20,...o,sheet:'host',wear:{shirt:'#5f86b4',pants:'#b39a6c',shoe:'#5a3a20',pad:null,sleeve:'long',long:true,plain:true,...o.wear}});
 // the temple guard: a big man in feathers, gold and a carved mask
 function guard(g,X,Y,k,o={}){const {pose='stand',ph=G.T*.5,dir=1,alpha=1}=o,q=POSE[pose](ph),J=bones(q,9.5),K=k*1.16;const c=art?.cell('guard',cellOf(pose,ph));g.save();g.globalAlpha*=alpha;g.fillStyle='rgba(0,0,0,.34)';g.beginPath();g.ellipse(X,Y+1.5*k,22*k,5*k,0,0,7);g.fill();g.translate(X,Y);g.scale(K*dir,K);g.lineCap='round';g.lineJoin='round';
  if(c){const u=128/(c.foot[1]);g.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,-c.foot[0]*u,-c.foot[1]*u,c.w*u,c.h*u);g.restore();return;}
  const O={sk:'#a8683c',shirt:'#8a5330',pants:'#7c1f1a',shoe:'#6a4420',pad:'#e0a92e',band:'#e0a92e',w:13.5},[hx,hy]=J.head;
  for(let i=0;i<11;i++){const a=(-78+i*15.6)*D2R,l=30-Math.abs(i-5)*1.6,cx=hx,cy=hy-4;g.save();g.translate(cx,cy);g.rotate(a+.03*S(G.T*5+i));const co=['#1f8a4a','#d2352a','#1c7fae','#e8b32c'][i%4];g.fillStyle=OL;g.beginPath();g.ellipse(0,-l*.62,4.6,l*.5,0,0,7);g.fill();g.fillStyle=co;g.beginPath();g.ellipse(0,-l*.62,3.6,l*.46,0,0,7);g.fill();g.strokeStyle=tint(co,.45);g.lineWidth=.9;g.beginPath();g.moveTo(0,-l*.2);g.lineTo(0,-l*1.05);g.stroke();g.fillStyle='#fff3c0';g.beginPath();g.arc(0,-l*.98,1.7,0,7);g.fill();g.restore();}
  leg(g,J.L,O,true);armOf(g,J.A,{...O,shirt:O.sk},true);leg(g,J.R,O,false);torso(g,J,O);
  const h=J.hip;g.fillStyle=OL;g.beginPath();g.moveTo(h[0]-12,h[1]-3);g.lineTo(h[0]+12,h[1]-3);g.lineTo(h[0]+14,h[1]+17);g.lineTo(h[0]-14,h[1]+17);g.fill();for(let i=0;i<6;i++){g.fillStyle=i%2?'#b52a20':'#e0a92e';g.fillRect(h[0]-11+i*3.8,h[1]-1,3.4,16);}g.fillStyle='#f0c850';g.fillRect(h[0]-12,h[1]-4,24,4);
  const n=J.top;for(const [r,cc] of [[13,'#6a3c08'],[11.6,'#e6b43a'],[7.4,'#1c7fae'],[5.4,'#e6b43a']]){g.fillStyle=cc;g.beginPath();g.ellipse(n[0],n[1]+1,r,r*.62,0,0,PI);g.fill();}
  // the mask
  g.save();g.translate(hx,hy);const mg=g.createLinearGradient(-9,-12,9,12);mg.addColorStop(0,'#f6d878');mg.addColorStop(.5,'#c8882a');mg.addColorStop(1,'#6e3f0c');g.beginPath();g.moveTo(-10,-11);g.lineTo(10,-11);g.lineTo(11,1);g.quadraticCurveTo(8,12,0,13.5);g.quadraticCurveTo(-8,12,-11,1);g.closePath();g.fillStyle=mg;g.fill();g.lineWidth=1.8;g.strokeStyle='#2c1604';g.stroke();g.fillStyle='#1a0a04';for(const s of [-1,1]){g.beginPath();g.moveTo(s*1.8,-3);g.lineTo(s*8.4,-6);g.lineTo(s*7.6,-1.2);g.lineTo(s*2.4,-.4);g.fill();}g.fillStyle='#ff5a22';for(const s of [-1,1]){g.beginPath();g.arc(s*5,-2.8,1.2,0,7);g.fill();}g.fillStyle='#8a4c10';g.beginPath();g.moveTo(-1.6,-4);g.lineTo(1.6,-4);g.lineTo(2.8,3);g.lineTo(-2.8,3);g.fill();g.fillStyle='#1a0a04';g.fillRect(-6,5.4,12,3.6);g.fillStyle='#fff6da';for(let i=0;i<5;i++)g.fillRect(-5.4+i*2.2,5.4,1.7,1.9);g.fillStyle='#1c7fae';g.fillRect(-10,-13.5,20,4);g.fillStyle='#e6b43a';g.fillRect(-10,-14.6,20,1.6);g.restore();
  armOf(g,J.B,{...O,shirt:O.sk},false);g.restore();}
 return {person,guard,host,beast,skin,POSE,bones};}

// six small animals, white on the team's dark colour (100 x 100)
function drawBeast(g,T){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(50,52,47,0,7);g.fill();g.fillStyle=T.dk;g.beginPath();g.arc(50,50,45,0,7);g.fill();g.lineWidth=5;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.strokeStyle='#fff';g.lineCap='round';g.lineJoin='round';const p=f=>{g.beginPath();f();g.fill();},E=(x,y,a,b,r=0)=>p(()=>g.ellipse(x,y,a,b,r,0,7)),D=(x,y,r)=>{g.fillStyle=T.dk;E(x,y,r,r);g.fillStyle='#fff';};
 switch(T.beast){
  case 'jaguar':E(50,54,25,22);p(()=>{g.moveTo(27,46);g.lineTo(26,22);g.lineTo(44,33);});p(()=>{g.moveTo(73,46);g.lineTo(74,22);g.lineTo(56,33);});D(40,50,4.5);D(60,50,4.5);g.fillStyle=T.dk;p(()=>{g.moveTo(44,59);g.lineTo(56,59);g.lineTo(50,66);});for(const [a,b] of [[33,60],[31,68],[67,60],[69,68],[50,38]])D(a,b,2.2);break;
  case 'fish':p(()=>{g.moveTo(12,52);g.quadraticCurveTo(40,28,72,48);g.lineTo(90,32);g.lineTo(84,52);g.lineTo(90,72);g.lineTo(72,58);g.quadraticCurveTo(40,76,12,52);});p(()=>{g.moveTo(42,38);g.lineTo(58,24);g.lineTo(62,42);});D(28,48,3.6);g.strokeStyle=T.dk;g.lineWidth=3;g.beginPath();g.moveTo(14,55);g.lineTo(32,57);g.moveTo(42,44);g.quadraticCurveTo(38,52,42,62);g.stroke();break;
  case 'monkey':E(50,50,23,24);E(25,48,10,11);E(75,48,10,11);g.fillStyle=T.dk;p(()=>{g.ellipse(50,46,15,11,0,0,7);});g.fillStyle='#fff';E(43,45,5,6);E(57,45,5,6);D(43,46,2.4);D(57,46,2.4);g.strokeStyle=T.dk;g.lineWidth=3.6;g.beginPath();g.arc(50,58,10,.3,PI-.3);g.stroke();D(47,56,1.6);D(53,56,1.6);break;
  case 'iguana':p(()=>{g.moveTo(16,44);g.quadraticCurveTo(24,28,44,34);g.quadraticCurveTo(74,40,84,72);g.quadraticCurveTo(66,56,54,62);g.lineTo(58,76);g.lineTo(48,76);g.lineTo(44,62);g.quadraticCurveTo(34,64,32,54);g.quadraticCurveTo(20,56,16,44);});for(let i=0;i<6;i++)p(()=>{const x=30+i*8.5,y=34+i*3.6;g.moveTo(x-4,y+4);g.lineTo(x+3,y-12);g.lineTo(x+6,y+6);});D(27,42,3);break;
  case 'parrot':p(()=>{g.moveTo(34,30);g.quadraticCurveTo(52,10,66,32);g.quadraticCurveTo(76,56,62,88);g.quadraticCurveTo(38,78,36,52);});p(()=>{g.moveTo(36,28);g.quadraticCurveTo(16,30,22,50);g.quadraticCurveTo(28,42,38,44);});D(46,32,4);g.strokeStyle=T.dk;g.lineWidth=3.4;g.beginPath();g.moveTo(62,42);g.quadraticCurveTo(48,54,54,74);g.stroke();break;
  default:g.lineWidth=11;g.beginPath();g.moveTo(24,76);g.bezierCurveTo(90,84,84,56,50,54);g.bezierCurveTo(18,52,22,24,56,28);g.stroke();E(64,28,12,8.5,.15);D(67,26,2.6);g.strokeStyle='#ff5a4a';g.lineWidth=3;g.beginPath();g.moveTo(76,30);g.lineTo(86,29);g.stroke();}}
Object.assign(exports,{makePeople,POSE,SHEET,TEAM,drawBeast,tint});
