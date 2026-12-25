// The Newlywed Game: the famous couples who play against you. All the talk is our own (short jokes about who they are, no lines from the
// films). A couple = {id, a, b (roster ids; a sits on the left), name, from, met:[who says it, text], looks:[a's clothes, b's] (LOOKS in
// data/kits/newly.js), q:[[asked 'a'|'b', question, what they say, what the other's card says, 1 = the same, the last word [who, text]]]}
const COUPLES=[
 {id:'solo',a:'han-solo',b:'leia',name:'Han and Leia',from:'Star Wars',looks:[5,2],met:['b','I was in prison. He came to save me, and then I had to save him from saving me.'],q:[
  ['a','What will your wife say is the worst thing about your car?','Nothing. She\'s the fastest thing in the galaxy.','THE CAR.',0,['b','It has been "nearly fixed" since we met, Dickie.']],
  ['b','What does your husband say when you tell him you love him?','Two words. I could strangle him.','"I KNOW."',1,['a','And I do!']],
  ['a','Who comes along on every single one of your dates?','The big guy. He gets sad if we leave him.','CHEWIE.',1,['b','He sheds on the good sofa.']],
  ['b','What did your husband give you on your last anniversary?','A bill from a gangster.','FLOWERS.',0,['a','The gangster was going to send flowers!']],
  ['a','Where will your wife say you two had your first kiss?','In the engine room.','THE ENGINE ROOM.',1,['b','A robot walked in. It is always a robot.']]]},
 {id:'bundy',a:'mwc-al-bundy',b:'mwc-peggy-bundy',name:'Al and Peggy',from:'Married... with Children',looks:[5,5],met:['a','High school. I scored four touchdowns that day and I\'ve been losing ever since.'],q:[
  ['b','What will your husband say he does the minute he gets home?','Hides from me, Dickie.','SIT.',0,['a','I hide sitting down.']],
  ['a','What is the last thing your wife cooked for you?','Is this a trick question?','NOTHING.',1,['b','And I made it with love, Al!']],
  ['b','What does your husband love most in the whole world?','His old Dodge.','THE DODGE.',1,['a','It starts when I turn the key. That\'s all a man asks.']],
  ['a','What is the most romantic thing you have ever said to your wife?','"Move, I can\'t see the TV."','"MOVE."',1,['b','He said please that one time. I had it framed.']],
  ['b','If your husband won a million dollars, what would he buy first?','Me something pretty!','A BUS TICKET.',0,['a','One way, Peg. One seat.']]]},
 {id:'ricardo',a:'ricky-ricardo',b:'lucy-ricardo',name:'Ricky and Lucy',from:'I Love Lucy',looks:[2,1],met:['a','On a blind date. I still have not opened my eyes all the way.'],q:[
  ['b','What will your husband say you want more than anything?','To be in his show!','TO BE IN MY SHOW.',1,['b','So... can I?']],
  ['a','How many of your wife\'s "little plans" worked this year?','Zero.','ALL OF THEM.',0,['a','The police came for two of them, honey.']],
  ['b','What is the last thing you hid from your husband?','A hat. All right, eleven hats.','A HAT.',1,['a','ELEVEN?!']],
  ['a','What sound does your wife make when she is caught?','It starts low, like a sad ambulance.','"EWWW."',1,['b','That is a very private sound, Ricky.']],
  ['b','Which chore will your husband say you are best at?','Baking bread!','NOT BAKING BREAD.',0,['a','It pushed her across the kitchen.']]]},
 {id:'costanza',a:'frank-costanza',b:'estelle-costanza',name:'Frank and Estelle',from:'Seinfeld',looks:[3,3],met:['a','WHO REMEMBERS! IT WAS LOUD!'],q:[
  ['a','What will your wife say you two argue about the most?','WE DON\'T ARGUE!','EVERYTHING.',0,['b','YOU SEE WHAT I LIVE WITH?!']],
  ['b','What is your husband\'s most annoying habit?','THE YELLING!','HER YELLING.',0,['a','I YELL SO SHE CAN HEAR ME OVER THE YELLING!']],
  ['a','Which holiday will your wife say you ruined?','ALL THE ONES THAT AREN\'T MINE!','DECEMBER.',1,['b','A POLE, Dickie! In my living room! With no tinsel!']],
  ['b','What is wrong with your son?','How much time do we have?','HOW MUCH TIME DO WE HAVE.',1,['a','THAT\'S THE FIRST THING WE AGREED ON SINCE THE WAR!']],
  ['a','What does your wife never let you have for dinner?','PEACE AND QUIET!','SECONDS.',0,['b','You had SECONDS! You had THIRDS!']]]},
 {id:'mcdunnough',a:'hi-mcdunnough',b:'ed-mcdunnough',name:'H.I. and Ed',from:'Raising Arizona',looks:[5,1],met:['b','I took his mug shot. Then I took it again. He kept comin\' back to be photographed.'],q:[
  ['a','Where will your wife say you go when you say you are out for diapers?','For diapers, sir. Mostly.','A CONVENIENCE STORE. WITH A STOCKING ON HIS HEAD.',0,['a','The stocking was clean, honey.']],
  ['b','What is the biggest thing your husband ever brought home?','A baby. Do not ask follow-ups.','A SOFA.',0,['b','It was a SOFA, Dickie. I misspoke.']],
  ['a','What does your wife do for a livin\'?','She is an officer of the law.','POLICE.',1,['b','It saves on drivin\' to visit him.']],
  ['b','Which of your husband\'s friends may never visit again?','The two that dug themselves up.','ALL OF THEM.',1,['a','They did use the door the second time.']],
  ['a','What do you dream about at night?','Us, old, with a table full of kids.','A MAN ON A MOTORCYCLE.',0,['a','Him too. But he leaves earlier.']]]},
 {id:'skellington',a:'jack-skellington',b:'sally',name:'Jack and Sally',from:'The Nightmare Before Christmas',looks:[6,3],met:['b','I fell for him from a tower window. Twice. I had to sew myself up after.'],q:[
  ['a','What will your wife say is your worst idea ever?','I have never had a bad idea!','THE SLEIGH.',0,['b','You were shot down, dear. By the army.']],
  ['b','What does your husband weigh?','Two pounds, with the bow tie.','TWO POUNDS.',1,['a','It is a heavy bow tie.']],
  ['a','What did your wife last slip into your soup?','Something sleepy.','NIGHTSHADE.',1,['b','He needed the rest.']],
  ['b','Which body part do you lose most often around the house?','My left leg. It wanders off.','AN ARM.',0,['a','I shake hands with it every morning!']],
  ['a','How big was your wedding?','All of the graveyard came!','UNDERGROUND.',1,['b','Your side of the family rose for the bride.']]]},
 {id:'dallas',a:'korben',b:'leeloo',name:'Korben and Leeloo',from:'The Fifth Element',looks:[4,2],met:['a','She fell through the roof of my cab. She did not tip.'],q:[
  ['b','What is your husband\'s favorite word?','Boom?','"NO."',0,['b','Big. Bada. No.']],
  ['a','What does your wife order when you eat out?','Chicken. Several chickens.','CHICKEN GOOD.',1,['b','CHICKEN GOOD!']],
  ['b','How many points does your husband have left on his license?','One. One is good?','ONE.',1,['a','I had five before the honeymoon.']],
  ['a','How does your wife show who she is at the airport?','Same card. Every time. Very loud.','MULTIPASS.',1,['b','He knows it is a Multipass!']],
  ['a','Who was the worst guest at your wedding?','The guy on the radio. He never breathed.','THE PRIEST.',0,['b','Priest hid in the closet. Priest was nice.']]]},
 {id:'halpert',a:'jim-halpert',b:'pam-beesly',name:'Jim and Pam',from:'The Office',looks:[5,3],met:['b','He put a stapler in jelly and looked at me. That was it.'],q:[
  ['a','Where did you propose to your wife?','At a gas station. In the rain.','A GAS STATION.',1,['b','He bought gum too.']],
  ['b','What does your husband do when something odd happens?','*looks straight into camera two*','*THIS FACE*',1,['a','...']],
  ['a','Who will your wife say is the third person in your marriage?','The man I share a desk with.','DWIGHT.',1,['b','He sleeps over when the moon is wrong for beets.']],
  ['b','How many years did he wait to say something?','Four? It felt like four.','THREE SEASONS.',0,['a','Of the year. I meant seasons of the year, Dickie.']],
  ['a','What is your wife\'s hidden talent?','She can draw this whole building.','WATERCOLOR.',1,['b','I drew you taller.']]]},
 {id:'matrix',a:'neo',b:'trinity-matrix',name:'Neo and Trinity',from:'The Matrix',looks:[6,6],met:['b','I kissed him while he was dead. It worked, so I kept him.'],q:[
  ['a','What will your wife say is your favorite word?','Whoa.','"WHOA."',1,['a','Whoa.']],
  ['b','What is in your husband\'s closet?','Lots of guns. One coat.','ONE COAT.',1,['a','It is a very long coat.']],
  ['a','What did the two of you eat on your honeymoon?','Steak. I remember steak.','GREY STUFF.',0,['b','There was no steak, Neo.']],
  ['b','Where do you two do the shopping?','In a white room. Things roll up.','THERE IS NO SPOON.',0,['b','I sent him for forks!']],
  ['a','How does your wife leave a party?','By telephone.','THE PHONE.',1,['b','If it rings, we go.']]]},
 {id:'saiyan',a:'vegeta',b:'bulma',name:'Vegeta and Bulma',from:'Dragon Ball Z',looks:[4,4],met:['b','He tried to blow up my planet. I said he could stay for dinner.'],q:[
  ['a','Who will your wife say you talk about in your sleep?','NOBODY! I am a prince!','KAKAROT.',0,['b','Every night, honey. You were weeping.']],
  ['b','What does your husband call helping around the house?','He says training. I say breaking things.','TRAINING.',1,['a','The wall started it.']],
  ['a','What is your wife\'s most powerful attack?','The bill for the gravity room.','THE BILL.',1,['b','It is over nine thousand.']],
  ['b','What color was the shirt you made him wear?','Pink. He looked darling.','WE DO NOT SPEAK OF THE SHIRT.',0,['a','THE SHIRT IS DEAD!']],
  ['a','How long does it take you to get ready for a date?','Three episodes of screaming.','THREE EPISODES.',1,['b','And the hair does not even change much.']]]},
 {id:'pilgrim',a:'scott-pilgrim',b:'ramona',name:'Scott and Ramona',from:'Scott Pilgrim',looks:[5,4],met:['a','I ordered a package so she would have to deliver it. I never opened the package.'],q:[
  ['a','How many exes did your wife have?','Seven! I counted them! With my face!','SEVEN.',1,['b','I told you it was a long story.']],
  ['b','What instrument does your husband "play"?','He would say bass.','BASS.',1,['b','You did put it in quotes, Dickie. Thank you.']],
  ['a','What color was your wife\'s hair on your first date?','Pink! No, blue! Green!','PINK.',0,['a','It was changing! It is a trick question!']],
  ['b','Who did your husband live with when you met?','Another man. In one bed.','A FRIEND.',0,['a','It was a very small apartment!']],
  ['a','What do you get when you win a fight?','Coins. Bus money, mostly.','COINS.',1,['b','He bought me a coffee with a bass player.']]]},
 {id:'toretto',a:'dom-toretto',b:'leticia',name:'Dom and Letty',from:'Fast & Furious',looks:[5,5],met:['a','Street race. She was in the other lane. She won. I let her.'],q:[
  ['a','What is the most important thing in the world?','Family.','FAMILY.',1,['b','That is his answer to all of them. I wrote it on every card.']],
  ['b','What does your husband do at a red light?','What is a red light?','SHIFT.',0,['a','There is always one more gear.']],
  ['a','What did your wife forget once?','Me. For about two movies.','OUR ANNIVERSARY.',0,['b','I had amnesia, Dom! It was a real anniversary too!']],
  ['b','What is for dinner on Sunday?','Barbecue and one kind of beer.','FAMILY.',0,['b','You cannot EAT family, Dom.']],
  ['a','How did you get to the studio today?','I drove off a building. It was quicker.','OFF A BUILDING.',1,['b','He signaled first.']]]},
 {id:'krelborn',a:'seymour-krelborn',b:'lsoh-audrey',name:'Seymour and Audrey',from:'Little Shop of Horrors',looks:[3,2],met:['b','He dropped a pot on his foot when I walked in. Every day. For a year.'],q:[
  ['a','What eats the most in your house?','I cannot say. It is listening.','THE PLANT.',1,['b','It asked for seconds, Seymour. It ASKED.']],
  ['b','What does your dream house have?','A fence! And a toaster!','PLASTIC ON THE FURNITURE.',1,['b','To keep it neat and clean!']],
  ['a','What will your wife say about your fingers?','That there are a lot of bandages.','HE IS CLUMSY.',0,['a','Yes! Clumsy! That is all it is!']],
  ['b','What happened to your old boyfriend the dentist?','He just... stopped calling.','HE MOVED.',0,['a','Into several rooms.']],
  ['a','What is your anniversary flower?','Not THAT one.','DAISIES.',1,['b','Daisies do not sing at night.']]]},
 {id:'bond',a:'bond',b:'vesper',name:'James and Vesper',from:'James Bond',looks:[2,6],met:['b','On a train. He guessed my whole life story. He was wrong about the shoes.'],q:[
  ['a','What will your wife say is your job?','Import and export.','HE NEVER SAID. HE JUST RAISES ONE EYEBROW.',0,['a','*raises one eyebrow*']],
  ['b','What did your husband spend at the card table?','Ten million. Of the government\'s.','A LITTLE.',0,['b','That is what I had to put on the form.']],
  ['a','Which drink did you name after your wife?','Hers. Because of the bitter part.','MINE.',1,['b','He said it was a compliment. For an hour.']],
  ['b','How does your husband say his name?','Backwards. Then forwards.','LAST NAME FIRST.',1,['a','It is tidier.']],
  ['a','How many cars have you returned in one piece?','Define "piece".','NONE.',1,['b','One came back as a raft.']]]},
 {id:'gotham',a:'batman89',b:'catwoman-returns',name:'Bruce and Selina',from:'Batman Returns',looks:[6,6],met:['b','He threw me off a roof. I threw him off a better roof.'],q:[
  ['a','What will she say you do every single night?','I work late.','HE GOES TO A CAVE.',0,['b','With the CAR, Bruce. It has a turntable.']],
  ['b','How many lives do you have left?','Two. I am saving them for his cooking.','NOT ENOUGH.',0,['a','Alfred does the cooking.']],
  ['a','Where was your last date?','A ball. Everybody wore masks.','A MASKED BALL.',1,['b','We were the only two who did not.']],
  ['b','What does he keep on his belt?','Everything except his phone.','EVERYTHING.',1,['a','There is a mint. Next to the shark spray.']],
  ['a','What scratched the sofa?','I am not at liberty to say.','ME.',1,['b','Meow.']]]},
 {id:'mertz',a:'fred-mertz',b:'ethel-mertz',name:'Fred and Ethel',from:'I Love Lucy',looks:[3,3],met:['a','In vaudeville. The seals were good too.'],q:[
  ['b','When did your husband last take you out to dinner?','Is Truman still president?','LAST WEEK.',0,['a','I took you out. Of the kitchen. To eat on the stoop.']],
  ['a','What will your wife say you are cheap about?','Say? It\'s free to say!','EVERYTHING.',1,['b','He irons the wrapping paper, Dickie.']],
  ['b','Whose idea is it when you get into trouble?','The redhead downstairs.','LUCY.',1,['b','We live UPSTAIRS, Fred. No, wait. We own the building.']],
  ['a','How high do you wear your trousers?','Where a man\'s trousers go!','ARMPITS.',1,['b','He gets hot under the zipper.']],
  ['b','What did he give you for your birthday?','A look.','A TOASTER.',0,['a','I gave you a look AT a toaster.']]]},
 {id:'reynolds',a:'frank',b:'artemis',name:'Frank and Artemis',from:'Always Sunny',looks:[4,4],met:['b','Behind a dumpster. It was theatre, Dickie. It was real.'],q:[
  ['a','What is the strangest food you two like together?','Bacon bits. Don\'t ask where.','BACON BITS.',1,['b','It is an artistic choice.']],
  ['b','What does he always carry in his pocket?','Loose ham.','RUM HAM.',0,['a','I LOST the rum ham! You KNOW I lost the rum ham!']],
  ['a','Where do you live?','With a guy. We share a pull-out.','WITH CHARLIE.',1,['b','I have seen the crevice.']],
  ['b','What was your last role on stage?','A tree. A troubled tree.','NAKED.',1,['a','She was VERY good as naked.']],
  ['a','What will she say you smell like?','Money!','EGGS.',0,['a','You gotta have egg in these trying times!']]]},
 {id:'susan',a:'george-costanza',b:'susan-ross',name:'George and Susan',from:'Seinfeld',looks:[3,1],met:['b','He pitched me a show about nothing. I should have listened to the title.'],q:[
  ['a','How long did you think about it before you proposed?','Seconds! I ran! Up the stairs!','YEARS.',0,['a','They have been years since.']],
  ['b','What does he do when you want to talk?','He gets a call. The phone is not plugged in.','HE LISTENS.',0,['b','Oh, George.']],
  ['a','What did you save money on for the wedding?','The envelopes. They were a bargain.','INVITATIONS.',1,['b','They do taste a little odd.']],
  ['b','Who is his favorite person in the world?','George.','ME!!!',1,['a','I meant HER! I wrote "me" as in HER saying it!']],
  ['a','What will she say you do for a living?','I am an architect.','HE IS NOT AN ARCHITECT.',0,['a','I could be! Nobody checks!']]]},
 {id:'diner',a:'pf-pumpkin',b:'pf-honey-bunny',name:'Pumpkin and Honey Bunny',from:'Pulp Fiction',looks:[4,1],met:['a','We were both holding up the same bank. We split it. We split everything.'],q:[
  ['b','Where does he like to take you for breakfast?','A diner. We only stay for the wallets.','A DINER.',1,['b','EVERYBODY BE COOL, IT\'S JUST A QUIZ!']],
  ['a','What is your pet name for her?','Honey Bunny.','HONEY BUNNY.',1,['b','And he is my Pumpkin! AWWW! NOBODY MOVE!']],
  ['b','What is the nicest thing anyone gave you both?','Fifteen hundred dollars and a talking-to.','OUR LIVES.',1,['a','He was very persuasive on scripture.']],
  ['a','What can she never do quietly?','Order coffee.','ANYTHING.',0,['b','I AM QUIET! I AM THE QUIET ONE!']],
  ['b','What does he want to do when he retires?','He says this is the last one. Every time.','ONE MORE JOB.',1,['a','After THIS one, Honey Bunny. This one is the last one.']]]},
 {id:'knope',a:'ben-wyatt',b:'leslie',name:'Ben and Leslie',from:'Parks and Recreation',looks:[3,3],met:['b','He came to close my parks. I made a binder about him. It is now nine binders.'],q:[
  ['b','What is your husband\'s favorite food?','Calzones. We are working on it.','THE CALZONE.',1,['a','It is a pizza that respects your time!']],
  ['a','How many scrapbooks did she make you this year?','Forty-one.','NOT ENOUGH.',0,['b','Forty-two! Check under your chair!']],
  ['b','What does he wear when he is sad?','A bat costume. I cry every time.','THE COSTUME.',1,['a','It cost a lot and it was worth it.']],
  ['a','What will she say is the best thing in the world?','Waffles. Then friends. Then work.','WAFFLES.',1,['b','You came in tied with whipped cream, babe.']],
  ['b','What did he invent that nobody understands?','A board game with nine rule books.','A PERFECTLY SIMPLE GAME.',0,['a','You just need to read the ninth book first!']]]},
 {id:'silent',a:'jay',b:'silentbob',name:'Jay and Silent Bob',from:'Jay and Silent Bob',looks:[4,5],met:['a','Outside a store. We never left. Nobody said we were a couple, we just wanted the fridge.'],q:[
  ['b','What is the most annoying thing about him?','...','HE NEVER SHUTS UP.',1,['a','He TOLD you that?!']],
  ['a','What does he say when you leave the lid up?','Nothing, man. It is terrifying.','...',1,['b','...']],
  ['b','Where do you two spend most of the day?','*points at a wall*','THE WALL.',1,['a','It is a good wall!']],
  ['a','What was the wisest thing he ever said to you?','He talked once! For like a minute! I cried!','I WAS SAVING IT.',0,['b','*tips his cap*']],
  ['b','What is in the coat?','*opens coat. closes coat.*','EVERYTHING.',1,['a','We robbed a jewel store with that coat, by accident!']]]}
];
// The host, our own: Dickie Sunshine. key, line; the ones with a key are voiced (tools/gameshow/newly-voice.mjs)
const HOST_NAME='Dickie Sunshine';
// the host's voice: a public stock voice on fish.audio (nobody's clone), lines by tools/gameshow/host-voice.mjs -> assets/music/nly-v-<key>-1.mp3
const HOST_REF='08a022426c95494e897f1f15efb74848';// 'Energetic Game Host' on fish.audio (stock: male, warm, cheerful, animated; not Dan Vega's voice of the same title)
const HOST=[
 ['hello-1','Hello, hello, hello, lovebirds! I am Dickie Sunshine, and this is the Newlywed Game!'],['hello-2','Welcome back, you beautiful newlyweds! Four couples, one grand prize, and not one good night\'s sleep between them!'],
 ['meet','Let\'s meet our couples!'],['meet-last','And right down here on the end, our very own local lovebirds!'],
 ['away','One of you is going to our soundproof room. It has shag on the walls!'],['round-1','Round one! Ten points for every answer that matches.'],['round-2','Now we switch! The other one goes backstage. Ten points each, once again.'],
 ['back','Let\'s bring them back out here!'],['card','Show us the card!'],['card-2','Up with the card, sweetheart!'],['card-3','And the card says...'],
 ['match-1','Ten points! Give them a kiss!'],['match-2','Oh, that is love, folks!'],['match-3','They match! Isn\'t that sweet?'],
 ['miss-1','Oh, no! Somebody is sleeping on the sofa!'],['miss-2','Uh-oh. That is going to be a quiet ride home.'],['miss-3','Ooh! I would not want to be in that station wagon!'],
 ['scores','Let\'s look at the scores!'],['bonus','It is time for the twenty-five point bonus question!'],['bonus-2','This one can change everything, lovebirds!'],
 ['tie','We have a tie! Everybody at the top goes home with a prize!'],['win','You are today\'s winners! And here is a prize chosen especially for you!'],['lose','No grand prize today, but you have got each other!'],['bye','I am Dickie Sunshine. Be good to each other! Bye-bye, everybody!']
];
const PRIZES=[['a honeymoon hotel with a heart-shaped bath','Three nights in the Lovers\' Lagoon Motor Lodge, with a heart-shaped bathtub!'],['a harvest-gold refrigerator and oven','A brand-new harvest-gold refrigerator, and an oven to match!'],['a station wagon','A family station wagon, with real imitation wood on the sides!'],['a waterbed','A king-size waterbed! It comes with a patch kit!'],['a color television','A color television in a genuine walnut cabinet! All four channels!'],['a fondue set','The deluxe fondue set, service for twelve, with a year of cheese!']];
// questions with a 1970s wink, on top of the ones in data/partyNewlywed.js (same tokens)
const WINKS=[
 ['whoopee','Where will you two say you had your best smooch?','🚗 In the car, in the driveway, like teenagers','🎬 In the back row of a movie','🍝 In the kitchen, with something burning','🎡 Somewhere we had to be asked to leave'],
 ['whoopee','What [do|does] {S} wear to bed?','🧦 Socks and confidence','👕 A shirt older than the marriage','🥶 Every blanket in the house','🩳 Matching pyjamas, buttoned to the top'],
 ['whoopee','{Ss} idea of setting the mood is…','🕯️ Candles and soft music','📺 Turning the TV down. Not off. Down.','🍕 A pizza with two straws in the soda','🧹 Doing the dishes without being asked'],
 ['whoopee','What [do|does] {S} call {O} when nobody is around?','🍯 Something made of sugar','🐻 Some kind of animal','😐 “Hey you”','🤐 It can never be said on television'],
 ['whoopee','What finally won {S} over?','😂 The jokes','👀 The looks','🍟 The free food','⏳ Nobody else was asking'],
 ['whoopee','Who made the first move?','{S}','{O}','Both of us, and we bumped heads','Neither. A friend pushed us.'],
 ['whoopee','What is the first thing {S} noticed about {O}?','👁️ The eyes','🍑 The walk away','👕 The terrible outfit','🗣️ The volume'],
 ['whoopee','{Ss} snoring sounds most like…','🚜 A tractor in a tunnel','🐻 A bear with a cold','🎺 A sad trumpet','😇 “I do not snore.” (Tractor.)'],
 ['whoopee','What would {S} do with a night away from {O}?','🛌 Sleep like a starfish','🎮 Play games until sunrise','📞 Call {O} every hour','🍗 Eat the food {O} hates'],
 ['whoopee','What did {S} pretend to like on the first dates?','🎶 The music','🍣 The food','🐈 The pet','😅 The friends'],
 ['whoopee','{Ss} most attractive feature, according to {S}, is…','💪 The arms','🍑 The rear view','😁 The smile','🧠 The mind. (Sure.)'],
 ['whoopee','How [do|does] {S} say sorry?','🌹 With flowers','🍩 With food','🧽 By cleaning loudly','🤷 {S} has never been wrong'],
 ['whoopee','If {S} planned the second honeymoon, it would be…','🏕️ A tent. In the rain.','🎰 Las Vegas, with a budget of $40','🏝️ A beach with no phones','🏠 At home, with the curtains shut'],
 ['whoopee','What [do|does] {S} do when {O} is sick?','🍲 Soup, blanket, the whole nurse act','🚪 Waves from the doorway','🧴 Sprays {O} with disinfectant','🤒 Gets sicker, immediately'],
 ['whoopee','What [do|does] {S} say {O} does too loudly?','🥣 Chews','🤧 Sneezes','📞 Talks on the phone','😮‍💨 Breathes'],
 ['whoopee','Which piece of {Os} clothing would {S} burn?','👖 Those pants','👕 That T-shirt','🩴 Those shoes','🧢 That hat'],
 ['whoopee','The song that gets {S} in the mood is…','🎷 Something with a saxophone','🎸 Something with a big guitar solo','🎹 A slow one from a wedding','📺 The theme from a game show'],
 ['whoopee','What would {S} hide before {Os} mother visits?','🍺 The bottles','🧺 The laundry','🖼️ That one picture','🏃 {S} would hide'],
 ['whoopee','Who falls asleep first?','{S}','{O}','Both, before the movie title','Neither. We are up all night.'],
 ['whoopee','Who is the better kisser?','{S}','{O}','A tie, and we checked twice','Neither. We need more practice.'],
 ['whoopee','Who spends longer in the bathroom?','{S}','{O}','Both of us. We have a schedule.','Neither. The dog.'],
 ['whoopee','Who said “I love you” first?','{S}','{O}','At the same time, like in the movies','Nobody yet. Awkward.'],
 ['whoopee','What [do|does] {S} do right after an argument?','🚿 Wins it again in the shower','🍦 Eats ice cream from the tub','🤗 Hugs it out','📓 Writes it down for later'],
 ['whoopee','{Ss} secret nickname in school was…','🐀 Some kind of rodent','🍔 Something about food','🤓 Something about being smart','🙈 {S} still will not tell {O}']
].map(r=>({cat:r[0],q:r[1],o:r.slice(2,6)}));
// 1 player: who can be drawn as your spouse. Grown-ups from the films only, listed by hand: never children, never the owner's own
// family, friends or coworkers, no real people
const SPOUSES='han-solo leia lando ripley ash korben leeloo rico trinity-matrix neo michael dwight pam-beesly jim-halpert ron leslie andy ben-wyatt gob hank bond vesper moneypenny xenia natalya the-dude walter marge-gunderson hi-mcdunnough ed-mcdunnough everett beetlejuice edward-scissorhands jack-skellington sally batman89 joker89 catwoman-returns peewee alucard dracula shaun nicholas-angel gary-king george-costanza jerry-seinfeld elaine-benes cosmo-kramer david-puddy susan-ross seymour-krelborn lsoh-audrey trudy-wiegel jim-dangle dom-toretto leticia rocky-balboa john-mcclane android-18 bulma vegeta goku kb-the-bride pf-mia dj-django jb-jackie-brown wf-ron-burgundy wf-ricky-bobby wf-buddy the-mask austin dr-evil zoolander wayne garth ace mario luigi lucy-ricardo ricky-ricardo ethel-mertz mwc-peggy-bundy mwc-al-bundy jillian-belk adam-demamp blake-henderson anders-holmvik karl-hevacheck furiosa mad-max terminator sonya johnny-cage mk-kitana ramona scott-pilgrim artemis sunny-waitress dennis dee charlie mac picard janeway worf data kirk spock chewie doubtfire del-griffith uncle-buck ernest predator toxie bowser zangief frank-costanza estelle-costanza cricket'.split(' ');
// characters who are children or teenagers in their stories: a player wearing one sits here with their own face (nobody kisses a kid)
const KIDS=new Set('cartman butters sp-stan sp-kyle sp-kenny sp-wendy sp-tweek sp-craig sp-jimmy sp-timmy sp-token sp-ike sp-scott-tenorman sp-pip louise gene bobby moonee lydia laura-bring andy-bring piper-bring mikey-goonies chunk-goonies data-goonies sloth-goonies ferris cameron-frye john-bender claire-standish sam-baker duckie evan-superbad seth-superbad mclovin marty gary-valentine knives shuya noriko mitsuko kiriyama tommy-pickles chuckie-finster angelica-pickles arnold-shortman helga-pataki gerald-johanssen doug-funnie skeeter-valentine quailman kenan-rockmore kel-kimble gohan future-trunks gon-freecss killua-zoldyck kurapika ref-yusukeurameshi ref-kazumakuwabara ref-kurama ref-hiei ref-themidnightsociety ref-mightymorphinpowerrangers ranger-red ranger-black ranger-blue ranger-yellow ranger-pink mwc-kelly-bundy mwc-bud-bundy warren-nuke chrissy-nuke lsoh-crystal lsoh-ronnette lsoh-chiffon feral-kid thurman-merman junior-healy alvey-avery ash-ketchum misty brock gary-oak pikachu joffrey sunny-trey sunny-tammy ds-bb maria-cv beavis butt-head mylo kc loki'.split(' '));
Object.assign(exports,{HOST_REF,SPOUSES,KIDS,COUPLES,HOST_NAME,HOST,PRIZES,WINKS});
