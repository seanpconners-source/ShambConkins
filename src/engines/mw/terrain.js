"use strict";
// City game: the hills. Since Dec 24 (round 5, owner: "Make the topography of all the locations accurate and the buildings
// are on the hills like they're supposed to be") the ground of Cincinnati and Northern Kentucky is the REAL ground:
// src/data/cityTerrain.js is a 10 m grid made by tools/city/terrain-grid.mjs from public-domain elevation data, laid onto
// the condensed map street by street (downtown/OTR/Covington by their real streets, east of Broadway along the Ohio's
// real course): the Mt Auburn hillside north of Liberty St, Clifton, Price Hill over the Mill Creek valley, Mt Adams and
// the Columbia Parkway bluffs over Riverside Dr, the hills behind Covington and Devou Park, Bellevue's and Dayton's
// hills south of Fairfield Ave, the Fort Thomas bluffs across from Lunken and Coney Island. The basin floor stays flat
// (y 0), the drivable streets climb at most 8%. The East End plateau above Kellogg Ave (where the childhood home stands)
// keeps its hand-made shape below, so nothing in the repo is tied to where that house really is. Indianapolis, Gary and
// Chicago are flat, as they really are.
// terrainAt(x,z) = the ground height (city.js heightAt adds it). The world's meshes are draped over it (drape()): roads,
// lawns and sidewalks follow the ground; things marked rigid (buildings, see world.js) are lifted as one piece.
const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const lerp=(a,b,k)=>a+(b-a)*k;
// the East End's hilltop: the house on the corner of Gwendolyn and Kentucky View sits a little above the street
const HOME_KNOLL={x:4436,z:-279,r:68,h:2.6};
const SKI=require("src/engines/mw/skiHill.js");
const FIELDS=[
 // Perfect North Slopes (mw/skiHill.js): the ski hill south of I-74 in Indiana
 {id:'perfectNorth',x0:SKI.BOX.x0-80,x1:SKI.BOX.x1+80,z0:SKI.ZB-20,z1:SKI.ZBACK,res:8,h:(x,z)=>SKI.skiH(x,z)},
 // the East End above Kellogg Avenue: the bluff climbs from the flats (Coney Island, California) to a rolling plateau
 {id:'eastEnd',x0:3530,x1:4860,z0:-760,z1:330,res:7,
  h(x,z){const rise=sm(256,-170,z)*sm(3530,3610,x);if(rise<=0)return 0;const roll=sm(-60,-160,z)*(2.6*Math.sin(x/83)*Math.cos(z/61)+1.8*Math.sin((x+z)/47));
   const d=Math.hypot(x-HOME_KNOLL.x,z-HOME_KNOLL.z),knoll=d<HOME_KNOLL.r?HOME_KNOLL.h*(.5+.5*Math.cos(Math.PI*d/HOME_KNOLL.r)):0;return rise*(34+roll)+knoll;}},
];
// the real-ground grid (decoded once): heights in decimetres, row deltas as zigzag varints, byte 0 + n = n zero deltas
const TG=require("src/data/cityTerrain.js").TERRAIN_GRID;
const GRID=(()=>{if(!TG)return null;const raw=typeof atob==='function'?atob(TG.data):Buffer.from(TG.data,'base64').toString('binary');const n=raw.length,H=new Float32Array(TG.nx*TG.nz);let p=0,o=0;
 const rd=()=>{let v=0,sh=0,b;do{b=raw.charCodeAt(p++);v|=(b&127)<<sh;sh+=7;}while(b&128);return v;};
 for(let j=0;j<TG.nz;j++){let q=0;for(let i=0;i<TG.nx;){if(p>=n)break;if(raw.charCodeAt(p)===0){p++;const r=rd();for(let k=0;k<r;k++){H[o++]=q/10;i++;}continue;}const z=rd()-1;q+=(z&1)?-((z+1)>>1):(z>>1);H[o++]=q/10;i++;}}
 // which 80 m tiles have any ground above the floor (drape() cuts only there)
 const T=80,tx=Math.ceil(TG.nx*TG.c/T),tz=Math.ceil(TG.nz*TG.c/T),hot=new Uint8Array(tx*tz);
 for(let j=0;j<TG.nz;j++)for(let i=0;i<TG.nx;i++)if(H[j*TG.nx+i]>0){const a=Math.floor(i*TG.c/T),b=Math.floor(j*TG.c/T);for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const u=a+di,v=b+dj;if(u>=0&&v>=0&&u<tx&&v<tz)hot[v*tx+u]=1;}}
 return {H,nx:TG.nx,nz:TG.nz,x0:TG.x0,z0:TG.z0,c:TG.c,T,tx,tz,hot};})();
function gridAt(x,z){const g=GRID;if(!g)return 0;const fx=(x-g.x0)/g.c,fz=(z-g.z0)/g.c;if(fx<0||fz<0||fx>=g.nx-1||fz>=g.nz-1)return 0;const i=fx|0,j=fz|0,tx=fx-i,tz=fz-j,H=g.H,p=j*g.nx+i;
 return (H[p]*(1-tx)+H[p+1]*tx)*(1-tz)+(H[p+g.nx]*(1-tx)+H[p+g.nx+1]*tx)*tz;}
const gridHot=(x,z)=>{const g=GRID;if(!g)return false;const u=Math.floor((x-g.x0)/g.T),v=Math.floor((z-g.z0)/g.T);return u>=0&&v>=0&&u<g.tx&&v<g.tz&&g.hot[v*g.tx+u]===1;};
// interstates are graded (Dec 25: the hills had risen through I-71's northbound lanes): flat within 30 m of I-71 and of
// I-74's first leg, easing into the real ground by 130 m (the highways run in a cut, like the real ones through Norwood)
const smG=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function gradeK(x,z){let k=1;if(z<-372&&z>-1820)k=Math.min(k,smG((Math.abs(x-288)-30)/100));if(z<-500&&z>-1400&&x<-400&&x>-800)k=Math.min(k,smG((Math.abs(x+600)-30)/100));return k;}
// PADS (Dec 25): ground levelled to a height (CVG's plateau: mw/airports.js PADS) and graded roads (the CVG highway climbing
// from Covington onto the hill: indy.js addPathPad) - full weight inside, fading out over b metres
const PADS=require("src/engines/mw/airports.js").PADS,RPADS=[];
function addPathPad(pts,cum,h0,h1,w,b){const C2=40,G=new Map(),key=(i,j)=>i*100003+j,len=cum[cum.length-1];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 for(let i=0;i+1<pts.length;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1];x0=Math.min(x0,ax,bx);x1=Math.max(x1,ax,bx);z0=Math.min(z0,az,bz);z1=Math.max(z1,az,bz);
  for(let gi=Math.floor((Math.min(ax,bx)-b)/C2);gi<=Math.floor((Math.max(ax,bx)+b)/C2);gi++)for(let gj=Math.floor((Math.min(az,bz)-b)/C2);gj<=Math.floor((Math.max(az,bz)+b)/C2);gj++){const k=key(gi,gj);if(!G.has(k))G.set(k,[]);G.get(k).push(i);}}
 RPADS.push({pts,cum,len,h0,h1,w,b,G,key,C2,x0:x0-b,x1:x1+b,z0:z0-b,z1:z1+b});}
function padAt(x,z,h){for(const p of PADS){const dx=Math.max(p.x0-x,0,x-p.x1),dz=Math.max(p.z0-z,0,z-p.z1);if(dx>=p.b||dz>=p.b)continue;const d=Math.hypot(dx,dz);if(d<p.b){const w=smG(1-d/p.b);h=h*(1-w)+p.h*w;}}
 for(const p of RPADS){if(x<p.x0||x>p.x1||z<p.z0||z>p.z1)continue;const L=p.G.get(p.key(Math.floor(x/p.C2),Math.floor(z/p.C2)));if(!L)continue;let bd=1e9,bs=0;for(const i of L){const [ax,az]=p.pts[i],[bx,bz]=p.pts[i+1],ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/l2)),d=Math.hypot(ax+ex*t-x,az+ez*t-z);if(d<bd){bd=d;bs=p.cum[i]+t*Math.sqrt(l2);}}
  if(bd<p.b){const w=smG(1-Math.max(0,bd-p.w)/(p.b-p.w)),hh=p.h0+(p.h1-p.h0)*smG(bs/p.len);h=h*(1-w)+hh*w;}}return h;}
function terrainAt(x,z){let h=gridAt(x,z);for(const f of FIELDS){if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue;const v=f.h(x,z);if(v>h)h=v;}if(PADS.length||RPADS.length)h=padAt(x,z,h);const k=gradeK(x,z);return k<1?h*k-.09*(1-k):h;}/* a hair below the highway's pavement so the grass never shows through it */
const fieldAt=(x,z)=>FIELDS.find(f=>x>=f.x0&&x<=f.x1&&z>=f.z0&&z<=f.z1)||(gridHot(x,z)?GRID_FIELD:null);
const GRID_FIELD={id:'grid',res:8};
// the ground's normal (for lighting the draped faces that face up)
function normalAt(x,z){const e=1.5,dx=(terrainAt(x+e,z)-terrainAt(x-e,z))/(2*e),dz=(terrainAt(x,z+e)-terrainAt(x,z-e))/(2*e),l=Math.hypot(dx,1,dz);return [-dx/l,1/l,-dz/l];}
// drape a mesh in progress (mw/world.js geo: P,N,U,Cl,I) over the hills: triangles touching a hill box are cut until
// their sides are under that box's `res` metres (on the ground plan), then every vertex in a box is lifted by the ground
// there; faces that point up take the ground's slope for their normal
// kind: 'base' = the ground itself (grass, fields): drawn a few cm lower in the hills; anything else (roads, walks, paint,
// props) follows the ground closer (3 cm) and sits a few cm higher, so the two never fight where their triangles differ
// (Dec 25: the roads looked torn on the East End's hills: road and lawn each bent to 10 cm in different places)
function drape(g,kind){if(!g||!g.I.length)return;const base=kind==='base';const P=g.P,N=g.N,U=g.U,Cl=g.Cl,I=g.I;
 const inBox=(x,z)=>{for(const f of FIELDS)if(x>=f.x0-1&&x<=f.x1+1&&z>=f.z0-1&&z<=f.z1+1)return f;return gridHot(x,z)?GRID_FIELD:null;};
 const A=g.A,rig=v=>A&&v<A.length&&A[v]===A[v];// rigid: a number (not NaN)
 const nv=()=>P.length/3;
 const mid=(a,b)=>{const i=nv();P.p3((P.a[a*3]+P.a[b*3])/2,(P.a[a*3+1]+P.a[b*3+1])/2,(P.a[a*3+2]+P.a[b*3+2])/2);N.p3((N.a[a*3]+N.a[b*3])/2,(N.a[a*3+1]+N.a[b*3+1])/2,(N.a[a*3+2]+N.a[b*3+2])/2);
  U.p2((U.a[a*2]+U.a[b*2])/2,(U.a[a*2+1]+U.a[b*2+1])/2);Cl.p4((Cl.a[a*4]+Cl.a[b*4])/2,(Cl.a[a*4+1]+Cl.a[b*4+1])/2,(Cl.a[a*4+2]+Cl.a[b*4+2])/2,(Cl.a[a*4+3]+Cl.a[b*4+3])/2);if(A){while(A.length<i)A.push(NaN);A[i]=NaN;}return i;};
 const out=new I.constructor(Int32Array),n0=nv();
 const len=(a,b)=>Math.hypot(P.a[a*3]-P.a[b*3],P.a[a*3+2]-P.a[b*3+2]);
 // adaptive: a triangle is split only while the ground under it bends more than TOL (or it is very long); walls (steep faces)
 // are split only when they are long. Flat stretches stay big, so the hills cost far fewer triangles.
 // the streets you walk and drive follow the ground to 10 cm; the hills past them (scenery) to 60 cm in bigger pieces
 const PLAY=[[-330,1090,-378,800],[-480,262,-812,-340],[1090,4860,-560,700]],inPlay=(x,z)=>PLAY.some(b=>x>=b[0]&&x<=b[1]&&z>=b[2]&&z<=b[3]);
 const TH=[],th=v=>TH[v]!==undefined?TH[v]:(TH[v]=terrainAt(P.a[v*3],P.a[v*3+2]));let TOL=.1;const steep=(a,b,c)=>{const ux=P.a[b*3]-P.a[a*3],uy=P.a[b*3+1]-P.a[a*3+1],uz=P.a[b*3+2]-P.a[a*3+2],vx=P.a[c*3]-P.a[a*3],vy=P.a[c*3+1]-P.a[a*3+1],vz=P.a[c*3+2]-P.a[a*3+2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;return Math.abs(ny/l)<.5;};
 const split=(a,b,c,res,depth)=>{const ab=len(a,b),bc=len(b,c),ca=len(c,a),m=Math.max(ab,bc,ca);if(m<=res||depth>14){out.p3(a,b,c);return;}
  if(steep(a,b,c)&&m<=res*4){out.p3(a,b,c);return;}
  if(m<=res*5){const em=(p,q)=>Math.abs(terrainAt((P.a[p*3]+P.a[q*3])/2,(P.a[p*3+2]+P.a[q*3+2])/2)-(th(p)+th(q))/2)<TOL,cx=(P.a[a*3]+P.a[b*3]+P.a[c*3])/3,cz=(P.a[a*3+2]+P.a[b*3+2]+P.a[c*3+2])/3;
   if(em(a,b)&&em(b,c)&&em(c,a)&&Math.abs(terrainAt(cx,cz)-(th(a)+th(b)+th(c))/3)<TOL){out.p3(a,b,c);return;}}
  if(m===ab){const d=mid(a,b);split(a,d,c,res,depth+1);split(d,b,c,res,depth+1);}else if(m===bc){const d=mid(b,c);split(a,b,d,res,depth+1);split(a,d,c,res,depth+1);}else{const d=mid(c,a);split(a,b,d,res,depth+1);split(d,b,c,res,depth+1);}};
 for(let t=0;t<I.length;t+=3){const a=I.a[t],b=I.a[t+1],c=I.a[t+2];if(rig(a)&&rig(b)&&rig(c)){out.p3(a,b,c);continue;}let f=null;for(const v of [a,b,c]){f=inBox(P.a[v*3],P.a[v*3+2]);if(f)break;}
  if(!f){const cx=(P.a[a*3]+P.a[b*3]+P.a[c*3])/3,cz=(P.a[a*3+2]+P.a[b*3+2]+P.a[c*3+2])/3;f=inBox(cx,cz);}
  if(f){const px=(P.a[a*3]+P.a[b*3]+P.a[c*3])/3,pz=(P.a[a*3+2]+P.a[b*3+2]+P.a[c*3+2])/3,pl=f!==GRID_FIELD||inPlay(px,pz);TOL=pl?(base?.1:.03):.6;split(a,b,c,pl?f.res:16,0);}else out.p3(a,b,c);}
 g.I=out;const n=nv();void n0;
 for(let i=0;i<n;i++){if(rig(i)){P.a[i*3+1]+=A[i];continue;}const x=P.a[i*3],z=P.a[i*3+2],h=terrainAt(x,z);if(h<=0)continue;P.a[i*3+1]+=h+(h>.3?(base?-.08:.03):0);if(N.a[i*3+1]>.8){const nn=normalAt(x,z);N.a[i*3]=nn[0];N.a[i*3+1]=nn[1];N.a[i*3+2]=nn[2];}}}
// the lowest and highest ground under a footprint (rigid things stand on it)
function footprint(x0,z0,x1,z1){let lo=1e9,hi=-1e9;const nx=Math.max(1,Math.ceil((x1-x0)/6)),nz=Math.max(1,Math.ceil((z1-z0)/6));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const h=terrainAt(x0+(x1-x0)*i/nx,z0+(z1-z0)*j/nz);if(h<lo)lo=h;if(h>hi)hi=h;}return {lo,hi};}
Object.assign(exports,{addPathPad,gridAt0:(x,z)=>gridAt(x,z),FIELDS,terrainAt,normalAt,fieldAt,drape,HOME_KNOLL,gridAt,gridHot,footprint});
