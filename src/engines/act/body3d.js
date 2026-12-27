// 3D stage for the action games (the chase, the fighter): the Boulder Run renderer and its CC0 bodies/animations in a WebGL canvas UNDER the
// game's own 2D canvas, with roster heads as big photo billboards (hair, hats and moods included).
//   const St=createStage(G); if(!St) -> no WebGL 2;  await St.load({bodies:['citym'],props:true,trex:true});
//   const A=St.actor({body:'citym',skin:'art:body:m-bandicoot',char:id,headK:1.6,morph}); A.play('run'); A.mood('win');
//   St.begin({eye,look,fov,...sky}); St.draw(mesh,model,o); A.draw(x,y,z,yaw,{roll}); St.bake(M=>{M.b('stone').box(...)}) = meshes per texture
// St.pose(name,base,keys,{loop}) makes a new clip out of an old one: key = [seconds,{joint:[x,y,z] degrees in model space (x = side axis,
// y = up, z = forward), t:[dx,dy,dz] pelvis, base:'clip@k', aim:{upperarm_r:[x,y,z] = that bone points this way (after the turns above it)},
// mix:['clip@k',regex] = these joints from another clip, ground:true = the pelvis drops or rises until the lower foot stands on the floor}].
// Characters face +Z, their left is +X.
const S=require('src/engines/trun/skel.js'),GR=require('src/engines/trun/render.js'),PR=require('src/engines/trun/props.js'),WD=require('src/engines/trun/world.js');
const HF=require('src/headFacts.js');
const HE=require('src/engines/gameshow/heads.js');
// the head picture, and where the chin goes from the head joint (metres up the neck, forward)
const PIC=448,CX=224,CY=404,FW=128,CHIN=[-.092,.045];
const RAD=Math.PI/180,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const qx=(a,b)=>{const [ax,ay,az,aw]=a,[bx,by,bz,bw]=b;return [aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz];},qc=q=>[-q[0],-q[1],-q[2],q[3]];
const qe=([x,y,z])=>{let q=[0,0,0,1];for(const [a,v] of [[0,x],[1,y],[2,z]])if(v){const s=Math.sin(v*RAD/2),r=[0,0,0,Math.cos(v*RAD/2)];r[a]=s;q=qx(r,q);}return q;};
function createStage(G){
 const {s,c}=G,frame=c.parentElement,glc=document.createElement('canvas');glc.style.cssText='position:absolute;pointer-events:none;z-index:0';const keep=[c.style.position,c.style.zIndex,frame.style.position];frame.style.position='relative';c.style.position='relative';c.style.zIndex='1';c.style.background='transparent';frame.insertBefore(glc,c);
 const R=GR.createRenderer(glc);if(!R){glc.remove();[c.style.position,c.style.zIndex,frame.style.position]=keep;return null;}
 s.cleanup(()=>{R.destroy();glc.remove();});
 const {USER_PORTRAITS:U,assetBytes}=require('src/data/userPortraits.js'),{gunzip}=require('src/engines/doom/wad.js');
 const St={R,glc,GR,S,k:1,time:0,eye:[0,0,0],right:[1,0,0],up:[0,1,0],on:true,actors:[]};
 const pic=n=>new Promise(res=>{const u=U[n];if(!u)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u;});St.pic=pic;
 const skm=async n=>{const u=U['trun:'+n];if(!u)throw new Error('missing trun:'+n);return S.parseSKM(await gunzip(await assetBytes(u)));};
 let clips=null;const bodies={},texs={},skins={};
 // ---- textures: painted ones by name (Boulder Run's painters), pictures by key, canvases by a maker
 const T=WD.TEX,MAKE={dirt:()=>T.sandTex('dirt'),stone:()=>T.stoneTex('st',[150,138,118],'#8a7a62',.3),mossy:()=>T.stoneTex('ms',[118,128,92],'#5f6a48',.6),brick:()=>T.cliffTex('bk',[168,110,74],'#7d5236',.2),cliff:()=>T.cliffTex('cl'),wood:()=>T.woodTex('wd'),plank:()=>T.plankTex('pl'),rock:()=>T.rockTex('rk'),metal:()=>T.metalTex('mt'),gold:()=>T.goldTex(),lava:()=>T.lavaTex('lv'),water:()=>T.waterTex('wt'),sand:()=>T.sandTex('sd'),leaf:()=>T.leafTex('lf'),leaf2:()=>T.leafTex('l2',[92,150,44]),flame:()=>T.flameTex(),glyph:()=>T.glyphTex('gl')};
 St.maker=(n,f)=>{MAKE[n]=f;};St.tex=(n,o={})=>{if(typeof n!=='string')return n;if(texs[n])return texs[n];const f=MAKE[n];if(!f)return null;return texs[n]=R.texture(f(),{repeat:true,mips:true,...o});};
 St.canvasTex=(w,h,draw,o)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);return R.texture(cv,{mips:true,...o});};
 // ---- loading
 async function props(){try{const u=U['trun:props'];if(!u)return;const u8=await gunzip(await assetBytes(u));if(String.fromCharCode(u8[0],u8[1],u8[2],u8[3])!=='PRP1')return;const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),jl=dv.getUint32(4,true),J=JSON.parse(new TextDecoder().decode(u8.subarray(8,8+jl)));let off=8+jl;while(off%4)off++;const blob=u8.slice(off).buffer,P={models:J.models,vb:new Float32Array(blob,J.vb,J.verts*8),ib:new Uint32Array(blob,J.ib,(blob.byteLength-J.ib)/4),tex:{},surf:{}};const names=new Set();for(const m of Object.values(J.models))for(const g of m.groups)names.add(g.tex);await Promise.all([...names].map(async n=>{const im=await pic(n);if(im)P.tex[n]=R.texture(im,{mips:true});}));St.props=P;}catch(e){console.warn('props',e);}}
 // widen a body in bind space: {torso:[side,front], belly, arms, legs}
 function widen(M,q){if(!q)return;const F=PR.bindFacts(M).pos,f=new Float32Array(M.blob,M.vb,M.verts*7),u8=new Uint8Array(M.blob,M.vb,M.verts*28),jn=M.joints.map(j=>j.n),lim=n=>/^(upperarm|lowerarm)/.test(n)?'arms':/^(thigh|calf)/.test(n)?'legs':/^(spine|pelvis|clavicle)/.test(n)?'torso':null;
  const seg={};for(const j of M.joints){const kid=M.joints.find((k,i)=>M.joints[k.p]===j&&lim(k.n)!==null||M.joints[k.p]===j&&/hand|foot/.test(k.n));seg[j.n]=[F[j.n],kid?F[kid.n]:F[j.n]];}
  for(let i=0;i<M.verts;i++){const o=i*28,p=[f[i*7],f[i*7+1],f[i*7+2]];let dx=0,dy=0,dz=0;for(let k=0;k<4;k++){const w=u8[o+24+k]/255;if(!w)continue;const n=jn[u8[o+20+k]],r=lim(n);if(!r||q[r]==null)continue;if(r==='torso'){const [a,b]=q.torso,ce=F.spine_02;dx+=w*(p[0]-ce[0])*(a-1);const fr=p[2]-ce[2];dz+=w*(fr*(b-1)+(fr>0&&q.belly?q.belly*Math.exp(-(((p[1]-F.spine_01[1])/.16)**2)):0));}
     else{const [A,B]=seg[n],ax=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...ax)||1,t=((p[0]-A[0])*ax[0]+(p[1]-A[1])*ax[1]+(p[2]-A[2])*ax[2])/l/l,c0=[A[0]+ax[0]*t,A[1]+ax[1]*t,A[2]+ax[2]*t],g=q[r]-1;dx+=w*(p[0]-c0[0])*g;dy+=w*(p[1]-c0[1])*g;dz+=w*(p[2]-c0[2])*g;if(r==='arms'&&q.torso)dx+=w*Math.sign(p[0])*(q.torso[0]-1)*.16;}}
   f[i*7]+=dx;f[i*7+1]+=dy;f[i*7+2]+=dz;}}
 async function body(name,morph,key){if(bodies[key])return bodies[key];const M=await skm(name);widen(M,morph);const facts=PR.bindFacts(M);const hi=facts.jointIndex('Head');M.joints[hi].s=[.02,.02,.02];const tex={};await Promise.all(M.groups.map(async g=>{tex[g.tex]=await pic(g.tex);}));const ch=R.character(M,n=>tex[n]);ch.hide('hair');ch.hide('eyes');return bodies[key]={M,ch,facts,hi,name,tex};}
 let more2=false;St.load=async({bodies:B=['citym'],props:pr=false,trex=false,skins:SK=[],more=false}={})=>{if(!clips){const A=await skm('anims');clips=S.makeClips(A);St.clips=clips;}if(more&&!more2){more2=true;/* swords, spells, zombies...: a second file with the same joints */const q=S.makeClips(await skm('anims2'));for(const [n,c] of Object.entries(q.byName))if(!clips.byName[n])clips.byName[n]=c;}for(const b of B){const [n,m,k]=Array.isArray(b)?b:[b,null,b];await body(n,m,k||n);}await Promise.all(SK.map(async n=>{if(!skins[n]){const im=await pic(n);if(im)skins[n]=R.texture(im,{mips:true});}}));if(pr&&!St.props)await props();if(trex&&!St.trex)try{const M=await skm('trex'),p=await pic('trun:trex-pal');St.trex={M,ch:R.character(M,()=>p),clips:S.makeClips(M)};}catch(e){console.warn(e);}if(St.props)WD.setProps(St.props);return St;};
 // ---- new clips made of old ones
 St.pose=(name,base,keys,{loop=false}={})=>{const M=Object.values(bodies)[0].M,CJ=clips.names,J=CJ.length,fps=clips.fps,par=CJ.map(n=>{const j=M.joints.find(q=>q.n===n);let p=j?j.p:-1;return p<0?-1:CJ.indexOf(M.joints[p].n);}),rest=CJ.map(n=>{const j=M.joints.find(q=>q.n===n);return j?[...j.r]:[0,0,0,1];});
  const frameOf=(b)=>{const [n,k='0']=b.split('@'),q=clips.byName[n],ra=new Float32Array(J*4),pa=new Float32Array(3);S.sampleClip(q,fps,J,q.len*+k,ra,pa);return {r:CJ.map((_,i)=>M.joints.some(j=>j.n===CJ[i])?[ra[i*4],ra[i*4+1],ra[i*4+2],ra[i*4+3]]:rest[i]),p:[...pa]};};
  const kid={upperarm:'lowerarm',lowerarm:'hand',thigh:'calf',calf:'foot',foot:'ball',spine_01:'spine_02',spine_02:'spine_03',spine_03:'neck_01'},tOf=n=>M.joints.find(q=>q.n===n)?.t,vr=(q,v)=>{const u=qx(qx(q,[v[0],v[1],v[2],0]),qc(q));return [u[0],u[1],u[2]];},nz=v=>{const l=Math.hypot(...v)||1;return v.map(e=>e/l);};
  const arc=(a,b)=>{const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];if(d<-.9999)return [0,1,0,0];const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],q=[c[0],c[1],c[2],1+d],l=Math.hypot(...q);return q.map(e=>e/l);};
  const rp=clips.rest.pelvis,mp=tOf('pelvis'),pk=rp&&mp?Math.hypot(...mp)/Math.max(1e-6,Math.hypot(...rp.t)):1,ankle=PR.bindFacts(M).pos.foot_l[1];
  const solve=k=>{const F=frameOf(k.base||base);if(k.mix){const E=frameOf(k.mix[0]);CJ.forEach((n,i)=>{if(k.mix[1].test(n))F.r[i]=E.r[i];});}const W=[];for(let i=0;i<J;i++)W[i]=par[i]<0?F.r[i]:qx(W[par[i]],F.r[i]);const D={};for(const [n,e] of Object.entries(k))if(Array.isArray(e)&&n!=='t')D[n]=qe(e);const N=[],L=[];
   // deltas act in model space about the joint and carry to everything below it
   const acc=[];for(let i=0;i<J;i++){const pd=par[i]<0?[0,0,0,1]:acc[par[i]];let d=D[CJ[i]]?qx(D[CJ[i]],pd):pd;const to=k.aim?.[CJ[i]];if(to){const n0=CJ[i],b0=kid[n0]||kid[n0.replace(/_[lr]$/,'')],ct=tOf(/_[lr]$/.test(n0)?b0+n0.slice(-2):b0);if(ct)d=qx(arc(nz(vr(qx(d,W[i]),ct)),nz(to)),d);}acc[i]=d;N[i]=qx(d,W[i]);L[i]=par[i]<0?N[i]:qx(qc(N[par[i]]),N[i]);}// the pelvis is stored in the root bone's own axes (z up), so moves in model space are turned into those
   const ri=par[CJ.indexOf('pelvis')],rq=ri<0?[0,0,0,1]:N[ri],t=vr(qc(rq),k.t||[0,0,0]),p=[F.p[0]+t[0],F.p[1]+t[1],F.p[2]+t[2]];
   if(k.ground){const pos=[];let lo=9;for(let i=0;i<J;i++){const j=M.joints.find(q=>q.n===CJ[i]);if(!j)continue;if(par[i]<0)pos[i]=[0,0,0];else{const v=vr(N[par[i]],CJ[i]==='pelvis'?p.map(e=>e*pk):j.t);pos[i]=pos[par[i]].map((e,d)=>e+v[d]);}if(/^foot_/.test(CJ[i]))lo=Math.min(lo,pos[i][1]);}const up=vr(qc(rq),[0,-(lo-ankle-(k.lift||0))/pk,0]);for(let d=0;d<3;d++)p[d]+=up[d];}return {L,p};};
  const K=keys.map(([t,k])=>({t,...solve(k)})),len=K[K.length-1].t,n=Math.max(2,Math.round(len*fps)+(loop?0:1)),q=new Int16Array(n*J*4),p=new Float32Array(n*3);
  for(let f=0;f<n;f++){const t=f/fps;let i=0;while(i<K.length-2&&K[i+1].t<t)i++;const A=K[i],B=K[i+1]||A,u=B===A?0:clamp((t-A.t)/(B.t-A.t||1),0,1),e=u*u*(3-2*u);for(let j=0;j<J;j++){let a=A.L[j],b=B.L[j];const dot=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],g=dot<0?-1:1,v=[0,1,2,3].map(d=>a[d]+(b[d]*g-a[d])*e),l=Math.hypot(...v)||1;for(let d=0;d<4;d++)q[(f*J+j)*4+d]=Math.round(v[d]/l*32767);}for(let d=0;d<3;d++)p[f*3+d]=A.p[d]+(B.p[d]-A.p[d])*e;}
  clips.byName[name]={n:name,loop,frames:n,q,p,len:loop?n/fps:(n-1)/fps};};
 // ---- geometry: St.bake(M=>{...}) ; M.b('tex') = a mesh builder for that texture, M.prop(name,x,y,z,yaw,scale)
 St.bake=fn=>{const M={},H={b:(k,o)=>{if(o)(H.o=H.o||{})[k]=o;return M[k]||(M[k]=WD.MB());},prop:(...a)=>St.props?WD.prop(M,...a):false};fn(H);const out=[];for(const [k,B] of Object.entries(M)){if(B.empty&&B.empty())continue;const cut=k.endsWith('|c'),t=k.startsWith('p:')?St.props?.tex[k.slice(2).replace('|c','')]:St.tex(k.split('#')[0]);out.push({mesh:R.mesh(B.out()),tex:t,o:{cut:cut?.4:.02,...(H.o?.[k]||{})}});}return out;};
 St.free=L=>{for(const q of L)R.freeMesh(q.mesh);};
 const ID=GR.placeY(0,0,0);St.at=GR.placeY;
 St.place=(L,m=ID,o={})=>{for(const q of L)R.draw(q.mesh,m,{tex:q.tex,...q.o,...o});};
 // position, yaw, pitch, roll, scale(s) -> matrix
 St.mat=(x,y,z,yaw=0,pitch=0,roll=0,sx=1,sy=sx,sz=sx)=>{const o=new Float32Array(16),q=qx(qx(qe([0,yaw/RAD,0]),qe([pitch/RAD,0,0])),qe([0,0,roll/RAD]));return S.compose(o,[x,y,z],q,[sx,sy,sz]);};
 // ---- a frame
 let slow=0,res=1;const cap=()=>Math.min(1.75,window.devicePixelRatio||1);
 St.begin=({eye,look,up=[0,1,0],fov=1,...o})=>{const w=s.W,h=s.H,b=glc.style;const L=(c.offsetLeft||0)+'px',Tt=(c.offsetTop||0)+'px';if(b.left!==L)b.left=L;if(b.top!==Tt)b.top=Tt;const cw=c.clientWidth+'px',chh=c.clientHeight+'px';if(b.width!==cw)b.width=cw;if(b.height!==chh)b.height=chh;
  // too slow for this phone: fewer pixels, not fewer frames
  if(G.real>1/38)slow=Math.min(200,slow+1);else slow=Math.max(0,slow-.25);if(slow>50&&res>.62){res-=.13;slow=0;}
  const kk=cap()*res,view=GR.lookAt(eye,look,up),proj=GR.perspective(fov,w/Math.max(1,h),.1,o.far||240);if(o.off){proj[8]-=o.off[0];proj[9]-=o.off[1];}/* off = where the middle of the picture goes, in half screens (right, up) */St.k=kk;St.eye=eye;St.view=view;St.proj=proj;St.right=[view[0],view[4],view[8]];St.up=[view[1],view[5],view[9]];St.time=G.T;St.vp=S.mul(proj,view,new Float32Array(16));if(St.props)WD.setProps(St.props);
  return R.begin({w:Math.max(2,Math.round(w*kk)),h:Math.max(2,Math.round(h*kk)),view,proj,eye,sun:[.35,.8,.48],...o});};
 St.draw=(m,model,o)=>R.draw(m,model||ID,o);
 // world -> the 2D canvas (css px): [x,y,depth] or null behind the camera
 St.px=(x,y,z)=>{const m=St.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=.05)return null;return [((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*s.W,(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*s.H,w,St.proj[5]*s.H/2/w];};
 St.show=v=>{glc.style.display=v?'block':'none';};
 // a flat picture facing the camera, bottom middle (or centre) at x,y,z
 const quad=R.mesh({pos:new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),nrm:new Float32Array([0,0,1,0,0,1,0,0,1,0,0,1]),uv:new Float32Array([0,1,1,1,1,0,0,0]),idx:new Uint16Array([0,1,2,0,2,3])});
 St.board=(tex,x,y,z,w,h,{roll=0,anchor=0,alpha=1,unlit=1,tint,flat=false,noDepthWrite=true}={})=>{const r0=St.right,u0=flat?[0,1,0]:St.up,cr=Math.cos(roll),sr=Math.sin(roll),r=[0,1,2].map(i=>r0[i]*cr+u0[i]*sr),u=[0,1,2].map(i=>u0[i]*cr-r0[i]*sr),n=[r[1]*u[2]-r[2]*u[1],r[2]*u[0]-r[0]*u[2],r[0]*u[1]-r[1]*u[0]];const m=new Float32Array([r[0]*w,r[1]*w,r[2]*w,0,u[0]*h,u[1]*h,u[2]*h,0,n[0],n[1],n[2],0,x-u[0]*h*anchor,y-u[1]*h*anchor,z-u[2]*h*anchor,1]);R.draw(quad,m,{tex,blend:1,cut:.01,alpha,unlit,noDepthWrite,...(tint?{tint}:{})});};
 // ---- a soft shadow on the ground
 const blob=St.canvasTex(64,64,(g)=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);});
 const flat=R.mesh({pos:new Float32Array([-.5,0,-.5,.5,0,-.5,.5,0,.5,-.5,0,.5]),nrm:new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),uv:new Float32Array([0,0,1,0,1,1,0,1]),idx:new Uint16Array([0,2,1,0,3,2])});
 St.shadow=(x,y,z,r=.6,a=1)=>R.draw(flat,St.mat(x,y+.015,z,0,0,0,r*2,1,r*2),{tex:blob,blend:1,cut:.01,unlit:1,alpha:a*.99,noDepthWrite:true});
 St.decal=(tex,x,y,z,w,d,{yaw=0,alpha=1,tint}={})=>R.draw(flat,St.mat(x,y,z,yaw,0,0,w,1,d),{tex,blend:1,cut:.01,unlit:1,alpha:alpha*.999,noDepthWrite:true,...(tint?{tint}:{})});
 // ---- bits: dust, sparks, splinters, blood; floor = where they stop. St.spray([x,y,z],n,[r,g,b] or a list of them,{...}); St.bits(dt) moves and draws them
 const radial=(...st)=>St.canvasTex(64,64,g=>{const q=g.createRadialGradient(32,32,1,32,32,31);st.forEach(([k,c])=>q.addColorStop(k,c));g.fillStyle=q;g.fillRect(0,0,64,64);});St.PUFF=radial([0,'rgba(255,255,255,.9)'],[1,'rgba(255,255,255,0)']);St.GLOW=radial([0,'rgba(255,255,255,1)'],[.3,'rgba(255,255,255,.45)'],[1,'rgba(255,255,255,0)']);St.DROP=radial([0,'rgba(255,255,255,1)'],[.72,'rgba(255,255,255,1)'],[.8,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,0)']);
 const L3=[];St.clearBits=()=>{L3.length=0;};St.spray=(p,n,col,{sp=3,up=3,size=.16,life=.7,g=9,tex=St.PUFF,dir=null,floor=null,stain=null}={})=>{if(G.calm)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.3+Math.random()*.8);L3.push({p:[...p],v:[Math.cos(a)*v*(dir?.45:1)+(dir?dir[0]*v:0),up*(.4+Math.random()*.8)+(dir?dir[1]*v:0),Math.sin(a)*v*.8+(dir?dir[2]*v:0)],t:0,life:life*(.6+Math.random()*.7),size:size*(.6+Math.random()*.8),c:Array.isArray(col[0])?col[Math.floor(Math.random()*col.length)]:col,g,tex,floor,stain});}if(L3.length>300)L3.splice(0,L3.length-300);};
 St.bits=dt=>{for(let i=L3.length-1;i>=0;i--){const b=L3[i];b.t+=dt;if(b.t>b.life){L3.splice(i,1);continue;}b.v[1]-=b.g*dt;for(let k=0;k<3;k++)b.p[k]+=b.v[k]*dt;if(b.floor!=null&&b.p[1]<b.floor){b.stain?.(b);L3.splice(i,1);continue;}const q=1-b.t/b.life;St.board(b.tex,b.p[0],b.p[1],b.p[2],b.size*(b.tex===St.DROP?1:1.4-q*.4),b.size*(b.tex===St.DROP?1:1.4-q*.4),{anchor:.5,alpha:Math.min(1,q*1.8),tint:[...b.c,1]});}};
 // ---- somebody
 const xf=(rig,j,v,w)=>{const m=rig.skin,o=j*12;return [0,1,2].map(r=>m[o+r*4]*v[0]+m[o+r*4+1]*v[1]+m[o+r*4+2]*v[2]+m[o+r*4+3]*w);};St.xf=xf;
 St.actor=({body:key='citym',skin=null,char=null,headK=1.5,scale=1,mood='normal',tint=null,seed=0}={})=>{const B=bodies[key];if(!B)throw new Error('body '+key);const rig=S.makeRig(B.M,clips),cv=document.createElement('canvas');cv.width=PIC;cv.height=PIC;const g=cv.getContext('2d'),tex=R.texture(cv,{mips:true});let last='',md=mood,base=mood,mt=0,tries=0,facts=null;
  const A={rig,B,char,scale,headK,last:'',yaw:0,x:0,y:0,z:0,
   play(n,o){if(A.last!==n||o?.restart){rig.play(n,o);A.last=n;}else if(o?.speed)rig.setSpeed(o.speed);return A;},mood(m,secs=0){if(secs){md=m;mt=secs;}else{base=m;if(mt<=0)md=m;}return A;},skin(n){skin=n;return A;},
   update(dt){if(mt>0){mt-=dt;if(mt<=0)md=base;}rig.update(dt);},
   // where a joint is in the world after the last draw/pose
   joint(n,off=[0,0,0]){const i=rig.jointIndex(n),m=rig.world,o=i*16;const p=[0,1,2].map(r=>m[o+r]*off[0]+m[o+4+r]*off[1]+m[o+8+r]*off[2]+m[o+12+r]);return A.toWorld(p);},
   toWorld(p){const M=A.M;return [0,1,2].map(r=>M[r]*p[0]+M[4+r]*p[1]+M[8+r]*p[2]+M[12+r]);},
   draw(x,y,z,yaw=0,{roll=0,pitch=0,sx=scale,sy=scale,alpha=1,tint:tt=tint,head=true,flash=0,pivot=0,flip=false}={}){A.x=x;A.y=y;A.z=z;A.yaw=yaw;let M=St.mat(x,y,z,yaw,pitch,roll,flip?-sx:sx,sy,sx);if(pivot){const u=[M[4],M[5],M[6]];M[12]+=-u[0]*pivot;M[13]+=pivot*scale-u[1]*pivot;M[14]+=-u[2]*pivot;}A.M=M;const o={alpha,tint:flash?[1+flash*2,1+flash*2,1+flash*2,1]:tt||[1,1,1,1]};const t=skin&&skins[skin];if(t)o.texs={skin:t};if(flip)R.gl.frontFace(R.gl.CW);R.drawChar(B.ch,rig,M,o);if(flip)R.gl.frontFace(R.gl.CCW);if(head)A.head({alpha,flash,sc:sy});},
   head({alpha=1,flash=0,sc=scale}={}){if(!char)return;const p=A.toWorld(xf(rig,B.hi,[0,0,0],1)),dir=(v)=>{const q=xf(rig,B.hi,v,0),M=A.M,k=[0,1,2].map(r=>M[r]*q[0]+M[4+r]*q[1]+M[8+r]*q[2]),l=Math.hypot(...k)||1;return k.map(e=>e/l);};
    // the head joint is shrunk away, so directions come from the neck above it
    const ni=rig.jointIndex('neck_01'),M=A.M,nd=v=>{const q=xf(rig,ni,v,0),k=[0,1,2].map(r=>M[r]*q[0]+M[4+r]*q[1]+M[8+r]*q[2]),l=Math.hypot(...k)||1;return k.map(e=>e/l);},up=nd([0,1,0]),fw=nd([0,0,1]);void dir;const jn=A.joint('Head');
    const R3=St.right,U3=St.up,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],side=dot(fw,R3),d=side>.3?1:side<-.3?-1:0,roll=Math.atan2(-dot(up,R3),dot(up,U3));void p;
    // the shows' head rule (gameshow/heads.js): everybody's face the same width (cartoons and big hair evened out), the chin sits down over the
    // top of the neck. The picture: chin at (CX,CY), the face FW wide
    const k=char+'|'+md+'|'+d+'|'+facts;if(k!==last||(!facts&&(tries++%20===0))){const FM=HF.headFacts(char,md)?md:'normal';const known=!!HF.headFacts(char,FM);g.clearRect(0,0,PIC,PIC);if(known&&HE.headAt(g,char,FM,CX,CY,FW,d,{skull:true}))facts=1;else if(known&&tries<1200){/* its photo is still being decoded: the last good face, or none for a blink, never the round stand-in */facts=null;if(FM!=='normal')HE.headAt(g,char,'normal',CX,CY,FW,d,{skull:true});}else{const hd=G.V.head(char,md);if(hd)g.drawImage(hd,CX-FW*1.05,CY-FW*1.95,FW*2.1,FW*2.1);}R.retexture(tex,cv);last=char+'|'+md+'|'+d+'|'+facts;}
    const w=.158*headK*sc*PIC/FW,to=[St.eye[0]-jn[0],St.eye[1]-jn[1],St.eye[2]-jn[2]],tl=Math.hypot(...to)||1,q=.13*sc*headK,at=e=>jn[e]+up[e]*CHIN[0]*sc+fw[e]*CHIN[1]*sc+to[e]/tl*q,X=at(0),Y=at(1),Z=at(2);
    St.board(tex,X,Y,Z,w,w,{roll,anchor:1-CY/PIC,alpha:alpha*.999,unlit:.72,noDepthWrite:false,...(flash?{tint:[1+flash*2,1+flash*2,1+flash*2,1]}:{})});const hu=.105*headK*sc;A.headAt=[X+up[0]*hu,Y+up[1]*hu,Z+up[2]*hu];A.headR=.117*headK*sc;}};
  A.free=()=>{R.freeTexture(tex);const i=St.actors.indexOf(A);if(i>=0)St.actors.splice(i,1);};rig.play('idle',{fade:0});rig.update(seed);A.last='idle';St.actors.push(A);return A;};
 return St;}
Object.assign(exports,{createStage});
