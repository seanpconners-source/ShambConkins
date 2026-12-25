// Shooter McGavin's Pro Tour: the season (ROADMAP R133). Eight tournaments, a field of regulars, prize money, gear.
// EVENTS: course, holes, how high you must finish to go on (need), purse for the winner, `edge` = how good the field is (0 easy .. 1 the best),
// host = who greets you (id, line), star = the event's own rivals, prize = a roster character who joins when you win it (first locked one).
// All lines are our own words.
const EVENTS=[
 {id:'waterbury-q',name:'Waterbury Open Qualifier',course:'waterbury',start:0,holes:3,need:12,purse:2500,edge:.05,host:['virginia-venit','Welcome to the qualifier. Please do not hit any fans, any clowns or any Bob.'],star:['happy-gilmore','ref-chubbspeterson','grandma-gilmore'],prize:['mr-larson','virginia-venit']},
 {id:'bushwood-caddy',name:'Bushwood Caddie Day Classic',course:'bushwood',start:0,holes:3,need:11,purse:4000,edge:.15,host:['judge-smails','You will rake the bunkers, replace your turf and call me Judge.'],star:['ty-webb','danny-noonan','al-czervik'],prize:['al-czervik','danny-noonan']},
 {id:'bat-country',name:'Bat Country Invitational',course:'batcountry',start:0,holes:4,need:10,purse:6500,edge:.25,host:['raoul-duke','We can\'t stop here. This is a par five.'],star:['dr-gonzo','raoul-duke'],prize:['raoul-duke','dr-gonzo']},
 {id:'island-open',name:'The Island Open',course:'theisland',start:0,holes:4,need:9,purse:9000,edge:.35,host:['hugo-reyes','Dude. We have to play nine holes every 108 minutes. Don\'t ask me why.'],star:['john-locke-lost','james-sawyer-ford','ben-linus'],prize:['hugo-reyes','james-sawyer-ford','john-locke-lost']},
 {id:'st-marks',name:'Royal St. Marks Gold Cup',course:'stmarks',start:0,holes:5,need:8,purse:13000,edge:.48,host:['goldfinger','I do not expect you to putt, my friend. I expect you to lose your ball.'],star:['bond','oddjob','goldfinger'],prize:['oddjob','goldfinger','bond']},
 {id:'overlook-classic',name:'Overlook Winter Classic',course:'overlook',start:0,holes:5,need:7,purse:18000,edge:.6,host:['lloyd-bartender','You\'ve always been on this leaderboard, sir. I should know. I\'ve always kept it.'],star:['jack-torrance','wendy-torrance'],prize:['jack-torrance','lloyd-bartender','wendy-torrance']},
 {id:'clavius-open',name:'Clavius Base Open',course:'clavius',start:0,holes:6,need:5,purse:26000,edge:.74,host:['hal-9000','Good afternoon. I am putting you in the last group. It can only be attributable to human error.'],star:['dave-bowman','sam-bell'],prize:['dave-bowman','sam-bell']},
 {id:'tour-championship',name:'The Tour Championship',course:'waterbury',start:0,holes:9,need:1,purse:50000,edge:.86,final:'shooter-mcgavin',host:['shooter-mcgavin','Nine holes. You, me, and MY gold jacket. I had it let out.'],star:['happy-gilmore','ty-webb','bond'],prize:['shooter-mcgavin']}];
// the regulars: [id, skill 0..1] fill the field behind the stars (their own names and faces)
const REGULARS=[['ty-webb',.95],['happy-gilmore',.9],['shooter-mcgavin',1],['danny-noonan',.78],['bond',.86],['ref-chubbspeterson',.82],['john-locke-lost',.7],['dave-bowman',.8],['kate-austen',.66],['jack-shephard',.6],['ben-linus',.72],['goldfinger',.74],['oddjob',.62],['desmond-hume',.58],['hugo-reyes',.5],['raoul-duke',.35],['dr-gonzo',.2],['judge-smails',.55],['al-czervik',.3],['sam-bell',.64],['jack-torrance',.52],['wendy-torrance',.48],['mr-larson',.4],['virginia-venit',.56],['ref-carlspackler',.44],['grandma-gilmore',.38]];
const FIELD=16;
// what each place pays, as a part of the winner's purse
const PAY=[1,.6,.4,.3,.24,.2,.17,.14,.12,.1,.09,.08,.07,.06,.05,.04];
// gear: four shelves, four steps each. v = club speed, hold = how much of a bad curve is taken off, bite = power kept out of sand and rough,
// line = how much of a putt's path the green book shows (0..1)
const GEAR={
 driver:{name:'DRIVER',icon:'🏌️',steps:[{n:'Caddie Shed Driver',k:0,d:'Found behind the shed.'},{n:'Thunder Stick',k:.02,d:'+6 yards',cost:4000},{n:'Hockey Stick Driver',k:.042,d:'+12 yards. Legal. Checked twice.',cost:14000},{n:'Monolith Driver',k:.07,d:'+20 yards. Nobody knows who built it.',cost:42000}]},
 irons:{name:'IRONS',icon:'⛳',steps:[{n:'Lost Property Irons',k:0,d:'Four different sets.'},{n:'Bushwood Members Irons',k:.18,d:'18% less slice and hook',cost:3500},{n:'Gold Plated Irons',k:.34,d:'34% less slice and hook',cost:12000},{n:'Spaceman Irons',k:.5,d:'50% less slice and hook',cost:36000}]},
 wedges:{name:'WEDGES',icon:'🏖️',steps:[{n:'Garden Spade',k:0,d:'It is a spade.'},{n:'Beach Camp Wedge',k:.3,d:'Sand and rough cost 30% less',cost:3000},{n:'Room 237 Wedge',k:.55,d:'Sand and rough cost 55% less',cost:10000},{n:'The Groundskeeper',k:.8,d:'Sand and rough cost 80% less',cost:30000}]},
 putter:{name:'PUTTER',icon:'📖',steps:[{n:'Rental Putter',k:.3,d:'See the first third of the line'},{n:'Oh Billy Putter',k:.55,d:'See more than half of the line',cost:4500},{n:'Happy Place Putter',k:.8,d:'See most of the line',cost:15000},{n:'The Green Book',k:1,d:'See the whole line',cost:40000}]}};
const JACKET='gold jacket';
Object.assign(exports,{EVENTS,REGULARS,FIELD,PAY,GEAR,JACKET});
