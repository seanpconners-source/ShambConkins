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
// deck). Furniture = GUESS (the house was empty in the photos). The garage is a two-car garage (owner, Dec 21) in front
// of the west part of the unit. The other floors (momdad-up, -down), the garage and the deck are rooms of their own (below),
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
  ['island',4.55,7.95,6.1,9.0,1],// (Dec 24: smaller, so you can walk between it, the fridge and the column)
  ['column',3.95,9.75,4.3,10.1,1],// square column at the kitchen corner (owner's photos of the same model unit)
  ['sofa',3.0,11.0,3.9,13.2,1],// GUESS: sofa facing the fireplace (clear of the column, so the kitchen joins the living room)
  ['coffee',1.75,11.3,2.6,12.5,1],// GUESS
  ['chair',1.0,13.0,1.9,13.85,1],// GUESS: armchair in the river corner
  ['dining',1.0,7.7,2.7,9.2,1],// GUESS: dining table + six chairs under the pendant
  ['hearth',0,11.05,.42,12.85,1],
 ],
 frontDoor:[.45,1.35],// on the lx 0 (east) wall, lz from the street corner
 garageDoor:[4.5,5.4],// on the street wall
 links:[
  {box:[0,.4,.3,1.4],to:'out',exit:'momdad'},
  {box:[1.25,.35,2.45,1.25],to:'momdad-up',at:[1.85,5.1],face:[0,1],say:'Upstairs'},
  {box:[2.55,.35,3.75,1.25],to:'momdad-down',at:[3.15,5.2],face:[0,1],say:'Downstairs'},
  {box:[4.5,0,5.4,.5],to:'momdad-garage',at:[5.3,4.85],face:[0,-1],say:'The garage'},
  {box:[4.0,13.55,7.6,14],to:'momdad-deck',at:[5.8,1.3],face:[0,1],say:'The deck'},
 ],
 people:{dad:['chris-parent',1.6,10.3,{kit:'m',outfit:5,hair:3,yaw:-Math.PI/2}],mom:['angie-parent',4.0,6.9,{kit:'f',outfit:2,hair:2,yaw:Math.PI*.75}]},
 spawn:[.75,2.05],face:[0,1]};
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
 links:[{box:[1.3,3.7,2.4,4.45],to:'momdad',at:[.75,2.05],face:[0,1],say:'Downstairs'}],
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
  ['furnace',7.2,.2,8.0,1.0,1],['heater',7.25,1.3,7.85,1.9,1],['shelf',4.0,.05,6.8,.55,1],['boxes',4.0,.6,4.9,1.4,1],['boxes',6.4,3.4,7.3,4.4,1],['xmas',5.6,1.6,6.5,2.5,1],// (Dec 24: the boxes had blocked the storage room's door)
 ],
 links:[{box:[2.6,3.7,3.7,4.45],to:'momdad',at:[4.35,1.8],face:[1,0],say:'Upstairs'},{box:[4.0,13.55,7.6,14],to:'out',exit:'momdad-patio'}],
 spawn:[3.15,5.2],face:[0,1]};
// the two-car garage (owner, Dec 21: "2 car garage"; the aerial: garages + driveways on the street side, decks on the
// back over the grass), in front of the west part of the unit. Not mirrored: lx 0 = its west wall, lz 0 = the
// overhead door on the street, lz D = the wall it shares with the house.
const MD_GARAGE={id:'momdad-garage',name:"Mom & Dad's · garage",hud:["MOM & DAD'S",'The two-car garage · the big door goes out to the street','#ff8ad8'],x0:2100,z0:30,W:6.2,D:6.4,H:2.7,
 tex:{floor:'md-garagefloor',wall:'md-drywall',ceil:'md-drywall'},
 openings:[['f',.65,5.55,0,2.15,'garage'],['b',4.9,5.8,0,2.05,'door']],
 items:[['car',.4,.7,2.3,5.3,1,{paint:[150,24,30]}],['car',2.95,.7,4.65,5.2,1,{paint:[196,198,202]}],['wbench',.1,5.75,2.4,6.4,1],['bins',2.5,5.95,3.4,6.4,1],
  ['shelf',5.85,.8,6.2,3.4,1],['fridge2',3.6,5.8,4.2,6.4,1]],
 links:[{box:[4.9,5.9,5.8,6.4],to:'momdad',at:[4.95,1.3],face:[0,1],say:'Into the house'},{box:[.65,0,5.55,.35],to:'out',exit:'momdad-garage'}],
 spawn:[5.3,4.85],face:[0,-1]};
// the deck off the great room (the real house has one on the river side: you can see it from the street map)
const MD_DECK={id:'momdad-deck',name:"Mom & Dad's · deck",hud:["MOM & DAD'S",'The deck over the river · the sliders go back in','#ff8ad8'],x0:2160,z0:0,W:8.1,D:3.4,H:3,mirror:true,outdoor:true,
 tex:{floor:'md-deck',wall:'md-siding'},edges:{f:'house',b:'rail',l:'rail',r:'none'},backdrop:'home-view',
 openings:[['f',4.0,7.6,0,2.15,'slider'],['f',.5,3.1,.55,2.2,'win']],
 items:[['grill',.3,.3,1.1,.9,1],['patioTable',1.6,1.4,2.6,2.4,1],['patioChair',1.3,1.0,1.7,1.4,0],['patioChair',2.5,2.4,2.9,2.8,0],['planter',7.4,2.7,7.9,3.2,1],['planter',.3,2.7,.8,3.2,1]],
 links:[{box:[4.0,0,7.6,.4],to:'momdad',at:[5.8,12.8],face:[0,-1],say:'Back inside'}],
 spawn:[5.8,1.3],face:[0,1]};
// HOME (the owner's house in Indianapolis; NO address in the game). Made from the owner's floor plan + Street View (Dec 21),
// the plan turned so its left side faces the street (the parking pad at the plan's top = the driveway on the left of the
// house from the street; the deck and porch on the plan's left = the front). Not mirrored: lx 0 = the west wall, lz 0 =
// the front. The big living room with the stone fireplace, the open kitchen with the bar stools, the studio with the DJ
// decks, the sunroom at the back, laundry, a half bath, the mud room by the back door. GUESS: which side faces the street
// (to check with the owner), most furniture apart from what the plan shows.
const HOMEI={id:'indyhome',name:'Home',hud:['HOME','Indianapolis · front door, back door by the laundry, sunroom','#7fd0ff'],x0:2200,z0:0,W:13.55,D:13.55,H:2.6,view:'ih-view',
 tex:{floor:'ih-wood',wall:'ih-wall',ceil:CEIL},
 floors:[[0,6.9,2.8,8.9,'md-tile'],[2.8,8.0,8.1,10.1,'md-tile'],[8.1,8.9,13.55,13.55,'ih-darkwood'],[7.6,0,13.55,4.5,'ih-carpet'],[0,8.9,8.1,13.55,'md-concrete']],
 openings:[['f',.45,1.65,0,2.05,'door'],['f',3.0,6.4,.75,2.1,'win'],['f',9.0,12.6,.75,2.1,'win'],['l',1.0,2.5,.9,2.05,'win'],['r',1.0,3.6,.9,2.05,'win'],['r',9.4,13.2,.5,2.2,'win'],['b',8.6,13.2,.5,2.2,'win'],['b',10.2,11.0,0,2.05,'door']],
 parts:[[0,6.8,4.7,6.9],[2.8,6.9,2.9,8.0,[[7.0,7.9]]],[2.8,7.95,8.1,8.05,[[3.0,3.8],[5.6,6.4]]],[2.8,8.05,2.9,10.1],[5.35,8.05,5.45,10.1,[[8.4,9.2]]],[2.8,10.05,8.1,10.15,[[6.2,7.2]]],[8.05,10.1,8.15,13.55],[0,8.85,2.8,8.95],
  [7.55,0,7.65,4.5,[[2.9,4.0]]],[7.6,4.45,13.55,4.55],[7.6,5.65,12.3,5.75],[8.1,8.85,13.55,8.95,[[8.3,9.1],[11.7,12.8]]]],
 items:[
  // living room: the stone fireplace on the west wall, the sectional, coffee table, the armchair, the dining table by the front windows
  ['fireplaceStone',0,2.9,.45,6.7,1],['tvWall',0,3.9,.06,5.7,0,{y:1.85}],['sectional',1.6,5.6,4.5,6.75,1,{back:'b',col:[46,44,42]}],['sofa',3.65,3.5,4.5,5.6,1,{back:'r',col:[46,44,42]}],
  ['coffee',2.4,4.3,3.0,5.3,1],['armchair',2.1,1.85,2.9,2.65,1,{back:'f',col:[52,50,48]}],['rug',1.5,3.0,4.5,6.0,0,{col:[120,96,80]}],['table',4.5,.55,5.9,1.85,1],// (Dec 24, owner: stuck by the couch and table: the table, armchair, sofa and sectional had walled the front door in; a 1 m walkway now)['lamp',.3,.3,.6,.6,1],
  // the pantry closet between the living room and the studio, the hall bookcase
  ['closetBox',6.9,.2,7.55,2.5,1],['bookcase',7.65,.35,8.0,2.4,1],// (Dec 24: the pantry box stood in the studio door and the bookcase closed the hall to the kitchen: both moved)
  // kitchen: the peninsula with four stools, the counters, range, sink, fridge, the little dining table by the sunroom doors
  ['counter',7.0,7.35,7.4,8.8,1],['stool',6.45,7.4,6.85,7.75,0],['stool',6.45,7.8,6.85,8.15,0],['stool',6.45,8.2,6.85,8.55,0],['stool',6.45,8.6,6.85,8.95,0],
  ['counter',7.4,8.3,10.7,8.85,1,{sink:8.6}],['counter',7.5,5.75,11.0,6.35,1,{range:9.7}],['fridgeSS',11.0,5.75,12.2,6.45,1],['rug',8.2,6.6,11.0,7.9,0,{col:[96,104,120]}],['table',12.3,6.75,13.4,7.85,1],
  // the studio: DJ decks on the east wall, the desk + gaming chair in the front corner, sofa, rug, speakers
  ['djBooth',12.85,1.6,13.55,3.6,1],['desk',11.8,.15,13.4,.9,1],['chair',12.3,.95,12.9,1.5,0],['sofa',9.7,3.6,11.4,4.45,1,{back:'b',col:[110,60,40]}],['rug',9.0,1.0,12.5,3.4,0,{col:[150,140,124]}],['speaker',13.1,.95,13.5,1.4,1],['speaker',13.1,3.75,13.5,4.2,1],
  // half bath, laundry, mud room
  ['toilet',.3,8.4,.85,8.85,1],['vanity',1.9,8.3,2.75,8.85,1],['washer',4.7,8.1,5.3,8.7,1],['dryer',4.7,8.7,5.3,9.3,1],['shelf',3.0,9.5,5.3,10.0,1],['bench',7.3,9.65,8.0,10.0,1],
  // sunroom: rockers, a table, plants
  ['patioChair',9.3,10.0,9.8,10.5,0],['patioChair',12.4,10.0,12.9,10.5,0],['patioTable',10.4,10.8,11.4,11.8,1],['plant',8.4,13.0,8.8,13.4,1],['plant',13.0,13.0,13.4,13.4,1],['armchair',12.4,11.8,13.4,12.8,1,{back:'r',col:[160,150,130]}],
 ],
 links:[{box:[.45,0,1.65,.5],to:'out',exit:'indyhome'},{box:[6.2,9.65,7.2,10.1],to:'out',exit:'indyhome-back'},{box:[10.2,13.1,11.0,13.55],to:'out',exit:'indyhome-back'}],
 spawn:[1.05,1.5],face:[0,1]};
// UNLIMITED SAVORY SYSTEMS (the owner's work, Whitestown IN). The office block from the owner's office plan (Dec 21),
// simplified: lobby with the curved reception desk, a conference room, a row of private offices on the front, the break
// room, restrooms, the server room and the R&D test kitchen; a door at the far end into the plant (blending, packing,
// pallet racks, the docks). Coworkers who are already in the game (Savory Lab cast) are at work.
const USSO={id:'uss-office',name:'Unlimited Savory Systems',hud:['UNLIMITED SAVORY SYSTEMS','Whitestown, IN · the office (the plant is through the far door)','#c9e86b'],x0:2240,z0:0,W:34,D:14,H:2.8,view:'uss-view',
 tex:{floor:'uss-carpet',wall:'uss-wall',ceil:'uss-ceil'},
 floors:[[9,8,17,14,'uss-lvt'],[23.5,8,34,14,'uss-lvt'],[0,0,9,9,'uss-lvt']],
 openings:[['f',.6,2.6,.8,2.2,'win'],['f',3.0,5.0,0,2.2,'slider'],['f',5.4,8.6,.8,2.2,'win'],['f',10,13.5,1.0,2.1,'win'],['f',15.5,19,1.0,2.1,'win'],['f',21,24.5,1.0,2.1,'win'],['f',26.5,30,1.0,2.1,'win'],['r',6.2,7.8,0,2.1,'door'],['l',10.5,13,1,2.1,'win']],
 parts:[[0,9,9,9.1,[[6.8,7.8]]],[9,0,9.1,6],[9,6,34,6.1,[[11,11.9],[16.5,17.4],[22,22.9],[27.5,28.4],[31.5,32.4]]],[14.5,0,14.6,6],[20,0,20.1,6],[25.5,0,25.6,6],[31,0,31.1,6],
  [9,8,34,8.1,[[12.5,13.5],[17.6,18.4],[19.6,20.4],[21.9,22.7],[26,27.6]]],[9,8.1,9.1,14],[17,8.1,17.1,14],[19,8.1,19.1,14],[21,8.1,21.1,14],[23.5,8.1,23.6,14]],
 items:[
  // lobby + conference room
  ['reception',2.2,5.8,6.6,7.2,1],['logoWall',0,1,.06,8,0,{y:1.7,along:'l'}],['chair',.4,1.0,.9,1.5,0],['chair',.4,2.0,.9,2.5,0],['plant',8.3,.3,8.8,.8,1],['plant',.3,8.3,.8,8.8,1],
  ['confTable',2.0,10.6,7.4,12.4,1],['tvWall',8.9,10.8,9.0,12.4,0,{y:1.4}],
  // private offices on the front
  ['officeDesk',10.0,1.0,12.6,1.8,1],['officeDesk',15.5,1.0,18.1,1.8,1],['officeDesk',21.0,1.0,23.6,1.8,1],['officeDesk',26.5,1.0,29.1,1.8,1],['officeDesk',31.8,1.0,33.6,1.8,1],
  ['bookcase',13.9,3.6,14.4,5.4,1],['bookcase',19.4,3.6,19.9,5.4,1],['bookcase',24.9,3.6,25.4,5.4,1],['plant',30.3,.3,30.8,.8,1],
  // break room, restrooms, server room
  ['counter',9.2,13.4,14.5,14,1,{sink:11.5}],['fridgeSS',14.6,13.3,15.5,14,1],['table',10.3,10.0,11.5,11.2,1],['table',13.0,10.0,14.2,11.2,1],['chair',10.6,9.5,11.1,9.9,0],['chair',13.3,9.5,13.8,9.9,0],['vending',16.0,8.2,16.9,9.0,1],
  ['toilet',17.6,13.2,18.2,13.8,1],['toilet',19.6,13.2,20.2,13.8,1],['vanity',18.4,13.4,18.9,14,1],['vanity',20.4,13.4,20.9,14,1],['serverRack',21.3,12.4,22.0,13.9,1],['serverRack',22.3,12.4,23.0,13.9,1],
  // the R&D test kitchen: stainless benches, two ranges, the spice wall, a tasting table
  ['steelTable',24.5,9.8,29.5,10.8,1],['steelTable',24.5,12.0,29.5,13.0,1],['range',30.0,13.2,31.2,14,1],['range',31.6,13.2,32.8,14,1],['spiceRack',33.5,8.5,34,13.5,1],['counter',30.0,8.2,33.4,8.8,1,{sink:31.5}],
 ],
 people:{zach:['uss-zach',27.0,11.4,{kit:'m',outfit:3,hair:1,yaw:Math.PI/2}],lydia:['uss-lydia',30.5,11.0,{kit:'f',outfit:2,hair:2,yaw:-Math.PI/2}],hannah:['uss-hannah',4.4,8.0,{kit:'f',outfit:4,hair:0,yaw:Math.PI}],carson:['uss-carson',11.3,2.4,{kit:'m',outfit:5,hair:3,yaw:0}]},
 lines:{zach:['Zach: Taste this. Too salty? Be honest.','Zach: New batch of the smoky one is on the bench.','Zach: Did you see the order that came in this morning?'],
  lydia:['Lydia: Careful, the range is still hot.','Lydia: I\'m writing up the spec sheet for that one now.','Lydia: Grab a spoon, we need a second opinion.'],
  hannah:['Hannah: Morning! Sign in at the front.','Hannah: Your package came, it\'s behind the desk.','Hannah: Conference room is booked at two.'],
  carson:['Carson: Coffee\'s fresh in the break room.','Carson: You see the game last night?','Carson: Plant\'s running both lines today.']},
 links:[{box:[3.0,0,5.0,.5],to:'out',exit:'uss'},{box:[33.55,6.1,34,8],to:'uss-plant',at:[1.6,17],face:[1,0],say:'The plant'}],
 spawn:[4,1.6],face:[0,1]};
const USSP={id:'uss-plant',name:'Unlimited Savory Systems · the plant',hud:['UNLIMITED SAVORY SYSTEMS','The plant · blending, packing, the docks','#c9e86b'],x0:2290,z0:0,W:48,D:36,H:8.5,
 tex:{floor:'uss-concrete',wall:'uss-panel',ceil:'uss-roofdeck'},
 openings:[['r',4,8.2,0,4.4,'garage'],['r',12,15,0,3,'garage'],['r',18,21,0,3,'garage'],['r',24,27,0,3,'garage'],['l',16.1,18,0,2.1,'door']],
 items:[
  ...[6,18,30,42].flatMap(x=>[8,20,30].map(z=>['column',x,z,x+.35,z+.35,1])),
  ...[3,7].map(z=>['palletRack',2,z,22,z+1.2,1]),['palletRack',2,11,22,12.2,1],
  ['tank',26,4,29,7,1],['tank',30.5,4,33.5,7,1],['tank',35,4,38,7,1],['mezzanine',25,2,40,9,1],
  ['conveyor',26,14,44,15,1],['tote',26,17,27.2,18.2,1],['tote',27.6,17,28.8,18.2,1],['tote',29.2,17,30.4,18.2,1],['palletStack',36,17,37.2,18.2,1],['palletStack',38,17,39.2,18.2,1],
  ['forklift',14,18,15.4,20.6,1],['palletStack',4,28,5.2,29.2,1],['palletStack',6,28,7.2,29.2,1],['palletStack',8,28,9.2,29.2,1],['palletStack',4,31,5.2,32.2,1],
  ['steelTable',30,26,36,27,1],['steelTable',30,30,36,31,1],['bagger',40,24,44,28,1],
 ],
 links:[{box:[0,16.1,.45,18],to:'uss-office',at:[32.6,7],face:[-1,0],say:'The office'}],
 spawn:[1.6,17],face:[1,0]};
// ---- THE SHOPS behind the street's shop signs (Dec 24, owner: "more enterable buildings"): one room per kind, shared by
// every door of that kind (the HUD shows the sign's name, the clerk changes per door). A door's own 'out' is wherever you
// came in (the game remembers the street door). Front wall = the shop window + glass door, the clerk behind the counter.
const shopFront=(W)=>[['f',.5,W/2-1,.9,2.7,'win'],['f',W/2-.6,W/2+.6,0,2.25,'door'],['f',W/2+1,W-.5,.9,2.7,'win']];
const shopOut=W=>[{box:[W/2-.9,0,W/2+.9,.5],to:'out'}];
const SHOP_MART={id:'shop-mart',name:'Store',generic:true,hud:['STORE','Snacks heal a little · hold a gun on the clerk to rob it','#ffd23a'],x0:2400,z0:0,W:12,D:10,H:3.3,view:'shop-view',
 tex:{floor:'shop-tile',wall:'shop-wallW',ceil:'uss-ceil'},openings:shopFront(12),
 items:[['aisle',2.2,3.2,9.2,4.0,1],['aisle',2.2,5.4,9.2,6.2,1],['aisle',2.2,7.6,9.2,8.1,1],['cooler',.05,2.2,.75,9.2,1],['cooler',9.6,9.3,11.95,9.95,1],
  ['register',.8,1.4,4.2,2.1,1],['rack',10.6,1.6,11.6,2.4,1],['vending',10.9,3.2,11.8,4.0,1],['menuBoard',.8,2.6,4.2,2.7,0,{y:2.4,text:'LOTTO · ICEE · SMOKES'}],['plant',11.2,.4,11.7,.9,1]],
 people:{clerk:[null,2.4,2.65,{kit:'m',outfit:1,hair:1,yaw:0}]},links:shopOut(12),spawn:[6,1.2],face:[0,1],clerkAt:[2.4,2.0]};
const SHOP_DINER={id:'shop-diner',name:'Diner',generic:true,hud:['DINER','Sit, eat, heal up · $10 a plate','#ff8a3a'],x0:2440,z0:0,W:14,D:10,H:3.3,view:'shop-view',
 tex:{floor:'shop-checker',wall:'shop-wallD',ceil:'uss-ceil'},openings:shopFront(14),
 items:[['dinerCounter',4,6.0,13.9,6.8,1],...[5,6.6,8.2,9.8,11.4].map(x=>['stool',x,5.25,x+.45,5.7,0]),['menuBoard',4.5,9.85,13,9.95,0,{y:2.3,text:'BURGERS · PIE · COFFEE · SHAKES'}],
  ['booth',.2,1.2,2.4,2.9,1],['booth',.2,3.6,2.4,5.3,1],['booth',.2,6.0,2.4,7.7,1],['kitchen',4,8.6,13.9,9.95,1],['jukebox',12.6,1.0,13.6,1.8,1],['plant',.4,8.6,.9,9.1,1]],
 people:{clerk:[null,8.6,7.6,{kit:'f',outfit:2,hair:2,yaw:0}]},links:shopOut(14),spawn:[7,1.2],face:[0,1],clerkAt:[8.6,5.0]};
const SHOP_BAR={id:'shop-bar',name:'Bar',generic:true,hud:['BAR','Drinks $8 · pool · darts · trouble','#c47a2f'],x0:2480,z0:0,W:14,D:11,H:3.5,view:'shop-view',
 tex:{floor:'ih-darkwood',wall:'shop-brick',ceil:'shop-tin'},openings:shopFront(14),
 items:[['bar',12.2,2.5,13.0,9.5,1],...[3,4.4,5.8,7.2,8.6].map(z=>['stool',11.3,z,11.75,z+.45,0]),['backBar',13.4,2.5,13.95,9.5,1],['poolTable',3,4.0,4.4,6.6,1],
  ['dartboard',.0,8.2,.06,9.0,0,{y:1.7}],['booth',.2,1.2,2.2,2.9,1],['tv',13.5,.6,13.95,2.0,0,{y:2.3}],['neonSign',4,10.9,10,10.95,0,{y:2.3,text:'COLD BEER'}],['jukebox',.2,10.0,1.2,10.9,1],['table',7,8.2,8,9.2,1]],
 people:{clerk:[null,12.9,6.0,{kit:'m',outfit:3,hair:3,yaw:-Math.PI/2}],regular:[null,11.4,7.6,{kit:'m',outfit:4,hair:0,yaw:Math.PI/2,sit:true}]},links:shopOut(14),spawn:[7,1.2],face:[0,1],clerkAt:[11.2,6.0]};
const SHOP_PAWN={id:'shop-pawn',name:'Gun shop',generic:true,hud:['GUNS','Pistol · Shotgun · SMG · Armor · Ammo','#f08a2c'],x0:2520,z0:0,W:12,D:9,H:3.3,view:'shop-view',
 tex:{floor:'uss-concrete',wall:'shop-panel',ceil:'uss-ceil'},openings:shopFront(12),
 items:[['glassCase',1.5,4.2,10.5,5.0,1],['gunWall',.5,8.85,11.5,8.95,0,{y:1.8}],['gunWall',.05,1.5,.15,7.5,0,{y:1.8,side:'l'}],['rack',10.8,1.4,11.7,2.4,1],
  ['boxes',.5,.5,1.2,1.2,1],['menuBoard',3,8.8,9,8.85,0,{y:2.85,text:'NO REFUNDS · CASH ONLY'}]],
 people:{clerk:[null,6,6.4,{kit:'m',outfit:5,hair:1,yaw:0}]},links:shopOut(12),spawn:[6,1.2],face:[0,1],clerkAt:[6,3.6]};
const SHOP_CLOTHES={id:'shop-clothes',name:'Clothes',generic:true,hud:['CLOTHES','New look $150 · stand at the counter','#e86fb8'],x0:2560,z0:0,W:12,D:10,H:3.3,view:'shop-view',
 tex:{floor:'md-lvp',wall:'shop-wallW',ceil:'uss-ceil'},openings:shopFront(12),
 items:[['hangRail',.1,2,.6,9,1],['hangRail',11.4,2,11.9,9,1],['hangRail',4,4,4.5,8,1],['hangRail',7.5,4,8,8,1],['register',4.6,8.6,7.4,9.3,1],['mirror',2,9.9,3.2,9.95,0],['plant',.4,.4,.9,.9,1],['rug',4.6,1.6,7.4,3.6,0,{col:[150,60,90]}]],
 people:{clerk:[null,6,9.6,{kit:'f',outfit:4,hair:0,yaw:0}]},links:shopOut(12),spawn:[6,1.2],face:[0,1],clerkAt:[6,7.9]};
// ---- RESTAURANTS, HOTELS, APARTMENTS (Dec 24, GTA round 2; owner: "restaurants. hotels. apartments"): the famous places
// on the street (places.js VENUES) open into these. Restaurants: order at the counter (menus in the game), a host/cook
// behind it. Hotels: the front desk sells a room for the night; the elevator takes you up to it; the bed = sleep till
// morning (game saved, health back). The motel room opens straight off the parking lot. Apartments: once you've bought
// one it's a safehouse (bed = sleep + save, the closet = a free change of clothes).
const SHOP_CHILI={id:'rest-chili',name:'Chili parlor',generic:true,hud:['CHILI PARLOR','3-Ways, Coneys, oyster crackers','#f2b51d'],x0:2600,z0:0,W:14,D:10,H:3.3,view:'shop-view',
 tex:{floor:'shop-checker',wall:'shop-wallW',ceil:'uss-ceil'},openings:shopFront(14),
 items:[['dinerCounter',4,6.0,13.9,6.8,1],...[5,6.4,7.8,9.2,10.6,12].map(x=>['stool',x,5.25,x+.45,5.7,0]),['steelTable',4.2,8.5,13.6,9.2,1],['menuBoard',4.5,9.85,13,9.95,0,{y:2.3,text:'3-WAY · 4-WAY · 5-WAY · CHEESE CONEYS'}],
  ['booth',.2,1.2,2.4,2.9,1],['booth',.2,3.6,2.4,5.3,1],['booth',.2,6.0,2.4,7.7,1],['neonSign',4,.0,10,.05,0,{y:2.55,text:'CHILI'}],['plant',.4,8.6,.9,9.1,1],['vending',12.8,1.0,13.7,1.8,1]],
 people:{clerk:[null,8.6,7.6,{kit:'m',outfit:2,hair:1,yaw:0}],regular:[null,6.4,5.0,{kit:'m',outfit:4,hair:2,yaw:Math.PI,sit:true}]},links:shopOut(14),spawn:[7,1.2],face:[0,1],clerkAt:[8.6,5.0]};
const SHOP_PIZZA={id:'rest-pizza',name:'Pizzeria',generic:true,hud:['PIZZERIA','Deep dish takes a while · worth it','#d83a2a'],x0:2640,z0:0,W:14,D:11,H:3.4,view:'shop-view',
 tex:{floor:'ih-darkwood',wall:'shop-brick',ceil:'shop-tin'},openings:shopFront(14),
 items:[['counter',4,7.2,13.9,8.0,1],['fireplaceStone',11.5,9.2,13.9,10.95,1],['steelTable',4.2,9.6,10.8,10.4,1],['menuBoard',4.5,10.85,11,10.95,0,{y:2.4,text:'DEEP DISH · THIN CRUST · ITALIAN BEEF'}],
  ['table',1.4,1.6,2.6,2.6,1],['table',1.4,4.2,2.6,5.2,1],['table',5,1.6,6.2,2.6,1],['table',5,4.2,6.2,5.2,1],['booth',.2,6.6,2.4,8.3,1],['booth',8.2,1.2,10.4,2.9,1],
  ['neonSign',3,.0,11,.05,0,{y:2.6,text:'PIZZA'}],['art',.0,9,.06,10,0,{y:1.6}],['plant',.4,9.9,.9,10.4,1]],
 people:{clerk:[null,8.6,8.8,{kit:'m',outfit:3,hair:3,yaw:0}],regular:[null,5.6,5.9,{kit:'f',outfit:2,hair:1,yaw:Math.PI,sit:true}]},links:shopOut(14),spawn:[7,1.2],face:[0,1],clerkAt:[8.6,6.4]};
const SHOP_STEAK={id:'rest-steak',name:'Steakhouse',generic:true,hud:['STEAKHOUSE','Prime rib, a martini, the shrimp cocktail','#c49a5a'],x0:2680,z0:0,W:15,D:12,H:3.6,view:'shop-view',
 tex:{floor:'ih-darkwood',wall:'shop-panel',ceil:'shop-tin'},openings:shopFront(15),
 items:[['bar',12.8,3,13.6,9.5,1],...[3.6,5,6.4,7.8].map(z=>['stool',11.9,z,12.35,z+.45,0]),['backBar',14,3,14.95,9.5,1],['reception',5.5,1.8,8.5,2.5,1],
  ['table',1.4,4,2.8,5.2,1],['table',1.4,7.4,2.8,8.6,1],['table',5.2,4.6,6.6,5.8,1],['table',5.2,8,6.6,9.2,1],['table',8.6,6.2,10,7.4,1],['booth',.2,10,2.6,11.9,1],
  ['art',.0,2.5,.06,3.5,0,{y:1.8}],['art',.0,6,.06,7,0,{y:1.8}],['art',6,11.94,7.4,12,0,{y:1.8}],['rug',4.6,3.8,10.6,10,0,{col:[110,30,34]}],['plant',.4,.4,.9,.9,1],['lamp',14.2,10.6,14.8,11.4,1]],
 people:{clerk:[null,7,3.0,{kit:'m',outfit:1,hair:0,yaw:Math.PI}],regular:[null,12,6.6,{kit:'m',outfit:5,hair:3,yaw:Math.PI/2,sit:true}]},links:shopOut(15),spawn:[7.5,1.2],face:[0,1],clerkAt:[7,1.3]};
const SHOP_SWEETS={id:'rest-sweets',name:'Ice cream parlor',generic:true,hud:['ICE CREAM','Black raspberry chocolate chip','#e86fb8'],x0:2720,z0:0,W:12,D:10,H:3.3,view:'shop-view',
 tex:{floor:'shop-checker',wall:'shop-wallW',ceil:'uss-ceil'},openings:shopFront(12),
 items:[['glassCase',2,6.0,10,6.8,1],['counter',2,8.6,10,9.4,1],['menuBoard',2.5,9.85,9.5,9.95,0,{y:2.3,text:'CONES · SUNDAES · MILKSHAKES'}],
  ['patioTable',.6,1.6,1.6,2.6,1],['patioTable',.6,4.0,1.6,5.0,1],['patioTable',10.4,1.6,11.4,2.6,1],['patioTable',10.4,4.0,11.4,5.0,1],['neonSign',3,.0,9,.05,0,{y:2.55,text:'ICE CREAM'}]],
 people:{clerk:[null,6,7.6,{kit:'f',outfit:4,hair:2,yaw:0}]},links:shopOut(12),spawn:[6,1.2],face:[0,1],clerkAt:[6,5.0]};
const HOTEL_LOBBY={id:'hotel-lobby',name:'Hotel',generic:true,hud:['HOTEL','Front desk: a room for the night · elevator to the rooms','#e8d08a'],x0:2760,z0:0,W:16,D:14,H:4.2,view:'shop-view',
 tex:{floor:'md-lvp',wall:'shop-panel',ceil:'uss-ceil'},openings:shopFront(16),
 items:[['reception',5,9.2,11,10.0,1],['art',5.5,13.94,10.5,14,0,{y:2.4}],['rug',4,3,12,8,0,{col:[120,40,44]}],['armchair',1,3,2,4,1,{back:'l'}],['armchair',1,5.4,2,6.4,1,{back:'l'}],['coffee',2.4,3.6,3.4,5.8,1],
  ['sofa',13.6,3.4,14.6,6.8,1,{back:'r',col:[70,60,90]}],['plant',.4,.4,1,1,1],['plant',15,.4,15.6,1,1],['plant',.4,12.9,1,13.5,1],['lamp',14.6,8,15.2,8.6,1],['column',4,1.6,4.6,2.2,1],['column',11.4,1.6,12,2.2,1],
  ['menuBoard',13.4,13.85,15.6,13.95,0,{y:2.6,text:'ELEVATORS'}]],
 people:{clerk:[null,8,10.8,{kit:'f',outfit:1,hair:3,yaw:0}],regular:[null,14,5,{kit:'m',outfit:5,hair:1,yaw:-Math.PI/2,sit:true}]},
 links:[...shopOut(16),{box:[13.6,13.4,15.6,14],to:'hotel-room',at:[1.2,5],face:[1,0],say:'Ding. Your floor.'}],spawn:[8,1.2],face:[0,1],clerkAt:[8,8.4]};
const HOTEL_ROOM={id:'hotel-room',name:'Hotel room',generic:true,hud:['HOTEL ROOM','The bed: sleep till morning (saves the game)','#e8d08a'],x0:2800,z0:0,W:9,D:8,H:3,view:'shop-view',
 tex:{floor:'home-carpet',wall:'shop-wallW',ceil:'uss-ceil'},openings:[['r',1.5,6.5,.8,2.6,'win']],
 items:[['bed',4.6,2.4,7.0,5.6,1,{head:'r'}],['nightstand',8.2,1.6,8.8,2.2,1],['nightstand',8.2,5.8,8.8,6.4,1],['dresser',3.6,.05,5.6,.6,1],['tv',3.8,.05,5.4,.1,0,{y:1.6}],
  ['desk',.4,6.6,2,7.6,1],['chair',.8,6.0,1.4,6.5,0],['armchair',6.4,6.6,7.4,7.6,1,{back:'b'}],['lamp',.4,.4,.9,.9,1],['art',8.94,3.4,9,4.6,0,{y:1.7}],['rug',2.6,2,4.4,6,0,{col:[180,170,150]}]],
 bed:[5.8,4.0],links:[{box:[0,4.2,.45,5.8],to:'hotel-lobby',at:[14.6,12.1],face:[0,-1],say:'The lobby'}],spawn:[1.2,5],face:[1,0]};
const MOTEL_ROOM={id:'motel-room',name:'Motel room',generic:true,hud:['MOTEL','Clean rooms · free ice · bed: sleep till morning','#ff4a6a'],x0:2840,z0:0,W:6,D:8,H:2.8,view:'shop-view',
 tex:{floor:'home-carpet',wall:'shop-wallD',ceil:'uss-ceil'},openings:shopFront(6),
 items:[['bed',.3,3,2.4,6,1,{head:'l',col:[150,120,90]}],['nightstand',.3,6.2,.8,6.8,1],['dresser',4.2,3.4,5.95,4.8,1],['tv',5.85,3.6,5.95,4.6,0,{y:1.4}],['chair',4.6,1.4,5.1,1.9,0],
  ['shower',4.4,6.4,5.95,7.95,1],['toilet',2.9,7.4,3.4,7.95,1],['vanity',.3,7.4,1.6,7.95,1],['art',.0,1.2,.06,2,0,{y:1.6}],['rug',2.6,2,3.8,6,0,{col:[110,80,60]}]],
 people:{clerk:[null,5,1.6,{kit:'m',outfit:1,hair:3,yaw:-Math.PI/2}]},bed:[1.4,4.5],links:shopOut(6),spawn:[3,1.2],face:[0,1],clerkAt:[4.3,1.8]};
const CHILD_HOME={id:'home-kid',name:'Childhood Home',generic:true,hud:['CHILDHOOD HOME','Bed: sleep + save · closet: change clothes · fridge: eat','#e8c878'],x0:3060,z0:0,W:16,D:12,H:2.9,view:'shop-view',
 tex:{floor:'home-carpet',wall:'shop-wallW',ceil:'uss-ceil'},openings:[['f',1.2,3.2,.9,2.4,'win'],['f',W2(16),W2(16)+1.2,0,2.25,'door'],['f',10.4,12.4,.9,2.4,'win'],['l',3,5.4,.9,2.4,'win'],['r',6,8.4,.9,2.4,'win']],
 items:[['fireplaceStone',0,4.2,.45,7.8,1],['sofa',2.6,4.6,3.6,7.6,1,{back:'l',col:[120,96,70]}],['armchair',5.6,3.2,6.6,4.2,1],['coffee',3.9,5.2,5.1,7,1],['rug',2.4,3.8,7,8.4,0,{col:[140,60,50]}],
  ['tv',7.4,5.4,8,7,1],['bookcase',.05,9.4,.5,11.6,1],['lamp',1,3.2,1.5,3.7,1],['art',.04,5.2,.1,6.8,0,{y:1.6}],['stairs',13.6,.4,15.6,4.4,1],
  ['table',11,6.4,13,8,1],['fridgeSS',15.2,8.6,15.95,9.4,1],['counter',13.4,10.95,15.95,11.95,1,{sink:14.2,range:15.2}],
  ['bed',8.6,9.2,10.6,11.95,1,{head:'b',col:[40,70,140]}],['nightstand',10.8,11.2,11.4,11.9,1],['desk',5.6,10.9,7.6,11.9,1],['chair',6.2,10.2,7,10.8,1],
  ['bengals',8,11.94,9.4,12,0,{y:1.6}],['art',10.6,11.94,11.8,12,0,{y:1.7}],['closetBox',3,10.6,4.8,11.95,1],['plant',15.2,.3,15.8,.9,1]],
 bed:[9.6,10.4],closet:[3.9,10.2],fridge:[15,9],links:[{box:[W2(16)-.1,0,W2(16)+1.3,.5],to:'out'}],spawn:[W2(16)+.6,1.2],face:[0,1]};
const APT_LOFT={id:'apt-loft',name:'Apartment',generic:true,hud:['YOUR APARTMENT','Bed: sleep + save · closet: change clothes · fridge: eat','#2fbf5a'],x0:2880,z0:0,W:13,D:11,H:3.6,view:'shop-view',
 tex:{floor:'md-lvp',wall:'shop-brick',ceil:'shop-tin'},openings:[['f',.5,5.6,.9,2.9,'win'],['f',W2(13),W2(13)+1.2,0,2.25,'door'],['f',8.2,12.5,.9,2.9,'win'],['r',2,9,.9,2.9,'win']],
 items:[['sectional',.3,1.4,3.4,4.6,1,{back:'l',col:[70,80,96]}],['coffee',3.8,2.2,5,3.8,1],['tvWall',.05,6,.15,8,0,{y:1.5}],['rug',3.2,1.6,6.4,4.4,0,{col:[150,140,120]}],
  ['counter',8.4,5.6,12.95,6.4,1,{sink:9.6,range:11.6}],['fridgeSS',12.2,7,12.95,7.8,1],['table',8.8,2.4,10.6,3.6,1],['bed',4.6,8.2,7.6,10.95,1,{head:'b',col:[60,90,120]}],
  ['nightstand',3.8,10.2,4.4,10.9,1],['dresser',8.4,10.3,10.4,10.95,1],['closetBox',.05,9.6,1.6,10.95,1],['bookcase',12.4,.6,12.95,2.4,1],['plant',12.3,3.2,12.9,3.8,1],['art',4,10.94,5.4,11,0,{y:1.9}],['lamp',3.6,.5,4.1,1,1]],
 bed:[6.1,9.4],closet:[.9,9.1],fridge:[12.0,7.4],links:[{box:[W2(13)-.1,0,W2(13)+1.3,.5],to:'out'}],spawn:[W2(13)+.6,1.2],face:[0,1]};
function W2(w){return w/2-.6;}
// ---- OVER-THE-RHINE + THE TRAINS (Dec 24, round 3; owner: "Over-the-Rhine (Findlay Market, Music Hall), Union Terminal"):
// Rhinegeist's taproom (beer at the bar), Music Hall's lobby (the box office: a ticket = the concert, a couple of hours
// gone), a station hall used by Union Terminal and the Union Stations in Indianapolis and Chicago (the Amtrak window:
// a ticket takes the train to another city; Union Terminal's also sells the museum)
const TAPROOM={id:'taproom',name:'Taproom',generic:true,hud:['TAPROOM','Local beer at the bar · long tables · the tanks','#f2f2f2'],x0:2920,z0:0,W:18,D:14,H:5,view:'shop-view',
 tex:{floor:'uss-concrete',wall:'shop-brick',ceil:'shop-tin'},openings:shopFront(18),
 items:[['bar',4,10.6,14,11.4,1],...[5,6.5,8,9.5,11,12.5].map(x=>['stool',x,9.8,x+.45,10.25,0]),['backBar',4,12.9,14,13.95,1],
  ['tank',.3,9.6,2.3,11.6,1],['tank',.3,12,2.3,13.9,1],['tank',15.7,9.6,17.7,11.6,1],['tank',15.7,12,17.7,13.9,1],
  ['steelTable',3,3,9,4,1],['steelTable',10,3,16,4,1],['steelTable',3,6.2,9,7.2,1],['steelTable',10,6.2,16,7.2,1],
  ['neonSign',5,13.94,13,14,0,{y:3.4,text:'RHINEGEIST'}],['menuBoard',.05,4,.15,8,0,{y:2.6,text:'TRUTH IPA · CIDER · LAGER'}],['dartboard',17.94,5,18,6,0,{y:1.7}],['plant',.4,.4,1,1,1],['plant',17,.4,17.6,1,1]],
 people:{clerk:[null,9,12.2,{kit:'m',outfit:4,hair:2,yaw:0}],regular:[null,6.5,9.2,{kit:'f',outfit:2,hair:1,yaw:Math.PI,sit:true}]},links:shopOut(18),spawn:[9,1.2],face:[0,1],clerkAt:[9,9.3]};
const CONCERT={id:'concert',name:'Music Hall',generic:true,hud:['MUSIC HALL','The box office: tonight\'s concert','#f2dfb6'],x0:2960,z0:0,W:20,D:14,H:7,view:'shop-view',
 tex:{floor:'ih-darkwood',wall:'shop-panel',ceil:'shop-tin'},openings:shopFront(20),
 items:[['reception',7,10.2,13,11,1],['menuBoard',6,13.85,14,13.95,0,{y:3.4,text:'TONIGHT · CINCINNATI SYMPHONY ORCHESTRA'}],['rug',8.5,1.2,11.5,10,0,{col:[130,30,40]}],
  ['art',.0,3,.06,5,0,{y:2.4}],['art',.0,7,.06,9,0,{y:2.4}],['art',19.94,3,20,5,0,{y:2.4}],['art',19.94,7,20,9,0,{y:2.4}],['sofa',.4,10,1.4,13,1,{back:'l',col:[110,30,40]}],['sofa',18.6,10,19.6,13,1,{back:'r',col:[110,30,40]}],
  ['lamp',1,1,1.6,1.6,1],['lamp',18.4,1,19,1.6,1],['plant',3,12.9,3.6,13.5,1],['plant',16.4,12.9,17,13.5,1],['menuBoard',14.5,10.95,16.5,11.05,0,{y:2.4,text:'BOX OFFICE'}]],
 people:{clerk:[null,10,11.9,{kit:'f',outfit:1,hair:3,yaw:0}],regular:[null,18.9,11.5,{kit:'m',outfit:5,hair:0,yaw:-Math.PI/2,sit:true}]},links:shopOut(20),spawn:[10,1.2],face:[0,1],clerkAt:[10,9.4]};
const STATION={id:'station',name:'Station',generic:true,hud:['STATION','Amtrak tickets at the window · trains to the other cities','#cbbfa6'],x0:3000,z0:0,W:30,D:22,H:12,view:'shop-view',
 tex:{floor:'shop-checker',wall:'shop-wallW',ceil:'uss-ceil'},openings:[['f',2,13,1.2,5,'win'],['f',14.2,15.8,0,2.6,'door'],['f',17,28,1.2,5,'win']],
 items:[['reception',9,17.4,21,18.3,1],['menuBoard',9,21.85,21,21.95,0,{y:3.2,text:'AMTRAK · THE CARDINAL · CINCINNATI · INDIANAPOLIS · CHICAGO'}],['menuBoard',22.5,18.25,26.5,18.35,0,{y:2.6,text:'DEPARTURES · ON TIME'}],
  ...[5.5,9,12.5].flatMap(z=>[['bench',5,z,12,z+.6,1],['bench',18,z,25,z+.6,1]]),
  ...[2.6,3.4,4.2,5,5.8].flatMap(y=>[['art',.0,3,.06,19,0,{y}],['art',29.94,3,30,19,0,{y}]]),
  ['glassCase',1.2,15,4.2,17,1],['glassCase',25.8,15,28.8,17,1],['menuBoard',.05,10,.15,14,0,{y:7,text:'MUSEUM CENTER'}],
  ['plant',.6,.6,1.2,1.2,1],['plant',28.8,.6,29.4,1.2,1],['plant',.6,20.6,1.2,21.2,1],['plant',28.8,20.6,29.4,21.2,1],['rug',13,1,17,16.8,0,{col:[150,120,80]}]],
 people:{clerk:[null,15,19.2,{kit:'m',outfit:1,hair:0,yaw:0}],regular:[null,8,9.8,{kit:'f',outfit:3,hair:2,yaw:Math.PI,sit:true}]},links:[{box:[14,0,16,.5],to:'out'}],spawn:[15,1.4],face:[0,1],clerkAt:[15,16.4]};
// the convention hall: booths in three rows under the show's banner. setConvention() rewrites the texts (the solids never move).
const CONV_BOOTHS=[[3,8],[12,8],[21,8],[30,8],[3,15],[12,15],[21,15],[30,15],[3,22],[12,22],[21,22],[30,22]];
const CONVENTION={id:'convention',name:'Convention Center',generic:true,hud:['CONVENTION CENTER','This weekend: ...','#4ad8a0'],x0:3100,z0:0,W:40,D:30,H:9,view:'shop-view',
 tex:{floor:'uss-concrete',wall:'shop-panel',ceil:'uss-ceil'},openings:shopFront(40),
 items:[['reception',16,2.6,24,3.4,1],['menuBoard',16,3.5,24,3.6,0,{y:2.6,text:'REGISTRATION'}],['neonSign',8,29.94,32,30,0,{y:6.4,text:'WELCOME'}],
  ...CONV_BOOTHS.flatMap(([x,z],i)=>[['reception',x,z,x+6,z+.8,1],['menuBoard',x,z+1.5,x+6,z+1.6,0,{y:2.9,text:'BOOTH '+(i+1),booth:i}],['boxes',x+4.8,z+1.1,x+5.6,z+1.9,1],['plant',x+.2,z+1.1,x+.8,z+1.7,1]]),
  ['vending',.2,4,1.2,5,1],['vending',.2,6,1.2,7,1],['bench',38.6,6,39.6,10,1],['bench',38.6,14,39.6,18,1],['rug',18,4,22,28,0,{col:[40,60,110]}]],
 people:{clerk:[null,20,2.0,{kit:'f',outfit:1,hair:2,yaw:0}],regular:[null,6,10.6,{kit:'m',outfit:3,hair:0,yaw:Math.PI}],a1:[null,15,10.8,{kit:'f',outfit:2,hair:1,yaw:Math.PI}],
  a2:[null,24,11,{kit:'m',outfit:5,hair:2,yaw:Math.PI}],a3:[null,33,10.5,{kit:'f',outfit:4,hair:3,yaw:Math.PI}],a4:[null,8,17.6,{kit:'m',outfit:1,hair:1,yaw:Math.PI}],
  a5:[null,26,17.8,{kit:'f',outfit:3,hair:0,yaw:Math.PI}],a6:[null,19.5,13,{kit:'m',outfit:2,hair:3,yaw:Math.PI/2}],a7:[null,14,24.6,{kit:'f',outfit:5,hair:2,yaw:Math.PI}],a8:[null,31,24.4,{kit:'m',outfit:4,hair:1,yaw:Math.PI}]},
 links:shopOut(40),spawn:[20,1.2],face:[0,1],clerkAt:[20,4.2]};
function setConvention(c){const [name,,booths]=c;CONVENTION.hud=[name,'This weekend · registration desk: day badge, swag, the raffle',c[1]];
 for(const it of CONVENTION.items){const o=it[6];if(!o)continue;if(it[0]==='neonSign')o.text=name;else if(o.booth!==undefined)o.text=booths[o.booth%booths.length];}}
const ROOMS={slowride:SLOWRIDE,indyhome:HOMEI,'uss-office':USSO,'uss-plant':USSP,momdad:MOMDAD,'momdad-up':MD_UP,'momdad-down':MD_DOWN,'momdad-garage':MD_GARAGE,'momdad-deck':MD_DECK,
 'shop-mart':SHOP_MART,'shop-diner':SHOP_DINER,'shop-bar':SHOP_BAR,'shop-pawn':SHOP_PAWN,'shop-clothes':SHOP_CLOTHES,
 'rest-chili':SHOP_CHILI,'rest-pizza':SHOP_PIZZA,'rest-steak':SHOP_STEAK,'rest-sweets':SHOP_SWEETS,'hotel-lobby':HOTEL_LOBBY,'hotel-room':HOTEL_ROOM,'motel-room':MOTEL_ROOM,'apt-loft':APT_LOFT,'home-kid':CHILD_HOME,taproom:TAPROOM,concert:CONCERT,station:STATION,convention:CONVENTION};
Object.assign(ROOMS,require("src/engines/mw/lifeRooms.js").ROOMS);Object.assign(ROOMS,require("src/engines/mw/travelRooms.js").ROOMS);/* round 8: airport terminal, Greyhound, grocery, dispensary *//* round 4: bank, pawn, casino, nightclub, cabaret, gym, houses */
// doors from the street: which building (landmark) and which face of it, how far along that face (metres from its west
// or north end, or 'mid'), and where you appear inside. The game puts the trigger 1.4 m out from that wall.
const ENTRANCES=[
 {id:'slowride',lm:'slowride',side:'front',along:'mid',room:'slowride'},
 {id:'momdad',lm:'momdad',side:'e',along:-1.0,room:'momdad'},// the end wall, 1 m back from the street corner
 {id:'momdad-garage',lm:'momdad-garage',side:'s',along:'mid',room:'momdad-garage'},
 {id:'momdad-patio',lm:'momdad',side:'n',along:2.8,room:'momdad-down',at:[5.8,12.8],face:[0,-1]},
 {id:'indyhome',lm:'indyhome-wing',side:'s',along:1.05,room:'indyhome'},// the front door (plan: left end of the front)
 {id:'indyhome-back',lm:'indyhome',side:'n',along:2,room:'indyhome',at:[6.7,9.2],face:[0,-1]},
 {id:'uss',lm:'uss',side:'w',along:-28,room:'uss-office'},// the office door under the canopy, on the parking side
];
// world spot (x,z) of an entrance next to its building b, the yaw that faces out, and the outward normal
function entranceSpot(e,b){const o=entranceSpot0(e,b);if(!b.rot)return o;// a rotated building: turn the spot round its pivot
 const c=Math.cos(b.rot),sn=Math.sin(b.rot),[px,pz]=b.rp||[(b.x0+b.x1)/2,(b.z0+b.z1)/2],x=o.x-px,z=o.z-pz;
 return {x:px+x*c-z*sn,z:pz+x*sn+z*c,yaw:o.yaw-b.rot,n:[o.n[0]*c-o.n[1]*sn,o.n[0]*sn+o.n[1]*c]};}
function entranceSpot0(e,b){const side=e.side==='front'?(b.front==='n'?'n':'s'):e.side;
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
// (a box against an outer wall reaches .35 m further in: the walls keep you that far off them)
function linkNear(r,x,z,m){const [lx,lz]=toLocal(r,x,z);for(const L of r.links||[]){let [a,b,c,d]=L.box;if(b<=0)d+=.35;if(d>=r.D)b-=.35;if(a<=0)c+=.35;if(c>=r.W)a-=.35;if(Math.hypot(Math.max(a-lx,0,lx-c),Math.max(b-lz,0,lz-d))<m)return L;}return null;}
function linkAt(r,x,z){const [lx,lz]=toLocal(r,x,z);for(const L of r.links||[]){let [a,b,c,d]=L.box;if(b<=0)d+=.35;if(d>=r.D)b-=.35;if(a<=0)c+=.35;if(c>=r.W)a-=.35;if(lx>=a&&lx<=c&&lz>=b&&lz<=d)return L;}return null;}
Object.assign(exports,{setConvention,ROOMS,ENTRANCES,SLOWRIDE,MOMDAD,toWorld,toLocal,yawOf,partPieces,interiorSolids,roomAt,linkAt,linkNear,entranceSpot});
