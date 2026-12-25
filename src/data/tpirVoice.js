// THE PRICE IS RIGHT VOICES (owner, Nov 25: "generate all the voice lines needed for the price is right game... real clips from the show
// should take priority, but any spoken lines we don't have we can make"): every line the host says in the pricing games, made with
// fish.audio text-to-speech (free s2.1-pro-free model) in the owner's two picked voices: BOB = Bob Barker, the host; RICH = Rich Fields,
// the show's announcer (come on down, prize descriptions, a new car, the Showcase). Files: assets/music/tpir-v-<key>-<n>.mp3 (n = take),
// made by tools/gameshow/tpir-voice.mjs from this list (it only makes the missing ones). The game: ST.createShowSound().speak(text)
// plays the line whose `match` is the host's speech-bubble text (exact after lowercasing and dropping punctuation, or a RegExp for lines
// with a price or a guest's name in them: those say the part without it). A real recording under the old voice keys (say-*) comes first.
// Row: [key, voice, spoken text, match (string|RegExp|null = only played by key), games (kinds; '*' = every pricing game), takes]
const SP=require("src/data/showPrizes.js");
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const BOB='bob',RICH='rich';
const VOICE_MODELS={bob:'ee1f42380e6643059268337f63986907',rich:'936d41f63e424e08bd4bcd1ff8523da4'};
const ALL='*';
// the people the game usually calls by name (the players' default names): their own lines with the name in them
const NAMED=['Sean','Amber'];
const LINES=[
 // ---- the old voice keys (say-*): played by key from the games; v-<key> is the generated stand-in when no real recording is in
 ['say-come-on-down',RICH,'Come on down!',null,ALL,3],
 ['say-next-contestant',RICH,'Come on down! You\'re the next contestant on The Price Is Right!',null,ALL,2],
 ['say-actual-retail-price',BOB,'The actual retail price is...','The actual retail price is...',ALL,2],
 ['say-higher',BOB,'Higher!',null,ALL,3],['say-lower',BOB,'Lower!',null,ALL,3],
 ['say-new-car',RICH,'A new car!',null,ALL,3],
 ['say-winner',BOB,'Congratulations! You won!',null,ALL,2],
 ['say-sorry',BOB,'Oh, I\'m sorry.',null,ALL,2],
 ['say-showcase',RICH,'It\'s time for the Showcase!',null,ALL,1],
 ['say-pet-population',BOB,'Help control the pet population. Have your pets spayed or neutered. Bye-bye, everybody!',null,ALL,1],
 // ---- "let's play" per game (the title card of the pricingKit games; Plinko/Big Wheel/Cliff Hangers/Clock open with their own lines)
 ['lets-range',BOB,'Let\'s play the Range Game!',null,['range'],1],['lets-safe',BOB,'Let\'s play Safe Crackers!',null,['safe'],1],
 ['lets-race',BOB,'Let\'s play the Race Game!',null,['race'],1],['lets-punch',BOB,'Let\'s play Punch-a-Bunch!',null,['punch'],1],
 ['lets-row',BOB,'Let\'s play The Price Is Right!',null,['row'],1],
 // ---- Plinko
 ['plinko-intro-1',BOB,'Here\'s a game a whole lot of people love to watch...','Here\'s a game a whole lot of people love to watch...',['plinko'],1],
 ['plinko-intro-2',BOB,'It\'s Plinko!','It\'s PLINKO!',['plinko'],1],
 ['plinko-price',BOB,'One digit in each price is right. Pick the right one and win a Plinko chip!','One digit in each price is right. Pick the right one and win a Plinko chip!',['plinko'],1],
 ['plinko-drop',BOB,'Drag it along the top and let it go. Right down the middle is ten thousand dollars!','Drag it along the top and let it go. Right down the middle is ten thousand dollars!',['plinko'],1],
 ['plinko-big',BOB,'Ten thousand dollars!','TEN THOUSAND DOLLARS!',['plinko'],2],
 ['plinko-zero',BOB,'Ohhh, nothing on that one.','Ohhh, nothing on that one.',['plinko'],2],
 ['plinko-won',BOB,'You did it! Congratulations!',/^You won \$/i,['plinko'],1],
 ['plinko-none',BOB,'Oh, I\'m sorry. Better luck next time.','Oh, I\'m sorry. Better luck next time.',['plinko','wheel','cliff','clock'],1],
 // ---- The Big Wheel
 ['wheel-intro',BOB,'Time to spin the Big Wheel! Closest to a dollar without going over wins.','Time to spin the big wheel! Closest to a dollar without going over wins.',['wheel'],1],
 ['wheel-around',BOB,'Ooh, it has to go all the way around! Spin it again.','Ooh, it has to go all the way around! Spin it again.',['wheel'],1],
 ['wheel-again',BOB,'Do you want to spin again?',/! Do you want to spin again\?$/i,['wheel'],2],
 ['wheel-dollar',BOB,'A dollar! You win a thousand dollars!','A DOLLAR! You win a thousand dollars!',['wheel'],1],
 ['wheel-over',BOB,'Oh, you went over. I\'m sorry.','Oh, you went over. I\'m sorry.',['wheel'],2],
 ['wheel-wow',BOB,'Unbelievable!','Unbelievable!',['wheel'],2],
 ['wheel-showcase',BOB,'You\'re going to the Showcase!',/, you're going to the Showcase!$/i,['wheel'],1],
 // ---- Cliff Hangers
 ['cliff-rules',BOB,'For every dollar you\'re off, our mountain climber takes one step. Twenty-five steps are safe... one more and he goes right over the cliff!','For every dollar you\'re off, our mountain climber takes one step. Twenty-five steps are safe... one more and he goes right over the cliff!',['cliff'],1],
 ['cliff-cost',BOB,'What do you think it costs?',/What do you think it costs\?$/i,['cliff'],1],
 ['cliff-toes',BOB,'He\'s hanging on by his toenails!','He\'s hanging on by his toenails!',['cliff'],2],
 ['cliff-fell',BOB,'Oh, I\'m sorry. He took a tumble!','Oh, I\'m sorry. He took a tumble!',['cliff'],1],
 // ---- The Clock Game
 ['clock-rules',BOB,'Thirty seconds to price both prizes. Call out a price, I\'ll tell you higher or lower. Win them both, and there\'s a thousand dollars more!','Thirty seconds to price both prizes. Call out a price, I\'ll tell you higher or lower. Win them both and there\'s a thousand dollars more!',['clock'],1],
 ['clock-both',BOB,'You beat the clock! And that\'s a thousand dollars more!','You beat the clock! And that\'s a thousand dollars more!',['clock'],1],
 // ---- the Range Game
 ['range-intro-1',BOB,'The range finder is fifteen hundred dollars wide. It rises up a six thousand dollar price range...','The range finder is $1,500 wide. It rises up a $6,000 price range…',['range'],1],
 ['range-intro-2',BOB,'...and you get ONE chance to stop it. If the actual retail price is inside, you win!','…and you get ONE chance to stop it. If the actual retail price is inside, you win!',['range'],1],
 ['range-see',BOB,'Let\'s see if the actual retail price is in your range...','Let\'s see if the actual retail price is in your range…',['range'],1],
 // ---- Safe Crackers
 ['lets-hilo',BOB,"Let's play Hi-Lo!",null,['hilo'],1],
 ['hilo-intro-1',BOB,"Here are six grocery items. Three of them cost more than the other three.","Here are six grocery items. Three of them cost more than the other three.",['hilo'],1],
 ['hilo-intro-2',BOB,"Put the three most expensive ones up on the HI shelf, and you win!","Put the three most expensive ones up on the HI shelf, and you win!",['hilo'],1],
 ['hilo-pick',BOB,"Pick the three most expensive groceries and move them up to the HI shelf.","Pick the three most expensive groceries and move them up to the HI shelf.",['hilo'],1],
 ['hilo-see',BOB,"Let's see the prices on the HI shelf!","Let's see the prices on the HI shelf!",['hilo'],1],
 ['lets-strikes',BOB,"Let's play Three Strikes!",null,['strikes'],1],
 ['strikes-intro-1',BOB,"We're playing for a new car! Its price has five different digits.","We're playing for a new car! Its price has five different digits.",['strikes'],1],
 ['strikes-intro-2',BOB,"Draw the numbers, put them in the right place, and don't get three strikes!","Draw the numbers, put them in the right place, and don't get three strikes!",['strikes'],1],
 ['strikes-draw',BOB,"Draw a chip from the bag. If it's a number, tell me where it goes in the price!","Draw a chip from the bag. If it's a number, tell me where it goes in the price!",['strikes'],1],
 ['strikes-again',BOB,"Draw again.","Draw again.",['strikes'],1],
 ['strikes-back',BOB,"No! It goes back in the bag.","No! It goes back in the bag.",['strikes'],1],
 ['strikes-n0',BOB,"A 0! Where does it go?","A 0! Where does it go?",['strikes'],1],
 ['strikes-n1',BOB,"A 1! Where does it go?","A 1! Where does it go?",['strikes'],1],
 ['strikes-n2',BOB,"A 2! Where does it go?","A 2! Where does it go?",['strikes'],1],
 ['strikes-n3',BOB,"A 3! Where does it go?","A 3! Where does it go?",['strikes'],1],
 ['strikes-n4',BOB,"A 4! Where does it go?","A 4! Where does it go?",['strikes'],1],
 ['strikes-n5',BOB,"A 5! Where does it go?","A 5! Where does it go?",['strikes'],1],
 ['strikes-n6',BOB,"A 6! Where does it go?","A 6! Where does it go?",['strikes'],1],
 ['strikes-n7',BOB,"A 7! Where does it go?","A 7! Where does it go?",['strikes'],1],
 ['strikes-n8',BOB,"An 8! Where does it go?","An 8! Where does it go?",['strikes'],1],
 ['strikes-n9',BOB,"A 9! Where does it go?","A 9! Where does it go?",['strikes'],1],
 ['lets-hole',BOB,"Let's play Hole in One!",null,['hole'],1],
 ['hole-intro-1',BOB,"We're playing for a new car, on the putting green!","We're playing for a new car, on the putting green!",['hole'],1],
 ['hole-intro-2',BOB,"Get the groceries in order to putt from closer. Sink it in one or two, and the car is yours!","Get the groceries in order to putt from closer. Sink it in one or two, and the car is yours!",['hole'],1],
 ['hole-order',BOB,"Put the groceries in order, from the cheapest to the most expensive. The more you get right, the closer you putt!","Put the groceries in order, from the cheapest to the most expensive. The more you get right, the closer you putt!",['hole'],1],
 ['hole-see',BOB,"Let's see the prices!","Let's see the prices!",['hole'],1],
 ['lets-squeeze',BOB,"Let's play Squeeze Play!",null,['squeeze'],1],
 ['squeeze-l1',BOB,"Pull out one of the three middle numbers, and squeeze the rest together. If it's the price, you win!","Pull out one of the three middle numbers, and squeeze the rest together. If it's the price, you win!",['squeeze'],1],
 ['squeeze-l2',BOB,"Let's squeeze it!","Let's squeeze it!",['squeeze'],1],
 ['squeeze-l3',BOB,"This price has one number too many!","This price has one number too many!",['squeeze'],1],
 ['squeeze-l4',BOB,"Take out the right one, and you win!","Take out the right one, and you win!",['squeeze'],1],
 ['lets-switch',BOB,"Let's play Switch?!",null,['switch'],1],
 ['switch-l1',BOB,"Here are two prizes and two prices. Keep them where they are, or switch them?","Here are two prizes and two prices. Keep them where they are, or switch them?",['switch'],1],
 ['switch-l2',BOB,"Switch them!","Switch them!",['switch'],1],
 ['switch-l3',BOB,"You're keeping them.","You're keeping them.",['switch'],1],
 ['switch-l4',BOB,"Let's see if you were right!","Let's see if you were right!",['switch'],1],
 ['switch-l5',BOB,"Two prizes, two prices.","Two prizes, two prices.",['switch'],1],
 ['switch-l6',BOB,"Are the prices on the right prizes, or should you switch them?","Are the prices on the right prizes, or should you switch them?",['switch'],1],
 ['lets-bonkers',BOB,"Let's play Bonkers!",null,['bonkers'],1],
 ['bonkers-l1',BOB,"Every number on the board is wrong! Put a paddle above it if the real number is higher, below it if it's lower.","Every number on the board is wrong! Put a paddle above it if the real number is higher, below it if it's lower.",['bonkers'],1],
 ['bonkers-l2',BOB,"Then hit the button! You have thirty seconds.","Then hit the button! You have thirty seconds.",['bonkers'],1],
 ['bonkers-l3',BOB,"Let's go bonkers!","Let's go bonkers!",['bonkers'],1],
 ['bonkers-l4',BOB,"Every digit is wrong: is the real one higher or lower? You have thirty seconds!","Every digit is wrong: is the real one higher or lower? You have thirty seconds!",['bonkers'],1],
 ['lets-lucky',BOB,"Let's play Lucky Seven!",null,['lucky'],1],
 ['lucky-l1',BOB,"Here's seven dollars. Call each number in the price: every number you're off costs you a dollar!","Here's seven dollars. Call each number in the price: every number you're off costs you a dollar!",['lucky'],1],
 ['lucky-l2',BOB,"We're playing for a new car, and you get seven dollars to do it!","We're playing for a new car, and you get seven dollars to do it!",['lucky'],1],
 ['lucky-l3',BOB,"Keep at least one of them and the car is yours!","Keep at least one of them and the car is yours!",['lucky'],1],
 ['lets-shell',BOB,"Let's play the Shell Game!",null,['shell'],1],
 ['shell-l1',BOB,"The ball is under one of these shells. Earn chips by pricing these small prizes: is the price higher or lower?","The ball is under one of these shells. Earn chips by pricing these small prizes: is the price higher or lower?",['shell'],1],
 ['shell-l2',BOB,"Let's lift the shells!","Let's lift the shells!",['shell'],1],
 ['shell-l3',BOB,"Somewhere under these shells is a ball.","Somewhere under these shells is a ball.",['shell'],1],
 ['shell-l4',BOB,"Find it, and you win!","Find it, and you win!",['shell'],1],
 ['lets-grocery',BOB,"Let's play the Grocery Game!",null,['grocery'],1],
 ['grocery-l1',BOB,"Ring up between twenty and twenty-two dollars of groceries, and you win! Go over, and you lose.","Ring up between twenty and twenty-two dollars of groceries, and you win! Go over, and you lose.",['grocery'],1],
 ['grocery-l2',BOB,"Welcome to the checkout!","Welcome to the checkout!",['grocery'],1],
 ['grocery-l3',BOB,"Twenty to twenty-two dollars wins. Over twenty-two, you lose!","Twenty to twenty-two dollars wins. Over twenty-two, you lose!",['grocery'],1],
 ['lets-ten',BOB,"Let's play Ten Chances!",null,['ten'],1],
 ['ten-l1',BOB,"Ten chances to win all three prizes! Make each price from the digits underneath it.","Ten chances to win all three prizes! Make each price from the digits underneath it.",['ten'],1],
 ['ten-l2',BOB,"We're playing for three prizes, and one of them is a new car!","We're playing for three prizes, and one of them is a new car!",['ten'],1],
 ['ten-l3',BOB,"You have ten chances to win them all.","You have ten chances to win them all.",['ten'],1],
 ['lets-path',BOB,"Let's play Pathfinder!",null,['path'],1],
 ['path-l1',BOB,"The price of the car is a path on the floor. Each number is right next to the last one. Find the path!","The price of the car is a path on the floor. Each number is right next to the last one. Find the path!",['path'],1],
 ['path-l2',BOB,"Which is the right price?","Which is the right price?",['path'],1],
 ['path-l3',BOB,"We're playing for a new car!","We're playing for a new car!",['path','cover','anynum','dicegame','moneygame'],1],
 ['path-l4',BOB,"Its price is hidden on this floor. Find the path, one step at a time!","Its price is hidden on this floor. Find the path, one step at a time!",['path'],1],
 ['lets-cover',BOB,"Let's play Cover Up!",null,['cover'],1],
 ['cover-l1',BOB,"This price is wrong. Every single number in it! Cover them up with the right ones.","This price is wrong. Every single number in it! Cover them up with the right ones.",['cover'],1],
 ['cover-l2',BOB,"Let's see how many are right...","Let's see how many are right…",['cover'],1],
 ['cover-l3',BOB,"One of those is right! Now change the others.","One of those is right! Now change the others.",['cover'],1],
 ['cover-l4',BOB,"You keep those. Now change the others.","You keep those. Now change the others.",['cover'],1],
 ['lets-golden',BOB,"Let's play Golden Road!",null,['golden'],1],
 ['golden-l1',BOB,"Take a walk with me down the Golden Road!","Take a walk with me down the Golden Road!",['golden'],1],
 ['golden-l2',BOB,"One number is missing from this price. It's in the price before it. Which one is it?","One number is missing from this price. It's in the price before it. Which one is it?",['golden'],1],
 ['golden-l3',BOB,"And at the end of the Golden Road: a new car! Which number is missing?","And at the end of the Golden Road: a new car! Which number is missing?",['golden'],1],
 ['golden-l4',BOB,"Is that the price?","Is that the price?",['golden'],1],
 ['lets-anynum',BOB,"Let's play Any Number!",null,['anynum'],1],
 ['anynum-l1',BOB,"A car, a prize, and a piggy bank. Every number from zero to nine is up there once. Call any number!","A car, a prize, and a piggy bank. Every number from zero to nine is up there once. Call any number!",['anynum'],1],
 ['lets-dicegame',BOB,"Let's play the Dice Game!",null,['dicegame'],1],
 ['dicegame-l1',BOB,"The first number is up there. Roll a die for each of the others: every one is between one and six.","The first number is up there. Roll a die for each of the others: every one is between one and six.",['dicegame'],1],
 ['dicegame-l2',BOB,"Now tell me: is the real number higher or lower?","Now tell me: is the real number higher or lower?",['dicegame'],1],
 ['lets-moneygame',BOB,"Let's play the Money Game!",null,['moneygame'],1],
 ['moneygame-l1',BOB,"Find the first two numbers in the price, and the last two. Every wrong one is money in your pocket. But only four!","Find the first two numbers in the price, and the last two. Every wrong one is money in your pocket. But only four!",['moneygame'],1],
 ['ten-car',BOB,"Now for the car!","Now for the car!",['ten'],1],
 ['ten-next',BOB,"On to the next prize!","On to the next prize!",['ten'],1],
 ['shell-free',BOB,"No chips, but I'll give you one free pick!","No chips, but I'll give you one free pick!",['shell'],1],
 ['safe-intro-1',BOB,'Two prizes are going into our safe...','Two prizes are going into our safe…',['safe'],1],
 ['safe-intro-2',BOB,'The combination is the price of the smaller one. Three different digits, one try!','The combination is the price of the smaller one. Three different digits, one try!',['safe'],1],
 ['safe-digits',BOB,'Here are your three digits. Use each one once. You get one try!','Here are your three digits. Use each one once. You get one try!',['safe'],1],
 ['safe-try',BOB,'Let\'s try it...','Let\'s try it…',['safe'],1],
 // ---- the Race Game
 ['race-intro-1',BOB,'Four prizes, four price tags, and forty-five seconds on the clock...','Four prizes, four price tags, and 45 seconds on the clock…',['race'],1],
 ['race-intro-2',BOB,'Pull the lever and the board lights up how many are right. Keep going until you get all four!','Pull the lever and the board lights up how many are right. Keep going until you get all four!',['race'],1],
 ['race-go',BOB,'Four prizes, four price tags, forty-five seconds. Tag them all, pull the lever, and see how many are right!','Four prizes, four price tags, 45 seconds. Tag them all, pull the lever, and see how many are right!',['race'],1],
 // ---- Punch-a-Bunch
 ['punch-intro-1',BOB,'Fifty holes, and one of them is worth twenty-five thousand dollars!','Fifty holes, and one of them is worth $25,000!',['punch'],1],
 ['punch-intro-2',BOB,'Every price you call right, higher or lower, is a punch. Keep what you find, or throw it away and punch again!','Every price you call right, higher or lower, is a punch. Keep what you find, or throw it away and punch again!',['punch'],1],
 ['punch-rules',BOB,'Four prizes. Tell me if the real price is higher or lower, and every right answer is a punch!','Four prizes. Tell me if the real price is higher or lower, and every right answer is a punch!',['punch'],1],
 ['punch-hilo',BOB,'Is it higher, or lower?',/: is it higher or lower than /i,['punch'],2],
 ['punch-earned-1',BOB,'You\'ve earned one punch! Pick a hole, any hole!','You\'ve earned 1 punch! Pick a hole, any hole!',['punch'],1],
 ['punch-earned-2',BOB,'You\'ve earned two punches! Pick a hole, any hole!','You\'ve earned 2 punches! Pick a hole, any hole!',['punch'],1],
 ['punch-earned-3',BOB,'You\'ve earned three punches! Pick a hole, any hole!','You\'ve earned 3 punches! Pick a hole, any hole!',['punch'],1],
 ['punch-earned-4',BOB,'You\'ve earned four punches! Pick a hole, any hole!','You\'ve earned 4 punches! Pick a hole, any hole!',['punch'],1],
 ['punch-keep',BOB,'Keep it, or throw it away and punch again?',/! Keep it, or throw it away and punch again\?$/i,['punch'],2],
 ['punch-last',BOB,'That was your last punch!',/^That was your last punch/i,['punch'],1],
 ['punch-trash',BOB,'Into the trash it goes! Punch again!','Into the trash it goes! Punch again!',['punch'],2],
 // ---- Contestants' Row
 ['row-first',BOB,'Here\'s the first item up for bids!','Here\'s the first item up for bids!',['row'],1],
 ['row-next',BOB,'Here\'s the next item up for bids!','Here\'s the next item up for bids!',['row'],1],
 ['row-bid',BOB,'What\'s your bid?',/, what's your bid\?$/i,['row'],3],
 ['row-up',BOB,'Come on up here!',/, come on up here!$/i,['row'],2],
 ['row-over',BOB,'Everybody\'s over! You\'ll all have to bid again.',null,['row'],1],
 ['row-perfect',BOB,'A perfect bid! That\'s five hundred dollars more!',null,['row'],1],
];
// the commercials' announcer lines (src/data/tpirAds.js) that aren't listed above
for(const a of require("src/data/tpirAds.js").ADS)a[4].forEach((t,n)=>{const k=`ep-ad-${a[0]}-${n+1}`;if(!LINES.some(l=>l[0]===k))LINES.push([k,RICH,t,t,['episode'],1]);});
// with the players' names (exact text wins over the generic version above)
for(const n of NAMED){const k=n.toLowerCase();
 LINES.push([`row-bid-${k}`,BOB,`${n}, what's your bid?`,`${n}, what's your bid?`,['row'],1],[`row-up-${k}`,BOB,`${n}, come on up here!`,`${n}, come on up here!`,['row'],1],
  [`down-${k}`,RICH,`${n}, come on down!`,null,['row','plinko'],1],[`wheel-showcase-${k}`,BOB,`${n}, you're going to the Showcase!`,`${n}, you're going to the Showcase!`,['wheel'],1]);}
// the prizes: the announcer presents each one on Contestants' Row ("It's a ...!"), the host names the grand prizes in the Range Game
// and Cliff Hangers (the text is built exactly the way those games build their bubbles)
// the article the announcer puts before a prize: none for 'two kayaks', 'his and hers...', '6 rolls'; 'an' before a vowel sound
const PLURAL=/\b(AirPods|boots|shoes|pillows|headphones|earbuds|sunglasses|stools|jackets|watches|dumbbells|film|batteries|towels|coats|kayaks|bikes|clubs|crayons|cookies|wipes|beans|crackers|oats|bars|chairs|beds|snowmobiles|bottles|cans|jars|rolls|boxes|packs|pods|capsules|toys)\b/i,
 KIT=/\b(set|kit|combo|bag|bed|table|machine|cabinet|system|pack|package|tracker|tree|brush|hoop)\b/i;
const art=n=>/^(a|an|the|two|three|four|five|six|his|her|pair|\d)[ -]/i.test(n)||/^\d/.test(n)||(PLURAL.test(n)&&!KIT.test(n))?n:(/^(?:[aeio]|u(?!ni|s[aeiou])|hono|heir|LG|MX|F-|S2|RZR|NFL|NBA|R2|Xbox)/i.test(n)?'an ':'a ')+n;
// "It's a ...!": the announcer presents a prize (Contestants' Row, the episode's prizes and showcases): one line per catalog prize
for(const [id,name] of [...SP.BID_PRIZES,...SP.MID_PRIZES,...SP.GRAND_PRIZES,...SP.CARS,...SP.TRIPS,...SP.BIG])LINES.push([`its-${id}`,RICH,`It's ${art(name)}!`,`It's ${art(name)}!`,['prize'],1]);
// PRIZE NAMES IN THE HOST'S SENTENCES (owner, Nov 26: hundreds of prizes): a bubble with a prize name in it is said in pieces, the host's
// words around it (p-*) + the name on its own (pn-<id>), played back to back (stage.js speak -> partsFor). One clip per prize instead of
// one per sentence and prize (Safe Crackers alone would need thousands).
for(const [id,name] of [...SP.PRIZES,...SP.MID_PRIZES,...SP.GRAND_PRIZES,...SP.CARS,...SP.TRIPS,...SP.BIG,...SP.BID_PRIZES])LINES.push([`pn-${id}`,BOB,`${name}.`,null,['prize'],1]);
LINES.push(['p-safe-in',BOB,'In the safe...',null,['safe'],1],['p-and',BOB,'and...',null,ALL,1],['p-safe-combo',BOB,'The combination is the price of the...',null,['safe'],1],
 ['p-range-for',BOB,'You\'re playing for...',null,['range'],1],['p-range-rest',BOB,'The range finder covers fifteen hundred dollars. Stop it when you think the price is inside.',null,['range'],1],
 ['p-cliff-won',BOB,'He made it! You win...',null,['cliff'],1],['p-cliff-first',BOB,'First prize...',null,['cliff'],1],['p-cliff-next',BOB,'Next...',null,['cliff'],1],['p-cliff-last',BOB,'Last one...',null,['cliff'],1]);
// ---- THE EPISODE (owner, Nov 26: a whole show like the real one, src/engines/tpir/episode.js): the open, the host's entrance and banter,
// the commercial break, the Showcase, the family, the sign-off, the credits. Said in the bubble text exactly (match = text).
LINES.push(
 ['ep-intro-1',RICH,"Here it comes! From Hollywood, California! The Price Is Right!","Here it comes! From Hollywood, California! The Price Is Right!",['episode'],1],
 ['ep-first-four',RICH,"You're the first four contestants on The Price Is Right!","You're the first four contestants on The Price Is Right!",['episode'],1],
 ['ep-star',RICH,"And now, here's the star of our show... Bob Barker!","And now, here's the star of our show... Bob Barker!",['episode'],1],
 ['ep-welcome-1',BOB,"Thank you, thank you! Hello everybody, and welcome to The Price Is Right!","Thank you, thank you! Hello everybody, and welcome to The Price Is Right!",['episode'],1],
 ['ep-welcome-2',BOB,"Thank you very much! Hi everybody! Welcome to The Price Is Right!","Thank you very much! Hi everybody! Welcome to The Price Is Right!",['episode'],1],
 ['ep-welcome-3',BOB,"Thank you! Oh, what a nice welcome. Welcome to The Price Is Right!","Thank you! Oh, what a nice welcome. Welcome to The Price Is Right!",['episode'],1],
 ['ep-welcome-tail',BOB,"We have a lot of prizes to give away today, so let's get right to it!","We have a lot of prizes to give away today, so let's get right to it!",['episode'],1],
 ['ep-ann-banter-1',RICH,"Bob, you look fantastic today!","Bob, you look fantastic today!",['episode'],1],
 ['ep-host-banter-1',BOB,"Thank you. I've been told it's the lighting.","Thank you. I've been told it's the lighting.",['episode'],1],
 ['ep-ann-banter-2',RICH,"Great crowd today, Bob!","Great crowd today, Bob!",['episode'],1],
 ['ep-host-banter-2',BOB,"They sure are. Some of them have been waiting outside since four in the morning!","They sure are. Some of them have been waiting outside since four in the morning!",['episode'],1],
 ['ep-ann-banter-3',RICH,"Bob, I brought you a little something.","Bob, I brought you a little something.",['episode'],1],
 ['ep-host-banter-3',BOB,"Is it a new car? ... It's not a new car.","Is it a new car? ... It's not a new car.",['episode'],1],
 ['ep-come-up-1',BOB,"Come on up here!","Come on up here!",['episode'],1],
 ['ep-come-up-2',BOB,"Come on up and join me!","Come on up and join me!",['episode'],1],
 ['ep-come-up-3',BOB,"Come on up!","Come on up!",['episode'],1],
// bridges between the parts of the episode (owner, Dec 9: run on like one show, more banter between the parts)
 ['ep-bridge-row-1',BOB,"Let's fill that empty spot on Contestants' Row!","Let's fill that empty spot on Contestants' Row!",['episode'],1],
 ['ep-bridge-row-2',BOB,"And now, let's call down another contestant!","And now, let's call down another contestant!",['episode'],1],
 ['ep-bridge-row-3',BOB,"Let's get somebody else down here to play!","Let's get somebody else down here to play!",['episode'],1],
 ['ep-bridge-row-4',BOB,"We have another spot open on Contestants' Row!","We have another spot open on Contestants' Row!",['episode'],1],
 ['ep-bridge-game-1',BOB,"Let's see what you're going to play for!","Let's see what you're going to play for!",['episode'],1],
 ['ep-bridge-game-2',BOB,"Stand right here with me, and let's play a game!","Stand right here with me, and let's play a game!",['episode'],1],
 ['ep-bridge-game-3',BOB,"Good luck! Here's your pricing game.","Good luck! Here's your pricing game.",['episode'],1],
 ['ep-bridge-won-1',BOB,"Congratulations! Wasn't that exciting?","Congratulations! Wasn't that exciting?",['episode'],1],
 ['ep-bridge-won-2',BOB,"What a winner! Let's hear it for our contestant!","What a winner! Let's hear it for our contestant!",['episode'],1],
 ['ep-bridge-lost-1',BOB,"Oh, so close! But you still have a chance at the Big Wheel.","Oh, so close! But you still have a chance at the Big Wheel.",['episode'],1],
 ['ep-bridge-lost-2',BOB,"Don't go far: you'll be back to spin the wheel!","Don't go far: you'll be back to spin the wheel!",['episode'],1],
 ['ep-bridge-wheel-1',BOB,"It's time for the Showcase Showdown! Let's spin the Big Wheel!","It's time for the Showcase Showdown! Let's spin the Big Wheel!",['episode'],1],
 ['ep-bridge-wheel-2',BOB,"Our contestants are going to spin the wheel for a place in the Showcase!","Our contestants are going to spin the wheel for a place in the Showcase!",['episode'],1],
 ['ep-bridge-showcase-1',BOB,"And now, it's time for our Showcase!","And now, it's time for our Showcase!",['episode'],1],
 ['ep-bridge-showcase-2',BOB,"Here are our two big winners. Let's play the Showcase!","Here are our two big winners. Let's play the Showcase!",['episode'],1],
 ['ep-hi-1',BOB,"Hi! How are you? Where are you from?","Hi! How are you? Where are you from?",['episode'],1],
 ['ep-hi-2',BOB,"Hello! Tell everybody where you're from.","Hello! Tell everybody where you're from.",['episode'],1],
 ['ep-hi-3',BOB,"Hi there! And where are you from?","Hi there! And where are you from?",['episode'],1],
 ['ep-p-banter-1',BOB,"I understand you brought your whole family with you today.","I understand you brought your whole family with you today.",['episode'],1],
 ['ep-p-banter-2',BOB,"I like your T-shirt!","I like your T-shirt!",['episode'],1],
 ['ep-p-banter-3',BOB,"You look like you've been waiting your whole life for this!","You look like you've been waiting your whole life for this!",['episode'],1],
 ['ep-p-banter-4',BOB,"Are you nervous? Don't be nervous. It's only money.","Are you nervous? Don't be nervous. It's only money.",['episode'],1],
 ['ep-p-banter-5',BOB,"You were jumping so high, I thought you'd hit the lights!","You were jumping so high, I thought you'd hit the lights!",['episode'],1],
 ['ep-p-banter-6',BOB,"Well, it's nice to have you here.","Well, it's nice to have you here.",['episode'],1],
 ['ep-break-1',BOB,"Stay with us! We'll be right back after this.","Stay with us! We'll be right back after this.",['episode'],1],
 ['ep-break-2',BOB,"Don't go away! We'll be right back.","Don't go away! We'll be right back.",['episode'],1],
 ['ep-back',BOB,"Welcome back to The Price Is Right!","Welcome back to The Price Is Right!",['episode'],1],
 ['ep-ad-fightmilk-1',RICH,"Are you a bodyguard? Do you want to fight like a crow?","Are you a bodyguard? Do you want to fight like a crow?",['episode'],1],
 ['ep-ad-fightmilk-2',RICH,"Fight Milk! The first alcoholic, dairy based protein drink, for bodyguards, by bodyguards.","Fight Milk! The first alcoholic, dairy based protein drink, for bodyguards, by bodyguards.",['episode'],1],
 ['ep-ad-fightmilk-3',RICH,"Available today, at your local store. Look in the aisle where you buy your milk!","Available today, at your local store. Look in the aisle where you buy your milk!",['episode'],1],
 ['ep-ad-brawndo-1',RICH,"Brawndo! The Thirst Mutilator!","Brawndo! The Thirst Mutilator!",['episode'],1],
 ['ep-ad-brawndo-2',RICH,"It's got what plants crave. It's got electrolytes!","It's got what plants crave. It's got electrolytes!",['episode'],1],
 ['ep-ad-brawndo-3',RICH,"Brawndo. Available today, at your local store!","Brawndo. Available today, at your local store!",['episode'],1],
 ['ep-ad-rumham-1',RICH,"Planning a day at the beach? Don't forget the Rum Ham!","Planning a day at the beach? Don't forget the Rum Ham!",['episode'],1],
 ['ep-ad-rumham-2',RICH,"A whole ham, soaked in a bath of rum. It's a meal and a party, all in one!","A whole ham, soaked in a bath of rum. It's a meal and a party, all in one!",['episode'],1],
 ['ep-ad-rumham-3',RICH,"Rum Ham! Available today, at Paddy's Pub. Look in the aisle where you buy your ham.","Rum Ham! Available today, at Paddy's Pub. Look in the aisle where you buy your ham.",['episode'],1],
 ['ep-ad-kittenmittens-1',RICH,"Is your cat making too much noise all the time? Is your cat stomping around, driving you crazy?","Is your cat making too much noise all the time? Is your cat stomping around, driving you crazy?",['episode'],1],
 ['ep-ad-kittenmittens-2',RICH,"Try Kitten Mittens! The mittens for your cat's paws. Your cat will be silent, and look ridiculous!","Try Kitten Mittens! The mittens for your cat's paws. Your cat will be silent, and look ridiculous!",['episode'],1],
 ['ep-ad-kittenmittens-3',RICH,"Kitten Mittens! Available today, at Paddy's Pub.","Kitten Mittens! Available today, at Paddy's Pub.",['episode'],1],
 ['ep-ad-happyfunball-1',RICH,"It's Happy Fun Ball! The toy sensation that's sweeping the nation!","It's Happy Fun Ball! The toy sensation that's sweeping the nation!",['episode'],1],
 ['ep-ad-happyfunball-2',RICH,"Happy Fun Ball may stick to certain types of skin. Do not taunt Happy Fun Ball.","Happy Fun Ball may stick to certain types of skin. Do not taunt Happy Fun Ball.",['episode'],1],
 ['ep-ad-happyfunball-3',RICH,"Happy Fun Ball! Only fourteen ninety-five. Accept no substitutes!","Happy Fun Ball! Only fourteen ninety-five. Accept no substitutes!",['episode'],1],
 ['ep-ad-bassomatic-1',RICH,"Tired of scaling, cutting and gutting? Try the new Bass-O-Matic!","Tired of scaling, cutting and gutting? Try the new Bass-O-Matic!",['episode'],1],
 ['ep-ad-bassomatic-2',RICH,"Just drop in a whole bass, and blend! Wow, that's terrific bass!","Just drop in a whole bass, and blend! Wow, that's terrific bass!",['episode'],1],
 ['ep-ad-bassomatic-3',RICH,"The Bass-O-Matic! Available wherever fine kitchen products are sold.","The Bass-O-Matic! Available wherever fine kitchen products are sold.",['episode'],1],
 ['ep-ad-slurm-1',RICH,"Thirsty? Feeling sluggish? Try Slurm!","Thirsty? Feeling sluggish? Try Slurm!",['episode'],1],
 ['ep-ad-slurm-2',RICH,"Slurm! The cola that's highly addictive!","Slurm! The cola that's highly addictive!",['episode'],1],
 ['ep-ad-slurm-3',RICH,"Slurm. Available today, at your local store!","Slurm. Available today, at your local store!",['episode'],1],
 ['ep-ad-shimmer-1',RICH,"New Shimmer! It's a floor wax!","New Shimmer! It's a floor wax!",['episode'],1],
 ['ep-ad-shimmer-2',RICH,"No, it's a dessert topping! Hey, it's a floor wax AND a dessert topping!","No, it's a dessert topping! Hey, it's a floor wax AND a dessert topping!",['episode'],1],
 ['ep-ad-shimmer-3',RICH,"New Shimmer! Available today, at your local store.","New Shimmer! Available today, at your local store.",['episode'],1],
 ['ep-ad-wolfcola-1',RICH,"When you're out on the town, and you need a drink that bites back...","When you're out on the town, and you need a drink that bites back...",['episode'],1],
 ['ep-ad-wolfcola-2',RICH,"Wolf Cola! The cola for the pack.","Wolf Cola! The cola for the pack.",['episode'],1],
 ['ep-ad-wolfcola-3',RICH,"Wolf Cola. Don't settle for less.","Wolf Cola. Don't settle for less.",['episode'],1],
 ['ep-ad-duff-1',RICH,"Long day at the power plant?","Long day at the power plant?",['episode'],1],
 ['ep-ad-duff-2',RICH,"Grab a cold one. Duff Beer!","Grab a cold one. Duff Beer!",['episode'],1],
 ['ep-ad-duff-3',RICH,"Can't get enough of that wonderful Duff!","Can't get enough of that wonderful Duff!",['episode'],1],
 ['ep-ad-krustyos-1',RICH,"Kids! It's breakfast time with Krusty the Clown!","Kids! It's breakfast time with Krusty the Clown!",['episode'],1],
 ['ep-ad-krustyos-2',RICH,"Krusty-O's cereal! Now with a jagged metal Krusty-O in every box!","Krusty-O's cereal! Now with a jagged metal Krusty-O in every box!",['episode'],1],
 ['ep-ad-krustyos-3',RICH,"Part of this nutritious breakfast. Hey hey!","Part of this nutritious breakfast. Hey hey!",['episode'],1],
 ['ep-ad-colonblow-1',RICH,"How much oat bran does your cereal have?","How much oat bran does your cereal have?",['episode'],1],
 ['ep-ad-colonblow-2',RICH,"You'd need over thirty thousand bowls of it to equal one bowl of new Colon Blow!","You'd need over thirty thousand bowls of it to equal one bowl of new Colon Blow!",['episode'],1],
 ['ep-ad-colonblow-3',RICH,"Colon Blow. Try it today!","Colon Blow. Try it today!",['episode'],1],
 ['ep-ad-sexpanther-1',RICH,"Gentlemen. Do you want to smell like a man?","Gentlemen. Do you want to smell like a man?",['episode'],1],
 ['ep-ad-sexpanther-2',RICH,"Sex Panther, by Odeon. It's made with bits of real panther!","Sex Panther, by Odeon. It's made with bits of real panther!",['episode'],1],
 ['ep-ad-sexpanther-3',RICH,"Sixty percent of the time, it works every time.","Sixty percent of the time, it works every time.",['episode'],1],
 ['ep-ad-robotoil-1',RICH,"Is your robot running rusty?","Is your robot running rusty?",['episode'],1],
 ['ep-ad-robotoil-2',RICH,"Try Mom's Old-Fashioned Robot Oil!","Try Mom's Old-Fashioned Robot Oil!",['episode'],1],
 ['ep-ad-robotoil-3',RICH,"Mom loves you. Buy more oil.","Mom loves you. Buy more oil.",['episode'],1],
 ['ep-ad-chocdonuts-1',RICH,"How does a champion start his day?","How does a champion start his day?",['episode'],1],
 ['ep-ad-chocdonuts-2',RICH,"With a big bowl of Little Chocolate Donuts!","With a big bowl of Little Chocolate Donuts!",['episode'],1],
 ['ep-ad-chocdonuts-3',RICH,"Little Chocolate Donuts. They've got the sugar to keep you going!","Little Chocolate Donuts. They've got the sugar to keep you going!",['episode'],1],
 ['ep-sc-1',BOB,"It's time for the Showcase!","It's time for the Showcase!",['episode'],1],
 ['ep-sc-2',BOB,"You were our top winner on the wheel, so you decide. Do you want to bid on this first showcase, or pass it?","You were our top winner on the wheel, so you decide. Do you want to bid on this first showcase, or pass it?",['episode'],1],
 ['ep-sc-pass',BOB,"You'll pass it.","You'll pass it.",['episode'],1],
 ['ep-sc-bid',BOB,"You'll bid on it.","You'll bid on it.",['episode'],1],
 ['ep-sc-here',BOB,"Here's your showcase!","Here's your showcase!",['episode'],1],
 ['ep-sc-bid-ask',BOB,"Take your time, and give me your bid.","Take your time, and give me your bid.",['episode'],1],
 ['ep-sc-reveal',BOB,"Let's find out the actual retail prices of these showcases.","Let's find out the actual retail prices of these showcases.",['episode'],1],
 ['ep-sc-yours',BOB,"The actual retail price of your showcase is...","The actual retail price of your showcase is...",['episode'],1],
 ['ep-sc-over',BOB,"Oh, you overbid.","Oh, you overbid.",['episode'],1],
 ['ep-sc-closer',BOB,"You were closer. You win your showcase!","You were closer. You win your showcase!",['episode'],1],
 ['ep-sc-both',BOB,"You were within two hundred fifty dollars! You win both showcases!","You were within two hundred fifty dollars! You win both showcases!",['episode'],1],
 ['ep-sc-nobody',BOB,"Oh, you both overbid! Nobody wins a showcase today.","Oh, you both overbid! Nobody wins a showcase today.",['episode'],1],
 ['ep-family',BOB,"Come on, everybody! Come on down here!","Come on, everybody! Come on down here!",['episode'],1],
 ['ep-signoff',BOB,"This is Bob Barker, reminding you: help control the pet population. Have your pets spayed or neutered. Bye bye, everybody!","This is Bob Barker, reminding you: help control the pet population. Have your pets spayed or neutered. Bye bye, everybody!",['episode'],1],
 ['ep-credits-1',RICH,"The Price Is Right is a ShambConkins production.","The Price Is Right is a ShambConkins production.",['episode'],1],
 ['ep-credits-2',RICH,"Promotional consideration furnished by Fight Milk, Brawndo the Thirst Mutilator, and Paddy's Pub. Prizes described by your announcer.","Promotional consideration furnished by Fight Milk, Brawndo the Thirst Mutilator, and Paddy's Pub. Prizes described by your announcer.",['episode'],1],
 ['ep-tally',RICH,"Let's see how everybody did today!","Let's see how everybody did today!",['episode'],1],
 ['ep-tally-win',RICH,"Today's big winner...","Today's big winner...",['episode'],1],
 ['ep-pick-1',RICH,"It's The Price Is Right, game time! Pick a game and play along!","It's The Price Is Right, game time! Pick a game and play along!",['episode'],1],
 ['ep-sc-all-yours',RICH,'And it can all be yours... if the price is right!','And it can all be yours... if the price is right!',['episode'],1],
 ['ep-sc-two',BOB,'Here\'s the second showcase!','Here\'s the second showcase!',['episode'],1],
 ['ep-sc-first',BOB,'Let\'s take a look at the first showcase!','Let\'s take a look at the first showcase!',['episode'],1],
 ['ep-car-1',RICH,'A new car!','A NEW CAR!',['episode'],2]);

// ---- MORE TALK (src/data/tpirScript.js; owner, Nov 26): Showcase bridges, trip write-ups, car blurbs, the host's comments, goodbyes,
// the host's lines after a name ("<name>, what's your bid?" = the name clip nm-* + one of these), higher-or-lower amounts (hl-<n>)
const SC=require("src/data/tpirScript.js");
const slug=t=>norm(t).replace(/ /g,'-');
for(const [id,ties] of Object.entries(SC.SHOWCASE_TIES))ties.forEach((t,i)=>LINES.push([`scx-${id}-${i+1}`,RICH,t,t,['episode'],1]));
for(const [id,t] of Object.entries(SC.TRIP_DESC))LINES.push([`tripd-${id}`,RICH,t,t,['episode'],1]);
SC.CAR_DESC.forEach((t,i)=>LINES.push([`car-desc-${i+1}`,RICH,t,t,['episode'],1]));
SC.BOB_COMMENTS.forEach((t,i)=>LINES.push([`bob-c-${i+1}`,BOB,t,t,['episode'],1]));
SC.GOODBYE.forEach((t,i)=>LINES.push([`bye-${i+1}`,i?RICH:BOB,t,t,['episode'],1]));
for(const [id,t] of SC.PARTING)if(t!==SC.GOODBYE[1])LINES.push([`gift-${id}`,RICH,t,t,['episode'],1]);
const cap=t=>t[0].toUpperCase()+t.slice(1);
// the show's talk (tpirScript: banter 4-5, the crowd, meeting the contestants, the family, the names after the break)
SC.BANTER.forEach(([a,b],i)=>{if(i<3)return;LINES.push([`ep-ann-banter-${i+1}`,RICH,a,a,['episode'],1],[`ep-host-banter-${i+1}`,BOB,b,b,['episode'],1]);});
SC.CROWD_LINES.forEach((t,i)=>LINES.push([`ep-crowd-${i+1}`,BOB,t,t,['episode'],1]));
SC.MEET_REACT.forEach((t,i)=>LINES.push([`ep-react-${i+1}`,BOB,t,t,['episode'],1]));
SC.MEET_GO.forEach((t,i)=>LINES.push([`ep-go-${i+1}`,BOB,t,t,['episode'],1]));
SC.ROW_DOLLAR.forEach((t,i)=>LINES.push([`row-dollar-${i+1}`,BOB,t,t,['row'],1]));SC.ROW_SPREAD.forEach((t,i)=>LINES.push([`row-spread-${i+1}`,BOB,t,t,['row'],1]));SC.ROW_WON.forEach((t,i)=>LINES.push([`row-won-${i+1}`,BOB,t,t,['row'],1]));
SC.FAMILY_LINES.forEach((t,i)=>LINES.push([`ep-fam-${i+1}`,BOB,t,t,['episode'],1]));
LINES.push(['ep-fam-car',BOB,"And you're driving home in a brand new car!","And you're driving home in a brand new car!",['episode'],1],
 ['ep-back-row',BOB,"Let's get back to Contestants' Row!","Let's get back to Contestants' Row!",['episode'],1],
 ['ep-back-sc',BOB,"Our two big winners are about to play the Showcase!","Our two big winners are about to play the Showcase!",['episode'],1]);
SC.NAME_LEADS.forEach((t,i)=>LINES.push([`ln-${i+1}`,BOB,t,t,['episode'],1]));
for(const t of SC.WITH_NAME)LINES.push([`wn-${slug(t)}`,BOB,cap(t),cap(t),ALL,1]);
for(let n=1;n<=SC.HL_MAX;n++)LINES.push([`hl-${n}`,BOB,`Is it higher or lower than $${n}?`,null,['punch'],1]);
// the showcases' set-ups (the announcer's skit): sci-<id>
for(const sc of SP.SHOWCASES)LINES.push([`sci-${sc.id}`,RICH,sc.intro,sc.intro,['prize'],1]);
// CALL-DOWNS BY NAME (owner, Nov 26: every character's name said by the announcer): "<Name>, come on down!" -> dn-<character id>.
// Not in LINES (the game looks the key up by id); the voice tool makes one per character (nameLines) and again for new characters.
function nameLines(){const cs=require("src/contentPolicy.js").ACTIVE_CATALOG.characters;
 return cs.filter(c=>c.name).map(c=>[`dn-${c.id}`,RICH,`${String(c.name).split(/\s+[·\/]\s+/)[0].replace(/\s*\(.*?\)\s*/g,' ').trim()}, come on down!`,null,['named'],1]);}

// NAMES ON THEIR OWN (owner, Nov 26: "Bob and the announcer need to say the characters' names often"): the host says "<name>," and
// then the rest of his line as its own clip (stage.js speak). One per short name a character goes by on the podium (gameshow/guests.js
// shortName) + the players' usual names. nameKey(text) = the key for a name as shown.
const nameKey=t=>'nm-'+slug(t);
function nameOnlyLines(){const {shortName}=require("src/engines/gameshow/guests.js"),cs=require("src/contentPolicy.js").ACTIVE_CATALOG.characters,seen=new Set(),out=[];
 const addN=n=>{n=String(n||'').trim();const k=nameKey(n);if(!n||k==='nm-'||seen.has(k))return;seen.add(k);out.push([k,BOB,`${n},`,null,['named'],1]);};
 for(const n of NAMED)addN(n);for(const c of cs)if(c.name){const full=String(c.name).split(/\s+[·\/]\s+/)[0].replace(/\s*\(.*?\)\s*/g,' ').trim();addN(shortName(full));}return out;}
const NAME_ID=new Map();for(const r of SP.ALL)if(!NAME_ID.has(r[1].toLowerCase()))NAME_ID.set(r[1].toLowerCase(),r[0]);
for(const r of SP.CARS)NAME_ID.set(('a new '+r[1]).toLowerCase(),r[0]);
const pn=name=>{const id=NAME_ID.get(String(name).toLowerCase().trim());return id?'pn-'+id:null;};
// sentence templates: regex -> parts (a string = a p-* key; a number = that capture is a prize name)
const PARTS=[[/^In the safe: (.+) and (.+)! The combination is the price of the (.+)\.$/,['p-safe-in',1,'p-and',2,'p-safe-combo',3]],
 [/^You're playing for (.+)! The range finder covers \$1,500\. Stop it when you think the price is inside\.$/,['p-range-for',1,'p-range-rest']],
 [/^He made it! You win (.+)!$/,['p-cliff-won',1]],[/^First prize: (.+)\. What do you think it costs\?$/,['p-cliff-first',1,'cliff-cost']],
 [/^Next: (.+)\.$/,['p-cliff-next',1]],[/^Last one: (.+)\. He's on step \d+\.$/,['p-cliff-last',1]]];
// the keys to say a bubble in pieces (null = no template fits, or a name with no clip)
function partsFor(text){{const m=String(text).match(/^(.+): is it higher or lower than \$(\d+)\?$/i);if(m){const k=pn(m[1]);return k&&+m[2]<=SC.HL_MAX?[k,'hl-'+m[2]]:null;}}for(const [re,parts] of PARTS){const m=String(text).match(re);if(!m)continue;const out=[];for(const q of parts){const k=typeof q==='number'?pn(m[q]):q;if(!k)return null;out.push(k);}return out;}return null;}
const EXACT=new Map(LINES.filter(l=>typeof l[3]==='string').map(l=>[norm(l[3]),l[0]]));
const PATTERNS=LINES.filter(l=>l[3] instanceof RegExp);
// the line key for a host bubble's text (null = no line for it)
function lineFor(text){const e=EXACT.get(norm(text));if(e)return e;const p=PATTERNS.find(l=>l[3].test(text));return p?p[0]:null;}
// keys a game should load (its own lines + the shared ones)
function linesFor(kind){return LINES.filter(l=>l[4]===ALL||(kind&&l[4].includes(kind))).map(l=>l[0]);}
Object.assign(exports,{LINES,VOICE_MODELS,NAMED,lineFor,linesFor,partsFor,pn,art,norm,nameLines,nameOnlyLines,nameKey,slug});
