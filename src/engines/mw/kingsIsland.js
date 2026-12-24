// KINGS ISLAND (Dec 24, owner: "we can add kings island outside cincinnati... make all of it realistic"): the real park in
// Mason, Ohio, ~24 miles up I-71 from downtown (here the highway is condensed to ~1.4 km, like I-74). Our own drawn version
// of its layout and real place names, no logos: the front gate at the south off Kings Island Dr, International Street
// running north to the Royal Fountain and the 1/3-scale Eiffel Tower (96 m), Coney Mall to the west (The Racer, out and
// back), Action Zone in the north-west (Banshee, the drop tower), Area 72 to the north (Orion, Flight of Fear's hangar),
// Rivertown to the east (Diamondback and its splash pond, The Beast through the woods). The tracks are our own shapes
// laid in each area's corner of the park. Ride: walk up to the station, RIDE (the day ticket bought at the gate covers it);
// the Eiffel Tower's elevator and the drop tower ride too.
// Map data (roads, regions, buildings, solids) is read by indy.js / city.js; dress() draws the park in world.js (zone 'n');
// makeRides() runs the trains, the drop tower and the rides in midwest.js.

const GZ=-1800;// the front gate line (turnstiles), the park north of it
const ROAD_Z=-1760;// Kings Island Dr
const SC=require("src/engines/mw/soakCity.js");// Soak City, the water park east of Rivertown
const PARK={x0:-470,x1:290,z0:-2600,z1:GZ};// inside the fence
const BOX={x0:-480,x1:300,z0:-2610,z1:-1700};// the region you can be in (park + gate plaza + parking)
const TOWER={x:0,z:-2050,h:96,base:20};// the Eiffel Tower (a third of the real one's 324 m with the antenna: 96 m)
const DROP={x:-160,z:-2170,h:96};// the drop tower (real one: 315 ft)
const FOUNT={x0:-14,x1:14,z0:-2012,z1:-1966};

const NS=[['I-71',288,ROAD_Z,-336],['',-20,ROAD_Z,ROAD_Z]];
const EW=[['Kings Island Dr',ROAD_Z,-20,288]];
const HWY=['I-71'];
const REGIONS=[{x0:262,x1:314,z0:-1790,z1:-360,name:'I-71',hwy:true},{...BOX,name:'Kings Island'},SC.SOAK];
const inPark=(x,z)=>x>BOX.x0&&x<BOX.x1&&z>BOX.z0&&z<BOX.z1||SC.inside(x,z);
const insideFence=(x,z)=>x>PARK.x0&&x<PARK.x1&&z>PARK.z0&&z<PARK.z1||SC.inside(x,z);

// the park's areas (map labels, the HUD place name)
const AREAS=[['International Street',-28,-1965,28,GZ],['Coney Mall',-300,-2130,-60,GZ],['Action Zone',-470,-2600,-170,-2140],['Area 72',-170,-2600,30,-2150],
 ['Rivertown',30,-2600,290,-1990],['Rivertown',60,-1990,290,GZ],['Royal Fountain',-60,-2130,60,-1960]];
function placeName(x,z){if(x>262&&x<314&&z>-1790&&z<-360)return 'I-71';if(SC.inside(x,z))return 'Kings Island · Soak City';if(!inPark(x,z))return null;if(z>GZ)return 'Kings Island · Front Gate';
 const a=AREAS.find(([,x0,z0,x1,z1])=>x>=x0&&x<x1&&z>=z0&&z<z1);return 'Kings Island · '+(a?a[0]:'the midway');}

// ---------------------------------------------------------------- buildings: gate booths, International Street, hangar
function build(ctx){const {blds,lots,plazas}=ctx;
 // the gate: two ticket booth buildings either side of the turnstiles
 blds.push({x0:-44,x1:-15,z0:GZ-6,z1:GZ+6,h:7,style:'brickTan',ki:'gate'},{x0:15,x1:44,z0:GZ-6,z1:GZ+6,h:7,style:'brickTan',ki:'gate'});
 // International Street: two rows of shop fronts facing the promenade
 const rows=[[-1960,-1922],[-1916,-1876],[-1870,-1814]],sty=['brickTan','stone','brick'];
 rows.forEach(([z0,z1],i)=>{blds.push({x0:-62,x1:-28,z0,z1,h:9+i*1.5,style:sty[i],shop:true,ki:'intl'});blds.push({x0:28,x1:62,z0,z1,h:10+(2-i)*1.5,style:sty[(i+1)%3],shop:true,ki:'intl'});});
 // Flight of Fear's hangar (Area 72), the coasters' stations
 blds.push({x0:40,x1:100,z0:-2250,z1:-2196,h:15,style:'concrete',lm:'fof'});
 lots.push({x0:-16,x1:272,z0:-1755,z1:-1706,cars:true});void plazas;SC.build(ctx);}// the front lot

// solids: the fence round the park with a gap at the gate (turnstile posts too close together for a car), the tower's
// feet, the fountain's basin, the drop tower, the coaster stations' platforms
function solids(){const box=[],F=(x0,z0,x1,z1,top=2.2,kind='fence')=>box.push({x0,x1,z0,z1,top,kind});
 F(PARK.x0,GZ-.3,-44,GZ+.3);F(44,GZ-.3,PARK.x1,GZ+.3);F(PARK.x0-.3,PARK.z0,PARK.x0+.3,GZ);F(PARK.x1-.3,PARK.z0,PARK.x1+.3,SC.GATE.z0);F(PARK.x1-.3,SC.GATE.z1,PARK.x1+.3,GZ);F(PARK.x0,PARK.z0-.3,PARK.x1,PARK.z0+.3);
 for(let x=-13;x<=13;x+=2)F(x-.15,GZ-.6,x+.15,GZ+.6,1.1,'post');
 const T=TOWER;for(const sx of [-1,1])for(const sz of [-1,1])F(T.x+sx*T.base-2.5,T.z+sz*T.base-2.5,T.x+sx*T.base+2.5,T.z+sz*T.base+2.5,9,'bldg');
 F(FOUNT.x0,FOUNT.z0,FOUNT.x1,FOUNT.z1,.6);
 F(DROP.x-2.6,DROP.z-2.6,DROP.x+2.6,DROP.z+2.6,96,'bldg');
 for(const c of COASTERS){const st=c.station;F(st.x0,st.z0,st.x1,st.z1,1.1,'fence');}
 box.push(...SC.solids());return box;}

// ---------------------------------------------------------------- the coasters: control points [x, height, z]
// Every track is a closed Catmull-Rom loop sampled each metre; s = 0 at the station. lift = the chain hill (control
// point indexes), brake = the run into the station. Speeds come from the energy (gravity + friction), never under 2.5 m/s.
const COASTERS=[
 {id:'beast',name:'The Beast',area:'Rivertown',style:'wood',col:[150,112,74],train:[190,40,40],cars:6,mu:.018,
  pts:[[150,2,-1848],[120,2,-1848],[106,2,-1862],[106,6,-1885],[106,18,-1912],[106,30,-1935],[107,24,-1950],[108,3,-1985],[104,6,-2010],[100,3,-2040],[104,10,-2070],[108,3,-2100],
   [104,5,-2130],[112,8,-2170],[135,4,-2206],[175,9,-2222],[220,4,-2220],[262,7,-2205],[276,4,-2170],[272,9,-2130],[276,4,-2095],[270,6,-2055],[272,22,-2010],[266,18,-1985],[250,6,-1960],
   [222,3,-1930],[196,10,-1915],[184,16,-1895],[196,13,-1876],[220,10,-1880],[230,7,-1902],[218,5,-1922],[196,4,-1918],[186,3,-1895],[198,2.5,-1870],[200,2,-1852],[180,2,-1846]],
  lift:[3,5],lift2:[21,22]},
 {id:'racer',name:'The Racer',area:'Coney Mall',style:'wood',col:[238,232,220],train:[30,70,170],cars:5,mu:.016,
  pts:[[-250,2,-1840],[-250,2,-1852],[-250,8,-1868],[-250,20,-1890],[-250,27,-1905],[-250,22,-1918],[-250,3,-1945],[-250,18,-1980],[-250,3,-2012],[-250,13,-2042],[-250,3,-2068],
   [-250,8,-2090],[-241,9,-2102],[-232,8,-2090],[-232,3,-2072],[-232,11,-2046],[-232,3,-2020],[-232,8,-1992],[-232,2.5,-1962],[-232,2,-1920],[-232,2,-1870],[-232,2,-1842],[-241,2,-1828]],
  lift:[2,4]},
 {id:'orion',name:'Orion',area:'Area 72',style:'steel',col:[40,150,190],train:[230,230,235],cars:8,mu:.009,
  pts:[[-110,3,-2180],[-110,3,-2196],[-110,20,-2212],[-110,55,-2248],[-110,91,-2286],[-110,86,-2300],[-110,45,-2322],[-110,4,-2350],[-110,30,-2392],[-110,60,-2420],[-110,30,-2448],[-110,4,-2478],
   [-108,20,-2516],[-100,35,-2556],[-90,36,-2578],[-70,30,-2560],[-68,4,-2500],[-70,30,-2445],[-70,4,-2405],[-70,18,-2365],[-70,3,-2330],[-70,10,-2290],[-70,4,-2250],[-70,4,-2205],[-70,3,-2180],[-90,3,-2164]],
  lift:[2,4]},
 {id:'diamondback',name:'Diamondback',area:'Rivertown',style:'steel',col:[46,112,92],train:[240,200,40],cars:8,mu:.009,
  pts:[[150,3,-2262],[150,3,-2276],[150,20,-2292],[150,48,-2322],[150,70,-2348],[150,66,-2360],[150,30,-2378],[150,3,-2400],[150,26,-2432],[150,50,-2452],[150,26,-2474],[150,3,-2496],
   [150,20,-2522],[152,34,-2540],[160,22,-2575],[175,20,-2588],[190,22,-2575],[192,3,-2545],[190,26,-2512],[190,3,-2476],[190,16,-2442],[190,1.6,-2405],[190,9,-2372],[190,3,-2340],[190,3,-2300],[190,3,-2270],[172,3,-2250]],
  lift:[2,4],splash:[180,200,-2420,-2390]},
 {id:'banshee',name:'Banshee',area:'Action Zone',style:'steel',col:[120,50,160],train:[60,60,70],cars:7,mu:.01,invert:true,
  pts:[[-210,6,-2212],[-226,6,-2214],[-248,16,-2216],[-276,36,-2218],[-296,51,-2220],[-310,46,-2228],[-322,12,-2252],[-346,6,-2286],[-390,22,-2300],[-424,34,-2322],[-440,12,-2366],[-442,8,-2420],
   [-420,24,-2470],[-386,30,-2540],[-340,12,-2570],[-290,8,-2556],[-246,24,-2512],[-232,18,-2460],[-258,8,-2412],[-300,18,-2382],[-330,10,-2342],[-312,8,-2296],[-276,7,-2262],[-246,6,-2240],[-222,6,-2226],[-206,6,-2220]],
  lift:[2,4]}];

// Catmull-Rom through the points (closed), then even samples every metre from the first point
function sampleTrack(c){const P=c.pts,n=P.length,raw=[];const cr=(a,b,d,e,t)=>{const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+d)*t+(2*a-5*b+4*d-e)*t2+(-a+3*b-3*d+e)*t3);};
 const seg=[];for(let i=0;i<n;i++){const a=P[(i-1+n)%n],b=P[i],d=P[(i+1)%n],e=P[(i+2)%n];for(let k=0;k<20;k++){const t=k/20;raw.push([cr(a[0],b[0],d[0],e[0],t),cr(a[1],b[1],d[1],e[1],t),cr(a[2],b[2],d[2],e[2],t)]);seg.push(i+t);}}
 raw.push(raw[0]);seg.push(n);
 const cum=[0];for(let i=1;i<raw.length;i++){const a=raw[i-1],b=raw[i];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));}
 const L=cum[cum.length-1],N=Math.max(8,Math.floor(L)),X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N),SG=new Float32Array(N);
 let j=0;for(let i=0;i<N;i++){const s=i*L/N;while(j<cum.length-2&&cum[j+1]<s)j++;const k=(s-cum[j])/((cum[j+1]-cum[j])||1),a=raw[j],b=raw[j+1];X[i]=a[0]+(b[0]-a[0])*k;Y[i]=Math.max(.6,a[1]+(b[1]-a[1])*k);Z[i]=a[2]+(b[2]-a[2])*k;SG[i]=seg[j]+(seg[j+1]-seg[j])*k;}
 return {X,Y,Z,SG,N,L,ds:L/N};}
// speeds along the track: chain lifts at 4 m/s, brakes for the last 30 m, energy elsewhere; dwell in the station
function speedProfile(c,T){const g=9.81,V=new Float32Array(T.N),inLift=i=>{const q=T.SG[i];return (c.lift&&q>=c.lift[0]&&q<c.lift[1])||(c.lift2&&q>=c.lift2[0]&&q<c.lift2[1]);};
 let E=.5*2*2+g*T.Y[0];for(let i=0;i<T.N;i++){const y=T.Y[i];if(inLift(i)){V[i]=c.id==='beast'&&c.lift2&&T.SG[i]>=c.lift2[0]?3.2:4;E=.5*V[i]*V[i]+g*y;continue;}
  E-=c.mu*g*T.ds;let v=Math.sqrt(Math.max(0,2*(E-g*y)));const vmin=c.lift&&T.SG[i]<c.lift[0]?5:2.5;// tyre drives push the train out of the station at 5 m/s
  if(v<vmin){v=vmin;E=.5*v*v+g*y;}V[i]=v;}
 const brake=Math.min(T.N-1,Math.round(30/T.ds));for(let k=0;k<brake;k++){const i=T.N-1-k;V[i]=Math.min(V[i],2+k*.25);}
 return V;}
// a frame along the track: forward, right, up (world up tilted with the slope; no banking)
function frameAt(T,s){const N=T.N,f=((s/T.ds)%N+N)%N,i=Math.floor(f),k=f-i,j=(i+1)%N,a=(i+N-1)%N,b=(j+1)%N;
 const x=T.X[i]+(T.X[j]-T.X[i])*k,y=T.Y[i]+(T.Y[j]-T.Y[i])*k,z=T.Z[i]+(T.Z[j]-T.Z[i])*k;
 let fx=T.X[b]-T.X[a],fy=T.Y[b]-T.Y[a],fz=T.Z[b]-T.Z[a];const fl=Math.hypot(fx,fy,fz)||1;fx/=fl;fy/=fl;fz/=fl;
 const h=Math.hypot(fx,fz)||1e-6,rx=-fz/h,rz=fx/h;// right: level, square to the track
 return {x,y,z,fx,fy,fz,rx,ry:0,rz,ux:-fx*fy/h,uy:h,uz:-fz*fy/h};}// up = right x forward: square to both, tilted back on a climb
const tracks=COASTERS.map(c=>{const T=sampleTrack(c);const F0=frameAt(T,0);
 // the station: a platform box beside the start of the track (the side away from the track's right), the RIDE spot on it
 const back=frameAt(T,-12),fwd=frameAt(T,6),x0=Math.min(back.x,fwd.x)-4,x1=Math.max(back.x,fwd.x)+4,z0=Math.min(back.z,fwd.z)-4,z1=Math.max(back.z,fwd.z)+4;
 c.station={x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1)};
 const side=-1;c.entry={x:F0.x+F0.rx*side*4.6,z:F0.z+F0.rz*side*4.6,yaw:Math.atan2(-F0.rx*side,-F0.rz*side)};
 c.T=T;c.V=speedProfile(c,T);return T;});
for(const c of COASTERS){// keep the station platform off the track itself: a thin strip on the entry side only
 const F0=frameAt(c.T,0),side=-1,along=Math.abs(F0.fx)>Math.abs(F0.fz);
 if(along){const z=F0.z+F0.rz*side*3.4;c.station={x0:F0.x-14,x1:F0.x+14,z0:Math.min(z,z+F0.rz*side*2)-.1,z1:Math.max(z,z+F0.rz*side*2)+.1,plat:true};}
 else{const x=F0.x+F0.rx*side*3.4;c.station={x0:Math.min(x,x+F0.rx*side*2)-.1,x1:Math.max(x,x+F0.rx*side*2)+.1,z0:F0.z-14,z1:F0.z+14,plat:true};}
 c.station.top=.9;}
// the other rides: the Eiffel Tower's elevator, the drop tower
const RIDES=[...COASTERS.map(c=>({id:c.id,name:c.name,kind:'coaster',x:c.entry.x,z:c.entry.z})),
 {id:'eiffel',name:'Eiffel Tower',kind:'tower',x:TOWER.x,z:TOWER.z+TOWER.base+3},{id:'drop',name:'Drop Tower',kind:'drop',x:DROP.x+4.5,z:DROP.z+4.5},...SC.RIDES];

// the park's walks for the crowd (rectangles walked round like a city block's sidewalk)
const RINGS=[{x0:-24,x1:24,z0:-1958,z1:-1806},{x0:-22,x1:22,z0:-2018,z1:-1962},{x0:-64,x1:64,z0:-2112,z1:-1962},{x0:-196,x1:-70,z0:-2120,z1:-1988},
 {x0:-280,x1:-200,z0:-2110,z1:-1830},{x0:70,x1:140,z0:-2110,z1:-1962},{x0:-170,x1:120,z0:-2190,z1:-2118},{x0:-300,x1:-170,z0:-2240,z1:-2130},{x0:120,x1:240,z0:-2260,z1:-2230},
 {x0:-60,x1:60,z0:-1796,z1:-1770},...SC.RINGS];

// ---------------------------------------------------------------- the look (world.js, zone 'n')
function beam(quad,g,a,b,hw,hh,col,up=[0,1,0]){let fx=b[0]-a[0],fy=b[1]-a[1],fz=b[2]-a[2];const fl=Math.hypot(fx,fy,fz);if(fl<1e-4)return;fx/=fl;fy/=fl;fz/=fl;
 let rx=fy*up[2]-fz*up[1],ry=fz*up[0]-fx*up[2],rz=fx*up[1]-fy*up[0];let rl=Math.hypot(rx,ry,rz);if(rl<1e-3){rx=1;ry=0;rz=0;rl=1;}rx/=rl;ry/=rl;rz/=rl;
 const ux=ry*fz-rz*fy,uy=rz*fx-rx*fz,uz=rx*fy-ry*fx,P=(p,sr,su)=>[p[0]+rx*sr*hw+ux*su*hh,p[1]+ry*sr*hw+uy*su*hh,p[2]+rz*sr*hw+uz*su*hh];
 const A=[P(a,-1,-1),P(a,1,-1),P(a,1,1),P(a,-1,1)],B=[P(b,-1,-1),P(b,1,-1),P(b,1,1),P(b,-1,1)];
 quad(g,A[3],A[2],B[2],B[3],[ux,uy,uz],undefined,col);quad(g,A[1],A[0],B[0],B[1],[-ux,-uy,-uz],undefined,col);quad(g,A[2],A[1],B[1],B[2],[rx,ry,rz],undefined,col);quad(g,A[0],A[3],B[3],B[0],[-rx,-ry,-rz],undefined,col);}
const LABELS=[['ki:gate','KINGS ISLAND','#1b2f6a','#ffd23a'],['ki:intl','INTERNATIONAL STREET','#1b2f6a','#ffffff'],['ki:exit','KINGS ISLAND EXIT 24','#1e6a3a','#ffffff'],['ki:mason','MASON · KINGS ISLAND','#1e6a3a','#ffffff'],
 ['ki:fof','FLIGHT OF FEAR','#101418','#3ad8ff'],['ki:soak','KINGS ISLAND PARKING','#1b2f6a','#ffffff'],['ki:tower','EIFFEL TOWER','#3a2a1c','#ffe1a0'],['ki:drop','DROP TOWER','#1a1a1a','#ff8a2a'],
 ...COASTERS.map(c=>['ki:'+c.id,c.name.toUpperCase(),'#141414','#'+c.col.map(v=>Math.min(255,v+60).toString(16).padStart(2,'0')).join('')]),
 ...['GIFTS','ICE CREAM','PIZZA','CANDY','PHOTOS','FUNNEL CAKES'].map((t,i)=>['ki:shop'+i,t,['#7a1f1f','#1f3f7a','#1f5a2f','#5a1f6a','#7a4a10','#0f5a5a'][i],'#fff4d6']),...SC.LABELS];
function dress(x){const {bk,Gp,Gs,flat,boxP,cyl,blob,quad,sign,tree,rnd,addBoard,ads}=x,gray=v=>[v,v,v,255],W=[255,255,255,255];
 const gG=bk('grass'),gP=bk('plaza'),gW=bk('water'),gA=bk('asphalt');
 // ground: grass under the park and along I-71 (Cincinnati's grass stops at the old box), plaza walks, the gate plaza
 flat(gG,240,-1800,340,-372,-.02,10,gray(225));flat(gG,BOX.x0,BOX.z0,BOX.x1,BOX.z1,-.015,10,gray(225));
 for(const r of RINGS)flat(gP,r.x0-4,r.z0-4,r.x1+4,r.z1+4,.02,6);
 flat(gP,-32,-1966,32,GZ,.025,6);flat(gP,-70,-2130,70,-1960,.025,6);flat(gP,-60,GZ,60,ROAD_Z+9,.02,6);
 // I-71: exit signs, a fence each side, a few trees and billboards
 cyl(Gp,301,0,-1500,.12,.12,6.2,6,gray(150));cyl(Gp,307,0,-1500,.12,.12,6.2,6,gray(150));boxP(Gp,300,3.6,-1500,308,6.4,-1499.92,[30,100,58,255]);sign(Gs,'ki:exit',[304,3.75,-1499.9],1,0,7.6,2.5,[0,0,1]);
 cyl(Gp,301,0,-900,.12,.12,6.2,6,gray(150));cyl(Gp,307,0,-900,.12,.12,6.2,6,gray(150));boxP(Gp,300,3.6,-900,308,6.4,-899.92,[30,100,58,255]);sign(Gs,'ki:mason',[304,3.75,-899.9],1,0,7.6,2.5,[0,0,1]);
 for(const fx of [266,310]){for(let z=-1780;z<-380;z+=4)boxP(Gp,fx-.06,0,z,fx+.06,1.3,z+.12,[110,90,70,255]);boxP(Gp,fx-.02,1,-1780,fx+.02,1.03,-380,gray(150));}
 for(let z=-1760;z<-420;z+=34+rnd()*40)tree(rnd()<.5&&z<-812?262-rnd()*4:314+rnd()*4,z,0);
 for(let i=0;i<3&&ads&&ads.length;i++){const z=-600-i*380,bx=322;cyl(Gp,bx,0,z-3,.25,.25,8,6,gray(90));cyl(Gp,bx,0,z+3,.25,.25,8,6,gray(90));addBoard([bx,8,z],[-1,0,0],12,6.75,ads[(i*5+2)%ads.length]);}
 // the fence round the park (green railings), the gate arch with its sign both ways, turnstiles
 const green=[40,80,52,255];const rail=(x0,z0,x1,z1)=>{const al=Math.abs(x1-x0)>Math.abs(z1-z0),L=al?Math.abs(x1-x0):Math.abs(z1-z0);for(let k=0;k<=L;k+=3){const px=al?Math.min(x0,x1)+k:x0,pz=al?z0:Math.min(z0,z1)+k;boxP(Gp,px-.07,0,pz-.07,px+.07,2.2,pz+.07,green);}
  for(const y of [.4,1.2,2.1])al?boxP(Gp,Math.min(x0,x1),y,z0-.03,Math.max(x0,x1),y+.05,z0+.03,green):boxP(Gp,x0-.03,y,Math.min(z0,z1),x0+.03,y+.05,Math.max(z0,z1),green);};
 rail(PARK.x0,GZ,-44,GZ);rail(44,GZ,PARK.x1,GZ);rail(PARK.x0,PARK.z0,PARK.x0,GZ);rail(PARK.x1,PARK.z0,PARK.x1,SC.GATE.z0);rail(PARK.x1,SC.GATE.z1,PARK.x1,GZ);rail(PARK.x0,PARK.z0,PARK.x1,PARK.z0);
 for(const sx of [-1,1]){boxP(Gp,sx*15-.6,0,GZ-.6,sx*15+.6,11,GZ+.6,[230,224,210,255]);blob(Gp,sx*15,11.6,GZ,1.1,[210,170,60,255],.8);}
 boxP(Gp,-15,8.4,GZ-.5,15,11,GZ+.5,[27,47,106,255]);sign(Gs,'ki:gate',[0,8.6,GZ+.52],1,0,26,2.2,[0,0,1]);sign(Gs,'ki:gate',[0,8.6,GZ-.52],-1,0,26,2.2,[0,0,-1]);
 for(let xx=-13;xx<=13;xx+=2){boxP(Gp,xx-.15,0,GZ-.6,xx+.15,1.05,GZ+.6,gray(170));boxP(Gp,xx+.15,.8,GZ-.05,xx+.9,.86,GZ+.05,gray(200));}
 // the lot's sign at Kings Island Dr
 cyl(Gp,30,0,ROAD_Z+8,.15,.15,4,6,gray(150));boxP(Gp,26,2.5,ROAD_Z+8,34,4.2,ROAD_Z+8.08,[27,47,106,255]);sign(Gs,'ki:soak',[30,2.6,ROAD_Z+8.1],1,0,7.6,1.4,[0,0,1]);
 // International Street: the arch sign at its south end, lamp posts, planters, shop signs on every front
 boxP(Gp,-24,6.8,-1806.4,24,8.2,-1805.6,[27,47,106,255]);sign(Gs,'ki:intl',[0,6.9,-1805.58],1,0,30,1.2,[0,0,1]);for(const sx of [-1,1])boxP(Gp,sx*24-.3,0,-1806.3,sx*24+.3,8.2,-1805.7,[230,224,210,255]);
 for(let z=-1955;z<-1810;z+=14)for(const sx of [-1,1]){const lx=sx*22;cyl(Gp,lx,0,z,.09,.09,4,6,[30,40,36,255]);blob(Gp,lx,4.2,z,.35,[255,240,200,255],1);boxP(Gp,sx*11-1,0,z-1,sx*11+1,.6,z+1,[150,90,60,255]);blob(Gp,sx*11,1,z,.9,[60,120,50,255],.7);}
 [[-1941,'-'],[-1896,'-'],[-1842,'-']].forEach(([z],i)=>{sign(Gs,'ki:shop'+(i*2),[-27.9,5.2,z],0,1,9,1.1,[1,0,0]);sign(Gs,'ki:shop'+(i*2+1),[27.9,5.2,z],0,-1,9,1.1,[-1,0,0]);});
 // the Royal Fountain: a long pool, low stone rim, jets
 flat(gW,FOUNT.x0+.4,FOUNT.z0+.4,FOUNT.x1-.4,FOUNT.z1-.4,.35,8);for(const [x0,z0,x1,z1] of [[FOUNT.x0,FOUNT.z0,FOUNT.x1,FOUNT.z0+.4],[FOUNT.x0,FOUNT.z1-.4,FOUNT.x1,FOUNT.z1],[FOUNT.x0,FOUNT.z0,FOUNT.x0+.4,FOUNT.z1],[FOUNT.x1-.4,FOUNT.z0,FOUNT.x1,FOUNT.z1]])boxP(Gp,x0,0,z0,x1,.6,z1,gray(205));
 for(let z=FOUNT.z0+4;z<FOUNT.z1-3;z+=4)for(const sx of [-6,0,6]){const h=sx===0?4.5:2.6;cyl(Gp,sx,.35,z,.12,.05,h,6,[220,236,255,255],{cap:false});blob(Gp,sx,.35+h,z,.35,[230,240,255,255],.6);}
 // the Eiffel Tower: four lattice legs to the first deck (19 m), the second (38 m), the top (88 m), the antenna to 96 m
 {const T=TOWER,br=[106,82,60,255],dk=[86,64,46,255],lv=[[T.base,0],[11,19],[5.6,38],[1.4,86]];
  for(const sx of [-1,1])for(const sz of [-1,1]){for(let i=0;i+1<lv.length;i++){const [r0,y0]=lv[i],[r1,y1]=lv[i+1],w=i===0?1.1:i===1?.8:.5;
    for(const o of [[-1,-1],[1,-1],[1,1],[-1,1]]){const a=[T.x+sx*r0+o[0]*w,y0,T.z+sz*r0+o[1]*w],b=[T.x+sx*r1+o[0]*w*.7,y1,T.z+sz*r1+o[1]*w*.7];beam(quad,Gp,a,b,.18,.18,br);}
    // X bracing between the leg's corner columns, every few metres
    const st=i===2?8:4.5;for(let y=y0;y<y1-1;y+=st){const k0=(y-y0)/(y1-y0),k1=Math.min(1,(y+st-y0)/(y1-y0)),r=k=>r0+(r1-r0)*k,yy=k=>y0+(y1-y0)*k;
     beam(quad,Gp,[T.x+sx*(r(k0)+w),yy(k0),T.z+sz*(r(k0)-w)],[T.x+sx*(r(k1)-w),yy(k1),T.z+sz*(r(k1)+w)],.08,.08,dk);beam(quad,Gp,[T.x+sx*(r(k0)-w),yy(k0),T.z+sz*(r(k0)+w)],[T.x+sx*(r(k1)+w),yy(k1),T.z+sz*(r(k1)-w)],.08,.08,dk);}}}
  // the big arches between the legs at the base, the decks (open frame with a floor), the top cabin and antenna
  for(const [ax,az,bx,bz] of [[-1,1,1,1],[-1,-1,1,-1],[-1,-1,-1,1],[1,-1,1,1]]){let p=null;for(let k=0;k<=12;k++){const t=k/12,y=13*Math.sin(Math.PI*t)*.9+1,qx=T.x+(ax+(bx-ax)*t)*T.base*.82,qz=T.z+(az+(bz-az)*t)*T.base*.82,q=[qx,y,qz];if(p)beam(quad,Gp,p,q,.22,.3,br);p=q;}}
  for(const [r,y] of [[13,19],[6.6,38]]){boxP(Gp,T.x-r,y-.6,T.z-r,T.x+r,y,T.z+r,dk);for(const sx of [-1,1]){boxP(Gp,T.x-r,y,T.z+sx*r-.05,T.x+r,y+1.1,T.z+sx*r+.05,br);boxP(Gp,T.x+sx*r-.05,y,T.z-r,T.x+sx*r+.05,y+1.1,T.z+r,br);}}
  boxP(Gp,T.x-2.2,84,T.z-2.2,T.x+2.2,88,T.z+2.2,[200,170,120,255]);cyl(Gp,T.x,88,T.z,.35,.12,8,6,[220,60,50,255]);blob(Gp,T.x,96.2,T.z,.4,[255,80,60,255],1);
  // the elevator shaft up the middle, a sign at the base
  boxP(Gp,T.x-1.4,0,T.z-1.4,T.x+1.4,84,T.z+1.4,[70,60,52,255]);boxP(Gp,T.x-3,2.6,T.z+T.base+1.5,T.x+3,3.8,T.z+T.base+1.58,[58,42,28,255]);sign(Gs,'ki:tower',[T.x,2.65,T.z+T.base+1.6],1,0,5.6,1,[0,0,1]);}
 // the drop tower: a tall white mast, the gondola ring is drawn live (it moves)
 {const D=DROP;cyl(Gp,D.x,0,D.z,2.2,1.7,D.h,14,[236,236,232,255]);for(let y=6;y<D.h;y+=6)cyl(Gp,D.x,y,D.z,2.3,2.3,.4,14,[230,110,40,255],{cap:false});blob(Gp,D.x,D.h,D.z,1.9,[230,110,40,255],.7);
  boxP(Gp,D.x+3,2.4,D.z+5.2,D.x+8,3.4,D.z+5.28,[26,26,26,255]);sign(Gs,'ki:drop',[D.x+5.5,2.45,D.z+5.3],1,0,4.6,.9,[0,0,1]);}
 // Flight of Fear's hangar sign, the pond under Diamondback's last valley
 sign(Gs,'ki:fof',[70,10,-2195.9],1,0,24,2.4,[0,0,1]);
 for(const c of COASTERS)if(c.splash){const [x0,x1,z0,z1]=c.splash;flat(gW,x0,z0,x1,z1,.2,8);boxP(Gp,x0-.4,0,z0-.4,x1+.4,.5,z0,gray(150));boxP(Gp,x0-.4,0,z1,x1+.4,.5,z1+.4,gray(150));}
 // the coasters: rails, ties, a spine on the steel ones, supports (wooden bents with cross bracing / steel columns),
 // the station roof over the platform, a sign
 for(const c of COASTERS){const T=c.T,col=[...c.col,255],dark=c.col.map(v=>v*.7|0).concat(255),wood=c.style==='wood',ga=wood?2:2,lift=c.lift;
  let pr=null;for(let s=0;s<=T.L+.01;s+=ga){const F=frameAt(T,s%T.L),up=[F.ux,F.uy,F.uz],o=c.invert?-1:1;
   const L=[F.x-F.rx*.62,F.y,F.z-F.rz*.62],R=[F.x+F.rx*.62,F.y,F.z+F.rz*.62];
   if(pr){beam(quad,Gp,pr[0],L,.06,.06,gray(wood?120:200),up);beam(quad,Gp,pr[1],R,.06,.06,gray(wood?120:200),up);if(!wood)beam(quad,Gp,pr[2],[F.x-F.ux*.55,F.y-F.uy*.55,F.z-F.uz*.55],.22,.22,col,up);}
   if(wood)beam(quad,Gp,[F.x-F.rx*.9,F.y-.12,F.z-F.rz*.9],[F.x+F.rx*.9,F.y-.12,F.z+F.rz*.9],.1,.06,dark,[F.fx,F.fy,F.fz]);
   else if(((s/ga)|0)%2===0)beam(quad,Gp,[F.x-F.rx*.7,F.y-.1,F.z-F.rz*.7],[F.x+F.rx*.7,F.y-.1,F.z+F.rz*.7],.06,.06,col,[F.fx,F.fy,F.fz]);
   pr=[L,R,[F.x-F.ux*.55,F.y-F.uy*.55,F.z-F.uz*.55]];void o;
   // supports
   if(wood&&((s/ga)|0)%2===0&&F.y>1.2){const top=F.y-.2;for(const sr of [-1.4,1.4])beam(quad,Gp,[F.x+F.rx*sr,0,F.z+F.rz*sr],[F.x+F.rx*sr,top,F.z+F.rz*sr],.11,.11,col);
    for(let y=2.5;y<top;y+=3){beam(quad,Gp,[F.x-F.rx*1.4,y,F.z-F.rz*1.4],[F.x+F.rx*1.4,y,F.z+F.rz*1.4],.06,.06,col,[0,0,1]);beam(quad,Gp,[F.x-F.rx*1.4,y-2.5,F.z-F.rz*1.4],[F.x+F.rx*1.4,Math.min(top,y),F.z+F.rz*1.4],.05,.05,col,[F.fx,0,F.fz]);}}
   else if(!wood&&((s/ga)|0)%6===0&&F.y>2){const topY=c.invert?F.y+2.2:F.y-.8;cyl(Gp,F.x,0,F.z,.45,.4,topY,8,col);if(c.invert)beam(quad,Gp,[F.x,topY,F.z],[F.x,F.y,F.z],.2,.2,col);}}
  // chain lift: a dark strip up the middle of the lift hill
  if(lift){const SG=T.SG;for(let i=0;i<T.N;i+=2){if(SG[i]<lift[0]||SG[i]>=lift[1])continue;const F=frameAt(T,i*T.ds),G=frameAt(T,(i+2)*T.ds);beam(quad,Gp,[F.x,F.y+.03,F.z],[G.x,G.y+.03,G.z],.12,.02,gray(40),[F.ux,F.uy,F.uz]);}}
  // station: a platform beside the track, a roof over both, a sign
  const st=c.station,F0=frameAt(T,0);boxP(Gp,st.x0,0,st.z0,st.x1,.9,st.z1,gray(170));
  const rx0=Math.min(st.x0,F0.x-2),rx1=Math.max(st.x1,F0.x+2),rz0=Math.min(st.z0,F0.z-2),rz1=Math.max(st.z1,F0.z+2);
  for(const [px,pz] of [[rx0,rz0],[rx1,rz0],[rx0,rz1],[rx1,rz1]])boxP(Gp,px-.15,0,pz-.15,px+.15,4.2,pz+.15,dark);boxP(Gp,rx0-.6,4.2,rz0-.6,rx1+.6,4.6,rz1+.6,col);
  {const e=c.entry,nx=Math.sin(e.yaw),nz=Math.cos(e.yaw);cyl(Gp,e.x-nx*1.5,0,e.z-nz*1.5,.08,.08,3,6,gray(60));boxP(Gp,e.x-nx*1.5-.04,2.2,e.z-nz*1.5-.04,e.x-nx*1.5+.04,3,e.z-nz*1.5+.04,gray(60));
   sign(Gs,'ki:'+c.id,[e.x-nx*1.4,2.2,e.z-nz*1.4],0,0,Math.min(8,c.name.length*.7+1.4),.8,[-nx,0,-nz]);sign(Gs,'ki:'+c.id,[e.x-nx*1.6,2.2,e.z-nz*1.6],0,0,Math.min(8,c.name.length*.7+1.4),.8,[nx,0,nz]);}}
 // the woods The Beast runs through (Rivertown), trees round the edges of the park, flower beds by the tower
 const nearTrack=(px,pz,m)=>{for(const c of COASTERS){const T=c.T;for(let i=0;i<T.N;i+=3)if(Math.abs(T.X[i]-px)<m&&Math.abs(T.Z[i]-pz)<m)return true;}return false;};
 for(let k=0;k<420;k++){const px=86+rnd()*200,pz=-2240+rnd()*420;if(px<140&&pz>-1975&&pz<-1900)continue;if(pz>SC.GATE.z0-4&&pz<SC.GATE.z1+4&&px>150)continue;// the walk to Soak City
if(nearTrack(px,pz,4.5))continue;tree(px,pz,0);}
 for(let k=0;k<220;k++){const e=rnd(),px=e<.5?PARK.x0+3+rnd()*(PARK.x1-PARK.x0-6):(rnd()<.5?PARK.x0+2+rnd()*6:PARK.x1-2-rnd()*6),pz=e<.5?(rnd()<.5?PARK.z0+2+rnd()*6:GZ-3-rnd()*5):PARK.z0+rnd()*(GZ-PARK.z0);
  if(Math.abs(px)<70&&pz>-2140)continue;if(nearTrack(px,pz,5))continue;tree(px,pz,0);}
 for(const sx of [-1,1])for(const sz of [-1,1])for(let k=0;k<6;k++)blob(Gp,TOWER.x+sx*(30+rnd()*12),.3,TOWER.z+sz*(20+rnd()*12),.8,[[200,40,60,255],[240,200,40,255],[150,60,190,255]][k%3],.4);
 SC.dress({...x,beam});}

// ---------------------------------------------------------------- live: trains, the drop tower's gondola, riding
function makeRides(){const trains=COASTERS.map(c=>({c,s:0,v:0,dwell:2+Math.random()*8,laps:0,splash:0}));
 const drop={y:2,v:0,phase:'load',t:4};
 function stepTrain(tr,dt,riding){const c=tr.c,T=c.T;if(tr.dwell>0){tr.dwell-=dt;tr.v=0;return;}
  const i=Math.floor(((tr.s/T.ds)%T.N+T.N)%T.N);tr.v=c.V[i];tr.s+=tr.v*dt;
  if(c.splash){const F=frameAt(T,tr.s%T.L),[x0,x1,z0,z1]=c.splash;if(F.x>x0&&F.x<x1&&F.z>z0&&F.z<z1&&F.y<2.4)tr.splash=.9;}if(tr.splash>0)tr.splash-=dt;
  if(tr.s>=T.L){tr.s-=T.L;tr.laps++;tr.dwell=riding?0:6+Math.random()*8;return 'lap';}}
 function stepDrop(dt){const d=drop;d.t-=dt;if(d.phase==='load'){d.y=2;if(d.t<=0){d.phase='up';}}else if(d.phase==='up'){d.y+=7*dt;if(d.y>=88){d.y=88;d.phase='hold';d.t=2.5+Math.random()*2;}}
  else if(d.phase==='hold'){if(d.t<=0){d.phase='fall';d.v=0;}}else if(d.phase==='fall'){d.v+=9.81*dt;d.y-=d.v*dt;if(d.y<24){d.phase='brake';}}
  else if(d.phase==='brake'){d.v=Math.max(1.5,d.v-28*dt);d.y-=d.v*dt;if(d.y<=2){d.y=2;d.phase='load';d.t=6+Math.random()*4;return 'done';}}}
 // a car's pose: centre, forward, up (cars hang under the rail on an inverted coaster)
 function carPose(tr,k){const c=tr.c,F=frameAt(c.T,((tr.s-k*2.6)%c.T.L+c.T.L)%c.T.L),o=c.invert?-1.25:.62;return {x:F.x+F.ux*o,y:F.y+F.uy*o,z:F.z+F.uz*o,F};}
 return {trains,drop,stepTrain,stepDrop,carPose};}

Object.assign(exports,{SC,GZ,ROAD_Z,PARK,BOX,TOWER,DROP,NS,EW,HWY,REGIONS,AREAS,COASTERS,RIDES,RINGS,LABELS,inPark,insideFence,placeName,build,solids,dress,frameAt,makeRides,sampleTrack,speedProfile});
