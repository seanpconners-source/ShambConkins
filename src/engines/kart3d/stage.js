// The 3D picture of the kart game: Boulder Run's WebGL2 renderer (sun shadows, gloss, haze) under the game's own 2D canvas, one or two views.
//   const St=createStage(s,cv); await St.load(); St.setCourse(course); St.setKarts([{color,label}]); St.face(i,id,mood); per frame: St.tick(dt);
//   St.size(W,H); St.view(rect,{eye,target,up,fov},scene); St.project(P) -> {x,y,w} on the 2D canvas for the view drawn last.
// Everything the game hands over is in track units (10 = 1 m); the picture works in metres.
const S=require('src/engines/trun/skel.js'),GR=require('src/engines/trun/render.js');
const T=require('src/engines/kart3d/track.js'),{buildWorld,U}=require('src/engines/kart3d/world.js'),{THEMES}=require('src/engines/kart3d/themes.js'),{kartMeshes,helmetArt,mixHex,HEAD}=require('src/engines/kart3d/karts.js'),{makeHazArt}=require('src/engines/kart3d/hazart.js'),X=require('src/engines/kart3d/tex.js');
const HF=require('src/headFacts.js'),HE=require('src/engines/gameshow/heads.js');
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v;
// particle pictures, 4 x 4 of 128 px
const TILE={glow:0,spark:1,smoke:2,star:3,boom:4,shadow:5,ring:6,flame:7,streak:8,drop:9,leaf:10,flake:11,confetti:12,wind:13,bolt:14,mark:15};
function atlas(){return X.mk(512,512,g=>{const cell=(n,f)=>{g.save();g.translate((n%4)*128+64,Math.floor(n/4)*128+64);g.beginPath();g.rect(-63,-63,126,126);g.clip();f();g.restore();},rad=(st,r=62)=>{const q=g.createRadialGradient(0,0,0,0,0,r);for(const [o,c] of st)q.addColorStop(o,c);g.fillStyle=q;g.fillRect(-64,-64,128,128);};
 cell(0,()=>rad([[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.6)'],[1,'rgba(255,255,255,0)']]));
 cell(1,()=>{rad([[0,'rgba(255,255,255,1)'],[.12,'rgba(255,255,255,.7)'],[.4,'rgba(255,255,255,0)']]);g.fillStyle='#fff';for(const r of [0,PI/2]){g.save();g.rotate(r);g.beginPath();g.moveTo(-60,0);g.quadraticCurveTo(0,-6,60,0);g.quadraticCurveTo(0,6,-60,0);g.fill();g.restore();}});
 cell(2,()=>{for(let k=0;k<9;k++){const a=k*2.4,r=k?25:0,x=Math.cos(a)*r,y=Math.sin(a)*r,q=g.createRadialGradient(x,y,0,x,y,34);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(-64,-64,128,128);}});
 cell(3,()=>{g.fillStyle='#ffe23a';g.strokeStyle='#c87a10';g.lineWidth=5;g.lineJoin='round';g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,r=i%2?24:56;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.closePath();g.fill();g.stroke();});
 cell(4,()=>{for(const [r,c] of [[60,'#ff4a1a'],[46,'#ffa02a'],[30,'#fff2a0']]){g.fillStyle=c;g.beginPath();for(let i=0;i<22;i++){const a=i/22*TAU,q=i%2?r*.66:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q);}g.fill();}});
 cell(5,()=>rad([[0,'rgba(0,0,0,.72)'],[.5,'rgba(0,0,0,.46)'],[1,'rgba(0,0,0,0)']]));
 cell(6,()=>{g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.arc(0,0,52,0,7);g.stroke();});
 cell(7,()=>rad([[0,'rgba(255,255,230,1)'],[.3,'rgba(255,210,90,.95)'],[.65,'rgba(255,90,20,.45)'],[1,'rgba(255,40,0,0)']]));
 cell(8,()=>{const q=g.createLinearGradient(0,-60,0,60);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.ellipse(0,0,7,60,0,0,7);g.fill();});
 cell(9,()=>{g.fillStyle='#fff';g.beginPath();g.moveTo(0,-50);g.quadraticCurveTo(34,6,0,46);g.quadraticCurveTo(-34,6,0,-50);g.fill();});
 cell(10,()=>{g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,50,20,.5,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=4;g.beginPath();g.moveTo(-42,-24);g.lineTo(42,24);g.stroke();});
 cell(11,()=>rad([[0,'rgba(255,255,255,1)'],[.4,'rgba(255,255,255,.85)'],[.7,'rgba(255,255,255,0)']]));
 cell(12,()=>{g.fillStyle='#fff';g.fillRect(-34,-20,68,40);});
 cell(13,()=>{g.strokeStyle='rgba(255,255,255,.9)';g.lineCap='round';g.lineWidth=6;for(const y of [-30,0,30]){g.beginPath();g.moveTo(-50+Math.abs(y)*.6,y);g.lineTo(50-Math.abs(y)*.3,y);g.stroke();}});
 cell(14,()=>{g.fillStyle='#fff6a0';g.beginPath();for(const [x,y] of [[-6,-58],[24,-58],[8,-14],[30,-14],[-16,58],[-2,4],[-26,4]])g.lineTo(x,y);g.fill();});
 cell(15,()=>{g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.arc(0,0,50,0,7);g.stroke();g.lineWidth=5;g.beginPath();g.arc(0,0,30,0,7);g.stroke();for(let i=0;i<4;i++){g.save();g.rotate(i*PI/2);g.fillStyle='#fff';g.fillRect(-4,-62,8,26);g.restore();}});});}
const uvOf=t=>{const x=(t%4)*.25,y=Math.floor(t/4)*.25,e=.004;return [x+e,y+e,x+.25-e,y+.25-e];};
const mul=(a,b)=>S.mul(a,b,new Float32Array(16));
const mat=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{// T * Ry * Rx * Rz * S
 const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz),m00=c*e+d*b*f,m01=-c*f+d*b*e,m02=d*a,m10=a*f,m11=a*e,m12=-b,m20=-d*e+c*b*f,m21=d*f+c*b*e,m22=c*a;
 return new Float32Array([m00*sx,m10*sx,m20*sx,0,m01*sy,m11*sy,m21*sy,0,m02*sz,m12*sz,m22*sz,0,x,y,z,1]);};
const ID=mat(0,0,0),LN=v=>Math.pow(v,2.2);// tints work on linear light
// Boulder Run's trees are made for a camera a few steps away; here dozens stand along the road, so their trunks (and big rocks) are redrawn with
// far fewer triangles: corners closer together than a hand's breadth become one
function lighten(P){const vb=P.vb,old=P.ib,out=[],models={};for(const [n,m] of Object.entries(P.models)){const h=m.hi[1]-m.lo[1],groups=[];for(const g of m.groups){const first=out.length,bark=/bark/.test(g.tex),rock=/rocks/.test(g.tex);let cell=g.count>2400&&bark?h*.034:g.count>1200&&rock?h*.09:0;
   const put=cell=>{const q=[];if(!cell){for(let i=g.first;i<g.first+g.count;i++)q.push(old[i]);return q;}const id=new Map(),of=v=>{const o=v*8,k=Math.round(vb[o]/cell)+','+Math.round(vb[o+1]/(cell*2.2))+','+Math.round(vb[o+2]/cell);let r=id.get(k);if(r===undefined)id.set(k,r=v);return r;};for(let i=g.first;i<g.first+g.count;i+=3){const a=of(old[i]),b=of(old[i+1]),c=of(old[i+2]);if(a!==b&&b!==c&&a!==c)q.push(a,b,c);}return q;};
   let q=put(cell);for(let k=0;k<4&&cell&&q.length>2700;k++){cell*=1.3;q=put(cell);}for(const v of q)out.push(v);groups.push({...g,first,count:out.length-first});}models[n]={...m,groups};}return {...P,models,ib:new Uint32Array(out)};}
class Batch{constructor(R,max){this.R=R;this.max=max;this.P=new Float32Array(max*12);this.U=new Float32Array(max*8);this.C=new Uint8Array(max*16);this.N=new Float32Array(max*12);for(let i=1;i<this.N.length;i+=3)this.N[i]=1;this.I=new Uint16Array(max*6);for(let i=0;i<max;i++)this.I.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);this.n=0;this.m=null;}
 // middle p (m), half axes a and b, picture, colour 0..1
 quad(p,a,b,uv,c){if(this.n>=this.max)return;const i=this.n++,P=this.P,V=this.U,C=this.C,o=i*12;for(let k=0;k<4;k++){const u=k===1||k===2?1:-1,v=k>1?1:-1,q=o+k*3;P[q]=p[0]+a[0]*u+b[0]*v;P[q+1]=p[1]+a[1]*u+b[1]*v;P[q+2]=p[2]+a[2]*u+b[2]*v;V[i*8+k*2]=u>0?uv[2]:uv[0];V[i*8+k*2+1]=v>0?uv[1]:uv[3];const z=i*16+k*4;C[z]=clamp(c[0]*255,0,255);C[z+1]=clamp(c[1]*255,0,255);C[z+2]=clamp(c[2]*255,0,255);C[z+3]=clamp((c[3]??1)*255,0,255);}}
 bill(p,w,h,tile,c,cam,rot=0){const cs=Math.cos(rot),sn=Math.sin(rot),r=cam.R,u=cam.U;this.quad(p,[0,1,2].map(k=>(r[k]*cs+u[k]*sn)*w),[0,1,2].map(k=>(u[k]*cs-r[k]*sn)*h),uvOf(tile),c);}
 draw(o){if(!this.n)return;const n=this.n,a={pos:this.P.subarray(0,n*12),nrm:this.N.subarray(0,n*12),uv:this.U.subarray(0,n*8),col:this.C.subarray(0,n*16),idx:this.I.subarray(0,n*6)};if(!this.m)this.m=this.R.mesh(a,{dynamic:true});else this.R.update(this.m,a);this.R.draw(this.m,ID,o);this.n=0;}}
function createStage(s,cv){
 const frame=cv.parentElement,glc=document.createElement('canvas');glc.style.cssText='position:absolute;pointer-events:none;z-index:0';const keep=[cv.style.position,cv.style.zIndex,frame.style.position,cv.style.background];
 const R=GR.createRenderer(glc);if(!R)return null;frame.style.position='relative';cv.style.position='relative';cv.style.zIndex='1';cv.style.background='transparent';frame.insertBefore(glc,cv);
 s.cleanup(()=>{R.destroy();glc.remove();[cv.style.position,cv.style.zIndex,frame.style.position,cv.style.background]=keep;});
 const {USER_PORTRAITS:UP,assetBytes}=require('src/data/userPortraits.js'),{gunzip}=require('src/engines/doom/wad.js');
 const pics={},pic=n=>pics['kart:'+n]||null;// the owner's pictures, loaded before a course is built
 const M=kartMeshes(R),haz=makeHazArt(R),tAtlas=R.texture(atlas(),{mips:true}),tBox=R.texture(X.box(),{mips:true});
 const NS=new Set([M.trim,M.steer,M.neck,M.rim,M.face,M.handsUp,M.handsWheel,M.boxEdge,M.coin]);// too small to matter in a shadow
 const A=new Batch(R,900),B=new Batch(R,1400),SH=new Batch(R,90),SK=new Batch(R,420);
 const St={R,glc,TILE,time:0,W:1,H:1,k:1,course:null,world:null,theme:null,karts:[],res:1,low:(navigator.deviceMemory||8)<=3};let props=null,slow=0,rect={x:0,y:0,w:1,h:1},cam=null,VP=new Float32Array(16),seed=1;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
 St.load=async(names=[])=>{try{const u=UP['trun:props'];if(u&&!props){const u8=await gunzip(await assetBytes(u)),dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),jl=dv.getUint32(4,true),J=JSON.parse(new TextDecoder().decode(u8.subarray(8,8+jl)));let off=8+jl;while(off%4)off++;const blob=u8.slice(off).buffer,P={models:J.models,vb:new Float32Array(blob,J.vb,J.verts*8),ib:new Uint32Array(blob,J.ib,(blob.byteLength-J.ib)/4),tex:{}},set=new Set();for(const m of Object.values(J.models))for(const g of m.groups)set.add(g.tex);await Promise.all([...set].map(n=>img(UP[n]).then(im=>{if(im)P.tex[n]=R.texture(im,{mips:true});})));props=lighten(P);}}catch(e){console.warn('kart props',e);}
  await Promise.all(names.filter(n=>UP['art:kart:'+n]&&!pics['kart:'+n]).map(n=>img(UP['art:kart:'+n]).then(im=>{if(im)pics['kart:'+n]=im;})));return St;};
 const img=u=>new Promise(r=>{if(!u)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u;});St.img=img;
 St.setCourse=c=>{if(St.world){St.world.free();St.world=null;}const th=THEMES[c.theme]||THEMES.rainbow;St.course=c;St.theme=th;St.world=buildWorld(R,c,th,{props,pic,low:St.low});St.night=!!th.light.night;SK.n=0;skids.length=0;const l=Math.hypot(...th.light.sun);St.sun=th.light.sun.map(v=>v/l);St.gumTint=(th.kerb?X.hx(th.kerb[1]):[255,90,170]).map(v=>LN(v/255));air.length=0;};
 // ---- who drives
 const helmTex=[],faces=[];
 St.setKarts=list=>{for(const t of helmTex)R.freeTexture(t);helmTex.length=0;for(const f of faces)if(f)R.freeTexture(f.tex);faces.length=0;St.karts=list.map((k,i)=>{const rgb=X.hx(k.color).map(v=>LN(v/255)),dk=X.hx(mixHex(k.color,'#101018',.42)).map(v=>LN(v/255));helmTex[i]=R.texture(helmetArt(k.color,k.label||String(i+1),pic('helmet-'+(i%8+1))),{mips:true});return {tint:[...rgb,1],suit:[...dk,1],look:{yaw:0,to:0,t:0,next:1.5+Math.random()*4,tw:0},id:k.id,mood:'normal'};});};
 const FC=192;
 // the face in the helmet: the character's picture with the face filling the window
 St.face=(i,id,mood='normal',player=-1)=>{const K=St.karts[i];if(!K)return;let f=faces[i];if(!f){const c=document.createElement('canvas');c.width=c.height=FC;faces[i]=f={c,g:c.getContext('2d'),tex:R.texture(c,{mips:true}),key:'',tries:0};}
  const key=id+'|'+mood+'|'+f.ok;if(f.key===key&&f.ok)return;if(!f.ok&&f.tries++>400)return;const g=f.g;g.clearRect(0,0,FC,FC);g.fillStyle='#c89a78';g.fillRect(0,0,FC,FC);let ok=false;
  for(const m of [mood,'normal'])if(HF.headFacts(id,m)){if(HE.headAt(g,id,m,FC/2,FC*1.0,FC*.86,0,{skull:false})){ok=true;break;}}
  if(!ok){g.fillStyle='#e8c09a';g.fillRect(0,0,FC,FC);if(player>=0)s.sprite(g,player,FC/2,FC/2,FC*1.2,{exact:true,still:true,noBadge:true});else{const c=f.alt;if(c)g.drawImage(c,-FC*.14,-FC*.1,FC*1.28,FC*1.28);else if(!f.asked){f.asked=1;try{const u=require('src/assets.js').portraitURL(id,'normal');if(u){const im=new Image();if(/^https?:/.test(u))im.crossOrigin='anonymous';im.onload=()=>{f.alt=im;f.ok=false;f.key='';};im.src=u;}}catch{}}if(!c){g.font=`${FC*.8}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(require('src/characters.js').character(id)?.icon||'🙂',FC/2,FC*.55);}}ok=!HF.headFacts(id,'normal')&&(player>=0||!!f.alt);}
  f.ok=ok;f.key=id+'|'+mood+'|'+ok;try{R.retexture(f.tex,f.c);}catch{f.ok=true;/* a picture from another site the browser won't hand over: a plain face */g.fillStyle='#e8c09a';g.fillRect(0,0,FC,FC);const c=document.createElement('canvas');c.width=c.height=FC;f.c=c;f.g=c.getContext('2d');f.g.fillStyle='#e8c09a';f.g.fillRect(0,0,FC,FC);R.retexture(f.tex,c);}};
 St.faceOf=i=>faces[i]?.c||null;
 // ---- time
 const skids=[],air=[];
 St.tick=(dt,real=dt)=>{St.time+=dt;if(real>1/36)slow=Math.min(240,slow+1);else slow=Math.max(0,slow-.3);if(slow>45&&St.res>.56){St.res-=.12;slow=0;}
  for(let i=skids.length-1;i>=0;i--)if((skids[i].t-=dt)<=0)skids.splice(i,1);};
 St.size=(W,H)=>{St.W=W;St.H=H;const st=glc.style,L=(cv.offsetLeft||0)+'px',Tt=(cv.offsetTop||0)+'px';if(st.left!==L)st.left=L;if(st.top!==Tt)st.top=Tt;const cw=cv.clientWidth+'px',ch=cv.clientHeight+'px';if(st.width!==cw)st.width=cw;if(st.height!==ch)st.height=ch;St.k=Math.min(1.75,window.devicePixelRatio||1)*St.res;};
 St.show=v=>{glc.style.display=v?'block':'none';};
 St.lost=()=>R.lost;
 // looking about: turning round to see who is behind (often), at the camera when the race is over
 St.look=(i,k,dt,{behind=0,camSide=0}={})=>{const L=St.karts[i]?.look;if(!L)return;const busy=k.spin>0||k.tumble>0||k.falling>0||k.bullet>0;
  if(k.finished||k.greet){L.to=camSide||.4;L.tw=0;}
  else if(busy){L.to=0;L.tw=0;}
  else if(L.t>0){L.t-=dt;if(L.t<=0){L.to=0;L.tw=0;L.next=(k.human?2.6:3)+rand()*4;}}
  else{L.next-=dt*(behind?2.6:1);if(L.next<=0||k.wantLook>0){const sd=behind||(rand()<.5?1:-1);L.to=sd*(2.25+rand()*.45);L.tw=1;L.t=.95+rand()*.75;k.wantLook=0;}else L.to=-(k.steer||0)*-.42;}
  const sp=L.tw?9:7;L.yaw+=(L.to-L.yaw)*Math.min(1,dt*sp);};
 // ---- a kart: its matrix in track units (particles ask for it), then in metres
 const rot=(P,Q,a)=>{const c=Math.cos(a),d=Math.sin(a);return [[P[0]*c+Q[0]*d,P[1]*c+Q[1]*d,P[2]*c+Q[2]*d],[Q[0]*c-P[0]*d,Q[1]*c-P[1]*d,Q[2]*c-P[2]*d]];};
 St.pose=k=>{let F=k.F,N=k.N,Rr=k.R;if(k.visYaw)[F,Rr]=rot(F,Rr,k.visYaw);if(k.trick>0&&k.trick<1)[N,Rr]=rot(N,Rr,k.trick*TAU);if(k.tumble>0)[F,N]=rot(F,N,(1-k.tumble/1.35)*TAU);
  // lean: into a drift, nose up on a boost, a little life on the springs
  if(!k.ghost&&!k.air){const lean=(k.drift?k.drift*.11:(k.steer||0)*.045);if(lean)[N,Rr]=rot(N,Rr,-lean);const up=k.boostT>0?.07:k.v<60?0:.012*Math.sin(St.time*31+k.i*2);if(up)[F,N]=rot(F,N,up);}
  const sc=k.shrink>0?.55:1,sy=k.squash>0?.35:1;k._M=new Float32Array([F[0]*sc,F[1]*sc,F[2]*sc,0,N[0]*sc*sy,N[1]*sc*sy,N[2]*sc*sy,0,Rr[0]*sc,Rr[1]*sc,Rr[2]*sc,0,k.P2[0],k.P2[1],k.P2[2],1]);const m=k._M.slice();for(let i=0;i<16;i++)if(i%4<3)m[i]*=U;k._W=m;return m;};
 const hsv=(h,q,v)=>{const f=n=>{const k=(n+h*6)%6;return v-v*q*Math.max(0,Math.min(k,4-k,1));};return [f(5),f(3),f(1)];};
 const pt=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
 function kartParts(k,emit0,far=false){const FAR=far;const emit=(q,M4,o)=>emit0(FAR&&q.lo||q,M4,o);const m=k._W,K=St.karts[k.i];if(!K)return;const star=k.star>0||k.frenzy>0?hsv((St.time*2.2+k.i*.2)%1,.55,1.25):null,al=k.ghost?.42*(k.fade??1):1,o=al<1?{alpha:al,blend:1}:{},wh=star?[...star,1]:[1,1,1,1];
  if(k.bullet>0){emit(M.bullet,mul(m,mat(0,0,0,0,0,0,1.15)),{...o,gloss:.8});return;}
  emit(M.paint,m,{...o,tint:star?[...star,1]:K.tint,gloss:.5});emit(M.trim,m,{...o,tint:wh,gloss:.25});
  const st=-(k.drift?k.drift*-.3:(k.steer||0)*.42),hv=(k.glue||0)*PI/2,spin=-(k.dist||0)/4;
  for(const [x,y,z,r,w,fr] of [[8.6,3.5,8.4,3.5,5.6,1],[8.6,3.5,-8.4,3.5,5.6,1],[-8.4,4.3,8.8,4.3,7.4,0],[-8.4,4.3,-8.8,4.3,7.4,0]]){const a=mat(x,y-(hv>.1?.8:0),z,hv*(z>0?1:-1),fr?-st:0,0),b=mat(0,0,0,0,0,spin/(r/4),r,r,w);emit(M.wheel,mul(mul(m,a),b),{...o,tint:wh});}
  // the driver: twisting with the look, leaning with the wheel
  const L=K.look,up=k.trick>0||k.cheer||k.finished&&(k.place||9)<=3,sway=clamp(-(k.steer||0)*.13+(k.drift||0)*-.1,-.3,.3)+(k.spin>0?Math.sin(St.time*16)*.16:0),D=mul(m,mul(mat(-2.4,6.6,0,-sway,0,0),mat(2.4,-6.6,0)));
  emit(M.body,D,{...o,tint:star?[...star,1]:K.suit});if(!far)emit(M.neck,D,o);
  if(up){const b=mul(D,mat(0,Math.abs(Math.sin(St.time*9+k.i))*1,0));emit(M.armsUp,b,{...o,tint:star?[...star,1]:K.suit});emit(M.handsUp,b,o);}else{emit(M.armsWheel,D,{...o,tint:star?[...star,1]:K.suit});emit(M.handsWheel,D,o);}
  if(!far)emit(M.steer,mul(m,mul(mat(3.9,10.4,0,0,0,-.95),mat(0,0,0,0,(k.steer||0)*.9,0))),o);
  const bob=k.spin>0?.25:0,h=mul(D,mat(HEAD[0],HEAD[1]+Math.sin(St.time*7+k.i)*.12,HEAD[2],bob*Math.sin(St.time*14),-L.yaw,L.tw?-.03:-.05+(k.boostT>0?.1:0)));
  k._head={P:[0,1,2].map(q=>k._M[q]*HEAD[0]+k._M[4+q]*(HEAD[1])+k._M[12+q]),size:8};
  emit(M.helmet,h,{...o,tex:helmTex[k.i],gloss:.32,tint:wh});emit(M.rim,h,{...o,tint:wh});if(faces[k.i])emit(M.face,h,{...o,tex:faces[k.i].tex,unlit:.62});
  if(k.glide)emit(M.glider,m,{...o,tint:wh});
  if(k.balloons>0&&St.battle){const cs=[[1,.25,.25],[1,.85,.2],[.25,.6,1]];for(let b=0;b<k.balloons;b++){const f=b-(k.balloons-1)/2;emit(M.balloon,mul(m,mat(-13+Math.sin(St.time*3+b)*1.1,31+Math.abs(f)*-1.4,f*11,f*.16,0,.12)),{tint:[...cs[b],1],gloss:.7});}}
  const it=k.frenzy>0?null:k.items?.[0];if(it&&!k.ghost){const sh=it.id==='shell3'||it.id==='green'?M.green:it.id==='red'?M.red:it.id==='blue'?M.blue:null;if(sh){const n=it.id==='shell3'?it.n:1;for(let q=0;q<n;q++){const a=n>1?St.time*5+q*TAU/3:PI;emit(sh,mul(m,mat(n>1?Math.cos(a)*20:-19,1,n>1?Math.sin(a)*20:0,0,St.time*8,0,.68)),{gloss:.5});}}else if(it.id==='banana'||it.id==='banana3'){for(let q=0;q<(it.id==='banana3'?it.n:1);q++)emit(M.banana,mul(m,mat(-18-q*11,0,0,0,q,0,.72)),{});}else if(it.id==='bomb')emit(M.bomb,mul(m,mat(-19,0,0,0,0,0,.62)),{});}
  if(k.lakitu>0)emit(M.drone,mul(m,mat(0,46+Math.sin(St.time*4)*1.5,0,0,0,0,1.05)),{gloss:.4});}
 // glows, smoke and flames around a kart
 function kartFx(k,c){const m=k._W;if(k.ghost||!m)return;if(k.boostT>0||k.bullet>0){const big=k.boostT>.9||k.bullet>0?1.25:1;for(const z of k.bullet>0?[0]:[-3.6,3.6])for(let q=0;q<3;q++)B.bill(pt(m,-16.5-q*2.6*big,k.bullet>0?10:9.2+q*.4,z),(.42-q*.09)*big*(k.bullet>0?2:1),(.42-q*.09)*big*(k.bullet>0?2:1),TILE.flame,[1,1,1,.95-q*.2],c,St.time*20+q);}
  if(k.drift&&k.spark>0){const col=[0,[.35,.72,1],[1,.6,.15],[.95,.35,1]][k.spark];for(const z of [-8.8,8.8]){B.bill(pt(m,-11,1.6,z),.62,.62,TILE.glow,[...col,.75],c);B.bill(pt(m,-11.4,1.4,z),.5+Math.random()*.35,.5+Math.random()*.35,TILE.spark,[...col,1],c,Math.random()*3);}}
  if(k.star>0)for(let q=0;q<3;q++){const a=St.time*6+q*2.1;B.bill(pt(m,Math.cos(a)*13,10+Math.sin(a*1.7)*8,Math.sin(a)*12),.4,.4,TILE.spark,[1,1,.7,1],c,a);}
  if(St.night&&!k.ghost)for(const z of [-4.6,4.6])B.bill(pt(m,15,4.8,z),.55,.55,TILE.glow,[1,.95,.75,.5],c);}
 // ---- one view
 St.view=(r,ca,scene)=>{if(R.lost||!St.world)return;rect=r;const k=St.k,W=Math.max(2,Math.round(St.W*k)),H=Math.max(2,Math.round(St.H*k)),L=St.theme.light,wd=St.world,c=St.course;
  const eye=ca.eye.map(v=>v*U),tg=ca.target.map(v=>v*U),up=ca.up,view=GR.lookAt(eye,tg,up),proj=GR.perspective(ca.fov,r.w/r.h,.25,Math.max(900,L.far*1.8));S.mul(proj,view,VP);cam={E:eye,R:[view[0],view[4],view[8]],U:[view[1],view[5],view[9]],F:[-view[2],-view[6],-view[10]],tanY:Math.tan(ca.fov/2),tanX:Math.tan(ca.fov/2)*r.w/r.h};St.VP=VP;
  const seen=(x,y,z,rr)=>{const a=x-eye[0],b=y-eye[1],d=z-eye[2],f=a*cam.F[0]+b*cam.F[1]+d*cam.F[2];if(f<-rr||f>L.far*1.12+rr)return false;const q=Math.abs(a*cam.R[0]+b*cam.R[1]+d*cam.R[2]),v=Math.abs(a*cam.U[0]+b*cam.U[1]+d*cam.U[2]);return q<Math.max(f,0)*cam.tanX+rr*1.35&&v<Math.max(f,0)*cam.tanY+rr*1.35;};St.seen=seen;
  const list=[],push=(m,M4,o={})=>list.push([m,M4,o]);
  for(const q of scene.karts){if(q.falling>1.05||q.lakitu>0&&scene.blink)continue;St.pose(q);const p=q.P2;if(!seen(p[0]*U,p[1]*U,p[2]*U,4.5)){q._head=null;continue;}if(q.i!==scene.view&&Math.hypot(p[0]*U-eye[0],p[1]*U-eye[1],p[2]*U-eye[2])<3.2){q._head=null;continue;}kartParts(q,push,q.i!==scene.view&&Math.hypot(p[0]*U-eye[0],p[1]*U-eye[1],p[2]*U-eye[2])>30);}
  const nKart=list.length;
  // hazards
  for(const h of scene.hazards||[]){const q=h.parts[0];if(!q||!seen(q.G[0]*U,q.G[1]*U,q.G[2]*U,h.kind==='train'?90:26))continue;if(h.kind==='axe'){h.C=T.point(c,h.s,h.mid||0,0);h.span=h.mid?1:0;}if(h.kind==='gum')h.tint=[...St.gumTint,1];haz(h,St.time,push,fx);}
  function fx(kind,p,a,col,u,t){if(kind==='glow')B.bill(p,a,a,TILE.glow,col,cam);
   else if(kind==='mark'){const rr=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]];SH.quad([p[0]+u[0]*.16,p[1]+u[1]*.16,p[2]+u[2]*.16],t.map(v=>v*a),rr.map(v=>v*a),uvOf(TILE.mark),col);}
   else if(kind==='smoke')for(let i=0;i<3;i++){const q=(St.time*.9+i*.33)%1;A.bill([p[0]+Math.sin(i*4+St.time)*.3,p[1]+q*3,p[2]+Math.cos(i*3)*.3],(.6+q*1.6)*a,(.6+q*1.6)*a,TILE.smoke,[.85,.85,.88,.5*(1-q)],cam,i);}
   else if(kind==='dust')for(let i=0;i<8;i++){const q=i/8*TAU;A.bill([p[0]+Math.cos(q)*2.4,p[1]+.6,p[2]+Math.sin(q)*2.4],1.1,1.1,TILE.smoke,[.9,.86,.8,.6],cam,i);}
   else if(kind==='splash')for(let i=0;i<9;i++){const q=(St.time*1.6+i*.11)%1,w=i*.7;A.bill([p[0]+Math.cos(w)*2*q,p[1]+3.4*q*(1-q)*2,p[2]+Math.sin(w)*2*q],.5,.5,TILE.drop,[.85,.96,1,.9*(1-q)],cam);}
   else if(kind==='fire')for(let i=0;i<9;i++){const q=((St.time*1.7+i*.111)%1),z=q*6.4*a;B.bill([p[0]+col[0]*z+Math.sin(i*5+St.time*9)*.25,p[1]+col[1]*z,p[2]+col[2]*z+Math.cos(i*4+St.time*8)*.25],1.25-q*.6,1.4-q*.6,TILE.flame,[1,1,1,(1-q)*.95],cam,i+St.time*3);}
   else if(kind==='boom'){const s2=(1+a*1.4)*col;B.bill([p[0]+u[0]*1.5,p[1]+u[1]*1.5,p[2]+u[2]*1.5],s2,s2,TILE.boom,[1,1,1,1-a],cam,a*2);B.bill([p[0]+u[0]*1.5,p[1]+u[1]*1.5,p[2]+u[2]*1.5],s2*1.5,s2*1.5,TILE.glow,[1,.6,.2,1-a],cam);}
   else if(kind==='warn'){for(const q of [-1,1])B.bill([p[0]+q*0,p[1]+3.6,p[2]],1,1,TILE.glow,a?[1,.2,.1,.9]:[1,.2,.1,.2],cam);}
   else if(kind==='line')B.quad([p[0]+u[0]*.2,p[1]+u[1]*.2,p[2]+u[2]*.2],col&&a?[0,0,0]:[0,0,0],[0,0,0],uvOf(0),[0,0,0,0]);
   else if(kind==='wall'){const d=[0,1,2].map(i=>(a[i]-p[i])/2);B.quad([0,1,2].map(i=>(a[i]+p[i])/2+u[i]*1.1),d,u.map(v=>v*1.1),[.02,.02,.03,.03].map(v=>v+.105),col);}}
  // boxes, coins, shells, peels, bombs
  const basis=(P,F,N,sc)=>{const z=[F[1]*N[2]-F[2]*N[1],F[2]*N[0]-F[0]*N[2],F[0]*N[1]-F[1]*N[0]],q=sc*U;return new Float32Array([F[0]*q,F[1]*q,F[2]*q,0,N[0]*q,N[1]*q,N[2]*q,0,z[0]*q,z[1]*q,z[2]*q,0,P[0]*U,P[1]*U,P[2]*U,1]);},near=(P,f=170)=>{const a=P[0]*U-eye[0],b=P[1]*U-eye[1],d=P[2]*U-eye[2];return a*a+b*b+d*d<f*f&&seen(P[0]*U,P[1]*U,P[2]*U,2);},tq=(P,q)=>[P[0]*Math.cos(q)+0,0,0];void tq;
  const turn=(t,r2,a)=>[0,1,2].map(i=>t[i]*Math.cos(a)+r2[i]*Math.sin(a)),glass=[];
  for(const b of scene.boxes)if(b.t<=0&&near(b.P)){const a=St.time*1.5+b.s*.01,h=Math.sin(St.time*2+b.s)*2,P=[0,1,2].map(i=>b.P[i]+b.U[i]*h),m=basis(P,turn(b.T,b.R,a),b.U,1+b.pop*.5);push(M.boxEdge,m,{unlit:.5,gloss:.5});glass.push([m,hsv((St.time*.35+b.s*.002)%1,.35,1)]);}
  for(const q of scene.coins)if(q.t<=0&&near(q.P,120))push(M.coin,basis(q.P,turn(q.T,q.R,St.time*3.6+q.s*.05),q.U,1),{gloss:1,unlit:.2});
  for(const q of scene.shells)if(near(q.P,220)){const F=turn(q.F,q.R,St.time*13);push(M[q.kind]||M.green,basis([0,1,2].map(i=>q.P[i]-q.N[i]*3),F,q.N,q.kind==='blue'?1.1:.85),{gloss:.6});B.bill(q.P.map(v=>v*U),1.3,1.3,TILE.glow,q.kind==='red'?[1,.3,.2,.45]:q.kind==='blue'?[.3,.5,1,.6]:[.3,1,.4,.35],cam);}
  for(const q of scene.bananas)if(near(q.P))push(M.banana,basis(q.P,[q.N[1],-q.N[0],0].some(v=>v)?T.norm([q.N[1],-q.N[0],.0001]):[1,0,0],q.N,.85),{});
  for(const q of scene.bombs)if(near(q.P)){const fl=q.fuse<1&&(St.time*10|0)%2;push(M.bomb,basis(q.P,T.norm(T.cross(q.N,[.3,.1,.9])),q.N,.95*(1+(q.fuse<1?.12*Math.sin(St.time*22):0))),fl?{tint:[2.4,1,1,1]}:{gloss:.7});const w=[0,1,2].map(i=>(q.P[i]+q.N[i]*19)*U);B.bill(w,.45,.45,TILE.flame,[1,1,1,1],cam,St.time*9);}
  // ---- shadows round this view's kart
  let shOn=false;const me=scene.karts.find(q=>q.i===scene.view)||scene.karts[0];
  if(St.res>.6&&me){const f=me.F,ce=[me.P2[0]*U+f[0]*17,me.P2[1]*U+f[1]*17,me.P2[2]*U+f[2]*17],q=St.sun,sx=32,V2=GR.lookAt([ce[0]+q[0]*90,ce[1]+q[1]*90,ce[2]+q[2]*90],ce,Math.abs(q[1])>.95?[1,0,0]:[0,1,0]),pr=GR.ortho(-sx,sx,-sx,sx,8,190);
   if(R.shadowBegin(S.mul(pr,V2,new Float32Array(16)),St.W>900?2048:1536)){for(const e of wd.list){if(!e.cast||e.o.cut>.1)continue;const a=e.x-ce[0],b=e.y-ce[1],d=e.z-ce[2],al=a*q[0]+b*q[1]+d*q[2];if(Math.hypot(a-al*q[0],b-al*q[1],d-al*q[2])<sx*1.42+e.r)R.shadowDraw(e.mesh,e.M||ID);}for(let i=0;i<list.length;i++){const [m,M4,o]=list[i];if(o.alpha<1||o.blend||NS.has(m))continue;const a=M4[12]-ce[0],b=M4[13]-ce[1],d=M4[14]-ce[2];if(a*a+b*b+d*d>46*46)continue;R.shadowDraw(m.shade||m.lo||m,M4);}R.shadowEnd();shOn=true;}}
  const vp=[Math.round(r.x*k),Math.round(r.y*k),Math.round(r.w*k),Math.round(r.h*k)];
  if(!R.begin({w:W,h:H,vp,view,proj,eye,sun:St.sun,sunCol:L.sunCol,sky:L.sky,ground:L.gnd,fog:L.fog,fogNear:L.near,fogFar:L.far,skyTop:L.top,skyHor:L.hor,skyBot:St.theme.land||St.theme.flat?L.fog:L.top,sunGlow:St.night?[.5,.55,.8]:[1,.9,.7],stars:L.stars||0,moon:St.sun,cloud:L.cloud||0,cloudT:St.time,tone:1,expo:St.night?1.05:.9,shadowK:shOn?(St.night?.6:.82):0,shadowBias:.0012,shadowEdge:9}))return;
  // far things
  for(const q of wd.sky){const t=St.time;if(q.flock){for(let i=0;i<q.flock;i++){const a=t*.5+i*.7,rr=14+i*2.6,w=[eye[0]+cam.F[0]*30+Math.cos(a)*rr,eye[1]+7+Math.sin(t*1.7+i)*3,eye[2]+cam.F[2]*30+Math.sin(a)*rr];for(const [m,o] of q.ms)R.draw(m,mat(w[0],w[1],w[2],0,-a,Math.sin(t*14+i)*.5,1),o);}continue;}const x=q.sail?q.x+Math.sin(t*.05*q.sail+q.x)*60:q.x,y=q.y+(q.sail?Math.sin(t*.4+q.x)*2:0);for(const [m,o] of q.ms)R.draw(m,mul(mat(x,y,q.z,q.tilt||0,(q.spin||0)*t+(q.sail?t*.02:0),0,q.s),mat(0,0,0,0,0,(q.turn||0)*t)),o);}
  if(wd.pads)wd.pads.o.tex=wd.padT[Math.floor(St.time*11)%3];
  const later=[];for(const e of wd.list){if(!seen(e.x,e.y,e.z,e.r))continue;if(scene.fly&&e.M&&e.r<60&&Math.hypot(e.x-eye[0],e.y-eye[1],e.z-eye[2])<e.r*1.2+9)continue;if(e.o.blend){later.push(e);continue;}R.draw(e.mesh,e.M||ID,e.o);}
  for(const q of wd.rings)if(seen(...q.P,14)){const a=St.time*.5,h=hsv((St.time*.15+q.P[0]*.01)%1,.6,1);ringMesh();R.draw(St.ring,new Float32Array([q.R[0]*13,q.R[1]*13,q.R[2]*13,0,q.T[0]*13,q.T[1]*13,q.T[2]*13,0,q.U[0]*13,q.U[1]*13,q.U[2]*13,0,...q.P,1]),{tint:[...h,1],unlit:.9});void a;}
  for(let i=0;i<list.length;i++){const [m,M4,o]=list[i];if(!o.blend)R.draw(m,M4,o);}
  if(wd.water){const w=wd.water,t=St.time*(St.theme.water.glow?.5:1.1);R.draw(w.mesh,mat(t%w.tl,w.y+Math.sin(St.time*.8)*.12,(t*.6)%w.tl),w.o);}
  for(const e of later)R.draw(e.mesh,e.M||ID,{...e.o,noDepthWrite:true});
  // skid marks and contact shadows on the road
  for(const q of skids){SK.quad(q.p,q.a,q.b,[.3,.3,.32,.32].map((v,i)=>i<2?.36:.38),[.05,.05,.07,.5*Math.min(1,q.t)]);}SK.draw({tex:tAtlas,blend:1,cut:.01,unlit:1,noDepthWrite:true,alpha:.99});
  for(const q of scene.karts){if(q.falling>0||q.lakitu>0||q.ghost)continue;const f=T.frame(c,q.s,undefined,q.d),h=q.air?q.h:0;if(h<150&&T.surfaceAt(c,q.s,q.d)){const a=.62*(1-h/150),P=[0,1,2].map(i=>(f.P[i]+f.R[i]*q.d+f.U[i]*1.1)*U),sc=q.shrink>0?.55:1;if(seen(...P,3))SH.quad(P,f.T.map(v=>v*1.75*sc),f.R.map(v=>v*1.3*sc),uvOf(TILE.shadow),[0,0,0,a]);}}
  for(const b of scene.boxes)if(b.t<=0&&near(b.P,70)){const P=[0,1,2].map(i=>(b.P[i]-b.U[i]*12)*U);SH.quad(P,b.T.map(v=>v*.8),b.R.map(v=>v*.8),uvOf(TILE.shadow),[0,0,0,.4]);}
  SH.draw({tex:tAtlas,blend:1,cut:.01,unlit:1,noDepthWrite:true,alpha:.995});
  for(const q of glass)R.draw(M.boxFace,q[0],{tex:tBox,tint:[...q[1],1],unlit:.72,alpha:.72,blend:1,noDepthWrite:true});
  for(let i=0;i<list.length;i++){const [m,M4,o]=list[i];if(o.blend)R.draw(m,M4,o);}
  if(scene.ghost){const q=scene.ghost,d=me?Math.hypot(q.P2[0]-me.P2[0],q.P2[1]-me.P2[1],q.P2[2]-me.P2[2]):99;q.fade=clamp((d-8)/32,0,1)*.85+.15;St.pose(q);kartParts(q,(m,M4,o)=>R.draw(m,M4,o));}
  // ---- sparks, smoke, flames, weather
  for(const p of scene.particles){const P=p.P.map(v=>v*U);if(!seen(...P,2))continue;const q=p.life/p.max,a=p.fade?Math.min(1,q*1.6):1,sz=(p.size+p.grow*(1-q))*U;(p.add?B:A).bill(P,sz,sz,p.tile,[p.col[0],p.col[1],p.col[2],p.col[3]*a],cam,p.rot||0);}
  for(const q of scene.karts)if(q._W&&q._head)kartFx(q,cam);
  weather();
  A.draw({tex:tAtlas,blend:1,cut:.01,unlit:.75,noDepthWrite:true,alpha:.995});B.draw({tex:tAtlas,add:1,cut:.004,unlit:1,noDepthWrite:true,alpha:.995});
  void nKart;};
 function ringMesh(){if(St.ring)return;St.ring=require('src/engines/kart3d/karts.js').toMesh(R,g=>{const HM=require('src/engines/holeIt/meshes.js');HM.add(g,HM.torus(1,.05,44,8),{},[1,1,1]);HM.add(g,HM.torus(.9,.014,44,5),{},[1,1,1]);});}
 // snow, embers, leaves... : specks that wrap round the camera
 const AIR={maze:[TILE.flake,[1,1,1,.9],.1,[.4,-1.6,.2],70],boiler:[TILE.glow,[1,.5,.15,.9],.11,[.3,1.5,.2],44,1],castle:[TILE.glow,[1,.5,.15,.9],.12,[.3,1.6,.2],54,1],mine:[TILE.glow,[1,.6,.2,.8],.1,[.2,1.2,.3],40,1],canyon:[TILE.smoke,[1,.8,.55,.16],1.6,[7,.1,2],26],camp:[TILE.glow,[.7,1,.5,.8],.09,[.3,.2,.2],26,1],jungle:[TILE.leaf,[.6,.85,.35,.9],.16,[1,-.9,.4],26],oz:[TILE.leaf,[1,.45,.35,.9],.13,[1.4,-.6,.3],30],candy:[TILE.star,[1,1,1,.9],.12,[.2,-.6,.1],26],vegas:[TILE.confetti,[1,.8,.4,.9],.11,[.3,-1,.2],40],tepui:[TILE.leaf,[1,1,1,.8],.1,[1.6,-.3,.2],20],town:[TILE.leaf,[1,.7,.3,.9],.13,[1.2,-.7,.3],22],grid:[TILE.spark,[.4,.9,1,.8],.12,[0,1.4,0],36,1],gozer:[TILE.glow,[.6,1,.4,.7],.1,[.3,.9,.2],30,1]};
 function weather(){const q=AIR[St.course.theme];if(!q)return;const [tile,col,sz,v,n,add]=q,B2=add?B:A,L=26;if(!air.length)for(let i=0;i<n;i++)air.push([rand()*L*2,rand()*L*1.2,rand()*L*2,rand()*6]);for(const a of air){const t=St.time,p=[0,1,2].map(i=>{const w=i===1?L*1.2:L*2,o=eye0(i)+[0,3,0][i];let z=(a[i]+v[i]*t*(1+a[3]*.08)-o)%w;if(z<0)z+=w;return o+z-w/2;});B2.bill(p,sz*(.6+a[3]*.12),sz*(.6+a[3]*.12),tile,tile===TILE.confetti?[...hsv(a[3]/6,.7,1),.9]:col,cam,a[3]+t*(tile===TILE.leaf||tile===TILE.confetti?2:0));}}
 const eye0=i=>cam.E[i]+cam.F[i]*14;
 St.skid=(p,f,r)=>{if(skids.length>380)skids.shift();skids.push({p:p.map(v=>v*U),a:r.map(v=>v*.16),b:f.map(v=>v*.36),t:2.6});};
 // track units -> the 2D canvas
 St.project=P=>{const x=P[0]*U,y=P[1]*U,z=P[2]*U,w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(w<.1)return null;return {x:rect.x+((VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w*.5+.5)*rect.w,y:rect.y+(1-((VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w*.5+.5))*rect.h,w};};
 return St;}
Object.assign(exports,{createStage,TILE});
