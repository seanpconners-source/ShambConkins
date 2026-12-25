"use strict";
// City game: planes (Dec 25, owner: "Add planes and airports too. Accurate locations. Make them perfect"). Four you can fly
// (mw/cars.js MODELS, drawn here): a Cessna 172 (Lunken's flight school rents them), a Gulfstream-style business jet,
// a Boeing 737-800 (the airlines' gates at CVG and IND) and a Boeing 767 freighter (DHL, Amazon Air, Atlas, FedEx, UPS).
// Liveries are colours only (no logos): fuselage, tail and belly from airports.js AIRLINES.
// FLYING (planeStep, wired into cars.js stepCar like the boats and skis): THRUST+ / THRUST- set the throttle (it stays
// where you leave it), the stick banks left/right (the plane turns like a real one: bank = turn rate g*tan(bank)/v) and
// pitches (stick up = nose up = climb); the path follows the nose while the wings have lift ((v/v_stall)^2 x cos bank),
// below that the plane sinks and the nose drops = a stall; climbing costs speed (g sin path angle), diving gains it.
// On the wheels: nose-wheel steering, rotate past v_r (stick up), lift off; BRAKES (the drift button) stops you; BRAKE /
// THRUST- at a standstill backs you up slowly (a pushback). Touching down: under hardV m/s down = a good landing (a
// "butter" under 1.2), up to crashV = a hard one that hurts, past it, a wing tip down or nose first = a crash. Hitting a
// building or a hill in the air = a crash. The camera chases from behind; the HUD shows airspeed (kt), altitude (ft),
// climb (ft/min), throttle, STALL / PULL UP.
// AIR TRAFFIC (makeAir): every airport near you lands and launches its own traffic on its real runways (CVG flows south
// on 18C/18L, departs 18R/18C; IND 23R/23L; Lunken's Cessnas fly the pattern with touch-and-goes on 21L; GYY 30): a
// flight is a path of points flown at the points' speeds (3 degree glideslope, flare, roll-out, the turn-off; take-off
// roll, rotate, climb-out, a turn on course). If you're on the runway, an arrival goes around.
const K=require("src/engines/mw/cars.js");const W=require("src/engines/mw/world.js");const C=require("src/engines/mw/city.js");const AP=require("src/engines/mw/airports.js");
const G9=9.81,CEIL=2600;
// performance: thrust (m/s2 at full), vmax (level, full), vr (rotate), vs (stall, wings level), bank (max), rr (roll
// response /s), pr (pitch rate rad/s), crashV / hardV (touchdown sink m/s), brake, wb (gear base), tlock (nose wheel)
const PERF={cessna:{thrust:3.1,vmax:64,vr:25,vs:20,bank:.95,rr:2.4,pr:.95,crashV:7,hardV:3.2,brake:3.2,wb:1.7,tlock:.7,minP:-.65,maxP:.6,app:31},
 bizjet:{thrust:5.8,vmax:150,vr:52,vs:43,bank:.75,rr:1.7,pr:.6,crashV:6,hardV:3,brake:5,wb:11,tlock:.55,minP:-.55,maxP:.36,app:62},
 jet:{thrust:5.4,vmax:160,vr:64,vs:55,bank:.62,rr:1.25,pr:.42,crashV:5.5,hardV:2.8,brake:5.5,wb:15.6,tlock:.5,minP:-.5,maxP:.27,app:70},
 cargo:{thrust:4.9,vmax:150,vr:68,vs:58,bank:.58,rr:1.05,pr:.36,crashV:5.5,hardV:2.8,brake:5.5,wb:22.8,tlock:.45,minP:-.5,maxP:.25,app:72}};
const ground=(x,z)=>C.heightAt(x,z);
// ---------------------------------------------------------------- geometry
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// a quad with the normal facing away from `out` (a point inside the solid)
function qd(g,a,b,c,d,col,inside){let n=nrm(crs(sub(b,a),sub(d,a)));const m=[(a[0]+c[0])/2-inside[0],(a[1]+c[1])/2-inside[1],(a[2]+c[2])/2-inside[2]];if(dot(n,m)<0)n=[-n[0],-n[1],-n[2]];W.quad(g,a,b,c,d,n,undefined,col);}
// a body of revolution along z: secs [[z, cy, rx, ry]] (x centred on ox); pick(k,i,a) -> [geometry, colour]
function lathe(secs,n,pick,ox=0){for(let k=0;k+1<secs.length;k++){const A=secs[k],B=secs[k+1];for(let i=0;i<n;i++){const a0=i/n*2*Math.PI,a1=(i+1)/n*2*Math.PI,P=(S,a)=>[ox+Math.cos(a)*S[2],S[1]+Math.sin(a)*S[3],S[0]];
  const [g,col]=pick(k,i,(a0+a1)/2);qd(g,P(A,a0),P(A,a1),P(B,a1),P(B,a0),col,[ox,(A[1]+B[1])/2,(A[0]+B[0])/2]);}}}
// a flat panel with thickness: 4 corners (top surface) [x,y,z], thickness t (down)
function slab(g,pts,t,col){const [a,b,c,d]=pts,dn=p=>[p[0],p[1]-t,p[2]],ins=[(a[0]+c[0])/2,(a[1]+c[1])/2-t/2,(a[2]+c[2])/2];
 qd(g,a,b,c,d,col,ins);qd(g,dn(a),dn(b),dn(c),dn(d),col,ins);for(let i=0;i<4;i++){const p=pts[i],q=pts[(i+1)%4];qd(g,p,q,dn(q),dn(p),col,ins);}}
// a vertical panel (fin) in the y-z plane at x: corners [y,z], thickness t
function fin(g,x,pts,t,col){const P=(p,s)=>[x+s*t/2,p[0],p[1]],ins=[x,(pts[0][0]+pts[2][0])/2,(pts[0][1]+pts[2][1])/2];
 qd(g,P(pts[0],1),P(pts[1],1),P(pts[2],1),P(pts[3],1),col,ins);qd(g,P(pts[0],-1),P(pts[1],-1),P(pts[2],-1),P(pts[3],-1),col,ins);
 for(let i=0;i<4;i++){const p=pts[i],q=pts[(i+1)%4];qd(g,P(p,1),P(q,1),P(q,-1),P(p,-1),col,ins);}}
// a wheel round the x axis
function wheel(g,cx,cy,cz,r,w,col,n=8){for(let i=0;i<n;i++){const a0=i/n*2*Math.PI,a1=(i+1)/n*2*Math.PI,P=(a,s)=>[cx+s*w/2,cy+Math.sin(a)*r,cz+Math.cos(a)*r];
  qd(g,P(a0,1),P(a1,1),P(a1,-1),P(a0,-1),col,[cx,cy,cz]);W.quad(g,[cx+w/2,cy,cz],P(a0,1),P(a1,1),P(a1,1),[1,0,0],undefined,col);W.quad(g,[cx-w/2,cy,cz],P(a1,-1),P(a0,-1),P(a0,-1),[-1,0,0],undefined,col);}}
// swept wing panel from the root (x = xr) to the tip; s = +1 left (+x), -1 right
function wing(g,s,xr,xt,zr,cr,zt,ct,yr,yt,tr,tt,col){const a=[s*xr,yr,zr],b=[s*xt,yt,zt],c=[s*xt,yt,zt-ct],d=[s*xr,yr,zr-cr];
 const dn=(p,t)=>[p[0],p[1]-t,p[2]],ins=[s*(xr+xt)/2,(yr+yt)/2-tr/3,(zr+zt-cr/2-ct/2)/2];
 qd(g,a,b,c,d,col,ins);qd(g,dn(a,tr),dn(b,tt),dn(c,tt),dn(d,tr),col,ins);qd(g,a,b,dn(b,tt),dn(a,tr),col,ins);qd(g,d,c,dn(c,tt),dn(d,tr),col,ins);qd(g,b,c,dn(c,tt),dn(b,tt),col,ins);}
const WHITE=[255,255,255,255],DK=[30,32,36,255],GLS=[24,32,44,255],GR=[150,154,160,255],MET=[196,198,204,255],TYRE=[22,22,24,255];
// an airliner / freighter / business jet. Parts: body (tinted fuselage + wings), tail (tinted fin + engine cowls),
// belly (tinted lower fuselage), trim (fixed colours: windows, gear, fan faces), fan (the spinning fan discs)
function jetMesh(R,S){const body=W.geo(),tail=W.geo(),belly=W.geo(),trim=W.geo(),fan=W.geo();const h=S.L/2,Rr=S.R,cy=S.cy;
 // the fuselage: nose cone, barrel, tail cone rising to the fin
 const secs=[[h,cy-Rr*.15,.05,.05],[h-.4,cy-Rr*.12,Rr*.35,Rr*.32],[h-S.nose*.35,cy-Rr*.05,Rr*.78,Rr*.74],[h-S.nose*.7,cy,Rr*.96,Rr*.95],[h-S.nose,cy,Rr,Rr],[-h+S.tail,cy,Rr,Rr],
  [-h+S.tail*.55,cy+Rr*.25,Rr*.72,Rr*.7],[-h+S.tail*.2,cy+Rr*.55,Rr*.36,Rr*.36],[-h,cy+Rr*.7,.08,.12]];
 lathe(secs,14,(k,i,a)=>Math.sin(a)<-.42?[belly,WHITE]:[body,WHITE]);
 // windows (a row a side) + the cockpit band; freighters only have the cockpit
 if(S.windows)for(let z=h-S.nose-1.5;z>-h+S.tail+.5;z-=S.winP)for(const s of [-1,1]){const y=cy+Rr*.32,x=s*(Math.sqrt(Rr*Rr-(Rr*.32)**2)+.02);W.quad(trim,[x,y-.17,z-.12],[x,y-.17,z+.12],[x,y+.17,z+.12],[x,y+.17,z-.12],[s,0,0],undefined,GLS);}
 for(const s of [-1,1]){const z0=h-S.nose*.42,y0=cy+Rr*.28;for(let k=0;k<3;k++){const za=z0-k*.5,ya=y0,xa=s*Rr*(.74+k*.06);W.quad(trim,[xa,ya,za-.42],[xa,ya,za+.02],[xa*.96,ya+Rr*.24,za-.02],[xa*.96,ya+Rr*.24,za-.4],[s*.7,.5,.4],undefined,GLS);}}
 W.quad(trim,[-Rr*.55,cy+Rr*.3,h-S.nose*.38],[Rr*.55,cy+Rr*.3,h-S.nose*.38],[Rr*.42,cy+Rr*.55,h-S.nose*.52],[-Rr*.42,cy+Rr*.55,h-S.nose*.52],[0,.6,.8],undefined,GLS);
 // doors: a darker outline at the front and back
 for(const s of [-1,1])for(const z of [h-S.nose-.6,-h+S.tail+1.2]){const x=s*(Rr+.015);W.quad(trim,[x,cy-Rr*.35,z-.45],[x,cy-Rr*.35,z+.45],[x,cy+Rr*.55,z+.45],[x,cy+Rr*.55,z-.45],[s,0,0],undefined,[200,202,206,255]);}
 // wings (+ a winglet on the 737), the wing-to-body fairing
 const wy=cy-Rr*.55,tz=S.wingZ-(S.span/2-Rr*.7)*Math.tan(S.sweep);
 for(const s of [-1,1]){wing(body,s,Rr*.7,S.span/2,S.wingZ,S.rootC,tz,S.tipC,wy,wy+S.dih,.5,.14,WHITE);
  if(S.winglet){const x=s*S.span/2;fin(tail,x,[[wy+S.dih,tz],[wy+S.dih+S.winglet,tz-S.tipC*.6],[wy+S.dih+S.winglet,tz-S.tipC*1.05],[wy+S.dih,tz-S.tipC]],.12,WHITE);}}
 slab(belly,[[Rr*.8,wy+.15,S.wingZ+.6],[-Rr*.8,wy+.15,S.wingZ+.6],[-Rr*.8,wy+.15,S.wingZ-S.rootC-.8],[Rr*.8,wy+.15,S.wingZ-S.rootC-.8]],.5,WHITE);
 // engines: under the wings (pylons) or on the tail cone (the business jet)
 for(const e of S.eng){const [ex,ey,ez,er,el]=e;const ns=[[ez,ey,er*.9,er*.9],[ez-.3,ey,er,er],[ez-el*.7,ey,er*.92,er*.92],[ez-el,ey,er*.55,er*.55]];
  lathe(ns,12,()=>[tail,WHITE],ex);for(let i=0;i<10;i++){const a0=i/10*2*Math.PI,a1=(i+1)/10*2*Math.PI;W.quad(fan,[ex,ey,ez-.25],[ex+Math.cos(a0)*er*.85,ey+Math.sin(a0)*er*.85,ez-.25],[ex+Math.cos(a1)*er*.85,ey+Math.sin(a1)*er*.85,ez-.25],[ex+Math.cos(a1)*er*.85,ey+Math.sin(a1)*er*.85,ez-.25],[0,0,1],undefined,[60,62,66,255]);}
  W.obox(trim,ex,ey,ez-el+.2,er*.35,er*.35,.4,0,DK);if(!S.tailEng)W.obox(trim,ex,ey+er+(wy-ey-er)/2+.1,ez-el*.45,.12,Math.max(.2,(wy-ey-er)/2+.2),el*.38,0,GR);else W.obox(trim,ex*.62,ey,ez-el*.5,Math.abs(ex)*.4,.12,el*.3,0,GR);}
 // the fin and the horizontal tail (a T-tail on top of the fin for the business jet)
 const fz=-h+S.tail*.95;fin(tail,0,[[cy+Rr*.55,fz],[cy+S.finH,-h+S.finTipZ],[cy+S.finH,-h+S.finTipZ-S.finTipC],[cy+Rr*.7,-h+.6]],.3,WHITE);
 const sy=S.tTail?cy+S.finH-.15:cy+Rr*.55,sz=S.tTail?-h+S.finTipZ:-h+S.tail*.62,sc=S.stabC;
 for(const s of [-1,1])wing(S.tTail?tail:body,s,S.tTail?.15:Rr*.35,S.stab/2,sz,sc,sz-(S.stab/2)*Math.tan(S.sweep*1.1),sc*.45,sy,sy+.25,.3,.1,WHITE);
 // landing gear: the nose leg + wheels, the main legs + bogies
 W.obox(trim,0,S.wr+(cy-Rr-S.wr)/2+.15,h-S.noseG,.1,(cy-Rr-S.wr)/2+.2,.1,0,MET);for(const s of [-1,1])wheel(trim,s*.25,S.wr,h-S.noseG,S.wr,.32,TYRE);
 for(const s of [-1,1]){const x=s*S.mainX;W.obox(trim,x,S.wr+(wy-S.wr)/2,S.mainZ,.14,(wy-S.wr)/2+.1,.14,0,MET);for(const dz of S.bogie?[-.75,.75]:[0])for(const dx of [-.32,.32])wheel(trim,x+dx,S.wr*1.05,S.mainZ+dz,S.wr*1.05,.38,TYRE);}
 return {body:W.bake(R,body),tail:W.bake(R,tail),belly:W.bake(R,belly),trim:W.bake(R,trim),fan:W.bake(R,fan),S};}
// the Cessna 172: high wing on struts, a fixed tricycle gear with wheel pants, a two-blade prop
function cessnaMesh(R){const body=W.geo(),tail=W.geo(),belly=W.geo(),trim=W.geo(),fan=W.geo();
 const secs=[[4.15,1.18,.06,.06],[4.0,1.18,.22,.22],[3.6,1.2,.48,.44],[2.85,1.28,.56,.58],[1.7,1.48,.6,.74],[.3,1.45,.56,.66],[-1.5,1.5,.36,.42],[-3.3,1.62,.16,.2],[-4.1,1.68,.06,.1]];
 lathe(secs,10,(k,i,a)=>Math.sin(a)<-.5?[belly,WHITE]:Math.abs(Math.sin(a))<.22&&k>=2&&k<=6?[tail,WHITE]:[body,WHITE]);
 for(const s of [-1,1]){const x=s*.6;W.quad(trim,[x,1.62,2.55],[x,1.62,.55],[x,2.0,.65],[x,2.05,2.35],[s,0,0],undefined,GLS);W.quad(trim,[s*.5,1.58,.35],[s*.5,1.58,-.6],[s*.42,1.92,-.4],[s*.46,1.96,.3],[s,0,0],undefined,GLS);}
 W.quad(trim,[-.52,1.75,2.82],[.52,1.75,2.82],[.42,2.12,2.2],[-.42,2.12,2.2],[0,.6,.8],undefined,GLS);
 // the wing: a constant chord inboard, tapered outboard, a little dihedral; two struts a side
 for(const s of [-1,1]){slab(body,[[s*.2,2.2,1.65],[s*2.6,2.24,1.65],[s*2.6,2.24,.15],[s*.2,2.2,.15]],.12,WHITE);slab(body,[[s*2.6,2.24,1.65],[s*5.5,2.34,1.5],[s*5.5,2.34,.55],[s*2.6,2.24,.15]],.1,WHITE);
  W.obox(tail,s*5.42,2.3,1.02,.08,.06,.5,0,WHITE);/* tinted wing tips */
  for(const z of [.95,.55]){const a=[s*.55,.95,z],b=[s*2.65,2.15,z+.1];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],len=Math.hypot(b[0]-a[0],b[1]-a[1]);const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
   const c=Math.cos(ang),sn=Math.sin(ang),hw=len/2,t=.035;W.quad(trim,[m[0]-c*hw-sn*t,m[1]-sn*hw+c*t,m[2]],[m[0]+c*hw-sn*t,m[1]+sn*hw+c*t,m[2]],[m[0]+c*hw+sn*t,m[1]+sn*hw-c*t,m[2]],[m[0]-c*hw+sn*t,m[1]-sn*hw-c*t,m[2]],[0,0,1],undefined,GR);}}
 for(const s of [-1,1])slab(body,[[s*.1,1.62,-3.25],[s*1.75,1.66,-3.4],[s*1.75,1.66,-4.05],[s*.1,1.62,-4.12]],.06,WHITE);
 fin(tail,0,[[1.7,-2.9],[2.75,-3.75],[2.75,-4.2],[1.7,-4.15]],.08,WHITE);
 // gear: spring legs to the wheel pants, the nose leg
 for(const s of [-1,1]){W.obox(trim,s*.85,.62,.3,.38,.04,.06,s*0,GR);W.obox(tail,s*1.2,.3,.3,.12,.18,.36,0,WHITE);wheel(trim,s*1.2,.28,.3,.28,.14,TYRE);}
 W.obox(trim,0,.62,2.95,.05,.36,.05,0,MET);W.obox(tail,0,.24,2.95,.1,.14,.28,0,WHITE);wheel(trim,0,.23,2.95,.23,.12,TYRE);
 // the prop (spins round the nose: drawn with its own matrix)
 W.obox(fan,0,0,0,.05,.95,.02,0,[40,40,44,255]);W.obox(fan,0,.9,0,.051,.06,.021,0,[230,200,40,255]);W.obox(fan,0,-.9,0,.051,.06,.021,0,[230,200,40,255]);
 return {body:W.bake(R,body),tail:W.bake(R,tail),belly:W.bake(R,belly),trim:W.bake(R,trim),fan:W.bake(R,fan),S:{prop:[0,1.18,4.18],L:8.3,span:11,tips:[5.5,2.3,1.0],tail:[0,2.75,-4.15],beacon:[0,2.78,-4.0]}};}
const SPECS={jet:{L:39.5,R:1.88,cy:3.25,nose:6.5,tail:9.5,span:35.8,wingZ:3.6,rootC:7.4,tipC:1.6,sweep:25*Math.PI/180,dih:1.7,winglet:2.3,eng:[[4.9,1.6,6.3,.98,4.8],[-4.9,1.6,6.3,.98,4.8]],
  finH:9.2,finTipZ:2.4,finTipC:2.3,stab:14.4,stabC:4.4,windows:true,winP:.53,noseG:5.2,mainX:2.86,mainZ:-.9,wr:.55,bogie:false},
 cargo:{L:54.9,R:2.5,cy:4.25,nose:8.4,tail:13,span:47.6,wingZ:5.2,rootC:10.2,tipC:2.4,sweep:31*Math.PI/180,dih:2.6,winglet:0,eng:[[7.6,2.15,8.6,1.4,6.2],[-7.6,2.15,8.6,1.4,6.2]],
  finH:11.6,finTipZ:3.2,finTipC:3.3,stab:18.6,stabC:5.8,windows:false,winP:.6,noseG:7.4,mainX:4.6,mainZ:-1.6,wr:.6,bogie:true},
 bizjet:{L:30.4,R:1.3,cy:2.05,nose:4.6,tail:8.2,span:30.4,wingZ:1.6,rootC:5.6,tipC:1.4,sweep:33*Math.PI/180,dih:1.3,winglet:1.4,eng:[[2.25,2.55,-6.2,.74,4.0],[-2.25,2.55,-6.2,.74,4.0]],tailEng:true,
  finH:5.6,finTipZ:1.4,finTipC:2.2,tTail:true,stab:10.6,stabC:2.6,windows:true,winP:1.05,noseG:3.6,mainX:2.0,mainZ:-.7,wr:.42,bogie:false}};
function buildPlaneMeshes(R){const out={cessna:cessnaMesh(R)};for(const k of ['jet','cargo','bizjet']){out[k]=jetMesh(R,SPECS[k]);const S=SPECS[k];out[k].S={...S,tips:[S.span/2,S.cy-S.R*.55+S.dih,S.wingZ-(S.span/2-S.R*.7)*Math.tan(S.sweep)-S.tipC/2],tail:[0,S.cy+S.finH,-S.L/2+S.finTipZ-S.finTipC],beacon:[0,S.cy+S.R+.05,0]};}return out;}
// ---------------------------------------------------------------- drawing (a plane you fly or a parked one: a car; traffic: a matrix)
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;}
function at(M,x,y,z){return [M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]];}
function drawPlane(env,PM,kind,M,o){const {R,unitBox,boxM,glow}=env,m=PM[kind];if(!m)return;const L=AP.AIRLINES[o.livery]||AP.AIRLINES.biz,tn=c=>[c[0]/255,c[1]/255,c[2]/255,1],burnt=o.burnt;
 const bt=burnt?[.1,.09,.08,1]:tn(L.body),tt=burnt?[.1,.09,.08,1]:tn(L.tail),lt=burnt?[.1,.09,.08,1]:tn(L.belly),g=burnt?0:.75;
 if(m.body)R.draw(m.body,M,{tint:bt,gloss:g});if(m.tail)R.draw(m.tail,M,{tint:tt,gloss:g});if(m.belly)R.draw(m.belly,M,{tint:lt,gloss:g*.8});if(m.trim)R.draw(m.trim,M,{tint:burnt?[.3,.3,.3,1]:[1,1,1,1],gloss:.3});
 if(m.fan){if(kind==='cessna'){const p=m.S.prop,a=o.spin||0,c=Math.cos(a),s=Math.sin(a),T=new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,p[0],p[1],p[2],1]);R.draw(m.fan,mul(M,T),{tint:[1,1,1,1]});
  if((o.spin||0)&&(o.rpm||0)>.3)R.draw(unitBox,mul(M,boxM(p[0],p[1],p[2]+.02,0,.95,.95,.005)),{tint:[.6,.6,.62,.25],unlit:.5});}else R.draw(m.fan,M,{tint:[1,1,1,1]});}
 if(burnt)return;
 // lights: red on the left (+x) tip, green on the right, white on the tail, the red beacon, white strobes, landing lights
 const S=m.S,t=o.t||0,tp=S.tips,nt=o.night||0;const L1=(x,y,z,col,s)=>{R.draw(unitBox,mul(M,boxM(x,y,z,0,s,s,s)),{tint:col,unlit:1});};
 L1(tp[0],tp[1],tp[2],[1.6,.1,.08,1],.12);L1(-tp[0],tp[1],tp[2],[.1,1.5,.3,1],.12);L1(S.tail[0],S.tail[1],S.tail[2],[1.5,1.5,1.4,1],.1);
 if(glow&&nt>.05){glow(M,tp[0],tp[1],tp[2],.9*nt,[1,.15,.1]);glow(M,-tp[0],tp[1],tp[2],.9*nt,[.15,1,.3]);}
 if(o.lightsOn!==false){const bc=(t*1.3)%1<.12;if(bc){L1(S.beacon[0],S.beacon[1],S.beacon[2],[1.8,.12,.08,1],.18);if(glow)glow(M,S.beacon[0],S.beacon[1]+.2,S.beacon[2],1.2*(nt*.7+.3),[1,.1,.06]);}
  const st=(t*.85)%1;if(st<.05||(st>.12&&st<.17)){L1(tp[0],tp[1],tp[2]-.2,[2,2,2,1],.16);L1(-tp[0],tp[1],tp[2]-.2,[2,2,2,1],.16);if(glow){glow(M,tp[0],tp[1],tp[2],1.6,[1,1,1]);glow(M,-tp[0],tp[1],tp[2],1.6,[1,1,1]);}}}
 if(o.landing&&nt>.05&&glow){const z=kind==='cessna'?1.2:S.wingZ+.2,x=kind==='cessna'?2.4:S.R*1.6,y=kind==='cessna'?2.15:S.cy-S.R*.5;glow(M,x,y,z+.5,2.2*nt,[1,.95,.85]);glow(M,-x,y,z+.5,2.2*nt,[1,.95,.85]);}}
// ---------------------------------------------------------------- flying
function planeStep(c,dt,inp){const M=c.M,P=PERF[M.plane];if(!P)return;
 if(c.as==null){c.as=Math.hypot(c.vx||0,c.vz||0);c.gam=0;c.pa=0;c.throttle=c.throttle||0;c.rev=0;}
 const alive=!c.dead&&c.health>0;
 if(alive){if(inp.thr>0)c.throttle=Math.min(1,c.throttle+dt*.55);else if(inp.thr<0)c.throttle=Math.max(0,c.throttle-dt*.75);}else c.throttle=Math.max(0,c.throttle-dt*.8);
 const steer=alive?(inp.steer||0):0,pitch=alive?(inp.pitch||0):0,brake=!!inp.hb||(inp.thr<0&&c.throttle<=.01);
 c.rpm=(c.rpm||0)+((alive?.25+c.throttle*.75:0)-(c.rpm||0))*Math.min(1,dt*1.5);c.spin=(c.spin||0)+dt*(c.rpm||0)*55;
 if(!c.air){
  const rwy=AP.runwayAt(c.x,c.z),paved=!!rwy||!!AP.airportAt(c.x,c.z);let a=P.thrust*c.throttle-P.thrust/(P.vmax*P.vmax)*c.as*c.as-(c.as>.05?(paved?.25:1.1):0);if(brake)a-=P.brake;
  c.as=Math.max(0,c.as+a*dt);
  // a pushback: brake held at a standstill rolls you slowly backwards (out of a gate, away from a wall)
  if(inp.thr<0&&c.throttle<=.01&&c.as<.3)c.rev=Math.min(2.2,(c.rev||0)+dt*1.5);else c.rev=Math.max(0,(c.rev||0)-dt*3);
  const sp=c.as-c.rev,lock=P.tlock/(1+Math.abs(sp)/10);const w=sp*Math.tan(-steer*lock)/P.wb;c.w=w;c.yaw+=w*dt;
  if(c.as>P.vr*.82&&pitch>0)c.pa=Math.min(P.maxP*.7,c.pa+pitch*P.pr*dt);else c.pa=Math.max(0,c.pa-dt*.35);
  c.gam=0;c.roll+=(0-c.roll)*Math.min(1,dt*5);
  c.vx=Math.sin(c.yaw)*sp;c.vz=Math.cos(c.yaw)*sp;c.x+=c.vx*dt;c.z+=c.vz*dt;c.y=ground(c.x,c.z);c.vy=0;
  if(c.as>=P.vr&&c.pa>.05){c.air=true;c.gam=Math.min(c.pa*.6,.12);c.y+=.05;c.tookOff=true;}}
 else{
  const Lr=(c.as/P.vs)**2*Math.max(.05,Math.cos(c.roll));
  const eff=Math.max(.25,Math.min(1.25,c.as/P.vr));c.pa+=pitch*P.pr*eff*dt;
  if(Lr<1)c.pa-=(1-Lr)*1.5*dt;/* the nose drops in a stall */
  c.pa=Math.max(P.minP,Math.min(P.maxP,c.pa));
  const target=c.pa-Math.max(0,1-Lr)*1.4-(1-Math.cos(c.roll))*.3;c.gam+=(target-c.gam)*Math.min(1,dt*1.9*Math.min(1,c.as/P.vs));c.gam=Math.max(-1.35,Math.min(.85,c.gam));
  const drag=P.thrust/(P.vmax*P.vmax)*c.as*c.as*(inp.hb?2.6:1)+P.thrust*.4*Math.max(0,c.pa-c.gam)+G9*.024*Math.pow(P.vs/Math.max(c.as,P.vs*.6),2);/* parasite + angle + induced drag (slow flight sinks: a Cessna glides about 9:1) */
  c.as=Math.max(0,c.as+(P.thrust*c.throttle-drag-G9*Math.sin(c.gam))*dt);
  const rT=steer*P.bank;c.roll+=(rT-c.roll)*Math.min(1,dt*P.rr);const w=-G9*Math.tan(c.roll)/Math.max(18,c.as);c.w=w;c.yaw+=w*dt;
  const ch=Math.cos(c.gam);c.vx=Math.sin(c.yaw)*c.as*ch;c.vz=Math.cos(c.yaw)*c.as*ch;c.vy=c.as*Math.sin(c.gam);c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;
  if(c.y>CEIL){c.y=CEIL;c.gam=Math.min(c.gam,0);}
  // the edge of the world: a firm turn back toward the middle
  const Wd=C.WORLD,m=400;if(c.x<Wd.x0-m||c.x>Wd.x1+m||c.z<Wd.z0-m||c.z>Wd.z1+m){const want=Math.atan2((Wd.x0+Wd.x1)/2-c.x,(Wd.z0+Wd.z1)/2-c.z);let d=want-c.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;c.yaw+=Math.sign(d)*Math.min(Math.abs(d),dt*.6);c.edgeWarn=1.5;}
  const gh=ground(c.x,c.z);c.agl=c.y-gh;
  if(c.y<=gh){const vy=c.vy;c.y=gh;c.air=false;c.landed=0;c.touch={vy:-vy,roll:Math.abs(c.roll),pa:c.pa,t:0};
   if(-vy>P.crashV||Math.abs(c.roll)>.5||c.pa<-.2){c.crashed=true;c.health=0;c.as*=.25;}
   else if(-vy>P.hardV){c.health-=M.hp*.45*(-vy-P.hardV)/(P.crashV-P.hardV);c.touch.q='hard';}else c.touch.q=-vy<1.2?'butter':'good';
   c.gam=0;c.roll=0;c.pa=Math.max(0,c.pa);}}
 if(!c.air)c.agl=0;
 c.pitch=-c.pa;c.vf=c.as;c.vs=0;c.skid=0;c.steer=-steer*.4;c.brakeLit=brake;c.stall=c.air&&(c.as/P.vs)**2*Math.cos(c.roll)<1.04;}
// buildings, hills, other planes: in the air anything solid under its top is a crash; on the wheels a plane is a big car
function planeCollide(c,city){const r=c.M.plane==='cessna'?4:c.M.plane==='bizjet'?9:14;let hard=0;
 if(c.air){if(c.y-ground(c.x,c.z)>160)return 0;for(const b of city.index.near(c.x,c.z,r)){if(b.kind==='edge'||b.kind==='river'||b.kind==='int'||b.kind==='fence'||b.kind==='post')continue;
   const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,top=b.top+(C.zoneOf(cx,cz)==='c'?ground(cx,cz):0);if(c.y>top)continue;
   const dx=Math.max(b.x0-c.x,0,c.x-b.x1),dz=Math.max(b.z0-c.z,0,c.z-b.z1);if(Math.hypot(dx,dz)<r*.6){c.crashed=true;c.health=0;hard=20;break;}}return hard;}
 const near=city.index.near(c.x,c.z,r);for(const b of near){if(b.kind==='river'||b.kind==='int'&&false)continue;if(b.top<.4)continue;const h=K.vsBox(c,b);if(h)hard=Math.max(hard,K.resolveStatic(c,h));}
 if(hard>2)c.as*=.5;return hard;}
// ---------------------------------------------------------------- air traffic
// a path point: [x, y (above the ground there unless abs), z, speed, ground?, hold s]
function makeAir(env){const {player,PM}=env;const flights=[];const T={};
 const flowOf=ap=>({cvg:{land:['18C/36C','18L/36R'],dep:['18R/36L','18C/36C'],dir:1},luk:{land:['3R/21L'],dep:['3R/21L'],dir:-1},ind:{land:['5L/23R','5R/23L'],dep:['5R/23L','5L/23R'],dir:-1},gyy:{land:['12/30'],dep:['12/30'],dir:-1}})[ap.id];
 const rwyOf=(ap,id)=>ap.runways.find(r=>r.id===id)||ap.runways[0];
 // the runway as seen landing in direction dir: threshold t0, far end t1, unit u
 const ends=(r,dir)=>{const a=dir>0?r.a:r.b,b=dir>0?r.b:r.a,L=r.len,u=[(b[0]-a[0])/L,(b[1]-a[1])/L];return {a,b,u,L};};
 const pt=(x,z,yAgl,v,gnd,hold)=>({x,z,y:ground(x,z)+(gnd?0:yAgl),v,gnd:!!gnd,hold:hold||0});
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 function arrival(ap,kind,r,dir){const E=ends(r,dir),P=PERF[kind],td=Math.min(90,E.L*.14),D=kind==='cessna'?900:2600,gs=Math.tan(3*Math.PI/180),pts=[];
  for(const d of [D,D*.6,D*.3,600,250,90])pts.push(pt(E.a[0]-E.u[0]*d,E.a[1]-E.u[1]*d,(d+td)*gs,P.app*(d>900?1.08:1),false));
  pts.push(pt(E.a[0]+E.u[0]*td*.4,E.a[1]+E.u[1]*td*.4,1.5,P.app*.93,false));pts.push(pt(E.a[0]+E.u[0]*td,E.a[1]+E.u[1]*td,0,P.app*.9,true));
  const stop=Math.min(E.L-30,td+P.app*P.app/(2*2.6));pts.push(pt(E.a[0]+E.u[0]*stop,E.a[1]+E.u[1]*stop,0,12,true));
  const s2=Math.min(E.L-12,stop+60),side=sideToApron(ap,E);pts.push(pt(E.a[0]+E.u[0]*s2,E.a[1]+E.u[1]*s2,0,8,true));
  pts.push(pt(E.a[0]+E.u[0]*(s2+18)+side[0]*40,E.a[1]+E.u[1]*(s2+18)+side[1]*40,0,7,true));pts.push(pt(E.a[0]+E.u[0]*(s2+18)+side[0]*140,E.a[1]+E.u[1]*(s2+18)+side[1]*140,0,6,true));
  return {kind,pts,arr:true,ap,r,dir};}
 function departure(ap,kind,r,dir){const E=ends(r,dir),P=PERF[kind],roll=P.vr*P.vr/(2*P.thrust*.82),pts=[],side=sideToApron(ap,E);
  pts.push(pt(E.a[0]+side[0]*70,E.a[1]+side[1]*70,0,6,true));pts.push(pt(E.a[0]+side[0]*8+E.u[0]*10,E.a[1]+side[1]*8+E.u[1]*10,0,4,true,0));pts.push(pt(E.a[0]+E.u[0]*20,E.a[1]+E.u[1]*20,0,0.5,true,7));
  pts.push(pt(E.a[0]+E.u[0]*(20+roll),E.a[1]+E.u[1]*(20+roll),0,P.vr,true));
  const turn=(Math.random()<.5?-1:1)*(.4+Math.random()*.6),fwd=E.u;let x=E.a[0]+fwd[0]*(20+roll),z=E.a[1]+fwd[1]*(20+roll),y=0,hdg=Math.atan2(fwd[0],fwd[1]),v=P.vr;
  for(let k=1;k<=12;k++){const step=k<4?250:420;if(k>=4)hdg+=turn/6;x+=Math.sin(hdg)*step;z+=Math.cos(hdg)*step;y+=step*Math.tan((kind==='cessna'?7:9)*Math.PI/180);v=Math.min(P.vr*1.9,v*1.12);pts.push({x,z,y:ground(E.a[0],E.a[1])+y,v,gnd:false,hold:0});}
  return {kind,pts,arr:false,ap,r,dir};}
 // Lunken's Cessnas: the pattern (upwind, crosswind, downwind, base, final) with a touch-and-go, twice round, then away
 function pattern(ap,r,dir){const E=ends(r,dir),P=PERF.cessna,u=E.u,nL=[-u[1],u[0]],gh=ground(E.a[0],E.a[1]),A=170,o=280,pts=[];const at2=(al,of,h,v,g)=>({x:E.a[0]+u[0]*al+nL[0]*of,z:E.a[1]+u[1]*al+nL[1]*of,y:gh+h,v,gnd:!!g,hold:0});
  pts.push(at2(-40,-60,0,5,1),at2(10,-6,0,3,1),at2(20,0,0,.5,1));pts[2].hold=6;
  for(let lap=0;lap<2;lap++){pts.push(at2(140,0,0,P.vr,1),at2(E.L,0,60,P.app*1.1),at2(E.L+220,0,A*.8,P.app*1.15),at2(E.L+300,o*.5,A,P.app*1.2),at2(E.L+200,o,A,P.app*1.2),at2(E.L*.5,o,A,P.app*1.2),at2(-250,o,A*.8,P.app*1.1),at2(-420,o*.55,A*.55,P.app),at2(-480,0,A*.4,P.app),at2(-200,0,(200+40)*.0524,P.app*.95),at2(20,0,2,P.app*.9),at2(60,0,0,P.app*.85,1));}
  pts.push(at2(200,0,0,P.vr,1),at2(E.L,0,60,P.app*1.1));let x=pts[pts.length-1].x,z=pts[pts.length-1].z,y=60,hdg=Math.atan2(u[0],u[1])+.5;for(let k=0;k<8;k++){hdg+=.1;x+=Math.sin(hdg)*300;z+=Math.cos(hdg)*300;y+=40;pts.push({x,z,y:gh+y,v:P.app*1.3,gnd:false,hold:0});}
  return {kind:'cessna',pts,arr:false,ap,r,dir};}
 // which side of a runway the apron is on (toward the airport's buildings)
 function sideToApron(ap,E){const bx=ap.blds.length?ap.blds.reduce((s,b)=>s+(b[0]+b[2])/2,0)/ap.blds.length:(ap.obl||[]).reduce((s,b)=>s+b.x,0)/(ap.obl||[1]).length,bz=ap.blds.length?ap.blds.reduce((s,b)=>s+(b[1]+b[3])/2,0)/ap.blds.length:(ap.obl||[]).reduce((s,b)=>s+b.z,0)/(ap.obl||[1]).length;
  const n=[-E.u[1],E.u[0]],mx=(E.a[0]+E.b[0])/2,mz=(E.a[1]+E.b[1])/2;return (bx-mx)*n[0]+(bz-mz)*n[1]>0?n:[-n[0],-n[1]];}
 function spawn(ap){const F=flowOf(ap),kinds=ap.traffic.kinds,kind=pick(kinds);let f;
  if(ap.id==='luk'&&kind==='cessna')f=pattern(ap,rwyOf(ap,pick(F.land)),F.dir);
  else if((T[ap.id].n++)%2===0)f=arrival(ap,kind,rwyOf(ap,pick(F.land)),F.dir);else f=departure(ap,kind,rwyOf(ap,pick(F.dep)),F.dir);
  const L=ap.id==='cvg'?(kind==='cargo'?pick(['dhl','amazon','amazon','atlas']):pick(['delta','american','united','southwest','allegiant','frontier','breeze'])):ap.id==='ind'?(kind==='cargo'?'fedex':pick(['southwest','american','delta','united','allegiant'])):ap.id==='gyy'?(kind==='cargo'?'ups':'biz'):kind==='bizjet'?pick(['pg','biz']):'cessna';
  f.livery=L;f.i=0;f.s=0;f.x=f.pts[0].x;f.y=f.pts[0].y;f.z=f.pts[0].z;f.yaw=0;f.pa=0;f.roll=0;f.v=f.pts[0].v;f.hold=0;f.t=0;f.spin=0;f.id=Math.random();flights.push(f);}
 const out={flights};
 out.step=function(dt,t){const p=player();if(!p)return;
  for(const ap of AP.LIST){const cx=(ap.box.x0+ap.box.x1)/2,cz=(ap.box.z0+ap.box.z1)/2,d=Math.hypot(p.x-cx,p.z-cz);const S=T[ap.id]||(T[ap.id]={cd:3+Math.random()*8,n:Math.floor(Math.random()*2)});
   if(d>3800){continue;}S.cd-=dt;const mine=flights.filter(f=>f.ap===ap).length;if(S.cd<=0&&mine<(ap.id==='cvg'?4:ap.id==='luk'?2:3)){S.cd=ap.traffic.every*(.7+Math.random()*.6);spawn(ap);}}
  for(let i=flights.length-1;i>=0;i--){const f=flights[i];f.t+=dt;f.spin+=dt*40;
   // a go-around: the runway ahead isn't clear (you're on it)
   if(f.arr&&!f.goAround&&f.i<6&&env.onRunwayNow&&env.onRunwayNow(f.ap,f.r)){f.goAround=true;const a=f.pts[Math.min(f.i+1,f.pts.length-1)];const P=PERF[f.kind],E=ends(f.r,f.dir);f.pts=f.pts.slice(0,f.i+1);let x=f.x,z=f.z,y=Math.max(f.y,ground(x,z)+60);for(let k=1;k<=10;k++){x+=E.u[0]*400;z+=E.u[1]*400;y+=60;f.pts.push({x,z,y,v:P.app*1.3,gnd:false,hold:0});}if(env.say&&Math.hypot(f.x-p.x,f.z-p.z)<900)env.say(`${AP.AIRLINES[f.livery]?.name||'A'} ${f.kind==='cessna'?'Cessna':'flight'} is going around: you're on the runway!`,2.6);}
   if(f.hold>0){f.hold-=dt;continue;}
   const a=f.pts[f.i],b=f.pts[f.i+1];if(!b){flights.splice(i,1);continue;}
   const segL=Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y)||1,k0=f.s/segL,vA=a.v+(b.v-a.v)*k0,v=Math.max(.5,vA);f.s+=v*dt;
   if(f.s>=segL){f.s-=segL;f.i++;if(b.hold>0)f.hold=b.hold;continue;}
   const k=f.s/segL,nx=a.x+(b.x-a.x)*k,nz=a.z+(b.z-a.z)*k,gy=b.gnd&&a.gnd?ground(nx,nz):a.y+(b.y-a.y)*k;
   const dx=nx-f.x,dz=nz-f.z,dy=gy-f.y,hz=Math.hypot(dx,dz);if(hz>.01){let want=Math.atan2(dx,dz),d=want-f.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;if(f.t<.1)f.yaw=want;else f.yaw+=d*Math.min(1,dt*(a.gnd?3:1.6));const rT=Math.max(-.5,Math.min(.5,-d*2.2))*(a.gnd?0:1);f.roll+=(rT-f.roll)*Math.min(1,dt*1.5);}
   const pa=a.gnd&&b.gnd?(f.v>PERF[f.kind].vr*.9&&!f.arr?.15:0):Math.atan2(dy,Math.max(.1,hz))+(f.arr&&f.i>=5?.08:.04);f.pa+=(pa-f.pa)*Math.min(1,dt*2);
   f.x=nx;f.z=nz;f.y=gy;f.v=v;f.gnd=a.gnd&&b.gnd;
   if(Math.hypot(f.x-p.x,f.z-p.z)>5200)flights.splice(i,1);}};
 out.draw=function(eye,t,day){const nt=day?day.lamps:0;for(const f of flights){const d=Math.hypot(f.x-eye[0],f.z-eye[2]);if(d>4200)continue;
  const M=K.carMatrix({x:f.x,y:f.y,z:f.z,yaw:f.yaw,pitch:-f.pa,roll:f.roll});drawPlane(env,PM,f.kind,M,{livery:f.livery,t:t+f.id*7,night:nt,spin:f.spin,rpm:.9,landing:!f.gnd||f.v>20});}};
 // a flight near you (the player hits it / it hits the player): [flight, distance]
 out.nearest=(x,y,z)=>{let best=null,bd=1e9;for(const f of flights){const d=Math.hypot(f.x-x,f.y-y,f.z-z);if(d<bd){bd=d;best=f;}}return best?[best,bd]:null;};
 return out;}
Object.assign(exports,{PERF,SPECS,buildPlaneMeshes,drawPlane,planeStep,planeCollide,makeAir});
// hook the plane physics into the car code (like the boats and skis)
K.planeStep=planeStep;K.planeCollide=planeCollide;
