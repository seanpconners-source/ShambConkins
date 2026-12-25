// Warp-zone trivia: one quiz per themed warp board (src/warpThemes.js deals them on warp trivia spaces).
// Same line format as trivia3.js: "@Source|category|Wikipedia_Page" then "d|question|correct|wrong|wrong|wrong|explanation"
// with d = e(asy) m(edium) h(ard) i(mpossible). Every quiz topic needs at least eight questions at one difficulty.
const levels={e:'easy',m:'medium',h:'hard',i:'impossible'};
const FACTS=`
@Super Mario Bros. 3|arcade|Super_Mario_Bros._3
e|Which item turns Mario into Raccoon Mario in Super Mario Bros. 3?|Super Leaf|Fire Flower|Super Mushroom|Starman|The raccoon tail lets him fly after a running start.
e|Which suit lets Mario turn into a stone statue?|Tanooki Suit|Frog Suit|Hammer Suit|Raccoon Suit|Statue Mario can't be hurt by most enemies.
e|What are Bowser's seven children in Super Mario Bros. 3 called?|The Koopalings|The Hammer Bros.|The Goombas|The Magikoopas|Each one steals a king's wand and hides on an airship.
e|On which home console was Super Mario Bros. 3 first released?|NES / Famicom|Super Nintendo|Nintendo 64|Game Boy|It launched on the Famicom in Japan in 1988.
e|Which item lets Mario skip ahead to later worlds?|Warp Whistle|P-Wing|Music Box|Anchor|Three are hidden in the game, and they open the Warp Zone.
e|What is the name of World 1?|Grass Land|Desert Land|Sky Land|Dark Land|It is the gentle opening world.
e|What does the P-Wing let Mario do?|Fly for an entire level|Breathe underwater|Throw hammers|Skip the fortress|Its power meter stays full until the level ends.
e|Which suit makes Mario a better swimmer?|Frog Suit|Tanooki Suit|Hammer Suit|Raccoon Suit|It is awkward on land but excellent in water levels.
e|Who is the first Koopaling Mario battles, in World 1?|Larry Koopa|Ludwig von Koopa|Roy Koopa|Morton Koopa Jr.|Larry waits on the World 1 airship.
e|What kind of vehicle does each Koopaling escape in at the end of a world?|An airship|A submarine|A kart|A blimp|If you fail, it flies to another spot on the map.
m|Which Koopaling rules World 7, Pipe Land?|Ludwig von Koopa|Lemmy Koopa|Iggy Koopa|Wendy O. Koopa|Ludwig guards the last airship before Dark Land.
m|What is the name of World 4?|Giant Land|Ice Land|Water Land|Pipe Land|Everything there, enemies included, is oversized.
m|What is the name of World 8, Bowser's home?|Dark Land|Lava Land|Koopa Land|Shadow Land|It is filled with tanks, battleships and Bowser's castle.
m|Which suit lets Mario throw hammers?|Hammer Suit|Tanooki Suit|Frog Suit|Fire Suit|It also blocks fireballs when Mario ducks.
m|Which 1989 film famously previewed Super Mario Bros. 3 before its North American release?|The Wizard|Big|Gremlins 2|The Goonies|Its climax is a tournament played on the then-unreleased game.
m|What is the name of the card-matching bonus game in Super Mario Bros. 3?|N-Spade|Picture Poker|Toad's Match|Lucky Seven|Two mistakes and the round is over.
m|Which miniboss guards the end of each fortress?|Boom Boom|Bowser Jr.|Kamek|Petey Piranha|He flails his arms and later sprouts wings.
m|What does the Music Box do on the world map?|Puts the wandering map enemies to sleep|Opens locked doors|Plays a warp song|Gives an extra life|Sleeping Hammer Bros. can't start a fight.
m|What is the name of World 5?|Sky Land|Cloud Land|Air Land|Star Land|Half of it is set above the clouds.
h|What does the Anchor item do?|Stops the airship from flying away|Lets Mario sink underwater|Locks a pipe|Doubles coins|It is only useful after you fail an airship.
h|Who composed the music for Super Mario Bros. 3?|Koji Kondo|Nobuo Uematsu|Hirokazu Tanaka|Yuzo Koshiro|He also wrote the original Super Mario Bros. theme.
h|Which Koopaling guards World 3, Water Land?|Wendy O. Koopa|Iggy Koopa|Lemmy Koopa|Roy Koopa|She attacks with candy-ring projectiles.
h|In which single level can Mario ride Kuribo's Goomba Shoe?|World 5-3|World 1-4|World 4-2|World 8-1|It is the only stage where the shoe appears.
h|What is Lakitu's Cloud called in the original Japanese game?|Jugem's Cloud|Kumo's Cloud|Wanwan's Cloud|Teresa's Cloud|It lets Mario skip a level on the map.
@Mario Kart|arcade|Mario_Kart
e|Which item leaves a slippery peel behind your kart?|Banana|Green Shell|Blooper|Coin|Drive over it and you spin out.
e|Which item gives a single quick burst of speed?|Mushroom|Banana|Star|Bob-omb|Triple Mushrooms give three boosts.
e|Which item makes you invincible and faster for a few seconds?|Star|Mushroom|Boo|Lightning|Anyone you touch while it lasts spins out.
e|Which shell flies in a straight line and bounces off walls?|Green Shell|Red Shell|Spiny Shell|Blue Shell|Red Shells home in on the racer ahead instead.
e|Which cloud-riding character fishes you back onto the track after a fall?|Lakitu|Toad|Boo|Shy Guy|He also waves the starting lights and flags.
m|Which item turns your kart into a self-driving missile in later games?|Bullet Bill|Bob-omb|Fire Flower|Super Horn|It debuted in Mario Kart DS.
@The Legend of Zelda|arcade|The_Legend_of_Zelda
e|What does the old man in the cave say in the 1986 Legend of Zelda?|It's dangerous to go alone! Take this.|Hey! Listen!|Excuse me, princess!|Grab the Master Sword!|He gives Link his first sword.
e|What is the name of the hero in the Legend of Zelda games?|Link|Zelda|Ganon|Navi|Many players assume the hero is called Zelda.
e|Which thrown item curves out and flies back to Link?|Boomerang|Hookshot|Bomb|Bow|It can also stun enemies.
e|What color tunic is Link best known for wearing?|Green|Red|Blue|Purple|Other tunics, like the Zora and Goron tunics, have special powers.
m|Which item lets Link latch onto a target and pull himself across gaps?|Hookshot|Boomerang|Roc's Feather|Pegasus Boots|The Longshot is its longer upgrade.
m|What does a Heart Container do?|Adds a heart to Link's maximum health|Refills one heart|Revives Link once|Doubles sword damage|Bosses usually leave one behind.
@Sonic the Hedgehog|arcade|Sonic_the_Hedgehog_(1991_video_game)
e|Which item monitor makes Sonic run faster for a while?|Speed Shoes|Shield|Super Ring|Invincibility|The music speeds up too.
e|What happens to Sonic's rings when he gets hit?|They scatter around him|They turn into coins|They double|Nothing|You have a few seconds to grab some back.
e|What does Sonic run past at the end of an act in the first game?|A spinning signpost|A flagpole|A finish banner|A checkered gate|It spins to show Sonic's face.
m|Which move, introduced in Sonic 2, lets Sonic rev up from a standstill?|Spin Dash|Peel Out|Homing Attack|Drop Dash|Hold down and tap jump to charge it.
m|What is the name of the little blue bird freed from destroyed badniks?|Flicky|Pocky|Picky|Cucky|Flicky also starred in a 1984 Sega arcade game.
@Candy Land|tabletop|Candy_Land
e|Which villain lives in Licorice Castle in Candy Land?|Lord Licorice|King Kandy|Mr. Mint|Gramma Nutt|He wants to take over the kingdom.
e|In which forest does Mr. Mint live?|Peppermint Forest|Lollipop Woods|Gumdrop Mountains|Molasses Swamp|He is often pictured with candy canes.
e|Which princess lives in the Lollipop Woods?|Princess Lolly|Princess Frostine|Princess Peach|Princess Bubblegum|She is one of the best-known Candy Land characters.
e|Which Candy Land character rules over the Ice Cream Sea?|Queen Frostine|Princess Lolly|Gramma Nutt|Lord Licorice|She started out as Princess Frostine.
e|Which company first published Candy Land in 1949?|Milton Bradley|Parker Brothers|Mattel|Kenner|Hasbro owns the game today.
e|Which sticky swamp can trap players on the classic board?|Molasses Swamp|Fudge Lagoon|Caramel Creek|Toffee Bog|Newer editions turned it into a chocolate swamp.
e|Which colorful mountain range sits on the Candy Land path?|Gumdrop Mountains|Lollipop Peaks|Marshmallow Alps|Toffee Ridge|Gumdrop Pass is a shortcut through them.
e|Why is Candy Land a favorite first game for small children?|Players need no reading or counting skills|It has no board|It uses real candy|It plays in under ten seconds|You just match the color on the card.
e|Which company owns Candy Land today?|Hasbro|Mattel|Spin Master|Ravensburger|Hasbro bought Milton Bradley in 1984.
m|What are the two classic shortcuts on the Candy Land board?|Rainbow Trail and Gumdrop Pass|Peppermint Pass and Lolly Lane|Licorice Loop and Frosting Falls|Chocolate Chute and Gumdrop Bridge|Landing on the right square sends you ahead.
m|In which city was Eleanor Abbott recovering from polio when she designed Candy Land?|San Diego|Chicago|Boston|Denver|She designed it for children in the polio ward.
m|What do the special picture cards do in Candy Land?|Send you to the pictured spot on the path|Make you skip a turn|Let you draw twice|Swap places with a rival|A late picture card can send you far backward.
m|Which 2005 animated film is based on Candy Land?|Candy Land: The Great Lollipop Adventure|Candy Land: The Movie|Sugar Rush|Gumdrop Kingdom|It was released straight to video.
m|In the older rules, what happens when you land on a licorice space?|You lose your next turn|You move back to the start|You win a bonus card|You swap with a rival|Later editions changed the rule.
m|Which gumdrop monster lives in the Gumdrop Mountains?|Jolly|Gloppy|Plumpy|Duke of Swirl|He is a friendly creature made of gumdrops.
m|What is the name of the molasses (later chocolate) monster in Candy Land?|Gloppy|Jolly|Plumpy|Mr. Mint|He lives in the swamp that slows players down.
m|How many players can play classic Candy Land?|Two to four|Exactly two|Up to eight|Only one|Each player has a gingerbread pawn.
h|Which troll-like character waits by the Gingerbread Plum Tree?|Plumpy|Jolly|Gloppy|Mr. Mint|He was part of the 1984 cast of characters.
@Chutes and Ladders|tabletop|Snakes_and_Ladders
e|Which company published Chutes and Ladders in the United States in 1943?|Milton Bradley|Parker Brothers|Hasbro|Ideal|Hasbro owns it today.
e|What do ladders do in Chutes and Ladders?|Carry you up to a higher square|Send you back to start|Let you spin again|Freeze the other player|Land on the bottom rung to climb.
e|What happens when you land at the top of a chute?|You slide down to a lower square|You climb to the top|You win immediately|You lose the game|Some chutes drop you a long way.
e|Which square do you need to reach to win Chutes and Ladders?|100|50|64|120|The board is a ten-by-ten grid.
e|In the pictures on the board, what sends a child up a ladder?|A good deed|A lucky spin|A secret password|A wrong answer|The game was designed to teach right from wrong.
e|And what sends a child sliding down a chute?|Misbehaving|Spinning a six|Being first|Landing on a corner|Pictures of naughty behavior sit at the top of each chute.
e|Which animals are the chutes replacing from the older game?|Snakes|Spiders|Rats|Eels|The older game is called Snakes and Ladders.
e|Is Chutes and Ladders a game of skill or of chance?|Pure chance|Mostly skill|Pure skill|Memory|Players never make a decision.
e|Which company owns Chutes and Ladders today?|Hasbro|Mattel|Ravensburger|Pressman|Hasbro bought Milton Bradley in 1984.
m|What did reaching the final square represent in the Indian original?|Moksha, or spiritual liberation|Becoming a king|Winning a war|The monsoon arriving|Ladders stood for virtues and snakes for vices.
m|In the Indian original, what did the ladders stand for?|Virtues|Vices|Kings|Seasons|The snakes stood for vices such as greed and anger.
m|During which era did Snakes and Ladders become popular in England?|The Victorian era|The Tudor era|The Roaring Twenties|The Middle Ages|It arrived in the 1890s.
@The Jungle Book|movies|The_Jungle_Book_(1967_film)
e|Which snake hypnotizes Mowgli in Disney's The Jungle Book?|Kaa|Shere Khan|Nagini|Sir Hiss|His song is "Trust in Me".
e|Who wrote the stories collected in The Jungle Book?|Rudyard Kipling|Lewis Carroll|Mark Twain|Charles Dickens|The book was published in 1894.
e|What kind of animal is Bagheera?|A black panther|A tiger|A bear|A wolf|He looks after Mowgli.
e|Which tiger is the villain of The Jungle Book?|Shere Khan|Rajah|Tigger|Kaa|He is terrified of fire.
m|Which actor voiced Kaa in the 1967 Disney film?|Sterling Holloway|Phil Harris|George Sanders|Louis Prima|He also voiced Winnie the Pooh.
m|Who voiced Kaa in the 2016 live-action Jungle Book?|Scarlett Johansson|Lupita Nyong'o|Cate Blanchett|Emma Stone|Andy Serkis's 2018 Mowgli cast Cate Blanchett as Kaa.
m|Which song does Baloo sing to Mowgli?|The Bare Necessities|I Wan'na Be Like You|Trust in Me|Colonel Hathi's March|It was nominated for an Oscar.
@Monopoly|tabletop|Monopoly_(game)
e|What color are the houses in classic Monopoly?|Green|Red|Blue|White|Four houses can be swapped for a hotel.
e|What color are the hotels in classic Monopoly?|Red|Green|Gold|Blue|A hotel is the most you can build on a property.
e|What must you own before you can build houses?|Every property in a color group|Two railroads|A utility|Boardwalk|Owning the full set is called a monopoly.
e|What are the two card decks in Monopoly?|Chance and Community Chest|Luck and Fortune|Bank and Jail|Fate and Fortune|Each deck has sixteen cards.
e|Which utility goes with the Electric Company?|Water Works|Gas Company|Phone Company|Power Plant|Utility rent depends on your dice roll.
m|How many spaces are on a standard Monopoly board?|40|36|44|52|Each side has nine spaces plus the corners.
m|How many color groups of properties are there?|Eight|Six|Seven|Ten|Two groups have only two properties.
m|How much do you pay to get out of jail early?|$50|$100|$20|$200|You can also roll doubles or use a card.
h|What is the name of the policeman on the Go to Jail space?|Officer Edgar Mallory|Officer Barbrady|Sergeant Pennybags|Officer Dibble|The jailed man is known as Jake the Jailbird.
h|Which company bought Parker Brothers in 1991?|Hasbro|Mattel|Milton Bradley|Tonka|Tonka owned Parker Brothers just before the sale.
@Clue|tabletop|Cluedo
e|Which Clue suspect is a military officer?|Colonel Mustard|Mr. Green|Professor Plum|Mrs. Peacock|His token is yellow.
e|Which Clue suspect's token is red?|Miss Scarlet|Mrs. Peacock|Mrs. White|Colonel Mustard|She is often the first player to move.
e|Which Clue suspect is an academic?|Professor Plum|Colonel Mustard|Mr. Green|Mrs. White|His token is purple.
e|Which Clue suspect's token is blue?|Mrs. Peacock|Miss Scarlet|Mrs. White|Mr. Green|She is an aristocrat in most versions.
e|How many suspects are in classic Clue?|Six|Five|Eight|Ten|There are also six weapons and nine rooms.
e|What three things must an accusation name?|A suspect, a weapon and a room|A suspect, a motive and a time|A weapon, a room and a time|Two suspects and a room|The answer is hidden in the case file envelope.
e|Where are the three solution cards kept during the game?|In a secret envelope|Under the board|In the dealer's hand|In the Library|Nobody looks until someone makes an accusation.
m|Which suspect replaced Mrs. White in 2016?|Dr. Orchid|Miss Peach|Madame Rose|Lady Lavender|Dr. Orchid is a scientist and Mr. Boddy's adopted daughter.
m|Which room has a secret passage to the Kitchen?|The Study|The Lounge|The Hall|The Library|The other passage links the Lounge and the Conservatory.
m|Which room has a secret passage to the Conservatory?|The Lounge|The Study|The Ballroom|The Dining Room|Taking a passage uses your whole move.
m|Which actor plays Professor Plum in the 1985 Clue movie?|Christopher Lloyd|Martin Mull|Michael McKean|Tim Curry|Lloyd also played Doc Brown that year.
m|Which actor plays Colonel Mustard in the 1985 Clue movie?|Martin Mull|Christopher Lloyd|Michael McKean|Tim Curry|The film had three alternate endings.
h|Who directed the 1985 Clue movie?|Jonathan Lynn|John Landis|John Hughes|Rob Reiner|He later directed My Cousin Vinny.
h|Which actress plays Miss Scarlet in the 1985 Clue movie?|Lesley Ann Warren|Eileen Brennan|Madeline Kahn|Colleen Camp|Eileen Brennan plays Mrs. Peacock.
@South Park|animation|South_Park
e|In Mecha-Streisand, which object turns Barbra Streisand into a giant robot?|The Triangle of Zinthar|The Sword of a Thousand Truths|A Chinpokomon card|The Okama GameSphere|The boys dig the Triangle of Zinthar up on an archaeology field trip.
e|Which pond do the South Park kids skate and fish on?|Stark's Pond|Lake Tardicaca|Walden Pond|Crystal Lake|Stark's Pond sits at the edge of town in front of the mountains.
e|How does Mr. Hankey greet everybody?|Howdy ho!|Hidely-ho!|Mmkay!|Sweet!|He is the Christmas Poo.
e|Which holiday is Mr. Hankey tied to?|Christmas|Halloween|Thanksgiving|Easter|He is Mr. Hankey, the Christmas Poo.
e|Which cheesy snack does Cartman love?|Cheesy Poofs|Cheddar Chunks|Poofy Puffs|Snacky Bites|He even sings in a Cheesy Poofs commercial.
e|What does Cartman demand that people respect?|My authoritah|My territory|My elders|My privacy|He says it while dressed as a police officer.
e|Which sport do the boys play at the world championship in Conjoined Fetus Lady?|Dodgeball|Hockey|Baseball|Curling|The team ends up in the world final in China.
e|What is Big Gay Al's answer when asked how he is?|I'm super! Thanks for asking!|Fair to middling|Never better, sugar!|Can't complain|He runs a sanctuary for gay animals.
m|Which film critic turns into a giant monster to fight Mecha-Streisand?|Leonard Maltin|Roger Ebert|Gene Siskel|Rex Reed|Maltin is joined by Sidney Poitier as a giant turtle-like monster.
m|What is the name of the bar run by Skeeter?|Skeeter's Wine Bar|Skeeter's Saloon|The Mile High Tavern|Paddy's Pub|Skeeter is known for threatening newcomers who say the wrong thing.
m|What is the name of South Park's hospital?|Hell's Pass Hospital|Park County General|Mount Sinai West|Sacred Heart|The hospital is where Kenny often ends up.
m|Which police officer could not read in the early seasons?|Officer Barbrady|Sergeant Yates|Officer Lefty|Chief Wiggum|He goes back to first grade to learn.
m|What does Uncle Jimbo shout before shooting an animal?|It's coming right for us!|Fire in the hole!|Get some!|Look out below!|It makes the hunt legal, according to Jimbo.
m|What is the name of Jimbo's Vietnam-veteran hunting buddy?|Ned|Ted|Ed|Fred|Ned speaks through a voice box.
m|Who keeps warning the town about ManBearPig?|Al Gore|Bill Clinton|Mr. Garrison|Randy Marsh|He insists he is super cereal.
m|What is the name of Stan's dog?|Sparky|Spot|Rusty|Scuzzlebutt|Sparky runs away to Big Gay Al's sanctuary.
m|What is Cartman's cat called?|Mr. Kitty|Mr. Whiskers|Snowball|Fluffy|Cartman fights Mr. Kitty over a Kitty Treat.
m|Who drives the South Park school bus?|Ms. Crabtree|Mrs. Cartman|Ms. Choksondik|Nurse Gollum|She is known for screaming at the kids to sit down.
m|What is the name of the South Park mayor?|Mayor McDaniels|Mayor Quimby|Mayor West|Mayor Hargrove|She is usually flanked by two aides.
m|What does Towelie always remind people?|Don't forget to bring a towel!|Always wipe front to back!|Stay dry, my friends!|Keep it clean!|He usually follows it with wanting to get high.
m|Which line usually follows Stan's Oh my God, they killed Kenny?|You bastards!|Not again!|Somebody call 911!|Dude, sweet!|Kyle usually delivers it.
m|What is the 1999 South Park movie called?|South Park: Bigger, Longer & Uncut|South Park: The Movie Strikes Back|South Park: Blame Canada|South Park: Mountain Town|It earned an Oscar nomination for Blame Canada.
h|Who voices Eric Cartman?|Trey Parker|Matt Stone|Isaac Hayes|Mona Marshall|Parker also voices Stan and Mr. Garrison.
h|Who voices Kyle Broflovski?|Matt Stone|Trey Parker|Eliza Schneider|April Stewart|Stone also voices Kenny.
h|What does Robert Smith turn into to defeat Mecha-Streisand?|A giant moth|A giant turtle|A giant bat|A giant robot|The boys cheer as he flies off into the sunset.
h|Which actor fights Mecha-Streisand alongside Leonard Maltin?|Sidney Poitier|Morgan Freeman|Denzel Washington|James Earl Jones|He turns into a giant monster too.
h|What is the name of Mr. Garrison's second puppet after Mr. Hat?|Mr. Twig|Mr. Stick|Mr. Sock|Mr. Branch|Mr. Twig is literally a stick.
h|What is Craig Tucker's guinea pig called?|Stripe|Spot|Sparky|Fluffy|Craig loves guinea pigs.
h|What is the name of Timmy's band?|Timmy and the Lords of the Underworld|Timmy and the Wheels|Timmy and the Big Wheels|The Timmy Experience|Phil Collins gets jealous of the band.
h|What is the title of the Terrance and Phillip film in Bigger, Longer & Uncut?|Asses of Fire|Not Without My Anus|Fart Wars|Canadian Bacon|Seeing it teaches the boys a lot of new words.
i|Who is Satan's partner in Bigger, Longer & Uncut?|Saddam Hussein|Adolf Hitler|Kim Jong-il|Osama bin Laden|Satan eventually dumps him.
i|In which country is the dodgeball world final in Conjoined Fetus Lady?|China|Japan|Canada|Russia|The South Park team beats the Chinese team.
i|In which season does Mecha-Streisand air?|Season 1|Season 2|Season 3|Season 5|It is the twelfth episode of the first season (1998).
i|What is the school nurse's name in Conjoined Fetus Lady?|Nurse Gollum|Nurse Ratched|Nurse Joy|Nurse Crabtree|She has a conjoined twin fetus attached to her head.
@Castlevania|arcade|Castlevania_(1986_video_game)
e|Which company made the original Castlevania?|Konami|Capcom|Nintendo|Sega|It came out on the Famicom Disk System and NES in 1986–87.
e|In the NES Castlevania, what do you whip to make hearts and items appear?|Candles and torches|Crates|Barrels|Treasure chests|They burn on the walls all through the castle.
e|What do hearts power in the original Castlevania?|Sub-weapons|Extra lives|The whip|The timer|The axe, dagger, cross and holy water all cost hearts.
e|Which sub-weapon flies out and comes back like a boomerang?|The cross|The axe|The dagger|Holy water|It can hit the same enemy twice.
e|Which sub-weapon is thrown in a high arc?|The axe|The dagger|The cross|The stopwatch|It is the best weapon against enemies above you.
e|Which floating enemies drift across the screen in a wave and knock players into pits?|Medusa Heads|Bats|Ghosts|Eagles|They are one of the most infamous enemies on the NES.
e|What is the first boss of the original Castlevania?|A giant vampire bat|Medusa|Death|Dracula|It waits at the end of the first block.
e|Which sub-weapon freezes enemies for a few seconds?|The stopwatch|The rosary|The cross|Holy water|It costs five hearts per use.
e|What sometimes hides inside the castle's breakable walls to refill your health?|Pot roast|Bread|A potion|Garlic|Players call it wall meat.
m|Which boss of the original Castlevania throws spinning sickles?|Death|Medusa|Dracula|The Mummy|He waits near the top of the clock tower.
m|Which original Castlevania boss fights with a hopping hunchback called Igor at his side?|Frankenstein's monster|Medusa|Death|The Phantom Bat|Igor leaps around and spits fireballs while the monster lumbers forward.
m|In Castlevania II: Simon's Quest, what is Simon collecting across Transylvania?|Dracula's body parts|Holy relics|Seven crystals|Keys to the castle|Rib, heart, eye, nail and ring.
m|Which line appears when night falls in Castlevania II: Simon's Quest?|What a horrible night to have a curse.|The night is dark and full of terrors.|It is a good night to die.|Beware the full moon.|Its English translation became a meme.
m|Which NES Castlevania added a branching world map and partners like Sypha, Grant and Alucard?|Castlevania III: Dracula's Curse|Castlevania II: Simon's Quest|Super Castlevania IV|Rondo of Blood|It is set about two centuries before Simon's adventure.
m|Who is the hero of Castlevania III: Dracula's Curse?|Trevor Belmont|Simon Belmont|Richter Belmont|Juste Belmont|He is Simon's ancestor.
h|What was the original Castlevania called in Japan?|Akumajō Dracula|Dracula Densetsu|Vampire Killer|Belmont no Densetsu|The title means roughly Demon Castle Dracula.
h|Which Castlevania III partner can climb walls and ceilings?|Grant Danasty|Sypha Belnades|Alucard|Trevor Belmont|Sypha casts spells and Alucard turns into a bat.
h|Which MSX2 game came out alongside the NES original in 1986–87?|Vampire Killer|Haunted Castle|Simon's Quest|Kid Dracula|It has the same castle but a non-linear, key-hunting structure.
@Workaholics|tv|Workaholics
e|Which city do the three friends of Workaholics live in?|Rancho Cucamonga|Scranton|Philadelphia|Pawnee|It is a real city in San Bernardino County, California.
e|What kind of work do Adam, Blake and Anders do?|Telemarketing|Roofing|Teaching|Pest control|They share one cubicle at TelAmeriCorp.
e|What is the name of the company in Workaholics?|TelAmeriCorp|Initech|Dunder Mifflin|Vandelay Industries|They sell things over the phone, mostly by accident.
e|Which channel made Workaholics?|Comedy Central|HBO|MTV|FX|It ran there for seven seasons.
e|Who plays Adam DeMamp?|Adam DeVine|Adam Scott|Adam Brody|Adam Pally|The three leads kept their own first names.
e|Who plays Blake Henderson?|Blake Anderson|Blake Lively|Blake Jenner|Blake Shelton|He is also the one with the big hair.
e|What are the first names of the three friends?|Adam, Blake and Anders|Mac, Dennis and Charlie|Dale, Boomhauer and Bill|Ron, Tom and Andy|Anders is usually just Ders.
e|What animal is Blake's favourite coat made to look like?|A bear|A shark|A wolf|A penguin|The bear coat became the show's best known costume.
m|In which year did Workaholics start?|2011|2005|2008|2015|The last episode aired in 2017.
m|How many seasons of Workaholics were made?|Seven|Three|Five|Nine|From 2011 to 2017.
m|Who plays their boss, Alice Murphy?|Maribeth Monroe|Jillian Bell|Kristen Schaal|Jane Lynch|Jillian Bell plays Jillian Belk, a co-worker.
m|What is the job of their friend Karl Hevacheck?|He is a drug dealer|He is a police officer|He is a dentist|He is their landlord|Kyle Newacheck plays him and directed many episodes.
m|Which sport was Anders proud of from college?|Swimming|Golf|Wrestling|Tennis|He mentions it more than anyone asks him to.
m|Which co-worker is played by Jillian Bell?|Jillian Belk|Alice Murphy|Montez Walker|Waymond Womack|Jillian Bell also wrote for Saturday Night Live.
h|What was the name of the comedy group that the stars formed before the show?|Mail Order Comedy|The Lonely Island|Broken Lizard|The Whitest Kids U' Know|Their web videos led to the series.
h|Which 2018 Netflix film stars the three leads as hotel cleaners?|Game Over, Man!|The Package|Murder Mystery|Tag|Kyle Newacheck directed it.
h|What is the podcast that the stars started in 2020?|This Is Important|Office Ladies|The Always Sunny Podcast|SmartLess|Kyle Newacheck is the fourth host.
@RoboCop|movies|RoboCop
e|How long does ED-209 give the man to comply?|Twenty seconds|One minute|Ten minutes|Three hours|He puts the gun down. It does not help.
e|Which city does RoboCop protect?|Detroit|Chicago|Los Angeles|New York|The film was mostly shot in Dallas.
m|What defeats ED-209 when it chases RoboCop?|A flight of stairs|A magnet|A water hose|A dog|It tips over and cannot get up again.
@The Terminator|movies|The_Terminator
e|What is the name of the computer network that starts the war against people?|Skynet|HAL|Mother|WOPR|Cyberdyne Systems built it.
m|In Terminator 2, on which date was Judgment Day meant to happen?|August 29, 1997|July 4, 1999|December 31, 1999|May 12, 1984|Sarah Connor carves NO FATE into a table.
@2001: A Space Odyssey|movies|2001:_A_Space_Odyssey_(film)
e|What colour is the eye of HAL 9000?|Red|Blue|Green|White|It is a camera lens with a red light.
m|Which song does HAL sing while he is being switched off?|Daisy Bell|Yankee Doodle|Auld Lang Syne|Greensleeves|A real computer sang it in 1961.
m|What is the name of the spaceship that HAL runs?|Discovery One|Nostromo|Cygnus|Event Horizon|It is on its way to Jupiter.
@Westworld|movies|Westworld_(film)
m|Who plays the robot Gunslinger in the 1973 film Westworld?|Yul Brynner|Charles Bronson|Lee Van Cleef|Clint Eastwood|He wears the same black outfit as in The Magnificent Seven.
h|Who wrote and directed the 1973 film Westworld?|Michael Crichton|Ridley Scott|John Carpenter|Stanley Kubrick|He later wrote Jurassic Park, another park that goes wrong.
@Maximum Overdrive|movies|Maximum_Overdrive
m|Which writer directed Maximum Overdrive himself?|Stephen King|Clive Barker|Michael Crichton|Dean Koontz|It is the only film he has directed.
m|Whose face is on the front of the main truck in Maximum Overdrive?|The Green Goblin|The Joker|Skeletor|Darth Vader|The truck belongs to the toy company Happy Toyz.
h|Which band made the music for Maximum Overdrive?|AC/DC|Queen|Kiss|Motörhead|The album is called Who Made Who.
@Chopping Mall|movies|Chopping_Mall
m|What are the security robots in Chopping Mall called?|Killbots|Sentinels|Replicants|Daleks|Killbots was also the first title of the film.
@Tron|movies|Tron
e|What do riders leave behind them on a light cycle?|A solid wall|A puddle|Smoke|Banana peels|Touch one and you are gone.
m|What does MCP stand for in Tron?|Master Control Program|Main Computer Processor|Mega Circuit Power|Machine Code Protocol|It wants to run everything.
@The Black Hole|movies|The_Black_Hole_(1979_film)
h|What is the name of the red robot in the 1979 film The Black Hole?|Maximilian|Robby|Gort|Bishop|He guards the ship Cygnus and never says a word.
@WarGames|movies|WarGames
m|What is the password that opens the computer in WarGames?|Joshua|Swordfish|Falken|Tic-tac-toe|It was the name of its maker's son.
@Ex Machina|movies|Ex_Machina_(film)
m|What is the name of the robot woman in Ex Machina?|Ava|Eve|Dolores|Samantha|Alicia Vikander plays her.
@Metropolis|movies|Metropolis_(1927_film)
h|In which year did Metropolis, with its famous machine woman, come out?|1927|1914|1939|1951|Fritz Lang directed the silent film.
@Short Circuit|movies|Short_Circuit_(1986_film)
e|What does the robot in Short Circuit call himself?|Johnny 5|Wall-E|Bender|Rosie|Number 5 is alive!
@M3GAN|movies|M3GAN
e|What is M3GAN?|A robot doll|A talking car|A shopping mall|A space station|She is very good at dancing.
@The Matrix|movies|The_Matrix
e|Which pill does Neo take?|The red one|The blue one|The green one|Both of them|The blue one would have sent him home to bed.
@Star Wars|movies|Star_Wars
e|What colour is the milk Luke Skywalker drinks at the farm?|Blue|Green|Pink|White|It is served at breakfast on Tatooine.
e|Which droid is fluent in over six million forms of communication?|C-3PO|R2-D2|BB-8|K-2SO|He mentions it whether or not anyone asked.
m|How many suns does Tatooine have?|Two|One|Three|Four|Luke watches both of them set.
m|What does Han Solo say the Kessel Run took him?|Less than twelve parsecs|Less than one hour|Three days|Forty minutes|A parsec is a distance, which people have argued about since 1977.
@Star Trek|tv|Star_Trek:_The_Original_Series
e|What is the first name of Captain Kirk?|James|Jean-Luc|Leonard|Montgomery|His middle name is Tiberius.
e|Which furry creatures fill the Enterprise in a 1967 episode?|Tribbles|Gremlins|Ewoks|Critters|They purr, and they multiply.
m|What is the registry number of the USS Enterprise?|NCC-1701|NCC-2001|NX-1138|USS-1966|It has been painted on every Enterprise since.
m|What is the name of the bar on the Enterprise-D?|Ten Forward|Quark’s|The Holodeck|Seven of Nine|It is at the front of deck ten.
h|In which year did the first episode of Star Trek air in the United States?|1966|1959|1970|1972|The Man Trap aired on 8 September 1966.
@Aliens|movies|Aliens_(film)
e|Who directed Aliens?|James Cameron|Ridley Scott|David Fincher|John Carpenter|He made it between The Terminator and The Abyss.
e|What machine does Ripley use to fight the Queen?|A power loader|A tank|A motorbike|A crane truck|It is really for moving cargo.
m|What is the name of the girl the marines find in the colony?|Newt|Sarah|Annie|Jones|Her real name is Rebecca.
m|What is the name of the marines’ ship?|Sulaco|Nostromo|Prometheus|Covenant|Both ship names come from Joseph Conrad’s Nostromo.
h|In which year did Aliens come out?|1986|1979|1983|1992|Seven years after the first film.
@Starship Troopers|movies|Starship_Troopers_(film)
e|What are the troopers fighting in Starship Troopers?|Giant bugs|Robots|Vampires|Ghosts|They come from Klendathu.
m|Who directed Starship Troopers?|Paul Verhoeven|James Cameron|Roland Emmerich|Tim Burton|He also made RoboCop and Total Recall.
m|From which city does Johnny Rico come?|Buenos Aires|New York|Paris|Tokyo|A bug meteor destroys it.
h|Who wrote the 1959 novel Starship Troopers?|Robert A. Heinlein|Isaac Asimov|Arthur C. Clarke|Philip K. Dick|It won the Hugo Award.
@Men in Black|movies|Men_in_Black_(1997_film)
e|What does the Men in Black’s flashing pen do?|Erases memories|Fires a laser|Opens doors|Calls a taxi|It is called a neuralyzer. Wear the sunglasses.
e|Who plays Agent J?|Will Smith|Tommy Lee Jones|Eddie Murphy|Chris Rock|He sang the theme song too.
m|What does Edgar ask for after the bug takes his body?|Sugar in water|Salt and pepper|A cold beer|Raw meat|More. More. More.
m|Where is the galaxy hidden in Men in Black?|On a cat’s collar|In a suitcase|In a phone box|Under a taxi|The cat is called Orion.
@Alien|movies|Alien_(film)
e|What is the name of Ripley’s cat?|Jones|Orion|Church|Salem|He is an orange tabby, and he gets through it.
m|What is the name of the spaceship in Alien?|Nostromo|Sulaco|Discovery|Serenity|It is a commercial towing vessel.
h|Which artist designed the creature in Alien?|H. R. Giger|Syd Mead|Ralph McQuarrie|Moebius|The team won an Oscar for the visual effects.
@Moon|movies|Moon_(2009_film)
m|Who plays the only man at the base in Moon?|Sam Rockwell|Matt Damon|Clive Owen|Guy Pearce|Duncan Jones directed it.
@Halloween|movies|Halloween_(1978_film)
e|What is the name of the masked killer in Halloween?|Michael Myers|Jason Voorhees|Freddy Krueger|Norman Bates|The credits call him The Shape.
e|Who plays Laurie Strode?|Jamie Lee Curtis|Neve Campbell|Sigourney Weaver|Sissy Spacek|It was her first film role.
m|In which town does Halloween take place?|Haddonfield|Springwood|Woodsboro|Amity|Haddonfield, Illinois.
h|Whose face was the mask in Halloween made from?|William Shatner|Leonard Nimoy|Clint Eastwood|Elvis Presley|It was a Captain Kirk mask painted white.
@Friday the 13th|movies|Friday_the_13th_(franchise)
e|What is the name of the camp in Friday the 13th?|Camp Crystal Lake|Camp Firewood|Camp Anawanna|Camp Redwood|The locals call it Camp Blood.
m|Who is the killer in the first Friday the 13th?|Jason’s mother|Jason|The camp cook|The sheriff|Pamela Voorhees. Scream asks this one on the phone.
m|In which film does Jason first wear the hockey mask?|Part III|The first film|Part II|Part IV|He takes it from a prankster.
h|Where does Jason go in the eighth film?|Manhattan|Space|Hell|Las Vegas|Most of the trip is on the boat.
@A Nightmare on Elm Street|movies|A_Nightmare_on_Elm_Street
e|When does Freddy Krueger attack his victims?|In their dreams|At full moon|On Halloween|On the phone|Coffee helps for a while.
m|Which later star made his film debut in A Nightmare on Elm Street?|Johnny Depp|Tom Cruise|Brad Pitt|Keanu Reeves|His character is swallowed by a bed.
m|What colours are the stripes on Freddy’s sweater?|Red and green|Black and white|Red and blue|Orange and black|Wes Craven read that the pair is hard on the eyes.
h|Who directed the first A Nightmare on Elm Street?|Wes Craven|John Carpenter|Sam Raimi|Tobe Hooper|He later made Scream.
@Scream|movies|Scream_(1996_film)
e|What does the voice on the phone ask in Scream?|What’s your favourite scary movie?|Are you alone in the house?|Do you want to play a game?|Have you checked the children?|She was making popcorn.
m|What is the name of the town in Scream?|Woodsboro|Haddonfield|Springwood|Derry|Woodsboro, California.
m|How many killers are there in the first Scream?|Two|One|Three|Four|That is the trick.
@The Texas Chain Saw Massacre|movies|The_Texas_Chain_Saw_Massacre
e|What is the masked man with the chain saw called?|Leatherface|Pinhead|Ghostface|Candyman|Gunnar Hansen played him.
h|In which year did The Texas Chain Saw Massacre come out?|1974|1968|1980|1984|Tobe Hooper directed it.
@The Shining|movies|The_Shining_(film)
e|What is REDRUM spelled backwards?|Murder|Nothing|Danger|Mirror|Danny writes it on the door.
m|Which room is Danny told to stay out of in the film?|237|217|101|1408|In the book it is 217.
m|What is the name of the hotel in The Shining?|The Overlook|The Bates|The Great Northern|The Dolphin|It closes for the winter.
@The Exorcist|movies|The_Exorcist
e|What is the name of the girl in The Exorcist?|Regan|Carrie|Samara|Carol Anne|Linda Blair played her.
@The Ring|movies|The_Ring_(2002_film)
e|How long do you have after watching the tape in The Ring?|Seven days|One hour|A month|Until midnight|The phone rings to tell you.
@Hellraiser|movies|Hellraiser
m|What opens the door to the Cenobites in Hellraiser?|A puzzle box|A mirror|A spell book|A phone call|It is called the Lament Configuration.
@Child's Play|movies|Child's_Play_(1988_film)
e|What is the name of the killer doll in Child's Play?|Chucky|Annabelle|Slappy|M3GAN|He starts out as a Good Guy doll.
`;
function parseFacts(text){let source,category,page;return text.trim().split('\n').filter(Boolean).flatMap(line=>{
 if(line.startsWith('@')){[source,category,page]=line.slice(1).split('|');return [];}
 const[difficulty,q,answer,a,b,c,explanation]=line.split('|');
 return [{source,category,difficulty:levels[difficulty],q,answers:[answer,a,b,c],correct:0,explanation,provenance:'warp-zone trivia (v0.52+); subject page linked for review',citations:[{label:source,url:'https://en.wikipedia.org/wiki/'+page}]}];
});}
const WARP_TRIVIA=parseFacts(FACTS);
const WARP_TRIVIA_THEMES=[
 {tag:'smb3',title:'Grass Land to Dark Land · Super Mario Bros. 3',icon:'🍃',source:'Super Mario Bros. 3',description:'Super Leaves, Koopalings, airships, Warp Whistles and the World 1 map.',sources:['Super Mario Bros. 3']},
 {tag:'candyland',title:'Gumdrop Pass · Candy Land',icon:'🍭',source:'Candy Land',description:'King Kandy, Princess Lolly, Lord Licorice and the colour cards that ruin friendships.',sources:['Candy Land']},
 {tag:'chutes',title:'Up the Ladder · Chutes and Ladders & Kaa',icon:'🪜',source:'Chutes and Ladders',description:'Good deeds, bad deeds, Snakes and Ladders history and the python waiting on the last square.',sources:['Chutes and Ladders','The Jungle Book']},
 {tag:'monopoly',title:'Do Not Pass Go · Monopoly',icon:'🎩',source:'Monopoly',description:'Houses, hotels, railroads, jail and Rich Uncle Pennybags.',sources:['Monopoly']},
 {tag:'clue',title:'In the Library · Clue',icon:'🔎',source:'Clue',description:'Six suspects, six weapons, nine rooms and the 1985 movie.',sources:['Clue']},
 {tag:'workaholics',title:'TelAmeriCorp Orientation · Workaholics',icon:'🐻',source:'Workaholics',description:'Rancho Cucamonga, the cubicle, the roof chairs and the bear coat.',sources:['Workaholics']},
 {tag:'machines',title:'Please Comply · Evil Movie Machines',icon:'🤖',source:'RoboCop',description:'HAL, Skynet, ED-209, killer trucks, killer malls and one very good dancer.',sources:['RoboCop','The Terminator','2001: A Space Odyssey','Westworld','Maximum Overdrive','Chopping Mall','Tron','The Black Hole','WarGames','Ex Machina','Metropolis','Short Circuit','M3GAN','The Matrix']},
 {tag:'scifi',title:'Would You Like to Know More? · Space Movies',icon:'🛸',source:'Star Wars',description:'Two suns, three boards of chess, one power loader and a very small galaxy.',sources:['Star Wars','Star Trek','Aliens','Alien','Starship Troopers','Men in Black','Moon']},
 {tag:'slashers',title:'What’s Your Favourite Scary Movie? · Slashers',icon:'🔪',source:'Scream',description:'Camps, lakes, dreams, phone calls and one hotel that closes for the winter.',sources:['Halloween','Friday the 13th','A Nightmare on Elm Street','Scream','The Texas Chain Saw Massacre','The Shining','The Exorcist','The Ring','Hellraiser',"Child's Play"]},
 {tag:'castlevania',title:'Wall Meat & Whips · Castlevania',icon:'🦇',source:'Castlevania',description:'Belmonts, candles, Medusa Heads, sub-weapons and the NES trilogy.',sources:['Castlevania']}
];
Object.assign(exports,{WARP_TRIVIA,WARP_TRIVIA_THEMES});
