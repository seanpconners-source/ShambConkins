"use strict";
// Roller coaster tracks (Dec 24, owner: "make sure all roller coaster layouts are accurate... Coasters should have loops
// and turns and all. Make them like the real thing"; "the Banshee: you clip through the poles and can't see anything").
// A track is built the way coaster design software does it: a turtle walks the rider's HEARTLINE (the line through the
// riders' chests: 1.1 m above the rail on a sit-down train, 1.3 m under it on an inverted one) carrying a full frame
// (forward f, up u0, roll). Rolls turn round the heartline, so a zero-g roll or an inline twist moves the rail round
// the riders instead of whipping them; loops are teardrops (tighter at the top); turns bank into the curve and back.
// The last stretch back into the station is a smooth spline. The result is resampled every metre with the frame at
// each sample: {X,Y,Z, FX..FZ (forward), UX..UZ (rail up), LIFT (chain speed m/s, 0 = none), N, L, ds}.
// Elements (angles in degrees, + pitch = nose up, + turn = to the right, + roll = to the right):
//  ['s',L] straight · ['p',deg,R] pitch over a curve of radius R · ['t',deg,R,bank] level-keeping turn of radius R
//  banked `bank` degrees · ['tp',deg,R,bank,pitch0,pitch1,mode] a turn whose pitch goes from pitch0 to pitch1 (a
//  climbing/diving turn; mode 'in'|'out'|'both'|'hold' = where the bank eases in and out) · ['r',deg,L] roll over L ·
//  ['loop',R,side] a vertical loop (side = metres the exit is shifted sideways) · ['lift',v] / ['lift',0] chain on/off ·
//  ['climb',H,deg,R] climb H metres at deg · ['drop',H,deg,R0,R1] drop H metres at deg · ['hill',H,deg,R] an airtime
//  hill H high · ['helix',deg,R,dh,bank] a helix dropping (dh<0) or climbing dh metres · ['dive',R,L] a dive loop ·
//  ['zerog',L] a zero-g roll (rises a little, rolls 360 over the top) · ['twist',L] an inline twist · ['immel',R,L] ·
//  ['lv',R] level out (pitch back to flat).
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
// v turned by angle a round the unit axis k (Rodrigues)
function rot(v,k,a){const c=Math.cos(a),s=Math.sin(a),d=dot(v,k),x=cross(k,v);return [v[0]*c+x[0]*s+k[0]*d*(1-c),v[1]*c+x[1]*s+k[1]*d*(1-c),v[2]*c+x[2]*s+k[2]*d*(1-c)];}
const D2R=Math.PI/180,ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// expand the shorthand elements into the basic ones
function expand(els){const out=[];
 for(const e of els){const k=e[0];
  if(k==='climb'){const [,H,deg,R=18]=e,a=deg*D2R,curves=R*(1-Math.cos(a))*2,Ls=Math.max(0,(H-curves)/Math.sin(a));out.push(['p',deg,R],['s',Ls],['p',-deg,R]);}
  else if(k==='drop'){const [,H,deg,R0=22,R1=40]=e,a=deg*D2R,curves=(R0+R1)*(1-Math.cos(a)),Ls=Math.max(0,(H-curves)/Math.sin(a));out.push(['p',-deg,R0],['s',Ls],['p',deg,R1]);}
  else if(k==='hill'){const [,H,deg=30,R=40]=e,a=deg*D2R,Ru=R*.6,curves=(Ru+R)*(1-Math.cos(a)),Ls=Math.max(0,(H-curves)/Math.sin(a));out.push(['p',deg,Ru],['s',Ls],['p',-2*deg,R],['s',Ls],['p',deg,Ru]);}
  else if(k==='helix'){const [,deg,R,dh,bank=60]=e,arc=R*Math.abs(deg)*D2R,ph=Math.atan2(dh,arc)/D2R;out.push(['p',ph,24],['tp',deg,R,bank,ph,ph,'both'],['p',-ph,24]);}
  else if(k==='dive'){const [,R=12,L=16,side=12]=e;out.push(['p',55,R],['r',180,L],['p',229,R*1.15,-side]);}// up, half roll, then down and round: the exit runs back the other way, upright
  else if(k==='immel'){const [,R=14,L=16,side=10]=e;out.push(['p',180,R,side],['r',180,L]);}
  else if(k==='zerog'){const [,L=34]=e;out.push(['p',14,30],['r',360,L],['p',-14,30]);}
  else if(k==='twist'){const [,L=24]=e;out.push(['r',360,L]);}
  else out.push(e);}
 return out;}
// build the track. o = {start:[x,y,z] rail at the station, dir:[dx,dz] heading out of the station, heart (m, + over the
// rail, - under it), els}
function build(o){const ds=.2,heart=o.heart??1.1,W=[0,1,0];
 const S={f:nrm([o.dir[0],0,o.dir[1]]),u0:[0,1,0],roll:0,lift:0};S.p=[o.start[0],o.start[1]+heart,o.start[2]];
 const pts=[],P0=S.p.slice(),F0=S.f.slice();
 const emit=()=>{const u=rot(S.u0,S.f,S.roll);pts.push({x:S.p[0]-u[0]*heart,y:S.p[1]-u[1]*heart,z:S.p[2]-u[2]*heart,f:S.f.slice(),u,lift:S.lift});};
 const move=d=>{S.p=[S.p[0]+S.f[0]*d,S.p[1]+S.f[1]*d,S.p[2]+S.f[2]*d];};
 const pitch=a=>{const r=cross(S.f,S.u0);S.f=nrm(rot(S.f,r,a));S.u0=nrm(rot(S.u0,r,a));};
 const yawW=a=>{S.f=nrm(rot(S.f,W,a));S.u0=nrm(rot(S.u0,W,a));};
 const bake=()=>{S.u0=nrm(rot(S.u0,S.f,S.roll));S.roll=0;};
 emit();
 for(const e of expand(o.els)){const k=e[0];
  if(k==='lift'){S.lift=e[1]||0;continue;}
  if(k==='s'){const n=Math.max(1,Math.round(e[1]/ds));for(let i=0;i<n;i++){move(e[1]/n);emit();}continue;}
  if(k==='p'){const A=e[1]*D2R,R=e[2],side=e[3]||0,arc=R*Math.abs(A),n=Math.max(2,Math.round(arc/ds)),da=A/n,st=arc/n,rs=cross(S.f,S.u0);for(let i=0;i<n;i++){pitch(da/2);move(st);pitch(da/2);if(side)S.p=[S.p[0]+rs[0]*side/n,S.p[1]+rs[1]*side/n,S.p[2]+rs[2]*side/n];emit();}continue;}// side = metres the curve drifts sideways (a dive loop's exit runs beside its entry)
  if(k==='lv'){const R=e[1]||30,cur=Math.asin(Math.max(-1,Math.min(1,S.f[1]))),arc=R*Math.abs(cur),n=Math.max(2,Math.round(arc/ds));for(let i=0;i<n;i++){pitch(-cur/n/2);move(arc/n);pitch(-cur/n/2);emit();}continue;}// level out
  if(k==='r'){const A=e[1]*D2R,L=e[2],n=Math.max(2,Math.round(L/ds)),r0=S.roll;for(let i=1;i<=n;i++){move(L/n);S.roll=r0+A*ease(i/n);emit();}bake();continue;}
  if(k==='t'||k==='tp'){const [,deg,R,bank=0]=e,mode=k==='tp'?(e[6]||'both'):'both',ph0=k==='tp'?e[4]*D2R:null,ph1=k==='tp'?e[5]*D2R:null;
   const A=deg*D2R,sg=Math.sign(A)||1;let ang=0;const tot=Math.abs(A),r0=S.roll,tgt=bank*D2R*sg,ramp=Math.min(.35,15/(R*tot+1e-6));
   while(ang<tot-1e-9){const hc=Math.hypot(S.f[0],S.f[2])||1e-3;let da=ds*hc/R;if(ang+da>tot)da=tot-ang;const t=(ang+da/2)/tot;
    if(ph0!=null){const want=ph0+(ph1-ph0)*t,cur=Math.asin(Math.max(-1,Math.min(1,S.f[1])));pitch(want-cur);}
    yawW(-sg*da/2);move(da*R/hc);yawW(-sg*da/2);ang+=da;
    const tt=ang/tot;let rl=tgt;if((mode==='both'||mode==='in')&&tt<ramp)rl=r0+(tgt-r0)*ease(tt/ramp);else if(mode==='hold'||mode==='out'){rl=mode==='out'&&tt>1-ramp?tgt*ease((1-tt)/ramp):tgt;if(mode==='hold')rl=tgt;}
    if((mode==='both')&&tt>1-ramp)rl=tgt*ease((1-tt)/ramp);S.roll=rl;emit();}
   if(mode==='both'||mode==='out')S.roll=0;continue;}
  if(k==='loop'){const [,R,side=0]=e;let ang=0;const tot=2*Math.PI,len=2*Math.PI*R,rs=cross(S.f,S.u0);
   while(ang<tot-1e-9){const t=ang/tot,rr=R*(1.4-.75*Math.sin(Math.PI*t));let da=ds/rr;if(ang+da>tot)da=tot-ang;pitch(da/2);move(da*rr);pitch(da/2);
    S.p=[S.p[0]+rs[0]*side*da*rr/len,S.p[1]+rs[1]*side*da*rr/len,S.p[2]+rs[2]*side*da*rr/len];ang+=da;emit();}continue;}
  throw new Error('coaster element '+k);}
 // the way home: a spline from where the layout ends to the station, level, unbanked, no roll
 if(o.open){bake();return {end:{p:S.p.slice(),f:S.f.slice(),u:S.u0.slice()},T:resample(pts,o)};}
 bake();const PE=S.p.slice(),FE=S.f.slice(),d=Math.hypot(P0[0]-PE[0],P0[1]-PE[1],P0[2]-PE[2]),kk=d*(o.close||.9),n=Math.max(4,Math.round(d*1.4/ds));
 const H=t=>{const t2=t*t,t3=t2*t,a=2*t3-3*t2+1,b=t3-2*t2+t,c=-2*t3+3*t2,e=t3-t2;return [0,1,2].map(i=>a*PE[i]+b*FE[i]*kk+c*P0[i]+e*F0[i]*kk);};
 const ue=rot(S.u0,S.f,0);let prev=PE;for(let i=1;i<n;i++){const t=i/n,q=H(t),f=nrm([q[0]-prev[0],q[1]-prev[1],q[2]-prev[2]]),wu=nrm([W[0]-f[0]*f[1],W[1]-f[1]*f[1],W[2]-f[2]*f[1]]),bl=ease(Math.min(1,t*4));
  const u=nrm([ue[0]*(1-bl)+wu[0]*bl,ue[1]*(1-bl)+wu[1]*bl,ue[2]*(1-bl)+wu[2]*bl]);pts.push({x:q[0]-u[0]*heart,y:q[1]-u[1]*heart,z:q[2]-u[2]*heart,f,u,lift:0});prev=q;}
 return resample(pts,o);}
// even samples every metre (frames interpolated and squared up)
function resample(pts,o){const cum=[0];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];cum.push(cum[i-1]+Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z));}
 const a0=pts[pts.length-1],b0=pts[0],L=cum[cum.length-1]+Math.hypot(b0.x-a0.x,b0.y-a0.y,b0.z-a0.z),N=Math.max(8,Math.floor(L));
 const T={N,L,ds:L/N,X:new Float32Array(N),Y:new Float32Array(N),Z:new Float32Array(N),FX:new Float32Array(N),FY:new Float32Array(N),FZ:new Float32Array(N),UX:new Float32Array(N),UY:new Float32Array(N),UZ:new Float32Array(N),LIFT:new Float32Array(N),SG:new Float32Array(N)};
 let j=0;for(let i=0;i<N;i++){const s=i*L/N;while(j<cum.length-2&&cum[j+1]<s)j++;const A=pts[j],B=pts[Math.min(pts.length-1,j+1)],k=Math.max(0,Math.min(1,(s-cum[j])/((cum[j+1]-cum[j])||1)));
  T.X[i]=A.x+(B.x-A.x)*k;T.Y[i]=A.y+(B.y-A.y)*k;T.Z[i]=A.z+(B.z-A.z)*k;const f=nrm([A.f[0]+(B.f[0]-A.f[0])*k,A.f[1]+(B.f[1]-A.f[1])*k,A.f[2]+(B.f[2]-A.f[2])*k]);
  let u=[A.u[0]+(B.u[0]-A.u[0])*k,A.u[1]+(B.u[1]-A.u[1])*k,A.u[2]+(B.u[2]-A.u[2])*k];const du=dot(u,f);u=nrm([u[0]-f[0]*du,u[1]-f[1]*du,u[2]-f[2]*du]);
  T.FX[i]=f[0];T.FY[i]=f[1];T.FZ[i]=f[2];T.UX[i]=u[0];T.UY[i]=u[1];T.UZ[i]=u[2];T.LIFT[i]=A.lift;}
 return T;}
// the frame at distance s: position, forward, right (f x u), up
function frame(T,s){const N=T.N,f=((s/T.ds)%N+N)%N,i=Math.floor(f),k=f-i,j=(i+1)%N;
 const x=T.X[i]+(T.X[j]-T.X[i])*k,y=T.Y[i]+(T.Y[j]-T.Y[i])*k,z=T.Z[i]+(T.Z[j]-T.Z[i])*k;
 const F=nrm([T.FX[i]+(T.FX[j]-T.FX[i])*k,T.FY[i]+(T.FY[j]-T.FY[i])*k,T.FZ[i]+(T.FZ[j]-T.FZ[i])*k]);let U=[T.UX[i]+(T.UX[j]-T.UX[i])*k,T.UY[i]+(T.UY[j]-T.UY[i])*k,T.UZ[i]+(T.UZ[j]-T.UZ[i])*k];
 const du=dot(U,F);U=nrm([U[0]-F[0]*du,U[1]-F[1]*du,U[2]-F[2]*du]);const R=cross(F,U);
 return {x,y,z,fx:F[0],fy:F[1],fz:F[2],rx:R[0],ry:R[1],rz:R[2],ux:U[0],uy:U[1],uz:U[2]};}
// speeds: chain lifts at their speed, tyres push the train out of the station, energy (gravity, friction) elsewhere,
// brakes over the last 34 m; also the vertical G the riders feel at each sample (for the ride HUD)
function speeds(T,o){const g=9.81,mu=o.mu??.01,V=new Float32Array(T.N);let E=.5*25+g*T.Y[0];let liftSeen=false;
 for(let i=0;i<T.N;i++){const y=T.Y[i],lv=T.LIFT[i];if(lv>0){liftSeen=true;V[i]=lv;E=.5*lv*lv+g*y;continue;}
  E-=mu*g*T.ds*(1+.0006*Math.max(0,(V[i-1]||0)**2));let v=Math.sqrt(Math.max(0,2*(E-g*y)));const vmin=liftSeen?2.5:5;if(v<vmin){v=vmin;E=.5*v*v+g*y;}V[i]=v;}
 const brake=Math.min(T.N-1,Math.round(34/T.ds));for(let k=0;k<brake;k++){const i=T.N-1-k;V[i]=Math.min(V[i],2+k*.3);}
 return V;}
// how close the track comes to itself (pieces more than `skip` metres apart along it): for checking layouts
function selfGap(T,skip=25){let best=1e9,at=null;for(let i=0;i<T.N;i+=2)for(let j=i+skip;j<T.N;j+=2){if(T.N-j+i<skip)continue;const d=Math.hypot(T.X[i]-T.X[j],T.Y[i]-T.Y[j],T.Z[i]-T.Z[j]);if(d<best){best=d;at=[i,j];}}return {d:best,at};}
Object.assign(exports,{build,frame,speeds,selfGap,expand,rot,cross,nrm});
