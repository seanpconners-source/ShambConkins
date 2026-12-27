"use strict";
// City game: every business's own sign and its own look inside (Dec 27, owner: "Now do the real businesses with unique
// signs and interiors"). Our own drawn designs in each place's colours: real names as plain words, no logos copied.
// mw/bizSigns.js paints them (street signs + the sign on the wall inside) and dresses each place's room.
//
// BIZ[key]: key = a places.js POI id, or 'shop:<NAME>' for the street's shop signs (places.js SHOP_LISTS)
//  s     how the sign is built on the front: box (lit box), channel (lit letters on the wall), neon (glass tubes on a
//        black raceway), panel (painted / stone, not lit), marquee (bulbs round a box), script (lit script letters)
//  bg fg ac   background, letters, trim (hex)
//  f     font: sans, cond, serif, script, slab, round, stencil, deco, black (blackletter look), mono
//  n     the name on the sign when the place's full name is too long (else its name)
//  sub   the small line under the name (what it is; our words)
//  sh    shape behind the letters: rect, oval, pill, banner, shield, arch
//  deco  a small drawing beside the name: star, sun, leaf, donut, cone, pint, flame, bolt, cross, badge, crown, fork,
//        bulb, plane, bus, dumbbell, hanger, dollar, chip, note, steer, pretzel, cart, slice, dog, key, ring
//  band  a pattern band: stripes, checks, diamonds, dots
//  blade a second sign hanging off the wall over the sidewalk (true, or its own words)
//  awn   awning colour (else the canopy takes ac)        win   words in the window neon (OPEN, COLD BEER...)
//  in    inside: wall ('paint:#hex' | 'wains:#top:#bottom' | a texture slot), floor (slot), stripe (hex), staff (outfit 0-11)
const BIZ={
 // ---- chili + Cincinnati food
 'cin-skyline':{s:'box',bg:'#1d4f9b',fg:'#f6c21c',ac:'#ffffff',f:'sans',it:1,sub:'CINCINNATI CHILI',sh:'rect',band:'stripes',awn:'#f6c21c',win:'OPEN',in:{wall:'wains:#f4f0e4:#1d4f9b',floor:'shop-tile',stripe:'#f6c21c',staff:1}},
 'cin-goldstar':{s:'box',bg:'#ffffff',fg:'#c8102e',ac:'#f2b51d',f:'slab',sub:'CHILI',deco:'star',awn:'#c8102e',win:'OPEN',in:{wall:'wains:#fbf3dc:#c8102e',floor:'shop-checker',stripe:'#f2b51d',staff:2}},
 'ky-goldstar':{s:'box',bg:'#0b3d91',fg:'#ffffff',ac:'#e8263a',f:'script',sub:'DIXIE CHILI · SINCE 1929',sh:'pill',awn:'#e8263a',win:'CHILI',in:{wall:'wains:#f6f0e0:#0b3d91',floor:'shop-tile',stripe:'#e8263a',staff:3}},
 'cin-graeters':{s:'box',bg:'#3a2216',fg:'#f3e6c8',ac:'#c9a46a',f:'script',sub:'FRENCH POT ICE CREAM',sh:'oval',deco:'cone',awn:'#3a2216',win:'OPEN',in:{wall:'wains:#f6eedd:#6a4a30',floor:'shop-checker',stripe:'#c9a46a',staff:4}},
 'ki-graeters':{s:'box',bg:'#3a2216',fg:'#f3e6c8',ac:'#c9a46a',f:'script',sub:'KINGS ISLAND',sh:'oval',deco:'cone',awn:'#3a2216',in:{wall:'wains:#f6eedd:#6a4a30',stripe:'#c9a46a',staff:4}},
 'cin-arnolds':{s:'panel',bg:'#1c3a2a',fg:'#f0d9a0',ac:'#c9a46a',f:'serif',sub:'BAR & GRILL · EST. 1861',blade:"ARNOLD'S",awn:'#1c3a2a',win:'BEER',in:{wall:'shop-panel',floor:'ih-darkwood',stripe:'#1c3a2a',staff:5}},
 'cin-montgomery':{s:'channel',fg:'#c8102e',ac:'#ffffff',f:'serif',sub:'THE RIBS KING',awn:'#c8102e',in:{wall:'wains:#efe4cc:#5a1a14',stripe:'#c8102e',staff:1}},
 'otr-holtmans':{s:'box',bg:'#f6a5c0',fg:'#3a1f14',ac:'#ffffff',f:'round',sub:'DONUTS',deco:'donut',awn:'#f6a5c0',win:'HOT DONUTS',in:{wall:'wains:#fff4f7:#f6a5c0',floor:'shop-checker',stripe:'#3a1f14',staff:4}},
 'otr-rhinegeist':{s:'box',bg:'#141414',fg:'#f2f2f2',ac:'#d8d8d8',f:'stencil',sub:'BREWERY · TAPROOM',band:'stripes',win:'BEER'},
 'ki-larosas':{s:'box',bg:'#c8102e',fg:'#ffffff',ac:'#1e7a3c',f:'script',sub:'PIZZERIA',sh:'banner',deco:'slice',awn:'#1e7a3c',in:{wall:'wains:#f8efe0:#1e7a3c',stripe:'#c8102e',staff:3}},
 // ---- Cincinnati bars + Newport
 'cin-japps':{s:'neon',fg:'#7cff9a',ac:'#2a6a3a',f:'script',sub:'SINCE 1879',blade:"JAPP'S",win:'COCKTAILS',in:{wall:'shop-brick',floor:'ih-darkwood',stripe:'#2a6a3a',staff:3}},
 'cin-tafts':{n:"TAFT'S",s:'box',bg:'#2a3a2f',fg:'#e9c77a',ac:'#e9c77a',f:'slab',sub:'ALE HOUSE',deco:'pint',awn:'#2a3a2f',win:'TAFT\'S ALE',in:{wall:'shop-brick',floor:'ih-darkwood',stripe:'#e9c77a',staff:5}},
 'cin-moerlein':{n:"MOERLEIN",s:'channel',fg:'#d8b04a',ac:'#3a2a10',f:'serif',sub:'LAGER HOUSE',blade:'MOERLEIN',awn:'#3a2a10',win:'LAGER',in:{wall:'wains:#efe2c2:#5a3a1a',floor:'ih-darkwood',stripe:'#d8b04a',staff:3}},
 'ky-hofbrau':{s:'panel',bg:'#ffffff',fg:'#1a3c8f',ac:'#1a3c8f',f:'black',sub:'NEWPORT · BIERHALLE',band:'diamonds',blade:'BIER',awn:'#1a3c8f',win:'BIER',in:{wall:'wains:#f4ecd6:#1a3c8f',floor:'ih-darkwood',stripe:'#1a3c8f',staff:5}},
 // ---- Indianapolis food + bars
 'ind-noodle':{n:"SLIPPERY NOODLE INN",s:'neon',fg:'#ffcf3a',ac:'#c8102e',f:'script',sub:'BLUES · SINCE 1850',blade:'NOODLE',win:'LIVE BLUES',in:{wall:'shop-brick',floor:'ih-darkwood',stripe:'#c8102e',staff:3}},
 'ind-sunking':{s:'box',bg:'#f2a81d',fg:'#1d1d1d',ac:'#1d1d1d',f:'stencil',sub:'BREWING CO.',deco:'sun',win:'BEER',in:{wall:'wains:#f4f0e6:#2a2a2a',floor:'uss-concrete',stripe:'#f2a81d',staff:6}},
 'ind-bazbeaux':{s:'box',bg:'#1a1a1a',fg:'#e23a2a',ac:'#f2d06a',f:'round',sub:'PIZZA',deco:'slice',awn:'#e23a2a',win:'PIZZA',in:{wall:'shop-brick',stripe:'#e23a2a',staff:3}},
 'ind-stelmo':{s:'channel',fg:'#f2e2b0',ac:'#1a1a1a',f:'serif',sub:'STEAK HOUSE',awn:'#1a1a1a',blade:'ST. ELMO',in:{wall:'shop-panel',floor:'ih-darkwood',stripe:'#7a1a1a',staff:1}},
 'ind-shapiro':{s:'box',bg:'#ffffff',fg:'#1f4fa0',ac:'#c8102e',f:'sans',sub:'DELICATESSEN · CAFETERIA',band:'checks',awn:'#1f4fa0',win:'DELI',in:{wall:'wains:#f6f6f0:#1f4fa0',floor:'shop-checker',stripe:'#c8102e',staff:2}},
 // ---- Chicago food + bars
 'chi-berghoff':{s:'channel',fg:'#f2ead0',ac:'#2a1a10',f:'serif',sub:'RESTAURANT · BAR',blade:'BERGHOFF',awn:'#2a1a10',win:'BEER',in:{wall:'shop-panel',floor:'ih-darkwood',stripe:'#c9a46a',staff:5}},
 'chi-greenmill':{n:"GREEN MILL",s:'marquee',bg:'#0d3a1f',fg:'#9dffb0',ac:'#ffd23a',f:'script',sub:'COCKTAIL LOUNGE · JAZZ',blade:'GREEN MILL',win:'JAZZ',in:{wall:'paint:#3a1a1a',floor:'ih-darkwood',stripe:'#1e7a3c',staff:3}},
 'chi-giordanos':{s:'box',bg:'#c8102e',fg:'#ffffff',ac:'#ffffff',f:'serif',sub:'FAMOUS STUFFED PIZZA',deco:'slice',awn:'#c8102e',win:'PIZZA',in:{wall:'wains:#f6ede0:#c8102e',stripe:'#1a1a1a',staff:3}},
 'chi-portillos':{s:'box',bg:'#c8102e',fg:'#ffffff',ac:'#ffd23a',f:'slab',sub:'HOT DOGS · ITALIAN BEEF',deco:'dog',band:'stripes',awn:'#c8102e',win:'HOT DOGS',in:{wall:'wains:#fff6e6:#c8102e',floor:'shop-checker',stripe:'#ffd23a',staff:2}},
 'chi-malnatis':{s:'box',bg:'#111111',fg:'#ffffff',ac:'#c8102e',f:'script',sub:'PIZZERIA',sh:'pill',awn:'#c8102e',win:'PIZZA',in:{wall:'shop-brick',stripe:'#c8102e',staff:3}},
 'chi-uno':{s:'box',bg:'#c8102e',fg:'#ffffff',ac:'#1a1a1a',f:'slab',sub:'PIZZERIA · SINCE 1943',awn:'#1a1a1a',win:'DEEP DISH',in:{wall:'shop-brick',stripe:'#1a1a1a',staff:3}},
 'chi-billygoat':{s:'box',bg:'#1a1a1a',fg:'#f2c21d',ac:'#f2c21d',f:'cond',sub:'CHEEZBORGER · CHIPS',deco:'steer',win:'OPEN',in:{wall:'paint:#5a4632',floor:'uss-concrete',stripe:'#f2c21d',staff:5}},
 // ---- hotels
 'cin-hotel':{s:'channel',fg:'#e8d08a',ac:'#3a2a18',f:'deco',sub:'HOTEL',awn:'#3a2a18'},
 'ky-hotel':{s:'channel',fg:'#ffffff',ac:'#1a2a3a',f:'deco',sub:'COVINGTON, KENTUCKY',awn:'#1a2a3a'},
 'ind-hotel':{s:'channel',fg:'#ffffff',ac:'#2a2a2a',f:'deco',sub:'INDIANAPOLIS',awn:'#2a2a2a'},
 'chi-palmer':{s:'channel',fg:'#e8d08a',ac:'#2a1a10',f:'deco',sub:'A HILTON HOTEL',blade:'PALMER HOUSE',awn:'#2a1a10'},
 'chi-drake':{s:'channel',fg:'#ff4a3a',ac:'#ffffff',f:'serif',sub:'HOTEL',awn:'#5a1a1a'},
 // ---- groceries, dispensaries
 'cin-kroger':{s:'box',bg:'#ffffff',fg:'#2155b8',ac:'#2155b8',f:'round',sub:'COURT STREET',deco:'cart',in:{wall:'paint:#f4f6f8',stripe:'#2155b8',staff:7,dept:'#2155b8'}},
 'ky-kroger':{s:'box',bg:'#ffffff',fg:'#2155b8',ac:'#2155b8',f:'round',sub:'NEWPORT',deco:'cart',in:{wall:'paint:#f4f6f8',stripe:'#2155b8',staff:7,dept:'#2155b8'}},
 'ind-kroger':{s:'box',bg:'#ffffff',fg:'#2155b8',ac:'#2155b8',f:'round',sub:'DOWNTOWN',deco:'cart',in:{wall:'paint:#f4f6f8',stripe:'#2155b8',staff:7,dept:'#2155b8'}},
 'chi-jewel':{s:'box',bg:'#ffffff',fg:'#1e3f99',ac:'#d6232a',f:'sans',sub:'STATE STREET',deco:'cart',in:{wall:'paint:#f6f4f0',stripe:'#d6232a',staff:7,dept:'#1e3f99'}},
 'cin-weed':{s:'box',bg:'#0f3a2a',fg:'#9ae89a',ac:'#e8e0c0',f:'deco',sub:'DISPENSARY · 21+',deco:'leaf',win:'OPEN',in:{wall:'paint:#e8efe6',floor:'md-lvp',stripe:'#0f3a2a',staff:3}},
 'chi-weed':{s:'box',bg:'#f6c21c',fg:'#1a1a1a',ac:'#1a1a1a',f:'round',sub:'CANNABIS DISPENSARY · 21+',deco:'sun',win:'OPEN',in:{wall:'paint:#fff8e2',floor:'md-lvp',stripe:'#f6c21c',staff:3}},
 // ---- banks
 'cin-53':{s:'panel',bg:'#0b5d38',fg:'#ffffff',ac:'#7ac25a',f:'sans',sub:'FOUNTAIN SQUARE',band:'stripes',in:{wall:'paint:#eef2ee',stripe:'#0b5d38',staff:1}},
 'cin-pnc':{s:'panel',bg:'#ffffff',fg:'#e2541a',ac:'#0a3a6a',f:'sans',sub:'BANK',in:{wall:'paint:#f4f2ee',stripe:'#e2541a',staff:1}},
 'ind-chase':{s:'channel',fg:'#117aca',ac:'#ffffff',f:'sans',sub:'BANK',in:{wall:'paint:#f2f5f8',stripe:'#117aca',staff:1}},
 'chi-chase':{s:'channel',fg:'#117aca',ac:'#ffffff',f:'sans',sub:'BANK',in:{wall:'paint:#f2f5f8',stripe:'#117aca',staff:1}},
 'gary-bank':{s:'panel',bg:'#ffffff',fg:'#e2541a',ac:'#0a3a6a',f:'sans',sub:'BANK · GARY',in:{wall:'paint:#f0eee8',stripe:'#e2541a',staff:1}},
 // ---- pawn, guns, paint
 'cin-pawn':{s:'box',bg:'#ffd23a',fg:'#c8102e',ac:'#c8102e',f:'slab',sub:'WE BUY GOLD · LOANS',deco:'dollar',win:'GOLD',in:{wall:'paint:#efe8d8',stripe:'#c8102e',staff:5}},
 'ind-pawn':{s:'box',bg:'#ffd23a',fg:'#c8102e',ac:'#c8102e',f:'slab',sub:'WE BUY GOLD · LOANS',deco:'dollar',win:'GOLD',in:{wall:'paint:#efe8d8',stripe:'#c8102e',staff:5}},
 'chi-pawn':{s:'box',bg:'#0a2a6a',fg:'#ffd23a',ac:'#ffffff',f:'sans',sub:'PAWN · LOANS · GOLD',deco:'ring',win:'CASH',in:{wall:'paint:#e8ecf2',stripe:'#0a2a6a',staff:5}},
 'cin-guns':{n:"POINT BLANK",s:'box',bg:'#141414',fg:'#f08a2c',ac:'#f08a2c',f:'stencil',sub:'RANGE & GUN SHOP',band:'stripes',win:'RANGE OPEN'},
 'ind-guns':{s:'panel',bg:'#2a3a24',fg:'#e8e0c0',ac:'#e8e0c0',f:'stencil',sub:'FIREARMS · AMMO'},
 'gary-guns':{s:'box',bg:'#c8102e',fg:'#ffffff',ac:'#ffd23a',f:'cond',sub:'GUNS · GOLD · LOANS',deco:'dollar',win:'GUNS'},
 'chi-guns':{n:"CHUCK'S",s:'box',bg:'#1a1a1a',fg:'#ffd23a',ac:'#c8102e',f:'slab',sub:'GUN SHOP & RANGE',band:'stripes'},
 'cin-spray':{s:'box',bg:'#1a2a4a',fg:'#ffffff',ac:'#c8102e',f:'slab',sub:'COLLISION · PAINT'},
 'ind-spray':{s:'box',bg:'#c8102e',fg:'#ffffff',ac:'#1a1a1a',f:'stencil',sub:'PAINT & BODY',band:'checks'},
 'gary-spray':{s:'panel',bg:'#3a3a3a',fg:'#ffd23a',ac:'#ffd23a',f:'cond',sub:'PAINT · BODY · GLASS'},
 'chi-spray':{s:'box',bg:'#f2c21d',fg:'#1a1a1a',ac:'#c8102e',f:'slab',sub:'BODY SHOP',band:'checks'},
 // ---- casinos, clubs, cabarets
 'cin-hardrock':{n:"HARD ROCK",s:'marquee',bg:'#141414',fg:'#f2c21d',ac:'#c8102e',f:'slab',sub:'CASINO CINCINNATI',deco:'note',win:'CASINO'},
 'chi-ballys':{s:'marquee',bg:'#1a0a10',fg:'#ff3a4a',ac:'#ffd23a',f:'script',sub:'CHICAGO',deco:'chip',win:'CASINO'},
 'gary-hardrock':{n:"HARD ROCK",s:'marquee',bg:'#141414',fg:'#f2c21d',ac:'#c8102e',f:'slab',sub:'CASINO NORTHERN INDIANA',deco:'note',win:'CASINO'},
 'ky-southgate':{n:"SOUTHGATE",s:'marquee',bg:'#1a1a1a',fg:'#ffd23a',ac:'#ff3a3a',f:'cond',sub:'HOUSE REVIVAL · LIVE MUSIC',blade:'SOUTHGATE',win:'TONIGHT'},
 'ky-madison':{s:'marquee',bg:'#2a0a0a',fg:'#ffe08a',ac:'#ffd23a',f:'deco',sub:'THEATER',blade:'MADISON',win:'TONIGHT'},
 'chi-spybar':{s:'neon',fg:'#ff3a5a',ac:'#2a0a10',f:'mono',sub:'',win:'21+'},
 'ky-velvet':{s:'neon',fg:'#ff5ad0',ac:'#3a0a2a',f:'script',sub:'GENTLEMEN\'S CLUB',win:'OPEN'},
 'gary-steel':{s:'neon',fg:'#ff8a2a',ac:'#2a1a0a',f:'stencil',sub:'CABARET',win:'OPEN'},
 // ---- gyms, clothes
 'cin-ymca':{s:'channel',fg:'#5a2d82',ac:'#ffffff',f:'sans',sub:'CENTRAL PARKWAY',deco:'dumbbell',in:{wall:'paint:#eeeaf2',stripe:'#5a2d82',staff:8}},
 'chi-ebc':{s:'panel',bg:'#0a2a4a',fg:'#ffffff',ac:'#7ab8e8',f:'deco',sub:'ATHLETIC CLUB',in:{wall:'paint:#e8eef2',stripe:'#0a2a4a',staff:8}},
 'ind-gym':{s:'box',bg:'#5a2d82',fg:'#ffd23a',ac:'#ffffff',f:'round',sub:'DOWNTOWN · OPEN 24/7',deco:'dumbbell',in:{wall:'paint:#2a1a3a',stripe:'#ffd23a',staff:8}},
 'cin-article':{s:'channel',fg:'#1a1a1a',ac:'#ffffff',f:'deco',sub:'MENSWEAR · OTR',deco:'hanger',in:{wall:'paint:#f2efe8',stripe:'#1a1a1a',staff:9}},
 'ind-ccm':{s:'channel',fg:'#ffffff',ac:'#1a3a6a',f:'sans',sub:'MALL',in:{wall:'paint:#f4f4f2',stripe:'#1a3a6a',staff:9}},
 'chi-macys':{s:'channel',fg:'#e21a2c',ac:'#ffffff',f:'serif',sub:'STATE STREET',in:{wall:'paint:#f6f4f2',stripe:'#e21a2c',staff:9}},
 'chi-nord':{s:'channel',fg:'#111111',ac:'#ffffff',f:'serif',sub:'MICHIGAN AVENUE',in:{wall:'paint:#f4f2ee',stripe:'#111111',staff:9}},
 // ---- Greyhound, hospitals, police
 'cin-bus':{s:'box',bg:'#1c2f5a',fg:'#ffffff',ac:'#c8102e',f:'sans',it:1,sub:'BUS STATION',deco:'bus',in:{wall:'paint:#e8eaee',stripe:'#1c2f5a'}},
 'ind-bus':{s:'box',bg:'#1c2f5a',fg:'#ffffff',ac:'#c8102e',f:'sans',it:1,sub:'BUS STATION',deco:'bus'},
 'chi-bus':{s:'box',bg:'#1c2f5a',fg:'#ffffff',ac:'#c8102e',f:'sans',it:1,sub:'BUS STATION',deco:'bus'},
 'gary-bus':{s:'box',bg:'#1c2f5a',fg:'#ffffff',ac:'#c8102e',f:'sans',it:1,sub:'METRO CENTER',deco:'bus',in:{wall:'paint:#e8eaee',stripe:'#1c2f5a'}},
 'cin-hosp':{s:'channel',fg:'#e8263a',ac:'#ffffff',f:'sans',sub:'EMERGENCY',deco:'cross'},
 'ky-hosp':{s:'channel',fg:'#1a4f9b',ac:'#ffffff',f:'serif',sub:'EMERGENCY',deco:'cross'},
 'ind-hosp':{s:'channel',fg:'#9a1a4a',ac:'#ffffff',f:'sans',sub:'EMERGENCY',deco:'cross'},
 'gary-hosp':{n:"METHODIST HOSPITALS",s:'channel',fg:'#1a6aa8',ac:'#ffffff',f:'sans',sub:'EMERGENCY',deco:'cross'},
 'chi-hosp':{n:"NORTHWESTERN MEMORIAL",s:'channel',fg:'#4a2a7a',ac:'#ffffff',f:'sans',sub:'EMERGENCY',deco:'cross'},
 'cin-pd':{s:'panel',bg:'#10204a',fg:'#ffffff',ac:'#c9a46a',f:'serif',sub:'DISTRICT 1',deco:'badge'},
 'ky-pd':{s:'panel',bg:'#10204a',fg:'#ffffff',ac:'#c9a46a',f:'serif',sub:'KENTUCKY',deco:'badge'},
 'ind-pd':{s:'panel',bg:'#0a1a3a',fg:'#ffffff',ac:'#c9a46a',f:'sans',sub:'DOWNTOWN DISTRICT',deco:'badge'},
 'gary-pd':{s:'panel',bg:'#10204a',fg:'#ffffff',ac:'#c9a46a',f:'serif',sub:'INDIANA',deco:'badge'},
 'chi-pd':{s:'panel',bg:'#0a1a3a',fg:'#ffffff',ac:'#7ab8e8',f:'sans',sub:'1ST DISTRICT',deco:'badge'},
 // ---- apartments to buy (houses carry no sign)
 'cin-apt':{s:'panel',bg:'#3a2a20',fg:'#efe0c0',ac:'#c9a46a',f:'deco',sub:'LOFTS'},
 'ind-apt':{s:'channel',fg:'#ffffff',ac:'#2a5a3a',f:'deco',sub:'FLATS'},
 'chi-apt':{s:'panel',bg:'#1a1a1a',fg:'#e8e8e8',ac:'#9a9a9a',f:'deco',sub:'CONDOMINIUMS'},
 'gary-apt':{s:'panel',bg:'#5a4a3a',fg:'#efe0c0',ac:'#efe0c0',f:'cond',sub:'APARTMENTS'},
 // ---- the street's shop signs that are real places too
 'shop:SKYLINE CHILI':{like:'cin-skyline'},'shop:GOLD STAR CHILI':{like:'cin-goldstar'},"shop:GRAETER'S":{like:'cin-graeters'},"shop:LAROSA'S PIZZERIA":{like:'ki-larosas'},
 "shop:HOLTMAN'S DONUTS":{like:'otr-holtmans'},'shop:RHINEGEIST':{like:'otr-rhinegeist'},'shop:MONTGOMERY INN':{like:'cin-montgomery'},
 "shop:ST. ELMO STEAK HOUSE":{like:'ind-stelmo'},"shop:SHAPIRO'S DELI":{like:'ind-shapiro'},'shop:BAZBEAUX PIZZA':{like:'ind-bazbeaux'},'shop:SLIPPERY NOODLE':{like:'ind-noodle'},'shop:SUN KING':{like:'ind-sunking'},
 'shop:UDF':{s:'box',bg:'#ffffff',fg:'#c8102e',ac:'#1a3c8f',f:'sans',it:1,sub:'UNITED DAIRY FARMERS',band:'stripes',win:'ICE CREAM'},
 'shop:KROGER':{like:'cin-kroger'},
 'shop:BUSKEN BAKERY':{s:'box',bg:'#1e6a3a',fg:'#ffffff',ac:'#f2d06a',f:'script',sub:'BAKERY',sh:'oval'},
 "shop:TUCKER'S":{s:'panel',bg:'#efe4c8',fg:'#1a1a1a',ac:'#c8102e',f:'slab',sub:'RESTAURANT · OTR'},
 'shop:CAMP WASHINGTON CHILI':{s:'neon',fg:'#ff4a3a',ac:'#2a0a0a',f:'script',sub:'OPEN 24 HOURS',win:'CHILI'},
 'shop:EMPRESS CHILI':{s:'box',bg:'#1d4f9b',fg:'#f2b51d',ac:'#f2b51d',f:'deco',sub:'THE FIRST CHILI PARLOR'},
 'shop:BLUE ASH CHILI':{s:'box',bg:'#1a6ab8',fg:'#ffffff',ac:'#ffd23a',f:'round',sub:'CHILI · DINER'},
 'shop:QUEEN CITY RADIO':{s:'neon',fg:'#5ad0ff',ac:'#0a1a2a',f:'deco',sub:'BAR',win:'BEER'},
 'shop:THE LISTING LOON':{s:'panel',bg:'#2a3a4a',fg:'#efe4c8',ac:'#efe4c8',f:'serif',sub:'BAR'},
 "shop:MOLLY MALONE'S":{s:'panel',bg:'#1e5a2a',fg:'#f2d06a',ac:'#f2d06a',f:'serif',sub:'IRISH PUB',deco:'pint'},
 'shop:ZINZINNATI BRAUHAUS':{s:'panel',bg:'#efe4c8',fg:'#1a1a1a',ac:'#1a3c8f',f:'black',sub:'BIER',band:'diamonds'},
 "shop:NEON'S UNPLUGGED":{s:'neon',fg:'#ff5ad0',ac:'#1a0a1a',f:'script',sub:'PATIO BAR',win:'NEON\'S'},
 'shop:FINDLAY MARKET':{s:'panel',bg:'#1e5a2a',fg:'#f2d06a',ac:'#c8102e',f:'deco',sub:'SINCE 1855'},
 'shop:ROOKWOOD POTTERY':{s:'panel',bg:'#2a3a3a',fg:'#e8d8b0',ac:'#e8d8b0',f:'serif',sub:'POTTERY'},
 'shop:WKRP IN CINCINNATI':{s:'box',bg:'#1a1a1a',fg:'#ff4a3a',ac:'#ffffff',f:'slab',sub:'1530 AM'},
 'shop:FAMILY VIDEO':{s:'box',bg:'#ffffff',fg:'#1a3c8f',ac:'#c8102e',f:'sans',sub:'MOVIES · GAMES',band:'stripes'},
 'shop:MARSH SUPERMARKET':{s:'box',bg:'#c8102e',fg:'#ffffff',ac:'#ffffff',f:'script',sub:'SUPERMARKET'},
 "shop:HOOK'S DRUG STORE":{s:'panel',bg:'#1a3c8f',fg:'#ffffff',ac:'#c8102e',f:'serif',sub:'DRUGS · SODA FOUNTAIN'},
 'shop:YATS':{s:'box',bg:'#f2c21d',fg:'#1a1a1a',ac:'#c8102e',f:'round',sub:'CAJUN · CREOLE'},
 'shop:THE RATHSKELLER':{s:'panel',bg:'#2a1a10',fg:'#f2d06a',ac:'#f2d06a',f:'black',sub:'BIERGARTEN'},
 "shop:LOUGH'S PUB":{s:'panel',bg:'#1e5a2a',fg:'#efe4c8',ac:'#efe4c8',f:'serif',sub:'PUB'},
 'shop:THE ORIGINAL BEEF':{s:'box',bg:'#c8102e',fg:'#ffffff',ac:'#f2c21d',f:'slab',sub:'ITALIAN BEEF',deco:'steer'},
 "shop:STAN MIKITA'S DONUTS":{s:'box',bg:'#1a1a1a',fg:'#c8102e',ac:'#ffffff',f:'round',sub:'DONUTS',deco:'donut'},
 'shop:CHAMPIONSHIP VINYL':{s:'neon',fg:'#ffd23a',ac:'#1a1a1a',f:'deco',sub:'RECORDS',deco:'note'},
 "shop:BOB'S COUNTRY BUNKER":{s:'panel',bg:'#5a3a1a',fg:'#f2e2b0',ac:'#f2e2b0',f:'slab',sub:'LIVE COUNTRY MUSIC'},
};
// fallback looks by what a shop is (shop signs with no design of their own get one of these, picked by the name)
const LOOKS={
 diner:[{s:'box',bg:'#c8102e',fg:'#ffffff',f:'script',deco:'fork'},{s:'neon',fg:'#ff5a5a',f:'script'},{s:'box',bg:'#ffffff',fg:'#1a3c8f',f:'slab',band:'checks'},{s:'box',bg:'#1e6a3a',fg:'#ffe08a',f:'serif'},{s:'box',bg:'#f2c21d',fg:'#1a1a1a',f:'round',deco:'fork'}],
 bar:[{s:'neon',fg:'#5ad0ff',f:'script',deco:'pint'},{s:'panel',bg:'#2a1a10',fg:'#f2d06a',f:'serif',deco:'pint'},{s:'neon',fg:'#ff8a2a',f:'deco'},{s:'box',bg:'#1a1a1a',fg:'#ff4a3a',f:'stencil'}],
 mart:[{s:'box',bg:'#ffffff',fg:'#c8102e',f:'sans',band:'stripes'},{s:'box',bg:'#1a3c8f',fg:'#ffffff',f:'round'},{s:'box',bg:'#f2c21d',fg:'#1a1a1a',f:'cond'},{s:'channel',fg:'#1e7a3c',f:'sans'}],
 pawn:[{s:'box',bg:'#ffd23a',fg:'#1a1a1a',f:'slab',deco:'dollar'},{s:'box',bg:'#1a1a1a',fg:'#ffd23a',f:'cond',deco:'ring'}],
 clothes:[{s:'channel',fg:'#1a1a1a',f:'deco',deco:'hanger'},{s:'neon',fg:'#ff5ad0',f:'script'},{s:'panel',bg:'#efe4d8',fg:'#3a2a20',f:'serif'}],
 none:[{s:'panel',bg:'#2a2a2a',fg:'#efefef',f:'cond'},{s:'neon',fg:'#ffd23a',f:'deco'},{s:'panel',bg:'#efe4c8',fg:'#2a2a2a',f:'serif'}]};
const SUBS={diner:'FOOD · OPEN LATE',bar:'COCKTAILS · BEER',mart:'OPEN 7 DAYS',pawn:'BUY · SELL · LOANS',clothes:'CLOTHING',none:''};
const WINS={diner:'OPEN',bar:'COLD BEER',mart:'OPEN',pawn:'CASH',clothes:'SALE',none:''};
Object.assign(exports,{BIZ,LOOKS,SUBS,WINS});
