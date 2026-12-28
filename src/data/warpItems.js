// Themed supplies for the warp zones. src/warpThemes.js deals these (plus a few older items from the same
// worlds) on warp item spaces; elsewhere they are rare finds (low findWeight). Effects reuse the v43 item kinds.
const {packItems}=require("src/data/itemPackV43.js");
const rare=it=>({...it,findWeight:.35});
const challenge=(id,name,source,icon,game,desc)=>({id:'wz-'+id,name,source,icon,kind:'game',value:game,desc,findWeight:.35});
const WARP_ITEMS=[
 challenge('stage-map','Castle Stage Map','Castlevania','🗺️','cv-vampire-killer','Unroll the map: start Vampire Killer Dash right now.'),
 challenge('wall-candle','Wall Candle','Castlevania','🕯️','cv-candle-hunt','Whip the candle: start Night of the Candles right now.'),
 ...packItems('Castlevania',[
  ['morning-star','Morning Star Whip','⛓️','bundle',{rewardBonus:4,ward:1}],
  ['throwing-axe','Throwing Axe','🪓','strongTrap',6],
  ['boomerang-cross','Boomerang Cross','✝️','pushOther',3],
  ['stopwatch','Stopwatch','⏱️','badDie'],
  ['pot-roast','Wall Pot Roast','🍖','bundle',{points:4,shields:1}],
  ['rosary','Rosary','📿','clearTraps'],
  ['invisibility-potion','Invisibility Potion','🧪','cloak',3],
  ['money-bag','Money Bag','💰','bounty',4],
  ['magic-crystal','Magic Crystal','🔮','gateDividend',6]
 ],'wz-').map(rare),
 challenge('diamond-collar','Diamond Smuggler’s Collar','Diamonds Are Forever','💎','bond-laser-vault','Start the Laser Vault Heist right now.'),
 challenge('golden-bullet','Scaramanga’s Golden Bullet','The Man with the Golden Gun','🔫','bond-golden-gun','Start the Funhouse Duel right now.'),
 challenge('fort-knox-key','Fort Knox Vault Key','Goldfinger','🧨','bond-goldfinger-bomb','Start Stop the Bomb at 007 right now.'),
 challenge('dodgeball','Red Rubber Dodgeball','South Park','🔴','sp-dodgeball','Start the Dodgeball World Championship right now.'),
 challenge('poofs-bowl','Bowl of Cheesy Poofs','South Park','🧀','sp-cheesy-poofs','Start Cheesy Poofs Catch right now.'),
 challenge('kenny-parka','Kenny’s Parka','South Park','🧡','sp-killed-kenny','Start They Killed Kenny! right now.'),
 ...packItems('South Park',[
  ['chinpokomon','Chinpokomon Card','🃏','bounty',4],
  ['tweek-coffee','Tweek Bros. Coffee','☕','bundle',{boost:3,points:1}],
  ['city-wok','City Wok Takeout','🥡','bundle',{points:3,shields:1}],
  ['big-wheel','Timmy’s Wheelchair Boost','♿','forward',5],
  ['salty-balls','Chef’s Salty Balls','🍫','bundle',{rewardBonus:3,points:1}],
  ['mr-hat','Mr. Hat','🎩','pushOther',3],
  ['triangle-zinthar','Triangle of Zinthar','🔺','gamble',8],
  ['manbearpig-trap','ManBearPig Trap','🪤','strongTrap',5],
  ['respect-badge','Respect My Authoritah Badge','👮','bundle',{ward:2,shields:1}]
 ],'wz-').map(rare),
 ...packItems('Mario Kart',[
  ['triple-mushroom','Triple Mushroom','🍄','bundle',{boost:3,rollFloor:3}],
  ['banana-peel','Banana Peel','🍌','strongTrap',5],
  ['red-shell','Red Shell','🔴','pushOther',3],
  ['lightning-bolt','Lightning Bolt','⚡','badDie'],
  ['bullet-bill','Bullet Bill','🚀','forward',6],
  ['golden-mushroom','Golden Mushroom','🌟','rollDouble']
 ],'wz-').map(rare),
 challenge('item-box','Rainbow Item Box','Mario Kart','❓','rainbow-road-kart','Start a Shamb Kart Grand Prix right now.'),
 ...packItems('Super Mario Bros. 3',[
  ['super-leaf','Super Leaf','🍃','bundle',{boost:2,cloak:1}],
  ['p-wing','P-Wing','🪽','forward',6],
  ['warp-whistle','Warp Whistle','🎶','rollDouble'],
  ['hammer-suit','Hammer Suit','🔨','bundle',{ward:2,shields:1}],
  ['music-box','Music Box','🎵','badDie'],
  ['frog-suit','Frog Suit','🐸','bestDie']
 ],'wz-').map(rare),
 challenge('n-spade-card','N-Spade Card','Super Mario Bros. 3','🂡','smb3-nspade','Start the N-Spade card-matching bonus game right now.'),
 ...packItems('Candy Land',[
  ['gumdrop','Gumdrop Mountain Gumdrop','🍬','bundle',{points:3,boost:1}],
  ['gumdrop-pass','Gumdrop Pass Shortcut','🌈','forward',5],
  ['licorice','Lord Licorice’s Licorice','🖤','strongTrap',4],
  ['molasses','Molasses Swamp Jar','🍯','capDie',2],
  ['lolly-lollipop','Princess Lolly’s Lollipop','🍭','bundle',{shields:2,points:2}],
  ['gingerbread-plum','Gingerbread Plum','🫐','investment',3]
 ],'wz-').map(rare),
 challenge('color-card','Double Color Card','Candy Land','🃏','candy-color-dash','Start Candy Land Color Card Dash right now.'),
 ...packItems('Chutes and Ladders',[
  ['golden-ladder','Golden Ladder','🪜','forward',5],
  ['good-deed-badge','Good Deed Badge','🏅','bundle',{ward:1,shields:1}],
  ['lucky-spinner','Lucky Spinner','🎯','bestDie'],
  ['bent-spinner','Bent Spinner','🌀','capDie',2],
  ['chute-wax','Slippery Chute Wax','🛝','pushOther',4],
  ['kaa-coils','Kaa’s Coils','🐍','gamble',8]
 ],'wz-').map(rare),
 challenge('ladder-rung','Spare Ladder Rung','Chutes and Ladders','🪜','chutes-spinner-showdown','Start a game of Strands & Ladders right now.'),
 ...packItems('Monopoly',[
  ['jail-free','Get Out of Jail Free Card','🔓','bundle',{cleanse:true,ward:2}],
  ['pass-go','Pass GO · Collect $200','💵','bundle',{points:6}],
  ['hotel','Hotel on Boardwalk','🏨','investment',4],
  ['free-parking','Free Parking Jackpot','🅿️','gamble',8],
  ['reading-railroad','Reading Railroad Ticket','🚂','forward',5]
 ],'wz-').map(rare),
 rare({id:'wz-luxury-tax',name:'Luxury Tax Bill','source':'Monopoly',icon:'🧾',kind:'steal',value:4,desc:'Bill your opponent for luxury tax: steal up to 4 points. A shield, cloak, attack ward or Kitten Mittens blocks it.'}),
 challenge('speed-die','Speed Die','Monopoly','🎲','monopoly-speed-die','Start Monopoly Speed Die right now.'),
 ...packItems('Clue',[
  ['magnifying-glass','Detective’s Magnifying Glass','🔍','preview'],
  ['secret-passage','Secret Passage Key','🚪','forward',6],
  ['candlestick','The Candlestick','🕯️','strongTrap',5],
  ['lead-pipe','The Lead Pipe','🔧','badDie'],
  ['rope','The Rope','🪢','pushOther',3],
  ['notepad','Detective Notepad','📓','bounty',4]
 ],'wz-').map(rare),
 challenge('sealed-envelope','Sealed Case File','Clue','✉️','clue-whodunit','Open the case file: start Clue Whodunit right now.'),
 ...packItems('The Legend of Zelda',[
  ['pegasus-boots','Pegasus Boots','👢','forward',5],
  ['boomerang','Boomerang','🪃','badDie'],
  ['ocarina','Ocarina of Time','🎵','rollDouble'],
  ['bomb-bag','Bomb Bag','💣','strongTrap',6],
  ['master-sword','Master Sword','🗡️','bundle',{rewardBonus:4,ward:1}],
  ['blue-candle','Blue Candle','🕯️','preview']
 ],'wz-').map(rare),
 challenge('question-block','? Block','Super Mario Bros.','❓','smb-coin-rush','Punch the ? block: start World 1 Coin Rush right now.'),
 challenge('goal-flagpole','Goal Flagpole','Super Mario Bros.','🏰','smb-castle-dash','Race for the flagpole: start Castle Dash right now.'),
 challenge('wooden-sword','Old Man’s Wooden Sword','The Legend of Zelda','🗡️','hyrule-rupee-rush','It’s dangerous to go alone: start Hyrule Rupee Rush right now.'),
 ...packItems('Sonic the Hedgehog',[
  ['speed-shoes','Speed Shoes','👟','bundle',{boost:3,rollFloor:4}],
  ['blue-shield','Blue Shield Monitor','🛡️','bundle',{shields:2,ward:1}],
  ['invincibility','Invincibility Monitor','⭐','cloak',3],
  ['super-ring','Super Ring Monitor','💍','bundle',{points:5}],
  ['chaos-emerald','Chaos Emerald','💎','gateDividend',6],
  ['yellow-spring','Yellow Spring','🌀','forward',5]
 ],'wz-').map(rare),
 challenge('giant-ring','Giant Ring','Sonic the Hedgehog','💍','sonic3-zone1','Jump into the Giant Ring: start Seanic, Hungover Hill Act 1, right now.'),
 challenge('end-signpost','End-of-Act Signpost','Sonic the Hedgehog','🪧','sonic3-zone1-act2','Spin the signpost: start Seanic, Hungover Hill Act 2, right now.'),
 ...packItems('Workaholics',[
  ['headset','Call Centre Headset','🎧','bounty',4],
  ['bear-coat','The Bear Coat','🐻','bundle',{shields:2,ward:1}],
  ['roof-chair','Roof Lawn Chair','🪑','preview'],
  ['kiddie-pool','Kiddie Pool','🛟','bundle',{points:5}],
  ['friday-tie','Friday Tie','👔','rollDouble'],
  ['air-horn','Air Horn','📯','pushOther',3],
  ['lizard-van','Karl’s Van Keys','🔑','forward',6],
  ['wizard-staff','Can Staff','🪄','strongTrap',5],
  ['fake-sick-note','Fake Sick Note','📝','cloak',3]
 ],'wz-').map(rare),
 challenge('meat-raffle','Meat Raffle Ticket','Workaholics','🎟️','get-weird','Cash in the ticket: start Get Weird right now.'),
 ...packItems('RoboCop',[['stair-lift','Portable Staircase','🪜','strongTrap',6]],'wz-').map(rare),
 ...packItems('Mega Man',[['energy-tank','Energy Tank','🔋','bundle',{points:3,shields:1}]],'wz-').map(rare),
 ...packItems('Westworld',[['pull-plug','The Big Plug','🔌','badDie']],'wz-').map(rare),
 ...packItems('2001: A Space Odyssey',[['bay-door-key','Pod Bay Door Key','🗝️','forward',5]],'wz-').map(rare),
 ...packItems('Tron',[['light-disc','Light Disc','💿','pushOther',4]],'wz-').map(rare),
 ...packItems('Maximum Overdrive',[['goblin-grille','Truck Horn','🚛','bundle',{boost:3,rollFloor:4}]],'wz-').map(rare),
 ...packItems('The Terminator',[['tin-hat','Tin Foil Hat','🎩','cloak',3]],'wz-').map(rare),
 ...packItems('Chopping Mall',[['mall-badge','Mall Security Badge','🪪','gateDividend',6]],'wz-').map(rare),
 ...packItems('The Matrix',[['red-pill','Red Pill','💊','preview']],'wz-').map(rare),
 // the Wrong Side of Space
 ...packItems('Star Wars',[['tractor-beam','Tractor Beam Remote','🧲','pushOther',4],['blue-milk','Blue Milk','🥛','bundle',{points:4,shields:1}]],'wz-').map(rare),
 ...packItems('Star Trek',[['hull-plate','Spare Hull Plate','🛡️','bundle',{shields:2}]],'wz-').map(rare),
 ...packItems('Men in Black',[['galaxy-collar','Cat Collar with a Galaxy on It','🐈','gateDividend',6]],'wz-').map(rare),
 ...packItems('Aliens',[['knuckle-gloves','Knuckle-Knife Gloves','🧤','cloak',3],['pulse-torch','Shoulder Lamp','🔦','preview']],'wz-').map(rare),
 ...packItems('Moon',[['moon-suit','Second-Hand Moon Suit','🧑‍🚀','bundle',{shields:1,ward:1}]],'wz-').map(rare),
 ...packItems('Starship Troopers',[['hold-music','Federal Broadcast','📺','bounty',4]],'wz-').map(rare),
 challenge('drop-order','Drop Order','Starship Troopers','🪂','gate-army','Report to the gate: start Live Forever right now.'),
 // Dead End
 ...packItems('A Nightmare on Elm Street',[['strong-coffee','A Seventh Coffee','☕','rollDouble']],'wz-').map(rare),
 ...packItems('Halloween',[['porch-light','Porch Light','💡','preview'],['spare-fuse','Spare Fuse','🔌','bundle',{ward:1,points:3}]],'wz-').map(rare),
 ...packItems('Friday the 13th',[['camp-whistle','Camp Whistle','🎽','pushOther',4]],'wz-').map(rare),
 ...packItems('Scream',[['good-running-shoes','Shoes You Can Run In','👟','forward',6]],'wz-').map(rare),
 ...packItems('The Ring',[['rewind-fee','Unlabelled Tape','📼','strongTrap',6]],'wz-').map(rare),
 ...packItems('The Texas Chain Saw Massacre',[['car-keys','Keys to Somebody’s Truck','🛻','bundle',{boost:3,rollFloor:4}]],'wz-').map(rare),
 ...packItems('The Exorcist',[['dead-batteries','Flashlight, No Batteries','🔦','badDie']],'wz-').map(rare),
 challenge('typewriter-page','Page from the Typewriter','The Shining','📄','redrum-words','All work and no play: start Redrum right now.'),
 challenge('arm-cannon','Arm Cannon','Mega Man','🦾','mega-shamb','Strap it on: start Mega Mylo right now.')
];
Object.assign(exports,{WARP_ITEMS});
