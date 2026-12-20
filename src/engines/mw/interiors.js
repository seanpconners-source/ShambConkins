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
const ROOMS={slowride:SLOWRIDE};

function toWorld(r,lx,lz){return [r.x0+lx,r.z0+r.D-lz];}
// solid boxes (kind 'int': the camera's building pull-in ignores them; the game clamps the camera to the room instead)
function interiorSolids(){const out=[];
 for(const r of Object.values(ROOMS)){const t=.3,W=r.W,D=r.D,H=r.H,b=(lx0,lz0,lx1,lz1)=>{const [xa,za]=toWorld(r,lx0,lz1),[xb,zb]=toWorld(r,lx1,lz0);out.push({x0:xa,x1:xb,z0:za,z1:zb,top:H,kind:'int'});};
  b(-t,-t,0,D+t);b(W,-t,W+t,D+t);b(-t,D,W+t,D+t);b(-t,-t,r.door[0],0);b(r.door[1],-t,W+t,0);b(r.door[0],-t-1,r.door[1],-t);
  for(const it of r.items)if(it[5])b(it[1],it[2],it[3],it[4]);}
 return out;}
function roomAt(x,z){for(const r of Object.values(ROOMS))if(x>r.x0-1&&x<r.x0+r.W+1&&z>r.z0-1&&z<r.z0+r.D+2)return r;return null;}
Object.assign(exports,{ROOMS,SLOWRIDE,toWorld,interiorSolids,roomAt});
