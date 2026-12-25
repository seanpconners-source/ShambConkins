// Sitabout Mini Golf: the trick pieces (R99, owner Dec 25: "loops, jumps, trick holes"). Pure like physics.js, which calls these:
//  loops   [{x,y,dir:1|-1,r,w}]       a loop-the-loop standing across the lane (it goes left <-> right, so it is seen as a full ring). A ball
//                                    that rolls in at x going dir climbs it by its own speed: too slow = it rolls back down, a bit too slow
//                                    = it falls off the top, fast enough = round and out the other side
//  tubes   [{pts:[[x,y,z]..],r,v,open}] a glass pipe through the air: in at the first point, out at the last
//  cannons [{x,y,r,to:[x,y],T,wait}]  roll in, wait, and it is shot through the air to `to`
//  fans    [{pts,v:[ax,ay],period,duty,ph,look}]  wind over a patch (steam, a hoverboard's wake)
//  rings   [{x,y,z,r}]               fly (or loop) through one = a trick shot
//  boost   {when:{period,duty,ph}}   a pad that is only live part of the time (lightning)
//  movers  axe {x,y,len,period,ph,look} a pendulum sweeping across the lane at y; trex {x,y,r,period,duty,ph,side} a head that comes down and bites
const TAU=Math.PI*2;
const onNow=(w,T)=>{if(!w)return true;const f=((T/(w.period||3)+(w.ph||0))%1+1)%1;return f<(w.duty??.5);};
// how far into its live part a timed thing is: {on, f 0..1 of the period, k 0..1 of the live part}
const phase=(w,T)=>{const f=((T/(w.period||3)+(w.ph||0))%1+1)%1,d=w.duty??.5;return {on:f<d,f,k:f<d?f/d:0,warn:f>1-.14?(f-.86)/.14:0};};
function tubePath(t){// a smooth path (Catmull-Rom) as points with the length so far
 if(t._p)return t._p;const p=t.pts,out=[];let L=0,last=null;const at=i=>p[Math.max(0,Math.min(p.length-1,i))];
 for(let i=0;i<p.length-1;i++)for(let k=0;k<12;k++){const u=k/12,a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),q=[0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(-a[j]+3*b[j]-3*c[j]+d[j])*u*u*u));if(last)L+=Math.hypot(q[0]-last[0],q[1]-last[1],q[2]-last[2]);out.push([...q,L]);last=q;}
 const e=p[p.length-1];L+=Math.hypot(e[0]-last[0],e[1]-last[1],e[2]-last[2]);out.push([...e,L]);t._p={pts:out,L};return t._p;}
function tubeAt(t,s){const {pts,L}=tubePath(t);if(s<=0)return pts[0];if(s>=L)return pts[pts.length-1];let a=0,b=pts.length-1;while(b-a>1){const m=(a+b)>>1;if(pts[m][3]<=s)a=m;else b=m;}const A=pts[a],B=pts[b],k=(s-A[3])/((B[3]-A[3])||1);return [0,1,2].map(j=>A[j]+(B[j]-A[j])*k);}
// ---- put them in the compiled hole
function compileTricks(C,hole,bboxOf){const z=(x,y)=>(C.topAt(x,y)||{z:0}).z;
 C.loops=(hole.loops||[]).map(l=>({r:7,w:9,...l,z:z(l.x,l.y)}));
 C.tubes=(hole.tubes||[]).map(t=>{const a=t.pts[0],b=t.pts[t.pts.length-1],c=t.pts[t.pts.length-2],l=Math.hypot(b[0]-c[0],b[1]-c[1])||1;const o={r:2.6,v:60,...t,out:[(b[0]-c[0])/l,(b[1]-c[1])/l],z:z(a[0],a[1])};tubePath(o);return o;});
 C.cannons=(hole.cannons||[]).map(k=>({r:2.9,T:1,wait:.9,...k,z:z(k.x,k.y),zt:z(k.to[0],k.to[1])}));
 C.fans=(hole.fans||[]).map(f=>({...f,box:bboxOf(f.pts)}));
 C.rings=(hole.rings||[]).map((g,i)=>({r:4,z:6,...g,i}));
 C.tricky=!!(C.loops.length||C.tubes.length||C.cannons.length);}
const links=C=>[...C.tubes.map(t=>[t.pts[0][0],t.pts[0][1],t.pts[t.pts.length-1][0]+t.out[0]*3,t.pts[t.pts.length-1][1]+t.out[1]*3]),...C.cannons.map(k=>[k.x,k.y,k.to[0],k.to[1]])];
// a ball on the ground that just moved from px: does it roll into something?
function enter(C,b,px,ev){
 for(const [i,l] of C.loops.entries()){if(Math.abs(b.y-l.y)>l.w/2||Math.abs(b.z-l.z)>1.5||(px-l.x)*l.dir>=0||(b.x-l.x)*l.dir<0||b.vx*l.dir<12)continue;b.ride={k:'loop',i,th:.02,w:b.vx*l.dir/l.r,vy:b.vy*.35,x0:b.x};b.up=0;ev('loopin',{x:l.x,y:l.y,i});return true;}
 if(b.t-(b.lastTun??-9)>.4){for(const [i,t] of C.tubes.entries()){const a=t.pts[0];if(Math.hypot(b.x-a[0],b.y-a[1])<t.r&&Math.abs(b.z-t.z)<1.6){b.ride={k:'tube',i,s:0,v:Math.max(t.v,Math.hypot(b.vx,b.vy)*.95)};ev('tube',{x:a[0],y:a[1],i});return true;}}
  for(const [i,k] of C.cannons.entries())if(Math.hypot(b.x-k.x,b.y-k.y)<k.r&&Math.abs(b.z-k.z)<1.6){b.ride={k:'cannon',i,t:0};b.vx=b.vy=0;ev('cannonin',{x:k.x,y:k.y,i});return true;}}
 return false;}
const free=b=>{b.ride=null;b.up=0;b.lastTun=b.t;};
// one step on the ride (the ball's z is what the game draws; `up` = how high it is on a loop, drawn upright)
function stepRide(C,b,h,ev){const q=b.ride;b.still=0;
 if(q.k==='loop'){const l=C.loops[q.i],g=C.G*.714;q.w-=g/l.r*Math.sin(q.th)*h;q.w*=1-.05*h;q.th+=q.w*h;b.y+=(l.y-b.y)*Math.min(1,h*7);const H=l.r*(1-Math.cos(q.th));b.x=l.x+l.dir*(l.r*Math.sin(q.th));b.up=H;b.z=l.z;b.vx=l.dir*q.w*l.r*Math.cos(q.th);
  if(q.th>=TAU){const v=q.w*l.r;free(b);b.x=l.x+l.dir*.6;b.z=l.z;b.vx=l.dir*v;b.vy=q.vy*.4;ev('loop',{x:l.x,y:l.y,i:q.i});return;}
  if(q.th<=0){const v=q.w*l.r;free(b);b.x=l.x-l.dir*.6;b.vx=l.dir*v;b.vy=q.vy;ev('loopback',{x:l.x,y:l.y});return;}
  if(Math.cos(q.th)<0&&q.w*q.w*l.r+g*Math.cos(q.th)<0){const c=Math.cos(q.th),s=Math.sin(q.th),v=q.w*l.r;free(b);b.air=true;b.z=l.z+H*2;b.vx=l.dir*v*c;b.vz=v*s*1.4;b.vy=q.vy;ev('loopfall',{x:l.x,y:l.y});}
  return;}
 if(q.k==='tube'){const t=C.tubes[q.i],P=tubePath(t),z0=tubeAt(t,q.s)[2];q.s+=q.v*h;const p=tubeAt(t,q.s);q.v=Math.max(t.v,Math.sqrt(Math.max(0,q.v*q.v-2*C.G*.5*(p[2]-z0))));const dx=p[0]-b.x,dy=p[1]-b.y;b.x=p[0];b.y=p[1];b.z=p[2];b.vx=dx/h;b.vy=dy/h;
  if(q.s>=P.L){const v=Math.min(q.v*.9,t.max||150);free(b);b.vx=t.out[0]*v;b.vy=t.out[1]*v;b.vz=0;b.air=true;ev('tubeout',{x:b.x,y:b.y});}return;}
 const k=C.cannons[q.i];q.t+=h;b.x=k.x;b.y=k.y;b.z=k.z;if(q.t>=k.wait){free(b);b.air=true;b.z=k.z+2;b.vx=(k.to[0]-k.x)/k.T;b.vy=(k.to[1]-k.y)/k.T;b.vz=C.G*k.T/2+(k.zt-k.z-2)/k.T;ev('cannon',{x:k.x,y:k.y});}}
// wind, and rings flown through
function push(C,b,T,h,inPoly){for(const f of C.fans)if(b.x>=f.box[0]&&b.x<=f.box[2]&&b.y>=f.box[1]&&b.y<=f.box[3]&&(!f.period||onNow(f,T))&&inPoly(f.pts,b.x,b.y)){b.vx+=f.v[0]*h;b.vy+=f.v[1]*h;if(!b.air)b.still=0;}}
function through(C,b,ev){for(const g of C.rings){if(b.ringHit&&b.ringHit.includes(g.i))continue;if(Math.hypot(b.x-g.x,(b.y-g.y)*.6,(b.z+b.up*2-g.z)*.6)<g.r){(b.ringHit=b.ringHit||[]).push(g.i);ev('ring',{x:g.x,y:g.y,z:g.z,i:g.i});}}}
// ---- moving parts
function axeAt(m,T){const a=Math.sin(T/(m.period||2.4)*TAU+(m.ph||0)*TAU);return {f:a,x:m.x+m.len*a,vx:m.len*Math.cos(T/(m.period||2.4)*TAU+(m.ph||0)*TAU)*TAU/(m.period||2.4)};}
function trickParts(m,mi,T,segs,hazards){
 if(m.kind==='axe'){const p=axeAt(m,T),w=m.w||1.6;segs.push({x1:p.x-w,y1:m.y-.8,x2:p.x+w,y2:m.y-.8,t1:99,t2:99,kind:'axe',e:.7,vx:p.vx,vy:0},{x1:p.x-w,y1:m.y+.8,x2:p.x+w,y2:m.y+.8,t1:99,t2:99,kind:'axe',e:.7,vx:p.vx,vy:0},{x1:p.x-w,y1:m.y-.8,x2:p.x-w,y2:m.y+.8,t1:99,t2:99,kind:'axe',e:.7,vx:p.vx,vy:0},{x1:p.x+w,y1:m.y-.8,x2:p.x+w,y2:m.y+.8,t1:99,t2:99,kind:'axe',e:.7,vx:p.vx,vy:0});return true;}
 if(m.kind==='trex'){const q=phase(m,T);if(q.on&&q.k>.12&&q.k<.9)hazards.push({kind:'gator',x:m.x,y:m.y,r:m.r||4,mi});return true;}
 return false;}
Object.assign(exports,{compileTricks,links,enter,stepRide,push,through,trickParts,axeAt,phase,onNow,tubeAt,tubePath});
