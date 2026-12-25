// Sitabout Mini Golf, the trick courses (R99, Dec 25): Isla Nublar Links (Jurassic Park), Hill Valley Speedway (Back to the Future) and
// Crystal Lake After Dark (a night of horror films). Same hole format as courses.js plus the pieces in tricks.js (loops, tubes, cannons,
// fans, rings, timed boosts, axe and trex movers). upright:true = never turned on wide screens (loops and heads are drawn facing you).
// Greens' edges are numbered like R(): 0 = the far side (small y), 1 = right, 2 = near, 3 = left.
const {R,circ}=require('src/engines/minigolf/physics.js');
const ISLA={id:'isla',name:'Isla Nublar Links',ref:'Jurassic Park',tag:'Spared no expense. Hold on to your putts.',
 look:{lawn:'#1f5a30',lawn2:'#174a26',turf:'#6fae3a',turf2:'#62a030',rail:'#7a5a2c',railTop:'#c09a54',railSide:'#4a3418',cliff:'#5a4a36',sand:'#d8c288',water:'#2a8f8a',sky:'#9fe0d0',bumper:'egg',carpet:'#b8862a',props:['palm','fern','fern','palm','fern','jeep','bones','rock']},
 holes:[
 {name:'Welcome to the Park',par:2,quote:'The big gates open. The big gates also close.',tee:[30,122],cup:[30,22],upright:true,
  greens:[{pts:R(14,10,32,120),hills:[[30,22,6,-.45],[22,48,6,.7]]},{pts:R(16,84,9,12),type:'rough'},{pts:R(36,92,8,12),type:'rough'}],
  blocks:[{pts:R(14,64,8,8),h:8,look:'gatepost'},{pts:R(38,64,8,8),h:8,look:'gatepost'}],movers:[{kind:'gate',a:[22,68],b:[38,68],period:3.2,duty:.48,look:'gates'}],lost:[44,12]},
 {name:'Raptor Paddock',par:3,quote:'Clever girl. The fence is on. No, off. No, ON.',tee:[20,148],cup:[42,22],
  greens:[{pts:R(10,8,44,150),hills:[[42,22,6,-.45]]},{pts:R(12,112,12,20),type:'rough'},{pts:R(38,70,14,22),type:'rough'},{pts:R(12,30,12,18),type:'rough'}],
  blocks:[{pts:R(10,104,24,3),h:4,look:'fence'},{pts:R(28,59,26,3),h:4,look:'fence'}],
  movers:[{kind:'gate',a:[34,105.5],b:[54,105.5],period:2.6,duty:.5,look:'zap'},{kind:'gate',a:[10,60.5],b:[28,60.5],period:2.6,duty:.5,ph:.45,look:'zap'}],lost:[12,12]},
 {name:'T-Rex Breakout',par:3,quote:'Don\'t move. Its vision is based on golf balls.',tee:[32,150],cup:[32,20],upright:true,
  greens:[{pts:R(16,98,32,62)},{pts:R(26,58,12,42),bridge:true},{pts:R(12,8,40,52),hills:[[32,20,6,-.45],[22,40,6,.8]]}],
  water:[{pts:R(6,62,52,34)}],movers:[{kind:'trex',x:32,y:80,r:5,period:3.4,duty:.42,side:1}],lost:[14,12]},
 {name:'The Car in the Tree',par:3,quote:'Down the trunk, through the pipe, mind the car.',tee:[26,152],cup:[50,22],
  greens:[{pts:R(8,118,36,42),z:9},{pts:R(28,98,12,22),zy:[120,9,98,0]},{pts:R(4,10,60,90),hills:[[50,22,6,-.45],[24,40,8,1.2]]}],
  tubes:[{pts:[[14,128,9],[4,114,12],[14,98,9],[40,92,7],[56,74,4],[52,52,.2]],v:60,max:46}],blocks:[{pts:circ(34,62,4,4,10),h:9,look:'trunk'}],lost:[8,96]},
 {name:'The Stampede',par:3,quote:'They do move in herds. Right across your line.',tee:[30,160],cup:[30,20],
  greens:[{pts:R(6,8,48,160),hills:[[30,20,6,-.45],[18,140,7,.8],[44,36,6,.9]]}],
  movers:[{kind:'slider',pts:R(8,118,9,4),a:[35,0],period:2.8,look:'runner'},{kind:'slider',pts:R(8,88,9,4),a:[35,0],period:2.3,ph:.35,look:'runner'},{kind:'slider',pts:R(8,58,9,4),a:[35,0],period:2,ph:.7,look:'runner'}],lost:[52,166]},
 {name:'When Bones Ruled the Lobby',par:4,quote:'Round the ribs, over the gap, under the banner.',tee:[10,80],cup:[28,20],upright:true,
  greens:[{pts:R(2,70,78,20)},{pts:R(78,30,24,60),hills:[[90,60,9,-.6]]},{pts:R(76,8,26,24)},{pts:R(60,8,16,24),zx:[76,0,60,4.2],open:[3]},{pts:R(14,8,34,24),z:.8,open:[1],hills:[[28,20,6,-.45]]}],
  loops:[{x:44,y:80,dir:1,r:8,w:19}],rings:[{x:54,y:20,z:8,r:4.5}],boost:[{pts:R(16,73,9,14),dir:[1,0],v:165}],links:[[70,20,42,20]],lost:[100,88]}
 ]};
const HILL={id:'hill',name:'Hill Valley Speedway',ref:'Back to the Future',tag:'Orange track, two loops and 1.21 gigawatts.',
 look:{lawn:'#2c4a6a',lawn2:'#243e5a',turf:'#f0822c',turf2:'#e6741e',rail:'#2a52c8',railTop:'#7aa8ff',railSide:'#16307a',cliff:'#3a4a78',sand:'#e8d49c',water:'#38a8d8',sky:'#ffb87a',track:true,bumper:'tire',carpet:'#d83a3a',props:['pine','pine','lamp','billboard','clocktower','tires','bush']},
 holes:[
 {name:'Twin Pines',par:2,quote:'Two pines. Please leave it at two.',tee:[30,130],cup:[30,22],
  greens:[{pts:R(12,10,36,130),hills:[[30,22,6,-.45],[30,104,7,.8]]}],blocks:[{pts:circ(21,78,3.4,3.4,10),h:6,look:'trunk'},{pts:circ(39,78,3.4,3.4,10),h:6,look:'trunk'}],bumpers:[[30,50,3,120]],lost:[14,12]},
 {name:'Eighty-Eight',par:2,quote:'Hit the pad when the lightning does.',tee:[30,190],cup:[30,16],
  greens:[{pts:R(20,60,20,140)},{pts:R(20,44,20,16),zy:[60,0,44,3.8],open:[0]},{pts:R(10,4,40,30),z:1.4,open:[2],hills:[[30,16,7,-.7]]}],
  boost:[{pts:R(21,126,18,14),dir:[0,-1],v:235,when:{period:2.4,duty:.5}}],rings:[{x:30,y:38,z:7,r:4.5}],links:[[30,58,30,28]],lost:[12,6]},
 {name:'Double Loop',par:3,quote:'If you put your mind to it, you can go upside down twice.',tee:[8,90],cup:[122,40],upright:true,
  greens:[{pts:R(2,80,112,20)},{pts:R(112,28,24,72),hills:[[122,40,6,-.5],[128,84,9,1.4]]}],
  loops:[{x:42,y:90,dir:1,r:7,w:19},{x:78,y:90,dir:1,r:8.5,w:19}],boost:[{pts:R(18,83,10,14),dir:[1,0],v:180},{pts:R(56,83,9,14),dir:[1,0],v:185}],lost:[134,98]},
 {name:'The Clock Tower',par:3,quote:'Ten-oh-four, every time. Watch the pendulum.',tee:[34,152],cup:[34,22],upright:true,
  greens:[{pts:R(8,8,52,154),hills:[[34,22,6,-.5]]}],blocks:[{pts:R(8,84,14,4),h:4,look:'brick'},{pts:R(46,84,14,4),h:4,look:'brick'}],
  movers:[{kind:'axe',x:34,y:116,len:17,period:2.6,look:'pendulum',w:2.4},{kind:'spinner',x:34,y:56,len:16,speed:.8,look:'hands'},{kind:'spinner',x:34,y:56,len:10,speed:-1.7,look:'hands'}],lost:[10,12]},
 {name:'Hoverboard Pond',par:3,quote:'Those boards don\'t work on water. Neither do balls.',tee:[32,146],cup:[32,18],
  greens:[{pts:R(8,12,48,130),type:'ice',bridge:false},{pts:R(18,130,28,24)},{pts:R(18,8,28,24),hills:[[32,18,6,-.5]]}],water:[{pts:circ(32,82,12,24,22)}],
  fans:[{pts:R(8,108,48,14),v:[95,0],look:'wind'},{pts:R(8,40,48,14),v:[-95,0],look:'wind'}],lost:[10,16]},
 {name:'No Roads Needed',par:4,quote:'Loop, corner, cannon. Where you land is up to you.',tee:[10,150],cup:[32,44],upright:true,
  greens:[{pts:R(2,140,64,20)},{pts:R(64,84,24,76),hills:[[80,146,8,1.2]]},{pts:circ(40,50,22,18,24),z:0,hills:[[32,44,6,-.6],[52,58,6,.9]]}],
  loops:[{x:38,y:150,dir:1,r:7.5,w:19}],boost:[{pts:R(16,143,9,14),dir:[1,0],v:175}],cannons:[{x:76,y:92,r:3.4,to:[48,56],T:.62,wait:1}],rings:[{x:62,y:74,z:26,r:6}],lost:[86,86]}
 ]};
const NIGHT={id:'night',name:'Crystal Lake After Dark',ref:'Friday the 13th',tag:'Glow balls, a hedge maze, and somebody by the lake.',
 look:{lawn:'#16202a',lawn2:'#101820',turf:'#4a3a7a',turf2:'#42336e',rail:'#1f8a5a',railTop:'#5affa8',railSide:'#0e4a30',cliff:'#2a2438',sand:'#7a6a8a',water:'#8a1420',sky:'#0c1220',night:true,blood:true,bumper:'pumpkin',carpet:'#8a1030',props:['deadtree','deadtree','grave','grave','pumpkin','cabin','bush']},
 holes:[
 {name:'Camp Sign-In',par:2,quote:'Leave your name, your cabin number and your next of kin.',tee:[30,130],cup:[30,22],upright:true,
  greens:[{pts:R(12,10,36,130),hills:[[30,22,6,-.45]]}],blocks:[{pts:R(16,96,7,3),h:5,look:'grave'},{pts:R(37,96,7,3),h:5,look:'grave'},{pts:R(26.5,76,7,3),h:5,look:'grave'}],movers:[{kind:'axe',x:30,y:50,len:13,period:2.3,look:'axe',w:2}],lost:[14,12]},
 {name:'The Hedge Maze',par:5,quote:'All putt and no par makes Jack a dull boy.',tee:[50,90],cup:[50,50],
  greens:[{pts:R(3,3,94,94),hills:[[50,50,6,-.45]]}],
  blocks:[R(18,18,6,3),R(37,18,45,3),R(18,79,64,3),R(18,21,3,58),R(79,21,3,58),R(35,35,30,3),R(35,38,3,24),R(62,38,3,24),R(35,62,9,3),R(56,62,9,3)].map(pts=>({pts,h:5,look:'hedge'})),
  tunnels:[{a:[91,9],r:2.8,b:[50,28],dir:[-1,0],v:40}],lost:[9,9]},
 {name:'The Elevator of Blood',par:3,quote:'Going down? Wait for the doors.',tee:[32,150],cup:[32,20],upright:true,
  greens:[{pts:R(10,90,44,70)},{pts:R(24,50,16,42),open:[1,3],type:'carpet'},{pts:R(10,8,44,44),hills:[[32,20,6,-.45]]}],water:[{pts:R(4,54,20,34)},{pts:R(40,54,20,34)}],
  movers:[{kind:'gate',a:[24,90],b:[40,90],period:3.2,duty:.5,look:'doors'}],lost:[12,12]},
 {name:'The Boiler Room',par:3,quote:'One, two, steam is coming for you.',tee:[32,160],cup:[32,22],
  greens:[{pts:R(10,8,44,160),hills:[[32,22,6,-.45]]}],blocks:[{pts:R(10,60,11,4),h:4,look:'pipe'},{pts:R(43,60,11,4),h:4,look:'pipe'}],
  fans:[{pts:R(10,116,44,10),v:[330,0],period:2.4,duty:.5,look:'steam'},{pts:R(10,84,44,10),v:[-330,0],period:2.4,duty:.5,ph:.5,look:'steam'}],conveyors:[{pts:R(21,42,22,20),v:[0,34]}],lost:[52,12]},
 {name:'The Storm Drain',par:3,quote:'They all float down here. Your ball does not.',tee:[34,154],cup:[34,24],
  greens:[{pts:R(22,136,24,26),z:9},{pts:circ(34,116,26,24,26),z:9,hills:[[34,112,13,-7]]},{pts:R(8,8,52,68),hills:[[34,24,6,-.45]]}],tunnels:[{a:[34,112],r:3,b:[34,70],dir:[0,-1],v:52}],bumpers:[[22,46,3,120],[46,46,3,120],[34,38,2.6,110]],lost:[10,12]},
 {name:'The Last One Standing',par:4,quote:'Coffin, island, pipe. Do not go back for the car keys.',tee:[14,172],cup:[36,20],upright:true,
  greens:[{pts:R(4,130,54,52),hills:[[24,146,7,.9]]},{pts:circ(44,94,12,10,20),bridge:true},{pts:R(16,8,56,42),hills:[[36,20,6,-.5]]}],water:[{pts:R(0,54,92,74)}],
  cannons:[{x:46,y:138,r:3.4,to:[44,96],T:.55,wait:1,look:'coffin'}],tubes:[{pts:[[44,88,0],[56,78,7],[72,64,10],[66,48,6],[56,38,.2]],v:60,max:46}],movers:[{kind:'slider',pts:R(20,29,6,4),a:[42,0],period:3.4,look:'slasher'}],lost:[70,10]}
 ]};
Object.assign(exports,{ISLA,HILL,NIGHT});
