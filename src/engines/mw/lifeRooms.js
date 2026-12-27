"use strict";
// City game rooms, round 4 (Dec 24, owner: "Bank and cash system. Pawn shops. Night clubs. Bars. Strip clubs... Gambling...
// Working out... Houses. Apartments..."): the bank hall, a pawn shop, a casino floor, a nightclub, a cabaret, a gym and two
// houses you can buy. Same format as interiors.js (local metres, the door in the front wall at lz 0, items = roomKit FURN
// pieces [kind,lx0,lz0,lx1,lz1,solid,opts], people = [face,lx,lz,{kit,outfit,hair,yaw,anim,y}]); `stations` = spots in the
// room with their own menu (places.js MENUS): stand within 1.7 m and the buttons come up (a slot machine, a table, the bag).
// These rooms sit on a second row of the teleport block: z0 70 (the first row is z0 0..36).
const front=W=>[['f',.5,W/2-1,.9,2.7,'win'],['f',W/2-.6,W/2+.6,0,2.25,'door'],['f',W/2+1,W-.5,.9,2.7,'win']];
const out=W=>[{box:[W/2-.9,0,W/2+.9,.5],to:'out'}];
const Z=70;
const BANK={id:'bank-hall',name:'Bank',generic:true,hud:['BANK','The teller: deposits + withdrawals · the ATM by the door','#9ad0ff'],x0:2000,z0:Z,W:16,D:13,H:4.4,view:'shop-view',
 tex:{floor:'ih-stone',wall:'uss-wall',ceil:'uss-ceil'},openings:front(16),
 items:[['teller',2.5,9.2,13.5,10.2,1],['vaultDoor',13.9,12.6,15.7,12.95,1],['velvetRope',5,6.2,11,6.25,0],['velvetRope',5,4.4,11,4.45,0],['atm',.4,.2,1.3,.8,1],
  ['plant',.3,11.8,.9,12.4,1],['plant',15.1,1,15.7,1.6,1],['bench',.2,5,.8,8,1],['art',4,12.94,7,13,0,{y:2.2}],['art',9,12.94,12,13,0,{y:2.2}],['neonSign',5,12.9,11,12.95,0,{y:3.4,text:'MEMBER FDIC'}]],
 people:{clerk:[null,8,10.9,{kit:'f',outfit:7,hair:2,yaw:0}],guard:[null,14.6,8,{kit:'m',outfit:6,hair:1,yaw:-Math.PI/2,anim:'foldArms'}],a1:[null,6,7.6,{kit:'m',outfit:2,hair:0,yaw:Math.PI}],a2:[null,10.5,5.3,{kit:'f',outfit:0,hair:3,yaw:Math.PI,anim:'phone'}]},
 stations:[[.85,1.5,'atmm','ATM']],links:out(16),spawn:[8,1.2],face:[0,1],clerkAt:[8,8.4]};
const PAWN={id:'pawn-shop',name:'Pawn shop',generic:true,hud:['PAWN','We buy gold, electronics, instruments','#ffcf6a'],x0:2040,z0:Z,W:12,D:9,H:3.3,view:'shop-view',
 tex:{floor:'md-lvp',wall:'shop-brick',ceil:'shop-tin'},openings:front(12),
 items:[['glassCase',1.5,4.2,10.5,5.0,1],['shelf',.1,1.2,.6,7.5,1],['shelf',11.4,1.2,11.9,7.5,1],['tv',4,8.8,5.4,8.95,0,{y:2.1}],['tv',6.4,8.8,7.8,8.95,0,{y:2.1}],['boxes',9.6,6.8,11.2,8.6,1],
  ['menuBoard',2.6,8.8,9.4,8.85,0,{y:2.85,text:'WE BUY GOLD · CASH FOR ELECTRONICS'}],['bike',10.2,1,11.2,3,1]],
 people:{clerk:[null,6,6.4,{kit:'m',outfit:4,hair:2,yaw:0}]},links:out(12),spawn:[6,1.2],face:[0,1],clerkAt:[6,3.6]};
const slotsA=[],slotsB=[];for(let x=1.6;x<12.5;x+=1.15){slotsA.push(['slot',x,5.5,x+.95,6.2,1]);slotsB.push(['slot',x,15,x+.95,15.7,1]);}
const CASINO={id:'casino',name:'Casino',generic:true,hud:['CASINO','Slots · blackjack · roulette · the bar','#ffcf6a'],x0:2080,z0:Z,W:32,D:24,H:5.2,view:'shop-view',
 tex:{floor:'home-carpet',wall:'shop-wallD',ceil:'shop-tin'},openings:front(32),
 items:[...slotsA,...slotsB,['cardTable',18,6,21,8,1],['cardTable',18,12,21,14,1],['roulette',24,6,28.4,8,1],['roulette',24,12,28.4,14,1],
  ['cashier',12,21.2,20,22.6,1],['bar',1,18.2,9,19,1],...[2,3.5,5,6.5,8].map(x=>['stool',x,17.3,x+.45,17.75,0]),['backBar',1,23.2,9,23.9,1],
  ['neonSign',10,23.85,22,23.9,0,{y:3.6,text:'WINNERS EVERY HOUR'}],['plant',30.8,1,31.6,1.8,1],['plant',.3,1,1.1,1.8,1],['rug',16,9.2,30,10.8,0,{col:[120,20,30]}]],
 people:{clerk:[null,16,23,{kit:'f',outfit:7,hair:1,yaw:0}],d1:[null,19.5,8.7,{kit:'m',outfit:6,hair:0,yaw:0}],d2:[null,19.5,14.7,{kit:'f',outfit:7,hair:2,yaw:0}],d3:[null,26.2,8.7,{kit:'m',outfit:6,hair:3,yaw:0}],
  d4:[null,26.2,14.7,{kit:'m',outfit:6,hair:1,yaw:0}],bt:[null,5,19.8,{kit:'m',outfit:4,hair:2,yaw:0}],g1:[null,3.2,6.9,{kit:'f',outfit:2,hair:0,yaw:Math.PI}],g2:[null,6.6,6.9,{kit:'m',outfit:2,hair:3,yaw:Math.PI}],
  g3:[null,9.1,14.3,{kit:'m',outfit:5,hair:1,yaw:0}],g4:[null,19,5.2,{kit:'f',outfit:0,hair:2,yaw:Math.PI}],g5:[null,25,11.3,{kit:'m',outfit:3,hair:0,yaw:Math.PI}],g6:[null,4,17,{kit:'f',outfit:5,hair:1,yaw:Math.PI}]},
 stations:[[4.8,6.9,'slots','SLOT MACHINE'],[8,14.3,'slots','SLOT MACHINE'],[20.4,5.2,'bj','BLACKJACK TABLE'],[20.4,11.2,'bj','BLACKJACK TABLE'],[27,5.2,'roul','ROULETTE'],[27,11.2,'roul','ROULETTE'],[7,17,'bar','THE BAR']],
 links:out(32),spawn:[16,1.2],face:[0,1],clerkAt:[16,20.2]};
const dancers=[];[[7,7.5],[9,8.5],[11,7.2],[12.8,9],[8,10.8],[10.4,11.2],[12,11.6],[7.4,12.2]].forEach(([x,z],i)=>dancers.push(['f'+i,[null,x,z,{kit:i%2?'f':'m',outfit:[0,6,2,3,5,9,4,10][i],hair:i%4,yaw:i*1.3,anim:'dance'}]]));
const CLUB={id:'nightclub',name:'Nightclub',generic:true,hud:['NIGHTCLUB','Cover $20 · the bar · the dance floor','#ff4ad8'],x0:2140,z0:Z,W:20,D:18,H:5.4,view:'shop-view',dark:true,
 tex:{floor:'uss-concrete',wall:'shop-wallD',ceil:'uss-roofdeck'},openings:[['f',9.4,10.6,0,2.25,'door']],
 items:[['danceFloor',6,6,14,13.4,0],['discoBall',9.7,9.4,10.3,10,0],['djBooth',8,15.2,12,16.2,1],['speaker',5,15.4,6,16.4,1],['speaker',14,15.4,15,16.4,1],['speaker',5,2,6,3,1],['speaker',14,2,15,3,1],
  ['bar',1.3,3,2.1,13,1],['backBar',.1,3,.6,13,1],['booth',17.8,3,19.8,5,1],['booth',17.8,7,19.8,9,1],['booth',17.8,11,19.8,13,1],['velvetRope',7.5,2.6,12.5,2.65,0],
  ['neonSign',6,17.85,14,17.9,0,{y:3.8,text:'DANCE ALL NIGHT'}]],
 people:{clerk:[null,.95,8,{kit:'m',outfit:9,hair:1,yaw:Math.PI/2}],dj:[null,10,16.7,{kit:'m',outfit:1,hair:2,yaw:0,anim:'dance'}],bouncer:[null,8,1.2,{kit:'m',outfit:6,hair:0,yaw:Math.PI,anim:'foldArms'}],
  ...Object.fromEntries(dancers),s1:[null,18.6,4,{kit:'f',outfit:6,hair:2,yaw:-Math.PI/2,anim:'sitTalk'}],s2:[null,18.6,8,{kit:'m',outfit:6,hair:3,yaw:-Math.PI/2,anim:'sitTalk'}]},
 stations:[[10,5.4,'dancefl','THE DANCE FLOOR']],links:[{box:[9.1,0,10.9,.5],to:'out'}],spawn:[10,1.2],face:[0,1],clerkAt:[2.9,8]};
const CABARET={id:'cabaret',name:'Cabaret',generic:true,hud:['CABARET','The stage · tips · the bar · be respectful','#ff6fb8'],x0:2190,z0:Z,W:18,D:15,H:4.4,view:'shop-view',dark:true,
 tex:{floor:'home-carpet',wall:'shop-wallD',ceil:'shop-tin'},openings:[['f',8.4,9.6,0,2.25,'door']],
 items:[['stage',5,9.4,13,12.8,1,{h:.7,pole:true}],['table',5.4,5.6,6.4,6.6,1],['table',8.5,5.4,9.5,6.4,1],['table',11.6,5.6,12.6,6.6,1],['bar',16,2.5,16.8,9.5,1],['backBar',17.4,2.5,17.95,9.5,1],
  ['booth',.2,2,2.2,3.8,1],['booth',.2,6,2.2,7.8,1],['neonSign',5,14.85,13,14.9,0,{y:3.4,text:'COCKTAILS · LIVE MUSIC'}],['speaker',3.6,12,4.6,13,1],['speaker',13.4,12,14.4,13,1]],
 people:{clerk:[null,17,6,{kit:'f',outfit:6,hair:1,yaw:-Math.PI/2}],bouncer:[null,7.4,1.2,{kit:'m',outfit:6,hair:0,yaw:Math.PI,anim:'foldArms'}],
  dancer:[null,9,11.2,{kit:'f',outfit:6,hair:2,yaw:0,anim:'dance',y:.72}],dancer2:[null,6.4,10.4,{kit:'f',outfit:11,hair:0,yaw:.4,anim:'dance',y:.72}],dancer3:[null,11.6,10.4,{kit:'f',outfit:9,hair:3,yaw:-.4,anim:'dance',y:.72}],
  p1:[null,5.9,4.9,{kit:'m',outfit:6,hair:3,yaw:Math.PI,anim:'sitTalk'}],p2:[null,12.1,4.9,{kit:'m',outfit:2,hair:1,yaw:Math.PI,anim:'sit'}],p3:[null,1.2,3,{kit:'m',outfit:9,hair:2,yaw:Math.PI/2,anim:'sitTalk'}]},
 stations:[[9,8.4,'stage','THE STAGE']],links:[{box:[8.1,0,9.9,.5],to:'out'}],spawn:[9,1.2],face:[0,1],clerkAt:[15.1,6]};
const GYM={id:'gym',name:'Gym',generic:true,hud:['GYM','Front desk: a day pass or join · bench, treadmill, heavy bag','#7dff5a'],x0:2240,z0:Z,W:20,D:14,H:4.4,view:'shop-view',
 tex:{floor:'uss-concrete',wall:'uss-wall',ceil:'uss-roofdeck'},openings:front(20),
 items:[['reception',8,2.2,12,3,1],['weightBench',2,4.8,4,7.8,1],['weightBench',2,9.4,4,12.4,1],['dumbbells',.2,4,.8,12,1],['mirrorWall',2,13.92,18,13.98,0],
  ['treadmill',7.6,10,8.6,12.4,1],['treadmill',9.8,10,10.8,12.4,1],['treadmill',12,10,13,12.4,1],['punchBag',16.2,5.7,16.8,6.3,1],['punchBag',16.2,9.2,16.8,9.8,1],
  ['neonSign',6,13.85,14,13.9,0,{y:3.4,text:'NO PAIN NO GAIN'}],['plant',19.2,1,19.8,1.6,1]],
 people:{clerk:[null,10,3.7,{kit:'f',outfit:8,hair:1,yaw:0}],r1:[null,10.3,11.2,{kit:'f',outfit:8,hair:3,yaw:Math.PI,anim:'jog'}],l1:[null,3,10.9,{kit:'m',outfit:8,hair:0,yaw:Math.PI,anim:'push'}],
  b1:[null,15.4,9.5,{kit:'m',outfit:8,hair:2,yaw:Math.PI/2,anim:'jab'}],t1:[null,1.6,4.2,{kit:'m',outfit:7,hair:1,yaw:Math.PI/2,anim:'talk'}]},
 stations:[[4.7,6.3,'bench','BENCH PRESS'],[12.5,9.1,'tread','TREADMILL'],[15.4,6,'bagst','HEAVY BAG']],links:out(20),spawn:[10,1.2],face:[0,1],clerkAt:[10,1.4]};
// two houses (safehouses: sleep + save, wardrobe, fridge; a garage at the door): a narrow rowhouse, a bigger old house
const HOUSE_ROW={id:'house-row',name:'Rowhouse',generic:true,hud:['YOUR HOUSE','Bed: sleep + save · wardrobe · fridge','#2fbf5a'],x0:2290,z0:Z,W:7,D:14,H:3.6,view:'shop-view',
 tex:{floor:'ih-wood',wall:'shop-brick',ceil:'shop-tin'},openings:[['f',.6,2.6,.9,2.9,'win'],['f',3.6,4.8,0,2.3,'door'],['f',5.4,6.6,.9,2.9,'win'],['b',2,5,.9,2.4,'win']],
 items:[['sofa',.2,1.6,1.1,4.4,1,{back:'l',col:[110,60,50]}],['coffee',1.6,2.4,2.6,3.6,1],['tvWall',6.85,2,6.95,4,0,{y:1.5}],['fireplaceStone',6.3,4.8,6.95,6.4,1],['rug',1.4,1.8,4.4,4.2,0,{col:[150,90,60]}],
  ['counter',.1,6.6,.8,10,1,{sink:7.6,range:9.2}],['fridgeSS',.1,10.2,.8,11,1],['table',2.4,7.2,4,8.6,1],['bed',3.6,11.2,6.9,13.95,1,{head:'b',col:[120,60,60]}],['closetBox',.05,12.4,1.6,13.95,1],
  ['nightstand',2.8,13.2,3.4,13.9,1],['art',2,13.94,3.4,14,0,{y:1.9}],['lamp',6.2,.6,6.8,1.2,1],['plant',.3,.4,.9,1,1]],
 bed:[5.2,12.4],closet:[.9,11.9],fridge:[1.2,10.6],links:[{box:[3.4,0,5,.5],to:'out'}],spawn:[4.2,1.2],face:[0,1]};
const HOUSE_BIG={id:'house-grand',name:'House',generic:true,hud:['YOUR HOUSE','Bed: sleep + save · wardrobe · fridge','#2fbf5a'],x0:2310,z0:Z,W:13,D:14,H:3.8,view:'shop-view',
 tex:{floor:'ih-darkwood',wall:'home-wall',ceil:'home-ceil'},openings:[['f',.6,4.6,.9,3,'win'],['f',W2(13),W2(13)+1.2,0,2.4,'door'],['f',8.4,12.4,.9,3,'win'],['l',2,6,.9,2.6,'win'],['r',8,12,.9,2.6,'win']],
 items:[['sectional',.3,1.4,3.6,4.8,1,{back:'l',col:[60,70,90]}],['coffee',4,2.4,5.4,3.8,1],['tvWall',.05,6,.15,8.2,0,{y:1.5}],['fireplaceStone',12.3,1.6,12.95,3.4,1],['rug',3.4,1.6,7.2,4.6,0,{col:[130,40,40]}],
  ['counter',8.4,5.8,12.95,6.6,1,{sink:9.6,range:11.6}],['fridgeSS',12.2,7.2,12.95,8,1],['table',8.8,2.6,11,4,1],['bed',4.6,9.6,8,13.95,1,{head:'b',col:[220,214,200]}],
  ['nightstand',3.8,13.2,4.4,13.9,1],['nightstand',8.2,13.2,8.8,13.9,1],['dresser',9.4,13.3,11.4,13.95,1],['closetBox',.05,11.4,1.8,13.95,1],['bookcase',12.4,9,12.95,11.4,1],['art',5,13.94,7.4,14,0,{y:2}],
  ['plant',12.3,4.4,12.9,5,1],['lamp',3.8,.5,4.3,1,1]],
 bed:[6.3,11],closet:[1,10.9],fridge:[12,7.6],links:[{box:[W2(13)-.1,0,W2(13)+1.3,.5],to:'out'}],spawn:[W2(13)+.6,1.2],face:[0,1]};
function W2(w){return w/2-.6;}
// ---- three more kinds of place (Dec 27, real businesses round): a German beer hall (Hofbräuhaus Newport, the Berghoff,
// Moerlein Lager House: long tables, the band stage, the bar along the back), a blues / jazz club (the Slippery Noodle,
// the Green Mill: the stage at the back, little tables, booths) and a deli with a cafeteria line (Shapiro's, Portillo's,
// the Billy Goat). mw/bizSigns.js dresses each one as the place you walked into.
const LT=[];for(const z of [3.2,6.6,10]){for(const [a,b] of [[7,14],[15.5,22.5]]){LT.push(['longTable',a,z,b,z+1,1],['plainBench',a,z-.75,b,z-.3,0],['plainBench',a,z+1.3,b,z+1.75,0]);}}
const BEERHALL={id:'beerhall',name:'Beer hall',generic:true,hud:['BEER HALL','A liter of bier · pretzels · the band','#e8c86a'],x0:2530,z0:Z,W:26,D:18,H:6,view:'shop-view',
 tex:{floor:'ih-darkwood',wall:'shop-panel',ceil:'shop-tin'},openings:front(26),
 items:[...LT,['bar',6,14.2,20,15,1],...[7,8.6,10.2,11.8,13.4,15,16.6,18.2].map(x=>['stool',x,13.3,x+.45,13.75,0]),['backBar',6,17.3,20,17.95,1],['tank',.6,14.2,2.8,16.6,1],['tank',23.2,14.2,25.4,16.6,1],
  ['stage',.3,4,4.6,11,1,{h:.5}],['speaker',.4,2.6,1.2,3.4,1],['speaker',.4,11.6,1.2,12.4,1],['menuBoard',7,17.9,19,17.95,0,{y:3.6,text:'BIER · PRETZELS · BRATWURST'}],
  ['neonSign',3,.0,10,.05,0,{y:3.2,text:'BIER'}],['plant',25,1,25.6,1.6,1]],
 people:{clerk:[null,13,16.3,{kit:'m',outfit:5,hair:1,yaw:0}],regular:[null,9,13.9,{kit:'m',outfit:3,hair:2,yaw:Math.PI,anim:'sitTalk'}],
  m1:[null,1.6,6,{kit:'m',outfit:5,hair:0,yaw:Math.PI/2,anim:'dance',y:.62}],m2:[null,1.6,8,{kit:'m',outfit:5,hair:3,yaw:Math.PI/2,anim:'dance',y:.62}],m3:[null,2.6,9.6,{kit:'f',outfit:9,hair:1,yaw:Math.PI/2,anim:'talk',y:.62}],
  p1:[null,9,7.9,{kit:'f',outfit:2,hair:2,yaw:Math.PI,anim:'sitTalk'}],p2:[null,12,5.85,{kit:'m',outfit:4,hair:1,yaw:0,anim:'sitTalk'}],p3:[null,18,9.25,{kit:'m',outfit:2,hair:3,yaw:0,anim:'sit'}],p4:[null,20,11.35,{kit:'f',outfit:0,hair:0,yaw:Math.PI,anim:'sitTalk'}]},
 links:out(26),spawn:[13,1.2],face:[0,1],clerkAt:[13,12.6]};
const JAZZ={id:'jazzclub',name:'Club',generic:true,hud:['LIVE MUSIC','The band · bourbon · the booths','#5ad0ff'],x0:2570,z0:Z,W:18,D:14,H:4.2,view:'shop-view',dark:true,
 tex:{floor:'ih-darkwood',wall:'shop-brick',ceil:'shop-tin'},openings:[['f',8.4,9.6,0,2.25,'door']],
 items:[['stage',4,10.4,13,13.95,1,{h:.6}],['speaker',3,12.4,3.9,13.4,1],['speaker',13.1,12.4,14,13.4,1],['table',5,5,5.9,5.9,1],['table',8.4,5.6,9.3,6.5,1],['table',11.6,5,12.5,5.9,1],['table',6.6,7.8,7.5,8.7,1],['table',10.2,7.8,11.1,8.7,1],
  ['bar',15.6,1.8,16.4,8.6,1],...[2.4,3.8,5.2,6.6].map(z=>['stool',14.7,z,15.15,z+.45,0]),['backBar',17.4,1.8,17.95,8.6,1],['booth',.2,2,2.2,3.8,1],['booth',.2,5.4,2.2,7.2,1],['booth',.2,8.8,2.2,10.6,1],
  ['neonSign',5,13.9,12,13.95,0,{y:3.3,text:'LIVE MUSIC'}],['art',.0,11.4,.06,12.6,0,{y:1.9}]],
 people:{clerk:[null,16.9,5,{kit:'m',outfit:3,hair:3,yaw:-Math.PI/2}],regular:[null,14.9,3.9,{kit:'m',outfit:4,hair:0,yaw:Math.PI/2,anim:'sitTalk'}],
  b1:[null,6.4,12.2,{kit:'m',outfit:1,hair:1,yaw:0,anim:'dance',y:.72}],b2:[null,8.6,12.6,{kit:'f',outfit:6,hair:2,yaw:0,anim:'talk',y:.72}],b3:[null,10.8,12.2,{kit:'m',outfit:9,hair:3,yaw:0,anim:'dance',y:.72}],
  g1:[null,5.4,4.4,{kit:'f',outfit:2,hair:0,yaw:0,anim:'sit'}],g2:[null,12,4.4,{kit:'m',outfit:5,hair:2,yaw:0,anim:'sitTalk'}],g3:[null,1.2,6.3,{kit:'m',outfit:2,hair:1,yaw:Math.PI/2,anim:'sitTalk'}]},
 links:[{box:[8.1,0,9.9,.5],to:'out'}],spawn:[9,1.2],face:[0,1],clerkAt:[14.4,5]};
const DELI={id:'deli',name:'Deli',generic:true,hud:['DELI','Take a tray · the line · pay at the end','#ffcf6a'],x0:2600,z0:Z,W:16,D:12,H:3.4,view:'shop-view',
 tex:{floor:'shop-checker',wall:'shop-wallW',ceil:'uss-ceil'},openings:front(16),
 items:[['glassCase',3,7.4,13,8.2,1],['counter',3,9.6,13,10.4,1],['kitchen',3,10.9,15.9,11.95,1],['register',13.4,7.4,15.4,8.2,1],['tote',1.2,7.6,2.6,8.4,1],
  ['table',4.2,2,5.4,3.2,1],['table',7.4,2,8.6,3.2,1],['table',10.6,2,11.8,3.2,1],['table',4.2,4.6,5.4,5.8,1],['table',7.4,4.6,8.6,5.8,1],['table',10.6,4.6,11.8,5.8,1],
  ['booth',.2,1.2,2.2,2.9,1],['booth',.2,3.8,2.2,5.5,1],['menuBoard',3.5,11.85,12.5,11.95,0,{y:2.55,text:'SANDWICHES · SOUP · PIE'}],['neonSign',3,.0,13,.05,0,{y:2.95,text:'DELI'}],['plant',15.2,.5,15.7,1,1]],
 people:{clerk:[null,8,8.9,{kit:'m',outfit:2,hair:1,yaw:0}],c2:[null,11,8.9,{kit:'f',outfit:2,hair:2,yaw:0}],regular:[null,4.8,3.9,{kit:'m',outfit:4,hair:3,yaw:Math.PI,anim:'sit'}],
  q1:[null,5,6.6,{kit:'f',outfit:0,hair:1,yaw:Math.PI}],q2:[null,6.3,6.6,{kit:'m',outfit:5,hair:0,yaw:Math.PI}]},
 links:out(16),spawn:[8,1.2],face:[0,1],clerkAt:[9,6.6]};
const ROOMS={beerhall:BEERHALL,jazzclub:JAZZ,deli:DELI,'bank-hall':BANK,'pawn-shop':PAWN,casino:CASINO,nightclub:CLUB,cabaret:CABARET,gym:GYM,'house-row':HOUSE_ROW,'house-grand':HOUSE_BIG};
Object.assign(exports,{ROOMS});
