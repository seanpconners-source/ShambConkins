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
 {id:'IN',name:'INDIANA',box:{x0:-6700,x1:-500,z0:-8650,z1:-450},col:'#d9a520'},
 {id:'IL',name:'ILLINOIS',box:{x0:-8562,x1:-6922,z0:-11650,z1:-8210},col:'#1e7a3c'}];
const IL_LINE=-6942;// the WELCOME TO ILLINOIS sign on I-90
function stateAt(x,z){{const CT=require("src/engines/mw/country.js");if(!Object.values(CT.HALVES).some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1))return CT.stateOf(x,z);}if(x<IL_LINE&&z<-8030)return 'IL';if(x>3460&&z<700&&z>-900)return 'OH';/* the East End: the river bends south past the Little Miami */if(z>352&&x>-2600)return 'KY';/* everything south of the river is Kentucky: Covington, Newport and out to CVG in Hebron (it said OHIO there) */if(z>-2000&&x>-1100)return 'OH';/* the Ohio-Indiana line runs north-south west of Cincinnati (indy.js OH_IN) */if(x>-490&&z>-2700&&z<-300)return 'OH';return 'IN';}// (the second OH box: I-71 + Kings Island)
// [name, x, z, size] size 1 = city, 2 = neighbourhood, 3 = road
const AREAS=[
 ['CINCINNATI',-20,-130,1],['Over-the-Rhine',30,-600,2],['West End',-330,-480,2],['Findlay Market',-108,-714,3],['Union Terminal',-420,-546,3],['Washington Park',-108,-546,3],['Downtown',0,40,2],['The Banks',60,300,2],['Ohio River',-180,480,3],
 ['COVINGTON',0,700,2],['NEWPORT',380,690,2],['BELLEVUE',600,690,2],['DAYTON',860,730,2],['Riverpointe',1090,812,2],
 ['I-71',300,-1100,3],['KINGS ISLAND',-90,-2230,1],['Mason',160,-1730,3],['International Street',0,-1890,3],['Coney Mall',-200,-1960,3],['Action Zone',-330,-2420,3],['Area 72',-60,-2420,3],['Rivertown',200,-2120,3],
 ['I-74',-1485,-1618,3],['Batesville',-1826,-1652,3],['Greensburg',-2290,-1715,3],['Shelbyville',-2838,-1791,3],
 ['INDIANAPOLIS',-4142,-2230,1],['Mile Square',-4142,-1980,2],['White River',-3742,-3230,2],['Keystone at the Crossing',-3692,-3980,2],['Solana',-3872,-2700,2],
 ['I-65',-5042,-2420,3],['Whitestown',-5842,-2680,2],['Lebanon',-6142,-2930,3],['Lafayette · Purdue',-6142,-3730,3],['Remington',-6142,-4630,3],
 ['Rensselaer',-6142,-5430,3],['Fair Oaks',-6142,-6230,3],['Merrillville',-6142,-7430,3],
 ['GARY',-6362,-8170,1],['Gary Works',-6202,-8490,2],['I-90',-6742,-8390,3],['Chicago Skyway',-7757,-8390,3],['Dan Ryan',-8442,-9130,3],
 ['CHICAGO',-7942,-10280,1],['The Loop',-7922,-10310,2],['South Loop',-7942,-9760,2],['West Loop',-8342,-10230,2],['River North',-7942,-10760,2],
 ['Magnificent Mile',-7682,-10810,2],['Gold Coast',-7692,-11090,2],['Lincoln Park',-7792,-11280,2],['Wrigleyville',-7922,-11510,2],
 ['Navy Pier',-7342,-10810,2],['Museum Campus',-7542,-9670,2],['Grant Park',-7622,-10180,2],['Lake Michigan',-7142,-10130,1],
 ['Chinatown',-8242,-9480,2],['Bridgeport',-8362,-9130,2]];
// services. kind: hospital | police | guns | spray | safe. at = the sidewalk spot (door goes on the nearest building face)
const POIS=[
 // Ohio + Kentucky
 {id:'cin-hosp',kind:'hospital',name:'UC Medical Center',at:[-180,-328]},
 {id:'cin-pd',kind:'police',name:'Cincinnati Police · District 1',at:[-252,-244]},
 {id:'cin-guns',kind:'guns',name:'Point Blank Range & Gun Shop',at:[170,-8],room:'shop-pawn'},
 {id:'cin-spray',kind:'spray',name:'Queen City Collision',at:[252,176]},
 {id:'cin-safe',kind:'safe',name:'Your place',at:[66,-302]},
 {id:'ky-hosp',kind:'hospital',name:'St. Elizabeth Covington',at:[30,628]},
 {id:'ky-pd',kind:'police',name:'Newport Police',at:[392,628]},
 // Indiana
 {id:'ind-hosp',kind:'hospital',name:'IU Health Methodist',at:[-4322,-2494]},
 {id:'ind-pd',kind:'police',name:'IMPD Downtown',at:[-3890,-2074]},
 {id:'ind-guns',kind:'guns',name:'Indy Arms Company',at:[-3962,-1906],room:'shop-pawn'},
 {id:'ind-spray',kind:'spray',name:'Pit Stop Paint & Body',at:[-4394,-1990]},
 {id:'ind-safe',kind:'safe',name:'Home',at:null},// placed by the game (the house's front door)
 {id:'gary-hosp',kind:'hospital',name:'Methodist Hospitals Northlake',at:[-6330,-8150]},
 {id:'gary-pd',kind:'police',name:'Gary Police',at:[-6314,-8310]},
 {id:'gary-guns',kind:'guns',name:'Cash & Guns',at:[-6442,-7958],room:'shop-pawn'},
 {id:'gary-spray',kind:'spray',name:"Gary's Paint",at:[-6394,-8030]},
 // Illinois
 {id:'chi-hosp',kind:'hospital',name:'Northwestern Memorial Hospital',at:[-8342,-9938]},
 {id:'chi-pd',kind:'police',name:'CPD 1st District',at:[-7814,-9780]},
 {id:'chi-guns',kind:'guns',name:"Chuck's Gun Shop & Range",at:[-7932,-10698],room:'shop-pawn'},
 {id:'chi-spray',kind:'spray',name:"Bueller's Body Shop",at:[-8422,-10326]},
 // ---- the famous places to eat, sleep and live (Dec 24, owner: "restaurants. hotels. apartments... realistic"): real
 // restaurants and hotels on (the scaled version of) their real blocks; room = the room behind the door, menu = ITEMS key;
 // apartments: price to buy, then a safehouse. (Street numbers only to place them on the right block; none are shown.)
 // Cincinnati
 {id:'cin-japps',kind:'bar',name:"Japp's",at:[150,-468],room:'shop-bar',menu:'bar'},// OTR, Main St
 {id:'cin-tafts',kind:'bar',name:"Taft's Ale House",at:[-66,-560],room:'shop-bar',menu:'bar'},// OTR, Race St
 {id:'cin-moerlein',kind:'bar',name:'Moerlein Lager House',at:[60,326],room:'beerhall',menu:'bier'},// the riverfront by the ballpark
 {id:'ky-hofbrau',kind:'bar',name:'Hofbräuhaus Newport',at:[378,644],room:'beerhall',menu:'bier'},// Newport on the Levee
 {id:'ind-noodle',kind:'bar',name:'Slippery Noodle Inn',at:[-4136,-1950],room:'jazzclub',menu:'blues'},// S Meridian St: Indiana's oldest bar
 {id:'ind-sunking',kind:'bar',name:'Sun King Brewing',at:[-3860,-2130],room:'shop-bar',menu:'bar'},// College Ave
 {id:'ind-bazbeaux',kind:'food',name:'Bazbeaux Pizza',at:[-3932,-2230],room:'rest-pizza',menu:'pizza'},// Mass Ave
 {id:'chi-berghoff',kind:'bar',name:'The Berghoff',at:[-7858,-10180],room:'beerhall',menu:'bier'},// W Adams St
 {id:'chi-greenmill',kind:'bar',name:'Green Mill Cocktail Lounge',at:[-7842,-11520],room:'jazzclub',menu:'blues'},// Uptown jazz
 {id:'chi-giordanos',kind:'food',name:"Giordano's",at:[-7712,-10830],room:'rest-pizza',menu:'pizza'},// Rush St
 // the convention centers (a different show every visit)
 {id:'cin-conv',kind:'conv',name:'Duke Energy Convention Center',lm:'convention',side:'s',room:'convention',menu:'conv'},
 {id:'ind-conv',kind:'conv',name:'Indiana Convention Center',lm:'iccindy',side:'s',room:'convention',menu:'conv'},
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
 {id:'ind-stelmo',kind:'food',name:'St. Elmo Steak House',at:[-4206,-2040],room:'rest-steak',menu:'steak'},// S Illinois St
 {id:'ind-shapiro',kind:'food',name:"Shapiro's Deli",at:[-4134,-1870],room:'deli',menu:'deli'},
 {id:'ind-hotel',kind:'hotel',name:'The Alexander Hotel',at:[-3990,-1870],room:'hotel-lobby',price:130},// S Delaware St
 {id:'ind-apt',kind:'apt',name:'Mass Ave Flats',at:[-4021,-2287],room:'apt-loft',price:5000},
 // Chicago
 {id:'chi-portillos',kind:'food',name:"Portillo's",at:[-7958,-10842],room:'deli',menu:'beef'},// Clark & Ontario
 {id:'chi-malnatis',kind:'food',name:"Lou Malnati's",at:[-8102,-10730],room:'rest-pizza',menu:'pizza'},// N Wells St
 {id:'chi-uno',kind:'food',name:'Pizzeria Uno',at:[-7742,-10810],room:'rest-pizza',menu:'pizza'},// Wabash & Ohio
 {id:'chi-billygoat',kind:'food',name:'Billy Goat Tavern',at:[-7686,-10720],room:'deli',menu:'goat'},// lower Michigan Ave
 {id:'chi-palmer',kind:'hotel',name:'Palmer House',at:[-7786,-10242],room:'hotel-lobby',price:180},// E Monroe St
 {id:'chi-drake',kind:'hotel',name:'The Drake',at:[-7670,-11012],room:'hotel-lobby',price:220},// Michigan & Oak
 {id:'chi-apt',kind:'apt',name:'River North Condo',at:[-8030,-10710],room:'apt-loft',price:9000},
 {id:'gary-apt',kind:'apt',name:'Broadway Walk-Up',at:[-6302,-8050],room:'apt-loft',price:1500},
 // Kings Island's International Street (both real: Graeter's and LaRosa's have shops in the park)
 {id:'ki-graeters',kind:'food',name:"Graeter's · Kings Island",at:[24,-1896],room:'rest-sweets',menu:'sweets'},
 {id:'ki-larosas',kind:'food',name:"LaRosa's Pizzeria",at:[-24,-1896],room:'rest-pizza',menu:'pizza'},
 // Over-the-Rhine + the West End (mw/otr.js); lm + side = the landmark's own door; door = [x, z, nx, nz] where there's no
 // building box to hang it on (Union Terminal's dome)
 {id:'otr-rhinegeist',kind:'food',name:'Rhinegeist Brewery',lm:'rhinegeist',side:'e',along:28,room:'taproom',menu:'brew'},// Elm St, the old bottling plant
 {id:'otr-holtmans',kind:'food',name:"Holtman's Donuts",at:[-9,-560],room:'rest-sweets',menu:'donut'},// Vine St in OTR
 {id:'otr-musichall',kind:'show',name:'Music Hall',lm:'musichall',side:'e',room:'concert',menu:'concert'},
 {id:'ut',kind:'station',name:'Union Terminal',door:[-403.4,-546,1,0],room:'station',menu:'ut'},
 // round 8 (Dec 26): the airport terminals (tickets to the other airports), Greyhound stations, a grocery store and a
 // dispensary in each city where it's legal (Ohio, Illinois)
 {id:'cvg-term',kind:'air',name:'CVG Airport · Terminal',door:[-780,1109.6,0,-1],room:'terminal',menu:'checkin',ap:'cvg'},
 {id:'ind-term',kind:'air',name:'IND Airport · Terminal',door:[-5095.3,-1476.8,.707,-.707],room:'terminal',menu:'checkin',ap:'ind'},
 {id:'gyy-term',kind:'air',name:'Gary/Chicago Airport · Terminal',door:[-7400.4,-8448,-1,0],room:'terminal',menu:'checkin',ap:'gyy'},
 {id:'cin-bus',kind:'bus',name:'Greyhound · Cincinnati',at:[300,-300],room:'busdepot',menu:'bus',city:'cin'},
 {id:'ind-bus',kind:'bus',name:'Greyhound · Indianapolis',lm:'union',side:'s',room:'busdepot',menu:'bus',city:'ind'},
 {id:'chi-bus',kind:'bus',name:'Greyhound · Chicago',lm:'unionchi',side:'s',room:'busdepot',menu:'bus',city:'chi'},
 {id:'gary-bus',kind:'bus',name:'Greyhound · Gary Metro Center',at:[-6342,-8040],room:'busdepot',menu:'bus',city:'gary'},
 {id:'cin-kroger',kind:'grocery',name:'Kroger · Court St',at:[20,-372],room:'grocery',menu:'grocer'},
 {id:'ky-kroger',kind:'grocery',name:'Kroger · Newport',at:[420,690],room:'grocery',menu:'grocer'},
 {id:'ind-kroger',kind:'grocery',name:'Kroger · Downtown Indy',at:[-4062,-2250],room:'grocery',menu:'grocer'},
 {id:'chi-jewel',kind:'grocery',name:'Jewel-Osco · State St',at:[-7790,-10433],room:'grocery',menu:'grocer'},
 {id:'cin-weed',kind:'dispensary',name:'Zen Leaf · Cincinnati',at:[-238,-604],room:'dispensary',menu:'weed'},
 {id:'chi-weed',kind:'dispensary',name:'Sunnyside · River North',at:[-7958,-10832],room:'dispensary',menu:'weed'},
 {id:'ind-union',kind:'station',name:'Union Station · Indianapolis',lm:'union',side:'n',room:'station',menu:'indyu'},
 {id:'chi-union',kind:'station',name:'Union Station · Chicago',lm:'unionchi',side:'e',out:2.4,room:'station',menu:'chiu'},
 // round 4 (Dec 24, owner: banks, pawn shops, casinos, night clubs, strip clubs, gyms, clothes, houses; "base off of real
 // places"): real banks, casinos, clubs, gyms and stores near where they really are; the cabarets are made-up names
 {id:'cin-53',kind:'bank',name:'Fifth Third Bank',at:[100,-44],room:'bank-hall',menu:'bank'},// Fifth Third Center, by Fountain Square
 {id:'cin-pnc',kind:'bank',name:'PNC Bank · PNC Tower',at:[-36,92],room:'bank-hall',menu:'bank'},// 4th & Vine
 {id:'ind-chase',kind:'bank',name:'Chase Bank · Chase Tower',at:[-4082,-2230],room:'bank-hall',menu:'bank'},// Ohio & Pennsylvania, off the Circle
 {id:'chi-chase',kind:'bank',name:'Chase Bank · Chase Tower',at:[-7882,-10300],room:'bank-hall',menu:'bank'},// Dearborn & Madison
 {id:'gary-bank',kind:'bank',name:'PNC Bank · Gary',at:[-6372,-8150],room:'bank-hall',menu:'bank'},
 {id:'cin-pawn',kind:'pawn',name:'Cash America Pawn',at:[210,-630],room:'pawn-shop',menu:'pawn'},
 {id:'ind-pawn',kind:'pawn',name:'Cash America Pawn',at:[-4091,-1920],room:'pawn-shop',menu:'pawn'},
 {id:'chi-pawn',kind:'pawn',name:'EZPAWN',at:[-7972,-9910],room:'pawn-shop',menu:'pawn'},
 {id:'cin-hardrock',kind:'casino',name:'Hard Rock Casino Cincinnati',at:[262,-416],room:'casino',menu:'casino'},// Broadway, north of downtown
 {id:'chi-ballys',kind:'casino',name:"Bally's Chicago",at:[-7737,-10815],room:'casino',menu:'casino'},// the Medinah Temple, River North
 {id:'gary-hardrock',kind:'casino',name:'Hard Rock Casino Northern Indiana',at:[-6457,-8242],room:'casino',menu:'casino'},
 {id:'ky-southgate',kind:'club',name:'Southgate House Revival',at:[385,690],room:'nightclub',menu:'club',cover:20},// Newport, KY
 {id:'ky-madison',kind:'club',name:'Madison Theater',at:[10,700],room:'nightclub',menu:'club',cover:20},// Covington, KY
 {id:'chi-spybar',kind:'club',name:'Spybar',at:[-8102,-10874],room:'nightclub',menu:'club',cover:25},// River North
 {id:'ky-velvet',kind:'cabaret',name:'The Velvet Room',at:[392,760],room:'cabaret',menu:'cabaret',cover:10},// made up (Newport's old nightlife)
 {id:'gary-steel',kind:'cabaret',name:'Steel Curtain Cabaret',at:[-6262,-7990],room:'cabaret',menu:'cabaret',cover:10},// made up
 {id:'cin-ymca',kind:'gym',name:'Central Parkway YMCA',at:[-150,-430],room:'gym',menu:'gym'},// Central Pkwy & Elm
 {id:'chi-ebc',kind:'gym',name:'East Bank Club',at:[-8102,-10739],room:'gym',menu:'gym'},// on the river's North Branch
 {id:'ind-gym',kind:'gym',name:'Planet Fitness · Downtown',at:[-4242,-2010],room:'gym',menu:'gym'},
 {id:'cin-article',kind:'clothes',name:'Article · OTR',at:[6,-560],room:'shop-clothes',menu:'clothes',stock:[6,9,8,11]},// Vine St menswear
 {id:'ind-ccm',kind:'clothes',name:'Circle Centre Mall',at:[-4182,-2090],room:'shop-clothes',menu:'clothes',stock:[7,8,10,11]},
 {id:'chi-macys',kind:'clothes',name:"Macy's · State Street",at:[-7812,-10410],room:'shop-clothes',menu:'clothes',stock:[6,7,8,9,10,11]},
 {id:'chi-nord',kind:'clothes',name:'Nordstrom · Michigan Ave',at:[-7728,-10737],room:'shop-clothes',menu:'clothes',stock:[6,9,10,11]},
 {id:'cin-row',kind:'apt',name:'Pendleton Rowhouse',at:[262,-560],room:'house-row',price:12000},
 {id:'ee-lady',kind:'apt',name:'Columbia-Tusculum Painted Lady',at:[1600,240],room:'house-grand',price:18000},
 {id:'ky-cottage',kind:'apt',name:'Bellevue Riverside Cottage',at:[620,660],room:'house-row',price:9000},
 {id:'ind-lockerbie',kind:'apt',name:'Lockerbie Square Cottage',at:[-3882,-2250],room:'house-row',price:14000},
 {id:'chi-goldcoast',kind:'apt',name:'Gold Coast Brownstone',at:[-7794,-11027],room:'house-grand',price:30000}];
// the open-air stands you buy from without going in: Findlay Market's stalls, street carts in each city, Kings Island's
// stands [id, name, x, z, menu, cart?]
const BH=require("src/engines/mw/brewHaHa.js");
const VENDORS=[...BH.TENTS.map(([id,name,x,z])=>[id,name,x,z+4.2,'bhbeer']),...BH.TRUCKS.map(([x,z,label],i)=>['bh-truck'+i,label[0]+label.slice(1).toLowerCase()+' truck',x-.5,z-2.6,'bhfood']),['fm-goetta','Eckerlin Meats',-123,-733,'goetta'],['fm-gelato','Dojo Gelato',-108,-733,'gelato'],['fm-waffle','Taste of Belgium',-93,-733,'waffle'],
 ['fm-produce','Fresh produce',-123,-695,'produce'],['fm-pretzel','Mustard pretzels',-108,-695,'pretzel'],['fm-flowers','Flowers',-93,-695,'flowers'],
 ['cin-cart','Hot dogs',10,-20,'hotdog',1],['cin-cart2','Hot dogs',150,248,'hotdog',1],['ind-cart','Hot dogs',-4130,-2142,'hotdog',1],['chi-cart','Maxwell Street Polish',-7830.3,-10340,'polish',1],['chi-cart2','Chicago dogs',-7669,-10410,'chidog',1],
 ['ki-stand','Funnel cakes',-20,-2000,'funnel',1],['ki-stand2','Ice cream',40,-2050,'kiice',1]];
// what's on the menu: [key, label, price, health, extra]
const MENUS={
 // Brew Ha Ha (Sawyer Point, mw/brewHaHa.js): every pour stamps the beer passport
 bhbeer:[['bh-ipa','HAZY IPA',7,8,'drunk'],['bh-lager','LAGER',6,8,'drunk'],['bh-sour','FRUIT SOUR',7,8,'drunk'],['bh-root','ROOT BEER (NO BOOZE)',3,10]],
 bhfood:[['bh-goetta','GOETTA SLIDERS',8,35],['bh-taco','STREET TACOS',9,38],['bh-slice','PIZZA SLICE',5,25],['bh-coney','CHEESE CONEYS',7,30]],
 chili:[['3way','3-WAY',8,40],['coney','CHEESE CONEY',4,22],['5way','5-WAY',10,55]],
 sweets:[['cone','BLACK RASPBERRY CHIP',5,20],['sundae','SUNDAE',7,28],['shake','MILKSHAKE',6,24]],
 bar:[['beer','DRAFT BEER',6,10,'drunk'],['shot','A SHOT',8,6,'drunk'],['wings','WINGS',11,40],['pool','RACK THE POOL TABLE',2,0]],
 bier:[['mass','A LITER OF BIER',12,12,'drunk'],['pretzel','GIANT PRETZEL',10,35],['brat','BRATWURST',9,35]],
 blues:[['beer','BEER',6,10,'drunk'],['bourbon','BOURBON',11,8,'drunk'],['show','TONIGHT\'S BAND · COVER',10,0,'live']],
 conv:[['badge','DAY BADGE',25,0],['merch','CONVENTION SWAG',15,0],['snack','A $9 HOT DOG',9,25]],
 bank:[['bank','BANKING',0,0,'life'],['atm','ATM',0,0,'life']],atmm:[['atm','ATM · WITHDRAW',0,0,'life']],
 pawn:[['sell','SELL YOUR LOOT',0,0,'life'],['atm','ATM',0,0,'life']],
 casino:[['slots','SLOTS',0,0,'life'],['bj','BLACKJACK',0,0,'life'],['roul','ROULETTE',0,0,'life'],['atm','ATM',0,0,'life']],
 slots:[['slots','PLAY THE SLOTS',0,0,'life']],bj:[['bj','PLAY BLACKJACK',0,0,'life']],roul:[['roul','PLAY ROULETTE',0,0,'life']],
 club:[['beer','BEER',7,10,'drunk'],['shot','A SHOT',9,6,'drunk'],['bottle','BOTTLE SERVICE',250,0,'life'],['dance','HIT THE DANCE FLOOR',0,0,'life']],dancefl:[['dance','DANCE',0,0,'life']],
 cabaret:[['beer','BEER',8,10,'drunk'],['shot','A SHOT',10,6,'drunk'],['wings','WINGS',12,40]],stage:[['tip5','TIP $5',5,0,'life'],['tip20','TIP $20',20,0,'life'],['vip','PRIVATE DANCE',60,0,'life']],
 gym:[['pass','DAY PASS',15,0,'life'],['member','MEMBERSHIP',120,0,'life'],['shake','PROTEIN SHAKE',7,15]],bench:[['lift','BENCH PRESS',0,0,'life']],tread:[['run','TREADMILL',0,0,'life']],bagst:[['bag','HEAVY BAG',0,0,'life']],
 clothes:[['shop','BROWSE THE RACKS',0,0,'life'],['hair','HAIRCUT · NEW COLOUR',40,0,'life']],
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
 // round 8: airports (per airport: checkin-<ap>, gate-<ap>; the room's stations say 'checkin'/'gatedesk' and the game picks
 // the airport's), package drop-off, the food court, Greyhound (bus-<city>), the grocery, the deli, the dispensary
 'checkin-cvg':[['fly-ind','FLY · IND INDIANAPOLIS',129,0,'fly'],['fly-gyy','FLY · GYY GARY/CHICAGO',159,0,'fly'],['bag','CHECK A BAG',35,0]],
 'checkin-ind':[['fly-cvg','FLY · CVG CINCINNATI',129,0,'fly'],['fly-gyy','FLY · GYY GARY/CHICAGO',109,0,'fly'],['bag','CHECK A BAG',35,0]],
 'checkin-gyy':[['fly-cvg','FLY · CVG CINCINNATI',159,0,'fly'],['fly-ind','FLY · IND INDIANAPOLIS',109,0,'fly'],['bag','CHECK A BAG',35,0]],
 'gate-cvg':[['fly-ind','LAST SEAT · IND',169,0,'fly'],['fly-gyy','LAST SEAT · GYY',199,0,'fly']],'gate-ind':[['fly-cvg','LAST SEAT · CVG',169,0,'fly'],['fly-gyy','LAST SEAT · GYY',149,0,'fly']],
 'gate-gyy':[['fly-cvg','LAST SEAT · CVG',199,0,'fly'],['fly-ind','LAST SEAT · IND',149,0,'fly']],
 ship:[['shiploot','SHIP YOUR LOOT TO A BUYER (80%)',0,0,'ship'],['gift','MAIL A GIFT HOME',15,0]],
 airfood:[['3way','SKYLINE 3-WAY',12,40],['coney','CHEESE CONEY',6,22],['slice','LAROSA\'S SLICE',7,25],['cone','GRAETER\'S CONE',7,20],['coffee','COFFEE',4,6]],
 'bus-cin':[['bus-ind','BUS · INDIANAPOLIS (2.5 H)',29,0,'bus'],['bus-chi','BUS · CHICAGO (6 H)',49,0,'bus'],['bus-gary','BUS · GARY (5.5 H)',45,0,'bus']],
 'bus-ind':[['bus-cin','BUS · CINCINNATI (2.5 H)',29,0,'bus'],['bus-chi','BUS · CHICAGO (3.5 H)',35,0,'bus'],['bus-gary','BUS · GARY (3 H)',32,0,'bus']],
 'bus-chi':[['bus-cin','BUS · CINCINNATI (6 H)',49,0,'bus'],['bus-ind','BUS · INDIANAPOLIS (3.5 H)',35,0,'bus'],['bus-gary','BUS · GARY (1 H)',15,0,'bus']],
 'bus-gary':[['bus-chi','BUS · CHICAGO (1 H)',15,0,'bus'],['bus-ind','BUS · INDIANAPOLIS (3 H)',32,0,'bus'],['bus-cin','BUS · CINCINNATI (5.5 H)',45,0,'bus']],
 grocer:[['groceries','A WEEK OF GROCERIES',38,60],['snack','SNACKS',5,15],['water','WATER',2,5],['beer6','A SIX-PACK',11,10,'drunk'],['flowers','FLOWERS',9,0]],
 gprod:[['apples','A BAG OF APPLES',4,10],['bananas','BANANAS',2,8],['salad','SALAD KIT',5,18]],dairy:[['milk','A GALLON OF MILK',4,8],['eggs','A DOZEN EGGS',4,6],['icecream','A PINT OF ICE CREAM',6,14],['pizza','FROZEN PIZZA',7,30]],
 gbeer:[['beer6','A SIX-PACK',11,10,'drunk'],['wine','A BOTTLE OF WINE',14,6,'drunk'],['bourbon','KENTUCKY BOURBON',32,6,'drunk']],
 gdeli:[['sub','DELI SUB',9,40],['chicken','FRIED CHICKEN',8,38],['cake','BAKERY CAKE SLICE',5,22]],
 weed:[['preroll','PRE-ROLL',12,8,'high'],['gummy','GUMMIES',20,10,'high'],['eighth','AN EIGHTH',35,14,'high'],['cbd','CBD SODA',6,6]],
 ut:[['museum','MUSEUM CENTER',15,0,'museum'],['train-ind','TRAIN · INDIANAPOLIS',40,0,'train'],['train-chi','TRAIN · CHICAGO',70,0,'train']],
 indyu:[['train-cin','TRAIN · CINCINNATI',40,0,'train'],['train-chi','TRAIN · CHICAGO',45,0,'train']],
 chiu:[['train-cin','TRAIN · CINCINNATI',70,0,'train'],['train-ind','TRAIN · INDIANAPOLIS',45,0,'train']],
 // the stands (VENDORS)
 goetta:[['goetta','GOETTA SANDWICH',7,35],['brats','BRATWURST',6,28]],gelato:[['gelato','GELATO',5,18],['affogato','AFFOGATO',6,16]],waffle:[['waffle','LIEGE WAFFLE',6,26],['coffee','COFFEE',3,6]],
 produce:[['apple','APPLE',1,8],['peach','PEACHES',3,14]],pretzel:[['pretzel','PRETZEL + MUSTARD',4,18]],flowers:[['flowers','A BUNCH OF FLOWERS',12,0]],
 hotdog:[['dog','HOT DOG',4,20],['soda','SODA',2,6]],polish:[['polish','MAXWELL ST POLISH',6,30],['fries','FRIES',3,12]],chidog:[['chidog','CHICAGO DOG',5,24],['soda','SODA',2,6]],
 funnel:[['funnel','FUNNEL CAKE',9,24],['lemon','LEMONADE',5,8]],kiice:[['cone','SOFT SERVE',5,16],['dippin','DIPPIN DOTS',6,16]]};
// the convention centers book a different show every time you walk in: [name, colour, booths, what people say, swag, raffle prize]
const CONVENTIONS=[
 ['TRI-STATE COMIC EXPO','#e8263a',['ARTIST ALLEY','LONGBOXES $1','COSPLAY REPAIR','AUTOGRAPHS'],['I waited four hours for this autograph.','Is that a costume or did you just wake up like that?','Mint condition. Bagged and boarded.','Panel starts in ten!'],'a signed sketch',250],
 ['MIDWEST HOME & GARDEN SHOW','#2fbf5a',['GUTTER GUARDS','HOT TUBS','SUNROOMS','MULCH 4 LESS'],['These gutter guards will change your life.','Free hot tub quote? Sure, why not.','My wife wants a pergola.','Try the free samples.'],'a free pot holder',150],
 ['OHIO VALLEY BOAT SHOW','#2f6fe8',['PONTOONS','BASS BOATS','JET SKIS','MARINE INSURANCE'],['She\'s a beauty. Financing is available.','Lake Cumberland, here I come.','How many cupholders?','Don\'t tell my wife.'],'a foam koozie',300],
 ['GREAT LAKES MODEL TRAIN SHOW','#8a6a3a',['HO SCALE','O GAUGE','TRACK & SWITCHES','DIORAMAS'],['HO scale is the only scale.','Please don\'t touch the layout.','My basement is all trains now.','Listen to that little whistle.'],'a tiny caboose',120],
 ['REGIONAL DENTAL SUPPLY EXPO','#4ad8ff',['FLOSS','SUCTION TIPS','CROWNS','X-RAY'],['Free floss!','Have you seen the new suction tips?','I\'ve been to nine of these.','Smile! It\'s a dental show.'],'a lifetime of floss',100],
 ['HEARTLAND TATTOO CONVENTION','#b14be8',['WALK-INS','FLASH SHEETS','PIERCING','AFTERCARE'],['Walk-ins welcome.','My mom is gonna hate it.','It means strength. In some language.','Sit still, buddy.'],'a free tattoo voucher',200],
 ['ANIME MIDWEST WEEKEND','#ff6fb8',['MANGA','FIGURES','PLUSHIES','KARAOKE'],['Group photo at the fountain at three!','Who\'s your favorite character?','I sewed this myself.','The karaoke line is insane.'],'a giant plushie',220],
 ['SASQUATCH RESEARCHERS SUMMIT','#5a7a3a',['CASTS & PRINTS','NIGHT VISION','AUDIO EVIDENCE','JERKY'],['My cousin saw one in Hocking Hills.','That footprint is real, man.','They\'re shy. That\'s why there\'s no good photos.','Listen to this howl.'],'a plaster footprint',180],
 ['VINTAGE TOY & COLLECTIBLES SHOW','#f2b51d',['ACTION FIGURES','LUNCHBOXES','CARDS','VIDEO GAMES'],['Still in the box!','My mom threw mine away.','What\'s your best price?','That\'s a reproduction, buddy.'],'an old lunchbox',260],
 ['CORN & SOYBEAN GROWERS ANNUAL','#d8c040',['SEED CORN','COMBINES','CROP INSURANCE','TRACTOR PARTS'],['Rain\'s been good this year.','Have you seen the new combine?','Beans are up two cents.','Free hats at the seed booth.'],'a seed company hat',140],
 ['PINBALL & ARCADE EXPO','#ff4a6a',['FREE PLAY','REPAIRS','HIGH SCORES','TOKENS'],['Free play all weekend!','This tilt is way too sensitive.','I\'m going for the high score.','Multiball!'],'a bucket of tokens',240],
 ['HAM RADIO SWAPFEST','#7a8a9a',['ANTENNAS','TUBES','KITS','LICENSE EXAM'],['CQ, CQ, anybody out there?','73s, friend.','I talked to Japan last night.','This rig is older than you.'],'a QSL card',110],
 ['BARBERSHOP QUARTET REGIONALS','#e8862f',['STRAW HATS','PITCH PIPES','SHEET MUSIC','STRIPED VESTS'],['Ba-ba-ba-ba...','Find your pitch, gentlemen.','We\'re up after the Four Tenors.','Hit that tag!'],'a pitch pipe',130],
 ['INSURANCE ADJUSTERS ANNUAL','#4a5a7a',['STRESS BALLS','CLAIMS SOFTWARE','KEYNOTE','HAPPY HOUR'],['Did you get a free stress ball?','Open bar at five.','Another panel about spreadsheets.','I adjust claims. It\'s a living.'],'a free stress ball',90],
 ['GOETTA LOVERS SUMMIT','#c47a2f',['PINHEAD OATS','CAST IRON','SAMPLES','BREAKFAST'],['Pinhead oats or nothing.','Crispy edges, that\'s the secret.','My grandma\'s recipe.','Cincinnati\'s finest!'],'a pound of goetta',160],
 ['MONSTER TRUCK EXPO','#4cff6a',['PIT PASSES','TIRES','DRIVERS','TOY TRUCKS'],['Get your pit pass!','Those tires are bigger than my car.','SUNDAY! SUNDAY! SUNDAY!','Earplugs, two bucks.'],'a toy monster truck',210],
 ['BRIDAL EXPO','#f2e6f0',['CAKES','DRESSES','DJ & BANDS','HONEYMOONS'],['The cake tasting is that way.','He hasn\'t even proposed yet.','Say yes to the dress!','Gatlinburg for the honeymoon.'],'a cake sample',120],
 ['RETRO GAMING EXPO','#9ad0ff',['CARTRIDGES','CRT TVS','SPEEDRUNS','CONTROLLERS'],['Blow in the cartridge first.','I beat it without a warp.','Look at those scan lines.','Free play on the cabinets!'],'a dusty cartridge',230]];
const POI_STYLE={hospital:{col:'#e8263a',glyph:'+',label:'HOSPITAL'},police:{col:'#2f6fe8',glyph:'★',label:'POLICE'},guns:{col:'#e8862f',glyph:'⌖',label:'GUNS'},
 spray:{col:'#b14be8',glyph:'✎',label:'PAINT SHOP'},safe:{col:'#2fbf5a',glyph:'⌂',label:'SAFEHOUSE'},shop:{col:'#e8d02f',glyph:'$',label:'SHOP'},
 food:{col:'#f2a03a',glyph:'☕',label:'FOOD'},conv:{col:'#4ad8a0',glyph:'▣',label:'CONVENTION'},bar:{col:'#c47a2f',glyph:'♪',label:'BAR'},clothes:{col:'#e86fb8',glyph:'♦',label:'CLOTHES'},
 landmark:{col:'#ffffff',glyph:'◆',label:'LANDMARK'},mission:{col:'#ffd23a',glyph:'!',label:'MISSION'},
 event:{col:'#ffffff',glyph:'?',label:'HAPPENING NOW'},stranger:{col:'#ffd23a',glyph:'?',label:'STRANGER'},atm:{col:'#3a8a5a',glyph:'$',label:'ATM'},grocery:{col:'#7cc04a',glyph:'$',label:'GROCERY'},dispensary:{col:'#3fae5a',glyph:'♣',label:'DISPENSARY'},bus:{col:'#3a7bd5',glyph:'B',label:'BUS STATION'},
 hotel:{col:'#e8d08a',glyph:'H',label:'HOTEL'},apt:{col:'#2fbf5a',glyph:'⌂',label:'APARTMENT'},motel:{col:'#ff4a6a',glyph:'M',label:'MOTEL'},ride:{col:'#4ad8ff',glyph:'☊',label:'RIDE'},show:{col:'#e86f6f',glyph:'♫',label:'CONCERT HALL'},station:{col:'#9ad0ff',glyph:'🚆',label:'TRAIN STATION'},vendor:{col:'#ffcf6a',glyph:'•',label:'FOOD STAND'},marina:{col:'#3aa8ff',glyph:'⚓',label:'MARINA'},ski:{col:'#7ad8ff',glyph:'❄',label:'SKIING'},air:{col:'#e8eef8',glyph:'✈',label:'AIRPORT'},cruise:{col:'#ffd27a',glyph:'⛴',label:'RIVERBOAT CRUISE'},fest:{col:'#ffcf3a',glyph:'☺',label:'FESTIVAL'},bank:{col:'#4ad88a',glyph:'$',label:'BANK'},pawn:{col:'#ffcf6a',glyph:'¤',label:'PAWN'},casino:{col:'#ff4a6a',glyph:'♠',label:'CASINO'},club:{col:'#ff4ad8',glyph:'♪',label:'NIGHTCLUB'},cabaret:{col:'#ff6fb8',glyph:'♥',label:'CABARET'},gym:{col:'#7dff5a',glyph:'▲',label:'GYM'}};

// shop signs: [name, room type] per area. room types: mart (store, robbable), diner (food = health), bar (drinks, pool, fights),
// pawn (guns), clothes (outfits); 'none' = a sign only
const SHOP_LISTS={
 cincy:[['SKYLINE CHILI','diner'],['GOLD STAR CHILI','diner'],["GRAETER'S",'diner'],["LAROSA'S PIZZERIA",'diner'],['UDF','mart'],['KROGER','mart'],['BUSKEN BAKERY','diner'],
  ["TUCKER'S",'diner'],['CAMP WASHINGTON CHILI','diner'],['HOLTMAN\'S DONUTS','diner'],['QUEEN CITY RADIO','bar'],['THE LISTING LOON','bar'],['MOLLY MALONE\'S','bar'],['RHINEGEIST','bar'],
  ['QUEEN CITY PAWN','pawn'],['OTR VINTAGE','clothes'],['ROOKWOOD POTTERY','none'],['FINDLAY MARKET','none'],['COLONEL DE GOURMET','mart'],['GOETTA HOUSE','diner'],['PORKOPOLIS BBQ','diner'],
  ['SEVEN HILLS DELI','diner'],['RHINE PHARMACY','mart'],['QUEEN CITY DRUGS','mart'],['RIVERBOAT LIQUOR','mart'],['ZINZINNATI BRAUHAUS','bar'],['WKRP IN CINCINNATI','none'],['FOUNTAIN SQUARE TATTOO','none'],
  ['MONTGOMERY INN','diner'],['EMPRESS CHILI','diner'],['BLUE ASH CHILI','diner'],['NEON\'S UNPLUGGED','bar']],
 indy:[['ST. ELMO STEAK HOUSE','diner'],['SHAPIRO\'S DELI','diner'],['BAZBEAUX PIZZA','diner'],['YATS','diner'],['THE RATHSKELLER','bar'],['SLIPPERY NOODLE','bar'],['SUN KING','bar'],
  ['FAMILY VIDEO','mart'],['HOOSIER PAWN','pawn'],['INDY 500 SUBS','diner'],['MILE SQUARE MART','mart'],['BRICKYARD BAR','bar'],['MARSH SUPERMARKET','mart'],['HOOK\'S DRUG STORE','mart'],
  ['CIRCLE CITY RECORDS','mart'],['MASS AVE KNIT','clothes'],['INDIANA STATE MUSEUM','none'],['HOOSIER MERCANTILE','clothes'],['THE EAGLE','bar'],['TINKER STREET','diner'],['LOUGH\'S PUB','bar'],['CIRCLE CITY TATTOO','none']],
 highway:[['FAIR OAKS CAFE','diner'],['ADULT SUPERSTORE','none'],['FIREWORKS','mart'],['TRUCK STOP DINER','diner'],['BAIT & TACKLE','mart'],['CORN DOG HUT','diner']],
 gary:[['J5 RECORDS','mart'],['CHECKS CASHED','mart'],['LIQUOR','mart'],['PAWN & GOLD','pawn'],['WIGS & MORE','clothes'],['FISH & CHICKEN','diner'],
  ['STEEL CITY LOUNGE','bar'],['FOR LEASE','none'],['CLOSED','none'],['DOLLAR DEAL','mart'],['BUY GOLD','pawn'],['STEEL CITY BAR','bar']],
 chicago:[['THE ORIGINAL BEEF','diner'],['SOUL FOOD CAFE','diner'],["RAY'S MUSIC EXCHANGE",'mart'],["BOB'S COUNTRY BUNKER",'bar'],['CHEZ QUIS','diner'],
  ["LITTLE NERO'S PIZZA",'diner'],["STAN MIKITA'S DONUTS",'diner'],['CHAMPIONSHIP VINYL','mart'],['THE ALIBI ROOM','bar'],['KASH & GROCERY','mart'],["MOLLY'S",'bar'],
  ["GARY'S SHOES",'clothes'],["CALVIN'S BARBERSHOP",'clothes'],['MAGIC CITY PAWN','pawn'],['DEEP DISH DELI','diner'],['LOOP DRUGS','mart'],['THE BLUES BAR','bar'],
  ['WINDY CITY OUTFITTERS','clothes'],['SUPER FANS SPORTS BAR','bar'],['OLD STYLE TAP','bar']]};
// which list an area's shops use
function shopListAt(x,z){if(z<-7830)return x>IL_LINE?'gary':'chicago';if(x<-4942&&z<-3010)return 'highway';if(x<-2900&&z<-1680)return 'indy';if(z<-400&&!(z>-810&&x>-490&&x<270))return 'highway';return 'cincy';}
const ROOM_TYPES={mart:'shop-mart',diner:'shop-diner',bar:'shop-bar',pawn:'shop-pawn',clothes:'shop-clothes'};
// every shop name once (world.js makes one sign texture per name)
const ALL_SHOPS=[...new Set(Object.values(SHOP_LISTS).flat().map(s=>s[0]))];

// the nearest service of a kind to a point (respawns, the map's 'find nearest')
function nearestPoi(kind,x,z,pois=POIS){let best=null,bd=1e18;for(const p of pois){if(p.kind!==kind||!p.at)continue;const d=(p.at[0]-x)**2+(p.at[1]-z)**2;if(d<bd){bd=d;best=p;}}return best;}

Object.assign(exports,{CONVENTIONS,VENDORS,MENUS,STATES,IL_LINE,stateAt,AREAS,POIS,POI_STYLE,SHOP_LISTS,shopListAt,ROOM_TYPES,ALL_SHOPS,nearestPoi});
