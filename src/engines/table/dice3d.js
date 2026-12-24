// Real dice for the table games (Yahtzee, Liar's Dice): a throw is simulated with rigid-body physics (vendor/cannon.js) in a
// walled tray, recorded frame by frame, and the numbers on each die are then laid out so the face that ends up on top is the
// value the game rolled (the game's own seeded roll decides, the physics only shows it; both phones online may see slightly
// different tumbles but always the same numbers). Drawn on a 2D canvas in perspective: rounded cubes, lit faces, real pips.
// Units: one die = 1 wide; the tray's floor is y = 0; x = right, z = toward the player.
const C=require("src/vendor/cannon.js");

// a small seeded random stream of its own, so a throw never uses up the game's shared one
function stream(seed){let h=2166136261;for(const ch of String(seed)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}h>>>=0;return ()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
// ---- quaternions as [x,y,z,w]
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qrot=(q,v)=>{const [x,y,z,w]=q,[a,b,c]=v,ix=w*a+y*c-z*b,iy=w*b+z*a-x*c,iz=w*c+x*b-y*a,iw=-x*a-y*b-z*c;return [ix*w+iw*-x+iy*-z-iz*-y,iy*w+iw*-y+iz*-x-ix*-z,iz*w+iw*-z+ix*-y-iy*-x];};
const qnorm=q=>{const l=Math.hypot(...q)||1;return q.map(v=>v/l);};
const qaxis=(ax,a)=>{const s=Math.sin(a/2);return [ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(a/2)];};
const qslerp=(a,b,k)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(v=>-v);d=-d;}if(d>.9995)return qnorm(a.map((v,i)=>v+(b[i]-v)*k));const th=Math.acos(d),s=Math.sin(th),p=Math.sin((1-k)*th)/s,q=Math.sin(k*th)/s;return a.map((v,i)=>v*p+b[i]*q);};
// ---- faces: six local axes and a real die's numbers (opposite sides add up to 7)
const AXES=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],STD=[3,4,1,6,2,5];
const axisIndex=v=>{let bi=0,b=-9;AXES.forEach((a,i)=>{const d=a[0]*v[0]+a[1]*v[1]+a[2]*v[2];if(d>b){b=d;bi=i;}});return bi;};
// all 24 ways to turn a die, as label lists for the six local axes
const TURNS=(()=>{const out=[],seen=new Set();for(const a of [0,1,2,3].map(k=>qaxis([1,0,0],k*Math.PI/2)))for(const b of [0,1,2,3].map(k=>qaxis([0,1,0],k*Math.PI/2)))for(const c of [0,1,2,3].map(k=>qaxis([0,0,1],k*Math.PI/2))){const q=qmul(a,qmul(b,c)),l=AXES.map(ax=>STD[axisIndex(qrot(q,ax))]),k=l.join('');if(!seen.has(k)){seen.add(k);out.push(l);}}return out;})();
const labelsFor=(axis,value,pick=0)=>{const fit=TURNS.filter(l=>l[axis]===value);return fit[pick%fit.length];};
const topAxis=q=>{let bi=0,b=-9;AXES.forEach((a,i)=>{const y=qrot(q,a)[1];if(y>b){b=y;bi=i;}});return [bi,b];};
// the same die lying dead flat, turned to `yaw` (radians)
function flat(q,yaw=0){const [ax]=topAxis(q);const up=qrot(q,AXES[ax]),c=[up[2],0,-up[0]],l=Math.hypot(...c);if(l>1e-4)q=qmul(qaxis(c.map(v=>-v/l),Math.asin(Math.min(1,l))),q);
 const side=AXES[(ax+2)%6],s=qrot(q,side),now=Math.atan2(s[0],s[2]);return qnorm(qmul(qaxis([0,1,0],yaw-now),q));}
// a die resting with `value` up (for dice that were never thrown): {q, labels}
const still=(value,yaw=0,pick=0)=>({q:flat([0,0,0,1],yaw),labels:labelsFor(2,value,pick)});

// Throw `values.length` dice into a tray hx by hz (half sizes) from a point, toward the tray's middle. Returns
// {values, labels[i], frames (60 a second) of [x,y,z,qx,qy,qz,qw] per die, hits:[{t,v}] (knocks, for the sound), secs}.
function throwDice({values,seed='x',hx=5,hz=4,from=null,power=1,avoid=[]}){
 for(let attempt=0;;attempt++){const r=simulate(values,stream(seed+'#'+attempt),hx,hz,from,power,avoid);if(r.ok||attempt>=7)return r;}}
function simulate(values,rnd,hx,hz,from,power,avoid){
 const w=new C.World();w.gravity.set(0,-62,0);w.allowSleep=true;w.solver.iterations=12;w.defaultContactMaterial.friction=.28;w.defaultContactMaterial.restitution=.34;
 const floor=new C.Body({mass:0,shape:new C.Plane()});floor.quaternion.setFromEuler(-Math.PI/2,0,0);w.addBody(floor);
 for(const [px,pz,ry] of [[hx,0,-Math.PI/2],[-hx,0,Math.PI/2],[0,hz,Math.PI],[0,-hz,0]]){const b=new C.Body({mass:0,shape:new C.Plane()});b.position.set(px,0,pz);b.quaternion.setFromEuler(0,ry,0);w.addBody(b);}
 for(const a of avoid){const b=new C.Body({mass:0,shape:new C.Box(new C.Vec3(.5,.5,.5))});b.position.set(a.x,.5,a.z);w.addBody(b);}
 const f=from||{x:hx*.7,z:hz*1.0},aim=Math.atan2(-f.x*.9,-f.z*.9),dice=values.map((_,i)=>{const b=new C.Body({mass:1,shape:new C.Box(new C.Vec3(.5,.5,.5)),linearDamping:.12,angularDamping:.12,sleepSpeedLimit:.35,sleepTimeLimit:.12});
  b.position.set(Math.max(-hx+.8,Math.min(hx-.8,f.x+(rnd()-.5)*1.4)),2.2+i*.85+rnd()*.3,Math.max(-hz+.8,Math.min(hz-.8,f.z+(rnd()-.5)*1.4)));
  const a=aim+(rnd()-.5)*.8,v=(7+rnd()*6)*power;b.velocity.set(Math.sin(a)*v,-2-rnd()*4,Math.cos(a)*v);b.angularVelocity.set((rnd()-.5)*34,(rnd()-.5)*24,(rnd()-.5)*34);
  const q=qnorm([rnd()-.5,rnd()-.5,rnd()-.5,rnd()-.5]);b.quaternion.set(q[0],q[1],q[2],q[3]);w.addBody(b);return b;});
 const frames=[],hits=[];let t=0,rest=0,lastHit=-1;for(const b of dice)b.addEventListener('collide',e=>{const v=Math.abs(e.contact.getImpactVelocityAlongNormal());if(v>2.2&&t-lastHit>.022){lastHit=t;hits.push({t,v:Math.min(1,v/16)});}});
 while(t<3.4){w.step(1/120);w.step(1/120);t+=1/60;frames.push(dice.map(b=>[b.position.x,b.position.y,b.position.z,b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w]));
  if(dice.every(b=>b.sleepState===2||b.velocity.length()<.12&&b.angularVelocity.length()<.2)){if(++rest>8)break;}else rest=0;}
 const last=frames[frames.length-1];let ok=true;const labels=last.map((p,i)=>{const [ax,y]=topAxis(p.slice(3));if(y<.985||p[1]>.62)ok=false;return labelsFor(ax,values[i],Math.floor(rnd()*4));});
 return {ok,values:[...values],labels,frames,hits,secs:frames.length/60};}
// pose of die i, `t` seconds into the throw
function poseAt(th,i,t){const f=Math.max(0,Math.min(th.frames.length-1,t*60)),a=Math.floor(f),b=Math.min(th.frames.length-1,a+1),k=f-a,p=th.frames[a][i],q=th.frames[b][i];
 return {x:p[0]+(q[0]-p[0])*k,y:p[1]+(q[1]-p[1])*k,z:p[2]+(q[2]-p[2])*k,q:qslerp(p.slice(3),q.slice(3),k),labels:th.labels[i]};}

// ---- camera: looks at (0,0,0) of the tray from in front and above. pitch = how steeply it looks down (radians).
function camera({cx,cy,unit,pitch=1.02,dist=17}){const s=Math.sin(pitch),c=Math.cos(pitch);
 const cam={cx,cy,unit,pitch,dist,eye:[0,dist*s,dist*c],
  proj(x,y,z){const up=y*c-z*s,dep=dist-(y*s+z*c),k=unit*dist/dep;return [cx+x*k,cy-up*k,k];},
  // a point of the floor under a screen point
  floor(X,Y){let x=0,z=0;for(let i=0;i<8;i++){const k=unit*dist/(dist-z*c);z=(Y-cy)/(k*s);x=(X-cx)/k;}return [x,z];}};
 return cam;}
const PIP={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
const SKIN={ivory:{rgb:[252,244,226],edge:[214,196,160],pip:'#1b1414',one:'#1b1414'},bone:{rgb:[238,220,176],edge:[176,146,96],pip:'#3a2212',one:'#b3201a'},gold:{rgb:[255,214,92],edge:[190,130,24],pip:'#3a2000',one:'#3a2000'},ghost:{rgb:[196,236,226],edge:[92,150,140],pip:'#0d3a34',one:'#b3201a'}};
const L=(()=>{const v=[-.42,.86,.36],l=Math.hypot(...v);return v.map(q=>q/l);})();
const rgb=(c,k)=>`rgb(${c.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')})`;
// the four corners of each face (local), in order round it
const FACES=AXES.map(n=>{const u=n[1]?[1,0,0]:[0,1,0],v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];return {n,u,v};});
function roundPoly(x,pts,r){const n=pts.length;x.beginPath();for(let i=0;i<n;i++){const p=pts[i],a=pts[(i+n-1)%n],b=pts[(i+1)%n],s=[p[0]+(a[0]-p[0])*r,p[1]+(a[1]-p[1])*r],e=[p[0]+(b[0]-p[0])*r,p[1]+(b[1]-p[1])*r];if(i)x.lineTo(s[0],s[1]);else x.moveTo(s[0],s[1]);x.quadraticCurveTo(p[0],p[1],e[0],e[1]);}x.closePath();}
function hull(pts){pts=[...pts].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=[];for(const p of pts){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}const t=h.length+1;for(let i=pts.length-2;i>=0;i--){const p=pts[i];while(h.length>=t&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}h.pop();return h;}
// the soft shadow a die throws on the floor (draw all of them before any die)
function drawShadow(x,cam,d,size=1){const hgt=Math.max(0,d.y-.5*size),[X,Y,k]=cam.proj(d.x+.12+hgt*.3,0,d.z-.02+hgt*.12),r=k*size*(.66+hgt*.1);x.save();x.globalAlpha=(d.alpha??1)*.42/(1+hgt*.55);const g=x.createRadialGradient(X,Y,r*.25,X,Y,r*1.12);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.62,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.translate(X,Y);x.scale(1,Math.sin(cam.pitch)*.92);x.translate(-X,-Y);x.beginPath();x.arc(X,Y,r*1.12,0,7);x.fill();x.restore();}
// d = {x,y,z,q,labels} ; o = {skin, size, glow (a colour ring), dim}
function drawDie(x,cam,d,{skin='ivory',size=1,glow=null,dim=0}={}){const S=SKIN[skin]||SKIN.ivory,h=size/2,corner=(a,b,c)=>{const v=qrot(d.q,[a*h,b*h,c*h]);return cam.proj(d.x+v[0],d.y+v[1],d.z+v[2]);};
 const all=[];for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1])all.push(corner(a,b,c));const H=hull(all),k=cam.proj(d.x,d.y,d.z)[2]*size;
 x.save();x.globalAlpha=d.alpha??1;if(glow){x.save();x.shadowColor=glow;x.shadowBlur=k*.5;x.lineWidth=k*.16;x.strokeStyle=glow;roundPoly(x,H,.2);x.stroke();x.restore();}
 roundPoly(x,H,.2);x.fillStyle=rgb(S.edge,.92-dim*.4);x.fill();
 FACES.forEach((F,i)=>{const n=qrot(d.q,F.n),c=[d.x+n[0]*h,d.y+n[1]*h,d.z+n[2]*h],to=[cam.eye[0]-c[0],cam.eye[1]-c[1],cam.eye[2]-c[2]];if(n[0]*to[0]+n[1]*to[1]+n[2]*to[2]<=0)return;
  const u=qrot(d.q,F.u),v=qrot(d.q,F.v),at=(a,b)=>cam.proj(c[0]+(u[0]*a+v[0]*b)*h,c[1]+(u[1]*a+v[1]*b)*h,c[2]+(u[2]*a+v[2]*b)*h),e=.955,P=[at(-e,-e),at(e,-e),at(e,e),at(-e,e)];
  const lit=(.62+.42*Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2])+.05*n[1])*(1-dim*.5),g=x.createLinearGradient(P[0][0],P[0][1],P[2][0],P[2][1]);g.addColorStop(0,rgb(S.rgb,lit*1.03));g.addColorStop(1,rgb(S.rgb,lit*.93));roundPoly(x,P,.2);x.fillStyle=g;x.fill();
  // pips: true circles on the face, seen through its projection, with a carved lower edge
  const o=at(0,0),pu=at(.01,0),pv=at(0,.01),val=d.labels[i],pr=val===1?.24:.175;x.fillStyle=val===1?S.one:S.pip;
  for(const [a,b] of PIP[val]){const p=at(a*.52,b*.52),q=[(pu[0]-o[0])*100*pr,(pu[1]-o[1])*100*pr,(pv[0]-o[0])*100*pr,(pv[1]-o[1])*100*pr];x.save();x.transform(q[0],q[1],q[2],q[3],p[0],p[1]);x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore();x.save();x.globalAlpha*=.32;x.fillStyle='#fff';x.transform(q[0],q[1],q[2],q[3],p[0]+k*.012,p[1]+k*.018);x.beginPath();x.arc(.25,.25,.5,0,7);x.fill();x.restore();x.fillStyle=val===1?S.one:S.pip;}});
 x.restore();}
// draw a set of dice back to front with their shadows
function drawDice(x,cam,list,opts={}){for(const d of list)if(!d.noShadow)drawShadow(x,cam,d,d.size||opts.size||1);for(const d of [...list].sort((a,b)=>(a.z*Math.cos(cam.pitch)+a.y*Math.sin(cam.pitch))-(b.z*Math.cos(cam.pitch)+b.y*Math.sin(cam.pitch))))drawDie(x,cam,d,{...opts,...(d.look||{}),size:d.size||opts.size||1});}
Object.assign(exports,{throwDice,poseAt,still,flat,topAxis,camera,drawDice,drawDie,drawShadow,qslerp,qmul,qaxis,qrot,stream,labelsFor,SKIN,AXES});
