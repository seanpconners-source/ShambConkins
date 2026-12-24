"use strict";
// City game GPS (Dec 24): the quickest way over the road network from one point to another, the line drawn on the radar
// and the big map to a waypoint. Highways count as faster (speed limit), like a car GPS. Pure functions over city.nodes /
// city.segs (city.js), no DOM.
const HWY_K=.55;// a highway metre "costs" this much of a city metre
// the nearest point on any road segment: {seg, t (0..1 from a to b), x, z, d}
function nearestRoad(city,x,z){let best=null,bd=1e18;
 for(const s of city.segs){const A=city.nodes[s.a],B=city.nodes[s.b],dx=B.x-A.x,dz=B.z-A.z,L2=dx*dx+dz*dz||1;let t=((x-A.x)*dx+(z-A.z)*dz)/L2;t=Math.max(0,Math.min(1,t));
  const px=A.x+dx*t,pz=A.z+dz*t,d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;best={seg:s,t,x:px,z:pz,d:Math.sqrt(d)};}}return best;}
const cost=s=>s.len*(s.hwy?HWY_K:1);
// one-way streets: 'ab' = only from a to b
const canGo=(s,from)=>!s.oneway||(s.oneway==='ab'?from===s.a:from===s.b);
// a small binary heap of [priority, value]
function heap(){const h=[];return {get size(){return h.length;},push(p,v){h.push([p,v]);let i=h.length-1;while(i>0){const q=(i-1)>>1;if(h[q][0]<=h[i][0])break;[h[q],h[i]]=[h[i],h[q]];i=q;}},
 pop(){const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m;}}return top;}};}
// node path for a driver (traffic AI, police, the ambulance): A* from node `from` to any of the goal nodes, one-way
// streets obeyed, `avoid` = a segment id not to take first (no U-turn). Returns [from, ..., goal] node ids or null.
function nodePath(city,from,goals,avoid=-1,maxN=4000){const N=city.nodes,G=new Set(goals),gx=goals.reduce((a,i)=>a+N[i].x,0)/goals.length,gz=goals.reduce((a,i)=>a+N[i].z,0)/goals.length;
 const h=i=>Math.hypot(N[i].x-gx,N[i].z-gz)*HWY_K,g=new Map([[from,0]]),prev=new Map([[from,-1]]),done=new Set(),H=heap();H.push(h(from),from);let n=0;
 while(H.size&&n++<maxN){const [,i]=H.pop();if(done.has(i))continue;done.add(i);if(G.has(i)){const out=[];for(let k=i;k!==-1;k=prev.get(k))out.push(k);return out.reverse();}
  const gi=g.get(i);for(const sid of N[i].links){if(i===from&&sid===avoid&&N[i].links.length>1)continue;const s=city.segs[sid];if(!canGo(s,i))continue;const j=s.a===i?s.b:s.a,gc=gi+cost(s);
   if(g.has(j)&&g.get(j)<=gc)continue;g.set(j,gc);prev.set(j,i);H.push(gc+h(j),j);}}
 return null;}
// A* from road point p to road point q (from nearestRoad). Returns [[x,z],...] (start .. goal) or null
function routeBetween(city,p,q){if(!p||!q)return null;
 if(p.seg===q.seg)return [[p.x,p.z],[q.x,q.z]];
 const N=city.nodes,goalN={[q.seg.a]:cost(q.seg)*q.t,[q.seg.b]:cost(q.seg)*(1-q.t)},h=i=>Math.hypot(N[i].x-q.x,N[i].z-q.z)*HWY_K;
 const g=new Map(),prev=new Map(),open=[];const push=(i,gc,from)=>{if(g.has(i)&&g.get(i)<=gc)return;g.set(i,gc);prev.set(i,from);open.push([gc+h(i),i]);};
 push(p.seg.a,cost(p.seg)*p.t,-1);push(p.seg.b,cost(p.seg)*(1-p.t),-1);
 let best=null,bestC=1e18;const done=new Set();
 while(open.length){let k=0;for(let j=1;j<open.length;j++)if(open[j][0]<open[k][0])k=j;const [f,i]=open.splice(k,1)[0];if(done.has(i))continue;done.add(i);
  if(f>=bestC)break;const gi=g.get(i);if(goalN[i]!=null&&gi+goalN[i]<bestC){bestC=gi+goalN[i];best=i;}
  for(const sid of N[i].links){const s=city.segs[sid],j=s.a===i?s.b:s.a;if(done.has(j)||!canGo(s,i))continue;push(j,gi+cost(s),i);}}
 if(best==null)return null;const path=[];for(let i=best;i!==-1;i=prev.get(i))path.push([N[i].x,N[i].z]);path.reverse();
 return [[p.x,p.z],...path,[q.x,q.z]];}
function route(city,x0,z0,x1,z1){return routeBetween(city,nearestRoad(city,x0,z0),nearestRoad(city,x1,z1));}
// length of a polyline, distance from a point to it (and the index of the nearest piece)
function pathLen(P){let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L;}
function distToPath(P,x,z){let bd=1e18,bi=0;for(let i=1;i<P.length;i++){const [ax,az]=P[i-1],[bx,bz]=P[i],dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1;let t=((x-ax)*dx+(z-az)*dz)/L2;t=Math.max(0,Math.min(1,t));
  const d=(ax+dx*t-x)**2+(az+dz*t-z)**2;if(d<bd){bd=d;bi=i;}}return {d:Math.sqrt(bd),i:bi};}
// the path from where you are on it to its end (drops the pieces you've passed)
function trimPath(P,x,z){if(!P||P.length<2)return P;const {i}=distToPath(P,x,z);return [[x,z],...P.slice(i)];}

Object.assign(exports,{nodePath,canGo,nearestRoad,routeBetween,route,pathLen,distToPath,trimPath,HWY_K});
