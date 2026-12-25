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
function routeBetween(city,p,q,bias){if(!p||!q)return null;
 if(p.seg===q.seg&&!bias)return [[p.x,p.z],[q.x,q.z]];
 const N=city.nodes,goalN={[q.seg.a]:cost(q.seg)*q.t,[q.seg.b]:cost(q.seg)*(1-q.t)},h=i=>Math.hypot(N[i].x-q.x,N[i].z-q.z)*HWY_K;
 const g=new Map(),prev=new Map(),open=[];const push=(i,gc,from)=>{if(g.has(i)&&g.get(i)<=gc)return;g.set(i,gc);prev.set(i,from);open.push([gc+h(i),i]);};
 // bias = the way the car is heading: starting off backwards (a U-turn) costs extra, like a car GPS
 const back=i=>{if(!bias)return 0;const n=N[i],dx=n.x-p.x,dz=n.z-p.z,l=Math.hypot(dx,dz)||1;return (dx*bias[0]+dz*bias[1])/l<-.3?bias[2]||120:0;};
 if(p.seg===q.seg){const ahead=(q.x-p.x)*bias[0]+(q.z-p.z)*bias[1]>=0;if(ahead)return [[p.x,p.z],[q.x,q.z]];}
 push(p.seg.a,cost(p.seg)*p.t+back(p.seg.a),-1);push(p.seg.b,cost(p.seg)*(1-p.t)+back(p.seg.b),-1);
 let best=null,bestC=1e18;const done=new Set();
 while(open.length){let k=0;for(let j=1;j<open.length;j++)if(open[j][0]<open[k][0])k=j;const [f,i]=open.splice(k,1)[0];if(done.has(i))continue;done.add(i);
  if(f>=bestC)break;const gi=g.get(i);if(goalN[i]!=null&&gi+goalN[i]<bestC){bestC=gi+goalN[i];best=i;}
  // a turn costs a little (35 m), so the route doesn't zigzag through the grid when many ways are equally short
  const pi=prev.get(i);for(const sid of N[i].links){const s=city.segs[sid],j=s.a===i?s.b:s.a;if(done.has(j)||!canGo(s,i))continue;let tp=0;
   if(pi!=null&&pi!==-1){const ax=N[i].x-N[pi].x,az=N[i].z-N[pi].z,bx=N[j].x-N[i].x,bz=N[j].z-N[i].z,l=Math.hypot(ax,az)*Math.hypot(bx,bz)||1;if((ax*bx+az*bz)/l<.7)tp=35;}
   push(j,gi+cost(s)+tp,i);}}
 if(best==null)return null;const ids=[];for(let i=best;i!==-1;i=prev.get(i))ids.push(i);ids.reverse();const path=ids.map(i=>[N[i].x,N[i].z]);
 // the road name of each piece (names[k] = the road from point k-1 to point k), for turn-by-turn
 const segBetween=(a,b)=>{for(const sid of N[a].links){const s=city.segs[sid];if(s.a===b||s.b===b)return s;}return null;};
 const names=[p.seg.name||'',p.seg.name||''];for(let k=1;k<ids.length;k++){const s=segBetween(ids[k-1],ids[k]);names.push(s?s.name||'':'');}names.push(q.seg.name||'');
 const out=[[p.x,p.z],...path,[q.x,q.z]];out.names=names;return out;}
function route(city,x0,z0,x1,z1,bias){return routeBetween(city,nearestRoad(city,x0,z0),nearestRoad(city,x1,z1),bias);}
// ---- following a route like a car GPS (owner, Dec 24: "The map purple guidance line doesn't update as I got on the path.
// Make sure it's working how it's supposed to, like a real one"). G = {pts, names, prog}: prog = the piece you're on
// (between pts[prog-1] and pts[prog]); it only moves forward, searched near where you were, so a road that passes near
// a later part of the route can't make the line jump.
function makeGps(P){return P&&P.length>1?{pts:P,names:P.names||[],prog:1,px:P[0][0],pz:P[0][1],off:0}:null;}
function gpsFollow(G,x,z){if(!G)return null;const P=G.pts;let bd=1e18,bi=G.prog,bx=G.px,bz=G.pz;
 for(let i=Math.max(1,G.prog-1);i<Math.min(P.length,G.prog+40);i++){const [ax,az]=P[i-1],[cx,cz]=P[i],dx=cx-ax,dz=cz-az,L2=dx*dx+dz*dz||1;let t=((x-ax)*dx+(z-az)*dz)/L2;t=Math.max(0,Math.min(1,t));
  const qx=ax+dx*t,qz=az+dz*t,d=(qx-x)**2+(qz-z)**2;if(d<bd-1e-6){bd=d;bi=i;bx=qx;bz=qz;}}
 G.prog=bi;G.px=bx;G.pz=bz;G.off=Math.sqrt(bd);return G;}
// what's left to drive: from the point you're at on it to the end
function gpsLine(G){if(!G)return null;return [[G.px,G.pz],...G.pts.slice(G.prog)];}
function gpsLeft(G){if(!G)return 0;let L=Math.hypot(G.pts[G.prog][0]-G.px,G.pts[G.prog][1]-G.pz);for(let i=G.prog+1;i<G.pts.length;i++)L+=Math.hypot(G.pts[i][0]-G.pts[i-1][0],G.pts[i][1]-G.pts[i-1][1]);return L;}
// the next instruction: walk ahead along the route; a turn is where the road name changes or the line bends more than
// 50 degrees at one point (a highway curve bends a little at many points under one name: no instruction). The turn's
// direction is the heading 30 m before it against 30 m after it. {kind: left|right|slight-left|slight-right|uturn|
// continue|arrive, dist (m), name}
function gpsNext(G){if(!G)return null;const P=G.pts,N=G.names,hd=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
 const at=(i,back)=>{// a point `back` metres before (negative = after) vertex i along the line
  let k=i,rest=Math.abs(back);if(back>0){while(k>0){const l=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]);if(l>=rest){const f=rest/l;return [P[k][0]+(P[k-1][0]-P[k][0])*f,P[k][1]+(P[k-1][1]-P[k][1])*f];}rest-=l;k--;}return P[0];}
  while(k<P.length-1){const l=Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1]);if(l>=rest){const f=rest/l;return [P[k][0]+(P[k+1][0]-P[k][0])*f,P[k][1]+(P[k+1][1]-P[k][1])*f];}rest-=l;k++;}return P[P.length-1];};
 let dist=Math.hypot(P[G.prog][0]-G.px,P[G.prog][1]-G.pz);
 for(let i=G.prog;i<P.length-1;i++){const a=hd(P[i-1],P[i]),b=hd(P[i],P[i+1]);let dd=b-a;while(dd>Math.PI)dd-=2*Math.PI;while(dd<-Math.PI)dd+=2*Math.PI;
  const nameChange=N[i+1]&&N[i]&&N[i+1]!==N[i]&&Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])>2;
  if(nameChange||Math.abs(dd)>.87){const A=at(i,30),B=at(i,-30),C=P[i];let t=hd(C,B)-hd(A,C);while(t>Math.PI)t-=2*Math.PI;while(t<-Math.PI)t+=2*Math.PI;
   const deg=t*180/Math.PI,kind=Math.abs(deg)>150?'uturn':Math.abs(deg)<20?'continue':Math.abs(deg)<50?(deg>0?'slight-right':'slight-left'):deg>0?'right':'left';
   if(kind!=='continue'||nameChange)return {kind,dist,name:N[i+1]||''};}
  dist+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);}
 return {kind:'arrive',dist,name:''};}
// length of a polyline, distance from a point to it (and the index of the nearest piece)
function pathLen(P){let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L;}
function distToPath(P,x,z){let bd=1e18,bi=0;for(let i=1;i<P.length;i++){const [ax,az]=P[i-1],[bx,bz]=P[i],dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1;let t=((x-ax)*dx+(z-az)*dz)/L2;t=Math.max(0,Math.min(1,t));
  const d=(ax+dx*t-x)**2+(az+dz*t-z)**2;if(d<bd){bd=d;bi=i;}}return {d:Math.sqrt(bd),i:bi};}
// the path from where you are on it to its end (drops the pieces you've passed)
function trimPath(P,x,z){if(!P||P.length<2)return P;const {i}=distToPath(P,x,z);return [[x,z],...P.slice(i)];}

Object.assign(exports,{nodePath,canGo,nearestRoad,routeBetween,route,pathLen,distToPath,trimPath,HWY_K,makeGps,gpsFollow,gpsLine,gpsLeft,gpsNext});
