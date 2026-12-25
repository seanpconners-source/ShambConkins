// Shooter McGavin's Pro Tour: the 3D course (WebGL 2 through bowl/gl.js). One hole at a time: the terrain as a coloured
// height mesh (lies, mown stripes on the fairway and green, sand, rough, waste ground), a finer mesh on the green, lakes, tree
// billboards (crossed quads, picture or drawn), a sky dome with the theme's horizon, the flag waving in the wind, the cup,
// tee markers, the ball + its shadow + trail, the aim marker on the ground and the putting grid with dots that run downhill.
const GLm=require("src/engines/bowl/gl.js");
const {mul}=require("src/engines/trun/skel.js");
const A=require("src/engines/golf/art.js");
const {THEMES}=require("src/engines/golf/courses.js");
const P=require("src/engines/golf/physics.js");
const GR=require("src/engines/golf/ground.js");
const {polyDist,LOW}=require("src/engines/golf/courses.js");
const {MARKS}=require("src/engines/golf/worldArt.js");
const hex=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255];};
const LIE_COL={tee:[92,160,74],fair:[96,168,72],fringe:[110,178,82],green:[118,190,90],rough:[66,122,48],deep:[50,96,38],sand:[226,206,150],waste:[196,160,104],water:[40,70,80],ob:[52,86,40],path:[170,170,160]};
const DESERT={fair:[132,170,78],tee:[124,166,74],fringe:[140,180,84],green:[128,186,92],rough:[150,140,84],waste:[202,166,110],deep:[176,140,92],ob:[180,146,98]};
const MORE={links:{rough:[122,132,72],deep:[150,140,84],ob:[128,122,76],fair:[112,160,78]},island:{rough:[70,132,56],beach:[232,210,156],ob:[52,110,54],water:[30,150,170]},snow:{rough:[150,170,150],snow:[232,238,246],ob:[206,216,230],ice:[150,190,214],sand:[205,214,226]},moon:{rough:[112,114,112],dust:[138,138,142],ob:[104,104,110],sand:[92,92,98],fair:[92,150,96]}};
const colsOf=theme=>({...LIE_COL,...(theme==='desert'?DESERT:MORE[theme]||{})});
const PICH={gorse:.45,moonrock:.45,moonrock2:.75,thornbush:.72};// how much of the picture's height a low thing fills
function createScene(G,hole,theme,opt={}){
 const T=THEMES[theme]||THEMES.park,meshes=[],texes=[];
 const tex=(src,o)=>{const t=G.texture(src,o);texes.push(t);return t;};
 const keep=m=>{meshes.push(m);return m;};
 // the sky picture wraps right round (it used to stop half way: the other half of the horizon was one stretched column)
 const skyTex=tex(A.skyCanvas(theme),{repeat:true,wrapT:false}),rippleTex=tex(A.waterCanvas(),{repeat:true});
 const ground=GR.createGround(G,hole,theme,{sky:skyTex,ripple:rippleTex}),g=hole.green,gr=Math.max(g.a,g.b)+5;
 // far ground under everything (to the horizon)
 const E=ground.edge,far=(()=>{const B=GLm.builder(),c={desert:hex(T.ground).map(v=>v*.95),island:[18,104,124],snow:[214,224,236],moon:[92,93,98],links:[92,98,66]}[theme]||[44,84,52],y=hole.height(0,0)-14,R=3200,cx=(E.x0+E.x1)/2,cz=(E.z0+E.z1)/2;B.quad([cx-R,y,cz-R],[cx-R,y,cz+R],[cx+R,y,cz+R],[cx+R,y,cz-R],[0,1,0],[0,0,1,1],[...c,255]);return keep(G.mesh(B.done()));})();
 // woods beyond the course (looks only): belts of trees outside the playing area, so no hole ends in a bare horizon
 const woods=[];{const r=(()=>{let a=(hole.n*7919+theme.length*131)|0;return ()=>{a=a+0x6D2B79F5|0;let q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return ((q^q>>>14)>>>0)/4294967296;};})(),N={desert:170,links:260,moon:70,island:1300,snow:1300}[theme]||1500,ks=T.trees;
  for(let i=0;i<N;i++){const x=E.x0-190+r()*(E.x1-E.x0+380),z=E.z0-150+r()*(E.z1-E.z0+400),[d]=polyDist(hole.pts,x,z);if(d<96||d>300||r()<(d-96)/300||hole.lakes.length&&hole.lie(x,z)==='water')continue;if(hole.marks&&hole.marks.some(m=>Math.hypot(m.x-x,m.z-z)<26))continue;const kind=ks[Math.floor(r()*ks.length)],big=.8+r()*.7,cac=kind.startsWith('cactus'),h=LOW[kind]?LOW[kind][0]*(.8+r()*.8):cac?(3+r()*3)*big:kind==='joshua'?6*big:kind==='mesquite'?6*big:(11+r()*9)*big;woods.push({x,z,kind,sh:h,cr:LOW[kind]?h*LOW[kind][3]:cac?.9*big:/pine|spruce/.test(kind)?2.4*big:3.8*big,y:hole.height(x,z)-.4,far:1});}}
 // trees: crossed quads per kind
 const tintOf=t=>{const q=Math.sin(t.x*12.99+t.z*78.2)*43758.5,v=(q-Math.floor(q)),k=(t.far?.8:.86)+v*.14;return [255*Math.min(1,k*(.94+.1*v)),255*k*.98,255*k*(1-.12*v),255];};
 const treeMeshes=[];const byKind=new Map();for(const t of [...hole.trees,...woods]){if(!byKind.has(t.kind))byKind.set(t.kind,[]);byKind.get(t.kind).push(t);}
 for(const [kind,list] of byKind){const B=GLm.builder(),cac=kind.startsWith('cactus');
  for(const t of list){const y=t.y??hole.height(t.x,t.z),h=t.sh*1.04/(PICH[kind]||1),w=cac?h*.6:PICH[kind]?h*.667:Math.max(t.cr*2.5,h*.62),rot=(t.x*7.3+t.z*3.1)%3.14;
   for(const a of [rot,rot+Math.PI/2]){const dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2;B.quad([t.x-dx,y-.2,t.z-dz],[t.x+dx,y-.2,t.z+dz],[t.x+dx,y+h,t.z+dz],[t.x-dx,y+h,t.z-dz],[0,1,0],[0,1,1,0],tintOf(t));}}
  treeMeshes.push({m:keep(G.mesh(B.done())),t:tex(A.treeCanvas(kind)),kind});}
 // landmarks: one upright picture each, turned to face the hole; the gallery behind the green in a tournament
 const boards=[];{const face=(cv2,x,z,y,w,h,fx,fz)=>{const l=Math.hypot(fx-x,fz-z)||1,nx=(fx-x)/l,nz=(fz-z)/l,dx=nz*w/2,dz=-nx*w/2,B=GLm.builder();B.quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],[nx,.4,nz],[1,1,0,0],[255,255,255,255]);boards.push({m:keep(G.mesh(B.done())),t:tex(cv2)});};
  const mid=hole.pts[Math.floor(hole.pts.length/2)];for(const m of hole.marks||[]){const cv2=A.markCanvas(m.k),w=MARKS[m.k]||20;if(cv2){const h=w*.625,near=Math.hypot(m.x-g.x,m.z-g.z)<110,f=near?{x:g.x*.75,z:g.z*.75}:mid;face(cv2,m.x,m.z,m.y-h*.03,w,h,f.x,f.z);}}
  if(opt.gallery){const p0=hole.pts[hole.pts.length-2],l=Math.hypot(g.x-p0.x,g.z-p0.z)||1,dx=(g.x-p0.x)/l,dz=(g.z-p0.z)/l,R=Math.max(g.a,g.b)+9;for(const a of [-.75,0,.75]){const c=Math.cos(a),s=Math.sin(a),x=g.x+(dx*c-dz*s)*R,z=g.z+(dz*c+dx*s)*R,q=hole.lie(x,z);if(q==='water'||q==='ice')continue;face(opt.gallery,x,z,hole.height(x,z)-.1,10.4,2.6,g.x,g.z);}}}
 // sky dome around the camera
 const sky=(()=>{const B=GLm.builder(),R=120,yT=R*.9,yB=-R*.3,N=48,hv=400/512;const rows=[[yT,0],[0,hv],[yB,1]];const idx=[];
  for(const [y,v] of rows){const row=[];for(let i=0;i<=N;i++){const a=(i%N)/N*6.283185307;row.push(B.v(Math.sin(a)*R,y,Math.cos(a)*R,0,1,0,i/N*2,v,[255,255,255,255]));}idx.push(row);}
  for(let k=0;k<2;k++)for(let i=0;i<N;i++){const a=idx[k][i],b=idx[k][i+1],c=idx[k+1][i+1],d=idx[k+1][i];B.tri(a,b,c);B.tri(a,c,d);}return keep(G.mesh(B.done()));})();
 // flag pole + cup + tee markers (static)
 const cup=hole.cup,cupY=hole.height(cup.x,cup.z),deco=(()=>{const B=GLm.builder();
  B.box(cup.x-.02,cupY,cup.z-.02,cup.x+.02,cupY+2.3,cup.z+.02,[245,245,245,255]);B.box(cup.x-.021,cupY+2.0,cup.z-.021,cup.x+.021,cupY+2.3,cup.z+.021,[220,30,40,255]);
  for(const [tx] of [[-3.2],[3.2]]){B.sphere(.14,10,6,tx,hole.height(tx,2)+.12,2,[240,200,40,255]);}return keep(G.mesh(B.done()));})();
 const cupMesh=(()=>{const B=GLm.builder(),N=20,y=cupY+.032,c=B.v(cup.x,y,cup.z,0,1,0,0,0,[8,8,8,255]),r=[];for(let i=0;i<=N;i++){const a=i/N*6.283;r.push(B.v(cup.x+Math.cos(a)*.11,y,cup.z+Math.sin(a)*.11,0,1,0,0,0,[8,8,8,255]));}for(let i=0;i<N;i++)B.tri(c,r[i+1],r[i]);
  const r2=[],r3=[];for(let i=0;i<=N;i++){const a=i/N*6.283;r2.push(B.v(cup.x+Math.cos(a)*.11,y,cup.z+Math.sin(a)*.11,0,1,0,0,0,[250,250,250,255]));r3.push(B.v(cup.x+Math.cos(a)*.15,y,cup.z+Math.sin(a)*.15,0,1,0,0,0,[250,250,250,255]));}
  for(let i=0;i<N;i++){B.tri(r2[i],r2[i+1],r3[i+1]);B.tri(r2[i],r3[i+1],r3[i]);}return keep(G.mesh(B.done()));})();
 const flagTex=tex(A.flagCanvas()),flagMesh=keep(G.mesh(GLm.builder().done())),ballMesh=keep(G.mesh((()=>{const B=GLm.builder();B.sphere(1,16,10,0,0,0,[250,250,250,255]);return B.done();})()));
 const shadowMesh=keep(G.mesh((()=>{const B=GLm.builder(),N=16,c=B.v(0,0,0,0,1,0,0,0,[0,0,0,120]),r=[];for(let i=0;i<=N;i++){const a=i/N*6.283;r.push(B.v(Math.cos(a),0,Math.sin(a),0,1,0,0,0,[0,0,0,0]));}for(let i=0;i<N;i++)B.tri(c,r[i+1],r[i]);return B.done();})()));
 const dyn={trail:keep(G.mesh(GLm.builder().done())),marker:keep(G.mesh(GLm.builder().done())),grid:keep(G.mesh(GLm.builder().done())),dots:keep(G.mesh(GLm.builder().done())),rings:keep(G.mesh(GLm.builder().done())),putt:keep(G.mesh(GLm.builder().done()))};
 // putting grid: lines every metre over the green, a little above it; dots flow downhill (slope speed)
 const gridLines=(()=>{const B=GLm.builder(),w=.03;for(let gx=Math.floor(g.x-gr);gx<=g.x+gr;gx+=1)for(let z=g.z-gr;z<g.z+gr;z+=.5){if(hole.lie(gx,z)!=='green'||hole.lie(gx,z+.5)!=='green')continue;const y0=hole.height(gx,z)+.04,y1=hole.height(gx,z+.5)+.04;B.quad([gx-w,y0,z],[gx-w,y1,z+.5],[gx+w,y1,z+.5],[gx+w,y0,z],[0,1,0],[0,0,1,1],[255,255,255,55]);}
  for(let gz=Math.floor(g.z-gr);gz<=g.z+gr;gz+=1)for(let x=g.x-gr;x<g.x+gr;x+=.5){if(hole.lie(x,gz)!=='green'||hole.lie(x+.5,gz)!=='green')continue;const y0=hole.height(x,gz)+.04,y1=hole.height(x+.5,gz)+.04;B.quad([x,y0,gz-w],[x,y0,gz+w],[x+.5,y1,gz+w],[x+.5,y1,gz-w],[0,1,0],[0,0,1,1],[255,255,255,55]);}
  return B.done();})();G.update(dyn.grid,gridLines);
 const dots=[];{const r=(i)=>((i*9301+49297)%233280)/233280;for(let i=0;i<160;i++){const x=g.x+(r(i)-.5)*2*gr,z=g.z+(r(i+999)-.5)*2*gr;if(hole.lie(x,z)==='green')dots.push({x,z,x0:x,z0:z,t:r(i+7)*3});}}
 let flagT=0,wt=0;const KL=Math.hypot(...GR.KEY),KEYN=GR.KEY.map(v=>v/KL);
 function stepDots(dt){for(const d of dots){const n=hole.normal(d.x,d.z),sx=-n[0],sz=-n[2],s=Math.hypot(sx,sz);d.t+=dt;if(s<.002||d.t>3||hole.lie(d.x,d.z)!=='green'){d.x=d.x0;d.z=d.z0;d.t=0;continue;}const v=Math.min(1.4,.3+s*40);d.x+=n[0]/s*v*dt;d.z+=n[2]/s*v*dt;}}
 function draw(W,H,cam,o={}){const {eye,tgt,fov=50}=cam,view=GLm.lookAt(eye,tgt),proj=GLm.perspective(fov*Math.PI/180,W/H,.1,4000);
  const fogC=ground.fogC,LK=ground.look,fogN=theme==='moon'?700:theme==='desert'?260:170,fogF=theme==='moon'?5200:theme==='desert'?1700:1250;
  if(!G.begin({w:W,h:H,view,proj,eye,key:KEYN,keyCol:LK.sun.map(v=>v*1.05),ambTop:LK.amb,ambBot:LK.bot,fog:fogC,fogNear:fogN,fogFar:fogF,clear:fogC}))return null;
  const at=(x,y,z,s=1)=>GLm.at(x,y,z,s),vp=mul(proj,view,new Float32Array(16));wt+=o.dt||0;
  G.draw(sky,at(eye[0],eye[1]*.6,eye[2]),{tex:skyTex,emis:1,noDepth:true,depthWrite:false});
  G.draw(far,null,{emis:.35});
  ground.draw(vp,eye,[fogN,fogF],o.q??1);ground.drawWater(vp,eye,[fogN,fogF],wt);
  G.draw(deco,null,{spec:[.4,30]});G.draw(cupMesh,null,{emis:.3});
  // flag cloth: a waving strip at the top of the pole, blowing downwind
  flagT+=o.dt||0;{const wnd=hole.wind||{x:0,z:1},wl=Math.hypot(wnd.x,wnd.z)||1,dx=wnd.x/wl,dz=wnd.z/wl,B=GLm.builder(),N=8,L=.62,Hh=.4,top=cupY+2.28,flap=.1+Math.min(.25,wl*.03);
   for(let i=0;i<N;i++){const f0=i/N,f1=(i+1)/N,w0=Math.sin(flagT*7-f0*5)*flap*f0,w1=Math.sin(flagT*7-f1*5)*flap*f1,x0=cup.x+dx*L*f0-dz*w0,z0=cup.z+dz*L*f0+dx*w0,x1=cup.x+dx*L*f1-dz*w1,z1=cup.z+dz*L*f1+dx*w1;
    B.quad([x0,top-Hh,z0],[x1,top-Hh,z1],[x1,top,z1],[x0,top,z0],[0,1,0],[f0,1,f1,0],[255,255,255,255]);}
   G.update(flagMesh,B.done());G.draw(flagMesh,null,{tex:flagTex,emis:.35,cut:.3});}
  ground.drawTufts(o.grass||null);
  // trees (cut-out)
  for(const tm of treeMeshes)G.draw(tm.m,null,{tex:tm.t,cut:.45,emis:.1,up:1});
  for(const b of boards)G.draw(b.m,null,{tex:b.t,cut:.5,emis:theme==='moon'?.5:.3});
  // putting grid
  if(o.grid){G.draw(dyn.grid,null,{emis:1,blend:true,depthWrite:false});stepDots(o.dt||0);const B=GLm.builder(),cr=Math.hypot(eye[0]-g.x,eye[2]-g.z),w=Math.max(.05,cr*.006);
   for(const d of dots){const y=hole.height(d.x,d.z)+.06,n=hole.normal(d.x,d.z),s=Math.hypot(n[0],n[2]),k=Math.min(1,s*25),c=[255,255*(1-k*.6),60+120*(1-k),220];B.quad([d.x-w,y,d.z-w],[d.x-w,y,d.z+w],[d.x+w,y,d.z+w],[d.x+w,y,d.z-w],[0,1,0],[0,0,1,1],c);}
   G.update(dyn.dots,B.done());G.draw(dyn.dots,null,{emis:1,blend:true,depthWrite:false});}
  // aim marker (ring on the ground) + the dashed line to it
  if(o.marker){const {x,z,r=2.2,col=[255,220,70]}=o.marker,B=GLm.builder(),N=32,y0=hole.height(x,z)+.15;
   for(let i=0;i<N;i++){const a0=i/N*6.283,a1=(i+1)/N*6.283,ri=r*.78;B.quad([x+Math.cos(a0)*ri,y0,z+Math.sin(a0)*ri],[x+Math.cos(a0)*r,y0,z+Math.sin(a0)*r],[x+Math.cos(a1)*r,y0,z+Math.sin(a1)*r],[x+Math.cos(a1)*ri,y0,z+Math.sin(a1)*ri],[0,1,0],[0,0,1,1],[...col,230]);}
   if(o.marker.from){const f=o.marker.from,L=Math.hypot(x-f.x,z-f.z),n=Math.floor(L/2.4),dx=(x-f.x)/L,dz=(z-f.z)/L,w=Math.min(.12,Math.max(.03,L*.002));
    for(let i=1;i<n;i++){if(i%2)continue;const ax=f.x+dx*i*2.4,az=f.z+dz*i*2.4,bx=ax+dx*1.4,bz=az+dz*1.4,ya=hole.height(ax,az)+.12,yb=hole.height(bx,bz)+.12;B.quad([ax-dz*w,ya,az+dx*w],[ax+dz*w,ya,az-dx*w],[bx+dz*w,yb,bz-dx*w],[bx-dz*w,yb,bz+dx*w],[0,1,0],[0,0,1,1],[255,255,255,110]);}}
   G.update(dyn.marker,B.done());G.draw(dyn.marker,null,{emis:1,blend:true,depthWrite:false});}
  // targets and distance lines on the ground (the range, long drive, closest to the pin)
  if(o.rings||o.lines){const B=GLm.builder();for(const q of o.rings||[]){const N=40,y=(a,r)=>hole.height(q.x+Math.cos(a)*r,q.z+Math.sin(a)*r)+.12;for(let i=0;i<N;i++){const a0=i/N*6.2832,a1=(i+1)/N*6.2832,r0=q.r0||0,r1=q.r;B.quad([q.x+Math.cos(a0)*r0,y(a0,r0),q.z+Math.sin(a0)*r0],[q.x+Math.cos(a0)*r1,y(a0,r1),q.z+Math.sin(a0)*r1],[q.x+Math.cos(a1)*r1,y(a1,r1),q.z+Math.sin(a1)*r1],[q.x+Math.cos(a1)*r0,y(a1,r0),q.z+Math.sin(a1)*r0],[0,1,0],[0,0,1,1],q.col);}}
   for(const q of o.lines||[]){const n=Math.ceil((q.x1-q.x0)/3),w=q.w||.35;for(let i=0;i<n;i++){const xa=q.x0+i*3,xb=Math.min(q.x1,xa+3),ya=hole.height(xa,q.z)+.1,yb=hole.height(xb,q.z)+.1;B.quad([xa,ya,q.z-w],[xa,ya,q.z+w],[xb,yb,q.z+w],[xb,yb,q.z-w],[0,1,0],[0,0,1,1],q.col);}}
   G.update(dyn.rings,B.done());G.draw(dyn.rings,null,{emis:.9,blend:true,depthWrite:false});}
  // ball trail (camera-facing ribbon)
  if(o.trail&&o.trail.length>1){const B=GLm.builder(),pts=o.trail;for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2],cx=eye[0]-a[0],cy=eye[1]-a[1],cz=eye[2]-a[2];
    let nx=vy*cz-vz*cy,ny=vz*cx-vx*cz,nz=vx*cy-vy*cx;const l=Math.hypot(nx,ny,nz)||1,d=Math.hypot(cx,cy,cz),w=Math.max(.05,d*.0028);nx*=w/l;ny*=w/l;nz*=w/l;const al=Math.round(200*(i+1)/pts.length);
    B.quad([a[0]-nx,a[1]-ny,a[2]-nz],[b[0]-nx,b[1]-ny,b[2]-nz],[b[0]+nx,b[1]+ny,b[2]+nz],[a[0]+nx,a[1]+ny,a[2]+nz],[0,1,0],[0,0,1,1],[255,255,240,al]);}
   G.update(dyn.trail,B.done());G.draw(dyn.trail,null,{emis:1,blend:true,depthWrite:false});}
  // the line a putt would take from here (the green book)
  if(o.path&&o.path.length>1){const B=GLm.builder(),pts=o.path,w=.022;for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w,ya=hole.height(a[0],a[1])+.045,yb=hole.height(b[0],b[1])+.045,al=Math.round(235*(1-i/pts.length)+20);B.quad([a[0]-nx,ya,a[1]-nz],[a[0]+nx,ya,a[1]+nz],[b[0]+nx,yb,b[1]+nz],[b[0]-nx,yb,b[1]-nz],[0,1,0],[0,0,1,1],[255,236,90,al]);}G.update(dyn.putt,B.done());G.draw(dyn.putt,null,{emis:1,blend:true,depthWrite:false});}
  // ball + shadow (drawn bigger when far, so it never vanishes)
  for(const b of o.balls||[]){const d=Math.hypot(eye[0]-b.x,eye[1]-b.y,eye[2]-b.z),r=Math.max(P.BALL_R*1.4,d*.0045),gy=hole.height(b.x,b.z);
   G.draw(shadowMesh,GLm.poseM(b.x,gy+.03,b.z,[0,0,0,1],r*1.3),{blend:true,depthWrite:false,emis:1});
   G.draw(ballMesh,GLm.at(b.x,Math.max(b.y,gy)+r,b.z,r),{tint:b.tint||[1,1,1,1],spec:[.9,60],emis:.25});}
  return {view,proj};}
 function project(x,y,z){return G.project(x,y,z);}
 function dispose(){ground.dispose();for(const m of meshes)try{G.freeMesh(m);}catch{}for(const t of texes)try{G.freeTexture(t);}catch{}}
 return {draw,project,dispose,cupY,bounds:{bx0:E.x0,bx1:E.x1,bz0:E.z0,bz1:E.z1}};}
// the hole map for the HUD (top-down, north up the screen = toward the green), cached
function holeMap(hole,theme,W,Hh){const T=THEMES[theme]||THEMES.park,c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d'),cols=colsOf(theme);
 const xs=hole.pts.map(p=>p.x),zs=hole.pts.map(p=>p.z),x0=Math.min(...xs)-45,x1=Math.max(...xs)+45,z0=-25,z1=Math.max(...zs)+25,k=Math.min(W/(x1-x0),Hh/(z1-z0)),ox=(W-(x1-x0)*k)/2,oy=(Hh-(z1-z0)*k)/2;
 const im=g.createImageData(W,Hh);for(let j=0;j<Hh;j++)for(let i=0;i<W;i++){const x=x1-(i-ox)/k,z=z1-(j-oy)/k,l=hole.lie(x,z),cc=l==='water'?(theme==='island'?cols.water:[60,120,190]):cols[l]||cols.rough,o=(j*W+i)*4;im.data[o]=cc[0];im.data[o+1]=cc[1];im.data[o+2]=cc[2];im.data[o+3]=l==='ob'?120:235;}
 g.putImageData(im,0,0);for(const t of hole.trees){g.fillStyle='rgba(20,50,20,.75)';g.beginPath();g.arc(ox+(x1-t.x)*k,oy+(z1-t.z)*k,Math.max(1.2,t.cr*k*.8),0,6.28);g.fill();}
 const map=(x,z)=>[ox+(x1-x)*k,oy+(z1-z)*k];return {c,map,k};}
Object.assign(exports,{createScene,holeMap,LIE_COL});
