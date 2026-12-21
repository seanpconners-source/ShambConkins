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
const CINCY={x0:-330,x1:1090,z0:-378,z1:800};// the old map (everything else is 'north')
const MER=-600;// Meridian St = the line of I-74 coming in from the south
const XS=[['West St',-888],['Senate Ave',-816],['Capitol Ave',-744],['Illinois St',-672],['Meridian St',MER],['Pennsylvania St',-528],['Delaware St',-456],['Alabama St',-384],['East St',-312]];
const ZS=[['North St',-4972],['Michigan St',-4888],['New York St',-4804],['Ohio St',-4720],['Market St',-4636],['Washington St',-4552],['Maryland St',-4468],['Georgia St',-4384],['South St',-4300]];
const IX0=-888,IX1=-312,IZ0=-4972,IZ1=-4300;
const CIRCLE={x:MER,z:-4636,r:30,ring:44};// Monument Circle: the monument's plaza (r) inside the ring road (ring)
const HOME_Z=-5800,RIVER_W={z0:-5965,z1:-5905};// the homes' street (a made-up name in the game) + the White River north of them
const PERRY=-2300;// the plant's street (made-up name in the game), Whitestown

const NS=[
 ['I-74',MER,IZ1,-336],
 ...XS.filter(([n])=>n!=='Meridian St').map(([n,x])=>[n,x,IZ0,IZ1]),
 ['Meridian St',MER,-4552,IZ1],['Meridian St',MER,HOME_Z,-4720],
 ['River Rd',-1300,HOME_Z,-5700],
 ['Commerce Dr',PERRY,-5400,-4888],['Park Dr',-2080,-5400,-5160]];
const EW=[
 ...ZS.filter(([n])=>n!=='Market St').map(([n,z])=>[n,z,IX0,IX1]),
 ['Market St',-4636,IX0,-672],['Market St',-4636,-528,IX1],
 ['I-65',-4888,PERRY,IX0],
 ['86th St',-5700,-1300,MER],['Riverbend Ln',HOME_Z,-1300,MER],
 ['Whitestown Pkwy',-5400,PERRY,-2080],['Industrial Pkwy',-5160,PERRY,-2080]];
const HWY=new Set(['I-74','I-65']);

// where you can be (the edge walls fill everything else in WORLD)
const REGIONS=[CINCY,
 {x0:-640,x1:-320,z0:-362,z1:-310,name:'9th St'},
 {x0:-690,x1:-510,z0:-4320,z1:-320,name:'I-74',hwy:true},
 {x0:-980,x1:-240,z0:-5060,z1:-4150,name:'Downtown Indianapolis'},
 {x0:-690,x1:-510,z0:-5700,z1:-5040,name:'Meridian St'},
 {x0:-1360,x1:-510,z0:-5975,z1:-5640,name:'White River'},
 {x0:-2340,x1:-880,z0:-4960,z1:-4820,name:'I-65',hwy:true},
 {x0:-2580,x1:-2040,z0:-5470,z1:-4820,name:'Whitestown'}];
const WORLD={x0:-2640,x1:1100,z0:-6010,z1:810};

// Indy blocks. The four blocks round Meridian & Market are one: Monument Circle.
function cells(){const out=[],xs=XS.map(q=>q[1]),zs=ZS.map(q=>q[1]);
 for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){const x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1];
  if(x0>=-672&&x1<=-528&&z0>=-4720&&z1<=-4552)continue;out.push({x0,x1,z0,z1,town:'indy'});}
 out.push({x0:-672,x1:-528,z0:-4720,z1:-4552,town:'indy'});// the circle
 out.push({x0:-888,x1:-672,z0:-4300,z1:-4170,town:'indy'});// the stadium, south of South St
 out.push({x0:-976,x1:-888,z0:-4720,z1:-4552,town:'indy',westEdge:true});// the blue hotel, west of West St
 // north side: the riverside street (homes on the river side, Home among them) and the houses between 86th and the drive
 for(const [x0,x1] of [[-1300,-960],[-960,-860],[-860,-600]])out.push({x0,x1,z0:-5905,z1:HOME_Z,town:'river',noWalkN:true});
 for(const [x0,x1] of [[-1300,-950],[-950,-600]])out.push({x0,x1,z0:HOME_Z,z1:-5700,town:'burbs'});
 // Whitestown business park along the plant's street
 out.push({x0:-2540,x1:PERRY,z0:-5420,z1:-4888,town:'park'},{x0:PERRY,x1:-2080,z0:-5400,z1:-5160,town:'park'},{x0:PERRY,x1:-2080,z0:-5160,z1:-4888,town:'park'});
 return out;}
const LANDMARKS=[
 {id:'circle',name:'Monument Circle',x0:-672,z0:-4720},
 {id:'salesforce',name:'Salesforce Tower',x0:-528,z0:-4720},
 {id:'statehouse',name:'Indiana Statehouse',x0:-816,z0:-4636},
 {id:'union',name:'Union Station',x0:-672,z0:-4384},
 {id:'fieldhouse',name:'Gainbridge Fieldhouse',x0:-528,z0:-4384},
 {id:'lucas',name:'Lucas Oil Stadium',x0:-888,z0:-4300},
 {id:'jw',name:'JW Marriott',x0:-976,z0:-4720},
 {id:'indyhome',name:'Home',x0:-960,z0:-5905},
 {id:'uss',name:'Unlimited Savory Systems',x0:PERRY,z0:-5400},
];
// what stands on the Indy cells that are landmarks. ctx = {blds,parks,lots,plazas,R,pick,split}
function special(c,lm,ctx){const {blds,lots,plazas,R,pick,split}=ctx,L=c.lot,cx=(L.x0+L.x1)/2,cz=(L.z0+L.z1)/2;
 switch(lm.id){
 case 'circle':{// a ring of buildings round the circle, the plaza + monument in the middle (world.js draws the ring road)
  plazas.push({kind:'circle',x:CIRCLE.x,z:CIRCLE.z,r:CIRCLE.r,ring:CIRCLE.ring,x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1});
  const k=CIRCLE.ring+6;for(const [x0,x1] of [[L.x0,CIRCLE.x-k*.55],[CIRCLE.x+k*.55,L.x1]])for(const [z0,z1] of [[L.z0,CIRCLE.z-k*.55],[CIRCLE.z+k*.55,L.z1]]){
   blds.push({x0,x1,z0,z1,h:18+R()*30,style:pick(['brickTan','stone','brick','deco']),shop:true,row:true});}
  return true;}
 case 'salesforce':// the tallest: a granite-and-glass tower stepping in near the top, two masts on the roof
  blds.push({...L,h:16,style:'stone',shop:true});blds.push({x0:L.x0+10,x1:L.x1-10,z0:L.z0+12,z1:L.z1-12,y0:16,h:118,style:'glassGreen',lm:'salesforce'});
  blds.push({x0:L.x0+16,x1:L.x1-16,z0:L.z0+18,z1:L.z1-18,y0:134,h:14,style:'stone',lm:'salesforce',roof:'masts'});return true;
 case 'statehouse':blds.push({x0:L.x0+5,x1:L.x1-5,z0:L.z0+16,z1:L.z1-16,h:20,style:'hall',roof:'dome',lm:'statehouse'});plazas.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1,kind:'lawn'});return true;
 case 'union':blds.push({x0:L.x0+4,x1:L.x1-4,z0:L.z0+20,z1:L.z1,h:14,style:'brick',lm:'union',roof:'clock'});lots.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z0+18,cars:true});return true;
 case 'fieldhouse':blds.push({...L,h:20,style:'brick',lm:'fieldhouse',roof:'barrel',sign:'FIELDHOUSE'});return true;
 case 'lucas':blds.push({x0:L.x0+10,x1:L.x1-10,z0:L.z0+8,z1:L.z1-10,h:32,style:'brickTan',lm:'lucas',roof:'barrel'});return true;
 case 'jw':blds.push({x0:L.x0+4,x1:L.x1-2,z0:L.z0+20,z1:L.z1-20,h:100,style:'glassBlue',lm:'jw'});return true;
 case 'indyhome':home(c,ctx);return true;
 case 'uss':uss(c,ctx);return true;}
 return false;}
// HOME (owner's Street View + floor plan + map/aerial shots, Dec 21): a two-storey blue-gray lap-siding box with a hip
// roof on the right, a one-storey wing on the left with a white-railed deck, a covered front porch on white square
// columns, a detached two-door garage back on the left, a big circle drive with a gravel island edged in rocks and
// railroad ties, tall trees everywhere. Faces the street, the above-ground pool behind it on the right (the plan's
// pool), a shed further back, then woods down to the river. In the game the street is south and the river north.
const HOME={x0:-925,z0:-5866,w:13.6,d:13.6};// the house's footprint (the floor plan's 44'6" square)
const HOME_POOL={x:-913,z:-5876,rx:5.4,rz:3.2};// the above-ground pool (oval) behind the house
function home(c,{blds,lots,plazas}){const h=HOME,x0=h.x0,z1=h.z0+h.d;
 blds.push({x0:x0+5.2,x1:x0+h.w,z0:h.z0,z1,h:6.6,style:'bluesiding',lm:'indyhome',roof:'hip',porch:'s'});// two storeys on the right
 blds.push({x0,x1:x0+5.2,z0:h.z0+1.5,z1,h:3.3,style:'bluesiding',lm:'indyhome-wing',roof:'hip'});// the one-storey wing
 blds.push({x0:x0-16,x1:x0-8,z0:h.z0-4,z1:h.z0+3.5,h:3.2,style:'bluesiding',lm:'indyhome-garage',roof:'gable',extDoors:[{side:'s',at:1.1+1.25,w:2.5,h:2.2,kind:'garage'},{side:'s',at:-1.25-.6,w:2.5,h:2.2,kind:'garage'}]});
 blds.push({x0:x0+19,x1:x0+27,z0:h.z0-25,z1:h.z0-17,h:3,style:'siding',lm:'indyhome-shed',roof:'gable'});// the outbuilding back by the woods
 plazas.push({kind:'circleDrive',x:x0+4,z:z1+11,r:12,ri:7,x0:x0-18,x1:x0+h.w+6,z0:h.z0-6,z1:c.lot.z1});
 plazas.push({kind:'pool',...HOME_POOL});
 plazas.push({kind:'woods',x0:c.lot.x0,x1:c.lot.x1,z0:c.lot.z0,z1:h.z0-6,keep:[[HOME_POOL.x,HOME_POOL.z,8],[x0+23,h.z0-21,7],[x0+6,h.z0-6,9]]});
 lots.push({x0:x0-17,x1:x0-7,z0:h.z0+3.5,z1:z1+2,cars:false,gravel:true});}
// UNLIMITED SAVORY SYSTEMS (owner's Street View + office plan + aerial, Dec 21): a long white ribbed-metal plant with a
// blue stripe over a white split-face block base. A corner lot: the short end faces the main street (Industrial Pkwy in
// the game) with the parking in front of it; the side street (Commerce Dr) runs along the left long side behind a strip
// of grass with the office door, the picnic tables and the landscaping; the driveway runs up the right side past
// parked trailers to the docks at the back; a field behind; the black monument sign at the corner; the blue dust
// collector + silo at the back end. Street names in the game are made up.
const USS={x0:-2262,z0:-5296,w:72,d:94};
function uss(c,{blds,lots,plazas}){const u=USS,x1=u.x0+u.w,z1=u.z0+u.d,L=c.lot;
 blds.push({x0:u.x0,x1,z0:u.z0,z1,h:9.5,style:'ussmetal',lm:'uss',extDoors:[{side:'w',at:-28,w:1.9,h:2.3,kind:'door'},{side:'e',at:30,w:4.2,h:4.4,kind:'garage'},{side:'e',at:42,w:3,h:3,kind:'garage'},{side:'e',at:50,w:3,h:3,kind:'garage'}]});
 lots.push({x0:u.x0+2,x1:x1-4,z0:z1+3,z1:L.z1-2,cars:true});// the parking in front of the short end, on the main street
 plazas.push({kind:'ussyard',x0:x1,x1:x1+18,z0:u.z0-8,z1:L.z1});// the driveway up the right side to the docks
 for(let i=0;i<3;i++){const tz=u.z0+8+i*17;plazas.push({kind:'trailer',x0:x1+14.6,x1:x1+17.2,z0:tz,z1:tz+14.6});}// trailers along the driveway
 plazas.push({kind:'ussfield',x0:L.x0,x1:L.x1,z0:L.z0,z1:u.z0-10});}// the field behind
// the rural stretch: town signs and exits along I-74 (z from Cincinnati north), farm spots either side
const EXITS=[[-700,'WELCOME TO INDIANA'],[-1300,'BATESVILLE 1 MI'],[-2100,'GREENSBURG EXIT 134'],[-3000,'SHELBYVILLE 1 MI'],[-3700,'INDIANAPOLIS 7']];
const OVERPASSES=[-1650,-2650,-3450];
function inRegion(x,z,m=0){return REGIONS.some(r=>x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m);}
// boxes that fill WORLD minus the regions (the edge walls): sweep the region x-edges into strips
function edgeBoxes(top=9){const xs=[...new Set([WORLD.x0,WORLD.x1,...REGIONS.flatMap(r=>[r.x0,r.x1])])].filter(x=>x>=WORLD.x0&&x<=WORLD.x1).sort((a,b)=>a-b),out=[];
 for(let i=0;i+1<xs.length;i++){const xa=xs[i],xb=xs[i+1],xm=(xa+xb)/2;const iv=REGIONS.filter(r=>r.x0<=xm&&r.x1>=xm).map(r=>[r.z0,r.z1]).sort((a,b)=>a[0]-b[0]);
  let z=WORLD.z0;for(const [a,b] of iv){if(a>z)out.push({x0:xa,x1:xb,z0:z,z1:a,top,kind:'edge'});z=Math.max(z,b);}if(z<WORLD.z1)out.push({x0:xa,x1:xb,z0:z,z1:WORLD.z1,top,kind:'edge'});}
 // round the outside
 out.push({x0:WORLD.x0-40,x1:WORLD.x0,z0:WORLD.z0-40,z1:WORLD.z1+40,top,kind:'edge'},{x0:WORLD.x1,x1:WORLD.x1+40,z0:WORLD.z0-40,z1:WORLD.z1+40,top,kind:'edge'},
  {x0:WORLD.x0,x1:WORLD.x1,z0:WORLD.z0-40,z1:WORLD.z0,top,kind:'edge'},{x0:WORLD.x0,x1:WORLD.x1,z0:WORLD.z1,z1:WORLD.z1+40,top,kind:'edge'});
 return out;}
const inCincy=(x,z)=>x>=CINCY.x0&&x<=CINCY.x1&&z>=CINCY.z0&&z<=CINCY.z1;
// a place name for the HUD
function placeName(x,z){if(z>RIVER_W.z0&&z<RIVER_W.z1)return 'White River';
 if(x<-2000)return 'Whitestown, IN';if(z<-5650)return x>-990&&x<-860&&z>-5905?'Home':'White River';if(z<-5060)return 'Meridian St · Indianapolis';
 if(z<-4320&&z>-4960&&x<-880&&x>-2400)return 'I-65';
 if(z<=-4150){const lm=LANDMARKS.find(l=>{const cc=l;return x>=cc.x0&&x<=cc.x0+(l.id==='circle'?144:l.id==='lucas'?216:l.id==='jw'?88:72)&&z>=cc.z0&&z<=cc.z0+(l.id==='circle'?168:l.id==='lucas'?130:84);});return lm?lm.name:'Downtown Indianapolis';}
 if(x<-330&&z<-322)return z>-1000?'I-74 · Ohio':z>-2400?'I-74 · Indiana':'I-74 · Shelby County';return null;}
Object.assign(exports,{CINCY,WORLD,REGIONS,NS,EW,HWY,cells,LANDMARKS,special,CIRCLE,RIVER_W,HOME,HOME_POOL,USS,EXITS,OVERPASSES,edgeBoxes,inRegion,inCincy,placeName,MER,PERRY,HOME_Z,IX0,IX1,IZ0,IZ1});
