// LAST CALL AT PADDY'S, seasons 4-7. (What this is and how the script works: paddysStory1.js.)
const S2=[
{id:401,title:'MAC AND DENNIS: MANHUNTERS',sub:'Darts with a man who is dressed as a bush',opp:['mac'],gear:{mac:'leaves',cricket:'patches'},text:`
@bar mac dennis
# Mac is wearing a bush. Dennis is wearing a slightly better bush.
mac(win): We've hunted everything there is. Duck. A different duck. There's only one thing left.
you(sad): Please say "a big duck".
dennis: MAN.
= title
@attic cricket
~ door
cricket(sad): Can I come in? I'm being hunted. It's fine, it's a whole thing, I said they could, there was a sandwich.
? He has leaves in his hair. They are not his leaves.
- Hide him behind the calendar. => hidc, cricket+3
- Give him your sandwich. => sandc, cricket+2
- "Have you tried running?" => runc, cricket+1
if runc
cricket(win): I'm getting really good at it! I went over a fence today and I didn't even need to!
end
@bar charlie dee frank
# Downstairs, Charlie and Dee have eaten something out of Frank's fridge. Frank says it was human. They cannot stop thinking about it.
dee(think): I'm not saying I'd do it again. I'm saying, is there more.
frank(think): I never said that. I said it was MY meat. What did you think I meant?
@bar mac
mac: You haven't seen Cricket, have you? Doesn't matter. I need to sharpen my eye. Darts. Now. Don't look at the bush, look at ME.
! darts mac skill=.54 pot=60
if won
mac(sad): It's the leaves. They're in my follow-through.
# While you kept him busy, Cricket got all the way to the river. He sends a postcard. It is a leaf.
+ gotaway
else
mac(win): I AM the forest!
# They catch him by the dumpster. He gets one more sandwich. Everybody agrees it was not as satisfying as they had hoped.
end
`},
{id:407,title:'WHO POOPED THE BED?',sub:'Nine-ball with a great detective',opp:['artemis'],text:`
@bar frank charlie
frank(angry): Somebody did it! In our BED!
charlie(angry): It wasn't me! I'd remember! I think!
# Charlie and Frank share a bed. That is a different question, and nobody asks it.
= title
@bar mac dennis charlie frank
# There is a sample. There is a lab. Mac has made a chart. You would give a great deal to never have seen the chart.
dennis(think): The nut points to Frank. But the newspaper points to Charlie.
@street dee artemis sunny-waitress
# Dee, Artemis and the Waitress are out on the town in very high shoes, being glamorous. It is going badly enough that a mystery sounds like an improvement.
artemis(win): Gather them. ALL of them. In a drawing room.
dee: We don't have a drawing room.
artemis: Then gather them near a curtain.
? Artemis turns on you first. She has a magnifying glass. It has no glass in it.
- "I was upstairs all night." => alibi
- "I confess!" => confess, artemis+2
- "It was the shoes." => shoes, artemis+1
if confess
artemis(angry): Too EASY! Nobody confesses in the first act!
elif shoes
artemis(think): The shoes. Of course. It is never the shoes. That's what makes it brilliant.
end
artemis: I think best over a table. Nine-ball. I will tell you now how it ends: you will scratch.
! pool9 artemis skill=.58 race=1 pot=80
if scratched
artemis(win): And SCENE.
else
artemis(think): You never scratched. You have ruined my third act. I love it.
end
@bar artemis frank charlie dee
artemis(win): The butler, the wolf, the hairpiece, the double... it was FRANK! And you did it because...?
frank(win): I thought it was funny!
# It is quiet for a moment. Then everybody has to admit that it is a pretty good reason.
`},
{id:413,title:'THE NIGHTMAN COMETH',sub:'Darts for a seat in the front row',opp:['sunny-waitress'],gear:{dennis:'cape',charlie:'suit'},text:`
@bar charlie mac dee dennis
charlie(win): I wrote a musical!
dee(think): Okay. And who gets robbed?
charlie: Nobody gets robbed. There's songs.
frank(think): So it's insurance. We burn the theater.
charlie(angry): It's just SONGS! In a ROW!
# Nobody in Paddy's has ever done anything for no reason. They look at him the way you look at a dog that has started to drive.
= title
@stage charlie dennis dee frank
# There is a boy, a princess, a troll who takes the toll, and a man who comes in the night. Everybody has notes. Everybody's notes are about their own part.
dennis: I feel like my character would have his shirt off.
mac(win): I feel like mine would do a karate.
charlie(angry): You wear the contact lenses, and you STAND there! That's the PART!
? Charlie pulls you aside. There is one seat he needs filled.
- "The Waitress? Leave it to me." => gether, charlie+2
- "Is this whole thing a proposal?" => proposal, charlie+1
- "Can I be the troll?" => troll, frank+1
if proposal
charlie(sad): ...Do you think she'll be able to tell?
elif troll
frank(angry): Get your own bridge!
end
@street sunny-waitress
sunny-waitress(angry): No. No! Every time I do something nice for him, it ends in a sewer!
sunny-waitress(think): Darts. If you beat me, I'll sit there for one hour. And then he has to leave me alone for a YEAR.
! darts sunny-waitress skill=.6 pot=80
if won
# She sits in the front row with her coat on.
+ frontrow
else
# She comes anyway. She says it is because the coffee shop is closed.
end
@stage charlie sunny-waitress
~ cheer
# The curtain goes up. Against all reason, it is good. At the end Charlie comes down in a yellow suit, in a sunbeam made of plywood, and asks her to marry him.
sunny-waitress: No.
# He takes it pretty well. He sings it once more, for the people putting the chairs away.
`},
{id:507,title:'THE GANG WRESTLES FOR THE TROOPS',sub:'Beer pong with Dee’s soldier',opp:['sunny-ben'],gear:{mac:'wings',dennis:'wings',charlie:'wings',cricket:'neck'},text:`
@bar mac dennis charlie
mac(win): We're putting on a wrestling show! For the TROOPS!
you(think): What are you?
charlie(win): We're BIRDS!
# They are birds. They have been arguing for an hour about what kind of birds, and whether birds have a flag.
= title
@bar dee sunny-ben
# Dee has been writing to a soldier on the computer. Tonight he is home, and he has come to meet her. He has come in a wheelchair. Dee's face does four things at once.
ben(win): Hi! I'm Ben! Wow, you look just like your picture! Except the hair, and the face!
dee(sad): You didn't... mention the...
ben: Oh, the chair? No, my foot's asleep! They just lent it to me for the ramp!
# He stands up. He is wearing very short jean shorts. Dee looks as if she would like the chair back.
@hall cricket frank sunny-da-maniac
# They also need a real wrestler. The one they could afford lives in his car. And they need a villain. Cricket needs forty dollars.
da-maniac(angry): I don't DO kids' parties! ...Is there a buffet?
cricket(think): And it's all pretend, right? The hitting is pretend?
frank(win): What hitting? I'm the Trash Man! I come out, I throw trash! It's a whole character!
? The show starts in an hour.
- Hide the lids. => hidelids, cricket+3
- Get Da' Maniac some soup. => maniacsoup, sunny-da-maniac+3
- "What does the Trash Man DO?" => trashman, frank+1
if trashman
frank(win): He eats garbage and he throws garbage!
elif maniacsoup
da-maniac(sad): Nobody ever asks if there's soup, kid. Everybody just asks for the elbow drop.
end
@bar sunny-ben dee sunny-rex
# Rex has come to help carry things. He and Ben meet. They like each other so much, so fast, that everybody else has to look away.
ben(win): Do you want to play cups? I'm not on duty till never!
! pong ben skill=.58 pot=80
if won
ben(win): That was awesome! You're awesome! Is it alright if I say that a lot?
else
ben(win): I won? Oh, cool! We can say you won! You can have it!
end
@hall frank cricket mac
~ crash
if hidelids
# The Trash Man comes out with nothing to throw but a cabbage. It is still a direct hit. Cricket is only a little bit concussed.
+ lids
else
# The Trash Man comes out swinging a real trash can. The troops go very quiet. Then somebody asks if there is a doctor.
cricket(think): I'm okay! I can breathe out of TWO places!
end
# The troops say it was the most realistic thing they have seen in years. They say it slowly. Ben claps until his hands hurt.
`},
{id:512,title:'THE GANG REIGNITES THE RIVALRY',sub:'Flipadelphia tryouts: three in a row',opp:['dee','mac','dennis'],text:`
@bar dennis mac dee charlie
# Dennis blows the dust off a trophy.
dennis(win): Ten years. The ban is OVER.
you(think): What ban?
mac: From Flipadelphia. The greatest flip-cup tournament in the world. We got thrown out.
dee: Over nothing.
charlie: We poisoned a team.
dee: Over ALMOST nothing.
= title
@velvet dennis frank mac
# First they go to taunt their old rivals. Their old rivals have grown up. They run a very nice restaurant. One of them asks how the kids are.
dennis(angry): How are the... we're ENEMIES, Art!
# It is the most insulting thing that has ever happened to them.
@hall dennis mac dee
dennis: So we're training. Nobody walks onto this team. You want the fifth cup, Bus, you go through all three of us.
? Tryouts.
- "What do I get?" => getwhat
- "I was born for this cup." => bornfor, dennis+2
- Stretch your flipping wrist. => stretchw, mac+1
if getwhat
mac(win): A shirt! You get a SHIRT!
elif bornfor
dennis(think): ...I've got goosebumps. Who writes for you?
end
! gauntlet dee mac dennis need=2 game=flip skill=.6 pot=120
if won
dennis(win): You're IN! Shirt! SHIRT! Get this animal a shirt!
~ cheer
# It says FLIP HAPPENS. It is two sizes too small. You will be buried in it.
+ shirt
else
dennis(sad): You're an alternate. It's an honor. It's a small, sad honor.
end
# Come the big night, there is no old rival left to play, only kids who were in kindergarten during the ban. The gang loses, blames the table, and gets a new one: twenty years.
`},
{id:602,title:'DENNIS GETS DIVORCED',sub:'The Ponderosas: Bill, then Maureen',opp:['sunny-bill','sunny-maureen'],gear:{dee:'bump'},text:`
@bar dennis charlie
dennis(win): I got married on Friday! We were in love on Thursday!
you: And now?
dennis(sad): It's Tuesday.
= title
@bar sunny-maureen dennis frank
# Maureen Ponderosa. High school sweetheart, dead tooth, cat enthusiast. Dennis wants a divorce. Maureen wants alimony. Maureen has brought her brother.
sunny-bill(win): Family! Who wants to get in on something? It's a sure thing! It's a horse, but it's also a boat!
frank(think): I like this guy.
# Meanwhile Dee has news. Nobody asks what the news is. She tells them. They ask her to move, she is in front of the television.
? Maureen slides you a piece of paper with a number on it.
- "That's a lot of zeros." => zeros, dennis+1
- "Is that... for the cats?" => cats, sunny-maureen+2
- "Play you for it." => playalim
if cats
sunny-maureen(win): There's four of them. They each have a lawyer.
end
sunny-bill: You beat me, then you beat her, and we knock off a zero! From the front OR the back!
! gauntlet bill maureen need=2 skill=.62 pot=140
if won
sunny-maureen(angry): Fine. But I'm keeping the name.
dennis(sad): It's MY name.
+ zero
else
sunny-maureen(win): Meow.
dennis(sad): Why would you say that? Why would you say it like THAT?
end
sunny-bill(sad): Hey. Quick thing. I bet on both of you, and I still lost.
# Dennis pays alimony from now on. You will hear about it at every meal for the rest of your life.
`},
{id:606,title:'MAC’S MOM BURNS HER HOUSE DOWN',sub:'Two mothers, two games, one couch',opp:['sunny-bonnie','sunny-mrs-mac'],text:`
@bar mac charlie
mac(sad): My mom's house burned down.
you(sad): That's awful. How did it...?
mac: She was in bed. With a cigarette. And another cigarette.
= title
@tea sunny-bonnie sunny-mrs-mac charlie mac
# So Mrs. Mac moves in with Charlie's mother. One of them never stops talking. The other one breathes.
sunny-bonnie(win): Oh, you'll have a cookie! You'll have three! I always do three! One, two, three! There! Now nobody dies!
sunny-mrs-mac: Hrm.
mac(win): She LOVES it here!
? Bonnie pours the tea. It is mostly sugar.
- Drink it all in one go => drankit, sunny-bonnie+2
- Compliment the curtains => curtains, sunny-mrs-mac+2
- "Has she blinked?" => blinked, charlie+1
if drankit
# Your teeth hum. You can see the future. It is about nine seconds long.
elif curtains
# Mrs. Mac looks at the curtains. She looks at you. She moves the ashtray one inch toward you.
mac(sad): She's never moved the ashtray for ME.
end
sunny-bonnie: Now, I'm on the cups and she's on the darts! No cursing, no elbows!
sunny-mrs-mac: Elbows.
! gauntlet bonnie mrs-mac need=2 skill=.64 pot=120
if won
sunny-bonnie(win): Well done, sweetheart! Three claps!
sunny-mrs-mac: Mm.
charlie(win): That's the highest one she's got!
+ moms
else
sunny-bonnie(win): Never mind! Have a cookie! Have three!
end
# The two of them hate each other completely. A week later, when nobody is looking, Mrs. Mac holds the door for her. It is the great friendship of our time.
`},
{id:702,title:'THE GANG GOES TO THE JERSEY SHORE',sub:'Eight-ball with a man who lost a ham',opp:['frank'],text:`
@shore dee dennis
dee(win): This is where we came as KIDS! It's MAGICAL!
# There is a needle on the magic, and a man asleep in the rest of it.
= title
@shore dennis dee charlie
# Dennis and Dee spend the night reliving their childhood. It involves a stolen car and an angry couple.
# Charlie has the best night of his life on the same beach. The Waitress is there. She likes him, by moonlight, until about nine in the morning.
@shore mac
# Mac and Frank went out on a raft with a ham soaked in rum. They fell asleep. They woke up in the ocean.
mac(sad): We were out there for a DAY, Bus. The sun took everything. And then the sea took the ham.
@bar frank
frank(sad): She had pineapple on her.
? Frank is staring at the cue ball. It is roughly ham-shaped, from his side.
- "She's in a better place." => better, frank+2
- "You could make another one." => another, frank+1
- Take your hat off. => hatoff, frank+3
if another
frank(angry): You don't make another one! You SOAK another one! It takes DAYS!
elif hatoff
frank(sad): That's respect. Look at that. The kid has respect.
end
frank(think): Rack 'em. I gotta hit something.
! pool8 frank skill=.68 race=1 pot=100
if won
frank(win): You know what? I feel better. I feel hungry.
else
frank(win): THAT was for HER!
end
# That Friday there is a new ham on the bar. It has its own stool. It drinks more than you do.
+ ham
`},
{id:707,title:'CHARDEE MACDENNIS: THE GAME OF GAMES',sub:'Mind, body and spirit, against people who cheat',opp:['dee','mac','dennis'],gear:{mac:'bigmac'},text:`
@bar dee dennis mac charlie
# It is a rainy night, and nobody has a scheme. Somebody says it out loud. The room goes cold.
charlie(win): We could play the GAME.
mac(think): Do you have the waivers?
# Mac has put on sixty pounds since the summer. He calls it "mass". He keeps it in a trash bag of chimichangas.
= title
@bar dee dennis frank
frank(think): What's it a game OF?
dee(win): Everything! There's a board! There's cards! There's wine, then beer, then liquor! If you cheat, you win. If you get CAUGHT cheating...
dennis(win): The nail.
you(sad): What's the nail?
dennis: Don't get caught.
# Dennis and Dee, the Golden Geese, have never lost. Not once. It is the only thing they agree on.
? You draw your first card.
- MIND: name a feeling. => cmind, dee+1
- BODY: hold this ice. => cbody, mac+1
- SPIRIT: take an insult to the face. => cspirit, dennis+1
if cmind
you: Hungry?
dee(angry): WRONG! It was "envy"! It's ALWAYS envy!
elif cbody
# You hold the ice. It is dry ice. You decide not to be curious about anything else tonight.
else
dennis(win): You came to this city by bus, and it was the bus that gave up.
end
! gauntlet dee mac dennis need=2 skill=.7 pot=160
if won
dee(sad): No. NO! We don't LOSE! There's no RULE for it!
dennis(angry): Smash their pieces! SMASH THE PIECES!
# The losers' game pieces get crushed on the floor. It is in the rules. For once, they are not yours.
+ geese
else
dennis(win): GOLDEN GEESE! GOLDEN GEESE!
# Your game piece gets crushed on the floor. It was a tiny bus. They made it themselves. You are strangely touched.
end
`}
];
Object.assign(exports,{S2});
