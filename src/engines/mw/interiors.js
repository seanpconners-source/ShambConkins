"use strict";
// Rooms you can walk into. Each room is built far outside the map (the game teleports you there through the door) so
// the street never has to be cut open. Local coordinates: lx 0 = the room's west wall, lz 0 = the street front; the
// room's front faces south like the building it belongs to (world z = z0 + D - lz), so the radar and compass agree.
//
// SLOW RIDE VINTAGE (Carlos & Crystal's shop, Fairfield Ave, Bellevue KY). Version 1, made from one inside photo of the
// shop and the owner's Street View shot (Dec 20): the camera in that photo stands near the back on the west side
// looking toward the east shop window, so the long clothing wall is the EAST wall. Marked GUESS = not seen in a photo
// yet (the owner is sending more): the west wall, the counter and the back of the room.
const SLOWRIDE={id:'slowride',name:'Slow Ride Vintage',x0:2000,z0:0,W:7.4,D:13,H:3.2,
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
 spawn:[3.7,1.7]};
// MOM & DAD'S (owner's parents, Chris and Angie: the end unit of the riverside townhome row in Dayton, KY; NO address in the
// game). Main floor made from the owner's 24 listing photos (Dec 20) of the same plan in another unit, MIRRORED (owner:
// "like this but mirrored"): street front = lz 0 (front door + sidelights, coat closet, stairs up and down), the kitchen in
// the middle on the party (east) wall (espresso shaker cabinets, speckled granite, white subway backsplash with a glass
// strip, stainless range + microwave + fridge, an island with a breakfast-bar overhang and three pendants), a powder room
// by the kitchen, and the great room at the river end (oak floor, gray walls, navy accent wall round the gas fireplace on
// the west end wall, a picture window and sliders to the deck on the river wall). The house was empty in the photos:
// furniture = GUESS. Upstairs (bedrooms, baths, laundry) and the walk-out basement are not built yet.
// mirror: the listing was the other end unit; the real house is its mirror image (lx below = listing coordinates)
const MOMDAD={id:'momdad',name:"Mom & Dad's",x0:2100,z0:0,W:8.1,D:14,H:2.75,mirror:true,
 door:[1.2,2.15],
 items:[
  ['closet',3.0,0,4.45,.62,1],// coat closet (double white doors) by the entry
  ['stairsUp',6.95,.35,8.1,4.45,1],// carpeted stairs up along the party wall
  ['stairsDown',5.6,.35,6.95,3.4,1],// the stairs down to the walk-out basement, behind a half wall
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
 people:{dad:['chris-parent',1.6,10.3],mom:['angie-parent',4.0,6.9]},
 spawn:[1.7,1.25]};
const ROOMS={slowride:SLOWRIDE,momdad:MOMDAD};

// a mirrored room (r.mirror) runs lx from its EAST wall
function toWorld(r,lx,lz){return [r.x0+(r.mirror?r.W-lx:lx),r.z0+r.D-lz];}
function toLocal(r,x,z){const lx=x-r.x0;return [r.mirror?r.W-lx:lx,r.z0+r.D-z];}
// solid boxes (kind 'int': the camera's building pull-in ignores them; the game clamps the camera to the room instead)
function interiorSolids(){const out=[];
 for(const r of Object.values(ROOMS)){const t=.3,W=r.W,D=r.D,H=r.H,b=(lx0,lz0,lx1,lz1)=>{const [xa,za]=toWorld(r,lx0,lz1),[xb,zb]=toWorld(r,lx1,lz0);out.push({x0:Math.min(xa,xb),x1:Math.max(xa,xb),z0:za,z1:zb,top:H,kind:'int'});};
  b(-t,-t,0,D+t);b(W,-t,W+t,D+t);b(-t,D,W+t,D+t);b(-t,-t,r.door[0],0);b(r.door[1],-t,W+t,0);b(r.door[0],-t-1,r.door[1],-t);
  for(const it of r.items)if(it[5])b(it[1],it[2],it[3],it[4]);}
 return out;}
function roomAt(x,z){for(const r of Object.values(ROOMS))if(x>r.x0-1&&x<r.x0+r.W+1&&z>r.z0-1&&z<r.z0+r.D+2)return r;return null;}
Object.assign(exports,{ROOMS,SLOWRIDE,MOMDAD,toWorld,toLocal,interiorSolids,roomAt});
