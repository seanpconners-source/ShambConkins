// Dec 25 roster additions, second round: the people of the Sci-Fi and Horror warp worlds, the Tequila bar, the Aggro Crag and the Pokémon League.
// Same row format as legendsPack6.js: [id, name, source, icon, photo page, perk, flavour line]; the lines are our own words.
const PERKS7={
 explorer:'Explorer: +1 point at every landmark.',
 competitor:'Competitor: +1 point on every minigame win.',
 survivor:'Survivor: starts every run with a shield.',
 scavenger:'Scavenger: bonus spaces pay +1 extra.'};
const ROWS7=[
 // ---- Sci-Fi warp
 ['agent-j','Agent J','Men in Black','🕶️','Will Smith','competitor','The only man in the exam room who noticed the little girl with the physics books.'],
 ['fresh-prince','The Fresh Prince','The Fresh Prince of Bel-Air','🧢','Will Smith','competitor','Moved in with rich relatives. Wears the school blazer inside out and the hat sideways, and is late anyway.'],
 ['agent-k','Agent K','Men in Black','🖊️','Tommy Lee Jones','survivor','Has seen the end of the world eleven times. Would like some pie.'],
 ['frank-pug','Frank the Pug','Men in Black','🐶','Mushu (dog)','scavenger','Informant, sings at parties, does not appreciate being shaken.'],
 ['dizzy-flores','Dizzy Flores','Starship Troopers','🏈','Dina Meyer','competitor','Best quarterback in the Federation. Transferred for one reason and it is standing over there, oblivious.'],
 ['carmen-ibanez','Carmen Ibanez','Starship Troopers','🚀','Denise Richards','explorer','Flies a warship like a sports car. Parks it like a warship.'],
 ['jean-rasczak','Lt. Rasczak','Starship Troopers','🦾','Michael Ironside','survivor','Taught history, then made some. Has one rule and everybody fights.'],
 ['career-zim','Sgt. Zim','Starship Troopers','🎖️','Clancy Brown','competitor','Took a demotion to be nearer the bugs. Best decision he ever shouted.'],
 ['dwayne-hicks','Corporal Hicks','Aliens','💥','Michael Biehn','survivor','Keeps a shotgun handy for close encounters and a nap handy for landings.'],
 ['william-hudson','Private Hudson','Aliens','📟','Bill Paxton','explorer','Reads the tracker, reads the room, does not care for either.'],
 ['jenette-vasquez','Private Vasquez','Aliens','🔫','Jenette Goldstein','competitor','Does pull-ups before breakfast. Breakfast is afraid.'],
 ['newt-jorden','Newt','Aliens','🧸','Carrie Henn','survivor','Lasted longer on her own than a whole colony with a security budget.'],
 ['bishop-android','Bishop','Aliens','🔪','Lance Henriksen','scavenger','Prefers the term artificial person. Very quick with a knife. Milk for blood.'],
 ['obi-wan','Obi-Wan Kenobi','Star Wars','🧙','Alec Guinness','explorer','Old Ben from past the dunes. Will wave his hand and you will agree.'],
 ['r2-d2','R2-D2','Star Wars','🛢️','R2-D2','scavenger','Three legs, one eye, every tool you need and a very rude vocabulary.'],
 ['c-3po','C-3PO','Star Wars','🥇','Anthony Daniels','survivor','Fluent in six million ways of saying this is a bad idea.'],
 ['scotty','Scotty','Star Trek','🔧','James Doohan','scavenger','Says eight hours, does it in two. That is how you get a reputation.'],
 ['uhura','Uhura','Star Trek','📡','Nichelle Nichols','explorer','Every call in the galaxy goes through her, and she has heard yours.'],
 ['bones-mccoy','Bones McCoy','Star Trek','🩺','DeForest Kelley','survivor','A doctor. Not a bricklayer, a coal miner, an escalator or whatever you were about to ask for.'],
 ['will-riker','William Riker','Star Trek','🎺','Jonathan Frakes','competitor','First officer, second trombone, sits on a chair the wrong way round on purpose.'],
 // ---- Horror warp
 ['laurie-strode','Laurie Strode','Halloween','🧶','Jamie Lee Curtis','survivor','Babysitter. Knits. The knitting turned out to be relevant.'],
 ['dr-loomis','Dr. Loomis','Halloween','🧥','Donald Pleasence','explorer','Fifteen years of notes on one patient, and all of them say lock the door.'],
 ['nancy-thompson','Nancy Thompson','A Nightmare on Elm Street','☕','Heather Langenkamp','survivor','Has not slept since Tuesday. Has booby-trapped the entire house.'],
 ['sidney-prescott','Sidney Prescott','Scream','📞','Neve Campbell','survivor','Lets it go to voicemail now.'],
 ['dewey-riley','Deputy Dewey','Scream','⭐','David Arquette','explorer','Badge, moustache, limp, and somehow another sequel.'],
 ['gale-weathers','Gale Weathers','Scream','🎤','Courteney Cox','competitor','Top story tonight: she was right, and it is available in paperback.'],
 ['tommy-jarvis','Tommy Jarvis','Friday the 13th','🎭','Tommy Jarvis','competitor','Twelve years old, makes monster masks, has met a customer.'],
 ['sally-hardesty','Sally Hardesty','The Texas Chain Saw Massacre','🛻','Marilyn Burns','survivor','Went to look at a house. Left in the back of a truck, laughing.'],
 ['danny-torrance','Danny Torrance','The Shining','🚲','Danny Lloyd','explorer','Knows every corridor by tricycle. Skips one.'],
 ['kirsty-cotton','Kirsty Cotton','Hellraiser','🧩','Ashley Laurence','competitor','Solved the box by accident. Negotiated with the people inside on purpose.'],
 ['andy-barclay','Andy Barclay','Child\'s Play','🧱','Andy Barclay','survivor','Asked for one doll. ONE doll.'],
 ['samara-morgan','Samara Morgan','The Ring','📼','Daveigh Chase','competitor','Seven days. She is flexible about the well, not about the seven days.'],
 ['regan-macneil','Regan MacNeil','The Exorcist','🛏️','Linda Blair','competitor','Lovely girl. Very good neck.'],
 ['father-karras','Father Karras','The Exorcist','✝️','Jason Miller','survivor','Boxer, psychiatrist, priest. Tonight he needs all three.'],
 // ---- the Tequila bar
 ['large-marge','Large Marge','Pee-wee\'s Big Adventure','🚛','Alice Nunn','survivor','Picks up hitch-hikers on this very road. Ten years ago. Tonight.'],
 ['francis-buxton','Francis Buxton','Pee-wee\'s Big Adventure','🛁','Mark Holton','competitor','Rich boy, big bath, wants exactly one bicycle and it is not for sale.'],
 ['amazing-larry','Amazing Larry','Pee-wee\'s Big Adventure','🎨','Lou Cutell','scavenger','Sat at the back of the meeting with that hair and thought nobody would mention it.'],
 ['simone-diner','Simone','Pee-wee\'s Big Adventure','🗼','Diane Salinger','explorer','Waits tables under a dinosaur and dreams about Paris. Goes to Paris.'],
 // ---- The Real Housewives (Pump It Up)
 ['nene-leakes','NeNe Leakes','The Real Housewives','🍑','NeNe Leakes','competitor','Said what she said. Has not taken any of it back.'],
 ['sheree-whitfield','Shereé Whitfield','The Real Housewives','👗','Shereé Whitfield','competitor','A fashion show, a big house and one question for the party planner.'],
 ['kenya-moore','Kenya Moore','The Real Housewives','💃','Kenya Moore','explorer','Exits a party the way other people enter one.'],
 ['dorinda-medley','Dorinda Medley','The Real Housewives','🍸','Dorinda Medley','scavenger','Cooks, decorates, hosts. Will tell you exactly how she is doing.'],
 ['luann-de-lesseps','Countess Luann','The Real Housewives','👑','Luann de Lesseps','explorer','Etiquette, cabaret, a statement necklace. In that order.'],
 ['bethenny-frankel','Bethenny Frankel','The Real Housewives','🍹','Bethenny Frankel','competitor','Talks faster than the subtitles.'],
 ['karen-huger','Karen Huger','The Real Housewives','👒','Karen Huger','survivor','The Grande Dame. Find her if you can.'],
 ['heather-gay','Heather Gay','The Real Housewives','🧾','Heather Gay','scavenger','Has the receipts. All of them. In order.'],
 // ---- GUTS!
 ['mike-omalley','Mike O’Malley','Nickelodeon GUTS','🎙️','Mike O\'Malley','competitor','Host of the Extreme Arena. Everything he says has an exclamation mark and he means it.'],
 ['mo-quirk','Mo','Nickelodeon GUTS','🏁','Moira Quirk','explorer','The referee. Has the official results, the whistle and the only calm voice in the building.'],
 // ---- the Pokémon League
 ['lorelei','Lorelei','Pokémon','❄️','Lorelei (Pokémon)','survivor','First of the Elite Four. Brings her own weather.'],
 ['bruno-elite','Bruno','Pokémon','🥋','Bruno (Pokémon)','competitor','Trains with boulders. The boulders have asked for a day off.'],
 ['agatha-elite','Agatha','Pokémon','👻','Agatha (Pokémon)','scavenger','Knew Oak when he was handsome. Holds it against him.'],
 ['lance-dragon','Lance','Pokémon','🐉','Lance (Pokémon)','competitor','Dragon master. The cape is not optional and neither is the wind.'],
 ['giovanni','Giovanni','Pokémon','🐈','Giovanni (Pokémon)','scavenger','Gym leader by day, gang boss by slightly later in the day. The cat has better seats than you.'],
 ['lt-surge','Lt. Surge','Pokémon','🔌','Lt. Surge','competitor','Wired the whole gym himself. The bins are locked. Nobody knows why.'],
 ['sabrina-gym','Sabrina','Pokémon','🥄','Sabrina (Pokémon)','explorer','Knew you would pick her. Knew you would say that too.'],
 ['erika-gym','Erika','Pokémon','🌸','Erika (Pokémon)','explorer','Teaches flower arranging. Falls asleep during it.'],
 ['koga-gym','Koga','Pokémon','🥷','Koga (Pokémon)','survivor','Built invisible walls in his own gym. Walks into them too.'],
 ['blaine-gym','Blaine','Pokémon','🌋','Blaine (Pokémon)','scavenger','A quiz, a volcano and no hair. In that order.'],
 // ---- Heavy Metal: Louder Than Hell (the owner's own character sheet; no photo page)
 ['kings-daughter','The King’s Daughter','Heavy Metal','🤠','','survivor','Heir to nine kingdoms, very large hat, awesome boobage. Keeps score.',{hint:'Play Heavy Metal: Louder Than Hell, or visit Harry Canyon’s Cab, to recruit the King’s daughter and her major boobage.'}],
];
const NEW_CHARACTERS7=ROWS7.map(([id,name,source,icon,actor,perk,line,extra={}])=>({
 id,name,source,icon,actor,assetKey:'char:'+id,unlockAt:999,perkType:perk,perk:PERKS7[perk]||PERKS7.competitor,unlockPhrase:line,
 unlockHint:extra.hint||`Win minigames or visit a ${source} landmark to recruit ${name}.`
}));
const NEW_SOURCES7=['The Fresh Prince of Bel-Air','The Ring','The Exorcist','The Real Housewives','Heavy Metal'];// new names on the map (src/data/iconicPlaces.js)
Object.assign(exports,{NEW_CHARACTERS7,ROWS7,NEW_SOURCES7});
