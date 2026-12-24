// LAST CALL AT THE CROOKED CUE, season 3: the Mayor, the Dock Street Games and the song on the jukebox. (Script language: pubStory1.js.)
const S3=[
{id:301,title:'THE DOCK STREET GAMES',sub:'Darts against the law. Sort of.',opp:['cue-pickett'],text:`
@hall hollis pickett
hollis(win): Folks! What does Port Dismal need?
# Somebody in the crowd says "a bus".
hollis(win): PARKING!
= title
@bar mags duchess dez tiny
# HOLLIS PLAZA. Four hundred spaces, one tree. It will be built on top of everything you own, which is mostly a room with no ceiling.
if lostdeed
duchess(angry): He bought my deed off that ferret for the price of a used boat.
norm(sad): I offered him a used boat.
else
duchess: We have the deed. He has the street. A deed is no good to anybody if it's under a ramp.
end
dez(think): I read the town charter.
mags(sad): All of it?
dez(win): The cover! But then Professor Lint read the rest. "Any public house that shall win the Dock Street Games shall not be built over, under, or upon, for fifty years."
tiny: When were the last Games?
duchess(win): Nineteen-oh-four. My grandmother won. She used an oar.
? The Games need a captain.
- "I'll do it." => captain, mags+1, duchess+1
- "Tiny should do it." => tinycap, tiny+1
- "What are the odds?" => odds, dez+1
if tinycap
tiny(sad): I have a knitting thing.
elif odds
dez(win): I'm giving us four hundred to one! I'm also taking bets!
elif captain
mags(win): Came in for a bus. Look at you.
end
@bar pickett
# First round. Officer Bram Pickett represents the mall. He has never made an arrest. He once detained a balloon.
pickett: Dart up against the wall, please. That's a joke. I have been working on that joke for a week.
! darts pickett skill=.7 pot=80
if won
pickett(sad): I'm letting you off with a warning. The warning is that you're very good.
+ rounds+1
else
pickett(win): JUSTICE!
# The charter says best of the season, not first to lose. You are still in it. Barely, and with paperwork.
end
@hall hollis
hollis(think): Who ARE these people?
`},
{id:302,title:'HIGH TEA',sub:'Eight-ball, with very good manners',opp:['cue-kettle'],text:`
@tea kettle
# Madame Ottoline Kettle's Tea Rooms. There are nine forks. Nobody knows what the seventh fork is for. People have died not asking.
kettle: One lump, or shall we be enemies?
you(think): ...One lump?
kettle(win): How sensible. For now.
= title
@tea kettle dez
dez(win): I love these tiny sandwiches! Who shrinks them?
kettle(think): Mister Okafor, that is the soap.
? She pours. It smells of almonds.
- Drink it all in one go => drankit, kettle+1
- Swap the cups when she blinks => swapped
- "After you, Madame." => afteryou, kettle+1
if drankit
kettle(sad): Oh. You simply drank it. It was only marzipan, of course. But one does enjoy the pause.
elif swapped
kettle(win): I swapped them first, dear.
elif afteryou
kettle(win): Finally. Somebody in this town was raised by somebody.
end
kettle: Second round of the Games. I represent the Upper Dock Street Ladies' Philosophical and Pocket Billiards Society. We are three-time champions of a thing we do not discuss.
! pool8 kettle skill=.74 race=1 pot=100
if won
kettle(think): Beaten. In my own tea rooms. By somebody holding the cup with a fist.
kettle(win): You must come again on Thursday. That is not an invitation. It is a rematch.
+ rounds+1
else
kettle(win): Never mind, dear. You may keep the soap.
end
kettle(think): One piece of advice. The Mayor has sent for somebody. A quiet gentleman, with a silver case. If I were you, I should ask your landlady about him.
`},
{id:303,title:'WHO KIDNAPPED THE JUKEBOX?',sub:'Beer pong with a suspect',opp:['cue-nickels'],text:`
@bar mags duchess dez norm
# Tuesday morning. There is a clean square on the floor of the Crooked Cue. It is the first clean thing anybody has seen there.
duchess(angry): Where is my jukebox?
if eels=juke
norm(think): Where are the eels?
dez(sad): The eels were in the jukebox.
mags(angry): The eels were WHERE?
end
= title
@bar nickels
nickels: Rosco Bell. They call me Nickels. I fix jukeboxes, pinball, and one time a marriage.
nickels(think): A Wendell-Hart 1961. Three hundred pounds. Nobody carries that out by themselves. Unless they knew it had wheels.
you(think): Who knew it had wheels?
nickels: Whoever oils them. And somebody's been oiling them. For years.
? Who took it?
- The Ferret. It's always the Ferret. => accferret
- The Mayor. => accmayor
- Mags. => accmags, mags+1
if accferret
@street ferret
ferret(angry): I steal deeds. I have STANDARDS.
@bar nickels mags
elif accmayor
@hall hollis
hollis(sad): Son, I can't even get people to take the bench.
@bar nickels mags
else
@bar nickels mags
# Mags stops wiping the glass. It was already dry.
mags(sad): Took you long enough.
end
nickels(win): Tell you what. Play me at cups. I tell the truth when I'm winning, and I tell more of it when I'm losing.
! pong nickels skill=.76 pot=100
if won
nickels(think): All right. It's in my shop. She rolled it over herself, at four in the morning, crying her eyes out.
+ nickelstruth
else
nickels(win): A gentleman never tells. But you might look at who's got oil on her sleeve.
end
@backroom mags
mags(sad): There's one song on that box that plays right. My father's song. It was on the night I played Silver Sam Calloway for the championship.
mags: I had him. Last ball. And he leaned over and said his wife was sick, and the purse would pay for it. So I missed.
you: Was it true?
mags(angry): Never asked. Never played another match. And now the Mayor has hired him, and I couldn't stand to hear it.
+ truth
? What do you say?
- "Then I'll play him." => playhim, mags+1
- "You should play him." => youplay, mags+1
- Say nothing. Plug the jukebox back in. => plugged, mags+2
if plugged
# It plays the whole song. All three verses. The bar has never been so quiet, and nobody minds.
end
`},
{id:304,title:'NIGHT SHIFT',sub:'Nine-ball at midnight in the funeral home',opp:['cue-wraith'],text:`
@parlor wraith
# Dr. Imogen Wraith, funeral director. Third round of the Games. She asked if midnight was all right. She did not seem to be asking.
wraith: You're early.
you(think): You said midnight.
wraith(think): I meant in general.
= title
@parlor wraith dez
dez(sad): Why is there a pool table in a funeral home?
wraith: Some people ask for one last game. I do not like to disappoint anybody who cannot come back and complain.
? There is a very comfortable couch. You are very tired.
- Sit on the couch => couch
- "Is that a couch?" => notcouch, wraith+1
- Let Dez sit on it => dezcouch
if couch
# It is not a couch. It is, however, extremely comfortable. You wake up refreshed and slightly alphabetized.
elif dezcouch
dez(win): This is so comfortable! Why does it have a lid?
else
wraith(win): Nobody ever checks. I like you.
end
wraith(think): I have measured everyone in Port Dismal. Only by eye. It passes the time. The Mayor is a man afraid of being forgotten. That is why he builds such large, ugly things.
! pool9 wraith skill=.8 race=1 pot=120
if won
wraith(win): How refreshing. Something ended, and nobody has to be moved.
+ rounds+1
else
wraith: Do not take it badly. Everyone loses here, in the end.
dez(sad): Please stop saying things.
end
wraith: Mister Calloway came to see me this afternoon. He bought two plots, side by side. One of them has been in use for thirty years.
+ samtruth
you(think): So she really was sick.
`},
{id:305,title:'HIGH WATER',sub:'The river, the Mayor and three matches in a row',opp:['cue-pickett','cue-ferret','cue-hollis'],text:`
@river mags norm pilar
~ rain
# It has rained for nine days. The river has come up to have a look at Dock Street.
mags(angry): Sandbags! Dez, those are BAGS OF RICE!
dez(win): They get bigger when they're wet!
= title
@river hollis pickett ferret
hollis(win): A terrible flood! Now, a big concrete parking structure would have held that back. I'm only saying!
if normsails
~ horn
# Round the bend, sideways, with a tree on it, comes the REGRET.
norm(win): I GOT HER UP TO SIX FEET!
# Norm parks a tugboat across the end of Dock Street. The water goes around. It is the first time in eleven years that anything has gone around Norm on purpose.
+ dryfeet
elif deckhand
# You remember the week you spent watering a tree on a tugboat. You remember where Norm hides the key.
~ horn
# You drive the REGRET four feet to the left, straight into the gap. Douglas would have been proud. Douglas is thrilled.
+ dryfeet
end
if grubbs
magrubb(win): Heard you had water. We LIKE water.
gale(win): We brought more eels!
end
hollis(angry): The Games are not finished! Final standings by midnight, flood or no flood! My people against your... stray!
? The bar is ankle deep. You need something to stand on.
- The dartboard cabinet => cabinet
- Tiny => ontiny, tiny+1
- The big ice machine => onice
if ontiny
tiny(win): Good balance. Bridge pose.
end
hollis: Officer Pickett on the board! Mister Ott on the table! And yours truly on the cups! Three in a row, folks! No recess!
! gauntlet pickett ferret hollis need=2 skill=.76 pot=200
if won
hollis(sad): I had a ribbon. I had scissors. They were really big scissors.
+ rounds+2
+ floodwon
else
hollis(win): That's what I call infrastructure!
end
if sold10
@hall nash hollis
nash(think): Hey, so, my ten percent gets a vote? On the plaza?
if nashfriend
nash(win): I vote no. I've been to a bar now. You can't put that in a phone.
+ rounds+1
else
nash: I voted yes by accident. The button was right there.
end
@river mags
end
mags: The water's going down. The Cue's still here. She always did lean away from the river.
hollis(angry): One match left. One! And you people have never seen anything like what I've got coming on the four o'clock bus!
you(think): There's a BUS?
`},
{id:306,title:'SILVER SAM',sub:'Nine-ball for the street',opp:['cue-sam'],text:`
@bar mags duchess tiny dez
# Four o'clock. For the first time since 1987, a bus stops in Port Dismal. One man gets off.
@street sam
sam: Evening. I believe I'm expected.
# He has a silver case and a silver mustache, and he wipes his feet before he comes in. Nobody has ever done that.
= title
@bar sam mags
sam(sad): Marjorie.
mags(sad): Sam.
sam: You missed that nine on purpose.
mags: You knew?
sam(think): Thirty years. It bought Ellen four more springs. I never found a way to say it that was big enough. So I just stopped coming to this town.
if samtruth
you: You bought the place next to her.
sam(win): She'd have liked you. She liked people who listened in doorways.
end
hollis(angry): I am not paying you to have FEELINGS! Play the kid! Win the street!
? Silver Sam opens the case. The cue is worth more than the bar.
- "Don't you dare miss on purpose." => nomiss, sam+1, mags+1
- "Whatever happens, drinks are on us." => drinks, sam+1
- "Nice cue." => nicecue
if nomiss
sam(win): Wouldn't dream of it. Once was enough for everybody.
elif drinks
sam: I'd like that. I haven't had a drink in this room since the good song was new.
else
sam: It was hers.
end
if rounds>=4
duchess: We're ahead on rounds. All you have to do is not fall apart, kid. First to two.
+ ahead
elif rounds>=2
duchess(think): We're level. This one decides it. First to two.
else
duchess(angry): We're behind. You need this one, and you need to look good doing it. First to two.
end
! pool9 sam skill=.88 race=2 pot=400
if won
sam(win): Well now. That's how it was supposed to feel.
hollis(sad): My plaza...
~ cheer
# Professor Lint reads from the town charter. For fifty years, nothing may be built over, under, or upon Dock Street. Somebody hugs the Mayor by accident.
+ street
elif ahead
sam(think): Match to me. But not the Games. Count the rounds, Mister Mayor.
# Professor Lint counts them twice, and then once in Latin. The Crooked Cue wins the Dock Street Games by a single round.
~ cheer
+ street
else
sam(sad): I'm sorry, kid. I don't know how to do it any other way.
# Hollis Plaza opens in the spring. Four hundred spaces and one tree.
# The architect was Professor Lint. If you take the ramp to level two, turn left at the pillar and keep leaning, there is a door that sticks.
# He built it around the bar.
+ plaza
end
if lostdeed
sam: One more thing. The Mayor paid me in advance. I asked for paper instead of money.
# He puts the deed on the bar.
duchess(win): Marjorie, marry this man.
+ deed
end
@bar sam mags
# Somebody plugs in the jukebox. It only plays one song right.
`},
{id:307,title:'LAST CALL',sub:'Eight-ball for the keys. Series finale.',opp:['cue-mags'],text:`
@bar mags duchess dez pilar
# It is a quiet Sunday. The sign is still crooked. Your suitcase is back behind the bar. Nobody will say how.
mags: Sit down, hon.
you(think): Am I being evicted?
mags(win): You haven't paid rent since October. You'd have noticed.
= title
@bar mags
mags(think): Ma built this place, and I ran it for thirty-one years. I'm tired, kid. There's a bus now. I'd like to be on it one time. Just to see where it goes.
# She puts the keys on the table. There are forty of them. One opens the door. Nobody knows about the rest.
mags: So here's how it goes. One match. You and me. First to two. You beat me, you get the keys.
you: And if I lose?
mags(win): Then I don't trust you with my bar yet, and you practice till I do.
if mags>=5
mags(sad): For what it's worth, I'm not going to miss on purpose this time. You've earned that.
end
duchess(angry): Marjorie! Elbow!
mags(angry): Thirty years, Ma!
? The whole street has come to watch. Any last words?
- "Thanks for the ceiling." => thanksceil, mags+1
- "Rack them." => rackem
- "I'm still just waiting for a bus." => stillwaiting, mags+1
if stillwaiting
mags(win): Sure, hon.
end
if thanksceil
you(win): There isn't one.
mags(win): Never was.
end
! pool8 mags skill=.92 race=2 pot=500
if won
mags(win): Ha! HA! Ma, did you see that?
duchess(think): I saw. It aimed with spite.
~ cheer
# Mags slides the keys across the table. The table leans left. They come right to you.
+ keys
@street mags sam
if sam>=1
sam: Is this seat taken?
end
~ horn
# The four o'clock bus is on time. Mags gets on it with one bag. She waves until the corner.
@bar dez norm tiny pilar
dez(win): So! Boss! I've been thinking about eels.
# The door sticks. Somebody comes in out of the rain with a suitcase, and looks around.
you(win): In or out. You're letting the weather in.
else
mags(win): Not yet, hon.
# She hangs the keys back on their nail. She looks more relieved than she would ever admit.
mags: Same time next Sunday?
# It becomes a thing. Every Sunday, one match, for the keys. Half the town comes to watch. The bus waits for the score.
@bar dez norm tiny pilar
dez(win): While we're here. Eels.
# The door sticks. Somebody comes in out of the rain with a suitcase, and looks around.
mags(win): Go on. You say it this time.
you(win): In or out. You're letting the weather in.
end
if plaza
# Above you, level three of Hollis Plaza is full. The Crooked Cue validates.
else
# Outside, Dock Street leans a little to the left. It will do that for at least another fifty years.
end
+ finale
`}
];
Object.assign(exports,{S3});
