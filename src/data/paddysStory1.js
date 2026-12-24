// LAST CALL AT PADDY'S, seasons 1-3. Every night of the campaign hangs on a real episode of the show: id = season*100 + episode, title =
// that episode's title, its plot line is what is going on in the pub that night. What happens to YOU, the matches and every line of
// dialogue are written for this game. The little script language is read by src/engines/paddys/script.js:
//   @place who who      where we are and who stands there      # text        the narrator
//   id(mood): text      somebody talks (you = the player)      = title       the title card
//   ? question          then "- answer => effects" lines        + effects     flag, flag=2, cash+10, <id>+1 (they like you more), buzz+1
//   ! game id k=v       a match: pool8 pool9 darts pong flip gauntlet -> won        ~ fx     a sound or a shake
//   if a & !b | c ... elif ... else ... end                    names: flags, won, w103 (you won that night), cash>=50, mac>=2
// {you} = the player's name, {cash} = the money in the jar. gear = what somebody is wearing on top that night (paddys/art.js GEAR).
const S1=[
{id:103,title:'UNDERAGE DRINKING: A NATIONAL CONCERN',sub:'Eight-ball for a worthless bus ticket',opp:['charlie'],text:`
@street
~ rain
# South Philadelphia. It has been raining since Delaware.
# Your bus breathes its last outside a pub. The driver looks at the bus, looks at the sky, and walks away.
@bar mac dee
# Inside, it is packed. Everybody has a backpack.
mac: ID.
you(think): You're carding me? That kid has a lunchbox.
mac(win): He's a regular.
= title
@bar mac dennis charlie
dennis(win): We've never had a crowd like this! They tip in quarters!
mac: And it's responsible, okay? They're going to drink SOMEWHERE. Here, there's an adult.
you: Who's the adult?
# A long silence. Charlie looks behind him.
charlie(win): Hey! You're old! Do you play pool?
? What do you put on the table?
- The bus ticket. It's worthless now. => ticket
- The ticket and my umbrella. => umbrella, charlie+1
- "Shouldn't somebody call their parents?" => wary, dee+1
if wary
dee(sad): I invited two of the parents. They're on their third pitcher.
end
! pool8 charlie skill=.16 race=1 pot=20
if won
charlie(sad): Aw. You got me. Fair and square. Definitely.
# He is smiling when he says it. You will think about that smile again in about nine seasons.
+ letwin
else
charlie(win): One bus ticket! I'm going places!
# The bus on the ticket stopped running in 1998.
end
# At eight o'clock somebody mentions the prom, and the pub empties in four minutes. The gang stands there with nineteen dollars in quarters.
dee: There's a room upstairs. Forty a week. Bring your own ceiling.
you: Just for one night.
dennis: Sure, Bus.
you: That's not my name.
mac(win): It is now.
`},
{id:104,title:'CHARLIE HAS CANCER',sub:'Benefit darts for a man who is fine',opp:['mac'],text:`
@bar dennis mac
dennis(sad): Don't make a face when he comes in. Don't make THAT face.
you(think): What happened?
dennis: Charlie told me something. In confidence. So I'm only telling everybody.
= title
@bar dennis mac dee
# By noon there is a jar on the bar, a banner with his name spelled wrong, and a benefit dart night.
mac(sad): I called him a rat person on Tuesday. That could be the last thing I ever call him.
@street charlie sunny-waitress
# Outside the coffee shop, Charlie is explaining how brave he is. The Waitress is almost, very nearly, touching his arm.
you(think): Charlie. Are you sick?
charlie(win): No! I feel great! But look at her FACE! She's never made that one at me!
? What do you do?
- Keep his secret. => kept, charlie+2
- Tell the Waitress. => toldher, sunny-waitress+2, charlie-1
- Ask what is in the jar. => askjar, mac+1
if toldher
sunny-waitress(angry): I gave him a free muffin!
charlie(sad): It was such a good muffin.
elif askjar
charlie(think): There's a JAR?
end
@bar mac dennis charlie
mac: The benefit's still on. We already bought the banner. Loser puts twenty in the jar for Charlie.
charlie(win): I want to put twenty in for Charlie!
! darts mac skill=.24 pot=40
if won
mac(sad): I had a cramp. In my whole body. Emotionally.
else
mac(win): That one was for Charlie! And that one was for ME!
end
# The jar makes sixty-one dollars. When the truth comes out, everybody is furious for an hour, and then the jar buys a round.
dennis(angry): He told ME first, though. I want that remembered.
`},
{id:106,title:'THE GANG FINDS A DEAD GUY',sub:'Beer pong for the good booth',opp:['dee'],text:`
@bar dee charlie
dee: Has he moved?
charlie(think): He moved last week.
# An old man sits in the corner booth. He is very quiet. He has been very quiet for some time.
= title
@bar mac dennis dee
# He was a regular. Nobody can remember his name, although he has a tab older than you are.
mac(sad): He was like a grandfather to me.
dennis(angry): He was MORE like a grandfather to ME.
you(think): What was he called?
mac: ...Grandfather.
# It turns out there is a granddaughter, and that she is lovely. Mac and Dennis start grieving competitively. There are matching black ties by lunch.
? Meanwhile, the best booth in Paddy's is free.
- "That seems disrespectful." => respect, dee+1
- "Is it the one that doesn't wobble?" => wobble
- Put a flower on the table. => flower, charlie+1
if respect
dee: So is my chair. It has a nail in it.
elif flower
charlie(win): He'd have liked that. He'd have drunk that.
end
dee(win): Cups. You and me. Winner gets the booth, loser gets the nail.
! pong dee skill=.32 pot=40
if won
dee(sad): Fine. I like standing. Standing is what tall people do.
# You sit down. It does not wobble. It is a little warm, which you decide not to think about.
+ booth
else
dee(win): MINE! I'm going to sit in it so hard!
# She does. It wobbles now.
end
@bar mac dennis
# At the funeral, Mac and Dennis both give the eulogy, at the same time, louder and louder.
`},
{id:107,title:'THE McPOYLES ARE THIRSTY',sub:'Three rounds, two brothers, room-temperature milk',opp:['sunny-liam','sunny-ryan'],text:`
@bar charlie mac
~ door
# Two men in robes are standing in the door. They are damp. It has not rained since Sunday.
charlie(sad): Oh no. I went to school with them.
= title
@bar sunny-liam sunny-ryan charlie
sunny-liam(win): Charlie. You look dry.
sunny-ryan: Two milks. Not cold.
# The McPoyles have a lawsuit cooking against their old gym teacher, and they would like Charlie to say he saw something. Charlie did not see anything. That has never stopped anybody in here.
charlie(sad): I don't want to be in it! There's MONEY in it, and I STILL don't want to be in it!
dennis(think): How much money?
? The brothers lean in. They smell like a cellar.
- "He said no." => hesaidno, charlie+2
- "Play you for it. We win, you leave him alone." => playforit, charlie+1
- "Do you want ice in that?" => noice, sunny-liam+1
if noice
sunny-ryan(angry): In MILK?
end
sunny-liam: One against all of us. No sitting down. No going home. I go first, then Ryan, then me again. I will have rested.
sunny-ryan(win): He rests very fast.
! gauntlet liam ryan liam need=2 skill=.32 pot=120
if won
sunny-liam(sad): Nobody has ever gone the distance with us.
sunny-ryan(sad): It's kind of nice. Is this nice?
# They leave the case, the pub, and two wet stools.
+ mcp
else
sunny-liam(win): You're still standing. We didn't expect standing.
# The case falls apart by itself. The gym teacher is fine. The brothers keep coming in for milk, and somehow that is worse.
end
@attic
# You cross a week off the calendar on the wall. It is from 1994. Just until the next bus.
`},
{id:201,title:'CHARLIE GETS CRIPPLED',sub:'Eight-ball with a rich man who wants to be filthy',opp:['frank'],gear:{charlie:'crutch',dee:'neck',mac:'sling'},text:`
@bar charlie dee mac
# Dennis backed his car over Charlie. It was an accident, and it has been the best week of Charlie's life.
charlie(win): Strangers buy me DRINKS! A lady cut my SANDWICH!
dee(think): Hm.
# By evening Dee has a neck brace, Mac has a sling, and Dennis is pricing a cane.
~ door
frank(win): So this is where the party's at!
dennis(angry): No. No. No.
= title
@bar frank dennis dee
# Frank Reynolds: father of Dennis and Dee, sort of. Rich, divorcing, and tired of clean sheets.
frank: I had it all. Big house. Nice towels. I hated it! I want to live like an animal! Who's got a couch with a smell?
charlie(win): I DO!
# And that is how Frank moves in with Charlie.
frank(think): What's this one? This one looks normal. I don't trust it.
? Frank looks you over.
- "I came in for a bus." => fbus, frank+1
- "I'm not really injured." => fhonest, frank+1
- "Is that a gun?" => fgun, frank+2
if fgun
frank(win): You can never tell! That's the beauty of it!
elif fhonest
frank(win): Then what are you doing for a LIVING?
else
frank: I haven't trusted a bus since they put the doors in the middle.
end
frank: Rack 'em. I'm buying in, and I want to know what I'm buying.
! pool8 frank skill=.38 race=1 pot=60
if won
frank(win): HA! It's got teeth! I'm in!
dee(sad): In WHAT, Frank?
else
frank(win): You aim with your eyes. Everybody does. Aim with what you're mad about.
+ taught
end
# In the morning everybody is healed, except Charlie, who is actually hurt.
`},
{id:205,title:'HUNDRED DOLLAR BABY',sub:'Flip cup against a woman in training',opp:['dee'],gear:{dee:'wraps',charlie:'patches'},text:`
@bar dee frank
# Somebody took Dee's purse on Broad Street. She has decided it will be the last thing anybody ever takes.
dee(win): Feel that. That's my arm. It's a WEAPON.
frank(think): I've seen bigger ones on a chair. Get in the car. I used to train fighters.
= title
@bar frank dee charlie
# Frank trains Dee at his old gym. Meanwhile Charlie has found out that he can be hit with a chair for money.
charlie(win): It doesn't even hurt! They hit me, and I just go somewhere else!
you(sad): Where do you go?
charlie(think): It's nice there. There's a horse.
? Frank hands you a towel and a bucket.
- Hold the bucket. => bucket, frank+1
- "She should rest." => rest, dee+2
- "What's in her smoothie?" => smoothie
if smoothie
frank: Vitamins. Don't drink it. Don't put it near a plant, either.
~ shake
dee(angry): I CAN HEAR COLORS! LET'S GO!
elif rest
dee(sad): That's the nicest thing anyone's said to me in this gym. LET'S GO!
end
frank(win): Cups! It's all wrist and rage! Do ten minutes with her, I'm timing it!
! flip dee skill=.4 pot=50
if won
dee(angry): AGAIN!
frank(sad): No, no. Save it. Point her at something.
else
dee(win): WHO ELSE WANTS SOME? You? The LAMP?
# The lamp loses in the second round.
end
# On fight night the opponent does not show up. Dee wins by default and shouts at an empty ring for twenty minutes. It is her best performance.
`},
{id:207,title:'THE GANG EXPLOITS A MIRACLE',sub:'Flip cup with a man of the cloth',opp:['cricket'],text:`
@backroom charlie mac
mac(think): Is that...?
charlie: It's a leak.
mac(win): It's the VIRGIN MARY.
# There is a water stain on the wall of the back office. If you squint, it has a sort of a hood.
= title
@backroom dennis mac frank
dennis(win): Five dollars to look. Ten to look closely.
frank(win): What does she do? Does she cry? Can we get her to cry? I got a guy.
# To make it official they need a priest. As it happens, they went to school with one.
@bar cricket dee
# Father Matthew Mara. Everybody called him Rickety Cricket, on account of the leg braces. He is kind, clean and happy. Look at him closely. You will want to remember this.
cricket(win): Dee! It's Dee! I mean... hello. Bless you. How are you?
dee(think): You know, you've really grown into your... collar.
? Dee winks at you over his shoulder. This is a scheme.
- "Father, run." => warnedc, cricket+2
- "Father, have a seat." => seatc, cricket+1
- Say nothing. Hold the jar. => jarc, dee+1
if warnedc
cricket(win): Ha! No, no. I've known them since we were kids. What's the worst that could happen?
end
cricket(think): I don't really gamble. But the church does need a roof.
! flip cricket skill=.42 pot=50
if won
cricket(win): Well! That's the roof fund! It hardly ever rains inside!
else
cricket(win): I won! The parish will be thrilled!
end
# Dee tells him she loves him, so that he will bless the wall. It works. He quits the priesthood that same night and comes back with flowers.
dee(sad): Oh. No. No, I didn't mean you should DO anything.
# He leaves the flowers on the bar. The stain dries up on Thursday.
`},
{id:210,title:'DENNIS AND DEE GET A NEW DAD',sub:'Darts against the nicest man in Philadelphia',opp:['sunny-bruce'],text:`
@bar dee dennis
dee(win): I got an e-mail. He says he's our REAL father!
dennis(think): Is he handsome?
= title
@bar sunny-bruce dee dennis frank
# Bruce Mathis gives most of his money away. He works with orphans. He has very good posture, and he is honestly, helplessly nice.
sunny-bruce(win): I'm so happy to meet you both. I brought muffins. They're for a shelter, but there are extra.
dennis(win): FINALLY. This explains my cheekbones.
frank(angry): Eighteen years I fed those two! I want a receipt!
@bar mac charlie
# Across town, Mac has been to visit his own father, Luther, in prison. Luther looked at him for one hour and said four words. Mac is still counting them.
mac(win): FOUR!
? Bruce would like to get to know the people his children spend time with.
- "They're good kids." => goodkids, dennis+1, dee+1
- "Take the muffins and go, sir." => muffins, sunny-bruce+2
- "Do you throw darts?" => dodarts
if muffins
sunny-bruce: Oh, I'm sure they're lovely once you know them.
you(think): I live upstairs.
elif goodkids
sunny-bruce(think): One of them has asked me for a boat. Twice.
end
! darts sunny-bruce skill=.48 pot=60
if won
sunny-bruce(win): Beautiful! I'm so happy for you! Shall we give the pot to a kitten hospital?
else
sunny-bruce(win): I got lucky. You were wonderful. I'll give my winnings to you.
+ cash+20
end
# By Friday he has met them properly. He tells them, very gently, that he would rather not be their father after all.
frank(win): HA! No refunds!
`},
{id:303,title:'DENNIS AND DEE’S MOM IS DEAD',sub:'Darts against a man with a will',opp:['sunny-lawyer'],text:`
@parlor frank dee dennis
# Barbara Reynolds is dead. Really dead this time. Frank has checked.
frank(sad): I'm devastated. How much is it?
= title
@parlor sunny-lawyer dee dennis frank
# A lawyer reads the will. He has read many wills. He has never been interrupted before the date.
sunny-lawyer: To my daughter, Deandra...
dee(win): Yes!
sunny-lawyer: ...nothing. She has written "nothing" twice. To Dennis, the house, provided that Frank never sets foot in it.
frank(angry): WHO GETS THE MONEY?
sunny-lawyer: A Mr. Bruce Mathis.
# There is a crash. It is an urn, or it was.
? The Lawyer looks at you. You are the only one sitting down.
- "Is it always like this?" => alwaysthis, sunny-lawyer+1
- "I just came for the sandwiches." => sandwich, sunny-lawyer+2
- "I'm with them." => withthem, frank+1
if sandwich
sunny-lawyer(sad): Take the egg ones. Please. Take something nice out of this.
elif withthem
sunny-lawyer(sad): I'm sorry for your loss. I mean in general.
end
@bar sunny-lawyer dennis
sunny-lawyer(think): I need a signature, and a drink. Is that a regulation board?
dennis(win): He THROWS! The lawyer throws!
! darts sunny-lawyer skill=.5 pot=60
if won
sunny-lawyer: I will be billing for this hour.
else
sunny-lawyer(win): Captain of the law school team. Nobody ever asks.
end
# Dennis and Mac throw a party in the big empty house. Nobody comes. Frank and Dee try to get the money back from Bruce by being nice to him, and cannot keep it up through lunch.
sunny-lawyer(sad): I hope I never see any of you again.
# He will. Many times.
`},
{id:307,title:'THE GANG SELLS OUT',sub:'Nine-ball for a bar that is already sold',opp:['dennis'],text:`
@bar dennis mac frank
frank(win): They want to put a chain restaurant in here! With a gift shop! We're RICH!
charlie(think): What do I get?
mac: You're not an owner, Charlie.
charlie(sad): Since when?
mac: Since you traded us your share. For half a sandwich, and some help with a jacket.
= title
@street charlie dee
# Dee and Charlie, who own nothing, have to get jobs. It takes them a morning. It takes them an afternoon to lose them.
@velvet dennis
# Across town Dennis has already bought a scarf. The restaurant has cloth napkins. The ice is one single, large ice.
dennis(win): I'm a man of leisure now, Bus. I'm thinking about getting into sailing. Or capes.
? He is chalking a cue that costs more than your room.
- "You'd miss it." => missit, dennis+1
- "Who gets the attic?" => whoattic, dee+1
- "Your napkin's on the floor." => napkin, charlie+1
if missit
dennis(sad): I would not miss... don't be nice before a match. It's filthy.
elif napkin
dennis(angry): Where? WHERE?
else
dennis: The gift shop.
end
dennis: Nine-ball. If I win, I sign tonight. If you win, I'll... sleep on it. I sleep beautifully.
! pool9 dennis skill=.52 race=1 pot=80
if won
dennis(sad): They had a drawer just for the napkins. It closed by itself.
+ slept
else
dennis(win): And that's what leisure looks like!
end
# It makes no difference. By the time they go to sign, the gang has been so awful to everybody at the table that the offer is gone.
@bar dennis mac charlie
charlie(win): So we're all poor again?
# Everybody is a little relieved. Nobody says so.
`},
{id:315,title:'THE GANG DANCES THEIR ASSES OFF',sub:'Cricket, then the Waitress. The prize is the pub.',opp:['cricket','sunny-waitress'],gear:{cricket:'crutch'},text:`
@bar charlie mac dennis
charlie(win): Good news! We're on the radio! First prize in the dance marathon is Paddy's Pub!
dennis(think): You mean a NIGHT at Paddy's Pub.
charlie: That's what I said! I said, first prize is Paddy's Pub.
= title
@hall cricket sunny-waitress dee
# The hall is full of people who would love to own a bar. One of them is the Waitress. She would like to own it so that she can close it.
# One of them is Cricket. He has slept outdoors since he left the church. The mob broke his legs over something the gang did. He is on crutches, and he has never looked at anybody the way he looks at Dee now.
cricket: Hello, Dee.
dee(win): Cricket! You look... outdoorsy!
? You are standing in for the gang. Mac says his knees are "resting".
- "Father. I'm sorry about all this." => sorryc, cricket+2
- "Can you even dance on those?" => danceon
- Bring him a chair first. => chairc, cricket+3
if chairc
cricket(sad): Nobody's brought me anything since March. Somebody took something in April.
elif danceon
cricket(win): Everybody out here is on two legs. I've got FOUR.
end
# Forty hours in, the floor is empty, the band is asleep, and the judges have moved on to bar games to get it over with.
! gauntlet cricket waitress need=2 skill=.54 pot=150
if won
sunny-waitress(angry): I was going to put in a WINDOW!
# Paddy's is saved by a person who still only came in to wait for a bus.
mac(win): We were never worried.
+ danced
else
# You go down. So does everybody else, one by one, until only the gang's own sabotage is left standing. Paddy's survives. It always does. It is hard to say how.
end
cricket(sad): I'd have made it a shelter.
# Nobody knows what to say to that. Dennis turns the music back up.
`}
];
Object.assign(exports,{S1});
