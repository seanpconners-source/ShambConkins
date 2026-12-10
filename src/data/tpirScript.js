// THE PRICE IS RIGHT, MORE TALK (owner, Nov 26: "the showcase needs to show off each item longer... things in between like 'and you'll be
// using that luggage set on your trip to Jamaica'... have Bob comment... describe the trips... Bob and the announcer say the names often...
// a parting gift... a new car is a big deal"). Everything here is spoken (src/data/tpirVoice.js turns each row into a line; the voice tool
// tools/gameshow/tpir-voice.mjs makes the clips). The text on screen is the same text, so a bubble with it plays the clip.

// the announcer's bridge between a showcase's prizes: [after the 1st prize, after the 2nd prize] per showcase id (src/data/showCatalog.js)
const SHOWCASE_TIES={
 beach:['And once you have the hang of those paddle boards, you\'ll be riding the waves in sunny Mexico!','And when you get home, you\'ll be strapping those boards to the roof of your brand new ride!'],
 paris:['Start every morning with a perfect espresso, just like they do on the Left Bank!','And when you get back from Paris, you\'ll be zipping around town, European style!'],
 rockstar:['Every rock star needs a guitar, and every guitar needs a stage. So we\'re sending you to Music City!','And when the tour is over, you\'ll be riding off into the sunset!'],
 camping:['You\'ll need all that gear, because you\'re going camping in the most famous park in America!','And you won\'t have to sleep on the ground, because you\'ll be pulling your own home on wheels!'],
 sunny:['You\'ll be pouring drinks like a pro, and you\'ll be doing it in the City of Brotherly Love!','And to get you home after last call... you won\'t be taking the bus!'],
 islands:['You\'ll be lounging in style. But first, aloha!','And while you\'re in the islands, you\'ll want something to ride the waves... so take one home!'],
 home:['And after a long day on that sectional, you\'ll sleep like a baby!','And every home needs something in the driveway!'],
 winter:['Soak those aching muscles after a long day on the slopes of Aspen!','And for getting around when the snow piles up...'],
 japan:['Practice your gaming at home, then head to the land where it all began!','And when you get back, you\'ll be driving a classic from Japan!'],
 lake:['Paddle the calm water in the morning, and cast a line in the afternoon!','And when the whole family wants to come along, there\'s room for everybody on this one!'],
 vegas:['Practice your poker face at home, then take it to the tables in Sin City!','And you\'ll cruise down the Strip in a classic American muscle car!'],
 fitness:['You\'ll ride with the best instructors in the world, and then you\'ll pump some iron!','And when you\'re in the best shape of your life, you\'ll want to hit the trails!'],
 maestro:['You\'ll be playing the classics, and then you\'re off to the Great White Way!','And for the grand finale... the grandest piano of them all!'],
 ireland:['You\'ll practice your swing, because you\'re playing the links on the Emerald Isle!','And back home, you\'ll take the scenic route with the top down!'],
 italy:['Make a perfect pizza at home, and then taste the real thing in the Eternal City!','And to zip through the streets like a Roman...'],
 cruise:['You\'ll be packed and ready, because you\'re setting sail for the Caribbean!','And once you\'re back on dry land, you\'ll be out on the water in your own boat!'],
 cowboy:['Smoke the perfect brisket, and then head out west to the wide open range!','And every cowboy needs a trusty horse... with a few hundred more horsepower!'],
 gamer:['Your new rig is ready for battle. And when you need a break, there\'s a classic waiting for you!','And to drive to the next tournament... ready, player one?'],
 wedding:['That\'s a beautiful ring, and after the big day, you\'ll honeymoon in paradise!','And the happy couple will drive off in style, cans rattling behind them!'],
 backyard:['Fire up the grill, but you\'re going to need a whole kitchen out back for this party!','And to haul in the supplies, you\'ll need a truck!'],
 roadtrip:['Pack up the gear, because this road trip goes all the way to the end of the road, in the Florida Keys!','And you\'ll be traveling in the most famous trailer on the highway!'],
 greece:['Dinner on the patio, under the stars, is just a warm-up for the Greek isles!','And back home, you\'ll go anywhere in all-wheel drive!'],
 kitchen:['Cook up a feast, and keep the perfect bottle ready to go with it!','And to really know your wine, we\'re sending you straight to the source!'],
 twins:['Two bikes, for two riders, and the doubles don\'t stop there!','You\'ll see double in the driveway too, because there\'s another one!'],
 speed:['Learn the racing line on the go-kart, then step up to two wheels and a whole lot more speed!','And for the fastest finish of all...'],
 retirement:['Put your feet up! But not for too long, because you\'re going to Alaska!','And when you get back, you\'ll tour the neighborhood, or the golf course, in style!'],
 tropics:['Soak under the stars, and then soak up the sun in the South Pacific!','And for some fun on the water...'],
 adventure:['Ride the trails at home, then explore the rainforest in Costa Rica!','And you\'ll be ready for any road, or no road at all!'],
 london:['A clock fit for Big Ben himself, and then it\'s tea time in London!','And back home, you\'ll be hauling it all in your own pickup!'],
 mountains:['Warm up in your own sauna, and then breathe the mountain air in the Swiss Alps!','And to take the mountains with you wherever you go...'],
 tinyhome:['Power and sunshine, off the grid, for the most important part of this showcase!','Your very own home on wheels!'],
 family:['Hours of fun in the backyard, and then the happiest place on Earth!','And the whole family will fit in this one!']};
// the announcer describes the trip like the show does (after "It's a trip to ...!")
const TRIP_DESC={// the real show names the airline, the hotel and what is included (R78, Dec 9)
 'trip-hawaii':'You\'ll fly round trip for two on Hawaiian Airlines to Maui, for six nights at the Wailea Beach Resort by Marriott. Your trip includes a sunset luau, and a snorkel cruise to Molokini!',
 'trip-paris':'You\'ll fly round trip for two on Air France to Paris, for six nights at the Hotel Barriere Le Fouquet\'s on the Champs-Elysees. Includes a dinner cruise on the Seine, and a private tour of the Louvre!',
 'trip-rome':'You\'ll fly round trip for two on ITA Airways to Rome, for seven nights at the Hotel Hassler at the top of the Spanish Steps. Includes a guided tour of the Colosseum, and a cooking class with a Roman chef!',
 'trip-london':'You\'ll fly round trip for two on British Airways to London, for six nights at The Savoy. Includes tickets to a West End show, and a ride on the London Eye!',
 'trip-ireland':'You\'ll fly round trip for two on Aer Lingus to Dublin, for seven nights, ending with three nights at Ashford Castle. Includes a rental car, and a tour of the Cliffs of Moher!',
 'trip-greece':'You\'ll fly round trip for two on Delta Air Lines to Athens, then on to Santorini, for six nights at the Canaves Oia Suites. Includes a sunset catamaran cruise of the islands!',
 'trip-tokyo':'You\'ll fly round trip for two on Japan Airlines to Tokyo, for seven nights at the Park Hyatt Tokyo. Includes rail passes for the bullet train, and a sushi class!',
 'trip-australia':'You\'ll fly round trip for two on Qantas to Sydney, Australia, for eight nights at the Park Hyatt Sydney. Includes a show at the Opera House, and the Harbour Bridge Climb!',
 'trip-cancun':'You\'ll fly round trip for two on American Airlines to Cancun, Mexico, for six nights at the all-inclusive Hyatt Ziva Cancun. All your meals and drinks are included!',
 'trip-cabo':'You\'ll fly round trip for two on Alaska Airlines to Cabo San Lucas, for six nights at the all-inclusive Hacienda Encantada. Includes a sunset cruise to the famous arch!',
 'trip-jamaica':'You\'ll fly round trip for two on JetBlue to Montego Bay, Jamaica, for seven nights at the all-inclusive Sandals Royal Caribbean. Includes a trip to Dunn\'s River Falls!',
 'trip-bahamas':'You\'ll fly round trip for two on Delta Air Lines to Nassau, for six nights at Atlantis Paradise Island. Includes a swim with the dolphins at Dolphin Cay!',
 'trip-costa-rica':'You\'ll fly round trip for two on United Airlines to Costa Rica, for seven nights at the Tabacon Thermal Resort beside the Arenal Volcano. Includes a zip line canopy tour!',
 'trip-tahiti':'You\'ll fly round trip for two on Air Tahiti Nui to Tahiti, then on to Bora Bora, for seven nights in an overwater bungalow at the Conrad Bora Bora Nui!',
 'trip-fiji':'You\'ll fly round trip for two on Fiji Airways to Nadi, for seven nights at the Likuliku Lagoon Resort. Includes snorkeling, kayaking, and spa treatments for two!',
 'trip-bali':'You\'ll fly round trip for two on Singapore Airlines to Bali, for eight nights in a private pool villa at the Four Seasons Resort at Jimbaran Bay. Includes a tour of the rice terraces!',
 'trip-alaska':'You\'ll fly round trip for two to Seattle, then sail seven nights aboard Princess Cruises\' Discovery Princess through Alaska\'s Inside Passage, with a balcony stateroom and a front row seat to the glaciers!',
 'trip-caribbean':'You\'ll fly round trip for two to Miami, then sail seven nights aboard Royal Caribbean\'s Icon of the Seas to four ports in the Caribbean, in a balcony stateroom!',
 'trip-mediterranean':'You\'ll fly round trip for two to Barcelona, then sail ten nights aboard Celebrity Cruises\' Celebrity Beyond, with stops in Monaco, Florence, and Rome!',
 'trip-nyc':'You\'ll fly round trip for two on JetBlue to New York City, for five nights at the Marriott Marquis in Times Square, with orchestra seats to a hit Broadway show!',
 'trip-vegas':'You\'ll fly round trip for two on Southwest Airlines to Las Vegas, for four nights in a suite at the Bellagio, with tickets to a headline show!',
 'trip-disney':'You\'ll fly round trip for the family on Southwest Airlines to Orlando, for six nights at Disney\'s Grand Floridian Resort, with park tickets for the whole family!',
 'trip-aspen':'You\'ll fly round trip for two on United Airlines to Aspen, Colorado, for six nights at The Little Nell, with lift tickets and ski lessons!',
 'trip-yellowstone':'You\'ll fly round trip for two on Delta Air Lines to Jackson Hole, for six nights at the Old Faithful Inn, with a guided wildlife safari through Yellowstone!',
 'trip-napa':'You\'ll fly round trip for two on Alaska Airlines to San Francisco, for five nights at the Meritage Resort in Napa, with private wine tastings and a hot air balloon ride!',
 'trip-nashville':'You\'ll fly round trip for two on Southwest Airlines to Nashville, for five nights at the Gaylord Opryland Resort, with tickets to the Grand Ole Opry!',
 'trip-new-orleans':'You\'ll fly round trip for two on Delta Air Lines to New Orleans, for five nights at the Hotel Monteleone in the French Quarter, with a riverboat jazz cruise on the Mississippi!',
 'trip-key-west':'You\'ll fly round trip for two on American Airlines to Key West, for five nights at the Casa Marina, a Waldorf Astoria resort, with a sunset sail!',
 'trip-philly':'You\'ll take Amtrak round trip for two to Philadelphia, for a weekend at the Ritz-Carlton, with a cheesesteak tour, and a night at Paddy\'s Pub!',
 'trip-iceland':'You\'ll fly round trip for two on Icelandair to Reykjavik, for six nights at The Retreat at Blue Lagoon. Includes a Northern Lights tour!',
 'trip-switzerland':'You\'ll fly round trip for two on SWISS to Zurich, then ride the Glacier Express to Zermatt, for seven nights at the Riffelalp Resort!'};
// the announcer on a car / a big finisher, after "It's a new ...!"
const CAR_DESC=['It comes with a backup camera, Bluetooth, heated seats, and alloy wheels!','It comes with a touchscreen, Apple CarPlay, keyless entry, and that new car smell!',
 'Fully loaded, with a sunroof, a premium sound system, and lane assist!','It comes with all-wheel drive, a power liftgate, and room for the whole family!'];
// Bob's little comments while a showcase is presented / bid on
const BOB_COMMENTS=['Isn\'t that something?','Oh, that\'s a beautiful showcase!','I\'d bid on that one myself!','Now that\'s a showcase!','Wow! Look at that!','Oh, that\'s nice. Very nice.'];
// a player who's out: the host and the announcer say goodbye like the show
const GOODBYE=['Thank you so much for playing The Price Is Right!','You\'ll go home with a lifetime supply of Rice-A-Roni, the San Francisco treat, and a copy of The Price Is Right home game! Thanks for playing!'];
// the parting gifts (owner, Nov 27: not always Rice-A-Roni, always the home game): [prize photo id, the announcer's line]
const HOME_GAME='tpir-home-game';
const PARTING=[['rice-a-roni',GOODBYE[1]],
 ...[['spam','a year\'s supply of Spam'],['crest-strips','a year\'s supply of Crest 3D Whitestrips'],['kraft-mac','a year\'s supply of Kraft Macaroni and Cheese'],
  ['charmin-case','a year\'s supply of Charmin toilet paper'],['pop-tarts-case','a year\'s supply of Pop-Tarts'],['folgers-case','a year\'s supply of Folgers coffee'],
  ['ramen-case','a year\'s supply of Maruchan ramen noodles'],['oreo-case','a year\'s supply of Oreo cookies']].map(([id,g])=>[id,`You'll go home with ${g}, and a copy of The Price Is Right home game! Thanks for playing!`,g])];
// a new car! (the host's line after the name; the announcer's shout is 'A NEW CAR!')
const NEW_CAR=['you just won a NEW CAR!'];
// the host with a name in front: "<name>, " + one of these (each its own clip, the name its own clip: tpirVoice nm-*)
const WITH_NAME=['tell us a little about yourself!','where are you from?','what do you do for a living?','what\'s your bid?','come on up here!','you\'re going to the Showcase!','thank you for playing The Price Is Right!','you just won a NEW CAR!',
 'it\'s your turn!','spin the wheel!','here\'s your showcase!','congratulations!','you did it!','oh, I\'m sorry.','come on down!','you\'re our big winner today!','here we go!','step up to the wheel!',
 'you were our top winner on the wheel, so you decide. Do you want to bid on this showcase, or pass it?'];
// higher or lower than $N (Punch-a-Bunch): one clip per amount
const HL_MAX=120;
// THE SHOW'S TALK (owner, Dec 9: "lots more banter, some getting to know the contestants, make it like the real show")
// the announcer and the host trade a line at the top of the show: [announcer, host]
const BANTER=[["Bob, you look fantastic today!","Thank you. I've been told it's the lighting."],["Great crowd today, Bob!","They sure are. Some of them have been waiting outside since four in the morning!"],
 ["Bob, I brought you a little something.","Is it a new car? ... It's not a new car."],["Bob, I hear we're giving away a lot of prizes today!","That's right, Rich! And every one of them is going home with somebody in this audience."],
 ["Bob, did you get a haircut?","I did! Thank you for noticing, Rich. Nobody else did."]];
const CROWD_LINES=["Look at this crowd! What a wonderful audience we have today!","I see a lot of homemade T-shirts out there. I love them!","Somebody in this audience is going home with a new car today. Maybe!"];
// the host asks the contestant who just came up on stage (said "<name>, <question>")
const MEET_ASK=['tell us a little about yourself!','where are you from?','what do you do for a living?'];
// a contestant's answer when their character has no line of their own (not voiced: they're in a speech bubble)
const MEET_ANSWERS={about:["I've been watching this show since I was a little kid, Bob!","I'm a huge fan! I made this shirt myself!","I'm here with my whole family. Hi, Mom!","I just got married last week, Bob!","I've been waiting my whole life for this!"],
 from:["I'm from Philadelphia, Bob! Go Birds!","Right here in Los Angeles!","I drove all night from Phoenix to be here!","A little town in Ohio. Hi, everybody back home!","I'm from Scranton, Pennsylvania!"],
 job:["I'm a bartender, Bob!","I'm a schoolteacher. Hi, kids!","I sell paper. It's a great job, Bob!","I'm a nurse, I work nights!","I'm between jobs right now, Bob."]};
const MEET_REACT=["Well, isn't that something!","Ha! I like that!","Wonderful! Let's see if we can send you home with something nice.","You heard it here first, folks!","Oh, the audience loves you already!"];
const MEET_GO=["Good luck! Let's play a game!","All right, let's see what you're playing for!","Stand right here with me, and let's play!"];
// the winner's family on stage, before the sign-off
const FAMILY_LINES=["Look at this family! Come on, everybody, give them a big hand!","Get in there! Give your family a hug!","Now that's what I call a happy family!"];
// a line that ends with a name ("Welcome back... We're here with <name>!"): the lead is one clip, the name another
const NAME_LEADS=["Welcome back to The Price Is Right! We're here with","And"];
Object.assign(exports,{BANTER,CROWD_LINES,MEET_ASK,MEET_ANSWERS,MEET_REACT,MEET_GO,FAMILY_LINES,NAME_LEADS,SHOWCASE_TIES,TRIP_DESC,CAR_DESC,BOB_COMMENTS,GOODBYE,PARTING,HOME_GAME,NEW_CAR,WITH_NAME,HL_MAX});
