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

// ---------------------------------------------------------------- the coasters (Dec 24 rebuild)
// Built element by element like the real rides (coasterTrack.js: loops, rolls, dive loops, banked turns, helixes,
// round the riders' heartline). s = 0 at the station; ['lift',v] = the chain at v m/s. The order of the elements
// follows each ride's real layout; the shapes are fitted into each ride's own corner of the park.
const CT=require("src/engines/mw/coasterTrack.js");
const COASTERS=[
 // THE BEAST (wooden, 1979): first lift, the drop into the ravine, the long run through the woods with S-bends and
 // hills, the second lift and the 45 degree drop into the 540 degree helix, the run home.
 {id:'beast',name:'The Beast',area:'Rivertown',style:'wood',col:[150,112,74],train:[190,40,40],cars:6,start:[150,2,-1848],dir:[-1,0],heart:1.1,mu:.017,els:[
  ['s',8],['t',90,14,0],['lift',3.6],['climb',30,25,14],['lift',0],['s',4],['drop',30,40,20,34],['s',16],['hill',6,14,40],['s',10],['t',-20,80,10],['t',20,80,10],['s',6],
  ['t',90,30,22],['s',2],['t',90,30,22],['s',30],['hill',5,12,40],['s',20],['t',20,80,10],['t',-20,80,10],['s',30],
  ['t',-90,25,18],['s',2],['t',-90,25,18],['s',6],['lift',3.2],['climb',38,24,16],['lift',0],['s',4],['drop',22,45,18,30],['helix',540,20,-14,48],['lv',20],['s',80]]},
 // THE RACER (wooden, 1972): out and back, an 88 ft drop and camelbacks.
 {id:'racer',name:'The Racer',area:'Coney Mall',style:'wood',col:[238,232,220],train:[30,70,170],cars:5,start:[-250,2,-1840],dir:[0,-1],heart:1.1,mu:.016,els:[
  ['s',6],['lift',3.6],['climb',26,26,14],['lift',0],['s',2],['drop',25,40,18,30],['hill',14,28,30],['hill',9,24,28],['s',4],
  ['t',180,10,25],['s',4],['hill',8,22,28],['hill',5,18,26],['s',20]]},
 // ORION (B&M giga, 2020): 300 ft chain lift, 85 degree drop, the 202 ft high-banked turnaround, a speed hill, the
 // 147 ft camelback, the figure-8 helix that dives back under the lift, a left turn, the brakes. ~91 mph.
 {id:'orion',name:'Orion',area:'Area 72',style:'steel',col:[40,150,190],train:[230,230,235],cars:8,start:[-110,3,-2180],dir:[0,-1],heart:1.1,mu:.0085,els:[
  ['s',12],['lift',4.3],['climb',88,45,18],['lift',0],['s',4],['drop',86,85,26,52],['s',24],
  ['p',30,50],['s',58],['tp',90,30,72,30,0,'in'],['tp',90,30,72,0,-30,'out'],['s',30],['lv',50],['s',14],
  ['hill',17,24,60],['s',14],['hill',42,36,70],['s',10],
  ['p',18,40],['tp',200,22,68,18,0,'in'],['tp',160,22,68,0,-6,'out'],['lv',30],['tp',-150,24,66,-6,-10,'both'],['lv',30],['s',12],['t',-90,30,40],['s',20]]},
 // DIAMONDBACK (B&M hyper, 2009): 230 ft lift, 215 ft drop at 74 degrees, a camelback, the banked turnaround, camelbacks
 // back, the splashdown on its lake, the turn home. ~80 mph.
 {id:'diamondback',name:'Diamondback',area:'Rivertown',style:'steel',col:[46,112,92],train:[240,200,40],cars:8,splash:true,start:[150,3,-2262],dir:[0,-1],heart:1.1,mu:.009,els:[
  ['s',8],['lift',4.2],['climb',67,45,16],['lift',0],['s',2],['drop',64,74,24,46],['s',2],
  ['hill',38,40,40],['s',2],['tp',90,22,70,14,0,'in'],['tp',90,22,70,0,-14,'out'],['lv',30],['s',2],
  ['hill',30,34,44],['s',4],['hill',16,28,38],['s',8],['drop',3,10,30,40],['s',22],['hill',6,14,40],['s',2],['t',180,22,45],['s',2]]},
 // BANSHEE (B&M inverted, 2014): 167 ft lift, the twisting first drop, dive loop, vertical loop, zero-g roll, pretzel
 // knot (2 inversions), second vertical loop, inline twist = 7 inversions, back under its own lift. ~68 mph.
 {id:'banshee',name:'Banshee',area:'Action Zone',style:'steel',col:[120,50,160],train:[60,60,70],cars:7,invert:true,start:[-210,6,-2212],dir:[-1,0],heart:-1.3,mu:.01,els:[
  ['s',12],['lift',4.2],['climb',48,40,14],['lift',0],['s',4],
  ['tp',90,26,55,-10,-48,'both'],['s',10],['p',48,30],['s',22],
  ['dive',13,16,14],['lv',22],['s',30],['loop',14,6],['s',14],['t',-180,24,62],['s',6],
  ['zerog',34],['s',22],['t',-90,24,60],['s',10],
  ['dive',12,14,-14],['lv',22],['s',8],['immel',12,14,12],['lv',22],['s',6],['drop',28,40,18,28],['s',6],
  ['t',-90,24,60],['s',10],['loop',12,-6],['s',10],['twist',26],['s',8],['t',-90,50,55],['s',154],['t',-180,8,25],['s',1]]},
];
const sampleTrack=c=>CT.build(c),speedProfile=c=>CT.speeds(c.T,c),frameAt=CT.frame;
const tracks=COASTERS.map(c=>{const T=sampleTrack(c);const F0=frameAt(T,0);
 // the station: a platform box beside the start of the track (the side away from the track's right), the RIDE spot on it
 const back=frameAt(T,-12),fwd=frameAt(T,6),x0=Math.min(back.x,fwd.x)-4,x1=Math.max(back.x,fwd.x)+4,z0=Math.min(back.z,fwd.z)-4,z1=Math.max(back.z,fwd.z)+4;
 c.station={x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1)};
 const side=-1;c.entry={x:F0.x+F0.rx*side*4.6,z:F0.z+F0.rz*side*4.6,yaw:Math.atan2(-F0.rx*side,-F0.rz*side)};
 c.T=T;c.V=speedProfile(c);
 // the splash lake: where the track runs lowest on the way back (Diamondback)
 if(c.splash===true){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;let i=Math.floor(T.N*.6);while(i<T.N&&T.Y[i]>=2.7)i++;for(;i<T.N&&T.Y[i]<2.7;i++){x0=Math.min(x0,T.X[i]);x1=Math.max(x1,T.X[i]);z0=Math.min(z0,T.Z[i]);z1=Math.max(z1,T.Z[i]);}/* the first low run on the way back */c.splash=x1>x0||z1>z0?[x0-9,x1+9,z0-4,z1+4]:null;}
 return T;});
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
 // up I-71 between Cincinnati's edge and Kings Island (Dec 25): Montgomery and Blue Ash's subdivisions both sides, Blue Ash's
 // office parks east of the highway, the Mason exit's shopping and a gas station (mw/fill.js; Cincinnati's own map part
 // fills the land up to z -1300)
 if(x.fill){const F=x.fill,keep=x.keep;flat(gG,-300,-1700,236,-1300,-.03,10,gray(220));flat(gG,340,-1700,900,-1300,-.03,10,gray(220));
  F.town({x0:-300,z0:-1690,x1:236,z1:-1300},'suburb',keep);F.town({x0:560,z0:-1690,x1:900,z1:-1300},'suburb',keep);
  F.office(420,-1340,46,26,4);F.office(490,-1420,38,24,3);F.office(420,-1460,30,20,5);
  F.strip({x0:345,z0:-1620,x1:520,z1:-1540},'w',['fl:meijer','fl:homedepot']);F.gas(380,-1510,'fl:shell');F.strip({x0:120,z0:-1640,x1:236,z1:-1570},'e',['fl:skyline','fl:graeters','fl:cvs']);}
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
 // the coasters (Dec 24 rebuild): two rails, B&M's box spine on the steel ones (under the rails, or over them on the
 // inverted Banshee), ties, the chain + catwalk up each lift, and the supports. A support never passes through the
 // space the train and its riders sweep (owner: "on the Banshee you clip through the poles"): every column and arm is
 // tested against that space along the whole ride and moved to the other side, bent round, or left out.
 for(const c of COASTERS){const T=c.T,col=[...c.col,255],dark=c.col.map(v=>v*.7|0).concat(255),wood=c.style==='wood',inv=!!c.invert,N=T.N;
  const P=i=>{i=((i%N)+N)%N;return [T.X[i],T.Y[i],T.Z[i]];},U=i=>{i=((i%N)+N)%N;return [T.UX[i],T.UY[i],T.UZ[i]];},F=i=>{i=((i%N)+N)%N;return [T.FX[i],T.FY[i],T.FZ[i]];};
  const Rv=i=>{const f=F(i),u=U(i);return [f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]];};
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  // the swept space: the middle of the cars and riders at every metre, 1.7 m round it
  const eo=inv?-1.55:1.05,cell=new Map(),ck=(x,z)=>Math.floor(x/6)+','+Math.floor(z/6);
  for(let i=0;i<N;i++){const e=add(P(i),U(i),eo),k=ck(e[0],e[2]);let l=cell.get(k);if(!l)cell.set(k,l=[]);l.push(e);const t=P(i),k2=ck(t[0],t[2]);let l2=cell.get('t'+k2);if(!l2)cell.set('t'+k2,l2=[]);l2.push([t[0],t[1],t[2],i]);}
  const near=(x,z,pre)=>{const out=[];const cx=Math.floor(x/6),cz=Math.floor(z/6);for(let a2=-1;a2<=1;a2++)for(let b2=-1;b2<=1;b2++){const l=cell.get(pre+(cx+a2)+','+(cz+b2));if(l)out.push(...l);}return out;};
  // is the segment a-b clear of the train space (and of other parts of the track, skipping the piece it holds up)?
  const clear=(a,b,own)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.ceil(L/1.2));
   for(let k=0;k<=n;k++){const q=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,a[2]+(b[2]-a[2])*k/n];
    for(const e of near(q[0],q[2],''))if(Math.hypot(e[0]-q[0],e[1]-q[1],e[2]-q[2])<1.75)return false;
    for(const t of near(q[0],q[2],'t')){if(Math.abs(t[3]-own)<10||N-Math.abs(t[3]-own)<10)continue;if(Math.hypot(t[0]-q[0],t[1]-q[1],t[2]-q[2])<1.3)return false;}}
   return true;};
  // rails, spine, ties
  const ga=1.5;let pr=null;
  for(let s0=0;s0<=T.L+.01;s0+=ga){const i=Math.round(s0/T.ds)%N,p=P(i),u=U(i),r=Rv(i),f=F(i);const spD=inv?.55:-.55;
   const L=add(p,r,-.6),R=add(p,r,.6),SP=add(p,u,spD);
   if(pr){beam(quad,Gp,pr[0],L,.055,.055,gray(wood?110:205),u);beam(quad,Gp,pr[1],R,.055,.055,gray(wood?110:205),u);
    if(!wood)beam(quad,Gp,pr[2],SP,.28,.28,col,r);else beam(quad,Gp,pr[2],add(p,u,-.22),.5,.12,dark,u);}
   if(((s0/ga)|0)%2===0){if(wood)beam(quad,Gp,add(add(p,u,-.1),r,-.95),add(add(p,u,-.1),r,.95),.09,.06,dark,f);
    else{beam(quad,Gp,L,SP,.05,.05,col,f);beam(quad,Gp,R,SP,.05,.05,col,f);}}
   pr=[L,R,wood?add(p,u,-.22):SP];}
  // supports
  const every=wood?2.5:7;let made=0,skipped=0;
  for(let s0=6;s0<T.L-6;s0+=every){const i=Math.round(s0/T.ds)%N,p=P(i),u=U(i),r=Rv(i);if(p[1]<1.4)continue;
   const rh=Math.hypot(r[0],r[2])||1,rx=r[0]/rh,rz=r[2]/rh;
   if(wood){if(u[1]<.6)continue;const top=p[1]-.3,legs=[-1.5,1.5].map(o2=>[p[0]+rx*o2,p[2]+rz*o2]);
    if(!legs.every(([x,z])=>clear([x,.2,z],[x,top-.4,z],i))){skipped++;continue;}
    for(const [x,z] of legs)beam(quad,Gp,[x,0,z],[x,top,z],.12,.12,col);
    for(let y=2.6;y<top-.4;y+=3){beam(quad,Gp,[legs[0][0],y,legs[0][1]],[legs[1][0],y,legs[1][1]],.07,.07,col,[0,1,0]);beam(quad,Gp,[legs[0][0],y-2.4,legs[0][1]],[legs[1][0],Math.min(top-.4,y),legs[1][1]],.05,.05,col,[0,1,0]);}
    made++;continue;}
   const sp=inv?u:[-u[0],-u[1],-u[2]];// which way the spine faces
   if(sp[1]<-.55){// spine underneath: a column straight down to it, else a leg from one side bent in to it
    const A=add(p,sp,.85),h=A[1],rr=.28+h*.004;
    if(clear([A[0],.2,A[2]],[A[0],h-.6,A[2]],i)){cyl(Gp,A[0],0,A[2],rr*1.15,rr,h,8,col);made++;continue;}
    let ok=false;for(const sd of [1,-1]){const Q=[p[0]+rx*sd*3.4,h-1.8,p[2]+rz*sd*3.4];if(clear([Q[0],.2,Q[2]],Q,i)&&clear(Q,A,i)){cyl(Gp,Q[0],0,Q[2],rr*1.15,rr,Q[1],8,col);beam(quad,Gp,Q,A,rr*.8,rr*.8,col);ok=true;break;}}
    ok?made++:skipped++;continue;}
   if(sp[1]>.55){// spine on top (the inverted coaster): a column beside the train, up past the rail, an arm over to the spine
    const A=add(p,sp,.85),top=A[1]+1.3;let ok=false;
    for(const sd of [1,-1]){const Q=[p[0]+rx*sd*3.1,top,p[2]+rz*sd*3.1];if(clear([Q[0],.2,Q[2]],Q,i)&&clear(Q,A,i)){const rr=.32+top*.004;cyl(Gp,Q[0],0,Q[2],rr*1.15,rr,top,8,col);beam(quad,Gp,Q,A,rr*.85,rr*.85,col);ok=true;break;}}
    ok?made++:skipped++;continue;}}
  c.supports={made,skipped};
  // chain lift: the chain up the middle and a catwalk with a handrail on one side
  for(let i=0;i<N-2;i+=2){if(!(T.LIFT[i]>0))continue;const p=P(i),q=P(i+2),u=U(i),r=Rv(i);beam(quad,Gp,add(p,u,.04),add(q,u,.04),.13,.02,gray(40),u);
   if(!wood){const w0=add(add(p,r,1.35),u,-.25),w1=add(add(q,r,1.35),u,-.25);beam(quad,Gp,w0,w1,.35,.03,gray(150),u);beam(quad,Gp,add(add(p,r,1.68),u,.7),add(add(q,r,1.68),u,.7),.025,.025,gray(190),u);if(i%6===0)beam(quad,Gp,add(add(p,r,1.68),u,-.25),add(add(p,r,1.68),u,.7),.02,.02,gray(190),[1,0,0]);}}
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
  const i=Math.floor(((tr.s/T.ds)%T.N+T.N)%T.N);tr.v=c.V[i];tr.lift=T.LIFT[i]>0;tr.s+=tr.v*dt;
  if(c.splash){const F=frameAt(T,tr.s%T.L),[x0,x1,z0,z1]=c.splash;if(F.x>x0&&F.x<x1&&F.z>z0&&F.z<z1&&F.y<2.4)tr.splash=.9;}if(tr.splash>0)tr.splash-=dt;
  if(tr.s>=T.L){tr.s-=T.L;tr.laps++;tr.dwell=riding?0:6+Math.random()*8;return 'lap';}}
 function stepDrop(dt){const d=drop;d.t-=dt;if(d.phase==='load'){d.y=2;if(d.t<=0){d.phase='up';}}else if(d.phase==='up'){d.y+=7*dt;if(d.y>=88){d.y=88;d.phase='hold';d.t=2.5+Math.random()*2;}}
  else if(d.phase==='hold'){if(d.t<=0){d.phase='fall';d.v=0;}}else if(d.phase==='fall'){d.v+=9.81*dt;d.y-=d.v*dt;if(d.y<24){d.phase='brake';}}
  else if(d.phase==='brake'){d.v=Math.max(1.5,d.v-28*dt);d.y-=d.v*dt;if(d.y<=2){d.y=2;d.phase='load';d.t=6+Math.random()*4;return 'done';}}}
 // a car's pose: centre, forward, up (cars hang under the rail on an inverted coaster)
 function carPose(tr,k){const c=tr.c,F=frameAt(c.T,((tr.s-k*2.6)%c.T.L+c.T.L)%c.T.L),o=c.invert?-1.25:.62;return {x:F.x+F.ux*o,y:F.y+F.uy*o,z:F.z+F.uz*o,F};}
 return {trains,drop,stepTrain,stepDrop,carPose};}

Object.assign(exports,{SC,GZ,ROAD_Z,PARK,BOX,TOWER,DROP,NS,EW,HWY,REGIONS,AREAS,COASTERS,RIDES,RINGS,LABELS,inPark,insideFence,placeName,build,solids,dress,frameAt,makeRides,sampleTrack,speedProfile});
