// THE PRICE IS RIGHT PRIZE CATALOG (owner, Nov 26: "way more variety... as many items as possible with real prices... placed in
// the games exactly like the real show"). Real products you can buy in the US, at about their regular list price (MSRP) in
// November 2026, whole dollars like the show's price displays (a $499.99 list price = $500). Trips are priced the way the show prices
// them (a week for two: airfare, hotel, sometimes extras). Cars: base MSRP with destination, the trim the show would use.
// showPrizes.js merges these into the lists the games already read; every row is [id, name, price, emoji, kind].
// WHERE THEY GO ON THE SHOW (and in the games):
//   SMALL  $10-$99     Plinko's small prizes, Cliff Hangers' three small prizes, Punch-a-Bunch, Hole in One's groceries' big brother
//   MID    $100-$999   Clock Game, Race Game, Safe Crackers' smaller prize, Contestants' Row now and then
//   BID    $500-$4,999 Contestants' Row (One Bid): TVs, furniture, appliances, exercise and outdoor gear, instruments, sometimes a trip
//   GRAND  $2,000-$15,000 the prize a pricing game is played for: trips, motorcycles, watercraft, hot tubs, pianos, boats' little brothers
//   CARS   new cars: car pricing games (once in most episodes, rarely twice) and the big finish of many showcases ("A NEW CAR!")
//   TRIPS  showcase and pricing-game trips
//   BIG    showcase finishers that aren't cars: boats, travel trailers, campers, a golf cart, a Corvette-sized surprise now and then
// Prices to refresh when you release: change them here (PRICES_AS_OF in showPrizes.js).
const SMALL=[
 ['oxo-spinner','OXO salad spinner',35,'🥗','kitchen'],['lodge-skillet','Lodge 12-inch cast iron skillet',30,'🍳','kitchen'],['mr-coffee','Mr. Coffee 12-cup programmable coffee maker',35,'☕','kitchen'],
 ['keurig-mini','Keurig K-Mini coffee maker',90,'☕','kitchen'],['hb-toaster','Hamilton Beach 2-slice toaster',30,'🍞','kitchen'],['nutribullet','NutriBullet Pro 900 blender',80,'🥤','kitchen'],
 ['cuisinart-knives','Cuisinart 15-piece knife set',60,'🔪','kitchen'],['pyrex-storage','Pyrex 18-piece storage set',40,'🥡','kitchen'],['stanley-quencher','Stanley Quencher 40 oz tumbler',45,'🥤','kitchen'],
 ['hydro-flask','Hydro Flask 32 oz bottle',45,'🧴','kitchen'],['yeti-rambler','YETI Rambler 20 oz tumbler',35,'🥤','kitchen'],['brita','Brita water filter pitcher',30,'💧','kitchen'],
 ['presto-popper','Presto hot air popcorn popper',30,'🍿','kitchen'],['dash-waffle','Dash mini waffle maker',13,'🧇','kitchen'],['ninja-airfryer','Ninja AF101 4-quart air fryer',99,'🍟','kitchen'],
 ['cuisinart-ice','Cuisinart ice cream maker',70,'🍨','kitchen'],['nespresso-pods','Nespresso capsules, 50 count',45,'☕','kitchen'],['oxo-mandoline','OXO mandoline slicer',50,'🥒','kitchen'],
 ['rival-fondue','Rival electric fondue pot set',40,'🫕','kitchen'],['margaritaville-mug','Margaritaville frozen drink mug set',25,'🍹','kitchen'],['corelle','Corelle 18-piece dinnerware',60,'🍽️','kitchen'],
 ['lego-classic','LEGO Classic large brick box',35,'🧱','toy'],['play-doh','Play-Doh 10-pack',10,'🟣','toy'],['hot-wheels','Hot Wheels 20-car gift pack',25,'🏎️','toy'],
 ['jenga','Jenga',15,'🪵','toy'],['operation','Operation',20,'🩺','toy'],['twister','Twister',20,'🌀','toy'],['clue','Clue',22,'🔍','toy'],['catan','Catan',55,'🐑','toy'],
 ['risk','Risk',30,'🗺️','toy'],['pictionary','Pictionary',22,'✏️','toy'],['mouse-trap','Mouse Trap',25,'🧀','toy'],['candy-land','Candy Land',13,'🍭','toy'],
 ['chutes-ladders','Chutes and Ladders',12,'🪜','toy'],['guess-who','Guess Who?',15,'🤔','toy'],['perfection','Perfection',20,'⏲️','toy'],['easy-bake','Easy-Bake Ultimate Oven',40,'🧁','toy'],
 ['furby','Furby',70,'🦉','toy'],['nerf-football','Nerf football',13,'🏈','toy'],['spalding-ball','Spalding NBA basketball',30,'🏀','toy'],['wilson-football','Wilson NFL football',25,'🏈','toy'],
 ['rawlings-glove','Rawlings baseball glove',40,'🧤','toy'],['boogie-board','Morey boogie board',40,'🏄','toy'],['radio-flyer-mini','Radio Flyer scooter',50,'🛴','toy'],
 ['uno-flip','UNO deluxe set',20,'🃏','toy'],['magic-tracks','Magic Tracks glow race set',30,'🎢','toy'],['crayola-art','Crayola 140-piece art set',25,'🖍️','toy'],
 ['roku-express','Roku Express 4K',40,'📺','tech'],['fire-stick','Amazon Fire TV Stick 4K',50,'📺','tech'],['echo-dot','Amazon Echo Dot, 5th generation',50,'🔊','tech'],['jbl-go','JBL Go 4 speaker',50,'🔊','tech'],
 ['skullcandy','Skullcandy Dime 3 wireless earbuds',30,'🎧','tech'],['tile-mate','Tile Mate tracker, 2-pack',45,'📍','tech'],['polaroid-film','Polaroid i-Type film, 2-pack',35,'🎞️','tech'],
 ['anker-charger','Anker PowerCore 10,000 power bank',40,'🔋','tech'],['logitech-mouse','Logitech M185 wireless mouse',25,'🖱️','tech'],['ring-chime','Ring Chime',35,'🔔','tech'],
 ['swiffer','Swiffer Sweeper starter kit',20,'🧹','home'],['bissell-featherweight','Bissell Featherweight vacuum',40,'🧹','home'],['duracell','Duracell AA batteries, 24 pack',25,'🔋','home'],
 ['shark-steam','Shark Steam Pocket mop',90,'🧽','home'],['febreze','Febreze plug-in set',20,'🌸','home'],['yankee-candle','Yankee Candle large jar',32,'🕯️','home'],['snuggie','Snuggie',20,'🛋️','home'],
 ['pillow-pet','Pillow Pet',30,'🧸','home'],['my-pillow','MyPillow',60,'🛏️','home'],['weighted-blanket','YnM 15-pound weighted blanket',60,'🛏️','home'],['shower-head','Moen rainfall shower head',45,'🚿','home'],
 ['revlon-dryer','Revlon One-Step hair dryer brush',60,'💇','beauty'],['conair-curling','Conair Instant Heat 1-inch curling iron',25,'💇','beauty'],['oral-b','Oral-B Pro 1000 electric toothbrush',50,'🪥','beauty'],
 ['philips-trimmer','Philips Norelco Multigroom 3000 trimmer',60,'🧔','beauty'],['crest-strips','Crest 3D Whitestrips',50,'😁','beauty'],['old-spice-set','Old Spice gift set',20,'🧴','beauty'],
 ['burts-bees','Burt\'s Bees gift set',15,'🐝','beauty'],['chi-flat-iron','CHI Original 1-inch flat iron',90,'💇','beauty'],
 ['coleman-lantern','Coleman LED lantern',35,'🏮','outdoor'],['coleman-cooler','Coleman 48-quart cooler',40,'🧊','outdoor'],['sleeping-bag','Coleman sleeping bag',40,'🛌','outdoor'],
 ['hammock','ENO hammock',70,'🌴','outdoor'],['badminton','Franklin Sports badminton set',40,'🏸','outdoor'],['cornhole-mini','GoSports tailgate cornhole set',70,'🎯','outdoor'],['bocce','Franklin Sports bocce ball set',45,'🟢','outdoor'],
 ['garden-hose','Flexzilla garden hose',55,'🌱','outdoor'],['bird-feeder','Brome Squirrel Buster bird feeder',45,'🐦','outdoor'],['tiki-torches','TIKI Brand bamboo torches, 4 pack',35,'🔥','outdoor'],
 ['kong-toys','KONG dog toy bundle',30,'🐶','pet'],['cat-tree','Frisco 72-inch cat tree',70,'🐱','pet'],['pet-bed','Furhaven orthopedic dog bed',70,'🐕','pet'],['furminator','FURminator brush',35,'🐾','pet'],
 ['tide-case','Tide detergent, 3 jugs',45,'🧺','grocery'],['charmin-case','Charmin toilet paper, 24 mega rolls',35,'🧻','grocery'],['bounty-case','Bounty paper towels, 12 rolls',30,'🧻','grocery'],
 ['pampers','Pampers diapers, giant box',50,'👶','grocery'],['campbells','Campbell\'s soup, case of 12',20,'🥫','grocery'],['kraft-mac','Kraft Mac & Cheese, 12 boxes',15,'🧀','grocery'],
 ['starbucks-coffee','Starbucks coffee, 3 bags',35,'☕','grocery'],['coca-cola','Coca-Cola, 24 cans',13,'🥤','grocery'],['ritz','Ritz crackers, 6 boxes',25,'🧇','grocery'],
 ['hersheys','Hershey\'s bars, 36 count',40,'🍫','grocery'],['jif-case','Jif peanut butter, 6 jars',25,'🥜','grocery'],['folgers-case','Folgers coffee, 3 canisters',40,'☕','grocery'],
 ['cheerios-case','Cheerios, 4 family boxes',25,'🥣','grocery'],['oreo-case','Oreo cookies, 6 packs',30,'🍪','grocery'],['bush-beans','Bush\'s baked beans, 12 cans',20,'🫘','grocery'],
 ['quaker-oats','Quaker oats, 4 canisters',20,'🌾','grocery'],['tabasco','Tabasco sauce, 6 bottles',25,'🌶️','grocery'],['velveeta-case','Velveeta, 4 blocks',35,'🧀','grocery'],
 ['gatorade-case','Gatorade, 24 bottles',30,'🥤','grocery'],['pringles-case','Pringles, 12 cans',30,'🥔','grocery'],['nutella-case','Nutella, 4 jars',25,'🍫','grocery'],
 ['pop-tarts-case','Pop-Tarts, 6 boxes',25,'🍓','grocery'],['ramen-case','Maruchan ramen, 48 pack',20,'🍜','grocery'],['dawn-case','Dawn dish soap, 6 bottles',25,'🧼','grocery']];
const MID=[
 ['ps5-slim','PlayStation 5 Slim digital',500,'🎮','tech'],['xbox-series-s','Xbox Series S, 512 gigabytes',400,'🎮','tech'],['meta-quest-3s','Meta Quest 3S, 128 gigabytes',300,'🥽','tech'],['kindle-paperwhite','Kindle Paperwhite, 16 gigabytes',160,'📖','tech'],
 ['apple-watch-se','Apple Watch SE 40mm',250,'⌚','tech'],['fitbit-charge','Fitbit Charge 6',160,'⌚','tech'],['bose-qc','Bose QuietComfort Ultra headphones',430,'🎧','tech'],['sonos-era','Sonos Era 100 speaker',220,'🔊','tech'],
 ['beats-pill','Beats Pill speaker',150,'🔊','tech'],['ring-doorbell','Ring Battery Doorbell',100,'🔔','tech'],['nest-thermostat','Google Nest thermostat',130,'🌡️','tech'],['dji-mini','DJI Mini 4K drone',300,'🚁','tech'],
 ['instax-wide','Fujifilm Instax Wide 400 instant camera',150,'📸','tech'],['ti-84','TI-84 Plus CE calculator',150,'🧮','tech'],['tv-43','TCL 43-inch S4 4K TV',250,'📺','tech'],['tv-55','Hisense 55-inch U6 4K TV',400,'📺','tech'],
 ['soundbar','Vizio V-Series 2.1 soundbar',150,'🔊','tech'],['galaxy-tab','Samsung Galaxy Tab A9+',220,'📱','tech'],['nintendo-lite','Nintendo Switch Lite',200,'🎮','tech'],['karaoke-machine','Singing Machine karaoke system with two microphones',150,'🎤','tech'],
 ['record-player','Victrola Eastwood Bluetooth record player',100,'💿','tech'],['airpods-4','Apple AirPods 4',130,'🎧','tech'],['garmin-gps','Garmin Forerunner 165 running watch',250,'⌚','tech'],['canon-printer','Canon SELPHY CP1500 photo printer',150,'🖨️','tech'],
 ['kitchenaid-mixer-mini','KitchenAid Artisan Mini mixer',380,'🥣','kitchen'],['breville-toaster','Breville Smart Oven Pro',300,'🔥','kitchen'],['nespresso','Nespresso VertuoPlus coffee maker',200,'☕','kitchen'],
 ['ninja-foodi','Ninja Foodi 6.5-quart pressure cooker',230,'🍲','kitchen'],['le-creuset','Le Creuset 5.5-quart Dutch oven',420,'🍲','kitchen'],['all-clad','All-Clad D3 stainless 10-piece cookware set',700,'🍳','kitchen'],
 ['calphalon','Calphalon Classic 10-piece nonstick cookware set',300,'🍳','kitchen'],['cuisinart-food','Cuisinart 14-cup food processor',230,'🥕','kitchen'],['smeg-kettle','SMEG 50s Style electric kettle',190,'🫖','kitchen'],
 ['traeger-ranger','Traeger Ranger tabletop pellet grill',400,'🍖','kitchen'],['blackstone','Blackstone 36-inch outdoor griddle',400,'🔥','kitchen'],['ooni-pizza','Ooni Koda 12 pizza oven',400,'🍕','kitchen'],
 ['sodastream-art','SodaStream Art',160,'🫧','kitchen'],['keurig-k-elite','Keurig K-Elite',190,'☕','kitchen'],['wusthof','Wüsthof Classic 7-piece knife block set',500,'🔪','kitchen'],['zojirushi','Zojirushi Neuro Fuzzy rice cooker',230,'🍚','kitchen'],
 ['dyson-v8','Dyson V8 cordless stick vacuum',470,'🧹','home'],['shark-robot','Shark AI robot vacuum with self-empty base',300,'🤖','home'],['roomba-combo','iRobot Roomba Combo Essential robot vacuum and mop',280,'🤖','home'],['bissell-crosswave','Bissell CrossWave wet-dry vacuum',260,'🧽','home'],
 ['dyson-fan','Dyson Purifier Cool tower fan',430,'🌀','home'],['levoit-purifier','Levoit Core 300 air purifier',100,'🌬️','home'],['casper-pillows','set of two Casper Original pillows',130,'🛏️','home'],['purple-pillow','Purple Harmony pillow',200,'🛏️','home'],
 ['egyptian-sheets','Parachute Egyptian cotton sateen sheet set',200,'🛏️','home'],['nugget-couch','Nugget kids\' play couch',230,'🛋️','home'],['recliner-power','Mcombo power lift recliner',600,'🛋️','furniture'],['gaming-chair','Secretlab Titan Evo gaming chair',550,'🪑','furniture'],
 ['ikea-desk','FlexiSpot E7 standing desk',500,'🪑','furniture'],['bookcase','Walker Edison solid wood bookcase',350,'📚','furniture'],['bar-stools','Winsome Wood bar stools, set of 3',300,'🪑','furniture'],['area-rug','Safavieh 8 by 10 area rug',450,'🟫','furniture'],
 ['coffee-table','Ashley Furniture Trinell coffee table',380,'🪵','furniture'],['papasan','World Market papasan chair',280,'🪑','furniture'],['futon','DHP Emily futon',300,'🛋️','furniture'],['bean-bag','Lovesac MovieSac bean bag',600,'🛋️','furniture'],
 ['schwinn-cruiser','Schwinn 7-speed beach cruiser',400,'🚲','outdoor'],['radio-flyer-wagon','Radio Flyer Classic Red Wagon',150,'🛻','outdoor'],['coleman-tent','Coleman Skydome 6-person tent',150,'⛺','outdoor'],['yeti-hopper','YETI Hopper M30 soft cooler',325,'🧊','outdoor'],
 ['fire-pit','Solo Stove Bonfire fire pit',300,'🔥','outdoor'],['cornhole','Baggo regulation cornhole boards',200,'🎯','outdoor'],['kayak-single','Pelican Maxim 100X kayak',400,'🛶','outdoor'],['paddle-board','iRocker All-Around 11 inflatable paddle board',500,'🏄','outdoor'],
 ['trampoline','Skywalker 12-foot trampoline',400,'🤸','outdoor'],['basketball-hoop','Lifetime 54-inch portable basketball hoop',450,'🏀','outdoor'],['pickleball','Franklin pickleball set + net',200,'🏓','outdoor'],['golf-bag','TaylorMade FlexTech stand bag',250,'⛳','outdoor'],
 ['callaway-driver','Callaway Elyte driver',600,'⛳','outdoor'],['fishing-combo','Penn Battle rod and reel combo',150,'🎣','outdoor'],['metal-detector','Garrett ACE 300 metal detector',250,'🧲','outdoor'],['telescope-small','Celestron AstroMaster 114EQ telescope',300,'🔭','outdoor'],
 ['patio-heater','Hiland patio heater',250,'🔥','outdoor'],['adirondack','pair of POLYWOOD Adirondack chairs',600,'🪑','outdoor'],['porch-swing','Hampton Bay porch swing',350,'🪑','outdoor'],['weber-kettle','Weber Original Kettle 22-inch grill',230,'🔥','outdoor'],
 ['toro-blower','Toro UltraPlus leaf blower vacuum',150,'🍂','outdoor'],['greenworks-mower','Greenworks 40-volt 21-inch electric mower',350,'🌱','outdoor'],['snow-blower','Greenworks 40-volt 20-inch electric snow blower',400,'❄️','outdoor'],['pressure-washer','Sun Joe SPX3000 pressure washer',200,'💦','outdoor'],
 ['bowflex-dumbbells','Bowflex SelectTech 552 adjustable dumbbells',430,'🏋️','fitness'],['rowing-machine','Concept2 RowErg rowing machine',990,'🚣','fitness'],['exercise-bike','Schwinn 270 recumbent exercise bike',650,'🚴','fitness'],['theragun','Theragun Prime massager',300,'💆','fitness'],
 ['yoga-set','Lululemon yoga set',200,'🧘','fitness'],['nike-shoes','Nike Pegasus 41 running shoes, 2 pair',300,'👟','fitness'],['massage-cushion','HoMedics shiatsu massage cushion',150,'💆','fitness'],
 ['fender-squier','Squier Sonic Stratocaster pack',300,'🎸','music'],['yamaha-keyboard','Yamaha PSR-E383 keyboard',200,'🎹','music'],['ukulele','Kala ukulele',100,'🪕','music'],['roland-drums','Roland TD-02KV electronic drum kit',700,'🥁','music'],
 ['acoustic-guitar','Taylor GS Mini acoustic guitar',500,'🎸','music'],['harmonica-set','Hohner harmonica set',100,'🎶','music'],
 ['coach-bag','Coach Tabby shoulder bag',450,'👜','fashion'],['ray-bans','Ray-Ban Wayfarer sunglasses, his and hers',350,'🕶️','fashion'],['fossil-watches','his and hers Fossil watches',300,'⌚','fashion'],['samsonite','Samsonite Freeform 3-piece luggage set',400,'🧳','fashion'],
 ['north-face','The North Face Denali jackets, his and hers',400,'🧥','fashion'],['ugg-boots','UGG Classic Short boots',180,'🥾','fashion'],['pandora','Pandora Moments charm bracelet',150,'💍','fashion'],['diamond-studs','Kay Jewelers 1/2-carat diamond stud earrings, 14K white gold',900,'💎','fashion'],
 ['lego-falcon','LEGO Star Wars Millennium Falcon set',170,'🧱','toy'],['barbie-dreamhouse','Barbie Dreamhouse',200,'🏠','toy'],['power-wheels','Power Wheels Jeep Wrangler ride-on',400,'🚙','toy'],['air-hockey-mini','Franklin Sports tabletop air hockey',150,'🏒','toy'],
 ['foosball','Hathaway foosball table',300,'⚽','toy'],['dartboard-cab','Viper dartboard cabinet set',150,'🎯','toy'],['poker-set','Da Vinci 500-chip poker set',100,'🃏','toy'],['arcade-tabletop','Arcade1Up Pac-Man tabletop arcade',200,'🕹️','toy'],
 ['sewing-singer','Singer Heavy Duty 4423 sewing machine',250,'🧵','home'],['cricut','Cricut Explore 3 cutting machine',300,'✂️','home'],['dyson-airwrap','Dyson Airwrap multi-styler',600,'💇','beauty'],['massage-gun','Theragun Mini massage gun',200,'💆','beauty']];
const BID=[
 ['tv-65-oled','LG 65-inch C5 OLED TV',2000,'📺','tech'],['tv-75','Samsung 75-inch Q60 QLED 4K TV',1000,'📺','tech'],['tv-85','Sony 85-inch Bravia 3 4K TV',2300,'📺','tech'],['tv-frame','Samsung The Frame 65-inch TV',1600,'🖼️','tech'],
 ['macbook-air','MacBook Air 13-inch with M4',1000,'💻','tech'],['macbook-pro','MacBook Pro 14-inch with M5',1600,'💻','tech'],['iphone-pro','iPhone 17 Pro, 256 gigabytes',1100,'📱','tech'],['galaxy-s','Samsung Galaxy S26 Ultra',1300,'📱','tech'],
 ['ipad-pro','iPad Pro 11-inch with M5',1000,'📱','tech'],['gaming-pc','Alienware Aurora gaming PC',1800,'🖥️','tech'],['home-theater-sys','Sonos Arc Ultra and Sub Mini home theater',1500,'🔊','tech'],['projector','Epson Home Cinema 2350 projector and screen',1300,'🎞️','tech'],
 ['canon-camera','Canon EOS R10 mirrorless camera kit',1300,'📷','tech'],['ps5-pro','PlayStation 5 Pro + four games',1000,'🎮','tech'],['arcade-cabinet','Arcade1Up Street Fighter II arcade cabinet',600,'🕹️','tech'],['vr-pro','Apple Vision Pro',3500,'🥽','tech'],
 ['sofa','West Elm Harmony 82-inch sofa',1800,'🛋️','furniture'],['sectional','Ashley Furniture 3-piece sectional sofa',2000,'🛋️','furniture'],['lazboy-recliners','pair of La-Z-Boy Pinnacle rocker recliners',1600,'🛋️','furniture'],['dining-table','Ashley Furniture 7-piece dining set',1600,'🍽️','furniture'],
 ['bedroom-set','Broyhill 4-piece bedroom set',3500,'🛏️','furniture'],['mattress','Tempur-Pedic ProAdapt queen mattress',3000,'🛏️','furniture'],['bunk-beds','Max & Lily bunk beds',900,'🛏️','furniture'],['china-cabinet','Hooker Furniture china cabinet',1500,'🗄️','furniture'],
 ['entertainment-center','Sauder entertainment center',500,'📺','furniture'],['desk-set','Bush Furniture executive desk and chair',1200,'🪑','furniture'],['patio-dining','Hampton Bay 7-piece patio dining set',1500,'☀️','furniture'],['outdoor-sectional','Hampton Bay 5-piece outdoor sectional',2000,'☀️','furniture'],
 ['grandfather-clock','Howard Miller grandfather clock',2400,'🕰️','furniture'],['leather-sofa','La-Z-Boy leather sofa',2400,'🛋️','furniture'],['massage-chair','Osaki zero-gravity massage chair',3500,'💺','furniture'],['bar-set','Home Styles home bar and stools',1200,'🍸','furniture'],
 ['fridge','Samsung Bespoke French door refrigerator',2500,'🧊','appliance'],['washer-dryer','LG WashTower stacked washer and dryer',2300,'🫧','appliance'],['range','GE 30-inch gas range with air fry',1200,'🔥','appliance'],['dishwasher','Bosch 500 Series dishwasher',1100,'🍽️','appliance'],
 ['microwave-hood','GE Profile over-the-range microwave',500,'📟','appliance'],['wine-fridge','NewAir 46-bottle wine refrigerator + a case of wine',900,'🍷','appliance'],['espresso-machine','Breville Barista Express',700,'☕','appliance'],['freezer','GE 14 cubic foot chest freezer',600,'🧊','appliance'],
 ['ice-maker','GE Profile Opal nugget ice maker',580,'🧊','appliance'],['range-hood','KitchenAid gas range and matching range hood',3500,'🍳','appliance'],
 ['peloton','Peloton Bike',1450,'🚴','fitness'],['treadmill','NordicTrack Commercial 1750 treadmill',2000,'🏃','fitness'],['elliptical','NordicTrack SE7i elliptical',1300,'🏃','fitness'],['home-gym-small','Bowflex Xtreme 2 SE home gym',1500,'🏋️','fitness'],
 ['tonal','Tonal 2 smart home gym',4000,'🏋️','fitness'],['mirror-gym','Echelon Reflect smart fitness mirror',1000,'🪞','fitness'],['ping-pong','JOOLA Inside table tennis table',800,'🏓','fitness'],
 ['pool-table','Brunswick 8-foot slate pool table',3300,'🎱','game'],['air-hockey','Atomic Blade air hockey table',1000,'🏒','game'],['pinball','Stern Home Edition pinball machine',5500,'🕹️','game'],['jukebox','Crosley Rocket CD jukebox',1100,'🎵','game'],
 ['poker-table','Barrington poker table',500,'🃏','game'],['skee-ball','Skee-Ball home arcade',1300,'🎳','game'],['foosball-pro','Tornado Sport foosball table',1600,'⚽','game'],['shuffleboard','American Heritage 12-foot shuffleboard table',2000,'🥌','game'],
 ['weber-genesis','Weber Genesis E-325 gas grill',1100,'🔥','outdoor'],['traeger-pro','Traeger Pro 780 pellet grill',900,'🍖','outdoor'],['big-green-egg','Big Green Egg, large',1400,'🥚','outdoor'],['hot-tub-inflatable','Intex PureSpa Plus inflatable hot tub',600,'♨️','outdoor'],
 ['pizza-oven-pro','Ooni Karu 16 pizza oven',800,'🍕','outdoor'],['gazebo','Sunjoy 12 by 14 hardtop gazebo',1800,'⛺','outdoor'],['swing-set','Backyard Discovery wooden swing set',2000,'🛝','outdoor'],['above-ground-pool','Intex Ultra XTR 18-foot above-ground pool',1500,'🏊','outdoor'],
 ['firepit-table','Solo Stove fire pit and stand',600,'🔥','outdoor'],['riding-mower','Toro 42-inch riding mower',2800,'🚜','outdoor'],['generator','Honda EU2200i generator',1200,'⚡','outdoor'],['kayaks-pair','two Pelican kayaks',900,'🛶','outdoor'],
 ['canoe','Old Town Discovery 158 canoe',1300,'🛶','outdoor'],['paddle-boards','two iRocker paddle boards',1000,'🏄','outdoor'],['camping-set','Coleman camping package',1200,'⛺','outdoor'],['trek-bikes','his and hers Trek FX 2 bikes',1300,'🚲','outdoor'],
 ['e-bike','Rad Power RadCity 5 Plus e-bike',1700,'🚲','outdoor'],['mountain-bike','Specialized Rockhopper Expert mountain bike',1500,'🚵','outdoor'],['golf-clubs','Callaway Paradym golf club set',1500,'⛳','outdoor'],['putting-green','Tour Links backyard putting green',2500,'⛳','outdoor'],
 ['electric-scooter','Segway Ninebot Max G2 electric scooter',800,'🛴','outdoor'],['telescope','Celestron NexStar 6SE telescope',1000,'🔭','outdoor'],['storage-shed','Lifetime 10 by 8 storage shed',2200,'🏚️','outdoor'],
 ['piano-digital','Yamaha Arius YDP-165 digital piano',1200,'🎹','music'],['strat-amp','Fender Player II Stratocaster and amp',1350,'🎸','music'],['drum-kit','Pearl Roadshow drum kit',700,'🥁','music'],['gibson','Gibson Les Paul Standard',2700,'🎸','music'],
 ['dj-set','Audio-Technica DJ turntable set',1100,'🎧','music'],['saxophone','Yamaha YAS-280 alto saxophone',1500,'🎷','music'],['violin','Yamaha V5 violin outfit',800,'🎻','music'],
 ['rolex-like','TAG Heuer Formula 1 watch',1800,'⌚','fashion'],['diamond-ring','Zales 3/4-carat diamond solitaire ring, 14K gold',2500,'💍','fashion'],['fur-coats','his and hers Calvin Klein faux fur coats',900,'🧥','fashion'],['luggage','Tumi Alpha luggage set',2000,'🧳','fashion'],
 ['wardrobe','his and hers Nordstrom wardrobes',3500,'👔','fashion'],['louis-bag','Louis Vuitton Neverfull handbag',2200,'👜','fashion'],
 ['trip-vegas-bid','trip to Las Vegas',3000,'🎰','trip'],['trip-orlando','trip to Orlando',3500,'🏰','trip'],['trip-nyc-bid','trip to New York City',4000,'🗽','trip'],['trip-nashville-bid','trip to Nashville',3200,'🎸','trip'],
 ['trip-new-orleans-bid','trip to New Orleans',3400,'🎺','trip'],['trip-san-diego','trip to San Diego',3100,'🌊','trip']];
const GRAND=[
 ['harley','a Harley-Davidson Nightster motorcycle',14000,'🏍️','motor'],['honda-rebel','a Honda Rebel 500 motorcycle',6700,'🏍️','motor'],['kawasaki-ninja','a Kawasaki Ninja 650 motorcycle',8300,'🏍️','motor'],
 ['vespa-gts','a Vespa GTS 300 scooter',7500,'🛵','motor'],['honda-grom','a Honda Grom',3600,'🏍️','motor'],['can-am-ryker','a Can-Am Ryker 600 three-wheeler',10500,'🏍️','motor'],
 ['sea-doo-gti','a Sea-Doo GTI 130 personal watercraft',11900,'🚤','motor'],['yamaha-waverunner','a Yamaha WaveRunner EX',9600,'🚤','motor'],['atv','a Polaris Sportsman 570 ATV',8800,'🏍️','motor'],
 ['golf-cart','a Club Car Onward golf cart',13500,'⛳','motor'],['side-by-side','a Polaris RZR Trail',14500,'🏎️','motor'],['snowmobile','a Ski-Doo MXZ snowmobile',12000,'❄️','motor'],['go-kart','a Massimo gas go-kart',2000,'🏎️','motor'],
 ['hot-tub','a six-person Jacuzzi J-300 hot tub',9000,'♨️','home'],['steinway','a Pearl River GP150 baby grand piano',9500,'🎹','music'],['yamaha-grand','a Yamaha GB1K baby grand piano',14500,'🎹','music'],
 ['home-gym','a Tonal 2 smart home gym',4300,'🏋️','fitness'],['sauna','a Dundalk Leisurecraft barrel sauna',6000,'🧖','home'],['outdoor-kitchen','a Napoleon outdoor kitchen',9000,'🍳','home'],['kitchen-package','a new KitchenAid kitchen: refrigerator, range, dishwasher and microwave',8500,'🍳','home'],
 ['living-room','a new living room from Pottery Barn',6800,'🛋️','home'],['home-theater','a home theater: a 100-inch Hisense TV and Sonos sound',4500,'🎬','home'],['bedroom-suite','a five-piece Broyhill bedroom suite',5800,'🛏️','home'],
 ['game-room','a Brunswick game room: pool table, pinball and jukebox',12500,'🎱','home'],['pergola','a Yardistry pergola and patio set',7400,'☀️','home'],['playset','a Backyard Discovery deluxe playset',4500,'🛝','home'],
 ['fishing-boat-small','a Lowe 14-foot aluminum fishing boat',6500,'🚤','motor'],['jet-boat-small','a Yamaha WaveRunner VX',11300,'🚤','motor'],['ebikes-pair','two Rad Power RadRunner electric bikes',3800,'🚲','outdoor'],
 ['shed-workshop','a Tuff Shed backyard workshop',6200,'🏚️','home'],['wine-cellar','a Vinotemp wine cellar and 200 bottles of wine',7600,'🍷','home'],['solar','a Jackery Solar Generator 2000 Plus package',4800,'⚡','home'],
 ['trip-hawaii-g','a trip to Hawaii',7900,'🌺','trip'],['trip-cancun-g','a trip to Cancun',5600,'🏖️','trip'],['trip-paris-g','a trip to Paris',12400,'🗼','trip'],['trip-alaska-g','an Alaskan cruise',5400,'🛳️','trip'],
 ['trip-caribbean-g','a Caribbean cruise',6900,'🛳️','trip'],['trip-london-g','a trip to London',8800,'🎡','trip'],['trip-vegas-g','a trip to Las Vegas',3600,'🎰','trip'],['trip-disney-g','a trip to Walt Disney World',9400,'🏰','trip']];
// new cars (2026 model year, base trim + destination, rounded)
// Car prices = the base trim + destination charge, as the show reads them (checked Dec 9, 2026; R77):
// Versa S / Soul LX = last model year still on lots (both dropped after 2025); Venue SE, Trax LS, Elantra SE, Mustang EcoBoost
// fastback/convertible, Wrangler Sport 2-door, Grand Cherokee Laredo, Bronco Sport Big Bend, Bronco 2-door, Silverado WT = 2026 or
// estimated 2027 (not priced yet); Kicks S, Jetta S, Corolla LE, Impreza, Mazda3 2.5 S, Seltos LX, Civic LX, Maverick XL, Camry LE,
// Accord LX, Cooper 2-door, Crosstrek, RAV4 LE, MX-5 Sport, CR-V LX, Tacoma SR, Telluride LX, Atlas SE, F-150 XL, Model 3 Standard
// RWD, Corvette Stingray 1LT = published 2027 / current prices.
const CARS=[
 ['nissan-versa','Nissan Versa S',18330,'🚗','car'],['kia-soul','Kia Soul LX',23310,'🚗','car'],['hyundai-venue','Hyundai Venue SE',22150,'🚙','car'],['chevy-trax','Chevrolet Trax LS',23495,'🚙','car'],
 ['nissan-kicks','Nissan Kicks S',24335,'🚙','car'],['vw-jetta','Volkswagen Jetta S',25320,'🚗','car'],['toyota-corolla','Toyota Corolla LE',24620,'🚗','car'],['hyundai-elantra','Hyundai Elantra SE',23820,'🚗','car'],
 ['subaru-impreza','Subaru Impreza hatchback',25840,'🚗','car'],['mazda3','Mazda3 2.5 S sedan',26065,'🚗','car'],['kia-seltos','Kia Seltos LX',26485,'🚙','car'],['honda-civic','Honda Civic LX sedan',26290,'🚗','car'],
 ['ford-maverick','Ford Maverick XL pickup',29990,'🛻','car'],['toyota-camry','Toyota Camry LE',30995,'🚗','car'],['honda-accord','Honda Accord LX',29990,'🚗','car'],['mini-cooper','MINI Cooper hardtop',30850,'🚗','car'],
 ['subaru-crosstrek','Subaru Crosstrek',28415,'🚙','car'],['toyota-rav4','Toyota RAV4 LE',33895,'🚙','car'],['mazda-miata','Mazda MX-5 Miata Sport convertible',32295,'🏎️','car'],['honda-crv','Honda CR-V LX',33070,'🚙','car'],
 ['ford-bronco-sport','Ford Bronco Sport Big Bend',33490,'🚙','car'],['toyota-tacoma','Toyota Tacoma SR pickup',34470,'🛻','car'],['jeep-wrangler','Jeep Wrangler Sport',34290,'🚙','car'],['ford-mustang','Ford Mustang EcoBoost fastback',34990,'🏎️','car'],
 ['kia-telluride','Kia Telluride LX',40735,'🚙','car'],['vw-atlas','Volkswagen Atlas SE',43135,'🚙','car'],['chevy-silverado','Chevrolet Silverado WT pickup',40995,'🛻','car'],['ford-f150','Ford F-150 XL pickup',42570,'🛻','car'],
 ['ford-bronco','Ford Bronco Big Bend',42795,'🚙','car'],['jeep-grand-cherokee','Jeep Grand Cherokee Laredo',40990,'🚙','car'],['tesla-model-3','Tesla Model 3 Standard',36990,'🚗','car'],['mustang-convertible','Ford Mustang EcoBoost convertible',41790,'🏎️','car'],
 ['chevy-corvette','Chevrolet Corvette Stingray',73495,'🏎️','car']];
// showcase finishers that aren't cars
const BIG=[['pontoon','a Sun Tracker Party Barge 20 pontoon boat',29000,'⛵','boat'],['bass-boat','a Tracker Pro Team 175 bass boat',32000,'🚤','boat'],['ski-boat','a Bayliner VR5 bowrider ski boat',48000,'🚤','boat'],
 ['airstream','an Airstream Basecamp 20 travel trailer',58000,'🚐','camper'],['teardrop','a Vistabule teardrop camper',25000,'🚐','camper'],['travel-trailer','a Jayco Jay Flight travel trailer',32000,'🚐','camper'],
 ['tiny-house','a Tumbleweed tiny house',85000,'🏡','camper'],['motorhome','a Coachmen Freelander motorhome',89000,'🚌','camper'],['harley-trike','a Harley-Davidson Freewheeler trike',33000,'🏍️','motor'],['jet-skis-2','two Sea-Doo GTI watercraft',24000,'🚤','motor']];
// trips (a week for two unless it says)
// trip prices = the named hotel's nights + two airfares + what's included (Dec 9, 2026; R78)
const TRIPS=[
 ['trip-hawaii','a trip to Maui, Hawaii',7900,'🌺','trip'],['trip-paris','a trip to Paris, France',12400,'🗼','trip'],['trip-rome','a trip to Rome, Italy',12200,'🏛️','trip'],['trip-london','a trip to London, England',8800,'🎡','trip'],
 ['trip-ireland','a trip to Ireland',7400,'☘️','trip'],['trip-greece','a trip to the Greek islands',9800,'🏛️','trip'],['trip-tokyo','a trip to Tokyo, Japan',13000,'🏯','trip'],['trip-australia','a trip to Sydney, Australia',13700,'🦘','trip'],
 ['trip-cancun','a trip to Cancun, Mexico',5600,'🏖️','trip'],['trip-cabo','a trip to Cabo San Lucas',5900,'🌵','trip'],['trip-jamaica','a trip to Jamaica',7700,'🏝️','trip'],['trip-bahamas','a trip to the Bahamas',5400,'🐚','trip'],
 ['trip-costa-rica','a trip to Costa Rica',5200,'🦜','trip'],['trip-tahiti','a trip to Tahiti',15600,'🌺','trip'],['trip-fiji','a trip to Fiji',15800,'🏝️','trip'],['trip-bali','a trip to Bali',11200,'🌴','trip'],
 ['trip-alaska','a seven-night Alaskan cruise',5400,'🛳️','trip'],['trip-caribbean','a Caribbean cruise',6900,'🛳️','trip'],['trip-mediterranean','a Mediterranean cruise',9200,'🛳️','trip'],
 ['trip-nyc','a trip to New York City with Broadway tickets',3800,'🗽','trip'],['trip-vegas','a trip to Las Vegas',3600,'🎰','trip'],['trip-disney','a trip to Walt Disney World',9400,'🏰','trip'],
 ['trip-aspen','a ski trip to Aspen, Colorado',15900,'⛷️','trip'],['trip-yellowstone','a trip to Yellowstone',4200,'🦬','trip'],['trip-napa','a trip to Napa Valley wine country',5400,'🍷','trip'],
 ['trip-nashville','a trip to Nashville',3100,'🎸','trip'],['trip-new-orleans','a trip to New Orleans',3000,'🎺','trip'],['trip-key-west','a trip to Key West',4600,'🌴','trip'],
 ['trip-philly','a trip to Philadelphia with a night at Paddy\'s Pub',1500,'🔔','trip'],['trip-iceland','a trip to Iceland',12300,'🧊','trip'],['trip-switzerland','a trip to the Swiss Alps',9400,'🏔️','trip']];
// SHOWCASES like the show's: a theme (the announcer's skit), 3 or 4 prizes, usually a trip in the middle and a car or a boat/camper last.
// Ids refer to any list above. A few are the rare crazy ones (two cars, a car + a boat).
const SHOWCASES=[
 ['beach','Beach Bum','Surf\'s up! This showcase is a day at the beach!',['paddle-boards','trip-cabo','jeep-wrangler']],
 ['paris','April in Paris','Bonjour! We\'re off to the most romantic city on Earth.',['espresso-machine','trip-paris','mini-cooper']],
 ['rockstar','Rock Star','Ladies and gentlemen, are you ready to rock?',['gibson','trip-nashville','harley']],
 ['camping','The Great Outdoors','Get away from it all, and into the great outdoors!',['camping-set','trip-yellowstone','travel-trailer']],
 ['sunny','Always Sunny','Pour yourself a pint, because this showcase is always sunny!',['jukebox','trip-philly','toyota-corolla']],
 ['islands','Island Getaway','Grab your grass skirt, we\'re going to the islands!',['outdoor-sectional','trip-hawaii','sea-doo-gti']],
 ['home','Home Sweet Home','There\'s no place like home, especially one like this!',['sectional','bedroom-set','toyota-camry']],
 ['winter','Winter Wonderland','Baby, it\'s cold outside, but this showcase will warm you up!',['hot-tub-inflatable','trip-aspen','snowmobile']],
 ['japan','Big in Japan','Konnichiwa! This showcase is big in Japan!',['ps5-pro','trip-tokyo','honda-civic']],
 ['lake','Lake Life','Life is better at the lake!',['kayaks-pair','fishing-boat-small','pontoon']],
 ['vegas','Viva Las Vegas','Feeling lucky? Viva Las Vegas!',['poker-table','trip-vegas','ford-mustang']],
 ['fitness','Let\'s Get Physical','New year, new you!',['peloton','home-gym','ford-bronco-sport']],
 ['maestro','The Maestro','Strike up the band! This showcase is music to your ears.',['piano-digital','trip-nyc','yamaha-grand']],
 ['ireland','Luck of the Irish','Top of the morning! Are you feeling lucky?',['golf-clubs','trip-ireland','mazda-miata']],
 ['italy','La Dolce Vita','Mangia! This showcase is a taste of the good life.',['pizza-oven-pro','trip-rome','vespa-gts']],
 ['cruise','Anchors Aweigh','All aboard! Set sail for adventure!',['luggage','trip-caribbean','bass-boat']],
 ['cowboy','Home on the Range','Saddle up, partner!',['big-green-egg','trip-yellowstone','ford-f150']],
 ['gamer','Game On','Player one, are you ready?',['gaming-pc','pinball','kia-soul']],
 ['wedding','Here Comes the Bride','Somebody\'s getting married!',['diamond-ring','trip-tahiti','honda-accord']],
 ['backyard','Backyard Bash','Fire up the grill, it\'s a backyard party!',['weber-genesis','outdoor-kitchen','chevy-silverado']],
 ['roadtrip','Road Trip','Pack the car, we\'re going on a road trip!',['camping-set','trip-key-west','airstream']],
 ['greece','Greek Odyssey','Opa! This showcase is pure mythology!',['patio-dining','trip-greece','subaru-crosstrek']],
 ['kitchen','Kitchen Confidential','Calling all chefs!',['kitchen-package','wine-cellar','trip-napa']],
 ['twins','Seeing Double','You won\'t believe your eyes, because everything in this showcase comes in twos!',['trek-bikes','toyota-rav4','honda-crv']],
 ['speed','Need for Speed','Start your engines!',['go-kart','kawasaki-ninja','chevy-corvette']],
 ['retirement','Golden Years','Kick back and enjoy the good life!',['lazboy-recliners','trip-alaska','golf-cart']],
 ['tropics','Tropical Paradise','Paradise is calling!',['hot-tub','trip-fiji','yamaha-waverunner']],
 ['adventure','Off the Beaten Path','For the adventurer in you!',['e-bike','trip-costa-rica','jeep-grand-cherokee']],
 ['london','Cheerio!','Pip pip! We\'re off to jolly old England!',['grandfather-clock','trip-london','ford-maverick']],
 ['mountains','Mountain High','Head for the hills!',['sauna','trip-switzerland','teardrop']],
 ['tinyhome','Downsizing','Who needs a mansion?',['generator','solar','tiny-house']],
 ['family','Family Fun','Fun for the whole family!',['swing-set','trip-disney','kia-telluride']]];
// GROCERY (cents) for grocery pricing games (Hole in One...): real everyday prices
const GROCERY=[['heinz','Heinz ketchup, 32 oz',4.79,'🍅'],['jif','Jif peanut butter',3.98,'🥜'],['cheerios','Cheerios, family size',5.49,'🥣'],['tide-pods','Tide Pods, 42 count',13.97,'🧺'],
 ['spam-can','Spam, 12 oz',3.48,'🥫'],['oreo','Oreo cookies',4.98,'🍪'],['bounty','Bounty, 6 rolls',15.48,'🧻'],['folgers','Folgers coffee, 30 oz',13.98,'☕'],['mayo','Hellmann\'s mayonnaise',5.27,'🫙'],
 ['ramen','Maruchan ramen, 12 pack',4.28,'🍜'],['gatorade','Gatorade, 8 pack',7.48,'🥤'],['pringles','Pringles',2.68,'🥔'],['nutella','Nutella',5.86,'🍫'],['dawn','Dawn dish soap',4.47,'🧼'],
 ['honey','Sue Bee honey',6.24,'🍯'],['pop-tarts','Pop-Tarts, 8 count',3.97,'🍓'],['velveeta','Velveeta',7.98,'🧀'],['charmin','Charmin, 12 rolls',16.97,'🧻'],['eggs','a dozen eggs',3.12,'🥚'],
 ['milk','a gallon of milk',3.89,'🥛'],['butter','Land O Lakes butter',5.68,'🧈'],['crayola','Crayola crayons, 64',4.99,'🖍️'],['dr-pepper','Dr Pepper, 12 pack',7.98,'🥤'],
 ['tabasco-bottle','Tabasco sauce',3.84,'🌶️'],['campbells-can','Campbell\'s tomato soup',1.48,'🥫'],['kraft-box','Kraft Mac & Cheese',1.38,'🧀'],['skippy','Skippy peanut butter',3.32,'🥜'],
 ['lysol','Lysol wipes',5.98,'🧴'],['windex','Windex',4.97,'🧴'],['crest','Crest toothpaste',3.47,'🪥'],['frosted-flakes','Frosted Flakes',5.18,'🥣'],['doritos','Doritos, party size',6.48,'🌽']];
Object.assign(exports,{SMALL,MID,BID,GRAND,CARS,BIG,TRIPS,SHOWCASES,GROCERY});
