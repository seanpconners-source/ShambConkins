"use strict";
// City game: the road from Cincinnati to Indianapolis and the Indy side of the map (owner, Dec 21: "make a long(ish) road
// from Cincinnati to Indianapolis. Make downtown Indy, my house, my work Unlimited Savory Systems"). Condensed like the
// Cincinnati map: I-74 leaves downtown Cincinnati past 9th & Central and runs ~4 km north through farm country into
// Indianapolis on Meridian Street. Downtown Indy = the real mile-square streets in the real order (West St .. East St,
// North St .. South St), Monument Circle where Meridian meets Market (the Soldiers' and Sailors' Monument), the
// Statehouse, Union Station, the fieldhouse and the stadium, the blue glass hotel by the river. North up Meridian to the
// White River = HOME (the owner's house, a wooded lot; NO address anywhere in the game, it is just "Home"); west on I-65
// to Whitestown's business park = UNLIMITED SAVORY SYSTEMS (the owner's work). Hand-placed from public knowledge and the
// owner's own photos/plans (kept off the repo). Pure data, no DOM; city.js merges it into the map.
const AIRS=require("src/engines/mw/airports.js");/* the airports (CVG, Lunken, IND, Gary): their roads, boxes, highways in */const CHI=require("src/engines/mw/chicago.js");const KI=require("src/engines/mw/kingsIsland.js");const OTR=require("src/engines/mw/otr.js");const EE=require("src/engines/mw/eastEnd.js");/* the East End along Kellogg Ave */// Over-the-Rhine + the West End (Union Terminal)// Kings Island + I-71 (mw/kingsIsland.js)// the road on to Gary and Chicago (merged in below)
const CINCY={x0:-330,x1:1090,z0:-378,z1:800};// the old map (everything else is 'north')
const MER=-4142;// Meridian St (the middle of downtown Indy)
const XS=[['West St',-4430],['Senate Ave',-4358],['Capitol Ave',-4286],['Illinois St',-4214],['Meridian St',MER],['Pennsylvania St',-4070],['Delaware St',-3998],['Alabama St',-3926],['East St',-3854]];
const ZS=[['North St',-2502],['Michigan St',-2418],['New York St',-2334],['Ohio St',-2250],['Market St',-2166],['Washington St',-2082],['Maryland St',-1998],['Georgia St',-1914],['South St',-1830]];
const IX0=-4430,IX1=-3854,IZ0=-2502,IZ1=-1830;
// I-74 (owner, Dec 25: "Al the cities need to be laid out like they are on a real.map relative to eachother"): for real,
// Indianapolis is 160 km WEST-north-west of Cincinnati (bearing -62 deg) and Chicago 265 km NNW of Indy; this side of
// the map was first laid out due north of Cincinnati and has been moved over by SHIFT (Kings Island, I-71 stay put).
// I-74 now leaves 9th St north through the gap between the western hills and the basin's north hills, sweeps west past
// the farm towns in long curves and comes into downtown Indy from the east on Washington St (the I74 path below).
const SHIFT=[-3542,2470];
const I74X=-600,I74Z0=-560,ZWASH=-2082,I74E=IX1+80;// the stub north of 9th St's corner; Washington St's end east of East St
const CIRCLE={x:MER,z:-2166,r:30,ring:44};// Monument Circle: the monument's plaza (r) inside the ring road (ring)
const PERRY=-5842;// Fieldstone Dr (Whitestown), the plant's side street
// THE NORTH SIDE, laid out from the owner's map + aerial screenshots (Dec 21, "line up to the aerials... as close to real
// life as possible"): true north, real metres. Keystone Ave (x = MER, it carries on from Meridian St north of downtown),
// E 80th St (z = Z80) east to White River Dr; Home on the east side of White River Dr facing west, woods behind it down
// to the White River (here ~200 m wide, flowing north); the side streets, Beach Ave and E 78th St to the south; Solana
// at the Crossings 900 m south off Solana Dr (Solana Way and Solana Pl, the lake, the woods down to the river); Union
// Chapel Rd and the ball fields north of 80th. Lake Clearwater is ~2.5 km away for real (across the river off 82nd St):
// here E 82nd St is the first street north and crosses the river on a bridge, so the trip is shorter, but the complex
// itself is laid out to its aerial (buildings at their real angles, the lane, the pool, the river behind it).
const Z80=-3530,X_=xr=>MER+xr,Z_=zr=>Z80+zr;
const WRD=X_(290),Z82=Z_(-250),ZA=Z_(100),ZB=Z_(205),ZBEACH=Z_(306),Z78=Z_(420),ZSPL=Z_(802),ZSWAY=Z_(900);
const XUCR=X_(85),XSIDE=X_(172),XTEMPLE=X_(180),XN250=X_(250),XSOLDR=X_(85),XSTUB=X_(44),XE205=X_(360),XSPL_E=X_(210),XSWAY_E=X_(212);
const LC_O=[X_(999),Z_(-490)],XCL=LC_O[0]-27.2,ZCL_N=LC_O[1]+62.9;// Lake Clearwater's origin (where its lane meets Clearwater Ln)

const NS=[
 ['I-74',I74X,I74Z0,-336],['',I74E,ZWASH,ZWASH],['',-1960,-1112,-1112],// + the end of Perfect North's road (the lot)// I-74's two ends (the road between is the I74 path below)
 ...XS.filter(([n])=>n!=='Meridian St').map(([n,x])=>[n,x,IZ0,IZ1]),
 ['Meridian St',MER,-2082,IZ1],['Meridian St',MER,IZ0,-2250],['Keystone Ave',MER,Z82,IZ0],
 ['Union Chapel Rd',XUCR,Z82,Z80],['White River Dr',WRD,Z80,Z78],['',XSIDE,Z80,ZA],['N Temple Ave',XTEMPLE,ZB,Z78],['',XN250,ZBEACH,Z78],
 ['Solana Dr',XSOLDR,Z78,ZSWAY],['Clearwater Ln',XCL,Z82,ZCL_N],
 // dead ends (one node each, no segment): the side streets stop short of Keystone, Solana Pl / Solana Way curve away
 ['',XSTUB,ZA,ZA],['',XSTUB,ZB,ZB],['',XSTUB,ZBEACH,ZBEACH],['',XE205,ZB,ZB],['',XSPL_E,ZSPL,ZSPL],['',XSWAY_E,ZSWAY,ZSWAY],['',XCL+120,Z82,Z82],
 ['Fieldstone Dr',PERRY,-2930,-2418],['Park Dr',-5622,-2930,-2690],
 ...CHI.NS,...KI.NS,...OTR.NS,...EE.NS,...AIRS.LIST.flatMap(a=>a.roads?a.roads.NS:[])];
const EW=[
 ['',-1112,-1960,-1960],// Perfect North's lot (the end of Perfect Place)
 ...ZS.filter(([n])=>n!=='Market St').map(([n,z])=>[n,z,IX0,IX1]),
 ['',I74Z0,I74X,I74X],['Washington St',ZWASH,IX1,I74E],// on east of East St: where I-74 comes in
 ['Market St',-2166,-4286,-4214],['Market St',-2166,-4070,IX1],
 ['I-65',-2418,CHI.HX,IX0],
 ['E 82nd St',Z82,MER,XCL+120],['E 80th St',Z80,MER,WRD],['',ZA,XSTUB,WRD],['',ZB,XSTUB,XE205],['Beach Ave',ZBEACH,XSTUB,WRD],['E 78th St',Z78,MER,WRD],
 ['Solana Pl',ZSPL,XSOLDR,XSPL_E],['Solana Way',ZSWAY,XSOLDR,XSWAY_E],
 ['Whitestown Pkwy',-2930,PERRY,-5622],['Perry Blvd',-2690,PERRY,-5622],
 ...CHI.EW,...KI.EW,...OTR.EW,...EE.EW,...AIRS.LIST.flatMap(a=>a.roads?a.roads.EW:[])];
const HWY=new Set(['I-74','I-65',...CHI.HWY,...KI.HWY]);

// where you can be (the edge walls fill everything else in WORLD)
// Riverpointe (Mom & Dad's complex, Dayton KY) at its real size, south of the river past the old box's east end
const RIVERPOINTE={x0:880,x1:1300,z0:612,z1:1012,name:'Riverpointe'};
// highway CURVES (owner, Dec 24: "The highways tend to just turn 90 degrees suddenly... make the highways more realistic"):
// at each corner the two straight legs stop R metres short and a circular arc joins them (city.js buildRoads rewires the
// road graph; arcs are segments with dir 'd'). [corner x, corner z, R, leg A direction, leg B direction, name]
const CORNERS=[[I74X,-336,120,[0,-1],[1,0],'I-74'],[CHI.HX,-2418,150,[0,-1],[1,0],'I-65'],[CHI.HX,CHI.ZT,95,[0,1],[-1,0],'I-65'],
 [CHI.XR,CHI.ZT,300,[1,0],[0,-1],'Dan Ryan Expy'],[288,-1760,200,[0,1],[-1,0],'I-71']];// (the Dan Ryan into Congress Pkwy stays a city corner: the Loop's blocks)
// the arcs as polylines (a point every ~6 m, smooth to draw; city.js makes graph nodes every ~24 m), with the box round each corner kept open (edgeBoxes)
const CURVES=CORNERS.map(([x,z,R,uA,uB,name])=>{const cx=x+(uA[0]+uB[0])*R,cz=z+(uA[1]+uB[1])*R,pts=[];const a0=Math.atan2(z+uA[1]*R-cz,x+uA[0]*R-cx),a1=Math.atan2(z+uB[1]*R-cz,x+uB[0]*R-cx);
 let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;const n=Math.max(12,Math.ceil(Math.abs(da)*R/6/4)*4);
 for(let i=0;i<=n;i++){const a=a0+da*i/n;pts.push([cx+Math.cos(a)*R,cz+Math.sin(a)*R]);}
 const xs=[x,x+(uA[0]+uB[0])*R],zs=[z,z+(uA[1]+uB[1])*R];return {x,z,R,uA,uB,name,pts,box:{x0:Math.min(...xs)-40,x1:Math.max(...xs)+40,z0:Math.min(...zs)-40,z1:Math.max(...zs)+40,name,hwy:true}};});
const onCurve=(x,z,m)=>{if(onPath(x,z,m))return true;for(const c of CURVES){if(x<c.box.x0||x>c.box.x1||z<c.box.z0||z>c.box.z1)continue;const P=c.pts;for(let i=0;i+1<P.length;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));if(Math.hypot(ax+dx*t-x,az+dz*t-z)<m)return true;}}return false;};
// a road along corners [x,z,R] (R = the curve's radius there; first and last R 0) as a polyline, a point every <= 6 m
function fillet(V){const out=[[V[0][0],V[0][1]]],line=(b)=>{const a=out[out.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/6);for(let i=1;i<=n;i++)out.push(i===n?[b[0],b[1]]:[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);};
 for(let i=1;i<V.length;i++){const [x,z,R]=V[i];if(i===V.length-1||!R){line([x,z]);continue;}
  const p=V[i-1],q=V[i+1],l1=Math.hypot(x-p[0],z-p[1]),l2=Math.hypot(q[0]-x,q[1]-z),d1=[(x-p[0])/l1,(z-p[1])/l1],d2=[(q[0]-x)/l2,(q[1]-z)/l2];
  const cr=d1[0]*d2[1]-d1[1]*d2[0],th=Math.acos(Math.max(-1,Math.min(1,d1[0]*d2[0]+d1[1]*d2[1]))),t=R*Math.tan(th/2),sg=Math.sign(cr)||1;
  const T1=[x-d1[0]*t,z-d1[1]*t],c=[T1[0]+sg*R*-d1[1],T1[1]+sg*R*d1[0]];line(T1);
  const a0=Math.atan2(T1[1]-c[1],T1[0]-c[0]),n=Math.max(2,Math.ceil(th*R/6));for(let k=1;k<=n;k++){const a=a0+sg*th*k/n;out.push([c[0]+Math.cos(a)*R,c[1]+Math.sin(a)*R]);}}
 return out;}
// a polyline road: arc length, a point + direction at any distance along it, a fast 'is (x,z) on it' (50 m buckets)
function makePath(name,V){const pts=fillet(V),cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 const len=cum[cum.length-1],G=new Map(),key=(i,j)=>i*100003+j;
 for(let i=0;i+1<pts.length;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1];for(let gi=Math.floor((Math.min(ax,bx)-20)/50);gi<=Math.floor((Math.max(ax,bx)+20)/50);gi++)for(let gj=Math.floor((Math.min(az,bz)-20)/50);gj<=Math.floor((Math.max(az,bz)+20)/50);gj++){const k=key(gi,gj);if(!G.has(k))G.set(k,[]);G.get(k).push(i);}}
 const at=s=>{s=Math.max(0,Math.min(len,s));let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m;}const k=(s-cum[lo])/((cum[hi]-cum[lo])||1),a=pts[lo],b=pts[hi],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;
  return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,tx,tz,nx:-tz,nz:tx};};// n = the right of the direction of travel
 const near=(x,z)=>{const L=G.get(key(Math.floor(x/50),Math.floor(z/50)));if(!L)return null;let best=null;for(const i of L){const [ax,az]=pts[i],[bx,bz]=pts[i+1],dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2)),d=Math.hypot(ax+dx*t-x,az+dz*t-z);if(!best||d<best.d)best={d,s:cum[i]+t*Math.sqrt(l2)};}return best;};
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);return {name,pts,cum,len,at,near,R:1e4,draw:pts,box:{x0:Math.min(...xs)-40,x1:Math.max(...xs)+40,z0:Math.min(...zs)-40,z1:Math.max(...zs)+40}};}
// I-74: up the gap from 9th St, a curve west, long gentle bends past Batesville, Greensburg and Shelbyville, into Washington St
const I74=makePath('I-74',[[I74X,I74Z0,0],[I74X,-1680,260],[-1800,-1800,3000],[-2900,-1950,2000],[-3400,ZWASH,1500],[I74E,ZWASH,0]]);
// Perfect Place: off I-74 at the Lawrenceburg exit, south through the hills to Perfect North's lot (mw/skiHill.js); it leaves
// I-74 at one of the path's own nodes (city.js joins them)
// (real order going west: the Ohio line, the Lawrenceburg / St. Leon exit for Perfect North, then Sunman and Batesville)
const PN_A=(()=>{let bi=4,bd=1e18;for(let i=4;i<I74.pts.length-2;i+=4){const d=Math.abs(I74.cum[i]-I74.len*.45);if(d<bd){bd=d;bi=i;}}return I74.pts[bi];})();
const PNRD=makePath('Perfect Place',[[PN_A[0],PN_A[1],0],[PN_A[0]-6,-1560,160],[-1560,-1290,200],[-1730,-1150,200],[-1960,-1112,0]]);PNRD.local=true;
// the airport highways: I-71/75 + I-275 from Covington to CVG, I-70 from downtown Indy to IND (mw/airports.js)
const AIRPATHS=AIRS.LIST.filter(a=>a.path).map(a=>{const P=makePath(a.path.name,a.path.pts);P.local=!!a.path.local;P.ap=a.id;return P;});
const PATHS=[I74,PNRD,...AIRPATHS];
// CVG's road climbs from Covington onto the airport's hill (a graded cut through the hills: mw/terrain.js addPathPad)
{const TRN=require("src/engines/mw/terrain.js");const P=AIRPATHS.find(q=>q.ap==='cvg');if(P)TRN.addPathPad(P.pts,P.cum,Math.max(0,TRN.gridAt0(P.pts[0][0],P.pts[0][1])),AIRS.AIRPORTS.cvg.h,9,55);}
// open ground round the path (the edge walls fill everything else): a box round it every 40 m
const PATH_BOX=[];for(const P of PATHS)for(let s=0;s<=P.len;s+=40){const p=P.at(s);PATH_BOX.push({x0:p.x-70,x1:p.x+70,z0:p.z-70,z1:p.z+70,name:P.name,hwy:!P.local});}
const onPath=(x,z,m)=>PATHS.some(P=>x>P.box.x0&&x<P.box.x1&&z>P.box.z0&&z<P.box.z1&&(P.near(x,z)?.d??1e9)<m);
const REGIONS=[CINCY,RIVERPOINTE,...CURVES.map(c=>c.box),...PATH_BOX,...AIRS.REGIONS,
 {x0:-640,x1:-320,z0:-362,z1:-310,name:'9th St'},
 {x0:-4522,x1:-3782,z0:-2590,z1:-1680,name:'Downtown Indianapolis'},
 {x0:-4202,x1:-2942,z0:-4230,z1:-3730,name:'Keystone at the Crossing'},
 {x0:-4202,x1:-3362,z0:-3730,z1:-3330,name:'White River'},
 {x0:-4202,x1:-3482,z0:-3330,z1:-2830,name:'White River'},
 {x0:-4202,x1:-3562,z0:-2830,z1:-2570,name:'Solana'},
 {x0:-5882,x1:-4422,z0:-2490,z1:-2350,name:'I-65',hwy:true},
 {x0:-6122,x1:-5582,z0:-3000,z1:-2350,name:'Whitestown'},
 {...require("src/engines/mw/skiHill.js").BOX,name:'Perfect North Slopes'},
 ...CHI.REGIONS,...KI.REGIONS,...OTR.REGIONS,...EE.REGIONS];
const WORLD={x0:CHI.WORLD.x0,x1:EE.BOX.x1,z0:CHI.WORLD.z0,z1:AIRS.AIRPORTS.cvg.box.z1+20};/* down to CVG's south fence */

// Indy blocks. The four blocks round Meridian & Market are one: Monument Circle.
function cells(){const out=[],xs=XS.map(q=>q[1]),zs=ZS.map(q=>q[1]);
 for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){const x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1];
  if(x0>=-4214&&x1<=-4070&&z0>=-2250&&z1<=-2082)continue;if(x0>=-4430&&x1<=-4286&&z0>=-2250&&z1<=-2082)continue;out.push({x0,x1,z0,z1,town:'indy'});}
 out.push({x0:-4430,x1:-4358,z0:-2250,z1:-2082,town:'indy'},{x0:-4358,x1:-4286,z0:-2250,z1:-2082,town:'indy'});// Government Center + the Statehouse grounds (Market St ends at Capitol, like the real one)
 out.push({x0:-4214,x1:-4070,z0:-2250,z1:-2082,town:'indy'});// the circle
 out.push({x0:-4430,x1:-4214,z0:-1830,z1:-1700,town:'indy'});// the stadium, south of South St
 out.push({x0:-4518,x1:-4430,z0:-2082,z1:-1998,town:'indy',westEdge:true});out.push({x0:-4518,x1:-4430,z0:-1998,z1:-1830,town:'indy',westEdge:true});out.push({x0:-4518,x1:-4430,z0:-2250,z1:-2082,town:'indy',westEdge:true});// the Eiteljorg + White River State Park// the blue hotel, west of West St, south of Washington (real: 10 S West St)
 // the north side (true layout): houses on the blocks west of White River Dr; the landmark cells have no sidewalk slab
 const nb=(x0,x1,z0,z1)=>out.push({x0,x1,z0,z1,town:'burbs'});
 nb(MER,XSIDE,Z80,ZA);nb(XSIDE,WRD,Z80,ZA);nb(MER,WRD,ZA,ZB);nb(MER,XTEMPLE,ZB,ZBEACH);nb(XTEMPLE,WRD,ZB,ZBEACH);nb(MER,XTEMPLE,ZBEACH,Z78);nb(XTEMPLE,XN250,ZBEACH,Z78);nb(XN250,WRD,ZBEACH,Z78);
 const lm=(x0,x1,z0,z1)=>out.push({x0,x1,z0,z1,town:'north',noSlab:true});
 lm(WRD,-3712,Z80,-3410);lm(WRD,-3712,-3410,ZB);lm(WRD,-3712,ZB,Z78);lm(XUCR,-3712,Z82,Z80);lm(MER,-3632,-4210,Z82);
 lm(XSOLDR,-3742,Z78,ZSPL);lm(MER,XSOLDR,Z78,ZSWAY);lm(XSOLDR,-3802,ZSWAY,-2570);lm(XSOLDR,-3802,ZSPL,ZSWAY);lm(LC_O[0]-200,XCL,LC_O[1]-50,Z82);
 // Whitestown business park along the plant's street
 out.push({x0:-6082,x1:PERRY,z0:-2950,z1:-2418,town:'park'},{x0:PERRY,x1:-5622,z0:-2930,z1:-2690,town:'park'},{x0:PERRY,x1:-5622,z0:-2690,z1:-2418,town:'park'});
 out.push(...CHI.cells());
 return out;}
const LANDMARKS=[
 {id:'circle',name:'Monument Circle',x0:-4214,z0:-2250},
 {id:'salesforce',name:'Salesforce Tower',x0:-4114,z0:-2250,inCircle:true},// real: the north-east quarter of the Circle's block (drawn by the circle)
 {id:'citymarket',name:'City Market',x0:-3998,z0:-2166},// Market St at Delaware, the City-County Building behind it
 {id:'statehouse',name:'Indiana Statehouse',x0:-4358,z0:-2250},
 {id:'union',name:'Union Station',x0:-4214,z0:-1914},
 {id:'fieldhouse',name:'Gainbridge Fieldhouse',x0:-4070,z0:-1914},
 {id:'lucas',name:'Lucas Oil Stadium',x0:-4430,z0:-1830},
 {id:'jw',name:'JW Marriott',x0:-4518,z0:-2082},
 {id:'victory',name:'Victory Field',x0:-4518,z0:-1998},// the Indianapolis Indians' ballpark (real: 501 W Maryland St)
 {id:'iccindy',name:'Indiana Convention Center',x0:-4358,z0:-1998},// Capitol Ave at Maryland
 {id:'eiteljorg',name:'White River State Park',x0:-4518,z0:-2250},
 {id:'indyhome',name:'Home',x0:WRD,z0:Z80},
 {id:'wrdeast',name:'White River Dr',x0:WRD,z0:-3410},
 {id:'unionchapel',name:'Union Chapel Park',x0:XUCR,z0:Z82},
 {id:'uss',name:'Unlimited Savory Systems',x0:PERRY,z0:-2930},
 {id:'solana',name:'Solana at the Crossings',x0:XSOLDR,z0:ZSWAY},
 {id:'solananorth',name:'Solana at the Crossings',x0:XSOLDR,z0:Z78},
 {id:'solanawest',name:'Solana at the Crossings',x0:MER,z0:Z78},
 {id:'lakeclear',name:'Lake Clearwater',x0:LC_O[0]-200,z0:LC_O[1]-50},
 {id:'crossing',name:'Keystone at the Crossing',x0:MER,z0:-4210},
 ...CHI.LANDMARKS];
// what stands on the Indy cells that are landmarks. ctx = {blds,parks,lots,plazas,R,pick,split}
function special(c,lm,ctx){const {blds,lots,plazas,R,pick,split}=ctx,L=c.lot,cx=(L.x0+L.x1)/2,cz=(L.z0+L.z1)/2;
 switch(lm.id){
 case 'circle':{// a ring of buildings round the circle, the plaza + monument in the middle (world.js draws the ring road)
  plazas.push({kind:'circle',x:CIRCLE.x,z:CIRCLE.z,r:CIRCLE.r,ring:CIRCLE.ring,x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1});
  const k=CIRCLE.ring+6;for(const [x0,x1] of [[L.x0,CIRCLE.x-k*.55],[CIRCLE.x+k*.55,L.x1]])for(const [z0,z1] of [[L.z0,CIRCLE.z-k*.55],[CIRCLE.z+k*.55,L.z1]]){
   if(x0>CIRCLE.x&&z1<CIRCLE.z){// Salesforce Tower (Indiana's tallest) on the Circle's north-east corner, like the real one
    blds.push({x0,x1,z0,z1,h:16,style:'stone',shop:true,row:true});blds.push({x0:x0+5,x1:x1-5,z0:z0+5,z1:z1-5,y0:16,h:118,style:'glassGreen',lm:'salesforce'});
    blds.push({x0:x0+9,x1:x1-9,z0:z0+9,z1:z1-9,y0:134,h:14,style:'stone',lm:'salesforce',roof:'masts'});continue;}
   blds.push({x0,x1,z0,z1,h:18+R()*30,style:pick(['brickTan','stone','brick','deco']),shop:true,row:true});}
  return true;}
 case 'victory':ctx.parks.push({...L,kind:'ballpark',label:'lm:victory'});return true;
 case 'iccindy':blds.push({...L,h:17,style:'glass',lm:'iccindy'});return true;
 case 'eiteljorg':// the Eiteljorg Museum (sandstone, low) on Washington St, the state park's lawn north of it
  plazas.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1,kind:'lawn'});blds.push({x0:L.x0+10,x1:L.x1-10,z0:L.z1-46,z1:L.z1-8,h:12,style:'brickTan',lm:'eiteljorg'});return true;
 case 'citymarket':// the 1886 market hall on Market St (brick, iron barrel roof) and the City-County Building tower behind it
  blds.push({x0:L.x0+6,x1:L.x1-6,z0:L.z0+2,z1:cz-4,h:9,style:'brick',lm:'citymarket',roof:'barrel'});blds.push({x0:L.x0+8,x1:L.x1-8,z0:cz+4,z1:L.z1-2,h:96,style:'concrete',shop:true});return true;
 case 'statehouse':blds.push({x0:L.x0+8,x1:L.x1-8,z0:L.z0+30,z1:L.z1-30,h:20,style:'hall',roof:'dome',lm:'statehouse'});plazas.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1,kind:'lawn'});return true;
 case 'union':blds.push({x0:L.x0+4,x1:L.x1-4,z0:L.z0+20,z1:L.z1,h:14,style:'brick',lm:'union',roof:'clock'});lots.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z0+18,cars:true});return true;
 case 'fieldhouse':blds.push({...L,h:20,style:'brick',lm:'fieldhouse',roof:'barrel',sign:'FIELDHOUSE'});return true;
 case 'lucas':blds.push({x0:L.x0+10,x1:L.x1-10,z0:L.z0+8,z1:L.z1-10,h:32,style:'brickTan',lm:'lucas',roof:'barrel'});return true;
 case 'jw':blds.push({x0:L.x0+4,x1:L.x1-2,z0:L.z0+20,z1:L.z1-20,h:100,style:'glassBlue',lm:'jw'});return true;
 case 'indyhome':home(c,ctx);return true;
 case 'uss':uss(c,ctx);return true;
 case 'solana':solana(c,ctx);return true;
 case 'solananorth':solanaNorth(c,ctx);return true;
 case 'lakeclear':lakeClear(c,ctx);return true;
 case 'crossing':crossing(c,ctx);return true;
 case 'solanawest':solanaWest(c,ctx);return true;
 case 'wrdeast':wrdEast(c,ctx);return true;
 case 'unionchapel':unionChapel(c,ctx);return true;}
 return CHI.special(c,lm,ctx);}
// HOME (owner's Street View + floor plan + aerial, Dec 21): a two-storey blue-gray lap-siding house with a hip roof, a
// one-storey wing on its left with a white-railed deck, a covered front porch on white square columns, a detached garage
// on the left (north), the circle drive with its gravel island in front, the above-ground pool behind on the right, a
// big outbuilding further back, the neighbour's house to the north by the 80th St lane, woods all round down to the
// river. Aerial (10 m scale bar): the house face 13 m back from the road, the pool ~6 x 10 m east-southeast of it.
// Built facing south, then the whole house turned to face WEST (rot = 90 deg) round its middle, as it stands.
const HOME={cx:X_(320.3),cz:Z_(35.6),w:13.6,d:13.6,rot:Math.PI/2};
const HOME_POOL={x:X_(335),z:Z_(42.3),rx:3,rz:5,y:.01};
function home(c,{blds,lots,plazas}){const h=HOME,x0=h.cx-h.w/2,z0=h.cz-h.d/2,z1=z0+h.d,r={rot:h.rot,rp:[h.cx,h.cz]};
 blds.push({x0:x0+5.2,x1:x0+h.w,z0,z1,h:6.6,style:'bluesiding',lm:'indyhome',roof:'hip',porch:'s',...r});// two storeys on the right
 blds.push({x0,x1:x0+5.2,z0:z0+1.5,z1,h:3.3,style:'bluesiding',lm:'indyhome-wing',roof:'hip',...r});// the one-storey wing
 blds.push({x0:x0-12.2,x1:x0-5.2,z0:z0+3.6,z1:z0+9.6,h:3.2,style:'bluesiding',lm:'indyhome-garage',roof:'gable',...r,extDoors:[{side:'s',at:1.85,w:2.4,h:2.2,kind:'garage'},{side:'s',at:5.15,w:2.4,h:2.2,kind:'garage'}]});
 blds.push({x0:X_(345.3),x1:X_(354.3),z0:Z_(27.3),z1:Z_(37.3),h:3.4,style:'siding',lm:'indyhome-shed',roof:'gable'});// the outbuilding out back
 blds.push({x0:X_(327),x1:X_(345),z0:Z_(1.5),z1:Z_(12.3),h:6,style:'house',roof:'hip',row:true});// the neighbour to the north
 plazas.push({kind:'circleDrive',x:X_(303.5),z:Z_(33),rx:6.2,rz:9,ix:1.7,iz:5,y:.012,x0:X_(297),x1:X_(310),z0:Z_(24),z1:Z_(42)});
 plazas.push({kind:'drive',pts:[[WRD+6,Z_(25.8)],[X_(334),Z_(25.8)]],w:4.4});// the driveway past the garage to the back
 plazas.push({kind:'drive',pts:[[WRD,Z80],[X_(310),Z_(-2.5)],[X_(336),Z_(-3)]],w:5});// E 80th St's lane on past White River Dr
 plazas.push({kind:'pool',...HOME_POOL});
 plazas.push({kind:'woods',x0:X_(312),x1:-3714,z0:Z80+6,z1:-3412,dense:true,keep:[[HOME_POOL.x,HOME_POOL.z,8],[X_(349.8),Z_(32.3),8],[h.cx,h.cz,11],[X_(336),Z_(7),10],[X_(316),Z_(20),6],[X_(325),Z_(25.8),4]]});}
// UNLIMITED SAVORY SYSTEMS (owner's Street View + office plan + aerial, Dec 21): a long white ribbed-metal plant with a
// blue stripe over a white split-face block base. A corner lot: the short end faces Perry Blvd with the parking in front
// of it; Fieldstone Dr runs along the left long side behind a strip
// of grass with the office door, the picnic tables and the landscaping; the driveway runs up the right side past
// parked trailers to the docks at the back; a field behind; the black monument sign at the corner; the blue dust
// collector + silo at the back end. Street names in the game are made up.
// Aerial (20 m scale bar, Dec 21): the plant is ~35 x 52 m, its long side 22 m from Fieldstone Dr's middle, its short end
// 42 m from Perry Blvd's middle (the lot between); Bliss Home Market's warehouse + lot past the driveway, Holemaker beyond.
// The two streets cross at a slant in real life; here the whole corner is turned so they run with the map's grid.
const USS={x0:PERRY+22,z0:-2784,w:35,d:52};
function uss(c,{blds,lots,plazas}){const u=USS,x1=u.x0+u.w,z1=u.z0+u.d,L=c.lot;
 blds.push({x0:u.x0,x1,z0:u.z0,z1,h:9.5,style:'ussmetal',lm:'uss',extDoors:[{side:'w',at:-28,w:1.9,h:2.3,kind:'door'},{side:'e',at:30,w:4.2,h:4.4,kind:'garage'},{side:'e',at:42,w:3,h:3,kind:'garage'},{side:'e',at:50,w:3,h:3,kind:'garage'}]});
 lots.push({x0:u.x0+2,x1:x1-4,z0:z1+3,z1:L.z1-2,cars:true});// the parking in front of the short end, on the main street
 plazas.push({kind:'ussyard',x0:x1,x1:x1+18,z0:u.z0-8,z1:L.z1});// the driveway up the right side to the docks
 for(let i=0;i<3;i++){const tz=u.z0+4+i*16;plazas.push({kind:'trailer',x0:x1+14.6,x1:x1+17.2,z0:tz,z1:tz+14.6});}// trailers along the driveway
 plazas.push({kind:'ussfield',x0:L.x0,x1:L.x1,z0:L.z0,z1:u.z0-10});
 // the neighbours: Bliss Home Market (warehouse + its concrete lot), Holemaker Technology further along Perry Blvd
 blds.push({x0:-5761,x1:-5716,z0:-2786,z1:-2751,h:9,style:'warehouse',lm:'bliss'});lots.push({x0:-5756,x1:-5721,z0:-2748,z1:-2702,cars:true});
 blds.push({x0:-5702,x1:-5654,z0:-2830,z1:-2780,h:10,style:'warehouse',lm:'holemaker'});lots.push({x0:-5702,x1:-5654,z0:-2775,z1:-2710,cars:true});}// the field behind
// White River Dr's east side south of Home: houses facing the road, woods behind them to the river
function wrdEast(c,{blds,plazas,R,pick}){for(let zr=62;zr<392;zr+=30+R()*10){const w=9+R()*4,d=10+R()*3;if(zr+w>205-9&&zr<205+9)continue;// keep clear of the cross street
  blds.push({x0:WRD+11+R()*4,x1:0,z0:Z_(zr),z1:Z_(zr)+w,h:5.5+R()*3,style:pick(['house','bluesiding','ky','brickTan']),roof:'hip',row:true});const b=blds[blds.length-1];b.x1=b.x0+d;}
 plazas.push({kind:'woods',x0:WRD+30,x1:X_(385),z0:-3406,z1:Z78-4,dense:true,keep:[]});}
// north of 80th: Union Chapel Park (two ball diamonds, a pavilion), the church by 82nd St with its lot, woods along Keystone
// and down to the river
function unionChapel(c,{blds,lots,plazas}){
 blds.push({x0:X_(150),x1:X_(230),z0:Z_(-238),z1:Z_(-188),h:8,style:'brickTan',lm:'church',roof:'gable',roofCol:[70,64,62,255]});
 blds.push({x0:X_(150),x1:X_(162),z0:Z_(-200),z1:Z_(-188),y0:0,h:22,style:'brickTan',lm:'church-steeple'});
 lots.push({x0:XUCR+8,x1:X_(144),z0:Z_(-238),z1:Z_(-176),cars:true,y:.01});
 for(const [xr,zr] of [[140,-95],[240,-95]])plazas.push({kind:'infield',x:X_(xr),z:Z_(zr),r:28,y:.01});
 blds.push({x0:X_(300),x1:X_(312),z0:Z_(-120),z1:Z_(-110),h:3.2,style:'siding',roof:'gable',lm:'pavilion'});
 plazas.push({kind:'woods',x0:MER+8,x1:XUCR-8,z0:Z82+8,z1:Z80-8,dense:true,keep:[]});
 plazas.push({kind:'woods',x0:X_(320),x1:-3720,z0:Z82+8,z1:Z80-10,dense:true,keep:[]});}
// north of 82nd St, west of the river: Keystone at the Crossing (the mall, offices, a hotel, big lots), woods by the river
function crossing(c,{blds,lots,plazas}){
 blds.push({x0:-4102,x1:-3932,z0:-4090,z1:-3960,h:12,style:'brickTan',shop:true,lm:'mall'});lots.push({x0:-4127,x1:-3922,z0:-3955,z1:-3805,cars:true,y:.01});
 blds.push({x0:-3882,x1:-3810,z0:-4150,z1:-4090,h:34,style:'glassBlue'});blds.push({x0:-3902,x1:-3792,z0:-3970,z1:-3890,h:16,style:'concrete',shop:true});
 lots.push({x0:-3902,x1:-3792,z0:-4075,z1:-3980,cars:true,y:.01});lots.push({x0:-3782,x1:-3702,z0:-3970,z1:-3830,cars:true,y:.01});
 plazas.push({kind:'woods',x0:-3692,x1:-3637,z0:-4200,z1:-3792,dense:true,keep:[]});}
// a three-storey apartment row made of bays side by side along x (front = 's' street side or 'n'). pattern = list of
// [kind,width]: 'b' = a red-brick bay (an entry at the bottom), 'g' = a siding bay over a brick garage level (garage doors on
// the front), 'w' = a siding bay over brick with windows (no garage). Bays stand .35 m proud of the siding ones if brick.
// rot/rp: the whole row turned (radians, clockwise on the map) round rp.
function bayRow(blds,{x0,z0,z1,front='s',h,lm,brick,side,doors=2,garage=true,pattern,gcol=[240,240,236,255],sideG,rot,rp}){let x=x0;const out=[];
 for(const [k,w,nd] of pattern){const pr=k==='b'?.35:0,f=front==='s'?{z0,z1:z1+pr}:{z0:z0-pr,z1};
  const b={x0:x,x1:x+w,...f,h,style:k==='b'?brick:k==='g'&&sideG?sideG:side,su:w,sv:h,lm,bay:k,front,row:true};if(rot){b.rot=rot;b.rp=rp;}
  if(k==='b')b.extDoors=[{side:front,at:'mid',w:1.1,h:2.2,kind:'door'}];
  else if(k==='g'&&garage){const n=nd||doors;b.extDoors=Array.from({length:n},(_,i)=>({side:front,at:w*(i+.5)/n,w:Math.min(2.7,w/n-.9),h:2.3,kind:'garage',col:gcol}));}
  blds.push(b);out.push(b);x+=w;}
 return out;}
// a bay row centred on (cx,cz), `len` long along its axis, turned by rot
function rowAt(blds,{cx,cz,len,d,rot=0,...o}){return bayRow(blds,{...o,x0:cx-len/2,z0:cz-d/2,z1:cz+d/2,rot,rp:[cx,cz]});}
// SOLANA AT THE CROSSINGS (owner's map/aerial + Street View, Dec 21; his last apartment = a top-floor unit of the
// building on the south side of Solana Way): long flat-roofed three-storey rows, red-brick bays (recessed entries) and
// sage-gray lap-siding bays over brick with white garage doors, white-railed balconies on the back over the woods that
// run down to the river. Aerial (10 m bar): his building 52 m x 20 m, 12 m back from Solana Way's middle, a 4 m walkway
// to the next building west (also 52 m), parking stalls both sides of the street, the north building across it, a
// parking drive up between that and the north-east building, Solana Way curving north-east past a lot at the east end.
const SOL_MOD=[['b',4.2],['w',7.4],['b',4.2],['g',4,1],['g',4,1]],SOL_PAT=[...SOL_MOD,...SOL_MOD,['b',4.2]];
const solRow=(blds,o)=>rowAt(blds,{h:9.8,brick:'solbrick',side:'solsiding',sideG:'solsidingG',pattern:SOL_PAT,len:52,d:20,...o});
function solana(c,{blds,lots,plazas}){const f=ZSWAY+15;// the south buildings' front, 15 m south of the street's middle
 const mine=solRow(blds,{cx:X_(197),cz:f+10,front:'n',lm:'solana'});solRow(blds,{cx:X_(141),cz:f+10,front:'n',lm:'solana2'});
 mine.filter(b=>b.bay==='b')[3].home=true;// the stair up to the owner's old unit
 solRow(blds,{cx:X_(150),cz:Z_(875.1),d:17.2,front:'s',lm:'solana3'});// across the street
 blds.push({x0:X_(199.6),x1:X_(217.3),z0:Z_(845),z1:Z_(875.9),h:9.8,style:'solsiding',lm:'solana4'});// the north-east building
 lots.push({x0:X_(132.6),x1:X_(184),z0:ZSWAY-17,z1:ZSWAY-6.5,cars:true,y:.01},{x0:X_(195),x1:X_(211.4),z0:ZSWAY-17,z1:ZSWAY-6.5,cars:true,y:.01});
 lots.push({x0:X_(115),x1:X_(207.5),z0:ZSWAY+6,z1:f-.5,cars:true,y:.01});
 plazas.push({kind:'drive',pts:[[X_(189.5),ZSWAY],[X_(189.5),Z_(845)]],w:11,stalls:[{a:[X_(184),ZSWAY-8],b:[X_(184),Z_(848)],side:1,d:5},{a:[X_(195),Z_(848)],b:[X_(195),ZSWAY-8],side:1,d:5}]});
 plazas.push({kind:'drive',pts:[[XSWAY_E,ZSWAY],[X_(228),Z_(897)],[X_(242),Z_(882)],[X_(256),Z_(866)],[X_(268),Z_(852)]],w:8});// Solana Way curving NE
 plazas.push({kind:'drive',pts:[[XSPL_E,ZSPL],[X_(232),Z_(808)],[X_(246),Z_(830)],[X_(252),Z_(860)]],w:7});// Solana Pl curving SE
 lots.push({x0:X_(225),x1:X_(245),z0:ZSWAY+2,z1:Z_(924),cars:true,y:.01});// the lot at the east end
 plazas.push({kind:'walkway',x0:X_(167),x1:X_(171),z0:f,z1:f+20,y:.01});
 plazas.push({kind:'woods',x0:X_(110),x1:X_(320),z0:f+24,z1:-2572,keep:[],dense:true});
 plazas.push({kind:'woods',x0:X_(250),x1:X_(320),z0:Z_(870),z1:f+24,keep:[],dense:true});
 plazas.push({kind:'sign',key:'lm:solana',x:XSOLDR+12,z:ZSWAY-9,w:3.6});}
// Solana between E 78th St and Solana Pl: the clubhouse by the roundabout at the entrance (brick, white two-storey porch,
// cupola), two rows on the strip between Solana Dr and the lake, the lake, Traditions at Solana's garden homes past it
function solanaNorth(c,{blds,lots,plazas}){
 blds.push({x0:X_(115),x1:X_(133),z0:Z_(455),z1:Z_(469),h:7,style:'solbrick',su:4.4,sv:9.8,lm:'solanaclub',roof:'hip',roofCol:[70,64,62,255],club:true,extDoors:[{side:'n',at:'mid',w:1.8,h:2.4,kind:'door'}]});
 plazas.push({kind:'circleDrive',x:XSOLDR+8,z:Z_(472),rx:10,rz:10,ix:4,iz:4,y:.012,grass:true});
 lots.push({x0:X_(137),x1:X_(170),z0:Z_(450),z1:Z_(478),cars:true,y:.01});
 for(const [zr,lm] of [[540,'solana5'],[650,'solana6']])solRow(blds,{cx:X_(108),cz:Z_(zr),len:52,d:19,rot:Math.PI/2,front:'s',lm});
 for(let i=0;i<2;i++){const x=X_(318+i*21);blds.push({x0:x,x1:x+17,z0:Z_(500),z1:Z_(514),h:4.4,style:'solsiding',roof:'hip',roofCol:[92,84,80,255],row:true});}
 plazas.push({kind:'sign',key:'lm:solana',x:XSOLDR+16,z:Z78+9,w:3.6});}
// Solana west of Solana Dr: two more rows facing the drive
function solanaWest(c,{blds,plazas}){for(const [zr,lm] of [[530,'solana7'],[640,'solana8']])solRow(blds,{cx:X_(42),cz:Z_(zr),len:52,d:19,rot:-Math.PI/2,front:'s',lm});
 plazas.push({kind:'woods',x0:MER+10,x1:XSOLDR-8,z0:Z_(700),z1:ZSWAY-8,keep:[],dense:true});}
// LAKE CLEARWATER (owner's map/aerial + Street View, Dec 21; his apartment = the building the pin is on, on the river):
// three-storey buildings with red-brick ground floors (tuck-under garages, tan doors) and brick corner towers, gray lap
// siding above, brown roofs full of cross gables. From the aerial: buildings at their real angles along Lake Clearwater
// Ln, which comes in from Clearwater Ln, runs round a parking loop (a garage row in the middle) and on south-west; the
// river ~60 m wide behind the north row; the pool between the buildings south of the lane; 82 Flats across Clearwater Ln.
// Positions are local metres (x east, z south) from LC_O.
const LCL=(lx,lz)=>[LC_O[0]+lx,LC_O[1]+lz];
const lcPat=w=>{const out=[['b',4]];let x=4;while(x+10+4<=w+.01){out.push(['g',10],['b',4]);x+=14;}if(w-x>.5)out.splice(out.length-1,0,['g',w-x]);return out;};
function lcRow(blds,lx,lz,len,d,rot,front,lm){const [cx,cz]=LCL(lx,lz);const bs=rowAt(blds,{cx,cz,len,d,rot,front,h:9.3,lm,brick:'lcbrick',side:'lcsiding',doors:3,pattern:lcPat(len),gcol:[214,198,170,255]});
 bs.forEach(b=>{b.roof='lcgable';b.roofCol=[104,80,66,255];});return bs;}
const LCD=pts=>pts.map(([x,z])=>LCL(x,z));
function lakeClear(c,{blds,lots,plazas}){
 const mine=lcRow(blds,-74.4,-30,42,18,-.263,'s','lakeclear');mine.filter(b=>b.bay==='b')[2].home=true;
 lcRow(blds,-25.7,-30.5,46,18,.306,'s','lake2');lcRow(blds,-128.3,4.1,41,18,-.634,'s','lake2');lcRow(blds,-171.6,39.6,41,18,-.634,'s','lake2');
 lcRow(blds,-91.3,35.2,27,16,-.675,'n','lake3');lcRow(blds,-43.6,34,30,18,-.155,'n','lake3');lcRow(blds,-69.7,18.4,16,11,-.5,'n','lake3');lcRow(blds,-115.6,54.4,30,16,-.65,'n','lake3');
 const gar=(lx,lz,len,rot)=>{const [cx,cz]=LCL(lx,lz),n=Math.floor(len/3.3);blds.push({x0:cx-len/2,x1:cx+len/2,z0:cz-3.5,z1:cz+3.5,h:3,style:'lcgarage',su:len,sv:3,lm:'lakegarage',roof:'gable',roofCol:[104,80,66,255],rot,
  extDoors:Array.from({length:n},(_,i)=>({side:'n',at:len/n*(i+.5),w:2.6,h:2.2,kind:'garage',col:[214,198,170,255]}))});};
 gar(-30.6,4,22,.245);gar(-80,10.5,12,-.6);
 // Clearwater Ln's last stretch + River Terrace, Lake Clearwater Ln, the parking aisle south of the garage row
 plazas.push({kind:'drive',pts:LCD([[-27.2,62.9],[-10.2,22.1],[1.7,-3.4],[8.5,-8.8],[17,-5.1],[31.1,8.5],[52,30]]),w:10});
 plazas.push({kind:'drive',pts:LCD([[1.7,-3.4],[-18.7,-5.1],[-49.3,-7.7],[-76.5,-2.6],[-91,8.5],[-117.3,34],[-142.8,51],[-168.3,70.6],[-205,98]]),w:8,
  stalls:[{a:LCL(-57,-12),b:LCL(-28,-13),side:-1,d:5},{a:LCL(-112,26),b:LCL(-95,10),side:-1,d:5},{a:LCL(-138,44),b:LCL(-120,30),side:1,d:5}]});
 plazas.push({kind:'drive',pts:LCD([[-56,13],[-15.3,22.1],[-10.7,25]]),w:10,stalls:[{a:LCL(-54,18),b:LCL(-20,26),side:1,d:5}]});
 {const [x,z]=LCL(-67,54);plazas.push({kind:'pool2',x0:x-11,x1:x+11,z0:z-8,z1:z+8,px0:x-7,px1:x+5,pz0:z-5,pz1:z+3,rot:-.3});}
 // 82 Flats across Clearwater Ln (a newer complex: big gray blocks)
 for(const [lx,lz,l,d] of [[12.3,48.8,55,40],[24,-22,26,20]]){const [cx,cz]=LCL(lx,lz);blds.push({x0:cx-l/2,x1:cx+l/2,z0:cz-d/2,z1:cz+d/2,h:13,style:'lcsiding',lm:'flats82',rot:-1.159});}
 {const [x,z]=LCL(-14,7);plazas.push({kind:'sign',key:'lm:lakeclear',x,z,w:4.8});}
 {const [x0,z0]=LCL(-200,-60),[x1,z1]=LCL(10,-48);plazas.push({kind:'woods',x0,x1,z0,z1,keep:[],dense:true,thin:true});}
 plazas.push({kind:'woods',x0:-3312,x1:-2947,z0:-4228,z1:-4175,keep:[],dense:true});
 plazas.push({kind:'woods',x0:-3482,x1:-3367,z0:-3725,z1:-3335,keep:[],dense:true});}
// THE WHITE RIVER (from the aerials): ~200 m wide flowing north past Home and Solana, narrowing toward 82nd St (bridge),
// then bending north-east past Lake Clearwater (~60 m wide there). Solana's lake between Solana Dr and the river.
// Polygons in world x/z; inWater/onBridge for the surface + collision (city.js), drawn by indyWorld.js.
const RV=(a)=>a.map(([xr,zr])=>[X_(xr),Z_(zr)]),LCR=a=>a.map(([x,z])=>[X_(999)+x,Z_(-490)+z]);
const WATER=[
 {name:'White River',pts:[...RV([[520,1100],[420,1000],[340,940],[330,900],[340,700],[350,600],[376,420],[395,306],[445,0],[526,-250],[560,-380],[600,-480],[650,-540],[720,-566]]),
  ...LCR([[-199,-70.7],[-158,-83],[-117,-97.2],[-86.7,-112.5],[-56,-120.7],[-15.3,-125.8],[31.3,-129.9],[200,-160],[300,-175],[300,-110],[200,-95],[31.3,-62.6],[-15.3,-69.7],[-56,-64.6],[-97,-58.5],[-117,-48],[-158,-25.8],[-199,.7]]),
  ...RV([[760,-470],[715,-420],[680,-340],[650,-250],[650,0],[620,306],[600,420],[570,600],[560,900],[570,960],[640,1000],[700,1100]])]},
 {name:'Solana lake',pts:RV([[131,508],[212,486],[307,508],[314,595],[409,646],[416,705],[372,770],[314,785],[212,770],[146,741],[131,632]])}];
const BRIDGES=[{x0:X_(518),x1:X_(658),z0:Z82-7,z1:Z82+7,name:'E 82nd St'}];
function inPoly(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;}
const WBOX=WATER.map(w=>({x0:Math.min(...w.pts.map(p=>p[0])),x1:Math.max(...w.pts.map(p=>p[0])),z0:Math.min(...w.pts.map(p=>p[1])),z1:Math.max(...w.pts.map(p=>p[1]))}));
function waterAt(x,z){for(let i=0;i<WATER.length;i++){const b=WBOX[i];if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue;if(inPoly(WATER[i].pts,x,z))return WATER[i];}return null;}
const inWater=(x,z)=>!!waterAt(x,z);
const onBridge=(x,z)=>BRIDGES.some(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1);
function onRoad(x,z,m=7){if(onCurve(x,z,m))return true;for(const [,sx,z0,z1] of NS)if(Math.abs(x-sx)<m&&z>z0-m&&z<z1+m&&z1>z0)return true;for(const [,sz,x0,x1] of EW)if(Math.abs(z-sz)<m&&x>x0-m&&x<x1+m&&x1>x0)return true;return false;}
// x-intervals where the horizontal line z crosses polygon P
function scan(P,z){const xs=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z))xs.push(xi+(xj-xi)*(z-zi)/(zj-zi));}xs.sort((a,b)=>a-b);const out=[];for(let i=0;i+1<xs.length;i+=2)out.push([xs[i],xs[i+1]]);return out;}
// a polygon as axis-aligned boxes in `step` m bands (collision for rotated buildings / water); props copied onto each
function polyStrips(P,step,props){const z0=Math.min(...P.map(p=>p[1])),z1=Math.max(...P.map(p=>p[1])),out=[];
 for(let z=z0;z<z1;z+=step){const zb=Math.min(z1,z+step);const iv=[...scan(P,z+.01),...scan(P,(z+zb)/2),...scan(P,zb-.01)];if(!iv.length)continue;
  // merge overlapping intervals of the three sample lines
  iv.sort((a,b)=>a[0]-b[0]);let cur=[...iv[0]];for(const q of iv.slice(1)){if(q[0]<=cur[1]+.01)cur[1]=Math.max(cur[1],q[1]);else{out.push({x0:cur[0],x1:cur[1],z0:z,z1:zb,...props});cur=[...q];}}out.push({x0:cur[0],x1:cur[1],z0:z,z1:zb,...props});}
 return out;}
// the four corners of a (maybe rotated) box {x0,x1,z0,z1,rot,rp}
function rectPts(b){const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),[px,pz]=b.rp||[(b.x0+b.x1)/2,(b.z0+b.z1)/2];
 return [[b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]].map(([x,z])=>{const dx=x-px,dz=z-pz;return [px+dx*c-dz*s,pz+dx*s+dz*c];});}
// a water box minus the bridges that cross it
function cutBridges(q){let parts=[q];for(const b of BRIDGES){const nx=[];for(const p of parts){if(p.z1<=b.z0||p.z0>=b.z1||p.x1<=b.x0||p.x0>=b.x1){nx.push(p);continue;}
  if(p.x0<b.x0)nx.push({...p,x1:b.x0});if(p.x1>b.x1)nx.push({...p,x0:b.x1});}parts=nx;}return parts;}
// the rural stretch: town signs and exits along I-74 (z from Cincinnati north), farm spots either side
// [distance along I-74, text]: where they are on the real 105 miles (the Indiana line at mile 20, Batesville exit 149, Greensburg
// exit 134, Shelbyville exit 116, I-465 at exit 94); OVERPASSES = county roads over it (distances)
const OH_IN=-1100;// the Ohio-Indiana line on the map (north-south, west of Cincinnati, like the real one); I-74 crosses it at ~36%
const EXITS=[[.372,'WELCOME TO INDIANA'],[.53,'BATESVILLE 1 MI'],[.64,'GREENSBURG EXIT 134'],[.77,'SHELBYVILLE 1 MI'],[.92,'INDIANAPOLIS 7'],[.45,'LAWRENCEBURG · PERFECT NORTH']].map(([f,t])=>[Math.round(I74.len*f),t]);
const OVERPASSES=[.47,.7,.85].map(f=>Math.round(I74.len*f));
function inRegion(x,z,m=0){return REGIONS.some(r=>x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m);}
// boxes that fill WORLD minus the regions (the edge walls): sweep the region x-edges into strips
function edgeBoxes(top=9){const xs=[...new Set([WORLD.x0,WORLD.x1,...REGIONS.flatMap(r=>[r.x0,r.x1])])].filter(x=>x>=WORLD.x0&&x<=WORLD.x1).sort((a,b)=>a-b),out=[];
 for(let i=0;i+1<xs.length;i++){const xa=xs[i],xb=xs[i+1],xm=(xa+xb)/2;const iv=REGIONS.filter(r=>r.x0<=xm&&r.x1>=xm).map(r=>[r.z0,r.z1]).sort((a,b)=>a[0]-b[0]);
  let z=WORLD.z0;for(const [a,b] of iv){if(a>z)out.push({x0:xa,x1:xb,z0:z,z1:a,top,kind:'edge'});z=Math.max(z,b);}if(z<WORLD.z1)out.push({x0:xa,x1:xb,z0:z,z1:WORLD.z1,top,kind:'edge'});}
 // round the outside
 out.push({x0:WORLD.x0-40,x1:WORLD.x0,z0:WORLD.z0-40,z1:WORLD.z1+40,top,kind:'edge'},{x0:WORLD.x1,x1:WORLD.x1+40,z0:WORLD.z0-40,z1:WORLD.z1+40,top,kind:'edge'},
  {x0:WORLD.x0,x1:WORLD.x1,z0:WORLD.z0-40,z1:WORLD.z0,top,kind:'edge'},{x0:WORLD.x0,x1:WORLD.x1,z0:WORLD.z1,z1:WORLD.z1+40,top,kind:'edge'});
 return out;}
// CVG and its road are drawn with Cincinnati (zone 'c': the hills under them)
const CVGP=AIRPATHS.find(P=>P.ap==='cvg'),onCvg=(x,z)=>AIRS.inBox(AIRS.AIRPORTS.cvg,x,z,30)||(x>CVGP.box.x0&&x<CVGP.box.x1&&z>CVGP.box.z0&&z<CVGP.box.z1&&(CVGP.near(x,z)?.d??1e9)<80);
const inCincy=(x,z)=>OTR.inside(x,z)||EE.inside(x,z)||onCvg(x,z)||x>=CINCY.x0&&x<=CINCY.x1&&z>=CINCY.z0&&z<=CINCY.z1||x>=RIVERPOINTE.x0&&x<=RIVERPOINTE.x1&&z>=RIVERPOINTE.z0&&z<=RIVERPOINTE.z1;
// a place name for the HUD
function placeName(x,z){
 {const ap=AIRS.airportAt(x,z);if(ap)return ap.place;if(onCvg(x,z))return 'I-71/75 · Northern Kentucky';}
 {const n=CHI.placeName(x,z)||KI.placeName(x,z)||OTR.placeName(x,z)||EE.placeName(x,z);if(n)return n;}
 if(x<-5542)return 'Whitestown, IN';
 if(z<-2570&&x>-4242&&x<-2900){const w=onBridge(x,z)?null:waterAt(x,z);if(w)return w.name;
  if(x>LC_O[0]-230&&x<LC_O[0]+80&&z>LC_O[1]-80&&z<LC_O[1]+110)return x>XCL+4&&z>LC_O[1]-40?'82 Flats':'Lake Clearwater';
  if(z<Z82+20)return 'Keystone at the Crossing';
  if(x>WRD-4&&x<-3782&&z>Z80-6&&z<Z80+70)return 'Home';
  if(z>Z78+20&&x<-3722)return 'Solana at the Crossings';
  if(z<Z80&&x>XUCR&&x<-3712)return 'Union Chapel Park';
  if(x<MER+12)return 'Keystone Ave · Indianapolis';return 'White River';}
 if(z<-1680&&z>-2590&&x>MER-12&&x<MER+12&&z<-2502)return 'Keystone Ave · Indianapolis';
 if(z<-1850&&z>-2490&&x<-4422&&x>-5942)return 'I-65';
 if(z<=-1680&&x<-3700){const lm=LANDMARKS.find(l=>{const cc=l;return x>=cc.x0&&x<=cc.x0+(l.id==='circle'?144:l.id==='lucas'?216:(l.id==='jw'||l.id==='eiteljorg')?88:72)&&z>=cc.z0&&z<=cc.z0+(l.id==='circle'||l.id==='statehouse'?168:l.id==='lucas'?130:84);});return lm?lm.name:'Downtown Indianapolis';}
 {const n=onPath(x,z,160)&&I74.near(x,z);if(n){const f=n.s/I74.len;return x>OH_IN?'I-74 · Ohio':f<.72?'I-74 · Indiana':'I-74 · Shelby County';}}
 {const SK=require("src/engines/mw/skiHill.js");if(SK.inside(x,z)){const a=SK.AREAS.find(([,a0,a1])=>x>=a0&&x<a1);return z<SK.ZB-30?'Perfect North Slopes · Lawrenceburg, IN':'Perfect North · '+(a?a[0]:'the slopes');}}if(x<-330&&z<-322&&z>-1500)return 'I-74 · Ohio';
 // off the highway in the country: the town you're in or the county (real I-74: Hamilton County OH, then Dearborn, Ripley,
 // Decatur and Shelby counties in Indiana), from the nearest point of the road
 if(x<-480&&x>-4500&&z<-1200&&z>-2600){let bd=1e18,bs=0;const P=I74.pts;for(let i=0;i<P.length;i+=4){const d=(P[i][0]-x)**2+(P[i][1]-z)**2;if(d<bd){bd=d;bs=I74.cum[i];}}
  if(bd<1100*1100){const f=bs/I74.len;const T=[[.30,.355,'Harrison, OH'],[.505,.56,'Batesville, IN'],[.615,.67,'Greensburg, IN'],[.745,.80,'Shelbyville, IN']].find(t=>f>t[0]-.01&&f<t[1]+.01&&bd<650*650);if(T)return T[2];
   return x>OH_IN?'Hamilton County, OH':f<.47?'Dearborn County, IN':f<.59?'Ripley County, IN':f<.71?'Decatur County, IN':f<.9?'Shelby County, IN':'Marion County, IN';}}return null;}
Object.assign(exports,{OH_IN,SHIFT,I74,PATHS,onPath,makePath,I74X,CORNERS,CURVES,onCurve,EE,OTR,KI,CHI,CINCY,RIVERPOINTE,WORLD,REGIONS,NS,EW,HWY,cells,LANDMARKS,special,CIRCLE,HOME,HOME_POOL,USS,LC_O,Z80,WRD,Z82,EXITS,OVERPASSES,edgeBoxes,inRegion,inCincy,placeName,MER,PERRY,IX0,IX1,IZ0,IZ1,WATER,BRIDGES,inWater,waterAt,onBridge,onRoad,polyStrips,rectPts,cutBridges,inPoly,scan});
