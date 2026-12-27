// A kart course as 3D meshes: the road (both roads of a fork) with kerbs, off-road bands, rails, sides and pillars, the land that follows it,
// water or lava, the scenery of its theme, boost plates, arrows and the finish gate. buildWorld(R,c,theme,{props,pic}) -> {list, free}: list
// entries = {mesh,o (draw options),x,z,r (middle and reach in metres, for culling),cast (throws a shadow)}. Track units -> metres: x .1.
const T=require('src/engines/kart3d/track.js'),X=require('src/engines/kart3d/tex.js'),{TOYS,GLOW}=require('src/engines/kart3d/toys.js'),{toMesh}=require('src/engines/kart3d/karts.js');
const {MB,setProps,prop}=require('src/engines/trun/world.js'),HM=require('src/engines/holeIt/meshes.js');
const U=.1,clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t),TAU=Math.PI*2;
const RUN=72;// samples per chunk of road
function buildWorld(R,c,th,{props=null,pic=()=>null,low=false}={}){
 const list=[],own=[],texs=[],rnd=X.rng(c.id.length*991+c.N),DS=c.DS;if(props)setProps(props);
 const hex=X.hx,tex=(name,make,o={})=>{const im=pic(name),t=R.texture(im||make(),{repeat:true,mips:true,...o});texs.push(t);return t;};
 const white=R.white;
 const put=(b,o,{cast=false,glow=0}={})=>{const a=b.out?b.out():b;if(!a.pos.length)return;const m=R.mesh(a);own.push(m);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<a.pos.length;i+=3){const x=a.pos[i],y=a.pos[i+1],z=a.pos[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}list.push({mesh:m,o:glow?{...o,unlit:glow}:o,x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,r:Math.hypot(x1-x0,y1-y0,z1-z0)/2,cast});};
 // ---- the ribbons: [first sample, last sample, side of the fork (0 = the whole road)]
 const f={P:[0,0,0],T:[0,0,0],R:[0,0,0],U:[0,0,0]},runs=[];
 {let a=0;const cut=(b)=>{for(let q=a;q<b;q+=RUN)runs.push([q,Math.min(b,q+RUN),0]);};const F=[...c.forks].sort((p,q)=>p.i0-q.i0);for(const k of F){cut(k.i0);for(const sd of [-1,1])for(let q=k.i0;q<k.i1;q+=RUN)runs.push([q,Math.min(k.i1,q+RUN),sd]);a=k.i1;}cut(c.N);}
 const at=(i,d,h=0,o=[0,0,0])=>{T.frame(c,i*DS,f,d);for(let q=0;q<3;q++)o[q]=(f.P[q]+f.R[q]*d+f.U[q]*h)*U;return o;};
 const P3=(i,d,h)=>at(i,d,h,[0,0,0]),wr=i=>((i%c.N)+c.N)%c.N;
 const edges=(i,sd)=>{const j=wr(i);return sd?(c.med[j]>.5||c.sp[j]?(sd<0?[-c.half[j],-c.med[j]]:[c.med[j],c.half[j]]):[-c.half[j],c.half[j]]):[-c.half[j],c.half[j]];};
 const eps=sd=>sd*1e-4;
 const gap=(i,sd)=>{const j=wr(i);return c.gap[j]||sd&&(c.gapS[j]&(sd<0?1:2));};
 const railOn=(i,sd,side)=>{const j=wr(i);if(gap(j,sd)||c.surf[j])return false;if(sd&&side===-sd)return c.med[j]>3&&!!(c.railIn[j]&(sd<0?1:2));return !!(c.rail[j]&(side>0?2:1));};
 // textures of the road
 const tRoad=tex('road-'+c.theme,()=>X.road({...th.road,seed:c.id.length})),tKerb=th.kerb?tex('kerb-'+c.theme,()=>X.kerb(...th.kerb)):null,tRamp=tex('ramp',()=>X.ramp()),tCheck=tex('start',()=>X.check()),G=th.land||th.flat;
 const tGround=G?tex('ground-'+c.theme,()=>X.ground(G)):null,rk=th.rail||{k:'guard',h:9},wallRail=!/bars|neon/.test(rk.k),tRail=wallRail?tex('rail-'+c.theme,()=>X.rail(rk.k)()):white;
 const sideC=hex(th.side||'#777777'),glueC=hex(th.glue||'#5ae8ff');
 const strip=(b,i0,i1,sd,da,db,h,{u0=0,u1=1,vt=160,col=[255,255,255],skip=null,uw=0}={})=>{let prev=null;for(let i=i0;i<=i1;i++){const j=wr(i);if(skip&&skip(i)){prev=null;continue;}const a=da(j),d=db(j);if(d-a<.4){prev=null;continue;}const A=P3(i,a+eps(sd),h),n=[...f.U],D=P3(i,d+eps(sd),h),v=i*DS/vt,q=[b.v(A,n,[uw?a/uw:u0,v],col),b.v(D,n,[uw?d/uw:u1,v],col)];if(prev)b.I.push(prev[0],q[0],q[1],prev[0],q[1],prev[1]);prev=q;}};
 for(const [i0,i1,sd] of runs){
  const lo=j=>edges(j,sd)[0],hi=j=>edges(j,sd)[1],cut2=i=>gap(i,sd)&&!(i<i1&&!gap(i+1,sd))&&!(i>i0&&!gap(i-1,sd)),gp=i=>gap(i,sd),rw=j=>c.roadHalf[j],
   rl=j=>sd?lo(j):-rw(j),rh=j=>sd?hi(j):rw(j),kw=th.kerb?6:0;void cut2;
  const road=MB(),kerb=MB(),off=MB(),side=MB(),ramp=MB(),glow=MB();
  strip(road,i0,i1,sd,rl,rh,0,{...(c.arena?{uw:150,vt:150}:{}),skip:i=>gp(i)||c.surf[wr(i)]});
  strip(ramp,i0,i1,sd,rl,rh,0,{vt:64,skip:i=>gp(i)||!c.surf[wr(i)]});
  if(kw){strip(kerb,i0,i1,sd,rl,j=>rl(j)+kw,.7,{vt:42,skip:gp});strip(kerb,i0,i1,sd,j=>rh(j)-kw,rh,.7,{vt:42,skip:gp});}
  if(!sd&&tGround){strip(off,i0,i1,0,lo,j=>-rw(j),-.2,{uw:90,vt:90,skip:gp});strip(off,i0,i1,0,rw,hi,-.2,{uw:90,vt:90,skip:gp});}
  // the body of the road: two sides and a belly
  {let prev=null;for(let i=i0;i<=i1;i++){if(gp(i)){prev=null;continue;}const a=lo(wr(i)),d=hi(wr(i));if(d-a<1){prev=null;continue;}const TH=13,A=P3(i,a+eps(sd),0),r=[...f.R],u=[...f.U],A2=P3(i,a+2.5+eps(sd),-TH),D=P3(i,d+eps(sd),0),D2=P3(i,d-2.5+eps(sd),-TH),v=i*DS/60,dk=sideC.map(q=>q*.62),q=[side.v(A,r.map(z=>-z),[0,v],sideC),side.v(A2,r.map(z=>-z),[1,v],dk),side.v(D,r,[0,v],sideC),side.v(D2,r,[1,v],dk),side.v(A2,u.map(z=>-z),[0,v],dk),side.v(D2,u.map(z=>-z),[1,v],dk)];if(prev){for(const [m,n] of [[0,1],[3,2],[4,5]])side.I.push(prev[m],prev[n],q[n],prev[m],q[n],q[m]);}prev=q;}}
  // anti-gravity: light along both edges and ribs underneath
  for(let i=i0;i<i1;i++){const j=wr(i);if(!c.glue[j]||gp(i))continue;for(const [a,b] of [[lo(j)+1,lo(j)+5],[hi(j)-5,hi(j)-1]]){const A=P3(i,a+eps(sd),1),n=[...f.U],B=P3(i,b+eps(sd),1),C=P3(i+1,b+eps(sd),1),D=P3(i+1,a+eps(sd),1);glow.quad(A,D,C,B,n,[0,0],[0,1],[1,1],[1,0],glueC);}if(i%5===0){const A=P3(i,lo(j)+8,.9),n=[...f.U],B=P3(i,hi(j)-8,.9),C=P3(i+.35,hi(j)-8,.9),D=P3(i+.35,lo(j)+8,.9);glow.quad(A,D,C,B,n,[0,0],[0,1],[1,1],[1,0],glueC.map(v=>v*.5));}}
  put(road,{tex:tRoad,unlit:th.roadGlow||0,...(th.light.night?{}:{})});put(ramp,{tex:tRamp,unlit:.4});if(kw)put(kerb,{tex:tKerb});put(off,{tex:tGround});put(side,{tex:white},{cast:true});put(glow,{tex:white},{glow:1});
  // rails
  const wall=MB(),bars=MB();const rc=hex(rk.col||'#ffffff'),pc=hex(rk.post||'#8a8a92'),h=rk.h||9,w=rk.w||2.2;
  for(const s2 of [-1,1]){let prev=null;for(let i=i0;i<=i1;i++){if(!railOn(i,sd,s2)){prev=null;continue;}const j=wr(i),e=(s2>0?hi(j):lo(j))+eps(sd),out=s2*w;
    if(wallRail){const A=P3(i,e,0),n=[...f.R].map(z=>-z*s2),u=[...f.U],B=P3(i,e,h),C=P3(i,e+out,h),D=P3(i,e+out,-6),v=i*DS/(h*3.4),m=n.map(z=>-z),q=[wall.v(A,n,[v,1]),wall.v(B,n,[v,0]),wall.v(B,u,[v,.1]),wall.v(C,u,[v,.3]),wall.v(C,m,[v,0]),wall.v(D,m,[v,1])];if(prev)for(const k of [0,2,4])wall.I.push(prev[k],q[k],q[k+1],prev[k],q[k+1],prev[k+1]);prev=q;}
    else{const e2=e+s2*1;if(prev!=null){const lv=rk.k==='neon'?[[h,1]]:[[h,.8],[h*.5,.6]];for(const [y,r] of lv)bars.tube(P3(i-1,e2,y),P3(i,e2,y),r*U,r*U,6,1,rc,false);}if(i%5===0)bars.tube(P3(i,e2,-3),P3(i,e2,h),.7*U,.7*U,6,1,pc,false);prev=1;}}}
  if(wallRail)put(wall,{tex:tRail,...(rk.cut?{blend:1,alpha:.999,cut:.01}:{})},{cast:!rk.cut});else put(bars,{tex:white,...(rk.k==='neon'?{unlit:.92}:{})},{cast:rk.k!=='neon'});
 }
 // the nose of every fork: a striped wedge and tyres
 {const b=MB(),n=MB();const tN=tex('nose',()=>X.strip(['#ffd23f','#22222a']));for(const k of c.forks)for(const dir of [1,-1]){const e0=dir>0?k.i0:k.i1;let prev=null;for(let q=0;q<46;q++){const i=e0+dir*q,j=wr(i),m=c.med[j];if(m<.6)continue;const A=P3(i,-m-1e-3,3),n1=[...f.U],B=P3(i,m+1e-3,3);if(Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])>m*U*2+1.2)break;const A0=P3(i,-m-1e-3,-4),r=[...f.R],B0=P3(i,m+1e-3,-4),v=q*DS/40,z=[b.v(A,n1,[0,v]),b.v(B,n1,[1,v]),b.v(A,r.map(y=>-y),[0,v]),b.v(A0,r.map(y=>-y),[.3,v]),b.v(B,r,[0,v]),b.v(B0,r,[.3,v])];if(prev)for(const [x,y] of [[0,1],[2,3],[4,5]])b.I.push(prev[x],prev[y],z[y],prev[x],z[y],z[x]);prev=z;}
   const i=e0+dir*14,j=wr(i),m=c.med[j];for(let y=0;y<3;y++)for(const s2 of [-.5,.5]){const C=P3(i,s2*m,4+y*4.4),D=P3(i,s2*m,8+y*4.4);n.tube(C,D,.62,.62,14,1,y%2?[235,235,240]:[216,50,43]);}}
  put(b,{tex:tN});put(n,{tex:white},{cast:true});}
 // start line
 {const b=MB(),i=c.startS/DS,w=c.roadHalf[wr(Math.round(i))]-1;for(let q=0;q<8;q++){const a=-w+q*w/4,d=a+w/4;const A=P3(i-1.6,a,1.1),n=[...f.U],B=P3(i-1.6,d,1.1),C=P3(i+1.6,d,1.1),D=P3(i+1.6,a,1.1);b.quad(A,D,C,B,n,[q/8,1],[q/8,0],[(q+1)/8,0],[(q+1)/8,1]);}if(!c.arena)put(b,{tex:tCheck});}
 // boost plates (one mesh per picture phase: the renderer shows them in turn)
 const pads=MB();for(const p of c.pads){const n=6;for(let q=0;q<n;q++){const i0=(p.s-p.len/2+p.len*q/n)/DS,i1=(p.s-p.len/2+p.len*(q+1)/n)/DS,w=p.w/2+4;const A=P3(i0,p.d-w,1.4),nn=[...f.U],B=P3(i0,p.d+w,1.4),C=P3(i1,p.d+w,1.4),D=P3(i1,p.d-w,1.4);pads.quad(A,D,C,B,nn,[0,1-q/n],[0,1-(q+1)/n],[1,1-(q+1)/n],[1,1-q/n]);}}
 const padT=[0,1,2].map(k=>tex('boost'+k,()=>X.pad(k)));let padL=null;if(c.pads.length){put(pads,{tex:padT[0],unlit:.75});padL=list[list.length-1];}
 // ---------------------------------------------------------------- the land
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<c.N;i++){x0=Math.min(x0,c.px[i]);x1=Math.max(x1,c.px[i]);z0=Math.min(z0,c.pz[i]);z1=Math.max(z1,c.pz[i]);}const cx=(x0+x1)/2,cz=(z0+z1)/2;
 // samples in a grid, to ask "what road is near here"
 const CELL=220,grid=new Map(),key=(x,z)=>Math.floor(x/CELL)+','+Math.floor(z/CELL);const pts=[];
 for(let i=0;i<c.N;i+=2)for(const sd of c.med[i]>.5?[-1,1]:[0]){const d=T.midOf(c,i,sd);T.frame(c,i*DS,f,sd);const [a,b]=T.bounds(c,i,sd||d),p={i,sd,x:f.P[0]+f.R[0]*d,y:f.P[1]+f.R[1]*d,z:f.P[2]+f.R[2]*d,rx:f.R[0],ry:f.R[1],rz:f.R[2],w:(b-a)/2,up:f.U[1],glue:c.glue[i],gap:gap(i,sd)};pts.push(p);const k=key(p.x,p.z);(grid.get(k)||grid.set(k,[]).get(k)).push(p);}
 const near=(x,z,rad)=>{const out=[],n=Math.ceil(rad/CELL),gx=Math.floor(x/CELL),gz=Math.floor(z/CELL);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const L=grid.get((gx+a)+','+(gz+b));if(L)for(const p of L){const h=Math.hypot(p.x-x,p.z-z);if(h<rad)out.push([h,p]);}}return out;};
 const wave=(x,z,s)=>Math.sin(x*.0021*s+1.3)*Math.cos(z*.0017*s+.6)+.5*Math.sin(x*.0053*s+z*.0041*s)+.25*Math.sin(z*.011*s-x*.007*s);
 const L=th.land,base=L?(L.y??0):th.flat?th.flat.y:-400,amp=L?(L.amp||0)*10:0;
 function heightAt(x,z){
  if(!L)return base+c.minY*0;let h0=base+wave(x,z,1)*amp*.5+(L.sink?0:0),cap=1e9,ws=0,ys=0,wm=0;
  for(const [h,p] of near(x,z,430)){const e=h-p.w;if(p.gap||p.glue&&p.up<.75){if(e<70)cap=Math.min(cap,p.y-(p.gap?46:60));continue;}const y=p.y+p.ry*clamp((x-p.x)*p.rx+(z-p.z)*p.rz,-p.w,p.w);if(e<74)cap=Math.min(cap,y-7);const w=1-sm((e-30)/(th.flatland?120:330));if(w>0){const k=w*w*w;ws+=k;ys+=k*(y-7);wm=Math.max(wm,w);}}
  if(ws>0&&!th.flatland)h0+=(ys/ws-h0)*wm;else if(ws>0)h0=Math.min(h0,ys/ws);
  if(L.cap!=null)cap=Math.min(cap,1e9);return Math.min(h0,cap);}
 if(G){const m=L?1500:3200,S=L?(low?74:58):400,ax=x0-m,az=z0-m,nx=Math.ceil((x1-x0+m*2)/S),nz=Math.ceil((z1-z0+m*2)/S),H=new Float32Array((nx+1)*(nz+1));
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)H[j*(nx+1)+i]=heightAt(ax+i*S,az+j*S);
  const hAt=(x,z)=>{const u=clamp((x-ax)/S,0,nx-.001),v=clamp((z-az)/S,0,nz-.001),i=u|0,j=v|0,a=u-i,b=v-j,q=(p,r)=>H[r*(nx+1)+p];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b;};buildWorld.hAt=hAt;
  const BL=L?16:nx,tile=(L?170:320)*U;
  for(let bj=0;bj<nz;bj+=BL)for(let bi=0;bi<nx;bi+=BL){const b=MB(),e=Math.min(nx,bi+BL),g=Math.min(nz,bj+BL),W=e-bi+1;for(let j=bj;j<=g;j++)for(let i=bi;i<=e;i++){const x=ax+i*S,z=az+j*S,y=H[j*(nx+1)+i],q=(p,r)=>H[clamp(r,0,nz)*(nx+1)+clamp(p,0,nx)],dx=(q(i+1,j)-q(i-1,j))/(2*S),dz=(q(i,j+1)-q(i,j-1))/(2*S),l=Math.hypot(dx,1,dz),k=L?clamp(1-Math.hypot(dx,dz)*.42+wave(x,z,3)*.05,.55,1.08):1,t=v=>Math.min(255,v*k*(th.tint||1));b.v([x*U,y*U,z*U],[-dx/l,1/l,-dz/l],[x*U/tile,z*U/tile],[t(248),t(248),t(248)]);}
   for(let j=0;j<g-bj;j++)for(let i=0;i<W-1;i++){const p=j*W+i;b.I.push(p,p+W,p+W+1,p,p+W+1,p+1);}put(b,{tex:tGround,unlit:G.glow||0});}}
 else buildWorld.hAt=()=>-400;
 const hAt=buildWorld.hAt;
 // water: one big sheet the renderer slides along
 let water=null;if(th.water){const w=th.water,b=MB(),s=520,tl=16,t=tex('water-'+c.theme,()=>X.ground(w));for(let i=-2;i<2;i++)for(let j=-2;j<2;j++)b.quad([cx*U+i*s/2,0,cz*U+j*s/2],[cx*U+i*s/2,0,cz*U+(j+1)*s/2],[cx*U+(i+1)*s/2,0,cz*U+(j+1)*s/2],[cx*U+(i+1)*s/2,0,cz*U+j*s/2],[0,1,0],[i*s/2/tl,j*s/2/tl],[i*s/2/tl,(j+1)*s/2/tl],[(i+1)*s/2/tl,(j+1)*s/2/tl],[(i+1)*s/2/tl,j*s/2/tl]);const m=R.mesh(b.out());own.push(m);water={mesh:m,y:w.y*U,tl,o:{tex:t,...(w.glow?{unlit:.95}:{gloss:.5,blend:1,alpha:.9,cut:0})}};}
 const wet=th.water?th.water.y:-1e9;
 // ---------------------------------------------------------------- pillars under raised roads
 if(th.post&&(G||th.water)){const b=MB(),pc=hex(th.post);const floor=(x,z)=>th.flat?th.flat.y:Math.max(hAt(x,z),-1e9);for(let q=0;q<pts.length;q+=9){const p=pts[q];if(p.gap||p.glue&&p.up<.8)continue;const y=p.y-13,g=floor(p.x,p.z);if(y-g<34)continue;let hit=false;for(const [h,o] of near(p.x,p.z,190))if(o.y<p.y-30&&h<o.w+12){hit=true;break;}if(hit)continue;const w=p.w*.62;for(const s2 of [-1,1]){const x=p.x+p.rx*w*s2,z=p.z+p.rz*w*s2,yy=p.y+p.ry*w*s2-12;b.tube([x*U,(floor(x,z)-8)*U,z*U],[x*U,yy*U,z*U],(th.trestle?.32:.62),(th.trestle?.32:.5),th.trestle?6:12,2,pc);}b.tube([(p.x-p.rx*w)*U,(p.y-p.ry*w-15)*U,(p.z-p.rz*w)*U],[(p.x+p.rx*w)*U,(p.y+p.ry*w-15)*U,(p.z+p.rz*w)*U],.5,.5,8,2,pc);if(th.trestle){b.tube([(p.x-p.rx*w)*U,floor(p.x,p.z)*U,(p.z-p.rz*w)*U],[(p.x+p.rx*w)*U,y*U,(p.z+p.rz*w)*U],.2,.2,6,2,pc);}}put(b,{tex:white},{cast:true});}
 // ---------------------------------------------------------------- scenery
 const geoOf={},toyG=n=>geoOf[n]||(geoOf[n]=(()=>{const g=HM.geo();TOYS[n](g);return g;})()),buckets=new Map(),BK=620;
 const into=(kind,x,z)=>{const k=kind+'|'+Math.floor(x/BK)+','+Math.floor(z/BK);let b=buckets.get(k);if(!b)buckets.set(k,b=kind==='prop'?{}:{P:[],N:[],C:[]});return b;};
 const bake=(n,x,y,z,yaw,s)=>{for(const m of [n,n+'G']){if(!TOYS[m])continue;const g=toyG(m),b=into(GLOW(m)?'glow':'toy',x,z),cs=Math.cos(yaw)*s,sn=Math.sin(yaw)*s,X0=x*U,Y0=y*U,Z0=z*U;for(let i=0;i<g.p.length;i+=3){const px=g.p[i],pz=g.p[i+2],nx=g.n[i],nz=g.n[i+2];b.P.push(X0+px*cs+pz*sn,Y0+g.p[i+1]*s,Z0-px*sn+pz*cs);b.N.push((nx*cs+nz*sn)/s,g.n[i+1],(-nx*sn+nz*cs)/s);b.C.push(clamp(g.c[i]*255,0,255)|0,clamp(g.c[i+1]*255,0,255)|0,clamp(g.c[i+2]*255,0,255)|0,255);}}};
 const setDown=(n,x,y,z,yaw,s)=>{if(TOYS[n])bake(n,x,y,z,yaw,s);else if(props&&props.models[n])prop(into('prop',x,z),n,x*U,y*U,z*U,yaw,s);};
 const clear=(x,z,m,y=null)=>{for(const [h,p] of near(x,z,430))if(h<p.w+m&&(y==null||p.y<y+260))return false;return true;};
 const placed=[];
 const spot=(i,sd,e)=>{const j=wr(Math.round(i));T.frame(c,j*DS,f,sd*(c.med[j]+1));const d=sd*(c.half[j]+e),l=Math.hypot(f.R[0],f.R[2])||1,x=f.P[0]+f.R[0]/l*d,z=f.P[2]+f.R[2]/l*d;return {x,z,yr:f.P[1],face:Math.atan2(-f.R[0]*sd,-f.R[2]*sd),along:Math.atan2(f.T[0],f.T[2]),glue:c.glue[j],up:f.U[1],j};};
 const wantN=low?.6:1;
 for(const [n,cnt,[e0,e1],[s0,s1],o={}] of th.props||[]){for(let q=0,got=0;q<cnt*7&&got<cnt*wantN;q++){const i=Math.floor(rnd()*c.N),sd=rnd()<.5?-1:1,e=e0+(e1-e0)*Math.pow(rnd(),1.5),p=spot(i,sd,e);if(!o.float&&p.up<.7)continue;const s=s0+(s1-s0)*rnd(),big=/tepui|mesa|casino|house|shops|barn|tower|brown/.test(n);if(!clear(p.x,p.z,e0*.86))continue;if(big&&placed.some(z=>Math.hypot(z[0]-p.x,z[1]-p.z)<(z[2]+(n==='mesa'||n==='tepui'?170:110))))continue;
   let y;if(o.float)y=p.yr+(rnd()-.4)*420;else if(o.water){y=wet;if(!th.water||hAt(p.x,p.z)>wet-4)continue;}else if(o.deck){y=p.yr-14;if(c.gap[p.j])continue;const j=p.j,w=c.half[j]+34,q2=T.point(c,j*DS,sd*w,0);p.x=q2[0];p.z=q2[2];y=q2[1];bracket(j,sd,60);}else{y=hAt(p.x,p.z);if(y<wet+2)continue;}
   setDown(n,p.x,y-(TOYS[n]?0:1),p.z,o.face?p.face:o.par?p.along:rnd()*TAU,s);if(big)placed.push([p.x,p.z,60*s]);got++;}}
 // a little platform beside a road in the air, for things that need a floor
 function bracket(j,sd,w){const b=into('toy',c.px[j],c.pz[j]);const g=HM.geo();HM.add(g,HM.rbox(w*U,.9,w*U,.1),{},hex(th.side||'#666666').map(v=>v/255));const q=T.point(c,j*DS,sd*(c.half[j]+w/2+2),-10);for(let i=0;i<g.p.length;i+=3){b.P.push(g.p[i]+q[0]*U,g.p[i+1]+q[1]*U,g.p[i+2]+q[2]*U);b.N.push(g.n[i],g.n[i+1],g.n[i+2]);b.C.push(g.c[i]*255|0,g.c[i+1]*255|0,g.c[i+2]*255|0,255);}}
 for(const [n,ev,e,o={}] of th.line||[]){let k=0;for(let s=ev*.4;s<c.L;s+=ev,k++){const j=wr(Math.round(s/DS));if(c.gap[j]||c.glue[j]||c.surf[j]||c.sp[j]&&o.deck)continue;for(const sd of o.side?[o.side]:o.side===0?[k%2?1:-1]:[-1,1]){const p=spot(j,sd,e);if(p.up<.9||!clear(p.x,p.z,e*.7))continue;let y=hAt(p.x,p.z);if(o.deck||p.yr-y>40){if(!o.deck)continue;const q=T.point(c,j*DS,sd*(c.half[j]+4),0);setDown(n,q[0],q[1],q[2],p.face,1);continue;}if(y<wet)continue;setDown(n,p.x,y,p.z,o.along?p.along+Math.PI/2:p.face,1.1);}}}
 for(const [n,fr,e,o={}] of th.marks||[]){let j=wr(Math.round(fr*c.N));for(let q=0;q<80&&(c.gap[j]||c.glue[j]||c.sp[j]||c.surf[j]);q++)j=wr(j+4);const s=o.s||1;if(o.along){T.frame(c,j*DS,f,0);setDown(n,f.P[0],f.P[1]-6,f.P[2],Math.atan2(f.T[0],f.T[2]),s*(c.roadHalf[j]/84));continue;}
  // the first free place on that side, a bit further along if a road is in the way
  let p=null;for(let q=0;q<60;q++){const z=spot(j+q*6,(o.side||1)*(q>30?-1:1),e);if(z.up>.8&&clear(z.x,z.z,e*.62)){p=z;break;}}if(!p)continue;const y=G?Math.max(hAt(p.x,p.z),wet):p.yr;setDown(n,p.x,(th.flat&&n!=='boiler'?p.yr-30:y)+(o.up||0)*10,p.z,o.face?p.face:o.yaw||0,s);if(th.flat&&/helipad|crane/.test(n)){const b=MB(),yy=(p.yr-30)*U;b.box(p.x*U-10,p.x*U+10,th.flat.y*U,yy,p.z*U-10,p.z*U+10,8,hex('#3a4058'));put(b,{tex:white});}placed.push([p.x,p.z,200]);}
 // towers with lit windows
 if(th.towers){const q=th.towers,ts=[0,1,2].map(k=>tex('tower'+k+'-'+c.theme,()=>X.windows({wall:q.wall,p:q.lit,seed:k+3,cols:[6,5,8][k],rows:[10,8,12][k]}))),bs=ts.map(()=>new Map());for(let i=0,got=0;i<q.n*6&&got<q.n*wantN;i++){const p=spot(Math.floor(rnd()*c.N),rnd()<.5?-1:1,q.e[0]+(q.e[1]-q.e[0])*rnd()),w=(q.w[0]+(q.w[1]-q.w[0])*rnd())*10,h=(q.h[0]+(q.h[1]-q.h[0])*rnd())*10;if(!clear(p.x,p.z,w*.75+40)||placed.some(z=>Math.hypot(z[0]-p.x,z[1]-p.z)<z[2]+w*.8))continue;placed.push([p.x,p.z,w*.6]);got++;const k=i%3,y0=th.flat?th.flat.y:hAt(p.x,p.z)-10,kk=Math.floor(p.x/1400)+','+Math.floor(p.z/1400);let b=bs[k].get(kk);if(!b)bs[k].set(kk,b=MB());const X0=p.x*U,Z0=p.z*U,hw=w*U/2,Y0=y0*U,Y1=(Math.max(y0,p.yr*.4)+h)*U,uu=Math.max(1,Math.round(w/130)),vv=(Y1-Y0)/28;
    for(const [n,a,d] of [[[0,0,1],[-1,1],[1,1]],[[0,0,-1],[1,-1],[-1,-1]],[[1,0,0],[1,1],[1,-1]],[[-1,0,0],[-1,-1],[-1,1]]])b.quad([X0+a[0]*hw,Y0,Z0+a[1]*hw],[X0+a[0]*hw,Y1,Z0+a[1]*hw],[X0+d[0]*hw,Y1,Z0+d[1]*hw],[X0+d[0]*hw,Y0,Z0+d[1]*hw],n,[0,vv],[0,0],[uu,0],[uu,vv]);b.box(X0-hw-.3,X0+hw+.3,Y1,Y1+1,Z0-hw-.3,Z0+hw+.3,900,[110,118,140]);}
  bs.forEach((M,k)=>{for(const b of M.values())put(b,{tex:ts[k],unlit:.42});});}
 for(const [k,b] of buckets){if(k.startsWith('prop')){for(const [tk,mb] of Object.entries(b)){if(mb.empty())continue;const cut=tk.endsWith('|c');put(mb,{tex:props.tex[tk.slice(2).replace('|c','')]||white,cut:cut?.4:.02},{cast:true});}}
  else if(b.P.length)put({pos:new Float32Array(b.P),nrm:new Float32Array(b.N),col:new Uint8Array(b.C)},{tex:white},{cast:k.startsWith('toy'),glow:k.startsWith('glow')?1:0});}
 // arrows on the outside of sharp corners
 {const aL=tex('arrow-l',()=>X.arrow(-1)),aR=tex('arrow-r',()=>X.arrow(1)),bL=MB(),bR=MB();let last=-999;for(let i=0;i<c.N;i+=3){if(c.sp[i]||c.gap[i]||c.glue[i]||Math.abs(c.kg[i])<.0029||i-last<11)continue;let turn=0;for(let q=0;q<26;q++)turn+=c.kg[(i+q)%c.N]*DS;if(Math.abs(turn)<.42)continue;last=i;const sg=Math.sign(c.kg[i]),d=-sg*(c.half[i]+9),b=sg>0?bR:bL,A=P3(i,d,9),fw=[...f.T],u=[...f.U];const w=2.3,h=1.7,n=fw.map(v=>-v),r=[f.R[0],f.R[1],f.R[2]];b.quad([0,1,2].map(q=>A[q]-r[q]*w),[0,1,2].map(q=>A[q]-r[q]*w+u[q]*h*1.4),[0,1,2].map(q=>A[q]+r[q]*w+u[q]*h*1.4),[0,1,2].map(q=>A[q]+r[q]*w),n,[0,1],[0,0],[1,0],[1,1]);}
  put(bL,{tex:aL,unlit:.35});put(bR,{tex:aR,unlit:.35});}
 // the finish gate
 if(!c.arena){const j=wr(Math.round(c.startS/DS)),w=(c.roadHalf[j]+12)*U;T.frame(c,j*DS,f,0);const g=HM.geo(),{add,rbox,cyl}=HM,col=HM.C(th.kerb?th.kerb[1]:'#e8322b');for(const s2 of [-1,1]){add(g,cyl(.55,11,14),{at:[s2*w,-1,0]},[.93,.94,.97]);for(let k=0;k<5;k++)add(g,cyl(.6,.9,14),{at:[s2*w,k*2,0]},col);add(g,HM.sphere(14,9),{at:[s2*w,10.3,0],s:.95},HM.C('#ffd23f'));}add(g,rbox(w*2+1,2.9,1,.2),{at:[0,7,0]},[.1,.11,.16]);const m=toMesh(R,q=>{q.p=g.p;q.n=g.n;q.c=g.c;});own.push(m);
  const M=new Float32Array([-f.R[0],-f.R[1],-f.R[2],0,f.U[0],f.U[1],f.U[2],0,-f.T[0],-f.T[1],-f.T[2],0,f.P[0]*U,f.P[1]*U,f.P[2]*U,1]);list.push({mesh:m,o:{tex:white},M,x:f.P[0]*U,y:f.P[1]*U+5,z:f.P[2]*U,r:w+4,cast:true});
  const s=MB();s.quad([w*.94,7.2,.56],[w*.94,9.7,.56],[-w*.94,9.7,.56],[-w*.94,7.2,.56],[0,0,1],[0,1],[0,0],[1,0],[1,1]);const m2=R.mesh(s.out());own.push(m2);const tS=tex('gate-'+c.id,()=>X.sign(c.name.toUpperCase(),{w:1024,h:128,bg:'#14182a',edge:'#ffd23f'}),{repeat:false});list.push({mesh:m2,o:{tex:tS,unlit:.6},M,x:f.P[0]*U,y:f.P[1]*U+8,z:f.P[2]*U,r:w});}
 // rings to fly through
 const rings=c.rings.map(r=>{T.frame(c,r.s,f,0);return {P:[0,1,2].map(q=>(f.P[q]+f.U[q]*r.h)*U),T:[...f.T],U:[...f.U],R:[...f.R]};});
 // far things that turn or sail
 const sky=(th.sky||[]).map(([n,x,y,z,s,o={}])=>{const ms=[];for(const m of [n,n+'G'])if(TOYS[m]){const q=toMesh(R,TOYS[m]);own.push(q);ms.push([q,GLOW(m)?{tex:white,unlit:1,nofog:o.near?0:1}:{tex:white,nofog:/planet|ring|moon|station/.test(n)}]);}return {ms,n,x:cx*U+x,y:y+(c.minY+c.maxY)*.5*U,z:cz*U+z,s,...o};});
 return {list,sky,rings,water,pads:padL,padT,mid:[cx*U,cz*U],hAt,free(){for(const m of own)R.freeMesh(m);for(const t of texs)R.freeTexture(t);}};
}
Object.assign(exports,{buildWorld,U});
