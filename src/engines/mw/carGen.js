"use strict";
// City game: CAR MODELS BUILT IN CODE (Dec 27, owner: "Make the cars look more realistic and less blocky" / "I want cars to
// look really real"). Replaces the CC0 low-poly pack (kept only as a reference in assets/originals/city/cars): every model is a
// smooth lofted body made from a side profile, a plan shape and a cross-section, in real metres at the game's own car sizes
// (cars.js MODELS), so carModel's scale is 1 and nothing is squashed.
//  BODY (a loft): stations along z (dense at the rounded ends and round the wheel arches); at each one a ring of points:
//   underside, the wheel well (inner wall + ceiling where an arch cuts the side), the side panel (a gentle bulge and a
//   character line), the shoulder, the greenhouse side (glass between seals, pillars) and the roof / hood / deck across.
//   The plan shape rounds the corners: a superellipse whose depth changes with height = a raked bumper, a hood edge set back.
//  Every quad takes a material from where it is: paint, glass, black trim, chrome, head lamp, tail lamp, grille, plate,
//   livery colours. Normals are smoothed over the outer skin (glass and lamps sit flush with the paint) but not into the dark
//   underside and wheel wells, so those edges stay crisp.
//  Extras: mirrors, door handles, exhausts, roof rails, light bars, the taxi sign, push bars, spoilers, ladders.
//  Wheels: a lathed tyre (tread, rounded shoulders, sidewall) and a rim with spokes, a brake disc behind; radius 1, width 1,
//   axis X (cars.js wheelMatrix scales them by wr / ww).
//  Output = the library the CAR1 file gives (cars.js parseCarLib: meta.models + f (pos, nrm, colour) + ib) plus uv, so the
//   cabin, seats, doors, dents and car pictures work unchanged. Extra ranges head / tail (the lamps, lit at night) and, per
//   vertex, alpha = how glossy that part is (render.js draw {ga:1}): paint and chrome 1, black plastic .3, rubber .1.
//  No requires: tests can load it alone. makeLib(lod) 0 = near, 1 = far (fewer stations, a simpler wheel).

const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
// monotone cubic through [[x,y],...] (x ascending), flat outside
function mono(pts){const n=pts.length,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);if(n===1)return ()=>ys[0];const d=[],m=new Array(n);
 for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/((xs[i+1]-xs[i])||1e-9));
 m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
 for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0;continue;}const a=m[i]/d[i],b=m[i+1]/d[i],s=a*a+b*b;if(s>9){const t=3/Math.sqrt(s);m[i]=t*a*d[i];m[i+1]=t*b*d[i];}}
 return x=>{if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];let i=0;while(x>xs[i+1])i++;const h=xs[i+1]-xs[i],t=(x-xs[i])/h,t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*m[i+1];};}

// ---------------------------------------------------------------- materials: [range, colour, gloss 0..255]
const MAT={paint:['paint',[255,255,255],255],black:['trim',[30,30,32],80],under:['trim',[13,13,14],6],chrome:['trim',[205,208,214],255],
 glass:['glass',[255,255,255],255],head:['head',[226,229,234],255],tail:['tail',[150,14,16],255],plate:['trim',[230,230,222],50],
 grille:['trim',[16,16,18],150],seal:['trim',[12,12,13],60],bed:['trim',[34,34,36],25],soft:['trim',[30,30,33],10],amber:['trim',[235,135,25],255],
 white:['trim',[238,238,238],210],rubber:['wheel',[22,22,24],22],side:['wheel',[31,31,33],26],disc:['wheel',[92,92,96],170],dark:['wheel',[40,41,44],70]};
const matOf=k=>{if(MAT[k])return MAT[k];const pre={'h:':'head','t:':'tail'}[k.slice(0,2)];if(pre){const p=k.slice(2).split(',').map(Number);return MAT[k]=[pre,[p[0],p[1],p[2]],p[3]??255];}if(k.startsWith('c:')){const p=k.slice(2).split(',').map(Number);return MAT[k]=[p[4]?'wheel':'trim',[p[0],p[1],p[2]],p[3]??220];}if(k.startsWith('w:')){const p=k.slice(2).split(',').map(Number);return MAT[k]=['wheel',[p[0],p[1],p[2]],p[3]??220];}return MAT.black;};
const RANGES=['paint','trim','glass','head','tail','wheel'];

function newModel(){const o={V:[],I:{}};for(const r of RANGES)o.I[r]=[];return o;}
// a grid surface: G[i][m] = [x,y,z]; quad (i,m)-(i+1,m+1) takes matOf(i,m) (null = none); wrap = rings closed.
// Normals: area-weighted per position and smoothing group (groupOf(mat)), so collapsed points and the two halves meeting at
// the centre line share one normal. uvOf(i,m) optional.
function loft(M,G,mat,{wrap=true,group=()=>0,uv=null,shade=null}={}){const ni=G.length,nm=G[0].length,mm=wrap?nm:nm-1;const acc=new Map(),gid=new Map(),kid=new Map(),kl=[];
 // position keys: millimetres packed in one number (exact below 2^53) + the smoothing group
 const key=(p,g)=>((Math.round(p[0]*1000)+16384)*32768+(Math.round(p[1]*1000)+16384))*262144+(Math.round(p[2]*1000)+16384)*8+g;
 const quads=[];let cx=0,cy=0,cz=0,cn=0;
 for(let i=0;i<ni-1;i++)for(let m=0;m<mm;m++){const k=mat(i,m);if(!k)continue;const m2=(m+1)%nm,a=G[i][m],b=G[i+1][m],c=G[i+1][m2],d=G[i][m2];
  const gk=group(k);let g=gid.get(gk);if(g==null){g=gid.size&7;gid.set(gk,g);}let ki=kid.get(k);if(ki==null){ki=kl.length;kid.set(k,ki);kl.push(k);}
  quads.push(i,m,m2,ki,g);
  // the quad's normal (both diagonals' cross product = twice the area, robust when a corner collapses)
  const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  cx+=a[0];cy+=a[1];cz+=a[2];cn++;
  for(const v of [a,b,c,d]){const kk=key(v,g),s=acc.get(kk);if(s){s[0]+=nx;s[1]+=ny;s[2]+=nz;}else acc.set(kk,[nx,ny,nz,v]);}}
 if(!cn)return;cx/=cn;cy/=cn;cz/=cn;
 // outward normals: flip the lot when they mostly point at the middle of the surface
 {let s=0;for(const v of acc.values())s+=v[0]*(v[3][0]-cx)+v[1]*(v[3][1]-cy)+v[2]*(v[3][2]-cz);if(s<0)for(const v of acc.values()){v[0]=-v[0];v[1]=-v[1];v[2]=-v[2];}}
 const idx=new Map(),V=M.V;
 const vert=(i,m,ki,g)=>{const id=(i*nm+m)*64+ki;let j=idx.get(id);if(j!=null)return j;const p=G[i][m],s=acc.get(key(p,g)),l=Math.hypot(s[0],s[1],s[2])||1,mt=matOf(kl[ki]),col=mt[1],t=uv?uv(i,m):null;
  const sh=shade&&mt[0]!=='glass'?shade(i,m):1;j=V.length;V.push([p[0],p[1],p[2],s[0]/l,s[1]/l,s[2]/l,col[0]*sh,col[1]*sh,col[2]*sh,mt[2],t?t[0]:0,t?t[1]:0]);idx.set(id,j);return j;};
 const tri=(L,A,B,C)=>{const P=V[A],Q=V[B],R=V[C],ex=Q[0]-P[0],ey=Q[1]-P[1],ez=Q[2]-P[2],fx=R[0]-P[0],fy=R[1]-P[1],fz=R[2]-P[2],
  nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx;if(nx*nx+ny*ny+nz*nz<1e-18)return;
  // wind it the way its normals face (front-facing from outside)
  if(nx*(P[3]+Q[3]+R[3])+ny*(P[4]+Q[4]+R[4])+nz*(P[5]+Q[5]+R[5])<0)L.push(A,C,B);else L.push(A,B,C);};
 for(let q=0;q<quads.length;q+=5){const i=quads[q],m=quads[q+1],m2=quads[q+2],ki=quads[q+3],g=quads[q+4],L=M.I[matOf(kl[ki])[0]];
  const A=vert(i,m,ki,g),B=vert(i+1,m,ki,g),C=vert(i+1,m2,ki,g),D=vert(i,m2,ki,g);tri(L,A,B,C);tri(L,A,C,D);}}
// a flat quad (spoke walls): its own four corners, one normal
function quad(M,a,b,c,d,k){const mt=matOf(k),ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz);if(l<1e-12)return;nx/=l;ny/=l;nz/=l;
 const j=M.V.length;for(const p of [a,b,c,d])M.V.push([p[0],p[1],p[2],nx,ny,nz,mt[1][0],mt[1][1],mt[1][2],mt[2],0,0]);M.I[mt[0]].push(j,j+1,j+2,j,j+2,j+3);}
// a superellipsoid (e 2 = ellipsoid, bigger = boxier) centred c with radii r; rot = yaw about y
function blob(M,c,r,k,{e=2.6,nu=12,nv=8,rot=0,ez=null}={}){const q=(t,p)=>Math.sign(t)*Math.pow(Math.abs(t),p),G=[],cr=Math.cos(rot),sr=Math.sin(rot),e2=ez||e;
 for(let i=0;i<=nv;i++){const v=-Math.PI/2+Math.PI*i/nv,row=[];for(let j=0;j<nu;j++){const u=Math.PI*2*j/nu;let x=r[0]*q(Math.cos(v),2/e)*q(Math.cos(u),2/e2),y=r[1]*q(Math.sin(v),2/e),z=r[2]*q(Math.cos(v),2/e)*q(Math.sin(u),2/e2);
  row.push([c[0]+x*cr+z*sr,c[1]+y,c[2]-x*sr+z*cr]);}G.push(row);}
 loft(M,G,()=>k,{group:()=>k});}
// a box with slightly rounded edges (blob with a high exponent)
const box=(M,x0,y0,z0,x1,y1,z1,k,o={})=>blob(M,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[Math.abs(x1-x0)/2,Math.abs(y1-y0)/2,Math.abs(z1-z0)/2],k,{e:o.e||8,nu:o.nu||8,nv:o.nv||4,rot:o.rot||0});
// a tube between two points (bars, posts, exhausts)
function tube(M,a,b,r,k,n=8,cap=true){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);const w=[d[0]/l,d[1]/l,d[2]/l];let u=Math.abs(w[1])<.9?[0,1,0]:[1,0,0];
 let p=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]];const pl=Math.hypot(...p);p=p.map(v=>v/pl);const q=[w[1]*p[2]-w[2]*p[1],w[2]*p[0]-w[0]*p[2],w[0]*p[1]-w[1]*p[0]];
 const ring=(c,rr)=>{const o=[];for(let j=0;j<n;j++){const t=j/n*Math.PI*2,cs=Math.cos(t)*rr,sn=Math.sin(t)*rr;o.push([c[0]+p[0]*cs+q[0]*sn,c[1]+p[1]*cs+q[1]*sn,c[2]+p[2]*cs+q[2]*sn]);}return o;};
 const G=cap?[ring(a,0),ring(a,r),ring(b,r),ring(b,0)]:[ring(a,r),ring(b,r)];loft(M,G,()=>k);}

// ---------------------------------------------------------------- the body
const US=[0,.07,.17,.3,.44,.58,.71,.83,.93,1],US1=[0,.2,.45,.7,.9,1],US2=[0,.45,.85,1];// side samples (rocker .. under the shoulder); far = fewer
const SHAPE=mono([[0,.95],[.08,.972],[.25,.993],[.42,1],[.6,.996],[.78,.986],[.9,.976],[1,.966]]);// side bulge by height
const GS=[0,.07,.38,.72,.93,1],GS1=[0,.07,.55,.93,1],GS2=[0,.1,.9,1];// greenhouse side: seal, glass, seal
const RA=[.94,.74,.5,.25,0],RA1=[.94,.55,0],RA2=[.9,0];// across the roof / hood from the edge to the centre line
let LOD=0,LAMPS={};
function body(M,S,lod){lod=lod??LOD;const us=lod>1?US2:lod?US1:US,gs=lod>1?GS2:lod?GS1:GS,ra=lod>1?RA2:lod?RA1:RA;
 const zA=S.zA??-S.L/2,zB=S.zB??S.L/2,len=zB-zA,hw0=S.W/2,yb0=S.yb,belt=mono(S.belt),rs=S.rs??.07,has=S.zWs!=null;
 const Lm=S.lamps||{},uMid=y=>(y-yb0)/(belt((zA+zB)/2)-rs-yb0);S._fbU=Lm.fb?uMid(Lm.fb[1]):-1;S._rbU=Lm.rb?uMid(Lm.rb[1]):-1;S._sillU=S.sill?uMid(S.sill):-1;
 const rows=(()=>{let r=[...us,...(S.rows||[]),...[S._fbU,S._rbU,S._sillU].filter(u=>u>0&&u<1)];if(S.rowsY){const zm=(zA+zB)/2,st=belt(zm)-rs;r.push(...S.rowsY.map(y=>(y-yb0)/(st-yb0)).filter(u=>u>0&&u<1));}return [...new Set(r.map(u=>Math.round(u*1000)/1000))].sort((a,b)=>a-b);})();
 const zF0=zB-S.dF,zR0=zA+S.dR,axles=S.axles||[S.fa,S.ra],wr=S.wr,ax=S.archW??wr+.1,aTop=S.archTop??wr*2+.06;S._af=Math.max(...axles)+ax;S._ar=Math.min(...axles)-ax;
 const crown=S.crown??.028,cv=S.conv??.25,cvR=S.convR??.15,tumble=S.tumble??.8;
 const roofY=z=>{if(!has)return 0;const m=(S.zRf+S.zRr)/2,h=Math.max(.01,(S.zRf-S.zRr)/2),t=(z-m)/h;return S.H-crown*t*t*(S.roofDip??1);};
 const wcv=(t,c)=>t*((1+c)-c*t);
 const topY=(z,b)=>{if(!has||z<=S.zDk||z>=S.zWs)return b;if(z<S.zRr){const t=(z-S.zDk)/(S.zRr-S.zDk);return b+(roofY(S.zRr)-b)*wcv(t,cvR);}
  if(z>S.zRf){const t=(S.zWs-z)/(S.zWs-S.zRf);return b+(roofY(S.zRf)-b)*wcv(t,cv);}return roofY(z);};
 const flare=S.flare||0,waist=S.waist||0;
 const hwAt=z=>{let k=1-flare*.5;for(const a of axles)k+=flare*Math.exp(-(((z-a)/.55)**2));if(waist&&has)k-=waist*Math.exp(-(((z-(S.zRf+S.zRr)/2)/.5)**2));return hw0*k;};
 const rakeF=S.rakeF||[.2,.1],rakeR=S.rakeR||[.1,.12],bF=S.bumpF??.5,bR=S.bumpR??.55;
 const rake=(y,r,bump,top)=>y>bump?r[0]*Math.pow(sm((y-bump)/Math.max(.05,top-bump)),S.rakeP??1):r[1]*sm((bump-y)/Math.max(.05,bump-yb0));
 const nF=S.nF??2.3,nR=S.nR??2.4,noseTop=belt(zB),tailTop=belt(zA);
 const fac=(z,y)=>{if(z>zF0){const ze=zB-rake(y,rakeF,bF,noseTop+.06);if(z>=ze)return 0;const t=(z-zF0)/(ze-zF0);return Math.pow(1-Math.pow(clamp(t,0,1),nF),1/nF);}
  if(z<zR0){const ze=zA+rake(y,rakeR,bR,tailTop+.06);if(z<=ze)return 0;const t=(zR0-z)/(zR0-ze);return Math.pow(1-Math.pow(clamp(t,0,1),nR),1/nR);}return 1;};
 const ybAt=z=>yb0+(S.liftF||0)*Math.pow(sm((z-(zB-S.dF*1.3))/(S.dF*1.3)),1.4)+(S.liftR||0)*Math.pow(sm(((zA+S.dR*1.3)-z)/(S.dR*1.3)),1.4);
 const archAt=z=>{let y=0;for(const a of axles){const dz=(z-a)/ax;if(Math.abs(dz)<1)y=Math.max(y,Math.sqrt(1-dz*dz));}return y;};
 // stations
 const zs=[],add=z=>{if(z>=zA-1e-6&&z<=zB+1e-6)zs.push(clamp(z,zA,zB));};
 const NF=lod>1?5:lod?8:16,NR=lod>1?4:lod?7:13,step=lod>1?.45:lod?.24:.11,NA=lod>1?4:lod?6:12;
 for(let k=0;k<=NF;k++){const th=k/NF*Math.PI/2;add(zF0+Math.pow(Math.sin(th),2/nF)*(zB-zF0));}
 for(let k=0;k<=NR;k++){const th=k/NR*Math.PI/2;add(zR0-Math.pow(Math.sin(th),2/nR)*(zR0-zA));}
 for(let z=zR0;z<zF0;z+=step)add(z);
 for(const a of axles)for(let k=0;k<=NA;k++)add(a-ax*Math.cos(k/NA*Math.PI));
 if(has)for(const z of [S.zWs,S.zWs-.05,S.zRf,S.zRr,S.zDk,...(lod?[]:[S.zWs-.12])])add(z);
 for(const w of S.windows||[])for(const z of [w[0],w[1]])add(z);for(const p of S.pillars||[])for(const z of [p[0]-p[1],p[0]+p[1]])add(z);
 for(const z of S.extraZ||[])add(z);
 // (the very first and last stations stay exactly at the ends: there every ring closes to a line)
 zs.sort((a,b)=>a-b);const Z=[];for(const z of zs){if(!Z.length||z-Z[Z.length-1]>.006)Z.push(z);else if(z>=zB-1e-9)Z[Z.length-1]=z;}
 // rings
 const segTag=[];const half=[];
 const G=Z.map((z,i)=>{const b=belt(z),top=topY(z,b),gh=top-b,yb=ybAt(z),hw=hwAt(z),sTop=b-rs;
  const ar=archAt(z),yA=yb+(aTop-yb)*ar,kIn=clamp((yA-yb)/.05,0,1),xIn=lerp(hw*.9,hw-S.ww-.13,kIn);
  const xs=u=>hw*SHAPE(clamp((u-yb0)/(sTop-yb0),0,1));
  const P=[[0,yb],[xIn,yb],[xIn,yA]];const T=['under','wall','ceil'];
  const ylo=Math.min(yA,sTop-.02);for(const u of rows){const y=Math.max(yb+(sTop-yb)*u,ylo);P.push([xs(y),y]);T.push('side');}
  const xsh=xs(sTop);P.push([xsh-rs*.22,b-rs*.35],[xsh-rs*.62,b-rs*.06],[xsh-rs*.82,b]);T.push('sh','sh','sh');
  const xg0=xsh-rs*.82-.012,hrR=hw*tumble*(S.roofTaper?1-S.roofTaper*Math.pow(clamp((z-(S.zRf+S.zRr)/2)/((S.zRf-S.zRr)/2||1),-1,1),2):1);
  const hr=lerp(xg0,hrR,sm(gh/.28)),rr=Math.min(S.rr??.07,gh*.45);
  for(const k of gs){const y=b+(top-rr-b)*k;P.push([lerp(xg0,hr+rr*.12,k)+(S.gBulge??.025)*Math.sin(Math.PI*k)*sm(gh/.2),y]);T.push('gs'+gs.indexOf(k));}
  P.push([hr-rr*.38,top-rr*.32],[hr-rr,top]);T.push('rr','rr');
  const cr=has&&gh>.02?(S.roofCrown??.035):(S.hoodCrown??.03);for(const k of ra){P.push([(hr-rr)*k,top+cr*(1-k*k)]);T.push('roof');}
  if(i===0){half.push(...T);}
  const fs=P.map(([x,y])=>fac(z,y));
  const left=P.map(([x,y],j)=>[x*fs[j],y,z]),n=left.length,ring=left.slice();for(let j=n-2;j>=1;j--){const p=left[j];ring.push([-p[0],p[1],p[2]]);}
  return {ring,z,b,top,gh,yb,yA,hw,fs,P};});
 // tags per full-ring segment m (left half: m = j; right half mirrored)
 const K=half.length,Mr=2*K-2,segOf=m=>m<K-1?{j:m+1,s:1}:{j:Mr-m,s:-1};// segment m joins ring points m and m+1; tag of the higher point
 const W=S.windows||[],PL=S.pillars||[];
 const q={};// the quad being judged
 const pick=S.mat||carMat;
 const mat=(i,m)=>{const A=G[i],B=G[i+1],{j,s}=segOf(m),t=half[j];const jA=s>0?j-1:j,jB=j;// half-ring indices of the segment's two points
  const pa=A.P,pb=B.P;q.tag=t;q.gsi=t[0]==='g'&&t[1]==='s'?+t[2]:-1;q.z=(A.z+B.z)/2;q.y=(pa[jA][1]+pa[jB][1]+pb[jA][1]+pb[jB][1])/4;q.f=(A.fs[jA]+A.fs[jB]+B.fs[jA]+B.fs[jB])/4;
  q.side=s;q.gh=(A.gh+B.gh)/2;q.belt=(A.b+B.b)/2;q.top=(A.top+B.top)/2;q.ra=j-(K-ra.length);q.gsTop=gs.length-2;q.yb=(A.yb+B.yb)/2;
  q.u=(q.y-q.yb)/Math.max(.05,q.belt-rs-q.yb);q.front=q.z>zF0-.01;q.rear=q.z<zR0+.01;return pick(S,q,W,PL);};
 const grid=G.map(g=>g.ring);
 loft(M,grid,mat,{group:k=>k==='under'?1:0,uv:(i,m)=>{const j=m<K?m:Mr-m;return [(Z[i]-zA)/len,j/(K-1)];},
  shade:(i,m)=>{const g=G[i],y=grid[i][m][1],u=(y-g.yb)/Math.max(.05,g.b-rs-g.yb);return .8+.2*sm(u/.32);}});
 // LAMPS, GRILLES, PLATES: shaped patches lying on the rounded ends (a few millimetres out), so their outlines are smooth
 // whatever the body's own tessellation: a grid over (plan factor f, height y), each cell coloured by the patch's style
 const secX=(z,y)=>{const b=belt(z),sTop=b-rs,hw=hwAt(z);if(y<=sTop)return hw*SHAPE(clamp((y-yb0)/(sTop-yb0),0,1));const s2=clamp((y-sTop)/rs,0,1);return hw*SHAPE(1)-rs*.82*(1-Math.sqrt(Math.max(0,1-s2*s2)));};
 const capP=(end,f,y)=>{const n=end>0?nF:nR,t=Math.pow(Math.max(0,1-Math.pow(clamp(Math.abs(f),0,1),n)),1/n);let z;
  if(end>0){const ze=zB-rake(y,rakeF,bF,noseTop+.06);z=zF0+t*(ze-zF0);}else{const ze=zA+rake(y,rakeR,bR,tailTop+.06);z=zR0-t*(zR0-ze);}return [f*secX(z,y),y,z];};
 const lampAt={};
 for(const pt of patchesOf(S)){const sides=pt.side===0?[0]:[1,-1];
  for(const sd of sides){const nu=lod>1?4:lod?Math.ceil((pt.nu||12)/2):pt.nu||12,nv=lod>1?2:lod?Math.max(2,Math.ceil((pt.nv||5)/2)):pt.nv||5,pe=pt.p||5,G2=[],yA=pt.yA||pt.y,yB=pt.yB||pt.y;
   for(let i=0;i<=nu;i++){const u=i/nu,f=sd===0?lerp(-pt.f[1],pt.f[1],u):sd*lerp(pt.f[0],pt.f[1],u),w=sd===0?.5:u,lo=lerp(yA[0],yB[0],w),hi=lerp(yA[1],yB[1],w),mid=(lo+hi)/2,r=Math.max(.03,Math.pow(Math.max(0,1-Math.pow(Math.abs(2*u-1),pe)),1/pe));
    const row=[];for(let j=0;j<=nv;j++){const y=mid+(j/nv-.5)*(hi-lo)*r,P0=capP(pt.end,f,y),Pf=capP(pt.end,f+(sd<0?-.004:.004),y),Py=capP(pt.end,f,y+.004);
     const ax=Pf[0]-P0[0],ay=Pf[1]-P0[1],az=Pf[2]-P0[2],bx=Py[0]-P0[0],by=Py[1]-P0[1],bz=Py[2]-P0[2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
     if(nx*P0[0]+nz*(P0[2]-(zA+zB)/2)<0){nx=-nx;ny=-ny;nz=-nz;}const off=pt.off??.006;row.push([P0[0]+nx*off,P0[1]+ny*off,P0[2]+nz*off]);}G2.push(row);}
   const sty=STY[pt.style]||STY.plate;loft(M,G2,(i,j)=>sty((i+.5)/nu,(j+.5)/nv),{wrap:false});
   if(pt.kind&&sd>=0&&!lampAt[pt.kind]){const P0=capP(pt.end,lerp(pt.f[0],pt.f[1],.7),(yB[0]+yB[1])/2);lampAt[pt.kind]=[Math.abs(P0[0]),P0[1],P0[2]];}}}
 for(const k in lampAt)if(!LAMPS[k])LAMPS[k]=lampAt[k];
 return {Z,G,fac,belt,topY,hwAt,lampAt,K,rows,jSh:3+rows.length+1,xsAt:(z,y)=>{const g=G[nearest(Z,z)];return g.hw*SHAPE(clamp((y-yb0)/(g.b-rs-yb0),0,1))*fac(z,y);}};}
const nearest=(Z,z)=>{let b=0;for(let i=1;i<Z.length;i++)if(Math.abs(Z[i]-z)<Math.abs(Z[b]-z))b=i;return b;};
const inY=(y,r)=>r&&y>=r[0]&&y<=r[1];
// lamp / grille / plate looks: (u across, v up) -> a material ('h:' head lamp, 't:' tail lamp, 'c:' trim colour)
const STY={
 proj:(u,v)=>{if(u>.9)return 'h:242,150,32,255';if(v<.2)return 'h:252,252,255,255';const d=Math.hypot((u-.48)*1.5,(v-.58)*1.1);if(d<.1)return 'h:250,250,252,255';if(d<.3)return 'h:78,84,94,255';return v>.88?'h:160,165,172,255':'h:200,205,214,255';},
 slim:(u,v)=>v>.66?'h:252,252,255,255':u>.9?'h:242,150,32,255':'h:196,201,210,255',
 round:(u,v)=>{const d=Math.hypot((u-.5)*2.6,(v-.5)*1.15);return d<.26?'h:250,250,250,255':d<.42?'h:168,172,178,255':'h:205,209,215,255';},
 bar:(u,v)=>u<.14?'t:236,236,236,255':v>.38&&v<.62?'t:112,8,10,255':'t:180,16,18,255',
 wide:(u,v)=>u<.05?'t:236,236,236,255':v>.4&&v<.6?'t:120,10,12,255':((u*9)|0)%2?'t:186,18,20,255':'t:160,14,16,255',
 tall:(u,v)=>v<.18?'t:236,236,236,255':v>.42&&v<.56?'t:120,10,12,255':'t:182,16,18,255',
 dot:(u,v)=>{const d=Math.hypot((u-.5)*2.4,(v-.5));return d<.3?'t:200,20,22,255':'t:120,10,12,255';},
 mesh:(u,v)=>v<.1||v>.9||u<.03||u>.97?'c:150,153,158,255':((v*7)|0)%2?'c:12,12,13,140':'c:30,30,32,140',
 chrome:(u,v)=>v<.08||v>.92||u<.03||u>.97?'c:215,218,222,255':((v*6)|0)%2?'c:192,195,200,255':'c:38,38,40,150',
 plate:(u,v)=>u<.06||u>.94||v<.12||v>.88?'c:40,40,44,120':'c:232,232,226,60'};
// the lamp boxes of a spec (lamps h / g / pf / t / pr: heights + plan factors) as patches
function patchesOf(S){const L=S.lamps||{},out=[];
 if(L.h)out.push({kind:'head',end:1,side:1,f:[L.h[2],L.h[3]],yA:[L.h[0]+(L.h[1]-L.h[0])*.15,L.h[1]-(L.h[1]-L.h[0])*.28],yB:[L.h[0],L.h[1]],style:S.headStyle||'proj',p:4,nu:14,nv:6});
 if(L.g)out.push({end:1,side:0,f:[0,L.g[2]],y:[L.g[0],L.g[1]],style:L.g[3]==='chrome'?'chrome':'mesh',p:7,nu:14,nv:6,off:.004});
 if(L.t)out.push({kind:'tail',end:-1,side:1,f:[L.t[2],L.t[3]],yA:[L.t[0]+(L.t[1]-L.t[0])*.1,L.t[1]-(L.t[1]-L.t[0])*.1],yB:[L.t[0],L.t[1]],style:S.tailStyle||(L.t[3]-L.t[2]>.6?'wide':L.t[1]-L.t[0]>.25?'tall':'bar'),p:5,nu:14,nv:5});
 if(L.pr)out.push({end:-1,side:0,f:[0,L.pr[2]],y:[L.pr[0],L.pr[1]],style:'plate',p:8,nu:6,nv:3,off:.014});
 return out;}
// the material of a body quad (q: tag, z, y, f = plan factor, side, gh = greenhouse height, gsi = greenhouse row, ra = across index)
function carMat(S,q,W,PL){const t=q.tag,L=S.lamps||{},paint=()=>S.livery?S.livery(q):'paint';
 if(t==='under'||t==='wall'||t==='ceil')return 'under';
 if(t==='side'||t==='sh'){
  if(q.z>S._af&&L.fb&&q.u<S._fbU)return L.fb[2]||'black';// lower lips: bumper to wheel arch
  if(q.z<S._ar&&L.rb&&q.u<S._rbU)return L.rb[2]||'black';
  if(S.sill&&t==='side'&&q.u<S._sillU)return 'black';
  return paint();}
 if(q.gsi>=0){if(q.gh<.05)return paint();
  const inW=W.some(w=>{const lo=w[0]+(w[2]||0)*(q.y-q.belt),hi=w[1]+(w[3]||0)*(q.y-q.belt);return q.z>lo&&q.z<hi&&(!w[4]||w[4]===q.side);});
  if(!inW)return S.pillarMat||paint();
  if(PL.some(p=>Math.abs(q.z-(p[0]+(p[2]||0)*(q.y-q.belt)))<p[1]))return 'black';
  if(q.gsi===0||q.gsi===q.gsTop)return 'seal';return 'glass';}
 if(t==='rr'){if(S.zWs!=null&&q.z>S.zRr-.02&&q.z<S.zRf+.02&&S.roofMat)return S.roofMat;return S.pillarMat&&q.gh>.05&&!(q.z<S.zRf&&q.z>S.zRr)?S.pillarMat:paint();}
 if(t==='roof'){if(S.bed&&q.z>S.bed[0]&&q.z<S.bed[1])return 'bed';
  if(S.zWs!=null&&q.gh>.03){const edge=q.ra<=0;
   if(q.z>S.zRf&&q.z<S.zWs){if(q.z>S.zWs-.055)return 'seal';return edge?(S.pillarMat||paint()):'glass';}
   if(q.z<S.zRr&&q.z>S.zDk){if(S.noRearGlass)return S.roofMat||paint();return edge?(S.pillarMat||paint()):'glass';}
   return S.roofMat||paint();}
  return paint();}
 return paint();}

// ---------------------------------------------------------------- extras
function mirrors(M,S,B,k='paint'){const z=S.zWs-.16,y=B.belt(z)+.1,x=B.xsAt(z,B.belt(z)-.08)+.02;
 for(const s of [1,-1]){blob(M,[s*(x+.13),y+.02,z-.02],[.1,.065,.075],k,{e:2.8,nu:10,nv:6});blob(M,[s*(x+.04),y-.03,z],[.06,.025,.05],'black',{e:3,nu:8,nv:4});
  box(M,s*(x+.08),y-.04,z-.096,s*(x+.21),y+.07,z-.09,'c:150,160,170,255');}}
function handles(M,S,B,zs,k='black'){for(const z of zs){const y=B.belt(z)-.13,x=B.xsAt(z,y);for(const s of [1,-1])blob(M,[s*(x+.006),y,z],[.012,.018,.075],k,{e:3,nu:8,nv:4});}}
function exhaust(M,S,B,xs,k='chrome'){const z=(S.zA??-S.L/2)+.18,y=S.yb+.07;for(const x of xs)tube(M,[x,y,z],[x,y,z-.24],.045,k,10);}
function roofRails(M,S,B){const z0=S.zRr+.1,z1=S.zRf-.08;for(const s of [1,-1]){const x=B.hwAt(0)*S.tumble*.86,y=S.H+.035;tube(M,[s*x,y,z0],[s*x,y,z1],.022,'black',6);
  for(const z of [z0,z1,(z0+z1)/2])box(M,s*x-.025,S.H-.01,z-.04,s*x+.025,y,z+.04,'black');}}
function lightbar(M,S,cols){const y=S.H+.005,z=(S.zRf+S.zRr)/2+.05,w=S.W*.36;box(M,-w,y,z-.13,w,y+.035,z+.13,'black',{e:6});
 blob(M,[w*.5,y+.075,z],[w*.48,.045,.1],cols[0],{e:5,nu:10,nv:4});blob(M,[-w*.5,y+.075,z],[w*.48,.045,.1],cols[1],{e:5,nu:10,nv:4});return y+.075;}
function pushbar(M,S){const z=S.L/2+.04,y0=S.yb+.12,y1=S.belt0+.02;for(const s of [1,-1]){box(M,s*.32,y0,z-.08,s*.42,y1,z+.04,'black');}
 box(M,-.42,y0+.08,z-.02,.42,y0+.18,z+.06,'black');box(M,-.42,y1-.1,z-.02,.42,y1,z+.06,'black');}
function spoiler(M,S,B,k='paint'){const z=(S.zA??-S.L/2)+.22,y=B.belt(z)+.13,w=B.hwAt(z)*.82;box(M,-w,y,z-.14,w,y+.03,z+.1,k,{e:6});for(const s of [1,-1])box(M,s*w*.7-.03,y-.13,z-.05,s*w*.7+.03,y,z+.03,'black');}

// ---------------------------------------------------------------- wheels (radius 1, width 1, axis X; both faces alike)
function wheel(M,st,lod){const rim=st.rim||.66,rc0=st.col||'c:196,199,205,255';
 if(lod){const N=lod>1?8:12,ring=(x,r)=>{const row=[];for(let j=0;j<N;j++){const a=j/N*Math.PI*2;row.push([x,Math.cos(a)*r,Math.sin(a)*r]);}return row;};// far: a tyre and a flat dished face
  loft(M,[[-.43,rim],[-.5,.8],[-.43,.985],[.43,.985],[.5,.8],[.43,rim]].map(([x,r])=>ring(x,r)),i=>i>=2&&i<=2?'rubber':'side',{group:()=>'tyre'});
  for(const s2 of [1,-1])loft(M,[ring(s2*.36,0),ring(s2*.34,.15),ring(s2*.32,rim-.03),ring(s2*.43,rim)],i=>i<1?'chrome':(st.lowCol||rc0),{group:()=>'f'+s2});return;}
 const N=st.n*Math.max(3,Math.round(26/st.n));
 const lathe=(prof,k)=>{const G=[];for(const [x,r] of prof){const row=[];for(let j=0;j<N;j++){const a=j/N*Math.PI*2;row.push([x,Math.cos(a)*r,Math.sin(a)*r]);}G.push(row);}loft(M,G.map(r=>r),()=>k,{group:()=>k});};
 // tyre: inner bead, sidewall, shoulder, tread, shoulder, sidewall, outer bead
 const tire=[[-.43,rim],[-.5,.8],[-.47,.94],[-.36,1],[.36,1],[.47,.94],[.5,.8],[.43,rim]];
 {const G=[];for(const [x,r] of tire){const row=[];for(let j=0;j<N;j++){const a=j/N*Math.PI*2;row.push([x,Math.cos(a)*r,Math.sin(a)*r]);}G.push(row);}
  loft(M,G,(i)=>i>=2&&i<=4?'rubber':'side',{group:()=>'tyre',wrap:true});}
 const rc=st.col||'c:196,199,205,255',face=.31,R0=.21,R1=rim-.05;
 // rim lip + barrel (the barrel blocks the view through the spokes)
 for(const s of [1,-1]){lathe([[s*.43,rim],[s*.41,rim-.02],[s*.36,rim-.035]],rc);lathe([[s*.36,rim-.035],[s*.22,rim-.05]],'dark');}
 lathe([[-.22,rim-.05],[.22,rim-.05]],'dark');
 // brake disc at the middle, seen through the spokes
 {const G=[[],[],[]];for(let j=0;j<N;j++){const a=j/N*Math.PI*2,c=Math.cos(a),sn=Math.sin(a);G[0].push([0,c*.18,sn*.18]);G[1].push([0,c*(R1-.03),sn*(R1-.03)]);G[2].push([0,c*(R1-.03),sn*(R1-.03)]);}loft(M,G.slice(0,2),()=>'disc',{group:()=>'disc'});}
 // spoke face: rings in r, a hole where hole(r,a) says so; walls along the hole edges give the spokes depth
  const RS=[0,.1,R0,.36,.5,R1,rim-.035],hole=st.hole||(()=>false);
 for(const s of [1,-1]){const G=[];for(const r of RS){const row=[];for(let j=0;j<N;j++){const a=(j/N)*Math.PI*2;const x=r>=rim-.04?.36:r<.14?face+.05:face+.035*(1-r/R1)*(st.dish??1);row.push([s*x,Math.cos(a)*r,Math.sin(a)*r]);}G.push(row);}
  const ri=i=>(RS[i]+RS[i+1])/2;
  loft(M,G,(i,j)=>{const r=ri(i),a=(j+.5)/N*Math.PI*2;if(hole(r,a))return null;return r<.12?(st.cap||'chrome'):r<.15&&st.nut?'c:120,122,126,200':(st.colAt?st.colAt(r,a):rc);},{group:()=>'face'+s});
  // walls on hole edges (radial walls between spoke and gap, ring walls at the hole's inner/outer radii)
  const depth=.08,inX=x=>s*(Math.abs(x)-depth),Wl=[];
  for(let i=0;i<RS.length-1;i++)for(let j=0;j<N;j++){const r=ri(i),a0=(j+.5)/N*Math.PI*2,a1=(j+1.5)/N*Math.PI*2,h0=hole(r,a0),h1=hole(r,a1);
   if(h0!==h1){const jj=(j+1)%N,p=G[i][jj],q2=G[i+1][jj];Wl.push([p,q2,[inX(q2[0]),q2[1],q2[2]],[inX(p[0]),p[1],p[2]]]);}}
  for(let i=1;i<RS.length-1;i++)for(let j=0;j<N;j++){const a=(j+.5)/N*Math.PI*2,hl=hole(ri(i-1),a),hh=hole(ri(i),a);if(hl!==hh){const p=G[i][j],q2=G[i][(j+1)%N];Wl.push([p,q2,[inX(q2[0]),q2[1],q2[2]],[inX(p[0]),p[1],p[2]]]);}}
  for(const w of Wl)quad(M,w[0],w[1],w[2],w[3],st.wall||rc);}}
const RIMS={
 alloy5:{n:5,hole:(r,a)=>r>.22&&r<.6&&Math.cos(5*a)<.28},
 alloy7:{n:7,hole:(r,a)=>r>.23&&r<.6&&Math.cos(7*a)<.38,col:'c:180,183,190,255'},
 split5:{n:10,hole:(r,a)=>r>.22&&r<.6&&(Math.cos(5*a)<.2||Math.abs(Math.sin(5*a))<.12&&Math.cos(5*a)>.8&&r>.3),col:'c:205,207,212,255'},
 mesh10:{n:10,hole:(r,a)=>r>.24&&r<.6&&Math.cos(10*a)<.25,col:'c:60,62,66,190',dish:.6},
 steel:{n:8,hole:(r,a)=>r>.38&&r<.47&&Math.cos(8*a)>.7,col:'c:40,40,43,90',cap:'chrome',dish:.4},
 cap:{n:12,hole:()=>false,col:'c:188,190,196,240',colAt:(r,a)=>r>.5&&Math.cos(12*a)>.6?'c:150,152,158,240':'c:188,190,196,240',dish:1.3},
 truck:{n:10,hole:(r,a)=>r>.42&&r<.52&&Math.cos(10*a)>.55,col:'c:176,178,182,230',nut:true,dish:.3},
 black5:{n:5,hole:(r,a)=>r>.22&&r<.6&&Math.cos(5*a)<.32,col:'c:28,28,30,140'}};

// ---------------------------------------------------------------- the models (metres, front = +z, left = +x, tyres on y = 0)
const L4=(o)=>o;
// a passenger car from a few numbers; belt = control points [z,y] of the shoulder line (tail .. nose)
const SPECS={
 Sedan:L4({L:4.7,W:1.86,H:1.44,wr:.33,ww:.225,fa:1.41,ra:-1.39,yb:.15,rims:'alloy5',
  belt:[[-2.35,.9],[-2.18,.985],[-1.36,1.0],[1.12,.955],[1.95,.82],[2.35,.7]],zWs:1.12,zRf:.32,zRr:-.72,zDk:-1.36,tumble:.79,conv:.32,convR:.2,
  dF:.6,dR:.52,nF:2.25,nR:2.5,rakeF:[.24,.1],rakeR:[.12,.14],bumpF:.5,bumpR:.56,liftF:.12,liftR:.15,flare:.012,waist:.008,
  windows:[[-.84,1.12,.32]],pillars:[[-.17,.045,-.05]],handles:[.42,-.47],
  lamps:{h:[.6,.76,.5,.93],g:[.4,.58,.4],pf:[.27,.38,.17],fb:[.2,.27],t:[.74,.9,.42,.94],pr:[.6,.72,.16],rb:[.2,.32]}}),
 SUV:L4({L:4.7,W:1.9,H:1.72,wr:.37,ww:.245,fa:1.42,ra:-1.36,yb:.25,rims:'split5',
  belt:[[-2.35,1.02],[-2.25,1.11],[-1.9,1.13],[1.15,1.1],[1.92,.98],[2.35,.86]],zWs:1.15,zRf:.5,zRr:-1.95,zDk:-2.24,tumble:.85,conv:.25,convR:.05,roofCrown:.03,crown:.015,
  dF:.55,dR:.36,nF:2.4,nR:2.8,rakeF:[.2,.1],rakeR:[.08,.1],bumpF:.62,bumpR:.62,liftF:.14,liftR:.1,flare:.02,
  windows:[[-2.0,1.15,.05]],pillars:[[-.24,.05,-.04],[-1.48,.05,-.06]],handles:[.3,-.75],roofRails:true,sill:.36,
  lamps:{h:[.82,.96,.48,.93],g:[.55,.8,.42],pf:[.4,.52,.17],fb:[.31,.42],t:[.92,1.12,.62,.95],pr:[.72,.86,.16],rb:[.31,.5]}}),
 Hatchback:L4({L:4.0,W:1.78,H:1.48,wr:.31,ww:.205,fa:1.16,ra:-1.34,yb:.15,rims:'alloy7',
  belt:[[-2.0,.94],[-1.92,1.0],[-1.75,1.0],[.96,.94],[1.55,.8],[2.0,.7]],zWs:.96,zRf:.22,zRr:-1.18,zDk:-1.82,tumble:.8,conv:.3,convR:.1,
  dF:.52,dR:.3,nF:2.3,nR:2.7,rakeF:[.22,.1],rakeR:[.06,.1],bumpF:.5,bumpR:.55,liftF:.1,liftR:.1,flare:.015,
  windows:[[-1.32,.96,.1]],pillars:[[-.28,.045,-.05]],handles:[.28,-.62],
  lamps:{h:[.62,.77,.5,.94],g:[.4,.58,.4],pf:[.27,.37,.17],fb:[.2,.27],t:[.84,1.0,.6,.96],pr:[.55,.67,.16],rb:[.2,.34]}}),
 Muscle:L4({L:4.9,W:1.95,H:1.32,wr:.35,ww:.26,fa:1.47,ra:-1.43,yb:.14,rims:'alloy5',
  belt:[[-2.45,.88],[-2.3,.94],[-1.5,.955],[.78,.93],[1.9,.85],[2.45,.75]],zWs:.78,zRf:.1,zRr:-.86,zDk:-1.52,tumble:.76,conv:.3,convR:.35,
  dF:.5,dR:.42,nF:2.6,nR:2.9,rakeF:[.12,.1],rakeR:[.06,.1],bumpF:.55,bumpR:.6,liftF:.1,liftR:.12,flare:.03,
  windows:[[-.98,.78,.45]],handles:[-.25],exhaust:[.45,-.45],tailStyle:'wide',
  lamps:{h:[.6,.74,.6,.95],g:[.45,.7,.6],pf:[.28,.4,.17],fb:[.18,.28],t:[.76,.88,.15,.95],pr:[.58,.7,.16],rb:[.18,.32]}}),
 Muscle_2:L4({L:4.9,W:1.95,H:1.3,wr:.35,ww:.25,fa:1.45,ra:-1.45,yb:.15,rims:'steel',
  belt:[[-2.45,.86],[-2.36,.92],[-1.36,.93],[.7,.92],[2.2,.84],[2.45,.8]],zWs:.7,zRf:.04,zRr:-.8,zDk:-1.36,tumble:.78,conv:.2,convR:.15,crown:.02,
  dF:.3,dR:.28,nF:3.6,nR:3.6,rakeF:[.06,.06],rakeR:[.05,.06],bumpF:.5,bumpR:.5,liftF:.06,liftR:.06,flare:.01,
  windows:[[-.92,.7,.3]],handles:[-.2],exhaust:[.5],headStyle:'round',tailStyle:'bar',
  lamps:{h:[.6,.74,.62,.93],g:[.5,.74,.62],pf:[.3,.4,.17],fb:[.32,.42,'chrome'],t:[.66,.82,.35,.95],pr:[.5,.62,.16],rb:[.3,.42,'chrome']}}),
 Sports:L4({L:4.9,W:1.95,H:1.2,wr:.35,ww:.27,fa:1.52,ra:-1.38,yb:.11,rims:'mesh10',
  belt:[[-2.45,.86],[-2.3,.92],[-1.8,.9],[.92,.82],[1.9,.68],[2.45,.56]],zWs:.92,zRf:.12,zRr:-.5,zDk:-1.78,tumble:.74,conv:.35,convR:.3,
  dF:.6,dR:.45,nF:2.2,nR:2.6,rakeF:[.3,.08],rakeR:[.1,.12],bumpF:.4,bumpR:.48,liftF:.06,liftR:.1,flare:.045,waist:.02,
  windows:[[-.7,.92,.55]],handles:[-.05],spoiler:true,exhaust:[.3,.2,-.2,-.3],headStyle:'slim',tailStyle:'wide',
  lamps:{h:[.5,.6,.42,.93],g:[.24,.42,.55],pf:[.22,.3,.0],fb:[.14,.22],t:[.72,.84,.1,.98],pr:[.5,.62,.16],rb:[.14,.36]}}),
 Roadster:L4({L:4.9,W:1.95,H:1.22,wr:.35,ww:.26,fa:1.5,ra:-1.38,yb:.12,rims:'alloy7',
  belt:[[-2.45,.84],[-2.3,.92],[-1.0,.92],[.5,.88],[1.9,.72],[2.45,.6]],zWs:.5,zRf:-.05,zRr:-.72,zDk:-1.02,tumble:.78,conv:.25,convR:.1,roofMat:'soft',pillarMat:'soft',noRearGlass:false,
  dF:.58,dR:.48,nF:2.3,nR:2.6,rakeF:[.26,.08],rakeR:[.1,.12],bumpF:.42,bumpR:.5,liftF:.06,liftR:.1,flare:.035,
  windows:[[-.66,.5,.2]],handles:[-.1],exhaust:[.35,-.35],headStyle:'slim',tailStyle:'dot',
  lamps:{h:[.53,.63,.45,.93],g:[.28,.46,.5],pf:[.22,.3,.0],fb:[.15,.22],t:[.72,.84,.3,.96],pr:[.5,.62,.16],rb:[.15,.34]}}),
 Pickup:L4({L:5.4,W:2.0,H:1.86,wr:.39,ww:.265,fa:1.74,ra:-1.56,yb:.4,rims:'truck',
  belt:[[-2.7,1.2],[-2.62,1.26],[-.42,1.24],[1.05,1.2],[2.05,1.12],[2.7,1.02]],zWs:1.05,zRf:.55,zRr:-.32,zDk:-.42,tumble:.86,conv:.15,convR:0,crown:.01,roofCrown:.025,
  dF:.42,dR:.12,nF:2.8,nR:6,rakeF:[.12,.08],rakeR:[.02,.04],bumpF:.7,bumpR:.7,liftF:.1,liftR:.06,flare:.03,bed:[-2.62,-.46],
  windows:[[-.36,1.05,0]],pillars:[[.18,.05,-.04]],handles:[.32,-.22],sill:.46,
  lamps:{h:[.92,1.06,.5,.94],g:[.62,.92,.5],pf:[.46,.6,.17],fb:[.4,.5,'c:150,152,156,200'],t:[.86,1.18,.86,.99],pr:[.6,.72,.2],rb:[.4,.52,'c:150,152,156,200']}}),
 Van:L4({L:5.2,W:2.0,H:2.22,wr:.36,ww:.24,fa:1.78,ra:-1.42,yb:.24,rims:'cap',
  belt:[[-2.6,1.08],[-2.52,1.12],[1.62,1.12],[2.2,1.0],[2.6,.88]],zWs:1.62,zRf:.98,zRr:-2.48,zDk:-2.56,tumble:.92,conv:.2,convR:0,crown:.01,roofCrown:.025,
  dF:.48,dR:.14,nF:2.4,nR:5,rakeF:[.14,.08],rakeR:[.02,.03],bumpF:.6,bumpR:.6,liftF:.12,liftR:.05,noRearGlass:true,
  windows:[[.62,1.62,-.05]],handles:[.78],sill:.38,seamsZ:[-.62],
  lamps:{h:[.82,.98,.5,.94],g:[.52,.8,.45],pf:[.36,.48,.17],fb:[.3,.42],t:[.6,1.2,.9,.995],pr:[.52,.66,.16],rb:[.24,.4]}})};
// the police / taxi versions share the shapes, sized to their kind (cars.js MODELS cruiser / taxi)
const fit=(o,L,W)=>{const k=L/o.L,s=v=>v*k;const S={...o,L,W,H:o.H*k,wr:o.wr*k,fa:o.fa*k,ra:o.ra*k,belt:o.belt.map(([z,y])=>[z*k,y*k]),zWs:o.zWs!=null?o.zWs*k:null,zRf:o.zRf*k,zRr:o.zRr*k,zDk:o.zDk*k,dF:o.dF*k,dR:o.dR*k,
 windows:(o.windows||[]).map(w=>[w[0]*k,w[1]*k,...w.slice(2)]),pillars:(o.pillars||[]).map(p=>[p[0]*k,p[1],...p.slice(2)]),handles:(o.handles||[]).map(s),bed:o.bed&&o.bed.map(s)};return S;};
// black-and-white: white doors and roof, black ends
const bw=q=>q.y>q.belt+.01?'c:240,240,240,220':Math.abs(q.z)<1.05&&q.u>.08?'c:240,240,240,220':'c:18,18,20,230';
SPECS.Police_Sedan={...fit(SPECS.Sedan,4.9,1.9),livery:bw,police:true,rims:'steel'};
SPECS.Police_SUV={...fit(SPECS.SUV,4.9,1.9),livery:q=>q.u>.6&&q.u<.76&&q.y<q.belt?'c:30,60,150,230':q.u<.08?'c:24,24,26,90':'c:236,238,240,220',rows:[.6,.76],police:true,rims:'black5'};
SPECS.Police_Muscle={...fit(SPECS.Muscle,4.9,1.9),livery:bw,police:true,rims:'black5'};
SPECS.Police_Sports={...fit(SPECS.Sports,4.9,1.9),livery:q=>q.u>.64&&q.u<.78&&q.y<q.belt?'c:240,240,240,220':'c:22,32,70,230',rows:[.64,.78],police:true};
SPECS.Taxi={...fit(SPECS.Sedan,4.8,1.86),livery:q=>q.u>.8&&q.u<.87&&q.y<q.belt?'c:20,20,20,200':'c:245,190,20,230',rows:[.8,.87],taxi:true,rims:'cap'};

// ---------------------------------------------------------------- big vehicles: a cab loft + boxes
function boxBody(M,o){// a long box with rounded corners (cargo body, trailer, bus), no greenhouse unless o.windows
 return body(M,{yb:o.yb,W:o.W,L:o.z1-o.z0,zA:o.z0,zB:o.z1,wr:o.wr,ww:o.ww,axles:o.axles,belt:[[o.z0,o.h],[o.z1,o.h]],rs:o.rs??.06,dF:o.dF??.1,dR:o.dR??.1,nF:o.n??6,nR:o.n??6,
  rakeF:o.rakeF||[.02,.02],rakeR:o.rakeR||[.02,.02],bumpF:o.bump??o.yb+.3,bumpR:o.bump??o.yb+.3,archTop:o.archTop,archW:o.archW,hoodCrown:o.crown??.01,mat:o.mat,livery:o.livery,rowsY:o.rowsY,
  lamps:o.lamps||{},zWs:null});}
// one cab: van-like front end with a tall windshield
const CAB=(o)=>({W:o.W,L:o.L,zA:o.z0,zB:o.z0+o.L,H:o.H,wr:o.wr,ww:o.ww,axles:o.axles,yb:o.yb,rims:o.rims,
 belt:[[o.z0,o.belt],[o.z0+o.L-o.hood-.1,o.belt],[o.z0+o.L-.25,o.belt-.08],[o.z0+o.L,o.belt-.2]],zWs:o.z0+o.L-o.hood,zRf:o.z0+o.L-o.hood-o.rake,zRr:o.z0+.08,zDk:o.z0+.03,tumble:.95,conv:.1,convR:0,crown:.01,roofCrown:.02,
 dF:o.dF??.35,dR:.08,nF:3,nR:8,rakeF:o.rakeF||[.08,.05],rakeR:[.01,.01],bumpF:o.yb+.35,bumpR:o.yb+.3,liftF:.05,rr:.09,
 windows:o.windows||[[o.z0+o.L-o.hood-1.05,o.z0+o.L-o.hood,-.05]],handles:[],livery:o.livery,pillarMat:o.pillarMat,rowsY:o.rowsY,
 lamps:o.lamps||{h:[o.yb+.45,o.yb+.6,.55,.95],g:[o.yb+.2,o.yb+.55,.5],fb:[o.yb,o.yb+.18,'chrome'],pf:[o.yb+.05,o.yb+.15,.17]}});
const BIG={
 Truck:{W:2.3,L:6.2,H:3.0,wr:.42,ww:.3,rims:'truck',axles:[2.1,-1.6],build(M){const c=CAB({W:2.15,L:2.15,z0:.95,H:2.55,wr:.42,ww:.3,axles:[2.1],yb:.42,belt:1.45,hood:.55,rake:.4,
   livery:q=>q.y<.55?'c:40,40,42,90':'c:238,238,236,220',rims:'truck',rowsY:[.55]});c.zB=3.1;const B=body(M,c);mirrorsBig(M,B,c,1.06,2.5);
  boxBody(M,{z0:-3.1,z1:.9,W:2.3,h:3.0,yb:.78,wr:.42,ww:.3,axles:[-1.6],archTop:1.0,rs:.04,rowsY:[.95],livery:q=>q.y<.95?'c:60,60,62,120':'c:228,228,226,200',lamps:{t:[.9,1.1,.7,.95],rb:[.78,.95]}});
  box(M,-1.0,.4,1.0,1.0,.82,-2.9,'under',{e:6});box(M,-1.1,.44,-3.05,1.1,.62,-3.18,'black');return c;}},
 Truck_with_trailer:{W:2.4,L:12.4,H:3.6,wr:.45,ww:.3,rims:'truck',axles:[5.35,2.6,1.6,-4.4,-5.4],build(M){
  const c=CAB({W:2.3,L:3.3,z0:2.9,H:3.05,wr:.45,ww:.3,axles:[5.35],yb:.5,belt:1.75,hood:1.45,rake:.35,dF:.5,rakeF:[.15,.05],rims:'truck',
   rowsY:[.65],livery:q=>q.y<.65?'c:40,40,42,90':'c:150,24,22,230',lamps:{h:[.95,1.1,.6,.95],g:[.65,1.45,.5,'chrome'],fb:[.5,.68,'chrome'],pf:[.7,.8,.0]}});c.zB=6.2;const B=body(M,c);mirrorsBig(M,B,c,1.32,3.0);
  for(const s of [1,-1]){tube(M,[s*.55,1.4,3.05],[s*.55,3.35,3.05],.07,'chrome',10);box(M,s*1.18,.62,3.3,s*1.05,.95,4.3,'chrome');}// stacks, fuel tanks
  box(M,-1.05,.55,1.2,1.05,1.05,3.05,'under',{e:6});
  boxBody(M,{z0:-6.2,z1:2.0,W:2.4,h:3.6,yb:1.15,wr:.45,ww:.3,axles:[-4.4,-5.4],archTop:1.15,archW:.5,rs:.05,rowsY:[1.3],livery:q=>q.y<1.3?'c:70,72,76,140':'c:236,236,234,190',lamps:{t:[1.2,1.4,.6,.95],rb:[1.15,1.3]}});
  box(M,-1.1,.5,-6.0,1.1,1.2,-3.7,'under',{e:6});for(const s of [1,-1])tube(M,[s*.9,.45,-1.2],[s*.9,1.15,-1.2],.06,'black',8);return c;}},
 Bus:{W:2.5,L:12.2,H:3.1,wr:.5,ww:.32,rims:'truck',axles:[4.0,-3.0],build(M){const z0=-6.1,z1=6.1;
  const S={W:2.5,L:12.2,zA:z0,zB:z1,H:3.1,wr:.5,ww:.32,axles:[4.0,-3.0],yb:.32,rims:'truck',belt:[[z0,1.25],[z1-.35,1.25],[z1,1.0]],zWs:z1-.16,zRf:z1-.42,zRr:z0+.2,zDk:z0+.06,
   tumble:.97,conv:.05,convR:0,crown:.004,roofCrown:.025,dF:.32,dR:.25,nF:4,nR:5,rakeF:[.05,.04],rakeR:[.02,.02],bumpF:.6,bumpR:.6,rr:.12,archTop:1.1,archW:.62,
   windows:[[z0+.4,z1-.25,0]],rowsY:[.42,.62,.95],pillars:[-4.8,-3.6,-2.4,-1.2,0,1.2,2.4,3.6].map(z=>[z,.06]).concat([[4.95,.05]]),
   livery:q=>q.y<.95&&q.y>.62?'c:28,70,160,230':q.y<.42?'c:40,40,42,90':'c:242,242,240,220',pillarMat:'black',
   mat:(S2,q,W,PL)=>{if(q.side<0&&q.z>3.7&&q.z<4.9&&(q.tag==='side'||q.tag==='sh'||q.gsi>=0)&&q.y>.42)return q.y>q.top-.2?'black':Math.abs(q.z-4.3)<.03?'black':'glass';
    if(q.side<0&&q.z>-1.4&&q.z<-.4&&(q.tag==='side'||q.tag==='sh'||q.gsi>=0)&&q.y>.42)return Math.abs(q.z-(-.9))<.03?'black':'glass';return carMat(S2,q,W,PL);},
   lamps:{h:[.62,.82,.55,.94],g:[.42,.6,.5],fb:[.32,.44],t:[.8,1.15,.75,.97],rb:[.32,.5],pr:[.55,.7,.16]}};
  const B=body(M,S);mirrorsBig(M,B,S,1.45,5.75);box(M,-1.05,2.2,z1-.38,1.05,2.48,z1-.3,'c:20,20,22,150');// destination sign
  for(const s of [1,-1])box(M,-.7,3.1,-3.6,.7,3.35,-1.2,'c:200,202,206,200');return S;}},
 Ambulance:{W:2.05,L:5.6,H:2.6,wr:.38,ww:.25,rims:'cap',axles:[1.85,-1.55],build(M){
  const c=CAB({W:2.0,L:1.9,z0:.9,H:2.15,wr:.38,ww:.25,axles:[1.85],yb:.32,belt:1.12,hood:.85,rake:.6,dF:.42,rakeF:[.14,.08],rims:'cap',rowsY:[.42],livery:q=>q.y<.42?'c:40,40,42,90':'c:242,242,240,220'});c.zB=2.8;const B=body(M,c);mirrorsBig(M,B,c,1.18,2.0);
  boxBody(M,{z0:-2.8,z1:.95,W:2.05,h:2.62,yb:.5,wr:.38,ww:.25,axles:[-1.55],archTop:.86,rs:.07,rowsY:[.62,1.1,1.3,1.38],livery:q=>q.y>1.1&&q.y<1.3?'c:200,30,30,230':q.y>1.3&&q.y<1.38?'c:235,130,30,230':q.y<.62?'c:40,40,42,90':'c:244,244,242,220',
   lamps:{t:[.7,1.2,.85,.97],rb:[.5,.66]}});box(M,-.95,.32,.95,.95,.52,-2.6,'under',{e:6});
  const y=2.62;box(M,-.85,y,.7,.85,y+.12,.86,'c:200,30,30,255');box(M,-.85,y,-2.66,.85,y+.1,-2.5,'c:200,30,30,255');return c;}},
 Firetruck:{W:2.3,L:8.6,H:3.0,wr:.42,ww:.3,rims:'truck',axles:[2.9,-2.6],build(M){
  const red=q=>q.y<.55?'c:40,40,42,90':q.y>1.45&&q.y<1.55?'c:240,240,240,220':'c:176,18,18,235';
  const c=CAB({W:2.3,L:2.6,z0:1.7,H:2.9,wr:.42,ww:.3,axles:[2.9],yb:.48,belt:1.5,hood:.2,rake:.12,dF:.25,rakeF:[.04,.03],rims:'truck',livery:red,
   windows:[[1.85,4.1,-.02]],rowsY:[.55,1.45,1.55],lamps:{h:[.82,.98,.55,.95],g:[.62,1.05,.5,'chrome'],fb:[.48,.62,'chrome']}});c.zB=4.3;const B=body(M,c);mirrorsBig(M,B,c,1.6,3.9);
  boxBody(M,{z0:-4.3,z1:1.65,W:2.3,h:2.55,yb:.55,wr:.42,ww:.3,axles:[-2.6],archTop:1.0,rs:.04,rowsY:[.65,1.45,1.55],livery:q=>q.y<.65?'c:40,40,42,90':Math.abs(q.z+.6)<.02||Math.abs(q.z-.8)<.02||Math.abs(q.z+2.0)<.02?'c:60,10,10,230':q.y>1.45&&q.y<1.55?'c:240,240,240,220':'c:176,18,18,235',
   lamps:{t:[.8,1.2,.82,.97],rb:[.55,.7,'chrome']}});
  for(const s of [1,-1])tube(M,[s*.5,2.85,1.5],[s*.5,3.05,-4.2],.05,'c:220,222,226,255',8);for(let z=1.3;z>-4.2;z-=.45)tube(M,[-.5,3.0,z],[.5,3.0,z],.025,'c:220,222,226,255',6);
  box(M,-1.05,.45,1.65,1.05,.66,-4.1,'under',{e:6});return c;}}};
function mirrorsBig(M,B,S,y,z){for(const s of [1,-1]){const x=S.W/2+.05;tube(M,[s*(x-.08),y+.05,z],[s*(x+.12),y+.25,z],.025,'black',6);box(M,s*(x+.08),y+.1,z-.04,s*(x+.2),y+.55,z+.02,'black');}}

// PANEL GAPS (drawn by cars.js detailTex into a small picture laid over the paint): lines in the body's uv (u along the
// car, v round the half ring from the underside to the roof's centre line): door shut lines, the rocker, hood and boot lids
function seamsOf(S,B){const zA=-S.L/2,U=z=>clamp((z-zA)/S.L,0,1),V=j=>j/(B.K-1),rowJ=u=>{let b=0;for(let i=0;i<B.rows.length;i++)if(Math.abs(B.rows[i]-u)<Math.abs(B.rows[b]-u))b=i;return 3+b;};
 const jLo=rowJ(.07),jSh=B.jSh,jTop=B.K-1,ax=S.wr+.1,L=[];
 const d0=S.fa-ax-.03,d2=S.bed?S.bed[1]+.03:S.ra+ax+.03,pl=S.pillars&&S.pillars.length?S.pillars[0][0]:null;
 const doors=pl!=null?[d0,pl,d2]:[d0,Math.max(d2,(S.windows&&S.windows[0]?S.windows[0][0]:S.zRr)+.08)];
 for(const z of [...doors,...(S.seamsZ||[])])L.push([U(z),V(jLo),U(z),V(jSh)]);
 L.push([U(doors[doors.length-1]),V(rowJ(.13)),U(doors[0]),V(rowJ(.13)),.55]);
 if(S.zWs!=null&&S.L/2-S.zWs>.55){const z=S.zWs+.04;L.push([U(z),V(jSh),U(z),V(jTop)],[U(z),V(jSh),U(S.L/2-S.dF*.3),V(jSh)]);}
 if(S.zDk!=null&&S.zDk-zA>.45&&!S.bed){const z=S.zDk-.05;L.push([U(z),V(jSh),U(z),V(jTop)],[U(zA+S.dR*.3),V(jSh),U(z),V(jSh)]);}
 return {lines:L,ao:[V(3),V(rowJ(.3))]};}

// ---------------------------------------------------------------- build
function buildCar(name,S,lod){const M=newModel();let B;LOD=lod;LAMPS={};
 if(BIG[name]){const g=BIG[name];const c=g.build(M);S={...g,...c,L:g.L,W:g.W,H:g.H,wr:g.wr,ww:g.ww,rims:g.rims,axles:g.axles};B=null;}
 else{S.belt0=mono(S.belt)(S.L/2-.4);B=body(M,S,lod);
  if(lod<2)mirrors(M,S,B,S.livery?'black':'paint');if(!lod){handles(M,S,B,S.handles||[],S.livery?'black':'paint');if(S.exhaust)exhaust(M,S,B,S.exhaust);}
  if(S.roofRails)roofRails(M,S,B);if(S.spoiler)spoiler(M,S,B,S.livery?'black':'paint');
  if(S.police){S.bar=lightbar(M,S,['c:120,20,20,255','c:20,40,130,255']);pushbar(M,S);}
  if(!lod)S._seams=seamsOf(S,B);
  if(S.taxi){const y=S.H+.01,z=(S.zRf+S.zRr)/2-.05;box(M,-.08,y,z-.05,.08,y+.03,z+.05,'black');blob(M,[0,y+.13,z],[.42,.11,.13],'c:250,250,245,230',{e:4,nu:12,nv:6,ez:6});}}
 const axles=S.axles||[S.fa,S.ra],hw=S.W/2,wr=S.wr,ww=S.ww,wx=hw-ww/2-.03;
 const wheels=[];for(const a of axles)for(const s of [1,-1])wheels.push([s*wx,wr,a]);
 return {M,meta:{seams:S._seams||null,L:S.L,W:S.W+.22,H:S.H,wr,ww,wheels,livery:!!S.livery||!!BIG[name],rims:S.rims||'alloy5',bar:S.bar||null,
  lampF:LAMPS.head||[hw*.62,.7,S.L/2-.06],lampR:LAMPS.tail||[hw*.7,.8,-S.L/2+.05]}};}
// a library (same shape as cars.js parseCarLib's): one vertex block, index ranges per model and part. merge = the lamps go
// in with the trim (far cars: fewer draws)
const WC={};const wheelModel=(st,lod)=>WC[st+lod]||(WC[st+lod]=(()=>{const M=newModel();wheel(M,RIMS[st]||RIMS.alloy5,lod);return M;})());
function packLib(parts,lod,merge){const models={},styles=[...new Set(parts.map(([,r])=>RIMS[r.meta.rims]?r.meta.rims:'alloy5'))],wheelsOf={};for(const k of styles)wheelsOf[k]=wheelModel(k,lod);
 let nv=0;for(const [,r] of parts)nv+=r.M.V.length;for(const M of Object.values(wheelsOf))nv+=M.V.length;
 const buf=new ArrayBuffer(nv*28),f=new Float32Array(buf),c=new Uint8Array(buf),uv=new Float32Array(nv*2),ib=[];let base=0;
 const put=M=>{for(let i=0;i<M.V.length;i++){const v=M.V[i],o=(base+i)*7;f[o]=v[0];f[o+1]=v[1];f[o+2]=v[2];f[o+3]=v[3];f[o+4]=v[4];f[o+5]=v[5];const q=(base+i)*28+24;c[q]=v[6];c[q+1]=v[7];c[q+2]=v[8];c[q+3]=v[9];uv[(base+i)*2]=v[10];uv[(base+i)*2+1]=v[11];}const b0=base;base+=M.V.length;return b0;};
 const wr={};for(const [k,M] of Object.entries(wheelsOf)){const b0=put(M);const first=ib.length;for(const r of RANGES)for(const j of M.I[r])ib.push(j+b0);wr[k]=[first,ib.length-first];}
 for(const [name,r] of parts){const b0=put(r.M),m={...r.meta};for(const rg of RANGES){if(rg==='wheel')continue;const first=ib.length,src=!merge?[rg]:rg==='trim'?['trim','head','tail']:rg==='head'||rg==='tail'?[]:[rg];for(const k of src)for(const j of r.M.I[k])ib.push(j+b0);m[rg]=[first,ib.length-first];}
  m.wheel=wr[m.rims]||wr.alloy5;models[name]=m;}
 const I=new Uint32Array(ib);return {meta:{models,verts:nv,indices:I.length,gen:true},f,c,ib:I,uv};}
const NAMES=['Sedan','SUV','Hatchback','Muscle','Muscle_2','Sports','Roadster','Pickup','Van','Police_Sedan','Police_SUV','Police_Muscle','Police_Sports','Taxi','Bus','Truck','Truck_with_trailer','Ambulance','Firetruck'];
const specOf=n=>BIG[n]?{}:{...SPECS[n]};
// one model on its own (the game builds them one by one while it loads)
function makeModel(name,lod=0,{merge=lod>0}={}){return packLib([[name,buildCar(name,specOf(name),lod)]],lod,merge);}
function makeLib(lod=0,{merge=lod>0,names=NAMES}={}){return packLib(names.map(n=>[n,buildCar(n,specOf(n),lod)]),lod,merge);}
Object.assign(exports,{makeLib,makeModel,NAMES,SPECS,BIG,RIMS,mono,body,carMat});
