// LAST CALL AT THE CROOKED CUE, season 2: the Duchess comes home and somebody wants the deed. (Script language: pubStory1.js.)
const S2=[
{id:201,title:'THE DUCHESS COMES HOME',sub:'Eight-ball with somebody’s mother',opp:['cue-duchess'],text:`
@bar mags duchess
mags(angry): No.
duchess(win): That's no way to say hello to your mother.
mags: You're supposed to be in Florida.
duchess: Florida asked me to leave.
= title
@bar duchess mags dez
# Dolores Dolan, eighty-four, known on three rivers as the Duchess. She built the Crooked Cue with her own hands, on a bet, in a weekend. She did not own a level.
duchess: I'm taking booth four. I'll need a cushion, a gin, and somebody to be disappointed in.
dez(win): I volunteer!
duchess(think): You'll do. What's this one?
mags: That's the kid. Came in for a bus.
if halfbar
duchess(angry): And why is there a ROPE in my bar?
mags(sad): Long story, Ma.
duchess: I'm eighty-four. Tell it short.
end
? The Duchess looks you over.
- "Pleased to meet you, Your Grace." => dpolite, duchess+1
- "You built this? It's crooked." => dhonest, duchess+2
- "Nice scooter." => dscoot, duchess+1
if dhonest
duchess(win): Of course it's crooked. A straight bar, you can leave any time you like.
elif dscoot
duchess(win): Goes thirty-one. Twenty-eight on a sidewalk, on account of the pedestrians.
else
duchess: Oh, I like this one. It lies nicely.
end
duchess: Rack them. I want to see what my daughter's been letting on my table.
! pool8 duchess skill=.52 race=1 pot=60
if won
duchess(win): HA! Do that again. No, don't, I'll have a turn. Marjorie, this one's worth feeding.
mags: She's never said that about anybody.
duchess: I said it about a dog once.
else
duchess: You aim with your eyes. Everybody does. Aim with your spite.
# She beats you twice more before breakfast. You learn more in one night than in your whole life. Most of it is swearing.
+ taught
end
duchess(think): Marjorie. Where's the deed?
mags(sad): What deed?
# The Duchess stops smiling. The jukebox stops too, although that is usually the plug.
duchess: Oh, honey. What deed, she says.
`},
{id:202,title:'INSPECTOR PROCTOR',sub:'Darts against the Department of Health',opp:['cue-proctor'],text:`
@bar proctor mags
proctor: Hale Proctor. Department of Health. Also Weights and Measures. Also, since Tuesday, Bridges.
mags(win): Beer?
proctor(angry): I will be asking the questions about the beer.
if letproctor
proctor(think): Your doorman was polite to me in the autumn. I have made a note of it. It is the only thing in this column.
elif fineproctor
proctor(angry): I was charged a drink minimum. For water. I kept the receipt. I have it framed.
elif shunproctor
proctor(angry): I was told this establishment was closed. "Forever." I have been looking forward to this ever since.
end
= title
@bar proctor dez
dez(think): He has a list. It's two hundred items long. He's on item three. Item three is me.
if eels=ice
~ slime
# The ice machine burbles. It has been burbling since Eel Night. At some point, you all stopped hearing it.
elif eels=attic
~ slime
# Something heavy and wet rolls over in the attic. You have named that one Susan.
elif eels=juke
# The jukebox plays a polka by itself. The polka is wetter than it used to be.
end
? He can only fail you for one thing. What do you let him find?
- The wiring => vwire
- Dez's kitchen => vdez, dez-1
- The eels. Honesty. => veels, proctor+1
if vwire
proctor: This socket is a drawing of a socket.
duchess(win): It was a rough year.
elif vdez
proctor(sad): What is this on the stove?
dez(win): Which part?
else
proctor(think): There are four hundred pounds of eels in this building, and you have simply told me.
you: Yes.
proctor(sad): Nobody ever simply tells me.
end
proctor: By the regulations, a failing establishment may appeal. By darts. It is an old regulation. I did not write it. I do practice for it.
! darts proctor skill=.55 pot=60
if won
proctor(think): One hundred and ninety-nine violations, and one pass. I shall call that a pass.
proctor(win): May I have the beer now?
+ passed
# Inspector Proctor stays until closing. He turns out to know every sea shanty ever banned.
else
proctor: A fail. You have thirty days. I am sorry. I am usually not.
# A yellow sticker goes on the door. Business doubles. It turns out Port Dismal trusts a yellow sticker.
+ sticker
end
duchess(think): Never mind the health of it. Who OWNS it? That's what the man with the hat will ask.
you(think): What man with the hat?
`},
{id:203,title:'THERE’S AN APP FOR THAT',sub:'Beer pong against the future',opp:['cue-nash'],text:`
@bar nash dez
nash(win): What if a bar, but you never had to go?
dez(win): I love him.
mags(angry): That's a house.
= title
@bar nash mags dez
# Nash Vandermeer has raised nine million dollars for an app that tells you when you are thirsty.
nash: I'm offering to disrupt you. Ten percent of the Cue, and I put a tablet in every booth.
duchess(angry): Put it in my booth and I'll put it somewhere warmer.
? Ten percent?
- "Sell him ten percent of the left half." => sold10, cash+150, nash+1
- "Sell him Dez." => solddez, cash+20, dez-1
- "We're not for sale. Again." => nosale, mags+1, duchess+1
if sold10
nash(win): Incredible. You won't regret this. There's a button for that.
mags(sad): Which ten percent?
dez: The part with the leak!
elif solddez
dez(win): I'm an ACQUISITION!
# Dez is given a hoodie and a beanbag. He is returned on Thursday, with a note.
else
nash(think): A holdout. I respect that. My lawyers don't, but I do.
end
nash: Let's let the data decide. My phone has watched eleven thousand hours of people throwing balls into cups.
you(think): Has it ever thrown one?
nash(sad): Has it... what?
! pong nash skill=.56 pot=80
if won
nash(sad): It says that was impossible. It's asking me if I'm still thirsty.
mags: Are you?
nash(win): You know what? I am. I'm thirsty. Nobody's told me that in person since I was nine.
+ nashfriend
else
nash(win): The model works! Ship it!
# For one week, the Crooked Cue has an app. It has one user. It is Norm. He uses it as a flashlight.
end
if sold10
# Somewhere in a contract, a small line says that ten percent of the Crooked Cue may vote. Remember that.
end
duchess: Thirty years ago a man sat in that chair and smiled just like that boy. By morning he had my deed in his hatband.
`},
{id:204,title:'CORDELIA SEES A SCRATCH',sub:'Nine-ball with somebody who knows how it ends',opp:['cue-cordelia'],text:`
@tent cordelia
cordelia: You have come about a deed.
you(think): I came about the sandwich sign.
cordelia(win): You have come about a sandwich. The spirits were close.
= title
@tent cordelia
# Cordelia Vex tells fortunes at the end of the pier. She is right about half the time, and never says which half.
cordelia(think): I see a purple hat. I see an old table. I see a paper under something green.
you: Under the cloth? The deed is under the cloth of the TABLE?
cordelia: Or it is a salad. It is very green.
? Three cards. Pick one.
- The Cue Ball => cardball
- The Ladder => cardladder
- The Eel => cardeel
if cardball
cordelia(sad): The Cue Ball. Something you trust will fall into a hole.
elif cardladder
cordelia: The Ladder. You will go up. The ladder will not.
else
cordelia(angry): The Eel. There is no Eel in my deck.
~ slime
end
@bar cordelia mags
cordelia: One game. Nine-ball. And I will tell you now how it ends: you will scratch.
you(think): When?
cordelia(win): When you think about it.
! pool9 cordelia skill=.6 race=1 pot=80
if scratched
cordelia(win): And there it is. The scratch. Fifty dollars for a sitting, dear.
else
cordelia(think): You never scratched. Not once. I shall have to have a word with somebody.
+ noscratch
end
if won
cordelia: The purple hat comes on a Friday. He will offer you a drink. He has never once bought a drink.
+ warned
else
cordelia: I would tell you which day he comes. But you lost, and I have a boat payment.
end
@bar mags duchess
mags: You had the cloth off that table in ninety-four, Ma. Was there a paper?
duchess(think): There were eleven papers, a boot, and a man named Leonard.
# That night, you lift one corner of the cloth. Underneath, in pencil, somebody has written: NICE TRY. F.
`},
{id:205,title:'THE LAUNDROMAT THEOREM',sub:'Eight-ball by the numbers',opp:['cue-lint'],text:`
@laundry lint
# Professor Linus Lint has lived in the laundromat for six years. The university thinks he is on sabbatical. So does he.
lint: Ah! The one who corrects for the lean! I have been watching your angles through the dryer window.
you(think): That's not a normal sentence.
lint(win): Nothing about angles is normal. That is a different angle.
= title
@laundry lint
lint(think): The Crooked Cue is not crooked. I have measured it. Every wall, the floor, the table. It leans exactly eleven degrees toward one point. Somebody built it to point at something.
you: The Duchess said she didn't own a level.
lint: She did not own a level. She owned a compass.
? What is it pointing at?
- "The dock." => guessdock
- "The Velvet Rope." => guessrope
- "The jukebox." => guessjuke
if guessjuke
lint(win): THE JUKEBOX! You have a scientific mind, or an ear for polka!
elif guessdock
lint: Close! It points at the dock, but it goes through the jukebox first.
else
lint(sad): No. But I have enjoyed their napkins.
end
lint: I will show you the proof on the table. Loser does the washing.
! pool8 lint skill=.64 race=1 pot=80
if won
lint(win): A counterexample! In my own hypothesis! Marvelous! I must write a letter to a colleague I have not spoken to since the incident!
+ theorem
else
lint(win): Quod erat laundrandum.
# You fold a professor's socks until dawn. None of them match. He says that is the point.
end
@bar duchess
duchess(sad): He worked it out, did he? I pointed the whole bar at that jukebox. My husband bought me that jukebox. It only ever played one song right.
you: What song?
duchess: Ask your landlady.
`},
{id:206,title:'KARAOKE HOSTAGE SITUATION',sub:'Flip cup against two people and a truck',opp:['cue-skeeter','cue-dot'],text:`
@bar skeeter dot mags
skeeter(win): Nobody leaves until everybody sings!
dot(win): We parked the truck across the door!
mags: It's a Tuesday.
= title
@truck skeeter dot
# Skeeter and Dot Malone sell ice cream in a town where it rains two hundred days a year. They have never been in a bad mood. It is starting to worry people.
if truckin
dot: You let the truck in last time! You're our favorite!
else
skeeter: You didn't let the truck in last time. The truck remembers.
end
? They hand you the microphone.
- Sing. Badly. With feeling. => sang, skeeter+1, dot+1
- Make Norm sing. => normsang, norm+1
- Swallow the microphone => mic
if sang
~ cheer
# You sing. It is terrible. Somebody in the back is crying, and it is the good kind.
elif normsang
norm(sad): This one's about a boat.
# It has forty-one verses. In verse thirty, the boat gets a tree.
else
~ glass
# You do not swallow it. You try. For a moment, everybody respects you.
end
dot: Flip us both and we'll move the truck!
skeeter(win): Both of us! In a row! No hiccups!
! gauntlet skeeter dot need=2 game=flip skill=.62 pot=90
if won
skeeter(sad): Aw. Everybody can go home.
# Nobody goes home. It is the best Tuesday anyone can remember.
+ tuesday
else
dot(win): ANOTHER ROUND! OF SONGS!
# The hostage situation lasts until Thursday. The Velvet Rope files a complaint about joy.
+ thursday
end
@bar mags
# At closing time, the jukebox plays a slow song by itself. Mags unplugs it before the second verse.
you(think): Is that the song?
mags(sad): Go to bed, hon.
`},
{id:207,title:'THE LONG CON',sub:'Nine-ball for the deed. Season finale.',opp:['cue-ferret'],text:`
@bar ferret mags duchess
# Friday. A purple hat comes through the door before the man does.
ferret(win): Ladies. Table. Eleven degrees. I've missed all of you.
duchess(angry): Ferris Ott. I'd know that tooth anywhere. I paid for it.
if warned
ferret: Let me buy you a drink, kid.
you(win): You've never once bought a drink.
ferret(think): Now who told you that?
else
ferret: Let me buy you a drink, kid.
# He does not buy you a drink. You find this out when the bill comes.
end
= title
@backroom ferret duchess mags
ferret: Nineteen ninety-four. The Duchess bet me the deed on one rack of nine-ball.
duchess: And you had a magnet in your shoe.
ferret(win): Prove it, Dolores. I've worn out the shoe.
# He lays the deed on the cloth. It is real. The Crooked Cue has belonged to a man in a purple hat for thirty years, and he has been waiting for it to be worth something.
if letferret
ferret(win): Thanks for letting me in that Saturday, by the way. I had a good long look at how you play.
+ cased
end
if sold10
nash(think): Technically I own ten percent of something he owns. My lawyers are calling it "exciting".
end
ferret: Same game. Same table. First to three. You win, you get the paper. I win, I sell it to a man who wants a parking lot.
? How do you play it?
- "Shoes off." => shoesoff, duchess+1
- "Hat off." => hatoff
- "Let's just play." => justplay
if shoesoff
ferret(angry): ...Fine.
# He is wearing four magnets. He takes them off one at a time. It takes a while.
elif hatoff
# He takes off the hat. Under the hat, there is a smaller hat.
else
mags(sad): Hon, no. Look at the SHOES.
+ magnets
end
! pool9 ferret skill=.68 race=2 pot=300
if won
ferret(sad): Thirty years I carried that paper. It was starting to feel like mine.
duchess(win): Leave the tooth.
~ cheer
# He leaves the tooth.
mags(win): Whose name goes on it?
duchess: Nobody's, yet. I want to see who's still standing when I'm not.
+ deed
if halfbar
# Vivian Sloane reads the deed twice, sighs, and unhooks her velvet rope. She leaves the clean glasses.
+ halfbar=0
end
else
ferret(win): Pleasure. As ever. Mind the lean on your way out.
# He folds the deed into his hatband and walks out into the rain. By Monday there is a sign on the dock: COMING SOON. HOLLIS PLAZA. 400 SPACES.
duchess(angry): He'll sell it to the Mayor. Then we'll take it from the Mayor. I'm eighty-four, I've got all year.
+ lostdeed
end
@attic
# You cross off a day. You look at the calendar for a while.
# Somebody downstairs is playing the slow song, very quietly, on the piano. The Cue does not have a piano.
`}
];
Object.assign(exports,{S2});
