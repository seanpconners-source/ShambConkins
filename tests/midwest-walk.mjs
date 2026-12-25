// City game rooms (Dec 24, owner: "Mom and dad's house, can't go up or downstairs... garage and stairs are so close it
// just warps you. White River Drive: you enter the house and are stuck by the couch and table"). For every room: the
// spawn and every arrival spot (links from other rooms, street entrances) must stand clear of furniture, not be stuck
// (a few square metres to walk), stand away from every door box (no instant warp back out), and every door box must be
// reachable on foot from the spawn. Node only: a grid search over the same solids the game pushes you out of.
import {req} from './load.mjs';
const IN=req('src/engines/mw/interiors.js');
const R=.3,CELL=.1,MARGIN=.3;// player radius indoors (midwest.js .28, plus a little), grid, door box margin that must be clear on arrival
const solids=IN.interiorSolids();let bad=0;const fail=(m)=>{bad++;console.log('FAIL',m);};
const arrivals={};// room id -> [[lx,lz,from]]
for(const r of Object.values(IN.ROOMS)){(arrivals[r.id]||(arrivals[r.id]=[])).push([...r.spawn,'spawn']);
 for(const L of r.links||[])if(L.to!=='out'&&L.at)(arrivals[L.to]||(arrivals[L.to]=[])).push([...L.at,'from '+r.id]);}
for(const e of IN.ENTRANCES)if(e.at)(arrivals[e.room]||(arrivals[e.room]=[])).push([...e.at,'street '+e.id]);
const boxOf=(r,L)=>{let [a,b,c,d]=L.box;if(b<=0)d+=.35;if(d>=r.D)b-=.35;if(a<=0)c+=.35;if(c>=r.W)a-=.35;return [a,b,c,d];};
const distBox=(x,z,[a,b,c,d])=>Math.hypot(Math.max(a-x,0,x-c),Math.max(b-z,0,z-d));
let rooms=0;
for(const r of Object.values(IN.ROOMS)){rooms++;
 // solids of this room in local coords
 const S=[];for(const s of solids){const [ax,az]=IN.toLocal(r,s.x0,s.z0),[bx,bz]=IN.toLocal(r,s.x1,s.z1);const x0=Math.min(ax,bx),x1=Math.max(ax,bx),z0=Math.min(az,bz),z1=Math.max(az,bz);
  if(x1<-1||x0>r.W+1||z1<-1||z0>r.D+1)continue;S.push([x0,z0,x1,z1]);}
 const freeR=(x,z,rr)=>x>0&&z>0&&x<r.W&&z<r.D&&S.every(([x0,z0,x1,z1])=>!(x>x0-rr&&x<x1+rr&&z>z0-rr&&z<z1+rr)),free=(x,z)=>freeR(x,z,R);
 const nx=Math.ceil(r.W/CELL),nz=Math.ceil(r.D/CELL),ok=new Uint8Array(nx*nz),thin=new Uint8Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){ok[j*nx+i]=free((i+.5)*CELL,(j+.5)*CELL)?1:0;thin[j*nx+i]=freeR((i+.5)*CELL,(j+.5)*CELL,.12)?1:0;}
 const boxes=(r.links||[]).map(L=>boxOf(r,L));
 const inBox=(x,z)=>boxes.findIndex(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d);
 const flood=(x,z,grid=ok)=>{const seen=new Uint8Array(nx*nz),q=[];const i0=Math.floor(x/CELL),j0=Math.floor(z/CELL);if(i0<0||j0<0||i0>=nx||j0>=nz)return {area:0,reach:new Set(),seen};
  // start on the nearest free cell (the game pushes you out of a solid)
  let s=-1,bd=1e9;for(let j=Math.max(0,j0-6);j<Math.min(nz,j0+7);j++)for(let i=Math.max(0,i0-6);i<Math.min(nx,i0+7);i++)if(grid[j*nx+i]){const d=(i-i0)**2+(j-j0)**2;if(d<bd){bd=d;s=j*nx+i;}}
  if(s<0)return {area:0,reach:new Set(),seen};seen[s]=1;q.push(s);const reach=new Set();let n=0;
  while(q.length){const c=q.pop();n++;const i=c%nx,j=(c/nx)|0,b=inBox((i+.5)*CELL,(j+.5)*CELL);if(b>=0){reach.add(b);continue;}// a door box takes you away
   for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b2=j+dj;if(a<0||b2<0||a>=nx||b2>=nz)continue;const k=b2*nx+a;if(!seen[k]&&grid[k]){seen[k]=1;q.push(k);}}}
  return {area:n*CELL*CELL,reach,seen};};
 for(const [x,z,from] of arrivals[r.id]||[]){const tag=`${r.id} arrival (${from}) at ${x},${z}`;
  if(!free(x,z))fail(tag+': inside furniture or a wall');
  boxes.forEach((B,k)=>{const d=distBox(x,z,B);if(d<MARGIN)fail(`${tag}: ${d.toFixed(2)} m from door ${k} (${(r.links[k].to)}${r.links[k].say?' '+r.links[k].say:''})`);});
  const f=flood(x,z);if(f.area<2.5)fail(`${tag}: stuck, only ${f.area.toFixed(1)} m² to walk`);}
 // a squeeze: floor a thin person could walk to from the spawn but the player can't get through to (a doorway or a gap
 // between furniture narrower than the player). Rooms sealed off by design (no doorway at all) are left alone.
 // every doorway in a partition must be wide enough to walk through (the player is .7 m wide)
 for(const p of r.parts||[])for(const g of p[4]||[])if(g[1]-g[0]<.78)fail(`${r.id}: doorway ${g[0]}..${g[1]} in the wall ${p.slice(0,4)} is only ${(g[1]-g[0]).toFixed(2)} m wide`);
 const f=flood(...r.spawn),ft=flood(...r.spawn,thin);{let lost=0;for(let k=0;k<ok.length;k++)if(ok[k]&&ft.seen[k]&&!f.seen[k])lost++;if(lost*CELL*CELL>3){// where: each patch's box
   const lab=new Int32Array(nx*nz).fill(-1),where=[];for(let k=0;k<ok.length;k++){if(!(ok[k]&&ft.seen[k]&&!f.seen[k])||lab[k]>=0)continue;const q=[k];lab[k]=where.length;let x0=1e9,x1=-1,z0=1e9,z1=-1,n=0;
    while(q.length){const c=q.pop(),i=c%nx,j=(c/nx)|0;n++;x0=Math.min(x0,i);x1=Math.max(x1,i);z0=Math.min(z0,j);z1=Math.max(z1,j);for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=nz)continue;const kk=b*nx+a;if(lab[kk]<0&&ok[kk]&&ft.seen[kk]&&!f.seen[kk]){lab[kk]=where.length;q.push(kk);}}}
    if(n*CELL*CELL>.3)where.push(`[${(x0*CELL).toFixed(1)},${(z0*CELL).toFixed(1)}..${((x1+1)*CELL).toFixed(1)},${((z1+1)*CELL).toFixed(1)}]`);else where.push(null);}
   fail(`${r.id}: ${(lost*CELL*CELL).toFixed(1)} m² of floor is behind a gap too narrow to walk through: ${where.filter(Boolean).join(' ')}`);}}
 boxes.forEach((B,k)=>{if(!f.reach.has(k))fail(`${r.id}: door ${k} (${r.links[k].to}${r.links[k].say?' '+r.links[k].say:''}) can't be reached from the spawn`);});}
console.log(`${rooms} rooms checked, ${bad} problems`);process.exit(bad?1:0);
