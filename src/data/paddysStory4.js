// LAST CALL AT PADDY'S, the episodes that belong to somebody from the edges of the show (owner, Dec 24: "everyone ever with a name"):
// Doyle, Fatty Magoo, Korman, Schmitty, Gino, the reunion, the Tafts, Country Mac, Psycho Pete, Mandy, Cindy, Shelley, the twins, Sam.
// Same language as paddysStory1.js. EPISODES = everything in the show's own order (id = season*100 + episode, 9901 = the finale).
const {S1}=require('src/data/paddysStory1.js'),{S2}=require('src/data/paddysStory2.js'),{S3}=require('src/data/paddysStory3.js');
const S4=[
{id:302,title:'THE GANG GETS INVINCIBLE',sub:'Beer pong off the back of a truck',opp:['sunny-doyle'],wear:{mac:{style:'tee',c:'#8a929a',c2:'#1f5a44',b:1.04,pants:'#6a7078'},dennis:{style:'tee',c:'#8a929a',c2:'#1f5a44',b:1,pants:'#6a7078'},dee:{style:'tee',c:'#8a929a',c2:'#1f5a44',b:1.1,pants:'#6a7078'}},text:`
@lot mac dennis dee
# The football team is holding open tryouts. Four thousand men in sweatpants are standing in a parking lot, breathing hard.
mac(win): This is IT. This is the day somebody notices me.
dennis(win): Somebody will notice me FIRST. I brought a headband.
dee(think): I'm trying out too. I drew on a chin.
= title
@lot sunny-green-man sunny-doyle sunny-liam sunny-ryan
~ cheer
# Something green runs past. It is green all over. It has no face, and it is having the best day of its life.
you(think): Who is THAT?
sunny-liam(win): Nobody knows! Isn't it WONDERFUL?
# The McPoyles have a truck. They have a table on the truck. There is milk in the cooler and Doyle in a jersey.
doyle(win): I'm the one with the leg! There's scouts here just for the leg!
? He wants to warm up the arm, too. Cups, off the tailgate.
- "Good luck today, Doyle." => luckleg, sunny-doyle+2
- "Is the milk warm?" => milkwarm, sunny-liam+1
- Ask the green one to referee. => greenref, charlie+1
if greenref
sunny-green-man(win): (He agrees with his whole spine.)
elif milkwarm
sunny-ryan(win): It's TAILGATE warm!
end
! pong doyle skill=.44 pot=40
if won
doyle: That's alright. I'm saving it. It's all in the leg.
else
doyle(win): And that's not even the LEG!
end
@lot frank sunny-doyle mac
# Frank wanders by. Somebody put something in Frank's drink. Frank has been talking to a goose for an hour, and he has decided the goose is right.
~ crash
frank(sad): Did you hear that? Did I DO that?
if luckleg
doyle(sad): It's okay. It's okay. Somebody said good luck to me today. That was nice.
else
doyle(sad): It was the LEG. Why was it the LEG?
end
# Mac does not make the team. He tells it, for the next fourteen years, as a story about how he almost did.
`},
{id:305,title:'THE ALUMINUM MONSTER VS. FATTY MAGOO',sub:'Darts with a woman who grew out of it',opp:['sunny-fatty-magoo'],text:`
@bar dee sunny-fatty-magoo
dee(think): Ingrid? Ingrid NELSON? You're so... you're all...
sunny-fatty-magoo(win): Hi, Dee! You haven't changed at all!
# They sat together at school. One of them was in a back brace. One of them ate lunch twice. They were at the bottom together, and Dee was a little bit less at the bottom.
dee(angry): She's RICH. She has a SHOP. She was supposed to stay DOWN there with me!
= title
@backroom frank dennis charlie mac
# So the gang goes into the dress business. Frank has done this before. He has a whistle, and he has stopped letting people sit.
frank(win): Forty dresses by morning! No talking! No windows!
charlie(sad): There ARE no windows.
dennis(win): I'm wearing the sample. It has to MOVE. It has to say something.
? What does the dress say?
- "It says you should take it off." => takeoff, dee+1
- "It says... elegance?" => elegance, dennis+2
- Sew for an hour. Charlie looks like he could use it. => sewhour, charlie+2
if elegance
dennis(win): THANK you. Finally. An eye.
elif sewhour
charlie(win): You sewed my sleeve to your sleeve. That's okay. That's kind of nice.
end
@velvet sunny-fatty-magoo dee
# Ingrid's party. Real candles, tiny food. She is kind to everybody, and it is driving Dee out of her mind.
sunny-fatty-magoo: Do you play? We've got a board in the back. It's Italian. I don't know what that means either.
! darts fatty-magoo skill=.46 pot=50
if won
sunny-fatty-magoo(win): Oh, well DONE! Come and work for me! I mean it!
dee(angry): She means it! THAT'S what's so horrible!
else
sunny-fatty-magoo: You know what I learned at school? You can miss a lot, and then stop missing.
dee(sad): I never learned that.
end
# The gang sells one dress. It goes to Dennis. He wears it well past the season.
+ dressbiz
`},
{id:408,title:'PADDY’S PUB: THE WORST BAR IN PHILADELPHIA',sub:'Nine-ball with a man tied to your chair',opp:['sunny-korman'],text:`
@bar dennis mac dee charlie
# There is a newspaper on the bar. Dennis is reading it very, very quietly.
dennis(angry): "The worst bar in Philadelphia."
mac(sad): It's a big city, though. That's a lot of bars. That's kind of an honor.
dee: He says the bathroom changed him.
= title
@bar sunny-korman charlie mac
# They only wanted to talk to the man who wrote it. The talk went the way their talks go.
@attic sunny-korman charlie
# You go up to bed. There is a critic on your chair. He is tied to it, with a scarf you have been looking for.
you(sad): Why is he in MY room?
charlie(win): You've got the good chair!
sunny-korman(think): Is this... does somebody LIVE here? Is that a ceiling? May I have my pen?
? He looks at the hole in the roof. He looks at you.
- Give him his pen. => givepen, sunny-korman+2
- Give him soup. => givesoup, charlie+1
- "How many stars for the room?" => starsroom, sunny-korman+1
if starsroom
sunny-korman: One. That one. Up there.
elif givesoup
sunny-korman(think): This is good. What IS this?
charlie(win): Nobody's ever asked!
end
# At midnight everybody has forgotten why they were angry. The rope has been loose for an hour. He is still there. He wants to see what happens.
sunny-korman: I'll tell you what. One game. If you win, I'll come back and give the place another look.
@bar sunny-korman mac dennis
! pool9 korman skill=.5 pot=60
if won
sunny-korman(win): Remarkable. The table leans, the cue is a BROOM, and I had a wonderful time. That's worse, isn't it?
+ goodreview
else
sunny-korman: One star. But I've rounded it up.
end
# The new review comes out on Friday. It is mostly about the soup. Paddy's is still the worst bar in Philadelphia. It is now also a destination.
`},
{id:608,title:'THE GANG GETS A NEW MEMBER',sub:'Beer pong with the man who used to be Charlie’s chair',opp:['sunny-schmitty'],text:`
@bar mac dennis charlie dee
# They have dug up a time capsule. In it: a cassette, a sandwich, and a photograph of the gang. There is one person too many in it.
you(think): Who's the fifth one?
dennis(win): SCHMITTY! Oh, man! SCHMITTY!
charlie(angry): No. No! We don't say that name! We LEFT that name on the ROAD!
= title
@bar sunny-schmitty mac dennis charlie
~ door
sunny-schmitty(win): There they are! Look at you! You all look... the same clothes, wow.
# Everybody laughs at everything he says. He leans on things without falling over. Within one hour, he has Charlie's stool.
mac(win): So we voted. Schmitty's back in the gang! And Charlie, you're... what's the word?
dennis: Free.
charlie(sad): ...
? Charlie is standing by the door with a plunger and nowhere to put it.
- "I'll have a drink with Charlie." => withcharlie, charlie+3
- "Can there be six?" => sixofus, mac+1
- "Schmitty seems nice." => schmitnice, sunny-schmitty+2
if withcharlie
charlie(win): Okay! We'll start our OWN gang! You, me, and... that guy! Ernie! Ernie, you're in!
ernie: No.
elif sixofus
dennis: No. There's five. It's a five thing. You're not in it, Bus, you're ON it.
end
sunny-schmitty(win): Alright, new guy. Cups. Loser takes out the trash.
# You have seen the trash here. This has become serious.
! pong schmitty skill=.62 pot=90
if won
sunny-schmitty(think): Huh. Nobody ever beat me in here. That was sort of the whole thing about me.
charlie(win): He's MORTAL!
else
sunny-schmitty(win): Bag's by the door, champ. Don't look in it.
end
@street sunny-schmitty dennis mac charlie
# It lasts four days. Schmitty is better than them at everything, and he says so. They take him for a nice drive.
~ crash
# He is fine. He lands well. He would.
charlie(win): I didn't even push him that time! It was a TEAM push!
+ schmitout
`},
{id:705,title:'FRANK’S BROTHER',sub:'A jazz club, a singer, and two Reynoldses',opp:['sunny-gino','sunny-shadynasty'],text:`
@bar frank dee dennis
~ door
# A short, loud man comes in. He looks at the bar. He looks at Frank. It is like watching somebody shout at a mirror.
gino(angry): Thirty years, Frankie!
frank(angry): Not LONG enough, Gino!
dennis(think): You have a BROTHER?
= title
@jazz gino frank
# Frank tells it. It was 1968. There was a club, and there was smoke, and Frank had hair. Gino says he did not have hair.
@jazz sunny-shadynasty frank gino
# And then SHE came out from behind the curtain, and the drummer dropped a stick.
shadynasty(win): It's shah-DYE-nasty, boys. Write it down.
frank(win): I loved her!
gino(angry): I loved her LOUDER!
? Everybody in the story turns round and looks at you.
- "Who shot who?" => whoshot, frank+1
- "Who did SHE like?" => whoshe, sunny-shadynasty+3
- "How long is this story?" => howlong, dennis+2
if whoshe
shadynasty(win): You know, in thirty years not one of them has asked me that. I liked the bass player.
elif howlong
dennis(sad): He's on 1968. He's sixty-seven percent done with 1968.
end
gino: There was a table in the back. We settled everything on it. Rack, kid. In MY half of the story, you're a trumpet player.
! gauntlet gino shadynasty need=2 skill=.64 pot=140
if won
shadynasty(win): Now you take care of that wrist, sugar. That's a horn player's wrist.
else
gino(win): And THAT'S how it went! You see, Frankie? It went MY way!
end
@bar frank gino
# In the end the two of them sit at the bar without a word. She was the only thing they ever agreed on. It is what they were fighting about.
gino: You got old, Frankie.
frank: You were born old. Get out of my bar.
# He leaves. Frank watches the door for a while. Then he orders two drinks, and he drinks them both.
+ brothers
`},
{id:712,title:'THE HIGH SCHOOL REUNION',sub:'Darts and nine-ball with everybody who remembers it differently',opp:['sunny-tim-murphy','sunny-adriano'],wear:{dennis:{style:'suit',c:'#4a4a58',c2:'#8a2a3a',b:1,pants:'#33333e'},mac:{style:'suit',c:'#3a3a30',c2:'#c8a02a',b:1.2,pants:'#2a2a24'},charlie:{style:'tweed',c:'#7a6a4a',c2:'#a83a3a',b:.96,pants:'#4a4030'}},text:`
@hall dee dennis mac charlie
# Twenty years since high school. Crepe paper, a punch bowl, a banner with a name spelled wrong.
dennis(win): I ruled this place. I was a GOD here. You'll see. They'll part like water.
# Nobody parts. Somebody asks Dennis where the coats go.
= title
@hall sunny-nikki dee sunny-fatty-magoo
sunny-nikki(think): Hi. I think you've got my name tag on.
dee(win): I don't think so! I'm Nikki Potnick!
sunny-nikki: ...I'm Nikki Potnick.
# Dee does not take it off. Dee doubles down. By nine o'clock she has Nikki's job, two of Nikki's stories and Nikki's coat.
@hall sunny-adriano sunny-tim-murphy dennis
sunny-adriano(win): Reynolds, right? You were the one who hung around under the bleachers.
dennis(angry): I was ABOVE the bleachers! I was the KING of the bleachers!
sunny-tim-murphy: Oh, hey, Dennis! No hard feelings about the prom, huh?
# Dennis has thought about the prom every day for twenty years. His eye has begun to do a thing.
? He grabs your sleeve. "Bus. You weren't there. You have to tell them who I WAS."
- "He was the king. Everybody says so." => backking, dennis+3
- "I heard about the bleachers." => heardbleach, dee+2
- "How about we play for it?" => playforit, mac+1
if backking
sunny-adriano(think): Who's everybody?
dennis(win): EVERYBODY!
end
sunny-tim-murphy(win): Fun! Let's do it! Old times! Which I barely remember!
! gauntlet tim-murphy adriano need=2 skill=.66 pot=150
if won
dennis(win): THAT is a member of MY table! Do you SEE? Do you see who sits at my TABLE?
~ cheer
else
sunny-adriano: Good game. You should hang out with us. Not him, though.
end
@stage dennis dee mac charlie
# At eleven the gang takes the floor. They have a dance. In their heads, it is the best thing anybody in that room has ever seen.
if heardbleach
# You are not in their heads. You are by the punch. You will never forget what it really looked like.
else
# You decide to see it their way. It costs nothing, and you know, for a second, the lights did hit them just right.
end
+ reunion
`},
{id:804,title:'CHARLIE AND DEE FIND LOVE',sub:'Flip cup and nine-ball with very rich people',opp:['sunny-ruby','sunny-trevor'],text:`
@velvet dee charlie
# Dee has met a man. Charlie has met a woman. They have a yacht. They have a second yacht to look at the first one from.
dee(win): His name is Trevor TAFT. He laughed at EVERYTHING I said!
charlie(win): Ruby's nice. She asked what I like, and I said the smell under the bridge, and she wrote it DOWN.
= title
@parlor sunny-ruby charlie
sunny-ruby(win): Charlie's teaching me to eat cheese! On the roof! You start with the edge!
# She means it. You have been in this city for eight years, and you have not met anybody who meant it.
@parlor sunny-trevor dee
sunny-trevor(win): Do the bird voice again! Everyone, come here, she's going to do the bird voice!
# The people in the next room are laughing. They are not laughing the way Dee thinks they are.
? You are the only one standing close enough to hear why.
- Tell Dee. => telldee, dee+4
- Get even with Trevor on his own table. => geteven, dee+2
- Say nothing. She looks so happy. => saynothing
if telldee
dee(sad): ...I know. I think I knew at the bird voice.
dee(angry): Go and take that man's MONEY.
elif saynothing
# You say nothing. You eat a very small fish on a very small piece of toast. It does not go down.
end
! gauntlet ruby trevor need=2 skill=.68 pot=220
if won
sunny-trevor(think): I say. I've never lost to somebody who came by BUS.
else
sunny-trevor(win): Jolly good! Somebody get this person a sandwich to take home!
end
@parlor sunny-ruby charlie
# And Charlie? It comes out that Charlie only took Ruby around so that the Waitress would see. He says so. Out loud. To Ruby. He thinks she will find it interesting.
sunny-ruby(sad): Oh.
charlie(think): Was that... did I do the bad one?
you: Yes, Charlie. You did the bad one.
# She goes back to the yacht. For about a month Charlie eats his cheese indoors.
+ ruby
`},
{id:905,title:'MAC DAY',sub:'Flip cup with the cousin Mac wishes he was',opp:['sunny-country-mac'],text:`
@bar mac dennis charlie dee frank
# It is written on the calendar in marker. Once a year each of them gets a day, and nobody else may complain. Today is Mac's.
mac(win): Seven a.m.! PROJECT BADASS! There's a list! There's a WAIVER!
dee(sad): Kill me.
mac(win): You're not allowed to say that! It's MAC DAY!
= title
@bar sunny-country-mac mac dennis
~ door
country-mac(win): Hey, cuz! Rode up overnight! You got a beer?
# He opens it on the edge of the bar without looking. He has a motorcycle. He has no helmet and no opinions about anybody. The whole gang stands up a little straighter.
charlie(win): Can YOU be Mac?
mac(angry): There's one MAC!
country-mac: Oh, and I like guys, by the way. Figured I'd say. So who's hungry?
# He says it the way you would say it looks like rain. Mac drops a tray.
? Mac wants a sermon. Country Mac wants a rematch of something, anything.
- "That took you four seconds." => fourseconds, mac+3
- Pour him another. => pouranother, sunny-country-mac+2
- "What's next on the list, Mac?" => nextlist, mac+1
if fourseconds
# Mac opens his mouth. He shuts it. He looks at the list for a long time.
elif nextlist
mac(sad): Karate. In sleeves I cut off. It was going to be so good.
end
country-mac(win): Cups! Left hand! I'll hold my beer in the other one!
! flip country-mac skill=.72 pot=160
if won
country-mac(win): Hell YEAH! You see that? That one's a badass!
mac(sad): It's supposed to be MY day.
else
country-mac(win): Good hustle! Man, I love this place! Why do you all look so tired?
end
@street mac dennis dee charlie
~ horn
# He rides off no-handed, waving. It is a beautiful evening. There is a bend at the end of the street.
# Mac Day ends early. There is a jar on the bar for a week, and then Frank needs a jar.
mac(sad): He just SAID it. Like it was nothing.
if fourseconds
you: Maybe it is.
end
+ countrymac
`},
{id:1003,title:'PSYCHO PETE RETURNS',sub:'Darts with the scariest man they ever knew. He has a cat now.',opp:['sunny-psycho-pete'],text:`
@bar mac charlie dennis dee
mac(win): Psycho Pete's getting OUT!
dee(think): The one who ate his family?
charlie: He didn't eat them. He just... they had a really bad Christmas.
# Nobody has seen him since school. In the stories he is nine feet tall, and he has a chainsaw, and he is on their side.
= title
@bar sunny-psycho-pete mac charlie
~ door
psycho-pete(think): Hi, guys. Is it always this loud? Could we turn off one of the... all of the lights?
# He is wearing a cardigan. He has a little box with the days of the week on it. He is so happy to see them that it hurts to look at.
mac(angry): What did they DO to him?
charlie(sad): They fixed him. It's horrible.
? Mac and Charlie want the old Pete back. There is a plan. There is always a plan.
- "He's fine. Leave him be." => leavepete, sunny-psycho-pete+4
- "What would the old Pete do?" => oldpete, mac+2
- Move the little box where they can't reach it. => movebox, sunny-psycho-pete+3
if oldpete
mac(win): He'd have that dartboard off the WALL!
psycho-pete(sad): Oh. I could just throw at it. If that's alright.
elif movebox
psycho-pete(win): Thanks. People keep moving it the other way.
end
! darts psycho-pete skill=.74 pot=120
if won
psycho-pete(win): You were very patient with me. My doctor says to say when somebody's patient.
else
psycho-pete(win): Bullseye! Oh! Oh, I haven't yelled in years! That was LOVELY!
end
@street sunny-psycho-pete charlie mac
# They take him on a tour of the places where he was terrible. He apologizes at every one. The people at the fish shop cry. They give him a fish.
if leavepete
charlie(think): He's kind of better than us now.
mac(sad): Everybody who leaves is better than us.
end
# He has a room in a nice place outside the city now. There is a cat. He named it after the whole gang, and it answers to none of it.
+ petefine
`},
{id:1210,title:'DENNIS’ DOUBLE LIFE',sub:'Eight-ball with a very nice woman from North Dakota',opp:['sunny-mandy'],text:`
@bar dennis mac dee
~ door
# A woman comes in with a small boy and a casserole. She smiles at everybody. Nobody knows what to do about it.
sunny-mandy(win): Hi there! I'm looking for Brian!
dennis(sad): Oh no.
= title
@bar sunny-mandy dennis mac
# There was a plane once. There was a layover in North Dakota. There was a name tag that said BRIAN.
sunny-mandy(win): And this is Brian Junior!
frank(win): He's got your cheekbones! Run!
# There is a plan by lunch. In the plan, Mac and Dennis are a couple. Mac wrote the plan. Mac has brought rings.
? She asks you, very politely, what Brian is really like.
- "His name is Dennis." => namedennis, dennis+2
- "He tries. It doesn't look like it, but he does." => hetries, dennis+4
- "Is that tater tots?" => tatertots, sunny-mandy+2
if hetries
# Behind the bar, somebody stops wiping the same glass.
elif tatertots
sunny-mandy(win): It IS! There's a fork taped to the lid! For whoever needs it!
end
sunny-mandy: We've got a table in the church basement. I'm not very good, though, so be gentle!
! pool8 mandy skill=.8 pot=150
if won
sunny-mandy(win): Oh, good for YOU! That was so fun! Wasn't that fun?
else
sunny-mandy(win): Oh gosh, sorry! Oh, I feel terrible! Do you want the casserole?
end
@bar dennis mac charlie dee frank
# The plan works. She goes. She thanks everybody. The boy waves at Dennis through the window, and Dennis waves back, and then he does not put his hand down.
dennis(sad): I think I'm going to... I think I should go and be a dad.
# Nobody laughs. It is the first time you have heard this room do that.
mac(sad): Who's going to be Dennis?
~ door
# The door closes. His glass is still on the bar. For weeks everyone walks around it.
+ dennisgone
`},
{id:1301,title:'THE GANG MAKES PADDY’S GREAT AGAIN',sub:'Nine-ball with somebody who has a plan that works',opp:['sunny-cindy'],text:`
@bar cindy mac dee charlie frank
# Paddy's is full. The register is ringing. There is a list on the wall and people are DOING it. You check the sign outside, in case you came in the wrong door.
you(think): Who's that?
dee(win): That's Cindy! She's the new Dennis! She's good at it!
= title
@bar cindy mac charlie
cindy: Step one, we get them angry. Step two, we sell them beer about it. Step three, we go across the street, and we sell the other side the same beer.
frank(win): I LOVE her!
# In the corner booth, there is a large doll of Dennis. Mac says it is for morale. Mac has dressed it. Mac has bought it a jacket.
mac(win): Don't look right at it. He likes that too much.
? Everyone looks at the doll. The doll looks at everyone.
- "It's just a doll, Mac." => justdoll, mac+1
- "...Is it judging my shirt?" => judging, sunny-cindy+1
- Turn it to face the wall. => facewall, dee+3
if judging
dee(sad): It's been doing that all WEEK. I've changed four times.
elif facewall
charlie(win): Oh, thank GOD! I couldn't EAT!
mac(angry): He'll KNOW who did that!
end
cindy(win): You're the one with the bus ticket, right? I've read the file. I made the file. Nine-ball. Show me what we've got.
! pool9 cindy skill=.84 pot=200
if won
cindy(win): THAT'S a person I can work with. You want a title? I've got titles.
else
cindy: Good fundamentals. Bad table. I've ordered a new table.
end
~ door
@bar cindy dennis mac dee
dennis(win): I'm BACK!
# He has been gone a year. He doesn't say why he came back. He just looks at the list on the wall as if it were a snake.
cindy: Here's the thing. You can have me, a plan and money. Or you can have him.
# It takes them four seconds. You help Cindy carry her box to her car.
cindy(think): They're never going to win anything, are they?
you: I don't think that's what they're for.
+ cindyleft
`},
{id:1506,title:'THE GANG’S STILL IN IRELAND',sub:'Darts with a pen pal',opp:['sunny-shelley'],text:`
@eire frank charlie
# It was meant to be a holiday. It has rained for six days, sideways. Dee is somewhere in a bog. Mac has gone to a seminary. Dennis has a cough, and he says it's nothing.
charlie(win): I've got a friend here! Shelley Kelly! We've written letters since I was a kid!
you(think): Charlie. You can't write.
charlie(win): Not in ENGLISH!
= title
@eire sunny-shelley charlie frank
~ door
sunny-shelley(win): Would you look at the size of you! You were nine!
# They talk for an hour in Irish. Charlie is funny in it. He is quick, and he is clear, and he uses his hands. Frank watches from the corner, and he does not eat his sandwich.
frank(angry): What's he saying? What's he SAYING?
you: I think he's saying something nice about cheese.
? Shelley Kelly makes cheese in a cellar. He has Charlie's eyebrows. Everybody in the room has noticed but one.
- "You two have the same eyebrows." => eyebrows, charlie+3
- Sit with Frank. => sitfrank, frank+4
- Try the blue one. => tryblue, sunny-shelley+2
if eyebrows
charlie(think): Lots of people have eyebrows.
# But he looks. He looks for a good long while.
elif sitfrank
frank(sad): I taught him to eat out of a CAN, you know. Me. That was ME.
elif tryblue
# You taste a field, a stone, and something from the year you were born. It is the best thing that has ever happened to your mouth.
end
sunny-shelley: There's a board by the fire. It's a bit bent. So am I.
! darts shelley skill=.84 pot=100
if won
sunny-shelley(win): Ah, fair play! That's the good cheese, that is! That's yours to take home!
else
sunny-shelley(win): Forty years at that board and I've never paid for a pint. Don't feel bad.
end
@eire sunny-shelley charlie frank
charlie(win): Bus. Bus! He's my DAD! I've got a dad! He's got a CELLAR!
# He has never looked taller. You wish the story stopped there. It does not. It is Paddy's.
frank: ...Come on, Charlie. It's late. I made you a can.
# Charlie looks at the cellar. He looks at the can. He takes the can. He keeps the letters.
+ shelley
`},
{id:1602,title:'FRANK SHOOTS EVERY MEMBER OF THE GANG',sub:'The twins, one cup game each. Everybody is limping.',opp:['sunny-bunny','sunny-candy'],gear:{dennis:'sling',dee:'sling',mac:'crutch',charlie:'neck'},text:`
@bar frank dennis dee mac charlie
~ crash
frank(win): It was an ACCIDENT! They were all accidents!
dee(angry): FIVE of them?
# It has been a long week. Everyone at the bar has a small, neat bandage somewhere. They are trying to agree on who takes Frank's keys. And his other thing.
= title
@parlor sunny-bunny sunny-candy charlie
# Charlie has gone to see his sisters. You have known Charlie for sixteen years.
you(sad): You have SISTERS?
charlie(think): I talk about them all the time.
you: When?
bunny(win): Charlie! Candy, it's Charlie!
candy(win): Bunny, it's CHARLIE!
# They live in a big, quiet, clean house by the water. They have a jar of Charlie's baby teeth. They tap it, gently, next to a microphone. Two million people listen to this to fall asleep.
? They offer you headphones.
- Put them on. => phoneson, sunny-bunny+2
- "Those are his TEETH?" => histeeth, charlie+2
- "Do you get paid for this?" => getpaid, sunny-candy+2
if phoneson
# Tk. Tk, tk. Tk. You wake up forty minutes later with a blanket on you.
elif getpaid
candy(win): That's the boat. That one's the boat. And that's the OTHER boat.
end
bunny: Cups for me!
candy: Flips for me!
! gauntlet bunny candy need=2 skill=.8 pot=180
if won
bunny(win): Oh, we LIKE you!
candy(win): You can come every thirteen years!
else
candy(win): Shhh. You lost. Isn't that relaxing?
end
@bar sunny-donald mac dee
~ door
# Back at Paddy's, there is a man at the bar who looks exactly like Mac's father, and he talks. He won't stop.
donald(win): So what do they call you, kid? Because it's not RONALD, is it?
mac(sad): It's Mac.
donald(win): Ronald MCDONALD!
# He slaps the bar, and he laughs until he has to sit down. Ernie laughs. It is the first time anyone has heard Ernie laugh.
+ twins
`},
{id:1708,title:'THE GOLDEN BACHELOR LIVE',sub:'Darts with a woman who has a good feeling about you',opp:['sunny-sam'],wear:{frank:{style:'suit',c:'#16161c',c2:'#0c0c10',b:1.18,pants:'#101014'}},text:`
@velvet frank dee dennis
# There are lights. There are cameras. There are roses, and there is Frank, in a tuxedo, holding the roses upside down.
you(sad): Who let him do this?
dee(win): He applied! There was a FORM!
= title
@velvet frank sunny-sam
# They have found him some lovely women. They are clever, and kind, and out of his league. And there is Sam, who came in by the wrong door, and laughed.
sunny-sam(win): I saw the light on! Is this a party? Who's the little fella?
frank(think): ...You want half a ham?
sunny-sam(win): I've got a mustard!
# She has. It is in her bag. Frank looks at the mustard the way other men look at the sea.
? He pulls you behind a curtain. He has ham on his cuff.
- "Give her the rose, Frank." => giverose, frank+4
- "Ask her something about herself." => askher, sunny-sam+3
- "What does the show want?" => showwant, dennis+1
if askher
frank(win): I ASKED! She's got a SHED! She LIVES in it by CHOICE!
elif showwant
dennis(win): Drama! They want DRAMA! Tell her you've got six weeks to live!
end
sunny-sam: They told me to wait here until they call me. Do you want to throw something at something?
! darts sam skill=.86 pot=160
if won
sunny-sam(win): Oh, you're a darling! I had the best time losing!
else
sunny-sam(win): I had my eyes shut! Was that good?
end
@street frank sunny-sam
# The show wants a wedding. Frank walks out of the back door in the middle of it, with a rose, a ham and Sam. They sit on the kerb and eat, and watch the trucks.
frank(think): You know something, Bus? I've been rich, and I've been filthy. Filthy's got better company.
if sitfrank
frank: You sat with me that time. Over there. In the rain. I don't say things. But I got eyes.
end
+ goldfrank
`}
];
const EPISODES=[...S1,...S2,...S3,...S4].sort((a,b)=>a.id-b.id);
Object.assign(exports,{S4,EPISODES});
