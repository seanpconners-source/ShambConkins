// Outfits (ROADMAP K8-K12). Three for every boss (beat them on Medium, Hard, Extreme in Boss Select or on the board) and a wardrobe for Sean, Amber and
// the dogs that fills up as you play. key = '<boss id>-<1|2|3>' or 'wr-<name>'. The look is a recipe for src/outfitPaint.js: hat, eyes, face, wash (skin),
// aura; a picture in assets/outfits/<key>[.<mood>].webp replaces it. [name, recipe, colour?]
const BOSS_FITS={
 'hal-9000':[['Pod Bay HAL','hat:headphones eyes:shades'],['Birthday HAL','hat:party aura:notes wash:neon'],['Odyssey HAL','hat:halo aura:galaxy wash:hologram']],
 'mother-brain':[['Bubble Bath Brain','hat:shower eyes:stars aura:bubbles'],['Queen Brain','hat:tiara wash:toxic aura:hearts'],['Meltdown Brain','hat:mohawk aura:lightning wash:lava']],
 'dr-wily':[['Beach Wily','hat:straw eyes:shades'],['Mad Lab Wily','eyes:goggles aura:smoke wash:toxic'],['Overlord Wily','hat:crown aura:lightning wash:chrome']],
 riddler:[['Quiz Night Riddler','hat:bowler eyes:mask'],['Neon Riddler','hat:tophat eyes:glow wash:neon aura:question'],['Golden Riddler','hat:tophat wash:gold eyes:mask aura:question']],
 'agent-smith':[['Casual Friday Smith','hat:cap eyes:shades'],['Glitch Smith','eyes:shades wash:hologram aura:code'],['Source Code Smith','wash:matrix eyes:glow aura:code hat:halo']],
 't-1000':[['Off-Duty T-1000','hat:police eyes:shades'],['Mirror T-1000','wash:chrome eyes:visor'],['Molten T-1000','wash:lava aura:fire']],
 goro:[['Party Goro','hat:party face:warpaint'],['Shokan Prince Goro','hat:crown face:warpaint wash:stone'],['Inferno Goro','hat:horns wash:lava aura:fire']],
 'ivan-drago':[['Training Drago','hat:beanie aura:snow'],['Champion Drago','hat:laurel eyes:stars wash:gold'],['Electric Drago','hat:mohawk aura:lightning eyes:glow']],
 bane:[['Vacation Bane','hat:straw eyes:shades'],['Venom Bane','wash:toxic eyes:glow aura:smoke'],['King of Gotham Bane','hat:crown wash:stone aura:fire']],
 zangief:[['Disco Gief','eyes:stars aura:notes hat:afro'],['Bear Wrestler Gief','hat:bear face:warpaint'],['Red Cyclone Gief','hat:laurel aura:lightning wash:gold']],
 subzero:[['Ski Trip Sub-Zero','hat:beanie eyes:ski'],['Frozen Sub-Zero','wash:ice aura:snow'],['Grandmaster Sub-Zero','hat:icecrown wash:ice aura:ice']],
 'the-mountain':[['Ale House Mountain','hat:viking face:beard'],['Stone Mountain','wash:stone hat:horns'],['Undead Mountain','wash:shadow eyes:glow aura:fire']],
 predator:[['Tourist Predator','hat:straw eyes:shades'],['Heat Vision Predator','wash:heat eyes:visor'],['Elder Predator','hat:horns wash:gold aura:lightning']],
 'mk-shao-kahn':[['Barbecue Kahn','hat:chef eyes:shades'],['Emperor Kahn','hat:crown wash:chrome aura:lightning'],['Outworld Kahn','wash:lava hat:horns aura:fire']],
 'soup-nazi':[['Holiday Soup','hat:santa aura:snow'],['Five Star Soup','hat:chef eyes:monocle aura:stars'],['Golden Ladle Soup','hat:chef wash:gold aura:steam']],
 'nurse-ratched':[['Night Shift Ratched','hat:nurse eyes:glasses'],['Voodoo Ratched','face:skull hat:nurse aura:smoke'],['Porcelain Ratched','wash:porcelain hat:nurse eyes:glow']],
 umbridge:[['Cat Lady Umbridge','hat:catears eyes:glasses'],['High Inquisitor Umbridge','hat:witch aura:hearts'],['Toad Queen Umbridge','hat:crown wash:toxic aura:bubbles']],
 'mr-burns':[['Young Burns','hat:grad eyes:monocle'],['Glowing Burns','wash:toxic eyes:glow aura:hearts'],['Tycoon Burns','hat:tophat wash:gold aura:coins']],
 joffrey:[['Jester Joffrey','hat:jester'],['War King Joffrey','hat:knight wash:chrome'],['Tyrant Joffrey','hat:crown wash:gold aura:fire']],
 'biff-tannen':[['Letterman Biff','hat:cap eyes:shades'],['Casino Biff','hat:tophat aura:coins eyes:stars'],['Hell Valley Biff','hat:cowboy aura:fire wash:gold']],
 pyramid:[['Traffic Cone Pyramid','hat:cone'],['Chrome Pyramid','wash:chrome aura:smoke'],['Ash Pyramid','wash:shadow aura:fire']],
 nemesis:[['S.T.A.R.S. Fan Nemesis','hat:beret eyes:shades'],['Toxic Nemesis','wash:toxic aura:bubbles'],['Final Form Nemesis','hat:horns wash:lava aura:lightning']],
 pennywise:[['Party Clown Pennywise','hat:party face:nose aura:balloons'],['Glam Pennywise','hat:afro eyes:stars aura:stars'],['Deadlights Pennywise','eyes:glow wash:shadow aura:galaxy']],
 dracula:[['Beach Blood Dracula','hat:straw eyes:shades'],['Count of Disco Dracula','hat:tophat eyes:monocle aura:notes'],['Blood Moon Dracula','wash:lava hat:horns aura:smoke']],
 'the-thing':[['Camp Dog Thing','hat:ushanka aura:snow'],['Thawed Thing','wash:lava aura:steam'],['Perfect Copy Thing','wash:hologram eyes:glow aura:code']],
 cthulhu:[['Sailor Cthulhu','hat:captain'],['Coral King Cthulhu','hat:crown aura:bubbles wash:gold'],['Elder God Cthulhu','aura:galaxy eyes:glow wash:shadow']],
 bowser:[['Kart Bowser','hat:racer eyes:goggles'],['Wedding Bowser','hat:tophat aura:hearts'],['Fury Bowser','wash:shadow aura:fire eyes:glow']],
 'king-kandy':[['Peppermint Kandy','hat:icecream eyes:stars'],['Turbo Kandy','hat:racer eyes:goggles aura:lightning'],['Galaxy Kandy','hat:crown wash:neon aura:galaxy']],
 'mr-monopoly':[['Boardwalk Pennybags','hat:captain eyes:shades'],['Free Parking Pennybags','hat:racer eyes:monocle aura:coins'],['Solid Gold Pennybags','hat:tophat wash:gold aura:coins']],
 kaa:[['Hypno Kaa','eyes:hypno hat:party'],['Jungle King Kaa','hat:laurel aura:petals eyes:hypno'],['Golden Coil Kaa','wash:gold eyes:glow aura:stars']],
 'boom-boom':[['Boxing Boom Boom','hat:bandana face:warpaint'],['Rocket Boom Boom','hat:racer eyes:goggles aura:fire'],['Meteor Boom Boom','wash:lava aura:lightning']],
 'professor-plum':[['Lecture Plum','hat:grad eyes:glasses'],['Detective Plum','hat:deerstalker eyes:monocle aura:question'],['Phantom Plum','wash:hologram hat:tophat aura:smoke']],
 ganon:[['Cucco Ganon','hat:chicken'],['Desert King Ganon','hat:crown wash:stone aura:fire'],['Triforce Ganon','wash:gold eyes:glow aura:lightning']],
 'dr-robotnik':[['Snively Day Robotnik','hat:straw eyes:shades'],['Pilot Robotnik','hat:racer eyes:goggles aura:smoke'],['Chaos Robotnik','wash:neon aura:gems hat:crown']],
 blofeld:[['Cat Dad Blofeld','hat:catears eyes:monocle'],['Spaceman Blofeld','hat:helmet aura:stars'],['Number One Blofeld','wash:gold hat:crown aura:gems']],
 'death-cv':[['Garden Death','hat:straw aura:petals'],['Rock Star Death','hat:mohawk eyes:shades aura:notes'],['Final Death','wash:shadow eyes:glow aura:fire']],
 'mecha-streisand':[['Red Carpet Barbra','eyes:stars aura:stars hat:tiara'],['Chrome Barbra','wash:chrome eyes:visor'],['Triangle of Zinthar Barbra','hat:halo aura:lightning wash:gold']],
 'alice-murphy':[['Bear Coat Alice','hat:bear'],['Corporate Alice','hat:crown eyes:glasses aura:coins'],['Demon Boss Alice','hat:horns aura:fire eyes:glow']],
 'ed-209':[['Mall Cop 209','hat:police'],['Chrome 209','wash:chrome eyes:glow'],['Golden 209','wash:gold hat:crown aura:coins']]};
// the wardrobe of the people (and dogs) who live here: [key, name, recipe, how to get it, test(stats)] · stats: src/outfits.js
const WARDROBE=[
 ['wr-party','Birthday Hat','hat:party aura:balloons','Play 5 different games',s=>s.games>=5],
 ['wr-shades','Cool Guy','eyes:shades hat:cap','Meet 20 characters',s=>s.chars>=20],
 ['wr-cowboy','Space Cowboy','hat:cowboy aura:stars','Play 25 different games',s=>s.games>=25],
 ['wr-viking','Viking','hat:viking face:warpaint','Beat 5 different bosses',s=>s.bosses>=5],
 ['wr-jester','Court Jester','hat:jester aura:notes','Meet 60 characters',s=>s.chars>=60],
 ['wr-disco','Disco Legend','hat:afro eyes:stars aura:notes','Play 60 different games',s=>s.games>=60],
 ['wr-ice','Snow Day','wash:ice hat:beanie aura:snow','Beat any boss on Medium',s=>s.tier>=1],
 ['wr-wizard','Archmage','hat:wizard aura:galaxy','Meet 150 characters',s=>s.chars>=150],
 ['wr-devil','Little Devil','hat:horns eyes:glow aura:fire','Beat any boss on Hard',s=>s.tier>=2],
 ['wr-angel','Little Angel','hat:halo aura:petals wash:porcelain','Beat 15 different bosses',s=>s.bosses>=15],
 ['wr-gold','Solid Gold','wash:gold hat:crown aura:coins','Beat any boss on Extreme',s=>s.tier>=3],
 ['wr-galaxy','Cosmic','wash:shadow eyes:glow aura:galaxy hat:laurel','Beat 5 bosses on Extreme',s=>s.extremes>=5]];
// every finished outfit picture (assets/outfits) is drawn on the kit's square template: the face always sits in the same place
const FIT_FACTS={face:{x:.33,y:.42,w:.34,h:.41},head:{x:.27,y:.32,w:.46,h:.53},look:0,conf:.5,found:true,aspect:1},FIT_ROOM={side:0,k:1.75,ox:0,oy:.1};
const HOME_IDS=['sean','amber','kc','mylo','loki'];
// one person, several real versions: 'Name · Version' groups by itself; these names are different people who only share a first name
const NOT_GROUPS=['Amber','Mac','Data','Jay','Q','Billy','AJ','Nick','Sam','Bill'];
Object.assign(exports,{FIT_FACTS,FIT_ROOM,BOSS_FITS,WARDROBE,HOME_IDS,NOT_GROUPS});
