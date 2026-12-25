// Dec 25 roster additions (ROADMAP R126, R134): the I Love Lucy apartment house with the candy factory's supervisor, and the TelAmeriCorp floor from
// Workaholics. Same row format as legendsPack5.js: [id, name, source, icon, photo page, perk, flavour line]; the lines are our own words.
const PERKS6={
 explorer:'Explorer: +1 point at every landmark.',
 competitor:'Competitor: +1 point on every minigame win.',
 survivor:'Survivor: starts every run with a shield.',
 scavenger:'Scavenger: bonus spaces pay +1 extra.'};
const ROWS6=[
 // ---- I Love Lucy (the chocolate factory game)
 ['lucy-ricardo','Lucy Ricardo','I Love Lucy','🍫','Lucille Ball','competitor','Redhead with a plan. The plan involves a disguise, a lie and a great deal of chocolate.'],
 ['ethel-mertz','Ethel Mertz','I Love Lucy','🧁','Vivian Vance','survivor','Landlady, best friend, accomplice. Says it is a terrible idea and then holds the ladder.'],
 ['ricky-ricardo','Ricky Ricardo','I Love Lucy','🥁','Desi Arnaz','explorer','Bandleader at the Tropicana. Comes home to something burning, usually an explanation.'],
 ['fred-mertz','Fred Mertz','I Love Lucy','🎩','William Frawley','scavenger','Belt above the ribs, wallet welded shut. Counts the chocolates and then the people.'],
 ['candy-supervisor','The Candy Factory Supervisor','I Love Lucy','📋','Elvia Allman','competitor','Runs the wrapping room like a battleship. Pleased exactly once, and it made everything worse.'],
 ['lucille-ball','Lucille Ball','I Love Lucy','📺','Lucille Ball','explorer','Comedian, studio boss, and the reason a starship ever got a second pilot. Here as herself.'],
 // ---- the film games: Box Office Bomb and Movie Link
 ['les-grossman','Les Grossman','Tropic Thunder','💼','Les Grossman','competitor','Studio boss. Reads two things: the grosses and the room. Dances exactly when it hurts the most.'],
 ['kirk-lazarus','Kirk Lazarus','Tropic Thunder','🎭','Robert Downey Jr.','explorer','Five-time award winner who does not break character until the commentary track.'],
 ['jeff-portnoy','Jeff Portnoy','Tropic Thunder','🍗','Jack Black','survivor','Star of the family comedies with all the noises. Having a very bad week in the jungle.'],
 ['tugg-speedman','Tugg Speedman','Tropic Thunder','🐼','Ben Stiller','competitor','Action star of six identical sequels. Adopted a panda for about an hour.'],
 ['jerry-gerber','Jerry','Be Kind Rewind','🧲','Jack Black','scavenger','Got a bit magnetised at the power station and wiped every tape in the shop. Will re-film them himself. All of them.'],
 ['mike-coolwell','Mike','Be Kind Rewind','📼','Yasiin Bey','explorer','Minds the last video shop in Passaic. Camera, cardboard and a very short deadline.'],
 // ---- the people of Shamb Golf Story
 ['shooter-mcgavin','Shooter McGavin','Happy Gilmore','🧥','Christopher McDonald','competitor','Gold jackets, finger pistols, and a tour he considers personal property.'],
 ['al-czervik','Al Czervik','Caddyshack','🎉','Rodney Dangerfield','scavenger','Condo king with a golf bag that has a radio, a tap and a telephone in it. Tips everybody. Insults everybody.'],
 ['ty-webb','Ty Webb','Caddyshack','🧘','Chevy Chase','explorer','Best golfer at the club. Has never kept score and is not sure why you would.'],
 ['judge-smails','Judge Smails','Caddyshack','⚓','Ted Knight','competitor','Runs the club, the court and, for eleven seconds, a boat.'],
 ['danny-noonan','Danny Noonan','Caddyshack','🏌️','Michael O\'Keefe','survivor','Caddie with a scholarship problem and one very important putt.'],
 ['john-hammond','John Hammond','Jurassic Park','🦟','Richard Attenborough','explorer','Spared no expense, except on the computers.'],
 ['dennis-nedry','Dennis Nedry','Jurassic Park','💾','Wayne Knight','scavenger','Systems man, underpaid by his own calculations. Always says the magic word last.'],
 ['ellie-sattler','Dr. Ellie Sattler','Jurassic Park','🌿','Laura Dern','survivor','Paleobotanist. Will put her whole arm into the problem.'],
 ['sam-bell','Sam Bell','Moon','🌕','Sam Rockwell','survivor','Three years alone on the far side of the Moon, a model village and a very polite computer.'],
 // ---- the tour field of Shooter McGavin's Pro Tour (Dec 25)
 ['mr-larson','Mr. Larson','Happy Gilmore','👞','Richard Kiel','survivor','Seven feet of golf fan. Would like his shirt pressed and that man to apologise.'],
 ['virginia-venit','Virginia Venit','Happy Gilmore','📋','Julie Bowen','explorer','Runs the press for the whole tour. Has met one interesting golfer in nine years.'],
 ['grandma-gilmore','Grandma Gilmore','Happy Gilmore','🧶','Frances Bay','survivor','Lost the house, kept the kisses. The reason anybody is out here at all.'],
 ['raoul-duke','Raoul Duke','Fear and Loathing in Las Vegas','🚬','Johnny Depp','explorer','Doctor of journalism. Here to cover the tournament, if this is the tournament.'],
 ['dr-gonzo','Dr. Gonzo','Fear and Loathing in Las Vegas','🧳','Benicio del Toro','scavenger','Attorney, caddie, cargo. As your attorney he advises the five iron.'],
 ['hugo-reyes','Hurley','Lost','🏌️','Jorge Garcia','explorer','Built a golf course on the worst island in the world because everybody needed one nice day.'],
 ['jack-shephard','Jack Shephard','Lost','🩺','Matthew Fox','competitor','Surgeon. Fixes people, leads people, shouts at the sky. Slices under pressure.'],
 ['john-locke-lost','John Locke','Lost','🔪','Terry O\'Quinn','survivor','Sold boxes, found faith. Tells the ball what it can\'t do. The ball listens.'],
 ['kate-austen','Kate Austen','Lost','🌴','Evangeline Lilly','survivor','Already on the next hole. Nobody saw her leave.'],
 ['james-sawyer-ford','Sawyer','Lost','📚','Josh Holloway','scavenger','Owns every ball on the island and a nickname for everyone who lost one.'],
 ['ben-linus','Ben Linus','Lost','🐇','Michael Emerson','competitor','Says the wind is behind you. The wind is not behind you.'],
 ['desmond-hume','Desmond Hume','Lost','⏱️','Henry Ian Cusick','explorer','Pushes the button every 108 minutes and putts in between, brother.'],
 ['jack-torrance','Jack Torrance','The Shining','🪓','Jack Nicholson','competitor','Took the winter job for the quiet. The quiet took the job seriously.'],
 ['wendy-torrance','Wendy Torrance','The Shining','⚾','Shelley Duvall','survivor','Did all of the actual caretaking. Good swing with a bat, better reasons.'],
 ['lloyd-bartender','Lloyd','The Shining','🥃','Joe Turkel','scavenger','The best bartender between Timbuktu and Portland. Your money is no good here.'],
 ['dave-bowman','Dave Bowman','2001: A Space Odyssey','👨‍🚀','Keir Dullea','explorer','Commander, jogger, unflappable. Would like the doors opened now, please.'],
 // ---- Workaholics
 ['adam-demamp','Adam DeMamp','Workaholics','💪','Adam DeVine','competitor','Self-appointed alpha of the cubicle. Sells nothing, flexes at everything.'],
 ['blake-henderson','Blake Henderson','Workaholics','🐻','Blake Anderson','survivor','Hair like a lion, coat like a bear, no meetings before noon.'],
 ['anders-holmvik','Anders Holmvik','Workaholics','🏊','Anders Holm','explorer','College swimmer, future manager, currently on the roof of his own house with the other two.'],
 ['karl-hevacheck','Karl Hevacheck','Workaholics','🚐','Kyle Newacheck','scavenger','Freelance everything. Whatever you need, it is in the van. Do not ask how long.'],
 ['jillian-belk','Jillian Belk','Workaholics','🐱','Jillian Bell','explorer','Office assistant with the strongest group-hug game in Rancho Cucamonga.'],
 ['alice-murphy','Alice Murphy','Workaholics','☎️','Maribeth Monroe','competitor','The boss. Knows precisely what those three did and is choosing which of them to look at.'],
 ['montez-walker','Montez Walker','Workaholics','🧊','Erik Griffin','scavenger','Top salesman, loud husband, keeps his lunch where nobody will ever look.'],
 ['bill-telamericorp','Bill','Workaholics','🖇️','Bill Stinchcomb','survivor','Sits near the printer. Has seen it all and filed a small part of it.'],
 ['waymond-womano','Waymond','Workaholics','📎','Waymond Lee (actor)','explorer','The quietest man at TelAmeriCorp until exactly the wrong moment.'],
];
const NEW_CHARACTERS6=ROWS6.map(([id,name,source,icon,actor,perk,line,extra={}])=>({
 id,name,source,icon,actor,assetKey:'char:'+id,unlockAt:999,perkType:perk,perk:PERKS6[perk]||PERKS6.competitor,unlockPhrase:line,
 unlockHint:extra.hint||`Win minigames or visit a ${source} landmark to recruit ${name}.`
}));
// the board landmarks for the sources that had none (src/data/iconicPlaces.js names them)
const NEW_SOURCES6=['I Love Lucy','Workaholics','Tropic Thunder','Be Kind Rewind','Moon','Fear and Loathing in Las Vegas','Lost','The Shining'];
Object.assign(exports,{NEW_CHARACTERS6,ROWS6,NEW_SOURCES6});
