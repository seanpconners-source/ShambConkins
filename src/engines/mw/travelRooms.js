"use strict";
// City game rooms, round 8 (Dec 26, owner: "Airport interior. Front entrance area. Package drop-off. Security. Food court.
// Gates. All of it. You can actually purchase plane tickets as a way to go from airport to airport... Also bus station. Use
// real greyhound bus stations in each city... Cheaper but takes longer" + "real places with real interiors that work like real
// life... grocery stores weed dispensary"). Same format as lifeRooms.js (local metres, door in the front wall at lz 0).
//  terminal   one airport terminal for CVG, IND and Gary/Chicago (the sign and the menus follow the airport): the doors, the
//             airline check-in counters (TICKETS), package drop-off (SHIP), the TSA checkpoint (no guns past it: leave them in
//             your trunk), the food court, the gate with rows of seats and big windows on the apron
//  busdepot   a Greyhound station: ticket window, benches, vending, the bay doors to the buses
//  grocery    a supermarket: aisles, produce, the deli, coolers, checkout lanes
//  dispensary a cannabis dispensary: ID check at the door (21+), the glass counter, the menu boards (Ohio, Illinois:
//             legal; the Indiana and Kentucky sides have none)
// Third row of the teleport block: z0 70, x 2340 and up (the bank/casino row ends at x 2323).
const Z=70;
const front=W=>[['f',.5,W/2-1.6,.9,3.2,'win'],['f',W/2-1.2,W/2+1.2,0,2.6,'door'],['f',W/2+1.6,W-.5,.9,3.2,'win']];
const out=W=>[{box:[W/2-1.2,0,W/2+1.2,.5],to:'out'}];
const seats=(x0,x1,z,n)=>{const o=[];for(let i=0;i<n;i++){const x=x0+(x1-x0)*i/Math.max(1,n-1);o.push(['bench',x-1.1,z,x+1.1,z+.55,1]);}return o;};
// the terminal: 56 x 32 m, 8 m tall; checkpoint across the middle at lz 13-14.5 (TSA: TERMINAL.secure = lz past it)
const TERMINAL={id:'terminal',name:'Airport',generic:true,hud:['AIRPORT','Tickets · package drop-off · security · food court · gates','#e8eef8'],x0:2340,z0:Z,W:56,D:32,H:8,view:'shop-view',
 tex:{floor:'ih-stone',wall:'uss-wall',ceil:'uss-ceil'},openings:[...front(56),['b',4,52,1.2,6.8,'win']],
 items:[
  // check-in: three airline counters with bag scales + the departures board
  ['teller',3,8,9,9,1],['teller',10,8,16,9,1],['teller',17,8,23,9,1],['conveyor',3,9.1,23,9.7,0],
  ['menuBoard',3,10.95,23,11.05,0,{y:3.6,text:'CHECK-IN · DELTA · AMERICAN · UNITED · SOUTHWEST · ALLEGIANT'}],
  ['menuBoard',24,.12,32,.22,0,{y:4.2,text:'DEPARTURES · ON TIME'}],
  // package drop-off (shipping counter) on the right
  ['cashier',40,6,52,7.2,1],['boxes',50,7.4,52.2,9.6,1],['tote',41,7.4,43,8.6,1],['neonSign',40,10.95,52,11.05,0,{y:3.2,text:'PACKAGE DROP-OFF · SHIPPING'}],
  // the TSA checkpoint: scanners and belts across the hall, a gap at each scanner arch
  ['steelTable',4,13,10,14,1],['steelTable',14,13,20,14,1],['steelTable',24,13,30,14,1],['steelTable',34,13,40,14,1],['steelTable',44,13,52,14,1],
  ['column',11,13,13,14.4,0],['column',21,13,23,14.4,0],['column',31,13,33,14.4,0],['column',41,13,43,14.4,0],
  ['menuBoard',10,14.6,46,14.7,0,{y:3.4,text:'TSA SECURITY CHECKPOINT · NO FIREARMS BEYOND THIS POINT'}],
  ['velvetRope',2,11.6,54,11.65,0],
  // the food court (left, past security): counters + tables
  ['dinerCounter',2,26.5,10,27.5,1],['dinerCounter',11,26.5,19,27.5,1],['dinerCounter',20,26.5,26,27.5,1],
  ['menuBoard',2,31.85,10,31.95,0,{y:3,text:'SKYLINE CHILI'}],['menuBoard',11,31.85,19,31.95,0,{y:3,text:'GOLD STAR · LAROSA\'S'}],['menuBoard',20,31.85,26,31.95,0,{y:3,text:'GRAETER\'S ICE CREAM'}],
  ...[[4,19],[9,19],[14,19],[19,19],[4,22.5],[9,22.5],[14,22.5],[19,22.5]].map(([x,z])=>['patioTable',x,z,x+1.6,z+1.6,1]),
  // the gate (right, past security): desk, rows of seats facing the windows, the jet bridge door
  ['reception',44,28,52,29,1],['menuBoard',44,31.85,52,31.95,0,{y:3.2,text:'GATE B12 · NOW BOARDING'}],
  ...seats(32,52,18,6),...seats(32,52,21,6),...seats(32,52,24,6),
  ['plant',.6,.6,1.4,1.4,1],['plant',54.6,.6,55.4,1.4,1],['vending',27,17,28,18,1],['vending',27,19,28,20,1],['rug',26,1,30,12,0,{col:[60,70,90]}]],
 people:{clerk:[null,6,9.8,{kit:'f',outfit:7,hair:1,yaw:0}],c2:[null,13,9.8,{kit:'m',outfit:6,hair:0,yaw:0}],c3:[null,20,9.8,{kit:'f',outfit:6,hair:2,yaw:0}],
  ship:[null,46,7.9,{kit:'m',outfit:1,hair:2,yaw:0}],tsa1:[null,12,15.2,{kit:'m',outfit:1,hair:1,yaw:Math.PI,anim:'foldArms'}],tsa2:[null,32,15.2,{kit:'f',outfit:1,hair:0,yaw:Math.PI,anim:'foldArms'}],
  gate:[null,48,29.8,{kit:'f',outfit:7,hair:3,yaw:Math.PI}],cook:[null,6,28.4,{kit:'m',outfit:4,hair:0,yaw:Math.PI}],
  p1:[null,36,18.6,{kit:'m',outfit:2,hair:3,yaw:0,sit:true}],p2:[null,44,21.6,{kit:'f',outfit:3,hair:1,yaw:0,sit:true,anim:'phone'}],p3:[null,40,24.6,{kit:'m',outfit:5,hair:2,yaw:0,sit:true}],
  p4:[null,8,4,{kit:'f',outfit:0,hair:0,yaw:Math.PI}],p5:[null,15,20,{kit:'m',outfit:3,hair:1,yaw:0,sit:true}],p6:[null,30,6,{kit:'m',outfit:2,hair:0,yaw:Math.PI/2,anim:'phone'}]},
 stations:[[13,7.1,'checkin','CHECK-IN · TICKETS'],[46,5.1,'ship','PACKAGE DROP-OFF'],[6,25.6,'airfood','FOOD COURT'],[48,27.1,'gatedesk','GATE B12']],
 links:out(56),spawn:[28,1.4],face:[0,1],clerkAt:[13,7.1],secure:14.5,secureGap:[[10.6,13.4],[20.6,23.4],[30.6,33.4],[40.6,43.4]]};
// the Greyhound station: 28 x 18 m
const BUSDEPOT={id:'busdepot',name:'Greyhound',generic:true,hud:['GREYHOUND','Bus tickets to the other cities · cheaper, slower','#3a7bd5'],x0:2410,z0:Z,W:28,D:18,H:5,view:'shop-view',
 tex:{floor:'uss-concrete',wall:'shop-panel',ceil:'uss-ceil'},openings:[...front(28),['b',3,25,0,3.6,'win']],
 items:[['teller',3,12,13,13,1],['menuBoard',3,17.85,13,17.95,0,{y:3,text:'GREYHOUND · TICKETS · BAGGAGE'}],['menuBoard',15,17.85,26,17.95,0,{y:3,text:'DEPARTURES · BAY 1-6'}],
  ...[[3,5],[3,8],[15,5],[15,8]].map(([x,z])=>['bench',x,z,x+8,z+.6,1]),['vending',.2,2,1.2,3,1],['vending',.2,3.4,1.2,4.4,1],['bins',26.4,2,27.6,3,1],['plant',26.6,15.6,27.4,16.4,1],
  ['velvetRope',3,10.6,13,10.65,0]],
 people:{clerk:[null,8,13.8,{kit:'f',outfit:1,hair:2,yaw:0}],w1:[null,6,5.8,{kit:'m',outfit:3,hair:0,yaw:Math.PI,sit:true}],w2:[null,19,8.8,{kit:'f',outfit:5,hair:3,yaw:Math.PI,sit:true,anim:'phone'}],
  w3:[null,22,5.8,{kit:'m',outfit:2,hair:1,yaw:Math.PI,sit:true}],w4:[null,10,9.6,{kit:'m',outfit:4,hair:2,yaw:0}]},
 stations:[[8,11,'bus','TICKET WINDOW']],links:out(28),spawn:[14,1.4],face:[0,1],clerkAt:[8,11]};
// a supermarket: 34 x 26 m
const aisles=[];for(let x=8;x<=26;x+=4.5)aisles.push(['aisle',x,8,x+2,20,1]);
const GROCERY={id:'grocery',name:'Grocery',generic:true,hud:['GROCERY','Produce · the deli · aisles · checkout','#7cc04a'],x0:2450,z0:Z,W:34,D:26,H:5.5,view:'shop-view',
 tex:{floor:'md-lvp',wall:'shop-wallW',ceil:'uss-ceil'},openings:front(34),
 items:[...aisles,['cooler',.1,4,1,22,1],['cooler',8,25,30,25.9,1],['rack',2.5,8,5.5,12,1],['rack',2.5,14,5.5,18,1],['dinerCounter',30,8,33.9,18,1],
  ['register',22,3,24,4.4,1],['register',26,3,28,4.4,1],['register',30,3,32,4.4,1],['bagger',22,4.6,24,5.2,0],['tote',1.5,1,3,2,1],['tote',3.2,1,4.7,2,1],
  ['menuBoard',8,25.95,30,26,0,{y:3.4,text:'DAIRY · FROZEN · BEER & WINE'}],['menuBoard',30,18.2,33.9,18.3,0,{y:3,text:'DELI · BAKERY'}],['menuBoard',2.5,12.2,5.5,12.3,0,{y:2.6,text:'PRODUCE'}]],
 people:{clerk:[null,23,4.2,{kit:'f',outfit:7,hair:1,yaw:Math.PI}],c2:[null,27,4.2,{kit:'m',outfit:7,hair:0,yaw:Math.PI}],deli:[null,32,13,{kit:'m',outfit:4,hair:2,yaw:-Math.PI/2}],
  s1:[null,11.2,12,{kit:'f',outfit:3,hair:3,yaw:0}],s2:[null,19.7,16,{kit:'m',outfit:2,hair:1,yaw:Math.PI}],s3:[null,6.5,10,{kit:'f',outfit:0,hair:0,yaw:-Math.PI/2}]},
 stations:[[27,5.6,'grocer','CHECKOUT'],[29,13,'gdeli','DELI COUNTER'],[6.4,13,'gprod','PRODUCE'],[19,24.1,'dairy','DAIRY & FROZEN'],[1.9,20,'gbeer','BEER & WINE']],links:out(34),spawn:[17,1.4],face:[0,1],clerkAt:[27,5.6]};
// a dispensary: 14 x 12 m
const DISPENSARY={id:'dispensary',name:'Dispensary',generic:true,hud:['DISPENSARY','21+ · ID at the door · cash only','#3fae5a'],x0:2500,z0:Z,W:14,D:12,H:3.6,view:'shop-view',
 tex:{floor:'md-lvp',wall:'shop-wallD',ceil:'shop-tin'},openings:front(14),
 items:[['reception',1,2.5,4,3.3,1],['glassCase',2,7,12,8,1],['menuBoard',2,11.85,12,11.95,0,{y:2.4,text:'FLOWER · PRE-ROLLS · EDIBLES · VAPES'}],['neonSign',4,11.9,10,11.95,0,{y:3.1,text:'OPEN'}],
  ['shelf',.1,6,.6,11,1],['shelf',13.4,6,13.9,11,1],['plant',.4,.4,1,1,1],['plant',13,.4,13.6,1,1],['bench',9,2.6,13,3.2,1]],
 people:{clerk:[null,7,8.8,{kit:'f',outfit:3,hair:2,yaw:Math.PI}],guard:[null,2.5,4,{kit:'m',outfit:6,hair:1,yaw:Math.PI,anim:'foldArms'}],b2:[null,10,8.8,{kit:'m',outfit:5,hair:3,yaw:Math.PI}]},
 stations:[[7,6.2,'weed','THE COUNTER']],links:out(14),spawn:[7,1.2],face:[0,1],clerkAt:[7,6.2]};
const ROOMS={terminal:TERMINAL,busdepot:BUSDEPOT,grocery:GROCERY,dispensary:DISPENSARY};
// where the tickets go: [id, name, the place it lands you (poi id), hours, base price]. Flights: every airport to every other
// (Lunken's charter desk flies anywhere for more). Buses: slower, cheaper.
const FLIGHTS={cvg:[['ind','IND · Indianapolis',1.2,129],['gyy','GYY · Gary/Chicago',1.6,159]],ind:[['cvg','CVG · Cincinnati',1.2,129],['gyy','GYY · Gary/Chicago',1.1,109]],gyy:[['cvg','CVG · Cincinnati',1.6,159],['ind','IND · Indianapolis',1.1,109]]};
const BUSES={cin:[['ind','Indianapolis',2.5,29],['chi','Chicago',6,49],['gary','Gary',5.5,45]],ind:[['cin','Cincinnati',2.5,29],['chi','Chicago',3.5,35],['gary','Gary',3,32]],
 chi:[['cin','Cincinnati',6,49],['ind','Indianapolis',3.5,35],['gary','Gary',1,15]],gary:[['chi','Chicago',1,15],['ind','Indianapolis',3,32],['cin','Cincinnati',5.5,45]]};
Object.assign(exports,{ROOMS,FLIGHTS,BUSES});
