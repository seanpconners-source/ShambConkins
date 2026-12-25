// The Dec 24 evening round (R120-R139): new games on the act kit. Engines are resolved when a game opens (packs must stay light).
const lazy=(file,name)=>s=>require(file)[name](s);
const engines={shambofpersia:lazy('src/engines/shambOfPersia.js','shambOfPersia'),
 megashamb:lazy('src/engines/megaShamb.js','megaShamb'),
 louderthanhell:lazy('src/engines/louderThanHell.js','louderThanHell'),
 thunderrally:lazy('src/engines/thunderRally.js','thunderRally'),
 liveforever:lazy('src/engines/liveForever.js','liveForever'),
 speeditup:lazy('src/engines/speedItUp.js','speedItUp'),
 lastcall:lazy('src/engines/lastCall.js','lastCall'),
 movielink:lazy('src/engines/movieLink.js','movieLink'),
 boxoffice:lazy('src/engines/boxOffice.js','boxOffice'),
 redrumwords:lazy('src/engines/redrumWords.js','redrumWords'),
 golfstory:lazy('src/engines/golfStory.js','golfStory')};
const N={noBleed:true};
const games=[
 {...N,id:'shamb-of-persia',engine:'shambofpersia',title:'The Shamb of Persia',source:'Prince of Persia',icon:'🕌',category:'arcade',level:'body',duration:'ten floors, 45 minutes of sand',soloKind:'levels',
  rules:'A palace, a princess, an adviser with plans, and an hourglass. Push the stick a little to creep (you never step off an edge, and spikes do not mind), all the way to run. JUMP goes straight up to grab a ledge, or leaps when you are moving; hands catch the next edge by themselves. UP climbs, DOWN lets go. Green plates open gates for a while, red ones shut them, the golden one opens the way out. In a duel SWORD strikes and JUMP parries: parry, then strike back for double. Alone there are ten floors against one clock; two players take the same floor one after the other for points.'},
 {...N,id:'mega-shamb',engine:'megashamb',title:'Mega Shamb: Rise of the Machines',source:'Mega Man',icon:'🤖',category:'arcade',level:'body',duration:'eight machines, then the core',soloKind:'levels',
  rules:'Nine film machines have a stage each: a law-and-order droid, a steel mill that will be back, a ship that is sorry about this. Stick to run, climb and duck, JUMP (longer = higher), FIRE (hold it for a big shot), down + JUMP slides under things. Scrap a machine and its weapon is yours; every weapon is what another machine hates. Shoot the cage in each stage and somebody joins you. Two players take the same stage one after the other for points.'},
 {...N,id:'louder-than-hell',engine:'louderthanhell',title:'Heavy Metal: Louder Than Hell',source:'Heavy Metal',icon:'🤘',category:'arcade',level:'body',duration:'six tracks, about two minutes each',soloKind:'levels',
  rules:'Fly a winged beast through six album covers. The stick steers. Hold FIRE to shoot, sweep the sight over a pack to mark up to eight of them and let go for lightning. ROLL throws you through shots and knocks them back, DROP is a bomb. Fly through rings for energy; three golden ones make you bigger. A headliner waits at the end of every track: shoot the bright parts. Two players fly the same track one after the other for points.'},
 {...N,id:'thunder-rally',engine:'thunderrally',title:'Mad Max: Thunder Rally',source:'Mad Max',icon:'🛻',category:'arcade',level:'body',duration:'eight tracks, about 80 seconds each',soloKind:'levels',
  rules:'Four junk trucks, eight dirt tracks and a scrapyard. Push the stick where you want to go, burn NITRO on the straights, ram the others nose first. Jumps, mud, oil, fire jets and a storm with good aim. Alone you drive a season and spend scrap on upgrades and stranger trucks; two of you race on one screen, against the CPU or online.'},
 {...N,id:'gate-army',engine:'liveforever',title:'Do You Want to Live Forever?',source:'Starship Troopers',icon:'🪖',category:'mobile',level:'body',duration:'about a minute a level',soloKind:'levels',
  rules:'Lead a crowd up the road. Drag left and right; everybody shoots by themselves. Gates add, multiply, shrink or arm your crowd, and the bad ones turn good if you shoot them enough. Bugs on some worlds, zombies on the others, a giant at the end of each. Dog tags buy upgrades. Two players lead the same road one after the other for points.'},
 {...N,id:'lucy-chocolates',engine:'speeditup',title:'I Love Lucy: Speed It Up a Little!',source:'I Love Lucy',icon:'🍫',category:'retro',level:'body',duration:'about a minute a shift',soloKind:'levels',
  rules:'Chocolates come down the belt. Tap to wrap each one before the hatch; flick away the ones you cannot get to: up into the hat, sideways into your mouth, down the front of the dress. When the supervisor looks, nobody may be hiding or chewing. Twelve shifts alone, or two belts at once for two.'},
 {...N,id:'sur-last-call',engine:'lastcall',title:'Vanderpump Rules: Last Call at SUR',source:'Vanderpump Rules',icon:'🍸',category:'shows',level:'body',duration:'about a minute a night',soloKind:'levels',
  rules:'Tend bar in West Hollywood. Hold a bottle to pour and let go at the gold line, shake the shaken ones, add the garnish and the drink slides over. The staff keeps walking up with gossip: it costs seconds and fills the ratings bar. Twelve nights in three bars alone; two players pour for the same guests, best tips win.'},
 {...N,id:'movie-link',engine:'movielink',title:'Be Kind Rewind: Movie Link',source:'Be Kind Rewind',icon:'📼',category:'party',level:'body',duration:'about a minute a shelf',soloKind:'levels',
  rules:'Two films are linked when somebody is in both. Tap tapes to get from the film on the counter to the one on the return slip, one shared actor at a time. Wrong tapes cost seconds and late fees. Twenty-four shelves alone; two players race through the same tapes for the most links.'},
 {...N,id:'box-office-bomb',engine:'boxoffice',title:'Les Grossman’s Box Office Bomb',source:'Tropic Thunder',icon:'💣',category:'party',level:'body',duration:'about two minutes a meeting',soloKind:'levels',
  rules:'A furious studio boss asks what films really made, worldwide. More or less, hit or bomb, line four up, or drag the money to the number. Six right out of ten and you are hired; a streak makes him dance. Ten meetings alone; two players answer the same questions.'},
 {...N,id:'redrum-words',engine:'redrumwords',title:'The Shining: REDRUM',source:'The Shining',icon:'🪓',category:'puzzle',level:'body',duration:'about ninety seconds a night',soloKind:'levels',
  rules:'Drag through neighbouring letters to type words while the hotel wakes up. Words that also read backwards count double. Letters go bad, hallways shift, the lamps die and the cold speeds up the clock. Ten nights alone; two players get the same letters.'},
 {...N,id:'shamb-golf-story',engine:'golfstory',title:'Shamb Golf Story',source:'Golf Story',icon:'⛳',category:'sports',level:'body',duration:'a long story, saved as you go',soloKind:'levels',
  rules:'A letter meant for somebody else, eight lands full of people with problems, and one golf ball to solve them all. Walk, talk, do favours, win medals, buy strange clubs. Two players play the same holes for the fewest strokes.'}];
Object.assign(exports,{engines,games,events:[]});
