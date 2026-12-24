// LAST CALL AT THE CROOKED CUE, season 1 (our own town, pub, people and story). The little script language is read by
// src/engines/cue/script.js:
//   @place who who      where we are and who stands there      # text        the narrator
//   id(mood): text      somebody talks (you = the player)      = title       the title card
//   ? question          then "- answer => effects" lines        + effects     flag, flag=2, cash+10, <id>+1 (they like you more), buzz+1
//   ! game id k=v       a match: pool8 pool9 darts pong flip gauntlet -> won        ~ fx     a sound or a shake
//   if a & !b | c ... elif ... else ... end                    names: flags, won, w103 (you won that match), cash>=50, dez>=2
// {you} = the player's name, {cash} = the money in the cigar box.
const S1=[
{id:101,title:'THE BUS ISN’T COMING',sub:'Eight-ball for a worthless ticket',opp:['cue-dez'],text:`
@street
~ rain
# Port Dismal. Population 4,112. Somebody has painted over the 3.
# Your bus breathes its last outside a bar with a sign that hangs at an angle.
you(think): How long until the next one?
# The driver looks at the bus. The driver looks at the river. The driver takes off his hat.
@bar mags dez
mags: Door sticks, table leans, beer's cold. In or out, you're letting the weather in.
you: I'm just waiting for a bus.
mags: Hon, people have been just waiting for that bus since 1987.
dez(win): A fresh face! With luggage! You know what luggage is, Mags? Luggage is capital.
mags(angry): Dez. No.
dez(sad): I haven't said anything yet!
mags: You said capital.
= title
@bar dez mags
dez: Desmond Okafor. Dez. Entrepreneur. I've had eleven businesses.
mags: He means this year.
dez(think): One rack of eight-ball. You win, I buy your supper and find you a ride out of town. I win, I get your bus ticket.
you(think): The bus is on fire.
dez(win): Then it's a bargain for you!
? What do you put up?
- The ticket. It's worthless. => cash+0
- The ticket and my umbrella => umbrella, dez+1
- "What's the catch?" => wary, mags+1
if umbrella
dez(win): An umbrella! In this town! Mags, we are dealing with serious money.
end
if wary
mags(win): Good question. The catch is the table. It leans left. The building leans right. It evens out if you don't think about it.
end
! pool8 dez skill=.16 race=1 pot=20
if won
dez(sad): That table usually likes me.
mags: That table doesn't like anybody. That was shooting.
dez(think): Do you know what I'm looking at? Talent. I am looking at talent, and it needs a manager.
you: You said you'd find me a ride.
dez: I own a car! I own most of a car!
# The car is on blocks. The blocks are on a smaller car.
else
dez(win): One bus ticket! Non-refundable!
# Dez frames the ticket. By midnight, Dez has sold the frame.
dez: No hard feelings. You've got a nice stroke. You just need somebody to believe in you for ten percent.
mags: Fifteen minutes. That's how long you've been here and you already have a manager.
end
mags: There's a room upstairs. Forty a week. Bring your own ceiling.
you: Just for one night.
mags(win): Sure, hon.
@attic
# The calendar on the wall is from 1994. Somebody has kept crossing off the days.
# The last eleven are in your handwriting. You decide not to think about that.
~ laugh
# One night.
`},
{id:102,title:'HOT AND ON THE METER',sub:'Darts, nachos and a dispatcher',opp:['cue-pilar'],text:`
@bar dez
# Day four of one night.
dez(win): Nachos. By taxi.
you(think): That's food delivery.
dez: No, no. Food delivery brings you food. This brings you nachos, and the nachos have a taxi, and the taxi has a meter. You see it?
you: You charge people for the traffic.
dez(win): THE CHEESE IS HOTTER WHEN TIME IS MONEY!
@bar pilar dez
pilar(angry): Which one of you called nineteen of my cabs to one address?
= title
@bar pilar dez
pilar: Pilar Quick. Dock Street Dispatch. I have nineteen drivers in the alley and every one of them smells like jalapeños.
dez(sad): In fairness, that was the plan.
pilar(think): Somebody owes me two hundred dollars. I'm not picky about who.
? Do you step in?
- "It was Dez. Entirely Dez." => soldout, dez-1, pilar+1
- "We'll drive a shift to pay it off." => nachos, dez+1, pilar+1
- "Darts. Double or nothing." => gutsy, pilar+1
if soldout
dez(sad): Four days. I've known you four days and that is already the worst thing a business partner has ever done to me.
mags: Top ten, tops.
end
if nachos
@street pilar
# You drive a shift. You deliver eleven nachos, two passengers, and one passenger who thinks he is a nacho.
pilar(win): Nobody's thrown up in the cab. That's a record for a first night. You can still settle the rest on the board.
@bar pilar dez
end
pilar: House rule: I never take the headset off. If I say something about Elm and Fourth, that's not trash talk. That's a pickup.
! darts pilar skill=.28 pot=40
if won
pilar(think): Huh. Car nine, hold on Elm. I just lost to somebody with a suitcase.
pilar(win): All right. We're square. You ever need a ride in this town, you call me. You ever call nineteen, I run you over.
else
pilar(win): That's two hundred, plus the board fee, plus the cheese cleaning.
dez(think): What if we paid you in nachos?
pilar(angry): What if I paid you in cabs?
# You wash nineteen taxis. The river turns slightly orange. Nobody reports it.
end
if nachos & won
dez(win): So the nacho cab is still on! It made nine dollars!
pilar: It cost me sixty.
dez: That's called scaling!
end
mags: Letter came for the bar. Red envelope. I put it with the others.
# Behind the register there is a drawer that does not close any more.
`},
{id:103,title:'THE TUGBOAT THAT WOULDN’T',sub:'Beer pong for a captain’s pride',opp:['cue-norm'],text:`
@dock norm
# The tugboat REGRET has been tied up outside the Cue for eleven years. There is a tree growing on it.
norm: She's resting.
you: There's a tree on it.
norm(win): That's how rested she is.
@bar mags dez
mags: Harbor master says the boat goes by Friday or they tow it. They can't tow it. It IS the tow.
dez(think): What if we rent it out? Weddings. Small weddings. One guest.
= title
@bar norm mags
norm(sad): I'll go back out when the river's right. River hasn't been right.
mags: In eleven years?
norm: It's a slow river.
you(think): What are you really waiting for?
norm(think): Somebody to beat me at cups. Swore an oath. Nobody beats Big Norm at cups. So I can't leave. It's a legal thing. Sea law.
? What do you tell him?
- "Then I'll beat you, and you'll sail." => normdare, norm+1
- "Is the tree part of the oath?" => normtree, norm+1
- "Stay. The bar likes you here." => normstay, norm+2
if normstay
norm(win): That's the nicest thing anybody's said to me since the lighthouse. Still have to play, though. Sea law.
end
if normtree
norm: The tree is my first mate. Goes by Douglas.
end
! pong norm skill=.34 pot=40
if won
norm(sad): Well, I'll be. Eleven years.
# The whole bar goes quiet. Big Norm finishes his beer, puts on his cap, and walks out onto the dock.
@dock norm mags
~ horn
norm(win): She turned over on the first try! She was never broken! I was just scared!
# The REGRET moves four feet, hits the other side of the dock, and stops.
norm: That's plenty for one day.
+ normsails
mags(win): Four feet in eleven years. That boy's going places.
else
norm(win): UNDEFEATED! Sorry, kid. Sea law's sea law.
norm: Loser's the deckhand. A week. You'll like Douglas. Quiet fella.
# You water a tree on a tugboat for a week. It is the best job you have ever had.
+ deckhand
# On Friday the harbor master comes to tow the tow. He takes one look at Douglas and goes home.
end
`},
{id:104,title:'EEL NIGHT',sub:'The whole Grubb family, one after the other',opp:['cue-gil','cue-gordy','cue-gale','cue-magrubb'],text:`
@bar dez
dez(win): What do people want at a bar?
you: Drinks.
dez: Eels.
you(think): No.
dez(think): I may have bought four hundred pounds of eels.
~ slime
# Something in the ice machine moves.
@bar magrubb gale dez
magrubb: Which one of you is Desmond?
dez(sad): He moved away.
= title
@bar magrubb gale gordy gil
# The Grubbs have farmed eels on the mud flats for six generations. They have never once been paid late. Nobody knows what happens. That is the point.
magrubb: Four hundred pounds of prime Grubb eel. Payment on delivery. It's been a week. I brought the children.
gil(win): I'm the oldest!
gordy: I'm the biggest.
gale(win): I bite.
mags: Nobody bites in my bar before nine.
magrubb(think): We'll settle it the family way. You against all of us. One after the other, no sitting down, no going home. That's how my husband proposed.
? First things first: where do the eels go?
- The ice machine => eels=ice
- The attic. Your attic. => eels=attic
- Inside the jukebox => eels=juke
if eels=ice
dez(win): It's cold, it's wet, and nobody in here drinks anything with ice!
elif eels=attic
# You will be sleeping with four hundred pounds of eels. They turn out to be good listeners.
else
dez(win): There's plenty of room if you take out the polka.
# The jukebox accepts the eels. The jukebox has seen worse.
end
magrubb: Gil first. Then Gordy. Then Gale. Then me, if there's anything left of you.
! gauntlet gil gordy gale magrubb need=3 skill=.3 pot=120
if won
magrubb(win): Well, slap my waders. Nobody's gone the distance with this family since the Lutherans.
gale(sad): You're no fun to bite.
magrubb: Debt's paid. Keep the eels. A Grubb never takes back an eel.
you(think): Please take back the eels.
magrubb(angry): A Grubb NEVER takes back an eel.
+ grubbs
else
magrubb: You've got spirit. Spirit doesn't cover it.
# Dez works on the mud flats until the debt is paid. He comes back with a tan, a limp, and nine new ideas.
dez(win): Eel. Candles.
mags(angry): Out.
end
@bar mags
# Another red envelope. This one has been delivered by a man in white gloves.
mags(sad): It's from across the street.
`},
{id:105,title:'TINY TAKES THE NIGHT OFF',sub:'You are the bouncer now',opp:['cue-tiny'],text:`
@street tiny mags
tiny: I have a knitting thing.
mags: On a Saturday?
tiny(sad): It's regionals.
# Theodora Blunt, known as Tiny, has guarded this door for nine years. She has never had to raise her voice. She has had to lower a ceiling fan.
mags: Kid. You're on the door.
you(sad): I weigh as much as one of her arms.
tiny(win): It's not about size. It's about disappointing people.
= title
@street proctor
# Ten o'clock. A thin man with a clipboard says he is definitely not from the Department of Health.
? Let him in?
- "Go right ahead, sir." => letproctor
- "Not without a drink minimum." => fineproctor, cash+15
- "We're closed. Forever." => shunproctor
@street ferret
# Eleven o'clock. A man in a purple hat smiles. One of the teeth is worth more than the door.
ferret: Just looking for an old friend. And an old table.
? Let him in?
- "Sure. Mind the lean." => letferret
- "Hat stays outside." => hatferret
- "Something about you." => shunferret, mags+1
if letferret
ferret(win): Oh, I remember the lean.
elif hatferret
ferret(angry): The hat and I come as a pair.
# He leaves. The hat seems to leave slightly later.
else
ferret(think): Good eye. Bad for business, a good eye.
end
@street skeeter dot
# Midnight. Two people in paper hats have driven an ice-cream truck up to the door and would like to know if the truck can come in.
? Can the truck come in?
- "The truck can come in." => truckin, skeeter+1, dot+1
- "Just the people." => justpeople
if truckin
~ crash
# The truck comes in. The door used to be narrower.
end
@bar tiny mags
tiny: I got second.
mags: What did you make?
tiny(win): A bridge.
if truckin
tiny(think): Where is the wall?
end
tiny: One thing. Nobody works my door without flipping against me first. It's how I know they can land on their feet.
! flip tiny skill=.46 pot=50
if won
tiny(win): You landed. Good. I knitted you something.
# It is a door-shaped sweater. It fits the door. The door has never looked better.
+ doorsweater
else
tiny: You'll get there. I lost to a parking meter my first year.
# She pats you on the head. You are slightly shorter now.
end
@bar mags
mags(sad): White-glove fella came back. The lease is up on the first. All of it. The bar, the dock, the table.
you: Who's buying it?
# Across the street, a very tasteful light turns on.
`},
{id:106,title:'THE VELVET ROPE',sub:'Nine-ball for the lease. Season finale.',opp:['cue-vivian'],text:`
@velvet vivian
# The Velvet Rope. The napkins are linen. The ice is one single large ice. A drink called Regret Nothing costs thirty-one dollars.
vivian: You must be the one with the suitcase. Do sit. No, not on that. That's art.
you(think): You're buying the Crooked Cue.
vivian(win): I'm buying the view from my window. The bar just happens to be in it.
= title
@bar mags dez tiny norm
mags(sad): Two thousand by midnight or she signs. We've got...
# She opens the cigar box. {cash} dollars, a button, and Dez's framed bus ticket.
if cash>=150
dez(win): That's nearly two thousand!
pilar: That is not nearly two thousand.
norm: It's more than I thought. I thought it was the button.
else
dez(think): What if we sold the button?
end
if normsails
norm(win): I could tow her bar into the river. I've got four feet of practice.
end
mags: She'll play for it. Vivian learned on this table. She was the best I ever taught. She left because it leaned.
@bar vivian mags
vivian: Marjorie.
mags(angry): Vivvy.
vivian(think): Nine-ball. First to two. If your stray wins, the lease is yours for a year at the old price. If I win, I own half of this... texture.
? One last thing before you break.
- "The table leans. You remember?" => vivlean, vivian+1
- "I'd like to see you spill something." => vivspill, mags+1
- Say nothing. Chalk. => vivchalk
if vivlean
vivian(sad): I remember everything about it. That's rather the problem.
elif vivspill
vivian(angry): I have never spilled anything.
~ glass
# Somewhere behind her, Dez spills something on her behalf.
end
! pool9 vivian skill=.5 race=2 pot=200
if won
vivian(think): It still leans left.
mags: You still correct for it.
vivian(win): One year, Marjorie. And I'll have a beer. In a glass, please. In a clean glass. Forget it. In whatever that is.
# The Cue stays open. The sign is still crooked. Nobody would know where to find it otherwise.
dez(win): To the kid with the suitcase!
norm: Where IS your suitcase?
dez(sad): I may have sold the suitcase.
else
vivian(win): Half, then. I'll take the left half. It's lower.
# In the morning there is a velvet rope down the middle of the room. On one side, a beer is four dollars. On the other, it is also four dollars, but you feel worse.
mags(sad): Could've been all of it, hon. Half's still a bar.
+ halfbar
end
@attic
# You cross off another day on the calendar from 1994.
@street
~ horn
# At four in the morning, a mobility scooter with flames painted on it stops outside the Crooked Cue.
duchess: Hm. Still crooked. Good.
`}
];
Object.assign(exports,{S1});
