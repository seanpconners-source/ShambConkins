// LAST CALL AT PADDY'S, season 8 to the finale. (What this is and how the script works: paddysStory1.js.)
const S3=[
{id:803,title:'THE MAUREEN PONDEROSA WEDDING MASSACRE',sub:'Beer pong with the groom’s sister. The cups are milk.',opp:['sunny-margaret'],text:`
@backroom dennis mac charlie
# Four people are telling the police what happened at the wedding. They are covered in something. It is mostly cake.
dennis(sad): It was supposed to be the happiest day of my life. I was getting RID of her.
= title
@dinner sunny-liam sunny-ryan sunny-margaret sunny-maureen
# Maureen is marrying Liam McPoyle, which means Dennis can stop paying. All he has to do is get through the reception. There is a string quartet. There is a bird. The milk is warm.
sunny-liam(win): You came. We put you at the family table. You're family now. It's a very big family. It's also quite a small one.
sunny-bill(sad): I'm gonna object. I got money on me objecting.
? Someone hands you a glass of milk. It fizzes.
- Drink it. It's a wedding. => milkdrunk, sunny-liam+1
- Pour it in the plant. => milkplant
- Swap it with Dennis's. => milkswap, dennis-1
if milkplant
# The plant bites a cousin.
elif milkdrunk
# For about an hour you can taste the violins.
elif milkswap
dennis(win): Everyone here is BEAUTIFUL! Why is that man eating the DOOR?
end
~ crash
# Somebody has spiked the milk. Two hundred guests begin to growl. The doors are locked. Margaret McPoyle, who has not blinked since the soup, sets out six cups between you and the only window.
! pong sunny-margaret skill=.7 pot=120
if won
sunny-margaret: ...
# She steps aside. It is the most respect she has ever shown anybody. You go out of the window with the cake.
+ window
else
sunny-margaret(win): ...
# You leave by the roof, eventually, with a bridesmaid on each leg.
end
@backroom dennis charlie
charlie(think): So who DID spike the milk?
sunny-bill(sad): Okay, so here's the thing. It wasn't supposed to be for everybody.
`},
{id:910,title:'THE GANG SQUASHES THEIR BEEFS',sub:'Thanksgiving, with everyone who hates them',opp:['sunny-gail','sunny-bill','cricket'],gear:{cricket:'patches'},text:`
@bar dennis dee mac
dennis: I made a list of everybody in this city who has a problem with us.
you(think): That's a phone book.
dennis: I only used the thick half.
= title
@dinner sunny-gail sunny-bill cricket dennis
# Thanksgiving. The gang has invited its enemies, to eat, forgive and forget. Mostly to forget. There is one turkey, one table, and a great deal of history.
sunny-gail(win): I brought salt! Kidding! Never bring salt!
sunny-bill(win): Who wants to bet on how long this lasts?
cricket(sad): Is it all right if I sit near the door? I've started sitting near doors.
# He has ringworm now, and a hole in his neck that whistles. He has ironed his shirt.
? You are pouring the gravy.
- Give Cricket the first plate. => platec, cricket+3
- Seat Gail next to Frank. => gailfrank, sunny-gail+2
- Hide the matches. => matches, cricket+2
if gailfrank
frank(angry): Who put the SNAIL next to me?
elif platec
cricket(win): A whole plate! With a FORK! Look at me!
end
dee: We settle every beef one at a time, like adults. With cups. Then sticks. Then whatever Cricket wants.
! gauntlet gail bill cricket need=2 skill=.72 pot=160
if won
sunny-gail(sad): Aw. I forgive you. It feels slimy.
else
sunny-bill(win): I had FOUR MINUTES! Pay me!
end
# It goes fine until somebody says "remember when". Then a roll flies. Then the turkey. Then somebody finds out that the apartment is on fire, and the gang does what the gang does.
~ crash
@street dennis dee mac
if matches
# Everybody gets out, because somebody hid the matches and it was only a small fire. Cricket carries the turkey. He is so proud.
cricket(win): I saved it! I saved DINNER!
+ nofire
else
dennis(win): You know what? I think we squashed them.
you(sad): Where's Cricket?
# They all look at the building. Cricket walks out. Well. Most of how he looked walks out.
cricket(think): Is it warm out here, or is that me?
+ burned
end
`},
{id:1001,title:'THE GANG BEATS BOGGS',sub:'Beer pong at thirty thousand feet',opp:['dee'],text:`
@plane mac dennis charlie dee frank
# A flight from Philadelphia to Los Angeles. The gang is dressed as a baseball team. Legend says that a certain third baseman once drank well over fifty beers on this trip, and then went and played a game.
mac(win): As commissioner, I won't be drinking. I'll be RULING.
= title
@plane dennis dee charlie
# Dennis has dropped out. He is trying to pick up women, all the way down a tube with nowhere to go. Frank is asleep in the overhead bin. It is down to Dee and Charlie.
charlie(win): He's HERE! He's sitting right next to me! He says I'm doing GREAT!
you(think): Who?
charlie: The BOSS!
# There is nobody there. You decide to leave them to it.
? The stewardess says she has to stop serving. Mac asks for a ruling.
- "Play on." => playon, charlie+1, dee+1
- "Water counts double." => waterd, dee+2
- "Is that a real mustache?" => stache, mac+1
if stache
mac(angry): It's REGULATION!
elif waterd
dee(sad): Oh, thank God. I mean, BOO! Boo, water!
end
dee(win): I'm at fifty-one! I need somebody to throw against! I need to stay SHARP! Throw at me!
~ shake
! pong dee skill=.74 pot=120
if won
dee(sad): That was turbulence. That was ALL turbulence.
else
dee(win): WHO'S THE BOSS? I'M THE BOSS!
end
@plane dee charlie mac
# Somewhere over Nevada, Charlie passes the record. He steps off the plane, walks to a ball field, swings a bat at the empty air, and lies down.
mac(win): He did it! Somebody write that down! Nobody else will ever care!
`},
{id:1004,title:'CHARLIE WORK',sub:'Eight-ball while the health inspector is in the kitchen',opp:['charlie'],text:`
@bar charlie
# Seven in the morning. You have never seen Charlie walk this fast.
charlie(angry): Inspector's at nine! Smoke detector, no battery! Stool! Trap! Trap! Don't touch that trap! Who left the door? You! Bus! WALK WITH ME!
= title
@backroom charlie dennis mac
# The rest of the gang has picked today for a scheme. It involves a truckload of live chickens, airline miles and a lot of steak. Nobody has told Charlie.
charlie(sad): CHICKENS?
dennis(win): You're not seeing the big picture, Charlie!
charlie(angry): I'm the only one who's EVER seen the picture! I PAINTED the picture! It's over the HOLE!
? The inspector is at the front door. The chickens are at the back door.
- Walk her past the bathroom very slowly. => slowly, charlie+2
- Stand on the trapdoor and smile. => trapdoor, charlie+2
- Put a chicken in your coat. => coatchick, charlie+1
if coatchick
# You nod at the inspector. Your coat clucks. You cough. Your coat clucks back.
elif trapdoor
# Something bumps you from below, twice. You say it is the jukebox.
end
# For eleven minutes, Charlie Kelly runs this place like a clock. Every light, every door, every smell, a half-second before she gets there. Nobody else notices. You do.
charlie(think): She's checking the kitchen. She needs seven minutes in there. We have to look normal. Rack.
! pool8 charlie skill=.82 race=1 pot=100
# He plays without looking at the table once. He is listening to the pipes. He does not miss a thing.
if won
charlie(win): Okay! That was loud! Loud's good! She's coming OUT!
else
charlie: And that's seven minutes.
end
# Paddy's passes. Dennis says it's because of his smile.
you(think): Charlie. How long have you been this good?
charlie(sad): At what?
if letwin
# You think about that first night, and the way he smiled when he lost.
end
+ truth
`},
{id:1107,title:'McPOYLE VS. PONDEROSA: THE TRIAL OF THE CENTURY',sub:'Eight-ball for the defense',opp:['sunny-jack'],text:`
@court sunny-liam sunny-bill sunny-lawyer
# It has taken three years for the wedding to come to court. Bill Ponderosa stands accused of spiking the milk. The McPoyles have hired a very good lawyer. You know him. He has stopped sleeping.
sunny-lawyer(sad): I'm going to win this one. I'm going to win it, and I'm going to move to Vermont.
= title
@court sunny-jack charlie sunny-bill
# For the defense: Charlie's Uncle Jack. He has a tie, a briefcase, and a pair of enormous rubber hands.
sunny-jack(win): Do they look big? In front of a jury they have to look BIG.
charlie(angry): Put them AWAY, Uncle Jack!
? You are called as a witness.
- "I drank the milk." => testmilk, sunny-bill+1
- "I'd like to talk about the bird." => testbird, charlie+1
- "I plead the bus." => testbus, sunny-lawyer+1
if testbird
# There was a bird at the wedding. The bird is in the room. The bird has been told to stay calm. The bird does not stay calm.
~ crash
elif testbus
sunny-lawyer(sad): Let the record show I have missed you the least.
elif testmilk
sunny-liam(win): He finished the glass. He was very polite.
end
@bar sunny-jack
sunny-jack: I do my best thinking over a table. Closing argument's at four. Are you any good? Don't look at my hands. Look at them a LITTLE.
! pool8 sunny-jack skill=.78 race=1 pot=120
if won
sunny-jack(sad): I'd like that struck from the record.
else
sunny-jack(win): The defense RESTS! In these massive hands!
end
@court sunny-lawyer sunny-liam sunny-bill
# The case is thrown out, because of the bird. The Lawyer loses an eye and Vermont on the same afternoon.
sunny-lawyer(sad): How do you people keep getting AWAY with it?
# You do not know. You have lived upstairs for a very long time, and you honestly do not know.
`},
{id:1205,title:'MAKING DENNIS REYNOLDS A MURDERER',sub:'Nine-ball with the prime suspect',opp:['dennis'],text:`
@bar mac charlie
# There are two cameras in the pub, a lot of moody lighting, and a man paid to breathe heavily into a microphone.
mac(win): It's a true crime documentary! Maureen Ponderosa fell off a roof. OR DID SHE?
you(think): Did she?
charlie: She was a cat by then. Mostly. She'd had work done.
= title
@backroom dennis
# They interview Dennis. He has chosen his own chair, his own light, and a glass of water he does not touch.
dennis(win): Am I a suspect? How flattering. How would I have done it? Hypothetically? How long have you got?
frank(think): You're supposed to say you DIDN'T.
dennis: I'm building tension, Frank.
? Mac hands you a list of questions. They are all "Did you do it?" in different fonts.
- "Where were you that night?" => qwhere
- "What's in the trunk, Dennis?" => qtrunk, dennis-1
- "Do you want more light?" => qlight, dennis+2
if qtrunk
dennis(angry): Rope. Tape. Gloves. A shovel. Normal things! For a picnic!
elif qlight
dennis(win): Thank you. FINALLY, a professional.
else
dennis: Being looked at. Somewhere. By someone.
end
mac(think): Okay, now we need a scene where he does something with his hands.
dennis: Nine-ball. First to two. I want them to see what precision looks like. Get it from the left.
! pool9 dennis skill=.84 race=2 pot=200
if won
dennis(sad): Cut. CUT! That's not going in. NOBODY will believe a killer missed that.
charlie(win): That's actually really good for your case!
+ innocent
else
dennis(win): THAT is what a murderer's hands would look like! If I were one! Which is for the audience!
end
# In the end he turns out to be innocent. He is very disappointed. He asks if they could cut it so that people are not quite sure.
`},
{id:1209,title:'A CRICKET’S TALE',sub:'Eight-ball on the best day he has had in years',opp:['cricket'],gear:{cricket:'soot'},text:`
@street cricket
# Six in the morning, in the alley. For once, this is not about the gang. They are inside. You can hear them yelling about something.
cricket(win): Morning! I'm having a DAY! My dad found me! There's a job! At the family company! With a TIE!
= title
@street cricket
if burned
# Half his face has never been the same since Thanksgiving. One eye is mostly for decoration. He is wearing a tie. It is on straight.
else
# The street has not been kind to him, and neither has anybody else. But he is wearing a tie, and it is on straight.
end
cricket(think): And I met a girl. She's lovely. She's got the biggest eyes. She doesn't mind about... all this.
# You have seen her. She is a dog. You look at his face, and you do not say it.
? He has an hour before the interview.
- Lend him your coat. => coatc, cricket+3
- "You were a good priest." => goodpriest, cricket+3
- "Want to play a game?" => gamec, cricket+1
if goodpriest
cricket(sad): I was, wasn't I? I had a really nice voice in there. It echoed.
elif coatc
cricket(win): It's got POCKETS! Both of them!
end
@bar cricket
# You unlock the pub early. He knows where everything is. He has spent a lot of nights against the outside of that wall.
cricket: One game. For luck. I used to be all right, you know. Before the legs. And the neck. And the eye.
! pool8 cricket skill=.8 race=1 pot=60
if won
cricket(win): That was the most fun I've had indoors since... I was going to say since a wedding, but no. No.
else
cricket(win): I WON! Oh, this is going to be SUCH a good day!
end
if cricket>=12
# He goes to the interview in a tie, with somebody waving at him from the door. He gets it. He starts on Monday. On Monday you half expect the worst, and he waves at you from the bus.
+ father
else
# He nearly makes it. He is one street away, with ten minutes to spare, when he smells something on the wind that he has been trying to give up. By evening he is back in the alley. He still has the tie.
cricket(think): It was a really good morning, though.
end
`},
{id:1310,title:'MAC FINDS HIS PRIDE',sub:'Nine-ball with a man who has said eleven words',opp:['sunny-luther'],text:`
@bar frank mac
frank(think): Something's eating Mac. I tried a parade float. I tried cake. I don't get it. What does he WANT?
mac(sad): I want to tell my dad.
= title
@prison mac sunny-luther
# Mac has something to say to his father, and he has worked out that words are not going to do it. He has been rehearsing for months. He is in the best shape of his life.
mac(sad): What if he gets up and leaves?
? You have known Mac for a very long time now.
- "Then I'll still be there." => bethere, mac+3
- "Do it for you." => doforyou, mac+3
- "Did you stretch?" => didstretch, mac+1
if didstretch
mac(win): For ELEVEN WEEKS!
elif bethere
mac(sad): ...Okay. Sit where I can see you.
end
@prison sunny-luther
# Visiting hours. There is a pool table in the rec room. Luther Mac looks at it, and then he looks at you. Everybody else in the room finds a reason to be somewhere else.
sunny-luther: He says you play.
you(sad): He says you don't talk much.
sunny-luther: No.
! pool9 sunny-luther skill=.86 race=1 pot=100
if won
# He looks at the table for a long time. Then he holds out his hand. You shake it, and you still have yours afterwards.
sunny-luther: Good game.
else
sunny-luther: You didn't quit. Hm.
end
you: He's got something to show you. It'll take five minutes. Please just stay in your seat.
@prison frank
# The lights go down. It rains, indoors, and Mac dances. It is not a joke. It is the least like a joke of anything you have seen in this city.
# Luther gets up before the end. But Frank is still there, with his glasses in his hand, and for the first time in thirteen seasons he has nothing to sell anybody.
@bar mac
mac(win): I said it. The whole thing. Out loud. Sort of.
you: I saw. Everybody saw.
`},
{id:9901,title:'LAST CALL',sub:'Eight-ball for the keys. The finale.',opp:['charlie'],text:`
@bar charlie dee mac dennis
# It is a quiet Sunday. The sign outside is flickering. Your bus ticket is in a frame over the register. Nobody will say how.
charlie: Hey, Bus. Sit down a second.
you(think): Am I being evicted?
dee: You haven't paid rent since season two. You'd have noticed.
= title
@bar charlie frank dennis
charlie(think): So somebody has to have the keys. Like, officially. And we voted.
frank: I voted for me.
dennis: Everybody voted for themselves. So it came out as the only person who wasn't voting.
# Charlie puts the keys on the table. There are forty of them. One opens the door. Nobody knows about the rest.
charlie(win): But you have to beat me. For real this time.
if letwin
you: That first night. You let me win.
charlie(sad): You looked like you needed a win. You had wet socks.
else
you: You've been this good the whole time.
charlie(sad): If people know you're good at something, they make you do it. I already do everything.
end
if charlie>=8
charlie(win): I'm not going to let you have it, though. You're my friend. That'd be mean.
end
? Everybody has come to watch. Any last words?
- "Thanks for the ceiling." => thanksceil, dee+1
- "Rack them, Charlie." => rackem, charlie+1
- "I'm still just waiting for a bus." => stillwaiting, charlie+1
if stillwaiting
dee(win): Sure you are.
elif thanksceil
dee(win): There isn't one. There never was.
end
! pool8 charlie skill=.92 race=2 pot=500
if won
charlie(win): YOU DID IT! You did it for real! Did everybody SEE that?
~ cheer
# He slides the keys across the table. The table leans. They come right to you.
+ keys
else
charlie(win): Ha! Not yet! Same time next Sunday?
# He hangs the keys back on their nail. He looks more relieved than he would ever admit.
end
if father
~ door
# A man in a clean collar puts his head around the door. He cannot stay. He has a mass at eight. He has not missed one in a month.
cricket(win): I just wanted to see if you were all okay.
else
# Out in the alley, somebody is leaning against the warm spot on the wall. You take him a plate. With a fork.
end
dennis(think): You know, {you}, for somebody who got off a bus...
you(win): You know my NAME?
dennis(win): Of course we know your name. It just wasn't funny.
@street
~ horn
# For the first time in years, a bus stops outside. It waits for a while. Nobody gets on.
@bar mac charlie dee dennis frank
~ door
mac(win): Okay, so while we're all here. I've been thinking about chickens.
# The door opens. Somebody comes in out of the rain with a suitcase, and looks around.
mac: ID.
+ finale
`}
];
Object.assign(exports,{S3});
