"use strict";
// Rooms you can walk into. Each room is built far outside the map (the game teleports you there through the door) so
// the street never has to be cut open. Local coordinates: lx 0 = the room's west wall, lz 0 = the street front; the
// room's front faces south like the building it belongs to (world z = z0 + D - lz), so the radar and compass agree.
//
// SLOW RIDE VINTAGE (Carlos & Crystal's shop, Fairfield Ave, Bellevue KY). Version 1, made from one inside photo of the
// shop and the owner's Street View shot (Dec 20): the camera in that photo stands near the back on the west side
// looking toward the east shop window, so the long clothing wall is the EAST wall. Marked GUESS = not seen in a photo
// yet (the owner is sending more): the west wall, the counter and the back of the room.
const SLOWRIDE={id:'slowride',name:'Slow Ride Vintage',hud:['SLOW RIDE','Vintage · Bellevue, KY · walk out the door to leave','#f3b13b'],x0:2000,z0:0,W:7.4,D:13,H:3.2,
 door:[3.25,4.15],// the recessed front door between the two display windows
 items:[
  // [kind, lx0, lz0, lx1, lz1, solid?]
  ['wallRack',6.85,1.7,7.4,9.6,1],// east wall: pipe shelf up high (hats, denim jackets), two rails of shirts under it
  ['bootBench',6.75,.85,7.35,1.55,1],// boots on a little bench by the window corner
  ['jeansWindow',4.55,.45,6.95,.95,1],// a rail of jeans hung along the east display window
  ['eastWindowShelf',4.4,.05,7.05,.45,1],// the sill: hats, a star helmet, flowers, plants; COLD BEER sign + OPEN neon in the glass
  ['rug',4.6,1.0,6.9,2.5,0],// southwest-pattern rug in front of the window
  ['pantsRack',4.15,2.9,4.95,7.6,1],// the long double rack of jeans/pants down the middle (photo foreground)
  ['glassesTable',2.2,1.9,3.2,2.9,1],// white pedestal table: sunglasses stand, wooden beer crate, plant in a yellow pot
  ['checkerMat',3.05,.15,4.35,1.35,0],// checkered mat inside the door
  ['westWindow',.3,.05,3.0,1.0,1],// west display window: mannequin + the round VINTAGE sign (Street View)
  ['westRack',0,2.2,.6,8.8,1],// GUESS: jackets/dresses on the west wall
  ['counter',.3,9.7,2.7,10.5,1],// GUESS: counter + register at the back west
  ['fitting',4.6,12.1,6.6,13,1],// GUESS: fitting room curtain at the back
  ['plantFloor',6.6,9.9,7.2,10.5,1],
 ],
 carlos:[1.5,11.1],// GUESS: Carlos behind the counter
 links:[{box:[3.25,0,4.15,.7],to:'out',exit:'slowride'}],
 spawn:[3.7,1.7],face:[0,1]};
// MOM & DAD'S (owner's parents, Chris and Angie: the end unit of the riverside townhome row in Dayton, KY; NO address in the
// game). Main floor made from the owner's 24 listing photos (Dec 20) of the same plan in another unit, MIRRORED (owner:
// "like this but mirrored"), then the owner's corrections (Dec 21): facing the street wall from inside, the stairs UP are
// on the left and the stairs DOWN on the right, the door to the garage right of them, and the front door is on the left
// (east, end) wall just back from that corner. The kitchen in the middle on the party wall (espresso shaker cabinets,
// speckled granite, white subway backsplash, stainless appliances, an island with three pendants), a powder room by the
// kitchen, the great room at the river end (navy accent wall round the gas fireplace, a picture window and sliders to the
// deck). Furniture = GUESS (the house was empty in the photos). GUESS too: the garage size (a one-car garage in front of the
// west half of the unit). The other floors (momdad-up, -down), the garage and the deck are rooms of their own (below),
// joined by `links`: walk into a link's box and you are taken to the other room (stairs, doors) or out to the street.
// mirror: the listing was the other end unit; the real house is its mirror image (lx below = listing coordinates;
// lx 0 = the EAST end wall = on your left when you face the street wall from inside)
const MOMDAD={id:'momdad',name:"Mom & Dad's",hud:["MOM & DAD'S",'Dayton, KY · front door, garage, stairs up and down','#ff8ad8'],x0:2100,z0:0,W:8.1,D:14,H:2.75,mirror:true,
 items:[
  ['closet',6.0,0,7.5,.62,1],// coat closet (double white doors) on the street wall, right of the garage door
  ['stairsUp',1.25,1.3,2.45,4.45,1],// the flight up: starts at the front (you step on from the entry, by the front door)
  ['stairWall',2.45,.35,2.55,4.45,1],// half wall between the two flights
  ['stairsDown',2.55,1.3,3.75,4.45,1],// the well down to the walk-out basement (you step in from the front hall)
  ['wellWall',3.75,1.3,3.85,4.55,1],['wellBack',2.45,4.45,3.85,4.55,1],
  ['powder',5.0,4.5,8.1,6.3,1],// powder room (door on its west side)
  ['fridge',5.0,6.3,5.92,7.08,1],
  ['baseNorth',5.92,6.3,7.5,6.92,1],// counter run along the powder-room wall
  ['baseEast',7.48,6.3,8.1,9.7,1],// counter run along the party wall: range, sink, dishwasher
  ['island',4.4,7.6,6.2,9.05,1],
  ['column',3.95,9.75,4.3,10.1,1],// square column at the kitchen corner (owner's photos of the same model unit)
  ['sofa',3.35,10.5,4.25,13.2,1],// GUESS: sofa facing the fireplace
  ['coffee',1.75,11.3,2.6,12.5,1],// GUESS
  ['chair',1.0,13.0,1.9,13.85,1],// GUESS: armchair in the river corner
  ['dining',1.2,7.7,3.0,9.3,1],// GUESS: dining table + six chairs under the pendant
  ['hearth',0,11.05,.42,12.85,1],
 ],
 frontDoor:[.45,1.35],// on the lx 0 (east) wall, lz from the street corner
 garageDoor:[4.5,5.4],// on the street wall
 links:[
  {box:[0,.4,.55,1.4],to:'out',exit:'momdad'},
  {box:[1.25,.35,2.45,1.25],to:'momdad-up',at:[1.85,5.1],face:[0,1],say:'Upstairs'},
  {box:[2.55,.35,3.75,1.25],to:'momdad-down',at:[3.15,5.2],face:[0,1],say:'Downstairs'},
  {box:[4.5,0,5.4,.5],to:'momdad-garage',at:[3.15,5.4],face:[0,-1],say:'The garage'},
  {box:[4.0,13.55,7.6,14],to:'momdad-deck',at:[5.8,1.0],face:[0,1],say:'The deck'},
 ],
 people:{dad:['chris-parent',1.6,10.3,{kit:'m',outfit:5,hair:3,yaw:-Math.PI/2}],mom:['angie-parent',4.0,6.9,{kit:'f',outfit:2,hair:2,yaw:Math.PI*.75}]},
 spawn:[.85,.9],face:[1,0]};
// The rest of the house (Dec 21): nobody has photos of these floors yet, so all of it is a GUESS after the usual plan of
// these three-storey riverside townhomes. Same mirrored listing coordinates as the main floor.
const WALL='home-wall',CEIL='home-ceil';
const MD_UP={id:'momdad-up',name:"Mom & Dad's · upstairs",hud:["MOM & DAD'S",'Upstairs · take the stairs back down','#ff8ad8'],x0:2120,z0:0,W:8.1,D:14,H:2.5,mirror:true,
 tex:{floor:'md-carpet',wall:WALL,ceil:CEIL},
 floors:[[5.2,4.6,8.1,7.2,'md-tile'],[5.5,8.4,8.1,11.0,'md-tile'],[5.2,7.2,8.1,8.4,'md-tile']],
 openings:[['f',4.0,6.6,.85,2.05,'win'],['b',1.0,3.0,.85,2.1,'win'],['b',5.2,7.4,.85,2.1,'win'],['l',11.2,12.6,.85,2.05,'win'],['l',5.4,6.3,.9,2.0,'win']],
 parts:[[2.5,0,2.6,4.6],[2.5,4.6,8.1,4.7,[[3.0,3.9]]],[5.2,4.7,5.3,8.4,[[5.6,6.4],[7.4,8.2]]],[5.3,7.15,8.1,7.25],
  [0,8.4,8.1,8.5,[[1.0,1.9]]],[5.5,8.5,5.6,11.0,[[9.4,10.2]]],[5.6,10.95,8.1,11.05],[3.6,8.5,3.7,10.2],[3.7,10.15,5.5,10.25,[[4.1,4.9]]]],
 items:[
  ['stairHole',1.25,.35,2.45,3.7,1],['railing',2.45,.35,2.5,4.45,1,{y:.95}],
  // primary bedroom (river end)
  ['bed',6.0,11.4,8.1,13.5,1,{head:'r',col:[236,232,224]}],['nightstand',7.55,10.95,8.1,11.4,1],['nightstand',7.55,13.5,8.1,13.95,1],
  ['dresser',0,9.2,.55,10.9,1],['tv',0,9.6,.08,10.5,0,{y:1.35}],['armchair',1.0,12.8,1.9,13.8,1],['rug',3.4,11.2,6.2,13.6,0,{col:[150,140,124]}],['lamp',.4,13.4,.7,13.7,1],
  // walk-in closet + primary bath
  ['shelf',3.7,8.5,5.5,8.95,1],['hangRail',3.7,9.0,4.1,10.15,1],['hangRail',5.1,9.0,5.5,10.15,1],
  ['vanity',7.5,8.5,8.1,10.5,1,{double:true}],['shower',5.6,8.5,6.8,9.6,1],['toilet',7.5,10.5,8.1,10.95,1],
  // hall bath + laundry
  ['tub',7.4,4.7,8.1,6.4,1],['vanity',5.3,6.6,6.4,7.15,1],['toilet',6.5,6.6,7.0,7.15,1],
  ['washer',7.4,7.25,8.1,7.85,1],['dryer',7.4,7.85,8.1,8.4,1],['shelf',5.3,7.25,5.6,8.4,1],
  // second bedroom (street side)
  ['bed',6.4,1.0,8.1,2.6,1,{head:'r',col:[180,196,214]}],['nightstand',7.6,.4,8.1,.95,1],['desk',2.7,.1,4.0,.65,1],['chair',3.1,.7,3.6,1.2,0],['dresser',4.8,4.1,6.3,4.6,1],
  ['bookcase',0,5.0,.4,6.2,1],['art',0,6.8,.05,7.6,0,{y:1.5}],['plant',4.6,5.0,5.0,5.4,1],
 ],
 links:[{box:[1.3,3.7,2.4,4.45],to:'momdad',at:[.8,1.05],face:[0,1],say:'Downstairs'}],
 spawn:[1.85,5.1],face:[0,1]};
const MD_DOWN={id:'momdad-down',name:"Mom & Dad's · basement",hud:["MOM & DAD'S",'Walk-out basement · sliders to the patio','#ff8ad8'],x0:2140,z0:0,W:8.1,D:14,H:2.45,mirror:true,
 tex:{floor:'md-lvp',wall:WALL,ceil:CEIL},
 floors:[[3.85,0,8.1,4.6,'md-concrete'],[5.6,4.6,8.1,7.2,'md-tile'],[0,0,2.45,4.6,'md-carpet']],
 openings:[['b',4.0,7.6,0,2.1,'slider'],['b',.6,2.8,.9,2.0,'win'],['l',9.0,11.0,.9,2.0,'win']],
 parts:[[2.45,0,2.55,4.6],[0,4.6,2.55,4.7,[[1.2,2.0]]],[3.85,0,3.95,4.6],[3.85,4.6,8.1,4.7,[[4.2,5.0]]],[5.6,4.7,5.7,7.2,[[5.8,6.6]]],[5.7,7.15,8.1,7.25]],
 items:[
  ['stairs',2.55,.35,3.75,3.7,1],
  // family room: Dad's Bengals corner, the big TV, a sectional, the pool table, a wet bar on the party wall
  ['sectional',.1,10.2,3.2,12.6,1,{back:'l',col:[70,66,62]}],['coffee',1.4,10.6,2.4,11.8,1],['tvWall',0,10.4,.1,12.4,0,{y:1.5,w:2.0}],
  ['poolTable',3.9,8.2,5.4,10.8,1],['bar',7.4,7.6,8.1,10.6,1],['stool',6.9,8.2,7.3,8.6,0],['stool',6.9,9.2,7.3,9.6,0],['dartboard',8.08,11.3,8.1,11.9,0,{y:1.7}],
  ['bengals',8.08,12.4,8.1,13.6,0,{y:1.5}],['fridge2',7.5,10.7,8.1,11.3,1],['rug',.9,9.8,3.6,12.9,0,{col:[96,90,84]}],['plant',.2,13.3,.6,13.7,1],
  // bedroom (guest), full bath, the mechanical room
  ['bed',0,.3,1.6,2.4,1,{head:'f',col:[214,206,190]}],['nightstand',1.65,.1,2.2,.6,1],['dresser',0,3.4,.5,4.5,1],
  ['shower',7.0,4.75,8.1,5.9,1],['vanity',5.7,6.5,6.8,7.1,1],['toilet',7.4,6.4,8.1,7.1,1],
  ['furnace',7.2,.2,8.0,1.0,1],['heater',7.25,1.3,7.85,1.9,1],['shelf',4.0,.05,6.8,.55,1],['boxes',4.0,2.6,5.0,3.6,1],['boxes',6.4,3.4,7.3,4.4,1],['xmas',5.2,2.9,6.1,3.9,1],
 ],
 links:[{box:[2.6,3.7,3.7,4.45],to:'momdad',at:[4.4,.95],face:[1,0],say:'Upstairs'},{box:[4.0,13.55,7.6,14],to:'out',exit:'momdad-patio'}],
 spawn:[3.15,5.2],face:[0,1]};
// the garage (GUESS: one car, in front of the west half of the unit). Not mirrored: lx 0 = its west wall, lz 0 = the
// overhead door on the street, lz D = the wall it shares with the house.
const MD_GARAGE={id:'momdad-garage',name:"Mom & Dad's · garage",hud:["MOM & DAD'S",'The garage · the big door goes out to the street','#ff8ad8'],x0:2100,z0:30,W:3.9,D:6.2,H:2.7,
 tex:{floor:'md-garagefloor',wall:'md-drywall',ceil:'md-drywall'},
 openings:[['f',.3,3.6,0,2.3,'garage'],['b',2.7,3.6,0,2.05,'door']],
 items:[['car',.5,.8,2.4,5.4,1,{paint:[150,24,30]}],['wbench',3.1,1.2,3.9,3.2,1],['shelf',3.4,3.3,3.9,5.0,1],['fridge2',0,5.4,.6,6.0,1],['bins',0,.3,.4,1.2,1],['bike',0,1.6,.3,3.0,1]],
 links:[{box:[2.7,5.7,3.6,6.2],to:'momdad',at:[4.95,1.0],face:[0,1],say:'Into the house'},{box:[.3,0,3.6,.35],to:'out',exit:'momdad-garage'}],
 spawn:[3.15,5.3],face:[0,-1]};
// the deck off the great room (the real house has one on the river side: you can see it from the street map)
const MD_DECK={id:'momdad-deck',name:"Mom & Dad's · deck",hud:["MOM & DAD'S",'The deck over the river · the sliders go back in','#ff8ad8'],x0:2160,z0:0,W:8.1,D:3.4,H:3,mirror:true,outdoor:true,
 tex:{floor:'md-deck',wall:'md-siding'},edges:{f:'house',b:'rail',l:'rail',r:'none'},backdrop:'home-view',
 openings:[['f',4.0,7.6,0,2.15,'slider'],['f',.5,3.1,.55,2.2,'win']],
 items:[['grill',.3,.3,1.1,.9,1],['patioTable',1.6,1.4,2.6,2.4,1],['patioChair',1.3,1.0,1.7,1.4,0],['patioChair',2.5,2.4,2.9,2.8,0],['planter',7.4,2.7,7.9,3.2,1],['planter',.3,2.7,.8,3.2,1]],
 links:[{box:[4.0,0,7.6,.4],to:'momdad',at:[5.8,13.1],face:[0,-1],say:'Back inside'}],
 spawn:[5.8,1.0],face:[0,1]};
const ROOMS={slowride:SLOWRIDE,momdad:MOMDAD,'momdad-up':MD_UP,'momdad-down':MD_DOWN,'momdad-garage':MD_GARAGE,'momdad-deck':MD_DECK};
// doors from the street: which building (landmark) and which face of it, how far along that face (metres from its west
// or north end, or 'mid'), and where you appear inside. The game puts the trigger 1.4 m out from that wall.
const ENTRANCES=[
 {id:'slowride',lm:'slowride',side:'front',along:'mid',room:'slowride'},
 {id:'momdad',lm:'momdad',side:'e',along:-1.0,room:'momdad'},// the end wall, 1 m back from the street corner
 {id:'momdad-garage',lm:'momdad-garage',side:'s',along:'mid',room:'momdad-garage'},
 {id:'momdad-patio',lm:'momdad',side:'n',along:2.8,room:'momdad-down',at:[5.8,13.1],face:[0,-1]},
];
// world spot (x,z) of an entrance next to its building b, the yaw that faces out, and the outward normal
function entranceSpot(e,b){const side=e.side==='front'?(b.front==='n'?'n':'s'):e.side;
 const along=(a0,a1)=>e.along==='mid'?(a0+a1)/2:e.along<0?a1+e.along:a0+e.along;
 if(side==='s')return {x:along(b.x0,b.x1),z:b.z1+1.4,yaw:0,n:[0,1]};
 if(side==='n')return {x:along(b.x0,b.x1),z:b.z0-1.4,yaw:Math.PI,n:[0,-1]};
 if(side==='e')return {x:b.x1+1.4,z:along(b.z0,b.z1),yaw:Math.PI/2,n:[1,0]};
 return {x:b.x0-1.4,z:along(b.z0,b.z1),yaw:-Math.PI/2,n:[-1,0]};}

// a mirrored room (r.mirror) runs lx from its EAST wall
function toWorld(r,lx,lz){return [r.x0+(r.mirror?r.W-lx:lx),r.z0+r.D-lz];}
function toLocal(r,x,z){const lx=x-r.x0;return [r.mirror?r.W-lx:lx,r.z0+r.D-z];}
// a direction in room terms (dlx,dlz) -> world yaw (atan2(x,z), the game's convention)
function yawOf(r,d){const dx=(r.mirror?-1:1)*d[0],dz=-d[1];return Math.atan2(dx,dz);}
// partition walls: [lx0,lz0,lx1,lz1,doorGaps] -> pieces without the gaps (gaps run along the wall's long side)
function partPieces(p){const [x0,z0,x1,z1,gaps=[]]=p,alongX=x1-x0>=z1-z0,a0=alongX?x0:z0,a1=alongX?x1:z1,out=[];let a=a0;
 for(const [g0,g1] of gaps.slice().sort((u,v)=>u[0]-v[0])){if(g0>a)out.push([a,g0]);a=Math.max(a,g1);}if(a<a1)out.push([a,a1]);
 return out.map(([u,v])=>alongX?[u,z0,v,z1]:[x0,u,x1,v]);}
// solid boxes (kind 'int': the camera's building pull-in ignores them; the game clamps the camera to the room instead)
function interiorSolids(){const out=[];
 for(const r of Object.values(ROOMS)){const t=.3,W=r.W,D=r.D,H=r.H,b=(lx0,lz0,lx1,lz1,top=H)=>{const [xa,za]=toWorld(r,lx0,lz1),[xb,zb]=toWorld(r,lx1,lz0);out.push({x0:Math.min(xa,xb),x1:Math.max(xa,xb),z0:za,z1:zb,top,kind:'int'});};
  b(-t,-t,0,D+t);b(W,-t,W+t,D+t);b(-t,D,W+t,D+t);b(-t,-t,W+t,0);
  for(const p of r.parts||[])for(const q of partPieces(p))b(...q);
  for(const it of r.items)if(it[5])b(it[1],it[2],it[3],it[4]);}
 return out;}
function roomAt(x,z){for(const r of Object.values(ROOMS))if(x>r.x0-1&&x<r.x0+r.W+1&&z>r.z0-1&&z<r.z0+r.D+2)return r;return null;}
// the link whose box the point is in
function linkAt(r,x,z){const [lx,lz]=toLocal(r,x,z);for(const L of r.links||[]){const [a,b,c,d]=L.box;if(lx>=a&&lx<=c&&lz>=b&&lz<=d)return L;}return null;}
Object.assign(exports,{ROOMS,ENTRANCES,SLOWRIDE,MOMDAD,toWorld,toLocal,yawOf,partPieces,interiorSolids,roomAt,linkAt,entranceSpot});
