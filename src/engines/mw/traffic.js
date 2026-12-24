// Open-world city game: traffic. Every street segment has a lane each way (drive on the right, LANE m from the middle);
// cars follow their lane, stop at red/yellow lights (one city-wide signal cycle: north-south green, then east-west),
// keep their distance from the car ahead, brake for people and for you, and pick straight/left/right at each
// intersection (no U-turns unless it's a dead end). A car you hit goes loose (real physics) for a few seconds and then
// either drives on from the nearest lane or is left where it stopped. Kept to a ring round the player: spawned out of
// sight 90-200 m away, removed past 260 m.
const C=require("src/engines/mw/city.js");
const K=require("src/engines/mw/cars.js");

const CYCLE=24;// ns green 0-9, ns yellow 9-11.5, all red .5, ew green 12-21, ew yellow 21-23.5, all red .5
function light(dir,t){const k=((t%CYCLE)+CYCLE)%CYCLE;if(dir==='ns')return k<9?'g':k<11.5?'y':'r';return k>=12&&k<21?'g':k>=12&&k<23.5?'y':'r';}

function segDist(e,x,z){const s=Math.max(0,Math.min(e.len,(x-e.x0)*e.ux+(z-e.z0)*e.uz));return Math.hypot(e.x0+e.ux*s-x,e.z0+e.uz*s-z);}
function buildLanes(city){const E=[];const nodes=city.nodes;
 for(const s of city.segs)for(const [from,to] of [[s.a,s.b],[s.b,s.a]]){const A=nodes[from],B=nodes[to],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,rx=-uz,rz=ux;
  const h=C.ROAD/2+1.2,hs=C.ROAD/2+4.2;// leave the box (h) / stop line (hs: behind the crosswalk)
  E.push({id:E.length,seg:s,from,to,ux,uz,rx,rz,dir:s.dir,x0:A.x+rx*C.LANE+ux*h,z0:A.z+rz*C.LANE+uz*h,x1:B.x+rx*C.LANE-ux*h,z1:B.z+rz*C.LANE-uz*h,len:L-2*h,stop:L-h-hs,out:[]});}
 for(const e of E){for(const f of E){if(f.from!==e.to)continue;if(f.to===e.from&&nodes[e.to].links.length>1)continue;e.out.push(f.id);}}
 return E;}
// the path through an intersection: quadratic from e's end to f's start, control where the two lane lines meet
function turnPath(e,f){const ax=e.x1,az=e.z1,bx=f.x0,bz=f.z0;let cx,cz;const den=e.ux*f.uz-e.uz*f.ux;
 if(Math.abs(den)<1e-3){cx=(ax+bx)/2;cz=(az+bz)/2;}else{const t=((bx-ax)*f.uz-(bz-az)*f.ux)/den;cx=ax+e.ux*t;cz=az+e.uz*t;}
 const L=Math.hypot(cx-ax,cz-az)+Math.hypot(bx-cx,bz-cz);return {ax,az,cx,cz,bx,bz,len:Math.max(1,L*.92),turn:Math.abs(den)>.5?(den>0?'l':'r'):'s'};}
function bez(p,t){const u=1-t;return [u*u*p.ax+2*u*t*p.cx+t*t*p.bx,u*u*p.az+2*u*t*p.cz+t*t*p.bz,2*u*(p.cx-p.ax)+2*t*(p.bx-p.cx),2*u*(p.cz-p.az)+2*t*(p.bz-p.cz)];}

// highway lanes are faster (I-74, I-65: the road to Indianapolis)
const wantOn=e=>e.seg.hwy?26+Math.random()*6:10+Math.random()*3;
function makeTraffic(city,rand){const E=buildLanes(city),signal=new Set(city.nodes.filter(n=>n.links.length>=3&&!n.hwyThru).map(n=>n.id));
 const T={E,cars:[],parked:[],signal,t:0,light,
  // place parked cars along some curbs (stealable), once
  park(){const out=[];for(const s of city.segs){if(s.bridge||s.hwy||rand()<.6)continue;const A=city.nodes[s.a],B=city.nodes[s.b];const n=Math.floor(s.len/14);
    for(let i=1;i<n;i++){if(rand()<.65)continue;const k=i/n,x=A.x+(B.x-A.x)*k,z=A.z+(B.z-A.z)*k,side=rand()<.5?-1:1,off=C.ROAD/2-.95;
     const px=s.dir==='ns'?x+side*off:x,pz=s.dir==='ew'?z+side*off:z;if(Math.abs(k-.5)>.36)continue;
     const yaw=s.dir==='ns'?(side>0?Math.PI:0):(side>0?Math.PI/2:-Math.PI/2);
     const c=K.makeCar(K.TRAFFIC[Math.floor(rand()*K.TRAFFIC.length)],px,pz,yaw,K.PAINTS[Math.floor(rand()*K.PAINTS.length)]);c.parked=true;out.push(c);}}
   for(const l of city.lots)if(l.cars)for(let x=l.x0+2.5;x<l.x1-2;x+=3)if(rand()<.45){let px=x+.2,pz=l.z0+3.6,yaw=0;
    if(l.rot){const [cx,cz]=l.rp||[(l.x0+l.x1)/2,(l.z0+l.z1)/2],c=Math.cos(l.rot),sn=Math.sin(l.rot),dx=px-cx,dz=pz-cz;px=cx+dx*c-dz*sn;pz=cz+dx*sn+dz*c;yaw=-l.rot;}// a turned lot
    const c=K.makeCar(K.TRAFFIC[Math.floor(rand()*K.TRAFFIC.length)],px,pz,yaw,K.PAINTS[Math.floor(rand()*K.PAINTS.length)]);c.parked=true;out.push(c);}
   T.parked=out;return out;},
  spawnOn(e,s,kind,paint){const c=K.makeCar(kind,0,0,0,paint);c.ai={e:e.id,s,turn:null,ts:0,v:e.seg.hwy?24:9,want:wantOn(e),wait:0};c.driver={face:null};place(c);T.cars.push(c);return c;},
  // keep the ring full round (px,pz)
  maintain(px,pz,n,avoid){for(let i=T.cars.length-1;i>=0;i--){const c=T.cars[i];if(Math.hypot(c.x-px,c.z-pz)>260&&!c.keep){T.cars.splice(i,1);c.gone=true;}}
   const nearE=E.filter(e=>segDist(e,px,pz)<215);if(!nearE.length)return;
   let tries=0;while(T.cars.filter(c=>c.ai).length<n&&tries++<30){const e=nearE[Math.floor(rand()*nearE.length)],pj=(px-e.x0)*e.ux+(pz-e.z0)*e.uz,s=e.len>500?Math.max(0,Math.min(e.len,pj+(rand()-.5)*420)):rand()*Math.max(1,e.len),x=e.x0+e.ux*s,z=e.z0+e.uz*s,d=Math.hypot(x-px,z-pz);
    if(d<95||d>210||e.seg.bridge&&rand()<.5)continue;if(avoid&&avoid(x,z))continue;if(T.cars.some(c=>Math.hypot(c.x-x,c.z-z)<12))continue;
    {const kind=K.TRAFFIC[Math.floor(rand()*K.TRAFFIC.length)];T.spawnOn(e,s,kind,kind==='taxi'?[242,194,29]:K.PAINTS[Math.floor(rand()*K.PAINTS.length)]);}}},
  step(dt,ctx){T.t+=dt;for(const c of T.cars){if(c.ai)drive(c,dt,ctx);}},
  nearestEdge(x,z,yaw){let best=null,bd=1e9;for(const e of E){const s=Math.max(0,Math.min(e.len,(x-e.x0)*e.ux+(z-e.z0)*e.uz)),px=e.x0+e.ux*s,pz=e.z0+e.uz*s,d=Math.hypot(px-x,pz-z);
   const dy=Math.abs(Math.atan2(Math.sin(Math.atan2(e.ux,e.uz)-yaw),Math.cos(Math.atan2(e.ux,e.uz)-yaw)));if(d<4&&dy<.6&&d<bd){bd=d;best={e,s};}}return best;}};
 function place(c){const a=c.ai,e=E[a.e];if(a.turn){const [x,z,tx,tz]=bez(a.turn,Math.min(1,a.ts/a.turn.len));c.x=x;c.z=z;c.yaw=Math.atan2(tx,tz);}
  else{c.x=e.x0+e.ux*a.s;c.z=e.z0+e.uz*a.s;const want=Math.atan2(e.ux,e.uz);let d=want-c.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;c.yaw+=d*.35;}
  c.y=C.heightAt(c.x,c.z);}
 function drive(c,dt,ctx){const a=c.ai,e=E[a.e];
  if(c.dead){c.vx*=.9;c.vz*=.9;return;}
  // what's ahead: the nearest car/person/the player in a short box in front
  const [fx,fz]=K.fwd(c),look=6+a.v*1.6;let gap=1e9;c.why='';
  const check=(x,z,r,side0)=>{const dx=x-c.x,dz=z-c.z,ah=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);if(ah>0&&ah<look+r&&side<side0&&ah-r<gap){gap=ah-r;c.why='car';}};
  const hw=c.M.Wd/2+.05;for(const o of T.cars){if(o===c)continue;if(o.ai&&(a.turn&&o.ai.turn||Math.cos(o.yaw-c.yaw)<.35&&(o.ai.turn||o.ai.v>1)))continue;check(o.x,o.z,o.M.L/2,hw+o.M.Wd/2);}for(const o of T.parked)check(o.x,o.z,o.M.L/2,hw+o.M.Wd/2);for(const o of ctx.obstacles)check(o.x,o.z,o.r,hw+o.r);
  let want=a.want;if(a.turn)want=a.turn.turn==='s'?a.want:6.5;
  // red light: stop at the line
  if(!a.turn&&signal.has(e.to)){const st=light(e.dir,T.t);const toLine=e.stop-a.s;if(st!=='g'&&toLine>-.5&&toLine<look+12){if(!(st==='y'&&toLine<a.v*.6)&&toLine+2.5<gap){gap=toLine+2.5;c.why='light';}}}
  // don't drive into the junction while someone crossing our way is in it (left turners also wait for oncoming cars)
  if(!a.turn&&e.len-a.s<9&&e.len-a.s>1.5){const N=city.nodes[e.to],box=C.ROAD/2+3,myYaw=Math.atan2(e.ux,e.uz);for(const o of T.cars){if(o===c||!o.ai||!o.ai.turn)continue;if(Math.abs(o.x-N.x)>box||Math.abs(o.z-N.z)>box)continue;
    const d=o.yaw-myYaw,sn=Math.abs(Math.sin(d)),cs=Math.cos(d);const myTurn=a.plan&&a.plan.turn;if(sn>.35||(cs<-.7&&myTurn==='l')){gap=Math.min(gap,Math.max(0,e.len-a.s-6)+2.5);c.why='junction';break;}}}
  if(gap<1e8)want=Math.min(want,Math.max(0,(gap-3)*1.1));
  a.v+=(want>a.v?Math.min(want-a.v,4*dt):Math.max(want-a.v,-11*dt));if(a.v<0)a.v=0;c.brakeLit=want<a.v-.5||a.v<.3;
  c.honk=(gap<4&&a.v<.5)?(c.honk||0)+dt:0;
  if(a.turn){a.ts+=a.v*dt;if(a.ts>=a.turn.len){a.e=a.next;a.s=0;a.turn=null;a.want=wantOn(E[a.e]);}}
  else{if(a.plan==null||a.plan.e!==a.e){const o=e.out,nx=o.length?o[Math.floor(Math.random()*o.length)]:null;a.plan={e:a.e,nx,turn:nx==null?null:turnPath(e,E[nx]).turn};}
   a.s+=a.v*dt;if(a.s>=e.len){const nx=a.plan.nx;if(nx==null){a.s=e.len;a.v=0;}else{a.next=nx;a.turn=turnPath(e,E[nx]);a.ts=a.s-e.len;a.plan=null;}}}
  place(c);c.vx=Math.sin(c.yaw)*a.v;c.vz=Math.cos(c.yaw)*a.v;c.vf=a.v;c.spin+=a.v/c.M.wr*dt;c.steer=a.turn?(a.turn.turn==='l'?.35:a.turn.turn==='r'?-.35:0):0;}
 // a car the player hit: loose physics, then back on a lane if it's near one and roughly lined up
 T.loosen=c=>{if(!c.ai)return;c.loose={t:2.6+Math.random()*2,ai:c.ai};c.ai=null;};
 T.stepLoose=(c,dt)=>{c.loose.t-=dt;K.stepCar(c,dt,{thr:0,steer:0,hb:false});if(c.loose.t<=0){const n=c.dead||!c.driver?null:T.nearestEdge(c.x,c.z,c.yaw);if(n){c.ai={...c.loose.ai,e:n.e.id,s:n.s,turn:null,v:0,want:13+Math.random()*4};}c.loose=null;if(!n){c.parked=true;}}};
 return T;}
Object.assign(exports,{makeTraffic,light,CYCLE});
