// TRAITORS' KEEP: every word spoken in the castle. All our own writing: the Keeper (our host, Magnus Quill), what the guests say
// (picked by seed so both phones hear the same), clue texts, episode titles, room names. {n} = the speaker's victim / the name meant,
// {r} = a room, {w} = the people they were with.
const HOST={name:'Magnus Quill',title:'Keeper of the Keep'};
const EPISODES=['The Long Drive Up','Porridge for Thirteen','A Smile at Supper','The Trouble with Candles','Somebody Moved the Ladder','The Last Good Chair'];
const QUICK=['One Bad Night','Two Bad Nights','The Last Good Chair'];
const ROOM={library:['The Library','Nine thousand books and somebody has hidden behind most of them.'],kitchen:['The Kitchen','Warm bread, sharp knives, open ears.'],games:['The Games Room','Billiards, darts and long meaningful looks.'],chapel:['The Chapel','A good place to pray. A better place to whisper.'],garden:['The Glasshouse','Orchids, fog on the windows, nobody listening. Probably.'],cellar:['The Wine Cellar','Cold down here. Quiet, too.']};
const L={
 arrive:['Welcome, welcome, wipe your feet! I am Magnus Quill, Keeper of this Keep, and you are the guests nobody warned.','Somewhere in these walls there is a fortune. You will earn it together. You will probably not keep it together.','Because some of you, my darlings, are going to be Traitors.'],
 rules:['By day you work as one and fill the chest. Each evening you sit at my table and send one of your own out into the rain.','By night the Traitors climb the tower and choose who does not come down to breakfast.','If only the Loyal are left at the end, they split the gold. If a single Traitor is sitting among them, the Traitor takes it all.'],
 choose:['Blindfolds on. Breathe quietly. I shall walk around the table, and if you feel a hand on your shoulder… do try not to scream.','It is done. Look at the person on your left. Now look at the person on your right. Lovely, lovely liars.'],
 mission:['Up, up, up! The chest is hungry and so is my dog.','Boots on, everybody. Today’s nonsense is worth real money.','A little fresh air before the accusations.','Work together! Or appear to. I honestly cannot tell the difference any more.','Today I have hidden a golden shield. Whoever finds it sleeps soundly tonight.'],
 missionGood:['Splendid! The chest groans.','Look at you. Competent! I am almost disappointed.','That is how it is done. Somebody write that down.'],
 missionBad:['Oh dear. Oh dear, oh dear.','I have seen better teamwork from furniture.','Well. That was a morning we shall not discuss.'],
 free:['The castle is yours until the bell. Talk. Listen. Mostly listen.','Go and be charming at one another.','An hour until the table. Spend it wisely or suspiciously.'],
 table:['Sit. All of you. Hands where the candles can see them.','Here we are again. The table is round so that nobody can claim they were at the end of it.','One of you leaves tonight. Let us try to make it the right one, for a change.','Good evening. I dressed for a funeral. I do not yet know whose.'],
 speak:['Who has something to say?','The floor is open and slightly damp. Speak.','Accusations, please. Loud ones.'],
 vote:['Enough. Slates and chalk. Write a name you can live with.','Time. Write it down before you talk yourself out of it.'],
 reveal:['Turn your slates.','Let us see how you have disappointed one another.'],
 tie:['A tie! How deeply irritating. Again, and only between these.'],
 step:['{n}. Stand up, my dear. Come into the light and tell us what you are.'],
 wasLoyal:['Loyal. Another honest guest, out in the rain. Well done, everybody.','Loyal! Somewhere upstairs somebody is biting a pillow.','You have done the Traitors’ work for them, and they did not even have to leave their chairs.'],
 wasTraitor:['A Traitor! Oh, that is delicious. Open the good wine.','Got one! Look at your faces. Look at THEIR face.','A Traitor falls. The tower will be colder tonight.'],
 night:['To bed. Lock your doors. It will not help.','Good night, good night. Most of you I shall see at breakfast.','Candles out. The tower stair creaks on the fourth step, if anybody was wondering.'],
 breakfast:['Good morning! Toast, eggs, and let us count the chairs…','Come in, come in, let me look at you all. Some of you, anyway.','The kippers are excellent and one of you is missing.'],
 dead:['{n} will not be joining us. {n} will not be joining anyone.','An empty chair. {n}’s egg is getting cold.','Somebody has crossed out {n}’s portrait. The paint is still wet.'],
 saved:['Every chair is full. Every chair! Somebody went visiting last night and met a golden shield.'],
 recruit:['Nobody died last night. I would not call that good news.'],
 final:['And then there were few. Tonight the fire decides how this ends.','Each of you holds a pouch. Throw green, and we stop: you trust everyone in this room. Throw red, and we send one more into the rain.'],
 allGreen:['Green. All green. You are finished, one way or the other.'],
 someRed:['Red smoke. Somebody here does not sleep well. Slates, please.'],
 endReveal:['One at a time, then. Tell us the truth. It will feel strange.'],
 loyalWin:['Not one Traitor left. The gold is yours, you magnificent, suspicious creatures.'],
 traitorWin:['Oh, my poor lambs. The Traitor was in the room the whole time. The Traitor takes everything.'],
 out:['You are out of the game, but I have saved you a seat by the window. Shall we watch?'],
};
const SAY={
 hello:['Oh. You. Sit, sit.','Quick, before somebody comes in.','I was hoping it would be you. Or anyone.','Do you smell smoke? No? Fine. What?','Make it quick, I am pretending to look for a teapot.'],
 suspect:['{n}. I have watched {n} butter toast. Nobody loyal is that calm about toast.','It is {n}. I would bet my eyebrows.','{n} laughs a half second late. Every time. Who does that?','Between us? {n}. Do not say I said it.','I keep coming back to {n}. My stomach does, anyway.','{n} asked me who I suspected, and then wrote nothing down. Think about it.','If it is not {n} I will eat this cushion.','{n}. And I hate it, because {n} makes good tea.'],
 trust:['I would go down a well for {n}. Up is another matter.','{n} is solid. Boring, even. I love that.','If {n} is a Traitor then nothing is real.','{n}. Nobody can fake being that confused.'],
 withPeople:['{r}, all evening, with {w}. Ask them.','I was in {r}. {w} can back me up.','{r}. {w} beat me at cards and would not stop talking about it.','Me? {r}, with {w}, until the candles went out.'],
 aloneIn:['{r}. On my own. I know how that sounds.','I was in {r}, by myself, thinking. It happens.','{r}. Nobody saw me, which I admit is not ideal.'],
 deny:['Me? No. NO. Absolutely not. Do I look organised?','I am as loyal as a Labrador.','Why, what have you heard?','No! …Was that too fast? That was too fast.','Look me in the eye. Not that one, it twitches.','I cry at adverts. I could not murder a sandwich.','If I were a Traitor I would have picked a warmer bedroom.'],
 allyYes:['Deal. You watch my back, I watch your back, we walk everywhere in a circle.','Yes. Good. I was about to go mad on my own.','Fine. But if you are lying I am haunting you.'],
 allyNo:['I like you. I just do not like anyone enough for that yet.','Ask me again when fewer people are dead.','That is exactly what a Traitor would say. Lovely chat, though.'],
 pointYes:['{n}! Yes! I thought I was the only one.','You know, now you say it… {n}. Huh.','I will be watching {n} like a pot.'],
 pointNo:['{n}? No. You are barking up a very innocent tree.','Interesting that you would say {n}. Interesting about YOU, I mean.','I do not see it. But I will look.'],
 why:{votedLoyal:['{n} wrote down {x}’s name, and {x} was loyal. I have not forgotten.','Ask {n} why they were so sure about {x}. Because {x} was innocent!'],savedTraitor:['When we got {x}, {n} voted for somebody else. Protecting a friend?','{n} had nothing to say about {x} until {x} was gone.'],victimKnew:['{x} suspected {n}. Then {x} was murdered. I can do sums.','The last thing {x} told anyone was {n}’s name. And now {x} is dead.'],quiet:['{n} has said four words in two days. I counted.'],alibi:['{n} says they were with us last night. {n} was NOT with us last night.','I was in that room. {n} was not. Explain that.'],gut:['It is a feeling. A strong one. Down here. About {n}.','I cannot prove it. It is {n}.'],smile:['{n} smiled at breakfast. Somebody had just DIED.','Watch {n}’s mouth when a name is read out. Watch it.'],nervous:['{n} jumps every time a door closes.','{n} has rearranged that cutlery nine times.'],helpful:['{n} is very helpful. Too helpful. Who brings everyone water?','{n} keeps offering theories. Neat ones. Finished ones.']},
 defend:{facts:['Look at who I voted for. Look at who I have been with. It adds up because it is true.'],heart:['I came here for one reason, and it was not to lie to people I like. Please.'],attack:['Funny how loud {n} gets whenever my name comes up.'],joke:['If I were a Traitor, would I have fallen down the stairs in front of all of you? Twice?']},
 defendAI:['That is ridiculous and you know it.','Me? I made SOUP for you people.','Fine. Vote for me. You will feel terrible in about nine seconds.','You are wasting a vote and the real one is loving it.'],
 voteFor:['{n}. Sorry. Not very sorry.','I wrote {n}.','{n}, and I will sleep fine.','It has to be {n}.','{n}. I hope I am wrong. I am not.','With love: {n}.'],
 goLoyal:['I am… and I have always been… LOYAL. Good luck, you lovely idiots.','You got it wrong. I am LOYAL. Somebody feed the dog for me.','LOYAL. To the end. Which is now, apparently.'],
 goTraitor:['Well. It was fun while it lasted. I am a TRAITOR.','All right! All right. TRAITOR. The cloak was itchy anyway.','You finally did it. I am a TRAITOR. And I had the best room.'],
 morning:['Oh no. Oh no, no, no. Not {n}.','They got {n}. Why {n}?','I said good night to {n}. I SAID good night.','Everyone look at everyone. Right now.','{n} knew something. That is why.'],
 relief:['We are all here? We are all HERE!','I counted twice. Everybody.'],
 cam:['I trust nobody, I have not slept, and the pillows are incredible.','{n} is up to something. I would tell people, but then they would know I know.','I have a system. It is mostly staring.','They think I am a fool. Good. Let them. I am a bit, though.','If I go home tonight, tell {n} I was onto them.','My strategy? Eat first. Accuse second.','Somebody in this castle hums at night. I am going to find out who.','I voted with my heart. My heart has been wrong about everything since school.'],
 plot:['I say we take {n}. Too clever by half.','{n} looked at me funny at supper. {n} goes.','{n}. They are getting close, and I like my room.','Leave the loud ones, they help us. Take {n}.'],
 joinYes:['The letter… yes. Yes! I look good in a cloak.'],joinNo:['No. I came here loyal and I will leave loyal. Probably quite soon.'],
 winL:['We DID it! I am shaking. Somebody hold my soup.'],winT:['It was me. It was always me. Who wants to help me carry this?'],
};
const CLUES=['A scrap of black velvet, caught on a nail next to {n}’s coat.','A burnt note. The only word left: “{n}”.','Candle wax on the tower stair, and the same wax on {n}’s boots.','A chess piece under the rug, a king, with {n}’s name scratched in the base.','A page torn from {n}’s diary: “…they suspect nothing.”','Muddy prints from the tower door to {n}’s chair.'];
const NIGHT={sleep:['You sleep like a stone. A stone with one eye open.'],listen:['Soft feet on the stair, long after midnight. It was {a} or {b}. You are sure of that much.'],listenNone:['You listen for an hour. Wind. Pipes. Your own heart.'],steps:['You count the steps on the tower stair: {k} pairs of feet.']};
const LETTER='BY ORDER OF THE TRAITORS\n\nYou have been murdered.\nDo leave quietly. The others are at breakfast.';
const INVITE='A letter slides under your door.\n\n“We have admired you. Put on the cloak and join us.\nRefuse, and this is the last letter you will ever read.”';
Object.assign(exports,{HOST,EPISODES,QUICK,ROOM,L,SAY,CLUES,NIGHT,LETTER,INVITE});
