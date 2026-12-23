// COMMERCIAL BREAKS for the game shows (owner, Dec 20): fake movie TRAILERS for other ShambConkins games (their Arcade art,
// clips of the CPU playing them when recorded, a trailer voice; some straight, some ironic: the Disney voice selling DOOM), The
// Price Is Right's own ads (src/data/tpirAds.js, their pictures and voices) and cross-promos (The Price Is Right in Millionaire's
// breaks read by its announcer, Millionaire in The Price Is Right's read by Regis). Played by src/engines/gameshow/commercials.js.
// Voices: assets/music/cm-<spot>-<n>.mp3 made FREE by tools/gameshow/commercial-voice.mjs (fish.audio s2.1-pro-free with the public
// voices below; Regis = the real-clip sample of src/data/regisVoice.js). Owner kept these five trailer voices (Dec 20).
const VOICES={
 don:{ref:'293265f383fa46e99a9a88d962c886c8',what:'Don LaFontaine "In a world..."'},
 trailer:{ref:'72bab2b1967544c09b4da4de6d51673b',what:'movie trailer guy'},
 disney:{ref:'deed219191ff443a9a7118a91e35760d',what:'Disney/DreamWorks TV spot'},
 creepy:{ref:'5d3e36762ccb4c1d8c6385e9baed695e',what:'creepy storyteller'},
 dark:{ref:'98544e744e754814a6aa22229f63f475',what:'dark horror narrator'},
 show:{ref:'c8bacb39cd624721b8638ed8f2ec773e',what:'the Wheel of Fortune announcer (Dec 23, src/data/patVoice.js)'},
 rich:{ref:'936d41f63e424e08bd4bcd1ff8523da4',what:'The Price Is Right announcer'},
 regis:{regis:'hype',what:'Regis (real-clip sample)'}};
// [id, game id (the Arcade game it sells), art (keyart slot), voice, music bed, [[line said, card text (null = a picture shot)]], tag line, rating]
// The last line is said over the logo. Card text = the big white words on black between pictures, like a real trailer.
// extra = {pin:[style,n]} pins one music piece; {music:'<key>'} = a recording of its own (assets/music/<key>.mp3) when it's in
const T=(id,game,art,voice,bed,lines,tag,rating='RATED SC',extra={})=>({id,kind:'trailer',game,art,voice,bed,lines,tag,rating,...extra});
const TRAILERS=[
 T('sotd','sean-of-the-dead','sean-of-the-dead','don','action',[["In a world... overrun by the dead...",'IN A WORLD...'],["one man... one pub... and one very loud jukebox.",null],["This Christmas, grab a cricket bat... and wait for all of this to blow over.",'THIS CHRISTMAS'],["Sean of the Dead.",null]],'GRAB A CRICKET BAT'),
 T('doom','doom','doom','disney','family',[["This holiday season... comes a heartwarming tale of one lonely marine...",null],["and all of his new little friends... from Hell!",'MAKE NEW FRIENDS'],["Learn to share! Learn to care! Learn to use a chainsaw!",null],["DOOM. Fun for the whole family!",null]],'NOW PLAYING IN YOUR ARCADE','RATED M FOR MOMMY'),
 T('warriors','warriors-brawl','warriors-brawl','trailer','action',[["Tonight... every gang in the city... is looking for nine men.",'TONIGHT'],["They have one night... to get home to Coney Island.",null],["Warriors... come out to play.",'COME OUT TO PLAY'],["The Warriors.",null]],'ONE NIGHT. ONE WAY HOME.','RATED SC',{pin:['action',1],music:'cm-warriors-score'}),
 T('sundown','sundown-showdown','sundown-showdown','don','action',[["In the old West... a bounty is a promise.",'IN THE OLD WEST'],["Two riders. One sunset. A whole lot of dynamite.",null],["This summer, the sun goes down... and so do the bad guys.",'THIS SUMMER'],["Sundown Showdown.",null]],'WANTED: DEAD OR ALIVE'),
 T('kart','rainbow-road-kart','kart','trailer','action',[["This summer... buckle up.",'BUCKLE UP'],["Bananas will be thrown. Friendships will end.",null],["Nobody... stays on Rainbow Road.",'NOBODY'],["Rainbow Road Kart.",null]],'RATED E FOR EVERYONE WHO STILL SPEAKS TO EACH OTHER','RATED E'),
 T('candy','candy-gumdrop-catch','candy','creepy','horror',[["Deep in the forest... there is a kingdom made of candy.",null],["Nobody who goes in... comes out the same.",'NOBODY COMES OUT'],["Lord Licorice... is waiting.",null],["Candy Land. Pick a card... if you dare.",null]],'PICK A CARD... IF YOU DARE','RATED R FOR SUGAR'),
 T('horde','living-dead-horde','living-dead-horde','dark','horror',[["They said the cabin was empty.",'THE CABIN WAS EMPTY'],["They said the book was just a book.",null],["They were wrong.",'THEY WERE WRONG'],["The Living Dead Horde. Don't play it alone.",null]],"DON'T PLAY IT ALONE"),
 T('bowling','kingpin-bowling','kingpin-bowling','don','action',[["In a world... where one man dared to throw... a perfect game.",'IN A WORLD...'],["Some men bowl for fun.",null],["Some men bowl... for redemption.",'FOR REDEMPTION'],["Kingpin Bowling.",null]],'ROLL WITH IT'),
 T('hole','paddys-hole','paddys-hole','dark','horror',[["It starts small.",'IT STARTS SMALL'],["It eats the toys. It eats the fruit.",null],["It eats... the whole pub.",'IT IS ALWAYS HUNGRY'],["Hole dot it.",null]],'IT IS ALWAYS HUNGRY'),
 T('fightnight','fight-night','fight-night','trailer','action',[["He came from nothing.",'HE CAME FROM NOTHING'],["He has one shot... and a very large man in his way.",null],["In the ring, nobody can hear your mother yelling.",'ONE SHOT'],["Fight Night.",null]],'DODGE. DUCK. DIP. PUNCH.'),
 T('boulder','raiders-ball-run','raiders-ball-run','disney','family',[["Grab your hat... and run!",null],["It's a big, round, rolling adventure for the whole family!",'ADVENTURE!'],["Watch out for snakes! Watch out for rats! Watch out for... everything!",null],["Boulder Run!",null]],'NOW PLAYING IN YOUR ARCADE','RATED PG FOR PEBBLES'),
 T('angry','angry-heads','angry-heads','don','action',[["In a world... where heads are flung from a giant slingshot...",'IN A WORLD...'],["at a fort full of pigs...",null],["nobody asked why.",'NOBODY ASKED WHY'],["Angry Heads.",null]],'NOW IN THEATERS'),
 T('flappy','flappy-disaster','flappy-disaster','creepy','horror',[["There was once a little bird... who just wanted to fly.",null],["But the pipes...",'THE PIPES'],["the pipes never end.",null],["Flappy Disaster. Tap... to survive.",null]],'TAP TO SURVIVE'),
 T('seanic','sonic3-zone1','sonic','disney','family',[["Gotta go fast? You gotta go... Seanic!",null],["Loops! Rings! A fox with three tails!",'LOOPS! RINGS!'],["It's the fastest family movie of the year!",null],["Seanic the Hedgehog!",null]],'NOW PLAYING IN YOUR ARCADE','RATED E'),
 T('mario','smb-world-1','smb','trailer','action',[["One plumber.",'ONE PLUMBER'],["Eight worlds. One very large turtle.",null],["This summer... the princess is in another castle.",'ANOTHER CASTLE'],["Super Mario Bros.",null]],'THE PRINCESS IS IN ANOTHER CASTLE','RATED E'),
 T('sog','broforce','broforce','trailer','action',[["This summer... freedom needs a few good bros.",'THIS SUMMER'],["Eight worlds. Fifteen guns. Zero exit strategy.",null],["When the going gets tough... the tough blow everything up.",'BLOW EVERYTHING UP'],["Sean of a Gun.",null]],'FREEDOM HAS A NEW FACE','RATED SC',{pin:['action',5]}),
 T('crappy','crappy-crush','crappy-crush','disney','family',[["Match three... and make some magic!",null],["A sweet, sweet adventure across seventy-two worlds!",'72 WORLDS!'],["The whole family will be crushing it!",null],["Crappy Crush!",null]],'GET CRUSHING','RATED E'),
 T('golf','happy-gilmore-golf','happy-gilmore-golf','creepy','horror',[["The windmill turns.",null],["The clown's mouth opens.",'THE CLOWN IS WAITING'],["Eighteen holes. Some of them... come back.",null],["Sitabout Mini Golf.",null]],'PAR FOR THE COURSE'),
 T('judgment','t800-scan-long','terminator','trailer','action',[["In nineteen ninety five, a machine was sent back.",'1995'],["It does not stop. It will not stop.",null],["Come with me... if you want to drive.",'IF YOU WANT TO DRIVE'],["Judgment Day Chase.",null]],'IT WILL NOT STOP'),
 T('beerpong','paddys-beer-pong','paddys-beer-pong','disney','family',[["Gather the whole family for Philadelphia's favorite game!",null],["It's beer pong... at Paddy's Pub!","AT PADDY'S PUB!"],["Bring it back! Bring it all the way back!",null],["Paddy's Beer Pong! Ages twenty-one and up. Ish.",null]],'AGES 21 AND UP. ISH.','RATED A FOR ALCOHOL'),
 T('pinball','black-sabbath-pinball','black-sabbath-pinball','dark','horror',[["Generals gathered in their masses...",null],["just like witches... at black masses.",'WAR PIGS'],["Three balls. One machine. No mercy.",null],["Black Sabbath Pinball.",null]],'TILT AT YOUR OWN RISK'),
 T('pacmaze','pac-maze-duel','pac-maze-duel','trailer','action',[["Four ghosts. One maze.",'ONE MAZE'],["And one very, very hungry hero.",null],["This summer... eat or be eaten.",'EAT OR BE EATEN'],["Pac-Maze.",null]],'WAKA WAKA','RATED E')];
// Cross-promos: the shows sell each other. show = where it airs.
const PROMOS=[
 {id:'promo-deal',kind:'promo',airs:['tpir','wm','wof','dv'],title:'DEAL OR NO DEAL',game:'deal-or-no-deal',art:'deal-or-no-deal',voice:'trailer',bed:'action',music:'deal-theme',lines:[["Twenty-six cases. One of them is worth a million dollars.",null],["One phone. One Banker. One question.",null],["Deal... or no deal? Mondays on channel four, and right here in the ShambConkins arcade!",null]],tag:'MONDAYS 8 PM · CHANNEL 4'},
 {id:'promo-tpir',kind:'promo',airs:['wm','wof','dv'],title:'THE PRICE IS RIGHT',game:'price-bid-off',art:'price-bid-off',voice:'rich',bed:'tpir',lines:[["Come on down! It's The Price Is Right!",null],["Cars! Trips! Plinko! The Big Wheel!",null],["Weekday mornings on channel two, and right here in the ShambConkins arcade!",null]],tag:'WEEKDAYS 9 AM · CHANNEL 2'},
 {id:'promo-wm',kind:'promo',airs:['tpir','wof','dv'],title:'WHO WANTS TO BE A MILLIONAIRE',game:'trivia-hardcore',art:'trivia-hardcore',scene:'wm',voice:'regis',bed:'wm',lines:[["Hi! I'm Regis Philbin.",null],["Fifteen questions. Three lifelines. One million dollars.",null],["Who Wants to Be a Millionaire! Watch it on channel seven, and play it right here in the ShambConkins arcade!",null]],tag:'WEEKNIGHTS · CHANNEL 7'},
 {id:'promo-wof',kind:'promo',airs:['tpir','wm','dv'],title:'WHEEL OF FORTUNE',game:'wheel-of-fortune',art:'wheel-of-fortune',scene:'wof',voice:'show',bed:'wof',lines:[["Wheel... of... Fortune!",null],["Pat Sajak! Vanna White! Spin the wheel, buy a vowel, and solve the puzzle!",null],["America's game. Weeknights on channel nine, and right here in the ShambConkins arcade!",null]],tag:'WEEKNIGHTS 7 PM · CHANNEL 9'}];
// Trailer music (bed action/family/horror): real recordings by Kevin MacLeod (incompetech.com), Creative Commons BY 4.0, cut
// to ~32 s by tools/gameshow/trailer-beds.py -> assets/music/cm-bed-<style>-<n>.mp3. [style, n, title, start second (null = auto)]
const BEDS=/*@@BEDS*/[["action",1,"Strength of the Titans",null],["action",2,"Gothamlicious",null],["action",3,"Take a Chance",0],["action",4,"Steel and Seething",null],["action",5,"Volatile Reaction",null],
 ["family",1,"Monkeys Spinning Monkeys",null],["family",2,"Frost Waltz (Alternate)",null],["family",3,"Gaslamp Funworks",null],["family",4,"Dreamy Flashback",null],
 ["horror",1,"Come Play with Me",null],["horror",2,"Reign Supreme",null],["horror",3,"Medusa",null],["horror",4,"Hush",null]]/*BEDS@@*/;
const bedCredit=(style,n)=>{const b=BEDS.find(x=>x[0]===style&&x[1]===n);return b?`Music: "${b[2]}" Kevin MacLeod (incompetech.com) CC BY 4.0`:'';};
const SPOTS=[...TRAILERS,...PROMOS];
const spotById=id=>SPOTS.find(x=>x.id===id)||null;
Object.assign(exports,{CM_BEDS:BEDS,bedCredit,CM_VOICES:VOICES,CM_TRAILERS:TRAILERS,CM_PROMOS:PROMOS,CM_SPOTS:SPOTS,spotById});
