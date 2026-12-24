// City game: build src/data/cityTerrain.js = the real ground of Cincinnati + Northern Kentucky on the game's condensed map
// (owner, Dec 24: "Make the topography of all the locations accurate and the buildings are on the hills like they're
// supposed to be").
// Real heights: the AWS Terrain Tiles (Terrarium PNG, zoom 14, public domain USGS 3DEP/SRTM data, ~7 m a pixel),
// downloaded and exported by a helper (see docs/HANDOFF.md "terrain"): dem.f32 (Float32 mosaic) + dem.json (tile origin,
// size, the Ohio's real centre line traced on the water, its half widths). Usage:
//   node tools/city/terrain-grid.mjs <dir with dem.f32 + dem.json> [--png out.png]
// The map is condensed, so a game point is first turned into a real place:
//  * downtown, Over-the-Rhine, the West End, Price Hill and Covington (x <= 270): the street grid; each N-S street's x is a
//    real longitude (Central Ave .. Broadway) and each E-W street's z a real latitude (Elder St .. Mehring Way, the river,
//    Covington's Riverside Dr .. 4th St), linear in between;
//  * east of Broadway (x >= 330): along the river. The game's river runs straight east; a game x is a distance along the
//    Ohio's real centre line (anchors: the Purple People Bridge, Sawyer Point, Delta Ave, Wilmer Ave, the Little Miami,
//    Coney Island, Riverbend on the Ohio side; Newport, Bellevue's Taylor and O'Fallon Aves on the Kentucky side) and the
//    distance from the bank is a real distance from the real bank (times the local squeeze);
//  * the East End plateau above Kellogg Ave (x >= 3460 north of the river) keeps its hand-made shape (mw/terrain.js), so
//    nothing here is tied to where the owner's childhood home really is; Riverpointe keeps its own lawn.
// Heights are real heights above the local basin floor (downtown 171 m, Covington 164 m, the East End flats 154-158 m,
// Bellevue 167 m) times sqrt(local squeeze), so a hill keeps a real look on the condensed map (half the distance, ~70%
// of the height, slopes ~1.4x steeper). The highways that are drawn without the hills (I-71, I-74) and the rooms block
// stay flat.
import fs from 'node:fs';
import {req} from '../../tests/load.mjs';
const dir=process.argv[2];if(!dir){console.log('usage: node tools/city/terrain-grid.mjs <dem dir> [--png out.png]');process.exit(1);}
const meta=JSON.parse(fs.readFileSync(dir+'/dem.json','utf8'));
const buf=fs.readFileSync(dir+'/dem.f32');const DEM=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
const W=meta.w,H=meta.h,Z=meta.z,N2=2**Z*256;
const toPx=(lat,lon)=>{const x=(lon+180)/360*N2,y=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*N2;return [x-meta.x0*256,y-meta.y0*256];};
const elevPx=(fx,fy)=>{fx=Math.max(0,Math.min(W-1.001,fx));fy=Math.max(0,Math.min(H-1.001,fy));const i=Math.floor(fx),j=Math.floor(fy),tx=fx-i,ty=fy-j;
 const a=DEM[j*W+i],b=DEM[j*W+i+1],c=DEM[(j+1)*W+i],d=DEM[(j+1)*W+i+1];return (a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty;};
const MPP=156543.03392*Math.cos(39.09*Math.PI/180)/2**Z;// metres a pixel here
// ---- the real river: centre line (px), arc length (m), left normal (= the Ohio side), half widths (m)
const L=meta.line,NL=L.length,S=[0],T=[],NO=[];
for(let i=1;i<NL;i++)S.push(S[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1])*MPP);
// normals from a long window (+-30 points, ~ +-800 m): far from the bank a wiggly normal would sample stripes
for(let i=0;i<NL;i++){const a=L[Math.max(0,i-30)],b=L[Math.min(NL-1,i+30)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);const t=[(b[0]-a[0])/l,(b[1]-a[1])/l];T.push(t);NO.push([t[1],-t[0]]);}
const HWN=meta.hw.map(h=>h[0]*MPP),HWS=meta.hw.map(h=>h[1]*MPP);
const at=s=>{s=Math.max(0,Math.min(S[NL-1],s));let lo=0,hi=NL-1;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m;}const k=(s-S[lo])/((S[hi]-S[lo])||1);
 const mix=(A,B)=>A+(B-A)*k;return {p:[mix(L[lo][0],L[hi][0]),mix(L[lo][1],L[hi][1])],n:[mix(NO[lo][0],NO[hi][0]),mix(NO[lo][1],NO[hi][1])],hn:mix(HWN[lo],HWN[hi]),hs:mix(HWS[lo],HWS[hi])};};
const project=(lat,lon)=>{const [x,y]=toPx(lat,lon);let best=1e18,bs=0;for(let i=0;i<NL-1;i++){const ax=L[i][0],ay=L[i][1],bx=L[i+1][0],by=L[i+1][1],dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;
 const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),qx=ax+dx*t-x,qy=ay+dy*t-y,d=qx*qx+qy*qy;if(d<best){best=d;bs=S[i]+(S[i+1]-S[i])*t;}}return bs;};
// ---- piecewise-linear tables
const pw=(tab,v)=>{if(v<=tab[0][0])return tab[0][1]+(v-tab[0][0])*(tab[1][1]-tab[0][1])/(tab[1][0]-tab[0][0]);for(let i=1;i<tab.length;i++)if(v<=tab[i][0]){const [a,A]=tab[i-1],[b,B]=tab[i];return A+(B-A)*(v-a)/(b-a);}
 const n=tab.length;return tab[n-1][1]+(v-tab[n-1][0])*(tab[n-1][1]-tab[n-2][1])/(tab[n-1][0]-tab[n-2][0]);};
const slope=(tab,v,e=5)=>(pw(tab,v+e)-pw(tab,v-e))/(2*e);
// the street grid: game x -> longitude, game z -> latitude (N-S streets Central .. Broadway, E-W streets Elder .. Mehring Way,
// the Ohio, Covington's Riverside Dr .. 4th St); the West End and Price Hill: Union Terminal, the Mill Creek, the bluff
const LON=[[-1500,-84.5800],[-960,-84.5610],[-720,-84.5520],[-600,-84.5460],[-510,-84.5420],[-404,-84.5372],[-288,-84.5197],[-216,-84.5178],[-144,-84.5161],[-72,-84.5144],[0,-84.5126],[72,-84.5108],[144,-84.5090],[216,-84.5073],[288,-84.5049],[330,-84.5030]];
const LAT=[[-1300,39.1330],[-1100,39.1270],[-900,39.1205],[-756,39.1150],[-672,39.1131],[-588,39.1112],[-504,39.1094],[-420,39.1078],[-336,39.1062],[-252,39.1050],[-168,39.1037],[-84,39.1024],[0,39.1010],[84,39.0997],[168,39.0983],[252,39.0969],[336,39.0955],[352,39.0950],
 [604,39.0907],[620,39.0901],[700,39.0880],[780,39.0858],[1000,39.0790],[1300,39.0700],[1700,39.0580]];
const MLAT=111000,MLON=111000*Math.cos(39.1*Math.PI/180);
// along the river: game x -> metres along the real centre line, Ohio side and Kentucky side separately (the map squeezes
// them differently: Newport is 40 m wide, Bellevue's blocks half size, Sawyer Point ~40%)
const P=(lat,lon)=>project(lat,lon);
const SN=[[250,P(39.0955,-84.5060)],[288,P(39.0955,-84.5049)],[384,P(39.0965,-84.4975)],[700,P(39.1005,-84.4890)],[1460,P(39.1170,-84.4420)],[1880,P(39.1080,-84.4290)],[3460,P(39.0680,-84.4335)],[3600,P(39.0573,-84.4189)],[4060,P(39.0533,-84.4106)],[4900,P(39.0420,-84.3750)]];
const SS=[[250,P(39.0915,-84.5060)],[330,P(39.0905,-84.5040)],[360,P(39.0915,-84.5010)],[400,P(39.0985,-84.4870)],[480,P(39.1063,-84.4787)],[800,P(39.1100,-84.4710)],[900,P(39.1120,-84.4680)],[1460,P(39.1170,-84.4420)],[1880,P(39.1080,-84.4290)],[3460,P(39.0680,-84.4335)],[3600,P(39.0573,-84.4189)],[4060,P(39.0533,-84.4106)],[4900,P(39.0420,-84.3750)]];
const KN=[[250,.45],[1300,.45],[1460,.40],[1880,.40],[1960,.22],[3460,.22],[3600,.33],[4900,.33]];
const KS=[[250,.30],[1300,.30],[1460,.33],[4900,.33]];
const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const C=req('src/engines/mw/city.js'),EE=req('src/engines/mw/eastEnd.js'),IND=C.IND;
const bankN=x=>x<3460?352:680,bankS=x=>x<3440?604:x<3530?604+336*sm(3440,3530,x):940;
// a game point -> [real px, local squeeze (game m per real m), basin floor (m)]
function gridReal(x,z){const lon=pw(LON,x),lat=pw(LAT,z);const kx=Math.abs(slope(LON,x))*MLON,kz=Math.abs(slope(LAT,z))*MLAT;// real m per game m
 const k=1/Math.sqrt(kx*kz);const floor=z<352?171:z>604?164:171;return [toPx(lat,lon),k,floor];}
// game metres from the bank -> real metres: squeezed by kp for the first D0, then 1:1.25, never past CAP (the far side of
// the Fort Thomas loop would fold back on itself)
const D0=260,CAP=2300,far=(dg,kp)=>{const r=dg<=D0?dg/kp:D0/kp+(dg-D0)*1.25;return Math.min(CAP,r);};
function riverReal(x,z){const zn=bankN(x),zs=bankS(x);let s,d,kp,ka;
 const sN=pw(SN,x),sS=pw(SS,x);
 // inland on the Ohio side: from the bank due north east of downtown (Mt Adams stands north of the Purple People
 // Bridge, the Columbia Pkwy bluffs north of Riverside Dr), the river's own normal from the top of its loop on
 if(z<zn){s=sN;const a=at(s);kp=pw(KN,x);d=far(zn-z,kp);ka=1/((pw(SN,x+5)-pw(SN,x-5))/10);const w=1-sm(1000,1600,x);let nx=a.n[0]*(1-w),ny=a.n[1]*(1-w)-w;const nl=Math.hypot(nx,ny);nx/=nl;ny/=nl;
  const bx=a.p[0]+a.n[0]*a.hn/MPP,by=a.p[1]+a.n[1]*a.hn/MPP;return [[bx+nx*d/MPP,by+ny*d/MPP],Math.sqrt(ka*kp),x<1000?158:x<1400?158-4*sm(1000,1400,x):154];}
 if(z>zs){s=sS;const a=at(s);kp=pw(KS,x);d=-(a.hs+far(z-zs,kp));ka=1/((pw(SS,x+5)-pw(SS,x-5))/10);return [[a.p[0]+a.n[0]*d/MPP,a.p[1]+a.n[1]*d/MPP],Math.sqrt(ka*kp),x<1300?167:150];}
 const f=(z-zn)/(zs-zn);s=sN+(sS-sN)*f;const a=at(s);d=a.hn-f*(a.hn+a.hs);return [[a.p[0]+a.n[0]*d/MPP,a.p[1]+a.n[1]*d/MPP],.4,150];}
function heightOf(x,z){const one=r=>{const e=elevPx(r[0][0],r[0][1]);const u=e-r[2],v=Math.max(.5,Math.min(.85,Math.sqrt(r[1])));
  const pos=u<-3?0:u<3?(u+3)*(u+3)/12:u;return pos*v;};
 if(x<=270)return one(gridReal(x,z));if(x>=330)return one(riverReal(x,z));const k=sm(270,330,x);return one(gridReal(x,z))*(1-k)+one(riverReal(x,z))*k;}
const pxToLL=([px,py])=>{const X=(px+meta.x0*256)/N2,Y=(py+meta.y0*256)/N2;return [Math.atan(Math.sinh(Math.PI*(1-2*Y)))*180/Math.PI,X*360-180];};
if(process.argv.includes('--probe')){const pr=(x,z)=>{const r=x<=270?gridReal(x,z):riverReal(x,z);const ll=pxToLL(r[0]);console.log(x,z,ll.map(v=>v.toFixed(4)).join(','),'elev',elevPx(r[0][0],r[0][1]).toFixed(1),'floor',r[2],'k',r[1].toFixed(2),'h',heightOf(x,z).toFixed(1));};
 for(const [x,zs] of [[400,[300,200,100,0,-100,-200,-300]],[700,[320,250,150,50,-50]],[480,[604,620,660,700,740,780,820,900]],[144,[-600,-672,-756,-800,-850,-900]],[500,[340,300,250,200,100,0]],[1600,[340,300,200,100]],[2500,[620,700,800]],[-100,[700,780,900,1000]]]){for(const z of zs)pr(x,z);console.log('--');}process.exit(0);}
// ---- the grid
const G={x0:-1500,z0:-1300,x1:4900,z1:1700,c:10};const NX=Math.round((G.x1-G.x0)/G.c)+1,NZ=Math.round((G.z1-G.z0)/G.c)+1;
let h=new Float32Array(NX*NZ);
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=G.x0+i*G.c,z=G.z0+j*G.c;h[j*NX+i]=heightOf(x,z);}
// masks: flat where something is drawn without the hills, or keeps its own ground
const RP=IND.RIVERPOINTE;
const boxK=(x,z,b,m)=>{const dx=Math.max(b.x0-x,0,x-b.x1),dz=Math.max(b.z0-z,0,z-b.z1);return sm(0,m,Math.hypot(dx,dz));};// 0 inside .. 1 m away
const FLAT=[{x0:RP.x0,x1:RP.x1,z0:RP.z0,z1:RP.z1,m:150},{x0:1990,x1:3210,z0:-30,z1:150,m:20},{x0:262,x1:314,z0:-1900,z1:-360,m:45},{x0:-690,x1:-510,z0:-4400,z1:-320,m:45},
 {x0:3460,x1:4900,z0:-1300,z1:690,m:1},// the East End plateau: hand-made (mw/terrain.js)
 {x0:-1500,x1:4900,z0:352,z1:604,m:1},// the Ohio
];
// zone-'n' roads (drawn flat) inside the grid
const segs=[];for(const [,x,za,zb] of C.NS)segs.push([x,za,x,zb]);for(const [,z,xa,xb] of C.EW)segs.push([xa,z,xb,z]);
const nRoads=segs.filter(([ax,az,bx,bz])=>{const mx=(ax+bx)/2,mz=(az+bz)/2;return mx>G.x0&&mx<G.x1&&mz>G.z0&&mz<G.z1&&C.zoneOf(mx,mz)!=='c';});
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=G.x0+i*G.c,z=G.z0+j*G.c;let k=1;
 for(const b of FLAT)k=Math.min(k,boxK(x,z,b,b.m));
 for(const [ax,az,bx,bz] of nRoads){const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2)),d=Math.hypot(ax+dx*t-x,az+dz*t-z);if(d<70)k=Math.min(k,sm(25,70,d));}
 h[j*NX+i]*=k;}
// smooth a little, then no slope steeper than MAXS
const blur=(a)=>{const o=new Float32Array(a.length),w=[.25,.5,.25];for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){let s=0;for(let d=-1;d<=1;d++)s+=a[j*NX+Math.max(0,Math.min(NX-1,i+d))]*w[d+1];o[j*NX+i]=s;}
 const o2=new Float32Array(a.length);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){let s=0;for(let d=-1;d<=1;d++)s+=o[Math.max(0,Math.min(NZ-1,j+d))*NX+i]*w[d+1];o2[j*NX+i]=s;}return o2;};
h=blur(blur(h));
// the streets you drive (downtown, Over-the-Rhine, the West End, Covington + the Kentucky strip, the East End flats) climb
// gently where the real streets climb (at most 8%: Main St north of Liberty), the hills past them as steep as they are
const PLAY=[IND.CINCY,...IND.OTR.BOXES,{x0:EE.BOX.x0,x1:3460,z0:-560,z1:352},{x0:3460,x1:EE.BOX.x1,z0:-560,z1:680}];// the Kentucky bluffs across from the East End stay steep
const MS=new Float32Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=G.x0+i*G.c,z=G.z0+j*G.c;MS[j*NX+i]=PLAY.some(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?.08:.9;}
for(let it=0;it<600;it++){let ch=0;for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const p=j*NX+i,m=Math.min(h[p-1],h[p+1],h[p-NX],h[p+NX])+MS[p]*G.c;if(h[p]>m+1e-4){h[p]=m;ch++;}}if(!ch)break;}
for(let p=0;p<h.length;p++)if(h[p]<.04)h[p]=0;
// ---- encode: per row, deltas in decimetres, zigzag varints; a run of 3+ zero deltas = byte 0 + run length
const q=Array.from(h,v=>Math.round(v*10));const bytes=[];const vint=v=>{while(v>127){bytes.push((v&127)|128);v>>>=7;}bytes.push(v);};
for(let j=0;j<NZ;j++){let prev=0,run=0;const flush=()=>{if(!run)return;if(run>=3){bytes.push(0);vint(run);}else for(let r=0;r<run;r++)vint(1);run=0;};
 for(let i=0;i<NX;i++){const d=q[j*NX+i]-prev;prev=q[j*NX+i];if(d===0){run++;continue;}flush();vint((d<0?(-d*2-1):d*2)+1);}flush();}
const b64=Buffer.from(bytes).toString('base64');
let mx=0,nz=0;for(const v of h){if(v>mx)mx=v;if(v>0)nz++;}
const out=`"use strict";
// City game: the real ground under Cincinnati + Northern Kentucky on the condensed map, made by tools/city/terrain-grid.mjs
// from public-domain elevation data (AWS Terrain Tiles / USGS 3DEP). Read with mw/terrain.js. Do not edit by hand.
// Grid: x ${G.x0}..${G.x1}, z ${G.z0}..${G.z1}, ${G.c} m cells (${NX} x ${NZ}); heights in decimetres, row deltas, zigzag varints, zero runs.
const TERRAIN_GRID={x0:${G.x0},z0:${G.z0},c:${G.c},nx:${NX},nz:${NZ},data:${JSON.stringify(b64)}};
Object.assign(exports,{TERRAIN_GRID});
`;
fs.writeFileSync('src/data/cityTerrain.js',out);
console.log(`grid ${NX}x${NZ}, ${bytes.length} bytes (${b64.length} base64), max ${mx.toFixed(1)} m, ${(nz/h.length*100).toFixed(0)}% above the floor`);
const pi=process.argv.indexOf('--png');if(pi>0){// a picture: heights + the game's streets
 const im=new Uint8Array(NX*NZ*3);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const p=j*NX+i,gx=(h[Math.min(p+1,h.length-1)]-h[Math.max(p-1,0)])/(2*G.c),gz=(h[Math.min(p+NX,h.length-1)]-h[Math.max(p-NX,0)])/(2*G.c),sh=Math.max(0,Math.min(1,.6-gx*.9+gz*.9)),v=Math.min(1,h[p]/60);im[p*3]=40+v*150+sh*60;im[p*3+1]=50+v*100+sh*70;im[p*3+2]=60+sh*60;}
 const put=(x,z,r,g,b)=>{const i=Math.round((x-G.x0)/G.c),j=Math.round((z-G.z0)/G.c);if(i<0||j<0||i>=NX||j>=NZ)return;const p=(j*NX+i)*3;im[p]=r;im[p+1]=g;im[p+2]=b;};
 for(const [ax,az,bx,bz] of segs){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/5);for(let k=0;k<=n;k++)put(ax+(bx-ax)*k/n,az+(bz-az)*k/n,255,255,255);}
 for(let x=G.x0;x<G.x1;x+=5){put(x,bankN(x),80,160,255);put(x,bankS(x),80,160,255);}
 fs.writeFileSync(process.argv[pi+1]+'.ppm',Buffer.concat([Buffer.from(`P6 ${NX} ${NZ} 255\n`),Buffer.from(im)]));console.log('wrote',process.argv[pi+1]+'.ppm');}
