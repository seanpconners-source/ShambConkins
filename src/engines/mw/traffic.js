// Open-world city game: traffic. Every street segment has lanes (drive on the right): one each way on a city street
// (LANE m from the middle), two each way on the interstates (the painted fast and slow lanes), two the same way on a
// one-way street. Cars follow their lane, stop at the stop line on red/yellow (each intersection runs the shared signal
// cycle on one of four offsets, so lights roll down a street like a timed downtown grid), keep their distance from the
// car ahead, brake for people and for you, signal and change lanes (into the turning lane, round a slow car on the
// interstate), wait for cars turning through the junction box, and pull over to the curb for a siren. Buses stop at the
// bus stops; ambulances and fire trucks run lights with their sirens on. A driver can be sent somewhere (sendTo): it
// takes the shortest way over the road graph (one-way streets obeyed) and parks at the curb there.
// A car you hit goes loose (real physics) for a few seconds and then either drives on from the nearest lane or is left
// where it stopped. Kept to a ring round the player: spawned out of sight 95-210 m away, removed past 260 m.
const C=require("src/engines/mw/city.js");
const K=require("src/engines/mw/cars.js");
const RT=require("src/engines/mw/route.js");

const CYCLE=24,GRP_OFF=CYCLE/4;// ns green 0-9, ns yellow 9-11.5, all red .5, ew green 12-21, ew yellow 21-23.5, all red .5
function light(dir,t){const k=((t%CYCLE)+CYCLE)%CYCLE;if(dir==='ns')return k<9?'g':k<11.5?'y':'r';return k>=12&&k<21?'g':k>=12&&k<23.5?'y':'r';}
// pedestrians: WALK while the street they walk along has green (not in its last 3 s), flashing DON'T WALK after
function walkSign(dir,t){const k=((t%CYCLE)+CYCLE)%CYCLE;if(dir==='ns')return k<6?'walk':k<9?'flash':'stop';return k>=12&&k<18?'walk':k>=12&&k<21?'flash':'stop';}
const HWY_OFF=[1.75,4.5];// the interstate's lanes (indyWorld paints the median at 0, dashes at 3, the edge at 6)

function segDist(e,x,z){const s=Math.max(0,Math.min(e.len,(x-e.x0)*e.ux+(z-e.z0)*e.uz));return Math.hypot(e.x0+e.ux*s-x,e.z0+e.uz*s-z);}
// lanes: one edge per lane per allowed direction. off = metres right of the street's middle (negative = left of it)
function buildLanes(city){const E=[];const nodes=city.nodes;
 for(const s of city.segs){const dirs=[[s.a,s.b,'ab'],[s.b,s.a,'ba']].filter(d=>!s.oneway||s.oneway===d[2]);
  const offs=s.hwy?HWY_OFF:s.oneway?[-C.LANE,C.LANE]:[C.LANE];
  for(const [from,to] of dirs){const A=nodes[from],B=nodes[to],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,rx=-uz,rz=ux;
   const h=C.ROAD/2+1.2,hs=C.ROAD/2+4.2,sib=[];// leave the box (h) / stop line (hs: behind the crosswalk)
   offs.forEach((off,k)=>{const e={id:E.length,seg:s,from,to,ux,uz,rx,rz,dir:s.dir,off,k,nk:offs.length,sib,
    x0:A.x+rx*off+ux*h,z0:A.z+rz*off+uz*h,x1:B.x+rx*off-ux*h,z1:B.z+rz*off-uz*h,len:L-2*h,stop:L-h-hs,out:[]};E.push(e);sib.push(e.id);});}}
 for(const e of E){for(const f of E){if(f.from!==e.to)continue;if(f.seg===e.seg&&nodes[e.to].links.length>1)continue;e.out.push(f.id);}}
 return E;}
// the path through an intersection: quadratic from e's end to f's start, control where the two lane lines meet
function turnPath(e,f){const ax=e.x1,az=e.z1,bx=f.x0,bz=f.z0;let cx,cz;const den=e.ux*f.uz-e.uz*f.ux;
 if(Math.abs(den)<1e-3){cx=(ax+bx)/2;cz=(az+bz)/2;}else{const t=((bx-ax)*f.uz-(bz-az)*f.ux)/den;cx=ax+e.ux*t;cz=az+e.uz*t;}
 const L=Math.hypot(cx-ax,cz-az)+Math.hypot(bx-cx,bz-cz);return {ax,az,cx,cz,bx,bz,len:Math.max(1,L*.92),turn:Math.abs(den)>.5?(den>0?'l':'r'):'s'};}
function bez(p,t){const u=1-t;return [u*u*p.ax+2*u*t*p.cx+t*t*p.bx,u*u*p.az+2*u*t*p.cz+t*t*p.bz,2*u*(p.cx-p.ax)+2*t*(p.bx-p.cx),2*u*(p.cz-p.az)+2*t*(p.bz-p.cz)];}
const smooth=k=>k<=0?0:k>=1?1:k*k*(3-2*k);

// cruising speeds: the interstates are fast, long suburban roads a bit faster than downtown
const wantOn=e=>e.seg.curve?Math.min(30,Math.sqrt(4.2*e.seg.curve.R))*(e.k===0?1:.92)+Math.random()*2:e.seg.hwy?(e.k===0?29:25)+Math.random()*5:e.seg.len>220?14+Math.random()*3:10+Math.random()*3;
// what spawns in traffic (kind, weight); emergency vehicles and buses are rarer
const MIX=[['sedan',30],['hatch',22],['pickup',13],['van',7],['muscle',5],['taxi',8],['bus',3],['ambulance',.8],['firetruck',.5]];
const MIX_HWY=[['sedan',30],['hatch',18],['pickup',16],['van',8],['muscle',7],['truck',9],['semi',8],['ambulance',.4]];
function pick(mix,r){const tot=mix.reduce((a,m)=>a+m[1],0);let x=r*tot;for(const [k,w] of mix){if((x-=w)<=0)return k;}return mix[0][0];}
const BUS_PAINT=[[230,232,236],[200,30,40],[30,90,170],[240,170,30]];

function makeTraffic(city,rand){const E=buildLanes(city),signal=new Set(city.nodes.filter(n=>n.ctl?n.ctl==='signal':(n.links.length>=3&&!n.hwyThru)).map(n=>n.id));
 const grp=n=>city.nodes[n].grp||0;
 const T={E,cars:[],parked:[],signal,t:0,light,walkSign,density:1,
  lightAt:(nid,dir,t=T.t)=>light(dir,t+GRP_OFF*grp(nid)),
  walkAt:(nid,dir,t=T.t)=>walkSign(dir,t+GRP_OFF*grp(nid)),
  // place parked cars along some curbs (stealable), once
  park(){const out=[];for(const s of city.segs){if(s.bridge||s.hwy||rand()<.6)continue;const A=city.nodes[s.a],B=city.nodes[s.b];const n=Math.floor(s.len/14);
    for(let i=1;i<n;i++){if(rand()<.65)continue;const k=i/n,x=A.x+(B.x-A.x)*k,z=A.z+(B.z-A.z)*k,side=rand()<.5?-1:1,off=C.ROAD/2-.95;
     const px=s.dir==='ns'?x+side*off:x,pz=s.dir==='ew'?z+side*off:z;if(Math.abs(k-.5)>.36)continue;if(s.busStop&&Math.abs(k-s.busStop)<.14)continue;// keep the bus stop clear
     const yaw=s.dir==='ns'?(side>0?Math.PI:0):(side>0?Math.PI/2:-Math.PI/2);
     const c=K.makeCar(K.TRAFFIC[Math.floor(rand()*K.TRAFFIC.length)],px,pz,yaw,K.PAINTS[Math.floor(rand()*K.PAINTS.length)]);c.parked=true;out.push(c);}}
   for(const l of city.lots)if(l.cars)for(let x=l.x0+2.5;x<l.x1-2;x+=3)if(rand()<.45){let px=x+.2,pz=l.z0+3.6,yaw=0;
    if(l.rot){const [cx,cz]=l.rp||[(l.x0+l.x1)/2,(l.z0+l.z1)/2],c=Math.cos(l.rot),sn=Math.sin(l.rot),dx=px-cx,dz=pz-cz;px=cx+dx*c-dz*sn;pz=cz+dx*sn+dz*c;yaw=-l.rot;}// a turned lot
    const c=K.makeCar(K.TRAFFIC[Math.floor(rand()*K.TRAFFIC.length)],px,pz,yaw,K.PAINTS[Math.floor(rand()*K.PAINTS.length)]);c.parked=true;out.push(c);}
   T.parked=out;return out;},
  spawnOn(e,s,kind,paint){const c=K.makeCar(kind,0,0,0,paint);c.ai={e:e.id,s,turn:null,ts:0,v:e.seg.hwy?24:9,want:wantOn(e),wait:0,yk:0};c.driver={face:null};
   if(kind==='ambulance'||kind==='firetruck'){c.emergency=true;c.siren=Math.random()<.6;if(c.siren)c.ai.want=e.seg.hwy?31:17;}
   if(kind==='bus')c.ai.want=Math.min(c.ai.want,11);
   place(c);T.cars.push(c);return c;},
  // a car somewhere on the near lanes, out of sight (95-210 m) unless `close`; null if no lane fits
  spawnNear(px,pz,kind,o={}){const lo=o.lo??95,hi=o.hi??210;const near=E.filter(e=>segDist(e,px,pz)<hi&&(!o.city||!e.seg.hwy)&&(!o.hwy||e.seg.hwy));
   for(let k=0;k<20&&near.length;k++){const e=near[Math.floor(rand()*near.length)],s=Math.max(4,Math.min(e.len-4,rand()*e.len)),x=e.x0+e.ux*s,z=e.z0+e.uz*s,d=Math.hypot(x-px,z-pz);
    if(d<lo||d>hi||T.cars.some(c=>Math.hypot(c.x-x,c.z-z)<12))continue;return T.spawnOn(e,s,kind,o.paint||paintFor(kind));}return null;},
  // keep the ring full round (px,pz); n = how many moving cars (the density setting scales it)
  maintain(px,pz,n,avoid){n=Math.round(n*T.density);for(let i=T.cars.length-1;i>=0;i--){const c=T.cars[i];if(Math.hypot(c.x-px,c.z-pz)>260&&!c.keep){T.cars.splice(i,1);c.gone=true;}}
   const nearE=E.filter(e=>segDist(e,px,pz)<215);if(!nearE.length)return;
   let tries=0;while(T.cars.filter(c=>c.ai&&!c.cop).length<n&&tries++<30){const e=nearE[Math.floor(rand()*nearE.length)],pj=(px-e.x0)*e.ux+(pz-e.z0)*e.uz,s=e.len>500?Math.max(0,Math.min(e.len,pj+(rand()-.5)*420)):rand()*Math.max(1,e.len),x=e.x0+e.ux*s,z=e.z0+e.uz*s,d=Math.hypot(x-px,z-pz);
    if(d<95||d>210||e.seg.bridge&&rand()<.5)continue;if(avoid&&avoid(x,z))continue;if(T.cars.some(c=>Math.hypot(c.x-x,c.z-z)<12))continue;
    let kind=pick(e.seg.hwy?MIX_HWY:MIX,rand());if(kind==='bus'&&(e.seg.hwy||!e.seg.busStop&&rand()<.5))kind='sedan';if(!K.MODELS[kind])kind='sedan';
    T.spawnOn(e,s,kind,paintFor(kind));}},
  step(dt,ctx){T.t+=dt;for(const c of T.cars){if(c.ai)drive(c,dt,ctx);}},
  // send a driver to (x,z): it routes there and parks at the curb (a.arrived); done(car) when it gets there
  sendTo(c,x,z,done){const q=RT.nearestRoad(city,x,z);if(!q||!c.ai)return false;c.ai.goal={seg:q.seg,t:q.t,x:q.x,z:q.z,done};c.ai.plan=null;c.ai.arrived=false;return true;},
  nearestEdge(x,z,yaw){let best=null,bd=1e9;for(const e of E){const s=Math.max(0,Math.min(e.len,(x-e.x0)*e.ux+(z-e.z0)*e.uz)),px=e.x0+e.ux*s,pz=e.z0+e.uz*s,d=Math.hypot(px-x,pz-z);
   const dy=Math.abs(Math.atan2(Math.sin(Math.atan2(e.ux,e.uz)-yaw),Math.cos(Math.atan2(e.ux,e.uz)-yaw)));if(d<4&&dy<.6&&d<bd){bd=d;best={e,s};}}return best;},
  // which lane edge (and how far along) a point is on, any direction: for the law (red lights, wrong way)
  edgeAt(x,z){let best=null,bd=3.2;for(const e of E){const s=(x-e.x0)*e.ux+(z-e.z0)*e.uz;if(s<-6||s>e.len+6)continue;const d=Math.abs((x-e.x0)*e.rx+(z-e.z0)*e.rz);if(d<bd){bd=d;best={e,s,d};}}return best;}};
 function paintFor(kind){if(kind==='taxi')return [242,194,29];if(kind==='bus')return BUS_PAINT[Math.floor(rand()*BUS_PAINT.length)];if(kind==='ambulance')return [240,240,236];if(kind==='firetruck')return [200,24,24];
  if(kind==='semi'||kind==='truck')return K.PAINTS[Math.floor(rand()*K.PAINTS.length)];return K.PAINTS[Math.floor(rand()*K.PAINTS.length)];}
 function place(c){const a=c.ai,e=E[a.e];if(a.turn){const [x,z,tx,tz]=bez(a.turn,Math.min(1,a.ts/a.turn.len));c.x=x;c.z=z;c.yaw=Math.atan2(tx,tz);}
  else{c.x=e.x0+e.ux*a.s;c.z=e.z0+e.uz*a.s;let want=Math.atan2(e.ux,e.uz);
   // changing lanes: slide from the old lane's line to this one's
   if(a.lc){const k=smooth(a.lc.t/a.lc.T),o=(a.lc.off-e.off)*(1-k);c.x+=e.rx*o;c.z+=e.rz*o;want+=Math.sign(e.off-a.lc.off)*.12*Math.sin(Math.PI*k);}
   // pulled over to the curb (or the left curb from a one-way's left lane)
   if(a.yk>0){const side=e.nk>1&&e.k===0&&!e.seg.hwy?-1:1,o=side*a.yk*(e.seg.hwy?2.6:1.7);c.x+=e.rx*o;c.z+=e.rz*o;}
   let d=want-c.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;c.yaw+=d*.35;}
  c.y=C.heightAt(c.x,c.z);}
 // lane in the next segment's group that suits the turn: right turn -> rightmost, left -> leftmost, straight -> the same
 // lane counted from the right
 function laneFor(e,group,turn){const fs=group.map(i=>E[i]).sort((p,q)=>p.off-q.off);if(fs.length===1)return fs[0].id;
  if(turn==='r')return fs[fs.length-1].id;if(turn==='l')return fs[0].id;const fromRight=e.nk-1-e.k;return fs[Math.max(0,fs.length-1-fromRight)].id;}
 // choose where to go at the end of edge e: toward the goal if there is one, else at random (no U-turns)
 function plan(c,e){const a=c.ai,groups=new Map();for(const id of e.out){const f=E[id];if(!groups.has(f.seg.id))groups.set(f.seg.id,[]);groups.get(f.seg.id).push(id);}
  if(!groups.size)return {e:a.e,nx:null,turn:null};let gsel=null;
  if(a.goal&&a.goal.seg!==e.seg){const G=a.goal.seg,path=RT.nodePath(city,e.to,[G.a,G.b],e.seg.id,2500);
   if(path&&path.length>=2){const n1=path[1];for(const [sid,ids] of groups){const s=city.segs[sid];if((s.a===e.to&&s.b===n1)||(s.b===e.to&&s.a===n1)){gsel=ids;break;}}}
   else if(path&&path.length===1){for(const [sid,ids] of groups)if(sid===G.id){gsel=ids;break;}}}
  if(!gsel){const all=[...groups.values()];gsel=all[Math.floor(Math.random()*all.length)];}
  const turn=turnPath(e,E[gsel[0]]).turn,nx=laneFor(e,gsel,turn);return {e:a.e,nx,turn};}
 // is the sibling lane f clear round distance s (behind and ahead)?
 function laneClear(c,f,s,back,ahead){for(const o of T.cars){if(o===c||!o.ai||o.ai.turn)continue;if(o.ai.e!==f.id&&!(o.ai.lc&&o.ai.lcFrom===f.id))continue;const d=o.ai.s-s;if(d>-back&&d<ahead)return false;}return true;}
 function startLane(c,f){const a=c.ai,e=E[a.e];a.lc={off:e.off,t:0,T:1.4+Math.random()*.6};a.lcFrom=e.id;a.e=f.id;a.plan=null;}
 function drive(c,dt,ctx){const a=c.ai,e=E[a.e];
  if(c.dead){c.vx*=.9;c.vz*=.9;return;}
  if(a.lc){a.lc.t+=dt;if(a.lc.t>=a.lc.T){a.lc=null;a.lcFrom=null;}}
  // what's ahead: the nearest car/person/the player in a short box in front
  const [fx,fz]=K.fwd(c),look=6+a.v*1.6;let gap=1e9,ahead=null;c.why='';
  const check=(x,z,r,side0,o)=>{const dx=x-c.x,dz=z-c.z,ah=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);if(ah>0&&ah<look+r&&side<side0&&ah-r<gap){gap=ah-r;c.why='car';ahead=o||null;}};
  const hw=c.M.Wd/2+.05;
  for(const o of T.cars){if(o===c)continue;if(o.ai&&(a.turn&&o.ai.turn||Math.cos(o.yaw-c.yaw)<.35&&(o.ai.turn||o.ai.v>1)))continue;if(c.emergency&&c.siren&&o.ai&&o.ai.yk>.5)continue;check(o.x,o.z,o.M.L/2,hw+o.M.Wd/2,o);}
  for(const o of T.parked)check(o.x,o.z,o.M.L/2,hw+o.M.Wd/2);for(const o of ctx.obstacles)check(o.x,o.z,o.r,hw+o.r);
  let want=a.want;if(a.turn)want=a.turn.turn==='s'?a.want:6.5;
  const lit=c.emergency&&c.siren||c.flee;/* a fleeing suspect (vigilante) runs lights and ignores sirens */
  // a siren behind you or coming at you: slow down and pull over to the curb until it has gone by
  if(!lit&&!a.turn){let y=false;for(const o of T.cars){if(!o.siren||o===c)continue;const dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz);if(d>48)continue;const ah=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx),cs=Math.cos(o.yaw-c.yaw);
    if((ah<0&&cs>.5&&side<6.5)||(ah>0&&cs<-.5&&side<9&&d<30)){y=true;break;}}
   if(ctx.sirens)for(const s of ctx.sirens){const dx=s.x-c.x,dz=s.z-c.z,d=Math.hypot(dx,dz);if(d<40&&dx*fx+dz*fz<0){y=true;break;}}
   if(y)a.yieldT=2.2;}
  if(a.yieldT>0){a.yieldT-=dt;want=Math.min(want,a.yk>.8?0:4);a.yk=Math.min(1,a.yk+dt*.9);}
  // a bus at its stop / a car that got where it was sent: wait at the curb
  if(a.dwell>0){a.dwell-=dt;want=0;a.yk=Math.min(1,a.yk+dt*1.2);if(a.dwell<=0)a.done=true;}
  if(a.arrived){want=0;a.yk=Math.min(1,a.yk+dt*1.2);}
  if(a.yieldT<=0&&!(a.dwell>0)&&!a.arrived&&a.yk>0)a.yk=Math.max(0,a.yk-dt*.7);
  // red light: stop at the line (an ambulance with its siren on slows and goes through)
  if(!a.turn&&signal.has(e.to)){const st=T.lightAt(e.to,e.dir);const toLine=e.stop-a.s;if(st!=='g'&&toLine>-.5&&toLine<look+12){
    if(lit){if(!c.flee&&toLine<14)want=Math.min(want,7);}else if(!(st==='y'&&toLine<a.v*.6)&&toLine+2.5<gap){gap=toLine+2.5;c.why='light';}}}
  // a stop sign (city.js n.stopSegs): come to a full stop at the line, wait a beat, then go when nobody with the right of way
  // is coming (a two-way stop) and the junction is empty; an ambulance with its siren on rolls through
  if(!a.turn&&!lit){const N=city.nodes[e.to];if(N.stopSegs&&N.stopSegs.has(e.seg.id)&&a.stopE!==a.e){const toLine=e.stop-a.s;
    if(toLine>-1.5&&toLine<look+12){if(toLine+2.5<gap){gap=toLine+2.5;c.why='stop';}
     if(a.v<.5&&toLine<4){a.stopT=(a.stopT||0)+dt;if(a.stopT>.9+((c.id||0)%5)*.08){let clear=true;const box=C.ROAD/2+3;
       for(const o of T.cars){if(o===c||!o.ai)continue;if(o.ai.turn&&Math.abs(o.x-N.x)<box&&Math.abs(o.z-N.z)<box){clear=false;break;}
        const oe=E[o.ai.e];if(o.ai.turn||oe.to!==e.to||oe.seg===e.seg)continue;const left=oe.len-o.ai.s;
        if(o.ai.stopE===o.ai.e&&left<10){clear=false;break;}/* cleared before us, about to go */if(!N.stopSegs.has(oe.seg.id)&&o.ai.v>1.5&&left<Math.max(18,o.ai.v*5.5)){clear=false;break;}}
       if(clear){a.stopE=a.e;a.stopT=0;}}}}}}
  // don't drive into the junction while someone crossing our way is in it (left turners also wait for oncoming cars)
  if(!a.turn&&!lit&&e.len-a.s<9&&e.len-a.s>1.5){const N=city.nodes[e.to],box=C.ROAD/2+3,myYaw=Math.atan2(e.ux,e.uz);for(const o of T.cars){if(o===c||!o.ai||!o.ai.turn)continue;if(Math.abs(o.x-N.x)>box||Math.abs(o.z-N.z)>box)continue;
    const d=o.yaw-myYaw,sn=Math.abs(Math.sin(d)),cs=Math.cos(d);const myTurn=a.plan&&a.plan.turn;if(sn>.35||(cs<-.7&&myTurn==='l')){gap=Math.min(gap,Math.max(0,e.len-a.s-6)+2.5);c.why='junction';break;}}}
  if(gap<1e8)want=Math.min(want,Math.max(0,(gap-3)*1.1));
  a.v+=(want>a.v?Math.min(want-a.v,4*dt):Math.max(want-a.v,-11*dt));if(a.v<0)a.v=0;c.brakeLit=want<a.v-.5||a.v<.3;
  c.honk=(gap<4&&a.v<.5&&c.why==='car'&&!(ahead&&ahead.ai))?(c.honk||0)+dt:0;
  // lanes: get into the lane for the turn; on the interstate pass a slow car and drift back right after
  a.lcCD=(a.lcCD||0)-dt;
  if(!a.turn&&!a.lc&&e.nk>1&&a.s>8&&e.len-a.s>22&&a.lcCD<=0&&!(a.yieldT>0)&&!(a.dwell>0)&&!a.arrived){if(!a.plan||a.plan.e!==a.e)a.plan=plan(c,e);
   let to=null;const pt=a.plan.turn,sibs=e.sib.map(i=>E[i]),near=e.len-a.s<160;
   if(pt==='l'&&e.k>0&&(near||!e.seg.hwy))to=sibs[e.k-1];else if(pt==='r'&&e.k<e.nk-1&&(near||!e.seg.hwy))to=sibs[e.k+1];
   else if(e.seg.hwy&&ahead&&ahead.ai&&gap<26&&ahead.ai.v<a.want-3&&e.k>0&&!(near&&pt==='r'))to=sibs[e.k-1];
   else if(e.seg.hwy&&e.k<e.nk-1&&gap>60&&Math.random()<dt*.06&&!(near&&pt==='l'))to=sibs[e.k+1];
   if(to&&laneClear(c,to,a.s,10,16)){startLane(c,to);a.lcCD=7+Math.random()*5;}}
  // turn signal: blinking before a turn or a lane change
  c.blink=a.turn?(a.turn.turn==='s'?null:a.turn.turn):a.lc?(E[a.e].off<a.lc.off?'l':'r'):(a.plan&&e.len-a.s<28&&a.plan.turn!=='s')?a.plan.turn:(a.yk>.05&&!(a.yieldT>0)?'r':null);
  if(a.turn){a.ts+=a.v*dt;if(a.ts>=a.turn.len){a.e=a.next;a.s=0;a.turn=null;a.want=lit?(E[a.e].seg.hwy?31:17):c.kind==='bus'?Math.min(11,wantOn(E[a.e])):wantOn(E[a.e]);a.stopDone=false;}}
  else{if(a.plan==null||a.plan.e!==a.e)a.plan=plan(c,e);
   // bus stop: pull in a little past the middle of the block
   if(c.kind==='bus'&&e.seg.busStop&&!a.stopDone&&e.k===e.nk-1){const at=e.len*e.seg.busStop;if(a.s>at-14&&a.s<at)want=Math.min(want,Math.max(1.5,(at-a.s)*.8));if(a.s>=at-1.5){a.stopDone=true;a.dwell=5+Math.random()*4;}}
   // where it was sent: stop at the curb beside the goal
   if(a.goal&&a.goal.seg===e.seg&&!a.arrived){const gs=(a.goal.x-e.x0)*e.ux+(a.goal.z-e.z0)*e.uz;if(a.s>gs-6||a.s>e.len-4){a.arrived=true;if(a.goal.done)a.goal.done(c);}}
   a.s+=a.v*dt;if(a.s>=e.len){const nx=a.plan.nx;if(nx==null){a.s=e.len;a.v=0;}else{a.next=nx;a.turn=turnPath(e,E[nx]);a.ts=a.s-e.len;a.plan=null;a.lc=null;}}}
  place(c);c.vx=Math.sin(c.yaw)*a.v;c.vz=Math.cos(c.yaw)*a.v;c.vf=a.v;c.spin+=a.v/c.M.wr*dt;c.steer=a.turn?(a.turn.turn==='l'?.35:a.turn.turn==='r'?-.35:0):0;}
 // a car the player hit: loose physics, then back on a lane if it's near one and roughly lined up
 T.loosen=c=>{if(!c.ai)return;c.loose={t:2.6+Math.random()*2,ai:c.ai};c.ai=null;c.blink=null;};
 T.stepLoose=(c,dt)=>{c.loose.t-=dt;K.stepCar(c,dt,{thr:0,steer:0,hb:false});if(c.loose.t<=0){const n=c.dead||!c.driver?null:T.nearestEdge(c.x,c.z,c.yaw);if(n){c.ai={...c.loose.ai,e:n.e.id,s:n.s,turn:null,v:0,want:13+Math.random()*4,lc:null,plan:null,yk:0};}c.loose=null;if(!n){c.parked=true;}}};
 return T;}
Object.assign(exports,{makeTraffic,light,walkSign,CYCLE,GRP_OFF,buildLanes,MIX});
