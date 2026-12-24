"use strict";
// City game: the places the game is played between (Dec 24, owner: "a map when clicking on the compass with each area and you
// can switch between states. waypoints... points of interest... more enterable buildings... like the actual GTA").
// Pure data + small helpers, no DOM:
//  STATES   the four states on the map (tabs), stateAt(x,z) = which one a point is in (the Illinois line is the sign on I-90)
//  AREAS    the names written on the big map (towns, neighbourhoods, highways)
//  POIS     the services: hospitals (Wasted = you wake up at the nearest), police stations (Busted), gun shops, paint
//           shops (drive in: new colour, no stars), safehouses. Each sits on a sidewalk; world.js hangs a sign on the
//           nearest building face and the game puts the door/marker there.
//  SHOP_LISTS  the shop signs per area (pop-culture names that fit the place) and the room type behind each door
// Names are parodies / pop culture (ER's County General is in Chicago, Ron Swanson's Pawnee is in Indiana, Al Bundy sold
// shoes in Chicago); no real addresses.
const STATES=[
 {id:'OH',name:'OHIO',box:{x0:-720,x1:4900,z0:-2700,z1:720},col:'#c8102e'},
 {id:'KY',name:'KENTUCKY',box:{x0:-160,x1:1330,z0:330,z1:1040},col:'#2a5ab8'},
 {id:'IN',name:'INDIANA',box:{x0:-3150,x1:720,z0:-11120,z1:-880},col:'#d9a520'},
 {id:'IL',name:'ILLINOIS',box:{x0:-5020,x1:-3380,z0:-14120,z1:-10680},col:'#1e7a3c'}];
const IL_LINE=-3400;// the WELCOME TO ILLINOIS sign on I-90
function stateAt(x,z){if(x<IL_LINE&&z<-10500)return 'IL';if(x>3460&&z<700&&z>-900)return 'OH';/* the East End: the river bends south past the Little Miami */if(z>352&&x>-330)return 'KY';if(z>-900&&x>-720)return 'OH';if(x>-490&&z>-2700&&z<-300)return 'OH';return 'IN';}// (the second OH box: I-71 + Kings Island)
// [name, x, z, size] size 1 = city, 2 = neighbourhood, 3 = road
const AREAS=[
 ['CINCINNATI',-20,-130,1],['Over-the-Rhine',30,-600,2],['West End',-330,-480,2],['Findlay Market',-108,-714,3],['Union Terminal',-420,-546,3],['Washington Park',-108,-546,3],['Downtown',0,40,2],['The Banks',60,300,2],['Ohio River',-180,480,3],
 ['COVINGTON',0,700,2],['NEWPORT',380,690,2],['BELLEVUE',600,690,2],['DAYTON',860,730,2],['Riverpointe',1090,812,2],
 ['I-71',300,-1100,3],['KINGS ISLAND',-90,-2230,1],['Mason',160,-1730,3],['International Street',0,-1890,3],['Coney Mall',-200,-1960,3],['Action Zone',-330,-2420,3],['Area 72',-60,-2420,3],['Rivertown',200,-2120,3],
 ['I-74',-600,-1800,3],['Batesville',-600,-1300,3],['Greensburg',-600,-2100,3],['Shelbyville',-600,-3000,3],
 ['INDIANAPOLIS',-600,-4700,1],['Mile Square',-600,-4450,2],['White River',-200,-5700,2],['Keystone at the Crossing',-150,-6450,2],['Solana',-330,-5170,2],
 ['I-65',-1500,-4890,3],['Whitestown',-2300,-5150,2],['Lebanon',-2600,-5400,3],['Lafayette · Purdue',-2600,-6200,3],['Remington',-2600,-7100,3],
 ['Rensselaer',-2600,-7900,3],['Fair Oaks',-2600,-8700,3],['Merrillville',-2600,-9900,3],
 ['GARY',-2820,-10640,1],['Gary Works',-2660,-10960,2],['I-90',-3200,-10860,3],['Chicago Skyway',-4215,-10860,3],['Dan Ryan',-4900,-11600,3],
 ['CHICAGO',-4400,-12750,1],['The Loop',-4380,-12780,2],['South Loop',-4400,-12230,2],['West Loop',-4800,-12700,2],['River North',-4400,-13230,2],
 ['Magnificent Mile',-4140,-13280,2],['Gold Coast',-4150,-13560,2],['Lincoln Park',-4250,-13750,2],['Wrigleyville',-4380,-13980,2],
 ['Navy Pier',-3800,-13280,2],['Museum Campus',-4000,-12140,2],['Grant Park',-4080,-12650,2],['Lake Michigan',-3600,-12600,1],
 ['Chinatown',-4700,-11950,2],['Bridgeport',-4820,-11600,2]];
// services. kind: hospital | police | guns | spray | safe. at = the sidewalk spot (door goes on the nearest building face)
const POIS=[
 // Ohio + Kentucky
 {id:'cin-hosp',kind:'hospital',name:'Riverfront General',at:[-180,-328]},
 {id:'cin-pd',kind:'police',name:'Cincinnati Police · District 1',at:[-252,-244]},
 {id:'cin-guns',kind:'guns',name:'Big Pig Pawn & Guns',at:[170,-8]},
 {id:'cin-spray',kind:'spray',name:"Spray 'n' Pray",at:[252,176]},
 {id:'cin-safe',kind:'safe',name:'Your place',at:[66,-302]},
 {id:'ky-hosp',kind:'hospital',name:'St. Elsewhere of Kentucky',at:[30,628]},
 {id:'ky-pd',kind:'police',name:'Newport Police',at:[392,628]},
 // Indiana
 {id:'ind-hosp',kind:'hospital',name:'Pawnee General',at:[-780,-4964]},
 {id:'ind-pd',kind:'police',name:'IMPD Downtown',at:[-348,-4544]},
 {id:'ind-guns',kind:'guns',name:"Swanson's Guns & Wood",at:[-420,-4376]},
 {id:'ind-spray',kind:'spray',name:'Pit Stop Paint & Body',at:[-852,-4460]},
 {id:'ind-safe',kind:'safe',name:'Home',at:null},// placed by the game (the house's front door)
 {id:'gary-hosp',kind:'hospital',name:'Gary General',at:[-2788,-10620]},
 {id:'gary-pd',kind:'police',name:'Gary Police',at:[-2772,-10780]},
 {id:'gary-guns',kind:'guns',name:'Cash & Guns',at:[-2900,-10428]},
 {id:'gary-spray',kind:'spray',name:"Gary's Paint",at:[-2852,-10500]},
 // Illinois
 {id:'chi-hosp',kind:'hospital',name:'County General',at:[-4800,-12408]},
 {id:'chi-pd',kind:'police',name:'CPD 1st District',at:[-4272,-12250]},
 {id:'chi-guns',kind:'guns',name:"Elwood's Arms",at:[-4390,-13168]},
 {id:'chi-spray',kind:'spray',name:"Bueller's Body Shop",at:[-4880,-12796]},
 // ---- the famous places to eat, sleep and live (Dec 24, owner: "restaurants. hotels. apartments... realistic"): real
 // restaurants and hotels on (the scaled version of) their real blocks; room = the room behind the door, menu = ITEMS key;
 // apartments: price to buy, then a safehouse. (Street numbers only to place them on the right block; none are shown.)
 // Cincinnati
 {id:'cin-skyline',kind:'food',name:'Skyline Chili',at:[8,-126],room:'rest-chili',menu:'chili'},// Vine St between 6th and 7th
 {id:'cin-goldstar',kind:'food',name:'Gold Star Chili',at:[8,48],room:'rest-chili',menu:'chili'},// Vine between 4th and 5th
 {id:'cin-graeters',kind:'food',name:"Graeter's Ice Cream",at:[80,-42],room:'rest-sweets',menu:'sweets'},// Walnut by Fountain Square
 {id:'cin-arnolds',kind:'food',name:"Arnold's Bar & Grill",at:[180,-244],room:'rest-steak',menu:'tavern'},// E 8th St, the city's oldest bar
 {id:'cin-montgomery',kind:'food',name:'Montgomery Inn',at:[236,244],room:'rest-steak',menu:'ribs'},// the Ribs King, by the river
 {id:'cin-hotel',kind:'hotel',name:'The Cincinnatian Hotel',at:[10,-76],room:'hotel-lobby',price:120},// Vine & 6th
 {id:'childhome',kind:'apt',name:'Childhood Home',at:[4446,-282],lm:'childhome',side:'e',along:9,room:'home-kid',price:0,home:true},// the owner's childhood home (East End): yours from the start
 {id:'cin-apt',kind:'apt',name:'Plum Street Lofts',at:[-208,128],room:'apt-loft',price:4500},
 {id:'ky-hotel',kind:'hotel',name:'Hotel Covington',at:[-64,700],room:'hotel-lobby',price:110},// Madison Ave, Covington
 {id:'ky-goldstar',kind:'food',name:'Dixie Chili',at:[392,700],room:'rest-chili',menu:'chili'},// Monmouth St, Newport
 // Indianapolis
 {id:'ind-stelmo',kind:'food',name:'St. Elmo Steak House',at:[-664,-4510],room:'rest-steak',menu:'steak'},// S Illinois St
 {id:'ind-shapiro',kind:'food',name:"Shapiro's Deli",at:[-592,-4340],room:'rest-pizza',menu:'deli'},
 {id:'ind-hotel',kind:'hotel',name:'The Alexander Hotel',at:[-448,-4340],room:'hotel-lobby',price:130},// S Delaware St
 {id:'ind-apt',kind:'apt',name:'Mass Ave Flats',at:[-448,-4790],room:'apt-loft',price:5000},
 // Chicago
 {id:'chi-portillos',kind:'food',name:"Portillo's",at:[-4416,-13312],room:'rest-pizza',menu:'beef'},// Clark & Ontario
 {id:'chi-malnatis',kind:'food',name:"Lou Malnati's",at:[-4560,-13200],room:'rest-pizza',menu:'pizza'},// N Wells St
 {id:'chi-uno',kind:'food',name:'Pizzeria Uno',at:[-4200,-13280],room:'rest-pizza',menu:'pizza'},// Wabash & Ohio
 {id:'chi-billygoat',kind:'food',name:'Billy Goat Tavern',at:[-4144,-13190],room:'rest-steak',menu:'goat'},// lower Michigan Ave
 {id:'chi-palmer',kind:'hotel',name:'Palmer House',at:[-4244,-12712],room:'hotel-lobby',price:180},// E Monroe St
 {id:'chi-drake',kind:'hotel',name:'The Drake',at:[-4128,-13482],room:'hotel-lobby',price:220},// Michigan & Oak
 {id:'chi-apt',kind:'apt',name:'River North Condo',at:[-4488,-13180],room:'apt-loft',price:9000},
 {id:'gary-apt',kind:'apt',name:'Broadway Walk-Up',at:[-2760,-10520],room:'apt-loft',price:1500},
 // Kings Island's International Street (both real: Graeter's and LaRosa's have shops in the park)
 {id:'ki-graeters',kind:'food',name:"Graeter's · Kings Island",at:[24,-1896],room:'rest-sweets',menu:'sweets'},
 {id:'ki-larosas',kind:'food',name:"LaRosa's Pizzeria",at:[-24,-1896],room:'rest-pizza',menu:'pizza'},
 // Over-the-Rhine + the West End (mw/otr.js); lm + side = the landmark's own door; door = [x, z, nx, nz] where there's no
 // building box to hang it on (Union Terminal's dome)
 {id:'otr-rhinegeist',kind:'food',name:'Rhinegeist Brewery',lm:'rhinegeist',side:'e',along:28,room:'taproom',menu:'brew'},// Elm St, the old bottling plant
 {id:'otr-holtmans',kind:'food',name:"Holtman's Donuts",at:[-9,-560],room:'rest-sweets',menu:'donut'},// Vine St in OTR
 {id:'otr-musichall',kind:'show',name:'Music Hall',lm:'musichall',side:'e',room:'concert',menu:'concert'},
 {id:'ut',kind:'station',name:'Union Terminal',door:[-403.4,-546,1,0],room:'station',menu:'ut'},
 {id:'ind-union',kind:'station',name:'Union Station · Indianapolis',lm:'union',side:'n',room:'station',menu:'indyu'},
 {id:'chi-union',kind:'station',name:'Union Station · Chicago',lm:'unionchi',side:'e',out:2.4,room:'station',menu:'chiu'}];
// the open-air stands you buy from without going in: Findlay Market's stalls, street carts in each city, Kings Island's
// stands [id, name, x, z, menu, cart?]
const VENDORS=[['fm-goetta','Eckerlin Meats',-123,-733,'goetta'],['fm-gelato','Dojo Gelato',-108,-733,'gelato'],['fm-waffle','Taste of Belgium',-93,-733,'waffle'],
 ['fm-produce','Fresh produce',-123,-695,'produce'],['fm-pretzel','Mustard pretzels',-108,-695,'pretzel'],['fm-flowers','Flowers',-93,-695,'flowers'],
 ['cin-cart','Hot dogs',10,-20,'hotdog',1],['cin-cart2','Hot dogs',150,248,'hotdog',1],['ind-cart','Hot dogs',-588,-4612,'hotdog',1],['chi-cart','Maxwell Street Polish',-4288.3,-12810,'polish',1],['chi-cart2','Chicago dogs',-4127,-12880,'chidog',1],
 ['ki-stand','Funnel cakes',-20,-2000,'funnel',1],['ki-stand2','Ice cream',40,-2050,'kiice',1]];
// what's on the menu: [key, label, price, health, extra]
const MENUS={
 chili:[['3way','3-WAY',8,40],['coney','CHEESE CONEY',4,22],['5way','5-WAY',10,55]],
 sweets:[['cone','BLACK RASPBERRY CHIP',5,20],['sundae','SUNDAE',7,28],['shake','MILKSHAKE',6,24]],
 tavern:[['burger','BURGER',12,45],['beer','LOCAL BEER',6,10,'drunk'],['goetta','GOETTA',7,30]],
 ribs:[['ribs','SLAB OF RIBS',24,80],['chips','SARATOGA CHIPS',5,18],['beer','BEER',6,10,'drunk']],
 steak:[['shrimp','SHRIMP COCKTAIL',18,35],['steak','PRIME RIB',45,100],['martini','MARTINI',14,8,'drunk']],
 deli:[['pastrami','PASTRAMI ON RYE',14,55],['soup','MATZO BALL SOUP',8,30],['pie','PIE',6,22]],
 beef:[['beef','ITALIAN BEEF',10,50],['dog','CHICAGO DOG',6,30],['cake','CHOCOLATE CAKE',6,22]],
 pizza:[['deep','DEEP DISH',22,90],['slice','THIN SLICE',5,24],['beer','OLD STYLE',5,10,'drunk'],['delivery','DELIVERY SHIFT',0,0,'job']],
 goat:[['cheez','CHEEZBORGER',8,40],['chips','CHIPS',3,12],['pepsi','PEPSI',3,8]],
 brew:[['ipa','TRUTH IPA',7,8,'drunk'],['cider','CIDER',7,8,'drunk'],['pretzel','PRETZEL + BEER CHEESE',9,30]],
 donut:[['dozen','A DOZEN DONUTS',14,45],['maple','MAPLE BACON DONUT',3,14],['coffee','COFFEE',2,6]],
 concert:[['cso','SYMPHONY TICKET',45,0,'show'],['pops','POPS TICKET',35,0,'show'],['wine','GLASS OF WINE',9,6,'drunk']],
 ut:[['museum','MUSEUM CENTER',15,0,'museum'],['train-ind','TRAIN · INDIANAPOLIS',40,0,'train'],['train-chi','TRAIN · CHICAGO',70,0,'train']],
 indyu:[['train-cin','TRAIN · CINCINNATI',40,0,'train'],['train-chi','TRAIN · CHICAGO',45,0,'train']],
 chiu:[['train-cin','TRAIN · CINCINNATI',70,0,'train'],['train-ind','TRAIN · INDIANAPOLIS',45,0,'train']],
 // the stands (VENDORS)
 goetta:[['goetta','GOETTA SANDWICH',7,35],['brats','BRATWURST',6,28]],gelato:[['gelato','GELATO',5,18],['affogato','AFFOGATO',6,16]],waffle:[['waffle','LIEGE WAFFLE',6,26],['coffee','COFFEE',3,6]],
 produce:[['apple','APPLE',1,8],['peach','PEACHES',3,14]],pretzel:[['pretzel','PRETZEL + MUSTARD',4,18]],flowers:[['flowers','A BUNCH OF FLOWERS',12,0]],
 hotdog:[['dog','HOT DOG',4,20],['soda','SODA',2,6]],polish:[['polish','MAXWELL ST POLISH',6,30],['fries','FRIES',3,12]],chidog:[['chidog','CHICAGO DOG',5,24],['soda','SODA',2,6]],
 funnel:[['funnel','FUNNEL CAKE',9,24],['lemon','LEMONADE',5,8]],kiice:[['cone','SOFT SERVE',5,16],['dippin','DIPPIN DOTS',6,16]]};
const POI_STYLE={hospital:{col:'#e8263a',glyph:'+',label:'HOSPITAL'},police:{col:'#2f6fe8',glyph:'★',label:'POLICE'},guns:{col:'#e8862f',glyph:'⌖',label:'GUNS'},
 spray:{col:'#b14be8',glyph:'✎',label:'PAINT SHOP'},safe:{col:'#2fbf5a',glyph:'⌂',label:'SAFEHOUSE'},shop:{col:'#e8d02f',glyph:'$',label:'SHOP'},
 food:{col:'#f2a03a',glyph:'☕',label:'FOOD'},bar:{col:'#c47a2f',glyph:'♪',label:'BAR'},clothes:{col:'#e86fb8',glyph:'♦',label:'CLOTHES'},
 landmark:{col:'#ffffff',glyph:'◆',label:'LANDMARK'},mission:{col:'#ffd23a',glyph:'!',label:'MISSION'},
 hotel:{col:'#e8d08a',glyph:'H',label:'HOTEL'},apt:{col:'#2fbf5a',glyph:'⌂',label:'APARTMENT'},motel:{col:'#ff4a6a',glyph:'M',label:'MOTEL'},ride:{col:'#4ad8ff',glyph:'☊',label:'RIDE'},show:{col:'#e86f6f',glyph:'♫',label:'CONCERT HALL'},station:{col:'#9ad0ff',glyph:'🚆',label:'TRAIN STATION'},vendor:{col:'#ffcf6a',glyph:'•',label:'FOOD STAND'}};

// shop signs: [name, room type] per area. room types: mart (store, robbable), diner (food = health), bar (drinks, pool, fights),
// pawn (guns), clothes (outfits); 'none' = a sign only
const SHOP_LISTS={
 cincy:[["PADDY'S PUB",'bar'],['LOS POLLOS HERMANOS','diner'],["MONK'S CAFE",'diner'],["J.J.'S DINER",'diner'],['KRUSTY BURGER','diner'],["BOB'S BURGERS",'diner'],
  ["CHOTCHKIE'S",'diner'],['VIDEO ARCHIVES','mart'],["BLUTH'S BANANAS",'mart'],['PORKOPOLIS BBQ','diner'],['GOETTA HOUSE','diner'],['SEVEN HILLS DELI','diner'],
  ['RHINE PHARMACY','mart'],['QUEEN CITY DRUGS','mart'],['RIVERBOAT LIQUOR','mart'],['ZINZINNATI BRAUHAUS','bar'],['CONEY KING','diner'],['BIG PIG PAWN','pawn'],
  ['OTR VINTAGE','clothes'],['FINDLAY MEATS','mart'],["MEL'S DINER",'diner'],['DUNDER MIFFLIN','none'],['DUFF BEER','bar'],['KWIK-E-MART','mart'],
  ["LUKE'S DINER",'diner'],['DOUBLE R DINER','diner'],["JACK RABBIT SLIM'S",'diner'],['PIZZA PLANET','diner'],['CENTRAL PERK','diner'],['THE MAX','diner'],
  ['WKRP IN CINCINNATI','none'],['FOUNTAIN SQUARE TATTOO','none']],
 indy:[["PAUNCH BURGER",'diner'],['THE SNAKEHOLE LOUNGE','bar'],['SCOOPS AHOY','diner'],["BENNY'S BURGERS",'diner'],["MELVALD'S GENERAL STORE",'mart'],['PALACE ARCADE','mart'],
  ['RENT-A-SWAG','clothes'],['SWEETUMS CANDY','mart'],["TOM'S BISTRO",'diner'],['THE BULGE','bar'],['FAMILY VIDEO','mart'],['HOOSIER PAWN','pawn'],
  ['STARCOURT OUTLET','clothes'],['THE PIT','bar'],['INDY 500 SUBS','diner'],['PAWNEE PHARMACY','mart'],['ENTERTAINMENT 720','none'],['GRYZZL','none'],
  ["JJ'S DINER",'diner'],['HAWKINS HARDWARE','mart'],['BRICKYARD BAR','bar'],['MILE SQUARE MART','mart']],
 highway:[['FAIR OAKS CAFE','diner'],['ADULT SUPERSTORE','none'],['FIREWORKS','mart'],['TRUCK STOP DINER','diner'],['BAIT & TACKLE','mart'],['CORN DOG HUT','diner']],
 gary:[['J5 RECORDS','mart'],['CHECKS CASHED','mart'],['LIQUOR','mart'],['PAWN & GOLD','pawn'],['WIGS & MORE','clothes'],['FISH & CHICKEN','diner'],
  ['THE MUSIC MAN LOUNGE','bar'],['FOR LEASE','none'],['CLOSED','none'],['DOLLAR DEAL','mart'],['BUY GOLD','pawn'],['STEEL CITY BAR','bar']],
 chicago:[['THE ORIGINAL BEEF','diner'],['SOUL FOOD CAFE','diner'],["RAY'S MUSIC EXCHANGE",'mart'],["BOB'S COUNTRY BUNKER",'bar'],['CHEZ QUIS','diner'],
  ["LITTLE NERO'S PIZZA",'diner'],["STAN MIKITA'S DONUTS",'diner'],['CHAMPIONSHIP VINYL','mart'],['THE ALIBI ROOM','bar'],['KASH & GROCERY','mart'],["MOLLY'S",'bar'],
  ["GARY'S SHOES",'clothes'],["CALVIN'S BARBERSHOP",'clothes'],['MAGIC CITY PAWN','pawn'],['DEEP DISH DELI','diner'],['LOOP DRUGS','mart'],['THE BLUES BAR','bar'],
  ['WINDY CITY OUTFITTERS','clothes'],['SUPER FANS SPORTS BAR','bar'],['OLD STYLE TAP','bar']]};
// which list an area's shops use
function shopListAt(x,z){if(z<-10300)return x>IL_LINE?'gary':'chicago';if(x<-1400&&z<-5480)return 'highway';if(z<-4150)return 'indy';if(z<-400&&!(z>-810&&x>-490&&x<270))return 'highway';return 'cincy';}
const ROOM_TYPES={mart:'shop-mart',diner:'shop-diner',bar:'shop-bar',pawn:'shop-pawn',clothes:'shop-clothes'};
// every shop name once (world.js makes one sign texture per name)
const ALL_SHOPS=[...new Set(Object.values(SHOP_LISTS).flat().map(s=>s[0]))];

// the nearest service of a kind to a point (respawns, the map's 'find nearest')
function nearestPoi(kind,x,z,pois=POIS){let best=null,bd=1e18;for(const p of pois){if(p.kind!==kind||!p.at)continue;const d=(p.at[0]-x)**2+(p.at[1]-z)**2;if(d<bd){bd=d;best=p;}}return best;}

Object.assign(exports,{VENDORS,MENUS,STATES,IL_LINE,stateAt,AREAS,POIS,POI_STYLE,SHOP_LISTS,shopListAt,ROOM_TYPES,ALL_SHOPS,nearestPoi});
