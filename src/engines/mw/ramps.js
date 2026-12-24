"use strict";
// City game: STUNT JUMPS (owner, Dec 24: "...way closer to a real commercial gta game"). Steel kicker ramps, each lined up with
// an axis (yaw 0 / ±π/2 / π) so its back is a plain box. (x, z) = the foot of the ramp, it rises along the way it faces
// (fwd = [sin yaw, cos yaw]) to h at len; the curve h*(u/len)^1.5 throws the car up at the lip (cars.js stepCar: the ground
// falls away faster than gravity = airborne). land = [x, z, r]: come down inside it, still on four wheels = UNIQUE STUNT
// BONUS (store.stunts keeps the ones done). Placed in big lots and plazas (checked: a clear run-up, a gap, a clear landing).
const RAMPS=[
 {id:0,name:'Fountain Leap',where:'Union Terminal',x:-330,z:-515,yaw:Math.PI,len:11,h:2.3,w:5,land:[-330,-605,18]},
 {id:1,name:'Parking Lot Leap',where:'Kings Island',x:20,z:-1730,yaw:Math.PI/2,len:10,h:2.1,w:5,land:[112,-1730,18]},
 {id:2,name:'The Crossing Hop',where:'Keystone at the Crossing',x:-560,z:-6350,yaw:Math.PI/2,len:11,h:2.4,w:5,land:[-465,-6350,20]},
 {id:3,name:'South Loop Hop',where:'South Loop',x:-4088,z:-12250,yaw:Math.PI,len:11,h:2.4,w:5,land:[-4088,-12345,20]},
 {id:4,name:'Broadway Bounce',where:'Gary',x:-2685,z:-10700,yaw:Math.PI/2,len:9,h:2,w:5,land:[-2588,-10700,18]},
 {id:5,name:'Mall Lot Launch',where:'Keystone at the Crossing',x:-200,z:-6305,yaw:Math.PI,len:10,h:2.2,w:5,land:[-200,-6395,18]}];
for(const r of RAMPS){r.fx=Math.round(Math.sin(r.yaw));r.fz=Math.round(Math.cos(r.yaw));r.rx=r.fz;r.rz=-r.fx;
 const ex=r.x+r.fx*r.len,ez=r.z+r.fz*r.len,hw=r.w/2;r.box={x0:Math.min(r.x,ex)-hw-.1,x1:Math.max(r.x,ex)+hw+.1,z0:Math.min(r.z,ez)-hw-.1,z1:Math.max(r.z,ez)+hw+.1};}
const BB={x0:Math.min(...RAMPS.map(r=>r.box.x0)),x1:Math.max(...RAMPS.map(r=>r.box.x1)),z0:Math.min(...RAMPS.map(r=>r.box.z0)),z1:Math.max(...RAMPS.map(r=>r.box.z1))};
function rampAt(x,z){if(x<BB.x0||x>BB.x1||z<BB.z0||z>BB.z1)return 0;let h=0;
 for(const r of RAMPS){const b=r.box;if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue;const dx=x-r.x,dz=z-r.z,u=dx*r.fx+dz*r.fz,v=dx*r.rx+dz*r.rz;
  if(u>=0&&u<=r.len&&Math.abs(v)<=r.w/2)h=Math.max(h,r.h*Math.pow(u/r.len,1.5));}return h;}
const rampOf=(x,z)=>RAMPS.find(r=>{const b=r.box;return x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1;})||null;
// the back of each ramp (a wall you can't drive up) as a solid box just past the lip, lower than the lip
function solids(){return RAMPS.map(r=>{const ex=r.x+r.fx*r.len,ez=r.z+r.fz*r.len,hw=r.w/2,t=.25;
 return {x0:Math.min(ex,ex+r.fx*t)-(r.fx?0:hw),x1:Math.max(ex,ex+r.fx*t)+(r.fx?0:hw),z0:Math.min(ez,ez+r.fz*t)-(r.fz?0:hw),z1:Math.max(ez,ez+r.fz*t)+(r.fz?0:hw),top:r.h-.35,kind:'ramp',fx:r.fx,fz:r.fz};});}
// the look: a yellow steel deck with black chevrons, side plates, a frame under the lip, the jump's name on a sign
function dress(x,zoneOf,zone){const {bk,Gp,quad,boxP,sign}=x,col=[240,190,30,255],dk=[60,60,64,255];
 for(const r of RAMPS){if(zoneOf(r.x,r.z)!==zone)continue;const N=10,hw=r.w/2,P=(u,s,y)=>[r.x+r.fx*u+r.rx*s,y,r.z+r.fz*u+r.rz*s];
  for(let i=0;i<N;i++){const u0=r.len*i/N,u1=r.len*(i+1)/N,y0=r.h*Math.pow(u0/r.len,1.5)+.02,y1=r.h*Math.pow(u1/r.len,1.5)+.02;
   quad(Gp,P(u0,-hw,y0),P(u1,-hw,y1),P(u1,hw,y1),P(u0,hw,y0),[0,1,0],undefined,i%2?col:[30,30,32,255]);
   for(const s of [-1,1])quad(Gp,P(u0,s*hw,0),P(u1,s*hw,0),P(u1,s*hw,y1),P(u0,s*hw,y0),[r.rx*s,0,r.rz*s],undefined,dk);}
  quad(Gp,P(r.len,-hw,0),P(r.len,hw,0),P(r.len,hw,r.h+.02),P(r.len,-hw,r.h+.02),[r.fx,0,r.fz],undefined,dk);
  for(const s of [-1,1])for(const u of [r.len*.55,r.len*.8,r.len]){const [px,,pz]=P(u,s*(hw-.15),0);boxP(Gp,px-.08,0,pz-.08,px+.08,r.h*Math.pow(u/r.len,1.5),pz+.08,[120,120,126,255]);}
  if(sign){const [sx,,sz]=P(-3,hw+1.2,0);boxP(Gp,sx-.05,0,sz-.05,sx+.05,2.4,sz+.05,[90,90,96,255]);sign(x.Gs,'ramp:'+r.id,[sx-r.fx*.06,2.5,sz-r.fz*.06],0,0,2.6,.7,[-r.fx,0,-r.fz]);}}}
const LABELS=RAMPS.map(r=>['ramp:'+r.id,'STUNT JUMP','#1a1a1a','#ffd23a']);
Object.assign(exports,{RAMPS,rampAt,rampOf,solids,dress,LABELS});
