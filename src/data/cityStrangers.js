"use strict";
// City game: STRANGERS (Dec 26, owner: "start the strangers and random encounters now. We can make little sub stories that
// will help me to learn what I want to do for the main story... Lets make lots of these!!!"). Each stranger is a character
// from the game's roster who turns up somewhere real, with a little story in parts (one part unlocks the next). A part is
// a short mission run by mw/encounters.js. They show on the map as a yellow ? while a part is waiting for you.
//  face/name  roster id + the name on screen; body 'm'|'f' = the 3D body they stand in
//  at         where they wait: [x,z] or 'poi:<id>' (a place in places.js POIS); hours [from,to] = only then (game clock)
//  parts      [{title, intro:[lines], steps:[...], pay, done, rumor}]: a rumor is a hint at something bigger (a seed for the
//             main story, kept in the phone's STORIES list)
// steps (mw/encounters.js runs them):
//  {to, r, car, foot, timer, keepCar, minHp, clean, line}   get there (car = in a vehicle, foot = on foot, clean = no stars)
//  {any:[...], r, ...}                                    every one of these, any order
//  {stay:secs, at, r, car, line}                          stay there that long (watch, wait, be the ball)
//  {fight:n, at, gun, who, line}                          n people come at you there; knock them all down
//  {chase:who, at, line}                                  somebody runs: catch them and knock them down
//  {speed:mph, car, line}                                 hit that speed in a vehicle
//  {say:[lines]}                                          (any step) things the stranger says on the way, one every few seconds
// Places in Cincinnati, Covington/Newport, Indianapolis, Gary and Chicago. All the dialogue is our own.
const CHAINS=[
 {id:'docbrown',face:'docbrown',name:'Doc Brown',body:'m',at:'poi:ut',parts:[
  {title:'GREAT SCOTT!',intro:['Doc Brown: You! Do you have a car? Good. Somebody pawned my flux regulator at Cash America and I need it before the storm hits!'],
   steps:[{to:'poi:cin-pawn',r:12,car:true,timer:200,line:'Doc Brown: That\'s it! The little blue one. Now to Lunken Airport, the hangar is wired for the lightning!'},
    {to:[1950,330],r:16,car:true,keepCar:true,timer:220,say:['Doc Brown: Watch the potholes, this is delicate equipment!','Doc Brown: Did you know Cincinnati had a working subway once? Neither did anybody else.']}],
   pay:500,done:'Doc Brown: One point twenty-one gigawatts, right on schedule. I owe you one.',rumor:'Doc keeps talking about "the night the river ran backwards". He says it happens again soon.'},
  {title:'88 MILES PER HOUR',intro:['Doc Brown: The regulator works, but I need a test run. Get any car up to 88 on the highway and keep it together!'],
   steps:[{speed:88,car:true,line:'Doc Brown: EIGHTY-EIGHT! Did you see the sparks? No? Well, I did.'},{to:'poi:ut',r:16,car:true,minHp:.4}],
   pay:700,done:'Doc Brown: Union Terminal was a train station, a museum and soon, if I\'m right, a time machine garage.',rumor:'A man in a white suit asked Doc where he got the parts. Doc didn\'t like him.'}]},
 {id:'thedude',face:'the-dude',name:'The Dude',body:'m',at:[600,700],parts:[
  {title:'THE RUG',intro:['The Dude: Some guy just walked out of my place with my rug, man. It really tied the room together. He went that way!'],
   steps:[{chase:'m',line:'The Dude: Far out. Okay, now we need to get it back home. Bring it to the Riverside Cottage, man.'},{to:'poi:ky-cottage',r:10,foot:true}],
   pay:300,done:'The Dude: That rug really ties the room together. Want a White Russian? No? More for me.',rumor:'The guy who took the rug said "the Riverboat King sends his regards".'},
  {title:'THE RINGER',intro:['The Dude: Walter says we gotta drop a bag at the Newport Levee. It\'s a ringer, man. There\'s just dirty laundry in it.'],
   steps:[{to:[372,630],r:12,car:true,timer:150,line:'The Dude: Oh man. Those are nihilists. They believe in nothing.'},{fight:3,at:[372,630],line:'The Dude: Wow. You really handled that. I\'m gonna go lie down.'}],
   pay:600,done:'The Dude: The Dude abides. And now he\'s got bowling money.',rumor:'The nihilists work for somebody across the river. Nobody says the name.'}]},
 {id:'kramer',face:'cosmo-kramer',name:'Kramer',body:'m',at:'poi:cin-skyline',parts:[
  {title:'FIVE-WAY',intro:['Kramer: Oh, mama! I just had a five-way! Jerry\'s at the Cincinnatian and he\'s never had one. Get this to him hot, and do NOT spill it!'],
   steps:[{to:'poi:cin-hotel',r:12,car:true,keepCar:true,minHp:.6,timer:150,say:['Kramer: The onions! Watch the onions!','Kramer: You know they put chocolate in this? Chocolate!']}],
   pay:350,done:'Kramer: He loved it! Now he wants a coney. Jerry, you\'re a madman!',rumor:'Kramer has a business idea: chili at a bar on a riverboat. He needs a boat.'},
  {title:'THE BIG SALAD',intro:['Kramer: I\'m opening a stand at Findlay Market. Get me there before the morning rush and help me set up!'],
   steps:[{to:[-108,-668],r:12,car:true,timer:180},{stay:12,at:[-108,-668],r:8,line:'Kramer: We\'re open! Giddy-up!',say:['Kramer: Here\'s the bit: chili... in a salad!','Kramer: People will line up around the block!']}],
   pay:450,done:'Kramer: Sold out in an hour! Well. I sold one. To myself.',rumor:'Someone is buying up the stalls at Findlay Market. All cash.'}]},
 {id:'charlie',face:'charlie',name:'Charlie',body:'m',at:'poi:ky-hofbrau',hours:[10,23],parts:[
  {title:'THE WAITRESS',intro:['Charlie: Dude. The Waitress is working at Arnold\'s today. I gotta get there before her shift ends. Drive me!'],
   steps:[{to:'poi:cin-arnolds',r:12,car:true,timer:170,say:['Charlie: She doesn\'t know I\'m coming. That\'s the romance part.','Charlie: I brought her a gift. It\'s a rat. A dead one. It\'s a joke! Kind of!']}],
   pay:250,done:'Charlie: She said "get out". That\'s a "maybe", right? Write that down.',rumor:'Charlie swears the rats under Over-the-Rhine are organized. He calls their boss "the Rat King".'},
  {title:'RAT KING',intro:['Charlie: I found them. The Rat King\'s guys, in Gary. They took my Kitten Mittens prototypes. We\'re going in.'],
   steps:[{to:[-6342,-8090],r:14,car:true},{fight:3,at:[-6342,-8090],line:'Charlie: KITTEN MITTENS! Now get me out of here before the cops come.'},{to:'poi:ky-hofbrau',r:14,car:true,clean:true}],
   pay:900,done:'Charlie: Paddy\'s is gonna be rich. Rich, dude!',rumor:'In Gary, people say a steel mill that closed years ago still has its lights on at night.'}]},
 {id:'frank',face:'frank',name:'Frank Reynolds',body:'m',at:'poi:cin-hardrock',parts:[
  {title:'EGG BUSINESS',intro:['Frank: I got a bag of cash and a hot tip on a card game in Newport. Drive me. And don\'t ask questions.'],
   steps:[{to:'poi:ky-southgate',r:12,car:true,timer:180},{stay:15,at:'poi:ky-southgate',r:10,line:'Frank: I won! I think. Go, go, go!'},{to:'poi:cin-hardrock',r:14,car:true,timer:160}],
   pay:600,done:'Frank: So I started blastin\'. Not really. But I won, kid.',rumor:'Frank says the real money in this town is under the bridges. "Ask about the tunnels."'}]},
 {id:'leslie',face:'leslie',name:'Leslie Knope',body:'f',at:[-4102,-2130],parts:[
  {title:'WAFFLE RUN',intro:['Leslie Knope: Pawnee is two hours away and I can\'t give my speech on Monument Circle without waffles. Mass Ave has the best in the state. GO!'],
   steps:[{to:[-4002,-2290],r:12,car:true,timer:120},{to:[-4102,-2130],r:12,car:true,keepCar:true,minHp:.5,timer:120,say:['Leslie Knope: I made you a binder about this drive. It\'s in the glovebox. All of it.']}],
   pay:400,done:'Leslie Knope: You are a beautiful, talented, brilliant, powerful driver. Waffles for everyone!',rumor:'Leslie\'s binder has a tab called "Riverboat casino zoning: SUSPICIOUS".'},
  {title:'THE SPEECH',intro:['Leslie Knope: The speech starts in ten seconds. Stand in the front row and clap at the right parts!'],
   steps:[{stay:20,at:[-4102,-2130],r:10,foot:true,line:'Leslie Knope: They clapped! They clapped at the end!',say:['Leslie Knope: ...and THAT is why public parks...','Leslie Knope: ...a park for every Hoosier!']}],
   pay:300,done:'Leslie Knope: You know what, you should run for something. City Council. Dogcatcher. Anything!',rumor:'A developer wants to pave over White River State Park. Leslie is "handling it".'}]},
 {id:'andy',face:'andy',name:'Andy Dwyer',body:'m',at:'poi:ind-sunking',hours:[12,23],parts:[
  {title:'MOUSE RAT',intro:['Andy Dwyer: Mouse Rat got a gig at the Slippery Noodle! Only problem: my amp is at Sun King and the set starts in like four minutes.'],
   steps:[{to:'poi:ind-noodle',r:12,car:true,timer:240},{stay:18,at:'poi:ind-noodle',r:10,line:'Andy Dwyer: Thank you, Indianapolis! We are Mouse Rat! Also Scarecrow Boat!',say:['Andy Dwyer: This one\'s called "The Pit".','Andy Dwyer: FIVE THOUSAND CANDLES IN THE WIND!']}],
   pay:350,done:'Andy Dwyer: Best show ever. Two people cheered. One of them was you.',rumor:'A record label guy from Chicago was at the show. He wants "a band for a boat".'}]},
 {id:'ferris',face:'ferris',name:'Ferris Bueller',body:'m',at:[-7670,-10380],parts:[
  {title:'DAY OFF',intro:['Ferris Bueller: Life moves pretty fast. I need to get to Wrigley before the first pitch, and then nobody, NOBODY can know I was gone.'],
   steps:[{to:[-7792,-11520],r:14,car:true,timer:200},{stay:12,at:[-7792,-11520],r:12,line:'Ferris Bueller: Home run! Okay. Now my friend\'s dad\'s car goes back to the body shop. Spotless!'},
    {to:'poi:chi-spray',r:12,car:true,keepCar:true,minHp:.75,timer:260}],
   pay:700,done:'Ferris Bueller: If you don\'t stop and look around once in a while, you could miss it.',rumor:'Ferris saw a man paying a whole bar tab with gold coins on Michigan Ave.'}]},
 {id:'wayne',face:'wayne',name:'Wayne',body:'m',at:[-7832,-10350],parts:[
  {title:'PARTY ON',intro:['Wayne: Garth\'s drums are at the music store and our show is tonight at the Green Mill. Schwing! I mean... please?'],
   steps:[{to:'poi:chi-pawn',r:12,car:true,timer:200},{to:'poi:chi-greenmill',r:12,car:true,keepCar:true,timer:240,say:['Wayne: Is this a Mirth Mobile? It is now.','Wayne: Bohemian Rhapsody comes on, you head bang. Those are the rules.']}],
   pay:450,done:'Wayne: Excellent! We\'re not worthy! Well, you are.',rumor:'Someone at the Green Mill is selling "the old map of the tunnels under the Loop".'}]},
 {id:'gob',face:'gob',name:'GOB',body:'m',at:[40,300],parts:[
  {title:'ILLUSIONS',intro:['GOB: An illusion, Michael. Not a trick. I need a dove from Findlay Market and a crowd at Fountain Square. Make it happen.'],
   steps:[{to:[-108,-668],r:10,foot:true,line:'GOB: A dove! Is it a dove? It looks like a pigeon. It\'s fine. Fountain Square!'},{to:[40,-90],r:12,foot:true},
    {stay:15,at:[40,-90],r:12,foot:true,line:'GOB: The dove... is... GONE. Where did it go? Seriously, where did it go?',say:['GOB: Ladies and gentlemen!','GOB: (Cue the music!)']}],
   pay:400,done:'GOB: I\'ve made a huge mistake. But the crowd tipped!',rumor:'GOB says a magician\'s convention is coming to the Duke Energy Center. "Somebody\'s going to disappear. For real."'}]},
 {id:'walter',face:'walter',name:'Walter Sobchak',body:'m',at:'poi:gary-pd',parts:[
  {title:'SHOMER SHABBOS',intro:['Walter Sobchak: Some guys from the strip club think they can push us around. Over the line! Mark it zero!'],
   steps:[{to:'poi:gary-steel',r:14,car:true},{fight:3,at:'poi:gary-steel',line:'Walter Sobchak: Has the whole world gone crazy? Am I the only one who cares about the rules?'}],
   pay:550,done:'Walter Sobchak: You see what happens when you find a stranger in the Alps? Never mind. You did good.',rumor:'Walter served with a guy who runs barges on the Ohio now. "He\'s carrying more than coal."'}]},
 {id:'george',face:'george-costanza',name:'George Costanza',body:'m',at:'poi:cin-apt',parts:[
  {title:'THE PARKING SPACE',intro:['George Costanza: There\'s ONE space left at the Plum Street Lofts and a guy is circling it. I\'m not paying for a garage! Hold the spot!'],
   steps:[{to:'poi:cin-apt',r:9,car:true,timer:60},{stay:20,at:'poi:cin-apt',r:9,car:true,line:'George Costanza: Mine! MINE! Do you know what I would have paid for that garage? Eighteen dollars!'}],
   pay:250,done:'George Costanza: It\'s not a lie if you believe it. And I believe I\'m a great parker.',rumor:'George got a job interview at "a riverboat company with no boats". He took it.'}]},
 {id:'drebin',face:'frank-drebin',name:'Frank Drebin',body:'m',at:'poi:ky-pd',parts:[
  {title:'POLICE SQUAD',intro:['Frank Drebin: Police Squad. A man just robbed the Dixie Chili. Nobody robs a chili parlor on my watch. Not twice, anyway.'],
   steps:[{to:'poi:ky-goldstar',r:14,car:true,timer:120},{chase:'m',at:'poi:ky-goldstar',line:'Frank Drebin: Nice work. Like a tiger. A tiger in a nice suit.'}],
   pay:450,done:'Frank Drebin: It\'s the same old story. Boy finds girl, boy loses girl, girl dies in a tragic blimp accident.',rumor:'The robber had a riverboat ticket in his pocket. For a boat that "doesn\'t exist".'}]},
 {id:'creed',face:'creed',name:'Creed',body:'m',at:'poi:ind-pawn',parts:[
  {title:'THE PACKAGE',intro:['Creed: I need a package from the Gary pawn shop. Don\'t open it. Don\'t get pulled over. Don\'t ask me what\'s in it, I genuinely don\'t know.'],
   steps:[{to:'poi:gary-bank',r:14,car:true},{to:'poi:ind-pawn',r:14,car:true,clean:true,keepCar:true,say:['Creed: I\'ve been involved in a number of cults, both as a leader and a follower.','Creed: You have more fun as a follower. But you make more money as a leader.']}],
   pay:800,done:'Creed: Nobody steals from Creed Bratton and gets away with it. The last person to do this disappeared. His name? Creed Bratton.',rumor:'Creed says there\'s a "fella in Cincinnati" who buys anything with a serial number filed off.'}]},
 {id:'newman',face:'newman-seinfeld',name:'Newman',body:'m',at:[72,640],parts:[
  {title:'THE MAIL NEVER STOPS',intro:['Newman: The mail never stops! It just keeps coming and coming. Four stops in Covington and Newport before five. Hello, driver.'],
   steps:[{any:[[72,700],[380,650],[600,700],[372,630]],r:12,car:true,timer:300,line:'Newman: Another one delivered.'}],
   pay:400,done:'Newman: When you control the mail, you control information.',rumor:'Newman read a postcard from the Riverboat King. "I wasn\'t snooping. It was face up."'}]},
 {id:'herbert',face:'herbert-west',name:'Herbert West',body:'m',at:'poi:cin-hosp',hours:[20,5],parts:[
  {title:'THE REAGENT',intro:['Herbert West: The hospital has what I need, and I need it before sunrise. Drive me to Union Terminal. Quickly, and quietly.'],
   steps:[{to:'poi:ut',r:14,car:true,clean:true,timer:200,say:['Herbert West: Don\'t look in the bag.','Herbert West: It glows. That\'s normal.']}],
   pay:500,done:'Herbert West: Thank you. Now please leave before it... wakes up.',rumor:'Union Terminal\'s night guard says there are people in the old train tunnels below.'}]},
 {id:'biff',face:'biff-tannen',name:'Biff Tannen',body:'m',at:[1500,330],parts:[
  {title:'MAKE LIKE A TREE',intro:['Biff Tannen: Hello? Hello? Anybody home? You\'re in my spot, butthead. Let\'s settle this.'],
   steps:[{fight:1,who:'biff-tannen',at:[1500,330],line:'Biff Tannen: I hate manure! Okay, okay, you win.'}],
   pay:200,done:'Biff Tannen: Make like a tree and get outta here. That\'s... that\'s what I meant to say.',rumor:'Biff bets on everything. He just bought a sports almanac at a pawn shop "for no reason".'}]},
 {id:'chow',face:'leslie-chow',name:'Mr. Chow',body:'m',at:'poi:gary-hardrock',parts:[
  {title:'TOODALOO',intro:['Mr. Chow: Ha! You! You drive Chow to Bally\'s in Chicago. Big game. Very big. Chow is in a hurry because of reasons.'],
   steps:[{to:'poi:chi-ballys',r:14,car:true,timer:420,say:['Mr. Chow: Faster! Chow likes fast!','Mr. Chow: Don\'t worry about the guys following us. They are Chow\'s fans.']}],
   pay:900,done:'Mr. Chow: Toodaloo, mother...! Chow will remember you.',rumor:'Chow lost a duffel bag of money on the Ohio River. "It was on a boat. The boat sank. Or did it?"'}]},
 {id:'michael',face:'michael',name:'Michael Scott',body:'m',at:'poi:chi-palmer',parts:[
  {title:'PAPER RUN',intro:['Michael Scott: I am in Chicago to steal clients from the big guys. Three offices in the Loop, and I have samples. Paper. It\'s paper.'],
   steps:[{any:['poi:chi-chase','poi:chi-macys','poi:chi-berghoff'],r:12,car:true,timer:300,line:'Michael Scott: Nailed it.'}],
   pay:500,done:'Michael Scott: Would I rather be feared or loved? Easy. Both. I want people to be afraid of how much they love me.',rumor:'One of the offices was a front. Michael says the receptionist "had a shoulder holster".'}]},
 {id:'acev',face:'ace',name:'Ace Ventura',body:'m',at:[140,300],parts:[
  {title:'LAAACES OUT',intro:['Ace Ventura: Alrighty then! A prize-winning dog is missing in Cincinnati. Clues at Washington Park, Findlay Market and the Banks. Let\'s go!'],
   steps:[{any:[[-108,-500],[-130,-700],[40,300]],r:10,foot:true,line:'Ace Ventura: A clue!'},{chase:'m',line:'Ace Ventura: The dognapper! LIKE A GLOVE!'}],
   pay:450,done:'Ace Ventura: Do not go in there! Whew! Give it a minute.',rumor:'The dognapper worked for a man who "collects things from every river town".'}]},
 {id:'dwight',face:'dwight',name:'Dwight Schrute',body:'m',at:[-130,-700],parts:[
  {title:'BEETS',intro:['Dwight Schrute: Question: what kind of driver are you? Answer: the kind who brings the beet truck to Findlay Market by noon. Do not bruise the beets.'],
   steps:[{to:[-108,-668],r:12,car:true,keepCar:true,minHp:.6,timer:180}],
   pay:400,done:'Dwight Schrute: Bears. Beets. Battlestar Galactica. And now: you.',rumor:'Dwight saw a barge unload at night with no lights. "Identity theft is not a joke."'}]},
 {id:'mac',face:'mac',name:'Mac',body:'m',at:'poi:cin-ymca',parts:[
  {title:'PROJECT BADASS',intro:['Mac: Project Badass, dude. You drive, I film. I need a car going 70 on the highway. For the tape.'],
   steps:[{speed:70,car:true,line:'Mac: That was SO badass. I didn\'t hit record. Do it again! No, it\'s fine.'}],
   pay:300,done:'Mac: I\'m putting you in the Project Badass tape. Credit: "Driver".',rumor:'Mac wants to film a jump over the Ohio from Newport. "Somebody did it before. In the 70s."'}]},
 {id:'aldy',face:'mwc-al-bundy',name:'Al Bundy',body:'m',at:'poi:ind-ccm',parts:[
  {title:'FOUR TOUCHDOWNS',intro:['Al Bundy: You ever score four touchdowns in a single game? I did. Polk High. Now get me to the stadium by the Indiana Convention Center before kickoff.'],
   steps:[{to:'poi:ind-conv',r:16,car:true,timer:200,say:['Al Bundy: I sell shoes. Women\'s shoes. Ask me anything.','Al Bundy: Let\'s rock.']}],
   pay:350,done:'Al Bundy: Whoa-oh-oh. I never had a chance.',rumor:'Al says the real score happened at a riverboat casino in 1987. "I can\'t talk about it."'}]},
 {id:'tywebb',face:'ty-webb',name:'Ty Webb',body:'m',at:[800,280],parts:[
  {title:'BE THE BALL',intro:['Ty Webb: There\'s a force in the universe that makes things happen. Stand right there and just... be the ball.'],
   steps:[{stay:18,at:[800,280],r:6,foot:true,line:'Ty Webb: Nananananana. You\'re the ball now.',say:['Ty Webb: Don\'t think. Feel.','Ty Webb: Let your car keys do the thinking.']}],
   pay:150,done:'Ty Webb: A donut with no hole is a Danish. Remember that.',rumor:'Ty plays golf with a man who owns "half the riverfront". He always lets him win.'}]}
];
Object.assign(exports,{CHAINS});
