"use strict";
// City game: SOAK CITY, Kings Island's water park (owner, Dec 24: "...and the Kings Island water park"). Included with the
// park's day pass, through a gate in Rivertown's fence on the east side (the real one was built beside White Water Canyon,
// in Rivertown). TIDAL WAVE BAY = the wave pool (beach entry at the south end, the wave machine house at the deep end, a set
// of waves rolling in every few seconds), SPLASH RIVER = the lazy river round an island (ride it in a tube, or wade in),
// ZOOM FLUME = the family raft slide winding down from its tower into a splash pool, MONDO MONSOON = the raft slide that
// drops into a giant funnel and swings up its walls. Lounge chairs and umbrellas round the pools. Our own layout and shapes
// with the real names (no logos). Wading: the pools are lower ground (city.js heightAt); the waves lift you.
// Pure data + drawing helpers; kingsIsland.js merges it (regions, solids, dress, rides).

const SOAK={x0:292,x1:532,z0:-2310,z1:-1832,name:'Soak City'};
const inside=(x,z)=>x>=SOAK.x0&&x<=SOAK.x1&&z>=SOAK.z0&&z<=SOAK.z1;
const GATE={z0:-2002,z1:-1988};// the gap in Kings Island's east fence (x 290), the walk in from Rivertown
// Tidal Wave Bay: deep end north (the wave house), beach to the south
const WAVE={x0:330,x1:392,z0:-2100,z1:-2000,house:[-2112,-2100]};
const WATER_Y=.2;// the water's surface (the deck is at .15)
function waveDepth(z){const k=(WAVE.z1-z)/30;return Math.min(1.25,Math.max(0,k*1.25));}
// the waves: a set of three every 9 s, rolling from the deep end to the beach at 3.2 m/s; height at a spot and time
const WAVE_SET=9,WAVE_V=3.2;
function waveAt(z,t){let h=0;for(let k=0;k<3;k++){const born=Math.floor((t-k*1.6)/WAVE_SET)*WAVE_SET+k*1.6,zc=WAVE.z0+(t-born)*WAVE_V;if(zc>WAVE.z1+2)continue;const d=z-zc;h+=Math.exp(-d*d/10)*.32*Math.min(1,(WAVE.z1+2-zc)/8);}return h;}
function crests(t){const out=[];for(let k=0;k<3;k++){const born=Math.floor((t-k*1.6)/WAVE_SET)*WAVE_SET+k*1.6,zc=WAVE.z0+(t-born)*WAVE_V;if(zc<WAVE.z1+1)out.push({z:zc,k:Math.min(1,(WAVE.z1+2-zc)/8)});}return out;}
// Splash River: a rounded rectangle round the island, channel 5 m wide
const RIVER={cx:460,cz:-2030,hx:40,hz:70,r:16,w:5,depth:.9,v:2.6};
function riverSdf(x,z){const qx=Math.abs(x-RIVER.cx)-(RIVER.hx-RIVER.r),qz=Math.abs(z-RIVER.cz)-(RIVER.hz-RIVER.r),ax=Math.max(qx,0),az=Math.max(qz,0);return Math.hypot(ax,az)+Math.min(Math.max(qx,qz),0)-RIVER.r;}
// the river's centre line as points (counter-clockwise seen from above, starting at the dock on the west side)
function riverPath(){const R=RIVER,pts=[],cx=R.cx,cz=R.cz,ax=R.hx-R.r,az=R.hz-R.r;
 const arc=(ox,oz,a0,a1)=>{for(let k=0;k<=10;k++){const a=a0+(a1-a0)*k/10;pts.push([ox+Math.cos(a)*R.r,oz+Math.sin(a)*R.r]);}};
 // west side going north (-z), then the top, east side south, bottom
 pts.push([cx-R.hx,cz]);arc(cx-ax,cz-az,Math.PI,Math.PI*1.5);arc(cx+ax,cz-az,Math.PI*1.5,Math.PI*2);arc(cx+ax,cz+az,0,Math.PI*.5);arc(cx-ax,cz+az,Math.PI*.5,Math.PI);
 return pts;}
// the slides: control points [x, height, z]; open tracks sampled each metre (rafts ride down them into a splash pool)
const FUNNEL={x0:402,x1:444,z:-2240,r0:3,r1:11,base:1.2};
function funnelPts(){const out=[];const n=9;for(let k=0;k<=n;k++){const x=FUNNEL.x1-2-(FUNNEL.x1-FUNNEL.x0-4)*k/n,f=(x-FUNNEL.x0)/(FUNNEL.x1-FUNNEL.x0),r=FUNNEL.r0+(FUNNEL.r1-FUNNEL.r0)*f,th=(k%2?1:-1)*1.25*(1-k/(n+2));
  out.push([x,FUNNEL.base+r*(1-Math.cos(th)),FUNNEL.z+r*Math.sin(th)]);}return out;}
const SLIDES=[
 {id:'zoomflume',name:'Zoom Flume',tower:{x:365,z:-2200,h:18},col:[40,150,220],raft:[250,200,40],mu:.05,
  pts:[[365,18,-2198],[378,17.4,-2203],[392,16,-2196],[402,14.5,-2182],[398,13,-2166],[386,11.5,-2160],[373,10,-2168],[362,8.6,-2181],[348,7.2,-2179],[339,5.8,-2166],[336,4.2,-2151],[340,2.6,-2140],[346,1,-2132],[350,.35,-2128]],
  pool:[334,-2140,360,-2122],exit:[363,-2120,Math.PI/2]},
 {id:'monsoon',name:'Mondo Monsoon',tower:{x:480,z:-2248,h:20},col:[240,170,30],raft:[40,90,200],mu:.045,
  pts:[[480,20,-2246],[470,18.5,-2252],[460,16.5,-2250],[452,14,-2244],[447,10.5,-2240],[445,7,-2240],...funnelPts(),[399,.9,-2240],[393,.35,-2240]],
  pool:[378,-2252,398,-2228],exit:[376,-2240,-Math.PI/2]}];
// a closed / open polyline of [x, y, z] sampled each metre (Catmull-Rom, ends clamped)
function sampleOpen(P){const n=P.length,raw=[];const cr=(a,b,d,e,t)=>{const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+d)*t+(2*a-5*b+4*d-e)*t2+(-a+3*b-3*d+e)*t3);};
 for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],b=P[i],d=P[i+1],e=P[Math.min(n-1,i+2)];for(let k=0;k<12;k++){const t=k/12;raw.push([cr(a[0],b[0],d[0],e[0],t),cr(a[1],b[1],d[1],e[1],t),cr(a[2],b[2],d[2],e[2],t)]);}}raw.push(P[n-1]);
 const cum=[0];for(let i=1;i<raw.length;i++){const a=raw[i-1],b=raw[i];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));}
 const L=cum[cum.length-1],N=Math.max(4,Math.floor(L)),X=new Float32Array(N+1),Y=new Float32Array(N+1),Z=new Float32Array(N+1);let j=0;
 for(let i=0;i<=N;i++){const s=i*L/N;while(j<cum.length-2&&cum[j+1]<s)j++;const k=(s-cum[j])/((cum[j+1]-cum[j])||1),a=raw[j],b=raw[j+1]||a;X[i]=a[0]+(b[0]-a[0])*k;Y[i]=a[1]+(b[1]-a[1])*k;Z[i]=a[2]+(b[2]-a[2])*k;}
 return {X,Y,Z,N,L,ds:L/N,open:true};}
// a frame along an open track (forward, right, up) with the ends held
function frame(T,s){const N=T.N,f=Math.max(0,Math.min(N-1e-4,s/T.ds)),i=Math.floor(f),k=f-i,j=Math.min(N,i+1),a=Math.max(0,i-1),b=Math.min(N,j+1);
 const x=T.X[i]+(T.X[j]-T.X[i])*k,y=T.Y[i]+(T.Y[j]-T.Y[i])*k,z=T.Z[i]+(T.Z[j]-T.Z[i])*k;let fx=T.X[b]-T.X[a],fy=T.Y[b]-T.Y[a],fz=T.Z[b]-T.Z[a];const fl=Math.hypot(fx,fy,fz)||1;fx/=fl;fy/=fl;fz/=fl;
 const h=Math.hypot(fx,fz)||1e-6,rx=-fz/h,rz=fx/h;return {x,y,z,fx,fy,fz,rx,ry:0,rz,ux:-fx*fy/h,uy:h,uz:-fz*fy/h};}
// a raft's speed down a slide: water-slick (low friction), at least 2 m/s, at most ~30 mph like the real ones
function slideSpeeds(sl){const T=sl.T,g=9.81,V=new Float32Array(T.N+1);let E=.5*2*2+g*T.Y[0];
 for(let i=0;i<=T.N;i++){E-=sl.mu*g*T.ds;let v=Math.sqrt(Math.max(0,2*(E-g*T.Y[i])));if(v<2){v=2;E=.5*v*v+g*T.Y[i];}if(v>13.4){v=13.4;E=.5*v*v+g*T.Y[i];}V[i]=v;}return V;}
for(const sl of SLIDES){sl.T=sampleOpen(sl.pts);sl.V=slideSpeeds(sl);sl.entry={x:sl.tower.x-4.5,z:sl.tower.z+3.5};}
const RIVER_T=(()=>{const P=riverPath().map(([x,z])=>[x,WATER_Y,z]);P.push(P[0]);return sampleOpen(P);})();
const DOCK={x:RIVER.cx-RIVER.hx-5.6,z:RIVER.cz};// the tube rental dock on the west side
const RIDES=[...SLIDES.map(sl=>({id:sl.id,name:sl.name,kind:'slide',x:sl.entry.x,z:sl.entry.z})),{id:'splashriver',name:'Splash River',kind:'river',x:DOCK.x,z:DOCK.z}];

// how deep the ground is here (city.js heightAt: negative inside the pools; you wade)
function depthAt(x,z){if(x>WAVE.x0&&x<WAVE.x1&&z>WAVE.z0&&z<WAVE.z1)return -waveDepth(z);
 if(Math.abs(riverSdf(x,z))<RIVER.w/2)return -RIVER.depth;
 for(const sl of SLIDES){const p=sl.pool;if(x>p[0]&&x<p[2]&&z>p[1]&&z<p[3])return -1;}return 0;}
const inWater=(x,z)=>depthAt(x,z)<-.05;

// the crowd's walks (Kings Island's RINGS: rectangles walked round)
const RINGS=[{x0:318,x1:404,z0:-2108,z1:-1990},{x0:408,x1:512,z0:-2118,z1:-1932},{x0:200,x1:330,z0:-2000,z1:-1990},{x0:330,x1:500,z0:-2232,z1:-2120}];

// buildings: the wave house, the slide towers' stairs, the snack bar, the changing rooms
function build({blds}){blds.push({x0:WAVE.x0,x1:WAVE.x1,z0:WAVE.house[0],z1:WAVE.house[1],h:6,style:'concrete',ki:'soak',lm:'wavehouse'});
 blds.push({x0:300,x1:318,z0:-2060,z1:-2030,h:4,style:'stone',shop:true,ki:'soak'});}
function solids(){const box=[],F=(x0,z0,x1,z1,top,kind='bldg')=>box.push({x0,x1,z0,z1,top,kind});
 for(const sl of SLIDES){const t=sl.tower;F(t.x-3,t.z-3,t.x+3,t.z+3,t.h,'bldg');}
 F(SOAK.x1-.3,SOAK.z0,SOAK.x1+.3,SOAK.z1,2.2,'fence');F(SOAK.x0,SOAK.z0-.3,SOAK.x1,SOAK.z0+.3,2.2,'fence');F(SOAK.x0,SOAK.z1-.3,SOAK.x1,SOAK.z1+.3,2.2,'fence');
 return box;}

// ---------------------------------------------------------------- the look (kingsIsland.js dress, zone 'n')
const LABELS=[['soak:soak','SOAK CITY','#0f6a9a','#ffe34a'],['soak:wave','TIDAL WAVE BAY','#0f4a7a','#ffffff'],['soak:river','SPLASH RIVER','#0f6a5a','#ffffff'],
 ['soak:zoomflume','ZOOM FLUME','#1a3a6a','#9ad8ff'],['soak:monsoon','MONDO MONSOON','#6a3a0a','#ffd27a'],['soak:tubes','TUBES · SPLASH RIVER','#0f4a5a','#ffffff']];
function dress(x){const {bk,Gp,Gs,flat,boxP,cyl,blob,quad,sign,tree,rnd,beam}=x,gray=v=>[v,v,v,255],gW=bk('pool'),gP=bk('plaza'),gG=bk('grass'),Y=.15;
 // the deck, the walk in from Rivertown, the gate arch
 flat(gP,SOAK.x0,SOAK.z0,SOAK.x1,SOAK.z1,Y,6,[226,230,232,255]);flat(gP,250,GATE.z0,SOAK.x0,GATE.z1,.06,6);
 for(const sz of [GATE.z0,GATE.z1]){boxP(Gp,302-.4,0,sz-.4,302+.4,7,sz+.4,[30,150,210,255]);blob(Gp,302,7.4,sz,.7,[255,220,60,255],.8);}
 boxP(Gp,301.7,5.2,GATE.z0,302.3,6.8,GATE.z1,[15,106,154,255]);sign(Gs,'soak:soak',[302.32,5.3,(GATE.z0+GATE.z1)/2],0,0,12,1.4,[1,0,0]);sign(Gs,'soak:soak',[301.68,5.3,(GATE.z0+GATE.z1)/2],0,0,12,1.4,[-1,0,0]);
 // the fence round the water park (white railings)
 const rail=(x0,z0,x1,z1)=>{const al=Math.abs(x1-x0)>Math.abs(z1-z0),L=al?Math.abs(x1-x0):Math.abs(z1-z0);for(let k=0;k<=L;k+=3){const px=al?Math.min(x0,x1)+k:x0,pz=al?z0:Math.min(z0,z1)+k;boxP(Gp,px-.06,0,pz-.06,px+.06,2,pz+.06,gray(240));}
  for(const y of [.5,1.9])al?boxP(Gp,Math.min(x0,x1),y,z0-.03,Math.max(x0,x1),y+.05,z0+.03,gray(240)):boxP(Gp,x0-.03,y,Math.min(z0,z1),x0+.03,y+.05,Math.max(z0,z1),gray(240));};
 rail(SOAK.x1,SOAK.z0,SOAK.x1,SOAK.z1);rail(SOAK.x0,SOAK.z0,SOAK.x1,SOAK.z0);rail(SOAK.x0,SOAK.z1,SOAK.x1,SOAK.z1);
 // Tidal Wave Bay: the water (deeper = darker), the coping, the beach, the wave house with its name, lifeguard chairs
 {const W=WAVE;flat(gW,W.x0,W.z0,W.x1,W.z1,WATER_Y,8,[150,200,235,255]);for(let z=W.z1-30;z<W.z1;z+=3){const k=(z-(W.z1-30))/30;flat(gW,W.x0,z,W.x1,z+3,WATER_Y+.002,8,[150+k*90|0,200+k*50|0,235+k*20|0,255]);}
  for(const [x0,z0,x1,z1] of [[W.x0-.5,W.z0,W.x0,W.z1],[W.x1,W.z0,W.x1+.5,W.z1]])boxP(Gp,x0,0,z0,x1,Y+.16,z1,gray(236));flat(gP,W.x0,W.z1,W.x1,W.z1+6,Y+.005,4,[236,220,180,255]);
  sign(Gs,'soak:wave',[(W.x0+W.x1)/2,3.4,W.house[1]+.08],0,0,22,1.8,[0,0,1]);for(const sx of [W.x0+4,W.x1-4]){cyl(Gp,sx,0,W.z1-12,.08,.08,2.2,5,gray(240));boxP(Gp,sx-.5,2.2,W.z1-12.5,sx+.5,2.4,W.z1-11.5,[230,40,40,255]);}}
 // lounge chairs + umbrellas down both sides of the wave pool and along the river
 const chairs=(x0,z0,x1,z1,al)=>{for(let a=al?x0:z0;a<(al?x1:z1);a+=3.2){const cx=al?a:(x0+x1)/2,cz=al?(z0+z1)/2:a,c2=[[240,90,60],[60,160,220],[250,210,60],[120,200,120]][((Math.round(a))%4+4)%4];
  boxP(Gp,cx-.35,Y,cz-.9,cx+.35,Y+.35,cz+.9,[250,250,250,255]);if(Math.round(a/3.2)%2===0){cyl(Gp,cx+.9,Y,cz,.04,.04,2.4,5,gray(200),{cap:false});cyl(Gp,cx+.9,Y+2.4,cz,1.4,.05,.5,8,[...c2,255]);}}};
 chairs(320,-2096,328,-2004,false);chairs(395,-2096,403,-2004,false);chairs(334,-1996,390,-1990,true);
 // Splash River: water in a channel round the island, low walls, the island's grass + trees, the tube dock
 {const T=RIVER_T;for(let i=0;i<T.N;i++){const a=frame(T,i*T.ds),b=frame(T,(i+1)*T.ds),hw=RIVER.w/2,P=(F,s)=>[F.x+F.rx*s*hw,WATER_Y,F.z+F.rz*s*hw];
   quad(gW,P(a,-1),P(b,-1),P(b,1),P(a,1),[0,1,0],[[a.x/8,a.z/8],[b.x/8,b.z/8],[b.x/8+.6,b.z/8],[a.x/8+.6,a.z/8]],[200,235,250,255]);
   for(const s of [-1,1]){const w0=[a.x+a.rx*s*(hw+.25),0,a.z+a.rz*s*(hw+.25)],w1=[b.x+b.rx*s*(hw+.25),0,b.z+b.rz*s*(hw+.25)];w0[1]=w1[1]=.12;beam(quad,Gp,w0,w1,.25,.22,gray(232));}}
  const R=RIVER;flat(gG,R.cx-R.hx+R.w/2+.4,R.cz-R.hz+R.w/2+.4,R.cx+R.hx-R.w/2-.4,R.cz+R.hz-R.w/2-.4,Y+.01,10);
  for(let k=0;k<26;k++){const tx=R.cx-R.hx+9+rnd()*(R.hx*2-18),tz=R.cz-R.hz+9+rnd()*(R.hz*2-18);tree(tx,tz,Y);}
  boxP(Gp,DOCK.x-2,0,DOCK.z-4,DOCK.x+1.2,Y+.2,DOCK.z+4,[180,140,100,255]);for(let k=0;k<5;k++)cyl(Gp,DOCK.x-1,Y+.2+k*.32,DOCK.z-3,.7,.7,.3,10,[[30,30,34,255],[240,90,40,255]][k%2]);
  cyl(Gp,DOCK.x-1.6,0,DOCK.z+3.6,.06,.06,2.6,5,gray(60));boxP(Gp,DOCK.x-1.6,2.1,DOCK.z+2.2,DOCK.x-1.5,2.7,DOCK.z+5,[15,74,90,255]);sign(Gs,'soak:tubes',[DOCK.x-1.47,2.15,DOCK.z+3.6],0,0,2.6,.5,[1,0,0]);
  sign(Gs,'soak:river',[R.cx,2.4,R.cz+R.hz+3],0,0,9,1.1,[0,0,1]);boxP(Gp,R.cx-4.8,2.3,R.cz+R.hz+2.9,R.cx+4.8,3.6,R.cz+R.hz+2.96,[15,106,90,255]);}
 // the slides: a tower with stairs and a deck, the flume (a U-shaped trough on posts), the splash pool, the name
 for(const sl of SLIDES){const t=sl.tower,col=[...sl.col,255],dk=sl.col.map(v=>v*.7|0).concat(255);
  for(const [sx,sz] of [[-3,-3],[3,-3],[-3,3],[3,3]])boxP(Gp,t.x+sx-.25,0,t.z+sz-.25,t.x+sx+.25,t.h+1.2,t.z+sz+.25,gray(220));
  for(let y=3;y<=t.h;y+=3)boxP(Gp,t.x-3.4,y-.2,t.z-3.4,t.x+3.4,y,t.z+3.4,[200,170,120,255]);cyl(Gp,t.x,t.h+1.2,t.z,4.6,.3,2.4,8,dk);
  for(let k=0;k<t.h;k+=.6){const a=k/t.h*Math.PI*6;boxP(Gp,t.x+Math.cos(a)*2.4-.4,k,t.z+Math.sin(a)*2.4-.4,t.x+Math.cos(a)*2.4+.4,k+.12,t.z+Math.sin(a)*2.4+.4,[200,170,120,255]);}
  const T=sl.T;for(let i=0;i<T.N;i++){const a=frame(T,i*T.ds),b=frame(T,(i+1)*T.ds),hw=1.1;if(sl.id==='monsoon'&&a.x<FUNNEL.x1-1&&a.x>FUNNEL.x0+1)continue;
   const P=(F,s,h)=>[F.x+F.rx*s+F.ux*h,F.y+F.uy*h,F.z+F.rz*s+F.uz*h],up=[a.ux,a.uy,a.uz];
   beam(quad,Gp,P(a,0,-.15),P(b,0,-.15),hw,.12,col,up);for(const s of [-1,1])beam(quad,Gp,P(a,s*hw,.35),P(b,s*hw,.35),.08,.45,col,up);
   if(i%6===0&&a.y>1.5)cyl(Gp,a.x,0,a.z,.18,.18,a.y-.3,6,gray(200));}
  const p=sl.pool;flat(gW,p[0],p[1],p[2],p[3],WATER_Y,8,[190,230,250,255]);for(const [x0,z0,x1,z1] of [[p[0]-.4,p[1],p[0],p[3]],[p[2],p[1],p[2]+.4,p[3]],[p[0],p[1]-.4,p[2],p[1]],[p[0],p[3],p[2],p[3]+.4]])boxP(Gp,x0,0,z0,x1,Y+.16,z1,gray(236));
  sign(Gs,'soak:'+sl.id,[t.x,2.6,t.z+3.3],0,0,6,.8,[0,0,1]);}
 // Mondo Monsoon's funnel: a big yellow trough lying on its side, wide end toward the tower
 {const Fn=FUNNEL,col=[250,190,40,255],in2=[240,150,30,255];for(let i=0;i<14;i++){const x0=Fn.x0+(Fn.x1-Fn.x0)*i/14,x1=Fn.x0+(Fn.x1-Fn.x0)*(i+1)/14,r0=Fn.r0+(Fn.r1-Fn.r0)*i/14,r1=Fn.r0+(Fn.r1-Fn.r0)*(i+1)/14;
   for(let j=0;j<12;j++){const a0=-1.55+3.1*j/12,a1=-1.55+3.1*(j+1)/12,P=(x,r,a)=>[x,Fn.base+r*(1-Math.cos(a)),Fn.z+r*Math.sin(a)];
    quad(Gp,P(x0,r0,a0),P(x0,r0,a1),P(x1,r1,a1),P(x1,r1,a0),[0,1,0],undefined,j%2?col:in2);quad(Gp,P(x0,r0+.15,a0),P(x1,r1+.15,a0),P(x1,r1+.15,a1),P(x0,r0+.15,a1),[0,-1,0],undefined,col);}
   if(i%3===0)for(const s of [-1,1])cyl(Gp,(x0+x1)/2,0,Fn.z+s*r0*.95,.2,.2,Fn.base+r0,6,gray(200));}}}

Object.assign(exports,{SOAK,GATE,WAVE,WATER_Y,RIVER,RIVER_T,DOCK,SLIDES,FUNNEL,RIDES,RINGS,LABELS,inside,depthAt,inWater,waveAt,crests,waveDepth,riverSdf,frame,sampleOpen,build,solids,dress});
